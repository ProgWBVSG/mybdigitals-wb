/* Dibujito de compu · ¿Cómo explicar algo sin saber dibujar? Un programa de dibujo viejo: lápiz torcido, balde que se escapa y aerosol. */
(function () {
  var T = MybMotor.T, FC = "Comic Neue", FU = "Arimo", G = "#c0c0c0", GO = "#808080", NE = "#000000", BL = "#ffffff";
/* Letra de pixeles: cada signo se dibuja una vez al tamaño justo, sin suavizar, y avanza de a pixeles enteros. */
  var med = T.lienzo(4, 4).getContext("2d"), signos = {};
  function letra(fam, tam, peso, sy) { return { f: (peso || 400) + " " + tam + 'px "' + fam + '", monospace', tam: tam * (sy || 1), sy: sy || 1 }; }
  function firma(f) { med.font = f.f; return f.f + f.sy + Math.round(med.measureText("mÑ¿W").width * 8); }
  function signo(ch, f, color, fi) {
    var k = fi + color + ch, s = signos[k]; if (s) return s;
    med.font = f.f; var a = Math.max(1, Math.round(med.measureText(ch).width)), w = a + 6, h = Math.ceil(f.tam * 1.7), n = T.lienzo(w, h), q = n.getContext("2d", { willReadFrequently: true });
    q.font = f.f; q.textBaseline = "alphabetic"; q.fillStyle = "#fff"; q.scale(1, f.sy); if (f.propio && f.propio[ch]) f.propio[ch].forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === "x") q.fillRect(3 + x, Math.ceil(f.tam * 1.25) - f.propio[ch].length - (f.sube || 0) + y, 1, 1); }); else q.fillText(ch, 3, Math.ceil(f.tam * 1.25) / f.sy);
    var d = q.getImageData(0, 0, w, h), r = T.rgb(color);
    for (var i = 0; i < d.data.length; i += 4) { var v = d.data[i + 3] > 118; d.data[i] = r[0]; d.data[i + 1] = r[1]; d.data[i + 2] = r[2]; d.data[i + 3] = v ? 255 : 0; }
    q.putImageData(d, 0, 0); var g = T.lienzo(w, h); g.getContext("2d").drawImage(n, 0, 0); return (signos[k] = { n: g, a: a });
  }
  /* y = renglón de apoyo; n = cuántas letras se ven */
  function escribir(c, txt, x, y, f, color, n) {
    var fi = firma(f), b = Math.ceil(f.tam * 1.25); txt = String(txt);
    for (var i = 0; i < txt.length && (n === undefined || i < n); i++) { var s = signo(txt[i], f, color, fi); if (txt[i] !== " ") c.drawImage(s.n, Math.round(x) - 3, Math.round(y) - b); x += s.a; }
    return x;
  }
  function ancho(txt, f) { med.font = f.f; var w = 0; for (var i = 0; i < txt.length; i++) w += Math.max(1, Math.round(med.measureText(txt[i]).width)); return w; }
  function cortar(txt, w, f) { var o = [], a = ""; String(txt).split(/\s+/).forEach(function (p) { var q = a ? a + " " + p : p; if (a && ancho(q, f) > w) { o.push(a); a = p; } else a = q; }); if (a) o.push(a); return o; }
  /* primera letra de la lista que entra en w × max renglones; empareja los renglones */
  function entra(txt, w, max, fs) {
    for (var i = 0; i < fs.length; i++) {
      var l = cortar(txt, w, fs[i]), m = Math.max.apply(0, l.map(function (s) { return ancho(s, fs[i]); }));
      if ((l.length <= max && m <= w) || i === fs.length - 1) { for (var a = m - 2; a > m * 0.5; a -= 3) { var o = cortar(txt, a, fs[i]); if (o.length !== l.length) break; l = o; } return { f: fs[i], l: l, w: Math.max.apply(0, l.map(function (s) { return ancho(s, fs[i]); })) }; }
    }
  }
  /* agranda la tela con pixeles duros a cualquier tamaño, sin columnas desparejas */
  function ampliar(c, n, x, y, W, H) {
    var m = c.getTransform(), k = (W * Math.hypot(m.a, m.b)) / n.width, e = Math.max(1, Math.ceil(k - 0.02));
    c.save();
    if (Math.abs(k - e) < 0.02 || k > 7) { c.imageSmoothingEnabled = false; c.drawImage(n, x, y, W, H); }
    else { var g = T.tela("px-grande", n.width * e, n.height * e), q = g.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(n, 0, 0, g.width, g.height); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low"; c.drawImage(g, x, y, W, H); }
    c.restore();
  }
  /* dibujo hecho a mano: renglones de letras + paleta; da = espejado */
  function figura(clave, filas, pal, da) {
    return T.hacer(clave + (da ? "<" : ""), filas[0].length, filas.length, function (k, w) { filas.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (pal[r[x]]) { k.fillStyle = pal[r[x]]; k.fillRect(da ? w - 1 - x : x, y, 1, 1); } }); });
  }
  var F = function (n) { return letra(FC, n, 700); }, M = function (n) { return letra(FU, n, 700); };
  function B(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function relieve(c, x, y, w, h, hund) { var a = hund ? [GO, NE, BL, "#dfdfdf"] : [BL, "#dfdfdf", NE, GO]; B(c, x, y, w, h, G); B(c, x, y, w, 1, a[0]); B(c, x, y, 1, h, a[0]); B(c, x + 1, y + 1, w - 2, 1, a[1]); B(c, x + 1, y + 1, 1, h - 2, a[1]); B(c, x, y + h - 1, w, 1, a[2]); B(c, x + w - 1, y, 1, h, a[2]); B(c, x + 1, y + h - 2, w - 2, 1, a[3]); B(c, x + w - 2, y + 1, 1, h - 2, a[3]); }

  /* trazo de lápiz: puntos cada pixel, pincel cuadrado, sin suavizar. Devuelve dónde quedó la punta */
  function trazo(c, P, k, g, col) {
    var L = 0, i, S = []; for (i = 2; i < P.length; i += 2) { var d = Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); S.push(d); L += d; } var fin = L * T.clamp(k), re = fin, ux = P[0], uy = P[1]; c.fillStyle = col; if (k <= 0) return [ux, uy];
    for (i = 0; i < S.length && re > 0; i++) { var n = Math.max(1, Math.ceil(S[i])), m = Math.min(S[i], re), a = i * 2; for (var j = 0; j <= n && (j / n) * S[i] <= m; j++) { ux = P[a] + ((P[a + 2] - P[a]) * j) / n; uy = P[a + 1] + ((P[a + 3] - P[a + 1]) * j) / n; c.fillRect(Math.round(ux - g / 2), Math.round(uy - g / 2), g, g); } re -= S[i]; }
    return [ux, uy];
  }
  /* mano temblorosa: óvalo que no cierra justo y rectas con panza */
  function ovalo(x, y, rx, ry, sem, pasa) { var P = [], n = 40; for (var i = 0; i <= n + (pasa || 0); i++) { var a = -1.4 + (i / n) * T.TAU, r = 1 + 0.05 * Math.sin(a * 2 + sem) + 0.035 * Math.sin(a * 5 + sem * 3) + i * 0.0012; P.push(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r); } return P; }
  function recta(x1, y1, x2, y2, sem, on) { var P = [], n = 14, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; for (var i = 0; i <= n; i++) { var k = i / n, o = (Math.sin(k * 7 + sem) * 1.4 + Math.sin(k * 17 + sem * 2) * 0.7 + (on || 0) * Math.sin(k * Math.PI)) ; P.push(x1 + dx * k - (dy / L) * o, y1 + dy * k + (dx / L) * o); } return P; }
  /* una tanda de trazos dentro de un rato [ini, fin]; la punta sigue al último */
  function tanda(c, L, k, g) { var tot = 0, o = null; L.forEach(function (s) { tot += s.w || 1; }); var ac = 0; L.forEach(function (s) { var w = (s.w || 1) / tot, q = (k - ac) / w; if (q > 0) { var p = trazo(c, s.p, q, s.g || g, s.c); if (q < 1.15 || !o) o = p; o = p; } ac += w; }); return o; }

  var FL = ["#...........", "##..........", "#o#.........", "#oo#........", "#ooo#.......", "#oooo#......", "#ooooo#.....", "#oooooo#....", "#ooooooo#...", "#oooooooo#..", "#ooooo#####.", "#oo#oo#.....", "#o#.#oo#....", "##..#oo#....", "#....#oo#...", ".....#oo#...", "......##...."];
  var LA = ["...........##...", "..........#yy#..", ".........#yyyy#.", "........#yoyyy#.", ".......#yoyyw#..", "......#yoyyw#...", ".....#yoyyw#....", "....#yoyyw#.....", "...#yoyyw#......", "...#oyyw#.......", "..#ppyw#........", "..#pppr#........", ".##ppr#.........", ".###r#..........", "####............", "##.............."];
  var BA = [".......##.......", "......#..#......", ".....#w..#......", "....#wwg.#......", "...#wwwwg#......", "..#wwwwwwg#.....", ".#wwwwwwwwg#....", "##wwwwwwwwwg#...", "b#wwwwwwwwwg##..", "bb#wwwwwwwg#.#..", "bbb#wwwwwg#.....", "bbb.#wwwg#......", "bbb..#wg#.......", ".bb...##........", ".b..............", "................"];
  var AE = [".r..r..####.....", "..r...#gggg#....", "r..r.r#g..g#....", "..r...######....", "r...r#yyyyyy#...", "..r..#yyyyyy#...", ".....#ywwwwy#...", ".....#ywwwwy#...", ".....#ywwwwy#...", ".....#yyyyyy#...", ".....#yyyyyy#...", ".....#oooooo#...", ".....########...", "................"];
  function herramienta(c, i, x, y) {
    var pal = { "#": NE, y: "#ffd020", o: "#d89000", w: BL, p: "#f0c8a0", r: "#e81c1c", g: GO, b: "#1c3fe8" }, j;
    if (i === 0) for (j = 0; j < 14; j += 3) { B(c, x + j, y + 2, 2, 1, NE); B(c, x + j, y + 12, 2, 1, NE); B(c, x, y + 2 + j * 0.75, 1, 2, NE); B(c, x + 14, y + 2 + j * 0.75, 1, 2, NE); }
    else if (i === 1) { B(c, x + 2, y + 5, 12, 8, NE); B(c, x + 3, y + 6, 10, 6, "#ffb0c0"); B(c, x + 3, y + 6, 4, 6, BL); }
    else if (i === 2) c.drawImage(figura("pt-ba", BA, pal), x, y); else if (i === 3) { for (j = 0; j < 9; j++) B(c, x + 1 + j, y + 13 - j, 2, 2, "#4060a0"); B(c, x + 9, y + 1, 5, 5, NE); }
    else if (i === 4) { for (j = 0; j < 100; j++) { var a = j / 100 * T.TAU; B(c, x + 6 + Math.cos(a) * 5, y + 6 + Math.sin(a) * 5, 1, 1, NE); } B(c, x + 10, y + 10, 2, 2, NE); B(c, x + 12, y + 12, 3, 3, NE); }
    else if (i === 5) c.drawImage(figura("pt-la", LA, pal), x, y); else if (i === 6) { B(c, x + 7, y, 3, 8, "#a06020"); B(c, x + 5, y + 8, 7, 3, NE); B(c, x + 6, y + 11, 5, 4, "#e81c1c"); } else if (i === 7) c.drawImage(figura("pt-ae", AE, pal), x, y + 1);
    else if (i === 8) escribir(c, "A", x + 2, y + 14, M(17), NE); else if (i === 9) for (j = 0; j < 14; j++) B(c, x + 1 + j, y + 1 + j, 1, 1, NE);
    else if (i === 10) { for (j = 0; j < 40; j++) B(c, x + 1 + j * 0.33, y + 7 + Math.sin(j * 0.17) * 5, 1, 1, NE); } else if (i === 11) { B(c, x + 1, y + 3, 13, 1, NE); B(c, x + 1, y + 12, 13, 1, NE); B(c, x + 1, y + 3, 1, 10, NE); B(c, x + 13, y + 3, 1, 10, NE); }
    else if (i === 12) { [[1, 3, 9, 1], [9, 3, 1, 5], [9, 8, 5, 1], [13, 8, 1, 6], [1, 13, 13, 1], [1, 3, 1, 11]].forEach(function (r) { B(c, x + r[0], y + r[1], r[2], r[3], NE); }); } else for (j = 0; j < 100; j++) { a = j / 100 * T.TAU; B(c, x + 7 + Math.cos(a) * 6, y + 8 + Math.sin(a) * 4.4, 1, 1, NE); }
  }
  var COL = ["#000000", "#808080", "#800000", "#808000", "#008000", "#008080", "#000080", "#800080", "#a06a2c", "#0c4c40", "#e81c1c", "#ff8a1c", "#ffffff", "#c0c0c0", "#ff5c8a", "#ffe81c", "#1cd83c", "#1cd8e8", "#1c3fe8", "#e81ce0", "#ffe08a", "#8affb0", "#8ab4ff", "#ffb0d8"];

  /* por dónde se derrama el balde: distancia de cada pixel a la gota, esquivando las líneas */
  function derrame(clave, w, h, x0, y0, pintaMuros) {
    var o = derrame.g[clave]; if (o) return o; var n = T.lienzo(w, h), k = n.getContext("2d", { willReadFrequently: true }); k.fillStyle = BL; k.fillRect(0, 0, w, h); pintaMuros(k); var d = k.getImageData(0, 0, w, h).data, D = new Int32Array(w * h).fill(-1), Q = new Int32Array(w * h), a = 0, b = 0, ini = Math.round(y0) * w + Math.round(x0); D[ini] = 0; Q[b++] = ini;
    while (a < b) { var p = Q[a++], x = p % w, y = (p / w) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (m) { var X = x + m[0], Y = y + m[1]; if (X < 0 || Y < 0 || X >= w || Y >= h) return; var i = Y * w + X; if (D[i] >= 0 || d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < 700) return; D[i] = D[p] + 1; Q[b++] = i; }); }
    return (derrame.g[clave] = { D: D, max: D[Q[b - 1]] });
  }
  derrame.g = {};
  /* lo que ya quedó quieto se guarda dibujado */
  var quietos = {}, fila = [];
  function fijo(c, clave, w, h, fn) { var n = quietos[clave]; if (!n) { n = quietos[clave] = T.lienzo(w, h); var k = n.getContext("2d", { willReadFrequently: true }); k.imageSmoothingEnabled = false; fn(k); fila.push(clave); while (fila.length > 40) delete quietos[fila.shift()]; } c.drawImage(n, 0, 0); }

  MybMotor.registrar("paint", {
    fuentes: [FC + ":wght@700", FU],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, W = v || u ? 360 : 640, H = v ? 640 : 360, t = e.t, lt = e.lt, n = T.tela("paint", W, H), q = n.getContext("2d", { willReadFrequently: true }), ro = e.ac("#e81c1c"), AZ = "#1c3fe8", VE = "#1a9c34", i, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);
      q.imageSmoothingEnabled = false;
      var top = v ? 50 : 0, ft = entra(e.titulo, W - 78, 1, [M(20), M(18), M(16), M(14), M(12), M(11)]), hb = 27, tb = v || u ? 0 : 58, pie = v ? 96 : u ? 38 : 54;
      var my = top + 3 + hb, mb = u ? 0 : 20, yc = my + mb;
      /* herramienta en uso según el momento */
      var F1 = 1.15, tool = e.i === 0 ? 8 : e.i === 1 ? 5 : e.i === 2 ? (lt < 1.55 ? 5 : 2) : lt < 0.45 ? 0 : lt < 1.75 ? 7 : lt < 2.6 ? 5 : 8, act = e.i === 0 ? "#000080" : e.i === 1 ? NE : e.i === 2 ? (lt < 1.55 ? ro : "#ffe81c") : lt < 1.75 ? VE : lt < 2.6 ? ro : AZ;
      var X = tb + (v || u ? 5 : 4), Y = yc + 1, A = W - X - 5, Z = H - (v ? 40 : 0) - pie - Y;
      var py = H - (v ? 40 : 0) - (v ? 60 : u ? 33 : 50);
      fijo(q, ['marco', W, H, tool, act, e.i ? e.titulo : '', firma(M(18))].join(), W, H, function (q) {
        B(q, 0, 0, W, H, G); var i, mx = 9;
      if (v) { B(q, 0, 0, W, top, "#3a6ea5"); }
      relieve(q, 0, top, W, H - top - (v ? 40 : 0)); if (v) B(q, 0, H - 40, W, 40, "#3a6ea5");
      B(q, 3, top + 3, W - 6, hb, "#000080"); for (i = 0; i < 20; i++) B(q, W - 3 - ((20 - i) * W * 0.5) / 20, top + 3, (W * 0.5) / 20 + 1, hb, T.mezcla("#000080", "#1c7fd0", i / 20)); T.F(q, T.C(15, top + 16, 0), NE); q.drawImage(figura("pt-pal", ["..####....", ".#rrgg##..", "#wrrggyy#.", "#wwwwwyy##", "#bbw##www#", "#bbw##ww#.", ".#wwwww#..", "..#####..."], { "#": NE, r: "#ff3030", g: "#30d040", y: "#ffe030", b: "#40a0ff", w: "#f8e8c8" }), 8, top + 8, 20, 16);
      escribir(q, e.i ? ft.l[0] + (ft.l[1] ? "..." : "") : "Dibujo nuevo", 34, top + 3 + Math.round(hb / 2 + (e.i ? ft.f.tam : 18) * 0.36), e.i ? ft.f : M(18), BL); [0, 1, 2].forEach(function (j) { if (j < 1 || !(v || u)) { var bx = W - 23 - j * 18; relieve(q, bx, top + 9, 16, 15); if (j === 0) for (i = 0; i < 7; i++) { B(q, bx + 4 + i, top + 13 + i, 2, 1, NE); B(q, bx + 10 - i, top + 13 + i, 2, 1, NE); } else if (j === 1) { B(q, bx + 3, top + 12, 9, 2, NE); B(q, bx + 3, top + 12, 1, 8, NE); B(q, bx + 11, top + 12, 1, 8, NE); B(q, bx + 3, top + 19, 9, 1, NE); } else B(q, bx + 4, top + 18, 6, 2, NE); } });
      if (mb) ["Archivo", "Edición", "Ver", "Imagen", "Colores"].concat(v ? [] : ["Ayuda"]).forEach(function (s) { escribir(q, s, mx, my + 15, M(13), NE); B(q, mx, my + 17, 7, 1, NE); mx += ancho(s, M(13)) + (v ? 13 : 18); });
      var hx, hy, hs = 26, orden = v || u ? [0, 1, 2, 4, 5, 6, 7, 8, 9, 13] : null;
      if (!v && !u) { for (i = 0; i < 14; i++) { hx = 4 + (i % 2) * hs; hy = yc + 2 + Math.floor(i / 2) * hs; relieve(q, hx, hy, 25, 25, i === tool); if (i === tool) B(q, hx + 2, hy + 2, 21, 21, "#e4e4e4"); herramienta(q, i, hx + 5 + (i === tool), hy + 4 + (i === tool)); } relieve(q, 6, yc + 188, 46, 34, true); B(q, 8, yc + 190, 42, 30, G); [2, 4, 6].forEach(function (g, j) { B(q, 14, yc + 194 + j * 8, 30, g - 1, j === 1 ? "#000080" : NE); }); }
      else if (v) orden.forEach(function (o, j) { hx = 6 + j * 35; hy = H - 40 - pie + 2; relieve(q, hx, hy, 33, 28, o === tool); if (o === tool) B(q, hx + 2, hy + 2, 29, 24, "#e4e4e4"); herramienta(q, o, hx + 9, hy + 6); });
      relieve(q, X - 2, Y - 2, A + 4, Z + 4, true);
      /* paleta de colores */
      var cs = v ? 24 : u ? 25 : 21, nc = u ? 12 : 12, cx = v ? 56 : u ? 46 : 70; relieve(q, cx - 46 + 4, py + 2, 34, v ? 46 : u ? 27 : 38, true); relieve(q, cx - 26, py + (u ? 9 : 14), 14, 14); B(q, cx - 24, py + (u ? 11 : 16), 10, 10, BL); relieve(q, cx - 38, py + 5, 16, 16); B(q, cx - 36, py + 7, 12, 12, act);
      for (i = 0; i < (u ? 12 : 24); i++) { var co = COL[u ? [0, 1, 2, 4, 6, 7, 10, 11, 15, 16, 18, 19][i] : i], x = cx + (i % nc) * cs, y = py + 2 + Math.floor(i / nc) * cs; relieve(q, x, y, cs - 1, cs - 1, true); B(q, x + 2, y + 2, cs - 5, cs - 5, co); }
      });
      var pap = T.tela("paint-papel", A, Z), p = pap.getContext("2d", { willReadFrequently: true }); p.imageSmoothingEnabled = false; B(p, 0, 0, A, Z, BL);

      /* —— el dibujo —— */
      var zl = v ? 128 : u ? 84 : 58, zh = Z - zl, S = v ? 1.42 : u ? 0.96 : 1, suelo = zh - (v ? 62 : 14), ax = v ? 74 : u ? 58 : 118, ay = suelo - 118 * S, g = v ? 4 : 3, k = S, bx = v ? 200 : u ? 178 : 292, by = suelo - 13 * k, gx = A - (v ? 92 : u ? 92 : 150), gw = v ? 80 : u ? 82 : 128, gh = v ? 112 : u ? 96 : 122, punta = null, cur = "la";
      var hombre = [{ p: ovalo(ax, ay + 22 * k, 21 * k, 22 * k, 1, 2), c: NE, w: 3 }, { p: recta(ax, ay + 44 * k, ax - 2, ay + 82 * k, 2, 2), c: NE, w: 1 }, { p: recta(ax - 28 * k, ay + 66 * k, ax, ay + 54 * k, 1, 3), c: NE, w: 0.8 }, { p: recta(ax, ay + 54 * k, ax + 28 * k, ay + 44 * k, 4, 3), c: NE, w: 0.8 }, { p: recta(ax - 2, ay + 82 * k, ax - 20 * k, suelo, 3, 2), c: NE, w: 0.9 }, { p: recta(ax - 2, ay + 82 * k, ax + 30 * k, suelo - 16 * k, 5, -3), c: NE, w: 0.9 }, { p: recta(ax + 30 * k, suelo - 16 * k, ax + 40 * k, suelo - 22 * k, 1), c: NE, w: 0.3 }, { p: recta(ax - 20 * k, suelo, ax - 9 * k, suelo, 1), c: NE, w: 0.3 }, { p: [ax - 8 * k, ay + 16 * k, ax - 8 * k, ay + 20 * k], c: NE, w: 0.2 }, { p: [ax + 8 * k, ay + 16 * k, ax + 8 * k, ay + 20 * k], c: NE, w: 0.2 }, { p: [ax - 11 * k, ay + 28 * k, ax - 5 * k, ay + 34 * k, ax + 4 * k, ay + 35 * k, ax + 12 * k, ay + 27 * k], c: NE, w: 0.5 }];
      var br = 14 * k, hueco = 0.86, pel = ovalo(bx, by, br, br, 2).slice(0, 72), fx0 = ax + 50 * k, fx1 = gx - 12, fy = by - (v ? 46 : 34) * 1, fle = []; for (i = 0; i <= 24; i++) { var kk = i / 24; fle.push(T.lerp(fx0, fx1, kk), fy - Math.sin(kk * Math.PI) * (v ? 70 : u ? 26 : 40) + Math.sin(kk * 15) * 2.4 + 16 * k * (1 - kk)); } var ex = fle[48], ey = fle[49], arco = [{ p: recta(gx, suelo, gx + 2, suelo - gh, 2, 2), c: AZ, w: 1 }, { p: recta(gx + 2, suelo - gh, gx + gw, suelo - gh + 3, 5, -2), c: AZ, w: 1 }, { p: recta(gx + gw, suelo - gh + 3, gx + gw - 2, suelo, 1, 2), c: AZ, w: 1 }], red = []; for (i = 1; i < 6; i++) red.push({ p: recta(gx + (gw * i) / 6, suelo - gh + 3, gx + (gw * i) / 6 - 1, suelo - 1, i, 1), c: "#a0a0a0", g: 1 }); for (i = 1; i < Math.round(gh / 20); i++) red.push({ p: recta(gx + 3, suelo - gh + i * 20, gx + gw - 3, suelo - gh + i * 20 + 2, i, 1), c: "#a0a0a0", g: 1 });
      var flecha = [{ p: fle, c: ro, w: 4, g: g + 2 }, { p: [ex - 20, ey - 16, ex, ey, ex - 22, ey + 11], c: ro, w: 1.2, g: g + 2 }], pelota = [{ p: pel, c: NE, w: 1.6 }];
      var qu = function (nom, L, gg) { fijo(p, nom + A + 'x' + zh + ro, A, zh, function (z) { tanda(z, L, 1, gg); }); };
      var escena = function (z, f) { tanda(z, hombre, 1, g); if (f > 0) { tanda(z, pelota, 1, g); tanda(z, arco, 1, g + 1); tanda(z, red, 1, 1); } if (f > 1) tanda(z, flecha, 1, g); };
      if (e.i === 0) {
        /* título con la herramienta de texto */
        var tams = v ? [64, 56, 50, 44] : u ? [50, 44, 38, 32] : [66, 58, 50, 44, 38], et; do et = entra(e.titulo, A - 40, v ? 6 : u ? 5 : 3, tams.map(F)); while (et.l.length * et.f.tam * 1.06 > Z - 40 && tams.shift() && tams.length); var lh = Math.round(et.f.tam * 1.06), th = et.l.length * lh, x0 = Math.round((A - et.w) / 2), y0 = Math.round((Z - th) / 2), nn = Math.floor((lt - 0.15) / 0.034), yb = y0 + Math.round(et.f.tam * 0.82), of = Math.floor(t * 10) % 6; for (i = 0; i < et.w + 24; i++) if ((i + of) % 6 < 3) { B(p, x0 - 12 + i, y0 - 8, 1, 1, NE); B(p, x0 + et.w + 12 - i, y0 + th + 8, 1, 1, NE); } for (i = 0; i < th + 16; i++) if ((i + of) % 6 < 3) { B(p, x0 + et.w + 12, y0 - 8 + i, 1, 1, NE); B(p, x0 - 12, y0 + th + 8 - i, 1, 1, NE); }
        [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]].forEach(function (m) { B(p, x0 - 14 + m[0] * (et.w + 24), y0 - 10 + m[1] * (th + 16), 5, 5, "#000080"); }); var cxn = x0, cyn = yb, col0 = [NE, AZ, ro, VE, "#a020c0"]; et.l.forEach(function (s, j) { var m = Math.min(s.length, nn); if (nn >= 0) { cxn = escribir(p, s, x0, yb, et.f, col0[j % 5], m); cyn = yb; } nn -= s.length + 1; yb += lh; }); if (Math.floor(t * 3.4) % 2 === 0) B(p, cxn + 2, cyn - et.f.tam * 0.72, 2, et.f.tam * 0.9, NE); punta = [x0 + et.w * 0.8 + Math.sin(t) * 8, y0 + th - 12]; cur = "fl";
      } else {
        var fl2 = d2 - 1.75, sac = d3 > 0 ? T.clamp((0.42 - lt) / 0.001) : 1;
        /* el balde: llena la pelota y se escapa por el huequito */
        if ((e.i === 2 && fl2 > 0) || (e.i === 3 && lt < 0.42)) { var de = derrame([A, zh, FC].join(), A, zh, bx, by, function (z) { escena(z, 2); }), kf = e.i === 3 ? 1 : fl2 < 0.28 ? fl2 * 0.09 : 0.03 + Math.pow(T.clamp((fl2 - 0.28) / 1.5), 1.25), lim = kf * de.max, im = p.getImageData(0, 0, A, zh), dt = im.data, D = de.D; dt = new Uint32Array(dt.buffer); for (i = 0; i < D.length; i++) if (D[i] >= 0 && D[i] < lim) dt[i] = 0xff1ce8ff; p.putImageData(im, 0, 0); }
        if (e.i === 3 && lt >= 0.42) { /* pasto con aerosol */ var ka = T.clamp((lt - 0.5) / 1.15), np = Math.floor(ka * A * (v ? 13 : 7)), pasto = function (p) { for (i = 0; i < np; i++) { var fx = (i / (A * (v ? 13 : 7))) * (A + 20) - 10, r = Math.sqrt(T.azar(i)) * (v ? 24 : 15), an = T.azar(i * 3 + 1) * T.TAU; B(p, fx + Math.cos(an) * r, suelo + 9 + Math.sin(an) * r * 0.8, 1 + (i % 4 === 0), 1 + (i % 4 === 0), i % 5 ? VE : "#1cd83c"); } }; if (ka < 1) pasto(p); else fijo(p, 'p' + A + 'x' + zh, A, zh, pasto); if (ka < 1) { punta = [ka * (A + 20) - 10, suelo + 9]; cur = "ae"; } }
        if (e.i === 1) { var h1 = null; if (lt > 2.4) qu('h', hombre, g); else h1 = tanda(p, hombre, (lt - 0.15) / 2.1, g); punta = h1 || [ax, ay]; if (lt > 2.3) { punta = [ax + 66 * k + Math.sin(t * 2) * 4, ay + 74 * k]; cur = "fl"; var gs = T.clamp((lt - 2.35) / 0.3), pf = F(v ? 40 : u ? 28 : 34); escribir(p, "vos", ax + 52 * k, ay + 22 * k, pf, AZ, Math.ceil(gs * 3)); trazo(p, [ax + 50 * k, ay + 14 * k, ax + 28 * k, ay + 18 * k], gs, 2, AZ); } }
        else {
          qu('h', hombre, g); var kp = e.i === 2 ? (lt - 0.02) / 0.5 : 9; if (kp >= 2) { qu('a', arco, g + 1); qu('r', red, 1); } else { tanda(p, arco, kp, g + 1); if (kp > 0.8) tanda(p, red, (kp - 0.8) * 5, 1); } var ka2 = e.i === 2 ? (lt - 0.6) / 0.85 : 9; punta = e.i === 2 ? (kp < 1 ? [T.lerp(gx, gx + gw, T.clamp(kp)), suelo - gh * Math.sin(T.clamp(kp) * Math.PI)] : null) : punta; var pf2 = null; if (ka2 >= 1.3) qu('f', flecha, g); else pf2 = tanda(p, flecha, ka2, g); if (e.i === 2 && ka2 > 0 && ka2 < 1.1) punta = pf2;
          /* pelota: quieta hasta que la flecha se cumple */
          var gol = e.i === 3 ? T.clamp((lt - 1.0) / 0.75) : 0, qx = bx, qy = by, rot = 0; if (gol > 0) { var gk = gol, id = Math.min(23, Math.floor(gk * 24)), fr = gk * 24 - id; qx = T.lerp(bx, T.lerp(fle[id * 2], fle[id * 2 + 2], fr), T.clamp(gk * 4)); qy = T.lerp(by, T.lerp(fle[id * 2 + 1], fle[id * 2 + 3], fr), T.clamp(gk * 4)); if (gk >= 1) { var cae = T.clamp((lt - 1.75) / 0.4); qx = T.lerp(ex, gx + gw * 0.55, T.sal(cae)); qy = T.lerp(ey, suelo - br, cae * cae); } rot = gk * 9; }
          var pl = []; for (i = 0; i < pel.length; i += 2) { var dx = pel[i] - bx, dy = pel[i + 1] - by; pl.push(qx + dx * Math.cos(rot) - dy * Math.sin(rot), qy + dx * Math.sin(rot) + dy * Math.cos(rot)); } if (e.i === 3 && lt > 0.42) { for (i = -Math.floor(br); i <= br; i++) { var ww = Math.sqrt(br * br - i * i) - 1; if (ww > 0) B(p, qx - ww, qy + i, ww * 2, 1, "#ffe81c"); } } if (e.i !== 2 || lt > 0.35) trazo(p, pl, e.i === 2 ? (lt - 0.35) / 0.25 : 1, g, NE);
          if (e.i === 2 && lt > 1.55) { cur = "ba"; var kb = T.suave((lt - 1.5) / 0.22); punta = [T.lerp(ex, bx, kb), T.lerp(ey, by, kb)]; if (fl2 > 0.9) { punta = [bx + Math.sin(t * 34) * 2, by]; var up = F(v ? 46 : u ? 32 : 42), us = "¡Uy, se escapó!"; if (v || u) us = "¡Uy!"; var uw = ancho(us, up); escribir(p, us, v ? A - uw - 16 : u ? (A - uw) / 2 : (A - uw) / 2 - 10, v ? 48 : u ? 32 : 40, up, ro); } }
          if (e.i === 3) { if (lt < 0.42) { cur = "fl"; punta = [A * 0.2, 20]; }
            /* estrellita y grito de gol */
            if (lt > 1.8) { var ks = T.clamp((lt - 1.85) / 0.5), ex2 = v ? 168 : u ? A * 0.42 : A * 0.4, ey2 = v ? 40 : u ? 30 : 42, er = v ? 32 : u ? 24 : 32, es = []; for (i = 0; i <= 5; i++) { var a = -Math.PI / 2 + i * T.TAU * 0.4; es.push(ex2 + Math.cos(a) * er * (1 + 0.08 * Math.sin(i * 5)), ey2 + Math.sin(a) * er); } var ps = trazo(p, es, ks, g, "#ff8a1c"); if (ks < 1) { punta = ps; cur = "la"; } if (lt > 2.35) { var fg = F(v ? 50 : u ? 38 : 56), gt = "¡Gol!", dz = Math.floor(t * 8) % 2; escribir(p, gt, gx + gw / 2 - ancho(gt, fg) / 2 - (v ? 6 : u ? 0 : 4), suelo - gh - (v ? 14 : 10) + dz, fg, [ro, "#a020c0", AZ, VE][Math.floor(t * 5) % 4]); } } }
        }
        /* explicación escrita con la herramienta de texto, abajo del dibujo */
        var tl = (v ? [54, 48, 42, 36, 30] : u ? [42, 38, 34, 30, 26] : [46, 42, 38, 34, 30, 26]).reduce(function (a, z) { if (a) return a; var b = entra(e.txt, A - 28, 4, [F(z)]); return z <= 26 || (v && z === 30) || (b.w <= A - 28 && b.l.length * z * 0.98 <= zl - 10) ? b : null; }, null), lh2 = Math.round(tl.f.tam * 0.98), t0 = 0.1, vv = 0.024, m = Math.floor((lt - t0) / vv), yb2 = zh + Math.round((zl - tl.l.length * lh2) / 2 + tl.f.tam * 0.78), xl = Math.round((A - tl.w) / 2), CC = [NE, AZ, NE, "#a020c0"][e.i]; B(p, 0, zh, A, zl, BL); var ofs = Math.floor(t * 10) % 6; for (i = 0; i < A - 8; i++) if ((i + ofs) % 6 < 3) { B(p, 4 + i, zh + 1, 1, 1, NE); B(p, A - 5 - i, Z - 4, 1, 1, NE); } for (i = 0; i < zl - 5; i++) if ((i + ofs) % 6 < 3) { B(p, A - 5, zh + 1 + i, 1, 1, NE); B(p, 4, Z - 4 - i, 1, 1, NE); } tl.l.forEach(function (s) { escribir(p, s, Math.round((A - ancho(s, tl.f)) / 2), yb2, tl.f, CC, m); m -= s.length + 1; yb2 += lh2; });
        if (e.i === 3 && lt > 2.8) { cur = "fl"; punta = [v ? A * 0.44 : A * 0.52 + Math.sin(t) * 6, suelo - 30 + Math.cos(t * 1.4) * 5]; }
      }
      q.drawImage(pap, X, Y);
      if (!v && !u) { relieve(q, W - 206, py + 4, 200, 34, true); B(q, W - 204, py + 6, 196, 30, G); escribir(q, ({ 2: 'Balde', 5: 'Lápiz', 7: 'Aerosol', 8: 'Texto' })[tool] || 'Deshacer', W - 194, py + 28, M(17), NE); if (punta) escribir(q, Math.round(punta[0]) + ', ' + Math.round(punta[1]), W - 96, py + 28, M(17), NE); }
      if (punta) { var ux = Math.round(X + punta[0]), uy = Math.round(Y + punta[1]), pal = { "#": NE, o: BL, y: "#ffd020", w: BL, p: "#f0c8a0", r: "#e81c1c", g: GO, b: "#ffe81c" }; if (cur === "o") cur = "la"; if (cur === "la") q.drawImage(figura("pt-la2", LA, { "#": NE, y: "#ffd020", o: "#d89000", w: BL, p: "#f0c8a0", r: "#e81c1c" }), ux, uy - 31, 32, 32); else if (cur === "ba") q.drawImage(figura("pt-ba2", BA, pal), ux - 2, uy - 27, 32, 32); else if (cur === "ae") q.drawImage(figura("pt-ae2", AE, { "#": NE, y: VE, o: "#0c6c20", w: BL, r: "#1cd83c", g: GO }), ux, uy - 14, 32, 28); else q.drawImage(figura("pt-fl", FL, pal), ux, uy, 18, 25.5); }
      ampliar(c, n, 0, 0, e.W, e.H);
    }
  });
})();
