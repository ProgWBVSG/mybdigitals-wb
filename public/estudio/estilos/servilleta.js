/* Servilleta de bar · ¿Cómo contar tu idea en un minuto? */
(function () {
  var T = MybMotor.T, FR = "Rock Salt", FG = "Gochi Hand";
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
  var NEGRO = "#161412";
  /* fibra que chupa: bordes peludos y centro lleno */
  function tinta(c) { var a = Z.G(256, 1, 4), b = Z.G(256, 3, 7); return Z.tinta(c, NEGRO, "s", function (i) { return 0.97 - 0.22 * T.clamp((a[i] - 0.6) * 4) - 0.1 * b[i]; }, 1); }
  function halo(c) { var a = Z.G(256, 1, 4), b = Z.G(256, 4, 7), f = Z.G(256, 2, 1); return Z.tinta(c, "#2b2a3a", "h", function (i) { var y = i >> 8, x = i & 255, h = f[(y >> 3) * 256 + x], v = f[y * 256 + (x >> 3)]; return T.clamp((a[i] * 0.4 + b[i] * 0.3 + Math.max(h, v) * 0.45 - 0.5) / 0.18) * 0.62; }, 1); }
  function pinta(k, it, q) {
    if (it.tipo === "h") { k.globalAlpha = 0.85; var g = it.de; if (g.tipo === "l") { for (var i = 0; i < 6; i++) { var r = g.tam * 0.035 * q, an = i * 1.05; Z.letra(k, g, 1, halo(k), Math.cos(an) * r, Math.sin(an) * r); } } else { Z.llenar(k, g, 1, halo(k), 1 + (4 + g.a * 0.25) / g.a * q); var p = g.p, n = p.length; [[p[0], p[1]], [p[n - 3], p[n - 2]]].forEach(function (u) { T.F(k, T.C(u[0], u[1], g.a * (0.5 + 0.4 * q)), halo(k)); T.F(k, T.C(u[0], u[1], g.a * (0.45 + 0.22 * q)), tinta(k)); }); } return; }
    if (it.tipo === "l") { Z.letra(k, it, q, tinta(k)); if (it.f === FG) Z.letra(k, it, q, tinta(k), it.tam * 0.02, 0); return; }
    Z.llenar(k, it, q, tinta(k));
  }

  /* mundo: servilleta de cuatro cuartos (o tira de cuatro en vertical). Cada panel: centro del dibujo, escala y caja del texto */
  function lugares(e) {
    if (e.vertical) { var h = 322; return { x: 42, y: 118, pw: 816, ph: h, tira: 1, zoom: 1.0, pan: [0, 1, 2, 3].map(function (i) { return { x: 0, y: i * h, d: [215, 168, 0.88], t: { x: 590, y: 166, w: 380, h: 240, max: 84 } }; }), tit: { x: 408, y: 166, w: 720, h: 270, max: 84 } }; }
    if (e.cuadrado) return { x: 26, y: 26, pw: 424, ph: 424, zoom: 1.75, pan: [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (q) { return { x: q[0] * 424, y: q[1] * 424, d: [212, 152, 0.8], t: { x: 212, y: 342, w: 376, h: 140, max: 62 } }; }), tit: { x: 212, y: 212, w: 372, h: 330, max: 58 } };
    return { x: 62, y: 26, pw: 738, ph: 424, zoom: 1.62, pan: [[0, 0], [1, 0], [0, 1], [1, 1]].map(function (q) { return { x: q[0] * 738, y: q[1] * 424, d: [198, 215, 0.96], t: { x: 562, y: 212, w: 300, h: 330, max: 80 } }; }), tit: { x: 369, y: 212, w: 640, h: 330, max: 62 } };
  }
  function armar(e, c) {
    var l = lugares(e), g = Z.guion(), tr = function (p, o, cur) { return Z.trazo(cur ? Z.curva(p, cur === 2) : p, Object.assign({ a: 10, mov: 1.8, pres: [1.05, 0.95, 0.8] }, o)); };
    var ti = Z.frase(c, e.titulo, Object.assign({ fuente: FR, peso: 400, color: NEGRO, inter: 1.5 }, l.tit)), b = ti.caja; g.a(0.08).lote(ti.its, 1.2);
    g.mas(tr([b.x + 10, b.y + b.h + 4, b.x + b.w * 0.5, b.y + b.h - 3, b.x + b.w - 6, b.y + b.h + 2], { a: 8 }, 1), 0.2);
    var D = function (n) { var p = l.pan[n], s = p.d[2]; return function (q, o, cur) { return tr(q.map(function (v, i) { return i % 2 ? p.y + p.d[1] + v * s : p.x + p.d[0] + v * s; }), Object.assign({ a: 8.5 * Math.max(0.85, s) }, o), cur); }; };
    var ley = function (n) { var p = l.pan[n]; g.a(e.pasos[n].ini + 0.62).lote(Z.frase(c, e.pasos[n].texto, { x: p.x + p.t.x, y: p.y + p.t.y, w: p.t.w, h: p.t.h, max: p.t.max, fuente: FG, peso: 400, color: NEGRO, inter: 0.98, alinear: e.cuadrado ? "center" : "left" }).its, 0.65); };
    /* 1 · persona con el problema en la cabeza */
    ley(1); var a = D(1); g.lote([
      a([-60, 24, -96, 6, -98, -40, -60, -64, -20, -42, -20, 6, -60, 24], {}, 1), a([-98, -30, -80, -66, -44, -74, -18, -42], { a: 15 }, 1), a([-77, -20, -76, -16], { a: 13 }), a([-42, -20, -41, -16], { a: 13 }), a([-76, 6, -60, -4, -44, 7], { a: 8 }, 1), a([-90, -34, -72, -32], { a: 7 }), a([-48, -32, -30, -36], { a: 7 }),
      a([-150, 142, -142, 70, -100, 44, -60, 40, -20, 44, 22, 70, 30, 142], {}, 1), a([-82, 44, -60, 66, -38, 44], { a: 7 }), a([-106, 142, -108, 96], { a: 7 }), a([-14, 142, -12, 96], { a: 7 }), a([-74, 142, 54, 142], { a: 7 }),
      a([2, -66, 10, -72], { a: 14 }), a([22, -84, 34, -92], { a: 17 }),
      a([62, -78, 40, -100, 58, -130, 88, -128, 104, -152, 140, -146, 152, -122, 178, -112, 172, -82, 146, -74, 120, -62, 90, -66, 62, -78], {}, 1),
      a([76, -96, 94, -118, 108, -92, 122, -120, 138, -94, 152, -112], { a: 8 }, 1)], 1.35);
    /* 2 · flecha y caja con brillo */
    ley(2); a = D(2); g.lote([
      a([-178, 62, -150, 24, -112, 26], { a: 12 }, 1), a([-134, 4, -108, 27, -134, 50], { a: 12 }),
      a([-78, -14, -76, 108, 24, 134, 24, 8, -78, -14], {}), a([24, 134, 120, 100, 120, -22, 24, 8], {}), a([-78, -14, 12, -44, 120, -22], {}), a([-78, -14, -112, -52, -18, -84, 12, -44], {}), a([120, -22, 158, -62, 52, -86, 12, -44], {}),
      a([-20, 40, -20, 66, -6, 70, -6, 44, -20, 40], { a: 6 }), a([44, 108, 100, 86], { a: 6 }), a([44, 92, 100, 70], { a: 6 }), a([44, 76, 80, 62], { a: 6 }),
      a([18, -104, 16, -150], { a: 9 }), a([-24, -110, -50, -146], { a: 9 }), a([62, -108, 88, -144], { a: 9 }), a([100, -96, 138, -118], { a: 9 }), a([-60, -98, -92, -116], { a: 9 })], 1.25);
    /* 3 · billete encerrado */
    ley(3); a = D(3); var el = []; for (var i = 0; i <= 64; i++) { var u = -2.4 + i / 64 * 11.8; el.push(Math.cos(u) * (170 + i * 0.1), Math.sin(u) * (118 + i * 0.12)); }
    g.lote([a([-124, -58, 116, -66, 126, 56, -116, 66, -124, -58], {}), a([-106, -40, 98, -48, 106, 40, -98, 48, -106, -40], { a: 6 }), a(T.pCirculo(0, 0, 38, 38, 30, 1), { a: 8 }), a([16, -18, -4, -25, -16, -12, 2, 0, 16, 12, 2, 25, -16, 18], { a: 9 }, 1), a([1, -36, 0, 36], { a: 7 }), a([-84, -14, -56, -16], { a: 7 }), a([-82, 8, -60, 6], { a: 7 }), a([58, -14, 84, -16], { a: 7 }), a([60, 8, 86, 6], { a: 7 })], 0.95);
    g.mas(a(el, { a: 11 }), 0.5);
    /* cada trazo se sigue corriendo un rato después de apoyado */
    var its = g.listo(), o = []; its.forEach(function (it) { o.push(it); o.push({ tipo: "h", de: it, t0: it.t1, t1: it.t1 + 0.75, mano: false }); }); o.sort(function (p, q) { return p.t0 - q.t0; }); return { its: its, todo: o };
  }

  var MADERA = "vec4 pinta(vec2 p){vec2 q=p/R.y*vec2(1.,9.)*k;float tab=p.y/R.y*tablas;float id=floor(tab);float f=fract(tab);q.x+=hash(vec2(id,3.))*40.;float w=fbm(vec2(q.x*1.1,q.y*.9+id*7.)+fbm(q*.5)*1.4);float v=fbm(vec2(q.x*2.5,q.y*9.+w*5.));float an=sin((w*7.+q.y*.35)*6.283)*.5+.5;vec3 c=mix(vec3(.33,.17,.075),vec3(.66,.39,.19),w);c=mix(c,vec3(.22,.105,.045),an*.35);c*=.78+.42*v;c*=.86+.26*hash(vec2(id,9.));float j=smoothstep(0.,.018,f)*smoothstep(1.,.985,f);c*=mix(.22,1.,j);c+=.1*smoothstep(.018,.05,f)*smoothstep(.09,.05,f);vec2 u=p/R;c*=1.18-.55*length(u-vec2(.32,.72));return vec4(c,1.);}";
  /* papel: gofrado de puntitos, arrugas y luz rasante desde arriba a la izquierda */
  var PAPEL = "float alto(vec2 p){vec2 g=p/11.;g.x+=mod(floor(g.y),2.)*.5;vec2 f=fract(g)-.5;float d=smoothstep(.34,.12,length(f))*.55;float r=abs(fbm(p/150.+s)-.5)*9.+abs(fbm(p/62.+s*2.)-.5)*3.;float bx=min(min(p.x,L.x-p.x),min(p.y,L.y-p.y));float o=smoothstep(3.,0.,abs(bx-20.))*1.1+smoothstep(3.,0.,abs(bx-28.))*1.1;return -d+r*.9-o+noise(p*.9)*.35;}\nvec4 pinta(vec2 p){p*=L.x/R.x;float h=alto(p);vec2 n=vec2(h-alto(p+vec2(1.3,0.)),h-alto(p+vec2(0.,1.3)));float l=dot(n,vec2(-.62,.78));vec3 c=vec3(.968,.953,.918);c+=l*.17;c-=.05*fbm(p/210.);c=mix(c,c*vec3(1.,.985,.95),.5);return vec4(c,1.);}";
  function panel(l, i, px) { return T.hacer("sv-papel" + i, l.pw * px, l.ph * px, function (k, w, h) { T.sombreador(k, "sv-papel", "uniform vec2 L;uniform float s;" + PAPEL, { L: [l.pw, l.ph], s: i * 3.7 + 1 }, 0, 0, w, h, 2400); }); }

  function taza(c, x, y, s, t, px) {
    var n = Math.round(620 * s * px), im = T.hacer("sv-taza", n, n, function (k) {
      k.scale(n / 620, n / 620); k.translate(300, 300);
      k.save(); k.filter = "blur(" + 16 * s * px + "px)"; T.F(k, T.C(30, 40, 226), "rgba(20,8,2,.62)"); k.restore();
      T.F(k, T.C(0, 0, 226), T.rad(k, -70, -80, 30, 300, ["#ffffff", "#ece7df", "#b9b0a4"])); T.S(k, T.C(0, 0, 208), "rgba(120,105,90,.25)", 3); T.S(k, T.C(0, 0, 222), "rgba(255,255,255,.9)", 4); T.F(k, T.C(0, 0, 152), T.rad(k, 40, 50, 20, 160, ["#fbf8f3", "#d6cdc1"]));
      k.save(); k.filter = "blur(" + 10 * s * px + "px)"; T.F(k, T.C(18, 24, 132), "rgba(50,30,15,.5)"); k.restore();
      k.save(); k.rotate(-0.5); T.S(k, T.R(112, -30, 92, 60, 28), "rgba(60,40,25,.35)", 30); T.S(k, T.R(110, -34, 92, 60, 28), "#f4efe8", 22); T.S(k, T.R(107, -38, 92, 60, 28), "rgba(255,255,255,.8)", 6); k.restore();
      T.F(k, T.C(0, 0, 134), T.rad(k, -50, -60, 40, 190, ["#ffffff", "#e9e3da", "#a79c8e"])); T.F(k, T.C(0, 0, 117), T.lin(k, -80, -80, 80, 90, ["#8d8172", "#efe9e0"])); T.F(k, T.C(3, 5, 110), T.rad(k, 12, 18, 20, 112, ["#6e3b17", "#4a230c", "#a9692f"]));
      for (var i = 0; i < 40; i++) { var a = T.azar(i) * 6.28, r = 78 + T.azar(i + 4) * 28; T.F(k, T.C(3 + Math.cos(a) * r, 5 + Math.sin(a) * r, 1.5 + T.azar(i + 8) * 4), "rgba(224,170,104,.6)"); }
      k.globalAlpha = 0.5; T.L(k, [-70, -48, -30, -86, 24, -82], "#ffe9c9", 9); k.globalAlpha = 1;
    });
    c.drawImage(im, x - 300 * s, y - 300 * s, 620 * s, 620 * s);
    c.save(); c.globalCompositeOperation = "screen"; for (var j = 0; j < 5; j++) { var u = (t * 0.23 + j / 5) % 1; T.F(c, T.C(x + Math.sin(t * 0.9 + j * 2) * 26 * s, y - u * 110 * s, (44 + u * 70) * s), T.rad(c, x + Math.sin(t * 0.9 + j * 2) * 26 * s, y - u * 110 * s, 0, (44 + u * 70) * s, ["rgba(255,244,230," + 0.13 * Math.sin(u * Math.PI) + ")", "rgba(255,244,230,0)"])); } c.restore();
  }
  function aro(c, x, y, r, q, px) { /* mancha que avanza por la fibra */
    if (q <= 0) return; var n = Math.round(r * 2.8 * px), im = T.hacer("sv-aro", n, n, function (k) { T.sombreador(k, "sv-aro", "vec4 pinta(vec2 p){vec2 u=(p/R-.5)*2.8;float a=atan(u.y,u.x);float d=length(u)+.05*(fbm(u*4.+3.)-.5)+.02*(fbm(u*22.)-.5);float e=smoothstep(.93,.99,d)*smoothstep(1.075,1.03,d);float i=smoothstep(.82,.97,d)*smoothstep(1.04,.99,d)*.35;float g=.45+.55*smoothstep(-.2,.6,sin(a*1.+.8)+.6*fbm(u*3.));vec2 b=u-vec2(-.86,.98);float db=length(b)+.1*(fbm(u*9.)-.5);float go=smoothstep(.17,.155,db)*(.3+.6*smoothstep(.1,.16,db));float k=max((e*.85+i)*g,go);return vec4(.40,.21,.07,k*.8);}", {}, 0, 0, n, n, 900); });
    c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = q; var s = 0.94 + 0.06 * q; c.drawImage(im, x - r * 1.4 * s, y - r * 1.4 * s, r * 2.8 * s, r * 2.8 * s); c.restore();
  }
  function fibron(c, x, y, alto, col, s) {
    c.save(); c.save(); c.translate(x + 12 + alto * 50, y + 14 + alto * 56); c.rotate(0.98); c.scale(s, s); c.globalAlpha = 1 - alto * 0.33; c.drawImage(T.hacer("sv-somb", 440, 80, function (k) { k.filter = "blur(5px)"; T.F(k, T.P([20, 37, 60, 26, 420, 21, 420, 59, 60, 54, 20, 43]), "rgba(20,10,5,.42)"); }), -20, -40); c.restore();
    c.translate(x + alto * 16, y - alto * 26); c.rotate(0.9); c.scale(s, s); T.F(c, T.P([0, -3, 12, -5, 14, 5, 2, 4]), "#0c0c0d"); T.F(c, T.P([10, -6, 46, -13, 46, 13, 10, 6]), T.lin(c, 0, -13, 0, 13, ["#8b8f94", "#e8eaec", "#6b6f74", "#33363a"]));
    T.F(c, T.R(44, -18, 356, 36, 10), T.lin(c, 0, -18, 0, 18, ["#4b4d52", "#2a2c30", "#131416", "#050506"])); T.F(c, T.R(190, -18, 22, 36, 0), col); T.F(c, T.R(376, -18, 24, 36, 9), T.lin(c, 0, -18, 0, 18, ["#6b6e74", "#1d1e21"])); c.fillStyle = "rgba(255,255,255,.38)"; c.fillRect(54, -12, 318, 3.4); c.fillStyle = "rgba(255,255,255,.1)"; c.fillRect(54, 9, 318, 2); c.restore();
  }

  MybMotor.registrar("servilleta", {
    fuentes: [FR, FG],
    dibujar: function (c, e) {
      var g = Z.memo("s" + Z.clave(e, [FR, FG]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t, P = l.pw, Q = l.ph, ro = e.ac("#c8452f");
      /* despliegues: cada mitad gira 180° sobre el doblez y cae */
      var ab = function (n) { return T.suave(e.kl(n, 0.62, 0.0)); }, A = [ab(1), ab(2), ab(3)];
      /* cámara: del cuarto doblado a la servilleta entera */
      var k1 = T.suave(e.kl(1, 0.9, -0.1)), k2 = T.suave(e.kl(2, 0.9, 0)), z, cx, cy;
      if (l.tira) { z = T.lerp(1.1, 1, k1); cx = 450; cy = T.lerp(T.lerp(330, 600, k1), 800, k2); } else { z = T.lerp(T.lerp(l.zoom, 1.03, k1), 1, k2); cx = T.lerp(l.x + P / 2, W / 2, k1); cy = T.lerp(T.lerp(l.y + Q / 2 + 6, l.y + Q / 2 + (e.cuadrado ? 90 : 60), k1), H / 2, k2); }
      z *= 1 + 0.004 * Math.sin(t * 0.9);
      c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.rotate(-0.008); c.translate(-cx, -cy);
      c.drawImage(T.hacer("sv-mesa", W * 1.5 * e.px, H * 1.5 * e.px, function (k, w, h) { T.sombreador(k, "sv-mesa", "uniform float k;uniform float tablas;" + MADERA, { k: e.vertical ? 5 : 3.4, tablas: e.vertical ? 9 : 5.5 }, 0, 0, w, h, 2400); }), -W * 0.25, -H * 0.25, W * 1.5, H * 1.5);
      taza(c, l.tira ? 640 : e.cuadrado ? 900 : W - 20, l.tira ? -78 : 8, l.tira ? 0.84 : 0.62, t, e.px * 1.2);
      c.translate(l.x, l.y);
      /* sombra y papel de cada parte ya desplegada */
      var px = e.px * (e.vertical ? 1.05 : 1.25), cv = Z.capa(null, e, "tinta", g.todo, t, { w: P * (l.tira ? 1 : 2), h: Q * (l.tira ? 4 : 2), esc: e.vertical ? 1.05 : 1.25, pinta: pinta }), sx = cv.width / (P * (l.tira ? 1 : 2)), sy = cv.height / (Q * (l.tira ? 4 : 2));
      var parte = function (i, luz) { var p = l.pan[i]; c.drawImage(panel(l, i, px), p.x, p.y, P, Q); c.drawImage(cv, p.x * sx, p.y * sy, P * sx, Q * sy, p.x, p.y, P, Q); if (luz) { c.fillStyle = luz; c.fillRect(p.x, p.y, P, Q); } };
      var sombra = function (x, y, w, h, al) { c.save(); c.shadowColor = "rgba(18,7,0,.6)"; c.shadowBlur = (12 + al * 34) * e.px; c.shadowOffsetX = (6 + al * 20) * e.px; c.shadowOffsetY = (9 + al * 30) * e.px; c.fillStyle = "#f2ede2"; c.fillRect(x, y, w, h); c.restore(); };
      var giro = function (q) { return q > 0.5 ? Math.sin((q - 0.5) * Math.PI) : 0; }, alza = function (q) { return q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0; }, velo = function (q) { return q < 1 ? "rgba(40,24,10," + 0.34 * (1 - giro(q)) + ")" : null; };
      var grupos = l.tira ? [[[0], 0, 0, P, Q, 1, 0], [[1], 0, Q, P, Q, A[0], 1], [[2], 0, 2 * Q, P, Q, A[1], 1], [[3], 0, 3 * Q, P, Q, A[2], 1]] : [[[0], 0, 0, P, Q, 1, 0], [[1], P, 0, P, Q, A[0], 2], [[2, 3], 0, Q, P * 2, Q, A[1], 1]];
      grupos.forEach(function (q) { var s = giro(q[5]); if (q[5] < 1 && !s) return; c.save(); if (q[6] === 1) { c.translate(0, q[2]); c.scale(1, q[6] && q[5] < 1 ? s : 1); c.translate(0, -q[2]); } else if (q[6] === 2) { c.translate(q[1], 0); c.scale(q[5] < 1 ? s : 1, 1); c.translate(-q[1], 0); } sombra(q[1], q[2], q[3], q[4], alza(q[5])); c.restore(); });
      grupos.forEach(function (q) { var s = giro(q[5]); if (q[5] < 1 && !s) return; c.save(); if (q[6] === 1) { c.translate(0, q[2]); c.scale(1, q[5] < 1 ? s : 1); c.translate(0, -q[2]); } else if (q[6] === 2) { c.translate(q[1], 0); c.scale(q[5] < 1 ? s : 1, 1); c.translate(-q[1], 0); } q[0].forEach(function (i) { parte(i, velo(q[5])); }); c.restore(); });
      /* marca de los dobleces */
      var dob = function (x0, y0, x1, y1, q) { if (q < 0.9) return; var v = x0 === x1; c.fillStyle = v ? T.lin(c, x0 - 13, 0, x0 + 13, 0, ["rgba(120,100,80,0)", "rgba(110,90,70,.2)", "rgba(255,255,255,.75)", "rgba(120,100,80,0)"]) : T.lin(c, 0, y0 - 13, 0, y0 + 13, ["rgba(120,100,80,0)", "rgba(110,90,70,.2)", "rgba(255,255,255,.75)", "rgba(120,100,80,0)"]); if (v) c.fillRect(x0 - 13, y0, 26, y1 - y0); else c.fillRect(x0, y0 - 13, x1 - x0, 26); };
      if (l.tira) [1, 2, 3].forEach(function (i) { dob(0, Q * i, P, Q * i, A[i - 1]); }); else { dob(P, 0, P, Q * (A[1] >= 1 ? 2 : 1), A[0]); dob(0, Q, P * 2, Q, A[1]); }
      /* mancha de café que se abre al costado */
      var p3 = l.pan[3], ma = e.kl(3, 1.6, 1.6); aro(c, p3.x + P * (l.tira ? 0.93 : e.cuadrado ? 1 : 0.98), p3.y + Q * (l.tira ? 0.86 : 0.97), 82, T.suave(ma), e.px);
      var m = Z.mano(g.its, t, [l.tira ? P + 170 : P * 2 + 170, l.tira ? Math.min(Q * 4, Q * (e.i + 1.6)) : Q * 1.6]); if (m.quieta !== true || e.i === 0) fibron(c, m.x, m.y, m.alto, ro, e.cuadrado ? 0.62 : 0.8);
      c.restore();
      c.fillStyle = T.rad(c, W * 0.42, H * 0.4, Math.min(W, H) * 0.45, Math.max(W, H) * 0.78, ["rgba(20,8,0,0)", "rgba(20,8,0,.42)"]); c.fillRect(0, 0, W, H);
    }
  });
})();
