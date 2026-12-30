/* Acuarela · ¿Cómo nace una mariposa? */
(function () {
  var T = MybMotor.T, FN = "Caveat", ESC = 0.8;

  /* pigmento sobre papel: el borde junta color, el grano lo parte y el agua lo corre */
  var AGUA = [
    "uniform sampler2D S;uniform float z,moja;",
    "vec4 pinta(vec2 p){vec2 q=p/z;",
    " float pap=noise(q*.42)*.5+noise(q*.95+7.)*.32+noise(q*.19+3.)*.18;",
    " vec2 w=(vec2(fbm(q*.011+3.),fbm(q*.011+41.))-.5)*(13.+moja*150.)+(vec2(noise(q*.05),noise(q*.05+9.))-.5)*(8.+moja*50.)+(vec2(noise(q*.28),noise(q*.28+5.))-.5)*2.8;",
    " vec3 a=texture(S,(p+w*z)/R).rgb;",
    " vec3 b=textureLod(S,(p+w*z)/R,3.6).rgb;",
    " float da=1.-min(a.r,min(a.g,a.b)),db=1.-min(b.r,min(b.g,b.b));",
    " float borde=clamp((da-db)*3.4,0.,1.);",
    " float nube=fbm(q*.0075+11.),flor=1.-smoothstep(.0,.035,abs(fbm(q*.0062+23.)-.52));",
    " float osc=smoothstep(.45,.95,da),lava=fbm(q*.0032+31.);float den=(.12+nube*1.0+lava*.75)*(1.-osc*.3)+borde*1.5+flor*.3+(pap-.5)*(1.3-osc*.5);",
    " a=mix(a,b,moja*.75);",
    " vec3 o=pow(max(a,vec3(.03)),vec3(max(den,.12)*(1.-moja*.45)));",
    " float re=noise(q*.42+.3)-noise(q*.42-.3)+(noise(q*.95+.35)-noise(q*.95-.35))*.6;",
    " vec3 h=vec3(.972,.948,.893)*(1.+re*.055)*(.985+.03*fbm(q*.004));",
    " return vec4(h*o,1.);}"
  ].join("\n");

  /* curva([x,y, c1,c1, c2,c2, x,y …]) → puntos sueltos */
  function curva(b, n) {
    var o = [b[0], b[1]]; n = n || 12;
    for (var i = 2; i < b.length; i += 6) {
      var x = o[o.length - 2], y = o[o.length - 1];
      for (var j = 1; j <= n; j++) { var t = j / n, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; o.push(A * x + B * b[i] + C * b[i + 2] + D * b[i + 4], A * y + B * b[i + 1] + C * b[i + 3] + D * b[i + 5]); }
    }
    return o;
  }
  function espejo(p) { return p.map(function (v, i) { return i % 2 ? v : -v; }); }
  var ALA1 = curva([8, -34, 50, -160, 190, -268, 300, -246, 322, -205, 282, -122, 226, -66, 180, -24, 80, -4, 10, 2]);
  var ALA2 = curva([8, -6, 96, -14, 206, -4, 232, 62, 240, 132, 176, 196, 112, 186, 62, 168, 24, 92, 8, 26]);
  var NERV = [[10, -24, 90, -110, 180, -190, 268, -232], [14, -20, 110, -90, 200, -150, 288, -172], [16, -16, 110, -60, 190, -90, 252, -104], [16, -8, 90, -30, 160, -40, 214, -52], [60, -86, 90, -80, 120, -66, 130, -46],
    [14, 4, 90, 10, 170, 20, 226, 44], [14, 10, 80, 40, 150, 70, 224, 112], [12, 16, 60, 60, 110, 110, 178, 168], [10, 20, 36, 80, 60, 120, 112, 180]];
  var CRIS = curva([0, -150, 34, -140, 40, -118, 44, -96, 74, -72, 82, -20, 76, 30, 68, 92, 34, 138, 6, 158, -22, 146, -58, 96, -70, 34, -82, -20, -74, -76, -44, -96, -40, -120, -30, -142, 0, -150]);
  var HOJA = { arriba: curva([-385, 66, -260, -120, 40, -230, 330, -66], 26), abajo: curva([330, -66, 240, 120, -120, 230, -385, 66], 26) };
  function nervio(x) { return 66 - 132 * T.suave((x + 385) / 715) + Math.sin((x + 385) / 230) * 16; }

  function reserva(k, p) { k.globalCompositeOperation = "source-over"; T.F(k, T.P(p), "#fff"); k.globalCompositeOperation = "multiply"; }
  function mancha(k, p, color, a) { k.globalAlpha = a === undefined ? 1 : a; T.F(k, T.P(p), color); k.globalAlpha = 1; }
  function charco(k, x, y, rx, ry, color, s, v, a) {
    if (v <= 0) return; var p = [];
    for (var i = 0; i < 40; i++) { var b = (i / 40) * T.TAU, f = 0.62 + 0.62 * T.fbm(Math.cos(b) * 1.7 + s, Math.sin(b) * 1.7 + s * 2, 3); p.push(x + Math.cos(b) * rx * f * v, y + Math.sin(b) * ry * f * v); }
    mancha(k, p, color, a);
  }
  function hasta(k, x, y, r, s, fn) {
    if (r <= 0) return; k.save(); k.beginPath();
    for (var i = 0; i < 44; i++) { var b = (i / 44) * T.TAU, f = r * (0.72 + 0.56 * T.fbm(Math.cos(b) * 2.2 + s, Math.sin(b) * 2.2 + s, 3)); k[i ? "lineTo" : "moveTo"](x + Math.cos(b) * f, y + Math.sin(b) * f); }
    k.closePath(); k.clip(); fn(); k.restore();
  }

  function ala(k, p, dos, naranja, llega) {
    hasta(k, 0, 0, llega, dos ? 4 : 1, function () {
      reserva(k, p);
      k.save(); k.beginPath(); T.P(p)(k); k.clip();
      k.fillStyle = T.rad(k, 20, 0, 10, dos ? 230 : 330, ["#ffd25a", T.mezcla("#ffb43a", naranja, 0.35), naranja, T.mezcla(naranja, "#a3271d", 0.4)]); k.fillRect(-10, -300, 360, 520);
      T.F(k, T.E(dos ? 120 : 190, dos ? 60 : -150, 90, 40, dos ? 0.6 : -0.7), "rgba(255,190,90,.55)");
      T.S(k, T.P(p), "#3b2820", dos ? 40 : 46);
      k.globalCompositeOperation = "source-over";
      for (var i = 0; i < p.length; i += 4) { var x = p[i], y = p[i + 1]; if (Math.hypot(x, y) < 120) continue; T.F(k, T.C(x * 0.965, y * 0.965 + (dos ? -3 : 4), 4.6), "#fffaf0"); if (i % 8) T.F(k, T.C(x * 0.925, y * 0.925 + (dos ? -6 : 6), 3), "#fffaf0"); }
      k.restore();
    });
  }
  function mariposa(k, abre, llega, naranja) {
    [1, -1].forEach(function (l) {
      k.save(); k.scale(l * abre, 1); ala(k, ALA2, true, naranja, llega * 0.86); ala(k, ALA1, false, naranja, llega);
      k.lineCap = "round"; NERV.forEach(function (n) { hasta(k, 0, 0, llega, 7, function () { T.L(k, n, "#3b2820", 5.5); }); });
      k.restore();
    });
    T.F(k, T.E(0, -30, 13, 34), "#3b2820"); T.F(k, T.E(0, 42, 10, 56), "#4a3426"); T.F(k, T.C(0, -72, 13), "#3b2820");
    T.F(k, T.E(-3, 20, 3, 24), "#8a6a50");
  }
  function lapizMariposa(L, abre, v) {
    [1, -1].forEach(function (l) { var f = function (p) { return p.map(function (q, i) { return i % 2 ? q : q * l * abre; }); }; L(f(ALA1), v, 3 + l); L(f(ALA2), v, 8 + l); NERV.forEach(function (n, i) { L(f(curva([n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7]], 6)), v * 1.4 - 0.4, 20 + i); }); L(curva([l * 4, -82, l * 14, -120, l * 34, -140, l * 58, -150], 8), v, 40 + l); });
    L(T.pCirculo(0, -72, 13, 13, 16), v, 50); L(T.pCirculo(0, -30, 14, 35, 20), v, 51); L(T.pCirculo(0, 42, 11, 57, 20), v, 52);
  }

  function mordida(v) { return T.lerp(-330, 95, v); }
  function hoja(k, v, sale) {
    var fx = mordida(v);
    k.save();
    k.beginPath(); k.rect(fx + 26, -400, 1200, 800);
    /* borde comido: medias lunas arriba y abajo del nervio */
    for (var i = 0; i < 9; i++) { var y = -230 + i * 52, r = 36 + T.azar(i) * 14; k.moveTo(fx + 26 + r, y); }
    k.clip();
    for (i = 0; i < 9; i++) { y = -230 + i * 52; r = 34 + T.azar(i + Math.floor(v * 7 + i * 0.4)) * 34; if (Math.abs(y - nervio(fx)) < 12) continue; k.beginPath(); k.rect(-900, -500, 2400, 1000); T.C(fx + 14 + (T.azar(i * 3 + Math.floor(v * 7 + i * 0.4)) - 0.3) * 40, y, r)(k); k.clip("evenodd"); }
    hasta(k, 330, -66, sale * 860, 3, function () {
      var p = HOJA.arriba.concat(HOJA.abajo); reserva(k, p); k.beginPath(); T.P(p)(k); k.clip();
      mancha(k, p, T.lin(k, -380, -100, 330, 120, ["#b9cf62", "#86b257", "#4f8f58"]));
      k.save(); k.beginPath(); T.P(HOJA.abajo.concat(curva([-385, 66, -160, 30, 120, -60, 330, -66], 10)))(k); k.clip(); k.fillStyle = "rgba(70,130,90,.45)"; k.fillRect(-400, -300, 800, 600); k.restore();
      for (var j = 0; j < 9; j++) { var x = -290 + j * 66, y0 = nervio(x); T.L(k, [x, y0, x + 10, y0 - 60, x - 44, y0 - 130], "rgba(50,110,70,.5)", 4); T.L(k, [x, y0, x - 6, y0 + 60, x - 60, y0 + 110], "rgba(50,110,70,.5)", 4); }
          });
    k.restore();
    k.lineCap = "round"; k.beginPath(); for (i = 0; i <= 24; i++) { x = T.lerp(-385, 330, i / 24); if (T.clamp(sale * 1.4 - (24 - i) / 40) <= 0.2) continue; k.lineTo(x, nervio(x)); } k.strokeStyle = "#5f8a4a"; k.lineWidth = 9; k.stroke();
    T.L(k, [330, -66, 400, -100, 440, -190, 470, -268], "#6d7f45", 12);
  }
  function oruga(k, v, t, g) {
    var fx = mordida(v), n = 10, r = 31 * g, paso = r * 0.98, seg = [];
    for (var i = n - 1; i >= 0; i--) { var x = fx - 4 - i * paso + Math.sin(t * 5 - i * 0.7) * 3, y = nervio(x) - r * 0.95 - Math.max(0, Math.sin(t * 4.2 - i * 0.75)) * 7 * g; seg.push([x, y, i]); }
    seg.forEach(function (s) { /* patas */ if (s[2] % 2 || s[2] < 3) T.L(k, [s[0] - 3, s[1] + r * 0.6, s[0] - 5, nervio(s[0]) - 2], "#3b2820", 7 * g); });
    k.globalCompositeOperation = "source-over";
    seg.forEach(function (s) { T.F(k, T.E(s[0], s[1], r * 0.8, r), "#fffdf4"); });
    k.globalCompositeOperation = "multiply";
    seg.forEach(function (s) {
      k.save(); k.beginPath(); T.E(s[0], s[1], r * 0.8, r)(k); k.clip();
      T.F(k, T.R(s[0] - r * 0.62, s[1] - r, r * 0.5, r * 2), "#f7cf3f"); T.F(k, T.R(s[0] + r * 0.05, s[1] - r, r * 0.42, r * 2), "#3a2a24");
      T.F(k, T.E(s[0], s[1] + r * 0.85, r, r * 0.6), "rgba(150,120,140,.45)"); k.restore();
    });
    var c = seg[n - 1], a = Math.sin(t * 13) * 0.14, hx = c[0] + r * 1.1, hy = c[1] + r * 0.1;
    k.save(); k.translate(hx, hy); k.rotate(a + 0.25); k.globalCompositeOperation = "source-over"; T.F(k, T.E(0, 0, r * 0.74, r * 0.82), "#fffdf4"); k.globalCompositeOperation = "multiply";
    T.F(k, T.E(0, 0, r * 0.74, r * 0.82), "#f7d65a"); T.F(k, T.R(-r * 0.2, -r * 0.8, r * 0.18, r * 1.5), "#3a2a24"); T.F(k, T.R(r * 0.3, -r * 0.7, r * 0.16, r * 1.1), "#3a2a24"); T.F(k, T.C(r * 0.2, -r * 0.05, r * 0.13), "#1d1410");
    T.L(k, [-r * 0.1, -r * 0.7, r * 0.1, -r * 1.5, r * 0.75 + Math.sin(t * 6) * 4, -r * 1.9], "#3a2a24", 6 * g); T.L(k, [r * 0.2, -r * 0.7, r * 0.5, -r * 1.3, r * 1.2, -r * 1.5 + Math.sin(t * 7) * 4], "#3a2a24", 6 * g); k.restore();
    /* migas */
    for (i = 0; i < 6; i++) { var f = (t * 1.5 + i / 6) % 1; T.F(k, T.C(hx + 14 + T.azar(i) * 26, hy + 10 + f * f * 150, 5 * (1 - f * 0.5)), "rgba(90,150,80," + (1 - f) + ")"); }
    return { x: hx, y: hy, r: r, seg: seg };
  }
  function rama(k) {
    k.lineCap = "round";
    var p = curva([-1300, -262, -900, -300, -500, -226, -100, -262, 250, -296, 700, -238, 1300, -300], 20), b = [];
    for (var i = p.length - 2; i >= 0; i -= 2) b.push(p[i], p[i + 1] + 26 + T.azar(i) * 5);
    mancha(k, p.concat(b), "#9a7352"); T.L(k, [-1300, -248, -300, -230, 300, -266, 1300, -286], "rgba(74,52,38,.45)", 9);
    [[-420, -250, -1, "#7fae5a"], [-250, -248, 1, "#9cc062"], [290, -262, 1, "#6fa35c"], [470, -256, -1, "#a9c666"], [610, -262, 1, "#7fae5a"]].forEach(function (h) { k.save(); k.translate(h[0], h[1] + (h[2] > 0 ? 20 : 4)); k.rotate(h[2] > 0 ? 2.5 : 0.5); mancha(k, curva([0, 0, 34, -40, 30, -100, 0, -140, -34, -100, -32, -40, 0, 0], 8), h[3]); T.L(k, [0, 0, 4, -60, 0, -124], "rgba(50,100,60,.5)", 3); k.restore(); });
  }
  function crisalida(k, clara, vacia, t, naranja) {
    T.L(k, [0, -238, 0, -150], "#4a3426", 8);
    if (!vacia) reserva(k, CRIS); k.save(); k.beginPath(); T.P(CRIS)(k); k.clip();
    k.fillStyle = T.lin(k, -80, 0, 80, 0, [T.mezcla("#7cc08a", "#efe6d2", Math.max(clara * 0.72, vacia)), T.mezcla("#bfe39a", "#fbf6ea", clara), T.mezcla("#5fae86", "#dccfb4", Math.max(clara * 0.7, vacia))]); k.fillRect(-100, -170, 200, 340);
    if (clara > 0 && vacia < 1) {
      k.globalAlpha = clara * (1 - vacia);
      T.F(k, T.P(curva([-52, -60, -10, -70, 40, -40, 58, 10, 50, 70, 20, 120, 0, 140, -8, 90, -40, 10, -52, -60], 8)), naranja); T.L(k, [-40, -50, 20, 0, 6, 130], "#3b2820", 6); T.L(k, [-10, -58, 44, -10, 24, 110], "#3b2820", 5); T.L(k, [20, -50, 56, 0, 44, 70], "#3b2820", 5);
      T.F(k, T.E(-40, 40, 20, 84, 0.12), "#3b2820"); T.F(k, T.E(4, -96, 30, 26), "#3b2820"); T.S(k, T.P(curva([-52, -60, -10, -70, 40, -40, 58, 10, 50, 70, 20, 120, 0, 140, -8, 90, -40, 10, -52, -60], 8)), "#3b2820", 9); k.globalAlpha = 1;
    }
    k.restore();
    k.globalAlpha = 1 - vacia; for (var i = 0; i < 8; i++) T.F(k, T.E(-58 + i * 16.5, -84 + Math.sin((i / 7) * Math.PI) * 9, 5, 4), "#c98a12"); k.globalAlpha = 1;
  }
  function colgada(k, t, v) { /* la oruga en forma de J antes de encerrarse */
    var r = 27; k.globalAlpha = 1 - v;
    T.L(k, [0, -238, 0, -196], "#4a3426", 7);
    for (var i = 0; i < 10; i++) { var a = i / 9, x = a < 0.55 ? Math.sin(t * 2) * 4 * a : -Math.sin((a - 0.55) * 3.4) * 74, y = a < 0.72 ? -180 + a * 330 : 58 - (a - 0.72) * 120; k.globalCompositeOperation = "source-over"; T.F(k, T.E(x, y, r, r * 0.82), "#fffdf4"); k.globalCompositeOperation = "multiply"; k.save(); k.beginPath(); T.E(x, y, r, r * 0.82)(k); k.clip(); T.F(k, T.R(x - 40, y - 4, 80, 11), "#3a2a24"); T.F(k, T.R(x - 40, y + 9, 80, 12), "#f7cf3f"); k.restore(); }
    k.globalAlpha = 1;
  }

  MybMotor.registrar("acuarela", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var t = e.t, z = e.zDibujo, tinta = "#3a2a4a", nar = e.ac("#e4572e");
      var S = T.tela("acuarela-s", e.W * ESC, e.H * ESC), k = S.getContext("2d"); S.vivo = true;
      k.setTransform(ESC, 0, 0, ESC, 0, 0); k.fillStyle = "#fff"; k.fillRect(0, 0, e.W, e.H); k.globalCompositeOperation = "multiply";
      var cx = z.x + z.w / 2, cy = z.y + z.h / 2, s = Math.min(z.w / 800, z.h / 575);
      var i = e.i, corre = i > 0 && i < 3 ? 1 - T.suave(e.lt / 0.75) : i === 3 ? 0 : 0; /* el agua corre lo pintado al cambiar */
      var fin = i < 2 && i !== 1 ? T.suave((e.lt - e.dur + 0.45) / 0.45) : i === 1 ? T.suave((e.lt - e.dur + 0.45) / 0.45) : 0;
      var moja = Math.max(corre, fin), ly = [], g = 1;
      function lapiz(ox, oy, es, fn) { ly.push([ox, oy, es, fn]); }

      if (i === 0) {
        var bx = e.vertical ? 450 : e.cuadrado ? 450 : 1180, by = e.vertical ? 960 : e.cuadrado ? 560 : 470, be = e.vertical ? 1.25 : e.cuadrado ? 0.95 : 1.28, ab = 0.94 + Math.sin(t * 1.8) * 0.06, pi = T.sal((e.lt - 0.15) / 1.25);
        charco(k, bx - 60, by - 60, 560 * be, 420 * be, "#a5cfe2", 2.2, T.sal((e.lt + 0.25) / 1.1), 0.85); charco(k, bx + 330 * be, by + 260 * be, 250 * be, 170 * be, "#f6d692", 6.1, T.sal((e.lt - 0.05) / 1.1), 0.7); charco(k, bx - 400 * be, by + 250 * be, 170 * be, 120 * be, "#c6dca6", 9.3, T.sal((e.lt - 0.1) / 1), 0.8);
        for (var q = 0; q < 16; q++) T.F(k, T.C(bx + (T.azar(q) - 0.5) * 1000 * be, by + (T.azar(q + 40) - 0.5) * 760 * be, (3 + T.azar(q + 9) * 10) * T.sal((e.lt - 0.4 - q * 0.03) / 0.3)), ["#e8873f", "#7db4d0", "#8fb876"][q % 3]);
        k.save(); k.translate(bx, by); k.rotate(-0.12 + Math.sin(t) * 0.015); k.scale(be, be); mariposa(k, ab, pi * 470, nar); k.restore();
        lapiz(bx, by, be, function (L) { c.rotate(-0.12 + Math.sin(t) * 0.015); lapizMariposa(L, ab, T.clamp((e.lt + 0.35) / 0.9)); });
      } else if (i === 1) {
        var v = T.clamp((e.lt - 0.75) / 2.7), es = Math.min(z.w / 900, z.h / 455), oy = cy + 40 * es, ent = T.sal((e.lt + 0.1) / 0.9), gr = T.lerp(0.72, 1.18, v), or = null;
        charco(k, cx + 130 * es, cy + 30, 560 * es, 340 * es, "#d3e6b0", 3.3, T.sal(e.lt / 1.6), 0.85); charco(k, cx - 390 * es, cy - 60 * es, 300 * es, 260 * es, "#b4d8e8", 7.7, T.sal((e.lt - 0.2) / 1.6), 0.85); charco(k, cx + 250 * es, cy + 130 * es, 330 * es, 150 * es, "#e9e59a", 5.2, T.sal((e.lt - 0.5) / 1.6), 0.8);
        k.save(); k.translate(cx, oy); k.scale(es, es); hoja(k, v, ent); or = oruga(k, v, t, gr * T.sal((e.lt + 0.2) / 0.5)); k.restore();
        lapiz(cx, oy, es, function (L) {
          var p = []; for (var i = 0; i < HOJA.arriba.length; i += 2) if (HOJA.arriba[i] > mordida(v) + 50) p.push(HOJA.arriba[i] + 4, HOJA.arriba[i + 1] - 4); if (p.length > 3) L(p, ent, 3);
          p = []; for (i = 0; i < HOJA.abajo.length; i += 2) if (HOJA.abajo[i] > mordida(v) + 50) p.push(HOJA.abajo[i] + 3, HOJA.abajo[i + 1] + 5); if (p.length > 3) L(p, ent, 5);
          or.seg.forEach(function (q, j) { L(T.pCirculo(q[0], q[1], or.r * 0.82, or.r * 1.02, 14), 1, 60 + j); }); L(T.pCirculo(or.x, or.y, or.r * 0.76, or.r * 0.84, 16), 1, 80); T.F(c, T.C(or.x + or.r * 0.26, or.y - or.r * 0.08, 2.4), "#fff");
        });
      } else {
        var l2 = e.desde(2), es2 = s, clara = T.suave((l2 - 1.7) / 1.5), cub = T.suave((l2 - 0.75) / 0.95), sal3 = i === 3 ? e.lt : -1, abre = T.suave((sal3 - 0.7) / 2.2), py = cy + 12 * s, vac = T.suave(sal3 / 0.8), baja = 0;
        charco(k, cx - 60 * s, cy + 10, 560 * s, 400 * s, "#a9d3e4", 5.5, T.sal(l2 / 1.6), 0.85); charco(k, cx - 90 * s, cy + 60 * s, 330 * s, 250 * s, "#c4e2e6", 2.7, T.sal((l2 - 0.3) / 1.7), 0.8); charco(k, cx + 560 * s, cy + 90 * s, 300 * s, 300 * s, "#f6dc9c", 1.7, T.sal((l2 - 0.5) / 1.7), 0.85); if (i === 3) charco(k, cx - 590 * s, cy + 150 * s, 270 * s, 230 * s, "#f6bfa4", 8.8, T.sal((sal3 - 0.4) / 1.6), 0.85);
        k.save(); k.translate(cx, py); k.scale(es2, es2); rama(k);
        if (i === 2) { if (cub < 1) colgada(k, t, cub); hasta(k, 0, 190, cub * 620, 6, function () { k.translate(0, -238); k.rotate(Math.sin(t * 1.7) * 0.014); k.scale(1.32, 1.32); k.translate(0, 238); crisalida(k, clara, 0, t, nar); }); }
        else {
          k.save(); k.translate(0, -238); k.scale(1.1, 1.1); k.translate(0, 238); crisalida(k, 1, vac, t, nar); k.restore();
          /* alas arrugadas que se estiran y se secan */
          k.save(); k.translate(0, 34 * T.suave(sal3 / 1)); var ap = T.lerp(0.18, 0.98, abre) * (1 - 0.05 * Math.sin(t * 2.4) * abre); k.scale(1.13, T.lerp(0.55, 1.02, abre)); mariposa(k, ap, T.sal((sal3 - 0.25) / 2.6) * 480, nar); k.restore();
          for (q = 0; q < 7; q++) { var f = (sal3 * 0.8 + T.azar(q)) % 1, x = (T.azar(q + 3) - 0.5) * 470 * ap, seco = 1 - T.clamp((sal3 - 2.6) / 1.2); if (sal3 > 0.9) T.F(k, T.E(x, 170 + f * f * 210, 5, 8), "rgba(110,165,200," + (1 - f) * seco + ")"); }
        }
        k.restore();
        lapiz(cx, py, es2, function (L) {
          L(curva([-1300, -266, -900, -304, -500, -230, -100, -266, 250, -300, 700, -242, 1300, -304], 20), T.clamp(l2 / 0.8), 3);
          if (i === 2 && cub > 0.1) { c.translate(0, -238); c.rotate(Math.sin(t * 1.7) * 0.014); c.scale(1.32, 1.32); c.translate(0, 238); L(CRIS, cub, 9); L([-70, -76, -20, -64, 40, -66, 72, -72], cub, 11); L([-56, 60, 0, 76, 58, 62], cub, 12); L([-44, 100, 4, 114, 40, 102], cub, 13); }
          if (i === 3) { c.translate(0, 34 * T.suave(sal3)); c.scale(1.13, T.lerp(0.55, 1.02, abre)); lapizMariposa(L, ap, T.clamp((sal3 + 0.1) / 1)); }
        });
      }
      if (!T.sombreador(c, "acuarela", AGUA, { S: S, z: e.px, moja: moja }, 0, 0, e.W, e.H, 1600)) c.drawImage(S, 0, 0, e.W, e.H);

      /* lápiz a la vista, doble pasada */
      ly.forEach(function (q) {
        c.save(); c.globalAlpha = 1 - moja * 0.8; c.translate(q[0], q[1]); c.scale(q[2], q[2]);
        q[3](function (p, v, sem) { [[2.6, 2, "rgba(66,50,44,.62)"], [5, 1.3, "rgba(66,50,44,.36)"]].forEach(function (a, j) { if (T.trazar(c, T.temblor(T.subdividir(p, 16), a[0], sem + j * 77), v)) { c.strokeStyle = a[2]; c.lineWidth = a[1] / q[2] * 1.15; c.stroke(); } }); });
        c.restore();
      });

      /* letra de pincel */
      function pincel(txt, o, k0) {
        o.fuente = FN; c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = tinta; o.escribir = k0; var b = T.frase(c, txt, o); c.globalAlpha = 0.4; T.frase(c, txt, Object.assign({}, o, { x: o.x + 1.6, y: o.y + 1 })); c.restore(); return b;
      }
      if (i === 0) {
        var o = e.vertical ? { x: 450, y: 370, w: 780, h: 330, max: 190 } : e.cuadrado ? { x: 450, y: 165, w: 800, h: 210, max: 130 } : { x: 440, y: 430, w: 690, h: 460, max: 190 };
        o.inter = 0.92; b = pincel(e.titulo, o, e.kl(0, 1.15, 0.05)); subraya(b, e.kl(0, 0.5, 1.15), 4); return;
      }
      z = e.zTitulo; pincel(e.titulo, { x: z.x, y: z.y, w: z.w, h: 62, max: 56 }, 1);
      z = e.zTexto; var b = pincel(e.txt, { x: z.x, y: z.y, w: z.w, h: e.vertical ? 230 : 150, max: e.vertical ? 104 : 92, inter: 0.95 }, e.kl(i, 0.9, 0.1)); subraya(b, e.kl(i, 0.5, 0.95), i);
      function subraya(b, v, sem) {
        var p = curva([b.x, b.y + b.h + 8, b.x + b.w * 0.3, b.y + b.h - 6, b.x + b.w * 0.7, b.y + b.h + 16, b.x + b.w, b.y + b.h + 2], 14); c.save(); c.globalCompositeOperation = "multiply"; c.lineCap = "round";
        [[13, 0.35], [8, 0.45], [4, 0.4]].forEach(function (a, j) { if (T.trazar(c, T.temblor(p, 4, sem * 9 + j), v)) { c.strokeStyle = nar; c.globalAlpha = a[1]; c.lineWidth = a[0]; c.stroke(); } }); c.restore();
      }
    }
  });
})();
