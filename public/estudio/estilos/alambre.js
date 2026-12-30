/* Alambre · ¿Cómo aterriza un avión?
   Todo es malla con caras oscuras: cada cara tapa de verdad lo que tiene atrás. Una sola aproximación, de lejos hasta que frena. */
(function () {
  var T = MybMotor.T, G = T.g3.geo, M = T.g3.m, FT = "Orbitron", TOQUE = 10.15, V0 = 17, TAN = Math.tan(3 * Math.PI / 180), RUEDA = 1.45, FRENA = 3.0;
  var esc = {};
  function guarda(k, f) { return esc[k] || (esc[k] = f()); }
  /* celda: relleno oscuro y borde de luz; la malla sale de repetirla */
  function celda(nom, fondo, linea, w, brillo) { return T.hacer("al-" + nom, 128, 128, function (k) { k.fillStyle = fondo; k.fillRect(0, 0, 128, 128); if (brillo) { k.strokeStyle = T.alfa(linea, 0.28); k.lineWidth = w * 4; k.strokeRect(0, 0, 128, 128); } k.strokeStyle = linea; k.lineWidth = w * 2; k.strokeRect(0, 0, 128, 128); }); }

  function alto(x, z) {
    var a = x < 0 ? T.clamp((-x - 13) / 26) : T.clamp((x - 34) / 30), f = T.clamp((-z - 95) / 70), k = Math.max(a * a * (3 - 2 * a), f * f * T.clamp((Math.abs(x) - 5) / 26));
    return -0.06 + k * (2 + 17 * T.fbm(x * 0.045 + 7, z * 0.045 + 3, 4)) - 0.0;
  }
  function terreno() { return guarda("ter", function () { var m = G.malla(), p = 3, x, z; for (x = -84; x < 84; x += p) for (z = -190; z < 330; z += p) G.quad(m, [x, alto(x, z), z + p], [x + p, alto(x + p, z + p), z + p], [x + p, alto(x + p, z), z], [x, alto(x, z), z]); return m; }); }
  /* pista: z = 0 es la cabecera, se aterriza hacia z negativa */
  function pista() { return guarda("pis", function () { var m = G.malla(), i; for (i = 0; i < 24; i++) G.quad(m, [-4.6, 0.02, -i * 5], [4.6, 0.02, -i * 5], [4.6, 0.02, -i * 5 - 5], [-4.6, 0.02, -i * 5 - 5]); return m; }); }
  function marcas() { return guarda("mar", function () { var m = G.malla(), q = function (x, z, w, l) { G.quad(m, [x - w / 2, 0.05, z], [x + w / 2, 0.05, z], [x + w / 2, 0.05, z - l], [x - w / 2, 0.05, z - l]); }, i; for (i = 0; i < 8; i++) q(-3.7 + i * 1.06, -1.2, 0.5, 5); for (i = 0; i < 17; i++) q(0, -11 - i * 6.2, 0.32, 3.4); [-1, 1].forEach(function (s) { q(s * 2.3, -22, 1.1, 6); q(s * 4.45, 0, 0.12, 118); }); return m; }); }
  var LUCES = []; for (var n = 0; n < 24; n++) LUCES.push([-5.2, 0.16, -n * 5, 0], [5.2, 0.16, -n * 5, 0]); for (n = 0; n < 9; n++) { LUCES.push([0, 0.16, 6 + n * 5, 1]); if (n === 3) LUCES.push([-1.6, 0.16, 21, 1], [1.6, 0.16, 21, 1], [-3, 0.16, 21, 1], [3, 0.16, 21, 1]); } for (n = 0; n < 7; n++) LUCES.push([-4.5 + n * 1.5, 0.16, 1, 2]);
  function focos() { return guarda("foc", function () { return G.unir(LUCES.map(function (l) { return [G.caja(0.2, 0.2, 0.2), M.mover(l[0], l[1], l[2])]; })); }); }

  /* une anillos de puntos con caras */
  function forro(an, tapaA, tapaB) { var m = G.malla(), i, j, N = an[0].length; for (i = 0; i < an.length - 1; i++) for (j = 0; j < N; j++) { var b = (j + 1) % N; G.quad(m, an[i][j], an[i][b], an[i + 1][b], an[i + 1][j]); } [tapaA && an[0], tapaB && an[an.length - 1]].forEach(function (r) { if (!r) return; var c = [0, 1, 2].map(function (k) { return r.reduce(function (s, p) { return s + p[k]; }, 0) / N; }); for (j = 0; j < N; j++) G.tri(m, c, r[j], r[(j + 1) % N], [[0.5, 0.5], [0, 0], [1, 0]]); }); return m; }
  function aro(z, r, y, N, ry) { var o = []; for (var j = 0; j < N; j++) { var a = (j + 0.5) / N * T.TAU; o.push([Math.cos(a) * r, y + Math.sin(a) * (ry || r), z]); } return o; }
  /* tabla con perfil de ala entre dos secciones [x, y, zAdelante, zAtras, espesor] */
  function tabla(a, b, nx, nz) { var m = G.malla(), P = function (u, v, s) { var x = T.lerp(a[0], b[0], u), y = T.lerp(a[1], b[1], u), z0 = T.lerp(a[2], b[2], u), z1 = T.lerp(a[3], b[3], u), e = T.lerp(a[4], b[4], u) * Math.sqrt(Math.max(0, 1 - Math.pow(v * 1.5 - 0.45, 2) / 1.21)); return [x, y + s * e, T.lerp(z0, z1, v)]; }; for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) [1, -1].forEach(function (s) { G.quad(m, P(i / nx, j / nz, s), P((i + 1) / nx, j / nz, s), P((i + 1) / nx, (j + 1) / nz, s), P(i / nx, (j + 1) / nz, s)); }); return m; }
  function plana(p) { return G.quad(G.malla(), p[0], p[1], p[2], p[3]); }

  function piezas() {
    return guarda("avion", function () {
      var P = {}, fus = [[-4.5, 0.06, -0.12], [-4.28, 0.26, -0.09], [-3.9, 0.44, -0.04], [-3.35, 0.58, 0], [-2.5, 0.64, 0], [-1.6, 0.64, 0], [-0.7, 0.64, 0], [0.2, 0.64, 0], [1.1, 0.64, 0], [2.0, 0.62, 0.02], [2.9, 0.50, 0.10], [3.7, 0.33, 0.22], [4.4, 0.13, 0.33]];
      P.cuerpo = G.unir([[forro(fus.map(function (f) { return aro(f[0], f[1], f[2], 12); }), true, true)]].concat([[tabla([0, 0.62, 2.7, 4.15, 0.07], [0.001, 0.62, 2.7, 4.15, 0.07], 1, 1)]]));
      /* deriva: la misma tabla parada */
      P.deriva = G.unir([[tabla([0.45, 0, 2.75, 4.25, 0.07], [2.15, 0, 3.85, 4.65, 0.03], 3, 3), M.giroZ(Math.PI / 2)]]);
      [-1, 1].forEach(function (s) {
        var c = s > 0 ? "d" : "i";
        P["ala" + c] = G.unir([[tabla([s * 0.5, -0.28, -1.0, 0.72, 0.15], [s * 2.0, -0.17, -0.12, 0.92, 0.11], 3, 3)], [tabla([s * 2.0, -0.17, -0.12, 0.92, 0.11], [s * 3.7, -0.04, 0.88, 1.42, 0.08], 3, 3)], [tabla([s * 3.7, -0.04, 0.88, 1.75, 0.08], [s * 5.4, 0.1, 1.86, 2.35, 0.035], 3, 3)], [tabla([s * 5.4, 0.1, 1.86, 2.35, 0.035], [s * 5.55, 0.62, 2.3, 2.62, 0.02], 1, 1)]]);
        P["est" + c] = tabla([s * 0.25, 0.32, 3.2, 4.2, 0.06], [s * 2.0, 0.46, 4.1, 4.6, 0.025], 3, 2);
        P["motor" + c] = G.unir([[forro([[-1.55, 0.3], [-1.5, 0.37], [-1.1, 0.4], [-0.55, 0.39]].map(function (f) { return aro(f[0], f[1], 0, 10); }))], [forro([[-1.4, 0.3], [-1.35, 0.05]].map(function (f) { return aro(f[0], f[1], 0, 10); }))], [forro([[-0.6, 0.27], [0.05, 0.22], [0.35, 0.12]].map(function (f) { return aro(f[0], f[1], 0, 10); }), false, true)], [plana([[0, 0.3, -1.0], [0, 0.62, -0.9], [0, 0.62, 0.4], [0, 0.25, 0.2]])]]);
        P["manga" + c] = forro([[-0.55, 0.39], [-0.1, 0.35], [0.1, 0.3]].map(function (f) { return aro(f[0], f[1], 0, 10); }));
        /* flaps: con la bisagra en el origen */
        P["flapA" + c] = tabla([s * 0.62, 0, 0, 0.62, 0.05], [s * 2.0, 0.1, 0.13, 0.66, 0.045], 3, 1); P["flapB" + c] = tabla([s * 2.05, 0, 0, 0.5, 0.045], [s * 3.6, 0.12, 0.44, 0.84, 0.035], 3, 1);
        P["spo" + c] = G.unir([0, 1, 2, 3].map(function (n) { var x = 1.05 + n * 0.62, z = n * 0.12, y = n * 0.05; return [plana([[s * x, y, z], [s * (x + 0.54), y + 0.04, z + 0.1], [s * (x + 0.54), y + 0.04, z + 0.52], [s * x, y, z + 0.42]])]; }));
      });
      P.pata = G.unir([[G.caja(0.09, 0.9, 0.09), M.mover(0, -0.45, 0)], [G.caja(0.5, 0.08, 0.08), M.mover(0, -0.86, 0)]]); P.rueda = G.unir([-1, 1].map(function (s) { return [G.cilindro(0.24, 0.24, 0.16, 10), M.serie(M.mover(s * 0.24 + 0.08, 0, 0), M.giroZ(Math.PI / 2))]; }));
      return P;
    });
  }
  function avion(o, tex, act, goma) { /* o: x, y, z, cab, ala, flap, spo, rev, tren, rueda */
    var P = piezas(), B = M.serie(M.mover(o.x, o.y, o.z), M.giroX(o.cab), M.giroZ(o.ala || 0)), L = [], p = function (g, m, tx) { L.push({ g: P[g], m: m ? M.por(B, m) : B, textura: tx || tex, propia: 1, dosCaras: true }); };
    p("cuerpo"); p("deriva"); ["d", "i"].forEach(function (c) {
      var s = c === "d" ? 1 : -1; p("ala" + c); p("est" + c); p("motor" + c, M.mover(s * 1.85, -0.62, -0.35)); p("manga" + c, M.mover(s * 1.85, -0.62, -0.35 + o.rev * 0.42), act);
      p("flapA" + c, M.serie(M.mover(0, -0.27, 0.72 + o.flap * 0.18), M.giroX(-o.flap * 0.72)), act); p("flapB" + c, M.serie(M.mover(0, -0.17, 0.92 + o.flap * 0.16), M.giroX(-o.flap * 0.66)), act); p("spo" + c, M.serie(M.mover(0, -0.09, 0.28), M.giroX(o.spo * 0.95)), act);
      if (o.tren > 0) { var tm = M.serie(M.mover(s * 0.95, -0.25, 0.75), M.giroZ(s * (1 - o.tren) * 1.5)); p("pata", tm); p("rueda", M.serie(tm, M.mover(0, -0.92, 0), M.giroX(o.rueda)), goma); }
    });
    if (o.tren > 0) { var t1 = M.serie(M.mover(0, -0.42, -3.1), M.giroX(-(1 - o.tren) * 1.6), M.escala(0.8)); p("pata", t1); p("rueda", M.serie(t1, M.mover(0, -0.92, 0), M.giroX(o.rueda)), goma); }
    return { L: L, B: B };
  }

  function estado(t) {
    var d = t - TOQUE, z = d < 0 ? -9 - d * V0 : -9 - (V0 * Math.min(d, FRENA) - V0 * Math.pow(Math.min(d, FRENA), 2) / (2 * FRENA)), falta = Math.max(0, z + 9), niv = T.suave((t - 7.0) / 1.7), baja = T.suave((d - 0.35) / 1.0);
    return { x: 0, z: z, y: RUEDA - 0.27 + falta * TAN + 0.36 * niv * (1 - baja), cab: T.lerp(T.lerp(-0.01, 0.16, niv), 0, baja), ala: d < 0 ? Math.sin(t * 1.3) * 0.045 * (1 - niv * 0.7) : 0, flap: T.lerp(0.35 * T.suave((t - 2.6) / 1.2), 1, T.suave((t - 6.4) / 1.4)), spo: T.suave((d - 0.15) / 0.5), rev: T.suave((d - 0.4) / 0.6), tren: T.suave((t - 3.2) / 1.3), rueda: d < 0 ? 0 : (z + 9) / 0.24 };
  }
  function mz(a, b, k) { return a.map(function (v, i) { return T.lerp(v, b[i], k); }); }

  /* marco de instrumento: esquinas cortadas, sin caja redondeada */
  function marco(c, x, y, w, h, k, ac) { var q = 22, p = T.P([x + q, y, x + w, y, x + w, y + h - q, x + w - q, y + h, x, y + h, x, y + q]); c.save(); c.globalAlpha *= T.clamp(k * 1.5); T.F(c, p, "rgba(4,10,28,.80)"); T.S(c, p, "rgba(70,228,255,.35)", 1.5); c.lineCap = "butt"; T.L(c, [x, y + q + 34, x, y + q, x + q, y, x + q + 90 * k, y], ac, 5); T.L(c, [x + w, y + h - q - 34, x + w, y + h - q, x + w - q, y + h, x + w - q - 90 * k, y + h], ac, 5); c.restore(); }
  function nota(c, s, p, dx, dy, k, ac, W) { if (k <= 0) return; T.tipo(c, 32, FT, 600); var w = c.measureText(s).width + 36, x = T.clamp(p[0] + dx, w / 2 + 24, W - w / 2 - 24), y = p[1] + dy; c.save(); c.globalAlpha = T.clamp(k * 2); c.strokeStyle = ac; c.lineWidth = 2.5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(T.lerp(p[0], x, k), T.lerp(p[1], y + (dy < 0 ? 26 : -26), k)); c.stroke(); T.F(c, T.C(p[0], p[1], 6), ac); T.S(c, T.C(p[0], p[1], 12), ac, 2); if (k > 0.6) { T.F(c, T.P([x - w / 2 + 10, y - 26, x + w / 2, y - 26, x + w / 2, y + 16, x + w / 2 - 10, y + 26, x - w / 2, y + 26, x - w / 2, y - 16]), "rgba(4,12,32,.92)"); c.fillStyle = "#d8fbff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y + 2); } c.restore(); }

  MybMotor.registrar("alambre", {
    fuentes: [FT],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, z = e.zDibujo, ac = e.ac("#46e4ff"), AM = "#ffc861", j;
      var S = estado(t), av = [S.x, S.y, S.z], k01 = T.suave(e.kl(1, 1.2)), k12 = T.suave(e.kl(2, 1.3)), k23 = T.suave(e.kl(3, 1.2, 0.1)), lej = v ? 1.55 : q ? 1.3 : 1, f = v ? 46 : 40;
      /* cámaras relativas al avión: de frente, de costado, de atrás y desde arriba */
      var C = [[[8.5 * lej, 0.2, -11 * lej], v ? [0, 1.7, 0] : [-0.6, 2.3, 0]], [[19 * lej, 1.6, -5 * lej], v ? [0, -0.5, -2.3] : q ? [0, 0.3, -3.0] : [0, 0.3, -5.0]], [[7.6 * lej, 2.3, 11.6 * lej], v ? [0, 0.1, -1] : [0.6, 0.2, -2]], [[7.8 * lej, 6.4 * lej, 9 * lej], v ? [0, -0.6, 0] : [0.2, -1.5, 0.6]]];
      var K = [0, 1].map(function (n) { return i === 0 ? C[0][n] : i === 1 ? mz(C[0][n], C[1][n], k01) : i === 2 ? mz(C[1][n], C[2][n], k12) : mz(C[2][n], C[3][n], k23); }), der = e.desde(3) > 0 ? e.desde(3) * 0.09 : 0, ojo = [K[0][0] * Math.cos(der) + K[0][2] * Math.sin(der), K[0][1], K[0][2] * Math.cos(der) - K[0][0] * Math.sin(der)].map(function (a, n) { return a + av[n]; });
      ojo[1] = Math.max(ojo[1], 1.0); if (i < 2 || k12 < 0.4) { var tz = TOQUE; ojo[1] += Math.sin(t * 0.9) * 0.12; } var mira = K[1].map(function (a, n) { return a + av[n]; });
      /* cielo */
      var tt = T.g3.donde({ ojo: ojo, mira: mira, fov: f }, [ojo[0] + (mira[0] - ojo[0]) * 60, ojo[1], ojo[2] + (mira[2] - ojo[2]) * 60], 0, 0, W, H), hz = tt[1]; c.fillStyle = "#040a1c"; c.fillRect(0, 0, W, H); c.fillStyle = T.lin(c, 0, hz - H * 0.75, 0, hz + 40, ["#040a1c", "#07163a", "#0f3a63"]); c.fillRect(0, 0, W, Math.max(0, hz + 60));
      var gx = Math.atan2(mira[0] - ojo[0], -(mira[2] - ojo[2])); for (j = 0; j < 90; j++) { var sx = ((T.azar(j * 3 + 1) * 2.4 - gx * 1.15) % 2.4 + 2.4) % 2.4 / 1.2 * W * 0.9 - W * 0.2, sy = hz - 30 - T.azar(j * 5 + 2) * H * 0.7; c.fillStyle = "rgba(216,251,255," + (0.25 + 0.5 * T.azar(j)) + ")"; c.fillRect(sx, sy, 2.4, 2.4); }
      var tex = celda("av" + ac, "#071a38", T.mezcla(ac, "#ffffff", 0.35), 6, true), fre = i === 3 && e.lt > 0.35, A = avion(S, tex, fre ? celda("act", "#3a2608", "#ffd98c", 8, true) : tex, fre ? celda("gomA", "#2a1c08", "#ffc861", 4, false) : celda("gom", "#04122c", "#5fd0ee", 4, false)), esc3 = { ojo: ojo, mira: mira, fov: f, sombra: 0, cielo: "#ffffff", suelo: "#ffffff", luz: [0.3, 1, 0.3], niebla: { color: "#0f3a63", desde: 34, hasta: 150 }, objetos: [{ g: terreno(), textura: celda("ter", "#051026", "#2a86b8", 4.2, false), propia: 1, dosCaras: true }, { g: pista(), textura: celda("pis", "#030817", "#1d5f86", 2, false), propia: 1, dosCaras: true }, { g: marcas(), color: "#9fdcee", propia: 1, dosCaras: true }, { g: focos(), color: "#ffe2a6", propia: 1 }].concat(A.L) };
      T.g3.pintar(c, esc3, 0, 0, W, H);
      var D = function (p) { return T.g3.donde(esc3, p, 0, 0, W, H); }, Q = function (p) { return D(M.punto(A.B, p)); };
      /* brillo de las luces de pista */
      c.save(); c.globalCompositeOperation = "lighter"; var ha = T.hacer("al-halo", 64, 64, function (k) { k.fillStyle = T.rad(k, 32, 32, 0, 32, ["rgba(255,226,166,.9)", "rgba(255,190,90,.25)", "rgba(255,170,60,0)"]); k.fillRect(0, 0, 64, 64); }); LUCES.forEach(function (l, n) { var p = D(l); if (!p[2] || p[0] < -60 || p[0] > W + 60) return; var d = Math.hypot(l[0] - ojo[0], l[1] - ojo[1], l[2] - ojo[2]); if (d > 130) return; var r = T.clamp(520 / d, 7, 70); if (l[3] === 1) { var on = ((t * 2.2 + l[2] / 50) % 1 + 1) % 1; r *= 0.8 + 1.3 * Math.max(0, 1 - on * 4); } c.globalAlpha = T.clamp(1.25 - d / 130); c.drawImage(ha, p[0] - r, p[1] - r, r * 2, r * 2); });
      /* resplandor general de los trazos */
      var g = T.tela("al-g", W * e.px * 0.25, H * e.px * 0.25), h = T.tela("al-h", g.width >> 1, g.height >> 1); g.getContext("2d").drawImage(c.canvas, 0, 0, g.width, g.height); h.getContext("2d").drawImage(g, 0, 0, h.width, h.height); c.globalAlpha = 0.32; c.drawImage(h, 0, 0, W, H); c.restore();
      /* guía de descenso: portales sobre la línea de tres grados */
      var kg = i === 0 ? T.suave((e.lt - 0.5) / 0.9) * 0.8 : i === 1 ? 1 : i === 2 ? 1 - T.clamp(k12 * 1.4) : 0;
      if (kg > 0) {
        var gp = function (zz) { return [0, RUEDA - 0.27 + Math.max(0, zz + 9) * TAN, zz]; }; c.save(); c.lineJoin = "round";
        var a0 = D(gp(S.z - 5.4)), lar = i === 1 ? 3.5 + 15 * T.suave(e.lt / 1.4) : 13, b0 = D(gp(S.z - 5.4 - lar)); if (a0[2] && b0[2]) { c.globalAlpha = kg; T.L(c, [a0[0], a0[1], b0[0], b0[1]], AM, 5); if (i === 1) { T.F(c, T.C(b0[0], b0[1], 8), AM); } }
        for (j = 1; j < 6; j++) { var zz = S.z - 4.5 - (j * 3.1), p4 = gp(zz), s4 = 1.15, pt = [[-s4, -s4], [s4, -s4], [s4, s4], [-s4, s4]].map(function (d) { return D([d[0], p4[1] + d[1], zz]); }); if (i === 1 && zz < S.z - 5.4 - lar) continue; if (!pt.every(function (p) { return p[2]; })) continue; c.globalAlpha = kg * (0.95 - j * 0.12); T.S(c, T.P([].concat.apply([], pt.map(function (p) { return [p[0], p[1]]; }))), AM, 2.6); }
        c.restore();
      }
      if (i === 1) { /* el ángulo: horizontal de puntos contra la línea que baja */
        var ka = T.suave((e.lt - 1.0) / 0.8), P0 = [0, S.y, S.z - 5.4], L1 = 18.5, o = D(P0), hh = D([0, S.y, P0[2] - L1 * ka]), bb = D([0, S.y - L1 * TAN * ka, P0[2] - L1 * ka]); if (ka > 0) { c.save(); T.F(c, T.P([o[0], o[1], hh[0], hh[1], bb[0], bb[1]]), "rgba(255,200,97,.28)"); c.setLineDash([12, 10]); T.L(c, [o[0], o[1], hh[0], hh[1]], "#d8fbff", 3.5); c.setLineDash([]); c.restore(); var kr = T.clamp((e.lt - 1.6) / 0.4); if (kr > 0) { c.save(); c.globalAlpha = kr; T.tipo(c, v ? 92 : q ? 78 : 96, FT, 600); c.textAlign = "right"; c.textBaseline = "alphabetic"; c.strokeStyle = "rgba(4,10,28,.9)"; c.lineWidth = 14; c.lineJoin = "round"; var xx = Math.min(hh[0], W - 90), yy = hh[1] - 26; c.strokeText("3°", xx, yy); c.fillStyle = AM; c.fillText("3°", xx, yy); c.restore(); } }
      }
      if (i === 2) { /* nariz arriba: eje del avión contra el piso */
        var kn = T.suave((e.lt - 1.5) / 0.7), cola = [0, 0.1, 4.6], pc = M.punto(A.B, cola), u0 = D(pc), u1 = D([pc[0], pc[1], pc[2] - 13.5]), u2 = Q([0, 0.1, 4.6 - 13.5]); if (kn > 0) { c.save(); c.globalAlpha = kn; T.F(c, T.P([u0[0], u0[1], u1[0], u1[1], u2[0], u2[1]]), "rgba(255,200,97,.22)"); c.setLineDash([12, 10]); T.L(c, [u0[0], u0[1], T.lerp(u0[0], u1[0], kn), T.lerp(u0[1], u1[1], kn)], "#d8fbff", 3.5); c.setLineDash([]); T.L(c, [u0[0], u0[1], T.lerp(u0[0], u2[0], kn), T.lerp(u0[1], u2[1], kn)], AM, 5); T.F(c, T.C(u0[0], u0[1], 8), AM); var dx = u2[0] - u1[0], dy = u2[1] - u1[1]; T.L(c, [u1[0] + dx * 0.12, u1[1] + dy * 0.12, u1[0] + dx * 0.9, u1[1] + dy * 0.9], AM, 4); var l = Math.hypot(dx, dy) || 1; T.F(c, T.P([u2[0], u2[1], u2[0] - dx / l * 20 - dy / l * 11, u2[1] - dy / l * 20 + dx / l * 11, u2[0] - dx / l * 20 + dy / l * 11, u2[1] - dy / l * 20 - dx / l * 11]), AM); c.restore(); } nota(c, "nariz", Q([0, 0.45, -3.6]), v ? -40 : -130, v ? -150 : -96, T.suave((e.lt - 1.9) / 0.5), AM, W); }
      if (i === 3) {
        var hu = T.clamp((t - TOQUE) / 0.9); if (hu > 0 && hu < 1) { c.save(); [-1, 1].forEach(function (s) { for (var n = 0; n < 5; n++) { var p = D([s * 0.95 + (T.azar(n) - 0.5) * hu * 1.4, 0.2 + hu * (0.5 + T.azar(n + 5)), S.z + 1.2 + hu * (1.5 + n * 0.7)]); T.S(c, T.C(p[0], p[1], (10 + 46 * hu) * (0.6 + T.azar(n + 9) * 0.6)), "rgba(216,251,255," + 0.55 * (1 - hu) + ")", 2.4); } }); c.restore(); }
        nota(c, "alas", Q([-2.2, -0.05, 0.95]), v ? -30 : q ? -90 : -240, v ? -230 : q ? -130 : -80, T.suave((e.lt - 0.9) / 0.5), AM, W); nota(c, "motores", Q([1.85, -0.24, -1.2]), v ? 60 : q ? 90 : 230, v ? -230 : q ? -150 : -110, T.suave((e.lt - 1.3) / 0.5), AM, W); nota(c, "ruedas", Q([0.95, -1.1, 0.75]), v ? 90 : q ? 130 : 250, v ? 170 : q ? 95 : 110, T.suave((e.lt - 1.7) / 0.5), AM, W);
      }
      /* velo y textos */
      if (i === 0) {
        var o1 = { x: W / 2, y: v ? 430 : q ? 200 : 210, w: v ? 780 : q ? 800 : 1360, h: v ? 380 : 250, max: v ? 104 : q ? 92 : 112, fuente: FT, peso: 600, inter: 1.14 }; c.fillStyle = T.lin(c, 0, 0, 0, o1.y + 260, ["rgba(4,10,28,.85)", "rgba(4,10,28,.55)", "rgba(4,10,28,0)"]); c.fillRect(0, 0, W, o1.y + 260);
        var Bx = T.frase(c, e.titulo, Object.assign({ letra: function (c, l, x, y, n) { var a = T.clamp((e.lt - n * 0.03) / 0.3); if (a <= 0) return; c.lineJoin = "round"; c.strokeStyle = "rgba(70,228,255,.35)"; c.lineWidth = 9; c.globalAlpha = a; c.strokeText(l, x, y); c.strokeStyle = ac; c.lineWidth = 3; c.strokeText(l, x, y); c.globalAlpha = T.clamp((e.lt - 0.25 - n * 0.03) / 0.3); c.fillStyle = "#d8fbff"; c.fillText(l, x, y); } }, o1)); T.L(c, [W / 2 - 200 * T.sal(e.lt), Bx.y + Bx.h + 26, W / 2 + 200 * T.sal(e.lt), Bx.y + Bx.h + 26], ac, 4);
      } else {
        var zt = e.zTitulo, z2 = e.zTexto; c.fillStyle = T.lin(c, 0, 0, 0, v ? 330 : 170, ["rgba(4,10,28,.92)", "rgba(4,10,28,.6)", "rgba(4,10,28,0)"]); c.fillRect(0, 0, W, v ? 330 : 170); T.frase(c, e.titulo, { x: zt.x, y: zt.y - (v ? 0 : 12), w: zt.w * 0.94, h: v ? 100 : 52, max: v ? 48 : 42, fuente: FT, peso: 600, color: "#d8fbff" });
        var of = { x: z2.x, y: z2.y + (v ? 0 : 8), w: z2.w * 0.92, h: v ? 170 : 104, max: v ? 66 : q ? 54 : 62, fuente: FT, peso: 600, inter: 1.16 }, B = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, of)), kb = T.sal(e.lt / 0.5); marco(c, W / 2 - (B.w / 2 + 48) * kb, B.y - 28, (B.w + 96) * kb, B.h + 56, kb, ac); T.frase(c, e.txt, Object.assign({}, of, { letra: function (c, l, x, y, n) { var a = e.lt * 42 - n - 8; if (a <= 0) return; c.fillStyle = a < 3 ? ac : "#eafdff"; c.fillText(l, x, y); } }));
      }
    }
  });
})();
