'use strict';

const APP_VERSION = '1.7';

// Xbox 360 button bits (XUSB)
const BTN = {
  UP: 0x0001, DOWN: 0x0002, LEFT: 0x0004, RIGHT: 0x0008,
  START: 0x0010, BACK: 0x0020, LS: 0x0040, RS: 0x0080,
  LB: 0x0100, RB: 0x0200, A: 0x1000, B: 0x2000, X: 0x4000, Y: 0x8000,
};

// Line icons (stroke = currentColor)
const ICONS = {
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  view: '<rect x="3.5" y="8" width="11" height="9" rx="2"/><path d="M8.5 5h10a2 2 0 0 1 2 2v7"/>',
  menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9 7V5h6v2M6.5 7l1 12h9l1-12"/>',
  text: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  undo: '<path d="M8 8H4V4"/><path d="M4.5 8A8 8 0 1 1 6 17"/>',
};
const svg = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;

// --------------------------------------------------------------------------
// Built-in layouts. Positions are the control's centre in vw / vh (stick
// zones and pedals use a [left, top, width, height] box instead).
// --------------------------------------------------------------------------
const LAYOUTS = {
  // Standard gamepad: every Xbox control, positioned like a real pad.
  pad: [
    { type: 'trig', axis: 'lt', label: 'LT', x: 9, y: 9, w: '15vw', h: '12vh' },
    { type: 'btn', bit: BTN.LB, label: 'LB', x: 25, y: 9, w: '14vw', h: '12vh', cls: 'rect' },
    { type: 'btn', bit: BTN.RB, label: 'RB', x: 75, y: 9, w: '14vw', h: '12vh', cls: 'rect' },
    { type: 'trig', axis: 'rt', label: 'RT', x: 91, y: 9, w: '15vw', h: '12vh' },
    { type: 'btn', bit: BTN.LS, label: 'L3', x: 30, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'btn', bit: BTN.BACK, icon: 'view', label: '', x: 42, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'btn', bit: BTN.START, icon: 'menu', label: '', x: 58, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'btn', bit: BTN.RS, label: 'R3', x: 70, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'stick', axes: ['lx', 'ly'], floating: false, box: [2, 30, 34, 68], label: '' },
    { type: 'btn', bit: BTN.UP, icon: 'up', label: '', x: 44, y: 49, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'btn', bit: BTN.LEFT, icon: 'left', label: '', x: 38, y: 62, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'btn', bit: BTN.RIGHT, icon: 'right', label: '', x: 50, y: 62, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'btn', bit: BTN.DOWN, icon: 'down', label: '', x: 44, y: 75, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'stick', axes: ['rx', 'ry'], floating: false, box: [53, 50, 19, 48], label: '' },
    { type: 'btn', bit: BTN.Y, label: 'Y', x: 86, y: 32, w: '17vh', h: '17vh', cls: 'y', slide: true },
    { type: 'btn', bit: BTN.X, label: 'X', x: 77.5, y: 53, w: '17vh', h: '17vh', cls: 'x', slide: true },
    { type: 'btn', bit: BTN.B, label: 'B', x: 94.5, y: 53, w: '17vh', h: '17vh', cls: 'b', slide: true },
    { type: 'btn', bit: BTN.A, label: 'A', x: 86, y: 74, w: '17vh', h: '17vh', cls: 'a', slide: true },
  ],
  // Football, PES / eFootball mobile "Classic" style: floating stick on the
  // left; Pass / Shoot / Through / Cross grouped bottom-right with a held DASH
  // beside Pass. Hold Dash and slide onto Pass/Shoot to do both.
  // Sub-labels show defence actions (EA FC default controls).
  fifa: [
    { type: 'stick', axes: ['lx', 'ly'], floating: true, sprint: true, box: [0, 18, 40, 82], label: 'Move' },
    { type: 'trig', axis: 'lt', label: 'LT', sub: 'Jockey', x: 9, y: 9, w: '15vw', h: '12vh' },
    { type: 'btn', bit: BTN.BACK, icon: 'view', label: '', x: 37, y: 9, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.START, icon: 'menu', label: '', x: 63, y: 9, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.RB, label: 'RB', sub: 'Team press', x: 91, y: 9, w: '15vw', h: '12vh', cls: 'rect' },
    { type: 'btn', bit: BTN.LEFT, icon: 'left', label: '', x: 41, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.UP, icon: 'up', label: '', x: 47, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.DOWN, icon: 'down', label: '', x: 53, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.RIGHT, icon: 'right', label: '', x: 59, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'stick', axes: ['rx', 'ry'], floating: false, box: [44, 60, 16, 38], label: 'Skills' },
    { type: 'btn', bit: BTN.LB, label: 'Switch', sub: 'LB', x: 70, y: 56, w: '15vh', h: '15vh', cls: 'lb', slide: true },
    { type: 'btn', bit: BTN.Y, label: 'Through', sub: 'Keeper', x: 82, y: 52, w: '18vh', h: '18vh', cls: 'y', slide: true },
    { type: 'btn', bit: BTN.B, label: 'Cross', sub: 'Tackle', x: 93, y: 47, w: '18vh', h: '18vh', cls: 'b', slide: true },
    { type: 'trig', axis: 'rt', latch: true, label: 'Dash', sub: 'RT', x: 67, y: 80, w: '17vh', h: '17vh', cls: 'round', slide: true },
    { type: 'btn', bit: BTN.A, label: 'Pass', sub: 'Contain', x: 80, y: 78, w: '21vh', h: '21vh', cls: 'a', slide: true },
    { type: 'btn', bit: BTN.X, label: 'Shoot', sub: 'Slide', x: 92.5, y: 72, w: '21vh', h: '21vh', cls: 'x', slide: true },
  ],
  // Racing: hold like a wheel, thumbs on the pedals. Touch = full, slide
  // down to ease off. F1 25 default Xbox mapping for the buttons.
  f1: [
    { type: 'pedal', axis: 'lt', label: 'Brake', cls: 'brake', box: [1, 26, 21, 70] },
    { type: 'pedal', axis: 'rt', label: 'Gas', cls: 'gas', box: [78, 26, 21, 70] },
    { type: 'btn', bit: BTN.X, label: 'Gear −', sub: 'X', x: 11.5, y: 13, w: '20vw', h: '16vh', cls: 'rect x' },
    { type: 'btn', bit: BTN.A, label: 'Gear +', sub: 'A', x: 88.5, y: 13, w: '20vw', h: '16vh', cls: 'rect a' },
    { type: 'wheel', x: 50, y: 42, w: '32vh', h: '32vh' },
    { type: 'btn', bit: BTN.BACK, icon: 'view', label: '', x: 37, y: 12, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.START, icon: 'menu', label: '', x: 63, y: 12, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.LB, label: 'Radio', sub: 'LB', x: 30, y: 58, w: '17vh', h: '17vh', cls: 'lb' },
    { type: 'btn', bit: BTN.RB, label: 'RB', sub: 'Look back', x: 30, y: 84, w: '14vh', h: '14vh' },
    { type: 'btn', bit: BTN.Y, label: 'DRS', sub: 'Pit limiter', x: 70, y: 58, w: '19vh', h: '19vh', cls: 'y' },
    { type: 'btn', bit: BTN.B, label: 'Overtake', sub: 'B', x: 70, y: 84, w: '16vh', h: '16vh', cls: 'b long' },
    { type: 'btn', bit: BTN.LEFT, icon: 'left', label: '', x: 41, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.UP, icon: 'up', label: '', x: 47, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.DOWN, icon: 'down', label: '', x: 53, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.RIGHT, icon: 'right', label: '', x: 59, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
  ],
};
const BUILTIN = {
  pad: { name: 'Gamepad', desc: 'Full Xbox controller for any game', ico: 'pad' },
  fifa: { name: 'Football', desc: 'PES-style buttons, hold to dash', ico: 'ball' },
  f1: { name: 'Racing', desc: 'Tilt to steer, analog pedals', ico: 'wheel' },
};

// Everything the layout builder can add.
const PALETTE = [
  ['Face buttons', [
    { type: 'btn', bit: BTN.A, label: 'A', cls: 'a', w: '17vh', h: '17vh', slide: true },
    { type: 'btn', bit: BTN.B, label: 'B', cls: 'b', w: '17vh', h: '17vh', slide: true },
    { type: 'btn', bit: BTN.X, label: 'X', cls: 'x', w: '17vh', h: '17vh', slide: true },
    { type: 'btn', bit: BTN.Y, label: 'Y', cls: 'y', w: '17vh', h: '17vh', slide: true },
  ]],
  ['Shoulders & triggers', [
    { type: 'btn', bit: BTN.LB, label: 'LB', cls: 'rect', w: '14vw', h: '12vh' },
    { type: 'btn', bit: BTN.RB, label: 'RB', cls: 'rect', w: '14vw', h: '12vh' },
    { type: 'trig', axis: 'lt', label: 'LT', w: '15vw', h: '12vh' },
    { type: 'trig', axis: 'rt', label: 'RT', w: '15vw', h: '12vh' },
  ]],
  ['D-pad & menu', [
    { type: 'btn', bit: BTN.UP, icon: 'up', label: '', cls: 'rect small', w: '11vh', h: '11vh', slide: true, name: 'Up' },
    { type: 'btn', bit: BTN.DOWN, icon: 'down', label: '', cls: 'rect small', w: '11vh', h: '11vh', slide: true, name: 'Down' },
    { type: 'btn', bit: BTN.LEFT, icon: 'left', label: '', cls: 'rect small', w: '11vh', h: '11vh', slide: true, name: 'Left' },
    { type: 'btn', bit: BTN.RIGHT, icon: 'right', label: '', cls: 'rect small', w: '11vh', h: '11vh', slide: true, name: 'Right' },
    { type: 'btn', bit: BTN.BACK, icon: 'view', label: '', cls: 'small', w: '9vh', h: '9vh', name: 'View' },
    { type: 'btn', bit: BTN.START, icon: 'menu', label: '', cls: 'small', w: '9vh', h: '9vh', name: 'Menu' },
    { type: 'btn', bit: BTN.LS, label: 'L3', cls: 'small', w: '9vh', h: '9vh' },
    { type: 'btn', bit: BTN.RS, label: 'R3', cls: 'small', w: '9vh', h: '9vh' },
  ]],
  ['Sticks', [
    { type: 'stick', axes: ['lx', 'ly'], floating: false, box: [0, 0, 30, 56], label: '', name: 'Left stick' },
    { type: 'stick', axes: ['lx', 'ly'], floating: true, sprint: true, box: [0, 0, 38, 70], label: 'Move', name: 'Floating move' },
    { type: 'stick', axes: ['rx', 'ry'], floating: false, box: [0, 0, 22, 46], label: '', name: 'Right stick' },
  ]],
  ['Racing', [
    { type: 'wheel', w: '32vh', h: '32vh', name: 'Tilt wheel' },
    { type: 'pedal', axis: 'rt', label: 'Gas', cls: 'gas', box: [0, 0, 18, 64], name: 'Gas pedal' },
    { type: 'pedal', axis: 'lt', label: 'Brake', cls: 'brake', box: [0, 0, 18, 64], name: 'Brake pedal' },
  ]],
];
const AXIS_NAME = { lt: 'LT', rt: 'RT' };

// --------------------------------------------------------------------------
// Settings
// --------------------------------------------------------------------------
const DEFAULTS = {
  layout: 'fifa', range: 40, dead: 1.5, smooth: 0.35, curve: 1.3, invert: false, haptic: true, rumble: true,
  sprintMode: 'hold', stickSprint: true, sprintStyle: 'controlled', pedalMode: 'slide', v: 2, userLayouts: {},
};
const cfg = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('pc-cfg') || '{}'));
const saveCfg = () => localStorage.setItem('pc-cfg', JSON.stringify(cfg));
if (cfg.v !== 2) {          // v2: PES-style football layout - old tweaks don't fit it
  cfg.v = 2;
  cfg.sprintMode = 'hold';
  if (cfg.custom) { delete cfg.custom.fifa; delete cfg.custom.f1; }
  saveCfg();
}
cfg.userLayouts = cfg.userLayouts || {};
if (!cfg.fcButtonsFixed) {  // Shoot is X and Cross is B in EA FC: fix saved copies
  for (const l of Object.values(cfg.userLayouts)) {
    for (const c of l.controls) {
      if (c.type !== 'btn') continue;
      if (c.label === 'Shoot' && c.bit === BTN.B) Object.assign(c, { bit: BTN.X, sub: 'Slide', cls: (c.cls || '').replace(/\bb\b/, 'x') });
      else if (c.label === 'Cross' && c.bit === BTN.X) Object.assign(c, { bit: BTN.B, sub: 'Tackle', cls: (c.cls || '').replace(/\bx\b/, 'b') });
    }
  }
  cfg.fcButtonsFixed = true;
  saveCfg();
}

