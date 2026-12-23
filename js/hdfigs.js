'use strict';
/* ==========================================================
   Figuren im HD-Pixel-Stil (Renderer: hd.js)
   Blick nach rechts, Ursprung = Boden unter der Figur, y nach oben negativ.
   Jede Figur besteht aus Körpern mit Tiefe; Licht, Schatten und die eine
   gemeinsame Kontur rechnet der Renderer über die ganze Figur.
   ========================================================== */
const { ball, cap, plate, dBall, dRing, dCap, dPoly, mat: hmat, local: hlocal } = HD;
const hdAfter = [];   // alte Requisiten, die nach dem Rendern aufgemalt werden

const C = {
  white: hmat('c_white', '#ffffff', { min: 3.2, dith: 0 }), pupil: hmat('c_pupil', '#17121c', { min: 1, dith: 0 }), glint: hmat('c_glint', '#ffffff', { em: 1 }),
  line: hmat('c_line', '#3d2620', { min: 1, dith: 0 }), bead: hmat('c_bead', '#18131d', { gloss: .3, dith: 0 }), spark: hmat('c_spark', '#fff7cf', { em: 1 }),
  black: hmat('c_black', '#221e28', { min: .8, dith: 0 }), metal: hmat('c_metal', '#d6d6e0', { gloss: .12, dith: .3 }), metalD: hmat('c_metalD', '#8f90a0', { dith: .3 }),
  pink: hmat('c_pink', '#ff6f9c', { min: 2.5, dith: 0 }), red: hmat('c_red', '#ff5a5a', { min: 3, dith: 0 }),
};
const rgbOf = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hexOf = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shadeHex = (h, k, w) => hexOf(rgbOf(h).map(v => v * k + (w || 0)));
const liftDark = h => { const c = rgbOf(h), mx = Math.max(c[0], c[1], c[2]); return mx < 72 ? hexOf(c.map(v => v * 72 / Math.max(1, mx) + 4)) : h; };

/* Perlenauge auf einer Oberfläche (zs = Tiefe der Oberfläche dort) */
function aEye(x, y, r, kind, zs) {
  const k = kind || 'open', zm = zs + 3;
  if (k === 'open' || k === 'angry') { ball(x, y, r, r * 1.12, C.bead, zs - r * .35, r * .9); dBall(x - r * .3, y - r * .45, Math.max(.5, r * .34), Math.max(.5, r * .34), C.glint, zs + r + 2, 0, C.bead); if (k === 'angry') dCap(x - r * 1.4, y - r * 2, x + r * 1.3, y - r * 1.25, .42, C.bead, zm); }
  else if (k === 'happy') { dCap(x - r, y + .5, x, y - r * .8, .4, C.bead, zm); dCap(x, y - r * .8, x + r, y + .5, .4, C.bead, zm); }
  else if (k === 'pain') { dCap(x - r, y - r * .8, x + r * .6, y, .38, C.bead, zm); dCap(x + r * .6, y, x - r, y + r * .8, .38, C.bead, zm); }
  else if (k === 'dizzy') { dRing(x, y, r + .6, r + .6, .55, C.bead, zm); dBall(x, y, .5, .5, C.bead, zm); }
  else if (k === 'x') { dCap(x - r, y - r, x + r, y + r, .38, C.bead, zm); dCap(x - r, y + r, x + r, y - r, .38, C.bead, zm); }
  else dCap(x - r, y + .2, x + r, y + .2, .4, C.bead, zm);
}
const sdep = (dx, dy, rx, ry, z, th) => z + th * Math.sqrt(Math.max(0, 1 - dx * dx / (rx * rx) - dy * dy / (ry * ry)));
/* Kette aus Kapseln */
function capChain(pts, r0, r1, m, z0, z1) { const n = pts.length - 1; for (let i = 0; i < n; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n), m, lerp(z0, z1, i / n), lerp(z0, z1, (i + 1) / n)); }

/* ================= Menschen ================= */
let HMN = 0;
function HM(s) {
  if (s._m) return s._m; const id = 'h' + (HMN++) + '_', o = {}, mk = (k, col, op) => o[k] = hmat(id + k, col, op);
  mk('skin', s.skin, { dith: .45 }); mk('skinD', s.skinD, { dith: .3 }); mk('skinL', s.skinL, { dith: .3 }); mk('blush', s.blush, { dith: .3 });
  const top = liftDark(s.top), bot = liftDark(s.bot);
  mk('top', top, { gloss: .02, dith: .55, noise: .2 }); mk('trim', shadeHex(top, .62, 70), { dith: .3 }); mk('topD', shadeHex(top, .68), { dith: .3 });
  mk('bot', bot, { dith: .7, noise: .3 }); mk('hem', shadeHex(bot, .7), { dith: .3 }); mk('botL', shadeHex(bot, .75, 75), { dith: .3 });
  mk('shoe', liftDark(s.shoe), { gloss: .03, dith: .35 }); mk('shoeD', shadeHex(liftDark(s.shoe), .78), { dith: .3 }); mk('sole', s.sole === '#f2f2f2' ? '#f0f0f4' : '#9a9cab', { dith: .3 });
  mk('sock', '#f1f1f4', { dith: .4 }); mk('stripe', '#2c2d38', { dith: .2 });
  mk('hair', liftDark(s.hair), { gloss: .035, dith: .8, noise: .3 }); mk('hairL', shadeHex(liftDark(s.hair), 1.25, 12), { min: 3, dith: .3 });
  if (s.beard) { mk('beard', s.beard, { dith: 1, noise: .7 }); mk('stub', hexOf(rgbOf(s.skin).map((v, i) => v * .72 + rgbOf(s.beard)[i] * .2)), { dith: 1.3, noise: 1 }); }
  mk('iris', s.eye, { min: 2.2, dith: 0 }); mk('mouth', s.lips ? '#a8344c' : '#7a2f33', { min: 1.5, dith: 0 }); mk('lip', '#d86a80', { min: 2.5, dith: 0 }); mk('teeth', '#fffdf6', { min: 3.4, dith: 0 });
  mk('brow', shadeHex(liftDark(s.hair), .62), { min: 1.5, dith: 0 });
  if (s.earring) mk('ring', s.earring, { gloss: .25, min: 2.5, dith: 0 });
  if (s.glasses) { mk('frame', '#3a3b47', { gloss: .1, min: 1.2, dith: 0 }); mk('lens', '#cfe8fb', { min: 4, dith: 0 }); }
  if (s.shades) { mk('shade', '#ff8424', { gloss: .16, min: 2.6, dith: .2 }); mk('shadeD', '#c9501a', { min: 2, dith: 0 }); mk('frame', '#2a2a32', { min: 1, dith: 0 }); }
  if (s.bik) { mk('bik', s.bik, { dith: .4 }); mk('bikD', s.bikD, { dith: .3 }); }
  if (s.kind === 'apron') mk('apron', '#34343f', { dith: .5 });
  mk('zip', '#e3b94a', { gloss: .2, dith: .2 }); mk('cord', '#f4f4f6', { min: 3, dith: 0 });
  if (s.kind === 'cat') { mk('pink', '#f29bb5', { min: 2.6, dith: 0 }); mk('bell', '#f2c84b', { gloss: .25, min: 2.8, dith: 0 }); mk('silver', '#c9cbd6', { gloss: .2, min: 2.8, dith: 0 }); }
  if (s.kind === 'adv') { mk('shirt', '#dccba2', { dith: .4 }); mk('strap', '#4a3018', { min: 1.6, dith: .2 }); mk('bag', '#a07c48', { dith: .5, noise: .3 }); }
  if (s.kind === 'scare') { mk('straw', '#ecd06a', { min: 2.6, dith: .3 }); mk('patchA', '#c8503a', { dith: .4 }); mk('patchB', '#4f8a5a', { dith: .4 }); mk('rope', '#e0c890', { min: 2.4, dith: .2 }); }
  return s._m = o;
}
const hdAt = (dx, dy) => 2 + 13 * Math.sqrt(Math.max(0, 1 - dx * dx / 185 - dy * dy / 210));

function hEyeHD(ex, ey, rw, m, kind, zH, lash) {
  const k = kind || 'open';
  if (k === 'open' || k === 'angry') {
    dBall(ex, ey, rw + .35, 3.05, C.white, zH); dBall(ex + .5, ey + .35, rw * .74, 2.25, m.iris, zH); dBall(ex + .65, ey + .55, rw * .42, 1.3, C.pupil, zH); dBall(ex - .1, ey - .9, .6, .6, C.glint, zH);
    if (k === 'angry') { dCap(ex - rw - .5, ey - 3.3, ex + rw + .4, ey - 1.7, .55, C.line, zH); }
    else { dCap(ex - rw - .3, ey - 1.9, ex, ey - 3.1, lash ? .5 : .34, C.line, zH); dCap(ex, ey - 3.1, ex + rw + .3, ey - 2.1, lash ? .5 : .34, C.line, zH); if (lash) { dCap(ex - rw - .3, ey - 1.9, ex - rw - 1.5, ey - 3, .3, C.line, zH); dCap(ex - rw + .6, ey - 2.7, ex - rw, ey - 4, .28, C.line, zH); } }
  }
  else if (k === 'happy') { dCap(ex - rw, ey + .6, ex, ey - .9, .42, C.line, zH); dCap(ex, ey - .9, ex + rw, ey + .6, .42, C.line, zH); }
  else if (k === 'pain') { dCap(ex - rw, ey - 1.4, ex + rw * .7, ey, .4, C.line, zH); dCap(ex + rw * .7, ey, ex - rw, ey + 1.4, .4, C.line, zH); }
  else if (k === 'dizzy') { dBall(ex, ey, rw + .3, 2.8, C.white, zH); dRing(ex, ey, rw, 2.4, .6, C.line, zH); dBall(ex, ey, .5, .5, C.line, zH); }
  else if (k === 'x') { dCap(ex - rw, ey - 1.8, ex + rw, ey + 1.8, .4, C.line, zH); dCap(ex - rw, ey + 1.8, ex + rw, ey - 1.8, .4, C.line, zH); }
  else { dCap(ex - rw, ey + .3, ex + rw, ey + .3, .42, C.line, zH); if (lash) dCap(ex - rw, ey + .3, ex - rw - 1, ey + 1.1, .28, C.line, zH); }
}
function hMouthHD(x, y, kind, m, s, zH) {
  const k = kind || 'smile';
  if (k === 'open') { dBall(x, y + .4, 2.2, 2.5, m.mouth, zH); dBall(x, y + 1.5, 1.3, .9, m.lip, zH, 0, m.mouth); }
  else if (k === 'o') { dBall(x, y + .3, 1.35, 1.6, m.mouth, zH); }
  else if (k === 'flat') { dCap(x - 2.1, y, x + 2.1, y, .38, m.mouth, zH); }
  else if (k === 'grin') { dBall(x, y, 3.1, 1.9, m.mouth, zH); dBall(x, y - .35, 2.6, 1.15, m.teeth, zH, 0, m.mouth); }
  else if (k === 'kiss') { dBall(x + 1.2, y, 1.4, 1.4, m.lip, zH); dBall(x + 1.2, y, .5, .5, m.mouth, zH); }
  else { dCap(x - 2.1, y - .5, x, y + .4, .38, m.mouth, zH); dCap(x, y + .4, x + 2.1, y - .6, .38, m.mouth, zH); if (s.lips) dCap(x - 1.2, y + .9, x + 1.2, y + .8, .32, m.lip, zH); }
}

