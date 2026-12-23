'use strict';
/* ==========================================================
   Kampf-Engine: Figuren, Treffer, Effekte, KI, Runden, Zeichnen
   ========================================================== */
const SPW = HD.LW, SPH = HD.LH, SPAX = HD.AX, SPAY = HD.AY; // Sprite-Leinwand (logisch), Anker = Füße
const GRAV = .42;
let fs = [], ents = [], parts = [], phase = 'intro', pt = 0, timer = 0, shakeV = 0, hitstop = 0, freeze = 0, cut = null, slowmo = 0;
let darkT = 0, flashT = 0, flashCol = '#fff', winner = -1, round = 1, wins = [0, 0], arena = 0, koText = 'K.O.!', fly = null, flyAt = 0;
let match = { mode: 'cpu', picks: [null, null], lvl: 1, story: null };
let SIM = false, simStats = null;

/* ---------- Figur anlegen ---------- */
function mkMember(who) { return { who, P: {}, X: {}, spr: null, hide: 0 }; }
function mkFighter(id, x, face, pi, o) {
  o = o || {}; const d = FD[id];
  const f = {
    id, d, x, y: GY, vx: 0, vy: 0, face, pi, hp: d.hp * (o.hpMul || 1), maxhp: d.hp * (o.hpMul || 1), hpS: 0, sup: 0, st: 'idle', n: 0, t: rint(0, 99), blinkOff: rint(0, 200),
    cd: 0, hitDone: false, inv: 0, inp: mk(), prev: mk(), ai: null, land: 0, flash: 0, love: 0, ink: 0, marks: 0, sleep: 0, sore: 0, combo: 0, chain: 0, comboN: 0, comboT: 0,
    walkPh: 0, pow: o.pow || 1, defMul: o.defMul || 1, act: 0, tagOff: 0, hide: 0, koT: 0, trail: [], airAtk: 0, bs: 0, lvl: o.lvl || 0,
  };
  f.hpS = f.hp;
  f.mem = d.duo ? d.duo.map(mkMember) : [mkMember(d.who || id)];
  for (const m of f.mem) { m.P = d.pose(f); m.X = exprFor(f); }
  return f;
}

/* ---------- Effekte ---------- */
function spawn(e) { e.t = e.t || 0; e.rot = e.rot || 0; ents.push(e); return e; }
function spark(x, y, col, n) { if (SIM) return; for (let i = 0; i < n; i++) parts.push({ x, y, vx: rnd(-3.2, 3.2), vy: rnd(-3.6, 1), life: rint(10, 22), col, sz: Math.random() < .4 ? 2 : 1 }); }
function word(s, x, y, col) { if (SIM) return; parts.push({ w: s, x: clamp(x, 50, W - 50), y: Math.max(70, y), vx: 0, vy: -.6, life: 38, col: col || '#ffe26b' }); }
function shake(n) { if (!SIM) shakeV = Math.max(shakeV, n); }
function flashScr(col, n) { if (!SIM) { flashCol = col; flashT = n; } }
function setDark(n) { darkT = n; }
const WORDS = ['BÄM!', 'ZACK!', 'UFF!', 'AUA!', 'KLATSCH!', 'PENG!', 'WUMMS!'];

function opp(f) { return fs[0] === f ? fs[1] : fs[0]; }
function melee(f, o, rg, band) {
  if (o.hide || o.st === 'ko') return false;
  const fx = f.x + (f.tagOff || 0), front = fx + f.face * f.d.w / 2, reach = front + f.face * rg;
  const b0 = Math.min(fx, reach), b1 = Math.max(fx, reach), ol = o.x - o.d.w / 2, or = o.x + o.d.w / 2;
  if (or < b0 || ol > b1) return false;
  const top = f.y - f.d.h * (band ? band[0] : 1.15), bot = f.y - f.d.h * (band ? band[1] : 0) + 4;
  return top < o.y && bot > o.y - o.d.h;
}
function damage(o, a, dmg, kb, opt) {
  opt = opt || {};
  if (!o || o.st === 'ko' || (phase !== 'play' && !opt.force)) return null;
  if (o.inv > 0 && !opt.pierce) return null;
  const sx = opt.src != null ? opt.src : (a ? a.x : o.x - o.face), dir = Math.sign(o.x - sx) || (a ? a.face : 1);
  dmg *= o.defMul;
  if (o.st === 'block' && !opt.unblock && o.face === -dir) {
    const ch = dmg * (opt.chip ? .3 : .15); o.hp = Math.max(1, o.hp - ch); o.vx = dir * 1.6 * (kb > 3 ? 1.5 : 1); o.bs = 8;
    S.blk(); spark(o.x - dir * o.d.w / 2, o.y - o.d.h * .6, '#bfe8ff', 5); if (o.d.id === 'schnabster' && Math.random() < .35) word('RUHE!', o.x, o.y - o.d.h - 14, '#bfe8ff'); o.sup = Math.min(100, o.sup + 3); if (a) a.sup = Math.min(100, a.sup + 1);
    if (SIM && a) simStats.blk[a.pi]++;
    return 'block';
  }
  if (a) { a.chain = (o.st === 'hit' || o.st === 'stun') ? a.chain + 1 : 1; if (a.chain >= 3 && !opt.unblock) dmg *= Math.max(.55, 1 - (a.chain - 2) * .12); }
  o.hp -= dmg; o.flash = 4; o.chain = 0; o.combo = 0; o.hitDone = true;
  if (o.st === 'spc' || o.st === 'sup') { o.reach = 0; o.hide = 0; o.dive = 0; o.shadowX = null; o.air = 0; for (const m of o.mem) m.hide = 0; }
  if (opt.stun) { o.st = 'stun'; o.n = opt.stun; o.sleep = opt.sleep ? opt.stun : 0; }
  else { o.st = 'hit'; o.n = opt.hs || 14; }
  o.vx = dir * kb / o.d.wt;
  if (kb > 3.5 && o.y >= GY) { o.vy = -2.8; o.y -= 1; }
  if (opt.love) o.love = opt.love;
  if (a) { a.sup = Math.min(100, a.sup + dmg * 1.05); a.comboN = (a.comboT > 0 ? a.comboN : 0) + 1; a.comboT = 70; }
  o.sup = Math.min(100, o.sup + dmg * .75);
  shake(Math.min(9, 2 + dmg * .4)); hitstop = Math.max(hitstop, dmg > 7 ? 6 : 3); specExc = 40; if (!SIM && dmg >= 8) cam.z = Math.min(1.7, cam.z + .07);
  if (dmg >= 9) S.big(); else S.hit();
  spark(o.x, o.y - o.d.h * .55, '#fff36b', 6 + (dmg | 0)); spark(o.x, o.y - o.d.h * .55, '#fff', 3);
  if (!SIM) parts.push({ burst: 1, x: o.x - dir * o.d.w * .25, y: o.y - o.d.h * .55, life: 8, life0: 8, s: 6 + dmg * 1.2, vx: 0, vy: 0 });
  const w = opt.word || (o.d.id === 'schnabster' && dmg >= 7 && Math.random() < .4 ? 'MON DIEU!' : a && a.d.id === 'schnabster' && dmg >= 7 && Math.random() < .35 ? 'ISCH BITTE DISCH!' : dmg >= 7 ? pick(WORDS) : null); if (w) word(w, o.x + rnd(-8, 8), o.y - o.d.h - 14);
  if (SIM && a) { simStats.dmg[a.pi] += dmg; const by = simStats.by || (simStats.by = [{}, {}]); by[a.pi][a.st] = (by[a.pi][a.st] || 0) + dmg; }
  if (o.hp <= 0) {
    if (opt.noKo) o.hp = 1;
    else if (o.d.snooze && !o.snoozed) { o.snoozed = 1; o.hp = o.maxhp * .3; o.st = 'stun'; o.n = 75; o.sleep = 75; o.vx = dir * 2; word('SCHLUMMERTASTE! NOCH 5 MINUTEN …', o.x, o.y - o.d.h - 24, '#bfe0ff'); flashScr('#bfe0ff', 6); if (!SIM) S.glass(); }
    else { o.hp = 0; o.st = 'ko'; o.vy = -5.5; o.vx = dir * 3.4; o.y -= 1; o.koT = 0; hitstop = 14; shake(12); S.ko(); slowmo = 40; flashScr('#fff', 8); }
  }
  return 'hit';
}

