/* Hilos y clavos · ¿Cómo sale una curva de rectas? Tabla de madera, clavos de bronce a martillazos y un solo hilo tenso que va y viene. */
(function () {
  var T = MybMotor.T, FN = "Rancho", CR = "#f5ead6", ORO = "#e8c04a", NAR = "#e8663d", NB = 17, NL = 15;
  var MAD = "vec4 pinta(vec2 p){vec2 q=p/min(R.x,R.y);float an=.235,f=floor(q.y/an),y=fract(q.y/an);float s=hash(vec2(f,3.));vec2 g=vec2(q.x*1.15+s*9.,(q.y+s*5.)*1.);float nudo=0.;for(int i=0;i<2;i++){vec2 c=vec2(.25+1.35*hash(vec2(f*3.1,float(i)+.7)),(f+.25+.5*hash(vec2(f,float(i)+2.)))*an);vec2 d=(q-c)*vec2(.55,1.75);float r=length(d);g.y+=.075*exp(-r*13.)*sign(d.y+.0001)*step(.0,1.);nudo+=smoothstep(.030,.008,r)*step(.45,hash(vec2(f+4.,float(i))));}" +
    "float v=fbm(vec2(g.x*1.5,g.y*13.));float ve=sin((g.y*62.+v*8.5+fbm(vec2(g.x*.8,g.y*4.))*11.));float fib=noise(vec2(g.x*7.+31.*hash(vec2(floor(g.y*420.),1.)),g.y*420.))*.6+noise(vec2(g.x*18.+17.*hash(vec2(floor(g.y*900.),2.)),g.y*900.))*.4;vec3 a=vec3(.235,.130,.072),b=vec3(.465,.285,.165);vec3 c=mix(a,b,.36+.30*v+.13*ve+.18*(fib-.5));c*=.86+.28*s;c=mix(c,vec3(.13,.065,.035),clamp(nudo,0.,1.)*.75);float poro=smoothstep(.80,.93,noise(vec2(g.x*22.+53.*hash(vec2(floor(g.y*560.),5.)),floor(g.y*560.)+.5)));c*=1.-.34*poro;" +
    "float e=min(y,1.-y)*an;c*=mix(.25,1.,smoothstep(.0,.0045,e));c+=vec3(.12,.08,.05)*smoothstep(.010,.004,e)*step(.5,1.-y)*smoothstep(.002,.005,e);vec2 u=p/R;float lu=exp(-dot((u-vec2(.36,.82))*vec2(1.1,1.),(u-vec2(.36,.82))*vec2(1.1,1.))*1.5);c*=.50+.80*lu;return vec4(c*vec3(1.05,1.,.95),1.);}";

  /* contorno de corazón en unidades: punta en (0, 0.95). Devuelve brazos y lóbulos con la misma distancia entre clavos */
  var geo = null;
  function corazon() {
    if (geo) return geo; var r = 0.475, cx = -0.462, cy = -0.36, Bx = 0, By = 0.98, d = Math.hypot(Bx - cx, By - cy), base = Math.atan2(By - cy, Bx - cx), al = Math.acos(r / d), ta = base + al, tx = cx + Math.cos(ta) * r, ty = cy + Math.sin(ta) * r;
    var I = [], D = [], i; for (i = 0; i < NB; i++) { var k = i / NB; I.push([T.lerp(tx, Bx, k), T.lerp(ty, By, k)]); } for (i = 0; i < NB; i++) D.push([-I[NB - 1 - i][0], I[NB - 1 - i][1]]);
    /* I va de arriba hacia la punta; D de la punta hacia arriba */
    var fin = -Math.acos(-cx / r), LI = [], LD = [], tot = T.TAU + fin - ta; for (i = 1; i <= NL; i++) { var a = ta + tot * i / (NL + 0.7); LI.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } LI.forEach(function (p) { LD.push([-p[0], p[1]]); });
    /* vuelta completa: brazo izquierdo de arriba a abajo, punta, brazo derecho hacia arriba, lóbulo derecho, lóbulo izquierdo */
    var todo = I.concat([[Bx, By]], D, LD, LI.slice().reverse()); return (geo = { I: I, D: D, LI: LI, LD: LD, todo: todo });
  }

  function clavo(c, x, y, r, k) {
    /* k: 0 en el aire (alto), 1 clavado */
    var alto = (1 - k) * 46; if (k < 1) { T.L(c, [x + 3, y + 3, x + 26 + alto * 0.5, y + 16 + alto * 0.35], "rgba(8,4,2,.4)", r * 0.8); T.L(c, [x, y, x, y - alto], "#8a6a35", r * 0.72); T.L(c, [x - 1, y, x - 1, y - alto], "#e4c583", r * 0.24); }
    T.F(c, T.E(x + r * 0.75, y + r * 0.95 - (k < 1 ? 0 : 0), r * 1.15, r * 0.95, 0.4), "rgba(6,3,1,.5)"); y -= alto;
    T.F(c, T.C(x, y, r), T.rad(c, x - r * 0.35, y - r * 0.4, r * 0.05, r * 1.15, ["#fff1c4", "#d9a94e", "#8f6227", "#4e3110"])); T.S(c, T.C(x, y, r * 0.96), "rgba(50,28,8,.6)", 1); T.F(c, T.E(x - r * 0.32, y - r * 0.4, r * 0.3, r * 0.18, -0.6), "rgba(255,255,240,.9)");
  }
  /* hilo torzal: sombra, cuerpo, luz y vueltas */
  function hilo(c, a, b, color, w, k, late) {
    var x2 = T.lerp(a[0], b[0], k), y2 = T.lerp(a[1], b[1], k), nx = -(y2 - a[1]), ny = x2 - a[0], l = Math.hypot(nx, ny) || 1, m = (late || 0); nx /= l; ny /= l; var mx = (a[0] + x2) / 2 + nx * m, my = (a[1] + y2) / 2 + ny * m;
    T.L(c, [a[0] + 5, a[1] + 8, mx + 7, my + 11, x2 + 5, y2 + 8], "rgba(6,3,1,.34)", w * 1.1); T.L(c, [a[0], a[1], mx, my, x2, y2], T.mezcla(color, "#2a1206", 0.42), w); T.L(c, [a[0] - 0.4, a[1] - 0.6, mx - 0.4, my - 0.6, x2 - 0.4, y2 - 0.6], color, w * 0.66);
    c.save(); c.setLineDash([w * 0.75, w * 1.15]); c.lineCap = "butt"; T.L(c, [a[0] - 0.6, a[1] - 1, mx - 0.6, my - 1, x2 - 0.6, y2 - 1], T.mezcla(color, "#ffffff", 0.5), w * 0.3); c.restore();
  }
  function martillo(c, x, y, g) {
    c.save(); c.translate(x, y); c.rotate(g); c.save(); c.translate(26, 40); T.F(c, T.R(-24, -58, 62, 58, 8), "rgba(6,3,1,.35)"); T.F(c, T.R(30, -46, 330, 32, 14), "rgba(6,3,1,.3)"); c.restore();
    T.F(c, T.P([22, -48, 370, -58, 384, -52, 384, -14, 370, -8, 22, -20]), T.lin(c, 0, -58, 0, -8, ["#e3b77c", "#b97f45", "#7a4a20"])); for (var i = 0; i < 6; i++) T.L(c, [50, -42 + i * 4, 200, -44 + i * 5, 366, -48 + i * 7], "rgba(90,48,16,.35)", 1.4); T.F(c, T.R(262, -58, 118, 52, 14), T.lin(c, 0, -58, 0, -6, ["#9c3527", "#6f2016", "#3c0f08"]));
    T.F(c, T.P([-24, -62, 14, -62, 22, -110, 6, -128, -14, -116, -24, -92]), T.lin(c, -24, 0, 22, 0, ["#d7dbde", "#8b9196", "#4b5156"])); T.F(c, T.R(-26, -68, 54, 50, 6), T.lin(c, -26, 0, 28, 0, ["#eef1f3", "#a2a9ae", "#565d63"])); T.F(c, T.R(-31, -20, 64, 20, 5), T.lin(c, -31, 0, 33, 0, ["#ffffff", "#b4bbc0", "#5c646a"])); T.F(c, T.R(-20, -64, 9, 42, 4), "rgba(255,255,255,.55)"); c.restore();
  }
  function ovillo(c, x, y, r, color, t) { T.F(c, T.E(x + r * 0.35, y + r * 0.5, r * 1.05, r * 0.85), "rgba(6,3,1,.42)"); T.F(c, T.C(x, y, r), T.rad(c, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.1, [T.mezcla(color, "#ffffff", 0.35), color, T.mezcla(color, "#2a1206", 0.62)])); c.save(); c.beginPath(); c.arc(x, y, r, 0, T.TAU); c.clip(); for (var i = 0; i < 26; i++) { var a = (i % 4) * 0.8 + t * 0.6, d = (T.azar(i) - 0.5) * r * 1.7; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, d, r * 1.05, r * 0.4, 0, Math.PI, 0); c.strokeStyle = i % 2 ? T.alfa(T.mezcla(color, "#2a1206", 0.5), 0.6) : T.alfa(T.mezcla(color, "#ffffff", 0.45), 0.6); c.lineWidth = 2.2; c.stroke(); c.restore(); } c.restore(); }

  MybMotor.registrar("hilos", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, G = corazon(), oro = T.aHex(e.ac(ORO)), i;
      e.capa("madera", function (k) { T.sombreador(k, "hilos-madera", MAD, { t: 0 }, 0, 0, W, H); });
      var O = V ? { x: 450, y: 655, s: 375 } : Q ? { x: 450, y: 398, s: 262 } : { x: 1130, y: 446, s: 400 }, P = function (p) { return [O.x + p[0] * O.s, O.y + p[1] * O.s]; }, r = V ? 9.5 : Q ? 7 : 9.5, wh = V ? 5 : Q ? 3.6 : 5;
      var sale = T.suave(e.kl(1, 0.5));
      /* lápiz: el contorno marcado antes de clavar */
      var kl = e.i ? 1 : e.k(0, 1.2, 0.2); c.save(); c.setLineDash([12, 9]); c.strokeStyle = "rgba(245,234,214,.34)"; c.lineWidth = 2.4; var cont = []; G.todo.concat([G.todo[0]]).forEach(function (p) { var q = P(p); cont.push(q[0], q[1]); }); if (e.i || !V) { T.trazar(c, cont, kl); c.stroke(); } c.restore();

      /* clavos del brazo: uno por golpe, de la punta para arriba */
      var orden = [[0, 0.98]]; for (i = 0; i < NB; i++) { orden.push(G.I[NB - 1 - i], G.D[i]); } var nT = orden.length, golpe = e.i === 0 ? 0 : e.i === 1 ? Math.pow(e.kl(1, 2.9, 0.45), 0.82) * nT : nT, ig = Math.floor(golpe), fg = golpe - ig;
      if (e.i === 0) { golpe = ig = 0; }
      /* hilos detrás de los clavos */
      var pares = []; for (i = 0; i < NB; i++) pares.push([P(G.I[i]), P(G.D[i])]);
      var kL = e.kl(3, 0.5, 1.45);
      /* 2.ª parte: la misma receta en toda la vuelta */
      var otro = function (i) { var j = i + SAL; return i <= nudo && j > nudo ? (i > nudo - SAL / 2 ? nudo + 1 : nudo) : j % M; }, M = G.todo.length, SAL = 15, nCh = M, nudo = 2 * NB + NL, av2 = e.i === 3 ? T.suave(e.kl(3, 1.55, 1.95)) * nCh : 0;
      for (i = 0; i < Math.ceil(av2); i++) { var a2 = P(G.todo[i % M]), b2 = P(G.todo[otro(i)]); hilo(c, a2, b2, NAR, wh * 0.72, T.clamp(av2 - i)); }
      var cuantos = e.i < 2 ? 0 : e.i === 2 ? T.clamp(e.kl(2, 1.5, 0.9)) : 1 + T.lerp(e.kl(3, 1.55, 0.1), T.suave(e.kl(3, 1.55, 0.1)), 0.5) * (NB - 1), punta = null;
      for (i = 0; i < Math.ceil(cuantos); i++) {
        var kk = T.clamp(cuantos - i), a = pares[i][0], b = pares[i][1]; if (i % 2) { var z = a; a = b; b = z; }
        /* el hilo dobla en el clavo y baja al siguiente */
        if (i) { var pa = pares[i - 1][i % 2 ? 1 : 0]; hilo(c, pa, a, oro, wh, Math.min(1, kk * 5)); }
        var ke = T.clamp(kk * 1.15 - 0.15), vib = kk >= 1 && i === Math.ceil(cuantos) - 1 && e.i === 2 ? Math.sin(t * 60) * 9 * Math.exp(-(e.lt - 2.4) * 5) * (e.lt > 2.4 ? 1 : 0) : 0; hilo(c, a, b, oro, wh, ke, vib); if (i === Math.ceil(cuantos) - 1) punta = [T.lerp(a[0], b[0], ke), T.lerp(a[1], b[1], ke), ke];
      }
      /* clavos puestos */
      for (i = 0; i < Math.min(nT, ig + (fg > 0 && ig < nT ? 1 : 0)); i++) { var p = P(orden[i]), ki = i < ig ? 1 : fg < 0.45 ? 0.1 : T.clamp((fg - 0.45) / 0.14); clavo(c, p[0], p[1], r, ki); }
      if (e.i === 3) G.LD.concat(G.LI).forEach(function (q, n) { var k = T.clamp(e.kl(3, 0.55, 1.35) * 2 - (n % NL) / NL); if (k <= 0) return; var p = P(q); clavo(c, p[0], p[1], r, k); });
      /* martillo que baja en cada golpe */
      if (e.i === 1 && ig < nT) { var pm = P(orden[ig]), an = P(orden[Math.max(0, ig - 1)]), ll = T.suave(fg / 0.35), mx = T.lerp(an[0], pm[0], ll), my = T.lerp(an[1], pm[1], ll), alz = fg < 0.45 ? Math.sin(Math.min(1, fg / 0.4) * Math.PI * 0.5) : fg < 0.58 ? 1 - (fg - 0.45) / 0.13 : 0, en = e.k(1, 0.5) * (1 - 0), s = V ? 0.95 : Q ? 0.66 : 0.9; c.save(); c.translate(mx, my - alz * 92 - (1 - en) * 500 - (fg < 0.45 ? 40 : 0)); c.scale(s, s); martillo(c, 0, 0, -0.32 + alz * 0.34); c.restore(); if (fg >= 0.58 && fg < 0.8) for (i = 0; i < 6; i++) { var ag = i / 6 * T.TAU + 0.3; T.L(c, [pm[0] + Math.cos(ag) * 20, pm[1] + Math.sin(ag) * 20, pm[0] + Math.cos(ag) * (24 + (fg - 0.58) * 130), pm[1] + Math.sin(ag) * (24 + (fg - 0.58) * 130)], "rgba(255,236,190,.8)", 3); } }
      /* misma distancia: dos marcas de compás entre clavos */
      if (e.i === 1) { var kc = e.kl(1, 0.4, 3.35); if (kc > 0) { c.globalAlpha = kc; for (i = 0; i < NB - 1; i++) { var u = P(G.I[i]), v = P(G.I[i + 1]), mx2 = (u[0] + v[0]) / 2, my2 = (u[1] + v[1]) / 2, dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l; nx = -nx; ny = -ny; c.strokeStyle = CR; c.lineWidth = 2.6; c.beginPath(); c.moveTo(u[0] + nx * 18, u[1] + ny * 18); c.quadraticCurveTo(mx2 + nx * 34, my2 + ny * 34, v[0] + nx * 18, v[1] + ny * 18); c.stroke(); } c.globalAlpha = 1; } }
      /* el primero y el último, marcados */
      if (e.i === 2 || (e.i === 3 && e.lt < 0.4)) { var km = e.k(2, 0.5, 0.15) * (1 - e.kl(3, 0.35)); [[pares[0][0], "primero", -1, 0], [pares[0][1], "último", 1, 0]].forEach(function (q) { c.save(); c.globalAlpha = km; T.S(c, T.C(q[0][0], q[0][1], r + 13 + Math.sin(t * 5) * 2), CR, 4); var tx = q[0][0] + q[2] * (V ? 104 : Q ? 80 : 108), ty = q[0][1] - 4; T.tipo(c, V ? 50 : Q ? 42 : 52, FN, 400); c.textAlign = q[2] < 0 ? "right" : "left"; if (q[2] < 0) { c.textAlign = "center"; tx = q[0][0] + (V ? 34 : 8); ty = q[0][1] - 54; } c.textBaseline = "middle"; c.fillStyle = "rgba(6,3,1,.6)"; c.fillText(q[1], tx + 2, ty + 3); c.fillStyle = CR; c.fillText(q[1], tx, ty); c.restore(); }); }
      /* ovillo que se desenrolla */
      if (punta && e.i === 2) { var R0 = V ? 40 : Q ? 30 : 42; if (punta[2] < 1 || e.lt > 2.4) { var ox = punta[0] + 26, oy = punta[1] + 20 + (punta[2] >= 1 ? Math.min(1, (e.lt - 2.4) * 2) * 30 : 0); if (punta[2] >= 1) T.L(c, [punta[0], punta[1], ox, oy], oro, wh * 0.8); ovillo(c, ox, oy, R0, oro, e.lt * 6); } else ovillo(c, punta[0] + 26, punta[1] + 20, R0, oro, 0); }
      else if (punta && e.i === 3 && cuantos < NB) ovillo(c, punta[0] + 20, punta[1] + 16, V ? 34 : Q ? 24 : 34, oro, t * 9);
      if (e.i === 3 && av2 > 0 && av2 < nCh) { i = Math.floor(av2); var A = P(G.todo[i % M]), B = P(G.todo[otro(i)]), f = av2 - i; ovillo(c, T.lerp(A[0], B[0], f) + 14, T.lerp(A[1], B[1], f) + 12, V ? 30 : Q ? 22 : 30, NAR, t * 9); }

      /* letras pintadas a pincel sobre la tabla: la veta se asoma en la pintura */
      var pinta = function (s, o, k, kw) { if (k <= 0) return; o.fuente = FN; o.peso = 400; var w = Math.round(W * e.px), h = Math.round(H * e.px), n = T.tela("hilos-letra", w, h), q = n.getContext("2d"); q.save(); q.scale(e.px, e.px); T.frase(q, s, Object.assign({ color: CR, escribir: kw }, o)); q.restore(); q.globalCompositeOperation = "destination-out"; q.drawImage(T.hacer("hilos-gasto", w, h, function (g) { for (var i = 0; i < 2600; i++) { var x = T.azar(i) * w, y = T.azar(i + 0.5) * h; g.strokeStyle = "rgba(0,0,0," + (0.15 + T.azar(i + 9) * 0.5) + ")"; g.lineWidth = (0.6 + T.azar(i + 3)) * e.px * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (12 + T.azar(i + 5) * 50) * e.px, y + (T.azar(i + 7) - 0.5) * 3); g.stroke(); } }), 0, 0); q.globalCompositeOperation = "source-over"; c.save(); c.globalAlpha = 0.5 * k; c.filter = "none"; c.translate(2.5, 4); c.fillStyle = "#000"; T.frase(c, s, Object.assign({}, o, { color: "rgba(8,3,1,.7)", escribir: kw })); c.restore(); c.save(); c.globalAlpha = k; c.drawImage(n, 0, 0, W, H); c.restore(); };
      if (sale < 1) pinta(e.titulo, V ? { x: 450, y: 1210, w: 780, h: 300, max: 170, inter: 1.0 } : Q ? { x: 450, y: 780, w: 820, h: 190, max: 124, inter: 1.0 } : { x: 370, y: 440, w: 600, h: 640, max: 200, inter: 0.98, alinear: "left" }, 1 - sale, e.kl(0, 1.0, 0.1));
      if (e.i === 0) { /* portada: el corazón ya tejido, para que se vea adónde vamos */
        var kp = 1; for (i = 0; i < NB * Math.min(1, e.kl(0, 1.3) * 1.2); i++) hilo(c, pares[i][0], pares[i][1], oro, wh, 1); G.todo.forEach(function (q) { var p = P(q); clavo(c, p[0], p[1], r, 1); }); }
      if (e.i > 0) {
        var k1 = e.k(1, 0.5, 0.35); pinta(e.titulo, V ? { x: 450, y: 188, w: 800, h: 90, max: 76 } : Q ? { x: 450, y: 58, w: 820, h: 74, max: 62 } : { x: 370, y: 116, w: 580, h: 130, max: 66, inter: 1.0, alinear: "left" }, k1);
        pinta(e.txt, V ? { x: 450, y: 1258, w: 800, h: 240, max: 122, inter: 1.0 } : Q ? { x: 450, y: 788, w: 820, h: 170, max: 96, inter: 1.0 } : { x: 370, y: 500, w: 580, h: 520, max: 150, inter: 1.0, alinear: "left" }, 1, e.kl(e.i, 0.9, 0.1));
      }
    }
  });
})();
