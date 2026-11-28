// Paper puppets for Monica and The Vendor (papercraft edition).
// Each fighter is a doll of printed cards (head, torso, pelvis, arms, legs, and swinging hair / apron / towel cards)
// printed with the papercraft kit (lib/paperkit-2d.js, MIT) as layered cut paper with a cut edge, and posed by
// rotating every card about its joint. Poses are keyed by the game's animation number and frame, so the fight logic,
// timing and hit boxes stay exactly as they were. Units: 1 unit = 1 logical pixel, y up, origin between the feet.
import * as P2 from './lib/paperkit-2d.js';

const D2R = Math.PI / 180;
let SHEET = null;

// ---------------------------------------------------------------- outlines (y up, pivot at 0,0)
function limb(len, w0, w1, { toe = 0, toeH = 0 } = {}) {   // a tapered card hanging down from its joint
  const pts = [], n = 8;
  for (let i = 0; i <= n; i++) { const a = Math.PI - (i / n) * Math.PI; pts.push([Math.cos(a) * w0 / 2, Math.sin(a) * w0 / 2]); }
  if (toe) { pts.push([w1 / 2, -len + toeH]); pts.push([w1 / 2 + toe, -len + toeH * 0.7]); pts.push([w1 / 2 + toe + 2, -len + 2]); pts.push([w1 / 2 + toe, -len]); pts.push([-w1 / 2 - 1, -len]); pts.push([-w1 / 2 - 1, -len + toeH]); }
  else for (let i = 0; i <= n; i++) { const a = -(i / n) * Math.PI; pts.push([Math.cos(a) * w1 / 2, -len + Math.sin(a) * w1 / 2]); }
  return pts;
}
function torsoShape(h, wBack, wFront, wTop) {               // profile torso standing up from the hip
  return [[-wBack, 0], [wFront, 0], [wFront + 1, h * 0.45], [wTop * 0.75 + 2, h * 0.92], [wTop * 0.3, h + 2], [-wTop * 0.55, h + 1], [-wBack - 1, h * 0.6]];
}
function blob(pts) { return P2.roughen(pts, P2.rng(3), { amp: 0.35, period: 10 }); }

