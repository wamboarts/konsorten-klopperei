'use strict';
/* ==========================================================
   Neue Hintergründe (höher aufgelöst, näher an den echten Orten)
   Werden nach arenas.js geladen und ersetzen dort einzelne Arenen.
   ========================================================== */
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
const rr = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
function lin(x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; }
function fr(x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function fp(pts, fill) { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
function el(x, y, rx, ry, fill, rot) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fill(); }
function ln(x0, y0, x1, y1, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
function qc(x0, y0, mx, my, x1, y1, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke(); }
function glow(x, y, r, col, sy) { c.save(); c.translate(x, y); c.scale(1, sy || 1); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.globalCompositeOperation = 'lighter'; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
function win(x, y, w, h, frame, glass, bars) { fr(x - 1, y - 1, w + 2, h + 2, frame); fr(x, y, w, h, glass); if (bars) { fr(x + w / 2 - .4, y, .8, h, frame); fr(x, y + h / 2 - .4, w, .8, frame); } }
function tiles(y0, y1, a, b, sx) { fr(0, y0, W, y1 - y0, a); for (let y = y0; y < y1; y += sx * .5) fr(0, y, W, .5, b); for (let x = (y0 * 3) % sx; x < W; x += sx) fr(x, y0, .5, y1 - y0, b); }

/* ---------------- 0: Gehölz – Bar zwischen zwei Baumstämmen unter einer Baumkrone ---------------- */
function bgGehoelz2() {
  fr(0, 0, W, GY, lin(0, 0, 0, GY, ['#0d2619', '#1b4a2f', '#173d28']));
  for (let x = 0; x < W; x += 64) { fr(x, 96, 1, 208, 'rgba(0,0,0,.16)'); fr(x + 1, 96, .5, 208, 'rgba(255,255,255,.04)'); }
  fr(0, 214, W, 90, lin(0, 214, 0, 304, ['#3f2a19', '#2c1c10'])); fr(0, 212, W, 3, '#6a472a');
  for (let x = 0; x < W; x += 26) fr(x, 216, 1, 88, 'rgba(0,0,0,.22)');
  // Rückbuffet zwischen den Stämmen
  fr(208, 100, 224, 116, '#0c1a12'); glow(320, 176, 150, 'rgba(255,165,70,.28)', .55);
  const bc = ['#3f8a52', '#c8932c', '#8a3232', '#d6d6de', '#2f6388', '#8f62a4', '#dcae3e', '#3f7868', '#eadcbc', '#b5562f'];
  for (let s = 0; s < 2; s++) { const sy = 187 + s * 26; fr(212, sy, 216, 3.5, '#9a6a3c'); fr(212, sy, 216, 1, '#c99a62'); fr(212, sy + 3.5, 216, 1.5, 'rgba(0,0,0,.5)');
    for (let i = 0; i < 18; i++) { const x = 216 + i * 11.8, h = 13 + rr(i * 7 + s * 31) * 8, col = bc[(i * 3 + s * 5) % 10]; c.fillStyle = col; c.beginPath(); c.roundRect(x, sy - h, 6.6, h, 1.2); c.fill(); fr(x + 2, sy - h - 4.5, 2.6, 5, col); fr(x + 1.9, sy - h - 5.4, 2.8, 1.2, '#2a1a10'); fr(x + .9, sy - h + 1.5, .9, h - 3, 'rgba(255,255,255,.35)'); if (i % 3 !== 1) fr(x + .6, sy - h * .55, 5.4, 4, 'rgba(250,240,215,.85)'); } }
  // Schild über dem Regal
  c.fillStyle = 'rgba(8,18,10,.86)'; c.beginPath(); c.roundRect(246, 131, 148, 29, 4); c.fill(); c.strokeStyle = '#c9a36a'; c.lineWidth = 1; c.stroke();
  ctext('gehölz', 320, 143.5, 18, '#ffe7b0', 'center', FONT2, 'rgba(255,180,80,.55)', 5); ctext('gehölz', 320, 143.5, 18, '#fff6dc', 'center', FONT2); ctext('BAR · MÜNCHEN', 320, 155, 4, '#c9a36a', 'center', FONT);
  // Weinranken an den Wänden
  for (let v = 0; v < 6; v++) { const x0 = [14, 66, 132, 508, 572, 626][v]; let x = x0, y = 70;
    for (let k = 0; k < 9; k++) { const nx = x0 + Math.sin(k * 1.3 + v) * 9, ny = y + 15; qc(x, y, x + (rr(v * 9 + k) - .5) * 14, y + 8, nx, ny, 1.1, '#5a4326');
      for (let l = 0; l < 2; l++) { const a = rr(v * 31 + k * 7 + l) * 6.28; el(nx + Math.cos(a) * 5, ny + Math.sin(a) * 4, 4.4, 2.5, ['#2f7a42', '#3f9150', '#57a85c', '#1f5a32'][(k + l + v) % 4], a); }
      if (k % 4 === 2) for (let g = 0; g < 7; g++) el(nx + 3 + (g % 3) * 2 - 2, ny + 4 + (g / 3 | 0) * 2.2, 1.3, 1.3, g % 2 ? '#6a3f7a' : '#8a57a0'); x = nx; y = ny; } }
  // Sitzbank links mit Kissen, Tischchen mit Kerze
  c.fillStyle = '#1f5a3f'; c.beginPath(); c.roundRect(16, 232, 150, 40, 6); c.fill(); for (let i = 0; i < 5; i++) fr(46 + i * 30, 236, .8, 32, 'rgba(0,0,0,.25)');
  c.fillStyle = '#2f7a56'; c.beginPath(); c.roundRect(12, 266, 158, 14, 4); c.fill(); fr(12, 266, 158, 2, '#48a074'); fr(16, 280, 150, 24, '#2a1a0f');
  for (const [x, col] of [[36, '#d9a441'], [128, '#c8603a']]) { c.fillStyle = col; c.beginPath(); c.roundRect(x, 248, 24, 20, 5); c.fill(); fr(x + 3, 250, 18, 2, 'rgba(255,255,255,.25)'); }
  // Sessel und Tisch rechts
  for (const x of [486, 578]) { c.fillStyle = '#7a3f2a'; c.beginPath(); c.roundRect(x, 240, 44, 44, 8); c.fill(); c.fillStyle = '#9a5436'; c.beginPath(); c.roundRect(x + 4, 262, 36, 14, 4); c.fill(); fr(x + 6, 284, 4, 20, '#2a1a0f'); fr(x + 34, 284, 4, 20, '#2a1a0f'); }
  fr(538, 270, 34, 3, '#b07a44'); fr(553, 273, 4, 31, '#3a2616'); fr(551, 262, 5, 8, '#f4ecd8'); el(553.5, 260, 1.6, 2.6, '#ffd36b'); glow(553, 258, 30, 'rgba(255,190,90,.35)');
  // Wandleuchten
  for (const x of [96, 544]) { fr(x - 2, 170, 4, 10, '#b08a44'); el(x, 168, 8, 6, '#ffe2a0'); glow(x, 166, 60, 'rgba(255,190,90,.3)'); }
  // Tresen mit Baumscheiben
  fr(196, 226, 248, 9, lin(0, 226, 0, 235, ['#d09a5c', '#a06c3a'])); fr(196, 226, 248, 1.6, '#f0c98a'); fr(196, 235, 248, 3, '#24160b'); fr(202, 238, 236, 66, lin(0, 238, 0, 304, ['#6a4526', '#4a2f19']));
  for (let i = 0; i < 6; i++) { const x = 226 + i * 38, y = 262 + (i % 2) * 16; el(x, y, 13, 13, '#2a1a0d'); el(x, y, 12, 12, '#c69a62'); for (let r = 10; r > 2; r -= 2.4) { c.strokeStyle = r % 4.8 < 2.4 ? '#a87c48' : '#dcb47c'; c.lineWidth = .8; c.beginPath(); c.ellipse(x, y, r, r * .96, 0, 0, 7); c.stroke(); } el(x, y, 1.4, 1.4, '#7a4f28'); ln(x, y, x + 9, y - 6, .5, '#8a5f34'); }
  fr(202, 296, 236, 2, '#c9a23a');
  for (const [x, col] of [[240, '#e06a8a'], [300, '#f2b03a'], [356, '#7ad0e8'], [410, '#a0d860']]) { fr(x - 4, 214, 8, 12, 'rgba(220,236,242,.9)'); fr(x - 4, 218, 8, 8, col); ln(x + 2, 214, x + 5, 206, .8, '#3f7a4b'); el(x + 5, 205, 2, 1.4, '#4a9a5a'); }
  // die zwei Baumstämme als Säulen
  for (const x of [168, 440]) {
    fp([[x - 10, 304], [x + 2, 262], [x + 2, 0], [x + 30, 0], [x + 30, 262], [x + 42, 304]], lin(x, 0, x + 32, 0, ['#2e1d11', '#7a5632', '#5a3d22', '#33210f']));
    for (let i = 0; i < 26; i++) { const bx = x + 4 + rr(i + x) * 24, y0 = rr(i * 3 + x) * 280; qc(bx, y0, bx + (rr(i + 5) - .5) * 5, y0 + 14, bx + (rr(i + 9) - .5) * 3, y0 + 24 + rr(i) * 18, .9, 'rgba(20,10,4,.55)'); }
    el(x + 12, 150, 4, 6, '#2a180c'); el(x + 12, 150, 2.2, 3.8, '#150b05'); el(x + 22, 64, 3, 4.4, '#2a180c');
    for (let i = 0; i < 16; i++) el(x - 6 + rr(i * 7 + x) * 44, 296 + rr(i + x) * 8, 5 + rr(i) * 4, 2.4, i % 2 ? '#3d7a40' : '#2f6332');
    for (const s of [-1, 1]) for (let b = 0; b < 3; b++) { const y0 = 34 + b * 22, len = 90 + b * 26; qc(x + 16, y0 + 30, x + 16 + s * len * .4, y0 - 6, x + 16 + s * len, y0 - 16 + b * 8, 5 - b * 1.2, '#4a321c'); qc(x + 16 + s * len * .55, y0 - 4, x + 16 + s * len * .7, y0 + 10, x + 16 + s * len * .9, y0 + 18, 2, '#4a321c'); }
  }
  // Baumkrone über der Bar
  const lc = ['#184826', '#1f5a32', '#2f7a42', '#3f9150', '#57a85c'];
  for (let i = 0; i < 380; i++) { const x = rr(i * 3) * (W + 40) - 20, side = x < 200 || x > 440 ? 1 : 0, y = Math.pow(rr(i * 5 + 1), 1.4) * (side ? 150 : 112) - 4, d = y / 150; el(x, y, 11 - d * 4 + rr(i) * 6, 5.5 - d * 2 + rr(i + 2) * 3, lc[(i * 7 + (d < .4 ? 0 : 2)) % 5], rr(i + 7) * 3); }
  for (let i = 0; i < 110; i++) el(rr(i * 11) * W, rr(i * 13) * 110, 4 + rr(i) * 3, 2, 'rgba(140,210,130,.5)', rr(i + 3) * 3);
  // Glühbirnen in der Krone
  for (let i = 0; i < 9; i++) { const x = 36 + i * 71, y = 128 + rr(i * 4) * 26; ln(x, 20, x, y, .5, '#0c0c10'); el(x, y + 2.5, 2.6, 3.4, '#fff0b4'); glow(x, y + 2, 38, 'rgba(255,200,100,.34)'); }
  for (let i = 0; i < 26; i++) glow(rr(i * 17) * W, 100 + rr(i * 19) * 190, 14 + rr(i) * 16, 'rgba(255,220,140,.07)', .6);   // Lichtflecken wie Sonne durch Blätter
  planks(GY, '#3c2616', '#2c1a0d', '#6a452a');
  for (let i = 0; i < 8; i++) glow(40 + i * 84, GY + 18 + rr(i) * 22, 34, 'rgba(255,200,110,.1)', .3);
}
function animGehoelz2(t) {
  for (let i = 0; i < 9; i++) { const x = 36 + i * 71, y = 128 + rr(i * 4) * 26, a = .1 + Math.sin(t * .07 + i * 1.7) * .03; E(x, y + 10, 30, 22, `rgba(255,214,120,${a})`); E(x, y + 2.5, 2, 2.6, '#fffbe0'); }
  c.globalAlpha = .3 + Math.sin(t * .05) * .08; E(320, 145, 76, 13, 'rgba(255,200,110,.3)'); c.globalAlpha = 1;
  for (let i = 0; i < 16; i++) { const x = (i * 43 + t * .12 * (1 + i % 3)) % W, y = 110 + ((i * 57 + Math.sin(t * .015 + i) * 26) % 170); R(x, y, 1, 1, `rgba(255,236,170,${.2 + (i % 4) * .08})`); }
  for (let i = 0; i < 5; i++) { const a = .05 + Math.sin(t * .02 + i * 2.1) * .03; E(90 + i * 118 + Math.sin(t * .01 + i) * 8, 246 + (i % 2) * 22, 26, 9, `rgba(255,225,150,${a})`); }
  E(553.5, 260 + Math.sin(t * .4) * .4, 1.4, 2.4 + Math.sin(t * .5) * .4, '#fff1b0');
}

/* ---------------- 2: Veste Oberhaus über der Donau ---------------- */
const VHILL = [[0, 214], [60, 202], [150, 188], [240, 179], [330, 176], [420, 181], [520, 196], [600, 212], [640, 220]];
function hillY(x) { for (let i = 1; i < VHILL.length; i++) if (x <= VHILL[i][0]) { const a = VHILL[i - 1], b = VHILL[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return 220; }
function bgVeste2() {
  fr(0, 0, W, 222, lin(0, 0, 0, 222, ['#4f9bdc', '#93c8f0', '#e2f2ff']));
  for (let i = 0; i < 7; i++) { const x = 40 + i * 100 + rr(i) * 40, y = 36 + rr(i + 9) * 44; el(x, y, 44 + rr(i + 3) * 30, 8 + rr(i + 5) * 5, 'rgba(255,255,255,.6)'); el(x - 14, y - 5, 22, 7, 'rgba(255,255,255,.7)'); }
  // Georgsberg, dicht bewaldet
  fp(VHILL.concat([[640, 240], [0, 240]]), lin(0, 175, 0, 240, ['#3f7a3a', '#2d5f2f', '#1f4426']));
  const tc = ['#2f6a35', '#3d7f3f', '#28572c', '#4a8f46', '#235026'];
  for (let i = 0; i < 420; i++) { const x = rr(i * 3 + 2) * W, top = hillY(x) + 3, y = top + Math.pow(rr(i * 7 + 5), .8) * (231 - top), s = .55 + (y - 176) / 110; el(x, y, (5 + rr(i) * 5) * s, (4 + rr(i + 1) * 3) * s, tc[i % 5]); el(x - 1.5 * s, y - 1.6 * s, 2.6 * s, 1.8 * s, 'rgba(150,205,120,.35)'); }
  // Wehrgang den Hang hinunter zur Veste Niederhaus
  const wg = [[431, 178], [470, 186], [520, 198], [566, 210], [594, 216]];
  for (let i = 0; i < wg.length - 1; i++) { ln(wg[i][0], wg[i][1] + 3, wg[i + 1][0], wg[i + 1][1] + 3, 5, '#e6dcc4'); ln(wg[i][0], wg[i][1], wg[i + 1][0], wg[i + 1][1], 2, '#a8432e'); }
  for (const [x, y] of [[500, 193], [548, 206]]) { fr(x - 4, y - 10, 8, 16, '#efe6d0'); fp([[x - 5.5, y - 10], [x, y - 17], [x + 5.5, y - 10]], '#b04a32'); }
  c.save(); c.translate(0, 16);
  fr(584, 188, 44, 26, lin(584, 0, 628, 0, ['#f4ecd8', '#d8ccb0'])); fp([[581, 188], [606, 174], [631, 188]], '#b5472f'); fr(612, 170, 12, 44, '#efe6d0'); fp([[610, 170], [618, 158], [626, 170]], '#a8402b'); for (let i = 0; i < 4; i++) fr(589 + i * 9, 196, 3, 5, '#4a4038');
  c.restore();
  // die Festung auf dem Kamm
  c.save(); c.translate(70.4, 91.8); c.scale(.78, .78);
  const cream = (x0, x1) => lin(x0, 0, x1, 0, ['#fbf4e2', '#e9ddc2']);
  fr(168, 99, 302, 9, lin(0, 99, 0, 108, ['#e9dfc8', '#c9bda2'])); for (let x = 170; x < 468; x += 7) fr(x, 96.5, 4, 3, '#e9dfc8');
  for (const x of [190, 262, 380, 452]) fp([[x - 5, 108], [x - 3, 96], [x + 3, 96], [x + 5, 108]], '#dccfb2');
  fr(204, 52, 17, 50, cream(204, 221)); fp([[201, 52], [212.5, 30], [224, 52]], '#a8402b'); fr(202, 60, 21, 2, '#cdbfa2'); for (let i = 0; i < 3; i++) fr(210, 64 + i * 11, 3.4, 5, '#4a4038'); ln(212.5, 30, 212.5, 22, .6, '#4a4038');
  fr(228, 74, 26, 28, cream(228, 254)); fp([[226, 74], [241, 62], [256, 74]], '#b5472f'); fr(238, 56, 5, 10, cream(238, 243)); fp([[237, 56], [240.5, 47], [244, 56]], '#8f3626');
  fr(256, 62, 142, 40, cream(256, 398)); fp([[252, 62], [264, 46], [390, 46], [402, 62]], lin(0, 46, 0, 62, ['#c45a3c', '#a8402b'])); for (let x = 268; x < 388; x += 12) fr(x, 49, .6, 12, 'rgba(0,0,0,.18)');
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { if (r === 0 && i > 7 && i < 12) continue; fr(262 + i * 11.2, 68 + r * 15, 3.6, 6, '#4a4038'); fr(262 + i * 11.2, 68 + r * 15, 3.6, 1, '#fffbe8'); }
  ctext('1499', 364, 77, 9, '#8a2f22', 'center', FONT2);
  fr(400, 72, 56, 30, cream(400, 456)); fp([[397, 72], [428, 58], [459, 72]], '#b5472f'); for (let i = 0; i < 5; i++) fr(405 + i * 10, 80, 3.4, 6, '#4a4038');
  fr(458, 84, 12, 20, '#e9dfc8'); fp([[456, 84], [464, 74], [472, 84]], '#a8402b');
  fr(168, 108, 302, 3, 'rgba(0,0,0,.2)');
  c.restore();
  // Uferstraße und Häuserzeile am Fuß des Bergs
  c.save(); c.translate(0, 16);
  for (let i = 0; i < 9; i++) { const x = 6 + i * 26, h = 13 + rr(i * 3) * 8, col = ['#f2d9a0', '#e8b9a0', '#cfe0c8', '#f4ecd8', '#e0c8e0', '#f6d37a'][i % 6]; fr(x, 214 - h, 22, h, col); fp([[x - 1.5, 214 - h], [x + 11, 206 - h], [x + 23.5, 214 - h]], '#a8452f'); for (let w = 0; w < 3; w++) fr(x + 3 + w * 6.4, 219 - h, 2.6, 3.6, '#4a4038'); }
  fr(0, 213, W, 4, '#55683f'); for (let i = 0; i < 44; i++) el(240 + i * 9.4 + rr(i) * 4, 211 - rr(i + 4) * 3, 5.5, 4.4, i % 2 ? '#3d7f3f' : '#2f6a35');
  c.restore();
  // Donau
  fr(0, 232, W, 41, lin(0, 232, 0, 273, ['#4f8482', '#3a6f74', '#2c5b64']));
  fr(0, 232, W, 10, lin(0, 232, 0, 242, ['rgba(24,58,34,.6)', 'rgba(24,58,34,0)']));
  for (let i = 0; i < 80; i++) fr(rr(i * 3) * W, 234 + rr(i * 7) * 37, 6 + rr(i * 5) * 22, .5, `rgba(255,255,255,${.08 + rr(i) * .2})`);
  for (let i = 0; i < 8; i++) fr(250 + rr(i) * 150, 240 + i * 3.6, 26 + rr(i + 3) * 40, .8, 'rgba(250,244,226,.16)');
  // Kaimauer, Geländer, Laternen, Pflaster
  for (const x of [128, 512]) { fr(x - 1.2, 176, 2.4, 96, '#22242c'); fr(x - 4, 268, 8, 4, '#22242c'); fp([[x - 5, 176], [x - 3.4, 164], [x + 3.4, 164], [x + 5, 176]], '#fff0b8'); fp([[x - 6, 164], [x, 158], [x + 6, 164]], '#22242c'); fr(x - 6, 175.4, 12, 1.2, '#22242c'); glow(x, 170, 26, 'rgba(255,230,160,.25)'); }
  for (let x = 6; x < W; x += 22) fr(x, 254, 1.6, 18, '#2a2c34'); fr(0, 253, W, 1.6, '#2a2c34'); fr(0, 262, W, 1, '#2a2c34');
  fr(0, 272, W, 32, lin(0, 272, 0, 304, ['#b8b1a2', '#8a8376'])); fr(0, 270, W, 3.4, '#d9d3c5'); fr(0, 273.4, W, 1, 'rgba(0,0,0,.25)');
  for (let r = 0; r < 3; r++) for (let x = (r % 2) * 19; x < W; x += 38) { fr(x, 276 + r * 9.4, .7, 9.4, 'rgba(0,0,0,.2)'); } for (let r = 1; r < 3; r++) fr(0, 276 + r * 9.4, W, .6, 'rgba(0,0,0,.2)');
  for (let i = 0; i < 30; i++) el(rr(i * 7) * W, 276 + rr(i * 3) * 26, 5 + rr(i) * 7, 1.6, 'rgba(70,90,60,.16)');
  fr(0, GY, W, H - GY, lin(0, GY, 0, H, ['#928b7d', '#6a6458'])); fr(0, GY, W, 1.4, '#c9c3b5');
  for (let r = 0; r < 5; r++) for (let x = (r % 2) * 14 - 6; x < W; x += 28) { c.fillStyle = `rgba(${150 + rr(x + r * 7) * 30 | 0},${142 + rr(x + r) * 30 | 0},${128 + rr(x * 3 + r) * 26 | 0},.9)`; c.beginPath(); c.roundRect(x + .8, GY + 3 + r * 11, 26, 9.6, 2); c.fill(); }
  fr(38, 168, 2, 104, '#3a3c44'); el(39, 167, 2, 2, '#d9b84a');
}
function animVeste2(t) {
  // Flusskreuzfahrtschiff und Bayern-Fahne
  const sx = ((t * .22) % (W + 280)) - 140, sy = 254;
  c.fillStyle = 'rgba(20,40,50,.25)'; c.fillRect(sx - 62, sy + 5, 124, 3);
  TRI(sx - 64, sy - 4, sx - 54, sy + 5, sx - 54, sy - 4, '#f6f6f2'); R(sx - 54, sy - 4, 110, 9, '#f6f6f2'); TRI(sx + 56, sy - 4, sx + 56, sy + 5, sx + 64, sy - 4, '#f6f6f2'); R(sx - 56, sy + 2, 114, 1.5, '#2f5f9a');
  R(sx - 44, sy - 10, 86, 6, '#e8e8e4'); for (let i = 0; i < 14; i++) { R(sx - 42 + i * 6, sy - 8.5, 4, 2.5, '#3a5a78'); R(sx - 50 + i * 7.4, sy - 2, 4.4, 2.5, '#3a5a78'); } R(sx - 30, sy - 13, 30, 3, '#d8d8d2'); R(sx + 20, sy - 16, 4, 6, '#c84a3a');
  for (let i = 0; i < 6; i++) R(sx - 70 - i * 9, sy + 5 + (i % 2), 6, .5, 'rgba(255,255,255,.5)');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const w = Math.sin(t * .12 + i * .7) * 1.4 * (i / 6); R(41 + i * 3.4, 170 + j * 3.6 + w, 3.4, 3.6, (i + j) % 2 ? '#4f9ad8' : '#f6f6f6'); }
  for (let i = 0; i < 10; i++) R((i * 71 + t * .5) % W, 236 + (i * 17) % 32, 9, .5, 'rgba(255,255,255,.4)');
}

/* ---------------- 3: Pullman City – Main Street vor dem Bayerischen Wald ---------------- */
function facade(x, w, h, col, colD, name, o) {
  o = o || {}; const y0 = 238 - h;
  fr(x, y0, w, h, lin(x, 0, x + w, 0, [col, colD])); for (let y = y0 + 5; y < 238; y += 5) fr(x, y, w, .5, 'rgba(0,0,0,.16)');
  fp([[x - 3, y0], [x - 3, y0 - 10], [x + w * .28, y0 - 10], [x + w * .34, y0 - 18], [x + w * .66, y0 - 18], [x + w * .72, y0 - 10], [x + w + 3, y0 - 10], [x + w + 3, y0]], colD); fr(x - 4, y0 - 1.6, w + 8, 2.4, '#3a2616');
  const sgy = o.sy || 177; c.fillStyle = o.sign || '#f4e6c0'; c.beginPath(); c.roundRect(x + w * .14, sgy, w * .72, 14, 1.5); c.fill(); c.strokeStyle = '#3a2616'; c.lineWidth = .8; c.stroke();
  ctext(name, x + w / 2, sgy + 7.4, o.fs || 6, o.ink || '#7a2418', 'center', FONT2);
  const py = 196; fp([[x - 5, py], [x + w + 5, py], [x + w + 9, py + 9], [x - 9, py + 9]], o.roof || '#6a4a2c'); for (let i = 0; i < w / 6; i++) fr(x - 6 + i * 6.4, py + 1, .6, 8, 'rgba(0,0,0,.25)');
  const np = Math.max(2, Math.round(w / 38)); for (let i = 0; i <= np; i++) { const px = x - 4 + (w + 6) * i / np; fr(px, py + 9, 2.6, 33, '#5a3d22'); fr(px, py + 9, .8, 33, '#8a6238'); }
  if (o.balcony) { fr(x - 5, py - 1.6, w + 10, 2.4, '#4a321c'); for (let i = 0; i <= w / 5; i++) fr(x - 4 + i * 5, py - 13, 1.2, 12, '#7a5632'); fr(x - 5, py - 14, w + 10, 1.8, '#8a6238'); }
  const dx = x + w / 2 - 8; fr(dx - 1, 208, 18, 30, '#2a1a0f'); if (o.swing) { fr(dx, 216, 7.6, 14, '#b07a44'); fr(dx + 8.4, 216, 7.6, 14, '#b07a44'); for (let i = 0; i < 4; i++) { fr(dx + .8, 218 + i * 3, 6, .6, '#6a4526'); fr(dx + 9.2, 218 + i * 3, 6, .6, '#6a4526'); } } else { fr(dx, 209, 16, 29, o.door || '#7a4f2c'); fr(dx + 2, 212, 5, 9, 'rgba(0,0,0,.2)'); fr(dx + 9, 212, 5, 9, 'rgba(0,0,0,.2)'); el(dx + 13.4, 225, .9, .9, '#e8c25a'); }
  for (const wx of [x + w * .16, x + w * .84 - 13]) { if (Math.abs(wx - dx) < 16) continue; win(wx, 211, 13, 15, '#f4ecd8', '#3a4a5a', 1); fr(wx, 211, 13, 3.4, o.curt || '#c84a3a'); fr(wx - 2, 226, 17, 1.6, '#f4ecd8'); }
  if (h > 110 && !o.balcony) for (let i = 0; i < Math.floor(w / 30); i++) { const wx = x + 10 + i * ((w - 33) / Math.max(1, Math.floor(w / 30) - 1)); win(wx, 142, 13, 17, '#f4ecd8', '#2f3f52', 1); fr(wx, 142, 13, 3.4, o.curt || '#c84a3a'); }
  if (o.balcony) for (const wx of [x + 12, x + w - 25]) { win(wx, 150, 13, 26, '#f4ecd8', '#2f3f52', 1); fr(wx, 150, 13, 3.4, o.curt || '#c84a3a'); }
}
function bgPullman2() {
  fr(0, 0, W, 242, lin(0, 0, 0, 242, ['#6fb0e4', '#b9dcf2', '#f6e6c0']));
  for (let i = 0; i < 5; i++) { const x = 60 + i * 140 + rr(i) * 30, y = 40 + rr(i + 4) * 30; el(x, y, 40 + rr(i) * 24, 8, 'rgba(255,255,255,.65)'); el(x + 12, y - 5, 20, 7, 'rgba(255,255,255,.75)'); }
  fp([[0, 150], [90, 118], [200, 136], [300, 110], [420, 132], [540, 104], [640, 128], [640, 242], [0, 242]], '#6f9a86');
  fp([[0, 168], [120, 146], [260, 160], [380, 140], [500, 158], [640, 142], [640, 242], [0, 242]], '#3f6f4a');
  for (let i = 0; i < 90; i++) { const x = rr(i * 3) * W, y = 150 + rr(i * 5) * 50; pine(x, y + 14, 16 + rr(i) * 14, i % 2 ? '#24502f' : '#2f6238', '#1b3f25'); }
  fr(0, 214, W, 28, lin(0, 214, 0, 242, ['#d9bd8c', '#cfae78']));
  facade(8, 108, 118, '#e8d49a', '#c9b074', 'HOTEL', { curt: '#3f7a8a', sign: '#fbf4e2' });
  facade(122, 134, 142, '#b0563a', '#8a3f2a', 'SALOON', { balcony: 1, swing: 1, fs: 9, sy: 156, sign: '#f6d98a', ink: '#5a1810', curt: '#f4ecd8' });
  facade(388, 96, 104, '#8fa0a8', '#6c7c86', 'SHERIFF', { curt: '#2f4a6a', sign: '#f4f4f0', ink: '#22324a' });
  facade(490, 144, 126, '#9a6a3c', '#74502c', 'GENERAL STORE', { fs: 5.5, curt: '#3f7a4b', sign: '#f4e6c0' });
  { const x = 436, y = 160; c.fillStyle = '#e8c25a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 2.6 : 6; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
  // Eingangstor
  for (const x of [270, 366]) { fr(x, 126, 7, 116, lin(x, 0, x + 7, 0, ['#8a6238', '#5a3d22'])); for (let y = 132; y < 240; y += 14) fr(x, y, 7, .6, 'rgba(0,0,0,.3)'); fp([[x - 1, 126], [x + 3.5, 118], [x + 8, 126]], '#5a3d22'); }
  c.fillStyle = '#a8743e'; c.beginPath(); c.roundRect(262, 140, 119, 22, 2); c.fill(); c.strokeStyle = '#3a2616'; c.lineWidth = 1.2; c.stroke(); fr(264, 150.6, 115, .6, 'rgba(0,0,0,.25)');
  ctext('PULLMAN CITY', 321.5, 151.6, 8.5, '#fbe9b8', 'center', FONT2, '#3a2616', 2.4); ctext('PULLMAN CITY', 321.5, 151.6, 8.5, '#fbe9b8', 'center', FONT2);
  c.strokeStyle = '#d9d9d2'; c.lineWidth = 1.6; c.beginPath(); c.arc(321.5, 165, 4, .3, Math.PI - .3); c.stroke();
  // Bohlenweg, Fässer, Heuballen, Anbindebalken
  fr(0, 236, W, 7, lin(0, 236, 0, 243, ['#a88052', '#7a5a36'])); for (let x = 0; x < W; x += 13) fr(x, 236, .7, 7, 'rgba(0,0,0,.3)'); fr(0, 243, W, 1.6, 'rgba(0,0,0,.35)');
  for (const [x, s] of [[30, 1], [600, 1.1], [504, .9]]) { c.fillStyle = '#7a4f2c'; c.beginPath(); c.roundRect(x - 6 * s, 236 - 17 * s, 12 * s, 17 * s, 3); c.fill(); fr(x - 6 * s, 236 - 13 * s, 12 * s, 1.4, '#3a3a40'); fr(x - 6 * s, 236 - 5 * s, 12 * s, 1.4, '#3a3a40'); fr(x - 3 * s, 236 - 17 * s, 1, 17 * s, 'rgba(255,255,255,.18)'); }
  for (const x of [96, 536]) { c.fillStyle = '#d9b84a'; c.beginPath(); c.roundRect(x, 223, 22, 13, 2); c.fill(); for (let i = 0; i < 6; i++) fr(x + 2 + i * 3.4, 224, .6, 11, '#b08a2a'); fr(x, 228, 22, 1, '#8a6a2a'); }
  fr(0, 244, W, 60, lin(0, 244, 0, 304, ['#dcbf90', '#c9a672']));
  for (let i = 0; i < 70; i++) fr(rr(i * 3) * W, 248 + rr(i * 7) * 54, 14 + rr(i) * 40, .6, `rgba(120,84,44,${.1 + rr(i + 2) * .14})`);
  for (const y of [262, 284]) qc(-10, y, 320, y + 6, 650, y - 2, 1.6, 'rgba(120,84,44,.2)');
  for (const x of [420, 462]) fr(x, 250, 2.4, 16, '#5a3d22'); fr(416, 252, 52, 2.4, '#7a5632');
  fr(0, GY, W, H - GY, lin(0, GY, 0, H, ['#c8a470', '#a07c4c'])); fr(0, GY, W, 1.2, '#e6cf9c');
  for (let i = 0; i < 90; i++) el(rr(i * 5) * W, GY + 4 + rr(i * 3) * 50, 1 + rr(i) * 2.4, .8 + rr(i + 1), `rgba(${90 + rr(i) * 60 | 0},${66 + rr(i) * 40 | 0},40,.45)`);
  for (const y of [GY + 16, GY + 36]) qc(-10, y, 320, y + 8, 650, y - 2, 2.4, 'rgba(110,78,40,.22)');
}
function animPullman2(t) {
  for (const [x, k, d] of [[270, 0, -1], [373, 1, 1]]) { for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const w = Math.sin(t * .14 + i * .6 + k) * 1.6 * (i / 7); const col = k ? ((i + j) % 2 ? '#4f9ad8' : '#f6f6f6') : (i < 3 && j < 3 ? '#2f4a8a' : j % 2 ? '#f4f4f0' : '#c8402f'); R(x + (d > 0 ? i * 2.6 : -2.6 - i * 2.6), 124 + j * 2.4 + w, 2.6, 2.4, col); } }
  for (let i = 0; i < 10; i++) { const x = (i * 71 + t * 1.2) % (W + 20) - 10; R(x, 250 + (i * 19) % 50, 3, .5, 'rgba(255,240,210,.5)'); }
  for (let i = 0; i < 3; i++) { const ph = (t * .3 + i * 50) % 150; c.globalAlpha = .25 * (1 - ph / 150); E(204 + i * 4, 150 - ph * .3, 4 + ph * .06, 3 + ph * .04, '#f4f4f0'); } c.globalAlpha = 1;
}

/* ---------------- 4: Kap Verde – Clubanlage am Strand von Sal ---------------- */
function palm(x, y, h, lean, sw) {
  const tx = x + lean, ty = y - h; for (let i = 0; i < 10; i++) { const t0 = i / 10, t1 = (i + 1) / 10, px = x + lean * t0 * t0, py = y - h * t0, qx = x + lean * t1 * t1, qy = y - h * t1; ln(px, py, qx, qy, 4.2 - t0 * 1.6, i % 2 ? '#8a6a44' : '#7a5c3a'); }
  for (let i = 0; i < 9; i++) { const a = -2.9 + i * .34 + (sw || 0), len = 26 + (i % 3) * 5, ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .7 + 10, mx = tx + Math.cos(a) * len * .5, my = ty + Math.sin(a) * len * .5 - 7; qc(tx, ty, mx, my, ex, ey, 2, i % 2 ? '#2f8a4a' : '#3fa05a');
    for (let k = 1; k < 7; k++) { const u = k / 7, bx = (1 - u) * (1 - u) * tx + 2 * (1 - u) * u * mx + u * u * ex, by = (1 - u) * (1 - u) * ty + 2 * (1 - u) * u * my + u * u * ey; ln(bx, by, bx + Math.cos(a + 1.4) * 4, by + 5, .8, '#2a7a40'); } }
  el(tx - 1, ty + 2, 2, 2.4, '#6a4a2a'); el(tx + 2.4, ty + 3, 2, 2.4, '#5a3d22');
}
function bgKap2() {
  fr(0, 0, W, 152, lin(0, 0, 0, 152, ['#2f8fdc', '#7cc8f2', '#e6f6fc']));
  for (let i = 0; i < 5; i++) { const x = 50 + i * 150 + rr(i) * 40, y = 34 + rr(i + 3) * 36; el(x, y, 46 + rr(i) * 30, 7, 'rgba(255,255,255,.7)'); el(x - 10, y - 5, 22, 7, 'rgba(255,255,255,.8)'); }
  fr(0, 150, W, 62, lin(0, 150, 0, 212, ['#156fae', '#1f9cc4', '#5fd6d4', '#b8f0e4']));
  fr(0, 150, W, 1.2, 'rgba(255,255,255,.5)'); for (let i = 0; i < 70; i++) fr(rr(i * 3) * W, 154 + rr(i * 7) * 50, 6 + rr(i) * 16, .6, `rgba(255,255,255,${.15 + rr(i + 1) * .3})`);
  fp([[0, 208], [140, 204], [320, 207], [480, 203], [640, 207], [640, 216], [0, 216]], '#fbfbf6');
  fr(0, 210, W, 30, lin(0, 210, 0, 240, ['#f6e7bf', '#ecd7a4'])); for (let i = 0; i < 60; i++) el(rr(i * 5) * W, 213 + rr(i * 3) * 24, 5 + rr(i) * 9, 1, 'rgba(200,170,110,.25)');
  // Clubgebäude links: weiße Kuben, Holzlamellen, große Glasflächen
  fr(0, 120, 96, 120, lin(0, 0, 96, 0, ['#fbf8f0', '#e9e2d2'])); fr(0, 118, 98, 3, '#d9d0bc'); fr(96, 152, 58, 88, lin(96, 0, 154, 0, ['#f4eee0', '#ddd4c0'])); fr(96, 150, 60, 3, '#cfc6b0');
  for (let r = 0; r < 2; r++) { fr(8, 132 + r * 50, 78, 34, lin(0, 132 + r * 50, 0, 166 + r * 50, ['#3f6f8a', '#8fc8dc'])); for (let i = 1; i < 4; i++) fr(8 + i * 19.5, 132 + r * 50, 1, 34, '#f4eee0'); fr(8, 162 + r * 50, 78, 1.4, '#f4eee0'); fp([[14, 134 + r * 50], [30, 134 + r * 50], [18, 164 + r * 50], [8, 164 + r * 50]], 'rgba(255,255,255,.18)'); }
  fr(0, 170, 96, 4, '#d9d0bc'); for (let i = 0; i < 20; i++) fr(2 + i * 4.8, 174, 1, 8, '#a8804e');
  fr(104, 164, 42, 40, lin(0, 164, 0, 204, ['#3f6f8a', '#8fc8dc'])); fr(124.5, 164, 1, 40, '#f4eee0'); fr(100, 208, 58, 3, '#b08a56'); for (let i = 0; i < 12; i++) fr(100 + i * 5, 144, 2.4, 8, '#b08a56'); fr(98, 143, 62, 1.6, '#8a6a3e');
  // Strandbar mit Strohdach rechts
  fp([[478, 176], [560, 138], [644, 176]], lin(0, 138, 0, 176, ['#d9b46a', '#a8843e'])); for (let i = 0; i < 30; i++) ln(486 + i * 5.2, 176, 560 + (i - 15) * .9, 140, .5, 'rgba(90,60,20,.35)'); for (let i = 0; i < 34; i++) ln(480 + i * 4.8, 176, 480 + i * 4.8 + (rr(i) - .5) * 2, 181 + rr(i + 2) * 3, 1, '#b8924a');
  for (const x of [494, 560, 626]) fr(x, 176, 3.4, 64, '#7a5632'); fr(488, 214, 152, 5, '#c99a5a'); fr(490, 219, 148, 21, lin(0, 219, 0, 240, ['#9a7040', '#74522c'])); for (let i = 0; i < 12; i++) fr(492 + i * 12.4, 219, .8, 21, 'rgba(0,0,0,.25)');
  for (let i = 0; i < 9; i++) { const col = ['#3f8a52', '#c8932c', '#d6d6de', '#2f6388', '#b5562f'][i % 5]; fr(510 + i * 11, 198 - (i % 3) * 2, 4.4, 12 + (i % 3) * 2, col); fr(511.4 + i * 11, 194 - (i % 3) * 2, 1.8, 4.4, col); } fr(504, 210, 110, 1.6, '#7a5632');
  // Palmen, Sonnenschirme, Liegen
  palm(176, 240, 104, 18, 0); palm(236, 240, 80, -12, .3); palm(456, 240, 96, 14, -.2);
  for (const [x, y] of [[286, 214], [356, 216], [420, 213]]) { fr(x - .8, y - 26, 1.6, 30, '#7a5632'); fp([[x - 17, y - 22], [x, y - 33], [x + 17, y - 22]], lin(0, y - 33, 0, y - 22, ['#e0bd72', '#b08a44'])); for (let i = 0; i < 9; i++) ln(x - 15 + i * 3.8, y - 22, x - 15 + i * 3.8, y - 19, .8, '#a8843e'); c.fillStyle = '#fbfbf6'; c.beginPath(); c.roundRect(x + 5, y - 2, 20, 3, 1); c.fill(); fp([[x + 5, y - 2], [x + 2, y - 8], [x + 4.4, y - 8.6], [x + 8, y - 2]], '#fbfbf6'); fr(x + 7, y + 1, 1, 3, '#b0a890'); fr(x + 22, y + 1, 1, 3, '#b0a890'); fr(x + 9, y - 2.6, 14, 1, '#4fb8d0'); }
  // Pool
  c.fillStyle = '#fdfbf4'; c.beginPath(); c.roundRect(160, 220, 330, 19, 5); c.fill(); c.fillStyle = lin(0, 222, 0, 238, ['#7fe6e6', '#34bcd6']); c.beginPath(); c.roundRect(163, 222.4, 324, 15, 4); c.fill();
  for (let i = 0; i < 26; i++) qc(168 + i * 12.2, 225 + rr(i) * 9, 174 + i * 12.2, 223 + rr(i + 3) * 9, 180 + i * 12.2, 226 + rr(i + 5) * 9, .6, 'rgba(255,255,255,.5)');
  // Beckenrand und Holzdeck
  fr(0, 238, W, 7, lin(0, 238, 0, 245, ['#fdfbf4', '#e6e0d0'])); fr(0, 245, W, 1.4, 'rgba(0,0,0,.18)');
  fr(0, 246.4, W, 57.6, lin(0, 246, 0, 304, ['#c99a62', '#b0824e'])); for (let y = 254; y < 304; y += 9) fr(0, y, W, .7, 'rgba(70,40,14,.3)'); for (let i = 0; i < 40; i++) fr(rr(i * 3) * W, 247 + Math.floor(rr(i * 7) * 6) * 9, .7, 9, 'rgba(70,40,14,.3)');
  fr(0, GY, W, H - GY, lin(0, GY, 0, H, ['#b98a54', '#946a3c'])); fr(0, GY, W, 1.2, '#e0b47c'); for (let y = GY + 13; y < H; y += 13) fr(0, y, W, .8, 'rgba(60,34,10,.35)'); for (let i = 0; i < 30; i++) fr(rr(i * 5) * W, GY + Math.floor(rr(i * 9) * 4) * 13, .8, 13, 'rgba(60,34,10,.35)');
}
function animKap2(t) {
  for (let i = 0; i < 9; i++) { const x = ((i * 83 + t * .35) % (W + 40)) - 20; R(x, 176 + (i * 13) % 26 + Math.sin(t * .05 + i) * 1.2, 16, 1, 'rgba(255,255,255,.8)'); }
  for (let i = 0; i < 8; i++) R(((i * 97 + t * .2) % (W + 30)) - 15, 207 + Math.sin(t * .04 + i * 2) * 1.4, 26, 1.5, 'rgba(255,255,255,.75)');
  for (const [k, col, sp] of [[0, '#ff5a7a', .5], [1, '#ffd84a', .36]]) { const kx = ((t * sp + k * 330) % (W + 120)) - 60, ky = 172 + k * 9 + Math.sin(t * .04 + k) * 2.4, ax = kx + 26, ay = ky - 46 - k * 6 + Math.sin(t * .03 + k) * 4;
    R(kx - 4, ky + 1.5, 9, 1.2, '#f4f4f0'); R(kx - .6, ky - 5, 1.6, 6, '#2a2a30'); E(kx, ky - 6, 1.4, 1.4, '#e8b48f'); L(kx, ky - 3, ax - 8, ay + 4, .4, 'rgba(60,60,70,.7)'); L(kx, ky - 3, ax + 8, ay + 5, .4, 'rgba(60,60,70,.7)');
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(ax, ay + 12, 15, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); for (let i = 0; i < 4; i++) R(kx - 8 - i * 5, ky + 2.5, 3, .5, 'rgba(255,255,255,.7)'); }
}

/* ---------------- 7: Dantebad – Winter-Warmfreibad am Abend ---------------- */
function bareTree(x, y, h, s) { ln(x, y, x, y - h * .45, 2.2, '#2a2236'); const br = (x0, y0, a, len, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; ln(x0, y0, x1, y1, Math.max(.4, 1.6 - d * .4), '#2a2236'); if (d < 3) { br(x1, y1, a - .5 - rr(s + d) * .3, len * .68, d + 1); br(x1, y1, a + .45 + rr(s + d * 3) * .3, len * .7, d + 1); } else el(x1, y1 - .6, 1.8, .7, 'rgba(255,255,255,.75)'); }; br(x, y - h * .4, -1.9, h * .3, 0); br(x, y - h * .45, -1.2, h * .32, 0); br(x, y - h * .3, -2.5, h * .22, 1); }
function bgDante2() {
  fr(0, 0, W, 156, lin(0, 0, 0, 156, ['#231f4a', '#5a3874', '#c0647a', '#f4a97a', '#fbd3a0']));
  for (let i = 0; i < 40; i++) fr(rr(i * 3) * W, rr(i * 7) * 60, .7, .7, `rgba(255,255,255,${.3 + rr(i) * .5})`);
  for (let i = 0; i < 4; i++) el(100 + i * 160, 96 + rr(i) * 20, 70, 6, 'rgba(255,190,170,.3)');
  for (let i = 0; i < 16; i++) bareTree(270 + i * 25 + rr(i) * 10, 152, 62 + rr(i * 3) * 30, i * 13);
  c.save(); c.translate(0, 24);
  // Gebäude: flacher Bau mit Fensterband
  fr(0, 100, 252, 52, lin(0, 100, 0, 152, ['#dcd6cc', '#b8b0a4'])); fr(0, 96, 256, 5, '#f6f6fa'); fr(0, 101, 256, 1.4, '#8a8478');
  fr(10, 110, 232, 20, '#2a2c3c'); for (let i = 0; i < 11; i++) { fr(12 + i * 21, 112, 18, 16, lin(0, 112, 0, 128, ['#ffe9a8', '#f6c56a'])); fr(20.6 + i * 21, 112, .8, 16, '#2a2c3c'); } glow(126, 124, 150, 'rgba(255,210,120,.2)', .3);
  c.fillStyle = '#1f3f6a'; c.beginPath(); c.roundRect(66, 112, 120, 15, 2); c.fill(); c.strokeStyle = '#f4f8fc'; c.lineWidth = .6; c.stroke(); ctext('DANTEBAD', 126, 119.8, 8, '#f4f8fc', 'center', FONT2);
  c.restore();
  // Flutlicht
  for (const x of [300, 470, 612]) { fr(x - 1, 138, 2, 16, '#3a3c48'); fr(x - 9, 134, 18, 6, '#2a2c38'); for (let i = 0; i < 3; i++) el(x - 6 + i * 6, 137, 2, 1.8, '#fff6d0'); glow(x, 138, 56, 'rgba(255,240,200,.28)'); }
  // verschneite Liegewiese, Hecke
  fr(0, 150, W, 28, lin(0, 150, 0, 178, ['#f4f6fc', '#d6deec'])); for (let i = 0; i < 40; i++) el(rr(i * 3) * W, 154 + rr(i * 5) * 20, 10 + rr(i) * 20, 1.4, 'rgba(160,180,215,.4)');
  for (let i = 0; i < 60; i++) { const x = 256 + i * 6.6; el(x, 152, 4.6, 4, '#2f4a3a'); el(x, 149.4, 4, 1.6, '#f6f8fc'); }
  // Beckenumgang hinten, Becken mit Bahnen
  tiles(176, 190, '#dfe6ec', '#b9c4ce', 16); fr(0, 188, W, 3, '#f6fafc');
  fr(0, 190, W, 78, lin(0, 190, 0, 268, ['#55d6e0', '#27aecb', '#1487b2']));
  for (let i = 0; i < 9; i++) glow(40 + i * 72, 262, 58, 'rgba(160,250,255,.2)', .5);
  for (let x = 0; x < W; x += 20) fr(x, 191, .6, 76, 'rgba(255,255,255,.08)'); for (const y of [204, 220, 240]) fr(0, y + 5, W, 2.4, 'rgba(10,60,100,.22)');
  for (const [k, y] of [[0, 200], [1, 212], [2, 227], [3, 245]]) for (let i = 0; i < 82; i++) { c.fillStyle = (i >> 1) % 2 ? '#e8493a' : '#f8f8f4'; c.beginPath(); c.roundRect(i * 8, y - .9 - k * .15, 6.6, 1.8 + k * .3, .8); c.fill(); }
  for (let i = 0; i < 70; i++) fr(rr(i * 3) * W, 192 + rr(i * 7) * 74, 5 + rr(i) * 14, .5, `rgba(255,255,255,${.15 + rr(i + 3) * .25})`);
  // vorderer Beckenrand mit Leitern, nasse Fliesen
  fr(0, 266, W, 7, lin(0, 266, 0, 273, ['#fbfdff', '#d3dde6'])); fr(0, 273, W, 1.2, 'rgba(0,0,0,.2)');
  for (const x of [86, 554]) for (const dx of [0, 9]) { c.strokeStyle = '#c9d2dc'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + dx, 276); c.lineTo(x + dx, 258); c.arc(x + dx + 3, 258, 3, Math.PI, 0); c.stroke(); }
  tiles(274.2, 304, '#dde5ec', '#b4c0cc', 20);
  for (let i = 0; i < 12; i++) el(rr(i * 9) * W, 280 + rr(i * 5) * 20, 22 + rr(i) * 30, 2.4, 'rgba(120,190,220,.22)');
  for (const [x, n] of [[220, '2'], [320, '3'], [420, '4']]) { fp([[x - 10, 274], [x + 10, 274], [x + 8, 264], [x - 8, 264]], '#eef2f6'); fr(x - 9, 262.6, 18, 2, '#2f6aa8'); ctext(n, x, 269.6, 5, '#2f6aa8', 'center', FONT); }
  fr(0, GY, W, H - GY, '#cfd8e0'); fr(0, GY, W, 1.2, '#f4f8fc'); for (let y = GY; y < H; y += 14) fr(0, y, W, .7, '#a9b6c2'); for (let x = 8; x < W; x += 28) fr(x, GY, .7, H - GY, '#a9b6c2');
  for (let i = 0; i < 9; i++) el(rr(i * 13) * W, GY + 10 + rr(i * 3) * 40, 30 + rr(i) * 30, 3, 'rgba(120,190,220,.22)');
}
function animDante2(t) {
  for (let i = 0; i < 20; i++) { const ph = (t * .5 + i * 37) % 120, x = (i * 43 + Math.sin(t * .02 + i) * 14) % W, y = 266 - ph * .95, a = .2 * (1 - ph / 120); E(x, y, 14 + ph * .16, 6 + ph * .06, `rgba(240,248,255,${a})`); }
  for (let i = 0; i < 14; i++) R((i * 61 + t * .6) % W, 194 + (i * 23) % 70, 10, .5, 'rgba(255,255,255,.55)');
  const sx = (t * .45) % (W + 60) - 30, sy = 236; EO(sx, sy, 4, 3.5, '#ffd84a'); R(sx - 10, sy + 2, 20, 1, '#fff'); R(sx - 14 - (t % 20 < 10 ? 3 : 0), sy + 1, 6, 1, '#fff');
  for (let i = 0; i < 30; i++) { const y = (i * 37 + t * (.4 + (i % 3) * .15)) % 230, x = (i * 71 + Math.sin(t * .03 + i) * 10) % W; R(x, y, 1, 1, 'rgba(255,255,255,.8)'); }
  for (const x of [300, 470, 612]) E(x, 139, 16, 10, `rgba(255,240,200,${.1 + Math.sin(t * .1 + x) * .02})`);
}

/* ---------------- 8: Karnak – Große Säulenhalle ---------------- */
function column(x, r, top, base, far) {
  const g = lin(x - r, 0, x + r, 0, far ? ['#a98454', '#e2c08a', '#f0d6a2', '#b99562'] : ['#8a6436', '#d9b074', '#f4d8a0', '#b08a52']);
  fp([[x - r, base], [x - r * .96, top + r * .9], [x + r * .96, top + r * .9], [x + r, base]], g);
  fp([[x - r * .96, top + r * .9], [x - r * 1.5, top + r * .22], [x - r * 1.56, top], [x + r * 1.56, top], [x + r * 1.5, top + r * .22], [x + r * .96, top + r * .9]], g);   // offenes Papyruskapitell
  fr(x - r * 1.2, top - r * .34, r * 2.4, r * .36, far ? '#c9a672' : '#b8925a');
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * 2 - 1, px = x + u * r * 1.3; ln(x + u * r * .9, top + r * .86, px, top + 2, .6, 'rgba(110,60,30,.45)'); }
  const bands = ['#b5563a', '#2f7f8c', '#e0b040', '#2f7f8c', '#b5563a'];
  bands.forEach((col, i) => fr(x - r * .97, top + r * .95 + i * 2.2, r * 1.94, 2, col)); c.globalAlpha = .55; bands.forEach((col, i) => fr(x - r * 1.36 + i, top + r * .3 + i * 2, (r * 1.36 - i) * 2, 1.4, col)); c.globalAlpha = 1;
  for (let y = top + r * 1.6; y < base - 14; y += r * 1.05) { fr(x - r, y, r * 2, .7, 'rgba(70,40,14,.35)'); fr(x - r, y + .7, r * 2, .6, 'rgba(255,240,200,.25)'); }
  const gl = ['#8a4a2a', '#2f6f7a', '#7a5a2a'];
  for (let row = 0; row < 5; row++) { const y = top + r * 1.9 + row * r * .92; if (y > base - 26) break; for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 * 2 - 1, px = x + u * r * .86, w = Math.max(.8, 3 * Math.sqrt(1 - u * u)), k = (row * 7 + i * 3 + (x | 0)) % 5; c.fillStyle = gl[(row + i) % 3]; c.globalAlpha = far ? .4 : .6;
      if (k === 0) { c.fillRect(px - w / 2, y, w, 7); c.fillRect(px - w, y + 2, w * 2, 1.2); } else if (k === 1) { c.beginPath(); c.ellipse(px, y + 2.4, w * .8, 2.4, 0, 0, 7); c.fill(); c.fillRect(px - .5, y + 4.4, 1, 4); } else if (k === 2) { c.fillRect(px - w, y, w * 2, 1.2); c.fillRect(px - w, y + 3, w * 2, 1.2); c.fillRect(px - w, y + 6, w * 2, 1.2); } else if (k === 3) { c.beginPath(); c.moveTo(px - w, y + 7); c.lineTo(px, y); c.lineTo(px + w, y + 7); c.fill(); } else { c.fillRect(px - w * .8, y, w * 1.6, 3); c.fillRect(px - .5, y + 3, 1, 5); } } } c.globalAlpha = 1;
  fp([[x - r * 1.12, base], [x - r, base - 9], [x + r, base - 9], [x + r * 1.12, base]], far ? '#b8925a' : '#a07c48'); fr(x - r * 1.12, base - 1, r * 2.24, 1.4, 'rgba(0,0,0,.25)');
  fr(x + r * .2, top + r * .9, r * .8, base - top - r * .9, lin(x + r * .2, 0, x + r, 0, ['rgba(60,30,10,0)', 'rgba(60,30,10,.28)']));
}
function bgKarnak2() {
  fr(0, 0, W, 232, lin(0, 0, 0, 232, ['#1f6fc8', '#5fa8e6', '#f2d9a8']));
  // ferner Pylon, Obelisk, Widdersphingen in der Mittelachse
  fp([[204, 232], [214, 132], [296, 132], [300, 232]], lin(0, 132, 0, 232, ['#e9cf9e', '#d2b47e'])); fp([[340, 232], [344, 132], [426, 132], [436, 232]], lin(0, 132, 0, 232, ['#e4c896', '#cbab74'])); fr(212, 128, 86, 5, '#c9a672'); fr(342, 128, 86, 5, '#c9a672');
  for (let i = 0; i < 26; i++) { const lx = i < 13 ? 222 + (i % 5) * 15 : 352 + (i % 5) * 15, y = 144 + (i % 4) * 20; fr(lx, y, 4, 9, 'rgba(120,70,36,.3)'); fr(lx - 2, y + 3, 8, 1.2, 'rgba(120,70,36,.3)'); }
  fp([[313, 232], [315.5, 76], [320, 66], [324.5, 76], [327, 232]], lin(313, 0, 327, 0, ['#d89a84', '#f0b8a0', '#b87864'])); fp([[315.5, 76], [320, 66], [324.5, 76]], '#f6d9a0'); for (let y = 86; y < 220; y += 9) fr(318, y, 4, 4.4, 'rgba(110,50,40,.35)');
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = 320 + s * (30 + i * 16), y = 232 - i * .6, k = 1 - i * .12; el(x, y - 4 * k, 7 * k, 3.4 * k, '#cfae78'); el(x + s * -5 * k, y - 8 * k, 2.8 * k, 2.6 * k, '#cfae78'); fr(x - 8 * k, y - 1.6, 16 * k, 2.4, '#b8925a'); }
  fr(0, 228, W, 76, lin(0, 228, 0, 304, ['#ecd3a0', '#dcbd84']));
  // Säulenreihen
  for (const [x, r] of [[246, 15], [394, 15]]) column(x, r, 142, 240, 1);
  fr(0, 110, W, 16, lin(0, 110, 0, 126, ['#caa672', '#a8844e'])); for (let x = 0; x < W; x += 54) fr(x, 110, .8, 16, 'rgba(60,30,10,.3)');
  for (let i = 0; i < 60; i++) { const x = 6 + i * 10.6, k = i % 5; c.fillStyle = ['#8a4a2a', '#2f6f7a', '#a8843e'][i % 3]; c.globalAlpha = .55; if (k < 2) c.fillRect(x, 114, 2, 8); else if (k === 2) { c.beginPath(); c.ellipse(x + 1.5, 117, 2.4, 2.6, 0, 0, 7); c.fill(); } else c.fillRect(x - 1, 115 + (k - 3) * 3, 5, 1.6); } c.globalAlpha = 1;
  fr(0, 126, W, 2, 'rgba(0,0,0,.25)'); for (let i = 0; i < 5; i++) fr(0, 102 + i * 1.7, W, 1.5, ['#b5563a', '#2f7f8c', '#e0b040', '#2f7f8c', '#b5563a'][i]);
  fr(0, 0, W, 102, lin(0, 0, 0, 102, ['#7a5c32', '#b8925a'])); for (let x = 20; x < W; x += 80) fr(x, 0, 1, 102, 'rgba(50,25,8,.35)');
  // Relieffries auf dem Gebälk
  fr(0, 12, W, 2, 'rgba(60,30,10,.35)'); fr(0, 90, W, 2, 'rgba(60,30,10,.35)');
  for (let i = 0; i < 46; i++) { const x = 8 + i * 14 + (i % 5 === 4 ? 3 : 0), k = Math.floor(rr(i * 9 + 4) * 6), row = i % 2, y = 26 + row * 34 + rr(i) * 4; c.fillStyle = c.strokeStyle = ['rgba(80,40,14,.5)', 'rgba(47,127,140,.55)', 'rgba(181,86,58,.55)'][i % 3]; c.lineWidth = 1.4;
    if (k === 0) { c.beginPath(); c.ellipse(x, y, 4, 5.5, 0, 0, 7); c.stroke(); c.fillRect(x - .7, y + 5.5, 1.4, 8); c.fillRect(x - 4, y + 8, 8, 1.4); }
    else if (k === 1) { c.beginPath(); c.ellipse(x, y + 4, 7, 3.4, 0, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y + 4, 1.8, 0, 7); c.fill(); }
    else if (k === 2) { c.beginPath(); c.moveTo(x - 6, y + 12); c.lineTo(x, y - 2); c.lineTo(x + 6, y + 12); c.closePath(); c.stroke(); }
    else if (k === 3) { for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x - 7, y + j * 4.5); c.quadraticCurveTo(x - 3.5, y - 3 + j * 4.5, x, y + j * 4.5); c.quadraticCurveTo(x + 3.5, y + 3 + j * 4.5, x + 7, y + j * 4.5); c.stroke(); } }
    else if (k === 4) { c.fillRect(x - .8, y - 2, 1.6, 15); c.beginPath(); c.arc(x, y - 2, 4, Math.PI, 0); c.stroke(); }
    else { c.beginPath(); c.roundRect(x - 4, y - 3, 8, 16, 4); c.stroke(); c.fillRect(x - 2, y + 1, 4, 1.4); c.fillRect(x - 2, y + 5, 4, 1.4); } }
  for (const [x, r] of [[58, 31], [176, 27], [464, 27], [582, 31]]) column(x, r, 128, 270 + (r > 28 ? 8 : 0), 0);
  // Sonnenstrahlen durch die Halle, Bodenplatten, Trümmer
  c.save(); c.globalCompositeOperation = 'lighter'; for (const x0 of [150, 330, 520]) fp([[x0, 128], [x0 + 46, 128], [x0 - 50, 304], [x0 - 116, 304]], lin(0, 128, 0, 304, ['rgba(255,226,150,.26)', 'rgba(255,226,150,.05)'])); c.restore();
  for (let r = 0; r < 4; r++) { const y = 242 + r * 15; fr(0, y, W, .7, 'rgba(120,84,44,.3)'); for (let x = (r % 2) * 40; x < W; x += 80) fr(x, y, .7, 15, 'rgba(120,84,44,.26)'); }
  for (let i = 0; i < 60; i++) el(rr(i * 3) * W, 236 + rr(i * 5) * 64, 8 + rr(i) * 18, 1.2, 'rgba(255,240,200,.2)');
  for (const [x, y, s] of [[118, 296, 1], [300, 290, .7], [520, 298, 1.1], [420, 286, .6]]) { fp([[x - 9 * s, y], [x - 6 * s, y - 6 * s], [x + 4 * s, y - 7 * s], [x + 9 * s, y]], '#c9a672'); fp([[x - 6 * s, y - 6 * s], [x + 4 * s, y - 7 * s], [x + 2 * s, y - 3 * s], [x - 3 * s, y - 2.6 * s]], '#e9cf9e'); }
  fr(0, GY, W, H - GY, lin(0, GY, 0, H, ['#dcbd84', '#b8955c'])); fr(0, GY, W, 1.2, '#f6e2b4');
  for (let r = 0; r < 3; r++) { const y = GY + 4 + r * 18; for (let x = (r % 2) * 50 - 20; x < W; x += 100) { c.fillStyle = `rgba(${226 - r * 8},${198 - r * 8},${146 - r * 8},.55)`; c.beginPath(); c.roundRect(x + 1, y, 98, 16.6, 1.5); c.fill(); } }
  for (let i = 0; i < 80; i++) el(rr(i * 7) * W, GY + 3 + rr(i * 3) * 52, .8 + rr(i) * 2, .6 + rr(i + 1), 'rgba(110,78,40,.4)');
}
function animKarnak2(t) {
  for (let i = 0; i < 26; i++) { const x = (i * 53 + t * .1 * (1 + i % 3)) % W, y = 90 + ((i * 47 + Math.sin(t * .012 + i) * 24) % 200); R(x, y, 1, 1, `rgba(255,240,190,${.25 + (i % 4) * .1})`); }
  for (const [x0, k] of [[150, 0], [330, 1], [520, 2]]) { c.globalAlpha = .04 + Math.sin(t * .02 + k * 2) * .025; TRI(x0 + 10, 128, x0 + 36, 128, x0 - 80, 304, '#fff0c0'); } c.globalAlpha = 1;
  const bx = (t * .6) % (W + 80) - 40, by = 168 + Math.sin(t * .05) * 5, fl = Math.sin(t * .3) * 3; L(bx - 5, by + fl, bx, by, .8, '#3a2a1c'); L(bx, by, bx + 5, by + fl, .8, '#3a2a1c');
}

