'use strict';
/* ==========================================================
   Figuren-Zeichnungen (Blickrichtung rechts, Ursprung = Boden unter der Figur)
   ========================================================== */

/* 2-Gelenk-IK: liefert Gelenk + Endpunkt. dir 1 = Knie nach vorn, -1 = Ellbogen nach unten */
function ik(ax, ay, bx, by, l1, l2, dir) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); const mx = l1 + l2 - .02;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } if (d < .01) d = .01;
  const a = Math.atan2(dx, dy), cb = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), b = Math.acos(cb), ta = a + b * dir;
  return [ax + Math.sin(ta) * l1, ay + Math.cos(ta) * l1, ax + dx, ay + dy];
}
/* mehrere Ellipsen als ein schattierter Körper (eine gemeinsame Kontur) */
function blob(list, base, shade, light, o) {
  o = o == null ? 1 : o;
  for (const e of list) E(e[0], e[1], e[2] + o, e[3] + o, OUT);
  for (const e of list) E(e[0], e[1], e[2], e[3], shade);
  for (const e of list) E(e[0] + e[2] * .07, e[1] - e[3] * .1, e[2] * .86, e[3] * .84, base);
  if (light) { const e = list[list.length - 1]; E(e[0] + e[2] * .28, e[1] - e[3] * .48, e[2] * .3, e[3] * .2, light); }
}
/* Cord-Rippen über einer Ellipse */
function ribs(cx, cy, rx, ry, col, step) {
  c.fillStyle = col; step = step || 2;
  for (let dy = -ry + step * .75; dy < ry - .5; dy += step) {
    const w = q(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry))) - 1); if (w > 0) c.fillRect(q(cx - w), q(cy + dy), w * 2, .5);
  }
}
/* Perlen-Auge mit Ausdruck */
function bead(x, y, r, kind, col) {
  col = col || '#141018';
  if (kind === 'blink') { R(x - r, y, r * 2, .5, col); return; }
  if (kind === 'happy') { R(x - r, y + .5, .5, .5, col); R(x - r + .5, y, r * 2 - 1, .5, col); R(x + r - .5, y + .5, .5, .5, col); return; }
  if (kind === 'pain') { L(x - r, y - r, x + r * .6, y, .5, col); L(x + r * .6, y, x - r, y + r, .5, col); return; }
  if (kind === 'dizzy') { E(x, y, r + .5, r + .5, col); E(x, y, r - .3, r - .3, '#fff'); R(x - .25, y - .25, .5, .5, col); return; }
  if (kind === 'x') { L(x - r, y - r, x + r, y + r, .5, col); L(x - r, y + r, x + r, y - r, .5, col); return; }
  E(x, y, r, r * 1.1, col); R(x + r * .15, y - r * .55, Math.max(.5, r * .45), Math.max(.5, r * .45), '#fff');
}

/* ================= Menschen ================= */
const HUM = {
  schnicksel: {
    leg: 14, tor: 22, hr: 14.5, hips: 9.5, chest: 10.5, belly: 9.5,
    skin: '#f2c6a0', skinD: '#d9a37c', skinL: '#fbdcbf', eye: '#5d86b0', blush: '#f0a79a', mouth: '#7a3b2a',
    top: '#2a2b33', topD: '#18191e', topL: '#44464f', bot: '#88c5ec', botD: '#64a6d2', shorts: 1, sock: '#fafafa',
    shoe: '#f6f6f6', shoeD: '#d2d3da', sole: '#b2b3bd', cuff: '#18191e',
    hair: '#a17b48', hairD: '#7a5832', hairL: '#c9a36a', beard: '#cf9058', beardD: '#ab6f3e', glasses: '#3f404a',
    kind: 'jacket',
  },
  schnabster: {
    leg: 13.5, tor: 21.5, hr: 14.5, hips: 11.5, chest: 10, belly: 9.5, butt: 1,
    skin: '#f3c9ad', skinD: '#d9a78b', skinL: '#fde0cf', eye: '#5a3d2c', blush: '#f29b9b', mouth: '#b8485a', lips: 1,
    top: '#8e5899', topD: '#6c3f78', topL: '#ad79b8', bot: '#6f97c0', botD: '#56799f',
    shoe: '#26242e', shoeD: '#17161c', sole: '#f2f2f2', cuff: '#6c3f78',
    hair: '#2f201b', hairD: '#1a110e', hairL: '#4d362b', earring: '#34c0ac', long: 1,
    kind: 'hoodie',
  },
  mark: {
    leg: 14, tor: 22.5, hr: 14, hips: 10, chest: 11.5, belly: 10,
    skin: '#efbf98', skinD: '#d39e78', skinL: '#f9d6b9', eye: '#5d86b0', blush: '#ee9f8d', mouth: '#7a3b2a',
    top: '#25262d', topD: '#15161a', topL: '#3c3e47', bot: '#a8c4df', botD: '#86a5c3', rips: 1,
    shoe: '#f6f6f6', shoeD: '#d2d3da', sole: '#b2b3bd', cuff: '#15161a',
    hair: '#d8b36b', hairD: '#b08c48', hairL: '#f1d596', beard: '#d6a167', beardD: '#b57f4a', shades: 1,
    kind: 'hoodie',
  },
  zoe: {
    leg: 13.8, tor: 21.5, hr: 14, hips: 10.5, chest: 9.5, belly: 9,
    skin: '#f4cdb3', skinD: '#dba98f', skinL: '#fde3d4', eye: '#6b8a5a', blush: '#f2a1a1', mouth: '#b8485a', lips: 1,
    top: '#2b2b31', topD: '#1a1a1f', topL: '#45454f', bot: '#3e5276', botD: '#2f3f5d',
    shoe: '#f2f2f2', shoeD: '#cfcfd6', sole: '#b2b3bd', cuff: '#1a1a1f',
    hair: '#c75a2b', hairD: '#97401c', hairL: '#ec8a4d', earring: '#e8c25a', long: 1, red: 1,
    kind: 'shirt',
  },
};

