/* Monica vs The Vendor - browser fighting game.
   Sprites, animations and hit boxes come from the approved IKEMEN package (assets/*.png, assets/*.json).
   Logical screen 640x360, 60 ticks per second, every sprite drawn 1:1 or at whole-number scale. */
(() => {
'use strict';

const W = 640, H = 360, FLOOR = 322, STAGE_W = 1000;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const FONT = '"Press Start 2P", ui-monospace, monospace';

// ------------------------------------------------------------------ character data
const CHAR = {
  monica: {
    id: 'monica', name: 'MONICA', life: 950, atk: 100, def: 95, walkF: 4.6, walkB: -4.0,
    jumpY: -15.4, jumpF: 4.6, jumpB: -4.6, grav: 0.86, front: 26, back: 24, spark: 6030,
    accent: '#83D927', bar: '#1FB84F', barDark: '#056A2B',
    rush: 1000, hop: 1100, sup: 3000, rushName: 'RELAY RUSH', hopName: 'FLYING RELAY KICK', supName: '60 SECONDS EXECUTION',
    moves: {
      200: { anim: 200, pw: 30, hits: [{ e: 3, d: 25, g: 'M', k: 0, v: 4, av: [2, -4], p: 8 }] },
      210: { anim: 210, pw: 45, hits: [{ e: 4, d: 70, g: 'M', k: 2, v: 7, av: [3.5, -4], p: 10 }] },
      230: { anim: 230, pw: 30, hits: [{ e: 3, d: 30, g: 'M', k: 0, v: 5, av: [2.5, -4], p: 8 }] },
      240: { anim: 240, pw: 50, hits: [{ e: 4, d: 80, g: 'M', k: 2, v: 8, av: [4, -4], p: 10 }] },
      400: { anim: 400, pw: 42, crouch: true, hits: [{ e: 3, d: 35, g: 'L', k: 1, v: 5, av: [2.5, -4], p: 8 }] },
      600: { anim: 600, pw: 66, air: true, hits: [{ e: 3, d: 55, g: 'H', k: 1, v: 4, av: [2, -4], p: 8 }] },
      100: { anim: 100, dash: true, ev: [{ e: 2, vx: 9 }, { e: 3, fx: 6020, x: -20, y: -80, back: 1 }, { e: 5, vx: 0 }] },
      1000: { anim: 100, pw: 20, ev: [{ e: 2, vx: 10 }, { e: 3, fx: 6020, x: -20, y: -80, back: 1 }], to: 1001, toElem: 5, toClose: 22, phys: 'N' },
      1001: { anim: 210, pw: 45, start: { vx: 4 }, hits: [{ e: 4, d: 70, g: 'M', k: 2, v: 8, av: [4, -5], p: 10, f: 1 }] },
      1100: { anim: 40, to: 1101, toEnd: true },
      1101: { anim: 600, pw: 50, air: true, start: { vx: 6, vy: -8.5 }, holdLast: true, hits: [{ e: 3, d: 65, g: 'H', k: 2, v: 6, av: [4, -6], p: 10, f: 1 }] },
      3000: { anim: 3000, cost: 1000, phys: 'N', ev: [{ e: 2, pause: 40, fx: 6000, x: 30, y: -110 }, { e: 4, fx: 6010, x: 0, y: 0 }, { e: 6, vx: 14 }, { e: 9, vx: 0 }, { e: 14, fx: 6030, x: 70, y: -150 }],
        hits: [9, 10, 11, 12].map(e => ({ e, d: 40, g: 'M', k: 1, v: 1, av: [1, -2], p: 5 })).concat([{ e: 13, d: 160, g: 'M', k: 2, v: 6, av: [6, -10], p: 16, f: 1 }]) },
    },
  },
  vendor: {
    id: 'vendor', name: 'THE VENDOR', life: 1050, atk: 110, def: 105, walkF: 3.8, walkB: -3.4,
    jumpY: -14.8, jumpF: 4.2, jumpB: -4.4, grav: 0.9, front: 30, back: 28, spark: 6010,
    accent: '#EE8C48', bar: '#D0642A', barDark: '#6E2A0E',
    rush: 1000, hop: 1200, sup: 3100, rushName: 'HAYMAKER RUSH', hopName: 'HAMMER DROP', supName: 'MARKET OVERLOAD',
    moves: {
      200: { anim: 200, pw: 30, hits: [{ e: 3, d: 29, g: 'M', k: 0, v: 4, av: [2, -4], p: 8 }] },
      210: { anim: 210, pw: 45, hits: [{ e: 4, d: 80, g: 'M', k: 2, v: 7, av: [3.5, -4], p: 10 }] },
      230: { anim: 230, pw: 30, hits: [{ e: 3, d: 34, g: 'M', k: 0, v: 5, av: [2.5, -4], p: 8 }] },
      240: { anim: 240, pw: 50, hits: [{ e: 4, d: 92, g: 'M', k: 2, v: 8, av: [4, -4], p: 10 }] },
      400: { anim: 400, pw: 42, crouch: true, hits: [{ e: 3, d: 40, g: 'L', k: 1, v: 5, av: [2.5, -4], p: 8 }] },
      600: { anim: 600, pw: 66, air: true, hits: [{ e: 3, d: 63, g: 'H', k: 1, v: 4, av: [2, -4], p: 8 }] },
      100: { anim: 100, run: true },
      1000: { anim: 100, pw: 20, ev: [{ e: 2, vx: 7.5 }], to: 1001, toElem: 5, toClose: 22, phys: 'N' },
      1001: { anim: 210, pw: 45, start: { vx: 4 }, hits: [{ e: 4, d: 90, g: 'M', k: 2, v: 8, av: [4, -5], p: 10, f: 1 }] },
      1100: { anim: 1100, pw: 40, phys: 'N', ev: [{ e: 3, vx: 11, fx: 6020, x: -30, y: 0, back: 1 }, { e: 4, fx: 6020, x: -30, y: 0, back: 1 }, { e: 6, vx: -3 }, { e: 7, vx: 0 }],
        hits: [{ e: 5, d: 110, g: 'M', k: 2, v: 9, av: [5, -6], p: 14, f: 1 }] },
      1200: { anim: 40, to: 1201, toEnd: true },
      1201: { anim: 600, pw: 50, air: true, start: { vx: 4.5, vy: -9 }, holdLast: true, hits: [{ e: 3, d: 78, g: 'H', k: 2, v: 6, av: [4, -6], p: 10, f: 1 }] },
      3100: { anim: 3100, cost: 1000, phys: 'N', ev: [{ e: 6, pause: 40, fx: 6000, x: 0, y: 0, back: 1 }, { e: 8, vx: 12 }, { e: 9, vx: 1 }, { e: 12, vx: 0 }, { e: 14, fx: 6030, x: 90, y: -60 }],
        hits: [9, 10, 11].map(e => ({ e, d: 55, g: 'M', k: 2, v: 2, av: [2, -3], p: 8 })).concat([{ e: 13, d: 180, g: 'M', k: 2, v: 8, av: [8, -6], p: 18, f: 1 }]) },
      3200: { anim: 3200, cost: 1000, ev: [{ e: 4, fx: 6000, x: 0, y: 0, back: 1, follow: 1, life: 60 }, { e: 7, buff: 600 }] },
    },
  },
};
// combo routes (state -> states it may cancel into after making contact)
function cancelsFor(c, st) {
  const R = c.rush, Hp = c.hop, S = c.sup;
  return ({ 200: [230, 210, 240, 400, R, Hp], 230: [210, 240, R, Hp], 400: [R, Hp], 210: [R, Hp, S], 240: [R, Hp, S],
    [R + 1]: [S], [Hp + 1]: [S], 1100: c.id === 'vendor' ? [S] : [] })[st] || [];
}

// ------------------------------------------------------------------ assets
const ART = {};
function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
async function loadAssets() {
  for (const id of ['monica', 'vendor']) {
    const [img, data] = await Promise.all([loadImage(`assets/${id}.png`), fetch(`assets/${id}.json`).then(r => r.json())]);
    ART[id] = { img, data };
  }
}
function spr(id, key) { return ART[id].data.sprites[key]; }
function drawSpr(id, key, x, y, facing = 1, scale = 1, c = ctx) {
  const s = spr(id, key); if (!s) return;
  const [sx, sy, w, h, ax, ay] = s;
  x = Math.round(x); y = Math.round(y);
  if (facing === 1) c.drawImage(ART[id].img, sx, sy, w, h, x - ax * scale, y - ay * scale, w * scale, h * scale);
  else { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(ART[id].img, sx, sy, w, h, -ax * scale, -ay * scale, w * scale, h * scale); c.restore(); }
}

// ------------------------------------------------------------------ animation player
class Anim {
  constructor(owner, act, elem = 0) { this.owner = owner; this.set(act, elem); }
  set(act, elem = 0) {
    this.act = act; this.def = ART[this.owner].data.actions[act] || ART[this.owner].data.actions[0];
    this.elem = Math.min(elem, this.def.frames.length - 1); this.t = 0; this.ended = false; this.entered = true; this.total = 0;
  }
  get frame() { return this.def.frames[this.elem]; }
  step() {
    this.entered = false; this.total++;
    const ticks = this.frame[2];
    if (ticks < 0) return;
    this.t++;
    if (this.t >= ticks) {
      this.t = 0; this.elem++;
      if (this.elem >= this.def.frames.length) { this.elem = this.def.loop; this.ended = true; }
      this.entered = true;
    }
  }
  enteredElem(k) { return this.entered && this.elem === k - 1; }
}

// ------------------------------------------------------------------ input
const KEYMAP = {
  p1: { up: ['KeyW'], down: ['KeyS'], left: ['KeyA'], right: ['KeyD'], x: ['KeyU', 'KeyZ'], y: ['KeyI', 'KeyX'], a: ['KeyJ', 'KeyC'], b: ['KeyK', 'KeyV'], s: ['KeyO', 'KeyB'], u: ['KeyL', 'KeyN'] },
  p2: { up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'], x: ['Numpad4', 'Digit7'], y: ['Numpad5', 'Digit8'], a: ['Numpad1', 'Digit9'], b: ['Numpad2', 'Digit0'], s: ['Numpad6', 'Minus'], u: ['Numpad3', 'Equal'] },
};
const keys = new Set(), tapped = new Set(); // tapped: keys pressed since the last tick (so very short taps still count)
const touch = { up: 0, down: 0, left: 0, right: 0, x: 0, y: 0, a: 0, b: 0, s: 0, u: 0 };
let menuPress = [];
addEventListener('keydown', e => {
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (!e.repeat) menuPress.push(e.code);
  keys.add(e.code); tapped.add(e.code); audio.unlock();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

class Pad {
  constructor(slot) { this.slot = slot; this.prev = {}; this.cur = {}; this.alsoArrows = false; }
  poll() {
    const m = KEYMAP[this.slot]; const c = {};
    for (const k in m) c[k] = m[k].some(code => keys.has(code) || tapped.has(code));
    const kd = code => keys.has(code) || tapped.has(code);
    if (this.alsoArrows) { c.up ||= kd('ArrowUp'); c.down ||= kd('ArrowDown'); c.left ||= kd('ArrowLeft'); c.right ||= kd('ArrowRight'); }
    if (this.slot === 'p1') for (const k in touch) c[k] ||= !!touch[k];
    const gp = (navigator.getGamepads ? navigator.getGamepads() : [])[this.slot === 'p1' ? 0 : 1];
    if (gp) {
      const b = i => gp.buttons[i] && gp.buttons[i].pressed, ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      c.up ||= b(12) || ay < -0.5; c.down ||= b(13) || ay > 0.5; c.left ||= b(14) || ax < -0.5; c.right ||= b(15) || ax > 0.5;
      c.x ||= b(2); c.y ||= b(3); c.a ||= b(0); c.b ||= b(1); c.s ||= b(5) || b(4); c.u ||= b(7) || b(6);
    }
    this.prev = this.cur; this.cur = c;
  }
  pressed(k) { return this.cur[k] && !this.prev[k]; }
}

// command reader: directions relative to facing, numpad notation (6 = toward opponent)
class Commands {
  constructor() { this.hist = []; this.btn = {}; this.tick = 0; this.backHeld = 0; this.lastCharge = -999; this.dirTaps = []; }
  update(pad, facing) {
    this.tick++;
    const c = pad.cur;
    let fx = (c.right ? 1 : 0) - (c.left ? 1 : 0); fx *= facing;
    const fy = (c.up ? 1 : 0) - (c.down ? 1 : 0);
    const dir = 5 + fx + (fy === 1 ? 3 : fy === -1 ? -3 : 0);
    const last = this.hist.length ? this.hist[this.hist.length - 1].d : 5;
    if (dir !== last) { this.hist.push({ d: dir, t: this.tick }); if (this.hist.length > 40) this.hist.shift(); if (dir === 6 || dir === 4) this.dirTaps.push({ d: dir, t: this.tick }); }
    if ([1, 4, 7].includes(dir)) this.backHeld++; else { if (this.backHeld >= 30) this.lastCharge = this.tick; this.backHeld = 0; }
    this.dir = dir;
    for (const k of ['x', 'y', 'a', 'b', 's', 'u']) if (pad.pressed(k)) this.btn[k] = this.tick;
  }
  now(k) { return this.btn[k] === this.tick; }
  recent(k, w = 3) { return this.btn[k] !== undefined && this.tick - this.btn[k] < w; }
  seq(list, window) {
    let i = list.length - 1;
    for (let h = this.hist.length - 1; h >= 0 && i >= 0; h--) {
      const e = this.hist[h]; if (this.tick - e.t > window) break;
      if (e.d === list[i]) i--;
    }
    return i < 0;
  }
  get fwd() { return [3, 6, 9].includes(this.dir); }
  get back() { return [1, 4, 7].includes(this.dir); }
  get down() { return [1, 2, 3].includes(this.dir); }
  get up() { return [7, 8, 9].includes(this.dir); }
  qcf() { return this.seq([2, 3, 6], 18); }
  qcf2() { return this.seq([2, 3, 6, 2, 3, 6], 40); }
  dd() { return this.seq([2, 5, 2], 20) || this.seq([2, 5, 1], 20) || this.seq([2, 5, 3], 20); }
  doubleTap(d) { const t = this.dirTaps; const n = t.length; return n >= 2 && t[n - 1].d === d && t[n - 2].d === d && t[n - 1].t === this.tick && t[n - 1].t - t[n - 2].t <= 12; }
  charged() { return this.tick - this.lastCharge <= 10 || this.backHeld >= 30; }
}

// ------------------------------------------------------------------ audio (tiny synthesized effects)
const audio = {
  ctx: null, on: true,
  unlock() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.on = false; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  play(type) {
    if (!this.on || !this.ctx) return;
    const a = this.ctx, t = a.currentTime, g = a.createGain(); g.connect(a.destination);
    const noise = (dur, vol, freq) => {
      const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
      const src = a.createBufferSource(); src.buffer = buf; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
      src.connect(f); f.connect(g); g.gain.setValueAtTime(vol, t); src.start(t);
    };
    const tone = (f0, f1, dur, vol, wave = 'square') => {
      const o = a.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const og = a.createGain(); og.gain.setValueAtTime(vol, t); og.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(og); og.connect(a.destination); o.start(t); o.stop(t + dur);
    };
    if (type === 'light') { noise(0.08, 0.35, 2500); tone(220, 90, 0.08, 0.15); }
    else if (type === 'heavy') { noise(0.18, 0.5, 1400); tone(140, 45, 0.2, 0.3); }
    else if (type === 'block') { noise(0.05, 0.25, 5000); tone(900, 600, 0.05, 0.08, 'triangle'); }
    else if (type === 'swing') { noise(0.06, 0.08, 6000); }
    else if (type === 'super') { tone(200, 1200, 0.5, 0.15, 'sawtooth'); }
    else if (type === 'ko') { tone(400, 60, 0.9, 0.25, 'sawtooth'); noise(0.5, 0.4, 900); }
    else if (type === 'menu') { tone(660, 880, 0.06, 0.08); }
    else if (type === 'round') { tone(523, 523, 0.12, 0.1); setTimeout(() => this.ctx && tone(784, 784, 0.2, 0.1), 0); }
  },
};

// ------------------------------------------------------------------ stage (procedural pixel art: Lagos market street at dusk)
const stage = {};
function buildStage() {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
  let rnd = 7; const r = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  // sky
  const [sky, s] = mk(W, H);
  const bands = ['#1E1433', '#2A1840', '#3B1D4A', '#55234F', '#732C52', '#93384F', '#B4504D', '#CF6E55', '#E39A6A'];
  bands.forEach((col, i) => { s.fillStyle = col; s.fillRect(0, i * 24, W, 24); });
  s.fillStyle = '#E39A6A'; s.fillRect(0, bands.length * 24, W, H);
  s.fillStyle = '#F6C27D'; for (let y = 0; y < 22; y++) { const hw = Math.round(Math.sqrt(22 * 22 - (22 - y) ** 2)); s.fillRect(470 - hw, 176 + y, hw * 2, 1); } // setting sun
  s.fillStyle = '#E8B4D8'; for (let i = 0; i < 40; i++) s.fillRect(Math.floor(r() * W), Math.floor(r() * 90), 1, 1);
  stage.sky = sky;
  // far skyline (parallax 0.35)
  const fw = Math.ceil(W + (STAGE_W - W) * 0.35) + 2;
  const [far, f] = mk(fw, H);
  let x = 0;
  while (x < fw) {
    const bw = 18 + Math.floor(r() * 34), bh = 50 + Math.floor(r() * 90);
    f.fillStyle = '#2C1A3A'; f.fillRect(x, 232 - bh, bw, bh + 10);
    f.fillStyle = '#F2C46D';
    for (let wy = 232 - bh + 6; wy < 226; wy += 7) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (r() < 0.28) f.fillRect(wx, wy, 2, 2);
    if (r() < 0.2) { f.fillStyle = '#2C1A3A'; f.fillRect(x + (bw >> 1), 232 - bh - 14, 1, 14); f.fillStyle = '#E06A5A'; f.fillRect(x + (bw >> 1), 232 - bh - 15, 1, 1); }
    x += bw + Math.floor(r() * 4);
  }
  f.fillStyle = '#3A2246'; f.fillRect(0, 226, fw, 20);
  stage.far = far; stage.farW = fw;
  // market stalls (parallax 0.65)
  const mw = Math.ceil(W + (STAGE_W - W) * 0.65) + 2;
  const [mid, m] = mk(mw, H);
  const awn = [['#8E3B46', '#D9C7A3'], ['#2F5E63', '#D9C7A3'], ['#6B4E2E', '#C9A25A'], ['#5B3566', '#D9C7A3']];
  for (let sx = 4; sx < mw; sx += 118) {
    const [c1, c2] = awn[Math.floor(r() * awn.length)];
    // back wall of the stall, posts, counter
    m.fillStyle = '#2E1C2A'; m.fillRect(sx + 4, 214, 100, 64);
    m.fillStyle = '#3B2430'; m.fillRect(sx + 2, 206, 4, 72); m.fillRect(sx + 102, 206, 4, 72);
    m.fillStyle = '#5E3B40'; m.fillRect(sx, 250, 108, 28); m.fillStyle = '#7A5048'; m.fillRect(sx, 250, 108, 3); m.fillStyle = '#4A2E36'; for (let i = sx + 12; i < sx + 108; i += 16) m.fillRect(i, 254, 1, 24);
    // striped awning with a scalloped edge
    for (let i = 0; i < 112; i++) { m.fillStyle = (i >> 3) % 2 ? c1 : c2; m.fillRect(sx - 2 + i, 196 + Math.floor(i / 28), 1, 16 - Math.floor(i / 28)); }
    for (let i = 0; i < 112; i += 8) { m.fillStyle = (i >> 3) % 2 ? c1 : c2; m.fillRect(sx - 2 + i, 212, 8, 2); m.fillRect(sx - 1 + i, 214, 6, 2); m.fillRect(sx + 1 + i, 216, 2, 1); }
    // goods: baskets, fruit piles and hanging cloth
    const goods = ['#C9A25A', '#A8443A', '#7E8A3A', '#D98C3F', '#9A6B8A', '#B86B4B'];
    for (let i = 0; i < 6; i++) {
      const gx = sx + 8 + i * 16, col = goods[Math.floor(r() * goods.length)];
      m.fillStyle = '#6B4628'; m.fillRect(gx, 244, 12, 6); m.fillStyle = col; m.fillRect(gx + 1, 240, 10, 4); m.fillRect(gx + 3, 238, 6, 2);
    }
    for (let i = 0; i < 3; i++) { m.fillStyle = goods[Math.floor(r() * goods.length)]; m.fillRect(sx + 16 + i * 30, 218, 10, 16 + Math.floor(r() * 8)); }
  }
  m.fillStyle = '#3B2430'; m.fillRect(0, 196, mw, 1);
  for (let lx = 0; lx < mw; lx += 12) { const sag = Math.round(Math.sin((lx % 104) / 104 * Math.PI) * 6); m.fillStyle = '#FFE08A'; m.fillRect(lx, 196 + sag, 2, 2); m.fillStyle = '#3B2430'; m.fillRect(lx + 2, 196 + sag, 10, 1); }
  stage.mid = mid; stage.midW = mw;
  // ground (parallax 1.0)
  const [gr, g] = mk(STAGE_W, H);
  g.fillStyle = '#4B3240'; g.fillRect(0, 278, STAGE_W, H - 278);
  g.fillStyle = '#5A3C47'; g.fillRect(0, 278, STAGE_W, 4);
  g.fillStyle = '#3E2935'; for (let y = 290; y < H; y += 12) g.fillRect(0, y, STAGE_W, 1);
  g.fillStyle = '#3E2935'; for (let gx = 0; gx < STAGE_W; gx += 40) for (let y = 282; y < H; y += 12) g.fillRect(gx + ((y / 12) % 2 ? 20 : 0), y, 1, 12);
  g.fillStyle = '#6B4A52'; for (let i = 0; i < 160; i++) g.fillRect(Math.floor(r() * STAGE_W), 284 + Math.floor(r() * (H - 286)), 1, 1);
  for (const cx of [40, 120, STAGE_W - 150, STAGE_W - 70]) { g.fillStyle = '#6B4628'; g.fillRect(cx, 262, 34, 22); g.fillStyle = '#8A5C34'; g.fillRect(cx, 262, 34, 3); g.fillStyle = '#4E3220'; g.fillRect(cx + 16, 265, 2, 19); }
  stage.ground = gr;
}
function drawStage(camX) {
  ctx.drawImage(stage.sky, 0, 0);
  const off = camX - W / 2; // 0 .. STAGE_W-W
  ctx.drawImage(stage.far, -Math.round(off * 0.35), 0);
  ctx.drawImage(stage.mid, -Math.round(off * 0.65), 0);
  ctx.drawImage(stage.ground, -Math.round(off), 0);
}

// ------------------------------------------------------------------ fighter
const HITSTUN = [12, 15, 18];
class Fighter {
  constructor(id, side, pad, ai) {
    this.c = CHAR[id]; this.id = id; this.side = side; this.pad = pad; this.ai = ai; this.cmd = new Commands();
    this.power = 0; this.wins = 0; this.anim = new Anim(id, 0);
    this.reset();
  }
  reset() {
    this.x = this.side === 0 ? STAGE_W / 2 - 90 : STAGE_W / 2 + 90; this.y = 0; this.vx = 0; this.vy = 0;
    this.facing = this.side === 0 ? 1 : -1; this.life = this.c.life; this.lifeShown = this.life;
    this.hitpause = 0; this.stun = 0; this.juggle = 0; this.combo = 0; this.buff = 0; this.ko = false;
    this.aiT = 0; this.aiWalk = 0; this.aiGuard = false;
    this.set(0);
  }
  get grounded() { return this.y >= 0 && !this.inAir; }
  set(st, opts = {}) {
    this.st = st; this.time = 0; this.contact = false; this.hitDone = new Set(); this.moveHit = false;
    const mv = this.c.moves[st];
    this.mv = mv || null;
    this.inAir = [50, 5030, 5050, 821].includes(st) || !!(mv && mv.air);
    this.ctrl = [0, 10, 11, 12, 20, 130, 131].includes(st) || (st === 50 && !opts.noctrl);
    if (mv) {
      this.anim.set(mv.anim);
      if (mv.cost) this.power -= mv.cost;
      if (mv.start) { if (mv.start.vx !== undefined) this.vx = mv.start.vx * this.facing; if (mv.start.vy !== undefined) this.vy = mv.start.vy; }
      if (mv.phys === 'N' || mv.dash) this.vx = mv.start ? this.vx : 0;
      if (mv.pw) this.power = Math.min(3000, this.power + mv.pw);
      if (mv.hits) audio.play('swing');
      return;
    }
    const A = { 0: 0, 10: 10, 11: 11, 12: 12, 40: 40, 52: 47, 105: 105, 130: 130, 131: 131, 150: 150, 152: 152, 800: 800, 820: 820, 170: 170, 181: 181, 5110: 5110, 5120: 5120, 5150: 5150 };
    if (opts.anim !== undefined) this.anim.set(opts.anim, opts.elem || 0);
    else if (A[st] !== undefined) this.anim.set(A[st]);
  }
  moveType() { return this.mv && this.mv.hits ? 'A' : (this.st >= 5000 || this.st === 150 || this.st === 152 || this.st === 820 || this.st === 821) ? 'H' : 'I'; }
  bodyDist(o) { return Math.abs(o.x - this.x) - this.c.front - o.c.front; }
  tryStart(st) { if (this.c.moves[st] && this.c.moves[st].cost && this.power < this.c.moves[st].cost) return false; this.set(st); return true; }

  // ---- player input -> state changes
  playerInput(o) {
    const k = this.cmd, c = this.c;
    const canAct = this.ctrl && !this.inAir;
    const cancel = this.mv && this.contact ? cancelsFor(c, this.st) : [];
    const want = (st, ok) => ok && (canAct || cancel.includes(st)) && this.tryStart(st);
    const P = k.now('x') || k.now('y'), K = k.now('a') || k.now('b');
    // supers and specials (motion inputs, or the easy Special/Super buttons)
    if (c.id === 'monica' && want(c.sup, (k.qcf2() && k.recent('x') && k.recent('y')) || k.now('u'))) return;
    if (c.id === 'vendor') {
      if (want(3200, (k.dd() && k.recent('x') && k.recent('y')) || (k.now('u') && k.down))) return;
      if (want(c.sup, (k.qcf2() && k.recent('a') && k.recent('b')) || (k.now('u') && !k.down))) return;
      if (want(1100, (k.charged() && k.fwd && k.now('x')) || (k.now('s') && k.back))) return;
    }
    if (want(c.hop, (k.qcf() && K) || (k.now('s') && k.down))) return;
    if (want(c.rush, (k.qcf() && P) || (k.now('s') && !k.down && !(c.id === 'vendor' && k.back)))) return;
    // throw
    if (canAct && k.now('y') && k.fwd && this.bodyDist(o) < 14 && o.grounded && o.moveType() !== 'H') { this.set(800); return; }
    // chains
    if (cancel.length) {
      if (k.now('y') && !k.down && want(210, true)) return;
      if (k.now('b') && !k.down && want(240, true)) return;
      if (k.now('a') && !k.down && want(230, true)) return;
      if ((k.now('x') || k.now('a') || k.now('y') || k.now('b')) && k.down && want(400, true)) return;
    }
    if (this.inAir && this.ctrl && (P || K)) { this.set(600); return; }
    if (!canAct) return;
    if (k.down && (P || K)) { this.set(400); return; }
    if (k.now('x')) return this.set(200);
    if (k.now('y')) return this.set(210);
    if (k.now('a')) return this.set(230);
    if (k.now('b')) return this.set(240);
    if (k.doubleTap(6)) { this.set(100); return; }
    if (k.doubleTap(4)) { this.set(105); this.vx = -5.5 * this.facing; this.vy = -5; this.inAir = true; return; }
    this.movement(k.up, k.down, k.fwd, k.back, o);
  }
  movement(up, down, fwd, back, o) {
    // guard when holding back while the opponent attacks nearby
    if (back && o.moveType() === 'A' && Math.abs(o.x - this.x) < 170) {
      const want = down ? 131 : 130; if (this.st !== want) this.set(want); return;
    }
    if (up) { this.set(40); this.jumpDir = fwd ? 1 : back ? -1 : 0; return; }
    if (down) { if (this.st !== 11 && this.st !== 10) this.set(10); return; }
    if (this.st === 10 || this.st === 11) { this.set(12); return; }
    if (fwd || back) {
      if (this.st !== 20 || this.walkDir !== (fwd ? 1 : -1)) { this.set(20, { anim: fwd ? 20 : 21 }); this.walkDir = fwd ? 1 : -1; }
      this.vx = (fwd ? this.c.walkF : this.c.walkB) * this.facing;
      return;
    }
    if (this.st !== 0) this.set(0);
  }

  // ---- computer player
  aiInput(o, level) {
    const c = this.c, d = this.bodyDist(o), R = Math.random;
    const lv = level; const gate = () => R() * 1000 < lv * 14;
    const cancel = this.mv && this.contact ? cancelsFor(c, this.st) : [];
    // combos after contact
    if (cancel.length) {
      const pick = R() * 1000;
      if (this.moveHit && this.power >= 1000 && cancel.includes(c.sup) && pick < 200 + lv * 60) { this.tryStart(c.sup); return; }
      if (this.st === 200 && pick < 400 && R() < 0.5) { this.set(230); return; }
      if ((this.st === 200 || this.st === 230) && pick < 750 && R() < 0.4) { this.set(210); return; }
      if ([200, 230, 400].includes(this.st) && R() < 0.12 + lv * 0.03) { this.set(c.rush); return; }
      return;
    }
    if (this.inAir && this.ctrl) { if (d < 50 && R() * 1000 < lv * 30) this.set(600); return; }
    if (!this.ctrl) return;
    // block
    const threat = o.moveType() === 'A' && Math.abs(o.x - this.x) < 150;
    if (threat && (this.aiGuard || R() * 1000 < 60 + lv * 40)) { this.aiGuard = true; const want = o.mv && o.mv.crouch ? 131 : 130; if (this.st !== want) this.set(want); return; }
    if (!threat) this.aiGuard = false;
    if ((this.st === 130 || this.st === 131) && !threat) { this.set(0); return; }
    if (o.st === 5110 || o.st === 5120 || o.st === 5150) { this.aiMove(d > 70 ? 1 : 0); return; }
    // anti-air
    if (!o.grounded && d < 55 && o.y < -30 && R() * 1000 < lv * 40) { this.set(240); return; }
    if (gate()) {
      const p = R() * 1000;
      if (this.power >= 1000 && d < 60 && p < 150) { this.tryStart(c.sup); return; }
      if (c.id === 'vendor' && this.power >= 1000 && this.buff <= 0 && d > 120 && p < 400) { this.tryStart(3200); return; }
      if (c.id === 'vendor' && d >= 30 && d < 80 && p < 160) { this.set(1100); return; }
      if (d < 12 && o.grounded && o.moveType() !== 'H' && p < 300) { this.set(800); return; }
      if (d < 30 && p < 250) { this.set(200); return; }
      if (d < 26 && p < 450) { this.set(230); return; }
      if (d < 28 && p < 650) { this.set(400); return; }
      if (d < 38 && p < 820) { this.set(210); return; }
      if (d < 38) { this.set(240); return; }
      if (d < 90 && p < 300) { this.set(c.rush); return; }
      if (d < 95 && p < 480) { this.set(c.hop); return; }
      if (d >= 40 && d < 150 && p >= 940) { this.set(40); this.jumpDir = 1; return; }
      if (d >= 60 && p < 820) { if (c.id === 'monica') this.set(100); else { this.set(100); this.aiRun = 24; } return; }
    }
    if (this.life < this.c.life / 3 && d < 30 && R() < 0.004 * lv) { this.set(105); this.vx = -5.5 * this.facing; this.vy = -5; this.inAir = true; return; }
    // walking
    if (--this.aiT <= 0) { this.aiT = 10 + Math.floor(R() * 30); const p = R(); this.aiWalk = d > 45 ? (p < 0.75 ? 1 : p < 0.85 ? -1 : 0) : (p < 0.3 ? 1 : p < 0.5 ? -1 : 0); }
    this.aiMove(this.aiWalk);
  }
  aiMove(dir) {
    if (dir === 0) { if (this.st !== 0) this.set(0); return; }
    if (this.st !== 20 || this.walkDir !== dir) { this.set(20, { anim: dir > 0 ? 20 : 21 }); this.walkDir = dir; }
    this.vx = (dir > 0 ? this.c.walkF : this.c.walkB) * this.facing;
  }

  // ---- state logic and physics for one tick
  update(o, game) {
    if (this.hitpause > 0) { this.hitpause--; return; }
    this.time++;
    if (game.fighting && !this.ko) {
      if (this.ai) this.aiInput(o, game.aiLevel(this)); else this.playerInput(o);
    }
    const st = this.st, mv = this.mv, an = this.anim;
    // move events
    if (mv) {
      for (const ev of mv.ev || []) if (an.enteredElem(ev.e)) {
        if (ev.vx !== undefined) this.vx = ev.vx * this.facing;
        if (ev.fx) game.explod(this, ev.fx, ev.x, ev.y, { back: ev.back, follow: ev.follow, life: ev.life });
        if (ev.pause) { game.superPause(this, ev.pause); audio.play('super'); }
        if (ev.buff) this.buff = ev.buff;
      }
      if (mv.to && ((mv.toEnd && an.ended) || (mv.toElem && an.elem >= mv.toElem - 1 && an.entered) || (mv.toClose && an.elem >= 1 && this.bodyDist(o) < mv.toClose))) { this.set(mv.to); return this.physics(); }
      if (mv.run) { const keep = this.ai ? --this.aiRun > 0 : this.cmd.fwd; this.vx = 6.6 * this.facing; if (!keep) this.set(0); }
      if (mv.holdLast && an.ended) an.set(mv.anim, an.def.frames.length - 1);
      if (mv.air) { if (this.y >= 0 && this.vy > 0 && this.time > 2) { this.y = 0; this.vy = 0; this.set(52); return; } }
      else if (an.ended && !mv.run) { this.set(mv.crouch ? 11 : 0); return; }
    }
    switch (st) {
      case 10: if (an.ended) this.set(11); break;
      case 12: if (an.ended) this.set(0); break;
      case 40: if (an.ended) {
        const jd = this.jumpDir || 0; this.set(50); this.vy = this.c.jumpY; this.vx = (jd > 0 ? this.c.jumpF : jd < 0 ? this.c.jumpB : 0) * this.facing;
        this.anim.set(jd > 0 ? 42 : jd < 0 ? 43 : 41); this.jd = jd;
      } break;
      case 50: if (this.vy > 0 && [41, 42, 43].includes(an.act)) an.set(this.jd > 0 ? 45 : this.jd < 0 ? 46 : 44);
        if (this.y >= 0 && this.vy > 0) { this.y = 0; this.vy = 0; this.vx = 0; this.set(52); } break;
      case 52: if (an.ended || this.time > 8) this.set(0); break;
      case 105: if (this.y >= 0 && this.vy > 0) { this.y = 0; this.vy = 0; this.vx = 0; this.set(52); } break;
      case 150: case 152: if (--this.stun <= 0) this.set(st === 150 ? 130 : 131); break;
      case 5000: case 5020: if (--this.stun <= 0) { this.combo = 0; this.juggle = 0; this.set(st === 5020 ? 11 : 0); } break;
      case 5030: // airborne hit / fall
        if (this.fall && this.vy > 0 && an.act === 5030) an.set(5050);
        if (!this.fall && this.vy > 0 && an.act !== 5040) an.set(5040);
        if (this.y >= 0 && this.vy > 0) {
          this.y = 0;
          if (this.fall) { this.vy = -3.5; this.vx *= 0.5; this.set(5100, { anim: 5100 }); this.inAir = true; game.shake = Math.max(game.shake, 6); }
          else { this.vy = 0; this.vx = 0; this.combo = 0; this.juggle = 0; this.set(52); }
        } break;
      case 5100: // bounce
        if (this.y >= 0 && this.vy > 0 && this.time > 2) { this.y = 0; this.vy = 0; this.vx = 0; this.inAir = false; this.set(this.life <= 0 ? 5150 : 5110); }
        else if (this.time === 4) an.set(5160);
        break;
      case 5110: if (this.time > 50) this.set(5120); break;
      case 5120: if (an.ended) { this.combo = 0; this.juggle = 0; this.set(0); } break;
      case 800: // throw attempt
        if (an.enteredElem(2)) {
          if (this.bodyDist(o) < 16 && o.grounded && o.moveType() !== 'H' && !o.ko && o.st !== 5110 && o.st !== 5120) {
            this.st = 810; o.set(820); o.thrower = this; o.facing = -this.facing; this.power = Math.min(3000, this.power + 60);
          }
        }
        if (an.ended) this.set(0); break;
      case 810:
        if (o.st === 820) o.x = this.x + 40 * this.facing;
        if (an.enteredElem(5) && o.st === 820) {
          o.takeDamage(Math.round(90 * this.c.atk / 100 * 100 / o.c.def), this, game); o.fall = true;
          o.set(5030, { anim: 5050 }); o.vx = 4 * this.facing; o.vy = -6; o.inAir = true; o.facing = -this.facing;
          audio.play('heavy'); game.shake = 8;
        }
        if (an.ended) this.set(0); break;
      case 820: break;
    }
    this.physics();
  }
  physics() {
    const air = this.inAir || this.y < 0;
    this.x += this.vx; this.y += this.vy;
    if (air) { this.vy += this.c.grav; }
    else {
      this.y = 0; this.vy = 0;
      const phys = this.mv && this.mv.phys;
      if (this.st === 20 || this.st === 100 || phys === 'N' || (this.mv && this.mv.dash)) { /* keep velocity */ }
      else { this.vx *= 0.82; if (Math.abs(this.vx) < 0.1) this.vx = 0; }
      if (this.st === 0 || this.st === 11 || this.st === 130 || this.st === 131) this.vx = this.st === 0 ? this.vx * 0.5 : this.vx;
    }
    if (this.buff > 0) this.buff--;
    this.anim.step();
  }
  takeDamage(d, from, game) {
    this.life = Math.max(0, this.life - d);
    this.power = Math.min(3000, this.power + Math.round(d * 0.6));
    if (this.life <= 0 && !this.ko) { this.ko = true; game.onKO(this, from); }
  }
  boxes(type) { // world-space Clsn boxes (type 3 = Clsn1 hit, 4 = Clsn2 hurt)
    const f = this.anim.frame, list = f[type] || [], out = [];
    for (const [x1, y1, x2, y2] of list) {
      const a = this.facing === 1 ? [x1, x2] : [-x2, -x1];
      out.push([this.x + a[0], FLOOR + this.y + y1, this.x + a[1], FLOOR + this.y + y2]);
    }
    return out;
  }
  draw(camOff) {
    const f = this.anim.frame;
    drawSpr(this.id, `${f[0]},${f[1]}`, this.x - camOff + f[5] * this.facing, FLOOR + this.y + f[6], this.facing);
  }
}

// ------------------------------------------------------------------ game
const game = {
  scene: 'loading', t: 0, mode: 'cpu', difficulty: 1, menuIdx: 0, selIdx: [0, 1],
  pads: [new Pad('p1'), new Pad('p2')], fighters: [], explods: [], shake: 0, pauseT: 0, pauseOwner: null,
  round: 1, timer: 99, timerSub: 0, banner: null, fighting: false, slow: 0, camX: STAGE_W / 2, flash: 0,
  aiLevel(f) { return this.mode === 'watch' ? 6 : [2, 5, 8][this.difficulty]; },
  start(mode, p1id, p2id) {
    this.mode = mode;
    const ai1 = mode === 'watch', ai2 = mode !== 'versus';
    this.pads[0].alsoArrows = mode !== 'versus';
    this.fighters = [new Fighter(p1id, 0, this.pads[0], ai1), new Fighter(p2id, 1, this.pads[1], ai2)];
    this.round = 1; this.newRound();
    this.scene = 'fight';
  },
  newRound() {
    for (const f of this.fighters) { f.reset(); f.power = this.round === 1 ? 0 : f.power; }
    this.explods = []; this.timer = 99; this.timerSub = 0; this.fighting = false; this.koT = 0; this.winner = null;
    this.camX = STAGE_W / 2; this.introT = 0; this.banner = { text: this.isFinal() ? 'FINAL ROUND' : `ROUND ${this.round}`, t: 70 };
    audio.play('round');
  },
  isFinal() { return this.fighters.every(f => f.wins === 1); },
  explod(owner, anim, x, y, o = {}) {
    this.explods.push({ id: owner.id, owner, anim: new Anim(owner.id, anim), x: owner.x + x * owner.facing, y: y, facing: owner.facing, back: !!o.back, follow: !!o.follow, ox: x, life: o.life || 0, scale: o.scale || 1, t: 0 });
  },
  superPause(owner, t) { this.pauseT = t; this.pauseOwner = owner; },
  onKO(loser, winner) {
    this.fighting = false; this.koT = 1; this.slow = 50; this.winner = winner; winner.wins++;
    this.banner = { text: 'K.O.', t: 90 }; audio.play('ko');
  },
  hitCheck(a, d) {
    if (!a.mv || !a.mv.hits || a.hitpause) return;
    const hits = a.mv.hits; let h = null;
    for (const cand of hits) if (a.anim.elem >= cand.e - 1 && !a.hitDone.has(cand.e)) h = cand;
    if (!h) return;
    const c1 = a.boxes(3); if (!c1.length) return;
    if ([5110, 5120, 5150, 820].includes(d.st) || d.ko && d.st !== 5030) return;
    if (d.st === 5100) return;
    if (d.st === 5030 && d.juggle >= 15) return;
    const c2 = d.boxes(4);
    let hit = null;
    for (const p of c1) for (const q of c2) if (p[0] < q[2] && p[2] > q[0] && p[1] < q[3] && p[3] > q[1]) hit = [(Math.max(p[0], q[0]) + Math.min(p[2], q[2])) / 2, (Math.max(p[1], q[1]) + Math.min(p[3], q[3])) / 2];
    if (!hit) return;
    // mark every earlier pending hit as used too (one contact per active window)
    for (const cand of hits) if (cand.e <= h.e) a.hitDone.add(cand.e);
    a.contact = true;
    const guarding = [130, 131, 150, 152].includes(d.st);
    const standing = d.st === 130 || d.st === 150, crouching = d.st === 131 || d.st === 152;
    const blocked = guarding && d.grounded && (h.g === 'M' || (h.g === 'H' && standing) || (h.g === 'L' && crouching));
    const dir = a.facing;
    if (blocked) {
      d.set(crouching ? 152 : 150); d.stun = h.p + 8; d.vx = h.v * 0.8 * dir;
      const chip = Math.round(h.d * 0.12); if (d.life - chip > 0) d.life -= chip;
      a.power = Math.min(3000, a.power + 10); d.power = Math.min(3000, d.power + 15);
      a.hitpause = d.hitpause = Math.max(4, h.p - 2);
      audio.play('block');
      this.explod({ id: d.id, x: hit[0], facing: dir }, d.c.spark, 0, hit[1] - FLOOR, { scale: 0.5 });
      return;
    }
    a.moveHit = true;
    let dmg = h.d * a.c.atk / 100 * 100 / d.c.def * (a.buff > 0 ? 1.2 : 1);
    d.combo++; if (d.combo > 2) dmg *= Math.max(0.4, 1 - (d.combo - 2) * 0.1);
    a.power = Math.min(3000, a.power + Math.round(h.d * 0.5));
    d.takeDamage(Math.round(dmg), a, this);
    const airborne = !d.grounded || d.y < 0;
    if (airborne || h.f || d.life <= 0) {
      d.fall = !!(h.f || d.life <= 0 || airborne && h.k >= 1); d.juggle += 4;
      d.set(5030, { anim: 5030 }); d.inAir = true; d.vx = h.av[0] * dir; d.vy = h.av[1] - (d.life <= 0 ? 2 : 0);
    } else if (d.st === 11 || d.st === 10 || d.st === 131 || d.st === 152 || (d.mv && d.mv.crouch)) {
      d.set(5020, { anim: 5020 + h.k }); d.stun = HITSTUN[h.k]; d.vx = h.v * dir;
    } else {
      d.set(5000, { anim: (h.g === 'L' ? 5010 : 5000) + h.k }); d.stun = HITSTUN[h.k]; d.vx = h.v * dir;
    }
    d.facing = -dir;
    a.hitpause = d.hitpause = h.p;
    if (h.k >= 2) this.shake = Math.max(this.shake, h.f ? 10 : 6);
    audio.play(h.k >= 2 ? 'heavy' : 'light');
    // hit spark: the attacker's own effect, half size for light hits
    this.explods.push({ id: a.id, owner: null, anim: new Anim(a.id, a.c.spark), x: hit[0], y: hit[1] - FLOOR, facing: dir, back: false, follow: false, scale: h.k >= 2 ? 1 : 0.5, t: 0 });
  },
  push() {
    const [a, b] = this.fighters;
    if ([5110, 5120, 5150, 5100].includes(a.st) || [5110, 5120, 5150, 5100].includes(b.st)) return;
    if (a.st === 820 || b.st === 820) return;
    if (Math.abs(a.y - b.y) > 90) return;
    const minD = 46;
    const dx = b.x - a.x, ad = Math.abs(dx);
    if (ad < minD) { const p = (minD - ad) / 2, s = dx >= 0 ? 1 : -1; a.x -= p * s; b.x += p * s; }
  },
  bounds() {
    const [a, b] = this.fighters;
    const mid = (a.x + b.x) / 2;
    this.camX = Math.max(W / 2, Math.min(STAGE_W - W / 2, this.camX + (mid - this.camX) * 0.2));
    for (const f of this.fighters) {
      const lo = Math.max(40, this.camX - W / 2 + 40), hi = Math.min(STAGE_W - 40, this.camX + W / 2 - 40);
      if (f.x < lo) f.x = lo; if (f.x > hi) f.x = hi;
    }
  },
  faceEachOther() {
    const [a, b] = this.fighters;
    for (const [f, o] of [[a, b], [b, a]]) {
      if ((f.ctrl && !f.inAir && [0, 10, 11, 12, 20, 130, 131].includes(f.st)) || f.st === 52) {
        const want = o.x >= f.x ? 1 : -1;
        if (want !== f.facing) { f.facing = want; if (f.st === 20) f.set(0); }
      }
    }
  },
  tick() {
    this.t++;
    for (const p of this.pads) p.poll();
    tapped.clear();
    if (this.scene !== 'fight') return this.menuTick();
    const [a, b] = this.fighters;
    // commands are read every tick so motion inputs survive hit pause
    a.cmd.update(a.pad, a.facing); b.cmd.update(b.pad, b.facing);
    if (menuPress.includes('Escape') || menuPress.includes('KeyP')) { this.paused = !this.paused; }
    menuPress = [];
    if (this.paused) { if (this.pads[0].pressed('x') || this.pads[0].pressed('a')) { this.paused = false; this.scene = 'title'; } return; }
    if (this.pauseT > 0) { this.pauseT--; for (const e of this.explods) e.anim.step(); this.pauseOwner.anim.step(); return; }
    if (this.slow > 0) { this.slow--; if (this.slow % 2) return; }
    if (this.banner && this.banner.t > 0) {
      this.banner.t--;
      if (this.banner.t === 0 && !this.fighting && !this.koT && !this.over) {
        if (this.banner.text !== 'FIGHT!') { this.banner = { text: 'FIGHT!', t: 40 }; audio.play('round'); }
        else this.fighting = true;
      }
    }
    // update fighters (attacker priority: whoever is attacking moves first)
    const order = b.moveType() === 'A' && a.moveType() !== 'A' ? [b, a] : [a, b];
    for (const f of order) f.update(f === a ? b : a, this);
    this.hitCheck(a, b); this.hitCheck(b, a);
    this.push(); this.bounds(); this.faceEachOther();
    for (const e of this.explods) { e.anim.step(); e.t++; if (e.follow && e.owner) { e.x = e.owner.x; e.facing = e.owner.facing; } }
    this.explods = this.explods.filter(e => e.life ? e.t < e.life : !e.anim.ended);
    if (this.shake > 0) this.shake--;
    for (const f of this.fighters) f.lifeShown += (f.life - f.lifeShown) * 0.12;
    // timer
    if (this.fighting && ++this.timerSub >= 60) { this.timerSub = 0; this.timer--; if (this.timer <= 0) this.timeOver(); }
    // round end
    if (this.koT) {
      this.koT++;
      const loser = this.fighters.find(f => f.ko), win = this.winner;
      if (this.koT === 120 && win && !win.ko) { win.set(181); win.ctrl = false; }
      if (this.koT === 240) this.endRound();
    }
  },
  timeOver() {
    this.fighting = false; const [a, b] = this.fighters;
    if (a.life === b.life) { this.banner = { text: 'DRAW', t: 120 }; this.koT = 1; this.winner = null; return; }
    const win = a.life > b.life ? a : b, lose = win === a ? b : a;
    win.wins++; this.winner = win; this.koT = 1; this.banner = { text: 'TIME', t: 100 };
    lose.set(170); lose.ctrl = false;
  },
  endRound() {
    const champ = this.fighters.find(f => f.wins >= 2);
    if (champ) { this.scene = 'result'; this.resultWinner = champ; this.menuIdx = 0; return; }
    this.round++; this.newRound();
  },

  // ---------------------------------------------------------------- menus
  menuTick() {
    const p = this.pads[0], q = this.pads[1];
    const up = p.pressed('up') || menuPress.includes('ArrowUp'), down = p.pressed('down') || menuPress.includes('ArrowDown');
    const left = p.pressed('left') || menuPress.includes('ArrowLeft'), right = p.pressed('right') || menuPress.includes('ArrowRight');
    const ok = p.pressed('x') || p.pressed('a') || menuPress.includes('Enter') || menuPress.includes('Space');
    const back = p.pressed('y') || p.pressed('b') || menuPress.includes('Escape') || menuPress.includes('Backspace');
    menuPress = [];
    if (this.scene === 'title') {
      const items = 4;
      if (up) { this.menuIdx = (this.menuIdx + items - 1) % items; audio.play('menu'); }
      if (down) { this.menuIdx = (this.menuIdx + 1) % items; audio.play('menu'); }
      if (ok || this.tapMenu !== undefined) {
        const i = this.tapMenu !== undefined ? this.tapMenu : this.menuIdx; this.tapMenu = undefined; audio.play('menu');
        if (i === 3) { this.scene = 'help'; return; }
        this.mode = ['cpu', 'versus', 'watch'][i]; this.scene = 'select'; this.selIdx = [0, 1]; this.selDone = [false, this.mode !== 'versus'];
      }
    } else if (this.scene === 'help') { if (ok || back || this.tapMenu !== undefined) { this.tapMenu = undefined; this.scene = 'title'; } }
    else if (this.scene === 'select') {
      if (back) { this.scene = 'title'; return; }
      if (this.mode === 'cpu') {
        if (left || right) { this.selIdx[0] ^= 1; audio.play('menu'); }
        if (up) { this.difficulty = Math.max(0, this.difficulty - 1); audio.play('menu'); }
        if (down) { this.difficulty = Math.min(2, this.difficulty + 1); audio.play('menu'); }
        if (this.tapSel !== undefined) { this.selIdx[0] = this.tapSel; this.tapSel = undefined; this.go(); return; }
        if (ok) this.go();
      } else if (this.mode === 'watch') {
        if (left || right) { this.selIdx[0] ^= 1; audio.play('menu'); }
        if (ok || this.tapSel !== undefined) { this.tapSel = undefined; this.go(); }
      } else {
        const pl = p.pressed('left') || p.pressed('right'), pok = p.pressed('x') || p.pressed('a');
        if (!this.selDone[0]) { if (pl) this.selIdx[0] ^= 1; if (pok) { this.selDone[0] = true; audio.play('menu'); } }
        const ql = q.pressed('left'), qr = q.pressed('right'), qok = q.pressed('x') || q.pressed('a');
        if (!this.selDone[1]) { if (ql || qr) this.selIdx[1] ^= 1; if (qok) { this.selDone[1] = true; audio.play('menu'); } }
        if (this.selDone[0] && this.selDone[1]) this.go();
      }
    } else if (this.scene === 'vs') { if (++this.vsT > 120 || ok) this.start(this.mode, this.vsIds[0], this.vsIds[1]); }
    else if (this.scene === 'result') {
      if (up || down) { this.menuIdx ^= 1; audio.play('menu'); }
      if (ok || this.tapMenu !== undefined) { const i = this.tapMenu !== undefined ? this.tapMenu : this.menuIdx; this.tapMenu = undefined; if (i === 0) { this.fighters.forEach(f => { f.wins = 0; f.power = 0; }); this.scene = 'vs'; this.vsT = 0; } else this.scene = 'title'; }
    }
  },
  go() {
    const ids = ['monica', 'vendor'];
    let p1 = ids[this.selIdx[0]], p2 = this.mode === 'versus' ? ids[this.selIdx[1]] : ids[this.selIdx[0] ^ 1];
    this.vsIds = [p1, p2]; this.scene = 'vs'; this.vsT = 0; audio.play('round');
  },
};

// ------------------------------------------------------------------ drawing
function text(str, x, y, size = 8, color = '#FFF4E0', align = 'left', shadow = '#1B0F1F') {
  ctx.font = `${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'top';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, x + Math.max(1, size / 8), y + Math.max(1, size / 8)); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function drawHUD() {
  const [a, b] = game.fighters;
  for (const [f, i] of [[a, 0], [b, 1]]) {
    const right = i === 1, px = right ? W - 8 - 48 : 8;
    // portrait (64x64 small portrait cropped to its upper 48 rows for the HUD frame)
    ctx.fillStyle = '#1B0F1F'; ctx.fillRect(px - 2, 6, 52, 52);
    const s = spr(f.id, '9000,0');
    ctx.save(); ctx.beginPath(); ctx.rect(px, 8, 48, 48); ctx.clip();
    if (right) { ctx.translate(px + 48, 0); ctx.scale(-1, 1); ctx.drawImage(ART[f.id].img, s[0], s[1], 64, 64, -8, 8, 64, 64); }
    else ctx.drawImage(ART[f.id].img, s[0], s[1], 64, 64, px - 8, 8, 64, 64);
    ctx.restore();
    // life bar
    const bw = 220, bx = right ? W - 62 - bw : 62, by = 12;
    ctx.fillStyle = '#1B0F1F'; ctx.fillRect(bx - 2, by - 2, bw + 4, 14);
    ctx.fillStyle = '#5A2230'; ctx.fillRect(bx, by, bw, 10);
    const shown = Math.round(bw * f.lifeShown / f.c.life), real = Math.round(bw * f.life / f.c.life);
    ctx.fillStyle = '#F2D27A'; right ? ctx.fillRect(bx + bw - shown, by, shown, 10) : ctx.fillRect(bx, by, shown, 10);
    ctx.fillStyle = f.c.bar; right ? ctx.fillRect(bx + bw - real, by, real, 10) : ctx.fillRect(bx, by, real, 10);
    ctx.fillStyle = f.c.accent; right ? ctx.fillRect(bx + bw - real, by, real, 2) : ctx.fillRect(bx, by, real, 2);
    text(f.c.name, right ? bx + bw : bx, by + 15, 8, '#FFF4E0', right ? 'right' : 'left');
    for (let w = 0; w < 2; w++) { const wx = right ? bx + 4 + w * 12 : bx + bw - 12 - w * 12; ctx.fillStyle = '#1B0F1F'; ctx.fillRect(wx - 1, by + 15, 10, 10); ctx.fillStyle = w < f.wins ? f.c.accent : '#3A2840'; ctx.fillRect(wx, by + 16, 8, 8); }
    // power bar
    const pw = 150, ppx = right ? W - 12 - pw : 12, ppy = H - 20;
    ctx.fillStyle = '#1B0F1F'; ctx.fillRect(ppx - 2, ppy - 2, pw + 4, 10);
    ctx.fillStyle = '#2E2238'; ctx.fillRect(ppx, ppy, pw, 6);
    const lvl = Math.floor(f.power / 1000), part = (f.power % 1000) / 1000;
    const full = f.power >= 3000 ? pw : Math.round(pw * part);
    ctx.fillStyle = lvl > 0 && (game.t >> 3) % 2 ? f.c.accent : f.c.bar; right ? ctx.fillRect(ppx + pw - full, ppy, full, 6) : ctx.fillRect(ppx, ppy, full, 6);
    text(String(lvl), right ? ppx - 10 : ppx + pw + 4, ppy - 2, 8, lvl ? f.c.accent : '#8C7A90', 'left');
    if (f.buff > 0) text('PRICE UP', right ? ppx + pw : ppx, ppy - 12, 8, '#EE8C48', right ? 'right' : 'left');
    if (f.combo >= 2 && f.st >= 5000) text(`${f.combo} HITS`, right ? 70 : W - 70, 70, 8, '#FFE08A', right ? 'left' : 'right');
  }
  ctx.fillStyle = '#1B0F1F'; ctx.fillRect(W / 2 - 18, 6, 36, 24);
  text(String(Math.max(0, game.timer)).padStart(2, '0'), W / 2, 10, 16, '#FFF4E0', 'center');
}
function drawFight() {
  const shakeX = game.shake ? ((game.t % 2) ? 2 : -2) : 0;
  const off = Math.round(game.camX - W / 2) - shakeX;
  drawStage(game.camX - shakeX);
  // shadows
  for (const f of game.fighters) {
    const sx = Math.round(f.x - off), w = 28 - Math.min(14, Math.round(-f.y / 10));
    ctx.fillStyle = '#33212D'; ctx.fillRect(sx - w, FLOOR - 2, w * 2, 4); ctx.fillRect(sx - w + 4, FLOOR - 3, w * 2 - 8, 6);
  }
  const drawEx = back => {
    for (const e of game.explods) if (e.back === back) {
      const fr = e.anim.frame; const ex = e.x - off;
      drawSpr(e.id, `${fr[0]},${fr[1]}`, ex, FLOOR + e.y, e.facing, e.scale || 1);
    }
  };
  drawEx(true);
  const [a, b] = game.fighters;
  const top = (b.moveType() === 'A' || b.st === 810) && a.moveType() !== 'A' ? b : a;
  for (const f of top === a ? [b, a] : [a, b]) f.draw(off);
  drawEx(false);
  if (game.pauseT > 0) { ctx.fillStyle = 'rgba(10,4,16,0.55)'; ctx.fillRect(0, 0, W, H); game.pauseOwner.draw(off); drawEx(false);
    text(game.pauseOwner.c.supName, W / 2, 90, 16, game.pauseOwner.c.accent, 'center'); }
  drawHUD();
  if (game.banner && game.banner.t > 0) text(game.banner.text, W / 2, 140, game.banner.text.length > 8 ? 24 : 32, '#FFF4E0', 'center', '#1B0F1F');
  if (game.koT > 120 && game.winner) text(`${game.winner.c.name} WINS`, W / 2, 190, 16, game.winner.c.accent, 'center');
  if (game.paused) {
    ctx.fillStyle = 'rgba(10,4,16,0.7)'; ctx.fillRect(0, 0, W, H);
    text('PAUSED', W / 2, 140, 24, '#FFF4E0', 'center'); text('ESC / P to continue    LIGHT PUNCH to quit', W / 2, 180, 8, '#D9C7E0', 'center');
  }
}
function drawBackdrop() { drawStage(STAGE_W / 2 + Math.sin(game.t / 200) * 120); ctx.fillStyle = 'rgba(16,6,24,0.55)'; ctx.fillRect(0, 0, W, H); }
const menuHit = [];
function drawTitle() {
  drawBackdrop();
  drawSpr('monica', '9100,0', -30, H - 270, 1);
  drawSpr('vendor', '9100,0', W - 216 + 30, H - 270, 1);
  text('MONICA', W / 2, 34, 20, '#83D927', 'center');
  text('VS', W / 2, 64, 16, '#FFF4E0', 'center');
  text('THE VENDOR', W / 2, 90, 20, '#EE8C48', 'center');
  const items = ['1 PLAYER VS CPU', '2 PLAYERS', 'WATCH CPU VS CPU', 'HOW TO PLAY'];
  menuHit.length = 0;
  items.forEach((s, i) => {
    const y = 160 + i * 26, sel = i === game.menuIdx;
    if (sel) { ctx.fillStyle = '#1B0F1F'; ctx.fillRect(W / 2 - 104, y - 6, 208, 22); }
    text((sel ? '> ' : '  ') + s, W / 2, y, 8, sel ? '#FFE08A' : '#E8D8E8', 'center');
    menuHit.push([W / 2 - 104, y - 6, 208, 22, i]);
  });
  text('ARROWS / WASD + ENTER', W / 2, H - 22, 8, '#B9A6C0', 'center');
}
function drawHelp() {
  drawBackdrop();
  text('HOW TO PLAY', W / 2, 16, 16, '#FFE08A', 'center');
  const L = [
    ['MOVE', 'WASD or ARROWS (P2: ARROWS)'],
    ['LIGHT / HEAVY PUNCH', 'U / I   or Z / X'],
    ['LIGHT / HEAVY KICK', 'J / K   or C / V'],
    ['SPECIAL', 'O or B   (+ DOWN = 2ND SPECIAL)'],
    ['SUPER (1 BAR)', 'L or N'],
    ['BLOCK', 'HOLD BACK (DOWN+BACK FOR LOW)'],
    ['THROW', 'FORWARD + HEAVY PUNCH UP CLOSE'],
    ['DASH / BACKSTEP', 'TAP FORWARD TWICE / BACK TWICE'],
    ['COMBOS', 'LIGHT > HEAVY > SPECIAL > SUPER'],
    ['GAMEPAD', 'X Y A B, RB = SPECIAL, RT = SUPER'],
    ['P2 BUTTONS', 'NUMPAD 4 5 1 2 6 3  or 7 8 9 0 - ='],
  ];
  L.forEach(([k, v], i) => { text(k, 40, 52 + i * 21, 8, '#83D927'); text(v, 260, 52 + i * 21, 8, '#FFF4E0'); });
  text('MOTION INPUTS ALSO WORK: QCF = DOWN, DOWN-FORWARD, FORWARD', W / 2, 292, 8, '#D9C7E0', 'center');
  text('MONICA  QCF+P RELAY RUSH  QCF+K FLYING KICK  QCFx2+P+P SUPER', W / 2, 308, 8, '#83D927', 'center');
  text('VENDOR  QCF+P HAYMAKER  QCF+K HAMMER DROP  [B]F+P CHARGE', W / 2, 324, 8, '#EE8C48', 'center');
  text('PRESS ENTER', W / 2, H - 16, 8, '#B9A6C0', 'center');
}
const selHit = [];
function drawSelect() {
  drawBackdrop();
  text(game.mode === 'watch' ? 'PICK WHO PLAYS ON THE LEFT' : 'CHOOSE YOUR FIGHTER', W / 2, 14, 16, '#FFE08A', 'center');
  const ids = ['monica', 'vendor'], names = ['MONICA', 'THE VENDOR'];
  selHit.length = 0;
  ids.forEach((id, i) => {
    const x = i === 0 ? 70 : W - 70 - 216, y = 46;
    const p1 = game.selIdx[0] === i, p2 = game.mode === 'versus' && game.selIdx[1] === i;
    ctx.fillStyle = p1 ? '#FFE08A' : p2 ? '#7FC8FF' : '#1B0F1F'; ctx.fillRect(x - 3, y - 3, 222, 276);
    drawSpr(id, '9000,1', x, y);
    text(names[i], x + 108, y + 278, 8, CHAR[id].accent, 'center');
    if (p1) text('P1', x + 4, y + 4, 8, '#FFE08A');
    if (p2) text('P2', x + 196, y + 4, 8, '#7FC8FF');
    selHit.push([x, y, 216, 270, i]);
  });
  if (game.mode === 'cpu') {
    const d = ['EASY', 'NORMAL', 'HARD'][game.difficulty];
    text('CPU: ' + d, W / 2, 170, 8, '#FFF4E0', 'center'); text('UP/DOWN', W / 2, 184, 8, '#B9A6C0', 'center');
  }
  if (game.mode === 'versus') text((game.selDone[0] ? 'P1 READY' : 'P1: A/D + U') + '   ' + (game.selDone[1] ? 'P2 READY' : 'P2: ARROWS + NUM4'), W / 2, H - 14, 8, '#FFF4E0', 'center');
  else text('LEFT/RIGHT TO PICK, ENTER TO FIGHT', W / 2, H - 14, 8, '#FFF4E0', 'center');
}
function drawVS() {
  drawBackdrop();
  const [a, b] = game.vsIds; const k = Math.min(1, game.vsT / 20);
  drawSpr(a, '9000,1', -216 + (216 + 40) * k, 50);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); drawSpr(b, '9000,1', -216 + (216 + 40) * k, 50); ctx.restore();
  text('VS', W / 2, 150, 32, '#FFF4E0', 'center');
  text(CHAR[a].name, 148, 328, 8, CHAR[a].accent, 'center'); text(CHAR[b].name, W - 148, 328, 8, CHAR[b].accent, 'center');
}
function drawResult() {
  drawBackdrop();
  const w = game.resultWinner;
  drawSpr(w.id, '9100,0', W / 2 - 108 - 120, 40);
  text(`${w.c.name}`, W / 2 + 120, 90, 16, w.c.accent, 'center');
  text('WINS THE MATCH', W / 2 + 120, 116, 8, '#FFF4E0', 'center');
  menuHit.length = 0;
  ['REMATCH', 'MAIN MENU'].forEach((s, i) => {
    const y = 180 + i * 28, sel = i === game.menuIdx;
    if (sel) { ctx.fillStyle = '#1B0F1F'; ctx.fillRect(W / 2 + 40, y - 6, 160, 22); }
    text((sel ? '> ' : '  ') + s, W / 2 + 120, y, 8, sel ? '#FFE08A' : '#E8D8E8', 'center');
    menuHit.push([W / 2 + 40, y - 6, 160, 22, i]);
  });
}
function render() {
  ctx.imageSmoothingEnabled = false;
  if (game.scene === 'loading') { ctx.fillStyle = '#1B0F1F'; ctx.fillRect(0, 0, W, H); text('LOADING...', W / 2, H / 2 - 8, 16, '#FFF4E0', 'center'); return; }
  if (game.scene === 'title') drawTitle();
  else if (game.scene === 'help') drawHelp();
  else if (game.scene === 'select') drawSelect();
  else if (game.scene === 'vs') drawVS();
  else if (game.scene === 'result') drawResult();
  else drawFight();
}

// ------------------------------------------------------------------ touch: menus by tapping, on-screen pad during fights
function canvasPoint(ev) { const r = canvas.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
canvas.addEventListener('pointerdown', ev => {
  audio.unlock();
  const [x, y] = canvasPoint(ev);
  const inside = list => list.find(([bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
  if (game.scene === 'title' || game.scene === 'result') { const h = inside(menuHit); if (h) { game.menuIdx = h[4]; game.tapMenu = h[4]; } }
  else if (game.scene === 'help') game.tapMenu = 0;
  else if (game.scene === 'select' && game.mode !== 'versus') { const h = inside(selHit); if (h) game.tapSel = h[4]; }
  else if (game.scene === 'vs') game.vsT = 999;
});
function setupTouchPad() {
  const pad = document.getElementById('touchpad');
  const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (!isTouch) return;
  pad.hidden = false;
  const menuKey = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', x: 'Enter', a: 'Enter', y: 'Escape', b: 'Escape' };
  // 8-way stick: direction from the touch point relative to the pad centre
  const dpad = document.getElementById('dpad'), knob = dpad.querySelector('.knob');
  const setDir = (dx, dy) => {
    const before = { ...touch };
    const dead = 0.28;
    touch.left = dx < -dead ? 1 : 0; touch.right = dx > dead ? 1 : 0; touch.up = dy < -dead ? 1 : 0; touch.down = dy > dead ? 1 : 0;
    if (game.scene !== 'fight') for (const k of ['up', 'down', 'left', 'right']) if (touch[k] && !before[k]) menuPress.push(menuKey[k]);
    knob.style.transform = `translate(${Math.max(-1, Math.min(1, dx)) * 28}px, ${Math.max(-1, Math.min(1, dy)) * 28}px)`;
  };
  const fromEvent = e => { const r = dpad.getBoundingClientRect(); setDir((e.clientX - r.left - r.width / 2) / (r.width / 2), (e.clientY - r.top - r.height / 2) / (r.height / 2)); };
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); audio.unlock(); dpad.setPointerCapture(e.pointerId); fromEvent(e); });
  dpad.addEventListener('pointermove', e => { if (dpad.hasPointerCapture(e.pointerId)) fromEvent(e); });
  const release = () => setDir(0, 0);
  dpad.addEventListener('pointerup', release); dpad.addEventListener('pointercancel', release);
  pad.querySelectorAll('[data-k]').forEach(el => {
    const k = el.dataset.k;
    const on = e => { e.preventDefault(); audio.unlock(); touch[k] = 1; el.classList.add('down'); if (game.scene !== 'fight' && menuKey[k]) menuPress.push(menuKey[k]); };
    const off = e => { e.preventDefault(); touch[k] = 0; el.classList.remove('down'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
  });
}
// toolbar
document.getElementById('btn-sound').addEventListener('click', e => { audio.unlock(); audio.on = !audio.on; e.currentTarget.textContent = audio.on ? 'Sound: on' : 'Sound: off'; });
document.getElementById('btn-full').addEventListener('click', () => {
  const el = document.documentElement;
  try { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); } catch (e) {}
});
document.addEventListener('fullscreenchange', () => setTimeout(fit, 50));

// ------------------------------------------------------------------ fit canvas to the window
function fit() {
  const wrap = document.getElementById('stagewrap');
  const aw = wrap.clientWidth, ah = wrap.clientHeight;
  let s = Math.min(aw / W, ah / H);
  if (s >= 1 && s - Math.floor(s) < 0.25) s = Math.floor(s); // whole-number scale when it costs little space
  canvas.style.width = Math.floor(W * s) + 'px'; canvas.style.height = Math.floor(H * s) + 'px';
}
addEventListener('resize', fit);

// ------------------------------------------------------------------ main loop
let last = 0, acc = 0;
const SPEED = Math.max(1, Math.min(8, Number(new URLSearchParams(location.search).get('speed')) || 1)); // test hook
function frame(ts) {
  if (!last) last = ts;
  acc += Math.min(100, ts - last) * SPEED; last = ts;
  while (acc >= 1000 / 60) { if (game.scene !== 'loading') game.tick(); acc -= 1000 / 60; }
  render();
  requestAnimationFrame(frame);
}
async function boot() {
  fit(); setupTouchPad(); requestAnimationFrame(frame);
  try { await Promise.race([document.fonts.load(`16px ${FONT}`), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  await loadAssets(); buildStage();
  game.scene = 'title';
  window.__game = game;
}
boot().catch(err => { game.scene = 'loading'; console.error(err); document.getElementById('err').textContent = 'Could not load the game files: ' + err.message; });
})();
