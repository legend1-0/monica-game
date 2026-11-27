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
    rush: 1000, hop: 1100, sup: 3000, rushName: 'INSTANT PAYOUT', hopName: 'ZERO-FEE KICK', supName: '60S TO CASH',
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
    rush: 1000, hop: 1200, sup: 3100, rushName: 'PARALLEL RATE RUSH', hopName: 'PRICE CRASH', supName: 'MARKET OVERLOAD',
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
    else if (type === 'menu') { tone(660, 880, 0.05, 0.06); }
    else if (type === 'select') { tone(523, 1046, 0.12, 0.09); }
    else if (type === 'round') { tone(523, 523, 0.12, 0.1); setTimeout(() => this.ctx && tone(784, 784, 0.2, 0.1), 0); }
  },
};

// ------------------------------------------------------------------ stages (stages.js) and menu helpers
const STAGES = window.STAGES, THUMBS = [], MENU_ANIMS = {}, WIPE = 12;
const IS_TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
let stageCur = null;
function useStage(i) { stageCur = STAGES[i]; }
function drawStage(camX) { stageCur.draw(ctx, camX, game.t, game.hype || 0); }
function buildStages() {
  STAGES.forEach((st, i) => {
    st.build();
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    st.draw(x, STAGE_W / 2, 0, 0); THUMBS[i] = c;
  });
}
const SPECIAL_NAMES = { monica: { 1000: 'INSTANT PAYOUT', 1100: 'ZERO-FEE KICK', 810: 'KYC CHECK' }, vendor: { 1000: 'PARALLEL RATE RUSH', 1200: 'PRICE CRASH', 1100: 'HIDDEN CHARGES', 3200: 'THE FINAL PRICE', 810: 'FEED ME YOUR FEES' } };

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
      const nm = SPECIAL_NAMES[this.id][st]; if (nm) game.callout(this, nm);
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
            this.st = 810; game.callout(this, SPECIAL_NAMES[this.id][810]); o.set(820); o.thrower = this; o.facing = -this.facing; this.power = Math.min(3000, this.power + 60);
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
  callouts: [], hype: 0, titlePhase: 0, stageSel: 0, vsIds: ['monica', 'vendor'],
  aiLevel(f) { return this.mode === 'watch' ? 6 : [2, 5, 8][this.difficulty]; },
  start(mode, p1id, p2id) {
    this.mode = mode;
    const ai1 = mode === 'watch', ai2 = mode !== 'versus';
    this.pads[0].alsoArrows = mode !== 'versus';
    this.fighters = [new Fighter(p1id, 0, this.pads[0], ai1), new Fighter(p2id, 1, this.pads[1], ai2)];
    this.round = 1; this.newRound();
    this.scene = 'fight'; this.paused = false;
  },
  newRound() {
    for (const f of this.fighters) { f.reset(); f.power = this.round === 1 ? 0 : f.power; }
    this.explods = []; this.timer = 99; this.timerSub = 0; this.fighting = false; this.koT = 0; this.winner = null;
    this.camX = STAGE_W / 2; this.callouts = []; this.hype = 0;
    this.setBanner(this.isFinal() ? 'FINAL ROUND' : `ROUND ${this.round}`, 'round', 75, () => { audio.play('round'); this.setBanner('FIGHT!', 'fight', 42, () => { this.fighting = true; }); });
    audio.play('round');
  },
  isFinal() { return this.fighters.every(f => f.wins === 1); },
  explod(owner, anim, x, y, o = {}) {
    this.explods.push({ id: owner.id, owner, anim: new Anim(owner.id, anim), x: owner.x + x * owner.facing, y: y, facing: owner.facing, back: !!o.back, follow: !!o.follow, ox: x, life: o.life || 0, scale: o.scale || 1, t: 0 });
  },
  superPause(owner, t) { this.pauseT = t; this.pauseOwner = owner; },
  onKO(loser, winner) {
    this.fighting = false; this.koT = 1; this.slow = 50; this.winner = winner; winner.wins++; this.flash = 10; this.hype = 1;
    const perfect = winner.life >= winner.c.life;
    this.setBanner('K.O.', 'big', 100, perfect ? () => this.setBanner('PERFECT', 'big', 70) : null); audio.play('ko');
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
    const lc = d.lastCombo, cont = d.combo > 1 && lc && this.t - lc.t < 90;
    d.lastCombo = { n: d.combo, dmg: (cont ? lc.dmg : 0) + Math.round(dmg), t: this.t };
    this.hype = Math.min(1, this.hype + (h.k >= 2 ? 0.3 : 0.12));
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
  // ---------------------------------------------------------------- per-tick update
  callout(f, name) { this.callouts = this.callouts.filter(c => c.side !== f.side); this.callouts.push({ side: f.side, name, color: f.c.accent, t: 0, life: 70 }); },
  go(scene, fn) { if (this.wipe) return; this.wipe = { t: 0, fn: () => { this.scene = scene; if (fn) fn(); } }; },
  setBanner(text, kind, life, next) { this.banner = { text, kind, t: 0, life, next }; },
  tick() {
    this.t++;
    for (const p of this.pads) p.poll();
    tapped.clear();
    for (const k in MENU_ANIMS) MENU_ANIMS[k].step();
    if (this.wipe) { this.wipe.t++; if (this.wipe.t === WIPE) this.wipe.fn(); if (this.wipe.t >= WIPE * 2) this.wipe = null; menuPress = []; this.tap = undefined; return; }
    if (this.scene !== 'fight') return this.menuTick();
    const [a, b] = this.fighters;
    // commands are read every tick so motion inputs survive hit pause
    a.cmd.update(a.pad, a.facing); b.cmd.update(b.pad, b.facing);
    const esc = menuPress.includes('Escape') || menuPress.includes('KeyP');
    if (this.paused) return this.pauseMenuTick(esc);
    menuPress = []; this.tap = undefined;
    if (esc && !this.koT) { this.paused = true; this.menuIdx = 0; this.showMoves = false; return; }
    for (const c of this.callouts) c.t++;
    this.callouts = this.callouts.filter(c => c.t < c.life);
    this.hype *= 0.985; if (this.flash > 0) this.flash--;
    if (this.pauseT > 0) { this.pauseT--; for (const e of this.explods) e.anim.step(); this.pauseOwner.anim.step(); return; }
    if (this.slow > 0) { this.slow--; if (this.slow % 2) return; }
    if (this.banner) { const bn = this.banner; bn.t++; if (bn.t >= bn.life) { this.banner = null; if (bn.next) bn.next(); } }
    // update fighters (attacker priority: whoever is attacking moves first)
    const order = b.moveType() === 'A' && a.moveType() !== 'A' ? [b, a] : [a, b];
    for (const f of order) f.update(f === a ? b : a, this);
    this.hitCheck(a, b); this.hitCheck(b, a);
    this.push(); this.bounds(); this.faceEachOther();
    for (const e of this.explods) { e.anim.step(); e.t++; if (e.follow && e.owner) { e.x = e.owner.x; e.facing = e.owner.facing; } }
    this.explods = this.explods.filter(e => e.life ? e.t < e.life : !e.anim.ended);
    if (this.shake > 0) this.shake--;
    for (const f of this.fighters) { f.lifeShown = f.lifeShown > f.life ? Math.max(f.life, f.lifeShown - (f.st >= 5000 || f.st === 150 || f.st === 152 ? 0 : 6)) : f.life; }
    if (this.fighting && ++this.timerSub >= 60) { this.timerSub = 0; this.timer--; if (this.timer <= 0) this.timeOver(); }
    if (this.koT) {
      this.koT++;
      const win = this.winner;
      if (this.koT === 120 && win && !win.ko) { win.set(181); win.ctrl = false; }
      if (this.koT === 250) this.endRound();
    }
  },
  pauseMenuTick(esc) {
    const p = this.pads[0], has = c => menuPress.includes(c);
    const up = p.pressed('up') || has('ArrowUp'), down = p.pressed('down') || has('ArrowDown');
    const ok = p.pressed('x') || p.pressed('a') || has('Enter') || has('Space');
    const tap = this.tap; this.tap = undefined; menuPress = [];
    if (this.showMoves) { if (ok || esc || tap !== undefined || p.pressed('y')) this.showMoves = false; return; }
    if (esc) { this.paused = false; return; }
    if (up) { this.menuIdx = (this.menuIdx + 3) % 4; audio.play('menu'); }
    if (down) { this.menuIdx = (this.menuIdx + 1) % 4; audio.play('menu'); }
    const pick = tap !== undefined ? tap : ok ? this.menuIdx : -1;
    if (pick === 0) this.paused = false;
    else if (pick === 1) this.showMoves = true;
    else if (pick === 2) { this.paused = false; this.go('fight', () => this.start(this.mode, this.vsIds[0], this.vsIds[1])); }
    else if (pick === 3) { this.paused = false; this.go('title', () => { this.titlePhase = 1; this.menuIdx = 0; }); }
  },
  timeOver() {
    this.fighting = false; const [a, b] = this.fighters;
    if (a.life === b.life) { this.setBanner('DRAW', 'big', 120); this.koT = 1; this.winner = null; return; }
    const win = a.life > b.life ? a : b, lose = win === a ? b : a;
    win.wins++; this.winner = win; this.koT = 1; this.setBanner('TIME UP', 'big', 100);
    lose.set(170); lose.ctrl = false;
  },
  endRound() {
    const champ = this.fighters.find(f => f.wins >= 2);
    if (champ) { this.go('result', () => { this.resultWinner = champ; this.menuIdx = 0; MENU_ANIMS.win = new Anim(champ.id, 181); }); return; }
    this.round++; this.newRound();
  },

  // ---------------------------------------------------------------- menus
  menuTick() {
    const p = this.pads[0], q = this.pads[1], has = c => menuPress.includes(c);
    const up = p.pressed('up') || has('ArrowUp'), down = p.pressed('down') || has('ArrowDown');
    const left = p.pressed('left') || has('ArrowLeft'), right = p.pressed('right') || has('ArrowRight');
    const ok = p.pressed('x') || p.pressed('a') || has('Enter') || has('Space') || has('NumpadEnter');
    const back = p.pressed('y') || p.pressed('b') || has('Escape') || has('Backspace');
    const any = menuPress.length > 0 || ok || ['s', 'u'].some(k => p.pressed(k));
    const tap = this.tap; this.tap = undefined; menuPress = [];
    const S = this.scene;
    if (S === 'title') {
      if (this.titlePhase === 0) { if (any || tap !== undefined) { this.titlePhase = 1; this.menuIdx = 0; audio.play('select'); } return; }
      if (up) { this.menuIdx = (this.menuIdx + 3) % 4; audio.play('menu'); }
      if (down) { this.menuIdx = (this.menuIdx + 1) % 4; audio.play('menu'); }
      if (back) { this.titlePhase = 0; return; }
      const pick = tap !== undefined ? tap : ok ? this.menuIdx : -1;
      if (pick < 0) return;
      audio.play('select');
      if (pick === 3) return this.go('moves');
      this.mode = ['cpu', 'versus', 'watch'][pick];
      this.go('select', () => { this.selIdx = [0, 1]; this.selDone = [false, this.mode !== 'versus']; });
    } else if (S === 'moves') {
      if (ok || back || tap !== undefined) this.go('title', () => { this.titlePhase = 1; });
    } else if (S === 'select') {
      if (back) return this.go('title', () => { this.titlePhase = 1; });
      if (this.mode !== 'versus') {
        if (left || right) { this.selIdx[0] ^= 1; audio.play('menu'); }
        if (this.mode === 'cpu' && (up || down)) { this.difficulty = Math.max(0, Math.min(2, this.difficulty + (down ? 1 : -1))); audio.play('menu'); }
        if (tap && tap.kind === 'char') { if (this.selIdx[0] === tap.i) this.toStage(); else { this.selIdx[0] = tap.i; audio.play('menu'); } }
        else if (tap && tap.kind === 'diff') { this.difficulty = tap.i; audio.play('menu'); }
        else if (tap && tap.kind === 'go') this.toStage();
        else if (ok) this.toStage();
      } else {
        const pl = p.pressed('left') || p.pressed('right'), pok = p.pressed('x') || p.pressed('a') || has('Enter');
        if (!this.selDone[0]) { if (pl) { this.selIdx[0] ^= 1; audio.play('menu'); } if (pok) { this.selDone[0] = true; audio.play('select'); } }
        const ql = q.pressed('left') || q.pressed('right'), qok = q.pressed('x') || q.pressed('a');
        if (!this.selDone[1]) { if (ql) { this.selIdx[1] ^= 1; audio.play('menu'); } if (qok) { this.selDone[1] = true; audio.play('select'); } }
        if (this.selDone[0] && this.selDone[1]) this.toStage();
      }
    } else if (S === 'stage') {
      const n = STAGES.length + 1;
      if (back) return this.go('select', () => { this.selDone = [false, this.mode !== 'versus']; });
      if (left) { this.stageSel = (this.stageSel + n - 1) % n; audio.play('menu'); }
      if (right) { this.stageSel = (this.stageSel + 1) % n; audio.play('menu'); }
      let pick = -1;
      if (tap !== undefined) { if (tap === this.stageSel) pick = tap; else { this.stageSel = tap; audio.play('menu'); } }
      else if (ok) pick = this.stageSel;
      if (pick >= 0) {
        const i = pick === n - 1 ? Math.floor(Math.random() * STAGES.length) : pick;
        audio.play('select');
        this.go('vs', () => { useStage(i); this.stageIdx = i; this.vsT = 0; });
      }
    } else if (S === 'vs') {
      this.vsT++;
      if (this.vsT > 150 || (this.vsT > 20 && (ok || tap !== undefined))) this.go('fight', () => this.start(this.mode, this.vsIds[0], this.vsIds[1]));
    } else if (S === 'result') {
      if (up) { this.menuIdx = (this.menuIdx + 2) % 3; audio.play('menu'); }
      if (down) { this.menuIdx = (this.menuIdx + 1) % 3; audio.play('menu'); }
      const pick = tap !== undefined ? tap : ok ? this.menuIdx : -1;
      if (pick === 0) this.go('vs', () => { this.vsT = 0; });
      else if (pick === 1) this.go('select', () => { this.selDone = [false, this.mode !== 'versus']; });
      else if (pick === 2) this.go('title', () => { this.titlePhase = 1; this.menuIdx = 0; });
    }
  },
  toStage() {
    const ids = ['monica', 'vendor'];
    const p1 = ids[this.selIdx[0]], p2 = this.mode === 'versus' ? ids[this.selIdx[1]] : ids[this.selIdx[0] ^ 1];
    this.vsIds = [p1, p2]; audio.play('select');
    this.go('stage', () => { if (this.stageSel === undefined) this.stageSel = 0; });
  },
};

