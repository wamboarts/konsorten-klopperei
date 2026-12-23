'use strict';
/* ==========================================================
   Konsorten Klopperei – Kern: Leinwand, Pixel-Helfer, Eingabe, Ton
   Logische Auflösung 640x360, gezeichnet in 1280x720 (halbe Pixel = feine Details)
   ========================================================== */
const W = 640, H = 360, GY = 304, OUT = '#1b1424';
const G = document.getElementById('g'), T = document.getElementById('t'), MSG = document.getElementById('msg');
let SS = /[?&]ss=3/.test(location.search) || (window.devicePixelRatio || 1) > 2.2 ? 3 : 2; // Bildschirm-Raster
let SPR = SS; // Figuren-Raster (Pixel je logischem Pixel)
let HI = 0, SMQ = 'low';
G.width = W * SS; G.height = H * SS;
let c = G.getContext('2d');
const tc = T.getContext('2d');
const FONT = '"Press Start 2P",ui-monospace,Menlo,Consolas,monospace';
const FONT2 = '"Silkscreen","Press Start 2P",ui-monospace,monospace';
const WEST = '"Rye",Georgia,serif';
let tick = 0;

const rnd = (a, b) => a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const q = v => HI ? Math.round(v * 4) / 4 : Math.round(v * 2) / 2;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

addEventListener('error', e => {
  MSG.style.zIndex = 5; MSG.style.color = '#ffb3a8';
  MSG.textContent = 'Fehler: ' + (e.message || 'unbekannt') + (e.lineno ? ' (' + (e.filename || '').split('/').pop() + ':' + e.lineno + ')' : '');
});

/* ---------- Leinwände ---------- */
function mkCv(w, h, s) {
  s = s || 2; const cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(h * s);
  const x = cv.getContext('2d'); x.setTransform(s, 0, 0, s, 0, 0); x.imageSmoothingEnabled = false;
  return [cv, x];
}
function sprImg(cv, smooth) { c.imageSmoothingEnabled = !!smooth; c.drawImage(cv, -SPAX, -SPAY, SPW, SPH); c.imageSmoothingEnabled = false; }
function withCtx(x, fn) { const o = c; c = x; try { fn(); } finally { c = o; } }

