/* Mundo de vóxeles · ¿Cómo crece un árbol? */
(function () {
  var T = MybMotor.T, G = T.g3, M = G.m, geo = G.geo, FN = "Silkscreen", R = T.ruido, A = T.azar;
  var CORTE = 5, TINTA = "#2b3a4a";

  /* ───── la isla, cortada de frente ───── */
  function alto(x, z) { return Math.round(R(x * 0.12 + 3, z * 0.12 + 8) * 2.4 - 1.2 + (Math.abs(x) > 15 ? 0.6 : 0)) * (Math.hypot(x, z - 2) < 7 ? 0 : 1); }
  function dentro(x, z) { return Math.pow(x / 23.5, 2) + Math.pow((z - 1) / 14, 2) < 0.94 + R(x * 0.4, z * 0.4) * 0.16; }
  function fondo(x, z) { var q = Math.pow(x / 23.5, 2) + Math.pow((z - 1) / 15, 2); return -Math.round(3 + 14 * Math.pow(Math.max(0, 1 - q), 0.7) + R(x * 0.5, z * 0.5, 4) * 2.6); }
  function agua(x, y) { return y < -11 + Math.sin(x * 0.7) * 0.6 && Math.pow(x / 8.5, 2) + Math.pow((y + 12.6) / 2.3, 2) < 1; }
  var isla = null, charco = null, adornos = null;
  function hacerIsla() {
    var v = [], w = [], x, y, z;
    for (x = -25; x <= 25; x++) for (z = -14; z <= CORTE; z++) {
      if (!dentro(x, z)) continue; var a = alto(x, z), f = fondo(x, z);
      for (y = f; y <= a; y++) {
        if (y < a - 1 && y > f + 1 && z < CORTE - 1 && dentro(x - 1, z) && dentro(x + 1, z) && dentro(x, z - 1)) continue; /* lo de adentro no se ve */
        var n = R(x * 0.45, y * 0.45, z * 0.45), m = A(x * 7 + y * 13 + z * 29), col;
        if (agua(x, y) && z > 0) { if (z === CORTE) w.push([x, y, z, m > 0.7 ? "#6fd0f2" : "#3fa9dd"]); else v.push([x, y, z, "#2f86b8"]); continue; }
        if (y === a) col = T.mezcla(n > 0.5 ? "#79cc52" : "#62b544", m > 0.5 ? "#8fdb62" : "#57a53d", m * 0.6);
        else if (y === a - 1) col = m > 0.45 ? "#5a9a3a" : "#8a5a30";
        else if (y > -5 + n * 2) col = T.mezcla("#a8703c", "#8f5a2e", m);
        else if (y > -10 + n * 3) col = m > 0.9 ? "#b79a78" : T.mezcla("#7f4e2a", "#6b4024", m);
        else col = n > 0.55 ? T.mezcla("#8b8f9b", "#777b89", m) : T.mezcla("#5f3a24", "#4f3120", m);
        v.push([x, y, z, col]);
      }
    }
    /* piedras, hueso y lombriz en la pared del corte */
    [[-9, -4], [-10, -4], [-9, -5], [11, -6], [12, -6], [12, -7], [11, -7], [13, -6], [7, -3], [-14, -3], [-15, -3]].forEach(function (p, i) { v.push([p[0], p[1], CORTE + 1, i % 2 ? "#a3a7b3" : "#8e929f"]); });
    [[-15, -6], [-14, -6], [-13, -6], [-12, -6], [-16, -5], [-16, -7], [-11, -5], [-11, -7]].forEach(function (p) { v.push([p[0], p[1], CORTE + 1, "#f3ead6"]); });
    isla = geo.voxeles(v, 1); charco = geo.voxeles(w, 1);
    v = [];
    for (var i = 0; i < 60; i++) { x = Math.round((A(i) - 0.5) * 40); z = Math.round(-11 + A(i + 70) * 15); if (!dentro(x, z) || !dentro(x + 1, z) || Math.hypot(x, z - 1) < 8) continue; y = alto(x, z) + 1; if (i % 3 === 0) { v.push([x, y, z, "#4f9a3c"]); v.push([x, y + 1, z, ["#ff7b6b", "#ffd45e", "#ffffff", "#c58cf0"][i % 4]]); } else if (i % 3 === 1) { v.push([x, y, z, "#6fbf4a"]); v.push([x + (i % 2), y, z, "#5aa53e"]); } else v.push([x, y, z, "#9da2ae"]); }
    /* arbustos y cerco */
    [[-17, -3], [17, -4], [14, 1]].forEach(function (p, k) { for (var a = -2; a <= 2; a++) for (var b = 0; b < 4; b++) for (var c = -2; c <= 2; c++) if (a * a + (b - 1) * (b - 1) + c * c < 5.6) v.push([p[0] + a, alto(p[0], p[1]) + 1 + b, p[1] + c, T.mezcla("#3f8f3a", "#5fb04a", A(a * 5 + b * 11 + c * 17 + k))]); });
    for (x = -21; x < -10; x++) { z = -6 + Math.round((x + 21) * 0.1); if (!dentro(x, z)) continue; y = Math.max(alto(x, z), alto(x, z)) + 1; if (x % 2) { v.push([x, y, z, "#e9d8b4"]); v.push([x, y + 1, z, "#e9d8b4"]); } else v.push([x, y + 1, z, "#d8c49c"]); }
    adornos = geo.voxeles(v, 1);
  }
  var cubo = geo.caja(1, 1, 1), cuboM = geo.voxeles([[0, 0, 0, "#ffffff"]], 1);

  /* ───── raíz: celdas en orden de crecimiento ───── */
  var RAIZ = [];
  (function () {
    var x = 0, y = -4, n = 0; while (y > -13) { RAIZ.push([x, y, n]); n++; if (y < -5 && A(y * 3) > 0.62) { x += A(y * 5) > 0.5 ? 1 : -1; RAIZ.push([x, y, n]); n++; } y--; }
    var rama = function (i0, dx, largo, sem) { var p = RAIZ[i0], x = p[0], y = p[1], t = p[2] + 2; for (var i = 0; i < largo; i++) { if (i % 3 === 2 || A(i + sem) > 0.66) y--; else x += dx; RAIZ.push([x, y, t]); t += 0.9; } };
    rama(2, 1, 9, 3); rama(3, -1, 10, 8); rama(6, 1, 7, 21); rama(7, -1, 6, 33);
  })();
  var RMAX = 0; RAIZ.forEach(function (r) { RMAX = Math.max(RMAX, r[2]); });

  /* ───── árbol: tronco fino en tercios de cubo, copa por capas ───── */
  var TZ = 1, RT = 11.2, copa = [], tronco = [], aro = [], cortezaAlta = null, tocon = null;
  function cortezaCol(x, y, z) { var s = R(Math.atan2(z, x) * 5 + 9, y * 0.13); return s > 0.56 ? "#6e4526" : s > 0.4 ? "#8d5b33" : "#a87243"; }
  function hacerArbol() {
    var L = 1 / 3, capa, y, x, z, v;
    for (capa = 0; capa < 6; capa++) { v = []; for (y = capa * 6; y < capa * 6 + 6; y++) { var r = RT + (y < 5 ? (5 - y) * 0.8 : 0) - (y > 24 ? (y - 24) * 0.12 : 0); for (x = -15; x <= 15; x++) for (z = -15; z <= 15; z++) { var d = Math.hypot(x, z) + (y < 5 ? Math.sin(Math.atan2(z, x) * 5) * 1.4 : 0); if (d <= r && (d > r - 2.2 || y === 35 || y === 11)) v.push([x, y, z, y === 11 && d < r - 1.5 ? "#6b4023" : cortezaCol(x, y, z)]); } } tronco.push(geo.voxeles(v, L)); }
    /* anillos: grupo k = distancia al centro */
    for (var k = 0; k <= 10; k++) { v = []; for (x = -12; x <= 12; x++) for (z = -12; z <= 12; z++) { d = Math.hypot(x, z); if (d <= RT && Math.min(10, Math.round(d)) === k) for (y = 0; y < 3; y++) v.push([x, y, z, k === 10 ? cortezaCol(x, y, z) : k % 2 ? T.mezcla("#f0c98e", "#e6b877", A(x * 7 + z * 3)) : k === 0 ? "#7a4a26" : T.mezcla("#a9683a", "#96592f", A(x * 5 + z * 11))]); } aro.push(geo.voxeles(v, L)); }
    var bolas = [[0, 17, 0, 7.6], [-6, 14.5, 1, 5], [6.2, 15, 0, 5.2], [0, 14, 4.6, 4.6], [1.5, 22, -1, 5], [-3.5, 20, 2, 4.6], [0, 15, -5, 4.6]], capas = {};
    for (x = -13; x <= 13; x++) for (y = 9; y <= 28; y++) for (z = -11; z <= 11; z++) { d = 99; bolas.forEach(function (b) { d = Math.min(d, Math.hypot(x - b[0], (y - b[1]) * 1.08, z - b[2]) - b[3]); }); d += (R(x * 0.7, y * 0.7, z * 0.7) - 0.5) * 1.5; if (d < 0 && d > -2) { var i = Math.floor((y - 9) / 2), lum = T.clamp((y - 9) / 18 + (A(x * 3 + y * 7 + z * 13) - 0.5) * 0.5); (capas[i] = capas[i] || []).push([x, y, z, A(x * 11 + y * 5 + z * 23) > 0.985 ? "#ff7b6b" : T.mezcla("#3c8f3c", "#93dc5c", lum)]); } }
    Object.keys(capas).forEach(function (i) { copa[+i] = geo.voxeles(capas[i], 1); });
  }

  /* ───── letras de cubos ───── */
  function letrero(txt, col) {
    var q = T.hacer("voxel-medir", 8, 8, function () {}).getContext("2d"); q.font = '700 8px "' + FN + '"';
    var w = Math.ceil(q.measureText(txt).width) + 4, n = T.lienzo(w, 14), k = n.getContext("2d", { willReadFrequently: true }); k.font = '700 8px "' + FN + '"'; k.textBaseline = "alphabetic"; k.fillStyle = "#000"; k.fillText(txt, 2, 10);
    var d = k.getImageData(0, 0, w, 14).data, g = [], x, y; for (x = 0; x < w; x++) for (y = 0; y < 14; y++) if (d[(y * w + x) * 4 + 3] > 110) { var i = Math.floor(x / 7); g[i] = g[i] || []; var c = T.mezcla(col, "#ffffff", 0.1 * (10 - y) / 8 + A(x + y * 9) * 0.05); g[i].push([x - Math.floor(w / 2), 10 - y, 0, c], [x - Math.floor(w / 2), 10 - y, -1, T.mezcla(col, "#000000", 0.25)]); }
    return { w: w, g: g.map(function (v) { return v && v.length ? geo.voxeles(v, 1) : null; }) };
  }
  var letreros = {};

  /* ───── carteles de pixel ───── */
  function escalon(c, x, y, w, h, q) { c.beginPath(); c.rect(x + q, y, w - 2 * q, h); c.rect(x, y + q, w, h - 2 * q); c.fill(); }
  function bloqueTierra(c, x, y, w, h, pasto) {
    var q = 12, cols = Math.ceil(w / q);
    c.fillStyle = "rgba(43,58,74,.28)"; escalon(c, x + 12, y + 26, w, h, q);
    c.fillStyle = "#4a2d1a"; escalon(c, x, y + 14, w, h, q); c.fillStyle = "#7a4a28"; escalon(c, x, y, w, h, q);
    c.save(); c.beginPath(); c.rect(x + q, y, w - 2 * q, h); c.rect(x, y + q, w, h - 2 * q); c.clip();
    for (var i = 0; i < cols; i++) for (var j = 0; j < h / q; j++) { var a = A(i * 3.1 + j * 17.7); if (a > 0.8) { c.fillStyle = a > 0.9 ? "#87542f" : "#6d4123"; c.fillRect(x + i * q, y + j * q, q, q); } }
    for (i = 0; i < cols; i++) { var n = 1 + Math.floor(A(i * 1.7 + 5) * 3); c.fillStyle = pasto; c.fillRect(x + i * q, y, q + 0.5, n * q); c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(x + i * q, y, q + 0.5, q * 0.5); c.fillStyle = "rgba(20,60,20,.25)"; c.fillRect(x + i * q, y + (n - 0.5) * q, q + 0.5, q * 0.5); }
    c.restore();
  }

  MybMotor.registrar("voxel", {
    fuentes: [FN],
    dibujar: function (c, e) {
      if (!isla) { hacerIsla(); hacerArbol(); }
      var ac = e.ac("#6cbf4b"), t = e.t, o = [], v = e.vertical, an = v || e.cuadrado;
      var baja = e.kl(1, 2.7, 0.35) * (RMAX + 1), brote = e.kl(1, 0.8, 2.9), crece = e.kl(2, 2.1, 0.1), sol = e.kl(2, 3.7, 0.1), abre = T.suave(e.kl(3, 0.9, 0.15)), anillo = e.kl(3, 2.5, 0.95) * 5.05;
      var dia = e.i < 2 ? 0.18 : e.i === 2 ? T.lerp(0.18, 0.72, T.suave(sol)) : 0.72;
      e.capa("cielo", function (k) { k.fillStyle = T.lin(k, 0, 0, 0, e.H, ["#a9dcf2", "#d3eef4", "#fbe9cf"]); k.fillRect(0, 0, e.W, e.H); k.fillStyle = T.rad(k, e.W / 2, e.H * 0.5, 0, e.H * 0.7, ["rgba(255,255,255,.55)", "rgba(255,255,255,0)"]); k.fillRect(0, 0, e.W, e.H); });

      var flota = Math.sin(t * 0.9) * 0.35, base = M.mover(0, flota, 0), p = function (x, y, z) { return M.mover(x, y + flota, z); };
      o.push({ g: isla, m: base }, { g: charco, m: base, propia: 0.35 + Math.sin(t * 3) * 0.08, esp: 0.4 }, { g: adornos, m: base });

      /* semilla */
      var parte = e.kl(1, 0.4, 0.1); if (e.i > 0 || t > 0.5) { var cae = e.i === 0 ? T.clamp((t - 0.9) / 0.8) : 1, sy = -2 + 13 * (1 - cae * cae) * (e.i === 0 ? 1 : 0), late = 1 + 0.12 * Math.sin(parte * Math.PI); [[0, 0, "#d99a4e"], [-1, 0, "#c27f38"], [1, 0, "#b8722f"], [0, -1, "#c98a42"], [0, 1, "#f0c07a"]].forEach(function (q) { o.push({ g: cubo, color: q[2], m: M.serie(p(q[0] * late, sy + q[1] * late, CORTE + 1.1), M.escala(q[1] ? 1 : 0.98)) }); }); }
      /* raíz cubo por cubo; cuando toca el agua, el agua sube */
      RAIZ.forEach(function (r, i) {
        var a = T.clamp(baja - r[2]); if (a <= 0) return;
        var s = T.rebote(a), sube = baja >= RMAX ? 1 : 0, ola = t > 5.2 || e.i > 1 ? Math.max(0, Math.sin(r[1] * 0.9 - t * 6)) : 0, moja = ola > 0.75 && (Math.abs(r[0]) < 4);
        o.push({ g: cubo, color: moja ? "#5cc6f0" : i % 3 ? "#f6e3b4" : "#e9cf93", propia: moja ? 0.6 : 0.18, m: M.serie(p(r[0], r[1] + (1 - s) * 0.6, CORTE + 1), M.escala(Math.max(0.05, s * (i > 14 ? 0.86 : 1)))) });
      });
      /* brote */
      if (brote > 0 && e.i < 3) { for (var i = 0; i < 6; i++) { var b = T.rebote(T.clamp(brote * 3 - i * 0.35)); if (b > 0) o.push({ g: cubo, color: i < 3 ? "#7ccf55" : "#a4e673", m: M.serie(i < 3 ? p(0, -0.6 + i, CORTE + (i ? 0.4 : 1) - i * 0.2) : p([-1, 1, 0][i - 3], 2.4 + (i === 5 ? 0.8 : 0), CORTE), M.escala(b * (crece > 0.2 ? Math.max(0.01, 1 - (crece - 0.2) * 8) : 1))) }); } }

      /* árbol */
      var sac = Math.sin(t * 1.4) * 0.012, mTr = function (y, q) { return M.serie(p(0, 0.5, TZ), M.escala(q, 1, q), M.mover(0, y, 0)); };
      if (crece > 0) {
        var alza = abre * 26, ma = M.serie(p(0, 0.5 + alza, TZ), M.giroZ(sac + abre * 0.25));
        tronco.forEach(function (g, i) {
          var k = T.clamp(crece * 11 - i * 0.8); if (k <= 0) return; var g1 = T.rebote(k) * T.lerp(0.5, 1, T.suave(crece * 1.3 - i * 0.05));
          if (i < 2) { if (i === 0 || abre < 0.02 || true) o.push({ g: g, m: mTr((1 - T.sal(k)) * 3, g1) }); } else o.push({ g: g, m: M.serie(ma, M.mover(0, (1 - T.sal(k)) * 4, 0), M.escala(g1, 1, g1)) });
        });
        copa.forEach(function (g, i) { var k = T.clamp(crece * 16 - 5 - i * 1.05); if (k <= 0) return; var q = T.sal(k); o.push({ g: g, propia: 0.06 + (e.i === 2 ? 0.1 * T.suave(sol * 1.4 - 0.3) : 0.1), m: M.serie(ma, M.mover(0, -0.5 + (1 - q) * 9, 0), M.escala(T.lerp(0.6, 1, q))) }); });
      }
      /* anillos: cada año empuja al siguiente hacia afuera */
      if (e.i === 3) aro.forEach(function (g, k) { var a = T.clamp(anillo - (k - 1) / 2), s = k === 0 || k === 10 ? 1 : a; if (s <= 0) return; var salto = Math.sin(T.clamp(a) * Math.PI) * 0.8; o.push({ g: g, propia: 0.1, m: p(0, 0.5 + 12.1 / 3 + salto - (1 - Math.min(1, s * 3)) * 0.8, TZ) }); });

      /* sol y luz */
      var ang = Math.PI * T.lerp(0.9, 0.24, e.i < 2 ? 0 : e.i === 2 ? T.suave(sol) : 1), radio = v ? 13 : 24, solP = [Math.cos(ang) * radio * (e.cuadrado ? 0.72 : 1), Math.sin(ang) * (v ? 27 : 17) + (v ? 6 : 7), -14];
      var ks = e.kl(2, 0.5) * (1 - abre);
      if (ks > 0) for (i = -2; i <= 2; i++) for (var j = -2; j <= 2; j++) if (Math.abs(i) + Math.abs(j) < 4) o.push({ g: cubo, color: (i + j) % 2 ? "#ffd45e" : "#ffe48c", propia: 1, sinSombra: true, m: M.serie(M.mover(solP[0] + i * 1.1, solP[1] + j * 1.1, solP[2]), M.escala(1.1 * ks)) });
      if (e.i === 2) for (i = 0; i < 26; i++) { var f = (e.lt * 0.75 + i / 26 * 1.0) % 1, vis = T.clamp(e.lt * 2 - 1.6) * (e.lt < 3.7 ? 1 : 0); if (!vis) continue; var hx = (A(i) - 0.5) * 17, hy = 15 + A(i + 30) * 10, hz = 5 - A(i + 60) * 4; o.push({ g: cubo, color: "#ffe27a", propia: 1, sinSombra: true, m: M.serie(M.mover(T.lerp(solP[0], hx, f), T.lerp(solP[1], hy, f), T.lerp(solP[2], hz, f)), M.giroY(t * 3 + i), M.escala(0.62 * vis * Math.sin(Math.min(1, f * 1.1) * Math.PI))) }); }
      /* nubes y mariposa */
      [[-19, 19, -16, 1], [20, 15, -18, 1.2], [6, 27, -20, 0.8]].forEach(function (n, q) { [[0, 0, 5, 2, 3], [-3, -0.4, 3, 1.4, 3], [3.2, -0.4, 3.4, 1.4, 3], [0.6, 1.2, 2.6, 1.6, 2]].forEach(function (b) { o.push({ g: cubo, color: "#ffffff", propia: 0.5, sinSombra: true, m: M.serie(M.mover(n[0] + b[0] * n[3] + Math.sin(t * 0.25 + q * 2) * 2.5, n[1] + (v ? 5 : 0) + b[1], n[2]), M.escala(b[2] * n[3], b[3] * n[3], b[4])) }); }); });
      var ma2 = [Math.sin(t * 0.8) * 7 - 7, 4 + Math.sin(t * 2.3) * 1.2, 5 + Math.cos(t * 0.8) * 2]; [-1, 1].forEach(function (l) { o.push({ g: cubo, color: "#ff9f5a", m: M.serie(M.mover(ma2[0], ma2[1], ma2[2]), M.giroZ(l * (0.3 + Math.abs(Math.sin(t * 13)) * 0.9)), M.mover(l * 0.45, 0, 0), M.escala(0.8, 0.14, 0.9)) }); });

      /* título hecho con cubos */
      if (t < 3.1) {
        var AN = v ? 25 : e.cuadrado ? 34 : 45, AL = v ? 18 : 12.6, partir = function (ml) { var r = []; e.titulo.split(/\s+/).forEach(function (w) { var u = r.length - 1; if (u >= 0 && (r[u] + " " + w).length <= ml) r[u] += " " + w; else r.push(w); }); return r; }, ren = null, mejor = 0;
        for (var ml = v ? 9 : e.cuadrado ? 12 : 13; ml < 34; ml++) { var pr = partir(ml), nt = Math.min(AN / (6 * Math.max.apply(0, pr.map(function (r) { return r.length; }))), AL / (pr.length * 11)); if (nt > mejor * 1.04) { mejor = nt; ren = pr; } }
        var ls = ren.map(function (r) { return letreros[r] || (letreros[r] = letrero(r, TINTA)); }), mw = 0; ls.forEach(function (l) { mw = Math.max(mw, l.w); });
        var paso = 11, lado = Math.min(AN / mw, AL / (ls.length * paso)), y0 = (v ? 6.8 : 7.4) + (ls.length - 1) * paso * lado;
        ls.forEach(function (l, r) { l.g.forEach(function (g, q) { if (!g) return; var en = T.rebote(T.clamp((t - 0.15 - q * Math.min(0.045, 0.5 / l.g.length) - r * 0.1) / 0.55)), sale = Math.max(0, t - 2.3 - A(q + r * 9) * 0.25), y = y0 - r * paso * lado + (1 - en) * -9 - sale * sale * 60; if (en <= 0 || y < -40) return; o.push({ g: g, propia: 0.12, m: M.serie(M.mover(0, y + flota, 4 + sale * 6), M.giroX(sale * 2), M.escala(lado * Math.max(0.05, en))) }); }); });
      }

      /* cámara */
      var K = [[0, 0, 6, 0, -0.3, 0.26, 49, 38], [2.4, 0, 5.6, 0, -0.22, 0.24, 47, 36], [3.4, 0, -6, 5, -0.2, 0.13, 32, 27], [6, 0, -6.4, 5, 0.1, 0.1, 30, 26], [7.2, 0, 8.6, 0, 0.2, 0.2, 40, 49], [9.9, 0, 9.4, 0, 0.42, 0.2, 40, 47], [11.1, 0, 4.4, 1, 0.12, 0.92, 13, 10.6], [14.3, 0, 4.3, 1, -0.16, 0.86, 11.6, 9.8]];
      var j2 = 0; while (j2 < K.length - 2 && t >= K[j2 + 1][0]) j2++; var a1 = K[j2], b1 = K[j2 + 1], kk = T.suave((t - a1[0]) / (b1[0] - a1[0])), q = a1.map(function (n, i) { return T.lerp(n, b1[i], kk); });
      var fov = 26, tg = Math.tan(fov * Math.PI / 360), fw = v ? (e.i === 0 || t < 3 ? 0.66 : 0.78) : 1, dist = Math.max(q[6] * fw / (2 * tg * e.W / e.H), q[7] / (2 * tg)), mira = [q[1], q[2] - (v ? 0.045 : 0.045) * dist * 2 * tg * Math.cos(q[5]), q[3] + 0.045 * dist * 2 * tg * Math.sin(q[5])];
      var esc = { ojo: [mira[0] + Math.sin(q[4]) * Math.cos(q[5]) * dist, mira[1] + Math.sin(q[5]) * dist, mira[2] + Math.cos(q[4]) * Math.cos(q[5]) * dist], mira: mira, fov: fov, luz: [T.lerp(-0.62, 0.5, dia), 0.86, 0.62], colorLuz: "#ffe6bd", cielo: "#9db4d6", suelo: "#8a7466", sombra: e.i === 3 && abre > 0.9 ? 12 : 27, objetos: o, lejos: 600, cerca: 2 };
      /* sombra de la isla sobre el vacío */
      var so = G.donde(esc, [0, -21, 0], 0, 0, e.W, e.H), an2 = e.H * 13 / (dist * tg); if (e.i < 3) { c.save(); c.translate(so[0], so[1]); c.scale(1, 0.18); T.F(c, T.C(0, 0, an2), T.rad(c, 0, 0, 0, an2, ["rgba(90,110,140,.42)", "rgba(90,110,140,.2)", "rgba(90,110,140,0)"])); c.restore(); }
      G.pintar(c, esc, 0, 0, e.W, e.H);

      /* cuántos años van, con la guía hasta el anillo nuevo */
      if (e.i === 3 && anillo > 0.4) {
        var na = T.clamp(Math.floor(anillo + 0.55), 1, 5), ka = T.rebote(e.kl(3, 0.35, 1.1)), lx = v ? e.W * 0.5 : e.cuadrado ? e.W * 0.8 : e.W * 0.82, ly = v ? 318 : e.cuadrado ? 178 : 250, pr = G.donde(esc, v ? [0, 5.6 + flota, TZ - na * 0.667] : [na * 0.667 * 0.8, 5.6 + flota, TZ - na * 0.667 * 0.6], 0, 0, e.W, e.H), sa = 1 + 0.12 * Math.max(0, Math.sin(T.clamp((anillo + 0.55) % 1 * 2.5) * Math.PI));
        c.fillStyle = "#fff8e6"; for (i = 0; i <= 16; i++) { var fx = Math.round(T.lerp(lx, pr[0], i / 16) / 10) * 10, fy = Math.round(T.lerp(ly, pr[1], i / 16) / 10) * 10; if (i % 2 === 0 || i === 16) c.fillRect(fx - 5, fy - 5, i === 16 ? 18 : 10, i === 16 ? 18 : 10); }
        c.save(); c.translate(lx, ly); c.scale(ka * sa, ka * sa); c.fillStyle = "rgba(43,58,74,.35)"; escalon(c, -112, -36, 232, 90, 10); c.fillStyle = "#fff8e6"; escalon(c, -120, -46, 232, 90, 10); T.texto(c, na + (na > 1 ? " años" : " año"), -4, -2, 46, FN, TINTA, 700); c.restore();
      }

      if (e.i === 0) return;
      /* carteles */
      var z = e.zTitulo, ot = { x: z.x, y: z.y + 3, w: z.w * 0.92, h: z.h * 0.6, max: 38, fuente: FN, peso: 700, color: "#ffffff" }, bt = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)), kt = Math.round(T.rebote(e.kl(1, 0.5, 0.6)) * 12) / 12;
      if (!an) { ot.x = 56 + bt.w / 2 + 30; bt = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); }
      c.save(); c.translate(0, (kt - 1) * 260); c.fillStyle = "rgba(43,58,74,.3)"; escalon(c, bt.x - 24, bt.y, bt.w + 60, bt.h + 24, 8); c.fillStyle = TINTA; escalon(c, bt.x - 30, bt.y - 14, bt.w + 60, bt.h + 24, 8); T.frase(c, e.titulo, ot); c.restore();
      z = e.zTexto; var kl = Math.round(T.rebote(e.kl(e.i, 0.45, 0.05)) * 14) / 14, ol = { x: z.x, y: z.y + 6, w: z.w - 90, h: z.h * 0.86, max: 62, fuente: FN, peso: 700, inter: 1.1 }, b2 = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, ol)), px = Math.round((b2.x - 46) / 12) * 12, pw = Math.ceil((b2.w + 92) / 12) * 12;
      c.save(); c.translate(0, (1 - kl) * 330); bloqueTierra(c, px, b2.y - 46, pw, b2.h + 74, ac); T.frase(c, e.txt, Object.assign({}, ol, { color: "#3a2211", y: ol.y + 5, x: ol.x + 5 })); T.frase(c, e.txt, Object.assign({}, ol, { color: "#fff8e6" })); c.restore();
    }
  });
})();