/* Köpfe: back = hinter dem Körper, pre = vor dem Gesicht (Bart), post = Haare/Brille */
const HH = {
  schnicksel: {
    pre(hx, hy, m, zH) { dBall(hx + 3.4, hy + 9.4, 10.4, 5.9, m.beard, zH, 0, m.skin); dBall(hx - 3.6, hy + 5.4, 3.1, 4.4, m.beard, zH, 0, m.skin); dBall(hx + 5.6, hy + 4.4, 7.8, 3.7, m.skin, zH, 0, m.beard); dCap(hx + 4.6, hy + 7.3, hx + 10.6, hy + 7.1, 1.05, m.beard, zH, m.skin); ball(hx + 4, hy + 10.9, 7.9, 3.9, m.beard, 4.6, 6.4); },
    post(hx, hy, m, zH, Q) {
      const ey = hy + 1.6, hair = Q.follow('hair', hx, hy - 8, .26, .76, 3.4);
      for (const [gx, gw] of [[hx + 2.9, 4.1], [hx + 10, 3.25]]) { dRing(gx, ey - .3, gw, 4.3, .75, m.frame, zH); dCap(gx - gw * .5, ey - 2.2, gx - gw * .05, ey - 3.3, .3, m.lens, zH, m.skin); }
      dCap(hx + 6.8, ey - .6, hx + 7, ey - .6, .45, m.frame, zH); dCap(hx - 1.2, ey - .8, hx - 5.2, ey + .2, .42, m.frame, zH + 2);
      ball(hx - 4 + hair[0] * .25, hy - 7 + hair[1] * .25, 11.6, 8, m.hair, 3, 13.4);
      for (const [dx, dy, r] of [[-12.4, -2.6, 3.3], [-11.4, -8, 3.5], [-7.4, -12.4, 3.7], [-2, -14.6, 3.9], [3.4, -14.4, 3.7], [8, -12, 3.3], [11, -8.2, 2.7], [-10.6, 2.6, 2.9], [-5.6, -8.4, 3.7], [.4, -10.2, 3.8], [5, -9.6, 3.3], [-8.6, -4, 3.4], [-1.8, -6.6, 2.6]]) { const w = clamp(-dy / 12, .15, 1.15); ball(hx + dx + hair[0] * w, hy + dy + hair[1] * w, r, r, m.hair, hdAt(dx, dy) - r * .25, r * 1.05); }
    },
  },
  schnabster: {
    back(hx, hy, m, Q) { longHair(hx, hy, m, Q, 1); },
    post(hx, hy, m, zH, Q) {
      ball(hx - 1.5, hy - 8.6, 12.7, 7.3, m.hair, 3.4, 13.2); ball(hx - 8.6, hy - .6, 6.4, 11.2, m.hair, 6, 7.4);
      dBall(hx + 6.4, hy - 8.4, 7.6, 3.7, m.hair, zH, 0, m.skin); dBall(hx + 11.3, hy - 5.8, 2.6, 3, m.hair, zH, 0, m.skin);
      dCap(hx - 3, hy - 13.6, hx + 5, hy - 12.4, .3, m.hairL, 99, m.hair); dCap(hx - 9.6, hy - 8, hx - 11, hy + 3, .3, m.hairL, 99, m.hair); dCap(hx + 1, hy - 14.6, hx - 2.4, hy - 8.4, .28, m.brow, 99, m.hair);
      const sw = Q.follow('ring', hx - 3.5, hy + 9, .3, .7, 1.6); ball(hx - 3.5 + sw[0], hy + 9 + sw[1], 1.25, 1.8, m.ring, 13.5, 1.2); dBall(hx - 3.8 + sw[0], hy + 8.4 + sw[1], .5, .5, C.glint, 99, 0, m.ring);
    },
  },
  zoe: {
    back(hx, hy, m, Q) { longHair(hx, hy, m, Q, 1.06); },
    post(hx, hy, m, zH, Q) {
      ball(hx - 1.5, hy - 8.6, 12.7, 7.3, m.hair, 3.4, 13.2); ball(hx - 8.6, hy - .6, 6.4, 11.2, m.hair, 6, 7.4);
      dBall(hx + 4.6, hy - 8.4, 9, 3.8, m.hair, zH, 0, m.skin); dBall(hx + 11.6, hy - 4, 2.6, 4.2, m.hair, zH, 0, m.skin);
      dCap(hx - 2, hy - 14, hx + 9.6, hy - 8.4, .3, m.hairL, 99, m.hair); dCap(hx - 8, hy - 10, hx - 10, hy + 4, .3, m.hairL, 99, m.hair);
      ball(hx - 3.5, hy + 8.6, .9, .9, m.ring, 13.5, .9);
    },
  },
  mark: {
    pre(hx, hy, m, zH) { dBall(hx + 4, hy + 8.6, 9.2, 4.8, m.stub, zH, 0, m.skin); dBall(hx + 5.2, hy + 4.2, 8, 3.6, m.skin, zH, 0, m.stub); dCap(hx + 4.8, hy + 7.2, hx + 10, hy + 7.1, .8, m.stub, zH, m.skin); },
    post(hx, hy, m, zH, Q) {
      const hair = Q.follow('hair', hx + 4, hy - 12, .26, .74, 3);
      ball(hx - 3, hy - 7.4, 11.6, 7.5, m.hair, 3, 13.3); ball(hx - 8.2, hy - 2.6, 4.6, 5.4, m.hair, 5.5, 6);
      ball(hx + 3.4 + hair[0] * .6, hy - 12.4 + hair[1] * .6, 7.2, 4.7, m.hair, 6.5, 6.5); ball(hx + 8.6 + hair[0], hy - 11.4 + hair[1], 4.5, 3.7, m.hair, 9, 4.4);
      dCap(hx - 1, hy - 15, hx + 9, hy - 13.2, .3, m.hairL, 99, m.hair); dCap(hx - 4, hy - 12, hx + 5, hy - 15, .28, m.hairL, 99, m.hair);
      // orangene Sportbrille mit orangenem Punkt
      dCap(hx + .2, hy + .9, hx + 11.9, hy + .9, 3.4, m.frame, zH); dCap(hx + .5, hy + .8, hx + 11.6, hy + .8, 2.6, m.shade, zH, m.frame); dCap(hx + .6, hy + 2.2, hx + 11.5, hy + 2.2, 1.1, m.shadeD, zH, m.shade);
      dPoly([[hx + 5.6, hy + 2.6], [hx + 7.8, hy + 2.6], [hx + 6.7, hy + 4.6]], m.frame, zH); dCap(hx + .4, hy - .9, hx + 4.6, hy - 1.3, .32, C.glint, zH, m.shade); dCap(hx + 8.2, hy - 1.2, hx + 9.8, hy - 1.1, .3, C.glint, zH, m.shade);
      dCap(hx - 1.6, hy + .3, hx - 5.4, hy + 1, .6, m.frame, zH + 2); ball(hx - 2.2, hy + .6, 1.25, 1.25, m.shade, hdAt(-2.2, .6) - .2, 1.1); dBall(hx - 2.4, hy + .3, .45, .45, C.glint, 99, 0, m.shade);
    },
  },
  timo: {
    pre(hx, hy, m, zH) { dBall(hx + 3.5, hy + 10, 11.4, 8.2, m.beard, zH, 0, m.skin); dBall(hx - 4.5, hy + 5, 3.6, 5.6, m.beard, zH, 0, m.skin); dBall(hx + 5.4, hy + 3.4, 8.4, 3.7, m.skin, zH, 0, m.beard); dCap(hx + 3, hy + 7, hx + 11.2, hy + 6.8, 1.3, m.beard, zH, m.skin); ball(hx + 4, hy + 12.4, 8.8, 5.8, m.beard, 4.4, 7); for (let i = 0; i < 5; i++) dCap(hx - 1.5 + i * 2.6, hy + 13, hx - 1.2 + i * 2.6, hy + 16, .26, m.brow, 99, m.beard); },
    post(hx, hy, m) { ball(hx - 6.4, hy - 4.6, 8.2, 9.2, m.hair, 3.5, 11); ball(hx - 2.6, hy - 11.6, 7.4, 3.5, m.hair, 4.6, 9); ball(hx + 2.8, hy - 12.9, 4.4, 2, m.hair, 8, 5); dCap(hx - 6, hy - 12.4, hx + 1, hy - 13.6, .28, m.hairL, 99, m.hair); },
  },
  anu: {
    back(hx, hy, m) { ball(hx - 5, hy + 3, 11.9, 13.3, m.hair, -2.5, 7); },
    post(hx, hy, m, zH) { ball(hx - 1, hy - 9.6, 13, 6.5, m.hair, 3.4, 13.2); ball(hx - 8.6, hy - .4, 6.6, 11.4, m.hair, 6, 7.4); dBall(hx + 6, hy - 9, 7.6, 3.4, m.hair, zH, 0, m.skin); dBall(hx + 12, hy - 6, 2.5, 3, m.hair, zH, 0, m.skin); dCap(hx - 4, hy - 14.4, hx + 10.6, hy - 8.6, .3, m.hairL, 99, m.hair); ball(hx - 3.5, hy + 9, .9, .9, m.ring, 13.5, .9); },
  },
  matteo: {
    post(hx, hy, m, zH, Q) { const hair = Q.follow('hair', hx, hy - 10, .28, .74, 2.6); ball(hx - 3.6, hy - 8, 12.5, 7.9, m.hair, 3.2, 13.5); ball(hx + 5 + hair[0], hy - 10.2 + hair[1], 7.2, 4.6, m.hair, 7, 6); ball(hx - 9, hy - 2, 4.3, 5.3, m.hair, 5, 5); dCap(hx - 6, hy - 13.4, hx + 3, hy - 15, .3, m.hairL, 99, m.hair); },
  },
};
/* lange Haare: Masse hinter dem Kopf + Kette, die nachschwingt */
function longHair(hx, hy, m, Q, L) {
  ball(hx - 6, hy + 4, 10.6, 13, m.hair, -3, 7);
  const rest = []; for (let i = 0; i < 5; i++) rest.push([hx - 7.4 - i * .5, hy + 11 + i * 4.3 * L]);
  const p = Q.chain('lhair', rest, .34); capChain(p, 6.4, 2.8, m.hair, -4, -4.6);
  const r2 = []; for (let i = 0; i < 4; i++) r2.push([hx - 12 - i * .3, hy + 7 + i * 4.6 * L]);
  const p2 = Q.chain('lhair2', r2, .3); capChain(p2, 3.2, 1.5, m.hair, -4.4, -5);
}
function hdHeadphones(hx, hy) {
  const pts = [[hx - 8, hy + 1], [hx - 9.4, hy - 9.4], [hx - 3, hy - 16.2], [hx + 4, hy - 16.2], [hx + 9.4, hy - 10.4]];
  for (let i = 0; i < 4; i++) cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.4, 1.4, HP.band, 16.5, 16.5);
  ball(hx - 7, hy + 3, 4.6, 6.2, HP.band, 15.6, 3); dBall(hx - 7, hy + 3, 2.6, 4.1, HP.cup, 99, 0, HP.band); dCap(hx - 8, hy + .4, hx - 8, hy + 2, .4, C.glint, 99, HP.cup);
}
const HP = { band: hmat('hp_band', '#3c3c4a', { gloss: .08, dith: .3 }), cup: hmat('hp_cup', '#6fcfe8', { gloss: .1, min: 2.4, dith: .2 }) };
const CZ = ['#d9a983', '#c08a66', '#f0c9a8', '#b87f5c', '#e6b189'].map((h, i) => hmat('cz' + i, h, { min: 2 + (i % 3) * .6, dith: 0 }));

/* ================= Kostüme je Arena ================= */
const HATM = {
  adv: { f: hmat('hat_f', '#8d5c35', { dith: .6, noise: .3 }), d: hmat('hat_d', '#5f3b20', { min: 1.6, dith: .2 }), b: hmat('hat_b', '#3a2414', { min: 1.4, dith: 0 }) },
  scare: { f: hmat('sch_f', '#d9b650', { dith: .8, noise: .5 }), d: hmat('sch_d', '#f0dc86', { min: 2.6, dith: .2 }), b: hmat('sch_b', '#8a4a2e', { min: 1.6, dith: 0 }) },
};
/* Hut: x,y = Mitte der Krempe, w = halbe Krempenbreite, z = Tiefe der Krempe */
function hdHat(x, y, w, z, kind, rot) {
  const M = HATM[kind || 'adv'], r = rot || 0, sn = Math.sin(r), cs = Math.cos(r), h = w * (kind === 'scare' ? 1.1 : .66);
  const at = (u, v) => [x + cs * u + sn * v, y + sn * u - cs * v];
  ball(x, y, w, w * .13, M.f, z, w * .3, r);
  if (kind === 'scare') {
    const b0 = at(0, 0), t1 = at(w * .08, h * .55), t2 = at(-w * .5, h * .95); cap(b0[0], b0[1], t1[0], t1[1], w * .56, w * .3, M.f, z + .5, z + .5); cap(t1[0], t1[1], t2[0], t2[1], w * .3, w * .09, M.f, z + .5, z + .5);
    for (const [u, du, dv] of [[-.92, -.24, -.2], [-.8, -.2, -.34], [.9, .24, -.22], [.76, .2, -.36], [-.6, -.1, -.4], [.56, .1, -.4]]) { const p0 = at(w * u, 0), p1 = at(w * (u + du), h * dv); cap(p0[0], p0[1], p1[0], p1[1], w * .05, w * .03, M.d, z - 1, z - 1); }
  } else {
    const c0 = at(0, h * .5); ball(c0[0], c0[1], w * .6, h * .6, M.f, z + .6, w * .45, r);
    const p0 = at(-w * .26, h * 1.03), p1 = at(w * .3, h * .99); dCap(p0[0], p0[1], p1[0], p1[1], w * .035, M.d, 99, M.f);
  }
  const a0 = at(-w * .62, h * .34), a1 = at(w * .62, h * .34); dCap(a0[0], a0[1], a1[0], a1[1], h * .12, M.b, 99, M.f);
}
const advOn = () => arenaNow() === 8;
const COSTUMES = { 5: {}, 8: {} };
COSTUMES[5].schnabster = Object.assign({}, HUM.schnabster, { top: '#2b2a38', topD: '#17161c', bot: '#2b2a38', botD: '#17161c', shoe: '#1b1a22', sole: '#2a2a30', rips: 0, kind: 'cat', glove: 1 });
COSTUMES[5].schnicksel = Object.assign({}, HUM.schnicksel, { top: '#b0823f', topD: '#86602a', bot: '#5d718c', botD: '#45566e', shorts: 0, sock: null, shoe: '#5c3c22', sole: '#3a2a1c', kind: 'scare', hat: 'scare' });
for (const who in HUM) COSTUMES[8][who] = Object.assign({}, HUM[who], { top: '#7d5330', topD: '#5a3a20', bot: '#b6a376', botD: '#94835a', shorts: 0, sock: null, rips: 0, shoe: '#5c3c22', sole: '#3a2a1c', kind: 'adv', hat: 'adv' });