// ---------------------------------------------------------------- the two dolls
// sk: skeleton in units. parts: id -> { pts, paint(P, far) }
function monicaDoll() {
  const C = { skin: '#9E6141', skinD: '#7A4630', skinL: '#BF7F57', hair: '#1A1F1E', hairL: '#475E54', hairD: '#0B0F0E', brand: '#079B3D', brandD: '#056A2B', brandL: '#1FB84F', forest: '#073F27', forestD: '#04261A', forestL: '#127344', lime: '#83D927', limeL: '#C8F77E', white: '#E2EEE0', whiteD: '#BDCCC2', whiteL: '#F4FFF0', lips: '#8A403A', iris: '#24140D', fx: '#DDF53F' };
  const sk = { hip: 84, torso: 44, neck: 3, shoulder: [1, 40], upper: 27, fore: 25, thigh: 42, shin: 43, hipJ: [1, -3] };
  const L = (P, sh, col, o) => P.layer(sh, col, o || {});
  const R = (x, y, w, h) => (g) => g.fillRect(x, y, w, h);
  return {
    id: 'monica', C, sk,
    parts: {
      torso: { pts: torsoShape(46, 10, 11, 13), paint(P) {
        P.fill(C.white); P.innerShade('#2b1a0e', { alpha: 0.25 });
        L(P, (g) => { g.beginPath(); g.moveTo(-11, 20); g.lineTo(3, 20); g.lineTo(6, 47); g.lineTo(-12, 47); g.closePath(); g.fill(); }, C.brand, { rim: 0.6 });       // jacket body panel
        L(P, (g) => { g.beginPath(); g.moveTo(5, 21); g.lineTo(12, 21); g.lineTo(11, 40); g.lineTo(7, 47); g.closePath(); g.fill(); }, C.brand);                        // front panel
        L(P, (g) => { g.lineWidth = 1.6; g.beginPath(); g.moveTo(4.5, 21); g.lineTo(7, 46); g.stroke(); g.beginPath(); g.moveTo(-11, 21); g.lineTo(5, 21); g.stroke(); }, C.lime, { shadow: 0.4 }); // lime piping
        L(P, R(-9, 42, 16, 6), C.forest, { rim: 0.5 });                                                                                                                 // stand collar
        L(P, R(-8, 46, 13, 1.6), C.lime, { shadow: 0.3 });                                                                                                              // collar lining
        L(P, R(8, 20, 3, 4), C.lime, { shadow: 0.4 });                                                                                                                  // pull tab
        L(P, R(-11, 0, 23, 6), C.forest, { rim: 0.4 }); L(P, R(1, 1, 5, 4), C.lime, { shadow: 0.4 });                                                                    // belt + clasp
        P.rim();
      } },
      head: { pts: blob([[-11, -1], [-3, -2], [2, 0], [8, 4], [10, 8], [12, 11], [11, 13], [12.5, 16], [10, 20], [9, 26], [2, 30], [-6, 30], [-12, 25], [-13, 14]]), paint(P, far, hurt) {
        P.fill(C.skin); P.innerShade('#2b1a0e', { alpha: 0.28 });
        L(P, (g) => { g.beginPath(); g.moveTo(-13, 9); g.lineTo(-12, 26); g.lineTo(-5, 31); g.lineTo(5, 31); g.lineTo(11, 27); g.lineTo(12, 22); g.lineTo(4, 23); g.lineTo(-1, 25); g.lineTo(-3, 16); g.lineTo(-8, 13); g.lineTo(-9, 8); g.closePath(); g.fill(); }, C.hair, { rim: 0.4 }); // hair
        L(P, (g) => { for (let i = 0; i < 9; i++) g.fillRect(-9 + (i % 3) * 2, 15 + Math.floor(i / 3) * 2.5, 1, 1); }, C.hairL, { shadow: 0, lip: 0, shade: 0 });    // undercut stubble
        L(P, (g) => { g.beginPath(); g.moveTo(-4, 27); g.quadraticCurveTo(4, 30, 10, 24); g.lineWidth = 1.2; g.stroke(); }, C.hairL, { shadow: 0, lip: 0, shade: 0 }); // sheen
        L(P, (g) => { g.beginPath(); g.ellipse(-4, 15, 2.6, 3.4, 0, 0, 7); g.fill(); }, C.skinD, { shadow: 0.6 });                                                       // ear
        L(P, (g) => { g.fillRect(-6.5, 12, 3, 5.5); }, C.white, { shadow: 0.6 }); L(P, R(-5.6, 16, 1.4, 1.4), C.lime, { shadow: 0, shade: 0 });                       // earpiece + LED
        if (hurt) L(P, (g) => { g.lineWidth = 1.2; g.beginPath(); g.moveTo(3, 17); g.lineTo(8, 16.5); g.stroke(); }, C.iris, { shadow: 0, lip: 0, shade: 0 });
        else { L(P, (g) => { g.beginPath(); g.moveTo(3, 17.5); g.quadraticCurveTo(6, 19.5, 9, 17); g.quadraticCurveTo(6, 15.5, 3, 17.5); g.fill(); }, C.whiteL, { shadow: 0.3, lip: 0 });
          L(P, (g) => { g.beginPath(); g.arc(6.6, 17.4, 1.4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(6.6, 17.8, 0.6, 0.6); }, C.iris, { shadow: 0, lip: 0, shade: 0 }); }
        L(P, (g) => { g.lineWidth = 1.1; g.beginPath(); g.moveTo(2.5, 20.5); g.lineTo(9.5, 20.8); g.stroke(); }, C.hairD, { shadow: 0, lip: 0, shade: 0 });           // brow
        L(P, (g) => { g.beginPath(); g.moveTo(6, 8); g.quadraticCurveTo(10, 7, 11.5, 9.5); g.quadraticCurveTo(9, 9.5, 6, 8); g.fill(); }, C.lips, { shadow: 0.3, lip: 0.5 }); // smirk
        L(P, (g) => { g.beginPath(); g.ellipse(4, 12.5, 2.4, 1.4, 0, 0, 7); g.fill(); }, C.skinL, { shadow: 0, lip: 0, shade: 0, alpha: 0.6 });                       // cheekbone light
        P.rim();
      } },
      pony: { pts: blob([[-2, 2], [3, 1], [2, -6], [-1, -14], [-5, -22], [-9, -27], [-10, -23], [-8, -15], [-6, -6]]), paint(P) {
        P.fill(C.hair); L(P, (g) => { g.lineWidth = 1; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(-3, -12, -8, -24); g.stroke(); }, C.hairL, { shadow: 0, lip: 0, shade: 0 });
        L(P, R(-3, -2, 6, 3), C.lime, { rim: 0.4 }); P.rim();
      } },
      pelvis: { pts: [[-11, 2], [11, 2], [12, -14], [-12, -14]], paint(P) { P.fill(C.forestL); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, R(-12, -2, 24, 4), C.forest); P.rim(); } },
      upperN: { pts: limb(27, 10, 8), paint(P) { P.fill(C.forest); L(P, (g) => { g.beginPath(); g.ellipse(0, -1, 6.5, 6, 0, 0, 7); g.fill(); }, C.white, { rim: 0.6 }); L(P, R(-4.5, -27, 9, 4), C.white, { rim: 0.4 }); P.rim(); } },
      upperF: { pts: limb(27, 10, 8), paint(P) { P.fill(C.forest); L(P, (g) => { g.beginPath(); g.ellipse(0, -1, 6.5, 6, 0, 0, 7); g.fill(); }, C.white, { rim: 0.6 }); L(P, R(-4.5, -27, 9, 4), C.white, { rim: 0.4 }); P.rim(); } },
      foreN: { pts: limb(26, 8, 9.5), paint(P) { P.fill(C.skin); P.innerShade('#2b1a0e', { alpha: 0.25 });
        L(P, R(-5, -14, 10, 7), C.white, { rim: 0.5 }); L(P, R(-3.5, -13, 7, 4.5), C.lime, { shadow: 0.3 }); L(P, (g) => { g.lineWidth = 0.8; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-2 + i * 2, -12); g.lineTo(-1 + i * 2, -10.5); g.lineTo(-2 + i * 2, -9); g.stroke(); } }, C.forest, { shadow: 0, lip: 0, shade: 0 });
        L(P, R(1.5, -14, 1.4, 1.4), C.fx, { shadow: 0, shade: 0 });                                                                                                      // Relay Bracer + pip
        L(P, (g) => { g.beginPath(); g.ellipse(0, -22, 5.2, 4.8, 0, 0, 7); g.fill(); }, C.forest, { rim: 0.5 }); L(P, R(-4, -17.5, 8, 2), C.brand, { shadow: 0.3 }); L(P, R(1, -25, 3.5, 5), C.whiteL, { shadow: 0.4 });
        P.rim(); } },
      foreF: { pts: limb(26, 8, 9.5), paint(P) { P.fill(C.skin); P.innerShade('#2b1a0e', { alpha: 0.25 });
        L(P, (g) => { g.beginPath(); g.ellipse(0, -22, 5.2, 4.8, 0, 0, 7); g.fill(); }, C.forest, { rim: 0.5 }); L(P, R(-4, -17.5, 8, 2), C.brand, { shadow: 0.3 }); L(P, R(1, -25, 3.5, 5), C.whiteL, { shadow: 0.4 });
        P.rim(); } },
      thighN: { pts: limb(43, 14, 11), paint(P) { P.fill(C.forestL); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, (g) => { g.fillRect(-1, -40, 2, 38); }, C.lime, { shadow: 0.4 }); L(P, R(-6, -44, 12, 7), C.forest, { rim: 0.5 }); P.rim(); } },
      thighF: { pts: limb(43, 14, 11), paint(P) { P.fill(C.forestL); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, R(-6, -44, 12, 7), C.forest, { rim: 0.5 }); P.rim(); } },
      shinN: { pts: limb(43, 11, 9, { toe: 9, toeH: 9 }), paint(P) { P.fill(C.forestL); P.innerShade('#2b1a0e', { alpha: 0.3 });
        L(P, (g) => { g.beginPath(); g.moveTo(-6, -16); g.lineTo(6, -16); g.lineTo(6, -34); g.lineTo(-6, -34); g.fill(); g.beginPath(); g.moveTo(-5.5, -34); g.lineTo(5.5, -34); g.lineTo(15, -39); g.lineTo(15.5, -42); g.lineTo(-5.5, -42); g.fill(); }, C.white, { rim: 0.7 });
        L(P, R(-1, -32, 2.2, 14), C.lime, { shadow: 0.4 }); L(P, R(-6, -36, 12, 2.4), C.brand, { shadow: 0.4 }); L(P, R(-6, -43, 22, 2.4), C.forest, { shadow: 0.3 }); P.rim(); } },
      shinF: { pts: limb(43, 11, 9, { toe: 9, toeH: 9 }), paint(P) { P.fill(C.forestL); P.innerShade('#2b1a0e', { alpha: 0.3 });
        L(P, (g) => { g.beginPath(); g.moveTo(-6, -16); g.lineTo(6, -16); g.lineTo(6, -34); g.lineTo(-6, -34); g.fill(); g.beginPath(); g.moveTo(-5.5, -34); g.lineTo(5.5, -34); g.lineTo(15, -39); g.lineTo(15.5, -42); g.lineTo(-5.5, -42); g.fill(); }, C.white, { rim: 0.7 });
        L(P, R(-1, -32, 2.2, 14), C.lime, { shadow: 0.4 }); L(P, R(-6, -36, 12, 2.4), C.brand, { shadow: 0.4 }); L(P, R(-6, -43, 22, 2.4), C.forest, { shadow: 0.3 }); P.rim(); } },
    },
  };
}
function vendorDoll() {
  const C = { skin: '#7B4A2E', skinD: '#5A3221', skinL: '#9A6440', hair: '#161110', hairL: '#433630', orange: '#A8441A', orangeD: '#6E2A0E', orangeL: '#D0642A', orangeH: '#EE8C48', brown: '#45281A', brownD: '#25150C', brownL: '#664028', cream: '#E8DABA', creamD: '#C8B898', creamL: '#FAF0D8', black: '#1D1816', blackL: '#302824', blackD: '#0E0B0A', lips: '#6A372F', iris: '#1C100A' };
  const sk = { hip: 86, torso: 46, neck: 3, shoulder: [0, 41], upper: 28, fore: 26, thigh: 43, shin: 43, hipJ: [1, -3] };
  const L = (P, sh, col, o) => P.layer(sh, col, o || {});
  const R = (x, y, w, h) => (g) => g.fillRect(x, y, w, h);
  return {
    id: 'vendor', C, sk,
    parts: {
      torso: { pts: torsoShape(47, 13, 13, 16), paint(P) {
        P.fill(C.orange); P.innerShade('#2b1a0e', { alpha: 0.3 });
        L(P, (g) => { g.beginPath(); g.moveTo(6, 47); g.lineTo(14, 47); g.lineTo(10, 34); g.closePath(); g.fill(); }, C.black, { shadow: 0.5 });                             // undershirt V
        L(P, (g) => { g.beginPath(); g.moveTo(-9, 48); g.lineTo(5, 48); g.lineTo(9, 38); g.lineTo(5, 44); g.lineTo(-9, 44); g.closePath(); g.fill(); }, C.cream, { rim: 0.4 }); // collar
        L(P, (g) => { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(11.5, 30 - i * 9, 1.2, 0, 7); g.fill(); } }, C.creamL, { shadow: 0.5, shade: 0 });             // buttons
        L(P, R(-10, 4, 9, 8), C.orangeL, { rim: 0.4 }); L(P, (g) => { g.lineWidth = 0.6; g.setLineDash([1.2, 1]); g.strokeRect(-9.5, 4.5, 8, 7); }, C.cream, { shadow: 0, lip: 0, shade: 0 }); // repair patch
        L(P, (g) => { g.beginPath(); g.moveTo(-7, 49); g.lineTo(5, 49); g.lineTo(9, 30); g.lineTo(6, 2); g.lineTo(-1, 2); g.lineTo(0, 30); g.closePath(); g.fill(); }, C.cream, { rim: 0.8 }); // towel over the near shoulder
        L(P, (g) => { g.fillRect(-1, 8, 7.4, 2.2); g.fillRect(-0.6, 4, 7, 2.2); }, C.orangeL, { shadow: 0.3 });
        L(P, (g) => { for (let i = 0; i < 6; i++) g.fillRect(-0.8 + i * 1.2, 0.5, 0.6, 2.2); }, C.creamD, { shadow: 0, lip: 0, shade: 0 });                              // fringe
        P.rim();
      } },
      head: { pts: blob([[-12, -1], [-4, -3], [3, -2], [9, 2], [12, 6], [13, 11], [12.5, 14], [13.5, 18], [11, 22], [11, 33], [9, 37], [-9, 37], [-12, 32], [-13, 20], [-14, 10]]), paint(P, far, hurt) {
        P.fill(C.skin); P.innerShade('#2b1a0e', { alpha: 0.3 });
        L(P, (g) => { g.beginPath(); g.moveTo(-12, 22); g.lineTo(-11, 37.5); g.lineTo(10, 37.5); g.lineTo(11, 25); g.lineTo(9, 24); g.lineTo(-6, 24); g.lineTo(-9, 20); g.closePath(); g.fill(); }, C.hair, { rim: 0.5 }); // flat-top high-top
        L(P, (g) => { for (let y = 26; y < 37; y += 2.4) for (let x = -10; x < 10; x += 2.4) g.fillRect(x + ((y / 2.4) % 2) * 1.2, y, 0.8, 0.8); }, C.hairL, { shadow: 0, lip: 0, shade: 0 }); // dot texture
        L(P, (g) => { g.lineWidth = 1; g.beginPath(); g.moveTo(-8, 25); g.lineTo(-2, 35); g.stroke(); }, C.skinL, { shadow: 0, lip: 0, shade: 0 });                       // shaved part line (his right)
        L(P, (g) => { g.beginPath(); g.moveTo(-10, 21); g.lineTo(-11, 6); g.lineTo(-4, -1); g.lineTo(6, -2); g.lineTo(11, 3); g.lineTo(10, 6); g.lineTo(3, 3); g.lineTo(-5, 6); g.lineTo(-7, 20); g.closePath(); g.fill(); }, C.hair, { shadow: 0.4 }); // chinstrap beard
        L(P, (g) => { g.beginPath(); g.ellipse(4, 0, 3.4, 2.6, 0, 0, 7); g.fill(); g.fillRect(6, 9.5, 6.5, 1.2); }, C.hair, { shadow: 0.3 });                            // goatee + moustache
        L(P, (g) => { g.beginPath(); g.moveTo(5, 8.5); g.lineTo(12.5, 9); g.lineTo(11.5, 6); g.lineTo(6, 6.5); g.closePath(); g.fill(); }, C.creamL, { shadow: 0.2, lip: 0 }); // the grin
        L(P, (g) => { g.beginPath(); g.ellipse(-4, 15, 2.8, 3.6, 0, 0, 7); g.fill(); }, C.skinD, { shadow: 0.6 });
        if (hurt) L(P, (g) => { g.lineWidth = 1.3; g.beginPath(); g.moveTo(3, 17); g.lineTo(9, 16.5); g.stroke(); }, C.iris, { shadow: 0, lip: 0, shade: 0 });
        else { L(P, (g) => { g.beginPath(); g.moveTo(3.5, 17); g.quadraticCurveTo(6.5, 18.6, 9.5, 17); g.quadraticCurveTo(6.5, 16, 3.5, 17); g.fill(); }, C.creamL, { shadow: 0.3, lip: 0 });
          L(P, (g) => { g.beginPath(); g.arc(7, 17.1, 1.3, 0, 7); g.fill(); }, C.iris, { shadow: 0, lip: 0, shade: 0 }); }
        L(P, (g) => { g.lineWidth = 1.6; g.beginPath(); g.moveTo(2.5, 20); g.lineTo(10, 20.5); g.stroke(); }, C.hair, { shadow: 0, lip: 0, shade: 0 });                // low flat brow (his right)
        L(P, (g) => { g.beginPath(); g.moveTo(10, 13); g.lineTo(14, 11.5); g.lineTo(12, 15); g.closePath(); g.fill(); }, C.skinD, { shadow: 0.4 });                      // broad nose
        P.rim();
      } },
      pelvis: { pts: [[-13, 2], [13, 2], [14, -14], [-14, -14]], paint(P) { P.fill(C.black); P.innerShade('#000', { alpha: 0.3 }); L(P, R(-14, -2, 28, 4), C.brownD); P.rim(); } },
      apron: { pts: [[-14, 2], [15, 2], [16, -38], [3, -34], [1, -38], [-12, -38]], paint(P) {
        P.fill(C.brown); P.innerShade('#000', { alpha: 0.3 });
        L(P, (g) => { g.lineWidth = 0.8; g.setLineDash([1.6, 1.2]); g.strokeRect(-11, -35, 25, 34); }, C.cream, { shadow: 0, lip: 0, shade: 0 });                       // saddle stitch
        L(P, R(-11, -20, 12, 10), C.brownL, { rim: 0.4 });                                                                                                                // front pocket
        L(P, (g) => { g.beginPath(); g.ellipse(-9, -6, 5, 4, 0, 0, 7); g.fill(); g.fillRect(-14, -9, 9, 9); }, C.black, { rim: 0.5 }); L(P, R(-14, -4, 9, 2.5), C.brownL); L(P, (g) => { g.beginPath(); g.arc(-9.5, -5, 1, 0, 7); g.fill(); }, C.cream); // money pouch (his right hip)
        L(P, R(-6, -10, 1.4, 3), C.orangeH, { shadow: 0.3 });
        P.rim();
      } },
      towel: { pts: [[-4, 2], [4, 2], [5, -26], [-3, -27]], paint(P) { P.fill(C.cream); L(P, R(-4, -22, 9, 2.2), C.orangeL); L(P, R(-4, -18, 9, 2.2), C.orangeL); L(P, (g) => { for (let i = 0; i < 6; i++) g.fillRect(-3 + i * 1.3, -27.5, 0.6, 2.5); }, C.creamD, { shadow: 0, lip: 0, shade: 0 }); P.rim(); } },
      upperN: { pts: limb(28, 12, 10), paint(P) { P.fill(C.orange); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, R(-6, -24, 12, 5), C.cream, { rim: 0.5 }); L(P, R(-6, -28, 12, 4), C.skin); P.rim(); } },
      upperF: { pts: limb(28, 12, 10), paint(P) { P.fill(C.orange); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, R(-6, -24, 12, 5), C.cream, { rim: 0.5 }); L(P, R(-6, -28, 12, 4), C.skin); P.rim(); } },
      foreN: { pts: limb(27, 10, 11), paint(P) { P.fill(C.skin); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, R(-5, -15, 10, 3), C.brownL, { shadow: 0.4 });                // leather band (his right)
        L(P, (g) => { g.beginPath(); g.ellipse(0, -22.5, 6, 5.5, 0, 0, 7); g.fill(); }, C.cream, { rim: 0.6 }); L(P, R(-5, -21, 10, 2), C.orangeL, { shadow: 0.3 }); P.rim(); } },
      foreF: { pts: limb(27, 10, 11), paint(P) { P.fill(C.skin); P.innerShade('#2b1a0e', { alpha: 0.3 }); L(P, (g) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? C.cream : C.blackD; g.beginPath(); g.arc(-4 + i * 2, -14.5, 1, 0, 7); g.fill(); } }, C.black, { shadow: 0.3 }); // beads (his left)
        L(P, (g) => { g.beginPath(); g.ellipse(0, -22.5, 6, 5.5, 0, 0, 7); g.fill(); }, C.cream, { rim: 0.6 }); L(P, R(-5, -21, 10, 2), C.orangeL, { shadow: 0.3 }); P.rim(); } },
      thighN: { pts: limb(44, 16, 12), paint(P) { P.fill(C.blackL); P.innerShade('#000', { alpha: 0.3 }); L(P, R(-6, -30, 10, 11), C.black, { rim: 0.5 }); P.rim(); } },
      thighF: { pts: limb(44, 16, 12), paint(P) { P.fill(C.blackL); P.innerShade('#000', { alpha: 0.3 }); P.rim(); } },
      shinN: { pts: limb(43, 12, 11, { toe: 10, toeH: 11 }), paint(P) { P.fill(C.blackL); P.innerShade('#000', { alpha: 0.3 }); L(P, R(-7, -22, 14, 4), C.black, { rim: 0.4 });
        L(P, (g) => { g.beginPath(); g.moveTo(-6.5, -25); g.lineTo(6, -25); g.lineTo(7, -33); g.lineTo(17, -36); g.lineTo(17.5, -40); g.lineTo(-6.5, -40); g.closePath(); g.fill(); }, C.brown, { rim: 0.6 });
        L(P, (g) => { g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(1 + i * 2.6, -27 - i * 2); g.lineTo(4 + i * 2.6, -29 - i * 2); g.stroke(); } }, C.orangeL, { shadow: 0.2 });
        L(P, R(-7, -43, 25, 3.5), C.cream, { rim: 0.5 }); L(P, R(10, -38, 7, 3), C.brownL); P.rim(); } },
      shinF: { pts: limb(43, 12, 11, { toe: 10, toeH: 11 }), paint(P) { P.fill(C.blackL); P.innerShade('#000', { alpha: 0.3 }); L(P, R(-7, -22, 14, 4), C.black, { rim: 0.4 });
        L(P, (g) => { g.beginPath(); g.moveTo(-6.5, -25); g.lineTo(6, -25); g.lineTo(7, -33); g.lineTo(17, -36); g.lineTo(17.5, -40); g.lineTo(-6.5, -40); g.closePath(); g.fill(); }, C.brown, { rim: 0.6 });
        L(P, R(-7, -43, 25, 3.5), C.cream, { rim: 0.5 }); P.rim(); } },
    },
  };
}

