"""Phone-as-controller server.

Serves the phone web app over HTTPS and turns each connected phone into a
virtual Xbox 360 controller (via ViGEmBus / vgamepad).

Run:  python server.py            (normal)
      python server.py --dry-run  (no virtual pad, just logs input - for testing)
"""

import argparse
import asyncio
import datetime
import ipaddress
import json
import os
import socket
import sys
import ssl
import time
from pathlib import Path

from aiohttp import web, WSMsgType

ROOT = Path(__file__).parent
STATIC = ROOT / "static"
CERT_DIR = ROOT / "certs"
PORT = 8443
WATCHDOG_SECONDS = 0.5  # release everything if the phone goes quiet
MIN_HOLD = 0.06         # every press reaches the game for at least 60 ms
LT_BIT, RT_BIT = 0x10000, 0x20000  # triggers treated as buttons for MIN_HOLD


def _bits(mask: int):
    while mask:
        low = mask & -mask
        yield low
        mask ^= low


# --------------------------------------------------------------------------- #
# Helpers
# --------------------------------------------------------------------------- #
def lan_ip() -> str:
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))  # no packets are sent
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


def ensure_cert(ip: str) -> tuple[Path, Path]:
    """Create a self-signed cert (needed so the phone allows tilt + wake lock)."""
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.x509.oid import NameOID

    CERT_DIR.mkdir(exist_ok=True)
    cert_path, key_path, ip_path = CERT_DIR / "cert.pem", CERT_DIR / "key.pem", CERT_DIR / "ip.txt"
    if cert_path.exists() and key_path.exists() and ip_path.exists() and ip_path.read_text() == ip:
        return cert_path, key_path

    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Phone Controller")])
    now = datetime.datetime.now(datetime.timezone.utc)
    san = [x509.DNSName("localhost"), x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]
    if ip != "127.0.0.1":
        san.append(x509.IPAddress(ipaddress.ip_address(ip)))
    cert = (
        x509.CertificateBuilder()
        .subject_name(name).issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - datetime.timedelta(days=1))
        .not_valid_after(now + datetime.timedelta(days=3650))
        .add_extension(x509.SubjectAlternativeName(san), critical=False)
        .sign(key, hashes.SHA256())
    )
    key_path.write_bytes(key.private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    cert_path.write_bytes(cert.public_bytes(serialization.Encoding.PEM))
    ip_path.write_text(ip)
    return cert_path, key_path


def print_qr(url: str) -> None:
    try:
        import qrcode
        qr = qrcode.QRCode(border=1)
        qr.add_data(url)
        qr.make(fit=True)
    except Exception as e:  # QR is a convenience only
        print(f"(could not make QR code: {e})")
        return
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        qr.print_ascii(invert=True)
    except Exception:
        pass
    try:
        qr.make_image().save(ROOT / "qr.png")
        if os.name == "nt":
            os.startfile(ROOT / "qr.png")  # pop the QR up on screen
        print(" (QR code also opened as qr.png)")
    except Exception as e:
        print(f" (could not save qr.png: {e} - run: pip install pillow)")


def clamp(v, lo=-1.0, hi=1.0) -> float:
    try:
        v = float(v)
    except (TypeError, ValueError):
        return 0.0
    return lo if v < lo else hi if v > hi else v


# --------------------------------------------------------------------------- #
# Virtual pad wrapper
# --------------------------------------------------------------------------- #
class Pad:
    """One virtual Xbox 360 controller."""

    def __init__(self, dry_run: bool, on_feedback, loop=None):
        self.dry = dry_run
        self.on_feedback = on_feedback  # called (from any thread) with dict
        self.loop = loop
        self.pad = None
        self.want = (0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0)  # latest state from the phone
        self.down_at = {}                               # bit -> time it was pressed
        self.prev_down = 0
        self.timer = None
        if not dry_run:
            import vgamepad as vg
            self.pad = vg.VX360Gamepad()
            # Rumble / player-LED feedback is a bonus; never fail the pad over it.
            def notify(client, target, large_motor, small_motor, led_number, user_data):
                self._notify(client, target, large_motor, small_motor, led_number, user_data)
            try:
                self.pad.register_notification(notify)
            except Exception as e:
                print(f"\n(rumble feedback unavailable: {e})")
        self.last = None

    def _notify(self, client, target, large_motor, small_motor, led_number, user_data):
        self.on_feedback({"t": "fb", "large": large_motor, "small": small_motor, "player": led_number + 1})

    def apply(self, s: dict) -> None:
        self.want = (
            int(s.get("b", 0)) & 0xFFFF,
            clamp(s.get("lx")), clamp(s.get("ly")),
            clamp(s.get("rx")), clamp(s.get("ry")),
            clamp(s.get("lt"), 0, 1), clamp(s.get("rt"), 0, 1),
        )
        self._push()

    def _push(self) -> None:
        """Send `want` to the pad, but keep every press down for at least
        MIN_HOLD. Wi-Fi often delivers a quick tap's press + release in the
        same instant, and the game would never see the button go down."""
        self.timer = None
        b, lx, ly, rx, ry, lt, rt = self.want
        down = b | (LT_BIT if lt > 0.05 else 0) | (RT_BIT if rt > 0.05 else 0)
        now = time.monotonic()
        for bit in _bits(down & ~self.prev_down):
            self.down_at[bit] = now
        self.prev_down = down

        held, wait = 0, 0.0
        for bit, t in list(self.down_at.items()):
            if down & bit:
                continue
            left = MIN_HOLD - (now - t)
            if left > 0:
                held |= bit
                wait = max(wait, left)
            else:
                del self.down_at[bit]
        if held:
            b |= held & 0xFFFF
            if held & LT_BIT:
                lt = max(lt, 1.0)
            if held & RT_BIT:
                rt = max(rt, 1.0)
            if self.loop is not None:
                self.timer and self.timer.cancel()
                self.timer = self.loop.call_later(wait + 0.002, self._push)
        self._write((b, lx, ly, rx, ry, lt, rt))

    def _write(self, state) -> None:
        if state == self.last:
            return
        self.last = state
        b, lx, ly, rx, ry, lt, rt = state
        if self.dry:
            print(f"\r btn={b:04x} L=({lx:+.2f},{ly:+.2f}) R=({rx:+.2f},{ry:+.2f}) "
                  f"LT={lt:.2f} RT={rt:.2f}   ", end="", flush=True)
            return
        self.pad.report.wButtons = b
        self.pad.left_joystick_float(lx, ly)
        self.pad.right_joystick_float(rx, ry)
        self.pad.left_trigger_float(lt)
        self.pad.right_trigger_float(rt)
        self.pad.update()

    def neutral(self) -> None:
        self.apply({})

    def close(self) -> None:
        if self.timer:
            self.timer.cancel()
        self.down_at.clear()
        self.want = (0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
        self._write(self.want)
        if self.pad is not None:
            try:
                self.pad.unregister_notification()
            except Exception:
                pass
            del self.pad
            self.pad = None


# --------------------------------------------------------------------------- #
# Web handlers
# --------------------------------------------------------------------------- #
async def ws_handler(request: web.Request) -> web.WebSocketResponse:
    app = request.app
    ws = web.WebSocketResponse(heartbeat=5, max_msg_size=4096)
    await ws.prepare(request)
    loop = asyncio.get_running_loop()
    peer = request.remote

    def feedback(msg):  # may run on a ViGEm thread
        loop.call_soon_threadsafe(lambda: (not ws.closed) and asyncio.ensure_future(ws.send_json(msg)))

    try:
        pad = Pad(app["dry_run"], feedback, loop)
    except Exception as e:
        await ws.send_json({"t": "error", "msg": f"Could not create virtual controller: {e}"})
        await ws.close()
        return ws

    app["pads"].add(pad)
    print(f"\n[+] Phone connected from {peer} ({len(app['pads'])} connected)")
    await ws.send_json({"t": "hello", "dry": app["dry_run"]})
    last_msg = time.monotonic()

    async def watchdog():
        while not ws.closed:
            await asyncio.sleep(0.1)
            if time.monotonic() - last_msg > WATCHDOG_SECONDS:
                pad.neutral()  # phone froze / lost wifi: don't leave throttle stuck

    wd = asyncio.create_task(watchdog())
    try:
        async for msg in ws:
            if msg.type != WSMsgType.TEXT:
                continue
            last_msg = time.monotonic()
            try:
                data = json.loads(msg.data)
            except ValueError:
                continue
            if data.get("t") == "ping":
                await ws.send_json({"t": "pong", "id": data.get("id")})
            elif data.get("t") == "s":
                pad.apply(data)
    finally:
        wd.cancel()
        app["pads"].discard(pad)
        pad.close()
        print(f"\n[-] Phone {peer} disconnected ({len(app['pads'])} connected)")
    return ws


async def index(request):
    return web.FileResponse(STATIC / "index.html", headers={"Cache-Control": "no-cache"})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="don't create virtual pads, just print input")
    ap.add_argument("--port", type=int, default=PORT)
    args = ap.parse_args()

    if not args.dry_run:
        try:
            import vgamepad  # noqa: F401
        except Exception as e:
            print("ERROR: vgamepad / ViGEmBus not available:", e)
            print("Run setup.bat (installs the ViGEmBus driver), or use --dry-run to test.")
            return

    ip = lan_ip()
    cert, key = ensure_cert(ip)
    ssl_ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH)
    ssl_ctx.load_cert_chain(cert, key)

    app = web.Application()
    app["dry_run"] = args.dry_run
    app["pads"] = set()
    app.router.add_get("/", index)
    app.router.add_get("/ws", ws_handler)
    app.router.add_static("/", STATIC)

    url = f"https://{ip}:{args.port}/"
    print("=" * 60)
    print(" Phone Controller server" + ("  [DRY RUN]" if args.dry_run else ""))
    print(f" On your phone (same Wi-Fi) open:  {url}")
    print(" First time: tap 'Advanced' -> 'Proceed' on the security warning.")
    print("=" * 60)
    print_qr(url)
    print(" Ctrl+C to stop.\n")
    web.run_app(app, host="0.0.0.0", port=args.port, ssl_context=ssl_ctx, print=None)


if __name__ == "__main__":
    main()
