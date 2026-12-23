'use strict';
/* ==========================================================
   Szenen: Titel, Auswahl, VS, Ergebnis, Optionen + Hauptschleife
   ========================================================== */
let scene = 'title', sceneT = 0, paused = false;
function setScene(s) {
  scene = s; sceneT = 0; paused = false; onCanvasDown = onCanvasMove = onCanvasUp = null;
  document.body.classList.toggle('fight', s === 'fight'); layout();
  if (s === 'title' || s === 'select' || s === 'vs' || s === 'options' || s === 'result') playSong('menu');
  onEsc = s === 'fight' ? () => { paused = !paused; } : null;
}
const SNOW = Array.from({ length: 70 }, (_, i) => ({ x: (i * 97) % W, y: (i * 53) % H, s: .5 + (i % 3) * .5, v: .25 + (i % 5) * .08 }));
function snow() { for (const f of SNOW) { f.y += f.v; f.x += Math.sin((tick + f.y) * .02) * .2; if (f.y > H) { f.y = -4; f.x = Math.random() * W; } R(f.x, f.y, f.s + .5, f.s + .5, 'rgba(255,255,255,.85)'); } }
function dim(a) { c.fillStyle = `rgba(12,6,28,${a})`; c.fillRect(0, 0, W, H); }
function panel(x, y, w, h, col) { R(x + 2, y + 3, w, h, 'rgba(0,0,0,.4)'); R(x, y, w, h, OUT); R(x + 1.5, y + 1.5, w - 3, h - 3, col || '#2c2440'); R(x + 1.5, y + 1.5, w - 3, 1.5, 'rgba(255,255,255,.12)'); }
function bigSprite(f, x, y, s, face) {
  const m = f.mem[f.act]; blendPose(m.P, f.d.pose(f), .3); m.X = exprFor(f);
  if (f.mem.length > 1) { const p = f.mem[f.act ^ 1], pr = Object.create(f); pr.t = f.t + 37; blendPose(p.P, f.d.pose(pr), .3); p.X = exprFor(pr); const cv2 = renderMember(f, p); c.save(); c.translate(q(x - face * 24 * s * (f.d.sc || 1)), q(y)); c.scale(face * s, s); sprImg(cv2); c.restore(); }
  const cv = renderMember(f, m); c.save(); c.translate(q(x), q(y)); c.scale(face * s, s); sprImg(cv); c.restore();
}

