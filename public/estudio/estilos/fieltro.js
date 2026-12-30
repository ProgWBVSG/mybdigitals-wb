/* Fieltro cosido a mano · ¿Cómo se cose un botón? */
(function () {
  var T = MybMotor.T, A = T.azar, PI = Math.PI, TAU = PI * 2, FT = "Chewy", FL = "Fredoka", TOS = "#5a3a26", CREMA = "#fff6e6", AZUL = "#5b8fa8", PIEL = "#c8965f";

  function lana(k, x, y, w, h, f) {
    var g = T.hacer("fieltro-lana", 420, 420, function (q) { q.lineCap = "round"; for (var i = 0; i < 5200; i++) { var a = A(i + 9) * TAU, X = A(i + 1) * 420, Y = A(i + 2) * 420, l = 7 + A(i + 5) * 15, b = a + (A(i + 6) - 0.5) * 2; q.strokeStyle = i % 2 ? "rgba(255,255,255," + (0.05 + A(i) * 0.15) + ")" : "rgba(50,20,5," + (0.04 + A(i) * 0.13) + ")"; q.lineWidth = 0.7 + A(i + 3) * 1.3; q.beginPath(); q.moveTo(X, Y); q.quadraticCurveTo(X + Math.cos(a) * l, Y + Math.sin(a) * l, X + Math.cos(b) * l * 1.5, Y + Math.sin(b) * l * 1.5); q.stroke(); } });
    k.save(); k.globalAlpha *= f || 1; k.fillStyle = k.createPattern(g, "repeat"); k.fillRect(x, y, w, h); k.restore();
  }
  /* retazo: sombra, canto grueso, pelusa y puntada de festón perpendicular al borde */
  function retazo(k, forma, color, caja, hilo, o) {
    o = o || {}; var g = o.g || 1, cam = function () { k.beginPath(); forma(k); }; k.save(); k.lineJoin = 'round'; k.shadowColor = "rgba(50,22,8,.5)"; k.shadowBlur = 20 * g; k.shadowOffsetY = 11 * g; k.shadowOffsetX = 4 * g; cam(); k.fillStyle = T.mezcla(color, "#3a1a0a", 0.35); k.fill(); k.restore();
    k.save(); k.translate(-1.5 * g, -4 * g); cam(); k.fillStyle = color; k.fill(); k.save(); k.clip(); k.fillStyle = T.lin(k, caja[0], caja[1], caja[0] + caja[2] * 0.4, caja[1] + caja[3], ["rgba(255,255,255,.2)", "rgba(255,255,255,0)", "rgba(60,20,0,.18)"]); k.fillRect.apply(k, caja); lana(k, caja[0], caja[1], caja[2], caja[3]); cam(); k.lineWidth = 9 * g; k.strokeStyle = "rgba(255,255,255,.18)"; k.stroke(); k.restore();
    k.setLineDash([1.5 * g, 4 * g]); k.lineDashOffset = 2; cam(); k.lineWidth = 7 * g; k.strokeStyle = T.alfa(T.mezcla(color, "#ffffff", 0.25), 0.4); k.stroke(); k.setLineDash([]);
    if (hilo) { k.save(); cam(); k.clip(); var pu = function (dx, col, an) { k.save(); k.translate(dx, dx); k.setLineDash([an, 24 * g]); cam(); k.lineWidth = 40 * g; k.strokeStyle = col; k.stroke(); k.restore(); }; pu(2.4 * g, "rgba(50,20,5,.35)", 5 * g); pu(0, hilo, 5 * g); k.setLineDash([]); k.restore(); cam(); k.lineWidth = 4.5 * g; k.strokeStyle = hilo; k.stroke(); }
    k.restore();
  }
  /* hebra retorcida de algodón */
  function hebra(c, cam, a, color) {
    c.save(); c.lineCap = c.lineJoin = "round"; c.save(); c.translate(a * 0.35, a * 0.6); c.beginPath(); cam(c); c.strokeStyle = "rgba(50,20,5,.32)"; c.lineWidth = a * 1.1; c.stroke(); c.restore();
    [[T.mezcla(color, "#2a0c04", 0.5), 1.15, null], [color, 0.92, null], [T.mezcla(color, "#ffffff", 0.45), 0.6, [a * 0.32, a * 0.62]], [T.mezcla(color, "#2a0c04", 0.35), 0.85, [a * 0.12, a * 0.82]]].forEach(function (s) { c.beginPath(); cam(c); c.lineCap = s[2] ? "butt" : "round"; c.setLineDash(s[2] || []); c.strokeStyle = s[0]; c.lineWidth = a * s[1]; c.stroke(); }); c.restore();
  }
  /* curva suave por varios puntos, hasta la fracción k */
  function por(p, k) { return function (c) { var n = 46, q = function (u) { var m = p.length - 1, i = Math.min(m - 1, Math.floor(u * m)), f = u * m - i, a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(m, i + 2)], h = function (j) { return 0.5 * (2 * b[j] + (d[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * f * f + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * f * f * f); }; return [h(0), h(1)]; }; k = k === undefined ? 1 : k; for (var i = 0; i <= n; i++) { var z = q(Math.min(0.9999, (i / n) * k)); c[i ? "lineTo" : "moveTo"](z[0], z[1]); } }; }
  /* aguja: la punta en (0,0) y el cuerpo hacia -x; corte = cuánto se ve desde el ojo o desde la punta */
  var LA = 400;
  function aguja(c, x, y, g, desde, hasta) {
    var n = T.hacer("fieltro-aguja", 460, 60, function (k) { k.translate(440, 30); var f = function (q) { q.moveTo(0, 0); q.quadraticCurveTo(-60, -7, -200, -8); q.lineTo(-360, -11); q.quadraticCurveTo(-404, -12, -404, 0); q.quadraticCurveTo(-404, 12, -360, 11); q.lineTo(-200, 8); q.quadraticCurveTo(-60, 7, 0, 0); q.closePath(); q.roundRect(-392, -5, 48, 10, 5); }; k.beginPath(); f(k); k.fillStyle = T.lin(k, 0, -12, 0, 12, ["#f4f6f8", "#ffffff", "#9aa3ad", "#56606b"]); k.fill("evenodd"); k.lineWidth = 1.6; k.strokeStyle = "rgba(50,55,65,.75)"; k.stroke(); k.fillStyle = "rgba(255,255,255,.9)"; k.fillRect(-330, -5, 250, 2.6); });
    desde = desde || 0; hasta = hasta === undefined ? LA + 6 : hasta; if (hasta <= desde) return; c.save(); c.translate(x, y); c.rotate(g); c.beginPath(); c.rect(-hasta, -40, hasta - desde + (desde ? 0 : 8), 80); c.clip(); c.shadowColor = "rgba(50,20,5,.45)"; c.shadowBlur = 8; c.shadowOffsetY = 9; c.shadowOffsetX = 5; c.drawImage(n, -440, -30); c.restore();
  }
  function ojo(x, y, g) { return [x - Math.cos(g) * 368, y - Math.sin(g) * 368]; }

  var AG = [[-44, -44], [44, 44], [44, -44], [-44, 44]];
  function boton(ac, r0) {
    return T.hacer("fieltro-boton" + ac, 420, 420, function (k) {
      k.translate(210, 210); var osc = T.mezcla(ac, "#3a0a08", 0.45), cla = T.mezcla(ac, "#ffffff", 0.45); T.F(k, T.C(0, 8, 170), osc); T.F(k, T.C(0, 0, 170), T.lin(k, -120, -140, 120, 150, [cla, ac, osc])); T.F(k, T.C(0, 0, 146), T.lin(k, -100, -120, 110, 130, [osc, ac, cla])); T.F(k, T.C(0, 2, 136), T.rad(k, -40, -50, 10, 190, [T.mezcla(ac, "#ffffff", 0.18), ac, T.mezcla(ac, "#3a0a08", 0.22)])); T.S(k, T.C(0, 0, 158), "rgba(255,255,255,.22)", 3); for (var i = 0; i < 40; i++) { var a = i / 40 * TAU; T.F(k, T.C(Math.cos(a) * 158, Math.sin(a) * 158, 3.4), "rgba(60,10,5,.32)"); }
      AG.forEach(function (p) { T.F(k, T.C(p[0], p[1] + 2, 23), cla); T.F(k, T.C(p[0], p[1], 21), T.lin(k, 0, p[1] - 20, 0, p[1] + 20, ["#1c0805", "#5a2418"])); }); k.beginPath(); k.arc(0, 0, 159, PI * 1.08, PI * 1.42); k.lineWidth = 13; k.lineCap = "round"; k.strokeStyle = "rgba(255,255,255,.75)"; k.stroke(); k.beginPath(); k.arc(0, 0, 159, PI * 1.48, PI * 1.52); k.stroke();
    });
  }
  function osito(ac) {
    return T.hacer("fieltro-oso" + ac, 1500, 1560, function (k) {
      k.translate(750, 800); /* el centro de la cabeza */ [-1, 1].forEach(function (l) { retazo(k, T.C(l * 440, -480, 210), PIEL, [l * 440 - 220, -700, 440, 440], TOS); retazo(k, T.C(l * 432, -462, 118), "#f0cfa6", [l * 432 - 130, -590, 260, 260], "#d9534a", { g: 0.8 }); });
      retazo(k, function (c) { c.ellipse(0, 0, 640, 590, 0, 0, TAU); }, PIEL, [-660, -610, 1320, 1220], TOS); [-1, 1].forEach(function (l) { retazo(k, T.C(l * 440, 190, 92), T.mezcla(ac, "#ffe0cc", 0.35), [l * 440 - 100, 90, 200, 200], CREMA, { g: 0.7 }); });
      retazo(k, function (c) { c.ellipse(0, 235, 285, 225, 0, 0, TAU); }, "#f7e6cb", [-300, 0, 600, 480], TOS); retazo(k, function (c) { c.moveTo(-92, 90); c.quadraticCurveTo(0, 50, 92, 90); c.quadraticCurveTo(112, 150, 0, 208); c.quadraticCurveTo(-112, 150, -92, 90); }, "#4a2c20", [-120, 50, 240, 170], "#8a5a44", { g: 0.6 });
      hebra(k, function (c) { c.moveTo(0, 212); c.lineTo(0, 268); }, 13, TOS); hebra(k, function (c) { c.moveTo(-120, 268); c.quadraticCurveTo(-74, 350, 0, 270); c.quadraticCurveTo(74, 350, 120, 268); }, 13, TOS);
      /* parche con corazón en la frente */ k.save(); k.translate(250, -385); k.rotate(0.22); retazo(k, T.R(-85, -80, 170, 160, 20), AZUL, [-90, -90, 180, 180], CREMA, { g: 0.7 }); k.restore();
    });
  }
  var BOT = "#6b4030", COLS = ["#5b8fa8", "#f3dcb4", "#cf6a56", "#e3b04b", "#7d9b6a", "#fff0d8", "#8c6f8e"];
  function cuadro(n) {
    var s = 380; return T.hacer("fieltro-cuadro" + n, s, s, function (k) {
      var col = COLS[n % 7], cl = n % 7 === 1 || n % 7 === 5, m = cl ? ["#cf6a56", "#5b8fa8"][n % 2] : CREMA, i, j; k.fillStyle = col; k.fillRect(0, 0, s, s); k.globalAlpha = 0.85; k.fillStyle = m;
      if (n % 4 === 0) for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) T.F(k, T.C(38 + i * 76, 38 + j * 76, 13), m); if (n % 4 === 1) for (i = 0; i < 8; i++) k.fillRect(i * 48 + 12, 0, 14, s); if (n % 4 === 2) { for (i = 0; i < 6; i++) { k.fillRect(0, i * 64 + 24, s, 8); k.fillRect(i * 64 + 24, 0, 8, s); } } if (n % 4 === 3) for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) { for (var u = 0; u < 5; u++) T.F(k, T.C(64 + i * 126 + Math.cos(u / 5 * TAU) * 15, 64 + j * 126 + Math.sin(u / 5 * TAU) * 15, 11), m); T.F(k, T.C(64 + i * 126, 64 + j * 126, 8), "#e3b04b"); }
      k.globalAlpha = 1; lana(k, 0, 0, s, s); k.lineWidth = 26; k.strokeStyle = "rgba(50,20,5,.16)"; k.strokeRect(0, 0, s, s); k.lineWidth = 7; k.strokeStyle = "rgba(50,20,5,.4)"; k.strokeRect(0, 0, s, s); k.setLineDash([20, 13]); k.lineWidth = 5; k.strokeStyle = "rgba(255,248,230,.95)"; k.strokeRect(19, 19, s - 38, s - 38);
    });
  }
  /* la manta entera, para cuando la cámara se aleja */
  function manta() { return T.hacer("fieltro-manta", 17 * 120, 13 * 120, function (k) { k.imageSmoothingQuality = "high"; for (var i = -8; i < 9; i++) for (var j = -6; j < 7; j++) k.drawImage(cuadro(((i * 5 + j * 3) % 28 + 28) % 28), (i + 8) * 120, (j + 6) * 120, 121, 121); }); }
  /* letras recortadas en fieltro y cosidas */
  function letras(c, txt, o, colores, hilo, saltar) {
    var g = o.max > 80 ? 1 : 0.6, b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), tam = b.tam, tel = T.hacer("fieltro-t" + txt + Math.round(tam) + colores.join(""), (b.w + 80) * 1.3, (b.h + 80) * 1.3, function (k) {
      k.scale(1.3, 1.3); var oo = Object.assign({}, o, { x: b.w / 2 + 40, y: b.h / 2 + 40, alinear: "center" }), pasa = function (fn) { T.frase(k, txt, Object.assign({}, oo, { letra: function (q, l, x, y, n, t, w) { q.save(); q.translate(x + w / 2, y); if (o.max > 80) q.rotate((A(n * 3 + 1) - 0.5) * 0.12); fn(q, l, -w / 2, n, t); q.restore(); } })); }; k.lineJoin = "round"; var gr = tam * (tam > 80 ? 0.035 : 0.012);
      pasa(function (q, l, x, n) { q.save(); q.shadowColor = "rgba(40,15,5,.55)"; q.shadowBlur = tam * 0.12 * 1.3; q.shadowOffsetY = tam * 0.075 * 1.3; q.fillStyle = q.strokeStyle = T.mezcla(colores[n % colores.length], "#3a1408", 0.42); q.lineWidth = gr; q.strokeText(l, x, tam * 0.03); q.fillText(l, x, tam * 0.03); q.restore(); });
      pasa(function (q, l, x, n) { q.fillStyle = q.strokeStyle = colores[n % colores.length]; q.lineWidth = gr; q.strokeText(l, x, 0); q.fillText(l, x, 0); }); k.globalCompositeOperation = "source-atop"; lana(k, 0, 0, b.w + 80, b.h + 80, tam > 80 ? 1 : 0.6);
      if (hilo && tam > 60) pasa(function (q, l, x, n) { q.setLineDash([tam * 0.018, tam * 0.085]); q.lineWidth = tam * 0.1; q.strokeStyle = hilo; q.strokeText(l, x, 0); });
    });
    c.drawImage(tel, b.x - 40, b.y - 40, b.w + 80, b.h + 80); return b;
  }

  MybMotor.registrar("fieltro", {
    fuentes: [FT, FL],
    dibujar: function (c, e) {
      var ac = e.ac("#d9534a"), v = e.vertical, q = e.cuadrado, W = e.W, H = e.H, t = e.t, i, j, HIL = "#fff3d6", hy = v ? 1122 : q ? 704 : 706, cy = v ? 690 : q ? 408 : 404;
      /* cámara: cerca del botón y al final se aleja hasta ver de quién es el ojo */
      var K = v ? [[0, -1650, 0, 0.9], [2.2, -1650, 0, 0.9], [3.1, -60, 215, 0.98], [6.2, -60, 200, 0.98], [6.9, 20, 0, 1.75], [10, 20, 0, 1.85], [10.6, 10, -10, 1.7], [12.1, 10, -10, 1.7], [13, 345, 100, 0.4], [14.3, 345, 100, 0.4]]
        : q ? [[0, -1650, 0, 0.8], [2.2, -1650, 0, 0.8], [3.1, -215, 45, 0.92], [6.2, -215, 45, 0.92], [6.9, 30, -10, 1.3], [10, 30, -10, 1.36], [10.6, 20, -20, 1.2], [12.1, 20, -20, 1.2], [13, 345, 45, 0.275], [14.3, 345, 45, 0.275]]
          : [[0, -1650, 0, 0.8], [2.2, -1650, 0, 0.8], [3.1, -290, 45, 1.02], [6.2, -290, 45, 1.02], [6.9, -60, -10, 1.36], [10, -60, -10, 1.42], [10.6, -90, -20, 1.24], [12.1, -90, -20, 1.24], [13, 345, 45, 0.28], [14.3, 345, 45, 0.28]];
      var a = K[0], b = K[0]; for (i = 1; i < K.length; i++) if (t <= K[i][0]) { a = K[i - 1]; b = K[i]; break; } else a = b = K[i]; var kk = b[0] > a[0] ? T.suave((t - a[0]) / (b[0] - a[0])) : 0, L = function (n) { return T.lerp(a[n], b[n], kk); }, z = Math.exp(T.lerp(Math.log(a[3]), Math.log(b[3]), kk)), cx = L(1) + Math.sin(t * 0.7) * 4, cc = L(2) + Math.cos(t * 0.6) * 4;
      c.save(); c.translate(W / 2, cy); c.scale(z, z); c.translate(-cx, -cc);
      var x0 = cx - W / 2 / z, x1 = cx + W / 2 / z, y0 = cc - cy / z, y1 = cc + (H - cy) / z, P = 379; if (z < 0.6) c.drawImage(manta(), -8 * P, -6 * P, 17 * P, 13 * P); else for (i = Math.floor(x0 / P); i <= x1 / P; i++) for (j = Math.floor(y0 / P); j <= y1 / P; j++) c.drawImage(cuadro(((i * 5 + j * 3) % 28 + 28) % 28), i * P, j * P, 380, 380);
      /* costurero: botones sueltos y un carretel sobre la manta */ var suelto = function () {
        var B = v ? [[-1930, 420, "#5b8fa8", 0.9], [-1690, 560, ac, 1], [-1960, 700, "#e3b04b", 0.72]] : q ? [[-2060, 260, "#5b8fa8", 0.8], [-1830, 340, ac, 0.86]] : [[-2430, 300, "#5b8fa8", 0.86], [-2130, 330, ac, 0.96], [-1840, 310, "#e3b04b", 0.7]]; B.forEach(function (p, n) { var k = T.rebote(T.clamp((t - 0.25 - n * 0.12) / 0.5)), g = n + (1 - k) * 3; if (k <= 0) return; c.save(); c.translate(p[0], p[1] - (1 - k) * 500); c.scale(p[3], p[3]); c.translate(0, 0); T.F(c, T.C(12, 18, 184), T.rad(c, 12, 18, 120, 190, ["rgba(40,15,5,.55)", "rgba(40,15,5,0)"])); c.rotate(g); c.drawImage(boton(p[2]), -210, -210); c.restore(); });
        var sx = v ? -1420 : q ? -1420 : -1180, sy = v ? 600 : 290, n = T.hacer("fieltro-carretel" + ac, 360, 440, function (k) { k.translate(180, 215); k.save(); k.shadowColor = "rgba(40,15,5,.55)"; k.shadowBlur = 24; k.shadowOffsetY = 14; k.shadowOffsetX = 8; T.F(k, T.R(-120, -170, 240, 340, 20), "#b98552"); k.restore(); T.F(k, T.R(-94, -130, 188, 260, 14), T.lin(k, -94, 0, 94, 0, [T.mezcla(ac, "#3a0a08", 0.45), T.mezcla(ac, "#ffffff", 0.22), ac, T.mezcla(ac, "#3a0a08", 0.5)])); for (var i = 0; i < 24; i++) { T.L(k, [-94, -124 + i * 10.6, 94, -119 + i * 10.6], "rgba(60,8,8,.42)", 2.4); T.L(k, [-94, -120 + i * 10.6, 94, -115 + i * 10.6], "rgba(255,255,255,.2)", 2); } [-1, 1].forEach(function (l) { T.F(k, T.R(-124, l * 150 - 24, 248, 48, 20), T.lin(k, -124, 0, 124, 0, ["#a06c3a", "#eec48e", "#c8925a", "#8f5d2e"])); T.L(k, [-110, l * 150 - 8, 110, l * 150 - 10], "rgba(90,50,18,.3)", 2); T.L(k, [-110, l * 150 + 8, 110, l * 150 + 6], "rgba(90,50,18,.25)", 2); }); }), ks = T.rebote(T.clamp((t - 0.6) / 0.5)); if (ks > 0) { c.save(); c.translate(sx, sy - (1 - ks) * 500); c.rotate(0.24); if (q || v) c.scale(0.8, 0.8); hebra(c, por([[94, 60], [190, 130], [130, 230], [240, 260], [330, 190 + Math.sin(t * 2) * 8]]), 12, ac); c.drawImage(n, -180, -215); c.restore(); } };
      var vivo = T.suave(e.kl(3, 0.5, 2.9)), cab = Math.sin(t * 3.2) * 0.03 * vivo; c.save(); c.translate(345, 1050); c.rotate(cab); c.translate(-345, -1050); c.drawImage(osito(ac), 345 - 1125, 135 - 1200, 2250, 2340); if (e.i === 0 || t < 3.2) suelto();
      /* el otro ojo ya cosido: se descubre al alejarse */
      var bo = boton(BOT), poner = function (x, y, s, ey, som) { c.save(); c.translate(x + 12 * (1 + som), y + 18 * (1 + som)); c.scale(1.02, 1.02 * ey); T.F(c, T.C(0, 0, 176), T.rad(c, 0, 0, 110, 190, ["rgba(50,20,5,.55)", "rgba(50,20,5,0)"])); c.restore(); };
      var D2 = e.desde(2), D3 = e.desde(3), cruz = function (n, k) { if (k <= 0) return; var s = AG[(n % 2) * 2], d = AG[(n % 2) * 2 + 1], o = n < 2 ? -8 : 8, ox = n % 2 ? o : -o, oy = o; hebra(c, function (q2) { q2.moveTo(s[0] + ox, s[1] + oy); q2.lineTo(T.lerp(s[0], d[0], k) + ox, T.lerp(s[1], d[1], k) + oy); }, 15, HIL); };
      poner(690, 0, 1, 1, 0); c.drawImage(bo, 690 - 210, -210); c.save(); c.translate(690, 0); [0, 1, 2, 3].forEach(function (n) { cruz(n, 1); }); c.restore();

      /* paso 3: el botón se levanta de costado y se ve el cuello de hilo */
      var alza = T.suave(D3 / 0.45) * (1 - T.suave((D3 - 2.05) / 0.35)), ey = T.lerp(1, 0.42, alza), sube = 118 * alza, giro = T.clamp((D3 - 0.45) / 1.35), vu = giro * 4, th = vu * TAU + PI * 0.15, Rn = 150, np = [Math.cos(th) * Rn, -30 + Math.sin(th) * Rn * 0.34], tang = Math.atan2(Math.cos(th) * 0.34, -Math.sin(th)), dirg = Math.atan2(Math.cos(th) * Rn * 0.34, -Math.sin(th) * Rn), an3 = D3 > 0.4 && D3 < 2.05;
      poner(0, 0, 1, T.lerp(1, 0.6, alza), alza * 0.9);
      if (alza > 0.02) {
        var agu3 = function () { var gx = np[0] + Math.cos(dirg) * 200, gy = np[1] + Math.sin(dirg) * 200; hebra(c, por([[Math.cos(th - 0.6) * 26, -34], [np[0] * 0.7, np[1] * 0.7 - 10], ojo(gx, gy, dirg)]), 12, HIL); aguja(c, gx, gy, dirg); };
        if (an3 && Math.sin(th) < 0) agu3(); [-1, 1].forEach(function (l) { hebra(c, por([[l * 14, 10], [l * 9, -40], [l * 26, -sube + 6]]), 15, HIL); }); for (i = 0; i < 5; i++) { var kv = T.clamp(vu - i * 0.85); if (kv > 0) hebra(c, function (m) { m.ellipse(0, -8 - i * 13, 27, 9, 0, PI, PI - PI * kv, true); }, 14, HIL); } if (an3 && Math.sin(th) >= 0) agu3();
      }
      c.save(); c.translate(0, -sube); c.scale(1, ey); if (alza > 0.02) T.F(c, T.C(0, 34 * alza, 170), T.mezcla(BOT, "#1a0a08", 0.6)); c.drawImage(bo, -210, -210);
      var tp = 0.76, n0 = 0.25; for (i = 0; i < 4; i++) { var u = (D2 - n0 - i * tp) / tp; cruz(i, e.i === 3 ? 1 : T.clamp((u - 0.72) * 5)); } c.restore();

      /* paso 2: la aguja sale por un agujero, cruza y se clava en el de enfrente */
      if (e.i === 2) for (i = 0; i < 4; i++) { u = (D2 - n0 - i * tp) / tp; if (u < 0 || u >= 1) continue; var s = AG[(i % 2) * 2], d = AG[(i % 2) * 2 + 1], g0 = -1.05, g1 = 2.25, ka = T.clamp(u / 0.3), kb = T.suave((u - 0.3) / 0.34), kc = T.clamp((u - 0.64) / 0.3); if (u < 0.3) { var lar = LA * T.sal(ka); aguja(c, s[0] + Math.cos(g0) * lar, s[1] + Math.sin(g0) * lar, g0, 0, lar); }
        else { var g = T.lerp(g0, g1, kb), px = T.lerp(s[0] + Math.cos(g0) * LA, d[0] - Math.cos(g1) * 0, kb), py = T.lerp(s[1] + Math.sin(g0) * LA, d[1], kb) - Math.sin(kb * PI) * 60, hun = LA * kc * kc, tx = px + Math.cos(g) * hun, ty = py + Math.sin(g) * hun, o = ojo(tx, ty, g); if (kc < 0.93) { hebra(c, por([s, [(s[0] + o[0]) / 2 + 60 * (1 - kc), (s[1] + o[1]) / 2 - 70 * (1 - kc)], o]), 13, HIL); aguja(c, tx, ty, g, hun, LA + 6); } } break; }

      /* paso 1: el hilo entra por el ojo de la aguja y en la punta se arma el nudo */
      if (e.i === 0 || e.i === 1) {
        if (!v) { c.save(); c.translate(-20, 0); c.scale(-1, 1); } var D1 = e.desde(1), ent = T.sal(T.clamp((D1 + 0.1) / 0.6)), sal2 = T.suave((D1 - 3.35) / 0.4), ga = v ? -0.42 : -0.98, E = v ? [-70, 452] : [300, 150], tip = [E[0] + Math.cos(ga) * 368, E[1] + Math.sin(ga) * 368], co = v ? [[-390, 540], [-300, 420], [-190, 500], E, [90, 545], [230, 470], [390, 530]] : [[150, 335], [190, 262], [240, 300], E, [420, 190], [560, 300], [720, 235]], kh = T.suave((D1 - 0.55) / 1.15), kn = T.suave((D1 - 1.9) / 0.9);
        if (e.i === 1) { c.save(); c.translate((1 - ent) * 900 + sal2 * 500, (1 - ent) * -300 - sal2 * 700); var cola = co[0]; hebra(c, por(co, T.lerp(0.44, 1, kh) * 0.5), 13, HIL); aguja(c, tip[0], tip[1], ga); /* la hebra que ya pasó, por encima del ojo */ if (kh > 0.12) hebra(c, por([co[3], co[4], co[5], co[6]], (kh - 0.12) / 0.88), 13, HIL);
          if (kn > 0) { var rr = T.lerp(62, 13, kn), nx = cola[0] + 10, ny = cola[1] - 4; hebra(c, function (m) { m.ellipse(nx, ny, rr, rr * 0.72, -0.4, 0.3, 0.3 + TAU * T.clamp(kn * 3)); }, 13, HIL); if (kn > 0.35) hebra(c, function (m) { m.moveTo(nx - rr * 0.9, ny + rr * 0.5); m.quadraticCurveTo(nx, ny - rr * 0.6, nx + rr, ny + rr * 0.2); }, 13, HIL); if (kn > 0.8) { hebra(c, function (m) { m.moveTo(nx - 12, ny + 9); m.lineTo(nx + 12, ny - 9); }, 21, HIL); hebra(c, function (m) { m.moveTo(nx - 12, ny - 8); m.lineTo(nx + 12, ny + 8); }, 17, HIL); } hebra(c, por([[nx - rr * 0.7, ny + rr * 0.3], [nx - rr - 22, ny + 20], [nx - rr - 46, ny + 8]]), 13, HIL); } c.restore(); } if (!v) c.restore();
      }
      c.restore(); c.restore();

      if (e.i === 0) { var k0 = T.rebote(T.clamp((t - 0.02) / 0.7)), ot = { x: W / 2, y: v ? 440 : q ? 330 : 360, w: W * 0.86, h: v ? 520 : 400, max: v ? 170 : q ? 150 : 190, fuente: FT, peso: 400, inter: 1.06 }; c.fillStyle = "rgba(60,25,8," + 0.3 * T.clamp(k0) + ")"; c.fillRect(0, 0, W, H); c.save(); c.translate(W / 2, ot.y); c.scale(T.lerp(0.6, 1, k0), T.lerp(0.6, 1, k0)); c.globalAlpha = T.clamp(k0 * 1.5); c.translate(-W / 2, -ot.y); letras(c, e.titulo, ot, [CREMA, "#ffd27a", "#a9d3e2", "#ff9d8d"], "rgba(110,50,25,.6)"); c.restore(); }

      /* festón de fieltro con la leyenda cosida */
      if (e.i > 0 || true) {
        var sb = (1 - T.sal(e.kl(1, 0.6, 0))) * (v ? 700 : 260), alt = v ? 262 : H - hy + 60, tel = T.hacer("fieltro-feston" + W + ac, W + 80, alt + 90, function (k) { var n = v ? 8 : q ? 8 : 14, p = (W + 80) / n; retazo(k, function (m) { m.moveTo(0, 46); for (var i = 0; i < n; i++) m.quadraticCurveTo((i + 0.5) * p, -26, (i + 1) * p, 46); m.lineTo(W + 80, 46 + (v ? alt - 40 : alt + 80)); if (v) for (i = n; i > 0; i--) m.quadraticCurveTo((i - 0.5) * p, alt + 72, (i - 1) * p, alt + 6); else m.lineTo(0, alt + 126); m.closePath(); }, "#41647a", [0, 0, W + 80, alt + 130], null); k.lineCap = "round"; for (var s = 0; s < (v ? 2 : 1); s++) for (var i = 0; i < n; i++) { var Q = function (u) { var y0 = s ? alt + 6 : 46, y1 = s ? alt + 72 : -26; return [(i + u) * p, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y1 + u * u * y0]; }; for (var j = 0; j < 7; j++) { var u = (j + 0.5) / 7, a = Q(u), sg = s ? -1 : 1, dx = (0.5 - u) * 16; T.L(k, [a[0] + 2, a[1] + 1, a[0] + dx + 2, a[1] + sg * 22 + 1], "rgba(20,30,40,.4)", 5); T.L(k, [a[0], a[1] - 3, a[0] + dx, a[1] - 3 + sg * 22], CREMA, 4.6); } k.beginPath(); for (j = 0; j <= 16; j++) { var b = Q(j / 16); k[j ? "lineTo" : "moveTo"](b[0], b[1] - 3); } k.lineWidth = 4.5; k.strokeStyle = CREMA; k.stroke(); } });
        if (e.i > 0) { c.drawImage(tel, -40, hy + sb - 20); var zt = e.zTexto, kl = T.rebote(e.kl(e.i, 0.55, 0.1)), ol = { x: zt.x, y: v ? hy + 146 : hy + 26 + (H - hy) / 2, w: W * 0.88, h: v ? 176 : 132, max: 82, fuente: FL, peso: 600, inter: 1.08 }; c.save(); c.globalAlpha = T.clamp(kl * 1.4); c.translate(0, sb + (1 - kl) * 34); letras(c, e.txt, ol, [CREMA], null); c.restore();
          /* título chico en una cinta cosida que sale del borde */
          var zz = e.zTitulo, oc = { x: zz.x, y: zz.y, w: zz.w * 0.86, h: 54, max: 48, fuente: FT, peso: 400, color: CREMA }, bb = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, oc)), tw = Math.round(bb.w + 84), cin = T.hacer("fieltro-cinta" + tw + ac, tw + 60, 130, function (k) { k.translate(30, 26); retazo(k, function (m) { m.moveTo(0, 0); m.lineTo(tw, 0); m.lineTo(tw - 22, 36); m.lineTo(tw, 72); m.lineTo(0, 72); m.lineTo(22, 36); m.closePath(); }, T.mezcla(ac, "#7a1f1a", 0.35), [0, 0, tw, 76], null, { g: 0.6 }); k.setLineDash([12, 8]); T.L(k, [18, 5, tw - 18, 5], "rgba(255,243,214,.9)", 3); T.L(k, [18, 60, tw - 18, 60], "rgba(255,243,214,.9)", 3); }), kt = T.sal(e.kl(1, 0.5, 0.3)); c.save(); c.translate(0, (1 - kt) * -170); c.drawImage(cin, zz.x - tw / 2 - 30, zz.y - 36 - 24); T.frase(c, e.titulo, Object.assign(oc, { y: zz.y - 1 })); c.restore(); }
      }
    }
  });
})();