function hdHuman(s, P, X, Q) {
  const m = HM(s), leg = s.leg + 1, tor = s.tor + .8, hr = s.hr - 1.3, sw = s.kind === 'swimM' || s.kind === 'swimF', fem = !!s.butt;
  const hipX = P.bx, hipY = -(leg * 2 + .8) + P.crouch + P.by, sl = Math.sin(P.lean), cl = Math.cos(P.lean);
  const shX = hipX + sl * tor, shY = hipY - cl * tor, hx = shX + sl * 5 + P.ht + 1.5, hy = shY - hr + 2.6 + P.hy;
  const wr = s.belly * .72, cr2 = s.chest * .86, tmat = sw ? m.skin : m.top, armM = s.bare ? m.skin : m.top;
  const H = HH[X.who] || {};
  const limbLeg = (hxp, fx, fy, z) => {
    const ay = fy - 2.6, [kx, ky] = ik(hxp, hipY, fx, ay, leg, leg, 1), ux = (kx - hxp) / leg, uy = (ky - hipY) / leg, vx = (fx - kx) / leg, vy = (ay - ky) / leg;
    if (s.shorts) {
      cap(hxp, hipY, kx, ky, fem ? 4.5 : 4.1, 3.6, m.skin, z, z); ball(kx, ky, 3.8, 3.8, m.skin, z + .2, 3.6); cap(kx, ky, fx, ay, 3.6, 2.7, m.skin, z, z);
      const fr = (s.sl || .8) * .75;
      if (fr > .1) { const sx2 = lerp(hxp, kx, fr), sy2 = lerp(hipY, ky, fr); cap(hxp, hipY - .5, sx2, sy2, 4.9, 4.75, m.bot, z + .5, z + .5); dCap(sx2 - uy * 5 + ux * 1.6, sy2 + ux * 5 + uy * 1.6, sx2 + uy * 5 + ux * 1.6, sy2 - ux * 5 + uy * 1.6, .55, m.hem, z + 7, m.bot); dCap(lerp(hxp, sx2, .15) + 2.4, lerp(hipY, sy2, .15), lerp(hxp, sx2, .85) + 2.2, lerp(hipY, sy2, .85), .3, m.hem, z + 7, m.bot); }
      if (s.sock) { const qx = lerp(kx, fx, .5), qy = lerp(ky, ay, .5); cap(qx, qy, fx, ay, 3.25, 3, m.sock, z + .3, z + .3); for (const o of [1.2, 2.8]) dCap(qx + vx * o - vy * 3.4, qy + vy * o + vx * 3.4, qx + vx * o + vy * 3.4, qy + vy * o - vx * 3.4, .42, m.stripe, z + 4.2, m.sock); }
    } else {
      cap(hxp, hipY, kx, ky, fem ? 4.7 : 4.4, 3.9, m.bot, z, z); ball(kx, ky, 4, 4, m.bot, z + .2, 3.8); cap(kx, ky, fx, ay, 3.9, 3.05, m.bot, z, z);
      const cx0 = lerp(kx, fx, .84), cy0 = lerp(ky, ay, .84); cap(cx0, cy0, fx, ay, 3.35, 3.3, m.botL, z + .2, z + .2);                      // Umschlag
      dCap(kx - 2.6, ky - 1.4, kx + 1.6, ky - 2, .28, m.hem, z + 5, m.bot); dCap(kx - 2.4, ky + 1, kx + 1.4, ky + .5, .28, m.hem, z + 5, m.bot);    // Kniefalten
      dCap(lerp(hxp, kx, .12) + 2.6, lerp(hipY, ky, .12), lerp(hxp, kx, .9) + 2.2, lerp(hipY, ky, .9), .26, m.hem, z + 5.4, m.bot);                // Seitennaht
      dCap(hxp - 1.5, hipY + 2.6, hxp + 2.4, hipY + 3.6, .26, m.hem, z + 5.4, m.bot);                                                              // Hüftfalte
      if (s.rips && z > 0) for (const [t0, w] of [[.45, 2.4], [.98, 2.8]]) { const rx = lerp(hxp, kx, t0) + .8, ry = lerp(hipY, ky, t0); dCap(rx - w / 2, ry, rx + w / 2, ry - .4, .9, m.skin, z + 5.4, m.bot); dCap(rx - w / 2, ry - 1.1, rx + w / 2, ry - 1.5, .26, m.cord, z + 5.4, m.bot); dCap(rx - w / 2, ry + 1.1, rx + w / 2, ry + .7, .26, m.cord, z + 5.4, m.bot); }
    }
    const lift = Math.min(1, Math.max(0, -fy) / 5), rt = lift * .28;
    if (s.bare) { ball(fx + 1.6, fy - 2.2, 4.7, 2.4, m.skin, z + .6, 2.4, rt); for (let i = 0; i < 3; i++) dCap(fx + 3.4 + i * 1.1, fy - 1.8, fx + 3.5 + i * 1.1, fy - .8, .24, m.skinD, z + 4, m.skin); }
    else {
      ball(fx + 1.7, fy - 2.9, 5.6, 3, m.shoe, z + .6, 3, rt); cap(fx - 3.4, fy - .9 - lift * 1.2, fx + 6.8, fy - .9 + lift * 1.6, 1, 1, m.sole, z + .9, z + .9);
      dBall(fx + 5.3, fy - 3, 2.2, 1.9, m.shoeD, z + 4.2, 0, m.shoe); for (let i = 0; i < 3; i++) dCap(fx - .8 + i * 1.6, fy - 5.4 + i * .5, fx + .6 + i * 1.6, fy - 4.2 + i * .5, .3, m.sole, z + 4.2, m.shoe); dCap(fx - 3.6, fy - 4.4, fx - 3.2, fy - 2.6, .5, m.shoeD, z + 4.2, m.shoe);
    }
  };
  const limbArm = (sx0, sy0, tx, ty, z0, z1) => {
    const [ex, ey, ax, ay] = ik(sx0, sy0, tx, ty, 8.5, 8.5, -1), zm = lerp(z0, z1, .55);
    ball(sx0, sy0 + .3, 4, 3.9, armM, z0 - .4, 3.6); cap(sx0, sy0, ex, ey, 3.6, 3.15, armM, z0, zm); cap(ex, ey, ax, ay, 3.15, 2.75, armM, zm, z1);
    if (!s.bare) { cap(lerp(ex, ax, .74), lerp(ey, ay, .74), lerp(ex, ax, .93), lerp(ey, ay, .93), 3, 2.95, m.trim, z1 - .2, z1); dCap(ex - 1.8, ey - .6, ex + 1.2, ey - 1.4, .26, m.topD, zm + 4, m.top); }
    const dx = ax - ex, dy = ay - ey, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, px = ax + ux * 2, py = ay + uy * 2;
    const handM = s.glove ? m.top : m.skin, handD = s.glove ? m.topD : m.skinD;
    ball(px, py, 3.1, 2.8, handM, z1 + .4, 2.7, Math.atan2(uy, ux));
    cap(px + uy * 2 - ux * .6, py - ux * 2 - uy * .6, px + uy * 2.2 + ux * 1.4, py - ux * 2.2 + uy * 1.4, 1.15, 1.05, handM, z1 + 1.6, z1 + 1.8);
    for (let i = -1; i <= 1; i++) dCap(px + ux * 1.3 - uy * i * 1.25, py + uy * 1.3 + ux * i * 1.25, px + ux * 2.7 - uy * i * 1.25, py + uy * 2.7 + ux * i * 1.25, .28, handD, z1 + 3.2, handM);
    return [px, py];
  };
  hlocal(hx, hy, hr / 14.5); if (H.back) H.back(hx, hy, m, Q); hlocal();
  if (s.kind === 'cat') { const tw = Math.sin((X.t || 0) * .12) * 1.6; capChain(Q.chain('ctail', [[hipX - 4, hipY], [hipX - 9.5, hipY + 3], [hipX - 14.5, hipY + 1.4], [hipX - 17.4, hipY - 4 + tw * .4], [hipX - 17 + tw * .5, hipY - 10], [hipX - 14.6 + tw, hipY - 14.4]], .36), 2, 1.5, m.top, -6.4, -7); }
  const hb = limbArm(shX - 3.4, shY + 3.6, shX - 3.4 + P.hbx, shY + 3.6 + P.hby, -7, -5.5); if (X.propB) hdAfter.push(() => X.propB(hb[0], hb[1]));
  limbLeg(hipX - 2.3, P.fbx, P.fby, -5);
  // Becken schmal; Oberteil fällt über den Hosenbund
  const pm = s.kind === 'swimF' ? m.bik : (s.censor ? m.skin : m.bot), prx = s.hips * .66;
  ball(hipX, hipY - .4, prx, 4.8, pm, 0, 4.8); if (fem) ball(hipX - prx * .55, hipY + .9, prx * .62, 4.3, pm, -1.2, 4.2);
  cap(hipX + sl * .5, hipY - 2.6, shX - sl * 3.5, shY + 6, wr, cr2, tmat, 1.2, .6);
  if (!sw) cap(hipX - .2, hipY - 1.4, hipX + sl * 2, hipY - 4.2, wr + .45, wr + .1, m.top, 1.6, 1.4);
  const zT = 1.2 + cr2 + 1.2, bxm = lerp(hipX, shX, .32), bym = lerp(hipY, shY, .32);
  if (s.kind === 'jacket') {
    dCap(shX + 4.4, shY + 2, lerp(shX, hipX, .55) + 5, lerp(shY, hipY, .55), .5, m.zip, zT, m.top); dCap(lerp(shX, hipX, .55) + 5, lerp(shY, hipY, .55), hipX + 4, hipY - 1.4, .5, m.zip, zT, m.top);
    dPoly([[shX + .2, shY + .2], [shX + 4.6, shY + 4.6], [shX + 1.2, shY + 4]], m.trim, zT, m.top); dPoly([[shX + 8.2, shY + .2], [shX + 5.2, shY + 4.6], [shX + 8.6, shY + 3.6]], m.trim, zT, m.top);
    dCap(shX - 4.5, shY + 9.5, shX - .5, shY + 10.2, .32, m.trim, zT, m.top); dCap(hipX - 6.4, hipY - 5.2, hipX - 3.2, hipY - 4.6, .3, m.trim, zT, m.top);
    for (let i = 0; i < 3; i++) dCap(lerp(shX, hipX, .55) - 4 + i * .8, lerp(shY, hipY, .5 + i * .09), lerp(shX, hipX, .55) + 1.5, lerp(shY, hipY, .53 + i * .09), .22, m.trim, zT, m.top);
  } else if (s.kind === 'hoodie') {
    ball(shX - 4.6, shY + 1.4, 6.2, 4.3, m.top, -1.4, 4.2);                                                                                         // Kapuze im Nacken
    dPoly([[bxm - 3, bym - 3], [bxm + 7, bym - 3.6], [bxm + 8.6, bym + 3], [bxm - 4.4, bym + 3.4]], m.topD, zT, m.top); dCap(bxm - 3, bym - 3, bxm + 7, bym - 3.6, .3, m.trim, zT);   // Bauchtasche
    dCap(hipX - wr + 1, hipY - 2.6, hipX + wr - .6, hipY - 2.9, .5, m.topD, zT, m.top);                                                              // Bündchen
    for (const [dx, len] of [[1.4, 7.4], [4.8, 6.2]]) { dCap(shX + dx, shY + 2, shX + dx - .6, shY + len, .3, m.cord, zT, m.top); dBall(shX + dx - .6, shY + len + .7, .55, .9, m.cord, zT); }
    for (let i = 0; i < 2; i++) dCap(bxm - 5 + i, bym - 6 - i * 2.4, bxm - 1, bym - 5.4 - i * 2.4, .22, m.topD, zT, m.top);
    if (s.shades) { dBall(shX - 2.4, shY + 9, 1.5, 1.5, m.shade, zT); dBall(shX - 2.7, shY + 8.6, .5, .5, C.glint, zT, 0, m.shade); }
  } else if (s.kind === 'apron') {
    dPoly([[shX - 1.5, shY + 7], [shX + 8, shY + 6.6], [hipX + 9, hipY + 3], [hipX - 5, hipY + 3.4]], m.apron, zT + 1); dCap(shX - 1, shY + 1, shX - .6, shY + 7, .5, m.apron, zT, m.top); dCap(shX + 6.6, shY + 1, shX + 6.8, shY + 6.6, .5, m.apron, zT, m.top);
    dCap(bxm, bym - 1, bxm + 7, bym - 1.4, .3, m.trim, zT + 1, m.apron); dCap(bxm, bym - 1, bxm - .2, bym + 3, .26, m.trim, zT + 1, m.apron); dCap(bxm + 7, bym - 1.4, bxm + 7.4, bym + 2.6, .26, m.trim, zT + 1, m.apron);
  } else if (s.kind === 'cat') {
    dCap(shX + 4.2, shY + 2.6, lerp(shX, hipX, .62) + 4.4, lerp(shY, hipY, .62), .34, m.silver, zT, m.top); dBall(shX + 4.2, shY + 3, .8, 1.1, m.silver, zT, 0, m.top);
    dCap(hipX - wr + .4, hipY - 3.2, hipX + wr + .2, hipY - 3.6, .9, m.topD, zT + 1, m.top); dBall(hipX + 4.6, hipY - 3.5, 1.3, 1.1, m.silver, zT + 1);
    for (let i = 0; i < 2; i++) dCap(bxm - 5 + i, bym - 5 - i * 2.4, bxm - 1.4, bym - 4.4 - i * 2.4, .22, m.topD, zT, m.top);
  } else if (s.kind === 'adv') {
    dPoly([[shX + 2, shY + .8], [shX + 6.8, shY + .8], [hipX + 6, hipY - 2.2], [hipX + 1.4, hipY - 2.2]], m.shirt, zT, m.top);
    dPoly([[shX + .4, shY + .2], [shX + 4.4, shY + 5.4], [shX + 1.4, shY + 5]], m.trim, zT); dPoly([[shX + 8.4, shY + .2], [shX + 5.4, shY + 5.4], [shX + 8.6, shY + 4.4]], m.trim, zT);
    for (let i = 0; i < 3; i++) dBall(lerp(shX, hipX, .3 + i * .2) + 4.2, lerp(shY, hipY, .3 + i * .2), .45, .45, m.strap, zT, 0, m.shirt);
    dCap(shX - 2.6, shY + 1.6, hipX + 6.6, hipY - 3.4, .85, m.strap, zT + 1); dCap(hipX - wr + .4, hipY - 2.6, hipX + wr + .2, hipY - 3, .8, m.strap, zT + 1); dBall(hipX + 3.4, hipY - 2.9, 1.2, 1.1, m.zip, zT + 1);
    ball(hipX + 7, hipY - .4, 3.8, 3.3, m.bag, 5.4, 2.6); dCap(hipX + 4, hipY - 1.6, hipX + 10, hipY - 1.9, .34, m.strap, 99, m.bag); dBall(hipX + 7, hipY - .6, .7, .7, m.zip, 99, 0, m.bag);
  } else if (s.kind === 'scare') {
    dPoly([[bxm - 5, bym - 7], [bxm - .6, bym - 7.4], [bxm - .2, bym - 3], [bxm - 4.6, bym - 2.6]], m.patchA, zT, m.top); dPoly([[bxm + 3, bym - 1], [bxm + 7.6, bym - 1.6], [bxm + 8, bym + 3], [bxm + 3.4, bym + 3.4]], m.patchB, zT, m.top);
    for (let i = 0; i < 3; i++) { dCap(bxm - 5.6 + i * 2, bym - 7.8, bxm - 5.2 + i * 2, bym - 6.4, .22, m.rope, zT); dCap(bxm + 2.6 + i * 2, bym - 1.8, bxm + 3 + i * 2, bym - .4, .22, m.rope, zT); }
    dCap(hipX - wr + .4, hipY - 2.8, hipX + wr + .2, hipY - 3.2, .7, m.rope, zT + 1); dCap(hipX + 3, hipY - 3, hipX + 4.4, hipY + 1.6, .4, m.rope, zT + 1); dCap(hipX + 3, hipY - 3, hipX + 1.6, hipY + 1, .4, m.rope, zT + 1);
    for (const [dx, a] of [[-1.6, -2.2], [1.2, -1.75], [4, -1.4], [6.6, -1], [8.6, -.6]]) cap(shX + dx, shY + 2.4, shX + dx + Math.cos(a) * 4.4, shY + 2.4 + Math.sin(a) * 4.4, .55, .25, m.straw, 6, 6);
  } else if (s.kind === 'swimM') {
    dCap(shX - 2.6, shY + 9.4, shX + 1, shY + 10.4, .28, m.skinD, zT, m.skin); dCap(shX + 1.6, shY + 10.4, shX + 6.6, shY + 9.6, .28, m.skinD, zT, m.skin); dBall(bxm + 4.4, bym + 2.6, .5, .7, m.skinD, zT, 0, m.skin);
    if (!s.censor) dCap(hipX - prx + 1, hipY - 3.4, hipX + prx - .6, hipY - 3.6, .5, m.hem, 8, m.bot);
  } else if (s.kind === 'swimF') {
    dCap(shX - 3.6, shY + 9.6, shX + 8, shY + 8.8, 3.4, m.bikD, zT, m.skin); dCap(shX - 3, shY + 9.2, shX + 7.6, shY + 8.4, 2.7, m.bik, zT, m.bikD);
    dCap(shX - 1, shY + 1.4, shX - 1.6, shY + 7, .5, m.bikD, zT, m.skin); dCap(shX + 6.6, shY + 1.4, shX + 6.2, shY + 6.6, .5, m.bikD, zT, m.skin); dBall(bxm + 4.4, bym + 2.4, .45, .65, m.skinD, zT, 0, m.skin);
    if (s.cow) { for (const [dx, dy, rx, ry] of [[-1.8, 9.2, 1.9, 1.5], [3.2, 9.6, 2.3, 1.6], [6.9, 8, 1.4, 1.2]]) dBall(shX + dx, shY + dy, rx, ry, C.black, zT, 0, m.bik); for (const [dx, dy, rx, ry] of [[-5.5, -.4, 2.3, 1.9], [.8, -2.2, 1.9, 1.4], [3.8, 1.6, 2, 1.5], [-2, 2.6, 1.5, 1.1]]) dBall(hipX + dx, hipY + dy, rx, ry, C.black, 6, 0, m.bik); }
    else dCap(shX - 2, shY + 8.2, shX + 6.8, shY + 7.4, .3, m.skinL, zT, m.bik);
  } else {
    dCap(shX - .4, shY + 1, shX + 3.2, shY + 4, .5, m.trim, zT, m.top); dCap(shX + 3.2, shY + 4, shX + 7, shY + .8, .5, m.trim, zT, m.top); dCap(hipX - wr + 1, hipY - 2.6, hipX + wr - .6, hipY - 2.9, .4, m.topD, zT, m.top);
    if (s.earring) dBall(shX + 3.1, shY + 5.2, .8, .8, m.ring, zT); for (let i = 0; i < 2; i++) dCap(bxm - 5 + i, bym - 5 - i * 2.4, bxm - 1.4, bym - 4.4 - i * 2.4, .22, m.topD, zT, m.top);
  }
  limbLeg(hipX + 2.3, P.ffx, P.ffy, 3.2);
  if (s.censor) for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x0 = hipX - 5 + i * 2.5, y0 = hipY - 4.4 + j * 2.5; dPoly([[x0, y0], [x0 + 2.5, y0], [x0 + 2.5, y0 + 2.5], [x0, y0 + 2.5]], CZ[(i * 7 + j * 5 + i * j * 3 + ((X.t || 0) >> 3)) % 5], 12); }
  // Hals, Kopf
  cap(shX + 1, shY + 2.5, hx - 1, hy + 8, 3.1, 3.2, m.skin, 1.5, 2.5);
  if (s.kind === 'cat') { cap(shX - 1.4, shY + 1.4, shX + 5, shY + .9, 1.25, 1.25, m.pink, 5.2, 5.8); ball(shX + 4.6, shY + 3.2, 1.5, 1.5, m.bell, 7.4, 1.3); dCap(shX + 3.8, shY + 3.5, shX + 5.4, shY + 3.5, .22, m.brow, 99, m.bell); }
  hlocal(hx, hy, hr / 14.5);
  ball(hx, hy, 13.6, 14.5, m.skin, 2, 13);
  if (!s.long) { ball(hx - 5.6, hy + 2.6, 2.5, 3.5, m.skin, 12.2, 1.6); dBall(hx - 5.6, hy + 2.8, 1.1, 1.9, m.skinD, 16, 0, m.skin); }
  ball(hx + 13, hy + 4.4, 1.8, 2.1, m.skin, 5.5, 1.7);
  const zH = 15.8; if (H.pre) H.pre(hx, hy, m, zH);
  if (s.kind === 'cat') {
    dCap(hx + .8, hy + 1.4, hx + 11.8, hy + 1.4, 3.7, m.top, zH, m.skin); dPoly([[hx - 2.6, hy + 1], [hx - 4.6, hy - 3.6], [hx + 1.4, hy - 2]], m.top, zH, m.skin); dPoly([[hx + 10.4, hy - 2.2], [hx + 13.8, hy - 4.4], [hx + 13.4, hy + 1]], m.top, zH, m.skin);
    dBall(hx + 14.1, hy + 4.7, 1, .9, m.top, 99, 0, m.skin);
    for (const [y0, y1] of [[6.6, 6], [7.8, 8], [9, 10]]) dCap(hx + 9.8, hy + y0, hx + 12.8, hy + y1, .2, m.top, zH, m.skin);
  }
  if (!s.shades) {
    const ek = X.eye || 'open', ey = hy + 1.6; hEyeHD(hx + 3, ey, 2.35, m, ek, zH, s.lips); hEyeHD(hx + 9.8, ey, 1.75, m, ek, zH, s.lips);
    const ba = X.brow === 'angry' ? .9 : X.brow === 'sad' ? -.8 : 0; dCap(hx + .6, hy - 4.7 - ba, hx + 4.8, hy - 5.2 + ba, .5, m.brow, zH); dCap(hx + 8, hy - 5.2 + ba, hx + 11.4, hy - 4.6 - ba * .6, .5, m.brow, zH);
  }
  if (X.blush !== 0) { dBall(hx + .4, hy + 5.6, 2.1, 1.05, m.blush, zH, 0, m.skin); dBall(hx + 11.8, hy + 5.4, 1.3, .95, m.blush, zH, 0, m.skin); }
  hMouthHD(hx + 7.4, hy + 9.4, X.mouth, m, s, zH);
  if (H.post) H.post(hx, hy, m, zH, Q);
  if (s.kind === 'cat') {
    const eo = Q.follow('cear', hx, hy - 17, .3, .7, 1.4);
    cap(hx - 7.6, hy - 11.4, hx - 10.6 + eo[0], hy - 20.4 + eo[1], 3.7, .5, m.top, 12.4, 12.4); cap(hx + 3.2, hy - 13.2, hx + 6.6 + eo[0], hy - 21.6 + eo[1], 3.7, .5, m.top, 14.6, 14.6);
    dPoly([[hx + 2.4, hy - 14.6], [hx + 6.3 + eo[0], hy - 19.8 + eo[1]], [hx + 5.9, hy - 14]], m.pink, 99, m.top); dPoly([[hx - 8.4, hy - 13.6], [hx - 10.2 + eo[0], hy - 18.8 + eo[1]], [hx - 6.2, hy - 14]], m.pink, 99, m.top);
  }
  if (s.hat) hdHat(hx + 1.2, hy - 9.4, s.hat === 'scare' ? 17.5 : 16.5, 17, s.hat, -.07);
  if (X.phones) hdHeadphones(hx, hy);
  hlocal();
  const hf = limbArm(shX + 2.6, shY + 3.6, shX + 2.6 + P.hfx, shY + 3.6 + P.hfy, 9, 17.5); if (X.propF) hdAfter.push(() => X.propF(hf[0], hf[1]));
  if (X.over && !X.phones) hdAfter.push(() => X.over(hx, hy));
}

