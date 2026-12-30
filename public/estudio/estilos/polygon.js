/* Polygon facetado · ¿Cómo se forma una montaña? */
(function () {
  var T = MybMotor.T, G = T.g3, M = G.m, geo = G.geo, FN = "Chakra Petch";
  var ANCHO = 13, HONDO = 13, CAPAS = [["#5b3f5f", 0.5], ["#a4574d", 1.15], ["#7a3f56", 1.9], ["#4b2c55", 2.8]];

  /* altura del suelo: lomas suaves que, con s, se vuelven una cordillera; con n el agua talla un valle */
  function alto(x, z, s, n) {
    var base = (T.fbm(x * 0.22 + 7, z * 0.22 + 3, 3) - 0.5) * 1.1;
    var r = Math.exp(-Math.pow((x + T.ruido(z * 0.3) * 1.6 - 0.8) / 3.1, 2)) * (0.62 + 0.75 * T.ruido(z * 0.42 + 4, x * 0.35));
    var pico = Math.exp(-(x * x + Math.pow(z + 2.4, 2)) / 7) * 1.5;
    var y = base + s * (r * 4.3 + pico * 1.7);
    var cauce = Math.exp(-Math.pow((x - 1.6 - Math.sin(z * 0.7) * 0.9) / 0.75, 2)) * T.clamp((z + 2) / 3);
    return y - n * cauce * Math.min(1.5, y * 0.55);
  }
  function color(s, n) {
    return function (x, y, z, no) {
      if (n > 0 && y > 3.3 - n * 0.7 + T.ruido(x * 2, z * 2) * 0.9 && no[1] > 0.35) return T.mezcla("#8f7fa8", "#fff7f4", n);
      if (no[1] < 0.72 || y > 3.2) return T.mezcla("#8a6f9e", "#b48aa6", T.ruido(x * 1.7, z * 1.7));
      return T.mezcla("#2f6e62", "#6fae72", T.ruido(x * 1.3 + 9, z * 1.3));
    };
  }
  /* media placa: techo, frente y costado con sus capas */
  var guardadas = {};
  function placa(lado, s, n) {
    s = Math.round(s * 28) / 28; n = Math.round(n * 8) / 8;
    var k = lado + "|" + s + "|" + n; if (guardadas[k]) return guardadas[k];
    var x0 = lado < 0 ? -ANCHO : 0, A = function (x, z) { return alto(x, z, s, n); };
    var m = geo.terreno(ANCHO, HONDO, 17, 18, function (x, z) { return A(x + x0 + ANCHO / 2, z); }, function (x, y, z, no) { return color(s, n)(x + x0 + ANCHO / 2, y, z, no); }, 0.55);
    m = geo.unir([[m, M.mover(x0 + ANCHO / 2, 0, 0)]]);
    var pared = function (px, pz, qx, qz) {
      var ap = A(px, pz), aq = A(qx, qz), h0 = 0, prev = [ap, aq];
      CAPAS.forEach(function (c) { var f = function (a) { return a * (1 - c[1] / 3.4) - c[1]; }, sig = [f(ap), f(aq)]; geo.quad(m, [px, sig[0], pz], [qx, sig[1], qz], [qx, prev[1], qz], [px, prev[0], pz], c[0]); prev = sig; });
    };
    var N = 17, zf = HONDO / 2;
    for (var i = 0; i < N; i++) pared(x0 + (i / N) * ANCHO, zf, x0 + ((i + 1) / N) * ANCHO, zf);
    for (var j = 0; j < N; j++) { var za = zf - (j / N) * HONDO, zb = zf - ((j + 1) / N) * HONDO, xb = lado < 0 ? 0 : ANCHO; if (lado < 0) pared(xb, za, xb, zb); else pared(xb, za, xb, zb); if (lado > 0) pared(0, zb, 0, za); else pared(-ANCHO, zb, -ANCHO, za); }
    return (guardadas[k] = m);
  }
  var pino = geo.unir([[geo.cilindro(0.09, 0.07, 0.4, 5), null, "#6b4038"], [geo.cilindro(0.46, 0, 0.8, 6), M.mover(0, 0.3, 0), "#1f5a52"], [geo.cilindro(0.34, 0, 0.75, 6), M.mover(0, 0.75, 0), "#2f7a63"]]);
  var piedra = geo.esfera(0.3, 1, 0.5, 3), nube = geo.unir([[geo.esfera(0.9, 1, 0.3, 1)], [geo.esfera(0.7, 1, 0.3, 2), M.mover(1, -0.15, 0.1)], [geo.esfera(0.6, 1, 0.3, 5), M.mover(-0.95, -0.2, 0)]]);
  var rio = {};
  function cauce(n) {
    n = Math.round(n * 12) / 12; if (rio[n]) return rio[n];
    var m = geo.malla(), P = function (i) { var z = 0.6 + (i / 16) * (HONDO / 2 - 0.6), x = 1.6 + Math.sin(z * 0.7) * 0.9, w = 0.18 + 0.3 * (i / 16); return [x, alto(x, z, 1, 1) + 0.22, z, w]; };
    for (var i = 0; i < Math.round(16 * n); i++) { var a = P(i), b = P(i + 1); geo.quad(m, [a[0] - a[3], a[1], a[2]], [b[0] - b[3], b[1], b[2]], [b[0] + b[3], b[1], b[2]], [a[0] + a[3], a[1], a[2]], i % 2 ? "#7fd0e8" : "#5cb8da"); }
    return (rio[n] = m);
  }
  var arboles = []; for (var i = 0; i < 74; i++) { var x = (T.azar(i * 3 + 1) - 0.5) * 24, z = (T.azar(i * 3 + 2) - 0.5) * 12; if (Math.abs(x) > 2.4) arboles.push([x, z, 0.8 + T.azar(i) * 0.7]); }

  function cartel(c, x, y, w, h, color) { var q = Math.min(26, h * 0.3); T.F(c, T.P([x + q, y, x + w, y, x + w, y + h - q, x + w - q, y + h, x, y + h, x, y + q]), color); }

  MybMotor.registrar("polygon", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var choque = e.kl(1, 2.6, 0.3), junta = T.suave(choque), sube = T.suave(e.kl(2, 3, 0.1)), talla = T.suave(e.kl(3, 2.6, 0.2));
      var tiembla = (e.i === 1 && choque > 0.72 ? 1 : e.i === 2 ? 1 - sube : 0) * 0.05;
      var hueco = T.lerp(2.6, 0, junta), dia = talla;
      /* cielo */
      c.fillStyle = T.lin(c, 0, 0, 0, e.H, [T.mezcla("#241a4d", "#4a3f8f", dia), T.mezcla("#7a3f7d", "#e0708a", dia), T.mezcla("#ff9a6b", "#ffc98a", dia)]);
      c.fillRect(0, 0, e.W, e.H);
      var sx = e.W * 0.72, sy = e.H * T.lerp(e.vertical ? 0.42 : 0.5, e.vertical ? 0.25 : 0.24, 0.35 * junta + 0.65 * dia);
      T.F(c, T.C(sx, sy, 330), T.rad(c, sx, sy, 40, 330, ["rgba(255,225,170,.75)", "rgba(255,190,140,0)"]));
      T.F(c, T.P(T.pCirculo(sx, sy, 78, 78, 11, e.t * 0.05)), "#ffe9bf");

      var giro = -0.42 + e.t * 0.035, lejos = (e.vertical ? 41 : e.cuadrado ? 34 : 27) + sube * (e.vertical ? 0 : 3), mira = [0, e.vertical ? -0.6 : T.lerp(0.4, 2.1, sube), 0];
      var esc = {
        ojo: [Math.sin(giro) * lejos, T.lerp(10, 8.5, sube), Math.cos(giro) * lejos], mira: mira, fov: 34, luz: [0.75, T.lerp(0.42, 0.62, dia), 0.35],
        colorLuz: "#ffe2c2", cielo: "#9c8fe0", suelo: "#5a3a5e", sombra: 17, niebla: { color: T.mezcla("#8f4f80", "#e08a90", dia), desde: lejos - 2, hasta: lejos + 30 }, objetos: []
      };
      var s = sube, t = e.t, o = esc.objetos, vib = Math.sin(t * 60) * tiembla;
      [-1, 1].forEach(function (l) { o.push({ g: placa(l, s, talla), m: M.mover(l * hueco + vib * l, 0, 0) }); });
      arboles.forEach(function (a, i) {
        var l = a[0] < 0 ? -1 : 1, y = alto(a[0], a[1], s, talla); if (y > 3.1) return;
        o.push({ g: pino, m: M.serie(M.mover(a[0] + l * hueco, y - 0.05, a[1]), M.giroZ(Math.sin(t * 24 + i) * tiembla * 3 + Math.sin(t * 1.6 + i) * 0.02), M.escala(a[2])) });
      });
      /* piedras que saltan con el choque */
      for (var i = 0; i < 12; i++) { var r = (e.desde(1) - 2.2 - i * 0.12); if (r > 0 && r < 1.5) o.push({ g: piedra, color: "#a98ab0", m: M.serie(M.mover((T.azar(i) - 0.5) * 3 * (0.4 + r), 0.4 + 4.6 * r - 4.4 * r * r, 6 - T.azar(i + 5) * 11), M.giroX(t * 5 + i), M.escala(0.6 + T.azar(i + 2))) }); }
      if (talla > 0) o.push({ g: cauce(talla), sinSombra: true, propia: 0.25 });
      [[-9, 6.6, -4, 1], [7.5, 7.6, -5, 1.25], [1, 8.6, 2, 0.7]].forEach(function (n, i) { o.push({ g: nube, color: "#ffe6e0", propia: 0.35, m: M.serie(M.mover(n[0] + Math.sin(t * 0.15 + i) * 2, n[1], n[2]), M.escala(n[3], n[3] * 0.62, n[3])) }); });
      G.pintar(c, esc, 0, 0, e.W, e.H);

      /* flechas de empuje, apoyadas sobre cada placa */
      if (e.i === 1) [-1, 1].forEach(function (l) {
        var p = G.donde(esc, [l * (8.5 + hueco) - l * Math.sin(t * 5) * 0.3, 2.9, 3], 0, 0, e.W, e.H), a = e.k(1, 0.4) * (1 - e.kl(1, 0.4, e.pasos[1].dur - 0.5)), u = e.vertical ? 0.62 : 1;
        c.save(); c.globalAlpha = a; c.translate(p[0], p[1]); c.scale(-l * u, u);
        T.F(c, T.P([-90, -20, 10, -20, 10, -52, 84, 0, 10, 52, 10, 20, -90, 20]), e.ac("#ff9a5c")); T.F(c, T.P([-90, 0, 84, 0, 10, 52, 10, 20, -90, 20]), "rgba(70,20,60,.25)"); c.restore();
      });

      /* textos */
      if (e.i === 0) {
        var kt = e.k(0, 0.7), q = { x: e.W / 2, y: e.vertical ? e.H * 0.2 : e.H * 0.22, w: e.W * 0.8, h: e.H * 0.24, max: 112, fuente: FN, peso: 700, inter: 1.06 };
        c.save(); c.globalAlpha = kt; c.translate(0, (1 - kt) * 30); c.shadowColor = "rgba(40,15,60,.5)"; c.shadowBlur = 24; T.frase(c, e.titulo, Object.assign(q, { color: "#fff7ec" })); c.restore();
        return;
      }
      var z = e.zTitulo, op = { x: z.x, y: z.y, w: z.w * 0.94, h: z.h * 0.62, max: 42, fuente: FN, color: "#fff7ec" }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, op));
      cartel(c, b.x - 34, b.y - 16, b.w + 68, b.h + 32, "rgba(43,26,78,.82)"); T.frase(c, e.titulo, op);
      z = e.zTexto; var k = e.k(e.i, 0.45, 0.1), of = { x: z.x, y: z.y, w: z.w * 0.92, h: z.h * 0.86, max: 74, fuente: FN, color: "#2b1a4e" }, d = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, of));
      c.save(); c.translate(0, (1 - k) * 60); c.globalAlpha = k; cartel(c, d.x - 48, d.y - 26, d.w + 96, d.h + 52, "#fff7ec"); T.F(c, T.R(d.x - 48, d.y + d.h + 26, (d.w + 70) * e.kl(e.i, e.dur), 8), e.ac("#ff9a5c")); T.frase(c, e.txt, of); c.restore();
    }
  });
})();
