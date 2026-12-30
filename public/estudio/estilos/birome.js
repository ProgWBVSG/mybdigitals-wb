/* Cuaderno y birome · ¿Cómo se hace un avión de papel? */
(function () {
  var T = MybMotor.T, FN = "Reenie Beanie", FB = "Rubik Bubbles";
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
  var ROJO = "#c0392b";
  /* birome: línea fina, con saltos de la bolilla y algún grumo */
  function tinta(c, col) { var a = Z.G(256, 1, 6), b = Z.G(256, 4, 2); return Z.tinta(c, col, "b", function (i) { return 0.96 - 0.5 * T.clamp((b[i] - 0.6) / 0.16) * T.clamp((a[i] - 0.4) * 3); }, 1); }
  function pinta(k, it, q) {
    var col = tinta(k, it.c);
    if (it.tipo === "l") { if (it.burbuja) { burbuja(k, it, q, col); return; } Z.letra(k, it, q, col); Z.letra(k, it, q, col, it.tam * 0.012, 0.5); return; }
    if (it.suave) k.globalAlpha = it.suave;
    Z.llenar(k, it, q, col);
    if (!it.suave) { var p = it.p, n = p.length / 3, s = Math.round(p[0] * 7 + p[1]); if (T.azar(s) > 0.35) T.F(k, T.C(p[0], p[1], it.a * 0.62), col); if (q >= 1 && T.azar(s + 1) > 0.55) T.F(k, T.E(p[n * 3 - 3], p[n * 3 - 2], it.a * 0.8, it.a * 0.55, 0.5), col); }
  }
  /* letra globo: contorno repasado y rayado adentro */
  function burbuja(k, it, q, col) {
    k.save(); k.translate(it.x + it.w / 2, it.y); k.rotate(it.giro || 0); T.tipo(k, it.tam, it.f, 400); k.textAlign = "left"; k.textBaseline = "middle"; k.letterSpacing = "0.01px";
    var x = -it.w / 2, h = it.tam, a = x + it.w * q * 1.2; if (q < 1) { k.beginPath(); k.rect(x - 9, -h, a - x + 9, 2 * h); k.clip(); }
    var S = T.tela("globo", Math.ceil(h * 2.6), Math.ceil(h * 2.6)), g = S.getContext("2d"), f = 1; g.translate(h * 0.8 * f, h * 1.3); T.tipo(g, h, it.f, 400); g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(it.ch, 0, 0);
    g.globalCompositeOperation = "source-in"; g.fillStyle = "rgba(0,0,0,0)"; var r = T.tela("globo2", S.width, S.height), rg = r.getContext("2d"); rg.strokeStyle = it.c; rg.lineWidth = 2.1; for (var i = -40; i < 70; i++) { rg.beginPath(); var u = i * 7.2 + T.azar(i + it.x) * 2.4; rg.moveTo(u, S.height); rg.lineTo(u + S.height * 0.62, 0); rg.stroke(); }
    rg.globalCompositeOperation = "destination-in"; g.globalCompositeOperation = "source-over"; rg.drawImage(S, 0, 0); k.globalAlpha = 0.62; k.drawImage(r, x - h * 0.8, -h * 1.3); k.globalAlpha = 1;
    k.strokeStyle = col; k.lineJoin = "round"; k.lineWidth = 3.4; k.strokeText(it.ch, x, 0); k.lineWidth = 1.7; k.strokeText(it.ch, x + 1.8, -1.4); k.restore();
  }
  var PASO = 52; /* renglones */
  function lugares(e) {
    if (e.vertical) return { tit: { x: 490, y: 240, w: 720, h: 230, max: 112 }, d: [[300, 545, 0.92], [300, 860, 0.92], [310, 1185, 0.92]], ley: [[660, 545, 340], [660, 860, 340], [670, 1205, 320]], tam: 88, lh: 240, izq: 1, vuelo: [468, 1113, 560, 1032, 740, 1022, 846, 1120, 836, 1330, 480, 1400, 150, 1390, 62, 1200, 66, 700, 62, 330, 200, 118] };
    if (e.cuadrado) return { tit: { x: 480, y: 135, w: 760, h: 190, max: 96 }, d: [[215, 415, 0.76], [475, 415, 0.76], [735, 415, 0.72]], ley: [[215, 655, 236], [475, 655, 236], [735, 655, 210]], tam: 62, lh: 200, vuelo: [859, 359, 868, 430, 864, 620, 800, 800, 500, 830, 200, 838, 50, 760, 46, 480, 50, 250, 110, 70] };
    return { tit: { x: 830, y: 112, w: 1380, h: 124, max: 122 }, d: [[330, 425, 1.18], [790, 425, 1.18], [1260, 425, 1.12]], ley: [[330, 730, 440], [790, 730, 440], [1260, 730, 440]], tam: 90, lh: 200, vuelo: [1453, 338, 1535, 330, 1560, 560, 1500, 836, 1000, 872, 420, 874, 62, 800, 56, 480, 74, 260, 230, 66] };
  }
  function armar(e, c) {
    var l = lugares(e), g = Z.guion(), AZ = e.ac("#1f3fa8"), tr = function (p, o, cur) { return Z.trazo(cur ? Z.curva(p, cur === 2) : p, Object.assign({ c: AZ, a: 4.6, mov: 1.1, paso: 6 }, o)); };
    var ti = Z.frase(c, e.titulo, Object.assign({ fuente: FB, peso: 400, color: AZ, inter: 1.05, baila: 0.9 }, l.tit)); ti.its.forEach(function (i) { i.burbuja = 1; }); g.a(0.08).lote(ti.its, 1.15);
    var b = ti.caja; g.mas(tr([b.x, b.y + b.h + 4, b.x + b.w * 0.5, b.y + b.h - 1, b.x + b.w, b.y + b.h + 5, b.x + b.w * 0.55, b.y + b.h + 8, b.x + b.w * 0.2, b.y + b.h + 13], { c: ROJO, a: 5 }, 1), 0.25);
    var D = function (i) { var q = l.d[i]; return function (p, o, cur) { return tr(p.map(function (v, j) { return j % 2 ? q[1] + v * q[2] : q[0] + v * q[2]; }), o, cur); }; };
    /* sombreado cruzado dentro de un polígono */
    var trama = function (d, pol, ang, sep, o) {
      var ca = Math.cos(ang), sa = Math.sin(ang), R = [], a = 1e9, z = -1e9, i; for (i = 0; i < pol.length; i += 2) { var v = -pol[i] * sa + pol[i + 1] * ca; a = Math.min(a, v); z = Math.max(z, v); }
      for (var v2 = a + sep * 0.6, n = 0; v2 < z; v2 += sep * (0.8 + T.azar(n + ang) * 0.4), n++) { var X = []; for (i = 0; i < pol.length; i += 2) { var j = (i + 2) % pol.length, v0 = -pol[i] * sa + pol[i + 1] * ca, v1 = -pol[j] * sa + pol[j + 1] * ca; if ((v0 - v2) * (v1 - v2) < 0) { var f = (v2 - v0) / (v1 - v0); X.push(T.lerp(pol[i], pol[j], f) * ca + T.lerp(pol[i + 1], pol[j + 1], f) * sa); } } X.sort(function (p, q) { return p - q; }); for (i = 0; i + 1 < X.length; i += 2) { var u0 = X[i] + 2, u1 = X[i + 1] - 2 - T.azar(n) * 5; if (u1 - u0 > 5) R.push(d([u0 * ca - v2 * sa, u0 * sa + v2 * ca, u1 * ca - v2 * sa, u1 * sa + v2 * ca], Object.assign({ a: 2.7, pres: [1, 0.9, 0.35], suave: 0.8, paso: 12, mov: 0.8 }, o))); } }
      return R;
    };
    var puntos = function (d, x0, y0, x1, y1, n, o) { var r = []; for (var i = 0; i < n; i++) r.push(d([T.lerp(x0, x1, i / n), T.lerp(y0, y1, i / n), T.lerp(x0, x1, (i + 0.58) / n), T.lerp(y0, y1, (i + 0.58) / n)], o)); return r; };
    var cabeza = function (d, x, y, a, o) { return d([x + Math.cos(a + 2.6) * 26, y + Math.sin(a + 2.6) * 26, x, y, x + Math.cos(a - 2.6) * 26, y + Math.sin(a - 2.6) * 26], o); };
    var ley = function (n) { var q = l.ley[n - 1]; g.a(e.pasos[n].ini + 0.08).lote(Z.frase(c, e.pasos[n].texto, { x: q[0], y: q[1], w: q[2], h: l.lh, max: l.tam, fuente: FN, peso: 400, color: AZ, inter: 0.86, alinear: l.izq ? "left" : "center" }).its, 0.75); };
    var repaso = function (d, p, o) { return [d(p, o), d(p, Object.assign({ a: 2.4, mov: 2.4, suave: 0.75 }, o))]; };
    /* adelanto en el arranque: la hoja en blanco */
    var a = D(0), rR = { c: ROJO, a: 4.6 }, izq = [-108, -118, 0, -138, 0, 132, -108, 122], der = [0, -138, 96, -172, 96, 92, 0, 132];
    g.lote(repaso(a, izq.concat(izq.slice(0, 2)), {}), 0.4);
    ley(1); g.lote(repaso(a, der, {}), 0.35); g.lote(puntos(a, 0, -138, 0, 132, 13, { a: 4.6, c: ROJO }), 0.3); g.lote(trama(a, der, -0.95, 11), 0.55); g.lote(trama(a, [0, -138, 40, -152, 40, 114, 0, 132], 0.75, 12), 0.3);
    g.mas(a([122, -128, 96, -208, 10, -222, -62, -178], rR, 1), 0.2, 0.02); g.mas(cabeza(a, -64, -174, 2.35, rR), 0.1); g.lote(trama(a, [-108, 122, 0, 132, 0, 146, -100, 134], 0.1, 5), 0.12);
    ley(2); a = D(1); var casa = [-104, 132, 104, 132, 104, -34, 0, -138, -104, -34, -104, 132], tI = [-104, -34, 0, -138, -3, -34], tD = [104, -34, 3, -34, 0, -138];
    g.lote(repaso(a, casa, {}), 0.35); g.lote(repaso(a, tI.concat(tI.slice(0, 2)), {}).concat(repaso(a, tD.concat(tD.slice(0, 2)), {})), 0.35); g.lote(puntos(a, 0, -20, 0, 132, 8, { c: ROJO }), 0.15);
    g.lote(puntos(a, -104, -40, -104, -138, 5, { a: 3 }).concat(puntos(a, -104, -138, -10, -138, 5, { a: 3 }), puntos(a, 104, -40, 104, -138, 5, { a: 3 }), puntos(a, 104, -138, 10, -138, 5, { a: 3 })), 0.24);
    g.lote(trama(a, tI, -0.8, 9.5), 0.35); g.lote(trama(a, tD, 0.8, 9.5), 0.35); g.lote(trama(a, [-104, -34, -3, -34, -3, -22, -96, -22], -0.8, 8), 0.12);
    g.mas(a([-112, -150, -96, -100, -50, -66], rR, 1), 0.12, 0.02); g.mas(cabeza(a, -46, -63, 0.6, rR), 0.08); g.mas(a([112, -150, 96, -100, 50, -66], rR, 1), 0.12, 0.02); g.mas(cabeza(a, 46, -63, 2.54, rR), 0.08);
    ley(3); a = D(2); var N = [172, -78], A = [-150, -142], B = [-92, -34], C = [-66, -10], E = [-168, 74], K = [-34, 104];
    g.lote(repaso(a, [].concat(N, A, B, N), {}), 0.24); g.lote(repaso(a, [].concat(N, C, K, N), {}), 0.2); g.lote(repaso(a, [].concat(N, C, E, N), {}), 0.24);
    g.lote(trama(a, [].concat(N, C, K), 0.9, 7.5), 0.28); g.lote(trama(a, [].concat(N, C, K), -0.5, 10), 0.18); g.lote(trama(a, [].concat(N, A, B), 0.35, 12), 0.25);
    /* después suelta la birome y el avión sale */
    return { its: g.listo(), sale: g.r + 0.05 };
  }
  function hoja(e, k) {
    var W = e.W, H = e.H; k.fillStyle = "#f7f6f0"; k.fillRect(0, 0, W, H);
    /* fibra y ondulado del papel */
    var n = T.lienzo(256, 256), x = n.getContext("2d"), d = x.createImageData(256, 256), a = Z.G(256, 1, 3), b = Z.G(256, 14, 5); for (var i = 0; i < 65536; i++) { var v = (a[i] - 0.5) * 26 + (b[i] - 0.5) * 22; d.data[i * 4] = v > 0 ? 255 : 90; d.data[i * 4 + 1] = v > 0 ? 255 : 80; d.data[i * 4 + 2] = v > 0 ? 250 : 60; d.data[i * 4 + 3] = Math.abs(v); } x.putImageData(d, 0, 0);
    k.fillStyle = k.createPattern(n, "repeat"); k.fillRect(0, 0, W, H);
    for (var y = 74; y < H; y += PASO) { Z.llenar(k, Z.trazo([0, y, W, y], { a: 2, mov: 0.5, paso: 40, s: y }), 1, "rgba(96,140,190,.5)"); }
    var mx = e.vertical ? 104 : e.cuadrado ? 84 : 128; Z.llenar(k, Z.trazo([mx, 0, mx, H], { a: 2.6, mov: 0.5, paso: 40, s: 3 }), 1, "rgba(214,84,92,.62)");
    /* lo escrito del otro lado se trasluce */
    k.save(); k.globalAlpha = 0.045; k.translate(W, 0); k.scale(-1, 1); T.tipo(k, 60, FN, 400); k.fillStyle = "#22336e"; for (i = 0; i < 6; i++) k.fillText(["tarea para el lunes", "leer la página 40", "llevar la hoja firmada"][i % 3], W * 0.2 + T.azar(i) * W * 0.3, 62 + PASO * (3 + i * 3)); k.restore();
    /* agujeros con borde gastado, sombra del lomo */
    var ag = e.vertical ? [0.12, 0.5, 0.88] : [0.15, 0.5, 0.85]; ag.forEach(function (u) { var X = mx * 0.36, Y = H * u, r = e.vertical ? 21 : e.cuadrado ? 18 : 24; T.F(k, T.C(X, Y, r), "#4a2c18"); T.F(k, T.C(X + 2, Y + 3, r - 2), "#6f4526"); k.save(); k.beginPath(); T.C(X, Y, r)(k); k.clip(); k.shadowColor = "rgba(0,0,0,.9)"; k.shadowBlur = 12 * e.px; k.shadowOffsetX = 4 * e.px; k.shadowOffsetY = 5 * e.px; T.S(k, T.C(X, Y, r + 5), "#f7f6f0", 10); k.restore(); T.S(k, T.C(X, Y, r + 1), "rgba(150,140,120,.5)", 2); });
    k.fillStyle = T.lin(k, 0, 0, W, H, ["rgba(255,252,240,.35)", "rgba(255,255,255,0)", "rgba(80,75,100,.17)"]); k.fillRect(0, 0, W, H);
  }
  function lapicera(c, x, y, alto, col, s) {
    c.save(); c.save(); c.translate(x + 10 + alto * 46, y + 9 + alto * 44); c.rotate(0.93); c.scale(s, s); T.F(c, T.P([0, 0, 26, -5, 420, -9, 424, 9, 26, 5]), "rgba(40,38,60," + (0.24 - alto * 0.1) + ")"); c.restore();
    c.translate(x + alto * 18, y - alto * 24); c.rotate(0.86); c.scale(s, s);
    T.F(c, T.P([0, 0, 10, -3, 34, -9, 34, 9, 10, 3]), T.lin(c, 0, -9, 0, 9, ["#fff2c4", "#d6a748", "#8b6420"])); T.F(c, T.C(1, 0, 2.4), col);
    /* cuerpo hexagonal transparente con el tanque adentro */
    T.F(c, T.P([32, -11, 60, -15, 392, -15, 392, 15, 60, 15, 32, 11]), "rgba(225,235,245,.72)"); T.F(c, T.R(40, -4.5, 340, 9, 4), T.mezcla(T.aHex(col), "#101a40", 0.25)); T.F(c, T.R(40, -4.5, 340, 3, 2), T.mezcla(T.aHex(col), "#ffffff", 0.35));
    c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(56, -11, 330, 3.6); c.fillStyle = "rgba(90,110,140,.35)"; c.fillRect(56, 7, 332, 2); c.fillRect(56, 12, 332, 3);
    T.F(c, T.R(386, -17, 38, 34, 6), T.lin(c, 0, -17, 0, 17, [T.mezcla(T.aHex(col), "#ffffff", 0.4), col, T.mezcla(T.aHex(col), "#000020", 0.45)])); c.restore();
  }
  var AVION = { A: [-150, -142], B: [-92, -34], C: [-66, -10], E: [-168, 74], K: [-34, 104], N: [172, -78] };
  function avion(c, x, y, ang, s, col, giro) {
    var q = AVION, P = function (a) { return T.P([].concat.apply([], a)); }; c.save(); c.translate(x, y); c.rotate(ang + 0.42); c.scale(s, s * giro); c.lineJoin = "round";
    c.save(); c.shadowColor = "rgba(30,30,70,.3)"; c.shadowBlur = 10; c.shadowOffsetX = 16; c.shadowOffsetY = 26; T.F(c, P([q.N, q.A, q.B, q.C, q.K, q.C, q.E]), "#fdfdfa"); c.restore();
    [[q.N, q.A, q.B], [q.N, q.C, q.K], [q.N, q.C, q.E]].forEach(function (t, i) { T.F(c, P(t), i === 1 ? "#cfd6ec" : "#fdfdfa"); T.S(c, P(t), col, 7); });
    c.save(); c.beginPath(); P([q.N, q.C, q.K])(c); c.clip(); for (var i = 0; i < 26; i++) T.L(c, [-80 + i * 11, -120, -120 + i * 11, 120], col, 3.4); c.restore(); c.restore();
  }

  MybMotor.registrar("birome", {
    fuentes: [FN, FB],
    dibujar: function (c, e) {
      var g = Z.memo("b" + Z.clave(e, [FN, FB]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t, AZ = e.ac("#1f3fa8");
      /* la hoja está apenas girada y se acomoda cuando se empieza cada paso */
      var z = 1.045 + 0.012 * Math.sin(t * 0.5), g0 = -0.012 + 0.006 * Math.sin(t * 0.8); c.save(); c.translate(W / 2, H / 2); c.rotate(g0); c.scale(z, z); c.translate(-W / 2, -H / 2);
      e.capa("hoja" + (document.fonts.check('400 40px "Reenie Beanie"') ? 1 : 0), function (k) { hoja(e, k); });
      Z.capa(c, e, "tinta", g.its, t, { w: W, h: H, esc: 1.15, pinta: pinta });
      /* vuelo por el margen, dejando puntitos */
      var fin = e.total - 0.05, v = T.clamp((t - g.sale) / Math.max(0.6, fin - g.sale)), ruta = Z.memo("ruta" + W + H, function () { return Z.trazo(Z.curva(l.vuelo), { a: 1, mov: 0, paso: 8 }); });
      if (v > 0) { v = v * v * 0.35 + v * 0.65; var n = ruta.p.length / 3; for (var i = 2; i < n * v - 7; i += 3) T.F(c, T.C(ruta.p[i * 3], ruta.p[i * 3 + 1], 3.4 + T.azar(i) * 1.4), AZ); var p = Z.punta(ruta, v), p2 = Z.punta(ruta, Math.min(1, v + 0.012)), p0 = Z.punta(ruta, Math.max(0, v - 0.012)); avion(c, p[0], p[1], Math.atan2(p2[1] - p0[1], p2[0] - p0[0]), 0.4 * Math.min(1, 0.6 + v * 3), AZ, 1 + 0.12 * Math.sin(t * 9)); }
      /* en la portada pasa planeando el avión terminado */
      var u0 = (t - 0.45) / 2.3; if (u0 > 0 && u0 < 1) { var ax = T.lerp(-160, W + 200, u0), bx = e.vertical ? 1080 : e.cuadrado ? 640 : 600, hy = e.vertical ? 210 : 120, ay = bx - Math.sin(u0 * 3.6) * hy; avion(c, ax, ay, Math.atan2(-Math.cos(u0 * 3.6) * 3.6 * hy, W + 360), e.vertical ? 1.1 : 1.15, AZ, 1 + 0.05 * Math.sin(t * 5)); }
      var m = Z.mano(g.its, t, [W + 60, H * 0.86]); if (m.x < W + 50) lapicera(c, m.x, m.y, m.alto, m.it ? m.it.c || AZ : AZ, e.vertical ? 0.9 : 0.85);
      c.restore();
    }
  });
})();
