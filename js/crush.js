'use strict';
/* ==========================================================
   Easter Egg: „Konsorten Crush“ (drei gleiche in eine Reihe)
   ========================================================== */
const CR_IDS = ['piglet', 'drache', 'pipa', 'piter', 'filippo', 'velma'];
const CR_COL = ['#f2adc0', '#ecb84a', '#ff8fc4', '#6fd8c8', '#d8a878', '#f3c84e'];
const CRW = 8, CRH = 7, CS = 34, CX0 = 184, CY0 = 66;
let cr = null;
function startCrush() { cr = { g: [], off: [], sel: null, score: 0, moves: 25, combo: 0, busy: 0, best: load('crushBest', 0), msg: null, msgT: 0, pop: [] }; for (let y = 0; y < CRH; y++) { cr.g.push([]); cr.off.push([]); for (let x = 0; x < CRW; x++) { let v; do v = rint(0, 5); while ((x > 1 && cr.g[y][x - 1] === v && cr.g[y][x - 2] === v) || (y > 1 && cr.g[y - 1][x] === v && cr.g[y - 2][x] === v)); cr.g[y].push(v); cr.off[y].push(-(CRH - y) * CS - 40); } } setScene('crush'); playSong('menu'); onCanvasDown = crDown; onCanvasUp = crUp; }
function crCell(x, y) { const cx = Math.floor((x - CX0) / CS), cy = Math.floor((y - CY0) / CS); return cx >= 0 && cx < CRW && cy >= 0 && cy < CRH ? [cx, cy] : null; }
function crDown(x, y) { if (!cr || cr.busy || cr.moves <= 0) return false; const p = crCell(x, y); if (!p) return false; if (cr.sel && Math.abs(cr.sel[0] - p[0]) + Math.abs(cr.sel[1] - p[1]) === 1) { crSwap(cr.sel, p); cr.sel = null; } else { cr.sel = p; S.pop(); } return true; }
function crUp(d) { if (!cr || cr.busy || !cr.sel) return; const dx = d.x - d.x0, dy = d.y - d.y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < 14) return; const p = cr.sel, t = Math.abs(dx) > Math.abs(dy) ? [p[0] + Math.sign(dx), p[1]] : [p[0], p[1] + Math.sign(dy)]; if (t[0] >= 0 && t[0] < CRW && t[1] >= 0 && t[1] < CRH) { crSwap(p, t); cr.sel = null; } }
function crFind() { const m = []; for (let y = 0; y < CRH; y++) m.push(new Array(CRW).fill(0)); let n = 0, best = 0;
  for (let y = 0; y < CRH; y++) for (let x = 0; x < CRW;) { let k = x; while (k < CRW && cr.g[y][k] === cr.g[y][x] && cr.g[y][x] >= 0) k++; if (k - x >= 3) { for (let i = x; i < k; i++) m[y][i] = 1; n++; best = Math.max(best, k - x); } x = k > x ? k : x + 1; }
  for (let x = 0; x < CRW; x++) for (let y = 0; y < CRH;) { let k = y; while (k < CRH && cr.g[k][x] === cr.g[y][x] && cr.g[y][x] >= 0) k++; if (k - y >= 3) { for (let i = y; i < k; i++) m[i][x] = 1; n++; best = Math.max(best, k - y); } y = k > y ? k : y + 1; }
  return n ? { m, best } : null; }
