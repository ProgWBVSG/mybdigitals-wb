/* Videoensayo de recortes · ¿De dónde salió el jean? */
(function () {
  var T = MybMotor.T, FN = "Anton", FC = "Libre Caslon Text", PI = Math.PI, TINTA = "#161412", PAPEL = "#e9e4d8", BLANCO = "#f6f2e8", ROJO = "#c23a2b";
  function g(v, a) { return "rgba(" + v + "," + v + "," + v + "," + (a === undefined ? 1 : a) + ")"; }

  /* grano de papel en una baldosa, para rasgar bordes y ensuciar */
  var grano; function gr() { if (grano) return grano; var N = 256, a = new Float32Array(N * N), i; function capa(p, f) { var m = N / p; for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var u = x / p, v = y / p, x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0, q = function (b, d) { return T.azar(((b + m) % m) * 13.7 + ((d + m) % m) * 91.3 + p); }; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); a[y * N + x] += f * T.lerp(T.lerp(q(x0, y0), q(x0 + 1, y0), fx), T.lerp(q(x0, y0 + 1), q(x0 + 1, y0 + 1), fx), fy); } } capa(32, 0.4); capa(8, 0.32); capa(4, 0.16); for (i = 0; i < N * N; i++) a[i] += T.azar(i) * 0.12; return grano = a; }

  /* recorte: el dibujo en grises pasa por trama, con borde blanco rasgado y sombra. Devuelve { n, m } (m = margen) */
  function recorte(clave, w, h, px, pinta, o) {
    o = o || {}; var m = 34, ti = T.rgb(o.tinta || TINTA), pa = T.rgb(o.papel || "#d9d2c1"), n = T.hacer("ens-" + clave, (w + 2 * m) * px, (h + 2 * m) * px, function (c, W, H) {
      var A = T.lienzo(W, H), k = A.getContext("2d"); k.scale(px, px); k.translate(m, m); k.lineCap = "round"; k.lineJoin = "round"; pinta(k);
      var f = 15 * px, sw = Math.ceil(W / f), sh = Math.ceil(H / f), S = T.lienzo(sw, sh), s = S.getContext("2d"); s.imageSmoothingQuality = "high"; s.drawImage(A, 0, 0, sw, sh);
      var B = T.lienzo(W, H), b = B.getContext("2d"); b.imageSmoothingQuality = "high"; b.drawImage(S, 0, 0, W, H);
      var a = k.getImageData(0, 0, W, H), da = a.data, db = b.getImageData(0, 0, W, H).data, G = gr(), pas = PI * 2 / ((o.paso || 5.4) * px), gx = 1 / px * 0.8;
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var i = (y * W + x) * 4, no = G[((y * gx | 0) & 255) * 256 + ((x * gx | 0) & 255)], al = da[i + 3];
        if (al > 120) { var l = da[i] / 255 + (no - 0.5) * 0.1, u = (x + y) * 0.7071 * pas, v = (x - y) * 0.7071 * pas, q = (Math.cos(u) + Math.cos(v)) * 0.25 + 0.5, z = T.clamp(((1.04 - l * 1.1) - q) * 3.2 + 0.5); for (var j = 0; j < 3; j++) da[i + j] = pa[j] + (ti[j] - pa[j]) * z; da[i + 3] = 255; }
        else if (!o.sinBorde && db[i + 3] / 255 > 0.05 + no * 0.3) { var e = 244 - (no * 26 | 0); da[i] = e; da[i + 1] = e - 4; da[i + 2] = e - 14; da[i + 3] = 255; } else da[i + 3] = 0;
      }
      k.putImageData(a, 0, 0); if (!o.sinBorde) { c.shadowColor = "rgba(20,12,4,.5)"; c.shadowBlur = 16 * px; c.shadowOffsetX = 7 * px; c.shadowOffsetY = 11 * px; } c.drawImage(A, 0, 0);
    }); return { n: n, w: w + 2 * m, h: h + 2 * m };
  }
  /* hoja: bordes rasgados (lados = "adis": arriba derecha inferior izquierda) o cortados */
  function hoja(clave, w, h, px, col, lados, pinta) {
    var m = 26, n = T.hacer("ens-h" + clave, (w + 2 * m) * px, (h + 2 * m) * px, function (c) {
      c.scale(px, px); c.translate(m, m);
      function borde(s, amp, ex) { var p = [], lado = function (x0, y0, x1, y1, l, k) { var r = lados.indexOf(l) >= 0, d = Math.hypot(x1 - x0, y1 - y0), N = Math.ceil(d / (r ? 6 : 60)), nx = (y1 - y0) / d, ny = -(x1 - x0) / d; for (var i = 0; i < N; i++) { var q = r ? (T.azar(i * 3.1 + s + k) - 0.5) * amp + Math.sin(i * 0.23 + k + s) * amp * 0.9 + Math.sin(i * 0.071 + k) * amp * 1.2 + ex : 0; p.push(x0 + (x1 - x0) * i / N + nx * q, y0 + (y1 - y0) * i / N + ny * q); } }; lado(0, 0, w, 0, "a", 1); lado(w, 0, w, h, "d", 20); lado(w, h, 0, h, "i", 40); lado(0, h, 0, 0, "s", 60); return p; }
      c.save(); c.shadowColor = "rgba(20,12,4,.42)"; c.shadowBlur = 15 * px; c.shadowOffsetX = 5 * px; c.shadowOffsetY = 9 * px; T.F(c, T.P(borde(3, 5, 3)), BLANCO); c.restore();
      var f = T.P(borde(9, 4, -4)); T.F(c, f, col); c.save(); c.beginPath(); f(c); c.clip();
      for (var i = 0; i < w * h / 900; i++) { var x = T.azar(i + 5) * w, y = T.azar(i + 905) * h, a = T.azar(i + 77) * PI; T.L(c, [x, y, x + Math.cos(a) * 9, y + Math.sin(a) * 9], i % 2 ? "rgba(255,255,255,.12)" : "rgba(60,40,20,.09)", 1); }
      c.fillStyle = T.lin(c, 0, 0, w, h, ["rgba(255,255,255,.12)", "rgba(255,255,255,0)", "rgba(70,40,10,.13)"]); c.fillRect(0, 0, w, h); if (pinta) pinta(c, w, h); c.restore();
    }); return { n: n, w: w + 2 * m, h: h + 2 * m };
  }
  function cinta(c, x, y, w, rot) { c.save(); c.translate(x, y); c.rotate(rot); var p = [], h = 40, i; for (i = 0; i <= 6; i++) p.push(-w / 2 + (i % 2 ? 6 : 0), -h / 2 + i * h / 6); for (i = 6; i >= 0; i--) p.push(w / 2 - (i % 2 ? 6 : 0), -h / 2 + i * h / 6); T.F(c, T.P(p), "rgba(222,205,150,.72)"); c.fillStyle = T.lin(c, 0, -h / 2, 0, h / 2, ["rgba(255,255,255,.35)", "rgba(255,255,255,0)", "rgba(120,90,30,.18)"]); c.fillRect(-w / 2 + 5, -h / 2, w - 10, h); for (i = 0; i < 5; i++) T.L(c, [-w / 2 + 8, -h / 2 + 5 + i * 7.5, w / 2 - 8, -h / 2 + 7 + i * 7.5], "rgba(255,255,255,.16)", 1.5); c.restore(); }

  /* ── dibujos en grises ── */
  function sarga(k, f, paso, a) { k.save(); k.beginPath(); f(k); k.clip(); for (var i = -200; i < 260; i++) { k.beginPath(); k.moveTo(i * paso, -20); k.lineTo(i * paso + 420, 900); k.strokeStyle = g(255, a); k.lineWidth = paso * 0.3; k.stroke(); } k.restore(); }
  function costura(k, p, col) { k.save(); k.setLineDash([9, 5]); T.L(k, p, col || g(225), 3.2); k.restore(); }
  function jean(k) { /* 440 × 780 */
    var f = function (q) { q.moveTo(62, 0); q.quadraticCurveTo(220, 16, 378, 0); q.bezierCurveTo(396, 90, 418, 190, 428, 330); q.bezierCurveTo(436, 480, 424, 640, 418, 776); q.quadraticCurveTo(340, 790, 262, 776); q.bezierCurveTo(262, 620, 246, 420, 224, 268); q.lineTo(214, 268); q.bezierCurveTo(194, 420, 178, 620, 178, 776); q.quadraticCurveTo(100, 790, 22, 776); q.bezierCurveTo(16, 640, 4, 480, 12, 330); q.bezierCurveTo(22, 190, 44, 90, 62, 0); q.closePath(); };
    T.F(k, f, T.lin(k, 0, 0, 440, 0, [g(26), g(92), g(48), g(24), g(96), g(60), g(16)])); k.save(); k.beginPath(); f(k); k.clip();
    /* gastado en muslos y rodillas, sombra en la entrepierna */
    [[104, 330, 58, 150, 165], [326, 330, 58, 150, 150], [94, 560, 46, 90, 140], [340, 560, 46, 90, 130]].forEach(function (q) { k.save(); k.translate(q[0], q[1]); k.scale(1, q[3] / q[2]); T.F(k, T.C(0, 0, q[2]), T.rad(k, 0, 0, 0, q[2], [g(q[4], 0.85), g(q[4], 0)])); k.restore(); });
    T.F(k, T.E(220, 330, 54, 170), T.rad(k, 220, 300, 10, 150, [g(4, 0.8), g(4, 0)]));
    /* arrugas */
    [[214, 262, 150, 280, 84, 262], [226, 262, 296, 282, 360, 262], [212, 286, 150, 318, 96, 312], [230, 286, 290, 320, 346, 316], [40, 470, 100, 492, 172, 470], [268, 474, 340, 496, 410, 470], [44, 500, 90, 512, 168, 500], [272, 508, 330, 520, 400, 502], [30, 700, 100, 716, 176, 696], [266, 700, 340, 718, 414, 698]].forEach(function (q, i) { T.L(k, q, g(10, 0.7), 8); T.L(k, [q[0], q[1] + 7, q[2], q[3] + 7, q[4], q[5] + 7], g(210, 0.42), 5); });
    k.restore(); sarga(k, f, 6.4, 0.1);
    k.save(); k.beginPath(); f(k); k.clip();
    /* pretina, presillas y botón */
    T.F(k, T.P([50, -4, 220, 14, 390, -4, 398, 44, 220, 60, 44, 44]), T.lin(k, 50, 0, 390, 0, [g(40), g(112), g(74), g(34)])); costura(k, [46, 40, 220, 55, 396, 40]); costura(k, [54, 6, 220, 21, 386, 6]);
    [92, 150, 296, 352].forEach(function (x) { T.F(k, T.R(x - 9, 0, 18, 62, 3), g(118)); T.S(k, T.R(x - 9, 0, 18, 62, 3), g(14), 3); });
    T.L(k, [44, 48, 220, 64, 398, 48], g(8), 5);
    /* bragueta */
    T.L(k, [222, 60, 222, 268], g(6), 6); costura(k, [258, 62, 264, 170, 226, 236]); costura(k, [248, 62, 253, 166, 226, 222]);
    /* bolsillos con boca curva */
    [[1, 0], [-1, 440]].forEach(function (q) { var X = function (x) { return q[1] + q[0] * x; }; k.beginPath(); k.moveTo(X(70), 56); k.bezierCurveTo(X(84), 120, X(120), 150, X(188), 156); k.lineTo(X(188), 56); k.closePath(); k.save(); k.beginPath(); k.moveTo(X(30), 160); k.lineTo(X(44), 40); k.lineTo(X(150), 56); k.bezierCurveTo(X(146), 120, X(110), 160, X(30), 168); k.closePath(); k.fillStyle = g(118, 0.55); k.fill(); k.restore(); T.L(k, [X(150), 56, X(146), 128, X(104), 164, X(28), 170], g(6), 8); costura(k, [X(160), 58, X(156), 136, X(110), 176, X(26), 182]); costura(k, [X(170), 58, X(166), 144, X(114), 188, X(24), 194]); });
    /* bolsillito para el reloj */
    T.F(k, T.P([66, 92, 134, 98, 122, 150, 62, 160]), g(84)); costura(k, [66, 96, 134, 102]); T.L(k, [66, 90, 134, 96], g(8), 4);
    T.L(k, [30, 60, 14, 300, 24, 770], g(150, 0.35), 5); T.L(k, [410, 60, 424, 300, 414, 770], g(150, 0.3), 5); costura(k, [212, 280, 186, 500, 186, 770]); costura(k, [232, 280, 256, 500, 254, 770]);
    /* botamanga */
    [[18, 182], [258, 424]].forEach(function (q) { T.F(k, T.P([q[0], 716, q[1], 716, q[1] + 2, 790, q[0] - 4, 790]), T.lin(k, q[0], 0, q[1], 0, [g(130), g(214), g(178), g(110)])); T.L(k, [q[0], 716, q[1], 716], g(10), 5); costura(k, [q[0], 730, q[1], 730], g(60)); });
    k.restore();
    /* remaches y botón */
    [[152, 66], [36, 170], [288, 66], [404, 170], [66, 98], [134, 104]].forEach(function (q) { T.F(k, T.C(q[0] + 2, q[1] + 3, 9), g(0)); T.F(k, T.C(q[0], q[1], 8), g(238)); T.F(k, T.C(q[0], q[1], 3), g(70)); });
    T.F(k, T.C(224, 35, 18), g(6)); T.F(k, T.C(222, 32, 16), T.rad(k, 216, 26, 1, 20, [g(255), g(190), g(70)])); T.S(k, T.C(222, 32, 10), g(60), 3);
  }
  function remache(k) { /* 400 × 400 */
    var f = function (q) { for (var i = 0; i <= 90; i++) { var a = i / 90 * T.TAU, r = 196 + (i % 2 ? 0 : -3); q.lineTo(200 + Math.cos(a) * r, 200 + Math.sin(a) * r); } q.closePath(); };
    T.F(k, f, T.lin(k, 50, 30, 350, 380, [g(250), g(150), g(60), g(120), g(20)])); T.F(k, T.C(200, 200, 174), T.lin(k, 70, 60, 330, 340, [g(60), g(150), g(236), g(170), g(90)]));
    k.save(); k.beginPath(); k.arc(200, 200, 172, 0, T.TAU); k.clip(); for (var i = 0; i < 46; i++) { k.beginPath(); var a = T.azar(i) * T.TAU; k.arc(200, 200, 60 + i * 2.5, a, a + 1.2 + T.azar(i + 9) * 2); k.strokeStyle = g(i % 2 ? 255 : 20, 0.2); k.lineWidth = 2.4; k.stroke(); } k.restore();
    for (i = 0; i < 24; i++) { a = i / 24 * T.TAU; T.F(k, T.C(200 + Math.cos(a) * 148 + 2, 200 + Math.sin(a) * 148 + 3, 8), g(30)); T.F(k, T.C(200 + Math.cos(a) * 148, 200 + Math.sin(a) * 148, 7), g(236)); }
    T.S(k, T.C(200, 200, 122), g(24), 6); T.S(k, T.C(200, 203, 117), g(250, 0.7), 4);
    T.F(k, T.C(207, 212, 86), g(8, 0.75)); T.F(k, T.C(200, 200, 82), T.rad(k, 168, 160, 4, 116, [g(255), g(214), g(128), g(36)])); T.F(k, T.C(200, 200, 26), T.lin(k, 180, 180, 220, 226, [g(8), g(40), g(170)])); T.S(k, T.C(200, 200, 27), g(16), 4);
    T.F(k, T.E(166, 158, 26, 13, -0.75), g(255, 0.95)); T.L(k, [250, 150, 262, 172, 260, 206], g(255, 0.5), 6);
  }
  function minero(k) { /* 520 × 760 */
    /* pico al hombro, por detrás */
    T.L(k, [70, 610, 470, 96], g(16), 32); T.L(k, [68, 604, 466, 94], g(168), 22); T.L(k, [74, 612, 470, 104], g(70), 6); var pi = function (q) { q.moveTo(338, 12); q.quadraticCurveTo(470, 40, 516, 226); q.quadraticCurveTo(452, 130, 420, 124); q.quadraticCurveTo(380, 78, 338, 12); }; T.F(k, pi, T.lin(k, 340, 20, 500, 200, [g(230), g(90), g(150), g(30)])); T.S(k, pi, g(10), 5);
    /* torso */
    var to = function (q) { q.moveTo(196, 330); q.bezierCurveTo(120, 350, 52, 380, 34, 470); q.lineTo(20, 640); q.lineTo(96, 660); q.lineTo(110, 760); q.lineTo(400, 760); q.lineTo(410, 640); q.lineTo(492, 610); q.bezierCurveTo(486, 470, 452, 370, 322, 332); q.closePath(); };
    T.F(k, to, T.lin(k, 20, 0, 500, 0, [g(150), g(206), g(176), g(120), g(66), g(30)])); k.save(); k.beginPath(); to(k); k.clip();
    [[90, 420, 130, 500, 112, 650], [60, 470, 74, 560, 60, 640], [380, 420, 372, 520, 400, 640], [430, 460, 440, 540, 430, 610], [190, 400, 176, 520, 196, 640], [330, 420, 342, 520, 326, 650], [150, 600, 220, 624, 300, 606]].forEach(function (q) { T.L(k, q, g(20, 0.5), 11); T.L(k, [q[0] - 8, q[1], q[2] - 8, q[3], q[4] - 8, q[5]], g(250, 0.4), 6); });
    /* tiradores y pantalón */
    [[176, 336, 150, 500, 164, 660], [348, 344, 362, 500, 350, 660]].forEach(function (q) { T.L(k, q, g(6), 34); T.L(k, q, g(58), 24); costura(k, q, g(170)); });
    T.F(k, T.P([92, 654, 416, 640, 420, 780, 90, 780]), T.lin(k, 90, 0, 420, 0, [g(64), g(130), g(50), g(20)])); sarga(k, T.R(90, 640, 330, 130), 6.4, 0.14); T.L(k, [92, 656, 256, 672, 418, 644], g(6), 8); costura(k, [94, 690, 256, 704, 418, 680]); [[166, 668], [350, 662]].forEach(function (q) { T.F(k, T.C(q[0], q[1], 13), g(240)); T.S(k, T.C(q[0], q[1], 7), g(40), 3); });
    T.L(k, [258, 410, 262, 640], g(30, 0.6), 4); [450, 520, 590].forEach(function (y) { T.F(k, T.C(262, y, 6), g(245)); T.S(k, T.C(262, y, 6), g(20), 2); }); k.restore();
    /* pañuelo */
    var pa = function (q) { q.moveTo(172, 316); q.quadraticCurveTo(256, 380, 346, 316); q.lineTo(352, 356); q.quadraticCurveTo(300, 392, 276, 398); q.lineTo(290, 456); q.lineTo(254, 436); q.lineTo(226, 460); q.lineTo(240, 398); q.quadraticCurveTo(200, 386, 168, 356); q.closePath(); }; T.F(k, pa, T.lin(k, 170, 0, 350, 0, [g(88), g(46), g(12)])); for (var i = 0; i < 16; i++) T.F(k, T.C(184 + (i * 37 % 160), 344 + (i * 23 % 60), 3.4), g(230, 0.8));
    /* cara */
    var ca = function (q) { q.moveTo(176, 150); q.bezierCurveTo(166, 230, 178, 300, 214, 336); q.bezierCurveTo(240, 356, 284, 356, 308, 334); q.bezierCurveTo(344, 298, 354, 230, 344, 150); q.closePath(); }; T.F(k, ca, T.lin(k, 170, 0, 350, 0, [g(196), g(232), g(190), g(116), g(56)]));
    T.F(k, T.E(170, 214, 13, 26), g(170)); T.F(k, T.E(350, 214, 11, 25), g(50));
    /* sombra del ala sobre los ojos */
    k.save(); k.beginPath(); ca(k); k.clip(); T.F(k, T.R(160, 130, 200, 72), T.lin(k, 0, 140, 0, 204, [g(16, 0.92), g(20, 0.72), g(20, 0)])); T.F(k, T.E(330, 250, 40, 90), g(10, 0.35)); k.restore();
    [[218, 1], [300, -1]].forEach(function (q) { T.L(k, [q[0] - 25, 184 + (q[1] > 0 ? 6 : -2), q[0], 174, q[0] + 25, 184 + (q[1] > 0 ? -2 : 6)], g(10), 11); T.F(k, T.E(q[0], 200, 16, 8), g(212)); T.F(k, T.C(q[0] + 2, 199, 7.5), g(4)); T.F(k, T.C(q[0] - 1, 196, 2.4), g(255)); T.L(k, [q[0] - 19, 199, q[0], 188, q[0] + 19, 199], g(4), 5); T.L(k, [q[0] - 16, 213, q[0], 219, q[0] + 16, 212], g(60, 0.8), 4); });
    T.L(k, [262, 188, 280, 236, 272, 252], g(70, 0.8), 6); T.F(k, T.E(252, 246, 19, 13), g(222)); T.L(k, [236, 254, 256, 264, 280, 252], g(16), 6); T.F(k, T.E(246, 238, 6, 5), g(255));
    /* barba y bigote por mechones */
    var ba = function (q) { q.moveTo(172, 226); q.bezierCurveTo(186, 262, 206, 262, 226, 268); q.bezierCurveTo(250, 258, 272, 258, 292, 268); q.bezierCurveTo(318, 262, 336, 256, 350, 222); q.bezierCurveTo(364, 300, 350, 372, 300, 404); q.bezierCurveTo(272, 424, 246, 424, 222, 402); q.bezierCurveTo(172, 372, 158, 300, 172, 226); }; T.F(k, ba, T.lin(k, 170, 0, 352, 0, [g(120), g(70), g(30), g(8)]));
    k.save(); k.beginPath(); ba(k); k.clip(); for (i = 0; i < 70; i++) { var x = 168 + T.azar(i) * 184, y = 250 + T.azar(i + 80) * 130; T.L(k, [x, y, x + (x - 260) * 0.06 + 6, y + 20, x + (x - 260) * -0.08, y + 44], g(x < 262 ? 236 : 130, 0.42), 2.6); } k.restore();
    T.F(k, T.E(256, 296, 24, 9), g(6)); T.L(k, [238, 301, 256, 307, 274, 301], g(178), 5); [-1, 1].forEach(function (l) { T.F(k, function (q) { q.moveTo(256, 270); q.bezierCurveTo(256 + l * 30, 262, 256 + l * 54, 282, 256 + l * 66, 304); q.bezierCurveTo(256 + l * 40, 304, 256 + l * 14, 296, 256, 284); }, l < 0 ? g(98) : g(22)); for (var j = 0; j < 5; j++) T.L(k, [256 + l * 6, 274 + j * 2, 256 + l * 34, 276 + j * 4, 256 + l * 56, 296 + j * 2], g(230, 0.3), 2); });
    /* sombrero */
    var co = function (q) { q.moveTo(170, 142); q.bezierCurveTo(160, 60, 186, 14, 226, 22); q.quadraticCurveTo(258, 40, 292, 20); q.bezierCurveTo(338, 14, 360, 64, 350, 142); q.closePath(); }; T.F(k, co, T.lin(k, 160, 0, 356, 0, [g(130), g(180), g(110), g(56), g(18)])); T.L(k, [258, 38, 250, 70, 262, 100], g(14, 0.7), 12); T.F(k, T.P([166, 112, 258, 124, 354, 110, 352, 146, 258, 160, 168, 146]), g(16)); var al = function (q) { q.moveTo(96, 132); q.bezierCurveTo(130, 116, 160, 142, 258, 148); q.bezierCurveTo(350, 144, 384, 112, 428, 128); q.bezierCurveTo(404, 178, 330, 186, 258, 186); q.bezierCurveTo(186, 186, 118, 178, 96, 132); }; T.F(k, al, T.lin(k, 96, 0, 428, 0, [g(206), g(160), g(96), g(50), g(24)])); T.L(k, [104, 138, 180, 178, 258, 178, 330, 178], g(250, 0.35), 4);
    /* manos sobre el mango */
    [[172, 500], [330, 296]].forEach(function (q, j) { if (j) return; k.save(); k.translate(q[0], q[1]); k.rotate(-0.9); T.F(k, T.R(-36, -30, 74, 62, 24), g(12)); for (var i = 0; i < 4; i++) { T.F(k, T.R(-32 + i * 17, -27, 16, 54, 8), T.lin(k, 0, -27, 0, 27, [g(240), g(180), g(80)])); T.L(k, [-28 + i * 17, 2, -20 + i * 17, 2], g(60), 2.4); } k.restore(); });
  }
  function moto(k, ruedas) { /* 900 × 720 */
    var y0 = 120; k.save(); k.translate(0, y0);
    [[180, 452], [716, 452]].forEach(function (q) { if (ruedas) rueda(k, q[0], q[1]); else T.F(k, T.C(q[0], q[1], 134), g(20)); });
    /* caño de escape, cuadro y motor */
    T.L(k, [470, 380, 440, 474, 380, 470, 70, 470], g(6), 40); T.L(k, [470, 378, 440, 470, 380, 466, 70, 466], g(206), 28); T.L(k, [380, 460, 230, 460, 80, 460], g(255), 7);
    T.L(k, [180, 452, 300, 300], g(14), 20); T.L(k, [180, 452, 420, 452], g(14), 22); T.L(k, [590, 220, 560, 430, 420, 452], g(14), 20); T.L(k, [590, 220, 330, 262], g(14), 22);
    T.F(k, T.R(356, 300, 190, 150, 26), g(34)); T.F(k, T.C(404, 418, 56), T.rad(k, 388, 400, 4, 62, [g(250), g(170), g(60)])); T.S(k, T.C(404, 418, 34), g(30), 5); T.F(k, T.C(404, 418, 10), g(20)); k.save(); k.translate(486, 330); k.rotate(0.16); for (var i = 0; i < 7; i++) { T.F(k, T.R(-52, -34 + i * 15, 104, 9, 4), T.lin(k, -52, 0, 52, 0, [g(120), g(246), g(90)])); } T.F(k, T.R(-36, -58, 72, 22, 8), g(190)); k.restore();
    /* horquilla, faro y manubrio */
    T.L(k, [612, 170, 716, 452], g(8), 28); T.L(k, [609, 172, 712, 450], g(224), 14); T.F(k, T.C(664, 214, 42), g(10)); T.F(k, T.E(684, 216, 22, 38, 0.1), T.rad(k, 690, 204, 2, 40, [g(255), g(240), g(130)])); T.L(k, [612, 172, 600, 128, 556, 118], g(8), 18); T.L(k, [612, 170, 598, 126, 556, 116], g(210), 8); T.L(k, [566, 118, 530, 118], g(6), 24);
    /* guardabarros */
    k.beginPath(); k.arc(180, 452, 152, PI * 0.98, PI * 1.72); k.strokeStyle = g(8); k.lineWidth = 32; k.stroke(); k.strokeStyle = g(120); k.lineWidth = 14; k.stroke(); k.beginPath(); k.arc(716, 452, 150, PI * 1.16, PI * 1.76); k.strokeStyle = g(8); k.lineWidth = 28; k.stroke(); k.strokeStyle = g(130); k.lineWidth = 12; k.stroke();
    /* tanque y asiento */
    var ta = function (q) { q.moveTo(398, 262); q.bezierCurveTo(420, 186, 540, 176, 602, 214); q.bezierCurveTo(610, 262, 540, 292, 400, 290); q.closePath(); }; T.F(k, ta, T.lin(k, 0, 184, 0, 292, [g(250), g(150), g(40), g(90)])); T.S(k, ta, g(6), 7); T.L(k, [430, 226, 490, 204, 560, 212], g(255), 9); T.F(k, function (q) { q.moveTo(186, 254); q.bezierCurveTo(230, 236, 340, 246, 404, 262); q.lineTo(396, 292); q.bezierCurveTo(330, 300, 230, 300, 190, 284); q.closePath(); }, g(12)); T.L(k, [204, 258, 290, 246, 390, 266], g(130), 5);
    /* pierna: jean claro con botamanga y bota */
    T.F(k, function (q) { q.moveTo(404, 456); q.lineTo(470, 446); q.quadraticCurveTo(540, 470, 552, 494); q.lineTo(404, 500); q.closePath(); }, g(10)); T.L(k, [416, 484, 540, 480], g(130), 4);
    var pi = function (q) { q.moveTo(250, 226); q.bezierCurveTo(250, 170, 330, 150, 396, 170); q.bezierCurveTo(480, 194, 540, 230, 536, 268); q.bezierCurveTo(526, 330, 494, 400, 482, 456); q.lineTo(398, 452); q.bezierCurveTo(404, 392, 420, 340, 424, 306); q.bezierCurveTo(360, 306, 262, 312, 250, 226); }; T.F(k, pi, T.lin(k, 300, 160, 440, 460, [g(200), g(236), g(170), g(112)])); T.S(k, pi, g(8), 7); sarga(k, pi, 6.4, 0.22); [[424, 306, 470, 300, 512, 276], [300, 210, 360, 214, 420, 240], [430, 350, 470, 344, 506, 350], [270, 262, 330, 284, 410, 288]].forEach(function (q) { T.L(k, q, g(50, 0.75), 6); }); costura(k, [262, 234, 380, 236, 500, 260], g(90)); T.F(k, T.P([396, 424, 490, 430, 484, 462, 392, 456]), g(250)); T.S(k, T.P([396, 424, 490, 430, 484, 462, 392, 456]), g(16), 5);
    /* campera */
    var ca = function (q) { q.moveTo(248, 214); q.bezierCurveTo(238, 120, 262, 20, 330, -6); q.bezierCurveTo(380, -18, 420, 0, 430, 44); q.bezierCurveTo(436, 100, 410, 160, 400, 196); q.bezierCurveTo(350, 220, 290, 226, 248, 214); }; T.F(k, ca, T.lin(k, 240, 0, 436, 60, [g(12), g(70), g(26), g(8)])); T.L(k, [262, 190, 256, 110, 300, 34], g(190, 0.55), 7); T.L(k, [404, 40, 408, 110, 388, 190], g(170, 0.7), 4); T.L(k, [252, 206, 330, 220, 400, 188], g(150), 5);
    T.L(k, [372, 44, 440, 116, 480, 118, 548, 116], g(4), 62); T.L(k, [372, 42, 440, 112, 480, 114, 540, 114], g(44), 46); T.L(k, [372, 26, 436, 92, 476, 98, 530, 98], g(200, 0.6), 6); T.F(k, T.R(528, 92, 46, 42, 16), T.lin(k, 0, 92, 0, 134, [g(240), g(130)])); T.S(k, T.R(528, 92, 46, 42, 16), g(8), 5);
    T.F(k, T.P([336, -8, 392, -20, 414, 14, 372, 30, 344, 20]), g(232)); T.F(k, T.P([326, -6, 352, -26, 366, 26, 338, 36]), g(10));
    /* cabeza de perfil con jopo */
    var cz = function (q) { q.moveTo(346, -30); q.bezierCurveTo(338, -78, 356, -110, 398, -112); q.bezierCurveTo(424, -112, 432, -98, 432, -80); q.lineTo(446, -58); q.lineTo(434, -52); q.lineTo(436, -40); q.lineTo(430, -34); q.bezierCurveTo(434, -16, 416, -8, 398, -12); q.lineTo(392, 8); q.lineTo(352, 6); q.closePath(); }; T.F(k, cz, T.lin(k, 340, 0, 446, 0, [g(110), g(190), g(246)])); T.L(k, [410, -74, 424, -78], g(8), 6); T.F(k, T.E(421, -68, 4, 4), g(4)); T.L(k, [420, -36, 434, -38], g(20), 4); T.F(k, T.E(370, -58, 9, 14), g(150)); T.S(k, T.E(370, -58, 9, 14), g(40), 3);
    T.F(k, function (q) { q.moveTo(340, -36); q.bezierCurveTo(318, -84, 340, -122, 388, -116); q.bezierCurveTo(420, -118, 452, -108, 446, -84); q.bezierCurveTo(434, -96, 412, -92, 392, -90); q.lineTo(384, -58); q.lineTo(376, -80); q.bezierCurveTo(360, -76, 356, -52, 352, -30); q.closePath(); }, g(8)); T.L(k, [352, -98, 384, -110, 430, -104], g(180), 4); T.L(k, [348, -84, 368, -98, 392, -100], g(120), 3);
    k.restore();
  }
  function rueda(k, x, y) { T.F(k, T.C(x, y, 134), g(10)); T.S(k, T.C(x, y, 122), g(76), 5); T.F(k, T.C(x, y, 104), g(196)); T.S(k, T.C(x, y, 100), g(250), 7); for (var i = 0; i < 28; i++) { var a = i / 28 * T.TAU; T.L(k, [x + Math.cos(a) * 18, y + Math.sin(a) * 18, x + Math.cos(a + (i % 2 ? 0.2 : -0.2)) * 100, y + Math.sin(a + (i % 2 ? 0.2 : -0.2)) * 100], g(20), 3.4); } T.F(k, T.C(x, y, 28), g(30)); T.F(k, T.C(x, y, 17), g(230)); T.F(k, T.C(x, y, 6), g(10)); }

  /* ── papeles con contenido ── */
  function cuerpo(k, txt, x, y, w, tam, paso) { T.tipo(k, tam, FC, 400); k.fillStyle = "#2c2824"; k.textAlign = "left"; k.textBaseline = "alphabetic"; T.partir(k, txt, w).forEach(function (l, i) { k.fillText(l, x, y + i * paso); }); }
  function patente(k, w, h) {
    for (var i = 1; i < 40; i++) { T.L(k, [i * 24, 0, i * 24, h], "rgba(60,90,120,.13)", 1.4); T.L(k, [0, i * 24, w, i * 24], "rgba(60,90,120,.13)", 1.4); }
    T.S(k, T.R(16, 16, w - 32, h - 32), TINTA, 3); T.S(k, T.R(23, 23, w - 46, h - 46), TINTA, 1.4);
    k.textAlign = "center"; T.texto(k, "Patente 139.121", w / 2, 62, w * 0.1, FC, TINTA, 400); T.texto(k, "20 de mayo de 1873", w / 2, 62 + w * 0.105, w * 0.074, FC, "#4a433b", 400, "center", true); T.L(k, [w * 0.2, 62 + w * 0.17, w * 0.8, 62 + w * 0.17], TINTA, 2);
    /* pantalón a pluma */
    k.save(); k.translate(w / 2, 62 + w * 0.23); var s = Math.min((h - 62 - w * 0.23 - 44) / 330, w / 330); k.scale(s, s); var p = function (q) { q.moveTo(-84, 0); q.quadraticCurveTo(0, 10, 84, 0); q.bezierCurveTo(100, 60, 112, 160, 104, 326); q.lineTo(20, 326); q.quadraticCurveTo(18, 200, 0, 120); q.quadraticCurveTo(-18, 200, -20, 326); q.lineTo(-104, 326); q.bezierCurveTo(-112, 160, -100, 60, -84, 0); }; T.F(k, p, "rgba(255,255,255,.55)"); T.S(k, p, TINTA, 3); T.L(k, [-88, 22, 0, 32, 88, 22], TINTA, 2.4); T.L(k, [0, 30, 0, 120], TINTA, 2.4); [-1, 1].forEach(function (l) { T.L(k, [l * 40, 30, l * 46, 74, l * 98, 82], TINTA, 2.6); for (var j = 0; j < 11; j++) T.L(k, [l * (100 - j * 0.6), 100 + j * 20, l * (78 - j * 0.6), 112 + j * 20], "rgba(22,20,18,.55)", 1.6); [[40, 32], [96, 82]].forEach(function (r) { T.F(k, T.C(l * r[0], r[1], 7), ROJO); }); }); k.restore();
  }
  function mapa(k, w, h) {
    k.save(); for (var j = 0; j < 3; j++) { var cx = w * [0.24, 0.66, 0.5][j], cy = h * [0.3, 0.42, 0.96][j]; for (var i = 1; i < 9; i++) { k.beginPath(); for (var a = 0; a <= 60; a++) { var th = a / 60 * T.TAU, r = i * w * 0.036 * (1 + 0.2 * Math.sin(th * 3 + j * 2) + 0.12 * Math.sin(th * 5 + i * 0.4)); k.lineTo(cx + Math.cos(th) * r * 1.25, cy + Math.sin(th) * r); } k.closePath(); k.strokeStyle = i % 4 === 0 ? "rgba(110,74,36,.62)" : "rgba(110,74,36,.3)"; k.lineWidth = i % 4 === 0 ? 2.6 : 1.5; k.stroke(); } }
    T.L(k, [-10, h * 0.76, w * 0.3, h * 0.56, w * 0.48, h * 0.94, w + 10, h * 0.7], "rgba(70,100,116,.55)", 9); T.L(k, [-10, h * 0.76, w * 0.3, h * 0.56, w * 0.48, h * 0.94, w + 10, h * 0.7], "rgba(200,214,212,.8)", 4);
    [[0.6, 0.36], [0.68, 0.3], [0.77, 0.4], [0.2, 0.26], [0.28, 0.33]].forEach(function (q) { var x = w * q[0], y = h * q[1]; T.F(k, T.P([x - 20, y + 16, x, y - 18, x + 20, y + 16]), "#e6dcc0"); T.L(k, [x - 22, y + 16, x, y - 18, x + 22, y + 16].slice(0, 4), TINTA, 3); T.L(k, [x, y - 18, x + 22, y + 16], TINTA, 3); for (var i = 0; i < 4; i++) T.L(k, [x + 3 + i * 4, y - 10 + i * 7, x + 1 + i * 3, y + 13], TINTA, 1.8); });
    [0.33, 0.66].forEach(function (q) { T.L(k, [w * q, 0, w * q, h], "rgba(70,50,20,.2)", 3); T.L(k, [w * q + 3, 0, w * q + 3, h], "rgba(255,255,255,.35)", 3); }); T.L(k, [0, h * 0.5, w, h * 0.5], "rgba(70,50,20,.2)", 3); k.restore();
  }
  var DIARIO = "Tela gruesa, costura doble y un remache en cada punta del bolsillo: ahí donde siempre se rompía.";
  function diario(k, w, h) { T.L(k, [22, 26, w - 22, 26], TINTA, 5); T.L(k, [22, 34, w - 22, 34], TINTA, 1.6); var b = T.medir(k, "Un pantalón que aguanta la mina", FC, 700, w - 44, h * (h < 340 ? 0.23 : 0.36), w * 0.14, 1.12); T.tipo(k, b.tam, FC, 700); k.fillStyle = TINTA; k.textAlign = "left"; k.textBaseline = "middle"; b.lineas.forEach(function (l, i) { k.fillText(l, 22, 50 + b.paso * (i + 0.5)); }); var y = 60 + b.alto; T.L(k, [22, y, w - 22, y], TINTA, 2); var tm = Math.max(27, w * 0.068); cuerpo(k, DIARIO, 22, y + tm * 1.25, w - 44, tm, tm * 1.32); }

  MybMotor.registrar("ensayo", {
    fuentes: [FN, FC],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), ac = T.aHex(e.ac("#f6c927")), px = e.px, cx = W / 2, cy = H / 2, paso = Math.floor(t * 8);
      c.lineCap = "round"; c.lineJoin = "round";
      function tic(s, a) { return (T.azar(paso * 1.7 + s * 9.1) - 0.5) * a; }
      /* tamaños del jean y dónde queda el bolsillo cuando la cámara se acerca */
      var JE = V ? [470, 985, 1.06] : Q ? [650, 560, 0.86] : [1190, 480, 1.08], s1 = V ? 1.3 : Q ? 1.12 : 1.35, bol = [JE[0] + (152 - 220) * JE[2], JE[1] + (66 - 390) * JE[2]], q1 = V ? [250, 440] : Q ? [205, 245] : [420, 250];
      var SEP = W * 1.9 + 500, CAM = [[0, 0, 1], [bol[0] - cx - (q1[0] - cx) / s1, bol[1] - cy - (q1[1] - cy) / s1, s1], [SEP, 60, 1], [SEP * 2, -40, 1]];
      var a = CAM[Math.max(0, e.i - 1)], b = CAM[e.i], dur = e.i === 1 ? 0.75 : 0.5, u = e.i === 0 ? 1 : T.clamp(e.lt / dur), ku = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, X = T.lerp(a[0], b[0], ku), Y = T.lerp(a[1], b[1], ku), S = T.lerp(a[2], b[2], ku), vel = e.i > 1 && u < 1 ? (b[0] - a[0]) * 6 * Math.min(u, 1 - u) * Math.min(u, 1 - u) * 2 / dur * 0.016 : 0;
      /* respiración lenta de la cámara */
      S *= 1 + 0.018 * T.clamp(e.lt / e.dur); X += Math.sin(t * 0.7) * 3;

      /* mesa: papel crema que corre con la cámara */
      var base = T.hacer("ens-mesa", 512, 512, function (k0) { var B0 = T.lienzo(512, 512), k = B0.getContext("2d"); k.fillStyle = PAPEL; k.fillRect(0, 0, 512, 512); var im = k.getImageData(0, 0, 512, 512), d = im.data, G = gr(); for (var y = 0; y < 512; y++) for (var x = 0; x < 512; x++) { var i = (y * 512 + x) * 4, n = (G[(y >> 1) * 256 + (x >> 1)] - 0.5) * 34 + (T.azar(i) - 0.5) * 12; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; } k.putImageData(im, 0, 0); for (i = 0; i < 90; i++) { var x0 = T.azar(i) * 500, y0 = T.azar(i + 99) * 500, an = T.azar(i + 7) * PI; T.L(k, [x0, y0, x0 + Math.cos(an) * 14, y0 + Math.sin(an) * 14], "rgba(90,66,36,.16)", 1.1); } k0.drawImage(B0, 0, 0); });
      c.save(); var ox = -(X * S) % 512, oy = -(Y * S) % 512; c.translate(ox, oy); c.fillStyle = c.createPattern(base, "repeat"); c.fillRect(-ox, -oy, W, H); c.restore();

      /* pieza pegada: cae sobre la mesa con un golpe y después tiembla apenas, como cuadro por cuadro */
      function pega(p, x, y, rot, k, esc, sd) { if (k <= 0) return; var q = 1 + 0.45 * Math.pow(1 - T.clamp(k), 3); c.save(); c.translate(x, y); c.rotate(rot + tic(sd || x, 0.007) + (1 - T.clamp(k)) * 0.09); c.scale((esc || 1) * q, (esc || 1) * q); c.globalAlpha *= T.clamp(k * 4); c.drawImage(p.n, -p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }
      function en(i, f) { var C = CAM[i], s = S / C[2]; c.save(); c.translate(cx, cy); c.scale(s, s); c.translate((C[0] - X) * C[2] - cx, (C[1] - Y) * C[2] - cy); f(); c.restore(); }
      function k(d, d0, du) { return T.clamp((d - d0) / (du || 0.22)); }
      /* marcador a mano, que se va dibujando */
      function marcador(p, kk, col, gr) { if (kk <= 0) return; c.beginPath(); T.trazar(c, p, kk); c.strokeStyle = col; c.lineWidth = gr; c.stroke(); }
      function rulo(x, y, rx, ry) { var p = []; for (var i = 0; i <= 44; i++) { var a = -2.2 + i / 44 * 7.1, r = 1 + i * 0.0035; p.push(x + Math.cos(a) * rx * r + tic(3, 1), y + Math.sin(a) * ry * r); } return p; }

      function zonaA() {
        en(0, function () {
          var bl = V ? [560, 960, 760, 900] : Q ? [700, 520, 520, 900] : [1240, 450, 700, 1080], et = e.i ? 9 : e.lt;
          pega(hoja("kr" + W, V ? 560 : Q ? 420 : 520, V ? 420 : Q ? 300 : 360, px, "#c9a472", "adis"), V ? 200 : Q ? 160 : 190, V ? 1330 : Q ? 800 : 800, -0.12, 1, 1, 1);
          pega(hoja("rojo" + W, bl[2], bl[3], px, ROJO, "adis"), bl[0], bl[1], 0.03, k(et, 0.02, 0.2), 1, 2);
          pega(recorte("jean", 440, 780, px * 1.3, jean), JE[0], JE[1], 0, k(et, 0.2), JE[2], 0.2);
          if (et > 0.45) { cinta(c, JE[0] - 130 * JE[2], JE[1] - 392 * JE[2], 130, -0.5); cinta(c, JE[0] + 140 * JE[2], JE[1] - 388 * JE[2], 130, 0.45); }
        });
        if (e.i >= 1) en(1, function () {
          var R = V ? [640, 470, 0.92] : Q ? [482, 258, 0.56] : [930, 330, 0.98], P = V ? [620, 900, 440, 480] : Q ? [742, 420, 262, 370] : [1310, 350, 430, 540];
          marcador(rulo(q1[0], q1[1], V ? 58 : Q ? 46 : 60, V ? 52 : Q ? 40 : 54), k(d1, 0.9, 0.35), ac, V ? 9 : 8);
          pega(hoja("pat" + W, P[2], P[3], px, "#efe6cd", "i", patente), P[0], P[1], 0.045, k(d1, 1.75), 1, 5); if (d1 > 1.95) cinta(c, P[0], P[1] - P[3] / 2, 130, 0.02);
          var x0 = q1[0] + (V ? 62 : Q ? 50 : 66), x1 = R[0] - 205 * R[2]; for (var fl = [], z = 0; z <= 14; z++) { var zz = z / 14; fl.push(T.lerp(x0, x1 - 12, zz), T.lerp(q1[1], R[1], zz) - Math.sin(zz * PI) * 34); } marcador(fl, k(d1, 1.15, 0.2), ac, V ? 9 : 8);
          c.save(); c.translate(R[0], R[1]); c.rotate(-(1 - T.sal(k(d1, 1.25, 0.5))) * 1.4 + Math.floor(t * 8) * 0.012); c.translate(-R[0], -R[1]); pega(recorte("remache", 400, 400, px, remache, { tinta: "#4a1c0c", papel: "#e8a877" }), R[0], R[1], 0, k(d1, 1.25), R[2], 7); c.restore();
        });
      }
      function zonaB() { en(2, function () {
        var M = V ? [244, 770, 0.96] : Q ? [190, 430, 0.68] : [335, 482, 0.94], A = V ? [610, 470, 500, 380] : Q ? [620, 218, 470, 262] : [880, 330, 600, 440], D = V ? [694, 905, 372, 470] : Q ? [650, 510, 440, 326] : [1340, 380, 420, 520];
        pega(hoja("kr2" + W, V ? 520 : Q ? 380 : 560, V ? 900 : Q ? 700 : 1020, px, "#c9a472", "adis"), M[0] - 20, M[1] + 20, -0.04, 1, 1, 11);
        pega(hoja("mapa" + W, A[2], A[3], px, "#ddcfa6", "di", mapa), A[0], A[1], -0.03, k(d2, 0.75), 1, 12);
        if (d2 > 0.95) { c.save(); c.translate(A[0], A[1]); c.rotate(-0.03 + tic(12, 0.007)); c.translate(-A[2] / 2, -A[3] / 2); c.save(); c.setLineDash([16, 15]); marcador([A[2] * 0.1, A[3] * 0.9, A[2] * 0.3, A[3] * 0.42, A[2] * 0.52, A[3] * 0.78, A[2] * 0.68, A[3] * 0.56].reduce(function (r, v) { r.push(v); return r; }, []), k(d2, 1.1, 0.7), ROJO, 7); c.restore(); var kx = k(d2, 1.8, 0.2), xx = A[2] * 0.72, xy = A[3] * 0.56; marcador([xx - 20, xy - 20, xx + 20, xy + 20], k(d2, 1.75, 0.1), ROJO, 11); marcador([xx + 20, xy - 20, xx - 20, xy + 20], k(d2, 1.85, 0.1), ROJO, 11); if (kx > 0) { T.tipo(c, Q ? 34 : 40, FC, 400, true); var lw = c.measureText("la mina").width; c.save(); c.translate(A[2] * 0.76, A[3] * 0.8); T.F(c, T.R(-lw / 2 - 14, -27, lw + 28, 54), BLANCO); T.texto(c, "la mina", 0, 1, Q ? 34 : 40, FC, ROJO, 400, "center", true); c.restore(); } c.restore(); }
        var hd = hoja("dia" + W, D[2], D[3], px, "#e4dcc6", "adi", diario), kd = k(d2, 1.35); pega(hd, D[0], D[1], 0.035, kd, 1, 14); if (d2 > 1.55 && !Q) cinta(c, D[0] + 20, D[1] - D[3] / 2 + 4, 130, -0.06);
        /* resaltador sobre "remache" */
        if (d2 > 1.9) { c.save(); c.translate(D[0], D[1]); c.rotate(0.035 + tic(14, 0.007)); c.translate(-D[2] / 2, -D[3] / 2); var tm = Math.max(27, D[2] * 0.068); T.tipo(c, tm, FC, 400); var ls = T.partir(c, DIARIO, D[2] - 44), mb = T.medir(c, "Un pantalón que aguanta la mina", FC, 700, D[2] - 44, D[3] * (D[3] < 340 ? 0.23 : 0.36), D[2] * 0.14, 1.12); T.tipo(c, tm, FC, 400); ls.forEach(function (l, i) { var j = l.indexOf("remache"); if (j < 0) return; var xa = 22 + c.measureText(l.slice(0, j)).width, wa = c.measureText("remache").width; c.globalCompositeOperation = "multiply"; T.F(c, T.R(xa - 5, 60 + mb.alto + tm * 1.25 + i * tm * 1.32 - tm * 0.92, (wa + 10) * k(d2, 1.95, 0.35), tm * 1.25, 3), ac); }); c.restore(); }
        pega(recorte("minero", 520, 760, px, minero), M[0], M[1] + Math.abs(Math.sin(t * 2)) * -3, 0, k(d2, 0.35), M[2], 13);
      }); }
      function zonaC() { en(3, function () {
        var B = V ? [450, 850, 1040, 640] : Q ? [450, 420, 1040, 430] : [830, 420, 1360, 560], M = V ? [455, 860, 0.93] : Q ? [470, 430, 0.68] : [820, 410, 0.94];
        pega(hoja("rojo3" + W, B[2], B[3], px, ROJO, "adis"), B[0], B[1], -0.025, 1, 1, 21);
        /* película que corre */
        var fh = V ? 230 : Q ? 160 : 210, fw = fh * 1.32, fy = V ? 440 : Q ? 208 : 205; [0].forEach(function (r) { c.save(); c.translate(cx, r ? 1112 : fy); c.rotate(r ? 0.03 : -0.045); var L0 = W * 1.3, des = ((t * (r ? -120 : 150)) % (fw * 3) + fw * 3) % (fw * 3); T.F(c, T.R(-L0 / 2, -fh / 2 + 6, L0, fh + 6), "rgba(20,12,4,.2)"); T.F(c, T.R(-L0 / 2, -fh / 2 + 4, L0, fh + 1), "rgba(20,12,4,.25)"); T.F(c, T.R(-L0 / 2, -fh / 2, L0, fh), "#15120f"); c.beginPath(); c.rect(-L0 / 2, -fh / 2, L0, fh); c.clip();
          for (var i = -1; i < L0 / fw + 3; i++) { var x = -L0 / 2 + i * fw - fw * 2 + des, q = ((i % 3) + 3) % 3, y0 = -fh * 0.34, hh = fh * 0.68, ww = fw - 14; if (x > L0 / 2 || x + fw < -L0 / 2) continue; c.drawImage(cuadro(q, ww, hh, px), x + 7, y0, ww, hh); for (var j = 0; j < 6; j++) { var hx = x + (j + 0.5) * fw / 6; T.F(c, T.R(hx - 9, -fh / 2 + fh * 0.035, 18, fh * 0.085, 4), PAPEL); T.F(c, T.R(hx - 9, fh / 2 - fh * 0.12, 18, fh * 0.085, 4), PAPEL); } } c.restore(); });
        /* moto: el recorte tiembla y las ruedas giran */
        var km = T.sal(k(d3, 0.4, 0.55)), mx = M[0] - (1 - km) * W * 0.9, my = M[1] + tic(4, 5), im = recorte("moto", 900, 720, px, function (q) { moto(q, false); }), ru = recorte("rueda", 270, 270, px, function (q) { rueda(q, 135, 135); }, { sinBorde: true });
        c.save(); c.translate(mx, my); c.rotate(-0.02 + tic(5, 0.008)); c.scale(M[2], M[2]); for (i = 0; i < 5; i++) { var lx = -470 - T.azar(i + paso) * 60, ly = -60 + i * 78; T.L(c, [lx - 120 - T.azar(i + paso * 3) * 160, ly, lx, ly], PAPEL, 9); } c.drawImage(im.n, -im.w / 2, -im.h / 2, im.w, im.h); [[180, 572], [716, 572]].forEach(function (q) { c.save(); c.translate(q[0] - 450, q[1] - 360); c.beginPath(); c.arc(0, 0, 118, 0, T.TAU); c.clip(); c.rotate(paso * 0.55); c.drawImage(ru.n, -ru.w / 2, -ru.h / 2, ru.w, ru.h); c.restore(); }); c.restore();
      }); }
      function cuadro(q, w, h, px) { return T.hacer("ens-cu" + q, w * px, h * px, function (k, W2, H2) { var z = recorte("cu" + q, w, h, px, function (p) { T.F(p, T.R(0, 0, w, h), T.lin(p, 0, 0, 0, h, q === 1 ? [g(60), g(150)] : [g(235), g(150)])); p.save(); if (q === 0) { p.translate(w * 0.12, h * 0.02); p.scale(h / 760, h / 760); moto(p, true); } else if (q === 1) { p.translate(w * 0.08, -h * 0.12); p.scale(w / 530, w / 530); jean(p); } else { p.translate(w * 0.5 - h * 1.35, h * -0.05); p.scale(h / 250, h / 250); moto(p, true); } p.restore(); T.F(p, T.R(0, 0, w, h), T.rad(p, w / 2, h / 2, h * 0.3, w * 0.7, [g(0, 0), g(0, 0.55)])); }, { sinBorde: true, paso: 4.2 }); k.drawImage(z.n, 34 * px, 34 * px, W2, H2, 0, 0, W2, H2); }); }

      function todo() { if (e.i <= 1 || (e.i === 2 && u < 0.6)) zonaA(); if (e.i === 2 || (e.i === 3 && u < 0.6)) zonaB(); if (e.i === 3) zonaC(); }
      if (Math.abs(vel) > 6) { /* paneo barrido */ var X0 = X, n = 5; for (var i = 0; i < n; i++) { X = X0 + (i / (n - 1) - 0.5) * vel * 2.6; c.save(); c.globalAlpha = 1 / (i + 1); todo(); c.restore(); } X = X0; } else todo();

      /* ── textos: cada renglón es una tira de papel recortada ── */
      function tiras(txt, o, d, clave) {
        var fr = T.frase(c, txt, Object.assign({ sinDibujar: true, fuente: FN, peso: 400 }, o)), tam = fr.tam, alto = tam * 1.34, sep = tam * o.inter, n = fr.lineas.length, np = 0, pal = txt.split(" "), obj = -1; pal.forEach(function (p, i) { if (clave.test(p) && obj < 0) obj = i; }); if (obj < 0) obj = pal.length - 1;
        fr.lineas.forEach(function (l, i) {
          T.tipo(c, tam, FN, 400); var w = c.measureText(l).width, x = o.izq ? o.x - o.w / 2 + w / 2 + (i % 2) * tam * 0.42 : o.x + (n > 1 ? (i % 2 ? 1 : -1) * tam * 0.22 : 0), y = o.y + (i - (n - 1) / 2) * sep, kk = k(d, i * 0.16, 0.2), ws = l.split(" "), rot = [-0.014, 0.011, -0.008][i % 3]; if (kk <= 0) { np += ws.length; return; }
          var wt = Math.ceil((w + tam * 0.62) / 6) * 6, h = hoja("tira" + wt + "x" + Math.round(alto), wt, alto, px, BLANCO, "ds"), q = 1 + 0.4 * Math.pow(1 - kk, 3); c.save(); c.translate(x, y); c.rotate(rot + tic(i + 30, 0.005)); c.scale(q, q); c.globalAlpha = T.clamp(kk * 4); c.drawImage(h.n, -h.w / 2, -h.h / 2, h.w, h.h);
          var xx = -w / 2; T.tipo(c, tam, FN, 400); ws.forEach(function (p) { var wp = c.measureText(p).width; if (np === obj) { var kr = T.suave(k(d, 0.55 + i * 0.16, 0.35)); T.F(c, T.P([xx - tam * 0.1, -tam * 0.52, xx - tam * 0.1 + (wp + tam * 0.2) * kr, -tam * 0.56, xx - tam * 0.14 + (wp + tam * 0.22) * kr, tam * 0.55, xx - tam * 0.06, tam * 0.58]), ac); } np++; xx += wp + c.measureText(" ").width; });
          c.fillStyle = TINTA; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(l, -w / 2, tam * 0.03); c.restore();
        });
      }
      var MAY = function (s) { return s.toLocaleUpperCase("es"); }, CL = [/JEAN/, /\d{4}/, /MINA/, /CINE/][e.i];
      if (e.i === 0) tiras(MAY(e.titulo), V ? { x: 450, y: 350, w: 700, h: 420, max: 140, inter: 1.42 } : Q ? { x: 250, y: 330, w: 420, h: 560, max: 110, inter: 1.42 } : { x: 480, y: 420, w: 740, h: 560, max: 168, inter: 1.42, izq: true }, e.lt - 0.35, CL);
      else {
        tiras(MAY(e.txt), V ? { x: 450, y: 1284, w: 760, h: 230, max: 84, inter: 1.42 } : Q ? { x: 450, y: 762, w: 780, h: 180, max: 64, inter: 1.42 } : { x: 800, y: 788, w: 1380, h: 110, max: 84, inter: 1.42 }, e.lt - (e.i === 1 ? 0.55 : 0.45), CL);
        /* título chico: etiqueta escrita en cursiva */
        var ft = { y: V ? 180 : 54, x: V ? 450 : Q ? 300 : 330, w: V ? 640 : Q ? 540 : 580, h: 50, max: V ? 44 : Q ? 34 : 38, fuente: FC, peso: 400, italica: true }, bx = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ft)), et = hoja("eti" + Math.round(bx.w), bx.w + 44, bx.h + 18, px, "#efe6cd", "ds"); if (!V) ft.x = 40 + bx.w / 2 + 22; pega(et, ft.x, ft.y, 0, k(d1, 0.5), 1, 60); c.globalAlpha = k(d1, 0.55, 0.1); T.frase(c, e.titulo, Object.assign({ color: TINTA }, ft)); c.globalAlpha = 1;
      }
      /* viñeta y polvo de película */
      e.capa && c.drawImage(T.hacer("ens-vi", W / 4, H / 4, function (q, w, h) { q.fillStyle = T.rad(q, w / 2, h / 2, Math.min(w, h) * 0.4, Math.hypot(w, h) * 0.56, ["rgba(40,24,8,0)", "rgba(40,24,8,.3)"]); q.fillRect(0, 0, w, h); }), 0, 0, W, H);
      for (var j = 0; j < 5; j++) { var pxx = T.azar(paso * 3 + j) * W, pyy = T.azar(paso * 5 + j) * H; T.L(c, [pxx, pyy, pxx + 6, pyy + tic(j, 20), pxx + 12, pyy + 4], j % 2 ? "rgba(255,255,255,.5)" : "rgba(20,14,8,.4)", 1.6); }
    }
  });
})();