const isUser = (id) => !!cfg.userLayouts[id];
const layoutExists = (id) => isUser(id) || !!LAYOUTS[id];
const layoutName = (id) => (isUser(id) ? cfg.userLayouts[id].name : (BUILTIN[id] || {}).name || id);
const controls = () => (isUser(cfg.layout) ? cfg.userLayouts[cfg.layout].controls : LAYOUTS[cfg.layout]);
if (!layoutExists(cfg.layout)) cfg.layout = 'pad';

// --------------------------------------------------------------------------
// Controller state + networking
// --------------------------------------------------------------------------
const state = { b: 0, lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0 };
let ws = null, connected = false, flushQueued = false, lastSend = 0, player = 0, rtt = null;

function markDirty() {
  if (flushQueued) return;
  flushQueued = true;
  queueMicrotask(flush);
}
function flush() {
  flushQueued = false;
  if (!connected || !ws || ws.readyState !== WebSocket.OPEN) return;
  const r = (v) => Math.round(v * 1000) / 1000;
  ws.send(JSON.stringify({ t: 's', b: state.b, lx: r(state.lx), ly: r(state.ly),
    rx: r(state.rx), ry: r(state.ry), lt: r(state.lt), rt: r(state.rt) }));
  lastSend = performance.now();
}
setInterval(() => { if (performance.now() - lastSend > 90) flush(); }, 100); // keep-alive