/* ---------- Pixel-Helfer (Raster: 0,5 logische Pixel) ---------- */
function R(x, y, w, h, col) {
  if (w <= 0 || h <= 0) return;
  c.fillStyle = col; const X = q(x), Y = q(y);
  c.fillRect(X, Y, Math.max(.5, q(x + w) - X), Math.max(.5, q(y + h) - Y));
}
function E(cx, cy, rx, ry, col) {
  if (rx <= 0 || ry <= 0) return;
  if (HI) { c.fillStyle = col; c.beginPath(); c.ellipse(cx + .25, cy + .25, Math.max(.4, rx + .25), Math.max(.4, ry + .25), 0, 0, 6.2832); c.fill(); return; }
  c.fillStyle = col; cx = q(cx); cy = q(cy); rx = Math.max(.5, q(rx)); ry = Math.max(.5, q(ry));
  const k = (ry + .25) * (ry + .25);
  for (let dy = -ry; dy <= ry; dy += .5) {
    const w = q(rx * Math.sqrt(Math.max(0, 1 - dy * dy / k)));
    c.fillRect(cx - w, cy + dy, w * 2 + .5, .5);
  }
}
function EO(cx, cy, rx, ry, col, o) { o = o == null ? 1 : o; E(cx, cy, rx + o, ry + o, OUT); E(cx, cy, rx, ry, col); }
// schattierte Kugel: Schatten unten/hinten, Licht oben/vorne (Blickrichtung +x)
function ES(cx, cy, rx, ry, base, shade, light, o) {
  EO(cx, cy, rx, ry, shade, o);
  E(cx + rx * .07, cy - ry * .1, rx * .86, ry * .84, base);
  if (light) E(cx + rx * .28, cy - ry * .48, rx * .3, ry * .2, light);
}
function L(x0, y0, x1, y1, t, col) {
  if (HI) { const w = Math.max(.5, t); if (Math.abs(x1 - x0) + Math.abs(y1 - y0) < .05) { c.fillStyle = col; c.beginPath(); c.arc(x0, y0, w / 2, 0, 6.2832); c.fill(); return; } c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); return; }
  c.fillStyle = col; const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)), o = t / 2, s = Math.max(.5, q(t));
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; c.fillRect(q(x - o), q(y - o), s, s); }
}
function LO(x0, y0, x1, y1, t, col, o) { o = o == null ? 1 : o; L(x0, y0, x1, y1, t + o * 2, OUT); L(x0, y0, x1, y1, t, col); }
function edgeX(a, b, y) { if (b[1] === a[1]) return null; const t = (y - a[1]) / (b[1] - a[1]); if (t < -.001 || t > 1.001) return null; return a[0] + (b[0] - a[0]) * clamp(t, 0, 1); }
/* sich verjüngendes Glied mit runden Enden */
function taper(x0, y0, x1, y1, w0, w1, col) {
  if (!HI) { L(x0, y0, x1, y1, (w0 + w1) / 2, col); return; }
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, r0 = w0 / 2, r1 = w1 / 2;
  c.fillStyle = col; c.beginPath(); c.moveTo(x0 + nx * r0, y0 + ny * r0); c.lineTo(x1 + nx * r1, y1 + ny * r1); c.lineTo(x1 - nx * r1, y1 - ny * r1); c.lineTo(x0 - nx * r0, y0 - ny * r0); c.closePath(); c.fill();
  c.beginPath(); c.arc(x0, y0, r0, 0, 6.2832); c.fill(); c.beginPath(); c.arc(x1, y1, r1, 0, 6.2832); c.fill();
}
/* geschwungene Linie durch einen Kontrollpunkt */
function curve(x0, y0, mx, my, x1, y1, t, col) {
  if (!HI) { L(x0, y0, mx, my, t, col); L(mx, my, x1, y1, t, col); return; }
  c.strokeStyle = col; c.lineWidth = Math.max(.5, t); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
}
/* gefülltes Vieleck */
function poly(pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); }
function TRI(ax, ay, bx, by, cx2, cy2, col) {
  if (HI) { poly([[ax, ay], [bx, by], [cx2, cy2]], col); return; }
  c.fillStyle = col; const p = [[ax, ay], [bx, by], [cx2, cy2]].sort((u, v) => u[1] - v[1]);
  for (let y = q(p[0][1]); y <= q(p[2][1]); y += .5) {
    const yy = y + .25; const xs = [];
    for (const [u, v] of [[p[0], p[1]], [p[1], p[2]], [p[0], p[2]]]) { const x = edgeX(u, v, yy); if (x != null) xs.push(x); }
    if (xs.length < 2) continue;
    const l = q(Math.min(...xs)), r = q(Math.max(...xs)); c.fillRect(l, y, Math.max(.5, r - l), .5);
  }
}
function TRIO(ax, ay, bx, by, cx2, cy2, col) {
  const mx = (ax + bx + cx2) / 3, my = (ay + by + cy2) / 3, g = (x, y) => { const d = Math.hypot(x - mx, y - my) || 1; return [x + (x - mx) / d * 1.2, y + (y - my) / d * 1.2]; };
  const A = g(ax, ay), B = g(bx, by), C = g(cx2, cy2);
  TRI(A[0], A[1], B[0], B[1], C[0], C[1], OUT); TRI(ax, ay, bx, by, cx2, cy2, col);
}
function box(x, y, w, h, col) { R(x, y, w, .5, col); R(x, y + h - .5, w, .5, col); R(x, y, .5, h, col); R(x + w - .5, y, .5, h, col); }
function heart(x, y, s, col) { // Pixel-Herz, s = Größe in Halbpixeln
  const m = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'];
  c.fillStyle = col; const k = s / 8;
  for (let r = 0; r < 7; r++) for (let i = 0; i < 8; i++) if (m[r][i] === '1') c.fillRect(q(x + (i - 4) * k), q(y + (r - 3.5) * k), Math.max(.5, q(k)), Math.max(.5, q(k)));
}
function heartO(x, y, s, col) { heart(x - .5, y, s, OUT); heart(x + .5, y, s, OUT); heart(x, y - .5, s, OUT); heart(x, y + .5, s, OUT); heart(x, y, s, col); }
function star(x, y, r, col) { L(x - r, y, x + r, y, .5, col); L(x, y - r, x, y + r, .5, col); R(x - .5, y - .5, 1, 1, col); }