// ---------------------------------------------------------------- printing
function printDoll(doll, ppu) {
  const out = {};
  let seed = doll.id === 'monica' ? 101 : 201;
  for (const [id, part] of Object.entries(doll.parts)) {
    const variants = id === 'head' ? [['n', false], ['hurt', true]] : [['n', false]];
    out[id] = {};
    for (const [vk, hurt] of variants) {
      const pr = P2.printCard(part.pts, { pxPerUnit: ppu, sheet: SHEET, seed: seed++, paint: (P) => part.paint(P, false, hurt), tooth: 0.35 });
      // far copy: the same card in the shade of the body (limbs on the far side read darker)
      const far = document.createElement('canvas'); far.width = pr.canvas.width; far.height = pr.canvas.height;
      const fg = far.getContext('2d'); fg.drawImage(pr.canvas, 0, 0); fg.globalCompositeOperation = 'source-atop'; fg.fillStyle = 'rgba(38,22,12,0.30)'; fg.fillRect(0, 0, far.width, far.height);
      out[id][vk] = { canvas: pr.canvas, far, box: pr.box };
    }
  }
  return out;
}

// ---------------------------------------------------------------- poses
// a pose: l lean (deg, + forward), h head tilt, an / af near / far arm [shoulder, elbow], ln / lf near / far leg [hip, knee],
// r whole-body rotation (deg, - = falling backward), dy lift (units), air: true = not pinned to the floor
const J = ['l', 'h', 'an0', 'an1', 'af0', 'af1', 'ln0', 'ln1', 'lf0', 'lf1', 'r', 'dy'];
function flat(p) { return { l: p.l || 0, h: p.h || 0, an0: (p.an || [0, 0])[0], an1: (p.an || [0, 0])[1], af0: (p.af || [0, 0])[0], af1: (p.af || [0, 0])[1], ln0: (p.ln || [0, 0])[0], ln1: (p.ln || [0, 0])[1], lf0: (p.lf || [0, 0])[0], lf1: (p.lf || [0, 0])[1], r: p.r || 0, dy: p.dy || 0, air: !!p.air, hurt: !!p.hurt }; }
const S = (base, o) => { const r = { ...base, ...o }; return r; };

