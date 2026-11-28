// Pop-up paper stages for Monica vs The Vendor (papercraft edition).
// Each stage is a pop-up book spread: a printed back page, a printed floor seen at a slight angle, and rows of
// printed cards (lib/paperkit-2d.js, MIT) standing at several depths that fold up on their hinges with a springy
// overshoot when a round starts. Soft shadows take the stage's own tint; far rows and the near foreground carry a
// little tilt-shift blur. Logical screen 640x360, world 1000 wide; layers scroll with parallax.
import * as P2 from './lib/paperkit-2d.js';

const W = 640, H = 360, SW = 1000, HORIZON = 272;
let SHEET = null;
const rnd = (s) => P2.rng(s);

// ---------------------------------------------------------------- printing helpers
function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function blurred(src, px) {
  if (!px) return src;
  const pad = Math.ceil(px * 3), c = canvasOf(src.width + pad * 2, src.height + pad * 2), g = c.getContext('2d');
  g.filter = `blur(${px}px)`; g.drawImage(src, pad, pad); c.pad = pad; return c;
}
function silhouette(src, color, px) {
  const s = canvasOf(src.width, src.height), g = s.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, s.width, s.height);
  return blurred(s, px);
}
function piece(pts, paint, { ppu = 2.6, seed = 1, blur = 0, shadow = '#1a1410', rim = true } = {}) {
  const pr = P2.printCard(pts, { pxPerUnit: ppu, sheet: SHEET, seed, tooth: 0.35, paint: (P) => { paint(P); if (rim) P.rim(); } });
  const img = blurred(pr.canvas, blur * ppu / 2.6);
  return { img, pad: img.pad || 0, ppu: pr.pxPerUnit, box: pr.box, shadow: silhouette(pr.canvas, shadow, 2.2 + blur) };
}
const L = (P, sh, col, o) => P.layer(sh, col, o || {});
const rect = (x, y, w, h) => (g) => g.fillRect(x, y, w, h);

// ---------------------------------------------------------------- cards on a stage
// card: { pc (printed piece), x (layer units), y (screen base line), s (scale), f (parallax), riseAt, p, v, sway, ph, bob }
function makeStage(def) {
  const st = {
    ...def, cards: [], built: false, t: 0,
    add(pc, x, y, s, f, o = {}) { const c = { pc, x, y, s, f, p: 1, v: 0, riseAt: 0, sway: 0, ph: 0, bob: 0, hop: 0, ...o }; this.cards.push(c); return c; },
    build() {
      if (this.built) return;
      if (!SHEET) SHEET = P2.paperSheet({ size: 256, color: '#f3ead9', seed: 11 });
      def.make.call(this);
      this.cards.sort((a, b) => a.y - b.y);              // far (higher on screen) first
      this.built = true;
    },
    fold(now) {                                           // everything lies flat, then rises far to near
      const n = this.cards.length;
      this.cards.forEach((c, i) => { c.p = 0; c.v = 0; c.riseAt = now + 4 + Math.round(i / n * 38); });
      this.foldAt = now;
    },
    update(now) {
      let rising = 0;
      for (const c of this.cards) {
        if (now < c.riseAt) continue;
        c.v += (1 - c.p) * 0.16; c.v *= 0.74; c.p += c.v;   // fast rise, ~10 % overshoot, settles in under a second
        if (c.riseAt === now) rising++;
      }
      return rising;
    },
    draw(ctx, camX, t, hype = 0) {
      this.t = t;
      const off = camX - W / 2;
      // back page
      const bp = this.back, bx = -Math.round(off * 0.12);
      ctx.drawImage(bp, bx - (bp.pad || 0), -(bp.pad || 0));
      if (this.backLife) this.backLife(ctx, off, t, hype);
      // floor in depth strips (nearer strips scroll faster)
      const gr = this.ground, N = 22, gh = H - HORIZON;
      for (let i = 0; i < N; i++) {
        const y0 = HORIZON + i * gh / N, f = 0.72 + 0.4 * i / N;
        ctx.drawImage(gr, Math.max(0, off * f + 40), i * gr.height / N, W, gr.height / N + 1, 0, y0, W, gh / N + 1);
      }
      // cards, far to near (fighters are drawn by the game between row y < 320 and the foreground)
      this.drawRows(ctx, off, t, hype, (c) => c.y < 330);
    },
    drawFront(ctx, camX, t, hype = 0) { this.drawRows(ctx, camX - W / 2, t, hype, (c) => c.y >= 330); if (this.frontLife) this.frontLife(ctx, camX - W / 2, t, hype); },
    drawRows(ctx, off, t, hype, which) {
      const parent = ctx.getTransform();
      for (const c of this.cards) {
        if (!which(c) || c.p <= 0.01) continue;
        const pc = c.pc, sx = c.x - off * c.f, k = c.s / pc.ppu;
        const w = pc.img.width * k;
        if (sx + w < -40 || sx - w > W + 40) continue;
        const lift = c.hop ? Math.max(0, Math.sin(t * c.hop + c.ph)) * (2 + hype * 6) : 0;
        const sway = c.sway ? Math.sin(t * 0.05 + c.ph) * c.sway * Math.PI / 180 : 0;
        const fold = Math.max(0, c.p);
        // shadow on the page behind: offset away from the key light (upper left)
        ctx.setTransform(parent.multiply(new DOMMatrix([k, 0, 0, k * fold, sx + 5 * c.s, c.y - lift * 0.3 + 1])));
        ctx.globalAlpha = 0.32 * Math.min(1, fold);
        const shp = (pc.shadow.pad || 0);
        ctx.drawImage(pc.shadow, pc.box.x0 * pc.ppu - shp - pc.pad, -pc.box.y1 * pc.ppu - shp - pc.pad);
        ctx.globalAlpha = 1;
        // the card, scaled toward its hinge by the fold (a rotation about the base seen from the front)
        const cs = Math.cos(sway), sn = Math.sin(sway);
        ctx.setTransform(parent.multiply(new DOMMatrix([k * cs, k * sn * fold, -k * sn, k * cs * fold, sx, c.y - lift])));
        ctx.drawImage(pc.img, pc.box.x0 * pc.ppu - pc.pad, -pc.box.y1 * pc.ppu - pc.pad);
        if (c.glow) { ctx.setTransform(parent); c.glow(ctx, sx, c.y - lift, c.s * fold, t); }
      }
      ctx.setTransform(parent);
    },
  };
  return st;
}
// a printed sheet the size of a page region (back page or floor), drawn once
function sheet(w, h, paint, { seed = 1, blur = 0 } = {}) {
  const pts = [[0, 0], [w, 0], [w, h], [0, h]];
  const pr = P2.printCard(pts, { pxPerUnit: 1, sheet: SHEET, seed, tooth: 0.3, paint });
  return blurred(pr.canvas, blur);
}

