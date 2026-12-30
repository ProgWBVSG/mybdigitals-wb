/* Lápiz y boceto · ¿Cómo se dibuja una cara? */
(function () {
  var T = MybMotor.T, FN = "Homemade Apple", FT = "Nothing You Could Do";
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
  var GRIS = "#2e2d2b";
  /* grafito: brilla en los picos del papel y deja los valles sin tocar */
  function graf(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 0, 3), d = Z.G(256, 4, 2); return Z.tinta(c, col, "g", function (i) { return T.clamp((a[i] * 0.72 + b[i] * 0.28 - 0.27) / 0.3) * (0.82 + 0.18 * d[i]); }, 1); }

  /* ── volumen: relieve de la cabeza en -1.1..1.1 y luz desde arriba a la izquierda ── */
  var MN = 220, MAPA = null, ga = function (x, y, cx, cy, sx, sy) { x = (x - cx) / sx; y = (y - cy) / sy; return Math.exp(-(x * x + y * y) / 2); };
  function ancho(y) { if (y < -0.12) return 0.715 * Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.12) / 0.9, 2))); var s = T.clamp((y + 0.12) / 1.12); return (0.715 - 0.07 * s - 0.27 * Math.pow(s, 3)) * Math.sqrt(Math.max(0, 1 - Math.pow(s, 7))); }
  function relieve(x, y) {
    var w = ancho(y); if (w <= 0.01) return -1; var u = x / w; if (Math.abs(u) >= 1) return -1; var ax = Math.abs(x), z = Math.sqrt(1 - u * u) * 0.62 * Math.pow(Math.max(0.001, 1 - Math.pow(Math.abs(y), 5)), 0.4);
    var na = T.clamp((y + 0.2) / 0.52), pu = y < 0.31 ? 1 : Math.exp(-Math.pow((y - 0.31) / 0.05, 2)); z += Math.exp(-Math.pow(x / (0.052 + 0.035 * na), 2)) * (0.03 * T.suave((y + 0.3) / 0.2) + 0.2 * na * na) * pu + ga(ax, y, 0.105, 0.325, 0.036, 0.036) * 0.09;
    z -= ga(ax, y, 0.27, -0.03, 0.13, 0.07) * 0.13; z += ga(ax, y, 0.29, 0.0, 0.085, 0.05) * 0.075; z += ga(ax, y, 0.28, -0.2, 0.17, 0.045) * 0.045; z += ga(ax, y, 0.4, 0.2, 0.14, 0.1) * 0.05; z -= ga(ax, y, 0.38, 0.5, 0.1, 0.16) * 0.05;
    z += ga(x, y, 0, 0.545, 0.13, 0.026) * 0.055 + ga(x, y, 0, 0.645, 0.11, 0.035) * 0.075 - ga(x, y, 0, 0.592, 0.17, 0.012) * 0.03 - ga(x, y, 0, 0.735, 0.1, 0.035) * 0.05 + ga(x, y, 0, 0.87, 0.12, 0.07) * 0.06 - ga(x, y, 0, 0.46, 0.022, 0.04) * 0.018; return z;
  }
  function mapa() {
    if (MAPA) return MAPA; var m = new Float32Array(MN * MN), h = 0.012, L = [-0.45, -0.5, 0.74];
    for (var j = 0; j < MN; j++) for (var i = 0; i < MN; i++) {
      var x = (i / (MN - 1) - 0.5) * 2.4, y = (j / (MN - 1) - 0.5) * 2.4, z = relieve(x, y), t = 0;
      if (z > -0.9) { var a = relieve(x + h, y), b = relieve(x - h, y), p = relieve(x, y + h), q = relieve(x, y - h); if (a < -0.9) a = z - 0.05; if (b < -0.9) b = z - 0.05; if (p < -0.9) p = z - 0.05; if (q < -0.9) q = z - 0.05; var nx = (b - a) / (2 * h), ny = (q - p) / (2 * h), n = Math.hypot(nx, ny, 1); t = 1 - T.clamp((nx * L[0] + ny * L[1] + L[2]) / n) ;
        t = T.clamp((t - 0.1) * 1.05); t = Math.max(t, ga(x, y, 0.11, 0.4, 0.09, 0.035) * 0.62, ga(Math.abs(x), y, 0.27, -0.075, 0.12, 0.028) * 0.62, ga(x, y, 0.02, 0.735, 0.11, 0.028) * 0.5, ga(x, y, 0.0, 0.56, 0.15, 0.022) * 0.55); if (y < -0.5) t = Math.max(t, T.clamp((-0.5 - y) * 1.6) * 0.5); }
      /* cuello en sombra */
      var cu = 0.33 + 0.05 * T.clamp((y - 1) * 4); if (z < -0.9 && y > 0.55 && Math.abs(x) < cu) t = T.clamp(0.78 - (y - 1) * 0.9 - Math.max(0, -x) * 0.6); m[j * MN + i] = t;
    }
    return (MAPA = m);
  }
  function tono(x, y) { var m = mapa(), i = (x / 2.4 + 0.5) * (MN - 1), j = (y / 2.4 + 0.5) * (MN - 1), a = Math.floor(i), b = Math.floor(j); if (a < 0 || b < 0 || a >= MN - 1 || b >= MN - 1) return 0; i -= a; j -= b; return T.lerp(T.lerp(m[b * MN + a], m[b * MN + a + 1], i), T.lerp(m[b * MN + MN + a], m[b * MN + MN + a + 1], i), j); }

  function pinta(k, it, q) {
    if (it.tipo === "l") { var g = graf(k, it.c); Z.letra(k, it, q, g); if (it.f === FT) { Z.letra(k, it, q, g, it.tam * 0.022, 0.4); Z.letra(k, it, q, g, it.tam * 0.012, -0.6); } else Z.letra(k, it, q, g, 1, 0.5); return; }
    if (it.tipo === "e") { /* esfumino: arrastra el grafito y funde los valores */
      k.save(); k.beginPath(); Z.cinta(k, it, q); k.clip(); k.globalCompositeOperation = "multiply"; k.globalAlpha = 0.62; k.drawImage(difumado(), it.cx - 1.2 * it.R, it.cy - 1.2 * it.R, 2.4 * it.R, 2.4 * it.R); k.restore(); return; }
    if (it.tipo === "o") { k.globalCompositeOperation = "destination-out"; [[1.7, 0.2], [1.25, 0.32], [0.8, 0.5]].forEach(function (v) { k.globalAlpha = v[1] * (it.op || 1); Z.llenar(k, it, q, "#000", v[0]); }); return; }
    k.globalAlpha = it.op || 0.85; Z.llenar(k, it, q, graf(k, it.c || GRIS));
  }
  function difumado() { return T.hacer("gf-tono", 440, 440, function (k, w) { var d = k.createImageData(w, w), a = Z.G(256, 2, 4); for (var j = 0; j < w; j++) for (var i = 0; i < w; i++) { var x = (i / w - 0.5) * 2.4, y = (j / w - 0.5) * 2.4, t = tono(x, y), o = (j * w + i) * 4; d.data[o] = 62; d.data[o + 1] = 58; d.data[o + 2] = 54; d.data[o + 3] = 225 * t * t * (0.55 + 0.6 * t) * (0.86 + 0.28 * a[(j & 255) * 256 + (i & 255)]); } var n = T.lienzo(w, w); n.getContext("2d").putImageData(d, 0, 0); k.filter = "blur(3px)"; k.drawImage(n, 0, 0); }); }

  function lugares(e) {
    if (e.vertical) return { pag: [34, 104, 832, 1400], esp: "arriba", tit: { x: 450, y: 262, w: 730, h: 190, max: 74 }, ca: [430, 700, 268], not: [[450, 1102, 720], [450, 1222, 720], [450, 1342, 720]], nh: 108, nt: 62, un: false };
    if (e.cuadrado) return { pag: [22, 44, 856, 834], esp: "arriba", tit: { x: 450, y: 142, w: 780, h: 100, max: 56 }, ca: [272, 512, 212], not: [[700, 318, 300], [700, 512, 300], [700, 716, 300]], nh: 190, nt: 54, un: true };
    return { pag: [70, 26, 1500, 848], esp: "izq", tit: { x: 1135, y: 190, w: 780, h: 260, max: 90 }, ca: [512, 462, 314], not: [[1185, 408, 660], [1185, 566, 660], [1185, 724, 660]], nh: 140, nt: 74, un: true };
  }
  function armar(e, c) {
    var l = lugares(e), g = Z.guion(), RO = e.ac("#a8412f"), X = l.ca[0], Y = l.ca[1], R = l.ca[2], es = R / 318;
    var tr = function (p, o, cur) { return Z.trazo(cur ? Z.curva(p, cur === 2) : p, Object.assign({ a: 4, mov: 1.4, op: 0.85, pres: [0.5, 1, 0.35], her: "lapiz", paso: 6 }, o)); };
    var f = function (p, o, cur) { o = Object.assign({}, o); o.a = (o.a || 4) * Math.max(0.8, es); return tr(p.map(function (v, i) { return i % 2 ? Y + v * R : X + v * R; }), o, cur); };
    var ti = Z.frase(c, e.titulo, Object.assign({ fuente: FN, peso: 400, color: GRIS, inter: 1.5, baila: 0.5 }, l.tit)), b = ti.caja; g.a(0.08).lote(ti.its, 1.15); g.mas(tr([b.x + 12, b.y + b.h - 2, b.x + b.w * 0.5, b.y + b.h - 8, b.x + b.w - 14, b.y + b.h - 1], { c: RO, a: 6 }, 1), 0.2);
    /* óvalo suelto, repasado varias veces */
    var ov = function (d, a0, v) { var p = []; for (var i = 0; i <= 54 * v; i++) { var a = a0 + i / 54 * 6.283, y = -Math.cos(a), w = ancho(T.clamp(y, -1.02, 0.999)); p.push(Math.sin(a) >= 0 ? w * (0.94 + 0.06 * Math.abs(Math.sin(a))) + d : -w * (0.94 + 0.06 * Math.abs(Math.sin(a))) - d, y * (1 + d * 0.6)); } return p; };
    g.mas(f(ov(0.012, 0.3, 1.1), { op: 0.62, a: 4, mov: 2.5 }), 0.45);
    var no = function (n, d, meta) { var q = l.not[n - 1], fr = Z.frase(c, e.pasos[n].texto, { x: q[0], y: q[1], w: q[2], h: l.nh, max: l.nt, fuente: FT, peso: 400, color: GRIS, inter: 1.08, alinear: "left", baila: 0.8 }); g.a(e.pasos[n].ini + 0.08).lote(fr.its, 0.72); if (l.un) { var x0 = fr.caja.x - 16, y0 = q[1], x1 = X + meta[0] * R, y1 = Y + meta[1] * R; g.mas(tr([x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 - 16, x1, y1], { c: RO, a: 3.6 }, 1), 0.15, 0.01); var a = Math.atan2(y1 - (y0 + y1) / 2 + 16, x1 - (x0 + x1) / 2); g.mas(tr([x1 - Math.cos(a - 0.5) * 20, y1 - Math.sin(a - 0.5) * 20, x1, y1, x1 - Math.cos(a + 0.5) * 20, y1 - Math.sin(a + 0.5) * 20], { c: RO, a: 3.6 }), 0.07); } };
    /* 1 · construcción */
    no(1, 0.72, [0.74, -0.32]); g.mas(f(ov(-0.004, -0.4, 1.08), { op: 0.65, a: 4, mov: 2.2 }), 0.5); g.mas(f(ov(0.02, 1.6, 0.8), { op: 0.5, a: 3.4, mov: 2.8 }), 0.35);
    g.mas(f([0.01, -1.16, -0.008, 0, 0.012, 1.14], { op: 0.7, a: 4 }, 1), 0.28); g.mas(f([0.0, -1.14, 0.006, 0, 0.0, 1.12], { op: 0.3, a: 3 }, 1), 0.2); g.mas(f([-0.9, 0.012, 0, -0.012, 0.9, 0.008], { op: 0.7, a: 4 }, 1), 0.28); g.mas(f([0.88, -0.006, 0, 0.006, -0.88, 0], { op: 0.3, a: 3 }, 1), 0.2);
    [-0.29, 0.36, 0.59].forEach(function (y) { g.mas(f([-0.5, y, 0.5, y + 0.004], { op: 0.42, a: 3 }), 0.14); });
    /* 2 · medida y rasgos */
    no(2, 0.72, [0.86, 0.0]); var mx = -0.93, cota = []; cota.push(f([mx, -1, mx, 1], { c: RO, a: 3.8 }), f([mx - 0.06, -1, mx + 0.06, -1], { c: RO, a: 4.4 }), f([mx - 0.08, 0, mx + 0.08, 0], { c: RO, a: 4.4 }), f([mx - 0.06, 1, mx + 0.06, 1], { c: RO, a: 4.4 })); g.lote(cota, 0.35);
    [-0.5, 0.5].forEach(function (y) { g.lote(Z.frase(c, "½", { x: X + (mx - 0.12) * R, y: Y + y * R, w: 90, h: 80, max: 54, fuente: "Patrick Hand", peso: 400, color: RO, baila: 0 }).its, 0.08); });
    var RA = []; [-1, 1].forEach(function (s) {
      var u = function (p, o, cur) { return f(p.map(function (v, i) { return i % 2 ? v : 0.285 * s + v * s; }), o, cur); };
      RA.push(u([-0.125, 0.03, -0.07, -0.035, 0.01, -0.058, 0.08, -0.035, 0.135, 0.012], { a: 7.5, op: 0.95, pres: [0.5, 1, 0.8] }, 1), u([-0.12, 0.024, -0.06, -0.03, 0.01, -0.05, 0.09, -0.024], { a: 5 }, 1), u([-0.115, 0.034, -0.05, 0.058, 0.03, 0.06, 0.13, 0.016], { a: 3, op: 0.6 }, 1), u([-0.125, 0.03, -0.142, 0.046, -0.12, 0.05], { a: 3 }, 1), u([-0.115, -0.045, -0.04, -0.092, 0.05, -0.095, 0.14, -0.05], { a: 3.2, op: 0.65 }, 1));
      var iris = T.pCirculo(0.006, 0.0, 0.057, 0.057, 22, 0.4); RA.push(u(iris, { a: 4.6, op: 0.9 })); for (var i = 0; i < 16; i++) { var a = i / 16 * 6.283; RA.push(u([0.006 + Math.cos(a) * 0.024, Math.sin(a) * 0.024, 0.006 + Math.cos(a) * 0.053, Math.sin(a) * 0.053], { a: 3, op: 0.55 })); }
      RA.push(u([-0.012, -0.012, 0.02, -0.01, -0.01, 0.0, 0.022, 0.004, -0.008, 0.012, 0.018, 0.014], { a: 9, op: 1 })); RA.push(u([-0.05, -0.032, 0.0, -0.045, 0.06, -0.034], { a: 7, op: 0.6 }, 1));
      for (i = 0; i < 9; i++) { var v = 0.02 + i * 0.013, yy = -0.055 + Math.pow(i / 9, 2) * 0.06; RA.push(u([v, yy, v + 0.016 + i * 0.002, yy - 0.026, v + 0.03 + i * 0.004, yy - 0.036], { a: 3, op: 0.75, pres: [1, 0.8, 0.2] }, 1)); }
      for (i = 0; i < 30; i++) { var q = i / 29, bx = -0.15 + q * 0.33, by = -0.165 - Math.sin(Math.pow(q, 0.8) * 2.5) * 0.055 + q * 0.03, gr = 0.036 * Math.sin(Math.min(1, q * 1.35 + 0.18) * 2.4); RA.push(u([bx, by + gr * 0.7, bx + 0.03 + q * 0.03, by - gr * 0.6 + q * 0.012], { a: 4, op: 0.75, pres: [0.8, 1, 0.2] })); }
    });
    RA.push(f([-0.115, 0.3, -0.142, 0.33, -0.125, 0.372, -0.09, 0.368], { a: 4 }, 1), f([0.115, 0.3, 0.142, 0.33, 0.125, 0.372, 0.09, 0.368], { a: 4.6 }, 1), f([-0.085, 0.372, -0.05, 0.352, -0.02, 0.385, 0, 0.392, 0.02, 0.385, 0.05, 0.352, 0.085, 0.372], { a: 4.4 }, 1), f([-0.072, 0.368, -0.045, 0.36], { a: 7, op: 0.8 }), f([0.045, 0.36, 0.072, 0.368], { a: 7, op: 0.85 }), f([0.06, -0.12, 0.05, 0.02, 0.075, 0.2, 0.092, 0.28], { a: 2.6, op: 0.4 }, 1),
      f([-0.215, 0.59, -0.12, 0.584, -0.04, 0.596, 0, 0.606, 0.04, 0.596, 0.12, 0.584, 0.215, 0.588], { a: 6.4, op: 0.95 }, 1), f([-0.21, 0.586, -0.11, 0.54, -0.035, 0.516, 0, 0.53, 0.035, 0.516, 0.11, 0.54, 0.21, 0.586], { a: 3.4, op: 0.75 }, 1), f([-0.15, 0.625, -0.07, 0.676, 0, 0.686, 0.07, 0.676, 0.15, 0.625], { a: 3.8, op: 0.7 }, 1), f([-0.215, 0.588, -0.235, 0.6], { a: 5 }), f([0.215, 0.586, 0.235, 0.598], { a: 5 }));
    g.lote(RA, 1.5);
    /* contorno firme, orejas y cuello */
    var con = []; for (var j = 0; j <= 26; j++) { var y = -0.35 + j / 26 * 1.345; con.push([ancho(Math.min(0.998, y)), y]); }
    var P1 = [], P2 = []; con.forEach(function (q) { P1.push(-q[0], q[1]); }); con.slice().reverse().forEach(function (q) { P2.push(q[0], q[1]); }); g.lote([f(P1.concat(P2), { a: 5, op: 0.9, pres: [0.6, 1, 0.6] }, 1)], 0.35);
    var CU = []; [-1, 1].forEach(function (s) { var u = function (p, o) { return f(p.map(function (v, i) { return i % 2 ? v : v * s; }), o, 1); }; CU.push(u([0.7, -0.12, 0.76, -0.2, 0.82, -0.13, 0.8, 0.08, 0.745, 0.27, 0.69, 0.29, 0.67, 0.2], { a: 4.6 }), u([0.72, -0.08, 0.775, -0.11, 0.77, 0.04, 0.72, 0.18], { a: 3, op: 0.7 }), u([0.36, 0.86, 0.345, 1.05, 0.42, 1.18], { a: 4.4 })); }); g.lote(CU, 0.25);
    /* pelo corto con raya: los mechones caen a cada lado y se amontonan en grupos */
    var PE = [], MD = [[-0.24, -0.63, -0.02, -0.76, 0.4, -0.72, 0.6, -0.55, 0.69, -0.3], [-0.24, -1.05, 0.02, -1.19, 0.5, -1.13, 0.78, -0.74, 0.765, -0.12]], MI = [[-0.24, -0.63, -0.38, -0.69, -0.54, -0.6, -0.63, -0.46, -0.685, -0.3], [-0.24, -1.05, -0.42, -1.1, -0.66, -0.94, -0.79, -0.6, -0.765, -0.12]];
    var mecha = function (m, q, d, o) { return f(m[0].map(function (v, i) { return T.lerp(v, m[1][i], T.clamp(q + (i > 7 ? d * 1.5 : i > 3 ? d : d * 0.3), -0.03, 1.04)); }), o, 1); };
    for (i = 0; i < 9; i++) PE.push(mecha(MD, 0.1 + i / 8 * 0.76, 0, { a: 30, op: 0.4, mov: 3, pres: [1, 1, 0.5], paso: 14 })); for (i = 0; i < 6; i++) PE.push(mecha(MI, 0.1 + i / 5 * 0.76, 0, { a: 26, op: 0.4, mov: 3, pres: [1, 1, 0.5], paso: 14 }));
    for (i = 0; i < 150; i++) { var qq = T.azar(i + 3), gm = Math.floor(qq * 11), dd = (T.azar(gm + 70) - 0.5) * 0.12 + (T.azar(i + 9) - 0.5) * 0.05, bor = Math.abs(qq * 11 - gm - 0.5) * 2; PE.push(mecha(i % 3 ? MD : MI, qq, dd, { a: 2.6 + T.azar(i + 5) * 3.4, op: 0.35 + 0.6 * bor * bor, pres: [1, 0.65, 0.25], paso: 9, mov: 0.8 })); }
    PE.push(f([-0.24, -0.63, -0.235, -0.85, -0.24, -1.04], { a: 6, op: 0.8 }, 1)); for (i = 0; i < 14; i++) [-1, 1].forEach(function (s) { var y = -0.3 + i * 0.022; PE.push(f([s * 0.715, y, s * (0.69 - T.azar(i) * 0.03), y + 0.09], { a: 3, op: 0.6, pres: [1, 0.8, 0.2] })); });
    /* 3 · tramado: las líneas engordan donde cae la sombra */
    no(3, 0.72, [0.62, 0.5]); g.lote(PE, 0.52);
    var TR = function (ang, sep, um, op, cu) { var ca = Math.cos(ang), sa = Math.sin(ang), O = []; for (var v = -1.3; v < 1.3; v += sep) { var act = null, n = 0; for (var u = -1.3; u <= 1.32; u += 0.02) { var vv = v + cu * u * u, x = u * ca - vv * sa, y = u * sa + vv * ca, to = tono(x, y) - um; if (y > 1.14) to = 0; if (to > 0 && u < 1.3 && n < 26 + T.azar(v * 90) * 12) { if (!act) { act = []; n = 0; } act.push(X + x * R + (T.ruido(u * 5, v * 9) - 0.5) * 3, Y + y * R, (1.1 + Math.min(1, to * 1.9) * 3.4) * Math.max(0.8, es)); n++; } else if (act) { if (act.length > 9) { act[2] *= 0.4; act[act.length - 1] *= 0.3; O.push({ tipo: "t", p: act, largo: act.length * 2, op: op, c: GRIS, a: 3, her: "lapiz" }); } act = null; n = 0; } } } return O; };
    g.lote(TR(-0.95, 0.027, 0.24, 0.62, 0.05), 0.42); g.lote(TR(-0.6, 0.03, 0.42, 0.6, -0.04), 0.22); g.lote(TR(0.5, 0.034, 0.6, 0.55, 0.05), 0.14);
    var zi = []; for (i = 0; i <= 15; i++) zi.push(X + (i % 2 ? 0.84 : -0.84) * R, Y + (-0.72 + i / 15 * 1.86) * R); var es2 = Z.trazo(zi, { a: R * 0.32, mov: 5, pres: [1, 1, 1], paso: 16 }); es2.tipo = "e"; es2.cx = X; es2.cy = Y; es2.R = R; es2.her = "esfumino"; g.mas(es2, 0.45, 0.03);
    /* la goma levanta la luz */
    [[[0.02, -0.98, 0.3, -0.98, 0.55, -0.82], 13, 0.55], [[-0.5, -0.88, -0.62, -0.76], 11, 0.5], [[-0.2, -0.42, -0.02, -0.47, 0.1, -0.44], 26, 0.8], [[-0.022, -0.05, -0.02, 0.22], 9, 0.95], [[-0.02, 0.29, 0.004, 0.3], 14, 1], [[-0.46, 0.17, -0.3, 0.21], 24, 0.8], [[-0.06, 0.642, 0.03, 0.646], 9, 1], [[-0.05, 0.86, 0.03, 0.87], 20, 0.7]].forEach(function (q) { var o = f(q[0], { a: q[1], pres: [0.5, 1, 0.5], mov: 0.6 }, 1); o.tipo = "o"; o.op = q[2]; o.her = "goma"; g.mas(o, 0.05, 0.01); });
    [-1, 1].forEach(function (s) { var o = f([0.285 * s - 0.02, -0.022, 0.285 * s - 0.012, -0.018], { a: 8, pres: [1, 1, 1], mov: 0 }); o.tipo = "o"; o.op = 1; o.her = "goma"; g.mas(o, 0.05, 0.01); });
    return g.listo();
  }

  function cuaderno(e, k) {
    var W = e.W, H = e.H, l = lugares(e), p = l.pag, i;
    /* mesa clara de taller */
    k.fillStyle = T.lin(k, 0, 0, W, H, ["#8d8378", "#6d6459", "#4c443b"]); k.fillRect(0, 0, W, H); for (i = 0; i < 120; i++) { k.globalAlpha = 0.07; Z.llenar(k, Z.trazo([-20, T.azar(i) * H, W + 20, T.azar(i) * H + 14], { a: 2 + T.azar(i + 3) * 8, s: i + 1, paso: 60, mov: 5 }), 1, i % 2 ? "#2c241c" : "#c9bba8"); } k.globalAlpha = 1;
    for (i = 4; i >= 0; i--) { k.save(); k.shadowColor = "rgba(20,14,8,.55)"; k.shadowBlur = (i === 4 ? 40 : 5) * e.px; k.shadowOffsetX = (i === 4 ? 12 : 1) * e.px; k.shadowOffsetY = (i === 4 ? 18 : 2) * e.px; T.F(k, T.R(p[0] + i * 2.4, p[1] + i * 3, p[2], p[3], 7), i % 2 ? "#e9e4d8" : "#f1ede2"); k.restore(); }
    /* papel con grano de dibujo */
    var n = 256, z = T.lienzo(n, n), x = z.getContext("2d"), d = x.createImageData(n, n), a = Z.G(n, 1, 5), b = Z.G(n, 10, 3); for (i = 0; i < n * n; i++) { var j = (i % n === n - 1) ? i : i + 1, m = i + n < n * n ? i + n : i, v = (a[i] - a[j]) * 60 + (a[i] - a[m]) * 60 + (b[i] - 0.5) * 9; d.data[i * 4] = 243 + v; d.data[i * 4 + 1] = 239 + v; d.data[i * 4 + 2] = 229 + v; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0);
    k.save(); k.beginPath(); T.R(p[0], p[1], p[2], p[3], 7)(k); k.clip(); k.fillStyle = k.createPattern(z, "repeat"); k.fillRect(p[0], p[1], p[2], p[3]);
    k.fillStyle = T.lin(k, p[0], p[1], p[0] + p[2], p[1] + p[3], ["rgba(255,250,235,.4)", "rgba(255,255,255,0)", "rgba(70,55,40,.2)"]); k.fillRect(p[0], p[1], p[2], p[3]);
    /* roces de grafito en el borde */
    for (i = 0; i < 16; i++) { k.globalAlpha = 0.05; Z.llenar(k, Z.trazo([p[0] + T.azar(i) * p[2], p[1] + p[3] * (0.8 + 0.2 * T.azar(i + 5)), p[0] + T.azar(i) * p[2] + 90, p[1] + p[3] * (0.8 + 0.2 * T.azar(i + 5)) - 16], { a: 26, s: i + 2 }), 1, graf(k, "#55514b")); } k.restore();
    /* espiral de alambre */
    var ar = l.esp === "arriba", N = ar ? Math.round(p[2] / 44) : Math.round(p[3] / 44), li = function (s, q) { T.L(k, s, q[0], q[1]); };
    for (i = 0; i < N; i++) { k.save(); if (ar) k.translate(p[0] + (i + 0.5) * p[2] / N, p[1] + 26); else { k.translate(p[0] + 26, p[1] + (i + 0.5) * p[3] / N); k.rotate(-Math.PI / 2); } T.F(k, T.R(-7, -7, 14, 17, 4), "#4a4239"); T.F(k, T.R(-7, -7, 14, 4, 2), "rgba(0,0,0,.45)"); [[4, 5, "rgba(30,20,10,.35)", 7], [0, 0, "#5b5f63", 7], [-1.4, -0.6, "#e9edf0", 2.4]].forEach(function (q) { li([-3 + q[0], 4 + q[1], -14 + q[0], -22 + q[1], -2 + q[0], -54 + q[1], 9 + q[0], -30 + q[1]], [q[2], q[3]]); }); k.restore(); }
  }
  /* herramientas, con la punta en 0,0 */
  function util(c, x, y, alto, cual, s) {
    var a = 0.86; c.save(); c.save(); c.translate(x + 9 + alto * 44, y + 9 + alto * 46); c.rotate(a + 0.06); c.scale(s, s); T.F(c, T.P(cual === "goma" ? [0, -10, 90, -30, 110, 34, 10, 30] : [0, 0, 40, -9, 430, -13, 430, 13, 40, 10]), "rgba(40,30,20," + (0.26 - alto * 0.1) + ")"); c.restore();
    c.translate(x + alto * 16, y - alto * 24); c.rotate(a); c.scale(s, s);
    if (cual === "goma") { var g = T.P(T.temblor(T.pCirculo(44, 0, 50, 32, 14, 0.2), 7, 3)); T.F(c, g, T.lin(c, 0, -34, 20, 36, ["#c9ccd0", "#9a9ea4", "#62666c"])); c.save(); c.beginPath(); g(c); c.clip(); T.L(c, [4, -18, 40, -2, 96, -16], "rgba(255,255,255,.35)", 5); T.L(c, [0, 10, 46, 18, 90, 6], "rgba(30,34,40,.3)", 4); T.F(c, T.E(4, 2, 12, 16), "rgba(40,38,36,.5)"); c.restore(); }
    else if (cual === "esfumino") { T.F(c, T.P([0, -2, 60, -14, 380, -14, 440, 0, 380, 14, 60, 14, 0, 3]), T.lin(c, 0, -14, 0, 14, ["#fbfaf6", "#dedad0", "#9f998d"])); T.F(c, T.P([0, -2, 44, -10, 44, 11, 0, 3]), "rgba(60,58,55,.6)"); for (var i = 0; i < 9; i++) T.L(c, [70 + i * 36, -14, 84 + i * 36, 14], "rgba(120,112,100,.4)", 1.6); }
    else { T.F(c, T.P([0, -1.6, 17, -5, 17, 5, 0, 1.6]), "#3a3a3c"); T.F(c, T.P([15, -4.6, 56, -13, 60, -5, 55, 0, 60, 6, 56, 13, 15, 4.6]), T.lin(c, 0, -12, 0, 12, ["#f3d9ab", "#dcb27a", "#a87a45"])); T.F(c, T.P([56, -13, 410, -13, 410, 13, 56, 13, 60, 6, 55, 0, 60, -5]), T.lin(c, 0, -13, 0, 13, ["#3f7d5e", "#2a6148", "#2a6148", "#1b4231", "#123024"])); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(60, -8, 348, 2.6); c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(60, 5, 348, 1.6); T.F(c, T.R(408, -13.5, 30, 27, 3), T.lin(c, 0, -13, 0, 13, ["#fff6d4", "#c9a34e", "#7a5a1e"])); T.F(c, T.R(436, -12, 26, 24, 7), T.lin(c, 0, -12, 0, 12, ["#f0a99a", "#cf6f5c", "#8d3d2f"])); }
    c.restore();
  }

  MybMotor.registrar("grafito", {
    fuentes: [FN, FT, "Patrick Hand"],
    dibujar: function (c, e) {
      var its = Z.memo("g" + Z.clave(e, [FN, FT]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t;
      /* se acerca muy despacio a la cara, como quien se inclina sobre la hoja */
      var z = 1 + 0.045 * T.suave((t - e.pasos[1].ini) / 9), fx = l.ca[0], fy = l.ca[1]; c.save(); c.translate(fx, fy); c.scale(z, z); c.rotate(-0.004 + 0.003 * Math.sin(t * 0.6)); c.translate(-fx, -fy);
      e.capa("cuaderno", function (k) { cuaderno(e, k); });
      Z.capa(c, e, "tinta", its, t, { w: W, h: H, esc: 1.1, pinta: pinta });
      var m = Z.mano(its, t, [W + 110, H * (e.vertical ? 0.6 : 0.8)]), h = m.it ? m.it.her || "lapiz" : "lapiz"; if (m.x < W + 60) util(c, m.x, m.y, m.alto, h, e.cuadrado ? 0.7 : 0.85);
      c.restore(); var r = Math.max(W, H); c.fillStyle = T.rad(c, W * 0.42, H * 0.42, r * 0.3, r * 0.72, ["rgba(40,25,10,0)", "rgba(40,25,10,.28)"]); c.fillRect(0, 0, W, H);
    }
  });
})();