/* ---------- Figur pro Frame ---------- */
function startSuper(f) { f.sup = 0; f.st = 'sup'; f.n = 0; f.hitDone = false; f.vx = 0; f.inv = 30; if (!SIM) { freeze = 46; cut = { f, name: f.d.sup.name }; S.sup(); } }
function upd(f, o) {
  const d = f.d, k = f.inp, p = f.prev, pr = n => k[n] && !p[n];
  f.t++; f.idleT = f.st === 'idle' ? (f.idleT || 0) + 1 : 0; if (f.cd > 0) f.cd--; if (f.inv > 0) f.inv--; if (f.land > 0) f.land--; if (f.flash > 0) f.flash--; if (f.love > 0) f.love--; if (f.ink > 0) f.ink--; if (f.sore > 0) f.sore--; if (f.boost > 0) { f.boost--; if (!SIM && f.t % 5 === 0) parts.push({ x: f.x + rnd(-8, 8), y: f.y - rnd(4, f.d.h), vx: -f.face * 1.5, vy: 0, life: 10, col: '#ff9a8a', sz: 1.5 }); }
  if (f.comboT > 0) f.comboT--; else f.comboN = 0;
  if (!SIM && f.d.id === 'pipa' && f.st === 'idle' && f.idleT % 300 === 255 && (o.d.id === 'schnabster' || o.d.id === 'schnicksel')) word('*SIDE-EYE*', f.x, f.y - f.d.h - 14, '#ff9ec4');
  if (!SIM && f.d.id === 'schnabster' && f.st === 'idle' && f.idleT % 300 === 255 && o.d.id === 'pipa') word('*SIDE-EYE ZURÜCK*', f.x, f.y - f.d.h - 14, '#d9b3ff');
  if (!SIM && ((f.st === 'idle' && f.idleT % 300 > 250) || f.st === 'win') && f.t % 14 === 0 && ((f.d.duo && f.d.cls === 'human') || f.d.id === 'roby')) parts.push({ x: f.x + (f.d.duo ? -f.face * 12 : f.face * 14), y: f.y - f.d.h * .8, vx: rnd(-.3, .3), vy: -.7, life: 34, heart: 1 });
  const gr = f.y >= GY, st = f.st;
  if (st === 'ko') { if (gr) { f.vx *= .8; f.koT++; } }
  else if (st === 'win' || st === 'intro') { f.vx *= .7; }
  else if (st === 'hit' || st === 'stun') {
    f.n--; if (gr) f.vx *= .85;
    if (st === 'stun' && f.t % 16 === 0 && !SIM) parts.push(f.sleep > 0 ? { zz: 1, x: f.x + rnd(-4, 4), y: f.y - f.d.h - 4, vx: .4, vy: -.6, life: 40 } : { star: 1, x: f.x + rnd(-10, 10), y: f.y - f.d.h - 6, vx: rnd(-.5, .5), vy: -.3, life: 26 });
    if (f.n <= 0 && gr) { f.st = 'idle'; f.sleep = 0; }
  }
  else if (st === 'block') { f.vx *= .7; if (f.bs > 0) f.bs--; else if (!k.d || !gr) f.st = 'idle'; }
  else if (st === 'punch' || st === 'kick' || st === 'akick') {
    const A = st === 'punch' ? d.atk.P : st === 'kick' ? d.atk.K : d.atk.AK; f.n++;
    if (gr && st !== 'akick') f.vx *= .7;
    if (f.n === A.s) S.whiff();
    if (f.n > A.s && f.n <= A.s + A.a && !f.hitDone && melee(f, o, A.rg * (1 + ((d.sc || 1) - 1) * .45), A.band)) { f.hitDone = true; damage(o, f, A.dm * f.pow * (f.combo === 1 ? 1.1 : f.combo >= 2 ? 1.2 : 1), A.kb * (f.combo >= 2 ? 1.4 : 1), { hs: A.hs }); }
    if (f.hitDone && f.n >= A.s + A.a - 1 && f.st !== 'akick') {
      if (st === 'punch' && pr('a') && f.combo < 1) { f.combo++; f.n = 0; f.hitDone = false; }
      else if (st === 'punch' && pr('b')) { f.st = 'kick'; f.n = 0; f.hitDone = false; f.combo = 2; }
    }
    if (f.st === st && f.n >= A.s + A.a + A.r) { f.st = gr ? 'idle' : 'jump'; f.combo = 0; }
    if (st === 'akick' && gr && f.n > 2) { f.st = 'idle'; f.land = 5; }
  }
  else if (st === 'spc') { f.n++; if (d.spc.run(f, o, f.n)) { f.st = f.y >= GY ? 'idle' : 'jump'; f.reach = 0; } }
  else if (st === 'dash') { f.n++; if (d.spc.run(f, o, f.n)) f.st = 'idle'; }
  else if (st === 'sup') { f.n++; if (d.sup.run(f, o, f.n)) { f.st = f.y >= GY ? 'idle' : 'jump'; f.hide = 0; f.shadowX = null; f.dive = 0; f.air = 0; } }
  else {
    if (gr && !o.hide) f.face = o.x >= f.x ? 1 : -1;
    if (d.fly) { if (gr) f.flyT = 85; if (f.flying > 0) f.flying--; }
    const mv = (k.r ? 1 : 0) - (k.l ? 1 : 0), sp = d.sp * (f.love > 0 ? .75 : 1) * (f.boost > 0 ? 1.3 : 1);
    if (gr) {
      if (k.d) { f.st = 'block'; f.vx = 0; }
      else { f.vx = mv * sp * (mv === -f.face ? .85 : 1); f.st = mv ? 'walk' : 'idle'; if (mv) { f.walkPh += .22 * sp / 2.3; if (!SIM && f.t % 13 === 0) puff(f.x - mv * d.w * .3, GY - 1, 1); } }
      if (pr('u') && f.st !== 'block') { f.vy = -d.jp; f.y -= 1; f.st = 'jump'; f.vx = mv * sp * 1.15; f.airAtk = 0; S.jump(); }
    } else { f.vx = clamp(f.vx + mv * .12, -d.sp * 1.2, d.sp * 1.2);
      if (d.fly && k.u && !f.isAI) { if (f.flyT > 0) { f.vy = f.y > GY - 112 ? Math.max(-2.7, f.vy - 1.05) : Math.min(f.vy, -GRAV); f.flyT--; f.flying = 8; if (!SIM && f.t % 12 === 0) S.whiff(); } else if (f.vy > 1.2) { f.vy = 1.2; f.flying = 8; } } }
    if (pr('x') && f.sup >= 100 && gr) startSuper(f);
    else if (pr('s') && f.cd <= 0 && gr) { f.cd = d.spc.cd; f.n = 0; f.hitDone = false; f.st = 'spc'; f.vx = 0; S.spc(); }
    else if (pr('a') || pr('b')) {
      if (gr) { f.st = pr('a') ? 'punch' : 'kick'; f.n = 0; f.hitDone = false; f.combo = 0; }
      else if (!f.airAtk) { f.st = 'akick'; f.n = 0; f.hitDone = false; f.airAtk = 1; }
    }
  }
  // Physik
  const wasAir = f.y < GY;
  f.x += f.vx; f.vy += GRAV; f.y += f.vy;
  if (f.y >= GY) { if (wasAir && f.vy > 2.5) { f.land = 6; if (!SIM) { S.land(); puff(f.x, GY - 2, 5); } } f.y = GY; f.vy = 0; if (f.st === 'jump') f.st = 'idle'; }
  f.x = clamp(f.x, 14 + d.w / 2, W - 14 - d.w / 2);
  f.hpS += (f.hp - f.hpS) * .07;
  Object.assign(p, k);
  if (f.tagOff && f.st !== 'spc' && f.st !== 'sup') f.tagOff *= .7;
}
function blendPose(cur, tgt, r) { for (const k in tgt) cur[k] = cur[k] == null ? tgt[k] : cur[k] + (tgt[k] - cur[k]) * r; }
function animFighter(f) {
  const d = f.d, atk = f.st === 'punch' || f.st === 'kick' || f.st === 'akick' || f.st === 'spc' || f.st === 'sup';
  const r = atk ? .55 : f.st === 'ko' ? .2 : .32;
  const st0 = f.st, tt = st0 === 'walk' ? .05 : st0 === 'jump' || st0 === 'akick' ? clamp(f.vy * .03, -.22, .2) : st0 === 'hit' ? -.26 : st0 === 'punch' ? .1 : st0 === 'kick' ? -.08 : st0 === 'block' ? -.06 : st0 === 'stun' ? Math.sin(f.t * .12) * .1 : st0 === 'win' ? Math.sin(f.t * .2) * .08 : 0;
  f.tilt = (f.tilt || 0) + (tt - (f.tilt || 0)) * .25; if (Math.abs(f.tilt) < .004) f.tilt = 0;
  const m = f.mem[f.act]; blendPose(m.P, d.pose(f), r); m.X = exprFor(f);
  if (f.mem.length > 1) {
    const pm = f.mem[f.act ^ 1], proxy = Object.create(f);
    proxy.st = f.st === 'ko' ? 'ko' : (f.st === 'win' || (f.comboT > 50 && f.comboN > 1)) ? 'cheer' : f.st === 'walk' ? 'walk' : f.st === 'hit' ? 'hit' : 'idle';
    proxy.n = 0; proxy.t = f.t + 37; proxy.walkPh = f.walkPh + 1.5;
    blendPose(pm.P, d.pose(proxy), .3); pm.X = exprFor(proxy);
  }
  if (f.st === 'dash' || f.st === 'sup' || (f.st === 'spc' && Math.abs(f.vx) > 3)) { f.trail.unshift([f.x, f.y]); if (f.trail.length > 5) f.trail.pop(); } else if (f.trail.length) f.trail.pop();
}