// ---------------------------------------------------------------- reusable piece designs
function building(r, w, h, wall, win, { roof = 'flat', lit = 0.4, seed = 1, blur = 0, shadow } = {}) {
  const top = roof === 'gable' ? [[w, h * 0.86], [w / 2, h], [0, h * 0.86]] : roof === 'step' ? [[w, h * 0.9], [w * 0.7, h * 0.9], [w * 0.7, h], [w * 0.25, h], [w * 0.25, h * 0.92], [0, h * 0.92]] : [[w, h], [0, h]];
  const pts = [[0, 0], [w, 0], ...top];
  return piece(pts.map(([x, y]) => [x - w / 2, y]), (P) => {
    P.fill(wall); P.innerShade('#2b1a0e', { alpha: 0.35 });
    L(P, (g) => { for (let y = 8; y < h * 0.84; y += 11) for (let x = 5; x < w - 6; x += 9) { g.fillStyle = r() < lit ? win : P2.shade(wall, -0.35); g.fillRect(x - w / 2, y, 5, 6); } }, win, { shadow: 0.6, rim: 0 });
    L(P, (g) => { for (let y = 20; y < h * 0.84; y += 33) g.fillRect(-w / 2, y, w, 2); }, P2.shade(wall, 0.18), { shadow: 0.5 });
  }, { seed, blur, shadow });
}
function person(r, h, shirt, skin, { seed = 1, blur = 0, shadow, dark = null } = {}) {
  const pts = P2.roughen([[-6, 0], [6, 0], [7, h * 0.62], [4, h * 0.72], [3.5, h * 0.78], [5, h * 0.9], [3, h], [-3, h], [-5, h * 0.9], [-3.5, h * 0.78], [-4, h * 0.72], [-7, h * 0.62]], r, { amp: 0.3, period: 8 });
  return piece(pts, (P) => {
    P.fill(dark || shirt);
    L(P, (g) => { g.beginPath(); g.ellipse(0, h * 0.89, 4.2, 5, 0, 0, 7); g.fill(); }, dark ? P2.shade(dark, 0.08) : skin, { shadow: 0.5 });
    if (!dark) L(P, rect(-7, h * 0.3, 14, 3), P2.shade(shirt, 0.3), { shadow: 0.4 });
    else L(P, rect(-6, h * 0.42, 12, h * 0.18), shirt, { shadow: 0.4 });
  }, { seed, blur, shadow });
}
function crate(w, h, col, { seed = 1, blur = 0, shadow } = {}) {
  return piece([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], (P) => {
    P.fill(col); P.innerShade('#2b1a0e', { alpha: 0.35 });
    L(P, (g) => { for (let y = 3; y < h; y += 7) g.fillRect(-w / 2, y, w, 2); }, P2.shade(col, 0.2), { shadow: 0.6 });
    L(P, (g) => { g.fillRect(-w / 2 + 2, 0, 3, h); g.fillRect(w / 2 - 5, 0, 3, h); }, P2.shade(col, -0.25), { shadow: 0.6 });
  }, { seed, blur, shadow });
}
function basket(w, h, col, fruit, { seed = 1, blur = 0, shadow } = {}) {
  return piece([[-w / 2 + 3, 0], [w / 2 - 3, 0], [w / 2, h * 0.7], [w / 2 - 2, h], [-w / 2 + 2, h], [-w / 2, h * 0.7]], (P) => {
    P.fill(col);
    P.marks('hatch', { color: P2.shade(col, -0.4), alpha: 0.5, size: 0.12, width: 1.2 });
    L(P, (g) => { for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-w / 2 + 6 + i * (w - 12) / 5, h * 0.92, w / 9, 0, 7); g.fill(); } }, fruit, { shadow: 0.7 });
  }, { seed, blur, shadow });
}
function plant(r, h, leaf, pot, { seed = 1, blur = 0, shadow } = {}) {
  const pts = [[-7, 0], [7, 0], [8, 12], [16, 22], [10, h * 0.6], [14, h * 0.85], [3, h], [-4, h * 0.9], [-14, h * 0.75], [-10, h * 0.5], [-16, 20], [-8, 12]];
  return piece(P2.roughen(pts, r, { amp: 0.6, period: 9 }), (P) => {
    P.fill(leaf);
    L(P, (g) => { for (let i = 0; i < 18; i++) P2.fillLeaf(g, (r() - 0.5) * 18, 16 + r() * (h - 22), 7 + r() * 5, (r() - 0.5) * 2.6 + Math.PI / 2, 0.3); }, P2.shade(leaf, 0.22), { shadow: 0.7 });
    L(P, rect(-8, 0, 16, 12), pot, { rim: 0.5 });
  }, { seed, blur, shadow });
}

