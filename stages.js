/* Stages for Monica vs The Vendor. Procedural pixel art drawn on a 640x360 logical screen,
   world width 1000. Each stage: { id, name, place, build(), draw(ctx, camX, t, hype) }.
   Static layers are painted once into offscreen canvases; animated details are drawn per frame.
   Stage art never uses the fighters' signature colours as large fields, so both fighters stay readable. */
(() => {
'use strict';
const W = 640, H = 360, SW = 1000;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const rect = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
const disc = (x, c, cx, cy, r) => { x.fillStyle = c; for (let y = -r; y <= r; y++) { const hw = Math.round(Math.sqrt(r * r - y * y)); x.fillRect(cx - hw, cy + y, hw * 2, 1); } };
const par = (camX, f) => -Math.round((camX - W / 2) * f); // parallax offset for a layer
const layerW = f => Math.ceil(W + (SW - W) * f) + 4;

// shared: crowd of silhouettes that bob, and jump when hype is high
function makeCrowd(r, w, baseY, palette) {
  const people = [];
  for (let x = 2; x < w; x += 7 + Math.floor(r() * 6)) people.push({ x, h: 20 + Math.floor(r() * 9), w: 7 + Math.floor(r() * 3), c: palette[Math.floor(r() * palette.length)], ph: r() * 6.28, arm: r() < 0.35, sp: 0.06 + r() * 0.05 });
  return { people, baseY };
}
function drawCrowd(ctx, crowd, ox, t, hype, dark) {
  for (const p of crowd.people) {
    const jump = Math.max(0, Math.sin(t * p.sp * (1 + hype * 2) + p.ph)) * (1 + hype * 4);
    const x = ox + p.x, y = crowd.baseY - p.h - Math.round(jump);
    if (x < -12 || x > W + 12) continue;
    rect(ctx, dark, x, y + 6, p.w, p.h);                 // body
    rect(ctx, p.c, x + 1, y + 9, p.w - 2, 6);            // shirt colour
    disc(ctx, dark, x + (p.w >> 1), y + 3, 3);           // head
    if (p.arm && (hype > 0.2 || Math.sin(t * 0.05 + p.ph) > 0.6)) rect(ctx, dark, x + p.w - 1, y - 6 + Math.round(jump / 2), 2, 10); // raised arm
  }
}

// ---------------------------------------------------------------- 1. Balogun night market
const market = {
  id: 'market', name: 'NIGHT MARKET', place: 'Balogun, Lagos Island',
  build() {
    const r = seeded(11);
    const [sky, s] = mk(W, H);
    ['#0A0E14', '#0D121A', '#111721', '#151C28', '#19212E', '#1E2734', '#242E3B'].forEach((c, i) => rect(s, c, 0, i * 34, W, 34));
    rect(s, '#242E3B', 0, 238, W, H);
    for (let i = 0; i < 70; i++) rect(s, r() < 0.2 ? '#FFF1C9' : '#8A97A8', Math.floor(r() * W), Math.floor(r() * 150), 1, 1);
    disc(s, '#EDE3C8', 540, 46, 14); disc(s, '#D9CCAA', 545, 43, 4); disc(s, '#D9CCAA', 534, 51, 3);
    this.sky = sky;
    // far buildings with windows (some flicker at draw time)
    const fw = layerW(0.3); const [far, f] = mk(fw, H); this.windows = [];
    for (let x = 0; x < fw;) {
      const bw = 26 + Math.floor(r() * 40), bh = 70 + Math.floor(r() * 100);
      rect(f, '#121820', x, 230 - bh, bw, bh + 20);
      rect(f, '#1A222C', x, 230 - bh, bw, 2);
      for (let wy = 230 - bh + 6; wy < 222; wy += 8) for (let wx = x + 4; wx < x + bw - 4; wx += 6) if (r() < 0.32) { const c = r() < 0.7 ? '#E9B85A' : '#F3E3C0'; rect(f, c, wx, wy, 3, 3); if (r() < 0.08) this.windows.push([wx, wy, c]); }
      if (r() < 0.25) { rect(f, '#121820', x + 6, 230 - bh - 18, 2, 18); rect(f, '#121820', x + 2, 230 - bh - 10, 10, 2); }
      x += bw + 2 + Math.floor(r() * 6);
    }
    this.far = far;
    // mid: stall rows, neon shapes (no lettering), danfo bus
    const mw = layerW(0.62); const [mid, m] = mk(mw, H); this.neon = []; this.bulbs = [];
    for (let sx = 0; sx < mw; sx += 128) {
      rect(m, '#1A1F26', sx, 176, 124, 104);                       // two-storey shop front
      rect(m, '#252B33', sx, 176, 124, 3);
      for (let wx = sx + 10; wx < sx + 118; wx += 28) { rect(m, '#2A3038', wx, 186, 18, 18); rect(m, r() < 0.5 ? '#F0B85A' : '#3A4048', wx + 2, 188, 14, 14); }
      const neonCols = ['#FF6A5A', '#FFD84A', '#F3E3C0', '#FF9A3D'];
      const nc = neonCols[Math.floor(r() * neonCols.length)];
      this.neon.push({ x: sx + 30 + Math.floor(r() * 50), y: 212, w: 34 + Math.floor(r() * 20), c: nc, shape: Math.floor(r() * 3), ph: r() * 10 });
      const awn = [['#7A2E3E', '#D8C49A'], ['#2C5A5E', '#D8C49A'], ['#6A4A26', '#C99E52'], ['#8A3A2E', '#D8C49A']][Math.floor(r() * 4)];
      for (let i = 0; i < 124; i++) rect(m, (i >> 3) % 2 ? awn[0] : awn[1], sx + i, 234 + Math.floor(i / 31), 1, 12 - Math.floor(i / 31));
      for (let i = 0; i < 124; i += 8) { rect(m, (i >> 3) % 2 ? awn[0] : awn[1], sx + i, 246, 8, 2); rect(m, (i >> 3) % 2 ? awn[0] : awn[1], sx + i + 1, 248, 6, 2); }
      rect(m, '#3A3028', sx + 4, 250, 116, 30); rect(m, '#56473A', sx + 4, 250, 116, 2);
      const goods = ['#C9A25A', '#B04A3C', '#86923E', '#E0913F', '#A3709A', '#D9C7A0'];
      for (let i = 0; i < 9; i++) { const gx = sx + 8 + i * 12; rect(m, '#5A3A22', gx, 258, 10, 6); rect(m, goods[Math.floor(r() * goods.length)], gx + 1, 254, 8, 4); rect(m, goods[Math.floor(r() * goods.length)], gx + 3, 252, 4, 2); }
      this.bulbs.push(sx + 20, sx + 62, sx + 104);
    }
    // danfo bus (yellow with black stripes) parked at the far right of the mid layer
    const bx = mw - 190;
    rect(m, '#E8B417', bx, 226, 150, 46); rect(m, '#F6CF3A', bx, 226, 150, 3); rect(m, '#B88A0C', bx, 266, 150, 6);
    rect(m, '#121018', bx, 248, 150, 3); rect(m, '#121018', bx, 256, 150, 2);
    for (let i = 0; i < 6; i++) rect(m, '#2A2F45', bx + 8 + i * 23, 232, 18, 12);
    rect(m, '#2A2F45', bx + 136, 232, 10, 22);
    disc(m, '#121018', bx + 28, 274, 8); disc(m, '#121018', bx + 120, 274, 8); disc(m, '#5A5A66', bx + 28, 274, 3); disc(m, '#5A5A66', bx + 120, 274, 3);
    this.mid = mid; this.midW = mw;
    // crowd behind a barrier at the back of the street
    this.crowd = makeCrowd(r, layerW(0.85), 286, ['#7A2E3E', '#2C5A5E', '#C99E52', '#8A5A2E', '#B04A3C', '#3D6A3A']);
    // ground: wet asphalt with neon reflections
    const [gr, g] = mk(SW, H);
    rect(g, '#1C2026', 0, 286, SW, H); rect(g, '#292E35', 0, 286, SW, 3);
    for (let y = 296; y < H; y += 10) rect(g, '#171B20', 0, y, SW, 1);
    for (let i = 0; i < 14; i++) { const px = Math.floor(r() * SW), pw = 30 + Math.floor(r() * 60), py = 300 + Math.floor(r() * 50); rect(g, '#262B33', px, py, pw, 3); rect(g, ['#5A3A2E', '#5A4E2E', '#4A4A42'][i % 3], px + 6, py + 1, pw - 12, 1); }
    for (let x = 20; x < SW; x += 90) rect(g, '#4A3E2A', x, 330, 40, 2);
    this.ground = gr;
  },
  draw(ctx, camX, t, hype) {
    ctx.drawImage(this.sky, 0, 0);
    const fo = par(camX, 0.3); ctx.drawImage(this.far, fo, 0);
    for (const [wx, wy, c] of this.windows) if (Math.sin(t * 0.03 + wx) > 0.4) rect(ctx, '#121820', fo + wx, wy, 3, 3);
    const mo = par(camX, 0.62); ctx.drawImage(this.mid, mo, 0);
    for (const n of this.neon) {                   // neon shapes buzz and sometimes drop out
      const on = Math.sin(t * 0.21 + n.ph) > -0.92 || (t % 7 < 3);
      if (!on) continue;
      const x = mo + n.x, y = n.y;
      if (n.shape === 0) { rect(ctx, n.c, x, y, n.w, 2); rect(ctx, n.c, x, y + 12, n.w, 2); rect(ctx, n.c, x, y, 2, 14); rect(ctx, n.c, x + n.w - 2, y, 2, 14); }
      else if (n.shape === 1) { for (let i = 0; i < 3; i++) disc(ctx, n.c, x + 8 + i * 14, y + 7, 4); }
      else { for (let i = 0; i < n.w; i += 6) rect(ctx, n.c, x + i, y + 6 + ((i / 6) % 2 ? -3 : 3), 4, 2); }
    }
    for (const bxp of this.bulbs) { const sw = Math.round(Math.sin(t * 0.04 + bxp) * 1); rect(ctx, '#2A3038', mo + bxp + sw, 228, 1, 6); rect(ctx, (t + bxp) % 90 < 2 ? '#8A6A40' : '#FFE29A', mo + bxp - 1 + sw, 234, 3, 3); }
    const co = par(camX, 0.85);
    rect(ctx, '#11151B', 0, 278, W, 10);
    drawCrowd(ctx, this.crowd, co, t, hype, '#0F1318');
    rect(ctx, '#3A3F46', 0, 282, W, 4); for (let x = (co % 24 + 24) % 24; x < W; x += 24) rect(ctx, '#3A3F46', x, 270, 2, 14); // barrier
    ctx.drawImage(this.ground, par(camX, 1), 0);
  },
  shadow: '#0F1216',
};

// ---------------------------------------------------------------- 2. Island rooftop at sunset
const rooftop = {
  id: 'rooftop', name: 'ISLAND ROOFTOP', place: 'Lagos Island at sunset',
  build() {
    const r = seeded(23);
    const [sky, s] = mk(W, H);
    ['#F4EAD8', '#F3E4CA', '#F2DCB8', '#F1D2A4', '#F0C68E', '#EFB97A', '#EDAA68', '#EA9B5A', '#E68E50'].forEach((c, i) => rect(s, c, 0, i * 22, W, 22));
    rect(s, '#E68E50', 0, 198, W, H);
    disc(s, '#F8D9A0', 200, 190, 30); disc(s, '#FFF2D6', 200, 190, 22);
    for (let y = 182; y < 200; y += 5) rect(s, '#EFB97A', 160, y, 80, 1);
    this.sky = sky;
    this.clouds = Array.from({ length: 7 }, () => ({ x: r() * W, y: 30 + r() * 110, w: 40 + r() * 70, sp: 0.04 + r() * 0.08, c: r() < 0.5 ? '#FFF6E6' : '#F6D8B0' }));
    this.birds = Array.from({ length: 5 }, () => ({ x: r() * W, y: 60 + r() * 60, sp: 0.25 + r() * 0.2, ph: r() * 6 }));
    // lagoon, bridge and far skyline (parallax 0.25)
    const fw = layerW(0.25); const [far, f] = mk(fw, H);
    for (let x = 0; x < fw;) {
      const bw = 14 + Math.floor(r() * 30), bh = 30 + Math.floor(r() * 110);
      rect(f, '#B48A6E', x, 214 - bh, bw, bh);
      if (r() < 0.3) { rect(f, '#B48A6E', x + (bw >> 1) - 1, 214 - bh - 16, 2, 16); }
      for (let wy = 214 - bh + 5; wy < 210; wy += 6) for (let wx = x + 3; wx < x + bw - 2; wx += 4) if (r() < 0.12) rect(f, '#F7C77A', wx, wy, 2, 2);
      x += bw + 1 + Math.floor(r() * 3);
    }
    rect(f, '#D9A27A', 0, 214, fw, 30);                     // lagoon
    rect(f, '#8A6450', 0, 222, fw, 3); for (let x = 0; x < fw; x += 34) rect(f, '#8A6450', x, 222, 3, 22); // long bridge and pillars
    this.far = far;
    // mid: closer towers
    const mw = layerW(0.5); const [mid, m] = mk(mw, H);
    for (let x = 0; x < mw;) {
      const bw = 34 + Math.floor(r() * 46), bh = 90 + Math.floor(r() * 90);
      rect(m, '#6E5446', x, 250 - bh, bw, bh + 10); rect(m, '#7E6252', x, 250 - bh, 3, bh);
      for (let wy = 250 - bh + 6; wy < 244; wy += 9) for (let wx = x + 6; wx < x + bw - 4; wx += 7) if (r() < 0.25) rect(m, '#F6D8A0', wx, wy, 3, 4);
      x += bw + 8 + Math.floor(r() * 20);
    }
    this.mid = mid;
    // near rooftop props (parallax 0.85): water tanks, dish, clothesline with fabric
    const nw = layerW(0.85); const [near, n] = mk(nw, H); this.cloths = [];
    for (let x = 30; x < nw; x += 230) {
      rect(n, '#2E2620', x, 236, 4, 50); rect(n, '#2E2620', x + 40, 236, 4, 50);
      rect(n, '#2A2420', x - 6, 214, 56, 26); rect(n, '#3E3630', x - 6, 214, 56, 3); rect(n, '#1E1A16', x - 6, 226, 56, 2); // black water tank
      disc(n, '#4A423A', x + 120, 250, 14); rect(n, '#2E2620', x + 119, 250, 2, 36); rect(n, '#5E554C', x + 114, 245, 4, 4); // dish
      rect(n, '#2E2620', x + 150, 230, 2, 56); rect(n, '#2E2620', x + 222, 230, 2, 56); rect(n, '#4A3E34', x + 150, 232, 74, 1);
      for (let k = 0; k < 4; k++) this.cloths.push({ x: x + 156 + k * 17, y: 233, c: [['#C2462E', '#F0C24A'], ['#2E6E5A', '#F2E0B0'], ['#2E4E7A', '#F0A040'], ['#D06A2E', '#2E3E7A']][k], ph: r() * 6 });
    }
    this.near = near; this.nearW = nw;
    // roof surface
    const [gr, g] = mk(SW, H);
    rect(g, '#7A6252', 0, 278, SW, 8); rect(g, '#927866', 0, 278, SW, 2);  // parapet
    rect(g, '#A88E78', 0, 286, SW, H); for (let y = 296; y < H; y += 14) rect(g, '#957C68', 0, y, SW, 1);
    for (let x = 0; x < SW; x += 44) for (let y = 286; y < H; y += 14) rect(g, '#957C68', x + ((y / 14) % 2 ? 22 : 0), y, 1, 14);
    for (let i = 0; i < 200; i++) rect(g, '#B89E88', Math.floor(r() * SW), 288 + Math.floor(r() * 70), 1, 1);
    this.ground = gr;
  },
  draw(ctx, camX, t) {
    ctx.drawImage(this.sky, 0, 0);
    for (const c of this.clouds) { const x = ((c.x + t * c.sp) % (W + c.w)) - c.w; rect(ctx, c.c, x, c.y, c.w, 4); rect(ctx, c.c, x + 8, c.y - 3, c.w - 20, 3); }
    for (const b of this.birds) { const x = ((b.x + t * b.sp) % (W + 20)) - 10, y = b.y + Math.sin(t * 0.02 + b.ph) * 6, fl = (t >> 3) % 2; rect(ctx, '#5A4436', x, y, 2, 1); rect(ctx, '#5A4436', x - 2, y - fl, 2, 1); rect(ctx, '#5A4436', x + 2, y - fl, 2, 1); }
    const fo = par(camX, 0.25); ctx.drawImage(this.far, fo, 0);
    for (let i = 0; i < 18; i++) { const x = ((i * 53 + t * 0.3) % (W + 40)) - 20; rect(ctx, '#F2C9A0', x, 228 + (i % 4) * 4, 8 + (i % 3) * 4, 1); }   // lagoon shimmer
    for (let i = 0; i < 6; i++) { const x = ((i * 120 + t * (i % 2 ? 1.2 : -1.2)) % (W + 40) + W + 40) % (W + 40) - 20; rect(ctx, i % 2 ? '#FFE6A0' : '#FF7A5A', x, 221, 2, 1); } // car lights on the bridge
    ctx.drawImage(this.mid, par(camX, 0.5), 0);
    const no = par(camX, 0.85); ctx.drawImage(this.near, no, 0);
    for (const c of this.cloths) { const sw = Math.round(Math.sin(t * 0.06 + c.ph) * 2); for (let y = 0; y < 18; y++) rect(ctx, (y >> 2) % 2 ? c.c[0] : c.c[1], no + c.x + Math.round(sw * y / 18), c.y + y, 12, 1); }
    ctx.drawImage(this.ground, par(camX, 1), 0);
  },
  shadow: '#7A6454',
};

// ---------------------------------------------------------------- 3. Fintech HQ at night
const hq = {
  id: 'hq', name: 'FINTECH HQ', place: 'Victoria Island, 32nd floor',
  build() {
    const r = seeded(37);
    const [sky, s] = mk(W, H);
    ['#070A14', '#0B1020', '#10162A', '#151C33', '#1A223B'].forEach((c, i) => rect(s, c, 0, i * 48, W, 48)); rect(s, '#1A223B', 0, 240, W, H);
    this.sky = sky;
    // city through the glass (parallax 0.2)
    const fw = layerW(0.2); const [far, f] = mk(fw, H);
    for (let x = 0; x < fw;) { const bw = 16 + Math.floor(r() * 30), bh = 40 + Math.floor(r() * 140); rect(f, '#121A2E', x, 250 - bh, bw, bh); for (let wy = 250 - bh + 4; wy < 246; wy += 6) for (let wx = x + 3; wx < x + bw - 2; wx += 4) if (r() < 0.18) rect(f, r() < 0.8 ? '#E8D9A0' : '#9AB0E0', wx, wy, 2, 2); x += bw + 2; }
    this.far = far;
    // window frame: tall glass panels with mullions (parallax 0.7)
    const mw = layerW(0.7); const [mid, m] = mk(mw, H); this.screens = []; this.leds = [];
    for (let x = 0; x < mw; x += 80) { rect(m, '#222A3A', x, 40, 6, 250); rect(m, '#2C3548', x + 1, 40, 2, 250); }
    rect(m, '#222A3A', 0, 36, mw, 8); rect(m, '#2C3548', 0, 40, mw, 2); rect(m, '#1A2030', 0, 232, mw, 4);
    // desks with monitors and server racks
    for (let x = 20; x < mw; x += 150) {
      if ((x / 150) % 3 === 2) { rect(m, '#141A26', x, 176, 48, 110); for (let y = 182; y < 280; y += 10) { rect(m, '#1E2636', x + 4, y, 40, 7); this.leds.push([x + 38, y + 3, Math.floor(r() * 3)]); } continue; }
      rect(m, '#2A3242', x, 252, 110, 6); rect(m, '#1E2636', x + 6, 258, 4, 28); rect(m, '#1E2636', x + 100, 258, 4, 28);
      for (let k = 0; k < 2; k++) { const sx = x + 12 + k * 48; rect(m, '#0E121C', sx, 216, 40, 30); rect(m, '#1E2636', sx + 18, 246, 4, 6); this.screens.push({ x: sx + 2, y: 218, ph: r() * 100, type: Math.floor(r() * 3) }); }
      rect(m, '#2E5A3A', x + 92, 232, 12, 20); disc(m, '#3E7A4A', x + 98, 228, 7); disc(m, '#2E5A3A', x + 94, 224, 4); // plant
    }
    this.mid = mid;
    // polished floor with reflections
    const [gr, g] = mk(SW, H);
    rect(g, '#1E2432', 0, 286, SW, H); rect(g, '#2C3446', 0, 286, SW, 2);
    for (let x = 0; x < SW; x += 64) rect(g, '#181D29', x, 288, 1, H);
    for (let y = 300; y < H; y += 16) rect(g, '#181D29', 0, y, SW, 1);
    for (let x = 10; x < SW; x += 80) rect(g, '#283044', x, 292, 30, 1);
    this.ground = gr;
  },
  draw(ctx, camX, t) {
    ctx.drawImage(this.sky, 0, 0);
    ctx.drawImage(this.far, par(camX, 0.2), 0);
    const mo = par(camX, 0.7); ctx.drawImage(this.mid, mo, 0);
    for (const sc of this.screens) {      // live charts on monitors (no text)
      const x = mo + sc.x, y = sc.y;
      if (x < -50 || x > W) continue;
      rect(ctx, '#101828', x, y, 36, 26);
      if (sc.type === 0) { for (let i = 0; i < 34; i += 2) { const v = Math.round(10 + Math.sin((i + t * 0.3 + sc.ph) * 0.35) * 6 + Math.sin((i + sc.ph) * 1.7) * 3); rect(ctx, '#83D9A0', x + 1 + i, y + v, 2, 1); } }
      else if (sc.type === 1) { for (let i = 0; i < 6; i++) { const h = 4 + Math.round((Math.sin(t * 0.05 + i + sc.ph) + 1) * 8); rect(ctx, i % 2 ? '#E8C468' : '#7FA8E8', x + 3 + i * 5, y + 24 - h, 3, h); } }
      else { for (let i = 0; i < 5; i++) rect(ctx, '#3E5070', x + 3, y + 3 + i * 5, 10 + ((i * 7 + (t >> 4)) % 20), 2); }
    }
    for (const [lx, ly, k] of this.leds) rect(ctx, ((t >> 3) + k + lx) % 5 === 0 ? '#3A4A40' : ['#9EE07A', '#E8C468', '#E86A5A'][k], mo + lx, ly, 2, 2);
    ctx.drawImage(this.ground, par(camX, 1), 0);
  },
  shadow: '#141824',
};

window.STAGES = [market, rooftop, hq];
})();
