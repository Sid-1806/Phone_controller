'use strict';

// Xbox 360 button bits (XUSB)
const BTN = {
  UP: 0x0001, DOWN: 0x0002, LEFT: 0x0004, RIGHT: 0x0008,
  START: 0x0010, BACK: 0x0020, LS: 0x0040, RS: 0x0080,
  LB: 0x0100, RB: 0x0200, A: 0x1000, B: 0x2000, X: 0x4000, Y: 0x8000,
};

// --------------------------------------------------------------------------
// Layouts. Positions are the control's centre in vw / vh (stick zones and
// pedals use left/top/width/height instead).
// --------------------------------------------------------------------------
const LAYOUTS = {
  // Standard gamepad: every Xbox control, positioned like a real pad, for any
  // game. Fixed sticks (like real thumbsticks); slide between A/B/X/Y.
  pad: [
    { type: 'trig', axis: 'lt', label: 'LT', x: 9, y: 9, w: '15vw', h: '12vh' },
    { type: 'btn', bit: BTN.LB, label: 'LB', x: 25, y: 9, w: '14vw', h: '12vh', cls: 'rect' },
    { type: 'btn', bit: BTN.RB, label: 'RB', x: 75, y: 9, w: '14vw', h: '12vh', cls: 'rect' },
    { type: 'trig', axis: 'rt', label: 'RT', x: 91, y: 9, w: '15vw', h: '12vh' },
    { type: 'btn', bit: BTN.LS, label: 'L3', x: 30, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'btn', bit: BTN.BACK, label: '⧉', x: 42, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'btn', bit: BTN.START, label: '☰', x: 58, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'btn', bit: BTN.RS, label: 'R3', x: 70, y: 25, w: '9vh', h: '9vh', cls: 'small' },
    { type: 'stick', axes: ['lx', 'ly'], floating: false, box: [2, 30, 34, 68], label: 'L' },
    // d-pad
    { type: 'btn', bit: BTN.UP, label: '▲', x: 44, y: 49, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'btn', bit: BTN.LEFT, label: '◀', x: 38, y: 62, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'btn', bit: BTN.RIGHT, label: '▶', x: 50, y: 62, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'btn', bit: BTN.DOWN, label: '▼', x: 44, y: 75, w: '11vh', h: '11vh', cls: 'rect small', slide: true },
    { type: 'stick', axes: ['rx', 'ry'], floating: false, box: [53, 50, 19, 48], label: 'R' },
    // face buttons
    { type: 'btn', bit: BTN.Y, label: 'Y', x: 86, y: 32, w: '17vh', h: '17vh', cls: 'y', slide: true },
    { type: 'btn', bit: BTN.X, label: 'X', x: 77.5, y: 53, w: '17vh', h: '17vh', cls: 'x', slide: true },
    { type: 'btn', bit: BTN.B, label: 'B', x: 94.5, y: 53, w: '17vh', h: '17vh', cls: 'b', slide: true },
    { type: 'btn', bit: BTN.A, label: 'A', x: 86, y: 74, w: '17vh', h: '17vh', cls: 'a', slide: true },
  ],
  // Football, PES / eFootball mobile "Classic" style: floating stick on the
  // left; Pass / Shoot / Through / Cross grouped in the bottom-right corner
  // with a held DASH button beside Pass. Hold Dash and slide your thumb onto
  // Pass/Shoot to do both (slide-on works between all action buttons).
  // Labels show attack / defence actions (EA FC default controls).
  fifa: [
    { type: 'stick', axes: ['lx', 'ly'], floating: true, sprint: true, box: [0, 18, 40, 82], label: 'MOVE' },
    { type: 'trig', axis: 'lt', label: 'LT', sub: 'jockey', x: 9, y: 9, w: '15vw', h: '12vh' },
    { type: 'btn', bit: BTN.BACK, label: '⧉', x: 37, y: 9, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.START, label: '☰', x: 63, y: 9, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.RB, label: 'RB', sub: 'team press', x: 91, y: 9, w: '15vw', h: '12vh', cls: 'rect' },
    // d-pad = tactics, rarely used: small, out of the way
    { type: 'btn', bit: BTN.LEFT, label: '◀', x: 41, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.UP, label: '▲', x: 47, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.DOWN, label: '▼', x: 53, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.RIGHT, label: '▶', x: 59, y: 24, w: '8vh', h: '8vh', cls: 'rect small' },
    // skill-move stick between the thumbs
    { type: 'stick', axes: ['rx', 'ry'], floating: false, box: [44, 60, 16, 38], label: 'SKILLS' },
    // PES-style action cluster, bottom-right
    { type: 'btn', bit: BTN.LB, label: 'SWITCH', sub: 'LB', x: 70, y: 56, w: '15vh', h: '15vh', cls: 'lb', slide: true },
    { type: 'btn', bit: BTN.Y, label: 'THROUGH', sub: 'Y · keeper', x: 82, y: 52, w: '18vh', h: '18vh', cls: 'y', slide: true },
    { type: 'btn', bit: BTN.X, label: 'CROSS', sub: 'X · slide', x: 93, y: 47, w: '18vh', h: '18vh', cls: 'x', slide: true },
    { type: 'trig', axis: 'rt', latch: true, label: 'DASH', sub: 'RT', x: 67, y: 80, w: '17vh', h: '17vh', cls: 'round', slide: true },
    { type: 'btn', bit: BTN.A, label: 'PASS', sub: 'A · contain', x: 80, y: 78, w: '21vh', h: '21vh', cls: 'a', slide: true },
    { type: 'btn', bit: BTN.B, label: 'SHOOT', sub: 'B · tackle', x: 92.5, y: 72, w: '21vh', h: '21vh', cls: 'b', slide: true },
  ],
  // Racing: hold like a wheel, thumbs rest on the pedals at the edges.
  // Pedals: touch = full, slide thumb DOWN to ease off (trail-brake / feather
  // throttle). Shift paddles above the pedals, DRS + overtake next to the gas
  // thumb, radio next to the brake thumb (F1 25 default Xbox mapping).
  f1: [
    { type: 'pedal', axis: 'lt', label: 'BRAKE', cls: 'brake', box: [1, 26, 21, 70] },
    { type: 'pedal', axis: 'rt', label: 'GAS', cls: 'gas', box: [78, 26, 21, 70] },
    { type: 'btn', bit: BTN.X, label: '− GEAR', sub: 'X', x: 11.5, y: 13, w: '20vw', h: '16vh', cls: 'rect x' },
    { type: 'btn', bit: BTN.A, label: 'GEAR +', sub: 'A', x: 88.5, y: 13, w: '20vw', h: '16vh', cls: 'rect a' },
    { type: 'wheel', x: 50, y: 42, w: '32vh', h: '32vh' },
    { type: 'btn', bit: BTN.BACK, label: '⧉', x: 37, y: 12, w: '8vh', h: '8vh', cls: 'small' },
    { type: 'btn', bit: BTN.START, label: '☰', x: 63, y: 12, w: '8vh', h: '8vh', cls: 'small' },
    // next to the brake thumb
    { type: 'btn', bit: BTN.LB, label: 'RADIO', sub: 'LB', x: 30, y: 58, w: '17vh', h: '17vh', cls: 'lb' },
    { type: 'btn', bit: BTN.RB, label: 'RB', sub: 'look back', x: 30, y: 84, w: '14vh', h: '14vh' },
    // next to the gas thumb
    { type: 'btn', bit: BTN.Y, label: 'DRS', sub: 'Y · pit lim', x: 70, y: 58, w: '19vh', h: '19vh', cls: 'y' },
    { type: 'btn', bit: BTN.B, label: 'OVERTAKE', sub: 'B', x: 70, y: 84, w: '15vh', h: '15vh', cls: 'b' },
    // d-pad = MFD / menus
    { type: 'btn', bit: BTN.LEFT, label: '◀', x: 41, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.UP, label: '▲', x: 47, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.DOWN, label: '▼', x: 53, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
    { type: 'btn', bit: BTN.RIGHT, label: '▶', x: 59, y: 80, w: '8vh', h: '8vh', cls: 'rect small' },
  ],
};

// --------------------------------------------------------------------------
// Settings
// --------------------------------------------------------------------------
const DEFAULTS = {
  layout: 'fifa', range: 40, dead: 1.5, smooth: 0.35, curve: 1.3, invert: false, haptic: true, rumble: true,
  sprintMode: 'hold', stickSprint: true, pedalMode: 'slide', v: 2,
};
const cfg = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('pc-cfg') || '{}'));
const saveCfg = () => localStorage.setItem('pc-cfg', JSON.stringify(cfg));
if (cfg.v !== 2) {          // v2: PES-style football layout - old tweaks don't fit it
  cfg.v = 2;
  cfg.sprintMode = 'hold';
  if (cfg.custom) { delete cfg.custom.fifa; delete cfg.custom.f1; }
  saveCfg();
}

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
  if (!connected) return;
  const r = (v) => Math.round(v * 1000) / 1000;
  ws.send(JSON.stringify({ t: 's', b: state.b, lx: r(state.lx), ly: r(state.ly),
    rx: r(state.rx), ry: r(state.ry), lt: r(state.lt), rt: r(state.rt) }));
  lastSend = performance.now();
}
setInterval(() => { if (performance.now() - lastSend > 90) flush(); }, 100); // keep-alive

