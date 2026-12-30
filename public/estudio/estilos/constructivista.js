/* Afiche constructivista · ¿Por qué se oye más con megáfono? */
(function () {
  var T = MybMotor.T, FN = "Oswald", N = "#141210", PAPEL = "#ece0c8", PI = Math.PI;

  function papel(e) {
    e.capa("papel", function (k) {
      k.fillStyle = PAPEL; k.fillRect(0, 0, e.W, e.H);
      for (var i = 0; i < 30; i++) { var x = T.azar(i + 2) * e.W, y = T.azar(i + 50) * e.H, r = 90 + T.azar(i + 9) * 300; k.fillStyle = T.rad(k, x, y, 0, r, [i % 2 ? "rgba(255,250,232,.28)" : "rgba(126,96,56,.10)", "rgba(190,160,110,0)"]); k.fillRect(0, 0, e.W, e.H); }
      for (i = 0; i < 2600; i++) { x = T.azar(i * 2) * e.W; y = T.azar(i * 2 + 1) * e.H; k.fillStyle = i % 4 ? "rgba(90,66,36,.16)" : "rgba(60,40,20,.3)"; k.fillRect(x, y, 1.4 + T.azar(i) * 2, 1.4); }
      var R = Math.hypot(e.W, e.H) / 2; k.fillStyle = T.rad(k, e.W / 2, e.H / 2, R * 0.5, R * 1.08, ["rgba(90,60,20,0)", "rgba(90,60,20,.30)"]); k.fillRect(0, 0, e.W, e.H);
    });
  }
  /* tinta corrida a rodillo: vetas y picaduras */
  function rodillo() {
    return T.hacer("cons-rodillo", 512, 512, function (k, w, h) {
      var d = k.createImageData(w, h), i = 0, m = 65, red = [], q; for (q = 0; q < m * m; q++) red.push(T.ruido((q % m) * 0.09, (q / m | 0) * 0.35));
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++, i += 4) { var z = red[(y >> 3) * m + (x >> 3)], z2 = red[(y >> 3) * m + (x >> 3) + 1]; z += (z2 - z) * (x % 8) / 8; var g = T.azar(i * 0.531); d.data[i + 3] = (g > 0.985 - z * 0.13 ? 210 : 0) + (z > 0.6 ? (z - 0.6) * 170 * g : 0) + g * 16; }
      k.putImageData(d, 0, 0);
    });
  }
  /* foto en medio tono: fn pinta en grises y sale en puntos de tinta */
  function foto(clave, w, h, celda, fn) {
    return T.hacer("cons-" + clave, w, h, function (k) {
      var g = T.lienzo(w, h), x = g.getContext("2d"); x.lineCap = "round"; x.lineJoin = "round"; fn(x);
      var d = x.getImageData(0, 0, w, h).data, a = PI / 4, co = Math.cos(a), si = Math.sin(a), n = Math.ceil(Math.hypot(w, h) / celda);
      k.drawImage(g, 0, 0); k.globalCompositeOperation = "source-in"; k.fillStyle = "#e2d5ba"; k.fillRect(0, 0, w, h); k.globalCompositeOperation = "source-atop"; k.fillStyle = N; k.beginPath();
      for (var i = -n; i <= n; i++) for (var j = -n; j <= n; j++) { var px = w / 2 + (i * co - j * si) * celda, py = h / 2 + (i * si + j * co) * celda, qx = Math.round(px), qy = Math.round(py); if (qx < 0 || qy < 0 || qx >= w || qy >= h) continue; var p = (qy * w + qx) * 4; if (d[p + 3] < 20) continue; var os = 1 - (d[p] * 0.4 + d[p + 1] * 0.4 + d[p + 2] * 0.2) / 255, r = celda * 0.74 * Math.sqrt(Math.max(0, os * 1.12 - 0.06)); if (r > 0.4) { k.moveTo(px + r, py); k.arc(px, py, r, 0, T.TAU); } }
      k.fill(); k.globalCompositeOperation = "source-over";
    });
  }
  var gris = function (v) { return "rgb(" + v + "," + v + "," + v + ")"; };
  /* perfil que grita: la boca queda en (690, 640) de un lienzo de 860 × 1100 */
  function cabeza() {
    return foto("cabeza", 860, 1100, 9.5, function (k) {
      var piel = function (q) { q.moveTo(150, 1100); q.bezierCurveTo(190, 960, 190, 860, 168, 760); q.bezierCurveTo(90, 640, 70, 470, 140, 330); q.lineTo(640, 300); q.bezierCurveTo(652, 330, 668, 350, 662, 392); q.bezierCurveTo(690, 440, 736, 492, 752, 520); q.bezierCurveTo(764, 548, 742, 562, 700, 566); q.bezierCurveTo(690, 580, 712, 588, 726, 606); q.bezierCurveTo(736, 626, 712, 640, 690, 642); q.lineTo(560, 690); q.lineTo(652, 824); q.bezierCurveTo(684, 822, 704, 842, 688, 864); q.bezierCurveTo(668, 878, 664, 890, 676, 916); q.bezierCurveTo(684, 962, 640, 990, 588, 984); q.bezierCurveTo(520, 976, 470, 940, 440, 900); q.bezierCurveTo(420, 960, 430, 1040, 470, 1100); q.closePath(); };
      T.F(k, piel, T.lin(k, 120, 0, 760, 0, [gris(92), gris(150), gris(214), gris(236)]));
      k.save(); k.beginPath(); piel(k); k.clip();
      /* volumen: pómulo, sien, mandíbula y cuello */
      [[520, 560, 190, 250, 0.75], [610, 440, 90, 245, 0.6], [640, 925, 90, 250, 0.7], [735, 520, 50, 255, 0.9]].forEach(function (z) { k.fillStyle = T.rad(k, z[0], z[1], 0, z[2], ["rgba(255,255,255," + z[4] + ")", "rgba(255,255,255,0)"]); k.fillRect(0, 0, 860, 1100); });
      [[420, 720, 150, 0.62], [300, 980, 240, 0.8], [600, 420, 74, 0.6], [470, 960, 110, 0.7], [560, 760, 70, 0.55], [690, 580, 34, 0.5]].forEach(function (z) { k.fillStyle = T.rad(k, z[0], z[1], 0, z[2], ["rgba(10,10,10," + z[3] + ")", "rgba(10,10,10,0)"]); k.fillRect(0, 0, 860, 1100); });
      /* pliegues del grito */
      T.L(k, [690, 566, 620, 590, 556, 690], gris(60), 9); T.L(k, [640, 590, 560, 650, 520, 760, 560, 860], gris(74), 12); T.L(k, [560, 880, 610, 900, 660, 882], gris(90), 9);
      T.L(k, [470, 905, 430, 980, 455, 1100], gris(30), 14); T.L(k, [300, 800, 360, 960, 400, 1100], gris(48), 16);
      k.restore();
      /* interior de la boca y dientes */
      T.F(k, T.P([690, 642, 556, 690, 652, 824, 640, 750]), gris(8)); T.F(k, function (q) { q.moveTo(694, 640); q.lineTo(676, 676); q.lineTo(604, 690); q.lineTo(596, 676); q.closePath(); }, gris(255)); T.F(k, function (q) { q.moveTo(660, 818); q.lineTo(652, 786); q.lineTo(614, 762); q.lineTo(610, 776); q.closePath(); }, gris(240)); T.F(k, function (q) { q.moveTo(600, 742); q.bezierCurveTo(630, 716, 652, 760, 640, 790); q.closePath(); }, gris(120));
      /* labios */
      T.L(k, [728, 610, 716, 640, 688, 644, 610, 668], gris(56), 11); T.L(k, [614, 780, 640, 826, 660, 826, 690, 846], gris(60), 12);
      /* ojo apretado, ceja y patas de gallo */
      T.L(k, [560, 442, 600, 418, 654, 424], gris(12), 13); T.L(k, [562, 446, 600, 462, 640, 448], gris(20), 8); T.L(k, [520, 392, 590, 352, 664, 388], gris(6), 26); [0, 1, 2].forEach(function (i) { T.L(k, [548, 446 + i * 6, 520, 440 + i * 20, 496, 440 + i * 30], gris(70), 5); });
      T.F(k, T.E(712, 548, 15, 8, 0.2), gris(20));
      /* oreja y patilla */
      T.F(k, function (q) { q.moveTo(330, 470); q.bezierCurveTo(250, 420, 220, 520, 262, 600); q.bezierCurveTo(286, 650, 330, 640, 332, 590); q.closePath(); }, T.rad(k, 300, 520, 10, 110, [gris(226), gris(110)])); T.L(k, [312, 480, 256, 470, 262, 560, 300, 596], gris(40), 10);
      T.F(k, function (q) { q.moveTo(120, 360); q.lineTo(400, 340); q.lineTo(392, 560); q.lineTo(360, 480); q.lineTo(318, 440); q.bezierCurveTo(240, 420, 220, 560, 250, 640); q.lineTo(180, 760); q.bezierCurveTo(90, 640, 70, 480, 120, 360); }, gris(22));
      for (var i = 0; i < 26; i++) T.L(k, [130 + i * 9, 400 + T.azar(i) * 40, 120 + i * 6, 500, 150 + i * 4, 620 + T.azar(i + 5) * 60], gris(i % 3 ? 60 : 96), 3);
      /* gorra de trabajo */
      T.F(k, function (q) { q.moveTo(92, 372); q.bezierCurveTo(30, 200, 170, 70, 400, 74); q.bezierCurveTo(560, 76, 660, 150, 672, 262); q.lineTo(668, 330); q.lineTo(430, 330); q.bezierCurveTo(300, 330, 180, 350, 92, 372); }, T.lin(k, 100, 80, 620, 330, [gris(30), gris(92), gris(150), gris(60)]));
      T.F(k, function (q) { q.moveTo(420, 326); q.bezierCurveTo(560, 290, 700, 290, 812, 352); q.bezierCurveTo(800, 376, 780, 380, 760, 374); q.bezierCurveTo(660, 340, 540, 340, 430, 356); q.closePath(); }, T.lin(k, 420, 0, 812, 0, [gris(16), gris(90)])); T.L(k, [380, 90, 300, 190, 330, 326], gris(20), 7); T.L(k, [380, 90, 520, 160, 560, 296], gris(28), 7); T.F(k, T.E(382, 82, 26, 13), gris(20));
    });
  }
  /* megáfono: eje horizontal, boquilla en (40, 230) y campana en (690, 230) */
  function megafono() {
    return foto("megafono", 800, 500, 8.5, function (k) {
      var cono = T.P([70, 196, 660, 34, 660, 426, 70, 264]);
      T.F(k, T.R(290, 280, 56, 200, 16), T.lin(k, 290, 0, 346, 0, [gris(24), gris(170), gris(30)]));
      T.F(k, cono, T.lin(k, 0, 30, 0, 430, [gris(70), gris(238), gris(255), gris(150), gris(40), gris(16), gris(70)]));
      [[190, 26], [470, 18]].forEach(function (z) { var a = 34 + (z[0] - 70) / 590 * 162; T.F(k, T.P([z[0], 230 - a - 7, z[0] + z[1], 230 - a - 14, z[0] + z[1], 230 + a + 14, z[0], 230 + a + 7]), T.lin(k, 0, 230 - a, 0, 230 + a, [gris(10), gris(120), gris(90), gris(8)])); });
      T.F(k, T.R(28, 186, 50, 88, 10), T.lin(k, 0, 186, 0, 274, [gris(30), gris(190), gris(20)])); T.F(k, T.R(6, 172, 30, 116, 12), T.lin(k, 0, 172, 0, 288, [gris(10), gris(130), gris(8)]));
      T.F(k, T.E(662, 230, 70, 210), T.lin(k, 0, 20, 0, 440, [gris(120), gris(255), gris(210), gris(70)])); T.F(k, T.E(668, 230, 52, 184), T.lin(k, 0, 46, 0, 414, [gris(6), gris(40), gris(130), gris(190)])); T.F(k, T.E(646, 230, 20, 52), gris(4));
    });
  }
  /* multitud que levanta los brazos, mirando hacia la izquierda */
  function multitud() {
    return foto("multitud", 1000, 760, 8.5, function (k) {
      for (var f = 0; f < 4; f++) for (var i = 0; i < 6 + f; i++) {
        var s = 0.72 + f * 0.2, x = (i + 0.5 + (f % 2) * 0.35) * (1000 / (6 + f)) + (T.azar(f * 9 + i) - 0.5) * 34, y = 250 + f * 128 + T.azar(i * 3 + f) * 34, luz = 250 - f * 6, tono = 26 + T.azar(i + f * 7) * 70;
        k.save(); k.translate(x, y); k.scale(s, s);
        if (T.azar(i * 5 + f) > 0.42) { var bx = T.azar(i + f) > 0.5 ? 74 : -70; T.L(k, [bx * 0.9, 150, bx * 1.25, 30, bx * 0.8, -110], gris(Math.round(tono + 34)), 40); T.F(k, T.R(bx * 0.8 - 25, -158, 50, 56, 18), T.lin(k, bx * 0.8 - 25, 0, bx * 0.8 + 25, 0, [gris(250), gris(120)])); for (var q = 0; q < 3; q++) T.L(k, [bx * 0.8 - 12 + q * 12, -154, bx * 0.8 - 12 + q * 12, -132], gris(70), 4); }
        T.F(k, function (z) { z.moveTo(-118, 420); z.lineTo(-108, 130); z.bezierCurveTo(-90, 84, -40, 80, 0, 80); z.bezierCurveTo(50, 80, 96, 90, 112, 136); z.lineTo(122, 420); }, T.lin(k, -118, 0, 122, 0, [gris(Math.round(tono + 96)), gris(Math.round(tono + 16)), gris(12)])); T.F(k, T.P([-30, 82, 26, 82, 0, 140]), gris(230));
        T.F(k, T.R(-24, 30, 48, 66, 10), gris(110)); T.F(k, T.E(-4, 0, 48, 62), T.lin(k, -52, 0, 46, 0, [gris(luz), gris(212), gris(84)])); T.L(k, [-34, -10, -30, -16, -18, -10], gris(20), 6); T.L(k, [-2, -10, 6, -16, 18, -8], gris(24), 6); T.L(k, [-22, -4, -36, 14, -20, 18], gris(90), 4); T.F(k, T.E(-14, 33, 14, 10), gris(14));
        if (i % 3 === 0) { T.F(k, function (z) { z.moveTo(-58, -26); z.bezierCurveTo(-54, -92, 54, -92, 54, -24); z.closePath(); }, gris(34)); T.F(k, T.P([-86, -20, -20, -38, -16, -24]), gris(16)); } else if (i % 3 === 1) T.F(k, function (z) { z.moveTo(-50, -18); z.bezierCurveTo(-52, -86, 60, -88, 48, 30); z.bezierCurveTo(40, -20, 0, -30, -50, -18); }, gris(20)); else { T.F(k, function (z) { z.moveTo(-54, -22); z.bezierCurveTo(-40, -90, 66, -86, 56, 70); z.lineTo(34, 60); z.bezierCurveTo(44, 0, 20, -34, -54, -22); }, gris(150)); T.L(k, [-50, -26, 0, -50, 48, -10], gris(60), 5); }
        k.restore();
      }
    });
  }

  MybMotor.registrar("constructivista", {
    fuentes: [FN],
    dibujar: function (c, e) {
      papel(e);
      var V = e.vertical, Q = e.cuadrado, rojo = e.ac("#d1281f"), t = e.t, A = (V ? -38 : Q ? -18 : -15) * PI / 180, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);
      var n = T.tela("cons-tinta", e.W * e.px, e.H * e.px), k = n.getContext("2d"); k.scale(e.px, e.px); k.lineJoin = "miter"; k.lineCap = "butt";
      /* cámara: [boca x, boca y, escala] en cada paso */
      var cam = V ? [[250, 1010, 0.95], [440, 770, 0.85], [290, 935, 0.78], [150, 985, 0.4]] : Q ? [[250, 560, 0.7], [400, 502, 0.62], [250, 512, 0.6], [130, 616, 0.31]] : [[430, 560, 1.02], [600, 522, 0.7], [400, 538, 0.62], [205, 614, 0.4]];
      var a = cam[Math.max(0, e.i - 1)], b = cam[e.i], kc = e.i === 1 ? 1 : T.suave((e.lt - 0.05) / (e.i === 3 ? 1.1 : 0.7)); if (e.i === 0) kc = 1;
      var mx = T.lerp(a[0], b[0], kc), my = T.lerp(a[1], b[1], kc), s = T.lerp(a[2], b[2], kc), puesto = e.i === 2 ? T.clamp((d2 - 0.35) / 0.28) : e.i === 3 ? 1 : 0, golpe = e.i === 2 && d2 > 0.63 ? Math.max(0, 1 - (d2 - 0.63) / 0.25) : 0;
      mx += Math.sin(t * 80) * golpe * 7; my += Math.cos(t * 71) * golpe * 7;

      /* gran disco y cuñas de fondo */
      k.save();
      if (e.i === 0) { var kd = T.rebote(e.kl(0, 0.5, 0.05)); T.F(k, T.C(V ? 560 : Q ? 600 : 1130, V ? 560 : Q ? 300 : 330, (V ? 330 : Q ? 270 : 330) * kd), rojo); }
      else if (e.i === 1) { var kd1 = 1 - T.suave(d1 / 0.4); if (kd1 > 0) T.F(k, T.C(V ? 560 : Q ? 600 : 1130, V ? 560 : Q ? 300 : 330, (V ? 330 : Q ? 270 : 330) * kd1), rojo); }
      k.restore();

      k.save(); k.translate(mx, my); k.scale(s, s);
      var DIST = V ? 1720 : Q ? 1660 : 2350, largo = 600;
      /* la voz suelta: anillos que se parten y se afinan al abrirse */
      var suelta = e.i === 1 ? 1 : e.i === 2 ? 1 - T.clamp((d2 - 0.5) / 0.2) : 0;
      if (suelta > 0) { k.save(); k.beginPath(); k.rect(-3000, ((V ? 250 : 112) - my) / s, 6000, ((V ? 1150 : Q ? 715 : 745) - (V ? 250 : 112)) / s); k.clip(); }
      for (var i = 0; i < (suelta > 0 ? 7 : 0); i++) {
        var u = ((d1 - 0.15) * 0.42 - i / 7), ciclo = Math.floor(u); if (u < 0) continue; u -= ciclo; var r = 70 + u * 900, gr = 44 * Math.pow(1 - u, 1.5) * suelta; if (gr < 1.5) continue;
        for (var j = 0; j < 14; j++) { var a0 = j / 14 * T.TAU + i * 0.24, an = T.TAU / 14 * (0.78 - u * 0.42); k.beginPath(); k.arc(0, 0, r, a0, a0 + an); k.strokeStyle = (i + ciclo) % 2 ? N : rojo; k.lineWidth = gr; k.stroke(); }
      }
      if (suelta > 0) k.restore();
      /* hasta dónde llegaba sin megáfono */
      if (e.i === 3) { var kq = T.clamp((d3 - 1.0) / 0.4); k.setLineDash([26, 22]); k.beginPath(); k.arc(0, 0, 640, A - 0.95, A - 0.95 + 1.9 * kq); k.strokeStyle = N; k.lineWidth = 11; k.stroke(); k.setLineDash([]); }

      /* haz rojo que sale de la campana */
      var haz = e.i === 2 ? T.sal((d2 - 0.62) / 0.6) * 1500 : e.i === 3 ? T.lerp(1500, DIST, T.suave((d3 - 0.1) / 1.0)) : 0;
      if (haz > 0) {
        k.save(); k.rotate(A); var h0 = 172, h1 = h0 + haz * 0.075, x0 = largo, x1 = largo + haz; k.beginPath(); k.moveTo(x0 - 30, -h0); k.lineTo(x1, -h1); k.lineTo(x1 + 60, 0); k.lineTo(x1, h1); k.lineTo(x0 - 30, h0); k.closePath(); k.fillStyle = rojo; k.fill(); k.clip();
        for (i = 0; i < 16; i++) { var q = ((t * 0.9 + i / 16 * 3) % 3) / 3 * (DIST + 260), hh = h0 + q * 0.075; k.beginPath(); k.arc(largo + q - hh * 1.5, 0, hh * 1.8, -0.62, 0.62); k.strokeStyle = i % 4 === 0 ? N : PAPEL; k.lineWidth = i % 4 === 0 ? 46 : 15; k.stroke(); }
        k.restore();
      }
      /* multitud al final del haz */
      if (e.i === 3) {
        var km = T.suave((d3 - 0.35) / 0.8), sal = Math.abs(Math.sin(t * 5.2)) * 16 * T.clamp((d3 - 1.3) / 0.3), cx = Math.cos(A) * (DIST + (V ? 250 : Q ? 260 : 300)), cy = Math.sin(A) * (DIST + 200), cs = V ? 1.32 : Q ? 1.5 : 1.46;
        k.save(); k.translate(cx + (1 - km) * 900, (V ? cy + 90 : ((Q ? 706 : 700) - my) / s - 330 * cs) - sal); k.scale(cs, cs); k.drawImage(multitud(), -500, -430); if (V) T.F(k, T.P([-560, 322, 620, 302, 620, 372, -560, 392]), N); k.restore();
      }
      /* cabeza: tiembla con el grito */
      if (e.i > 0) {
        var ke = e.i === 1 ? T.sal(d1 / 0.5) : 1, gr2 = Math.sin(t * 34) * 0.006 * (e.i === 1 ? T.clamp((d1 - 0.2) / 0.3) : 1);
        k.save(); k.rotate(A * (V ? 0.45 : 0.6) + gr2); k.translate(-(1 - ke) * 900, 0); k.scale(0.94, 0.94); k.drawImage(cabeza(), -676, -716); k.restore();
      }
      if (e.i === 0) { /* en la tapa, el megáfono solo, enorme */
        var kt = T.sal(e.kl(0, 0.55, 0.15)); k.save(); k.rotate(A); k.translate((1 - kt) * -900 + Math.sin(t * 30) * 2, 0); k.scale(1.12, 1.12); k.drawImage(megafono(), -40, -230);
        for (i = 0; i < 3; i++) { var kv = T.sal(e.kl(0, 0.3, 0.6 + i * 0.09)); T.F(k, T.P([775, (i - 1) * 60 - 16, 775 + 900 * kv, (i - 1) * 330 - 60 * kv, 775 + 900 * kv, (i - 1) * 330 + 60 * kv, 775, (i - 1) * 60 + 16]), i === 1 ? rojo : N); } k.restore();
      } else if (e.i === 1 && d1 < 0.35) { k.save(); k.rotate(A); k.translate(-T.suave(d1 / 0.35) * 1500, 0); k.scale(1.12, 1.12); k.drawImage(megafono(), -40, -230); k.restore(); }
      if (puesto > 0) { k.save(); k.rotate(A); k.translate(T.lerp(1300, 34, puesto * puesto) + Math.sin(t * 40) * 2, 0); k.scale(0.95, 0.95); k.drawImage(megafono(), -10, -230); k.restore(); }
      k.restore();
      if (e.i === 3) { /* rótulos de alcance */
        var ro = function (txt, x, y, al, kk) { if (kk <= 0) return; k.save(); k.translate(x, y); k.rotate(-0.07); T.tipo(k, V ? 36 : Q ? 30 : 36, FN, 700); var w = k.measureText(txt).width; T.F(k, T.P([-14, -28, (w + 18) * kk, -28, (w + 10) * kk, 28, -20, 28]), al); k.globalAlpha = T.clamp(kk * 3 - 2); T.texto(k, txt, 0, 0, V ? 36 : Q ? 30 : 36, FN, PAPEL, 700, "left"); k.restore(); };
        ro("SIN MEGÁFONO", V ? 120 : Q ? 205 : 300, V ? 690 : Q ? 408 : 350, N, T.sal((d3 - 1.35) / 0.4)); ro("CON MEGÁFONO", V ? 120 : Q ? 420 : 760, V ? 430 : Q ? 250 : 215, rojo, T.sal((d3 - 1.8) / 0.4));
      }

      /* ── textos en barras inclinadas ── */
      function barras(txt, o, giro, kk, modo) {
        txt = txt.toUpperCase(); var z = T.frase(k, txt, Object.assign({ sinDibujar: true }, o)), paso = z.h / z.lineas.length; k.save(); k.translate(o.x - o.w / 2, o.y); k.rotate(giro); T.tipo(k, z.tam, FN, 700);
        z.lineas.forEach(function (l, i) { var w = k.measureText(l).width, y = -z.h / 2 + paso * i, q = T.sal(kk * (1 + z.lineas.length * 0.35) - i * 0.35), x = modo === "tapa" ? i * z.tam * 0.35 : 0, fondo = modo === "tapa" ? (i % 2 ? rojo : N) : N; k.save(); k.translate((1 - q) * -700, 0); k.globalAlpha = q > 0 ? 1 : 0; T.F(k, T.P([x - z.tam * 0.28, y + paso * 0.02, x + w + z.tam * 0.34, y + paso * 0.02, x + w + z.tam * 0.22, y + paso * 0.96, x - z.tam * 0.4, y + paso * 0.96]), fondo); T.texto(k, l, x, y + paso * 0.5, z.tam, FN, PAPEL, 700, "left"); k.restore(); }); k.restore();
      }
      if (e.i === 0) barras(e.titulo, V ? { x: 480, y: 1210, w: 760, h: 380, max: 128, fuente: FN, peso: 700, inter: 1.24 } : Q ? { x: 480, y: 700, w: 780, h: 290, max: 100, fuente: FN, peso: 700, inter: 1.24 } : { x: 1020, y: 700, w: 880, h: 330, max: 118, fuente: FN, peso: 700, inter: 1.26 }, V ? -0.13 : -0.1, T.clamp(e.lt / 0.8), "tapa");
      else {
        var ot = V ? { x: 450, y: 190, w: 780, h: 100, max: 46 } : Q ? { x: 450, y: 62, w: 820, h: 56, max: 38 } : { x: 760, y: 74, w: 1400, h: 60, max: 44 }; ot.fuente = FN; ot.peso = 700; ot.inter = 1.2; ot.alinear = "left"; ot.color = rojo; T.frase(k, e.titulo.toUpperCase(), ot);
        /* franja negra de lado a lado, en diagonal */
        var kf = T.sal(e.kl(e.i, 0.45, 0.02)), cy2 = V ? 1262 : Q ? 790 : 785, alto = V ? 270 : Q ? 170 : 150, g = -0.055; k.save(); k.translate(e.W / 2, cy2); k.rotate(g); var W2 = e.W * 0.62; T.F(k, T.P([-W2, -alto / 2, -W2 + W2 * 2 * kf, -alto / 2 - 10, -W2 + W2 * 2 * kf - 40, alto / 2, -W2, alto / 2 + 8]), N); T.F(k, T.R(-W2, alto / 2 + 18, W2 * 2 * e.kl(e.i, e.dur), 14), rojo);
        k.beginPath(); k.rect(-W2, -alto / 2, W2 * 2 * kf, alto); k.clip(); T.frase(k, e.txt.toUpperCase(), { x: 0, y: 0, w: V ? 780 : Q ? 800 : 1400, h: alto * 0.92, max: V ? 104 : Q ? 74 : 98, fuente: FN, peso: 700, inter: 1.14, color: PAPEL }); k.restore();
      }
      k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "destination-out"; k.fillStyle = k.createPattern(rodillo(), "repeat"); k.fillRect(0, 0, n.width, n.height); k.restore();
      c.save(); c.globalCompositeOperation = "multiply"; c.drawImage(n, 0, 0, e.W, e.H); c.restore();
    }
  });
})();