// ------------------------------------------------------------------ drawing (modern arcade UI, 2x render)
const DISPLAY = '"Bungee", "Press Start 2P", Impact, sans-serif';
const UI = { ink: '#120A18', panel: '#1E1228', line: '#3B2A4A', text: '#FFF4E8', muted: '#B9A6C8', gold: '#FFD25A', red: '#E5484D' };
const INFO = {
  monica: { tag: 'CRYPTO TO NAIRA IN SECONDS', stats: [['POWER', 3], ['SPEED', 5], ['RANGE', 4], ['DEFENSE', 3]], quote: 'Sixty seconds. That is all it ever takes.' },
  vendor: { tag: 'CASH ONLY. NO CHANGE.', stats: [['POWER', 5], ['SPEED', 3], ['RANGE', 3], ['DEFENSE', 4]], quote: 'My rate, my rules. You just paid the hidden charges!' },
};
const clamp01 = t => Math.max(0, Math.min(1, t));
const easeOut = t => 1 - Math.pow(1 - clamp01(t), 3);
const backOut = t => { t = clamp01(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
let hits = []; // tap targets for the current screen: [x, y, w, h, value]
function text(str, x, y, size = 8, color = UI.text, align = 'left', shadow = UI.ink, font = FONT) {
  ctx.font = `${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = 'top';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, x + 1, y + 1); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function dtext(str, x, y, size, color, align = 'center', outline = UI.ink, scale = 1) {
  ctx.save(); ctx.translate(x, y); if (scale !== 1) ctx.scale(scale, scale);
  ctx.font = `${size}px ${DISPLAY}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = Math.max(2, size / 5); ctx.strokeText(str, 0, 0); ctx.fillStyle = outline; ctx.fillText(str, 1.5, 2); }
  ctx.fillStyle = color; ctx.fillText(str, 0, 0); ctx.restore();
}
function slantPath(x, y, w, h, k) { ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + w + k, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); }
function slant(x, y, w, h, k, color) { slantPath(x, y, w, h, k); ctx.fillStyle = color; ctx.fill(); }
function idle(id, x, y, facing, scale = 2, anim) {
  const a = anim || MENU_ANIMS[id]; const f = a.frame;
  drawSpr(a.owner, `${f[0]},${f[1]}`, x + f[5] * facing * scale, y + f[6] * scale, facing, scale);
}
function shade(alpha) { ctx.fillStyle = `rgba(12,6,20,${alpha})`; ctx.fillRect(0, 0, W, H); }