function hShoe(x, y, s, back) {
  if (s.bare) { const sk = back ? s.skinD : s.skin; EO(x + 1.5, y - 2, 4.6, 2.3, sk); if (!back) { E(x + 2.2, y - 2.6, 3, 1.1, s.skinL); for (let i = 0; i < 3; i++) R(x + 3.4 + i * 1.1, y - 1.4, .25, 1.1, s.skinD); } return; }
  const col = back ? s.shoeD : s.shoe;
  E(x + 2, y - 1.4, 6.8, 2.2, OUT); EO(x + 1.6, y - 3, 5.4, 2.9, col);
  E(x + 2, y - .9, 6.2, 1.15, s.sole); R(x - 3.5, y - 1.5, 11.5, .5, back ? s.shoeD : s.shoe);
  if (!back) {
    E(x + 5.4, y - 2.9, 2.1, 1.7, s.shoeD); E(x + 5.8, y - 3.3, 1.2, .7, s.shoe);
    for (let i = 0; i < 3; i++) L(x - .6 + i * 1.5, y - 5.3 + i * .35, x + .6 + i * 1.5, y - 4.1 + i * .35, .35, s.sole === '#f2f2f2' ? '#f2f2f2' : '#8d8e99');
    R(x - 3.6, y - 4.2, 1, 1.6, s.shoeD);
  }
}
function hLeg(hx, hy, fx, fy, s, back) {
  const l = s.leg, ay = fy - 2.5, [kx, ky] = ik(hx, hy, fx, ay, l, l, 1);
  const pants = back ? s.botD : s.bot, pSh = s.botD, skin = back ? s.skinD : s.skin;
  const seg = (col, sh) => {
    taper(hx, hy, kx, ky, 9.4, 7.8, sh); taper(kx, ky, fx, ay, 7.8, 5.8, sh);
    if (!back) { taper(hx + .9, hy - .1, kx + .8, ky - .2, 7.4, 6, col); taper(kx + .8, ky - .2, fx + .7, ay, 6, 4.4, col); }
  };
  taper(hx, hy, kx, ky, 11.4, 9.8, OUT); taper(kx, ky, fx, ay, 9.8, 7.8, OUT);
  if (s.shorts) {
    const sl = s.sl || .8, mx = lerp(hx, kx, sl), my = lerp(hy, ky, sl);
    seg(skin, s.skinD);
    if (!back) E(kx + 1.2, ky - .5, 1.6, 1.2, s.skinL);
    if (sl > .5) {
      taper(hx, hy, mx, my, 12, 11.6, OUT); taper(hx, hy, mx, my, 10, 9.6, pSh); if (!back) taper(hx + .9, hy, mx + .8, my - .2, 8, 7.8, pants);
      const ux = (kx - hx) / l, uy = (ky - hy) / l; taper(mx - ux * 1.2 - uy * 4, my - uy * 1.2 + ux * 4, mx - ux * 1.2 + uy * 4, my - uy * 1.2 - ux * 4, .6, .6, back ? pSh : s.botL || '#b9def6');
      if (!back) L(hx + 2.5, hy + 1, lerp(hx, mx, .8) + 2.2, lerp(hy, my, .8), .35, pSh);
    }
    if (s.sock) {
      const qx = lerp(kx, fx, .5), qy = lerp(ky, ay, .5), sc = back ? '#dcdce4' : s.sock; taper(qx, qy, fx, ay, 6.6, 5.9, back ? '#c4c4d0' : '#dcdce4'); if (!back) taper(qx + .6, qy, fx + .6, ay, 5, 4.4, sc);
      const ux = (fx - kx) / l, uy = (ay - ky) / l; for (const o of [1, 2.4]) L(qx + ux * o - uy * 3, qy + uy * o + ux * 3, qx + ux * o + uy * 3, qy + uy * o - ux * 3, .4, '#2a2b33');
    }
  } else {
    seg(pants, pSh);
    if (!back) {
      // Kniefalten, Seitennaht, Saum
      const ux = (fx - kx) / l, uy = (ay - ky) / l, vx = (kx - hx) / l, vy = (ky - hy) / l;
      L(kx - 2.2, ky - .6, kx + 1.6, ky - 1.2, .35, pSh); L(kx - 2, ky + .9, kx + 1.2, ky + .5, .35, pSh);
      L(hx + 3.2, hy + 2, kx + 2.6, ky - 1.5, .3, pSh);
      if (s.rips) { for (const [t0, w] of [[.42, 2.6], [.95, 3]]) { const rx = lerp(hx, kx, t0) + .8, ry = lerp(hy, ky, t0); L(rx - w / 2, ry, rx + w / 2, ry - .4, 1.5, s.skin); L(rx - w / 2, ry - .7, rx + w / 2, ry - 1.1, .3, '#f4f8fc'); L(rx - w / 2, ry + .7, rx + w / 2, ry + .3, .3, '#f4f8fc'); } }
    }
    const cx0 = lerp(kx, fx, .84), cy0 = lerp(ky, ay, .84); taper(cx0, cy0, fx, ay, 6.9, 6.6, pSh); if (!back) taper(cx0 + .5, cy0, fx + .5, ay, 5.4, 5.2, s.botL || pants);
  }
  hShoe(fx, fy, s, back);
}
function hArm(sx, sy, tx, ty, s, back, prop) {
  const [ex, ey, hx, hy] = ik(sx, sy, tx, ty, 8.5, 8.5, -1);
  const col = back ? (s.armD || s.topD) : (s.arm || s.top), sh = s.armD || s.topD, skin = back ? s.skinD : s.skin;
  taper(sx, sy, ex, ey, 8.4, 7.4, OUT); taper(ex, ey, hx, hy, 7.4, 6.4, OUT);
  taper(sx, sy, ex, ey, 6.4, 5.4, sh); taper(ex, ey, hx, hy, 5.4, 4.4, sh);
  if (!back) { taper(sx + .5, sy - .5, ex + .5, ey - .5, 4.8, 4, col); taper(ex + .5, ey - .5, hx + .4, hy - .4, 4, 3.2, col); L(ex - 1.5, ey + .2, ex + 1, ey - .8, .3, sh); }
  if (!s.bare || s.cuffOn) { const cx0 = lerp(ex, hx, .76), cy0 = lerp(ey, hy, .76); taper(cx0, cy0, lerp(ex, hx, .92), lerp(ey, hy, .92), 5.2, 5, s.cuff); }
  if (prop) prop(hx, hy);
  const dx = hx - ex, dy = hy - ey, d = Math.hypot(dx, dy) || 1, px = hx + dx / d * 1.6, py = hy + dy / d * 1.6;
  const thx = px + dy / d * 2.3, thy = py - dx / d * 2.3;
  E(px, py, 3.9, 3.9, OUT); E(thx, thy, 2.1, 2.1, OUT); E(px, py, 2.9, 2.9, skin); E(thx, thy, 1.1, 1.1, skin);
  if (!back) { E(px + .5, py - .8, 1.4, 1, s.skinL); L(px + dx / d * 1.2 - 1, py + dy / d * 1.2 + 1, px + dx / d * 2 + .4, py + dy / d * 2 + 1, .3, s.skinD); }
  if (!back) E(sx - .2, sy - .8, 3.1, 3, col);
}
function hEye(ex, ey, rw, s, kind) {
  if (kind === 'open' || kind === 'angry') {
    E(ex, ey, rw + .5, 3.3, OUT); E(ex, ey, rw, 2.8, '#fff'); E(ex + .5, ey + .4, Math.max(.5, rw * .72), 2.2, s.eye);
    E(ex + .5, ey + .6, Math.max(.5, rw * .38), 1.2, '#120e16'); R(ex, ey - 1.5, 1, .5, '#fff'); R(ex + 1, ey + 1.5, .5, .5, 'rgba(255,255,255,.6)');
    if (kind === 'angry') { L(ex - rw, ey - 3.5, ex + rw, ey - 2, .8, OUT); }
    else if (s.lips) { curve(ex - rw - .7, ey - 1, ex - .3, ey - 4.3, ex + rw + .8, ey - 1.5, .85, OUT); L(ex - rw - .5, ey - 1.6, ex - rw - 1.7, ey - 2.9, .5, OUT); L(ex - rw + .4, ey - 2.6, ex - rw - .3, ey - 4, .45, OUT); }
  } else bead(ex, ey, rw, kind, OUT);
}
function hMouth(x, y, kind, s) {
  const m = s.mouth;
  if (kind === 'grin') { E(x, y, 3.2, 2, OUT); E(x, y - .3, 2.5, 1.3, '#fff'); R(x - 2.5, y + .5, 5, .5, '#e0697a'); }
  else if (kind === 'open') { E(x, y + .5, 2.2, 2.6, OUT); E(x, y + .5, 1.6, 2, '#6b2030'); R(x - 1, y + 1.5, 2, 1, '#e0697a'); }
  else if (kind === 'o') { E(x, y + .5, 1.3, 1.5, OUT); E(x, y + .5, .7, .9, '#6b2030'); }
  else if (kind === 'flat') { R(x - 2, y, 4, .5, m); }
  else if (kind === 'kiss') { E(x + 1, y, 1.3, 1.3, '#d24a6a'); }
  else { R(x - 2, y, 4, .5, m); R(x - 2.5, y - .5, .5, .5, m); R(x + 2, y - .5, .5, .5, m); }
  if (s.lips && (kind === 'smile' || kind === 'flat')) R(x - 1.5, y + .5, 3, .5, '#d0707f');
}
function hBrows(x, y, s, kind) {
  const col = s.hairD, a = kind === 'angry' ? 1 : kind === 'sad' ? -1 : 0;
  L(x + .5, y - 4.5 - a * .5, x + 4.5, y - 4.5 + a * .5, .8, col); L(x + 7.5, y - 4.5 + a * .5, x + 11, y - 4.5 - a * .3, .8, col);
}
function hFace(x, y, s, X) {
  const ek = X.eye || 'open';
  hEye(x + 3, y + 1.5, 2.3, s, ek); hEye(x + 9.7, y + 1.5, 1.7, s, ek);
  if (!s.shades) hBrows(x, y, s, X.brow);
  R(x + 12.5, y + 3, 1.5, 2.5, s.skinD);
  if (X.blush !== 0) { E(x + .5, y + 5.5, 2, 1, s.blush); E(x + 11.5, y + 5.5, 1.3, 1, s.blush); }
  hMouth(x + 7, y + 8.5, X.mouth || 'smile', s);
}