function poseBook(id) {
  const V = id === 'vendor';
  const ST = V ? { l: 10, h: 3, an: [28, 128], af: [48, 58], ln: [-24, -20], lf: [28, -26] } : { l: 8, h: -2, an: [30, 122], af: [62, 76], ln: [-17, -14], lf: [22, -20] };
  const CR = S(ST, { l: 18, ln: [32, -112], lf: [78, -98] });
  const GD = S(ST, { l: 10, h: 8, an: [72, 138], af: [88, 128] });
  const TUCK = S(ST, { l: 4, an: [55, 110], af: [80, 70], ln: [58, -100], lf: [82, -76], air: true });
  const FALL = { l: -6, h: -15, an: [-40, 30], af: [50, 30], ln: [30, -40], lf: [10, -25], r: -40, air: true, hurt: true };
  const LIE = { l: 0, h: -10, an: [150, 10], af: [130, 20], ln: [8, -12], lf: [22, -36], r: -90, hurt: true };
  const hit = (k) => S(ST, { l: -12 - k * 9, h: -12 - k * 5, an: [10 - k * 15, 90 - k * 25], af: [30 - k * 20, 60 - k * 20], hurt: true });
  const low = (k) => S(ST, { l: 22 + k * 6, h: 18, an: [20, 70], af: [40, 60], hurt: true });
  const crh = (k) => S(CR, { l: -8 - k * 6, h: -12, hurt: true });
  const walk = (dir) => Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 * dir, s = Math.sin(a), c = Math.cos(a);
    return S(ST, { ln: [-17 + 16 * s, -14 - 16 * Math.max(0, -c)], lf: [22 - 16 * s, -20 - 16 * Math.max(0, c)], dy: Math.abs(s) * 1.5 }); });
  const B = {
    0: [0, -1, -2, -1].map((dy, i) => S(ST, { dy, an: [ST.an[0] + i % 2, ST.an[1]] })),
    5: [ST], 6: [CR],
    10: [S(ST, { ln: [10, -60], lf: [50, -60] }), S(CR, { l: 14 }), CR], 11: [CR], 12: [CR, S(ST, { ln: [10, -60], lf: [50, -60] }), ST],
    20: walk(1), 21: walk(-1),
    40: [S(CR, { l: 10 }), S(ST, { ln: [20, -70], lf: [45, -70] }), S(ST, { ln: [-10, -10], lf: [10, -10] })],
    41: [TUCK, TUCK, TUCK], 42: [S(TUCK, { l: 12 }), S(TUCK, { l: 14 }), S(TUCK, { l: 12 })], 43: [S(TUCK, { l: -6 }), S(TUCK, { l: -8 }), S(TUCK, { l: -6 })],
    44: [S(ST, { ln: [10, -40], lf: [30, -30], air: true })], 45: [S(ST, { l: 12, ln: [0, -40], lf: [35, -30], air: true })], 46: [S(ST, { l: -6, ln: [15, -40], lf: [30, -30], air: true })],
    47: [S(CR, { l: 12 }), S(ST, { ln: [10, -50], lf: [40, -50] }), ST],
    100: V ? walk(1).map((p) => S(p, { l: 22, an: [10, 90], af: [40, 70] })) : [S(ST, { l: 14 }), S(ST, { l: 28, an: [-30, 40], af: [-20, 30], ln: [-40, -20], lf: [45, -35] }), S(ST, { l: 30, an: [-35, 40], af: [-25, 30], ln: [-45, -30], lf: [55, -20] }), S(ST, { l: 26, ln: [-30, -40], lf: [40, -30] }), S(ST, { l: 16 }), ST],
    105: [S(ST, { l: -10, ln: [20, -60], lf: [40, -50], air: true }), S(ST, { l: -12, ln: [25, -70], lf: [45, -60], air: true }), S(ST, { l: -8, ln: [10, -30], lf: [25, -30], air: true })],
    120: [GD], 130: [GD], 140: [GD], 121: [S(CR, { h: 8, an: [72, 138], af: [88, 128] })], 131: [S(CR, { h: 8, an: [72, 138], af: [88, 128] })], 141: [S(CR, { h: 8, an: [72, 138], af: [88, 128] })],
    150: [S(GD, { l: 2 }), S(GD, { l: 4 })], 152: [S(CR, { l: 8, h: 8, an: [72, 138], af: [88, 128] }), S(CR, { l: 10, h: 8, an: [72, 138], af: [88, 128] })],
    5000: [hit(0), hit(0), hit(0), S(ST, { l: 0 })], 5001: [hit(1), hit(1), hit(0), ST], 5002: [hit(2), hit(2), hit(1), ST],
    5005: [hit(0), ST], 5006: [hit(1), ST], 5007: [hit(1), ST],
    5010: [low(0), low(0), low(0), ST], 5011: [low(1), low(1), low(0), ST], 5012: [low(2), low(2), low(1), ST], 5015: [low(0), ST], 5016: [low(1), ST], 5017: [low(1), ST],
    5020: [crh(0), CR], 5021: [crh(1), CR], 5022: [crh(2), CR], 5025: [CR], 5026: [CR], 5027: [CR],
    5030: [FALL], 5035: [FALL], 5040: [S(TUCK, { hurt: false })], 5050: [S(FALL, { r: -70 })], 5060: [S(FALL, { r: -82 })],
    5100: [LIE], 5101: [S(LIE, { r: -80, air: true })], 5160: [S(LIE, { r: -84 })], 5170: [LIE], 5110: [LIE], 5150: [S(LIE, { h: -20 })],
    5120: [LIE, { l: 20, h: 0, an: [40, 60], af: [-20, 40], ln: [80, -130], lf: [95, -120], r: -40 }, S(CR, { l: 22 }), ST],
    170: [S(ST, { l: 30, h: 25, an: [-5, 10], af: [5, 10], ln: [-5, -10], lf: [5, -15] })],
    175: [ST],
    820: [S(ST, { l: -10, h: -10, hurt: true }), S(ST, { l: -20, r: -20, dy: 20, air: true, hurt: true }), S(FALL, { r: -100, dy: 50 }), S(FALL, { r: -150, dy: 60 }), S(FALL, { r: -200, dy: 40 }), S(FALL, { r: -90, dy: 10 })],
    800: [S(ST, { l: 15, an: [80, 10], af: [80, 10] }), S(ST, { l: 18, an: [85, 20], af: [85, 20] }), S(ST, { l: -5, an: [140, 60], af: [140, 60] }), S(ST, { l: -20, an: [170, 40], af: [170, 40] }), S(ST, { l: 25, an: [90, 0], af: [90, 0], ln: [-30, -5] }), ST],
  };
  if (!V) Object.assign(B, {
    200: [ST, S(ST, { af: [75, 95] }), S(ST, { l: 12, af: [92, 0], an: [35, 125] }), S(ST, { af: [70, 60] })],
    210: [ST, S(ST, { l: 0, an: [10, 135] }), S(ST, { l: 10, lf: [30, -24] }), S(ST, { l: 22, an: [90, 0], af: [30, 110], ln: [-30, -6], lf: [30, -16] }), S(ST, { l: 10, an: [50, 90] })],
    230: [ST, S(ST, { l: 0, lf: [95, -125] }), S(ST, { l: -8, lf: [95, -4], ln: [-5, -8] }), S(ST, { lf: [60, -80] })],
    240: [ST, S(ST, { l: -10, lf: [60, -110] }), S(ST, { l: -25, lf: [110, -130], ln: [0, -5] }), S(ST, { l: -35, lf: [120, 0], ln: [-5, 0], an: [20, 100], af: [-30, 40] }), S(ST, { l: -10, lf: [60, -80] })],
    400: [CR, S(CR, { ln: [60, -120] }), S(CR, { l: 10, ln: [88, -4], lf: [45, -112] }), S(CR, { ln: [50, -90] })],
    600: [TUCK, S(TUCK, { lf: [100, -125] }), S(TUCK, { l: -25, lf: [102, 0], ln: [30, -90], an: [20, 90], af: [-20, 30] }), S(TUCK, { l: -20, lf: [90, -10], ln: [30, -90] })],
    181: [ST, S(ST, { l: -4, an: [120, 40] }), S(ST, { l: -6, h: -10, an: [175, 10], af: [60, 90] }), S(ST, { l: -6, h: -12, an: [178, 0], af: [60, 90] }), S(ST, { l: -6, h: -10, an: [175, 10], af: [60, 90] }), S(ST, { l: -4, an: [170, 20] })],
    3000: [ST, S(CR, { l: 20 }), S(CR, { l: 26, an: [-20, 60] }), S(ST, { l: 28, an: [-30, 40], af: [-20, 30], ln: [-40, -20], lf: [45, -35] }), S(ST, { l: 30, ln: [-45, -30], lf: [55, -20] }), S(ST, { l: 30, ln: [-40, -30], lf: [50, -20] }),
      S(ST, { l: 30, an: [-30, 40], af: [-20, 30], ln: [-45, -25], lf: [55, -25] }), S(ST, { l: 18 }), S(ST, { l: 20, af: [92, 0] }), S(ST, { l: 22, an: [92, 0], af: [30, 110] }), S(ST, { l: -20, lf: [110, 0] }), S(ST, { l: 20, af: [92, 0] }),
      S(ST, { l: 6, an: [60, 120], ln: [20, -90], lf: [40, -80] }), S(ST, { l: -14, h: -12, an: [172, 0], af: [50, 80], ln: [10, -60], lf: [60, -90], air: true }), S(CR, { l: 12 }), ST],
  });
  if (V) Object.assign(B, {
    200: [ST, S(ST, { l: 14, h: 10, af: [70, 80] }), S(ST, { l: 20, h: 12, af: [92, 0] }), S(ST, { l: 12, af: [60, 60] })],
    210: [ST, S(ST, { l: -10, an: [168, 40] }), S(ST, { l: -6, an: [175, 50] }), S(ST, { l: 28, h: 10, an: [96, 0], af: [20, 90], ln: [-30, -10] }), S(ST, { l: 14, an: [60, 60] })],
    230: [ST, S(ST, { lf: [62, -100] }), S(ST, { l: -6, lf: [58, -4] }), S(ST, { lf: [40, -60] })],
    240: [ST, S(ST, { l: -8, lf: [55, -110] }), S(ST, { l: -20, lf: [90, -120] }), S(ST, { l: -28, lf: [98, 0], an: [100, 20], af: [-60, 10] }), S(ST, { l: -10, lf: [50, -70] })],
    400: [CR, S(CR, { an: [20, 135] }), S(CR, { l: 26, an: [82, 0] }), S(CR, { an: [40, 90] })],
    600: [S(TUCK, { an: [168, 30], af: [168, 30] }), S(TUCK, { an: [175, 20], af: [175, 20] }), S(TUCK, { l: 25, an: [60, 10], af: [60, 10] }), S(TUCK, { l: 20, an: [40, 20], af: [40, 20] })],
    181: [ST, S(ST, { l: -6, h: -6, an: [80, 140], af: [80, 140] }), S(ST, { l: -8, h: -10, an: [95, 150], af: [95, 150] }), S(ST, { l: -8, h: -10, an: [100, 155], af: [100, 155] }), S(ST, { l: -6, h: -8, an: [95, 150], af: [95, 150] }), S(ST, { l: -6, h: -6, an: [80, 140], af: [80, 140] })],
    1100: [S(CR, { l: -6 }), S(CR, { l: 30, an: [-10, 80] }), S(ST, { l: 36, h: 12, an: [-20, 60], af: [60, 90], ln: [-40, -20], lf: [45, -35] }), S(ST, { l: 38, h: 12, ln: [-45, -30], lf: [55, -20] }), S(ST, { l: 30, h: 10, an: [96, 0], ln: [-35, -10] }), S(ST, { l: 10, an: [60, 60] }), ST],
    3100: [ST, S(ST, { l: -10, an: [160, 40] }), S(ST, { l: -10, an: [170, 50], af: [160, 40] }), S(ST, { l: -14, h: -12, an: [120, 30], af: [120, 30] }), S(ST, { l: -16, h: -14, an: [100, 150], af: [100, 150] }), S(ST, { l: -16, h: -14, an: [100, 150], af: [100, 150] }),
      S(ST, { l: 34, h: 12, ln: [-45, -30], lf: [55, -20] }), S(ST, { l: 36, h: 12, ln: [-45, -30], lf: [55, -20] }), S(ST, { l: 28, an: [96, 0], af: [30, 110] }), S(ST, { l: 28, af: [96, 0], an: [30, 110] }), S(ST, { l: 30, an: [96, 0], af: [30, 110] }),
      S(ST, { l: -12, an: [172, 30], af: [172, 30] }), S(ST, { l: 30, h: 12, an: [60, 10], af: [60, 10] }), S(ST, { l: 28, an: [50, 20], af: [50, 20] }), S(ST, { l: 12 }), ST],
    3200: [ST, S(ST, { l: 4, an: [20, 100], af: [20, 100] }), S(ST, { l: -4, an: [100, 150], af: [100, 150] }), S(ST, { l: -10, h: -16, an: [110, 160], af: [110, 160] }), S(ST, { l: -10, h: -16, an: [115, 160], af: [115, 160] }), S(ST, { l: -8, h: -12, an: [100, 150], af: [100, 150] }), S(ST, { l: -4, an: [60, 120], af: [60, 120] }), ST],
  });
  const book = {};
  for (const k in B) book[k] = B[k].map(flat);
  book.__stance = flat(ST);
  return book;
}

