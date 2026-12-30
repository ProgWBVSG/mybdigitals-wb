/* Vector con personajes · ¿Por qué el cielo es azul? */
(function () {
  var T = MybMotor.T, FN = "Rubik", PI = Math.PI, NOCHE = "#2a1a6b", OJO = "#24134f";
  var COL = [["#ff5a5f", "#ff9a8f", "#c22a4a"], ["#ff9440", "#ffc487", "#d25c1c"], ["#ffd23f", "#fff0a0", "#e09a14"], ["#3fd08a", "#a4f3c4", "#17935f"], ["#3f8cff", "#a5d3ff", "#1d4fc4"]];

  /* bola con volumen: degradé, media luna de sombra, luz de rebote y brillo */
  function bola(c, x, y, r, q) {
    if (r > 60) return bola0(c, x, y, r, q);
    var R = Math.round(r), n = T.hacer("vec-b" + q[0] + q[2] + R, R * 4 + 8, R * 4 + 8, function (k) { k.scale(2, 2); bola0(k, R + 2, R + 2, R, q); }), l = (R + 2) * r / R; c.drawImage(n, x - l, y - l, l * 2, l * 2);
  }
  function halo(c, x, y, r, col, a) { var n = T.hacer("vec-h" + col, 128, 128, function (k) { k.fillStyle = T.rad(k, 64, 64, 18, 64, [T.alfa(col, 1), T.alfa(col, 0)]); k.fillRect(0, 0, 128, 128); }), g = c.globalAlpha; c.globalAlpha = g * a; c.drawImage(n, x - r, y - r, r * 2, r * 2); c.globalAlpha = g; }
  function bola0(c, x, y, r, q) {
    var f = T.C(x, y, r); T.F(c, f, T.rad(c, x - r * 0.35, y - r * 0.42, r * 0.05, r * 1.5, [q[1], q[0], q[2]]));
    T.luna(c, f, -r * 0.16, -r * 0.18, T.alfa(q[2], 0.42));
    c.save(); c.translate(x - r * 0.42, y - r * 0.52); c.rotate(-0.7); T.F(c, T.E(0, 0, r * 0.26, r * 0.13), "rgba(255,255,255,.75)"); T.F(c, T.C(r * 0.36, r * 0.07, r * 0.06), "rgba(255,255,255,.7)"); c.restore();
  }
  function cierra(t, s) { var u = (t * 0.34 + s) % 1; return u < 0.05 ? Math.sin(u / 0.05 * PI) : 0; }
  /* cara: o.mx, o.my mirada -1..1 · o.boca: "risa" | "o" | "linea" · o.feliz ojos cerrados en arco */
  function cara(c, x, y, r, o) {
    var mx = (o.mx || 0) * r * 0.16, my = (o.my || 0) * r * 0.14, q = 1 - (o.par || 0), ox = r * 0.34; c.lineCap = "round";
    [-1, 1].forEach(function (l) {
      var ex = x + l * ox + mx, ey = y - r * 0.06 + my;
      if (o.feliz) { c.beginPath(); c.arc(ex, ey + r * 0.05, r * 0.14, PI + 0.25, -0.25); c.strokeStyle = OJO; c.lineWidth = r * 0.075; c.stroke(); }
      else { T.F(c, T.E(ex, ey, r * 0.125, Math.max(r * 0.02, r * 0.18 * q)), OJO); if (q > 0.5) { T.F(c, T.C(ex - r * 0.035 + mx * 0.1, ey - r * 0.075, r * 0.052), "#fff"); T.F(c, T.C(ex + r * 0.045, ey + r * 0.07, r * 0.026), "rgba(255,255,255,.85)"); } }
      T.F(c, T.E(ex + l * r * 0.17, ey + r * 0.24, r * 0.13, r * 0.08), o.cachete || "rgba(255,90,130,.42)");
      if (o.cejas) { c.save(); c.translate(ex, ey - r * 0.3 - (o.cejas === 2 ? r * 0.06 : 0)); c.rotate(l * 0.16); T.L(c, [-r * 0.1, 0, 0, -r * 0.05, r * 0.1, 0], o.ceja || OJO, r * 0.055); c.restore(); }
    });
    var bx = x + mx * 1.15, by = y + r * 0.2 + my;
    if (o.boca === "o") { T.F(c, T.E(bx, by + r * 0.06, r * 0.1 * (o.abre || 1), r * 0.13 * (o.abre || 1)), "#7a1f3d"); T.F(c, T.E(bx, by + r * 0.12, r * 0.06, r * 0.045), "#ff8a8f"); }
    else if (o.boca === "linea") T.L(c, [bx - r * 0.1, by + r * 0.04, bx, by + r * 0.13, bx + r * 0.1, by + r * 0.04], OJO, r * 0.055);
    else { var f = function (k) { k.moveTo(bx - r * 0.2, by); k.quadraticCurveTo(bx, by + r * 0.05, bx + r * 0.2, by); k.bezierCurveTo(bx + r * 0.19, by + r * 0.29, bx - r * 0.19, by + r * 0.29, bx - r * 0.2, by); }; T.F(c, f, "#7a1f3d"); c.save(); c.beginPath(); f(c); c.clip(); T.F(c, T.E(bx, by + r * 0.24, r * 0.12, r * 0.09), "#ff8a8f"); T.F(c, T.R(bx - r * 0.14, by - r * 0.03, r * 0.28, r * 0.065, r * 0.02), "#fff"); c.restore(); }
  }
  function sol(c, x, y, r, t, ac, o) {
    T.F(c, T.C(x, y, r * 2.5), T.rad(c, x, y, r * 0.7, r * 2.5, [T.alfa(ac, 0.5), T.alfa(ac, 0.13), T.alfa(ac, 0)]));
    var os = T.mezcla(ac, "#e0561a", 0.62), cl = T.mezcla(ac, "#fffbe0", 0.72);
    /* llamitas redondeadas en dos vueltas */
    [[18, 1.36, os, -0.05], [18, 1.24, T.mezcla(ac, "#ff8a2a", 0.4), 0.09]].forEach(function (q, j) { c.beginPath(); for (var i = 0; i < q[0]; i++) { var a = i / q[0] * T.TAU + t * q[3], h = PI / q[0], R = r * (q[1] + 0.045 * Math.sin(t * 2.6 + i * 1.9 + j)); if (!i) c.moveTo(x + Math.cos(a - h) * r, y + Math.sin(a - h) * r); c.bezierCurveTo(x + Math.cos(a - h * 0.9) * R * 1.02, y + Math.sin(a - h * 0.9) * R * 1.02, x + Math.cos(a + h * 0.3) * R * 1.06, y + Math.sin(a + h * 0.3) * R * 1.06, x + Math.cos(a + h) * r * 1.02, y + Math.sin(a + h) * r * 1.02); } c.closePath(); c.fillStyle = q[2]; c.fill(); });
    bola(c, x, y, r, [ac, cl, os]); cara(c, x, y + r * 0.04, r * 0.98, o);
  }
  function tierra(c, x, y, r, t, o) {
    T.F(c, T.C(x, y, r * 1.22), T.rad(c, x, y, r * 0.95, r * 1.22, ["rgba(110,205,255,.75)", "rgba(95,208,255,0)"]));
    bola(c, x, y, r, ["#3b8bf0", "#8fdcff", "#1c3fa8"]); c.save(); c.beginPath(); c.arc(x, y, r, 0, T.TAU); c.clip();
    var g = r * 0.05 * Math.sin(t * 0.5);
    [[-0.62, -0.5, 0.42, 0.3, 0.3], [-0.42, -0.74, 0.34, 0.2, 0], [-0.8, 0.5, 0.34, 0.42, -0.4], [0.7, -0.62, 0.4, 0.26, 0.5], [0.86, 0.34, 0.3, 0.44, 0.3], [0.1, 0.9, 0.5, 0.18, 0]].forEach(function (q) { T.F(c, T.E(x + q[0] * r + g, y + q[1] * r + r * 0.02, q[2] * r, q[3] * r, q[4]), "#1f9a6a"); T.F(c, T.E(x + q[0] * r + g, y + q[1] * r, q[2] * r * 0.94, q[3] * r * 0.9, q[4]), "#54d38d"); });
    c.restore(); T.luna(c, T.C(x, y, r), -r * 0.18, -r * 0.2, "rgba(24,30,120,.34)"); cara(c, x, y + r * 0.06, r, o);
    nube(c, x - r * 0.8, y + r * 0.56 + Math.sin(t) * 4, r * 0.2); nube(c, x + r * 0.74, y - r * 0.62 + Math.cos(t) * 4, r * 0.17);
  }
  function nube(c, x, y, r) { var f = function (k) { k.moveTo(x + r * 1.9, y + r * 0.5); k.roundRect(x - r * 1.9, y - r * 0.2, r * 3.8, r * 0.75, r * 0.37); [[-0.75, -0.25, 0.72], [0.25, -0.5, 0.95], [1.05, -0.1, 0.55]].forEach(function (q) { k.moveTo(x + q[0] * r + q[2] * r, y + q[1] * r); k.arc(x + q[0] * r, y + q[1] * r, q[2] * r, 0, T.TAU); }); }; T.F(c, f, T.lin(c, 0, y - r * 1.4, 0, y + r * 0.6, ["#ffffff", "#eef6ff", "#b9cdf6"])); }
  /* molécula de aire: dos bolas unidas, cada una con su cara */
  function molecula(c, x, y, r, a, t, s, toque) {
    var q = ["#e9f1ff", "#ffffff", "#8fa3ea"], d = r * (0.72 + toque * 0.12), dx = Math.cos(a) * d, dy = Math.sin(a) * d;
    halo(c, x, y, r * 2.4, "#ffffff", 0.22 + toque * 0.4);
    bola(c, x + dx, y + dy, r * 0.92, q); bola(c, x - dx, y - dy, r, q);
    cara(c, x + dx, y + dy, r * 0.9, { mx: Math.sin(t * 0.8 + s), my: 0.2, par: cierra(t, s), boca: toque > 0.3 ? "o" : "linea" }); cara(c, x - dx, y - dy, r, { mx: Math.sin(t * 0.7 + s * 3), my: 0, par: cierra(t, s + 0.4), boca: "risa", feliz: toque > 0.3 });
  }
  /* bolita de luz con carita */
  function foton(c, x, y, r, i, t, feliz) { halo(c, x, y, r * 2.1, COL[i][0], 0.6); bola(c, x, y, r, COL[i]); cara(c, x, y, r, { mx: 0.4, par: cierra(t, i * 0.21), feliz: feliz, boca: "risa", cachete: "rgba(255,255,255,.35)" }); }

  /* nena mirando para arriba. Pies en 0,0; alto ~330. giro -1..1 */
  function nena(c, t, giro, brazo, ac) {
    c.lineCap = "round"; c.lineJoin = "round"; var res = Math.sin(t * 2.2) * 2.5, PIEL = "#e9a77c", PIELS = "#c97c58", PELO = "#4a2140", PELOL = "#7c3a5e", BUZO = "#ff6f91", BUZOS = "#cf3f6d", JEAN = "#3c4fc0", JEANS = "#27318c";
    T.F(c, T.E(0, 4, 92, 13), "rgba(18,60,60,.32)");
    /* mochila */
    var mo = T.R(-66, -196 + res, 132, 122, 34); T.F(c, mo, T.lin(c, -66, 0, 66, 0, [T.mezcla(ac, "#ffffff", 0.25), ac, T.mezcla(ac, "#c0451a", 0.5)])); T.F(c, T.R(-16, -214 + res, 32, 26, 12), T.mezcla(ac, "#c0451a", 0.5));
    /* piernas y zapatillas */
    [-1, 1].forEach(function (l) { T.L(c, [l * 20, -92, l * 23, -16], l < 0 ? JEAN : JEANS, 32); T.L(c, [l * 23 - 13, -26, l * 23 + 13, -26], "#6d80ea", 9); T.F(c, T.R(l * 26 - 27, -20, 54, 22, 11), "#ffffff"); T.F(c, T.R(l * 26 - 27, -7, 54, 9, 4), "#c9d2f5"); T.F(c, T.R(l * 26 - 8, -19, 16, 6, 3), BUZO); });
    c.save(); c.translate(0, res);
    /* buzo */
    var cu = function (k) { k.moveTo(-34, -190); k.bezierCurveTo(-56, -182, -60, -120, -58, -84); k.quadraticCurveTo(0, -68, 58, -84); k.bezierCurveTo(60, -120, 56, -182, 34, -190); k.closePath(); }; T.F(c, cu, T.lin(c, -50, -190, 60, -80, ["#ff9db1", BUZO, BUZOS])); T.luna(c, cu, -16, -4, "rgba(140,20,80,.28)"); c.save(); c.beginPath(); cu(c); c.clip(); T.L(c, [-64, -132, 0, -116, 64, -132], "#fff2e2", 13); T.L(c, [-64, -112, 0, -96, 64, -112], ac, 7); c.restore();
    /* brazo quieto, con la mano en la tira de la mochila */
    T.L(c, [-40, -172, -74, -138, -44, -112], BUZOS, 28); T.L(c, [-40, -174, -74, -141, -46, -116], BUZO, 22); T.L(c, [-32, -188, -36, -150, -36, -92], T.mezcla(ac, "#c0451a", 0.25), 11); T.L(c, [32, -188, 36, -150, 36, -92], T.mezcla(ac, "#c0451a", 0.5), 11); T.F(c, T.C(-36, -116, 13.5), PIEL); T.L(c, [-43, -121, -30, -121], PIELS, 2.5);
    /* brazo que señala */
    var a = brazo, hx = 40, hy = -174, cx = hx + Math.cos(a + 0.35) * 46, cy = hy + Math.sin(a + 0.35) * 46, mx = cx + Math.cos(a) * 48, my = cy + Math.sin(a) * 48;
    /* cuello */
    T.L(c, [0, -186, 0, -206], PIELS, 25);
    /* cabeza inclinada hacia atrás: los rasgos suben */
    c.save(); c.translate(0, -254); c.rotate(giro * 0.2);
    T.F(c, T.C(-54, -46, 27), PELO); T.F(c, T.C(54, -46, 27), PELO); T.F(c, T.C(-60, -53, 9), PELOL); T.F(c, T.C(48, -53, 9), PELOL); [-1, 1].forEach(function (l) { T.S(c, T.E(l * 44, -34, 13, 8, l * 0.75), "#5fd0ff", 6); });
    T.F(c, T.E(0, -4, 70, 66), PELO); T.F(c, T.C(-60 + giro * 6, 6, 13), PIEL); T.F(c, T.C(60 + giro * 6, 6, 13), PIELS);
    var ca = T.E(0, 4, 60, 57); T.F(c, ca, T.rad(c, -20, -14, 5, 90, ["#ffd2ad", PIEL, PIELS])); T.luna(c, ca, -9, -10, "rgba(170,70,60,.24)");
    /* flequillo */
    var fl = function (k) { k.moveTo(-65, 4); k.bezierCurveTo(-72, -52, -36, -76, 2, -73); k.bezierCurveTo(42, -74, 72, -48, 65, 4); k.bezierCurveTo(60, -16, 50, -28, 36, -35); k.bezierCurveTo(24, -26, 8, -27, -2, -37); k.bezierCurveTo(-14, -26, -34, -24, -42, -32); k.bezierCurveTo(-56, -22, -62, -8, -65, 4); }; T.F(c, fl, PELO); T.L(c, [-40, -52, -22, -64, 2, -63], PELOL, 7); T.L(c, [16, -61, 26, -59, 32, -55], PELOL, 6);
    cara(c, giro * 4, 2, 62, { mx: giro * 1.2, my: -0.95, par: cierra(t, 0.3), boca: "risa", cejas: 2, ceja: PELO, cachete: "rgba(255,80,110,.4)" }); T.F(c, T.E(giro * 14, 1, 5.5, 4), PIELS);
    c.restore();
    T.L(c, [hx, hy, cx, cy, cx, cy], BUZOS, 30); T.L(c, [cx, cy, mx, my], BUZOS, 27); T.L(c, [hx - 1, hy - 3, cx, cy - 3, cx, cy - 3], BUZO, 23); T.L(c, [cx, cy - 2, mx, my - 2], BUZO, 20);
    var ux = Math.cos(a), uy = Math.sin(a); T.L(c, [mx + ux * 2, my + uy * 2, mx + ux * 6, my + uy * 6], "#fff2e2", 26); T.F(c, T.C(mx + ux * 20, my + uy * 20, 13.5), PIEL); T.L(c, [mx + ux * 24, my + uy * 24, mx + ux * 43, my + uy * 43], PIEL, 9); T.L(c, [mx + ux * 14 - uy * 10, my + uy * 14 + ux * 10, mx + ux * 24 - uy * 10, my + uy * 24 + ux * 10], PIELS, 6);
    c.restore();
  }
  function arbol(c, x, y, s, t, i) { c.save(); c.translate(x, y); c.scale(s, s); T.F(c, T.P([-8, 4, -5, -60, 5, -60, 8, 4]), "#8a5a4a"); T.L(c, [0, -34, 14, -46, 18, -58], "#8a5a4a", 6); c.translate(0, -84); c.rotate(Math.sin(t * 1.3 + i) * 0.03); var q = i % 2 ? ["#2fb78a", "#8cf0bd", "#157a66"] : ["#4ccb74", "#b4f59a", "#1f9060"]; bola(c, 26, 8, 27, q); bola(c, -26, 10, 27, q); bola(c, 0, -10, 43, q); c.restore(); }
  function casita(c, x, y, s, ac) { c.save(); c.translate(x, y); c.scale(s, s); T.F(c, T.R(18, -112, 18, 40, 4), "#c9527a"); T.F(c, T.R(-48, -70, 96, 74, 6), T.lin(c, -48, 0, 48, 0, ["#fff6ea", "#ffe3cf", "#e3b3ab"])); T.F(c, T.P([-64, -66, 0, -122, 64, -66]), T.lin(c, -60, 0, 60, 0, ["#ff8f7a", "#f05f6e", "#b8365f"])); T.F(c, T.R(-12, -36, 26, 40, 12), "#7a4a9a"); T.F(c, T.C(8, -15, 2.6), ac); [-34, 24].forEach(function (q) { T.F(c, T.R(q, -48, 18, 20, 5), "#ffd76a"); T.L(c, [q + 9, -48, q + 9, -28], "#c88a5a", 2.5); }); c.restore(); }

  MybMotor.registrar("vector", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), ac = T.aHex(e.ac("#ffc93a")), i, k;
      var k1 = T.suave((d1 - 0.05) / 0.9), k2 = T.suave((d2 - 0.05) / 0.9), k3 = T.suave((d3 - 0.05) / 1.2);
      c.lineCap = "round"; c.lineJoin = "round";
      /* ── espacio violeta ── */
      e.capa("espacio", function (k) {
        k.fillStyle = T.lin(k, 0, 0, W * 0.4, H, ["#1a1050", NOCHE, "#4a2a9a", "#6a35b0"]); k.fillRect(0, 0, W, H);
        [[0.2, 0.25, 0.5, "#6b3fd0"], [0.85, 0.35, 0.45, "#a03fb8"], [0.6, 0.9, 0.5, "#3f4fd8"]].forEach(function (q) { var r = q[2] * Math.max(W, H); k.fillStyle = T.rad(k, W * q[0], H * q[1], 0, r, [T.alfa(q[3], 0.34), T.alfa(q[3], 0)]); k.fillRect(0, 0, W, H); });
        for (var i = 0; i < 130; i++) T.F(k, T.C(T.azar(i) * W, T.azar(i + 300) * H, 1 + T.azar(i + 600) * 2), "rgba(255,255,255," + (0.25 + T.azar(i + 900) * 0.5) + ")");
      });
      for (i = 0; i < 12; i++) if (e.i === 0 ? i % 3 : T.azar(i + 70) * H > (V ? 480 : 240)) T.estrella(c, T.azar(i + 40) * W, T.azar(i + 70) * H, (6 + T.azar(i + 90) * 9) * (0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.7)), "#fff");
      /* el aire: el violeta se vuelve celeste a medida que el azul se desparrama */
      var azul = e.i === 2 ? k2 * (0.45 + 0.55 * T.clamp(d2 / 3)) : e.i === 3 ? 1 - k3 : 0;
      if (azul > 0) { c.globalAlpha = azul; c.fillStyle = T.lin(c, 0, 0, 0, H, ["#1f52c8", "#2f7be6", "#58b4fa", "#9be0ff"]); c.fillRect(0, 0, W, H); c.globalAlpha = 1; }

      /* ── paso 3: el planeta envuelto en azul ── */
      if (e.i === 3) {
        var Rp = V ? 760 : Q ? 640 : 1050, py = V ? 1290 : Q ? 800 : 806, cx = W / 2, cy = py + Rp + (1 - k3) * 700, hal = V ? 760 : Q ? 480 : 560;
        [[1, 0.42], [0.72, 0.4], [0.44, 0.42]].forEach(function (q, j) { var r = Rp + hal * q[0] + Math.sin(t * 1.1 + j) * 7; T.F(c, T.C(cx, cy, r), T.rad(c, cx, cy, Rp, r, [T.alfa(["#2f86ff", "#4fb0ff", "#a8ecff"][j], q[1] + 0.3), T.alfa(["#2f86ff", "#4fb0ff", "#8fe0ff"][j], q[1])])); });
        var sx = V ? 165 : Q ? 120 : 210, sy = V ? 560 : Q ? 270 : 330, sr = V ? 72 : Q ? 48 : 78; sol(c, sx, T.lerp(-200, sy, k3), sr, t, ac, { mx: 0.9, my: 0.8, feliz: true, boca: "risa" });
        /* luz azul que le llega desde todas partes */
        var oj = [cx, py - (V ? 330 : Q ? 225 : 285)], n = V ? 13 : 13; for (i = 0; i < n; i++) { var an = PI + (i + 0.5) / n * PI, R0 = V ? 640 : Q ? 390 : 700, u = (t * 0.42 + T.azar(i) * 1.1) % 1, r0 = 130 * (V ? 1.1 : Q ? 0.72 : 0.9), rr = T.lerp(R0, r0, u), bx = oj[0] + Math.cos(an) * rr * (V ? 0.62 : 1), by = oj[1] + Math.sin(an) * rr * (V ? 0.85 : Q ? 0.7 : 0.52), al = Math.sin(u * PI) * k3, dx = -Math.cos(an) * (V ? 0.62 : 1), dy = -Math.sin(an) * (V ? 0.85 : Q ? 0.7 : 0.52); if (by < (V ? 480 : Q ? 235 : 215)) al = 0; c.globalAlpha = al; T.L(c, [bx - dx * 74, by - dy * 74, bx, by], "rgba(214,240,255,.85)", 5); bola(c, bx, by, V ? 15 : 13, COL[4]); c.globalAlpha = 1; }
        /* suelo */
        var su = T.C(cx, cy, Rp); T.F(c, su, T.rad(c, cx, cy, Rp * 0.7, Rp, ["#157a66", "#25a878", "#7fe38f"])); c.save(); c.beginPath(); su(c); c.clip(); [[-0.5, 0.42], [0.32, 0.5], [0.72, 0.3], [-0.12, 0.3]].forEach(function (q, j) { T.F(c, T.E(cx + q[0] * Rp * 0.8, cy - Rp + 74 + j * 16, Rp * q[1], 48), j % 2 ? "rgba(20,130,100,.35)" : "rgba(200,255,160,.28)"); }); T.S(c, T.C(cx, cy, Rp - 7), "rgba(230,255,190,.75)", 7); c.restore();
        function pie(a) { return [cx + Math.sin(a) * (Rp - 4), cy - Math.cos(a) * (Rp - 4), a]; }
        (V ? [["a", -0.5, 1.15], ["c", -0.33, 1.05], ["a", 0.3, 1.3], ["a", 0.44, 1], ["a", -0.2, 0.75]] : Q ? [["a", -0.6, 0.8], ["c", -0.42, 0.85], ["a", -0.26, 0.62], ["a", 0.34, 0.95], ["a", 0.5, 0.75]] : [["a", -0.66, 1.2], ["c", -0.5, 1.2], ["a", -0.37, 0.95], ["a", -0.24, 0.72], ["a", 0.3, 0.85], ["a", 0.42, 1.25], ["c", 0.56, 1.05], ["a", 0.68, 1.1]]).forEach(function (q, j) { var p = pie(q[1]); c.save(); c.translate(p[0], p[1]); c.rotate(q[1]); if (q[0] === "a") arbol(c, 0, 0, q[2], t, j); else casita(c, 0, 0, q[2], ac); c.restore(); });
        nube(c, V ? 730 : Q ? 740 : 1290, (V ? 800 : Q ? 400 : 400) + Math.sin(t) * 6, V ? 40 : Q ? 30 : 44); nube(c, V ? 150 : Q ? 170 : 480, (V ? 890 : Q ? 455 : 470) + Math.cos(t * 0.9) * 6, V ? 34 : Q ? 24 : 34);
        var g = Math.sin(t * 1.05), es = V ? 1.22 : Q ? 0.84 : 1.04; c.save(); c.translate(cx, cy - Rp + 2); c.scale(es, es); nena(c, t, g, -PI / 2 + 0.62 + g * 0.34, ac); c.restore();
      }

      /* ── pasos 1 y 2: marco que va del Sol hacia afuera (en vertical, hacia abajo) ── */
      function loc(u, v) { return V ? [W / 2 + v, u] : [u, (Q ? 566 : 560) + v]; }
      var LARGO = V ? 1600 : W;
      if (e.i === 1 || (e.i === 2 && k2 < 1)) {
        var corr = e.i === 2 ? -k2 * LARGO * 1.1 : 0, ab = e.i === 1 ? d1 : 9, ini = V ? 790 : Q ? 250 : 400, abre = V ? 885 : Q ? 370 : 640, paso = V ? 142 : Q ? 104 : 108, pun = T.lerp(ini, LARGO + 90, T.clamp((ab - 0.8) / 1.5)), tope = V ? 1275 : Q ? 800 : 1440;
        var LAM = Q ? [150, 118, 92, 70, 50] : [230, 176, 134, 100, 68], cab = [];
        /* rayo blanco */
        var a0 = loc(ini - 120 + corr, 0), fin = Math.min(pun, abre + 30), a1 = loc(fin + corr, 0);
        if (ab > 0.8) { T.L(c, [a0[0], a0[1], a1[0], a1[1]], "rgba(255,255,255,.22)", V ? 96 : Q ? 64 : 84); T.L(c, [a0[0], a0[1], a1[0], a1[1]], "#ffffff", V ? 50 : Q ? 34 : 44); }
        for (k = 0; k < 5; k++) {
          var hasta = Math.min(pun, tope), pts = []; if (hasta <= abre) continue;
          for (var u = abre - 8; u <= hasta; u += 6) { var w = T.suave((u - abre) / (V ? 300 : Q ? 190 : 330)), v = (k - 2) * T.lerp(V ? 9 : Q ? 6.5 : 8.5, paso, w) + Math.sin((u / LAM[k]) * T.TAU - t * 7) * (V ? 26 : Q ? 17 : 22) * w; pts.push(loc(u + corr, v)); }
          if (pts.length < 2) continue;
          [[13, 0.3], [0, 1]].forEach(function (q) { c.beginPath(); pts.forEach(function (p, j) { if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.strokeStyle = q[0] ? T.alfa(COL[k][0], q[1]) : COL[k][0]; c.lineWidth = (V ? 15 : Q ? 10 : 13) + q[0]; c.stroke(); });
          c.beginPath(); pts.forEach(function (p, j) { var o = V ? [-3, 0] : [0, -3]; if (j) c.lineTo(p[0] + o[0], p[1] + o[1]); else c.moveTo(p[0] + o[0], p[1] + o[1]); }); c.strokeStyle = T.alfa(COL[k][1], 0.8); c.lineWidth = V ? 4 : 3; c.stroke(); cab.push([pts[pts.length - 1], k]);
        }
        cab.forEach(function (q) { foton(c, q[0][0], q[0][1], V ? 48 : Q ? 34 : 41, q[1], t, false); });
        /* el Sol manda el rayo */
        var S0 = V ? [330, 960, 235] : Q ? [250, 640, 178] : [330, 610, 235], S1 = V ? [450, 645, 150] : Q ? [118, 566, 122] : [232, 560, 180], ks = k1, sq = S0.map(function (v, j) { return T.lerp(v, S1[j], ks); }), em = e.i === 1 ? Math.sin(T.clamp((d1 - 0.7) / 0.35) * PI) : 0;
        sol(c, sq[0] + (V ? 0 : corr), sq[1] + (V ? corr : 0), sq[2] * (1 + em * 0.09), t, ac, { mx: V ? 0 : 0.9 * ks, my: V ? 0.8 * ks : 0.1, par: cierra(t, 0.1), boca: d1 > 0.7 ? "o" : "risa", abre: 1.15 + 0.1 * Math.sin(t * 9), cejas: d1 > 0.7 ? 2 : 1, ceja: "#a4511a" });
        /* rótulos: la roja es larga, la azul es corta */
        if (e.i === 1) { var kr = T.rebote((d1 - 2.3) / 0.4); pildora(V ? 178 : Q ? 700 : 1180, V ? 1378 : Q ? 286 : 262, "onda larga", COL[0][0], kr); pildora(V ? 722 : Q ? 700 : 1180, V ? 1378 : Q ? 848 : 856, "onda corta", COL[4][0], T.rebote((d1 - 2.6) / 0.4)); }
      }
      function pildora(x, y, txt, col, k) { if (k <= 0) return; var z = V ? 36 : Q ? 30 : 34; c.save(); c.translate(x, y); c.scale(k, k); T.tipo(c, z, FN, 700); var w = c.measureText(txt).width + 66; T.F(c, T.R(-w / 2, -z * 0.86, w, z * 1.72, z), "#ffffff"); T.F(c, T.C(-w / 2 + 25, 0, 9), col); T.texto(c, txt, 11, 1, z, FN, NOCHE, 700); c.restore(); }

      if (e.i === 2 || (e.i === 3 && k3 < 1)) {
        c.save(); if (e.i === 3) { var z3 = T.lerp(1, 0.3, k3); c.globalAlpha = 1 - k3; c.translate(W / 2, H * 0.55); c.scale(z3, z3); c.translate(-W / 2, -H * 0.55); }
        var MOL = V ? [[620, -260], [760, 20], [600, 255], [960, 270], [985, -270], [1190, 10], [1330, 285], [1370, -265]] : Q ? [[250, -185], [420, 10], [205, 190], [610, -190], [600, 200], [800, 5]] : [[250, -190], [480, 15], [330, 210], [760, -185], [800, 205], [1040, 5], [1290, -190], [1330, 205], [1500, 10]], rm = V ? 56 : Q ? 40 : 50, tt = d2 + (e.i === 3 ? 0 : 0), kg = e.i === 3 ? 1 : k2, desp = (1 - kg) * LARGO, toque = MOL.map(function () { return 0; }), lado = V ? 140 : Q ? 92 : 98;
        /* rojos: siguen derecho */
        for (i = 0; i < 6; i++) { var ur = ((tt * 0.36 + i / 6 * 2 + (i % 2) * 0.11) % 1.12) * (LARGO + 200) - 90, p = loc(ur + desp * 0.3, (i % 2 ? 1 : -1) * lado), q0 = loc(ur - (V ? 210 : Q ? 130 : 190), (i % 2 ? 1 : -1) * lado); if (V && ur < 520) continue; T.L(c, [q0[0], V ? Math.max(500, q0[1]) : q0[1], p[0], p[1]], "rgba(255,120,120,.65)", 9); foton(c, p[0], p[1], V ? 34 : Q ? 25 : 30, 0, t, true); }
        /* azules: pegan en el aire y salen para cualquier lado */
        for (i = 0; i < MOL.length * 3; i++) {
          var m = MOL[i % MOL.length], per = 1.9, ph = (tt + T.azar(i + 5) * per) / per, cic = Math.floor(ph), f = ph - cic, gi = T.azar(i * 7 + cic * 3 + 1) * T.TAU, sal = 0.42, ve = V ? 950 : Q ? 700 : 1050, p2, p1, al2 = 1;
          if (f < sal) { var d = (sal - f) * per * ve; if (m[0] - d < (V ? 500 : -60)) continue; p2 = loc(m[0] + desp - d, m[1]); p1 = loc(m[0] + desp - d - 90, m[1]); } else { d = (f - sal) * per * ve * 0.72; toque[i % MOL.length] = Math.max(toque[i % MOL.length], 1 - (f - sal) / 0.16); p2 = loc(m[0] + desp + Math.cos(gi) * d, m[1] + Math.sin(gi) * d); p1 = loc(m[0] + desp + Math.cos(gi) * Math.max(0, d - 110), m[1] + Math.sin(gi) * Math.max(0, d - 110)); al2 = 1 - T.clamp((f - 0.82) / 0.18); }
          if (p2[1] < (V ? 490 : Q ? 250 : 235)) continue; c.globalAlpha = al2 * (e.i === 3 ? 1 - k3 : 1); T.L(c, [p1[0], Math.max(V ? 480 : Q ? 240 : 225, p1[1]), p2[0], p2[1]], "rgba(24,66,200,.5)", 9); bola(c, p2[0], p2[1], V ? 24 : Q ? 17 : 21, ["#2a66f0", "#b8dcff", "#12359c"]); c.globalAlpha = e.i === 3 ? 1 - k3 : 1;
        }
        MOL.forEach(function (m, j) { var p = loc(m[0] + desp, m[1]), kk = toque[j]; molecula(c, p[0] + Math.sin(t * 1.1 + j * 2) * 5 + Math.sin(t * 60) * kk * 4, p[1] + Math.cos(t * 1.3 + j) * 6, rm, 0.5 + j * 1.3 + Math.sin(t * 0.6 + j) * 0.25 + kk * 0.4, t, j * 0.17, kk); });
        c.restore();
        if (e.i === 2) { var ma = MOL[V ? 5 : Q ? 1 : 1], pp = loc(ma[0], ma[1]); pildora(pp[0], pp[1] + rm * 2.35, "aire", "#8fa3ea", T.rebote((d2 - 1) / 0.4)); }
      }

      /* ── tapa ── */
      if (e.i === 0) {
        var en = T.rebote((e.lt + 0.25) / 0.7), flo = Math.sin(t * 1.4) * 8;
        tierra(c, V ? 690 : Q ? 730 : 1330, (V ? 1290 : Q ? 735 : 735) + flo, (V ? 170 : Q ? 125 : 165) * en, t, { mx: -0.9, my: -0.5, par: cierra(t, 0.6), boca: "o", abre: 0.8 });
        var S = V ? [330, 960, 235] : Q ? [250, 640, 178] : [330, 610, 235]; sol(c, S[0], S[1] - flo * 0.6, S[2] * en, t, ac, { mx: 0.6 * Math.sin(t * 1.3), my: 0.1, par: cierra(t, 0.1), boca: "risa", cejas: 1, ceja: "#a4511a" });
      }

      /* ── textos: flotan en el cielo, palabra por palabra ── */
      function globo(txt, o, desde, claves) {
        var de = [], np = 0; T.frase(c, txt, Object.assign({ sinDibujar: true }, o)).lineas.forEach(function (l) { l.split(" ").forEach(function (p, j) { if (j) de.push(-1); for (var h = 0; h < p.length; h++) de.push(np); np++; }); });
        T.frase(c, txt, Object.assign({ letra: function (q, l, x, y, n, tam) { var pal = de[n], kk = T.rebote((desde - pal * 0.09) / 0.34); if (desde - pal * 0.09 <= 0) return; q.save(); q.translate(x, y + (1 - kk) * 40); q.globalAlpha = T.clamp(kk * 1.4); q.fillStyle = "rgba(20,8,70,.35)"; q.fillText(l, 0, tam * 0.07); q.fillStyle = pal === claves ? ac : "#fff"; q.fillText(l, 0, 0); q.restore(); } }, o));
      }
      /* pinta de amarillo la palabra "azul" (o la última) aunque cambien el texto */
      function marcar(txt) { var p = txt.trim().split(/\s+/), r = -1; p.forEach(function (q, j) { if (/azul/i.test(q)) r = j; }); return r < 0 ? p.length - 1 : r; }
      if (e.i === 0) { var ot = V ? { x: 450, y: 420, w: 780, h: 380, max: 128 } : Q ? { x: 450, y: 245, w: 780, h: 280, max: 108 } : { x: 1040, y: 330, w: 960, h: 340, max: 142 }; ot.fuente = FN; ot.peso = 800; ot.inter = 1.06; globo(e.titulo, ot, e.lt - 0.1, marcar(e.titulo)); }
      else {
        var fr = { x: W / 2, y: V ? 182 : 52, w: V ? 700 : Q ? 700 : 1000, h: V ? 56 : 48, max: V ? 42 : Q ? 34 : 36, fuente: FN, peso: 700 }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, fr)); c.globalAlpha = T.clamp((d1 - 0.4) / 0.4); T.F(c, T.R(b.x - 26, b.y - 8, b.w + 52, b.h + 16, (b.h + 16) / 2), ac); T.frase(c, e.titulo, Object.assign({ color: NOCHE }, fr)); c.globalAlpha = 1;
        globo(e.txt, { x: W / 2, y: V ? 338 : Q ? 158 : 148, w: V ? 800 : Q ? 820 : 1440, h: V ? 210 : Q ? 132 : 100, max: V ? 84 : Q ? 58 : 74, fuente: FN, peso: 800, inter: 1.1 }, e.lt - 0.15, marcar(e.txt));
      }
    }
  });
})();