/* --- Köpfe --- */
function headSchnicksel(x, y, s, X) {
  ES(x, y, s.hr - 1, s.hr, s.skin, s.skinD, null);
  EO(x - 5, y + 2.5, 2.5, 3.5, s.skin, .5); E(x - 5, y + 2.5, 1.2, 2, s.skinD);
  // Bart (Kinn, rötlich)
  E(x + 3.5, y + 9.5, 10, 5.5, OUT); E(x + 3.5, y + 9, 9.5, 5, s.beardD); E(x + 4, y + 8.5, 8.8, 4.5, s.beard);
  E(x + 5, y + 4, 8.2, 4.2, s.skin); R(x + 4.5, y + 6.5, 6, 1.5, s.beard); E(x - 3, y + 6, 3, 3.5, s.beard);
  for (let i = 0; i < 7; i++) R(x - 2 + i * 2, y + 10 + (i % 2) * .5, .5, .5, s.beardD);
  // Locken
  blob([[x - 4, y - 8, 11.5, 7]], s.hair, s.hairD, null);
  const cur = [[-12, -3, 3.2], [-11, -8, 3.4], [-7, -12, 3.6], [-2, -14, 3.8], [3, -14, 3.6], [7.5, -12, 3.2], [10.5, -8.5, 2.6], [-10, 1.5, 2.8]];
  for (const [dx, dy, r] of cur) EO(x + dx, y + dy, r, r, s.hair, .5);
  for (const [dx, dy, r] of cur) { E(x + dx - .5, y + dy + .5, r * .6, r * .5, s.hairD); R(x + dx + .5, y + dy - r * .5, 1, .5, s.hairL); }
  E(x + 4, y - 8, 6, 2.5, s.hair); R(x + 1, y - 10, 2, .5, s.hairL); R(x + 6, y - 9.5, 2, .5, s.hairL);
  hFace(x, y, s, X);
  // Brille
  const g = s.glasses;
  for (const [gx, gw] of [[x + 3, 3.9], [x + 10, 3.1]]) { E(gx - .25, y + 1.05, gw, 4.1, g); E(gx - .25, y + 1.05, gw - .65, 3.45, 'rgba(214,236,255,.92)'); }
  hEye(x + 3, y + 1.5, 2.1, s, X.eye || 'open'); hEye(x + 9.9, y + 1.5, 1.6, s, X.eye || 'open');
  for (const [gx, gw] of [[x + 3, 3.9], [x + 10, 3.1]]) curve(gx - gw * .55, y - 1.2, gx - gw * .1, y - 2.4, gx + gw * .3, y - 2.2, .4, 'rgba(255,255,255,.85)');
  L(x + 6.6, y + .4, x + 7.4, y + .4, .6, g); L(x - .9, y, x - 5, y + .6, .6, g);
}
function headSchnabster(x, y, s, X) {
  ES(x, y, s.hr - 1, s.hr, s.skin, s.skinD, null);
  // Haare: Oberkopf + Pony zur Seite
  blob([[x - 7, y - 1, 7.5, 11.5], [x - 1, y - 9.5, 12.5, 6]], s.hair, s.hairD, null);
  E(x + 7, y - 8, 6.5, 3.5, s.hair); E(x + 11, y - 6, 2.5, 2.5, s.hair);
  R(x - 3, y - 13, 6, .5, s.hairL); R(x + 2, y - 12, 4, .5, s.hairL); L(x - 8, y - 9, x - 10, y + 2, .5, s.hairL);
  L(x + 1, y - 14, x - 2, y - 8, .5, s.hairD);
  hFace(x, y, s, X);
  // Ohrring
  E(x - 3.5, y + 8, 1.5, 2, OUT); E(x - 3.5, y + 8, 1, 1.5, s.earring); R(x - 3.5, y + 7.5, .5, .5, '#fff');
}
function backHairLong(x, y, s, sw) {
  sw = sw || 0; blob([[x - 6, y + 4, 10.5, 13], [x - 7.2 - sw * .5, y + 10, 9, 10], [x - 8 - sw, y + 15, 7.6, 9.4], [x - 8.6 - sw * 1.5, y + 21, 4.6, 5]], s.hair, s.hairD, null);
  curve(x - 10, y + 5, x - 11.5 - sw * .6, y + 13, x - 11 - sw * 1.3, y + 22, .5, s.hairL); curve(x - 6, y + 9, x - 7.2 - sw * .6, y + 16, x - 7 - sw * 1.3, y + 23, .5, s.hairD); curve(x - 13, y + 8, x - 14.2 - sw * .6, y + 14, x - 13.4 - sw * 1.2, y + 20, .4, s.hairL);
}
function headMark(x, y, s, X) {
  ES(x, y, s.hr - 1, s.hr, s.skin, s.skinD, null);
  EO(x - 5, y + 2.5, 2.5, 3.5, s.skin, .5); E(x - 5, y + 2.5, 1.2, 2, s.skinD);
  // Dreitagebart
  E(x + 4, y + 8.5, 9, 4.5, s.beard); E(x + 5, y + 4, 8, 4, s.skin);
  for (let i = 0; i < 10; i++) R(x - 3 + i * 1.6, y + 9 + (i % 3) * .5, .5, .5, s.beardD);
  // Tolle
  blob([[x - 3, y - 7, 11.5, 7], [x + 3, y - 12, 7, 4.5], [x + 8, y - 11, 4.5, 3.5]], s.hair, s.hairD, s.hairL);
  E(x - 8, y - 3, 4.5, 5, s.hairD); L(x - 1, y - 15, x + 9, y - 13, .5, s.hairL); L(x - 4, y - 12, x + 5, y - 15, .5, s.hairL);
  hFace(x, y, s, X);
  // orange Sportbrille
  L(x - 1.5, y + .2, x - 5.5, y + 1, 1.1, '#2a2a30');
  L(x + .6, y + .9, x + 11.6, y + .9, 6.6, OUT); L(x + .6, y + .9, x + 11.6, y + .9, 5.2, '#d4561a'); L(x + .7, y + .5, x + 11.5, y + .5, 4.2, '#ff7a1a'); L(x + .9, y - .2, x + 11.3, y - .2, 2.6, '#ff9a2e');
  poly([[x + 5.6, y + 2.2], [x + 7.6, y + 2.2], [x + 6.6, y + 4.2]], OUT); curve(x, y - 1, x + 2.5, y - 1.6, x + 5, y - 1.3, .45, '#ffe6c0'); L(x + 8.4, y - 1.2, x + 10, y - 1.1, .45, '#ffe6c0');
  E(x - 2, y + .5, 1.1, 1.1, '#ff8a2a'); E(x - 1.9, y + .3, .4, .4, '#ffe0b0');
}
function headZoe(x, y, s, X) {
  ES(x, y, s.hr - 1, s.hr, s.skin, s.skinD, null);
  blob([[x - 7, y - 1, 7.5, 11.5], [x - 1, y - 9.5, 12.5, 6]], s.hair, s.hairD, null);
  // langer Seitenpony
  E(x + 5, y - 8, 8.5, 3.5, s.hair); E(x + 11.5, y - 4.5, 2.5, 3.5, s.hair);
  hFace(x, y, s, X);
  L(x - 2, y - 14, x + 10, y - 8, .5, s.hairL); L(x - 7, y - 10, x - 9, y + 4, .5, s.hairL); L(x + 3, y - 12, x + 12, y - 5, .5, s.hairL);
  E(x - 3.5, y + 8, 1, 1, OUT); E(x - 3.5, y + 8, .6, .6, s.earring);
}
function headTimo(x, y, s, X) {
  ES(x, y, s.hr - 1, s.hr, s.skin, s.skinD, null);
  EO(x - 5, y + 2.5, 2.5, 3.5, s.skin, .5); E(x - 5, y + 2.5, 1.2, 2, s.skinD);
  blob([[x - 8, y - 3, 6, 9], [x - 4, y - 11, 7, 3.5]], s.hair, s.hairD, s.hairL);
  E(x + 3, y - 12.5, 4.5, 2, s.hair); R(x + 1, y - 13.5, 3, .5, s.hairL);
  E(x + 3.5, y + 10.5, 11, 8, OUT); E(x + 3.5, y + 10, 10.5, 7.5, s.beardD); E(x + 4, y + 9.5, 9.5, 7, s.beard); E(x + 5, y + 3.5, 8.5, 4, s.skin); E(x - 4.5, y + 5, 3.5, 5.5, s.beard);
  for (let i = 0; i < 8; i++) R(x - 3 + i * 2, y + 13 + (i % 2), .5, 2, s.beardD);
  hFace(x, y, s, X);
  R(x + 2.5, y + 6.5, 9, 1.5, s.beardD);
}
function headphones(hx, hy) { // Ruhe-Modus
  const pts = [[hx - 8, hy + 1], [hx - 9, hy - 9], [hx - 3, hy - 15.5], [hx + 4, hy - 15.5], [hx + 9, hy - 10]];
  for (let i = 0; i < 4; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 3.5, OUT);
  for (let i = 0; i < 4; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2, '#3a3a46');
  EO(hx - 7, hy + 3, 4.5, 6, '#2a2a33'); E(hx - 7, hy + 3, 2.5, 4, '#7ad0e8'); R(hx - 8, hy, 1, 2, '#fff');
}
const HEADS = { schnicksel: headSchnicksel, schnabster: headSchnabster, mark: headMark, zoe: headZoe, timo: headTimo };
HUM.timo = {
  leg: 14.5, tor: 24, hr: 14.5, hips: 11.5, chest: 12.5, belly: 12.5,
  skin: '#eec09c', skinD: '#d19f7c', skinL: '#f8d8bc', eye: '#6a5a4a', blush: '#e8a08e', mouth: '#5a3020',
  top: '#3f5e44', topD: '#2c4431', topL: '#5a7c5e', bot: '#2c2c36', botD: '#1e1e26',
  shoe: '#3a2a20', shoeD: '#2a1c14', sole: '#15100c', cuff: '#2c4431',
  hair: '#6b4a32', hairD: '#4a3222', hairL: '#8c684a', beard: '#6e4c34', beardD: '#4f3524', kind: 'apron',
};
/* Anu: etwas kleiner, rundes Gesicht */
HUM.anu = {
  leg: 12.4, tor: 20.5, hr: 15, hips: 12.5, chest: 11, belly: 11.5, butt: 1,
  skin: '#f1c7a6', skinD: '#d8a584', skinL: '#fbdfc8', eye: '#6a4a32', blush: '#f2a09a', mouth: '#b8485a', lips: 1,
  top: '#d9a52e', topD: '#b07f18', topL: '#f0c860', bot: '#3d4a66', botD: '#2c3650',
  shoe: '#f2f2f2', shoeD: '#cfcfd6', sole: '#b2b3bd', cuff: '#b07f18',
  hair: '#7a5236', hairD: '#573a25', hairL: '#a0734f', earring: '#e8c25a', kind: 'shirt',
};
function headAnu(x, y, s, X) {
  blob([[x - 5, y + 3, 11.5, 13]], s.hair, s.hairD, null);
  ES(x + .5, y + .5, s.hr - .5, s.hr - .5, s.skin, s.skinD, null);
  blob([[x - 8, y - 1, 7, 11], [x - 1, y - 10, 13, 6]], s.hair, s.hairD, null);
  E(x + 6, y - 9, 7.5, 3.4, s.hair); E(x + 12, y - 6, 2.6, 3, s.hair); curve(x - 4, y - 14, x + 4, y - 13, x + 11, y - 8, .5, s.hairL); curve(x - 10, y - 6, x - 12, y + 2, x - 10.5, y + 10, .5, s.hairL);
  hFace(x + .5, y + .5, s, X);
  E(x - 3.5, y + 9, 1, 1, OUT); E(x - 3.5, y + 9, .6, .6, s.earring);
}
HEADS.anu = headAnu;
/* Matteo: kleiner blonder Fan */
HUM.matteo = Object.assign({}, HUM.schnicksel, { leg: 11, tor: 18, hr: 15, hips: 8.5, chest: 9, belly: 9, top: '#e8503a', topD: '#b8351f', topL: '#ff8a70', cuff: '#b8351f', bot: '#3f5fa8', botD: '#2c4580', hair: '#f0d070', hairD: '#c9a742', hairL: '#fff0a8', kind: 'shirt', shorts: 0, sock: null });
function headKid(x, y, s, X) {
  ES(x, y, s.hr - 1, s.hr, s.skin, s.skinD, null); EO(x - 5, y + 3, 2.4, 3.2, s.skin, .5);
  blob([[x - 4, y - 8, 12, 7.5], [x + 5, y - 10, 7, 4.5]], s.hair, s.hairD, s.hairL); E(x - 9, y - 2, 4, 5, s.hair); curve(x - 6, y - 13, x + 2, y - 15, x + 9, y - 11, .5, s.hairL);
  hFace(x, y, s, X);
}
HEADS.matteo = headKid;
const swimSkin = s => ({ top: s.skin, topD: s.skinD, topL: s.skinL, arm: s.skin, armD: s.skinD, cuff: s.skinD, bare: 1, sock: null, rips: 0 });
const bikini = (h, o) => Object.assign({}, h, swimSkin(h), { kind: 'swimF', shorts: 1, sl: .01 }, o);
const SWIM = {
  schnicksel: Object.assign({}, HUM.schnicksel, swimSkin(HUM.schnicksel), { kind: 'swimM', shorts: 1, sl: .7, bot: '#3f8fd0', botD: '#2c6fa8', botL: '#bfe2fa' }),
  mark: Object.assign({}, HUM.mark, swimSkin(HUM.mark), { kind: 'swimM', shorts: 1, sl: .01, bot: HUM.mark.skin, botD: HUM.mark.skinD, censor: 1 }),
  schnabster: bikini(HUM.schnabster, { bot: '#fbfbfb', botD: '#d6d6de', bik: '#fbfbfb', bikD: '#d6d6de', cow: 1 }),
  zoe: bikini(HUM.zoe, { bot: '#2fa87a', botD: '#1f7a58', bik: '#2fa87a', bikD: '#1f7a58', bikL: '#8fe6c2' }),
};

