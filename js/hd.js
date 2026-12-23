'use strict';
/* ==========================================================
   HD-Pixel-Renderer
   Figuren bestehen aus Kugeln, Kapseln und Platten mit Tiefe und Flächenrichtung.
   Daraus entstehen pro Bild: Beleuchtung in 6 Tonstufen über die ganze Figur,
   Schlagschatten, Rim-Light und EINE gemeinsame Kontur um die Silhouette.
   ========================================================== */
const HD = (() => {
  const LW = 210, LH = 180, AX = 110, AY = 150;   // logische Sprite-Fläche, Anker = Boden unter der Figur
  let S = 0, BW = 0, BH = 0;
  let M, NX, NY, NZ, D, TN, O, img, px;
  let bx0, by0, bx1, by1, wx0 = 0, wy0 = 0, wx1 = -1, wy1 = -1;
  let face = 1, sx = 1, sy = 1, cr = 1, sr = 0, pvx = 0, pvy = 0, grot = 0;
  const MATS = [null], ID = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

  function setScale(s) {
    if (s === S) return; S = s; BW = LW * S; BH = LH * S; const n = BW * BH;
    M = new Uint16Array(n); NX = new Int8Array(n); NY = new Int8Array(n); NZ = new Int8Array(n); D = new Float32Array(n); TN = new Uint8Array(n); O = new Uint16Array(n);
    D.fill(-1e9); img = new ImageData(BW, BH); px = new Uint32Array(img.data.buffer); wx1 = -1; wy1 = -1;
  }
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function mat(name, col, o) { o = o || {}; if (ID[name]) return ID[name]; ID[name] = MATS.length; MATS.push({ rgb: hex(col), gloss: o.gloss || 0, dith: o.dith == null ? .55 : o.dith, noise: o.noise || 0, min: o.min || 0, em: o.em || 0, rib: o.rib || 0 }); return ID[name]; }

  /* Farbrampen: Schatten kippen ins Kühle, Lichter ins Warme (je nach Arena-Licht) */
  const LV = [.33, .5, .71, .93, 1.1, 1.27], SW = [.6, .38, .18, .04, 0, 0], KW = [0, 0, .15, .5, .85, 1];
  function ramp(L) {
    if (L._r && L._n === MATS.length) return L._r;
    const R = new Uint32Array(MATS.length * 8), pk = (r, g, b) => (255 << 24) | (Math.min(255, Math.max(0, b | 0)) << 16) | (Math.min(255, Math.max(0, g | 0)) << 8) | Math.min(255, Math.max(0, r | 0));
    for (let m = 1; m < MATS.length; m++) {
      const c = MATS[m].rgb;
      for (let k = 0; k < 6; k++) {
        const o = [0, 0, 0];
        for (let j = 0; j < 3; j++) { let v = c[j] * LV[k]; v = v * (1 - SW[k]) + v * L.amb[j] * 1.12 * SW[k]; v *= 1 + (L.key[j] - 1) * KW[k]; if (k === 5) v += (255 - v) * .14; o[j] = v; }
        R[m * 8 + k] = pk(o[0], o[1], o[2]);
      }
      R[m * 8 + 6] = pk(c[0] * .55 + L.rim[0] * 170 + 30, c[1] * .55 + L.rim[1] * 170 + 30, c[2] * .55 + L.rim[2] * 170 + 30);
      R[m * 8 + 7] = pk(c[0] * .17 * L.amb[0] + 10, c[1] * .15 * L.amb[1] + 5, c[2] * .2 * L.amb[2] + 16);
    }
    L._r = R; L._n = MATS.length; return R;
  }

  function begin(o) {
    o = o || {};
    for (let y = wy0; y <= wy1; y++) { const a = y * BW + wx0, b = y * BW + wx1 + 1; M.fill(0, a, b); D.fill(-1e9, a, b); O.fill(0, a, b); }
    face = o.face || 1; const sc = o.sc || 1; sx = (o.sx || 1) * sc; sy = (o.sy || 1) * sc; grot = o.rot || 0; cr = Math.cos(grot); sr = Math.sin(grot); pvx = o.pvx || 0; pvy = o.pvy || 0;
    bx0 = BW; by0 = BH; bx1 = -1; by1 = -1; lox = 0; loy = 0; ls = 1;
  }
  let lox = 0, loy = 0, ls = 1;   // örtliche Skalierung (z. B. Kopf)
  function local(x, y, s) { lox = x || 0; loy = y || 0; ls = s || 1; }
  const TX = (x, y) => { x = lox + (x - lox) * ls; y = loy + (y - loy) * ls; return (AX + (pvx + (x - pvx) * cr - (y - pvy) * sr) * sx) * S; };
  const TY = (x, y) => { x = lox + (x - lox) * ls; y = loy + (y - loy) * ls; return (AY + (pvy + (x - pvx) * sr + (y - pvy) * cr) * sy) * S; };
  function grow(ax, ay, bx, by) { if (ax < bx0) bx0 = ax; if (ay < by0) by0 = ay; if (bx > bx1) bx1 = bx; if (by > by1) by1 = by; }

  /* Kugel/Ellipsoid. th = Dicke Richtung Kamera, rot = eigene Drehung */
  function ball(x, y, rx, ry, m, z, th, rot) {
    const X = TX(x, y), Y = TY(x, y), RX = rx * sx * S * ls, RY = ry * sy * S * ls, a = (rot || 0) + grot, c = Math.cos(a), s = Math.sin(a), RM = Math.max(RX, RY);
    if (RX < .3 || RY < .3) return; if (th == null) th = Math.min(rx, ry); th *= ls;
    const ax = Math.max(0, Math.floor(X - RM)), bx = Math.min(BW - 1, Math.ceil(X + RM)), ay = Math.max(0, Math.floor(Y - RM)), by = Math.min(BH - 1, Math.ceil(Y + RM));
    grow(ax, ay, bx, by);
    for (let py = ay; py <= by; py++) {
      const dy = py + .5 - Y; let i = py * BW + ax;
      for (let qx = ax; qx <= bx; qx++, i++) {
        const dx = qx + .5 - X, u = (dx * c + dy * s) / RX, v = (-dx * s + dy * c) / RY, d = u * u + v * v; if (d >= 1) continue;
        const h = Math.sqrt(1 - d), dz = z + h * th; if (dz <= D[i]) continue;
        D[i] = dz; M[i] = m; NX[i] = (u * c - v * s) * 127; NY[i] = (u * s + v * c) * 127; NZ[i] = h * 127;
      }
    }
  }
  /* Kapsel (sich verjüngend), z0/z1 = Tiefe an beiden Enden */
  function cap(x0, y0, x1, y1, r0, r1, m, z0, z1) {
    if (z1 == null) z1 = z0; const k = Math.sqrt(sx * sy) * S * ls, X0 = TX(x0, y0), Y0 = TY(x0, y0), X1 = TX(x1, y1), Y1 = TY(x1, y1), R0 = r0 * k, R1 = r1 * k, RM = Math.max(R0, R1);
    const ax = Math.max(0, Math.floor(Math.min(X0, X1) - RM)), bx = Math.min(BW - 1, Math.ceil(Math.max(X0, X1) + RM)), ay = Math.max(0, Math.floor(Math.min(Y0, Y1) - RM)), by = Math.min(BH - 1, Math.ceil(Math.max(Y0, Y1) + RM));
    grow(ax, ay, bx, by);
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1e-6, dR = R1 - R0, dz = z1 - z0;
    for (let py = ay; py <= by; py++) {
      const qy = py + .5 - Y0; let i = py * BW + ax;
      for (let qx0 = ax; qx0 <= bx; qx0++, i++) {
        const qx = qx0 + .5 - X0; let t = (qx * dx + qy * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
        const r = R0 + dR * t, ex = qx - dx * t, ey = qy - dy * t, d2 = ex * ex + ey * ey; if (d2 >= r * r) continue;
        const h = Math.sqrt(1 - d2 / (r * r)), de = z0 + dz * t + h * r / S; if (de <= D[i]) continue;
        D[i] = de; M[i] = m; NX[i] = ex / r * 127; NY[i] = ey / r * 127; NZ[i] = h * 127;
      }
    }
  }
  /* Vieleck: Zeilen füllen. fn(i) entscheidet/schreibt */
  function scan(pts, fn) {
    const P = pts.map(p => [TX(p[0], p[1]), TY(p[0], p[1])]); let ay = 1e9, by = -1e9, ax = 1e9, bx = -1e9;
    for (const p of P) { if (p[1] < ay) ay = p[1]; if (p[1] > by) by = p[1]; if (p[0] < ax) ax = p[0]; if (p[0] > bx) bx = p[0]; }
    ay = Math.max(0, Math.floor(ay)); by = Math.min(BH - 1, Math.ceil(by)); const n = P.length, xs = [];
    for (let py = ay; py <= by; py++) {
      const yy = py + .5; xs.length = 0;
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n]; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) { const x0 = Math.max(0, Math.round(xs[k])), x1 = Math.min(BW - 1, Math.round(xs[k + 1]) - 1); for (let qx = x0; qx <= x1; qx++) fn(py * BW + qx); }
    }
    return [Math.max(0, Math.floor(ax)), ay, Math.min(BW - 1, Math.ceil(bx)), by];
  }
  function plate(pts, m, z, nx, ny, nz) {
    let a = nx || 0, b = ny || 0; const c2 = nz == null ? 1 : nz, l = Math.hypot(a, b, c2) || 1, ra = (a * cr - b * sr) / l * 127, rb = (a * sr + b * cr) / l * 127, rc = c2 / l * 127;
    const bb = scan(pts, i => { if (z <= D[i]) return; D[i] = z; M[i] = m; NX[i] = ra; NY[i] = rb; NZ[i] = rc; }); grow(bb[0], bb[1], bb[2], bb[3]);
  }
  /* Aufmalen auf die vorhandene Oberfläche (Form und Tiefe bleiben): nur wo Tiefe <= zmax, optional nur auf Material on */
  function dBall(x, y, rx, ry, m, zmax, rot, on, inner) {
    const X = TX(x, y), Y = TY(x, y), RX = rx * sx * S * ls, RY = ry * sy * S * ls, a = (rot || 0) + grot, c = Math.cos(a), s = Math.sin(a), RM = Math.max(RX, RY), in2 = inner ? inner * inner : -1;
    const ax = Math.max(0, Math.floor(X - RM)), bx = Math.min(BW - 1, Math.ceil(X + RM)), ay = Math.max(0, Math.floor(Y - RM)), by = Math.min(BH - 1, Math.ceil(Y + RM));
    for (let py = ay; py <= by; py++) { const dy = py + .5 - Y; let i = py * BW + ax; for (let qx = ax; qx <= bx; qx++, i++) { if (!M[i] || D[i] > zmax || (on && M[i] !== on)) continue; const dx = qx + .5 - X, u = (dx * c + dy * s) / RX, v = (-dx * s + dy * c) / RY, d = u * u + v * v; if (d < 1 && d >= in2) M[i] = m; } }
  }
  const dRing = (x, y, rx, ry, w, m, zmax, on) => dBall(x, y, rx, ry, m, zmax, 0, on, 1 - w / Math.min(rx, ry));
  function dCap(x0, y0, x1, y1, r, m, zmax, on) {
    const k = Math.sqrt(sx * sy) * S * ls, X0 = TX(x0, y0), Y0 = TY(x0, y0), X1 = TX(x1, y1), Y1 = TY(x1, y1), R = Math.max(.71, r * k);
    const ax = Math.max(0, Math.floor(Math.min(X0, X1) - R)), bx = Math.min(BW - 1, Math.ceil(Math.max(X0, X1) + R)), ay = Math.max(0, Math.floor(Math.min(Y0, Y1) - R)), by = Math.min(BH - 1, Math.ceil(Math.max(Y0, Y1) + R));
    const dx = X1 - X0, dy = Y1 - Y0, l2 = dx * dx + dy * dy || 1e-6;
    for (let py = ay; py <= by; py++) { const qy = py + .5 - Y0; let i = py * BW + ax; for (let qx0 = ax; qx0 <= bx; qx0++, i++) { if (!M[i] || D[i] > zmax || (on && M[i] !== on)) continue; const qx = qx0 + .5 - X0; let t = (qx * dx + qy * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = qx - dx * t, ey = qy - dy * t; if (ex * ex + ey * ey < R * R) M[i] = m; } }
  }
  function dPoly(pts, m, zmax, on) { scan(pts, i => { if (M[i] && D[i] <= zmax && (!on || M[i] === on)) M[i] = m; }); }

  /* Licht rechnen, Kontur legen, ins Figuren-Canvas schreiben. Liefert den belegten Bereich. */
  function end(ctx, L) {
    const R = ramp(L), pb = ctx._box || null;
    let lx = L.dir[0] * face, ly = L.dir[1], lz = L.dir[2]; const ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;
    const l2 = Math.hypot(lx, ly) || 1, ux = lx / l2, uy = ly / l2, slope = lz / l2;
    let hx = lx, hy = ly, hz = lz + 1; const hl = Math.hypot(hx, hy, hz); hx /= hl; hy /= hl; hz /= hl;
    const rw = Math.max(1, Math.round(S * .7)), rox = Math.round(L.rimDir[0] * face * rw), roy = Math.round(L.rimDir[1] * rw), rimOff = roy * BW + rox;
    const SD = [1.4, 3, 5.2], so = SD.map(d => Math.round(uy * d * S) * BW + Math.round(ux * d * S)), sn = SD.map(d => d * slope + .9), bias = L.bias || 0, CT = 2.1;
    const pad = S >= 3 ? 3 : 2, e = bx1 >= bx0;
    const x0 = e ? Math.max(2, bx0 - pad) : 0, y0 = e ? Math.max(2, by0 - pad) : 0, x1 = e ? Math.min(BW - 3, bx1 + pad) : -1, y1 = e ? Math.min(BH - 3, by1 + pad) : -1;
    const inv = 1 / 127, n = BW * BH;
    for (let y = y0; y <= y1; y++) {
      let i = y * BW + x0;
      for (let x = x0; x <= x1; x++, i++) {
        const m = M[i]; if (!m) continue; const mt = MATS[m]; if (mt.em) { TN[i] = 5; continue; }
        const d0 = D[i], nz = NZ[i]; let tf = .5 + ((NX[i] * lx + NY[i] * ly + nz * lz) * inv * .5 + .5) * 4.15 + bias, sh = 0;
        tf += d0 < 0 ? Math.max(-.8, d0 * .08) : Math.min(.3, d0 * .02);
        for (let k = 0; k < 3; k++) { const j = i + so[k]; if (j >= 0 && j < n && M[j] && D[j] > d0 + sn[k]) { sh = 1; break; } }
        if (sh) tf -= 1.3;
        if ((M[i - 1] && D[i - 1] - d0 > CT) || (M[i + 1] && D[i + 1] - d0 > CT) || (M[i - BW] && D[i - BW] - d0 > CT) || (M[i + BW] && D[i + BW] - d0 > CT)) tf -= 1.7;
        if (!sh && mt.gloss) { const sp = (NX[i] * hx + NY[i] * hy + nz * hz) * inv; if (sp > 1 - mt.gloss) tf += sp > 1 - mt.gloss * .3 ? 2 : 1; }
        if (mt.rib) tf -= ((y / (mt.rib * S)) | 0) & 1 ? .55 : 0;
        tf += (BAYER[(y & 3) * 4 + (x & 3)] - .5) * mt.dith;
        if (mt.noise) tf += ((((x * 73856093) ^ (y * 19349663)) >>> 3 & 255) / 255 - .5) * mt.noise;
        if (tf < mt.min) tf = mt.min;
        let t = tf < 0 ? 0 : tf > 5 ? 5 : tf | 0;
        if (!mt.min) { const j1 = i + rox, j2 = i + roy * BW, j3 = i + rimOff; if ((rox && (!M[j1] || D[j1] < d0 - 4.5)) || (roy && j2 >= 0 && j2 < n && (!M[j2] || D[j2] < d0 - 4.5)) || (j3 >= 0 && j3 < n && (!M[j3] || D[j3] < d0 - 4.5))) t = 6; }
        TN[i] = t;
      }
    }
    // gemeinsame Kontur um die Silhouette (2 Pixel bei feinem Raster)
    const ring = [];
    for (let y = y0; y <= y1; y++) { let i = y * BW + x0; for (let x = x0; x <= x1; x++, i++) { if (M[i]) continue; const m = M[i - 1] || M[i + 1] || M[i - BW] || M[i + BW]; if (m) O[i] = m; } }
    if (S >= 3) { for (let y = y0; y <= y1; y++) { let i = y * BW + x0; for (let x = x0; x <= x1; x++, i++) { if (M[i] || O[i]) continue; const m = O[i - 1] || O[i + 1] || O[i - BW] || O[i + BW]; if (m) ring.push(i, m); } } for (let k = 0; k < ring.length; k += 2) O[ring[k]] = ring[k + 1]; }
    // Ausgabe über alten und neuen Bereich
    let ux0 = x0, uy0 = y0, ux1 = x1, uy1 = y1;
    if (pb) { if (!e) { ux0 = pb[0]; uy0 = pb[1]; ux1 = pb[2]; uy1 = pb[3]; } else { ux0 = Math.min(ux0, pb[0]); uy0 = Math.min(uy0, pb[1]); ux1 = Math.max(ux1, pb[2]); uy1 = Math.max(uy1, pb[3]); } }
    for (let y = uy0; y <= uy1; y++) { let i = y * BW + ux0; for (let x = ux0; x <= ux1; x++, i++) { const m = M[i]; px[i] = m ? R[m * 8 + TN[i]] : O[i] ? R[O[i] * 8 + 7] : 0; } }
    if (ux1 >= ux0) ctx.putImageData(img, 0, 0, ux0, uy0, ux1 - ux0 + 1, uy1 - uy0 + 1);
    wx0 = x0; wy0 = y0; wx1 = x1; wy1 = y1;
    ctx._box = e ? [x0, y0, x1, y1] : null; return ctx._box;
  }
  function canvas() { const cv = document.createElement('canvas'); cv.width = BW; cv.height = BH; return cv; }
  return { LW, LH, AX, AY, get S() { return S; }, setScale, mat, begin, end, local, ball, cap, plate, dBall, dRing, dCap, dPoly, canvas, ID };
})();
