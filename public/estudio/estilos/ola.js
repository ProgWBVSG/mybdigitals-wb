/* Grabado japonés · ¿Cómo se forma un tsunami? */
(function () {
  var T = MybMotor.T, FN = "Shippori Mincho", TINTA = "#1b2b45", PAPEL = "#e8d9b4", PRUSIA = "#1d4168", MEDIO = "#3c7199", CELESTE = "#9dbfc4", ESPUMA = "#f3ead0", ROJO = "#c8402a", PI = Math.PI;

  /* curva suave por puntos: devuelve lista plana */
  function curva(p, n) { var o = [], m = p.length; for (var i = 0; i < m - 1; i++) { var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(m - 1, i + 2)]; for (var j = 0; j < n; j++) { var t = j / n, q = t * t, r = q * t; o.push(0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * q + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * r), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * q + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * r)); } } o.push(p[m - 1][0], p[m - 1][1]); return o; }
  function tramo(c, p) { c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); }
  /* línea tallada: el ancho nace, engorda y muere */
  function talla(c, p, ancho, color, a0, a1) {
    var n = p.length / 2, iz = [], de = []; a0 = a0 === undefined ? 0.15 : a0; a1 = a1 === undefined ? 0.1 : a1;
    for (var i = 0; i < n; i++) { var u = i / (n - 1), j = Math.min(n - 2, i), dx = p[j * 2 + 2] - p[j * 2], dy = p[j * 2 + 3] - p[j * 2 + 1], l = Math.hypot(dx, dy) || 1, w = ancho / 2 * (a0 + (1 - a0) * Math.sin(PI * Math.min(1, u * 1.25 + 0.06)) * (1 - u * (1 - a1))); iz.push(p[i * 2] - dy / l * w, p[i * 2 + 1] + dx / l * w); de.unshift(p[i * 2] + dy / l * w, p[i * 2 + 1] - dx / l * w); }
    T.F(c, T.P(iz.concat(de)), color);
  }
  function papel(e) {
    e.capa("papel", function (k) {
      k.fillStyle = PAPEL; k.fillRect(0, 0, e.W, e.H);
      for (var i = 0; i < 1700; i++) { var x = T.azar(i * 2) * e.W, y = T.azar(i * 2 + 1) * e.H, a = T.azar(i + 5) * 6.3, l = 8 + T.azar(i + 9) * 30; T.L(k, [x, y, x + Math.cos(a) * l * 0.5 + 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l], i % 2 ? "rgba(255,248,224,.4)" : "rgba(130,96,50,.13)", 1.2); }
      for (i = 0; i < 14; i++) { x = T.azar(i + 70) * e.W; y = T.azar(i + 90) * e.H; k.fillStyle = T.rad(k, x, y, 0, 260, ["rgba(140,96,40,.10)", "rgba(140,96,40,0)"]); k.fillRect(0, 0, e.W, e.H); }
    });
  }
  /* veta de la madera que imprime sobre los planos de color */
  function veta() {
    return T.hacer("ola-veta", 700, 350, function (k, w, h) {
      var d = k.createImageData(w, h), i = 0, m = 45, red = [], q; for (q = 0; q < m * 24; q++) red.push(T.ruido((q % m) * 0.13, (q / m | 0) * 0.5));
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++, i += 4) { var gx = x / 16, gy = y / 16, X = gx | 0, Y = gy | 0, fx = gx - X, fy = gy - Y, n = (red[Y * m + X] * (1 - fx) + red[Y * m + X + 1] * fx) * (1 - fy) + (red[Y * m + m + X] * (1 - fx) + red[Y * m + m + X + 1] * fx) * fy, v = Math.sin((y * 0.16 + n * 13) * 2.6); d.data[i] = 244; d.data[i + 1] = 232; d.data[i + 2] = 200; d.data[i + 3] = Math.max(0, v) * 58 + (T.azar(i * 0.7) > 0.95 ? 70 : 0); }
      k.putImageData(d, 0, 0);
    });
  }

  /* ── dedos de espuma ── */
  function garra(o, x, y, a, l, g, giro, nivel, t) { /* junta contornos en o; giro = hacia dónde se dobla */
    var p = [], n = 7, bx = x, by = y, an = a, i; for (i = 0; i <= n; i++) { p.push([bx, by, an, g * Math.pow(1 - i / n, 0.8) + 0.8]); bx += Math.cos(an) * l / n; by += Math.sin(an) * l / n; an += giro * (0.12 + i * 0.075); }
    var iz = [], de = []; p.forEach(function (q) { iz.push(q[0] - Math.sin(q[2]) * q[3], q[1] + Math.cos(q[2]) * q[3]); de.unshift(q[0] + Math.sin(q[2]) * q[3], q[1] - Math.cos(q[2]) * q[3]); }); o.push(iz.concat(de));
    if (nivel > 0) [[2, -0.95, 0.62], [3, 0.7, 0.55], [5, -0.7, 0.5]].forEach(function (r) { var q = p[r[0]]; garra(o, q[0], q[1], q[2] + r[1] * (giro > 0 ? 1 : -1) * -1, l * r[2], g * 0.66, giro * 1.15, nivel - 1, t); });
  }
  /* garra grande del labio: un gancho que se afina, con uñas sólo del lado de afuera */
  function zarpa(x, y, a, l, g, giro, t) {
    var o = [], p = [], n = 9, bx = x, by = y, an = a, i; for (i = 0; i <= n; i++) { p.push([bx, by, an, g * Math.pow(1 - i / n, 0.72) + 0.6]); bx += Math.cos(an) * l / n; by += Math.sin(an) * l / n; an += giro * (0.05 + i * 0.062); }
    [[2, 0.5, 0.62], [4, 0.42, 0.5], [6, 0.3, 0.4]].forEach(function (r) { var q = p[r[0]]; garra(o, q[0], q[1], q[2] - r[1] * 1.7, l * r[1], g * r[2], giro * 1.1, 0, t); });
    var iz = [], de = []; p.forEach(function (q) { iz.push(q[0] - Math.sin(q[2]) * q[3], q[1] + Math.cos(q[2]) * q[3]); de.unshift(q[0] + Math.sin(q[2]) * q[3], q[1] - Math.cos(q[2]) * q[3]); }); o.push(iz.concat(de)); return o;
  }
  /* ola: k = 0 lomo suave, 1 = cresta que se cierra con garras. Origen: nivel del mar bajo la cresta */
  var A0 = [[-1000, 6], [-620, -14], [-330, -52], [-60, -96], [110, -92], [240, -52]], A1 = [[-1080, 10], [-660, -96], [-390, -300], [-150, -552], [110, -606], [292, -440]], B0 = [[560, 6], [440, -2], [360, -14], [300, -28], [266, -40], [240, -52]], B1 = [[520, 26], [270, 0], [46, -104], [-34, -286], [72, -420], [292, -440]];
  function mezcla(a, b, k) { return a.map(function (q, i) { return [T.lerp(q[0], b[i][0], k), T.lerp(q[1], b[i][1], k)]; }); }
  function ola(c, k, t, fino) {
    var N = 14, a = curva(mezcla(A0, A1, k), N), b = curva(mezcla(B0, B1, k), N), n = a.length / 2, i, j, u;
    var cuerpo = function (q) { tramo(q, a); for (var i = n - 1; i >= 0; i--) q.lineTo(b[i * 2], b[i * 2 + 1]); q.bezierCurveTo(600, 34, 700, 40, 800, 36); q.bezierCurveTo(640, 78, 480, 92, 300, 96); q.lineTo(-1080, 96); q.closePath(); };
    T.F(c, cuerpo, T.lin(c, 0, -600 * (0.2 + 0.8 * k), 0, 60, [MEDIO, "#2b5d88", PRUSIA]));
    c.save(); c.beginPath(); cuerpo(c); c.clip();
    /* franjas que nacen en la base y se cierran en la punta */
    var M = 13; for (j = 1; j < M; j++) { var v = j / M, p = []; for (i = 0; i < n; i++) { u = Math.pow(v, 0.82); p.push(T.lerp(a[i * 2], b[i * 2], u), T.lerp(a[i * 2 + 1], b[i * 2 + 1], u) + Math.sin(i * 0.28 + j * 1.3 - t * 1.6) * 3); } talla(c, p, j % 3 === 1 ? 34 : j % 3 === 2 ? 15 : 20, j % 3 === 1 ? ESPUMA : j % 3 === 2 ? PRUSIA : CELESTE, 0.7, 0.02); }
    /* sombra honda del tubo */
    var q0 = [], q1 = []; for (i = 0; i < n; i++) { q0.push(b[i * 2], b[i * 2 + 1]); q1.unshift(T.lerp(a[i * 2], b[i * 2], 0.86), T.lerp(a[i * 2 + 1], b[i * 2 + 1], 0.86)); } var hondo = []; q0.forEach(function (v) { hondo.push(v); }); for (i = 0; i < n; i++) { hondo.push(T.lerp(a[(n - 1 - i) * 2], b[(n - 1 - i) * 2], 0.88), T.lerp(a[(n - 1 - i) * 2 + 1], b[(n - 1 - i) * 2 + 1], 0.88)); } T.F(c, T.P(hondo), T.alfa(TINTA, 0.55 * k + 0.1)); c.restore();
    c.beginPath(); tramo(c, a); c.strokeStyle = TINTA; c.lineWidth = 7; c.stroke(); c.beginPath(); tramo(c, b); c.stroke();
    /* espuma: lóbulos + garras, primero todo el contorno y después el relleno */
    var ke = T.clamp((k - 0.12) / 0.6); if (ke <= 0) { return; }
    var lob = [], dedos = [], cuantos = fino ? 24 : 16;
    for (i = 0; i <= cuantos; i++) { u = 0.5 + 0.5 * i / cuantos; j = Math.min(n - 2, Math.floor(u * (n - 1))); var x = a[j * 2], y = a[j * 2 + 1], r = (13 + 24 * T.azar(i + 3) + 14 * (u - 0.5)) * ke; lob.push([x, y + r * 0.25, r]);
      if (i % 2 === 0 && u > 0.6) { var tx = a[j * 2 + 2] - x, ty = a[j * 2 + 3] - y, an = Math.atan2(ty, tx); garra(dedos, x, y, an + 0.25 + T.azar(i) * 0.5 + Math.sin(t * 2.2 + i) * 0.05, (56 + 58 * T.azar(i + 8)) * ke, 12 * ke, 1, 1, t); } }
    /* labio que cae: dedos hacia abajo todo a lo largo del borde interno */
    var caen = []; for (i = 0; i < 7; i++) { u = 1 - i * 0.066; j = Math.min(n - 1, Math.floor(u * (n - 1))); x = T.lerp(b[j * 2], a[j * 2], 0.12); y = T.lerp(b[j * 2 + 1], a[j * 2 + 1], 0.12); lob.push([x, y, (30 - i * 1.6) * ke]); caen.unshift(zarpa(x, y, PI * (0.2 + i * 0.05) + Math.sin(t * 2 + i * 1.7) * 0.05, ([128, 92, 118, 84, 100, 70, 62][i]) * ke, (18 - i * 1.2) * ke, 1, t)); }
    caen.forEach(function (g) { [1, 0].forEach(function (pasada) { g.forEach(function (d) { c.beginPath(); T.P(d)(c); c.lineJoin = "round"; if (pasada) { c.strokeStyle = TINTA; c.lineWidth = 7; c.stroke(); } c.fillStyle = ESPUMA; c.fill(); }); }); });
    [1, 0].forEach(function (pasada) { c.fillStyle = pasada ? TINTA : ESPUMA; c.strokeStyle = TINTA; c.lineWidth = 8; c.lineJoin = "round"; lob.forEach(function (l) { T.F(c, T.C(l[0], l[1], l[2] + (pasada ? 4 : 0)), pasada ? TINTA : ESPUMA); }); dedos.forEach(function (d) { c.beginPath(); T.P(d)(c); if (pasada) c.stroke(); c.fill(); }); });
    lob.forEach(function (l, i) { c.beginPath(); c.arc(l[0], l[1], l[2] * 0.62, 0.3 + i, 2.3 + i); c.strokeStyle = i % 2 ? CELESTE : MEDIO; c.lineWidth = 3; c.stroke(); });
    /* salpicaduras */
    for (i = 0; i < 46; i++) { var f = (T.azar(i) + t * 0.35) % 1, sx = 20 + T.azar(i + 9) * 420 + f * 60, sy = -640 * k + T.azar(i + 21) * 190 * k + f * f * 220 - 20; T.F(c, T.C(sx, sy, (2.5 + T.azar(i + 2) * 5.5) * ke), TINTA); T.F(c, T.C(sx - 0.8, sy - 0.8, (1.2 + T.azar(i + 2) * 5) * ke), ESPUMA); }
  }

  function monte(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); var f = function (q) { q.moveTo(-460, 0); q.bezierCurveTo(-250, -60, -130, -230, -52, -330); q.lineTo(-30, -322); q.lineTo(-6, -336); q.lineTo(20, -324); q.lineTo(46, -332); q.bezierCurveTo(130, -230, 260, -60, 470, 0); q.closePath(); };
    T.F(c, f, T.lin(c, 0, -336, 0, 0, ["#2c5479", "#54829a", "#a9bfae"])); c.save(); c.beginPath(); f(c); c.clip(); T.F(c, function (q) { q.moveTo(-60, -350); q.lineTo(60, -350); q.lineTo(150, -200); q.lineTo(112, -226); q.lineTo(96, -176); q.lineTo(66, -236); q.lineTo(40, -160); q.lineTo(14, -240); q.lineTo(-14, -178); q.lineTo(-40, -244); q.lineTo(-76, -186); q.lineTo(-96, -228); q.lineTo(-150, -190); q.closePath(); }, ESPUMA); for (var i = 0; i < 9; i++) T.L(c, [-30 + i * 9, -300, -80 + i * 22, -160, -220 + i * 56, -10], "rgba(27,43,69,.22)", 2.5); c.restore(); T.S(c, f, TINTA, 5); c.restore();
  }
  function barco(c, x, y, s, giro, t) {
    c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s);
    [-86, -20, 46, 112].forEach(function (p, i) { var r = Math.sin(t * 2.4 + i * 0.25) * 9; T.F(c, function (q) { q.moveTo(p - 24, -14); q.bezierCurveTo(p - 24, -58, p - 8 + r, -66, p + 6 + r, -64); q.bezierCurveTo(p + 24, -58, p + 24, -30, p + 24, -14); q.closePath(); }, i % 2 ? "#3d6f93" : "#d9b06a"); T.S(c, function (q) { q.moveTo(p - 24, -14); q.bezierCurveTo(p - 24, -58, p - 8 + r, -66, p + 6 + r, -64); q.bezierCurveTo(p + 24, -58, p + 24, -30, p + 24, -14); }, TINTA, 4); T.F(c, T.C(p + 8 + r, -74, 12), "#e9c79b"); T.S(c, T.C(p + 8 + r, -74, 12), TINTA, 3); T.F(c, T.P([p - 22 + r, -78, p + 8 + r, -102, p + 38 + r, -78]), "#e6cf94"); T.S(c, T.P([p - 22 + r, -78, p + 8 + r, -102, p + 38 + r, -78]), TINTA, 4); T.L(c, [p + 10, -40, p - 34 - r * 2.4, 40], TINTA, 8); T.L(c, [p + 10, -40, p - 34 - r * 2.4, 40], "#b98a4e", 4); });
    var casco = function (q) { q.moveTo(-210, -44); q.bezierCurveTo(-170, 34, -90, 40, 0, 40); q.bezierCurveTo(120, 40, 200, 14, 262, -70); q.bezierCurveTo(190, -22, 100, -14, 0, -14); q.bezierCurveTo(-90, -14, -160, -20, -210, -44); q.closePath(); }; T.F(c, casco, T.lin(c, 0, -50, 0, 40, ["#d6a45e", "#a87238"])); c.save(); c.beginPath(); casco(c); c.clip(); T.L(c, [-200, 0, 0, 22, 240, -40], TINTA, 3.5); T.L(c, [-170, 18, 0, 32, 200, -10], TINTA, 2.5); T.F(c, T.P([210, -60, 270, -80, 250, -10, 200, -14]), TINTA); c.restore(); T.S(c, casco, TINTA, 6); c.restore();
  }
  function casa(c, x, y, s, m) {
    c.save(); c.translate(x, y); c.scale(m ? -s : s, s); T.F(c, T.R(-62, -58, 124, 60), "#ead6a6"); for (var i = 0; i < 5; i++) T.L(c, [-62 + i * 31, -58, -62 + i * 31, 0], TINTA, 4); T.F(c, T.R(-28, -44, 24, 44), "#6e4a2a"); T.L(c, [-62, -30, 62, -30], TINTA, 3); T.S(c, T.R(-62, -58, 124, 60), TINTA, 5);
    var t = function (q) { q.moveTo(-100, -48); q.quadraticCurveTo(-56, -66, -42, -118); q.lineTo(42, -118); q.quadraticCurveTo(56, -66, 100, -48); q.closePath(); }; T.F(c, t, T.lin(c, 0, -118, 0, -48, ["#8a6a3c", "#c69c58"])); c.save(); c.beginPath(); t(c); c.clip(); for (i = 0; i < 11; i++) T.L(c, [-50 + i * 10, -118, -58 + i * 12, -80, -100 + i * 20, -48], "rgba(27,43,69,.55)", 2.4); c.restore(); T.S(c, t, TINTA, 5); T.F(c, T.R(-50, -128, 100, 15, 6), "#5d4426"); T.S(c, T.R(-50, -128, 100, 15, 6), TINTA, 4); c.restore();
  }
  function pino(c, x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s); var v = Math.sin(t * 1.4 + x) * 4; T.L(c, [0, 0, -18, -80, 20 + v, -170], TINTA, 22); T.L(c, [0, 0, -18, -80, 20 + v, -170], "#7a5230", 13);
    [[24 + v, -186, 74], [-46 + v, -138, 60], [70 + v, -128, 56]].forEach(function (q) { T.F(c, function (k) { k.moveTo(q[0] - q[2], q[1] + 14); k.bezierCurveTo(q[0] - q[2], q[1] - 24, q[0] - q[2] * 0.3, q[1] - 40, q[0], q[1] - 36); k.bezierCurveTo(q[0] + q[2] * 0.5, q[1] - 38, q[0] + q[2], q[1] - 18, q[0] + q[2], q[1] + 14); k.closePath(); }, T.lin(c, 0, q[1] - 40, 0, q[1] + 14, ["#5e8566", "#2c4f49"])); T.S(c, function (k) { k.moveTo(q[0] - q[2], q[1] + 14); k.bezierCurveTo(q[0] - q[2], q[1] - 24, q[0] - q[2] * 0.3, q[1] - 40, q[0], q[1] - 36); k.bezierCurveTo(q[0] + q[2] * 0.5, q[1] - 38, q[0] + q[2], q[1] - 18, q[0] + q[2], q[1] + 14); k.closePath(); }, TINTA, 4.5); for (var i = 0; i < 6; i++) T.L(c, [q[0] - q[2] * 0.7 + i * q[2] * 0.27, q[1] + 8, q[0] - q[2] * 0.6 + i * q[2] * 0.25, q[1] - 16], "rgba(27,43,69,.6)", 3); }); c.restore();
  }

  MybMotor.registrar("ola", {
    fuentes: [FN],
    dibujar: function (c, e) {
      papel(e);
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), rojo = e.ac(ROJO);
      /* mancha impresa: en la tapa ocupa toda la hoja; después deja margen para escribir */
      var ka = T.suave((d1 - 0.05) / 0.7), G = V ? [40, 285, 820, 850] : Q ? [36, 122, 828, 556] : [44, 116, 1512, 578], G0 = V ? [40, 130, 820, 1270] : [44, 44, W - 88, H - 88], M = G.map(function (v, i) { return T.lerp(G0[i], v, ka); });
      /* cámara: x del mundo al centro, altura del mar en la hoja, escala */
      var z = V ? 0.72 : Q ? 0.62 : 0.8, CAM = V ? [[4010, 1090, 0.8], [700, 545, 0.78], [1900, 640, 0.8], [3960, 985, 0.72]] : Q ? [[4040, 740, 0.52], [700, 300, 0.6], [1900, 370, 0.62], [3960, 575, 0.52]] : [[4450, 716, 0.93], [700, 300, 0.78], [1900, 385, 0.82], [3950, 592, 0.64]];
      var a = CAM[Math.max(0, e.i - 1)], b = CAM[e.i], kc = e.i === 0 ? 1 : T.suave((e.lt - 0.05) / (e.i === 1 ? 0.8 : 1.15)), cx = T.lerp(a[0], b[0], kc), sy = T.lerp(a[1], b[1], kc), s = T.lerp(a[2], b[2], kc);
      var golpe = e.i === 1 ? T.clamp((d1 - 1.15) / 0.16) : e.i > 1 ? 1 : 0, sac = e.i === 1 && d1 > 1.15 ? Math.max(0, 1 - (d1 - 1.15) / 0.7) : 0; cx += Math.sin(t * 70) * sac * 9; sy += Math.cos(t * 61) * sac * 7;
      var FALLA = 700, SALTO = 92 * golpe, x0 = cx - (M[2] / 2 + 40) / s, x1 = cx + (M[2] / 2 + 40) / s;
      function fondo(x) { var d = 430 + 16 * Math.sin(x * 0.006) + 8 * Math.sin(x * 0.019), q = T.suave((x - 2700) / 1650); d = T.lerp(d, -34, q); if (x > 4350) d = -34 - T.suave((x - 4350) / 500) * 60; if (x > FALLA) d -= SALTO * (1 - T.suave((x - FALLA) / 1500)); return d; }
      /* superficie: el bulto nace sobre la falla y viaja hacia la costa */
      var sube = e.i === 1 ? T.sal((d1 - 1.25) / 0.7) : 1, viaja = e.i === 1 ? Math.max(0, d1 - 1.9) * 150 : 0, xb = e.i === 1 ? 860 + viaja : e.i === 2 ? T.lerp(1230, 2560, T.clamp((d2 - 0.4) / 3.3)) : 9e9, alB = (e.i === 1 ? 104 : 46) * sube, anB = e.i === 1 ? 290 : 420;
      function mar(x) { var y = Math.sin(x * 0.021 + t * 1.7) * 5 + Math.sin(x * 0.047 - t * 1.1) * 3; return y - alB * Math.exp(-Math.pow((x - xb) / anB, 2)); }

      c.save(); c.beginPath(); c.rect(M[0], M[1], M[2], M[3]); c.clip();
      /* cielo con degradé a mano */
      c.fillStyle = T.lin(c, 0, M[1], 0, sy, ["#2f5d84", "#8fb0b0", "#e6d3a4", "#ecdcb4", "#e8c79a"]); c.fillRect(M[0], M[1], M[2], M[3]);
      var px = M[0] + M[2] * (V ? 0.70 : 0.76) - (cx - 1900) * 0.05 * 0, solx = M[0] + M[2] * (e.i === 0 ? (V ? 0.72 : 0.8) : 0.8), soly = e.i === 0 ? M[1] + M[3] * (V ? 0.36 : 0.44) : T.lerp(M[1] + M[3] * 0.4, M[1] + M[3] * 0.24, ka), sr = V ? 78 : Q ? 56 : 74;
      T.F(c, T.C(solx, soly, sr), T.lin(c, 0, soly - sr, 0, soly + sr, [rojo, rojo, T.mezcla(T.aHex(rojo), "#e8b98a", 0.55)]));
      /* nubes de bandas */
      for (var i = 0; i < 5; i++) { var nx = M[0] + ((T.azar(i + 4) * 1.4 + t * 0.006 * (i % 2 ? 1 : -1) + 1) % 1.4 - 0.2) * M[2], ny = M[1] + M[3] * 0.09 + i * M[3] * 0.055; T.F(c, function (q) { q.roundRect(nx, ny, 260, 13, 7); q.roundRect(nx + 60, ny + 15, 290, 13, 7); }, "rgba(243,234,208,.75)"); }
      monte(c, W / 2 + (2050 - cx) * 0.16 * s + (V ? 150 : 200) - (e.i === 1 ? 200 * kc : e.i === 2 ? 200 * (1 - kc) : 0), sy + 6, Math.min((sy - M[1]) * 0.8 / 336, (V ? 0.8 : Q ? 0.66 : 0.95) * Math.min(1, s * 1.25)));
      c.save(); c.translate(W / 2, sy); c.scale(s, s); c.translate(-cx, 0);

      /* costa: casas y pinos detrás del borde */
      if (x1 > 4200) { [[4470, 0.95, 0], [4610, 1.1, 1], [4770, 0.9, 0], [4920, 1.15, 1]].forEach(function (q, i) { if (i % 2) pino(c, q[0] - 86, fondo(q[0]) + 6, 1.15, t); casa(c, q[0], fondo(q[0]) + 4, q[1], q[2]); }); pino(c, 5030, fondo(5030) + 4, 1.4, t); }
      /* agua en corte */
      var p = [], paso = 16; for (var x = x0; x < Math.min(x1, 4420); x += paso) p.push(x, mar(x)); var fin = Math.min(x1, 4420), piso = []; for (x = x0; x <= x1 + paso; x += paso) { piso.push(x, fondo(x)); if (Math.abs(x + paso / 2 - FALLA) < paso / 2 && golpe) { piso.push(FALLA - 0.5, fondo(FALLA - 0.5), FALLA + 0.5, fondo(FALLA + 0.5)); } }
      if (p.length > 4) {
        var agua = function (q) { tramo(q, p); q.lineTo(fin, 900); q.lineTo(x0, 900); q.closePath(); };
        T.F(c, agua, T.lin(c, 0, -90, 0, 440, [MEDIO, "#2c608b", PRUSIA, "#142c49"]));
        c.save(); c.beginPath(); agua(c); c.clip();
        /* capas de agua talladas, paralelas a la superficie */
        for (i = 0; i < 9; i++) { var l = [], dy = 20 + i * i * 4.6 + i * 14; for (x = x0; x <= fin + paso; x += paso * 1.5) l.push(x, mar(x) * Math.max(0.15, 1 - i * 0.1) + dy + Math.sin(x * 0.013 + i * 2 + t * 0.7) * 4); c.beginPath(); tramo(c, l); c.strokeStyle = i === 0 ? ESPUMA : i < 3 ? CELESTE : "rgba(157,191,196," + (0.62 - i * 0.055) + ")"; c.lineWidth = i === 0 ? 11 : 7 - i * 0.5; c.setLineDash(i > 2 ? [110 + i * 26, 34 + i * 9] : []); c.lineDashOffset = -t * 24 * (i % 2 ? 1 : 0.6) + i * 60; c.stroke(); } c.setLineDash([]);
        /* toda la columna de agua empuja: flechas de corriente hasta el fondo */
        if (e.i === 1 && d1 > 1.2) for (i = 0; i < 6; i++) { var fx = 740 + i * 62, u = ((d1 - 1.2) * 1.3 + i * 0.13) % 1, fy = T.lerp(300, 30, u); c.globalAlpha = Math.sin(u * PI) * (1 - T.clamp((d1 - 2.7) / 0.6)); T.F(c, T.P([fx - 17, fy + 26, fx, fy - 8, fx + 17, fy + 26, fx + 6, fy + 20, fx + 5, fy + 84, fx - 5, fy + 84, fx - 6, fy + 20]), ESPUMA); c.globalAlpha = 1; }
        if (e.i === 2) for (i = 0; i < 15; i++) { var lx = xb - 330 + (i % 5) * 165 + T.azar(i) * 40, ly = 90 + Math.floor(i / 5) * 118, em = Math.exp(-Math.pow((lx - xb) / 400, 2)); c.globalAlpha = em * T.clamp(d2 / 0.6); T.F(c, T.P([lx - 58, ly - 5, lx + 22, ly - 5, lx + 18, ly - 17, lx + 56, ly, lx + 18, ly + 17, lx + 22, ly + 5, lx - 58, ly + 5]), ESPUMA); c.globalAlpha = 1; }
        c.restore(); c.beginPath(); tramo(c, p); c.strokeStyle = TINTA; c.lineWidth = 6; c.stroke();
      }
      /* fondo: roca en capas */
      var roca = function (q) { tramo(q, piso); q.lineTo(x1 + 40, 1100); q.lineTo(x0 - 40, 1100); q.closePath(); };
      T.F(c, roca, T.lin(c, 0, 300, 0, 720, ["#c79a62", "#96683e", "#5e4030"])); c.save(); c.beginPath(); roca(c); c.clip();
      for (i = 1; i < 9; i++) { var r = []; for (x = x0; x <= x1 + 40; x += 34) r.push(x, fondo(x) + i * 40 + Math.sin(x * 0.011 + i * 1.7) * 9); c.beginPath(); tramo(c, r); c.strokeStyle = i % 2 ? "rgba(27,43,69,.62)" : "rgba(240,214,160,.55)"; c.lineWidth = i % 2 ? 4 : 7; c.stroke(); }
      for (i = 0; i < 90; i++) { x = x0 + T.azar(i) * (x1 - x0); var yy = fondo(x) + 14 + T.azar(i + 7) * 260; T.L(c, [x, yy, x + 14, yy - 5, x + 30, yy], "rgba(27,43,69,.4)", 3); } c.restore();
      c.beginPath(); tramo(c, piso); c.strokeStyle = TINTA; c.lineWidth = 7; c.stroke();
      if (x0 < FALLA && x1 > FALLA) { talla(c, curva([[FALLA, fondo(FALLA + 1)], [FALLA - 6, 560], [FALLA + 8, 700], [FALLA - 10, 900]], 8), 15, TINTA, 1, 0.8);
        if (e.i === 1) { var ko = T.sal((d1 - 1.0) / 0.3); if (ko > 0) { T.F(c, T.P([FALLA + 150, 640, FALLA + 150, 560, FALLA + 116, 560, FALLA + 172, 486 - 18 * Math.sin(t * 5), FALLA + 228, 560, FALLA + 194, 560, FALLA + 194, 640]), rojo); T.S(c, T.P([FALLA + 150, 640, FALLA + 150, 560, FALLA + 116, 560, FALLA + 172, 486 - 18 * Math.sin(t * 5), FALLA + 228, 560, FALLA + 194, 560, FALLA + 194, 640]), TINTA, 6); }
          for (i = 0; i < 9; i++) { var an = PI + (i + 0.5) / 9 * PI, rr = 60 + (1 - sac) * 150; if (sac > 0) { c.globalAlpha = sac; T.L(c, [FALLA + Math.cos(an) * rr, 350 + Math.sin(an) * rr, FALLA + Math.cos(an) * (rr + 60), 350 + Math.sin(an) * (rr + 60)], ESPUMA, 10); c.globalAlpha = 1; } } } }

      /* barquito */
      if (e.i === 2 || (e.i === 3 && d3 < 1) || (e.i === 1 && d1 > 3)) { var bx = 1900; barco(c, bx, mar(bx) - 16, V ? 1.05 : 1.2, Math.atan2(mar(bx + 60) - mar(bx - 60), 120) * 0.9, t); }
      /* la gran ola */
      if (e.i === 0 || e.i === 3 || (e.i === 1 && d1 < 0.9)) {
        var k = e.i === 3 ? T.suave((d3 - 0.7) / 1.9) : 1, ox = e.i === 3 ? T.lerp(3000, 3900, 1 - Math.pow(1 - T.clamp((d3 - 0.2) / 3.2), 1.9)) : 3960 + Math.sin(t * 0.8) * 8;
        c.save(); c.translate(ox, 8 + Math.sin(t * 1.5) * 5); var se = T.lerp(0.9, 1.1, k) * (V && e.i !== 0 ? 0.98 : 1); c.scale(se, se); ola(c, k, t, true); c.restore();
        /* olas chicas delante */
        for (i = 0; i < 4; i++) { c.save(); c.translate(3300 + i * 330 + Math.sin(t * 1.2 + i) * 16, 46 + (i % 2) * 14); c.scale(0.34, 0.24); ola(c, 0.55, t + i, false); c.restore(); }
      }
      c.restore();
      /* veta sobre toda la mancha */
      c.save(); c.globalAlpha = 0.6; c.fillStyle = c.createPattern(veta(), "repeat"); c.translate(M[0], M[1]); c.scale(1.5, 1.5); c.fillRect(0, 0, M[2] / 1.5, M[3] / 1.5); c.restore();
      c.restore();
      T.S(c, T.R(M[0], M[1], M[2], M[3]), TINTA, 6); T.S(c, T.R(M[0] - 9, M[1] - 9, M[2] + 18, M[3] + 18), TINTA, 2);

      /* rótulos adentro */
      function tarja(txt, x, y, kk) { if (kk <= 0) return; T.tipo(c, V ? 38 : Q ? 32 : 38, FN, 800); var w = c.measureText(txt).width; c.save(); c.globalAlpha = kk; T.F(c, T.R(x - w / 2 - 18, y - 30, w + 36, 60), ESPUMA); T.S(c, T.R(x - w / 2 - 18, y - 30, w + 36, 60), TINTA, 4); T.texto(c, txt, x, y + 1, V ? 38 : Q ? 32 : 38, FN, TINTA, 800); c.restore(); }
      if (e.i === 1) { var yp = sy + 610 * s; tarja("placa quieta", W / 2 + (FALLA - 420 - cx) * s + (V ? 60 : 0), Math.min(yp, M[1] + M[3] - 52), e.k(1, 0.4, 0.75)); tarja("placa que salta", W / 2 + (FALLA + 560 - cx) * s - (V ? 200 : Q ? 80 : 0), Math.min(yp, M[1] + M[3] - 52), e.k(1, 0.4, 1.3)); }

      /* ── textos: cartela en la tapa, después escritos en el margen ── */
      function sello(x, y, l) { T.F(c, T.P(T.temblor(T.subdividir(T.pRect(x - l / 2, y - l / 2, l, l), l / 5), l * 0.05, 3)), rojo); c.save(); c.strokeStyle = PAPEL; c.lineWidth = l * 0.085; for (var i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y + l * 0.26, l * (0.16 + i * 0.15), PI, 0); c.stroke(); } c.restore(); }
      if (e.i === 0 || ka < 1) {
        c.save(); c.globalAlpha = 1 - T.clamp(ka * 2.2); var o = { x: V ? 450 : Q ? 590 : 1130, y: V ? 330 : Q ? 195 : 215, w: V ? 690 : Q ? 480 : 700, h: V ? 270 : Q ? 200 : 236, max: V ? 116 : Q ? 84 : 104, fuente: FN, peso: 800, inter: 1.16 }, q = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), kt = T.suave(e.kl(0, 0.6, 0.1));
        c.beginPath(); c.rect(q.x - 60, q.y - 40, (q.w + 120) * kt, q.h + 90); c.clip(); T.F(c, T.R(q.x - 40, q.y - 22, q.w + 80, q.h + 50), ESPUMA); T.S(c, T.R(q.x - 40, q.y - 22, q.w + 80, q.h + 50), TINTA, 7); T.S(c, T.R(q.x - 28, q.y - 10, q.w + 56, q.h + 26), TINTA, 2.5); T.frase(c, e.titulo, Object.assign({ color: TINTA }, o)); c.restore();
      }
      if (e.i > 0) {
        c.save(); c.globalAlpha = T.clamp((ka - 0.4) * 2.4); var ot = V ? { x: 480, y: 200, w: 690, h: 110, max: 52 } : Q ? { x: 480, y: 66, w: 740, h: 58, max: 42 } : { x: 800, y: 64, w: 1360, h: 58, max: 46 }; ot.fuente = FN; ot.peso = 800; ot.alinear = "left"; ot.color = TINTA; ot.inter = 1.12; T.frase(c, e.titulo, ot); sello(V ? 88 : Q ? 72 : 80, ot.y, V ? 66 : 54); c.restore();
        var kx = T.suave(e.kl(e.i, 0.7, e.i === 1 ? 0.4 : 0.1)); o = { x: V ? 450 : Q ? 450 : 800, y: V ? 1268 : Q ? 782 : 795, w: V ? 780 : Q ? 800 : 1440, h: V ? 220 : Q ? 160 : 130, max: V ? 86 : Q ? 66 : 82, fuente: FN, peso: 800, inter: 1.18 }; q = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, o)); c.save(); c.beginPath(); c.rect(q.x - 20, q.y - 20, (q.w + 40) * kx, q.h + 40); c.clip(); T.frase(c, e.txt, Object.assign({ color: TINTA }, o)); c.restore();
      }
    }
  });
})();
