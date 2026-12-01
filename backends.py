"""Output backends: turn the phone's controller state into something the PC sees.

- Windows: a real virtual Xbox 360 controller (ViGEmBus via vgamepad).
- macOS:   keyboard + mouse (macOS has no way to create a virtual game
           controller without a signed system driver). Mapping lives in
           mac_keymap.json.

Every backend gets the full state tuple on each change:
    (buttons_bitmask, lx, ly, rx, ry, lt, rt)
"""

import asyncio
import json
import sys
from pathlib import Path

# XUSB button bits -> names used in the keymap
BUTTON_NAMES = {
    0x0001: "DPAD_UP", 0x0002: "DPAD_DOWN", 0x0004: "DPAD_LEFT", 0x0008: "DPAD_RIGHT",
    0x0010: "START", 0x0020: "BACK", 0x0040: "L3", 0x0080: "R3",
    0x0100: "LB", 0x0200: "RB", 0x1000: "A", 0x2000: "B", 0x4000: "X", 0x8000: "Y",
}


class WindowsGamepad:
    """Virtual Xbox 360 controller. Supports rumble + player number."""

    def __init__(self, on_feedback, loop=None):
        import vgamepad as vg
        self.pad = vg.VX360Gamepad()

        # Rumble / player-LED feedback is a bonus; never fail the pad over it.
        def notify(client, target, large_motor, small_motor, led_number, user_data):
            on_feedback({"t": "fb", "large": large_motor, "small": small_motor, "player": led_number + 1})
        try:
            self.pad.register_notification(notify)
        except Exception as e:
            print(f"\n(rumble feedback unavailable: {e})")

    def write(self, state) -> None:
        b, lx, ly, rx, ry, lt, rt = state
        self.pad.report.wButtons = b
        self.pad.left_joystick_float(lx, ly)
        self.pad.right_joystick_float(rx, ry)
        self.pad.left_trigger_float(lt)
        self.pad.right_trigger_float(rt)
        self.pad.update()

    def close(self) -> None:
        try:
            self.pad.unregister_notification()
        except Exception:
            pass
        del self.pad


class MacKeyboardMouse:
    """Keyboard + mouse output for macOS.

    Buttons, triggers and stick directions press keys (or mouse buttons);
    the right stick can move the mouse like a camera stick.
    Needs Accessibility permission for the terminal running the server.
    """

    TICK = 1 / 120  # mouse-move rate

    def __init__(self, on_feedback, loop=None, keymap=None):
        from pynput.keyboard import Controller as Keyboard, Key
        from pynput.mouse import Controller as Mouse, Button
        import Quartz  # comes with pynput on macOS (pyobjc)

        self.Key, self.Button, self.Q = Key, Button, Quartz
        self.kb, self.mouse = Keyboard(), Mouse()
        self.map = keymap or load_keymap()
        self.threshold = float(self.map.get("stick_threshold", 0.4))
        self.trigger_threshold = float(self.map.get("trigger_threshold", 0.3))
        self.rs_mouse = bool(self.map.get("right_stick_mouse", True))
        self.speed = float(self.map.get("mouse_speed", 22))
        self.down = {}            # action -> resolved key/button currently held
        self.rx = self.ry = 0.0
        on_feedback({"t": "fb", "large": 0, "small": 0, "player": 1})
        self.task = loop.create_task(self._mouse_loop()) if (loop and self.rs_mouse) else None

    # -- mapping -------------------------------------------------------------
    def _resolve(self, name):
        if not name:
            return None
        name = str(name).strip().lower()
        if name.startswith("mouse_"):
            return getattr(self.Button, name[6:], None)
        if len(name) == 1:
            return name
        return getattr(self.Key, name, None)

    def _actions(self, state):
        b, lx, ly, rx, ry, lt, rt = state
        acts = {name for bit, name in BUTTON_NAMES.items() if b & bit}
        if lt > self.trigger_threshold:
            acts.add("LT")
        if rt > self.trigger_threshold:
            acts.add("RT")
        t = self.threshold
        for prefix, x, y, use in (("LS", lx, ly, True), ("RS", rx, ry, not self.rs_mouse)):
            if not use:
                continue
            if y > t: acts.add(prefix + "_UP")
            if y < -t: acts.add(prefix + "_DOWN")
            if x < -t: acts.add(prefix + "_LEFT")
            if x > t: acts.add(prefix + "_RIGHT")
        return acts

    def _press(self, k):
        (self.mouse.press if isinstance(k, self.Button) else self.kb.press)(k)

    def _release(self, k):
        (self.mouse.release if isinstance(k, self.Button) else self.kb.release)(k)

    def write(self, state) -> None:
        want = self._actions(state)
        for act in [a for a in self.down if a not in want]:
            self._release(self.down.pop(act))
        for act in want - self.down.keys():
            k = self._resolve(self.map.get(act))
            if k is not None:
                self._press(k)
                self.down[act] = k
        self.rx, self.ry = state[3], state[4]

    # -- right stick -> mouse ------------------------------------------------
    async def _mouse_loop(self):
        Q = self.Q
        while True:
            await asyncio.sleep(self.TICK)
            mag = (self.rx * self.rx + self.ry * self.ry) ** 0.5
            if mag < 0.06:
                continue
            k = self.speed * mag ** 0.6 / mag   # curve: fine aim near centre
            dx, dy = int(round(self.rx * k)), int(round(-self.ry * k))
            if not dx and not dy:
                continue
            loc = Q.CGEventGetLocation(Q.CGEventCreate(None))
            held = {k for k in self.down.values() if isinstance(k, self.Button)}
            if self.Button.left in held:
                etype, btn = Q.kCGEventLeftMouseDragged, Q.kCGMouseButtonLeft
            elif self.Button.right in held:
                etype, btn = Q.kCGEventRightMouseDragged, Q.kCGMouseButtonRight
            else:
                etype, btn = Q.kCGEventMouseMoved, Q.kCGMouseButtonLeft
            ev = Q.CGEventCreateMouseEvent(None, etype, (loc.x + dx, loc.y + dy), btn)
            # games that lock the cursor read these deltas, not the position
            Q.CGEventSetIntegerValueField(ev, Q.kCGMouseEventDeltaX, dx)
            Q.CGEventSetIntegerValueField(ev, Q.kCGMouseEventDeltaY, dy)
            Q.CGEventPost(Q.kCGHIDEventTap, ev)

    def close(self) -> None:
        if self.task:
            self.task.cancel()
        for k in list(self.down.values()):
            try:
                self._release(k)
            except Exception:
                pass
        self.down.clear()


def load_keymap(path: Path = Path(__file__).parent / "mac_keymap.json") -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}


def default_backend():
    """The backend class for this OS, or None if unsupported."""
    if sys.platform == "win32":
        return WindowsGamepad
    if sys.platform == "darwin":
        return MacKeyboardMouse
    return None


def check_backend() -> str | None:
    """Return an error message if this OS's backend can't run, else None."""
    if sys.platform == "win32":
        try:
            import vgamepad  # noqa: F401
        except Exception as e:
            return (f"vgamepad / ViGEmBus not available: {e}\n"
                    "Run setup.bat (installs the ViGEmBus driver), or use --dry-run to test.")
    elif sys.platform == "darwin":
        try:
            import pynput  # noqa: F401
            import Quartz  # noqa: F401
        except Exception as e:
            return f"pynput not available: {e}\nRun ./setup.sh, or use --dry-run to test."
    else:
        return "This OS isn't supported yet (Windows and macOS are). Use --dry-run to test."
    return None
