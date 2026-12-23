'use strict';
/* ==========================================================
   Story-Modus: „Pipas Boyfriend-Krise“
   ========================================================== */
const PROLOG = [
  ['n', 'München, kurz vor Weihnachten. Im Kuschelbett herrscht dicke Luft.'],
  ['pipa', 'SCHNABSTER! Wir müssen reden.'],
  ['schnabster', 'Mon Dieu, Pipa. Es ist vier Uhr nachts. Ich komm grad aus der Bar.'],
  ['pipa', 'Du hast mir einen Boyfriend versprochen. Vor 300 Tagen!'],
  ['schnabster', 'Isch bitte disch … hab ich das?'],
  ['pipa', 'Du hast mich aus dem Aldi gezogen. Also bist du für mein Liebesleben verantwortlich!'],
  ['schnabster', 'So funktioniert das nicht.'],
  ['pipa', 'Doch. Bis Weihnachten will ich einen Boyfriend. Sonst nehm ich mir … Schnicksel. *Side-Eye*'],
  ['schnabster', '*Side-Eye zurück* Das wollen wir doch mal sehen.'],
  ['n', 'Und so beginnt die größte Partnersuche der Kuscheltier-Geschichte …'],
];
const STORY = [
  { t: 'Whisky-Alarm', arena: 0, opp: 'piglet', ai: 0, hp: 1, intro: [
    ['n', 'Im Gehölz. Hinter der Bar fehlt eine Flasche japanischer Whisky.'],
    ['piglet', 'Hicks! Schnabster! Willst du auch einen?'],
    ['schnabster', 'Piglet! Das ist MEIN Whisky. Und ich brauch deine Hilfe: Pipa will einen Boyfriend.'],
    ['piglet', 'Ich hab schon einen. Stitchster. Den kriegt sie nicht!'],
    ['schnabster', 'Isch bitte disch, niemand will dir Stitchster wegnehmen.'],
    ['piglet', 'WAS soll das heißen?! Jetzt bin ich beleidigt. Duell!'],
  ], outro: [
    ['piglet', 'Ich bin NICHT beleidigt. Ich bin eine beleidigte Leberwurst. Das ist was anderes.'],
    ['piglet', 'Frag die Bärchen-Mafia in der Werkstatt. Die kennen jeden.'],
    ['n', 'Hinter den Flaschen blitzt kurz etwas Goldenes auf. Niemand bemerkt es.'],
  ] },
  { t: 'Montag in der Werkstatt', arena: 1, opp: 'kidbears', ai: 0, hp: 1, intro: [
    ['n', 'Wambo Arts. Auf der Werkbank: eine Laptoptasche im Leo-Print und ein Riesenjournal aus silbernem Kroko.'],
    ['kidbears', 'Psst. Wir bewachen deine Leo-Tasche.'],
    ['schnabster', 'Brav. Ich suche einen Boyfriend für Pipa. Kennt ihr wen?'],
    ['kidbears', 'Die Bärchen-Mafia kennt alle. Aber Infos kosten. Und wir sind zu zweit.'],
    ['schnabster', 'Ihr seid zwanzig Zentimeter groß.'],
    ['kidbears', 'Unterschätz nie einen Bären mit Visier!'],
  ], outro: [
    ['kidbears', 'Na gut. Die Schnödels wissen alles über Liebe. Die sind im Dantebad.'],
    ['kidbears', 'Und sag Schnicksel nicht, dass wir seine Salt-and-Vinegar-Chips gegessen haben.'],
  ] },
  { t: 'Bahnen ziehen', arena: 7, opp: 'schnoedels', ai: 1, hp: 1.02, intro: [
    ['n', 'Dantebad, Außenbecken. Draußen liegt Schnee, das Wasser dampft.'],
    ['schnoedels', '*knutsch* … *knutsch* … Oh. Hi Schnabster!'],
    ['schnabster', 'Mon Dieu. Könnt ihr kurz aufhören? Ich brauche Beziehungstipps. Für Pipa.'],
    ['schnoedels', 'Gleich! Am Beckenrand sitzt gerade ein ganz seltenes Pokémon!'],
    ['schnabster', 'Ihr spielt Pokémon Go. Im Schwimmbad. … Wo genau sitzt es?'],
    ['schnoedels', 'Finger weg, das ist unser Fang! Doppel-Date-Test: du gegen uns beide!'],
  ], outro: [
    ['schnoedels', 'Respekt! Unser Tipp: Die Liebe ist oft näher, als man denkt.'],
    ['schnabster', 'Das ist kein Tipp, das ist ein Kalenderspruch.'],
    ['schnoedels', 'Dann frag Roby auf den Kapverden. Der kennt alle am Strand. *knutsch*'],
  ] },
  { t: 'Bussi-Bussi am Strand', arena: 4, opp: 'roby', ai: 1, hp: 1.04, intro: [
    ['n', 'Cabo Verde. Sonne, Meer und eine sehr freche Robbe.'],
    ['roby', 'Schnabster! Komm her, du kriegst ein Bussi!'],
    ['schnabster', 'Roby, nein. Ich bin geschäftlich hier.'],
    ['roby', 'Ich mach dir ein Angebot: ein Kampf. Wer verliert, wird abgeknutscht.'],
    ['schnabster', 'Das ist kein Angebot, das ist eine Drohung.'],
    ['roby', 'Savage, oder? SCHMATZ!'],
  ], outro: [
    ['roby', 'Okay, du hast gewonnen. Ein Bussi trotzdem?'],
    ['schnabster', 'NEIN. Wer könnte Pipas Boyfriend sein?'],
    ['roby', 'Frag Velma. Acht Arme, alle Geheimnisse. Sie ist auf der Halloween-Party.'],
    ['n', 'Hinter einem Sonnenschirm huscht etwas Goldenes vorbei.'],
  ] },
  { t: 'Tinte und Tränen', arena: 5, opp: 'velma', ai: 1, hp: 1.06, intro: [
    ['n', 'Halloween-Party. Katzenkostüm: sitzt. Schnicksel geht als Vogelscheuche.'],
    ['velma', 'Hey Süße. Hübsches Katzenkostüm.'],
    ['schnabster', 'Danke! Velma, ich brauche einen Boyfriend.'],
    ['velma', 'Für DICH? Das wird Schnicksel aber gar nicht gefallen.'],
    ['schnabster', 'Für PIPA! Isch bitte disch!'],
    ['velma', 'Ach so. Dann zeig mir, wie ernst du es meinst. Acht Arme gegen zwei.'],
  ], outro: [
    ['velma', 'Ich hab da was gehört … Piter hängt mit den Jungs in Pullman City ab.'],
    ['velma', 'Vielleicht ist einer von denen was für seine Schwester.'],
  ] },
  { t: 'Spezi-Showdown', arena: 3, opp: 'piter', ai: 1, hp: 1.06, intro: [
    ['n', 'Pullman City. Hier gibt es Cowboys, Pferde und Spezi.'],
    ['piter', 'Yeehaw! Schnabster! Willst du ein Spezi?'],
    ['schnabster', 'Ich trink nur Cola Zero. Piter, stell deiner Schwester deine Jungs vor!'],
    ['piter', 'Meine Jungs? Der Schwester, die mich im Internet bestellt hat?'],
    ['schnabster', 'Sie hat dich GERETTET. Unter dem Namen „Pipa Schwaiger“.'],
    ['piter', 'Trotzdem. Erst Basketball, dann reden. Oder gleich Kampf!'],
  ], outro: [
    ['piter', 'Na gut … Aber meine Jungs sind alle vergeben. Oder zu laut.'],
    ['piter', 'Filippo kennt einen Italiener in Passau. Sehr charmant, sagt er.'],
    ['n', 'Auf dem Saloon-Dach sitzt ein kleiner goldener Schatten und schaut gespannt zu.'],
  ] },
  { t: 'Pizza an der Donau', arena: 2, opp: 'filippo', ai: 1, hp: 1.08, intro: [
    ['n', 'Passau. Drei Flüsse, eine Burg und ein sehr entspanntes Capybara.'],
    ['filippo', 'Ciao Schnabster! Tutto bene? Pizza?'],
    ['schnabster', 'Filippo! Kennst du einen charmanten Italiener für Pipa?'],
    ['filippo', 'Certo! Mich! Aber ich bin zu entspannt für eine Beziehung.'],
    ['schnabster', 'Mon Dieu. Hast du sonst wen?'],
    ['filippo', 'Erst ein kleines Duell. Für die Verdauung.'],
  ], outro: [
    ['filippo', 'Mamma mia, bist du stark!'],
    ['filippo', 'Frag Stitchster. Der hört alles. Er zeltet gerade. In einer Jurte, sagt er.'],
  ] },
  { t: 'Nacht in der Jurte', arena: 9, opp: 'stitchster', ai: 1, hp: 1.1, intro: [
    ['n', 'Eine Jurte am Rand eines Maisfelds. Außen beige, innen erstaunlich hübsch.'],
    ['stitchster', 'Schnabster … leg bitte NICHT deinen Kopf auf meinen Rücken.'],
    ['schnabster', 'Zu spät. Gemütlich hier.'],
    ['stitchster', 'AUA! Seit ich eingeschweißt im Amazon-Karton kam, ist mein Rücken gottlos kaputt!'],
    ['schnabster', 'Ist mir egal. Weißt du, wer in Pipa verliebt ist?'],
    ['stitchster', 'Vielleicht. Aber erst gehst du von meinem Rücken runter. Notfalls mit Gewalt.'],
  ], outro: [
    ['stitchster', 'Okay … ich verrat dir was. Sonst schreit Piglet mich wieder an.'],
    ['stitchster', 'Da ist jemand bei jedem deiner Kämpfe dabei. Ganz hinten. Ganz still. Ganz golden.'],
    ['schnabster', 'Golden?!'],
    ['stitchster', 'Mehr sag ich nicht. Aber pass auf: Pipa ist Schnicksel nach Ägypten hinterhergereist.'],
  ] },
  { t: 'Side-Eye im Tempel', arena: 8, opp: 'pipa', ai: 2, hp: 1.1, intro: [
    ['n', 'Karnak-Tempel, Luxor. Bemalte Säulen, vierzig Grad, Abenteurerhüte und eine rosa Prinzessin.'],
    ['pipa', 'Oh. Schnabster. Du auch hier? Ich wollte Schnicksel nur die Hieroglyphen zeigen. Allein.'],
    ['schnabster', '*Side-Eye*'],
    ['pipa', '*Side-Eye zurück* Er hat mich heute Morgen angelächelt.'],
    ['schnabster', 'Er lächelt alle an. Und er ist MEIN Spatzl.'],
    ['pipa', 'Dann kämpf um ihn. Wie eine Königin im Tal der Könige!'],
  ], outro: [
    ['pipa', 'Na gut. Er gehört dir. Beim Kuscheln liegt er eh nur rum, hab ich gehört.'],
    ['schnabster', 'Das ist … leider wahr.'],
    ['pipa', 'Aber ich will IMMER NOCH einen Boyfriend! Bis Weihnachten!'],
    ['n', 'Hinter einer Säule blitzt es wieder golden. Jemand hat den besten Platz im ganzen Tempel.'],
  ] },
  { t: 'T. Speck', arena: 0, opp: 'timo', ai: 2, hp: 1.1, boss: 1, intro: [
    ['n', 'Zurück im Gehölz. Zwischen Schnabster und dem Feierabend steht nur noch einer: T. Speck.'],
    ['timo', 'Wo warst du? Kapverden? Ägypten? Wir haben Inventur!'],
    ['timo', 'Und Anu sagt, Inventur macht man nur bei Vollmond. Also heute.'],
    ['schnabster', 'Mon Dieu. Heute ist gar kein Vollmond. Isch bitte disch, Timo. Ich rette gerade das Liebesleben eines Triceratops.'],
    ['timo', 'Und die Limetten zählen sich von allein? Anu sagt, Limetten haben Gefühle.'],
    ['schnabster', 'Mon Dieu, du treibst mich zur Weißglut!'],
    ['timo', 'Dann klären wir das wie Geschäftspartner. Am Tresen.'],
  ], outro: [
    ['timo', 'Na gut. Gute Arbeit, Chefin. Ich zähl die Limetten.'],
    ['n', 'Am Tresen sitzt der kleine Matteo, blond und strahlend, und klatscht für Schnabster.'],
    ['schnabster', 'Matteo! Für dich gibt es die größte Limo im ganzen Gehölz.'],
    ['timo', 'Geh heim. Da wartet einer mit Mate und Chips auf dich.'],
  ] },
  { t: 'Fenster auf oder zu?', arena: 6, opp: 'schnicksel', ai: 2, hp: 1.12, intro: [
    ['n', '22:00 Uhr. Das Kuschelbett. Schnicksel macht schon sein Schlafgesicht.'],
    ['schnicksel', 'Spatzl, es ist zehn. Ab ins Bett. Und das Fenster bleibt gekippt.'],
    ['schnabster', 'Das Fenster bleibt ZU. Und ich will kuscheln. Richtig fest.'],
    ['schnicksel', 'Ich lieg doch da.'],
    ['schnabster', 'Du liegst NUR da! Das ist kein Kuscheln, das ist Herumliegen!'],
    ['schnicksel', 'Dann regeln wir das jetzt. Wer gewinnt, entscheidet übers Fenster.'],
  ], outro: [
    ['schnicksel', 'Okay, okay. Fenster zu. Und ich kuschel richtig. Versprochen, Spatzl.'],
    ['schnicksel', 'Übrigens: Der kleine Drache war bei jedem deiner Kämpfe dabei. Er hat es mir erzählt. Er ist ja mein Liebling.'],
    ['schnabster', 'WAS?! Dann ist ER in Pipa verliebt! Und du sagst nichts?'],
    ['schnicksel', 'Keine Ahnung. Du hast nie gefragt. Gute Nacht! *schnarch*'],
    ['n', 'Endlich schlafen. Bis …'],
  ] },
  { t: 'Sieben Uhr', arena: 6, opp: 'wecker', ai: 2, hp: 1.2, boss: 1, intro: [
    ['n', '… 07:00 Uhr.'],
    ['wecker', 'RRRRRRING! AUFSTEHEN, SCHNABSTER!'],
    ['schnabster', 'Mon Dieu … ich bin um vier ins Bett. Wo sind meine Kopfhörer?'],
    ['wecker', 'Kopfhörer helfen dir nicht! Ich habe eine SCHLUMMERTASTE. Ich komme IMMER wieder!'],
    ['schnabster', 'Isch bitte disch. Erst meine Cola Zero, dann mach ich dich fertig.'],
    ['wecker', 'RRRRING! Der frühe Vogel fängt den Wurm!'],
  ], outro: [] },
];
const ENDING = [
  ['n', 'Stille. Endlich Stille.'],
  ['n', 'Aus dem blauen Säckchen auf dem Nachttisch kommt ein kleiner goldener Drache hervor.'],
  ['drache', 'Roar … (ganz leise)'],
  ['pipa', 'DU! Du warst bei jedem Kampf dabei. Du bist in mich verliebt. Gib es zu!'],
  ['drache', 'Äh … nein. Ich schau einfach gern Kämpfe.'],
  ['pipa', 'Nicht mal ein BISSCHEN?'],
  ['drache', 'Ich bin neutral. Wie die Schweiz. Nur golden. Roar.'],
  ['pipa', 'SCHNABSTER! Jetzt musst du mir aber einen Freund besorgen. Und zwar lieber gestern als heute!'],
  ['schnabster', 'Mon Dieu, Pipa. Isch bitte disch. Es ist Weihnachten.'],
  ['pipa', 'Eben. Du hast mich aus dem Aldi gezogen. Du bist verantwortlich. *Side-Eye*'],
  ['piglet', 'Darauf einen Whisky!'],
  ['stitchster', 'Und ich leg mich hin. Mein Rücken.'],
  ['schnicksel', 'Frohe Weihnachten, Spatzl. Und Happy 2027.'],
  ['schnabster', 'Frohe Weihnachten, mein Spatzl. Und jetzt: Fenster zu und kuscheln!'],
];

