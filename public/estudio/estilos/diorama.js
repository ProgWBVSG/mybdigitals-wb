/* Diorama de papel · ¿Cómo se forma la lluvia? */
(function () {
  var T = MybMotor.T, FN = "DM Serif Display", A = T.azar, PI = Math.PI, TAU = PI * 2, AZUL = "#26355e", VERDE = "#4f9e8c", CREMA = "#f3ead8";

  function textura(k, x, y, w, h) {
    var g = T.hacer("diorama-fibra", 360, 360, function (q) { for (var i = 0; i < 2600; i++) { q.strokeStyle = i % 2 ? "rgba(255,255,255," + A(i) * 0.16 + ")" : "rgba(40,25,10," + A(i) * 0.12 + ")"; q.lineWidth = 0.8 + A(i + 3); var a = A(i + 9) * TAU, X = A(i + 1) * 360, Y = A(i + 2) * 360; q.beginPath(); q.moveTo(X, Y); q.lineTo(X + Math.cos(a) * 9, Y + Math.sin(a) * 9); q.stroke(); } });
    k.fillStyle = k.createPattern(g, "repeat"); k.fillRect(x, y, w, h);
  }
  /* pieza de papel: sombra profunda, canto claro del corte y fibra. forma(k) traza en coordenadas propias, con el origen en el centro */
  function pieza(clave, w, h, forma, color, sombra, esc) {
    var s = esc || 1.2, p = 46; sombra = sombra === undefined ? 1 : sombra; var n = T.hacer("diorama-" + clave + color, (w + p * 2) * s, (h + p * 2) * s, function (k) {
      k.scale(s, s); k.translate(w / 2 + p, h / 2 + p); var camino = function () { k.beginPath(); forma(k); };
      if (sombra) { k.save(); k.shadowColor = "rgba(24,16,30," + 0.42 * sombra + ")"; k.shadowBlur = 24 * s * sombra; k.shadowOffsetY = 15 * s * sombra; k.shadowOffsetX = 6 * s * sombra; camino(); k.fillStyle = color; k.fill(); k.shadowBlur = 5 * s; k.shadowOffsetY = 4 * s; k.shadowOffsetX = 2 * s; k.fill(); k.restore(); }
      camino(); k.fillStyle = color; k.fill(); k.save(); k.clip(); k.fillStyle = T.lin(k, 0, -h / 2, w * 0.15, h / 2, ["rgba(255,255,255,.17)", "rgba(255,255,255,0)", "rgba(20,10,30,.12)"]); k.fillRect(-w / 2 - 30, -h / 2 - 30, w + 60, h + 60); textura(k, -w / 2 - 30, -h / 2 - 30, w + 60, h + 60);
      camino(); k.lineWidth = 6; k.strokeStyle = "rgba(255,255,255,.62)"; k.stroke(); k.translate(1.6, 2.4); camino(); k.lineWidth = 2; k.strokeStyle = "rgba(30,20,30,.16)"; k.stroke(); k.restore();
    }); n.p = p; n.W = w; n.H = h; return n;
  }
  function pega(c, n, x, y, g, ex, ey, a) { c.save(); if (a !== undefined) c.globalAlpha = a; c.translate(x, y); if (g) c.rotate(g); if (ex !== undefined) c.scale(ex, ey === undefined ? ex : ey); c.drawImage(n, -n.W / 2 - n.p, -n.H / 2 - n.p, n.W + n.p * 2, n.H + n.p * 2); c.restore(); }
  function hilo(c, x, y0, y1) { T.L(c, [x + 5, y0, x + 6, y1], "rgba(30,20,30,.16)", 3); T.L(c, [x, y0, x, y1], "rgba(255,250,235,.95)", 2.6); T.L(c, [x + 1, y0, x + 1, y1], "rgba(90,70,60,.45)", 1); }

  function ola(alto, paso, fase, w, h) { return function (k) { var n = Math.ceil(w / paso) + 1, x0 = -w / 2; k.moveTo(x0, h / 2); k.lineTo(x0, -h / 2 + alto); for (var i = 0; i < n; i++) { var x = x0 + i * paso; k.bezierCurveTo(x + paso * 0.22, -h / 2 + alto, x + paso * 0.42, -h / 2 + 8, x + paso * 0.7, -h / 2); k.bezierCurveTo(x + paso * 0.62, -h / 2 + alto * 0.3, x + paso * 0.66, -h / 2 + alto, x + paso, -h / 2 + alto); } k.lineTo(x0 + n * paso, h / 2); k.closePath(); }; }
  function nube(b) { return function (k) { var u = b[b.length - 1], x0 = b[0][0] - b[0][2], x1 = u[0] + u[2], y = b[0][1] + b[0][2] * 0.72, N = 170; for (var i = 0; i <= N; i++) { var x = T.lerp(x0, x1, (1 - Math.cos(i / N * PI)) / 2), t = 1e9; b.forEach(function (q) { var d = q[2] * q[2] - (x - q[0]) * (x - q[0]); if (d >= -0.5) t = Math.min(t, q[1] - Math.sqrt(Math.max(0, d))); }); if (t < 1e8) k[i ? "lineTo" : "moveTo"](x, Math.min(t, y)); } k.quadraticCurveTo(x1, y, x1 - u[2] * 0.6, y); k.lineTo(x0 + b[0][2] * 0.6, y); k.quadraticCurveTo(x0, y, x0, b[0][1]); k.closePath(); }; }
  function loma(w, h, a, s) { return function (k) { k.moveTo(-w / 2, h / 2); k.lineTo(-w / 2, -h / 2 + a * 0.6); for (var i = 0; i <= 40; i++) { var x = -w / 2 + (i / 40) * w; k.lineTo(x, -h / 2 + a * (1 - T.ruido(i * 0.17 + s, s)) * 1.1); } k.lineTo(w / 2, h / 2); k.closePath(); }; }
  function gota(r) { return function (k) { k.moveTo(0, -r * 1.75); k.bezierCurveTo(r * 0.35, -r * 0.95, r, -r * 0.35, r, r * 0.25); k.arc(0, r * 0.25, r, 0, PI); k.bezierCurveTo(-r, -r * 0.35, -r * 0.35, -r * 0.95, 0, -r * 1.75); }; }
  function hojita(l, a) { return function (k) { k.moveTo(-l / 2, 0); k.quadraticCurveTo(-l * 0.1, -a, l / 2, 0); k.quadraticCurveTo(-l * 0.1, a, -l / 2, 0); }; }

  /* tira de vapor enrulada: cinta con dos caras que se dibuja desde abajo */
  function vapor(c, x, y, alto, k, t, fase, color, dorso) {
    if (k <= 0) return; var N = 46, w = 26, P = function (i) { var u = i / N; return [x + Math.sin(u * 9 * k + t * 2.2 + fase) * (18 + 26 * u) * Math.min(1, k * 2), y - alto * u * k]; };
    [1, 0].forEach(function (som) { for (var i = 0; i < N; i++) { var a = P(i), b = P(i + 1), g1 = Math.cos(i / N * 9 * k + t * 2.2 + fase), g2 = Math.cos((i + 1) / N * 9 * k + t * 2.2 + fase), wa = w * (0.38 + 0.62 * Math.abs(g1)) * Math.min(1, (N - i) / 9), wb = w * (0.38 + 0.62 * Math.abs(g2)) * Math.min(1, (N - i - 1) / 9), d = som ? 9 : 0; c.fillStyle = som ? "rgba(24,16,30,.16)" : g1 > 0 ? color : dorso; c.beginPath(); c.moveTo(a[0] - wa / 2 + d, a[1] + d * 1.5); c.lineTo(b[0] - wb / 2 + d, b[1] - 1 + d * 1.5); c.lineTo(b[0] + wb / 2 + d, b[1] - 1 + d * 1.5); c.lineTo(a[0] + wa / 2 + d, a[1] + d * 1.5); c.fill(); if (!som) { c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(a[0] - wa / 2, b[1] - 1, 2.6, a[1] - b[1] + 2); } } });
    /* punta de flecha recortada */
    var p = P(N), n = pieza("punta", 50, 40, T.P([-25, 18, 0, -20, 25, 18, 0, 8]), color, 0.5); pega(c, n, p[0], p[1] + 4, Math.cos(9 + t * 2.2 + fase) * 0.3, T.clamp(k * 3));
  }
  /* letras recortadas: cada una con su borde blanco y su sombra */
  function letras(c, txt, o, colores, k, borde) {
    if (k >= 1) { /* ya quietas: se guardan hechas */ c.save(); T.tipo(c, 90, FN, 400); var an = Math.round(c.measureText(txt).width), s = c.getTransform().a; c.restore(); var X = o.x - o.w / 2 - 50, Y = o.y - o.h / 2 - 60, w = o.w + 100, h = o.h + 120, n = T.hacer("diorama-letras" + [txt, an, o.max, colores.join("")].join("|"), w * s, h * s, function (q) { q.scale(s, s); q.translate(-X, -Y); letras(q, txt, o, colores, 0.9999, borde); }); c.drawImage(n, X, Y, w, h); return; }
    c.save(); c.lineJoin = "round"; var salto = function (n) { return T.rebote(T.clamp(k * 1.8 - n * 0.8 / Math.max(26, String(txt).length))); };
    [0, 1, 2].forEach(function (ps) { T.frase(c, txt, Object.assign({}, o, { letra: function (q, l, x, y, n, tam, w) { var s = salto(n); if (s <= 0.02) return; q.save(); q.translate(x + w / 2, y + (A(n + 2) - 0.5) * tam * 0.06); q.rotate((A(n * 3) - 0.5) * 0.1); q.scale(s, s); if (ps === 0) { q.fillStyle = q.strokeStyle = "rgba(24,16,30,.26)"; q.lineWidth = tam * borde; q.strokeText(l, -w / 2 + tam * 0.05, tam * 0.11); q.fillText(l, -w / 2 + tam * 0.05, tam * 0.11); } if (ps === 1) { q.strokeStyle = "#fffaf0"; q.lineWidth = tam * borde; q.strokeText(l, -w / 2, 0); } if (ps === 2) { q.fillStyle = "rgba(24,16,30,.3)"; q.fillText(l, -w / 2 + tam * 0.018, tam * 0.035); q.fillStyle = colores[n % colores.length]; q.fillText(l, -w / 2, 0); } q.restore(); } })); }); c.restore();
  }
  /* cinta de papel con las puntas dobladas hacia atrás */
  function cinta(c, x, y, w, h, color, k) {
    c.save(); c.translate(x, y); var W = w * k; c.fillStyle = "rgba(24,16,30,.22)"; c.fillRect(-W / 2 + 5, -h / 2 + 17, W, h); [-1, 1].forEach(function (l) { var a = l * W / 2; T.F(c, T.P([a - l * 34, -h / 2 + 20, a + l * 46, -h / 2 + 20, a + l * 22, 20, a + l * 46, h / 2 + 20, a - l * 34, h / 2 + 20]), T.mezcla(color, "#2a1c30", 0.18)); T.F(c, T.P([a, h / 2 - 1, a - l * 34, h / 2 + 20, a - l * 34, h / 2 - 1]), T.mezcla(color, "#1a1020", 0.5)); });
    T.F(c, T.R(-W / 2, -h / 2, W, h), color); c.save(); c.beginPath(); c.rect(-W / 2, -h / 2, W, h); c.clip(); textura(c, -W / 2, -h / 2, W, h); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(-W / 2, -h / 2, W, 3); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-W / 2, h / 2 - 12, W, 2.5); c.restore(); c.restore();
  }

  MybMotor.registrar("diorama", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#f2b134"), v = e.vertical, q = e.cuadrado, W = e.W, H = e.H, t = e.t, i, piso = v ? 1130 : q ? 690 : 700, techo = v ? 0 : 0, mar = v ? 830 : q ? 470 : 450, cie = v ? 480 : q ? 262 : 262, u = v ? 1 : q ? 0.78 : 1;
      var sube = e.i === 0 ? 0.3 * T.suave((t - 1) / 1.2) : T.lerp(0.3, 1, T.suave(e.kl(1, 2.2, 0.2))), sinV = 1 - T.suave(e.kl(2, 1.4, 1)), junta = T.suave(e.kl(2, 2.3, 0.15)), pesa = T.suave(e.kl(2, 1.6, 2)), cae = e.desde(3), crece = e.kl(3, 2.2, 1.4), par = Math.sin(t * 0.45);
      /* fondo: cielo en capas de papel, cada una con su sombra */
      e.capa("cielo", function (k) {
        k.fillStyle = "#f1e4c8"; k.fillRect(0, 0, W, H); textura(k, 0, 0, W, H); var sx = W * (v ? 0.3 : 0.2), sy = v ? 470 : q ? 230 : 240; ["#f4d9a8", "#f0cf9c", "#ecc58f"].forEach(function (col, i) { var r = (v ? [760, 560, 380] : [980, 700, 440])[i]; k.save(); k.shadowColor = "rgba(90,50,20,.3)"; k.shadowBlur = 26 * e.px; k.shadowOffsetY = 10 * e.px; k.fillStyle = col; k.beginPath(); for (var a = 0; a <= 60; a++) { var g = (a / 60) * TAU, rr = r * (1 + 0.03 * Math.sin(g * 20)); k.lineTo(sx + Math.cos(g) * rr, sy + Math.sin(g) * rr); } k.fill(); k.restore(); }); textura(k, 0, 0, W, H);
      });
      if (pesa > 0) { c.fillStyle = "rgba(84,104,150," + 0.52 * pesa + ")"; c.fillRect(0, 0, W, H); }

      /* sol colgado del hilo */
      var sx = W * (v ? 0.3 : 0.2) - pesa * (v ? 60 : 120), sy = (v ? 470 : q ? 235 : 245) + (v ? 215 * (1 - T.suave(e.kl(1, 0.9, 0))) : 0) + Math.sin(t * 1.1) * 5 - pesa * (v ? 60 : 40), bal = Math.sin(t * 0.9) * 0.035, rs = v ? 0.95 : q ? 0.72 : 1; c.save(); c.translate(sx, -60); c.rotate(bal); c.translate(-sx, 60);
      hilo(c, sx, -80, sy - 60); var ray = function (n, r1, r2, g) { return function (k) { for (var i = 0; i < n * 2; i++) { var a = (i / (n * 2)) * TAU + g, r = i % 2 ? r1 : r2; k[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } k.closePath(); }; };
      pega(c, pieza("sol1", 330, 330, ray(16, 116, 160, 0), T.mezcla(ac, "#e8703a", 0.45), 1), sx, sy, t * 0.12, rs); pega(c, pieza("sol2", 270, 270, ray(12, 98, 130, 0.2), T.mezcla(ac, "#e8703a", 0.15), 0.6), sx, sy, -t * 0.16, rs); pega(c, pieza("sol3", 190, 190, T.C(0, 0, 88), T.mezcla(ac, "#ffffff", 0.18), 0.6), sx, sy, 0, rs); pega(c, pieza("sol4", 130, 130, T.C(0, 0, 58), T.mezcla(ac, "#ffffff", 0.45), 0.35), sx, sy, 0, rs); c.restore();

      /* sierras y costa a la derecha */
      var ax = v ? W * 0.72 : W * 0.79, sm = v ? 0.86 : q ? 0.72 : 1; [["#8fb8b0", 620, 330, -60, 1.3], ["#6aa79c", 640, 260, 60, 4.2]].forEach(function (m, j) { pega(c, pieza("sierra" + j, m[1], m[2], function (k) { var w = m[1], h = m[2]; k.moveTo(-w / 2, h / 2); [[-0.36, 0.1], [-0.24, -0.2], [-0.12, 0.02], [0.04, -0.5], [0.16, -0.16], [0.26, -0.3], [0.5, 0.36]].forEach(function (p) { k.lineTo(p[0] * w, p[1] * h); }); k.lineTo(w / 2, h / 2); k.closePath(); }, m[0], 0.9), ax + m[3] * sm + par * 3 * (j + 1), mar - 40 * sm + j * 40, 0, sm); });

      /* nubes: dos chicas llegan de los costados y con el vapor arman la grande */
      var nx = W * (v ? 0.56 : 0.6), ny = cie + (v ? 30 : 8), en = T.rebote(T.clamp(junta * 1.15)), B1 = nube([[-150, 40, 62], [-70, -8, 84], [40, -38, 100], [140, 6, 76], [190, 44, 58]]), B2 = nube([[-160, 34, 54], [-80, 0, 74], [30, -18, 84], [120, 14, 66], [180, 38, 50]]), B3 = nube([[-110, 26, 42], [-40, 2, 58], [46, -4, 62], [118, 26, 44]]);
      var CL = ["#c9d3dc", "#e2e6e6", "#fbf7ec"], OS = ["#4f5f8c", "#7584ae", "#aab6d3"], nub = function (cl, w, h, f, n, so, x, y, s) { if (pesa < 1) pega(c, pieza(cl, w, h, f, CL[n], so), x, y, 0, s); if (pesa > 0) pega(c, pieza(cl, w, h, f, OS[n], so), x, y, 0, s, s, pesa); };
      var es = (v ? 0.98 : q ? 0.8 : 0.96) * T.lerp(0, 1, en) * (1 + 0.1 * pesa), llego = function (k) { return T.lerp(1, 0, T.suave(junta)); }, hx = Math.sin(t * 0.8) * 6;
      if (e.i === 0) { /* las nubes cargadas quedan listas de entrada */ pieza("nubeA", 500, 290, B1, OS[0], 1.1); pieza("nubeB", 480, 250, B2, OS[1], 0.9); pieza("nubeD", 340, 180, B3, OS[2], 0.8); pieza("nubeC0", 340, 180, B3, OS[1], 0.9); pieza("nubeC1", 340, 180, B3, OS[2], 0.9); }
      if (en > 0.02) { hilo(c, nx - 120 * es, -20, ny - 20); hilo(c, nx + 120 * es, -20, ny - 20); nub("nubeA", 500, 290, B1, 0, 1.1, nx + hx * 0.4, ny - 14 * es, es * 1.06); }
      [[-1, 0.62, -26], [1, 0.55, 40]].forEach(function (s, j) { var d = T.lerp(j ? (v ? 330 : q ? 330 : 520) : 1150, v ? 120 : 150, T.suave(junta)) * (q ? 0.8 : 1), xx = nx + s[0] * d + hx * s[0], yy = ny + s[2] * T.lerp(1.6, 0.5, junta) + (e.i < 2 ? 0 : 0); if (e.i === 0 || e.i === 1 || junta < 1 || true) { hilo(c, xx, -20, yy); nub("nubeC" + j, 340, 180, B3, j + 1, 0.9, xx, yy, s[1] * (v ? 1.15 : 1.35) * (q ? 0.8 : 1)); } });
      if (en > 0.02) { nub("nubeB", 480, 250, B2, 1, 0.9, nx - 20 - hx * 0.5, ny + 26 * es, es); nub("nubeD", 340, 180, B3, 2, 0.8, nx + 30 + hx, ny + 52 * es, es * 1.02); }

      /* mar: olas recortadas que se cruzan; entre capa y capa sale el vapor */
      var OL = [["#7fc0b4", 60, 150, 0], ["#5fae9f", 66, 176, 1], [VERDE, 72, 200, 2], ["#37708a", 78, 216, 3], [AZUL, 82, 236, 4]], hs = v ? 74 : q ? 48 : 52;
      OL.forEach(function (o, j) {
        var ww = W + 640, hh = 420, y = mar + j * hs + Math.sin(t * 1.3 + j * 1.1) * 7, x = W / 2 + Math.sin(t * 0.55 + j * 1.9) * 60 * (j % 2 ? 1 : -1);
        if (j === 2) { /* barquito de papel */ var bx = W * (v ? 0.24 : 0.36) + Math.sin(t * 0.4) * 40, by = y - (v ? 34 : 30); c.save(); c.translate(bx, by); c.rotate(Math.sin(t * 1.3 + 1) * 0.08); var eb = v ? 1 : q ? 0.75 : 0.95; pega(c, pieza("vela", 110, 100, T.P([-4, -50, 44, 38, -4, 38]), "#fffaf0", 0.6), 0, -44 * eb, 0, eb); pega(c, pieza("vela2", 80, 80, T.P([0, -38, 0, 34, -34, 34]), T.mezcla(ac, "#ffffff", 0.2), 0.6), -12 * eb, -42 * eb, 0, eb); pega(c, pieza("casco", 170, 60, T.P([-84, -26, 84, -26, 52, 28, -52, 28]), "#d9534a", 0.8), 0, 22 * eb, 0, eb); c.restore(); }
        pega(c, pieza("ola" + j, ww, hh, ola(o[1] * (v ? 1 : 0.86), o[2], 0, ww, hh), o[0], 1, 1), x, y + hh / 2, 0);
        if (sinV > 0 && j < 4) { var vs = v ? [[0.16, 0.9], [0.4, 1], [0.62, 0.8], [0.84, 0.95]] : [[0.1, 0.8], [0.27, 1], [0.45, 0.85], [0.58, 1]], s = vs[j]; c.save(); c.globalAlpha = sinV; vapor(c, W * s[0], y + 34, (v ? 440 : q ? 250 : 270) * s[1], T.clamp(sube * 1.25 - j * 0.07), t, j * 1.7, ["#ffffff", "#dff0ec", "#ffffff", "#dff0ec"][j], "#a9d6cd"); c.restore(); }
      });

      /* gotas en hilos: bajan con peso, tironean y vuelven a salir */
      if (cae > 0.15) {
        var n = v ? 9 : q ? 9 : 13, an = (v ? 460 : q ? 400 : 600); for (i = 0; i < n; i++) { var gx = nx + (i / (n - 1) - 0.5) * an, ci = (cae - 0.15 - A(i * 3) * 0.55) / 1.15, fin = piso - (v ? 165 : q ? 95 : 96) - A(i + 4) * (v ? 110 : 74), y0 = ny + 70 * es; if (ci <= 0) continue; var f = ci < 1 ? ci * ci : 1 + Math.sin((ci - 1) * 9) * 0.035 * Math.exp(-(ci - 1) * 2.2), gy = T.lerp(y0, fin, f), tam = (0.8 + A(i + 7) * 0.5) * (v ? 1.3 : q ? 0.95 : 1.2); hilo(c, gx, y0, gy - 34 * tam); pega(c, pieza("gota" + (i % 3), 50, 90, gota(22), ["#5f8fc4", "#86b4dc", "#3f5f9c"][i % 3], 0.7), gx, gy, Math.sin(t * 3 + i) * 0.05, tam); }
        if (en > 0.02) nub("nubeD", 340, 180, B3, 2, 0.8, nx + 30 + hx, ny + 52 * es, es * 1.02);
      }

      /* orilla con la planta que se despliega */
      var oy = piso - (v ? 60 : q ? 40 : 44), px = W * (v ? 0.62 : 0.66); var kp = T.suave(e.kl(3, 0.8, 0.5)), ho = 460;
      ho = v ? 640 : 460; pega(c, pieza("orilla2", W + 200, ho, loma(W + 200, ho, 90, 3.1), "#8fae5c", 1, 1), W / 2 + par * 6, oy + ho / 2 - 44, 0); 
      if (crece > 0) {
        var kk = T.rebote(T.clamp(crece * 1.2)), alto = (v ? 250 : q ? 150 : 165) * kk, g = Math.sin(t * 1.8) * 0.04, pasto = function (x, y, r, l, a, col, k) { if (k <= 0) return; pega(c, pieza("hoja" + col + l, l, a * 1.2, hojita(l, a), col, 0.7), x + Math.cos(r) * l * 0.5 * k, y + Math.sin(r) * l * 0.5 * k, r, k, k * (0.35 + 0.65 * k)); };
        c.save(); c.translate(px, oy - 6); c.rotate(g); c.translate(-px, -(oy - 6)); var y1 = oy - 6; T.L(c, [px + 8, y1 + 30, px - 14, y1 - alto * 0.5, px + 12, y1 - alto + 8], "rgba(24,16,30,.2)", 15); T.L(c, [px, y1 + 30, px - 22, y1 - alto * 0.5, px + 4, y1 - alto], "#3f7a4c", 14); T.L(c, [px - 3, y1 + 30, px - 25, y1 - alto * 0.5, px + 1, y1 - alto], "rgba(255,255,255,.35)", 3);
        [[0.28, 0.35, 120, "#5fa35a"], [0.42, PI - 0.4, 130, "#4b8c50"], [0.62, 0.1 - 0.6, 110, "#7dbb63"], [0.74, PI + 0.55, 104, "#5fa35a"]].forEach(function (h, j) { var ku = T.rebote(T.clamp(crece * 2.6 - 0.6 - j * 0.28)); pasto(px - 13 * Math.sin(h[0] * PI), y1 - alto * h[0], h[1] - (1 - ku) * (Math.cos(h[1]) > 0 ? 1.1 : -1.1), h[2] * (v ? 1.15 : q ? 0.75 : 0.95), 30, h[3], ku); });
        var kf = T.rebote(T.clamp(crece * 2.4 - 1.35)), ef = v ? 1.15 : q ? 0.8 : 1; if (kf > 0) { for (i = 0; i < 8; i++) { var a2 = (i / 8) * TAU; pega(c, pieza("petalo", 74, 40, hojita(70, 24), "#e8694c", 0.6), px + 4 + Math.cos(a2) * 34 * kf * ef, y1 - alto + Math.sin(a2) * 34 * kf * ef, a2, kf * ef); } pega(c, pieza("centro", 46, 46, T.C(0, 0, 21), ac, 0.5), px + 4, y1 - alto, 0, kf * ef); }
        c.restore();
      }
      pega(c, pieza("orilla", W + 200, ho, loma(W + 200, ho, 80, 8.4), "#c9883f", 1, 1), W / 2 - par * 8, oy + ho / 2 + 8, 0);
      /* pastitos recortados del frente */
      for (i = 0; i < (v ? 7 : 12); i++) { var gx2 = (i + 0.5) * W / (v ? 7 : 12) + (A(i) - 0.5) * 60; pega(c, pieza("mata" + (i % 2), 80, 70, function (k) { k.moveTo(-34, 35); [[-30, -8], [-18, 14], [-8, -34], [4, 10], [18, -22], [22, 16], [34, 0]].forEach(function (p) { k.lineTo(p[0], p[1]); }); k.lineTo(34, 35); k.closePath(); }, i % 2 ? "#5b8a4a" : "#79a653", 0.7), gx2, oy + 42 + A(i + 5) * 16, Math.sin(t * 1.6 + i) * 0.05, (v ? 1 : 0.85)); }

      /* marco del diorama: la caja vista de frente */
      e.capa("marco", function (k) { var g = v ? 26 : 30; k.save(); k.shadowColor = "rgba(20,10,20,.6)"; k.shadowBlur = 40 * e.px; k.shadowOffsetY = 12 * e.px; k.fillStyle = AZUL; k.beginPath(); k.rect(-60, -60, W + 120, H + 120); k.roundRect(g, g, W - g * 2, H - g * 2, 26); k.fill("evenodd"); k.restore(); k.save(); k.beginPath(); k.rect(0, 0, W, H); k.roundRect(g, g, W - g * 2, H - g * 2, 26); k.clip("evenodd"); textura(k, 0, 0, W, H); k.restore(); T.S(k, T.R(g, g, W - g * 2, H - g * 2, 26), "rgba(255,255,255,.65)", 3); });

      /* textos recortados */
      var COL = [AZUL, "#c9502f", "#2f7f70"]; if (e.i === 0 || e.desde(1) < 0.4) letras(c, e.titulo, { x: v ? W / 2 : W * 0.6, y: v ? 330 : q ? 200 : 235, w: v ? W * 0.82 : q ? W * 0.72 : W * 0.6, h: v ? 380 : q ? 230 : 290, max: v ? 138 : 138, fuente: FN, peso: 400, inter: 1.02 }, COL, e.i === 0 ? T.clamp((t - 0.05) / 0.95) : 1 - e.desde(1) / 0.4, 0.17);
      if (e.i === 0) return;
      var z = e.zTitulo; letras(c, e.titulo, { x: z.x, y: v ? 188 : z.y + 10, w: z.w * 0.94, h: z.h * 0.8, max: 56, fuente: FN, peso: 400 }, [AZUL], T.clamp(e.kl(1, 0.8, 0.4)), 0.26);
      z = e.zTexto; var kc = T.rebote(e.kl(e.i, 0.6, 0.05)), o = { x: z.x, y: z.y, w: z.w - 90, h: z.h * 0.84, max: 82, fuente: FN, peso: 400, inter: 1.06, color: AZUL }, b = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, o)); cinta(c, z.x, z.y, b.w + 96, b.h + (v ? 44 : 34), "#fff8e8", Math.max(0.02, kc)); if (kc > 0.5) { c.save(); c.globalAlpha = T.clamp((kc - 0.5) * 3); c.translate(z.x, 0); c.scale(T.clamp(kc, 0, 1.05), 1); c.translate(-z.x, 0); T.frase(c, e.txt, o); c.restore(); }
    }
  });
})();