/* --- Oberkörper-Details --- */
function cowSpots(list) { for (const [x, y, rx, ry] of list) E(x, y, rx, ry, '#1d1a22'); }
function torsoDeco(s, hipX, hipY, shX, shY, ccx, ccy, sl) {
  const bx = lerp(hipX, shX, .3), byy = lerp(hipY, shY, .3), bel = s.belly;
  const hem = (col, w) => curve(hipX - bel + 1.5, hipY - 3.6, hipX + .5, hipY - 1.6, hipX + bel - 1.2, hipY - 3.8, w, col);
  if (s.kind === 'jacket') {
    hem(s.topD, 1.3);
    curve(shX + 4, shY + 1, lerp(shX, hipX, .5) + 5.2, lerp(shY, hipY, .5), hipX + 3.8, hipY - 3, .9, '#8a6c1c'); curve(shX + 4, shY + 1, lerp(shX, hipX, .5) + 5.2, lerp(shY, hipY, .5), hipX + 3.8, hipY - 3, .45, '#f0c95a');
    poly([[shX + .5, shY - .5], [shX + 5, shY + 3.5], [shX + 1.5, shY + 3]], s.topL); poly([[shX + 7.5, shY - .5], [shX + 5.2, shY + 3.5], [shX + 8, shY + 2.6]], s.topL);
    curve(ccx - 4, ccy + 1.5, ccx - 1.5, ccy + 2.4, ccx + 1, ccy + 1.5, .4, s.topL); R(ccx - 2, ccy + 1.2, 1, 1.4, '#c9a23a');
    curve(bx - 4, byy + 1.5, bx - 2, byy + 3.5, bx + .5, byy + 1.2, .4, s.topL);
    curve(shX - 5.5, shY + 4, shX - 7.5, shY + 9, shX - 7, shY + 14, .35, s.topL);
  } else if (s.kind === 'hoodie') {
    blob([[shX - 4.5, shY + 1.5, 6, 4]], s.top, s.topD, null, .6); curve(shX - 8, shY + 2, shX - 4, shY + 4.6, shX + .5, shY + 2.2, .4, s.topD);
    hem(s.topD, 1.9); for (let i = 0; i < 5; i++) L(hipX - bel + 3.5 + i * 3.6, hipY - 3.4 + Math.sin(i * .8) * .9, hipX - bel + 3.5 + i * 3.6, hipY - 2.2 + Math.sin(i * .8) * .9, .3, s.top);
    poly([[bx - 2.5, byy - 2.5], [bx + 7, byy - 3.2], [bx + 9, byy + 2.8], [bx - 4, byy + 3.2]], s.topD); curve(bx - 2.5, byy - 2.5, bx + 2, byy - 3.6, bx + 7, byy - 3.2, .5, s.topL);
    curve(bx + 7, byy - 3, bx + 8.6, byy - .5, bx + 9, byy + 2.6, .35, OUT);
    for (const [dx, len] of [[1.6, 7], [4.8, 6]]) { curve(shX + dx, shY + 1.5, shX + dx - .9, shY + len * .6, shX + dx - .2, shY + len, .45, '#f4f4f6'); E(shX + dx - .45, shY + len + .6, .45, .8, '#cfcfd6'); }
    if (s.shades) { E(ccx - 2.5, ccy - .5, 1.5, 1.5, '#ff8a2a'); E(ccx - 2.2, ccy - .8, .6, .6, '#ffd0a0'); }
  } else if (s.kind === 'swimM') {
    curve(ccx - 4.5, ccy + .5, ccx - 1.5, ccy + 2.2, ccx + 2.5, ccy + .8, .35, s.skinD); curve(ccx + 3, ccy + .8, ccx + 5.5, ccy + 2, ccx + 8, ccy + .4, .35, s.skinD);
    E(ccx - 1.2, ccy + .4, .5, .5, s.blush); E(ccx + 6, ccy + .2, .5, .5, s.blush);
    L(bx + 4.5, byy - 3.5, bx + 4.2, byy + 1.5, .3, s.skinD); E(bx + 4.2, byy + 3, .5, .7, s.skinD);
    if (s.beard) for (let i = 0; i < 5; i++) R(ccx - 2 + i * 1.9, ccy - 3 + (i % 2) * .9, .25, .8, s.beardD);
  } else if (s.kind === 'swimF') {
    const bk = s.bik, bkD = s.bikD;
    curve(shX - 1.5, shY + .5, shX - 1, shY + 3, ccx - 4.5, ccy - 1.5, .9, bkD); curve(shX + 7, shY + .5, shX + 7.5, shY + 3, ccx + 6.5, ccy - 2, .9, bkD);
    curve(ccx - s.chest + 1.2, ccy + .8, ccx, ccy + 3.2, ccx + s.chest - 1, ccy + .2, 5.6, OUT);
    curve(ccx - s.chest + 1.4, ccy + .8, ccx, ccy + 3.2, ccx + s.chest - 1.2, ccy + .2, 4.2, bkD); curve(ccx - s.chest + 2.2, ccy + .3, ccx + .5, ccy + 2.6, ccx + s.chest - 1.4, ccy - .2, 3, bk);
    if (s.cow) cowSpots([[ccx - 5, ccy + 1.4, 1.5, 1.1], [ccx + 1.5, ccy + 2.4, 1.9, 1.2], [ccx + 6.5, ccy + .6, 1.2, 1]]);
    else curve(ccx - s.chest + 3, ccy + .2, ccx + .5, ccy + 2, ccx + s.chest - 2.4, ccy - .4, .4, s.bikL);
    E(bx + 4.2, byy + 2.2, .45, .65, s.skinD);
  } else if (s.kind === 'apron') {
    hem(s.topD, 1.3);
    poly([[shX - 1.5, shY + 6], [shX + 7.5, shY + 5.6], [hipX + 9.5, hipY + 9], [hipX - 5.5, hipY + 9.5]], '#1d1d24'); curve(shX - 1.5, shY + 6, shX + 3, shY + 6.8, shX + 7.5, shY + 5.6, .5, '#3a3a44');
    L(shX - 1, shY, shX - .5, shY + 6, .8, '#1d1d24'); L(shX + 6.5, shY, shX + 6.5, shY + 5.6, .8, '#1d1d24');
    poly([[bx, byy - 1], [bx + 7, byy - 1.3], [bx + 7.4, byy + 3.6], [bx - .4, byy + 3.8]], '#2c2c36'); curve(bx, byy - 1, bx + 3.5, byy - 1.6, bx + 7, byy - 1.3, .35, '#55555f');
    R(shX + 1.5, shY + 1, 3.5, 1.2, s.topL);
  } else {
    hem(s.topD, 1.2);
    curve(shX - .5, shY + .6, shX + 3.2, shY + 3.8, shX + 7, shY + .4, .7, s.topL); curve(shX + .5, shY + 1.2, shX + 3.2, shY + 5.2, shX + 6, shY + 1, .3, '#e8c25a'); E(shX + 3, shY + 4.2, .8, .8, '#e8c25a');
    curve(bx - 5, byy - 2, bx - 3, byy + 1, bx - 4.5, byy + 4, .3, s.topD); curve(bx + 6.5, byy - 3, bx + 5.2, byy, bx + 6.5, byy + 3, .3, s.topD);
  }
}
function swimDeco(s, hipX, hipY) {
  if (s.cow) cowSpots([[hipX - 6.5, hipY - .5, 1.9, 1.5], [hipX + 1, hipY - 2.6, 1.5, 1], [hipX + 4.5, hipY + 1.2, 1.7, 1.3], [hipX - 2, hipY + 2.6, 1.2, .9]]);
  if (s.censor) { // Mosaik wie im Fernsehen
    const pal = [s.skin, s.skinD, s.skinL, '#c98f6a', '#e6b189', '#b87f5c'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) R(hipX - 4.5 + i * 2.5, hipY - 4 + j * 2.5, 2.5, 2.5, pal[(i * 7 + j * 5 + i * j * 3 + (tick >> 3)) % 6]);
  }
}

/* --- ganzer Mensch ---
   P: bx,by,lean,crouch,ht,hy, hfx,hfy,hbx,hby (Hände rel. Schulter), ffx,ffy,fbx,fby (Füße rel. Boden) */
function drawHuman(s, P, X) {
  X = X || {};
  const hipX = P.bx, hipY = -(s.leg * 2 + .6) + P.crouch + P.by;
  const sl = Math.sin(P.lean), cl = Math.cos(P.lean);
  const shX = hipX + sl * s.tor, shY = hipY - cl * s.tor;
  const hx = shX + sl * 5 + P.ht + 1.5, hy = shY - s.hr + 2.5 + P.hy;
  const sfx = shX + 2.5, sfy = shY + 3.5, sbx = shX - 3.5, sby = shY + 3.5;
  if (s.long) backHairLong(hx, hy, s, P.hair);
  hArm(sbx, sby, sbx + P.hbx, sby + P.hby, s, 1, X.propB);
  hLeg(hipX - 3, hipY, P.fbx, P.fby, s, 1);
  if (s.butt) blob([[hipX - 6, hipY + .5, 7, 6.5]], s.bot, s.botD, null);
  blob([[hipX, hipY - 1, s.hips, 6.5]], s.bot, s.botD, null);
  if (s.kind !== 'swimF' && s.kind !== 'swimM') {
    curve(hipX + 1.5, hipY - 4.5, hipX + 2.6, hipY - .4, hipX + 6.8, hipY + .6, .35, s.botD);
    if (s.butt) { poly([[hipX - 10.2, hipY - 1.2], [hipX - 6.2, hipY - 1.8], [hipX - 5.6, hipY + 2.6], [hipX - 7.9, hipY + 4], [hipX - 10.4, hipY + 2.6]], s.botD); curve(hipX - 9.6, hipY + .2, hipX - 7.9, hipY + 1.6, hipX - 6.2, hipY - .2, .3, s.bot); }
    if (s.shorts) { L(hipX + 4.5, hipY - 3.5, hipX + 4, hipY + .5, .4, '#f4f4f6'); L(hipX + 5.6, hipY - 3.5, hipX + 6, hipY + .2, .4, '#f4f4f6'); }
  }
  const bcx = lerp(hipX, shX, .38), bcy = lerp(hipY, shY, .38), ccx = shX - sl * 4.5, ccy = shY + 6.5;
  blob([[bcx, bcy, s.belly, 7.5], [ccx, ccy, s.chest, 8.5]], s.top, s.topD, s.topL);
  torsoDeco(s, hipX, hipY, shX, shY, ccx, ccy, sl);
  hLeg(hipX + 3, hipY, P.ffx, P.ffy, s, 0);
  E(hipX + 3, hipY - 1.2, 4.6, 4.2, s.kind === 'swimF' ? s.skin : s.bot);
  if (s.kind === 'swimF') { curve(hipX - s.hips + 2, hipY - 3.5, hipX + 1, hipY - 1.5, hipX + s.hips - 1.5, hipY - 4, 2.6, OUT); curve(hipX - s.hips + 2, hipY - 3.5, hipX + 1, hipY - 1.5, hipX + s.hips - 1.5, hipY - 4, 1.6, s.bot); }
  if (s.cow || s.censor) swimDeco(s, hipX, hipY);
  R(hx - 3.5, shY - 3, 6, 5, s.skinD);
  HEADS[X.who](hx, hy, s, X);
  if (X.over) X.over(hx, hy);
  hArm(sfx, sfy, sfx + P.hfx, sfy + P.hfy, s, 0, X.propF);
  return { hx, hy, shX, shY, hipX, hipY };
}

