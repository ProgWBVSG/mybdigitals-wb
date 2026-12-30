/* Gráfico de diario · ¿Qué animal duerme más? Papel salmón, letra de imprenta y animales grabados a pluma. */
(function () {
  var T = MybMotor.T, SE = "Source Serif 4", SA = "Source Sans 3", PAPEL = "#fff1e5", TINTA = "#33302e", BORDO = "#990f3d", GRIS = "#a8a09a";
  /* el grabado se dibuja en una caja de 300 × 200 y se talla al tamaño en que se va a ver */

  /* volumen: relleno con luz de arriba a la izquierda (gris 0..255) */
  function vol(k, f, x, y, r, claro, oscuro) { var g = k.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.05, x, y, r * 1.12); g.addColorStop(0, gr(claro)); g.addColorStop(0.55, gr(claro * 0.55 + oscuro * 0.45)); g.addColorStop(1, gr(oscuro)); T.F(k, f, g); }
  function gr(v) { v = Math.round(v); return "rgb(" + v + "," + v + "," + v + ")"; }
  function pelo(k, x, y, rx, ry, a0, a1, n, l, v, s) { k.strokeStyle = gr(v); k.lineWidth = 1.6; for (var i = 0; i < n; i++) { var a = a0 + (a1 - a0) * (i / n) + (T.azar(s + i) - 0.5) * 0.1, q = l * (0.5 + T.azar(s + i * 3)); k.beginPath(); k.moveTo(x + Math.cos(a) * rx * 0.9, y + Math.sin(a) * ry * 0.9); k.lineTo(x + Math.cos(a + 0.12) * (rx + q), y + Math.sin(a + 0.12) * (ry + q)); k.stroke(); } }
  function linea(k, p, v, w) { T.L(k, p, gr(v), w); }

  var DIBUJO = {
    koala: function (k) {
      /* rama */
      k.lineCap = "round"; [[34, 70, 104], [24, 112, 150], [9, 175, 215]].forEach(function (q, i) { k.strokeStyle = gr(q[1] - 25); k.lineWidth = q[0]; k.beginPath(); k.moveTo(20, 186 - i * 4); k.bezierCurveTo(110, 168 - i * 4, 190, 176 - i * 4, 285, 150 - i * 4); k.stroke(); });
      k.strokeStyle = gr(95); k.lineWidth = 26; k.beginPath(); k.moveTo(232, 168); k.quadraticCurveTo(226, 90, 262, 10); k.stroke(); k.strokeStyle = gr(165); k.lineWidth = 12; k.beginPath(); k.moveTo(226, 160); k.quadraticCurveTo(220, 90, 256, 10); k.stroke();
      [[272, 30, 0.5], [286, 52, 0.9], [240, 20, 2.4], [30, 168, -2.2], [14, 158, -2.7]].forEach(function (h) { vol(k, T.E(h[0] + Math.cos(h[2]) * 16, h[1] + Math.sin(h[2]) * 16, 22, 7, h[2]), h[0], h[1], 34, 205, 70); });
      /* cuerpo, patas */
      vol(k, T.E(150, 128, 62, 50, 0.1), 146, 122, 66, 210, 60); pelo(k, 150, 128, 62, 50, 0, 6.28, 90, 7, 80, 3);
      vol(k, T.E(196, 146, 30, 20, -0.3), 196, 142, 32, 190, 60);
      vol(k, T.E(128, 156, 34, 18, 0.15), 126, 152, 36, 205, 70); vol(k, T.E(180, 118, 44, 16, 0.35), 178, 114, 44, 215, 80);
      for (var u = 0; u < 4; u++) { linea(k, [214 + u * 5, 128 + u * 4, 224 + u * 5, 136 + u * 4], 20, 3.4); linea(k, [104 + u * 7, 166 + u, 100 + u * 7, 177 + u], 20, 3.4); }
      /* cabeza apoyada */
      k.save(); k.translate(118, 82); k.rotate(-0.2);
      [-1, 1].forEach(function (l) { vol(k, T.C(l * 54, -30, 29), l * 54, -30, 31, 190, 60); pelo(k, l * 54, -30, 28, 28, 0, 6.28, 46, 10, 95, 9 + l); vol(k, T.E(l * 50, -25, 17, 18), l * 50, -24, 20, 250, 170); });
      vol(k, T.E(0, 0, 58, 49), 0, 0, 58, 235, 85); pelo(k, 0, 0, 57, 48, 0.2, 2.9, 60, 6, 110, 21);
      vol(k, T.E(0, 24, 26, 17), 0, 22, 27, 250, 150);
      vol(k, T.E(0, 6, 12.5, 20), 1, 6, 20, 95, 5); T.F(k, T.E(-4, -4, 3, 6), gr(170));
      [-1, 1].forEach(function (l) { linea(k, [l * 20, -5, l * 29, 5, l * 40, -5], 8, 4); linea(k, [l * 24, 0, l * 21, 5], 8, 2.4); linea(k, [l * 36, 0, l * 39, 5], 8, 2.4); });
      linea(k, [-10, 33, 0, 39, 11, 33], 30, 2.6); k.restore();
    },
    gato: function (k) {
      /* almohadón */
      vol(k, function (q) { q.moveTo(16, 158); q.bezierCurveTo(6, 128, 60, 138, 150, 138); q.bezierCurveTo(250, 138, 296, 128, 286, 160); q.bezierCurveTo(298, 196, 240, 190, 150, 190); q.bezierCurveTo(60, 190, 4, 196, 16, 158); }, 130, 150, 170, 245, 110);
      for (var j = 0; j < 9; j++) linea(k, [24 + j * 30, 188, 30 + j * 30, 178], 110, 2);
      vol(k, T.E(164, 104, 104, 58, 0.03), 150, 92, 104, 225, 55); pelo(k, 164, 104, 104, 58, 3, 6.6, 110, 5, 90, 5);
      /* rayas del lomo */
      for (var i = 0; i < 8; i++) { var a = -2.6 + i * 0.3, x = 164 + Math.cos(a) * 100, y = 104 + Math.sin(a) * 55; linea(k, [x, y, x + (164 - x) * 0.18, y + 18, x + (164 - x) * 0.3 + 6, y + 36], 45, 7 - Math.abs(i - 4) * 0.6); }
      vol(k, T.E(222, 122, 46, 38, -0.4), 214, 112, 50, 220, 60);
      /* cola que abraza */
      k.lineCap = "round"; [[27, 60], [19, 125], [8, 200]].forEach(function (q, n) { k.strokeStyle = gr(q[1]); k.lineWidth = q[0]; k.beginPath(); k.moveTo(256, 128 - n * 2); k.bezierCurveTo(262, 172 - n * 3, 170, 164 - n * 3, 118, 158 - n * 3); k.stroke(); });
      for (i = 0; i < 6; i++) linea(k, [132 + i * 20, 148, 136 + i * 20, 171], 45, 6);
      /* cabeza */
      k.save(); k.translate(82, 118); k.rotate(-0.12);
      [[-1, 34], [1, 34]].forEach(function (l) { vol(k, T.P([l[0] * 40, -8, l[0] * 34, -54, l[0] * 6, -30]), l[0] * 24, -28, 30, 190, 60); T.F(k, T.P([l[0] * 33, -20, l[0] * 31, -43, l[0] * 16, -29]), gr(225)); });
      vol(k, T.E(0, 0, 46, 37), 0, -2, 46, 240, 85); vol(k, T.E(-9, 15, 15, 11), -10, 14, 15, 255, 190); vol(k, T.E(9, 15, 15, 11), 8, 14, 15, 255, 190);
      [-1, 0, 1].forEach(function (q) { linea(k, [q * 9, -33, q * 7, -18], 40, 5); }); [-1, 1].forEach(function (l) { linea(k, [l * 13, -3, l * 22, 7, l * 32, -4], 8, 4); linea(k, [l * 38, 8, l * 46, 5], 55, 4); [0, 1, 2].forEach(function (b) { linea(k, [l * 16, 14 + b * 3, l * 58, 8 + b * 8], 20, 1.4); }); });
      T.F(k, T.P([-6, 5, 6, 5, 0, 12]), gr(10)); linea(k, [0, 12, 0, 16], 15, 2); linea(k, [-9, 19, -4, 22, 0, 16], 15, 2.2); linea(k, [9, 19, 4, 22, 0, 16], 15, 2.2); k.restore();
      vol(k, T.E(112, 156, 26, 11, 0.1), 108, 152, 26, 250, 120); linea(k, [92, 154, 92, 162], 40, 2); linea(k, [101, 156, 101, 164], 40, 2);
    },
    elefante: function (k) {
      /* piso con pasto */
      for (var i = 0; i < 70; i++) { var x = 8 + i * 4.1, y = 188 + T.azar(i) * 5; linea(k, [x, y, x + (T.azar(i + 9) - 0.5) * 10, y - 5 - T.azar(i + 4) * 12], 70, 1.7); }
      T.F(k, T.E(160, 190, 118, 7), gr(120));
      /* patas de atrás, cuerpo, patas de adelante */
      [[128, 0], [216, 0]].forEach(function (p) { vol(k, T.R(p[0], 110, 30, 78, 8), p[0] + 14, 130, 50, 130, 35); });
      linea(k, [262, 78, 280, 100, 272, 138], 60, 4); for (i = 0; i < 5; i++) linea(k, [272, 136, 266 + i * 3, 150], 20, 2);
      vol(k, function (q) { q.moveTo(100, 60); q.bezierCurveTo(140, 24, 214, 22, 248, 52); q.bezierCurveTo(282, 84, 268, 140, 240, 146); q.bezierCurveTo(200, 156, 150, 158, 116, 140); q.closePath(); }, 176, 74, 96, 225, 50);
      [[106, 0], [234, 1]].forEach(function (p) { vol(k, function (q) { q.moveTo(p[0] - 6, 110); q.lineTo(p[0] - 1, 184); q.quadraticCurveTo(p[0] + 16, 192, p[0] + 33, 184); q.lineTo(p[0] + 36, 110); q.closePath(); }, p[0] + 10, 126, 62, 205, 60); for (i = 0; i < 3; i++) T.F(k, T.E(p[0] + 5 + i * 11, 184, 4.6, 4), gr(245)); for (i = 0; i < 4; i++) linea(k, [p[0] + 2, 132 + i * 9, p[0] + 14, 136 + i * 9, p[0] + 28, 131 + i * 9], 70, 1.6); });
      /* cabeza, trompa, colmillo, oreja */
      k.lineCap = "round"; k.lineJoin = "round"; for (i = 0; i < 26; i++) { var a = i / 25, px = T.bz(58, 22, 40, a), py = T.bz(88, 128, 186, a), r = 20 - a * 13; vol(k, T.C(px, py, r), px, py, r * 1.1, 215 - i, 60); if (i % 2) linea(k, [px - r * 0.8, py + 1, px, py + 4, px + r * 0.7, py], 75, 1.6); }
      vol(k, T.E(80, 72, 41, 42, 0.2), 74, 62, 46, 235, 65);
      T.F(k, function (q) { q.moveTo(64, 104); q.quadraticCurveTo(48, 128, 24, 122); q.quadraticCurveTo(50, 140, 76, 110); q.closePath(); }, gr(255)); linea(k, [66, 106, 50, 131, 26, 123], 60, 1.8);
      vol(k, function (q) { q.moveTo(96, 40); q.bezierCurveTo(132, 18, 164, 44, 158, 82); q.bezierCurveTo(154, 116, 132, 128, 120, 116); q.bezierCurveTo(104, 104, 92, 84, 96, 40); }, 122, 66, 58, 215, 70);
      linea(k, [96, 42, 90, 80, 118, 114], 30, 3); [0, 1, 2].forEach(function (b) { linea(k, [104 + b * 12, 48, 116 + b * 12, 72, 120 + b * 9, 100], 120, 1.6); });
      linea(k, [60, 71, 67, 77, 75, 70], 8, 3.6); [0, 1].forEach(function (b) { linea(k, [56, 62 - b * 5, 67, 57 - b * 6, 78, 63 - b * 5], 90, 1.5); });
      linea(k, [150, 60, 170, 52, 188, 58], 110, 1.4); linea(k, [170, 96, 196, 90, 214, 100], 110, 1.4);
    }
  };
  /* grabado: renglones de tinta que se curvan con el volumen y engordan en la sombra, más el contorno */
  function grabado(id, px) {
    px = Math.round(px / 20) * 20; var paso = T.clamp(px / 125, 3.4, 6.2);
    return T.hacer("grafico-" + id, px, px * 2 / 3, function (k, w, h) {
      var n = T.lienzo(w, h), q = n.getContext("2d", { willReadFrequently: true }); q.scale(w / 300, h / 200); q.translate(150, 100); q.scale(0.93, 0.93); q.translate(-154, -98); DIBUJO[id](q);
      var d = q.getImageData(0, 0, w, h), a = d.data, o = k.createImageData(w, h), b = o.data, L = new Float32Array(w * h), A = new Float32Array(w * h);
      for (var i = 0; i < L.length; i++) { A[i] = a[i * 4 + 3] / 255; L[i] = A[i] * (a[i * 4] / 255) + 1 - A[i]; }
      for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) {
        i = y * w + x; var l = L[i], os = 1 - l, tinta = 0;
        var gx = L[i + 1] - L[i - 1], gy = L[i + w] - L[i - w], borde = Math.hypot(gx, gy) + Math.abs(A[i + 1] - A[i - 1]) + Math.abs(A[i + w] - A[i - w]);
        if (A[i] > 0.02 && os > 0.03) {
          var f = (y * 0.94 + x * 0.34 + l * 7.4 * paso) / paso, m = Math.abs(f - Math.floor(f) - 0.5) * 2; tinta = T.clamp((os * 1.08 - m) * 3 + 0.5);
          if (os > 0.55) { f = (y * 0.5 - x * 0.87 + l * 3.2 * paso) / paso; m = Math.abs(f - Math.floor(f) - 0.5) * 2; tinta = Math.max(tinta, T.clamp(((os - 0.5) * 1.5 - m) * 3 + 0.5)); }
          if (os > 0.9) tinta = 1;
        }
        tinta = Math.max(tinta, T.clamp((borde - 0.22) * 3)) * (0.86 + 0.14 * T.azar(i));
        b[i * 4] = 51; b[i * 4 + 1] = 48; b[i * 4 + 2] = 46; b[i * 4 + 3] = tinta * 255;
      }
      k.putImageData(o, 0, 0);
    });
  }
  /* dibujo con la respiración del que duerme: la mitad de arriba se infla */
  function animal(c, id, x, y, w, t, px) { var g = grabado(id, px), h = w * 2 / 3, s = 1 + Math.sin(t * 1.9) * 0.014 + 0.014; c.drawImage(g, x, y - h * (s - 1), w, h * s); }

  function anotacion(c, s, x, y, tam, color, k, ali) { c.save(); c.globalAlpha *= T.clamp(k * 3); T.revelar(c, ali === "right" ? x - 700 : x - 10, y - tam, 710, tam * 2, k, function () { T.texto(c, s, x, y, tam, SE, color, 600, ali || "left", true); }); c.restore(); }

  var FILAS = [["koala", "Koala", 20], ["gato", "Gato", 13], ["elefante", "Elefante", 2]];

  MybMotor.registrar("grafico", {
    fuentes: [SE, SA],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, mar = V ? 60 : Q ? 50 : 100, bordo = e.ac(BORDO), t = e.t;
      e.capa("papel", function (k) {
        k.fillStyle = PAPEL; k.fillRect(0, 0, W, H);
        for (var i = 0; i < 2600; i++) { k.fillStyle = i % 3 ? "rgba(120,84,60,.05)" : "rgba(255,255,255,.5)"; var x = T.azar(i) * W, y = T.azar(i + 0.5) * H; k.fillRect(x, y, 1 + T.azar(i + 0.2) * 7, 1.1); }
        /* lo impreso del otro lado, apenas */
        k.save(); k.globalAlpha = 0.035; k.fillStyle = TINTA; for (var col = 0; col < 5; col++) for (var r = 0; r < 60; r++) if (T.azar(r + col * 77) > 0.08) k.fillRect(W * (0.05 + col * 0.19), 30 + r * 26, W * 0.165 * (r % 9 === 8 ? 0.5 : 1), 9); k.restore();
        k.fillStyle = T.lin(k, 0, H / 2 - 26, 0, H / 2 + 26, ["rgba(120,80,60,0)", "rgba(120,80,60,.07)", "rgba(255,255,255,.35)", "rgba(255,255,255,0)"]); k.fillRect(0, H / 2 - 26, W, 52);
      });
      var pasa = T.suave(e.kl(1, 0.9)), topY = V ? 140 : Q ? 34 : 38;
      /* filete de arriba con su taco */
      var fil = e.k(0, 0.8); c.fillStyle = TINTA; c.fillRect(mar, topY, (W - mar * 2) * fil, 2.5); c.fillStyle = bordo; c.fillRect(mar, topY, 92 * fil, 11);

      /* cuadrícula y filas */
      var g = { x0: V ? 288 : Q ? 270 : 372, x1: W - mar - 6, y0: V ? 380 : Q ? 178 : 176, paso: V ? 236 : Q ? 158 : 166, bar: V ? 104 : Q ? 70 : 82, ani: V ? 214 : Q ? 200 : 236 };
      var hx = function (h) { return g.x0 + (g.x1 - g.x0) * h / 24; }, base = g.y0 + g.paso * 3 - (V ? 40 : 22);
      if (pasa > 0) {
        c.save(); c.globalAlpha = pasa;
        [0, 6, 12, 18, 24].forEach(function (h, i) {
          var k = T.sal(T.clamp(pasa * 2 - i * 0.2)), x = hx(h), media = h === 12 && e.i === 2; c.fillStyle = h ? "rgba(51,48,46,.22)" : TINTA;
          if (media) { c.fillStyle = bordo; for (var y = g.y0 - 12; y < base; y += 16) c.fillRect(x - 1.5, y, 3, 9); } else c.fillRect(x - (h ? 0.75 : 1.5), g.y0 - 12, h ? 1.5 : 3, (base - g.y0 + 12) * k);
          T.texto(c, h + (h === 24 ? " horas" : ""), h === 24 ? x : x, base + 24, 28, SA, media ? bordo : "#66605c", 600, h === 24 ? "right" : "center");
        });
        c.restore();
      }
      FILAS.forEach(function (f, i) {
        var y = g.y0 + i * g.paso, cy = y + (V ? 74 : g.bar / 2 + 8), n = i + 1, kk = i === 0 ? pasa : T.suave(e.kl(1, 0.7, 0.5 + i * 0.25)), aw = g.ani, ah = aw * 2 / 3, ax = mar - 4, ay = V ? cy - ah / 2 : cy - ah / 2 - 2;
        /* el koala es la tapa del título y después ocupa su fila */
        if (i === 0) { var gw = V ? 780 : Q ? 580 : 790, gx = V ? 70 : W - gw - (Q ? 24 : 40), gy = V ? 720 : Q ? 470 : 330, en = e.k(0, 0.9, 0.1); c.save(); c.globalAlpha = en; animal(c, f[0], T.lerp(gx, ax, pasa), T.lerp(gy + (1 - en) * 30, ay, pasa), T.lerp(gw, aw, pasa), t, (pasa < 0.6 ? gw : aw) * e.px); c.restore(); }
        else { c.save(); c.globalAlpha = kk * (e.i < n ? 0.42 : 1); animal(c, f[0], ax, ay, aw, t + i * 1.1, aw * e.px); c.restore(); }
        if (kk <= 0) return;
        var crece = e.kl(n, 1.5, 0.35), horas = f[2] * T.suave(crece), activa = e.i === n, col = activa ? 1 : 0;
        if (activa) col = Math.min(1, e.kl(n, 0.4) * 2); else if (e.i > n) col = 1 - e.kl(n + 1, 0.4);
        /* riel del día y barra: un bloque por hora */
        c.save(); c.globalAlpha = kk; c.fillStyle = "rgba(51,48,46,.055)"; c.fillRect(g.x0 + 2, cy - g.bar / 2, g.x1 - g.x0 - 2, g.bar); c.restore();
        var an = (g.x1 - g.x0) / 24, bw = an * horas, color = T.mezcla(GRIS, bordo, col);
        if (horas > 0) {
          c.fillStyle = color; c.fillRect(g.x0 + 2, cy - g.bar / 2, bw - 2, g.bar);
          c.save(); c.beginPath(); c.rect(g.x0 + 2, cy - g.bar / 2, bw - 2, g.bar); c.clip(); c.strokeStyle = "rgba(255,241,229," + (0.5 - col * 0.36) + ")"; c.lineWidth = 1.6; c.beginPath(); for (var d = -g.bar; d < bw; d += 9) { c.moveTo(g.x0 + d, cy + g.bar / 2); c.lineTo(g.x0 + d + g.bar, cy - g.bar / 2); } c.stroke(); c.restore();
          c.fillStyle = PAPEL; for (var h = 1; h < horas; h++) c.fillRect(hx(h) - 1.2, cy - g.bar / 2, 2.4, g.bar);
          var num = String(Math.max(1, Math.round(horas))), nt = g.bar * (V ? 0.72 : 0.86), dentro = f[2] > 6;
          if (dentro) { var ln = nt * (num.length * 0.56) + 12; c.fillStyle = color; c.fillRect(g.x0 + bw - 16 - ln + 6, cy - nt * 0.42, ln, nt * 0.84); }
          T.texto(c, num, dentro ? g.x0 + bw - 16 : g.x0 + bw + 16, cy + 2, nt, SE, dentro ? PAPEL : T.mezcla("#66605c", bordo, col), 700, dentro ? "right" : "left");
        }
        c.save(); c.globalAlpha = kk * (e.i < n ? 0.5 : 1); T.texto(c, f[1], g.x0 + 4, cy - g.bar / 2 - (V ? 24 : 18), V ? 34 : 30, SA, activa ? TINTA : "#66605c", 600, "left"); c.restore();
      });

      /* notas al margen */
      var cyG = g.y0 + g.paso + (V ? 74 : g.bar / 2 + 8), cyE = g.y0 + g.paso * 2 + (V ? 74 : g.bar / 2 + 8), nt = V ? 33 : Q ? 30 : 36;
      if (e.i === 2) {
        var kn = e.kl(2, 0.9, 1.9), x12 = hx(12), xn = hx(13) + (V ? 34 : 70), ay2 = cyG - g.bar / 2 - 18;
        if (V || Q) { anotacion(c, "más de", xn, cyG - 20, nt, bordo, kn * 1.6); anotacion(c, "medio día", xn, cyG + 18, nt, bordo, kn * 1.6 - 0.5); } else anotacion(c, "más de medio día", xn, cyG + 4, nt, bordo, kn);
        if (kn > 0) { c.strokeStyle = bordo; c.lineWidth = 3; T.trazar(c, T.pCirculo(hx(12.02), base + 24, 34, 24, 40, -2), kn); c.stroke(); var fl = [], sx = xn + 60, sy = cyG + (V || Q ? 44 : 30); for (var i = 0; i <= 16; i++) fl.push(T.bz(sx, sx - 6, hx(12) + 42, i / 16), T.bz(sy, base + 6, base + 16, i / 16)); T.trazar(c, fl, kn * 1.4 - 0.4); c.stroke(); if (kn > 0.97) { T.L(c, [hx(12) + 42, base + 16, hx(12) + 58, base + 6], bordo, 3); T.L(c, [hx(12) + 42, base + 16, hx(12) + 60, base + 22], bordo, 3); } }
      }
      if (e.i === 3) {
        var kl = T.suave(e.kl(3, 1, 1.7)), a = hx(2) + (V ? 62 : 76), b = T.lerp(a, hx(20), kl), yb = cyE + (V ? 22 : Q ? 20 : 12), yt = yb - 24;
        if (kl > 0) {
          c.strokeStyle = TINTA; c.lineWidth = 3; var m = (a + b) / 2, r = Math.min(14, (b - a) / 4); c.beginPath(); c.moveTo(a, yb + 22); c.quadraticCurveTo(a, yb, a + r, yb); c.lineTo(m - r, yb); c.quadraticCurveTo(m, yb, m, yt); c.quadraticCurveTo(m, yb, m + r, yb); c.lineTo(b - r, yb); c.quadraticCurveTo(b, yb, b, yb + 22); c.stroke();
          c.globalAlpha = kl; c.strokeStyle = bordo; c.lineWidth = 2.5; c.setLineDash([3, 9]); c.beginPath(); c.moveTo(hx(20), g.y0 + (V ? 74 : g.bar / 2 + 8) + g.bar / 2 + 6); c.lineTo(hx(20), T.lerp(g.y0 + 100, yb + 10, kl)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
          var kt = e.kl(3, 0.8, 2.3); c.save(); c.globalAlpha = kt; if (V || Q) { T.texto(c, "lo que el koala", (a + hx(20)) / 2, yt - (V ? 52 : 44), nt, SE, TINTA, 600, "center", true); T.texto(c, "duerme de más", (a + hx(20)) / 2, yt - 16, nt, SE, TINTA, 600, "center", true); } else T.texto(c, "lo que el koala duerme de más", (a + hx(20)) / 2, yt - 18, nt, SE, TINTA, 600, "center", true); c.restore();
        }
      }

      /* textos: titular de tapa, después titular de sección con su bajada */
      if (pasa < 1) {
        var kt0 = e.k(0, 0.6), ot = V ? { x: 450, y: 440, w: 780, h: 440, max: 132 } : Q ? { x: 450, y: 250, w: 800, h: 330, max: 124 } : { x: 100 + 325, y: 390, w: 650, h: 520, max: 150 };
        c.save(); c.globalAlpha = kt0 * (1 - T.clamp(pasa * 2.5)); c.translate(0, -pasa * 120); var bt = T.frase(c, e.titulo, Object.assign(ot, { fuente: SE, peso: 700, inter: 1.04, color: TINTA, alinear: "left" })); c.fillStyle = bordo; c.fillRect(bt.x, bt.y + bt.h + 22, 150 * e.k(0, 0.7, 0.3), 9); c.restore();
      }
      if (e.i > 0) {
        c.save(); c.globalAlpha = e.k(1, 0.6, 0.4); T.frase(c, e.titulo, { x: W / 2, y: topY + (V ? 62 : 54), w: W - mar * 2, h: 62, max: V ? 54 : 52, fuente: SE, peso: 700, color: TINTA, alinear: "left" }); c.restore();
        var k3 = e.k(e.i, 0.5, 0.1), yb3 = V ? 1150 : Q ? 738 : 752, hz = V ? 220 : Q ? 140 : 124;
        c.fillStyle = TINTA; c.fillRect(mar, yb3 - 8, W - mar * 2, 2); c.fillStyle = bordo; c.fillRect(mar, yb3 - 8, (W - mar * 2) * e.kl(e.i, e.dur), 5);
        c.save(); c.beginPath(); c.rect(0, yb3, W, hz + 20); c.clip(); c.globalAlpha = k3; T.frase(c, e.txt, { x: W / 2, y: yb3 + hz / 2 + 4 + (1 - k3) * 50, w: W - mar * 2, h: hz, max: V ? 88 : Q ? 66 : 80, fuente: SE, peso: 600, inter: 1.1, color: TINTA, alinear: "left" }); c.restore();
      }
    }
  });
})();