/* ================= Kuscheltiere ================= */
const plush = (n, col, o) => hmat(n, col, Object.assign({ dith: .8, noise: .5 }, o || {}));

/* --- Piglet: rosa Cord, Ohren und Ringelschwanz federn --- */
const MP = { a: plush('pg_a', '#f2a9bf', { rib: 1.5, dith: .6, noise: .3 }), b: plush('pg_b', '#dd8ba6', { rib: 1.5, dith: .6, noise: .3 }), sn: plush('pg_sn', '#e88aa6', { dith: .5 }), d: hmat('pg_d', '#a9506e', { min: 1, dith: 0 }), bl: hmat('pg_bl', '#ff86ac', { dith: .3 }) };
function hdPiglet(P, X, Q) {
  const m = MP, bx = P.bx, by = P.by, t = X.t || 0, k = P.kick, hx = bx + 3 + P.head, hy = -37 + by;
  const w = X.walk || 0, wv = X.walking ? 1 : 0, f1 = Math.sin(w) * 3 * wv, l1 = Math.max(0, Math.cos(w)) * 2.5 * wv, l2 = Math.max(0, -Math.cos(w)) * 2.5 * wv;
  const ear = (key, x0, y0, x1, y1, bend, mm, z0, z1, r) => { const nx = -(y1 - y0), ny = x1 - x0, d = Math.hypot(nx, ny) || 1, mx = lerp(x0, x1, .5) + nx / d * bend, my = lerp(y0, y1, .5) + ny / d * bend; const p = Q.chain(key, [[x0, y0], [lerp(x0, mx, .6), lerp(y0, my, .6)], [mx, my], [lerp(mx, x1, .55), lerp(my, y1, .55)], [x1, y1]], .3); capChain(p, r, r * .62, mm, z0, z1); return p; };
  if (X.butt) {   // Popo-Wackler: von hinten
    const ws = Math.sin(t * .6) * 3;
    ear('eb', hx - 2, hy - 5, hx - 6.5 - ws, hy - 17, -1, m.b, -3, -3.5, 3); ear('ef', hx + 4, hy - 5, hx + 9.5 - ws, hy - 17, 1, m.b, -3, -3.5, 3);
    ball(bx - 5, -2.4, 4.6, 3, m.b, -2, 2.8); ball(bx + 5, -2.4, 4.6, 3, m.b, -2, 2.8);
    ball(bx, -18 + by, 11.5, 14, m.a, 0, 10); ball(hx, hy, 10, 9, m.a, -1, 8); if (advOn()) hdHat(hx, hy - 7.4, 10.5, 7, 'adv', 0);
    ball(bx - 5 + ws, -7.4, 6.2, 6.2, m.a, 6, 5.4); ball(bx + 5 + ws, -7.4, 6.2, 6.2, m.a, 6.4, 5.4);
    const tp = Q.chain('tail', [[bx + ws, -12.6], [bx + 1.4 + ws, -15.2], [bx + 3.2 + ws, -17.4], [bx + 1.6 + ws, -19]], .4); capChain(tp, 1.3, .9, m.d, 11.6, 12);
    return;
  }
  const tw = Math.sin(t * .22) * 1.2, tx = bx - 10.5, ty = -13 + by;
  capChain(Q.chain('tail', [[tx, ty], [tx - 2.8, ty - .4 + tw], [tx - 2.6, ty - 3], [tx - 1.2, ty - 4.4], [tx - 3.2, ty - 5.4]], .42), 1.05, .7, m.b, -2, -2.6);
  ear('eb', hx - 4, hy - 4.6, hx - 12.5 - P.ear * 3, hy - 12 + P.ear * 4, -1.5 + P.ear * 2, m.b, -3.5, -4, 3.3);
  cap(bx - 6, -27 + by, bx - 9 - P.arm * 2, -16 + by, 2.7, 2.3, m.b, -5, -5);
  ball(bx - 5 - f1, -4 - l2, 5, 4.2, m.b, -3, 3.6);
  cap(bx + 3, -8 + by, bx + 5 + f1 + k * 8, -5 - l1 - k * 8, 3.6, 3.4, m.a, 3, 4.4); ball(bx + 5 + f1 + k * 9, -4 - l1 - k * 9, 5, 4.2, m.a, 5, 3.8);
  ball(bx, -18 + by, 11.5, 14, m.a, 0, 10); dCap(bx - 9, -22 + by, bx - 10.4, -12 + by, .3, m.d, 3, m.a);
  ball(hx, hy, 10, 9, m.a, 2.5, 9); if (advOn()) hdHat(hx + .6, hy - 7.4, 10.5, 10.5, 'adv', -.08);
  ball(hx + 9.5, hy + 2, 4.5, 4, m.sn, 7, 3.7); dBall(hx + 8.7, hy + 1.6, .55, .85, m.d, 99, 0, m.sn); dBall(hx + 11.2, hy + 1.6, .55, .85, m.d, 99, 0, m.sn);
  aEye(hx + 4, hy - 1.6, 1.4, X.eye, sdep(4, -1.6, 10, 9, 2.5, 9));
  dBall(hx + 1, hy + 3, 1.7, 1, m.bl, 13, 0, m.a);
  if (X.mouth === 'open') dBall(hx + 7.6, hy + 7, 1.9, 1.3, m.d, 12); else if (X.mouth === 'grin') { dCap(hx + 5.6, hy + 6.2, hx + 7.6, hy + 7, .34, m.d, 12); dCap(hx + 7.6, hy + 7, hx + 9.6, hy + 6.2, .34, m.d, 12); } else dCap(hx + 6, hy + 6.8, hx + 9, hy + 6.6, .32, m.d, 12);
  const ef = ear('ef', hx + 1, hy - 5.2, hx + 9.6 + P.ear * 2, hy - 14 + P.ear * 4, 1.5 - P.ear * 2, m.a, 8.6, 10, 3.5);
  dCap(ef[1][0], ef[1][1], ef[3][0], ef[3][1], 1.1, m.b, 99, m.a);
  const ax = bx + 4, ay = -27 + by, ex = bx + 11 + P.arm * 10, ey = -19 + by - P.arm * 6;
  ball(ax, ay + .6, 3.3, 3.2, m.a, 7.2, 3); cap(ax, ay + 1, ex, ey, 2.8, 2.5, m.a, 8, 12); ball(ex + .6, ey - .2, 2.8, 2.6, m.a, 12.2, 2.4);
  if (X.prop) hdAfter.push(() => X.prop(ex, ey));
}