let pingId = 0, pingAt = 0;
setInterval(() => {
  if (!connected) return;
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

function updateStatus() {
  document.getElementById('dot').classList.toggle('ok', connected);
  let t = connected ? 'Connected' : 'Connecting…';
  if (connected && player) t = `Player ${player}`;
  if (connected && rtt != null) t += ` · ${Math.round(rtt)} ms`;
  document.getElementById('statusText').textContent = t;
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
const tick = () => { if (cfg.haptic && navigator.vibrate) navigator.vibrate(12); };

// --------------------------------------------------------------------------
// Building the controls
// --------------------------------------------------------------------------
const pad = document.getElementById('pad');
let wheelEl = null;

function el(cls, parent, text) {
  const d = document.createElement('div');
  d.className = cls;
  if (text != null) d.textContent = text;
  if (parent) parent.appendChild(d);
  return d;
}
// User layout tweaks: cfg.custom[layout][index] = { dx, dy, s } (vw, vh, scale)
const ov = (c) => ((cfg.custom || {})[cfg.layout] || {})[c.i] || { dx: 0, dy: 0, s: 1 };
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
const placeCentre = place, placeBox = (d, _b, c) => place(d, c);

function setLabel(d, c) {
  if (!c.sub) { d.textContent = c.label; return; }
  d.innerHTML = `<b class="lbl">${c.label}</b><small class="sub">${c.sub}</small>`;
}

// Triggers can be held by several sources (button + stick-push sprint)
const holds = { lt: new Set(), rt: new Set() };
function hold(axis, src, on) {
  const had = holds[axis].has(src);
  if (on === had) return;
  on ? holds[axis].add(src) : holds[axis].delete(src);
  state[axis] = holds[axis].size ? 1 : 0;
  markDirty();
}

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
// The button you started on stays held until you lift.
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
  placeCentre(d, c);
  pressable(d,
    () => { state.b |= c.bit; markDirty(); },
    () => { state.b &= ~c.bit; markDirty(); });
  wire(d);
}

let latchEl = null;
function setLatch(on) {
  hold('rt', 'latch', on);
  if (latchEl) latchEl.classList.toggle('on', on);
}
function makeTrigger(c) { // digital trigger (football)
  const d = el('ctl btn ' + (c.cls === 'round' ? 'trig' : 'rect'), pad);
  d._c = c;
  placeCentre(d, c);
  if (c.latch && cfg.sprintMode === 'toggle') {
    // Tap = sprint stays on (thumb is free to pass/shoot). Ends when you tap
    // again or let go of the move stick.
    latchEl = d;
    setLabel(d, Object.assign({}, c, { sub: (c.sub || '') + ' · tap' }));
    d._press = () => { setLatch(!holds.rt.has('latch')); tick(); };
    d._release = () => {};
    onTouch(d, { down: () => d._press() });
    return;
  }
  setLabel(d, c);
  pressable(d, () => hold(c.axis, 'btn' + c.i, true), () => hold(c.axis, 'btn' + c.i, false));
  wire(d);
}

function makeStick(c) {
  const zone = el('ctl stick-zone' + (c.floating ? ' floating' : ''), pad);
  zone._c = c;
  placeBox(zone, c.box, c);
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
  requestAnimationFrame(reset);
  window.addEventListener('resize', reset);

  const update = (e) => {
    const r = zone.getBoundingClientRect();
    const radius = base.offsetWidth / 2;
    let dx = e.clientX - r.left - ox, dy = e.clientY - r.top - oy;
    const len = Math.hypot(dx, dy);
    if (c.sprint && cfg.stickSprint) {
      // hysteresis: on past 120% of the ring, off only back inside 90%,
      // so a thumb resting near the edge doesn't flicker sprint on/off
      const was = zone.classList.contains('sprint');
      const sprinting = was ? len > radius * 0.9 : len > radius * 1.2;
      if (sprinting && !was) tick();
      zone.classList.toggle('sprint', sprinting);
      hold('rt', 'stick', sprinting);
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
      if (c.sprint) { hold('rt', 'stick', false); setLatch(false); }
      state[c.axes[0]] = 0; state[c.axes[1]] = 0;
      reset(); markDirty();
    },
  });
}

function makePedal(c) { // analog: higher finger = more pressure
  const d = el('ctl pedal ' + c.cls, pad);
  d._c = c;
  placeBox(d, c.box, c);
  const fill = el('fill', d);
  el('', d, c.label).outerHTML = `<span>${c.label}</span>`;
  const set = (v) => { state[c.axis] = v; fill.style.height = (v * 100) + '%'; markDirty(); };
  let startY = 0;
  const fromEvent = (e) => {
    const r = d.getBoundingClientRect();
    let v;
    if (cfg.pedalMode === 'slide') {
      // touch = 100%; slide down to ease off (35% of the pedal height = 0%)
      // and back up to press again
      v = 1 - Math.max(0, e.clientY - startY) / (r.height * 0.35);
    } else {
      v = (r.bottom - e.clientY) / (r.height * 0.85); // higher = more, top 15% = full
    }
    set(Math.min(1, Math.max(0.05, v)));            // touching at all = a little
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
  placeCentre(d, c);
  el('spoke', d); el('mark', d);
  const val = el('val', d, 'tap to centre');
  wheelEl = { d, val };
  onTouch(d, { down: () => { recenter(); tick(); } });
}

function build() {
  pad.innerHTML = '';
  wheelEl = null;
  for (const k in state) state[k] = 0;
  holds.lt.clear(); holds.rt.clear();
  latchEl = null;
  LAYOUTS[cfg.layout].forEach((c, i) => {
    c.i = i;
    ({ btn: makeButton, trig: makeTrigger, stick: makeStick, pedal: makePedal, wheel: makeWheel })[c.type](c);
  });
  markDirty();
}

// --------------------------------------------------------------------------
// Layout editor: drag controls to move them, Bigger/Smaller to resize.
// --------------------------------------------------------------------------
let selected = null;
const editLayer = document.getElementById('editLayer');

function setOv(c, o) {
  cfg.custom = cfg.custom || {};
  cfg.custom[cfg.layout] = cfg.custom[cfg.layout] || {};
  cfg.custom[cfg.layout][c.i] = o;
  saveCfg();
}
function select(d) {
  pad.querySelectorAll('.ctl.sel').forEach((n) => n.classList.remove('sel'));
  selected = d;
  if (d) d.classList.add('sel');
}
function openEditor() {
  $('settings').classList.add('hidden');
  editLayer.classList.remove('hidden');
  document.body.classList.add('editing');
  select(null);
}
let drag = null;
editLayer.addEventListener('pointerdown', (e) => {
  if (e.target.closest('#editBar')) return;
  editLayer.style.pointerEvents = 'none';
  const hit = document.elementFromPoint(e.clientX, e.clientY);
  editLayer.style.pointerEvents = '';
  const d = hit && hit.closest('.ctl');
  select(d);
  if (!d) return;
  editLayer.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, o: Object.assign({}, ov(d._c)) };
});
editLayer.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id || !selected) return;
  const o = Object.assign({}, drag.o);
  o.dx += (e.clientX - drag.x) / innerWidth * 100;
  o.dy += (e.clientY - drag.y) / innerHeight * 100;
  setOv(selected._c, o);
  place(selected, selected._c);
});
const endDrag = () => { drag = null; };
editLayer.addEventListener('pointerup', endDrag);
editLayer.addEventListener('pointercancel', endDrag);

