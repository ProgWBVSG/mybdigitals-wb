/* Fanzine punk · ¿Cómo se hace un afiche que grite? Fotocopia, tijera, cinta y una sola tinta. */
(function () {
  var T = MybMotor.T, A = T.azar, PI = Math.PI, TAU = PI * 2, TINTA = "#0c0c0c", PAPEL = "#efece4";
  var FAM = [["Rubik Mono One", 400, 0.84], ["Abril Fatface", 400, 1.12], ["Special Elite", 400, 1.1], ["Ultra", 400, 0.86], ["Abril Fatface", 400, 1.08], ["Rubik Mono One", 400, 0.8]];

  /* fotocopia: motas, rayas del vidrio y bordes sucios */
  function mugre(k, w, h, f) {
    for (var i = 0; i < w * h / 900 * f; i++) { k.fillStyle = "rgba(12,12,12," + A(i) * 0.5 + ")"; var r = A(i + 7) > 0.97 ? 3.4 : 0.5 + A(i + 2) * 1.2; k.fillRect(A(i * 1.3 + 1) * w, A(i * 1.7 + 2) * h, r, r * (0.6 + A(i + 5))); }
    for (i = 0; i < 5 * f; i++) { k.fillStyle = "rgba(12,12,12,.10)"; k.fillRect(0, A(i + 31) * h, w, 1 + A(i + 3) * 2); }
  }
  /* borde arrancado: sigue el rectángulo con mordidas */
  function roto(w, h, s, amp) { var p = [], paso = 11, i; for (i = 0; i < w; i += paso) p.push(i, (T.ruido(i * 0.05, s) - 0.5) * amp + (A(i + s) - 0.5) * amp * 0.45); for (i = 0; i < h; i += paso) p.push(w + (T.ruido(i * 0.05, s + 9) - 0.5) * amp + (A(i + s * 2) - 0.5) * amp * 0.45, i); for (i = w; i > 0; i -= paso) p.push(i, h + (T.ruido(i * 0.05, s + 17) - 0.5) * amp + (A(i + s * 3) - 0.5) * amp * 0.45); for (i = h; i > 0; i -= paso) p.push((T.ruido(i * 0.05, s + 23) - 0.5) * amp + (A(i + s * 4) - 0.5) * amp * 0.45, i); return p; }
  /* recorte de papel arrancado, con el alma blanca a la vista. fn(k, w, h) imprime encima */
  function papel(clave, w, h, s, fn, o) {
    o = o || {}; var m = 40, e = 1.25, n = T.hacer("punk-" + clave, (w + m * 2) * e, (h + m * 2) * e, function (k) {
      k.scale(e, e); k.translate(m, m); var p = roto(w, h, s, o.amp || 14), q = p.map(function (v, i) { return v + (i % 2 ? (v > h / 2 ? -1 : 1) : (v > w / 2 ? -1 : 1)) * (3 + A(i * 3 + s) * 8); });
      k.save(); k.shadowColor = "rgba(0,0,0,.5)"; k.shadowBlur = 13 * e; k.shadowOffsetX = 5 * e; k.shadowOffsetY = 8 * e; T.F(k, T.P(p), "#fbfaf5"); k.restore(); for (var i = 0; i < p.length; i += 6) { k.fillStyle = "rgba(0,0,0,.09)"; k.fillRect(p[i], p[i + 1], 4, 2); }
      k.save(); k.beginPath(); T.P(q)(k); k.clip(); fn(k, w, h); mugre(k, w, h, o.mugre === undefined ? 1 : o.mugre); k.restore();
    }); n.w = w; n.h = h; n.m = m; return n;
  }
  function pegar(c, n, x, y, g, s, a) { c.save(); if (a !== undefined) c.globalAlpha = a; c.translate(x, y); c.rotate(g || 0); if (s) c.scale(s, s); c.drawImage(n, -n.w / 2 - n.m, -n.h / 2 - n.m, n.w + n.m * 2, n.h + n.m * 2); c.restore(); }
  function cinta(c, x, y, l, g) {
    var n = T.hacer("punk-cinta", 260, 80, function (k, w, h) { k.beginPath(); k.moveTo(6, 4); k.lineTo(w - 6, 4); for (var i = 0; i <= 9; i++) k.lineTo(w - (i % 2 ? 10 : 2), 4 + i * 8); k.lineTo(6, h - 4); for (i = 9; i >= 0; i--) k.lineTo(i % 2 ? 10 : 2, 4 + i * 8); k.clip(); k.fillStyle = "rgba(196,190,172,.78)"; k.fillRect(0, 0, w, h); for (i = 0; i < 60; i++) { k.fillStyle = i % 2 ? "rgba(255,255,255,.22)" : "rgba(90,80,60,.10)"; k.fillRect(A(i) * w, 0, 1 + A(i + 3) * 6, h); } k.fillStyle = "rgba(255,255,255,.35)"; k.fillRect(0, 4, w, 5); k.fillStyle = "rgba(60,50,30,.18)"; k.fillRect(0, h - 8, w, 4); });
    c.save(); c.translate(x, y); c.rotate(g); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 5; c.shadowOffsetY = 3; c.drawImage(n, -l / 2, -l * 0.15, l, l * 0.3); c.restore();
  }
  /* medio tono: puntos según la luz de lum(x, y), rejilla a 45° */
  function trama(k, w, h, paso, lum, color) { k.fillStyle = color; k.beginPath(); for (var a = -w; a < w + h; a += paso) for (var b = -h; b < w + h; b += paso) { var x = (a - b) * 0.7071 + w * 0.15, y = (a + b) * 0.7071 - h * 0.2; if (x < -paso || y < -paso || x > w + paso || y > h + paso) continue; var d = 1 - T.clamp(lum(x, y)), r = paso * 0.74 * Math.sqrt(d); if (r > 0.5) { k.moveTo(x + r, y); k.arc(x, y, r, 0, TAU); } } k.fill(); }

  /* la boca que grita, dibujada en grises y después tramada. ab = apertura 0..1 */
  function boca(ab, w, h, tono, soloTinta, ac) {
    ab = Math.round(ab * 6) / 6; return T.hacer("punk-boca" + ab + tono + (soloTinta || "") + ac, w, h, function (k, W, H) {
      var s = 0.25, g = T.lienzo(W * s, H * s), q = g.getContext("2d", { willReadFrequently: true }); q.scale(s * W / 1000, s * H / 860); var o = 70 + 210 * ab, cx = 500, cy = 385;
      var ext = function (z) { q.beginPath(); q.moveTo(110 - z, cy + 6); q.bezierCurveTo(230, cy - 120 - o * 0.55 - z, 400, cy - 176 - o * 0.62 - z, 500, cy - 128 - o * 0.6 - z); q.bezierCurveTo(600, cy - 176 - o * 0.62 - z, 770, cy - 120 - o * 0.55 - z, 890 + z, cy + 6); q.bezierCurveTo(790, cy + 170 + o * 0.75 + z, 620, cy + 226 + o * 0.86 + z, 500, cy + 226 + o * 0.86 + z); q.bezierCurveTo(380, cy + 226 + o * 0.86 + z, 210, cy + 170 + o * 0.75 + z, 110 - z, cy + 6); }, inte = function () { q.beginPath(); q.moveTo(182, cy + 4); q.bezierCurveTo(300, cy - 40 - o * 0.62, 420, cy - 66 - o * 0.6, 500, cy - 46 - o * 0.6); q.bezierCurveTo(580, cy - 66 - o * 0.6, 700, cy - 40 - o * 0.62, 818, cy + 4); q.bezierCurveTo(720, cy + 60 + o * 0.78, 600, cy + 92 + o * 0.86, 500, cy + 92 + o * 0.86); q.bezierCurveTo(400, cy + 92 + o * 0.86, 280, cy + 60 + o * 0.78, 182, cy + 4); };
      q.fillStyle = "#fff"; q.fillRect(0, 0, 1000, 860); if (!soloTinta) { q.fillStyle = T.lin(q, 0, 0, 1000, 860, ["#f4f4f4", "#cfcfcf", "#8f8f8f"]); q.fillRect(0, 0, 1000, 860); ext(26); q.fillStyle = "rgba(20,20,20,.38)"; q.filter = "blur(8px)"; q.fill(); q.filter = "none"; }
      ext(0); q.fillStyle = soloTinta ? "#000" : T.lin(q, 0, cy - 200, 0, cy + 420, ["#4a4a4a", "#8a8a8a", "#3c3c3c", "#a5a5a5", "#4a4a4a"]); q.fill();
      if (!soloTinta) { q.save(); ext(0); q.clip(); for (var i = 0; i < 46; i++) { q.strokeStyle = i % 2 ? "rgba(255,255,255,.28)" : "rgba(0,0,0,.35)"; q.lineWidth = 5; var a = i / 46 * TAU; q.beginPath(); q.moveTo(cx + Math.cos(a) * 300, cy + 40 + Math.sin(a) * (90 + o * 0.7)); q.lineTo(cx + Math.cos(a) * 470, cy + 40 + Math.sin(a) * (250 + o)); q.stroke(); } q.fillStyle = "rgba(255,255,255,.75)"; q.beginPath(); q.ellipse(390, cy + 168 + o * 0.82, 86, 13, 0.16, 0, TAU); q.fill(); q.beginPath(); q.ellipse(330, cy - 108 - o * 0.5, 60, 10, -0.5, 0, TAU); q.fill(); q.restore(); }
      inte(); q.fillStyle = soloTinta ? "#fff" : "#050505"; q.fill(); if (!soloTinta) { q.save(); inte(); q.clip(); /* lengua, campanilla y dientes */
        q.fillStyle = T.rad(q, 480, cy + 90 + o * 0.7, 10, 240, ["#c9c9c9", "#8a8a8a", "#2a2a2a"]); q.beginPath(); q.ellipse(500, cy + 130 + o * 0.86, 205, 60 + o * 0.42, 0, 0, TAU); q.fill(); q.strokeStyle = "rgba(0,0,0,.5)"; q.lineWidth = 9; q.beginPath(); q.moveTo(500, cy + 70 + o * 0.5); q.lineTo(500, cy + 200 + o); q.stroke(); q.fillStyle = "#777"; q.beginPath(); q.ellipse(500, cy - 20 - o * 0.32, 17, 36, 0, 0, TAU); q.fill();
        for (i = -5; i < 5; i++) { var u = Math.abs(i + 0.5), an = 76 - u * 6.5, x = 500 + i * 68 + (i < 0 ? 4 : 0), y = cy - 74 - o * 0.6 + u * u * 5.4; q.fillStyle = T.lin(q, 0, y, 0, y + 96, ["#8d8d8d", "#ffffff", "#e2e2e2"]); q.beginPath(); q.roundRect(x, y, Math.min(66, an), 88 - u * 6, [4, 4, 20, 20]); q.fill(); } for (i = -4; i < 4; i++) { u = Math.abs(i + 0.5); q.fillStyle = "#cfcfcf"; q.beginPath(); q.roundRect(500 + i * 60 + 2, cy + 46 + o * 0.86 - u * u * 6.5, 55, 70, [16, 16, 4, 4]); q.fill(); } q.restore(); }
      var d = q.getImageData(0, 0, g.width, g.height).data, gw = g.width, gh = g.height, L = function (x, y) { var X = T.clamp(Math.round(x * s), 0, gw - 1), Y = T.clamp(Math.round(y * s), 0, gh - 1); return d[(Y * gw + X) * 4] / 255; };
      if (soloTinta) { k.fillStyle = ac; for (var yy = 0; yy < H; yy += 3) for (var xx = 0; xx < W; xx += 3) if (L(xx, yy) < 0.5 && A(xx * 0.7 + yy * 1.3) > 0.07) k.fillRect(xx, yy, 3.2, 3.2); } else { trama(k, W, H, tono, L, TINTA); }
    });
  }

  /* letras recortadas de revistas: cada una con su papel, su tipo y su giro */
  function recortes(c, txt, o, ac, avance, sale) {
    var pal = String(txt).split(/\s+/), tam = o.max, filas, S = 0.86, anc = function (l, t) { return t * (/[iíl.,!¡:;|jt]/.test(l) ? 0.5 : /[mwMW@]/.test(l) ? 1.02 : 0.74); }, wp = function (p, t) { var s = 0; for (var i = 0; i < p.length; i++) s += anc(p[i], t) + t * 0.035; return s; };
    for (; tam > 20; tam *= 0.94) { filas = [[]]; var w = 0; pal.forEach(function (p) { var a = wp(p, tam); if (w && w + tam * 0.36 + a > o.w) { filas.push([]); w = 0; } filas[filas.length - 1].push(p); w += (w ? tam * 0.36 : 0) + a; }); if (filas.length * tam * 1.24 <= o.h && filas.every(function (f) { return f.reduce(function (s, p) { return s + wp(p, tam) + tam * 0.36; }, -tam * 0.36) <= o.w * 1.02; })) break; }
    var n = 0; filas.forEach(function (f, r) {
      var W = f.reduce(function (s, p) { return s + wp(p, tam) + tam * 0.36; }, -tam * 0.36), x = o.x - W / 2, y = o.y + (r - (filas.length - 1) / 2) * tam * 1.24;
      f.forEach(function (p) { for (var i = 0; i < p.length; i++, n++) { var l = p[i], a = anc(l, tam), k = T.clamp(avance * 1.0 - n * o.paso), z = o.sem + n; if (k > 0) { var es = T.lerp(2.1, 1, T.sal(k)), tipo = Math.floor(A(z * 3.1) * 6), est = Math.floor(A(z * 5.7 + 1) * 5), gi = (A(z * 7.3) - 0.5) * 0.2 + (1 - T.sal(k)) * (A(z) - 0.5) * 2.4, vuelo = sale ? sale(n) : 0; if (vuelo < 1) {
        var L = A(z * 2.7) > 0.45 ? l.toUpperCase() : l; if (l === "ñ" || l === "¿" || l === "?") L = l; var clave = "l" + L + tipo + est + Math.round(tam) + (est === 2 ? ac : "");
        var g = papelLetra(clave, a, tam * 1.06, z % 13, L, tipo, est, tam, ac); c.save(); c.globalAlpha = Math.min(1, k * 4); pegar(c, g, x + a / 2 + vuelo * (A(z) - 0.5) * 900, y + (A(z * 1.9) - 0.5) * tam * 0.14 + vuelo * vuelo * 900, gi + vuelo * 3, es); c.restore(); } } x += a + tam * 0.035; } x += tam * 0.36; });
    }); return { filas: filas.length, tam: tam };
  }
  var letrasHechas = {}, cuenta = [];
  function papelLetra(clave, w, h, s, l, tipo, est, tam, ac) {
    if (letrasHechas[clave]) return letrasHechas[clave]; var m = 14, e = 1.3, n = T.lienzo((w + m * 2) * e, (h + m * 2) * e), k = n.getContext("2d"); k.scale(e, e); k.translate(m, m);
    var j = function (i) { return (A(s * 9 + i) - 0.5) * tam * 0.09; }, p = [j(1), j(2), w * 0.5, j(9) * 0.6, w + j(3), j(4), w + j(5), h + j(6), w * 0.4, h + j(10) * 0.6, j(7), h + j(8)], fon = ["#ffffff", TINTA, ac, "#d8d5cc", "#ffffff"][est], tin = est === 1 ? "#ffffff" : est === 2 ? (T.brillo(ac) > 0.62 ? TINTA : "#ffffff") : TINTA;
    k.save(); k.shadowColor = "rgba(0,0,0,.45)"; k.shadowBlur = 5 * e; k.shadowOffsetX = 2 * e; k.shadowOffsetY = 4 * e; T.F(k, T.P(p), fon); k.restore(); k.save(); k.beginPath(); T.P(p)(k); k.clip(); if (est === 3) trama(k, w, h, Math.max(5, tam * 0.075), function (x) { return 0.72 + 0.2 * x / w; }, "rgba(12,12,12,.55)"); if (est === 4) for (var i = 0; i < h; i += tam * 0.13) { k.fillStyle = "rgba(12,12,12,.13)"; k.fillRect(0, i, w, 1.6); }
    var f = FAM[tipo]; var t = tam * f[2] * 0.84; T.tipo(k, t, f[0], f[1]); var mw = k.measureText(l).width; if (mw > w * 0.92) { t *= w * 0.92 / mw; T.tipo(k, t, f[0], f[1]); } k.textAlign = "center"; k.textBaseline = "alphabetic"; k.fillStyle = tin; k.fillText(l, w / 2, h * 0.5 + t * (/[a-zñáéíóú]/.test(l) ? 0.3 : 0.36)); mugre(k, w, h, 1.4); k.restore(); k.strokeStyle = "rgba(0,0,0,.18)"; k.lineWidth = 1; k.beginPath(); T.P(p)(k); k.stroke();
    n.w = w; n.h = h; n.m = m; letrasHechas[clave] = n; cuenta.push(clave); if (cuenta.length > 160) delete letrasHechas[cuenta.shift()]; return n;
  }
  /* mano fotocopiada que agarra: puño con pulgar, puesta hacia la derecha, con puño de campera */
  function mano(paso) {
    return T.hacer("punk-mano", 640, 420, function (k, W, H) {
      var s = 0.5, g = T.lienzo(W * s, H * s), q = g.getContext("2d", { willReadFrequently: true }); q.scale(s, s); q.fillStyle = "#fff"; q.lineCap = q.lineJoin = "round"; var forma = function (z, col) { q.strokeStyle = q.fillStyle = col; var D = function (p, a) { q.lineWidth = a + z; q.beginPath(); q.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 4) q.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); q.stroke(); }; q.lineWidth = 128 + z; q.beginPath(); q.moveTo(560, 240); q.lineTo(420, 224); q.stroke(); q.beginPath(); q.ellipse(330, 214, 104 + z / 2, 92 + z / 2, 0, 0, TAU); q.fill(); return D; };
      var ded = [[318, 142, 220, 96, 128, 172, 44], [300, 172, 200, 132, 104, 206, 45], [300, 214, 200, 186, 116, 240, 43], [310, 256, 224, 250, 150, 274, 37]], D = forma(16, "#000"); ded.forEach(function (d) { D(d.slice(0, 6), d[6]); }); D([350, 282, 250, 330, 150, 232], 50);
      D = forma(0, "#d9d9d9"); q.save(); q.globalCompositeOperation = "source-atop"; q.fillStyle = T.lin(q, 0, 100, 0, 330, ["#ffffff", "#c9c9c9", "#6d6d6d"]); q.fillRect(0, 0, 640, 420); q.restore(); ded.forEach(function (d, i) { D(d.slice(0, 6), d[6] + 7); q.strokeStyle = "#111"; q.lineWidth = d[6] + 7; q.beginPath(); q.moveTo(d[0], d[1]); q.quadraticCurveTo(d[2], d[3], d[4], d[5]); q.stroke(); q.strokeStyle = "#e6e6e6"; q.lineWidth = d[6] - 3; q.stroke(); q.strokeStyle = "#ffffff"; q.lineWidth = d[6] * 0.35; q.beginPath(); q.moveTo(d[0], d[1] - 10); q.quadraticCurveTo(d[2], d[3] - 10, d[4], d[5] - 8); q.stroke(); q.fillStyle = "#1a1a1a"; q.beginPath(); q.ellipse(d[4] - 4, d[5] + 2, d[6] * 0.34, d[6] * 0.27, -0.7, 0, TAU); q.fill(); });
      q.strokeStyle = "#111"; q.lineWidth = 58; q.beginPath(); q.moveTo(372, 288); q.quadraticCurveTo(250, 336, 146, 236); q.stroke(); q.strokeStyle = "#cfcfcf"; q.lineWidth = 46; q.stroke(); q.strokeStyle = "#fff"; q.lineWidth = 14; q.beginPath(); q.moveTo(340, 284); q.quadraticCurveTo(250, 316, 166, 240); q.stroke(); q.fillStyle = "#1a1a1a"; q.beginPath(); q.ellipse(152, 240, 17, 12, 0.8, 0, TAU); q.fill();
      q.strokeStyle = "rgba(0,0,0,.7)"; q.lineWidth = 5; [[392, 160, 372, 190], [404, 196, 380, 214], [398, 236, 380, 246]].forEach(function (l) { T.L(q, l, "rgba(0,0,0,.65)", 5); }); q.fillStyle = "#0a0a0a"; q.beginPath(); q.moveTo(462, 142); q.lineTo(640, 120); q.lineTo(640, 356); q.lineTo(458, 326); q.closePath(); q.fill(); for (var i = 0; i < 4; i++) { q.fillStyle = "#e9e9e9"; q.beginPath(); q.moveTo(478, 170 + i * 42); q.lineTo(504, 182 + i * 42); q.lineTo(478, 194 + i * 42); q.fill(); }
      var im = q.getImageData(0, 0, g.width, g.height).data, gw = g.width, lu = function (x, y) { var X = T.clamp(Math.round(x * s), 0, gw - 1), Y = T.clamp(Math.round(y * s), 0, g.height - 1), j = (Y * gw + X) * 4; return im[j + 3] < 90 ? 1 : im[j] / 255; };
      /* papel blanco recortado alrededor */
      k.save(); k.shadowColor = "rgba(0,0,0,.45)"; k.shadowBlur = 12; k.shadowOffsetY = 8; var sil = T.lienzo(W, H), z = sil.getContext("2d"); z.drawImage(g, 0, 0, W, H); z.globalCompositeOperation = "source-in"; z.fillStyle = "#fbfaf5"; z.fillRect(0, 0, W, H); var bo = T.lienzo(W, H), y = bo.getContext("2d"); for (i = 0; i < 18; i++) y.drawImage(sil, Math.cos(i / 18 * TAU) * 9, Math.sin(i / 18 * TAU) * 9); k.drawImage(bo, 0, 0); k.restore(); trama(k, W, H, 7.5, function (x, y2) { var v = lu(x, y2); return v > 0.93 ? 1 : v; }, TINTA);
    });
  }
  function tinta(c, x, y, w, h, ac, s) { /* brochazo de rodillo con tinta mal cargada */
    var n = T.hacer("punk-rodillo" + ac + s, w, h, function (k, W, H) { k.fillStyle = ac; k.beginPath(); T.P(roto(W - 30, H - 30, s, 26).map(function (v) { return v + 15; }))(k); k.fill(); k.globalCompositeOperation = "destination-out"; for (var i = 0; i < W * H / 260; i++) { var X = A(i + s) * W, Y = A(i * 1.9 + s) * H; if (T.ruido(X * 0.012, Y * 0.02, s) > 0.56) { k.globalAlpha = 0.8; k.fillRect(X, Y, 1 + A(i + 4) * 5, 1 + A(i + 5) * 3); } } }); c.save(); c.globalCompositeOperation = "multiply"; c.drawImage(n, x - w / 2, y - h / 2, w, h); c.restore();
  }

  MybMotor.registrar("fanzine-punk", {
    fuentes: ["Special Elite", "Rubik Mono One", "Abril Fatface", "Ultra"],
    dibujar: function (c, e) {
      var ac = e.ac("#ff2f7d"), v = e.vertical, q = e.cuadrado, W = e.W, H = e.H, t = Math.floor(e.t * 12 + 0.001) / 12, i, D = function (n) { var a = 0; for (var j = 0; j < n; j++) a += e.pasos[j].dur; return t - a; }, K = function (n, d, a) { return T.clamp((D(n) - (a || 0)) / d); }, tic = Math.floor(e.t * 12), tem = function (s, a) { return (A(Math.floor(tic / 2) * 3.7 + s) - 0.5) * a; };
      e.capa("mesa", function (k) { k.fillStyle = PAPEL; k.fillRect(0, 0, W, H); trama(k, W, H * 0.5, 9, function (x, y) { return 0.86 + 0.14 * y / (H * 0.4) + (T.ruido(x * 0.004, y * 0.006) - 0.5) * 0.16; }, "rgba(12,12,12,.6)"); mugre(k, W, H, 0.9); k.fillStyle = T.lin(k, 0, 0, W, 0, ["rgba(0,0,0,.55)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(0,0,0,.35)"]); k.fillRect(0, 0, W, H); });

      /* el afiche: una hoja que se va llenando y después se limpia */
      var hx = W / 2, hy = v ? 700 : q ? 412 : 412, hw = v ? 800 : q ? 780 : 1330, hh = v ? 850 : q ? 560 : 580, ent = T.sal(K(1, 0.35, 0)), paso2 = K(2, 0.3, 0), grita = 1 + 0.02 * Math.sin(t * 40) * (e.i === 2 ? 1 : 0);
      var limpia = [0.55, 0.95, 1.35, 1.75, 2.15];
      if (e.i > 0) {
        c.save(); c.translate(0, (1 - ent) * -H); pegar(c, papel("hoja" + hw, hw, hh, 5, function (k, w, h) { k.fillStyle = "#f7f5ee"; k.fillRect(0, 0, w, h); }, { mugre: 0.6 }), hx, hy, -0.008); c.restore();
      }
      /* sobrantes: recortes que tapan la idea y después se arrancan */
      var cosas = v ? [[190, 440, 250, 150, -0.2], [680, 430, 300, 130, 0.14], [200, 985, 280, 170, 0.12], [690, 1000, 270, 160, -0.15], [130, 720, 170, 200, -0.08]] : q ? [[150, 250, 210, 130, -0.2], [735, 230, 220, 120, 0.14], [165, 575, 220, 140, 0.12], [735, 590, 220, 130, -0.15], [110, 410, 130, 160, -0.08]] : [[290, 245, 290, 160, -0.16], [1310, 235, 300, 150, 0.12], [300, 590, 290, 170, 0.1], [1310, 590, 280, 170, -0.13], [1395, 410, 170, 190, 0.07]];
      var imp = [
        function (k, w, h) { k.fillStyle = "#fff"; k.fillRect(0, 0, w, h); k.fillStyle = TINTA; k.fillRect(16, 16, w - 32, 26); for (var j = 0; j < 9; j++) k.fillRect(16, 56 + j * 14, (w - 32) * (0.6 + A(j) * 0.4), 6); },
        function (k, w, h) { k.fillStyle = "#fff"; k.fillRect(0, 0, w, h); for (var j = 0; j < 12; j++) for (var u = 0; u < 5; u++) if ((j + u) % 2) { k.fillStyle = TINTA; k.fillRect(j * w / 12, u * h / 5, w / 12 + 1, h / 5 + 1); } },
        function (k, w, h) { k.fillStyle = "#d9d6cd"; k.fillRect(0, 0, w, h); trama(k, w, h, 8, function (x, y) { var d = Math.hypot(x - w * 0.5, y - h * 0.5) / (h * 0.42); return d < 1 ? 0.1 + 0.6 * d : 0.9; }, TINTA); k.fillStyle = "#fff"; T.F(k, T.C(w * 0.5, h * 0.5, h * 0.1), "#fff"); },
        function (k, w, h) { k.fillStyle = TINTA; k.fillRect(0, 0, w, h); for (var j = -4; j < 14; j++) { k.save(); k.translate(j * 34, 0); k.transform(1, 0, -0.5, 1, 0, 0); k.fillStyle = "#fff"; k.fillRect(0, 0, 14, h * 1.2); k.restore(); } },
        function (k, w, h) { k.fillStyle = "#fff"; k.fillRect(0, 0, w, h); for (var j = 0; j < 30; j++) { k.fillStyle = TINTA; k.fillRect(14 + j * (w - 28) / 30, 20, 2 + A(j) * 4, h - 40); } }];
      var bocaY = v ? 585 : q ? 330 : 412, bocaX = v || q ? hx : 505, bw = v ? 660 : q ? 500 : 620, bh = v ? 520 : q ? 350 : 480, sac = K(3, 0.35, 2.4), ab = e.i === 2 ? 0.25 + 0.75 * Math.abs(Math.sin(D(2) * 4.2)) * T.clamp(D(2) * 3) : 1;
      var bx = bocaX + tem(1, e.i === 2 ? 9 : 0), by = bocaY + tem(2, e.i === 2 ? 9 : 0);
      if (e.i === 1) { /* brochazo donde va a ir la palabra */ var kr = K(1, 0.5, 0.3); if (kr > 0) { c.save(); c.beginPath(); c.rect(hx - hw / 2, 0, hw * kr, H); c.clip(); tinta(c, hx, hy, hw * 0.92, v ? 300 : 260, ac, 3); c.restore(); if (kr < 1) { c.save(); c.translate(hx - hw / 2 + hw * kr, hy); T.F(c, T.R(-34, v ? -160 : -125, 68, v ? 320 : 250, 12), "#26262a"); T.F(c, T.R(-26, v ? -160 : -125, 14, v ? 320 : 250, 6), ac); T.L(c, [0, v ? 160 : 125, 0, 270, 60, 330], "#26262a", 18); c.restore(); } } }
      if (e.i >= 2) {
        var kb = T.sal(paso2), es = T.lerp(1.9, 1, kb) * (e.i === 2 ? 1 + 0.10 * (ab - 0.5) : 1) * grita, bx2 = bx, by2 = by, rot = -0.07 + tem(3, e.i === 2 ? 0.03 : 0);
        if (e.i === 3) { es *= T.lerp(1, 1.06, T.suave(K(3, 0.4, 2.5))); by2 -= (v ? 0 : 0) * sac; }
        c.save(); c.globalAlpha = Math.min(1, paso2 * 4); c.translate(bx2, by2); c.rotate(rot); c.scale(es, es); var corte = [-0.5, -0.1, -0.41, -0.4, -0.13, -0.53, 0.2, -0.5, 0.46, -0.33, 0.52, 0.04, 0.4, 0.37, 0.12, 0.53, -0.2, 0.51, -0.44, 0.3].map(function (p, n) { return p * (n % 2 ? bh : bw); }); c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 16; c.shadowOffsetY = 9; c.shadowOffsetX = 5; T.F(c, T.P(corte), "#fdfcf7"); c.restore(); c.save(); c.beginPath(); T.P(corte.map(function (p) { return p * 0.965; }))(c); c.clip(); c.drawImage(boca(ab, 900, 700, 9, "tinta", ac), -bw / 2 + 15, -bh / 2 + 11, bw, bh); c.globalCompositeOperation = "multiply"; c.drawImage(boca(ab, 900, 700, 9, "", "x"), -bw / 2, -bh / 2, bw, bh); c.restore(); c.restore();
        /* líneas de grito */
        if (e.i === 2 || sac > 0) for (i = 0; i < 18; i++) { var an = i / 18 * TAU + 0.1, r1 = (v ? 1 : 0.92) * (1.04 + A(i + tic) * 0.05), lar = (e.i === 2 ? ab : 0.7) * (34 + A(i * 3 + Math.floor(tic / 2)) * 60), X = Math.cos(an) * bw * 0.58 * r1 * es, Y = Math.sin(an) * bh * 0.6 * r1 * es, mo = Math.hypot(X, Y); c.save(); c.translate(bx2 + X, by2 + Y); c.rotate(Math.atan2(Y, X)); T.F(c, T.P([0, -7, lar, -1 + tem(i, 4), 0, 7]), i % 3 ? TINTA : ac); c.restore(); }
      }
      cosas.forEach(function (s, j) {
        var k = K(1, 0.25, 0.9 + j * 0.42), w0 = 0; if (k <= 0) return; var x = s[0], y = s[1], g = s[4] + (1 - k) * 0.6, a = D(3) - limpia[j] - 0.25; if (e.i === 3 && a > 0) { x += (x < hx ? -1 : 1) * a * a * 3600; y -= a * 260; g += (x < hx ? -1 : 1) * a * 3; if (a > 0.9) return; }
        pegar(c, papel("cosa" + j + s[2], s[2], s[3], j + 2, imp[j], { mugre: 0.8 }), x, y, g, T.lerp(1.6, 1, T.sal(k))); if (k === 1 && !(e.i === 3 && a > 0)) cinta(c, x + (j % 2 ? -1 : 1) * s[2] * 0.34, y - s[3] * 0.46, 104, (j % 2 ? -0.5 : 0.5) + s[4]);
      });
      /* la única palabra: nace sobre el brochazo, después crece torcida al lado de la boca */
      if (e.i > 0) { var kp = T.sal(paso2), px = T.lerp(hx, v || q ? hx : 1078, kp), py = T.lerp(hy, v ? 985 : q ? 598 : 412, kp), ep = T.lerp(v ? 0.8 : q ? 0.76 : 1, v ? 0.75 : q ? 0.62 : 0.69, kp) * (e.i === 3 ? T.lerp(1, 1.08, T.rebote(K(3, 0.4, 2.5))) : 1); c.save(); c.translate(px + tem(7, e.i === 2 ? 5 : 0), py + tem(8, e.i === 2 ? 5 : 0)); c.rotate(-0.09 * kp); c.scale(ep, ep); if (kp > 0.5) tinta(c, 0, 0, 1010, 270, ac, 3); recortes(c, "¡VENÍ!", { x: 0, y: 0, w: 1100, h: 330, max: 236, paso: 1, sem: 71 }, ac, e.i === 1 ? T.clamp((D(1) - 0.75) * 9, 0, 9) : 9, null); c.restore(); }
      /* manos que arrancan */
      if (e.i === 3) limpia.forEach(function (l, j) { var d = D(3) - l; if (d < -0.3 || d > 0.95) return; var s = cosas[j], der = s[0] > hx, lx = s[0] + (der ? 1 : -1) * s[2] * 0.2, ly = s[1], k = d < 0.05 ? T.sal((d + 0.3) / 0.35) : 1, a = Math.max(0, d - 0.25), x = lx + (der ? 1 : -1) * ((1 - k) * 620 + a * a * 3600), y = ly - a * 260 + (1 - k) * 80; c.save(); c.translate(x, y); if (!der) c.scale(-1, 1); c.rotate(0.12 - a * 0.7); var m = v ? 0.78 : q ? 0.62 : 0.78; c.scale(m, m); c.drawImage(mano(), -120, -200, 640, 420); c.restore(); });

      /* título del comienzo */
      if (e.i === 0) { var kr0 = T.clamp((t - 0.05) / 0.35); c.save(); c.beginPath(); c.rect(0, 0, W * kr0, H); c.clip(); c.translate(W / 2, H * (v ? 0.44 : 0.5)); c.rotate(-0.06); tinta(c, 0, 0, W * 1.12, v ? 760 : q ? 470 : 440, ac, 8); c.restore(); recortes(c, e.titulo, { x: W / 2, y: H * (v ? 0.44 : 0.5), w: W * (v ? 0.86 : 0.84), h: v ? 760 : q ? 560 : 520, max: v ? 150 : q ? 140 : 172, paso: 0.75, sem: 3 }, ac, T.clamp((t - 0.1) * 24, 0, 60) + 0, null); cinta(c, W * 0.13, H * (v ? 0.24 : 0.2), 190, -0.7); cinta(c, W * 0.88, H * (v ? 0.64 : 0.82), 190, -0.6); return; }

      /* título chico tecleado en una tira */
      var z = e.zTitulo, ot = { x: z.x, y: z.y, w: z.w * 0.92, h: z.h * 0.62, max: 40, fuente: "Special Elite", peso: 400, color: TINTA }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); if (!v && !q) { ot.x = 70 + b.w / 2 + 20; b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); }
      var tw = Math.ceil((b.w + 56) / 10) * 10, kt = T.sal(K(1, 0.3, 0.3)); c.save(); c.translate(0, (1 - kt) * -160); pegar(c, papel("tira" + tw, tw, 58, 7, function (k, w, h) { k.fillStyle = "#fffef8"; k.fillRect(0, 0, w, h); }, { amp: 7, mugre: 0.5 }), ot.x, z.y, -0.01); T.frase(c, e.titulo, Object.assign({}, ot, { y: z.y + 5 })); cinta(c, ot.x - tw / 2, z.y - 4, 84, -0.8); c.restore();
      /* leyenda: letras recortadas pegadas de a una, sobre una tira negra */
      var zl = e.zTexto, ph = v ? 250 : q ? 168 : 156, ky = T.sal(K(e.i, 0.25, 0)); c.save(); c.translate(0, (1 - ky) * 260); pegar(c, papel("negra" + W, W + 40, ph, 11, function (k, w, h) { k.fillStyle = TINTA; k.fillRect(0, 0, w, h); }, { mugre: 0, amp: 18 }), W / 2, zl.y + (v ? 0 : 6), e.i % 2 ? 0.008 : -0.008); c.restore();
      recortes(c, e.txt, { x: zl.x, y: zl.y + (v ? 0 : 6), w: W * (v ? 0.88 : 0.9), h: ph - 26, max: v ? 104 : q ? 92 : 104, paso: 0.8, sem: e.i * 40 + 11 }, ac, T.clamp(D(e.i) * 26 - 2, 0, 80), null);
    }
  });
})();