/* --- Kleiner Drache: Goldplüsch, Filzflügel, Schwanzkette --- */
const MD = {
  gold: plush('dr_gold', '#eab444', { dith: .85, noise: .55 }), belly: plush('dr_belly', '#f5d283', { dith: .6, noise: .3, min: 1 }), seam: hmat('dr_seam', '#b8862c', { dith: .2 }),
  felt: plush('dr_felt', '#d59a30', { dith: 1, noise: .9 }), feltD: plush('dr_feltD', '#a8741f', { dith: .9, noise: .8 }), feltF: plush('dr_feltF', '#8f6420', { dith: .9, noise: .8 }),
  blush: hmat('dr_blush', '#f29a62', { dith: .3 }), mouth: hmat('dr_mouth', '#8a2a18', { min: 1.4, dith: 0 }),
};
function hdWing(rx, ry, a, sp, z, mA, mB, mF, t, far, L) {
  const len = [16.5 * L, 15 * L, 11.5 * L], tips = [];
  for (let i = 0; i < 3; i++) { const an = a + i * sp; tips.push([rx - Math.cos(an) * len[i], ry - Math.sin(an) * len[i]]); }
  const nt = i => { const an = a + (i + .5) * sp, l = (len[i] + len[i + 1]) * .42; return [rx - Math.cos(an) * l, ry - Math.sin(an) * l]; };
  const n0 = nt(0), n1 = nt(1), base = [rx - Math.cos(a + 2.2 * sp) * 4.5, ry - Math.sin(a + 2.2 * sp) * 4.5 + 1.5];
  plate([[rx + 2.5, ry + 1.5], tips[0], n0, tips[1]], mA, z, -.35, -.25, .9); plate([[rx + 2.5, ry + 1.5], tips[1], n1, tips[2]], mB, z, .25, -.35, .9); plate([[rx + 2.5, ry + 1.5], tips[2], base, [rx, ry + 2.5]], mA, z, -.1, .3, .95);
  for (let i = 0; i < 3; i++) cap(rx, ry, tips[i][0], tips[i][1], 1, .55, mF, z + .5, z + .5);
  ball(rx, ry + .4, 2.7, 2.3, mB, z + .4, 1.8);
  if (!far) for (let i = 0; i < 4; i++) if ((t + i * 11) % 34 < 20) { const g = .4 + (i % 3) * .17, k = i % 2; dBall(lerp(rx, lerp(tips[k][0], tips[k + 1][0], .5), g), lerp(ry, lerp(tips[k][1], tips[k + 1][1], .5), g), .45, .45, C.spark, z + .2); }
}
function hdDrache(P, X, Q) {
  const m = MD, bx = P.bx, by = P.by, t = X.t || 0, tuck = P.tuck || 0, w = X.walk || 0, wk = X.walking ? 1 : 0;
  const foot = (x, y, z, toe) => { ball(x, y, 4.7, 3.3, m.gold, z, 3.1); if (toe) for (const o of [1.2, 2.9]) dCap(x + o, y - .6, x + o + .3, y + 1.8, .3, m.seam, z + 4); };
  const lf = k => Math.max(0, Math.sin(w + k)) * 2.6 * wk, lx = k => Math.cos(w + k) * 2.6 * wk;
  // Flügel: Feder mit Nachschwingen, Finger spreizen beim Abschlag
  const wT = P.wT != null ? P.wT : .1 + P.wing * 1.15, wg = Q.spring('wing', wT, .34, .68), wb = Q.lag('wingB', wg.x, 3), wl = P.wl || 1;
  foot(bx - 12 + lx(3.1) + tuck * 3, -3 - lf(3.1) + by * tuck - tuck * 3, -6, 0); foot(bx + 6.5 + lx(0) - tuck * 2, -3 - lf(0) + by * tuck - tuck * 3.5, -6, 0);
  hdWing(bx + 4.5, -16.6 + by, wb + .08, clamp(.5 - wg.v * .9, .3, .74), -7, m.feltF, m.feltF, m.feltF, t + 9, 1, wl * .96);
  const rest = []; for (let i = 0; i <= 7; i++) rest.push([bx - 15 - i * 4.1, -7 + by * .6 - Math.sin(i * .7 + t * .08) * 1.3 * (i / 7) - (P.tail || 0) * i * .55 - tuck * i * .5]);
  const T = Q.chain('tail', rest, .3);
  capChain(T, 3.6, 1.3, m.gold, -1, -2.2);
  { const a = T[T.length - 1], b = T[T.length - 2], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    plate([[a[0] - ux - uy * 4.4, a[1] - uy + ux * 4.4], [a[0] + ux * 7.5, a[1] + uy * 7.5], [a[0] - ux + uy * 4.4, a[1] - uy - ux * 4.4], [a[0] + ux * .8, a[1] + uy * .8]], m.felt, -1.6, .1, -.3, .95);
    for (let i = 1; i < T.length - 1; i += 2) dCap(T[i][0] - 1, T[i][1] - 2.6, T[i][0] + .3, T[i][1] + 2.6, .3, m.seam, 3); }
  ball(bx - 2, -10 + by, 17, 9.3, m.gold, 0, 8.6); ball(bx + 8.5, -10 + by, 8.6, 8.2, m.gold, .4, 8);
  dBall(bx - 1, -3.6 + by, 14, 3.1, m.belly, 9.6, 0, m.gold); for (let i = 0; i < 6; i++) dCap(bx - 11 + i * 4.2, -5.6 + by, bx - 11 + i * 4.2, -2 + by, .26, m.seam, 9.6, m.belly);
  dCap(bx - 15, -12 + by, bx - 12, -17 + by, .28, m.seam, 9.6, m.gold);
  for (let i = 0; i < 6; i++) { const sx2 = bx - 13 + i * 4.9, d = (sx2 - (bx - 2)) / 17, sy2 = -10 - 9.3 * Math.sqrt(Math.max(0, 1 - d * d)) + by; ball(sx2, sy2 - .2, 2.1, 2.5, m.felt, .8, 2); }
  ball(bx - 10.5, -6.8 + by * .5 - tuck * 2, 6.2, 5.6, m.gold, 4.2, 5); foot(bx - 8.5 + lx(0) + tuck * 3.5, -2.9 - lf(0) + by * tuck - tuck * 3.2, 6.4, 1);
  const ar = P.arm || 0, fx2 = bx + 10.5 + lx(3.1) + ar * 7 - tuck * 2.5, fy2 = -2.9 - lf(3.1) - ar * 4 + by * tuck - tuck * 3.6;
  cap(bx + 8.5, -8.5 + by, fx2 - .5, fy2 - 1.5, 3.5, 3.2, m.gold, 5.2, 6.8); foot(fx2, fy2, 7, 1);
  const hx = bx + 16 + P.head, hy = -14 + by, hb = Q.follow('horn', hx - 4, hy - 10, .3, .72, 2.4);
  plate([[hx - 6, hy - 4.6], [hx - 11 + hb[0], hy - 14 + hb[1]], [hx - 1.6, hy - 7.4]], m.felt, 2.4, -.3, -.3, .9); plate([[hx - 6.4, hy - 6], [hx - 9.4 + hb[0] * .8, hy - 11.6 + hb[1] * .8], [hx - 4.2, hy - 7.6]], m.feltD, 2.5, 0, 0, 1);
  ball(hx, hy, 9.7, 8.7, m.gold, 3, 9); ball(hx + 7.2, hy + 3, 6.1, 5, m.gold, 5, 5.6); if (advOn()) hdHat(hx + .4, hy - 7.2, 10, 10.5, 'adv', -.08);
  dBall(hx + 8.2, hy + 3.9, 4.8, 3.1, m.belly, 11.2, 0, m.gold);
  ball(hx - 1 + hb[0] * .5, hy - 8.5 + hb[1] * .5, 2, 2.5, m.felt, 4.5, 2.2); ball(hx + 3.2 + hb[0] * .5, hy - 8 + hb[1] * .5, 1.8, 2.2, m.felt, 5.5, 2.2);
  dBall(hx + 11.8, hy + 1.5, .62, .5, m.seam, 12);
  aEye(hx + 3.1, hy - 1.7, 1.7, X.eye, sdep(3.1, -1.7, 9.7, 8.7, 3, 9));
  dBall(hx + 6.2, hy + 2.3, 1.6, .95, m.blush, 12, 0, m.gold);
  if (X.mouth === 'open') { dBall(hx + 9.6, hy + 6.2, 2.9, 1.8, m.mouth, 12); dBall(hx + 9.6, hy + 6.9, 1.6, .8, m.blush, 12, 0, m.mouth); }
  else { dCap(hx + 6.6, hy + 6, hx + 9, hy + 6.5, .3, m.seam, 12); dCap(hx + 9, hy + 6.5, hx + 11.4, hy + 5.6, .3, m.seam, 12); }
  hdWing(bx - 1, -17.4 + by, wg.x, clamp(.5 - wg.v * 1.1, .3, .78), 10.5, m.felt, m.feltD, m.feltD, t, 0, wl);
}

/* --- Triceratops-Zwillinge --- */
const MTRI = {}; const HORN = hmat('tri_horn', '#fbfbfb', { gloss: .1, dith: .3 }), HEARTW = hmat('tri_heart', '#fff0f7', { min: 3.2, dith: 0 });
function triM(id, pal) { if (MTRI[id]) return MTRI[id]; return MTRI[id] = { a: plush(id + 'a', pal.A, { dith: .7, noise: .4 }), l: plush(id + 'l', pal.L, { dith: .5, noise: .3, min: 1.6 }), c: plush(id + 'c', pal.C, { dith: .7, noise: .5 }), spot: hmat(id + 's', pal.spot, { dith: .4 }), pad: hmat(id + 'p', pal.pad, { dith: .3 }), bl: pal.blush ? hmat(id + 'b', pal.blush, { dith: .3 }) : 0, mo: hmat(id + 'm', '#a85a80', { min: 1.4, dith: 0 }) }; }
function hdHeart(x, y, s, mm, zmax, on) { dBall(x - s * .45, y - s * .2, s * .55, s * .55, mm, zmax, 0, on); dBall(x + s * .45, y - s * .2, s * .55, s * .55, mm, zmax, 0, on); dPoly([[x - s, y], [x + s, y], [x, y + s * 1.1]], mm, zmax, on); }
function hdTri(P, X, Q, pal, id) {
  const m = triM(id, pal), bx = P.bx, by = P.by, k = P.kick, w = X.walk || 0, wk = X.walking ? 1 : 0, sporty = id === 'piter' ? 1 : 0;
  const hx = bx + 17 + P.head + sporty, hy = -15 + by - sporty * 1.4;
  const T = Q.chain('tail', [[bx - 23, -9 + by], [bx - 28, -7.5 + by * .6 - (P.tail || 0)], [bx - 33, -6 - (P.tail || 0) * 1.6], [bx - 38.5, -5 - (P.tail || 0) * 2.2]], .26); capChain(T, 5.6, 1, m.a, -2, -2.6);
  ball(bx - 21 - k * 3, -4 - k * 4, 8.5, 4.2, m.a, 3, 3.6); dBall(bx - 28.6 - k * 3, -4 - k * 4, 2.4, 3.3, m.pad, 8, 0, m.a); if (pal.hearts) hdHeart(bx - 28.6 - k * 3, -4.4 - k * 4, 1.5, HEARTW, 8, m.pad);
  ball(bx - 6, -13 + by, 21, 12, m.a, 0, 10.5); dBall(bx - 5, -4.2 + by, 15, 3, m.l, 12, 0, m.a);
  for (const [dx, dy, r] of [[-12, -21, 3], [-4, -23, 2.2], [-16, -15, 2], [2, -19, 1.6], [-9, -17, 1.4]]) dBall(bx + dx, dy + by, r, r * .72, m.spot, 12, 0, m.a);
  const fr = X.frill || 0;
  if (fr < .5) { ball(hx - 7, hy - 3, 7, 13, m.c, 1, 5); ball(hx - 9, hy - 13, 4.5, 4, m.c, 1, 3.4); ball(hx - 11, hy - 2, 3.5, 4.5, m.c, 1, 3); ball(hx - 9, hy + 7, 4, 3.5, m.c, 1, 3); }
  ball(hx, hy, 12.5, 11.5, m.a, 4, 10.5); if (advOn()) hdHat(hx - 1.4, hy - 9.6, 11.5, 11.5, 'adv', -.1);
  cap(hx - 6, hy - 9, hx - 4, hy - 18, 1.9, .35, HORN, 3.4, 3.4); cap(hx - 1, hy - 9.5, hx + 3, hy - 21, 2.3, .35, HORN, 9.5, 9.5); cap(hx + 9, hy - 3, hx + 15, hy - 9, 2.1, .35, HORN, 10.5, 10.5);
  const ek = X.eye || 'open', zs = sdep(4, -1, 12.5, 11.5, 4, 10.5);
  if (ek === 'open') { dBall(hx + 4, hy - 1, 3, 3.4, C.pupil, zs + 2); dBall(hx + 4.9, hy - 2.6, 1, 1, C.glint, zs + 2); dBall(hx + 3.1, hy + .3, .5, .5, C.glint, zs + 2); } else aEye(hx + 4, hy - 1, 2.2, ek, zs);
  if (m.bl) dBall(hx + 8.5, hy + 5, 2.2, 1.1, m.bl, 16, 0, m.a);
  if (X.mouth === 'open') dBall(hx + 9, hy + 7, 2.2, 1.6, m.mo, 16); else { dCap(hx + 6.8, hy + 6.6, hx + 9, hy + 7.2, .32, m.mo, 16); dCap(hx + 9, hy + 7.2, hx + 11, hy + 6.8, .32, m.mo, 16); }
  ball(bx + 6 + Math.sin(w) * 2 * wk, -3.5 - Math.max(0, Math.cos(w)) * 1.6 * wk, 5, 3.5, m.a, 7, 3.2);
  const fx = bx + 19 + Math.sin(w + 3) * 2 * wk + P.arm * 7 + sporty * 2, fy = -3 - Math.max(0, Math.cos(w + 3)) * 1.6 * wk - P.arm * 3; ball(fx, fy, 4.5, 3, m.a, 10, 3); dBall(fx + 3.4, fy, 1.4, 1.9, m.pad, 14, 0, m.a);
  if (fr >= .5) { ball(hx + 12, hy - 2, 5, 13.5, m.c, 14.5, 4); ball(hx + 14, hy - 13, 3.5, 3.5, m.c, 14.5, 3); ball(hx + 14, hy + 9, 3.5, 3.5, m.c, 14.5, 3); if (pal.hearts) hdHeart(hx + 13, hy - 2.6, 2.6, HEARTW, 99, m.c); }
}

