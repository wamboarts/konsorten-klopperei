'use strict';
/* ==========================================================
   Arenen (Hintergründe werden einmal vorgezeichnet, kleine Animationen live)
   ========================================================== */
function bands(cols, y0, h) { const n = cols.length, bh = h / n; cols.forEach((col, i) => R(0, y0 + i * bh, W, bh + .5, col)); }
function cloud(x, y, s, col, sh) { E(x, y, 18 * s, 6 * s, sh || col); E(x - 8 * s, y - 4 * s, 9 * s, 6 * s, col); E(x + 6 * s, y - 6 * s, 10 * s, 7 * s, col); E(x, y - 1 * s, 17 * s, 5 * s, col); }
function planks(y0, a, b, l) { R(0, y0, W, H - y0, a); R(0, y0, W, 2, l); for (let y = y0 + 11; y < H; y += 12) { R(0, y, W, .5, b); for (let x = ((y * 7) % 70); x < W; x += 96) R(x, y - 11, .5, 11, b); } for (let i = 0; i < 40; i++) R((i * 151) % W, y0 + 4 + (i * 37) % (H - y0 - 6), 6, .5, l); }
function pine(x, y, h, col, col2) { for (let i = 0; i < 4; i++) { const w = h * (.42 - i * .08), yy = y - i * h * .22; TRI(x - w, yy, x + w, yy, x, yy - h * .38, i % 2 ? col2 : col); } R(x - 1, y, 2, h * .12, '#3a2a1a'); }
function windowFrame(x, y, w, h, frame, sky) { R(x - 3, y - 3, w + 6, h + 6, frame); R(x, y, w, h, sky); R(x + w / 2 - 1, y, 2, h, frame); R(x, y + h / 2 - 1, w, 2, frame); }

/* ---- 1: gehölz (Bar) ---- */
function bgGehoelz() {
  bands(['#13241b', '#16291f', '#1a2f23', '#1d3426'], 0, 210);
  for (let i = 0; i < 18; i++) { const x = 4 + i * 37 + (i % 3) * 5, w = 6 + (i % 3) * 3; R(x, 0, w, 210, '#0f1d15'); R(x + w - 1, 0, 1, 210, '#1b3226'); if (i % 2) L(x + w, 50 + i * 5, x + w + 16, 30 + i * 5, 2.5, '#0f1d15'); }
  for (let i = 0; i < 70; i++) { const x = (i * 97 + 13) % W, y = 2 + (i * 53) % 120; E(x, y, 12 + (i % 4) * 4, 6 + (i % 3) * 3, i % 3 === 0 ? '#2d5238' : i % 3 === 1 ? '#25462f' : '#1f3c29'); }
  for (let i = 0; i < 40; i++) { const x = (i * 131 + 40) % W, y = 8 + (i * 37) % 100; E(x, y, 5 + (i % 3) * 2, 2.5 + (i % 2), '#3d6b48'); }
  // Moos-Wand mit Schild
  R(170, 58, 300, 92, '#3a2616'); R(173, 61, 294, 86, '#2b4a2e');
  for (let i = 0; i < 90; i++) E(176 + (i * 53) % 288, 64 + (i * 29) % 80, 4 + (i % 3) * 1.5, 3, ['#3d6b40', '#4a7d4a', '#335c38', '#5a8a4c'][i % 4]);
  R(204, 82, 232, 46, 'rgba(10,20,12,.75)'); box(204, 82, 232, 46, '#c9a36a');
  ctext('gehölz', 320, 103, 30, '#ffe7b0', 'center', FONT2, 'rgba(255,180,80,.55)', 6); ctext('gehölz', 320, 103, 30, '#fff6dc', 'center', FONT2);
  ctext('BAR · MÜNCHEN', 320, 121, 6, '#c9a36a', 'center', FONT);
  // Barregal rechts & links
  for (const sx of [24, 486]) {
    R(sx, 148, 130, 6, '#7a5232'); R(sx, 154, 130, 2, '#2a1a0c'); R(sx, 186, 130, 6, '#7a5232'); R(sx, 192, 130, 2, '#2a1a0c');
    const bc = ['#3f7a4b', '#b8862a', '#7a2e2e', '#c9c9d2', '#2e5a7a', '#8a5a9a', '#d0a03a', '#3a6a5a', '#e0d0b0'];
    for (let s = 0; s < 2; s++) { const by = s ? 186 : 148; for (let i = 0; i < 11; i++) { const x = sx + 5 + i * 11.5, h = 16 + ((i * 7 + s * 3) % 9), col = bc[(i + s * 3 + sx) % 9]; R(x, by - h, 8, h, OUT); R(x + 1, by - h + 1, 6, h - 1, col); R(x + 2, by - h - 6, 4, 6, OUT); R(x + 2.5, by - h - 5.5, 3, 5.5, col); R(x + 1, by - h + 8, 6, 5, '#efe6cf'); R(x + 1.5, by - h + 2, 1, h - 4, 'rgba(255,255,255,.35)'); } }
  }
  // Holzverkleidung
  R(0, 208, W, 96, '#4b301d'); R(0, 208, W, 4, '#7a5232'); R(0, 212, W, 2, '#32200f');
  for (let x = 0; x < W; x += 32) { R(x, 214, 1.5, 90, '#3a2414'); R(x + 3, 214, .5, 90, '#5a3a22'); }
  // Tresen mit Baumscheiben-Front
  R(300, 226, 340, 10, '#a06a3a'); R(300, 226, 340, 2, '#c99058'); R(300, 236, 340, 3, '#2a1a0c'); R(306, 239, 334, 65, '#5e3c22');
  for (let i = 0; i < 9; i++) { const x = 326 + i * 36, y = 266 + (i % 2) * 14; EO(x, y, 13, 13, '#c69a62'); for (let r = 11; r > 2; r -= 3) E(x, y, r, r, r % 2 ? '#b08450' : '#d0a670'); E(x, y, 1.5, 1.5, '#8a5a30'); }
  for (let i = 0; i < 5; i++) { const x = 330 + i * 64; R(x - 1, 250, 22, 7, OUT); R(x, 251, 20, 5, '#2f2f39'); R(x + 8, 256, 4, 44, '#20202a'); R(x + 2, 300, 16, 3, '#20202a'); R(x + 3, 284, 14, 2, '#20202a'); }
  // Cocktails
  for (const [x, col] of [[352, '#e06a8a'], [430, '#f2b03a'], [520, '#7ad0e8'], [590, '#a0d860']]) { R(x - 5, 214, 10, 12, OUT); R(x - 4, 215, 8, 11, '#dcecf2'); R(x - 4, 219, 8, 7, col); L(x + 2, 214, x + 5, 206, 1, '#3f7a4b'); E(x + 5, 205, 2, 1.5, '#4a9a5a'); }
  // Pflanzen
  for (const [x, h] of [[40, 52], [150, 40], [268, 46]]) { R(x - 12, 304 - 34, 24, 34, OUT); R(x - 11, 304 - 33, 22, 33, '#8a5334'); R(x - 11, 304 - 33, 22, 3, '#a86a44'); for (let i = 0; i < 9; i++) { L(x, 270, x - 18 + i * 4.5, 270 - h + (i % 3) * 8, 1.5, '#2f6a3f'); E(x - 18 + i * 4.5, 268 - h + (i % 3) * 8, 5, 2.5, i % 2 ? '#3f8a50' : '#34753f'); } }
  // Hängelampen
  for (let i = 0; i < 5; i++) { const x = 64 + i * 128; R(x, 0, .5, 44, '#0c0c10'); EO(x, 48, 10, 5, '#c98f34'); R(x - 10, 48, 21, 6, '#c98f34'); R(x - 11, 54, 23, 1.5, '#2a1a0c'); }
  planks(GY, '#3c2616', '#2c1a0d', '#6a452a');
}
function animGehoelz(t) {
  for (let i = 0; i < 5; i++) { const x = 64 + i * 128, fl = .06 + Math.sin(t * .07 + i) * .015; E(x, 92, 46, 30, `rgba(255,214,120,${fl})`); E(x, 58, 6, 3, '#fff2b0'); }
  const g = .35 + Math.sin(t * .05) * .08; c.globalAlpha = g; E(320, 103, 110, 18, 'rgba(255,200,110,.25)'); c.globalAlpha = 1;
}