// ---------------------------------------------------------------- 1. Balogun night market
const market = makeStage({
  id: 'market', name: 'NIGHT MARKET', place: 'Balogun, Lagos Island', shadow: '#11151c',
  music: { bpm: 104, bars: [
    { chord: [57, 60, 64], bass: [[0, 45], [1.5, 45], [2, 52], [3, 45]], melody: [[0, 72], [0.75, 76], [1.5, 74], [2.5, 72], [3, 69]] },
    { chord: [55, 59, 62], bass: [[0, 43], [1.5, 43], [2, 50], [3, 43]], melody: [[0, 71], [1, 74], [1.5, 76], [2.5, 74]] },
    { chord: [53, 57, 60], bass: [[0, 41], [1.5, 41], [2, 48], [3, 41]], melody: [[0, 69], [0.75, 72], [1.5, 76], [2.5, 77], [3, 76]] },
    { chord: [52, 56, 59, 64], bass: [[0, 40], [1.5, 40], [2, 47], [3, 40]], melody: [[0, 76], [1, 74], [2, 71], [3, 68]] }] },
  make() {
    const r = rnd(5), sh = this.shadow;
    this.back = sheet(W * 1.3, HORIZON, (P) => {
      P.fill('#1b2433');
      L(P, rect(0, 0, W * 1.3, 120), '#202b3c', { shadow: 0, lip: 0, shade: 0 });
      L(P, (g) => { for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(r() * W * 1.3, 130 + r() * 140, 0.8 + r() * 0.9, 0, 7); g.fill(); } }, '#e9dfc4', { shadow: 0, lip: 0.5, shade: 0 });
      L(P, (g) => { g.beginPath(); g.arc(560, 228, 22, 0, 7); g.fill(); }, '#eadfc2', { rim: 0.6 });
      L(P, (g) => { g.beginPath(); g.arc(567, 233, 6, 0, 7); g.arc(552, 220, 4, 0, 7); g.fill(); }, '#d8c9a4', { shadow: 0.4 });
      L(P, (g) => { for (let x = 0; x < W * 1.3; x += 22) { const h = 40 + r() * 70; g.fillRect(x, 0, 20, h); } }, '#151c28', { shadow: 0.8 });
    }, { seed: 3, blur: 1.2 });
    // far row: buildings with lit windows, cut by the top of the frame on the left
    for (let x = 0, i = 0; x < W + (SW - W) * 0.35 + 60; i++) { const w = 44 + r() * 40, h = 90 + r() * 110;
      this.add(building(r, w, h, ['#2a3446', '#303a4c', '#262e3e'][i % 3], '#f0bd5c', { roof: ['flat', 'step', 'gable'][i % 3], seed: 10 + i, blur: 1.4, shadow: sh }), x + w / 2, HORIZON - 26, 0.9, 0.35); x += w + 4; }
    // stalls row
    const awn = [['#8e3b2e', '#e2cfa2'], ['#2f5e5a', '#e2cfa2'], ['#7a5a2a', '#ecc66a'], ['#a24a3a', '#efe0bd']];
    const stall = (seed, [a, b]) => piece([[-50, 0], [50, 0], [50, 46], [56, 50], [56, 62], [-56, 62], [-56, 50], [-50, 46]], (P) => {
      P.fill('#3a3027'); P.innerShade('#000', { alpha: 0.4 });
      L(P, (g) => { for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(-56 + i * 8, 50, 8, 12); } }, a, { rim: 0.5 });
      L(P, (g) => { for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.arc(-52 + i * 8, 50, 4, Math.PI, 0); g.fill(); } }, a, { shadow: 0.6 });
      const goods = ['#c9a25a', '#b04a3c', '#86923e', '#e0913f', '#a3709a', '#d9c7a0'];
      L(P, (g) => { for (let i = 0; i < 10; i++) { g.fillStyle = goods[(i * 7 + seed) % 6]; g.beginPath(); g.arc(-44 + i * 9.6, 22, 4, 0, 7); g.fill(); g.beginPath(); g.arc(-44 + i * 9.6 + 3, 27, 3.4, 0, 7); g.fill(); } }, '#c9a25a', { shadow: 0.7 });
      L(P, rect(-50, 0, 100, 18), '#5a4434', { rim: 0.6 }); L(P, (g) => { for (let x = -46; x < 50; x += 12) g.fillRect(x, 2, 1.2, 14); }, '#433226', { shadow: 0, lip: 0.4 });
    }, { seed, shadow: sh });
    const stalls = [0, 1, 2, 3].map((i) => stall(30 + i, awn[i]));
    for (let x = 40, i = 0; x < W + (SW - W) * 0.6 + 60; i++) { this.add(stalls[i % 4], x, HORIZON + 4, 1, 0.6); x += 120 + r() * 30; }
    // danfo bus
    const bus = piece([[-62, 6], [62, 6], [64, 40], [56, 48], [-60, 48], [-64, 40]], (P) => {
      P.fill('#e8b417'); P.innerShade('#2b1a0e', { alpha: 0.3 });
      L(P, rect(-64, 22, 128, 4), '#121018', { shadow: 0.4 }); L(P, rect(-64, 15, 128, 3), '#121018', { shadow: 0.4 });
      L(P, (g) => { for (let i = 0; i < 6; i++) g.fillRect(-56 + i * 18, 30, 14, 12); g.fillRect(48, 28, 10, 16); }, '#3a4258', { shadow: 0.6 });
      L(P, (g) => { g.beginPath(); g.arc(-38, 6, 9, 0, 7); g.arc(40, 6, 9, 0, 7); g.fill(); }, '#141218', { rim: 0.5 }); L(P, (g) => { g.beginPath(); g.arc(-38, 6, 3, 0, 7); g.arc(40, 6, 3, 0, 7); g.fill(); }, '#8a8a90');
    }, { seed: 40, shadow: sh });
    this.add(bus, W + (SW - W) * 0.6 - 30, HORIZON + 8, 1, 0.6);
    // crowd behind the barrier
    const crowdCols = ['#8e3b2e', '#2f5e5a', '#c9a25a', '#8a5a2e', '#b04a3c', '#3d6a3a', '#5a4a7a'];
    const folk = Array.from({ length: 7 }, (_, i) => person(r, 30 + (i % 3) * 4, crowdCols[i], '#5a3a28', { seed: 60 + i, shadow: sh, dark: '#1a1d24' }));
    for (let x = 6, i = 0; x < W + (SW - W) * 0.82 + 30; i++) { this.add(folk[i % 7], x, HORIZON + 22 + (i % 2) * 2, 1, 0.82, { hop: 0.09 + (i % 5) * 0.012, ph: i * 1.7 }); x += 10 + r() * 8; }
    const barrier = piece([[-40, 0], [40, 0], [40, 12], [-40, 12]], (P) => { P.fill('#5a5f66'); L(P, (g) => { for (let x = -36; x < 40; x += 16) { g.fillStyle = '#d8c9a4'; g.fillRect(x, 3, 8, 6); } }, '#d8c9a4', { shadow: 0.5 }); }, { seed: 70, shadow: sh });
    for (let x = 0; x < W + (SW - W) * 0.86 + 40; x += 80) this.add(barrier, x, HORIZON + 30, 1, 0.86);
    // foreground: big blurred baskets and crates at the bottom edge
    const fg = [basket(46, 26, '#b08a52', '#d5532e', { seed: 80, blur: 3, shadow: sh }), crate(52, 34, '#7a5434', { seed: 81, blur: 3, shadow: sh }), basket(40, 24, '#9a7444', '#e0b03a', { seed: 82, blur: 3, shadow: sh })];
    for (let x = 30, i = 0; x < W + (SW - W) * 1.3 + 40; i++) { this.add(fg[i % 3], x, H + 30, 1.3, 1.3); x += 170 + r() * 120; }
    this.backLife = (ctx, off, t) => {                   // string lights over the stalls
      const ox = -off * 0.6;
      ctx.fillStyle = '#2a2a2e'; ctx.fillRect(0, HORIZON - 64, W, 1);
      for (let x = ((ox % 14) + 14) % 14; x < W; x += 14) { const on = (Math.floor(t / 20) + Math.round(x)) % 13 !== 0; ctx.fillStyle = on ? '#ffd27a' : '#8a6a3a'; ctx.beginPath(); ctx.arc(x, HORIZON - 62 + Math.sin(x / 30) * 2, 1.8, 0, 7); ctx.fill(); }
    };
  },
});