/* ---------- Titel ---------- */
let parade = [], titleFly = null;
function initParade() { parade = ORDER.map((id, i) => { const f = mkFighter(id, -40 - i * 70, 1, 0); f.st = 'walk'; return f; }); }
SCN.title = {
  upd() {
    for (const f of parade) { f.t++; f.walkPh += .2; f.x += .7; if (f.x > W + 60) f.x -= parade.length * 70; if (tick % 2 === 0) animFighter(f); }
    if (!titleFly && sceneT % 900 === 300) titleFly = { x: -40, y: 150, t: 0 };
    if (titleFly) { titleFly.x += 1.3; titleFly.t++; if (titleFly.x > W + 40) titleFly = null; }
  },
  draw() {
    const a = (sceneT / 480 | 0) % ARN.length; c.drawImage(BG[a], 0, 0, W, H); dim(.55);
    if (titleFly) drawFly(titleFly);
    for (const f of parade) { if (f.x > -40 && f.x < W + 40) { E(f.x, GY + 2, f.d.w / 2 + 4, 3, 'rgba(0,0,0,.35)'); const cv = tick % 2 === 0 || !f.mem[0].spr ? renderMember(f, f.mem[f.act]) : f.mem[f.act].spr[0]; if (f.mem.length > 1) { const p = f.mem[f.act ^ 1]; if (tick % 2 === 0 || !p.spr) renderMember(f, p); blit(f, p.spr[0], f.x - 24, f.y); } blit(f, cv, f.x, f.y); } }
    snow(); const bob = Math.sin(sceneT * .05) * 2;
    txt('KONSORTEN', 320, 52 + bob, 34, '#ffe26b', 'center', '#5a2a00');
    txt('KLOPPEREI', 320, 92 + bob, 34, '#ff7fb0', 'center', '#5a0a2a');
    txt('— DAS ULTIMATIVE KUSCHEL-KAMPFSPIEL —', 320, 118, 6, '#e9e2cf');
    const st = load('story', null);
    btn(200, 134, 240, 30, st && st.ch > 0 && st.ch < STORY.length ? 'STORY · WEITER' : 'STORY', () => storyMenu(), { col: '#c94f4f', size: 9, sub: null });
    btn(200, 170, 116, 28, 'GEGEN CPU', () => goSelect('cpu'), { col: '#3f8fd0', size: 7 });
    btn(324, 170, 116, 28, 'ZU ZWEIT', () => goSelect('2p'), { col: '#3f7a4b', size: 7 });
    btn(200, 204, 116, 24, 'TRAINING', () => goSelect('train'), { col: '#8a6a2a', size: 7 });
    btn(324, 204, 116, 24, 'OPTIONEN', () => setScene('options'), { col: '#4a4458', size: 7 });
    if (load('crushFound', 0)) btn(W - 52, H - 42, 40, 30, '🥥', () => startCrush(), { col: '#6b4226', size: 10 });
    if (!document.body.classList.contains('touch')) txt('TASTATUR: A/D LAUFEN · W SPRUNG · S BLOCK · F SCHLAG · G TRITT · H SPEZIAL · T SUPER', 320, 352, 5, '#cfc8dc');
    txt('v5.3 · FROHE WEIHNACHTEN', 8, 352, 5, '#8d86a3', 'left'); txt('FÜR SCHNABSTER ♥', W - 8, 352, 5, '#ff9ec4', 'right');
  },
};
function titleTap(x, y) {
  if (scene === 'title' && titleFly && Math.abs(x - titleFly.x) < 22 && Math.abs(y - (titleFly.y - 10)) < 22) { save('crushFound', 1); S.coin(); startCrush(); return true; }
  const wx = x / cam.z + cam.vx, wy = y / cam.z + cam.vy;
  if (scene === 'fight' && fly && !fly.hit && Math.abs(wx - fly.x) < 24 && Math.abs(wy - (fly.y - 10)) < 24) { fly.hit = 1; save('crushFound', 1); S.coin(); word('GEHEIMNIS GEFUNDEN! 🥥 IM MENÜ', W / 2, 90, '#7ad0e8'); return true; }
  return false;
}