/* Text auf der Leinwand (für Schilder in Hintergründen) */
function ctext(s, x, y, px, col, align, font, outline, lw) {
  c.save(); c.font = px + 'px ' + (font || FONT); c.textAlign = align || 'center'; c.textBaseline = 'middle';
  if (outline) { c.lineWidth = lw || Math.max(1, px * .25); c.lineJoin = 'round'; c.strokeStyle = outline; c.strokeText(s, x, y); }
  c.fillStyle = col; c.fillText(s, x, y); c.restore();
}
/* Text auf der scharfen Text-Ebene */
function txt(s, x, y, size, col, align, out, font) {
  const k = T.width / W; tc.font = Math.max(6, Math.round(size * k)) + 'px ' + (font || FONT);
  tc.textAlign = align || 'center'; tc.textBaseline = 'middle';
  if (out !== 0) { tc.lineWidth = Math.max(2, size * k * .32); tc.lineJoin = 'round'; tc.strokeStyle = out || '#120e1a'; tc.strokeText(s, x * k, y * k); }
  tc.fillStyle = col || '#fff'; tc.fillText(s, x * k, y * k);
}
function txtW(s, size, font) { const k = T.width / W; tc.font = Math.max(6, Math.round(size * k)) + 'px ' + (font || FONT); return tc.measureText(s).width / k; }
function wrapText(s, size, maxW) {
  const out = []; for (const para of String(s).split('\n')) {
    let line = ''; for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (txtW(t, size) > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  } return out;
}

/* ---------- Speicher (darf fehlen) ---------- */
function load(k, d) { try { const v = localStorage.getItem('kk2-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function save(k, v) { try { localStorage.setItem('kk2-' + k, JSON.stringify(v)); } catch (e) { } }
const OPT = Object.assign({ diff: 1, sfx: 1, music: 1 }, load('opt', {}));

/* ---------- Ton ---------- */
let AC = null, NOISE = null, MUS = null;
function au() {
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const b = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NOISE = b; }
    if (AC.state === 'suspended') AC.resume().catch(() => { });
  } catch (e) { }
}
function beep(f0, f1, d, type, v, delay) {
  if (!AC || !OPT.sfx) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (delay || 0);
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
    g.gain.setValueAtTime(v || .06, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) { }
}
function noise(d, v, f, delay) {
  if (!AC || !NOISE || !OPT.sfx) return;
  try {
    const s = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter(), t = AC.currentTime + (delay || 0);
    s.buffer = NOISE; fl.type = 'lowpass'; fl.frequency.value = f || 1800;
    g.gain.setValueAtTime(v || .12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(t); s.stop(t + d + .02);
  } catch (e) { }
}
const S = {
  hit: () => { noise(.12, .16, 1400); beep(180, 60, .12, 'square', .07); },
  big: () => { noise(.3, .22, 900); beep(120, 40, .3, 'square', .09); },
  blk: () => { beep(620, 420, .06, 'triangle', .07); noise(.05, .06, 4000); },
  whiff: () => noise(.07, .05, 3200),
  jump: () => beep(300, 620, .12, 'triangle', .05),
  land: () => noise(.06, .05, 600),
  spc: () => beep(520, 980, .18, 'sawtooth', .045),
  sup: () => { beep(200, 1300, .55, 'sawtooth', .06); beep(300, 1600, .55, 'square', .03, .05); },
  ko: () => { beep(420, 45, .9, 'square', .1); noise(.6, .2, 700); },
  ui: () => beep(700, 900, .05, 'square', .04),
  coin: () => { beep(988, 988, .07, 'square', .05); beep(1319, 1319, .16, 'square', .05, .07); },
  kiss: () => { beep(900, 1600, .08, 'sine', .08); beep(1600, 700, .1, 'sine', .05, .08); },
  boing: () => beep(200, 600, .2, 'sine', .08),
  glass: () => { beep(2200, 2100, .25, 'sine', .04); beep(3300, 3200, .2, 'sine', .03, .02); },
  lvl: () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, f, .12, 'square', .05, i * .1)); },
  pop: () => beep(500, 900, .06, 'square', .05),
};