/* ---------------- 6: Kuschelbett – mit Fernseher, auf dem Outdoor Boys läuft ---------------- */
function bgBett2() {
  bgBett();
  c.fillStyle = '#17171d'; c.beginPath(); c.roundRect(244, 128, 152, 62, 3); c.fill(); fr(248, 131, 144, 54, '#0a0a0e'); el(390, 187.6, .9, .9, '#e84a4a');
  animBett2(0);   // Standbild, damit der Fernseher auch in Dialogen läuft
}
function animBett2(t) {
  c.save(); c.translate(248, 131); c.scale(144 / 156, 54 / 86); const x0 = 0, y0 = 0, w = 156, h = 86; c.beginPath(); c.rect(x0, y0, w, h); c.clip();
  R(x0, y0, w, 40, '#9fc0dc'); R(x0, y0 + 26, w, 14, '#c9dcec'); R(x0, y0 + 40, w, 46, '#eef4fa');
  for (let i = 0; i < 9; i++) { const px = x0 + 6 + i * 19 - ((t * .06) % 19), ph = 26 + (i % 3) * 8; TRI(px - 9, y0 + 46, px + 9, y0 + 46, px, y0 + 46 - ph, i % 2 ? '#2f5a44' : '#274a3a'); TRI(px - 6, y0 + 46 - ph * .45, px + 6, y0 + 46 - ph * .45, px, y0 + 46 - ph, '#f4f8fc'); }
  TRI(x0 + 86, y0 + 70, x0 + 132, y0 + 70, x0 + 109, y0 + 38, '#e8782a'); TRI(x0 + 102, y0 + 70, x0 + 116, y0 + 70, x0 + 109, y0 + 50, '#5a2a10'); TRI(x0 + 86, y0 + 70, x0 + 109, y0 + 38, x0 + 96, y0 + 70, '#c95f1c'); R(x0 + 92, y0 + 42, 34, 2, '#f4f8fc');
  const fl = Math.sin(t * .5) * 1.5; R(x0 + 52, y0 + 68, 14, 2, '#4a2e1c'); TRI(x0 + 53, y0 + 68, x0 + 65, y0 + 68, x0 + 59 + fl * .4, y0 + 54 - fl, '#ff8a2a'); TRI(x0 + 56, y0 + 68, x0 + 63, y0 + 68, x0 + 59.5, y0 + 60 - fl * .5, '#ffe26b'); E(x0 + 59, y0 + 62, 14, 9, `rgba(255,170,70,${.16 + Math.sin(t * .4) * .05})`);
  for (let i = 0; i < 3; i++) { const ph = (t * .4 + i * 30) % 90; c.globalAlpha = .4 * (1 - ph / 90); E(x0 + 59 + Math.sin(ph * .1 + i) * 3, y0 + 52 - ph * .3, 2 + ph * .05, 1.6 + ph * .04, '#d8dce4'); } c.globalAlpha = 1;
  const bob = Math.sin(t * .1) * .5; R(x0 + 30, y0 + 60 + bob, 9, 10, '#3f6a4a'); E(x0 + 34.5, y0 + 57 + bob, 3.4, 3.4, '#e8b48f'); R(x0 + 31, y0 + 53 + bob, 7, 2.6, '#c84a3a'); R(x0 + 29, y0 + 69, 12, 3, '#3a3f52'); L(x0 + 38, y0 + 64 + bob, x0 + 50, y0 + 62, .8, '#6a4a2a');
  for (let i = 0; i < 22; i++) R(x0 + (i * 37 + Math.sin(t * .04 + i) * 4) % w, y0 + (i * 23 + t * .5) % h, 1, 1, 'rgba(255,255,255,.9)');
  R(x0, y0 + h - 17, w, 17, 'rgba(0,0,0,.5)'); R(x0 + 4, y0 + h - 4, w - 8, 1.4, 'rgba(255,255,255,.35)'); R(x0 + 4, y0 + h - 4, ((t * .08) % (w - 8)), 1.4, '#e8322a');
  R(x0 + 5, y0 + h - 14.5, 9, 7, '#e8322a'); TRI(x0 + 8, y0 + h - 13, x0 + 8, y0 + h - 9, x0 + 11.6, y0 + h - 11, '#fff'); ctext('OUTDOOR BOYS', x0 + 18, y0 + h - 10.6, 7.5, '#fff', 'left', FONT);
  c.restore();
}