/* ---------- Figurenwahl ---------- */
let sel = { mode: 'cpu', step: 0, picks: [null, null], hov: null };
function goSelect(m) { sel = { mode: m, step: 0, picks: [null, null], hov: null }; setScene('select'); }
const CARDS = { timo: 1, wecker: 1.4, schnabster: 1, schnicksel: 1, schnoedels: 1, piglet: 2, drache: 1.5, pipa: 1.5, piter: 1.5, filippo: 2, stitchster: 1.5, roby: 2, kidbears: 2, velma: 2 };
for (const id in CARDS) CARDS[id] /= (FD[id] && FD[id].sc) || 1;   // Größe steckt jetzt in der Figur selbst
SCN.select = {
  draw() {
    c.drawImage(BG[1], 0, 0, W, H); dim(.8);
    const head = sel.step === 0 ? (sel.mode === '2p' ? 'SPIELER 1: WÄHLE DEINE FIGUR' : 'WÄHLE DEINE FIGUR') : (sel.mode === '2p' ? 'SPIELER 2: WÄHLE DEINE FIGUR' : sel.mode === 'train' ? 'WÄHLE DEINEN SANDSACK' : 'WÄHLE DEINEN GEGNER');
    txt(head, 320, 20, 10, '#ffe26b', 'center', '#5a2a00');
    const cw = 85, ch = 118, unl = (load('story', {}) || {}).done;
    ALL.forEach((id, i) => {
      const x = 11 + (i % 7) * 88.5, y = 36 + ((i / 7) | 0) * 124, d = FD[id];
      if (d.boss && !unl) { R(x + 1, y + 3, cw, ch, 'rgba(0,0,0,.5)'); R(x, y, cw, ch, OUT); R(x + 2, y + 2, cw - 4, ch - 4, '#1d1a26'); txt('?', x + cw / 2, y + 48, 24, '#4a4458'); txt('STORY', x + cw / 2, y + ch - 20, 5, '#7a738c'); txt('DURCHSPIELEN', x + cw / 2, y + ch - 10, 5, '#7a738c'); return; }
      const p1 = sel.picks[0] === id, hv = hover && hover[0] >= x && hover[0] < x + cw && hover[1] >= y && hover[1] < y + ch;
      R(x + 1, y + 3, cw, ch, 'rgba(0,0,0,.5)'); R(x, y, cw, ch, p1 ? '#ffe26b' : hv ? '#8a7aa8' : OUT); R(x + 2, y + 2, cw - 4, ch - 4, hv ? '#3a3052' : '#2c2440'); R(x + 2, y + ch - 22, cw - 4, 20, '#3b3350');
      R(x + 2, y + ch - 36, cw - 4, 14, '#241d36');
      c.save(); c.beginPath(); c.rect(x + 2, y + 2, cw - 4, ch - 24); c.clip();
      const cv = CARD[id], bb = CARDBOX[id];
      if (cv && bb) { const s = Math.min(2, 74 / bb[2], 84 / bb[3]), cxm = bb[0] + bb[2] / 2; c.save(); c.translate(q(x + cw / 2 - cxm * s), q(y + ch - 30)); c.scale(s, s); sprImg(cv); c.restore(); }
      c.restore();
      txt(d.name, x + cw / 2, y + ch - 11, 6, '#fff');
      if (p1) txt('P1', x + 10, y + 10, 6, '#ffe26b');
      btns.push({ x, y, w: cw, h: ch, cb: () => choose(id) });
      if (hv) sel.hov = id;
    });
    const info = FD[sel.hov || sel.picks[0] || 'schnabster'];
    panel(14, 288, 400, 60); txt(info.name, 24, 302, 8, '#ffe26b', 'left');
    txt('SPEZIAL: ' + info.spc.name.toUpperCase(), 24, 318, 6, '#9fd0ff', 'left'); txt('SUPER: ' + info.sup.name, 24, 332, 6, '#ffb36b', 'left'); txt('„' + info.say + '“', 236, 338, 5, '#e9e2cf', 'left');
    const bar = (lbl, v, y) => { txt(lbl, 236, y, 5, '#cfc8dc', 'left'); R(280, y - 3, 120, 6, OUT); R(281, y - 2, 118, 4, '#241a33'); R(281, y - 2, 118 * clamp(v, 0, 1), 4, '#5ccf52'); };
    bar('LEBEN', (info.hp - 60) / 80, 300); bar('TEMPO', (info.sp - 1.6) / 1.6, 312); bar('KRAFT', (info.pow - .8) / .4, 324);
    btn(424, 300, 96, 40, 'ZURÜCK', () => { if (sel.step === 1) { sel.step = 0; sel.picks = [null, null]; } else setScene('title'); }, { size: 7 });
    btn(528, 300, 98, 40, 'ZUFALL', () => choose(pick(ORDER)), { col: '#3f7a4b', size: 7 });
  },
};
function choose(id) { if (sel.step === 0) { sel.picks[0] = id; sel.step = 1; S.pop(); } else { sel.picks[1] = id; vs = { a: rint(0, ARN.length - 1), t: 0, f: [mkFighter(sel.picks[0], 0, 1, 0), mkFighter(id, 0, -1, 1)] }; setScene('vs'); S.sup(); } }