/* ---------- KI ---------- */
const AIL = [
  { react: 26, block: .1, sup: .35, agg: .45, mist: .4, jump: .05 },
  { react: 16, block: .3, sup: .7, agg: .6, mist: .2, jump: .2 },
  { react: 10, block: .5, sup: .9, agg: .72, mist: .1, jump: .35 },
  { react: 6, block: .65, sup: 1, agg: .82, mist: .04, jump: .5 },
  { react: 4, block: .75, sup: 1, agg: .9, mist: .02, jump: .6 },
];
function aiThink(f, o, L) {
  f.isAI = 1;
  const k = f.inp; for (const n in k) k[n] = 0;
  const a = f.ai || (f.ai = { t: 20, plan: 'wait', pt: 0, blk: 0, rcd: 0 }), lv = AIL[clamp(L, 0, 4)], A = f.d.ai || {};
  const dist = Math.abs(o.x - f.x) - (f.d.w + o.d.w) / 2, dir = Math.sign(o.x - f.x) || 1, toward = dir > 0 ? 'r' : 'l', away = dir > 0 ? 'l' : 'r';
  a.t--; a.pt++; if (a.rcd > 0) a.rcd--;
  if (f.st === 'hit' || f.st === 'stun' || f.st === 'ko' || f.st === 'sup' || f.st === 'spc') return;
  if (a.blk > 0) { a.blk--; k.d = 1; return; }
  if (a.rcd <= 0 && f.y >= GY) {
    const oAtk = ((o.st === 'punch' || o.st === 'kick' || o.st === 'akick') && o.n < 7 && dist < 45) || (o.st === 'spc' && dist < 60) || o.st === 'dash';
    let proj = null; for (const e of ents) if (e.own === o && !e.nohit && Math.sign(e.vx || 0) === -dir * 0 + Math.sign(f.x - e.x) && Math.abs(e.x - f.x) < 80) { proj = e; break; }
    if (oAtk || proj) {
      a.rcd = lv.react;
      if (Math.random() < lv.block) { if (proj && !proj.unblock && Math.random() < lv.jump) { k.u = 1; k[toward] = 1; a.plan = 'air'; a.pt = 0; a.t = 30; } else { a.blk = 12 + rint(0, 8); k.d = 1; } return; }
    }
  }
  if (a.t <= 0) {
    a.t = lv.react + rint(4, 22); a.pt = 0; const r = Math.random(), sr = A.spcRange || [0, 0], inSpc = dist >= sr[0] && dist <= sr[1] && f.cd <= 0;
    const su = A.supRange || [0, 999];
    if (Math.random() < lv.mist) a.plan = 'wait';
    else if (f.sup >= 100 && dist >= su[0] && dist <= su[1] && Math.random() < lv.sup && o.st !== 'ko') a.plan = 'super';
    else if (dist > (A.range || 20) + 12) a.plan = (A.zone && inSpc && r < .5) ? 'spc' : (inSpc && r < .2) ? 'spc' : r < lv.agg ? 'approach' : r < lv.agg + .12 ? 'jumpin' : 'wait';
    else a.plan = (f.d.cls === 'human' && o.d.h < 40 && r < .55) ? 'kick' : r < .3 * lv.agg + .1 ? 'combo' : r < .55 ? 'kick' : (r < .68 && inSpc) ? 'spc' : r < .76 ? 'jumpin' : r < .86 ? 'block' : 'retreat';
  }
  switch (a.plan) {
    case 'approach': if (dist > (A.range || 20) - 4) k[toward] = 1; else a.t = 0; break;
    case 'retreat': k[away] = 1; break;
    case 'block': k.d = 1; break;
    case 'combo': if (a.pt === 1 || a.pt === 11) k.a = 1; if (a.pt === 21) k.b = 1; if (a.pt > 30) a.t = 0; break;
    case 'kick': if (a.pt === 1) k.b = 1; break;
    case 'spc': if (a.pt === 1) k.s = 1; break;
    case 'super': if (a.pt === 1) k.x = 1; break;
    case 'jumpin': if (a.pt === 1) { k.u = 1; k[toward] = 1; } else if (f.y < GY) { k[toward] = 1; if (f.vy > -1 && dist < 34 && !f.airAtk) k.b = 1; } break;
    case 'air': if (f.y < GY) { k[toward] = 1; if (f.vy > 0 && dist < 30 && !f.airAtk) k.b = 1; } break;
  }
}

/* ---------- Runden ---------- */
function startMatch(o) {
  match = Object.assign({ mode: 'cpu', picks: [null, null], lvl: [0, 1, 2, 4][OPT.diff], story: null, arena: rint(0, ARN.length - 1) }, o);
  wins = [0, 0]; round = 1; arena = match.arena; newRound(); pickSpecs(); camReset(); setScene('fight'); playSong(FD[match.picks[1]].boss ? 'boss' : 'fight');
}
function newRound() {
  const m = match, so = m.story || {};
  fs = [mkFighter(m.picks[0], 210, 1, 0, so.p1 || {}), mkFighter(m.picks[1], 430, -1, 1, so.p2 || {})];
  ents = []; parts = []; phase = 'intro'; pt = 0; timer = 60 * 60; shakeV = 0; hitstop = 0; freeze = 0; cut = null; darkT = 0; flashT = 0; slowmo = 0; fly = null; flyAt = tick + rint(500, 1400); itemAt = tick + rint(420, 700); specExc = 0;
}
function endRound(w, text) { phase = 'ko'; pt = 0; winner = w; koText = text; if (w >= 0) wins[w]++; }