/* ---- 2: Wambo Arts Werkstatt ---- */
function bgWerkstatt() {
  R(0, 0, W, H, '#ddd7cb'); R(0, 0, W, 30, '#cbc4b6'); R(0, 30, W, 2, '#b6ae9f');
  for (let i = 0; i < 3; i++) { const x = 120 + i * 200; R(x - 30, 0, 60, 5, '#f6f4ee'); R(x - 30, 5, 60, 2, '#a9a294'); }
  // Fenster mit Münchner Silhouette
  windowFrame(26, 46, 120, 96, '#8a6a4a', '#9fcbe8');
  for (const [x, w, h] of [[34, 16, 26], [52, 10, 18], [100, 12, 22], [118, 20, 30]]) R(x, 142 - h, w, h, '#7a8ea4');
  R(64, 82, 10, 60, '#6a7e94'); R(80, 82, 10, 60, '#6a7e94'); E(69, 82, 5, 7, '#4a8a6a'); E(85, 82, 5, 7, '#4a8a6a'); R(68.5, 72, 1, 4, '#4a8a6a'); R(84.5, 72, 1, 4, '#4a8a6a');
  cloud(60, 62, .7, '#fff', '#e8f2fa'); cloud(118, 56, .5, '#fff', '#e8f2fa');
  // Schild
  R(170, 40, 196, 30, OUT); R(172, 42, 192, 26, '#2a1d14'); box(175, 45, 186, 20, '#c9a36a');
  ctext('WAMBO ARTS', 268, 56, 11, '#f2dcae', 'center', FONT); ctext('LEDERWERKSTATT', 268, 66, 4, '#c9a36a', 'center', FONT);
  // Lochwand
  R(170, 80, 196, 140, '#a9a294'); R(172, 82, 192, 136, '#f3f0ea'); for (let y = 88; y < 216; y += 8) for (let x = 178; x < 362; x += 8) R(x, y, 1, 1, '#bdb7aa');
  R(184, 94, 20, 8, OUT); R(185, 95, 18, 6, '#5b5b66'); R(191, 101, 5, 44, OUT); R(192, 101, 3, 43, '#9a6638');
  R(212, 90, 7, 110, OUT); R(213, 91, 5, 108, '#d2aa2e'); for (let y = 95; y < 197; y += 5) R(213, y, y % 10 ? 2 : 3.5, .5, '#5a4a10');
  R(228, 92, 26, 18, OUT); R(229, 93, 24, 16, '#d2a56e'); R(229, 93, 24, 3, '#e6bf8c'); R(237, 109, 8, 40, OUT); R(238, 109, 6, 39, '#a8763f');
  for (let i = 0; i < 5; i++) { const x = 266 + i * 11; R(x, 90, 2.5, 28, '#33333b'); R(x - 2, 116, 6.5, 16, OUT); R(x - 1, 117, 4.5, 14, ['#c94f4f', '#3f8fd0', '#d98a2b', '#3f7a4b', '#8a5a9a'][i]); }
  L(332, 92, 342, 128, 2.5, '#44444e'); L(346, 92, 336, 128, 2.5, '#44444e'); EO(332, 133, 4, 5, '#c94f4f'); EO(346, 133, 4, 5, '#c94f4f'); E(332, 133, 2, 3, '#f3f0ea'); E(346, 133, 2, 3, '#f3f0ea');
  for (let i = 0; i < 4; i++) { EO(190 + i * 24, 170, 7, 7, ['#e06a8a', '#3f8fd0', '#e8b923', '#3f7a4b'][i]); E(190 + i * 24, 170, 2.5, 2.5, '#f3f0ea'); }
  R(286, 154, 60, 46, OUT); R(287, 155, 58, 44, '#2f7a5a'); for (let x = 292; x < 344; x += 8) R(x, 155, .5, 44, '#3f9a74'); for (let y = 160; y < 198; y += 8) R(287, y, 58, .5, '#3f9a74');
  // Lederhäute hängend
  for (const [x, col, cd] of [[392, '#8a4f2a', '#6a3a1c'], [432, '#3d2a1c', '#2a1a10'], [472, '#a8763f', '#8a5a2a']]) { R(x - 2, 44, 36, 3, '#6a6a74'); R(x, 47, 32, 92, OUT); R(x + 1, 48, 30, 90, col); for (let i = 0; i < 6; i++) R(x + 3 + i * 5, 48, .5, 90, cd); TRI(x + 1, 138, x + 31, 138, x + 16, 150, col); }
  // Regal mit Journals
  R(512, 60, 112, 160, '#a9a294'); R(514, 62, 108, 156, '#f8f6f1'); R(514, 112, 108, 3, '#cfc9bc'); R(514, 164, 108, 3, '#cfc9bc');
  const jc = ['#7b4a2a', '#3d2a1c', '#a8763f', '#5a2e22', '#8a5530', '#2e3d2a'];
  for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) { const x = 520 + i * 17, y = 64 + s * 52, h = 40 - (i % 2) * 4; R(x, y + 47 - h, 14, h, OUT); R(x + 1, y + 48 - h, 12, h - 1, jc[(i + s) % 6]); R(x + 1, y + 52 - h, 12, 1, '#d9c08a'); R(x + 5, y + 58 - h, 4, 3, '#d9c08a'); }
  // Werkbank
  R(0, 240, W, 5, '#d9aa72'); R(0, 245, W, 10, '#b98a55'); R(0, 255, W, 3, '#6f4e2c'); R(0, 258, W, 46, '#8f6a40'); for (let x = 22; x < W; x += 124) R(x, 258, 10, 46, '#6f4e2c');
  R(210, 234, 150, 6, OUT); R(211, 235, 148, 4, '#2f7a5a'); R(240, 230, 60, 5, '#8a4f2a'); R(240, 230, 60, 1, '#a86a44');
  R(120, 228, 44, 12, OUT); R(121, 229, 42, 10, '#8a5530'); R(121, 233, 42, 2, '#d9b77a');
  R(430, 222, 6, 18, '#33333b'); EO(433, 218, 6, 5, '#c9c9d2');
  R(560, 226, 30, 14, OUT); R(561, 227, 28, 13, '#c9a878'); ctext('W', 575, 233, 6, '#6a4a2a', 'center', FONT);
  R(0, GY, W, H - GY, '#8d8881'); R(0, GY, W, 3, '#6f6a64'); for (let x = 0; x < W; x += 64) R(x, GY + 3, .5, H - GY, '#7a756e'); R(0, GY + 28, W, .5, '#7a756e');
}
function animWerkstatt(t) { for (let i = 0; i < 14; i++) { const x = (i * 47 + t * .2 * (1 + i % 3)) % W, y = 40 + ((i * 31 + Math.sin(t * .02 + i) * 20) % 180); R(x, y, .5, .5, 'rgba(255,255,240,.6)'); } }