/* ---------- VS ---------- */
let vs = null;
SCN.vs = {
  upd() { for (const f of vs.f) f.t++; },
  draw() {
    c.drawImage(BG[vs.a], 0, 0, W, H); dim(.6);
    const k = ease(Math.min(1, sceneT / 20));
    R(0, 0, W * .5 * k, H, 'rgba(201,79,79,.35)'); R(W - W * .5 * k, 0, W * .5, H, 'rgba(63,143,208,.35)');
    const [A, B] = vs.f, sa = CARDS[A.id] * 1.6, sb = CARDS[B.id] * 1.6;
    bigSprite(A, lerp(-100, 170, k), 270, Math.min(2.5, sa), 1); bigSprite(B, lerp(W + 100, 470, k), 270, Math.min(2.5, sb), -1);
    txt(A.d.name, 170, 290, 11, '#fff'); txt(B.d.name, 470, 290, 11, '#fff');
    txt('VS', 320, 140, 40 + Math.sin(sceneT * .2) * 2, '#ffe26b', 'center', '#5a2a00');
    btn(200, 306, 30, 30, '◀', () => { vs.a = (vs.a + ARN.length - 1) % ARN.length; }, { size: 8 });
    panel(234, 306, 172, 30); txt(ARN[vs.a].n, 320, 321, 6, '#ffe26b');
    btn(410, 306, 30, 30, '▶', () => { vs.a = (vs.a + 1) % ARN.length; }, { size: 8 });
    btn(456, 306, 90, 30, 'LOS!', () => startMatch({ mode: sel.mode, picks: sel.picks.slice(), arena: vs.a, lvl: [0, 1, 2, 4][OPT.diff] }), { col: '#c94f4f', size: 9 });
    btn(94, 306, 90, 30, 'ZURÜCK', () => { sel.step = 1; setScene('select'); }, { size: 7 });
  },
};

/* ---------- Kampf ---------- */
SCN.fight = {
  draw() {
    drawWorld(); drawFightOverlay();
    if (!paused) btn(306, 32, 28, 16, 'II', () => { paused = true; }, { size: 6 });
    if (paused) { dim(.7); txt('PAUSE', 320, 100, 22, '#fff'); btn(220, 130, 200, 30, 'WEITER', () => { paused = false; }, { col: '#3f7a4b' }); btn(220, 168, 200, 30, 'RUNDE NEU', () => { newRound(); paused = false; }); btn(220, 206, 200, 30, match.story ? 'ZUR STORY' : 'ZUM MENÜ', () => match.story ? storyMenu() : setScene('title'), { col: '#6b4a7a' }); }
  },
};

/* ---------- Ergebnis ---------- */
let resF = null;
SCN.result = {
  upd() { if (!resF || resF.id !== match.picks[match.winner]) { resF = mkFighter(match.picks[match.winner], 0, 1, 0); resF.st = 'win'; } resF.t++; },
  draw() {
    c.drawImage(BG[arena], 0, 0, W, H); dim(.6);
    const d = FD[match.picks[match.winner]];
    txt((match.mode === '2p' ? 'SPIELER ' + (match.winner + 1) + ': ' : '') + d.name, 320, 40, 18, '#ffe26b', 'center', '#5a2a00'); txt('GEWINNT!', 320, 72, 14, '#fff');
    E(320, 254, 90, 10, 'rgba(255,226,107,.15)');
    if (resF) bigSprite(resF, 320, 250, Math.min(2.5, CARDS[resF.id] * 1.6), 1);
    bubble(match.quote, 320, 112, 0);
    btn(120, 300, 130, 34, 'NOCHMAL', () => startMatch(Object.assign({}, match, { story: null })), { col: '#c94f4f' });
    btn(260, 300, 130, 34, 'FIGURENWAHL', () => goSelect(match.mode), { size: 7 });
    btn(400, 300, 120, 34, 'MENÜ', () => setScene('title'), { col: '#4a4458' });
  },
};