// ---------------------------------------------------------------- the puppet
const dolls = {};
export function build() {
  SHEET = P2.paperSheet({ size: 256, color: '#f3ead9', seed: 7 });
  for (const make of [monicaDoll, vendorDoll]) {
    const d = make();
    d.print = printDoll(d, 2.6);        // fight scale (drawn at 2 device px per unit)
    d.big = printDoll(d, 5);            // menu scale (2x)
    d.poses = poseBook(d.id);
    dolls[d.id] = d;
  }
  return dolls;
}
export function doll(id) { return dolls[id]; }

function targetPose(d, act, elem) {
  const list = d.poses[act];
  if (!list) return d.poses.__stance;
  return list[Math.min(elem, list.length - 1)];
}
export function newState() { return { cur: null, sway: 0, swayV: 0, lastX: 0 }; }

// ease every joint toward the frame's pose (fast, with a little spring) so cards rotate instead of popping
export function step(state, id, act, elem, x, facing = 1) {
  const d = dolls[id]; if (!d) return;
  const tgt = targetPose(d, act, elem);
  if (!state.cur) state.cur = { ...tgt };
  const c = state.cur;
  for (const k of J) {
    let diff = tgt[k] - c[k];
    if (k === 'r') { while (diff > 180) diff -= 360; while (diff < -180) diff += 360; }
    c[k] += diff * (k === 'dy' ? 0.5 : 0.55);
  }
  c.air = tgt.air; c.hurt = tgt.hurt;
  let vx = (x - state.lastX) * facing; state.lastX = x; if (Math.abs(vx) > 20) vx = 0;
  state.swayV += (Math.max(-6, Math.min(6, -vx * 1.6)) - state.sway) * 0.18; state.swayV *= 0.8; state.sway = Math.max(-8, Math.min(8, state.sway + state.swayV));
}

