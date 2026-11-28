// Paper effects for Monica vs The Vendor (papercraft edition): hit stars, burst rays, streamers, dust puffs, flames and
// confetti, printed as cut paper with the papercraft kit (lib/paperkit-2d.js, MIT). Every effect pops by rotating up
// (a vertical fold), turns a little and shrinks away; nothing glows except light on paper.
import * as P2 from './lib/paperkit-2d.js';

const COL = {
  monica: { a: '#83D927', b: '#1FB84F', c: '#073F27', d: '#F4FFF0', e: '#DDF53F' },
  vendor: { a: '#EE8C48', b: '#D0642A', c: '#45281A', d: '#FAF0D8', e: '#E8DABA' },
};
const PR = {};
let SHEET = null;
function star(id, seed) {
  const C = COL[id], pts = P2.shape.radial(P2.rng(seed), { rx: 18, ry: 18, lobes: 8, depth: 0.45, spiky: true });
  return P2.printCard(pts, { pxPerUnit: 3, sheet: SHEET, seed, tooth: 0.3, paint: (P) => {
    P.fill(C.b); P.layer(P2.shape.radial(P2.rng(seed + 1), { rx: 11, ry: 11, lobes: 8, depth: 0.4, spiky: true }), C.a, { rim: 0.6 });
    P.layer((g) => { g.beginPath(); g.arc(0, 0, 5, 0, 7); g.fill(); }, C.d, { shadow: 0.6 }); P.rim();
  } });
}
function puff(id, seed) {
  const C = COL[id];
  return P2.printCard(P2.shape.cloud(seed, { w: 26, h: 12 }), { pxPerUnit: 3, sheet: SHEET, seed, tooth: 0.3, paint: (P) => { P.fill(id === 'vendor' ? '#c8b898' : '#d8e8d0'); P.layer((g) => g.fillRect(-14, 0, 28, 3), C.e, { shadow: 0.4 }); P.rim(); } });
}
export function build() {
  SHEET = P2.paperSheet({ size: 128, color: '#f3ead9', seed: 31 });
  for (const id of ['monica', 'vendor']) PR[id] = { stars: [star(id, 11), star(id, 23)], puff: puff(id, 5) };
}
const easeBack = (t) => { t = Math.max(0, Math.min(1, t)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function drawPrint(ctx, pr, x, y, s, rot = 0, fold = 1) {
  const k = s / pr.pxPerUnit;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k * fold);
  ctx.drawImage(pr.canvas, pr.box.x0 * pr.pxPerUnit, -pr.box.y1 * pr.pxPerUnit); ctx.restore();
}
function edgeShape(ctx, path, fill) { ctx.fillStyle = fill; ctx.fill(path); ctx.strokeStyle = 'rgba(74,40,18,0.85)'; ctx.lineWidth = 0.9; ctx.stroke(path); }

// kind of effect by owner and the IKEMEN effect number it replaces
export function kindOf(id, anim) {
  if (id === 'monica') return { 6000: 'burst', 6010: 'glitch', 6020: 'trail', 6030: 'star' }[anim] || 'star';
  return { 6000: 'aura', 6010: 'star', 6020: 'dust', 6030: 'burst' }[anim] || 'star';
}
// u = 0..1 progress; e: { id, x, y, facing, scale, t, seed }
export function draw(ctx, e, u, sx, sy) {
  const C = COL[e.id], kind = e.kind, s = e.scale || 1, seed = e.seed || 1;
  const pop = u < 0.22 ? easeBack(u / 0.22) : 1, shrink = u > 0.6 ? Math.max(0, 1 - (u - 0.6) / 0.4) : 1;
  if (kind === 'star') {
    drawPrint(ctx, PR[e.id].stars[seed % 2], sx, sy, 1.1 * s * shrink, e.t * 0.06 * (seed % 2 ? 1 : -1), pop);
    for (let i = 0; i < 9; i++) {                                         // confetti: creased squares that tumble down
      const a = (i / 9) * Math.PI * 2 + seed, v = 2.2 + (i % 3) * 0.8, tt = e.t;
      const x = sx + Math.cos(a) * v * tt * s, y = sy + (Math.sin(a) * v * tt + 0.06 * tt * tt) * s;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tt * 0.2 + i); ctx.scale(1, Math.cos(tt * 0.3 + i));
      ctx.fillStyle = [C.a, C.d, C.b][i % 3]; ctx.globalAlpha = shrink; ctx.fillRect(-2.2 * s, -1.6 * s, 4.4 * s, 3.2 * s); ctx.restore();
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'burst') {
    const n = 12, len = (24 + 30 * pop) * s * shrink;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + e.t * 0.02, w = 0.13;
      const p = new Path2D(); p.moveTo(sx + Math.cos(a - w) * 8 * s, sy + Math.sin(a - w) * 8 * s); p.lineTo(sx + Math.cos(a) * len * (i % 2 ? 1 : 0.7), sy + Math.sin(a) * len * (i % 2 ? 1 : 0.7)); p.lineTo(sx + Math.cos(a + w) * 8 * s, sy + Math.sin(a + w) * 8 * s); p.closePath();
      edgeShape(ctx, p, i % 2 ? C.a : C.d);
    }
    drawPrint(ctx, PR[e.id].stars[0], sx, sy, 0.7 * s * shrink, e.t * 0.05, pop);
  } else if (kind === 'glitch') {                                         // cut strips sliding sideways
    for (let i = 0; i < 9; i++) {
      const y = sy - 20 - i * 15, off = Math.sin(e.t * 0.7 + i * 2.1) * 18 * shrink, w = 30 + ((i * 37) % 40);
      const p = new Path2D(); p.rect(sx - w / 2 + off, y, w, 4 + (i % 3));
      edgeShape(ctx, p, [C.a, C.b, C.d][i % 3]);
    }
  } else if (kind === 'trail') {                                          // paper streamers behind the runner
    for (let i = 0; i < 3; i++) {
      const p = new Path2D(), y0 = sy - 50 - i * 26;
      p.moveTo(sx, y0);
      for (let k = 0; k <= 8; k++) p.lineTo(sx - e.facing * k * 9 * shrink, y0 + Math.sin(k * 0.9 + e.t * 0.4 + i) * 3);
      for (let k = 8; k >= 0; k--) p.lineTo(sx - e.facing * k * 9 * shrink, y0 + 5 + Math.sin(k * 0.9 + e.t * 0.4 + i) * 3);
      p.closePath(); edgeShape(ctx, p, [C.a, C.d, C.b][i]);
    }
  } else if (kind === 'dust') {
    for (let i = 0; i < 3; i++) drawPrint(ctx, PR[e.id].puff, sx - e.facing * i * 16, sy - 2 - i * 3, (0.7 + 0.25 * i) * s * shrink * pop, 0, 1);
  } else if (kind === 'aura') {                                           // layered paper flames rising round the body
    for (let i = 0; i < 7; i++) {
      const x = sx + (i - 3) * 13, h = (40 + ((i * 29) % 30) + Math.sin(e.t * 0.4 + i) * 10) * pop * shrink;
      const p = new Path2D(); p.moveTo(x - 9, sy); p.quadraticCurveTo(x - 10, sy - h * 0.6, x + Math.sin(e.t * 0.3 + i) * 4, sy - h); p.quadraticCurveTo(x + 10, sy - h * 0.55, x + 9, sy); p.closePath();
      edgeShape(ctx, p, i % 2 ? C.b : C.a);
    }
  }
}
