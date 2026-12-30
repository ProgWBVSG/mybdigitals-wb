/* Carta de tarot · ¿Quién mueve la marea? */
(function () {
  var T = MybMotor.T, FN = "Almendra SC", FT = "Cinzel Decorative", TINTA = "#2b1d3f", CREMA = "#f1dfb4", AZUL = "#5f7fa8", HONDO = "#2f4a78", LADRILLO = "#a4503c", PI = Math.PI, CW = 360, CH = 620;

  function oros(e) { var m = T.aHex(e.ac("#d9a441")); return { m: m, l: T.mezcla(m, "#fff4cf", 0.68), s: T.mezcla(m, "#3a1f08", 0.55) }; }
  function dorado(c, O, x0, y0, x1, y1, f) { var g = c.createLinearGradient(x0, y0, x1, y1); [[O.s, 0], [O.m, 0.14], [O.l, 0.27], [O.m, 0.4], [O.s, 0.54], [O.m, 0.68], [O.l, 0.8], [O.m, 0.9], [O.s, 1]].forEach(function (q) { g.addColorStop(q[1], q[0]); }); return g; }
  function rayado(c, f, x0, y0, x1, y1, paso, ang, color, g) { c.save(); c.beginPath(); f(c); c.clip(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(ang); var r = Math.hypot(x1 - x0, y1 - y0) / 2; c.beginPath(); for (var y = -r; y < r; y += paso) { c.moveTo(-r, y); c.lineTo(r, y); } c.strokeStyle = color; c.lineWidth = g || 1.4; c.stroke(); c.restore(); }
  function astro(c, x, y, r, n, color) { T.F(c, function (k) { for (var i = 0; i < n * 2; i++) { var a = i * PI / n - PI / 2, q = i % 2 ? r * 0.36 : r; if (i) k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); else k.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); }, color); }

  /* terciopelo con pliegues, bordado y luz de vela */
  function mantel(e) {
    e.capa("mantel", function (k) {
      k.fillStyle = "#1d1130"; k.fillRect(0, 0, e.W, e.H);
      var n = T.hacer("tarot-tela", 320, 320, function (x, w, h) { var d = x.createImageData(w, h); for (var i = 0, p = 0; i < w * h; i++, p += 4) { var X = i % w, Y = i / w | 0, v = T.fbm(X * 0.014 + 3, Y * 0.02 + T.ruido(X * 0.02, 4) * 2, 4), q = Math.pow(0.5 + 0.5 * Math.sin(v * 17 + X * 0.03), 3); d.data[p] = 38 + q * 40; d.data[p + 1] = 20 + q * 17; d.data[p + 2] = 58 + q * 46; d.data[p + 3] = 255; } x.putImageData(d, 0, 0); });
      k.imageSmoothingQuality = "high"; k.drawImage(n, 0, 0, e.W, e.H);
      for (var i = 0; i < 4200; i++) { k.fillStyle = i % 2 ? "rgba(255,220,255,.05)" : "rgba(10,0,20,.16)"; k.fillRect(T.azar(i * 2) * e.W, T.azar(i * 2 + 1) * e.H, 1.5, 5); }
      for (i = 0; i < 60; i++) { var x = T.azar(i + 11) * e.W, y = T.azar(i + 31) * e.H; astro(k, x, y, 5 + T.azar(i) * 9, i % 3 ? 4 : 6, "rgba(217,164,65," + (0.18 + T.azar(i + 2) * 0.3) + ")"); }
      var R = Math.hypot(e.W, e.H) / 2; k.fillStyle = T.rad(k, e.W / 2, e.H * 0.42, 0, R, ["rgba(255,190,110,.20)", "rgba(60,20,70,0)", "rgba(8,2,16,.78)"]); k.fillRect(0, 0, e.W, e.H);
    });
  }
  /* cartón gastado: igual para todas, se calcula una vez */
  function carton(O, dorso, nombre) {
    return T.hacer("tarot-" + (dorso ? "dorso" : nombre) + O.m, CW * 2, CH * 2, function (k) {
      k.scale(2, 2); var i, borde = T.R(0, 0, CW, CH, 20); k.save(); k.beginPath(); borde(k); k.clip(); k.fillStyle = dorso ? "#241a4a" : CREMA; k.fillRect(0, 0, CW, CH);
      if (dorso) {
        k.fillStyle = CREMA; k.fillRect(0, 0, CW, CH); T.F(k, T.R(13, 13, CW - 26, CH - 26, 12), "#2a2058"); for (i = -14; i < 28; i++) { T.L(k, [i * 26, 0, i * 26 + CH, CH], "rgba(217,164,65,.20)", 1.4); T.L(k, [i * 26 + CH * 0.42, 0, i * 26 - CH * 0.58, CH], "rgba(217,164,65,.20)", 1.4); }
        T.F(k, T.C(CW / 2, CH / 2, 128), "#1c1440"); for (i = 0; i < 32; i++) { var a = i / 32 * T.TAU, r = i % 2 ? 118 : 150; T.F(k, T.P([CW / 2 + Math.cos(a - 0.05) * 74, CH / 2 + Math.sin(a - 0.05) * 74, CW / 2 + Math.cos(a) * r, CH / 2 + Math.sin(a) * r, CW / 2 + Math.cos(a + 0.05) * 74, CH / 2 + Math.sin(a + 0.05) * 74]), dorado(k, O, 40, 160, 320, 460)); }
        T.S(k, T.C(CW / 2, CH / 2, 70), dorado(k, O, 100, 240, 260, 380), 5); T.F(k, function (q) { q.arc(CW / 2, CH / 2, 50, -PI * 0.42, PI * 0.42, true); q.arc(CW / 2 + 20, CH / 2, 38, PI * 0.5, -PI * 0.5); q.closePath(); }, dorado(k, O, 120, 260, 230, 370)); [[62, 74], [298, 74], [62, 546], [298, 546], [180, 104], [180, 516]].forEach(function (q) { astro(k, q[0], q[1], 24, 8, dorado(k, O, q[0] - 24, q[1] - 24, q[0] + 24, q[1] + 24)); });
        T.S(k, T.R(25, 25, CW - 50, CH - 50, 8), dorado(k, O, 0, 0, CW, CH), 4); T.S(k, T.R(33, 33, CW - 66, CH - 66, 5), dorado(k, O, CW, 0, 0, CH), 1.6);
      } else {
        var g = dorado(k, O, 0, 0, CW, CH); T.S(k, T.R(14, 14, CW - 28, CH - 28, 9), g, 8); T.S(k, T.R(14, 14, CW - 28, CH - 28, 9), "rgba(43,29,63,.7)", 1); T.S(k, T.R(24, 24, CW - 48, CH - 48, 5), TINTA, 1.8);
        /* cartela del nombre y remate de arriba */
        T.F(k, T.R(30, 548, 300, 42, 3), T.mezcla(CREMA, "#fff8df", 0.6)); T.S(k, T.R(30, 548, 300, 42, 3), g, 4); T.texto(k, nombre, CW / 2, 570, 31, FN, TINTA, 400); T.F(k, T.R(30, 30, 300, 28, 3), "#33245a"); T.S(k, T.R(30, 30, 300, 28, 3), g, 3); for (i = 0; i < 9; i++) astro(k, 52 + i * 32, 44, i === 4 ? 12 : 6, i === 4 ? 8 : 4, O.l);
        [[14, 14, 1, 1], [346, 14, -1, 1], [14, 606, 1, -1], [346, 606, -1, -1]].forEach(function (q) { k.save(); k.translate(q[0], q[1]); k.scale(q[2], q[3]); T.F(k, function (z) { z.moveTo(-3, -3); z.lineTo(34, -3); z.quadraticCurveTo(24, 12, 12, 12); z.quadraticCurveTo(12, 24, -3, 34); z.closePath(); }, dorado(k, O, 0, 0, 30, 30)); T.S(k, T.C(12, 12, 6), TINTA, 1.6); k.restore(); });
      }
      /* uso: manchas, rayas, puntas blancas */
      for (i = 0; i < 900; i++) { k.fillStyle = i % 3 ? "rgba(90,50,20,.09)" : "rgba(255,248,220,.13)"; k.fillRect(T.azar(i * 2) * CW, T.azar(i * 2 + 1) * CH, 1 + T.azar(i) * 2.4, 1 + T.azar(i + 4) * 2.4); }
      for (i = 0; i < 16; i++) { var x = T.azar(i + 3) * CW, y = T.azar(i + 8) * CH; T.L(k, [x, y, x + 20 + T.azar(i) * 60, y + (T.azar(i + 1) - 0.5) * 50], "rgba(255,250,230,.16)", 0.9); }
      k.fillStyle = T.rad(k, CW / 2, CH / 2, 230, 370, ["rgba(110,60,16,0)", "rgba(100,52,14,.40)"]); k.fillRect(0, 0, CW, CH); for (i = 0; i < 70; i++) { var l = i % 4, u = T.azar(i + 50); T.F(k, T.C(l < 2 ? (l ? CW : 0) : u * CW, l < 2 ? u * CH : l === 2 ? 0 : CH, 1.5 + T.azar(i) * 3.5), "rgba(250,240,214,.8)"); } k.restore();
    });
  }
  /* cielo grabado con rayos */
  function cielo(k, x, y, col, col2) { k.fillStyle = T.lin(k, 0, 60, 0, 545, [col, col2]); k.fillRect(26, 62, 308, 482); for (var i = 0; i < 48; i++) { var a = i / 48 * T.TAU; T.L(k, [x + Math.cos(a) * 60, y + Math.sin(a) * 60, x + Math.cos(a) * 560, y + Math.sin(a) * 560], i % 2 ? "rgba(241,223,180,.32)" : "rgba(43,29,63,.35)", i % 2 ? 3 : 1.4); } }
  function luna(k, x, y, r, O, t, cara) {
    /* halo de aros y puntos: es luna llena, no sol */
    T.F(k, T.C(x, y, r * 1.62), T.rad(k, x, y, r * 0.9, r * 1.62, ["rgba(226,236,250,.55)", "rgba(180,200,235,.12)", "rgba(180,200,235,0)"])); for (var i = 0; i < 3; i++) { k.save(); k.setLineDash(i === 1 ? [1, r * 0.16] : [r * 0.5, r * 0.09]); k.lineDashOffset = t * r * 0.08 * (i % 2 ? 1 : -1); T.S(k, T.C(x, y, r * (1.16 + i * 0.14)), i === 1 ? O.l : "rgba(236,242,250,.8)", r * (i === 1 ? 0.055 : 0.025)); k.restore(); }
    var f = T.C(x, y, r); T.F(k, f, T.rad(k, x - r * 0.35, y - r * 0.35, 0, r * 1.6, ["#fdfcf4", "#dfe5e6", "#93a5bd"])); [[-0.62, -0.3, 0.13], [-0.5, 0.52, 0.1], [0.12, -0.74, 0.12], [0.64, 0.42, 0.13], [0.2, 0.78, 0.09], [-0.78, 0.16, 0.07], [0.72, -0.36, 0.09]].forEach(function (q) { T.F(k, T.C(x + q[0] * r, y + q[1] * r, q[2] * r), "rgba(110,130,160,.42)"); k.beginPath(); k.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 2.4, 5.2); k.strokeStyle = "rgba(43,29,63,.6)"; k.lineWidth = r * 0.02; k.stroke(); }); rayado(k, function (z) { z.arc(x, y, r, -PI / 2, PI / 2); z.bezierCurveTo(x + r * 0.2, y + r * 0.6, x + r * 0.2, y - r * 0.6, x, y - r); }, x - r, y - r, x + r, y + r, r * 0.075, PI * 0.25, "rgba(43,29,63,.5)", r * 0.018); T.S(k, f, TINTA, Math.max(1.8, r * 0.035));
    if (!cara) return; var u = r / 100; k.save(); k.translate(x, y); k.scale(u, u); k.strokeStyle = TINTA; k.lineWidth = 4;
    var gui = Math.sin(t * 1.3 + 2) > 0.97 ? 0.15 : 1; [-34, 34].forEach(function (d) { T.F(k, T.E(d, -14, 17, 10 * gui), "#fffbea"); T.S(k, T.E(d, -14, 17, 10 * gui), TINTA, 3.4); T.F(k, T.C(d + 2, -11, 6.5 * gui), TINTA); T.L(k, [d - 21, -36, d, -48, d + 21, -36], TINTA, 4.5); T.L(k, [d - 16, 2, d, 8, d + 16, 2], "rgba(43,29,63,.6)", 2.4); });
    k.beginPath(); k.moveTo(-6, -30); k.quadraticCurveTo(-9, 6, -15, 16); k.quadraticCurveTo(0, 27, 14, 16); k.stroke(); T.F(k, function (z) { z.moveTo(-24, 42); z.quadraticCurveTo(-9, 34, 0, 39); z.quadraticCurveTo(9, 34, 24, 42); z.quadraticCurveTo(0, 60, -24, 42); }, LADRILLO); T.L(k, [-26, 42, 0, 47, 26, 42], TINTA, 3); [-58, 58].forEach(function (d) { T.F(k, T.C(d, 24, 13), "rgba(164,80,60,.35)"); }); k.restore();
  }
  function aguas(k, f, x0, y0, x1, y1, t, techo) { /* agua grabada: escamas de onda que siguen la superficie */
    T.F(k, f, T.lin(k, 0, y0, 0, y1, ["#86a5bd", AZUL, HONDO])); k.save(); k.beginPath(); f(k); k.clip(); for (var i = 0; i < 16; i++) { k.beginPath(); for (var x = x0; x <= x1; x += 6) { var b = techo(x) + 9 + i * 15 + Math.sin(x * 0.085 + i * 1.9 + t * 1.6) * 3.4; if (x === x0) k.moveTo(x, b); else k.lineTo(x, b); } k.strokeStyle = i % 2 ? "rgba(241,223,180,.72)" : "rgba(43,29,63,.62)"; k.lineWidth = i % 2 ? 2.6 : 1.8; k.stroke(); } k.restore();
  }
  function tierra(k, x, y, r, giro) {
    var f = T.C(x, y, r); T.F(k, f, T.rad(k, x - r * 0.35, y - r * 0.35, 0, r * 1.5, ["#9ab8ad", "#6d9387", "#3e5f5c"])); k.save(); k.beginPath(); f(k); k.clip(); k.translate(x, y); k.rotate(giro);
    [[[-0.7, -0.5], [-0.2, -0.75], [0.05, -0.45], [-0.15, -0.1], [-0.05, 0.3], [-0.3, 0.72], [-0.5, 0.2], [-0.62, -0.1]], [[0.3, -0.55], [0.75, -0.4], [0.8, 0.1], [0.55, 0.15], [0.5, 0.55], [0.3, 0.2]], [[-0.95, 0.35], [-0.7, 0.5], [-0.75, 0.75], [-1, 0.6]]].forEach(function (p) { var q = []; p.forEach(function (v) { q.push(v[0] * r, v[1] * r); }); T.F(k, T.P(q), "#d9b876"); T.S(k, T.P(q), TINTA, r * 0.03); }); k.restore(); rayado(k, function (z) { z.arc(x, y, r, -PI * 0.3, PI * 0.75); z.bezierCurveTo(x + r * 0.1, y + r * 0.6, x + r * 0.7, y, x + r * 0.58, y - r * 0.8); }, x - r, y - r, x + r, y + r, r * 0.08, PI * 0.25, "rgba(43,29,63,.55)", r * 0.02); T.S(k, f, TINTA, Math.max(2, r * 0.045));
  }
  var ovalo = function (x, y, a, b, g) { return T.E(x, y, a, b, g || 0); };

  /* ── escenas de cada carta (espacio 360 × 620) ── */
  function LUNA(k, O, t, s) {
    cielo(k, 180, 170, "#3a2a66", "#8a6f8e"); luna(k, 180, 168, 70, O, t, true);
    var m = T.suave((s - 0.7) / 1.5), al = 118 * m * (1 + 0.05 * Math.sin(t * 2)), techo = function (x) { return 452 - al * Math.exp(-Math.pow((x - 180) / 74, 2)) + Math.sin(x * 0.07 + t * 2) * 3; };
    /* hilos de oro que tiran del agua */
    for (var i = 0; i < 7; i++) { var dx = (i - 3) * 26, y1 = techo(180 + dx) - 4, a = T.suave((s - 0.35 - i * 0.05) / 0.5); if (a <= 0) continue; k.save(); k.globalAlpha = a; k.setLineDash([9, 7]); k.lineDashOffset = t * 34; T.L(k, [180 + dx * 0.66, 250 + Math.abs(i - 3) * -3, 180 + dx, y1], O.l, 3.6); k.restore(); }
    var f = function (z) { z.moveTo(26, 545); for (var x = 26; x <= 334; x += 5) z.lineTo(x, techo(x)); z.lineTo(334, 545); z.closePath(); }; aguas(k, f, 26, 330, 334, 545, t, techo); k.beginPath(); for (var x = 26; x <= 334; x += 5) { if (x === 26) k.moveTo(x, techo(x)); else k.lineTo(x, techo(x)); } k.strokeStyle = "#fff6da"; k.lineWidth = 6; k.stroke(); k.strokeStyle = TINTA; k.lineWidth = 2; k.stroke();
    /* velero que sube con el bulto */
    var bx = 180, by = techo(180) - 2; k.save(); k.translate(bx, by); k.rotate(Math.sin(t * 1.7) * 0.06); T.F(k, function (z) { z.moveTo(-30, -9); z.lineTo(32, -9); z.quadraticCurveTo(22, 11, 0, 11); z.quadraticCurveTo(-22, 11, -30, -9); }, LADRILLO); T.S(k, function (z) { z.moveTo(-30, -9); z.lineTo(32, -9); z.quadraticCurveTo(22, 11, 0, 11); z.quadraticCurveTo(-22, 11, -30, -9); }, TINTA, 2.4); T.L(k, [2, -9, 2, -56], TINTA, 3); T.F(k, function (z) { z.moveTo(5, -54); z.quadraticCurveTo(34, -34, 28, -14); z.lineTo(5, -14); z.closePath(); }, "#fff6da"); T.S(k, function (z) { z.moveTo(5, -54); z.quadraticCurveTo(34, -34, 28, -14); z.lineTo(5, -14); z.closePath(); }, TINTA, 2); T.F(k, T.P([-1, -48, -1, -14, -22, -14]), CREMA); T.S(k, T.P([-1, -48, -1, -14, -22, -14]), TINTA, 2); k.restore();
    [[62, 100], [300, 110], [52, 260], [308, 250], [84, 330], [280, 326]].forEach(function (q, i) { astro(k, q[0], q[1], 9 + 3 * Math.sin(t * 2.4 + i), 4, O.l); });
  }
  function TIERRA(k, O, t, s) {
    cielo(k, 180, 330, "#2c3a66", "#6b5a86"); luna(k, 180, 116, 32, O, t, true); var x = 180, y = 335, m = T.suave((s - 0.5) / 1.0), m2 = T.suave((s - 1.1) / 1.0), v = Math.sin(t * 2.2) * 3;
    var arriba = 82 + 52 * m + v, abajo = 82 + 46 * m2 - v, an = 84 - 8 * m, f = function (z) { z.moveTo(x - an, y); z.bezierCurveTo(x - an, y - arriba * 0.72, x - an * 0.5, y - arriba, x, y - arriba); z.bezierCurveTo(x + an * 0.5, y - arriba, x + an, y - arriba * 0.72, x + an, y); z.bezierCurveTo(x + an, y + abajo * 0.72, x + an * 0.5, y + abajo, x, y + abajo); z.bezierCurveTo(x - an * 0.5, y + abajo, x - an, y + abajo * 0.72, x - an, y); z.closePath(); };
    T.F(k, f, T.lin(k, 0, y - 130, 0, y + 130, ["#9dbdd2", AZUL, "#9dbdd2"])); k.save(); k.beginPath(); f(k); k.clip(); for (var i = 0; i < 7; i++) T.S(k, T.E(x, y, 66 + i * 9, 68 + i * 13), i % 2 ? "rgba(241,223,180,.8)" : "rgba(43,29,63,.55)", 2); k.restore(); T.S(k, f, "#fff6da", 6); T.S(k, f, TINTA, 2.4); tierra(k, x, y, 60, 0.2);
    for (i = 0; i < 5; i++) { var dx = (i - 2) * 16; k.save(); k.globalAlpha = m; k.setLineDash([8, 6]); k.lineDashOffset = t * 30; T.L(k, [x + dx * 0.6, 158, x + dx, y - arriba - 5 + Math.abs(i - 2) * 5], O.l, 3.2); k.restore(); }
    var fl = function (yy, d, a) { if (a <= 0) return; k.save(); k.globalAlpha = a; k.translate(x, yy + d * 7 * Math.sin(t * 4)); T.F(k, T.P([-17, 0, 17, 0, 0, d * 25]), O.l); T.S(k, T.P([-17, 0, 17, 0, 0, d * 25]), TINTA, 2.2); k.restore(); }; fl(y + 140, 1, m2);
    /* corona de estrellas del borde */
    [[60, 210], [300, 210], [52, 470], [308, 470], [90, 516], [270, 516]].forEach(function (q, i) { astro(k, q[0], q[1], 9 + 3 * Math.sin(t * 2 + i * 1.4), i % 2 ? 4 : 6, O.l); });
  }
  function FARO(k, O, t, s) {
    var giro = T.clamp((s - 0.5) / 3.4) * T.TAU, nivel = 0.5 + 0.5 * Math.cos(giro * 2); cielo(k, 236, 290, "#3b2f6a", "#c98d6a");
    /* arriba: la Tierra gira adentro de su agua ovalada; el farito pasa por los dos bultos */
    luna(k, 296, 128, 21, O, t, false); var x = 128, y = 146; T.F(k, T.E(x, y, 76, 50, -0.1), T.lin(k, x - 76, 0, x + 76, 0, ["#9dbdd2", AZUL, "#9dbdd2"])); T.S(k, T.E(x, y, 66, 45, -0.1), "rgba(241,223,180,.7)", 2); T.S(k, T.E(x, y, 76, 50, -0.1), TINTA, 2.6); tierra(k, x, y, 38, giro - 0.1); var a = giro - 0.1; k.save(); k.translate(x + Math.cos(a) * 38, y + Math.sin(a) * 38); k.rotate(a + PI / 2); T.F(k, T.P([-6, 2, 6, 2, 4, -24, -4, -24]), LADRILLO); T.S(k, T.P([-6, 2, 6, 2, 4, -24, -4, -24]), TINTA, 2); T.F(k, T.C(0, -27, 5), O.l); k.restore();
    /* faro sobre la roca */
    var yl = T.lerp(516, 410, nivel), fx = 236, luzA = Math.sin(t * 1.6) * 0.35; k.save(); k.globalAlpha = 0.55; T.F(k, T.P([fx, 282, fx - 300, 282 - 60 + luzA * 160, fx - 300, 282 + 20 + luzA * 160]), "#ffe9a8"); T.F(k, T.P([fx, 282, fx + 200, 262 - luzA * 100, fx + 200, 312 - luzA * 100]), "#ffe9a8"); k.restore();
    var roca = function (z) { z.moveTo(120, 548); z.lineTo(146, 486); z.lineTo(172, 452); z.lineTo(196, 440); z.lineTo(272, 438); z.lineTo(300, 466); z.lineTo(318, 500); z.lineTo(336, 548); z.closePath(); }; T.F(k, roca, T.lin(k, 120, 0, 336, 0, ["#8d7a78", "#4a3b52"])); rayado(k, roca, 120, 438, 336, 548, 8, 1.05, "rgba(43,29,63,.6)", 1.8); T.S(k, roca, TINTA, 3);
    var torre = function (z) { z.moveTo(fx - 30, 440); z.lineTo(fx - 18, 304); z.lineTo(fx + 18, 304); z.lineTo(fx + 30, 440); z.closePath(); }; T.F(k, torre, "#fff6da"); k.save(); k.beginPath(); torre(k); k.clip(); k.fillStyle = LADRILLO; [318, 368, 418].forEach(function (q) { k.fillRect(180, q, 120, 24); }); k.restore(); rayado(k, function (z) { z.rect(fx + 3, 300, 40, 145); }, fx - 20, 300, fx + 40, 445, 6, 0, "rgba(43,29,63,.28)", 1.5); T.S(k, torre, TINTA, 3); T.F(k, T.R(fx - 26, 296, 52, 9), TINTA); T.F(k, T.R(fx - 14, 268, 28, 28), "#ffe07a"); T.S(k, T.R(fx - 14, 268, 28, 28), TINTA, 3); T.F(k, function (z) { z.moveTo(fx - 20, 269); z.quadraticCurveTo(fx, 238, fx + 20, 269); z.closePath(); }, LADRILLO); T.S(k, function (z) { z.moveTo(fx - 20, 269); z.quadraticCurveTo(fx, 238, fx + 20, 269); z.closePath(); }, TINTA, 2.6); T.F(k, T.R(fx - 7, 412, 14, 27, 7), TINTA);
    /* vara de medir */
    T.F(k, T.R(64, 384, 15, 160), "#fff6da"); for (var i = 0; i < 6; i++) if (i % 2) T.F(k, T.R(64, 384 + i * 27, 15, 27), LADRILLO); T.S(k, T.R(64, 384, 15, 160), TINTA, 2.4);
    var techo = function (q) { return yl + Math.sin(q * 0.06 + t * 2.2) * 4; }, f = function (z) { z.moveTo(26, 546); for (var q = 26; q <= 334; q += 6) z.lineTo(q, techo(q)); z.lineTo(334, 546); z.closePath(); }; k.save(); k.globalAlpha = 0.93; aguas(k, f, 26, 400, 334, 546, t, techo); k.restore(); k.beginPath(); for (var q = 26; q <= 334; q += 6) { if (q === 26) k.moveTo(q, techo(q)); else k.lineTo(q, techo(q)); } k.strokeStyle = "#fff6da"; k.lineWidth = 5; k.stroke(); k.strokeStyle = TINTA; k.lineWidth = 1.8; k.stroke();
    /* flecha y dos marcas de pleamar */
    var sub = Math.sin(giro * 2) < 0 ? -1 : 1; if (s > 0.6 && s < 3.8) { k.save(); k.translate(108, yl - 20); T.F(k, T.P([-13, 0, 13, 0, 0, sub * 21]), O.l); T.S(k, T.P([-13, 0, 13, 0, 0, sub * 21]), TINTA, 2.2); k.restore(); }
    [PI, T.TAU * 0.995].forEach(function (g, i) { var on = giro >= g; k.save(); k.translate(62 + i * 34, 238); astro(k, 0, 0, on ? 17 : 11, 8, on ? O.l : "rgba(241,223,180,.35)"); T.S(k, T.C(0, 0, 4), TINTA, 1.6); k.restore(); });
  }
  var CARTAS = [["LA LUNA", LUNA], ["LA TIERRA", TIERRA], ["EL FARO", FARO]];

  MybMotor.registrar("tarot", {
    fuentes: [FN, FT],
    dibujar: function (c, e) {
      mantel(e);
      var V = e.vertical, Q = e.cuadrado, t = e.t, O = oros(e), W = e.W, chico = V || Q;
      /* llama de vela que respira */
      var ll = 0.5 + 0.5 * T.ruido(t * 3.2); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = T.rad(c, W * 0.5, e.H * 0.1, 0, e.W * 0.6, ["rgba(255,160,80," + 0.15 * ll + ")", "rgba(255,120,60,0)"]); c.fillRect(0, 0, W, e.H); c.restore();
      var escA = V ? 1.28 : Q ? 0.9 : 0.925, cy = V ? 700 : Q ? 408 : 414;
      function lugar(i, paso) { /* [x, y, giro, escala] */
        if (paso === 0) { var yb = V ? 940 : Q ? 660 : 700, q = i - 1; return [W / 2 + q * (V ? 215 : Q ? 215 : 330), yb + Math.abs(q) * 40, q * 0.13, V ? 1.12 : Q ? 0.86 : 0.98]; }
        var a = i === paso - 1; if (!chico) return [800 + (i - 1) * 440, cy + (a ? 0 : 14), a ? 0 : (i - (paso - 1)) * 0.035, a ? escA : 0.78];
        if (a) return [W / 2, cy, 0, escA]; var l = i < paso - 1 ? -1 : 1, lejos = Math.abs(i - paso + 1); if (paso === 3 && i === 0) l = -1; if (paso === 3 && i === 1) l = 1; if (paso === 1 && i === 2) l = -1; return [W / 2 + l * (V ? 250 : 272), cy + (V ? -40 : -14), l * 0.12, escA * 0.8];
      }
      var orden = [0, 1, 2].sort(function (a, b) { return (a === e.i - 1 ? 1 : 0) - (b === e.i - 1 ? 1 : 0); });
      orden.forEach(function (i) {
        var km = e.i === 0 ? 1 : T.suave((e.lt - 0.02) / 0.7), a = lugar(i, Math.max(0, e.i - 1)), b = lugar(i, e.i), p = a.map(function (v, j) { return T.lerp(v, b[j], km); }), ent = e.i === 0 ? T.sal((e.lt - 0.1 - i * 0.14) / 0.6) : 1;
        p[1] += (1 - ent) * 600; p[2] += (1 - ent) * 0.5; p[1] += Math.sin(t * 1.3 + i * 2) * 3;
        var desde = e.desde(i + 1), vuelta = desde > 0 ? T.suave((desde - 0.12) / 0.62) : 0, ang = vuelta * PI, cara = vuelta > 0.5, activo = i === e.i - 1, alza = Math.sin(vuelta * PI) * 60;
        var px = Math.max(0.6, Math.min(2, p[3] * e.px * 1.0)), quieta = cara && !activo, tq = quieta ? e.pasos[i + 1].ini + e.pasos[i + 1].dur : t, dq = quieta ? e.pasos[i + 1].dur : desde, pq = quieta ? Math.round(p[3] * 10) / 10 + 0.1 : 0, n;
        function pintar(k) { k.scale(px, px); k.lineCap = "round"; k.lineJoin = "round";
        if (cara) { k.drawImage(carton(O, false, CARTAS[i][0]), 0, 0, CW, CH); k.save(); k.beginPath(); k.rect(30, 62, 300, 482); k.clip(); CARTAS[i][1](k, O, tq, dq); k.restore();
          T.S(k, T.R(30, 62, 300, 482), dorado(k, O, 30, 62, 330, 544), 4); k.save(); k.globalAlpha = 0.5; k.globalCompositeOperation = "multiply"; k.fillStyle = T.rad(k, CW / 2, CH / 2, 200, 360, ["#ffffff", "#c79a68"]); k.beginPath(); k.roundRect(0, 0, CW, CH, 20); k.fill(); k.restore(); }
        else k.drawImage(carton(O, true, ""), 0, 0, CW, CH); }
        if (quieta) { px = Math.max(1, e.px * escA); n = T.hacer("tarot-quieta" + i + O.m + e.px, CW * px, CH * px, pintar); } else { n = T.tela("tarot-carta" + i, CW * px, CH * px); pintar(n.getContext("2d")); }
        /* reflejo del dorado que cruza la carta */
        var gx = ((t * 0.28 + i * 0.33) % 1.5 - 0.25) * (CW + 300) - 100; function brillos(k, atop) { k.save(); if (atop) k.globalCompositeOperation = "source-atop"; else { k.beginPath(); k.roundRect(0, 0, CW, CH, 20); k.clip(); } k.fillStyle = T.lin(k, gx, 0, gx + 130, 60, ["rgba(255,244,210,0)", "rgba(255,244,210,.34)", "rgba(255,244,210,0)"]); k.fillRect(0, 0, CW, CH); if (!activo && e.i > 0) { k.fillStyle = "rgba(20,8,36,.34)"; k.fillRect(0, 0, CW, CH); } k.restore(); }
        c.save(); c.translate(p[0], p[1] - alza * 0.5); c.rotate(p[2]); c.scale(p[3] * (1 + alza / 900), p[3] * (1 + alza / 900)); var sx = Math.max(0.02, Math.abs(Math.cos(ang)));
        c.save(); c.scale(sx, 1); c.globalAlpha = 0.16; for (var j = 0; j < 5; j++) T.F(c, T.R(-CW / 2 - j * 5 + 6, -CH / 2 - j * 4 + 16 + alza * 0.6, CW + j * 10, CH + j * 9, 24), "#05000c"); c.restore();
        T.F(c, T.R(-CW / 2 * sx - 1, -CH / 2 + 4, CW * sx + 3, CH, 20 * sx), "#b9a071"); c.scale(sx, 1); c.drawImage(n, -CW / 2, -CH / 2, CW, CH); c.save(); c.translate(-CW / 2, -CH / 2); brillos(c); c.restore(); if (vuelta > 0 && vuelta < 1) { c.globalAlpha = Math.sin(ang) * 0.5; T.F(c, T.R(-CW / 2, -CH / 2, CW, CH, 20), vuelta < 0.5 ? "#000" : "#fff3cf"); } c.restore();
      });

      /* ── textos en oro repujado sobre el terciopelo ── */
      function repujado(txt, o, seg) { var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)); T.frase(c, txt, Object.assign({}, o, { letra: function (k, l, x, y, i, tam) { var q = seg === undefined ? 1 : T.suave((seg - i * 0.022) / 0.32); if (q <= 0) return; k.globalAlpha = q; k.fillStyle = "rgba(8,0,18,.85)"; k.fillText(l, x + tam * 0.03, y + tam * 0.05); k.strokeStyle = "rgba(8,0,18,.6)"; k.lineWidth = tam * 0.06; k.strokeText(l, x, y); k.fillStyle = T.lin(k, 0, y - tam * 0.42, 0, y + tam * 0.36, [O.l, T.mezcla(O.m, O.l, 0.35), O.m, T.mezcla(O.m, O.l, 0.55)]); k.fillText(l, x, y); if (q < 1) { k.globalAlpha = 1 - q; astro(k, x + tam * 0.2, y, tam * 0.4, 4, "#fff3cf"); } k.globalAlpha = 1; } })); return b; }
      function filete(x, y, l) { if (l < 20) return; [-1, 1].forEach(function (d) { T.F(c, T.P([x + d * 16, y - 2.5, x + d * l, y, x + d * 16, y + 2.5]), O.m); }); astro(c, x, y, 13, 4, O.l); }
      var o, b;
      if (e.i === 0) { o = { x: W / 2, y: V ? 365 : Q ? 178 : 196, w: V ? 760 : Q ? 780 : 1340, h: V ? 320 : Q ? 210 : 210, max: V ? 138 : Q ? 112 : 142, fuente: FN, peso: 400, inter: 1.06 }; b = repujado(e.titulo, o, e.lt - 0.1); filete(W / 2, b.y + b.h + 24, (V || Q ? 300 : 460) * T.suave(e.kl(0, 0.8, 0.5))); return; }
      o = V ? { x: W / 2, y: 196, w: 780, h: 100, max: 62 } : { x: W / 2, y: Q ? 64 : 66, w: W - 160, h: 66, max: Q ? 50 : 58 }; o.fuente = FN; o.peso = 400; o.inter = 1.04; repujado(e.titulo, o);
      o = { x: W / 2, y: V ? 1262 : Q ? 790 : 794, w: V ? 780 : Q ? 800 : 1400, h: V ? 200 : Q ? 140 : 116, max: V ? 100 : Q ? 80 : 92, fuente: FN, peso: 400, inter: 1.04 }; b = repujado(e.txt, o, e.lt - 0.15); if (!chico) filete(W / 2, b.y + b.h + 16, 420 * T.suave(e.kl(e.i, e.dur)));
    }
  });
})();