let pingId = 0, pingAt = 0;
setInterval(() => {
  if (!connected || ws.readyState !== WebSocket.OPEN) return;
  pingAt = performance.now();
  ws.send(JSON.stringify({ t: 'ping', id: ++pingId }));
}, 2000);

function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
  ws.onopen = () => { connected = true; updateStatus(); markDirty(); };
  ws.onclose = () => { connected = false; player = 0; rtt = null; updateStatus(); stopRumble(); setTimeout(connect, 1000); };
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'pong' && m.id === pingId) rtt = performance.now() - pingAt;
    else if (m.t === 'fb') { player = m.player; rumble(m.large, m.small); }
    else if (m.t === 'error') alert(m.msg);
    updateStatus();
  };
}

const $ = (id) => document.getElementById(id);
let shownPlayer = 0, wasConnected = false;
function updateStatus() {
  $('dot').classList.toggle('ok', connected);
  $('startDot').classList.toggle('ok', connected);
  $('startConn').textContent = connected ? (player ? `Connected · Player ${player}` : 'Connected to PC') : 'Looking for your PC…';
  $('statusText').textContent = connected ? (player ? `P${player}` : 'Connected') : 'Connecting';
  const ping = $('ping');
  ping.classList.toggle('hidden', !(connected && rtt != null));
  if (rtt != null) {
    ping.textContent = `${Math.round(rtt)} ms`;
    ping.className = rtt < 30 ? 'good' : rtt < 60 ? 'ok' : 'bad';
  }
  if (connected && player && player !== shownPlayer) toast(`Connected as Player ${player}`);
  if (!connected && wasConnected) toast('Connection lost — reconnecting');
  shownPlayer = connected ? player : 0;
  wasConnected = connected;
}

let toastTimer = null;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---- rumble (Android only; iOS has no vibration API) ----
let rumbleTimer = null;
function rumble(large, small) {
  if (!cfg.rumble || !navigator.vibrate) return;
  const strength = Math.max(large, small) / 255;
  stopRumble();
  if (strength < 0.08) return;
  const on = Math.round(20 + 60 * strength);
  const pulse = () => navigator.vibrate(on);
  pulse();
  rumbleTimer = setInterval(pulse, 90);
}
function stopRumble() {
  if (rumbleTimer) { clearInterval(rumbleTimer); rumbleTimer = null; navigator.vibrate && navigator.vibrate(0); }
}
const tick = () => { if (cfg.haptic && navigator.vibrate) navigator.vibrate(10); };

// --------------------------------------------------------------------------
// Building the controls
// --------------------------------------------------------------------------
const pad = $('pad');
let wheelEl = null;

function el(cls, parent, text) {
  const d = document.createElement('div');
  d.className = cls;
  if (text != null) d.textContent = text;
  if (parent) parent.appendChild(d);
  return d;
}

