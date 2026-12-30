/* Dibujo de patente · ¿Cómo funciona un cierre? */
(function () {
  var T = MybMotor.T, FN = "Old Standard TT", TI = "#1c1a17";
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
  function tinta(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 5, 2); return Z.tinta(c, col || TI, "t", function (i) { return 0.96 - 0.4 * T.clamp((a[i] - 0.66) * 6) - 0.16 * b[i]; }, 1); }
  function pinta(k, it, q) { var col = tinta(k, it.c); if (it.tipo === "l") { Z.letra(k, it, q, col); return; } k.globalAlpha = it.op || 1; Z.llenar(k, it, q, col); }
  /* buril: línea que engorda en el medio y muere en punta */
  function buril(c, x0, y0, x1, y1, w, comba) { var dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * (comba || 0), my = (y0 + y1) / 2 + ny * (comba || 0); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); c.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); }

  /* diente: la raíz está en y = 0 (cinta) y la cabeza crece hacia +y. Unidades: paso 34, cabeza en y ≈ 58 */
  function diente(q) { q.moveTo(-9, -18); q.lineTo(9, -18); q.lineTo(9, 22); q.bezierCurveTo(9, 30, 15.5, 31, 15.5, 40); q.bezierCurveTo(15.5, 50, 10, 57, 5, 58); q.bezierCurveTo(3, 53, -3, 53, -5, 58); q.bezierCurveTo(-10, 57, -15.5, 50, -15.5, 40); q.bezierCurveTo(-15.5, 31, -9, 30, -9, 22); q.closePath(); }
  function spDiente(px, fino) { /* sello del diente ya grabado */
    var es = Math.max(0.5, Math.round(px * 8) / 8), n = Math.ceil(96 * es); return T.hacer("pt-d" + fino, n, n, function (k) {
      k.scale(es, es); k.translate(48, 28); k.lineJoin = "round"; T.F(k, diente, "#f3ebd7"); k.save(); k.beginPath(); diente(k); k.clip(); k.beginPath(); var i, m = fino ? 30 : 11;
      for (i = 0; i < m; i++) { var y = T.lerp(-17, 57, (i + 0.5) / m), L = y > 26 ? 15.5 : 9; buril(k, L, y, L * (0.05 + 0.32 * T.azar(i)) - (y > 48 ? 6 : 0), y - 1.4, fino ? 0.55 : 1.0, 1); }
      for (i = 0; i < m; i++) { y = T.lerp(22, 57, (i + 0.5) / m); buril(k, -15.5, y, -9 + 2 * T.azar(i + 5), y - 1, fino ? 0.35 : 0.6, 0); } k.fillStyle = TI; k.fill();
      if (fino) { k.beginPath(); for (i = 0; i < 9; i++) buril(k, 14 - i * 1.6, 28 + i * 0.6, 12 - i * 1.4, 50 + i * 0.7, 0.4, 1.4); k.fill(); T.F(k, T.E(-4, 36, 3.4, 8), "rgba(243,235,215,.95)"); } k.restore();
      T.S(k, diente, TI, fino ? 1.35 : 2.6); if (!fino) { k.save(); k.globalAlpha = 0.6; T.L(k, [16.8, 34, 17.2, 44, 9, 57], TI, 2); k.restore(); }
    });
  }
  var PASO = 34, ENG = 24; /* media distancia entre raíces cuando está cerrado */
  function abre(x) { if (x < -46) return 0; if (x < 92) { var u = x + 46; return 0.0027 * u * u; } var g = 0.0027 * 138 * 138, m = 0.745, G = 74; return g + G * (1 - Math.exp(-(x - 92) * m / G)); }
  /* cierre completo: carro en u = s. o: { x0, x1, mostrar 0..1, sinCarro, px } */
  function cierre(c, s, o) {
    var x0 = o.x0, x1 = o.x1, tk = tinta(c), sp = spDiente(o.px, 0), lado = function (d) {
      var y = function (x) { return d * (ENG + (o.sinCarro ? o.gap || 0 : abre(x - s))); }, borde = [], fuera = [], x, i, n = 0;
      for (x = x0; x <= x1; x += 16) { borde.push(x, y(x)); fuera.push(x, y(x) + d * 122); }
      /* cinta: tela asargada */
      c.beginPath(); c.moveTo(borde[0], borde[1]); for (i = 2; i < borde.length; i += 2) c.lineTo(borde[i], borde[i + 1]); for (i = fuera.length - 2; i >= 0; i -= 2) c.lineTo(fuera[i], fuera[i + 1]); c.closePath(); c.fillStyle = "rgba(255,250,234,.3)"; c.fill(); c.save(); c.clip();
      c.beginPath(); for (x = x0 - 40; x < x1 + 40; x += 12) { var a = y(x), h = 1.0 + 0.9 * T.ruido(x * 0.013, d + 4); buril(c, x, a + d * 26, x + 22, a + d * 66, h * 0.8); buril(c, x + 22, a + d * 70, x, a + d * 112, h); if ((n++) % 2) buril(c, x + 4, a + d * 100, x + 12, a + d * 121, 1.3); } c.fillStyle = tk; c.fill(); c.restore();
      [[0, 3.2], [22, 2], [68, 1.4], [122, 3.4]].forEach(function (q) { c.beginPath(); for (i = 0; i < borde.length; i += 2) { if (i) c.lineTo(borde[i], borde[i + 1] + d * q[0]); else c.moveTo(borde[i], borde[i + 1] + d * q[0]); } c.strokeStyle = TI; c.lineWidth = q[1]; c.stroke(); });
      var pes = d < 0 ? 0 : PASO / 2; for (x = Math.ceil((x0 - pes) / PASO) * PASO + pes, i = 0; x < x1; x += PASO, i++) { var q = o.mostrar === undefined ? 1 : T.clamp(o.mostrar * ((x1 - x0) / PASO + 4) - (x - x0) / PASO); if (q <= 0) continue; var an = Math.atan2(y(x + 6) - y(x - 6), 12); c.save(); c.translate(x, y(x)); c.rotate(an); if (d > 0) c.scale(1, -1); if (q < 1) { c.beginPath(); c.rect(-30, -30, 60, 100 * q); c.clip(); } c.drawImage(sp, -48, -28, 96, 96); c.restore(); }
    };
    lado(-1); lado(1); if (!o.sinCarro) carro(c, s, o.sale === undefined ? 1 : o.sale, tk);
  }
  /* carro en corte: paredes que juntan y cuña que separa */
  function carro(c, s, a, tk) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(s, 0); var pared = function (d) { return function (q) { q.moveTo(-104, d * 49); q.bezierCurveTo(-40, d * 49, 0, d * 58, 40, d * 78); q.lineTo(104, d * 106); q.quadraticCurveTo(122, d * 112, 122, d * 128); q.lineTo(110, d * 138); q.bezierCurveTo(50, d * 116, 0, d * 86, -60, d * 78); q.lineTo(-100, d * 77); q.quadraticCurveTo(-112, d * 64, -104, d * 49); q.closePath(); }; }, cuna = function (q) { q.moveTo(24, 0); q.bezierCurveTo(46, -10, 74, -26, 106, -46); q.quadraticCurveTo(124, -34, 124, 0); q.quadraticCurveTo(124, 34, 106, 46); q.bezierCurveTo(74, 26, 46, 10, 24, 0); q.closePath(); };
    [pared(-1), pared(1), cuna].forEach(function (f, i) {
      c.save(); c.shadowColor = "rgba(60,40,10,.35)"; c.shadowBlur = 6; c.shadowOffsetX = 3; c.shadowOffsetY = 4; T.F(c, f, "#f3ebd7"); c.restore(); c.save(); c.beginPath(); f(c); c.clip(); c.beginPath(); for (var x = -300; x < 300; x += 8.5) { if (i === 1) buril(c, x - 150, 150, x, 0, 1.6); else if (i === 0) buril(c, x - 150, 0, x, -150, 1.6); else buril(c, x - 60, -60, x + 60, 60, 1.8); } c.fillStyle = tk; c.fill(); c.restore(); T.S(c, f, TI, 4.4); });
    /* tirador, en línea fina porque está por delante del corte */
    c.setLineDash([13, 8]); T.S(c, T.R(-250, -23, 190, 46, 20), TI, 2.6); T.S(c, T.R(-232, -10, 60, 20, 10), TI, 2.2); T.S(c, T.R(-86, -34, 60, 68, 12), TI, 2.6); c.setLineDash([]); c.restore();
  }

  function lugares(e) {
    if (e.vertical) return { m: [44, 108, 812, 1384], cab: [450, 192, 730, 110, 52], big: [450, 330, 740, 250, 104], fig: [450, 742], rot: true, esc: 0.96, r0: [-372, 372], ley: [450, 1290, 730, 180, 84], fg: [450, 1166], por: [450, 960], num: 46 };
    if (e.cuadrado) return { m: [22, 22, 856, 856], cab: [450, 82, 780, 60, 44], big: [450, 220, 780, 220, 92], fig: [450, 392], rot: false, esc: 0.72, r0: [-560, 560], ley: [450, 756, 780, 150, 68], fg: [450, 650], por: [450, 600], num: 40 };
    return { m: [28, 26, 1544, 848], cab: [800, 88, 1300, 60, 48], big: [800, 212, 1340, 230, 116], fig: [800, 388], rot: false, esc: 0.92, r0: [-790, 790], ley: [800, 790, 930, 110, 76], fg: [800, 700], por: [800, 590], num: 44 };
  }
  var pap = function (e, k, n) { /* papel de archivo: amarillo desparejo, manchas, borde sellado */
    var W = e.W, H = e.H, l = lugares(e), i, base = "#eee5cf"; k.fillStyle = T.lin(k, 0, 0, W, H, ["#f2ead6", base, "#e2d5b5"]); k.fillRect(0, 0, W, H);
    k.save(); k.globalCompositeOperation = "multiply"; for (i = 0; i < 34; i++) { var x = T.azar(i + n * 9) * W, y = T.azar(i + 60 + n) * H, r = 60 + T.azar(i + 30) * 240; k.fillStyle = T.rad(k, x, y, 0, r, ["rgba(196,164,104,.13)", "rgba(196,164,104,0)"]); k.fillRect(x - r, y - r, r * 2, r * 2); }
    for (i = 0; i < 26; i++) { x = T.azar(i + 90 + n * 7) * W; y = T.azar(i + 160 + n * 3) * H; r = 1.5 + T.azar(i + 2) * 5; T.F(k, T.C(x, y, r), T.rad(k, x, y, 0, r, ["rgba(140,92,38,.4)", "rgba(140,92,38,.12)"])); } var b = 70; [[0, 0, b, 0], [W, 0, W - b, 0], [0, 0, 0, b], [0, H, 0, H - b]].forEach(function (g) { k.fillStyle = T.lin(k, g[0], g[1], g[2], g[3], ["rgba(150,108,48,.42)", "rgba(180,140,80,0)"]); k.fillRect(0, 0, W, H); }); k.restore();
    var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#7a6238", "papel", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.55) * 0.5; }, 1); k.fillRect(0, 0, W, H);
    var li = tinta(k), re = function (q, an) { [[q[0], q[1], q[0] + q[2], q[1]], [q[0] + q[2], q[1], q[0] + q[2], q[1] + q[3]], [q[0] + q[2], q[1] + q[3], q[0], q[1] + q[3]], [q[0], q[1] + q[3], q[0], q[1]]].forEach(function (p) { Z.llenar(k, Z.trazo(p, { a: an, mov: 0.4, paso: 30, s: 5 }), 1, li); }); }; re(l.m, 4); re([l.m[0] + 9, l.m[1] + 9, l.m[2] - 18, l.m[3] - 18], 1.5);
  };
  /* número de referencia con su línea ondulada */
  function ref(c, l, s, x, y, u, v, q, tam) { /* x y: rótulo; u v: punto que señala (en pantalla) */
    if (q <= 0) return; var tk = tinta(c); T.tipo(c, tam, FN, 400, true); var w = c.measureText(s).width / 2 + 12, a = Math.atan2(v - y, u - x), hor = Math.abs(Math.cos(a)) * 1.0, x0 = x + Math.sign(u - x) * (hor > 0.75 ? w : 0), y0 = y + (hor > 0.75 ? 0 : Math.sign(v - y) * tam * 0.55); Z.llenar(c, Z.trazo(Z.curva([x0, y0, T.lerp(x0, u, 0.35) + 9, T.lerp(y0, v, 0.35) - 6, T.lerp(x0, u, 0.7) - 7, T.lerp(y0, v, 0.7) + 5, u, v]), { a: 3, mov: 0.3, s: 4 }), q, tk); T.F(c, T.C(u, v, q > 0.95 ? 4 : 0.1), TI); c.save(); c.globalAlpha = T.clamp(q * 3); c.fillStyle = tk; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y); c.restore();
  }
  function flecha(c, x0, y0, x1, y1, a) { var g = Math.atan2(y1 - y0, x1 - x0), t = tinta(c); Z.llenar(c, Z.trazo([x0, y0, x1, y1], { a: a, mov: 0.2, s: 3 }), 1, t); T.F(c, T.P([x1 + Math.cos(g) * a * 2, y1 + Math.sin(g) * a * 2, x1 + Math.cos(g + 2.6) * a * 5, y1 + Math.sin(g + 2.6) * a * 5, x1 - Math.cos(g) * a * 2.4, y1 - Math.sin(g) * a * 2.4, x1 + Math.cos(g - 2.6) * a * 5, y1 + Math.sin(g - 2.6) * a * 5]), t); }

  function armar(e, c) { /* lo que se escribe a pluma: portada, leyendas y firma */
    var l = lugares(e), o = [], f = function (s, q, op) { return Z.frase(c, s, Object.assign({ x: q[0], y: q[1], w: q[2], h: q[3], max: q[4], fuente: FN, peso: 700, color: TI, baila: 0, inter: 1.08 }, op)); };
    var g = Z.guion(), t = f(e.titulo, l.big), b = t.caja; g.a(0.08).lote(t.its, 1.05); g.mas(Z.trazo([b.x, b.y + b.h + 10, b.x + b.w, b.y + b.h + 10], { a: 5, mov: 0.3, pres: [0.3, 1, 0.3] }), 0.2, 0.02); g.mas(Z.trazo([b.x + b.w * 0.12, b.y + b.h + 19, b.x + b.w * 0.88, b.y + b.h + 19], { a: 2, mov: 0.3 }), 0.15); o.push(g.listo());
    [1, 2, 3].forEach(function (n) {
      g = Z.guion(); var cab = f(e.titulo, l.cab), q = cab.caja, y = q.y + q.h + 8; cab.its.forEach(function (i) { i.t0 = -9; i.t1 = -8; g.its.push(i); }); var ry = Z.trazo([q.x - 20, y, q.x + q.w + 20, y], { a: 2.6, mov: 0.3 }); ry.t0 = -9; ry.t1 = -8; g.its.push(ry);
      var fi = f("Fig. " + n, [l.fg[0], l.fg[1], 300, 60, 50], {}).its; fi.forEach(function (i) { i.t0 = -9; i.t1 = -8; g.its.push(i); });
      g.a(e.pasos[n].ini + 0.42).lote(f(e.pasos[n].texto, l.ley, { italica: true, peso: 400 }).its, 0.7);
      if (n === 3) { var sx = l.m[0] + l.m[2] - (e.vertical ? 250 : 300), sy = l.m[1] + l.m[3] - (e.vertical ? 62 : 128), S = e.cuadrado ? 0 : 1; if (S) g.a(e.pasos[3].ini + 2.0).mas(Z.trazo(Z.curva([0, 0, 18, -44, 34, -52, 26, -8, 14, 14, 30, -14, 52, -22, 56, -4, 66, -20, 82, -18, 84, 0, 96, -48, 104, -58, 100, -4, 116, -18, 132, -20, 130, -2, 152, -22, 170, -6, 214, -16, 180, 10, 60, 20, 8, 22]).map(function (v, i) { return i % 2 ? sy + v : sx + v; }), { a: 4, mov: 0.3, pres: [0.7, 1, 0.3] }), 0.9); }
      o.push(g.listo());
    });
    return o;
  }
  /* figura de cada lámina */
  function figura(c, e, n) {
    var l = lugares(e), t = e.t, s = l.esc, px = e.px * s, rot = l.rot, a = l.r0, d = e.desde(n || 0), loc = function (u, v) { return rot ? [l.fig[0] - v * s, l.fig[1] + u * s] : [l.fig[0] + u * s, l.fig[1] + v * s]; };
    c.save(); c.beginPath(); var g = n ? l.fig : l.por, al = rot ? (a[1] - a[0]) * s : 400 * s; if (rot && n) c.rect(0, l.fig[1] + a[0] * s, e.W, al); else c.rect(l.fig[0] + a[0] * s, 0, (a[1] - a[0]) * s, e.H); c.clip(); c.translate(g[0], g[1]); if (rot && n) c.rotate(Math.PI / 2);
    if (n === 0) { var es = s * (e.vertical ? 1.25 : 1); c.scale(es, es); cierre(c, T.lerp(-330, 40, T.suave(d / 2.3)), { x0: a[0] - 20, x1: a[1] + 20, px: px }); c.restore(); return; }
    c.scale(s, s);
    if (n === 1) cierre(c, 0, { x0: a[0], x1: a[1], sinCarro: true, gap: 50 + 4 * Math.sin(t * 1.3), mostrar: T.clamp((d - 0.35) / 1.7), px: px });
    if (n === 2) cierre(c, T.lerp(a[0] + 90, a[1] - 190, T.suave((d - 0.7) / 2.7)), { x0: a[0], x1: a[1], px: px });
    if (n === 3) { /* ampliación */
      var K = rot ? 2.7 : 2.35, tir = Math.max(0, Math.sin((d - 0.9) * 3.4)) * T.clamp((d - 0.9) * 2) * 3, jun = T.suave((d - 0.15) / 0.8), sp = spDiente(px * K, 1), ho = T.lerp(74, ENG, jun) + tir * 0.35; c.scale(K, K);
      [-1, 1].forEach(function (D) { c.save(); c.scale(1, D); var y0 = -ho;  c.beginPath(); for (var x = -300; x < 300; x += 4.2) { buril(c, x, y0 - 13, x + 9, y0 - 32, 0.55); buril(c, x + 9, y0 - 34, x, y0 - 62, 0.6); } c.fillStyle = tinta(c); c.fill(); [[0, 1.6], [-11, 0.9], [-33, 0.7]].forEach(function (q) { T.L(c, [-300, y0 + q[0], 300, y0 + q[0]], TI, q[1]); }); for (x = -10; x < 11; x++) { c.save(); c.translate(x * PASO + (D > 0 ? 0 : PASO / 2), y0); c.drawImage(sp, -48, -28, 96, 96); c.restore(); } c.restore(); }); }
    c.restore();
    /* referencias */
    var N = l.num, q = function (es, du) { return T.clamp((d - es) / (du || 0.4)); }, r = function (sx, x, y, u, v, es) { var p = loc(u, v); ref(c, l, sx, x, y, p[0], p[1], q(es), N); }, V = e.vertical, C = e.cuadrado, X = l.fig[0], Y = l.fig[1];
    var Fl = function (u0, v0, u1, v1, w) { var a = loc(u0, v0), b = loc(u1, v1); flecha(c, a[0], a[1], b[0], b[1], w); };
    if (n === 1) { if (V) { r("diente", 450, Y - 372 - 34, -238, -20, 2.1); r("cinta", 170, Y - 372 - 34, -290, 130, 2.4); } else { r("diente", X - (C ? 170 : 260), Y + (C ? 208 : 262), -PASO * 5.5, 30, 2.1); r("cinta", X + (C ? 280 : 420), Y + (C ? 208 : 262), C ? 260 : 300, 130, 2.4); } }
    if (n === 2) { var S = T.lerp(a[0] + 90, a[1] - 190, T.suave((d - 0.7) / 2.7)); if (V) { r("carro", 170, Y - 372 - 34, S - 50, 66, 0.9); r("cuña", 720, Y + 372 + 30, S + 100, -14, 1.2); } else { r("carro", T.clamp(X + S * s - 130, C ? 90 : 110, e.W - (C ? 330 : 560)), Y + (C ? 208 : 262), S - 60, 66, 0.9); r("cuña", T.clamp(X + S * s + 230, 0, e.W - (C ? 90 : 120)), Y + (C ? 208 : 262), S + 108, 20, 1.2); } if (d > 0.7 && d < 3.4) { var m = 6 * Math.sin(t * 8); c.globalAlpha = T.clamp((3.4 - d) * 3); if (V) Fl(S - 40 + m, -(e.W / 2 - 92) / s, S + 70 + m, -(e.W / 2 - 92) / s, 7); else Fl(S - 190 + m, -196, S - 60 + m, -196, 7); c.globalAlpha = 1; } }
    if (n === 3) { var Q = 1 + 0.3 * Math.max(0, Math.sin((d - 0.9) * 3.4)); if (d > 0.9) { var z = V ? 330 : C ? 150 : 150; if (V) { [-1, 1].forEach(function (D) { Fl(-200, D * 300, -200, D * (300 + 64 * Q), 9); Fl(200, D * 300, 200, D * (300 + 64 * Q), 9); }); } else [-1, 1].forEach(function (D) { [-1, 1].forEach(function (h) { Fl(h * (C ? 420 : 560), D * 160, h * (C ? 420 : 560), D * (160 + 52 * Q), 9); }); }); } var kk = (V ? 2.7 : 2.35); r("cabeza", V ? 240 : X - (C ? 200 : 330), V ? Y - 408 : Y + (C ? 208 : 262), V ? -PASO * 2 * kk : -PASO * kk * 2, 14 * kk, 1.3); r("cuello", V ? 660 : X + (C ? 200 : 330), V ? Y + 392 : Y + (C ? 208 : 262), (V ? PASO * 2 : PASO * 2) * kk, -9 * kk, 1.6); }
  }
  function plumin(c, x, y, alto, s) { c.save(); c.save(); c.translate(x + 9 + alto * 40, y + 10 + alto * 44); c.rotate(0.9); c.scale(s, s); T.F(c, T.P([0, 0, 60, -10, 420, -8, 420, 8, 60, 10]), "rgba(60,40,12," + (0.3 - alto * 0.12) + ")"); c.restore(); c.translate(x + alto * 14, y - alto * 24); c.rotate(0.85); c.scale(s, s); T.F(c, function (k) { k.moveTo(0, 0); k.bezierCurveTo(22, -4, 36, -14, 62, -12); k.lineTo(82, -9); k.lineTo(82, 9); k.lineTo(62, 12); k.bezierCurveTo(36, 14, 22, 4, 0, 0); }, T.lin(c, 0, -13, 0, 13, ["#f4f1e8", "#a7a297", "#4b4740"])); T.L(c, [4, 0, 44, 0], "#1c1a17", 1.6); T.F(c, T.C(46, 0, 3.4), "#1c1a17"); T.F(c, T.P([0, 0, 16, -4, 26, -7, 26, 7, 16, 4]), "rgba(20,18,24,.75)"); T.F(c, T.R(78, -10, 24, 20, 3), T.lin(c, 0, -10, 0, 10, ["#f0d79a", "#b98d3e", "#6b4c18"])); T.F(c, function (k) { k.moveTo(100, -9); k.bezierCurveTo(170, -16, 260, -9, 430, -4); k.lineTo(430, 4); k.bezierCurveTo(260, 9, 170, 16, 100, 9); k.closePath(); }, T.lin(c, 0, -13, 0, 13, ["#a86a41", "#6e3b1f", "#381a0b"])); T.L(c, [112, -7, 180, -11, 300, -6], "rgba(255,220,180,.5)", 2.4); c.restore(); }

  MybMotor.registrar("patente", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var L = Z.memo("pa" + Z.clave(e, [FN]), function () { return armar(e, c); }), W = e.W, H = e.H, t = e.t, i = e.i, d = e.desde(i);
      var lamina = function (n) {
        c.drawImage(T.hacer("pt-papel" + n % 2, W * e.px, H * e.px, function (k) { k.scale(e.px, e.px); k.lineCap = "round"; pap(e, k, n % 2); }), 0, 0, W, H);
        figura(c, e, n); Z.capa(c, e, "tinta" + n, L[n], t, { w: W, h: H, esc: 1.1, pinta: pinta });
      };
      /* la lámina de arriba se retira y deja ver la que sigue */
      var pasa = i > 0 ? T.clamp(d / 0.62) : 1, zz = 1 + 0.012 * T.clamp(d / 4);
      c.save(); c.translate(W / 2, H / 2); c.scale(zz, zz); c.translate(-W / 2, -H / 2); lamina(i); c.restore();
      if (pasa < 1) { var q = pasa * pasa * (3 - 2 * pasa); c.fillStyle = "rgba(50,34,10," + 0.3 * (1 - q) + ")"; c.fillRect(0, 0, W, H); c.save(); if (e.vertical) { c.translate(-q * 40, -q * (H + 120)); } else c.translate(-q * (W + 160), -q * 60); c.translate(0, H); c.rotate(-0.1 * q); c.translate(0, -H); c.save(); c.shadowColor = "rgba(40,24,4,.65)"; c.shadowBlur = 30 * e.px; c.shadowOffsetX = 14 * e.px; c.shadowOffsetY = 16 * e.px; c.fillStyle = "#e6dabd"; c.fillRect(0, 0, W, H); c.restore(); lamina(i - 1); c.restore(); }
      var m = Z.mano(L[i], t, [W + 60, H * 0.84]); if (m.x < W + 50 && pasa >= 1 || i === 0 && m.x < W + 50) plumin(c, m.x, m.y, m.alto, e.cuadrado ? 0.62 : 0.78);
      var r = Math.max(W, H); c.fillStyle = T.rad(c, W * 0.46, H * 0.44, r * 0.32, r * 0.72, ["rgba(70,44,10,0)", "rgba(70,44,10,.26)"]); c.fillRect(0, 0, W, H);
    }
  });
})();
