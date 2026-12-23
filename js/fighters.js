'use strict';
/* ==========================================================
   Figuren: Werte, Posen, Spezial- und Super-Attacken
   ========================================================== */
const AT = {
  human: { P: { s: 5, a: 3, r: 9, dm: 5, kb: 2.4, rg: 17, hs: 14, band: [.88, .3] }, K: { s: 8, a: 4, r: 13, dm: 8, kb: 3.8, rg: 25, hs: 18, band: [.62, 0] }, AK: { s: 4, a: 9, r: 8, dm: 7, kb: 3, rg: 18, hs: 16, band: [1, .1] } },
  small: { P: { s: 4, a: 3, r: 7, dm: 5, kb: 2, rg: 16, hs: 14 }, K: { s: 6, a: 4, r: 10, dm: 7.5, kb: 3.2, rg: 22, hs: 17 }, AK: { s: 3, a: 9, r: 7, dm: 6.5, kb: 2.6, rg: 17, hs: 16 } },
  big: { P: { s: 6, a: 4, r: 11, dm: 6.5, kb: 3, rg: 16, hs: 15 }, K: { s: 10, a: 5, r: 15, dm: 10, kb: 4.6, rg: 22, hs: 19 }, AK: { s: 5, a: 8, r: 10, dm: 6.5, kb: 3, rg: 15, hs: 15 } },
};
function ext(f, A) { const n = f.n; return n < A.s ? ease(n / A.s) : n <= A.s + A.a ? 1 : Math.max(0, 1 - ease((n - A.s - A.a) / A.r)); }

/* ---------- Posen ---------- */
function humanPose(f) {
  const st = f.st, t = f.t, br = Math.sin(t * .08), P = { bx: Math.sin(t * .04) * .9, by: br * .5, lean: .06 + Math.sin(t * .04) * .015, crouch: 1.6 + br * .7, ht: Math.sin(t * .04 + 1) * .4, hy: Math.sin(t * .08 + .9) * .5, hfx: 11 + Math.sin(t * .16) * .5, hfy: 2 + br * 1.1, hbx: 8 - Math.sin(t * .16) * .5, hby: 4 - br * .9, ffx: 8, ffy: 0, fbx: -8, fby: 0, hair: Math.sin(t * .07) * .9 };
  switch (st) {
    case 'walk': { const ph = f.walkPh, s1 = Math.sin(ph), c1 = Math.cos(ph); P.hair = 2.2 + Math.sin(ph * 2) * 1.2; P.ffx = 5 + s1 * 8; P.ffy = -Math.max(0, c1) * 4; P.fbx = -5 - s1 * 8; P.fby = -Math.max(0, -c1) * 4; P.by = -Math.abs(s1) * 1.8; P.hy = Math.abs(c1) * .9; P.hfx = 8 - s1 * 6; P.hfy = 4 - Math.abs(s1) * 2.5; P.hbx = 6 + s1 * 6; P.hby = 5 - Math.abs(s1) * 2.5; P.lean = .12 + Math.abs(c1) * .02; P.crouch = 1.2 + Math.abs(c1) * 1.2; P.bx = 0; break; }
    case 'jump': { const k = clamp(f.vy / 7, -1, 1), u = (1 - k) / 2; P.bx = 0; P.hair = 2.5 - k * 2; P.ffx = lerp(9, 6, u); P.ffy = lerp(-2, -12, u); P.fbx = lerp(-8, -3, u); P.fby = lerp(-1, -8, u); P.crouch = lerp(1, 4, u); P.hfx = lerp(13, 8, u); P.hfy = lerp(-1, -11, u); P.hbx = lerp(-6, 5, u); P.hby = lerp(-3, -12, u); P.lean = .02 + k * .1; P.hy = -k * 1.2; break; }
    case 'punch': { const e = ext(f, f.d.atk.P); if (f.combo % 2 === 0) { P.hfx = lerp(11, 22, e); P.hfy = lerp(2, -1, e); } else { P.hbx = lerp(8, 25, e); P.hby = lerp(4, -1, e); P.hfx = 5; P.hfy = 5; } P.lean = .06 + e * .24; P.bx = e * 3; P.ffx = 10 + e * 3; P.fbx = -10 - e; P.fby = -e * 1.6; P.ht = e * 1.5; P.crouch = 1.5 + e * 1.5; break; }
    case 'kick': { const e = ext(f, f.d.atk.K); P.ffx = lerp(8, 25, e); P.ffy = lerp(0, -23, e); P.lean = -e * .28; P.fbx = -5; P.hfx = 6; P.hfy = -3; P.hbx = -3; P.hby = 6; P.crouch = 1 + e * 2; break; }
    case 'akick': { const e = ext(f, f.d.atk.AK); P.ffx = lerp(7, 20, e); P.ffy = lerp(-9, -3, e); P.fbx = -6; P.fby = -12; P.lean = -.1 - e * .15; P.hfx = 4; P.hfy = -6; P.hbx = -2; P.hby = -8; break; }
    case 'block': P.hfx = 6; P.hfy = -8; P.hbx = 9; P.hby = -6; P.crouch = 4; P.ffx = 10; P.fbx = -9; P.lean = -.06; break;
    case 'hit': P.hair = -3; P.lean = -.34; P.bx = -2.5; P.hfx = 3; P.hfy = 7; P.hbx = -6; P.hby = 4; P.ht = -3.5; P.hy = 1.2; P.ffx = 10; P.ffy = -1.5; P.fbx = -6; P.crouch = 2.5; break;
    case 'stun': P.lean = Math.sin(t * .12) * .18; P.hfx = 2; P.hfy = 14; P.hbx = 0; P.hby = 14; P.crouch = 3; break;
    case 'ko': P.hfx = 6; P.hfy = 12; P.hbx = -4; P.hby = 12; P.ffx = 6; P.fbx = -6; P.lean = -.2; break;
    case 'win': { const b = Math.abs(Math.sin(t * .12)), s2 = Math.sin(t * .12); P.by = -b * 5; P.crouch = 2.5 - b * 2; P.hfx = 12 + s2 * 2; P.hfy = -12 - b * 4; P.hbx = 2 - s2 * 3; P.hby = -9 - b * 3; P.ffx = 6; P.ffy = -b * 2; P.fbx = -6; P.fby = -b * 2; P.lean = -.04 + s2 * .05; P.hy = -b; break; }
    case 'cheer': { const b = Math.abs(Math.sin(t * .2)); P.by = -b * 3; P.hfx = 14; P.hfy = -8 - b * 3; P.hbx = 10; P.hby = -9 - b * 3; break; }
  }
  if (f.land > 0) P.crouch += f.land * .8;
  if (f.d.posex) f.d.posex(f, P);
  return P;
}
function animalPose(f) {
  const st = f.st, t = f.t, tw = Math.pow(Math.max(0, Math.sin(t * .045 + f.pi * 2)), 14), P = { bx: 0, by: Math.sin(t * .1) * .6, sx: 1 - Math.sin(t * .1) * .015, sy: 1 + Math.sin(t * .1) * .03, lean: 0, arm: Math.max(0, Math.sin(t * .05)) * .06, kick: 0, head: Math.sin(t * .05) * .7, tail: Math.sin(t * .07) * .7, ear: tw * .7 + Math.sin(t * .1) * .05, wing: .12 + Math.sin(t * .09) * .1 + tw * .35 };
  switch (st) {
    case 'walk': { const ph = f.walkPh; P.by = -Math.abs(Math.sin(ph)) * 3.2; P.head = Math.sin(ph * 2) * 1; P.sy = 1 + Math.sin(ph * 2) * .055; P.sx = 1 - Math.sin(ph * 2) * .04; P.ear = .25 + Math.sin(ph * 2 + 1.2) * .5; P.wing = .35 + Math.abs(Math.sin(ph + .6)) * .45; P.tail = Math.sin(ph) * 1.3; P.arm = Math.max(0, Math.sin(ph)) * .12; break; }
    case 'jump': { const k = clamp(f.vy / 7, -1, 1); P.sy = 1 - k * .09; P.sx = 1 + k * .06; P.ear = k * .9 + .1; P.wing = .55 + Math.sin(t * .95) * .45; P.tail = 1 + k * .6; P.head = -k * 1.5; P.arm = .15; break; }
    case 'punch': { const e = ext(f, f.d.atk.P); P.arm = e; P.head = e * 2.4; P.bx = e * 3.5; P.ear = e * .7; P.sx = 1 + e * .06; P.sy = 1 - e * .04; P.wing = e * .7; P.tail = -e; break; }
    case 'kick': { const e = ext(f, f.d.atk.K); P.kick = e; P.bx = -e * 2; P.sy = 1 - e * .05; P.sx = 1 + e * .03; P.tail = e * 1.8; P.ear = e * .6; P.head = -e * 1.2; P.wing = e * .5; break; }
    case 'akick': { const e = ext(f, f.d.atk.AK); P.kick = e; P.arm = e * .5; P.sy = .96; break; }
    case 'block': P.bx = -2; P.sy = .9; P.sx = 1.04; P.head = -2; P.arm = -.3; break;
    case 'hit': P.bx = -4.5; P.head = -3; P.sy = 1.1; P.sx = .9; P.ear = 1.1; P.wing = .9; P.tail = -1.2; break;
    case 'stun': P.bx = Math.sin(t * .12) * 2; P.sy = .95; P.ear = .8; break;
    case 'win': { const b = Math.abs(Math.sin(t * .2)); P.by = -b * 7; P.sy = 1 + b * .08; P.sx = 1 - b * .04; P.ear = b; P.wing = .5 + Math.sin(t * .8) * .5; P.tail = b * 2; P.arm = b * .5; P.head = b; break; }
    case 'cheer': { const b = Math.abs(Math.sin(t * .25)); P.by = -b * 4; P.ear = b; break; }
  }
  if (f.land > 0) { P.sy *= 1 - .1 * f.land / 6; P.sx *= 1 + .06 * f.land / 6; }
  if (f.d.posex) f.d.posex(f, P);
  return P;
}
function exprFor(f) {
  const st = f.st, X = { t: f.t, walk: f.walkPh, walking: st === 'walk', eye: 'open', mouth: 'smile', brow: 0 };
  if (st === 'punch' || st === 'kick' || st === 'akick' || st === 'spc' || st === 'sup' || st === 'dash') { X.mouth = 'open'; X.brow = 'angry'; X.eye = 'angry'; }
  else if (st === 'hit') { X.eye = 'pain'; X.mouth = 'o'; X.brow = 'sad'; }
  else if (st === 'stun') { X.eye = f.sleep > 0 ? 'blink' : 'dizzy'; X.mouth = 'flat'; }
  else if (st === 'ko') { X.eye = 'x'; X.mouth = 'o'; }
  else if (st === 'win' || st === 'cheer') { X.eye = 'happy'; X.mouth = 'grin'; }
  else if (st === 'block') { X.brow = 'angry'; X.mouth = 'flat'; }
  else if ((f.t + f.blinkOff) % 220 < 6) X.eye = 'blink';
  if (st === 'idle' && f.idleT % 300 > 250) { if (f.d.duo && f.d.cls === 'human') X.mouth = 'kiss'; else if (f.d.id === 'roby') X.mouth = 'kiss'; else if (f.d.id === 'schnicksel') { X.mouth = 'o'; X.eye = 'blink'; } }
  if (f.d.xhook) f.d.xhook(f, X);
  return X;
}

