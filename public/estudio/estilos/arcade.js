/* Arcade vectorial · ¿Cómo frena una nave sin aire? Líneas sobre negro; la nave se mueve con su velocidad de verdad. */
(function () {
  var T = MybMotor.T;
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

  /* módulo: y para abajo, tobera en +y */
  var espejo = function (p) { return p.map(function (v, i) { return i % 2 ? v : -v; }); };
  var NAVE = [[-22, -70, 22, -70, 40, -48, 40, -20, 24, -4, -24, -4, -40, -20, -40, -48, -22, -70], [-18, -56, -4, -56, -9, -36, -18, -36, -18, -56], [18, -56, 4, -56, 9, -36, 18, -36, 18, -56], [-10, -26, 10, -26, 10, -8, -10, -8, -10, -26], [-46, -4, 46, -4, 46, 26, -46, 26, -46, -4], [-46, -4, -22, 26, -2, -4, 22, 26, 46, -4], [-14, 26, 14, 26, 22, 46, -22, 46, -14, 26], [0, -70, 0, -84], [-12, -92, -6, -84, 6, -84, 12, -92]];
  [[46, 2, 74, 58], [46, 22, 74, 58], [62, 58, 88, 58], [40, -34, 52, -34, 52, -42, 52, -26]].forEach(function (p) { NAVE.push(p, espejo(p)); });
  function mover(tr, x, y, a, s) { var ca = Math.cos(a) * s, sa = Math.sin(a) * s; return tr.map(function (p) { var o = []; for (var i = 0; i < p.length; i += 2) o.push(x + p[i] * ca - p[i + 1] * sa, y + p[i] * sa + p[i + 1] * ca); return o; }); }

  var TUBO = "uniform sampler2D tx;vec3 g(vec2 u,float l){vec2 d=exp2(l)/vec2(textureSize(tx,0))*.5;return .25*(textureLod(tx,u+d,l).rgb+textureLod(tx,u-d,l).rgb+textureLod(tx,u+vec2(d.x,-d.y),l).rgb+textureLod(tx,u-vec2(d.x,-d.y),l).rgb);}\n" +
    "vec4 pinta(vec2 p){vec2 v=p/R,q=v*2.-1.;vec2 u=(q*(1.004+.018*q.yx*q.yx))*.5+.5;vec3 a=textureLod(tx,u,0.).rgb,b=g(u,1.4)*.5+g(u,2.8)*.6+g(u,4.2)*.55+g(u,5.8)*.6;vec3 c=vec3(.003,.006,.006)+b+a*1.05+pow(max(max(a.r,a.g),a.b),3.)*vec3(.32)*dot(a,vec3(.34));" +
    "vec2 r=vec2(1.-v.x,v.y)*vec2(1.,1.)+vec2(.004,.012);c+=g(r,4.).rgb*.035;c+=vec3(.02,.035,.04)*smoothstep(.55,0.,length((v-vec2(.12,1.02))*vec2(1.,2.2)));c*=1.-.4*pow(length(q)*.72,4.);vec2 e=abs(q);c*=smoothstep(1.006,.985,max(e.x*(1.+.012*q.y*q.y),e.y*(1.+.018*q.x*q.x)));return vec4(c,1.);}";

  MybMotor.registrar("arcade", {
    fuentes: ["Orbitron"],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, W = e.W, H = e.H, t = e.t, ver = e.ac("#52ff8f"), BL = "#e9fff0", RO = "#ff4b4b", i, j;
      var k = Math.min(e.px, 1.05), n = T.tela("arcade", W * k, H * k), g = n.getContext("2d");
      g.fillStyle = "#000"; g.fillRect(0, 0, n.width, n.height); g.setTransform(n.width / W, 0, 0, n.height / H, 0, 0); g.lineCap = "round"; g.lineJoin = "round"; g.globalCompositeOperation = "lighter";
      var col = function (h, a) { return T.alfa(h, T.clamp(a)); };
      /* física: crucero, frenada pareja, y resto que se apaga antes de bajar */
      var d2 = e.desde(2), d3 = e.desde(3), T2 = e.pasos[2] ? e.pasos[2].ini : 6, V0 = 330, dg = 1.15, df = Math.max(1, (e.pasos[2] ? e.pasos[2].dur : 3.8) - dg - 0.35), tf = T.clamp(d2 - dg, 0, df), vel = V0 * (1 - tf / df), rec = V0 * Math.min(t, T2 + dg) + V0 * (tf - tf * tf / (2 * df)), total = V0 * (T2 + dg) + V0 * df / 2;
      var ini0 = 1 - T.suave(e.desde(1) / 0.9), piso = (v ? H * 0.66 : u ? H * 0.69 : H * 0.7) + ini0 * H * 0.12, cx = W / 2, px = total, S = v ? 1.45 : u ? 1.15 : 1.35, cap = e.txt;
      /* estrellas, con paralaje */
      for (i = 0; i < 90; i++) { var x = ((T.azar(i) * (W + 60) - rec * (0.04 + 0.05 * T.azar(i + 9))) % (W + 60) + W + 60) % (W + 60) - 30, y = T.azar(i + 200) * piso * 0.95, br = 0.25 + 0.6 * T.azar(i + 50) * (0.8 + 0.2 * Math.sin(t * 5 + i)); g.fillStyle = col(BL, br); g.fillRect(x, y, 2.4 + 2 * T.azar(i + 3), 2.4 + 2 * T.azar(i + 3)); }
      /* planeta de alambre, lejos */
      var tx = W * (v ? 0.87 : 0.88) - rec * 0.022, ty = (v ? 500 : u ? 330 : 335) + ini0 * (v ? 440 : u ? 200 : 220), tr2 = v ? 78 : 88; if (e.i !== 3 || true) { var pl = [T.pCirculo(tx, ty, tr2, tr2, 40)]; for (i = 0; i < 4; i++) { var f = Math.sin(((i / 4 + t * 0.03) % 1 - 0.5) * Math.PI), ar = []; for (j = -10; j <= 10; j++) { var a = (j / 10) * Math.PI / 2; ar.push(tx + f * Math.cos(a) * tr2, ty + Math.sin(a) * tr2); } pl.push(ar); } [-0.5, 0, 0.5].forEach(function (h) { var w = Math.sqrt(1 - h * h) * tr2; pl.push([tx - w, ty + h * tr2, tx + w, ty + h * tr2]); }); haz(g, pl, 1, 2.2, col(ver, 0.3)); }
      /* cerros del fondo y suelo con picos; plataforma entre dos agujas */
      var suelo = function (nn, seed, amp, vv, a, gr, colr, base, plat) {
        var paso = 58, off = rec * vv, i0 = Math.floor(off / paso) - 1, p = [], pts = [];
        for (var i = i0; i < i0 + W / paso + 12; i++) { var wx = i * paso, y = base - amp * Math.pow(T.azar(i * 1.7 + seed), 1.8) - (i % 3 === 0 ? amp * 0.35 : 0); if (plat) { var dx = wx + W * 0 - (px + cx); if (Math.abs(dx) < 175) continue; if (Math.abs(dx) < 330) y = base - amp * (Math.abs(dx) < 262 ? 1.75 : 0.9); if (dx > 0 && pts.length && pts[pts.length - 1][2] < 0) { pts.push([px + cx - 118 - off, base, -1], [px + cx + 118 - off, base, 1]); } pts.push([wx - off, y, dx]); } else p.push(wx - off, y); }
        if (plat) pts.forEach(function (q) { p.push(q[0], q[1]); }); haz(g, [p], 1, gr, col(colr, a)); return p;
      };
      suelo(0, 40, 120, 0.25, 0.28, 2.2, ver, piso - 26); var sp = suelo(0, 7, 74, 1, 0.95, 4.4, ver, piso, true); vertices(g, [sp], 3.4, col(BL, 0.55));
      /* caída de líneas bajo el suelo: facetas */
      var fa = []; for (i = 0; i < sp.length - 2; i += 2) { var bx = sp[i] + (sp[i] - cx) * 0.1; fa.push([sp[i], sp[i + 1], bx, piso + 34]); } haz(g, fa, 1, 1.8, col(ver, 0.26)); haz(g, [[0, piso + 34, W, piso + 34]], 1, 1.8, col(ver, 0.26));
      var pxs = px + cx - rec; if (pxs > -200 && pxs < W + 200) { var pr = Math.floor(t * 4) % 2 ? 1 : 0.55; haz(g, [[pxs - 104, piso - 3, pxs + 104, piso - 3], [pxs - 104, piso - 3, pxs - 104, piso + 13, pxs + 104, piso + 13, pxs + 104, piso - 3]], 1, 6, col(RO, pr)); haz(g, [0, 1, 2, 3, 4, 5].map(function (q) { return [pxs - 88 + q * 34, piso + 11, pxs - 78 + q * 34, piso]; }), 1, 3, col(RO, 0.7)); }

      /* nave */
      var bajo = piso - 58 * S, alto = v ? piso - 390 : u ? piso - 300 : piso - 318, cae = T.clamp((d3 - 0.35) / 2.35), yb = d3 < 0 ? alto : T.lerp(alto, bajo, cae * (2 - cae) * 0.82 + cae * 0.18), toca = d3 > 2.7, ang = d2 < 0 ? Math.PI / 2 : d3 < 0 ? Math.PI / 2 - Math.PI * T.suave((d2 - 0.1) / 0.95) : -Math.PI / 2 * (1 - T.suave(d3 / 0.6));
      if (e.i === 0) ang = Math.PI / 2; var ny = yb + (d3 < 0 ? Math.sin(t * 1.7) * 5 : 0), nx = e.i === 0 ? cx : cx, ap = d2 > dg && d2 < dg + df ? 1 : d3 > 0.6 && !toca ? 0.62 + 0.2 * Math.sin(t * 9) : 0;
      if (e.i === 0) { ny = v ? piso - 230 : piso - 118; S *= 0.8; } else if (e.i === 1) { var su = T.suave(e.lt / 0.8); ny = T.lerp(v ? piso - 230 : piso - 118, ny, su); S *= T.lerp(0.8, 1, su); }
      if (toca) ny = bajo + Math.sin((d3 - 2.7) * 18) * 5 * Math.exp(-(d3 - 2.7) * 7);
      var na = mover(NAVE, nx, ny, ang, S); haz(g, na, 1, 3.6, col(BL, 0.92)); vertices(g, na, 2.6, col(BL, 0.5));
      if (ap > 0) { var fl = [], lar = (70 + 34 * Math.abs(Math.sin(t * 47)) + 16 * Math.sin(t * 83)) * ap; fl.push([-19, 48, -8, 48 + lar * 0.55, 0, 48 + lar * 1.5, 8, 48 + lar * 0.55, 19, 48], [-9, 48, 0, 48 + lar * 0.9, 9, 48]); for (i = 0; i < 6; i++) { var q = (t * 3 + i / 6) % 1; fl.push([(T.azar(i) - 0.5) * 40 * (0.6 + q), 60 + lar * 0.7 + q * 90, (T.azar(i) - 0.5) * 44 * (0.6 + q), 72 + lar * 0.7 + q * 96]); } fl = mover(fl, nx, ny, ang, S); if (d3 > 0) fl.forEach(function (p) { for (var i = 1; i < p.length; i += 2) if (p[i] > piso - 7) { p[i - 1] += (p[i - 1] - nx) * 0.6 + (T.azar(i + Math.floor(t * 20)) - 0.5) * 70; p[i] = piso - 7; } }); haz(g, fl, 1, 3.6, col("#ffb04a", 0.95)); }
      /* chorritos que la hacen girar */
      var gi = d2 > 0.08 && d2 < 1 ? (d2 < 0.55 ? 1 : -1) : 0; if (gi) haz(g, mover([-1, 1].map(function (l) { var s = Math.floor(t * 24) % 2 ? 26 : 38; return [l * 53, -34, l * 53 + 4, -34 + l * gi * s, l * 53 - 6, -34 + l * gi * s * 0.8]; }), nx, ny, ang, S), 1, 3, col(BL, 0.85));
      if (toca) { var pv = d3 - 2.7, dv = []; for (i = 0; i < 16; i++) { var di = i % 2 ? 1 : -1, r = T.sal(pv / 0.9) * (90 + 130 * T.azar(i)); dv.push([nx + di * (60 + r), piso - 6 - T.azar(i + 4) * 46 * Math.sin(T.clamp(pv) * Math.PI), nx + di * (80 + r), piso - 8 - T.azar(i + 4) * 60 * Math.sin(T.clamp(pv) * Math.PI)]); } if (pv < 1) haz(g, dv, 1, 3, col(ver, 1 - pv)); }
      if (d3 > 0.7 && !toca) haz(g, [0, 1, 2, 3, 4].map(function (q) { var l = q - 2, w = (t * 5 + q * 0.4) % 1, cer = T.clamp((ny - alto) / (bajo - alto)); return [nx + l * 26 + l * w * 50, piso - 6, nx + l * 34 + l * w * 74, piso - 10]; }), 1, 2.6, col(ver, 0.5));

      if (e.i === 0) {
        var r0 = rotulo(e.titulo, { x: W / 2, y: v ? H * 0.255 : u ? H * 0.27 : H * 0.27, w: W * (v || u ? 0.86 : 0.8), h: H * (v ? 0.3 : 0.36), max: v ? 88 : 94 }), k0 = e.lt / 1.15;
        g.save(); g.translate(0, 9); haz(g, r0, k0, 3, col(RO, 0.55)); g.restore(); haz(g, r0, k0, 6.4, col(BL, 0.95), BL); vertices(g, r0, 4, col(BL, 0.5), k0);
      } else {
        var m = v ? 66 : u ? 48 : 64, yt = v ? 158 : u ? 52 : 62; haz(g, rotulo(e.titulo, { x: W / 2, y: yt, w: W - m * 2 - (v || u ? 0 : 20), h: v ? 100 : 40, max: v ? 36 : u ? 29 : 34 }), 1, 3.2, col(RO, 0.95));
        /* leyenda, bajo el suelo */
        var ly = v ? 1255 : u ? 796 : 805; haz(g, rotulo(cap, { x: W / 2, y: ly, w: W * (v || u ? 0.88 : 0.86), h: v ? 270 : 150, max: v ? 58 : u ? 48 : 54 }), (e.lt - 0.1) / (0.35 + cap.length * 0.025), 5, col(BL, 0.95), BL);
        /* tablero */
        var hx = m, hy = v ? 262 : u ? 108 : 128, tam = v ? 32 : u ? 27 : 32, rot = function (s, x, y, h, colr, a, der) { var r = rotulo(s, { x: 0, y: y, w: 900, h: h * 1.1, max: h, izq: true }); g.save(); g.translate(der ? x - r.w + 450 : x + 450, 0); haz(g, r, 1, Math.max(3, h * 0.085), col(colr, a)); g.restore(); return r.w; };
        rot("VELOCIDAD", hx, hy + 14, tam, ver, 0.9); rot(("00" + Math.round(vel / V0 * 300 + (d3 > 0 && !toca ? 14 * T.clamp(d3 * 2) : 0))).slice(-3), hx, hy + 14 + tam * 2.05, tam * 2, BL, 1);
        var bw = v ? 250 : u ? 210 : 270, by = hy + 14 + tam * 3.75, fr = vel / V0; haz(g, [T.pRect(hx, by, bw, 20)], 1, 2.6, col(ver, 0.8)); for (i = 0; i < 18; i++) if (i < Math.round(fr * 18)) haz(g, [[hx + 9 + i * (bw - 16) / 18, by + 5, hx + 9 + i * (bw - 16) / 18, by + 15]], 1, 6, col(fr > 0.5 ? RO : ver, 0.8));
        var mot = ap > 0, mt = mot ? "ENCENDIDO" : "APAGADO"; rot("MOTOR", W - m, hy + 14, tam, ver, 0.9, true); rot(mt, W - m, hy + 14 + tam * 1.75, tam * 1.15, mot ? "#ffb04a" : BL, 0.95, true);
        /* flecha de velocidad pegada a la nave */
        if (vel > 8 && e.i < 3) { var x0 = nx + 130 * S, L = 34 + 150 * fr * (v || u ? 0.72 : 1); if (d2 > 0.9) x0 = nx + 210 * S; if (x0 + L > W - 30) L = W - 30 - x0; if (d2 > 0.9) { /* frenando: la flecha va por encima */ var yy = ny - 110 * S; haz(g, [[nx - L / 2, yy, nx + L / 2, yy], [nx + L / 2 - 20, yy - 14, nx + L / 2, yy, nx + L / 2 - 20, yy + 14]], 1, 5, col(RO, 0.95)); } else if (d2 < 0.05) haz(g, [[x0, ny, x0 + L, ny], [x0 + L - 22, ny - 16, x0 + L, ny, x0 + L - 22, ny + 16]], T.clamp(e.lt / 0.5), 5, col(RO, 0.95)); else { yy = ny - 110 * S; haz(g, [[nx - L / 2, yy, nx + L / 2, yy], [nx + L / 2 - 20, yy - 14, nx + L / 2, yy, nx + L / 2 - 20, yy + 14]], 1, 5, col(RO, 0.95)); } }
        /* rastro parejo: marcas a la misma distancia mientras nada la frena */
        if (e.i < 3) for (i = 1; i < 7; i++) { var tk = Math.floor(t / 0.28) * 0.28 - (i - 1) * 0.28, vt = tk < T2 + dg ? V0 * tk : V0 * (T2 + dg) + V0 * (Math.min(tk - T2 - dg, df) - Math.pow(Math.min(tk - T2 - dg, df), 2) / (2 * df)), xx = nx - (rec - vt); if (tk > 0.3 && xx > 20 && xx < nx - 95 * S) haz(g, [[xx - 9, ny - 9, xx + 9, ny + 9], [xx - 9, ny + 9, xx + 9, ny - 9]], 1, 2.8, col(BL, 0.65 - i * 0.08)); }
        if (toca) { var pu = Math.round(1000 * T.sal((d3 - 2.8) / 0.8)); if (d3 > 2.8) { var yp = v ? piso - 420 : u ? piso - 250 : piso - 270; var r1 = rotulo("PUNTAJE " + pu, { x: W / 2, y: yp, w: W * 0.8, h: 100, max: v ? 62 : u ? 46 : 60 }); haz(g, r1, T.clamp((d3 - 2.8) / 0.4), 6, col(Math.floor(t * 6) % 2 ? ver : BL, 1)); } }
      }
      n.vivo = true; T.sombreador(c, "arcade", TUBO, { tx: n, t: t }, 0, 0, W, H, 1700);
    }
  });
})();