function resizeSel(f) {
  if (!selected) return;
  const o = Object.assign({}, ov(selected._c));
  o.s = Math.min(2, Math.max(0.5, Math.round(o.s * f * 100) / 100));
  setOv(selected._c, o);
  build();
  select(pad.children[selected._c.i]);
}

// --------------------------------------------------------------------------
// Tilt steering (racing layout)
// Angle of gravity in the screen plane, relative to a calibrated centre.
// Works in both landscape directions and on iOS/Android alike.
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
  if (cfg.layout !== 'f1') return;

  let deg = (rawAngle - centre) * 180 / Math.PI;
  deg = ((deg + 540) % 360) - 180;           // wrap to -180..180
  if (cfg.invert) deg = -deg;
  const mag = Math.abs(deg);
  let v = mag <= cfg.dead ? 0 : (mag - cfg.dead) / (cfg.range - cfg.dead);
  // curve > 1 = finer control near centre, full lock still reachable
  v = Math.sign(deg) * Math.pow(Math.min(1, v), cfg.curve);
  steer += (v - steer) * (1 - cfg.smooth);   // low-pass filter
  if (Math.abs(steer) < 0.002) steer = 0;

  state.lx = steer; state.ly = 0;
  markDirty();
  if (wheelEl) {
    wheelEl.d.style.transform = `translate(-50%,-50%) rotate(${steer * cfg.range}deg)`;
    wheelEl.val.textContent = `${Math.round(steer * 100)}%`;
  }
});

