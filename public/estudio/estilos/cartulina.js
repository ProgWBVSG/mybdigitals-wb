/* Modelos de cartulina · ¿Cómo llega tu pedido? */
(function () {
  var T = MybMotor.T, G = T.g3, M = G.m, geo = G.geo, FN = "Baloo 2", PI = Math.PI;
  var CREMA = "#fffdf6", AZUL = "#2f6fc4", AZUL2 = "#1f4b8a", VERDE = "#2f7a4d", TINTA = "#22304a";

  /* ───── papel impreso ───── */
  function grano(k, w, h, f) {
    var g = T.hacer("cartulina-grano", 256, 256, function (q) { var d = q.createImageData(256, 256); for (var i = 0; i < d.data.length; i += 4) { var v = T.azar(i * 0.731) * 0.7 + T.azar((i >> 5) * 1.7) * 0.3; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0; d.data[i + 3] = Math.abs(v - 0.5) * 60; } q.putImageData(d, 0, 0); });
    k.save(); k.globalAlpha = f || 0.5; k.fillStyle = k.createPattern(g, "repeat"); k.fillRect(0, 0, w, h); k.restore();
  }
  function puntos(k, x1, y1, x2, y2, color, a) { k.save(); k.setLineDash([9, 7]); k.lineCap = "butt"; k.strokeStyle = color || "rgba(30,40,60,.45)"; k.lineWidth = a || 2.4; k.beginPath(); k.moveTo(x1, y1); k.lineTo(x2, y2); k.stroke(); k.restore(); }
  function carton(k, w, h, color) { k.fillStyle = color; k.fillRect(0, 0, w, h); k.fillStyle = T.lin(k, 0, 0, 0, h, ["rgba(255,255,255,.12)", "rgba(255,255,255,0)", "rgba(40,20,0,.12)"]); k.fillRect(0, 0, w, h); }
  function cerrar(k, w, h) { grano(k, w, h, 0.45); puntos(k, 9, 9, w - 9, 9, "rgba(20,30,50,.28)", 2); puntos(k, 9, h - 9, w - 9, h - 9, "rgba(20,30,50,.28)", 2); k.strokeStyle = "rgba(255,255,255,.95)"; k.lineWidth = 5; k.strokeRect(0, 0, w, h); }

  /* caja con las seis caras impresas en una sola textura */
  var CARAS = ["frente", "derecha", "atras", "izquierda", "arriba", "abajo"];
  var geos = {};
  function geoBloque(w, h, d) {
    var cl = w + "," + h + "," + d; if (geos[cl]) return geos[cl];
    var x = w / 2, z = d / 2, m = geo.malla(), q = [
      [[-x, 0, z], [x, 0, z], [x, h, z], [-x, h, z]], [[x, 0, z], [x, 0, -z], [x, h, -z], [x, h, z]], [[x, 0, -z], [-x, 0, -z], [-x, h, -z], [x, h, -z]],
      [[-x, 0, -z], [-x, 0, z], [-x, h, z], [-x, h, -z]], [[-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z]], [[-x, 0, -z], [x, 0, -z], [x, 0, z], [-x, 0, z]]];
    q.forEach(function (c, i) {
      var u0 = (i % 3) / 3 + 0.002, u1 = u0 + 1 / 3 - 0.004, v1 = 1 - Math.floor(i / 3) / 2 - 0.003, v0 = v1 - 0.494;
      geo.tri(m, c[0], c[1], c[2], [[u0, v0], [u1, v0], [u1, v1]]); geo.tri(m, c[0], c[2], c[3], [[u0, v0], [u1, v1], [u0, v1]]);
    });
    return (geos[cl] = m);
  }
  /* pinta(k, cara, w, h) en centésimas de unidad */
  function bloque(clave, w, h, d, pinta, L) {
    L = L || 320;
    return { g: geoBloque(w, h, d), textura: T.hacer("cartulina-" + clave, L * 3, L * 2, function (k) {
      CARAS.forEach(function (n, i) {
        var a = (i === 1 || i === 3 ? d : w) * 100, b = (i > 3 ? d : h) * 100;
        k.save(); k.beginPath(); k.rect((i % 3) * L, Math.floor(i / 3) * L, L, L); k.clip(); k.translate((i % 3) * L, Math.floor(i / 3) * L); k.scale(L / a, L / b); pinta(k, n, a, b); cerrar(k, a, b); k.restore();
      });
    }) };
  }
  /* hoja que se dobla: bisagra en y = 0, frente impreso hacia +z, dorso liso */
  function hojaGeo(w, h, dorso) {
    var cl = "h" + w + "," + h + dorso; if (geos[cl]) return geos[cl];
    var m = geo.malla(), x = w / 2, e = 0.012;
    if (!dorso) geo.quad(m, [-x, 0, e], [x, 0, e], [x, h, e], [-x, h, e]); else geo.quad(m, [x, 0, -e], [-x, 0, -e], [-x, h, -e], [x, h, -e]);
    return (geos[cl] = m);
  }
  function hoja(o, m, w, h, tex, dorso) { o.push({ g: hojaGeo(w, h, false), m: m, textura: tex }); o.push(typeof dorso === "string" ? { g: hojaGeo(w, h, true), m: m, color: dorso } : { g: hojaGeo(w, h, true), m: m, textura: dorso || tex }); }
  function lam(clave, w, h, fn, esc) { esc = esc || 120; return T.hacer("cartulina-" + clave, w * esc, h * esc, function (k, a, b) { k.scale(a / (w * 100), b / (h * 100)); fn(k, w * 100, h * 100); }); }
  function letra(k, s, x, y, tam, color, peso, al) { T.texto(k, s, x, y, tam, FN, color, peso || 800, al); }

  /* solapas para pegar, acostadas alrededor de una base w × d */
  function solapas(w, d) {
    var cl = "s" + w + "," + d; if (geos[cl]) return geos[cl]; var m = geo.malla(), a = 0.34, y = 0.02;
    var una = function (L, giro, lejos) { var g = geo.malla(), c = M.serie(M.giroY(giro), M.mover(0, 0, lejos)), P = function (x, z) { var p = M.punto(c, [x, y, z]); return [p[0], p[1], p[2]]; }; geo.quad(g, P(-L / 2 + 0.05, 0), P(L / 2 - 0.05, 0), P(L / 2 - 0.3, a), P(-L / 2 + 0.3, a), "#f4efe2"); ["p", "n", "u", "c"].forEach(function (q) { m[q] = m[q].concat(g[q]); }); };
    una(w, 0, d / 2); una(d, PI / 2, w / 2); una(d, -PI / 2, w / 2); return (geos[cl] = m);
  }

  /* ───── mesa y base de corte ───── */
  var base = geo.malla(), mesa = geo.malla();
  for (var i = -4; i < 6; i++) for (var j = -2; j < 2; j++) geo.quad(base, [i * 8, 0, j * 8 + 8], [i * 8 + 8, 0, j * 8 + 8], [i * 8 + 8, 0, j * 8], [i * 8, 0, j * 8]);
  for (i = -4; i < 5; i++) for (j = -3; j < 3; j++) geo.quad(mesa, [i * 14, -0.12, j * 14 + 14], [i * 14 + 14, -0.12, j * 14 + 14], [i * 14 + 14, -0.12, j * 14], [i * 14, -0.12, j * 14]);
  function texBase() {
    return T.hacer("cartulina-base", 1024, 1024, function (k, w) {
      k.fillStyle = "#2b7449"; k.fillRect(0, 0, w, w);
      for (var i = 0; i < 90; i++) { var x = T.azar(i) * w, y = T.azar(i + 50) * w, r = 60 + T.azar(i + 9) * 170; k.fillStyle = T.rad(k, x, y, 0, r, [T.azar(i + 3) > 0.5 ? "rgba(110,190,130,.07)" : "rgba(5,40,25,.09)", "rgba(0,0,0,0)"]); k.fillRect(0, 0, w, w); }
      for (var l = 0; l <= 32; l++) { var p = (l / 32) * w; k.strokeStyle = l % 4 === 0 ? "rgba(222,245,214,.55)" : "rgba(210,240,205,.16)"; k.lineWidth = l % 4 === 0 ? 2.6 : 1.4; k.beginPath(); k.moveTo(p, 0); k.lineTo(p, w); k.moveTo(0, p); k.lineTo(w, p); k.stroke(); }
      k.strokeStyle = "rgba(222,245,214,.22)"; k.lineWidth = 2; k.beginPath(); k.moveTo(0, w); k.lineTo(w, 0); k.stroke();
      for (i = 0; i < 26; i++) { k.strokeStyle = "rgba(8,45,28," + (0.2 + T.azar(i) * 0.3) + ")"; k.lineWidth = 1.5; x = T.azar(i + 70) * w; y = T.azar(i + 90) * w; var g = T.azar(i + 30) * 3; k.beginPath(); k.moveTo(x, y); k.lineTo(x + Math.cos(g) * 130, y + Math.sin(g) * 130); k.stroke(); }
      grano(k, w, w, 0.35);
    });
  }
  function texMesa() {
    return T.hacer("cartulina-mesa", 512, 512, function (k, w) { k.fillStyle = "#a8703f"; k.fillRect(0, 0, w, w); for (var i = 0; i < 260; i++) { var y = T.azar(i) * w, a = 8 * (T.azar(i + 4) - 0.5); k.strokeStyle = i % 3 ? "rgba(92,50,20,.16)" : "rgba(226,170,110,.18)"; k.lineWidth = 1 + T.azar(i + 1) * 3; k.beginPath(); k.moveTo(0, y); k.bezierCurveTo(w * 0.3, y + a, w * 0.7, y - a, w, y); k.stroke(); } });
  }

  /* ───── las piezas ───── */
  var CW = 1.8, CH = 1.2, CD = 1.4, CF = 0.7; /* la caja del pedido */
  function codigo(k, x, y, w, h) { k.fillStyle = "#1b1f2b"; var p = x, n = 0; while (p < x + w - 4) { var a = 2 + T.azar(n * 3 + 5) * 5; k.fillRect(p, y, a, h); p += a + 2.5 + T.azar(n * 7 + 1) * 4; n++; } }
  function pared(ac, w, h, lado) {
    return lam("pared" + lado + ac, w, h, function (k, a, b) { carton(k, a, b, ac); k.fillStyle = "rgba(255,253,246,.94)"; k.fillRect(0, b * 0.7, a, 9); if (lado === "f") { k.fillStyle = "rgba(255,253,246,.94)"; T.F(k, T.P([24, 56, 40, 36, 56, 56, 45, 56, 45, 72, 35, 72, 35, 56]), "rgba(255,253,246,.94)"); T.F(k, T.P([70, 56, 86, 36, 102, 56, 91, 56, 91, 72, 81, 72, 81, 56]), "rgba(255,253,246,.94)"); } cerrar(k, a, b); }, 200);
  }
  function dentro(w, h, t) { return lam("dentro" + w + h + t, w, h, function (k, a, b) { carton(k, a, b, "#fbf4e2"); puntos(k, 0, b - 3, a, b - 3, AZUL, 3.5); if (t) letra(k, t, a / 2, b * 0.55, 21, AZUL, 700); grano(k, a, b, 0.4); k.strokeStyle = "rgba(47,111,196,.75)"; k.lineWidth = 3; k.strokeRect(1.5, 1.5, a - 3, b - 3); }, 200); }
  function paquete(o, ac, m, arma, tapa, cinta, etiqueta) {
    var lados = [[CW, CD, "f"], [CD, CW, "l"], [CW, CD, "f"], [CD, CW, "l"]];
    hoja(o, M.serie(m, M.mover(0, 0.02, CD / 2), M.giroX(-PI / 2)), CW, CD, dentro(CW, CD, ""), ac);
    lados.forEach(function (l, i) {
      var a = T.suave(T.clamp(arma * 1.5 - (i % 2) * 0.5)), b = T.suave(T.clamp(tapa * 1.5 - (i % 2 ? 0 : 0.5))), n = M.serie(m, M.giroY((i * PI) / 2), M.mover(0, 0.03, l[1] / 2), M.giroX((1 - a) * PI * 0.5));
      hoja(o, n, l[0], CH, pared(ac, l[0], CH, l[2]), dentro(l[0], CH, "doblar"));
      hoja(o, M.serie(n, M.mover(0, CH, 0), M.giroX(-b * PI * (i % 2 ? 0.497 : 0.5) + (1 - a) * 0.06)), l[0] - 0.05, CF, lam("solapa" + ac + l[2], l[0], CF, function (k, p, q) { carton(k, p, q, T.mezcla(ac, "#ffffff", 0.16)); cerrar(k, p, q); }), dentro(l[0], CF, ""));
    });
    if (cinta > 0) { o.push({ g: geo.cintaPlana, m: M.serie(m, M.mover(-CW / 2, CH + 0.055, 0), M.escala(CW * Math.min(1, cinta), 1, 0.26)), color: "#e9dcb6", esp: 0.35 }); if (cinta > 0.9) o.push({ g: geo.cintaPlana, m: M.serie(m, M.mover(CW / 2 + 0.03, CH + 0.05, 0), M.giroZ(-PI / 2), M.escala(0.36, 1, 0.26)), color: "#e2d3a8", esp: 0.35 }); }
    if (etiqueta > 0) { var q = T.suave(etiqueta); hoja(o, M.serie(m, M.mover(0.3, 0.3 + (1 - q) * 2, CD / 2 + 0.05 + (1 - q) * 1.6), M.giroZ((1 - q) * -0.7 + 0.03)), 0.98, 0.66, lam("etiqueta", 0.98, 0.66, function (k, a, b) { k.fillStyle = "#ffffff"; k.fillRect(0, 0, a, b); k.fillStyle = AZUL; k.fillRect(0, 0, a, 14); codigo(k, 10, 22, a - 20, 27); k.fillStyle = "#1b1f2b"; k.fillRect(10, 54, 44, 4); k.fillRect(60, 54, 24, 4); }, 300), "#ffffff"); }
  }
  geo.cintaPlana = geo.cintaPlana || geo.quad(geo.malla(), [0, 0, 0.5], [1, 0, 0.5], [1, 0, -0.5], [0, 0, -0.5]);
  var taza = geo.unir([[geo.cilindro(0.3, 0.34, 0.62, 14), null, "#2f6fc4"], [geo.cilindro(0.345, 0.345, 0.05, 14), M.mover(0, 0.4, 0), "#fffdf6"], [geo.caja(0.08, 0.36, 0.1), M.mover(0.52, 0.32, 0), "#2f6fc4"], [geo.caja(0.24, 0.08, 0.1), M.mover(0.42, 0.48, 0), "#2f6fc4"], [geo.caja(0.24, 0.08, 0.1), M.mover(0.42, 0.16, 0), "#2f6fc4"]]);

  function texDeposito() {
    return function (k, n, w, h) {
      carton(k, w, h, n === "arriba" ? "#dfe6ee" : CREMA);
      if (n === "frente") {
        k.fillStyle = AZUL; k.fillRect(0, 0, w, 78); letra(k, "DEPÓSITO", w / 2, 46, 62, CREMA);
        k.fillStyle = "#27405f"; k.fillRect(70, 118, w - 140, h - 118);
        for (var f = 0; f < 3; f++) { var y = 205 + f * 92; k.fillStyle = "#e6b25c"; k.fillRect(70, y, w - 140, 9); for (var i = 0; i < 9; i++) { var a = 46 + T.azar(i + f * 11) * 26, b = 34 + T.azar(i * 3 + f) * 34, x = 88 + i * 82; k.fillStyle = ["#f2932b", "#fffdf6", "#d9a566", "#7fb0e8", "#e8694c"][Math.floor(T.azar(i * 5 + f * 7) * 5)]; k.fillRect(x, y - b, a, b); k.fillStyle = "rgba(30,40,60,.25)"; k.fillRect(x + a * 0.42, y - b, a * 0.16, b); } }
        k.fillStyle = "#cfd8e2"; k.fillRect(70, 118, w - 140, 30); for (i = 0; i < 4; i++) { k.fillStyle = "rgba(30,50,80,.25)"; k.fillRect(70, 124 + i * 7, w - 140, 2); }
        k.strokeStyle = TINTA; k.lineWidth = 5; k.strokeRect(70, 118, w - 140, h);
      } else if (n !== "arriba") { k.fillStyle = AZUL; k.fillRect(0, 0, w, 78); for (i = 0; i < 6; i++) { k.fillStyle = "rgba(47,111,196,.18)"; k.fillRect(0, 110 + i * 60, w, 18); } }
    };
  }
  function texCaja(col) { return function (k, n, w, h) { carton(k, w, h, col); k.fillStyle = "rgba(255,253,246,.8)"; if (n === "arriba" || n === "frente") k.fillRect(w * 0.42, 0, w * 0.16, n === "arriba" ? h : h * 0.3); if (n === "frente") { k.fillRect(w * 0.08, h * 0.62, w * 0.34, h * 0.26); codigo(k, w * 0.11, h * 0.67, w * 0.28, h * 0.14); } }; }

  function lateral(ac) {
    return lam("lateral" + ac, 3.6, 2.2, function (k, w, h) {
      carton(k, w, h, CREMA); T.F(k, T.P([0, h, 0, h * 0.72, w * 0.3, h * 0.72, w * 0.52, h * 0.42, w, h * 0.42, w, h]), ac); T.F(k, T.P([0, h * 0.72, w * 0.3, h * 0.72, w * 0.52, h * 0.42, w, h * 0.42, w, h * 0.36, w * 0.5, h * 0.36, w * 0.28, h * 0.66, 0, h * 0.66]), AZUL);
      letra(k, "ENVÍOS", 24, 52, 74, AZUL2, 800, "left"); for (var i = 0; i < 3; i++) { k.fillStyle = CREMA; k.fillRect(w * 0.6 + i * 30, h * 0.66, 18, 42); } cerrar(k, w, h);
    }, 170);
  }
  function rueda() {
    return T.hacer("cartulina-rueda", 128, 128, function (k) { k.fillStyle = "#2a2f3d"; k.fillRect(0, 0, 128, 128); T.F(k, T.C(64, 64, 40), CREMA); T.F(k, T.C(64, 64, 30), "#c9d2de"); for (var i = 0; i < 5; i++) { var a = (i / 5) * 6.283; T.F(k, T.C(64 + Math.cos(a) * 19, 64 + Math.sin(a) * 19, 6), "#5a6478"); } T.F(k, T.C(64, 64, 8), "#5a6478"); });
  }
  var llanta = geo.cilindro(0.46, 0.46, 0.3, 16), tapaR = geo.malla();
  for (i = 0; i < 16; i++) { var A = (i / 16) * 6.2832, B = ((i + 1) / 16) * 6.2832, U = function (a) { return [0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5]; }; geo.tri(tapaR, [0, 0, 0.005], [Math.cos(A) * 0.46, Math.sin(A) * 0.46, 0.005], [Math.cos(B) * 0.46, Math.sin(B) * 0.46, 0.005], [[0.5, 0.5], U(A), U(B)]); }
  function camion(o, ac, x, z, puerta, anda, t) {
    var s = Math.sin(t * 22) * 0.025 * anda, m = M.serie(M.mover(x, s, z), M.giroZ(anda * 0.012 * Math.sin(t * 13)));
    var W = 3.6, H = 2.2, D = 2, y = 0.62, lat = lateral(ac), liso = lam("liso", 2, 2, function (k, w, h) { carton(k, w, h, CREMA); cerrar(k, w, h); });
    hoja(o, M.serie(m, M.mover(0, y, D / 2)), W, H, lat, "#e7dfcb"); hoja(o, M.serie(m, M.mover(0, y, -D / 2), M.giroY(PI)), W, H, liso, "#e7dfcb");
    hoja(o, M.serie(m, M.mover(W / 2, y, 0), M.giroY(PI / 2)), D, H, liso, "#d8cfb9"); hoja(o, M.serie(m, M.mover(0, y + H, D / 2), M.giroX(-PI / 2)), W, D, liso, "#d8cfb9"); hoja(o, M.serie(m, M.mover(0, y, D / 2), M.giroX(-PI / 2)), W, D, liso, "#c9bfa8");
    hoja(o, M.serie(m, M.mover(-W / 2, y, 0), M.giroY(-PI / 2), M.giroX((1 - puerta) * 1.86)), D, H, lam("puerta" + ac, D, H, function (k, w, h) { carton(k, w, h, ac); k.fillStyle = CREMA; k.fillRect(w / 2 - 3, 0, 6, h); k.fillRect(w * 0.36, h * 0.5, 8, 34); k.fillRect(w * 0.6, h * 0.5, 8, 34); cerrar(k, w, h); }), lam("rampa", D, H, function (k, w, h) { carton(k, w, h, "#f1e6cc"); for (var i = 1; i < 9; i++) puntos(k, 14, (i * h) / 9, w - 14, (i * h) / 9, AZUL, 3); cerrar(k, w, h); }));
    var cab = bloque("cabina" + ac, 1.5, 1.75, 1.9, function (k, n, w, h) {
      carton(k, w, h, ac); var vid = function (x, y, a, b) { T.F(k, T.R(x, y, a, b, 12), "#bfe0f5"); T.F(k, T.P([x + a * 0.15, y + b, x + a * 0.45, y, x + a * 0.62, y, x + a * 0.32, y + b]), "rgba(255,255,255,.6)"); T.S(k, T.R(x, y, a, b, 12), TINTA, 4); };
      if (n === "frente") { vid(54, 22, 78, 62); k.fillStyle = CREMA; k.fillRect(0, h * 0.62, w, 9); T.F(k, T.R(18, h * 0.55, 22, 7, 3), TINTA); puntos(k, 44, 14, 44, h - 14, CREMA, 3); }
      if (n === "atras") vid(20, 22, 78, 62);
      if (n === "derecha") { vid(20, 20, w - 40, 66); T.F(k, T.C(34, h - 40, 15), "#ffe9a8"); T.F(k, T.C(w - 34, h - 40, 15), "#ffe9a8"); T.S(k, T.C(34, h - 40, 15), TINTA, 4); T.S(k, T.C(w - 34, h - 40, 15), TINTA, 4); for (var i = 0; i < 4; i++) { k.fillStyle = CREMA; k.fillRect(66, h - 56 + i * 9, w - 132, 4); } }
    });
    o.push({ g: cab.g, textura: cab.textura, m: M.serie(m, M.mover(W / 2 + 0.9, 0.42, 0)) });
    o.push({ g: geo.caja1 || (geo.caja1 = geo.caja(1, 1, 1)), color: "#3a4256", m: M.serie(m, M.mover(0.5, 0.5, 0), M.escala(4.9, 0.16, 1.6)) });
    [-1.05, 2.6].forEach(function (rx) { [1, -1].forEach(function (l) { o.push({ g: llanta, color: "#2a2f3d", m: M.serie(M.mover(x + rx, 0.46, z + l * 0.82), M.giroX(l * PI / 2)) }); if (l > 0) o.push({ g: tapaR, textura: rueda(), m: M.serie(M.mover(x + rx, 0.46, z + 1.125), M.giroZ(-x / 0.46)) }); }); });
  }

  /* figuras troqueladas con su pie */
  function troquel(clave, ac) {
    return lam("fig" + clave + ac, 1.5, 2.4, function (k, w, h) {
      var pers = function () {
        var ella = clave === "vecina", ropa = ella ? "#e8694c" : AZUL, cara = ella ? "#c98a5e" : "#f0bd92", pelo = ella ? "#3b2620" : "#6b4227";
        k.lineJoin = "round"; k.lineCap = "round";
        k.fillStyle = ella ? "#33456b" : "#39435c"; k.fillRect(50, 150, 22, 68); k.fillRect(80, 150, 22, 68); T.F(k, T.R(42, 212, 32, 16, 6), "#22283a"); T.F(k, T.R(78, 212, 32, 16, 6), "#22283a");
        if (ella) { T.L(k, [48, 100, 22, 66], ropa, 20); T.L(k, [104, 100, 130, 66], ropa, 20); T.F(k, T.C(20, 58, 11), cara); T.F(k, T.C(132, 58, 11), cara); } else { T.L(k, [50, 104, 34, 138, 62, 146], ropa, 19); T.L(k, [102, 104, 118, 138, 90, 146], ropa, 19); }
        T.F(k, T.R(44, 88, 64, 72, 16), ropa); if (!ella) { k.fillStyle = ac; k.fillRect(44, 118, 64, 11); } else { T.F(k, T.R(58, 104, 36, 40, 6), "#fff1d8"); }
        if (ella) T.F(k, T.E(76, 48, 35, 37), pelo); T.F(k, T.C(76, 54, 28), cara);
        if (ella) { T.F(k, function (q) { q.arc(76, 50, 30, PI, 0); q.quadraticCurveTo(80, 34, 46, 50); }, pelo); } else { T.F(k, function (q) { q.arc(76, 46, 29, PI, 0); }, ac); T.F(k, T.R(72, 40, 46, 9, 4), T.mezcla(ac, "#5a2a00", 0.25)); }
        T.F(k, T.C(67, 56, 3.4), "#2a1c18"); T.F(k, T.C(87, 56, 3.4), "#2a1c18"); T.S(k, function (q) { q.arc(77, 62, 9, 0.35, PI - 0.35); }, "#2a1c18", 3); T.F(k, T.C(59, 64, 5), "rgba(230,90,80,.35)"); T.F(k, T.C(94, 64, 5), "rgba(230,90,80,.35)");
      };
      /* borde blanco del troquel */
      var s = T.tela("cartulina-sil", w, h), q = s.getContext("2d"), viejo = k; k = q; pers(); k = viejo; q.globalCompositeOperation = "source-in"; q.fillStyle = CREMA; q.fillRect(0, 0, w, h);
      for (var a = 0; a < 20; a++) k.drawImage(s, Math.cos(a / 20 * 6.283) * 6, Math.sin(a / 20 * 6.283) * 6); T.F(k, T.R(30, 222, 92, 18, 4), CREMA); pers();
    }, 200);
  }
  function figura(o, clave, ac, x, y, z, giro, alto) { var h = 2.4 * (alto || 1); o.push({ g: hojaGeo(1.5, 2.4, false), textura: troquel(clave, ac), dosCaras: true, m: M.serie(M.mover(x, y, z), M.giroZ(giro), M.escala(alto || 1)) }); if (y < 0.05) o.push({ g: solapas(0.7, 0.05), m: M.mover(x, 0.005, z + 0.02) }); }

  /* casa con la puerta calada de verdad */
  var techo = geo.malla(); function texTejas(ac) { return lam("tejas" + ac, 3.4, 2.6, function (k, w, h) { carton(k, w, h, "#e06a3c"); for (var f = 0; f < 9; f++) for (var c = 0; c < 13; c++) { var x = c * 28 + (f % 2) * 14 - 14, y = f * 30; T.F(k, function (q) { q.moveTo(x, y); q.lineTo(x + 28, y); q.lineTo(x + 28, y + 16); q.quadraticCurveTo(x + 14, y + 38, x, y + 16); }, T.mezcla("#d95f33", "#f08a55", T.azar(f * 13 + c))); T.S(k, function (q) { q.moveTo(x, y + 16); q.quadraticCurveTo(x + 14, y + 38, x + 28, y + 16); }, "rgba(110,35,10,.45)", 2); } cerrar(k, w, h); }); }
  function casa(o, ac, x, z, abre) {
    var W = 5.2, H = 3, D = 3.6, P = 1.7;
    var frente = lam("casaF", W, H + P, function (k, w, h) {
      k.beginPath(); k.moveTo(0, h); k.lineTo(0, P * 100); k.lineTo(w / 2, 0); k.lineTo(w, P * 100); k.lineTo(w, h); k.closePath(); k.save(); k.clip(); carton(k, w, h, "#fbe9c6"); grano(k, w, h, 0.4);
      for (var i = 0; i < 7; i++) puntos(k, 0, P * 100 + i * 46, w, P * 100 + i * 46, "rgba(190,130,60,.28)", 2);
      k.fillStyle = "#8fbf86"; for (i = 0; i < 14; i++) T.F(k, T.C(i * 42, h - 4, 20 + T.azar(i) * 12), i % 2 ? "#7db274" : "#94c98a");
      var ven = function (x, y, a, b) { T.F(k, T.R(x - 9, y - 9, a + 18, b + 18, 3), CREMA); k.fillStyle = "#a9d5ef"; k.fillRect(x, y, a, b); T.F(k, T.P([x + 8, y + b, x + a * 0.5, y, x + a * 0.72, y, x + a * 0.36, y + b]), "rgba(255,255,255,.55)"); k.fillStyle = "#e8694c"; k.fillRect(x, y, 12, b); k.fillRect(x + a - 12, y, 12, b); T.S(k, T.R(x, y, a, b), TINTA, 4); T.L(k, [x + a / 2, y, x + a / 2, y + b], TINTA, 4); T.L(k, [x, y + b / 2, x + a, y + b / 2], TINTA, 4); T.F(k, T.R(x - 12, y + b + 8, a + 24, 16, 3), "#b5683a"); for (var j = 0; j < 5; j++) T.F(k, T.C(x + j * (a / 4), y + b + 5, 9), j % 2 ? "#e0435c" : "#f2c14e"); };
      ven(50, 235, 104, 96); T.F(k, T.C(w / 2, 118, 34), CREMA); T.F(k, T.C(w / 2, 118, 26), "#a9d5ef"); T.S(k, T.C(w / 2, 118, 26), TINTA, 4); T.L(k, [w / 2 - 26, 118, w / 2 + 26, 118], TINTA, 4);
      T.F(k, T.R(414, 262, 66, 50, 4), CREMA); letra(k, "25", 447, 291, 42, AZUL2);
      k.restore(); k.strokeStyle = "#ffffff"; k.lineWidth = 7; k.beginPath(); k.moveTo(0, h); k.lineTo(0, P * 100); k.lineTo(w / 2, 0); k.lineTo(w, P * 100); k.lineTo(w, h); k.stroke();
      T.F(k, T.R(262, 226, 132, 260, 4), CREMA); k.clearRect(273, 238, 110, 300);
    }, 190);
    o.push({ g: hojaGeo(W, H + P, false), textura: frente, dosCaras: true, m: M.mover(x, 0, z) });
    var ln = lam("casaL", D, H, function (k, w, h) { carton(k, w, h, "#f3dcb0"); T.F(k, T.R(110, 90, 130, 100, 3), CREMA); k.fillStyle = "#a9d5ef"; k.fillRect(119, 99, 112, 82); T.S(k, T.R(119, 99, 112, 82), TINTA, 4); T.L(k, [175, 99, 175, 181], TINTA, 4); for (var i = 0; i < 9; i++) T.F(k, T.C(i * 45, h - 4, 24), "#86ba7d"); cerrar(k, w, h); });
    hoja(o, M.serie(M.mover(x - W / 2, 0, z - D / 2), M.giroY(-PI / 2)), D, H, ln, "#ffd98f"); hoja(o, M.serie(M.mover(x + W / 2, 0, z - D / 2), M.giroY(PI / 2)), D, H, ln, "#ffd98f");
    o.push({ g: hojaGeo(W, H, false), color: "#ffcf7a", propia: 0.45, dosCaras: true, m: M.mover(x, 0, z - 1.6) });
    var L = Math.hypot(W / 2, P) + 0.35, an = Math.atan2(P, W / 2), tj = texTejas(ac);
    [1, -1].forEach(function (l) { hoja(o, M.serie(M.mover(x, H + P + 0.03, z - D / 2 + 0.1), M.giroY(l * PI / 2), M.giroX(PI / 2 + an), M.escala((D + 0.7) / 3.4, L / 2.6, 1)), 3.4, 2.6, tj, tj); });
    var ch = bloque("chimenea", 0.55, 1.3, 0.55, function (k, n, w, h) { carton(k, w, h, "#c9593a"); for (var f = 0; f < 7; f++) for (var c = 0; c < 4; c++) { k.strokeStyle = "rgba(255,240,220,.6)"; k.lineWidth = 2.5; k.strokeRect(c * 20 - (f % 2) * 10, f * 19, 20, 19); } }, 128); o.push({ g: ch.g, textura: ch.textura, m: M.mover(x + 1.3, H + 0.7, z - 1.3) });
    o.push({ g: solapas(W, D), m: M.mover(x, 0, z - D / 2) });
    hoja(o, M.serie(M.mover(x - W / 2 + 2.73, 0.02, z + 0.02), M.giroY(-abre * 1.95), M.mover(0.55, 0, 0)), 1.1, 2.3, lam("hojaP", 1.1, 2.3, function (k, w, h) { carton(k, w, h, AZUL); [[16, 18], [60, 18], [16, 122], [60, 122]].forEach(function (p) { k.fillStyle = "rgba(10,35,80,.28)"; k.fillRect(p[0], p[1], 34, 84); k.strokeStyle = "rgba(255,255,255,.35)"; k.lineWidth = 2; k.strokeRect(p[0], p[1], 34, 84); }); T.F(k, T.C(94, 118, 7), "#f2c14e"); cerrar(k, w, h); }), "#7da7de");
  }
  function arbol(o, x, z, s, tono) {
    var tx = lam("arbol" + tono, 2, 2.8, function (k, w, h) { var f = function (r, c) { [[100, 70, 52], [58, 112, 46], [142, 112, 46], [100, 140, 58]].forEach(function (p) { T.F(k, T.C(p[0], p[1], p[2] + r), c); }); }; T.F(k, T.R(84, 150, 32, 128, 3), CREMA); f(7, CREMA); T.F(k, T.R(90, 160, 20, 118), "#a5683a"); f(0, tono); for (var i = 0; i < 26; i++) T.S(k, function (q) { q.arc(50 + T.azar(i) * 100, 50 + T.azar(i + 40) * 110, 9, 0.2, 2.6); }, "rgba(10,60,30,.35)", 3); }, 130);
    [0, PI / 2].forEach(function (a) { o.push({ g: hojaGeo(2, 2.8, false), textura: tx, dosCaras: true, m: M.serie(M.mover(x, 0, z), M.giroY(a + 0.5), M.escala(s)) }); });
  }
  /* camino de papel: se desenrolla delante del camión */
  function camino(o, hasta) {
    var tx = T.hacer("cartulina-camino", 128, 256, function (k, w, h) { k.fillStyle = "#596074"; k.fillRect(0, 0, w, h); k.fillStyle = "#ffffff"; k.fillRect(0, 0, w, 9); k.fillRect(0, h - 9, w, 9); k.fillStyle = "#f7d774"; k.fillRect(22, h / 2 - 7, 70, 14); grano(k, w, h, 0.8); });
    var g = geos.camino || (geos.camino = geo.quad(geo.malla(), [0, 0, 1.45], [2, 0, 1.45], [2, 0, -1.45], [0, 0, -1.45]));
    for (var i = 0; i < 13; i++) { var a = -1.6 + i * 2; if (a + 2 < hasta) o.push({ g: g, textura: tx, m: M.mover(a, 0.025 + (i % 2) * 0.004, 2) }); else { if (a < hasta) o.push({ g: g, textura: tx, m: M.serie(M.mover(a, 0.025, 2), M.escala((hasta - a) / 2, 1, 1)) }); break; } }
    if (hasta < 23) o.push({ g: geos.rollo || (geos.rollo = geo.cilindro(1, 1, 2.9, 18)), color: "#e9e4d6", m: M.serie(M.mover(Math.max(-1.6, hasta), 0.12 + 0.008 * (24 - hasta), 3.45), M.giroX(-PI / 2), M.escala(0.12 + 0.008 * (24 - hasta), 1, 0.12 + 0.008 * (24 - hasta))) });
  }

  /* lámina para recortar, con el título impreso */
  function lamina(e, ac, W, H) {
    var v = e.vertical || e.cuadrado;
    return T.hacer("cartulina-lamina" + e.titulo + ac + W, 1600, 1600 * H / W, function (k, a, b) {
      k.scale(a / (W * 100), a / (W * 100)); var w = W * 100, h = H * 100; k.fillStyle = "#fffdf4"; k.fillRect(0, 0, w, h); grano(k, w, h, 0.3);
      k.strokeStyle = AZUL; k.lineWidth = 4; k.strokeRect(20, 20, w - 40, h - 40);
      var q = v ? { x: w / 2, y: h * 0.2, w: w * 0.86, h: h * 0.3 } : { x: w * 0.27, y: h * 0.46, w: w * 0.44, h: h * 0.72 };
      T.frase(k, e.titulo, { x: q.x, y: q.y, w: q.w, h: q.h, max: 190, fuente: FN, peso: 800, inter: 0.98, color: TINTA });
      if (!v) { k.fillStyle = ac; k.fillRect(60, h - 92, w * 0.42, 14); }
      /* contorno del desarme */
      k.save(); k.translate(v ? w / 2 : w - 330, v ? h - 300 : h / 2); k.setLineDash([12, 9]); k.strokeStyle = "#7f8ba3"; k.lineWidth = 3; k.strokeRect(-CW * 50 - 192, -CD * 50 - 3, CW * 100 + 384, CD * 100 + 6); k.strokeRect(-CW * 50 - 3, -CD * 50 - 192, CW * 100 + 6, CD * 100 + 384); k.restore();
    });
  }

  function interp(K, t) { for (var i = K.length - 1; i > 0 && t < K[i - 1][0]; i--); var j = 0; while (j < K.length - 2 && t >= K[j + 1][0]) j++; var a = K[j], b = K[j + 1], k = T.suave((t - a[0]) / (b[0] - a[0])); return a.map(function (v, n) { return T.lerp(v, b[n], k); }); }

  function pieza(c, b, color, alto, t) { /* tarjeta con solapas */
    c.save(); c.shadowColor = "rgba(5,30,15,.55)"; c.shadowBlur = 26; c.shadowOffsetY = 14 * 1; c.shadowOffsetX = -8;
    T.F(c, T.P([b.x, b.y, b.x + b.w, b.y, b.x + b.w, b.y + b.h, b.x + b.w - 26, b.y + b.h + alto, b.x + 26, b.y + b.h + alto, b.x, b.y + b.h]), CREMA); c.restore();
    T.F(c, T.P([b.x, b.y + b.h, b.x + b.w, b.y + b.h, b.x + b.w - 26, b.y + b.h + alto, b.x + 26, b.y + b.h + alto]), color); T.F(c, T.R(b.x, b.y, b.w, b.h), T.lin(c, 0, b.y, 0, b.y + b.h, ["#ffffff", "#f3ecda"]));
    puntos(c, b.x, b.y + b.h, b.x + b.w, b.y + b.h, "rgba(30,40,60,.6)", 3);
  }

  MybMotor.registrar("cartulina", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#f2932b"), t = e.t, v = e.vertical, an = v || e.cuadrado, o = [];
      var Bx = -6, Bz = 2, X0 = 0.9, X1 = 14.2, HX = 20.2, HZ = -2.1;
      var arma = e.kl(1, 1.5, 0.25), tapa = e.kl(1, 1, 2), cinta = T.suave(e.kl(1, 0.5, 2.95)), eti = e.kl(2, 0.45, 0.05), sube = e.kl(2, 1, 0.75), cierra = T.suave(e.kl(2, 0.45, 1.75));
      var llega = e.kl(3, 1, 0), av = e.i < 3 ? 0.6 * Math.pow(e.kl(2, 1.6, 2.2), 1.8) : 0.6 + 0.4 * (1 - Math.pow(1 - llega, 1.9)), tx = T.lerp(X0, X1, av) + 9 * (1 - T.suave(e.kl(1, 1.3, 2))), anda = e.i === 2 && e.lt > 2.2 ? 1 : e.i === 3 ? 1 - llega : 0;
      var lleva = e.kl(3, 1.35, 1), abre = T.rebote(e.kl(3, 0.6, 2.55)), asoma = T.rebote(e.kl(3, 0.45, 2.85));

      o.push({ g: mesa, textura: texMesa(), sinSombra: true }, { g: base, textura: texBase(), sinSombra: true });
      /* lámina */
      var LW = e.vertical ? 6.4 : e.cuadrado ? 7.2 : 12.6, LH = v ? 10 : e.cuadrado ? 8.6 : 6, cx = an ? Bx : Bx - LW / 2 + 3.3, cz = an ? Bz + 3 - LH / 2 : Bz;
      o.push({ g: hojaGeo(LW, LH, false), textura: lamina(e, ac, LW, LH), m: M.serie(M.mover(cx, 0.015, cz + LH / 2), M.giroX(-PI / 2)) });

      /* depósito y estantes */
      if (t < 10.5) {
        var dep = bloque("deposito", 9, 4.4, 2.6, texDeposito(), 512); o.push({ g: dep.g, textura: dep.textura, m: M.mover(-6.4, 0, an ? -8.2 : -5.4) }, { g: solapas(9, 2.6), m: M.mover(-6.4, 0, an ? -8.2 : -5.4) });
        [["#d9a566", -11.4, -2.2, 1.3, 1.1, 1.2, 0.2], ["#7fb0e8", -11.3, -2.2, 1, 0.8, 1, 0.5, 1.1], ["#fffdf6", -9.9, -2.9, 1.1, 0.9, 1, -0.2], ["#e8694c", -1.9, -2.7, 1.2, 1, 1.1, -0.3], ["#d9a566", -0.4, -3, 1.4, 1.3, 1.2, 0.12]].forEach(function (q, i) { var b = bloque("caja" + i, q[3], q[4], q[5], texCaja(q[0]), 200); o.push({ g: b.g, textura: b.textura, m: M.serie(M.mover(q[1], q[7] || 0, q[2]), M.giroY(q[6])) }); });
      }
      camino(o, e.i < 2 ? -1.6 : T.lerp(-1.6, 25, T.suave(e.kl(2, 2.6, 0.6))));
      if (t > 4.2) camion(o, ac, tx, 2, e.i === 3 ? 1 : e.i === 2 ? cierra : 1 - T.suave(e.kl(1, 0.45, 3.3)), anda || (e.i === 1 && e.lt < 3.3 ? 0.6 : 0), t);

      /* la caja del pedido */
      var P = [Bx, 0, Bz], gi = 0;
      if (e.i === 2) { if (sube < 0.45) { var q = sube / 0.45; P = [T.lerp(Bx, X0 - 3.6, T.suave(q)), Math.abs(Math.sin(q * PI * 2)) * 0.5, Bz]; } else { q = T.suave((sube - 0.45) / 0.55); P = [T.lerp(X0 - 3.6, X0 - 0.4, q), T.lerp(0, 0.66, Math.min(1, q * 1.9)), Bz]; gi = q < 0.52 ? 0.24 * Math.sin(q / 0.52 * PI) : 0; } if (e.lt > 1.75) P[0] = tx - 0.4; }
      var ox = T.lerp(X1 + 2.6, HX + 0.25, T.suave(lleva)), oz = T.lerp(3.5, HZ + 0.75, T.suave(lleva)), salto = lleva > 0 && lleva < 1 ? Math.abs(Math.sin(lleva * PI * 4)) * 0.3 : 0, baja = T.suave(e.kl(3, 0.35, 2.3)), chica = 1;
      if (e.i === 3) { P = llega < 1 || lleva <= 0 ? [tx - 0.4, 0.66, 2] : [ox - baja * 0.15, T.lerp(0.75 + salto, 0, baja), oz + 0.75 + baja * 0.15]; chica = lleva > 0 ? 0.72 : 1; }
      var mp = M.serie(M.mover(P[0], P[1], P[2]), M.giroZ(gi), M.escala(chica)); if (!(e.i === 3 && lleva <= 0)) paquete(o, ac, mp, arma, tapa, cinta, eti);
      if (e.i === 1 && arma > 0.25 && tapa < 1) { var cae = T.clamp((e.lt - 0.95) / 0.75), yy = cae < 1 ? 5 * (1 - cae * cae) : 0; if (cae > 0) o.push({ g: taza, m: M.serie(M.mover(Bx, 0.06 + yy, Bz), M.giroY(0.6 + yy * 0.4), M.giroZ(yy * 0.08), M.escala(1.35)) }); }
      /* lectura del código */
      var lee = e.kl(2, 0.45, 0.5); if (e.i === 2 && lee > 0 && lee < 1) o.push({ g: geo.caja1, color: "#ff2a3c", propia: 1, sinSombra: true, m: M.serie(M.mover(Bx + 0.3 - 0.45 + 0.9 * T.suave(lee), 0.62, Bz + 0.79), M.escala(0.035, 0.62, 0.02)) });

      if (t > 7.5) {
        casa(o, ac, HX, HZ, abre);
        arbol(o, 15.9, -3.4, 1.3, "#5fae62"); arbol(o, 24.3, -2.4, 1.05, "#8fc25a"); arbol(o, 12, -3.4, 1.1, "#8fc25a"); arbol(o, 8.4, -2, 0.95, "#5fae62"); arbol(o, 4.6, -3.2, 1.2, "#6fb868");
        if (lleva > 0) figura(o, "cadete", ac, ox + 1.35 * T.suave(e.kl(3, 0.35, 2.32)), salto, oz, Math.sin(lleva * PI * 4) * 0.09 * (lleva < 1 ? 1 : 0), 0.95);
        if (asoma > 0) figura(o, "vecina", ac, HX + 0.68, -2.1 * (1 - asoma) + 0.06, HZ - 0.35, Math.sin(t * 9) * 0.05 * asoma, 0.9);
      }
      /* útiles sobre la base */
      var regla = bloque("regla", 8, 0.08, 0.9, function (k, n, w, h) { k.fillStyle = "#f7d774"; k.fillRect(0, 0, w, h); if (n === "arriba") for (var i = 0; i < 80; i++) { k.fillStyle = TINTA; k.fillRect(i * 10 + 4, 0, 1.6, i % 5 ? 16 : 30); if (i % 10 === 0) letra(k, String(i / 10), i * 10 + 16, 52, 28, TINTA); } }, 512);
      o.push({ g: regla.g, textura: regla.textura, m: M.serie(M.mover(an ? -11 : -3.6, 0.01, an ? 7 : 6.3), M.giroY(0.07)) }, { g: regla.g, textura: regla.textura, m: M.serie(M.mover(20, 0.01, 6.4), M.giroY(-0.05)) });
      [["#f2932b", -10.8, 5.4], ["#2f6fc4", -1.2, 5.2], ["#fffdf6", 0.3, 4.4], ["#e8694c", -2.6, -0.8], ["#fffdf6", 7, 5], ["#f2932b", 11, 4.9], ["#2f6fc4", 16.6, 5.1], ["#e8694c", 24.6, 4.2]].forEach(function (r, i) { o.push({ g: geos.recorte || (geos.recorte = geo.tri(geo.malla(), [0, 0, 0], [0.8, 0.05, 0.1], [0.3, 0.12, -0.5])), color: r[0], dosCaras: true, m: M.serie(M.mover(r[1], 0.02, r[2]), M.giroY(i * 1.9), M.escala(0.6 + T.azar(i) * 0.6)) }); });

      /* cámara: tiempo, mira x y z, giro, altura, ancho visible, alto visible */
      var K = [[0, cx, 0, cz + (an ? 0.2 : 0.1), 0.05, 1.18, LW * (v ? 1.12 : 1.05), LH * 1.25], [2.3, cx, 0, cz + (an ? 0.1 : 0), 0.0, 1.14, LW * (v ? 1.08 : 1.02), LH * 1.2], [3.5, Bx + 0.2, 0.9, Bz - 0.8, -0.3, 0.55, 8, 6.6], [6.1, Bx + 0.4, 1.1, Bz - 1.0, -0.12, 0.42, 8.4, 6.4], [7.1, -2.6, 1.3, 1, -0.42, 0.42, an ? 9 : 12, 7.4], [8.3, 0, 1.3, 1, -0.3, 0.36, an ? 9.5 : 12, 7.4], [10, 10.4, 1.4, 0.6, 0.12, 0.34, an ? 9 : 12, 7.2], [11.2, an ? 18.6 : 17.8, 1.7, 0.2, 0.18, 0.32, an ? 9 : 12.4, 7.6], [12.8, HX - (an ? 0.2 : 0.7), 1.9, -1, -0.1, 0.27, an ? 7 : 9, e.cuadrado ? 8 : 7.1], [14.3, HX - (an ? 0.1 : 0.4), 1.85, -1, -0.16, 0.25, 6.4, e.cuadrado ? 7.7 : 6.7]];
      var q2 = interp(K, t), fov = 32, tg = Math.tan((fov * PI) / 360), asp = e.W / e.H, dist = Math.max(q2[6] / (2 * tg * asp), q2[7] / (2 * tg)), mira = [q2[1], q2[2], q2[3]];
      var baja2 = v ? 0.06 : 0.03, sube2 = dist * tg * 2 * baja2 * (1 - Math.min(1, Math.max(0, (q2[5] - 0.6) * 3))); mira[1] -= sube2;
      var ojo = [mira[0] + Math.sin(q2[4]) * Math.cos(q2[5]) * dist, mira[1] + Math.sin(q2[5]) * dist, mira[2] + Math.cos(q2[4]) * Math.cos(q2[5]) * dist];
      G.pintar(c, { ojo: ojo, mira: mira, fov: fov, luz: [-0.5, 0.78, 0.72], colorLuz: "#ffe9c8", cielo: "#9aa0b4", suelo: "#6b7a65", sombra: Math.max(9, Math.min(15, dist * 0.55)), fondo: "#8a5a32", objetos: o }, 0, 0, e.W, e.H);
      /* luz de lámpara */
      e.capa("luz", function (k) { k.fillStyle = T.rad(k, e.W * 0.4, e.H * 0.4, e.H * 0.3, Math.hypot(e.W, e.H) * 0.62, ["rgba(255,225,170,.10)", "rgba(10,20,10,0)", "rgba(6,20,12,.62)"]); k.fillRect(0, 0, e.W, e.H); });

      if (e.i === 0) return;
      var z = e.zTitulo, kt = T.rebote(e.kl(1, 0.6, 0.5)), wt = an ? z.w : 760, ot = { x: an ? z.x : 60 + wt / 2, y: z.y - 6, w: wt - 60, h: z.h * 0.6, max: 42, fuente: FN, peso: 700, color: TINTA }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot));
      if (!an) { ot.x = 60 + b.w / 2 + 28; b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); }
      c.save(); c.translate(b.x + b.w / 2, b.y - 20); c.scale(1, kt); c.translate(-(b.x + b.w / 2), -(b.y - 20)); if (kt > 0.01) { pieza(c, { x: b.x - 28, y: b.y - 8, w: b.w + 56, h: b.h + 14 }, AZUL, 14); T.frase(c, e.titulo, ot); } c.restore();
      /* leyenda: tarjeta que se levanta de la mesa */
      z = e.zTexto; var kl = T.rebote(e.kl(e.i, 0.55, 0.08)), ol = { x: z.x, y: z.y - 4, w: z.w - 120, h: z.h * 0.84, max: 78, fuente: FN, peso: 800, inter: 1.04, color: TINTA }; b = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, ol));
      c.save(); c.translate(z.x, b.y + b.h + 30); c.rotate(-0.012); c.transform(1, 0, (1 - kl) * 0.5, Math.max(0.01, kl), 0, 0); c.translate(-z.x, -(b.y + b.h + 30)); pieza(c, { x: b.x - 50, y: b.y - 14, w: b.w + 100, h: b.h + 22 }, ac, 24); T.frase(c, e.txt, ol); c.restore();
    }
  });
})();
