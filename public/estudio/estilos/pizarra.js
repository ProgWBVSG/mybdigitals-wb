/* Pizarra blanca · ¿Cómo se arma un precio? */
(function () {
  var T = MybMotor.T, FN = "Permanent Marker", FK = "Kalam";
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
  var NEGRO = "#1d1d1f", ROJO = "#d3322a";
  /* marcador de pizarra: tinta algo transparente, con rayitas donde la felpa no apoyó */
  function tinta(c, col) { var a = Z.G(256, 1, 3), b = Z.G(256, 5, 8); return Z.tinta(c, col, "m", function (i) { var y = i >> 8, r = a[(y * 256 + ((i & 255) >> 4)) & 65535]; return 0.97 - 0.3 * Math.max(0, r - 0.5) - 0.34 * Math.max(0, b[i] - 0.52) - (a[i] > 0.86 ? 0.25 : 0); }, 1.1); }

  function pinta(k, it, q) {
    if (it.tipo === "b") { /* borrador: arrastra la tinta y deja velo */
      k.globalCompositeOperation = "destination-out"; k.globalAlpha = 0.965; Z.llenar(k, it, q, "#000"); k.globalCompositeOperation = "source-over"; k.globalAlpha = 0.032;
      for (var i = -3; i <= 3; i++) Z.llenar(k, it, q, i % 2 ? "#39424e" : "#5c6f95", 0.1, 0, i * it.a * 0.13);
      return;
    }
    var col = tinta(k, it.c);
    if (it.tipo === "l") { Z.letra(k, it, q, col); return; }
    if (it.suave) k.globalAlpha = it.suave;
    Z.llenar(k, it, q, col);
    if (!it.suave) { k.globalAlpha = 0.35; k.globalCompositeOperation = "source-atop"; Z.llenar(k, it, q, it.c, 0.45); }
  }

  function lugares(e) {
    if (e.vertical) return { tit: { x: 450, y: 205, w: 760, h: 170, max: 78 }, zoom: 1.15, foco: [450, 420], tag: [610, 395], bar: { x: 515, w: 130, b: 1120, h: 590 }, lab: [700, 35], ing: [255, 1000, 0.72], rel: [135, 745, 0.86], loc: [345, 745, 0.86], tor: [245, 505, 0.8], ley: { x: 450, y: 1275, w: 780, h: 190, max: 74 } };
    if (e.cuadrado) return { tit: { x: 285, y: 116, w: 470, h: 150, max: 66 }, zoom: 1.34, foco: [0, 0], tag: [605, 116], bar: { x: 530, w: 104, b: 672, h: 440 }, lab: [678, 32], ing: [270, 590, 0.66], rel: [160, 415, 0.72], loc: [365, 415, 0.72], tor: [215, 264, 0.46], ley: { x: 450, y: 768, w: 810, h: 130, max: 60 } };
    return { tit: { x: 410, y: 145, w: 680, h: 200, max: 84 }, zoom: 1.13, foco: [0, 0], tag: [925, 122], bar: { x: 840, w: 170, b: 690, h: 425 }, lab: [1088, 46], ing: [430, 600, 0.98], rel: [285, 388, 0.95], loc: [575, 388, 0.95], tor: [1235, 132, 0.76], esp: 1, ley: { x: 800, y: 790, w: 1380, h: 110, max: 78 } };
  }

  function armar(e, c) {
    var l = lugares(e), g = Z.guion(), AZ = e.ac("#1f5fd6"), V = e.vertical || e.cuadrado ? 0.86 : 1;
    var tr = function (p, o) { o = Object.assign({ c: NEGRO, a: 7 * V }, o); return Z.trazo(p, o); };
    var en = function (x, y, s) { return function (p, o, cur) { p = p.map(function (v, i) { return i % 2 ? y + v * s : x + v * s; }); return tr(cur ? Z.curva(p, cur === 2) : p, o); }; };
    /* título y etiqueta con la incógnita */
    var ti = Z.frase(c, e.titulo, Object.assign({ fuente: FN, color: NEGRO, peso: 400, alinear: e.vertical ? "center" : "left", inter: 1.12 }, l.tit)), b = ti.caja;
    g.a(0.05).lote(ti.its, 0.85); g.mas(tr(Z.curva([b.x, b.y + b.h + 6, b.x + b.w * 0.4, b.y + b.h + 2, b.x + b.w, b.y + b.h - 2]), { c: AZ, a: 11 * V }), 0.16, 0.06);
    var esp = l.esp ? -1 : 1, m = function (p, o) { return tr(p.map(function (v, i) { return i % 2 ? l.tag[1] + v * V : l.tag[0] + v * V * esp; }), o); }, O = en(l.tor[0], l.tor[1], l.tor[2]);
    g.lote([O([-120, 92, -128, 20, -122, -34, 0, -58, 124, -34, 128, 22, 118, 92, 0, 104, -120, 92], {}, 1), O([-124, -30, 0, -8, 124, -30], {}, 1), O([-122, 2, -104, 26, -84, 4, -62, 38, -40, 8, -16, 30, 6, 8, 30, 36, 52, 6, 76, 28, 98, 4, 123, 2], { c: ROJO }, 1), O([-122, 52, -60, 66, 0, 69, 60, 66, 122, 52], { c: AZ, a: 6 * V }, 1), O([0, -52, 0, -92], { a: 9 * V }), O([0, -96, -10, -110, 0, -130, 10, -110, 0, -96], { c: ROJO }, 1), O([-170, 104, -110, 122, 0, 128, 110, 122, 170, 104], {}, 1)], 0.62);
    g.mas(m([-104, 0, -60, -50, 104, -54, 106, 50, -58, 52, -104, 0], { c: ROJO }), 0.16); g.mas(m(T.pCirculo(-68, 0, 10, 10, 14), { c: ROJO, a: 5 * V }), 0.05);
    g.mas(tr(Z.curva(l.esp ? [l.tag[0] + 70, l.tag[1], l.tag[0] + 130, l.tag[1] - 40, l.tor[0] - 124 * l.tor[2], l.tor[1] - 6] : [l.tag[0] - 70 * V, l.tag[1], e.cuadrado ? 530 : l.tor[0] + 200 * l.tor[2], e.cuadrado ? 218 : l.tor[1] - 90 * l.tor[2], l.tor[0] + 128 * l.tor[2], l.tor[1] - 4]), { c: ROJO, a: 5 * V }), 0.08);
    var qz = { tipo: "l", ch: "?", x: l.tag[0] + (esp > 0 ? 2 : -44) * V, y: l.tag[1] + 2, w: 46 * V, tam: 84 * V, f: FN, peso: 400, c: ROJO, giro: 0.08 }; g.mas(qz, 0.1);

    var B = l.bar, U = B.h / 10, niv = [[0, 4], [4, 7], [7, 8], [8, 10]], nom = ["materiales", "tu tiempo", "gastos fijos", "ganancia"], pla = ["$400", "$300", "$100", "$200"], cols = [AZ, NEGRO, AZ, ROJO];
    var trozo = function (i, d) { /* porción de la barra: contorno, rayado y rótulo */
      var y0 = B.b - niv[i][0] * U, y1 = B.b - niv[i][1] * U, col = cols[i], h = [], n = Math.round((y0 - y1) / (i === 1 ? 26 : 17)), x = B.x, w = B.w;
      for (var j = 0; j < n; j++) { var yy = y0 - 8 - (j + 0.5) * (y0 - y1 - 16) / n; h.push(j % 2 ? x + w - 12 : x + 12, yy + (i === 1 ? 9 : 5), j % 2 ? x + 12 : x + w - 12, yy - (i === 1 ? 9 : 5)); }
      g.lote([tr([x, y0, x, y1, x + w, y1, x + w, y0].concat(i ? [] : [x, y0]), { c: i === 3 ? ROJO : NEGRO, a: 8 * V })], d * 0.26);
      g.lote([tr(h, { c: col, a: (i === 1 ? 7.5 : 9) * V, mov: 2.5, suave: 0.85 })], d * 0.36);
      var ty = (y0 + y1) / 2, t1 = Z.frase(c, pla[i] + (e.vertical || e.cuadrado ? "" : "  " + nom[i]), { x: l.lab[0] + 300, y: ty - (e.vertical || e.cuadrado ? (i === 2 ? 14 : 20) * V : 0), w: 600, h: 80, max: l.lab[1], fuente: FK, color: col, alinear: "left" }), its = t1.its;
      if (e.vertical || e.cuadrado) its = its.concat(Z.frase(c, nom[i], { x: l.lab[0] + 300, y: ty + (i === 2 ? 16 : 20) * V, w: 600, h: 60, max: l.lab[1] * 0.88, fuente: FK, color: col, alinear: "left" }).its);
      g.lote(its, d * 0.3);
    };
    var flecha = function (x0, y0, x1, y1, col) { var a = Math.atan2(y1 - y0, x1 - x0); g.mas(tr(Z.curva([x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 - 8, x1, y1]), { c: col, a: 6 * V }), 0.12, 0); g.mas(tr([x1 + Math.cos(a + 2.6) * 24, y1 + Math.sin(a + 2.6) * 24, x1, y1, x1 + Math.cos(a - 2.6) * 24, y1 + Math.sin(a - 2.6) * 24], { c: col, a: 6 * V }), 0.07); };
    var ley = function (n) {
      var t = e.pasos[n].ini, L0 = Object.assign({ fuente: FN, peso: 400, color: NEGRO, inter: 1.12 }, l.ley);
      if (n > 1) { var q = Z.frase(c, e.pasos[n - 1].texto, L0).caja, z = [], f = q.lineas.length, an = q.h / f; for (var j = 0; j < f; j++) { var y = q.y + an * (j + 0.5), A = [q.x - 30, y], D = [q.x + q.w + 30, y]; if (j % 2) z.push(D[0], D[1], A[0], A[1]); else z.push(A[0], A[1], D[0], D[1]); }
        var bo = Z.trazo(Z.curva(z, false, 20), { tipo: "b", a: an * 1.2, mov: 5, pres: [1, 1, 1], paso: 16 }); bo.tipo = "b"; bo.mano = false; g.a(t).mas(bo, 0.3, 0.04); }
      else g.a(t + 0.1);
      g.lote(Z.frase(c, e.pasos[n].texto, L0).its, 0.55);
    };
    /* 1 · lo que cuesta hacerlo: una torta */
    ley(1); var I = en(l.ing[0], l.ing[1], l.ing[2]);
    g.lote([
      I([-250, 78, -268, 10, -258, -52, -240, -66, -120, -66, -104, -50, -96, 12, -112, 78, -180, 84, -250, 78], {}, 1), I([-242, -66, -232, -92, -210, -84, -190, -96, -166, -84, -142, -94, -120, -66], {}),
      I([-182, 52, -180, 0, -184, -36], { c: AZ, a: 5 * V }, 1), I([-182, 30, -206, 16, -210, -2, -186, 12], { c: AZ, a: 5 * V }, 1), I([-182, 30, -158, 16, -154, -2, -180, 12], { c: AZ, a: 5 * V }, 1), I([-184, -4, -204, -18, -204, -34, -185, -20, -166, -34, -166, -18, -184, -4], { c: AZ, a: 5 * V }, 1),
      I([-32, 34, -44, 4, -24, -40, -2, -40, 16, 2, 6, 36, -14, 44], {}, 2), I([42, 38, 32, 6, 50, -34, 72, -34, 88, 6, 78, 38, 60, 45], {}, 2), I([-58, 24, -66, 82, 104, 82, 98, 24, 84, 40, 60, 48, 36, 40, 22, 30, 8, 40, -14, 47, -36, 38, -58, 24], {}),
      I([152, 82, 152, -34, 178, -82, 236, -82, 262, -34, 262, 82, 152, 82], {}), I([152, -34, 262, -34], {}), I([178, -82, 178, -102, 236, -102, 236, -82], {}), I([152, 14, 180, 2, 206, 18, 234, 4, 262, 14], { c: AZ, a: 9 * V }, 1), I([170, 48, 240, 44], { c: AZ, a: 6 * V })
    ], 0.75);
    var am = B.b - 2 * U; flecha(l.ing[0] + 285 * l.ing[2], l.ing[1] - 6, B.x - 18, am, AZ); trozo(0, 0.55);
    /* 2 · tiempo y gastos fijos */
    ley(2); var H = en(l.rel[0], l.rel[1], l.rel[2]), S = en(l.loc[0], l.loc[1], l.loc[2]);
    g.lote([H(T.pCirculo(0, 0, 80, 80, 40, -1.6), { a: 8 * V }), H([0, -66, 0, -54], {}), H([66, 0, 54, 0], {}), H([0, 66, 0, 54], {}), H([-66, 0, -54, 0], {}), H([0, -44, 0, 0, 34, 20], { c: AZ, a: 9 * V }), H([-34, -78, -52, -100, -66, -66], { a: 5 * V }, 1), H([34, -78, 52, -100, 66, -66], { a: 5 * V }, 1)], 0.32);
    var px = (l.rel[0] + l.loc[0]) / 2 - 6, py = l.rel[1]; g.lote([tr([px - 24, py, px + 24, py], { c: ROJO, a: 9 * V }), tr([px, py - 24, px, py + 24], { c: ROJO, a: 9 * V })], 0.12);
    g.lote([S([-92, -40, -78, -88, 78, -88, 92, -40, -92, -40], {}), S([-92, -40, -78, -20, -61, -40, -46, -20, -30, -40, -15, -20, 0, -40, 15, -20, 30, -40, 46, -20, 61, -40, 78, -20, 92, -40], { c: AZ }, 1), S([-46, -88, -56, -42], { c: AZ, a: 5 * V }), S([-14, -88, -18, -42], { c: AZ, a: 5 * V }), S([20, -88, 24, -42], { c: AZ, a: 5 * V }), S([52, -88, 60, -42], { c: AZ, a: 5 * V }), S([-80, -18, -80, 82, 80, 82, 80, -18], {}), S([16, 82, 16, 2, 60, 2, 60, 82], {}), S([-62, 6, -6, 6, -6, 48, -62, 48, -62, 6], {}), S([26, 44, 28, 44], { a: 9 * V })], 0.45);
    trozo(1, 0.5); trozo(2, 0.36);
    /* 3 · ganancia, óvalo rojo y precio final */
    ley(3); trozo(3, 0.5); var oy = B.b - 9 * U, ox = B.x + B.w / 2, o2 = []; for (var i = 0; i <= 60; i++) { var a = -2.2 + i / 60 * 13; o2.push(ox + Math.cos(a) * (B.w * 0.68 + i * 0.12), oy + Math.sin(a) * (U * 1.42 + i * 0.1)); }
    g.mas(tr(o2, { c: ROJO, a: 9 * V }), 0.4, 0.1);
    var bq = Z.trazo([l.tag[0] + (esp * 24 - 44) * V, l.tag[1] - 14, l.tag[0] + (esp * 24 + 46) * V, l.tag[1] - 8, l.tag[0] + (esp * 24 - 40) * V, l.tag[1] + 20, l.tag[0] + (esp * 24 + 46) * V, l.tag[1] + 22], { a: 44 * V, pres: [1, 1, 1], mov: 1 }); bq.tipo = "b"; bq.mano = false; g.mas(bq, 0.26, 0.05);
    g.lote(Z.frase(c, "$1.000", { x: l.tag[0] + esp * 22 * V, y: l.tag[1], w: 150 * V, h: 90, max: 54 * V, fuente: FN, peso: 400, color: ROJO }).its, 0.32);
    return g.listo();
  }

  function tablero(e, k) {
    var W = e.W, H = e.H; k.fillStyle = T.lin(k, 0, 0, W, H, ["#f7f9f8", "#eef1f0", "#e2e7e7"]); k.fillRect(0, 0, W, H);
    /* reflejo de una ventana y manchas de limpieza */
    k.save(); k.filter = "blur(" + 16 * e.px + "px)"; [[0.56, 0.13], [0.72, 0.09]].forEach(function (v) { var x = W * v[0], w = W * v[1]; T.F(k, T.P([x, -20, x + w, -20, x + w - H * 0.42, H + 20, x - H * 0.42, H + 20]), "rgba(255,255,255,.75)"); }); k.restore();
    for (var i = 0; i < 26; i++) { var x0 = T.azar(i) * W, y0 = T.azar(i + 40) * H, it = Z.trazo([x0, y0, x0 + 90 + T.azar(i + 7) * 190, y0 - 20 + T.azar(i + 9) * 34, x0 + 30, y0 + 26, x0 + 210, y0 + 30], { a: 30, mov: 4, s: i + 3 }); k.globalAlpha = 0.022; Z.llenar(k, it, 1, i % 3 ? "#33425c" : "#8c3b3b"); }
    k.globalAlpha = 0.06; T.tipo(k, 62, FK, 700); k.fillStyle = "#24344f"; k.save(); k.translate(W * 0.7, H * 0.52); k.rotate(-0.04); k.fillText("reunión 10 hs", 0, 0); k.restore(); k.globalAlpha = 1;
    k.fillStyle = T.rad(k, W * 0.5, H * 0.4, Math.min(W, H) * 0.4, Math.max(W, H) * 0.75, ["rgba(40,55,65,0)", "rgba(40,55,65,.17)"]); k.fillRect(0, 0, W, H);
    /* marco de aluminio y repisa */
    var m = 20, r = 46, al = ["#fbfcfc", "#aeb6ba", "#dfe4e6", "#8d969b"];
    k.shadowColor = "rgba(20,30,40,.4)"; k.shadowBlur = 16 * e.px; k.shadowOffsetX = 3; k.shadowOffsetY = 5; T.F(k, function (q) { q.rect(-40, -40, W + 80, H + 80); q.rect(W - m, m, -(W - 2 * m), H - m - r); q.closePath(); }, "#c9d0d3"); k.shadowColor = "transparent";
    k.fillStyle = T.lin(k, 0, 0, 0, m, al); k.fillRect(0, 0, W, m); k.fillStyle = T.lin(k, 0, 0, m, 0, al); k.fillRect(0, 0, m, H); k.fillStyle = T.lin(k, W, 0, W - m, 0, al); k.fillRect(W - m, 0, m, H);
    k.fillStyle = T.lin(k, 0, H - r, 0, H, ["#fdfefe", "#d4dadc", "#a5aeb3", "#c8cfd2", "#7d868b"]); k.fillRect(0, H - r, W, r); k.fillStyle = "rgba(255,255,255,.9)"; k.fillRect(0, H - r, W, 3); k.fillStyle = "rgba(30,40,50,.35)"; k.fillRect(0, H - r + 13, W, 3);
    [["#d3322a", 0.13], [e.ac("#1f5fd6"), 0.13 + 170 / W]].forEach(function (q) { k.save(); k.translate(W * q[1], H - r + 4); acostado(k, q[0]); k.restore(); });
  }
  function acostado(k, col) { k.shadowColor = "rgba(20,30,40,.45)"; k.shadowBlur = 7; k.shadowOffsetY = 5; T.F(k, T.R(0, -9, 148, 20, 8), "#fff"); k.shadowColor = "transparent"; k.fillStyle = T.lin(k, 0, -9, 0, 11, ["#fff", "#e6eaec", "#aab2b6"]); T.F(k, T.R(0, -9, 148, 20, 8), k.fillStyle); T.F(k, T.R(98, -9, 52, 20, 7), T.lin(k, 0, -9, 0, 11, [T.mezcla(T.aHex(col), "#ffffff", 0.4), col, T.mezcla(T.aHex(col), "#000000", 0.35)])); T.F(k, T.R(30, -4, 40, 9, 2), col); }

  /* mano que escribe: la punta está en 0,0 */
  function mano(c, x, y, alto, col, s, px) {
    var k = Math.max(0.3, s * px), n = Math.round(1500 * k), g = function (cl, f) { return T.hacer("pz-" + cl, n, n, function (q) { q.lineCap = "round"; q.scale(k, k); q.translate(80, 80); f(q); }); };
    c.drawImage(g("sombra", function (q) { dibujarMano(q, col, true); }), x + (alto * 60 + 26 - 80) * s, y + (alto * 30 + 24 - 80) * s, 1500 * s, 1500 * s);
    c.drawImage(g("mano" + col, function (q) { dibujarMano(q, col, false); }), x + alto * 26 - 80 * s, y - alto * 34 - 80 * s, 1500 * s, 1500 * s);
  }
  function dibujarMano(c, col, sombra) {
    var ang = 1.12, sk = ["#f1c3a0", "#dc9f78", "#b87350"], bor = "rgba(112,58,34,.55)";
    c.save(); if (sombra) { c.rotate(ang); c.filter = "blur(9px)"; c.globalAlpha = 0.24; T.F(c, T.R(14, -13, 300, 26, 12), "#1b2733"); T.F(c, T.E(285, 30, 130, 88), "#1b2733"); T.F(c, T.P([330, -60, 1700, -330, 1700, 330, 330, 120]), "#1b2733"); c.restore(); return; }
    c.rotate(ang);
    /* manga y muñeca */
    var fo = function (f, col2) { T.F(c, f, col2); };
    fo(function (k) { k.moveTo(330, -52); k.bezierCurveTo(420, -74, 470, -78, 540, -82); k.lineTo(540, 122); k.bezierCurveTo(450, 124, 400, 122, 340, 108); }, T.lin(c, 0, -80, 0, 124, [sk[0], sk[1], sk[2]]));
    fo(function (k) { k.moveTo(486, -96); k.bezierCurveTo(476, -20, 478, 70, 492, 140); k.lineTo(1700, 330); k.lineTo(1700, -330); k.closePath(); }, T.lin(c, 0, -120, 0, 160, ["#47638c", "#2f4668", "#1c2c45"]));
    fo(function (k) { k.moveTo(486, -98); k.bezierCurveTo(474, -20, 476, 70, 492, 142); k.lineTo(530, 146); k.bezierCurveTo(516, 70, 514, -20, 526, -104); }, T.lin(c, 0, -100, 0, 140, ["#5a789f", "#38527a", "#22344f"]));
    T.S(c, function (k) { k.moveTo(536, -104); k.bezierCurveTo(524, -20, 526, 70, 540, 146); }, "rgba(10,20,40,.4)", 2.5);
    [[590, -110, 640, 20, 600, 150], [700, -130, 742, 10, 690, 160]].forEach(function (q) { T.L(c, q, "rgba(10,20,40,.22)", 9); });
    /* meñique, anular y mayor doblados, debajo del marcador */
    var dedo = function (cx, cy, rx, ry, rot) { T.F(c, T.E(cx, cy, rx, ry, rot), T.rad(c, cx - rx * 0.2, cy - ry * 0.55, 4, rx * 1.15, [sk[0], sk[1], sk[2]])); T.S(c, T.E(cx, cy, rx, ry, rot), bor, 1.6); };
    /* dorso */
    fo(function (k) { k.moveTo(350, -56); k.bezierCurveTo(300, -78, 235, -62, 206, -30); k.bezierCurveTo(186, 10, 214, 74, 256, 104); k.bezierCurveTo(300, 128, 350, 120, 380, 106); k.closePath(); }, T.lin(c, 230, -70, 290, 126, [sk[0], sk[1], sk[2]]));
    dedo(262, 98, 58, 27, 0.35); dedo(226, 80, 62, 28, 0.42); dedo(188, 52, 68, 29, 0.36);
    /* marcador */
    T.F(c, T.P([0, 0, 9, -8, 34, -9, 34, 9, 9, 8]), T.mezcla(T.aHex(col), "#000000", 0.25)); T.F(c, T.R(30, -14, 40, 28, 5), T.lin(c, 0, -14, 0, 14, ["#5a5f66", "#2a2d31", "#101214"]));
    T.F(c, T.R(64, -19, 262, 38, 9), T.lin(c, 0, -19, 0, 19, ["#ffffff", "#f3f5f6", "#c9cfd3", "#98a1a7"])); T.F(c, T.R(116, -19, 80, 38, 0), T.lin(c, 0, -19, 0, 19, [T.mezcla(T.aHex(col), "#ffffff", 0.35), col, T.mezcla(T.aHex(col), "#000000", 0.35)])); T.F(c, T.R(290, -19, 38, 38, 9), T.lin(c, 0, -19, 0, 19, [T.mezcla(T.aHex(col), "#ffffff", 0.35), col, T.mezcla(T.aHex(col), "#000000", 0.4)]));
    c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(70, -14, 214, 4);
    /* índice por arriba */
    var ind = function (k) { k.moveTo(330, -62); k.bezierCurveTo(290, -92, 238, -78, 196, -52); k.bezierCurveTo(168, -36, 136, -26, 112, -20); k.bezierCurveTo(92, -14, 94, 12, 116, 13); k.bezierCurveTo(150, 14, 184, 2, 214, -10); k.bezierCurveTo(250, -22, 280, -14, 320, 4); k.closePath(); };
    c.save(); c.shadowColor = "rgba(60,25,10,.35)"; c.shadowBlur = 9; c.shadowOffsetY = 5; T.F(c, ind, sk[1]); c.restore(); T.F(c, ind, T.lin(c, 190, -80, 214, 10, ["#f6cfae", sk[0], sk[1], "#bd7a56"])); T.S(c, function (k) { k.moveTo(330, -62); k.bezierCurveTo(290, -92, 238, -78, 196, -52); k.bezierCurveTo(168, -36, 136, -26, 112, -20); k.bezierCurveTo(92, -14, 94, 12, 116, 13); k.bezierCurveTo(150, 14, 184, 2, 214, -10); }, bor, 1.8);
    T.F(c, T.E(112, -8, 15, 9, -0.35), "#f9dcc6"); T.S(c, T.E(112, -8, 15, 9, -0.35), "rgba(140,80,55,.5)", 1.2); T.F(c, T.E(108, -10, 6, 3, -0.35), "rgba(255,255,255,.75)");
    [[190, -46, 196, -36, 194, -26], [198, -50, 205, -38, 203, -26], [256, -76, 262, -60, 256, -46]].forEach(function (q) { T.L(c, q, "rgba(120,62,38,.4)", 1.6); });
    /* pulgar cruzado */
    var pul = function (k) { k.moveTo(330, 100); k.bezierCurveTo(282, 98, 236, 76, 206, 46); k.bezierCurveTo(186, 28, 160, 22, 138, 16); k.bezierCurveTo(116, 8, 120, -14, 146, -15); k.bezierCurveTo(186, -16, 226, 0, 256, 20); k.bezierCurveTo(286, 40, 320, 44, 350, 40); k.closePath(); };
    c.save(); c.shadowColor = "rgba(60,25,10,.4)"; c.shadowBlur = 10; c.shadowOffsetY = 6; T.F(c, pul, sk[1]); c.restore(); T.F(c, pul, T.lin(c, 226, -14, 204, 72, ["#f7d2b3", sk[0], sk[1], "#b06c49"])); T.S(c, function (k) { k.moveTo(330, 100); k.bezierCurveTo(282, 98, 236, 76, 206, 46); k.bezierCurveTo(186, 28, 160, 22, 138, 16); k.bezierCurveTo(116, 8, 120, -14, 146, -15); k.bezierCurveTo(186, -16, 226, 0, 256, 20); }, bor, 1.8);
    T.F(c, T.E(148, -1, 20, 11, 0.24), "#fadfcb"); T.S(c, T.E(148, -1, 20, 11, 0.24), "rgba(140,80,55,.5)", 1.3); T.F(c, T.E(143, -5, 9, 3.4, 0.24), "rgba(255,255,255,.75)");
    [[222, 4, 214, 22, 212, 40], [232, 8, 225, 26, 222, 44]].forEach(function (q) { T.L(c, q, "rgba(120,62,38,.35)", 1.6); });
    c.restore();
  }
  function borrador(c, x, y, s) {
    c.save(); c.translate(x, y); c.rotate(-0.08); c.scale(s, s); c.save(); c.filter = "blur(9px)"; T.F(c, T.R(-74, -34, 170, 96, 12), "rgba(20,30,40,.35)"); c.restore();
    T.F(c, T.R(-82, -40, 164, 90, 12), T.lin(c, 0, -40, 0, 50, ["#c9ced1", "#8f979c"])); T.F(c, T.R(-82, -48, 164, 80, 14), T.lin(c, 0, -48, 0, 32, ["#4c6186", "#2b3c5c", "#1c2942"])); T.S(c, T.R(-74, -41, 148, 66, 9), "rgba(255,255,255,.18)", 2.5); T.F(c, T.R(-58, -20, 116, 26, 13), "rgba(8,14,28,.45)"); c.restore();
  }

  MybMotor.registrar("pizarra", {
    fuentes: [FN, FK],
    dibujar: function (c, e) {
      var its = Z.memo("p" + Z.clave(e, [FN, FK]), function () { return armar(e, c); }), l = lugares(e), t = e.t, W = e.W, H = e.H;
      var z = T.lerp(l.zoom, 1, T.suave((t - e.pasos[1].ini + 0.35) / 0.95)) * (1 + 0.006 * Math.sin(t * 0.7)), fx = e.vertical ? 450 : 0, fy = 0;
      c.save(); c.translate(fx, fy); c.scale(z, z); c.translate(-fx, -fy);
      e.capa("fondo" + (document.fonts.check('700 40px "Kalam"') ? 1 : 0), function (k) { tablero(e, k); });
      Z.capa(c, e, "tinta", its, t, { w: W, h: H, esc: e.vertical ? 1.1 : 1.35, pinta: pinta });
      its.forEach(function (i) { if (i.tipo === "b" && t > i.t0 - 0.12 && t < i.t1 + 0.12) { var q = T.clamp((t - i.t0) / (i.t1 - i.t0)), p = Z.punta(i, q), s = Math.min(1.25, i.a / 74), f = t < i.t0 ? (i.t0 - t) / 0.12 : t > i.t1 ? (t - i.t1) / 0.12 : 0; c.globalAlpha = 1 - f; borrador(c, p[0], p[1] + f * 60, s); c.globalAlpha = 1; } });
      var m = Z.mano(its, t, [W * 0.97, H + 130]), ms = e.vertical ? 0.58 : e.cuadrado ? 0.5 : 0.62; if (m.y < H + 110) mano(c, m.x, m.y, m.alto, m.it ? m.it.c || NEGRO : NEGRO, ms, e.px);
      c.restore();
    }
  });
})();