/* ---------- Optionen ---------- */
const DIFFN = ['LEICHT', 'NORMAL', 'SCHWER', 'PROFI'];
SCN.options = {
  draw() {
    c.drawImage(BG[6], 0, 0, W, H); dim(.75);
    txt('OPTIONEN', 320, 34, 16, '#ffe26b', 'center', '#5a2a00');
    panel(120, 56, 400, 210);
    txt('SCHWIERIGKEIT (GEGEN CPU)', 140, 78, 7, '#fff', 'left');
    DIFFN.forEach((n, i) => btn(140 + i * 92, 88, 86, 26, n, () => { OPT.diff = i; save('opt', OPT); }, { sel: OPT.diff === i, col: OPT.diff === i ? '#c94f4f' : '#3b3350', size: 6 }));
    txt('SOUNDS', 140, 136, 7, '#fff', 'left'); btn(300, 126, 90, 22, OPT.sfx ? 'AN' : 'AUS', () => { OPT.sfx ^= 1; save('opt', OPT); }, { col: OPT.sfx ? '#3f7a4b' : '#5a3a3a', size: 7 });
    txt('MUSIK', 140, 164, 7, '#fff', 'left'); btn(300, 154, 90, 22, OPT.music ? 'AN' : 'AUS', () => { OPT.music ^= 1; save('opt', OPT); }, { col: OPT.music ? '#3f7a4b' : '#5a3a3a', size: 7 });
    txt('STORY-FORTSCHRITT', 140, 192, 7, '#fff', 'left'); btn(300, 182, 180, 22, 'ZURÜCKSETZEN', () => { if (sceneT - (OPT._rt || -999) < 120) { save('story', null); OPT._rt = -999; S.ko(); } else { OPT._rt = sceneT; } }, { col: '#6a2a2a', size: 6 });
    if (sceneT - (OPT._rt || -999) < 120) txt('NOCHMAL TIPPEN ZUM BESTÄTIGEN', 390, 212, 5, '#ffb0a0');
    btn(140, 224, 176, 24, 'SO WIRD GESPIELT', () => { howBack = 'options'; setScene('howto'); }, { col: '#3f6a9a', size: 6 });
    btn(324, 224, 176, 24, 'SPIELSTAND SICHERN', () => saveDialog(), { col: '#8a6a2a', size: 6 });
    btn(260, 284, 120, 30, 'ZURÜCK', () => setScene('title'), { col: '#3f7a4b' });
  },
};

/* ---------- So wird gespielt ---------- */
let howBack = 'title', howNext = null;
SCN.howto = {
  draw() {
    c.drawImage(BG[0], 0, 0, W, H); dim(.82);
    txt('SO WIRD GESPIELT', 320, 24, 14, '#ffe26b', 'center', '#5a2a00');
    const rows = [['◀ ▶', '#3b3350', 'LAUFEN'], ['▲', '#3b3350', 'SPRINGEN'], ['▼', '#3b3350', 'BLOCKEN (HALTEN) – SCHNABSTER SETZT DABEI DIE KOPFHÖRER AUF'], ['SCHLAG', '#c94f4f', 'SCHNELL, KURZE REICHWEITE'], ['TRITT', '#d98a2b', 'STÄRKER, TRIFFT AUCH KLEINE KONSORTEN'], ['SPEZIAL', '#3f8fd0', 'EIGENE ATTACKE JEDER FIGUR (KURZE PAUSE DANACH)'], ['SUPER', '#e8b923', 'WENN DIE GELBE LEISTE VOLL IST: RIESEN-ATTACKE!']];
    rows.forEach(([k, col, t], i) => { const y = 46 + i * 30; R(60, y, 90, 24, OUT); R(61.5, y + 1.5, 87, 21, col); txt(k, 105, y + 12.5, 7, col === '#e8b923' ? '#2a1c00' : '#fff', 'center', col === '#e8b923' ? 0 : undefined); txt(t, 166, y + 12.5, 7, '#fff', 'left'); });
    txt('KOMBO: SCHLAG · SCHLAG · TRITT – IN DER LUFT GEHT SCHLAG ODER TRITT', 320, 262, 6, '#9fd0ff');
    if (!document.body.classList.contains('touch')) txt('TASTATUR: A/D · W · S · F · G · H · T   (SPIELER 2: PFEILE · I · O · P · U)', 320, 278, 5, '#cfc8dc');
    else txt('DAUMEN-STICK LINKS: ZIEHEN = LAUFEN · HOCH = SPRUNG · RUNTER = BLOCK', 320, 278, 5, '#ffe26b');
    btn(240, 296, 160, 32, howNext ? 'LOS GEHT’S!' : 'ZURÜCK', () => { if (howNext) { const n = howNext; howNext = null; n(); } else setScene(howBack); }, { col: '#c94f4f' });
  },
};

