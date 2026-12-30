/* Plano técnico · ¿Cómo funciona una cerradura? */
(function () {
  var T = MybMotor.T, FN = "IBM Plex Mono";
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
  var BL = "#ecf4ff", CE = "#8fc4ff";
  /* línea de copia heliográfica: blanca, algo comida */
  function lin(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 6, 2); return Z.tinta(c, col, "l", function (i) { return 1 - 0.55 * T.clamp((a[i] - 0.58) * 5) - 0.28 * T.clamp((b[i] - 0.55) * 4); }, 1); }
  function pinta(k, it, q) { var col = lin(k, it.c || BL); if (it.tipo === "l") { Z.letra(k, it, q, col); return; } k.globalAlpha = it.op || 1; Z.llenar(k, it, q, col); }

  /* geometría de la cerradura (la línea de corte está en y = -60) */
  var XP = [120, 215, 310, 405, 500], LP = [58, 84, 66, 95, 74], AN = 23, FONDO = 41, CORTE = -60, TECHO = -222, CONTRA = 56;
  function filo(x) { /* perfil de la llave, x medido desde el hombro */
    if (x < 40) return -14; if (x > 590) return 44; if (x > 548) return T.lerp(-12, 44, (x - 548) / 42);
    var y = -16; for (var i = 0; i < 5; i++) { var d = Math.abs(x - XP[i]), f = CORTE + LP[i]; y = Math.max(y, f - Math.max(0, d - 13) * 1.0); } return y;
  }
  function lugares(e) {
    if (e.vertical) return { hoja: [34, 116, 832, 1390], rot: [74, 152, 752, 178], tz: 1.16, tf: [450, 420], tt: 68, cor: [228, 602, 0.88], fre: [390, 950, 0.8], not: [74, 1172, 752, 212], nt: 76 };
    if (e.cuadrado) return { hoja: [18, 18, 864, 864], rot: [46, 44, 808, 156], tz: 1.32, tf: [450, 250], tt: 64, cor: [146, 440, 0.6], fre: [690, 440, 0.64], not: [46, 668, 808, 176], nt: 62 };
    return { hoja: [24, 22, 1552, 856], rot: [996, 650, 552, 200], tz: 1.43, tf: [1210, 640], tt: 60, cor: [262, 376, 1.12], fre: [1245, 330, 1.06], not: [54, 700, 906, 150], nt: 68 };
  }
  function armar(e, c) {
    var l = lugares(e), g = Z.guion(), tr = function (p, o) { return Z.trazo(p, Object.assign({ a: 3.6, mov: 0.35, pres: [1.25, 1, 1.25], paso: 14 }, o)); }, caja = function (x, y, w, h, o) { var s = 7; return [tr([x - s, y, x + w + s, y], o), tr([x + w, y - s, x + w, y + h + s], o), tr([x + w + s, y + h, x - s, y + h], o), tr([x, y + h + s, x, y - s], o)]; };
    var tx = function (s, x, y, w, h, max, o) { return Z.frase(c, s, Object.assign({ x: x, y: y, w: w, h: h, max: max, fuente: FN, peso: 600, color: BL, baila: 0, inter: 1.12 }, o)).its; };
    /* rótulo */
    var r = l.rot, H = l.hoja; g.a(0.02).lote(caja(r[0], r[1], r[2], r[3], { a: 5 }), 0.3); var dv = e.cuadrado ? 0 : 42; if (dv) { g.lote([tr([r[0], r[1] + r[3] - dv, r[0] + r[2], r[1] + r[3] - dv]), tr([r[0] + r[2] * 0.5, r[1] + r[3] - dv, r[0] + r[2] * 0.5, r[1] + r[3]])], 0.12); }
    g.lote(tx(e.titulo, r[0] + r[2] / 2, r[1] + (r[3] - dv) / 2 + 1, r[2] - 36, r[3] - dv - 12, l.tt), 0.7);
    if (dv) g.lote(tx("corte A-A", r[0] + r[2] * 0.25, r[1] + r[3] - dv / 2 + 1, r[2] * 0.46, 40, 28, { peso: 500, color: CE }).concat(tx("vista de frente", r[0] + r[2] * 0.75, r[1] + r[3] - dv / 2 + 1, r[2] * 0.46, 40, 28, { peso: 500, color: CE })), 0.3);
    /* ejes y contornos del corte: empiezan en la portada y siguen */
    var K = l.cor, s = K[2], P = function (p, o) { return tr(p.map(function (v, i) { return i % 2 ? K[1] + v * s : K[0] + v * s; }), o); }, F = l.fre, Q = function (p, o) { return tr(p.map(function (v, i) { return i % 2 ? F[1] + v * F[2] : F[0] + v * F[2]; }), o); };
    var eje = function (f, x0, y0, x1, y1, n) { var o = []; for (var i = 0; i < n; i++) { var a = i / n, b = a + 0.62 / n, d = a + 0.76 / n; o.push(f([T.lerp(x0, x1, a), T.lerp(y0, y1, a), T.lerp(x0, x1, b), T.lerp(y0, y1, b)], { a: 1.9, c: CE }), f([T.lerp(x0, x1, d), T.lerp(y0, y1, d), T.lerp(x0, x1, d + 0.06 / n), T.lerp(y0, y1, d + 0.06 / n)], { a: 1.9, c: CE })); } return o; };
    g.a(1.3).lote(eje(Q, -170, 0, 170, 0, 6).concat(eje(Q, 0, -260, 0, 200, 8)), 0.25); g.lote([Q(T.pCirculo(0, 0, 66, 66, 48), { a: 4 })], 0.14);
    g.a(e.pasos[1].ini + 0.04).lote(caja(l.not[0], l.not[1], l.not[2], l.not[3], { a: 4 }), 0.18);
    var ley = function (n) { var o = l.not; g.a(e.pasos[n].ini + (n === 1 ? 0.22 : 0.06)).lote(tx(e.pasos[n].texto, o[0] + o[2] / 2, o[1] + o[3] / 2, o[2] - 56, o[3] - 26, l.nt, {}).map(function (i) { i.nl = n; return i; }), 0.55); };
    ley(1); g.a(1.62).lote(eje(P, -40, 0, 700, 0, 9), 0.1);
    var L = [P([0, CORTE, 0, -244, 640, -244, 640, CORTE], { a: 5 }), P([640, 62, 640, 112, 0, 112, 0, 62], { a: 5 }), P([-16, CORTE - 8, -16, 70, 0, 70], { a: 4.4 }), P([-16, CORTE - 8, 0, CORTE - 8], { a: 4.4 }), P([-16, -24, 604, -24], { a: 3.4 }), P([-16, 46, 604, 46, 604, -24], { a: 3.4 }), P([0, 62, 676, 62, 676, CORTE, 640, CORTE], { a: 4.4 })];
    XP.forEach(function (x, i) { L.push(P([x - AN, -24, x - AN, TECHO - 8, x + AN, TECHO - 8, x + AN, -24], { a: 3.4 })); var a = i ? XP[i - 1] + AN : 0; L.push(P([a, CORTE, x - AN, CORTE], { a: 4 })); }); L.push(P([XP[4] + AN, CORTE, 640, CORTE], { a: 4 })); g.lote(L, 0.62); g.a(Math.max(g.r, e.pasos[1].ini + 0.85));
    /* rayado: el cuerpo a 45°, el cilindro al revés */
    var ray = function (x0, y0, x1, y1, d, sep) { var o = [], h = y1 - y0; for (var x = x0 - h + sep * 0.5; x < x1; x += sep) { var a = Math.max(x, x0), b = Math.min(x + h, x1); if (b - a < 3) continue; o.push(d > 0 ? P([a, y1 - (a - x), b, y1 - (b - x)], { a: 1.9, op: 0.8 }) : P([a, y0 + (a - x), b, y0 + (b - x)], { a: 1.7, op: 0.62, c: CE })); } return o; };
    var R = []; [0].concat(XP.map(function (x) { return x + AN; })).forEach(function (x, i) { var b = i < 5 ? XP[i] - AN : 640; R = R.concat(ray(x, -244, b, CORTE, 1, 15), ray(i ? x : -16, CORTE, i < 5 ? b : 676, -24, -1, 11)); }); R = R.concat(ray(0, 62, 640, 112, 1, 15), ray(-16, 46, 676, 62, -1, 11)); g.lote(R, 0.72);
    /* vista de frente */
    g.lote([Q(T.pCirculo(0, 0, 112, 112, 60, -1.26).slice(0, 110), { a: 5 }), Q([-34, -106, -34, -244, 34, -244, 34, -106], { a: 5 }), Q([-24, -62, -24, -230, 24, -230, 24, -62], { a: 3 }), Q([-190, 128, 190, 128, 190, 208, -190, 208, -190, 128], { a: 4.4 })], 0.34);
    var cp = function (x, y0, y1, t) { return [P([x, y0, x, y1], { a: 2.4 }), P([x - 6, y0 + 13, x, y0, x + 6, y0 + 13], { a: 2.4 }), P([x - 6, y1 - 13, x, y1, x + 6, y1 - 13], { a: 2.4 })]; };
    /* rótulos con su línea de referencia */
    var ro = function (t, x, y, x1, y1, x2, y2, tam) { var o = [tr([x1, y1, x2, y2], { a: 2.2 }), tr(T.pCirculo(x2, y2, 4, 4, 9), { a: 3.4 })]; return tx(t, x, y, 400, 50, tam || 30, { peso: 500 }).concat(o); }, X = function (v) { return K[0] + v * s; }, Y = function (v) { return K[1] + v * s; }, ch = e.cuadrado ? 26 : 30;
    g.a(e.pasos[1].ini + 2.55); g.lote(ro("resorte", X(88), Y(-286), X(100), Y(-266), X(XP[0]), Y(-196), ch).concat(ro("perno", X(560), Y(150), X(540), Y(130), X(XP[4]), Y(12), ch), ro(e.cuadrado ? "cilindro" : "cilindro que gira", X(250), Y(150), X(262), Y(130), X(262), Y(54), ch)), 0.55);
    /* línea de corte: la meta de los pernos */
    ley(2); ley(3); g.a(e.pasos[2].ini + 0.7); var lc = []; for (var i = 0; i < 16; i++) lc.push(P([-70 + i * 50, CORTE, -70 + i * 50 + 30, CORTE], { a: 5.5 })); g.lote(lc, 0.35); g.lote(tx("línea de corte", X(e.cuadrado ? 440 : 480), Y(-286), 420, 50, ch, { peso: 500 }).concat([tr([X(660), Y(-268), X(672), Y(CORTE - 4)], { a: 2.2 })]), 0.3);
    g.a(e.pasos[3].ini + 0.7).lote(tx("pestillo", F[0] + 100 * F[2], F[1] + 240 * F[2], 260, 44, ch, { peso: 500 }), 0.25);
    return g.listo();
  }
  function papel(e, k) {
    var W = e.W, H = e.H, l = lugares(e), h = l.hoja, base = T.firme(T.aHex(e.ac("#17468a"))), i;
    k.fillStyle = T.lin(k, 0, 0, W, H, [T.mezcla(base, "#ffffff", 0.07), base, T.mezcla(base, "#000a20", 0.3)]); k.fillRect(0, 0, W, H);
    /* baño desparejo del revelado y fibra */
    k.save(); k.globalCompositeOperation = "soft-light"; for (i = 0; i < 60; i++) { var x = T.azar(i) * W, y = T.azar(i + 70) * H, r = 80 + T.azar(i + 30) * 260; k.fillStyle = T.rad(k, x, y, 0, r, [i % 2 ? "rgba(190,220,255,.2)" : "rgba(0,8,40,.26)", "rgba(60,90,160,0)"]); k.fillRect(x - r, y - r, r * 2, r * 2); } k.restore();
    k.globalAlpha = 0.16; var a = Z.G(256, 1, 6), b = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#cfe4ff", "fibra", function (j) { return Math.max(0, a[j] * 0.7 + b[j] * 0.3 - 0.42) * 1.5; }, 1); k.fillRect(0, 0, W, H); k.globalAlpha = 1;
    /* cuadrícula */
    for (i = 0; i * 25 < W + H; i++) { var f = i % 4 ? 0.075 : 0.17; k.strokeStyle = "rgba(190,220,255," + f + ")"; k.lineWidth = i % 4 ? 1 : 1.5; k.beginPath(); if (i * 25 < W) { k.moveTo(i * 25, h[1]); k.lineTo(i * 25, h[1] + h[3]); } if (i * 25 < H) { k.moveTo(h[0], i * 25); k.lineTo(h[0] + h[2], i * 25); } k.stroke(); }
    /* dobleces gastados */
    var plie = function (x0, y0, x1, y1) { var v = x0 === x1; k.fillStyle = v ? T.lin(k, x0 - 22, 0, x0 + 22, 0, ["rgba(0,10,40,0)", "rgba(0,10,40,.24)", "rgba(210,232,255,.3)", "rgba(0,10,40,0)"]) : T.lin(k, 0, y0 - 22, 0, y0 + 22, ["rgba(0,10,40,0)", "rgba(0,10,40,.24)", "rgba(210,232,255,.3)", "rgba(0,10,40,0)"]); if (v) k.fillRect(x0 - 22, 0, 44, H); else k.fillRect(0, y0 - 22, W, 44); k.globalAlpha = 0.4; Z.llenar(k, Z.trazo([x0, y0, x1, y1], { a: 2.6, mov: 1.2, paso: 12, s: 9 }), 1, lin(k, "#dcebff")); k.globalAlpha = 1; };
    if (W > H) { plie(W / 3, 0, W / 3, H); plie(W * 2 / 3, 0, W * 2 / 3, H); } else plie(W / 2, 0, W / 2, H); plie(0, H / 2, W, H / 2);
    /* recuadro doble de la lámina */
    var li = lin(k, BL), rec = function (q, an) { [[q[0], q[1], q[0] + q[2], q[1]], [q[0] + q[2], q[1], q[0] + q[2], q[1] + q[3]], [q[0] + q[2], q[1] + q[3], q[0], q[1] + q[3]], [q[0], q[1] + q[3], q[0], q[1]]].forEach(function (p) { Z.llenar(k, Z.trazo(p, { a: an, mov: 0.4, paso: 30, s: 4 }), 1, li); }); }; rec(h, 5); rec([h[0] + 10, h[1] + 10, h[2] - 20, h[3] - 20], 2);
    k.fillStyle = T.rad(k, W * 0.45, H * 0.42, Math.min(W, H) * 0.35, Math.max(W, H) * 0.75, ["rgba(0,8,36,0)", "rgba(0,8,36,.42)"]); k.fillRect(0, 0, W, H);
  }

  /* todo lo que se mueve: llave, pernos, resortes, cilindro de frente y pestillo */
  function mecanismo(c, e, l) {
    var K = l.cor, s = K[2], t = e.t, li = lin(c, BL), lc = lin(c, CE), base = T.firme(T.aHex(e.ac("#17468a")));
    var na = e.k(1, 0.8, 1.35), en = T.suave(e.kl(2, 1.9, 0.75)), phi = T.suave(e.kl(3, 1.5, 0.75)) * Math.PI / 2, co = Math.cos(phi), kx = T.lerp(-690, 0, en) , tie = e.i === 2 && en > 0 && en < 1;
    if (na <= 0) return;
    var S = function (p, an, col) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = col || li; c.lineWidth = an; c.stroke(); }, Fi = function (p, col) { T.F(c, T.P(p), col); };
    c.save(); c.translate(K[0], K[1]); c.scale(s, s); c.lineJoin = "round";
    /* llave */
    if (e.i >= 2) {
      c.save(); c.beginPath(); c.rect(-K[0] / s + (l.hoja[0] + 14) / s, -400, 2000, 800); c.clip(); c.translate(kx, 0); c.save(); c.translate(0, 11 * (1 - co)); c.scale(1, Math.max(0.13, co));
      var p = [-52, -20, 0, -20, 0, -16]; for (var x = 4; x <= 592; x += 4) p.push(x, filo(x)); p.push(592, 44, 0, 44, 0, 48, -52, 48); Fi(p, T.mezcla(base, "#ffffff", 0.22)); S(p, 5); S([0, 22, 560, 22], 2, lc); S([0, 30, 560, 30], 2, lc);
      var bo = T.pCirculo(-118, 14, 78, 72, 40); Fi(bo, T.mezcla(base, "#ffffff", 0.22)); S(bo, 5); var ag = T.pCirculo(-142, 14, 26, 24, 24); Fi(ag, base); S(ag, 4); S(T.pCirculo(-118, 14, 64, 59, 40), 1.8, lc); c.restore(); c.restore();
    }
    /* pernos, contrapernos y resortes */
    XP.forEach(function (x, i) {
      var q = T.clamp(na * 2.2 - i * 0.28); if (q <= 0) return; c.globalAlpha = q;
      var pie = FONDO; if (e.i >= 2) for (var d = -8; d <= 8; d += 4) { var u = x + d - kx; if (u < 594) pie = Math.min(pie, filo(u) + Math.abs(d) * 0.35); }
      if (e.i === 1) pie -= (1 - T.rebote(q)) * 50;
      var a = pie - LP[i], b = a - CONTRA, w = AN - 4, ok = Math.abs(a - CORTE) < 1.6;
      var con = [x - w, a - 1, x - w, b + 5, x - w + 5, b, x + w - 5, b, x + w, b + 5, x + w, a - 1, x - w, a - 1]; Fi(con, T.mezcla(base, "#ffffff", 0.1)); S(con, 4); for (var j = 1; j < 5; j++) S([x - w + 2, b + 6 + j * 9, x + w - 2, b + 6 + j * 9 - 6], 1.6, lc);
      /* perno: se acuesta con el cilindro cuando gira */
      c.save(); if (phi > 0) { c.translate(0, CORTE + (a - CORTE)); c.scale(1, Math.max(0.05, co)); c.translate(0, -a); } var pe = [x - w, a + 1, x + w, a + 1, x + w, pie - 14, x + 5, pie, x - 5, pie, x - w, pie - 14, x - w, a + 1]; Fi(pe, ok ? "#ffffff" : T.mezcla(base, "#ffffff", 0.72)); S(pe, 4); c.restore();
      var r = [x - w + 5, b - 2], n = 9; for (j = 1; j <= n; j++) r.push(x + (j % 2 ? 1 : -1) * (w - 3), T.lerp(b - 4, TECHO, j / n)); S(r, 3.4);
      if (e.i === 1 && q >= 1) { var k2 = T.clamp(e.desde(1) - 2.2 - i * 0.12, 0, 0.35) / 0.35; if (k2 > 0 && !e.cuadrado) { c.globalAlpha = k2; var cx = x + AN + 21; S([cx, a, cx, a + LP[i] * k2], 2.4); S([cx - 6, a + 10, cx, a, cx + 6, a + 10], 2.4); S([cx - 6, a + LP[i] - 10, cx, a + LP[i], cx + 6, a + LP[i] - 10], 2.4); S([x + w, a, cx + 9, a], 1.6, lc); S([x + 6, a + LP[i], cx + 9, a + LP[i]], 1.6, lc); } }
      c.globalAlpha = 1;
    });
    /* alineados: destello sobre la línea de corte */
    var al = e.i === 2 ? T.clamp((en - 0.985) / 0.015) : e.i === 3 ? 1 : 0; if (al) { var br = e.i === 2 ? 0.5 + 0.5 * Math.sin(t * 9) : 0.35; c.save(); c.shadowColor = "#d9ecff"; c.shadowBlur = 24 * e.px * br; c.globalAlpha = al * (0.55 + 0.45 * br); S([-16, CORTE, 676, CORTE], 7, "#ffffff"); c.restore(); }
    /* flecha del movimiento */
    if (tie) { c.globalAlpha = 0.9; var fx = Math.max(-K[0] / s + 70, kx - 60) + Math.sin(t * 8) * 6; S([fx, 124, fx + 90, 124], 6); S([fx + 66, 106, fx + 92, 124, fx + 66, 142], 6); c.globalAlpha = 1; }
    if (phi > 0) { var g = 118 + 16, ga = []; for (j = 0; j <= 14; j++) { var h = -1.2 + (j / 14) * 2.4 * T.clamp(phi * 1.2); ga.push(700 + Math.cos(h) * 26, Math.sin(h) * 74); } S(ga, 5); var m = ga.length, an = Math.atan2(ga[m - 1] - ga[m - 3], ga[m - 2] - ga[m - 4]); S([ga[m - 2] - Math.cos(an - 0.5) * 24, ga[m - 1] - Math.sin(an - 0.5) * 24, ga[m - 2], ga[m - 1], ga[m - 2] - Math.cos(an + 0.5) * 24, ga[m - 1] - Math.sin(an + 0.5) * 24], 5); }
    c.restore();
    /* de frente: cilindro con bocallave, leva y pestillo que se corre */
    var F = l.fre, nf = e.k(1, 0.5, 1.9); if (nf <= 0) return; c.save(); c.globalAlpha = nf; c.translate(F[0], F[1]); c.scale(F[2], F[2]);
    var xb = T.lerp(118, -34, phi / (Math.PI / 2)), pb = [-150 + xb, 140, 168 + xb, 140, 186 + xb, 154, 186 + xb, 196, -150 + xb, 196, -150 + xb, 140]; Fi(pb, T.mezcla(base, "#ffffff", 0.2)); S(pb, 5); for (j = 0; j < 17; j++) S([-140 + xb + j * 18, 192, -122 + xb + j * 18, 144], 1.8, lc);
    var mu = [xb - 20, 138, xb - 20, 116, xb + 18, 116, xb + 18, 138]; S(mu, 5);
    S([232, 118, 232, 136, 262, 136], 4); S([232, 218, 232, 200, 262, 200], 4); S([232, 118, 262, 118], 4); S([232, 218, 262, 218], 4); for (j = 0; j < 3; j++) { S([236 + j * 9, 134, 246 + j * 9, 120], 1.8, lc); S([236 + j * 9, 216, 246 + j * 9, 202], 1.8, lc); }
    var pf = phi, H2 = e.i >= 2 && en >= 1; c.save(); c.rotate(pf); var ci = T.pCirculo(0, 0, 64, 64, 48); Fi(ci, T.mezcla(base, "#ffffff", 0.12)); S(ci, 4); var bc = [-9, -30, 9, -30, 9, -6, 3, 6, 9, 18, 9, 46, -9, 46, -9, 18, -3, 6, -9, -6, -9, -30]; Fi(bc, H2 ? "#ffffff" : T.mezcla(base, "#000820", 0.35)); S(bc, 3.6); var pf2 = [-17, -62, 17, -62, 17, -40, 5, -31, -5, -31, -17, -40, -17, -62]; Fi(pf2, H2 ? "#ffffff" : T.mezcla(base, "#ffffff", 0.72)); S(pf2, 3); c.restore();
    var yc = -64 + (H2 ? 0 : 14), cf = [-17, yc, 17, yc, 17, yc - 54, -17, yc - 54, -17, yc]; Fi(cf, T.mezcla(base, "#ffffff", 0.1)); S(cf, 3.6); var rf = [-14, yc - 56]; for (j = 1; j < 9; j++) rf.push(j % 2 ? 16 : -16, T.lerp(yc - 58, -228, j / 8)); S(rf, 3);
    /* leva solidaria al cilindro */
    var gl = Math.PI / 2 - 0.55 + pf * 0.72, L = 124; c.save(); c.rotate(gl + 0.0); c.globalAlpha = nf * 0.95; var le = [58, -13, L - 8, -10, L + 4, 0, L - 8, 10, 58, 13]; Fi(le, T.mezcla(base, "#ffffff", 0.5)); S(le.concat(le.slice(0, 2)), 4); c.restore();
    if (phi > 0.1) { var ar = []; for (j = 0; j <= 12; j++) { var o = -2.4 + j / 12 * phi * 0.95; ar.push(Math.cos(o) * 88, Math.sin(o) * 88); } S(ar, 5); m = ar.length; an = Math.atan2(ar[m - 1] - ar[m - 3], ar[m - 2] - ar[m - 4]); S([ar[m - 2] - Math.cos(an - 0.55) * 22, ar[m - 1] - Math.sin(an - 0.55) * 22, ar[m - 2], ar[m - 1], ar[m - 2] - Math.cos(an + 0.55) * 22, ar[m - 1] - Math.sin(an + 0.55) * 22], 5); }
    c.restore();
  }
  /* estilógrafo de dibujo técnico y escuadra de acrílico */
  function pluma(c, x, y, alto, s) {
    c.save(); c.save(); c.translate(x + 8 + alto * 44, y + 9 + alto * 44); c.rotate(-0.72); c.scale(s, s); T.F(c, T.P([0, 0, 30, -6, 390, -14, 390, 14, 30, 6]), "rgba(0,6,30," + (0.42 - alto * 0.15) + ")"); c.restore(); c.translate(x + alto * 16, y - alto * 24); c.rotate(-0.8); c.scale(s, s);
    T.F(c, T.R(0, -2, 26, 4, 1), "#d6dde6"); T.F(c, T.P([22, -7, 64, -13, 64, 13, 22, 7]), T.lin(c, 0, -13, 0, 13, ["#f7fafc", "#aab4c0", "#5e6875"])); T.F(c, T.R(62, -15, 330, 30, 7), T.lin(c, 0, -15, 0, 15, ["#4a5563", "#1e252e", "#0c1016"])); T.F(c, T.R(120, -15, 13, 30, 0), "#e8eef5"); T.F(c, T.R(140, -15, 6, 30, 0), "#e8eef5"); T.F(c, T.R(356, -15, 36, 30, 7), T.lin(c, 0, -15, 0, 15, ["#f2f6fa", "#a5b0bd", "#5a6472"])); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(150, -10, 200, 3); c.restore();
  }
  function escuadra(c, x, y, k, s) {
    if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(x, y); c.scale(s, s); var f = function (q) { q.moveTo(0, 0); q.lineTo(620, 0); q.lineTo(0, 360); q.closePath(); q.moveTo(76, 62); q.lineTo(76, 244); q.lineTo(390, 62); q.closePath(); };
    c.save(); c.translate(12, 16); T.F(c, f, "rgba(0,8,40,.28)"); c.restore(); c.beginPath(); f(c); c.fillStyle = "rgba(214,234,255,.24)"; c.fill("evenodd"); c.strokeStyle = "rgba(240,248,255,.75)"; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = "rgba(240,248,255,.6)"; c.lineWidth = 1.6; c.beginPath(); for (var i = 1; i < 56; i++) { c.moveTo(i * 10, 3); c.lineTo(i * 10, i % 5 ? 13 : 23); } c.stroke(); T.L(c, [10, 340, 10, 10], "rgba(255,255,255,.5)", 3); c.restore();
  }

  MybMotor.registrar("plano", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var its = Z.memo("pl" + Z.clave(e, [FN]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t;
      /* arranca pegada al rótulo y se aleja hasta ver la lámina entera */
      var q = T.suave((t - e.pasos[1].ini + 0.5) / 1.1), z = T.lerp(l.tz, 1, q) * (1 + 0.004 * Math.sin(t * 0.6)), fx = T.lerp(l.tf[0], W / 2, q), fy = T.lerp(l.tf[1], H / 2, q); fx = T.clamp(fx, W / 2 / z, W - W / 2 / z); fy = T.clamp(fy, H / 2 / z, H - H / 2 / z);
      c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy);
      e.capa("papel", function (k) { papel(e, k); });
      /* la leyenda anterior se tapa con el azul del papel al cambiar de paso */
      var nota = [], fijo = []; Z.memo("pls" + Z.clave(e, [FN]), function () { return { f: its.filter(function (i) { return !i.nl; }), n: [0, 1, 2, 3].map(function (n) { return its.filter(function (i) { return i.nl === n; }); }) }; }); var sp = Z.memo("pls" + Z.clave(e, [FN]), function () { return null; }); fijo = sp.f; nota = sp.n[e.i];
      Z.capa(c, e, "tinta", fijo, t, { w: W, h: H, esc: e.vertical || e.cuadrado ? 1.2 : 1.45, pinta: pinta });
      if (e.i > 1) { var sale = 1 - e.kl(e.i, 0.22); if (sale > 0) { c.save(); c.globalAlpha = sale; sp.n[e.i - 1].forEach(function (i) { pinta(c, i, 1); }); c.restore(); } }
      nota.forEach(function (i) { if (t > i.t0) { c.save(); pinta(c, i, T.clamp((t - i.t0) / (i.t1 - i.t0))); c.restore(); } });
      mecanismo(c, e, l);
      var d1 = e.desde(1), es = T.suave((d1 - 0.55) / 0.35) * (1 - T.suave((d1 - 2.1) / 0.4)); escuadra(c, l.cor[0] + T.lerp(-120, 190, T.suave((d1 - 0.8) / 1.2)) * l.cor[2], l.cor[1] + 116 * l.cor[2], es, l.cor[2] * 0.46);
      var m = Z.mano(its, t, [W + 60, H * 0.42]); if (m.x < W + 50) pluma(c, m.x, m.y, m.alto, (e.cuadrado ? 0.62 : 0.8) / Math.sqrt(z)); c.restore();
    }
  });
})();
