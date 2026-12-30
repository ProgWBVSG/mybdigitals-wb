/* Lámina botánica · ¿Cómo toma agua una planta? — grabado coloreado a mano */
(function () {
  var T = MybMotor.T, FN = "IM Fell English", TI = "#2f2a22";
  /* ── trazos que se dibujan solos ── */
  var Z = (function () {
    var guard = {}, ord = [], est = {}, estOrd = [], tin = {};
    function memo(k, fn) { if (!(k in guard)) { guard[k] = fn(); ord.push(k); if (ord.length > 24) delete guard[ord.shift()]; } return guard[k]; }
    /* clave de todo lo que depende de textos, formato, color y fuentes ya cargadas */
    function clave(e, fams) { return [e.W, e.H, e.cfg.acento || "", e.pasos.map(function (p) { return p.texto + "@" + p.ini; }).join("|"), fams.map(function (f) { return document.fonts.check('700 40px "' + f + '"') ? 1 : 0; }).join("")].join("~"); }
    /* curva suave (Catmull-Rom) por los puntos [x,y,…] */
    function curva(p, cerrada, paso) {
      var n = p.length / 2, o = [p[0], p[1]], g = function (i) { i = cerrada ? (i + n) % n : clamp(i, 0, n - 1); return [p[i * 2], p[i * 2 + 1]]; };
      for (var i = 0; i < (cerrada ? n : n - 1); i++) {
        var a = g(i - 1), b = g(i), d = g(i + 1), f = g(i + 2), m = Math.max(2, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / (paso || 7)));
        for (var j = 1; j <= m; j++) { var u = j / m, u2 = u * u, u3 = u2 * u; for (var z = 0; z < 2; z++) o.push(0.5 * (2 * b[z] + (d[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * d[z] - f[z]) * u2 + (3 * b[z] - a[z] - 3 * d[z] + f[z]) * u3)); }
      }
      return o;
    }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    /* trazo: p plano → {p:[x,y,ancho…]}. o: a ancho, c color, mov temblor, pres [inicio, medio, fin], s semilla */
    var sem = 1;
    function trazo(p, o) {
      o = o || {}; var q = T.subdividir(p, o.paso || 7), n = q.length / 2, s = o.s || (sem = (sem * 7 + 13) % 9973), r = [], mv = o.mov === undefined ? 1.6 : o.mov, pr = o.pres || [0.75, 1, 0.6], a = o.a || 5;
      for (var i = 0; i < n; i++) {
        var u = n > 1 ? i / (n - 1) : 0, w = u < 0.18 ? T.lerp(pr[0], pr[1], u / 0.18) : u > 0.75 ? T.lerp(pr[1], pr[2], (u - 0.75) / 0.25) : pr[1];
        w *= 0.86 + 0.28 * T.ruido(i * 0.17, s);
        r.push(q[i * 2] + (T.ruido(i * 0.13, s + 0.5) - 0.5) * mv * 2, q[i * 2 + 1] + (T.ruido(i * 0.13, s + 7.5) - 0.5) * mv * 2, a * w);
      }
      var it = { p: r, tipo: o.tipo || "t", largo: T.largo(q) }; for (var k in o) if (!(k in it) && k !== "p") it[k] = o[k]; return it;
    }
    /* agrega al camino la cinta del trazo hasta q (0..1); g = multiplicador de ancho, dx dy corrimiento */
    function cinta(c, it, q, g, dx, dy) {
      var p = it.p, n = p.length / 3, f = q >= 1 ? n - 1 : q * (n - 1), m = Math.floor(f), u = f - m, i, x, y, w, X = [], Y = [], A = [], B = []; g = g || 1; dx = dx || 0; dy = dy || 0;
      for (i = 0; i <= m; i++) { X.push(p[i * 3] + dx); Y.push(p[i * 3 + 1] + dy); A.push(p[i * 3 + 2] * g / 2); }
      if (u > 0.001 && m < n - 1) { X.push(T.lerp(p[m * 3], p[m * 3 + 3], u) + dx); Y.push(T.lerp(p[m * 3 + 1], p[m * 3 + 4], u) + dy); A.push(p[m * 3 + 2] * g / 2); }
      n = X.length; if (n < 2) { if (n) { c.moveTo(X[0] + A[0], Y[0]); c.arc(X[0], Y[0], A[0], 0, 7); } return; }
      for (i = 0; i < n; i++) B.push(Math.atan2(Y[Math.min(n - 1, i + 1)] - Y[Math.max(0, i - 1)], X[Math.min(n - 1, i + 1)] - X[Math.max(0, i - 1)]));
      for (i = 0; i < n; i++) { x = X[i] + Math.sin(B[i]) * A[i]; y = Y[i] - Math.cos(B[i]) * A[i]; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.arc(X[n - 1], Y[n - 1], A[n - 1], B[n - 1] - Math.PI / 2, B[n - 1] + Math.PI / 2);
      for (i = n - 1; i >= 0; i--) c.lineTo(X[i] - Math.sin(B[i]) * A[i], Y[i] + Math.cos(B[i]) * A[i]);
      c.arc(X[0], Y[0], A[0], B[0] + Math.PI / 2, B[0] + Math.PI * 1.5); c.closePath();
    }
    function llenar(c, it, q, tinta, g, dx, dy) { c.beginPath(); cinta(c, it, q, g, dx, dy); c.fillStyle = tinta; c.fill(); }
    function letra(c, it, q, tinta, dx, dy) {
      c.save(); c.translate(it.x + it.w / 2 + (dx || 0), it.y + (dy || 0)); if (it.giro) c.rotate(it.giro);
      if (q < 1) { var h = it.tam, a = it.w * (q * 1.3) - it.w / 2 - it.w * 0.1; c.beginPath(); c.moveTo(-it.w / 2 - h * 0.25, -h); c.lineTo(a + h * 0.12, -h); c.lineTo(a - h * 0.12, h); c.lineTo(-it.w / 2 - h * 0.25, h); c.closePath(); c.clip(); }
      c.letterSpacing = "0.01px"; T.tipo(c, it.tam, it.f, it.peso, it.it); c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = tinta; c.fillText(it.ch, -it.w / 2, 0); c.restore();
    }
    /* letras de una frase como items; devuelve { its, caja }. o = opciones de T.frase + c color + baila */
    function frase(c, txt, o) {
      var its = [], b = o.baila === undefined ? 1 : o.baila; c.save(); c.letterSpacing = "0.01px"; var caja = T.frase(c, txt, Object.assign({}, o, { letra: function (k, ch, x, y, i, tam, w) { its.push({ tipo: "l", ch: ch, x: x, y: y + (T.azar(i * 3 + 1) - 0.5) * tam * 0.05 * b, w: w, tam: tam, f: o.fuente, peso: o.peso || 700, it: o.italica, c: o.color, giro: (T.azar(i * 5 + 2) - 0.5) * 0.07 * b, k: o.k }); } })); c.restore();
      return { its: its, caja: caja };
    }
    /* reloj: va poniendo tiempos a los items, uno detrás de otro */
    function guion() {
      var g = { its: [], r: 0, a: function (t) { g.r = t; return g; }, mas: function (it, dur, hueco) { it.t0 = g.r; it.t1 = g.r + dur; g.r = it.t1 + (hueco === undefined ? 0.03 : hueco); g.its.push(it); return g; },
        /* reparte "dur" entre todos según su largo */
        lote: function (l, dur) { var peso = l.map(function (i) { return i.tipo === "l" ? i.w * 2 + 8 : (i.largo || 60) + 30; }), s = peso.reduce(function (a, b) { return a + b; }, 0); l.forEach(function (it, i) { var d = dur * peso[i] / s; g.mas(it, d * 0.88, d * 0.12); }); return g; },
        listo: function () { g.its.sort(function (a, b) { return a.t0 - b.t0; }); return g.its; } };
      return g;
    }
    /* capa que acumula lo terminado y sólo redibuja lo que está en curso. o: w h (mundo), esc, pinta(k, item, q) */
    function capa(c, e, nombre, its, t, o) {
      var px = e.px * (o.esc || 1), W = Math.round(o.w * px), H = Math.round(o.h * px), K = nombre + W + "x" + H, s = est[K], n = 0, k;
      if (!s || s.its !== its) { if (!s) { estOrd.push(K); if (estOrd.length > 6) delete est[estOrd.shift()]; } s = est[K] = { its: its, n: 0, cv: (s && s.cv) || T.lienzo(W, H), sucio: true }; }
      while (n < its.length && t >= its[n].t1) n++;
      k = s.cv.getContext("2d");
      if (n < s.n || s.sucio) { k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); s.n = 0; s.sucio = false; }
      k.setTransform(W / o.w, 0, 0, H / o.h, 0, 0);
      for (; s.n < n; s.n++) { k.save(); o.pinta(k, its[s.n], 1); k.restore(); }
      var viva = null; for (var i = n; i < its.length && its[i].t0 < t; i++) { if (!viva) { viva = T.tela("trazo", W, H).getContext("2d"); viva.drawImage(s.cv, 0, 0); viva.setTransform(W / o.w, 0, 0, H / o.h, 0, 0); } viva.save(); o.pinta(viva, its[i], T.clamp((t - its[i].t0) / Math.max(0.001, its[i].t1 - its[i].t0))); viva.restore(); }
      if (c) c.drawImage(viva ? viva.canvas : s.cv, 0, 0, o.w, o.h); return viva ? viva.canvas : s.cv;
    }
    function punta(it, q) {
      if (it.tipo === "l") return [it.x + it.w * q, it.y + Math.sin(q * 9 + it.x) * it.tam * 0.3];
      var p = it.p, n = p.length / 3 - 1, f = q * n, m = Math.min(n - 1, Math.floor(f)); if (n < 1) return [p[0], p[1]]; return [T.lerp(p[m * 3], p[m * 3 + 3], f - m), T.lerp(p[m * 3 + 1], p[m * 3 + 4], f - m)];
    }
    /* dónde está la herramienta: { x, y, alto 0 apoyada..1 levantada, it }. reposo [x,y] cuando no hay nada por dibujar */
    function mano(its, t, reposo) {
      var a = null, b = null, i, it; for (i = 0; i < its.length; i++) { it = its[i]; if (it.mano === false) continue; if (it.t0 <= t && t < it.t1) { var q = punta(it, (t - it.t0) / (it.t1 - it.t0)); return { x: q[0], y: q[1], alto: 0, it: it }; } if (it.t1 <= t) a = it; else { b = it; break; } }
      var A = a ? punta(a, 1) : reposo, B = b ? punta(b, 0) : reposo, t0 = a ? a.t1 : -1, t1 = b ? b.t0 : 1e9, g = t1 - t0, v = 0.42;
      if (g < v * 2) { var k = T.suave((t - t0) / Math.max(0.001, g)), h = Math.sin(k * Math.PI) * T.clamp(g / 0.3); return { x: T.lerp(A[0], B[0], k), y: T.lerp(A[1], B[1], k), alto: h, it: k < 0.5 ? a : b }; }
      var k1 = a ? T.suave((t - t0) / v) : 1, k2 = b ? T.suave((t - t1 + v) / v) : 0; if (k2 > 0) return { x: T.lerp(reposo[0], B[0], k2), y: T.lerp(reposo[1], B[1], k2), alto: 1 - k2, it: b };
      return { x: T.lerp(A[0], reposo[0], k1), y: T.lerp(A[1], reposo[1], k1), alto: k1, it: a || b, quieta: k1 >= 1 };
    }
    /* ruido 0..1 que se repite sin costura */
    function grano(n, r, s) {
      var d = new Float32Array(n * n), i, j, k, p; for (i = 0; i < d.length; i++) { var x = Math.sin((i + 1) * 12.9898 + s * 78.233) * 43758.5453; d[i] = x - Math.floor(x); }
      for (p = 0; p < 2 && r > 0; p++) { [1, n].forEach(function (st) { var o = new Float32Array(n * n); for (i = 0; i < n; i++) { var su = 0, b = st === 1 ? i * n : i; for (k = -r; k <= r; k++) su += d[b + ((k + n) % n) * st]; for (j = 0; j < n; j++) { o[b + j * st] = su / (2 * r + 1); su += d[b + ((j + r + 1) % n) * st] - d[b + ((j - r + n) % n) * st]; } } d = o; }); }
      var a = 1, b = 0; for (i = 0; i < d.length; i++) { a = Math.min(a, d[i]); b = Math.max(b, d[i]); } for (i = 0; i < d.length; i++) d[i] = (d[i] - a) / (b - a || 1); return d;
    }
    var gr = {}; function G(n, r, s) { var k = n + "|" + r + "|" + s; return gr[k] || (gr[k] = grano(n, r, s)); }
    /* tinta con grano: fn(g, x, y) → alfa 0..1; g(r, s) da el ruido de radio r. esc = unidades por píxel del azulejo */
    function tinta(c, color, tipo, fn, esc) {
      var K = color + tipo, z = tin[K]; if (!z) { var n = 256, cv = T.lienzo(n, n), x = cv.getContext("2d"), d = x.createImageData(n, n), col = T.rgb(color[0] === "#" ? color : T.aHex(color)); for (var i = 0; i < n * n; i++) { d.data[i * 4] = col[0]; d.data[i * 4 + 1] = col[1]; d.data[i * 4 + 2] = col[2]; d.data[i * 4 + 3] = 255 * T.clamp(fn(i)); } x.putImageData(d, 0, 0); z = tin[K] = cv; }
      var p = c.createPattern(z, "repeat"); p.setTransform(new DOMMatrix().scale(esc || 1)); return p;
    }
    return { memo: memo, clave: clave, curva: curva, trazo: trazo, cinta: cinta, llenar: llenar, letra: letra, frase: frase, guion: guion, capa: capa, mano: mano, G: G, tinta: tinta, punta: punta };
  })();
  function tinta(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 5, 2); return Z.tinta(c, col || TI, "t", function (i) { return 0.95 - 0.42 * T.clamp((a[i] - 0.64) * 6) - 0.2 * b[i]; }, 1); }
  /* aguada: color transparente con el borde cargado */
  function aguada(c, f, col, a) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = a || 0.7; T.F(c, f, col); c.globalAlpha = (a || 0.7) * 0.45; T.S(c, f, col, 3.5); c.restore(); }
  function buril(c, x0, y0, x1, y1, w, comba) { var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * (comba || 0), my = (y0 + y1) / 2 + ny * (comba || 0); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); }
  var B = function (a, b, c, d, u) { var v = 1 - u; return v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; };
  function linea(c, p, a, col, s) { Z.llenar(c, Z.trazo(p, { a: a, mov: 0.4, s: s || 3, paso: 5, pres: [0.6, 1, 0.4] }), 1, col || tinta(c)); }

  /* ── la planta entera, en coordenadas propias: suelo en y = 0, alto -560, raíz hasta 330 ── */
  var TALLO = function (y) { return Math.sin(y * 0.008) * 10 + y * y * 0.00004; }; /* x del eje según y (negativo hacia arriba) */
  var HOJAS = [[-120, 1, 230, -0.35, 1], [-190, -1, 250, -0.45, 1.05], [-285, 1, 215, -0.6, 0.95], [-355, -1, 190, -0.72, 0.85], [-430, 1, 140, -0.85, 0.66], [-470, -1, 118, -1.0, 0.56]];
  function hoja(c, largo, ancho, verde, det) { /* nace en 0,0 y apunta a +x */
    var N = 34, arr = [], aba = [], per = function (u, d) { var w = ancho * Math.sin(Math.pow(u, 0.72) * Math.PI) * (1 + 0.06 * Math.sin(u * 60 + d)); return [u * largo, Math.sin(u * 2.6) * -largo * 0.09 + d * w]; }, i, q;
    for (i = 0; i <= N; i++) { q = per(i / N, -1); arr.push(q[0], q[1]); q = per(1 - i / N, 1); aba.push(q[0], q[1]); } var F = T.P(arr.concat(aba)), tk = tinta(c);
    T.F(c, F, "#f1e8d0"); aguada(c, F, verde, 0.72); c.save(); c.beginPath(); F(c); c.clip(); var so = []; for (i = 0; i <= N; i++) { q = per(i / N, 1); so.push(q[0], q[1] + 4); } for (i = N; i >= 0; i--) { q = per(i / N, 0.12); so.push(q[0], q[1]); } aguada(c, T.P(so), T.mezcla(verde, "#1d2c1a", 0.35), 0.45);
    c.globalAlpha = 0.5; aguada(c, T.E(largo * 0.35, -ancho * 0.5, largo * 0.22, ancho * 0.18, -0.15), "#f7e7a0", 0.6); c.globalAlpha = 1;
    /* rayado que sigue la nervadura */
    c.beginPath(); for (i = 0; i < det * 60; i++) { var u = (i + 0.5) / (det * 60) * 0.94 + 0.02, a = per(u, 0), b = per(Math.min(1, u + 0.1), 1), z = T.azar(i); buril(c, a[0], a[1] + 1, T.lerp(a[0], b[0], 0.72 + 0.24 * z), T.lerp(a[1], b[1], 0.72 + 0.24 * z), 0.95, -2); b = per(Math.min(1, u + 0.1), -1); if (i % 2) buril(c, T.lerp(a[0], b[0], 0.98), T.lerp(a[1], b[1], 0.98), T.lerp(a[0], b[0], 0.5 + 0.3 * z), T.lerp(a[1], b[1], 0.5 + 0.3 * z), 0.6, 2); } c.fillStyle = tk; c.fill(); c.restore();
    for (i = 1; i < 8; i++) { u = i / 8.6; a = per(u, 0); [-1, 1].forEach(function (d) { var b = per(Math.min(1, u + 0.13), d * 0.93), m = per(Math.min(1, u + 0.05), d * 0.5); linea(c, Z.curva([a[0], a[1], m[0], m[1], b[0], b[1]]), 1.9, tk, i); }); }
    var ej = []; for (i = 0; i <= 12; i++) { q = per(i / 12, 0); ej.push(q[0], q[1]); } linea(c, ej, 4.2, tk, 2); linea(c, arr, 2.8, tk, 4); linea(c, aba, 3.6, tk, 6);
  }
  var RAMAS = null;
  function ramas() { /* raíces: cada una es una curva con ancho; devuelve [x,y,…], ancho, nivel */
    if (RAMAS) return RAMAS; var o = [], rec = function (x, y, a, L, w, n, s) { var p = [x, y], i, m = 7; for (i = 0; i < m; i++) { a += (T.azar(s + i * 3) - 0.5) * 0.62 + (Math.PI / 2 - a) * 0.05; x += Math.cos(a) * L / m; y += Math.sin(a) * L / m; p.push(x, y); if (n < 2 && i > 0 && T.azar(s + i * 7) > 0.16) rec(x, y, a + (i % 2 ? 1 : -1) * (0.5 + T.azar(s + i) * 0.5), L * (0.5 + 0.2 * T.azar(s + i + 4)) * (1 - i * 0.05), w * 0.52, n + 1, s * 3 + i * 11 + 1); } o.push([Z.curva(p, false, 6), w, n]); };
    [[0.0, 262, 17, 5], [0.55, 235, 11, 17], [-0.6, 245, 11, 29], [1.05, 215, 9, 41], [-1.1, 225, 9, 53]].forEach(function (q) { rec(q[0] * 10, 4, Math.PI / 2 - q[0], q[1], q[2], 0, q[3]); }); return (RAMAS = o); }
  function planta(c) {
    var tk = tinta(c), i, y, F, verde = "#6f9446";
    /* corte de tierra, con estratos rayados */
    var su = []; for (i = 0; i <= 20; i++) su.push(-330 + i * 33, Math.sin(i * 1.3) * 5 + (T.azar(i) - 0.5) * 6); var ti = su.slice(); for (i = 20; i >= 0; i--) ti.push(-330 + i * 33 + (T.azar(i + 9) - 0.5) * 20, 322 + Math.sin(i * 0.9) * 16 - Math.pow((i - 10) / 10, 4) * 90); F = T.P(ti); aguada(c, F, "#c79a63", 0.6); aguada(c, F, "#a97a48", 0.22);
    c.save(); c.beginPath(); F(c); c.clip(); c.beginPath(); for (i = 0; i < 560; i++) { var x = -330 + T.azar(i) * 660; y = 10 + T.azar(i + 600) * 320; var L = 9 + T.azar(i + 40) * 20; buril(c, x, y, x + L, y + (T.azar(i + 5) - 0.5) * 5, 0.75, 1); } for (i = 0; i < 90; i++) { x = -330 + i * 7.4; buril(c, x, su[Math.min(41, Math.floor(i / 90 * 21) * 2 + 1)] + 2, x - 6, 26 + T.azar(i) * 20, 1.2); } c.fillStyle = tk; c.fill();
    for (i = 0; i < 20; i++) { x = -300 + T.azar(i + 11) * 600; y = 60 + T.azar(i + 21) * 220; var r = 5 + T.azar(i + 31) * 10, pi = T.P(T.temblor(T.pCirculo(x, y, r * 1.3, r, 9), 3, i)); T.F(c, pi, "#e9dcbd"); aguada(c, pi, "#b39a78", 0.5); T.S(c, pi, TI, 1.6); c.beginPath(); for (var j = 0; j < 4; j++) buril(c, x - r * 0.2, y + j * 2.4, x + r * 1.1, y + j * 2.2 - 2, 0.6); c.fillStyle = tk; c.fill(); } c.restore(); linea(c, su, 3.6, tk, 5);
    /* raíces con pelitos */
    ramas().slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q, n) { var p = q[0], w = q[1], m = p.length / 2, it = Z.trazo(p, { a: w + 3.4, mov: 0, s: 3, pres: [1.15, 0.8, 0.16], paso: 6 }), iq = Z.trazo(p, { a: w, mov: 0, s: 3, pres: [1.15, 0.78, 0.1], paso: 6 }); if (q[2] === 2) { linea(c, p, 2.4, tk, n); } else { Z.llenar(c, it, 1, tk); Z.llenar(c, iq, 1, "#ecd9ae"); }
      c.beginPath(); for (var j = 2; j < m - 1; j += q[2] === 2 ? 2 : 3) { var x = p[j * 2], y = p[j * 2 + 1], a = Math.atan2(p[j * 2 + 1] - p[j * 2 - 1], p[j * 2] - p[j * 2 - 2]), k = 1 - j / m; if (q[2] < 2) buril(c, x + Math.sin(a) * w * 0.05, y - Math.cos(a) * w * 0.05, x - Math.sin(a) * w * 0.46 * (0.3 + 0.7 * k), y + Math.cos(a) * w * 0.46 * (0.3 + 0.7 * k), 0.8); if (q[2] > 0) [-1, 1].forEach(function (d) { var l = 7 + T.azar(j + n) * 8; buril(c, x, y, x + Math.cos(a + d * 1.2) * l, y + Math.sin(a + d * 1.2) * l, 0.45, d * 2); }); } c.fillStyle = tk; c.fill(); });
    /* tallo */
    var iz = [], de = []; for (i = 0; i <= 40; i++) { y = 10 - i / 40 * 540; var w = T.lerp(13, 4.5, i / 40); iz.push(TALLO(y) - w, y); de.unshift(TALLO(y) + w, y); } for (i = 0; i < de.length / 2; i++) { } var der = []; for (i = 40; i >= 0; i--) { y = 10 - i / 40 * 540; der.push(TALLO(y) + T.lerp(13, 4.5, i / 40), y); } F = T.P(iz.concat(der)); T.F(c, F, "#efe6cc"); aguada(c, F, "#7f9c4c", 0.75); c.beginPath(); for (i = 0; i < 150; i++) { y = 8 - i / 150 * 530; w = T.lerp(13, 4.5, i / 150); buril(c, TALLO(y) + w, y, TALLO(y) + w * (0.1 - 0.3 * T.azar(i)), y - 3, 0.9, 1); } c.fillStyle = tk; c.fill(); linea(c, iz, 2.8, tk, 2); linea(c, der, 3.8, tk, 3);
    HOJAS.forEach(function (h, n) { c.save(); c.translate(TALLO(h[0]), h[0]); c.scale(h[1], 1); c.rotate(h[3]); linea(c, [0, 0, 26, -3], 6.5, tk, n); c.translate(22, -2); hoja(c, h[2], h[2] * 0.235, [verde, "#5c7f3f", "#7a9a48"][n % 3], h[4]); c.restore(); });
    /* flor y pimpollo */
    c.save(); c.translate(TALLO(-530), -532); for (i = 0; i < 13; i++) { var a = i / 13 * T.TAU + 0.2, sx = 1; c.save(); c.rotate(a); c.scale(1, 1); F = function (k) { k.moveTo(0, -4); k.bezierCurveTo(22, -20, 58, -19, 74, -3); k.bezierCurveTo(60, 15, 24, 17, 0, 5); }; T.F(c, F, "#f5ead2"); aguada(c, F, "#c4604a", 0.72); c.beginPath(); for (var j = 0; j < 6; j++) buril(c, 10, -4 + j * 1.8, 54 + T.azar(i + j) * 12, -9 + j * 4.2, 0.7); c.fillStyle = tk; c.fill(); T.S(c, F, TI, 2.2); c.restore(); } T.F(c, T.C(0, 0, 21), "#f0dc9a"); aguada(c, T.C(0, 0, 21), "#c88a2c", 0.8); for (i = 0; i < 60; i++) { a = i * 2.4; r = 20 * Math.sqrt(i / 60); T.F(c, T.C(Math.cos(a) * r, Math.sin(a) * r, 1.7), TI); } T.S(c, T.C(0, 0, 21), TI, 2); c.restore();
  }

  /* ── lo que muestra la lupa en cada parada (radio 1 = 100 unidades) ── */
  function gota(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); var F = function (k) { k.moveTo(0, -r * 1.7); k.bezierCurveTo(r * 0.5, -r * 0.8, r, -r * 0.3, r, r * 0.2); k.arc(0, r * 0.2, r, 0, Math.PI); k.bezierCurveTo(-r, -r * 0.3, -r * 0.5, -r * 0.8, 0, -r * 1.7); }; T.F(c, F, "#dcebee"); T.F(c, F, "rgba(70,150,190,.62)"); T.S(c, F, "#1f4a5e", r * 0.17); T.F(c, T.E(-r * 0.35, r * 0.1, r * 0.18, r * 0.4, 0.3), "rgba(255,255,255,.95)"); c.restore(); }
  function vistaRaiz(k, S, t, ac, q) { /* punta de raíz con pelos absorbentes; las gotas entran y suben */
    k.drawImage(T.hacer("bo-v1", 460, 460, function (c) { c.lineCap = "round"; c.scale(2.3, 2.3); c.translate(100, 100); var tk = tinta(c), i; T.F(c, T.R(-100, -100, 200, 200), "#ead7af"); aguada(c, T.R(-100, -100, 200, 200), "#b98c56", 0.6); c.beginPath(); for (i = 0; i < 420; i++) { var x = -100 + T.azar(i) * 200, y = -100 + T.azar(i + 500) * 200; buril(c, x, y, x + 5 + T.azar(i + 3) * 8, y + (T.azar(i + 9) - 0.5) * 3, 0.4); } c.fillStyle = tk; c.fill(); for (i = 0; i < 26; i++) { x = -98 + T.azar(i + 60) * 196; y = -98 + T.azar(i + 90) * 196; var r = 4 + T.azar(i) * 7, F = T.P(T.temblor(T.pCirculo(x, y, r * 1.2, r, 9), 2, i)); T.F(c, F, "#efe2c4"); aguada(c, F, "#a08763", 0.5); T.S(c, F, TI, 0.9); c.beginPath(); for (var j = 0; j < 4; j++) buril(c, x - 1, y + j * 1.3, x + r, y + j * 1.3 - 1, 0.35); c.fillStyle = tk; c.fill(); }
      for (i = 0; i < 26; i++) { var d = i % 2 ? 1 : -1; y = -92 + i * 6.6; r = 34 + T.azar(i) * 24; var p = Z.curva([d * 17, y, d * (17 + r * 0.5), y + 4 + T.azar(i + 5) * 8, d * (17 + r), y + 2 + T.azar(i + 8) * 14]); Z.llenar(c, Z.trazo(p, { a: 5.6, mov: 0, s: 3, pres: [1.3, 1, 0.8], paso: 4 }), 1, tk); Z.llenar(c, Z.trazo(p, { a: 3.8, mov: 0, s: 3, pres: [1.3, 1, 0.8], paso: 4 }), 1, "#f0e3bf"); }
      F = function (m) { m.moveTo(-18, -110); m.lineTo(-17, 66); m.quadraticCurveTo(0, 104, 17, 66); m.lineTo(18, -110); m.closePath(); }; T.F(c, F, "#f3e6c4"); aguada(c, F, "#d9bd7c", 0.55); T.F(c, T.R(-7, -110, 14, 160, 6), "rgba(120,178,200,.35)"); c.beginPath(); for (i = 0; i < 60; i++) { y = -98 + i * 2.8; buril(c, 17, y, 8 - T.azar(i) * 4, y + 1, 0.5); if (i % 2) buril(c, -17, y, -12, y + 0.6, 0.35); } c.fillStyle = tk; c.fill(); [-7, 7].forEach(function (x) { linea(c, [x, -100, x, 46], 1, tk, 2); }); T.S(c, F, TI, 1.8); }), -100, -100, 200, 200);
    for (var i = 0; i < 12; i++) { var u = (t * 0.42 + i / 12) % 1, d = i % 2 ? 1 : -1, y0 = -60 + ((i * 37) % 120), a = T.clamp(u / 0.55), b = T.clamp((u - 0.55) / 0.45), x = d * T.lerp(76, 0, T.suave(a)), y = y0 + (1 - a) * 12 - b * b * 90 - b * 30; k.globalAlpha = T.clamp(u * 6) * T.clamp((1 - u) * 5) * q; gota(k, x, y, T.lerp(5.6, 3.8, a), a < 1 ? -d * 1.35 : 0); } k.globalAlpha = 1; }
  function vistaTallo(k, S, t, ac, q) { /* corte longitudinal: tubos del xilema con columna de agua */
    k.drawImage(T.hacer("bo-v2", 460, 460, function (c) { c.lineCap = "round"; c.scale(2.3, 2.3); c.translate(100, 100); var tk = tinta(c), i, j, x, y; T.F(c, T.R(-100, -100, 200, 200), "#e6e2b8"); aguada(c, T.R(-100, -100, 200, 200), "#93ab58", 0.62);
      for (i = 0; i < 7; i++) [-1, 1].forEach(function (d) { for (j = 0; j < 9; j++) { x = d * (62 + (i % 4) * 14); y = -104 + j * 25 + (i % 2) * 12; if (i < 4) { var F = T.R(x - 6.4, y, 12.8, 23, 5); T.S(c, F, "rgba(47,42,34,.75)", 0.9); c.beginPath(); for (var m = 0; m < 4; m++) buril(c, x + 5.6, y + 4 + m * 4.4, x + 1, y + 5 + m * 4.4, 0.4); c.fillStyle = tk; c.fill(); } } });
      [-34, 0, 34].forEach(function (x, n) { var F = T.R(x - 14, -110, 28, 220, 0); T.F(c, F, "#eef0df"); T.F(c, T.R(x - 11, -110, 22, 220, 0), T.lin(c, x - 11, 0, x + 11, 0, ["#8fc3d6", "#d5ecf0", "#9ccadb", "#5c9db8"])); c.beginPath(); for (i = 0; i < 25; i++) { y = -104 + i * 8.6 + n * 3; buril(c, x - 13, y, x + 13, y + 4, 0.75, 3); } c.fillStyle = tk; c.globalAlpha = 0.75; c.fill(); c.globalAlpha = 1; [-14, 14].forEach(function (d) { linea(c, [x + d, -100, x + d, 100], 2, tk, n + 2); }); }); }), -100, -100, 200, 200);
    [-34, 0, 34].forEach(function (x, n) { for (var i = 0; i < 5; i++) { var u = (t * (0.34 + n * 0.05) + i / 5 + n * 0.13) % 1; gota(k, x + Math.sin(u * 9 + n) * 2, 106 - u * 212, 5.4, 0); } }); }
  function vistaHoja(k, S, t, ac, q) { /* envés: estomas que se abren y dejan salir vapor */
    k.drawImage(T.hacer("bo-v3", 460, 460, function (c) { c.lineCap = "round"; c.scale(2.3, 2.3); c.translate(100, 100); var tk = tinta(c), i; T.F(c, T.R(-100, -100, 200, 200), "#dfe4b6"); aguada(c, T.R(-100, -100, 200, 200), "#7f9f4e", 0.75); for (var j = -4; j < 5; j++) for (i = -4; i < 5; i++) { var x = i * 30 + (j % 2 ? 15 : 0) + (T.azar(i * 7 + j) - 0.5) * 7, y = j * 25, p = []; for (var m = 0; m < 14; m++) { var a = m / 14 * T.TAU; p.push(x + Math.cos(a) * (15.4 + Math.sin(a * 5 + i) * 1.6), y + Math.sin(a) * (12.8 + Math.cos(a * 4 + j) * 1.4)); } var F = T.P(Z.curva(p, true, 3)); aguada(c, F, j % 2 ? "#a9bf6c" : "#8aa956", 0.35); T.S(c, F, TI, 1.1); c.beginPath(); for (m = 0; m < 6; m++) buril(c, x + 13 - m, y + 1 + m * 1.8, x + 3 - m, y + 3 + m * 1.7, 0.4); c.fillStyle = tk; c.fill(); } }), -100, -100, 200, 200);
    var ab = 0.55 + 0.45 * Math.sin(t * 1.9 - 1); [[-30, 22, 1], [38, -16, 0.92], [6, 66, 0.7], [-54, -48, 0.72]].forEach(function (s, n) { k.save(); k.translate(s[0], s[1]); k.scale(s[2], s[2]); k.rotate(0.3 * (n % 2 ? 1 : -1)); T.F(k, T.E(0, 0, 25, 18), "#dbe3a9"); T.S(k, T.E(0, 0, 25, 18), TI, 1.5); var h = 2 + 6.4 * ab; T.F(k, T.E(0, 0, 17, h), "#26301c"); [-1, 1].forEach(function (d) { var F = function (m) { m.moveTo(-23, 0); m.bezierCurveTo(-18, d * 17, 18, d * 17, 23, 0); m.bezierCurveTo(12, d * (h + 1), -12, d * (h + 1), -23, 0); }; T.F(k, F, "#a9c264"); T.S(k, F, TI, 1.4); k.beginPath(); for (var i = 0; i < 9; i++) buril(k, -15 + i * 3.8, d * 13.4, -14 + i * 3.6, d * (h + 3.4), 0.45); k.fillStyle = TI; k.fill(); }); k.restore();
      for (var i = 0; i < 5; i++) { var u = (t * 0.45 + i / 5 + n * 0.21) % 1; k.globalAlpha = 0.85 * Math.sin(u * Math.PI) * (0.4 + 0.6 * ab); var vx = s[0] + Math.sin(u * 6 + i * 2 + n) * 8 + (i - 2) * 3, vy = s[1] - u * 62, R = 3 + u * 9; k.beginPath(); for (var m = 0; m <= 14; m++) { var a = m / 14 * 5.2 + u * 3, r = R * (1 - m / 22); k.lineTo(vx + Math.cos(a) * r, vy + Math.sin(a) * r); } k.strokeStyle = "#f4fbfb"; k.lineWidth = 4; k.stroke(); k.strokeStyle = "#2f6d86"; k.lineWidth = 1.6; k.stroke(); } k.globalAlpha = 1; }); }
  var VISTAS = [null, vistaRaiz, vistaTallo, vistaHoja];
  function lupa(c, x, y, R, n, t, ac, q, ang, z, px) { /* se dibuja a tamaño fijo y z la achica en los viajes */
    var R1 = R; R = R / z;
    c.save(); c.translate(x, y); c.save(); c.translate(14, 20); T.F(c, T.C(0, 0, R1 + 14), "rgba(60,38,12,.25)"); c.rotate(ang); T.F(c, T.R(R + 10, -15, R * 1.25, 30, 14), "rgba(60,38,12,.25)"); c.restore();
    c.save(); c.beginPath(); T.C(0, 0, R1)(c); c.clip(); c.scale(R1 / 100, R1 / 100); VISTAS[n](c, null, t, ac, q); c.restore();
    /* vidrio, aro de bronce y mango torneado, también rayados */
    var S0 = 2.6 * R + 60; c.drawImage(T.hacer("bo-lupa" + ang, S0 * 2 * px, S0 * 2 * px, function (c) { c.scale(px, px); c.translate(S0, S0); c.lineCap = "round";
    T.F(c, T.C(0, 0, R), T.rad(c, -R * 0.3, -R * 0.35, R * 0.2, R * 1.05, ["rgba(255,255,250,.14)", "rgba(255,255,250,0)", "rgba(50,36,14,.36)"])); c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(0, 0, R * 0.86, 3.5, 4.5); c.strokeStyle = "#fffdf2"; c.lineWidth = 7; c.stroke(); c.restore();
    c.save(); c.rotate(ang); var L = R * 1.2, F = function (k) { k.moveTo(R + 20, -10); k.bezierCurveTo(R + 40, -14, R + 44, -20, R + 62, -19); k.bezierCurveTo(R + L * 0.7, -25, R + L, -20, R + L + 14, -8); k.quadraticCurveTo(R + L + 20, 0, R + L + 14, 8); k.bezierCurveTo(R + L, 20, R + L * 0.7, 25, R + 62, 19); k.bezierCurveTo(R + 44, 20, R + 40, 14, R + 20, 10); k.closePath(); }; T.F(c, F, "#b98654"); T.F(c, F, T.lin(c, 0, -22, 0, 22, ["rgba(255,236,196,.55)", "rgba(150,92,46,.1)", "rgba(70,34,10,.6)"])); c.save(); c.beginPath(); F(c); c.clip(); c.beginPath(); for (var i = 0; i < 40; i++) buril(c, R + 24 + i * L / 40, 22, R + 28 + i * L / 40, 2 - 8 * T.azar(i), 1.1, 1); c.fillStyle = TI; c.fill(); c.restore(); T.S(c, F, TI, 3.2); T.F(c, T.R(R + 8, -13, 22, 26, 4), "#d8b25c"); T.S(c, T.R(R + 8, -13, 22, 26, 4), TI, 2.6); c.restore();
    T.S(c, T.C(0, 0, R + 7), "#cfa24a", 15); c.beginPath(); for (i = 0; i < 90; i++) { var a = -0.7 + i / 90 * 3.1; buril(c, Math.cos(a) * (R + 14), Math.sin(a) * (R + 14), Math.cos(a) * (R + 4), Math.sin(a) * (R + 4), 0.9); } c.fillStyle = TI; c.fill(); T.S(c, T.C(0, 0, R + 15), TI, 3); T.S(c, T.C(0, 0, R - 0.5), TI, 2.6); }), -S0 * z, -S0 * z, S0 * 2 * z, S0 * 2 * z); c.restore();
  }

  function lugares(e) {
    if (e.vertical) return { m: [38, 104, 824, 1400], tit: [450, 206, 720, 130, 78], por: [450, 240, 720, 176, 84], pl: [312, 880, 0.78], lu: [[604, 1000], [618, 740], [618, 590]], R: 196, ang: 0.72, ley: [450, 1300, 720, 200, 84], fg: [450, 1184] };
    if (e.cuadrado) return { m: [18, 18, 864, 864], tit: [450, 74, 780, 60, 50], por: [620, 250, 460, 330, 88], pl: [232, 474, 0.56], lu: [[620, 448], [622, 384], [622, 330]], R: 166, ang: 0.75, ley: [450, 786, 780, 130, 64], fg: [620, 676] };
    return { m: [26, 24, 1548, 852], tit: [1050, 92, 960, 64, 54], por: [1090, 330, 760, 420, 128], pl: [380, 542, 0.84], lu: [[930, 440], [950, 410], [930, 372]], R: 214, ang: 0.34, ley: [1130, 760, 800, 170, 78], fg: [1360, 300] };
  }
  var META = [null, [96, 170], [2, -150], [136, -178]]; /* qué punto de la planta mira la lupa */
  function lamina(e, k) {
    var W = e.W, H = e.H, l = lugares(e), i; k.fillStyle = T.lin(k, 0, 0, W, H, ["#f3ebd6", "#efe5cd", "#e3d5b3"]); k.fillRect(0, 0, W, H); k.save(); k.globalCompositeOperation = "multiply";
    for (i = 0; i < 40; i++) { var x = T.azar(i) * W, y = T.azar(i + 60) * H, r = 50 + T.azar(i + 30) * 230; k.fillStyle = T.rad(k, x, y, 0, r, ["rgba(200,166,104,.15)", "rgba(200,166,104,0)"]); k.fillRect(x - r, y - r, r * 2, r * 2); } for (i = 0; i < 46; i++) { x = T.azar(i + 90) * W; y = T.azar(i + 160) * H; r = 1.5 + Math.pow(T.azar(i + 2), 3) * 11; T.F(k, T.C(x, y, r), T.rad(k, x, y, 0, r, ["rgba(158,104,46,.36)", "rgba(158,104,46,.08)"])); }
    [[0, 0, 80, 0], [W, 0, W - 80, 0], [0, 0, 0, 80], [0, H, 0, H - 80]].forEach(function (g) { k.fillStyle = T.lin(k, g[0], g[1], g[2], g[3], ["rgba(160,116,54,.4)", "rgba(180,140,80,0)"]); k.fillRect(0, 0, W, H); }); k.restore();
    var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#7a6238", "papel", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.55) * 0.55; }, 1); k.fillRect(0, 0, W, H);
    /* huella de la plancha y recuadro doble con florcitas en las esquinas */
    var m = l.m, tk = tinta(k), re = function (d, an) { [[m[0] + d, m[1] + d, m[0] + m[2] - d, m[1] + d], [m[0] + m[2] - d, m[1] + d, m[0] + m[2] - d, m[1] + m[3] - d], [m[0] + m[2] - d, m[1] + m[3] - d, m[0] + d, m[1] + m[3] - d], [m[0] + d, m[1] + m[3] - d, m[0] + d, m[1] + d]].forEach(function (p) { Z.llenar(k, Z.trazo(p, { a: an, mov: 0.4, paso: 30, s: 5 }), 1, tk); }); }; T.S(k, T.R(m[0] - 9, m[1] - 9, m[2] + 18, m[3] + 18, 8), "rgba(255,252,238,.8)", 4); T.S(k, T.R(m[0] - 12, m[1] - 12, m[2] + 24, m[3] + 24, 10), "rgba(120,86,40,.3)", 3); re(0, 4.4); re(10, 1.6);
    k.save(); k.translate(l.pl[0], l.pl[1]); k.scale(l.pl[2], l.pl[2]); planta(k); k.restore();
  }
  function armar(e, c) {
    var l = lugares(e), f = function (s, q, op) { return Z.frase(c, s, Object.assign({ x: q[0], y: q[1], w: q[2], h: q[3], max: q[4], fuente: FN, peso: 400, color: TI, baila: 0.25, inter: 1.04 }, op)); }, o = { por: f(e.titulo, l.por, { italica: true }), tit: f(e.titulo, l.tit, { italica: true }), ley: [] }; [1, 2, 3].forEach(function (n) { o.ley[n] = f(e.pasos[n].texto, l.ley); }); return o;
  }
  /* escribe con tinta fresca: la letra entra oscura y se asienta */
  function escribe(c, its, q, sale) { var tk = tinta(c), n = its.length; its.forEach(function (it, i) { var u = T.clamp(q * (n + 6) / 6 - i / 6); if (u <= 0) return; c.save(); c.globalAlpha = sale; Z.letra(c, it, u, tk); if (it.tam < 90) Z.letra(c, it, u, tk, 0.6, 0); c.restore(); }); }

  MybMotor.registrar("botanica", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var o = Z.memo("bo" + Z.clave(e, [FN]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t, P = l.pl, i = e.i, pos = function (u, v) { return [P[0] + u * P[2], P[1] + v * P[2]]; }, ac = e.ac("#3f8fb0");
      e.capa("lamina", function (k) { lamina(e, k); });
      /* la plancha se estampa: la planta aparece desde la raíz hacia la flor */
      var na = T.suave(e.kl(0, 1.15, 0.1)); if (na < 1) { c.save(); var y1 = P[1] + 345 * P[2], y0 = P[1] - 625 * P[2], y = T.lerp(y1, y0, na); c.beginPath(); c.rect(l.m[0] + 16, y0, (e.vertical ? l.m[2] : P[0] + 330 * P[2]) - (e.vertical ? 32 : l.m[0]), y - y0); c.clip(); var g = T.tela("bo-tapa", W * e.px, H * e.px).getContext("2d"); c.drawImage(T.hacer("bo-liso", W * e.px, H * e.px, function (k) { k.scale(e.px, e.px); k.fillStyle = T.lin(k, 0, 0, W, H, ["#f3ebd6", "#efe5cd", "#e3d5b3"]); k.fillRect(0, 0, W, H); var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#7a6238", "papel", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.55) * 0.55; }, 1); k.fillRect(0, 0, W, H); }), 0, 0, W, H); c.restore(); }
      /* gotas en toda la planta: de la tierra a la raíz, por el tallo y a las hojas */
      var gu = function (u, k) { var y; if (u < 0.3) { var r = ramas()[(k * 5) % ramas().length][0], n = r.length / 2 - 1, z = Math.floor((1 - u / 0.3) * n); return pos(r[z * 2], r[z * 2 + 1]); } if (u < 0.72) { y = T.lerp(4, HOJAS[k % 6][0], (u - 0.3) / 0.42); return pos(TALLO(y), y); } var h = HOJAS[k % 6], v = (u - 0.72) / 0.28, L = 22 + h[2] * v * 0.92; return pos(TALLO(h[0]) + h[1] * (Math.cos(h[3]) * L), h[0] + Math.sin(h[3]) * L - h[2] * 0.07 * Math.sin(v * 2.6)); };
      var tope = i === 0 ? 0 : i === 1 ? 0.3 : i === 2 ? 0.72 : 1; if (tope) for (var k = 0; k < 24; k++) { var u = (t * 0.16 + k / 24) % 1; if (u > tope) continue; var p = gu(u, k), al = T.clamp(u * 14) * T.clamp((1 - u) * 8); c.globalAlpha = al; gota(c, p[0], p[1], 7.6 * P[2] + 1, 0); } c.globalAlpha = 1;
      if (i === 3) for (k = 0; k < 14; k++) { u = (t * 0.36 + k / 14) % 1; var h = HOJAS[k % 6], q = pos(TALLO(h[0]) + h[1] * Math.cos(h[3]) * h[2] * (0.45 + 0.5 * T.azar(k)), h[0] + Math.sin(h[3]) * h[2] * (0.45 + 0.5 * T.azar(k)) - 16); c.save(); c.globalAlpha = Math.sin(u * Math.PI) * 0.8; c.translate(q[0] + Math.sin(u * 5 + k) * 8, q[1] - u * 74); c.beginPath(); for (var m = 0; m <= 20; m++) { var a = m / 20 * 4.6 + k, r = (5 + u * 9) * (1 - m / 30); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.strokeStyle = "#2f6d86"; c.lineWidth = 2.4; c.stroke(); c.restore(); }
      /* la lupa va de la raíz al tallo y del tallo a la hoja */
      if (i > 0) { var en = T.suave(e.kl(1, 0.75, 0)), v2 = T.suave(e.kl(2, 0.8, 0)), v3 = T.suave(e.kl(3, 0.8, 0)), mez = function (a, b, d, j) { return T.lerp(T.lerp(a[j], b[j], v2), d[j], v3); }, x = mez(l.lu[0], l.lu[1], l.lu[2], 0), yy = mez(l.lu[0], l.lu[1], l.lu[2], 1) + Math.sin(t * 1.1) * 4, M = pos(mez(META[1], META[2], META[3], 0), mez(META[1], META[2], META[3], 1)); x = T.lerp(W + 460, x, en); var ex = 1 - 0.1 * Math.sin(Math.PI * T.clamp(i === 2 ? v2 : i === 3 ? v3 : 0));
        /* cono de aumento entre el detalle y la planta */
        var a0 = Math.atan2(yy - M[1], x - M[0]), rr = 17 * P[2] + 4, R = l.R * ex; c.globalAlpha = en; T.S(c, T.C(M[0], M[1], rr), "#fbf6e6", 7); T.S(c, T.C(M[0], M[1], rr), TI, 3); c.setLineDash([10, 7]); [-1, 1].forEach(function (d) { T.L(c, [M[0] + Math.cos(a0 + d * 1.5) * rr, M[1] + Math.sin(a0 + d * 1.5) * rr, x + Math.cos(a0 + d * 1.62) * (R + 14), yy + Math.sin(a0 + d * 1.62) * (R + 14)], "#fbf6e6", 5); T.L(c, [M[0] + Math.cos(a0 + d * 1.5) * rr, M[1] + Math.sin(a0 + d * 1.5) * rr, x + Math.cos(a0 + d * 1.62) * (R + 14), yy + Math.sin(a0 + d * 1.62) * (R + 14)], TI, 2.4); }); c.setLineDash([]); c.globalAlpha = 1;
        lupa(c, x, yy, R, i === 2 && v2 < 0.5 ? 1 : i === 3 && v3 < 0.5 ? 2 : i, t, ac, 1, l.ang, ex, e.px); }
      /* textos grabados */
      if (i === 0) { escribe(c, o.por.its, T.clamp((e.lt - 0.15) / 1.1), 1); var b = o.por.caja, w = T.suave((e.lt - 1.0) / 0.5) * b.w * 0.4; if (w > 1) { linea(c, [b.x + b.w / 2 - w, b.y + b.h + 16, b.x + b.w / 2 + w, b.y + b.h + 16], 4); T.F(c, T.P([b.x + b.w / 2 - 13, b.y + b.h + 16, b.x + b.w / 2, b.y + b.h + 8, b.x + b.w / 2 + 13, b.y + b.h + 16, b.x + b.w / 2, b.y + b.h + 24]), e.ac("#b8543f")); } }
      else { escribe(c, o.tit.its, i === 1 ? T.clamp(e.lt / 0.5) : 1, 1); var bt = o.tit.caja; linea(c, [bt.x + bt.w * 0.1, bt.y + bt.h + 5, bt.x + bt.w * 0.9, bt.y + bt.h + 5], 2.6); escribe(c, o.ley[i].its, T.clamp((e.lt - 0.2) / 0.75), 1); if (i > 1 && e.lt < 0.25) escribe(c, o.ley[i - 1].its, 1, 1 - e.lt / 0.25);
        T.tipo(c, e.cuadrado ? 40 : 50, FN, 400, true); c.fillStyle = e.ac("#b8543f"); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Fig. " + i, l.fg[0], l.fg[1]); }
      var r2 = Math.max(W, H); c.fillStyle = T.rad(c, W * 0.46, H * 0.44, r2 * 0.32, r2 * 0.72, ["rgba(70,44,10,0)", "rgba(70,44,10,.22)"]); c.fillRect(0, 0, W, H);
    }
  });
})();
