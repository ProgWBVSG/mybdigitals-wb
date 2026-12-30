/* Mosaico · ¿Por qué migran las golondrinas? */
(function () {
  var T = MybMotor.T, FN = "Cinzel", PI = Math.PI, JUNTA = "#33281c";
  var ORO = ["#c79a3a", "#d8ae4c", "#b58628", "#e6c469", "#a87a26"], FRIO = ["#8aa0a8", "#9fb2b4", "#74909e", "#b4c0b8", "#66808f"], MARMOL = ["#efe4cc", "#e6d8ba", "#f5ecd8", "#dccdaa"], MAR = ["#24508a", "#2d62a0", "#1d4274", "#3a74ae"], TIERRA = ["#8f9a4e", "#a5a85a", "#7a8743", "#b8a65c"], ROJOS = ["#b2392b", "#c4503a", "#982d22"], NOCHE = ["#1d2a3a", "#273950", "#16202d"];

  function suavizar(p, n) { var o = [], m = p.length; for (var i = 0; i < m; i++) { var a = p[(i + m - 1) % m], b = p[i], c = p[(i + 1) % m], d = p[(i + 2) % m]; for (var j = 0; j < n; j++) { var t = j / n, q = t * t, r = q * t; o.push([0.5 * (2 * b[0] + (c[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * c[0] - d[0]) * q + (3 * b[0] - a[0] - 3 * c[0] + d[0]) * r), 0.5 * (2 * b[1] + (c[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * q + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * r)]); } } return o; }
  /* Coloca las piedritas. regiones: de adelante hacia atrás { p: contorno | null (todo), col: lista o fn(x, y, n), s: tamaño, filas, halo: filas que la rodean } */
  function colocar(w, h, regiones) {
    var Z = 4, mw = Math.ceil(w / Z) + 1, mh = Math.ceil(h / Z) + 1, id = new Int16Array(mw * mh).fill(-1), oc = new Uint8Array(mw * mh), fichas = [], n = 0;
    regiones.forEach(function (r, k) {
      if (!r.p) { for (var i = 0; i < id.length; i++) if (id[i] < 0) id[i] = k; return; }
      for (var y = 0; y < mh; y++) { var Y = y * Z, xs = []; for (var i = 0, j = r.p.length - 1; i < r.p.length; j = i++) { var a = r.p[i], b = r.p[j]; if ((a[1] > Y) !== (b[1] > Y)) xs.push(a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } xs.sort(function (a, b) { return a - b; }); for (i = 0; i + 1 < xs.length; i += 2) for (var x = Math.max(0, Math.ceil(xs[i] / Z)); x <= Math.min(mw - 1, xs[i + 1] / Z); x++) if (id[y * mw + x] < 0) id[y * mw + x] = k; }
    });
    function en(x, y) { var X = Math.round(x / Z), Y = Math.round(y / Z); return X < 0 || Y < 0 || X >= mw || Y >= mh ? -1 : Y * mw + X; }
    function probar(x, y, a, l, reg, flojo) {
      var c = Math.cos(a) * l * 0.4, s = Math.sin(a) * l * 0.4, q = [[0, 0], [c - s, s + c], [-c - s, -s + c], [c + s, s - c], [-c + s, -s - c]], fuera = 0;
      for (var i = 0; i < 5; i++) { var k = en(x + q[i][0], y + q[i][1]); if (k < 0) { if (!i) return false; continue; } if (oc[k]) return false; if (id[k] !== reg) { if (!i) return false; if (++fuera > (flojo ? 1 : 0)) return false; } }
      var r = l * 0.46; for (var yy = -r; yy <= r; yy += Z * 0.8) for (var xx = -r; xx <= r; xx += Z * 0.8) { k = en(x + xx * Math.cos(a) - yy * Math.sin(a), y + xx * Math.sin(a) + yy * Math.cos(a)); if (k >= 0) oc[k] = 1; }
      var co = regiones[reg].col, v = typeof co === "function" ? co(x, y, n) : co; if (typeof v !== "string") v = v[Math.floor(T.azar(n * 1.7 + reg) * v.length)]; fichas.push([x, y, a + (T.azar(n + 3) - 0.5) * 0.1, l * (0.9 + T.azar(n + 9) * 0.07), v, reg]); n++; return true;
    }
    function fila(p, d, l, reg) { /* camina paralelo al contorno */
      var m = p.length, area = 0, i; for (i = 0; i < m; i++) { var a = p[i], b = p[(i + 1) % m]; area += a[0] * b[1] - b[0] * a[1]; } var sg = area > 0 ? 1 : -1, resto = 0, px = null, py;
      for (i = 0; i <= m; i++) { a = p[(i + m - 1) % m]; b = p[(i + 1) % m]; var tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1, x = p[i % m][0] - ty / L * d * sg, y = p[i % m][1] + tx / L * d * sg; if (px !== null) { var dl = Math.hypot(x - px, y - py), an = Math.atan2(y - py, x - px), q = l - resto; while (q <= dl) { probar(px + (x - px) * q / dl, py + (y - py) * q / dl, an, l, reg, true); q += l; } resto = dl - (q - l); } px = x; py = y; }
    }
    var ult = regiones.length - 1;
    regiones.forEach(function (r, k) { if (!r.p) return; for (var i = 0; i < (r.filas === undefined ? 3 : r.filas); i++) fila(r.p, (i + 0.52) * r.s, r.s, k); for (i = 0; i < (r.halo || 0); i++) fila(r.p, -(i + 0.55) * regiones[r.tras === undefined ? ult : r.tras].s, regiones[r.tras === undefined ? ult : r.tras].s, r.tras === undefined ? ult : r.tras); });
    regiones.forEach(function (r, k) { [1, 0.66, 0.44].forEach(function (f, v) { var l = r.s * f, pa = v ? Z : r.s, x0 = 0, y0 = 0, x1 = w, y1 = h; if (r.p) { x0 = y0 = 1e9; x1 = y1 = -1e9; r.p.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }); } for (var y = y0 + l * 0.5, j = 0; y < y1; y += pa, j++) for (var x = x0 + l * 0.5; x < x1; x += pa) { var i0 = en(x, y); if (i0 < 0 || oc[i0] || id[i0] !== k) continue; probar(x + (v ? 0 : (T.azar(j + 1) - 0.5) * 3), y + (v ? 0 : Math.sin(x * 0.02 + j) * 2), v ? T.azar(x + y) * 0.7 : Math.sin(x * 0.006 + y * 0.004) * 0.16, l, k, v > 0); } }); });
    return fichas;
  }
  function ficha(c, f, giro, brillo) {
    var x = f[0], y = f[1], l = f[3] / 2, a = f[2], co = Math.cos(a) * l, s = Math.sin(a) * l, g = giro === undefined ? 1 : giro, X = [x - co + s, x + co + s, x + co - s, x - co - s], Y = [y + (-s - co) * g, y + (s - co) * g, y + (s + co) * g, y + (-s + co) * g];
    c.beginPath(); c.moveTo(X[0], Y[0]); c.lineTo(X[1], Y[1]); c.lineTo(X[2], Y[2]); c.lineTo(X[3], Y[3]); c.closePath(); c.fillStyle = f[4]; c.fill();
    if (l > 2.6) { c.lineWidth = Math.max(1, l * 0.2); c.strokeStyle = "rgba(255,252,232,.42)"; c.beginPath(); c.moveTo(X[3] + 0.6, Y[3] - 0.6); c.lineTo(X[0] + 0.8, Y[0] + 0.8); c.lineTo(X[1] - 0.6, Y[1] + 0.8); c.stroke(); c.strokeStyle = "rgba(20,10,0,.34)"; c.beginPath(); c.moveTo(X[1] - 0.6, Y[1] + 0.6); c.lineTo(X[2] - 0.8, Y[2] - 0.8); c.lineTo(X[3] + 0.6, Y[3] - 0.6); c.stroke(); }
    if (brillo) { c.fillStyle = "rgba(255,248,214," + brillo + ")"; c.beginPath(); c.moveTo(X[0], Y[0]); c.lineTo(X[1], Y[1]); c.lineTo(X[2], Y[2]); c.lineTo(X[3], Y[3]); c.closePath(); c.fill(); }
  }

  /* ── golondrina: contornos con el ala en posición f (1 arriba, -1 abajo), mirando a la derecha ── */
  function ave(f, u, ox, oy) {
    var ar = [[96, -34], [92, -150], [30, -262], [-60, -345], [-190, -412], [-128, -290], [-84, -170], [-56, -26]], ab = [[96, -10], [72, 96], [8, 182], [-90, 262], [-226, 312], [-150, 214], [-96, 110], [-56, 0]], k = (f + 1) / 2, ala = ar.map(function (q, i) { return [T.lerp(ab[i][0], q[0], k), T.lerp(ab[i][1], q[1], k)]; }), otra = ar.map(function (q, i) { return [T.lerp(ab[i][0], q[0], Math.min(1, k * 0.8 + 0.28)) * 0.86 + 74, T.lerp(ab[i][1], q[1], Math.min(1, k * 0.8 + 0.28)) * 0.84 - 8]; });
    var AZ = ["#24508a", "#1f4577", "#2f63a2", "#1b3a66"], AO = ["#1d2a3a", "#233a58", "#1b3358"], pasa = function (p, n) { return suavizar(p, n || 6).map(function (q) { return [q[0] * u + ox, q[1] * u + oy]; }); };
    return [
      { p: pasa([[206, -40], [220, -40], [220, -26], [206, -26]], 2), col: "#0c1118", s: 7, filas: 1 },
      { p: pasa([[238, -26], [286, -12], [240, -4]], 2), col: "#16202d", s: 7, filas: 1 },
      { p: pasa(ala), col: function (x, y, n) { return T.azar(n) > 0.5 ? AZ : AO; }, s: 9.5, filas: 3 },
      { p: pasa([[246, -6], [226, 16], [188, 28], [160, 14], [178, -6], [214, -12]]), col: ROJOS, s: 8.5, filas: 2 },
      { p: pasa([[186, 24], [130, 48], [30, 60], [-70, 46], [-160, 14], [-60, 10], [60, 6], [150, 4]]), col: MARMOL, s: 9.5, filas: 3 },
      { p: pasa([[250, -20], [226, -52], [180, -64], [110, -58], [0, -42], [-120, -12], [-176, 6], [-120, 22], [0, 18], [120, 10], [200, 0]]), col: AZ, s: 9.5, filas: 3 },
      { p: pasa([[-140, -10], [-250, -44], [-430, -118], [-300, -30], [-170, 14]]), col: AO, s: 9, filas: 2 },
      { p: pasa([[-140, 4], [-262, 22], [-444, 26], [-290, 54], [-160, 26]]), col: AO, s: 9, filas: 2 },
      { p: pasa(otra), col: ["#4a7fb4", "#3f6f9f", "#6a98c0"], s: 9.5, filas: 3 }
    ];
  }
  var POSES = [1, 0.35, -0.35, -0.95];
  function pajaro(pose, u, claro) { /* sprite con su junta oscura alrededor */
    var w = 780 * u, h = 780 * u; return T.hacer("mos-ave" + pose + "-" + u + (claro ? "c" : ""), w * 1.4, h * 1.4, function (k) { k.scale(1.4, 1.4); var r = ave(POSES[pose], u, 470 * u, 430 * u); if (claro) r.forEach(function (q) { var f = []; q.p.forEach(function (v) { f.push(v[0], v[1]); }); T.S(k, T.P(f), "#f3e7c9", 24); }); r.forEach(function (q) { var f = []; q.p.forEach(function (v) { f.push(v[0], v[1]); }); T.F(k, T.P(f), JUNTA); T.S(k, T.P(f), JUNTA, 9); }); colocar(w, h, r).forEach(function (f) { ficha(k, f); }); });
  }
  function volar(c, x, y, u, giro, t, espejo, fz) { var s = [0, 1, 2, 3, 2, 1][Math.floor(t * 9) % 6], n = pajaro(s, u, !!fz); c.save(); c.translate(x, y); if (espejo) c.scale(-1, 1); c.rotate(giro); if (fz) c.scale(fz, fz); c.drawImage(n, -470 * u, -430 * u, 780 * u, 780 * u); c.restore(); }

  /* la misma golondrina vista desde arriba: alas en hoz y cola ahorquillada, mirando a la derecha. z = apertura del ala */
  var ALAS = [1, 0.9, 0.74, 0.9];
  function cenital(i, u) {
    var z = ALAS[i], L = 860 * u; return T.hacer("mos-cen" + i + "-" + u, L * 2, L * 2, function (k) {
      k.scale(2, 2); var o = L / 2, R = [], AZ = ["#1d3a6b", "#234a86", "#183056"], NE = ["#14213a", "#1b2c4a", "#101a2e"], pasa = function (p, n) { return suavizar(p, n || 6).map(function (q) { return [q[0] * u + o + 40 * u, q[1] * u + o]; }); };
      R.push({ p: pasa([[148, -12], [196, 0], [148, 12]], 2), col: "#10161f", s: 5, filas: 1 }); R.push({ p: pasa([[156, 0], [138, -22], [108, -18], [100, 0], [108, 18], [138, 22]]), col: ROJOS, s: 6, filas: 2 });
      R.push({ p: pasa([[118, 0], [96, -34], [30, -42], [-60, -30], [-130, -14], [-130, 14], [-60, 30], [30, 42], [96, 34]]), col: AZ, s: 6.5, filas: 3 });
      [-1, 1].forEach(function (l) {
        R.push({ p: pasa([[96, 20], [122, 110], [96, 200], [10, 300], [-140, 392], [-62, 270], [-30, 170], [-40, 24]].map(function (q) { return [q[0] - (1 - z) * q[1] * 0.35, q[1] * z * l]; })), col: NE, s: 6.5, filas: 4 });
        R.push({ p: pasa([[-104, 0], [-150, 26], [-250, 62], [-400, 128], [-270, 40], [-196, 6]].map(function (q) { return [q[0], q[1] * l]; })), col: NE, s: 6, filas: 2 });
      });
      /* contorno claro de una sola hilera, para que se recorte del mar */
      R.forEach(function (r) { var f = []; r.p.forEach(function (v) { f.push(v[0], v[1]); }); r.f = T.P(f); }); k.lineJoin = "round"; R.forEach(function (r) { T.S(k, r.f, JUNTA, 21); }); R.forEach(function (r) { T.S(k, r.f, "#f7edd2", 15); }); R.forEach(function (r) { T.S(k, r.f, JUNTA, 4); T.F(k, r.f, JUNTA); });
      colocar(L, L, R).forEach(function (f) { ficha(k, f); });
    });
  }

  var AMERICA = [[-165, 65], [-156, 71], [-130, 70], [-110, 68], [-95, 70], [-84, 67], [-94, 60], [-84, 54], [-79, 53], [-77, 61], [-65, 59], [-56, 52], [-66, 49], [-65, 44], [-71, 41], [-76, 36], [-81, 31], [-80, 25], [-84, 29], [-90, 30], [-97, 27], [-97, 21], [-91, 18], [-87, 21], [-88, 16], [-83, 14], [-81, 9], [-77, 9], [-72, 12], [-62, 10], [-51, 4], [-44, -2], [-35, -6], [-39, -15], [-41, -22], [-48, -27], [-54, -34], [-58, -38], [-63, -41], [-66, -47], [-67, -54], [-73, -52], [-75, -46], [-73, -38], [-71, -28], [-71, -18], [-79, -9], [-81, -4], [-79, 2], [-80, 7], [-86, 11], [-93, 15], [-103, 18], [-107, 24], [-113, 31], [-118, 34], [-124, 41], [-124, 49], [-133, 56], [-150, 60], [-162, 56], [-160, 60]];

  /* ── escenas fijas ── */
  function geometria(e) {
    var V = e.vertical, Q = e.cuadrado; return V ? { x: 34, y: 130, w: 832, h: 1270, panel: [70, 1150, 760, 214], dib: [70, 282, 760, 840], tit: [90, 160, 720, 96] } : Q ? { x: 20, y: 20, w: 860, h: 860, panel: [52, 704, 796, 144], dib: [52, 122, 796, 566], tit: [90, 46, 720, 60] } : { x: 20, y: 20, w: 1560, h: 860, panel: [58, 714, 1484, 134], dib: [58, 122, 1484, 578], tit: [64, 62, 1000, 54] };
  }
  function escena(e, g, cual) {
    var datos = escena.cache[cual + e.W + "x" + e.H]; if (datos) return datos;
    var R = [], s = 15, rect = function (x, y, w, h) { var p = []; T.subdividir(T.pRect(x, y, w, h), 14).forEach(function (v, i, a) { if (i % 2 === 0 && i < a.length - 2) p.push([v, a[i + 1]]); }); return p; }, d = g.dib, cx = d[0] + d[2] / 2, cy = d[1] + d[3] / 2, sv = function (p, esc, ox, oy, n) { return suavizar(p, n || 5).map(function (q) { return [q[0] * esc + ox, q[1] * esc + oy]; }); };
    var marco = [[g.x, g.y, g.w, g.h]];
    if (cual !== "tapa") { R.push({ p: rect(g.panel[0], g.panel[1], g.panel[2], g.panel[3]), col: MARMOL, s: 13, filas: 2 }); R.push({ p: rect(g.panel[0] - 13, g.panel[1] - 13, g.panel[2] + 26, g.panel[3] + 26), col: ROJOS, s: 12.5, filas: 1 }); }
    if (cual === "otono" || cual === "tapa") {
      /* rama que cruza abajo a la izquierda, con hojas que todavía aguantan */
      var es = e.vertical ? 0.86 : e.cuadrado ? 0.62 : 0.92, ox = d[0] - 10, oy = d[1] + d[3] - (cual === "tapa" && !e.vertical ? 0 : 8); if (cual === "tapa") oy = g.y + g.h - 60;
      var hoja = function (x, y, a, l) { var c = Math.cos(a), q = Math.sin(a); return [[0, 0], [0.3, -0.3], [0.7, -0.24], [1, 0], [0.7, 0.24], [0.3, 0.3]].map(function (v) { return [x + (v[0] * c - v[1] * q) * l, y + (v[0] * q + v[1] * c) * l]; }); };
      [[250, -150, -1.1, 70], [330, -168, -0.4, 74], [190, -112, 0.9, 62], [420, -196, 0.5, 66], [130, -128, -1.5, 64]].forEach(function (h, i) { R.push({ p: sv(hoja(h[0], h[1], h[2], h[3]), es, ox, oy, 5), col: i % 2 ? ROJOS : ["#d27a2c", "#e0903a", "#bf6420"], s: 9.5, filas: 2, halo: 1 }); });
      R.push({ p: sv([[-20, -40], [80, -92], [200, -124], [330, -168], [470, -214], [474, -204], [340, -146], [210, -96], [90, -58], [-20, 6]], es, ox, oy, 5), col: ["#5d4030", "#70503a", "#4a3226"], s: 10.5, filas: 2, halo: 2 });
    } else if (cual === "mapa") {
      var esm = d[3] / 128, mx = e.vertical ? cx + 96 * esm * 0.72 : e.cuadrado ? cx + 96 * esm * 0.8 : cx + 96 * esm * 0.95, kx = e.vertical ? 0.72 : e.cuadrado ? 0.8 : 0.95;
      R.push({ p: suavizar(AMERICA.map(function (q) { return [mx + q[0] * esm * kx, d[1] + (71 - q[1]) * esm]; }), 3), col: function (x, y, n) { var l = (y - d[1]) / d[3]; return T.azar(n) < 0.16 ? ["#e2d3a0"] : l < 0.16 ? MARMOL : l < 0.34 ? ["#7f9a72", "#6f8c66", "#94a97e"] : l > 0.5 ? ["#a9a23e", "#c0ad45", "#8f9a3a", "#d0b64e"] : TIERRA; }, s: 10.5, filas: 3, halo: 3 }); datos = { mx: mx, kx: kx, esm: esm };
      /* sol del verano */
      var sx = e.vertical ? d[0] + 150 : e.cuadrado ? d[0] + 150 : d[0] + 300, sy = d[1] + d[3] * 0.78, sr = e.vertical ? 62 : e.cuadrado ? 48 : 66, rayos = []; for (var i = 0; i < 24; i++) { var a = i / 24 * T.TAU, q = i % 2 ? sr * 1.24 : sr * 1.9; rayos.push([sx + Math.cos(a) * q, sy + Math.sin(a) * q]); } R.push({ p: suavizar(T.pCirculo(sx, sy, sr, sr, 16).reduce(function (o, v, i, z) { if (i % 2 === 0 && i < z.length - 2) o.push([v, z[i + 1]]); return o; }, []), 3), col: ["#f0c33c", "#ffd95e", "#e2a92c"], s: 11, filas: 5 }); R.push({ p: rayos, col: ["#d8762c", "#e58c34"], s: 10, filas: 1, halo: 2 }); datos.sol = [sx, sy];
      /* rosa de los vientos */
      if (!e.vertical && !e.cuadrado) { var ro = function (r0, r1, g0) { var p = []; for (var i = 0; i < 8; i++) { var a = g0 + i * PI / 4, q = i % 2 ? r1 : r0; p.push([d[0] + 1270 + Math.cos(a) * q, d[1] + 310 + Math.sin(a) * q]); } return p; }; R.push({ p: ro(168, 38, -PI / 2), col: MARMOL, s: 10, filas: 2 }); R.push({ p: ro(112, 34, -PI / 4), col: ROJOS, s: 10, filas: 2 }); R.push({ p: suavizar(ro(132, 132, 0), 4), col: ["#c79a3a", "#d8ae4d", "#b58629"], s: 11, filas: 1, halo: 2 }); }
    } else if (cual === "nido") {
      /* rincón de una casa: pared de ladrillo, alero de madera y el nido de barro pegado en el ángulo */
      var VV = e.vertical, QQ = e.cuadrado, xw = VV ? 236 : QQ ? 206 : 470, rim = VV ? 742 : QQ ? 440 : 432, nw = VV ? 316 : QQ ? 240 : 310, nh = VV ? 262 : QQ ? 186 : 214, bh = VV ? 78 : QQ ? 52 : 65, bw = VV ? 640 : QQ ? 520 : 860;
      var duro = function (p) { var o = []; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (var j = 0; j < n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o; };
      var bulto = [[-0.02, -0.12], [0.1, 0], [0.34, 0.045], [0.62, 0.035], [0.86, -0.02], [1, -0.05], [1.03, 0.1], [0.98, 0.3], [0.86, 0.5], [0.7, 0.66], [0.5, 0.8], [0.32, 0.92], [0.14, 1.06], [-0.02, 1.2]].map(function (q, i) { return [xw + (q[0] + (i > 6 && i < 13 ? (T.azar(i) - 0.5) * 0.05 : 0)) * nw, rim + (q[1] + (i > 6 && i < 13 ? (T.azar(i + 30) - 0.5) * 0.05 : 0)) * nh]; }), barro = suavizar(bulto, 5).map(function (q) { return [Math.max(xw, q[0]), q[1]]; });
      datos = { barro: barro, xw: xw, rim: rim, nw: nw, nh: nh };
      R.push({ p: barro, col: function (x, y, n) { var l = (y - rim) / nh + (x - xw) / nw * 0.25, r = T.azar(n * 3.3); return r < 0.07 ? ["#d9bd84", "#c9a868"] : y < rim + nh * 0.13 ? ["#b98d5f", "#c79b6b", "#a87c50"] : l < 0.5 ? ["#94694a", "#a67a54", "#80583b", "#8b6143"] : ["#6b4830", "#7a5638", "#5a3b26", "#664329"]; }, s: 12, filas: 2 });
      R.push({ p: duro([[d[0], d[1] + bh * 0.42], [d[0] + bw, d[1] + bh * 0.42], [d[0] + bw - 22, d[1] + bh], [d[0], d[1] + bh]]), col: ["#5d4030", "#70503a", "#4a3226", "#66462f"], s: 12, filas: 2 });
      R.push({ p: duro([[d[0], d[1]], [d[0] + bw + 26, d[1]], [d[0] + bw + 12, d[1] + bh * 0.42], [d[0], d[1] + bh * 0.42]]), col: function (x) { return Math.floor(x / 40) % 2 ? ROJOS : ["#d9825a", "#c96f48"]; }, s: 13, filas: 2 });
      R.push({ p: duro([[d[0], d[1] + bh], [xw, d[1] + bh], [xw, d[1] + d[3]], [d[0], d[1] + d[3]]]), col: function (x, y) { var fy = Math.floor((y - d[1] - bh) / 52), dentro = (y - d[1] - bh) - fy * 52, qx = x - d[0] + (fy % 2 ? 52 : 0), fx = Math.floor(qx / 104); if (dentro < 13 || qx - fx * 104 < 13) return ["#e6d3a8", "#dcc797"]; var r = T.azar(fy * 17 + fx * 5); return r < 0.35 ? ["#b9583c", "#a94a31"] : r < 0.7 ? ["#c9764c", "#bd6a42"] : ["#9e4030", "#8e3527"]; }, s: 13, filas: 0 });
    }
    R.push({ p: null, col: function (x, y, n) {
      var bx = Math.min(x - g.x, g.x + g.w - x), by = Math.min(y - g.y, g.y + g.h - y), b = Math.min(bx, by); if (b < 0) return cual === "tapa" || true ? ["#2a2119", "#33291f", "#221a13"] : ORO; if (b < 10) return NOCHE; if (b < 26) { var q = Math.floor((bx < by ? y : x) / 30); return q % 2 ? ROJOS : MARMOL; } if (b < 38) return NOCHE;
      if (cual === "mapa") { var m = Math.sin(y * 0.055 + Math.sin(x * 0.02) * 1.6); return y < g.dib[1] - 12 || y > g.panel[1] - 20 ? ORO : m > 0.72 ? ["#6aa0c6", "#7fb0cf"] : MAR; } return ORO; }, s: s });
    var l = colocar(e.W, e.H, R), oro = l.filter(function (f) { return ORO.indexOf(f[4]) >= 0; }); datos = datos || {}; datos.f = l; datos.oro = oro; datos.cual = cual; escena.cache[cual + e.W + "x" + e.H] = datos; return datos;
  }
  escena.cache = {};
  function placa(e, g, cual, frio) { var d = escena(e, g, cual), esc = Math.max(1, e.px); return T.hacer("mos-" + cual + (frio ? "f" : "") + e.W, e.W * esc, e.H * esc, function (k) { k.scale(esc, esc); k.fillStyle = JUNTA; k.fillRect(0, 0, e.W, e.H); d.f.forEach(function (f, i) { if (frio && ORO.indexOf(f[4]) >= 0) f = [f[0], f[1], f[2], f[3], FRIO[ORO.indexOf(f[4])]]; ficha(k, f); }); }); }
  /* letra embutida: silueta nítida partida en piedritas chicas */
  function trama(clave, cols, s) { return T.hacer("mos-t" + clave, 420, 420, function (k, w, h) { k.fillStyle = "#0d141d"; k.fillRect(0, 0, w, h); for (var y = 0, j = 0; y < h; y += s, j++) for (var x = 0; x < w; x += s) ficha(k, [x + s / 2 + (T.azar(j * 3 + x) - 0.5), y + s / 2 + (T.azar(j + x * 7) - 0.5), (T.azar(x + y * 3) - 0.5) * 0.16, s * 0.93, cols[Math.floor(T.azar(x * 1.3 + y) * cols.length)]]); }); }
  function letras(c, e, txt, o, clave, cols, kk, claro) {
    var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), M = 14, n = T.hacer("mos-l" + [txt, o.x, o.y, o.w, o.max, cols[0], e.px].join("|"), (b.w + M * 2) * e.px, (b.h + M * 2) * e.px, function (q) {
      var l = T.lienzo((b.w + M * 2) * e.px, (b.h + M * 2) * e.px), k = l.getContext("2d"); [k, q].forEach(function (z) { z.scale(e.px, e.px); z.translate(M - b.x, M - b.y); });
      T.frase(k, txt, Object.assign({ color: "#000" }, o)); k.globalCompositeOperation = "source-in"; k.fillStyle = k.createPattern(trama(clave + cols[0], cols, 10), "repeat"); k.fillRect(b.x - M, b.y - M, b.w + M * 2, b.h + M * 2); if (claro) T.frase(q, txt, Object.assign({ color: claro, borde: [claro, o.max * 0.16] }, o)); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(l, 0, 0); });
    c.save(); c.beginPath(); for (var i = 0, m = Math.ceil((b.w + 40) / 16); i < m; i++) for (var j = 0; j < Math.ceil((b.h + 20) / 16); j++) if ((i / m) * 0.7 + T.azar(i * 7 + j) * 0.3 < kk) c.rect(b.x - 20 + i * 16, b.y - 10 + j * 16, 16.5, 16.5); if (kk < 1) c.clip(); c.drawImage(n, b.x - M, b.y - M, b.w + M * 2, b.h + M * 2); c.restore(); return b;
  }

  MybMotor.registrar("mosaico", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var g = geometria(e), V = e.vertical, Q = e.cuadrado, t = e.t, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), CUALES = ["tapa", "otono", "mapa", "nido"], d = g.dib, acento = e.cfg.acento ? [0, -0.12, 0.12].map(function (v) { return T.aHex(T.tono(e.cfg.acento, v)); }) : NOCHE;
      var act = CUALES[e.i], dat = escena(e, g, act); c.drawImage(placa(e, g, act), 0, 0, e.W, e.H);
      /* el frente frío avanza ficha por ficha */
      function frente(img, k, inv) { /* borde dentado del tamaño de las piedritas */
        var paso = 15, an = e.W + e.H * 0.35 + 90, x0 = k * an - 45; c.save(); c.beginPath(); for (var y = 0, i = 0; y < e.H; y += paso, i++) { var x = Math.round((x0 - y * 0.35 + (T.azar(i) - 0.5) * 80) / paso) * paso; c.rect(0, y, Math.max(0, x), paso + 0.5); } c.clip(); c.drawImage(img, 0, 0, e.W, e.H); c.restore();
      }
      var banda = null; if (e.i > 0 && e.lt < 0.95) { var kt = T.suave(e.lt / 0.95); var ant = CUALES[e.i - 1]; c.drawImage(placa(e, g, ant, ant === "otono"), 0, 0, e.W, e.H); frente(placa(e, g, act), kt); banda = kt; }
      if (e.i === 1) { var kf = T.clamp((d1 - 1.2) / 2.3); if (kf > 0) { frente(placa(e, g, "otono", true), kf * 0.98); banda = kf < 1 ? kf * 0.98 : banda; } }
      /* destellos del oro: cada piedrita mira para su lado, así que se prenden de a una */
      var an2 = e.W + e.H * 0.35 + 90, onda = e.i === 3 ? ((d3 - 1.4) * 0.62) % 1.5 : ((t * 0.3) % 1.7) - 0.2; var cubos = []; dat.oro.forEach(function (f, i) {
        var u = (f[0] + f[1] * 0.35) / an2, b = Math.pow(Math.max(0, Math.sin(t * (1.1 + T.azar(i) * 1.6) + T.azar(i + 5) * 40)), 26) * 0.85, w = Math.max(0, 1 - Math.abs(u - onda) / 0.07) * (0.35 + 0.5 * T.azar(i + 9)); if (e.i === 1 && d1 > 1.2 && u < kf) { b *= 0.25; w = 0; } b = Math.max(b, w); if (b > 0.1) { var B = Math.min(5, Math.floor(b * 6)); (cubos[B] = cubos[B] || []).push(f); } });
      cubos.forEach(function (l, B) { c.beginPath(); l.forEach(function (f) { var a = f[2], h = f[3] * 0.5, co = Math.cos(a) * h, s = Math.sin(a) * h; c.moveTo(f[0] - co + s, f[1] - s - co); c.lineTo(f[0] + co + s, f[1] + s - co); c.lineTo(f[0] + co - s, f[1] + s + co); c.lineTo(f[0] - co - s, f[1] - s + co); c.closePath(); }); c.fillStyle = "rgba(255,248,214," + (B + 0.6) / 6 + ")"; c.fill(); });
      if (banda !== null) dat.f.forEach(function (f, i) { var u = (f[0] + f[1] * 0.35 + 45) / an2 - banda; if (u > -0.05 && u < 0.012 && T.azar(i) > 0.35) ficha(c, f, Math.max(0.15, Math.abs(Math.cos((u + 0.05) * 50))), 0.55 * T.azar(i + 2)); });

      function suelta(x, y, l, a, col) { T.F(c, T.C(x, y, l * 0.86), JUNTA); ficha(c, [x, y, a, l, col]); }
      function hojaSuelta(x, y, a, col, i) { c.save(); c.translate(x, y); c.rotate(a); T.F(c, T.E(0, 0, 32, 18), JUNTA); [[-20, 0], [-9, -7], [-9, 6], [3, -8], [3, 7], [14, -5], [14, 5], [24, 0]].forEach(function (q, j) { ficha(c, [q[0], q[1], 0.2 * (j % 3), 10.5, col[(i + j) % col.length]]); }); c.restore(); }
      var vuelo = V ? 1.02 : Q ? 0.8 : 0.86;
      c.save(); c.beginPath(); if (e.i === 2) c.rect(g.dib[0], g.dib[1], g.dib[2], g.dib[3]); else c.rect(g.x + 40, g.y + 40, g.w - 80, g.h - 80); c.clip();
      if (e.i === 0) volar(c, V ? 490 : Q ? 500 : 1210, V ? 900 : Q ? 560 : 430, V ? 0.94 : Q ? 0.8 : 0.96, -0.16 + Math.sin(t * 2) * 0.03, t);
      if (e.i === 1) {
        /* insectos: cada vez menos, y la golondrina los persigue */
        var px = T.lerp(d[0] + d[2] * (V || Q ? 0.5 : 0.42), d[0] + d[2] * (V || Q ? 0.54 : 0.56), T.suave(d1 / 3.6)), py = d[1] + d[3] * (V ? 0.42 : 0.48) + Math.sin(t * 2.2) * 14; if (d1 > 0.1) { c.save(); c.globalAlpha = T.clamp((d1 - 0.1) / 0.3); volar(c, px, py, vuelo, -0.1 + Math.sin(t * 1.7) * 0.06, t); c.restore(); }
        for (var i = 0; i < 11; i++) { var muere = 1.3 + i * 0.2, vi = T.clamp((d1 - 0.35 - i * 0.03) / 0.2) * (1 - T.clamp((d1 - muere) / 0.25)); if (vi <= 0) continue; var ix = d[0] + d[2] * ((V || Q ? 0.78 : 0.8) + (T.azar(i) - 0.5) * (V || Q ? 0.34 : 0.3)) + Math.sin(t * 5 + i) * 12, iy = d[1] + d[3] * (0.12 + T.azar(i + 4) * 0.62) + Math.cos(t * 6 + i * 2) * 10; if (V || Q) iy = d[1] + d[3] * (0.06 + T.azar(i + 4) * 0.2) + Math.cos(t * 6 + i * 2) * 10; c.globalAlpha = vi; suelta(ix - 9, iy - 9, 11, 0.6 + Math.sin(t * 30 + i), "#f5ecd8"); suelta(ix + 9, iy - 9, 11, 0.9 - Math.sin(t * 30 + i), "#f5ecd8"); suelta(ix, iy, 12, 0.3, "#1d2a3a"); suelta(ix, iy + 11, 10, 0.2, "#b2392b"); c.globalAlpha = 1; }
        for (i = 0; i < 13; i++) { var u = ((d1 - 0.5) * 0.3 + T.azar(i + 60)) % 1; if (d1 < 0.7) continue; hojaSuelta(d[0] + 40 + T.azar(i + 20) * (d[2] - 80) + Math.sin(u * 9 + i) * 40, d[1] + 20 + u * (d[3] - 50), u * 7 + i, i % 2 ? ROJOS : ["#d27a2c", "#e0903a", "#bf6420"], i); }
      }
      if (e.i === 2 && dat.esm) {
        var geo = function (lo, la) { return [dat.mx + lo * dat.esm * dat.kx, d[1] + (71 - la) * dat.esm]; }, ruta = [[-98, 52], [-92, 38], [-93, 20], [-80, 6], [-64, -8], [-61, -22], [-63, -33]], pts = []; for (i = 0; i < ruta.length - 1; i++) for (var j = 0; j < 8; j++) { var a = geo(ruta[i][0], ruta[i][1]), b = geo(ruta[i + 1][0], ruta[i + 1][1]); pts.push([T.lerp(a[0], b[0], j / 8), T.lerp(a[1], b[1], j / 8)]); } pts.push(geo(-63, -33));
        /* camino parejo, una tesela de oro cada 17 */
        for (j = 0; j < 14; j++) pts = pts.map(function (q, i) { return i && i < pts.length - 1 ? [(pts[i - 1][0] + q[0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + q[1] * 2 + pts[i + 1][1]) / 4] : q; });
        var via = [], resto = 0; for (i = 1; i < pts.length; i++) { var A0 = pts[i - 1], B0 = pts[i], L0 = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), q0 = resto; while (q0 < L0) { via.push([T.lerp(A0[0], B0[0], q0 / L0), T.lerp(A0[1], B0[1], q0 / L0)]); q0 += 17; } resto = q0 - L0; }
        var av = T.suave((d2 - 0.5) / 2.9), n = av * (via.length - 1), f0 = Math.floor(n), m0 = via[Math.min(via.length - 1, f0 + 3)], m1 = via[Math.max(0, f0 - 3)], P0 = via[f0], P1 = via[Math.min(via.length - 1, f0 + 1)], ux = T.lerp(P0[0], P1[0], n - f0), uy = T.lerp(P0[1], P1[1], n - f0), dir = Math.atan2(m0[1] - m1[1], m0[0] - m1[0]), ub = V ? 0.4 : Q ? 0.3 : 0.38;
        if (d2 > 0.4) { via.forEach(function (q, i) { if (i > n) return; var a = Math.atan2(via[Math.min(via.length - 1, i + 1)][1] - via[Math.max(0, i - 1)][1], via[Math.min(via.length - 1, i + 1)][0] - via[Math.max(0, i - 1)][0]); T.F(c, T.C(q[0], q[1], 13), JUNTA); });
          via.forEach(function (q, i) { if (i > n) return; var a = Math.atan2(via[Math.min(via.length - 1, i + 1)][1] - via[Math.max(0, i - 1)][1], via[Math.min(via.length - 1, i + 1)][0] - via[Math.max(0, i - 1)][0]); ficha(c, [q[0], q[1], a, 15, ["#ffd95e", "#f3c23a", "#ffe58c"][i % 3]], 1, Math.max(0, Math.sin(t * 5 - i * 0.55)) * 0.6); });
          var ps = cenital([0, 1, 2, 3][Math.floor(t * 8) % 4], ub), Lb = 860 * ub; c.save(); c.globalAlpha = T.clamp((d2 - 0.4) / 0.25); c.translate(ux, uy); c.rotate(dir + Math.sin(t * 2.3) * 0.05); c.drawImage(ps, -Lb / 2 - 40 * ub, -Lb / 2, Lb, Lb); c.restore(); }
        var rot = function (txt, x, y, kk) { if (kk <= 0) return; var o = { x: x, y: y, w: 300, h: 60, max: V || Q ? 40 : 48, fuente: FN, peso: 800 }; losa(txt, o, T.clamp(kk * 3), true); letras(c, e, txt, o, "o", NOCHE, kk, "#f5ecd8"); }; rot("frío", V ? 190 : Q ? 150 : d[0] + 300, d[1] + d[3] * (V ? 0.3 : 0.16), T.clamp((d2 - 0.9) / 0.4)); rot("verano", dat.sol[0], dat.sol[1] - (V ? 165 : Q ? 122 : 158), T.clamp((d2 - 2.6) / 0.4));
      }
      if (e.i === 3 && dat.barro) {
        var nw = dat.nw, r0 = nw * 0.112, llega = 1 - Math.pow(1 - T.clamp((d3 - 0.35) / 1.45), 2.4), come = Math.max(0, d3 - 1.8), turno = Math.floor(come / 0.8) % 2 ? 1 : 2, mz = T.suave((come % 0.8) / 0.3), pico = [];
        /* pichones: cabeza de teselas y pico abierto hacia la madre */
        for (i = 0; i < 3; i++) {
          var le = come > 0 && turno === i, hx = dat.xw + nw * [0.24, 0.52, 0.8][i], sal = T.clamp((d3 - 0.15 - i * 0.1) / 0.4), hy = dat.rim - r0 * (0.55 + 0.25 * Math.abs(Math.sin(t * 5 + i * 1.7)) + (le ? 0.25 : 0)) + (1 - sal) * r0 * 2.2, ab = 0.42 + 0.16 * Math.sin(t * 11 + i * 2), gi = -0.62 + Math.sin(t * 3 + i) * 0.08; pico.push([hx + Math.cos(gi) * r0 * 1.75, hy + Math.sin(gi) * r0 * 1.75]);
          c.save(); c.translate(hx, hy); T.F(c, T.E(0, r0 * 1.1, r0 * 0.95, r0 * 1.3), JUNTA); T.F(c, T.C(0, 0, r0 * 1.16), JUNTA);
          c.save(); c.rotate(gi); var lp = r0 * 2.05; T.F(c, T.P([r0 * 0.5, 0, Math.cos(ab) * lp * 1.08, -Math.sin(ab) * lp * 1.12, r0 * 1.2, 0, Math.cos(ab) * lp * 1.08, Math.sin(ab) * lp * 1.12]), JUNTA); T.F(c, T.P([r0 * 0.7, -r0 * 0.5, Math.cos(ab) * lp * 0.86, -Math.sin(ab) * lp * 0.8, r0 * 1.12, 0, Math.cos(ab) * lp * 0.86, Math.sin(ab) * lp * 0.8, r0 * 0.7, r0 * 0.5]), "#c8402f"); [-1, 1].forEach(function (z) { var x1 = Math.cos(ab) * lp, y1 = z * Math.sin(ab) * lp; T.F(c, T.P([r0 * 0.72, z * r0 * 0.82, x1, y1, r0 * 0.95, z * r0 * 0.34]), "#f6c33a"); T.L(c, [r0 * 0.8, z * r0 * 0.74, x1 * 0.94, y1 * 0.96], "#ffe48a", r0 * 0.08); }); c.restore();
          var tz = r0 * 0.56; [[-0.62, -0.32], [-0.1, -0.68], [0.42, -0.5], [-0.72, 0.26], [-0.14, -0.08], [0.42, 0.06], [-0.2, 0.5], [0.34, 0.6], [-0.7, 0.86], [0.06, 1.08], [0.62, 1.02], [-0.5, 1.45], [0.2, 1.66]].forEach(function (q, j) { ficha(c, [q[0] * r0, q[1] * r0, T.azar(j + i * 9) * 0.6, tz, j > 5 ? (j % 2 ? "#e6d8ba" : j < 8 ? "#c4503a" : "#f5ecd8") : ["#24508a", "#1d3a66", "#2f63a2"][(j + i) % 3]]); });
          T.F(c, T.C(r0 * 0.34, -r0 * 0.3, r0 * 0.2), "#f5ecd8"); T.F(c, T.C(r0 * 0.38, -r0 * 0.3, r0 * 0.13), "#0c1118"); c.restore();
        }
        /* el borde del nido tapa los cuerpos */
        c.save(); c.beginPath(); var fb = []; dat.barro.forEach(function (q) { fb.push(q[0], q[1]); }); T.P(fb)(c); c.clip(); c.drawImage(placa(e, g, "nido"), 0, 0, e.W, e.H); c.restore();
        /* la adulta llega con un insecto y les da de comer por turno */
        var ua = V ? 0.52 : Q ? 0.46 : 0.7, ga = (V ? 0.5 : Q ? 0.3 : 0.1) + (come > 0 ? 0.1 * mz * Math.sin(T.clamp((come % 0.8) / 0.8) * PI) : 0), otro = turno === 1 ? 2 : 1, me = come > 0.8 ? [T.lerp(pico[otro][0], pico[turno][0], mz), T.lerp(pico[otro][1], pico[turno][1], mz)] : pico[2], baja = come > 0 ? Math.sin(T.clamp((come % 0.8) / 0.8) * PI) : 0;
        var bx = T.lerp(e.W + 330, me[0] + (1 - baja) * r0 * 1.1 - r0 * 0.1, llega), by = T.lerp(me[1] - (V ? 420 : 240), me[1] - (1 - baja) * r0 * 0.7 - r0 * 0.1, llega) + Math.sin(t * 2.6) * 3, rx = 286 * Math.cos(ga) + 12 * Math.sin(ga), ry = 286 * Math.sin(ga) - 12 * Math.cos(ga);
        if (d3 > 0.35) { volar(c, bx + rx * ua, by - ry * ua, ua, ga, t, true); if (come % 0.8 < 0.45 || come === 0) { suelta(bx - 2, by + 2, r0 * 0.36, 0.5, "#1d2a3a"); suelta(bx - r0 * 0.3, by - r0 * 0.22, r0 * 0.28, 0.9 + Math.sin(t * 30) * 0.4, "#f5ecd8"); } }
      }

      c.restore();
      /* ── inscripciones ── */
      if (e.i === 0 || (e.i === 1 && banda !== null && e.lt < 0.25)) {
        if (e.i === 0) {
          var ot = { x: V ? 450 : Q ? 450 : 420, y: V ? 385 : Q ? 212 : 370, w: V ? 640 : Q ? 660 : 570, h: V ? 360 : Q ? 230 : 520, max: V ? 104 : Q ? 80 : 108, fuente: FN, peso: 800, inter: 1.16 }, bt = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)), pw = Math.ceil((bt.w + 84) / 26) * 26, ph = Math.ceil((bt.h + 60) / 26) * 26, ma = 30;
          /* placa de teselas claras con guarda roja y azul */
          var pl = T.hacer("mos-pl" + pw + "x" + ph + "|" + e.px, (pw + ma * 2) * e.px, (ph + ma * 2) * e.px, function (k) { k.scale(e.px, e.px); k.fillStyle = JUNTA; k.fillRect(0, 0, pw + ma * 2, ph + ma * 2); var re = function (z) { var p = []; T.subdividir(T.pRect(z, z, pw + ma * 2 - z * 2, ph + ma * 2 - z * 2), 13).forEach(function (v, i, a) { if (i % 2 === 0 && i < a.length - 2) p.push([v, a[i + 1]]); }); return p; }; colocar(pw + ma * 2, ph + ma * 2, [{ p: re(30), col: MARMOL, s: 13, filas: 2 }, { p: re(15), col: ROJOS, s: 13.5, filas: 1 }, { p: re(1), col: NOCHE, s: 13, filas: 1 }]).forEach(function (f) { ficha(k, f); }); });
          c.drawImage(pl, ot.x - pw / 2 - ma, ot.y - ph / 2 - ma, pw + ma * 2, ph + ma * 2); losa(e.titulo, ot, 1, false); letras(c, e, e.titulo, ot, "o", acento, T.clamp(e.kl(0, 0.9, 0.1) * 1.05), "#f5ecd8");
        } return;
      }
      /* losa de mármol pulido debajo de cada inscripción: el texto nunca cae sobre las juntas */
      function losa(txt, o, a, filo) { if (a <= 0) return; var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), mx = filo ? 16 : 22, my = filo ? 5 : 2, f = T.R(b.x - mx, b.y - my, b.w + mx * 2, b.h + my * 2, 4); c.save(); c.globalAlpha = a; T.F(c, f, T.lin(c, b.x, b.y, b.x + b.w, b.y + b.h, ["#f5ecd8", "#eadfc4", "#f3e9d2"])); c.beginPath(); f(c); c.clip(); for (var i = 0; i < 9; i++) { var vx = b.x + T.azar(i + 2) * b.w, vy = b.y + T.azar(i + 20) * b.h; T.L(c, [vx, vy, vx + 40, vy + 14, vx + 60, vy - 10, vx + 130, vy + 20], "rgba(150,130,100,.16)", 2); } c.restore(); if (filo) { c.save(); c.globalAlpha = a; T.S(c, f, "#1d2a3a", 4); c.restore(); } }
      losa(e.titulo, { x: g.tit[0] + g.tit[2] / 2 + (V || Q ? 0 : 10), y: g.tit[1] + g.tit[3] / 2, w: g.tit[2], h: g.tit[3], max: V ? 46 : 42, fuente: FN, peso: 800, inter: 1.1, alinear: V || Q ? "center" : "left" }, e.i === 1 ? T.clamp((e.lt - 0.2) / 0.3) : 1, true);
      losa(e.txt, { x: g.panel[0] + g.panel[2] / 2, y: g.panel[1] + g.panel[3] / 2, w: g.panel[2] - 60, h: g.panel[3] - 24, max: V ? 84 : Q ? 60 : 78, fuente: FN, peso: 800, inter: 1.12 }, 1, false);
      var kk = T.clamp((e.lt - 0.35) / 0.6) * 1.05; letras(c, e, e.titulo, { x: g.tit[0] + g.tit[2] / 2 + (V || Q ? 0 : 10), y: g.tit[1] + g.tit[3] / 2, w: g.tit[2], h: g.tit[3], max: V ? 46 : 42, fuente: FN, peso: 800, inter: 1.1, alinear: V || Q ? "center" : "left" }, "o", acento, e.i === 1 ? kk : 1.05, "#f5ecd8");
      letras(c, e, e.txt, { x: g.panel[0] + g.panel[2] / 2, y: g.panel[1] + g.panel[3] / 2, w: g.panel[2] - 60, h: g.panel[3] - 24, max: V ? 84 : Q ? 60 : 78, fuente: FN, peso: 800, inter: 1.12 }, "o", acento, kk, "#f5ecd8");
    }
  });
})();