/* ---- 3: Veste Oberhaus, Passau ---- */
function bgVeste() {
  bands(['#6fb0e2', '#7fbdea', '#90c7ee', '#a3d3f2', '#b9def5', '#cfe9f8'], 0, 230);
  for (const [x, y, s] of [[90, 46, 1.1], [190, 70, .8], [430, 38, 1.3], [540, 64, .9], [300, 92, .7]]) cloud(x, y, s, '#fff', '#e6f3fb');
  E(120, 236, 220, 60, '#9cc7a0'); E(540, 240, 240, 62, '#8fbf95');
  // Burgberg links
  E(170, 250, 210, 104, '#5f9a52'); E(170, 254, 200, 96, '#6aa35a');
  for (let i = 0; i < 46; i++) { const x = 20 + (i * 71) % 300, y = 180 + (i * 41) % 60; E(x, y, 7 + (i % 3) * 2, 5 + (i % 2) * 2, i % 2 ? '#4f8a47' : '#5b9650'); }
  // Veste
  R(70, 120, 200, 34, OUT); R(71, 121, 198, 33, '#f0e8d6'); R(71, 142, 198, 12, '#e0d6c0'); R(66, 110, 210, 12, OUT); R(67, 111, 208, 10, '#b84a3b'); R(67, 111, 208, 3, '#cf6252');
  for (let i = 0; i < 13; i++) R(80 + i * 14, 129, 5, 8, '#5a4a3a');
  R(156, 74, 40, 80, OUT); R(157, 75, 38, 79, '#f0e8d6'); R(182, 75, 13, 79, '#e0d6c0'); R(150, 66, 52, 10, OUT); R(151, 67, 50, 8, '#b84a3b'); R(160, 56, 32, 10, OUT); R(161, 57, 30, 9, '#b84a3b'); R(170, 46, 12, 10, OUT); R(171, 47, 10, 9, '#b84a3b');
  R(175, 28, 1.5, 18, '#3a3a44'); R(176.5, 28, 14, 9, '#fff'); R(176.5, 28, 14, 4.5, '#3f8fd0'); R(170, 92, 8, 12, '#5a4a3a'); R(170, 114, 8, 12, '#5a4a3a');
  R(40, 126, 30, 28, OUT); R(41, 127, 28, 27, '#e8dfca'); R(36, 116, 38, 11, OUT); R(37, 117, 36, 9, '#b84a3b');
  // Dom St. Stephan rechts (grüne Zwiebeltürme)
  R(430, 150, 140, 90, OUT); R(431, 151, 138, 89, '#efe6d4'); R(431, 220, 138, 20, '#e0d6c0');
  for (const tx of [446, 554]) { R(tx - 13, 92, 26, 60, OUT); R(tx - 12, 93, 24, 59, '#f4ecdc'); R(tx - 4, 110, 8, 14, '#5a6a7a'); E(tx, 86, 12, 9, OUT); E(tx, 86, 11, 8, '#4f9a7a'); E(tx + 3, 83, 4, 3, '#7fc4a4'); R(tx - 1, 66, 2, 12, '#4f9a7a'); E(tx, 76, 4, 5, '#4f9a7a'); }
  E(500, 150, 26, 22, OUT); E(500, 150, 25, 21, '#4f9a7a'); E(506, 142, 8, 6, '#7fc4a4'); R(499, 118, 2, 12, '#4f9a7a'); E(500, 126, 4, 5, '#4f9a7a');
  for (let i = 0; i < 6; i++) { R(442 + i * 22, 175, 9, 22, '#5a6a7a'); E(446.5 + i * 22, 175, 4.5, 4, '#5a6a7a'); }
  // Häuserzeile
  const hc = ['#f2d7a0', '#e8b0a0', '#b8d4e8', '#f0e8d6', '#d8c4e0', '#c8e0b8', '#f5c8b0'];
  for (let i = 0; i < 22; i++) { const x = i * 30 - 4, h = 22 + (i * 7) % 14; R(x, 262 - h, 28, h, OUT); R(x + 1, 263 - h, 26, h - 1, hc[i % 7]); R(x - 1, 256 - h, 30, 7, OUT); R(x, 257 - h, 28, 5, i % 3 ? '#b84a3b' : '#8a5a4a'); for (let k = 0; k < 3; k++) R(x + 4 + k * 8, 268 - h, 4, 5, '#5a6a7a'); }
  // Donau
  R(0, 262, W, 22, '#4f98c4'); for (let i = 0; i < 46; i++) R((i * 53) % W, 264 + (i * 7) % 18, 10 + (i % 3) * 6, .5, i % 2 ? '#7fbde0' : '#3f85b0');
  R(0, 280, W, 24, '#a39d93'); for (let x = 0; x < W; x += 40) { R(x, 272, 26, 12, OUT); R(x + 1, 273, 24, 11, '#b3ada3'); R(x + 1, 273, 24, 2, '#c9c3b9'); }
  for (let y = 286; y < 304; y += 8) for (let x = (y % 16 ? 0 : 14); x < W; x += 28) box(x, y, 28, 8, '#8d877d');
  R(286, 214, 68, 22, OUT); R(287, 215, 66, 20, '#2a3a5a'); ctext('PASSAU', 320, 225.5, 8, '#fff', 'center', FONT);
  R(0, GY, W, H - GY, '#857f76'); R(0, GY, W, 3, '#6a655d'); for (let y = GY + 3; y < H; y += 13) for (let x = (y % 2 ? 0 : 20); x < W; x += 40) box(x, y, 40, 13, '#75706a');
}
function animVeste(t) {
  const bx = (t * .25) % (W + 80) - 40; R(bx - 14, 266, 28, 5, OUT); R(bx - 13, 266.5, 26, 4, '#f4f0e6'); R(bx - 6, 261, 12, 5.5, '#c94f4f'); R(bx - 5, 262, 3, 2, '#bfe0ff'); R(bx + 1, 262, 3, 2, '#bfe0ff');
  for (let i = 0; i < 3; i++) { const x = (t * .6 + i * 90) % (W + 40) - 20, y = 60 + i * 12 + Math.sin(t * .05 + i) * 4, s = ((t >> 3) + i) % 2; L(x - 3, y - s, x, y, .8, '#3a3a44'); L(x, y, x + 3, y - s, .8, '#3a3a44'); }
}

/* ---- 4: Pullman City ---- */
function bgPullman() {
  bands(['#4a9ad6', '#5aa8de', '#70b6e4', '#88c4ea', '#a4d2ee', '#c4e2f2'], 0, 200);
  for (const [x, y, s] of [[110, 40, 1], [380, 30, 1.2], [560, 56, .8]]) cloud(x, y, s, '#fff', '#e6f3fb');
  E(160, 214, 240, 70, '#2f5a3a'); E(520, 210, 220, 74, '#285036');
  for (let i = 0; i < 40; i++) pine((i * 37) % W, 200 + (i % 3) * 4, 30 + (i % 4) * 6, i % 2 ? '#1f4a2c' : '#245432', '#2c6038');
  R(0, 196, W, 108, '#d8b07a'); for (let i = 0; i < 80; i++) R((i * 61) % W, 200 + (i * 13) % 100, 3, .5, '#c49a62');
  // Häuser
  const fac = (x, w, h, col, name, tc) => {
    R(x, 230 - h, w, h, OUT); R(x + 1, 231 - h, w - 2, h - 1, col); for (let i = 0; i < w / 6; i++) R(x + 2 + i * 6, 232 - h, .5, h - 2, 'rgba(0,0,0,.18)');
    R(x - 4, 236 - h, w + 8, 16, OUT); R(x - 3, 237 - h, w + 6, 14, '#5a3a1c'); ctext(name, x + w / 2, 244.5 - h, 7, tc || '#f2dcae', 'center', WEST);
    R(x + w / 2 - 9, 202, 18, 28, '#2a1a0c'); R(x + w / 2 - 8, 203, 7, 16, '#6a4a2a'); R(x + w / 2 + 1, 203, 7, 16, '#6a4a2a');
    R(x + 6, 260 - h, 14, 14, '#2a3a4a'); R(x + w - 20, 260 - h, 14, 14, '#2a3a4a'); R(x - 2, 196, w + 4, 4, '#7a5232');
    for (let i = 0; i < w / 14; i++) R(x + 2 + i * 14, 200, 2, 30, '#7a5232');
  };
  fac(16, 104, 110, '#a8662e', 'SALOON'); fac(140, 84, 92, '#8a7a5a', 'SHERIFF'); fac(420, 92, 100, '#9a4a2a', 'GENERAL STORE', '#f2dcae'); fac(530, 96, 116, '#7a5a3a', 'HOTEL');
  // Eingangsbogen
  R(236, 110, 10, 120, OUT); R(237, 111, 8, 119, '#7a5232'); R(394, 110, 10, 120, OUT); R(395, 111, 8, 119, '#7a5232');
  R(226, 92, 188, 32, OUT); R(228, 94, 184, 28, '#6a4524'); for (let i = 0; i < 6; i++) R(228, 98 + i * 4, 184, .5, '#5a3a1c'); box(231, 97, 178, 22, '#c9a36a');
  ctext('PULLMAN CITY', 320, 108.5, 15, '#f7e3b5', 'center', WEST, '#3a2410', 3);
  R(318, 80, 4, 14, '#5a3a1c'); TRI(322, 80, 340, 85, 322, 90, '#c94f4f');
  // Heuballen & Wagenrad
  for (const x of [276, 300]) { R(x, 212, 26, 18, OUT); R(x + 1, 213, 24, 17, '#e8c060'); for (let i = 0; i < 4; i++) R(x + 1, 216 + i * 4, 24, .5, '#c49a3a'); R(x + 1, 220, 24, 1, '#8a5a2a'); }
  EO(360, 214, 15, 15, '#5a3a1c'); E(360, 214, 12, 12, '#d8b07a'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; L(360, 214, 360 + Math.cos(a) * 12, 214 + Math.sin(a) * 12, 1.5, '#5a3a1c'); } E(360, 214, 3, 3, '#5a3a1c');
  R(0, GY, W, H - GY, '#c8a06a'); R(0, GY, W, 2, '#a88050'); for (let i = 0; i < 70; i++) R((i * 47) % W, GY + 4 + (i * 17) % 50, 4, .5, '#b08a58');
}
function animPullman(t) { const x = (t * 1.6) % (W + 60) - 30, y = GY - 8 - Math.abs(Math.sin(t * .12)) * 10; c.save(); c.translate(q(x), q(y)); E(0, 0, 8, 8, 'rgba(140,100,50,.9)'); for (let i = 0; i < 6; i++) { const a = i + t * .2; L(0, 0, Math.cos(a) * 9, Math.sin(a) * 9, .5, '#6a4a22'); } c.restore(); }