// world-space joint chain for the current pose (units, y up, origin at the hip before grounding)
function chain(d, p, sway) {
  const sk = d.sk, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const L = [], hip = [0, 0];
  const torsoA = -p.l * D2R;                                   // + lean = forward = clockwise
  const sh = rot(sk.shoulder[0], sk.shoulder[1], torsoA), neck = rot(0, sk.torso + sk.neck, torsoA);
  const arm = (s0, s1, key) => { const a0 = torsoA + s0 * D2R, a1 = a0 + s1 * D2R; const ex = sh[0] + Math.sin(a0) * sk.upper, ey = sh[1] - Math.cos(a0) * sk.upper; L.push({ part: 'upper' + key, x: sh[0], y: sh[1], a: a0 }, { part: 'fore' + key, x: ex, y: ey, a: a1 }); return [ex + Math.sin(a1) * sk.fore, ey - Math.cos(a1) * sk.fore]; };
  const leg = (h0, k1, key) => { const hj = [sk.hipJ[0], sk.hipJ[1]]; const a0 = h0 * D2R, a1 = a0 + k1 * D2R; const kx = hj[0] + Math.sin(a0) * sk.thigh, ky = hj[1] - Math.cos(a0) * sk.thigh; L.push({ part: 'thigh' + key, x: hj[0], y: hj[1], a: a0 }, { part: 'shin' + key, x: kx, y: ky, a: a1 }); return [kx + Math.sin(a1) * sk.shin, ky - Math.cos(a1) * sk.shin]; };
  const out = {};
  out.armF = arm(p.af0, p.af1, 'F'); out.legF = leg(p.lf0, p.lf1, 'F');
  out.list = L.splice(0);
  out.legN = leg(p.ln0, p.ln1, 'N'); out.armN = arm(p.an0, p.an1, 'N');
  out.near = L.splice(0);
  out.torso = { part: 'torso', x: 0, y: 0, a: torsoA };
  out.pelvis = { part: 'pelvis', x: 0, y: 0, a: 0 };
  out.head = { part: 'head', x: neck[0], y: neck[1], a: torsoA - p.h * D2R };
  const hd = out.head.a, pv = rot(-6, 24, hd);
  out.pony = { part: 'pony', x: neck[0] + pv[0], y: neck[1] + pv[1], a: hd - 0.25 + sway * 0.05 + Math.sin(Date.now() / 900) * 0.03 };
  out.apron = { part: 'apron', x: 0, y: 0, a: Math.max(-0.5, Math.min(0.5, sway * 0.05 + (p.lf0 > 40 ? -(p.lf0 - 40) * D2R * 0.5 : 0))) };
  const tw = rot(-2, 40, torsoA); out.towel = { part: 'towel', x: tw[0], y: tw[1], a: torsoA + sway * 0.05 };
  return out;
}
// the lowest point of the body, to pin the feet to the floor
function lowest(d, c, R) {
  const rot = (x, y) => [x * Math.cos(R) - y * Math.sin(R), x * Math.sin(R) + y * Math.cos(R)];
  let lo = Infinity;
  const feet = [c.legF, c.legN].map(([x, y]) => [x, y - 3]);
  const pts = [...feet, [0, -14], [c.head.x, c.head.y + 30], [c.head.x, c.head.y], c.armF, c.armN];
  for (const [x, y] of pts) { const q = rot(x, y); lo = Math.min(lo, q[1]); }
  return lo;
}