// ---- in-fight HUD
function drawBar(f, mirrored) {
  ctx.save(); if (mirrored) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  // portrait frame
  slant(6, 6, 56, 50, 6, UI.ink); slantPath(9, 9, 50, 44, 5); ctx.save(); ctx.clip();
  ctx.fillStyle = f.c.barDark; ctx.fillRect(0, 0, 70, 60);
  const s = spr(f.id, '9000,0'); ctx.drawImage(ART[f.id].img, s[0], s[1], 64, 64, 2, 2, 64, 64); ctx.restore();
  // life
  const x = 66, y = 12, w = 226, h = 14;
  slant(x - 3, y - 3, w + 6, h + 6, 9, UI.ink);
  slantPath(x, y, w, h, 7); ctx.save(); ctx.clip();
  ctx.fillStyle = '#3A1E2C'; ctx.fillRect(x, y, w + 10, h);
  const chip = Math.round((w + 8) * f.lifeShown / f.c.life), real = Math.round((w + 8) * f.life / f.c.life);
  ctx.fillStyle = UI.red; ctx.fillRect(x, y, chip, h);
  const low = f.life / f.c.life < 0.25;
  ctx.fillStyle = low && (game.t >> 3) % 2 ? '#FFB060' : f.c.bar; ctx.fillRect(x, y, real, h);
  ctx.fillStyle = f.c.accent; ctx.fillRect(x, y, real, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x, y + h - 3, real, 3);
  ctx.restore();
  // round pips
  for (let i = 0; i < 2; i++) { const px = x + w - 12 - i * 14, py = y + h + 8; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.PI / 4); ctx.fillStyle = UI.ink; ctx.fillRect(-5, -5, 10, 10); ctx.fillStyle = i < f.wins ? UI.gold : '#3A2840'; ctx.fillRect(-3.5, -3.5, 7, 7); ctx.restore(); }
  // super meter
  const mx = 14, my = H - 22, seg = 52;
  const lvl = Math.floor(f.power / 1000), part = (f.power % 1000) / 1000;
  slant(mx - 4, my - 4, seg * 3 + 34, 18, 5, UI.ink);
  for (let i = 0; i < 3; i++) {
    const sx = mx + 24 + i * (seg + 2);
    slant(sx, my, seg, 10, 4, '#2E2238');
    const fill = i < lvl ? 1 : i === lvl ? part : 0;
    if (fill > 0) { slantPath(sx, my, seg, 10, 4); ctx.save(); ctx.clip(); ctx.fillStyle = i < lvl ? (((game.t >> 2) + i) % 6 === 0 ? '#FFFFFF' : f.c.accent) : f.c.bar; ctx.fillRect(sx, my, (seg + 4) * fill, 10); ctx.restore(); }
  }
  ctx.restore();
  // text is drawn un-mirrored
  const R = mirrored;
  dtext(f.c.name, R ? W - 70 : 70, 36, 11, UI.text, R ? 'right' : 'left');
  dtext(String(lvl), R ? W - 26 : 26, H - 17, 14, lvl ? f.c.accent : UI.muted);
  if (lvl > 0 && (game.t >> 4) % 2) text('SUPER READY', R ? W - 14 : 14, H - 36, 8, UI.gold, R ? 'right' : 'left');
  if (f.buff > 0) text('FINAL PRICE  ATK x1.2', R ? W - 14 : 14, H - 48, 8, '#EE8C48', R ? 'right' : 'left');
}
function drawHUD() {
  const [a, b] = game.fighters;
  drawBar(a, false); drawBar(b, true);
  // timer badge
  slant(W / 2 - 25, 5, 50, 32, 0, UI.ink); slant(W / 2 - 22, 8, 44, 26, 0, '#2A1A34');
  ctx.fillStyle = UI.gold; ctx.fillRect(W / 2 - 22, 8, 44, 2);
  const tLow = game.timer <= 10 && game.fighting;
  dtext(String(Math.max(0, game.timer)).padStart(2, '0'), W / 2, 22, 18, tLow && (game.t >> 3) % 2 ? UI.red : UI.text, 'center', null);
  hits.push([W / 2 - 25, 5, 50, 32, 'pause']);
  // combo counters (shown on the attacker's side)
  for (const [def, side] of [[b, 0], [a, 1]]) {
    const lc = def.lastCombo; if (!lc || lc.n < 2) continue;
    const age = game.t - lc.t; if (age > 70) continue;
    const slide = easeOut(age / 8) * (age > 55 ? 1 - (age - 55) / 15 : 1);
    const x = side === 0 ? -80 + 96 * slide : W + 80 - 96 * slide, al = side === 0 ? 'left' : 'right';
    const pop = backOut(Math.min(1, (game.t - lc.t) / 6));
    dtext(String(lc.n), x, 96, 30, UI.gold, al, UI.ink, 0.6 + 0.4 * pop);
    dtext('HITS', side === 0 ? x + 6 + String(lc.n).length * 24 : x - 6 - String(lc.n).length * 24, 100, 12, UI.text, al);
    text(`${lc.dmg} DMG`, x, 116, 8, UI.muted, al);
  }
  // special-move callouts
  for (const c of game.callouts) {
    const inT = easeOut(c.t / 8), outT = c.t > c.life - 10 ? (c.t - (c.life - 10)) / 10 : 0;
    const k = inT * (1 - outT), wPlate = 12 + c.name.length * 10;
    const px = c.side === 0 ? -wPlate + (wPlate + 18) * k : W - (wPlate + 14) * k;
    slant(px - 4, 52, wPlate, 22, 6, UI.ink);
    ctx.fillStyle = c.color; ctx.fillRect(c.side === 0 ? px - 4 : px + wPlate - 8, 52, 4, 22);
    dtext(c.name, px + wPlate / 2, 63, 12, c.color, 'center', null);
  }
}
function drawBanner() {
  const bn = game.banner; if (!bn) return;
  const t = bn.t, L = bn.life;
  if (bn.kind === 'round') {
    const bar = 30 * easeOut(t / 8) * (t > L - 8 ? (L - t) / 8 : 1);
    ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar);
    const x = W / 2 + (1 - easeOut(t / 12)) * 420 - (t > L - 10 ? easeOut((t - (L - 10)) / 10) * 420 : 0);
    slant(x - 150, 150, 300, 44, 14, 'rgba(18,10,24,0.85)');
    dtext(bn.text, x + 7, 173, 30, bn.text.startsWith('FINAL') ? UI.gold : UI.text);
  } else if (bn.kind === 'fight') {
    const s = 1.9 - 0.9 * backOut(t / 10), a = t > L - 10 ? (L - t) / 10 : 1;
    ctx.globalAlpha = clamp01(a); dtext('FIGHT!', W / 2, 172, 52, UI.gold, 'center', UI.ink, s); ctx.globalAlpha = 1;
  } else {
    const s = 1.6 - 0.6 * backOut(t / 10);
    const big = bn.text === 'K.O.';
    dtext(bn.text, W / 2, 168, big ? 72 : 44, big ? UI.red : UI.gold, 'center', big ? '#FFFFFF' : UI.ink, s);
  }
}
function drawCutIn() {
  const f = game.pauseOwner, p = 1 - game.pauseT / 40, right = f.side === 1;
  shade(0.6);
  const k = easeOut(p / 0.25), out = p > 0.85 ? easeOut((p - 0.85) / 0.15) : 0;
  ctx.save();
  slantPath(-40, 112, W + 80, 96, 30); ctx.clip();
  ctx.fillStyle = f.c.barDark; ctx.fillRect(0, 100, W, 120);
  ctx.fillStyle = f.c.bar; for (let i = -2; i < 14; i++) { const x = ((i * 60 + game.t * 6) % (W + 120)) - 60; slant(x, 112, 18, 96, 30, f.c.bar); }
  const s = spr(f.id, '9000,1');
  const px = right ? W - 230 + (1 - k) * 260 + out * 260 : -6 - (1 - k) * 260 - out * 260;
  ctx.drawImage(ART[f.id].img, s[0], s[1] + 84, s[2], 120, Math.round(px), 100, s[2], 120);
  ctx.restore();
  ctx.fillStyle = UI.ink; slant(-40, 108, W + 80, 4, 30, UI.ink); slant(-40, 208, W + 80, 4, 30, UI.ink);
  const tx = right ? 40 + (1 - k) * -300 : W - 40 + (1 - k) * 300;
  text('SUPER', tx, 132, 8, UI.text, right ? 'left' : 'right');
  dtext(f.c.supName, tx, 162, 26, f.c.accent, right ? 'left' : 'right');
}
function drawFight() {
  const shakeX = game.shake ? ((game.t % 2) ? 2 : -2) : 0, shakeY = game.shake > 6 ? ((game.t % 3) - 1) : 0;
  const off = Math.round(game.camX - W / 2) - shakeX;
  ctx.save(); ctx.translate(0, shakeY);
  drawStage(game.camX - shakeX);
  for (const f of game.fighters) {
    const sx = Math.round(f.x - off), w = 30 - Math.min(16, Math.round(-f.y / 10));
    ctx.fillStyle = stageCur.shadow; ctx.fillRect(sx - w, FLOOR - 2, w * 2, 4); ctx.fillRect(sx - w + 5, FLOOR - 3, w * 2 - 10, 6);
  }
  const drawEx = back => { for (const e of game.explods) if (e.back === back) { const fr = e.anim.frame; drawSpr(e.id, `${fr[0]},${fr[1]}`, e.x - off, FLOOR + e.y, e.facing, e.scale || 1); } };
  drawEx(true);
  const [a, b] = game.fighters;
  const top = (b.moveType() === 'A' || b.st === 810) && a.moveType() !== 'A' ? b : a;
  for (const f of top === a ? [b, a] : [a, b]) f.draw(off);
  drawEx(false);
  ctx.restore();
  if (game.pauseT > 0) { drawCutIn(); game.pauseOwner.draw(off); drawEx(false); }
  hits = [];
  drawHUD();
  drawBanner();
  if (game.koT > 130 && game.winner) {
    const k = easeOut((game.koT - 130) / 12);
    slant(W / 2 - 170 + (1 - k) * -400, 200, 340, 40, 12, 'rgba(18,10,24,0.85)');
    dtext(`${game.winner.c.name} WINS`, W / 2 + 6 + (1 - k) * -400, 221, 24, game.winner.c.accent);
  }
  if (game.flash > 0) { ctx.fillStyle = `rgba(255,248,232,${game.flash / 10})`; ctx.fillRect(0, 0, W, H); }
  if (game.paused) drawPause();
}
function menuList(items, x, y, gap, sel, w = 210) {
  items.forEach((s, i) => {
    const yy = y + i * gap, on = i === sel;
    slant(x - w / 2, yy - 10, w, 20, 8, on ? UI.gold : 'rgba(18,10,24,0.78)');
    if (on) { ctx.fillStyle = UI.ink; ctx.fillRect(x - w / 2 - 2, yy - 10, 4, 20); }
    dtext(s, x + 4, yy, 11, on ? UI.ink : UI.text, 'center', null);
    hits.push([x - w / 2, yy - 10, w + 8, 20, i]);
  });
}
function drawPause() {
  shade(0.72);
  if (game.showMoves) { drawMoveList(true); return; }
  dtext('PAUSED', W / 2, 96, 30, UI.text);
  menuList(['RESUME', 'MOVE LIST', 'RESTART MATCH', 'MAIN MENU'], W / 2, 148, 28, game.menuIdx);
  text('ESC TO RESUME', W / 2, 270, 8, UI.muted, 'center');
}