// Position tweaks {dx, dy, s} (vw, vh, scale). Built-in layouts keep them in
// cfg.custom[layout][index]; your own layouts store them on each control.
const NO_OV = { dx: 0, dy: 0, s: 1 };
function ov(c) {
  if (isUser(cfg.layout)) return c.ov || NO_OV;
  return ((cfg.custom || {})[cfg.layout] || {})[c.i] || NO_OV;
}
function setOv(c, o) {
  if (isUser(cfg.layout)) c.ov = o;
  else {
    cfg.custom = cfg.custom || {};
    cfg.custom[cfg.layout] = cfg.custom[cfg.layout] || {};
    cfg.custom[cfg.layout][c.i] = o;
  }
  saveCfg();
}
const scaleLen = (len, s) => len.replace(/^([\d.]+)/, (n) => String(parseFloat(n) * s));
function place(d, c) {
  const o = ov(c);
  if (c.box) {
    const [l, t, w, h] = c.box;
    d.style.left = (l + o.dx + w * (1 - o.s) / 2) + 'vw'; d.style.top = (t + o.dy + h * (1 - o.s) / 2) + 'vh';
    d.style.width = (w * o.s) + 'vw'; d.style.height = (h * o.s) + 'vh';
  } else {
    d.style.left = (c.x + o.dx) + 'vw'; d.style.top = (c.y + o.dy) + 'vh';
    d.style.width = scaleLen(c.w, o.s); d.style.height = scaleLen(c.h, o.s);
    d.style.fontSize = '';
    if (o.s !== 1) d.style.fontSize = `calc(${getComputedStyle(d).fontSize} * ${o.s})`;
  }
}

function setLabel(d, c) {
  d.textContent = '';
  if (c.icon) d.insertAdjacentHTML('beforeend', svg(c.icon));
  if (c.label) {
    const b = document.createElement('b');
    b.className = 'lbl';
    b.textContent = c.label;
    d.appendChild(b);
  }
  if (c.sub) {
    const s = document.createElement('small');
    s.className = 'sub';
    s.textContent = c.sub;
    d.appendChild(s);
  }
}

// Triggers and buttons can be held by several sources at once (e.g. the RB
// button AND stick-push sprint); they only release when every source lets go.
const holds = { lt: new Set(), rt: new Set() };
function hold(axis, src, on) {
  const had = holds[axis].has(src);
  if (on === had) return;
  on ? holds[axis].add(src) : holds[axis].delete(src);
  state[axis] = holds[axis].size ? 1 : 0;
  markDirty();
}
const bitHolds = new Map(); // button bit -> Set of sources
function holdBit(bit, src, on) {
  let s = bitHolds.get(bit);
  if (!s) bitHolds.set(bit, (s = new Set()));
  if (on === s.has(src)) return;
  on ? s.add(src) : s.delete(src);
  state.b = s.size ? (state.b | bit) : (state.b & ~bit);
  markDirty();
}

// Football sprint. EA FC: RT = full sprint (knocks the ball ahead),
// RB = Controlled Sprint (keeps the ball close). Default: controlled.
const sprintIsControlled = () => cfg.sprintStyle !== 'full';
function sprintHold(src, on) {
  if (sprintIsControlled()) holdBit(BTN.RB, 'sprint-' + src, on);
  else hold('rt', 'sprint-' + src, on);
}
const sprintHeld = (src) => (sprintIsControlled()
  ? (bitHolds.get(BTN.RB) || new Set()).has('sprint-' + src)
  : holds.rt.has('sprint-' + src));

// Track each finger on the element it started on.
function onTouch(d, { down, move, up }) {
  const active = new Set();
  d.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    d.setPointerCapture(e.pointerId);
    active.add(e.pointerId);
    down && down(e);
  });
  d.addEventListener('pointermove', (e) => { if (active.has(e.pointerId) && move) move(e); });
  const end = (e) => {
    if (!active.delete(e.pointerId)) return;
    up && up(e, active.size);
  };
  d.addEventListener('pointerup', end);
  d.addEventListener('pointercancel', end);
  d.addEventListener('lostpointercapture', end);
}

// Every pressable control gets _press/_release with a reference count, so it
// can be held by its own finger AND by a finger that slid onto it.
function pressable(d, onDown, onUp) {
  let n = 0;
  d._press = () => { if (n++ === 0) { onDown(); d.classList.add('on'); tick(); } };
  d._release = () => { if (n > 0 && --n === 0) { onUp(); d.classList.remove('on'); } };
}

// PES-style slide-on: a finger that started on an action button and slides
// onto another one presses that one too (e.g. hold DASH, roll onto PASS).
function slideOn(d) {
  const extra = new Map(); // pointerId -> element pressed by sliding
  return {
    move(e) {
      if (!d._c.slide) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      let t = hit && hit.closest('.ctl.btn');
      if (!t || t === d || !t._press || !t._c || !t._c.slide) t = null;
      const cur = extra.get(e.pointerId) || null;
      if (t === cur) return;
      if (cur) cur._release();
      if (t) { t._press(); extra.set(e.pointerId, t); } else extra.delete(e.pointerId);
    },
    up(e) {
      const cur = extra.get(e.pointerId);
      if (cur) { cur._release(); extra.delete(e.pointerId); }
    },
  };
}

function wire(d) {
  const s = slideOn(d);
  onTouch(d, {
    down: () => d._press(),
    move: s.move,
    up: (e) => { s.up(e); d._release(); },
  });
}

function makeButton(c) {
  const d = el('ctl btn ' + (c.cls || ''), pad);
  setLabel(d, c);
  d._c = c;
  place(d, c);
  pressable(d,
    () => holdBit(c.bit, 'btn' + c.i, true),
    () => holdBit(c.bit, 'btn' + c.i, false));
  wire(d);
}