/* ================= Kuscheltiere ================= */

/* --- Piglet (rosa Cord-Schwein, steht aufrecht) --- */
function floppy(x0, y0, x1, y1, w, col, colD, merge, bend) {
  const nx = -(y1 - y0), ny = x1 - x0, d = Math.hypot(nx, ny) || 1, bd = bend || 0;
  const mx = lerp(x0, x1, .5) + nx / d * bd, my = lerp(y0, y1, .5) + ny / d * bd, w1 = w * .92, w2 = w * .68;
  taper(x0, y0, mx, my, w + 2, w1 + 2, OUT); taper(mx, my, x1, y1, w1 + 2, w2 + 2, OUT);
  taper(x0, y0, mx, my, w, w1, colD); taper(mx, my, x1, y1, w1, w2, colD);
  taper(x0 + .5, y0 - .4, mx + .5, my - .4, w - 1.4, w1 - 1.4, col); taper(mx + .5, my - .4, x1 + .4, y1 - .3, w1 - 1.4, Math.max(.6, w2 - 1.2), col);
  for (let i = 1; i < 6; i++) { const t = i / 6, px = t < .5 ? lerp(x0, mx, t * 2) : lerp(mx, x1, t * 2 - 1), py = t < .5 ? lerp(y0, my, t * 2) : lerp(my, y1, t * 2 - 1), ww = lerp(w, w2, t) * .36; L(px - nx / d * ww, py - ny / d * ww, px + nx / d * ww, py + ny / d * ww, .3, colD); }
  if (merge) E(x0 - .25, y0 - .25, w / 2 + .9, w / 2 + .9, merge);
}
function drawPiglet(P, X) {
  const A = '#f2adc0', B = '#d98aa3', Lc = '#fbcbd8', SN = '#e48ba5', D = '#b8637d';
  const bx = P.bx, by = P.by, sy = P.sy, t = X.t || 0;
  const hx = bx + 3 + P.head, hy = -37 * sy + by;
  if (X.butt) { // Popo-Wackler: von hinten
    const w = Math.sin(t * .6) * 3;
    floppy(hx - 2, hy - 6, hx - 6 - w, hy - 17, 5, B, D); floppy(hx + 4, hy - 6, hx + 9 - w, hy - 17, 5, B, D);
    blob([[bx, -18 * sy + by, 11.5, 14 * sy], [hx, hy, 10, 9]], A, B, null); ribs(bx, -18 * sy + by, 11, 13.5, B); ribs(hx, hy, 9.5, 8.5, B);
    blob([[bx - 5 + w, -7, 6, 6], [bx + 5 + w, -7, 6, 6]], A, B, Lc); ribs(bx - 5 + w, -7, 5.5, 5.5, B); ribs(bx + 5 + w, -7, 5.5, 5.5, B);
    L(bx + w, -12, bx + 2 + w, -16, 1.5, D); E(bx + 3 + w, -17, 1.2, 1.2, D);
    ES(bx - 5, -2, 4.5, 3, A, B); ES(bx + 5, -2, 4.5, 3, A, B);
    return;
  }
  { const tw = Math.sin(t * .22) * 1.2 + P.ear * 2, tx = bx - 10.5 * P.sx, ty = -13 * sy + by; curve(tx, ty, tx - 5, ty - 1 + tw, tx - 3.5, ty - 4.5, 3, OUT); curve(tx - 3.5, ty - 4.5, tx - 1.5, ty - 6.5 - tw * .4, tx - 5, ty - 7.5, 2.6, OUT); curve(tx, ty, tx - 5, ty - 1 + tw, tx - 3.5, ty - 4.5, 1.4, D); curve(tx - 3.5, ty - 4.5, tx - 1.5, ty - 6.5 - tw * .4, tx - 5, ty - 7.5, 1.1, D); }
  floppy(hx - 4, hy - 5, hx - 12.5 - P.ear * 3, hy - 12 + P.ear * 4, 6.5, B, D, null, -1.5 + P.ear * 2);
  // hinterer Arm
  floppy(bx - 6, -27 * sy + by, bx - 9 - P.arm * 2, -16 * sy + by, 5, B, D, null, 1);
  // Füße
  const k = P.kick, w = X.walk || 0, wv = X.walking ? 1 : 0, f1 = Math.sin(w) * 3 * wv, l1 = Math.max(0, Math.cos(w)) * 2.5 * wv, l2 = Math.max(0, -Math.cos(w)) * 2.5 * wv;
  blob([[bx - 5 - f1, -4 - l2, 5, 4.2]], B, D, null);
  blob([[bx + 5 + f1 + k * 9, -4 - l1 - k * 9, 5, 4.2]], A, B, Lc); ribs(bx + 5 + f1 + k * 9, -4 - l1 - k * 9, 4.5, 4, B);
  // Körper
  blob([[bx, -18 * sy + by, 11.5 * P.sx, 14 * sy]], A, B, Lc); ribs(bx, -18 * sy + by, 11 * P.sx, 13.5 * sy, B);
  E(bx + 3, -16 * sy + by, 6, 8, 'rgba(255,255,255,.12)');
  // Kopf
  blob([[hx, hy, 10, 9]], A, B, Lc); ribs(hx, hy, 9.5, 8.5, B);
  blob([[hx + 9.5, hy + 2, 4.5, 4]], SN, D, null);
  R(hx + 8.5, hy + 1, 1, 1.5, '#7a3550'); R(hx + 11, hy + 1, 1, 1.5, '#7a3550');
  bead(hx + 4, hy - 1.5, 1.3, X.eye);
  if (X.mouth === 'open') { E(hx + 8, hy + 7, 2, 1.5, OUT); E(hx + 8, hy + 7, 1.3, .8, '#7a2a40'); }
  else if (X.mouth === 'grin') { R(hx + 6, hy + 6.5, 4, .5, D); R(hx + 5.5, hy + 6, .5, .5, D); }
  E(hx + 1, hy + 3, 1.6, 1, '#ff8fb0');
  floppy(hx + 1, hy - 5.5, hx + 9.5 + P.ear * 2, hy - 14 + P.ear * 4, 6.5, A, B, A, 1.5 - P.ear * 2);
  // vorderer Arm
  const ax = bx + 4, ay = -28 * sy + by, ex = bx + 11 + P.arm * 10, ey = -19 * sy + by - P.arm * 6;
  if (X.prop) X.prop(ex, ey);
  floppy(ax, ay + 1, ex, ey, 5, A, B, A, -1);
  EO(ex + .6, ey - .2, 2.6, 2.4, A, 1); E(ex + 1, ey - .6, 1.5, 1.2, Lc);
}

function polyO(pts, col, o) { if (HI) { c.strokeStyle = OUT; c.lineWidth = (o == null ? 1 : o) * 2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.stroke(); } poly(pts, col); }
function dWing(rx, ry, wing, t, col, colD, back) {
  const w = clamp(wing, 0, 1.2), a0 = lerp(.15, 1.15, w), sp = lerp(.38, .62, w), len = [15, 13.5, 10.5], tips = [], pts = [[rx + 3, ry + 1.5]];
  for (let i = 0; i < 3; i++) { const a = a0 + i * sp; tips.push([rx - Math.cos(a) * len[i], ry - Math.sin(a) * len[i]]); }
  pts.push([rx - 3, ry + 2.5]);
  for (let i = 0; i < 3; i++) { pts.push(tips[i]); if (i < 2) { const a = a0 + (i + .5) * sp, l = (len[i] + len[i + 1]) * .29; pts.push([rx - Math.cos(a) * l, ry - Math.sin(a) * l]); } }
  polyO(pts, col, 1);
  for (let i = 0; i < 3; i++) L(rx, ry, lerp(rx, tips[i][0], .88), lerp(ry, tips[i][1], .88), .55, colD);
  if (!back) { for (let i = 0; i < 3; i++) { const g = .45 + i * .15; if ((t + i * 9) % 30 < 18) E(lerp(rx, tips[i][0], g) - .4, lerp(ry, tips[i][1], g) + .8, .45, .45, '#fffbe0'); } E(rx - .2, ry + .6, 2.6, 2.2, col); }
}
/* --- Kleiner Drache (golden, liegend) --- */
function drawDrache(P, X) {
  const A = '#ecb84a', B = '#cf9a2f', Lc = '#f8d982', BEL = '#f6d88a', F = '#d9a742', FD = '#b4842a';
  const bx = P.bx, by = P.by, sy = P.sy, t = X.t || 0, w = X.walking ? (X.walk || 0) : 0;
  // Schwanz
  const pts = []; let px = bx - 15, py = -7 + by;
  for (let i = 0; i <= 6; i++) { pts.push([px, py, 6 - i * .7]); px -= 4.2; py = -6 + by - Math.sin(i * .7 + t * .08) * 1.3 * (i / 6) - P.tail * i * .9; }
  for (let i = 0; i < 6; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2] + 2, OUT);
  const tp = pts[6]; TRIO(tp[0] + 1, tp[1] - 3.5, tp[0] - 6, tp[1] - 1, tp[0] + 1, tp[1] + 3, F);
  for (let i = 0; i < 6; i++) L(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], i % 2 ? A : '#e6b043');
  // hintere Beine
  blob([[bx - 11 - Math.sin(w) * 2, -3, 4.5, 3.2], [bx + 7 + Math.sin(w) * 2, -3, 4, 3]], B, FD, null);
  dWing(bx + 3, -17 * sy + by, P.wing * .85 + .1, t + 9, FD, '#8f6a1e', 1);
  // Körper
  blob([[bx - 2, -10 * sy + by, 17, 9 * sy]], A, B, Lc);
  E(bx - 1, -4.5 * sy + by, 13, 2.5, BEL); for (let i = 0; i < 5; i++) R(bx - 10 + i * 4.5, -5 * sy + by, .5, 2, '#e3bb5c');
  for (let i = 0; i < 6; i++) { const sx = bx - 12 + i * 5, sy2 = -18.5 * sy + by - (i === 2 || i === 3 ? 1 : 0); EO(sx, sy2, 1.8, 2, F, .5); R(sx, sy2 - 1, .5, .5, '#fff3c0'); }
  // Flügel (Filz mit Glitzer): Fächer aus drei Fingern, schlägt um die Schulter
  dWing(bx - 1, -17.5 * sy + by, P.wing, t, F, FD, 0);
  // vordere Beine
  blob([[bx - 8 + Math.sin(w + 3) * 2, -2.5, 4.5, 3], [bx + 10 + Math.sin(w) * 2 + P.arm * 6, -2.5 - P.arm * 3, 4.5, 3]], A, B, null);
  for (const fx of [bx - 8, bx + 10 + P.arm * 6]) { R(fx + 2, -2 - (fx > bx ? P.arm * 3 : 0), .5, 1.5, FD); R(fx + .5, -2 - (fx > bx ? P.arm * 3 : 0), .5, 1.5, FD); }
  // Kopf
  const hx = bx + 16 + P.head, hy = -14 * sy + by;
  TRIO(hx - 6, hy - 5, hx - 10, hy - 13, hx - 2, hy - 7, F); TRI(hx - 6.5, hy - 6.5, hx - 8.5, hy - 11, hx - 4, hy - 7.5, FD);
  blob([[hx, hy, 9.5, 8.5], [hx + 7, hy + 3, 6, 5]], A, B, null);
  E(hx + 8, hy + 3.5, 5, 3.5, Lc);
  EO(hx - 1, hy - 8.5, 1.8, 2.3, F, .5); EO(hx + 3, hy - 8, 1.6, 2, F, .5);
  R(hx + 11.5, hy + 1.5, 1, .5, '#8a5a1a');
  bead(hx + 3, hy - 1.5, 1.4, X.eye);
  if (X.mouth === 'open') { E(hx + 10, hy + 6.5, 3, 1.8, OUT); E(hx + 10, hy + 6.5, 2.3, 1, '#8a2a14'); }
  else R(hx + 7, hy + 6, 4, .5, FD);
  E(hx + 6, hy + 2.5, 1.3, .8, '#f5a16b');
}