/* ---------- Geschoss-Zeichnungen ---------- */
const PROJ = {
  journal(e) { const v = (e.rot | 0) % 4; c.save(); c.translate(q(e.x), q(e.y)); c.rotate(v * Math.PI / 2); R(-6.5, -5, 13, 10, OUT); R(-5.5, -4, 11, 8, '#8a5530'); R(-5.5, -4, 11, 1, '#a86e44'); R(-1, -4, 1, 8, '#5e3518'); R(1.5, -1, 3, 2, '#d9b77a'); c.restore(); },
  whisky(e) { R(e.x - 4.5, e.y - 5, 9, 10, OUT); R(e.x - 3.5, e.y - 4, 7, 8, '#dcecf2'); R(e.x - 3.5, e.y - 1, 7, 5, '#c8862a'); R(e.x - 2.5, e.y, 2, 2, '#f0b860'); R(e.x + 1, e.y - 3.5, 1, 6, 'rgba(255,255,255,.6)'); },
  heart(e) { heartO(e.x, e.y, 12, '#ff4f9a'); R(e.x - 3, e.y - 3, 1.5, 1, '#ffd0e4'); },
  ball(e) { EO(e.x, e.y, 6, 6, '#e8782a'); L(e.x - 6, e.y, e.x + 6, e.y, .5, '#5a2a10'); const a = e.rot; L(e.x + Math.cos(a) * 6, e.y + Math.sin(a) * 6, e.x - Math.cos(a) * 6, e.y - Math.sin(a) * 6, .5, '#5a2a10'); R(e.x - 3, e.y - 4, 2, 1, '#ffb070'); },
  pizza(e) { EO(e.x, e.y, 7, 3.5 + Math.abs(Math.sin(e.rot)) * 3, '#d9a14a'); E(e.x, e.y, 5.5, 2.5 + Math.abs(Math.sin(e.rot)) * 2.5, '#f2c84b'); R(e.x - 3, e.y - 1, 2, 1.5, '#c63b2a'); R(e.x + 1.5, e.y, 2, 1.5, '#c63b2a'); R(e.x - .5, e.y + 1, 1.5, 1, '#3f7a4b'); },
  lips(e) { E(e.x, e.y, 6, 4, OUT); E(e.x, e.y - 1, 5, 2, '#ff3f7a'); E(e.x, e.y + 1.5, 4.5, 1.8, '#e02a62'); R(e.x - 4, e.y, 8, .5, '#7a1030'); R(e.x - 2, e.y - 2, 2, .5, '#ffb0c8'); },
  flame(e) { const s = e.life / e.life0; E(e.x, e.y, 6 * s + 2, 5 * s + 2, '#ff6a1a'); E(e.x + 1, e.y, 4 * s + 1, 3 * s + 1, '#ffab2a'); E(e.x + 1.5, e.y, 2 * s + .5, 1.5 * s + .5, '#fff3a0'); },
  drop(e) { E(e.x, e.y, 2.5, 2, '#7a3a12'); E(e.x, e.y - .5, 1.5, 1, '#c8742a'); R(e.x - 1, e.y - 1, .5, .5, '#ffe0b0'); },
  zzz(e) { for (let i = 0; i < 3; i++) { const s = 3 + i, zx = e.x - 12 + i * 9, zy = e.y + 6 - i * 7 + Math.sin(e.rot * 3 + i) * 2; R(zx - 1, zy - 1, s * 2 + 2, s * 2 + 3, OUT); R(zx, zy, s * 2, 1.5, '#bfe0ff'); L(zx + s * 2 - 1, zy + 1.5, zx + 1, zy + s * 2 - .5, 1.5, '#bfe0ff'); R(zx, zy + s * 2 - .5, s * 2, 1.5, '#bfe0ff'); } },
  ring(e) { const d = Math.sign(e.vx) || 1; for (let i = 0; i < 3; i++) { const x = e.x - d * i * 6, h = 11 - i * 2.5; L(x, e.y - h, x + d * 4, e.y, 2 - i * .5, i ? '#ffe26b' : '#fff7c0'); L(x + d * 4, e.y, x, e.y + h, 2 - i * .5, i ? '#ffe26b' : '#fff7c0'); } },
  crate(e) { R(e.x - 11, e.y - 9, 22, 18, OUT); R(e.x - 10, e.y - 8, 20, 16, '#d8a23a'); R(e.x - 10, e.y - 8, 20, 2, '#f0c060'); R(e.x - 10, e.y - 1, 20, 1, '#a87a22'); for (let i = 0; i < 4; i++) { R(e.x - 8 + i * 5, e.y - 13, 3, 6, OUT); R(e.x - 7.5 + i * 5, e.y - 12.5, 2, 5, '#5a3a1c'); } },
  bearball(e) { const a = e.rot; c.save(); c.translate(q(e.x), q(e.y)); c.rotate(Math.round(a / (Math.PI / 4)) * Math.PI / 4); blob([[0, 0, 9, 9]], '#73513b', '#583c2b', '#8e6a50'); blob([[0, 0, 8.5, 8.5]], 'rgba(140,230,60,.8)', '#5aa82a', null); EO(-6, -6, 2.5, 2.5, '#73513b'); EO(6, -6, 2.5, 2.5, '#73513b'); bead(-2, -1, 1, 'happy'); bead(3, -1, 1, 'happy'); c.restore(); },
};