setInterval(() => {
  if (wheelEl && performance.now() - lastMotion > 1500) wheelEl.val.textContent = 'no tilt sensor';
}, 1000);

// --------------------------------------------------------------------------
// Start / settings UI
// --------------------------------------------------------------------------
let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (_) {}
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') keepAwake();
  else { for (const k in state) state[k] = 0; flush(); }   // release everything when leaving
});

async function start(layout) {
  cfg.layout = layout; saveCfg();
  // iOS needs explicit permission for motion sensors, from a tap
  if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission) {
    try { await DeviceMotionEvent.requestPermission(); } catch (_) {}
  }
  try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (_) {}
  try { await screen.orientation.lock('landscape'); } catch (_) {}
  keepAwake();
  document.getElementById('start').classList.add('hidden');
  build();
  setTimeout(recenter, 400);
}
document.querySelectorAll('#start [data-layout]').forEach((b) =>
  b.addEventListener('click', () => start(b.dataset.layout)));

const $ = (id) => document.getElementById(id);
function syncSettings() {
  $('sLayout').value = cfg.layout;
  $('sRange').value = cfg.range; $('vRange').textContent = cfg.range;
  $('sDead').value = cfg.dead; $('vDead').textContent = cfg.dead;
  $('sSmooth').value = cfg.smooth; $('vSmooth').textContent = cfg.smooth;
  $('sCurve').value = cfg.curve; $('vCurve').textContent = cfg.curve;
  $('sSprintMode').value = cfg.sprintMode; $('sStickSprint').checked = cfg.stickSprint;
  $('sPedal').value = cfg.pedalMode;
  $('sInvert').checked = cfg.invert; $('sHaptic').checked = cfg.haptic; $('sRumble').checked = cfg.rumble;
}
$('gear').addEventListener('click', () => { syncSettings(); $('settings').classList.remove('hidden'); });
$('close').addEventListener('click', () => $('settings').classList.add('hidden'));
$('recenter').addEventListener('click', recenter);
$('edit').addEventListener('click', openEditor);
$('eBigger').addEventListener('click', () => resizeSel(1.1));
$('eSmaller').addEventListener('click', () => resizeSel(1 / 1.1));
$('eReset').addEventListener('click', () => {
  if (!confirm('Reset this layout to the default?')) return;
  if (cfg.custom) delete cfg.custom[cfg.layout];
  saveCfg(); build(); select(null);
});
$('eDone').addEventListener('click', () => {
  select(null);
  editLayer.classList.add('hidden');
  document.body.classList.remove('editing');
});
$('sLayout').addEventListener('change', (e) => { cfg.layout = e.target.value; saveCfg(); build(); });
for (const [id, key] of [['sSprintMode', 'sprintMode'], ['sPedal', 'pedalMode']]) {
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

connect();
