/* Fondo del mar · ¿Quién vive donde no hay luz?
   El agua es un campo de luz; los animales se dibujan sumando luz y después esa luz se derrama en el agua. */
(function () {
  var T = MybMotor.T, FN = "Fraunces", TAU = Math.PI * 2;
  var AGUA = [
    "uniform vec2 Z;uniform float pro,baja;uniform vec4 foco;uniform vec3 cFoco;",
    "float nieve(vec2 q,float esc,float vel,float s){vec2 g=q/esc;g.y+=baja*vel+t*.06*vel;g.x+=sin(t*.25+s+g.y*.6)*.16;vec2 c=floor(g),f=fract(g)-.5;float h=hash(c+s*7.1);vec2 o=(vec2(hash(c+s),hash(c+s+3.7))-.5)*.7;float d=length(f-o)*esc;float r=.9+2.2*h*h;return smoothstep(r+1.4,r*.2,d)*step(.45,h)*(.45+.55*sin(t*1.3+h*40.));}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;float luz=1.-pro;float y=q.y/Z.y;",
    " vec3 sup=mix(vec3(.10,.55,.66),vec3(.012,.13,.24),smoothstep(-.1,1.,y));vec3 hon=mix(vec3(.010,.050,.095),vec3(.004,.016,.036),y);",
    " vec3 o=mix(hon,sup,luz*luz);",
    " vec2 s=q-vec2(Z.x*.56,-420.);float a=atan(s.x,s.y);float ra=noise(vec2(a*13.+t*.10,t*.12))*.6+noise(vec2(a*31.-t*.14,3.+t*.1))*.4;ra=smoothstep(.42,.95,ra);float cae=exp(-length(s)/mix(260.,1150.,luz));o+=vec3(.42,.86,.86)*ra*cae*luz*1.7;",
    " float ca=pow(1.-abs(sin(fbm(vec2(q.x*.006+t*.06,q.y*.016-t*.05))*9.)),9.);o+=vec3(.5,.95,.95)*ca*luz*luz*smoothstep(.34,0.,y)*.55;",
    " float tu=fbm(q*.0022+vec2(t*.02,baja*.5));o*=.72+.56*tu;",
    " vec2 df=q-foco.xy;float lf=exp(-dot(df,df)/(foco.z*foco.z))*foco.w;o+=cFoco*lf*(.55+.6*fbm(q*.006+t*.05));",
    " float n=nieve(q,150.,1.,1.)*.8+nieve(q,92.,.62,2.)*.55+nieve(q,60.,.4,3.)*.34+nieve(q,240.,1.7,4.)*.9;o+=n*(vec3(.18,.42,.48)*(.16+luz*.8)+cFoco*lf*2.2);",
    " vec2 v=uv-.5;o*=1.-dot(v,v)*.95;o+=(hash(p+t)-.5)*.012;return vec4(o,1.);}"
  ].join("\n");

  /* derrame de luz por achiques sucesivos (sirve en todos los navegadores) */
  function derrame(c, n, W, H, fuerza, niveles) {
    var ms = [], p = n, j; for (j = 0; j < niveles; j++) { var m = T.tela("ab-r" + j, Math.max(2, n.width >> (j + 1)), Math.max(2, n.height >> (j + 1))); m.getContext("2d").drawImage(p, 0, 0, m.width, m.height); ms.push(m); p = m; }
    for (j = niveles - 1; j > 0; j--) { var k = ms[j - 1].getContext("2d"); k.globalCompositeOperation = "lighter"; k.drawImage(ms[j], 0, 0, ms[j - 1].width, ms[j - 1].height); }
    var kn = n.getContext("2d"); kn.setTransform(1, 0, 0, 1, 0, 0); kn.globalCompositeOperation = "lighter"; kn.globalAlpha = fuerza; kn.drawImage(ms[0], 0, 0, n.width, n.height); c.save(); c.globalCompositeOperation = "lighter"; c.drawImage(n, 0, 0, W, H); c.restore();
  }

  /* medusa: campana con costillas, borde festoneado, brazos y tentáculos por donde corre la luz */
  function medusa(c, x, y, s, en, t, col, col2, fino) {
    var lat = Math.sin(t * 2.1), w = 165 * (1 + 0.07 * lat), h = 150 * (1 - 0.07 * lat), A = T.alfa, nr = fino ? 9 : 17, i, j;
    var P = function (th, a) { return [Math.sin(a) * Math.sin(th) * w, -Math.cos(th) * h]; }, FI = 1.72, onda = (t * 0.55) % 1;
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 0.7) * 0.07); c.scale(s, s); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
    /* tentáculos */
    var nt = fino ? 8 : 20;
    for (i = 0; i < nt; i++) {
      var f = (i / (nt - 1)) * 2 - 1, x0 = f * w * 0.93, l = 270 + T.azar(i + 3) * 230, pts = [], sg = fino ? 7 : 14;
      for (j = 0; j <= sg; j++) { var g = j / sg; pts.push([x0 * (1 - g * 0.22) + Math.sin(t * 1.5 - g * 5 + i * 0.7) * (8 + 34 * g) + Math.sin(t * 0.6 + i) * 24 * g, 18 + g * l * (1 - 0.06 * lat)]); }
      for (j = 0; j < sg; j++) { var br = Math.max(0, 1 - Math.abs(((j / sg - onda * 1.6 + 1.6) % 1.6) - 0.1) * 6); c.strokeStyle = A(i % 3 ? col : col2, (0.10 + 0.42 * en + br * en * 0.6) * (1 - j / (sg + 1))); c.lineWidth = (i % 3 ? 1.5 : 2.4) + br * en * 1.6; c.beginPath(); c.moveTo(pts[j][0], pts[j][1]); c.lineTo(pts[j + 1][0], pts[j + 1][1]); c.stroke(); }
    }
    /* brazos con volados */
    for (i = 0; i < 4; i++) {
      var bx = (i - 1.5) * 30; for (var q = 0; q < (fino ? 2 : 6); q++) { c.beginPath(); for (j = 0; j <= 26; j++) { g = j / 26; var vx = bx * (1 + g * 0.7) + Math.sin(t * 1.2 - g * 4 + i) * 26 * g + Math.sin(g * 34 + i * 2 + t * 2) * (q - 2.5) * 4.4 * (1 - g * 0.5) + (q - 2.5) * 2.4 * (1 - g), vy = -46 + g * 290; j ? c.lineTo(vx, vy) : c.moveTo(vx, vy); } c.strokeStyle = A(col2, 0.06 + 0.24 * en); c.lineWidth = 3; c.stroke(); }
    }
    /* cuerpo de la campana */
    var camp = function (k) { for (j = 0; j <= 40; j++) { var a = -FI + (j / 40) * 2 * FI, q = [Math.sin(a) * w, -Math.cos(a) * h]; j ? k.lineTo(q[0], q[1]) : k.moveTo(q[0], q[1]); } for (j = 1; j <= 32; j++) { a = 1 - (j / 32) * 2; k.lineTo(a * w * Math.sin(FI), -Math.cos(FI) * h + Math.abs(Math.sin(j * Math.PI / 4)) * 13 - (1 - a * a) * 10); } k.closePath(); };
    T.F(c, camp, T.rad(c, 0, -30, 8, w * 1.12, [A(col, 0.05 + 0.5 * en), A(col, 0.03 + 0.17 * en), A(col, 0.05 + 0.13 * en), A(col, 0.12 + 0.3 * en)]));
    T.F(c, camp, T.lin(c, -w, -h, w * 0.6, 0, [A("#ffffff", 0.03 + 0.17 * en), A(col, 0), A(col, 0)]));
    for (i = 0; i < nr; i++) {
      var a = ((i / (nr - 1)) * 2 - 1) * 1.45; c.beginPath(); for (j = 0; j <= 14; j++) { var pp = P(0.12 + (j / 14) * (FI - 0.16), a); j ? c.lineTo(pp[0], pp[1]) : c.moveTo(pp[0], pp[1]); }
      c.strokeStyle = A(col, 0.1 + 0.34 * en); c.lineWidth = 1.6; c.stroke();
      if (fino) continue;
      for (j = 1; j < 7; j++) { var th = 0.15 + j * 0.245, dd = Math.max(0, 1 - Math.abs(th / FI - onda) * 5), pq = P(th, a); T.F(c, T.C(pq[0], pq[1], 1.7 + dd * 3.2 * en), A(j % 2 ? "#ffffff" : col2, (0.05 + 0.4 * en + 0.55 * dd * en))); }
    }
    for (i = 0; i < 4; i++) { T.S(c, T.E((i - 1.5) * 44, -62 - (i % 3 ? 14 : 0), 21, 30, (i - 1.5) * 0.35), A(col2, 0.09 + 0.75 * en), 5); T.F(c, T.E((i - 1.5) * 44, -62 - (i % 3 ? 14 : 0), 21, 30, (i - 1.5) * 0.35), A(col2, 0.16 * en)); }
    T.S(c, camp, A(col, 0.18 + 0.6 * en), 2.6); T.S(c, camp, A("#ffffff", 0.03 + 0.42 * en), 1);
    for (i = 0; i < 17; i++) { f = (i / 16) * 2 - 1; T.F(c, T.C(f * w * 0.985, 20 - (1 - f * f) * 6, 2.6 + 2.6 * en), A("#ffffff", 0.05 + 0.8 * en)); }
    c.restore();
  }

  /* pez chico: silueta con lomo, aleta y puntitos de luz propios */
  function pez(c, x, y, s, ang, col, luz, t, i) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); var m = Math.sin(t * 13 + i * 2) * 5;
    c.beginPath(); c.moveTo(-32, 0); c.quadraticCurveTo(-12, -16, 14, -7); c.lineTo(32, -13 + m); c.lineTo(26, m * 0.5); c.lineTo(32, 12 + m); c.lineTo(14, 6); c.quadraticCurveTo(-12, 15, -32, 0); c.fillStyle = col; c.fill();
    c.beginPath(); c.moveTo(-10, -11); c.lineTo(4, -19); c.lineTo(8, -8); c.fill();
    if (luz > 0) { c.globalCompositeOperation = "lighter"; for (var j = 0; j < 6; j++) T.F(c, T.C(-20 + j * 7, 5 - Math.abs(j - 2) * 0.7, 1.9), "rgba(130,245,255," + luz + ")"); T.F(c, T.C(-22, -3, 2.6), "rgba(255,255,255," + luz + ")"); T.S(c, function (k) { k.moveTo(-31, 0); k.quadraticCurveTo(-12, -15, 14, -7); }, "rgba(120,220,240," + luz * 0.6 + ")", 1.4); }
    c.restore();
  }

  /* pez linterna mirando a la izquierda; la luz viene del señuelo. o = boca abierta 0..1 */
  function linterna(c, g, x, y, s, o, t, lx, ly, luz, col) {
    c.save(); c.translate(x, y); c.scale(s, s); lx = (lx - x) / s; ly = (ly - y) / s;
    var piel = function (a, b) { return T.rad(c, lx, ly, 20, 640, [T.mezcla("#07202a", "#5aa9a6", luz * a), T.mezcla("#051119", "#1f5a63", luz * b), T.mezcla("#030a12", "#0b2833", luz * 0.7), "#071c27"]); };
    /* aleta con base ancha que nace del cuerpo: membrana rasgada entre espinas */
    var i, j, aleta = function (px, py, ang, l, n, ab, base) { base = base || 34; c.save(); c.translate(px, py); c.rotate(ang + Math.sin(t * 3 + px) * 0.07); var P = []; for (i = 0; i < n; i++) { var u = i / (n - 1) - 0.5, a = u * ab, le = l * (0.84 + 0.3 * T.azar(i + px)); P.push([-26, u * base * 1.1, Math.cos(a) * le, u * base + Math.sin(a) * le + 6]); }
      T.F(c, function (k) { k.moveTo(P[0][0], P[0][1]); k.lineTo(P[0][2], P[0][3]); for (i = 1; i < n; i++) k.quadraticCurveTo((P[i - 1][2] + P[i][2]) / 2 * 0.76, (P[i - 1][3] + P[i][3]) / 2 * 0.82, P[i][2], P[i][3]); k.lineTo(P[n - 1][0], P[n - 1][1]); k.closePath(); }, T.lin(c, 0, 0, l, 0, ["#071e29", "rgba(20,74,84,.85)", "rgba(40,120,126,.35)"]));
      P.forEach(function (p) { T.L(c, [p[0], p[1], (p[0] + p[2]) / 2, (p[1] + p[3]) / 2 - 3, p[2], p[3]], "rgba(96,190,188," + (0.18 + 0.3 * luz) + ")", 2.4); }); c.restore(); };
    aleta(306, 8, 0.05, 165, 10, 1.05, 74); aleta(170, -160, -0.55, 118, 8, 0.7, 120); aleta(170, 168, 0.6, 104, 7, 0.7, 90);
    /* interior de la boca */
    T.F(c, function (k) { k.moveTo(-215, -20); k.quadraticCurveTo(-80, 20, 40, 40); k.lineTo(-30, 150); k.quadraticCurveTo(-180, 130, -225, 60 + o * 60); k.closePath(); }, "#12060f");
    /* mandíbula de abajo */
    c.save(); c.translate(50, 70); c.rotate(-o * 0.34); c.translate(-50, -70);
    var mand = function (k) { k.moveTo(-262, 44); k.bezierCurveTo(-240, 62, -120, 92, 30, 62); k.bezierCurveTo(130, 60, 180, 110, 160, 176); k.bezierCurveTo(60, 232, -90, 212, -180, 150); k.bezierCurveTo(-240, 112, -276, 74, -262, 44); };
    for (i = 0; i < 9; i++) { var dx = -246 + i * 28, dl = 74 - Math.abs(i - 2.5) * 7 + T.azar(i) * 16; T.F(c, T.P([dx, 60 + i * 1.5, dx + 5, 58 + i * 1.5 - dl, dx + 15, 64 + i * 1.5]), "rgba(200,245,240," + (0.2 + 0.75 * luz) + ")"); }
    T.F(c, mand, piel(0.95, 0.9)); T.S(c, function (k) { k.moveTo(-262, 44); k.bezierCurveTo(-240, 62, -120, 92, 30, 62); }, "rgba(150,235,225," + 0.75 * luz + ")", 4); c.restore();
    /* cabeza y cuerpo */
    var cuerpo = function (k) { k.moveTo(-232, -6); k.bezierCurveTo(-236, -52, -190, -76, -172, -112); k.bezierCurveTo(-120, -190, 10, -214, 120, -178); k.bezierCurveTo(230, -140, 290, -60, 316, -22); k.quadraticCurveTo(330, 10, 316, 40); k.bezierCurveTo(270, 110, 220, 160, 150, 178); k.bezierCurveTo(90, 176, 70, 120, 40, 62); k.bezierCurveTo(-40, 26, -150, 26, -232, -6); };
    T.F(c, cuerpo, piel(1, 1)); c.save(); c.beginPath(); cuerpo(c); c.clip();
    c.globalCompositeOperation = "overlay"; c.globalAlpha = 0.85; c.drawImage(T.hacer("ab-piel", 300, 210, function (k, w, h) { var d = k.createImageData(w, h); for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var b = T.fbm(xx * 0.05, yy * 0.05, 5), r = 1 - Math.abs(2 * T.fbm(xx * 0.035 + 9, yy * 0.05, 4) - 1), g0 = (b * 0.9 + Math.pow(r, 6) * 0.2 - 0.12) * 255, o = (yy * w + xx) * 4; d.data[o] = d.data[o + 1] = d.data[o + 2] = g0; d.data[o + 3] = 255; } k.putImageData(d, 0, 0); }), -240, -215, 570, 400); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    for (i = 0; i < 230; i++) { var bx = -230 + T.azar(i * 2.3) * 540, by = -200 + T.azar(i * 5.1) * 380, di = Math.hypot(bx - lx, by - ly), lu = luz * Math.max(0, 1 - di / 520), br = 1.2 + Math.pow(T.azar(i), 3) * 8; T.F(c, T.C(bx, by, br), "rgba(2,10,16,.42)"); T.F(c, T.C(bx - br * 0.45, by - br * 0.3, br * 0.6), "rgba(130,225,215," + lu * 0.5 + ")"); }
    for (i = 0; i < 5; i++) T.L(c, [70 + i * 17, -40 + i * 6, 100 + i * 18, 20, 74 + i * 17, 84], "rgba(1,6,12,.55)", 5);
    c.restore();
    T.S(c, function (k) { k.moveTo(-232, -6); k.bezierCurveTo(-236, -52, -190, -76, -172, -112); k.bezierCurveTo(-120, -190, 10, -214, 120, -178); }, "rgba(150,240,230," + 0.8 * luz + ")", 4);
    T.S(c, function (k) { k.moveTo(120, -178); k.bezierCurveTo(230, -140, 290, -60, 316, -22); }, "rgba(80,170,175," + 0.4 * luz + ")", 3);
    /* espinas del lomo y barbillas */
    for (i = 0; i < 6; i++) { var ex = -40 + i * 36, ey = -196 + Math.pow(i - 1.6, 2) * 3; T.L(c, [ex, ey, ex + 14, ey - 26, ex + 26, ey - 40 - 10 * T.azar(i)], "rgba(90,180,180," + (0.2 + 0.4 * luz) + ")", 3); }
    for (i = 0; i < 5; i++) { ex = -160 + i * 42; T.L(c, [ex, 158 + i * 9, ex - 8 + Math.sin(t * 2 + i) * 8, 190 + i * 8, ex + Math.sin(t * 1.6 + i) * 14, 214 + i * 9], "rgba(80,170,172," + (0.15 + 0.35 * luz) + ")", 2.4); }
    T.S(c, function (k) { k.moveTo(-232, -6); k.bezierCurveTo(-150, 26, -40, 26, 40, 62); }, "rgba(120,215,210," + 0.55 * luz + ")", 4);
    for (i = 0; i < 9; i++) { dx = -218 + i * 25; dl = 66 - Math.abs(i - 2) * 6 + T.azar(i + 9) * 18; T.F(c, T.P([dx, 2 + i * 3, dx + 8, 4 + i * 3 + dl, dx + 15, 4 + i * 3]), "rgba(215,250,245," + (0.22 + 0.76 * luz) + ")"); }
    /* ojo chiquito */
    T.F(c, T.C(-108, -88, 25), "#02070c"); T.F(c, T.C(-108, -88, 18), T.rad(c, -118, -92, 1, 20, ["rgba(210,250,240," + (0.3 + 0.7 * luz) + ")", "rgba(70,140,140," + (0.3 + 0.5 * luz) + ")", "#0a2a30"])); T.F(c, T.C(-111, -88, 7), "#010508"); T.F(c, T.C(-115, -94, 4), "rgba(255,255,255," + luz + ")");
    aleta(140, 64, 0.35, 96, 7, 0.7, 54);
    c.restore();
    /* caña y señuelo, en la tela de luz */
    var ox = x + -120 * s, oy = y - 168 * s, X = x + lx * s, Y = y + ly * s;
    T.L(c, [ox, oy, ox - 30 * s, oy - 200 * s, X + 60 * s, Y - 150 * s, X, Y], "#27656c", 7 * s); T.L(g, [ox, oy, ox - 30 * s, oy - 200 * s, X + 60 * s, Y - 150 * s, X, Y], "rgba(110,230,230," + 0.4 * luz + ")", 2.5 * s);
    g.save(); g.globalCompositeOperation = "lighter"; for (i = 0; i < 7; i++) { var af = i / 7 * TAU + t * 0.4, lf = (34 + 14 * Math.sin(t * 2 + i)) * s; T.L(g, [X, Y, X + Math.cos(af) * lf * 0.7, Y + Math.sin(af) * lf * 0.7 + 8, X + Math.cos(af + 0.4) * lf, Y + Math.sin(af + 0.4) * lf + 14 * s], T.alfa(col, 0.75), 2.4); }
    T.F(g, T.C(X, Y, 52 * s), T.rad(g, X, Y, 0, 52 * s, ["rgba(255,255,255,1)", T.alfa(col, 0.9), T.alfa(col, 0.25), T.alfa(col, 0)])); T.F(g, T.C(X, Y, 17 * s), "#fff"); g.restore();
  }

  function luminoso(c, g, txt, o, k, azul) {
    var B = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), tot = txt.length;
    var pinta = function (q, base) { T.frase(q, txt, Object.assign({}, o, { letra: function (q, l, x, y, i) { var a = T.clamp(k * (tot + 8) - i, 0, 8) / 8; if (a <= 0) return; q.globalAlpha = a; q.fillStyle = base; q.fillText(l, x, y); } })); };
    pinta(c, "#dcfdff"); g.save(); g.globalCompositeOperation = "lighter"; pinta(g, azul); g.restore(); return B;
  }

  MybMotor.registrar("abismo", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, cian = e.ac("#28e0e6"), rosa = "#ff5ad0", z = e.zDibujo, cx = z.x + z.w / 2, cy = z.y + z.h / 2, i;
      var baj = T.suave(e.kl(1, 3.1, 0.15)), metros = baj * 1000, pro = T.clamp(0.06 * T.clamp(t / 2.4) + baj * 1.05), viaje = baj * 9 + t * 0.05;
      var k2 = T.suave(e.kl(2, 1.0, 0.45)), sale2 = T.suave(e.kl(3, 1.1)), en = k2 * (1 - sale2 * 0.6), k3 = T.suave(e.kl(3, 1.3, 0.25)), ataque = e.desde(3) - 2.35;
      var esL = v ? 1.02 : q ? 0.86 : 1.06, Ax = T.lerp(W + 520, v ? W * 0.7 : q ? W * 0.72 : W * 0.7, k3), Ay = (v ? cy + 110 : cy + 40) + Math.sin(t * 1.1) * 9; if (ataque > 0) Ax -= Math.sin(T.clamp(ataque / 0.5) * Math.PI * 0.5) * 70;
      var Sx = Ax - (v ? 330 : 350) * esL + Math.sin(t * 1.4) * 10, Sy = Ay - 175 * esL + Math.cos(t * 1.7) * 8;
      var mx = v ? cx : q ? cx - 30 : cx - 40, my = T.lerp(H + 260, v ? cy - 130 : q ? cy - 90 : cy - 92, T.suave(e.kl(1, 1.5, 3.1))) + Math.sin(t * 2.1) * 10 - sale2 * (H * 0.9);
      var foco = e.i === 3 ? [Sx, Sy, 420, 0.42 * k3] : [mx, my, 480, 0.36 * en], cf = T.rgb(e.i === 3 ? "#7dffe0" : cian).map(function (x) { return Math.pow(x / 255, 2) * 0.8; });
      if (!T.sombreador(c, "abismo", AGUA, { t: t, Z: [W, H], pro: pro, baja: viaje, foco: foco, cFoco: cf }, 0, 0, W, H, 960)) { c.fillStyle = "#020914"; c.fillRect(0, 0, W, H); }
      var g = T.tela("ab-luz", W * e.px * 0.64, H * e.px * 0.64), k = g.getContext("2d"); k.scale(g.width / W, g.height / H); k.lineCap = k.lineJoin = "round";

      /* de arriba hacia abajo: cada animal queda a su profundidad y la cámara baja */
      if (e.i < 2) {
        var Y = function (m) { return H * 0.52 + (m - metros) * (v ? 7.2 : 5.4); };
        for (i = 0; i < 38; i++) { var fx = ((T.azar(i) * W * 1.3 + W * 1.3 - t * 60) % (W * 1.3)) - W * 0.12, fy = Y(30 + T.azar(i + 40) * 100) + Math.sin(t * 2 + i) * 6; if (fy > -60 && fy < H + 60) pez(c, fx, fy, 0.75 + T.azar(i + 9) * 0.65, 0.04 * Math.sin(t * 2 + i), T.mezcla("#0d5069", "#04202e", T.azar(i + 4)), 0.0, t, i); }
        /* peces grandes y calamares, cada vez más oscuros */
        for (i = 0; i < 13; i++) { var gm = 150 + i * 44, gy = Y(gm) + Math.sin(t + i) * 10, gx0 = W * (0.3 + 0.68 * T.azar(i * 4 + 2)) - (t - 2) * (26 + 20 * T.azar(i)); if (gy > -90 && gy < H + 90) pez(c, gx0, gy, 2.1 + T.azar(i + 3) * 1.5, 0.05 * Math.sin(t + i), T.mezcla("#0a4258", "#02101c", gm / 760), 0, t * 0.55, i); }
        /* mantarraya */
        var ry = Y(395), rx = W * (v ? 0.62 : 0.74) - t * 30, al = Math.sin(t * 2.4) * 46; c.save(); c.translate(rx, ry); c.rotate(0.2); c.scale(1.25, 1.25); T.F(c, function (p) { p.moveTo(-104, -20); p.quadraticCurveTo(-84, -26, -72, -34); p.bezierCurveTo(-30, -60, 0, -120, 88, -176 - al); p.bezierCurveTo(60, -90, 78, -40, 118, 0); p.bezierCurveTo(78, 40, 60, 90, 88, 170 + al * 0.6); p.bezierCurveTo(0, 120, -30, 60, -72, 34); p.quadraticCurveTo(-84, 26, -104, 20); p.quadraticCurveTo(-88, 12, -84, 0); p.quadraticCurveTo(-88, -12, -104, -20); }, T.lin(c, -80, -150, 60, 120, ["#0b4356", "#04202e", "#031722"])); T.L(c, [112, 0, 190, 12, 300, -14 + al * 0.2], "#04202e", 5); for (i = 0; i < 4; i++) [-1, 1].forEach(function (l) { T.L(c, [-28 + i * 13, l * 20, -22 + i * 13, l * 30, -26 + i * 13, l * 40], "rgba(1,10,18,.6)", 3); }); c.restore();
        for (i = 0; i < 16; i++) { fx = W * 0.2 + T.azar(i + 70) * W * 0.62 + t * 20; fy = Y(620 + T.azar(i + 90) * 150); pez(c, fx, fy, 1.05, Math.PI + 0.1, "#02131f", 0.75 * T.clamp(baj * 3 - 1.2), t, i); }
        /* medidor: cinta con marcas que sube mientras bajamos */
        if (e.i === 1) {
          var a = e.k(1, 0.6), gx = v ? 118 : q ? 96 : 170, g0 = v ? 330 : 140, g1 = v ? 1110 : q ? 690 : 700, gm = (g0 + g1) / 2; c.save(); c.globalAlpha = a; c.beginPath(); c.rect(0, g0, W, g1 - g0); c.clip();
          c.fillStyle = "rgba(201,251,255,.55)"; c.fillRect(gx, g0, 2.5, g1 - g0);
          for (var m = 0; m <= 1100; m += 20) { var yy = gm + (m - metros) * 2.6, fu = 1 - Math.pow(Math.abs(yy - gm) / ((g1 - g0) / 2), 2); if (fu <= 0) continue; c.globalAlpha = a * fu; var gr = m % 100 === 0; c.fillStyle = "#c9fbff"; c.fillRect(gx, yy - (gr ? 1.8 : 1), gr ? 34 : 16, gr ? 3.6 : 2); if (gr && Math.abs(yy - gm) > 46) T.texto(c, String(m), gx + 48, yy, 30, FN, "#a9dbe4", 600, "left"); }
          c.globalAlpha = a; T.F(c, T.P([gx - 26, gm - 16, gx - 4, gm, gx - 26, gm + 16]), cian); T.tipo(c, 66, FN, 600); c.textAlign = "left"; c.textBaseline = "middle"; var ms = String(Math.round(metros / 5) * 5).replace(/^1(\d\d\d)$/, "1.$1") + " m"; c.fillStyle = "#eaffff"; c.fillText(ms, gx + 48, gm); c.restore();
        }
      }
      /* medusas */
      if (e.desde(1) > 3 && e.desde(3) < 1.2) {
        var otras = v ? [[0.16, 0.30, 0.34], [0.86, 0.33, 0.42], [0.14, 0.62, 0.44], [0.88, 0.62, 0.36], [0.72, 0.235, 0.24]] : [[0.15, 0.32, 0.46], [0.83, 0.28, 0.54], [0.29, 0.62, 0.34], [0.72, 0.6, 0.38], [0.93, 0.58, 0.28], [0.06, 0.62, 0.27]];
        otras.forEach(function (o, j) { var r = T.suave(e.kl(2, 0.5, 1.3 + j * 0.27)), pul = 0.55 + 0.45 * Math.cos((e.desde(2) - 1.6 - j * 0.27) * 2.6); medusa(k, o[0] * W + Math.sin(t * 0.5 + j) * 10, o[1] * H + (my - (v ? cy - 130 : q ? cy - 90 : cy - 92)) * 0.55, o[2], r * pul * (1 - sale2), t + j * 1.3, j % 2 ? rosa : cian, j % 2 ? "#ffd0f2" : "#d7feff", true); });
        medusa(k, mx, my, v ? 1.35 : q ? 1.0 : 1.08, en * (0.78 + 0.22 * Math.cos(e.desde(2) * 2.6)), t, cian, rosa);
      }
      /* pez linterna y cardumen */
      if (e.i === 3) {
        var boca = ataque < 0 ? 0.35 + 0.08 * Math.sin(t * 2) + T.suave(ataque / 0.5 + 1) * 0.65 : T.lerp(1, 0.04, T.suave((ataque - 0.05) / 0.16)); linterna(c, k, Ax, Ay, esL, boca, t, Sx, Sy, T.clamp(k3 * 1.2) * (0.9 + 0.1 * Math.sin(t * 8)), "#6dffd8");
        for (i = 0; i < 26; i++) {
          var an = T.azar(i * 3) * TAU, rr = 90 + T.azar(i + 5) * 190, lleg = T.suave(e.kl(3, 1.9, 0.1 + T.azar(i) * 0.5)), px = T.lerp(-260 - T.azar(i) * 300, Sx - 120 + Math.cos(an + t * 0.5) * rr * 0.75, lleg), py = Sy + 40 + Math.sin(an + t * 0.5) * rr * 0.62, dir = Math.PI + 0.25 * Math.sin(t * 2 + i), hu = T.clamp((ataque + 0.12) / 1.2); if (hu > 0) { var ah = Math.atan2(py - Sy - 60, px - Sx - 170) + (T.azar(i + 33) - 0.5) * 0.9, d = T.sal(hu) * (420 + 500 * T.azar(i + 8)); px += Math.cos(ah) * d; py += Math.sin(ah) * d; dir = ah + Math.PI; }
          var cer = Math.max(0, 1 - Math.hypot(px - Sx, py - Sy) / 420); pez(c, px, py, 0.95 + T.azar(i) * 0.5, dir, T.mezcla("#04202c", "#4fb3ad", cer), 0.5 + 0.4 * cer, t, i);
        }
      }
      /* textos: letras que se encienden de a una */
      if (e.i === 0) luminoso(c, k, e.titulo, { x: W / 2, y: v ? H * 0.42 : H * 0.46, w: v ? 780 : W * 0.78, h: v ? 460 : 360, max: v ? 128 : q ? 112 : 148, fuente: FN, peso: 600, inter: 1.08 }, T.clamp((e.lt - 0.15) / 1.1), T.alfa(cian, 0.5));
      else {
        var zt = e.zTitulo, z2 = e.zTexto; luminoso(c, k, e.titulo, { x: zt.x, y: zt.y - (v ? 6 : 8), w: zt.w, h: v ? 110 : 60, max: v ? 50 : 44, fuente: FN, peso: 600 }, 1, T.alfa(cian, 0.3));
        luminoso(c, k, e.txt, { x: z2.x, y: z2.y, w: z2.w, h: z2.h, max: v ? 78 : 72, fuente: FN, peso: 600, inter: 1.12 }, e.kl(e.i, 1, 0.15), T.alfa(cian, 0.42));
      }
      derrame(c, g, W, H, 0.62, 5);
    }
  });
})();