// ---- menus
function backdrop(dim = 0.45) {
  const camX = STAGE_W / 2 + Math.sin(game.t / 260) * 160;
  stageCur.draw(ctx, camX, game.t, 0.15);
  shade(dim);
}
function drawLogo(y, scale = 1) {
  const bob = Math.round(Math.sin(game.t / 40) * 2);
  dtext('MONICA', W / 2, y + bob, 40 * scale, '#83D927');
  slant(W / 2 - 26, y + 24 + bob, 52, 22, 6, UI.gold);
  dtext('VS', W / 2 + 3, y + 35 + bob, 14, UI.ink, 'center', null);
  dtext('THE VENDOR', W / 2, y + 66 + bob, 30 * scale, '#EE8C48');
}
function drawTitle() {
  backdrop(0.35);
  ctx.fillStyle = 'rgba(12,6,20,0.55)'; ctx.fillRect(0, H - 70, W, 70);
  idle('monica', 120, 352, 1); idle('vendor', 520, 352, -1);
  drawLogo(60);
  hits = [];
  if (game.titlePhase === 0) {
    if ((game.t >> 5) % 2 === 0) dtext(IS_TOUCH ? 'TAP TO START' : 'PRESS ENTER', W / 2, 232, 14, UI.text);
    hits.push([0, 0, W, H, 0]);
  } else menuList(['1 PLAYER VS CPU', '2 PLAYERS', 'WATCH CPU VS CPU', 'MOVE LIST'], W / 2, 190, 26, game.menuIdx);
  text('ORIGINAL PIXEL ART  ·  LAGOS 2026', W / 2, H - 14, 8, UI.muted, 'center', null);
}
const MOVES = {
  monica: [['INSTANT PAYOUT', 'SP  or  QCF + P'], ['ZERO-FEE KICK', 'DOWN+SP  or  QCF + K'], ['60S TO CASH  (SUPER)', 'SUPER  or  QCFx2 + LP+HP'], ['KYC CHECK  (THROW)', 'FWD + HP up close'], ['FAST TRANSFER', 'FWD FWD  (dash)']],
  vendor: [['PARALLEL RATE RUSH', 'SP  or  QCF + P'], ['PRICE CRASH', 'DOWN+SP  or  QCF + K'], ['HIDDEN CHARGES', 'BACK+SP  or  [BACK] FWD + LP'], ['THE FINAL PRICE', 'DOWN+SUPER  or  D D + LP+HP'], ['MARKET OVERLOAD  (SUPER)', 'SUPER  or  QCFx2 + LK+HK'], ['FEED ME YOUR FEES  (THROW)', 'FWD + HP up close']],
};
const BASICS = {
  monica: ['LP SATOSHI JAB', 'HP BULL RUN', 'LK USDT SNAP', 'HK LIVE RATE KICK', 'DOWN LOW FEE SWEEP', 'AIR TO THE MOON'],
  vendor: ['LP HAGGLE JAB', 'HP MARKUP HAYMAKER', 'LK SHIN TAX', 'HK STALL KICK', 'DOWN BODY BARGAIN', 'AIR HAMMER PRICE'],
};
function drawMoveList(inPause) {
  if (!inPause) backdrop(0.75);
  dtext('MOVE LIST', W / 2, 26, 22, UI.gold);
  ['monica', 'vendor'].forEach((id, c) => {
    const x = 24 + c * 312;
    slant(x - 6, 46, 290, 26, 8, CHAR[id].barDark);
    dtext(CHAR[id].name, x + 6, 59, 13, CHAR[id].accent, 'left', null);
    MOVES[id].forEach(([n, i], r) => { text(n, x, 80 + r * 25, 8, UI.text, 'left', null); text(i, x, 91 + r * 25, 8, UI.muted, 'left', null); });
    BASICS[id].forEach((b, r) => { const [btn, ...nm] = b.split(' '); const bx = x + (r % 2) * 154, by = 236 + Math.floor(r / 2) * 12; text(btn, bx, by, 8, CHAR[id].accent, 'left', null); text(nm.join(' '), bx + (btn.length + 1) * 8, by, 8, UI.text, 'left', null); });
  });
  slant(18, 290, W - 36, 44, 8, 'rgba(18,10,24,0.85)');
  text('MOVE  WASD / ARROWS     PUNCH  U I     KICK  J K     SPECIAL  O     SUPER  L', W / 2, 298, 8, UI.text, 'center', null);
  text('BLOCK: hold back  ·  COMBOS: light > heavy > special > super  ·  PAUSE: Esc', W / 2, 314, 8, UI.muted, 'center', null);
  hits = [[0, 0, W, H, 0]];
}
function drawSelect() {
  const ids = ['monica', 'vendor'];
  const p1 = ids[game.selIdx[0]], p2 = game.mode === 'versus' ? ids[game.selIdx[1]] : ids[game.selIdx[0] ^ 1];
  ctx.fillStyle = CHAR[p1].barDark; ctx.fillRect(0, 0, W, H);
  ctx.save(); slantPath(W / 2 - 40, -10, W, H + 20, 80); ctx.clip(); ctx.fillStyle = CHAR[p2].barDark; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.fillStyle = 'rgba(12,6,20,0.35)'; for (let i = -2; i < 22; i++) slant(i * 40 - (game.t % 40), 0, 14, H, 60, 'rgba(12,6,20,0.25)');
  shade(0.25);
  idle(p1, 206, 350, 1); idle(p2, 434, 350, -1);
  dtext('CHOOSE YOUR FIGHTER', W / 2, 20, 16, UI.text);
  hits = [];
  // fighter tiles
  ids.forEach((id, i) => {
    const x = W / 2 - 58 + i * 64, y = 36, s = spr(id, '9000,0');
    const a1 = game.selIdx[0] === i, a2 = game.mode === 'versus' && game.selIdx[1] === i;
    ctx.fillStyle = a1 ? UI.gold : a2 ? '#7FC8FF' : UI.ink; ctx.fillRect(x - 3, y - 3, 58, 58);
    ctx.drawImage(ART[id].img, s[0], s[1], 64, 64, x, y, 52, 52);
    if (a1) text('P1', x + 1, y + 1, 8, UI.ink, 'left', null);
    if (a2) text(game.mode === 'versus' ? 'P2' : '', x + 36, y + 44, 8, UI.ink, 'left', null);
    hits.push([x - 3, y - 3, 58, 58, { kind: 'char', i }]);
  });
  // info cards
  for (const [id, side] of [[p1, 0], [p2, 1]]) {
    const R = side === 1, x = R ? W - 16 : 16, al = R ? 'right' : 'left';
    text(side === 0 ? 'PLAYER 1' : game.mode === 'versus' ? 'PLAYER 2' : 'CPU', x, 46, 8, UI.muted, al, null);
    dtext(CHAR[id].name, x, 70, 18, CHAR[id].accent, al);
    text(INFO[id].tag, x, 86, 8, UI.text, al);
    INFO[id].stats.forEach(([n, v], r) => {
      const y = 108 + r * 16; text(n, R ? x - 62 : x, y, 8, UI.muted, al, null);
      for (let k = 0; k < 5; k++) { ctx.fillStyle = k < v ? CHAR[id].accent : 'rgba(18,10,24,0.6)'; ctx.fillRect(R ? x - 53 + k * 11 : x + 62 + k * 11, y, 9, 8); }
    });
    text('SPECIALS', x, 180, 8, UI.muted, al, null);
    MOVES[id].slice(0, 3).forEach(([n], r) => text(n, x, 194 + r * 13, 8, UI.text, al, null));
  }
  if (game.mode === 'cpu') {
    const names = ['EASY', 'NORMAL', 'HARD'];
    names.forEach((n, i) => { const x = W / 2 - 66 + i * 46, on = game.difficulty === i; slant(x - 2, H - 58, 42, 16, 4, on ? UI.gold : 'rgba(18,10,24,0.85)'); text(n, x + 20, H - 54, 8, on ? UI.ink : UI.text, 'center', null); hits.push([x - 2, H - 58, 44, 16, { kind: 'diff', i }]); });
    text('CPU LEVEL  (UP / DOWN)', W / 2, H - 72, 8, UI.text, 'center');
  }
  if (game.mode === 'versus') {
    text(game.selDone[0] ? 'P1 READY' : 'P1: A/D, then U', W / 2 - 80, H - 16, 8, game.selDone[0] ? UI.gold : UI.text, 'center');
    text(game.selDone[1] ? 'P2 READY' : 'P2: ARROWS, then NUM4', W / 2 + 80, H - 16, 8, game.selDone[1] ? UI.gold : UI.text, 'center');
  } else {
    slant(W / 2 - 60, H - 30, 120, 22, 6, UI.gold); dtext('FIGHT', W / 2 + 3, H - 19, 12, UI.ink, 'center', null);
    hits.push([W / 2 - 60, H - 30, 126, 22, { kind: 'go' }]);
  }
}
function drawStageSelect() {
  const n = STAGES.length, sel = game.stageSel;
  const show = sel < n ? STAGES[sel] : STAGES[(game.t >> 4) % n];
  show.draw(ctx, STAGE_W / 2 + Math.sin(game.t / 200) * 160, game.t, 0.2);
  ctx.fillStyle = 'rgba(12,6,20,0.5)'; ctx.fillRect(0, 0, W, 40); ctx.fillRect(0, H - 116, W, 116);
  dtext('SELECT STAGE', W / 2, 21, 16, UI.text);
  dtext(sel < n ? show.name : 'RANDOM', 24, H - 100, 18, UI.gold, 'left');
  text(sel < n ? show.place : 'Let fate pick the ground', 24, H - 84, 8, UI.text, 'left');
  hits = [];
  for (let i = 0; i <= n; i++) {
    const x = 24 + i * 152, y = H - 66, w = 140, h = 52, on = i === sel;
    ctx.fillStyle = on ? UI.gold : UI.ink; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    if (i < n) ctx.drawImage(THUMBS[i], x, y, w, h);
    else { ctx.fillStyle = '#2A1A34'; ctx.fillRect(x, y, w, h); dtext('?', x + w / 2, y + h / 2, 26, UI.gold); }
    hits.push([x - 3, y - 3, w + 6, h + 6, i]);
  }
}
function drawVS() {
  const [a, b] = game.vsIds, t = game.vsT, k = easeOut(t / 14);
  ctx.fillStyle = CHAR[a].barDark; ctx.fillRect(0, 0, W, H);
  ctx.save(); slantPath(W / 2 - 30, -10, W, H + 20, 60); ctx.clip(); ctx.fillStyle = CHAR[b].barDark; ctx.fillRect(0, 0, W, H); ctx.restore();
  for (let i = -2; i < 22; i++) slant(i * 40 - (t * 2 % 40), 0, 14, H, 60, 'rgba(12,6,20,0.25)');
  drawSpr(a, '9000,1', -230 + 254 * k, 46);
  ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); drawSpr(b, '9000,1', -230 + 254 * k, 46); ctx.restore();
  dtext('VS', W / 2, 168, 60, UI.gold, 'center', UI.ink, 0.6 + 0.4 * backOut((t - 8) / 10));
  dtext(CHAR[a].name, 132, 330, 16, CHAR[a].accent); dtext(CHAR[b].name, W - 132, 330, 16, CHAR[b].accent);
  if (stageCur) text(stageCur.name, W / 2, 252, 8, UI.text, 'center');
  hits = [[0, 0, W, H, 0]];
}
function drawResult() {
  const w = game.resultWinner;
  backdrop(0.55);
  idle(w.id, 170, 350, 1, 2, MENU_ANIMS.win);
  text('WINNER', 370, 70, 8, UI.muted, 'left', null);
  dtext(w.c.name, 368, 96, 26, w.c.accent, 'left');
  const words = `"${INFO[w.id].quote}"`.split(' '); let line = '', ly = 120;
  for (const wd of words) { if ((line + wd).length > 30) { text(line.trim(), 370, ly, 8, UI.text, 'left', null); line = ''; ly += 13; } line += wd + ' '; }
  text(line.trim(), 370, ly, 8, UI.text, 'left', null);
  hits = [];
  menuList(['REMATCH', 'CHANGE FIGHTERS', 'MAIN MENU'], 470, 180, 28, game.menuIdx, 200);
}
function drawWipe() {
  if (!game.wipe) return;
  const t = game.wipe.t, p = t < WIPE ? easeOut(t / WIPE) : 1 - easeOut((t - WIPE) / WIPE);
  const w = (W + 160) * p;
  slant(t < WIPE ? -80 : W + 80 - w, 0, w, H, 80, UI.ink);
}
function render() {
  ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false;
  if (game.scene === 'loading') { ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H); dtext('LOADING', W / 2, H / 2, 16, UI.text); return; }
  if (game.scene === 'title') drawTitle();
  else if (game.scene === 'moves') drawMoveList(false);
  else if (game.scene === 'select') drawSelect();
  else if (game.scene === 'stage') drawStageSelect();
  else if (game.scene === 'vs') drawVS();
  else if (game.scene === 'result') drawResult();
  else drawFight();
  drawWipe();
}

// ------------------------------------------------------------------ touch: tap menus; tap the timer to pause
function canvasPoint(ev) { const r = canvas.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; }
canvas.addEventListener('pointerdown', ev => {
  audio.unlock();
  const [x, y] = canvasPoint(ev);
  const h = hits.slice().reverse().find(([bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
  if (!h) return;
  if (h[4] === 'pause') { if (game.scene === 'fight' && !game.paused) menuPress.push('Escape'); return; }
  if (game.scene === 'fight' && !game.paused) return;
  game.tap = h[4];
});

function setupTouchPad() {
  const pad = document.getElementById('touchpad');
  if (!IS_TOUCH) return;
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
  try { await Promise.race([document.fonts.load(`20px ${DISPLAY}`), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  await loadAssets(); buildStages(); useStage(0);
  MENU_ANIMS.monica = new Anim('monica', 0); MENU_ANIMS.vendor = new Anim('vendor', 0); MENU_ANIMS.win = new Anim('monica', 181);
  game.scene = 'title';
  window.__game = game;
}
boot().catch(err => { game.scene = 'loading'; console.error(err); document.getElementById('err').textContent = 'Could not load the game files: ' + err.message; });
})();
