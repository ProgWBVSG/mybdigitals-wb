/* Cámara térmica · ¿Por dónde se va el calor?
   La escena se dibuja como un mapa de temperatura (rojo), con canales de aire que sube (verde) y aire frío que entra (azul); el sombreador lo vuelve imagen de cámara. */
(function () {
  var T = MybMotor.T, FN = "Roboto Mono";
  var CAL = [
    "uniform vec2 Z;uniform sampler2D esc;uniform vec3 cAc;uniform float cong,sube;",
    "vec3 pal(float x){x=clamp(x,0.,1.);vec3 a=vec3(.016,.008,.075),b=vec3(.115,.018,.32),c=vec3(.42,.035,.56),d=vec3(.80,.11,.40),e=cAc,f=vec3(1.,.90,.42),g=vec3(1.,1.,.93);",
    " if(x<.14)return mix(a,b,x/.14);if(x<.34)return mix(b,c,(x-.14)/.20);if(x<.52)return mix(c,d,(x-.34)/.18);if(x<.70)return mix(d,e,(x-.52)/.18);if(x<.88)return mix(e,f,(x-.70)/.18);return mix(f,g,(x-.88)/.12);}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 px=vec2(480.)/900.;vec2 q=vec2(uv.x,1.-uv.y)*Z;vec2 qs=q;",
    " float T0=t;vec2 on=vec2(fbm(vec2(q.x*.010,q.y*.007+T0*.55)),fbm(vec2(q.x*.010+40.,q.y*.007+T0*.55)))-.5;",
    " vec3 f0=texture(esc,uv,1.).rgb;vec3 f=f0*.55+texture(esc,uv,2.6).rgb*.45;",
    " vec3 w=texture(esc,uv+vec2(on.x*.05*Z.y/Z.x*1.4,on.y*.05),1.5).rgb;",
    " float x=f.r;float hum=fbm(vec2(q.x*.013+on.x*1.5,q.y*.0075+T0*.7));float hu2=fbm(vec2(q.x*.030,q.y*.018+T0*1.3));",
    " x+=w.g*(.08+.72*smoothstep(.30,.80,hum)*(.6+.8*hu2));",
    " float fr=fbm(vec2(q.x*.0075-T0*.75,q.y*.022+on.y));x=mix(x,.075+.13*fr,clamp(w.b*(.35+1.5*smoothstep(.2,.62,fr)),0.,1.));",
    " x+=(fbm(q*.0085+vec2(0.,T0*.05))-.5)*.10*(1.-f.r*.6);",
    " float cel=hash(floor(q*.62)+floor(T0*12.));x+=(cel-.5)*.030;x+=(hash(vec2(floor(q.x*.62),3.))-.5)*.014;",
    " vec3 o=pal(x);o=mix(o,pal(.36+.03*(uv.y-.5)),cong);vec2 v=uv-.5;o*=1.-dot(v,v)*.42;o*=.97+.03*sin(q.y*3.1416*.62*2.);return vec4(o,1.);}"
  ].join("\n");

  var R = function (v) { return "rgb(" + Math.round(T.clamp(v) * 255) + ",0,0)"; };
  function caja(k, x, y, w, h, v, r) { T.F(k, T.R(x, y, w, h, r || 0), R(v)); }
  function pluma(k, x, y, w, h, f) { k.save(); k.globalCompositeOperation = "lighter"; k.translate(x, y); k.scale(w, h); T.F(k, T.C(0, 0, 1), T.rad(k, 0, 0.55, 0.02, 1, ["rgba(0,255,0," + f + ")", "rgba(0,255,0," + f * 0.5 + ")", "rgba(0,255,0,0)"])); k.restore(); }
  function ventana(k, x, y, w, h, v, cort) {
    caja(k, x - 14, y - 14, w + 28, h + 32, 0.40); k.fillStyle = T.lin(k, 0, y, 0, y + h, [R(v + 0.06), R(v), R(v - 0.14)]); k.fillRect(x, y, w, h);
    k.fillStyle = R(0.5); k.fillRect(x + w / 2 - 6, y, 12, h); k.fillRect(x, y + h * 0.42, w, 9); caja(k, x - 24, y + h + 14, w + 48, 14, 0.3);
  }
  function persona(k, x, y, s, v, brazo, t) { /* parada, abrigada: cara y manos calientes, ropa tibia, nariz fría */
    k.save(); k.translate(x, y); k.scale(s, s); k.lineCap = "round";
    T.L(k, [-30, 230, -34, 330, -32, 440], R(0.52 + v), 58); T.L(k, [30, 230, 36, 330, 36, 440], R(0.52 + v), 58); T.F(k, T.R(-74, 430, 66, 32, 14), R(0.42 + v)); T.F(k, T.R(10, 430, 70, 32, 14), R(0.42 + v));
    T.F(k, T.R(-74, 8, 148, 250, 54), T.lin(k, 0, 0, 0, 250, [R(0.68 + v), R(0.62 + v), R(0.56 + v)]));
    T.L(k, [-58, 46, -92, 118, -70, 190], R(0.60 + v), 44); T.L(k, [58, 46, brazo ? 130 : 92, brazo ? 90 : 118, brazo ? 150 : 66, brazo ? 20 : 190], R(0.60 + v), 44); T.F(k, T.C(-62, 200, 23), R(0.86 + v)); T.F(k, T.C(brazo ? 152 : 58, brazo ? 8 : 200, 23), R(0.86 + v));
    caja(k, -24, -36, 48, 60, 0.92 + v, 16); T.F(k, T.E(0, -84, 54, 66), T.rad(k, 0, -84, 6, 70, [R(1), R(0.93 + v), R(0.84 + v)])); T.F(k, function (q) { q.moveTo(-58, -92); q.bezierCurveTo(-64, -170, 64, -170, 58, -92); q.bezierCurveTo(46, -128, -40, -132, -58, -92); }, R(0.55 + v)); T.F(k, T.E(0, -72, 8, 12), R(0.86 + v)); T.F(k, function (q) { q.moveTo(-60, -84); q.bezierCurveTo(-76, -178, 76, -178, 60, -84); q.bezierCurveTo(54, -132, 20, -126, -14, -134); q.bezierCurveTo(-40, -128, -56, -116, -60, -84); }, R(0.5 + v)); T.F(k, T.R(-40, -10, 80, 24, 12), R(0.6 + v));
    k.restore();
  }

  function fachada(k, H0) { /* casa de frente; origen en el centro de la vereda */
    k.fillStyle = T.lin(k, 0, -1400, 0, 0, [R(0.02), R(0.05), R(0.12)]); k.fillRect(-1800, -1600, 3600, 1600);
    /* árboles fríos y tapial */
    [[-640, 1], [690, 1.15], [860, 0.8]].forEach(function (a) { T.F(k, T.R(a[0] - 14, -220, 28, 220), R(0.17)); T.F(k, T.C(a[0], -300 * a[1], 105 * a[1]), R(0.13)); T.F(k, T.C(a[0] + 60, -250 * a[1], 80 * a[1]), R(0.11)); T.F(k, T.C(a[0] - 62, -246 * a[1], 76 * a[1]), R(0.12)); });
    caja(k, -1400, -90, 940, 90, 0.17); caja(k, 470, -90, 1000, 90, 0.17);
    /* chimenea, techo, muro de ladrillo con juntas */
    caja(k, 214, -640, 66, 190, 0.62); caja(k, 206, -654, 82, 24, 0.86);
    T.F(k, T.P([-500, -420, 0, -690, 500, -420]), T.lin(k, 0, -690, 0, -420, [R(0.42), R(0.27), R(0.22)])); k.save(); k.beginPath(); T.P([-500, -420, 0, -690, 500, -420])(k); k.clip(); k.fillStyle = "rgba(0,0,0,.16)"; for (var i = 0; i < 9; i++) k.fillRect(-520, -690 + i * 32, 1040, 6); k.restore();
    caja(k, -512, -430, 1024, 18, 0.34); caja(k, -450, -412, 900, 412, 0.25); k.fillStyle = "rgba(0,0,0,.12)"; for (i = 0; i < 12; i++) k.fillRect(-450, -400 + i * 34, 900, 4);
    k.fillStyle = T.lin(k, 0, -90, 0, 0, ["rgba(255,0,0,0)", "rgba(255,0,0,.10)"]); k.fillRect(-450, -90, 900, 90);
    ventana(k, -372, -330, 226, 196, 0.80); ventana(k, 176, -330, 200, 196, 0.77); T.F(k, T.C(0, -536, 40), R(0.8)); T.S(k, T.C(0, -536, 44), R(0.4), 10); k.fillStyle = R(0.45); k.fillRect(-3, -578, 6, 84);
    caja(k, -84, -290, 168, 290, 0.42); caja(k, -68, -274, 136, 274, 0.54); caja(k, -50, -252, 100, 84, 0.64); caja(k, -68, -12, 136, 12, 0.95);
    T.F(k, T.R(-140, -6, 280, 16, 4), R(0.3)); k.fillStyle = T.lin(k, 0, 0, 0, 560, [R(0.17), R(0.09), R(0.05)]); k.fillRect(-1800, 6, 3600, 900);
    k.fillStyle = "rgba(255,0,0,.10)"; k.fillRect(-60, 10, 120, 400);
    /* auto recién estacionado: capó tibio */
    k.save(); k.translate(-800, 90); T.F(k, function (q) { q.moveTo(-190, 0); q.bezierCurveTo(-190, -70, -120, -70, -100, -76); q.bezierCurveTo(-60, -140, 70, -140, 100, -76); q.bezierCurveTo(170, -70, 190, -50, 190, 0); q.closePath(); }, R(0.2)); T.F(k, T.E(-140, -44, 56, 26), R(0.6)); [-110, 110].forEach(function (x) { T.F(k, T.C(x, 4, 34), R(0.38)); }); k.restore();
    /* aire caliente que escapa por los vidrios */
    pluma(k, -258, -400, 170, 230, 0.75); pluma(k, 276, -400, 150, 210, 0.62); pluma(k, 246, -760, 120, 220, 0.85); pluma(k, -258, -290, 190, 130, 0.2); pluma(k, 276, -290, 170, 130, 0.18);
  }

  function interior(k, e, cal, sella, cort, mano) { /* origen: piso, centro */
    k.fillStyle = T.lin(k, 0, -760, 0, 0, [R(0.56 + cal * 1.2), R(0.47 + cal), R(0.38 + cal)]); k.fillRect(-1300, -1300, 2600, 1300);
    k.fillStyle = T.lin(k, 0, 0, 0, 500, [R(0.36 + cal), R(0.42 + cal)]); k.fillRect(-1300, 0, 2600, 2400); caja(k, -1300, -26, 2600, 26, 0.33 + cal);
    /* cuadro y lámpara */
    caja(k, 40, -440, 130, 100, 0.44 + cal); caja(k, 52, -428, 106, 76, 0.5 + cal);
    /* puerta */
    var px = -420; caja(k, px - 30, -512, 300, 512, 0.34 + cal); caja(k, px, -486, 240, 480, 0.41 + cal * 0.8); [[24, -456, 192, 170], [24, -256, 192, 200]].forEach(function (b) { T.S(k, T.R(px + b[0], b[1], b[2], b[3], 6), R(0.33 + cal), 9); }); T.F(k, T.C(px + 212, -236, 13), R(0.62));
    k.fillStyle = R(T.lerp(0.02, 0.44, sella)); k.fillRect(px, -14, 240, 16);
    /* estufa y ventana con cortina */
    var vx = 440; caja(k, vx - 16, -500, 262, 278, 0.34 + cal); k.fillStyle = R(0.12); k.fillRect(vx, -486, 230, 250); k.fillStyle = R(0.3); k.fillRect(vx + 109, -486, 12, 250); k.fillRect(vx, -380, 230, 9);
    caja(k, vx - 60, -528, 350, 14, 0.5 + cal); [0, 1].forEach(function (d) { var w = T.lerp(44, 150, cort), x = d ? vx + 276 - w : vx - 46; for (var i = 0; i < 6; i++) { k.fillStyle = R(0.46 + cal + (i % 2 ? 0.05 : -0.03)); k.fillRect(x + i * w / 6, -516, w / 6 + 1, 340); } });
    for (var i = 0; i < 8; i++) caja(k, vx + 4 + i * 28, -150, 22, 122, 0.97, 8); caja(k, vx - 4, -140, 236, 12, 0.9); caja(k, vx - 4, -46, 236, 12, 0.88);
    pluma(k, vx + 116, -260, 170, 200, 0.30); persona(k, 170, -404, 0.86, cal * 0.4 - 0.04 * (1 - sella), false, e.t);
    /* lengua de aire frío */
    var f = 1 - sella; if (f > 0.01) { k.save(); k.globalCompositeOperation = "lighter"; var L = (120 + 800 * T.sal(e.desde(2) / 2.6)) * f; k.translate(px + 120, 34); k.scale(L, 84 + 14 * f); T.F(k, T.C(0.32, 0, 1), T.rad(k, 0, 0, 0.02, 1.25, ["rgba(0,0,255," + 0.9 * f + ")", "rgba(0,0,255," + 0.55 * f + ")", "rgba(0,0,255,0)"])); k.restore(); }
    /* burlete: rollo de tela que llega empujado por la mano */
    var bx = T.lerp(px + 760, px - 8, mano); if (e.i === 3) { T.F(k, T.R(bx, -20, 256, 34, 17), R(0.60)); for (i = 0; i < 9; i++) { k.fillStyle = R(0.5); k.fillRect(bx + 18 + i * 27, -20, 6, 34); } var qx = T.clamp((e.desde(3) - 1.35) / 0.6); if (qx < 1) { k.save(); k.globalAlpha = 1 - qx; k.translate(bx + 262 + qx * 200, -10 - qx * 80); T.L(k, [0, 0, 120, -70, 320, -190], R(0.66), 48); T.F(k, T.E(-6, 4, 34, 24, -0.4), R(0.93)); [-1, 0, 1].forEach(function (d) { T.L(k, [-20, d * 11, -48, d * 13 + 8], R(0.95), 13); }); k.restore(); } }
  }

  function grados(v) { return v.toFixed(1).replace(".", ",").replace("-", "−") + " °C"; }
  function punto(c, x, y, txt, der, col, a, tam) { /* mira de medición con su lectura */
    c.save(); c.globalAlpha = a; c.lineCap = "butt"; [["rgba(0,0,0,.55)", 7], ["#fff", 3]].forEach(function (s) { T.S(c, T.C(x, y, 17), s[0], s[1]); [[-32, 0, -17, 0], [17, 0, 32, 0], [0, -32, 0, -17], [0, 17, 0, 32]].forEach(function (l) { T.L(c, [x + l[0], y + l[1], x + l[2], y + l[3]], s[0], s[1]); }); });
    T.tipo(c, tam, FN, 700); var w = c.measureText(txt).width + 28, X = der ? x + 44 : x - 44 - w; c.fillStyle = "rgba(10,3,24,.86)"; c.fillRect(X, y - tam * 0.72, w, tam * 1.44); c.fillStyle = col; c.fillRect(der ? X : X + w - 6, y - tam * 0.72, 6, tam * 1.44); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, X + w / 2, y + 2); c.restore();
  }

  MybMotor.registrar("termica", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, ac = e.ac("#ff8a1f"), n = T.tela("term", Math.round(W * 0.48), Math.round(H * 0.48)), k = n.getContext("2d"); n.vivo = true; k.scale(n.width / W, n.height / H); k.fillStyle = R(0.1); k.fillRect(0, 0, W, H);
      var P = [], cong = 0;
      if (i < 2) {
        var za = T.suave(e.kl(1, 1.9, 0.1)), zb = T.suave((e.desde(1) - 3.25) / 0.55), s = v ? T.lerp(0.80, 1.22, za) : q ? T.lerp(0.80, 1.08, za) : T.lerp(0.86, 1.2, za), fx = T.lerp(0, v ? -170 : q ? -110 : -70, za), fy = T.lerp(v ? -330 : -300, v ? -350 : q ? -340 : -345, za), ox = v ? W / 2 : q ? W / 2 : T.lerp(W * 0.7, W * 0.5, za), oy = v ? T.lerp(960, 760, za) : q ? T.lerp(560, 420, za) : T.lerp(500, 420, za);
        s = T.lerp(s, s * 2.6, zb * zb); fx = T.lerp(fx, 0, zb); fy = T.lerp(fy, -120, zb);
        k.save(); k.translate(ox, oy); k.scale(s, s); k.translate(-fx, -fy); fachada(k); k.restore();
        var D = function (x, y) { return [ox + (x - fx) * s, oy + (y - fy) * s]; }; if (i === 1 && zb < 0.2) { P.push([D(-300, -210), 17.6 + T.ruido(t * 3) * 0.3, true, 0.7]); P.push([D(110, -80), 4.2 + T.ruido(t * 3, 5) * 0.2, true, 1.25]); }
        cong = T.clamp((e.desde(1) - 3.68) / 0.06) * (i === 1 ? 1 : 0);
      } else {
        var s3 = e.desde(3), mano = T.suave(e.kl(3, 1.1, 0.15)), sella = T.suave(e.kl(3, 0.5, 1.15)), cort = T.suave(e.kl(3, 0.9, 1.5)), sub = T.suave(e.kl(3, 2.0, 1.7)), en = T.suave((e.desde(2) - 0.2) / 1.1), al = T.suave(e.kl(3, 1.0, 0));
        var S0 = v ? 0.98 : q ? 0.8 : 0.86, S1 = v ? 0.72 : q ? 0.64 : 0.84, f0 = v ? [-60, -220] : q ? [-40, -190] : [30, -198], f1 = v ? [140, -260] : q ? [150, -220] : [130, -204];
        s = T.lerp(T.lerp(S0 * 1.35, S0, en), S1, al); fx = T.lerp(f0[0], f1[0], al); fy = T.lerp(f0[1], f1[1], al); ox = W / 2; oy = v ? T.lerp(700, 720, al) : q ? 400 : 408;
        k.save(); k.translate(ox, oy); k.scale(s, s); k.translate(-fx, -fy); interior(k, e, sub * 0.17 - 0.02, sella, cort, mano); k.restore();
        D = function (x, y) { return [ox + (x - fx) * s, oy + (y - fy) * s]; };
        var frio = T.clamp((e.desde(2) - 0.6) / 2); P.push([D(-250, 30), T.lerp(T.lerp(14, 6.4, frio), 18.8, sella * (0.3 + 0.7 * sub)) + T.ruido(t * 3) * 0.3, true, 0.8]);
        if (i === 3) P.push([D(-70, -330), T.lerp(16.2, 21.4, sub) + T.ruido(t * 3, 4) * 0.2, false, 1.5]);
        cong = i === 2 ? 1 - T.clamp((e.desde(2) - 0.22) / 0.05) : 0;
      }
      T.sombreador(c, "termica", CAL, { t: t, Z: [W, H], esc: n, cAc: T.rgb(ac).map(function (x) { return x / 255; }), cong: cong, sube: 0 }, 0, 0, W, H, 1280);
      /* lo que la cámara imprime encima */
      c.lineCap = "butt"; var ty = i === 0 ? 0 : 1;
      if (cong > 0.5) { c.fillStyle = "#fff"; T.tipo(c, 40, FN, 500); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("calibrando…", W / 2, v ? 700 : 410); }
      else P.forEach(function (p) { punto(c, p[0][0], p[0][1], grados(p[1]), p[2], p[1] > 12 ? ac : "#9b5bff", e.k(i, 0.4, p[3]), v ? 44 : q ? 36 : 42); });
      /* escala de temperatura */
      if (i > 0) { var bx = v ? W - 74 : W - 78, by = v ? 330 : q ? 160 : 160, bh = v ? 400 : q ? 250 : 450; c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(bx - 5, by - 5, 38, bh + 10); c.fillStyle = T.lin(c, 0, by, 0, by + bh, ["#ffffed", "#ffe66b", ac, "#cc1c66", "#6b098f", "#1d0552", "#040213"]); c.fillRect(bx, by, 28, bh); T.tipo(c, 32, FN, 700); c.textAlign = "right"; c.textBaseline = "middle"; [["25°", by + 14], ["−2°", by + bh - 14]].forEach(function (l) { c.fillStyle = "rgba(10,3,24,.7)"; var w = c.measureText(l[0]).width; c.fillRect(bx - 22 - w, l[1] - 22, w + 14, 44); c.fillStyle = "#fff"; c.fillText(l[0], bx - 14, l[1] + 1); }); }
      /* esquinas de encuadre y grabación */
      var m = 34, l = 58; c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 4; [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (b) { c.beginPath(); c.moveTo(b[0] + l * b[2], b[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0], b[1] + l * b[3]); c.stroke(); });
      if (i === 0) {
        var o = { x: v ? W / 2 : q ? W / 2 : 410, y: v ? 370 : q ? 190 : 400, w: v ? 770 : q ? 790 : 640, h: v ? 380 : q ? 210 : 460, max: v ? 112 : q ? 88 : 100, fuente: FN, peso: 700, inter: 1.12, alinear: v || q ? "center" : "left" }, B = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), kt = T.sal(e.lt / 0.5);
        c.save(); c.globalAlpha = kt; T.frase(c, e.titulo, Object.assign({}, o, { x: o.x + 4, y: o.y + 5, color: "rgba(10,2,26,.75)", escribir: e.lt / 0.8 })); T.frase(c, e.titulo, Object.assign({}, o, { color: "#fff", escribir: e.lt / 0.8 })); c.restore();
        /* mira que busca */
        var cr = v ? [W / 2 + Math.sin(t * 1.4) * 130, 960] : q ? [450 + Math.sin(t * 1.4) * 120, 520] : [1090 + Math.sin(t * 1.4) * 150, 430]; punto(c, cr[0], cr[1], grados(15.8 + Math.sin(t * 1.4) * 5), true, ac, T.clamp(e.lt * 2), v ? 40 : 36);
      } else {
        var zt = e.zTitulo, z2 = e.zTexto; T.frase(c, e.titulo, { x: v ? zt.x : zt.x, y: zt.y - (v ? 6 : 0), w: v ? 740 : W - 260, h: v ? 100 : 56, max: v ? 44 : 40, fuente: FN, peso: 700, color: "#fff", borde: ["rgba(12,3,28,.8)", 9] });
        var y0 = v ? 1140 : q ? 700 : 712, hh = v ? 230 : q ? 150 : 140; c.fillStyle = "rgba(9,2,22,.84)"; c.fillRect(0, y0, W, hh); c.fillStyle = ac; c.fillRect(0, y0 - 6, W * e.kl(i, e.dur), 6); T.frase(c, e.txt, { x: W / 2, y: y0 + hh / 2, w: v ? 800 : W - 150, h: hh - 24, max: v ? 70 : q ? 58 : 60, fuente: FN, peso: 700, color: "#fff", escribir: e.kl(i, 0.8, 0.1) });
      }
      if (Math.floor(t * 1.5) % 2 === 0) T.F(c, T.C(v ? 74 : 76, 76, 12), "#ff3b30");
    }
  });
})();
