/* Origami · ¿Cómo se pliega una grulla? La hoja es una malla con las marcas reales de la grulla: cada doblez gira caras planas. */
(function () {
  var T = MybMotor.T, G = T.g3, M = G.m, geo = G.geo, FN = "Zen Maru Gothic", PI = Math.PI, D2 = Math.SQRT2, TINTA = "#3a3430";
  var cos = Math.cos, sin = Math.sin, mez = function (a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  var res = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, uni = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cruz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  /* gira p alrededor de la recta a → b */
  function girar(p, a, b, g) { var k = uni(res(b, a)), v = res(p, a), c = cos(g), s = sin(g), x = cruz(k, v), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c); return [0, 1, 2].map(function (i) { return a[i] + v[i] * c + x[i] * s + k[i] * d; }); }

  var AC = [PI / 2, 0, -PI / 2, PI], AM = [PI * 0.75, PI / 4, -PI / 4, -PI * 0.75], AMf = [PI, 0, 0, -PI]; /* hacia dónde mira cada esquina y cada medio */
  var UQ = [0, 0.1465, 0, 0.128], FR = 0.72;
  /* estado: { junta, cierra, frente, dorso, cuello, cabeza, alas, aleteo } → puntos */
  function puntos(s) {
    var p = {}, al = s.junta * PI * 0.497, A = cos(al) * Math.SQRT1_2, B = sin(al), be = Math.atan2(B, A) - Math.acos(T.clamp(Math.SQRT1_2 / Math.hypot(A, B), -1, 1)), i;
    var dir = function (az, el) { return [cos(az) * cos(el), -sin(el), sin(az) * cos(el)]; };
    p.O = [0, 0, 0];
    for (i = 0; i < 4; i++) { var az = AM[i] + (AMf[i] - AM[i]) * s.cierra, m = dir(az, be); p["M" + i] = m; p["P" + i] = m.map(function (v) { return v * 0.5858; }); }
    for (i = 0; i < 4; i++) { var c = dir(AC[i], al); p["C" + i] = c.map(function (v) { return v * D2; }); p["H" + i] = c.map(function (v) { return v * 0.4142; }); }
    var y0 = -0.4142, e = 0.012 * s.cierra;
    [0, 2].forEach(function (q) {
      var z = q ? -1 : 1, k = q ? s.dorso : s.frente, a = "M" + (q ? 2 : 0), b = "M" + (q ? 3 : 1), pa = "P" + a[1], pb = "P" + b[1], l = q ? [1, 3] : [3, 1];
      if (k > 0) {
        var g = k * PI; p[a] = girar(p[a], p[pa], p["C" + l[0]], (q ? -1 : 1) * g * (l[0] === 3 ? 1 : 1) * 0.995); p[b] = girar(p[b], p[pb], p["C" + l[1]], -(q ? -1 : 1) * g * 0.995);
        if (s.alas === 0) p["C" + q] = [0, y0 - cos(g) * 1, z * (sin(g) + 0.03)];
      }
      if (s.alas > 0) {
        var th = PI * (1 - 0.44 * s.alas) + s.aleteo * 0.44 * s.alas, t2 = th + s.aleteo2 * 0.5 * s.alas - 0.12 * s.alas, w = function (x, r) { var r1 = Math.min(r, 0.5), r2 = r - r1; return [x, y0 - cos(th) * r1 - cos(t2) * r2, z * (sin(th) * r1 + sin(t2) * r2 + 0.03)]; };
        p["C" + q] = w(0, 1); p["V" + q] = w(0, 0.5); p["Va" + q] = w((q ? 1 : -1) * 0.2071, 0.5); p["Vb" + q] = w((q ? -1 : 1) * 0.2071, 0.5);
      } else { p["V" + q] = mez(p["H" + q], p["C" + q], 0.5); p["Va" + q] = mez(p[pa], p["C" + q], 0.5); p["Vb" + q] = mez(p[pb], p["C" + q], 0.5); }
      p["W" + a[1]] = mez(p[a], p["C" + q], 0.5); p["W" + b[1]] = mez(p[b], p["C" + q], 0.5);
      p["H" + q][2] += z * (e * 2 + 0.13 * s.alas); if (k > 0.5) { p[a][2] += z * e; p[b][2] += z * e; }
    });
    [1, 3].forEach(function (q) {
      var l = q === 1 ? 1 : -1, a = "M" + q, b = "M" + (q === 1 ? 2 : 0), pa = "P" + a[1], pb = "P" + b[1], pre = q === 1 ? p.C1 : p.C3, u = UQ[q], fino = 0.45 * s.cuello;
      p["Qa" + q] = mez(p[pa], pre, u); p["Qb" + q] = mez(p[pb], pre, u);
      [["Qa", pa], ["Qb", pb]].forEach(function (n) { p[n[0] + q] = mez(p[n[0] + q], p["H" + q], fino * 0.6); });
      if (s.cuello > 0) { var fin = q === 1 ? 0.62 : 0.98, ang = -PI / 2 + (PI / 2 + fin) * s.cuello; p["C" + q] = [l * cos(ang), y0 + sin(ang), 0]; }
      var C = p["C" + q], sep = 0.05 * s.cuello;
      p["R" + q] = mez(p["H" + q], C, FR); p["Ra" + q] = mez(p["Qa" + q], C, FR - 0.09); p["Rb" + q] = mez(p["Qb" + q], C, FR - 0.09); p["Sa" + q] = mez(p[a], C, FR); p["Sb" + q] = mez(p[b], C, FR);
      p["Qa" + q][2] += (q === 1 ? 1 : -1) * sep; p["Qb" + q][2] -= (q === 1 ? 1 : -1) * sep; p["Ra" + q][2] += (q === 1 ? 1 : -1) * sep * 0.6; p["Rb" + q][2] -= (q === 1 ? 1 : -1) * sep * 0.6;
      if (q === 3 && s.cabeza > 0) p.C3 = girar(C, p.R3, [p.R3[0], p.R3[1], 1], s.cabeza * 2.25);
    });
    return p;
  }
  /* caras: se ordenan una vez con la hoja plana para saber qué lado es el rojo */
  var CARAS = [];
  (function () {
    var plano = puntos({ junta: 0, cierra: 0, frente: 0, dorso: 0, cuello: 0, cabeza: 0, alas: 0, aleteo: 0, aleteo2: 0 }), pon = function () { for (var i = 0; i < arguments.length; i++) { var f = arguments[i], n = cruz(res(plano[f[1]], plano[f[0]]), res(plano[f[2]], plano[f[0]])); CARAS.push(n[1] < 0 ? [f[0], f[2], f[1]] : f); } };
    [0, 2].forEach(function (q) { var a = q ? 2 : 0, b = q ? 3 : 1, H = "H" + q, C = "C" + q, V = "V" + q; [[a, "Va" + q], [b, "Vb" + q]].forEach(function (l) { var P = "P" + l[0], Mm = "M" + l[0], W = "W" + l[0], X = l[1]; pon(["O", P, H], [P, X, H], [H, X, V], [X, C, V], [P, Mm, X], [Mm, W, X], [X, W, C]); }); });
    [1, 3].forEach(function (q) { var a = q, b = q === 1 ? 2 : 0, H = "H" + q, C = "C" + q, R = "R" + q; [[a, "a"], [b, "b"]].forEach(function (l) { var P = "P" + l[0], Mm = "M" + l[0], Q = "Q" + l[1] + q, X = "R" + l[1] + q, S = "S" + l[1] + q; pon(["O", P, H], [P, Q, H], [H, Q, X], [H, X, R], [R, X, C], [P, Q, Mm], [Mm, Q, X], [Mm, X, S], [S, X, C]); }); });
  })();
  var unidad = geo.tri(geo.malla(), [0, 0, 0], [1, 0, 0], [0, 1, 0], [[0.02, 0.02], [0.98, 0.02], [0.02, 0.98]]);
  function texPapel(cl, marca) {
    return T.hacer("origami-" + cl, 256, 256, function (k, w) {
      k.fillStyle = "#fff"; k.fillRect(0, 0, w, w); for (var i = 0; i < 1500; i++) { k.fillStyle = i % 2 ? "rgba(120,90,70,.07)" : "rgba(255,255,255,.35)"; k.fillRect(T.azar(i) * w, T.azar(i + 700) * w, 2 + T.azar(i + 3) * 5, 1.5); }
      if (marca) { k.strokeStyle = "rgba(70,20,10," + marca + ")"; k.lineWidth = 5; k.beginPath(); k.moveTo(3, w - 3); k.lineTo(w - 3, w - 3); k.lineTo(3, 3); k.closePath(); k.stroke(); k.strokeStyle = "rgba(255,255,255,.9)"; k.lineWidth = 3; k.beginPath(); k.moveTo(9, w - 10); k.lineTo(w - 18, w - 10); k.moveTo(9, w - 10); k.lineTo(9, 20); k.stroke(); }
    });
  }
  /* pega la hoja en la escena: cada cara es el triángulo unidad deformado, con frente y dorso de distinto color */
  function papel(o, p, m, frente, dorso, tex, simple) {
    CARAS.forEach(function (f) {
      var a = M.punto(m, p[f[0]]), b = M.punto(m, p[f[1]]), c = M.punto(m, p[f[2]]), u = res(b, a), v = res(c, a), n = cruz(u, v), l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-5) return; n = [n[0] / l, n[1] / l, n[2] / l]; var h = 0.007;
      o.push({ g: unidad, textura: tex, color: frente, m: [u[0], u[1], u[2], 0, v[0], v[1], v[2], 0, n[0], n[1], n[2], 0, a[0] + n[0] * h, a[1] + n[1] * h, a[2] + n[2] * h, 1] });
      o.push({ g: unidad, textura: tex, color: dorso, sinSombra: true, m: [u[0], u[1], u[2], 0, v[0], v[1], v[2], 0, -n[0], -n[1], -n[2], 0, a[0] - n[0] * h, a[1] - n[1] * h, a[2] - n[2] * h, 1] });
    });
  }
  var palito = geo.caja(1, 1, 1);
  function marca(o, m, a, b, k, color, g, trazos) { if (k <= 0) return; a = M.punto(m, a); b = M.punto(m, b); var n = trazos || 1; for (var i = 0; i < n; i++) { if (i / n > k) break; var p = mez(a, b, i / n), q = mez(a, b, Math.min(k, (i + (trazos ? 0.55 : 1)) / n)), d = res(q, p), L = Math.hypot(d[0], d[1], d[2]), x = uni(d), y = [0, 1, 0], z = uni(cruz(x, y)); y = cruz(z, x); o.push({ g: palito, color: color, propia: 0.5, sinSombra: true, m: [x[0] * L, x[1] * L, x[2] * L, 0, y[0] * 0.03, y[1] * 0.03, y[2] * 0.03, 0, z[0] * g, z[1] * g, z[2] * g, 0, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, 1] }); } }

  /* ───── tira plegada en acordeón: ahí vive el texto ───── */
  function acordeon(c, e, clave, txt, op, k, tapa, color) {
    if (k <= 0) return; var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, op)), mx = op.max * 0.6 + 14, my = op.max * 0.16 + 8, w = b.w + mx * 2, h = b.h + my * 2, s = e.px * 1.25;
    var tira = T.hacer("origami-t" + clave + txt + color + tapa + Math.round(w), w * s, h * s, function (q) { q.scale(s, s); q.fillStyle = tapa; q.fillRect(0, 0, w, h); for (var i = 0; i < 260; i++) { q.fillStyle = "rgba(120,90,70,.05)"; q.fillRect(T.azar(i) * w, T.azar(i + 60) * h, 10, 1.4); } T.frase(q, txt, Object.assign({}, op, { x: w / 2, y: h / 2, color: color })); });
    var n = Math.max(4, Math.round(w / (op.max * 1.7))), q = w / n, ancho = q * T.lerp(0.06, 1, k), incl = T.lerp(0.55, 0.055, k) * q, x0 = op.x - (ancho * n) / 2, y0 = b.y - my;
    c.save(); c.globalAlpha = Math.min(1, k * 4);
    [1, 0].forEach(function (sombra) {
      for (var i = 0; i < n; i++) {
        var baja = i % 2 ? 1 : -1, yi = i % 2 ? 0 : incl; c.save();
        if (sombra) { c.transform(ancho / q, (baja * incl) / q, 0, 1, x0 + i * ancho, y0 + yi + 16); c.fillStyle = "rgba(70,50,40,.17)"; c.filter = "none"; c.fillRect(-6, 0, q + 12, h + 4); c.restore(); continue; }
        c.transform(ancho / q, (baja * incl) / q, 0, 1, x0 + i * ancho, y0 + yi); c.drawImage(tira, i * q * s, 0, q * s, h * s, 0, 0, q + 0.6, h);
        c.fillStyle = i % 2 ? T.lin(c, 0, 0, q, 0, ["rgba(90,60,45,.17)", "rgba(90,60,45,.07)"]) : T.lin(c, 0, 0, q, 0, ["rgba(255,255,255,.0)", "rgba(255,255,255,.25)"]); c.fillRect(0, 0, q + 0.6, h); c.fillStyle = "rgba(90,60,45,.22)"; if (i) c.fillRect(-0.8, 0, 1.6, h); c.restore();
      }
    });
    c.restore();
  }

  MybMotor.registrar("origami", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#e0523f"), claro = T.mezcla(ac, "#fff3ec", 0.58), t = e.t, v = e.vertical, an = v || e.cuadrado, o = [], S = 2.5;
      var ida = function (n, a, d) { var l = e.desde(n) - a; return T.suave(l / (d * 0.42)) * (1 - T.suave((l - d * 0.58) / (d * 0.42))); };
      var d1 = ida(1, 0.25, 1.55), d2 = ida(1, 2.0, 1.6), junta = T.suave(e.kl(2, 1.05, 0.1)), cierra = T.suave(e.kl(2, 0.55, 1.05)), f1 = T.suave(e.kl(2, 0.85, 1.75)), f2 = T.suave(e.kl(2, 0.8, 2.55));
      var cu = T.suave(e.kl(3, 0.75, 0.15)), ca = T.suave(e.kl(3, 0.35, 0.85)), al = T.suave(e.kl(3, 0.8, 1.05)), vuela = T.suave(e.kl(3, 1.1, 1.8)), fa = Math.max(0, e.desde(3) - 1.8) * 6.4;
      var p = puntos({ junta: junta, cierra: cierra, frente: f1, dorso: f2, cuello: cu, cabeza: ca, alas: al, aleteo: sin(fa) * vuela, aleteo2: sin(fa - 1) * vuela });
      /* marcar los dobleces: media hoja da la vuelta y vuelve */
      if (d1 > 0) Object.keys(p).forEach(function (k) { if (p[k][0] > 0.001) p[k] = girar(p[k], [0, 0, -1], [0, 0, 1], d1 * 3.02); });
      if (d2 > 0) { var A = [cos(PI / 4), 0, sin(PI / 4)], B = [-A[0], 0, -A[2]]; Object.keys(p).forEach(function (k) { var q = p[k]; if (q[0] * A[2] - q[2] * A[0] < -0.001) p[k] = girar(q, B, A, d2 * 3.02); }); }
      var gy = T.lerp(PI / 4 + 0.16, 0, T.suave(e.kl(2, 1.2, 0.1))) + T.lerp(0, 0.98, T.suave(e.kl(3, 1.2, 0.7))) + (e.i === 3 ? sin(t * 0.8) * 0.05 : 0), yO = Math.max(0.03, sin(junta * PI * 0.497) * D2 * S) + T.suave(e.kl(2, 0.6, 1)) * 0.25, incl = -0.22 * cierra * (1 - vuela);
      yO = T.lerp(yO, 2.45, T.suave(e.kl(3, 0.9, 0.2))) + vuela * (0.75 + sin(fa + 1.9) * 0.13);
      var esc1 = S * (1 + 0.16 * al), m = M.serie(M.mover(-0.2 * al, yO, T.lerp(0.4, 0, junta)), M.giroY(gy), M.giroX(incl), M.giroZ(-0.05 * vuela), M.escala(esc1));
      papel(o, p, m, ac, claro, texPapel("vivo", junta > 0 ? 0.16 : 0));
      /* guía punteada y la marca que queda */
      if (e.i === 1) { var up = function (q) { return [q[0], q[1] + 0.006, q[2]]; }; marca(o, m, up(p.C2), up(p.C0), e.kl(1, 0.35, 0), "#fff6ee", 0.05, d1 > 0 || e.lt > 1.5 ? 1 : 13); if (e.lt > 1.6) marca(o, m, up(p.M3), up(p.M1), e.kl(1, 0.35, 1.7), "#fff6ee", 0.05, d2 > 0 || e.lt > 3 ? 1 : 13); }

      /* mesa: pila de papeles, plegadera, grullas terminadas */
      var piso = geo.piso1 || (geo.piso1 = geo.quad(geo.malla(), [-60, 0, 60], [60, 0, 60], [60, 0, -60], [-60, 0, -60]));
      o.push({ g: piso, color: "#ebe6de", sinSombra: true });
      var cx = v ? 0.55 : e.cuadrado ? 0.72 : 1;
      ["#2f7f86", "#f0b64a", "#f4a79a", "#3c4f86", "#fff6ea", "#6fa58b", "#e88a4a"].forEach(function (q, i) { o.push({ g: palito, color: q, m: M.serie(M.mover((v ? 2.6 : 7.2 * cx), 0.04 + i * 0.075, v ? -7 : -4.4), M.giroY(0.3 + (T.azar(i) - 0.5) * 0.5), M.escala(3.1, 0.06, 3.1)) }); });
      o.push({ g: geos.plega, color: "#fbf1dd", esp: 0.35, m: M.serie(M.mover(v ? -2.9 : -6.6 * cx, 0.1, v ? 4.9 : 2.3), M.giroY(0.9), M.giroX(-PI / 2)) });
      var fija = geos.fija || (geos.fija = puntos({ junta: 1, cierra: 1, frente: 1, dorso: 1, cuello: 1, cabeza: 1, alas: 1, aleteo: 0.35, aleteo2: 0.2 })), tx = texPapel("vivo", 0.16);
      [[-6.7 * cx, -3.9, 0.9, "#2f7f86", "#bfe0dc", 0.8], [-3.9 * cx - (v ? 0.7 : 0), -6.2, 0.5, "#f0b64a", "#fbe6b8", -0.25]].forEach(function (g, i) {
        var u = T.suave(e.kl(3, 1.5, 2 + i * 0.25)), aq = u > 0 ? puntos({ junta: 1, cierra: 1, frente: 1, dorso: 1, cuello: 1, cabeza: 1, alas: 1, aleteo: 0.35 * (1 - u) + sin(fa + i * 1.7) * u, aleteo2: sin(fa - 1 + i * 1.7) * u }) : fija;
        papel(o, aq, M.serie(M.mover(g[0] + u * (i ? -0.5 : -0.3), 0.56 * 1.5 * g[2] + 0.02 + u * (v ? 6.2 + i * 1.6 : 3 + i * 1.3) + u * sin(t * 2 + i) * 0.15, g[1]), M.giroY(g[5]), M.giroX(0), M.escala(1.5 * g[2])), g[3], g[4], tx);
      });

      /* cámara */
      var K = [[0, 0, 0.2, 0, 0.9, 12.6, 9.6], [2.4, 0, 0.1, 0, 0.88, 11.8, 9], [3.4, 0, 0.3, 0, 0.86, 10.6, 8.4], [6, 0, 0.3, 0, 0.8, 10, 8], [7.1, 0, 1.75, 0, 0.36, 8.6, 6.4], [8.2, 0, 1.9, 0, 0.3, 8.4, 6.6], [9.4, 0, 2.55, 0, 0.26, 9.2, 8.1], [10.2, 0, 2.5, 0, 0.26, 9.2, 7.8], [11.4, 0, 2.4, 0, 0.3, 9, 6.1], [14.3, 0, 2.75, 0, 0.2, 9.4, 6.6]];
      var j = 0; while (j < K.length - 2 && t >= K[j + 1][0]) j++; var kk = T.suave((t - K[j][0]) / (K[j + 1][0] - K[j][0])), q = K[j].map(function (n, i) { return T.lerp(n, K[j + 1][i], kk); });
      var fov = 30, tg = Math.tan(fov * PI / 360), dist = Math.max(q[5] * (v ? 0.72 : e.cuadrado ? 0.92 : 1) / (2 * tg * e.W / e.H), q[6] * (e.cuadrado ? 1.12 : 1) / (2 * tg)), corr = dist * tg * 2 * (e.i === 0 ? -0.14 : 0.055), kc = T.suave(e.kl(1, 0.9, 0)); corr = dist * tg * 2 * T.lerp(v ? -0.06 : -0.12, v ? 0.05 : 0.045, kc);
      var mira = [q[1], q[2] - corr * cos(q[4]), q[3] + corr * sin(q[4])], ojo = [mira[0] + 0.02 * dist, mira[1] + sin(q[4]) * dist, mira[2] + cos(q[4]) * dist];
      G.pintar(c, { ojo: ojo, mira: mira, fov: fov, luz: [-0.62, 0.92, 0.5], colorLuz: "#f2e6d4", cielo: "#8f8a90", suelo: "#75685f", sombra: 9.5, fondo: "#cfc6bb", niebla: { color: "#cfc6bb", desde: dist + 4, hasta: dist + 26 }, objetos: o }, 0, 0, e.W, e.H);
      e.capa("luz", function (k) { k.fillStyle = T.rad(k, e.W * 0.36, e.H * 0.34, e.H * 0.2, Math.hypot(e.W, e.H) * 0.66, ["rgba(255,250,240,.22)", "rgba(255,240,225,0)", "rgba(90,62,48,.34)"]); k.fillRect(0, 0, e.W, e.H); });

      if (t < 2.75) { var kt = T.suave(T.clamp((t - 0.1) / 0.8)) * (1 - T.suave((t - 2.4) / 0.35)); acordeon(c, e, "g", e.titulo, { x: e.W / 2, y: v ? e.H * 0.235 : e.H * 0.21, w: e.W * (v ? 0.74 : 0.76), h: v ? 330 : 210, max: v ? 104 : 112, fuente: FN, peso: 700, inter: 1.12 }, kt, "#fffaf1", TINTA); }
      if (e.i === 0) return;
      var z = e.zTitulo; acordeon(c, e, "c", e.titulo, { x: z.x, y: z.y, w: z.w * 0.86, h: z.h * 0.62, max: 40, fuente: FN, peso: 700 }, T.suave(e.kl(1, 0.6, 0.4)), "#fffaf1", TINTA);
      z = e.zTexto; acordeon(c, e, "l", e.txt, { x: z.x, y: z.y, w: z.w * 0.84, h: z.h * 0.8, max: 66, fuente: FN, peso: 700, inter: 1.16 }, T.suave(e.kl(e.i, 0.65, 0.05)), ac, T.brillo(ac) > 0.62 ? TINTA : "#fffaf1");
    }
  });
  var geos = { plega: geo.prisma([[-2.1, -0.16], [1.6, -0.26], [2.1, -0.12], [2.35, 0.06], [2.0, 0.24], [-2.0, 0.24], [-2.3, 0.05]], 0.12) };
})();
