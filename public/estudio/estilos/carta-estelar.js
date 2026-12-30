/* Carta estelar · ¿Por qué hay estaciones?
   Nebulosa pintada, planeta esférico con su eje inclinado de verdad y todo lo demás grabado en oro como un mapa antiguo. */
(function () {
  var T = MybMotor.T, FT = "Cormorant SC", FI = "Cormorant Garamond", TAU = Math.PI * 2, INC = 23.5 * Math.PI / 180;
  var NEB = [
    "uniform vec2 Z;",
    "float es(vec2 q,float s,float u){vec2 g=q/s,c=floor(g);vec2 f=fract(g)-.5;float h=hash(c+u);vec2 o=(vec2(hash(c+u+2.),hash(c+u+5.))-.5)*.8;float d=length(f-o)*s;return step(u*.0+.72,h)*smoothstep(1.1+1.3*fract(h*31.),0.,d)*(.35+.9*fract(h*57.));}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;vec2 a=q/900.;",
    " vec2 w=a*1.7+vec2(fbm(a*2.1+3.),fbm(a*2.1+11.))*1.5;float n=fbm(w*1.5),m=fbm(w*2.6+7.),k=fbm(w*5.2+2.);float dia=(a.x-Z.x/1800.)*.55+(a.y-Z.y/1800.)*-.8;float ba=exp(-pow(dia*1.75+(n-.5)*1.1,2.)*2.2);",
    " vec3 o=mix(vec3(.022,.032,.10),vec3(.045,.06,.17),n);o+=vec3(.30,.10,.42)*pow(smoothstep(.36,.80,n),1.6)*ba*1.2;o+=vec3(.03,.33,.38)*pow(smoothstep(.42,.80,m),1.5)*ba*1.25;o+=vec3(.62,.18,.38)*pow(smoothstep(.52,.86,(n+k)*.5+.06),2.)*ba*1.4;o+=vec3(.75,.52,.38)*pow(smoothstep(.60,.90,m*.6+k*.45),2.)*ba;",
    " float po=smoothstep(.46,.72,fbm(w*3.1+20.));o*=1.-.62*po*ba;",
    " float s=es(q,17.,1.)*.45+es(q,38.,3.)*.8+es(q,90.,6.)*1.3;o+=vec3(.95,.93,1.)*s*(.55+.7*ba);",
    " vec2 v=uv-.5;o*=1.06-dot(v,v)*1.25;o+=(hash(p)-.5)*.014;return vec4(o,1.);}"
  ].join("\n");
  var TIERRA = [
    "uniform vec2 Z;uniform vec3 sol;uniform float gi,rad,mitad;uniform sampler2D mapa;",
    "vec4 pinta(vec2 p){vec2 q=(p-R*.5)/(R.y*.5)*(1./rad);float r=length(q);float px=2.4/(R.y*rad);",
    " vec3 L=normalize(sol);float hal=exp(-max(0.,r-1.)*9.)*.55;float lad=max(0.,dot(normalize(vec3(q,.25)),L)*.6+.45);",
    " if(r>1.){float a=hal*lad*smoothstep(1./rad,1.05,r);return vec4(.45,.85,.95,a);}",
    " vec3 n=vec3(q,sqrt(max(0.,1.-r*r)));float ca=cos(" + INC.toFixed(5) + "),sa=sin(" + INC.toFixed(5) + ");vec3 m=vec3(n.x*ca-n.y*sa,n.x*sa+n.y*ca,n.z);",
    " float lat=asin(clamp(m.y,-1.,1.)),lon=atan(m.x,m.z)+gi;vec2 u=vec2(fract(lon/6.28318+.5),lat/3.14159+.5);vec4 t4=textureLod(mapa,u,0.);",
    " vec3 b=t4.rgb;float nu=fbm(vec2(lon*2.2+fbm(vec2(lon*3.,lat*5.))*1.2,lat*6.)+4.);b=mix(b,vec3(.93,.95,.98),smoothstep(.56,.80,nu)*.62);",
    " float d=dot(n,L);float di=smoothstep(-.10,.42,d);vec3 o=b*(.07+1.18*di)+b*vec3(1.,.55,.25)*exp(-pow((d-.05)*7.,2.))*.30;",
    " vec3 H=normalize(L+vec3(0.,0.,1.));o+=vec3(1.,.92,.75)*pow(max(0.,dot(n,H)),38.)*.35*(1.-t4.a*.0)*step(b.r,b.b);",
    " float g1=abs(m.y);o=mix(o,vec3(.95,.80,.46),smoothstep(.013,.006,g1)*.9);",
    " if(mitad>0.){vec3 cs=m.y>0.?o*vec3(.55,.82,1.22)+vec3(.02,.05,.12):o*vec3(1.45,1.12,.62)+vec3(.30,.15,.0)*(.12+di);o=mix(o,cs,mitad*.85);}",
    " float fr=pow(1.-n.z,3.);o+=vec3(.35,.80,.95)*fr*(.10+.75*di);o*=1.-.25*fr*(1.-di);",
    " return vec4(o,smoothstep(1.,1.-px*2.,r));}"
  ].join("\n");

  /* contornos simplificados (longitud, latitud) */
  var CONT = [
    [-80, 9, -75, 11, -70, 12, -62, 10, -52, 5, -50, 0, -44, -2, -35, -6, -37, -12, -39, -18, -42, -23, -48, -26, -49, -30, -53, -34, -58, -34, -57, -38, -62, -39, -65, -43, -66, -47, -69, -51, -68, -55, -73, -53, -75, -47, -73, -38, -71, -30, -70, -19, -76, -14, -81, -6, -80, 0, -77, 4],
    [-17, 15, -16, 22, -10, 30, -6, 35, 10, 37, 11, 33, 20, 32, 32, 31, 35, 26, 39, 17, 43, 12, 51, 12, 47, 4, 40, -4, 40, -15, 35, -20, 35, -24, 32, -29, 26, -34, 19, -35, 15, -27, 12, -17, 13, -8, 9, 0, 9, 4, 4, 6, -5, 5, -9, 5, -14, 10],
    [-168, 66, -156, 71, -128, 70, -110, 68, -95, 72, -82, 73, -80, 63, -92, 58, -82, 53, -78, 60, -68, 60, -56, 52, -65, 45, -70, 42, -75, 38, -76, 34, -81, 30, -80, 25, -84, 30, -90, 29, -97, 27, -97, 20, -90, 21, -87, 21, -88, 16, -83, 14, -83, 9, -78, 8, -86, 12, -95, 16, -105, 20, -110, 24, -115, 31, -122, 37, -124, 47, -132, 55, -145, 60, -158, 57],
    [-10, 37, -9, 43, -1, 44, -4, 48, 3, 51, 8, 54, 8, 57, 12, 55, 20, 55, 24, 59, 30, 60, 22, 62, 24, 66, 16, 62, 11, 59, 5, 60, 12, 66, 20, 70, 30, 71, 42, 67, 60, 69, 72, 72, 90, 75, 104, 78, 114, 74, 140, 73, 160, 70, 179, 68, 178, 63, 163, 60, 162, 54, 156, 51, 155, 58, 142, 59, 136, 54, 141, 50, 132, 43, 127, 39, 126, 35, 122, 40, 118, 38, 122, 31, 118, 24, 109, 21, 107, 16, 109, 11, 105, 9, 100, 13, 103, 2, 98, 9, 97, 17, 90, 22, 86, 20, 80, 15, 78, 8, 73, 18, 67, 25, 57, 26, 52, 28, 50, 30, 56, 25, 59, 22, 55, 17, 45, 13, 39, 21, 35, 28, 35, 36, 28, 37, 27, 41, 40, 42, 38, 47, 31, 46, 28, 42, 23, 38, 20, 40, 13, 46, 18, 40, 15, 38, 9, 44, 3, 43, 0, 39, -5, 36],
    [114, -22, 122, -18, 130, -12, 136, -12, 137, -16, 141, -11, 146, -19, 153, -26, 150, -37, 144, -38, 138, -34, 131, -32, 122, -34, 115, -34],
    [-73, 78, -60, 82, -30, 83, -20, 75, -25, 70, -42, 60, -50, 63, -54, 70], [44, -16, 50, -15, 48, -25, 44, -24], [-5, 50, 1, 51, -2, 56, -5, 58], [130, 31, 136, 35, 141, 37, 142, 45, 140, 41, 137, 37], [95, 5, 106, -6, 103, -2], [109, 1, 117, 6, 118, -3, 110, -3], [131, -1, 141, -3, 150, -10, 140, -8], [173, -35, 178, -38, 172, -44, 167, -46]
  ];
  function mapa() {
    return T.hacer("carta-mapa", 1024, 512, function (k, W, H) {
      var X = function (l) { return (l + 180) / 360 * W; }, Y = function (l) { return (90 - l) / 180 * H; }, i;
      k.fillStyle = T.lin(k, 0, 0, 0, H, ["#1b4a6e", "#13507a", "#0f5f86", "#13507a", "#1b4a6e"]); k.fillRect(0, 0, W, H);
      k.strokeStyle = "rgba(170,225,235,.22)"; k.lineWidth = 1; for (i = 0; i < 24; i++) { k.beginPath(); k.moveTo(i * W / 24, 0); k.lineTo(i * W / 24, H); k.stroke(); } for (i = 1; i < 12; i++) { k.beginPath(); k.moveTo(0, i * H / 12); k.lineTo(W, i * H / 12); k.stroke(); }
      var forma = function (p) { return function (k) { for (var j = 0; j < p.length; j += 2) j ? k.lineTo(X(p[j]), Y(p[j + 1])) : k.moveTo(X(p[0]), Y(p[1])); k.closePath(); }; };
      k.lineJoin = "round"; CONT.forEach(function (p) { [11, 7.5, 4.5].forEach(function (a, n) { T.S(k, forma(p), "rgba(160,225,230," + (0.10 + n * 0.09) + ")", a); }); });
      CONT.forEach(function (p) { T.F(k, forma(p), "#d9bd84"); k.save(); k.beginPath(); forma(p)(k); k.clip(); for (i = 0; i < 700; i++) { var x = T.azar(i * 3.1 + p[0]) * W, y = T.azar(i * 7.3 + p[1]) * H; T.F(k, T.C(x, y, 6 + T.azar(i) * 14), Math.abs(90 - y / H * 180) < 22 ? "rgba(74,122,72,.20)" : Math.abs(90 - y / H * 180) > 58 ? "rgba(255,255,255,.22)" : T.azar(i) > 0.5 ? "rgba(112,128,66,.16)" : "rgba(160,104,54,.14)"); } k.restore(); T.S(k, forma(p), "#6b4a24", 2.2); });
      /* cordilleras a pluma */
      [[-72, -48, -70, -30, -68, -20, -77, -8, -77, 4], [-120, 58, -112, 45, -106, 35], [75, 34, 86, 29, 97, 30], [5, 45, 14, 47]].forEach(function (p) { for (var j = 0; j < p.length - 2; j += 2) for (var s = 0; s < 7; s++) { var a = X(T.lerp(p[j], p[j + 2], s / 7)), b = Y(T.lerp(p[j + 1], p[j + 3], s / 7)); k.beginPath(); k.moveTo(a - 5, b + 4); k.lineTo(a, b - 5); k.lineTo(a + 5, b + 4); k.strokeStyle = "#5a3b1c"; k.lineWidth = 1.7; k.stroke(); } });
      k.fillStyle = "#f3f1ea"; k.beginPath(); k.moveTo(0, H); for (i = 0; i <= 64; i++) k.lineTo(i * W / 64, Y(-70 + 5 * T.ruido(i * 0.5 % 32, 3))); k.lineTo(W, H); k.fill(); k.fillStyle = "rgba(245,245,240,.7)"; k.fillRect(0, 0, W, 16);
    });
  }

  function oro(c, x0, y0, x1, y1) { return T.lin(c, x0, y0, x1, y1, ["#8d6a2c", "#f7e3a6", "#c99a45", "#fff0c0", "#a67c34", "#ecd08a"]); }
  function lucero(c, x, y, r, a) { c.save(); c.globalAlpha *= a; T.estrella(c, x, y, r, "#fff3cf"); T.F(c, T.C(x, y, r * 0.28), "#fff"); c.restore(); }
  /* constelación: puntos y tramos con su nombre en bastardilla */
  function constelacion(c, x, y, s, pts, lin, nom, dx, dy, k, t) {
    if (k <= 0) return; c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = "rgba(243,230,196,.6)"; c.lineWidth = 1.8 / s; c.setLineDash([7 / s, 6 / s]); lin.forEach(function (l, j) { var q = T.clamp(k * lin.length - j), a = pts[l[0]], b = pts[l[1]]; if (q > 0) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(T.lerp(a[0], b[0], q), T.lerp(a[1], b[1], q)); c.stroke(); } }); c.setLineDash([]);
    pts.forEach(function (p, j) { lucero(c, p[0], p[1], (p[2] || 12) / s * (0.85 + 0.15 * Math.sin(t * 3 + j * 2)), T.clamp(k * 2)); }); c.restore(); if (nom) { c.save(); c.globalAlpha *= T.clamp(k * 2 - 1); T.tipo(c, 34, FI, 500, true); c.fillStyle = "#f3e6c4"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(nom, x + dx, y + dy); c.restore(); }
  }
  var CRUZ = [[[0, -60, 15], [6, 62, 19], [-46, 6, 16], [40, -14, 13], [24, 16, 7]], [[0, 1], [2, 3]]], ORION = [[[-60, -90, 17], [50, -100, 13], [-18, -6, 12], [0, 0, 12], [18, 7, 12], [-46, 100, 13], [64, 92, 19]], [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 1]]], AUST = [[[-90, 20, 11], [-48, -8, 14], [0, -26, 11], [50, -22, 16], [92, 12, 11], [40, 40, 9], [-20, 34, 10]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]]];

  function tierra(c, x, y, r, gi, sol, mitad) { var m = 1.32; T.sombreador(c, "carta-t", TIERRA, { t: 0, sol: sol, gi: gi, rad: 1 / m, mitad: mitad || 0, mapa: mapa() }, x - r * m, y - r * m, 2 * r * m, 2 * r * m, 900); }
  function eje(c, x, y, r, a, atras, ac) { /* varilla que atraviesa los polos */
    var s = Math.sin(INC), k = Math.cos(INC); c.save(); c.globalAlpha *= a; c.lineCap = "round"; [[1, 1.42], [-1, 1.42]].forEach(function (d) { T.L(c, [x + s * r * 0.985 * d[0], y - k * r * 0.985 * d[0], x + s * r * d[1] * d[0], y - k * r * d[1] * d[0]], "rgba(8,10,30,.8)", Math.max(6, r * 0.045)); T.L(c, [x + s * r * 0.985 * d[0], y - k * r * 0.985 * d[0], x + s * r * d[1] * d[0], y - k * r * d[1] * d[0]], ac, Math.max(3, r * 0.022)); T.F(c, T.C(x + s * r * d[1] * d[0], y - k * r * d[1] * d[0], Math.max(5, r * 0.035)), ac); }); c.restore();
  }
  function solGrabado(c, x, y, r, t, a) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.save(); c.globalCompositeOperation = "lighter"; T.F(c, T.C(0, 0, r * 5), T.rad(c, 0, 0, r * 0.8, r * 5, ["rgba(255,190,90,.55)", "rgba(230,120,60,.14)", "rgba(120,40,60,0)"])); c.restore(); c.rotate(t * 0.12); for (var i = 0; i < 24; i++) { c.save(); c.rotate(i * TAU / 24); var L = i % 2 ? 1.62 : 2.0; if (i % 2) { c.beginPath(); c.moveTo(-r * 0.07, -r * 1.12); c.quadraticCurveTo(r * 0.12, -r * 1.35, 0, -r * L); c.quadraticCurveTo(r * 0.18, -r * 1.35, r * 0.07, -r * 1.12); c.closePath(); } else { c.beginPath(); T.P([-r * 0.12, -r * 1.1, 0, -r * L, r * 0.12, -r * 1.1])(c); } c.fillStyle = i % 2 ? "#d9a441" : "#f7dc94"; c.fill(); c.restore(); } c.rotate(-t * 0.12);
    T.F(c, T.C(0, 0, r), T.rad(c, -r * 0.3, -r * 0.35, r * 0.05, r * 1.05, ["#fff8dc", "#ffdc86", "#e59a35"])); T.S(c, T.C(0, 0, r * 0.9), "rgba(120,66,14,.75)", 2); T.S(c, T.C(0, 0, r * 1.03), "#8d5a1c", 3); for (i = 0; i < 40; i++) { var q = i * TAU / 40; T.L(c, [Math.cos(q) * r * 0.8, Math.sin(q) * r * 0.8, Math.cos(q) * r * 0.9, Math.sin(q) * r * 0.9], "rgba(120,66,14,.6)", 1.6); } c.restore();
  }
  function rotulo(c, s, x, y, tam, col, a, al, it) { if (a <= 0) return; c.save(); c.globalAlpha *= a; T.tipo(c, tam, it ? FI : FT, it ? 500 : 700, it); c.textAlign = al || "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(8,10,34,.85)"; c.lineWidth = tam * 0.2; c.lineJoin = "round"; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }

  MybMotor.registrar("carta-estelar", {
    fuentes: [FT, FI],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, z = e.zDibujo, cx = z.x + z.w / 2, cy = z.y + z.h / 2, ac = e.ac("#e0b860"), j;
      /* nebulosa: se pinta una vez más grande que el cuadro y se desliza */
      var bw = W * 1.12, bh = H * 1.12, fondo = T.hacer("carta-neb" + W + "x" + H + e.px, bw * e.px, bh * e.px, function (k, w, h) { T.sombreador(k, "carta-n", NEB, { t: 0, Z: [bw, bh] }, 0, 0, w, h, 1900); }), vi = T.suave(e.kl(2, 1.4)) * 0.6 + T.suave(e.kl(3, 1.4)) * 0.4; c.drawImage(fondo, -W * 0.06 + Math.sin(t * 0.2) * 14 - vi * W * 0.05, -H * 0.06 + Math.cos(t * 0.17) * 10 + vi * H * 0.03, bw, bh);
      /* marco graduado de la lámina */
      e.capa("marco", function (k) { var m = 22, w = 30, g = oro(k, 0, 0, W, H); k.strokeStyle = g; k.globalAlpha = 0.85; k.lineWidth = 2.5; k.strokeRect(m, m, W - 2 * m, H - 2 * m); k.lineWidth = 1.5; k.strokeRect(m + 14, m + 14, W - 2 * m - 28, H - 2 * m - 28); var n; for (n = 0; n * w < W - 2 * m; n++) { k.lineWidth = n % 5 ? 1.2 : 2.4; [m, H - m - 14].forEach(function (y) { k.beginPath(); k.moveTo(m + n * w, y); k.lineTo(m + n * w, y + 14); k.stroke(); }); } for (n = 0; n * w < H - 2 * m; n++) { k.lineWidth = n % 5 ? 1.2 : 2.4; [m, W - m - 14].forEach(function (x) { k.beginPath(); k.moveTo(x, m + n * w); k.lineTo(x + 14, m + n * w); k.stroke(); }); } });
      var k0 = T.suave(e.lt / 0.8), p2 = T.suave(e.kl(2, 1.1)), p3 = T.suave(e.kl(3, 1.1, 0.05));
      /* dónde está el planeta en cada momento */
      var R1 = v ? 250 : q ? 178 : 205, C0 = v ? [W * 0.5, 1045, 268] : q ? [W * 0.5, 650, 190] : [W * 0.5, 735, 250], C1 = v ? [cx, cy + 10, R1] : [cx, cy + (q ? 6 : 8), R1];
      var ox = cx, oy = cy + (v ? 0 : 4), A = v ? 310 : q ? 300 : 560, B = v ? 300 : q ? 178 : 176, vta = T.suave((e.desde(2) - 0.75) / 2.7), th = T.lerp(Math.PI, 0, vta), rO = v ? 82 : q ? 62 : 74, Oe = [ox + Math.cos(th) * A, oy + Math.sin(th) * B, rO * (1 + 0.16 * Math.sin(th))], C3 = v ? [cx + 70, cy + 10, 265] : q ? [cx + 70, cy + 6, 200] : [cx + 130, cy + 8, 226];
      var P = i === 0 ? C0 : i === 1 ? [0, 1, 2].map(function (n) { return T.lerp(C0[n], C1[n], T.suave(e.lt / 0.9)); }) : i === 2 ? [0, 1, 2].map(function (n) { return T.lerp(C1[n], Oe[n], p2); }) : [0, 1, 2].map(function (n) { return T.lerp([ox + A, oy, rO][n], C3[n], p3); });
      var sol = i < 2 ? [-0.75, 0.35, 0.72] : i === 2 ? [T.lerp(-0.75, -Math.cos(th), p2), T.lerp(0.35, Math.sin(th) * 0.32, p2), T.lerp(0.72, 0.30 - 0.0 * Math.sin(th), p2)] : [-1, 0, T.lerp(0.30, 0.42, p3)], gi = t * 0.55 - 1.5; if (i === 3) gi = 4 + 1.62 * T.suave(e.lt / 1.7) + e.lt * 0.06;
      /* arcos con grados alrededor del planeta */
      var arcos = (i === 0 ? k0 : i === 1 ? 1 : 1 - T.clamp(p2 * 2)); if (arcos > 0) { c.save(); c.globalAlpha = arcos * 0.9; c.strokeStyle = oro(c, P[0] - P[2] * 1.6, P[1] - P[2] * 1.6, P[0] + P[2] * 1.6, P[1] + P[2] * 1.6); [[1.30, 2], [1.36, 1.2]].forEach(function (a) { c.lineWidth = a[1]; c.beginPath(); c.arc(P[0], P[1], P[2] * a[0], 0, TAU); c.stroke(); }); for (j = 0; j < 72; j++) { var an = j * TAU / 72, l = j % 6 ? 1.345 : 1.40; c.lineWidth = j % 6 ? 1.2 : 2.6; c.beginPath(); c.moveTo(P[0] + Math.cos(an) * P[2] * 1.30, P[1] + Math.sin(an) * P[2] * 1.30); c.lineTo(P[0] + Math.cos(an) * P[2] * l, P[1] + Math.sin(an) * P[2] * l); c.stroke(); } c.restore(); }
      if (i === 1) { var kc = e.kl(1, 1.4, 0.8); constelacion(c, v ? 150 : q ? 120 : 250, v ? 366 : q ? 260 : 330, v ? 1 : q ? 0.75 : 1.15, CRUZ[0], CRUZ[1], "Cruz del Sur", v ? 10 : 0, v ? 100 : q ? 82 : 118, kc, t); constelacion(c, v ? 740 : q ? 795 : 1350, v ? 975 : q ? 560 : 400, v ? 0.8 : q ? 0.6 : 1.05, ORION[0], ORION[1], q ? "" : "Orión", 0, v ? 118 : 146, kc, t); }
      /* órbita, sol y rayos */
      var orb = i === 2 ? p2 : i === 3 ? 1 - p3 : 0;
      if (orb > 0) {
        c.save(); c.globalAlpha = orb; c.setLineDash([3, 13]); c.lineCap = "round"; c.strokeStyle = "#f3e6c4"; c.lineWidth = 4; c.beginPath(); c.ellipse(ox, oy, A, B, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.lineWidth = 1.2; c.strokeStyle = ac; c.beginPath(); c.ellipse(ox, oy, A + 16, B + 12, 0, 0, TAU); c.stroke();
        c.lineWidth = 4.5; c.strokeStyle = ac; c.beginPath(); c.ellipse(ox, oy, A, B, 0, th, Math.PI); c.stroke(); for (j = 0; j < 12; j++) { an = j * TAU / 12; T.F(c, T.C(ox + Math.cos(an) * A, oy + Math.sin(an) * B, 5), "#f7e3a6"); } c.restore();
      }
      if (i === 2) { /* luz que va del Sol a la Tierra */ var dx = P[0] - ox, dy = P[1] - oy, ds = Math.hypot(dx, dy) || 1, sx = v ? 66 : q ? 48 : 62; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = p2; var nx = -dy / ds, ny = dx / ds; T.F(c, T.P([ox + nx * sx * 0.6, oy + ny * sx * 0.6, P[0] + nx * P[2], P[1] + ny * P[2], P[0] - nx * P[2], P[1] - ny * P[2], ox - nx * sx * 0.6, oy - ny * sx * 0.6]), T.lin(c, ox, oy, P[0], P[1], ["rgba(255,200,110,.55)", "rgba(255,200,110,.13)"])); c.restore(); solGrabado(c, ox, oy, sx, t, p2); rotulo(c, "junio", ox - A + (v ? 125 : 0), oy + (v ? -118 : q ? -128 : -142), 44, "#f3e6c4", p2 * (1 - T.clamp(vta * 4) * 0.55), "center", true); rotulo(c, "diciembre", ox + A - (v ? 135 : q ? 20 : 0), oy + (v ? -118 : q ? -128 : -142), 44, "#f7dc94", T.clamp(vta * 5 - 4), "center", true); }
      if (i === 3) {
        var kr = T.clamp((e.desde(3) - 0.8) / 0.9), xs = v ? 60 : q ? 50 : 60; solGrabado(c, T.lerp(ox, v ? -30 : q ? -30 : 110, p3), T.lerp(oy, P[1], p3), T.lerp(v ? 66 : q ? 48 : 62, v ? 130 : q ? 100 : 96, p3), t, 1);
        /* rayos paralelos: pegan de lleno en el sur, de refilón en el norte */
        c.save(); c.lineCap = "round"; for (j = -4; j <= 4; j++) { var yy = P[1] + j * P[2] * 0.215, hx = P[0] - Math.sqrt(Math.max(0, 1 - Math.pow(j * 0.215, 2))) * P[2], x0 = v ? 122 : q ? 88 : 330, xf = T.lerp(x0, hx - 10, kr), sur = j >= 0; if (kr <= 0 || xf < x0) continue; c.globalAlpha = 1; c.strokeStyle = sur ? "#ffd777" : "rgba(170,205,240,.75)"; c.lineWidth = sur ? 6 : 3; c.setLineDash([22, 12]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(x0, yy); c.lineTo(xf, yy); c.stroke(); c.setLineDash([]); if (kr >= 1) { T.F(c, T.P([hx - 2, yy, hx - 22, yy - 11, hx - 22, yy + 11]), sur ? "#ffd777" : "#aacdf0"); } } c.restore();
      }
      if (P[2] < 200 && i === 2 || i === 0) eje(c, P[0], P[1], P[2], i === 0 ? k0 : 1, false, ac);
      tierra(c, P[0], P[1], P[2], gi, sol, i === 3 ? T.suave(e.kl(3, 0.8, 1.3)) : 0);
      if (i === 1 || i === 3 || (i === 2 && P[2] >= 200)) eje(c, P[0], P[1], P[2], 1, false, ac);
      if (i === 1) { /* ángulo del eje contra la vertical */
        var ka = e.kl(1, 0.7, 1.1), rr = P[2] * 1.2; c.save(); c.lineCap = "round"; c.globalAlpha = T.clamp(ka * 3); c.setLineDash([12, 12]); T.L(c, [P[0], P[1] - P[2] * 1.02, P[0], P[1] - P[2] * 1.44], "#f3e6c4", 3); T.L(c, [P[0], P[1] + P[2] * 1.02, P[0], P[1] + P[2] * 1.44], "#f3e6c4", 3); c.setLineDash([]); c.strokeStyle = "#5fd6cf"; c.lineWidth = 7; c.beginPath(); c.arc(P[0], P[1], rr, -Math.PI / 2, -Math.PI / 2 + INC * ka); c.stroke(); c.restore();
        rotulo(c, "23,5°", P[0] + P[2] * (v ? 1.0 : 1.18), P[1] - P[2] * (v ? 1.36 : 1.10), v ? 66 : q ? 54 : 66, "#8ff0e8", T.clamp(ka * 2 - 1), "center"); /* sentido de giro */ c.save(); c.strokeStyle = "#f7dc94"; c.lineWidth = 5; c.lineCap = "round"; c.translate(P[0] + Math.sin(INC) * P[2] * 1.2, P[1] - Math.cos(INC) * P[2] * 1.2); c.rotate(INC); c.beginPath(); c.ellipse(0, 0, P[2] * 0.15, P[2] * 0.05, 0, 0.6, 5.6); c.stroke(); c.restore(); }
      if (i === 3) { /* mitades */ var kh = T.clamp((e.desde(3) - 1.5) / 0.5), lx = v ? cx + 40 : q ? 720 : P[0] + P[2] + 60, al = v || q ? "center" : "left", ts = v ? 62 : q ? 44 : 60; if (v) { rotulo(c, "norte: invierno", cx - 90, P[1] - P[2] - 80, ts, "#b9dcff", kh); rotulo(c, "sur: verano", cx + 170, P[1] + P[2] + 96, ts, "#ffd777", kh); } else if (q) { rotulo(c, "norte: invierno", 262, P[1] - P[2] - 26, 46, "#b9dcff", kh); rotulo(c, "sur: verano", 262, P[1] + P[2] + 22, 46, "#ffd777", kh); } else { rotulo(c, "norte:", lx, P[1] - 150, ts, "#b9dcff", kh, "left"); rotulo(c, "invierno", lx, P[1] - 94, ts, "#b9dcff", kh, "left"); rotulo(c, "sur:", lx, P[1] + 80, ts, "#ffd777", kh, "left"); rotulo(c, "verano", lx, P[1] + 136, ts, "#ffd777", kh, "left"); constelacion(c, 1400, 215, 0.55, AUST[0], AUST[1], "", 0, 0, e.kl(3, 1.4, 1.2), t);  } }
      /* textos grabados en oro */
      if (i === 0) {
        var o = { x: W / 2, y: v ? 440 : q ? 230 : 236, w: v ? 780 : q ? 800 : 1400, h: v ? 420 : q ? 260 : 270, max: v ? 164 : q ? 124 : 160, fuente: FT, peso: 700, inter: 0.98 }, Bx = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)); c.save(); c.globalAlpha = T.suave((e.lt - 0.15) / 0.7); T.frase(c, e.titulo, Object.assign({}, o, { color: "rgba(5,6,24,.75)", borde: ["rgba(5,6,24,.6)", 14] })); T.frase(c, e.titulo, Object.assign({}, o, { color: oro(c, Bx.x, Bx.y, Bx.x + Bx.w, Bx.y + Bx.h * 1.4) })); c.restore();
      } else {
        var zt = e.zTitulo, z2 = e.zTexto, by = v ? 1140 : q ? 706 : 716; c.fillStyle = T.lin(c, 0, by - 40, 0, by + 50, ["rgba(7,9,30,0)", "rgba(7,9,30,.72)"]); c.fillRect(37, by - 40, W - 74, (v ? 1430 : H - 37) - by + 40);
        T.frase(c, e.titulo, { x: zt.x, y: zt.y + (v ? -6 : 10), w: zt.w * 0.94, h: v ? 110 : 60, max: v ? 62 : 54, fuente: FT, peso: 700, color: T.lin(c, 0, zt.y - 40, 0, zt.y + 50, ["#fff3cf", "#e6c274"]), borde: ["rgba(7,9,30,.8)", 9] });
        var kt = T.sal(e.lt / 0.7), hw = Math.min(W * 0.38, 460) * kt; T.L(c, [W / 2 - hw, by + 8, W / 2 + hw, by + 8], ac, 2.5); lucero(c, W / 2, by + 8, 20, kt); [-1, 1].forEach(function (s) { T.F(c, T.C(W / 2 + s * hw, by + 8, 5), ac); });
        T.frase(c, e.txt, { x: z2.x, y: z2.y + (v ? 10 : 6), w: v ? 780 : z2.w * 0.98, h: v ? 200 : 112, max: v ? 92 : q ? 76 : 84, fuente: FT, peso: 700, inter: 1.0, letra: function (c, l, x, y, n) { var a = T.clamp(e.lt * 30 - n - 3, 0, 8) / 8; if (a <= 0) return; c.globalAlpha = a; c.fillStyle = "#f8edcf"; c.fillText(l, x, y); } });
      }
    }
  });
})();
