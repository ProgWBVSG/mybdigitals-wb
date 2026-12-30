/* Un solo bit · ¿Qué pasa cuando borrás un archivo? Se dibuja en grises a 400 × 225 y una trama de Bayer lo pasa a blanco y negro puros. */
(function () {
  var T = MybMotor.T;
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
  var J10 = letra("Jersey 10", 18.667), J15 = letra("Jersey 15", 28), J20 = letra("Jersey 20", 37.333), N = "#000000", BL = "#ffffff";
  var B = function (c, x, y, w, h, g) { c.fillStyle = typeof g === "string" ? g : "rgb(" + g + "," + g + "," + g + ")"; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  var BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  var UMB = BAYER.map(function (z) { return z * 3.9 + 3; });
  function caja(c, x, y, w, h, g, som) { if (som) { B(c, x + 3, y + 3, w, h, N); } B(c, x, y, w, h, N); B(c, x + 1, y + 1, w - 2, h - 2, g === undefined ? BL : g); }

  /* la foto: atardecer en la playa, con velero, palmera y sombrilla. 144 × 96 */
  function foto() {
    return T.hacer("unbit-foto", 144, 96, function (c, w, h) {
      var j, i, y; for (j = 0; j < 54; j++) B(c, 0, j, w, 1, Math.round(105 + j * 2.6));
      for (j = -15; j <= 15; j++) { var q = Math.sqrt(225 - j * j); B(c, 92 - q, 40 + j, q * 2, 1, 255); }
      [[14, 14, 40], [30, 11, 26], [104, 20, 34], [116, 17, 20]].forEach(function (n) { B(c, n[0], n[1], n[2], 3, 245); B(c, n[0] + 4, n[1] + 3, n[2] - 2, 2, 210); });
      for (j = 0; j < 24; j++) { B(c, 0, 54 + j, w, 1, 86 - j); for (i = 0; i < 9; i++) { y = T.azar(i + j * 13); if (y > 0.35) B(c, T.azar(i * 3 + j) * w, 54 + j, 3 + y * 9, 1, 150); } if (j % 2 === 0) B(c, 92 - 9 - j * 0.5 + T.azar(j) * 8, 54 + j, 12 + T.azar(j + 5) * 14, 1, 255); }
      for (i = 0; i < w; i++) { y = 74 + Math.round(Math.sin(i * 0.09) * 2 + i * 0.03); B(c, i, y - 2, 1, 2, 255); B(c, i, y, 1, h - y, 205 - (i % 7 === 0 ? 30 : 0)); if (T.azar(i) > 0.6) B(c, i, y + 3 + T.azar(i + 4) * 16, 1, 1, 90); }
      /* velero */
      B(c, 44, 28, 1, 25, 0); for (j = 0; j < 20; j++) { B(c, 45, 30 + j, 1 + j * 0.7, 1, 255); B(c, 44 - 1 - j * 0.42, 33 + j * 0.9, j * 0.42, 1, 225); } B(c, 45 + 14, 49, 1, 1, 0); for (j = 0; j < 5; j++) B(c, 33 + j, 52 + j, 28 - j * 2, 1, 0); B(c, 33, 53, 27, 1, 255);
      /* palmera */
      for (j = 0; j < 54; j++) { var px = 126 - Math.pow(j / 54, 1.7) * 12; B(c, px, 84 - j, 4, 1, j % 5 === 0 ? 120 : 0); }
      [[-1, 0.1], [-0.9, -0.5], [-0.35, -0.9], [0.35, -0.8], [0.9, -0.35], [1, 0.25], [-0.55, 0.55], [0.6, 0.6]].forEach(function (d) { for (var k = 0; k < 24; k++) { var a = 116 + d[0] * k, b = 30 + d[1] * k * 0.7 + k * k * 0.022, l = Math.round(5 * Math.sin((k / 24) * Math.PI)) + 1; B(c, a, b, 1, l + 1, 0); if (k % 3 === 0) B(c, a, b, 1, 1, 150); } });
      /* sombrilla y lona */
      for (j = 0; j < 11; j++) { q = Math.sqrt(1 - Math.pow(1 - j / 11, 2)) * 17; for (i = -Math.round(q); i <= q; i++) B(c, 24 + i, 66 + j, 1, 1, Math.floor((i / q + 1) * 3.499) % 2 ? 0 : 255); B(c, 24 - q, 66 + j, 1, 1, 0); B(c, 24 + q, 66 + j, 1, 1, 0); } B(c, 24, 77, 1, 14, 0); for (j = 0; j < 5; j++) for (i = 0; i < 6; i++) B(c, 30 + i * 4 - j, 85 + j, 4, 1, i % 2 ? 0 : 255);
    });
  }
  /* bloques de otros archivos: renglones de texto, planilla y pentagrama */
  function otro(c, x, y, w, h, k) {
    B(c, x, y, w, h, BL); var i;
    if (k % 3 === 0) for (i = 3; i < h - 2; i += 3) B(c, x + 3, y + i, (w - 6) * (0.5 + 0.5 * T.azar(i + k)), 1, N);
    else if (k % 3 === 1) { B(c, x, y, w, h, 60); for (i = 0; i < 3; i++) { var a = 4 + T.azar(k + i) * (h - 9); B(c, x + 4 + i * 6, y + h - 3 - a, 4, a, BL); } }
    else { for (i = 0; i < 4; i++) B(c, x, y + 4 + i * 3, w, 1, 130); [[5, 10], [12, 7], [18, 9]].forEach(function (n) { B(c, x + n[0], y + n[1], 4, 3, N); B(c, x + n[0] + 3, y + n[1] - 7, 1, 8, N); }); B(c, x + 8, y + 3, 14, 2, N); }
  }
  function papel(c, x, y, sel) { /* ícono de la foto */
    var a = sel ? BL : N, b = sel ? N : BL; for (var j = 0; j < 30; j++) { var w = j < 7 ? 17 + j : 24; B(c, x, y + j, w, 1, a); if (j > 0 && j < 29) B(c, x + 1, y + j, w - 2, 1, b); } B(c, x + 16, y, 1, 8, a); B(c, x + 16, y + 7, 8, 1, a);
    B(c, x + 4, y + 11, 16, 14, a); B(c, x + 5, y + 12, 14, 6, sel ? 70 : 190); B(c, x + 5, y + 18, 14, 3, sel ? 200 : 60); B(c, x + 5, y + 21, 14, 3, b); B(c, x + 13, y + 14, 3, 3, b);
  }
  function carpeta(c, x, y) { B(c, x, y + 4, 32, 22, N); B(c, x + 2, y + 1, 12, 4, N); B(c, x + 3, y + 2, 10, 3, BL); B(c, x + 1, y + 5, 30, 20, BL); B(c, x + 1, y + 9, 30, 1, N); B(c, x + 2, y + 23, 28, 2, 170); }
  function disco(c, x, y) { B(c, x, y, 28, 28, N); B(c, x + 1, y + 1, 26, 26, 150); B(c, x + 6, y + 1, 16, 10, N); B(c, x + 7, y + 1, 14, 9, BL); B(c, x + 16, y + 3, 3, 6, N); B(c, x + 4, y + 14, 20, 13, N); B(c, x + 5, y + 15, 18, 12, BL); B(c, x + 7, y + 18, 13, 1, N); B(c, x + 7, y + 21, 10, 1, N); }
  function tacho(c, x, y, panza, tapa, habla, t) {
    var h = 36, i, j, w0 = 30, tp = Math.round(tapa * 13);
    for (j = 0; j < h; j++) { var k = j / h, w = Math.round(w0 - 5 * k + Math.sin(k * Math.PI) * panza * 12); B(c, x - w / 2 - 1, y - h + j, w + 2, 1, N); B(c, x - w / 2, y - h + j, w, 1, BL); B(c, x + w / 2 - 6, y - h + j, 6, 1, 120); [-0.36, -0.12, 0.12, 0.36].forEach(function (r) { if (j > 20 && j < h - 3) B(c, x + r * w, y - h + j, 1, 1, N); }); }
    B(c, x - 13, y - 1, 26, 1, N);
    for (i = 0; i < 2; i++) { var ax = tp ? Math.round(i * 0) : 0; } c.save(); c.translate(Math.round(x + 17), y - h - 1); if (tapa > 0) c.rotate(tapa * 0.7); B(c, -36, -5, 38, 6, N); B(c, -35, -4, 36, 4, BL); B(c, -9, -4, 9, 4, 120); B(c, -23, -9, 12, 5, N); B(c, -21, -7, 8, 3, BL); c.restore();
    /* ojos y boca: es el que explica */
    var gu = Math.floor(t * 12) % 40 === 0; [-6, 5].forEach(function (d) { B(c, x + d - 1, y - 29 + (gu ? 2 : 0), 3, gu ? 1 : 5, N); if (!gu) B(c, x + d - 1, y - 29, 1, 2, BL); });
    if (habla) { B(c, x - 4, y - 21, 8, 5, N); B(c, x - 2, y - 18, 4, 1, BL); } else { B(c, x - 4, y - 20, 8, 1, N); B(c, x - 5, y - 21, 1, 1, N); B(c, x + 4, y - 21, 1, 1, N); }
  }
  var MANO = ["x           ", "xx          ", "xox         ", "xoox        ", "xooox       ", "xoooox      ", "xooooox     ", "xoooooox    ", "xooooooox   ", "xoooooooox  ", "xooooooooox ", "xoooooxxxxx ", "xooxoox     ", "xox xoox    ", "xx  xoox    ", "x    xoox   ", "     xoox   ", "      xx    "];
  function flecha(c, x, y) { c.drawImage(figura("unbit-mano", MANO, { x: N, o: BL }), Math.round(x), Math.round(y)); }
  function ventana(c, x, y, w, h, tit, act) {
    caja(c, x, y, w, h, BL, true); B(c, x, y + 16, w, 1, N); if (act !== false) for (var j = 3; j < 14; j += 2) B(c, x + 3, y + j, w - 6, 1, N);
    B(c, x + 7, y + 2, 13, 13, BL); caja(c, x + 8, y + 3, 11, 11); var tw = ancho(tit, J10) + 10; B(c, x + (w - tw) / 2, y + 1, tw, 15, BL); escribir(c, tit, x + (w - tw) / 2 + 5, y + 13, J10, N);
  }
  function zoomRect(c, a, b, k) { if (k <= 0 || k >= 1) return; for (var i = 0; i < 4; i++) { var q = T.clamp(k * 1.3 - i * 0.1), r = [0, 1, 2, 3].map(function (n) { return Math.round(T.lerp(a[n], b[n], q)); }); [[r[0], r[1], r[2], 1], [r[0], r[1] + r[3], r[2], 1], [r[0], r[1], 1, r[3]], [r[0] + r[2], r[1], 1, r[3]]].forEach(function (s) { for (var d = 0; d < Math.max(s[2], s[3]); d += 2) B(c, s[0] + (s[2] > 1 ? d : 0), s[1] + (s[2] > 1 ? 0 : d), 1, 1, N); }); } }
  function boton(c, x, y, w, s, ap, grueso) { if (grueso) { c.fillStyle = N; c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, 30, 8); c.fill(); c.fillStyle = BL; c.beginPath(); c.roundRect(x - 2, y - 2, w + 4, 26, 6); c.fill(); } c.fillStyle = N; c.beginPath(); c.roundRect(x, y, w, 22, 5); c.fill(); if (!ap) { c.fillStyle = BL; c.beginPath(); c.roundRect(x + 1, y + 1, w - 2, 20, 4); c.fill(); } escribir(c, s, x + Math.round((w - ancho(s, J10)) / 2), y + 16, J10, ap ? BL : N); }

  MybMotor.registrar("unbit", {
    fuentes: ["Jersey 10", "Jersey 15", "Jersey 20"],
    dibujar: function (cc, e) {
      var W = Math.round(e.W / 4), H = Math.round(e.H / 4), n = T.tela("unbit", W, H), c = n.getContext("2d", { willReadFrequently: true }), t = Math.floor(e.t * 15) / 15, v = e.vertical, u = e.cuadrado, i, j;
      var d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), y0 = v ? 34 : 0;
      B(c, 0, 0, W, H, 128);
      /* barra de menú */
      B(c, 0, y0, W, 17, BL); B(c, 0, y0 + 17, W, 1, N); if (v) B(c, 0, 0, W, y0, BL); var mx = 26; B(c, 8, y0 + 4, 9, 9, N); B(c, 10, y0 + 6, 5, 5, BL);
      ["Archivo", "Editar", "Ver"].forEach(function (s) { escribir(c, s, mx, y0 + 13, J10, N); mx += ancho(s, J10) + 14; }); if (!v && !u) { var ho = "10:24"; escribir(c, ho, W - 42, y0 + 13, J10, N); }
      /* el tacho vive abajo a la derecha y habla */
      var tx = W - (u ? 27 : 34), ty = v ? 394 : H - 6, tapa = e.i === 1 ? T.clamp((e.lt - 1.1) / 0.2) * (1 - T.clamp((e.lt - 1.75) / 0.2)) : 0, panza = d1 < 1.9 ? 0.05 : 0.5 + (d1 < 2.4 ? Math.sin((d1 - 1.9) * 25) * 0.3 * (2.4 - d1) * 2 : 0);
      if (d3 > 2.6) panza = 0.2;
      var ico = function (x, y, s, f) { f(c, x, y); var w = ancho(s, J10); B(c, x + 14 - w / 2 - 2, y + 32, w + 4, 13, BL); escribir(c, s, x + 14 - w / 2, y + 43, J10, N); };

      if (e.i === 0) {
        ico(v ? 24 : u ? 14 : 18, v ? 70 : u ? 172 : 172, "Disco", disco); if (!u) ico(v ? 96 : 84, v ? 70 : 172, "Cartas", carpeta);
        tacho(c, tx, ty, 0.05, 0, false, t);
        /* cartel de alerta */
        var k0 = T.clamp(e.lt / 0.3), dw = v ? 209 : u ? 209 : 330, o = entra(e.titulo, dw - (v || u ? 26 : 84), v ? 5 : 3, [J20, J15]), lh = o.f === J20 ? 25 : 19, dh = o.l.length * lh + (v ? 104 : 56), dx = Math.round((W - dw) / 2), dy = v ? 122 : u ? 26 : Math.round((H - dh) / 2) - 4;
        if (k0 < 1) zoomRect(c, [tx - 10, ty - 30, 20, 20], [dx, dy, dw, dh], k0);
        else {
          caja(c, dx, dy, dw, dh, BL, true); B(c, dx + 3, dy + 3, dw - 6, dh - 6, N); B(c, dx + 5, dy + 5, dw - 10, dh - 10, BL);
          var lado = !v && !u, iy = v ? dy + 14 : dy + 20; if (lado || v) { var ix = v ? dx + dw / 2 - 20 : dx + 18; for (j = 0; j < 36; j++) { var q = 1 + j * 0.56; B(c, ix + 20 - q, iy + j, q * 2, 1, N); if (j > 4 && j < 33) B(c, ix + 20 - q + 3, iy + j, q * 2 - 6, 1, BL); } B(c, ix + 18, iy + 12, 4, 12, N); B(c, ix + 18, iy + 27, 4, 4, N); }
          var by = v ? dy + 54 : dy + 12; o.l.forEach(function (s, i) { escribir(c, s, lado ? dx + 70 : dx + Math.round((dw - ancho(s, o.f)) / 2), by + (i + 1) * lh - 4, o.f, N); });
          var bw = 72, b2 = dx + dw - bw - 16, byy = dy + dh - 36, ap = e.lt > 1.95; boton(c, b2 - bw - 16, byy, bw, "Cancelar", false); boton(c, b2, byy, bw, "Borrar", ap, true);
          var kc = T.suave((e.lt - 0.6) / 1.1); flecha(c, T.lerp(W * 0.3, b2 + bw * 0.6, kc), T.lerp(H * 0.8, byy + 12, kc) + (ap ? 1 : 0));
        }
      } else {
        /* textos: título en la barra de la ventana, el tacho dice la leyenda en su globo */
        var g = entra(e.txt, W - (v ? 24 : u ? 74 : 92), v ? 4 : 3, [J15, J10]), gl = g.f === J15 ? 18 : 13, gh = g.l.length * gl + 12, gw = v ? W - 12 : Math.max(g.w + 20, u ? 0 : 200), gx = v ? 6 : tx - 26 - gw, gy = v ? 345 - gh : H - gh - 6; if (u) gx = Math.max(3, gx);
        var wx = v || u ? 5 : 14, wy = y0 + (u ? 20 : 23), ww = W - wx * 2 - 3, wh = (v ? gy - 14 : H - Math.max(gh + 14, u ? 58 : 56)) - wy, tt = entra(e.titulo, ww - 44, 1, [J10]), cap = tt.l.length > 1;
        if (!u && !v) wh = Math.min(wh, gy - 6 - wy);
        ventana(c, wx, wy, ww, wh, cap ? "" : e.titulo); var cy = wy + 17;
        if (cap) { var ls = entra(e.titulo, ww - 16, 3, [J10]).l; B(c, wx + 1, cy, ww - 2, ls.length * 13 + 3, BL); ls.forEach(function (s, i) { escribir(c, s, wx + Math.round((ww - ancho(s, J10)) / 2), cy + 12 + i * 13, J10, N); }); cy += ls.length * 13 + 4; B(c, wx, cy - 1, ww, 1, N); }
        var ah = wy + wh - cy, F = foto(), S = Math.min(1, (ah - 10) / 96);
        /* cuadrícula de bloques: la foto cortada en 6 × 4 */
        var bg = 24, bh = Math.min(24, Math.floor((ah - (v ? 88 : u ? 30 : 12) - 9) / 4)), gap = 3, tw = 6 * bg + 5 * gap, thh = 4 * bh + 3 * gap, bx = v || u ? wx + Math.round((ww - tw) / 2) : wx + ww - tw - 16, byb = v ? cy + ah - thh - 12 : u ? cy + ah - thh - 5 : cy + Math.round((ah - thh) / 2);
        var abre = T.suave((d2 - 0.15) / 0.55), sep = d2 < 0 ? 0 : abre;
        var bloque = function (i, x, y) { var a = i % 6, b = Math.floor(i / 6), sh = 24; c.drawImage(F, a * 24, b * 24 + (24 - Math.min(24, bh)) / 2, 24, Math.min(24, bh), x, y, bg, bh); };
        if (d2 < 0) {
          /* foto entera y su ícono, que viaja al tacho */
          var fx = v || u ? wx + Math.round((ww - 144) / 2) : wx + 26, fh = Math.min(96, ah - 12), fy = cy + (v ? 14 : Math.round((ah - fh) / 2)), ida = T.suave((e.lt - 0.55) / 0.65), ix0 = v ? wx + 34 : u ? wx + 8 : fx + 190, iy0 = v ? fy + fh + 26 : u ? cy + 8 : fy + 16;
          var chau = T.clamp((e.lt - 1.75) / 0.4); if (chau <= 0) { caja(c, fx - 2, fy - 2, 148, fh + 4, BL, true); c.drawImage(F, 0, (96 - fh) / 2, 144, fh, fx, fy, 144, fh); } else { for (i = 0; i < 144; i += 4) { B(c, fx + i, fy, 1, 1, N); B(c, fx + i, fy + fh, 1, 1, N); } for (i = 0; i < fh; i += 4) { B(c, fx, fy + i, 1, 1, N); B(c, fx + 143, fy + i, 1, 1, N); } zoomRect(c, [fx, fy, 144, fh], [tx - 8, ty - 36, 16, 10], chau); }
          if (!u) { papel(c, ix0, iy0, e.lt > 0.35 && e.lt < 1.5); var nom = "playa"; if (e.lt < 1.5) { var sel = e.lt > 0.35; B(c, ix0 - 6, iy0 + 32, 38, 13, sel ? N : BL); escribir(c, nom, ix0 + 12 - ancho(nom, J10) / 2, iy0 + 43, J10, sel ? BL : N); } else B(c, ix0 - 8, iy0 - 2, 44, 50, BL); }
          var px = T.lerp(ix0, tx - 12, ida), py = T.lerp(iy0, ty - 72, ida), cae = T.clamp((e.lt - 1.3) / 0.3);
          if (e.lt > 0.5 && cae < 1) { c.save(); if (cae > 0) { c.beginPath(); c.rect(0, 0, W, ty - 38); c.clip(); } papel(c, Math.round(px), Math.round(py + cae * 46), false); c.restore(); }
          tacho(c, tx, ty, panza, tapa, false, t);
          if (e.lt > 2.2) { /* rayos X: adentro sigue entera */ var rk = T.sal((e.lt - 2.2) / 0.4), rw = Math.round(100 * rk), rh = Math.round(fh * 0.7 * rk), rx = fx + 72 - rw / 2, ry = fy + fh / 2 - rh / 2; for (i = 0; i < 12; i++) { var a0 = i / 12; if ((i + Math.floor(t * 8)) % 3) B(c, T.lerp(tx - 10, rx + rw, a0), T.lerp(ty - 44, ry + rh, a0), 3, 3, N); } caja(c, rx - 2, ry - 2, rw + 4, rh + 4, BL, true); c.drawImage(F, rx, ry, rw, rh); }
          flecha(c, e.lt < 1.3 ? px + 14 : T.lerp(px + 14, tx - 60, T.suave((e.lt - 1.3) / 0.5)), e.lt < 1.3 ? py + 16 : T.lerp(py + 16, ty - 60, T.suave((e.lt - 1.3) / 0.5)));
        } else {
          tacho(c, tx, ty, panza, 0, false, t);
          /* índice del disco: el nombre se borra, el lugar queda libre */
          var ex = v ? wx + 14 : wx + 12, ey = v ? cy + 8 : cy + 8, bor = T.clamp((d2 - 1) / 0.7), lib = d2 > 1.9, ew = v ? ww - 28 : 168;
          if (!u) {
            caja(c, ex, ey, ew, v ? 58 : 66, BL, true); B(c, ex, ey, ew, 16, N); escribir(c, "Índice", ex + 6, ey + 13, J10, BL);
            [["cartas"], ["playa"], ["notas"]].forEach(function (r, i) { var ry = ey + 28 + i * (v ? 13 : 16), es = i === 1; if (!(es && lib)) { escribir(c, r[0], ex + 8, ry, J10, N); if (es && bor > 0) B(c, ex + 6, ry - 11, bor * 40, 13, BL); } else { B(c, ex + 5, ry - 11, 40, 14, N); escribir(c, "libre", ex + 9, ry, J10, BL); } for (var d = ex + 54; d < ex + ew - 34; d += 4) B(c, d, ry - 4, 1, 1, N); if (es) for (d = 0; d < 5; d++) B(c, ex + ew - 28 + d * 5, ry - 9, 4, 8, N); else B(c, ex + ew - 28, ry - 9, 4, 8, N); });
            if (bor > 0 && bor < 1) { var gxx = ex + 6 + bor * 40, gyy = ey + 28 + (v ? 13 : 16) - 14 + Math.round(Math.sin(t * 40) * 2); caja(c, gxx, gyy, 16, 11, 90); B(c, gxx + 1, gyy + 1, 6, 9, BL); }
          }
          var tapados = 0, orden = [8, 3, 14, 21, 0, 17, 10, 5, 19, 12, 7, 23, 2];
          for (i = 0; i < 24; i++) {
            var a = i % 6, b = Math.floor(i / 6), X = Math.round(bx + (tw - 144) / 2 * (1 - sep) + a * (bg + gap * sep)), Y = Math.round(byb + b * (bh + gap * sep)); B(c, X - 1, Y - 1, bg + 2, bh + 2, N); bloque(i, X, Y);
            var or = orden.indexOf(i), ll = or < 0 || d3 < 0 ? -1 : (d3 - 0.35 - or * 0.2) / 0.28; if (ll > 0) { var yy = Math.round(Y - (1 - T.sal(ll)) * 60); if (ll >= 1) tapados++; c.save(); if (ll < 1) { c.beginPath(); c.rect(0, cy, W, H); c.clip(); B(c, X + 2, yy + 3, bg, bh, N); } B(c, X - 1, yy - 1, bg + 2, bh + 2, N); otro(c, X, yy, bg, bh, or); c.restore(); }
            else if (d3 > 3 && Math.floor(t * 5) % 2) { B(c, X, Y, bg, 2, BL); B(c, X, Y + bh - 2, bg, 2, BL); B(c, X, Y, 2, bh, BL); B(c, X + bg - 2, Y, 2, bh, BL); }
          }
          var rot = u ? (lib ? "LIBRE" : "playa") : null;
          if (rot || (!u && lib && d3 < 0.3)) { var s1 = rot || "LIBRE", w1 = ancho(s1, J15) + 16, x1 = u ? wx + 6 : bx + tw / 2 - w1 / 2, y1 = u ? cy + 3 : byb + thh / 2 - 12, p = Math.min(1, (d2 - 1.9) / 0.15); if (u) { escribir(c, d3 < 0.3 ? s1 : "Quedan " + (24 - tapados) + " de 24", x1 + 4, y1 + 16, J15, N); } else { if (p < 1) y1 -= 10; caja(c, x1, y1, w1, 24, BL, true); B(c, x1 + 2, y1 + 2, w1 - 4, 20, N); B(c, x1 + 3, y1 + 3, w1 - 6, 18, BL); escribir(c, s1, x1 + 8, y1 + 19, J15, N); } }
          if (!u && d3 > 0.3) { var s3 = "Quedan " + (24 - tapados) + " de 24"; if (v) { B(c, ex + 1, ey + 44, ew - 3, 13, BL); escribir(c, s3, ex + 8, ey + 55, J10, N); } else if (ex + ancho(s3, J15) + 10 > gx) escribir(c, s3, ex + ew - 6 - ancho(s3, J10), ey + 13, J10, BL); else { escribir(c, s3, ex + 2, ey + 92, J15, N); } }
        }
        /* globo */
        var hab = Math.floor((e.lt - 0.1) * 30); caja(c, gx, gy, gw, gh, BL, true); B(c, gx, gy, 2, 2, 128); if (v) { for (j = 0; j < 12; j++) { B(c, tx - 4 - j * 0.2, gy + gh - 1 + j, Math.max(1, 12 - j), 1, N); if (j < 11) B(c, tx - 3 - j * 0.2, gy + gh - 1 + j, Math.max(0, 10 - j), 1, BL); } } else { for (j = 0; j < 9; j++) { B(c, gx + gw - 1 + j, H - 30 + j, 1, 11 - j, N); B(c, gx + gw - 1 + j, H - 29 + j, 1, 9 - j, BL); } }
        var qd = hab; g.l.forEach(function (s, i) { if (qd > 0) escribir(c, s, gx + 10, gy + 4 + (i + 1) * gl - 1, g.f, N, qd); qd -= s.length; });
        if (qd < 0 && Math.floor(t * 9) % 2) { B(c, tx - 4, ty - 21, 8, 5, N); B(c, tx - 2, ty - 18, 4, 1, BL); }
      }
      /* todo a un bit */
      var im = c.getImageData(0, 0, W, H), D = new Uint32Array(im.data.buffer), tin = T.rgb(T.firme(e.ac("#000000"))), NEG = (255 << 24 | Math.round(tin[2]) << 16 | Math.round(tin[1]) << 8 | Math.round(tin[0])) >>> 0; for (var y = 0, p2 = 0; y < H; y++) { var fb = (y & 7) * 8; for (var x = 0; x < W; x++, p2++) D[p2] = (D[p2] & 255) > UMB[fb + (x & 7)] ? 0xffffffff : NEG; }
      c.putImageData(im, 0, 0); ampliar(cc, n, 0, 0, e.W, e.H);
    }
  });
})();