function fightStep() {
  if (freeze > 0) { freeze--; if (freeze === 0) cut = null; return; }
  if (hitstop > 0) { hitstop--; return; }
  if (slowmo > 0) { slowmo--; if (slowmo % 2) return; }
  shakeV *= .85; if (darkT > 0) darkT--; if (flashT > 0) flashT--; if (specExc > 0) specExc--;
  if (!SIM) {
    if (!fly && tick > flyAt) fly = { x: -40, y: rnd(80, 140), t: 0, hit: 0 };
    if (fly) { fly.x += 1.1; fly.t++; if (fly.x > W + 40) { fly = null; flyAt = tick + rint(1500, 3000); } }
  }
  for (let i = parts.length - 1; i >= 0; i--) { const q2 = parts[i]; q2.x += q2.vx; q2.y += q2.vy; if (!q2.w && !q2.heart && !q2.zz && !q2.star && !q2.burst && !q2.puff) q2.vy += .2; if (--q2.life <= 0) parts.splice(i, 1); }
  const A = fs[0], B = fs[1];
  if (phase === 'intro') {
    pt++;
    for (const f of fs) {
      f.t++;
      if (round === 1 && !SIM) { const tx = f.pi ? 430 : 210, sx = f.pi ? W + 40 : -40, k = Math.min(1, pt / 45); f.x = lerp(sx, tx, ease(k)); f.st = k < 1 ? 'walk' : 'idle'; if (k < 1) f.walkPh += .22; }
      animFighter(f);
    }
    clrL(); if (pt > 100) { phase = 'play'; for (const f of fs) f.st = 'idle'; } return;
  }
  if (phase === 'play') {
    const a = A.inp, b = B.inp;
    if (match.mode === '2p') { for (const n in a) { a[n] = kb[0][n] | kbL[0][n] | tp[n] | tpL[n]; b[n] = kb[1][n] | kbL[1][n]; } }
    else if (match.mode === 'sim') { aiThink(A, B, match.lvl); aiThink(B, A, match.lvl); }
    else if (match.mode === 'train') { for (const n in a) a[n] = kb[0][n] | kb[1][n] | kbL[0][n] | kbL[1][n] | tp[n] | tpL[n]; for (const n in b) b[n] = 0; if (B.st === 'idle' && B.comboT <= 0) B.hp = Math.min(B.maxhp, B.hp + .6); if (A.hp < A.maxhp) A.hp = A.maxhp; timer = 60 * 60; if (B.hp < 2) B.hp = 2; }
    else { for (const n in a) a[n] = kb[0][n] | kb[1][n] | kbL[0][n] | kbL[1][n] | tp[n] | tpL[n]; aiThink(B, A, match.lvl); }
    clrL(); timer--;
    if (!SIM && match.mode !== 'train' && tick > itemAt) { if (!ents.some(e => e.kind === 'item')) spawnItem(); itemAt = tick + rint(560, 900); }
  } else { clrL(); for (const f of fs) for (const n in f.inp) f.inp[n] = 0; }
  upd(A, B); upd(B, A);
  if (A.st !== 'ko' && B.st !== 'ko' && !A.hide && !B.hide && A.y >= GY - 6 && B.y >= GY - 6) {
    const ov = (A.d.w + B.d.w) / 2 - Math.abs(A.x - B.x); if (ov > 0) { const s = A.x <= B.x ? -1 : 1; A.x += s * ov / 2; B.x -= s * ov / 2; A.x = clamp(A.x, 14 + A.d.w / 2, W - 14 - A.d.w / 2); B.x = clamp(B.x, 14 + B.d.w / 2, W - 14 - B.d.w / 2); }
  }
  // Geschosse & Effekte
  for (let i = ents.length - 1; i >= 0; i--) {
    const e = ents[i], o = e.own === A ? B : A; e.t++;
    if (e.upd) e.upd(e);
    else {
      if (e.ax) { e.vx += e.ax; if (e.boomer && Math.sign(e.vx) === Math.sign(e.ax) && !e.back) { e.back = 1; } }
      e.x += e.vx || 0; e.vy = (e.vy || 0) + (e.g || 0); e.y += e.vy; e.rot += e.spin || 0;
    }
    e.life--;
    let dead = e.life <= 0 || e.x < -60 || e.x > W + 60;
    if (e.boomer && e.back && Math.abs(e.x - e.own.x) < 14) dead = true;
    if (!e.upd && e.g && e.y > GY - (e.r || 4)) { if (e.bounce > 0) { e.y = GY - (e.r || 4); e.vy *= -.72; e.bounce--; if (e.onBounce && !SIM) e.onBounce(); } else if (e.kind !== 'wave') dead = true; }
    if (!dead && !e.nohit && o.st !== 'ko' && !o.hide) {
      if (e.hcdT > 0) e.hcdT--;
      const bw = e.box ? e.box[0] : e.r, bh = e.box ? e.box[1] : e.r, ey0 = e.box ? e.y - bh : e.y - bh, ey1 = e.box ? e.y : e.y + bh;
      if (!(e.hcdT > 0) && Math.abs(e.x - o.x) < o.d.w / 2 + bw && ey1 > o.y - o.d.h && ey0 < o.y) {
        const res = damage(o, e.own, e.dmg, e.kb, { stun: e.stun, love: e.love, hs: e.hs, unblock: e.unblock, word: e.word, src: e.x - Math.sign(e.vx || 0) * 20, chip: e.chip, noKo: e.noKo });
        if (res) { if (e.onHit && !SIM) e.onHit(e, res); e.hitsLeft = (e.hitsLeft == null ? (e.hits || 1) : e.hitsLeft) - 1; e.hcdT = e.hcd || 12; if (e.hitsLeft <= 0) { if (e.boomer) e.nohit = 1; else dead = true; } }
      }
    }
    if (!dead && e.proj) for (const e2 of ents) if (e2 !== e && e2.proj && e2.own !== e.own && Math.abs(e2.x - e.x) < 10 && Math.abs(e2.y - e.y) < 12) { e2.life = 0; dead = true; spark(e.x, e.y, '#fff', 8); word('KLONK!', e.x, e.y - 20, '#fff'); break; }
    if (dead) { ents.splice(i, 1); if (e.onEnd) e.onEnd(e); }
  }
  if (!SIM) { animFighter(A); animFighter(B); }
  if (phase === 'play') {
    const k0 = A.st === 'ko', k1 = B.st === 'ko';
    if (k0 || k1) endRound(k0 && k1 ? -1 : k0 ? 1 : 0, 'K.O.!');
    else if (timer <= 0) { const r0 = A.hp / A.maxhp, r1 = B.hp / B.maxhp; endRound(Math.abs(r0 - r1) < .001 ? -1 : r0 > r1 ? 0 : 1, 'ZEIT!'); }
  } else if (phase === 'ko') {
    pt++;
    if (pt === 50 && winner >= 0) { const w = fs[winner]; if (w.st !== 'ko') { w.st = 'win'; w.vx = 0; w.hide = 0; for (const m of w.mem) m.hide = 0; } }
    if (pt > (SIM ? 60 : 190)) {
      if ((winner >= 0 && wins[winner] >= 2) || round >= 5) matchOver();
      else { round++; newRound(); }
    }
  }
}
function matchOver() {
  const w = wins[0] > wins[1] ? 0 : wins[1] > wins[0] ? 1 : (fs[0].hp >= fs[1].hp ? 0 : 1);
  if (SIM) { simStats.done = w; return; }
  match.winner = w; match.quote = pick(FD[match.picks[w]].wins);
  if (match.story) storyAfterFight(w === 0); else setScene('result');
}