/* Kleine Chiptune-Musik (Schleife aus 32 Schritten) */
const rep8 = (a, n) => { let o = []; for (let i = 0; i < n; i++) o = o.concat(a); return o; };
const oct = r => [r, r + 12, r, r + 12, r, r + 12, r, r + 12];
const SONGS = {
  menu: { bpm: 112, drum: 'k..hs..hk.khs.h.', bass: [45, 0, 45, 0, 52, 0, 45, 0, 43, 0, 43, 0, 50, 0, 43, 0, 41, 0, 41, 0, 48, 0, 41, 0, 40, 0, 40, 0, 47, 0, 44, 0], lead: [69, 0, 72, 0, 76, 0, 74, 72, 67, 0, 71, 0, 74, 0, 72, 71, 65, 0, 69, 0, 72, 0, 74, 76, 64, 0, 68, 0, 71, 0, 76, 0] },
  /* Kampf: eigener Eurodance-Beat im 90er-Stil (als Gruß an „euer Lied“, aber eine eigene Melodie) */
  fight: { bpm: 126, drum: 'khchkhch', chord: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]], bass: [33, 0, 45, 33, 0, 33, 45, 0, 29, 0, 41, 29, 0, 29, 41, 0, 36, 0, 48, 36, 0, 36, 48, 0, 31, 0, 43, 31, 0, 31, 43, 38],
    lead: [69, 0, 0, 72, 0, 71, 69, 0, 65, 0, 0, 69, 0, 72, 0, 0, 67, 0, 0, 72, 0, 76, 74, 0, 71, 0, 74, 0, 71, 0, 67, 0], lead2: [76, 0, 76, 74, 0, 72, 0, 69, 72, 0, 72, 69, 0, 65, 0, 0, 76, 0, 79, 0, 76, 0, 72, 0, 74, 0, 0, 71, 74, 0, 79, 0], arp: [57, 60, 64, 60, 57, 60, 64, 60, 53, 57, 60, 57, 53, 57, 60, 57, 60, 64, 67, 64, 60, 64, 67, 64, 55, 59, 62, 59, 55, 59, 62, 59] },
  boss: { bpm: 150, drum: 'kkshkhsh', bass: oct(28).concat(oct(28), oct(31), oct(26)), lead: [64, 0, 64, 67, 0, 64, 70, 69, 64, 0, 64, 67, 0, 64, 62, 0, 67, 0, 67, 70, 0, 67, 74, 72, 62, 0, 62, 65, 69, 0, 68, 0] },
  story: { bpm: 96, drum: 'k...h...', bass: [48, 0, 0, 55, 0, 0, 52, 0, 45, 0, 0, 52, 0, 0, 48, 0, 41, 0, 0, 48, 0, 0, 45, 0, 43, 0, 0, 50, 0, 0, 47, 0], lead: [72, 0, 76, 0, 79, 0, 76, 0, 69, 0, 72, 0, 76, 0, 72, 0, 65, 0, 69, 0, 72, 0, 77, 0, 67, 0, 71, 74, 79, 0, 0, 0] },
  united: { bpm: 122, drum: 'khchkhch', chord: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], bass: [36, 0, 48, 36, 0, 36, 48, 0, 31, 0, 43, 31, 0, 31, 43, 0, 33, 0, 45, 33, 0, 33, 45, 0, 29, 0, 41, 29, 0, 29, 41, 43], lead: [72, 0, 76, 79, 0, 76, 72, 0, 71, 0, 74, 79, 0, 74, 71, 0, 72, 0, 76, 81, 0, 76, 72, 0, 72, 0, 77, 81, 0, 84, 0, 0], arp: [60, 64, 67, 72, 67, 64, 60, 64, 55, 59, 62, 67, 62, 59, 55, 59, 57, 60, 64, 69, 64, 60, 57, 60, 53, 57, 60, 65, 60, 57, 53, 57] },
};
let song = null, songStep = 0, songNext = 0;
function playSong(n) { if (song !== n) { song = n; songStep = 0; songNext = 0; } }
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
function mNote(type, m, t, d, v) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = mf(m); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); }
function mDrum(ch, t) {
  if (ch === 'c') { mDrum('k', t); mDrum('s', t); return; }
  if (ch === 'k') { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .11); g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .16); }
  else if ((ch === 's' || ch === 'h') && NOISE) { const s2 = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter(); s2.buffer = NOISE; fl.type = 'highpass'; fl.frequency.value = ch === 's' ? 1800 : 7000; const d = ch === 's' ? .09 : .03; g.gain.setValueAtTime(ch === 's' ? .05 : .018, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s2.connect(fl); fl.connect(g); g.connect(AC.destination); s2.start(t); s2.stop(t + d + .02); }
}
function musicTick() {
  if (!AC || !song || !OPT.music || AC.state !== 'running') return;
  const S2 = SONGS[song], sp = 60 / S2.bpm / 2; if (songNext < AC.currentTime) songNext = AC.currentTime + .05;
  while (songNext < AC.currentTime + .15) {
    const i = songStep % 32, b = S2.bass[i], l = S2.lead[i], t = songNext;
    try {
      if (b) mNote('triangle', b, t, sp * .95, .06);
      const l2 = S2.lead2 && (songStep >> 5) % 2 ? S2.lead2[i] : l; if (l2) mNote('square', l2, t, sp * .9, .016);
      if (S2.chord && i % 4 === 2) for (const m of S2.chord[i >> 3]) mNote('sawtooth', m + 12, t, sp * .55, .0075);
      if (S2.arp && S2.arp[i] && (songStep >> 5) % 2) mNote('sawtooth', S2.arp[i], t, sp * .5, .007);
      if (S2.drum) mDrum(S2.drum[i % S2.drum.length], t);
    } catch (e) { }
    songStep++; songNext += sp;
  }
}