/* --- Triceratops-Zwillinge (Prinzessin Pipa, Piter) --- */
const TRIPAL = {
  pipa: { A: '#f8c6df', B: '#e9a5c7', L: '#fde3ef', C: '#ff5fae', CD: '#d63c8a', spot: '#f290c2', pad: '#ff5fae', hearts: 1, blush: '#ff8fb8' },
  piter: { A: '#94e3db', B: '#6fc9bf', L: '#c3f2ec', C: '#2fbda6', CD: '#1e9483', spot: '#56c9b6', pad: '#2fbda6', hearts: 0, blush: null },
};
function horn(x0, y0, x1, y1, w) { const nx = -(y1 - y0), ny = x1 - x0, d = Math.hypot(nx, ny) || 1, ox = nx / d * w, oy = ny / d * w; TRIO(x0 - ox, y0 - oy, x1, y1, x0 + ox, y0 + oy, '#fbfbfb'); TRI(x0 + ox * .2, y0 + oy * .2, x1, y1, x0 + ox, y0 + oy, '#dcdce2'); }
function drawTri(P, X, pal) {
  const { A, B, C, CD } = pal, bx = P.bx, by = P.by, sy = P.sy, t = X.t || 0, w = X.walk || 0;
  const hx = bx + 17 + P.head, hy = -15 * sy + by;
  // Schwanz
  TRIO(bx - 25, -13 * sy + by, bx - 38, -5 + by, bx - 24, -4 + by, A); TRI(bx - 30, -6 + by, bx - 37, -5.5 + by, bx - 25, -4.5 + by, B);
  // Hinterbeine (liegend nach hinten)
  const k = P.kick;
  blob([[bx - 21 - k * 3, -4 - k * 4, 8.5, 4.2]], A, B, null);
  E(bx - 29 - k * 3, -4 - k * 4, 2.5, 3.5, pal.pad); if (pal.hearts) heart(bx - 29 - k * 3, -4 - k * 4, 4, '#fff0f7');
  // Körper
  blob([[bx - 6, -13 * sy + by, 21 * P.sx, 12 * sy]], A, B, pal.L);
  E(bx - 5, -4.5 * sy + by, 15, 3, pal.L);
  for (const [dx, dy, r] of [[-12, -21, 3], [-4, -23, 2.2], [-16, -15, 2], [2, -19, 1.6], [-9, -17, 1.4]]) E(bx + dx, dy * sy + by, r, r * .7, pal.spot);
  // Nackenkranz
  const fr = X.frill || 0;
  if (fr < .5) {
    blob([[hx - 7, hy - 3, 7, 13], [hx - 9, hy - 13, 4.5, 4], [hx - 11, hy - 2, 3.5, 4.5], [hx - 9, hy + 7, 4, 3.5]], C, CD, null);
    L(hx - 9, hy - 11, hx - 6, hy + 5, .5, '#ffffff55'); L(hx - 12, hy - 3, hx - 7, hy - 3, .5, CD);
  }
  // Kopf
  blob([[hx, hy, 12.5, 11.5]], A, B, pal.L);
  horn(hx - 1, hy - 9.5, hx + 3, hy - 21, 2.2); horn(hx - 6, hy - 9, hx - 4, hy - 18, 1.8); horn(hx + 9, hy - 3, hx + 15, hy - 9, 2);
  const ek = X.eye || 'open';
  if (ek === 'open') { E(hx + 4, hy - 1, 3, 3.4, '#141018'); R(hx + 4.5, hy - 3, 1.2, 1.2, '#fff'); R(hx + 3, hy, .5, .5, '#fff'); }
  else bead(hx + 4, hy - 1, 2.2, ek);
  if (pal.blush) E(hx + 8.5, hy + 5, 2.2, 1.1, pal.blush);
  if (X.mouth === 'open') { E(hx + 9, hy + 7, 2.2, 1.6, OUT); E(hx + 9, hy + 7, 1.5, .9, '#8a2a4a'); }
  else { R(hx + 7, hy + 7, 4, .5, '#b06a8a'); R(hx + 6.5, hy + 6.5, .5, .5, '#b06a8a'); }
  // Vorderbeine
  blob([[bx + 6 + Math.sin(w) * 2, -3.5, 5, 3.5], [bx + 19 + Math.sin(w + 3) * 2 + P.arm * 7, -3 - P.arm * 3, 4.5, 3]], A, B, null);
  E(bx + 23 + P.arm * 7, -3 - P.arm * 3, 1.5, 2, pal.pad);
  if (fr >= .5) { // Kranz nach vorn geklappt
    blob([[hx + 12, hy - 2, 5, 13.5], [hx + 14, hy - 13, 3.5, 3.5], [hx + 14, hy + 9, 3.5, 3.5]], C, CD, null);
    L(hx + 12, hy - 12, hx + 12, hy + 8, .5, '#ffffff66'); if (pal.hearts) heartO(hx + 13, hy - 2, 6, '#fff0f7');
  }
}

/* --- Filippo (kleines Capybara) --- */
function drawFilippo(P, X) {
  const A = '#e2b987', B = '#c79b68', Lc = '#f2d4ab', SN = '#5e3b26', SND = '#3f2617';
  const bx = P.bx, by = P.by, sy = P.sy, w = X.walking ? (X.walk || 0) : 0;
  blob([[bx - 10 + Math.sin(w) * 1.5, -2, 3, 2], [bx + 3 + Math.sin(w + 3) * 1.5, -2, 3, 2]], SND, '#2a180e', null);
  blob([[bx - 3, -7.5 * sy + by, 11.5 * P.sx, 7 * sy]], A, B, Lc);
  for (let i = 0; i < 5; i++) R(bx - 10 + i * 4, -12 * sy + by + (i % 2), 1.5, .5, B);
  const hx = bx + 8 + P.head + P.arm * 3, hy = -10 * sy + by;
  EO(hx - 3, hy - 5.5, 1.8, 1.6, SN, .5);
  blob([[hx, hy, 7.5, 6.8]], A, B, Lc);
  blob([[hx + 6, hy + 1.5, 3.8, 4.6]], SN, SND, null); R(hx + 8, hy - .5, .5, 1, '#1d110a');
  bead(hx + 1, hy - 1, 1.2, X.eye || 'happy', '#2a1a10');
  E(hx - 1, hy + 2.5, 1.2, .7, '#f2a48f');
  blob([[bx - 9 + Math.sin(w + 3) * 1.5, -1.8, 2.8, 1.8], [bx + 6 + Math.sin(w) * 1.5, -1.8, 2.8, 1.8]], SN, SND, null);
  if (X.stache) { R(hx + 3, hy + 4.5, 5, 1, '#1d110a'); R(hx + 2.5, hy + 5, 1, 1, '#1d110a'); R(hx + 7.5, hy + 5, 1, 1, '#1d110a'); }
  if (X.hat) { blob([[hx - 1, hy - 9, 4.5, 3.5], [hx + 2, hy - 10, 3.5, 3]], '#fafafa', '#d8d8de', null); R(hx - 4, hy - 7, 9, 2, '#fafafa'); R(hx - 4, hy - 5.5, 9, .5, '#d8d8de'); }
}