/* ---------- Sprites rendern ---------- */
let hdSlow = 0, hdUid = 0;
function renderMember(f, m) {
  if (!m.spr || m.spr[0].width !== HD.LW * HD.S) { const cv0 = HD.canvas(); m.spr = [cv0, cv0.getContext('2d')]; m.ready = 0; m.uid = hdUid++; }
  const cv = m.spr[0], x = m.spr[1], fl = f.flash > 0;
  if (m.ready && m.lastFlash === fl) { if (m.lastTick === tick) return cv; const every = scene === 'fight' ? (hdSlow ? 2 : 1) : 3; if (every > 1 && (tick + m.uid) % every) return cv; }
  const d = f.d, sc = d.sc || 1, P = m.P, isA = d.cls !== 'human';
  const ax = f.x + (m === f.mem[f.act] ? (f.tagOff || 0) : -f.face * 24 * sc);
  HD.begin({ face: f.face, sc, sx: isA ? P.sx : 1, sy: isA ? P.sy : 1, rot: (isA && f.st !== 'ko' ? (f.tilt || 0) : 0) + (P.rot || 0), pvx: 0, pvy: -d.h / sc / 2 });
  hdAfter.length = 0; d.drawHD(f, m, hdQ(f, m, ax));
  HD.end(x, hdLight());
  if (hdAfter.length) { x.setTransform(HD.S * sc, 0, 0, HD.S * sc, HD.AX * HD.S, HD.AY * HD.S); const hi0 = HI; HI = 1; try { withCtx(x, () => { for (const fn of hdAfter) fn(); }); } finally { HI = hi0; } x.setTransform(1, 0, 0, 1, 0, 0); x._box = [2, 2, cv.width - 3, cv.height - 3]; }
  if (fl && x._box) { const b = x._box; x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.72)'; x.fillRect(b[0], b[1], b[2] - b[0] + 1, b[3] - b[1] + 1); x.globalCompositeOperation = 'source-over'; }
  m.ready = 1; m.lastTick = tick; m.lastFlash = fl; return cv;
}
function blit(f, cv, x, y, alpha) {
  c.save(); if (alpha != null) c.globalAlpha = alpha;
  c.translate(q(x), q(y));
  if (f.st === 'ko' && f.y >= GY && f.koT > 0) {
    const k = Math.min(1, f.koT / 8);
    if (f.d.cls === 'human') { c.scale(f.face, 1); c.translate(0, -7 * k); c.rotate(-Math.PI / 2 * k); }
    else { c.scale(f.face, 1); if (k >= 1) { c.translate(0, -f.d.h - 6); c.scale(1, -1); } }
  } else { const fv = f.fv == null ? f.face : f.fv; c.scale(Math.abs(fv) < .14 ? .14 * f.face : fv, 1); }
  sprImg(cv); c.restore();
}
function drawFighter(f) {
  f.fv = f.fv == null || f.st === 'ko' ? f.face : f.fv + (f.face - f.fv) * .34; if (Math.abs(f.fv - f.face) < .04) f.fv = f.face;
  if (f.mem.length > 1) { const p = f.mem[f.act ^ 1]; if (!p.hide) { const cv = renderMember(Object.assign(Object.create(f), { flash: 0 }), p); blit(f, cv, f.x - f.face * 24 * (f.d.sc || 1), f.y); } }
  if (f.hide) return;
  const cv = renderMember(f, f.mem[f.act]);
  for (let i = f.trail.length - 1; i >= 1; i--) blit(f, cv, f.trail[i][0], f.trail[i][1], .18);
  blit(f, cv, f.x + (f.tagOff || 0), f.y);
  swoosh(f);
  if (f.love > 0 && f.t % 24 < 12) heartO(f.x + Math.sin(f.t * .1) * 8, f.y - f.d.h - 10 - (f.t % 24) * .4, 8, '#ff4f9a');
  for (let i = 0; i < f.marks; i++) { const a = i * 2.4; PROJ.lips({ x: f.x + Math.cos(a) * f.d.w * .35, y: f.y - f.d.h * .6 + Math.sin(a) * f.d.h * .25 }); }
}