function crSwap(a, b) {
  const g = cr.g, t = g[a[1]][a[0]]; g[a[1]][a[0]] = g[b[1]][b[0]]; g[b[1]][b[0]] = t;
  if (!crFind()) { const t2 = g[a[1]][a[0]]; g[a[1]][a[0]] = g[b[1]][b[0]]; g[b[1]][b[0]] = t2; S.blk(); cr.shake = 10; return; }
  cr.moves--; cr.combo = 0; cr.busy = 1; crResolve();
}
function crResolve() {
  const f = crFind(); if (!f) { cr.busy = 0; if (cr.moves <= 0) { if (cr.score > cr.best) { cr.best = cr.score; save('crushBest', cr.score); cr.newBest = 1; } } return; }
  cr.combo++; let cnt = 0;
  for (let y = 0; y < CRH; y++) for (let x = 0; x < CRW; x++) if (f.m[y][x]) { cnt++; cr.pop.push({ x: CX0 + x * CS + CS / 2, y: CY0 + y * CS + CS / 2, v: cr.g[y][x], t: 0 }); cr.g[y][x] = -1; }
  cr.score += cnt * 10 * cr.combo + (f.best >= 5 ? 100 : f.best === 4 ? 40 : 0);
  if (f.best >= 5) crMsg('MEGA-KONSORTE!'); else if (f.best === 4) crMsg('SUPER!'); else if (cr.combo >= 3) crMsg(cr.combo + 'x KETTE!'); else if (cr.combo === 2) crMsg(pick(['LECKER!', 'BÄM!', 'PROST!', 'MAMMA MIA!']));
  S.coin();
  for (let x = 0; x < CRW; x++) { let w = CRH - 1; for (let y = CRH - 1; y >= 0; y--) if (cr.g[y][x] >= 0) { const v = cr.g[y][x]; cr.g[y][x] = -1; cr.g[w][x] = v; cr.off[w][x] = (y - w) * CS; w--; } for (let y = w; y >= 0; y--) { cr.g[y][x] = rint(0, 5); cr.off[y][x] = -(w + 1) * CS - 10; } }
  cr.wait = 22;
}
function crMsg(s) { cr.msg = s; cr.msgT = 60; }
SCN.crush = {
  upd() {
    if (!cr) return;
    for (let y = 0; y < CRH; y++) for (let x = 0; x < CRW; x++) { const o = cr.off[y][x]; if (o < 0) cr.off[y][x] = Math.min(0, o + 6); }
    if (cr.wait > 0 && --cr.wait === 0) crResolve();
    for (let i = cr.pop.length - 1; i >= 0; i--) if (++cr.pop[i].t > 18) cr.pop.splice(i, 1);
    if (cr.msgT > 0) cr.msgT--; if (cr.shake > 0) cr.shake--;
  },
  draw() {
    c.drawImage(BG[4], 0, 0, W, H); dim(.55);
    txt('KONSORTEN CRUSH', 320, 22, 14, '#7ad0e8', 'center', '#0a2a3a'); txt('GEHEIMES MINISPIEL · DREI GLEICHE IN EINE REIHE', 320, 42, 5, '#e9e2cf');
    panel(CX0 - 6, CY0 - 6, CRW * CS + 12, CRH * CS + 12, '#1d2a3a');
    const sk = cr.shake ? Math.sin(cr.shake * 2) * 2 : 0;
    for (let y = 0; y < CRH; y++) for (let x = 0; x < CRW; x++) {
      const v = cr.g[y][x], px = CX0 + x * CS + sk, py = CY0 + y * CS + cr.off[y][x];
      R(CX0 + x * CS + 1, CY0 + y * CS + 1, CS - 2, CS - 2, (x + y) % 2 ? '#24344a' : '#2a3c54');
      if (v < 0 || py < CY0 - CS) continue;
      const sel = cr.sel && cr.sel[0] === x && cr.sel[1] === y, b = sel ? Math.sin(tick * .3) * 1.5 : 0;
      R(px + 3, py + 3 + b, CS - 6, CS - 6, OUT); R(px + 4, py + 4 + b, CS - 8, CS - 8, CR_COL[v]); R(px + 4, py + 4 + b, CS - 8, 2, 'rgba(255,255,255,.35)');
      const ic = ICON[CR_IDS[v]]; if (ic) c.drawImage(ic, px + 5, py + 5 + b, CS - 10, CS - 10);
      if (sel) box(px + 1, py + 1 + b, CS - 2, CS - 2, '#ffe26b');
    }
    for (const p of cr.pop) { const k = p.t / 18; c.globalAlpha = 1 - k; E(p.x, p.y, 10 + k * 14, 10 + k * 14, CR_COL[p.v]); for (let i = 0; i < 6; i++) { const a = i * 1.05; R(p.x + Math.cos(a) * k * 24, p.y + Math.sin(a) * k * 24, 2, 2, '#fff'); } c.globalAlpha = 1; }
    panel(20, 70, 150, 120); txt('PUNKTE', 95, 88, 7, '#cfc8dc'); txt(String(cr.score), 95, 108, 14, '#ffe26b'); txt('ZÜGE', 95, 134, 7, '#cfc8dc'); txt(String(cr.moves), 95, 154, 14, cr.moves <= 5 ? '#ff6a5a' : '#fff'); txt('REKORD ' + cr.best, 95, 178, 6, '#9fd0ff');
    panel(470, 70, 150, 120); txt('SO GEHT’S:', 545, 88, 6, '#ffe26b'); ['TIPPE EINE FIGUR AN,', 'DANN EINE DANEBEN –', 'ODER WISCHE.', '3 GLEICHE = PUNKTE!', '4 = SUPER, 5 = MEGA'].forEach((l, i) => txt(l, 545, 106 + i * 14, 5, '#e9e2cf'));
    if (cr.msgT > 0) txt(cr.msg, 320, 180 - (60 - cr.msgT) * .4, 16, '#ffe26b', 'center', '#5a2a00');
    if (cr.moves <= 0 && !cr.busy) { dim(.6); txt('KEINE ZÜGE MEHR!', 320, 130, 16, '#fff'); txt(cr.score + ' PUNKTE' + (cr.newBest ? ' · NEUER REKORD!' : ''), 320, 160, 9, '#ffe26b'); btn(200, 190, 110, 30, 'NOCHMAL', () => startCrush(), { col: '#c94f4f' }); btn(330, 190, 110, 30, 'MENÜ', () => setScene('title')); }
    else btn(20, 310, 100, 28, 'MENÜ', () => setScene('title'), { size: 7 });
  },
};