/* --- Stitchster (großes blaues Flausch-Kuscheltier, eigenes Design) --- */
function drawStitchster(P, X) {
  const A = '#4f86d8', B = '#3a68b8', Lc = '#7fa9ec', BEL = '#9dd0f2', D = '#24467f';
  const bx = P.bx, by = P.by, sy = P.sy, t = X.t || 0, w = X.walking ? (X.walk || 0) : 0;
  EO(bx - 31, -11 * sy + by, 3.5, 3, B);
  blob([[bx - 25 - P.kick * 3, -5 - P.kick * 3, 8, 4.5]], B, D, null);
  for (let i = 0; i < 7; i++) { const fx = bx - 26 + i * 5.2, dxn = (fx - (bx - 7)) / (24 * P.sx), fy = (-15 - 13.5 * Math.sqrt(Math.max(0, 1 - dxn * dxn))) * sy + by; polyO([[fx - 2.6, fy + 3.5], [fx - 1.6, fy - 2.2 - (i % 2) * .8], [fx + 2.6, fy + 3.5]], A, 1); }
  blob([[bx - 7, -15 * sy + by, 24 * P.sx, 13.5 * sy]], A, B, Lc);
  E(bx - 5, -6 * sy + by, 19, 4, BEL);
  for (let i = 0; i < 9; i++) curve(bx - 24 + i * 5, -22 * sy + by + ((i * 7) % 5), bx - 23 + i * 5, -23 * sy + by + ((i * 7) % 5), bx - 21.6 + i * 5, -22.2 * sy + by + ((i * 7) % 5), .4, B);
  for (let i = 0; i < 5; i++) curve(bx - 18 + i * 6.5, -7.6 * sy + by, bx - 16.5 + i * 6.5, -9.4 * sy + by, bx - 15 + i * 6.5, -7.6 * sy + by, .5, BEL);
  if (X.sore) for (let i = 0; i < 3; i++) { const x = bx - 14 + i * 7, y = -29 * sy + by; L(x, y, x + 2, y - 2, .5, '#ff5a5a'); L(x + 2, y - 2, x + 4, y, .5, '#ff5a5a'); }
  const hx = bx + 19 + P.head, hy = -20 * sy + by;
  blob([[hx - 8, hy - 11, 4, 3.5]], A, B, null); E(hx - 8, hy - 11, 2, 1.8, BEL);
  for (const [dx, dy, r] of [[-12.6, 2, 2.4], [-12.2, 6, 2.2], [-10, 9.4, 2]]) polyO([[hx + dx + 3.5, hy + dy - r], [hx + dx - r * 1.2, hy + dy + .8], [hx + dx + 3.5, hy + dy + r]], A, 1);
  blob([[hx, hy, 14, 12.5]], A, B, Lc);
  blob([[hx + 1, hy - 11.5, 4, 3]], A, B, null); E(hx + 1, hy - 11.5, 2, 1.5, BEL);
  // Strubbel-Haare oben
  const sw = Math.sin(t * .09) * 1.5 + (X.tuft || 0);
  for (const [dx, h, wd] of [[-4.5, 6, 2.4], [-1.5, 9.5, 2.8], [2, 7, 2.4]]) { polyO([[hx + dx - wd, hy - 11], [hx + dx + sw * 1.2 + 1, hy - 12 - h], [hx + dx + wd, hy - 11.2]], A, 1); L(hx + dx, hy - 12, hx + dx + sw * .8 + .6, hy - 12 - h * .7, .4, Lc); }
  E(hx - 1.2, hy - 10.4, 6, 2, A);
  // Augen (müde/gemütlich)
  const ek = X.eye || 'open';
  if (ek === 'open' || ek === 'angry') {
    for (const [ex, rw] of [[hx + 4, 2.6], [hx + 10.5, 2]]) { E(ex, hy - 1, rw + .5, 2.8, OUT); E(ex, hy - 1, rw, 2.3, '#fff'); E(ex + .5, hy - .5, rw * .6, 1.6, '#1d2a4a'); R(ex - rw, hy - 3.5, rw * 2 + .5, 1.8, ek === 'angry' ? D : A); R(ex - rw, hy - 1.8, rw * 2 + .5, .5, OUT); }
  } else { bead(hx + 4, hy - 1, 2, ek); bead(hx + 10.5, hy - 1, 1.6, ek); }
  E(hx + 12.5, hy + 2.5, 2.2, 1.6, D); R(hx + 12, hy + 2, .5, .5, '#8fb0e8');
  if (X.mouth === 'open') { E(hx + 9, hy + 7, 2.5, 2, OUT); E(hx + 9, hy + 7, 1.8, 1.3, '#5a1a3a'); }
  else { R(hx + 6.5, hy + 6.5, 5, .5, D); R(hx + 6, hy + 6, .5, .5, D); R(hx + 11.5, hy + 6, .5, .5, D); }
  blob([[bx + 6 + Math.sin(w) * 2 + P.arm * 8, -4 - P.arm * 4, 5, 3.5], [bx + 13 + Math.sin(w + 3) * 2, -3, 4.5, 3]], A, B, null);
}

/* --- Roby (Robbe mit hellblauer Kappe) --- */
function drawRoby(P, X) {
  const F = '#9c9ca5', FD = '#7c7c86', FL = '#c4c4cb', SH = '#8fd0f2', SHD = '#64b0dc', SHL = '#bde6fa';
  const bx = P.bx, by = P.by, sy = P.sy, k = P.kick;
  const w = X.walk || 0, wv = X.walking ? 1 : 0, f1 = Math.sin(w) * 2.5 * wv, l1 = Math.max(0, Math.cos(w)) * 2 * wv, l2 = Math.max(0, -Math.cos(w)) * 2 * wv;
  blob([[bx - 4 - f1, -2.2 - l2, 4.5, 2.4]], FD, '#5e5e68', null);
  floppy(bx - 6, -15 * sy + by, bx - 9 - P.arm * 2, -8 * sy + by, 3.5, FD, '#5e5e68');
  blob([[bx, -11 * sy + by, 9.5 * P.sx, 10 * sy]], F, FD, FL);
  blob([[bx + .5, -14.5 * sy + by, 10, 7 * sy]], SH, SHD, SHL);
  R(bx - 3, -21.5 * sy + by, 8, 1.5, '#f4f8fb'); heart(bx + 4, -14 * sy + by, 3, '#ffffff');
  blob([[bx + 5 + f1 + k * 8, -2.2 - l1 - k * 7, 4.5, 2.4]], F, FD, null);
  const hx = bx + 2 + P.head, hy = -28 * sy + by;
  blob([[hx, hy, 9, 8.5]], F, FD, FL);
  blob([[hx + 5.5, hy + 3, 4.5, 3]], FL, F, null);
  E(hx + 8, hy + 1.3, 1.8, 1.3, '#151218'); R(hx + 7.5, hy + .5, .5, .5, '#fff');
  for (const dy of [2.5, 4]) { L(hx + 7, hy + dy, hx + 12, hy + dy - .5, .5, '#e8e8ee'); L(hx + 3, hy + dy, hx - 1, hy + dy + .5, .5, '#5e5e68'); }
  bead(hx + 2.5, hy - 1.5, 1.4, X.eye); bead(hx + 6.5, hy - 1.5, 1.1, X.eye);
  if ((X.eye || 'open') === 'open') { L(hx + 1, hy - 4.5, hx + 4, hy - 5, .5, FD); }
  if (X.mouth === 'kiss') { EO(hx + 8, hy + 5, 1.6, 1.6, '#ff5f8a', .5); E(hx + 8, hy + 5, .6, .6, '#c02a5a'); }
  else if (X.mouth === 'open') { E(hx + 6, hy + 5.5, 1.8, 1.5, OUT); E(hx + 6, hy + 5.5, 1.2, .8, '#7a2040'); }
  else { R(hx + 4.5, hy + 5, 3.5, .5, '#5e5e68'); R(hx + 8, hy + 4.5, .5, .5, '#5e5e68'); }
  // Kappe
  c.save(); c.beginPath(); c.rect(hx - 12, hy - 16, 24, 10.5); c.clip();
  EO(hx - .5, hy - 5.5, 9.5, 6, SH); for (let i = -2; i <= 2; i++) if (i % 2) R(hx - .5 + i * 3.6 - 1.4, hy - 12, 2.8, 7, '#f4f8fb');
  c.restore(); R(hx - 10.5, hy - 6, 20, 1, OUT);
  R(hx + 4, hy - 7, 10, 2.5, OUT); R(hx + 4.5, hy - 6.5, 9, 1.5, SHD); E(hx - .5, hy - 11.5, 1, 1, '#f4f8fb');
  const ex = bx + 10 + P.arm * 9, ey = -13 * sy + by - P.arm * 4;
  if (X.prop) X.prop(ex, ey);
  blob([[bx + 4, -17 * sy + by, 3.5, 2.8]], SH, SHD, null);
  floppy(bx + 5, -16 * sy + by, ex, ey, 3.5, F, FD);
}

/* --- Kidbears (zwei kleine Bären) --- */
function drawBear(P, X, kind) {
  const grey = kind === 'grey';
  const A = grey ? '#bdbdc4' : '#73513b', B = grey ? '#9a9aa3' : '#583c2b', Lc = grey ? '#dcdce2' : '#8e6a50', MZ = grey ? '#e4e4ea' : '#a6805f';
  const bx = P.bx, by = P.by, sy = P.sy, k = P.kick;
  const w = X.walk || 0, wv = X.walking ? 1 : 0, f1 = Math.sin(w) * 2 * wv, l1 = Math.max(0, Math.cos(w)) * 1.8 * wv, l2 = Math.max(0, -Math.cos(w)) * 1.8 * wv;
  blob([[bx - 3 - f1, -2.3 - l2, 3.5, 2.3]], B, B, null);
  const hx = bx + 1.5 + P.head, hy = -21 * sy + by;
  if (!grey) blob([[hx - 2, hy - .5, 9.5, 9]], 'rgba(140,230,60,.85)', '#5aa82a', null);
  floppy(bx - 4, -12 * sy + by, bx - 6 - P.arm, -6 * sy + by, 3, grey ? '#f0f0f2' : '#8fd84a', grey ? '#ff5aa0' : '#5aa82a');
  if (grey) {
    blob([[bx, -8.5 * sy + by, 7.5, 8 * sy]], '#f4f4f6', '#d6d6dc', '#fff');
    blob([[bx, -3.5 * sy + by, 7, 3.5]], '#e8307e', '#b8205e', null);
    L(bx - 4, -12 * sy + by, bx + 4, -6 * sy + by, .8, '#c6e84a'); E(bx + 3, -10 * sy + by, 1.6, 1.6, '#c6e84a');
  } else {
    blob([[bx, -8.5 * sy + by, 7.5, 8 * sy]], A, B, Lc);
    blob([[bx + .5, -9 * sy + by, 7.5, 7.5 * sy]], 'rgba(140,230,60,.78)', '#5aa82a', 'rgba(220,255,180,.7)');
    for (let i = 0; i < 3; i++) E(bx + 4, -13 * sy + by + i * 3, .7, .7, '#f4f4f6');
  }
  blob([[bx + 4 + f1 + k * 6, -2.3 - l1 - k * 5, 3.5, 2.3]], A, B, null);
  blob([[hx - 5, hy - 6, 2.8, 2.8], [hx + 2, hy - 7.5, 2.5, 2.5]], A, B, null); E(hx - 5, hy - 6, 1.4, 1.4, MZ);
  blob([[hx, hy, 8, 7.5]], A, B, Lc);
  if (grey) for (let i = 0; i < 9; i++) E(hx - 6 + (i * 3.7) % 12, hy - 5 + ((i * 5) % 10), .7, .7, Lc);
  blob([[hx + 4.5, hy + 2, 3.5, 2.6]], MZ, B, null);
  E(hx + 7, hy + 1, 1.3, 1, grey ? '#ff4f9a' : '#2a1a12');
  bead(hx + 2, hy - 1, 1.1, X.eye); bead(hx + 5.5, hy - 1, .9, X.eye);
  if (X.mouth === 'open') { E(hx + 5, hy + 4.5, 1.3, 1, '#5a1a2a'); } else { R(hx + 4, hy + 4, 2, .5, B); }
  if (grey) { // grüne Visier-Brille mit Sternen
    R(hx - 1.5, hy - 3.5, 12, 4, '#1f6b2a'); R(hx - 1, hy - 3, 11, 3, 'rgba(90,240,110,.75)'); R(hx, hy - 3, 3, .5, 'rgba(255,255,255,.8)');
    star(hx + 10.5, hy - 1.5, 2, '#e8e8f0'); star(hx - 2, hy - 1.5, 1.5, '#e8e8f0');
  } else { // Kapuze vorn
    L(hx - 6, hy - 6, hx + 3, hy - 8.5, 1.5, 'rgba(140,230,60,.95)'); L(hx - 7, hy - 2, hx - 6, hy - 6, 1.5, 'rgba(140,230,60,.95)');
  }
  const ex = bx + 8 + P.arm * 7, ey = -10 * sy + by - P.arm * 3;
  floppy(bx + 3, -12 * sy + by, ex, ey, 3, grey ? '#f4f4f6' : 'rgba(150,235,70,.95)', grey ? '#8cd83a' : '#5aa82a');
  EO(ex, ey, 1.8, 1.8, A, .5);
}