/* ---- 5: Kapverden (Club am Strand) ---- */
function bgKap() {
  bands(['#3fa9e8', '#4fb4ec', '#62c0f0', '#7accf4', '#94d8f6', '#b4e4f8'], 0, 180);
  EO(540, 46, 18, 18, '#fff3b0', 0); E(540, 46, 26, 26, 'rgba(255,240,170,.25)'); cloud(130, 50, 1, '#fff', '#e8f4fb'); cloud(330, 34, .7, '#fff', '#e8f4fb');
  R(0, 160, W, 40, '#21b3c8'); R(0, 160, W, 4, '#1a98b0'); for (let i = 0; i < 50; i++) R((i * 71) % W, 166 + (i * 11) % 30, 12 + (i % 3) * 6, .5, i % 2 ? '#6fdcea' : '#3fc2d6');
  R(0, 196, W, 108, '#f4e2b8'); R(0, 196, W, 6, '#e8d4a6');
  // weiße Club-Häuser
  for (const [x, w, h] of [[20, 90, 46], [118, 60, 36], [470, 70, 40], [548, 84, 50]]) { R(x, 196 - h, w, h, OUT); R(x + 1, 197 - h, w - 2, h - 1, '#fbfbf6'); R(x + 1, 197 - h, w - 2, 4, '#eaeae2'); for (let i = 0; i < w / 20; i++) R(x + 8 + i * 20, 206 - h, 8, 10, '#3fa9c8'); R(x + w / 2 - 6, 180, 12, 16, '#c87a3a'); }
  // Palmen
  const palm = (x, y, h, lean) => { for (let i = 0; i < 10; i++) { const t2 = i / 10; R(x + lean * t2 * t2 * 30 - 2.5, y - h * t2, 5, h / 10 + 1, i % 2 ? '#9a6a3a' : '#7a5228'); } const tx = x + lean * 30, ty = y - h; for (let k = 0; k < 7; k++) { const a = -Math.PI + k * Math.PI / 6 + .2; L(tx, ty, tx + Math.cos(a) * 26, ty + Math.sin(a) * 12 + 10, 3, '#2f8a3a'); L(tx + Math.cos(a) * 14, ty + Math.sin(a) * 6 + 4, tx + Math.cos(a) * 26, ty + Math.sin(a) * 12 + 10, 2, '#3fa84a'); } EO(tx - 3, ty + 3, 3, 3, '#6a4a22'); EO(tx + 3, ty + 4, 3, 3, '#6a4a22'); };
  palm(210, 230, 110, .6); palm(420, 232, 96, -.5); palm(612, 236, 120, -.3);
  // Schirme & Liegen
  for (const x of [80, 300, 520]) { R(x - .5, 200, 1.5, 44, '#8a6a3a'); TRI(x - 30, 206, x + 30, 206, x, 190, '#e8c878'); for (let i = 0; i < 6; i++) L(x, 190, x - 30 + i * 12, 206, .5, '#c8a04a'); R(x + 8, 238, 36, 4, OUT); R(x + 9, 238.5, 34, 3, '#fbfbf6'); R(x + 9, 233, 10, 5, '#3fa9c8'); }
  R(256, 124, 128, 30, OUT); R(258, 126, 124, 26, '#1a6a8a'); box(261, 129, 118, 20, '#f4e2b8'); ctext('CABO VERDE', 320, 139, 10, '#fff', 'center', FONT); ctext('ILHA DO SAL', 320, 147, 4, '#f4e2b8', 'center', FONT);
  R(318, 154, 4, 40, '#8a6a3a');
  R(0, GY, W, H - GY, '#f0dcae'); R(0, GY, W, 2, '#e0c890'); for (let i = 0; i < 70; i++) R((i * 47) % W, GY + 4 + (i * 17) % 50, 1, 1, '#d8bf88'); E(100, GY + 30, 8, 3, '#e8d4a6'); E(500, GY + 20, 6, 2, '#e8d4a6');
}
function animKap(t) {
  for (let i = 0; i < 8; i++) { const x = ((i * 90 + t * .4) % (W + 40)) - 20; R(x, 194 + Math.sin(t * .05 + i) * 1.5, 18, 1.5, '#fff'); }
  const kx = (t * .5) % (W + 100) - 50, ky = 170 + Math.sin(t * .04) * 3; R(kx - 4, ky, 8, 1.5, '#333'); L(kx, ky, kx + 26, ky - 40, .5, '#555'); TRI(kx + 14, ky - 44, kx + 38, ky - 44, kx + 26, ky - 34, '#ff5a7a');
}

