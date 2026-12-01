# Phone Controller

Use your phone as a game controller for your computer.

- **Windows:** your phone shows up as a **virtual Xbox 360 controller**, so it works
  in any controller game (FIFA / EA FC, F1, …) and next to a real controller as Player 2.
- **macOS:** your phone drives the **keyboard and mouse** (see [macOS](#macos) below).

## One-time setup (Windows)

1. Install Python 3.10+ (tick "Add to PATH").
2. Double-click **`setup.bat`**. A **ViGEmBus** driver installer pops up. Click through it.
3. The first time the server starts, Windows Firewall asks about Python. Allow it on **Private networks**.

## macOS

macOS doesn't allow apps to create a virtual game controller (that needs a
system driver signed with special Apple permission), so on a Mac the phone
sends **keyboard and mouse** input instead. That works in any game that
supports keyboard + mouse.

**Setup (once):**

1. Install Python 3.10+ from python.org (or `brew install python`).
2. In Terminal, in this folder: `bash setup.sh`
3. **System Settings → Privacy & Security → Accessibility**: turn on the app you run
   the server from (Terminal, iTerm, VS Code…). Without this, key presses can't
   reach games. If macOS asks about incoming network connections for Python, allow it.

**Play:** `bash start.sh`, then connect the phone exactly as below.

**Default keys** (change them in `mac_keymap.json`, then restart the server):

| Phone | Mac | Phone | Mac |
|---|---|---|---|
| Left stick | W A S D | A | Space |
| Right stick | Mouse (camera) | B | C |
| RT | Left click | X | E |
| LT | Right click | Y | F |
| LB / RB | Q / R | L3 / R3 | Shift / V |
| View / Menu | Tab / Esc | D-pad | 1 2 3 4 |

Set `"right_stick_mouse": false` to make the right stick press arrow keys
instead. Sticks are digital on a Mac (a key is either down or up), and tilt
steering presses A / D.

## Playing

1. Double-click **`start.bat`** (Windows) or run **`bash start.sh`** (macOS). It prints a link and a QR code (also saved as `qr.png`).
2. Phone and PC must be on the **same Wi-Fi**. Scan the QR code / open the link.
3. You'll see a security warning (the certificate is self-signed). Tap **Advanced → Proceed**.
   HTTPS is needed so the browser allows the tilt sensor and keeps the screen on.
4. Pick **Football** or **Racing**, then tap.
5. Start the game **after** the phone is connected.

Tip: in Chrome's menu choose **Add to Home screen** for a fullscreen app icon.

## Layouts

**Gamepad (all games):** a full Xbox controller with both sticks, A/B/X/Y,
LB/RB, LT/RT, d-pad, View/Menu and L3/R3 stick clicks, laid out like a real pad.
Use it for any game that supports an Xbox controller.

**Football (PES / eFootball mobile "Classic" style):** floating move stick on the
left; Pass, Shoot, Through and Cross grouped bottom-right with a held **Dash**
button next to Pass. Hold Dash and slide your thumb onto Pass or Shoot to do
both. Switch, a skill-move stick, Jockey (LT), Team press (RB), d-pad tactics
and View/Menu round it out. Drag things around with ⚙ → Edit layout.

**Racing:** hold the phone like a steering wheel. The left pedal is the brake, the right
pedal is gas. Both are analog: the higher you press, the harder it pushes. Tap the
wheel to re-centre. Use ⚙ to change steering range, deadzone, smoothing and invert.

### F1 in-game settings (Settings → Controls → Calibration)

The app already handles deadzone, smoothing and the steering curve, so turn the
game's own versions off to avoid doubling them: **steering deadzone 0,
steering linearity 0, steering saturation 0** (or the lowest), throttle/brake
deadzone 0. Then tune feel in the app's ⚙ menu: lower **Steering range** =
more sensitive, higher **Steering curve** = calmer near the centre.

## Build your own layout

Tap **New layout** on the start screen (or ⚙ → **New**). In the builder:

- **Add**: pick any Xbox button, trigger, stick, d-pad arrow, tilt wheel or pedal.
- **Drag** to move (snaps to a grid). Select a control to **resize (− / +)**,
  **rename** it or **delete** it.
- Tap empty space to move the toolbar between top and bottom.

Customising a built-in layout automatically saves it as your own copy
("My Football"), so the originals are always there. Use ⚙ → **Duplicate**,
**Rename** and **Delete** to manage your layouts. Layouts are saved on the phone.

## With a real controller

- Your Xbox controller = Player 1, phone = Player 2 (shown in the status bar).
- FIFA: on the controller-select screen, move each icon to a side.
- F1: two players on one PC need the game's split-screen mode (not every F1 version has it).
- If the players come up swapped, plug in the real pad first, then connect the phone.

## Best experience

- Use **5 GHz Wi-Fi**, or turn on your phone's hotspot and connect the PC to it.
  The status bar shows latency. Under 20 ms is great.
- If the phone disconnects or freezes, all inputs are released within 0.5 s, so the
  car never keeps accelerating on its own.

## Testing without the driver

```
python server.py --dry-run
```
This prints the phone's inputs in the terminal instead of creating a controller.