// ---------------------------------------------------------------- 2. Island rooftop at sunset
const rooftop = makeStage({
  id: 'rooftop', name: 'ISLAND ROOFTOP', place: 'Lagos Island at sunset', shadow: '#6a4a38',
  music: { bpm: 92, bars: [
    { chord: [60, 64, 67, 71], bass: [[0, 48], [2, 55], [3, 52]], melody: [[0, 76], [1, 79], [2, 77], [3, 76]] },
    { chord: [57, 60, 64, 67], bass: [[0, 45], [2, 52], [3, 48]], melody: [[0, 74], [1.5, 72], [2, 69], [3, 72]] },
    { chord: [53, 57, 60, 64], bass: [[0, 41], [2, 48], [3, 45]], melody: [[0, 72], [1, 74], [2, 76], [3, 77]] },
    { chord: [55, 59, 62, 65], bass: [[0, 43], [2, 50], [3, 47]], melody: [[0, 79], [1.5, 77], [2, 74], [3, 71]] }] },
  make() {
    const r = rnd(9), sh = this.shadow;
    this.back = sheet(W * 1.3, HORIZON, (P) => {
      P.fill('#f2dcb8');
      const bands = ['#f4e8d4', '#f3e0c2', '#f1d2a4', '#efbf84', '#eaa468'];
      bands.forEach((c, i) => L(P, rect(0, 0, W * 1.3, HORIZON - i * 44), c, { shadow: 0.25, lip: 0.4, shade: 0 }));
      L(P, (g) => { g.beginPath(); g.arc(250, 70, 34, 0, 7); g.fill(); }, '#f8d090', { rim: 0.5 }); L(P, (g) => { g.beginPath(); g.arc(250, 70, 24, 0, 7); g.fill(); }, '#fff0d0', { shadow: 0.4 });
      L(P, rect(0, 0, W * 1.3, 56), '#d9a27a', { rim: 0.4 });                                                             // lagoon
      L(P, (g) => { for (let i = 0; i < 40; i++) g.fillRect(r() * W * 1.3, 8 + r() * 44, 10 + r() * 16, 1.4); }, '#f2c9a0', { shadow: 0, lip: 0, shade: 0 });
      L(P, (g) => { g.fillRect(0, 54, W * 1.3, 4); for (let x = 0; x < W * 1.3; x += 30) g.fillRect(x, 30, 3, 26); }, '#8a6450', { shadow: 0.6 }); // the long bridge
    }, { seed: 4, blur: 1.2 });
    const cloud = (seed, w) => piece(P2.shape.cloud({ w, h: w * 0.36 }).map(([x, y]) => [x, y]), (P) => { P.fill('#fff6e6'); L(P, (g) => { g.fillRect(-w, 0, w * 2, w * 0.1); }, '#f3d8b0', { shadow: 0.3 }); }, { seed, shadow: '#c89a70' });
    const clouds = [cloud(90, 60), cloud(91, 44), cloud(92, 70)];
    this.clouds = Array.from({ length: 5 }, (_, i) => ({ pc: clouds[i % 3], x: i * 170, y: 60 + (i % 3) * 30, sp: 0.06 + i * 0.012 }));
    for (let x = 0, i = 0; x < W + (SW - W) * 0.4 + 60; i++) { const w = 30 + r() * 34, h = 60 + r() * 120;
      this.add(building(r, w, h, ['#9a7a62', '#8a6a54', '#a8886e'][i % 3], '#f6d8a0', { roof: ['flat', 'step', 'flat', 'gable'][i % 4], lit: 0.25, seed: 100 + i, blur: 1.2, shadow: sh }), x + w / 2, HORIZON - 30, 0.9, 0.4); x += w + 2 + r() * 6; }
    for (let x = 0, i = 0; x < W + (SW - W) * 0.6 + 60; i++) { const w = 48 + r() * 30, h = 110 + r() * 80;
      this.add(building(r, w, h, ['#6e5446', '#7e6252', '#5e483c'][i % 3], '#f6d8a0', { roof: 'flat', lit: 0.3, seed: 130 + i, shadow: sh }), x + w / 2, HORIZON - 4, 1, 0.6); x += w + 30 + r() * 50; }
    const tank = piece([[-16, 0], [16, 0], [16, 34], [-16, 34]], (P) => { P.fill('#2a2420'); L(P, (g) => { for (let y = 6; y < 34; y += 8) g.fillRect(-16, y, 32, 2); }, '#3e3630', { shadow: 0.6 }); L(P, rect(-16, 30, 32, 4), '#4a423a'); }, { seed: 150, shadow: sh });
    const dish = piece([[-2, 0], [2, 0], [2, 14], [12, 18], [12, 38], [-10, 30]], (P) => { P.fill('#d8cfc0'); L(P, rect(-2, 0, 4, 16), '#5a5048'); L(P, (g) => { g.beginPath(); g.arc(1, 26, 3, 0, 7); g.fill(); }, '#8a8070'); }, { seed: 151, shadow: sh });
    const prints = [['#c2462e', '#f0c24a'], ['#2e6e5a', '#f2e0b0'], ['#2e4e7a', '#f0a040'], ['#d06a2e', '#2e3e7a']];
    const cloth = (seed, [a, b]) => piece([[-8, 0], [8, 0], [8, 22], [-8, 22]].map(([x, y]) => [x, y - 22]), (P) => { P.fill(a); L(P, (g) => { for (let y = -20; y < 0; y += 6) for (let x = -6; x < 8; x += 6) { g.beginPath(); g.arc(x + ((y / 6) % 2) * 3, y, 2, 0, 7); g.fill(); } }, b, { shadow: 0.5 }); }, { seed, shadow: sh });
    const cloths = prints.map((pp, i) => cloth(160 + i, pp));
    for (let x = 30, i = 0; x < W + (SW - W) * 0.82 + 40; i++) {
      this.add(tank, x, HORIZON + 14, 1, 0.82); this.add(dish, x + 70, HORIZON + 18, 1, 0.82);
      for (let k = 0; k < 4; k++) { const c = this.add(cloths[(i + k) % 4], x + 120 + k * 19, HORIZON - 34, 1, 0.82, { sway: 7, ph: k * 1.3 + i }); if (k === 0) c.glow = (ctx, sx, y, sc) => { ctx.fillStyle = '#3e3028'; ctx.fillRect(sx - 14, y - 0.5, 86 * sc, 1); ctx.fillRect(sx - 14, y, 1.5, 60 * sc); ctx.fillRect(sx + 72 * sc - 14, y, 1.5, 60 * sc); }; }
      x += 250 + r() * 60;
    }
    const parapet = piece([[-60, 0], [60, 0], [60, 14], [-60, 14]], (P) => { P.fill('#8a7262'); L(P, (g) => { for (let x = -60; x < 60; x += 20) g.fillRect(x, 0, 1.4, 14); }, '#6e5a4c', { shadow: 0, lip: 0.4 }); L(P, rect(-60, 11, 120, 3), '#a48c7a'); }, { seed: 170, shadow: sh });
    for (let x = 0; x < W + (SW - W) * 0.9 + 60; x += 120) this.add(parapet, x, HORIZON + 26, 1, 0.9);
    const fg = [plant(r, 54, '#5e7a3a', '#a8582e', { seed: 180, blur: 3, shadow: sh }), crate(50, 30, '#8a6a4a', { seed: 181, blur: 3, shadow: sh })];
    for (let x = 60, i = 0; x < W + (SW - W) * 1.3 + 40; i++) { this.add(fg[i % 2], x, H + 30, 1.3, 1.3); x += 220 + r() * 120; }
    this.backLife = (ctx, off, t) => {
      for (const c of this.clouds) {                      // clouds drift across the back page
        const k = 1 / c.pc.ppu, x = ((c.x + t * c.sp - off * 0.15) % (W + 160) + W + 160) % (W + 160) - 80;
        ctx.save(); ctx.translate(x, c.y); ctx.scale(k, k); ctx.drawImage(c.pc.img, c.pc.box.x0 * c.pc.ppu - c.pc.pad, -c.pc.box.y1 * c.pc.ppu - c.pc.pad); ctx.restore();
      }
      for (let i = 0; i < 5; i++) {                       // paper birds flap by one crease
        const x = ((i * 140 + t * (0.35 + i * 0.04)) % (W + 40)) - 20, y = 50 + i * 12 + Math.sin(t / 50 + i) * 6, fl = Math.sin(t / 5 + i) * 4;
        ctx.fillStyle = '#5a4436'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y - fl); ctx.lineTo(x - 2, y + 1); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 6, y - fl); ctx.lineTo(x + 2, y + 1); ctx.closePath(); ctx.fill();
      }
    };
  },
});