/* ---- 6: Halloween-Wohnzimmer ---- */
function bgHalloween() {
  R(0, 0, W, H, '#2a1a3a'); for (let x = 0; x < W; x += 40) R(x, 0, 20, 250, '#2e1d40');
  windowFrame(250, 92, 140, 100, '#1a0f24', '#16204a'); EO(350, 122, 14, 14, '#fff3c0', 0); E(345, 118, 4, 3, '#efe0a0'); E(355, 127, 3, 2, '#efe0a0');
  for (let i = 0; i < 30; i++) R(256 + (i * 37) % 130, 98 + (i * 23) % 90, .5, .5, '#fff');
  for (const [x, y] of [[280, 118], [310, 146], [372, 160]]) { L(x - 6, y - 2, x, y, 1.5, '#0a0610'); L(x, y, x + 6, y - 2, 1.5, '#0a0610'); E(x, y, 1.5, 1.5, '#0a0610'); }
  // Lichterkette
  for (let i = 0; i < 26; i++) { const x = i * 26, y = 60 + Math.sin(i * .7) * 6; L(x, y, x + 26, 60 + Math.sin((i + 1) * .7) * 6, .5, '#111'); EO(x + 13, y + 4, 2, 2.5, i % 2 ? '#ff8a2a' : '#a860e0', .5); }
  // Banner
  for (let i = 0; i < 15; i++) { const x = 70 + i * 34; TRI(x, 70, x + 26, 70, x + 13, 88, i % 2 ? '#ff8a2a' : '#1a1a1a'); }
  R(236, 72, 168, 14, '#2a1a3a'); ctext('HAPPY HALLOWEEN', 320, 79, 8, '#ffb04a', 'center', FONT, '#1a0f24', 3);
  // Sofa
  R(40, 196, 170, 50, OUT); R(42, 198, 166, 24, '#5a3a6a'); R(42, 222, 166, 22, '#4a2e5a'); R(36, 206, 16, 40, '#4a2e5a'); R(198, 206, 16, 40, '#4a2e5a'); R(36, 206, 16, 2, '#6a4a7a'); R(198, 206, 16, 2, '#6a4a7a');
  R(70, 204, 30, 18, '#ff8a2a'); R(70, 204, 30, 2, '#ffa85a'); R(140, 202, 26, 20, '#1a1a1a'); R(146, 208, 4, 4, '#ff8a2a'); R(156, 208, 4, 4, '#ff8a2a');
  // Kostüme an der Garderobe (Katze & Vogelscheuche)
  R(470, 120, 140, 4, '#6a4a2a'); R(490, 124, 3, 10, '#6a4a2a'); R(580, 124, 3, 10, '#6a4a2a');
  R(478, 134, 28, 50, OUT); R(479, 135, 26, 49, '#1a1a1f'); TRI(480, 136, 485, 126, 490, 136, '#1a1a1f'); TRI(494, 136, 499, 126, 504, 136, '#1a1a1f'); R(484, 142, 6, 3, '#e8c25a'); R(494, 142, 6, 3, '#e8c25a');
  R(566, 134, 32, 50, OUT); R(567, 135, 30, 49, '#b08a4a'); for (let i = 0; i < 5; i++) R(569 + i * 6, 178, 2, 10, '#e8c060'); TRI(560, 136, 604, 136, 582, 118, '#6a4a2a'); R(572, 150, 20, 2, '#6a3a1a');
  // Kürbisse
  for (const [x, s] of [[250, 1], [300, .8], [600, 1.1], [440, .9]]) { const y = 246; EO(x, y - 9 * s, 12 * s, 9 * s, '#e87a1a'); E(x - 5 * s, y - 9 * s, 3 * s, 8 * s, '#d0660f'); E(x + 5 * s, y - 9 * s, 3 * s, 8 * s, '#d0660f'); R(x - 1, y - 20 * s, 2, 4 * s, '#3a6a2a'); TRI(x - 6 * s, y - 12 * s, x - 2 * s, y - 12 * s, x - 4 * s, y - 15 * s, '#2a1a0a'); TRI(x + 2 * s, y - 12 * s, x + 6 * s, y - 12 * s, x + 4 * s, y - 15 * s, '#2a1a0a'); R(x - 5 * s, y - 7 * s, 10 * s, 2 * s, '#2a1a0a'); }
  // Spinnweben
  for (const [x, y, sx] of [[0, 0, 1], [W, 0, -1]]) { for (let i = 0; i < 5; i++) L(x, y, x + sx * (60 - i * 12), y + i * 14, .5, '#c8c0d8'); for (let r = 14; r < 60; r += 14) L(x + sx * r, y, x, y + r, .5, '#c8c0d8'); }
  R(0, 246, W, 58, '#3a2a4a'); R(0, 246, W, 3, '#4a3a5a');
  planks(GY, '#3a2418', '#2a180e', '#5a3a28');
}
function animHalloween(t) { for (const [x, s] of [[250, 1], [300, .8], [600, 1.1], [440, .9]]) { const a = .5 + Math.sin(t * .2 + x) * .25; c.globalAlpha = a; TRI(x - 6 * s, 246 - 12 * s, x - 2 * s, 246 - 12 * s, x - 4 * s, 246 - 15 * s, '#ffe070'); TRI(x + 2 * s, 246 - 12 * s, x + 6 * s, 246 - 12 * s, x + 4 * s, 246 - 15 * s, '#ffe070'); R(x - 5 * s, 246 - 7 * s, 10 * s, 2 * s, '#ffe070'); c.globalAlpha = 1; }
  const bx = (t * .9) % (W + 60) - 30, by = 90 + Math.sin(t * .1) * 10, s = (t >> 3) % 2; L(bx - 7, by - (s ? 3 : -2), bx, by, 1.5, '#0a0610'); L(bx, by, bx + 7, by - (s ? 3 : -2), 1.5, '#0a0610'); E(bx, by, 2, 2, '#0a0610'); }

/* ---- 7: Kuschelbett (Finale) ---- */
function bgBett() {
  R(0, 0, W, H, '#c9d4e4'); for (let y = 0; y < 250; y += 24) R(0, y, W, 1, '#bcc8da');
  windowFrame(440, 40, 150, 110, '#f4f4f6', '#1c2a5a'); for (let i = 0; i < 30; i++) R(446 + (i * 37) % 138, 46 + (i * 23) % 100, .5, .5, '#fff'); EO(560, 70, 10, 10, '#fff3c0', 0); E(556, 68, 8, 8, '#1c2a5a');
  for (const [x, w, h] of [[446, 16, 30], [468, 10, 18], [520, 10, 38], [534, 10, 38], [560, 20, 24]]) R(x, 150 - h, w, h, '#2a3a6a');
  E(525, 112, 5, 7, '#2a3a6a'); E(539, 112, 5, 7, '#2a3a6a');
  // Lichterkette
  for (let i = 0; i < 24; i++) { const x = 10 + i * 27, y = 22 + Math.sin(i * .9) * 5; L(x, y, x + 27, 22 + Math.sin((i + 1) * .9) * 5, .5, '#6a6a7a'); E(x + 13, y + 3, 2, 2, '#fff2b0'); }
  // Poster
  R(60, 50, 70, 90, OUT); R(61, 51, 68, 88, '#f4e9d6'); E(95, 80, 20, 20, '#ff9ec4'); heart(95, 80, 22, '#ff4f9a'); ctext('KONSORTEN', 95, 118, 5, '#5a2a3a', 'center', FONT); ctext('4 EVER', 95, 128, 5, '#5a2a3a', 'center', FONT);
  // Bett
  R(100, 160, 440, 30, OUT); R(102, 162, 436, 28, '#e8dcc8'); R(102, 162, 436, 4, '#f6eee0');
  R(90, 186, 460, 70, OUT); R(92, 188, 456, 66, '#f6f4f0'); for (let i = 0; i < 12; i++) R(92 + i * 38, 188, 19, 66, '#dfe6f0');
  R(92, 236, 456, 18, '#cfd6e2');
  // Union-Jack-Kissen
  const ux = 140, uy = 168; R(ux - 1, uy - 1, 62, 36, OUT); R(ux, uy, 60, 34, '#1f3f8f'); L(ux, uy, ux + 60, uy + 34, 5, '#fff'); L(ux + 60, uy, ux, uy + 34, 5, '#fff'); L(ux, uy, ux + 60, uy + 34, 2, '#c8202a'); L(ux + 60, uy, ux, uy + 34, 2, '#c8202a'); R(ux + 24, uy, 12, 34, '#fff'); R(ux, uy + 12, 60, 10, '#fff'); R(ux + 26.5, uy, 7, 34, '#c8202a'); R(ux, uy + 14, 60, 6, '#c8202a');
  R(420, 168, 70, 30, OUT); R(421, 169, 68, 28, '#fbfbf6'); R(421, 169, 68, 3, '#fff');
  R(0, 256, W, 48, '#a07850'); R(0, 256, W, 3, '#b8906a');
  planks(GY, '#8a6440', '#6a4a2a', '#b08a60');
  E(320, GY + 26, 120, 14, '#d86a8a'); E(320, GY + 26, 110, 12, '#e88aa6');
}
function animBett(t) { for (let i = 0; i < 24; i++) { const x = 10 + i * 27 + 13, y = 22 + Math.sin(i * .9) * 5 + 3, a = .25 + Math.max(0, Math.sin(t * .05 + i * 1.3)) * .5; E(x, y, 5, 5, `rgba(255,240,170,${a * .4})`); } }