let latchEl = null;
function setLatch(on) {
  sprintHold('latch', on);
  if (latchEl) latchEl.classList.toggle('on', on);
}
function makeTrigger(c) {
  const d = el('ctl btn ' + (c.cls === 'round' ? 'trig' : 'rect trig'), pad);
  d._c = c;
  place(d, c);
  if (c.latch) {
    // the football Dash button: follows the sprint style setting
    const sub = sprintIsControlled() ? 'RB' : 'RT';
    if (cfg.sprintMode === 'toggle') {
      // Tap = sprint stays on. Ends when you tap again or let go of the move stick.
      latchEl = d;
      setLabel(d, Object.assign({}, c, { sub: sub + ' · tap' }));
      d._press = () => { setLatch(!sprintHeld('latch')); tick(); };
      d._release = () => {};
      onTouch(d, { down: () => d._press() });
      return;
    }
    setLabel(d, Object.assign({}, c, { sub }));
    pressable(d, () => sprintHold('btn' + c.i, true), () => sprintHold('btn' + c.i, false));
    wire(d);
    return;
  }
  setLabel(d, c);
  pressable(d, () => hold(c.axis, 'btn' + c.i, true), () => hold(c.axis, 'btn' + c.i, false));
  wire(d);
}

const resetters = new Set();
window.addEventListener('resize', () => resetters.forEach((f) => f()));

function makeStick(c) {
  const zone = el('ctl stick-zone' + (c.floating ? ' floating' : ''), pad);
  zone._c = c;
  place(zone, c);
  if (c.label) el('zone-label', zone, c.label);
  const base = el('stick-base', zone), knob = el('stick-knob', zone);
  let id = null, ox = 0, oy = 0;
  const home = () => {
    const r = zone.getBoundingClientRect();
    return [r.width / 2, c.floating ? r.height * 0.55 : r.height / 2];
  };
  const put = (n, x, y) => { n.style.left = x + 'px'; n.style.top = y + 'px'; };
  const reset = () => {
    const [hx, hy] = home();
    put(base, hx, hy); put(knob, hx, hy);
  };
  zone._reset = reset;
  requestAnimationFrame(reset);
  resetters.add(reset);

  const update = (e) => {
    const r = zone.getBoundingClientRect();
    const radius = base.offsetWidth / 2;
    let dx = e.clientX - r.left - ox, dy = e.clientY - r.top - oy;
    const len = Math.hypot(dx, dy);
    if (c.sprint && cfg.stickSprint) {
      // hysteresis: on past 120% of the ring, off only back inside 90%
      const was = zone.classList.contains('sprint');
      const sprinting = was ? len > radius * 0.9 : len > radius * 1.2;
      if (sprinting && !was) tick();
      zone.classList.toggle('sprint', sprinting);
      sprintHold('stick', sprinting);
    }
    if (len > radius) { dx *= radius / len; dy *= radius / len; }
    put(knob, ox + dx, oy + dy);
    let vx = dx / radius, vy = -dy / radius;
    const m = Math.hypot(vx, vy), dz = 0.08;  // small radial deadzone
    if (m < dz) { vx = vy = 0; } else { const s = (m - dz) / (1 - dz) / m; vx *= s; vy *= s; }
    state[c.axes[0]] = vx; state[c.axes[1]] = vy;
    markDirty();
  };
  onTouch(zone, {
    down: (e) => {
      if (id !== null) return;
      id = e.pointerId;
      const r = zone.getBoundingClientRect();
      if (c.floating) { ox = e.clientX - r.left; oy = e.clientY - r.top; put(base, ox, oy); }
      else { [ox, oy] = home(); }
      zone.classList.add('active');
      update(e);
    },
    move: (e) => { if (e.pointerId === id) update(e); },
    up: (e) => {
      if (e.pointerId !== id) return;
      id = null;
      zone.classList.remove('active', 'sprint');
      if (c.sprint) { sprintHold('stick', false); setLatch(false); }
      state[c.axes[0]] = 0; state[c.axes[1]] = 0;
      reset(); markDirty();
    },
  });
}

function makePedal(c) {
  const d = el('ctl pedal ' + (c.cls || ''), pad);
  d._c = c;
  place(d, c);
  const fill = el('fill', d);
  const pct = el('pct', d);
  el('pedal-name', d, c.label);
  const set = (v) => {
    state[c.axis] = v;
    fill.style.transform = `scaleY(${v})`;
    pct.textContent = v > 0 ? Math.round(v * 100) : '';
    d.classList.toggle('on', v > 0);
    markDirty();
  };
  let startY = 0;
  const fromEvent = (e) => {
    const r = d.getBoundingClientRect();
    let v;
    if (cfg.pedalMode === 'slide') {
      // touch = 100%; slide down to ease off (35% of the pedal height = 0%)
      v = 1 - Math.max(0, e.clientY - startY) / (r.height * 0.35);
    } else {
      v = (r.bottom - e.clientY) / (r.height * 0.85); // higher = more
    }
    set(Math.min(1, Math.max(0.05, v)));
  };
  onTouch(d, {
    down: (e) => { startY = e.clientY; fromEvent(e); tick(); },
    move: (e) => { if (e.clientY < startY) startY = e.clientY; fromEvent(e); },
    up: (e, left) => { if (!left) set(0); },
  });
}

function makeWheel(c) {
  const d = el('ctl wheel', pad);
  d._c = c;
  place(d, c);
  const rim = el('rim', d);
  el('spoke', rim); el('mark', rim);
  const val = el('val', d, 'Tap to centre');
  wheelEl = { d, rim, val };
  onTouch(d, { down: () => { recenter(); tick(); } });
}