/* ---------- Hilfen für Spezialattacken ---------- */
function shoot(f, o, kind, opt) {
  opt = opt || {}; const d = f.d, spd = opt.spd || 5;
  const sx = f.x + f.face * (d.w / 2 + 6), sy = f.y - (opt.hgt != null ? opt.hgt : Math.max(10, d.h * .55));
  const ty = o.y - o.d.h * .5, tt = Math.max(30, Math.abs(o.x - sx)) / spd, g = opt.g || 0;
  return spawn(Object.assign({
    x: sx, y: sy, vx: f.face * spd, vy: opt.vy != null ? opt.vy : clamp((ty - sy) / tt - g * tt / 2, -6, 6), g, own: f, r: 7, dmg: 8, kb: 2.8, hs: 15,
    life: 160, proj: 1, kind, draw: PROJ[kind], rot: 0, spin: .2,
  }, opt));
}
function tagSwap(f) { f.act ^= 1; f.tagOff = -f.face * 26; const m = f.mem[f.act]; m.P = Object.assign({}, f.mem[f.act ^ 1].P); }
function partnerDash(f, o, n, dmg, word) {
  if (n === 0) { tagSwap(f); S.whiff(); }
  f.tagOff *= .7;
  if (n >= 4 && n <= 14) { f.vx = f.face * 4.5; if (!f.hitDone && melee(f, o, 8)) { f.hitDone = true; damage(o, f, dmg * f.pow, 5, { hs: 20, word }); } } else f.vx *= .6;
  return n >= 24;
}

/* ---------- Figuren ---------- */
const FD = {};
function defHuman(id, o) {
  FD[id] = Object.assign({ id, cls: 'human', atk: AT.human, w: 26, h: 84, hp: 110, sp: 2.35, jp: 8.6, pow: 1, wt: 1, style: HUM[o.who || id], who: o.who || id, icon: [-22, -112, 44, 44],
    draw(f, m) { drawHuman(styleFor(this.who), m.P, Object.assign(m.X, { who: this.who, over: this.overFn ? (hx, hy) => this.overFn(f, hx, hy) : null })); }, pose: humanPose }, o);
}
function defAnimal(id, o) {
  const sc = o.sc || 1.25; o.sc = sc; o.w = Math.round(o.w * sc); o.h = Math.round(o.h * sc);
  FD[id] = Object.assign({ id, cls: 'animal', pose: animalPose, pow: 1, wt: 1 }, o);
}
function swimOn() { return (scene === 'fight' && ARN[arena] && ARN[arena].swim) || (scene === 'dialog' && dlg && ARN[dlg.bg].swim) ? 1 : 0; }
function arenaNow() { return scene === 'fight' ? arena : (scene === 'dialog' && dlg ? dlg.bg : -1); }
function styleFor(who) { const cs = typeof COSTUMES !== 'undefined' && COSTUMES[arenaNow()]; return (cs && cs[who]) || (swimOn() && SWIM[who]) || HUM[who]; }