function storyState() { return Object.assign({ ch: 0, lvl: 1, seen: 0, done: 0 }, load('story', {}) || {}); }
function storyMenu() { setScene('story'); playSong('story'); }
function storyStart(i) {
  const st = storyState(); const ch = STORY[i];
  const go = () => runDialog(ch.intro, ch.arena, () => { if (!load('howSeen', 0)) { save('howSeen', 1); howNext = () => storyFight(i); setScene('howto'); } else storyFight(i); });
  if (i === 0 && !st.seen) { st.seen = 1; save('story', st); runDialog(PROLOG, 6, go); } else go();
}
function storyFight(i) {
  const st = storyState(), ch = STORY[i], L = st.lvl;
  const fails = (st.fails || {})[i] || 0, mercy = fails >= 4 ? 2 : fails >= 2 ? 1 : 0;
  const ai = clamp(ch.ai + OPT.diff - 1 - mercy, 0, 4);
  startMatch({ mode: 'cpu', picks: ['schnabster', ch.opp], arena: ch.arena, lvl: ai, story: { ch: i, p1: { lvl: L, hpMul: 1 + (L - 1) * .04, pow: 1 + (L - 1) * .03 }, p2: { hpMul: ch.hp, pow: ch.pow || 1 } } });
  playSong('fight');
}
let lvlUp = null, retry = null;
function storyAfterFight(won) {
  const i = match.story.ch, st = storyState();
  if (!won) { st.fails = st.fails || {}; st.fails[i] = (st.fails[i] || 0) + 1; save('story', st); retry = i; setScene('retry'); return; }
  const first = i >= st.ch;
  if (first) { st.ch = i + 1; st.lvl = Math.min(13, st.lvl + 1); }
  if (i === STORY.length - 1) st.done = 1;
  save('story', st);
  const after = () => { if (i === STORY.length - 1) runDialog(ENDING, 6, () => setScene('credits')); else runDialog(STORY[i].outro, STORY[i].arena, () => storyMenu()); };
  if (first) { lvlUp = { lvl: st.lvl, next: after }; setScene('lvlup'); S.lvl(); } else after();
}

