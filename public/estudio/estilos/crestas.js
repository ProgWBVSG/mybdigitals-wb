/* Crestas · ¿Qué hace el cerebro de noche? Un registro de ondas: cada renglón es un rato de sueño y tapa al de atrás. */
(function () {
  var T = MybMotor.T, FN = "Space Mono", NE = "#0d0c0b", BL = "#f4f1ea", GR = "#6f6a62", FILAS = 46;

  /* la noche: 0 despierto, 1 liviano, 2 profundo, 3 soñando. Lo profundo abunda al principio y los sueños se alargan hacia la mañana */
  function etapa(i) { var u = i / (FILAS - 1); return u < 0.05 ? 0 : u < 0.09 ? 1 : u < 0.27 ? 2 : u < 0.31 ? 1 : u < 0.35 ? 3 : u < 0.38 ? 1 : u < 0.52 ? 2 : u < 0.57 ? 1 : u < 0.65 ? 3 : u < 0.76 ? 1 : u < 0.93 ? 3 : u < 0.96 ? 1 : 0; }
  /* ruido de una sola dirección, sacado de una tabla: son 12.000 puntos por cuadro */
  var TB = new Float32Array(4096); for (var z = 0; z < 4096; z++) TB[z] = T.azar(z * 1.31 + 7);
  function ru(x, s) { var a = Math.floor(x), f = x - a, o = Math.floor(s * 977) + a; f = f * f * (3 - 2 * f); var p = TB[o & 4095]; return p + (TB[(o + 1) & 4095] - p) * f; }
  /* señal de un renglón: devuelve una función de x (0 a 1) que da la altura hacia arriba, de -0.2 a 1 */
  function onda(tipo, s, t) {
    var f = s * 13.7, i, L = [], v = tipo === 3 ? 7 : 9;
    if (tipo === 2 || tipo === 1) { var n = tipo === 2 ? 5 : 8, amp = tipo === 2 ? 1 : 0.36, an = tipo === 2 ? 0.036 : 0.017; for (i = 0; i < n; i++) L.push(0.24 + 0.52 * ((i + 0.5) / n) + (T.azar(f + i) - 0.5) * 0.1 + Math.sin(t * 0.7 + i * 2 + s) * 0.012, (0.35 + 0.65 * T.azar(f + i * 3.1)) * (0.8 + 0.2 * Math.sin(t * 1.1 + i + s * 0.8)) * amp, an * (0.7 + T.azar(f + i * 7))); }
    return function (x) {
      var e2 = (x - 0.5) / 0.27, env = Math.exp(-e2 * e2 * e2 * e2), y = 0;
      if (L.length) { for (var q = 0; q < L.length; q += 3) { var d = (x - L[q]) / L[q + 2]; d *= d; if (d < 12) y += L[q + 1] * Math.exp(-d); } y += (ru(x * 46 + t * 1.2, s * 3.1) - 0.5) * 0.09 * env; }
      else y = env * ((ru(x * 62 - t * v, s * 5.3) - 0.5) * 0.3 + (ru(x * 128 - t * v * 1.8, s * 2.7 + 9) - 0.5) * 0.24 + 0.05);
      return y + (ru(x * 90, s * 1.7 + 40) - 0.5) * 0.02;
    };
  }
  /* perfil de una cabeza mirando a la derecha, caja 220 × 280 centrada; ojo: 1 abierto, 0 cerrado */
  function cabeza(c, x, y, s, giro, ojo, mira, w) {
    c.save(); c.translate(x, y); c.rotate(giro); c.scale(s, s); c.strokeStyle = BL; c.lineWidth = w / s; c.lineJoin = "round"; c.lineCap = "round";
    var piel = function (k) { k.moveTo(-58, 142); k.bezierCurveTo(-46, 108, -58, 92, -78, 66); k.bezierCurveTo(-122, 14, -112, -84, -44, -118); k.bezierCurveTo(20, -146, 88, -112, 92, -46); k.bezierCurveTo(92, -34, 88, -28, 92, -18); k.lineTo(114, 20); k.bezierCurveTo(117, 28, 106, 31, 97, 32); k.bezierCurveTo(98, 40, 105, 44, 103, 50); k.bezierCurveTo(101, 55, 94, 55, 93, 57); k.bezierCurveTo(98, 61, 101, 66, 96, 72); k.bezierCurveTo(90, 78, 92, 84, 90, 92); k.bezierCurveTo(84, 112, 52, 104, 34, 100); k.bezierCurveTo(26, 112, 28, 128, 36, 142); };
    T.F(c, piel, NE); T.S(c, piel, BL, w / s);
    /* pelo rayado, oreja, ceja y ojo */
    c.save(); c.beginPath(); (function (k) { k.moveTo(-82, 60); k.bezierCurveTo(-122, 14, -112, -84, -44, -118); k.bezierCurveTo(20, -146, 84, -114, 91, -58); k.bezierCurveTo(50, -58, 22, -70, 4, -40); k.bezierCurveTo(-4, -10, -20, -20, -30, 14); k.bezierCurveTo(-40, 44, -60, 60, -82, 60); })(c); c.clip(); c.beginPath(); for (var i = 0; i < 17; i++) { c.moveTo(-130, -112 + i * 11); c.bezierCurveTo(-60, -150 + i * 13, 20, -146 + i * 13, 110, -96 + i * 12); } c.lineWidth = 1.5 / s * 1.3; c.strokeStyle = "rgba(244,241,234,.62)"; c.stroke(); c.restore();
    c.lineWidth = w * 0.85 / s; c.strokeStyle = BL; c.beginPath(); c.moveTo(-26, 6); c.bezierCurveTo(-44, -20, -8, -32, -6, -6); c.bezierCurveTo(-6, 10, -16, 10, -18, 24); c.bezierCurveTo(-22, 34, -34, 28, -32, 16); c.moveTo(-24, -2); c.bezierCurveTo(-24, -14, -14, -14, -14, -2); c.stroke();
    c.beginPath(); c.moveTo(52, -42); c.quadraticCurveTo(68, -52, 84, -42); c.stroke();
    if (ojo > 0.5) { c.beginPath(); c.moveTo(54, -14); c.quadraticCurveTo(68, -30, 86, -16); c.quadraticCurveTo(70, -6, 54, -14); c.stroke(); T.F(c, T.C(74 + mira * 3, -17, 5.4), BL); } else { c.beginPath(); c.moveTo(52, -18); c.quadraticCurveTo(70, -5 + 0, 87, -16); c.stroke(); for (i = 0; i < 3; i++) T.L(c, [60 + i * 9, -11 + (i === 1 ? 1 : 0), 58 + i * 10, -3], BL, w * 0.6 / s); if (mira) { c.beginPath(); c.arc(70 + mira * 7, -21, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } }
    c.beginPath(); c.moveTo(92, 57); c.quadraticCurveTo(82, 58, 76, 54); c.stroke();
    [[-86, -60], [-40, -106], [22, -122]].forEach(function (p) { T.F(c, T.C(p[0], p[1], 9), NE); T.S(c, T.C(p[0], p[1], 9), BL, w * 0.8 / s); T.F(c, T.C(p[0], p[1], 3.6), BL); });
    c.restore();
  }

  MybMotor.registrar("crestas", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, blanco = e.ac(BL), mar = V ? 60 : Q ? 50 : 100, i, j;
      c.fillStyle = NE; c.fillRect(0, 0, W, H);
      /* pila final */
      var R = V ? { x: 60, w: 780, y0: 630, y1: 1110 } : Q ? { x: 280, w: 590, y0: 220, y1: 650 } : { x: 520, w: 980, y0: 222, y1: 690 };
      var k1 = T.suave(e.kl(1, 0.8)), k2 = T.suave(e.kl(2, 1.3)), paso = (R.y1 - R.y0) / (FILAS - 1), ampF = paso * (V ? 11 : 10.5);
      /* renglón vivo: línea sola del comienzo */
      var solo = { x: e.i ? T.lerp(0, V ? 40 : Q ? 270 : 470, k1) : 0, w: e.i ? T.lerp(W, V ? 820 : Q ? 600 : 1070, k1) : W, y: T.lerp(V ? 1040 : Q ? 640 : 640, V ? 850 : Q ? 420 : 430, k1), amp: V ? 330 : Q ? 260 : 330 };
      var hechas = e.i < 2 ? 1 : 1 + (e.i === 2 ? T.lerp(e.kl(2, 3, 0.55), T.suave(e.kl(2, 3, 0.55)), 0.5) * 23 : 23 + T.suave(e.kl(3, 1.15)) * (FILAS - 24));
      var foco = T.suave(e.kl(3, 0.6, 1.25)), n = V ? 200 : 260;
      for (i = 0; i < Math.min(FILAS, Math.ceil(hechas)); i++) {
        var nac = T.clamp(hechas - i), tipo = etapa(i), y = R.y0 + i * paso, x0 = R.x, w = R.w, amp = ampF, ln = V ? 2.4 : 2.3;
        if (i === 0) { x0 = T.lerp(solo.x, R.x, k2); w = T.lerp(solo.w, R.w, k2); y = T.lerp(solo.y, R.y0, k2); amp = T.lerp(solo.amp, ampF, k2); ln = T.lerp(4.4, 2.3, k2); }
        /* el renglón nuevo entra alto y se acomoda delante de los otros */
        var baja = (1 - T.sal(nac)) * 70, marcado = i >= 35 && i < 43; y += baja;
        if (marcado) y += foco * 0; var mezcla = marcado || i === 0 ? 1 : 1 - foco * 0.86;
        var pts = [], tit = e.i === 0 ? T.clamp((e.lt - 0.1) / 0.9) : 1;
        var on = onda(e.i === 0 ? 0 : tipo, i, t); for (j = 0; j <= n; j++) { var u = j / n, h = on(e.i === 0 ? u * 0.9 + 0.05 : u); if (u > tit) h = 0; pts.push(x0 + u * w, y - h * amp * (i === 0 ? 1 : (0.75 + 0.25 * nac))); }
        c.beginPath(); c.moveTo(pts[0], pts[1]); for (j = 2; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]); var trazo = new Path2D(); trazo.moveTo(pts[0], pts[1]); for (j = 2; j < pts.length; j += 2) trazo.lineTo(pts[j], pts[j + 1]);
        c.lineTo(x0 + w, y + ampF * 0.4); c.lineTo(x0, y + ampF * 0.4); c.closePath(); c.fillStyle = NE; c.globalAlpha = i ? 1 : k2; c.fill();
        c.globalAlpha = i ? T.clamp(nac * 2) : 1; c.strokeStyle = T.mezcla("#38342f", marcado ? blanco : BL, mezcla); c.lineWidth = ln * (marcado ? 1 + foco * 0.35 : 1); c.stroke(trazo); c.globalAlpha = 1;
        /* pluma del registro en el renglón que se está escribiendo */
        if (e.i === 0) { var jp = Math.floor(tit * n) * 2; if (tit < 1) T.F(c, T.C(pts[jp], pts[jp + 1], 9), blanco); }
      }
      /* la señal de despierto baja y se apoya sobre la franja: son casi iguales */
      if (e.i === 3) {
        var kb = T.suave(e.kl(3, 0.9, 1.75)), ya = R.y0, yb = R.y0 + 35 * paso - ampF * 0.35, xm = R.x + R.w;
        if (foco > 0) { var kl = foco, yq0 = R.y0 + 34.6 * paso, yq1 = R.y0 + 42.4 * paso; c.strokeStyle = blanco; c.lineWidth = 3; c.beginPath(); c.moveTo(R.x - 14, yq0); c.lineTo(R.x - 14 - 12 * kl, yq0); c.lineTo(R.x - 26, T.lerp(yq0, yq1, kl)); c.lineTo(R.x - 14, T.lerp(yq0, yq1, kl)); c.stroke(); }
      }

      /* la persona conectada: el cable lleva la señal hasta el renglón */
      if (e.i > 0) {
        var acuesta = T.suave(e.kl(2, 0.9)), kc = e.k(1, 0.7, 0.2), hx = V ? 220 : Q ? 142 : 262, hy = V ? 372 : Q ? 300 : 400, hs = V ? 0.98 : Q ? 0.74 : 1.25, sue = e.i === 3 ? T.suave(e.kl(3, 0.5, 1.2)) : 0;
        c.save(); c.globalAlpha = kc; var gir = -Math.PI / 2 * acuesta + Math.sin(t * 1.4) * 0.012, resp = Math.sin(t * 1.6) * 3 * acuesta, py = hy + (V ? 0 : 0) + resp;
        /* almohada */
        if (acuesta > 0) { c.globalAlpha = acuesta * kc; c.strokeStyle = BL; c.lineWidth = 3; var ay = hy + 118 * hs, aw = 165 * hs; c.beginPath(); c.moveTo(hx - aw, ay); c.quadraticCurveTo(hx - aw * 1.12, ay - 44 * hs, hx - aw * 0.8, ay - 38 * hs); c.quadraticCurveTo(hx - 20, ay - 12 * hs + resp, hx + aw * 0.62, ay - 38 * hs); c.quadraticCurveTo(hx + aw * 0.98, ay - 46 * hs, hx + aw * 0.9, ay); c.quadraticCurveTo(hx, ay + 24 * hs, hx - aw, ay); c.stroke(); for (i = 0; i < 6; i++) T.L(c, [hx - aw * 0.8 + i * aw * 0.3, ay + 2, hx - aw * 0.74 + i * aw * 0.3, ay - 12 * hs], GR, 2); c.globalAlpha = kc; }
        var el = [[-86, -60], [-40, -106], [22, -122]], dest = V ? [T.lerp(solo.x, R.x, k2), T.lerp(solo.y, R.y0 + Math.min(22, hechas - 1) * 0, k2)] : [T.lerp(solo.x, R.x, k2), T.lerp(solo.y, R.y0, k2)];
        el.forEach(function (p, q) { var a = gir, X = hx + (p[0] * Math.cos(a) - p[1] * Math.sin(a)) * hs, Y = py + (p[0] * Math.sin(a) + p[1] * Math.cos(a)) * hs, ar = V ? Y - 40 : Math.min(Y - 60, hy - 170 * hs) + q * 12; c.strokeStyle = GR; c.lineWidth = 2.4; c.beginPath(); c.moveTo(X, Y); if (V) c.bezierCurveTo(X - 90 - q * 10, Y + 20, 20, hy + 120, dest[0] + 2, dest[1]); else c.bezierCurveTo(X - 10, ar - 60, dest[0] - 90 + q * 10, dest[1] - 10, dest[0] + 2, dest[1]); c.stroke(); });
        cabeza(c, hx, py, hs, gir, e.i === 1 ? (Math.abs((t % 1.9) - 1.7) < 0.07 ? 0 : 1) : 0, e.i === 1 ? Math.sin(t * 2.4) : sue * Math.sin(t * 9), V ? 3.6 : 3.4); c.restore();
      }

      /* rótulos */
      var tr = V ? 32 : Q ? 28 : 32, rot = function (s, x, y, k, ali, color) { if (k > 0) { c.save(); c.globalAlpha = k; T.tipo(c, tr, FN, 700); var w = c.measureText(s).width, xi = ali === "right" ? x - w : ali === "center" ? x - w / 2 : x; T.F(c, T.R(xi - 8, y - tr * 0.62, w + 16, tr * 1.2), NE); T.texto(c, s, x, y, tr, FN, color || BL, 700, ali || "left"); c.restore(); } };
      var kp = e.k(2, 0.6, 1.3) * (1 - foco); if (e.i >= 2) { rot("23 h", R.x + R.w, R.y0 - (V ? 32 : 28), e.k(2, 0.5, 1.2), "right", GR === 1 ? BL : "#a39c91"); rot("profundo", R.x + R.w, R.y0 + 10 * paso - 6, kp, "right"); }
      if (e.i === 3) { rot("7 h", R.x + R.w, R.y1 + (V ? 24 : 20), e.k(3, 0.5, 0.9), "right", "#a39c91"); rot("despierto", R.x + R.w * (V || Q ? 0 : 0), R.y0 - (V ? 32 : 28), foco); if (V) rot("soñando", R.x + 4, R.y0 + 33 * paso - 4, foco, "left", blanco); else rot("soñando", R.x - 44, R.y0 + 38.5 * paso, foco, "right", blanco); }

      /* textos tipeados por la misma máquina */
      if (e.i === 0 || k1 < 0.5) { c.save(); c.globalAlpha = 1 - T.clamp(k1 * 3); T.frase(c, e.titulo, { x: W / 2, y: V ? 560 : Q ? 330 : 330, w: W - mar * 2, h: V ? 560 : Q ? 340 : 330, max: V ? 116 : Q ? 104 : 132, fuente: FN, peso: 700, inter: 1.12, color: BL, alinear: "left", escribir: e.kl(0, 1.15, 0.1) }); c.restore(); }
      if (e.i > 0) {
        var kt = e.k(1, 0.5, 0.35), zt = { x: W / 2, y: V ? 168 : Q ? 62 : 74, w: W - mar * 2, h: 60, max: V ? 42 : 42, fuente: FN, peso: 700, color: "#a39c91", alinear: "left" }; c.save(); c.globalAlpha = kt; T.frase(c, e.titulo, zt); c.restore();
        var yb = V ? 1270 : Q ? 780 : 796, b = T.frase(c, e.txt, { x: W / 2, y: yb, w: W - mar * 2, h: V ? 230 : Q ? 150 : 130, max: V ? 74 : Q ? 58 : 66, fuente: FN, peso: 700, inter: 1.16, color: BL, alinear: "left", escribir: e.kl(e.i, 0.9, 0.05) });
        if (e.kl(e.i, 0.95) < 1 || Math.floor(t * 2.2) % 2) { var tot = b.lineas.join("").length, ya2 = Math.floor(e.kl(e.i, 0.9, 0.05) * tot), r = 0; while (r < b.lineas.length - 1 && ya2 > b.lineas[r].length) { ya2 -= b.lineas[r].length; r++; } T.tipo(c, b.tam, FN, 700); var cw = c.measureText(b.lineas[r].slice(0, ya2)).width; c.fillStyle = blanco; c.fillRect(b.x + cw + 8, b.y + (r + 0.16) * b.tam * 1.16, b.tam * 0.5, b.tam * 0.86); }
      }
      /* tinta sobre cartulina negra: polvo y desgaste del canto */
      e.capa("grano", function (k) { for (var i = 0; i < 4200; i++) { k.fillStyle = i % 4 ? "rgba(244,241,234," + 0.05 * T.azar(i) + ")" : "rgba(13,12,11,.5)"; var r = 0.6 + T.azar(i + 5) * 1.2; k.fillRect(T.azar(i) * W, T.azar(i + 0.5) * H, r, r); } k.fillStyle = T.rad(k, W * 0.45, H * 0.4, 50, Math.max(W, H) * 0.7, ["rgba(244,241,234,.035)", "rgba(0,0,0,.18)"]); k.fillRect(0, 0, W, H); });
    }
  });
})();
