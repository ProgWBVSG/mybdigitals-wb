/* Pantalla mágica · ¿Cómo salir de un laberinto? — una sola línea que nunca se corta */
(function () {
  var T = MybMotor.T, FN = "Fredoka";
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
  /* alfabeto de un solo trazo, en una grilla de 4 × 6 (y para arriba). "|" separa trazos: el salto deja una línea finita */
  var ABC = { A: "00 04 26 44 40|02 42", B: "03 33 44 45 36 06 00 30 41 42 33", C: "45 36 16 05 01 10 30 41", D: "00 06 26 44 42 20 00", E: "46 06 00 40|03 33", F: "00 06 46|03 33", G: "45 36 16 05 01 10 30 41 43 23", H: "00 06|03 43|46 40", I: "00 40|20 26|06 46", J: "46 41 30 10 01", K: "00 06|46 03 40", L: "06 00 40", M: "00 06 23 46 40", N: "00 06 40 46", O: "10 01 05 16 36 45 41 30 10", P: "00 06 36 45 44 33 03", Q: "10 01 05 16 36 45 41 30 10|22 40", R: "00 06 36 45 44 33 03|23 40", S: "01 10 30 41 42 33 13 04 05 16 36 45", T: "06 46|26 20", U: "06 01 10 30 41 46", V: "06 20 46", W: "06 10 23 30 46", X: "00 46|06 40", Y: "06 23 46|23 20", Z: "06 46 00 40",
    0: "10 01 05 16 36 45 41 30 10|01 45", 1: "05 16 10|00 20", 2: "05 16 36 45 44 00 40", 3: "05 16 36 45 44 33 13|33 42 41 30 10 01", 4: "30 36 02 42", 5: "46 06 04 34 43 41 30 10 01", 6: "45 36 16 05 01 10 30 41 42 33 03", 7: "06 46 10", 8: "13 04 05 16 36 45 44 33 13 02 01 10 30 41 42 33", 9: "01 10 30 41 45 36 16 05 04 13 43", "¿": "36 35|34 33 13 02 01 10 30 41", "?": "05 16 36 45 44 33 23 22|21 20", "¡": "26 25|24 20", "!": "26 22|21 20", ",": "21 10", ".": "20 21", ":": "20 21|23 24", "-": "13 33", "%": "00 46|06 16 15 05 06|30 40 41 31 30", $: "01 40 43 03 06 46|27 2-" };
  var TIL = { "Á": "A", "É": "E", "Í": "I", "Ó": "O", "Ú": "U", "Ü": "U", "Ñ": "N" };
  function letra(ch, x, y, u) { /* → lista de trazos en unidades de pantalla */
    var b = TIL[ch] || ch, d = ABC[b]; if (!d) return []; if (b === "$") d = "01 40 43 03 06 46";
    var r = d.split("|").map(function (s) { var o = []; s.split(" ").forEach(function (q) { o.push(x + +q[0] * u, y - +q[1] * u); }); return o; }), P = function (l) { r.push(l.map(function (v, i) { return i % 2 ? y - v * u : x + v * u; })); };
    if (ch === "Ñ") P([0.6, 7, 1.5, 7.6, 2.5, 7, 3.4, 7.6]); else if (ch === "Ü") { P([1, 7, 1, 7.5]); P([3, 7, 3, 7.5]); } else if (b !== ch) P([1.6, 6.9, 2.9, 8]); return r;
  }
  /* texto en caja: achica hasta que entra */
  function texto(s, x, y, w, h, cap, centro) {
    s = String(s).toUpperCase(); var u, l, paso; for (cap = cap; cap > 10; cap *= 0.94) { u = cap / 6; var n = Math.floor((w / u + 1.7) / 5.7), a = "", ok = true; l = []; s.split(/\s+/).forEach(function (p) { if (p.length > n) ok = false; if (a && (a + " " + p).length > n) { l.push(a); a = p; } else a = a ? a + " " + p : p; }); l.push(a); paso = cap * 1.62; if (ok && l.length * paso - cap * 0.62 <= h) break; }
    var r = [], y0 = centro ? y + (h - (l.length * paso - cap * 0.62)) / 2 : y; l.forEach(function (t, i) { var lw = t.length * 5.7 * u - 1.7 * u, x0 = centro ? x + (w - lw) / 2 : x; for (var j = 0; j < t.length; j++) letra(t[j], x0 + j * 5.7 * u, y0 + cap + i * paso, u).forEach(function (q) { r.push(q); }); }); return r;
  }

  /* laberinto de N × M sin islas; entrada abajo a la izquierda, salida arriba a la derecha */
  var N = 9, LAB = null;
  function laberinto() {
    if (LAB) return LAB;
    var ab = {}, vis = {}, pila = [[0, N - 1]], D = [[1, 0], [0, 1], [-1, 0], [0, -1]], n = 11, K = function (x, y, i) { return x + "," + y + "," + i; }; vis["0," + (N - 1)] = 1;
    while (pila.length) { var c = pila[pila.length - 1], op = []; D.forEach(function (d, i) { var x = c[0] + d[0], y = c[1] + d[1]; if (x >= 0 && y >= 0 && x < N && y < N && !vis[x + "," + y]) op.push(i); }); if (!op.length) { pila.pop(); continue; } var i = op[Math.floor(T.azar(n++) * op.length)], X = c[0] + D[i][0], Y = c[1] + D[i][1]; ab[K(c[0], c[1], i)] = ab[K(X, Y, (i + 2) % 4)] = 1; vis[X + "," + Y] = 1; pila.push([X, Y]); }
    ab[K(0, N - 1, 2)] = 1; ab[K(N - 1, 0, 0)] = 1;
    /* paredes como grafo de esquinas, recorridas sin levantar la línea */
    var g = {}, une = function (a, b) { (g[a] = g[a] || []).push(b); (g[b] = g[b] || []).push(a); };
    for (var y = 0; y <= N; y++) for (var x = 0; x <= N; x++) { if (x < N && !(y === 0 ? 0 : y === N ? 0 : ab[K(x, y, 3)])) une(x + "," + y, x + 1 + "," + y); if (y < N && !(x === 0 ? ab[K(0, y, 2)] : ab[K(x - 1, y, 0)])) une(x + "," + y, x + "," + (y + 1)); }
    var usado = {}, muros = [], rec = function (a, o) { var q = a.split(","); o.push(+q[0], +q[1]); g[a].slice().sort(function (p, r) { return T.azar(p.length * 3 + p.charCodeAt(0)) - T.azar(r.length * 3 + r.charCodeAt(0)); }).forEach(function (b) { var k = a < b ? a + "|" + b : b + "|" + a; if (usado[k]) return; usado[k] = 1; rec(b, o); o.push(+q[0], +q[1]); }); };
    ["0," + (N - 1), "0," + N].forEach(function (s) { var o = []; rec(s, o); var f = o.length; /* corta el regreso final */ muros.push(o.slice(0, f)); });
    /* mano derecha pegada a la pared */
    var R = 0.27, cx = 0, cy = N - 1, d = 0, cam = [-0.9, N - 1 + 0.5 + R], vuelta = 0;
    while (vuelta++ < 900) { var v = D[d], de = D[(d + 1) % 4]; cam.push(cx + 0.5 + de[0] * R - v[0] * R, cy + 0.5 + de[1] * R - v[1] * R); if (ab[K(cx, cy, (d + 1) % 4)]) { d = (d + 1) % 4; cx += de[0]; cy += de[1]; } else { while (!ab[K(cx, cy, d)]) { v = D[d]; de = D[(d + 1) % 4]; cam.push(cx + 0.5 + de[0] * R + v[0] * R, cy + 0.5 + de[1] * R + v[1] * R); d = (d + 3) % 4; } cx += D[d][0]; cy += D[d][1]; } if (cx >= N) break; }
    cam.push(N + 0.75, 0.5 + R); return (LAB = { muros: muros, camino: cam });
  }

  function lugares(e) {
    if (e.vertical) return { caja: [22, 96, 856, 1390, 90], pan: [82, 300, 736, 960], tit: { x: 450, y: 198, w: 740, h: 130, max: 76 }, per: [[142, 1372, 78], [758, 1372, 78]], lab: [208, 326, 53], ley: [[112, 842, 676, 101], [112, 984, 676, 101], [112, 1126, 676, 101]], cap: 42, zoom: 1.12, grande: 76 };
    if (e.cuadrado) return { caja: [14, 14, 872, 872, 70], pan: [72, 118, 756, 634], tit: { x: 450, y: 68, w: 740, h: 70, max: 56 }, per: [[92, 820, 50], [808, 820, 50]], lab: [112, 230, 43], ley: [[548, 150, 262, 185], [548, 345, 262, 185], [548, 540, 262, 185]], cap: 33, zoom: 1.14, grande: 72 };
    return { caja: [18, 12, 1564, 876, 84], pan: [132, 122, 1336, 640], tit: { x: 800, y: 68, w: 1240, h: 70, max: 64 }, per: [[122, 826, 50], [1478, 826, 50]], lab: [184, 160, 63], ley: [[828, 162, 610, 178], [828, 362, 610, 178], [828, 562, 610, 178]], cap: 45, zoom: 1.17, grande: 96 };
  }
  /* arma la línea: tramos { p, fino } con su tiempo */
  function armar(e) {
    var l = lugares(e), L = [], P = l.pan, cur = [P[0] + 40, P[1] + P[3] - 40], t = 0, tr = function (lista, t0, dur, tira) { /* tira: trazos ya unidos */
      var seg = [], tot = 0; lista.forEach(function (p) { var h = T.largo([cur[0], cur[1], p[0], p[1]]); if (h > 0.5) { seg.push({ p: [cur[0], cur[1], p[0], p[1]], fino: true, w: h * 0.45 }); tot += h * 0.45; } var a = T.largo(p); seg.push({ p: p, w: a + 1, grueso: tira }); tot += a + 1; cur = [p[p.length - 2], p[p.length - 1]]; });
      seg.forEach(function (s) { s.t0 = t0; t0 += dur * s.w / tot; s.t1 = t0; L.push(s); }); };
    var p1 = e.pasos[1].ini, p2 = e.pasos[2].ini, p3 = e.pasos[3].ini, m = Math.min(90, P[2] * 0.08);
    tr(texto(e.titulo, P[0] + m, P[1] + P[3] * 0.1, P[2] - 2 * m, P[3] * 0.74, l.grande, true), 0.1, 1.4); var ab = P[1] + P[3] * 0.9; tr([[P[0] + m, ab, P[0] + P[2] - m, ab]], 1.55, 0.3); L.forEach(function (s) { s.borra = p1 + 0.08; });
    var X = l.lab[0], Y = l.lab[1], C = l.lab[2], g = laberinto(), mm = function (q) { return q.map(function (v, i) { return (i % 2 ? Y : X) + v * C; }); }, ley = function (n, t0, d) { var q = l.ley[n - 1]; tr(texto(e.pasos[n].texto, q[0], q[1], q[2], q[3], l.cap), t0, d); };
    cur = [P[0] + 30, P[1] + 30]; ley(1, p1 + 0.62, 0.75); tr(g.muros.map(mm), p1 + 1.42, 2.1); ley(2, p2 + 0.1, 0.75);
    var ca = mm(g.camino), tot = T.largo(ca), corte = 0, a = 0; for (var i = 2; i < ca.length; i += 2) { a += Math.hypot(ca[i] - ca[i - 2], ca[i + 1] - ca[i - 1]); if (a > tot * 0.66) { corte = i; break; } }
    var bajo = Y + N * C + (P[1] + P[3] - Y - N * C) * 0.5; tr([[X - C * 0.62, bajo, X - C * 0.62, ca[1], ca[0], ca[1]]], p2 + 0.9, 0.18); L[L.length - 1].fino = true;
    tr([ca.slice(0, corte + 2)], p2 + 1.1, 2.6, true); tr([ca.slice(corte)], p3 + 0.02, 1.0, true); var f = [ca[ca.length - 2], ca[ca.length - 1]]; tr([[f[0] - 17, f[1] - 17, f[0], f[1], f[0] - 17, f[1] + 17, f[0], f[1]]], p3 + 1.04, 0.1, true); ley(3, p3 + 1.18, 0.7);
    return L;
  }

  function plastico(e, k, l, rojo) {
    var W = e.W, H = e.H, q = l.caja, P = l.pan, os = function (v) { return T.mezcla(rojo, "#200000", v); }, cl = function (v) { return T.mezcla(rojo, "#ffd9cc", v); };
    k.save(); k.shadowColor = "rgba(0,0,0,.6)"; k.shadowBlur = 50 * e.px; k.shadowOffsetY = 22 * e.px; T.F(k, T.R(q[0], q[1], q[2], q[3], q[4]), rojo); k.restore();
    T.F(k, T.R(q[0], q[1], q[2], q[3], q[4]), T.lin(k, 0, q[1], q[2] * 0.25, q[1] + q[3], [cl(0.26), rojo, os(0.12), os(0.38)]));
    /* canto redondeado: varias vueltas que van de luz a sombra */
    for (var i = 0; i < 9; i++) { var u = i / 8; k.globalAlpha = 0.3; T.S(k, T.R(q[0] + 2 + i * 2.2, q[1] + 2 + i * 2.2, q[2] - 4 - i * 4.4, q[3] - 4 - i * 4.4, q[4] - i * 2), T.lin(k, 0, q[1], 0, q[1] + q[3], [cl(0.75 * (1 - u)), cl(0.1), os(0.3), os(0.75 - u * 0.5)]), 4); } k.globalAlpha = 1;
    /* bisel hacia la pantalla */
    var b = 26; T.F(k, T.R(P[0] - b, P[1] - b, P[2] + b * 2, P[3] + b * 2, 46), T.lin(k, 0, P[1] - b, 0, P[1] + P[3] + b, [os(0.62), os(0.42), rojo, cl(0.4)])); T.S(k, T.R(P[0] - b, P[1] - b, P[2] + b * 2, P[3] + b * 2, 46), T.lin(k, 0, P[1], 0, P[1] + P[3] + b, [os(0.72), rojo, cl(0.65)]), 3);
    /* brillo de ventana sobre el plástico y rayitas de uso */
    k.save(); k.beginPath(); T.R(q[0], q[1], q[2], q[3], q[4])(k); k.clip(); k.globalCompositeOperation = "screen"; k.filter = "blur(" + 5 * e.px + "px)"; T.F(k, T.R(q[0] + 40, q[1] + 11, q[2] * 0.62, 9, 5), "rgba(255,225,215,.8)"); T.F(k, T.R(q[0] + 10, q[1] + 60, 8, q[3] * 0.4, 5), "rgba(255,215,205,.55)"); k.filter = "none"; k.globalCompositeOperation = "source-over"; for (i = 0; i < 60; i++) { var x = q[0] + T.azar(i) * q[2], y = T.azar(i + 70) > 0.5 ? q[1] + T.azar(i + 5) * 90 : q[1] + q[3] - T.azar(i + 5) * 100, a = T.azar(i + 9) * 3; k.globalAlpha = 0.16; k.strokeStyle = i % 2 ? "#ffd8d0" : "#4a0000"; k.lineWidth = 1; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 20); k.stroke(); } k.restore();
    k.save(); k.globalCompositeOperation = "destination-out"; T.F(k, T.R(P[0], P[1], P[2], P[3], 30), "#000"); k.restore();
  }
  function polvo(k, w, h, px) { /* aluminio gris, con grano y nubes */
    var n = 256, z = T.lienzo(n, n), x = z.getContext("2d"), d = x.createImageData(n, n), a = Z.G(n, 0, 3), b = Z.G(n, 1, 4), g = Z.G(n, 20, 6); for (var i = 0; i < n * n; i++) { var v = 194 + (a[i] - 0.5) * 34 + (b[i] - 0.5) * 34 + (g[i] - 0.5) * 26; d.data[i * 4] = v; d.data[i * 4 + 1] = v - 1; d.data[i * 4 + 2] = v - 9; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); k.fillStyle = k.createPattern(z, "repeat"); k.fillRect(0, 0, w, h);
    for (i = 0; i < 26; i++) { var X = T.azar(i) * w, Y = T.azar(i + 30) * h, r = (90 + T.azar(i + 60) * 200) * px; T.F(k, T.E(X, Y, r * 1.6, r * 0.7, -0.5), T.rad(k, X, Y, 0, r * 1.4, [i % 2 ? "rgba(255,255,248,.13)" : "rgba(70,70,64,.09)", "rgba(150,150,140,0)"])); }
  }
  function perilla(c, x, y, r, a) {
    c.save(); c.translate(x, y); T.F(c, T.C(5, 12, r * 1.05), "rgba(40,0,0,.45)"); T.F(c, T.C(2, 5, r * 1.03), "rgba(60,0,0,.5)");
    var n = 30, p = []; for (var i = 0; i < n * 2; i++) { var u = a + i / n * Math.PI, R = r * (i % 2 ? 0.95 : 1.02); p.push(Math.cos(u) * R, Math.sin(u) * R); } T.F(c, T.P(p), T.lin(c, -r, -r, r, r, ["#ffffff", "#e9e6dd", "#a9a599"]));
    for (i = 0; i < n; i++) { u = a + (i + 0.25) / n * T.TAU; c.globalAlpha = 0.5; T.L(c, [Math.cos(u) * r * 0.86, Math.sin(u) * r * 0.86, Math.cos(u) * r * 0.99, Math.sin(u) * r * 0.99], "#8f8b80", 2); } c.globalAlpha = 1;
    T.F(c, T.C(0, 0, r * 0.8), T.lin(c, -r * 0.6, -r * 0.7, r * 0.6, r * 0.7, ["#fffffd", "#f3f0e8", "#cfcbbf"])); T.S(c, T.C(0, 0, r * 0.8), "rgba(120,115,100,.4)", 2); T.F(c, T.C(0, 0, r * 0.62), T.lin(c, -r * 0.5, -r * 0.5, r * 0.5, r * 0.6, ["#dedbd1", "#f6f4ed", "#ffffff"]));
    T.F(c, T.C(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.09), "#b9b5a9"); T.F(c, T.E(-r * 0.36, -r * 0.42, r * 0.22, r * 0.1, -0.7), "rgba(255,255,255,.95)"); c.restore();
  }

  MybMotor.registrar("pantalla-magica", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var l = lugares(e), t = e.t, W = e.W, H = e.H, P = l.pan, rojo = T.aHex(e.ac("#c8211f")), L = Z.memo("m" + Z.clave(e, [FN]), function () { return armar(e); });
      var d1 = e.desde(1), d3 = e.desde(3), fin = e.pasos[3].dur, s1 = d1 > 0 && d1 < 0.55 ? Math.sin(d1 / 0.55 * Math.PI) : 0, s2 = d3 > fin - 0.75 ? Math.min(1, (d3 - fin + 0.75) / 0.15) : 0, sac = Math.max(s1, s2), bor = s2 ? T.clamp((d3 - fin + 0.68) / 0.55) : 0, bo1 = T.clamp((d1 - 0.05) / 0.42);
      /* mesa oscura de madera pintada */
      e.capa("mesa", function (k) { k.fillStyle = T.rad(k, W * 0.4, H * 0.3, 60, Math.max(W, H) * 0.8, ["#3f6f73", "#28494f", "#142a30"]); k.fillRect(0, 0, W, H); for (var i = 0; i < 90; i++) { k.globalAlpha = 0.05; Z.llenar(k, Z.trazo([-20, T.azar(i) * H, W + 20, T.azar(i) * H + (T.azar(i + 4) - 0.5) * 20], { a: 4 + T.azar(i + 8) * 8, paso: 50, s: i + 1, mov: 6 }), 1, i % 2 ? "#0a1a1e" : "#7fb0b0"); } });
      var z = T.lerp(l.zoom, 1, T.suave(d1 / 0.6)); c.save(); c.translate(W / 2 + Math.sin(t * 41) * 24 * sac, (e.vertical ? 780 : P[1] + P[3] / 2) + Math.cos(t * 47) * 17 * sac); c.rotate(Math.sin(t * 36) * 0.03 * sac + 0.002 * Math.sin(t)); c.scale(z, z); c.translate(-W / 2, -(e.vertical ? 780 : P[1] + P[3] / 2));
      var pw = Math.round(P[2] * e.px * 1.1), ph = Math.round(P[3] * e.px * 1.1); c.drawImage(T.hacer("pm-polvo", pw, ph, function (k, w, h) { polvo(k, w, h, e.px); }), P[0], P[1], P[2], P[3]);
      /* la línea: surco oscuro con un filo claro */
      var pen = [P[0] + 40, P[1] + P[3] - 40], cam = [new Path2D(), new Path2D(), new Path2D()], viva = false;
      L.forEach(function (s) {
        if (t < s.t0 || (s.borra && t > s.borra + 0.42)) return; var q = T.clamp((t - s.t0) / Math.max(1e-4, s.t1 - s.t0)), p = s.p, o = cam[s.fino ? 0 : s.grueso ? 2 : 1], m = q >= 1 ? 1e9 : T.largo(p) * q, a = 0; o.moveTo(p[0], p[1]); pen = [p[0], p[1]];
        for (var i = 2; i < p.length; i += 2) { var h = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (a + h > m) { var f = (m - a) / h; pen = [T.lerp(p[i - 2], p[i], f), T.lerp(p[i - 1], p[i + 1], f)]; o.lineTo(pen[0], pen[1]); break; } a += h; o.lineTo(p[i], p[i + 1]); pen = [p[i], p[i + 1]]; } if (q < 1) viva = true;
      });
      c.save(); c.beginPath(); T.R(P[0], P[1], P[2], P[3], 30)(c); c.clip(); c.lineCap = "round"; c.lineJoin = "round"; var g = d1 < 0.5 ? (e.vertical || e.cuadrado ? 9 : 11) : e.cuadrado ? 4.8 : 6.6;
      [[0, 1.6, 0.28], [1, g, 0.95], [2, g * 1.35, 1]].forEach(function (q) { c.globalAlpha = q[2] * 0.75; c.strokeStyle = "#f3f1e8"; c.lineWidth = q[1]; c.save(); c.translate(1.8, 2); c.stroke(cam[q[0]]); c.restore(); c.globalAlpha = q[2]; c.strokeStyle = q[0] === 2 ? "#1f2122" : "#3b3e3f"; c.lineWidth = q[1]; c.stroke(cam[q[0]]); }); c.globalAlpha = 1;
      if (viva) { T.F(c, T.C(pen[0], pen[1], g * 1.5), "#17191a"); T.F(c, T.C(pen[0] - g * 0.4, pen[1] - g * 0.4, g * 0.45), "rgba(255,255,255,.8)"); }
      /* sacudida: el polvo vuelve a tapar la línea */
      var tapa = d1 > 0 && d1 < 0.5 ? bo1 : bor; if (tapa > 0) { var cv = T.tela("pm-tapa", pw / 2, ph / 2), k = cv.getContext("2d"); for (var i = 0; i < 150; i++) { var b = T.clamp(tapa * 1.9 - T.azar(i) * 0.9); if (b <= 0) continue; var X = T.azar(i + 200) * cv.width, Y = (T.azar(i + 400) + 0.06 * Math.sin(t * 40 + i)) * cv.height, r = cv.height * (0.1 + 0.13 * b); k.fillStyle = T.rad(k, X, Y, 0, r, ["rgba(0,0,0," + b + ")", "rgba(0,0,0," + b * 0.8 + ")", "rgba(0,0,0,0)"]); k.fillRect(X - r, Y - r, r * 2, r * 2); } k.globalCompositeOperation = "source-in"; k.drawImage(T.hacer("pm-polvo", pw, ph, function (q, w, h) { polvo(q, w, h, e.px); }), 0, 0, cv.width, cv.height); c.drawImage(cv, P[0], P[1], P[2], P[3]); if (sac > 0) for (i = 0; i < 240; i++) { c.fillStyle = i % 3 ? "rgba(90,92,90,.75)" : "rgba(255,255,250,.9)"; c.fillRect(P[0] + ((T.azar(i) + Math.sin(t * 30 + i) * 0.02) % 1) * P[2], P[1] + ((T.azar(i + 500) + t * (1 + T.azar(i))) % 1) * P[3], 3.4, 3.4); } }
      /* sombra del marco sobre la pantalla y vidrio */
      c.drawImage(T.hacer("pm-vidrio", pw, ph, function (k, w, h) { var s = w / P[2]; k.scale(s, s); k.shadowColor = "rgba(20,10,8,.8)"; k.shadowBlur = 26 * s; k.shadowOffsetX = 7 * s; k.shadowOffsetY = 13 * s; k.fillStyle = "#1a0504"; k.beginPath(); k.rect(-80, -80, P[2] + 160, P[3] + 160); k.roundRect(0, 0, P[2], P[3], 30); k.fill("evenodd"); k.shadowColor = "transparent"; k.globalCompositeOperation = "destination-over"; T.F(k, T.P([P[2] * 0.62, 0, P[2] * 0.8, 0, P[2] * 0.42, P[3], P[2] * 0.24, P[3]]), "rgba(255,255,255,.1)"); T.F(k, T.P([P[2] * 0.84, 0, P[2] * 0.88, 0, P[2] * 0.5, P[3], P[2] * 0.46, P[3]]), "rgba(255,255,255,.08)"); }), P[0], P[1], P[2], P[3]);
      c.restore();
      e.capa("marco", function (k) { plastico(e, k, l, rojo); });
      /* título en relieve sobre el plástico */
      if (d1 > -0.2) { var o = Object.assign({ fuente: FN, peso: 600, inter: 1 }, l.tit); T.frase(c, e.titulo, Object.assign({}, o, { x: o.x + 2, y: o.y + 4, color: "rgba(50,0,0,.55)" })); T.frase(c, e.titulo, Object.assign({}, o, { color: "#fff3d6" })); T.frase(c, e.titulo, Object.assign({}, o, { x: o.x - 0.8, y: o.y - 1.4, color: "rgba(255,255,255,.55)" })); T.frase(c, e.titulo, Object.assign({}, o, { color: "#fbe9c0" })); }
      perilla(c, l.per[0][0], l.per[0][1], l.per[0][2], (pen[0] - P[0]) / 60); perilla(c, l.per[1][0], l.per[1][1], l.per[1][2], (pen[1] - P[1]) / 60);
      c.restore();
    }
  });
})();