/* --- Filippo: kleines, immer fröhliches Capybara --- */
const MF = { a: plush('fi_a', '#e2b987'), sn: plush('fi_sn', '#6a4530', { dith: .6 }), d: hmat('fi_d', '#3a2216', { min: 1, dith: 0 }), bl: hmat('fi_bl', '#f2a48f', { dith: .3 }), hat: hmat('fi_hat', '#fafafa', { dith: .4 }) };
function hdFilippo(P, X, Q) {
  const m = MF, bx = P.bx, by = P.by, w = X.walk || 0, wk = X.walking ? 1 : 0, st = (k) => [Math.sin(w + k) * 1.8 * wk, Math.max(0, Math.cos(w + k)) * 1.5 * wk];
  let s = st(0); ball(bx - 10 + s[0], -2 - s[1], 3, 2.1, m.sn, -3, 2); s = st(3.1); ball(bx + 3 + s[0], -2 - s[1], 3, 2.1, m.sn, -3, 2);
  ball(bx - 3, -7.5 + by, 11.5, 7, m.a, 0, 6.5); for (let i = 0; i < 5; i++) dCap(bx - 10 + i * 4, -12 + by + (i % 2), bx - 8.6 + i * 4, -12 + by + (i % 2), .26, m.sn, 8, m.a);
  const hx = bx + 8 + P.head + P.arm * 3, hy = -10 + by, eo = Q.follow('ear', hx - 3, hy - 6, .3, .7, 1.4);
  ball(hx - 3 + eo[0], hy - 5.6 + eo[1], 1.9, 1.7, m.sn, 3.6, 1.6); ball(hx, hy, 7.5, 6.8, m.a, 3, 6.5); ball(hx + 6, hy + 1.5, 3.8, 4.6, m.sn, 6, 3.4); dBall(hx + 8.2, hy - .2, .45, .7, m.d, 99, 0, m.sn);
  aEye(hx + 1, hy - 1, 1.25, X.eye || 'happy', sdep(1, -1, 7.5, 6.8, 3, 6.5)); dBall(hx - 1, hy + 2.6, 1.3, .75, m.bl, 11, 0, m.a);
  s = st(3.1); ball(bx - 9 + s[0], -1.8 - s[1], 2.9, 1.9, m.sn, 5, 1.9); s = st(0); ball(bx + 6 + s[0], -1.8 - s[1], 2.9, 1.9, m.sn, 6.5, 1.9);
  if (X.stache) { dCap(hx + 3.4, hy + 4.8, hx + 8, hy + 4.8, .6, m.d, 99, m.sn); dBall(hx + 3, hy + 5.6, .7, .7, m.d, 99); dBall(hx + 8.2, hy + 5.6, .7, .7, m.d, 99); }
  if (advOn() && !X.hat) hdHat(hx - .2, hy - 5.6, 8, 8.6, 'adv', -.06);
  if (X.hat) { ball(hx - 1.4, hy - 9.4, 4.6, 3.6, m.hat, 8, 3.4); ball(hx + 2, hy - 10.4, 3.6, 3.1, m.hat, 8.4, 3); cap(hx - 3.6, hy - 6.4, hx + 3.6, hy - 6.4, 1.3, 1.3, m.hat, 8.6, 8.6); }
}

/* --- Stitchster: großer blauer Flausch-Chiller (eigenes Design), Strähne federt --- */
const MST = { a: plush('st_a', '#4f86d8'), bel: plush('st_bel', '#a6d6f4', { dith: .5, noise: .3, min: 1.6 }), d: hmat('st_d', '#22457e', { dith: .3 }), nav: hmat('st_nav', '#1d2a4a', { min: 1, dith: 0 }), mo: hmat('st_mo', '#5a1a3a', { min: 1.3, dith: 0 }) };
function hdStitchster(P, X, Q) {
  const m = MST, bx = P.bx, by = P.by, t = X.t || 0, w = X.walk || 0, wk = X.walking ? 1 : 0;
  ball(bx - 31, -11 + by, 3.6, 3.1, m.a, -2, 3); ball(bx - 25 - P.kick * 3, -5 - P.kick * 3, 8, 4.5, m.a, 3, 4);
  for (let i = 0; i < 7; i++) { const fx = bx - 26 + i * 5.2, d = (fx - (bx - 7)) / 24, fy = -15 - 13.5 * Math.sqrt(Math.max(0, 1 - d * d)) + by; ball(fx, fy + .2, 2.5, 2.9, m.a, .6, 2.3); }
  ball(bx - 7, -15 + by, 24, 13.5, m.a, 0, 11.5); dBall(bx - 5, -5.6 + by, 19, 4, m.bel, 13, 0, m.a);
  for (let i = 0; i < 8; i++) dCap(bx - 24 + i * 5.4, -21 + by + ((i * 7) % 5), bx - 22.4 + i * 5.4, -22 + by + ((i * 7) % 5), .26, m.d, 13, m.a);
  if (X.sore) for (let i = 0; i < 3; i++) { const x = bx - 14 + i * 7, y = -27 + by; dCap(x, y, x + 2, y - 2, .34, C.red, 13); dCap(x + 2, y - 2, x + 4, y, .34, C.red, 13); }
  const hx = bx + 19 + P.head, hy = -20 + by, eo = Q.follow('ears', hx - 3, hy - 13, .24, .78, 2.6);
  ball(hx - 8 + eo[0], hy - 11 + eo[1], 4.4, 3.9, m.a, 2, 3.2); dBall(hx - 8 + eo[0], hy - 11 + eo[1], 2.2, 1.9, m.bel, 99, 0, m.a);
  for (const [dx, dy, r] of [[-12.4, 2, 2.5], [-12, 6, 2.3], [-10, 9.4, 2.1]]) ball(hx + dx, hy + dy, r, r, m.a, 3, r);
  ball(hx, hy, 14, 12.5, m.a, 3.5, 12); if (advOn()) hdHat(hx + .6, hy - 10.4, 13.5, 14, 'adv', -.08);
  ball(hx + 1 + eo[0] * .7, hy - 11.6 + eo[1] * .7, 4.2, 3.3, m.a, 7, 3.4); dBall(hx + 1 + eo[0] * .7, hy - 11.6 + eo[1] * .7, 2.1, 1.6, m.bel, 99, 0, m.a);
  for (const [i, dx, h] of [[0, -4.5, 6.5], [1, -1.5, 10], [2, 2, 7.5]]) { const p = Q.chain('tuft' + i, [[hx + dx, hy - 11], [hx + dx + .5, hy - 11 - h * .5], [hx + dx + 1.6, hy - 11 - h]], .3); capChain(p, 1.7, .55, m.d, 12.6, 13); }
  const ek = X.eye || 'open';
  if (ek === 'open' || ek === 'angry') { for (const [ex, rw] of [[hx + 4, 2.6], [hx + 10.5, 2]]) { dBall(ex, hy - 1, rw + .1, 2.4, C.white, 18); dBall(ex + .5, hy - .5, rw * .62, 1.7, m.nav, 18); dBall(ex, hy - 3.1, rw + .6, 1.6, ek === 'angry' ? m.d : m.a, 18); dCap(ex - rw, hy - 1.8, ex + rw, hy - 1.8, .34, m.nav, 18); } }
  else { aEye(hx + 4, hy - 1, 2, ek, 15); aEye(hx + 10.5, hy - 1, 1.6, ek, 14); }
  ball(hx + 12.5, hy + 2.5, 2.3, 1.7, m.d, 8.6, 1.6); dBall(hx + 12, hy + 2, .5, .5, C.glint, 99, 0, m.d);
  if (X.mouth === 'open' || X.mouth === 'o') dBall(hx + 9, hy + 7, 2.4, 1.9, m.mo, 18); else { dCap(hx + 6.4, hy + 6.2, hx + 9, hy + 6.9, .32, m.d, 18); dCap(hx + 9, hy + 6.9, hx + 11.6, hy + 6.2, .32, m.d, 18); }
  ball(bx + 6 + Math.sin(w) * 2 * wk + P.arm * 8, -4 - P.arm * 4, 5, 3.5, m.a, 8, 3.2); ball(bx + 13 + Math.sin(w + 3) * 2 * wk, -3, 4.5, 3, m.a, 9, 3);
}

/* --- Roby: Robbe mit hellblauer Kappe und Oberteil --- */
const MR = { f: plush('ro_f', '#9c9ca6', { dith: .6, noise: .35 }), fl: plush('ro_fl', '#c9c9d0', { dith: .5, noise: .3 }), sh: plush('ro_sh', '#8fd0f2', { dith: .6, noise: .3 }), shd: hmat('ro_shd', '#5fa8d6', { dith: .3 }), wh: hmat('ro_wh', '#f4f8fb', { min: 3, dith: 0 }), d: hmat('ro_d', '#55555f', { min: 1, dith: 0 }), kiss: hmat('ro_kiss', '#ff5f8a', { min: 2.6, dith: 0 }) };
function hdRoby(P, X, Q) {
  const m = MR, bx = P.bx, by = P.by, k = P.kick, w = X.walk || 0, wv = X.walking ? 1 : 0, f1 = Math.sin(w) * 2.5 * wv, l1 = Math.max(0, Math.cos(w)) * 2 * wv, l2 = Math.max(0, -Math.cos(w)) * 2 * wv;
  ball(bx - 4 - f1, -2.2 - l2, 4.6, 2.5, m.f, -4, 2.2);
  const fb = Q.chain('flb', [[bx - 6, -15 + by], [bx - 7.6 - P.arm, -11.4 + by], [bx - 9 - P.arm * 2, -8 + by]], .34); capChain(fb, 2.1, 1.5, m.f, -5, -5.4);
  ball(bx, -11 + by, 9.5, 10, m.f, 0, 8.5); ball(bx + .5, -14.5 + by, 10, 7, m.sh, .8, 8.6);
  dCap(bx - 3.6, -20.8 + by, bx + 5.4, -20.8 + by, .8, m.wh, 11, m.sh); hdHeart(bx + 4, -14.4 + by, 1.5, m.wh, 11, m.sh); dCap(bx - 8, -9.4 + by, bx + 8.4, -9 + by, .34, m.shd, 11, m.sh); dCap(bx - 5, -17 + by, bx - 3.6, -12 + by, .26, m.shd, 11, m.sh);
  ball(bx + 5 + f1 + k * 8, -2.2 - l1 - k * 7, 4.6, 2.5, m.f, 5, 2.3);
  const hx = bx + 2 + P.head, hy = -28 + by;
  ball(hx, hy, 9, 8.5, m.f, 2.5, 8.2); ball(hx + 5.5, hy + 3, 4.5, 3, m.fl, 6.4, 3.2);
  dBall(hx + 8, hy + 1.3, 1.8, 1.3, C.pupil, 99, 0, m.fl); dBall(hx + 7.6, hy + .8, .45, .45, C.glint, 99, 0, C.pupil);
  for (const dy of [2.6, 4.2]) { cap(hx + 8, hy + dy, hx + 13, hy + dy - .6, .3, .25, m.wh, 9.6, 9.6); dCap(hx + 3, hy + dy, hx - .6, hy + dy + .5, .26, m.d, 12, m.f); }
  const ek = X.eye, z1 = sdep(2.5, -1.5, 9, 8.5, 2.5, 8.2); aEye(hx + 2.5, hy - 1.5, 1.45, ek, z1); aEye(hx + 6.5, hy - 1.5, 1.15, ek, z1 - .6);
  if (X.mouth === 'kiss') { ball(hx + 9.4, hy + 5, 1.8, 1.8, m.kiss, 8.6, 1.6); dBall(hx + 9.8, hy + 5, .6, .6, C.pupil, 99, 0, m.kiss); }
  else if (X.mouth === 'open') dBall(hx + 6, hy + 5.6, 1.9, 1.5, C.pupil, 12); else { dCap(hx + 4.6, hy + 5.4, hx + 6.6, hy + 5.9, .3, m.d, 12); dCap(hx + 6.6, hy + 5.9, hx + 8.4, hy + 5.2, .3, m.d, 12); }
  // Kappe: Halbkugel mit weißen Streifen, Schirm, Knopf
  if (advOn()) hdHat(hx - .2, hy - 6.6, 10.5, 10, 'adv', -.06); else {
  ball(hx - .5, hy - 6.6, 9.4, 5.4, m.sh, 4.6, 8); for (const dx of [-5.4, 1.8]) dCap(hx - .5 + dx, hy - 11.6, hx - .5 + dx, hy - 2.6, 1.3, m.wh, 99, m.sh);
  dCap(hx - 9.6, hy - 3.6, hx + 8.6, hy - 3.6, .5, m.shd, 99, m.sh); cap(hx + 5, hy - 4.6, hx + 14, hy - 4, 1.5, 1.1, m.sh, 9, 10); ball(hx - .5, hy - 12, 1.2, 1.1, m.wh, 12, 1); }
  const ex = bx + 10 + P.arm * 9, ey = -13 + by - P.arm * 4, ff = Q.chain('flf', [[bx + 5, -16 + by], [lerp(bx + 5, ex, .55), lerp(-16 + by, ey, .55) + 1.2], [ex, ey]], .5);
  ball(bx + 4, -17 + by, 3.6, 2.9, m.sh, 8.4, 3); capChain(ff, 2.2, 1.6, m.f, 9, 11); if (X.prop) hdAfter.push(() => X.prop(ex, ey));
}