/* ---------------- Einhängen ---------------- */
/* ---------- Werkstatt, Halloween, Jurte: Licht und Details über den bestehenden Bildern ---------- */
function bgWerkstatt2() {
  bgWerkstatt();
  fr(0, 0, W, 238, lin(0, 60, 0, 238, ['rgba(40,24,10,.22)', 'rgba(40,24,10,0)']));
  // Lederschild
  c.save(); c.translate(446, 186); c.rotate(-.03);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.roundRect(-55, -13, 112, 29, 5); c.fill();
  c.fillStyle = lin(0, -14, 0, 14, ['#a8693a', '#7c4724']); c.beginPath(); c.roundRect(-56, -15, 112, 29, 5); c.fill();
  c.setLineDash([2.2, 1.6]); c.strokeStyle = '#e9cf9c'; c.lineWidth = .7; c.beginPath(); c.roundRect(-53, -12, 106, 23, 3.5); c.stroke(); c.setLineDash([]);
  ctext('WAMBO ARTS', 0, -1.5, 9.5, '#3c1f0e', 'center', FONT2); ctext('WAMBO ARTS', 0, -2.2, 9.5, '#f3dfb4', 'center', FONT2); ctext('HANDGEMACHT IN MÜNCHEN', 0, 7.4, 3.2, '#e9cf9c', 'center', FONT);
  for (const sx of [-49, 49]) { el(sx, -8, 1.3, 1.3, '#d9b76a'); el(sx, 7, 1.3, 1.3, '#d9b76a'); }
  c.restore();
  // Hängelampen über der Werkbank
  for (const x of [196, 344, 520]) { ln(x, 60, x, 139, .6, '#2a2018'); fp([[x - 9, 147], [x - 4, 139], [x + 4, 139], [x + 9, 147]], '#2f3a34'); el(x, 147.5, 8, 1.6, '#ffe9a8'); glow(x, 150, 78, 'rgba(255,200,110,.26)', 1.2); }
  fr(0, 238, W, 9, lin(0, 238, 0, 247, ['rgba(60,34,12,.3)', 'rgba(60,34,12,0)']));
  fr(0, 290, W, 14, lin(0, 290, 0, 304, ['rgba(0,0,0,0)', 'rgba(40,30,20,.16)']));
}
function bgHalloween2() {
  bgHalloween();
  fr(0, 0, W, 304, lin(0, 90, 0, 304, ['rgba(20,6,40,.28)', 'rgba(20,6,40,0)']));
  // Lichterkette
  const sag = x => 136 + Math.sin(x / 640 * Math.PI * 4) * 5 + Math.abs(Math.sin(x / 640 * Math.PI * 2)) * 4;
  c.strokeStyle = '#15101c'; c.lineWidth = .7; c.beginPath(); for (let x = 0; x <= W; x += 8) x ? c.lineTo(x, sag(x) - 4) : c.moveTo(x, sag(x) - 4); c.stroke();
  for (let i = 0; i < 27; i++) { const x = 10 + i * 24, y = sag(x), col = ['#ff9a2a', '#b45cff', '#7ee05a'][i % 3]; el(x, y - 1, 1.9, 2.6, col); glow(x, y, 15, ['rgba(255,150,40,.42)', 'rgba(170,90,255,.42)', 'rgba(120,230,90,.36)'][i % 3]); }
  // Spinnweben
  for (const [x0, d] of [[0, 1], [W, -1]]) { c.strokeStyle = 'rgba(230,225,245,.4)'; c.lineWidth = .5; for (let k = 0; k < 6; k++) { const a = k / 5 * 1.45; c.beginPath(); c.moveTo(x0, 118); c.lineTo(x0 + d * Math.cos(a) * 64, 118 + Math.sin(a) * 64); c.stroke(); } for (let r = 16; r <= 58; r += 14) { c.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 5 * 1.45, px = x0 + d * Math.cos(a) * r, py = 118 + Math.sin(a) * r; if (!k) c.moveTo(px, py); else { const a0 = (k - .5) / 5 * 1.45; c.quadraticCurveTo(x0 + d * Math.cos(a0) * r * .86, 118 + Math.sin(a0) * r * .86, px, py); } } c.stroke(); } }
  // Kerzenschein um die Kürbisse, Mondlicht auf dem Boden
  for (const x of [250, 300, 440, 600]) { glow(x, 236, 46, 'rgba(255,140,40,.3)'); glow(x, 248, 60, 'rgba(255,140,40,.14)', .3); }
  fp([[262, 246], [378, 246], [452, 304], [224, 304]], lin(0, 246, 0, 304, ['rgba(190,200,255,.16)', 'rgba(190,200,255,0)']));
  // Nebel
  for (let i = 0; i < 9; i++) el(rr(i * 5) * W, 284 + rr(i * 3) * 16, 70 + rr(i) * 60, 5 + rr(i + 2) * 4, 'rgba(200,180,240,.07)');
}
function bgJurte2() {
  bgJurte();
  fr(0, 100, W, 204, lin(0, 100, 0, 304, ['rgba(8,14,40,.26)', 'rgba(8,14,40,0)']));
  // Dunst über dem Maisfeld, warmes Licht aus der Jurte und vom Feuer
  for (let i = 0; i < 8; i++) el(330 + rr(i * 5) * 320, 196 + rr(i * 3) * 10, 60 + rr(i) * 50, 4 + rr(i + 2) * 3, 'rgba(210,225,255,.08)');
  glow(206, 206, 62, 'rgba(255,190,90,.34)'); fp([[193, 228], [221, 228], [262, 290], [150, 290]], lin(0, 228, 0, 290, ['rgba(255,200,110,.24)', 'rgba(255,200,110,0)']));
  glow(475, 236, 96, 'rgba(255,140,50,.26)'); glow(475, 250, 130, 'rgba(255,140,50,.16)', .32);
  [157.5, 159.8, 160.9, 159.8, 157.5, 155.9, 154.8, 156.4].forEach((y, i) => glow(128.5 + i * 22.2, y, 11, ['rgba(255,120,90,.4)', 'rgba(120,200,255,.4)', 'rgba(255,220,120,.4)', 'rgba(140,230,140,.4)'][i % 4]));
  // Grashalme im Vordergrund
  for (let i = 0; i < 120; i++) { const x = rr(i * 3) * W, y = 262 + rr(i * 7) * 42, h = 3 + rr(i) * 4; ln(x, y, x + (rr(i + 4) - .5) * 3, y - h, .5, rr(i + 9) > .5 ? 'rgba(120,180,90,.35)' : 'rgba(40,90,50,.4)'); }
}
Object.assign(ARN[1], { fn: bgWerkstatt2 });
Object.assign(ARN[5], { fn: bgHalloween2 });
Object.assign(ARN[9], { fn: bgJurte2 });
Object.assign(ARN[0], { fn: bgGehoelz2, anim: animGehoelz2, spec: [[250, 226], [320, 226], [392, 226], [96, 266, .5]] });
Object.assign(ARN[2], { fn: bgVeste2, anim: t => { drift(t, 30, 3, .7); animVeste2(t); }, spec: [[66, 272, .45], [226, 272, .45], [386, 272, .45], [586, 272, .45]] });
Object.assign(ARN[3], { fn: bgPullman2, anim: t => { drift(t, 24, 2, .8); animPullman(t); animPullman2(t); }, spec: [[160, 195, .45], [204, 195, .45], [452, 237], [600, 237]] });
{ const a0 = ARN[4].anim; Object.assign(ARN[4], { fn: bgKap2, anim: t => { drift(t, 22, 2, .7); animKap2(t); const cx = 320 + Math.sin(t * .01) * 200, s = (t >> 3) % 2; EO(cx, 262, 4, 2.5, '#e8503a', .5); R(cx - 6 - s, 261, 2, 1, '#e8503a'); R(cx + 4 + s, 261, 2, 1, '#e8503a'); R(cx - 2, 258, 1, 1.5, '#1a1a1f'); R(cx + 1.5, 258, 1, 1.5, '#1a1a1f'); }, spec: [[104, 238], [324, 238], [544, 238]] }); }
{ const a0 = ARN[6].anim; Object.assign(ARN[6], { fn: bgBett2, anim: t => { a0(t); animBett2(t); }, spec: [[118, 190], [176, 190], [456, 190], [516, 190]] }); }
Object.assign(ARN[7], { fn: bgDante2, anim: animDante2, spec: [[318, 190, .45], [398, 190, .45], [538, 190, .45]] });
Object.assign(ARN[8], { fn: bgKarnak2, anim: animKarnak2, spec: [[110, 302, .45], [214, 302, .45], [424, 302, .45], [524, 302, .45]] });

/* Hintergründe erst bei Bedarf und in Bildschirm-Auflösung malen (spart Speicher) */
const BGC = {}; let BGO = [], BGS = 0;
function buildBG() {
  for (const k in BGC) { BGC[k].width = 0; delete BGC[k]; } BGO = []; BGS = SS; BG = {};
  for (let i = 0; i < ARN.length; i++) Object.defineProperty(BG, i, { enumerable: true, get() {
    if (BGS !== SS) { for (const k in BGC) { BGC[k].width = 0; delete BGC[k]; } BGO = []; BGS = SS; }
    if (BGC[i]) return BGC[i]; const [cv, x] = mkCv(W, H, SS), hi0 = HI; HI = 1; try { withCtx(x, ARN[i].fn); } finally { HI = hi0; }
    BGC[i] = cv; BGO.push(i); if (BGO.length > 4) { const o = BGO.shift(); if (BGC[o]) { BGC[o].width = 0; delete BGC[o]; } } return cv; } });
}