/* ---------- Dialog ---------- */
let dlg = null; const dlgF = {};
function dlgFighter(id) { if (!dlgF[id]) { dlgF[id] = mkFighter(id, 0, 1, 0); } return dlgF[id]; }
function runDialog(lines, bg, onDone) { if (!lines || !lines.length) { onDone(); return; } dlg = { lines, i: 0, ch: 0, bg, onDone, right: null }; prepLine(); setScene('dialog'); playSong('story'); }
function prepLine() { const w = dlg.lines[dlg.i][0]; if (w !== 'n' && w !== 'schnabster') dlg.right = w; if (!dlg.right) { for (const l of dlg.lines) if (l[0] !== 'n' && l[0] !== 'schnabster') { dlg.right = l[0]; break; } } }
function dlgNext() { dlg.i++; dlg.ch = 0; if (dlg.i >= dlg.lines.length) { const d = dlg.onDone; dlg = null; d(); } else { prepLine(); S.pop(); } }
SCN.dialog = {
  upd() {
    if (!dlg) return; const L = dlg.lines[dlg.i]; dlg.ch += 1.1;
    if (anyTap && sceneT > 8) { if (dlg.ch < L[1].length) dlg.ch = L[1].length; else dlgNext(); }
    for (const id of ['schnabster', dlg && dlg.right]) if (id) dlgFighter(id).t++;
  },
  draw() {
    if (!dlg) return;
    c.drawImage(BG[dlg.bg], 0, 0, W, H); dim(.45);
    const L = dlg.lines[dlg.i], who = L[0], talking = dlg.ch < L[1].length;
    const drawChar = (id, x, face, act) => {
      const f = dlgFighter(id); f.st = act ? 'idle' : 'idle'; const m = f.mem[f.act];
      blendPose(m.P, f.d.pose(f), .3); m.X = exprFor(f); if (act && talking) m.X.mouth = (tick >> 2) % 2 ? 'open' : 'smile'; if (act && !talking) m.X.mouth = 'smile';
      if (f.mem.length > 1) { const p = f.mem[f.act ^ 1], pr = Object.create(f); pr.t = f.t + 37; blendPose(p.P, f.d.pose(pr), .3); p.X = exprFor(pr); const cv2 = renderMember(f, p); const s = Math.min(2.5, (CARDS[id] || 1.5) * 1.6); c.save(); c.translate(q(x - face * 24 * s * (f.d.sc || 1)), 262); c.scale(face * s, s); sprImg(cv2); c.restore(); }
      const cv = renderMember(f, m), s = Math.min(2.5, (CARDS[id] || 1.5) * 1.6), by = act ? -Math.abs(Math.sin(tick * .15)) * 3 : 0;
      c.save(); if (!act && who !== 'n') c.globalAlpha = .75; c.translate(q(x), q(262 + by)); c.scale(face * s, s); sprImg(cv); c.restore();
    };
    drawChar('schnabster', 150, 1, who === 'schnabster');
    if (dlg.right) drawChar(dlg.right, 490, -1, who === dlg.right);
    // Textbox
    panel(20, 252, 600, 96, who === 'n' ? '#1f1a2e' : '#2c2440');
    if (who !== 'n') { const nx = who === 'schnabster' ? 40 : 600 - 140; panel(nx, 240, 120, 20, who === 'schnabster' ? '#8e5899' : '#3f6a9a'); txt(FD[who].name, nx + 60, 250.5, 7, '#fff'); }
    const lines = wrapText(L[1].slice(0, Math.floor(dlg.ch)), 8, 560);
    lines.forEach((l, i) => txt(l, 38, 276 + i * 16, 8, who === 'n' ? '#cfc8dc' : '#fff', 'left', 0));
    if (!talking && (tick >> 4) % 2) txt('▼', 600, 336, 8, '#ffe26b');
    btn(560, 6, 72, 20, 'ÜBERSPR.', () => { const d = dlg.onDone; dlg = null; d(); }, { size: 5, col: '#4a4458' });
  },
};