/* ===== Schnabster ===== */
defHuman('schnabster', {
  name: 'SCHNABSTER', pow: 1, hp: 113, sp: 2.45, jp: 8.8, w: 26, h: 82, icon: [-20, -110, 42, 40],
  say: 'Isch bitte disch!', quote: 'Letzte Runde ist, wenn ICH es sage.',
  wins: ['Mon Dieu, war das einfach!', 'Isch bitte disch …', 'Und jetzt eine Cola Zero.', 'Sperrstunde für dich!'],
  overFn(f, hx, hy) { if (f.st === 'block') headphones(hx, hy); },
  spc: { name: 'Hüftschwung', cd: 70, run(f, o, n) {
    if (n < 6) { f.vx = -f.face * .8; return false; }
    if (n <= 18) { f.vx = f.face * 5.6; if (!f.hitDone && melee(f, o, 6)) { f.hitDone = true; damage(o, f, 8 * f.pow, 6, { hs: 20, word: 'BUMM!' }); S.boing(); } }
    else f.vx *= .6; return n >= 26;
  } },
  posex(f, P) { if (f.st === 'sup' && f.n < 70) { const b = Math.sin(f.n * .5); P.hfx = 13; P.hfy = -16 - b * 2; P.hbx = -8; P.hby = -15 + b * 2; P.lean = -.08; P.crouch = 1; P.ffx = 9; P.fbx = -9; P.hy = -1; return; }
    if (f.st === 'spc' || (f.st === 'sup' && f.n > 0)) { P.lean = -.25; P.bx = -3; P.hfx = 2; P.hfy = 10; P.hbx = -2; P.hby = 10; P.ffx = 10; P.fbx = -10; } },
  sup: { name: 'KONSORTEN, ATTACKE!', run(f, o, n) {
    f.inv = 2;
    if (n === 1) { S.lvl(); word('SPATZL-POWER!', f.x, f.y - 100, '#ff8fc8'); flashScr('#ffd0ea', 6); camFx.t = 30; camFx.z = 1.6; camFx.x = f.x;
      if (!SIM) spawn({ screen: 1, own: f, life: 96, nohit: 1, x: 0, y: 0, upd() { },
        draw(e) { const a = Math.min(1, e.t / 8, (96 - e.t) / 10), p = w2s(f.x, f.y - 46), q2 = w2s(o.x, o.y - o.d.h * .5); c.fillStyle = `rgba(14,4,30,${.6 * a})`; c.fillRect(0, 0, W, H);
          c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 10; i++) { const an = e.t * .03 + i * Math.PI / 5, r = 260; c.fillStyle = `rgba(255,${150 + (i % 2) * 60},${200 - (i % 2) * 90},${.11 * a})`; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0] + Math.cos(an) * r, p[1] + Math.sin(an) * r); c.lineTo(p[0] + Math.cos(an + .2) * r, p[1] + Math.sin(an + .2) * r); c.fill(); }
          for (const [pp, rr, col] of [[p, 92, '255,170,220'], [q2, 70, '255,225,150']]) { const g = c.createRadialGradient(pp[0], pp[1], 4, pp[0], pp[1], rr * cam.z); g.addColorStop(0, `rgba(${col},${.5 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(pp[0] - rr * 2, pp[1] - rr * 2, rr * 4, rr * 4); }
          c.globalCompositeOperation = 'source-over';
          for (let i = 0; i < 12; i++) { const yy = (e.t * (1.4 + (i % 4) * .5) + i * 37) % 200; heartO(p[0] + Math.sin(i * 2.4 + e.t * .05) * (40 + i * 7), p[1] + 70 - yy, 5 + (i % 3) * 2, i % 2 ? '#ff7ab8' : '#ffd36b'); } } }); }
    if (n === 30) { camFx.t = 52; camFx.z = 1.2; camFx.x = (f.x + o.x) / 2; }
    const crew = ['piglet', 'drache', 'pipa', 'piter', 'filippo', 'stitchster', 'roby', 'kidbears', 'velma'];
    if (n >= 10 && n <= 66 && n % 7 === 3) {
      const id = crew[((n - 10) / 7 | 0) % crew.length], dir = f.face;
      spawn({ x: dir > 0 ? Math.min(f.x - 40, o.x - 160) : Math.max(f.x + 40, o.x + 160), y: GY, vx: dir * 9.5, own: f, life: 70, nohit: 1, id, hop: rnd(0, 6), done: 0,
        upd(e) { e.x += e.vx; if (!e.done && (o.x - e.x) * dir < 12) { e.done = 1; damage(o, f, 2.2 * f.pow, .4, { unblock: 1, hs: 20, word: pick(['ZACK!', 'OINK!', 'ROAR!', 'BUSSI!', 'MAMMA MIA!', 'PLATSCH!', 'HUI!']), noKo: 1 }); shake(4); flashScr(pick(['#ffd0ea', '#fff0b0', '#c8f0ff']), 2); if (!SIM) for (let i = 0; i < 4; i++) parts.push({ star: 1, x: o.x + rnd(-14, 14), y: o.y - o.d.h * .6 + rnd(-12, 12), vx: rnd(-1.5, 1.5), vy: rnd(-1.8, -.4), life: 22 }); } },
        draw(e) { const cv = CARD[e.id]; if (!cv) return; const d = FD[e.id], k = 1, by = Math.abs(Math.sin((e.t + e.hop) * .5)) * 12; c.save(); c.translate(e.x, e.y - by); c.rotate(dir * Math.sin(e.t * .5) * .12); c.scale(dir * k, k); sprImg(cv); c.restore(); if (e.t % 3 === 0) puff(e.x - dir * 10, GY, 1); } });
      if (!SIM) S.whiff();
    }
    if (n === 78) spawn({ x: o.x, y: -40, vy: 0, own: f, life: 30, nohit: 1, upd(e) { e.vy += 1.6; e.y = Math.min(o.y - o.d.h - 6, e.y + e.vy); },
      draw(e) { c.save(); c.translate(e.x, e.y); c.rotate(-.12); R(-23, -31, 46, 62, OUT); R(-22, -30, 44, 60, '#c9ccd6'); for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { R(-20 + i * 10.5 + (j % 2) * 3, -28 + j * 9.6, 7, 7, (i + j) % 2 ? '#aeb2bf' : '#e6e8f0'); R(-20 + i * 10.5 + (j % 2) * 3, -28 + j * 9.6, 7, 1, '#f6f7fb'); } R(-22, -30, 5, 60, '#8d919e'); R(8, -4, 14, 8, '#f6f7fb'); R(10, -1, 10, 1, '#8d919e'); c.restore(); } });
    if (n === 72) { camFx.t = 30; camFx.z = 1.5; camFx.x = o.x; }
    if (n === 88) { damage(o, f, 6 * f.pow, 6, { unblock: 1, hs: 30, stun: 40, word: 'MON DIEU!' }); flashScr('#fff', 9); shake(13); S.big(); slowmo = 26;
      if (!SIM) { spawn({ x: o.x, y: GY - 2, own: f, life: 26, nohit: 1, upd() { }, draw(e) { const k = e.t / 26; for (const [r, al] of [[20 + k * 110, .7], [10 + k * 70, .5]]) { E(e.x, e.y, r, r * .22, `rgba(255,220,240,${al * (1 - k)})`); E(e.x, e.y, r * .82, r * .17, 'rgba(0,0,0,0)'); } for (let i = 0; i < 10; i++) { const an = i * .63, rr = 14 + k * 90; R(e.x + Math.cos(an) * rr - 1.5, e.y - 6 - Math.abs(Math.sin(an)) * rr * .5, 3, 3, i % 2 ? '#ffd36b' : '#ff8fc8'); } } });
        for (let i = 0; i < 16; i++) parts.push({ x: o.x + rnd(-20, 20), y: o.y - rnd(10, 60), vx: rnd(-2.4, 2.4), vy: rnd(-2.6, -.6), life: rint(30, 54), heart: 1 }); } }
    return n >= 100;
  } },
  ai: { range: 26, spcRange: [20, 110], supRange: [0, 999] },
});

/* ===== Schnicksel ===== */
defHuman('schnicksel', {
  name: 'SCHNICKSEL', pow: 1.02, hp: 128, sp: 2.3, jp: 8.5, w: 27, h: 86, wt: 1.05,
  say: 'Um zehn bin ich im Bett, Spatzl.', quote: 'So. Ich geh dann mal schlafen.',
  wins: ['Das Fenster bleibt gekippt!', 'Das Journal war handgenäht.', 'Darauf eine Mate und Salt-and-Vinegar-Chips.', 'Gute Nacht und tschüss!'],
  spc: { name: 'Journal-Wurf', cd: 55, run(f, o, n) { if (n === 9) { shoot(f, o, 'journal', { spd: 5, dmg: 8 * f.pow, spin: .4 }); S.whiff(); } return n >= 22; } },
  posex(f, P) {
    if (f.st === 'spc') { const e = Math.min(1, f.n / 9); P.hfx = lerp(-8, 20, e); P.hfy = lerp(-14, -2, e); P.lean = -.15 + e * .3; }
    if (f.st === 'sup') { const e = Math.min(1, f.n / 14); P.hfx = lerp(11, -5, e); P.hfy = lerp(2, -12, e); P.hbx = lerp(8, -7, e); P.hby = lerp(4, -11, e); P.lean = -.12 * e; }
  },
  xhook(f, X) { if (f.st === 'sup' && f.n < 30) { X.mouth = 'o'; X.eye = 'blink'; } if (f.st === 'spc' && f.n < 9) X.propF = null; },
  sup: { name: 'BETTZEIT!', run(f, o, n) {
    if (n === 1) { word('*GÄHN*', f.x, f.y - f.d.h - 18, '#bfe0ff'); }
    if (n === 12) { f.bed = spawn({ x: o.x, y: -60, vx: 0, vy: 0, g: 0, own: f, life: 160, r: 0, nohit: 1, kind: 'bed', tx: o.x, ph: 0, draw: drawBed, upd: updBed, tgt: o }); }
    return n >= 80;
  } },
  ai: { range: 28, zone: 1, spcRange: [70, 400], supRange: [0, 999] },
});
function drawBed(e) {
  if (e.ph === 0) { E(e.x, GY + 2, 30 * (1 - Math.max(0, -e.y) / 200) + 10, 3, 'rgba(0,0,0,.35)'); }
  const x = e.x, y = e.y;
  R(x - 31, y - 22, 62, 24, OUT); R(x - 30, y - 21, 6, 22, '#7b4a2a'); R(x + 24, y - 15, 6, 16, '#7b4a2a'); R(x - 30, y - 21, 6, 2, '#96603a');
  R(x - 24, y - 10, 48, 9, '#f4f0e6'); R(x - 24, y - 10, 48, 1.5, '#fff'); R(x - 22, y - 14, 12, 5, '#fff'); box(x - 22, y - 14, 12, 5, '#d8d4cc');
  R(x - 8, y - 12, 32, 6, '#5d7fb8'); for (let i = 0; i < 6; i++) R(x - 6 + i * 5, y - 12, 2, 6, '#7d9fd8'); R(x - 24, y - 1, 48, 2, '#7b4a2a');
}
function updBed(e) {
  e.ph === 0 && (e.tx = lerp(e.tx, e.tgt.x, .07), e.x = e.tx, e.y = Math.min(e.y + 1, -10));
  e.t = (e.t || 0) + 1;
  if (e.ph === 0 && e.t > 36) { e.ph = 1; e.vy = 3; }
  if (e.ph === 1) { e.vy += .9; e.y += e.vy; if (e.y >= GY) { e.y = GY; e.ph = 2; shake(9); S.big(); const o = e.tgt; if (Math.abs(o.x - e.x) < 30 + o.d.w / 2 && o.st !== 'ko') { damage(o, e.own, 22 * e.own.pow, 1, { unblock: 1, stun: 110, sleep: 1, hs: 10, word: 'GUTE NACHT!' }); } else word('DANEBEN!', e.x, GY - 40, '#fff'); for (let i = 0; i < 12; i++) spark(e.x + rnd(-30, 30), GY - 4, '#f4f0e6', 1); } }
  if (e.ph === 2) { e.life = Math.min(e.life, 40); e.alpha = Math.min(1, e.life / 20); }
}

/* ===== Die Schnödels (Mark + Zoe) ===== */
FD.schnoedels = Object.assign({}, {
  id: 'schnoedels', cls: 'human', duo: ['mark', 'zoe'], atk: AT.human, name: 'SCHNÖDELS', w: 26, h: 84, hp: 124, sp: 2.35, jp: 8.6, pow: 1.03, wt: 1, icon: [-22, -112, 44, 44],
  say: 'Moment, wir müssen noch was fangen!', quote: 'Pärchen-Power, Baby!',
  wins: ['*knutsch* *knutsch* *knutsch*', 'Und jetzt weiter Pokémon Go!', 'Doppel-Date gewonnen.'],
  draw(f, m) { drawHuman(styleFor(m.who), m.P, Object.assign(m.X, { who: m.who })); },
  pose: humanPose,
  posex(f, P) { if (f.st === 'spc' && f.n >= 3) { const e = clamp((f.n - 3) / 6, 0, 1); P.ffx = lerp(8, 24, e); P.ffy = lerp(0, -20, e); P.lean = -.3 * e; } if (f.st === 'sup' && f.n < 30) { P.hfx = 13; P.hfy = -6; } },
  xhook(f, X) { if (f.st === 'sup' && f.n > 10 && f.n < 36) X.glint = 1; },
  spc: { name: 'Tag-Team', cd: 65, run(f, o, n) { return partnerDash(f, o, n, 8, 'TAG!'); } },
  sup: { name: 'DOPPEL-DATE!', run(f, o, n) {
    f.inv = 2;
    if (n === 1 && f.mem[f.act].who !== 'mark') tagSwap(f);
    f.tagOff *= .7;
    if (n === 20) { flashScr('#ffd27a', 8); S.sup(); spawn({ x: f.x, y: f.y - 66, own: f, life: 14, kind: 'beam', dir: f.face, nohit: 1, draw: e => { const a = e.life / 14; c.globalAlpha = a; R(e.dir > 0 ? e.x : 0, e.y - 6, e.dir > 0 ? W - e.x : e.x, 12, '#ffe7a0'); R(e.dir > 0 ? e.x : 0, e.y - 2, e.dir > 0 ? W - e.x : e.x, 4, '#fff'); c.globalAlpha = 1; } });
      if (Math.sign(o.x - f.x) === f.face && Math.abs(o.y - f.y) < 70) damage(o, f, 8 * f.pow, .5, { unblock: 1, stun: 55, word: 'GEBLENDET!' }); else word('VERFEHLT!', f.x + f.face * 40, f.y - 100); }
    if (n === 34) tagSwap(f);
    if (n > 34 && n < 70) { const tx = o.x - f.face * (o.d.w / 2 + f.d.w / 2 + 3); if (o.st === 'stun' || o.st === 'hit') { f.x = lerp(f.x, tx, .35); } if ([42, 52, 62].includes(n) && melee(f, o, 10)) damage(o, f, 5 * f.pow, n === 62 ? 6 : 1, { unblock: 1, hs: 20, word: pick(['ZOE!', 'MARK!', 'TEAMWORK!']) }); }
    return n >= 74;
  } },
  ai: { range: 26, spcRange: [20, 120], supRange: [0, 300] },
});

/* ===== Piglet ===== */
defAnimal('piglet', {
  name: 'PIGLET', sc: 1.25, atk: AT.small, pow: 0.94, hp: 107, sp: 2.75, jp: 9, w: 24, h: 50, wt: .85, icon: [-14, -60, 34, 30],
  draw(f, m) { drawPiglet(m.P, Object.assign(m.X, { butt: (f.st === 'sup' && f.n > 4 && f.n < 66) || (f.st === 'idle' && f.idleT % 420 > 350), prop: (f.st === 'spc' && f.n < 10) ? (x, y) => PROJ.whisky({ x, y: y - 3 }) : (f.st === 'win' ? (x, y) => PROJ.whisky({ x: x + 1, y: y - 4 }) : null) })); },
  say: 'Wer hat meinen Whisky?!', quote: 'Darauf erstmal einen Whisky.',
  wins: ['Prost, ihr Lappen!', 'Stitchster, Schatz, hast du das gesehen?', 'Ich wackel dann mal weiter.'],
  posex(f, P) { if (f.st === 'spc') { const e = Math.min(1, f.n / 10); P.arm = -1 + e * 2; P.head = -1 + e * 2; } },
  spc: { name: 'Whisky-Wurf', cd: 55, run(f, o, n) { if (n === 10) { shoot(f, o, 'whisky', { spd: 4.6, g: .16, dmg: 8 * f.pow, stun: 16, onHit: () => S.glass() }); S.whiff(); } return n >= 22; } },
  sup: { name: 'POPO-WACKLER!', run(f, o, n) {
    f.inv = 2; f.vx = 0;
    if (n % 8 === 0) parts.push({ x: f.x + rnd(-10, 10), y: f.y - 30, vx: rnd(-.5, .5), vy: -.8, life: 40, heart: 1 });
    if (n === 14 || n === 32 || n === 50) { S.boing(); for (const dir of [1, -1]) spawn({ x: f.x + dir * 14, y: GY, vx: dir * 4.2, vy: 0, g: 0, own: f, life: 120, kind: 'wave', r: 0, box: [12, 22], dmg: 7 * f.pow, kb: 4.5, hs: 18, chip: 1, word: 'WACKEL!', draw: e => { const s = (e.t || 0) % 6 < 3; for (let i = 0; i < 3; i++) { E(e.x, e.y - 2 - i * 6, 7 - i * 1.5 + (s ? 1 : 0), 2.5, i % 2 ? '#ffb0d0' : '#ff7fb5'); } E(e.x, e.y - 1, 10, 2, 'rgba(255,127,181,.4)'); } }); }
    return n >= 70;
  } },
  ai: { range: 18, spcRange: [60, 300], supRange: [0, 250] },
});

/* ===== Kleiner Drache ===== */
defAnimal('drache', {
  name: 'KL. DRACHE', sc: 1.3, atk: AT.big, pow: 1, hp: 120, sp: 2.5, jp: 9.4, w: 46, h: 28, wt: .95, icon: [6, -36, 34, 30],
  draw(f, m) { drawDrache(m.P, Object.assign(m.X, { mouth: (f.st === 'spc' && f.n > 6) || (f.st === 'sup' && f.dive) ? 'open' : m.X.mouth })); },
  say: 'Ich wohne im blauen Säckchen. Roar.', quote: 'Klein, golden und gefährlich.',
  wins: ['Roar! (etwas lauter)', 'Das war mein Schatz!', 'Wer will gegrillt werden?'],
  posex(f, P) { if (f.st === 'sup') { P.wing = 1.4 + Math.sin(f.t * .6) * .6; } },
  spc: { name: 'Feueratem', cd: 60, run(f, o, n) {
    if (n >= 8 && n <= 26 && n % 4 === 0) { const s = spawn({ x: f.x + f.face * (f.d.w / 2 + 8), y: f.y - 16, vx: f.face * 3.4, vy: rnd(-.3, .3), g: 0, own: f, life: 16, life0: 16, r: 8, dmg: 2.4 * f.pow, kb: 1.2, hs: 10, kind: 'flame', draw: PROJ.flame, word: n === 16 ? 'HEISS!' : null }); s.life0 = 16; S.whiff(); }
    return n >= 32;
  } },
  sup: { name: 'DRACHENSTURZ!', run(f, o, n) {
    f.inv = 2;
    if (n === 1) { f.vy = -13; f.y -= 1; f.tx = o.x; S.jump(); }
    if (n < 22) { f.vx = 0; }
    if (n >= 22 && n < 60) { f.hide = 1; f.y = -80; f.vy = 0; f.tx = lerp(f.tx, o.x, .06); f.shadowX = f.tx; }
    if (n === 60) { f.hide = 0; f.x = f.tx; f.y = -40; f.vy = 13; f.dive = 1; S.sup(); }
    if (f.dive) { spawn({ x: f.x + rnd(-6, 6), y: f.y - 10, vx: 0, vy: -1, g: 0, own: f, life: 12, life0: 12, nohit: 1, kind: 'flame', draw: PROJ.flame }); }
    if (f.dive && f.y >= GY) { f.dive = 0; f.shadowX = null; shake(12); S.big(); spawn({ x: f.x, y: GY - 10, own: f, life: 22, nohit: 1, kind: 'boom', draw: drawBoom });
      if (Math.abs(o.x - f.x) < 42 + o.d.w / 2 && o.y > GY - 60) damage(o, f, 26 * f.pow, 7, { unblock: 1, hs: 30, word: 'KAWUMM!' }); else word('DANEBEN!', f.x, GY - 50); f.n = Math.max(f.n, 100); }
    return n >= 118 || (n > 60 && n < 100 && f.y >= GY && !f.dive);
  } },
  ai: { range: 20, zone: 0, spcRange: [10, 70], supRange: [0, 999] },
});
function drawBoom(e) { const k = 1 - e.life / 22; E(e.x, e.y, 20 + k * 30, 10 + k * 14, `rgba(255,140,40,${.7 * (1 - k)})`); E(e.x, e.y, 12 + k * 20, 6 + k * 9, `rgba(255,230,120,${.8 * (1 - k)})`); }

/* ===== Prinzessin Pipa ===== */
defAnimal('pipa', {
  name: 'PRINZ. PIPA', sc: 1.18, atk: AT.big, pow: 0.92, hp: 112, sp: 1.95, jp: 7.4, w: 54, h: 36, wt: 1.2, icon: [2, -40, 36, 32],
  draw(f, m) { drawTri(m.P, Object.assign(m.X, { frill: (f.st === 'spc' && f.n > 4 && f.n < 20) || (f.st === 'sup' && f.n < 40) ? 1 : 0 }), TRIPAL.pipa); },
  say: 'Schnicksel? Bist du das? *Side-Eye*', quote: 'Und WO bleibt mein Boyfriend, Schnabster?!',
  wins: ['Ich bin Single und gefährlich.', 'Kein Match. Nächster!', 'Eine Prinzessin verliert nicht.'],
  xhook(f, X) { if (f.st === 'idle' && (f.t % 400) < 60) X.eye = 'happy'; },
  spc: { name: 'Herz-Schuss', cd: 55, run(f, o, n) { if (n === 10) { shoot(f, o, 'heart', { spd: 4.2, dmg: 7 * f.pow, love: 90, hgt: 20 }); S.kiss(); } return n >= 24; } },
  sup: { name: 'SWIPE RIGHT!', run(f, o, n) {
    f.inv = 2; f.vx = 0;
    if (n === 1) f.phone = spawn({ x: W / 2, y: 120, own: f, life: 70, nohit: 1, screen: 1, kind: 'phone', t: 0, tgt: o, draw: drawPhone, upd: e => { e.t++; } });
    if (n === 40) { S.whiff(); spawn({ x: f.face > 0 ? -20 : W + 20, y: GY, vx: f.face * 11, g: 0, own: f, life: 80, kind: 'swipe', box: [26, 200], dmg: 22 * f.pow, kb: 7, hs: 30, unblock: 1, word: 'KEIN MATCH!', hits: 1, draw: e => { R(e.x - 26, 0, 52, GY, 'rgba(255,79,154,.35)'); R(e.x - 4, 0, 8, GY, 'rgba(255,255,255,.6)'); for (let i = 0; i < 6; i++) heartO(e.x + rnd(-20, 20), rnd(20, GY - 10), 10, '#ff4f9a'); } }); }
    return n >= 60;
  } },
  ai: { range: 20, zone: 1, spcRange: [60, 400], supRange: [0, 999] },
});
function drawPhone(e) {
  const t = e.t, k = ease(Math.min(1, t / 12)), y = lerp(-80, e.y, k), x = e.x;
  R(x - 36, y - 60, 72, 124, OUT); R(x - 34, y - 58, 68, 120, '#26222e'); R(x - 31, y - 52, 62, 104, '#fdf3f7'); R(x - 8, y - 56, 16, 2, '#4a4458');
  R(x - 28, y - 48, 56, 60, '#f7c6df'); E(x, y - 22, 16, 16, '#fff'); if (e.tgt.d) { c.save(); c.beginPath(); c.rect(x - 28, y - 48, 56, 60); c.clip(); const ic = ICON[e.tgt.d.id]; if (ic) c.drawImage(ic, x - 26, y - 46, 52, 52); c.restore(); }
  if (t > 28) { c.globalAlpha = Math.min(1, (t - 28) / 6); E(x, y - 18, 22, 22, 'rgba(255,40,80,.25)'); L(x - 14, y - 32, x + 14, y - 4, 4, '#e8203a'); L(x - 14, y - 4, x + 14, y - 32, 4, '#e8203a'); c.globalAlpha = 1; }
  EO(x - 16, y + 34, 8, 8, '#fff'); L(x - 19, y + 31, x - 13, y + 37, 1.5, '#e8203a'); L(x - 19, y + 37, x - 13, y + 31, 1.5, '#e8203a');
  EO(x + 16, y + 34, 8, 8, '#fff'); heart(x + 16, y + 34, 9, '#2fc480');
}

/* ===== Piter ===== */
defAnimal('piter', {
  name: 'PITER', sc: 1.18, atk: AT.big, pow: 1.03, hp: 112, sp: 2.15, jp: 7.8, w: 54, h: 36, wt: 1.15, icon: [2, -40, 36, 32],
  draw(f, m) { drawTri(m.P, m.X, TRIPAL.piter); if (f.st === 'sup' && f.n < 44) spezi(f.x + 30, f.y - 30 + Math.sin(f.t) * 2); },
  say: 'Bestellt von Pipa Schwaiger. Geliefert zum Siegen.', quote: 'Erstmal ein Spezi mit den Jungs.',
  wins: ['Und jetzt Basketball im Park!', 'Wo ist mein Spezi?', 'Die Jungs wären stolz.'],
  spc: { name: 'Basketball', cd: 60, run(f, o, n) { if (n === 10) { shoot(f, o, 'ball', { spd: 4.4, g: .2, bounce: 2, dmg: 8 * f.pow, vy: -3.5, hgt: 24, spin: .3, onBounce: () => S.boing() }); } return n >= 24; } },
  sup: { name: 'SPEZI-SLAM!', run(f, o, n) {
    f.inv = 2;
    if (n < 12) f.vx = 0;
    if (n >= 12 && n <= 40 && n % 3 === 0) { spawn({ x: f.x + f.face * 34, y: f.y - 30, vx: f.face * rnd(6, 8), vy: rnd(-1.6, .3), g: .06, own: f, life: 60, r: 5, dmg: 1.5 * f.pow, kb: .4, hs: 8, kind: 'drop', draw: PROJ.drop, word: n === 21 ? 'SPRITZ!' : null }); if (n % 6 === 0) noise(.05, .05, 2500); }
    if (n === 44) { f.vy = -9.5; f.y -= 1; f.vx = clamp((o.x - f.x) / 36, -5, 5); f.air = 1; S.jump(); }
    if (n > 44 && f.air && f.y >= GY) { f.air = 0; shake(10); S.big(); spawn({ x: f.x, y: GY - 6, own: f, life: 22, nohit: 1, kind: 'boom', draw: drawBoom }); if (Math.abs(o.x - f.x) < 40 + o.d.w / 2 && o.y > GY - 70) damage(o, f, 11 * f.pow, 6, { unblock: 1, hs: 26, word: 'SLAM DUNK!' }); f.n = 110; }
    return n >= 124 || n > 200;
  } },
  ai: { range: 20, zone: 1, spcRange: [60, 300], supRange: [0, 220] },
});
function spezi(x, y) { R(x - 4, y - 10, 8, 20, OUT); R(x - 3, y - 9, 6, 18, '#5a2a12'); R(x - 2, y - 14, 4, 5, OUT); R(x - 1.5, y - 13.5, 3, 4.5, '#5a2a12'); R(x - 3, y - 4, 6, 7, '#f29a2a'); R(x - 2, y - 2, 4, 1.5, '#2a4aa8'); R(x - 2.5, y - 15, 5, 1.5, '#c8c8d0'); R(x + 1.5, y - 8, .5, 14, 'rgba(255,255,255,.4)'); }

/* ===== Filippo ===== */
defAnimal('filippo', {
  name: 'FILIPPO', sc: 1.45, atk: AT.small, pow: 1.06, hp: 87, sp: 3, jp: 9.2, w: 28, h: 22, wt: .8, icon: [-2, -24, 24, 22],
  draw(f, m) { drawFilippo(m.P, Object.assign(m.X, { hat: f.st === 'sup' || f.st === 'win', stache: f.st === 'win' || f.st === 'sup' })); },
  say: 'Ciao ragazzi!', quote: 'Tutto bene! Pizza?',
  wins: ['Mamma mia, che vittoria!', 'Ecco la pizza!', 'Andiamo, amici!'],
  xhook(f, X) { if (X.eye === 'open' || X.eye === 'angry') X.eye = 'happy'; },
  spc: { name: 'Pizza-Frisbee', cd: 55, run(f, o, n) {
    if (n === 8) { const e = shoot(f, o, 'pizza', { spd: 6.5, vy: 0, hgt: 14, dmg: 7 * f.pow, hits: 1, spin: .4, life: 200, boomer: 1 }); e.ax = -f.face * .17; S.whiff(); }
    return n >= 20;
  } },
  sup: { name: 'MAMMA MIA!', run(f, o, n) {
    f.inv = 2; f.vx = 0;
    if (n === 18) { S.sup(); spawn({ x: f.x - f.face * 50, y: GY - 26, vx: f.face * 5.5, g: 0, own: f, life: 200, r: 24, dmg: 24 * f.pow, kb: 6.5, hs: 28, unblock: 1, word: 'MAMMA MIA!', kind: 'wheel', rot: 0, spin: .12 * f.face, draw: drawWheel }); }
    return n >= 36;
  } },
  ai: { range: 14, zone: 1, spcRange: [40, 260], supRange: [0, 999] },
});
function drawWheel(e) {
  const x = e.x, y = e.y; EO(x, y, 26, 26, '#c98a3a', 1.5); E(x, y, 22, 22, '#e8b048'); E(x, y, 20, 20, '#f2c84b');
  for (let i = 0; i < 7; i++) { const a = e.rot + i * Math.PI * 2 / 7, r = 12 + (i % 2) * 4; E(x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 3, '#c63b2a'); R(x + Math.cos(a + .4) * 8 - 1, y + Math.sin(a + .4) * 8 - 1, 2, 2, '#3f7a4b'); }
  for (let i = 0; i < 4; i++) { const a = e.rot + i * Math.PI / 2; L(x, y, x + Math.cos(a) * 20, y + Math.sin(a) * 20, .5, '#d99a3a'); }
}

/* ===== Stitchster ===== */
defAnimal('stitchster', {
  name: 'STITCHSTER', sc: 1.18, atk: AT.big, hp: 135, sp: 1.85, jp: 7, w: 60, h: 36, wt: 1.3, pow: 1.1, icon: [2, -44, 38, 34],
  draw(f, m) { drawStitchster(m.P, Object.assign(m.X, { sore: f.sore > 0 || (f.st === 'stun' && f.sore > 0) })); },
  say: 'Ich kam im Karton. Ich hab alles gesehen.', quote: 'Mein Rücken… aber gewonnen.',
  wins: ['Chillen ist auch ein Sport.', 'Piglet, Schatz, ich hab gewonnen!', 'Kann jemand meinen Rücken massieren?'],
  xhook(f, X) { if (f.sore > 0) { X.eye = 'pain'; X.mouth = 'o'; } },
  spc: { name: 'Draufschmeißen', cd: 65, run(f, o, n) {
    if (n === 6) { f.vy = -6.5; f.y -= 1; f.vx = f.face * 4.2; f.air = 1; S.jump(); }
    if (n > 6 && f.air && f.y >= GY) { f.air = 0; shake(6); S.land(); if (Math.abs(o.x - (f.x + f.face * 10)) < f.d.w / 2 + o.d.w / 2 + 2 && o.y > GY - 50) damage(o, f, 11 * f.pow, 3, { hs: 22, word: 'PLUMPS!' }); f.n = Math.max(f.n, 30); }
    if (!f.air && n > 30) f.vx *= .6;
    return n >= 40;
  } },
  sup: { name: 'KUSCHEL-LAWINE!', run(f, o, n) {
    f.inv = 2;
    if (n === 1) { f.vy = -14; f.y -= 1; f.tx = o.x; S.jump(); }
    if (n < 18) f.vx = 0;
    if (n >= 18 && n < 52) { f.hide = 1; f.y = -90; f.vy = 0; f.tx = lerp(f.tx, o.x, .07); f.shadowX = f.tx; }
    if (n === 52) { f.hide = 0; f.x = f.tx; f.y = -50; f.vy = 12; f.dive = 1; }
    if (f.dive && f.y >= GY) { f.dive = 0; f.shadowX = null; shake(14); S.big(); spawn({ x: f.x, y: GY - 6, own: f, life: 22, nohit: 1, kind: 'boom', draw: drawBoom });
      if (Math.abs(o.x - f.x) < 50 + o.d.w / 2 && o.y > GY - 60) damage(o, f, 27 * f.pow, 6, { unblock: 1, hs: 30, word: 'FLAUSCH-BUMM!' }); else word('DANEBEN!', f.x, GY - 50);
      f.n = 100; f.sore = 50; word('AUA, MEIN RÜCKEN!', f.x, GY - 60, '#ffb0a0'); }
    return n >= 140 || (n > 100 && f.y >= GY && !f.dive);
  } },
  ai: { range: 22, spcRange: [30, 90], supRange: [0, 999] },
});

/* ===== Roby ===== */
defAnimal('roby', {
  name: 'ROBY', sc: 1.3, atk: AT.small, pow: 0.97, hp: 93, sp: 2.8, jp: 9.2, w: 22, h: 40, wt: .85, icon: [-10, -42, 26, 26],
  draw(f, m) { drawRoby(m.P, Object.assign(m.X, { mouth: (f.st === 'spc' && f.n < 14) || f.st === 'sup' ? 'kiss' : m.X.mouth })); },
  say: 'Komm her, du kriegst ein Bussi!', quote: 'Schmatz! Und tschüss.',
  wins: ['Noch ein Bussi zum Abschied?', 'Frech? Ich? Niemals.', 'Ich knutsch dann mal weiter.'],
  spc: { name: 'Knutscher', cd: 70, run(f, o, n) { if (n === 10) { shoot(f, o, 'lips', { spd: 4.6, dmg: 4 * f.pow, stun: 55, word: 'SCHMATZ!', hgt: 28 }); S.kiss(); } return n >= 24; } },
  sup: { name: 'KNUTSCH-GEWITTER!', run(f, o, n) {
    f.inv = 2;
    const tx = o.x - f.face * (o.d.w / 2 + f.d.w / 2 + 2);
    if (n < 14) { f.x = lerp(f.x, tx, .3); }
    if (n >= 14 && n <= 62) { f.x = lerp(f.x, tx, .4); if (n % 8 === 6) { damage(o, f, 3 * f.pow, .3, { unblock: 1, hs: 20, word: pick(['SCHMATZ!', 'MUAH!', 'BUSSI!']), noKo: 1 }); o.marks = Math.min(8, (o.marks || 0) + 1); S.kiss(); for (let i = 0; i < 3; i++) parts.push({ x: o.x + rnd(-8, 8), y: o.y - o.d.h * .7, vx: rnd(-1, 1), vy: -1.2, life: 40, heart: 1 }); } }
    if (n === 68) damage(o, f, 5 * f.pow, 6.5, { unblock: 1, hs: 26, word: 'TSCHÜSSI!' });
    return n >= 78;
  } },
  ai: { range: 16, spcRange: [40, 220], supRange: [0, 160] },
});

/* ===== Kidbears ===== */
defAnimal('kidbears', {
  name: 'BÄRCHEN-MAFIA', sc: 1.35, atk: AT.small, pow: 0.96, hp: 114, sp: 2.9, jp: 9.4, w: 20, h: 32, wt: .8, duo: ['grey', 'brown'], icon: [-8, -34, 24, 24],
  draw(f, m) { drawBear(m.P, m.X, m.who); },
  say: 'Doppelt so süß, doppelt so gefährlich.', quote: 'Bärenstark im Doppelpack!',
  wins: ['Ghetto-Faust!', 'Wir sind klein, aber zu zweit.', 'Bär-Bär-Sieg!'],
  spc: { name: 'Tag-Team', cd: 50, run(f, o, n) { return partnerDash(f, o, n, 8, 'TAG!'); } },
  posex(f, P) { if (f.st === 'spc' && f.n > 3) { P.kick = clamp((f.n - 3) / 5, 0, 1); P.arm = P.kick; } },
  sup: { name: 'DOPPELPACK!', run(f, o, n) {
    f.inv = 2; f.vx = 0;
    if (n === 16) { const p = f.mem[f.act ^ 1]; p.hide = 1; S.boing(); f.ball = spawn({ x: f.x + f.face * 12, y: f.y - 20, vx: f.face * 5, vy: -4, g: .32, own: f, life: 150, r: 13, dmg: 8 * f.pow, kb: 1.5, hs: 26, hits: 3, hcd: 10, unblock: 1, bounce: 3, kind: 'bearball', spin: .35 * f.face, chip: 1, word: 'BÄRENSTARK!', draw: PROJ.bearball, onBounce: () => S.boing(), onEnd: () => { p.hide = 0; } }); }
    return n >= 30;
  } },
  ai: { range: 14, spcRange: [20, 110], supRange: [0, 260] },
});

/* ===== Velma ===== */
defAnimal('velma', {
  name: 'VELMA', sc: 1.25, atk: AT.big, pow: 1, hp: 95, sp: 2.2, jp: 8.4, w: 30, h: 46, wt: 1, icon: [-14, -50, 32, 30],
  draw(f, m) { drawVelma(m.P, Object.assign(m.X, { reach: (f.reach || 0) / f.d.sc })); },
  say: 'Acht Arme, null Stress.', quote: 'Ganz entspannt bleiben, Süße.',
  wins: ['Tintenklar gewonnen.', 'Piglet, Mädelsabend?', 'Acht Arme für acht Siege.'],
  spc: { name: 'Tentakel-Peitsche', cd: 80, run(f, o, n) {
    const out = n < 9 ? ease(n / 9) : n < 13 ? 1 : Math.max(0, 1 - (n - 13) / 9); f.reach = out * 70;
    if (n >= 7 && n <= 13 && !f.hitDone && melee(f, o, f.reach)) { f.hitDone = true; damage(o, f, 6 * f.pow, -2.5, { hs: 20, word: 'SCHLÜRF!' }); }
    if (n >= 22) { f.reach = 0; return true; } return false;
  } },
  sup: { name: 'TINTENFONTÄNE!', run(f, o, n) {
    f.inv = 2; f.vx = 0;
    if (n === 6) { o.ink = 160; S.big(); for (let i = 0; i < 16; i++) parts.push({ x: o.x + rnd(-20, 20), y: o.y - o.d.h / 2, vx: rnd(-3, 3), vy: rnd(-3, 1), life: 30, col: '#2a1a3a', sz: 3 }); }
    if (n >= 16 && n <= 64 && n % 6 === 4) { const tx = o.x + rnd(-6, 6); spawn({ x: tx, y: GY, own: f, life: 22, t: 0, kind: 'tent', r: 0, box: [8, 40], dmg: 3 * f.pow, kb: .4, hs: 16, unblock: 1, hits: 1, word: n === 22 ? 'TENTAKEL!' : null, noKo: n < 60, draw: drawTent, upd: e => { e.t++; } }); }
    return n >= 76;
  } },
  ai: { range: 22, zone: 1, spcRange: [30, 95], supRange: [0, 999] },
});
function drawTent(e) { const k = e.t < 6 ? e.t / 6 : e.t > 16 ? (22 - e.t) / 6 : 1, h = 44 * k; for (let i = 0; i < 6; i++) { const y = e.y - h * i / 6, x = e.x + Math.sin(i * .9 + e.t * .5) * 3; L(x, y, e.x + Math.sin((i + 1) * .9 + e.t * .5) * 3, e.y - h * (i + 1) / 6, 7 - i * .8, OUT); } for (let i = 0; i < 6; i++) { const y = e.y - h * i / 6, x = e.x + Math.sin(i * .9 + e.t * .5) * 3; L(x, y, e.x + Math.sin((i + 1) * .9 + e.t * .5) * 3, e.y - h * (i + 1) / 6, 5 - i * .7, '#f3b83e'); R(x + 1, y - 2, .5, .5, '#ffe7b0'); } E(e.x, e.y, 12, 2.5, 'rgba(60,30,10,.5)'); }

/* ===== Timo alias T. Speck (Boss im Gehölz) ===== */
HUM.timo && defHuman('timo', {
  name: 'T. SPECK', boss: 1, hp: 120, sp: 2.05, jp: 7.8, w: 30, h: 88, wt: 1.25, pow: 1.04,
  say: 'Wer hat die Kasse gemacht?', quote: 'Sag ich doch. Anu sagt das übrigens auch.',
  wins: ['Sag ich doch.', 'Und jetzt Inventur.', 'Die Musik war zu laut.', 'Anu hat es vorhergesagt.'],
  xhook(f, X) { if (!X.brow) X.brow = 'angry'; if (X.mouth === 'smile') X.mouth = 'flat'; },
  posex(f, P) { if (f.st === 'spc') { const e = Math.min(1, f.n / 10); P.ffy = e < 1 ? -10 * (1 - e) : 0; P.ffx = 12; P.crouch = 2 + e * 3; P.hfx = 12; P.hfy = -6 + e * 10; } if (f.st === 'sup') { P.hfx = 6; P.hfy = -16; P.hbx = 2; P.hby = -15; } },
  spc: { name: 'Speck-Stampfer', cd: 65, run(f, o, n) {
    if (n === 10) { shake(5); S.big(); puff(f.x + f.face * 14, GY - 2, 6); spawn({ x: f.x + f.face * 20, y: GY, vx: f.face * 4.4, vy: 0, g: 0, own: f, life: 90, kind: 'wave', r: 0, box: [12, 20], dmg: 8 * f.pow, kb: 4, hs: 18, chip: 1, word: 'STAMPF!', draw: e => { const s2 = e.t % 6 < 3; for (let i = 0; i < 3; i++) E(e.x, e.y - 2 - i * 6, 8 - i * 1.5 + (s2 ? 1 : 0), 2.5, i % 2 ? '#c9b89a' : '#8a7a62'); E(e.x, e.y - 1, 11, 2, 'rgba(90,70,50,.4)'); } }); }
    return n >= 26;
  } },
  sup: { name: 'INVENTUR!', run(f, o, n) {
    f.inv = 2; f.vx = 0;
    if (n === 3 && !SIM) { // Anu schaut vorbei und sagt etwas Unwiderlegbares
      const dir = f.face, ax = clamp(f.x - dir * 34, 30, W - 30);
      word(pick(['MERKUR IST RÜCKLÄUFIG!', 'LIMETTEN HABEN GEFÜHLE!', 'MONTAG IST EIGENTLICH SONNTAG!', 'WASSER IST GAR NICHT NASS!', 'INVENTUR NUR BEI VOLLMOND!']), ax, GY - 100, '#ffd36b'); word('HÄ?!', o.x, o.y - o.d.h - 14, '#fff');
      spawn({ x: ax, y: GY, own: f, life: 64, nohit: 1, upd() { }, draw(e) { const b = Math.abs(Math.sin(e.t * .3)), a = Math.min(1, e.t / 6, (64 - e.t) / 6); c.globalAlpha = clamp(a, 0, 1); hdCameo('anu', 'anu', { bx: 0, by: -b * 1.5, lean: .05, crouch: 1.5, ht: 0, hy: 0, hfx: 15, hfy: 1 - b * 5, hbx: -4, hby: 2 + b * 3, ffx: 6, ffy: 0, fbx: -6, fby: 0 }, { eye: e.t % 50 < 4 ? 'blink' : 'open', mouth: e.t % 10 < 5 ? 'open' : 'grin', t: e.t }, dir, e.x, e.y, 1); c.globalAlpha = 1; } });
    }
    if (n >= 10 && n <= 46 && n % 9 === 1) spawn({ x: clamp(o.x + rnd(-24, 24), 20, W - 20), y: -20, vx: 0, vy: 5, g: .25, own: f, life: 120, r: 11, dmg: 6.5 * f.pow, kb: 2, hs: 20, unblock: 1, kind: 'crate', word: n === 10 ? 'INVENTUR!' : null, draw: PROJ.crate, onHit: () => S.glass() });
    return n >= 60;
  } },
  ai: { range: 26, zone: 1, spcRange: [50, 260], supRange: [0, 999] },
});
/* ===== Der Wecker (Endgegner, hat eine Schlummertaste) ===== */
defAnimal('wecker', {
  name: 'DER WECKER', boss: 1, snooze: 1, sc: 1.4, atk: AT.big, hp: 84, sp: 2.3, jp: 8.6, w: 34, h: 46, wt: 1.2, icon: [0, 0, 1, 1],
  draw(f, m) { drawWecker(m.P, Object.assign(m.X, { ring: f.st === 'spc' || f.st === 'sup' || f.st === 'win' })); },
  say: 'RRRRING! Sieben Uhr, Schnabster!', quote: 'Aufstehen. Jetzt.',
  wins: ['Aufstehen. Jetzt.', 'RRRRING! Der frühe Vogel!', 'Schlummern ist für Verlierer.'],
  spc: { name: 'Klingelstreich', cd: 60, run(f, o, n) { if (n === 8 || n === 16) { shoot(f, o, 'ring', { spd: 5.2, dmg: 4.5 * f.pow, vy: 0, r: 12, stun: n === 16 ? 22 : 0, word: n === 16 ? 'RRRING!' : null }); S.glass(); } return n >= 28; } },
  sup: { name: 'SIEBEN UHR!', run(f, o, n) {
    f.inv = 2; f.vx = 0; if (n === 1) flashScr('#fff3b0', 10);
    if (n >= 10 && n <= 58 && n % 8 === 2) { shake(6); S.glass(); for (const dir of [1, -1]) spawn({ x: f.x + dir * 20, y: f.y - f.d.h * .5, vx: dir * 7, vy: 0, g: 0, own: f, life: 60, r: 16, dmg: 3.6 * f.pow, kb: 1.2, hs: 16, chip: 1, kind: 'ring', draw: PROJ.ring }); }
    if (n === 62) word('AUFSTEHEN!', f.x, f.y - f.d.h - 20);
    return n >= 72;
  } },
  ai: { range: 22, zone: 1, spcRange: [50, 300], supRange: [0, 999] },
});

const ORDER = ['schnabster', 'schnicksel', 'schnoedels', 'piglet', 'drache', 'pipa', 'piter', 'filippo', 'stitchster', 'roby', 'kidbears', 'velma'];
const KO_LINES = { schnabster: 'Mon Dieu …', schnicksel: 'Spatzl … Fenster zu, bitte …', schnoedels: 'Schatz, wir haben verloren!', piglet: 'Ich bin NICHT beleidigt! (Doch.)', drache: 'roar … (ganz traurig)', pipa: 'Das ist KEIN Match!', piter: 'Mein Spezi ist leer …', filippo: 'Mamma mia …', stitchster: 'Mein RÜCKEN!', roby: 'Nicht mal ein Bussi?', kidbears: 'Bär-Down! Bär-Down!', velma: 'Acht Arme, null Glück.', timo: 'Na gut. Aber Anu sagt, ich hab gewonnen.', wecker: 'Nur … noch … fünf … Minuten …' };
const BOSSES = ['timo', 'wecker'], ALL = ORDER.concat(BOSSES);
for (const id of ALL) { const d = FD[id]; if (!d.atk) d.atk = AT.human; d.short = d.name; d.ko = KO_LINES[id]; }