/* ---- 8: Dantebad (Winter-Freibad, München) ---- */
function bgDante() {
  bands(['#2a2a5a', '#3d3470', '#5a4284', '#8a5a8e', '#c47a86', '#f0a878'], 0, 170);
  for (let i = 0; i < 40; i++) R((i * 97) % W, (i * 41) % 90, .5, .5, '#fff');
  for (let i = 0; i < 9; i++) { const x = 250 + i * 48, h = 60 + (i % 3) * 16; R(x - 1.5, 170 - h, 3, h, '#2a2038'); for (let k = 0; k < 6; k++) { const a = -2.6 + k * .42; L(x, 170 - h * .55, x + Math.cos(a) * 22, 170 - h * .55 + Math.sin(a) * 26, 1, '#2a2038'); L(x, 170 - h * .8, x + Math.cos(a) * 14, 170 - h * .8 + Math.sin(a) * 18, 1, '#2a2038'); } E(x, 170 - h - 2, 8, 2, '#f4f4fa'); }
  // Gebäude
  R(0, 96, 236, 84, OUT); R(0, 98, 234, 82, '#e8e2d6'); R(0, 98, 234, 6, '#f8f4ec'); R(0, 92, 240, 6, '#6a6a7a'); R(0, 90, 240, 3, '#fbfbfb');
  for (let i = 0; i < 6; i++) { R(12 + i * 37, 132, 26, 36, '#3a2a4a'); R(13 + i * 37, 133, 24, 34, '#ffd98a'); R(24.5 + i * 37, 133, 1, 34, '#6a4a3a'); R(13 + i * 37, 149, 24, 1, '#6a4a3a'); }
  R(40, 104, 150, 22, OUT); R(41.5, 105.5, 147, 19, '#1f5a8a'); ctext('DANTEBAD', 115, 115.5, 12, '#fff', 'center', FONT);
  // Hecke mit Schnee & Laternen
  R(236, 164, W - 236, 22, '#24402e'); for (let i = 0; i < 30; i++) E(244 + i * 14, 165, 8, 3, '#f4f4fa');
  for (const x of [270, 430, 590]) { R(x - 1, 110, 2, 76, '#2a2a33'); EO(x, 108, 5, 4, '#ffe9a8'); }
  // Liegewiese / Beckenrand
  R(0, 180, W, 28, '#dfe6ee'); R(0, 180, W, 2, '#fbfdff');
  for (const x of [300, 380, 520]) { R(x, 190, 40, 4, OUT); R(x + 1, 190.5, 38, 3, '#fbfbf6'); R(x + 1, 185, 10, 6, '#3f8fd0'); R(x + 1, 183, 38, 2, '#f4f4fa'); }
  R(600, 150, 3, 56, '#c9c9d2'); R(588, 146, 28, 6, OUT); R(589, 147, 26, 4, '#e84a3a'); R(592, 160, 20, 14, '#fbfbf6'); EO(602, 167, 5, 5, '#e84a3a'); E(602, 167, 2.5, 2.5, '#fbfbf6');
  // Becken
  R(0, 206, W, 4, '#fbfdff'); R(0, 210, W, 76, '#1fb0c8'); R(0, 210, W, 10, '#48c8dc'); R(0, 268, W, 18, '#1898b0');
  for (let k = 1; k < 5; k++) { const y = 210 + k * 15; for (let x = 0; x < W; x += 8) R(x, y, 5, 1.5, (x / 8) % 2 ? '#e84a3a' : '#fbfbf6'); }
  for (let i = 0; i < 60; i++) R((i * 53) % W, 214 + (i * 17) % 68, 9 + (i % 3) * 5, .5, i % 2 ? '#8fe4f0' : '#12889e');
  R(0, 284, W, 20, '#eef2f6'); for (let x = 0; x < W; x += 20) R(x, 284, .5, 20, '#c8d2dc'); R(0, 284, W, 2, '#6ad0e0'); R(0, 294, W, .5, '#c8d2dc');
  for (let i = 0; i < 6; i++) { const x = 40 + i * 110; R(x, 274, 22, 10, OUT); R(x + 1, 275, 20, 9, '#fbfbf6'); R(x + 1, 275, 20, 3, '#3f8fd0'); ctext(String(i + 1), x + 11, 281, 5, '#1f5a8a', 'center', FONT); }
  R(0, GY, W, H - GY, '#dfe6ee'); R(0, GY, W, 2, '#b8c6d4'); for (let y = GY + 2; y < H; y += 14) for (let x = (y % 28 ? 0 : 14); x < W; x += 28) box(x, y, 28, 14, '#c8d2dc');
}
function animDante(t) {
  for (let i = 0; i < 16; i++) { const ph = (t * .5 + i * 37) % 110, x = (i * 43 + Math.sin(t * .02 + i) * 14) % W, y = 268 - ph * .9, a = .22 * (1 - ph / 110); E(x, y, 14 + ph * .14, 6 + ph * .05, `rgba(240,248,255,${a})`); }
  for (let i = 0; i < 12; i++) R((i * 61 + t * .6) % W, 216 + (i * 23) % 60, 10, .5, 'rgba(255,255,255,.55)');
  const sx = (t * .45) % (W + 60) - 30, sy = 246; EO(sx, sy, 4, 3.5, '#ffd84a'); R(sx - 10, sy + 2, 20, 1, '#fff'); R(sx - 14 - (t % 20 < 10 ? 3 : 0), sy + 1, 6, 1, '#fff');
  for (let i = 0; i < 26; i++) { const y = (i * 37 + t * (.4 + (i % 3) * .15)) % 210, x = (i * 71 + Math.sin(t * .03 + i) * 10) % W; R(x, y, 1, 1, 'rgba(255,255,255,.8)'); }
  for (const x of [270, 430, 590]) E(x, 110, 16, 12, `rgba(255,233,168,${.1 + Math.sin(t * .1 + x) * .02})`);
}