function build() {
  pad.innerHTML = '';
  resetters.clear();
  wheelEl = null;
  for (const k in state) state[k] = 0;
  holds.lt.clear(); holds.rt.clear(); bitHolds.clear();
  latchEl = null;
  const list = controls();
  list.forEach((c, i) => {
    c.i = i;
    ({ btn: makeButton, trig: makeTrigger, stick: makeStick, pedal: makePedal, wheel: makeWheel })[c.type](c);
  });
  $('empty').classList.toggle('hidden', list.length > 0);
  markDirty();
}

// --------------------------------------------------------------------------
// Layout builder: drag to move (snaps to a grid), resize, add from the
// palette, rename, delete. Editing the controls of a built-in layout makes
// your own copy, so the originals are always there.
// --------------------------------------------------------------------------
let selected = null;
const editLayer = $('editLayer');
const SNAP = 1; // vw / vh

const clone = (o) => JSON.parse(JSON.stringify(o));
function newId() { return 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function createLayout(name, list) {
  const id = newId();
  cfg.userLayouts[id] = { name, controls: list };
  saveCfg();
  return id;
}
// copy of the current layout with its position tweaks baked in
function snapshot() {
  return controls().map((c) => {
    const o = ov(c), n = clone(c);
    delete n.i;
    if (o !== NO_OV) n.ov = clone(o);
    return n;
  });
}
function ensureOwn() {
  if (isUser(cfg.layout)) return;
  const name = 'My ' + layoutName(cfg.layout);
  cfg.layout = createLayout(name, snapshot());
  saveCfg();
  $('eReset').classList.add('hidden');
  refreshLayoutUI();
  toast(`Saved as “${name}” — your own copy`);
}
function useLayout(id) {
  cfg.layout = id;
  saveCfg();
  build();
  refreshLayoutUI();
}

function select(d) {
  pad.querySelectorAll('.ctl.sel').forEach((n) => n.classList.remove('sel'));
  selected = d;
  if (d) d.classList.add('sel');
  const c = d && d._c;
  editLayer.classList.toggle('has-sel', !!d);
  $('eRename').disabled = !(c && (c.type === 'btn' || c.type === 'trig' || c.type === 'pedal' || c.type === 'stick'));
  $('eTitle').textContent = c ? controlName(c) : layoutName(cfg.layout);
}
function controlName(c) {
  if (c.type === 'stick') return c.axes[0] === 'lx' ? 'Left stick' : 'Right stick';
  if (c.type === 'wheel') return 'Tilt wheel';
  if (c.type === 'pedal') return `${c.label || 'Pedal'} pedal · ${AXIS_NAME[c.axis]}`;
  if (c.type === 'trig') return `${c.label || ''} · ${AXIS_NAME[c.axis]}`;
  const key = Object.keys(BTN).find((k) => BTN[k] === c.bit) || '';
  const nice = { BACK: 'View', START: 'Menu', LS: 'L3', RS: 'R3' }[key] || key;
  return c.label && c.label !== nice ? `${c.label} · ${nice}` : nice;
}
function reselect(i) { build(); select(i != null ? pad.children[i] || null : null); }

function openEditor() {
  $('settings').classList.add('hidden');
  editLayer.classList.remove('hidden');
  document.body.classList.add('editing');
  $('eReset').classList.toggle('hidden', isUser(cfg.layout));
  select(null);
}
function closeEditor() {
  select(null);
  editLayer.classList.add('hidden');
  document.body.classList.remove('editing');
  build();
}

let drag = null;
editLayer.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#editBar')) return;
  editLayer.style.pointerEvents = 'none';
  const hit = document.elementFromPoint(e.clientX, e.clientY);
  editLayer.style.pointerEvents = '';
  const d = hit && hit.closest('.ctl');
  select(d);
  if (!d) { editLayer.classList.toggle('bar-bottom'); return; } // tap empty space: move the toolbar
  dodgeBar(d);
  editLayer.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, o: Object.assign({}, ov(d._c)), moved: false };
});
editLayer.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id || !selected) return;
  const o = Object.assign({}, drag.o);
  const snap = (v) => Math.round(v / SNAP) * SNAP;
  o.dx = drag.o.dx + snap((e.clientX - drag.x) / innerWidth * 100);
  o.dy = drag.o.dy + snap((e.clientY - drag.y) / innerHeight * 100);
  if (o.dx === drag.o.dx && o.dy === drag.o.dy && !drag.moved) return;
  drag.moved = true;
  setOv(selected._c, o);
  place(selected, selected._c);
  if (selected._reset) selected._reset();
  dodgeBar(selected);
});
// keep the toolbar away from whatever you're working on
function dodgeBar(d) {
  const r = d.getBoundingClientRect();
  const cy = (r.top + r.bottom) / 2 / innerHeight;
  if (cy < 0.3) editLayer.classList.add('bar-bottom');
  else if (cy > 0.7) editLayer.classList.remove('bar-bottom');
}
const endDrag = () => { drag = null; };
editLayer.addEventListener('pointerup', endDrag);
editLayer.addEventListener('pointercancel', endDrag);

function resizeSel(f) {
  if (!selected) return;
  const c = selected._c;
  const o = Object.assign({}, ov(c));
  o.s = Math.min(2.5, Math.max(0.4, Math.round(o.s * f * 100) / 100));
  setOv(c, o);
  reselect(c.i);
}
function renameSel() {
  if (!selected) return;
  const i = selected._c.i;
  const cur = selected._c.label || '';
  const name = prompt('Label for this control', cur);
  if (name == null) return;
  ensureOwn();
  const c = controls()[i];
  c.label = name.trim().slice(0, 14);
  if (c.icon && c.label) delete c.icon;
  c.cls = (c.cls || '').replace(/\blong\b/, '').trim() + (c.label.length > 6 && c.type === 'btn' ? ' long' : '');
  saveCfg();
  reselect(i);
}
function deleteSel() {
  if (!selected) return;
  const i = selected._c.i;
  ensureOwn();
  controls().splice(i, 1);
  saveCfg();
  reselect(null);
}
function addControl(tpl) {
  ensureOwn();
  const c = clone(tpl);
  delete c.name;
  if (c.box) { c.box[0] = 50 - c.box[2] / 2; c.box[1] = 50 - c.box[3] / 2; } else { c.x = 50; c.y = 52; }
  const list = controls();
  list.push(c);
  saveCfg();
  closePalette();
  reselect(list.length - 1);
}

