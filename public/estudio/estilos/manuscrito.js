/* Página miniada · ¿Cómo se copiaba un libro? */
(function () {
  var T = MybMotor.T, FU = "UnifrakturCook", FA = "Almendra", TI = "#2b1a10", RO = "#b3231b", AZ = "#24428f", VE = "#3f7a45", OR = "#d9a62e";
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
  function tin(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 6, 2); return Z.tinta(c, col || TI, "f", function (i) { return 0.97 - 0.34 * T.clamp((a[i] - 0.62) * 5) - 0.24 * b[i]; }, 1); }
  /* témpera: opaca, con pinceladas y grumos */
  function temp(c, col) { var a = Z.G(256, 2, 5), b = Z.G(256, 9, 2); return Z.tinta(c, T.mezcla(col, "#1a0c00", 0.34), "v", function (i) { return 0.62 * T.clamp((b[i] - 0.44) * 2.2) + 0.32 * T.clamp((a[i] - 0.6) * 4); }, 1); }
  function L(k, p, a, col, o) { o = o || {}; Z.llenar(k, Z.trazo(o.recta ? p : Z.curva(p, false, 4), { a: a, mov: 0.35, s: o.s || 3, paso: 4, pres: o.pres || [0.5, 1, 0.4] }), 1, col || TI); }
  function pin(k, f, col, a) { T.F(k, f, col); k.save(); k.beginPath(); f(k); k.clip(); k.fillStyle = temp(k, col); k.fillRect(-2000, -2000, 5000, 5000); k.restore(); if (a !== 0) T.S(k, f, TI, a || 2.6); }
  function oro(k, x0, y0, x1, y1, d) { d = d || 0; return T.lin(k, x0, y0, x1, y1, [["#8f5f10", "#f7dc84", "#d6a02a", "#fff2b8", "#c78e1e", "#f0ca62", "#8f5f10"], ["#b47d1a", "#ffeaa4", "#e0ae3a", "#d49c28", "#fff0b0", "#c28a1e", "#a06c14"]][d]); }
  function cerr(p) { return T.P(Z.curva(p, true, 4)); }

  /* ── orla: tallo que ondula, roleos, hojas de trébol, flores y puntos de oro con rayitos ── */
  function hojita(k, x, y, a, s, col) { k.save(); k.translate(x, y); k.rotate(a); k.scale(s, s); var F = function (q) { q.moveTo(0, 0); q.bezierCurveTo(4, -9, 12, -14, 17, -10); q.bezierCurveTo(16, -5, 18, -4, 25, -5); q.bezierCurveTo(30, -2, 30, 2, 25, 5); q.bezierCurveTo(18, 4, 16, 5, 17, 10); q.bezierCurveTo(12, 14, 4, 9, 0, 0); }; pin(k, F, col, 1.6); T.L(k, [3, 0, 20, 0], "rgba(255,250,225,.85)", 1.5); T.L(k, [9, -2, 14, -7], "rgba(255,250,225,.7)", 1.1); T.L(k, [9, 2, 14, 7], "rgba(255,250,225,.7)", 1.1); k.restore(); }
  function flor(k, x, y, s, col) { k.save(); k.translate(x, y); k.scale(s, s); for (var i = 0; i < 5; i++) { k.save(); k.rotate(i / 5 * T.TAU - 0.3); pin(k, function (q) { q.moveTo(0, 0); q.bezierCurveTo(-10, -8, -9, -20, 0, -18); q.bezierCurveTo(9, -20, 10, -8, 0, 0); }, col, 1.6); T.L(k, [0, -5, 0, -14], "rgba(255,250,225,.8)", 1.3); k.restore(); } T.F(k, T.C(0, 0, 5), oro(k, -5, -5, 5, 5)); T.S(k, T.C(0, 0, 5), TI, 1.3); k.restore(); }
  function punto(k, x, y, r, s) { for (var i = 0; i < 8; i++) { var a = i / 8 * T.TAU + s; L(k, [x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5)], 1.4, TI, { recta: 1 }); } T.F(k, T.C(x, y, r), oro(k, x - r, y - r, x + r, y + r)); T.S(k, T.C(x, y, r), TI, 1.3); }
  function orla(k, x0, y0, x1, y1, an, s) { var l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(l / 92)), a = Math.atan2(y1 - y0, x1 - x0), p = [], i, col = [AZ, RO, VE, "#c4607a", AZ, VE]; k.save(); k.translate(x0, y0); k.rotate(a); for (i = 0; i <= n * 8; i++) p.push(i / (n * 8) * l, Math.sin(i / 8 * Math.PI) * an * 0.32); L(k, p, 4.6, VE, { pres: [0.7, 1, 0.7] }); L(k, p, 1.2, "#cfe0a8", { pres: [0.7, 1, 0.7] });
    for (i = 0; i < n; i++) { var x = (i + 0.5) * l / n, d = i % 2 ? 1 : -1, y = -d * an * 0.32 * -1, r = an * 0.34, q = [], j; y = Math.sin((i + 0.5) * Math.PI) * an * 0.32; for (j = 0; j <= 14; j++) { var g = j / 14 * 4.7, R = r * (1 - j / 20); q.push(x + 12 + Math.sin(g) * R, y - (y > 0 ? 1 : -1) * (r - Math.cos(g) * R) * 1.05); } L(k, q, 2.8, VE); var cx = q[q.length - 2], cy = q[q.length - 1]; if (i % 3 === 1) flor(k, cx, cy, an / 78, col[(i + s) % 4 === 2 ? 1 : (i + s) % 4]); else hojita(k, cx - 6, cy, a ? 0.6 : -0.4, an / 46, col[(i + s) % 6]); hojita(k, x - l / n * 0.3, y * 0.55, y > 0 ? 1.1 : -1.1, an / 66, col[(i + s + 2) % 6]); punto(k, x + l / n * 0.34, (y > 0 ? -1 : 1) * an * 0.36, an / 17, i); punto(k, x - l / n * 0.12, (y > 0 ? 1 : -1) * an * 0.44, an / 24, i + 1); } k.restore(); }
  function pergamino(e, k, sem) { var W = e.W, H = e.H, i; k.fillStyle = T.lin(k, 0, 0, W, H, ["#f0e6c8", "#e9dcb8", "#dcc998"]); k.fillRect(0, 0, W, H); k.save(); k.globalCompositeOperation = "multiply"; for (i = 0; i < 40; i++) { var x = T.azar(i + sem) * W, y = T.azar(i + 60 + sem) * H, r = 60 + T.azar(i + 30) * 240; k.fillStyle = T.rad(k, x, y, 0, r, ["rgba(190,150,80,.17)", "rgba(190,150,80,0)"]); k.fillRect(x - r, y - r, r * 2, r * 2); }
    /* venas y poros de la piel */ for (i = 0; i < 26; i++) { x = T.azar(i + 9) * W; y = T.azar(i + 19) * H; var p = [x, y]; for (var j = 0; j < 6; j++) { x += (T.azar(i * 7 + j) - 0.3) * 60; y += (T.azar(i * 9 + j) - 0.5) * 46; p.push(x, y); } T.L(k, Z.curva(p), "rgba(150,104,48,.1)", 1 + T.azar(i) * 3); } for (i = 0; i < 700; i++) T.F(k, T.C(T.azar(i + 0.3) * W, T.azar(i + 0.8) * H, 0.7 + T.azar(i) * 0.9), "rgba(120,80,36,.28)"); [[0, 0, 70, 0], [W, 0, W - 70, 0], [0, 0, 0, 70], [0, H, 0, H - 70]].forEach(function (g) { k.fillStyle = T.lin(k, g[0], g[1], g[2], g[3], ["rgba(130,84,30,.42)", "rgba(160,120,60,0)"]); k.fillRect(0, 0, W, H); }); k.restore();
    var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#6b4a1e", "piel", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.55) * 0.5; }, 1); k.fillRect(0, 0, W, H); }

  /* ── capitular: q 0..1 = dibujo, oro, azul, filigrana ── */
  function letraCap(s) { var m = s.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/), i = m ? m.index : 0; return { ch: (s[i] || "A").toUpperCase(), antes: s.slice(0, i), resto: s.slice(i + 1) }; }
  function capitular(c, ch, x, y, L0, q, t, clave, azul, px) { /* caja de lado L0 centrada en x,y */
    var N = Math.min(760, Math.max(200, Math.ceil(L0 * px / 40) * 40)), f = 1; var arte = T.hacer("mn-c" + clave + ch + azul + (document.fonts.check('700 40px "' + FU + '"') ? 1 : 0), N, N, function (k) {
      k.scale(N / 200, N / 200); k.translate(100, 100); k.lineCap = k.lineJoin = "round"; pin(k, T.R(-97, -97, 194, 194, 3), RO, 3); T.S(k, T.R(-90, -90, 180, 180, 2), "#f3d98c", 2.4); pin(k, T.R(-86, -86, 172, 172, 2), azul, 2); /* entrelazo blanco */
      for (var i = 0; i < 9; i++) { var a = i / 9 * T.TAU, x = Math.cos(a) * 58, y = Math.sin(a) * 58, p = []; for (var j = 0; j <= 18; j++) { var g = j / 18 * 7.4, r = 22 * (1 - j / 24); p.push(x + Math.cos(g + a) * r, y + Math.sin(g + a) * r); } L(k, p, 2.6, "rgba(246,240,220,.92)"); hojita(k, x + Math.cos(a) * 14, y + Math.sin(a) * 14, a, 0.62, i % 2 ? RO : VE); } [[-74, -74], [74, -74], [74, 74], [-74, 74]].forEach(function (p) { T.F(k, T.C(p[0], p[1], 6), oro(k, p[0] - 6, p[1] - 6, p[0] + 6, p[1] + 6)); T.S(k, T.C(p[0], p[1], 6), TI, 1.4); }); });
    c.save(); c.translate(x, y); c.scale(L0 / 200, L0 / 200); var li = T.clamp(q / 0.2), go = T.clamp((q - 0.2) / 0.38), pi = q >= 1 ? 1 : T.clamp((q - 0.55) / 0.45);
    if (li < 1 || pi < 1) { c.globalAlpha = 0.75; var m = T.R(-97, -97, 194, 194, 3); c.setLineDash([760 * li, 800]); T.S(c, m, TI, 1.8); c.setLineDash([]); c.globalAlpha = 1; }
    var zig = function (k) { var p = [], n = 7; for (var i = 0; i <= n; i++) p.push(i % 2 ? 92 : -92, -90 + i * 180 / n); var it = Z.trazo(p, { a: 74, mov: 2, s: 5, pres: [1, 1, 1], paso: 9 }), n2 = it.p.length / 3, u = Math.floor(k * (n2 - 1)); return { it: it, x: it.p[u * 3], y: it.p[u * 3 + 1] }; }, pu = null;
    if (pi > 0) { c.save(); if (pi < 1) { var zz = zig(pi); c.beginPath(); Z.cinta(c, zz.it, pi, 1); c.clip(); pu = [zz.x, zz.y, "pincel"]; } c.drawImage(arte, -100, -100, 200, 200); c.restore(); }
    /* letra de oro en relieve */ var tam = 176, TX = function (fn, dx, dy) { T.tipo(c, tam, FU, 700); var w = c.measureText(ch).width, s = Math.min(1, 150 / w); c.save(); c.translate(dx || 0, (dy || 0) + 6); c.scale(s, 1); c.textAlign = "center"; c.textBaseline = "middle"; fn(); c.restore(); };
    if (li > 0 && go < 1) { c.globalAlpha = li * 0.85; c.strokeStyle = TI; c.lineWidth = 2; TX(function () { c.strokeText(ch, 0, 0); }); c.globalAlpha = 1; }
    if (go > 0) { c.save(); if (go < 1) { var zo = zig(go); c.beginPath(); Z.cinta(c, zo.it, go, 1.05); c.clip(); pu = [zo.x, zo.y, "oro"]; } c.lineJoin = "round"; c.strokeStyle = TI; c.lineWidth = 7; TX(function () { c.strokeText(ch, 0, 0); }); c.fillStyle = "#7d500c"; TX(function () { c.fillText(ch, 0, 0); }, 1.8, 2.2); c.fillStyle = oro(c, -80, -90, 80, 90); TX(function () { c.fillText(ch, 0, 0); });
      /* brillo que cruza */ var b = ((t * 0.42) % 1.6) * 320 - 200; c.fillStyle = T.lin(c, b, -60, b + 70, 10, ["rgba(255,252,226,0)", "rgba(255,253,236,.95)", "rgba(255,252,226,0)"]); TX(function () { c.fillText(ch, 0, 0); }); c.restore();
      if (go >= 1) for (var i = 0; i < 4; i++) { var h = (t * 0.7 + i * 0.27) % 1, sx = [-40, 34, -22, 46][i], sy = [-48, -26, 44, 38][i], z = Math.sin(h * Math.PI) * 13; c.save(); c.translate(sx, sy); c.rotate(h); T.F(c, function (q) { for (var j = 0; j < 8; j++) { var a = j / 8 * T.TAU, r = j % 2 ? z * 0.18 : z; q[j ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); }, "#fffbe4"); c.restore(); } }
    c.restore(); return pu ? [x + pu[0] * L0 / 200, y + pu[1] * L0 / 200, pu[2]] : null;
  }

  /* ── miniatura del copista, 640×550 ── */
  function sala(k) { k.lineCap = k.lineJoin = "round"; var i, j; T.F(k, T.R(0, 0, 640, 550), oro(k, 0, 0, 640, 550, 1)); /* fondo de oro punzonado */ for (j = 0; j < 14; j++) for (i = 0; i < 17; i++) { var x = i * 40 + (j % 2) * 20, y = j * 40; T.L(k, [x - 20, y, x, y - 20, x + 20, y, x, y + 20, x - 20, y], "rgba(120,70,6,.42)", 1.4); T.F(k, T.C(x, y, 3.2), "rgba(120,70,6,.5)"); T.F(k, T.C(x - 1, y - 1, 1.5), "rgba(255,248,210,.9)"); }
    /* piso en damero */ for (j = 0; j < 3; j++) for (i = -2; i < 14; i++) { var y0 = 462 + j * 30, y1 = y0 + 30, f = function (u, y) { return 320 + (u * 54 - 320) * (1 + (y - 462) / 190); }; pin(k, T.P([f(i, y0), y0, f(i + 1, y0), y0, f(i + 1, y1), y1, f(i, y1), y1]), (i + j) % 2 ? "#e6dcc0" : VE, 1.6); }
    /* ventana con arco: hueco para el cielo */ k.save(); k.globalCompositeOperation = "destination-out"; k.beginPath(); vent(k); k.fill(); k.restore(); }
  function vent(q) { q.moveTo(56, 300); q.lineTo(56, 150); q.bezierCurveTo(56, 80, 110, 60, 136, 40); q.bezierCurveTo(162, 60, 216, 80, 216, 150); q.lineTo(216, 300); q.closePath(); }
  function marcoVent(k) { k.lineJoin = "round"; T.S(k, vent, TI, 19); T.S(k, vent, "#d9cdb0", 13); T.S(k, vent, "#a99a78", 3); T.L(k, [136, 44, 136, 300], TI, 9); T.L(k, [136, 44, 136, 300], "#d9cdb0", 5); pin(k, T.R(36, 296, 200, 18, 2), "#cbbd99", 2.6); }
  function cielo(c, d, noche) { /* detrás del hueco: sol y luna dan vueltas, el árbol cambia de estación */
    c.save(); c.beginPath(); vent(c); c.clip(); T.F(c, T.R(40, 30, 200, 280), T.mezcla("#7fb0d8", "#14224f", noche)); for (var i = 0; i < 9; i++) L(c, [44, 70 + i * 22, 100, 62 + i * 22, 160, 74 + i * 22, 226, 66 + i * 22], 1.6, "rgba(255,255,255," + (0.35 - noche * 0.22) + ")", { s: i }); if (noche > 0.3) for (i = 0; i < 14; i++) T.F(c, T.C(62 + T.azar(i) * 148, 66 + T.azar(i + 20) * 120, 1.8), "rgba(255,240,180," + noche + ")");
    [0, 1].forEach(function (g) { var a = d * T.TAU + (g ? Math.PI : 0) - Math.PI / 2, x = 136 + Math.cos(a) * 74, y = 212 + Math.sin(a) * 118; if (g) { T.F(c, T.C(x, y, 22), "#f6efd4"); T.F(c, T.C(x + 10, y - 4, 19), T.mezcla("#7fb0d8", "#14224f", noche)); T.S(c, function (q) { q.arc(x, y, 22, 0.62, 5.2); }, TI, 2.2); } else { for (var j = 0; j < 12; j++) { var b = j / 12 * T.TAU + d * 3, r = j % 2 ? 40 : 34; T.F(c, T.P([x + Math.cos(b - 0.16) * 23, y + Math.sin(b - 0.16) * 23, x + Math.cos(b) * r, y + Math.sin(b) * r, x + Math.cos(b + 0.16) * 23, y + Math.sin(b + 0.16) * 23]), "#f0b429"); } T.F(c, T.C(x, y, 23), "#f7cf52"); T.S(c, T.C(x, y, 23), TI, 2.2); } });
    return function (est) { /* cerro y árbol */ var nev = est === 3; pin(c, cerr([20, 330, 40, 262, 110, 240, 190, 256, 250, 280, 260, 340]), nev ? "#eef1ee" : ["#6fa04c", "#5c8f3e", "#b08a3a"][est], 2.4); L(c, [170, 262, 172, 230, 168, 206], 8, "#5b3517"); L(c, [171, 226, 186, 206], 4, "#5b3517"); L(c, [170, 222, 152, 200], 4, "#5b3517"); if (!nev) { [[152, 194, 17], [170, 182, 20], [189, 198, 17], [170, 203, 16]].forEach(function (q) { pin(c, T.C(q[0], q[1], q[2]), ["#8db85a", "#3f7a45", "#cf7a24"][est], 2); }); for (var j = 0; j < 9; j++) T.F(c, T.C(148 + T.azar(j) * 46, 178 + T.azar(j + 4) * 32, 2.8), ["#f6c7d2", "#c7302a", "#f0b840"][est]); } else { L(c, [168, 208, 160, 186, 164, 172], 3, "#5b3517"); L(c, [169, 208, 182, 184], 3, "#5b3517"); for (j = 0; j < 16; j++) T.F(c, T.C(60 + T.azar(j) * 152, 70 + ((T.azar(j + 7) * 190 + d * 900) % 200), 2.6), "#fff"); } c.restore(); };
  }
  function copista(c, t, barba, escribe) { /* sentado al pupitre, mirando a la izquierda */
    var h = escribe ? Math.sin(t * 13) * 3.4 : 0, v = escribe ? (t * 0.55 % 1) : 0.5, hx = 268 + v * 30 + h * 0.4, hy = 318 + v * -13 + h * 0.8, cab = Math.sin(t * 1.3) * 1.6; c.lineCap = c.lineJoin = "round";
    /* silla */ pin(c, T.P([498, 210, 520, 200, 536, 214, 540, 500, 516, 500, 512, 400, 420, 400, 416, 500, 396, 500, 398, 376, 504, 376]), "#9a5b2a", 3); T.F(c, T.C(518, 196, 10), RO); T.S(c, T.C(518, 196, 10), TI, 2.4); [240, 280, 320].forEach(function (y) { L(c, [506, y, 530, y + 2], 3, "#5b3010"); });
    /* pupitre */ pin(c, T.P([216, 370, 242, 362, 248, 500, 206, 500]), "#8a4d22", 3); pin(c, T.P([176, 494, 286, 494, 294, 512, 168, 512]), "#7a4019", 3); pin(c, T.P([134, 392, 336, 306, 344, 324, 142, 412]), "#a8652f", 3); [0, 1, 2].forEach(function (i) { L(c, [150 + i * 10, 398 - i * 3, 330, 320 - i * 2 + i * 3], 1.6, "#6b3813"); }); pin(c, T.P([164, 374, 318, 308, 324, 318, 170, 386]), "#f4ead0", 2.4); for (var i = 0; i < 5; i++) L(c, [180 + i * 26, 372 - i * 11, 196 + i * 26, 365 - i * 11], 2, TI);
    /* tintero de cuerno */ pin(c, T.P([322, 292, 346, 284, 352, 304, 334, 312]), "#3a2a20", 2.4);
    /* túnica */ var R = cerr([446, 226, 400, 238, 372, 282, 362, 340, 318, 372, 300, 420, 292, 498, 360, 506, 470, 506, 516, 500, 512, 420, 508, 330, 492, 260]); pin(c, R, AZ, 3.2); c.save(); c.beginPath(); R(c); c.clip(); [[430, 250, 410, 330, 420, 420, 402, 510], [470, 260, 462, 350, 474, 430, 462, 510], [372, 360, 346, 400, 344, 460, 336, 510], [330, 380, 318, 430, 314, 510], [496, 300, 494, 400, 500, 510]].forEach(function (p, i) { L(c, p, 4.4, "#132556", { s: i }); L(c, p.map(function (q, j) { return j % 2 ? q : q + 6; }), 2.2, "#8fa9e0", { s: i }); }); T.F(c, T.R(280, 490, 250, 10), "#e2b743"); c.restore(); pin(c, cerr([300, 494, 276, 500, 268, 512, 320, 514, 336, 502]), "#4a2716", 2.6);
    /* cuello, cabeza y barba */ c.save(); c.translate(0, cab); pin(c, T.P([412, 200, 452, 200, 458, 244, 404, 246]), "#e8bd98", 2.4); var B = barba * 74; pin(c, cerr([384, 192, 398, 200, 428, 198, 440, 180, 446, 200, 424, 226 + B * 0.5, 398 - B * 0.08, 226 + B, 386, 214 + B * 0.5]), "#c9b9a2", 2.4); for (i = 0; i < 5; i++) L(c, [390 + i * 9, 206, 392 + i * 7, 214 + B * (0.8 - Math.abs(i - 2) * 0.16)], 1.6, "#6d5b47", { s: i });
    pin(c, cerr([392, 128, 384, 150, 372, 170, 382, 176, 382, 192, 396, 202, 420, 200, 446, 178, 448, 140, 420, 116]), "#f0c9a4", 2.8); T.F(c, T.E(398, 178, 9, 6), "rgba(214,96,70,.4)"); L(c, [386, 188, 394, 190], 2.6, "#8a2f22"); L(c, [388, 146, 404, 145], 3); c.beginPath(); c.ellipse(396, 156, 7, 4.4, 0, 0, 7); c.fillStyle = "#fff"; c.fill(); T.F(c, T.C(393, 157, 3.2), TI); L(c, [387, 153, 396, 150, 406, 154], 2.4); L(c, [434, 150, 442, 158, 436, 170, 430, 164], 2.4);
    /* gorro rojo */ pin(c, cerr([386, 138, 396, 104, 432, 90, 470, 108, 476, 150, 492, 196, 478, 226, 462, 196, 452, 160, 440, 140, 414, 134]), RO, 3); L(c, [404, 112, 440, 106, 462, 140, 472, 190], 3, "#ef8d74"); L(c, [388, 138, 416, 132, 442, 138], 6, "#e2b743", { pres: [1, 1, 1] }); c.restore();
    /* brazo y mano con pluma */ var M = [[424, 262], [366, 336], [hx + 26, hy + 6]]; var br = function (a, w, col) { Z.llenar(c, Z.trazo(Z.curva([M[0][0], M[0][1], M[1][0], M[1][1], M[2][0], M[2][1]]), { a: w, mov: 0, s: 3, pres: [1.2, 1, 0.68] }), 1, col); }; br(0, 56, TI); br(0, 50, "#2f55b0"); L(c, [430, 254, 372, 318, hx + 34, hy - 8], 3, "#8fa9e0"); L(c, [404, 300, 374, 346, 352, 350], 3.4, "#132556"); T.F(c, T.E(hx + 24, hy + 6, 9, 17, -0.3), "#e2b743"); T.S(c, T.E(hx + 24, hy + 6, 9, 17, -0.3), TI, 2.2); pin(c, cerr([hx + 18, hy - 7, hx + 4, hy - 9, hx - 7, hy - 1, hx - 3, hy + 8, hx + 8, hy + 12, hx + 19, hy + 13]), "#f0c9a4", 2.4); L(c, [hx - 5, hy + 3, hx + 6, hy + 2], 1.8);
    pluma(c, hx - 16, hy + 15, 0, 0.36, -1.02); }
  function pluma(c, x, y, alto, s, a) { /* pluma de ave cortada */
    c.save(); c.translate(x, y); if (alto >= 0 && s > 0.5) { c.save(); c.translate(12 + alto * 40, 14 + alto * 44); c.rotate(a + 0.12); c.scale(s, s); T.F(c, T.P([0, 0, 120, -4, 200, -34, 430, -26, 470, 0, 430, 24, 200, 14, 120, 4]), "rgba(60,34,8,.24)"); c.restore(); c.translate(alto * 12, -alto * 26); } c.rotate(a); c.scale(s, s);
    var F = function (q) { q.moveTo(120, 0); q.bezierCurveTo(150, -30, 220, -50, 300, -48); q.bezierCurveTo(390, -48, 450, -30, 486, -6); q.bezierCurveTo(440, 18, 360, 30, 280, 26); q.bezierCurveTo(210, 24, 160, 18, 120, 0); }; T.F(c, F, T.lin(c, 0, -48, 0, 28, ["#ffffff", "#f1ece0", "#c9bfa9"])); c.save(); c.beginPath(); F(c); c.clip(); c.beginPath(); for (var i = 0; i < 44; i++) { var u = 126 + i * 8; c.moveTo(u, -1); c.lineTo(u + 46, -56); c.moveTo(u, 1); c.lineTo(u + 40, 36); } c.strokeStyle = "rgba(120,104,80,.36)"; c.lineWidth = 1.3; c.stroke(); T.F(c, T.P([236, -60, 262, -60, 238, -14]), "rgba(226,214,184,1)"); c.restore(); T.S(c, F, "rgba(70,50,26,.65)", 1.8);
    T.F(c, T.P([0, 0, 26, -6, 120, -5, 480, -7, 480, -4, 120, 5, 26, 5]), T.lin(c, 0, -6, 0, 6, ["#fffaf0", "#d8c8a4", "#97825a"])); T.F(c, T.P([0, 0, 26, -6, 34, -5, 34, 5, 26, 5]), TI); c.restore(); }
  function pincel(c, x, y, s, cual) { c.save(); c.save(); c.translate(x + 9, y + 12); c.rotate(-0.7); c.scale(s, s); T.F(c, T.P([0, 0, 40, -8, 380, -8, 380, 8, 40, 8]), "rgba(40,22,4,.26)"); c.restore(); c.translate(x, y); c.rotate(-0.78); c.scale(s, s); T.F(c, function (q) { q.moveTo(-2, 0); q.bezierCurveTo(14, -9, 34, -12, 50, -8); q.lineTo(50, 8); q.bezierCurveTo(34, 12, 14, 9, -2, 0); }, cual === "oro" ? "#e8b93c" : "#1d357a"); T.F(c, T.R(48, -9, 46, 18, 3), T.lin(c, 0, -9, 0, 9, ["#f2dda0", "#b98f3a", "#6d4d14"])); T.F(c, T.R(92, -8, 300, 16, 8), T.lin(c, 0, -8, 0, 8, ["#c98a4c", "#8f5423", "#4f2a0c"])); c.restore(); }
  function caracol(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(-s, s); var st = Math.sin(t * 4) * 3; pin(c, cerr([-54, 0, -20, -10, 20, -12, 44 + st, -24, 50 + st, -44, 62 + st, -46, 68 + st, -30, 60 + st, -8, 30, 2, -30, 4]), "#d8b27c", 2.4); L(c, [56 + st, -44, 60 + st, -62], 2.4); L(c, [64 + st, -42, 74 + st, -58], 2.4); T.F(c, T.C(60 + st, -63, 3.4), TI); T.F(c, T.C(75 + st, -59, 3.4), TI); T.F(c, T.C(60 + st, -34, 2.2), TI); pin(c, T.C(0, -30, 30), RO, 2.8); var p = []; for (var i = 0; i <= 30; i++) { var a = i / 30 * 13, r = 28 * (1 - i / 33); p.push(Math.cos(a) * r, -30 + Math.sin(a) * r); } L(c, p, 4.4, "#f3d98c"); L(c, p, 1.6, TI); c.restore(); }

  /* texto que va copiando: cosas ciertas del oficio */
  var COPIA = "Cada letra se traza con pluma de ave y tinta de agallas de roble. Primero se rayan los renglones. Si la mano se equivoca, se raspa la piel con un cuchillo y se escribe otra vez encima, renglón por renglón, hasta llenar la hoja.";
  function folio(e, c, w, h) { /* reparte el texto en renglones alrededor de la capitular */
    var cp = letraCap(COPIA), m = 34, caja = Math.min(w * 0.42, h * 0.36), tam = 33, int = 42, pal = (cp.resto).split(" "), its = [], x0, x, y = m + 30, li = 0; T.tipo(c, tam, FU, 700); c.save(); c.letterSpacing = "0.01px"; var sang = function (y) { return y < m + caja + 14 ? m + caja + 16 : m; }; x0 = sang(y); x = x0; for (var i = 0; i < pal.length; i++) { var wp = c.measureText(pal[i]).width; if (x + wp > w - m && x > x0) { y += int; if (y > h - m) break; x0 = sang(y); x = x0; } for (var j = 0; j < pal[i].length; j++) { var a = c.measureText(pal[i][j]).width, u = c.measureText(pal[i].slice(0, j + 1)).width - a; its.push({ tipo: "l", ch: pal[i][j], x: x + u + a / 2, y: y, w: a, tam: tam, f: FU, peso: 700, giro: 0, c: TI }); } x += wp; x += tam * 0.28; } c.restore(); return { its: its, caja: caja, m: m, ch: cp.ch, tam: tam, int: int, y0: m + 30, w: w, h: h };
  }
  function hoja(k, F, lleno, e) { /* folio: piel clara, pautado y, si está terminada, todo escrito */
    var w = F.w, h = F.h; T.F(k, cerr([2, 2, w / 2, 0, w - 2, 3, w, h / 2, w - 3, h - 2, w / 2, h, 3, h - 3, 0, h / 2]), T.lin(k, 0, 0, w, h, ["#fbf4de", "#f4e9c9", "#e6d5a6"])); var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#6b4a1e", "piel", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.55) * 0.5; }, 1); k.fillRect(4, 4, w - 8, h - 8); T.S(k, T.R(1, 1, w - 2, h - 2, 3), "rgba(110,70,20,.6)", 2);
    for (var y = F.y0 + 13; y < h - 14; y += F.int) T.L(k, [16, y, w - 16, y], "rgba(150,60,40,.4)", 1.2); [F.m - 6, w - F.m + 6].forEach(function (x) { T.L(k, [x, 10, x, h - 10], "rgba(150,60,40,.4)", 1.2); });
    if (lleno) { var t = tin(k); F.its.forEach(function (i) { Z.letra(k, i, 1, t); }); } }

  function lugares(e) {
    if (e.vertical) return { or: [[62, 150, 62, 1396], [838, 150, 838, 1396]], oa: 62, tit: [450, 200, 660, 110, 62], tp: [450, 640, 700, 560], cap: 330, pan: [112, 276, 676, 880], a: [0, 0, 438, 376], est: [450, 0, 226, 376], fo: [0, 392, 676, 488], ley: [450, 1262, 660, 180, 84], car: 1386, zc: 1.0 };
    if (e.cuadrado) return { or: [[46, 40, 46, 860], [854, 40, 854, 860]], oa: 50, tit: [450, 66, 700, 64, 50], tp: [450, 420, 700, 560], cap: 260, pan: [92, 112, 716, 556], a: [0, 0, 310, 266], est: [0, 280, 310, 276], fo: [326, 0, 390, 556], ley: [450, 758, 700, 130, 62], car: 872, zc: 1 };
    return { or: [[66, 46, 66, 854], [1534, 46, 1534, 854]], oa: 76, tit: [800, 70, 1240, 70, 56], tp: [800, 430, 1300, 560], cap: 350, pan: [146, 124, 1308, 540], a: [0, 0, 628, 540], est: [646, 0, 204, 540], fo: [868, 0, 440, 540], ley: [800, 756, 1260, 116, 80], car: 872, zc: 1 };
  }
  function armar(e, c) {
    var l = lugares(e), o = {}, cp = letraCap(e.titulo), G = l.cap, tw = e.W > e.H ? l.tp[2] - G - 40 : l.tp[2]; o.cp = cp; var f = function (s, q, op) { return Z.frase(c, s, Object.assign({ x: q[0], y: q[1], w: q[2], h: q[3], max: q[4], fuente: FA, peso: 700, color: TI, baila: 0.4, inter: 1.06 }, op)); };
    /* portada: la inicial en grande y el resto al lado (o abajo) */
    if (e.W > e.H) o.por = f(cp.resto, [l.tp[0] + G / 2 + 26, l.tp[1] + 10, tw - 60, G + 30, 146], { alinear: "center" }); else o.por = f(cp.resto, [l.tp[0], l.tp[1] + G / 2 + 60, tw, 250, e.cuadrado ? 100 : 112]);
    o.tit = f(e.titulo, l.tit); o.ley = [0, 1, 2, 3].map(function (n) { return n ? f(e.pasos[n].texto, l.ley) : null; }); o.fol = folio(e, c, l.fo[2], l.fo[3]); return o;
  }
  function escribe(c, its, q, col) { var n = its.length, u = null, t = tin(c), r = tin(c, col || RO), pri = -1; its.forEach(function (it, i) { if (pri < 0 && /[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(it.ch)) pri = i; var a = T.clamp(q * n - i); if (a > 0) { Z.letra(c, it, a, i <= pri && col !== 0 ? r : t); if (a < 1) u = [it.x - it.w / 2 + it.w * a, it.y + it.tam * (0.24 - 0.4 * (i % 2 ? a : 1 - a))]; } }); return u; }

  MybMotor.registrar("manuscrito", {
    fuentes: [FU, FA],
    dibujar: function (c, e) {
      var o = Z.memo("mn" + Z.clave(e, [FU, FA]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t, i = e.i, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), azul = T.aHex(e.ac("#24428f")), her = null, P = l.pan;
      e.capa("piel", function (k) { pergamino(e, k, 3); l.or.forEach(function (q, j) { orla(k, q[0], q[1], q[2], q[3], l.oa, j * 3 + 1); }); });
      if (i === 0) {
        var G = l.cap, ap = W > H, bw = o.por.caja.w, tot = G + 40 + bw, cx = ap ? l.tp[0] - tot / 2 + G / 2 + (o.cp.antes ? 44 : 0) : l.tp[0], cy = ap ? l.tp[1] : l.tp[1] - G / 2 - 40, dx = ap ? cx + G / 2 + 40 + bw / 2 - (l.tp[0] + G / 2 + 26) : 0; var q0 = T.clamp((t + 0.35) / 1.55);
        if (o.cp.antes) { T.tipo(c, G * 0.5, FA, 700); c.fillStyle = tin(c, RO); c.textAlign = "right"; c.textBaseline = "middle"; c.globalAlpha = T.clamp(t * 4); c.fillText(o.cp.antes, cx - G / 2 - 14, cy); c.globalAlpha = 1; }
        var pu = capitular(c, o.cp.ch, cx, cy, G, q0, t, "g", azul, e.px); c.save(); c.translate(dx, 0); var u = escribe(c, o.por.its, T.clamp((t - 0.15) / 1.25), 0); c.restore(); if (u) her = [u[0] + dx, u[1], "pluma", 1];
        var ra = T.suave((t - 1.35) / 0.5); if (ra > 0) { var b = o.por.caja, y = b.y + b.h + 26; L(c, Z.curva([b.x + dx, y, b.x + dx + b.w * 0.25 * ra, y - 12, b.x + dx + b.w * 0.5 * ra, y + 8, b.x + dx + b.w * 0.75 * ra, y - 10, b.x + dx + b.w * ra, y]), 5, RO, { recta: 1 }); }
      } else {
        escribe(c, o.tit.its, 1); var F = o.fol, A = l.a, E = l.est, Q = l.fo, tq = T.clamp((d1 - 0.75) / 3), en = T.suave(T.clamp((d1 + 0.05) / 0.45));
        /* cámara dentro del panel: hoja → capitular → todo */
        var ida = T.suave(T.clamp(d2 / 0.7)), vue = T.suave(T.clamp(d3 / 0.7)), k = ida * (1 - vue), L0 = F.caja, fc = [Q[0] + F.m + L0 / 2, Q[1] + F.m + L0 / 2], zt = Math.min(P[3] * 0.8, P[2] * 0.74) / L0, z = Math.exp(T.lerp(0, Math.log(zt), k)), kk = zt > 1 ? (z - 1) / (zt - 1) * zt / z : k, X = T.lerp(P[2] / 2, fc[0] + (W > H ? 40 : 0), kk), Y = T.lerp(P[3] / 2, fc[1], kk);
        c.save(); c.beginPath(); c.rect(P[0], P[1], P[2], P[3]); c.clip(); c.translate(P[0] + P[2] / 2, P[1] + P[3] / 2); c.scale(z, z); c.translate(-X, -Y); var px = e.px;
        /* fondo del panel: paño azul con rombos de oro */
        c.drawImage(T.hacer("mn-fo" + azul, P[2] * px, P[3] * px, function (k) { k.scale(px, px); pin(k, T.R(0, 0, P[2], P[3]), T.mezcla(azul, "#0b1233", 0.25), 0); for (var y = 0; y < P[3] + 30; y += 30) for (var x = (y / 30 % 2) * 15; x < P[2] + 30; x += 30) { T.S(k, T.P([x - 15, y, x, y - 30, x + 15, y, x, y + 30]), "rgba(226,183,67,.5)", 1.2); T.F(k, T.C(x, y, 3), "#e2b743"); } }), 0, 0, P[2], P[3]);
        /* celda del copista */
        var acel = i < 3 ? t * 0.05 : 3 * 0.05 + 2.4 * 0.05 + T.suave(T.clamp((d3 - 0.5) / 3.3)) * 6 + 0.35, dia = i < 3 ? 0.02 + t * 0.012 : acel, no = T.clamp(0.5 - Math.cos((dia % 1) * T.TAU) * 0.9), est = i < 3 ? 0 : Math.min(3, Math.floor(T.clamp((d3 - 0.5) / 3.3) * 4)), bar = i < 3 ? 0.05 : T.clamp((d3 - 0.5) / 3.2), sA = A[2] / 640; if (k < 0.98) { c.save(); c.beginPath(); c.rect(A[0], A[1], A[2], A[3]); c.clip(); c.translate(A[0], A[1]); c.scale(sA, sA); cielo(c, dia, no)(est); c.drawImage(T.hacer("mn-sala", 640 * sA * px * 1.2, 550 * sA * px * 1.2, function (k) { k.scale(sA * px * 1.2, sA * px * 1.2); sala(k); marcoVent(k); }), 0, 0, 640, 550); if (no > 0.02 && i === 3) { c.fillStyle = "rgba(20,16,60," + no * 0.3 + ")"; c.fillRect(0, 0, 640, 550); } copista(c, t, bar, k < 0.5); c.restore(); T.S(c, T.R(A[0], A[1], A[2], A[3], 2), TI, 13); T.S(c, T.R(A[0], A[1], A[2], A[3], 2), OR, 8); }
        /* nicho con la pila de hojas terminadas */
        c.save(); c.translate(E[0], E[1]); var nw = E[2], nh = E[3], ar = function (q) { q.moveTo(10, nh - 26); q.lineTo(10, nw * 0.42); q.bezierCurveTo(10, nw * 0.16, nw * 0.34, nw * 0.12, nw / 2, 8); q.bezierCurveTo(nw * 0.66, nw * 0.12, nw - 10, nw * 0.16, nw - 10, nw * 0.42); q.lineTo(nw - 10, nh - 26); q.closePath(); }; if (k < 0.98) { T.F(c, ar, T.lin(c, 0, 0, 0, nh, ["#2a1408", "#4a2812"])); T.S(c, ar, TI, 13); T.S(c, ar, OR, 8); pin(c, T.R(2, nh - 30, nw - 4, 26, 3), "#a8652f", 2.8);
          var ho = i < 3 ? 2 : 2 + Math.floor(T.clamp((d3 - 0.6) / 3.1) * 40), al = Math.min(8, (nh - nw * 0.42 - 70) / 42); for (var j = 0; j < ho; j++) { var ox = (T.azar(j + 3) - 0.5) * 11, y = nh - 34 - j * al, ult = j === ho - 1 && i === 3 ? T.clamp(((d3 - 0.6) / 3.1 * 40) % 1 * 1.4) : 1; if (d3 > 3.7) ult = 1; y -= (1 - ult) * 60; T.F(c, T.P([26 + ox, y, nw - 28 + ox, y, nw - 22 + ox, y - al + 1.4, 32 + ox, y - al + 1.4]), j % 2 ? "#f4e9c9" : "#e2d1a2"); T.L(c, [26 + ox, y, nw - 28 + ox, y], "rgba(70,36,8,.75)", 1.5); if (j % 9 === 4) T.F(c, T.R(nw - 40 + ox, y - al, 12, al), RO); }
          var yt = nh - 34 - ho * al; T.F(c, T.P([32, yt + 1, nw - 22, yt + 1, nw - 34, yt - 11, 46, yt - 11]), "#fbf4de"); T.S(c, T.P([32, yt + 1, nw - 22, yt + 1, nw - 34, yt - 11, 46, yt - 11]), TI, 1.8); } c.restore();
        /* la hoja que se está copiando; en el último paso las terminadas vuelan a la pila */
        c.save(); c.translate(Q[0], Q[1]); var e2 = Math.min(3, Math.max(1.3, zt * 0.8)), bh = function (n, ll) { return T.hacer("mn-h" + n, Q[2] * px * (n === "v" ? 1.4 : 1.1), Q[3] * px * (n === "v" ? 1.4 : 1.1), function (k) { var s = px * (n === "v" ? 1.4 : 1.1); k.scale(s, s); hoja(k, F, ll, e); }); };
        c.save(); c.globalAlpha = 0.4; T.F(c, T.R(9, 12, Q[2], Q[3], 4), "#050a20"); c.restore(); c.drawImage(bh("v", 0), 0, 0, Q[2], Q[3]);
        if (i < 3) { if (k > 0.02 && k < 1 || z > 1.02) { var tt = tin(c); F.its.forEach(function (it) { if (it.y < F.m + L0 + 60) Z.letra(c, it, 1, tt); }); if (z < 1.4) F.its.forEach(function (it) { if (it.y >= F.m + L0 + 60) Z.letra(c, it, 1, tt); }); } else { var up = escribe(c, F.its, tq, 0); if (up) her = [P[0] + P[2] / 2 + (Q[0] + up[0] - X) * z, P[1] + P[3] / 2 + (Q[1] + up[1] - Y) * z, "pluma", 0.72]; }
          var qc = i === 1 ? 0 : T.clamp((d2 - 0.55) / 2.7); if (i === 1) { c.setLineDash([8, 6]); T.S(c, T.R(F.m, F.m, L0, L0, 2), "rgba(150,60,40,.7)", 1.8); c.setLineDash([]); } else { var pp = capitular(c, F.ch, F.m + L0 / 2, F.m + L0 / 2, L0, qc, t, "f", azul, px * zt); if (pp) her = [P[0] + P[2] / 2 + (Q[0] + pp[0] - X) * z, P[1] + P[3] / 2 + (Q[1] + pp[1] - Y) * z, pp[2], 1.1]; } }
        else { c.drawImage(bh("l", 1), 0, 0, Q[2], Q[3]); capitular(c, F.ch, F.m + L0 / 2, F.m + L0 / 2, L0, 1, t, "f", azul, px * zt); c.restore(); c.save(); var vu = T.clamp((d3 - 0.6) / 3.1) * 8, fr = vu % 1; if (vu > 0 && vu < 8) { var g = fr * fr * (3 - 2 * fr), sx = T.lerp(1, (E[2] - 60) / Q[2], g), sy = T.lerp(1, 0.05, g), x1 = T.lerp(Q[0], E[0] + 30, g), y1 = T.lerp(Q[1], E[1] + E[3] - 60 - ho * al, g) - Math.sin(g * Math.PI) * 50; c.translate(x1, y1); c.transform(sx, 0, -0.18 * Math.sin(g * Math.PI), sy, 0, 0); c.save(); c.shadowColor = "rgba(5,8,30,.6)"; c.shadowBlur = 14; c.shadowOffsetX = 8; c.shadowOffsetY = 10; c.drawImage(bh("l", 1), 0, 0, Q[2], Q[3]); c.restore(); capitular(c, F.ch, F.m + L0 / 2, F.m + L0 / 2, L0, 1, t, "f", azul, px * zt); } }
        c.restore(); c.restore();
        /* marcos de oro del panel y de la celda */
        var mar = function (x, y, w, h, a) { T.S(c, T.R(x, y, w, h, 3), TI, a + 5); T.S(c, T.R(x, y, w, h, 3), oro(c, x, y, x + w, y + h), a); T.S(c, T.R(x, y, w, h, 3), RO, a * 0.22); }; mar(P[0], P[1], P[2], P[3], 12);
        /* leyenda escrita en la hoja, con inicial roja */
        var sal = e.lt < 0.2 && i > 1; if (sal) { c.save(); c.globalAlpha = 1 - e.lt / 0.2; escribe(c, o.ley[i - 1].its, 1); c.restore(); } else { var ul = escribe(c, o.ley[i].its, T.clamp((e.lt - (i > 1 ? 0.2 : 0.08)) / 0.62)); if (ul) her = [ul[0], ul[1], "pluma", 0.9]; }
        if (en < 1) { /* se da vuelta la hoja de la portada */ var co = Math.cos(en * Math.PI / 2); c.save(); c.fillStyle = "rgba(40,20,0," + 0.4 * (1 - en) + ")"; c.fillRect(0, 0, W, H); c.transform(co, -0.16 * Math.sin(en * Math.PI) , 0, 1, 0, 0); c.drawImage(T.hacer("mn-tapa", W * px, H * px, function (k) { k.scale(px, px); pergamino(e, k, 3); l.or.forEach(function (q, j) { orla(k, q[0], q[1], q[2], q[3], l.oa, j * 3 + 1); }); }), 0, 0, W, H); var ap2 = W > H, G2 = l.cap, bw2 = o.por.caja.w, cx2 = ap2 ? l.tp[0] - (G2 + 40 + bw2) / 2 + G2 / 2 + (o.cp.antes ? 44 : 0) : l.tp[0]; capitular(c, o.cp.ch, cx2, ap2 ? l.tp[1] : l.tp[1] - G2 / 2 - 40, G2, 1, t, "g", azul, px); c.save(); c.translate(ap2 ? cx2 + G2 / 2 + 40 + bw2 / 2 - (l.tp[0] + G2 / 2 + 26) : 0, 0); escribe(c, o.por.its, 1, 0); c.restore(); c.fillStyle = T.lin(c, 0, 0, W, 0, ["rgba(60,34,8,0)", "rgba(60,34,8," + 0.6 * en + ")"]); c.fillRect(0, 0, W, H); c.restore(); }
        if (i === 3) caracol(c, T.lerp(l.or[1][0] - 90, l.or[0][0] + 150, T.clamp(d3 / 4.2)), l.car, e.cuadrado ? 0.56 : 0.62, t);
      }
      if (her) { if (her[2] === "pluma") pluma(c, her[0], her[1], 0, her[3] * (e.cuadrado ? 0.62 : 0.8), -0.95); else pincel(c, her[0], her[1], her[3], her[2]); }
      var r = Math.max(W, H); c.fillStyle = T.rad(c, W * 0.46, H * 0.44, r * 0.34, r * 0.74, ["rgba(60,30,4,0)", "rgba(60,30,4,.24)"]); c.fillRect(0, 0, W, H);
    }
  });
})();