/* --- Bärchen-Mafia: grauer Bär (weißer Hoodie, grüne Brille) und brauner Bär (grüner Regenmantel) --- */
const MB = {
  g: plush('be_g', '#bdbdc6', { dith: .6, noise: .4 }), gm: plush('be_gm', '#e4e4ea', { dith: .4 }), b: plush('be_b', '#7a563e', { dith: .7, noise: .5 }), bm: plush('be_bm', '#a9835f', { dith: .5 }),
  hood: plush('be_hood', '#f3f3f6', { dith: .5, noise: .25 }), hoodD: hmat('be_hoodD', '#cfcfd8', { dith: .3 }), pant: plush('be_pant', '#e8307e', { dith: .5 }), rain: hmat('be_rain', '#86d93c', { gloss: .1, dith: .4 }), rainD: hmat('be_rainD', '#57a526', { dith: .3 }),
  vis: hmat('be_vis', '#58e070', { gloss: .2, min: 2.6, dith: .2 }), visD: hmat('be_visD', '#1f6b2a', { min: 1.2, dith: 0 }), strap: hmat('be_strap', '#c6e84a', { min: 2.4, dith: 0 }), nose: hmat('be_nose', '#ff4f9a', { min: 2.4, dith: 0 }), btn: hmat('be_btn', '#f4f4f6', { min: 3, dith: 0 }),
};
function hdBear(P, X, Q, kind) {
  const grey = kind === 'grey', m = MB, fur = grey ? m.g : m.b, mz = grey ? m.gm : m.bm, coat = grey ? m.hood : m.rain, coatD = grey ? m.hoodD : m.rainD;
  const bx = P.bx, by = P.by, k = P.kick, w = X.walk || 0, wv = X.walking ? 1 : 0, f1 = Math.sin(w) * 2 * wv, l1 = Math.max(0, Math.cos(w)) * 1.8 * wv, l2 = Math.max(0, -Math.cos(w)) * 1.8 * wv;
  const hx = bx + 1.5 + P.head, hy = -21 + by;
  ball(bx - 3 - f1, -2.3 - l2, 3.6, 2.4, fur, -3, 2.2);
  if (!grey) { const ho = Q.follow('hood', hx - 2, hy, .3, .72, 1.6); ball(hx - 2.4 + ho[0], hy - .4 + ho[1], 9.6, 9.1, m.rain, 0, 6); }
  else ball(hx - 4.4, hy + 5.4, 5, 3.6, m.hood, -1, 3.4);                                                    // Kapuze im Nacken
  cap(bx - 4, -12 + by, bx - 6 - P.arm, -6 + by, 2, 1.8, coat, -4, -4);
  ball(bx, -8.5 + by, 7.5, 8, coat, 0, 7);
  if (grey) { ball(bx, -3.6 + by, 7, 3.6, m.pant, .4, 6.6); dCap(bx - 4, -12 + by, bx + 4, -6 + by, .45, m.strap, 9, m.hood); dBall(bx + 3, -10 + by, 1.5, 1.5, m.strap, 9, 0, m.hood); for (const dx of [-.6, 1.6]) dCap(bx + dx, -15 + by, bx + dx - .4, -11.4 + by, .26, m.hoodD, 9, m.hood); dCap(bx - 5.6, -6.6 + by, bx + 6, -6.2 + by, .34, m.hoodD, 9, m.hood); }
  else { for (let i = 0; i < 3; i++) dBall(bx + 4, -13 + by + i * 3, .7, .7, m.btn, 9, 0, m.rain); dCap(bx + 2.4, -15 + by, bx + 2.6, -2 + by, .26, m.rainD, 9, m.rain); dCap(bx - 6, -3.4 + by, bx + 6.4, -3 + by, .34, m.rainD, 9, m.rain); dCap(bx - 5, -11 + by, bx - 3.6, -7 + by, .26, m.rainD, 9, m.rain); }
  ball(bx + 4 + f1 + k * 6, -2.3 - l1 - k * 5, 3.6, 2.4, fur, 4, 2.3);
  const eo = Q.follow('ears', hx, hy - 8, .3, .7, 1.2);
  ball(hx - 5 + eo[0], hy - 6 + eo[1], 2.9, 2.9, fur, 1.6, 2.4); dBall(hx - 5 + eo[0], hy - 6 + eo[1], 1.4, 1.4, mz, 99, 0, fur); ball(hx + 2 + eo[0], hy - 7.5 + eo[1], 2.6, 2.6, fur, 4, 2.4);
  if (advOn()) hdHat(hx + .2, hy - 6.2, 9, 10.6, 'adv', -.08);
  ball(hx, hy, 8, 7.5, fur, 2, 7.4); ball(hx + 4.5, hy + 2, 3.5, 2.6, mz, 6, 2.8); dBall(hx + 7, hy + 1, 1.3, 1, grey ? m.nose : C.pupil, 99, 0, mz);
  const z1 = sdep(2, -1, 8, 7.5, 2, 7.4);
  if (grey) { dCap(hx - .8, hy - 1.6, hx + 9.4, hy - 1.6, 2.2, m.visD, 14); dCap(hx - .4, hy - 1.7, hx + 9, hy - 1.7, 1.5, m.vis, 14, m.visD); dCap(hx, hy - 2.6, hx + 3, hy - 2.7, .3, C.glint, 14, m.vis); dBall(hx + 9.6, hy - 1.6, .7, .7, C.spark, 16); dBall(hx - 1.4, hy - 1.6, .55, .55, C.spark, 16); dCap(hx - 1, hy - 1.4, hx - 6, hy - .6, .5, m.visD, 13); }
  else { aEye(hx + 2, hy - 1, 1.15, X.eye, z1); aEye(hx + 5.5, hy - 1, .95, X.eye, z1 - .5); cap(hx - 7, hy - 2, hx - 6, hy - 6.2, 1.1, 1.1, m.rain, 7.4, 8); cap(hx - 6, hy - 6.2, hx + 3, hy - 8.8, 1.1, 1.1, m.rain, 8, 9.6); }
  if (X.mouth === 'open') dBall(hx + 5, hy + 4.6, 1.4, 1.1, C.pupil, 12); else dCap(hx + 4, hy + 4.3, hx + 6.2, hy + 4.2, .28, C.pupil, 12);
  const ex = bx + 8 + P.arm * 7, ey = -10 + by - P.arm * 3;
  ball(bx + 3, -12.4 + by, 2.6, 2.4, coat, 7, 2.2); cap(bx + 3, -12 + by, ex, ey, 2, 1.8, coat, 7.6, 10); dCap(lerp(bx + 3, ex, .75) - .4, lerp(-12 + by, ey, .75) - 1.6, lerp(bx + 3, ex, .75) + .4, lerp(-12 + by, ey, .75) + 1.6, .34, coatD, 13, coat); ball(ex + .4, ey, 1.9, 1.9, fur, 10.4, 1.7);
}

/* --- Velma: Tentakel mit laufenden Wellen, die der Bewegung nachhängen --- */
const MV = { y: plush('ve_y', '#f3b83e', { dith: .6, noise: .3, gloss: .03 }), yd: plush('ve_yd', '#d69a22', { dith: .6, noise: .3 }), yl: hmat('ve_yl', '#ffd774', { dith: .3 }), su: hmat('ve_su', '#ffe7b0', { min: 3, dith: 0 }), mo: hmat('ve_mo', '#8a4a10', { min: 1.4, dith: 0 }), bl: hmat('ve_bl', '#ff9e7a', { dith: .3 }) };
function hdVelma(P, X, Q) {
  const m = MV, bx = P.bx, by = P.by, t = X.t || 0, lagv = Q.follow('lag', bx, -15, .12, .86, 7);
  const tent = i => { const sgn = i < 4 ? -1 : 1, spread = Math.abs(i - 3.5), base = bx - 8 + i * 2.3, pts = [[base, -15 + by]]; let x = base, y = -15 + by, ang = Math.PI / 2 + sgn * (.2 + spread * .16);
    for (let j = 0; j < 7; j++) { ang += sgn * (.05 + j * .06 + spread * .03) + Math.sin(t * .09 + i * .9 + j * .55) * .12 + lagv[0] * .012 * j; x += Math.cos(ang) * 3.3; y += Math.sin(ang) * 3.3; if (y > -1.2) { y = -1.2; ang -= sgn * .5; } pts.push([x + lagv[0] * j * .16, y]); } return pts; };
  const dots = (p, z) => { for (let j = 1; j < p.length - 1; j++) dBall(p[j][0], p[j][1] + 1.2, .45, .45, m.su, z + 4); };
  for (const i of [0, 2, 5, 7]) capChain(tent(i), 2.5, .9, m.yd, -4, -5);
  if (X.reach) { const r = X.reach, y0 = -14 + by, p = [[bx + 6, y0]]; for (let j = 1; j <= 8; j++) p.push([bx + 6 + r * j / 8, y0 + Math.sin(j * .8 + t * .4) * 1.5]); capChain(p, 2.5, 1.3, m.y, 9, 10); ball(p[8][0] + 1, p[8][1], 2.6, 2.1, m.y, 10, 2); dots(p, 10); }
  ball(bx + 1, -29 + by, 13.5, 14.5, m.y, 0, 12); if (advOn()) hdHat(bx + 1.6, -41.4 + by, 12.5, 9, 'adv', -.08);
  for (const [dx, dy, r] of [[-6, -36, 1.6], [-2, -40, 1.1], [-9, -29, 1.2], [3, -34, .9]]) dBall(bx + dx, dy + by, r, r, m.yl, 14, 0, m.y);
  const ek = X.eye || 'open', ey = -24 + by;
  if (ek === 'open' || ek === 'angry') { dBall(bx + 6, ey, 2.8, 3.2, C.white, 14); dBall(bx + 6.9, ey + .5, 1.45, 1.9, C.pupil, 14); dBall(bx + 6.3, ey - .6, .5, .5, C.glint, 14); dBall(bx + 12, ey, 1.9, 2.8, C.white, 14); dBall(bx + 12.5, ey + .5, 1.05, 1.7, C.pupil, 14); if (ek === 'angry') { dCap(bx + 3, ey - 4.4, bx + 8.6, ey - 3, .45, C.pupil, 14); dCap(bx + 10.4, ey - 3, bx + 14, ey - 4.2, .45, C.pupil, 14); } }
  else { aEye(bx + 6, ey, 1.9, ek, 11); aEye(bx + 12, ey, 1.4, ek, 9); }
  if (X.mouth === 'open') dBall(bx + 10, -18.5 + by, 2, 1.6, m.mo, 14); else { dCap(bx + 8.2, -19.4 + by, bx + 10, -18.8 + by, .3, m.mo, 14); dCap(bx + 10, -18.8 + by, bx + 11.8, -19.4 + by, .3, m.mo, 14); }
  dBall(bx + 3, -20 + by, 1.6, .9, m.bl, 14, 0, m.y);
  for (const i of [1, 3, 4, 6]) { const p = tent(i); capChain(p, 2.5, .9, m.y, 6.5, 7.5); dots(p, 7.5); }
}

