/* Teatro de sombras · ¿Qué es un eclipse de Sol? */
(function () {
  var T = MybMotor.T, FN = "Libre Baskerville", NEGRO = "#140904", LUZ = "#ffe7b0", PI = Math.PI, TAU = PI * 2, A = T.azar;

  /* figura calada: negro(k) pinta la silueta, hueco(k) la agujerea, gel(k) pone papel de color en los agujeros */
  function figura(clave, w, h, negro, hueco, gel) {
    return T.hacer("sombras-" + clave, w * 1.4, h * 1.4, function (k) {
      k.scale(1.4, 1.4); k.translate(w / 2, h / 2); k.lineCap = k.lineJoin = "round"; k.fillStyle = k.strokeStyle = NEGRO; k.save(); negro(k); k.restore(); if (hueco) { k.globalCompositeOperation = "destination-out"; hueco(k); } if (gel) { var n = T.lienzo(k.canvas.width, k.canvas.height), g = n.getContext("2d"); g.setTransform(k.getTransform()); g.lineCap = g.lineJoin = "round"; g.fillStyle = g.strokeStyle = NEGRO; g.save(); negro(g); g.restore(); g.globalCompositeOperation = "source-atop"; gel(g); k.globalCompositeOperation = "destination-over"; k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(n, 0, 0); } k.globalCompositeOperation = "source-over";
    });
  }
  /* la pone contra la tela: borde blando y una segunda sombra corrida, porque la lámpara no es un punto */
  function poner(c, n, w, h, x, y, esc, giro, lejos, a) {
    lejos = lejos === undefined ? 1 : lejos; c.save(); c.globalAlpha = a === undefined ? 1 : a; c.translate(x, y); c.rotate(giro || 0); c.scale(esc, esc);
    c.save(); c.globalAlpha *= 0.26; c.scale(1 + 0.03 * lejos, 1 + 0.03 * lejos); c.drawImage(n, -w / 2 + 7 * lejos, -h / 2 + 9 * lejos, w, h); c.restore();
    c.drawImage(n, -w / 2, -h / 2, w, h); c.restore();
  }
  function varilla(c, x, y, x2, y2) { T.L(c, [x + 5, y, x2 + 9, y2], "rgba(30,12,4,.25)", 7); T.L(c, [x, y, x2, y2], "rgba(24,10,4,.88)", 5.5); }
  function gota(k, x, y, l, a, g) { k.save(); k.translate(x, y); k.rotate(g); k.beginPath(); k.moveTo(0, 0); k.quadraticCurveTo(a, -l * 0.5, 0, -l); k.quadraticCurveTo(-a, -l * 0.5, 0, 0); k.fill(); k.restore(); }

  function sol(ac) {
    return figura("sol" + ac, 400, 400, function (k) { for (var i = 0; i < 16; i++) { k.save(); k.rotate((i / 16) * TAU); k.beginPath(); if (i % 2) { k.moveTo(-20, -108); k.lineTo(0, -190); k.lineTo(20, -108); } else { k.moveTo(-17, -108); k.bezierCurveTo(-34, -140, 20, -150, -2, -182); k.bezierCurveTo(44, -160, 4, -138, 19, -108); } k.fill(); k.restore(); } k.beginPath(); k.arc(0, 0, 122, 0, TAU); k.fill(); },
      function (k) {
        for (var i = 0; i < 24; i++) { var a = (i / 24) * TAU; k.beginPath(); k.arc(Math.cos(a) * 111, Math.sin(a) * 111, 4.6, 0, TAU); k.fill(); }
        for (i = 0; i < 16; i++) gota(k, Math.cos((i / 16) * TAU - PI / 2) * 74, Math.sin((i / 16) * TAU - PI / 2) * 74, 28, 9, (i / 16) * TAU);
        /* cara */
        [-1, 1].forEach(function (l) { k.beginPath(); k.ellipse(l * 25, -12, 15, 9, 0, 0, TAU); k.fill(); k.lineWidth = 5; k.beginPath(); k.arc(l * 25, -20, 21, PI * 1.2, PI * 1.8); k.stroke(); k.beginPath(); k.arc(l * 40, 16, 8, 0, TAU); k.fill(); });
        k.beginPath(); k.moveTo(-28, 28); k.quadraticCurveTo(0, 58, 28, 28); k.quadraticCurveTo(0, 41, -28, 28); k.fill(); k.beginPath(); k.moveTo(-4, -8); k.quadraticCurveTo(-12, 18, 6, 17); k.lineTo(2, 11); k.quadraticCurveTo(-3, 9, 1, -8); k.fill();
        k.globalCompositeOperation = "source-over"; [-1, 1].forEach(function (l) { T.F(k, T.C(l * 25, -12, 5.5), NEGRO); }); k.globalCompositeOperation = "destination-out";
      }, function (k) { T.F(k, T.C(0, 0, 118), ac); T.F(k, T.C(0, 0, 58), "#ffd27a"); });
  }
  var luna = function () { return figura("luna", 220, 220, function (k) { k.beginPath(); k.arc(0, 0, 98, 0, TAU); k.fill(); }, function (k) {
    k.beginPath(); k.arc(0, 0, 84, PI * 0.62, PI * 1.38); k.arc(46, 0, 88, PI * 1.28, PI * 0.72, true); k.fill(); for (var i = 0; i < 7; i++) { var a = -0.95 + i * 0.32; k.beginPath(); k.arc(Math.cos(a) * 84, Math.sin(a) * 84, 4, 0, TAU); k.fill(); }
    k.lineWidth = 4.5; k.beginPath(); k.arc(14, -14, 13, 0.25, PI - 0.25); k.stroke(); k.beginPath(); k.arc(52, -10, 11, 0.25, PI - 0.25); k.stroke(); k.beginPath(); k.arc(34, 22, 17, 0.35, PI - 0.35); k.stroke();
  }, function (k) { T.F(k, T.C(0, 0, 90), "#bcd3e6"); }); };
  var tierra = function () { return figura("tierra", 360, 360, function (k) { k.beginPath(); k.arc(0, 0, 160, 0, TAU); k.fill(); }, function (k) {
    k.save(); k.beginPath(); k.arc(0, 0, 146, 0, TAU); k.clip(); k.beginPath(); k.moveTo(-46, -112); k.bezierCurveTo(10, -138, 34, -96, 12, -74); k.bezierCurveTo(-8, -58, 4, -44, 26, -36); k.bezierCurveTo(74, -20, 78, 26, 44, 54); k.bezierCurveTo(30, 84, 22, 120, 2, 134); k.bezierCurveTo(-12, 100, -18, 62, -16, 30); k.bezierCurveTo(-46, 4, -34, -30, -52, -48); k.bezierCurveTo(-92, -70, -84, -98, -46, -112); k.fill(); k.beginPath(); k.ellipse(112, -52, 24, 46, 0.3, 0, TAU); k.fill(); k.beginPath(); k.ellipse(-116, 30, 14, 36, -0.2, 0, TAU); k.fill(); k.restore();
    k.lineWidth = 3.5; [-1, 1].forEach(function (l) { for (var i = 0; i < 3; i++) { k.beginPath(); k.arc(l * 84, 64 + i * 17, 13, PI * 1.1, PI * 1.9); k.stroke(); } }); for (var i = 0; i < 40; i++) { var a = (i / 40) * TAU; k.beginPath(); k.arc(Math.cos(a) * 153, Math.sin(a) * 153, 2.6, 0, TAU); k.fill(); }
  }, function (k) { T.F(k, T.C(0, 0, 150), "#8fbf7a"); }); };

  /* casitas del pueblo: silueta y ventanas caladas */
  function casita(n) {
    return figura("casa" + n, 150, 220, function (k) {
      var w = 40 + A(n) * 22, h = 56 + A(n + 5) * 40; k.fillRect(-w, 110 - h, w * 2, h + 4); k.beginPath();
      if (n % 4 === 2) { k.rect(-16, 110 - h - 60, 32, 62); k.moveTo(-23, 110 - h - 58); k.lineTo(0, 110 - h - 100); k.lineTo(23, 110 - h - 58); } else { k.moveTo(-w - 11, 110 - h + 4); k.lineTo(0, 110 - h - 40 - A(n + 8) * 14); k.lineTo(w + 11, 110 - h + 4); k.rect(w * 0.42, 110 - h - 40, 13, 34); } k.fill();
      if (n % 4 === 2) { k.beginPath(); k.moveTo(-w - 9, 110 - h + 4); k.lineTo(-w + 4, 110 - h - 16); k.lineTo(w - 4, 110 - h - 16); k.lineTo(w + 9, 110 - h + 4); k.fill(); }
    }, function (k) { var w = 40 + A(n) * 22, h = 56 + A(n + 5) * 40; [-1, 1].forEach(function (l) { k.beginPath(); k.roundRect(l * w * 0.5 - 9, 110 - h + 18, 18, 22, [9, 9, 0, 0]); k.fill(); }); k.beginPath(); k.roundRect(-9, 110 - 32, 18, 32, [9, 9, 0, 0]); k.fill(); if (n % 4 === 2) { k.beginPath(); k.arc(0, 110 - h - 34, 9, 0, TAU); k.fill(); } for (var i = -3; i < 4; i++) { k.beginPath(); k.arc(i * w * 0.27, 110 - h + 6, 2.6, 0, TAU); k.fill(); } }, function (k) { k.fillStyle = "#ffd98a"; k.fillRect(-70, -100, 140, 210); });
  }
  /* la gente que mira */
  function persona(n) {
    return figura("gente" + n, 200, 300, function (k) {
      var f = n % 4, b = f === 2 ? 0.72 : 1; k.scale(b, b); var y = 150 / b; k.lineWidth = 19; k.beginPath(); k.moveTo(-14, y - 74); k.lineTo(-18, y); k.moveTo(14, y - 74); k.lineTo(18, y); k.stroke();
      if (f === 1) { k.beginPath(); k.moveTo(-20, y - 172); k.lineTo(20, y - 172); k.lineTo(52, y - 52); k.quadraticCurveTo(0, y - 38, -52, y - 52); k.fill(); } else { k.beginPath(); k.roundRect(-28, y - 176, 56, 112, 16); k.fill(); }
      k.beginPath(); k.ellipse(6, y - 208, 25, 28, 0.35, 0, TAU); k.fill(); k.beginPath(); k.moveTo(28, y - 222); k.lineTo(41, y - 214); k.lineTo(26, y - 206); k.fill();
      if (f === 0) { k.beginPath(); k.ellipse(2, y - 230, 44, 8, 0.32, 0, TAU); k.fill(); k.beginPath(); k.roundRect(-18, y - 258, 42, 28, 9); k.fill(); } if (f === 1) { k.beginPath(); k.arc(-20, y - 222, 15, 0, TAU); k.fill(); } if (f === 3) { k.beginPath(); k.arc(-4, y - 226, 26, PI, TAU); k.fill(); }
      k.lineWidth = 15; k.beginPath(); if (f === 0 || f === 3) { k.moveTo(22, y - 162); k.lineTo(50, y - 184); k.lineTo(74, y - 246); } else { k.moveTo(20, y - 160); k.lineTo(52, y - 176); k.lineTo(36, y - 210); } k.stroke(); k.beginPath(); k.moveTo(-22, y - 160); k.lineTo(-44, y - 118); k.lineTo(-34, y - 86); k.stroke();
    }, function (k) { var f = n % 4, b = f === 2 ? 0.72 : 1, y = 150 / b; for (var i = 0; i < 4; i++) { k.beginPath(); k.arc(0, y - 158 + i * 20, 3.4, 0, TAU); k.fill(); } if (f === 1) for (i = -2; i < 3; i++) gota(k, i * 17, y - 62, 24, 6, i * 0.12); else { k.fillRect(-24, y - 86, 48, 4.5); } k.beginPath(); k.ellipse(17, y - 214, 9, 5, 0.35, 0, TAU); k.fill(); }, function (k) { k.fillStyle = "#e0435c"; k.fillRect(-60, -10, 120, 150); });
  }
  /* placa colgante con letras caladas */
  function cartel(c, txt, o, caida, techo, grande) {
    var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), px = grande ? 74 : 34, py = grande ? 50 : 15, w = b.w + px * 2, h = b.h + py * 2, m = 24, s = grande ? 1.2 : 1.6;
    var n = T.hacer("sombras-cartel" + txt + Math.round(w) + "x" + Math.round(h), (w + m * 2) * s, (h + m * 2) * s, function (k) {
      k.scale(s, s); k.translate(m, m); k.fillStyle = "#1b0c05"; k.beginPath(); k.roundRect(0, 0, w, h, 10); var u = grande ? 27 : 17, nx = Math.round(w / u), ny = Math.round(h / u), i; for (i = 0; i <= nx; i++) { k.moveTo(i * w / nx, 0); k.arc(i * w / nx, 0, u * 0.42, 0, TAU); k.moveTo(i * w / nx, h); k.arc(i * w / nx, h, u * 0.42, 0, TAU); } for (i = 0; i <= ny; i++) { k.moveTo(0, i * h / ny); k.arc(0, i * h / ny, u * 0.42, 0, TAU); k.moveTo(w, i * h / ny); k.arc(w, i * h / ny, u * 0.42, 0, TAU); } k.fill();
      k.globalCompositeOperation = "destination-out"; if (grande) { for (i = 1; i < nx; i++) { k.beginPath(); k.arc(i * w / nx, 15, 4, 0, TAU); k.arc(i * w / nx, h - 15, 4, 0, TAU); k.fill(); } [[0, 0], [w, 0], [0, h], [w, h]].forEach(function (p) { var cx = p[0] ? w - 38 : 38, cy = p[1] ? h - 38 : 38; for (var j = 0; j < 6; j++) gota(k, cx, cy, 17, 6, j * PI / 3); }); }
      k.globalCompositeOperation = "source-over"; k.shadowColor = "rgba(255,190,90,.75)"; k.shadowBlur = grande ? 22 : 8; T.frase(k, txt, Object.assign({}, o, { x: w / 2, y: h / 2, color: "#ffeec6" }));
    });
    var y = b.y - py + caida, x = o.x - w / 2; [0.14, 0.86].forEach(function (f) { T.L(c, [x + w * f, techo, x + w * f, y + 6], "rgba(20,8,3,.85)", 4); }); c.save(); c.globalAlpha = 0.28; c.drawImage(n, x - m + 8, y - m + 11, w + m * 2, h + m * 2); c.restore(); c.drawImage(n, x - m, y - m, w + m * 2, h + m * 2);
  }

  MybMotor.registrar("sombras", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#f6aa4a"), v = e.vertical, q = e.cuadrado, t = e.t, W = e.W, H = e.H, i, piso = v ? 1130 : q ? 694 : 704, u = v ? 0.98 : q ? 0.8 : 1;
      var gira = T.suave(e.kl(2, 1.1, 0.05)), cono = T.suave(e.kl(2, 1, 1)), tapa = T.suave(e.kl(3, 1.5, 0.1)), noche = T.suave(e.kl(3, 1.1, 0.75)), alin = T.suave(e.kl(1, 2.3, 0.5)), entra = T.sal(T.clamp((t - 0.15) / 0.9)), titila = 0.965 + 0.035 * T.ruido(t * 5, 2);

      /* tela con la lámpara atrás */
      e.capa("tela", function (k) {
        var cx = W / 2, cy = piso * 0.52, r = Math.max(W, piso) * 0.66; k.fillStyle = T.rad(k, cx, cy, 30, r, ["#fff0c4", "#ffd98c", T.mezcla(ac, "#ffb24a", 0.3), T.mezcla(ac, "#8a3608", 0.55), "#4a1a08"]); k.fillRect(0, 0, W, H);
        for (var i = 0; i < 9; i++) { var x = A(i * 3) * W; k.fillStyle = T.lin(k, x - 90, 0, x + 90, 0, ["rgba(120,40,0,0)", "rgba(120,40,0,.10)", "rgba(255,240,200,.07)", "rgba(120,40,0,0)"]); k.fillRect(x - 90, 0, 180, H); }
        k.lineWidth = 1; for (i = 0; i < W; i += 4) { k.strokeStyle = "rgba(110,45,5," + (0.05 + A(i) * 0.07) + ")"; k.beginPath(); k.moveTo(i, 0); k.lineTo(i, H); k.stroke(); } for (i = 0; i < piso; i += 4) { k.strokeStyle = "rgba(110,45,5," + (0.05 + A(i + 0.5) * 0.08) + ")"; k.beginPath(); k.moveTo(0, i); k.lineTo(W, i); k.stroke(); } for (i = 0; i < 300; i++) { k.fillStyle = "rgba(90,35,0,.12)"; k.fillRect(A(i) * W, A(i + 300) * piso, 5 + A(i + 7) * 16, 1.6); }
      });

      /* posiciones: primero en fila, después de arriba hacia abajo */
      var cx0 = W / 2, horS = v ? [W * 0.24, 760] : q ? [W * 0.2, 400] : [W * 0.17, 395], horM0 = v ? [W * 0.62, 430] : q ? [W * 0.62, 190] : [W * 0.46, 215], horM = v ? [W * 0.5, 760] : q ? [W * 0.49, 400] : [W * 0.47, 395], horT = v ? [W * 0.79, 760] : q ? [W * 0.79, 400] : [W * 0.82, 395];
      var arS = v ? [cx0, 420] : q ? [cx0, 212] : [cx0, 232], arM = v ? [cx0, 680] : q ? [cx0, 378] : [cx0, 412], Rg = v ? 1500 : 1700, arT = [cx0, (v ? 1040 : q ? 640 : 640) + Rg], mz = function (a, b, k) { return [T.lerp(a[0], b[0], k), T.lerp(a[1], b[1], k)]; };
      var m1 = mz(horM0, horM, alin); m1[1] -= Math.sin(alin * PI) * 40; var S = mz(horS, arS, gira), Lu = mz(m1, arM, gira), escS = (v ? 0.62 : q ? 0.62 : 0.86) * T.lerp(1, v ? 1.02 : q ? 0.72 : 0.62, gira), escL = (v ? 0.52 : q ? 0.5 : 0.62) * T.lerp(1, v ? 1 : 0.68, gira), escT = v ? 0.62 : q ? 0.66 : 0.92, rT = 160 * escT;
      var fin = v ? [cx0, 560] : q ? [cx0, 290] : [cx0, 300]; S = mz(S, fin, tapa); Lu = mz(Lu, fin, tapa); escS = T.lerp(escS, v ? 1.15 : q ? 0.85 : 1.02, tapa); escL = T.lerp(escL, (v ? 1.15 : q ? 0.85 : 1.02) * 1.29, tapa);
      if (tapa > 0 && tapa < 1) Lu[0] += Math.sin(tapa * PI) * (v ? 130 : 190);
      if (!v) { var aba = (q ? 60 : 92) * (1 - T.suave(e.kl(1, 0.8, 0))); S[1] += aba; horT[1] += aba; } var baja = (1 - entra) * -500, vai = Math.sin(t * 1.5) * 0.035; S[1] += baja; Lu[1] += baja * 1.2;

      /* corona detrás de la Luna */
      if (noche > 0) { c.fillStyle = "rgba(12,6,20," + 0.93 * noche + ")"; c.fillRect(0, 0, W, piso + 60);
        var rl = 98 * escL; for (i = 0; i < 46; i++) { var ex = (W * A(i * 2 + 1)), ey = piso * 0.86 * A(i * 5 + 2); if (Math.hypot(ex - Lu[0], ey - Lu[1]) < rl * 2.3) continue; T.estrella(c, ex, ey, (5 + A(i) * 8) * noche * (0.75 + 0.25 * Math.sin(t * 4 + i)), LUZ); }
        c.save(); c.translate(Lu[0], Lu[1]); c.globalAlpha = noche; T.F(c, T.C(0, 0, rl * 2.7), T.rad(c, 0, 0, rl * 0.8, rl * 2.7, ["rgba(255,240,205,.95)", "rgba(255,196,110,.42)", "rgba(255,150,60,.12)", "rgba(255,150,60,0)"])); for (i = 0; i < 26; i++) { var an = (i / 26) * TAU + Math.sin(t * 0.5) * 0.05, lg = rl * (0.55 + A(i) * 0.75) * (0.92 + 0.08 * Math.sin(t * 6 + i)); c.save(); c.rotate(an); c.beginPath(); c.moveTo(-rl * 0.13, -rl * 0.94); c.quadraticCurveTo(0, -rl - lg * 0.6, rl * 0.02, -rl - lg); c.quadraticCurveTo(rl * 0.05, -rl - lg * 0.5, rl * 0.13, -rl * 0.94); c.fillStyle = "rgba(255,238,200,.5)"; c.fill(); c.restore(); } T.F(c, T.C(0, 0, rl * 1.045), "#fff4d8"); c.restore(); }

      /* cono de sombra: del borde del Sol, rozando la Luna, hasta el suelo */
      var piS = piso - (piso - arT[1] + Rg), suelo = arT[1] - Rg;
      if (e.i === 1 && alin > 0.75) { var kl = (alin - 0.75) * 4 * (1 - gira); c.save(); c.setLineDash([4, 18]); c.globalAlpha = kl; T.L(c, [S[0] + 190 * escS, S[1], horT[0] - rT, horT[1]], "rgba(60,20,5,.8)", 6); c.restore(); }
      if (e.i === 1 || (e.i === 2 && gira < 1)) { var kh = T.clamp((alin - 0.82) * 6) * (1 - T.clamp(gira * 2.5)); if (kh > 0) { var ry = 98 * escL; T.F(c, T.P([Lu[0], Lu[1] - ry, horT[0] - rT * 0.96, horT[1] - ry * 0.32, horT[0] - rT * 0.96, horT[1] + ry * 0.32, Lu[0], Lu[1] + ry]), "rgba(50,18,6," + 0.42 * kh + ")"); } }
      if (cono > 0 && tapa < 1) {
        var ka = cono * (1 - tapa * 1.4), rs = 122 * escS, rm = 98 * escL, sy = Lu[1], fy = T.lerp(sy, suelo + 30, cono), umb = v ? 62 : 70, pen = v ? 250 : 330; if (ka > 0) {
          T.F(c, T.P([S[0] - rs, S[1], S[0] + rs, S[1], T.lerp(S[0] + rs, cx0 + pen, cono), fy + 20, T.lerp(S[0] - rs, cx0 - pen, cono), fy + 20]), "rgba(255,236,180," + 0.26 * ka + ")");
          T.F(c, T.P([Lu[0] - rm, sy, Lu[0] + rm, sy, T.lerp(Lu[0] + rm, cx0 + pen * 0.72, cono), fy + 20, T.lerp(Lu[0] - rm, cx0 - pen * 0.72, cono), fy + 20]), "rgba(60,20,8," + 0.3 * ka + ")");
          T.F(c, T.P([Lu[0] - rm * 0.97, sy, Lu[0] + rm * 0.97, sy, T.lerp(Lu[0] + rm, cx0 + umb, cono), fy + 24, T.lerp(Lu[0] - rm, cx0 - umb, cono), fy + 24]), "rgba(28,10,8," + 0.72 * ka + ")");
        }
      }

      /* títeres del cielo con sus varillas */
      var as = 1 - noche; if (as > 0.01) { c.save(); c.globalAlpha = as; varilla(c, S[0], S[1], S[0] + (S[0] - cx0) * 0.25 - 14, gira > 0.5 ? -40 : piso + 60); c.restore(); }
      if (noche < 0.98) poner(c, sol(T.mezcla(ac, "#ff8a2a", 0.35)), 400, 400, S[0], S[1], escS, Math.sin(t * 0.7) * 0.05, 1, 1 - noche);
      c.save(); c.globalAlpha = 1 - noche; varilla(c, Lu[0], Lu[1], Lu[0] + 30 * (1 - gira), gira > 0.5 ? -40 : v ? 260 : -40); c.restore();
      if (noche > 0) { T.F(c, T.C(Lu[0], Lu[1], 98 * escL), "rgba(16,7,4," + noche + ")"); }
      poner(c, luna(), 220, 220, Lu[0], Lu[1], escL, vai, 1, 1 - noche);
      if (gira < 1) { var tx = horT[0] + T.lerp(0, cx0 - horT[0], gira), ty = T.lerp(horT[1], arT[1], Math.pow(gira, 1.6)) + baja * 0.8, er = T.lerp(escT, Rg / 160, Math.pow(gira, 2.4)); if (gira < 0.55) { c.save(); c.globalAlpha = 1 - gira * 1.8; varilla(c, tx, ty, tx + 26, piso + 60); c.restore(); } if (er < 5) poner(c, tierra(), 360, 360, tx, ty, er, -0.3 + t * 0.06, 1, 1 - T.clamp(gira * 2 - 0.9)); }

      /* suelo curvo con el pueblo */
      if (gira > 0.35) {
        var sb = (1 - T.sal((gira - 0.35) / 0.65)) * 420, n = v ? 7 : q ? 8 : 13, ab = v ? 118 : q ? 112 : 122, esc2 = v ? 0.92 : q ? 0.72 : 0.86, gy = function (x) { return arT[1] - Math.sqrt(Rg * Rg - Math.pow(x - cx0, 2)) + sb; };
        for (i = 0; i < n; i++) { var hx = cx0 + (i - (n - 1) / 2) * ab + (A(i + 3) - 0.5) * 24, hy = gy(hx), enS = Math.abs(hx - cx0) < (v ? 90 : 100); poner(c, casita(i), 150, 220, hx, hy - 110 * esc2 + 10, esc2 * (0.86 + A(i + 11) * 0.25), Math.atan2(hx - cx0, Rg), 0.6); if ((enS && cono > 0.8) || noche > 0.3) { c.save(); c.globalCompositeOperation = "lighter"; var kv = noche > 0.3 ? noche : (cono - 0.8) * 5; c.globalAlpha = kv; c.drawImage(T.hacer("sombras-brillo", 180, 180, function (k) { T.F(k, T.C(90, 90, 90), T.rad(k, 90, 90, 0, 90, ["rgba(255,190,90,.42)", "rgba(255,150,50,0)"])); }), hx - 90, hy - 140, 180, 180); c.restore(); } }
        c.fillStyle = NEGRO; c.beginPath(); c.moveTo(-20, H); for (var x = -20; x <= W + 20; x += 20) c.lineTo(x, gy(x) - 4); c.lineTo(W + 20, H); c.fill();
        /* franja donde cae la sombra */
        if (cono > 0.9 && tapa < 0.5) { var kf = (cono - 0.9) * 10 * (1 - tapa * 2), aw = v ? 66 : 74; c.save(); c.globalAlpha = kf; T.S(c, function (k) { k.moveTo(cx0 - aw, gy(cx0) + 24); k.lineTo(cx0 + aw, gy(cx0) + 24); k.moveTo(cx0 - aw, gy(cx0) + 13); k.lineTo(cx0 - aw, gy(cx0) + 35); k.moveTo(cx0 + aw, gy(cx0) + 13); k.lineTo(cx0 + aw, gy(cx0) + 35); }, "#ffd98a", 5); c.restore(); }
      }
      /* gente que se asoma a mirar */
      var kg = e.desde(3) - 0.9; if (kg > 0) { var gente = v ? [[90, 0], [240, 1], [660, 2], [800, 3]] : q ? [[80, 0], [190, 1], [720, 2], [820, 3]] : [[130, 0], [300, 1], [430, 2], [1170, 2], [1300, 3], [1460, 1]]; gente.forEach(function (g, j) { var k = T.rebote(T.clamp((kg - j * 0.12) / 0.6)), es = v ? 0.98 : q ? 0.72 : 0.9; if (k <= 0) return; var sal = Math.abs(Math.sin(t * 3 + j * 1.3)) * 5; poner(c, persona(g[1]), 200, 300, g[0], piso + 12 - 150 * es + (1 - k) * 320 - sal, es * (g[0] > cx0 ? 1 : 1), Math.sin(t * 2 + j) * 0.02, 0.5); }); }

      /* boca del teatro: bambalina de puntilla, laterales y tarima con la leyenda */
      e.capa("boca", function (k) {
        k.fillStyle = NEGRO; var al = v ? 96 : q ? 26 : 26, u2 = v ? 60 : 58, nx = Math.round(W / u2), a = W / nx, j; k.fillRect(0, 0, W, al); for (i = 0; i < nx; i++) { k.beginPath(); k.arc((i + 0.5) * a, al, a * 0.5, 0, PI); k.fill(); }
        k.globalCompositeOperation = "destination-out"; for (i = 0; i < nx; i++) { gota(k, (i + 0.5) * a, al + a * 0.36, a * 0.42, a * 0.13, 0); [-1, 1].forEach(function (l) { k.beginPath(); k.arc((i + 0.5 + l * 0.26) * a, al + a * 0.12, a * 0.055, 0, TAU); k.fill(); }); } k.globalCompositeOperation = "source-over";
        [0, 1].forEach(function (l) { k.save(); if (l) { k.translate(W, 0); k.scale(-1, 1); } var an = v ? 34 : q ? 30 : 62; k.fillStyle = NEGRO; k.beginPath(); k.moveTo(0, 0); k.lineTo(an, 0); for (j = 0; j < 14; j++) { var y0 = (j / 14) * piso, y1 = ((j + 1) / 14) * piso; k.quadraticCurveTo(an + 22, (y0 + y1) / 2, an, y1); } k.lineTo(0, piso); k.fill(); k.globalCompositeOperation = "destination-out"; for (j = 0; j < 14; j++) { var ym = ((j + 0.5) / 14) * piso; k.beginPath(); k.arc(an - 4, ym, 5, 0, TAU); k.fill(); if (!v && !q) gota(k, an - 32, ym + 13, 26, 8, 0); } k.restore(); });
        k.globalCompositeOperation = "source-over"; k.fillStyle = "#160a05"; k.fillRect(0, piso, W, H - piso); for (i = 0; i < W / 26 + 1; i++) { var h2 = 14 + A(i * 3) * 26; k.beginPath(); k.moveTo(i * 26 - 6, piso + 3); k.quadraticCurveTo(i * 26 + (A(i) - 0.5) * 26, piso - h2 * 0.6, i * 26 + (A(i + 4) - 0.5) * 34, piso - h2); k.quadraticCurveTo(i * 26 + 6, piso - h2 * 0.5, i * 26 + 7, piso + 3); k.fill(); }
        k.fillStyle = T.mezcla(ac, "#ffcf7a", 0.4); var pa = v ? 36 : 40, y2 = piso + 20, np = Math.round(W / pa); for (i = 0; i < np; i++) { k.beginPath(); k.arc((i + 0.5) * W / np, y2, i % 2 ? 3.4 : 5.4, 0, TAU); k.fill(); } if (!v) for (i = 0; i < np; i++) { k.beginPath(); k.arc((i + 0.5) * W / np, H - 14, i % 2 ? 2.6 : 4.2, 0, TAU); k.fill(); } else { for (i = 0; i < np; i++) { k.beginPath(); k.arc((i + 0.5) * W / np, 1396, i % 2 ? 3.4 : 5.4, 0, TAU); k.fill(); } k.fillStyle = "rgba(246,170,74,.10)"; for (i = 0; i < 9; i++) { k.save(); k.translate((i + 0.5) * W / 9, 1500); for (j = 0; j < 8; j++) gota(k, 0, 0, 38, 13, j * PI / 4); k.restore(); } }
      });
      c.fillStyle = "rgba(40,12,0," + (1 - titila) * 2.2 + ")"; c.fillRect(0, 0, W, piso);

      /* textos calados */
      if (e.i === 0 || e.desde(1) < 0.6) { var k0 = e.i === 0 ? T.rebote(T.clamp((t - 0.05) / 0.8)) : 1 - T.suave(e.desde(1) / 0.55); cartel(c, e.titulo, { x: W / 2, y: v ? 420 : q ? 200 : 215, w: W * (v ? 0.68 : 0.72), h: v ? 340 : 190, max: v ? 100 : 104, fuente: FN, peso: 700, inter: 1.16 }, (1 - k0) * -560 + Math.sin(t * 1.3) * 4, 0, true); }
      if (e.i === 0) return;
      var z = e.zTitulo, k1 = T.rebote(e.kl(1, 0.7, 0.5)); cartel(c, e.titulo, { x: z.x, y: v ? 210 : z.y + 14, w: z.w * 0.86, h: 44, max: 38, fuente: FN, peso: 700 }, (1 - k1) * -260 + Math.sin(t * 1.4) * 2, 0, false);
      z = e.zTexto; var k2 = e.kl(e.i, 0.9, 0.1); c.save(); c.shadowColor = "rgba(255,170,60,.7)"; c.shadowBlur = 20; T.frase(c, e.txt, { x: W / 2, y: v ? 1262 : q ? 806 : 808, w: z.w * 0.98, h: v ? 220 : z.h * 0.98, max: 74, fuente: FN, peso: 700, inter: 1.18, color: "#ffe7b0", letra: function (k, l, x, y, n) { var a = T.clamp(k2 * (8 + String(e.txt).length * 0.5) - n * 0.45); if (a <= 0) return; k.globalAlpha = a; k.fillText(l, x, y); } }); c.restore();
    }
  });
})();
