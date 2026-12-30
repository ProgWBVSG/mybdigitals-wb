/* Osciloscopio · ¿Qué es una nota musical? Todo lo dibuja un solo haz; el fósforo brilla y se apaga de a poco. */
(function () {
  var T = MybMotor.T, FN = "Share Tech Mono";
  /* Alfabeto de trazos: cada letra es el camino del haz sobre una grilla de 4 × 6. */
  var TRZ = { A: "0602204246 0444", B: "003041423303 3344453606 00 06", C: "4130100105163645", D: "00304145360600", E: "40000646 0333", F: "400006 0333", G: "41301001051636454424", H: "0006 4046 0343", I: "1030 2026 1636", J: "4045361605", K: "0006 400346", L: "000646", M: "0600234046", N: "06004640", O: "103041453616050110", P: "06003041423303", Q: "103041453616050110 2446", R: "06003041423303 2346", S: "413010010213334445361605", T: "0040 2026", U: "000516364540", V: "002640", W: "0016233640", X: "0046 4006", Y: "002340 2326", Z: "00400646",
    0: "103041453616050110 3214", 1: "112026 1636", 2: "01103041420646", 3: "0110304142331333444536 1605", 4: "36300444", 5: "400003334445361605", 6: "4130100105163645443303", 7: "004016", 8: "103041423313020110 13334445361605 0413", 9: "0516364541301001021343", "?": "01103041422324 2626", "!": "2024 2626", ".": "2626", ",": "2517", ":": "2222 2525", "-": "1333", "+": "1333 2224", "/": "0640", "%": "0640 1010 3636", "=": "1232 1434", "(": "30212536", ")": "10212516", "'": "2021", "\"": "1011 3031", ">": "102316".replace("23", "33") };
  TRZ.B = "003041423303 33444536060003"; TRZ["3"] = "011030414233 1333 3344453616"; TRZ["3"] += "05"; TRZ["8"] = "103041423313020110 133344453616050413";
  function caminos(s) { return s.split(" ").map(function (q) { var p = []; for (var i = 0; i < q.length; i += 2) p.push([+q[i], +q[i + 1]]); return p; }); }
  var LET = {}; Object.keys(TRZ).forEach(function (k) { LET[k] = caminos(TRZ[k]); });
  var vuelta = function (k) { return LET[k].map(function (p) { return p.map(function (q) { return [4 - q[0], 6 - q[1]]; }); }); }; LET["¿"] = vuelta("?"); LET["¡"] = vuelta("!");
  var TILDE = { "\u0301": [[1.7, -0.7], [2.9, -1.9]], "\u0303": [[0.6, -1], [1.4, -1.8], [2.5, -1], [3.3, -1.8]], "\u0308": [[1, -1.2], [1.05, -1.2]] };
  function pulir(p) { /* redondea las esquinas en diagonal; los ángulos rectos quedan como están (para que la D no parezca O) */
    if (p.length < 3) return p; var n = p.length - 1, cer = p[0][0] === p[n][0] && p[0][1] === p[n][1], recto = function (a, b, c) { return (a[0] === b[0] && b[1] === c[1]) || (a[1] === b[1] && b[0] === c[0]); };
    var o = [], cat = function (a, b, c) { for (var i = 0; i <= 6; i++) { var t = i / 6, u = 1 - t, k = 0.42, x1 = b[0] + (a[0] - b[0]) * k, y1 = b[1] + (a[1] - b[1]) * k, x2 = b[0] + (c[0] - b[0]) * k, y2 = b[1] + (c[1] - b[1]) * k; o.push([u * u * x1 + 2 * u * t * b[0] + t * t * x2, u * u * y1 + 2 * u * t * b[1] + t * t * y2]); } };
    if (cer && !recto(p[n - 1], p[0], p[1])) { cat(p[n - 1], p[0], p[1]); var pri = o[0]; } else o.push(p[0]);
    for (var i = 1; i < n; i++) if (recto(p[i - 1], p[i], p[i + 1])) o.push(p[i]); else cat(p[i - 1], p[i], p[i + 1]);
    o.push(pri || p[n]); return o;
  }
  var ANGOSTAS = ".,:!¡'";
  var avance = function (g) { return g === " " ? 3.6 : ANGOSTAS.indexOf(g) >= 0 ? 3 : g === "I" || g === "1" ? 4 : 5.7; };
  function anchoHaz(s) { var w = 0; s = s.toUpperCase(); for (var i = 0; i < s.length; i++) w += avance(s[i].normalize("NFD")[0]); return w - 1.7; }
  /* arma los trazos de un texto centrado en su caja; o: { x, y, w, h, max (alto de mayúscula), izq } */
  var guardadas = {};
  function rotulo(txt, o, redonda) {
    var clave = [txt, o.x, o.y, o.w, o.h, o.max, o.izq, redonda].join("|"); if (guardadas[clave]) return guardadas[clave];
    var alto = o.max, l, cabe = function (w) { var r = [], a = ""; txt.split(/\s+/).forEach(function (p) { var q = a ? a + " " + p : p; if (a && anchoHaz(q) * alto / 6 > w) { r.push(a); a = p; } else a = q; }); if (a) r.push(a); return r; }, m;
    for (;;) { l = cabe(o.w); m = Math.max.apply(0, l.map(anchoHaz)) * alto / 6; if ((m <= o.w && l.length * alto * 1.62 <= o.h + alto * 0.62) || alto < 10) break; alto *= 0.95; }
    for (var w = m * 0.96; w > m * 0.5; w *= 0.96) { var ot = cabe(w); if (ot.length !== l.length) break; l = ot; }
    var s = alto / 6, y = o.y - ((l.length - 1) * alto * 1.62 + alto) / 2, res = [], an = 0;
    l.forEach(function (r) { var x = o.izq ? o.x - o.w / 2 : o.x - (anchoHaz(r) * s) / 2; an = Math.max(an, anchoHaz(r) * s); r.toUpperCase().split("").forEach(function (ch) { var d = ch.normalize("NFD"), b = d[0], cor = ANGOSTAS.indexOf(b) >= 0 ? -1.3 : b === "I" || b === "1" ? -0.9 : 0; (LET[b] || []).forEach(function (p) { var q = redonda ? pulir(p) : p, f = []; q.forEach(function (z) { f.push(x + (z[0] + cor) * s, y + z[1] * s); }); if (f.length === 4 && f[0] === f[2] && f[1] === f[3]) f[2] += 0.6; res.push(f); }); if (d[1] && TILDE[d[1]]) { f = []; (redonda ? pulir(TILDE[d[1]]) : TILDE[d[1]]).forEach(function (z) { f.push(x + (z[0] + cor) * s, y + z[1] * s); }); res.push(f); if (d[1] === "\u0308") res.push([f[0] + 2 * s, f[1], f[0] + 2 * s + 0.6, f[1]]); } x += avance(b) * s; }); y += alto * 1.62; });
    var n = Object.keys(guardadas); if (n.length > 80) guardadas = {};
    res.w = an; res.h = l.length * alto * 1.62 - alto * 0.62; res.alto = alto; return (guardadas[clave] = res);
  }
  /* recorre los trazos hasta la fracción k; la punta y las esquinas quedan más cargadas porque ahí el haz frena */
  function haz(c, tr, k, gr, color, punta) {
    if (k <= 0) return null; var tot = 0, i, j, L = tr.map(function (p) { var l = T.largo(p) + 6; tot += l; return l; }), meta = k >= 1 ? 1e9 : tot * k, a = 0, fin = null;
    c.strokeStyle = color; c.lineWidth = gr; c.beginPath();
    for (i = 0; i < tr.length && a < meta; i++) { var p = tr[i], r = (meta - a); c.moveTo(p[0], p[1]); fin = [p[0], p[1]]; for (j = 2; j < p.length; j += 2) { var d = Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]); if (d > r) { var f = r / d; c.lineTo(fin[0] = p[j - 2] + (p[j] - p[j - 2]) * f, fin[1] = p[j - 1] + (p[j + 1] - p[j - 1]) * f); r = 0; break; } r -= d; c.lineTo(fin[0] = p[j], fin[1] = p[j + 1]); } a += L[i]; }
    c.stroke();
    if (k < 1 && punta && fin) { c.fillStyle = punta; c.beginPath(); c.arc(fin[0], fin[1], gr * 2.1, 0, T.TAU); c.fill(); }
    return k < 1 ? fin : null;
  }
  function vertices(c, tr, r, color, k) { c.fillStyle = color; c.beginPath(); tr.forEach(function (p, n) { if (k !== undefined && n > tr.length * k) return; for (var i = 0; i < p.length; i += 2) { c.moveTo(p[i] + r, p[i + 1]); c.arc(p[i], p[i + 1], r, 0, T.TAU); } }); c.fill(); }

  /* guitarra acostada: x de 0 (cola) a 2.32 (clavijero) */
  function guitarra(x, y, s) {
    var B = [[0, 0], [0.01, 0.16], [0.07, 0.3], [0.19, 0.385], [0.33, 0.37], [0.46, 0.28], [0.56, 0.24], [0.67, 0.262], [0.79, 0.3], [0.91, 0.275], [0.99, 0.17], [1.01, 0.055]], P = [], i, j, q = function (a, b) { P.push(x + a * s, y + b * s); };
    var curva = function (L, sg) { var o = []; for (i = 0; i < L.length - 1; i++) { var a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)]; for (j = 0; j < 6; j++) { var t = j / 6, f = function (n) { return 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); }; o.push([f(0), f(1) * sg]); } } o.push([L[L.length - 1][0], L[L.length - 1][1] * sg]); return o; };
    curva(B, -1).forEach(function (p) { q(p[0], p[1]); }); q(2.03, -0.042); q(2.06, -0.085); q(2.32, -0.07); q(2.29, 0); q(2.32, 0.07); q(2.06, 0.085); q(2.03, 0.042); curva(B, 1).reverse().forEach(function (p) { q(p[0], p[1]); });
    var tr = [P, T.pCirculo(x + 0.68 * s, y, 0.108 * s, 0.108 * s, 30), T.pCirculo(x + 0.68 * s, y, 0.135 * s, 0.135 * s, 30), [x + 0.25 * s, y - 0.13 * s, x + 0.29 * s, y - 0.13 * s, x + 0.29 * s, y + 0.13 * s, x + 0.25 * s, y + 0.13 * s, x + 0.25 * s, y - 0.13 * s]];
    for (i = 1; i < 11; i++) { var fx = 2.03 - (2.03 - 0.27) * (1 - Math.pow(2, -i / 12)); tr.push([x + fx * s, y - (0.043 + (2.03 - fx) * 0.012) * s, x + fx * s, y + (0.043 + (2.03 - fx) * 0.012) * s]); }
    [-1, 1].forEach(function (l) { for (i = 0; i < 3; i++) { var a = 2.1 + i * 0.075; tr.push([x + a * s, y + l * 0.08 * s, x + a * s, y + l * 0.125 * s]); tr.push(T.pCirculo(x + a * s, y + l * 0.148 * s, 0.02 * s, 0.024 * s, 8)); } });
    return tr;
  }
  var VIDRIO = "uniform sampler2D tx;uniform vec3 col;uniform vec2 dv;vec3 g(vec2 u,float l){vec2 d=exp2(l)/vec2(textureSize(tx,0))*.5;return .25*(textureLod(tx,u+d,l).rgb+textureLod(tx,u-d,l).rgb+textureLod(tx,u+vec2(d.x,-d.y),l).rgb+textureLod(tx,u-vec2(d.x,-d.y),l).rgb);}\n" +
    "vec4 pinta(vec2 p){vec2 v=p/R,q=v*2.-1.;vec2 u=(q*(1.+.012*q.yx*q.yx))*.5+.5;float a=textureLod(tx,u,0.).r,b=g(u,1.5).r*.55+g(u,3.).r*.62+g(u,4.5).r*.5+g(u,6.).r*.42;vec3 c=vec3(.012,.03,.018)+vec3(.012,.035,.02)*smoothstep(1.2,.1,length(q));" +
    "vec2 z=v*dv,f=abs(fract(z+.5)-.5)*R/dv;float li=smoothstep(1.4,.3,min(f.x,f.y))*.09;vec2 m=abs(fract(z*5.+.5)-.5)*R/dv/5.;float eje=(smoothstep(1.2,.3,m.x)*step(abs(v.y-.5)*R.y,R.y*.009)+smoothstep(1.2,.3,m.y)*step(abs(v.x-.5)*R.x,R.y*.009))*.09;c+=(li+eje)*vec3(.55,.9,.62)*(1.+b*3.);" +
    "vec3 ha=mix(col,vec3(1.),.62);c+=col*b*.95+mix(col,ha,smoothstep(.35,1.,a))*a*1.15;c+=col*.02*noise(p*.9)*b;vec2 e=max(abs(q)-vec2(1.)+vec2(90./R.x*R.y/R.y,90./R.y),0.)*R/90.;float al=smoothstep(1.02,.98,length(e));c*=1.-.45*pow(length(q)*.7,3.);" +
    "float re=smoothstep(.25,0.,abs(v.y-.93-.05*q.x*q.x))*smoothstep(1.,.2,abs(q.x))*.035;c+=re*vec3(.8,1.,.9);c+=vec3(.05,.06,.055)*smoothstep(.0,.6,q.x*.5+q.y*.6-.55);return vec4(c,al);}";

  function perilla(c, x, y, r, a, puntos) {
    c.save(); c.strokeStyle = "#4a463d"; c.lineWidth = 3; for (var i = 0; i <= (puntos || 10); i++) { var g = -Math.PI * 1.25 + (i / (puntos || 10)) * Math.PI * 1.5; c.beginPath(); c.moveTo(x + Math.cos(g) * r * 1.2, y + Math.sin(g) * r * 1.2); c.lineTo(x + Math.cos(g) * r * 1.36, y + Math.sin(g) * r * 1.36); c.stroke(); }
    T.F(c, T.E(x + r * 0.1, y + r * 0.22, r * 1.1, r * 1.05), "rgba(40,34,24,.28)"); T.F(c, T.E(x + r * 0.05, y + r * 0.1, r * 1.03, r * 1.02), "rgba(40,34,24,.4)");
    T.F(c, T.C(x, y, r), T.lin(c, x - r, y - r, x + r, y + r, ["#54534f", "#1c1b1a", "#0c0c0c"]));
    for (i = 0; i < 40; i++) { g = (i / 40) * T.TAU + a; c.strokeStyle = "rgba(255,255,255," + (0.05 + 0.16 * Math.max(0, -Math.sin(g) * 0.7 - Math.cos(g) * 0.7)) + ")"; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(x + Math.cos(g) * r * 0.86, y + Math.sin(g) * r * 0.86); c.lineTo(x + Math.cos(g) * r * 0.98, y + Math.sin(g) * r * 0.98); c.stroke(); }
    T.F(c, T.C(x, y, r * 0.78), T.lin(c, x - r * 0.6, y - r * 0.7, x + r * 0.5, y + r * 0.7, ["#6a6863", "#2c2b29", "#1b1a19"])); T.F(c, T.C(x, y, r * 0.7), T.rad(c, x - r * 0.25, y - r * 0.3, 2, r, ["#4c4a46", "#242321"]));
    c.translate(x, y); c.rotate(a); T.F(c, T.R(r * 0.18, -r * 0.055, r * 0.76, r * 0.11, r * 0.05), "#f3eedd"); c.restore();
  }
  function tornillo(c, x, y, a) { T.F(c, T.C(x + 1, y + 3, 14), "rgba(40,34,24,.45)"); T.F(c, T.C(x, y, 13), T.lin(c, x - 9, y - 9, x + 9, y + 9, ["#f4f1ea", "#a9a498", "#77736a"])); c.save(); c.translate(x, y); c.rotate(a); T.F(c, T.R(-10, -2, 20, 4), "#4c4942"); T.F(c, T.R(-10, 2, 20, 1), "rgba(255,255,255,.6)"); c.restore(); }
  function ficha(c, x, y, r) { T.F(c, T.C(x + 2, y + 6, r * 1.1), "rgba(40,34,24,.4)"); T.F(c, T.C(x, y, r), T.lin(c, x - r, y - r, x + r, y + r, ["#fbfaf6", "#9d9a92", "#e2dfd8", "#6f6c65"])); T.F(c, T.C(x, y, r * 0.72), "#2a2926"); T.S(c, T.C(x, y, r * 0.56), "#b9b5aa", r * 0.14); T.F(c, T.C(x, y, r * 0.17), "#e9c56a"); [-1, 1].forEach(function (d) { T.F(c, T.R(x + d * r * 1.03 - 4, y - 5, 8, 10, 2), "#8d8a82"); }); }

  MybMotor.registrar("osciloscopio", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, verde = e.ac("#4dff6a"), t = e.t;
      var Q = v ? { x: 44, y: 124, w: 812, h: 1050 } : u ? { x: 40, y: 40, w: 820, h: 690 } : { x: 48, y: 44, w: 1090, h: 812 };
      var agudo = T.suave(e.kl(2, 2.6, 0.45)), K = v ? { x: 240, y: 1360, r: 88 } : u ? { x: 176, y: 812, r: 44 } : { x: 1375, y: 232, r: 92 };
      e.capa("panel", function (g) {
        g.fillStyle = T.lin(g, 0, 0, e.W * 0.4, e.H, ["#d3cdbd", "#bfb8a6", "#aaa391"]); g.fillRect(0, 0, e.W, e.H);
        for (var i = 0; i < 5200; i++) { var x = T.azar(i) * e.W, y = T.azar(i + 7777) * e.H; g.fillStyle = T.azar(i + 3) > 0.5 ? "rgba(255,255,250,.13)" : "rgba(60,50,30,.09)"; g.fillRect(x, y, 2 + T.azar(i + 1) * 3, 1.6); }
        [[0.93, 0.5, 90], [0.6, 0.98, 120]].forEach(function (m) { g.fillStyle = T.rad(g, e.W * m[0], e.H * m[1], 5, m[2] * 2.5, ["rgba(110,90,50,.16)", "rgba(110,90,50,0)"]); g.fillRect(0, 0, e.W, e.H); });
        /* marco de la pantalla */
        g.save(); g.shadowColor = "rgba(40,30,10,.55)"; g.shadowBlur = 16 * e.px; g.shadowOffsetY = 6 * e.px; T.F(g, T.R(Q.x - 26, Q.y - 26, Q.w + 52, Q.h + 52, 58), "#1a1b19"); g.restore();
        T.F(g, T.R(Q.x - 26, Q.y - 26, Q.w + 52, Q.h + 52, 58), T.lin(g, Q.x, Q.y - 26, Q.x + Q.w * 0.5, Q.y + Q.h, ["#4b4c48", "#232422", "#151614"])); T.S(g, T.R(Q.x - 23, Q.y - 23, Q.w + 46, Q.h + 46, 55), "rgba(255,255,255,.16)", 3); T.F(g, T.R(Q.x - 8, Q.y - 8, Q.w + 16, Q.h + 16, 48), "#050705");
        var rot = function (s, x, y, tam) { T.texto(g, s, x + 1, y + 2, tam || 28, FN, "rgba(255,255,255,.55)", 400); T.texto(g, s, x, y, tam || 28, FN, "#38352d", 400); }, caja = function (x, y, w, h) { T.S(g, T.R(x, y + 2, w, h, 10), "rgba(255,255,255,.6)", 3); T.S(g, T.R(x, y, w, h, 10), "#5b564a", 3); };
        if (v) { caja(56, 1236, 370, 300); rot("FRECUENCIA", 241, 1504, 30); caja(452, 1236, 392, 140); caja(452, 1396, 392, 140); rot("BRILLO", 720, 1306, 28); perilla(g, 545, 1304, 42, -2.2, 8); ficha(g, 535, 1466, 34); rot("ENTRADA", 680, 1466, 28); [[24, 1216], [876, 1216], [24, 1572], [876, 1572]].forEach(function (p, i) { tornillo(g, p[0], p[1], i * 1.1); }); }
        else if (u) { rot("FRECUENCIA", 330, 812, 28); perilla(g, 545, 812, 34, -2.2, 8); rot("BRILLO", 650, 812, 28); ficha(g, 790, 812, 30); [[20, 876], [880, 876]].forEach(function (p, i) { tornillo(g, p[0], p[1], i + 0.4); }); }
        else {
          caja(1190, 60, 370, 346); rot("FRECUENCIA", 1375, 378, 32); caja(1190, 430, 370, 206); perilla(g, 1282, 522, 48, -2.2, 8); perilla(g, 1468, 522, 48, -0.9, 8); rot("BRILLO", 1282, 612); rot("FOCO", 1468, 612); caja(1190, 660, 370, 182); ficha(g, 1262, 738, 38); rot("ENTRADA", 1262, 814);
          /* llave de encendido y rejilla */
          T.F(g, T.R(1374, 700, 46, 78, 8), "#3b3932"); T.F(g, T.R(1379, 705, 36, 34, 5), T.lin(g, 0, 705, 0, 739, ["#f3eee0", "#cfc8b6"])); T.F(g, T.R(1379, 741, 36, 32, 5), "#8b8474"); rot("MARCHA", 1398, 814); for (i = 0; i < 6; i++) { T.F(g, T.R(1460, 692 + i * 22, 78, 9, 4), "#35322b"); T.F(g, T.R(1460, 701 + i * 22, 78, 2, 1), "rgba(255,255,255,.6)"); }
          [[1168, 26], [1578, 26], [1168, 874], [1578, 874]].forEach(function (p, i) { tornillo(g, p[0], p[1], i * 1.1 + 0.3); });
        }
      });
      /* perilla viva */
      perilla(c, K.x, K.y, K.r, -Math.PI * 1.1 + agudo * Math.PI * 1.05 + (e.i === 3 ? -T.suave(e.kl(3, 0.8)) * 1.3 : 0), 10);

      /* ── lo que dibuja el haz ── */
      var k = Math.min(e.px, 1.05), n = T.tela("osci", Q.w * k, Q.h * k), g = n.getContext("2d"), W = Q.w, H = Q.h, bl = function (a) { return "rgba(255,255,255," + T.clamp(a) + ")"; };
      g.fillStyle = "#000"; g.fillRect(0, 0, n.width, n.height); g.setTransform(n.width / W, 0, 0, n.height / H, 0, 0); g.lineCap = "round"; g.lineJoin = "round"; g.globalCompositeOperation = "lighter";
      var m = 56, gr = 5.2, base = v ? H * 0.6 : u ? H * 0.555 : H * 0.6, capY = v ? H * 0.865 : u ? H * 0.868 : H * 0.88, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), i, j;
      if (e.i === 0) {
        var r0 = rotulo(e.titulo, { x: W / 2, y: H * (v ? 0.36 : 0.37), w: W - 130, h: H * 0.44, max: v ? 96 : 92 }, true), k0 = e.lt / 1.25; haz(g, r0, k0, 7, bl(0.92), "#fff");
        var on = []; for (i = 0; i <= 160; i++) { var x = m + (i / 160) * (W - 2 * m), env = Math.exp(-Math.pow((i / 160 - ((t * 0.55) % 1.4) + 0.2) * 4.2, 2)); on.push(x, H * (v ? 0.68 : 0.76) + Math.sin(i * 0.42 - t * 14) * env * 74); } haz(g, [on], T.clamp(e.lt / 0.5), gr, bl(0.75), "#fff");
      } else {
        haz(g, rotulo(e.titulo, { x: W / 2, y: v ? 92 : 54, w: W - 150, h: v ? 90 : 58, max: v ? 36 : u ? 30 : 34 }, true), 1, 3.6, bl(0.6));
        haz(g, rotulo(e.txt, { x: W / 2, y: capY, w: W - 120, h: v ? 230 : 134, max: v ? 54 : 50 }, true), (e.lt - 0.1) / (0.4 + e.txt.length * 0.028), 5.6, bl(0.95), "#fff");
        var s = v ? 316 : u ? 285 : 372, gx = (W - 2.32 * s) / 2, gy = v ? H * 0.32 : u ? H * 0.3 : H * 0.29 + (v ? 0 : 12), vive = d3 < 0 ? 1 : 1 - T.clamp(d3 / 0.7);
        if (vive > 0) {
          var kg = T.clamp(d1 / 1.15); haz(g, guitarra(gx, gy, s), kg, 4, bl(0.74 * vive), "#fff");
          /* cuerda: del puente al clavijero; el dedo la acorta */
          var x1 = gx + 0.27 * s, x2 = gx + 2.03 * s, dedo = T.lerp(x2, gx + 1.06 * s, agudo), vib = d1 > 1.2 ? 0.5 + 0.5 * Math.exp(-((d1 - 1.2) % 1.6) * 1.5) : 0;
          for (j = -2; j <= 2; j++) { var cu = []; for (i = 0; i <= 30; i++) { var q = i / 30; cu.push(x1 + (dedo - x1) * q, gy + j * 0.004 * s + Math.sin(q * Math.PI) * j * 0.5 * vib * 0.052 * s * (0.75 + 0.25 * Math.sin(t * 40 + j))); } if (kg > 0.95) haz(g, [cu], 1, 2.6, bl(0.55 * vive)); }
          if (kg > 0.95) { haz(g, [[dedo, gy, x2, gy]], 1, 2.4, bl(0.4 * vive)); }
          if (agudo > 0 && vive > 0) { g.fillStyle = bl(vive); g.beginPath(); g.arc(dedo, gy, 9, 0, T.TAU); g.fill(); haz(g, [T.pCirculo(dedo, gy, 21, 26, 24)], 1, 3.4, bl(0.8 * vive)); }
          /* el aire se mueve: aros que salen de la boca */
          if (d1 > 1.2) { var paso = T.lerp(74, 30, agudo), vel = 150, ox = gx + 0.68 * s; for (i = 0; i < 12; i++) { var rr = ((t * vel) % paso) + i * paso + 0.17 * s, al0 = vive * T.clamp((d1 - 1.2) * 2 - i * 0.2); [-1, 1].forEach(function (l) { var al = al0 * T.clamp(1.2 - rr / (l < 0 ? (v ? 175 : 150) : 260)); if (al <= 0) return; var ar = []; for (var a = -0.5; a <= 0.5; a += 0.1) ar.push(ox + Math.sin(a) * rr, gy + l * Math.cos(a) * rr); haz(g, [ar], 1, 3, bl(al * 0.75)); }); } }
        }
        /* la misma vibración en la pantalla, que al final se cierra en figura */
        if (d1 > 1.0) {
          var junta = T.suave(e.kl(3, 1.3, 0.3)), cic = T.lerp(3, 11, agudo), amp = (v ? 62 : u ? 44 : 60) * T.sal((d1 - 1.0) / 0.6), R2 = v ? 215 : u ? 150 : 205, lx = v || u ? W / 2 - (u ? 170 : 0) : W * 0.33, ly = v ? H * 0.36 : u ? H * 0.405 : H * 0.425, ent = T.sal((d1 - 1.0) / 0.8), N = 420, on2 = [];
          var barrido = (t * 0.9) % 1;
          for (i = 0; i <= N; i++) { q = i / N; if (q > ent) break; var ax = m + q * (W - 2 * m), ay = base - Math.sin(q * cic * T.TAU - t * 5) * amp, th = q * T.TAU, bx = lx + Math.sin(th * 2 + t * 0.7) * R2, by = ly + Math.sin(th * 3) * R2 * 0.92; on2.push(T.lerp(ax, bx, junta), T.lerp(ay, by, junta)); }
          haz(g, [on2], 1, gr, bl(0.62), ""); /* tramo recién pasado, más cargado, y el punto que corre */
          var ip = Math.floor(barrido * (on2.length / 2 - 1)), ini = Math.max(0, ip - 60), cola = on2.slice(ini * 2, ip * 2 + 2); for (i = 0; i < 3; i++) if (cola.length > 8 + i * 40) haz(g, [cola.slice(i * 40)], 1, gr + 1, bl(0.22)); g.fillStyle = "#fff"; g.beginPath(); g.arc(on2[ip * 2], on2[ip * 2 + 1], 10, 0, T.TAU); g.fill();
          if (d2 < 0 && ent > 0) { haz(g, [[gx + 0.27 * s, gy + 0.2 * s, gx + 0.27 * s, base - amp - 14].map(function (z) { return z; })], 0, 2, bl(0.3)); }
          if (d2 > 0 && d3 < 0.4) { var al2 = 1 - T.clamp(d3 / 0.4), hy = base + amp + (u ? 26 : 34), hh = u ? 24 : 28; haz(g, rotulo("GRAVE", { x: m + 90, y: hy + 6, w: 180, h: 50, max: hh, izq: true }, true), T.clamp(d2 / 0.4), 3.6, bl(0.85 * al2 * (1 - agudo * 0.55))); haz(g, rotulo("AGUDA", { x: W - m - (hh * 25 / 6) / 2, y: hy + 6, w: 180, h: 50, max: hh }, true), T.clamp(d2 / 0.4), 3.6, bl(al2 * (0.4 + agudo * 0.6))); var a1 = m + hh * 5.2, a2 = W - m - hh * 5.2, pt = T.lerp(a1, a2, agudo); haz(g, [[a1, hy + 6, a2, hy + 6]], T.clamp(d2 / 0.5), 2.6, bl(0.45 * al2)); g.fillStyle = bl(al2); g.beginPath(); g.arc(pt, hy + 6, 9, 0, T.TAU); g.fill(); }
          if (d3 > 0.9) { var nx = v ? W * 0.5 : u ? W * 0.74 : W * 0.735, ny = v ? H * 0.655 : ly, num = String(Math.round(440 * T.sal((d3 - 0.9) / 0.9))); if (v) { haz(g, rotulo("LA = " + num + " Hz", { x: nx, y: ny, w: 640, h: 120, max: 66 }, true), T.clamp((d3 - 0.9) / 0.6), 6, bl(0.95), "#fff"); } else { haz(g, rotulo(num, { x: nx, y: ny - (u ? 10 : 20), w: 400, h: 190, max: u ? 88 : 128 }, true), T.clamp((d3 - 0.9) / 0.6), 8, bl(0.95), "#fff"); haz(g, rotulo("LA", { x: nx, y: ny - (u ? 108 : 160), w: 200, h: 80, max: u ? 44 : 58 }, true), T.clamp((d3 - 1.1) / 0.4), 5, bl(0.85)); haz(g, rotulo("HZ", { x: nx, y: ny + (u ? 82 : 108), w: 200, h: 80, max: u ? 38 : 48 }, true), T.clamp((d3 - 1.2) / 0.4), 5, bl(0.85)); } }
        }
      }
      n.vivo = true; var rgb = T.rgb(verde).map(function (z) { return z / 255; });
      T.sombreador(c, "osci", VIDRIO, { tx: n, col: rgb, dv: [v ? 8 : 10, v ? 10 : 8], t: t }, Q.x, Q.y, Q.w, Q.h, 1500);
      /* luz piloto */
      var pl = v ? [800, 1306] : u ? [846, 762] : [1528, 90]; if (!v && !u) pl = [1530, 92]; T.F(c, T.C(pl[0], pl[1], 26), T.rad(c, pl[0], pl[1], 3, 26, [T.alfa(verde, 0.55), T.alfa(verde, 0)])); T.F(c, T.C(pl[0], pl[1], 10), "#2b2a26"); T.F(c, T.C(pl[0], pl[1], 7.5), T.rad(c, pl[0] - 2, pl[1] - 2, 0.5, 8, ["#ffffff", verde]));
    }
  });
})();