// palette sheet
function renderPalette() {
  const g = $('paletteGrid');
  g.textContent = '';
  for (const [title, items] of PALETTE) {
    const h = document.createElement('h3');
    h.textContent = title;
    g.appendChild(h);
    const row = el('chips', g);
    for (const t of items) {
      const b = document.createElement('button');
      b.className = 'chip';
      const prev = el('chip-prev ' + t.type + ' ' + (t.cls || ''), b);
      if (t.icon) prev.innerHTML = svg(t.icon);
      else if (t.type === 'btn' || t.type === 'trig') prev.textContent = t.label;
      const n = document.createElement('span');
      n.textContent = t.name || t.label;
      b.appendChild(n);
      b.addEventListener('click', () => addControl(t));
      row.appendChild(b);
    }
  }
}
function openPalette() { renderPalette(); $('palette').classList.remove('hidden'); }
function closePalette() { $('palette').classList.add('hidden'); }

// --------------------------------------------------------------------------
// Tilt steering (any layout with a wheel)
// Angle of gravity in the screen plane, relative to a calibrated centre.
// --------------------------------------------------------------------------
let rawAngle = null, centre = null, steer = 0, lastMotion = 0;

function recenter() { centre = rawAngle; }

window.addEventListener('devicemotion', (e) => {
  const g = e.accelerationIncludingGravity;
  if (!g || g.x == null) return;
  lastMotion = performance.now();
  if (Math.hypot(g.x, g.y) < 2.5) return; // phone held too flat to read reliably
  rawAngle = Math.atan2(g.y, g.x);
  if (centre === null) centre = rawAngle;
  if (!wheelEl || document.body.classList.contains('editing')) return;

  let deg = (rawAngle - centre) * 180 / Math.PI;
  deg = ((deg + 540) % 360) - 180;           // wrap to -180..180
  if (cfg.invert) deg = -deg;
  const mag = Math.abs(deg);
  let v = mag <= cfg.dead ? 0 : (mag - cfg.dead) / (cfg.range - cfg.dead);
  v = Math.sign(deg) * Math.pow(Math.min(1, v), cfg.curve); // curve: calmer centre
  steer += (v - steer) * (1 - cfg.smooth);   // low-pass filter
  if (Math.abs(steer) < 0.002) steer = 0;

  state.lx = steer; state.ly = 0;
  markDirty();
  wheelEl.rim.style.transform = `rotate(${steer * cfg.range}deg)`;
  wheelEl.val.textContent = `${steer >= 0 ? '' : '−'}${Math.abs(Math.round(steer * 100))}`;
});

setInterval(() => {
  if (wheelEl && performance.now() - lastMotion > 1500) wheelEl.val.textContent = 'No tilt sensor';
}, 1000);

// --------------------------------------------------------------------------
// Start screen, settings, layout management
// --------------------------------------------------------------------------
let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') keepAwake();
  else { for (const k in state) state[k] = 0; flush(); }   // release everything when leaving
});

async function start(layout, thenEdit) {
  if (layout) cfg.layout = layout;
  saveCfg();
  // iOS needs explicit permission for motion sensors, from a tap
  if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
    try { await DeviceMotionEvent.requestPermission(); } catch (_) {}
  }
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (_) {}
  try { await screen.orientation.lock('landscape'); } catch (_) {}
  keepAwake();
  $('start').classList.add('hidden');
  build();
  refreshLayoutUI();
  setTimeout(recenter, 400);
  if (thenEdit) { openEditor(); if (!controls().length) openPalette(); }
}