/* ---------- Hauptschleife ---------- */
let lastTs = 0, acc = 0;
function step() {
  tick++; sceneT++;
  if (scene === 'fight') { if (!paused) fightStep(); }
  else if (SCN[scene] && SCN[scene].upd) SCN[scene].upd();
  anyTap = false;
}
function draw() {
  btns = []; tc.clearRect(0, 0, T.width, T.height);
  c.setTransform(SS, 0, 0, SS, 0, 0); c.imageSmoothingEnabled = false; c.fillStyle = '#120e1a'; c.fillRect(0, 0, W, H);
  SCN[scene].draw();
}
let slowN = 0;
function frame(ts) {
  const dt = Math.min(100, ts - lastTs); lastTs = ts;
  if (SS > 2 || !hdSlow) { slowN = dt > 20 ? slowN + 1 : Math.max(0, slowN - .5); if (slowN > 70) { if (SS > 2) { SS = 2; SPR = 2; G.width = W * 2; G.height = H * 2; buildIcons(); if (scene === 'fight') pickSpecs(); } else hdSlow = 1; slowN = 0; } }
  acc += dt; let n = 0;
  while (acc >= 16.667 && n < 4) { step(); acc -= 16.667; n++; }
  if (n === 4) acc = 0;
  try { draw(); } catch (e) { MSG.style.zIndex = 5; MSG.textContent = 'Fehler: ' + e.message; throw e; }
  musicTick(); requestAnimationFrame(frame);
}
G.addEventListener('pointerdown', e => { const [x, y] = gpos(e); titleTap(x, y); }, true);

function boot() {
  buildBG(); buildIcons(); initParade(); MSG.textContent = ''; setScene('title');
  requestAnimationFrame(t => { lastTs = t; requestAnimationFrame(frame); });
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('10px "Press Start 2P"'), document.fonts.load('10px "Rye"'), document.fonts.load('10px "Silkscreen"')]).then(() => buildBG()).catch(() => { });
}
window.__kk = {
  get scene() { return scene; }, get fs() { return fs; }, get phase() { return phase; }, get match() { return match; },
  start(a, b, ar, m) { startMatch({ mode: m || 'cpu', picks: [a, b], arena: ar || 0, lvl: 2 }); },
  skip() { pt = 200; }, setScene, result(w) { match.winner = w; match.quote = 'Test'; setScene('result'); },
  sim(a, b, n, lvl) { return simRun(a, b, n, lvl); }, story: () => STORY, goStory: i => storyStart(i),
};
boot();