/* --- Der Wecker --- */
const MW = { a: hmat('we_a', '#e0483e', { gloss: .06, dith: .4 }), face: hmat('we_f', '#fffaf0', { min: 2.6, dith: .2 }), dk: hmat('we_dk', '#2c2c36', { min: 1, dith: 0 }), glove: hmat('we_gl', '#f4f4f6', { dith: .3 }), shoe: hmat('we_sh', '#34343f', { gloss: .05, dith: .3 }) };
function hdWecker(P, X, Q) {
  const m = MW, bx = P.bx, by = P.by, t = X.t || 0, rg = X.ring ? Math.sin(t * 1.6) : 0, wv = X.walking ? 1 : 0, w = X.walk || 0, k = P.kick;
  const f1 = Math.sin(w) * 3 * wv, l1 = Math.max(0, Math.cos(w)) * 2.5 * wv, l2 = Math.max(0, -Math.cos(w)) * 2.5 * wv;
  cap(bx - 6, -9 + by, bx - 7 - f1, -2.5 - l2, 1.3, 1.3, C.metalD, -4, -4); ball(bx - 6.5 - f1, -2 - l2, 4.2, 2.3, m.shoe, -3.4, 2.2);
  cap(bx - 12, -24 + by, bx - 19, -15 + by, 1.3, 1.3, C.metalD, -4, -4); ball(bx - 19.5, -14 + by, 2.9, 2.9, m.glove, -3.6, 2.6);
  const cx = bx + rg * 1.5, cy = -25 + by, hm = Q.follow('hammer', cx, cy - 23, .3, .7, 2.4);
  ball(cx - 10, cy - 17, 6, 4.5, C.metal, -1, 4.2); ball(cx + 10, cy - 17, 6, 4.5, C.metal, 1, 4.2);
  cap(cx, cy - 16, cx + rg * 7 + hm[0], cy - 23, .8, .8, C.metalD, 0, 0); ball(cx + rg * 7 + hm[0], cy - 23.5, 2.1, 2.1, C.metal, .4, 2);
  cap(bx + 6, -9 + by, bx + 7 + f1 + k * 10, -2.5 - l1 - k * 8, 1.3, 1.3, C.metal, 1, 2); ball(bx + 8 + f1 + k * 10, -2 - l1 - k * 8, 4.2, 2.3, m.shoe, 2.6, 2.2);
  ball(cx, cy, 17, 17, m.a, 0, 9); if (advOn()) hdHat(cx, cy - 16.4, 11, 4.5, 'adv', -.06);
  dBall(cx + 1.5, cy, 13.6, 13.6, m.dk, 12); dBall(cx + 1.5, cy, 13, 13, m.face, 12, 0, m.dk);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, sz = i % 3 ? .4 : .8; dBall(cx + 1.5 + Math.sin(a) * 11, cy - Math.cos(a) * 11, sz, sz, m.dk, 12, 0, m.face); }
  dCap(cx + 1.5, cy, cx + 1.5, cy - 8.6, .5, m.dk, 12, m.face); dCap(cx + 1.5, cy, cx - 2, cy + 5.4, .7, m.dk, 12, m.face); dBall(cx + 1.5, cy, 1.2, 1.2, m.a, 12);
  const ek = X.eye || 'open';
  if (ek === 'open' || ek === 'angry') { for (const ex of [cx - 3.5, cx + 6.5]) { dBall(ex, cy - 3, 2, 2.5, C.pupil, 12); dBall(ex + .6, cy - 4, .6, .6, C.glint, 12); } dCap(cx - 6.5, cy - 8, cx - 1, cy - 6.5, .5, C.pupil, 12); dCap(cx + 4, cy - 6.5, cx + 9.5, cy - 8, .5, C.pupil, 12); }
  else { aEye(cx - 3.5, cy - 3, 1.8, ek, 9); aEye(cx + 6.5, cy - 3, 1.8, ek, 9); }
  if (X.mouth === 'open' || X.ring) { dBall(cx + 2, cy + 7, 4, 2.6, C.pupil, 12); dCap(cx, cy + 5.8, cx + 4, cy + 5.8, .5, C.white, 12, C.pupil); } else if (X.mouth === 'o') dBall(cx + 2, cy + 7, 1.5, 1.5, C.pupil, 12); else dCap(cx - 1, cy + 7, cx + 5, cy + 7, .5, C.pupil, 12);
  const ex = bx + 17 + P.arm * 10, ey = -20 + by - P.arm * 5; cap(bx + 13, -25 + by, ex, ey, 1.3, 1.3, C.metal, 9.5, 11); ball(ex + 1, ey, 3.1, 3.1, m.glove, 11, 2.8);
  if (X.ring) hdAfter.push(() => { for (let i = 0; i < 3; i++) { const o = ((t >> 1) + i) % 3; L(cx - 21 - o * 3, cy - 18 + i * 5, cx - 25 - o * 3, cy - 20 + i * 5, .8, '#ffe26b'); L(cx + 21 + o * 3, cy - 18 + i * 5, cx + 25 + o * 3, cy - 20 + i * 5, .8, '#ffe26b'); } });
}

/* ================= Feder-Physik je Figur ================= */
function hdQ(f, m, ax) {
  const sc = f.d.sc || 1, q = m.q || (m.q = {}), toW = p => [ax + f.face * p[0] * sc, f.y + p[1] * sc], floor = Math.max(GY, f.y) - 1.5;
  return {
    follow(key, lx, ly, k, d, max) { const tg = toW([lx, ly]); let s = q[key]; if (!s) s = q[key] = { x: tg[0], y: tg[1], vx: 0, vy: 0 }; s.vx = (s.vx + (tg[0] - s.x) * k) * d; s.vy = (s.vy + (tg[1] - s.y) * k) * d; s.x += s.vx; s.y += s.vy;
      let ox = (s.x - tg[0]) * f.face / sc, oy = (s.y - tg[1]) / sc; const l = Math.hypot(ox, oy); if (l > max) { ox *= max / l; oy *= max / l; s.x = tg[0] + ox * f.face * sc; s.y = tg[1] + oy * sc; } return [ox, oy]; },
    spring(key, target, k, d) { let s = q[key]; if (!s) s = q[key] = { x: target, v: 0 }; s.v = (s.v + (target - s.x) * k) * d; s.x += s.v; return s; },
    lag(key, v, n) { let s = q[key]; if (!s) s = q[key] = []; s.push(v); if (s.length > n) s.shift(); return s[0]; },
    chain(key, rest, stiff) {
      let ch = q[key]; const n = rest.length; if (!ch || ch.p.length !== n) ch = q[key] = { p: rest.map(toW), o: rest.map(toW) };
      ch.p[0] = toW(rest[0]); ch.o[0] = ch.p[0];
      for (let i = 1; i < n; i++) { const p = ch.p[i], o = ch.o[i], vx = (p[0] - o[0]) * .9, vy = (p[1] - o[1]) * .9; ch.o[i] = [p[0], p[1]]; const tg = toW(rest[i]), k = stiff * (1 - i / n * .7); p[0] += vx + (tg[0] - p[0]) * k; p[1] += vy + .1 * sc + (tg[1] - p[1]) * k; if (p[1] > floor) p[1] = floor; }
      for (let it = 0; it < 2; it++) for (let i = 1; i < n; i++) { const a = ch.p[i - 1], b = ch.p[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, sl = Math.hypot(rest[i][0] - rest[i - 1][0], rest[i][1] - rest[i - 1][1]) * sc / d; b[0] = a[0] + dx * sl; b[1] = a[1] + dy * sl; }
      return ch.p.map(p => [(p[0] - ax) * f.face / sc, (p[1] - f.y) / sc]);
    },
  };
}

/* ================= Licht je Arena ================= */
const LIGHT0 = { dir: [.5, -.66, .56], key: [1.04, 1, .95], amb: [.84, .72, .96], rim: [.9, .9, 1], rimDir: [-.6, -.8], bias: 0 };
const LIGHTS = [
  { dir: [.5, -.66, .56], key: [1.1, .98, .8], amb: [.86, .68, .88], rim: [1, .78, .42], rimDir: [-.55, -.83], bias: -.1 },     // Gehölz
  { dir: [.45, -.7, .56], key: [1.04, 1.02, .96], amb: [.84, .76, .96], rim: [1, 1, 1], rimDir: [-.6, -.8], bias: .15 },          // Werkstatt
  { dir: [.55, -.62, .56], key: [1.08, 1.03, .9], amb: [.78, .76, 1.04], rim: [.8, .92, 1], rimDir: [-.7, -.7], bias: .2 },       // Passau
  { dir: [.6, -.56, .56], key: [1.14, 1.02, .82], amb: [.9, .66, .84], rim: [1, .82, .5], rimDir: [-.8, -.6], bias: .15 },        // Pullman City
  { dir: [.5, -.68, .54], key: [1.12, 1.06, .9], amb: [.74, .8, 1.08], rim: [.7, .96, 1], rimDir: [-.7, -.7], bias: .3 },         // Cabo Verde
  { dir: [.4, -.6, .68], key: [.92, .86, 1.12], amb: [.62, .5, 1.1], rim: [1, .5, .16], rimDir: [-.9, -.4], bias: -.55 },         // Halloween
  { dir: [.45, -.66, .6], key: [1.02, .98, 1.02], amb: [.78, .72, 1.04], rim: [1, .8, .9], rimDir: [-.6, -.8], bias: 0 },         // Kuschelbett
  { dir: [.6, -.55, .58], key: [1.1, .96, .92], amb: [.76, .64, 1.04], rim: [1, .62, .66], rimDir: [-.85, -.5], bias: -.05 },     // Dantebad
  { dir: [.58, -.62, .52], key: [1.16, 1.05, .84], amb: [.86, .62, .88], rim: [1, .93, .7], rimDir: [-.7, -.7], bias: .2 },       // Karnak
  { dir: [.6, -.6, .52], key: [.86, .97, 1.16], amb: [.5, .56, 1.08], rim: [1, .56, .2], rimDir: [-.96, -.28], bias: -.75 },      // Jurte
];
function hdLight() { if (scene === 'fight') return LIGHTS[arena] || LIGHT0; if (scene === 'dialog' && typeof dlg !== 'undefined' && dlg && LIGHTS[dlg.bg]) return LIGHTS[dlg.bg]; return LIGHT0; }

/* ================= Anschluss an die Kämpfer ================= */
const hdHumanOf = (f, m, Q, who) => hdHuman(styleFor(who), m.P, Object.assign(m.X, { who, phones: who === 'schnabster' && f.st === 'block' }), Q);
for (const id in FD) { const d = FD[id]; if (d.cls === 'human' && !d.duo) d.drawHD = function (f, m, Q) { hdHumanOf(f, m, Q, this.who); }; }
FD.schnoedels.drawHD = (f, m, Q) => hdHumanOf(f, m, Q, m.who);
FD.piglet.drawHD = (f, m, Q) => hdPiglet(m.P, Object.assign(m.X, { butt: (f.st === 'sup' && f.n > 4 && f.n < 66) || (f.st === 'idle' && f.idleT % 420 > 350), prop: (f.st === 'spc' && f.n < 10) ? (x, y) => PROJ.whisky({ x, y: y - 3 }) : (f.st === 'win' ? (x, y) => PROJ.whisky({ x: x + 1, y: y - 4 }) : null) }), Q);
FD.drache.drawHD = (f, m, Q) => hdDrache(m.P, Object.assign(m.X, { mouth: (f.st === 'spc' && f.n > 6) || (f.st === 'sup' && f.dive) ? 'open' : m.X.mouth }), Q);
FD.pipa.drawHD = (f, m, Q) => hdTri(m.P, Object.assign(m.X, { frill: (f.st === 'spc' && f.n > 4 && f.n < 20) || (f.st === 'sup' && f.n < 40) ? 1 : 0 }), Q, TRIPAL.pipa, 'pipa');
FD.piter.drawHD = (f, m, Q) => { hdTri(m.P, m.X, Q, TRIPAL.piter, 'piter'); if (f.st === 'sup' && f.n < 44) hdAfter.push(() => spezi(30 / (f.d.sc || 1), -30 / (f.d.sc || 1) + Math.sin(f.t) * 2)); };
FD.filippo.drawHD = (f, m, Q) => hdFilippo(m.P, Object.assign(m.X, { hat: f.st === 'sup' || f.st === 'win', stache: f.st === 'win' || f.st === 'sup' }), Q);
FD.stitchster.drawHD = (f, m, Q) => hdStitchster(m.P, Object.assign(m.X, { sore: f.sore > 0 }), Q);
FD.roby.drawHD = (f, m, Q) => hdRoby(m.P, Object.assign(m.X, { mouth: (f.st === 'spc' && f.n < 14) || f.st === 'sup' ? 'kiss' : m.X.mouth }), Q);
FD.kidbears.drawHD = (f, m, Q) => hdBear(m.P, m.X, Q, m.who);
FD.velma.drawHD = (f, m, Q) => hdVelma(m.P, Object.assign(m.X, { reach: (f.reach || 0) / f.d.sc }), Q);
FD.wecker.drawHD = (f, m, Q) => hdWecker(m.P, Object.assign(m.X, { ring: f.st === 'spc' || f.st === 'sup' || f.st === 'win' }), Q);

/* Gastauftritte (Anu, Matteo): eigene kleine Leinwand, gleicher Stil */
const CAMEO = {};
function hdCameo(key, who, P, X, face, x, y, k) {
  let o = CAMEO[key]; if (!o || o.cv.width !== HD.LW * HD.S) { const cv = HD.canvas(); o = CAMEO[key] = { cv, ctx: cv.getContext('2d'), q: {} }; }
  if (o.tick !== tick) { o.tick = tick; const f = { x, y, face, d: { sc: 1 } }; HD.begin({ face, sc: 1 }); hdAfter.length = 0; hdHuman(HUM[who], P, Object.assign({ who }, X), hdQ(f, o, x)); HD.end(o.ctx, hdLight()); }
  c.save(); c.translate(q(x), q(y)); c.scale(face * k, k); sprImg(o.cv, k < 1); c.restore();
}
/* Der Drache fliegt: nach dem Absprung „hoch“ halten */
FD.drache.fly = 1;
{ const p0 = FD.drache.posex;
  FD.drache.posex = function (f, P) {
    if (p0) p0(f, P); P.tuck = 0; P.rot = 0; P.wl = 1; P.wT = .1 + P.wing * 1.15;
    if (f.st === 'jump' || f.st === 'akick') { P.tuck = .7; P.wl = 1.35; P.wT = f.vy < 0 ? .2 : 1.2;
      if (f.flying > 0) { f.fl = ((f.fl || 0) + 1 / 22) % 1; const dn = f.fl < .36, e = dn ? ease(f.fl / .36) : ease((f.fl - .36) / .64); P.wT = dn ? lerp(1.5, -.42, e) : lerp(-.42, 1.5, e); P.tuck = 1; P.wl = 1.7; P.rot = clamp(-.1 - f.vy * .02, -.3, .2); P.sy = 1 + (dn ? .04 : -.02); P.sx = 1 - (dn ? .03 : -.015); } }
    if (f.st === 'sup') { P.wT = .6 + Math.sin(f.t * .6) * .8; P.wl = 1.5; P.tuck = .8; }
  }; }