/* ---- 9: Karnak-Tempel, Luxor ---- */
function bgKarnak() {
  bands(['#f6b26b', '#f8c27c', '#fad190', '#fbdda6', '#fde8be', '#fef0d2'], 0, 210);
  E(96, 70, 30, 30, 'rgba(255,255,255,.25)'); E(96, 70, 20, 20, '#fff6d8');
  R(0, 186, W, 120, '#e9c27c'); for (let i = 0; i < 60; i++) R((i * 71) % W, 216 + (i * 23) % 86, 8 + (i % 3) * 4, .5, i % 2 ? '#dcb268' : '#f2d090');
  // Nil in der Ferne
  R(0, 176, 250, 12, '#4fa0b8'); for (let i = 0; i < 14; i++) R((i * 37) % 240, 178 + (i * 5) % 9, 10, .5, '#8fd0e0'); R(0, 170, 250, 6, '#7aa05a');
  for (const x of [20, 60, 180, 226]) { R(x, 150, 1.5, 22, '#5a4a2a'); for (let k = 0; k < 6; k++) { const a = -Math.PI + k * Math.PI / 5; L(x, 150, x + Math.cos(a) * 9, 150 + Math.sin(a) * 5 + 3, 1, '#3f7a3a'); } }
  E(480, 214, 260, 40, '#e8c078'); E(120, 216, 200, 30, '#ecc888');
  // Obelisk
  TRIO(560, 60, 553, 72, 567, 72, '#d8a868'); R(551, 72, 18, 140, OUT); R(552.5, 72, 15, 140, '#d8a868'); R(562, 72, 5.5, 140, '#c08a4c'); for (let i = 0; i < 16; i++) R(556 + (i % 2) * 3, 80 + i * 8, 3, 2, '#8a5a2a');
  // Säulen mit bemalten Kapitellen
  const cols = [44, 148, 252, 356, 460];
  R(0, 60, 500, 20, OUT); R(0, 62, 498, 17, '#d9a868'); R(0, 62, 498, 4, '#ecc488'); for (let i = 0; i < 40; i++) R(6 + i * 12.4, 70, 5, 5, ['#2f6fb0', '#c8402a', '#2f8a5a', '#e8b030'][i % 4]);
  for (const x of cols) {
    R(x - 21, 104, 42, 200, OUT); R(x - 19.5, 104, 39, 200, '#dcae70'); R(x - 19.5, 104, 8, 200, '#ecc890'); R(x + 9, 104, 10.5, 200, '#b88a4c');
    TRIO(x - 30, 80, x + 30, 80, x, 128, '#dcae70'); R(x - 30, 78, 60, 4, OUT); R(x - 29, 79, 58, 2.5, '#ecc890');
    for (let k = 0; k < 7; k++) { const px = x - 24 + k * 8; TRI(px, 82, px + 6, 82, px + 3, 100, ['#2f6fb0', '#c8402a', '#2f8a5a'][k % 3]); }
    for (const [y, col] of [[112, '#2f6fb0'], [117, '#e8b030'], [122, '#c8402a'], [200, '#2f8a5a'], [205, '#e8b030'], [210, '#2f6fb0']]) R(x - 19.5, y, 39, 3.5, col);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) { const px = x - 15 + k * 9, py = 132 + r * 11, v = (r * 5 + k * 3 + x) % 5; if (v === 0) { R(px, py, 4, 1, '#7a4a22'); R(px + 1.5, py, 1, 6, '#7a4a22'); } else if (v === 1) { E(px + 2, py + 3, 2, 2.5, '#2f6fb0'); } else if (v === 2) { TRI(px, py + 6, px + 4, py + 6, px + 2, py, '#c8402a'); } else if (v === 3) { R(px, py + 1, 5, 1, '#7a4a22'); R(px, py + 4, 5, 1, '#7a4a22'); } else { L(px, py + 5, px + 4, py, 1, '#2f8a5a'); } }
    R(x - 25, 290, 50, 14, OUT); R(x - 24, 291, 48, 13, '#c89858'); R(x - 24, 291, 48, 2, '#e0b878');
  }
  // sitzende Statue (Silhouette) & Schild
  R(588, 150, 34, 60, OUT); R(589.5, 151, 31, 59, '#c8985a'); EO(605, 142, 8, 9, '#c8985a'); R(597, 132, 16, 5, '#2f6fb0'); R(593, 176, 24, 4, '#b08048'); R(589.5, 196, 31, 3, '#b08048');
  R(264, 232, 76, 22, OUT); R(265.5, 233.5, 73, 19, '#7a4a22'); ctext('KARNAK · LUXOR', 302, 243.5, 6, '#fbe8be', 'center', FONT);
  R(0, GY, W, H - GY, '#e6c080'); R(0, GY, W, 2, '#c89c58'); for (let i = 0; i < 80; i++) R((i * 47) % W, GY + 4 + (i * 17) % 50, 3 + (i % 3), .5, '#d0a868'); for (let i = 0; i < 8; i++) EO(30 + i * 84, GY + 20 + (i % 3) * 10, 5, 2.5, '#c8a070', .5);
}
function animKarnak(t) {
  const bx = (t * .18) % 330 - 40; R(bx - 14, 180, 28, 3, '#6a4a2a'); TRI(bx - 2, 180, bx - 2, 160, bx + 14, 178, '#fbf3e0'); R(bx - 2.5, 160, 1, 20, '#4a3420');
  for (let i = 0; i < 26; i++) { const x = (i * 67 + t * (1 + (i % 3) * .5)) % (W + 20) - 10, y = 230 + (i * 29) % 70 + Math.sin(t * .05 + i) * 3; R(x, y, 2 + (i % 2), .5, 'rgba(255,240,200,.6)'); }
  for (let i = 0; i < 5; i++) { c.globalAlpha = .06 + Math.sin(t * .03 + i) * .02; TRI(96, 70, 180 + i * 110, 304, 230 + i * 110, 304, '#fff6d8'); c.globalAlpha = 1; }
  for (let i = 0; i < 2; i++) { const x = (t * .5 + i * 300) % (W + 40) - 20, y = 40 + i * 14 + Math.sin(t * .04 + i) * 4, f = ((t >> 3) + i) % 2; L(x - 4, y - f * 2, x, y, 1, '#4a3420'); L(x, y, x + 4, y - f * 2, 1, '#4a3420'); }
}

/* ---- 10: Die Jurte am Maisfeld ---- */
function bgJurte() {
  bands(['#0f1638', '#141d48', '#1a2658', '#223068', '#2c3c78', '#3a4a86'], 0, 220);
  for (let i = 0; i < 110; i++) R((i * 97 + 13) % W, (i * 53) % 170, i % 7 ? .5 : 1, i % 7 ? .5 : 1, i % 5 ? '#fff' : '#ffe9a8');
  EO(540, 50, 16, 16, '#fdf6d8', 0); E(533, 46, 4, 3, '#ece2b8'); E(546, 56, 3, 2, '#ece2b8'); E(540, 50, 26, 26, 'rgba(253,246,216,.1)');
  E(320, 240, 420, 46, '#1a2a2a'); 
  // Maisfeld hinten
  for (let i = 0; i < 64; i++) { const x = i * 10 + (i % 2) * 3, h = 44 + (i * 7) % 16; R(x, 214 - h, 1.5, h, '#2c5a2a'); for (let k = 0; k < 4; k++) { const y = 214 - h + 6 + k * 9, d = (k + i) % 2 ? 1 : -1; L(x, y + 6, x + d * 7, y, 1.5, '#3a7a34'); } if (i % 3 === 0) { EO(x + 2.5, 214 - h * .55, 1.6, 4, '#f0c83a', .5); } R(x - .5, 214 - h - 4, 2, 5, '#c8b060'); }
  R(0, 212, W, 92, '#24481f'); for (let i = 0; i < 90; i++) R((i * 43) % W, 216 + (i * 19) % 84, 1, 3, i % 2 ? '#2f5c28' : '#1c3a18');
  // Jurte
  const jx = 210;
  TRIO(jx - 92, 168, jx + 92, 168, jx, 112, '#e8d8b4'); TRI(jx, 112, jx + 92, 168, jx + 30, 168, '#d0be96'); R(jx - 7, 106, 14, 8, OUT); R(jx - 6, 107, 12, 7, '#8a6a3a');
  R(jx - 92, 166, 184, 66, OUT); R(jx - 90.5, 167, 181, 64, '#efe2c2'); R(jx + 30, 167, 60.5, 64, '#d8c8a0'); R(jx - 90.5, 167, 181, 3, '#c8402a'); R(jx - 90.5, 172, 181, 1.5, '#2f6fb0');
  for (let i = 0; i < 12; i++) { L(jx - 86 + i * 15, 178, jx - 78 + i * 15, 228, .5, '#d0be96'); L(jx - 78 + i * 15, 178, jx - 86 + i * 15, 228, .5, '#d0be96'); }
  R(jx - 16, 182, 32, 50, OUT); R(jx - 14.5, 183.5, 29, 48.5, '#ffcf7a'); R(jx - 14.5, 183.5, 29, 4, '#c8402a'); R(jx - .5, 183.5, 1, 48.5, '#8a5a2a'); R(jx - 11, 196, 8, 12, '#ffe9b0'); R(jx + 3, 196, 8, 12, '#ffe9b0');
  for (let i = 0; i < 9; i++) { const x = jx - 86 + i * 21.5, y = 160 + Math.sin(i * .8) * 3; L(x, y, x + 21.5, 160 + Math.sin((i + 1) * .8) * 3, .5, '#3a3a44'); EO(x + 10, y + 3, 1.6, 2, ['#ffd84a', '#ff7a5a', '#7ad0e8', '#a8e06a'][i % 4], .5); }
  // Feuerstelle & Baumstämme
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; EO(470 + Math.cos(a) * 16, 246 + Math.sin(a) * 5, 4, 2.5, '#8a8a92', .5); }
  LO(456, 244, 484, 248, 4, '#5a3a1c'); LO(458, 249, 482, 242, 4, '#6a4524');
  for (const x of [410, 540]) { R(x - 14, 240, 28, 12, OUT); R(x - 13, 241, 26, 10, '#7a5232'); E(x - 13, 246, 3, 5, '#c69a62'); E(x - 13, 246, 1.5, 3, '#a87a44'); }
  R(560, 196, 44, 5, OUT); R(561, 197, 42, 3, '#7a5232'); R(566, 200, 3, 30, '#5a3a1c'); R(596, 200, 3, 30, '#5a3a1c'); R(572, 186, 8, 11, '#6b3a1c'); R(584, 189, 7, 8, '#dcecf2');
  R(0, GY, W, H - GY, '#1e3e1a'); R(0, GY, W, 2, '#2f5c28'); for (let i = 0; i < 80; i++) { const x = (i * 47) % W, y = GY + 4 + (i * 17) % 50; L(x, y + 3, x + (i % 2 ? 1 : -1), y, .5, '#3a7a34'); }
}
function animJurte(t) {
  const f = Math.sin(t * .4) * 2; E(470, 236, 34, 20, `rgba(255,160,60,${.1 + Math.sin(t * .23) * .03})`);
  TRI(462, 244, 478, 244, 470 + f, 222 - Math.abs(f) * 2, '#ff7a1a'); TRI(465, 244, 476, 244, 471 - f * .6, 230, '#ffc23a'); TRI(468, 244, 474, 244, 471, 237, '#fff3a0');
  for (let i = 0; i < 5; i++) { const ph = (t * .6 + i * 26) % 70; R(470 + Math.sin(ph * .2 + i) * 6, 224 - ph, 1, 1, `rgba(255,180,80,${1 - ph / 70})`); }
  for (let i = 0; i < 6; i++) { const ph = (t * .3 + i * 30) % 90; E(210 + Math.sin(ph * .06 + i) * 6 + ph * .15, 104 - ph * .6, 4 + ph * .06, 3 + ph * .04, `rgba(200,205,220,${.25 * (1 - ph / 90)})`); }
  for (let i = 0; i < 14; i++) { const x = (i * 83 + Math.sin(t * .02 + i * 2) * 30) % W, y = 190 + (i * 31) % 90 + Math.cos(t * .03 + i) * 8, a = Math.max(0, Math.sin(t * .08 + i * 1.7)); R(x, y, 1.5, 1.5, `rgba(220,255,120,${a})`); E(x + .5, y + .5, 3, 3, `rgba(220,255,120,${a * .2})`); }
  E(210, 208, 26, 30, `rgba(255,207,122,${.08 + Math.sin(t * .05) * .02})`);
  for (let i = 0; i < 12; i++) if ((t + i * 23) % 120 < 8) star((i * 157) % W, (i * 41) % 150, 2, '#fff');
}