// draw the puppet with its feet (axis) at (bx, by) in the current canvas transform's logical units
export function draw(ctx, state, id, bx, by, facing, { big = false, pop = 1, alpha = 1 } = {}) {
  const d = dolls[id]; if (!d || !state.cur) return;
  const p = state.cur, prints = big ? d.big : d.print;
  const c = chain(d, p, state.sway);
  const R = p.r * D2R;
  const lo = lowest(d, c, R);
  const hipY = p.air ? d.sk.hip + p.dy : -lo + p.dy;             // pinned: lowest point on the floor
  const parent = ctx.getTransform();
  const rotPt = (x, y) => [x * Math.cos(R) - y * Math.sin(R), x * Math.sin(R) + y * Math.cos(R)];
  const card = (j, far) => {
    const set = prints[j.part]; if (!set) return;
    const v = j.part === 'head' && p.hurt ? set.hurt || set.n : set.n;
    const [wx, wy] = rotPt(j.x, j.y), a = j.a + R;
    const jx = wx, jy = wy + hipY;
    // local (u, v) y-down card space -> logical screen; pop squashes toward the floor (a card folding up)
    const cos = Math.cos(a), sin = Math.sin(a), f = facing;
    const m = new DOMMatrix([f * cos, -sin * pop, f * sin, cos * pop, bx + f * jx, by - jy * pop]);
    ctx.setTransform(parent.multiply(m));
    const b = v.box;
    ctx.drawImage(far ? v.far : v.canvas, b.x0, -b.y1, b.w, b.h);
  };
  ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
  if (prints.pony) card(c.pony, false);
  for (const j of c.list) card(j, true);                         // far arm and leg
  if (prints.towel) { const t = c.towel; card({ ...t, x: t.x - 11, y: t.y + 2, part: 'towel' }, true); }   // towel tail down the back
  card(c.pelvis); card(c.torso);
  card(c.head);
  const near = c.near; card(near[0]); card(near[1]);             // near leg
  if (prints.apron) card(c.apron);
  card(near[2]); card(near[3]);                                  // near arm
  ctx.restore(); ctx.setTransform(parent);
}

// a head-and-shoulders portrait (HUD, select tiles): the head card printed big
export function portrait(ctx, id, x, y, size, { facing = 1, hurt = false } = {}) {
  const d = dolls[id]; if (!d) return;
  const v = hurt ? d.big.head.hurt : d.big.head.n, b = v.box, t = d.big.torso.n, s = size / (b.h * 1.25);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
  ctx.translate(x + size / 2, y + size * 0.84); ctx.scale(facing * s, s);
  ctx.drawImage(t.canvas, t.box.x0 - 2, -t.box.y1 + d.sk.torso + 4, t.box.w, t.box.h);   // shoulders
  ctx.drawImage(v.canvas, b.x0 - 1, -b.y1, b.w, b.h);                                    // head, neck at the bottom of the box
  ctx.restore();
}