// ---------------------------------------------------------------- 3. Fintech HQ at night
const hq = makeStage({
  id: 'hq', name: 'FINTECH HQ', place: 'Victoria Island, 32nd floor', shadow: '#0f1420',
  music: { bpm: 110, bars: [
    { chord: [57, 60, 64], bass: [[0, 45], [0.5, 45], [2, 45], [2.5, 52]], melody: [[0, 76], [0.5, 72], [1, 69], [2, 76], [2.5, 79], [3, 76]] },
    { chord: [53, 57, 60], bass: [[0, 41], [0.5, 41], [2, 41], [2.5, 48]], melody: [[0, 77], [0.5, 72], [1, 69], [2, 72], [3, 74]] },
    { chord: [55, 59, 62], bass: [[0, 43], [0.5, 43], [2, 43], [2.5, 50]], melody: [[0, 74], [0.5, 71], [1, 67], [2, 74], [2.5, 76], [3, 74]] },
    { chord: [52, 56, 59], bass: [[0, 40], [0.5, 40], [2, 40], [2.5, 47]], melody: [[0, 71], [1, 68], [2, 64], [3, 68]] }] },
  make() {
    const r = rnd(13), sh = this.shadow;
    this.back = sheet(W * 1.3, HORIZON, (P) => {
      P.fill('#18203a');
      L(P, (g) => { for (let x = 0; x < W * 1.3;) { const w = 14 + r() * 26, h = 40 + r() * 150; g.fillRect(x, 0, w, h); x += w + 2; } }, '#222c48', { shadow: 0.6 });
      L(P, (g) => { for (let i = 0; i < 420; i++) g.fillRect(r() * W * 1.3, r() * 180, 2, 2); }, '#e8d9a0', { shadow: 0, lip: 0, shade: 0 });
      L(P, (g) => { for (let x = 0; x < W * 1.3; x += 80) g.fillRect(x, 0, 5, HORIZON); g.fillRect(0, HORIZON - 8, W * 1.3, 8); }, '#2e3648', { rim: 0.4 }); // window mullions
    }, { seed: 6, blur: 1 });
    const desk = (seed) => piece([[-46, 0], [46, 0], [46, 26], [40, 26], [40, 52], [-40, 52], [-40, 26], [-46, 26]], (P) => {
      P.fill('#2e3646');
      L(P, rect(-46, 22, 92, 5), '#4a5468', { rim: 0.4 });
      L(P, (g) => { g.fillRect(-36, 30, 32, 20); g.fillRect(4, 30, 32, 20); }, '#0e121c', { rim: 0.5 });
      L(P, (g) => { g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(-34 + i * 3, 36 + Math.sin(i * 1.3 + seed) * 4 + i * 0.6); g.stroke(); }, '#83d9a0', { shadow: 0, lip: 0, shade: 0 });
      L(P, (g) => { for (let i = 0; i < 5; i++) g.fillRect(7 + i * 6, 32, 3, 4 + ((i * 5 + seed) % 12)); }, '#e8c468', { shadow: 0, lip: 0, shade: 0 });
      L(P, (g) => { g.fillRect(-42, 0, 4, 22); g.fillRect(38, 0, 4, 22); }, '#1e2636');
    }, { seed, shadow: sh });
    const rack = piece([[-18, 0], [18, 0], [18, 92], [-18, 92]], (P) => { P.fill('#151b28'); L(P, (g) => { for (let y = 6; y < 88; y += 10) g.fillRect(-14, y, 28, 7); }, '#222b3c', { rim: 0.4 }); }, { seed: 210, shadow: sh });
    const desks = [desk(200), desk(201), desk(202)];
    for (let x = 30, i = 0; x < W + (SW - W) * 0.7 + 60; i++) {
      if (i % 3 === 2) { const c = this.add(rack, x, HORIZON + 6, 1, 0.7); c.glow = (ctx, sx, y, s, t) => { for (let k = 0; k < 8; k++) { const on = ((t >> 3) + k * 3 + i) % 5; ctx.fillStyle = on ? ['#9ee07a', '#e8c468', '#e86a5a'][k % 3] : '#2a3a30'; ctx.fillRect(sx + 9 * s, y - (10 + k * 10) * s, 2.2 * s, 2.2 * s); } }; }
      else this.add(desks[i % 3], x, HORIZON + 8, 1, 0.7);
      this.add(plant(r, 46, '#3e7a4a', '#c8b898', { seed: 220 + i, shadow: sh }), x + 62, HORIZON + 10, 0.9, 0.7);
      x += 130 + r() * 30;
    }
    const fg = [plant(r, 60, '#2e5a3a', '#d8cfc0', { seed: 240, blur: 3, shadow: sh }), crate(56, 26, '#3a4458', { seed: 241, blur: 3, shadow: sh })];
    for (let x = 40, i = 0; x < W + (SW - W) * 1.3 + 40; i++) { this.add(fg[i % 2], x, H + 30, 1.3, 1.3); x += 230 + r() * 100; }
  },
});

