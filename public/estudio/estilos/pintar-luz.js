/* Pintar con luz · ¿Cómo se pinta con luz?
   Foto nocturna con el obturador abierto: las estrellas se vuelven arcos, la linterna deja un trazo de muchos hilos y el pasto mojado lo devuelve. */
(function () {
  var T = MybMotor.T, FT = "Neonderthaw", FN = "Exo 2", TAU = Math.PI * 2;
  var NOCHE = [
    "uniform vec2 Z;uniform float expo,hor;uniform sampler2D glo,tra;",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;float y=q.y/hor;",
    " vec3 o=mix(vec3(.008,.014,.042),vec3(.030,.062,.135),smoothstep(0.,1.,y));o+=vec3(.20,.12,.075)*exp(-pow((q.y-hor)/120.,2.))*(.55+.45*noise(vec2(q.x*.003,1.)));o+=vec3(.05,.10,.14)*exp(-pow((q.y-hor)/300.,2.))*.5;",
    " float vl=fbm(vec2(q.x*.0025+q.y*.0032,q.y*.0035-q.x*.0016));o+=vec3(.055,.05,.10)*smoothstep(.45,.85,vl);",
    " if(q.y<hor){vec2 c=q-vec2(Z.x*.40,hor*.30);float r=length(c),a=atan(c.y,c.x);float paso=7.5;float k=floor(r/paso);for(int j=-1;j<=1;j++){float ki=k+float(j);for(int s=0;s<3;s++){float h=hash(vec2(ki,float(s)*7.3+1.));float h2=hash(vec2(ki*1.7,float(s)+4.));float a0=(h-.5)*6.2831;float rr=(ki+.2+.6*h2)*paso;float lar=expo*.42+1.6/max(r,8.);float d=mod(a-a0-t*.0015+6.2831,6.2831);float en=smoothstep(0.,.8/max(r,1.)*2.,d)*smoothstep(lar+1.4/max(r,8.),lar,d);float gr=abs(r-rr);float br=pow(hash(vec2(ki,float(s)*3.1+2.)),4.)*1.5+.10;vec3 cs=mix(vec3(1.,.80,.62),vec3(.68,.84,1.),h2);o+=cs*br*en*smoothstep(1.7,.2,gr)*mix(1.6,.85,expo)*smoothstep(hor,hor-170.,q.y);}}}",
    " float mo=hor-16.-34.*fbm(vec2(q.x*.0042,2.))-26.*fbm(vec2(q.x*.019,7.));float ar=smoothstep(.55,.75,fbm(vec2(q.x*.006+3.,1.)))*46.*fbm(vec2(q.x*.05,q.y*.05));",
    " if(q.y>mo-ar)o=mix(o,vec3(.004,.008,.016),smoothstep(mo-ar-2.,mo-ar+2.,q.y));",
    " if(q.y>hor-6.){float d=max(0.,q.y-hor+6.);float pr=d/(Z.y-hor);vec2 g=vec2((q.x-Z.x*.5)/(.25+pr*1.2),24./(pr+.10));float br=noise(vec2(q.x*(.50-.34*pr),q.y*.060+hash(floor(vec2(q.x*.12,1.)))*4.))*.6+noise(vec2(q.x*(1.0-.6*pr),q.y*.11))*.4;float ma=fbm(g*vec2(.012,.22)+3.);",
    "  float al=smoothstep(.38,.95,br)*(.45+.9*ma);vec3 L=vec3(0.),S=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float f=float(i);float k=exp(-f*f*.12);vec2 x=vec2(q.x+(noise(vec2(q.y*.22+f,q.x*.05))-.5)*26.,hor-d*1.75-10.+f*24.);vec2 u=vec2(x.x,Z.y-x.y)/Z;vec4 g4=texture(glo,u),t4=texture(tra,u,1.);L+=g4.rgb*g4.a*k;S+=t4.rgb*t4.a*k;w+=k;}L/=w;S/=w;vec4 am4=texture(glo,vec2(q.x,Z.y-hor+120.)/Z);vec3 amb=am4.rgb*am4.a;",
    "  o=vec3(.006,.014,.016)+vec3(.020,.045,.040)*al+(L*1.7+S*.95+amb*.28)*(.10+1.25*al);o*=1.-.35*pr;}",
    " vec4 gl4=texture(glo,uv);o+=gl4.rgb*gl4.a*(.26+.25*vl);",
    " vec2 v=uv-.5;o*=1.-dot(v,v)*.8;o+=(hash(p+fract(t)*9.)-.5)*.022;return vec4(o,1.);}"
  ].join("\n");

  function circ(x, y, r, a0) { return T.pCirculo(x, y, r, r, 56, a0); }
  function suaviza(p, n) { /* curva que pasa por los puntos */
    var o = [], N = p.length / 2, i, j; for (i = 0; i < N - 1; i++) { var a = Math.max(0, i - 1), b = i, c = i + 1, d = Math.min(N - 1, i + 2); for (j = 0; j < n; j++) { var t = j / n, t2 = t * t, t3 = t2 * t, f = function (k) { return 0.5 * (2 * p[b * 2 + k] + (p[c * 2 + k] - p[a * 2 + k]) * t + (2 * p[a * 2 + k] - 5 * p[b * 2 + k] + 4 * p[c * 2 + k] - p[d * 2 + k]) * t2 + (3 * p[b * 2 + k] - p[a * 2 + k] - 3 * p[c * 2 + k] + p[d * 2 + k]) * t3); }; o.push(f(0), f(1)); } } o.push(p[p.length - 2], p[p.length - 1]); return o;
  }
  /* bicicleta en unidades propias: centro 0,0; ruedas de 150 */
  var RT = [-235, 95], RD = [245, 95], PED = [-22, 100], AS = [-78, -112], DIR = [172, -122];
  var BICI = [
    [circ(RT[0], RT[1], 150, 1.2), 1], [circ(RT[0], RT[1], 24, 0), 1],
    [T.subdividir([RT[0], RT[1], AS[0], AS[1], PED[0], PED[1], RT[0], RT[1]], 14), 0],
    [T.subdividir([PED[0], PED[1], DIR[0] + 6, DIR[1] + 26, AS[0] + 10, AS[1] + 26], 14), 0],
    [suaviza([AS[0], AS[1], -92, -158, -140, -168, -96, -182, -34, -172, -88, -158], 8), 1],
    [suaviza([RD[0], RD[1], 214, 0, 184, -88, 164, -156, 176, -184, 236, -196, 262, -160, 232, -136], 9), 0],
    [circ(PED[0], PED[1], 40, 2), 1], [T.subdividir([-62, 146, -22, 100, 18, 54], 12), 1],
    [circ(RD[0], RD[1], 150, 2.2), 1], [circ(RD[0], RD[1], 24, 0), 1]
  ];
  var LT = 0, LARGOS = BICI.map(function (b) { var l = T.largo(b[0]); LT += l; return l; });

  /* trazo de linterna: haz de hilos que se abren y se juntan */
  function trazo(g, p, k, col, an, sem, solo) {
    if (k <= 0) return null; var N = p.length / 2, hasta = k * (N - 1), h, i, fin = null; g.save(); g.globalCompositeOperation = "lighter"; g.lineCap = "round"; g.lineJoin = "round";
    var hilos = solo ? 3 : 7;
    for (h = 0; h < hilos; h++) {
      var u = h / (hilos - 1) - 0.5; g.beginPath();
      for (i = 0; i <= Math.ceil(hasta); i++) { var ii = Math.min(i, hasta), a = Math.floor(ii), f = ii - a, b = Math.min(N - 1, a + 1), x = T.lerp(p[a * 2], p[b * 2], f), y = T.lerp(p[a * 2 + 1], p[b * 2 + 1], f), pa = Math.max(0, a - 1), dx = p[b * 2] - p[pa * 2], dy = p[b * 2 + 1] - p[pa * 2 + 1], l = Math.hypot(dx, dy) || 1, ab = an * u * 1.7 * (0.45 + 1.1 * T.ruido(i * 0.13, sem)) + (T.ruido(i * 0.22, h * 3 + sem) - 0.5) * 6; x -= dy / l * ab; y += dx / l * ab; i ? g.lineTo(x, y) : g.moveTo(x, y); if (h === (hilos >> 1)) fin = [x, y]; }
      g.strokeStyle = h === hilos >> 1 ? T.alfa(T.mezcla(col, "#ffffff", 0.8), 0.9) : T.alfa(h % 2 ? col : T.mezcla(col, h > 3 ? "#7a5cff" : "#ffffff", 0.3), 0.42 + 0.3 * T.azar(h + sem)); g.lineWidth = h === hilos >> 1 ? an * 0.17 : an * (0.07 + 0.07 * T.azar(h * 3 + sem)); g.stroke();
    }
    if (T.trazar(g, p, k)) { g.strokeStyle = T.alfa(col, 0.10); g.lineWidth = an * 1.9; g.stroke(); }
    g.restore(); return fin;
  }

  /* figura humana movida: sólo recibe la luz que ella misma lleva */
  function fantasma(c, x, piso, s, mx, my, a, col) {
    if (a <= 0) return; c.save(); c.globalAlpha = a; c.translate(x, piso); c.scale(s, s); mx = (mx - x) / s; my = (my - piso) / s; c.lineCap = "round"; c.lineJoin = "round";
    var lu = T.rad(c, mx, my, 20, 620, [T.mezcla("#16283c", col, 0.55), "#1c3148", "#0c1726"]), hx = 0, hy = -430, dx = mx - hx - 42, dy = my - hy, l = Math.hypot(dx, dy), L = Math.min(l, 268), cx1 = hx + 42 + dx * 0.5 / l * L + dy / l * 40, cy1 = hy + dy * 0.5 / l * L + 34;
    T.F(c, function (k) { k.moveTo(-62, -440); k.bezierCurveTo(-30, -468, 40, -468, 66, -438); k.bezierCurveTo(82, -360, 62, -290, 56, -214); k.bezierCurveTo(60, -130, 50, -60, 46, -4); k.lineTo(6, -4); k.lineTo(0, -178); k.lineTo(-14, -4); k.lineTo(-54, -4); k.bezierCurveTo(-60, -90, -66, -150, -58, -214); k.bezierCurveTo(-70, -300, -84, -370, -62, -440); }, lu);
    T.L(c, [-54, -424, -92, -340, -78, -250], lu, 34); T.L(c, [hx + 48, hy + 10, cx1, cy1, hx + 42 + dx / l * L, hy + dy / l * L], lu, 32); T.F(c, T.E(0, -512, 38, 46), lu); T.F(c, T.R(-20, -478, 40, 40, 10), lu); T.F(c, function (k) { k.moveTo(-41, -508); k.bezierCurveTo(-48, -572, 48, -572, 41, -508); k.bezierCurveTo(30, -530, -24, -536, -41, -508); }, "#0a1422"); c.restore();
  }

  function camara(c, x, y, s, seg, col, disp) { /* cámara sobre trípode, vista de atrás con la cuenta en la pantalla */
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = "round"; var met = T.lin(c, -20, 0, 20, 0, ["#2b3646", "#0b1019", "#1a2331"]);
    [[-30, 190, -260, 900], [30, 190, 270, 900], [0, 190, 26, 900]].forEach(function (p) { T.L(c, p, "#05080e", 34); T.L(c, [p[0] - 7, p[1], p[2] - 7, p[3]], "rgba(110,150,190,.35)", 4); T.F(c, T.C((p[0] + p[2]) / 2, (p[1] + p[3]) / 2, 25), "#0d141f"); }); T.F(c, T.R(-46, 120, 92, 90, 12), met); T.F(c, T.R(-90, 104, 180, 26, 8), "#111a26"); T.L(c, [80, 128, 230, 190], "#0b111b", 20);
    T.F(c, T.P([-78, -132, -54, -186, 54, -186, 78, -132]), "#0c121c"); T.F(c, T.R(-210, -138, 420, 246, 34), T.lin(c, 0, -138, 0, 108, ["#243144", "#0e1622", "#070b12"])); T.S(c, function (k) { k.moveTo(-190, -136); k.lineTo(-80, -136); k.lineTo(-54, -185); k.lineTo(54, -185); k.lineTo(80, -136); k.lineTo(190, -136); }, "rgba(140,190,230,.55)", 3);
    T.F(c, T.R(146, -156, 46, 22, 8), "#1a2636"); T.F(c, T.R(-44, -172, 88, 42, 8), "#02040a"); T.F(c, T.R(-184, -112, 268, 194, 10), "#02050b"); T.F(c, T.R(-176, -104, 252, 178, 6), T.lin(c, 0, -104, 0, 74, ["#0b1d3a", "#132f4f", "#0a1524"]));
    /* cuenta de segundos */
    T.S(c, T.C(-50, -15, 70), "rgba(255,255,255,.16)", 10); T.S(c, function (k) { k.arc(-50, -15, 70, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, seg / 30)); }, col, 10); T.tipo(c, 62, FN, 600); c.fillStyle = "#f4fbff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(Math.floor(seg)), -50, -20); T.tipo(c, 30, FN, 600); c.fillText("seg", -50, 24);
    T.F(c, T.C(140, -60, 34), "#0a111c"); T.S(c, T.C(140, -60, 34), "rgba(140,190,230,.3)", 3); T.F(c, T.C(140, -60, 13), "#152132"); [20, 52].forEach(function (d) { T.F(c, T.C(140, d, 12), "#152132"); }); T.F(c, T.C(188, -112, 6), Math.floor(disp * 2) % 2 ? "#ff3d3d" : "#5a1414"); c.restore();
  }

  MybMotor.registrar("pintar-luz", {
    fuentes: [FT, FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, cel = e.ac("#49e6ff"), ros = "#ff6ad5", hor = v ? 1010 : q ? 590 : 590;
      var g = T.tela("pl-luz", W * e.px * 0.8, H * e.px * 0.8), k = g.getContext("2d"); g.vivo = true; k.scale(g.width / W, g.height / H);
      var seg = i === 0 ? 0 : Math.min(30, e.desde(1) / 9.2 * 30), expo = i === 0 ? 0 : seg / 30, S = v ? 0.99 : q ? 0.9 : 1.0, bx = v ? W / 2 - 6 : W / 2, by = hor - 252 * S, piso = hor + 34;
      /* dibujo en el aire */
      var av = T.clamp((e.desde(2) - 0.45) / 3.0), lin = i >= 2 ? av * LT : 0, punta = null, nw, ZS = S * e.px * 0.8, uno = function (x, j) { trazo(x, BICI[j][0], 1, BICI[j][1] ? ros : cel, BICI[j][1] ? 11 : 14, j * 7.7); }, hechos = 0, su = 0;
      /* los trazos terminados quedan grabados juntos en una sola placa */
      while (hechos < BICI.length && lin > 0 && su + LARGOS[hechos] <= lin) { su += LARGOS[hechos]; hechos++; }
      var placa = function (n) { return T.hacer("pl-placa" + n + cel + ZS, 900 * ZS, 520 * ZS, function (x) { x.globalCompositeOperation = "lighter"; if (n > 1) x.drawImage(placa(n - 1), 0, 0); x.scale(ZS, ZS); x.translate(450, 220); uno(x, n - 1); }); };
      k.save(); k.translate(bx, by); k.scale(S, S); if (hechos) { k.save(); k.globalCompositeOperation = "lighter"; k.drawImage(placa(hechos), -450, -220, 900, 520); k.restore(); } BICI.forEach(function (b, j) { var f = T.clamp(lin / LARGOS[j]); if (lin > 0) { if (f >= 1) { /* trazo terminado: ya quedó grabado en la foto */
          var u = b[0].length; nw = [b[0][u - 2], b[0][u - 1]];
        } else nw = trazo(k, b[0], f, b[1] ? ros : cel, b[1] ? 11 : 14, j * 7.7); if (nw && f < 1 || (j === BICI.length - 1 && f >= 1)) punta = nw; } lin -= LARGOS[j]; });
      if (i >= 2) [[RT, 0], [RD, 8]].forEach(function (r) { var f = T.clamp((av * BICI.length - r[1] - 0.9) * 2); if (f > 0) for (var j = 0; j < 9; j++) { var a = j * TAU / 9 + 0.3; T.trazar(k, [r[0][0] + Math.cos(a) * 26, r[0][1] + Math.sin(a) * 26, r[0][0] + Math.cos(a) * 142, r[0][1] + Math.sin(a) * 142], f); k.strokeStyle = T.alfa(ros, 0.35); k.lineWidth = 2; k.stroke(); } }); k.restore();
      if (punta) punta = [bx + punta[0] * S, by + punta[1] * S];
      var viva = i === 2 ? 1 : i === 3 ? 1 - T.suave(e.kl(3, 0.5, 0.5)) : 0; if (i === 3 && punta) punta = [punta[0] + e.desde(3) * 60, punta[1] + e.desde(3) * 30];
      if (i === 2 && !punta) punta = [bx + BICI[0][0][0] * S - 60 * (1 - T.suave(e.desde(2) / 0.45)), by + BICI[0][0][1] * S];
      if (punta && viva > 0) { k.save(); k.globalCompositeOperation = "lighter"; k.globalAlpha = viva; T.F(k, T.C(punta[0], punta[1], 58), T.rad(k, punta[0], punta[1], 0, 58, ["#fff", T.alfa(cel, 0.7), T.alfa(cel, 0)])); for (var r = 0; r < 6; r++) { var a = r * TAU / 6 + 0.26; T.L(k, [punta[0], punta[1], punta[0] + Math.cos(a) * 64, punta[1] + Math.sin(a) * 64], "rgba(255,255,255,.55)", 2.2); } k.restore(); }
      /* título escrito con la linterna */
      if (i === 0) {
        var o = { x: W / 2, y: v ? 520 : q ? 300 : 300, w: v ? 800 : q ? 820 : 1360, h: v ? 560 : 420, max: v ? 230 : q ? 190 : 250, fuente: FT, peso: 400, inter: 0.94 }, kk = T.clamp((e.lt - 0.1) / 1.2), B = T.frase(k, e.titulo, Object.assign({ sinDibujar: true }, o)), nl = B.lineas.length;
        var esc = function (col, ancho) { B.lineas.forEach(function (l, j) { T.tipo(k, B.tam, FT, 400); var w = k.measureText(l).width, x0 = W / 2 - w / 2, yy = B.y + B.h / nl * (j + 0.5), f = T.clamp(kk * nl - j), xx = x0 - 40 + (w + 80) * f; if (f <= 0) return; k.save(); k.beginPath(); k.rect(0, yy - B.tam, xx, B.tam * 2); k.clip(); k.textAlign = "left"; k.textBaseline = "middle"; if (ancho) { k.lineWidth = ancho; k.lineJoin = "round"; k.strokeStyle = col; k.strokeText(l, x0, yy); } else { k.fillStyle = col; k.fillText(l, x0, yy); } k.restore(); if (!ancho && f < 1) T.F(k, T.C(xx, yy + Math.sin(t * 14) * B.tam * 0.24, 60), T.rad(k, xx, yy + Math.sin(t * 14) * B.tam * 0.24, 0, 60, ["#fff", T.alfa(cel, 0.7), T.alfa(cel, 0)])); }); };
        k.globalCompositeOperation = "lighter"; esc(T.alfa(cel, 0.24), 12); esc(T.alfa(cel, 0.6), 4); esc(T.mezcla(cel, "#ffffff", 0.72)); k.globalCompositeOperation = "source-over";
      }
      /* luz derramada */
      var ms = [], p = g, j; for (j = 0; j < 7; j++) { var m = T.tela("pl-g" + j, Math.max(4, g.width >> (j + 1)), Math.max(4, g.height >> (j + 1))); m.getContext("2d").drawImage(p, 0, 0, m.width, m.height); ms.push(m); p = m; }
      for (j = 6; j > 0; j--) { var km = ms[j - 1].getContext("2d"); km.globalCompositeOperation = "lighter"; km.globalAlpha = 0.8; km.drawImage(ms[j], 0, 0, ms[j - 1].width, ms[j - 1].height); }
      var glo = ms[2], tra = ms[1]; glo.vivo = tra.vivo = true;
      T.sombreador(c, "pintarluz", NOCHE, { t: t, Z: [W, H], expo: expo, hor: hor, glo: glo, tra: tra }, 0, 0, W, H, 1150);
      /* quien dibuja: se mueve, así que queda en varias copias flojas */
      if (viva > 0 && punta) for (j = 4; j >= 0; j--) { var at = Math.max(0, av - j * 0.022), xg = bx + (T.lerp(-250, 300, T.suave(at)) + Math.sin(at * 20) * 50) * S * 0.8, xm = Math.max(punta[0] - 210, Math.min(punta[0] + 60, xg)); fantasma(c, xm - (j * 7), piso, v ? 1.0 : q ? 0.78 : 0.86, punta[0], punta[1], (j ? 0.13 : 0.62) * viva * T.clamp(e.desde(2) * 2.5), cel); }
      k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "lighter"; k.globalAlpha = 0.34; k.drawImage(ms[0], 0, 0, g.width, g.height); c.save(); c.globalCompositeOperation = "lighter"; c.drawImage(g, 0, 0, W, H); c.restore();
      /* el pasto se apaga abajo, donde va la frase */
      if (i > 0) { var yy0 = v ? 1090 : q ? 660 : 670; c.fillStyle = T.lin(c, 0, yy0, 0, yy0 + (v ? 130 : 90), ["rgba(3,6,12,0)", "rgba(3,6,12,.72)"]); c.fillRect(0, yy0, W, H - yy0); }
      /* cámara en primer plano */
      var cam = T.suave(e.kl(1, 0.9)) * (1 - T.suave(e.kl(2, 0.8))); if (i === 1 || (i === 2 && cam > 0)) camara(c, v ? W * 0.5 : q ? W * 0.5 : W * 0.5, (v ? 760 : q ? 420 : 410) + (1 - cam) * H * 0.9, v ? 1.35 : q ? 1.0 : 1.08, seg, cel, t);
      if (i >= 2) { /* la cuenta sigue, chica */ var a2 = e.k(2, 0.6, 0.5), rx = v ? W - 105 : W - 110, ry2 = v ? 340 : q ? 170 : 110; c.save(); c.globalAlpha = a2; T.S(c, T.C(rx, ry2, 44), "rgba(255,255,255,.2)", 7); T.S(c, function (k) { k.arc(rx, ry2, 44, -Math.PI / 2, -Math.PI / 2 + TAU * expo); }, cel, 7); T.tipo(c, 40, FN, 600); c.fillStyle = "#f4fbff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(Math.floor(seg)), rx, ry2 + 2); c.restore(); }
      if (i > 0) {
        var zt = e.zTitulo, z2 = e.zTexto, som = function () { c.shadowColor = "rgba(0,4,14,.9)"; c.shadowBlur = 16; };
        c.save(); som(); T.frase(c, e.titulo, { x: zt.x, y: zt.y - (v ? 6 : 8), w: v ? zt.w : q ? 620 : zt.w * 0.8, h: v ? 120 : 80, max: v ? 88 : 80, fuente: FT, peso: 400, color: "#f4fbff", borde: [T.mezcla(cel, "#ffffff", 0.35), 3.2] }); c.restore();
        var of = { x: z2.x, y: z2.y + (v ? 20 : 14), w: z2.w, h: z2.h, max: v ? 76 : 70, fuente: FN, peso: 600, inter: 1.12, color: "#f4fbff" }; c.save(); som(); T.frase(c, e.txt, Object.assign({}, of, { letra: function (c, l, x, y, n) { var a = T.clamp(e.lt * 26 - n - 2, 0, 6) / 6; if (a <= 0) return; c.globalAlpha = a; c.fillStyle = a < 1 ? cel : "#f4fbff"; c.fillText(l, x, y); } })); c.restore();
      }
    }
  });
})();