const TILE_ICONS = {
  pad: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11" r=".9" fill="currentColor"/><circle cx="17.8" cy="13.6" r=".9" fill="currentColor"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/><path d="M12 3v4.5M20.5 9.5l-4.9.6M17.5 19.5l-3.3-5.2M6.5 19.5l3.3-5.2M3.5 9.5l4.9.6"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M3.3 11h6.5M14.2 11h6.5M12 14.2V21"/>',
  user: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="12" r="2.3"/><path d="M14 10h3.5M14 14h3.5"/>',
  plus: ICONS.plus,
};
const tileSvg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${TILE_ICONS[k]}</svg>`;

function renderTiles() {
  const t = $('tiles');
  t.textContent = '';
  const add = (id, name, desc, ico) => {
    const b = document.createElement('button');
    b.className = 'tile' + (id === cfg.layout ? ' current' : '');
    b.innerHTML = `<span class="tile-ico">${tileSvg(ico)}</span><span class="tile-name"></span><span class="tile-desc"></span>`;
    b.querySelector('.tile-name').textContent = name;
    b.querySelector('.tile-desc').textContent = desc;
    b.addEventListener('click', () => (id ? start(id) : newLayoutFlow(true)));
    t.appendChild(b);
  };
  for (const id of Object.keys(BUILTIN)) add(id, BUILTIN[id].name, BUILTIN[id].desc, BUILTIN[id].ico);
  for (const [id, l] of Object.entries(cfg.userLayouts)) add(id, l.name, `${l.controls.length} controls · yours`, 'user');
  add(null, 'New layout', 'Build your own from scratch', 'plus');
}

function refreshLayoutUI() {
  const s = $('sLayout');
  s.textContent = '';
  const group = (label, ids) => {
    if (!ids.length) return;
    const g = document.createElement('optgroup');
    g.label = label;
    for (const id of ids) {
      const o = document.createElement('option');
      o.value = id; o.textContent = layoutName(id);
      g.appendChild(o);
    }
    s.appendChild(g);
  };
  group('Built in', Object.keys(BUILTIN));
  group('Your layouts', Object.keys(cfg.userLayouts));
  s.value = cfg.layout;
  $('userActions').classList.toggle('hidden', !isUser(cfg.layout));
  $('edit').textContent = isUser(cfg.layout) ? 'Edit layout' : 'Customise';
  renderTiles();
}

function newLayoutFlow(fromStart) {
  const name = prompt('Name your layout', 'My layout');
  if (name == null) return;
  const id = createLayout(name.trim().slice(0, 24) || 'My layout', []);
  if (fromStart) { start(id, true); return; }
  useLayout(id);
  openEditor();
  openPalette();
}

function syncSettings() {
  refreshLayoutUI();
  $('sRange').value = cfg.range; $('vRange').textContent = cfg.range;
  $('sDead').value = cfg.dead; $('vDead').textContent = cfg.dead;
  $('sSmooth').value = cfg.smooth; $('vSmooth').textContent = cfg.smooth;
  $('sCurve').value = cfg.curve; $('vCurve').textContent = cfg.curve;
  $('sSprintMode').value = cfg.sprintMode; $('sStickSprint').checked = cfg.stickSprint;
  $('sSprintStyle').value = cfg.sprintStyle;
  $('version').textContent = `Version ${APP_VERSION} · football sprint sends ${sprintIsControlled() ? 'RB (controlled)' : 'RT (full speed)'}`;
  $('sPedal').value = cfg.pedalMode;
  $('sInvert').checked = cfg.invert; $('sHaptic').checked = cfg.haptic; $('sRumble').checked = cfg.rumble;
}

$('gear').addEventListener('click', () => { syncSettings(); $('settings').classList.remove('hidden'); });
$('close').addEventListener('click', () => $('settings').classList.add('hidden'));
$('recenter').addEventListener('click', () => { recenter(); toast('Steering centred'); });
$('edit').addEventListener('click', openEditor);
$('newLayout').addEventListener('click', () => { $('settings').classList.add('hidden'); newLayoutFlow(false); });
$('dupLayout').addEventListener('click', () => {
  const name = prompt('Name for the copy', layoutName(cfg.layout) + ' copy');
  if (name == null) return;
  useLayout(createLayout(name.trim().slice(0, 24) || 'Copy', snapshot()));
  toast('Layout duplicated');
});
$('renameLayout').addEventListener('click', () => {
  if (!isUser(cfg.layout)) return;
  const name = prompt('Rename layout', layoutName(cfg.layout));
  if (name == null || !name.trim()) return;
  cfg.userLayouts[cfg.layout].name = name.trim().slice(0, 24);
  saveCfg(); refreshLayoutUI();
});
$('deleteLayout').addEventListener('click', () => {
  if (!isUser(cfg.layout)) return;
  if (!confirm(`Delete “${layoutName(cfg.layout)}”? This can't be undone.`)) return;
  delete cfg.userLayouts[cfg.layout];
  useLayout('pad');
  toast('Layout deleted');
});

$('eAdd').addEventListener('click', openPalette);
$('paletteClose').addEventListener('click', closePalette);
$('eBigger').addEventListener('click', () => resizeSel(1.1));
$('eSmaller').addEventListener('click', () => resizeSel(1 / 1.1));
$('eRename').addEventListener('click', renameSel);
$('eDelete').addEventListener('click', deleteSel);
$('eReset').addEventListener('click', () => {
  if (!confirm(`Reset ${layoutName(cfg.layout)} to its original positions?`)) return;
  if (cfg.custom) delete cfg.custom[cfg.layout];
  saveCfg(); reselect(null);
});
$('eDone').addEventListener('click', closeEditor);

$('sLayout').addEventListener('change', (e) => useLayout(e.target.value));
for (const [id, key] of [['sSprintMode', 'sprintMode'], ['sSprintStyle', 'sprintStyle'], ['sPedal', 'pedalMode']]) {
  $(id).addEventListener('change', (e) => { cfg[key] = e.target.value; saveCfg(); build(); });
}
$('sStickSprint').addEventListener('change', (e) => { cfg.stickSprint = e.target.checked; saveCfg(); });
for (const [id, key] of [['sRange', 'range'], ['sDead', 'dead'], ['sSmooth', 'smooth'], ['sCurve', 'curve']]) {
  $(id).addEventListener('input', (e) => { cfg[key] = parseFloat(e.target.value); saveCfg(); syncSettings(); });
}
for (const [id, key] of [['sInvert', 'invert'], ['sHaptic', 'haptic'], ['sRumble', 'rumble']]) {
  $(id).addEventListener('change', (e) => { cfg[key] = e.target.checked; saveCfg(); if (!cfg.rumble) stopRumble(); });
}
document.addEventListener('contextmenu', (e) => e.preventDefault());

// iOS Safari ignores CSS touch-action for its own gestures (double-tap zoom,
// scroll, magnifier) and then CANCELS our touches mid-press. Blocking the raw
// touch events on the controller surface stops that. Menus are left alone.
const allowNative = (t) => t.closest && t.closest('.overlay, #status, #editBar');
for (const ev of ['touchstart', 'touchmove', 'touchend']) {
  document.addEventListener(ev, (e) => { if (!allowNative(e.target)) e.preventDefault(); }, { passive: false });
}
document.addEventListener('gesturestart', (e) => e.preventDefault()); // iOS pinch
document.addEventListener('dblclick', (e) => e.preventDefault());

refreshLayoutUI();
connect();
