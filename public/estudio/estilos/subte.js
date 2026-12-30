/* Mapa de subte · ¿Por dónde pasa lo que comés? Un plano de red impreso: la línea roja es el tubo digestivo y la azul, la sangre. */
(function () {
  var T = MybMotor.T, FN = "Hind", N = "#1b1b1b", B = "#ffffff", ROJO = "#e2231a", AZUL = "#0072bc", AMA = "#f5b400";

  /* recorrido con codos redondeados y largo acumulado */
  function ruta(p, r) {
    var o = [p[0], p[1]], i, n = p.length;
    for (i = 2; i < n - 2; i += 2) {
      var ax = p[i - 2] - p[i], ay = p[i - 1] - p[i + 1], bx = p[i + 2] - p[i], by = p[i + 3] - p[i + 1], a = Math.hypot(ax, ay), b = Math.hypot(bx, by), q = Math.min(r, a / 2, b / 2);
      for (var j = 0; j <= 8; j++) o.push(T.bz(p[i] + ax / a * q, p[i], p[i] + bx / b * q, j / 8), T.bz(p[i + 1] + ay / a * q, p[i + 1], p[i + 1] + by / b * q, j / 8));
    }
    o.push(p[n - 2], p[n - 1]); var l = [0]; for (i = 2; i < o.length; i += 2) l.push(l[l.length - 1] + Math.hypot(o[i] - o[i - 2], o[i + 1] - o[i - 1]));
    return { p: o, l: l, L: l[l.length - 1] };
  }
  function en(r, s) { s = T.clamp(s, 0, r.L); var i = 1; while (i < r.l.length - 1 && r.l[i] < s) i++; var k = (s - r.l[i - 1]) / (r.l[i] - r.l[i - 1] || 1), p = r.p, j = i * 2; return { x: T.lerp(p[j - 2], p[j], k), y: T.lerp(p[j - 1], p[j + 1], k), a: Math.atan2(p[j + 1] - p[j - 1], p[j] - p[j - 2]) }; }
  /* largo recorrido hasta el punto más cercano a (x, y), buscando desde s0 */
  function hasta(r, x, y, s0) { var m = 1e9, o = 0; for (var s = s0 || 0; s <= r.L; s += 4) { var q = en(r, s), d = Math.hypot(q.x - x, q.y - y); if (d < m - 0.01) { m = d; o = s; } } return o; }

  var RED = ruta([110, 160, 560, 160, 700, 300, 700, 520, 800, 620, 1090, 620, 1180, 710, 1180, 1070, 1150, 1100, 1090, 1100, 1060, 1070, 1060, 830, 1030, 800, 970, 800, 940, 830, 940, 1070, 910, 1100, 850, 1100, 820, 1070, 820, 830, 790, 800, 730, 800, 700, 830, 700, 1070, 670, 1100, 520, 1100, 440, 1180, 440, 1230, 510, 1300, 780, 1300, 830, 1250, 1090, 1250, 1140, 1300, 1480, 1300, 1580, 1200, 1580, 1140, 1640, 1080, 1790, 1080], 34);
  var SAN = ruta([640, 950, 1440, 950, 1530, 860, 1800, 860], 34), HIG = ruta([1540, 580, 1340, 580, 1180, 740], 34);
  var S = { boca: 0, esof: hasta(RED, 700, 400), est: hasta(RED, 950, 620), duo: hasta(RED, 1180, 745), comb: [], ciego: hasta(RED, 560, 1100, 2000), fin: RED.L };
  [1180, 1060, 940, 820, 700].forEach(function (x) { S.comb.push(hasta(RED, x, 950, S.duo)); });
  S.colon = hasta(RED, 960, 1250, S.ciego);
  var CUERPO = [170, -190, 120, -60, 40, 50, 112, 84, 84, 160, 112, 214, 104, 300, 180, 350, 420, 350, 470, 400, 470, 470, 330, 560, 270, 680, 270, 1330, 360, 1410, 1760, 1410, 1880, 1290, 1880, 620, 1720, 460, 1000, 460, 900, 380, 900, 0, 720, -190];

  /* íconos blancos en una placa negra, 64 × 64 */
  var ICONO = {
    boca: function (c) { T.F(c, function (k) { k.moveTo(9, 31); k.quadraticCurveTo(22, 14, 32, 21); k.quadraticCurveTo(42, 14, 55, 31); k.quadraticCurveTo(32, 62, 9, 31); }, B); T.F(c, function (k) { k.moveTo(17, 31); k.quadraticCurveTo(32, 26, 47, 31); k.quadraticCurveTo(32, 44, 17, 31); }, N); T.F(c, T.R(25, 29, 14, 5), B); },
    est: function (c) { T.F(c, function (k) { k.moveTo(22, 8); k.lineTo(30, 8); k.quadraticCurveTo(31, 18, 36, 18); k.bezierCurveTo(58, 14, 60, 42, 44, 52); k.bezierCurveTo(32, 60, 22, 48, 18, 56); k.lineTo(10, 54); k.bezierCurveTo(12, 38, 26, 42, 27, 34); k.bezierCurveTo(27, 24, 22, 22, 22, 8); }, B); c.strokeStyle = N; c.lineWidth = 2.6; c.beginPath(); c.moveTo(37, 27); c.quadraticCurveTo(46, 32, 41, 42); c.moveTo(45, 24); c.quadraticCurveTo(53, 32, 46, 44); c.stroke(); },
    gota: function (c) { T.F(c, function (k) { k.moveTo(32, 7); k.bezierCurveTo(38, 21, 50, 28, 50, 41); k.bezierCurveTo(50, 63, 14, 63, 14, 41); k.bezierCurveTo(14, 28, 26, 21, 32, 7); }, B); c.strokeStyle = AZUL; c.lineWidth = 4; c.beginPath(); c.arc(32, 40, 11, 0.5, 2.1); c.stroke(); },
    hig: function (c) { T.F(c, function (k) { k.moveTo(7, 26); k.bezierCurveTo(10, 12, 40, 12, 57, 20); k.bezierCurveTo(60, 32, 42, 34, 36, 42); k.bezierCurveTo(28, 54, 10, 54, 8, 42); k.closePath(); }, B); T.L(c, [32, 16, 34, 28, 28, 44], N, 2.6); T.F(c, T.E(39, 45, 5, 8, -0.5), B); },
    reloj: function (c) { T.F(c, T.C(32, 32, 23), B); T.L(c, [32, 32, 32, 17], N, 4); T.L(c, [32, 32, 43, 38], N, 4); }
  };
  function placa(c, id, x, y, lado, color) { c.save(); c.translate(x - lado / 2, y - lado / 2); c.scale(lado / 64, lado / 64); T.F(c, T.R(0, 0, 64, 64, 9), color || N); ICONO[id](c); c.restore(); }
  function reloj(c, x, y, r, hora, sector) {
    T.F(c, T.C(x, y + 5, r + 9), "rgba(0,0,0,.18)"); T.F(c, T.C(x, y, r + 9), N); T.F(c, T.C(x, y, r), B);
    if (sector) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * 0.93, sector[0] / 12 * T.TAU - T.TAU / 4, sector[1] / 12 * T.TAU - T.TAU / 4); c.fillStyle = "rgba(226,35,26,.22)"; c.fill(); }
    for (var i = 0; i < 12; i++) { var a = i / 12 * T.TAU, q = i % 3 ? 0.84 : 0.74; T.L(c, [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, x + Math.cos(a) * r * q, y + Math.sin(a) * r * q], N, i % 3 ? r * 0.035 : r * 0.07); }
    c.lineCap = "butt"; var h = hora / 12 * T.TAU, m = hora * T.TAU; T.L(c, [x - Math.sin(h) * r * 0.12, y + Math.cos(h) * r * 0.12, x + Math.sin(h) * r * 0.52, y - Math.cos(h) * r * 0.52], N, r * 0.11); T.L(c, [x - Math.sin(m) * r * 0.16, y + Math.cos(m) * r * 0.16, x + Math.sin(m) * r * 0.8, y - Math.cos(m) * r * 0.8], N, r * 0.07); T.F(c, T.C(x, y, r * 0.1), ROJO); c.lineCap = "round";
  }

  MybMotor.registrar("subte", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, rojo = e.ac(ROJO), t = e.t;
      /* dónde va el tren */
      var s1 = T.lerp(S.boca, S.est, T.suave(e.kl(1, 2.1, 0.15)) * 0.98 + 0.02 * e.kl(1, 2.25)), s = s1;
      if (e.i === 0) s = -330 + 330 * e.k(0, 1.3, 0.2);
      if (e.i === 2) { var q = e.kl(2, 3.4, 0.1) * 6, n = Math.min(5, Math.floor(q)), par = [S.est].concat(S.comb, [S.ciego - 60]), f = T.clamp((q - n) / (n ? 0.78 : 0.95)); s = T.lerp(par[n], par[n + 1], f * f * (3 - 2 * f)); if (e.kl(2, 3.4, 0.1) >= 1) s = S.ciego - 60; }
      if (e.i === 3) s = T.lerp(S.ciego - 60, S.fin - 60, T.lerp(e.kl(3, 3.5), T.suave(e.kl(3, 3.5)), 0.5));
      var tren = en(RED, s);
      /* cámara */
      var ab = { x: 0, y: V ? 236 : Q ? 96 : 104, w: W, h: V ? 890 : Q ? 566 : 632 }, cx = W / 2, cy = ab.y + ab.h / 2;
      var K = V ? [[330, -85, 1.3], [640, 520, 0.84], [1220, 830, 0.68], [955, 700, 0.455]] : Q ? [[362, -76, 1.15], [650, 402, 0.8], [1230, 830, 0.72], [950, 726, 0.41]] : [[486, -16, 1.25], [800, 395, 0.93], [1080, 815, 0.9], [960, 732, 0.475]];
      /* en el título el plano se ve por debajo del cartel */
      var cam = K[0].slice(), i; for (i = 1; i < 4; i++) { var kc = T.suave(e.kl(i, i === 3 ? 2.6 : 1.5, i === 3 ? 0.35 : 0)); cam = cam.map(function (v, j) { return T.lerp(v, K[i][j], kc); }); }
      if (e.i === 1) { var sig = Math.sin(T.clamp(e.lt / 2.3) * Math.PI) * 0.35; cam[0] = T.lerp(cam[0], tren.x, sig); cam[1] = T.lerp(cam[1], tren.y, sig * 0.6); }
      var z = cam[2], X = function (x) { return (x - cam[0]) * z + cx; }, Y = function (y) { return (y - cam[1]) * z + cy; };

      c.fillStyle = B; c.fillRect(0, 0, W, H);
      c.save(); c.translate(cx, cy); c.scale(z, z); c.translate(-cam[0], -cam[1]);
      /* zonas y cuadrícula del plano */
      T.F(c, T.P(CUERPO), "#eceae5"); c.save(); c.beginPath(); T.P(CUERPO)(c); c.clip();
      T.F(c, T.P([860, 500, 1010, 500, 1100, 560, 1100, 690, 1030, 760, 880, 760, 800, 700, 800, 560]), "#f8d9d4"); T.F(c, T.P([620, 780, 1220, 780, 1260, 820, 1260, 1090, 1220, 1130, 620, 1130, 580, 1090, 580, 820]), "#f8e3df"); T.F(c, T.P([1320, 390, 1700, 390, 1800, 480, 1800, 560, 1700, 640, 1500, 640, 1320, 540]), "#dcdad4");
      c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3; c.beginPath(); for (i = -2; i < 12; i++) { c.moveTo(-100, i * 180); c.lineTo(2000, i * 180); c.moveTo(i * 180, -300); c.lineTo(i * 180, 1500); } c.stroke(); c.restore();
      T.S(c, T.P(CUERPO), "#d6d3cc", 4);

      /* líneas: lo que falta recorrer, en rosa; lo recorrido, a pleno */
      var traza = function (r, a, b, color, w) { c.beginPath(); var A = en(r, a), D = en(r, b), i; c.moveTo(A.x, A.y); for (i = 1; i < r.l.length; i++) if (r.l[i] > a && r.l[i] < b) c.lineTo(r.p[i * 2], r.p[i * 2 + 1]); c.lineTo(D.x, D.y); c.strokeStyle = color; c.lineWidth = w; c.stroke(); };
      var kH = e.k(2, 0.9, 0.05), kS = e.k(2, 1, 0.2);
      if (kH > 0) { traza(HIG, 0, HIG.L * kH, B, 34); traza(HIG, 0, HIG.L * kH, N, 24); }
      traza(RED, 0, RED.L, B, 38); traza(RED, 0, RED.L, T.mezcla(B, rojo, 0.26), 26);
      var fin = e.i === 3 ? S.fin : 0, hechoS = Math.max(0, s); traza(RED, 0, hechoS, rojo, 26);
      /* flechitas que corren por lo ya andado */
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 4.5; for (var u = (t * 60) % 88; u < hechoS - 170; u += 88) { var g = en(RED, u), nr = 1; if (g) { c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.beginPath(); c.moveTo(-4, -6); c.lineTo(3, 0); c.lineTo(-4, 6); c.stroke(); c.restore(); } }
      if (kS > 0) { traza(SAN, 0, SAN.L * kS, B, 38); traza(SAN, 0, SAN.L * kS, AZUL, 26); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 4.5; for (u = (t * 130) % 74; u < SAN.L * kS - 20; u += 74) { g = en(SAN, u); c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.beginPath(); c.moveTo(-4, -6); c.lineTo(3, 0); c.lineTo(-4, 6); c.stroke(); c.restore(); } }

      /* estaciones */
      var est = function (x, y, r, k, w) { if (k <= 0) return; k = T.rebote(k); T.F(c, T.C(x, y, (r + (w || 7)) * k), N); T.F(c, T.C(x, y, r * k), B); };
      est(110, 160, 17, 1); est(700, 400, 13, T.clamp((s - S.esof + 160) / 80)); est(560, 1100, 13, T.clamp((s - S.ciego + 200) / 90)); est(960, 1250, 13, T.clamp((s - S.colon + 160) / 80));
      var late = e.i === 1 && s >= S.est - 4 ? Math.abs(Math.sin(t * 5)) * 3 : 0; est(950, 620, 25 + late, T.clamp((s - S.est + 260) / 90), 9);
      if (kH > 0) { est(1540, 580, 17, kH); est(1180, 745, 17, 1); }
      S.comb.forEach(function (sc, i) { var k = T.clamp(e.kl(2, 0.35, 0.35 + i * 0.12)); est([1180, 1060, 940, 820, 700][i], 950, 17, k, 8); });
      if (kS > 0.9) est(1800, 860, 17, e.kl(2, 0.4, 1)); est(1790, 1080, 22, T.clamp((s - S.colon) / 90), 9);

      /* lo que se absorbe: baja del tren en cada combinación y sigue por la azul */
      if (e.i >= 2) S.comb.forEach(function (sc, i) {
        var t0 = e.pasos[2].ini + 0.1 + (i + 0.78) * 3.4 / 6, x0 = [1180, 1060, 940, 820, 700][i], sa = hasta2(x0);
        for (var j = 0; j < 9; j++) { var d = t - t0 - j * 0.1; if (d < 0) continue; var sg = sa + d * 330 - 10; if (sg > SAN.L) continue; var g = en(SAN, sg), pop = T.sal(d / 0.25); T.F(c, T.C(g.x, g.y + (T.azar(i * 9 + j) - 0.5) * 6, 9.5 * pop), N); T.F(c, T.C(g.x, g.y + (T.azar(i * 9 + j) - 0.5) * 6, 7 * pop), AMA); }
      });
      /* tren de tres coches con la comida adentro */
      var resto = e.i < 2 ? 1 : e.i === 2 ? 1 - T.clamp(e.kl(2, 3.4, 0.1) * 6 - 0.7, 0, 5) / 5 * 0.85 : 0.15;
      for (var k = 2; k >= 0; k--) {
        var sc = s - k * 62, p = en(RED, Math.max(0, sc)); if (sc < 0) p = { x: 110 + sc, y: 160, a: 0 };
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); T.F(c, T.R(-29, -19, 58, 42, k ? 9 : 14), "rgba(0,0,0,.22)"); T.F(c, T.R(-29, -21, 58, 42, k ? 9 : 14), N); T.F(c, T.R(-25, -17, 50, 34, k ? 6 : 11), B); T.F(c, T.R(-25, 9, 50, 5), rojo); T.F(c, T.R(-25, -14, 50, 5), rojo);
        if (k === 0) T.F(c, T.R(16, -8, 8, 16, 3), N);
        for (j = 0; j < 4; j++) if ((k * 4 + j) / 12 < resto) { T.F(c, T.C(-17 + j * (k ? 11.5 : 9.5), (j % 2 ? 2.6 : -2.6) + Math.sin(t * 9 + j + k) * 0.7, 5), j % 3 === 1 ? "#6aa84f" : AMA); }
        c.restore();
      }
      c.restore();

      /* nombres: siempre del mismo tamaño en pantalla */
      var tn = V ? 34 : Q ? 30 : 36, nom = function (s, x, y, ali, k, tam, color) { if (k <= 0) return; c.save(); c.globalAlpha = k; T.tipo(c, tam || tn, FN, 700); c.textAlign = ali; c.textBaseline = "middle"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,255,255,.92)"; c.lineWidth = 9; c.strokeText(s, X(x), Y(y)); c.fillStyle = color || N; c.fillText(s, X(x), Y(y)); c.restore(); };
      var lejos = T.suave(e.kl(3, 1.2, 0.9)), cerca = 1 - lejos;
      nom("Boca", 110, 160 + 62 / z, "center", 1); placa(c, "boca", X(110) - (V ? 0 : Q ? 56 : 62) * T.suave(e.kl(3, 1.2, 0.5)), Y(160) - 70 * (V ? 1 : 1 - T.suave(e.kl(3, 1.2, 0.5))), 72);
      nom("Esófago", 700 + 44 / z, 400, "left", T.clamp((s - S.esof + 200) / 100) * cerca);
      nom("Estómago", 950, 620 + (V || Q ? 66 : 62) / z, "center", T.clamp((s - S.est + 260) / 100));
      var kp = T.clamp((s - S.est + 260) / 100); if (kp > 0) { c.globalAlpha = kp; placa(c, "est", X(950), Y(620) - 80, 72); c.globalAlpha = 1; }
      if (kH > 0) { placa(c, "hig", X(1540), Y(580) - 72, 72 * T.sal(kH)); nom("Hígado", 1540, 580 + 56 / z, "center", kH); nom("Duodeno", 1180 + 44 / z, 745, "left", kH * cerca); }
      if (kS > 0.6) { var kk = (kS - 0.6) / 0.4; placa(c, "gota", X(1800) - (z < 0.7 ? 0 : z > 0.9 && !V && !Q ? 0 : 0), Y(860) - 72, 72 * kk, AZUL); nom("Sangre", 1800, 860 + 56 / z, "center", kk, tn, AZUL);  }
      nom("Colon", 960, 1250 + 50 / z, "center", T.clamp((s - S.colon + 160) / 80)); nom("Recto", 1790, 1080 + 58 / z, "center", T.clamp((s - S.colon) / 90));

      /* reloj del estómago: dos a cuatro horas */
      var kr = e.i === 1 ? T.rebote(e.kl(1, 0.45, 2.05)) : e.i === 2 ? 1 - e.k(2, 0.35) : 0, R0 = V ? 118 : Q ? 84 : 122;
      if (kr > 0) { var h = T.lerp(0, 4, T.suave(e.kl(1, 1.35, 2.3))), rx = V ? X(950) - 20 : X(950) + (Q ? 215 : 330), ry = V ? Y(620) + 250 : Y(620) - (Q ? 60 : 90); c.save(); c.translate(rx, ry); c.scale(kr, kr); reloj(c, 0, 0, R0, h, [2, Math.max(2, h)]); c.restore(); }
      /* reloj de la terminal: el viaje lento */
      var k4 = T.rebote(e.kl(3, 0.45, 1.1)); if (k4 > 0) { c.save(); c.translate(V ? X(1700) : Q ? X(1785) : X(1790) + 190, V ? Y(1080) + 150 : Q ? Y(215) : Y(1080)); c.scale(k4, k4); reloj(c, 0, 0, V ? 74 : Q ? 58 : 80, e.lt * 5.5); c.restore(); }

      /* cabecera del plano */
      if (e.i > 0) {
        var kc0 = e.k(1, 0.5, 0.15), hc = V ? 236 : Q ? 92 : 100; c.save(); c.translate(0, -(1 - kc0) * hc); c.fillStyle = B; c.fillRect(0, 0, W, hc); c.fillStyle = N; c.fillRect(0, hc - 5, W, 5);
        T.frase(c, e.titulo, { x: V || Q ? W / 2 : 550, y: V ? 182 : hc / 2, w: V || Q ? W - 100 : 1000, h: 70, max: V ? 52 : 52, fuente: FN, peso: 700, color: N, alinear: "left" });
        var tx = W - 50; if (!V && !Q) [["sangre", AZUL], ["digestiva", rojo]].forEach(function (l) { T.texto(c, l[0], tx, hc / 2 + 2, 30, FN, N, 600, "right"); tx -= c.measureText(l[0]).width + 16; T.L(c, [tx - 54, hc / 2 - 2, tx, hc / 2 - 2], l[1], 13); T.F(c, T.C(tx - 27, hc / 2 - 2, 9), N); T.F(c, T.C(tx - 27, hc / 2 - 2, 5.5), B); tx -= 92; });
        c.restore();
        /* cartel de andén: la leyenda */
        var k5 = e.k(e.i, 0.45, 0.05), yb = V ? 1126 : Q ? 662 : 736, hb = V ? 274 : H - yb; c.save(); c.translate(0, e.i === 1 ? (1 - k5) * (H - yb) : 0); c.fillStyle = N; c.fillRect(0, yb, W, hb); c.fillStyle = rojo; c.fillRect(0, yb, W, 16);
        var tz = { x: W / 2 + (V ? 0 : 0), y: yb + 16 + (hb - 16) / 2 + 4, w: W - (V ? 110 : Q ? 100 : 190), h: hb - (V ? 60 : 50), max: V ? 92 : Q ? 78 : 86, fuente: FN, peso: 700, inter: 1.08, color: B, alinear: "left" };
        c.beginPath(); c.rect(0, yb + 16, W, hb - 16); c.clip(); c.translate(0, (1 - k5) * 90); c.globalAlpha = k5; T.frase(c, e.txt, tz); c.restore();
        /* avance: puntos de la línea sobre la franja */
        c.fillStyle = B; var av = W * (e.i - 1 + e.kl(e.i, e.dur)) / 3; T.F(c, T.C(av, yb + 8, 13), N); T.F(c, T.C(av, yb + 8, 8), B);
      }
      /* cartel de estación con el título */
      var sale = T.suave(e.kl(1, 0.5)); if (sale < 1) {
        var k0 = e.k(0, 0.6), cw = V ? 800 : Q ? 800 : 1280, ch = V ? 520 : Q ? 380 : 360, cxT = W / 2, cyT = V ? 470 : Q ? 270 : 268;
        c.save(); c.translate(0, -(1 - k0) * 500 - sale * (cyT + ch)); [-1, 1].forEach(function (l) { T.F(c, T.R(cxT + l * cw * 0.34 - 9, -200, 18, cyT - ch / 2 + 210), "#8d8d8d"); T.F(c, T.R(cxT + l * cw * 0.34 - 9, -200, 6, cyT - ch / 2 + 210), "#c9c9c9"); });
        T.F(c, T.R(cxT - cw / 2, cyT - ch / 2 + 12, cw, ch, 14), "rgba(0,0,0,.2)"); T.F(c, T.R(cxT - cw / 2, cyT - ch / 2, cw, ch, 14), N); c.save(); c.beginPath(); T.R(cxT - cw / 2, cyT - ch / 2, cw, ch, 14)(c); c.clip(); c.fillStyle = rojo; c.fillRect(cxT - cw / 2, cyT - ch / 2, cw, 46); T.F(c, T.P([cxT + cw * 0.2, cyT - ch / 2, cxT + cw * 0.36, cyT - ch / 2, cxT + cw * 0.12, cyT + ch / 2, cxT - cw * 0.04, cyT + ch / 2]), "rgba(255,255,255,.05)"); c.restore(); T.S(c, T.R(cxT - cw / 2 + 5, cyT - ch / 2 + 5, cw - 10, ch - 10, 10), "rgba(255,255,255,.22)", 2.5);
        T.frase(c, e.titulo, { x: cxT, y: cyT + 28, w: cw - 120, h: ch - 100, max: V ? 128 : 136, fuente: FN, peso: 700, inter: 1.02, color: B, alinear: "left" }); c.restore();
      }
    }
  });
  function hasta2(x) { return x - 640; }
})();
