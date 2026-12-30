/* Matemática animada · ¿Por qué el área es πr²? */
(function () {
  var T = MybMotor.T, FN = "STIX Two Text", AMARILLO = "#f7d154", BLANCO = "#f2f2f2", HONDO = "#1f6f92", PI = Math.PI;

  /* color de cada letra: lo matemático se distingue del resto */
  function tintas(lineas) {
    var r = [];
    lineas.forEach(function (l) {
      l.split(/(\s+)/).forEach(function (p) {
        var mat = /[πθ²³=√]/.test(p) || /^[¿(]?r[?.,)]?$/.test(p);
        for (var i = 0; i < p.length; i++) r.push(mat && !/[¿?.,()]/.test(p[i]) ? 1 : 0);
      });
    });
    return r;
  }
  /* la letra se escribe: primero corre el contorno y después se llena */
  function escribir(c, txt, o, seg, ritmo) {
    var caja = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), tin = tintas(caja.lineas);
    T.frase(c, txt, Object.assign({}, o, {
      letra: function (k, s, x, y, i, tam) {
        var q = T.clamp((seg - i * (ritmo || 0.03)) / 0.55); if (q <= 0) return;
        var col = tin[i] ? AMARILLO : BLANCO;
        if (q < 1) { k.save(); k.strokeStyle = col; k.lineWidth = Math.max(1.2, tam * 0.022); k.setLineDash([tam * 5 * q, tam * 6]); k.strokeText(s, x, y); k.restore(); }
        k.globalAlpha = T.clamp((q - 0.45) / 0.55); k.fillStyle = col; k.fillText(s, x, y); k.globalAlpha = 1;
      }
    }));
    return caja;
  }
  function gajo(c, ax, ay, dir, medio, R, color, linea) {
    c.beginPath(); c.moveTo(ax, ay); c.arc(ax, ay, R, dir - medio, dir + medio); c.closePath(); c.fillStyle = color; c.fill();
    if (linea) { c.strokeStyle = "#000"; c.lineWidth = linea; c.stroke(); }
    c.beginPath(); c.arc(ax, ay, R, dir - medio, dir + medio); c.strokeStyle = AMARILLO; c.lineWidth = 6; c.lineCap = "butt"; c.stroke(); c.lineCap = "round";
  }
  /* llave dibujada de (x1,y1) a (x2,y2), con la punta hacia la izquierda del sentido */
  function llave(c, x1, y1, x2, y2, alto, k, color) {
    if (k <= 0) return;
    var l = Math.hypot(x2 - x1, y2 - y1), m = l / 2, w = m * T.sal(k), h = alto;
    c.save(); c.translate((x1 + x2) / 2, (y1 + y2) / 2); c.rotate(Math.atan2(y2 - y1, x2 - x1)); c.beginPath();
    [-1, 1].forEach(function (s) { c.moveTo(0, h); c.bezierCurveTo(s * 2, h * 0.5, s * 10, h * 0.5, s * Math.min(26, w), h * 0.5); c.lineTo(s * Math.max(26, w - 24), h * 0.5); c.bezierCurveTo(s * (w - 8), h * 0.5, s * w, h * 0.42, s * w, 0); });
    c.strokeStyle = color; c.lineWidth = 5; c.stroke(); c.restore();
  }
  function mate(c, s, x, y, tam, color, k, alinear, it) { if (k <= 0) return; c.save(); c.globalAlpha = k; T.texto(c, s, x, y + (1 - k) * 14, tam, FN, color, 500, alinear, it !== false); c.restore(); }

  MybMotor.registrar("matematica", {
    fuentes: [FN],
    dibujar: function (c, e) {
      c.fillStyle = "#000"; c.fillRect(0, 0, e.W, e.H);
      var azul = e.ac("#58c4dd"), hondo = e.cfg.acento ? T.aHex(T.tono(T.claro(azul), -0.45)) : HONDO, V = e.vertical, Q = e.cuadrado;
      /* lugares: círculo y rectángulo tienen el mismo r, así que de verdad miden la misma área */
      var R = V ? 186 : Q ? 178 : 226, cx = V ? 450 : Q ? 250 : 312, cy = V ? 466 : Q ? 340 : 390, rx = V ? 450 : Q ? 450 : 1100, ry = V ? 826 : Q ? 320 : 345, holgura = V ? 0.42 : 0.8;
      var t0 = e.lt, d2 = e.desde(2), d3 = e.desde(3);

      /* ── el círculo ── */
      var traza = T.suave(e.kl(0, 1.2, 0.05)), corte = e.kl(1, 1.15, 0.1), abre = e.k(1, 0.6, 1.2) * (1 - T.suave(d2 / 0.35)), viaja = d2 > 0.3;
      var ox = cx, oy = cy, fuera = Q ? 1 - T.suave((d2 - 0.2) / 0.6) : 1;
      if (Q) { ox = T.lerp(e.i === 0 ? 450 : 450, 250, T.suave(e.kl(1, 0.7, 0))); }
      if (e.i === 0 && V) oy = 760; else if (V) oy = T.lerp(760, cy, T.suave(e.kl(1, 0.7)));
      if (Q) oy = T.lerp(540, cy, T.suave(e.kl(1, 0.7)));
      var N = 6, i, s, a;
      var guia = e.k(0, 0.6, 0.1);
      /* ejes tenues que ubican el centro */
      c.save(); c.globalAlpha = 0.28 * guia * fuera; c.strokeStyle = "#7f8c94"; c.lineWidth = 2; c.beginPath(); c.moveTo(ox - R * 1.22 * guia, oy); c.lineTo(ox + R * 1.22 * guia, oy); c.moveTo(ox, oy - R * 1.22 * guia); c.lineTo(ox, oy + R * 1.22 * guia); c.stroke(); c.restore();
      if (viaja || e.i > 1) { /* huella del círculo que se desarmó */
        c.save(); c.globalAlpha = fuera; T.F(c, T.C(ox, oy, R), T.alfa(T.aHex(azul), 0.16)); T.S(c, T.C(ox, oy, R), AMARILLO, 5); c.restore();
      } else {
        for (s = -1; s <= 1; s += 2) for (i = 0; i < N; i++) {
          a = (s < 0 ? -PI / 2 : PI / 2) + (i - (N - 1) / 2) * (PI / N);
          var pr = abre * (13 + 3 * Math.sin(e.t * 3 + i)), llena = e.i === 0 ? T.clamp((traza * 13.2 - (((a + PI / 2 + 4 * PI) % (2 * PI)) / (2 * PI)) * 12)) : 1;
          c.save(); c.globalAlpha = llena; gajo(c, ox + Math.cos(a) * pr, oy + Math.sin(a) * pr, a, PI / N / 2, R, corte > 0 && s > 0 ? T.mezcla(T.aHex(azul), hondo, T.clamp(corte * 2)) : azul, 0); c.restore();
        }
        /* los cortes salen del centro uno por uno */
        for (i = 0; i < 12; i++) { var q = T.sal(T.clamp(corte * 6 - i * 0.42)); if (q <= 0) continue; a = -PI / 2 + i * PI / 6; T.L(c, [ox, oy, ox + Math.cos(a) * (R + 26) * q, oy + Math.sin(a) * (R + 26) * q], "#000", 5); if (q < 1) T.F(c, T.C(ox + Math.cos(a) * (R + 26) * q, oy + Math.sin(a) * (R + 26) * q, 8), "#fff"); }
      }
      /* radio */
      var kr = e.k(0, 0.5, 0.9) * fuera, ang = e.i === 0 ? -PI * 0.17 - (1 - T.suave(e.kl(0, 1.3, 0.7))) * 1.3 : -PI * 0.17;
      if (kr > 0 && !(e.i === 1 && corte > 0.05)) {
        c.save(); c.globalAlpha = kr; T.L(c, [ox, oy, ox + Math.cos(ang) * R, oy + Math.sin(ang) * R], "#fff", 6); T.F(c, T.C(ox, oy, 9), "#fff"); T.F(c, T.C(ox + Math.cos(ang) * R, oy + Math.sin(ang) * R, 9), "#fff");
        T.texto(c, "r", ox + Math.cos(ang) * R * 0.55 - 18, oy + Math.sin(ang) * R * 0.55 - 34, 62, FN, viaja ? AMARILLO : "#fff", 500, "center", true); c.restore();
      }

      /* ── un gajo sale y muestra que mide r de alto ── */
      if (e.i === 1) {
        var g = T.suave(e.kl(1, 0.9, 1.2)), gx = V ? 450 : Q ? 660 : 1010, gy = V ? 790 : Q ? 200 : 190, gr = V ? 290 : Q ? 300 : 370, rot = T.lerp(-PI / 12, PI / 2, g);
        if (g > 0) {
          var px = T.lerp(ox, gx, g), py = T.lerp(oy, gy, g) - Math.sin(g * PI) * 40, rr = T.lerp(R, gr, g);
          gajo(c, px, py, rot, PI / 12, rr, azul, 0);
          var kb = e.kl(1, 0.5, 2.1), an = Math.tan(PI / 12) * gr;
          llave(c, gx - an - 26, gy + gr, gx - an - 26, gy, -30, kb, BLANCO); mate(c, "r", gx - an - 84, gy + gr / 2, 74, AMARILLO, T.clamp(kb * 2 - 1));
          c.save(); c.globalAlpha = T.clamp(kb * 2 - 1); c.setLineDash([4, 14]); T.L(c, [gx, gy + 12, gx, gy + gr - 12], "rgba(255,255,255,.75)", 4); c.restore();
        }
      }

      /* ── los gajos se desenrollan, se encastran y se afinan ── */
      var n = 6, parte = 0, u = Math.min(0.9999, T.suave((d2 - 0.3) / 1.0)), abierto = 0;
      if (d2 > 0.3) {
        var fases = [[1.65, 0.6], [2.35, 0.55], [2.95, 0.5]];
        abierto = Math.sin(T.clamp((d2 - 0.3) / 1.35) * PI) * 0.62;
        fases.forEach(function (f, j) { var k = T.clamp((d2 - f[0]) / f[1]); if (k > 0) { n = 6 * Math.pow(2, j + 1); parte = T.suave(k); abierto = k < 1 ? Math.sin(k * PI) * 0.4 : 0; } });
        var bx = T.lerp(ox, rx, u), by = T.lerp(oy, ry, u), paso = (PI * R) / n, alto = R;
        for (s = -1; s <= 1; s += 2) for (i = 0; i < n; i++) {
          var ax, ay, dir, med = PI / n / 2;
          if (n === 6) {
            a = (i - 2.5) * (PI / 6); var th = a * (1 - u), Rp = R / (1 - u);
            var mx = Rp * Math.sin(th), my = -(R * (1 - u * 0.5)) + Rp * (1 - Math.cos(th));
            mx += u * s * paso / 4; dir = -PI / 2 + th; ax = mx - Math.cos(dir) * R; ay = my - Math.sin(dir) * R;
          } else {
            var par = Math.floor(i / 2), lado = i % 2 ? 1 : -1, viejo = (par - (n / 2 - 1) / 2) * paso * 2 + s * paso / 2, nuevo = (i - (n - 1) / 2) * paso + s * paso / 4;
            dir = -PI / 2 + lado * med * (1 - parte); ax = T.lerp(viejo, nuevo, parte); ay = alto / 2;
          }
          ay -= abierto * R * holgura; if (s > 0) { ay = -ay; dir = -dir; }
          gajo(c, bx + ax, by + ay, dir, med, R, s < 0 ? azul : hondo, n > 24 ? 0 : 1.5);
        }
        var cuantos = T.clamp((d2 - 1.3) / 0.3) * (1 - T.clamp(d3 / 0.4));
        mate(c, n * 2 + " porciones", rx, ry + R / 2 + R * 0.5 * holgura + (V ? 74 : 62), 52, "#9fb3bd", cuantos, "center", false);
      }

      /* ── medidas y fórmula ── */
      if (e.i === 3) {
        var W2 = PI * R / 2, borde = e.k(3, 0.7, 0.1), y1 = ry + R / 2, kp = e.kl(3, 0.6, 0.5), kh = e.kl(3, 0.5, 1.1);
        c.save(); c.globalAlpha = borde; T.S(c, T.R(rx - W2, ry - R / 2, W2 * 2, R), "#fff", 5); c.restore();
        var barr = e.kl(3, 0.9, 0.2); if (barr < 1) { c.save(); c.beginPath(); c.rect(rx - W2, ry - R / 2, W2 * 2, R); c.clip(); var bxr = rx - W2 + barr * W2 * 2.4 - 80; c.fillStyle = T.lin(c, bxr - 90, 0, bxr + 90, 0, ["rgba(255,255,255,0)", "rgba(255,255,255,.75)", "rgba(255,255,255,0)"]); c.fillRect(rx - W2, ry - R / 2, W2 * 2, R); c.restore(); }
        llave(c, rx - W2, y1 + 18, rx + W2, y1 + 18, 34, kp, BLANCO); mate(c, "πr", rx, y1 + 88, 72, AMARILLO, T.clamp(kp * 2 - 1));
        llave(c, rx - W2 - 18, ry - R / 2, rx - W2 - 18, ry + R / 2, 32, kh, BLANCO); mate(c, "r", rx - W2 - 78, ry, 72, AMARILLO, T.clamp(kh * 2 - 1));
        if (!V && !Q) mate(c, "=", (cx + R + rx - W2 - 90) / 2, ry + 20, 92, BLANCO, T.clamp(kh * 2 - 1), "center", false);
        /* la media vuelta de arriba es el largo del rectángulo */
        if (!Q) { c.beginPath(); c.arc(ox, oy, R, -PI, -PI + PI * T.suave(kp)); c.strokeStyle = AMARILLO; c.lineWidth = 15; c.stroke(); mate(c, "πr", ox - R * 0.86 - 30, oy - R * 0.86, 64, AMARILLO, T.clamp(kp * 2 - 1)); }
        /* fórmula escrita */
        var fy = V ? 1090 : Q ? 620 : 640, tam = V ? 78 : Q ? 74 : 84, partes = [["área = ", BLANCO], ["πr", AMARILLO], [" · ", BLANCO], ["r", AMARILLO], ["  =  ", BLANCO], ["πr²", AMARILLO]], w = 0;
        T.tipo(c, tam, FN, 500, true); partes.forEach(function (p) { p[2] = c.measureText(p[0]).width; w += p[2]; });
        var fx = rx - w / 2, z = 0; if (V || Q) fx = 450 - w / 2;
        partes.forEach(function (p, j) { mate(c, p[0], fx, fy, tam, p[1], e.k(3, 0.4, 1.5 + j * 0.17), "left"); z = fx; fx += p[2]; });
        var kc = e.kl(3, 0.55, 2.6); if (kc > 0) { var b = T.pRect(z - 20, fy - tam * 0.62, partes[5][2] + 40, tam * 1.16); T.trazar(c, b, T.suave(kc)); c.strokeStyle = AMARILLO; c.lineWidth = 5; c.stroke(); }
      }

      /* ── textos ── */
      if (e.i === 0) { escribir(c, e.titulo, { x: V ? 450 : Q ? 450 : 1050, y: V ? 340 : Q ? 190 : 390, w: V ? 780 : Q ? 800 : 860, h: V ? 300 : Q ? 240 : 420, max: V ? 116 : Q ? 104 : 136, fuente: FN, peso: 500, inter: 1.12 }, e.lt - 0.05, 0.03); return; }
      var zt = e.zTitulo, zx = e.zTexto;
      escribir(c, e.titulo, { x: zt.x, y: zt.y, w: zt.w, h: zt.h * 0.7, max: 46, fuente: FN, peso: 500, alinear: V || Q ? "center" : "left" }, 9);
      escribir(c, e.txt, { x: zx.x, y: V ? 1278 : zx.y, w: zx.w, h: zx.h, max: V ? 82 : 72, fuente: FN, peso: 500, inter: 1.14 }, e.lt, 0.022);
    }
  });
})();