/* --- Velma (gelber Oktopus) --- */
function drawVelma(P, X) {
  const Y = '#f3b83e', YD = '#d69a22', YL = '#ffd774', SU = '#ffe7b0';
  const bx = P.bx, by = P.by, sy = P.sy, t = X.t || 0;
  const tent = (i, front) => {
    const sgn = i < 4 ? -1 : 1, spread = Math.abs(i - 3.5), base = bx - 8 + i * 2.3, pts = [[base, -15 * sy + by]];
    let x = base, y = -15 * sy + by, ang = Math.PI / 2 + sgn * (.2 + spread * .16);
    for (let j = 0; j < 7; j++) {
      ang += sgn * (.05 + j * .06 + spread * .03) + Math.sin(t * .09 + i * .9 + j * .55) * .12;
      x += Math.cos(ang) * 3.3; y += Math.sin(ang) * 3.3; if (y > -1.2) { y = -1.2; ang -= sgn * .5; }
      pts.push([x, y]);
    }
    return pts;
  };
  const TT = [0, 1, 2, 3, 4, 5, 6, 7].map(i => tent(i));
  const outl = pts => { for (let j = 0; j < pts.length - 1; j++) L(pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], 6.5 - j * .65, OUT); };
  const fill = (pts, col, cd) => { for (let j = 0; j < pts.length - 1; j++) L(pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], 4.5 - j * .55, col); for (let j = 1; j < pts.length - 1; j++) R(pts[j][0] - .25, pts[j][1] + 1, .5, .5, cd); };
  for (const i of [0, 2, 5, 7]) outl(TT[i]);
  for (const i of [0, 2, 5, 7]) fill(TT[i], YD, '#b8801a');
  // vorderer Greif-Tentakel
  if (X.reach) {
    const r = X.reach, y0 = -14 * sy + by; let px = bx + 6, py = y0;
    for (let j = 1; j <= 8; j++) { const nx = bx + 6 + r * j / 8, ny = y0 + Math.sin(j * .8 + t * .4) * 1.5; L(px, py, nx, ny, 6.5 - j * .4, OUT); px = nx; py = ny; }
    px = bx + 6; py = y0; for (let j = 1; j <= 8; j++) { const nx = bx + 6 + r * j / 8, ny = y0 + Math.sin(j * .8 + t * .4) * 1.5; L(px, py, nx, ny, 4.5 - j * .35, Y); R(nx - .25, ny + 1.5, .5, .5, SU); px = nx; py = ny; }
    EO(px + 1, py, 2.5, 2, Y, .5);
  }
  blob([[bx + 1, -29 * sy + by, 13.5 * P.sx, 14.5 * sy]], Y, YD, YL);
  for (const [dx, dy, r] of [[-6, -36, 1.6], [-2, -40, 1.1], [-9, -29, 1.2], [3, -34, .9]]) E(bx + dx, dy * sy + by, r, r, YL);
  const ek = X.eye || 'open';
  if (ek === 'open') { EO(bx + 6, -24 * sy + by, 2.6, 3, '#fff', .5); E(bx + 6.8, -23.5 * sy + by, 1.4, 1.8, '#141018'); EO(bx + 12, -24 * sy + by, 1.8, 2.6, '#fff', .5); E(bx + 12.4, -23.5 * sy + by, 1, 1.6, '#141018'); }
  else { bead(bx + 6, -24 * sy + by, 1.8, ek); bead(bx + 12, -24 * sy + by, 1.3, ek); }
  if (X.mouth === 'open') { E(bx + 10, -18.5 * sy + by, 2, 1.6, OUT); E(bx + 10, -18.5 * sy + by, 1.3, .9, '#7a3a10'); }
  else { R(bx + 8.5, -19 * sy + by, 3, .5, '#9a6010'); R(bx + 8, -19.5 * sy + by, .5, .5, '#9a6010'); R(bx + 11.5, -19.5 * sy + by, .5, .5, '#9a6010'); }
  E(bx + 3, -20 * sy + by, 1.6, .9, '#ff9e7a');
  for (const i of [1, 3, 4, 6]) outl(TT[i]);
  for (const i of [1, 3, 4, 6]) fill(TT[i], Y, YD);
}

/* --- Der Wecker (Endgegner) --- */
function drawWecker(P, X) {
  const A = '#e0483e', B = '#b22f2a', Lc = '#ff8a78', M = '#dcdce4', MD = '#9a9aa8';
  const bx = P.bx, by = P.by, sy = P.sy, t = X.t || 0, rg = X.ring ? Math.sin(t * 1.6) : 0, w = X.walking ? X.walk : 0, k = P.kick;
  const f1 = X.walking ? Math.sin(w) * 3 : 0, l1 = X.walking ? Math.max(0, Math.cos(w)) * 2.5 : 0, l2 = X.walking ? Math.max(0, -Math.cos(w)) * 2.5 : 0;
  LO(bx - 6, -9 + by, bx - 7 - f1, -2.5 - l2, 2.5, MD); EO(bx - 6.5 - f1, -2 - l2, 4, 2.2, '#2a2a33');
  LO(bx + 6, -9 + by, bx + 7 + f1 + k * 10, -2.5 - l1 - k * 8, 2.5, M); EO(bx + 8 + f1 + k * 10, -2 - l1 - k * 8, 4, 2.2, '#2a2a33');
  LO(bx - 12, -24 * sy + by, bx - 19, -15 * sy + by, 2.5, MD); EO(bx - 19.5, -14 * sy + by, 2.8, 2.8, '#f4f4f6');
  const cx = bx + rg * 1.5, cy = -25 * sy + by;
  blob([[cx - 10, cy - 17, 6, 4.5]], M, MD, '#fff'); blob([[cx + 10, cy - 17, 6, 4.5]], M, MD, '#fff');
  LO(cx, cy - 16, cx + rg * 7, cy - 23, 1.5, MD); EO(cx + rg * 7, cy - 23.5, 2, 2, M);
  blob([[cx, cy, 17 * P.sx, 17 * sy]], A, B, Lc);
  E(cx + 1.5, cy, 13.5, 13.5, OUT); E(cx + 1.5, cy, 13, 13, '#fbf7ea'); E(cx + 2.5, cy - 1, 11, 11, '#fffdf6');
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, sz = i % 3 ? .5 : 1.5; R(cx + 1.5 + Math.sin(a) * 11 - sz / 2, cy - Math.cos(a) * 11 - sz / 2, sz, sz, '#3a3a44'); }
  L(cx + 1.5, cy, cx + 1.5, cy - 9, 1, '#2a2a33'); L(cx + 1.5, cy, cx - 2, cy + 5.5, 1.5, '#2a2a33'); E(cx + 1.5, cy, 1.2, 1.2, A);
  const ek = X.eye || 'open';
  if (ek === 'open' || ek === 'angry') { for (const ex of [cx - 3.5, cx + 6.5]) { E(ex, cy - 3, 2, 2.5, '#141018'); R(ex + .3, cy - 4.5, 1, 1, '#fff'); } L(cx - 6.5, cy - 8, cx - 1, cy - 6.5, 1, '#141018'); L(cx + 4, cy - 6.5, cx + 9.5, cy - 8, 1, '#141018'); }
  else { bead(cx - 3.5, cy - 3, 1.8, ek); bead(cx + 6.5, cy - 3, 1.8, ek); }
  if (X.mouth === 'open' || X.ring) { E(cx + 2, cy + 7, 4, 2.6, '#141018'); R(cx - .5, cy + 5.5, 5, 1, '#fff'); } else if (X.mouth === 'o') E(cx + 2, cy + 7, 1.5, 1.5, '#141018'); else R(cx - 1, cy + 7, 6, 1, '#141018');
  const ex = bx + 17 + P.arm * 10, ey = -20 * sy + by - P.arm * 5; LO(bx + 13, -25 * sy + by, ex, ey, 2.5, M); EO(ex + 1, ey, 3, 3, '#f4f4f6');
  if (X.ring) for (let i = 0; i < 3; i++) { const o = ((t >> 1) + i) % 3; L(cx - 21 - o * 3, cy - 18 + i * 5, cx - 25 - o * 3, cy - 20 + i * 5, .8, '#ffe26b'); L(cx + 21 + o * 3, cy - 18 + i * 5, cx + 25 + o * 3, cy - 20 + i * 5, .8, '#ffe26b'); }
}
