/* Kawaii pastel · ¿Por qué ronronea un gato? */
(function () {
  var T = MybMotor.T, FN = "Mochiy Pop One", PI = Math.PI, CIR = "#7a4a78", PELO = "#d9c8f2", RAYA = "#b096d8", SOM = "rgba(140,96,180,.28)", CREMA = "#fffaf4", ROSA = "#ff8fb8", MENTA = "#a8e6d4";

  /* pieza con contorno ciruela, sombra en media luna y brillo */
  function pieza(c, f, col, g, dx, dy, som) { T.F(c, f, col); T.luna(c, f, dx === undefined ? -9 : dx, dy === undefined ? -10 : dy, som || SOM); if (g !== 0) T.S(c, f, CIR, g || 8); }
  function cola(c, p, g, t) { T.L(c, p, CIR, g + 16); T.L(c, p, PELO, g); c.save(); c.setLineDash([16, 40]); c.lineDashOffset = -20; c.lineCap = "butt"; T.L(c, p, RAYA, g); c.restore(); c.lineCap = "round"; }
  function corazon(x, y, r) { return function (k) { k.moveTo(x, y + r * 0.9); k.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.15, x, y - r * 0.4); k.bezierCurveTo(x + r * 0.8, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); }; }
  function patita(c, x, y, rx, ry, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); pieza(c, T.E(0, 0, rx, ry), CREMA, 8, -5, -7); T.L(c, [-rx * 0.28, ry * 0.25, -rx * 0.28, ry * 0.8], CIR, 5); T.L(c, [rx * 0.28, ry * 0.25, rx * 0.28, ry * 0.8], CIR, 5); c.restore(); }

  /* cabeza: o.ojos "abiertos" | "feliz" | "dormido" | "susto" · o.oreja 0..1 gachas · o.mx, o.my mirada */
  function cabeza(c, t, o) {
    var par = o.ojos === "abiertos" ? ((t * 0.36) % 1 < 0.045 ? 1 : 0) : 0, mx = o.mx || 0, my = o.my || 0, or = o.oreja || 0;
    [-1, 1].forEach(function (l) {
      c.save(); c.translate(l * 92, -78); c.rotate(l * (or * 0.75 + 0.02 * Math.sin(t * 3 + l) + (((t * 0.5 + l * 0.2) % 1) < 0.05 ? 0.12 : 0)));
      var f = function (k) { k.moveTo(-50, 34); k.bezierCurveTo(-46 + l * 16, -30, -14 + l * 22, -96, l * 32, -104); k.bezierCurveTo(14 + l * 30, -96, 46 + l * 12, -34, 50, 34); k.closePath(); }; pieza(c, f, PELO, 9);
      T.F(c, function (k) { k.moveTo(-26, 26); k.bezierCurveTo(-22 + l * 14, -18, -6 + l * 20, -62, l * 27, -72); k.bezierCurveTo(6 + l * 24, -60, 24 + l * 10, -20, 28, 26); k.closePath(); }, "#ffb3cd"); c.restore();
    });
    var f = function (k) { k.moveTo(0, -118); k.bezierCurveTo(98, -122, 164, -66, 166, 14); k.bezierCurveTo(168, 92, 92, 122, 0, 122); k.bezierCurveTo(-92, 122, -168, 92, -166, 14); k.bezierCurveTo(-164, -66, -98, -122, 0, -118); };
    T.F(c, f, T.lin(c, 0, -120, 0, 120, ["#e6d9fa", PELO])); c.save(); c.beginPath(); f(c); c.clip();
    T.F(c, function (k) { k.moveTo(0, -14); k.bezierCurveTo(20, 12, 88, 30, 96, 78); k.bezierCurveTo(96, 140, -96, 140, -96, 78); k.bezierCurveTo(-88, 30, -20, 12, 0, -14); }, CREMA);
    [[0, -120, 0, -66, 17], [-38, -120, -32, -78, 14], [38, -120, 32, -78, 14], [-176, 26, -138, 30, 12], [-176, 56, -142, 54, 12], [176, 26, 138, 30, 12], [176, 56, 142, 54, 12]].forEach(function (q) { T.L(c, [q[0], q[1], q[2], q[3]], RAYA, q[4]); });
    c.restore(); T.luna(c, f, -11, -13, SOM); T.S(c, f, CIR, 9); T.F(c, T.E(-88, -78, 24, 10, -0.6), "rgba(255,255,255,.75)"); T.F(c, T.C(-118, -52, 6), "rgba(255,255,255,.75)");
    /* ojos */
    [-1, 1].forEach(function (l) {
      var x = l * 74 + mx * 8, y = 8 + my * 6;
      if (o.ojos === "feliz" || par) { c.beginPath(); c.arc(x, y + 18, 27, PI + 0.3, -0.3); c.strokeStyle = CIR; c.lineWidth = 11; c.stroke(); }
      else if (o.ojos === "dormido") { c.beginPath(); c.arc(x, y - 4, 27, 0.35, PI - 0.35); c.strokeStyle = CIR; c.lineWidth = 10; c.stroke(); T.L(c, [x + l * 25, y + 8, x + l * 35, y + 14], CIR, 7); }
      else {
        var su = o.ojos === "susto", rx = su ? 34 : 35, ry = su ? 38 : 44, oj = T.E(x, y, rx, ry); T.F(c, oj, su ? "#fff" : T.lin(c, 0, y - ry, 0, y + ry, ["#3a1c52", "#6b3c92", "#d58ad8"]));
        if (su) { T.F(c, T.E(x + mx * 8, y + 3, 17, 21), "#3a1c52"); T.F(c, T.C(x - 6 + mx * 8, y - 6, 7), "#fff"); T.L(c, [x + l * 32, y - 50, x + l * 2, y - 62], CIR, 8); }
        else { var br = 1 + 0.06 * Math.sin(t * 5); T.F(c, T.E(x - 11 + mx * 4, y - 17 + my * 3, 13 * br, 15 * br), "#fff"); T.F(c, T.C(x + 13, y + 14, 7), "#fff"); T.F(c, T.C(x - 6, y + 26, 4), "rgba(255,255,255,.9)"); T.estrella(c, x + 12, y - 12, 7 * br, "#ffe6f4"); }
        T.S(c, oj, CIR, 6); c.beginPath(); c.ellipse(x, y, rx + 1, ry + 1, 0, PI + 0.35, -0.35); c.strokeStyle = CIR; c.lineWidth = 12; c.stroke(); if (!su) T.L(c, [x + l * 32, y - 20, x + l * 44, y - 31], CIR, 7);
      }
      T.F(c, T.E(l * 116 + mx * 4, 54, 25, 15), "rgba(255,120,165,.55)"); [-8, 6].forEach(function (d) { T.L(c, [l * 116 + d + 4, 49, l * 116 + d - 2, 59], "rgba(255,255,255,.85)", 4); });
      T.L(c, [l * 140, 44 + 2 * Math.sin(t * 3), l * 172, 38, l * 204, 40 + 3 * Math.sin(t * 3)], CIR, 5); T.L(c, [l * 138, 68, l * 168, 70, l * 198, 78 + 3 * Math.sin(t * 3 + 1)], CIR, 5);
    });
    /* nariz y boca */
    var nx = mx * 7, ny = 46 + my * 4; T.F(c, function (k) { k.moveTo(nx - 13, ny - 6); k.quadraticCurveTo(nx, ny - 13, nx + 13, ny - 6); k.quadraticCurveTo(nx + 8, ny + 8, nx, ny + 10); k.quadraticCurveTo(nx - 8, ny + 8, nx - 13, ny - 6); }, ROSA); T.F(c, T.E(nx - 4, ny - 5, 4, 2), "#fff");
    if (o.ojos === "susto") T.L(c, [nx - 24, ny + 30, nx - 8, ny + 14, nx + 6, ny + 38, nx + 24, ny + 26], CIR, 7);
    else { if (o.boca) { var b = function (k) { k.moveTo(nx - 15, ny + 20); k.quadraticCurveTo(nx, ny + 27, nx + 15, ny + 20); k.bezierCurveTo(nx + 14, ny + 46, nx - 14, ny + 46, nx - 15, ny + 20); }; T.F(c, b, "#ff7fa0"); T.S(c, b, CIR, 6); } T.L(c, [nx, ny + 9, nx, ny + 19, nx, ny + 19], CIR, 6); c.beginPath(); c.arc(nx - 15, ny + 15, 15, 0.1, PI * 0.88); c.strokeStyle = CIR; c.lineWidth = 7; c.stroke(); c.beginPath(); c.arc(nx + 15, ny + 15, 15, PI * 0.12, PI - 0.1); c.stroke(); }
  }
  function collar(c, x, y, w, t, ac, vib) { T.L(c, [x - w, y - 10, x, y + 22, x + w, y - 10], CIR, 30); T.L(c, [x - w, y - 10, x, y + 22, x + w, y - 10], ac, 17); c.save(); c.translate(x, y + 22); c.rotate(Math.sin(t * (vib ? 26 : 3)) * (vib ? 0.14 : 0.06)); pieza(c, T.C(0, 12, 19), "#ffd977", 7, -4, -5, "rgba(200,110,40,.3)"); T.L(c, [-15, 12, 15, 12], CIR, 4); T.F(c, T.C(0, 20, 4), CIR); T.F(c, T.C(-7, 4, 4), "#fff"); c.restore(); }

  /* sentado: base en y = 330 */
  function sentado(c, t, ac, vib, o) {
    var re = Math.sin(t * 2.4) * 3; cola(c, [96, 292, 214, 322, 250, 210, 188 + Math.sin(t * 1.8) * 16, 150], 38, t);
    var cu = function (k) { k.moveTo(-78, 70); k.bezierCurveTo(-104 - re, 150, -152 - re, 210, -146, 296); k.bezierCurveTo(-142, 334, -80, 334, 0, 334); k.bezierCurveTo(80, 334, 142, 334, 146, 296); k.bezierCurveTo(152 + re, 210, 104 + re, 150, 78, 70); k.closePath(); }; pieza(c, cu, PELO, 9, -12, -6);
    c.save(); c.beginPath(); cu(c); c.clip(); T.F(c, T.E(0, 172, 70, 104), CREMA); [[-160, 190, -112, 198], [-164, 226, -114, 230], [160, 190, 112, 198], [164, 226, 114, 230]].forEach(function (q) { T.L(c, q, RAYA, 15); }); c.restore(); T.S(c, cu, CIR, 9);
    patita(c, -112, 316, 46, 25); patita(c, 112, 316, 46, 25);
    [-1, 1].forEach(function (l) { var f = T.R(l * 37 - 29, 176, 58, 152, 29); T.F(c, f, CREMA); T.L(c, [l * 37 - 29, 224, l * 37 - 29, 300], CIR, 8); T.L(c, [l * 37 + 29, 224, l * 37 + 29, 300], CIR, 8); patita(c, l * 37, 314, 36, 24); T.F(c, T.R(l * 37 - 25, 272, 50, 26, 6), CREMA); });
    c.save(); c.translate(0, -8 + re * 0.7); c.rotate(o.giro || 0); collar(c, 0, 112, 78, t, ac, vib); cabeza(c, t, o); c.restore();
  }
  /* almohadón: se hunde donde pisa cada pata (h1, h2 0..1) */
  function almohadon(c, y, h1, h2, ac) {
    var f = function (k) { k.moveTo(-262, y + 4); k.bezierCurveTo(-210, y - 26, -150, y - 12 + h1 * 34, -92, y - 6 + h1 * 36); k.bezierCurveTo(-46, y - 22, 6, y - 22, 40, y - 6 + h2 * 36); k.bezierCurveTo(110, y - 14 + h2 * 24, 200, y - 26, 262, y + 4); k.bezierCurveTo(238, y + 50, 238, y + 96, 266, y + 148); k.bezierCurveTo(150, y + 166, -150, y + 166, -266, y + 148); k.bezierCurveTo(-238, y + 96, -238, y + 50, -262, y + 4); };
    T.F(c, f, T.lin(c, 0, y - 20, 0, y + 160, [T.mezcla(ac, "#ffffff", 0.35), ac])); c.save(); c.beginPath(); f(c); c.clip(); for (var i = 0; i < 18; i++) T.F(c, corazon(-250 + (i % 9) * 62 + (i > 8 ? 31 : 0), y + 58 + (i > 8 ? 58 : 0), 11), "rgba(255,255,255,.7)"); T.L(c, [-262, y + 122, 0, y + 142, 262, y + 122], "rgba(122,74,120,.25)", 5); c.restore(); T.luna(c, f, -8, -16, "rgba(190,50,120,.2)"); T.S(c, f, CIR, 9);
    [[-264, y + 2, -1], [264, y + 2, 1], [-268, y + 150, -1], [268, y + 150, 1]].forEach(function (q) { for (var j = -1; j < 2; j++) T.L(c, [q[0], q[1], q[0] + q[2] * 20, q[1] + j * 13 + (q[1] > y + 50 ? 7 : -7)], CIR, 6); pieza(c, T.C(q[0], q[1], 11), "#ffd977", 6, -3, -3); });
  }
  function amasando(c, t, ac) {
    var a = Math.sin(t * 5.2), h1 = Math.max(0, a), h2 = Math.max(0, -a), bx = a * 7; cola(c, [150, 120, 268, 60, 176, -70, 262 + Math.sin(t * 2.6) * 26, -150], 38, t);
    var cu = function (k) { k.moveTo(-60, 190); k.bezierCurveTo(-90, 40, 40, -66, 148, -34); k.bezierCurveTo(246, -4, 262, 110, 246, 200); k.closePath(); }; pieza(c, cu, PELO, 9, -12, -12); c.save(); c.beginPath(); cu(c); c.clip(); [[120, -60, 128, 6], [172, -50, 170, 24], [218, -20, 206, 46]].forEach(function (q) { T.L(c, q, RAYA, 17); }); c.restore();
    almohadon(c, 176, h1, h2, "#ffb9d3");
    [[-92, h1], [40, h2]].forEach(function (q) { var y = 172 + q[1] * 34 - (1 - q[1]) * 12; T.L(c, [q[0] * 0.6 - 10 + bx * 0.5, 84, q[0], y - 12], CIR, 70); T.L(c, [q[0] * 0.6 - 10 + bx * 0.5, 84, q[0], y - 12], CREMA, 54); patita(c, q[0], y, 41, 27); });
    c.save(); c.translate(-26 + bx, 0 + Math.abs(a) * 5); c.rotate(a * 0.045); collar(c, 0, 112, 78, t, ac, true); cabeza(c, t, { ojos: "feliz", boca: true }); c.restore();
  }
  /* bolita sobre su cama: miedo 1 → 0 */
  function bolita(c, t, ac, miedo, vib) {
    var re = Math.sin(t * (miedo > 0.5 ? 7 : 1.9)) * 5, tem = miedo * Math.sin(t * 64) * 3.4; c.save(); c.translate(tem, 0);
    var ca = T.E(0, 262, 320, 66); pieza(c, function (k) { k.moveTo(-318, 226); k.bezierCurveTo(-338, 340, -200, 344, 0, 344); k.bezierCurveTo(200, 344, 338, 340, 318, 226); k.closePath(); }, "#ffb9d3", 9, -10, -14, "rgba(190,50,120,.22)"); T.F(c, ca, "#fff0f6"); T.S(c, ca, CIR, 9); for (var i = 0; i < 11; i++) T.F(c, corazon(-270 + i * 54, 316 - Math.pow((i - 5) / 5, 2) * 10, 10), "rgba(255,255,255,.8)");
    var cu = function (k) { k.moveTo(-196, 236); k.bezierCurveTo(-250, 60 - re, -60, 8 - re, 62, 18 - re); k.bezierCurveTo(214, 30 - re, 278, 150, 238, 236); k.bezierCurveTo(200, 296, -150, 300, -196, 236); }; T.F(c, cu, T.lin(c, 0, 10, 0, 280, ["#e6d9fa", PELO])); c.save(); c.beginPath(); cu(c); c.clip(); [[40, -4, 54, 70], [104, 0, 108, 84], [164, 20, 156, 104], [216, 60, 198, 130], [252, 116, 226, 168]].forEach(function (q) { T.L(c, [q[0], q[1] - re, q[2], q[3]], RAYA, 20); }); c.restore(); T.luna(c, cu, -14, -14, SOM); T.S(c, cu, CIR, 9);
    c.save(); c.translate(-84, 142 + re * 0.5); c.rotate(-0.1); c.scale(0.86, 0.86); cabeza(c, t, { ojos: miedo > 0.5 ? "susto" : "dormido", oreja: miedo, mx: miedo * Math.sin(t * 2.4) }); c.restore();
    cola(c, [226, 206, 214, 312, 20, 296, -96 + Math.sin(t * 1.6) * 5, 270], 40, t); patita(c, -158, 268, 38, 22); c.restore();
  }
  /* ronroneo: arcos rosas que salen de la garganta */
  function ondas(c, x, y, t, k, r0, r1) { if (k <= 0) return; for (var i = 0; i < 4; i++) { var u = (t * 0.75 + i / 4) % 1, r = T.lerp(r0, r1, u), al = Math.sin(u * PI) * k; [0, PI].forEach(function (g) { c.globalAlpha = al; c.beginPath(); for (var j = 0; j <= 16; j++) { var a = g - 0.62 + j / 16 * 1.24, rr = r + Math.sin(j * 1.9 + t * 22) * 5; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.strokeStyle = "#fff"; c.lineWidth = 20; c.stroke(); c.strokeStyle = ROSA; c.lineWidth = 10; c.stroke(); }); } c.globalAlpha = 1; }

  /* letras ya pintadas: se guardan y sólo se mueven */
  var LETRAS = {}, cuantas = 0;
  function letra(l, tam, px, q, an) { var k = [l, Math.round(tam), px, q[0], q[1]].join("|"), n = LETRAS[k]; if (n) return n; if (cuantas++ > 260) { LETRAS = {}; cuantas = 0; } var w = an + tam, h = tam * 2; n = LETRAS[k] = T.lienzo(Math.ceil(w * px), Math.ceil(h * px)); var c = n.getContext("2d"); c.scale(px, px); T.tipo(c, tam, FN, 400); c.textBaseline = "middle"; c.lineJoin = "round"; if (q[0]) { c.strokeStyle = q[1]; c.lineWidth = tam * q[0]; c.strokeText(l, tam / 2, tam + tam * q[2]); } else { c.fillStyle = q[1]; c.fillText(l, tam / 2, tam); } return n; }

  function planta(c, x, y, t) { [[-34, -70, -0.6], [0, -96, 0], [34, -70, 0.6], [-20, -52, -0.9], [22, -50, 0.9]].forEach(function (q, i) { c.save(); c.translate(x, y - 40); c.rotate(q[2] + Math.sin(t * 1.4 + i) * 0.04); pieza(c, T.E(0, -44, 17, 42), i % 2 ? "#7fd8b4" : "#9be8c4", 6, -5, -4, "rgba(30,130,110,.3)"); c.restore(); }); pieza(c, T.P([x - 42, y - 52, x + 42, y - 52, x + 32, y, x - 32, y]), "#ffc9a8", 7); T.F(c, T.C(x - 11, y - 28, 4), CIR); T.F(c, T.C(x + 11, y - 28, 4), CIR); T.L(c, [x - 5, y - 22, x, y - 17, x + 5, y - 22], CIR, 3.5); }
  function ventana(c, t, x, y, w, h, torm, calma, rayo, ac) {
    var m = T.R(x - w / 2, y - h / 2, w, h, 40); c.save(); c.beginPath(); m(c); c.clip();
    var a = T.mezcla("#aee3ff", "#4a4f8e", torm), b = T.mezcla("#e9fbff", "#8a86c4", torm); a = T.mezcla(a, "#6c62b4", calma); b = T.mezcla(b, "#ffc6dc", calma); c.fillStyle = T.lin(c, 0, y - h / 2, 0, y + h / 2, [a, b]); c.fillRect(x - w, y - h, w * 2, h * 2);
    if (torm < 1) { c.globalAlpha = 1 - torm; pieza(c, T.C(x + w * 0.24, y - h * 0.22, 38), "#ffe27a", 6); c.globalAlpha = 1; }
    if (calma > 0) { c.globalAlpha = calma; T.F(c, T.C(x + w * 0.26, y - h * 0.24, 62), "rgba(255,246,200,.3)"); pieza(c, T.C(x + w * 0.26, y - h * 0.24, 38), "#fff3b8", 6); for (var i = 0; i < 7; i++) T.estrella(c, x - w * 0.42 + T.azar(i) * w * 0.6, y - h * 0.42 + T.azar(i + 9) * h * 0.3, 9 + 3 * Math.sin(t * 3 + i), "#fff"); c.globalAlpha = 1; }
    T.F(c, T.E(x - w * 0.3, y + h * 0.56, w * 0.5, h * 0.24), T.mezcla("#b6ecc9", "#5f78a6", Math.max(torm - calma * 0.4, 0))); T.F(c, T.E(x + w * 0.34, y + h * 0.58, w * 0.5, h * 0.2), T.mezcla("#9fe0bd", "#526a9c", Math.max(torm - calma * 0.4, 0)));
    var nx = x - w * 0.12 + Math.sin(t * 0.7) * 14 - calma * w * 0.2, ny = y - h * 0.1, col = T.mezcla("#ffffff", "#9a94c8", torm * (1 - calma * 0.7)), nf = function (k) { [[-52, 6, 32], [-14, -18, 42], [36, -4, 34], [62, 14, 22]].forEach(function (q) { k.moveTo(nx + q[0] + q[2], ny + q[1]); k.arc(nx + q[0], ny + q[1], q[2], 0, T.TAU); }); k.moveTo(nx + 70, ny + 8); k.roundRect(nx - 70, ny + 8, 150, 30, 15); };
    if (rayo > 0) { c.globalAlpha = rayo; T.F(c, T.R(x - w, y - h, w * 2, h * 2), "rgba(255,255,255,.55)"); var ry = T.P([nx - 6, ny + 30, nx + 34, ny + 30, nx + 14, ny + 70, nx + 40, ny + 70, nx - 14, ny + 140, nx, ny + 88, nx - 26, ny + 88]); T.S(c, ry, CIR, 12); T.F(c, ry, "#ffe27a"); c.globalAlpha = 1; }
    c.beginPath(); nf(c); c.strokeStyle = CIR; c.lineWidth = 13; c.stroke(); T.F(c, nf, col); [-1, 1].forEach(function (l) { T.F(c, T.C(nx + 8 + l * 17, ny + 6, 5), CIR); if (torm > 0.5 && calma < 0.5) T.L(c, [nx + 8 + l * 27, ny - 10, nx + 8 + l * 11, ny - 4], CIR, 5); }); T.L(c, torm > 0.5 && calma < 0.5 ? [nx, ny + 21, nx + 8, ny + 14, nx + 16, ny + 21] : [nx, ny + 15, nx + 8, ny + 22, nx + 16, ny + 15], CIR, 5);
    var ll = torm * (1 - calma * 0.85); if (ll > 0.02) for (i = 0; i < 34; i++) { var u = (t * 1.7 + T.azar(i)) % 1, lx = x - w * 0.55 + T.azar(i + 50) * w * 1.15 - u * 40, ly = y - h * 0.5 + u * h * 1.05; c.globalAlpha = ll * 0.85; T.L(c, [lx, ly, lx - 9, ly + 26], "#d5ecff", 5); } c.globalAlpha = 1;
    T.L(c, [x - w * 0.42, y + h * 0.1, x - w * 0.2, y - h * 0.42], "rgba(255,255,255,.35)", 22); c.restore();
    T.S(c, m, CIR, 32); T.S(c, m, "#ffffff", 18); T.L(c, [x, y - h / 2, x, y + h / 2], CIR, 22); T.L(c, [x, y - h / 2, x, y + h / 2], "#fff", 10); pieza(c, T.R(x - w / 2 - 34, y + h / 2 - 2, w + 68, 28, 14), "#fff", 7, 0, -9);
    /* cortinas */
    T.L(c, [x - w / 2 - 74, y - h / 2 - 34, x + w / 2 + 74, y - h / 2 - 34], CIR, 18); T.L(c, [x - w / 2 - 74, y - h / 2 - 34, x + w / 2 + 74, y - h / 2 - 34], "#ffd977", 7);
    [-1, 1].forEach(function (l) { c.save(); c.translate(x + l * (w / 2 + 50), y - h / 2 - 34); c.scale(l, 1); var s = Math.sin(t * 1.2 + l) * 5, f = function (k) { k.moveTo(12, 0); k.lineTo(-w * 0.32, 0); k.bezierCurveTo(-w * 0.26, h * 0.4, -30, h * 0.56, -16, h * 0.64); k.bezierCurveTo(-44 + s, h * 0.86, -40 + s, h * 1.02, -48 + s, h * 1.14); k.lineTo(20, h * 1.14); k.closePath(); }; pieza(c, f, T.mezcla(ac, "#ffffff", 0.45), 8, -8, -4, "rgba(200,60,130,.2)"); T.L(c, [-w * 0.1, 8, -w * 0.08, h * 0.34, -8, h * 0.58], "rgba(200,70,130,.35)", 5); T.L(c, [-14, h * 0.7, -18 + s, h * 0.9, -20 + s, h * 1.08], "rgba(200,70,130,.35)", 5); pieza(c, T.R(-32, h * 0.6, 46, 20, 10), "#ffd977", 6, 0, -5); c.restore(); });
  }

  MybMotor.registrar("kawaii", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), ac = T.aHex(e.ac("#ff8fb8")), i;
      c.lineCap = "round"; c.lineJoin = "round";
      var PISO = V ? 1010 : Q ? 570 : 596, torm = e.i === 3 ? T.suave(d3 / 0.5) : 0, calma = e.i === 3 ? T.suave((d3 - 2.5) / 1) : 0, rayo = e.i === 3 ? Math.max(0, 1 - Math.abs(d3 - 0.75) / 0.14, 1 - Math.abs(d3 - 1.75) / 0.16) : 0;
      /* ── cuarto ── */
      e.capa("cuarto", function (k) {
        k.fillStyle = T.lin(k, 0, 0, 0, PISO, ["#ffd6e6", "#ffe1ec", "#fff0f5"]); k.fillRect(0, 0, W, PISO);
        for (var y = 0, f = 0; y < PISO; y += 62, f++) for (var x = f % 2 ? 0 : 44; x < W + 40; x += 88) { if ((x * 7 + f * 3) % 5 < 1) T.F(k, corazon(x, y + 20, 10), "rgba(255,150,190,.34)"); else T.F(k, T.C(x, y + 20, 8), "rgba(255,255,255,.75)"); }
        k.fillStyle = T.lin(k, 0, PISO, 0, H, ["#bdeedd", MENTA, "#8edcc6"]); k.fillRect(0, PISO, W, H - PISO);
        for (x = -14; x < 15; x++) T.L(k, [W / 2 + x * W * 0.09, PISO, W / 2 + x * W * 0.2, H], "rgba(255,255,255,.35)", 6); for (y = 0; y < 6; y++) { var yy = PISO + (H - PISO) * Math.pow(y / 6, 1.5); T.L(k, [0, yy, W, yy], "rgba(255,255,255,.35)", 6); }
        T.F(k, T.R(-10, PISO - 26, W + 20, 34), "#fff"); T.L(k, [-10, PISO - 27, W + 10, PISO - 27], CIR, 7); T.L(k, [-10, PISO + 8, W + 10, PISO + 8], CIR, 7);
      });
      var kv = T.suave((d3 - 0.05) / 0.8), VX = V ? 452 : Q ? T.lerp(e.i ? 705 : 690, 620, kv) : T.lerp(1330, 1170, kv), VY = V ? 505 : Q ? 300 : 300, vw = V ? 400 : Q ? 250 : 340, vh = V ? 380 : Q ? 230 : 300;
      if (V && e.i === 0) VY = 805; else if (V) VY = T.lerp(805, 505, T.suave(d1 / 0.8));
      ventana(c, t, VX, VY, vw, vh, torm, calma, rayo, ac);
      if (!V) { var ex = Q ? 140 : 215, ey = Q ? 330 : 372, w2 = Q ? 88 : 150; if (e.i > 0) { var ke = T.rebote((d1 - 0.1) / 0.5); c.save(); c.translate(0, (1 - ke) * -340); pieza(c, T.R(ex - w2, ey, w2 * 2, 20, 10), "#fff", 7, 0, -7); if (Q) planta(c, ex + 4, ey - 2, t); else { planta(c, ex - 74, ey - 2, t); [["#a8e6d4", 84, 26], ["#ffd977", 100, 30], ["#c9b2ee", 74, 24]].reduce(function (x, q) { pieza(c, T.R(x, ey - 2 - q[1], q[2], q[1], 5), q[0], 6); T.L(c, [x + 8, ey - q[1] + 16, x + q[2] - 8, ey - q[1] + 16], "#fff", 5); return x + q[2] + 2; }, ex - 4); } c.restore(); } }
      /* alfombra */
      var gx = V ? 450 : Q ? 450 : e.i === 0 ? 1080 : T.lerp(800, 640, kv), base = V ? 1120 : Q ? 652 : 668, es = V ? 1.5 : Q ? 0.88 : 1.0; if (!V && !Q && e.i === 1) gx = T.lerp(1080, 800, T.suave(d1 / 0.7)); if (V) es = 1.36; if (e.i === 0) { base = V ? 1290 : Q ? 838 : 812; es = V ? 1.32 : Q ? 0.94 : 1.26; }
      if (e.i === 1) { var kb = T.suave(d1 / 0.7); base = T.lerp(V ? 1290 : Q ? 838 : 812, base, kb); es = T.lerp(V ? 1.32 : Q ? 0.94 : 1.26, es, kb); } if (V && e.i === 3) es = 1.24;
      T.F(c, T.E(gx, base + 8, 360 * es, 48 * es), "#fff6d8"); T.S(c, T.E(gx, base + 8, 360 * es, 48 * es), CIR, 7); c.save(); c.setLineDash([2, 24]); T.S(c, T.E(gx, base + 8, 338 * es, 40 * es), ROSA, 8); c.restore(); T.F(c, T.E(gx, base + 6, 230 * es, 24 * es), "rgba(122,74,120,.25)");

      /* la tormenta apaga el cuarto; el ronroneo lo entibia */
      function noche(f) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = f * torm * (1 - calma * 0.75) * (1 - rayo * 0.8); c.fillStyle = "#a9a2dc"; c.fillRect(0, 0, W, H); c.restore(); }
      if (torm > 0) { noche(0.95); if (calma > 0) { c.fillStyle = T.rad(c, gx, base - 130 * es, 0, 640, ["rgba(255,236,190," + 0.8 * calma + ")", "rgba(255,214,190,0)"]); c.fillRect(0, 0, W, H); } }

      /* ── gato: aplasta, salta y cambia de pose ── */
      var dd = e.i === 0 ? e.lt + 9 : e.desde(e.i), sq = e.i > 1 ? 1 - 0.34 * Math.sin(T.clamp(dd / 0.42) * PI) * Math.cos(dd * 9) : e.i === 0 ? T.rebote(e.lt / 0.5 + 0.35) : 1, vib = (e.i === 1 && d1 > 0.7) || e.i === 2 || (e.i === 3 && d3 > 2);
      c.save(); c.translate(gx + (vib ? Math.sin(t * 78) * 1.6 : 0), base); c.scale(es * (2 - sq), es * sq); c.translate(0, -330);
      if (e.i <= 1) { var kx = T.clamp((d1 - 0.7) / 0.4); sentado(c, t, ac, vib, { ojos: e.i === 1 && d1 > 2.7 ? "feliz" : "abiertos", mx: e.i === 0 ? (V ? 0 : -0.7) + 0.3 * Math.sin(t * 1.6) : 0, my: e.i === 0 ? -0.6 : 0.2, giro: Math.sin(t * 1.7) * 0.035 + (e.i === 0 ? 0.05 : 0), boca: e.i === 0 }); ondas(c, 0, 138, t, kx, 120, V ? 270 : 330); }
      else if (e.i === 2) { amasando(c, t, ac); for (i = 0; i < 6; i++) { var u = (t * 0.42 + i / 6) % 1, l = i % 2 ? 1 : -1, hx = l * (250 + T.azar(i) * (V ? 20 : 130)) + Math.sin(u * 6 + i) * 18, hy = 110 - u * (l < 0 ? 190 : 270), r = (15 + T.azar(i + 4) * 14) * T.rebote(u / 0.2); c.globalAlpha = 1 - T.clamp((u - 0.75) / 0.25); var hf = corazon(hx, hy, r); T.S(c, hf, CIR, 11); T.F(c, hf, i % 3 ? ac : "#ffb3cd"); T.F(c, T.E(hx - r * 0.45, hy - r * 0.35, r * 0.2, r * 0.13, -0.6), "#fff"); c.globalAlpha = 1; } }
      else { var mi = 1 - T.suave((d3 - 2) / 0.5); bolita(c, t, ac, mi, vib); ondas(c, -84, 200, t, T.clamp((d3 - 2) / 0.4), 210, V ? 300 : 390); }
      c.restore();
      /* polvito de estrellas al cambiar de pose */
      if (e.i > 1 && dd < 0.7) for (i = 0; i < 12; i++) { var an = i / 12 * T.TAU, rr = (150 + dd * 420) * es; c.globalAlpha = 1 - dd / 0.7; T.estrella(c, gx + Math.cos(an) * rr, base - 150 * es + Math.sin(an) * rr * 0.6, 26 * (1 - dd / 0.9), i % 2 ? "#fff" : "#ffd977"); c.globalAlpha = 1; }
      if (torm > 0) noche(0.4);
      /* el sonido, dibujado */
      if (vib) {
        var ps = e.i === 1 ? (V ? [[122, 560, -1], [778, 610, 1]] : Q ? [[270, 232, -1]] : [[500, 235, -1], [1030, 225, 1]]) : e.i === 2 ? (V ? [[106, 455, -1]] : Q ? [[262, 232, -1]] : [[480, 200, -1]]) : V ? [[104, 640, -1]] : Q ? [[330, 330, -1]] : [[700, 262, 1]];
        ps.forEach(function (q, j) { var kk = T.rebote((dd - (e.i === 3 ? 2.2 : 1) - j * 0.25) / 0.4); if (kk <= 0) return; c.save(); c.translate(q[0], q[1] + Math.sin(t * 3 + j) * 7); c.rotate(q[2] * 0.16 + Math.sin(t * 30) * 0.02); c.scale(kk, kk); T.tipo(c, V ? 46 : Q ? 38 : 56, FN, 400); c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = CIR; c.lineWidth = 16; c.strokeText("prrr", 0, 0); c.fillStyle = "#ffd977"; c.fillText("prrr", 0, 0); c.restore(); });
      }

      /* ── textos: letras gorditas que rebotan sobre una curva ── */
      function gordas(txt, o, desde, curva) {
        [[0.34, CIR, 0.05], [0.2, ac, 0], [0, "#fff", 0]].forEach(function (q) { T.frase(c, txt, Object.assign({ fuente: FN, peso: 400, letra: function (k, l, x, y, n, tam, an) { var kk = T.rebote((desde - n * 0.026) / 0.36); if (desde - n * 0.026 <= 0) return; var xx = x + an / 2, u = (xx - o.x) / (o.w / 2), dy = u * u * curva; k.save(); k.translate(xx, y + dy + Math.sin(t * 3.4 - n * 0.55) * tam * 0.035); k.rotate(Math.atan(2 * u * curva / (o.w / 2)) + Math.sin(t * 2.4 + n) * 0.02); k.scale(kk, kk); k.drawImage(letra(l, tam, e.px, q, an), -an / 2 - tam / 2, -tam, an + tam, tam * 2); k.restore(); } }, o)); });
      }
      if (e.i === 0) gordas(e.titulo, V ? { x: 450, y: 338, w: 780, h: 380, max: 104, inter: 1.24 } : Q ? { x: 450, y: 170, w: 800, h: 230, max: 80, inter: 1.24 } : { x: 420, y: 380, w: 700, h: 480, max: 104, inter: 1.26 }, e.lt, 0);
      else {
        gordas(e.txt, V ? { x: 450, y: 1284, w: 800, h: 180, max: 72, inter: 1.26 } : Q ? { x: 450, y: 786, w: 820, h: 140, max: 54, inter: 1.26 } : { x: 800, y: 796, w: 1440, h: 90, max: 68 }, e.lt - 0.1, V ? 26 : Q ? 18 : 40);
        /* el título, en un moño de cinta arriba */
        var fr = { x: V ? 450 : Q ? 450 : 800, y: V ? 190 : 56, w: V ? 640 : Q ? 620 : 800, h: 50, max: V ? 38 : Q ? 32 : 36, fuente: FN, peso: 400 }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, fr)), kt = T.rebote((d1 - 0.2) / 0.5), hh = b.h / 2 + 12; if (kt > 0) { c.save(); c.translate(fr.x, fr.y); c.scale(kt, 1); c.translate(-fr.x, -fr.y); [-1, 1].forEach(function (l) { var x = fr.x + l * (b.w / 2 + 18); pieza(c, T.P([x, fr.y - hh + 10, x + l * 58, fr.y - hh + 10, x + l * 38, fr.y + 10, x + l * 58, fr.y + hh + 10, x, fr.y + hh + 10]), T.mezcla(ac, "#a04080", 0.25), 7); }); pieza(c, T.R(b.x - 30, fr.y - hh, b.w + 60, hh * 2, 16), "#fff", 7, 0, -6, "rgba(255,143,184,.35)"); T.frase(c, e.titulo, Object.assign({ color: CIR }, fr)); c.restore(); }
      }
    }
  });
})();
