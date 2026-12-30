/* Pictogramas · ¿Cuánta agua usa una ducha? Estadística dibujada: tinta plana sobre papel, un balde vale siempre diez litros. */
(function () {
  var T = MybMotor.T, FN = "Jost", PAPEL = "#efe6d2", N = "#22211f", ROJO = "#c8452f", AZ = "#3a6d8c";

  /* persona parada, 100 × 300, pies en y = 0 */
  function persona(c, x, y, s, color, t) {
    c.save(); c.translate(x, y); c.scale(s, s); var b = Math.sin(t * 3) * 3; c.fillStyle = color; c.strokeStyle = color; c.lineCap = "round"; c.lineJoin = "round";
    T.F(c, T.C(0, -262, 27), color);
    T.F(c, function (k) { k.moveTo(-34, -222); k.quadraticCurveTo(0, -236, 34, -222); k.lineTo(27, -118); k.lineTo(-27, -118); k.closePath(); }, color);
    T.F(c, T.P([-27, -124, -3, -124, -5, 0, -23, 0]), color); T.F(c, T.P([27, -124, 3, -124, 5, 0, 23, 0]), color); T.F(c, T.R(-30, -8, 26, 9, 4), color); T.F(c, T.R(4, -8, 26, 9, 4), color);
    /* un brazo se enjabona la cabeza, el otro cuelga con el jabón */
    c.lineWidth = 17; c.beginPath(); c.moveTo(-30, -213); c.lineTo(-62, -250 + b); c.lineTo(-27, -286 - b); c.stroke(); c.beginPath(); c.moveTo(30, -213); c.lineTo(48, -168); c.lineTo(38 + b, -128); c.stroke();
    T.F(c, T.R(24 + b, -128, 30, 17, 6), PAPEL); T.S(c, T.R(24 + b, -128, 30, 17, 6), color, 4);
    c.restore();
  }
  /* balde con ventana: nivel 0..1; ancho 100, alto 120, apoyado en y = 0 */
  function balde(c, x, y, s, nivel, apagado, t, azul, n) {
    var color = T.mezcla(N, "#d8cdb4", apagado), agua = T.mezcla(azul, "#e2d8c0", apagado);
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = "round"; c.lineCap = "round";
    var cuerpo = T.P([-47, -92, 47, -92, 35, 0, -35, 0]); c.strokeStyle = color; c.lineWidth = 6; c.beginPath(); c.ellipse(0, -90, 43, 40, 0, Math.PI, 0); c.stroke();
    c.save(); c.beginPath(); cuerpo(c); c.clip(); T.F(c, cuerpo, "#e6dcc4");
    if (nivel > 0) { var h = 84 * nivel; c.translate(2.5, 1.5); T.F(c, function (k) { k.moveTo(-60, 6); k.lineTo(-60, -h); for (var i = 0; i <= 12; i++) k.lineTo(-60 + i * 10, -h + Math.sin(i * 1.2 + t * 6 + n) * 2.6 * (nivel < 0.98 ? 1 : 0.5)); k.lineTo(60, 6); k.closePath(); }, agua); T.F(c, T.P([-31, -h + 12, -24, -h + 12, -19, -10, -25, -10]), "rgba(239,230,210,.5)"); }
    c.restore(); T.S(c, cuerpo, color, 7); T.F(c, T.R(-52, -99, 104, 14, 4), color); T.F(c, T.R(-38, -8, 76, 10, 3), color); T.F(c, T.C(-43, -88, 5), PAPEL); T.F(c, T.C(43, -88, 5), PAPEL);
    if (apagado > 0.5) { c.globalAlpha = (apagado - 0.5) * 2; }
    c.restore();
  }
  function relojito(c, x, y, r, min, color) {
    T.F(c, T.C(x, y, r), N); T.F(c, T.C(x, y, r * 0.84), PAPEL); if (min > 0) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * 0.74, -T.TAU / 4, -T.TAU / 4 + Math.min(0.9999, min / 60) * T.TAU); c.fillStyle = color; c.fill(); }
    for (var i = 0; i < 12; i++) { var a = i / 12 * T.TAU; T.F(c, T.C(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * (i % 3 ? 0.025 : 0.05)), N); }
    var m = min / 60 * T.TAU; T.L(c, [x, y, x + Math.sin(m) * r * 0.66, y - Math.cos(m) * r * 0.66], N, r * 0.09); T.F(c, T.C(x, y, r * 0.09), N); T.F(c, T.R(x - r * 0.12, y - r * 1.2, r * 0.24, r * 0.24), N);
  }
  /* ducha con caño, azulejos, lluvia y rejilla: caja 330 × 470 desde (x, y) */
  function ducha(c, x, y, s, t, color, azul, abierta) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (var f = 0; f < 9; f++) for (var k = 0; k < 6; k++) T.F(c, T.R(8 + k * 53, 8 + f * 49, 49, 45), (f * 7 + k * 5) % 4 ? "#e4d9bf" : "#dccfb1");
    c.save(); c.beginPath(); c.rect(0, 98, 330, 346); c.clip(); c.strokeStyle = azul; c.lineWidth = 5; c.lineCap = "round"; for (var i = 0; i < 46; i++) { var a = (i % 9 - 4) / 4, v = ((t * 1.35 + T.azar(i)) % 1), yy = 104 + v * 350, xx = 168 + a * (46 + v * 74); if (abierta) { c.globalAlpha = 1; T.L(c, [xx, yy, xx + a * 7, yy + 25], azul, 5); } } c.restore();
    persona(c, 166, 446, 1.02, color, t);
    if (abierta) for (i = 0; i < 9; i++) { v = (t * 2 + T.azar(i + 50)) % 1; a = -2.8 + T.azar(i) * 2.5; T.F(c, T.C(166 + Math.cos(a) * (32 + v * 34), 156 + Math.sin(a) * (24 + v * 26), 4.6 * (1 - v)), azul); }
    /* caño y flor de la ducha */
    c.strokeStyle = N; c.lineWidth = 15; c.lineJoin = "round"; c.beginPath(); c.moveTo(302, 456); c.lineTo(302, 26); c.lineTo(168, 26); c.lineTo(168, 62); c.stroke(); T.F(c, T.P([134, 62, 202, 62, 222, 94, 114, 94]), N); for (i = 0; i < 6; i++) T.F(c, T.C(126 + i * 17, 96, 4), N);
    T.F(c, T.R(282, 226, 40, 22, 5), ROJO); T.F(c, T.C(302, 237, 19), ROJO); T.F(c, T.C(302, 237, 6), PAPEL);
    /* receptáculo */
    T.F(c, T.R(-4, 444, 338, 30, 4), N); T.F(c, T.R(18, 450, 270, 7, 3), azul); c.restore();
  }

  MybMotor.registrar("pictogramas", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, mar = V ? 60 : Q ? 50 : 90, rojo = e.ac(ROJO), azul = AZ;
      c.fillStyle = PAPEL; c.fillRect(0, 0, W, H);
      var k1 = T.suave(e.kl(1, 0.9)), k2 = T.suave(e.kl(2, 0.9)), k3 = T.suave(e.kl(3, 0.8));

      /* la ducha: grande en la tapa, después manda el agua a los baldes */
      var D = V ? [[110, 660, 1.45], [70, 300, 0.98], [70, 300, 0.98]] : Q ? [[545, 210, 1.0], [50, 128, 0.98], [50, 128, 0.72]] : [[1080, 150, 1.36], [90, 130, 1.2], [90, 130, 1.2]], d = D[0].map(function (v, i) { return T.lerp(T.lerp(v, D[1][i], k1), D[2][i], k2); });
      var fila = V ? { x: 60, w: 780, y: 1010 } : Q ? { x: 50, w: 800, y: 640 } : { x: 556, w: 954, y: 600 }, paso = fila.w / 10, sb = paso * 0.86 / 100;
      var suelta = V ? { x: 640, y: 770, s: 2.35 } : Q ? { x: 620, y: 590, s: 2.7 } : { x: 990, y: 652, s: 2.95 };
      /* cuántos litros van */
      var minuto = e.i < 1 ? 0 : e.i === 1 ? T.clamp(e.kl(1, 2.2, 0.8)) : e.i === 2 ? 1 + 9 * T.clamp(e.kl(2, 2.1, 0.8)) : 10, abierta = e.i < 2 || minuto < 10 || e.i === 3;
      var yd = d[1], colD = e.i === 0 ? N : N;
      if (Q) c.translate(-460 * k3, 0);
      if (!Q || k3 < 1) ducha(c, d[0], yd, d[2], t, colD, azul, abierta); if (Q) c.translate(460 * k3, 0);
      if (V && e.i === 3) { c.save(); c.globalAlpha = e.k(3, 0.5, 0.3); relojito(c, 640, 520, 140, 10 - 5 * T.suave(e.kl(3, 1.1, 1.2)), rojo); c.restore(); }

      if (k1 > 0) {
        /* caño que sale de la rejilla y corre por encima de los baldes */
        var dx = d[0] + 334 * d[2], dy = yd + 459 * d[2], en = Math.min(9, Math.max(0, Math.ceil(minuto) - 1)), sube3 = k3 * (V ? 0 : Q ? 0 : 0);
        var bx = function (i) { return T.lerp(i ? fila.x + fila.w + 200 : suelta.x, fila.x + paso * (i + 0.5), i ? T.sal(T.clamp(k2 * 1.7 - i * 0.07)) : k2); }, bs = T.lerp(suelta.s, sb, k2), fy1 = V ? fila.y - 0 : Q ? 440 : 392, fy = T.lerp(fila.y, V ? 928 : Q ? 400 : 372, k3), by = T.lerp(suelta.y, fy, k2);
        var boca = e.i < 2 ? bx(0) : T.lerp(bx(Math.max(0, en - 1)), bx(en), T.clamp((minuto - en) * 4 - (en ? 0 : -9))), alto = by - 150 * bs - 26;
        if (e.i < 3) {
          var ka = e.k(1, 0.7, 0.35), ruta = V ? [d[0] + 40, dy, d[0] + 40, Math.max(dy + 34, T.lerp(dy + 34, alto, 1)), boca, alto, boca, alto + 22] : [dx - 40, dy, Math.max(dx + 24, 0), dy, dx + 24, alto, boca, alto, boca, alto + 24];
          if (V) { var ym = T.lerp(dy + 46, dy + 46, 1), cx1 = T.lerp(870, 870, 1); ruta = k2 < 0.5 ? [dx - 20, dy, 470, dy, 470, alto, boca, alto, boca, alto + 22] : [d[0] + 60, dy + 6, d[0] + 60, dy + 40, boca, dy + 40, boca, dy + 64]; if (k2 >= 0.5) alto = dy + 42; }
          c.save(); c.globalAlpha = e.i === 2 ? 1 : ka; c.lineJoin = "round"; c.lineCap = "butt"; T.trazar(c, ruta, ka); c.strokeStyle = N; c.lineWidth = 19; c.stroke(); T.trazar(c, ruta, ka); c.strokeStyle = azul; c.lineWidth = 8; c.stroke(); c.restore();
          if (ka > 0.9 && minuto > 0 && minuto < 10 && (e.i > 1 || minuto < 1)) { var niv = by - 84 * bs * (e.i === 1 ? minuto : minuto - en); c.fillStyle = azul; c.fillRect(boca - 7, alto + 20, 14, Math.max(0, niv - alto - 20)); for (var g = 0; g < 5; g++) { var v = (t * 2.4 + g / 5) % 1; T.F(c, T.C(boca + (g - 2) * 9 * (0.5 + v), niv - Math.sin(v * 3.14) * 16, 4), azul); } }
        }
        /* fila de baldes */
        for (var i = 9; i >= 0; i--) { if (i && k2 <= 0) continue; var nv = T.clamp(minuto - i), pp = i === en && minuto < 10 && e.i === 2 ? 1.04 : 1; balde(c, bx(i), by, bs * pp, nv, 0, t, azul, i); }
        /* equivalencia */
        if (e.i === 1) { var ke = e.k(1, 0.5, 1.0), xe = suelta.x, ye = suelta.y; c.save(); c.globalAlpha = ke; if (V) { T.texto(c, "1 balde", xe, ye + 52, 50, FN, N, 700); T.texto(c, "10 litros", xe, ye + 106, 50, FN, azul, 700); } else { var xl = xe + suelta.s * 62; T.texto(c, "1 balde", xl, ye - 150, Q ? 44 : 60, FN, N, 700, "left"); c.fillStyle = N; c.fillRect(xl, ye - 112, Q ? 90 : 190, 6); T.texto(c, "10 litros", xl, ye - (Q ? 74 : 66), Q ? 36 : 60, FN, azul, 700, "left"); } c.restore(); }
        if (e.i === 1) relojito(c, V ? 470 : Q ? 450 : 720, V ? 380 : Q ? 210 : 260, V ? 62 : Q ? 54 : 88, minuto * 60 % 60.01, rojo);
        /* cuenta */
        if (e.i >= 2) {
          var litros = Math.round(minuto) * 10, kn = e.k(2, 0.5, 0.5), xn = fila.x + 6, yn = T.lerp(V ? 420 : Q ? 210 : 260, V ? 830 : Q ? 0 : 172, 0);
          if (e.i === 2) { var tx = V ? 470 : Q ? 370 : 590; c.save(); c.globalAlpha = kn; relojito(c, tx + (V ? 80 : 62), yn + (V ? 0 : 10), V ? 84 : Q ? 60 : 96, minuto, rojo); T.texto(c, Math.max(1, Math.round(minuto)) + " min", tx + (V ? 0 : Q ? 146 : 196), V ? yn + 160 : yn - 26, V ? 74 : Q ? 58 : 96, FN, N, 700, "left"); T.texto(c, litros + " litros", tx + (V ? 0 : Q ? 146 : 196), V ? yn + 246 : yn + (Q ? 44 : 72), V ? 74 : Q ? 58 : 96, FN, azul, 700, "left"); c.restore(); }
          if (e.i === 3) {
            /* la comparación: dos filas alineadas, la segunda pierde cinco */
            var y2 = V ? 1112 : Q ? 624 : 640, lab = function (y, m, l, col, k) { c.save(); c.globalAlpha = k; var yl = y - 150 * sb - (V ? 26 : Q ? 34 : 44); relojito(c, fila.x + (V ? 28 : 34), yl, V ? 25 : 31, m, col); T.texto(c, m + " min", fila.x + (V ? 66 : 82), yl + 2, V ? 42 : Q ? 42 : 52, FN, N, 700, "left"); T.texto(c, l + " litros", fila.x + fila.w, yl + 2, V ? 42 : Q ? 42 : 52, FN, azul, 700, "right"); c.restore(); };
            var kb = e.k(3, 0.6, 0.35); lab(fy, 10, 100, rojo, kb); lab(y2, 5, Math.round(100 - 50 * T.clamp(e.kl(3, 1.1, 1.2))), rojo, kb);
            for (i = 9; i >= 0; i--) { var ap = i > 4 ? T.suave(e.kl(3, 0.3, 1.2 + (9 - i) * 0.2)) : 0; c.save(); c.globalAlpha = kb; balde(c, fila.x + paso * (i + 0.5), T.lerp(fy, y2, T.suave(e.kl(3, 0.8, 0.2))), sb * (1 - ap * 0.04), 1 - ap, ap, t, azul, i); c.restore(); }
            c.save(); var kl = e.k(3, 0.5, 2.5); c.strokeStyle = rojo; c.lineWidth = 7; c.setLineDash([16, 12]); var xm = fila.x + paso * 5; c.beginPath(); c.moveTo(xm, y2 + 12); c.lineTo(xm, y2 + 12 - (y2 - fy + 112 * sb + 24) * kl); if (kl > 0) c.stroke(); c.restore();
          }
        }
        /* piso de la fila */
        if (k2 > 0) { c.fillStyle = N; c.fillRect(fila.x, fy + 3, fila.w * k2, 5); if (e.i === 3) c.fillRect(fila.x, (V ? 1112 : Q ? 624 : 640) + 3, fila.w * k3, 5); }
      }

      /* textos compuestos con tipos de madera */
      if (k1 < 1) { c.save(); c.globalAlpha = e.k(0, 0.5) * (1 - T.clamp(k1 * 2.5)); var o = V ? { x: 450, y: 400, w: 780, h: 460, max: 150 } : Q ? { x: 285, y: 420, w: 470, h: 600, max: 110 } : { x: 90 + 460, y: 420, w: 920, h: 520, max: 164 }; var b = T.frase(c, e.titulo.toUpperCase(), Object.assign(o, { fuente: FN, peso: 700, inter: 1.0, color: N, alinear: "left" })); c.fillStyle = rojo; c.fillRect(b.x, b.y - 40, 170 * e.k(0, 0.6, 0.2), 20); c.restore(); }
      if (e.i > 0) {
        var ka2 = e.k(1, 0.5, 0.4); c.save(); c.globalAlpha = ka2; T.frase(c, e.titulo.toUpperCase(), { x: W / 2, y: V ? 176 : Q ? 62 : 66, w: W - mar * 2, h: 60, max: V ? 46 : 46, fuente: FN, peso: 700, color: N, alinear: "left" }); c.fillStyle = N; c.fillRect(mar, V ? 212 : Q ? 96 : 102, (W - mar * 2) * ka2, 6); c.restore();
        var kt = e.k(e.i, 0.45, 0.05), yb = V ? 1150 : Q ? 676 : 706, hb = V ? 240 : Q ? 170 : 150; c.fillStyle = rojo; c.fillRect(0, yb, W * (e.i === 1 ? e.k(1, 0.6) : 1), hb); c.save(); c.beginPath(); c.rect(0, yb, W, hb); c.clip(); c.globalAlpha = kt; T.frase(c, e.txt, { x: W / 2 + (1 - kt) * -80, y: yb + hb / 2 + 2, w: W - mar * 2, h: hb - 30, max: V ? 94 : 92, fuente: FN, peso: 700, inter: 1.05, color: PAPEL, alinear: "left" }); c.restore();
      }
      /* impresión: papel que asoma entre la tinta, fibras y borde de plancha */
      e.capa("tinta", function (k) {
        for (var i = 0; i < 5200; i++) { var x = T.azar(i) * W, y = T.azar(i + 0.4) * H, r = 0.5 + T.azar(i + 0.8) * 1.5; if (T.ruido(x / 90, y / 90) < 0.42) continue; k.fillStyle = "rgba(239,230,210," + (0.35 + T.azar(i + 3) * 0.5) + ")"; k.beginPath(); k.ellipse(x, y, r * 1.5, r, T.azar(i) * 3, 0, T.TAU); k.fill(); }
        for (i = 0; i < 1500; i++) { x = T.azar(i + 0.1) * W; y = T.azar(i + 0.7) * H; k.strokeStyle = i % 2 ? "rgba(110,84,50,.13)" : "rgba(255,255,255,.2)"; k.lineWidth = 0.9; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + 8, y + (T.azar(i) - 0.5) * 9, x + 14 * T.azar(i + 2), y + (T.azar(i + 5) - 0.5) * 16); k.stroke(); }
        k.fillStyle = T.rad(k, W / 2, H / 2, Math.min(W, H) * 0.45, Math.max(W, H) * 0.68, ["rgba(120,90,50,0)", "rgba(120,90,50,.2)"]); k.fillRect(0, 0, W, H);
      });
    }
  });
})();
