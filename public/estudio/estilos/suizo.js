/* Afiche suizo · ¿Para qué sirve una grilla? */
(function () {
  var T = MybMotor.T, FN = "Inter Tight", NEGRO = "#0f0f0f", PAPEL = "#f4f2ee";
  var VOCES = [["Columna", "Franja donde se apoya el texto."], ["Medianil", "Aire entre dos columnas."], ["Margen", "Borde que rodea la hoja."]];
  var firme = function (k) { k = T.clamp(k); return 1 - Math.pow(1 - k, 5); };

  function grano(n) { return T.hacer("suizo-grano", 512, 512, function (k, w, h) { var d = k.createImageData(w, h); for (var i = 0; i < d.data.length; i += 4) { var v = T.azar(i * 0.37), p = 0.5; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0; d.data[i + 3] = (Math.abs(v - 0.5) * 2) * (n + p * n); } k.putImageData(d, 0, 0); }); }
  /* módulo de cuartos de círculo: cada anillo es el doble de grueso que el anterior */
  function modulo(c, x, y, l, giro, color) {
    c.save(); c.translate(x + l / 2, y + l / 2); c.rotate(giro); c.translate(-l / 2, -l / 2); c.beginPath(); c.rect(-0.8, -0.8, l + 1.6, l + 1.6); c.clip();
    c.strokeStyle = color; c.lineCap = "butt"; var r = l, g = l * 0.27;
    for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(0, 0, r - g / 2, -0.03, Math.PI / 2 + 0.03); c.lineWidth = g; c.stroke(); r -= g * 1.42; g *= 0.56; }
    c.restore();
  }
  function disco(c, x, y, r, t, rojo, arcos) {
    T.F(c, T.C(x, y, r), rojo);
    if (arcos <= 0) return;
    c.save(); c.beginPath(); c.arc(x, y, r + 1, 0, T.TAU); c.clip(); c.lineCap = "butt"; c.strokeStyle = PAPEL;
    [[0.86, 0.02, 1.9, 0.5], [0.7, 0.045, 1.2, -0.34], [0.5, 0.09, 2.4, 0.22], [0.24, 0.17, 1.5, -0.5]].forEach(function (a, i) { c.beginPath(); c.arc(x, y, r * a[0], t * a[3] + i * 1.7, t * a[3] + i * 1.7 + a[2] * arcos); c.lineWidth = r * a[1]; c.stroke(); });
    c.restore();
  }
  function izquierda(c, txt, x, yBase, w, h, max, color, peso, inter, sube) { /* bloque apoyado abajo a la izquierda */
    var o = { x: x + w / 2, y: yBase - h / 2, w: w, h: h, max: max, fuente: FN, peso: peso || 800, inter: inter || 0.98, alinear: "left", color: color };
    c.letterSpacing = (-max * (max > 120 ? 0.035 : max > 56 ? 0.012 : 0)).toFixed(1) + "px"; var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)); o.y = yBase - b.h / 2;
    if (sube === undefined) T.frase(c, txt, o);
    else b.lineas.forEach(function (l, i) { var paso = b.h / b.lineas.length, y = yBase - b.h + paso * i, k = firme(sube * 1.6 - i * 0.22); c.save(); c.beginPath(); c.rect(x - 20, y - paso * 0.02, w + 60, paso * 1.1); c.clip(); T.texto(c, l, x, y + paso / 2 + (1 - k) * paso * 1.15, b.tam, FN, color, peso || 800, "left"); c.restore(); });
    c.letterSpacing = "0px"; return b;
  }

  MybMotor.registrar("suizo", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, rojo = e.ac("#e30613"), m = V ? 60 : Q ? 50 : 64, g = V || Q ? 14 : 20, cw = (e.W - 2 * m - 11 * g) / 12;
      var X = function (n) { return m + n * (cw + g); }, A = function (n) { return n * cw + (n - 1) * g; }, t = e.t;
      c.fillStyle = PAPEL; c.fillRect(0, 0, e.W, e.H);
      var arriba = V ? 150 : Q ? 34 : 34, y0 = V ? 316 : Q ? 172 : 180, y1 = V ? 1110 : Q ? 650 : 664, base = V ? 1395 : Q ? 862 : 858;
      var d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);

      /* ── columnas: caen macizas y se afinan hasta quedar en guías ── */
      if (d1 > 0) {
        var fino = T.suave((d1 - 1.0) / 0.9), vuelo = 1 - T.suave((d3 - 0.3) / 0.9);
        for (var i = 0; i < 12; i++) {
          var cae = firme((d1 - i * 0.05) / 0.75), techo = y0 - 40, piso = y1 + 20, alto = (piso - techo) * cae, sub = firme((d3 - i * 0.045) / 0.7);
          c.save(); c.beginPath(); c.rect(0, techo + (piso - techo) * sub, e.W, piso); c.clip();
          c.fillStyle = rojo; c.globalAlpha = T.lerp(1, 0.09, fino); c.fillRect(X(i), techo, cw, alto); c.globalAlpha = 1;
          if (fino > 0) { c.globalAlpha = fino; c.fillRect(X(i), techo, 2.4, alto); c.fillRect(X(i) + cw - 2.4, techo, 2.4, alto); }
          c.restore();
          if (!V && !Q || i % 1 === 0) { c.globalAlpha = T.clamp((d1 - 0.4 - i * 0.05) / 0.2) * vuelo; T.texto(c, String(i + 1), X(i) + (fino > 0.5 ? 6 : 6), techo - 20, 27, FN, rojo, 800, "left"); c.globalAlpha = 1; }
        }
        /* ancho de la columna: se mide una sola */
        if (e.i === 1 && d1 > 1.9) { [[0, 3], [3, 4], [7, 5]].forEach(function (z, j) { var km = firme((d1 - 1.9 - j * 0.3) / 0.45), yy = y0 + (y1 - y0) * (0.2 + j * 0.31), xx = X(z[0]), an = A(z[1]); if (km <= 0) return; c.fillStyle = j === 2 ? rojo : NEGRO; c.fillRect(xx, yy, an * km, V || Q ? 74 : 96); c.globalAlpha = T.clamp((d1 - 2.1 - j * 0.3) / 0.25); T.texto(c, V || Q ? String(z[1]) : z[1] + " columnas", xx + 18, yy + (V || Q ? 39 : 51), V || Q ? 52 : 54, FN, PAPEL, 800, "left"); c.globalAlpha = 1; }); }
      }

      /* ── piezas: primero desparramadas, después saltan al borde ── */
      var L = V ? { m: [0, 6, y0], d: [7, 5, y0], v: [0, 9, y0 + A(6) + 60, 118], a: [9, y1] }
        : Q ? { m: [0, 5, y0], d: [7, 5, y0], v: [0, 12, y0 + A(5) + 26, 58], a: null }
        : { m: [0, 4, y0], d: [9, 3, y0], v: [4, 4, y0, 176], a: [9, y1] };
      var F = V ? { m: [0, 3, y1 - A(3)], d: [6, 6, y0 + 40], v: [0, 9, 0, 0] } : Q ? { m: [0, 2, y1 - A(2)], d: [7, 5, y0 + 20] } : { m: [0, 2, y1 - A(2)], d: [8, 4, y0 + 40] };
      var salto = function (n) { return d2 < 0 ? 0 : firme((d2 - 1.15 - n * 0.3) / 0.45); }, entra = function (n) { return firme((d2 - n * 0.08) / 0.6); }, fin = T.suave((d3 - 0.1) / 1.0);
      if (d2 > 0) {
        /* guía que marca el borde compartido */
        [L.m[0], L.v[0], L.d[0]].forEach(function (col, n) { var q = T.clamp((d2 - 1.1 - n * 0.3) / 0.25) * (1 - T.clamp((d2 - 2.9) / 0.5)); if (q > 0) { c.globalAlpha = q; c.fillStyle = rojo; c.fillRect(X(col) - 5, y0 - 40, 10, (y1 - y0 + 60) * q); c.globalAlpha = 1; } });
        /* módulos de arcos */
        var k = salto(0), la = A(L.m[1]), lf = A(F.m[1]), lado = T.lerp(la, lf, fin), mx = T.lerp(T.lerp(X(L.m[0]) + 74, X(L.m[0]), k), X(F.m[0]), fin), my = T.lerp(T.lerp(L.m[2] + 60, L.m[2], k), F.m[2], fin);
        c.save(); c.translate(mx + lado / 2 - (1 - entra(0)) * 700, my + lado / 2); c.rotate((1 - k) * -0.2); c.translate(-lado / 2, -lado / 2);
        var gi = Math.PI / 2, vu = firme((d2 - 2.6) / 0.5) + firme((d3 - 1.2) / 0.6), h = lado / 2 + 0.5;
        modulo(c, 0, 0, h, gi * (2 + vu), NEGRO); modulo(c, lado / 2, 0, h, gi * (3 - vu), NEGRO); modulo(c, 0, lado / 2, h, gi * (1 - vu), NEGRO); modulo(c, lado / 2, lado / 2, h, gi * vu, rojo); c.restore();
        /* textos: las tres palabras de la grilla */
        VOCES.slice(0, Q ? 2 : 3).forEach(function (v, n) {
          var kv = salto(1 + n * 0.5), off = [70, 26, 96][n], x = T.lerp(X(L.v[0]) + off * (V || Q ? 0.7 : 1), X(L.v[0]), kv), y = L.v[2] + n * L.v[3];
          var sale = T.suave((d3 - n * 0.06) / 0.5); if (sale >= 1) return;
          c.save(); c.globalAlpha = entra(1 + n) * (1 - sale); c.translate(x - sale * 300, y + (1 - entra(1 + n)) * 80); c.rotate((1 - kv) * [0.06, -0.05, 0.08][n]);
          c.fillStyle = PAPEL; c.fillRect(0, 0, A(L.v[1]), Q ? 50 : v === VOCES[2] || !V ? 122 : 116);
          if (Q) { T.texto(c, v[0], 0, 26, 34, FN, rojo, 800, "left"); T.texto(c, v[1], X(4) - X(0), 26, 34, FN, NEGRO, 500, "left"); }
          else { c.fillStyle = NEGRO; c.fillRect(0, 0, A(L.v[1]), 5); T.texto(c, v[0], 0, 38, 40, FN, rojo, 800, "left"); T.tipo(c, 34, FN, 500); T.partir(c, v[1], A(L.v[1])).forEach(function (l, j) { T.texto(c, l, 0, 82 + j * 38, 34, FN, NEGRO, 500, "left"); }); }
          c.restore();
        });
        /* letra enorme apoyada en el mismo borde */
        if (L.a && !V) { var ka = salto(3), sa = 1 - T.suave(d3 / 0.5); if (sa > 0) { c.save(); c.globalAlpha = entra(4) * sa; c.translate(X(L.a[0]) + (1 - ka) * 80 + (1 - sa) * 200, y1 + 20); c.rotate((1 - ka) * 0.1); T.tipo(c, 178, FN, 800); c.letterSpacing = "-8px"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = NEGRO; c.fillText("Aa", -9, 0); c.letterSpacing = "0px"; c.restore(); } }
      }
      /* ── disco ── */
      var r0 = V ? 300 : Q ? 170 : 255, x0 = V ? 540 : Q ? 660 : 1240, yd0 = V ? 480 : Q ? 250 : 320, w1 = A(L.d[1]) / 2, w2 = A(F.d[1]) / 2, kd = d2 < 0 ? 0 : 1, sd = salto(2);
      if (d1 < 0 || d1 < 0.45) { var s0 = T.sal(e.kl(0, 0.7, 0.1)), sal = d1 > 0 ? T.suave(d1 / 0.45) : 0; c.save(); c.globalAlpha = 1; disco(c, x0, yd0 - sal * 900, r0 * T.rebote(s0), t, rojo, s0); c.restore(); }
      if (kd) { var dx = T.lerp(T.lerp(X(L.d[0]) + w1 + 34, X(L.d[0]) + w1, sd), X(F.d[0]) + w2, fin), dy = T.lerp(T.lerp(L.d[2] + w1 - 34, L.d[2] + w1, sd), F.d[2] + w2, fin); disco(c, dx, dy - (1 - entra(2)) * 700, T.lerp(w1, w2, fin) * (1 + 0.012 * Math.sin(t * 2) * fin), t, rojo, T.clamp((d3 - 0.8) / 0.8)); }

      /* ── textos ── */
      c.fillStyle = NEGRO; var regla = e.k(0, 0.7);
      if (e.i === 0) {
        c.fillRect(m, arriba, (e.W - 2 * m) * regla, 7);
        izquierda(c, e.titulo, m - 4, base + (V ? -100 : 0), V ? 780 : Q ? 780 : 1040, V ? 560 : Q ? 400 : 480, V ? 176 : Q ? 138 : 196, NEGRO, 800, 0.94, e.kl(0, 1.1, 0.15));
      } else {
        c.fillRect(m, arriba, e.W - 2 * m, 7);
        izquierda(c, e.titulo, m, arriba + (V ? 78 : 60), e.W - 2 * m, V ? 54 : 42, V ? 46 : 38, NEGRO, 800, 1.1);
        izquierda(c, e.txt, m - 3, base, V ? 780 : Q ? 800 : 1240, V ? 230 : Q ? 170 : 160, V ? 108 : Q ? 82 : 96, NEGRO, 800, 0.98, e.kl(e.i, 0.9, 0.05));
      }
      c.save(); c.globalAlpha = 0.14; c.globalCompositeOperation = "multiply"; e.capa("grano", function (k) { k.fillStyle = k.createPattern(grano(150), "repeat"); k.fillRect(0, 0, e.W, e.H); }); c.restore();
    }
  });
})();