/* ---------- Eingabe ---------- */
const mk = () => ({ l: 0, r: 0, u: 0, d: 0, a: 0, b: 0, s: 0, x: 0 });
const kb = [mk(), mk()], tp = mk(), kbL = [mk(), mk()], tpL = mk();
let anyTap = false;
const KM = {
  KeyA: [0, 'l'], KeyD: [0, 'r'], KeyW: [0, 'u'], KeyS: [0, 'd'], KeyF: [0, 'a'], KeyG: [0, 'b'], KeyH: [0, 's'], KeyT: [0, 'x'],
  Space: [0, 'u'],
  ArrowLeft: [1, 'l'], ArrowRight: [1, 'r'], ArrowUp: [1, 'u'], ArrowDown: [1, 'd'], KeyI: [1, 'a'], KeyO: [1, 'b'], KeyP: [1, 's'], KeyU: [1, 'x'],
};
let onEsc = null;
addEventListener('keydown', e => {
  au(); const m = KM[e.code];
  if (m) { if (!e.repeat) { kb[m[0]][m[1]] = 1; kbL[m[0]][m[1]] = 1; } e.preventDefault(); }
  if (!e.repeat && (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyF' || e.code === 'KeyI')) anyTap = true;
  if (e.code === 'Escape' && onEsc) onEsc();
});
addEventListener('keyup', e => { const m = KM[e.code]; if (m) kb[m[0]][m[1]] = 0; });
addEventListener('blur', () => { for (const k of kb) for (const n in k) k[n] = 0; for (const n in tp) tp[n] = 0; });
const pad = document.getElementById('pad'), ptr = new Map(), keys = [...document.querySelectorAll('.k')];
function padKey(e) { const el = document.elementFromPoint(e.clientX, e.clientY); const k = el && el.closest ? el.closest('.k') : null; return k ? k.dataset.k : null; }
function padSync() { for (const n in tp) tp[n] = 0; ptr.forEach(v => { if (v) { tp[v] = 1; } }); tp.l |= jst.l; tp.r |= jst.r; tp.u |= jst.u; tp.d |= jst.d; keys.forEach(b => b.classList.toggle('on', !!tp[b.dataset.k])); }
pad.addEventListener('pointerdown', e => { au(); e.preventDefault(); const k = padKey(e); ptr.set(e.pointerId, k); if (k) tpL[k] = 1; padSync(); });
pad.addEventListener('pointermove', e => { if (ptr.has(e.pointerId)) { const k = padKey(e), o = ptr.get(e.pointerId); if (k !== o) { ptr.set(e.pointerId, k); if (k) tpL[k] = 1; padSync(); } } });
const pUp = e => { if (ptr.delete(e.pointerId)) padSync(); };
addEventListener('pointerup', pUp); addEventListener('pointercancel', pUp);
addEventListener('contextmenu', e => e.preventDefault());
/* Daumen-Stick links: Daumen auflegen und ziehen (hoch = Sprung, runter = Block) */
const joy = document.getElementById('joy'), joyb = document.getElementById('joyb'), joyk = document.getElementById('joyk'), jst = { l: 0, r: 0, u: 0, d: 0 };
let joyP = null;
function joyPlace() { const r = joy.getBoundingClientRect(), R0 = joyb.offsetWidth / 2; joyb.style.left = (joyP.cx - r.left - R0) + 'px'; joyb.style.top = (joyP.cy - r.top - R0) + 'px'; joyb.style.bottom = 'auto'; }
function joyMove(e) {
  const R0 = joyb.offsetWidth / 2 || 60; let dx = e.clientX - joyP.cx, dy = e.clientY - joyP.cy; const d = Math.hypot(dx, dy);
  if (d > R0 * 1.15) { const k = (d - R0 * 1.15) / d; joyP.cx += dx * k; joyP.cy += dy * k; dx = e.clientX - joyP.cx; dy = e.clientY - joyP.cy; joyPlace(); }
  const nx = dx / R0, ny = dy / R0, m = Math.min(1, Math.hypot(nx, ny)), a = Math.atan2(ny, nx);
  joyk.style.transform = 'translate(' + (Math.cos(a) * m * R0 * .62) + 'px,' + (Math.sin(a) * m * R0 * .62) + 'px)';
  const n = { l: nx < -.32 ? 1 : 0, r: nx > .32 ? 1 : 0, u: ny < -.5 ? 1 : 0, d: ny > .55 && Math.abs(nx) < .7 ? 1 : 0 };
  for (const k in n) { if (n[k] && !jst[k]) tpL[k] = 1; jst[k] = n[k]; }
  padSync();
}
joy.addEventListener('pointerdown', e => {
  au(); e.preventDefault(); if (joyP) return; const R0 = joyb.offsetWidth / 2, r = joy.getBoundingClientRect();
  joyP = { id: e.pointerId, cx: clamp(e.clientX, r.left + R0 * .7, r.right - R0 * .3), cy: clamp(e.clientY, r.top + R0 * .7, r.bottom - R0 * .7) };
  joyPlace(); joyb.classList.add('on'); try { joy.setPointerCapture(e.pointerId); } catch (err) { } joyMove(e);
});
joy.addEventListener('pointermove', e => { if (joyP && e.pointerId === joyP.id) joyMove(e); });
const joyUp = e => { if (joyP && e.pointerId === joyP.id) { joyP = null; for (const k in jst) jst[k] = 0; joyk.style.transform = ''; joyb.style.left = joyb.style.top = joyb.style.bottom = ''; joyb.classList.remove('on'); padSync(); } };
addEventListener('pointerup', joyUp); addEventListener('pointercancel', joyUp);
function clrL() { for (const n in tpL) { tpL[n] = 0; kbL[0][n] = 0; kbL[1][n] = 0; } }

/* Klickbare Flächen auf der Spielleinwand */
let btns = [], hover = null, pdrag = null;
function gpos(e) { const r = G.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
G.addEventListener('pointerdown', e => {
  au(); anyTap = true; const [x, y] = gpos(e); pdrag = { x0: x, y0: y, x, y, id: e.pointerId };
  if (typeof onCanvasDown === 'function' && onCanvasDown(x, y)) return;
  for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) { S.ui(); b.cb(); break; } }
});
G.addEventListener('pointermove', e => { const [x, y] = gpos(e); hover = [x, y]; if (pdrag && pdrag.id === e.pointerId) { pdrag.x = x; pdrag.y = y; if (typeof onCanvasMove === 'function') onCanvasMove(pdrag); } });
addEventListener('pointerup', e => { if (pdrag && pdrag.id === e.pointerId) { if (typeof onCanvasUp === 'function') onCanvasUp(pdrag); pdrag = null; } });
let onCanvasDown = null, onCanvasMove = null, onCanvasUp = null;
function btn(x, y, w, h, label, cb, o) {
  o = o || {}; const hv = hover && hover[0] >= x && hover[0] < x + w && hover[1] >= y && hover[1] < y + h;
  R(x + 1, y + 3, w, h, 'rgba(0,0,0,.5)'); R(x, y, w, h, '#120d1a');
  R(x + 1.5, y + 1.5, w - 3, h - 3, o.col || '#3b3350'); R(x + 1.5, y + 1.5, w - 3, 1.5, 'rgba(255,255,255,.25)'); R(x + 1.5, y + h - 3.5, w - 3, 2, 'rgba(0,0,0,.25)');
  if (hv) R(x + 1.5, y + 1.5, w - 3, h - 3, 'rgba(255,255,255,.1)');
  if (o.sel) box(x - 2, y - 2, w + 4, h + 4, '#ffe26b');
  txt(label, x + w / 2, y + h / 2 + .5, o.size || 8, o.tc || '#fff');
  if (o.sub) txt(o.sub, x + w / 2, y + h - 6, 5, '#e9e2cf');
  btns.push({ x, y, w, h, cb });
}

/* ---------- Layout (Hoch-/Querformat) ---------- */
function fit() { const r = G.getBoundingClientRect(); const d = Math.min(window.devicePixelRatio || 1, 3); const w = Math.max(320, Math.round(r.width * d)); if (T.width !== w) { T.width = w; T.height = Math.round(w * 9 / 16); } }
function layout() {
  const de = document.documentElement, st = document.getElementById('stage'), wr = document.getElementById('wrap'), pd = document.getElementById('pad');
  const vw = window.innerWidth || de.clientWidth || 360, vh = window.innerHeight || de.clientHeight || 0, known = vh >= 160, land = known && vw > vh * 1.15; let w, h, b;
  if (land) { w = Math.min(vw, vh * 16 / 9); h = w * 9 / 16; b = Math.min(vh * .17, 70); wr.style.height = vh + 'px'; st.style.marginTop = Math.max(0, Math.floor((vh - h) / 2)) + 'px'; pd.style.height = ''; }
  else { w = vw; h = w * 9 / 16; b = Math.min(vw * .21, 84); wr.style.height = ''; st.style.marginTop = '0px'; pd.style.height = Math.max(known ? vh - h : 0, 2 * b + 80) + 'px'; }
  st.style.width = Math.floor(w) + 'px'; st.style.height = Math.floor(h) + 'px'; de.style.setProperty('--b', Math.floor(b) + 'px'); de.style.overflow = known ? 'hidden' : '';
  document.body.classList.toggle('land', land); fit();
}
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 250));
try { new ResizeObserver(fit).observe(G); } catch (e) { }
function setTouch() { if (!document.body.classList.contains('touch')) { document.body.classList.add('touch'); layout(); } }
try { if (matchMedia('(pointer:coarse)').matches) setTouch(); } catch (e) { }
addEventListener('touchstart', setTouch, { passive: true });
layout(); setTimeout(layout, 300); setTimeout(layout, 1500);