/* ---------- Kampf zeichnen ---------- */
const TINT = ['rgba(70,35,10,.12)', null, null, 'rgba(255,200,120,.06)', 'rgba(255,240,180,.06)', 'rgba(70,30,110,.16)', 'rgba(60,70,140,.08)', 'rgba(110,60,130,.12)', 'rgba(255,190,90,.1)', 'rgba(20,30,90,.24)'];
let WCV = null, WCX = null, VIG = null; const cam = { x: W / 2, z: 1, vx: 0, vy: 0 };
function camReset() { cam.x = W / 2; cam.z = 1; cam.vx = 0; cam.vy = 0; }
function w2s(x, y) { return [(x - cam.vx) * cam.z, (y - cam.vy) * cam.z]; }
const camFx = { t: 0, z: 1, x: 320 };
function camUpdate() {
  const A = fs[0], B = fs[1], ax = A.shadowX != null ? A.shadowX : A.x, bx = B.shadowX != null ? B.shadowX : B.x;
  let lo = Math.min(ax, bx), hi = Math.max(ax, bx);
  for (const e of ents) if (e.proj && e.x > 0 && e.x < W) { lo = Math.min(lo, e.x); hi = Math.max(hi, e.x); }
  if (phase === 'ko' && pt < 70) { const l = fs.find(f => f.st === 'ko'); if (l) { lo = hi = l.x; } }
  const tz = (phase === 'intro' && pt < 46) || darkT > 0 ? 1 : phase === 'ko' && pt < 70 ? 1.6 : clamp(W / (hi - lo + 220), 1, 1.5);
  if (camFx.t > 0) { camFx.t--; cam.z = lerp(cam.z, camFx.z, .16); cam.x = lerp(cam.x, camFx.x, .2); }
  else { cam.z = lerp(cam.z, tz, tz < cam.z ? .14 : .05); cam.x = lerp(cam.x, (lo + hi) / 2, .12); }
  const vw = W / cam.z, vh = H / cam.z; cam.vx = clamp(cam.x - vw / 2, 0, W - vw); cam.vy = (H - vh) * .84;
}
function swoosh(f) {
  const st = f.st; if (st !== 'punch' && st !== 'kick' && st !== 'akick') return;
  const A = st === 'punch' ? f.d.atk.P : st === 'kick' ? f.d.atk.K : f.d.atk.AK, k = f.n - A.s; if (k < 0 || k > A.a + 3) return;
  const sc = f.d.sc || 1, rg = A.rg * (1 + (sc - 1) * .45), fx = f.x + (f.tagOff || 0) + f.face * f.d.w / 2, band = A.band || [.75, .15], cy = f.y - f.d.h * (band[0] + band[1]) / 2;
  c.globalAlpha = (1 - k / (A.a + 4)) * .85;
  if (st === 'punch') { for (let i = 0; i < 3; i++) { const w = rg + 6 - i * 5; R(f.face > 0 ? fx - 4 : fx + 4 - w, cy - 3 + i * 3, w, 1, i === 1 ? '#fff' : '#ffe9a8'); } }
  else { const r = rg + 5, ox = fx - f.face * 8, al = c.globalAlpha; for (let i = 0; i < 12; i++) { const t0 = -1.2 + i * .19; c.globalAlpha = al * (.12 + i * .07); E(ox + f.face * Math.cos(t0) * r, cy + Math.sin(t0) * r * .62, .8 + i * .22, .8 + i * .22, i > 8 ? '#fff' : '#ffe9a8'); } }
  c.globalAlpha = 1;
}
function puff(x, y, n) { if (SIM) return; for (let i = 0; i < n; i++) parts.push({ puff: 1, x: x + rnd(-6, 6), y, vx: rnd(-1.2, 1.2), vy: rnd(-.5, -.1), life: 18, life0: 18, s: rnd(2, 4) }); }
/* Zuschauer: die übrigen Konsorten feuern im Hintergrund an */
let specs = [], specExc = 0;
function pickSpecs() {
  const pos = ARN[arena].spec || [], pool = ORDER.filter(id => id !== match.picks[0] && id !== match.picks[1]).sort(() => Math.random() - .5);
  if (match.story && match.picks[1] !== 'wecker') { const i = pool.indexOf('drache'); if (i > 0) { pool.splice(i, 1); pool.unshift('drache'); } }
  specs = pos.map((p, i) => pool[i] ? { id: pool[i], x: p[0], y: p[1], s: p[2] || .5, f: p[0] < W / 2 ? 1 : -1, o: rint(0, 99) } : null).filter(Boolean);
}
const CARDX = {};   // Zuschauer im Kostüm der jeweiligen Arena
function specCard(id) {
  const cs = typeof COSTUMES !== 'undefined' && COSTUMES[arena]; if (!cs || (arena !== 8 && !cs[id])) return CARD2[id];
  const key = arena + ':' + id, o = CARDX[key]; if (o && o.spr === SPR) return o.cv;
  const f = mkFighter(id, 0, 1, 0); f.t = 30; f.blinkOff = 50; const m = f.mem[f.act]; m.P = f.d.pose(f); m.X = exprFor(f);
  const [cc, cx] = mkCv(SPW, SPH, SPR); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false;
  if (f.mem.length > 1) { const p = f.mem[1]; p.P = f.d.pose(f); p.X = exprFor(f); cx.drawImage(renderMember(f, p), -24 * (f.d.sc || 1) * SPR, 0); }
  cx.drawImage(renderMember(f, m), 0, 0);
  const [c2, x2] = mkCv(SPW, SPH, 2); x2.imageSmoothingEnabled = true; x2.imageSmoothingQuality = 'high'; x2.drawImage(cc, 0, 0, SPW, SPH);
  CARDX[key] = { cv: c2, spr: SPR }; return c2;
}
function drawSpecs() {
  if (match && match.picks && match.picks.indexOf('timo') >= 0 && match.picks.indexOf('schnabster') >= 0) { // Matteo feuert Schnabster an
    const b = Math.abs(Math.sin(tick * (specExc > 0 ? .4 : .12))), si = match.picks.indexOf('schnabster'), mx = si === 0 ? 26 : W - 26;
    hdCameo('matteo', 'matteo', { bx: 0, by: -b * 4, lean: .03, crouch: 1.5, ht: 0, hy: 0, hfx: 16, hfy: -7 - b * 4, hbx: -9, hby: -12 - b * 4, ffx: 5, ffy: -b * 2, fbx: -5, fby: -b * 2 }, { eye: tick % 90 < 5 ? 'blink' : 'happy', mouth: 'grin', t: tick }, si === 0 ? 1 : -1, mx, GY - 1, .6);
  }
  for (const s of specs) {
    const cv = specCard(s.id); if (!cv) continue; const d = FD[s.id], k = s.s * (d.cls === 'human' ? .85 : 1.15);
    const by = specExc > 0 ? Math.abs(Math.sin((tick + s.o) * .45)) * 5 : Math.abs(Math.sin((tick + s.o * 7) * .05)) * 1;
    c.save(); c.translate(q(s.x), q(s.y - by)); c.scale(s.f * k, k); sprImg(cv, 1); c.restore();
  }
}
/* Snacks, die vom Himmel fallen */
let itemAt = 0;
function spawnItem() { spawn({ kind: 'item', it: pick(['riegel', 'riegel', 'chips', 'cola', 'mate', 'burger']), x: rnd(110, W - 110), y: -16, own: null, nohit: 1, life: 620, upd: updItem, draw: drawItem }); }
function updItem(e) {
  if (e.y < GY - 8) { e.y += 1.4; e.x += Math.sin(e.t * .08) * .6; } else e.y = GY - 8;
  for (const f of fs) if (f.st !== 'ko' && !f.hide && Math.abs(f.x - e.x) < f.d.w / 2 + 9 && f.y - f.d.h < e.y + 6 && e.y - 10 < f.y) {
    const it = e.it; S.coin();
    if (it === 'riegel') { f.hp = Math.min(f.maxhp, f.hp + 12); word('SCHOKORIEGEL! +12', f.x, f.y - f.d.h - 16, '#8cf08a'); }
    else if (it === 'chips') { f.sup = Math.min(100, f.sup + 30); word('SALT & VINEGAR! +SUPER', f.x, f.y - f.d.h - 16, '#9fd0ff'); }
    else if (it === 'burger') { f.hp = Math.min(f.maxhp, f.hp + 20); word('SELBSTGEMACHTER BURGER! +20', f.x, f.y - f.d.h - 16, '#8cf08a'); }
    else if (it === 'cola') { f.boost = 320; word('COLA ZERO! TEMPO!', f.x, f.y - f.d.h - 16, '#ff9a8a'); }
    else { f.hp = Math.min(f.maxhp, f.hp + 6); f.sup = Math.min(100, f.sup + 15); word('MATE! +6', f.x, f.y - f.d.h - 16, '#ffe26b'); }
    e.life = 0; break;
  }
}
function drawItem(e) {
  if (e.life < 120 && (e.life >> 3) % 2) return; const x = q(e.x), y = q(e.y + (e.y >= GY - 8 ? Math.sin(e.t * .12) * 1.5 : 0));
  if (e.y < GY - 8) { E(x, y - 22, 11, 6, '#fbfbf6'); R(x - 11, y - 22, 22, 1, OUT); L(x - 10, y - 21, x - 3, y - 8, .5, '#ddd'); L(x + 10, y - 21, x + 3, y - 8, .5, '#ddd'); }
  else E(x, GY + 1, 8, 2, 'rgba(0,0,0,.25)');
  if (e.it === 'riegel') { R(x - 8, y - 4, 16, 8, OUT); R(x - 7, y - 3, 14, 6, '#fdfdfd'); R(x - 7, y - 3, 5, 6, '#f08a2a'); R(x - 1, y - 1, 7, 2, '#7a4a2a'); R(x - 7, y - 3, 14, 1, 'rgba(255,255,255,.8)'); }
  else if (e.it === 'chips') { R(x - 6, y - 9, 12, 16, OUT); R(x - 5, y - 8, 10, 14, '#2f9a4a'); R(x - 5, y - 8, 10, 2, '#57c070'); E(x, y - 1, 3, 3, '#ffe26b'); R(x - 5, y + 4, 10, 2, '#1f7a36'); }
  else if (e.it === 'burger') { E(x, y - 4, 9, 6, OUT); R(x - 9, y - 3, 18, 9, OUT); E(x, y - 4, 8, 5, '#e0a040'); R(x - 8, y - 2, 16, 2, '#5cb84a'); R(x - 8, y, 16, 3, '#6a3a1c'); R(x - 8, y + 1, 16, 1, '#f0c83a'); R(x - 8, y + 3, 16, 2.5, '#e0a040'); R(x - 3, y - 7, 1, 1, '#fff3c0'); R(x + 2, y - 6, 1, 1, '#fff3c0'); }
  else if (e.it === 'cola') { R(x - 4.5, y - 9, 9, 16, OUT); R(x - 3.5, y - 8, 7, 14, '#1a1a1f'); R(x - 3.5, y - 8, 7, 2, '#c9c9d2'); R(x - 3.5, y - 2, 7, 3, '#d8202a'); R(x - 2.5, y - 6, 1, 10, 'rgba(255,255,255,.35)'); }
  else { R(x - 4, y - 11, 8, 18, OUT); R(x - 3, y - 10, 6, 16, '#6b3a1c'); R(x - 2, y - 14, 4, 4, OUT); R(x - 1.5, y - 13.5, 3, 4, '#6b3a1c'); R(x - 3, y - 4, 6, 6, '#ffd84a'); R(x - 1.5, y - 2.5, 3, 3, '#2a4a8a'); }
}
function drawWorld() {
  if (!WCV || WCV.width !== W * SS) { const r = mkCv(W, H, SS); WCV = r[0]; WCX = r[1]; }
  camUpdate();
  WCX.save(); WCX.beginPath(); WCX.rect(Math.floor(cam.vx) - 2, Math.floor(cam.vy) - 2, Math.ceil(W / cam.z) + 4, Math.ceil(H / cam.z) + 4); WCX.clip();
  withCtx(WCX, drawWorldInner); WCX.restore();
  const sx = shakeV > .6 ? q(rnd(-shakeV, shakeV)) : 0, sy = shakeV > .6 ? q(rnd(-shakeV, shakeV) * .6) : 0, vw = W / cam.z, vh = H / cam.z;
  c.imageSmoothingEnabled = cam.z > 1.004; c.imageSmoothingQuality = 'low'; c.drawImage(WCV, cam.vx * SS, cam.vy * SS, vw * SS, vh * SS, sx, sy, W, H); c.imageSmoothingEnabled = false;
  if (!VIG) { const r = mkCv(W, H); VIG = r[0]; const g = r[1].createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(10,5,25,0)'); g.addColorStop(1, 'rgba(10,5,25,.5)'); r[1].fillStyle = g; r[1].fillRect(0, 0, W, H); }
  c.drawImage(VIG, 0, 0, W, H);
  for (const e of ents) if (e.screen && e.draw) e.draw(e);
  if (darkT > 0) { const a = darkT > 80 ? (92 - darkT) / 12 : darkT < 12 ? darkT / 12 : 1; c.fillStyle = `rgba(8,4,16,${.92 * a})`; c.fillRect(0, 0, W, H); }
  for (const f of fs) if (f.ink > 0) drawInk(f);
  if (flashT > 0) { c.globalAlpha = Math.min(1, flashT / 6) * .7; c.fillStyle = flashCol; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
}
function drawWorldInner() {
  c.imageSmoothingEnabled = SS !== 2; c.drawImage(BG[arena], 0, 0, W, H); c.imageSmoothingEnabled = false;
  if (ARN[arena].anim) ARN[arena].anim(tick);
  drawSpecs();
  if (fly) drawFly(fly);
  HI = 1; try { drawWorldFg(); } finally { HI = 0; }
}
function drawWorldFg() {
  for (const f of fs) {
    if (f.shadowX != null) { const k = clamp(1 - (f.y + 90) / 200, .3, 1); E(f.shadowX, GY + 2, (f.d.w / 2 + 10) * k + 4, 3.5, 'rgba(0,0,0,.4)'); R(f.shadowX - 1, GY - 14, 2, 8, '#ff5a5a'); }
    if (!f.hide) { const k = clamp(1 - (GY - f.y) / 160, .3, 1); E(f.x, GY + 2, (f.d.w / 2 + 5) * k, 3 * k, 'rgba(0,0,0,.32)'); }
  }
  const order = fs.slice().sort((a, b) => (a.st === 'ko' ? 0 : a.st === 'sup' ? 2 : 1) - (b.st === 'ko' ? 0 : b.st === 'sup' ? 2 : 1));
  for (const f of order) drawFighter(f);
  for (const e of ents) { if (e.draw && !e.screen) { if (e.alpha != null) c.globalAlpha = e.alpha; e.draw(e); c.globalAlpha = 1; } }
  for (const p of parts) {
    if (p.w) continue;
    if (p.heart) heartO(p.x, p.y, 7, '#ff4f9a');
    else if (p.star) { star(p.x, p.y, 2.5, '#ffe26b'); }
    else if (p.burst) { const k = 1 - p.life / p.life0, r = p.s * (.5 + k); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; L(p.x + Math.cos(a) * r * .4, p.y + Math.sin(a) * r * .4, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, i % 2 ? 1 : 1.5, i % 2 ? '#fff' : '#ffe26b'); } if (k < .4) E(p.x, p.y, r * .45, r * .45, '#fff'); }
    else if (p.puff) { const k = 1 - p.life / p.life0; E(p.x, p.y, p.s * (1 + k), p.s * .7 * (1 + k), `rgba(235,228,215,${.55 * (1 - k)})`); }
    else if (p.zz) { R(p.x, p.y, 4, 1, '#bfe0ff'); L(p.x + 3.5, p.y + 1, p.x, p.y + 4, 1, '#bfe0ff'); R(p.x, p.y + 4, 4, 1, '#bfe0ff'); }
    else R(p.x, p.y, p.sz || 1.5, p.sz || 1.5, p.col);
  }
}
function drawInk(f) {
  const a = Math.min(1, f.ink / 40) * .85; c.globalAlpha = a; const s = f.pi * 1000;
  for (let i = 0; i < 9; i++) { const x = (f.pi === 0 ? 40 : 330) + ((s + i * 97) % 270), y = 60 + ((s + i * 53) % 230), r = 18 + (i * 7) % 22; E(x, y, r, r * .8, '#1a1024'); E(x + r * .7, y + r * .5, r * .3, r * .3, '#1a1024'); }
  c.globalAlpha = 1;
}
function drawFly(fl) {
  const x = q(fl.x), y = q(fl.y + Math.sin(fl.t * .06) * 5), s = (fl.t >> 2) % 2;
  R(x - 1, y - 30, 2, 9, '#3a3a44'); R(s ? x - 13 : x - 4, y - 31, s ? 26 : 8, 2, '#c9c9d2');
  R(x - 10, y - 20, 9, 15, OUT); R(x - 9, y - 19, 7, 14, '#fbf6ea'); R(x - 10, y - 26, 8, 9, OUT); R(x - 9, y - 25, 6, 7, '#fbf6ea'); R(x - 9, y - 28, 2, 3, '#fbf6ea'); R(x - 6, y - 28, 2, 3, '#fbf6ea'); R(x - 5, y - 23, 1, 1, '#222'); R(x - 4, y - 21, 2, 1, '#d9a48a');
  L(x + 5, y - 6, x + 5, y - 17, 3, OUT); L(x + 5, y - 6, x + 5, y - 17, 1.5, '#ff7fb0'); R(x + 3, y - 22, 7, 6, OUT); R(x + 4, y - 21, 5, 4, '#ff7fb0'); R(x + 9, y - 20, 3, 2, '#222'); R(x + 5.5, y - 20, 1, 1, '#222');
  E(x, y - 2, 16, 9, OUT); E(x, y - 2, 15, 8, '#6b4226'); R(x - 15, y - 8, 30, 2.5, '#f3ead6'); R(x - 8, y - 3, 3, 1, '#8a5a36'); R(x + 2, y, 4, 1, '#8a5a36');
}
function hud() {
  const bw = 236;
  fs.forEach((f, i) => {
    const r = clamp(f.hp / f.maxhp, 0, 1), rs = clamp(f.hpS / f.maxhp, 0, 1), x = i ? W - 22 - bw : 22, ic = ICON[f.id];
    // Porträt
    const px = i ? W - 22 - 30 : 22, py = 8;
    R(px - 1.5, py - 1.5, 33, 33, OUT); R(px, py, 30, 30, i ? '#2a3a5a' : '#5a2a3a'); if (ic) c.drawImage(ic, px, py, 30, 30);
    const bx = i ? x : x + 34, bwi = bw - 34;
    R(bx - 2, 10, bwi + 4, 16, OUT); R(bx - .5, 11.5, bwi + 1, 13, '#f4f0e6'); R(bx, 12, bwi, 12, '#3a1420');
    const col = r > .5 ? '#5ccf52' : r > .25 ? '#e8b923' : '#e04a3a', w = bwi * r, ws = bwi * rs;
    if (i) { R(bx, 12, ws, 12, '#fff'); R(bx, 12, w, 12, col); R(bx, 12, w, 3, 'rgba(255,255,255,.35)'); R(bx, 21, w, 3, 'rgba(0,0,0,.15)'); }
    else { R(bx + bwi - ws, 12, ws, 12, '#fff'); R(bx + bwi - w, 12, w, 12, col); R(bx + bwi - w, 12, w, 3, 'rgba(255,255,255,.35)'); R(bx + bwi - w, 21, w, 3, 'rgba(0,0,0,.15)'); }
    const sx = i ? W - 22 - 34 - 110 : 22 + 34; R(sx - 1.5, 41, 113, 8, OUT); R(sx, 42.5, 110, 5, '#241a33');
    const sw = 110 * f.sup / 100, full = f.sup >= 100, sc = full ? ((tick >> 3) % 2 ? '#ffe26b' : '#ff9a2e') : '#4aa8ff';
    if (i) R(sx + 110 - sw, 42.5, sw, 5, sc); else R(sx, 42.5, sw, 5, sc);
    for (let k2 = 1; k2 < 4; k2++) R(sx + k2 * 27.5, 42.5, .5, 5, 'rgba(0,0,0,.4)');
    const nm = f.d.name + (f.lvl ? ' LV' + f.lvl : '') + (i && match.mode === 'train' ? ' (SANDSACK)' : i && match.mode !== '2p' ? ' (CPU)' : '');
    txt(nm, i ? W - 22 - 34 : 22 + 34, 33, 6, '#fff', i ? 'right' : 'left');
    if (full) txt('SUPER!', i ? sx - 4 : sx + 114, 45.5, 6, '#ffe26b', i ? 'right' : 'left');
    for (let k2 = 0; k2 < 2; k2++) { const wx = i ? 340 + k2 * 11 : 293 - k2 * 11; R(wx - 1, 34, 8, 8, OUT); R(wx, 35, 6, 6, wins[i] > k2 ? '#ffe26b' : '#3a3350'); }
    if (f.comboN >= 2 && f.comboT > 0) txt(f.comboN + ' TREFFER!', i ? W - 30 : 30, 70, 8, '#ff9a2e', i ? 'right' : 'left');
  });
  R(300, 4, 40, 26, OUT); R(301.5, 5.5, 37, 23, '#241a33'); txt(match.mode === 'train' ? '∞' : String(Math.max(0, Math.ceil(timer / 60))), 320, 18, 12, timer < 600 ? '#ff6a5a' : '#fff');
  if (match.mode === 'train') txt('TRAINING · PAUSE ⏸ FÜR MENÜ', 320, 62, 5, '#cfc8dc');
  const kx = document.getElementById('kx'); if (kx) kx.classList.toggle('rdy', fs[0] && fs[0].sup >= 100);
  const ks = document.getElementById('ks'); if (ks) ks.classList.toggle('cd', !!(fs[0] && fs[0].cd > 0));
}
function drawCut() {
  const f = cut.f, k = 46 - freeze, a = Math.min(1, k / 6, freeze / 6);
  c.fillStyle = `rgba(10,5,24,${.55 * a})`; c.fillRect(0, 0, W, H);
  const by = 112, bh = 120, slide = ease(Math.min(1, k / 10));
  c.save(); c.beginPath(); c.rect(0, by, W, bh); c.clip();
  R(0, by, W, bh, f.pi ? '#2a3a6a' : '#6a2a4a'); for (let i = 0; i < 12; i++) R(((i * 83 + k * 14) % (W + 80)) - 40, by + 8 + (i * 37) % (bh - 16), 50, 2, 'rgba(255,255,255,.18)');
  const ic = ICON[f.id], ix = f.pi ? lerp(W + 100, W - 190, slide) : lerp(-200, 50, slide);
  if (ic) c.drawImage(ic, ix, by + 4, 112, 112);
  c.restore(); R(0, by - 2, W, 2, '#ffe26b'); R(0, by + bh, W, 2, '#ffe26b');
  if (k > 6) { txt(cut.name, f.pi ? 250 : 390, by + bh / 2 - 10, 18, '#ffe26b', 'center', '#5a2a00'); txt(f.d.name, f.pi ? 250 : 390, by + bh / 2 + 22, 8, '#fff'); }
}
function drawFightOverlay() {
  for (const p of parts) if (p.w) { const [wx, wy] = w2s(p.x, p.y); txt(p.w, clamp(wx, 50, W - 50), Math.max(64, wy), 9, p.col, 'center', '#3a1a00'); }
  hud();
  if (cut) drawCut();
  if (phase === 'intro') {
    if (round === 1 && pt > 10 && pt < 96) fs.forEach((f, i) => { const [wx, wy] = w2s(f.x, f.y - f.d.h - 26); bubble(f.d.say, clamp(wx, 110, W - 110), Math.max(76, wy) - i * 2, i); });
    if (pt < 64) { txt('RUNDE ' + round, 320, 150, 22, '#fff'); txt(ARN[arena].n, 320, 182, 8, '#ffe26b'); } else txt('KÄMPFT!', 320, 160, 26, '#ffe26b', 'center', '#5a2a00');
  }
  if (phase === 'ko' && pt < 120) {
    const big = winner < 0 && koText === 'ZEIT!' ? 'UNENTSCHIEDEN' : koText, s = big.length > 6 ? 18 : 34 + Math.max(0, 10 - pt) * 2;
    txt(big, 320, 150, s, '#ff5a4a', 'center', '#3a0a0a');
    if (pt > 50 && winner >= 0) { const w = fs[winner]; txt(w.d.name + ' GEWINNT DIE RUNDE', 320, 190, 8, '#fff'); if (w.hp >= w.maxhp - .01) txt('PERFEKT!', 320, 212, 12, '#7ad0e8', 'center', '#0a2a3a'); }
  }
  if (phase === 'ko' && pt > 70 && pt < 185) for (const f of fs) if (f.st === 'ko' && f.d.ko) { const [wx, wy] = w2s(f.x, GY - 34); bubble(f.d.ko, clamp(wx, 110, W - 110), Math.max(80, wy), f.pi); }
}
function bubble(s, x, y, side) {
  const lines = wrapText('„' + s + '“', 6, 150), w = Math.min(160, Math.max(...lines.map(l => txtW(l, 6)))) + 12, h = lines.length * 10 + 8;
  const bx = clamp(x - w / 2, 4, W - w - 4);
  R(bx - 1, y - h - 1, w + 2, h + 2, OUT); R(bx, y - h, w, h, '#fffdf6'); TRI(x - 4, y, x + 4, y, x + (side ? 6 : -6), y + 6, '#fffdf6');
  lines.forEach((l, i) => txt(l, bx + w / 2, y - h + 8 + i * 10, 6, '#2a1a30', 'center', 0));
}

/* ---------- Symbole (Porträts) ---------- */
const ICON = {}, CARD = {}, CARD2 = {}, CARDBOX = {};
function bbox(cv) {
  const x = cv.getContext('2d'), d = x.getImageData(0, 0, cv.width, cv.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < cv.height; y++) for (let i = 0; i < cv.width; i++) if (d[(y * cv.width + i) * 4 + 3] > 20) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? [0, 0, cv.width, cv.height] : [x0 / SPR - SPAX, y0 / SPR - SPAY, (x1 - x0 + 1) / SPR, (y1 - y0 + 1) / SPR];
}
function buildIcons() {
  HD.setScale(SPR);
  for (const id of ALL) {
    const f = mkFighter(id, 0, 1, 0); f.t = 30; f.blinkOff = 50;
    const m = f.mem[f.act]; m.P = f.d.pose(f); m.X = exprFor(f);
    if (f.mem.length > 1) { const p = f.mem[1]; p.P = f.d.pose(f); p.X = exprFor(f); }
    const cv = renderMember(f, m), bb = bbox(cv);
    let r;
    if (f.d.cls === 'human') { const sd = 42; r = [bb[0] + bb[2] / 2 - sd / 2 + 2, bb[1] - 2, sd, sd]; }
    else if (f.d.icon2) r = f.d.icon2;
    else { const sd = Math.max(bb[2], bb[3]) + 4; r = [bb[0] + bb[2] / 2 - sd / 2, bb[1] + bb[3] / 2 - sd / 2, sd, sd]; }
    const [ic, ix] = mkCv(40, 40, 3); ix.setTransform(1, 0, 0, 1, 0, 0); ix.imageSmoothingEnabled = true; ix.imageSmoothingQuality = 'high';
    ix.drawImage(cv, (SPAX + r[0]) * SPR, (SPAY + r[1]) * SPR, r[2] * SPR, r[3] * SPR, 0, 0, 120, 120); ICON[id] = ic;
    const [cc, cx] = mkCv(SPW, SPH, SPR); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false;
    if (f.mem.length > 1) { const cv2 = renderMember(f, f.mem[1]); cx.drawImage(cv2, -24 * (f.d.sc || 1) * SPR, 0); }
    cx.drawImage(renderMember(f, m), 0, 0); CARD[id] = cc; CARDBOX[id] = bbox(cc);
    const [c2, x2] = mkCv(SPW, SPH, 2); x2.imageSmoothingEnabled = true; x2.imageSmoothingQuality = 'high'; x2.drawImage(cc, 0, 0, SPW, SPH); CARD2[id] = c2; // kleine Fassung für Zuschauer
  }
}

const SCN = {};

/* ---------- Balance-Simulation (KI gegen KI, ohne Grafik) ---------- */
function simRun(a, b, n, lvl) {
  const keep = { match, fs, ents, parts, wins, round, arena, phase, sfx: OPT.sfx }; SIM = true; OPT.sfx = 0;
  const res = { a, b, wa: 0, wb: 0, dmgA: 0, dmgB: 0, frames: 0, blk: [0, 0], byA: {}, byB: {} };
  try {
    for (let i = 0; i < n; i++) {
      const swap = i % 2 === 1; simStats = { dmg: [0, 0], blk: [0, 0], done: null };
      match = { mode: 'sim', picks: swap ? [b, a] : [a, b], lvl: lvl == null ? 2 : lvl, story: null, arena: 0 };
      wins = [0, 0]; round = 1; newRound();
      let k = 0; while (simStats.done == null && k < 60 * 60 * 6) { fightStep(); k++; }
      res.frames += k; const w = simStats.done; const aWon = swap ? w === 1 : w === 0; if (aWon) res.wa++; else res.wb++;
      if (simStats.by) { const ba = simStats.by[swap ? 1 : 0], bb2 = simStats.by[swap ? 0 : 1]; for (const k in ba) res.byA[k] = (res.byA[k] || 0) + ba[k] / n; for (const k in bb2) res.byB[k] = (res.byB[k] || 0) + bb2[k] / n; }
      res.dmgA += swap ? simStats.dmg[1] : simStats.dmg[0]; res.dmgB += swap ? simStats.dmg[0] : simStats.dmg[1];
    }
  } finally { SIM = false; OPT.sfx = keep.sfx; match = keep.match; fs = keep.fs; ents = keep.ents; parts = keep.parts; wins = keep.wins; round = keep.round; arena = keep.arena; phase = keep.phase; }
  return res;
}
