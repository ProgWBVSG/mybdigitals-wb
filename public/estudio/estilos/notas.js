/* Corcho con papelitos · ¿Cómo ordenar una semana cargada? */
(function () {
  var T = MybMotor.T, FK = "Kalam", FG = "Gochi Hand", TI = "#26231f";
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
  function marc(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 4, 2); return Z.tinta(c, col || TI, "m", function (i) { return 0.95 - 0.22 * T.clamp((a[i] - 0.6) * 5) - 0.14 * b[i]; }, 1); }
  function lum(h) { var r = T.rgb(T.aHex(h)); return (r[0] * 0.3 + r[1] * 0.59 + r[2] * 0.11) / 255; }
  var LADO = 180;
  /* tareas: grupo, texto en dos renglones, dibujito */
  var TAREAS = [
    [0, "Cambiar", "la lámpara", function (l) { l([-13, 8, -20, -8, -12, -24, 0, -29, 12, -24, 20, -8, 13, 8, -13, 8], 1); l([-10, 15, 10, 15]); l([-7, 22, 7, 22]); l([-7, 6, -5, -8, 0, -2, 5, -8, 7, 6], 1); }],
    [1, "Mandar el", "presupuesto", function (l) { l([-32, -20, 32, -20, 32, 22, -32, 22, -32, -20]); l([-32, -20, 0, 6, 32, -20]); l([-32, 22, -9, 0]); l([32, 22, 9, 0]); }],
    [2, "Turno con", "la dentista", function (l) { l([0, -18, -18, -26, -26, -6, -18, 14, -13, 28, -6, 26, -3, 8, 3, 8, 6, 26, 13, 28, 18, 14, 26, -6, 18, -26, 0, -18], 1); l([-16, -14, -12, -18]); }],
    [0, "Arreglar", "la canilla", function (l) { l([-30, -6, -4, -6, -4, -16, 12, -16, 24, -8, 24, 8, 12, 8, 12, 2, -30, 2, -30, -6]); l([4, -16, 4, -26]); l([-8, -28, 16, -28]); l([18, 16, 13, 26, 18, 31, 23, 26, 18, 16], 1); }],
    [2, "Cumple", "de Ana", function (l) { l([-28, 24, -28, 0, 28, 0, 28, 24, -28, 24]); l([-28, 8, -18, 14, -9, 8, 0, 14, 9, 8, 18, 14, 28, 8], 1); l([0, 0, 0, -16]); l([0, -20, -5, -25, 0, -33, 5, -25, 0, -20], 1); }],
    [1, "Llamar al", "proveedor", function (l) { l([-26, -20, -14, -28, -6, -12, -14, -4, -2, 10, 8, 16, 16, 8, 30, 18, 20, 30, 0, 24, -20, 4, -26, -20], 1); l([8, -14, 16, -6, 18, 2], 1); l([12, -28, 27, -16, 30, 0], 1); }],
    [0, "Comprar", "comida", function (l) { l([-24, -8, 24, -8, 19, 28, -19, 28, -24, -8]); l([-12, -8, -10, -26, 0, -31, 10, -26, 12, -8], 1); l([-10, 4, -8, 18]); l([0, 4, 0, 18]); l([10, 4, 8, 18]); }],
    [2, "Salir", "a correr", function (l) { l([-32, 12, -30, -16, -14, -14, -8, -6, 6, -2, 28, 6, 34, 18, -32, 18, -32, 12], 1); l([-32, 25, 34, 25]); l([-10, -4, -5, -13]); l([-1, 0, 4, -9]); l([8, 3, 13, -5]); }],
    [1, "Preparar", "la reunión", function (l) { l([-30, 10, 30, 10]); l([-22, 10, -26, 28]); l([22, 10, 26, 28]); l(T.pCirculo(-17, -10, 7, 7, 12)); l(T.pCirculo(17, -10, 7, 7, 12)); l(T.pCirculo(0, -20, 7, 7, 12)); }]
  ], ELE = [0, 1, 2], GRUPOS = ["casa", "trabajo", "vos"];
  function colores(e) { return [T.aHex(e.ac("#ffe26b")), "#ff9fb0", "#9fd8e8"]; }
  /* papelito ya escrito, con la fibra y el borde de abajo que se despega */
  function papelito(e, n, col) {
    var N = 300, ti = lum(col) < 0.45 ? "#fbf7ee" : TI; return T.hacer("no-" + n + col + (document.fonts.check('400 40px "' + FG + '"') ? 1 : 0), N, N, function (k) {
      k.scale(N / 200, N / 200); k.lineCap = k.lineJoin = "round"; k.translate(10, 10); var F = function (q) { q.moveTo(0, 0); q.lineTo(180, 0); q.quadraticCurveTo(178, 90, 181, 176); q.quadraticCurveTo(90, 183, -1, 178); q.quadraticCurveTo(2, 90, 0, 0); };
      T.F(k, F, T.lin(k, 0, 0, 0, 180, [T.mezcla(col, "#6b4a10", 0.13), col, T.mezcla(col, "#ffffff", 0.12), T.mezcla(col, "#ffffff", 0.32), T.mezcla(col, "#6b4a10", 0.08)])); k.save(); k.beginPath(); F(k); k.clip();
      var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); k.fillStyle = Z.tinta(k, "#5a4420", "pap", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.5) * 0.32; }, 0.7); k.fillRect(-5, -5, 200, 200); k.fillStyle = T.lin(k, 0, 0, 180, 60, ["rgba(255,255,255,.22)", "rgba(255,255,255,0)"]); k.fillRect(-5, -5, 200, 200); T.L(k, [0, 30, 180, 31], "rgba(90,60,10,.07)", 2); k.restore(); T.S(k, F, "rgba(80,50,10,.16)", 1);
      var q = TAREAS[n], m = marc(k, ti); [q[1], q[2]].forEach(function (s, i) { var t = 42; T.tipo(k, t, FG, 400); var w = k.measureText(s).width; if (w > 158) { t *= 158 / w; T.tipo(k, t, FG, 400); } k.save(); k.translate(90, 106 + i * 38); k.rotate((T.azar(n + i) - 0.5) * 0.06); k.fillStyle = m; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(s, 0, 0); k.fillText(s, 0.7, 0.3); k.restore(); });
      k.save(); k.translate(90, 53); k.scale(0.92, 0.92); k.rotate((T.azar(n + 7) - 0.5) * 0.12); q[3](function (p, cur) { Z.llenar(k, Z.trazo(cur ? Z.curva(p, false, 3) : p, { a: 4.4, mov: 0.5, s: n + p.length, paso: 4, pres: [1, 1, 0.8] }), 1, m); }); k.restore();
    });
  }
  /* sombra + papel: alto = cuánto está despegado */
  function pega(c, im, x, y, s, r, alto, ale) {
    var L = LADO * s, h = L / 2; c.save(); c.translate(x, y); c.rotate(r); c.save(); c.translate(3 + alto * 34, 6 + alto * 60); c.filter = "none"; for (var i = 0; i < 4; i++) { var g = i * (3 + alto * 7); T.F(c, function (q) { q.moveTo(-h + 4 - g * 0.3, -h + 6); q.lineTo(h - 4 + g * 0.5, -h + 6); q.quadraticCurveTo(h - 1 + g * 0.6, 0, h + 5 + g, h + 7 + g); q.quadraticCurveTo(0, h - 5 + g, -h - 3 - g * 0.6, h + 7 + g); q.closePath(); }, "rgba(58,30,6," + 0.13 * (1 - alto * 0.55) + ")"); } c.restore();
    c.transform(1, 0, ale * 0.12, 1 - Math.abs(ale) * 0.1, 0, -Math.abs(ale) * h * 0.1); var z = L * 200 / 180; c.drawImage(im, -z / 2, -z / 2, z, z); c.restore();
  }
  function chinche(c, x, y, k, col, s) { if (k <= 0) return; var al = (1 - k) * 60; c.save(); c.translate(x, y); c.scale(s || 1, s || 1); c.globalAlpha = Math.min(1, k * 3); T.F(c, T.E(9 + al * 0.6, 13 + al, 15, 9, 0.6), "rgba(50,24,4,.34)"); c.translate(al * 0.3, -al); T.F(c, T.C(0, 1, 13.5), T.mezcla(col, "#000000", 0.42)); T.F(c, T.C(0, -1, 13), T.rad(c, -4, -6, 1, 15, [T.mezcla(col, "#ffffff", 0.45), col, T.mezcla(col, "#000000", 0.28)])); T.F(c, T.C(-1, -6, 7.6), T.mezcla(col, "#000000", 0.22)); T.F(c, T.C(-1.5, -8, 7.2), T.rad(c, -4, -11, 0.5, 9, ["#ffffff", T.mezcla(col, "#ffffff", 0.3), col])); c.restore(); }
  function hilo(c, p, q) { if (q <= 0) return; var it = Z.trazo(p, { a: 5, mov: 0, s: 3, pres: [1, 1, 1], paso: 6 }); Z.llenar(c, it, q, "rgba(50,20,4,.3)", 1.1, 5, 9); Z.llenar(c, it, q, "#a3182a"); var n = Math.floor(it.p.length / 3 * q); c.beginPath(); for (var i = 1; i < n - 1; i++) { var x = it.p[i * 3], y = it.p[i * 3 + 1], a = Math.atan2(it.p[i * 3 + 4] - y, it.p[i * 3 + 3] - x) - 0.75; c.moveTo(x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4); c.lineTo(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4); } c.strokeStyle = "#ec5a63"; c.lineWidth = 1.5; c.stroke(); }

  function lugares(e) {
    if (e.vertical) return { ti: [450, 196, 780, 150, 74], tp: [450, 560, 800, 400, 120], ley: [450, 1266, 780, 220, 88], s: 1.12, desp: [[180, 420], [446, 396], [716, 430], [196, 676], [462, 652], [722, 690], [178, 934], [444, 912], [712, 950]], gr: [[[180, 420], [386, 398], [594, 424]], [[180, 690], [386, 668], [594, 694]], [[180, 960], [386, 938], [594, 964]]], et: [[776, 410], [776, 680], [776, 950]], el: [[166, 476], [450, 446], [734, 480]], es: 1.42, re: [[140, 836], [318, 854], [496, 830], [156, 1018], [334, 1036], [512, 1012]], rs: 0.86, rt: [740, 926] };
    if (e.cuadrado) return { ti: [450, 80, 780, 96, 50], tp: [450, 300, 780, 330, 104], ley: [450, 784, 780, 150, 64], s: 0.86, desp: [[136, 240], [342, 226], [556, 246], [764, 232], [226, 410], [450, 398], [670, 418], [330, 574], [566, 570]], gr: [[[180, 226], [340, 218], [500, 230]], [[180, 408], [340, 400], [500, 412]], [[180, 590], [340, 582], [500, 594]]], et: [[706, 224], [706, 406], [706, 588]], el: [[160, 268], [450, 252], [740, 270]], es: 1.36, re: [[116, 536], [240, 552], [362, 534], [484, 554], [606, 536], [728, 552]], rs: 0.62, rt: [450, 642] };
    return { ti: [800, 92, 1240, 100, 66], tp: [800, 390, 1280, 380, 150], ley: [800, 784, 1180, 142, 88], s: 0.97, gs: 0.87, desp: [[200, 290], [490, 262], [790, 300], [1096, 266], [1398, 296], [330, 520], [640, 508], [952, 526], [1264, 510]], gr: [[[126, 366], [288, 344], [450, 372]], [[638, 360], [800, 382], [962, 356]], [[1150, 372], [1312, 346], [1474, 368]]], et: [[288, 536], [800, 548], [1312, 538]], el: [[236, 392], [566, 366], [896, 394]], es: 1.62, re: [[1186, 276], [1328, 292], [1470, 272], [1196, 436], [1338, 452], [1480, 430]], rs: 0.78, rt: [1336, 610] };
  }
  function corcho(e, k) {
    var W = e.W, H = e.H, i, n = Math.round(W * H / 90), C = ["#d9ab74", "#c2935a", "#a9783f", "#e3bb88", "#93622f", "#cda06a"]; k.fillStyle = "#b98a55"; k.fillRect(0, 0, W, H);
    for (i = 0; i < n; i++) { var x = T.azar(i) * W, y = T.azar(i + 0.37) * H, r = 2 + T.azar(i + 0.71) * 6; k.globalAlpha = 0.55; T.F(k, T.E(x, y, r * 1.35, r * 0.85, T.azar(i + 0.13) * 3.1), C[Math.floor(T.azar(i + 0.59) * 6)]); }
    k.globalAlpha = 0.75; for (i = 0; i < n / 9; i++) { x = T.azar(i + 0.21) * W; y = T.azar(i + 0.83) * H; r = 1 + T.azar(i + 0.47) * 2.6; T.F(k, T.E(x, y, r * 1.9, r * 0.8, T.azar(i + 0.9) * 3.1), "#5b3515"); T.F(k, T.E(x + 1, y + 1.6, r * 1.6, r * 0.5, T.azar(i + 0.9) * 3.1), "rgba(255,226,176,.5)"); } k.globalAlpha = 1;
    /* agujeritos de chinches viejas */ for (i = 0; i < 26; i++) { x = T.azar(i + 5.2) * W; y = T.azar(i + 8.4) * H; T.F(k, T.C(x, y, 2.4), "#3c200a"); }
    k.fillStyle = T.lin(k, 0, 0, W, H, ["rgba(255,240,205,.3)", "rgba(255,240,205,0)", "rgba(50,22,0,.32)"]); k.fillRect(0, 0, W, H);
    /* marco de madera */ var m = 22, li = function (x, y, w, h, v) { k.save(); k.shadowColor = "rgba(40,16,0,.6)"; k.shadowBlur = 20; T.F(k, T.R(x, y, w, h, 0), "#6d4322"); k.restore(); k.fillStyle = v ? T.lin(k, x, 0, x + w, 0, ["#8f5d33", "#6d4322", "#4d2c13"]) : T.lin(k, 0, y, 0, y + h, ["#8f5d33", "#6d4322", "#4d2c13"]); k.fillRect(x, y, w, h); k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); for (var j = 0; j < 9; j++) { var p = []; for (var z = 0; z <= 30; z++) { var u = z / 30, d = (j / 8) * m + Math.sin(z * 0.6 + j * 2) * 1.4; p.push(v ? x + d : u * W, v ? u * H : y + d); } T.L(k, p, "rgba(46,22,6,.35)", 1.4); } k.restore(); }; li(0, 0, W, m, 0); li(0, H - m, W, m, 0); li(0, 0, m, H, 1); li(W - m, 0, m, H, 1);
  }
  /* tira de papel rasgada para el título y fichas rayadas para las leyendas */
  function tira(c, w, h, tipo) {
    var B = [], i, n = Math.ceil(w / 14), x; for (i = 0; i <= n; i++) B.push(-w / 2 + i / n * w, -h / 2 + (tipo ? (T.azar(i) - 0.5) * 1 : (T.azar(i) - 0.5) * 3)); for (i = n; i >= 0; i--) B.push(-w / 2 + i / n * w, h / 2 + (tipo ? 0 : (T.azar(i + 60) - 0.5) * 11)); var F = T.P(B);
    c.save(); c.shadowColor = "rgba(50,22,2,.5)"; c.shadowBlur = 16; c.shadowOffsetX = 5; c.shadowOffsetY = 10; T.F(c, F, tipo ? "#fbf8ef" : "#f4ead2"); c.restore(); c.save(); c.beginPath(); F(c); c.clip(); c.fillStyle = T.lin(c, 0, -h / 2, w * 0.2, h / 2, ["rgba(255,255,255,.7)", "rgba(255,255,255,0)", "rgba(120,86,40,.16)"]); c.fillRect(-w / 2, -h, w, h * 2); var a = Z.G(256, 1, 6), f = Z.G(256, 0, 3); c.fillStyle = Z.tinta(c, "#7a6238", "pap2", function (j) { return Math.max(0, a[j] * 0.6 + f[j] * 0.4 - 0.52) * 0.4; }, 1); c.fillRect(-w / 2, -h, w, h * 2);
    if (tipo) { for (x = -h / 2 + 30; x < h / 2; x += 30) T.L(c, [-w / 2, x, w / 2, x], "rgba(80,140,190,.3)", 1.6); T.L(c, [-w / 2, -h / 2 + 18, w / 2, -h / 2 + 18], "rgba(214,70,80,.5)", 2); } c.restore();
  }
  function tiraG(c, w, h, tipo, w0, h0, px) { var m = 40; w0 = Math.round(w0); h0 = Math.round(h0); c.drawImage(T.hacer("no-tira" + tipo + w0 + "_" + h0, (w0 + m * 2) * px, (h0 + m * 2) * px, function (k) { k.scale(px, px); k.translate(w0 / 2 + m, h0 / 2 + m); tira(k, w0, h0, tipo); }), (-w0 / 2 - m) * w / w0, (-h0 / 2 - m) * h / h0, (w0 + m * 2) * w / w0, (h0 + m * 2) * h / h0); }
  function cinta(c, x, y, r, col, w) { c.save(); c.translate(x, y); c.rotate(r); var p = [], i, L = w || 104; for (i = 0; i <= 8; i++) p.push(-L / 2 + (i % 2) * 4, -17 + i * 34 / 8); for (i = 8; i >= 0; i--) p.push(L / 2 - (i % 2) * 4, -17 + i * 34 / 8); c.save(); c.translate(2, 4); T.F(c, T.P(p), "rgba(50,22,2,.18)"); c.restore(); c.globalAlpha = 0.86; T.F(c, T.P(p), col); c.globalAlpha = 1; T.F(c, T.P(p), T.lin(c, 0, -17, 0, 17, ["rgba(255,255,255,.4)", "rgba(255,255,255,.05)", "rgba(90,60,10,.12)"])); c.restore(); }
  function fibra(c, x, y, alto, s) { c.save(); c.save(); c.translate(x + 9 + alto * 44, y + 10 + alto * 48); c.rotate(0.84); c.scale(s, s); T.F(c, T.P([0, 0, 40, -14, 330, -20, 330, 20, 40, 14]), "rgba(50,24,4," + (0.32 - alto * 0.14) + ")"); c.restore(); c.translate(x + alto * 14, y - alto * 28); c.rotate(0.78); c.scale(s, s); T.F(c, T.P([0, -3, 16, -7, 26, -7, 26, 7, 16, 7, 0, 4]), "#1b1917"); T.F(c, T.P([24, -10, 50, -16, 50, 16, 24, 10]), "#33302d"); T.F(c, T.R(48, -19, 270, 38, 8), T.lin(c, 0, -19, 0, 19, ["#ffffff", "#e9e5dc", "#a39d90"])); T.F(c, T.R(90, -19, 130, 38, 0), T.lin(c, 0, -19, 0, 19, ["#4a4642", "#26231f", "#0f0d0c"])); T.F(c, T.R(306, -19, 30, 38, 6), "#26231f"); T.L(c, [56, -11, 300, -11], "rgba(255,255,255,.5)", 3); c.restore(); }
  function armar(e, c) {
    var l = lugares(e), f = function (s, q, o) { return Z.frase(c, s, Object.assign({ x: 0, y: 5, w: q[2] - 70, h: q[3] - 34, max: q[4], fuente: FK, peso: 700, color: TI, inter: 1.02, baila: 1 }, o)); };
    return { tp: f(e.titulo, l.tp), ti: f(e.titulo, l.ti), ley: [0, 1, 2, 3].map(function (n) { return n ? f(e.pasos[n].texto, l.ley, { y: 9 }) : null; }) };
  }
  function escribir(c, fr, q, col) { var n = fr.its.length, m = marc(c, col), u = null; fr.its.forEach(function (it, i) { var a = T.clamp(q * n - i); if (a > 0) { Z.letra(c, it, a, m); if (a < 1 || (i === n - 1 && q < 1)) u = [it.x + it.w * a, it.y + Math.sin(a * 9) * it.tam * 0.25]; } }); return u; }

  MybMotor.registrar("notas", {
    fuentes: [FK, FG],
    dibujar: function (c, e) {
      var A = Z.memo("no" + Z.clave(e, [FK, FG]), function () { return armar(e, c); }), l = lugares(e), W = e.W, H = e.H, t = e.t, col = colores(e), i = e.i, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), her = null, rojo = "#c3283a";
      var z = 1 + 0.05 * Math.sin(Math.min(1, t / 14) * Math.PI) * 0.4; c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
      e.capa("corcho", function (k) { corcho(e, k); });
      /* título: tira grande que se achica y sube */
      var su = T.suave(T.clamp((d1 + 0.05) / 0.6)), P = l.tp, Q = l.ti, bx = A.tp.caja, wp = Math.min(P[2], bx.w + 130), hp = bx.h + 90, by = A.ti.caja, wq = Math.min(Q[2], by.w + 90), hq = Q[3];
      c.save(); c.translate(T.lerp(P[0], Q[0], su), T.lerp(P[1], Q[1], su)); c.rotate(T.lerp(-0.028, -0.008, su)); var en = T.rebote(T.clamp(t / 0.45)); if (i === 0) { c.translate(0, (1 - en) * -60); }
      var ww = T.lerp(wp, wq, su), hh = T.lerp(hp, hq, su); if (su < 0.5) tiraG(c, ww, hh, 0, wp, hp, e.px); else tiraG(c, ww, hh, 0, wq, hq, e.px); var ct = T.mezcla(col[0], "#ffffff", 0.1); cinta(c, -ww / 2 + 14, -hh / 2 + 8, -0.7, ct, T.lerp(150, 96, su)); cinta(c, ww / 2 - 14, -hh / 2 + 8, 0.66, ct, T.lerp(150, 96, su));
      if (su < 0.5) { c.save(); c.scale(ww / wp, ww / wp); var u = escribir(c, A.tp, T.clamp((t - 0.25) / 1.15)); if (u && i === 0) her = [T.lerp(P[0], Q[0], su) + u[0], P[1] + u[1], 0]; c.restore(); var s2 = T.suave((t - 1.45) / 0.35); if (s2 > 0) Z.llenar(c, Z.trazo(Z.curva([-bx.w * 0.42, bx.h / 2 + 22, 0, bx.h / 2 + 12, bx.w * 0.42, bx.h / 2 + 18]), { a: 9, mov: 0.8, s: 4 }), s2, marc(c, rojo)); } else { c.save(); c.scale(ww / wq, ww / wq); escribir(c, A.ti, 1); c.restore(); }
      c.restore();
      /* los tacos sin usar esperan abajo hasta que hacen falta */
      var ba = T.clamp((d1 + 0.02) / 0.4); if (ba < 1) [0, 1, 2].forEach(function (g) { var x = W / 2 + (g - 1) * (e.cuadrado ? 230 : 262), y = (e.vertical ? 1030 : e.cuadrado ? 640 : 742) + (1 - T.rebote(T.clamp((t - 0.1 - g * 0.09) / 0.4))) * 420 + ba * ba * 520, h = 86; c.save(); c.translate(x, y); c.rotate([-0.09, 0.03, 0.1][g]); c.save(); c.shadowColor = "rgba(50,22,2,.55)"; c.shadowBlur = 18; c.shadowOffsetX = 9; c.shadowOffsetY = 14; T.F(c, T.R(-h, -h, h * 2 + 7, h * 2 + 12, 2), T.mezcla(col[g], "#3a2408", 0.3)); c.restore(); for (var j = 6; j > 0; j--) T.F(c, T.R(-h + j * 1.1, -h + j * 1.9, h * 2, h * 2, 1), T.mezcla(col[g], j % 2 ? "#5a3c10" : "#ffffff", 0.2)); T.F(c, T.R(-h, -h, h * 2, h * 2, 1), T.lin(c, 0, -h, 0, h, [T.mezcla(col[g], "#6b4a10", 0.12), col[g], T.mezcla(col[g], "#ffffff", 0.34)])); c.restore(); });
      /* papelitos: caen, se agrupan, y tres pasan adelante */
      var cont = [0, 0, 0], re = 0, ds = [], orden = []; TAREAS.forEach(function (q, n) {
        var g = q[0], j = cont[g]++, el = ELE.indexOf(n), a = l.desp[(n * 4) % 9], b = l.gr[g][j], f = el >= 0 ? l.el[el] : l.re[re++], fs = el >= 0 ? l.es * l.s : l.rs * l.s, t0 = 0.3 + n * 0.27, p0 = T.clamp((d1 - t0) / 0.34); if (i === 0 || p0 <= 0) return;
        var m1 = T.suave(T.clamp((d2 - 0.15 - n * 0.09) / 0.75)), m2 = T.suave(T.clamp((d3 - (el >= 0 ? 0.55 + el * 0.28 : 0.1 + re * 0.05)) / 0.7)), r0 = (T.azar(n + 3) - 0.5) * 0.24, r1 = (T.azar(n + 13) - 0.5) * 0.16, r2 = el >= 0 ? (el - 1) * 0.03 + 0.015 : (T.azar(n + 23) - 0.5) * 0.2;
        var x = T.lerp(T.lerp(a[0], b[0], m1), f[0], m2), y = T.lerp(T.lerp(a[1], b[1], m1), f[1], m2), s = T.lerp(T.lerp(l.s, l.gs || l.s, m1), fs, m2), al = Math.sin(m1 * Math.PI) * 0.7 + Math.sin(m2 * Math.PI) * 0.8, r = T.lerp(T.lerp(r0, r1, m1), r2, m2); y -= al * 40;
        var c0 = p0 * p0, fl = p0 >= 1 ? Math.exp(-(d1 - t0 - 0.34) * 5) * Math.sin((d1 - t0) * 26) : 0; if (p0 < 1) { al = 1 - c0; s *= 1 + 0.7 * (1 - c0); x += (1 - c0) * 160 * (a[0] < W / 2 ? -1 : 1); y += (1 - c0) * 260; r += (1 - c0) * 0.7; } fl += Math.sin(t * 1.4 + n * 2) * 0.035;
        orden.push({ n: n, x: x, y: y, s: s, r: r, al: al, fl: fl, g: g, m1: m1, m2: m2, el: el, p: p0, z: (al > 0.02 ? 10 : 0) + (el >= 0 && m2 > 0 ? 5 : 0) });
      }); orden.sort(function (a, b) { return a.z - b.z || a.n - b.n; });
      /* etiquetas de cada grupo */
      var tag = function (s, x, y, k, r, sz) { if (k <= 0) return; c.save(); c.globalAlpha = Math.min(1, k * 2); c.translate(x, y - (1 - k) * 40); c.rotate(r); T.tipo(c, sz, FG, 400); var w = c.measureText(s).width + sz * 0.9; tiraG(c, w, sz * 1.4, 1, w, sz * 1.4, e.px); c.fillStyle = marc(c, rojo); c.textAlign = "center"; c.textBaseline = "middle"; T.tipo(c, sz, FG, 400); c.fillText(s, 0, 2); c.fillText(s, 0.8, 2); c.restore(); };
      var tz = e.cuadrado ? 40 : 48, fue = 1 - T.suave(d3 / 0.35); if (i >= 2) GRUPOS.forEach(function (s, g) { tag(s, l.et[g][0], l.et[g][1], T.suave((d2 - 1.35 - g * 0.22) / 0.3) * fue, [-0.05, 0.04, -0.03][g], tz); });
      orden.forEach(function (o) { pega(c, papelito(e, o.n, col[o.g]), o.x, o.y, o.s, o.r, Math.max(0, o.al), o.fl); });
      var pin = function (o) { var h = LADO * o.s * 0.5 - 8; return [o.x + Math.sin(o.r) * h, o.y - Math.cos(o.r) * h]; };
      /* hilo rojo entre las chinches de cada grupo */
      if (i >= 2) { [0, 1, 2].forEach(function (g) { var v = orden.filter(function (o) { return o.g === g; }).sort(function (a, b) { return a.n - b.n; }), k = T.clamp((d2 - 1.85 - g * 0.24) / 0.6) * fue; if (v.length === 3 && k > 0) { var a = pin(v[0]), b = pin(v[1]), d = pin(v[2]), f = l.et[g], S = function (p, q) { return [p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 20, q[0], q[1]]; }; hilo(c, Z.curva(S(a, b).concat(S(b, d).slice(2), e.W > e.H ? [] : S(d, [f[0], f[1] - tz * 0.6]).slice(2))), k); } }); }
      orden.forEach(function (o) { var p = pin(o); if (i === 2 || (i === 3 && fue > 0)) chinche(c, p[0], p[1], T.clamp((d2 - 0.88 - o.n * 0.09) / 0.2) * (i === 3 ? fue : 1), rojo); if (o.el >= 0 && i === 3) chinche(c, p[0], p[1] + 4, T.clamp((d3 - 1.35 - o.el * 0.28) / 0.18), rojo, 1.5 * l.s); });
      if (i === 3) { /* las tres quedan unidas y se marcan; el resto espera al costado */
        var tr = orden.filter(function (o) { return o.el >= 0; }).sort(function (a, b) { return a.el - b.el; }), pp = tr.map(pin), kk = T.clamp((d3 - 2.15) / 0.5); hilo(c, Z.curva([pp[0][0], pp[0][1], (pp[0][0] + pp[1][0]) / 2, (pp[0][1] + pp[1][1]) / 2 + 26, pp[1][0], pp[1][1], (pp[1][0] + pp[2][0]) / 2, (pp[1][1] + pp[2][1]) / 2 + 26, pp[2][0], pp[2][1]]), kk); if (kk > 0) tr.forEach(function (o) { var p = pin(o); chinche(c, p[0], p[1] + 4, 1, rojo, 1.5 * l.s); });
        tag("después", l.rt[0], l.rt[1], T.suave((d3 - 1.0) / 0.3), -0.04, tz + 4); var v = T.clamp((d3 - 2.9) / 0.45), o = tr[0]; if (v > 0) { var L = LADO * o.s; Z.llenar(c, Z.trazo(Z.curva([o.x - L * 0.13, o.y + L * 0.66, o.x - L * 0.07, o.y + L * 0.74, o.x - L * 0.01, o.y + L * 0.81, o.x + L * 0.08, o.y + L * 0.68, o.x + L * 0.24, o.y + L * 0.54]), { a: 15 * l.s, mov: 1, s: 5, pres: [0.6, 1, 0.5] }), v, marc(c, rojo)); if (v < 1) her = [o.x + L * T.lerp(-0.13, 0.24, v), o.y + L * (v < 0.35 ? T.lerp(0.66, 0.81, v / 0.35) : T.lerp(0.81, 0.54, (v - 0.35) / 0.65)), 0]; } }
      /* fichas de la leyenda: cada una se pega sobre la anterior */
      for (var n = 1; n <= i; n++) { var dl = e.desde(n), q = T.clamp(dl / 0.32); if (n < i - 1) continue; var qq = q * q, Y = l.ley, wl = Math.min(Y[2], A.ley[n].caja.w + 130); if (H >= W) wl = Y[2]; wl = Math.max(wl, Math.min(Y[2], 640), n > 1 ? Math.min(Y[2], A.ley[n - 1].caja.w + 150) : 0); c.save(); c.translate(Y[0], Y[1] + (1 - qq) * 240); c.rotate([0, -0.012, 0.01, -0.006][n] + (1 - qq) * 0.12); tiraG(c, wl, Y[3], 1, wl, Y[3], e.px); var w = escribir(c, A.ley[n], T.clamp((dl - 0.3) / 0.62)); if (w && n === i) her = [Y[0] + w[0], Y[1] + w[1], 0]; c.restore(); chinche(c, Y[0], Y[1] - Y[3] / 2 + 10, T.clamp((dl - 0.28) / 0.14), "#2f6f9f", 1.1); }
      if (her) fibra(c, her[0], her[1], her[2], e.cuadrado ? 0.72 : 0.9); c.restore();
      var r = Math.max(W, H); c.fillStyle = T.rad(c, W * 0.42, H * 0.36, r * 0.3, r * 0.76, ["rgba(40,16,0,0)", "rgba(40,16,0,.36)"]); c.fillRect(0, 0, W, H);
    }
  });
})();