/* ---- zusätzliche Bewegung in allen Arenen ---- */
function drift(t, y0, n, s) { for (let i = 0; i < n; i++) cloud((t * (.1 + i * .03) + i * 240) % (W + 160) - 80, y0 + i * 20, s + i * .15, 'rgba(255,255,255,.85)', 'rgba(230,243,251,.8)'); }
function sparkles(t, x0, y0, x1, y1, n) { for (let i = 0; i < n; i++) { const k = Math.floor((t + i * 31) / 46); if ((t + i * 31) % 46 < 7) star(x0 + ((k * 73 + i * 131) % (x1 - x0)), y0 + ((k * 37 + i * 59) % (y1 - y0)), 1.5, '#fff'); } }
function notes(t, x, y) { for (let i = 0; i < 3; i++) { const ph = (t * .5 + i * 40) % 120, nx = x + Math.sin(ph * .1 + i) * 6 + ph * .1, ny = y - ph * .4; c.globalAlpha = 1 - ph / 120; R(nx, ny, 1, 5, '#3a3a44'); E(nx - 1, ny + 5, 1.5, 1.2, '#3a3a44'); R(nx, ny, 3, 1, '#3a3a44'); c.globalAlpha = 1; } }
const ARN = [
  { n: 'GEHÖLZ · MÜNCHEN', fn: bgGehoelz, anim: t => { animGehoelz(t); sparkles(t, 24, 124, 154, 190, 3); sparkles(t, 486, 124, 616, 190, 3); for (let i = 0; i < 4; i++) { const ph = (t * .4 + i * 30) % 60; R(352 + [0, 78, 168, 238][i] + Math.sin(ph * .3) * 1.5, 216 - ph * .2, 1, 1, `rgba(255,255,255,${.8 - ph / 75})`); } }, spec: [[392, 226], [476, 226], [562, 226], [108, 302, .45]] },
  { n: 'WAMBO ARTS WERKSTATT', fn: bgWerkstatt, anim: t => { animWerkstatt(t); R(292, 214, 34, 22, OUT); R(293, 215, 32, 20, '#d9a85a'); for (let i = 0; i < 12; i++) E(296 + (i * 7) % 28, 218 + (i * 5) % 15, 1.6, 1.2, '#3a2414'); R(303, 210, 12, 5, OUT); R(304, 211, 10, 3, '#d9a85a'); R(366, 224, 36, 12, OUT); R(367, 225, 34, 10, '#c9c9d2'); for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) R(369 + i * 5.5, 226.5 + k * 4, 4, 3, (i + k) % 2 ? '#e8e8f0' : '#a8a8b4'); notes(t, 575, 222); cloud(40 + (t * .05) % 90, 62, .5, '#fff', '#e8f2fa'); }, spec: [[70, 240], [190, 234], [400, 240], [612, 240, .45]] },
  { n: 'VESTE OBERHAUS · PASSAU', fn: bgVeste, anim: t => { drift(t, 30, 3, .7); animVeste(t); }, spec: [[66, 272, .45], [226, 272, .45], [386, 272, .45], [586, 272, .45]] },
  { n: 'PULLMAN CITY', fn: bgPullman, anim: t => { drift(t, 24, 2, .8); animPullman(t); const fw = Math.sin(t * .2) * 2; TRI(322, 80, 340 + fw, 85 + fw, 322, 90, '#e05a4a'); for (let i = 0; i < 10; i++) { const x = (i * 71 + t * 1.2) % (W + 20) - 10; R(x, 236 + (i * 19) % 60, 3, .5, 'rgba(255,240,210,.5)'); } }, spec: [[289, 212, .45], [313, 212, .45], [96, 232], [578, 232]] },
  { n: 'CABO VERDE · SAL', fn: bgKap, anim: t => { drift(t, 22, 2, .7); animKap(t); const cx = 320 + Math.sin(t * .01) * 200, s = (t >> 3) % 2; EO(cx, 262, 4, 2.5, '#e8503a', .5); R(cx - 6 - s, 261, 2, 1, '#e8503a'); R(cx + 4 + s, 261, 2, 1, '#e8503a'); R(cx - 2, 258, 1, 1.5, '#1a1a1f'); R(cx + 1.5, 258, 1, 1.5, '#1a1a1f'); }, spec: [[104, 238], [324, 238], [544, 238]] },
  { n: 'HALLOWEEN-PARTY', fn: bgHalloween, anim: t => { animHalloween(t); const gy = 130 + Math.sin(t * .04) * 10, gx = 300 + Math.sin(t * .017) * 40; c.globalAlpha = .55; E(gx, gy, 7, 8, '#f4f4ff'); R(gx - 7, gy, 14, 9, '#f4f4ff'); for (let i = 0; i < 3; i++) E(gx - 5 + i * 5, gy + 9, 2.5, 2, '#f4f4ff'); R(gx - 3, gy - 2, 2, 3, '#1a1024'); R(gx + 2, gy - 2, 2, 3, '#1a1024'); c.globalAlpha = 1; for (let i = 0; i < 26; i++) if ((t + i * 9) % 50 < 25) E(i * 26 + 13, 64 + Math.sin(i * .7) * 6, 4, 4, i % 2 ? 'rgba(255,138,42,.3)' : 'rgba(168,96,224,.3)'); }, spec: [[78, 222], [124, 222], [170, 222], [530, 246, .45]] },
  { n: 'DAS KUSCHELBETT', fn: bgBett, anim: t => { animBett(t); for (let i = 0; i < 14; i++) { const y = 40 + (i * 37 + t * .5) % 110, x = 442 + (i * 29 + Math.sin(t * .03 + i) * 4) % 146; R(x, y, 1, 1, 'rgba(255,255,255,.8)'); } }, spec: [[220, 190], [282, 190], [344, 190], [404, 190]] },
  { n: 'DANTEBAD · MÜNCHEN', fn: bgDante, anim: animDante, swim: 1, spec: [[318, 190, .45], [398, 190, .45], [538, 190, .45]] },
  { n: 'KARNAK-TEMPEL · LUXOR', fn: bgKarnak, anim: animKarnak, spec: [[96, 302, .45], [200, 302, .45], [408, 302, .45], [512, 302, .45]] },
  { n: 'DIE JURTE AM MAISFELD', fn: bgJurte, anim: animJurte, spec: [[410, 240], [540, 240], [330, 236, .45]] },
];
let BG = [];
function buildBG() { BG = ARN.map(a => { const [cv, x] = mkCv(W, H); withCtx(x, a.fn); return cv; }); }
