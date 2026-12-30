/* Pizarrón y tiza · ¿Por qué flota un barco? */
(function () {
  var T = MybMotor.T, FC = "Cabin Sketch", FP = "Patrick Hand";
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
  var BLANCO = "#f4f1e6", CELESTE = "#8fd3ff";
  /* la tiza sólo agarra en los picos del pizarrón */
  function tiza(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 3, 9), d = Z.G(256, 0, 2); return Z.tinta(c, col, "z", function (i) { var v = a[i] * 0.6 + b[i] * 0.4; return T.clamp((v - 0.34) / 0.13) * (0.8 + 0.2 * d[i]); }, 1.25); }
  function polvo(c, col) { var a = Z.G(256, 1, 5), b = Z.G(256, 8, 4); return Z.tinta(c, col, "p", function (i) { return T.clamp((a[i] * 0.7 + b[i] * 0.3 - 0.52) / 0.2) * 0.5; }, 1.25); }
  function tz(k, it, q, col, dx, dy) { if (it.ancha) { Z.llenar(k, it, q, polvo(k, col), 1, dx, dy); return; } Z.llenar(k, it, q, polvo(k, col), 1.7, dx, dy); Z.llenar(k, it, q, tiza(k, col), 1, dx, dy); }
  function pinta(k, it, q) {
    if (it.tipo === "b") { k.globalCompositeOperation = "destination-out"; k.globalAlpha = 0.93; Z.llenar(k, it, q, "#000"); k.globalCompositeOperation = "source-over"; k.globalAlpha = 0.16; Z.llenar(k, it, q, polvo(k, BLANCO), 1.1); return; }
    if (it.tipo === "l") { Z.letra(k, it, q, tiza(k, it.c)); if (it.f === FP) Z.letra(k, it, q, tiza(k, it.c), it.tam * 0.022, 0.6); k.globalAlpha = 0.5; Z.letra(k, it, q, polvo(k, it.c), 1.5, 1.5); return; }
    tz(k, it, q, it.c);
  }
  function lugares(e) {
    if (e.vertical) return { tit: { x: 450, y: 225, w: 780, h: 200, max: 96 }, esc: [450, 770, 0.92], ley: { x: 450, y: 1258, w: 770, h: 220, max: 82 } };
    if (e.cuadrado) return { tit: { x: 450, y: 118, w: 800, h: 170, max: 86 }, esc: [450, 482, 0.68], ley: { x: 450, y: 752, w: 790, h: 130, max: 64 } };
    return { tit: { x: 340, y: 215, w: 500, h: 310, max: 104, izq: 1 }, esc: [1075, 468, 1.02], ley: { x: 340, y: 575, w: 490, h: 330, max: 78, izq: 1 } };
  }

  /* ── dibujos, en coordenadas propias (la línea de agua está en y = 0) ── */
  var tr = function (p, o, cur) { return Z.trazo(cur ? Z.curva(p, cur === 2) : p, Object.assign({ a: 7, mov: 1.8 }, o)); };
  var rayas = function (x0, y0, x1, y1, n, a, o) { var h = []; for (var i = 0; i < n; i++) { var y = T.lerp(y0, y1, (i + 0.5) / n); h.push(i % 2 ? x1 : x0, y - 3, i % 2 ? x0 : x1, y + 3); } return tr(h, Object.assign({ a: a, ancha: 1, mov: 4 }, o)); };
  var BARCO = null, MAR = null;
  function barco() {
    if (BARCO) return BARCO;
    return (BARCO = [
      tr([-215, -62, -232, -62, -196, 44, -178, 84, -150, 92, 128, 92, 160, 82, 196, 20, 250, -84, 178, -64, -20, -58, -215, -62], { a: 9 }, 1), rayas(-196, -38, 200, 78, 7, 26, {}), tr([-214, 6, 198, 6], { a: 6 }),
      tr([-150, -62, -146, -128, 60, -128, 72, -62], {}), tr([-120, -128, -116, -178, 6, -178, 14, -128], {}), tr([-84, -178, -78, -252, -34, -252, -30, -178], { a: 8 }), tr([-82, -226, -32, -226], { a: 11, c: "am" }),
      tr(T.pCirculo(-112, -95, 14, 14, 18), { a: 5 }), tr(T.pCirculo(-62, -95, 14, 14, 18), { a: 5 }), tr(T.pCirculo(-12, -95, 14, 14, 18), { a: 5 }), tr(T.pCirculo(38, -95, 14, 14, 18), { a: 5 }), tr([-100, -160, -100, -144, -10, -144, -8, -160, -100, -160], { a: 5 }), tr([150, -64, 150, -176, 152, -176, 206, -150, 152, -130], { a: 6, c: "am" })]);
  }
  var olas = function (x0, x1, y, fase, amp) { var p = []; for (var x = x0; x <= x1 + 1; x += 14) p.push(x, y + Math.sin(x * 0.045 + fase) * amp); return p; };
  function flecha(x, y, dx, dy, a, s) { var L = Math.hypot(dx, dy), g = Math.atan2(dy, dx), r = Math.min(34, L * 0.6); return [tr([x, y, x + dx, y + dy], { a: a, s: s }), tr([x + dx + Math.cos(g + 2.55) * r, y + dy + Math.sin(g + 2.55) * r, x + dx, y + dy, x + dx + Math.cos(g - 2.55) * r, y + dy + Math.sin(g - 2.55) * r], { a: a, s: s + 3 })]; }

  function armar(e, c) {
    var l = lugares(e), g = Z.guion(), AM = e.ac("#ffd873"), al = function (o) { return o.izq ? "left" : "center"; };
    var ti = Z.frase(c, e.titulo, Object.assign({ fuente: FC, color: BLANCO, inter: 1.02, alinear: al(l.tit) }, l.tit)); g.a(0.1).lote(ti.its, 1.05);
    var b = ti.caja; g.mas(tr([b.x, b.y + b.h + 12, b.x + b.w * 0.5, b.y + b.h + 7, b.x + b.w, b.y + b.h + 11], { c: AM, a: 9 }, 1), 0.22);
    [1, 2, 3].forEach(function (n) {
      var t = e.pasos[n].ini, o = Object.assign({ fuente: FP, peso: 400, color: AM, inter: 1.06, alinear: al(l.ley), baila: 1.6 }, l.ley); g.a(t + 0.05);
      if (n > 1) { var q = Z.frase(c, e.pasos[n - 1].texto, o).caja, z = [], m = q.lineas.length; for (var j = 0; j < m; j++) { var y = q.y + q.h * (j + 0.5) / m, A = q.x - 20, D = q.x + q.w + 20; z.push(j % 2 ? D : A, y, j % 2 ? A : D, y); } var bo = Z.trazo(Z.curva(z, false, 20), { a: q.h / m * 1.35, mov: 4, pres: [1, 1, 1], paso: 18 }); bo.tipo = "b"; bo.mano = false; g.mas(bo, 0.38, 0.05); }
      g.lote(Z.frase(c, e.pasos[n].texto, o).its, 0.75);
    });
    return g.listo();
  }

  function tablero(e, k) {
    var W = e.W, H = e.H; k.fillStyle = T.lin(k, 0, 0, W, H, ["#2f5649", "#24443a", "#1d3a31"]); k.fillRect(0, 0, W, H);
    /* veladuras de borrador, una encima de otra */
    k.save(); k.filter = "blur(" + 7 * e.px + "px)";
    for (var i = 0; i < 34; i++) { var x = T.azar(i) * W, y = T.azar(i + 50) * H, r = 120 + T.azar(i + 9) * 200, a0 = T.azar(i + 3) * 6; k.globalAlpha = 0.035; Z.llenar(k, Z.trazo(Z.curva([x - r, y, x - r * 0.3, y - r * 0.4, x + r * 0.4, y - r * 0.1, x + r, y - r * 0.5 * Math.sin(a0), x + r * 0.5, y + r * 0.4, x - r * 0.6, y + r * 0.3]), { a: 74, mov: 6, s: i + 2, paso: 20 }), 1, polvo(k, "#e6f0e2")); Z.llenar(k, Z.trazo([x, y, x + r, y + 20], { a: 60, s: i + 5, paso: 20 }), 1, "#dfeadd"); }
    k.restore();
    /* clase anterior mal borrada */
    k.save(); k.globalAlpha = 0.07; [[0.2, 0.86], [0.86, 0.72]].forEach(function (q) { tz(k, tr(T.pCirculo(W * q[0], H * q[1], 70, 70, 30), { a: 6 }), 1, BLANCO); tz(k, tr([W * q[0], H * q[1], W * q[0] + 70, H * q[1]], { a: 6 }), 1, BLANCO); }); k.restore();
    k.fillStyle = T.rad(k, W * 0.45, H * 0.4, Math.min(W, H) * 0.35, Math.max(W, H) * 0.72, ["rgba(5,20,14,0)", "rgba(5,20,14,.5)"]); k.fillRect(0, 0, W, H);
    /* marco de madera con vetas y repisa con tizas */
    var m = 30, r = 54, tabla = function (x, y, w, h, hor) {
      k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); k.fillStyle = hor ? T.lin(k, 0, y, 0, y + h, ["#a9743f", "#8a5729", "#5e3817"]) : T.lin(k, x, 0, x + w, 0, ["#a9743f", "#8a5729", "#5e3817"]); k.fillRect(x, y, w, h);
      for (var i = 0; i < 9; i++) { var u = (i + T.azar(i + w)) / 9, p = []; for (var j = 0; j <= 30; j++) { var s = j / 30; if (hor) p.push(x + w * s, y + h * u + (T.ruido(s * 9, i) - 0.5) * 9); else p.push(x + w * u + (T.ruido(s * 9, i) - 0.5) * 9, y + h * s); } k.globalAlpha = 0.28; k.lineWidth = 1.2 + T.azar(i) * 1.8; k.strokeStyle = i % 3 ? "#4a2a10" : "#d59a5c"; if (T.trazar(k, p, 1)) k.stroke(); }
      k.restore();
    };
    k.shadowColor = "rgba(0,0,0,.6)"; k.shadowBlur = 22 * e.px; k.shadowOffsetY = 8 * e.px; T.F(k, function (q) { q.rect(-60, -60, W + 120, H + 120); q.rect(W - m, m, -(W - 2 * m), H - m - r); }, "#6e4520"); k.shadowColor = "transparent"; k.shadowBlur = 0; k.shadowOffsetY = 0;
    tabla(0, 0, m, H); tabla(W - m, 0, m, H); tabla(0, 0, W, m, 1); tabla(0, H - r, W, r, 1); k.fillStyle = "rgba(255,225,180,.35)"; k.fillRect(0, H - r, W, 3); k.fillStyle = "rgba(30,14,4,.55)"; k.fillRect(0, H - r + 15, W, 4);
    k.globalAlpha = 0.35; Z.llenar(k, Z.trazo([W * 0.08, H - r + 9, W * 0.92, H - r + 8], { a: 13, paso: 20 }), 1, polvo(k, BLANCO)); k.globalAlpha = 1;
    [[0, BLANCO, 62], [80, "#ff9fae", 44], [142, e.ac("#ffd873"), 70], [230, CELESTE, 38]].forEach(function (q) { barra(k, W * 0.64 + q[0], H - r + 4, q[2], q[1], 0); });
  }
  function barra(k, x, y, L, col, a) { col = T.aHex(col); k.save(); k.translate(x, y); k.rotate(a); T.F(k, T.R(3, -4, L, 17, 5), "rgba(0,0,0,.4)"); T.F(k, T.R(0, -9, L, 17, 4), T.lin(k, 0, -9, 0, 8, [T.mezcla(col, "#ffffff", 0.5), col, T.mezcla(col, "#1a2a22", 0.45)])); T.F(k, T.E(L - 2, -0.5, 4, 8), T.mezcla(col, "#1a2a22", 0.18)); k.restore(); }

  /* la escena se vuelve a dibujar cuadro a cuadro, como tiza animada */
  function escena(k, e, AM) {
    var t = Math.floor(e.t * 12) / 12, d = function (n) { return t - e.pasos[n].ini; }, K = function (n, dur, es) { return T.clamp((d(n) - (es || 0)) / dur); }, fase = t * 1.6;
    var baja = T.suave(K(1, 1.2, 0.5)), hun = baja + Math.sin(Math.max(0, d(1) - 1.7) * 3) * 0.03 * T.clamp(d(1) - 1.7), dy = T.lerp(-116, 0, hun) + Math.sin(t * 1.7) * 3, nivel = -26 * T.suave(K(1, 1.2, 0.7)), dib = K(0, 1.1, 0.5), kmar = K(0, 0.7, 0.2);
    /* mar */
    if (!MAR) { MAR = []; for (var i = 0; i < 9; i++) MAR.push(tr([-440 + T.azar(i) * 40, 46 + i * 27, 440 - T.azar(i + 9) * 40, 40 + i * 27], { a: 34, ancha: 1, mov: 5 })); }
    k.save(); k.beginPath(); k.rect(-500, nivel, 1000, 400); k.clip(); k.globalAlpha = 0.62; MAR.forEach(function (m, i) { var q = T.clamp(kmar * 2 - i * 0.1); if (q > 0) tz(k, m, q, CELESTE, 0, nivel); }); k.restore();
    var corte = dy + 92 > nivel; /* el casco corta la línea de agua */
    [[-440, corte ? -213 : 0], [corte ? 215 : 0, 440]].forEach(function (q, i) { var u = T.clamp(kmar * 1.6 - i * 0.6); if (u > 0) tz(k, tr(olas(q[0], q[1], nivel, fase, 5), { a: 9, s: 4 + i }), u, CELESTE); });
    if (nivel < -6) for (var j = 0; j < 8; j++) { var x = 268 + j * 22; tz(k, tr([x, 2, x + 11, 2], { a: 5, s: j + 2 }), 1, BLANCO); tz(k, tr([-x, 2, -x - 11, 2], { a: 5, s: j + 2 }), 1, BLANCO); }
    /* tapa el mar detrás del casco y dibuja el barco */
    var bs = barco(), tot = bs.length; if (dib > 0.3) { k.save(); k.globalCompositeOperation = "destination-out"; k.globalAlpha = 0.86; T.F(k, T.P([-226, -58 + dy, -196, 44 + dy, -178, 84 + dy, -150, 92 + dy, 128, 92 + dy, 160, 82 + dy, 196, 20 + dy, 246, -80 + dy]), "#000"); k.restore(); }
    bs.forEach(function (b, i) { var q = T.clamp(dib * tot * 0.62 - i * 0.55); if (q > 0) { k.globalAlpha = b.ancha ? 0.8 : 1; tz(k, b, q, b.c === "am" ? AM : BLANCO, 0, dy); } }); k.globalAlpha = 1;
    for (var h = 0; h < 3; h++) { var u2 = (t * 0.5 + h / 3) % 1; if (dib >= 1) { k.globalAlpha = 0.7 * (1 - u2); tz(k, tr(Z.curva(T.pCirculo(-56 - u2 * 70, -275 - u2 * 40, 12 + u2 * 22, 10 + u2 * 15, 9)), { a: 6, s: h + 2 }), 1, BLANCO, 0, dy); } } k.globalAlpha = 1;
    /* agua corrida a los costados */
    var em = T.suave(K(1, 0.9, 0.75)), pul = 1 + 0.08 * Math.sin(t * 6), an = 1 - 0.75 * K(2, 0.5);
    if (em > 0) { k.globalAlpha = an; [-1, 1].forEach(function (s) { [[212, 52, 96, 6], [196, 108, 120, 26]].forEach(function (f, i) { flecha(s * f[0], f[1], s * f[2] * em * pul, f[3] * em, 10, i + 3).forEach(function (q) { tz(k, q, 1, BLANCO); }); }); flecha(s * 395, 34, 0, -92 * em * pul, 10, 9).forEach(function (q) { tz(k, q, 1, BLANCO); }); }); k.globalAlpha = 1; }
    /* peso y empuje */
    var pe = T.suave(K(1, 0.5, 2.0)); if (pe > 0) { flecha(105, -245, 0, 100 * pe, 13, 5).forEach(function (q) { tz(k, q, 1, AM); }); rotulo(k, "peso", 105, -278, 48, AM, pe); }
    var eu = T.suave(K(2, 1.1, 0.5)); if (eu > 0) { [-120, -40, 40, 118].forEach(function (x, i) { var u = T.clamp(eu * 1.6 - i * 0.18); if (u > 0) flecha(x, 226, 0, -114 * u * (1 + 0.06 * Math.sin(t * 7 + i)), 14, i + 6).forEach(function (q) { tz(k, q, 1, "#c4eaff"); }); }); rotulo(k, "empuje del agua", 0, 268, 48, "#c4eaff", T.clamp(eu * 2 - 1)); }
  }
  function rotulo(k, s, x, y, tam, col, q) { if (q <= 0) return; T.tipo(k, tam, FP, 400); k.textAlign = "center"; k.textBaseline = "middle"; k.globalAlpha = q; k.fillStyle = tiza(k, col); k.fillText(s, x, y); k.fillText(s, x + 1.2, y); k.fillStyle = polvo(k, col); k.fillText(s, x + 1, y + 1); k.globalAlpha = 1; }

  /* balanza: se vierte agua hasta que pesa lo mismo que el barco */
  var POSTE = null;
  function balanza(k, e, AM) {
    var t = Math.floor(e.t * 12) / 12, d = t - e.pasos[3].ini, D = function (es, du) { return T.clamp((d - es) / du); }, q = D(0.5, 0.75), lle = T.suave(D(1.15, 1.3)), osc = d > 2.45 ? Math.sin((d - 2.45) * 7) * 0.05 * Math.exp(-(d - 2.45) * 2.4) : 0, a = -0.2 * (1 - lle) - osc;
    if (!POSTE) POSTE = [tr([0, -170, 0, 210], { a: 14 }), tr([-130, 222, -70, 206, 70, 206, 130, 222, -130, 222], { a: 9 }), rayas(-112, 210, 112, 220, 2, 12, {}), tr(T.pCirculo(0, -186, 17, 17, 20), { a: 9 })];
    POSTE.forEach(function (p, i) { var u = T.clamp(q * 3 - i * 0.5); if (u > 0) tz(k, p, u, BLANCO); });
    var bx = 265, cx = Math.cos(a) * bx, sy = Math.sin(a) * bx, vb = T.clamp(q * 2 - 0.5); if (vb > 0) tz(k, tr([-cx, -170 - sy, 0, -176, cx, -170 + sy], { a: 13, s: 3 }), vb, AM);
    [-1, 1].forEach(function (s, i) {
      var x = s * cx, y = -170 + s * sy, w = 128, p = y + 205, v = T.clamp(q * 2 - 0.9), z = T.clamp(q * 2 - 1); if (v <= 0) return;
      tz(k, tr([x - w, p, x, y, x + w, p], { a: 5, s: 6 + i }), v, BLANCO); tz(k, tr([x - w - 10, p, x - w * 0.7, p + 30, x + w * 0.7, p + 30, x + w + 10, p, x - w - 10, p], { a: 9, s: 8 + i }), v, BLANCO);
      if (s < 0) { if (z > 0) { k.save(); k.translate(x, p - 42); k.scale(0.42, 0.42); k.globalAlpha = z; barco().forEach(function (b) { Z.llenar(k, b, 1, tiza(k, b.c === "am" ? AM : BLANCO), b.ancha ? 0.5 : 1.7); }); k.restore(); } rotulo(k, "el barco", x, p + 66, 46, BLANCO, z); }
      else {
        var al = 90 * lle; tz(k, tr([x - 92, p - 100, x - 88, p - 6, x + 88, p - 6, x + 92, p - 100], { a: 7, s: 7 }), v, BLANCO);
        if (lle > 0) { k.save(); k.globalAlpha = 0.9; for (var n = 0; n < Math.ceil(al / 17); n++) tz(k, tr([x - 78, p - 16 - n * 16, x + 78, p - 18 - n * 16], { a: 22, ancha: 1, s: n + 4 }), 1, CELESTE); k.restore(); tz(k, tr(olas(x - 82, x + 82, p - 10 - al, t * 5, 4), { a: 8, s: 4 }), 1, CELESTE); if (lle < 0.98) tz(k, tr(Z.curva([x + 66, -330, x + 24, -300, x + 6, -200, x + 4, p - 12 - al]), { a: 13, s: Math.floor(t * 12) % 7 + 1 }), 1, CELESTE); }
        rotulo(k, "el agua que corrió", x + 10, p + 66, 46, CELESTE, z);
      }
    });
    var ig = T.rebote(D(2.6, 0.35)); if (ig > 0) { k.save(); k.translate(0, -262); k.scale(ig, ig); tz(k, tr([-40, -16, 40, -18], { a: 13, s: 2 }), 1, AM); tz(k, tr([-40, 16, 40, 14], { a: 13, s: 5 }), 1, AM); k.restore(); }
  }
  function borrador(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(-0.12); c.scale(s, s); T.F(c, T.R(-88, -30, 190, 84, 8), "rgba(0,0,0,.3)"); T.F(c, T.R(-92, -30, 184, 72, 6), T.lin(c, 0, 0, 0, 42, ["#d9d4c4", "#8d8a7e"])); T.F(c, T.R(-92, -42, 184, 62, 8), T.lin(c, 0, -42, 0, 20, ["#c08a4e", "#93602f", "#6b4019"])); for (var i = 0; i < 5; i++) T.L(c, [-84, -34 + i * 11, 0, -30 + i * 11, 84, -35 + i * 11], "rgba(60,30,8,.3)", 1.5); c.restore(); }

  MybMotor.registrar("tiza", {
    fuentes: [FC, FP],
    dibujar: function (c, e) {
      var its = Z.memo("z" + Z.clave(e, [FC, FP]), function () { return armar(e, c); }), l = lugares(e), t = e.t, AM = e.ac("#ffd873"), d3 = e.desde(3), s = l.esc[2];
      e.capa("fondo", function (k) { tablero(e, k); });
      /* escena del barco; el borrador se la lleva en tres pasadas */
      var bor = T.clamp((d3 - 0.02) / 0.6), W = e.W, H = e.H, cv = T.tela("tiza", W * e.px, H * e.px), k = cv.getContext("2d"), pas = null; k.lineCap = "round";
      if (bor < 1) { k.setTransform(e.px * s, 0, 0, e.px * s, l.esc[0] * e.px, l.esc[1] * e.px); escena(k, e, AM); }
      if (bor > 0 && bor < 1) { pas = Z.trazo(Z.curva([-470, -250, 440, -230, 470, -120, -430, -60, -470, 40, 440, 90, 470, 190, -470, 250], false, 30), { a: 190, mov: 4, pres: [1, 1, 1], paso: 26, s: 3 }); k.globalCompositeOperation = "destination-out"; k.globalAlpha = 0.94; Z.llenar(k, pas, bor, "#000"); k.globalCompositeOperation = "source-over"; k.globalAlpha = 1; }
      if (d3 > 0.45) { k.setTransform(e.px * s, 0, 0, e.px * s, l.esc[0] * e.px, (l.esc[1] + 30 * s) * e.px); balanza(k, e, AM); }
      c.drawImage(cv, 0, 0, W, H);
      Z.capa(c, e, "tinta", its, t, { w: W, h: H, esc: 1, pinta: pinta });
      its.forEach(function (i) { if (i.tipo === "b" && t > i.t0 && t < i.t1 && d3 < 0) { var p = Z.punta(i, (t - i.t0) / (i.t1 - i.t0)); borrador(c, p[0], p[1], 0.8); } });
      if (pas) { var p2 = Z.punta(pas, bor); borrador(c, l.esc[0] + p2[0] * s, l.esc[1] + p2[1] * s, 1.5 * s); }
      /* barra de tiza y polvo que cae */
      var m = Z.mano(its, t, [W * 0.93, H + 90]); if (m.y < H + 60) { var x = m.x + m.alto * 16, y = m.y - m.alto * 20; if (!m.alto) for (var i = 0; i < 16; i++) { var u = (t * 1.7 + T.azar(i)) % 1; c.globalAlpha = 0.5 * (1 - u); c.fillStyle = m.it.c; c.fillRect(m.x + (T.azar(i + 4) - 0.5) * 26, m.y + u * u * 90, 2.4, 2.4); } c.globalAlpha = 1; barra(c, x, y, 96, m.it ? m.it.c || BLANCO : BLANCO, 0.82); }
    }
  });
})();