/* ---------- Story-Menü ---------- */
SCN.story = {
  draw() {
    c.drawImage(BG[6], 0, 0, W, H); dim(.72); snow();
    const st = storyState();
    txt('PIPAS BOYFRIEND-KRISE', 320, 24, 14, '#ff7fb0', 'center', '#5a0a2a');
    txt('STORY-MODUS · SCHNABSTER LV ' + st.lvl + (st.done ? ' · DURCHGESPIELT ★' : ''), 320, 44, 6, '#ffe26b');
    STORY.forEach((ch, i) => {
      const x = 22 + (i % 2) * 302, y = 56 + ((i / 2) | 0) * 39, open = i <= st.ch, done = i < st.ch, cur = i === st.ch;
      R(x + 1, y + 3, 294, 35, 'rgba(0,0,0,.45)'); R(x, y, 294, 35, cur ? '#ffe26b' : OUT); R(x + 2, y + 2, 290, 31, open ? (cur ? '#4a2a52' : '#2c2440') : '#1d1a26');
      const ic = ICON[ch.opp]; if (open && ic) c.drawImage(ic, x + 4, y + 3.5, 28, 28); else { R(x + 4, y + 3.5, 28, 28, '#2a2636'); txt('?', x + 18, y + 18, 11, '#4a4458'); }
      txt('KAPITEL ' + (i + 1) + (ch.boss ? (i === STORY.length - 1 ? ' · FINALE' : ' · BOSS') : ''), x + 40, y + 9, 5, open ? '#cfc8dc' : '#5a5468', 'left');
      txt(open ? ch.t.toUpperCase() : '???', x + 40, y + 20, 7, open ? '#fff' : '#5a5468', 'left');
      if (open) txt(ARN[ch.arena].n, x + 40, y + 29.5, 4, '#9a92ae', 'left');
      if (done) txt('★', x + 280, y + 18, 10, '#ffe26b');
      if (open) btns.push({ x, y, w: 294, h: 35, cb: () => storyStart(i) });
    });
    btn(22, 300, 120, 28, 'ZURÜCK', () => setScene('title'), { size: 7 });
    if (st.ch < STORY.length) btn(470, 300, 150, 28, st.ch === 0 ? 'LOSLEGEN' : 'WEITER', () => storyStart(st.ch), { col: '#c94f4f', size: 8 });
    else btn(430, 300, 190, 28, 'ABSPANN ANSEHEN', () => setScene('credits'), { col: '#c94f4f', size: 6 });
  },
};

