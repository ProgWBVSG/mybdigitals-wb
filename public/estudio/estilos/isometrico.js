/* Isométrico pastel · ¿Cómo llega el agua a tu canilla? */
(function () {
  var T = MybMotor.T, G = T.g3, M = G.m, geo = G.geo, FN = "Nunito", TINTA = "#2d2a55", PI = Math.PI, A = T.azar;
  var LILA = "#7f8fe0", CLARO = "#f7f6ff", AGUA = "#4fb4ee", ROSA = "#ffd3cf";
  var cubo = geo.caja(1, 1, 1), cil = geo.cilindro(1, 1, 1, 18), bola = geo.esfera(1, 2), tubo = geo.cilindro(1, 1, 1, 12), cono = geo.cilindro(1, 0, 1, 18);
  /* bloque apoyado: x, z del centro, y de la base */
  function B(L, x, y, z, w, h, d, col, x2) { L.push([cubo, M.serie(M.mover(x, y + h / 2, z), M.giroY(x2 || 0), M.escala(w, h, d)), col]); }
  function C(L, x, y, z, r, h, col) { L.push([cil, M.serie(M.mover(x, y, z), M.escala(r, h, r)), col]); }
  function S(L, x, y, z, r, col, ry) { L.push([bola, M.serie(M.mover(x, y, z), M.escala(r, ry || r, r)), col]); }

  var ZF = 4.6, HOYO = -3.2; /* frente del corte y profundidad */
  function arbol(L, x, z, s, col) { C(L, x, 0, z, 0.09 * s, 0.8 * s, "#b98a6e"); S(L, x, 1.35 * s, z, 0.62 * s, col, 0.75 * s); S(L, x + 0.3 * s, 1.05 * s, z + 0.15 * s, 0.4 * s, col); }
  function terreno() {
    var L = [];
    /* suelo con su espesor y capas a la vista */
    B(L, 4, -0.35, -0.2, 44, 0.35, 9.6, "#cdeedb"); B(L, 4, -1.1, -0.2, 44, 0.75, 9.6, "#f3d9c8"); B(L, 4, -2.3, -0.2, 44, 1.2, 9.6, "#e8c3b4"); B(L, 4, HOYO, -0.2, 44, 0.9, 9.6, "#d3a9a6");
    for (var i = 0; i < 40; i++) B(L, -17 + A(i) * 42, -0.6 - A(i + 9) * 2.3, ZF + 0.01, 0.3 + A(i + 3) * 0.5, 0.16 + A(i + 5) * 0.14, 0.06, i % 2 ? "#fbe9dd" : "#c99a99");
    /* vereda y calle */
    B(L, 5.5, 0, 3.2, 41, 0.08, 1.5, "#eceaf8"); for (i = 0; i < 27; i++) B(L, -14 + i * 1.5, 0.08, 3.2, 0.05, 0.01, 1.5, "#d6d3ee");
    return L;
  }
  function planta() {
    var L = terreno(), i;
    /* tres piletas con muros, pasarela y barandas */
    [[-8.6, "p1"], [-5, "p2"], [-1.4, "p3"]].forEach(function (p) {
      var x = p[0]; B(L, x, 0, -2.05, 3.2, 0.95, 0.22, CLARO); B(L, x, 0, 1.55, 3.2, 0.95, 0.22, CLARO); B(L, x - 1.6, 0, -0.25, 0.22, 0.95, 3.82, "#e6e4fa"); B(L, x + 1.6, 0, -0.25, 0.22, 0.95, 3.82, "#e6e4fa"); B(L, x, 0, -0.25, 3, 0.12, 3.4, "#9fb3e6");
    });
    B(L, -5, 0.95, -2.35, 11.4, 0.12, 0.7, "#ffc9c3"); for (i = 0; i < 12; i++) B(L, -10.5 + i, 1.07, -2.66, 0.06, 0.5, 0.06, TINTA); B(L, -5, 1.55, -2.66, 11.2, 0.06, 0.06, TINTA);
    /* sala de bombas */
    B(L, -5.6, 0, -4.2, 5.2, 2, 1.7, "#ffb9b0"); L.push([geo.prisma([[-1.05, 0], [1.05, 0], [0, 0.85]], 5.5), M.serie(M.mover(-5.6, 2, -4.2), M.giroY(PI / 2)), "#ff7b6b"]);
    for (i = 0; i < 4; i++) B(L, -7.4 + i * 1.2, 0.75, -3.32, 0.62, 0.7, 0.06, "#c9e6fb"); C(L, -3.6, 2.4, -4.4, 0.24, 1.4, "#e6e4fa"); C(L, -3.6, 3.6, -4.4, 0.3, 0.2, "#ff7b6b");
    /* toma del río */
    B(L, -11.7, -1.2, 0.2, 1, 2.5, 1.6, "#e6e4fa"); B(L, -11.7, 1.3, 0.2, 1.3, 0.14, 1.9, LILA); C(L, -11.7, 1.44, 0.2, 0.3, 0.6, "#ff7b6b");
    /* torre */
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (p) { L.push([cil, M.serie(M.mover(5.4 + p[0] * 1.35, 0, -0.6 + p[1] * 1.35), M.giroX(-p[1] * 0.06), M.giroZ(p[0] * 0.06), M.escala(0.15, 6.4, 0.15)), "#a9b3ea"]); });
    [1.8, 3.9].forEach(function (y) { B(L, 5.4, y, 0.6, 2.4, 0.12, 0.12, LILA); B(L, 5.4, y, -1.8, 2.4, 0.12, 0.12, LILA); B(L, 6.6, y, -0.6, 0.12, 0.12, 2.4, LILA); B(L, 4.2, y, -0.6, 0.12, 0.12, 2.4, LILA); });
    C(L, 5.4, 6.2, -0.6, 2.05, 0.3, LILA); C(L, 5.4, 9.05, -0.6, 2.02, 0.22, LILA); L.push([cono, M.serie(M.mover(5.4, 9.27, -0.6), M.escala(2.15, 1.15, 2.15)), "#ff7b6b"]); S(L, 5.4, 10.5, -0.6, 0.2, TINTA);
    for (i = 0; i < 24; i++) { var a = i / 24 * PI * 2; B(L, 5.4 + Math.cos(a) * 2.35, 6.5, -0.6 + Math.sin(a) * 2.35, 0.05, 0.5, 0.05, TINTA); } 
    for (i = 0; i < 13; i++) B(L, 3.86, 0.3 + i * 0.48, 1.05, 0.5, 0.05, 0.05, TINTA);
    /* casa en corte */
    var x0 = 13.4, z0 = -4.2, W = 7.4, D = 6.4, H = 4.4;
    B(L, x0 + W / 2, 0, z0 + D / 2, W, 0.2, D, "#e6e4fa"); B(L, x0 + W / 2, 0.2, z0 + 0.1, W, H - 0.2, 0.2, "#fff1ea"); B(L, x0 + 0.1, 0.2, z0 + D / 2, 0.2, H - 0.2, D, "#ffd9d2");
    for (i = 0; i < 7; i++) B(L, x0 + W / 2, 0.2, z0 + 0.9 + i * 0.86, W - 0.2, 0.015, 0.05, "#cfcbf0");
    L.push([geo.prisma([[0, 0], [D + 0.8, 0], [(D + 0.8) / 2, 2.1]], 0.24), M.serie(M.mover(x0 + 0.1, H, z0 - 0.4), M.giroY(-PI / 2)), "#ffb9b0"]);
    L.push([cubo, M.serie(M.mover(x0 + W / 2, H + 0.42, z0 + 0.28), M.giroX(-0.555), M.escala(W + 0.6, 0.18, 1.7)), "#ff7b6b"]);
    for (i = 0; i < 14; i++) for (var j = 0; j < 4; j++) B(L, x0 + 0.5 + i * 0.52, 0.2 + j * 0.5 + 1.35, z0 + 0.215, 0.48, 0.46, 0.03, (i + j) % 2 ? "#dfeefa" : "#c9e2f6");
    /* cocina */
    B(L, x0 + 3.5, 0.2, z0 + 0.85, 5.2, 1.05, 1.2, CLARO); B(L, x0 + 3.5, 1.25, z0 + 0.88, 5.4, 0.14, 1.32, LILA); for (i = 0; i < 4; i++) { B(L, x0 + 1.55 + i * 1.3, 0.32, z0 + 1.47, 1.14, 0.8, 0.05, "#e6e4fa"); B(L, x0 + 1.95 + i * 1.3, 0.92, z0 + 1.52, 0.3, 0.06, 0.06, TINTA); }
    B(L, x0 + 4.1, 1.39, z0 + 0.9, 1.5, 0.03, 0.9, "#8d99cf"); B(L, x0 + 1.4, 1.39, z0 + 0.8, 0.5, 0.7, 0.4, "#ffb9b0"); C(L, x0 + 6.5, 0.2, z0 + 0.9, 0.55, 0.1, TINTA); B(L, x0 + 6.5, 0.2, z0 + 0.9, 1, 2.5, 1.1, "#f2b9d0"); B(L, x0 + 6.5, 1.7, z0 + 1.47, 0.92, 0.05, 0.04, TINTA); B(L, x0 + 6.15, 1.1, z0 + 1.49, 0.07, 0.45, 0.06, TINTA);
    /* mesa y silla */
    C(L, x0 + 1.9, 0.2, z0 + 4.6, 0.12, 0.95, LILA); C(L, x0 + 1.9, 1.15, z0 + 4.6, 0.95, 0.1, "#ffc9c3"); C(L, x0 + 2, 1.25, z0 + 4.5, 0.24, 0.2, "#ffffff"); S(L, x0 + 2, 1.5, z0 + 4.5, 0.18, "#ffb25a"); C(L, x0 + 3.3, 0.2, z0 + 4.9, 0.36, 0.62, "#ffb9b0");
    /* ventana, cuadro y maceta */
    B(L, x0 + 0.22, 1.5, z0 + 3.6, 0.05, 1.5, 1.9, "#ffffff"); B(L, x0 + 0.25, 1.62, z0 + 3.6, 0.05, 1.26, 1.66, "#bfe3fb"); B(L, x0 + 0.29, 1.62, z0 + 3.6, 0.05, 1.26, 0.07, "#ffffff"); B(L, x0 + 1.6, 2.7, z0 + 0.22, 1.1, 0.95, 0.05, LILA); B(L, x0 + 1.6, 2.8, z0 + 0.25, 0.9, 0.75, 0.05, "#fff1b8"); C(L, x0 + 0.9, 0.2, z0 + 2, 0.32, 0.5, "#ffb9b0"); S(L, x0 + 0.9, 1.15, z0 + 2, 0.45, "#7fc8a4", 0.62);
    /* árboles y vecinos */
    [[-14.6, -3.6, 1], [-1.8, -4.1, 1.2], [1.4, -3.6, 1], [1.9, 1.4, 0.8], [8.9, -3.2, 1.25], [10.6, -1.7, 0.9], [9.4, 1.6, 0.85], [22.6, -2.6, 1.1], [22.2, 1.6, 0.9], [-14, 1.8, 0.8]].forEach(function (p, i) { arbol(L, p[0], p[1], p[2], i % 2 ? "#8fd3b0" : "#6fc4a0"); });
    return geo.unir(L);
  }
  /* gente chiquita */
  function persona(ropa, casco, piel, pelo) { var L = []; C(L, -0.09, 0, 0, 0.075, 0.42, TINTA); C(L, 0.09, 0, 0, 0.075, 0.42, TINTA); L.push([geo.cilindro(0.21, 0.15, 0.5, 12), M.mover(0, 0.4, 0), ropa]); S(L, 0, 0.9, 0, 0.14, ropa); S(L, 0, 1.12, 0, 0.17, piel); if (casco) { S(L, 0, 1.2, 0, 0.185, casco, 0.13); C(L, 0, 1.17, 0, 0.23, 0.03, casco); } else { S(L, 0, 1.19, -0.03, 0.185, pelo, 0.14); } L.push([cil, M.serie(M.mover(-0.19, 0.42, 0), M.giroZ(-0.12), M.escala(0.05, 0.42, 0.05)), ropa]); return geo.unir(L); }
  var gente = null, brazo = geo.cilindro(0.05, 0.05, 0.4, 8), fijo = null;

  /* recorridos de los caños: el agua avanza por adentro */
  var CAN = {
    toma: [[-11.7, -0.9, 0.2], [-11.7, 1.7, 0.2], [-8.6, 1.7, 0.2], [-8.6, 1.0, 0.2]],
    sube: [[-1.4, 0.4, 1.6], [-1.4, 0.4, 4.75], [-1.4, -1.55, 4.75], [5.4, -1.55, 4.75], [5.4, 0.3, 4.75], [5.4, 0.3, -0.6], [5.4, 6.4, -0.6]],
    baja: [[6.9, 6.3, 0.9], [6.9, 0.3, 0.9], [6.9, 0.3, 4.75], [6.9, -1.55, 4.75], [16, -1.55, 4.75], [16, 0.35, 4.75], [16, 0.35, -3.98], [16, 3.15, -3.98], [17.5, 3.15, -3.98], [17.5, 3.15, -3.6]]
  };
  function cano(o, p, k, r, t, claro) {
    var tot = 0, i, seg = []; for (i = 1; i < p.length; i++) { var d = [p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2]], l = Math.hypot(d[0], d[1], d[2]); seg.push([p[i - 1], d, l]); tot += l; }
    var va = k * tot, a = 0;
    seg.forEach(function (s, i) {
      var d = s[1], l = s[2], g = Math.abs(d[1]) > 0.01 ? (d[1] > 0 ? M.id() : M.giroX(PI)) : Math.abs(d[0]) > 0.01 ? M.giroZ(d[0] > 0 ? -PI / 2 : PI / 2) : M.giroX(d[2] > 0 ? PI / 2 : -PI / 2), m = M.por(M.mover(s[0][0], s[0][1], s[0][2]), g), u = T.clamp((va - a) / l);
      o.push({ g: tubo, m: M.por(m, M.escala(r, l, r)), color: "#ffffff", alfa: 0.42, sinSombra: true }); if (i) o.push({ g: bola, m: M.serie(M.mover(s[0][0], s[0][1], s[0][2]), M.escala(r * 1.32)), color: LILA });
      if (u > 0) { o.push({ g: tubo, m: M.por(m, M.escala(r * 0.68, l * u, r * 0.68)), color: AGUA, propia: 0.45, sinSombra: true }); for (var j = 0; j < Math.floor(l / 1.1) + 1; j++) { var f = (j * 1.1 + t * 2.4) % (Math.floor(l / 1.1) * 1.1 + 1.1); if (f < l * u - 0.15) o.push({ g: tubo, m: M.serie(m, M.mover(0, f, 0), M.escala(r * 0.72, 0.22, r * 0.72)), color: "#c8ecff", propia: 0.8, sinSombra: true }); } }
      a += l;
    });
  }
  /* rótulo del dibujo: tablita con espesor isométrico */
  function tablita(c, x, y, w, h, r, cara, canto, g) { g = g || 12; for (var i = g; i > 0; i -= 2) T.F(c, T.R(x + i * 0.87, y + i * 0.5, w, h, r), i === g ? "rgba(45,42,85,.10)" : canto); T.F(c, T.R(x, y, w, h, r), cara); }

  MybMotor.registrar("isometrico", {
    fuentes: [FN],
    dibujar: function (c, e) {
      if (!fijo) { fijo = planta(); gente = [persona("#ffb03a", "#ffffff", "#f0bd92"), persona("#ffb03a", "#ffffff", "#a86f4a"), persona(LILA, null, "#f0bd92", "#5a3b2e"), persona("#ff7b6b", null, "#c98a5e", "#2f2230"), persona("#6fc4a0", null, "#f0bd92", "#c98b3c")]; }
      var ac = e.ac("#ff7b6b"), t = e.t, v = e.vertical, an = v || e.cuadrado, o = [], i;
      e.capa("fondo", function (k) { k.fillStyle = T.lin(k, 0, 0, e.W * 0.4, e.H, ["#f6f5ff", "#eceefb", "#f9e9ea"]); k.fillRect(0, 0, e.W, e.H); });
      var toma = e.kl(1, 0.9, 0.1), limpia = e.kl(1, 2.6, 0.9), sube = T.clamp(e.kl(2, 2.3, 0.2)), llena = T.suave(e.kl(2, 1.3, 2.2)), baja = e.kl(3, 2.2, 0.15), sale = e.kl(3, 0.25, 2.3), vaso = T.suave(e.kl(3, 1.5, 2.45));
      o.push({ g: fijo });
      /* río con barquito */
      o.push({ g: cubo, color: "#7cc3ee", m: M.serie(M.mover(-15.1, 0.03, -0.2), M.escala(5.2, 0.1, 9.7)), sinSombra: true }); for (i = 0; i < 9; i++) o.push({ g: cubo, color: "#c4e8fb", propia: 0.4, sinSombra: true, m: M.serie(M.mover(-17 + A(i) * 4, 0.09, -4.6 + ((A(i + 5) * 9 + t * 0.8) % 9)), M.escala(0.9 + A(i + 2) * 0.7, 0.02, 0.09)) });
      var bz = -3.4 + Math.sin(t * 0.35) * 1.3, bm = M.serie(M.mover(-15.4, 0.12 + Math.sin(t * 2) * 0.04, bz), M.giroZ(Math.sin(t * 1.7) * 0.05)); o.push({ g: geos.bote || (geos.bote = geo.unir([[geo.prisma([[-0.55, 0], [0.55, 0], [0.75, 0.45], [-0.75, 0.45]], 2), M.id(), "#ff7b6b"], [cubo, M.serie(M.mover(0, 0.47, 0), M.escala(1.6, 0.08, 2.2)), "#ffffff"]])), m: bm }, { g: gente[4], m: M.por(bm, M.mover(0, 0.45, 0)) });
      /* agua de las piletas: de turbia a transparente */
      cano(o, CAN.toma, toma, 0.2, t);
      [["#c9a184", "#c9a184"], ["#b8b795", "#a9c7b4"], ["#8fd0ee", "#6cc6f5"]].forEach(function (q, n) { var k = T.suave(limpia * 3 - n), x = -8.6 + n * 3.6; if (k <= 0.01) return; o.push({ g: cubo, color: T.mezcla(q[0], q[1], k), propia: 0.15, m: M.serie(M.mover(x, 0.12 + 0.32 * k, -0.25), M.escala(3, 0.64 * k, 3.4)) }); for (var j = 0; j < 4; j++) o.push({ g: cubo, color: "#ffffff", alfa: 0.4, sinSombra: true, m: M.serie(M.mover(x - 0.9 + j * 0.6 + Math.sin(t * 1.5 + j) * 0.15, 0.13 + 0.645 * k, -1.2 + A(j + n * 4) * 2), M.escala(0.5, 0.012, 0.07)) }); if (n < 2) for (j = 0; j < (n ? 5 : 12); j++) { var f = (A(j + n * 30) + t * 0.12) % 1; o.push({ g: bola, color: n ? "#8c8a63" : "#7d5638", sinSombra: true, m: M.serie(M.mover(x - 1.3 + A(j * 3 + n) * 2.6, 0.12 + 0.68 * k * (n ? 1 : 1) , -1.8 + f * 3.2), M.escala(0.09)) }); } });
      /* paletas que mezclan */
      [-8.6, -5].forEach(function (x, n) { o.push({ g: cubo, color: CLARO, m: M.serie(M.mover(x, 1.05, -0.25), M.escala(0.2, 0.14, 3.6)) }, { g: cil, color: TINTA, m: M.serie(M.mover(x, 0.4, -0.25), M.escala(0.07, 0.95, 0.07)) }, { g: cubo, color: LILA, m: M.serie(M.mover(x, 0.86, -0.25), M.giroY(t * (n ? -1.4 : 2)), M.escala(1.9, 0.16, 0.12)) }); });
      cano(o, CAN.sube, sube, 0.26, t); cano(o, CAN.baja, baja, 0.24, t);
      /* tanque translúcido con su nivel */
      var nv = 0.35 + 2.1 * llena - 0.5 * T.suave(e.kl(3, 2.5, 0.8)); o.push({ g: cil, color: AGUA, propia: 0.35, m: M.serie(M.mover(5.4, 6.5, -0.6), M.escala(1.84, Math.max(0.02, nv), 1.84)) }, { g: cil, color: "#bfe6fb", propia: 0.6, sinSombra: true, m: M.serie(M.mover(5.4, 6.5 + nv, -0.6), M.escala(1.84, 0.03, 1.84)) }, { g: cil, color: "#ffffff", alfa: 0.36, m: M.serie(M.mover(5.4, 6.5, -0.6), M.escala(2, 2.55, 2)) });
      /* canilla, chorro y vaso */
      var cx = 17.5, cz = -3.3; o.push({ g: tubo, color: TINTA, m: M.serie(M.mover(cx, 3.15, cz - 0.45), M.giroX(PI / 2), M.escala(0.17, 0.75, 0.17)) }, { g: tubo, color: TINTA, m: M.serie(M.mover(cx, 2.75, cz + 0.22), M.escala(0.17, 0.5, 0.17)) }, { g: bola, color: TINTA, m: M.serie(M.mover(cx, 3.2, cz + 0.22), M.escala(0.2)) }, { g: cil, color: ac, m: M.serie(M.mover(cx, 3.3, cz - 0.12), M.escala(0.09, 0.22, 0.09)) }, { g: cubo, color: ac, m: M.serie(M.mover(cx, 3.56, cz - 0.12), M.giroY(sale * 1.5), M.escala(0.8, 0.13, 0.18)) });
      if (sale > 0) o.push({ g: tubo, color: AGUA, propia: 0.5, sinSombra: true, m: M.serie(M.mover(cx, 2.76 - 1.3 * sale, cz + 0.22), M.escala(0.11 + Math.sin(t * 20) * 0.012, 1.3 * sale, 0.11)) });
      o.push({ g: cil, color: AGUA, propia: 0.4, m: M.serie(M.mover(cx, 1.46, cz + 0.22), M.escala(0.3, 0.02 + 0.72 * vaso, 0.3)) }, { g: cil, color: "#ffffff", alfa: 0.42, m: M.serie(M.mover(cx, 1.43, cz + 0.22), M.escala(0.36, 0.92, 0.36)) });
      /* gente */
      var P = function (g, x, y, z, giro, sal, br) { var m = M.serie(M.mover(x, y + Math.abs(Math.sin(t * 5 + x)) * (sal || 0), z), M.giroY(giro)); o.push({ g: gente[g], m: m }, { g: brazo, color: ["#ffb03a", "#ffb03a", LILA, "#ff7b6b", "#6fc4a0"][g], m: M.serie(m, M.mover(0.19, 0.84, 0), M.giroZ(br === undefined ? -2.9 : br)) }); };
      P(0, -9.6 + ((t * 0.45) % 6), 1.07, -2.35, PI / 2, 0.04); P(1, -3.4, 0, 2.35, 0.3, 0, -1 + Math.sin(t * 4) * 0.25); P(0, 3.1, 0, 2.2, 0.6, 0, -0.7 + Math.sin(t * 3) * 0.2); P(3, 18.7, 0.2, -1.7, 2.7, 0, -2.2 - sale * 0.5); P(4, 10.4 - ((t * 0.5) % 8), 0.08, 3.2, -PI / 2, 0.05); P(2, 15.6, 0.2, -1.2, 0.9, sale * 0.12, sale > 0.5 ? -0.5 + Math.sin(t * 9) * 0.3 : -2.9);

      /* cámara isométrica que recorre la maqueta: tiempo, x, y, z, alto visible */
      var K = [[0, 1.5, 0.6, 0, v ? 28 : 26], [2.4, 0.5, 0.6, 0, v ? 27 : 25], [3.4, -7.4, 0.2, 0, 13], [6.1, -4.8, 0.1, 0, 12.6], [7.2, 1.6, 1.8, 1.4, 17], [8.6, 5, 4.2, 0, 16.4], [10, 5.6, 4.4, 0, 16], [11.2, 11, 2.6, 0, 16], [12.3, 16.3, 2.1, -1.2, v ? 10.4 : 10.6], [14.3, 16.9, v ? 2.4 : 2.1, -1.6, v ? 9.6 : 9.6]];
      var j = 0; while (j < K.length - 2 && t >= K[j + 1][0]) j++; var kk = T.suave((t - K[j][0]) / (K[j + 1][0] - K[j][0])), q = K[j].map(function (n, i) { return T.lerp(n, K[j + 1][i], kk); });
      var alto = q[4] * (v ? 1.52 : e.cuadrado ? 1.2 : 1), dy = alto * (v ? 0.045 : 0.05) * (e.i ? 1 : 0) - (1 - T.suave(e.kl(1, 0.9, 0))) * alto * (v ? -0.02 : -0.115), mira = [q[1], q[2] - (e.i ? dy : -alto * (v ? 0.02 : 0.15)), q[3]]; if (e.i === 1) mira[1] = q[2] - T.lerp(-alto * (v ? 0.02 : 0.15), alto * 0.05, T.suave(e.kl(1, 0.9, 0)));
      var esc = { ojo: [mira[0] + 60, mira[1] + 49, mira[2] + 60], mira: mira, orto: alto, luz: [0.25, 0.9, 0.62], colorLuz: "#fff3ea", cielo: "#8f93c4", suelo: "#a88fb0", sombra: Math.min(24, alto * 0.95), objetos: o, lejos: 300 };
      G.pintar(c, esc, 0, 0, e.W, e.H);

      /* rótulos con guía */
      var rot = function (txt, p, dx, dy2, k) { if (k <= 0) return; var a = G.donde(esc, p, 0, 0, e.W, e.H), x = T.clamp(a[0] + dx, 110, e.W - 110), y = a[1] + dy2, z = v ? 34 : 32; T.tipo(c, z, FN, 800); var w = c.measureText(txt).width + 40; x = T.clamp(x, w / 2 + 20, e.W - w / 2 - 30); c.save(); c.globalAlpha = k; T.L(c, [a[0], a[1], x, y], TINTA, 4); T.F(c, T.C(a[0], a[1], 9), ac); T.F(c, T.C(a[0], a[1], 4), "#ffffff"); tablita(c, x - w / 2, y - 26, w, 52, 8, "#ffffff", "#c5caf0", 8); T.texto(c, txt, x, y + 1, z, FN, TINTA, 800); c.restore(); };
      var sal2 = 1 - e.kl(1, 0.3, 3.45); if (e.i === 1) { rot("turbia", [-8.6, 0.8, 0.6], an ? -10 : -70, an ? 190 : 170, e.k(1, 0.4, 1.4) * sal2); rot("limpia", [-1.4, 0.8, 0.6], an ? 40 : 170, an ? 150 : 110, e.k(1, 0.4, 2.9) * sal2); }
      /* la altura empuja: línea de nivel y flecha */
      if (e.i === 3 && e.lt > 0.4 || e.i === 2 && llena > 0.6) { var a1 = G.donde(esc, [8.1, 6.5 + nv, -0.6], 0, 0, e.W, e.H), a2 = G.donde(esc, [8.1, 0.4, -0.6], 0, 0, e.W, e.H), kf = e.i === 2 ? e.k(2, 0.5, 3) : 1 - e.kl(3, 0.6, 1.6); if (kf > 0 && e.i === 2) { c.save(); c.globalAlpha = kf; T.L(c, [a1[0], a1[1], a2[0], a2[1]], ac, 8); T.F(c, T.P([a2[0] - 20, a2[1] - 24, a2[0] + 20, a2[1] - 24, a2[0], a2[1] + 8]), ac); T.F(c, T.P([a1[0] - 20, a1[1] + 24, a1[0] + 20, a1[1] + 24, a1[0], a1[1] - 8]), ac); c.restore(); } }

      /* título grande con canto isométrico */
      var kt = e.i === 0 ? T.rebote(T.clamp(t / 0.7)) : 1 - e.kl(1, 0.3); if (kt > 0) {
        var og = { x: e.W / 2, y: v ? e.H * 0.225 : e.H * 0.2, w: e.W * (v ? 0.86 : 0.76), h: v ? 370 : 230, max: v ? 112 : 108, fuente: FN, peso: 800, inter: 1.04 }; c.save(); c.globalAlpha = Math.min(1, kt * 2); c.translate(0, (1 - kt) * -60);
        for (i = 14; i > 0; i--) T.frase(c, e.titulo, Object.assign({}, og, { x: og.x + i * 0.87 * kt, y: og.y + i * 0.5 * kt, color: i > 12 ? "#c9cbea" : T.mezcla(ac, "#a33c4a", i / 34) })); T.frase(c, e.titulo, Object.assign({}, og, { color: TINTA })); c.restore();
      }
      if (e.i === 0) return;
      var z = e.zTitulo, k1 = e.k(1, 0.5, 0.3), ot = { x: z.x, y: z.y, w: z.w * 0.94, h: z.h * 0.66, max: 42, fuente: FN, peso: 800, color: TINTA }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); if (!an) { ot.x = 60 + b.w / 2 + 26; b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); }
      c.save(); c.globalAlpha = k1; tablita(c, b.x - 26, b.y - 8, b.w + 52, b.h + 16, 10, "#ffffff", LILA, 10); T.frase(c, e.titulo, ot); c.restore();
      z = e.zTexto; var k2 = T.rebote(e.kl(e.i, 0.5, 0.05)), ol = { x: z.x, y: z.y, w: z.w - 90, h: z.h * 0.86, max: 74, fuente: FN, peso: 800, inter: 1.08, color: TINTA }; b = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, ol)); if (!an) { ol.x = 60 + b.w / 2 + 44; b = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, ol)); }
      c.save(); c.globalAlpha = Math.min(1, k2 * 2); c.translate(-(1 - k2) * 60, -(1 - k2) * 34); tablita(c, b.x - 44, b.y - 16, b.w + 88, b.h + 32, 14, "#ffffff", ac, 26 * T.clamp(k2)); T.frase(c, e.txt, ol); c.restore();
    }
  });
  var geos = {};
})();
