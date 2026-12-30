/* Afiche de viaje pintado · ¿Cuándo ir a la Patagonia? */
(function () {
  var T = MybMotor.T, FN = "Lilita One", FJ = "Josefin Sans", ESC = 0.8;
  /* témpera: plano opaco, pincelada chata que arrastra, borde seco que deja ver el papel */
  var TEMPERA = [
    "uniform sampler2D S;uniform float z;uniform vec2 cam;",
    "vec4 pinta(vec2 p){vec2 q=p/z,m=q+cam;",
    " float seda=noise(vec2(m.x*.016,m.y*.62))*.6+noise(vec2(m.x*.05,m.y*1.3))*.4;",
    " vec2 w=vec2((noise(vec2(m.x*.01,m.y*.33))-.5)*8.+(seda-.5)*5.,(noise(m*.022)-.5)*7.+(noise(m*.2)-.5)*2.4);",
    " vec3 a=texture(S,(p+w*z)/R).rgb,b=textureLod(S,(p+w*z)/R,3.3).rgb;",
    " float bor=clamp(length(a-b)*2.6,0.,1.),man=fbm(vec2(m.x*.0045,m.y*.021)+3.);",
    " vec3 o=a*(1.+(man-.5)*.26+(seda-.5)*.13);",
    " o=mix(o,o*vec3(1.06,1.,.9)+.02,smoothstep(.55,.75,fbm(m*.006+20.))*.6);",
    " float gr=noise(m*.75)*.55+noise(m*1.5+4.)*.45;float seco=smoothstep(.62,.80,seda*.55+gr*.45+bor*.27);",
    " o=mix(o,vec3(.955,.892,.755),seco*(.16+.7*bor));",
    " o*=.965+.07*gr;return vec4(o,1.);}"
  ].join("\n");

  var CIELOS = [["#f7c35d", "#f7b45a", "#f3a06a"], ["#ef8a55", "#f2a562", "#f7cd84"], ["#8fc0b4", "#c4d6bd", "#f1dcae"], ["#5f9fae", "#9cc6c4", "#e9dcc0"]];
  function F(k, p, col) { T.F(k, T.P(p), col); }

  /* torre de granito: cara en sombra, cara al sol, canaletas de nieve */
  function torre(k, x, y, w, h, s, luz, som, nieve) {
    var P = function (a) { var o = []; for (var i = 0; i < a.length; i += 2) o.push(x + a[i] * w, y - a[i + 1] * h); return o; }, j = function (n) { return (T.azar(s + n) - 0.5) * 0.06; };
    F(k, P([-0.56, 0, -0.36, 0.34 + j(1), -0.29, 0.33, -0.2, 0.62 + j(2), -0.15, 0.6, -0.09, 0.88, -0.05, 0.87, 0, 1, 0.05, 0.9, 0.08, 0.72 + j(3), 0.14, 0.69, 0.2, 0.46 + j(4), 0.27, 0.43, 0.36, 0.24, 0.56, 0]), luz);
    F(k, P([-0.56, 0, -0.36, 0.34 + j(1), -0.29, 0.33, -0.2, 0.62 + j(2), -0.15, 0.6, -0.09, 0.88, -0.05, 0.87, 0, 1, 0.012, 0.8, -0.035, 0.62, 0.03, 0.45, -0.03, 0.27, 0.05, 0]), som);
    F(k, P([0.08, 0.7, 0.045, 0.5, 0.1, 0.34, 0.06, 0.1, 0.15, 0.1, 0.16, 0.36, 0.115, 0.52]), T.mezcla(luz, som, 0.45));
    F(k, P([-0.2, 0.52, -0.165, 0.42, -0.2, 0.26, -0.15, 0.1, -0.24, 0.1, -0.26, 0.27, -0.23, 0.4]), T.mezcla(som, "#1d2b45", 0.3));
    F(k, P([-0.09, 0.6, -0.06, 0.45, -0.1, 0.3, -0.07, 0.16, -0.12, 0.17, -0.135, 0.31, -0.1, 0.46]), T.mezcla(nieve, som, 0.35)); F(k, P([0.19, 0.4, 0.2, 0.25, 0.27, 0.12, 0.22, 0.05, 0.31, 0.04, 0.33, 0.14, 0.25, 0.28]), nieve); F(k, P([0.03, 0.83, 0.045, 0.7, 0.02, 0.6, 0.06, 0.58, 0.07, 0.7]), nieve);
  }
  function lomas(k, x0, w, y, h, s, col, base) { var p = [x0 - 60, base]; for (var i = 0; i <= 22; i++) p.push(x0 - 60 + i / 22 * (w + 120), y - h * T.fbm(i * 0.31 + s, s, 3)); p.push(x0 + w + 60, base); F(k, p, col); }
  function nube(k, x, y, s, col) { T.F(k, function (q) { q.moveTo(x - 170 * s, y); q.quadraticCurveTo(x - 150 * s, y - 34 * s, x - 92 * s, y - 28 * s); q.quadraticCurveTo(x - 60 * s, y - 74 * s, x - 4 * s, y - 48 * s); q.quadraticCurveTo(x + 44 * s, y - 78 * s, x + 82 * s, y - 32 * s); q.quadraticCurveTo(x + 150 * s, y - 36 * s, x + 180 * s, y); q.closePath(); }, col); }
  /* lenga: tronco que se abre y copa en manchones, la mitad en sombra */
  function lenga(k, x, y, h, s, ola, viento) {
    var q = T.suave(ola), oto = ["#d8412a", "#e8702c", "#c22f2a", "#f0a233"][Math.floor(T.azar(s) * 4)], ver = ["#5f8a4c", "#4b7a4a", "#6f9a52"][Math.floor(T.azar(s + 3) * 3)], c1 = T.mezcla(ver, oto, q), c2 = T.mezcla("#2f5a45", T.mezcla(oto, "#6a1f2c", 0.5), q), c3 = T.mezcla("#93b35c", T.mezcla(oto, "#ffc45a", 0.55), q), m = viento * h * 0.012;
    k.lineCap = "round"; T.L(k, [x, y, x + 2, y - h * 0.3, x + m, y - h * 0.62], "#4a3230", h * 0.05); T.L(k, [x, y - h * 0.26, x - h * 0.1, y - h * 0.42, x - h * 0.17 + m, y - h * 0.55], "#4a3230", h * 0.03); T.L(k, [x, y - h * 0.32, x + h * 0.09, y - h * 0.44, x + h * 0.17 + m, y - h * 0.56], "#4a3230", h * 0.028); T.L(k, [x + h * 0.014, y - 4, x + h * 0.012, y - h * 0.4], "rgba(240,190,140,.75)", h * 0.012);
    [[-0.17, 0.55, 0.17], [0.18, 0.56, 0.16], [0, 0.72, 0.2], [-0.08, 0.86, 0.13], [0.11, 0.8, 0.12]].forEach(function (b, i) {
      var p = [], X = x + b[0] * h + m * (0.6 + b[1]), Y = y - b[1] * h, R = b[2] * h; for (var j = 0; j < 14; j++) { var a = j / 14 * T.TAU, r = R * (0.84 + 0.32 * T.azar(s + i * 20 + j)); p.push(X + Math.cos(a) * r, Y + Math.sin(a) * r * 0.78); } F(k, p, i % 2 ? c1 : T.mezcla(c1, c2, 0.28));
      T.F(k, T.E(X - R * 0.22, Y + R * 0.28, R * 0.62, R * 0.34, 0.15), c2); T.F(k, T.E(X + R * 0.28, Y - R * 0.3, R * 0.42, R * 0.22, -0.3), c3); T.F(k, T.E(X + R * 0.62, Y + R * 0.06, R * 0.18, R * 0.1), c3);
    });
  }
  function cola(k, x, y, s, giro) { /* cola de ballena franca: dos lóbulos con muesca, panza clara y callosidades */
    k.save(); k.translate(x, y); k.rotate(giro); k.scale(s, s);
    var mitad = function (l) { return function (q) { q.moveTo(-l * 3, 330); q.lineTo(l * 46, 330); q.bezierCurveTo(l * 42, 210, l * 30, 120, l * 30, 62); q.bezierCurveTo(l * 34, 40, l * 70, 42, l * 118, 26); q.bezierCurveTo(l * 178, 0, l * 226, -60, l * 232, -128); q.bezierCurveTo(l * 160, -58, l * 70, -52, -l * 3, -8); q.closePath(); }; };
    T.F(k, mitad(-1), "#173a4a"); T.F(k, mitad(1), "#204b5c");
    T.F(k, function (q) { q.moveTo(40, -16); q.bezierCurveTo(100, -36, 170, -60, 226, -120); q.bezierCurveTo(206, -58, 130, -18, 40, -2); q.closePath(); }, "#6fa3a4"); T.F(k, function (q) { q.moveTo(-40, -12); q.bezierCurveTo(-100, -32, -170, -56, -222, -112); q.bezierCurveTo(-200, -62, -130, -24, -40, -2); q.closePath(); }, "#3c7480");
    F(k, [8, 300, 34, 170, 22, 60, 10, 60], "#5a919a"); T.F(k, T.E(-120, -34, 9, 4, 0.5), "#e9dcc0"); k.restore();
  }

  MybMotor.registrar("gouache", {
    fuentes: [FN, FJ],
    dibujar: function (c, e) {
      var t = e.t, W = e.W, Hh = e.H, H = !e.vertical && !e.cuadrado, nar = e.ac("#e2603a"), i, j, x, y;
      var hz = H ? 545 : e.vertical ? 850 : 505, ba = H ? 690 : e.vertical ? 1140 : 672, u = H ? 1 : e.vertical ? 1.12 : 0.78, S = T.tela("gouache-s", W * ESC, Hh * ESC), k = S.getContext("2d"); S.vivo = true; k.setTransform(ESC, 0, 0, ESC, 0, 0);
      var paso = T.suave(e.kl(2, 1.25)) + T.suave(e.kl(3, 1.25)), cam = paso * W, tar = e.i === 0 ? 0.12 : e.i === 1 ? T.lerp(0.12, 1, T.suave(e.kl(1, 3.5, 0.2))) : 1, l2 = e.desde(2), l3 = e.desde(3);
      /* cielo en franjas, mezclado según el lugar y la hora */
      var a = Math.min(2, Math.floor(paso)), mz = function (n) { var q = T.mezcla(CIELOS[0][n], CIELOS[1][n], tar); return paso <= 1 ? T.mezcla(q, CIELOS[2][n], paso) : T.mezcla(CIELOS[2][n], CIELOS[3][n], paso - 1); };
      k.fillStyle = mz(0); k.fillRect(0, 0, W, Hh); lomas(k, 0, W, hz * 0.62, 110, 3 + a * 0, mz(1), hz + 30); lomas(k, 0, W, hz * 0.86, 90, 8, mz(2), hz + 30);

      /* ── verano: el sol baja despacio detrás de las torres ── */
      k.save(); k.translate(-cam * 0.95, 0);
      if (paso < 1.8) {
        var sx = H ? T.lerp(1120, 1330, tar) : T.lerp(W * 0.68, W * 0.83, tar), sy = T.lerp(e.vertical ? 420 : H ? 200 : 210, hz - 46 * u, tar), sr = 76 * u;
        T.F(k, T.C(sx, sy, sr * 1.75), T.alfa("#fbe08e", 0.5)); T.F(k, T.C(sx, sy, sr * 1.35), T.alfa("#fce9ac", 0.7)); T.F(k, T.C(sx, sy, sr), T.mezcla("#fff3c4", nar, tar * 0.85));
        nube(k, W * 0.2 + t * 6, hz * 0.3, 0.9 * u, "#fbe3b4"); nube(k, W * 0.93 + t * 4, hz * 0.4, 0.7 * u, "#fbe3b4");
      }
      k.restore();
      k.save(); k.translate(-cam * 0.62, 0);
      var mx = H ? 560 : W * 0.4, luz = T.mezcla("#e8986a", nar, tar * 0.6), som = T.mezcla("#7a5f78", "#4a3f66", tar), nie = T.mezcla("#fff3d8", "#ffd9b0", tar);
      [[-330, 330, 200, 1], [345, 300, 185, 2], [-190, 330, 285, 3], [205, 300, 265, 4], [-70, 250, 330, 5], [40, 330, 425, 6]].forEach(function (q) { torre(k, mx + q[0] * u, hz + 12, q[1] * u, q[2] * u * (H ? 0.98 : 1), q[3], luz, som, nie); });
      if (paso > 0.05) [[W * 1.02, 420, 200, 7], [W * 1.3, 520, 260, 8], [W * 1.55, 420, 190, 9]].forEach(function (q) { torre(k, q[0], hz + 12, q[1] * u, q[2] * u, q[3], "#a9b9b4", "#5f7f8c", "#fff6e2"); });
      k.restore();

      k.save(); k.translate(-cam, 0);
      if (paso < 1) {
        lomas(k, 0, W, hz + 8, 74 * u, 2, "#7d6a6d", hz + 60); lomas(k, 0, W, hz + 20, 46 * u, 5, "#a8794f", hz + 60);
        k.fillStyle = "#2f7f86"; k.fillRect(0, hz + 14, W, 300); F(k, [mx - 250 * u, hz + 14, mx - 60 * u, hz + 90 * u, mx + 20 * u, hz + 132 * u, mx + 110 * u, hz + 80 * u, mx + 260 * u, hz + 14], T.mezcla("#4d6f88", "#5b5577", tar));
        for (i = 0; i < 15; i++) { y = hz + 24 + i * 9 * u; x = (T.azar(i) * W + t * 9 * (1 + i % 3)) % W; k.fillStyle = i % 2 ? "#5da3a0" : "#246a74"; k.fillRect(x - 60, y, 90 + T.azar(i + 4) * 130, 5); }
        sx = (H ? T.lerp(1120, 1330, tar) : T.lerp(W * 0.68, W * 0.83, tar)); for (i = 0; i < 9; i++) { var an = (96 - i * 7) * (0.8 + 0.3 * Math.sin(t * 2.4 + i * 1.7)) * u; k.fillStyle = T.mezcla("#fbe08e", nar, tar * 0.7); k.fillRect(sx - an, hz + 20 + i * 15 * u, an * 2, 6.5 * u); }
        /* orilla con coirones y una carpa prendida */
        F(k, [-40, ba + 60, -40, ba - 66 * u, W * 0.16, ba - 84 * u, W * 0.34, ba - 52 * u, W * 0.52, ba - 20, W * 0.6, ba + 60], "#3f4a3c"); F(k, [-40, ba + 60, -40, ba - 24 * u, W * 0.2, ba - 40 * u, W * 0.4, ba - 6, W * 0.46, ba + 60], "#27382f");
        var cx = W * 0.17, cy = ba - 50 * u; F(k, [cx - 78 * u, cy, cx - 10 * u, cy - 72 * u, cx + 62 * u, cy], nar); F(k, [cx - 78 * u, cy, cx - 10 * u, cy - 72 * u, cx - 26 * u, cy], T.aHex(T.tono(nar, -0.35))); F(k, [cx - 2 * u, cy, cx - 9 * u, cy - 50 * u, cx + 22 * u, cy], T.mezcla("#7a2f22", "#ffe08a", tar));
        for (i = 0; i < 17; i++) { x = T.azar(i + 30) * W * 0.44; y = ba - 14 * u - T.azar(i + 7) * 18; for (j = -2; j < 3; j++) T.L(k, [x, y, x + j * 4, y - 14, x + j * 9 + Math.sin(t * 2 + i) * 4, y - 28 * u], i % 3 ? "#d9a441" : "#b9863c", 3.4); }
      }
      /* ── otoño: la ola de color cruza el bosque ── */
      if (paso > 0 && paso < 2) {
        var fr = T.clamp((l2 - 0.85) / 2.3) * 1.35; k.save(); k.translate(W, 0);
        k.fillStyle = "#7f8f5a"; lomas(k, 0, W, hz + 16, 60 * u, 6, T.mezcla("#6f8a5a", "#c8643a", fr), ba + 80); lomas(k, 0, W, hz + 50 * u, 40 * u, 9, T.mezcla("#8a9a58", "#d98a42", fr), ba + 80);
        [[0, 11, 0.62, 128], [1, 9, 0.76, 178], [2, 7, 0.94, 250]].forEach(function (f, n) {
          if (n === 2) { F(k, [W * 0.36, ba + 60, W * 0.44, ba - 58 * u, W * 0.56, ba - 74 * u, W * 0.53, ba - 40 * u, W * 0.6, ba + 60], "#6fb0ae"); F(k, [W * 0.4, ba + 60, W * 0.47, ba - 40 * u, W * 0.52, ba - 30 * u, W * 0.52, ba + 60], "#a9d3c6"); }
          for (var i = 0; i < f[1]; i++) { var x = (i + 0.5 + (T.azar(i + n * 9) - 0.5) * 0.5) / f[1] * W, fx = x / W; if (n === 2 && fx > 0.36 && fx < 0.62) continue; lenga(k, x, T.lerp(hz + 40 * u, ba + 8, [0.05, 0.42, 1][n]), f[3] * u * (0.86 + 0.3 * T.azar(i + n * 5)), i * 7 + n * 40, (fr - fx * 1.0) / 0.22, Math.sin(t * 1.4 + i)); }
        });
        for (i = 0; i < 30; i++) { var v = ((l2 - 1.3) * (0.2 + T.azar(i) * 0.16) + T.azar(i + 5)), fv = v % 1; if (l2 < 1.4 + T.azar(i) * 1.2) continue; x = T.azar(i + 9) * W + Math.sin(fv * 9 + i) * 40 + fv * 70; y = hz - 120 * u + fv * (ba - hz + 120 * u); k.save(); k.translate(x, y); k.rotate(t * 2 + i); T.F(k, T.E(0, 0, 9 * u, 4.5 * u), ["#d8412a", "#f0a233", "#e8702c"][i % 3]); k.restore(); }
        for (i = 0; i < 26; i++) { x = T.azar(i + 60) * W; if (x > W * 0.36 && x < W * 0.62) continue; T.F(k, T.E(x, ba - 4 - T.azar(i) * 16, 13, 4), T.mezcla("#5f8a4c", ["#d8412a", "#f0a233"][i % 2], (fr - x / W) / 0.2)); }
        k.restore();
      }
      /* ── invierno: mar frío y la cola que se hunde ── */
      if (paso > 1) {
        k.save(); k.translate(W * 2, 0); k.fillStyle = "#2b7480"; k.fillRect(-10, hz + 4, W + 20, 500);
        T.F(k, T.C(W * 0.78, hz - 118 * u, 46 * u), "#fff3cf"); nube(k, W * 0.52, hz - 150 * u, 0.9 * u, "#f3ead2"); nube(k, W * 0.95, hz - 220 * u, 0.7 * u, "#f3ead2");
        F(k, [-20, hz + 26, -20, hz - 178 * u, W * 0.13, hz - 170 * u, W * 0.17, hz - 120 * u, W * 0.27, hz - 112 * u, W * 0.33, hz + 26], "#c99a63"); F(k, [-20, hz + 26, -20, hz - 118 * u, W * 0.15, hz - 112 * u, W * 0.22, hz - 70 * u, W * 0.29, hz - 64 * u, W * 0.33, hz + 26], "#a8704a"); F(k, [-20, hz + 26, -20, hz - 52 * u, W * 0.24, hz - 44 * u, W * 0.34, hz + 26], "#7f5344"); T.L(k, [-20, hz - 145 * u, W * 0.12, hz - 140 * u, W * 0.16, hz - 118 * u], "#f1dcae", 7);
        F(k, [W * 0.28, hz + 20, W * 0.36, hz + 8, W * 0.44, hz + 20], "#f3ead2");
        for (i = 0; i < 6; i++) { x = W * (0.42 + i * 0.09) + Math.sin(t * 0.5 + i) * 26; y = hz - (190 + T.azar(i) * 110) * u; var al = Math.sin(t * 5 + i * 2) * 11; k.beginPath(); k.moveTo(x - 26, y - al); k.quadraticCurveTo(x - 10, y - 14, x, y); k.quadraticCurveTo(x + 10, y - 14, x + 26, y - al); k.strokeStyle = "#173a4a"; k.lineWidth = 5; k.stroke(); }
        var olas = function (n0, n1) { for (var n = n0; n < n1; n++) { var y = hz + 14 + n * n * 5.2 * u + n * 9 * u, p = [-60, Hh]; for (var q = 0; q <= 40; q++) { x = -60 + q / 40 * (W + 120); p.push(x, y + Math.sin(x * (0.022 - n * 0.0022) / u + t * (1.7 - n * 0.12) + n * 2) * (4 + n * 2.6) * u); } p.push(W + 60, Hh); F(k, p, ["#3d8b92", "#2f7a86", "#246a78", "#1f5d6e", "#1a4f61"][n]); for (q = 0; q < 7; q++) { x = ((T.azar(q + n * 11) * W + t * 16 * (1 + n * 0.3)) % (W + 160)) - 80; T.F(k, T.E(x, y + 12 * u + T.azar(q + n) * 14 * u, (24 + n * 10) * u, (2.6 + n * 0.5) * u), n % 2 ? "#8cc4bf" : "#d9e6d2"); } } };
        olas(0, 3);
        var bx = W * (H ? 0.6 : 0.56), by = hz + 62 * u, su = T.clamp((l3 - 0.75) / 1.2), hu = T.suave((l3 - 2.9) / 1.3), alt = T.lerp(330, -40, T.sal(su)) + hu * 330;
        k.save(); k.beginPath(); k.rect(-100, -200, W + 200, by + 200); k.clip(); if (l3 > 0.7) { cola(k, bx, by + alt * u * 0.9 - 150 * u, 1.16 * u, Math.sin(t * 1.3) * 0.045 - hu * 0.12); } k.restore();
        /* agua que chorrea y espuma */
        if (l3 > 1) { var ch = T.clamp((l3 - 1) / 0.5) * (1 - T.clamp((l3 - 4) / 0.4)); for (i = 0; i < 18; i++) { fv = (t * 0.9 + T.azar(i)) % 1; x = bx + (T.azar(i + 6) - 0.5) * 420 * u; y = by - 190 * u + alt * u * 0.9 + fv * fv * 190 * u; if (y < by && su > 0.5 && hu < 0.6) T.F(k, T.E(x, y, 3.4 * u, 8 * u), "#e8f1e4"); } for (i = 0; i < 9; i++) { T.F(k, T.E(bx + (i - 4) * 30 * u, by + Math.sin(t * 3 + i) * 4, (34 + 10 * T.azar(i)) * u * ch, (9 + 4 * T.azar(i)) * u * ch), i % 2 ? "#f4f3e2" : "#bfdcd3"); } for (i = 0; i < 12; i++) { fv = T.clamp((l3 - 0.95 - T.azar(i) * 0.3) / 0.9); if (fv > 0 && fv < 1) T.F(k, T.C(bx + (T.azar(i + 3) - 0.5) * 380 * u * (0.5 + fv), by - Math.sin(fv * Math.PI) * (90 + 90 * T.azar(i)) * u, 7 * u), "#f4f3e2"); } }
        olas(3, 5); k.restore();
      }
      k.restore();
      /* franja del afiche */
      k.fillStyle = "#173a4a"; k.fillRect(0, ba, W, Hh - ba); k.fillStyle = nar; k.fillRect(0, ba, W, 12);
      /* marco de papel */
      if (!T.sombreador(c, "gouache", TEMPERA, { S: S, z: e.px, cam: [cam % 4000, 0] }, 0, 0, W, Hh, 1600)) c.drawImage(S, 0, 0, W, Hh);
      c.strokeStyle = "#f6e9c9"; c.lineWidth = 40; c.strokeRect(0, 0, W, Hh); c.strokeStyle = "rgba(90,50,20,.28)"; c.lineWidth = 1.5; c.strokeRect(20, 20, W - 40, Hh - 40);

      /* horas del verano sobre el recorrido del sol */
      if (e.i === 1) [["18 h", 0.12], ["20 h", 0.56], ["22 h", 1]].forEach(function (h, n) { var q = h[1], x = H ? T.lerp(1120, 1330, q) : T.lerp(W * 0.68, W * 0.83, q), y = T.lerp(e.vertical ? 420 : H ? 200 : 210, hz - 46 * u, q), v = T.clamp((tar - q + 0.05) / 0.06), lx = x - (H ? 175 : 150 * u), ly = y; if (v > 0) { c.save(); c.globalAlpha = v * e.k(1, 0.3); T.F(c, T.R(lx - 58, ly - 27, 116, 54, 6), n === 2 ? nar : "#173a4a"); T.texto(c, h[0], lx, ly + 4, 42, FJ, "#fff3d6", 700); c.restore(); } });

      /* letra de afiche: pintada a pincel chato, con pelos secos */
      function rotulo(txt, o, k0) {
        o.fuente = FN; o.peso = 400; var q = T.tela("gouache-t", W * e.px, Hh * e.px), h = q.getContext("2d"); h.setTransform(e.px, 0, 0, e.px, 0, 0); var b = T.frase(h, txt, o); h.globalCompositeOperation = "destination-out";
        for (var i = 0; i < 20; i++) { var y = b.y + T.azar(i) * b.h, x = b.x + T.azar(i + 40) * b.w; h.globalAlpha = 0.1 + 0.3 * T.azar(i + 3); h.fillRect(x, y, 24 + T.azar(i + 8) * 90, 0.8 + T.azar(i + 5) * 1.3); }
        c.save(); if (k0 < 1) { c.beginPath(); var n = 9; for (i = 0; i < n; i++) c.rect(b.x - 20, b.y - 30 + i * (b.h + 60) / n, (b.w + 60) * T.clamp(k0 * 1.35 - 0.35 * T.azar(i + 2)), (b.h + 60) / n + 1); c.clip(); } c.drawImage(q, 0, 0, W, Hh); c.restore(); return b;
      }
      if (e.i === 0) { rotulo(e.titulo, H ? { x: 800, y: 790, w: 1400, h: 150, max: 118, color: "#f6e3b4", inter: 1 } : e.vertical ? { x: 450, y: 1290, w: 780, h: 260, max: 128, color: "#f6e3b4", inter: 1 } : { x: 450, y: 780, w: 800, h: 180, max: 96, color: "#f6e3b4", inter: 0.98 }, e.kl(0, 0.7, 0.1)); return; }
      /* el título pasa a una faja pintada arriba a la izquierda */
      var zt = { x: H ? 390 : 450, y: H ? 74 : e.vertical ? 190 : 78, w: H ? 640 : 740, h: 56, max: 46, color: "#173a4a" }, bb = T.frase(c, e.titulo, Object.assign({ sinDibujar: true, fuente: FN, peso: 400 }, zt)), kt = e.k(1, 0.5);
      c.save(); c.beginPath(); for (i = 0; i < 6; i++) c.rect(bb.x - 34 - T.azar(i) * 14, bb.y - 12 + i * (bb.h + 24) / 6, (bb.w + 68 + T.azar(i + 9) * 26) * kt, (bb.h + 24) / 6 + 0.6); c.fillStyle = "#f6e3b4"; c.fill(); c.restore(); rotulo(e.titulo, zt, kt);
      rotulo(e.txt, H ? { x: 800, y: 792, w: 1420, h: 140, max: 84, color: "#f6e3b4", inter: 1.02 } : e.vertical ? { x: 450, y: 1280, w: 770, h: 220, max: 88, color: "#f6e3b4", inter: 1.04 } : { x: 450, y: 780, w: 790, h: 160, max: 72, color: "#f6e3b4", inter: 1.02 }, e.kl(e.i, 0.6, 0.1));
    }
  });
})();