/* ---------- Level-Up ---------- */
let luF = null;
SCN.lvlup = {
  upd() { if (!luF) { luF = mkFighter('schnabster', 0, 1, 0); luF.st = 'win'; } luF.t++; if (anyTap && sceneT > 40) { const n = lvlUp.next; lvlUp = null; luF = null; n(); } },
  draw() {
    c.drawImage(BG[match.arena || 0], 0, 0, W, H); dim(.7);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + sceneT * .01; L(320, 170, 320 + Math.cos(a) * 400, 170 + Math.sin(a) * 400, 18, 'rgba(255,226,107,.06)'); }
    if (luF) bigSprite(luF, 320, 250, 2.5, 1);
    const k = ease(Math.min(1, sceneT / 20));
    txt('LEVEL UP!', 320, 40 + (1 - k) * -40, 24, '#ffe26b', 'center', '#5a2a00');
    if (lvlUp) { txt('SCHNABSTER IST JETZT LEVEL ' + lvlUp.lvl, 320, 74, 9, '#fff'); txt('+4% LEBEN · +3% KRAFT', 320, 92, 7, '#9fd0ff'); }
    if (sceneT > 40 && (tick >> 4) % 2) txt('TIPPEN ZUM WEITERMACHEN', 320, 336, 7, '#cfc8dc');
  },
};