// floors (printed once per stage after the stages exist)
function floors() {
  market.ground = sheet(SW + 520, H - HORIZON, (P) => {
    P.fill('#2b313b'); const r = rnd(21);
    L(P, (g) => { for (let i = 0; i < 26; i++) { const x = r() * (SW + 520), y = 10 + r() * 70, w = 30 + r() * 70; g.beginPath(); g.ellipse(x, y, w / 2, 4 + r() * 4, 0, 0, 7); g.fill(); } }, '#363e4a', { shadow: 0.5 });
    L(P, (g) => { for (let i = 0; i < 18; i++) { const x = r() * (SW + 520), y = 10 + r() * 70; g.fillStyle = ['#7a4a3a', '#7a6a3a', '#4a5a6a'][i % 3]; g.fillRect(x, y, 14 + r() * 20, 1.6); } }, '#7a4a3a', { shadow: 0, lip: 0.4 });
    L(P, (g) => { for (let x = 0; x < SW + 520; x += 90) g.fillRect(x, 40, 40, 3); }, '#b89a5a', { shadow: 0.4 });
  }, { seed: 7 });
  rooftop.ground = sheet(SW + 520, H - HORIZON, (P) => {
    P.fill('#b49c86'); const r = rnd(22);
    L(P, (g) => { for (let y = 0; y < 90; y += 14) g.fillRect(0, y, SW + 520, 1.4); for (let y = 0; y < 90; y += 14) for (let x = (y / 14) % 2 ? 22 : 0; x < SW + 520; x += 44) g.fillRect(x, y, 1.4, 14); }, '#98806c', { shadow: 0, lip: 0.5 });
    L(P, (g) => { for (let i = 0; i < 10; i++) { g.beginPath(); g.ellipse(r() * (SW + 520), 20 + r() * 60, 18 + r() * 20, 3, 0, 0, 7); g.fill(); } }, '#a48c76', { shadow: 0.3 });
  }, { seed: 8 });
  hq.ground = sheet(SW + 520, H - HORIZON, (P) => {
    P.fill('#262e3c');
    L(P, (g) => { for (let x = 0; x < SW + 520; x += 64) g.fillRect(x, 0, 1.4, 90); for (let y = 12; y < 90; y += 16) g.fillRect(0, y, SW + 520, 1.4); }, '#1d2430', { shadow: 0, lip: 0.4 });
    L(P, (g) => { for (let x = 10; x < SW + 520; x += 80) g.fillRect(x, 70, 30, 1.6); }, '#3a4458', { shadow: 0 });
  }, { seed: 9 });
}
const all = [market, rooftop, hq];
const origBuild = all.map((s) => s.build.bind(s));
all.forEach((s, i) => { s.build = () => { origBuild[i](); if (!s.ground) floors(); }; });
window.STAGES = all;