/* ---------- Spielstand als Code sichern und laden ---------- */
const A2HS = (() => { try { return /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone && window.top === window; } catch (e) { return false; } })();
if (A2HS && !load('a2hs', 0)) window.addEventListener('load', () => {   // einmaliger Hinweis auf dem iPhone im Browser
  const b = document.createElement('div');
  b.style.cssText = 'position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:90;background:#2a2140;border:3px solid #0d0a14;border-radius:8px;padding:12px 12px 12px 14px;color:#f2eefc;font:13px/1.45 ui-sans-serif,system-ui,-apple-system,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 5px 0 #0d0a14';
  b.innerHTML = '<div style="flex:1"><b style="color:#ffe26b">Tipp:</b> Unten auf das Teilen-Symbol tippen und „Zum Home-Bildschirm“ wählen. Dann startet das Spiel wie eine App, und der Spielstand geht nicht so leicht verloren.</div><button style="font:inherit;padding:9px 12px;border-radius:6px;border:2px solid #0d0a14;background:#3f7a4b;color:#fff">OK</button>';
  for (const ev of ['pointerdown', 'touchstart', 'mousedown']) b.addEventListener(ev, e => e.stopPropagation());
  b.querySelector('button').addEventListener('click', () => { save('a2hs', 1); b.remove(); });
  document.body.appendChild(b);
});
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { }
function saveCode() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('kk2-') === 0) o[k.slice(4)] = localStorage.getItem(k); } } catch (e) { } return 'KK1-' + btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
function loadCode(str) {
  str = (str || '').replace(/\s+/g, ''); if (str.indexOf('KK1-') !== 0) return false;
  try { const o = JSON.parse(decodeURIComponent(escape(atob(str.slice(4))))); if (!o || typeof o !== 'object') return false; let n = 0;
    for (const k in o) { if (!/^[A-Za-z]+$/.test(k) || typeof o[k] !== 'string') continue; JSON.parse(o[k]); localStorage.setItem('kk2-' + k, o[k]); n++; } return n > 0; } catch (e) { return false; }
}
function saveDialog() {
  if (document.getElementById('savedlg')) return;
  const d = document.createElement('div'); d.id = 'savedlg';
  d.style.cssText = 'position:fixed;inset:0;z-index:99;background:rgba(8,5,16,.86);display:flex;align-items:center;justify-content:center;padding:14px;font-family:ui-monospace,Menlo,Consolas,monospace';
  d.innerHTML = '<div style="background:#2a2140;border:3px solid #0d0a14;border-radius:8px;max-width:460px;width:100%;padding:16px;color:#f2eefc;box-shadow:0 6px 0 #0d0a14">' +
    '<div style="font-size:15px;font-weight:700;color:#ffe26b;margin-bottom:8px">Spielstand sichern</div>' +
    '<div style="font-size:12px;line-height:1.5;color:#cfc8dc;margin-bottom:10px">Der Spielstand liegt nur auf diesem Gerät. Mit diesem Code kannst du ihn aufheben (zum Beispiel in den Notizen) und später hier wieder einfügen.</div>' +
    '<textarea id="savetxt" rows="5" spellcheck="false" autocapitalize="off" autocomplete="off" style="width:100%;box-sizing:border-box;background:#150f22;color:#e9e4f2;border:2px solid #4a4068;border-radius:6px;padding:8px;font:12px/1.4 ui-monospace,Menlo,Consolas,monospace;word-break:break-all"></textarea>' +
    '<div id="savemsg" style="min-height:18px;font-size:12px;color:#9be8a8;margin:8px 0"></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px"><button data-a="copy">Code kopieren</button><button data-a="load">Eingefügten Code laden</button><button data-a="close">Schließen</button></div></div>';
  document.body.appendChild(d);
  const ta = d.querySelector('#savetxt'), msg = d.querySelector('#savemsg'), mine = saveCode(); ta.value = mine; let armed = 0;
  d.querySelectorAll('button').forEach(b => { b.style.cssText = 'font:inherit;font-size:13px;padding:10px 12px;border-radius:6px;border:2px solid #0d0a14;background:' + (b.dataset.a === 'copy' ? '#3f7a4b' : b.dataset.a === 'load' ? '#8a6a2a' : '#4a4458') + ';color:#fff;cursor:pointer;touch-action:manipulation'; });
  const say = (t, bad) => { msg.textContent = t; msg.style.color = bad ? '#ffb0a0' : '#9be8a8'; };
  for (const ev of ['keydown', 'keyup', 'pointerdown', 'touchstart', 'mousedown']) d.addEventListener(ev, e => e.stopPropagation());
  d.addEventListener('click', e => {
    const a = e.target && e.target.dataset && e.target.dataset.a; if (!a) return;
    if (a === 'close') { d.remove(); return; }
    if (a === 'copy') { ta.value = mine; ta.focus(); ta.select(); const ok = () => say('Kopiert. Füge den Code zum Beispiel in deine Notizen ein.'); try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(mine).then(ok, () => { try { document.execCommand('copy'); ok(); } catch (x) { say('Bitte den Code von Hand markieren und kopieren.', 1); } }); else { document.execCommand('copy'); ok(); } } catch (x) { say('Bitte den Code von Hand markieren und kopieren.', 1); } return; }
    if (a === 'load') { const v = ta.value.replace(/\s+/g, ''); if (v === mine) { say('Das ist der aktuelle Spielstand. Füge erst den gesicherten Code ins Feld ein.', 1); return; } if (v.indexOf('KK1-') !== 0) { say('Das sieht nicht nach einem Spielstand-Code aus.', 1); return; }
      if (!armed) { armed = 1; say('Der jetzige Spielstand wird ersetzt. Zum Bestätigen noch einmal tippen.', 1); return; }
      if (loadCode(v)) { say('Geladen. Das Spiel startet neu …'); setTimeout(() => location.reload(), 700); } else { armed = 0; say('Der Code ist unvollständig oder beschädigt.', 1); } }
  });
}