/* ---------- Verloren ---------- */
SCN.retry = {
  draw() {
    c.drawImage(BG[STORY[retry].arena], 0, 0, W, H); dim(.75);
    txt('VERLOREN …', 320, 70, 20, '#ff6a5a', 'center', '#3a0a0a');
    bubble(FD[STORY[retry].opp].wins[0], 320, 140, 0);
    txt(pick2(['TIPP: BLOCKEN (▼) UND DANN KONTERN!', 'TIPP: SCHLAG · SCHLAG · TRITT IST EINE KOMBO!', 'TIPP: SPAR DIR DIE SUPER FÜR DEN RICHTIGEN MOMENT!', 'TIPP: SPRING ÜBER GESCHOSSE DRÜBER!']), 320, 180, 6, '#cfc8dc');
    const fl = (storyState().fails || {})[retry] || 0; if (fl >= 2) txt('DIE KONSORTEN HABEN MITLEID: DER GEGNER WIRD ETWAS SCHWÄCHER.', 320, 196, 5, '#9fd0ff');
    btn(150, 220, 160, 34, 'NOCHMAL', () => storyFight(retry), { col: '#c94f4f' });
    btn(330, 220, 160, 34, 'STORY-MENÜ', () => storyMenu(), { size: 7 });
  },
};

