/* Memphis · ¿Cómo combinar colores? */
(function () {
  var T = MybMotor.T, FN = "Rubik Mono One", FT = "Rubik", N = "#14110f", CREMA = "#f8f1e2", PI = Math.PI;

  function hsl(h, s, l) { h = ((h % 360) + 360) % 360; var a = s * Math.min(l, 1 - l), f = function (n) { var k = (n + h / 30) % 12; return (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255; }; return T.hex([f(0), f(8), f(4)]); }
  function matiz(hex) { var c = T.rgb(hex), r = c[0], g = c[1], b = c[2], M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m || 1; return 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4); }

  /* ── tramas del movimiento: puntos, rayas, gusanitos, cuadrícula ── */
  function trama(c, tipo, x, y, w, h, color, u) {
    u = u || 1; c.fillStyle = color; c.strokeStyle = color; c.lineCap = "round"; var i, j, n = 0;
    if (tipo === "puntos") for (j = 0; j * 22 * u < h + 20; j++) for (i = 0; i * 22 * u < w + 20; i++) T.F(c, T.C(x + (i + (j % 2) / 2) * 22 * u, y + j * 22 * u + 8, 4.6 * u), color);
    else if (tipo === "rayas") { for (i = -h; i < w + h; i += 30 * u) T.F(c, T.P([x + i, y, x + i + 15 * u, y, x + i + 15 * u - h * 0.5, y + h, x + i - h * 0.5, y + h]), color); }
    else if (tipo === "verticales") { for (i = 0; i < w; i += 32 * u) T.F(c, T.R(x + i, y, 16 * u, h), color); }
    else if (tipo === "gusanos") { c.lineWidth = 5.5 * u; for (j = 0; j * 30 * u < h + 30; j++) for (i = 0; i * 34 * u < w + 34; i++, n++) { var a = T.azar(n * 3 + 7) * 6.3; c.save(); c.translate(x + (i + (j % 2) * 0.5) * 34 * u, y + j * 30 * u + 6); c.rotate(a); c.beginPath(); c.moveTo(-11 * u, 0); c.quadraticCurveTo(-5 * u, -11 * u, 0, 0); c.quadraticCurveTo(5 * u, 11 * u, 11 * u, 0); c.stroke(); c.restore(); } }
    else if (tipo === "cuadros") { c.lineWidth = 3.4 * u; c.beginPath(); for (i = 0; i <= w; i += 24 * u) { c.moveTo(x + i, y); c.lineTo(x + i, y + h); } for (j = 0; j <= h; j += 24 * u) { c.moveTo(x, y + j); c.lineTo(x + w, y + j); } c.stroke(); }
  }
  /* pieza con sombra dura, relleno, trama recortada, cara oscura y contorno grueso */
  function pieza(c, f, color, o) {
    o = o || {}; var s = o.sombra === undefined ? 13 : o.sombra;
    if (s) { c.save(); c.translate(s, s); T.F(c, f, N); T.S(c, f, N, 9); c.restore(); }
    T.F(c, f, color);
    c.save(); c.beginPath(); f(c); c.clip(); if (o.trama) trama(c, o.trama, o.caja[0], o.caja[1], o.caja[2], o.caja[3], o.tinta || N, o.u); if (o.lado) { c.fillStyle = "rgba(20,17,15,.20)"; c.fillRect(o.lado[0], o.lado[1], o.lado[2], o.lado[3]); } c.restore();
    T.S(c, f, N, o.linea || 8);
  }
  function gusano(c, x, y, l, n, color, ancho, t, giro) {
    c.save(); c.translate(x, y); c.rotate(giro || 0); [[N, ancho + 13, 7], [N, ancho + 13, 0], [color, ancho, 0]].forEach(function (q) { c.beginPath(); for (var i = 0; i <= n * 10; i++) { var u = i / 10, px = (u / n) * l, py = Math.sin(u * PI + t) * l / n * 0.62; if (i) c.lineTo(px + q[2], py + q[2]); else c.moveTo(px + q[2], py + q[2]); } c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineJoin = "round"; c.stroke(); }); c.restore();
  }
  function letras(c, txt, o, color, seg) { /* letra con bloque negro detrás que cae una por una */
    return T.frase(c, txt.toUpperCase(), Object.assign({}, o, { letra: function (k, s, x, y, i, tam, an) {
      var q = T.rebote((seg - i * 0.022) / 0.38); if (seg - i * 0.022 <= 0) return; k.save(); k.translate(x + an / 2, y); k.scale(1, q); k.rotate((1 - q) * 0.5); k.textAlign = "center"; var d = tam * 0.075; k.fillStyle = N; k.strokeStyle = N; k.lineJoin = "round"; k.lineWidth = tam * 0.1; if (color !== N) { k.strokeText(s, d, d); k.fillText(s, d, d); k.strokeText(s, 0, 0); } k.fillStyle = color; k.fillText(s, 0, 0); k.restore(); } }));
  }

  MybMotor.registrar("memphis", {
    fuentes: [FN, FT],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, t = e.t, manda = T.aHex(e.ac("#2f5bff")), h0 = matiz(manda), opuesto = hsl(h0 + 180, 1, 0.58), claro = T.mezcla(manda, "#ffffff", 0.52), hondo = T.mezcla(manda, "#120a3a", 0.42);
      var d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);
      /* escenario: la sala mide 1000 × 640 y se apoya en y = 0 */
      var sx = V ? 450 : Q ? 450 : 800, sy = V ? 1085 : Q ? 672 : 672, es = V ? 0.84 : Q ? 0.74 : 0.93;
      var orden = T.suave((d3 - 0.5) / 0.9);
      if (!V && !Q && e.i < 2) { var corre = T.suave((d1 - 0.05) / 0.7); sx = T.lerp(1130, 800, corre); es = T.lerp(0.86, 0.93, corre); }
      else if (!V && !Q) sx = T.lerp(e.i >= 2 ? T.lerp(800, 590, T.suave((d2 - 0.1) / 0.7)) : 800, 620, orden);
      if (V && e.i >= 2) { var baja = T.suave((d2 - 0.1) / 0.7) ; es = T.lerp(0.84, 0.72, baja); }
      if (Q && e.i >= 2) { es = T.lerp(0.74, 0.56, T.suave((d2 - 0.1) / 0.7)); sx = T.lerp(450, 300, T.suave((d2 - 0.1) / 0.7)); }

      /* color de cada parte: caos → manda uno → un toque del opuesto → descanso */
      var origen = [0, -330];
      var ola = d1 > 0 ? (d1 - 0.35) * 900 : -1;
      function col(caos, uno, dos, tres, x, y, tarda) {
        var r = Math.hypot(x - origen[0], y - origen[1]), k = d1 > 0 ? T.clamp((ola - r) / 60) : 0, a = T.mezcla(caos, uno, k);
        if (dos && d2 > 0) a = T.mezcla(a, dos, T.clamp((d2 - 1.75 - (tarda || 0)) / 0.12));
        if (tres && d3 > 0) a = T.mezcla(a, tres, T.clamp((d3 - 0.35 - (x + 560) / 1500) / 0.15));
        return a;
      }
      function salto(x, y, tarda, esDos) { /* golpe cuando le llega el color */
        var r = Math.hypot(x - origen[0], y - origen[1]), s = d1 - 0.35 - r / 900; if (esDos && d2 > 0) s = d2 - 1.75 - tarda; if (d1 > 1.7 && d2 <= 0) s = (d1 - 1.7 - (x + 400) / 900 * 0.35) % 1.05; return s > 0 && s < 0.4 ? Math.sin(s / 0.4 * PI) * 0.12 : 0;
      }

      /* ── pared ── */
      var pared = "#ffc9dc", piso = "#8fe0cf";
      c.fillStyle = pared; c.fillRect(0, 0, e.W, e.H);
      var diag = function (k) { k.moveTo(e.W * 0.62, 0); k.lineTo(e.W, 0); k.lineTo(e.W, e.H); k.lineTo(e.W * 0.36, e.H); k.closePath(); };
      T.F(c, diag, "#ffe27a");
      var R = Math.hypot(e.W, e.H);
      function mancha(k, x, y, r) { k.moveTo(x + r, y); for (var i = 1; i <= 72; i++) { var a = i / 72 * T.TAU, q = r + (i % 2 ? 34 : -10) * Math.min(1, r / 200); k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); }
      if (d1 > 0.2 && d1 < 3.8 || d2 > 0) { var rr = T.sal((d1 - 0.2) / 1.3) * R * 1.05; c.save(); c.beginPath(); mancha(c, sx, sy - 330 * es, rr); if (rr < R) { c.strokeStyle = N; c.lineWidth = 20; c.stroke(); } c.clip(); c.fillStyle = manda; c.fillRect(0, 0, e.W, e.H); c.restore(); }
      if (d3 > 0) { var av = T.suave((d3 - 0.15) / 1.0) * (e.W + 400) - 200, z = []; for (var i = 0; i <= 18; i++) z.push(av + (i % 2 ? 60 : 0), i * e.H / 18); c.save(); c.beginPath(); c.moveTo(-50, 0); for (i = 0; i < z.length; i += 2) c.lineTo(z[i], z[i + 1]); c.lineTo(-50, e.H); c.closePath(); c.strokeStyle = N; c.lineWidth = 18; if (av < e.W + 60) c.stroke(); c.clip(); c.fillStyle = CREMA; c.fillRect(0, 0, e.W, e.H); c.restore(); }
      /* confeti de la pared: se reduce cuando se ordena */
      for (i = 0; i < 62; i++) {
        var px = T.azar(i * 3 + 1) * e.W, py = T.azar(i * 3 + 2) * e.H * 0.98, ap = (i % 5 && d3 > 0) ? 1 - T.clamp((d3 - 0.2 - px / e.W * 0.8) / 0.2) : 1; if (ap <= 0 || d3 > 0.9 && (V ? py > 330 && py < 640 : px > e.W * 0.6)) continue;
        var cc = d1 > 0.6 ? (d3 > 0 && ap === 1 ? manda : claro) : ["#2f5bff", "#ff5c39", "#14110f", "#12b5a0"][i % 4]; if (i % 4 === 2) cc = N;
        c.save(); c.translate(px, py); c.rotate(T.azar(i) * 6 + Math.sin(t * 1.6 + i) * 0.35); c.scale(ap, ap);
        if (i % 4 === 0) T.F(c, T.P([-13, 11, 13, 11, 0, -13]), cc); else if (i % 4 === 1) { c.beginPath(); c.moveTo(-24, 0); c.lineTo(-8, -14); c.lineTo(8, 8); c.lineTo(24, -8); c.strokeStyle = cc; c.lineWidth = 7; c.stroke(); } else if (i % 4 === 2) T.F(c, T.R(-15, -3.5, 30, 7, 3), cc); else T.S(c, T.C(0, 0, 10), cc, 6);
        c.restore();
      }
      /* ── piso de terrazo ── */
      var suelo = d1 > 0 ? T.mezcla(piso, hondo, T.clamp((d1 - 0.5) / 0.3)) : piso; suelo = d3 > 0 ? T.mezcla(suelo, "#ffffff", T.clamp((d3 - 0.7) / 0.3)) : suelo;
      c.fillStyle = suelo; c.fillRect(0, sy, e.W, e.H - sy);
      for (i = 0; i < 90; i++) { var qx = T.azar(i * 5 + 2) * e.W, qy = sy + 14 + T.azar(i * 5 + 3) * (e.H - sy - 14), ts = 7 + T.azar(i + 4) * 12; T.F(c, T.P([qx - ts, qy, qx - ts * 0.2, qy - ts * 0.7, qx + ts, qy - ts * 0.1, qx + ts * 0.3, qy + ts * 0.6]), d3 > 0.8 ? [claro, N, "#d9cfba", manda][i % 4] : d1 > 0.6 ? [claro, N, manda][i % 3] : ["#ff5c39", "#ffffff", N, "#ffd32a", "#2f5bff"][i % 5]); }
      c.fillStyle = N; c.fillRect(0, sy - 5, e.W, 10);

      /* ── sala ── */
      c.save(); c.translate(sx, sy); c.scale(es, es);
      function poner(x, y, giro, tarda, dos, fn) { var caos = 1 - orden, s = salto(x, y - 150, tarda || 0, dos), ent = T.rebote((e.t - 0.1 - Math.abs(x) / 2200) / 0.6); if (e.t < 0.1 + Math.abs(x) / 2200) return; c.save(); c.translate(x, y); c.rotate(giro * caos + Math.sin(t * 2.2 + x) * 0.006); c.scale((1 + s) * 1, (1 - s * 0.6) * ent); fn(); c.restore(); }
      var x1 = T.lerp(-330, -350, orden), x2 = 0, x3 = T.lerp(350, 345, orden);
      /* cuadro colgado */
      poner(T.lerp(-235, -350, orden), T.lerp(-500, -470, orden), -0.14, 0, false, function () {
        pieza(c, T.R(-105, -80, 210, 160), col("#ffffff", claro, null, "#ffffff", -235, -500)); pieza(c, T.C(-28, 6, 44), col("#ff5c39", manda, null, manda, -235, -500), { sombra: 0, linea: 7 }); pieza(c, T.P([4, 52, 80, 52, 42, -24]), col("#12b5a0", hondo, opuesto, null, -235, -500, 0.25), { sombra: 0, linea: 7 });
      });
      /* sillón */
      poner(x1, 0, 0.035, 0, false, function () {
        [-105, 105].forEach(function (q) { pieza(c, T.C(q, -20, 21), N, { sombra: 0 }); });
        pieza(c, function (k) { k.moveTo(-120, -120); k.lineTo(-120, -245); k.arc(0, -245, 120, PI, 0); k.lineTo(120, -120); k.closePath(); }, col("#ff5c39", manda, null, manda, -330, -245), { trama: "gusanos", caja: [-125, -370, 250, 260], tinta: d1 > 0.9 ? T.mezcla(manda, "#ffffff", 0.75) : N, u: 1.05 });
        pieza(c, T.R(-128, -140, 256, 92, 14), col("#ffd32a", claro, null, claro, -330, -110));
        pieza(c, T.R(-60, -236, 120, 100, 20), col("#c9a4ff", hondo, opuesto, null, -330, -190, 0), { trama: "puntos", caja: [-60, -236, 120, 100], u: 0.9, linea: 7, sombra: 7 });
        [-140, 140].forEach(function (q) { pieza(c, T.R(q - 42, -205, 84, 165, 42), col("#12b5a0", manda, null, manda, -330 + q, -120)); T.S(c, T.C(q, -163, 20), N, 7); T.F(c, T.C(q, -163, 7), N); });
      });
      /* biblioteca tótem */
      poner(x2, 0, -0.03, 0, false, function () {
        pieza(c, T.R(-135, -62, 270, 62), CREMA, { trama: "verticales", caja: [-135, -62, 270, 62] });
        pieza(c, T.R(-44, -232, 88, 170), col("#ff8ab8", manda, null, manda, 0, -150), { trama: "puntos", caja: [-44, -232, 88, 170], tinta: "#ffffff" });
        pieza(c, T.P([-198, -258, -160, -258, -232, -398, -270, -398]), col("#ffd32a", hondo, null, hondo, -210, -330)); pieza(c, T.P([198, -258, 160, -258, 232, -398, 270, -398]), col("#c9a4ff", hondo, null, hondo, 210, -330));
        pieza(c, T.R(-205, -260, 410, 30), col("#12b5a0", claro, null, "#ffffff", 0, -245));
        pieza(c, T.C(0, -330, 68), col("#ff5c39", manda, null, manda, 0, -330)); T.S(c, T.C(0, -330, 38), N, 7);
        pieza(c, T.R(-118, -346, 26, 84), col("#ffffff", claro, null, "#ffffff", -110, -300), { sombra: 0, linea: 6 }); pieza(c, T.R(-146, -330, 26, 68), col("#2f5bff", hondo, opuesto, null, -130, -300, 0.4), { sombra: 0, linea: 6 });
        pieza(c, T.P([92, -262, 150, -262, 138, -318, 104, -318]), col("#ffd32a", claro, null, CREMA, 120, -290), { sombra: 0, linea: 6 }); T.L(c, [121, -322, 116, -350, 98, -366], N, 7); T.L(c, [121, -322, 126, -356, 146, -372], N, 7);
        pieza(c, T.R(-275, -426, 550, 30), col("#ffd32a", claro, null, "#ffffff", 0, -410));
        pieza(c, T.P([-185, -428, -75, -428, -130, -522]), col("#12b5a0", manda, null, manda, -130, -470), { trama: "rayas", caja: [-190, -525, 120, 100], tinta: "rgba(255,255,255,.85)", u: 0.8 });
        pieza(c, T.R(10, -470, 110, 42), col("#ff8ab8", hondo, null, "#ffffff", 60, -450), { trama: "cuadros", caja: [10, -470, 110, 42] }); pieza(c, T.C(190, -468, 40), col("#2f5bff", claro, null, claro, 190, -468));
      });
      /* lámpara */
      poner(x3, 0, 0.06, 0.12, true, function () {
        pieza(c, function (k) { k.arc(0, -4, 78, PI, 0); k.closePath(); }, col("#ffd32a", hondo, null, hondo, 350, -40), { trama: "verticales", caja: [-80, -84, 160, 84], tinta: "rgba(255,255,255,.9)" });
        c.beginPath(); c.moveTo(0, -84); c.lineTo(46, -140); c.lineTo(-46, -205); c.lineTo(46, -270); c.lineTo(-46, -335); c.lineTo(0, -385); c.strokeStyle = N; c.lineWidth = 32; c.lineJoin = "miter"; c.stroke(); c.strokeStyle = col("#ff5c39", claro, null, "#ffffff", 350, -240); c.lineWidth = 16; c.stroke();
        var luz = T.clamp((d2 - 2.1) / 0.3) * (0.85 + 0.15 * Math.sin(t * 4)); if (luz > 0) { c.save(); if (d3 < 0.6) c.globalCompositeOperation = "lighter"; T.F(c, T.P([-120, -392, 120, -392, 250, 0, -250, 0]), T.alfa(opuesto, (d3 < 0.6 ? 0.2 : 0.3) * luz)); c.restore(); }
        pieza(c, T.C(0, -385, 30), "#ffffff", { sombra: 0 }); pieza(c, T.P([-66, -520, 66, -520, 132, -388, -132, -388]), col("#c9a4ff", manda, opuesto, null, 350, -450, 0.12), { trama: "gusanos", caja: [-140, -525, 280, 140], u: 0.95 });
      });
      /* pelota y alfombra de zigzag */
      poner(T.lerp(178, 175, orden), 0, 0, 0.5, true, function () { var rb = Math.abs(Math.sin(t * 3.1)) * 40 * (1 - orden); c.translate(0, -rb); pieza(c, T.C(0, -38, 36), col("#ff5c39", claro, opuesto, null, 178, -38, 0.5), { sombra: 9 }); c.save(); c.beginPath(); c.arc(0, -38, 32, 0, T.TAU); c.clip(); T.L(c, [-40, -60, 0, -30, 40, -62], N, 7); c.restore(); });
      c.restore();

      /* gusanos sueltos en primer plano */
      if (e.i < 3) { var gz = d1 > 0.6 ? claro : "#ff4f9a", gy = V ? 1140 : Q ? 700 : 720; if (e.i === 0) { gusano(c, V ? 40 : e.W - 330, V ? 1290 : e.H - 60, 260, 6, "#ff4f9a", 20, t * 2); } }

      /* ── rueda de color ── */
      if (d2 > 0 && d3 < 0.6) {
        var kr = T.rebote((d2 - 0.15) / 0.55) * (1 - T.suave((d3 - 0.05) / 0.4)), wx = V ? 450 : Q ? 690 : 1290, wy = V ? 494 : Q ? 390 : 372, wr = V ? 142 : Q ? 150 : 205, giro = (1 - T.suave((d2 - 0.2) / 0.9)) * 2.4 - PI / 2;
        if (d2 > 0.15 && kr > 0) {
          c.save(); c.translate(wx, wy); c.scale(kr, kr); T.F(c, T.C(15, 15, wr + 16), N); T.F(c, T.C(0, 0, wr + 14), "#ffffff"); T.S(c, T.C(0, 0, wr + 14), N, 8); c.rotate(giro);
          for (i = 0; i < 12; i++) { var a0 = (i - 0.5) * PI / 6, sal = i === 6 ? T.suave((d2 - 1.15) / 0.25) : 0, ce = T.suave((d2 - 1.1) / 0.3), op = i === 0 || i === 6; c.save(); if (sal) c.translate(-sal * 34, 0); c.beginPath(); c.moveTo(Math.cos(a0 + PI / 12) * wr * 0.34, Math.sin(a0 + PI / 12) * wr * 0.34); c.arc(0, 0, wr * 0.36, a0, a0 + PI / 6); c.arc(0, 0, wr, a0 + PI / 6, a0, true); c.closePath(); c.fillStyle = i === 0 ? manda : i === 6 ? opuesto : hsl(h0 + i * 30, 0.95, 0.58); c.fill(); if (!op) { c.fillStyle = "rgba(255,255,255," + 0.62 * ce + ")"; c.fill(); } c.strokeStyle = N; c.lineWidth = op && ce > 0.5 ? 9 : 5; c.stroke(); c.restore(); }
          var fl = T.suave((d2 - 0.95) / 0.35); if (fl > 0) { c.lineCap = "butt"; T.L(c, [wr * 0.6, 0, T.lerp(wr * 0.6, -wr * 0.44, fl), 0], N, 15); if (fl > 0.9) T.F(c, T.P([-wr * 0.4, -28, -wr * 0.4, 28, -wr * 0.68, 0]), N); T.F(c, T.C(wr * 0.6, 0, 17), N); c.lineCap = "round"; }
          c.restore();
          /* fichas del opuesto que saltan a la sala */
          [[x1, -190, 0], [x3, -450, 0.12], [178, -38, 0.5], [-132, -300, 0.4]].forEach(function (b, j) { var u = T.clamp((d2 - 1.25 - b[2]) / 0.5); if (u <= 0 || u >= 1) return; var ax = wx, ay = wy + wr, bx = sx + b[0] * es, by = sy + b[1] * es, fx = T.lerp(ax, bx, u), fy = T.lerp(ay, by, u) - Math.sin(u * PI) * 150; c.save(); c.translate(fx, fy); c.rotate(u * 9); pieza(c, T.R(-30, -30, 60, 60, 8), opuesto, { sombra: 8 }); c.restore(); });
        }
      }
      /* ── muestrario final ── */
      if (d3 > 0) { var fichas = [[manda, "manda"], [opuesto, "contrasta"], [CREMA, "descansa"]]; fichas.forEach(function (f, j) {
        var k = T.rebote((d3 - 1.35 - j * 0.22) / 0.4); if (d3 < 1.35 + j * 0.22) return; var tam = [1, 0.62, 0.82][j], fx, fy;
        if (V) { fx = [210, 470, 700][j]; fy = 425; } else if (Q) { fx = 705; fy = [215, 390, 555][j]; } else { fx = 1205; fy = [215, 400, 560][j]; }
        c.save(); c.translate(fx, fy); c.scale(k, k); var l = (V ? 180 : Q ? 140 : 190) * tam; pieza(c, T.R(-l / 2, -l / 2, l, l, 10), f[0], { sombra: 11 }); if (V) T.texto(c, f[1], 0, 130, 42, FT, N, 700); else if (Q) T.texto(c, f[1], 0, l / 2 + 32, 34, FT, N, 700); else T.texto(c, f[1], l / 2 + 30, 0, 46, FT, N, 700, "left"); c.restore(); }); }

      /* ── textos ── */
      function globo(b, color, giro, k, px, py) { c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.rotate(giro); c.scale(k, k); c.translate(-b.x - b.w / 2, -b.y - b.h / 2); pieza(c, T.P([b.x - px, b.y - py + 8, b.x + b.w + px + 10, b.y - py, b.x + b.w + px, b.y + b.h + py + 4, b.x - px - 6, b.y + b.h + py]), color, { sombra: 15, linea: 9 }); }
      var o, b;
      if (e.i === 0) {
        o = { x: V ? 450 : Q ? 450 : 352, y: V ? 330 : Q ? 158 : 330, w: V ? 720 : Q ? 740 : 560, h: V ? 300 : Q ? 190 : 420, max: V ? 104 : 88, fuente: FN, peso: 400, inter: 1.12 }; b = T.frase(c, e.titulo.toUpperCase(), Object.assign({ sinDibujar: true }, o));
        globo(b, "#ffd32a", -0.025, T.rebote(e.kl(0, 0.5, 0.15)), 46, 30); letras(c, e.titulo, o, "#ff4f9a", e.lt - 0.35); c.restore(); return;
      }
      o = { x: e.zTitulo.x, y: V ? 205 : 62, w: V ? 760 : 1000, h: V ? 96 : 50, max: V ? 42 : 34, fuente: FN, peso: 400, inter: 1.15 }; b = T.frase(c, e.titulo.toUpperCase(), Object.assign({ sinDibujar: true }, o)); if (!V && !Q) { o.x = 60 + b.w / 2; b.x = 60; }
      globo(b, "#ffd32a", V || Q ? 0 : -0.012, 1, 24, 14); T.frase(c, e.titulo.toUpperCase(), Object.assign({ color: N }, o)); c.restore();
      o = { x: e.zTexto.x, y: V ? 1262 : Q ? 795 : 796, w: V ? 720 : Q ? 740 : 1240, h: V ? 180 : Q ? 110 : 108, max: V ? 66 : Q ? 54 : 62, fuente: FN, peso: 400, inter: 1.14 }; b = T.frase(c, e.txt.toUpperCase(), Object.assign({ sinDibujar: true }, o));
      globo(b, "#ffffff", -0.014, T.rebote(e.kl(e.i, 0.4, 0.05)), 38, 24); letras(c, e.txt, o, N, e.lt - 0.12); c.restore();
    }
  });
})();