/* ---------- Abspann ---------- */
const CREDITS = ['FROHE WEIHNACHTEN,', 'SPATZL!', 'UND HAPPY 2027', '', 'DER WECKER IST BESIEGT.', 'PIPA SUCHT WEITER.', 'SCHNABSTER IST SCHULD.', 'DER DRACHE BLEIBT NEUTRAL.', 'PIGLET HAT IHREN WHISKY.', 'STITCHSTER HAT RÜCKEN.', 'UND DU HAST DIE KONSORTEN.', '', 'IN DEN HAUPTROLLEN:', 'SCHNABSTER · SCHNICKSEL', 'PIGLET · KLEINER DRACHE', 'PRINZESSIN PIPA · PITER', 'FILIPPO · STITCHSTER · ROBY', 'DIE BÄRCHEN-MAFIA · VELMA', 'DIE SCHNÖDELS', '', 'GASTAUFTRITT:', 'EIN LAMA UND EIN FLAMINGO', 'IN EINER KOKOSNUSS', '', 'IM HERZEN LÄUFT DAZU:', 'EUER LIED „UNITED“', '', 'NÄCHSTE REISEZIELE:', 'NILKREUZFAHRT', 'HAUSBOOT IN SCHOTTLAND', '', 'GEMACHT MIT LIEBE', 'VON DEINEM SCHNICKSEL', '♥', '', 'ENDE'];
SCN.credits = {
  upd() { playSong('united'); if (anyTap && sceneT > 60 && sceneT > CREDITS.length * 40 + 200) setScene('title'); if (sceneT % 30 === 0) parts.push({ x: rnd(0, W), y: H + 10, vx: rnd(-.3, .3), vy: -rnd(.6, 1.2), life: 500, heart: 1 }); for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; if (--p.life <= 0 || p.y < -10) parts.splice(i, 1); } },
  draw() {
    c.drawImage(BG[6], 0, 0, W, H); dim(.8); snow();
    for (const p of parts) if (p.heart) heartO(p.x, p.y, 9, '#ff4f9a');
    const y0 = H + 20 - sceneT * .55;
    CREDITS.forEach((l, i) => { const y = y0 + i * 26; if (y > -20 && y < H + 20) txt(l, 320, y, i < 3 ? 16 : l === 'ENDE' ? 20 : 9, i < 3 ? '#ffe26b' : l === '♥' ? '#ff4f9a' : '#fff'); });
    if (sceneT > CREDITS.length * 40 + 200) btn(260, 300, 120, 30, 'MENÜ', () => setScene('title'), { col: '#c94f4f' });
    else btn(560, 6, 72, 20, 'MENÜ', () => setScene('title'), { size: 5, col: '#4a4458' });
  },
};

function pick2(a) { return a[(retry * 7 + ((storyState().fails || {})[retry] || 0)) % a.length]; }
