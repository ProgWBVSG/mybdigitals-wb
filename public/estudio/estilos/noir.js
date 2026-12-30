/* Cine negro · ¿Cómo te roban la cuenta?
   Todo se pinta en gris como si fuera el decorado y después un sombreador lo ilumina: persianas, lámpara, pantalla, humo y grano. */
(function () {
  var T = MybMotor.T, FT = "Limelight", FN = "Special Elite", MALA = "tubamco.ejemplo", BUENA = "tubanco.ejemplo";

  var LUZ = [
    "uniform vec2 Z;uniform sampler2D esc;uniform vec4 lam;uniform vec4 pan;uniform float per,cor,hum,mesa,exp0;uniform vec4 ven;",
    "float bandas(vec2 q){vec2 a=(q-ven.xy)/900.;a.x-=cor;float y=a.y+a.x*.26;float s=abs(fract(y*10.5)-.5)*2.;float bl=.16+.12*abs(a.x);float b=smoothstep(.62+bl,.62-bl,s);",
    " float x=a.x+a.y*.32;float an=ven.z;float v=smoothstep(-an-.03,-an+.05,x)*smoothstep(an+.05,an-.03,x);v*=1.-.85*smoothstep(.045,.018,abs(x));v*=smoothstep(-ven.w,-ven.w+.1,y)*smoothstep(ven.w,ven.w-.1,y);return b*v;}",
    "vec3 pinta0(vec2 q,vec2 uv){",
    " vec2 a=q/900.;float al;",
    " if(mesa>.5){float ta=floor(a.y*3.2+.2);float g=fbm(vec2(a.x*2.2+ta*9.,a.y*46.+fbm(a*vec2(2.,7.))*5.));float f=fbm(vec2(a.x*14.,a.y*260.));al=.13+.2*g*g+.07*f;float ju=abs(fract(a.y*3.2+.2)-.5);al*=.35+.65*smoothstep(.5,.488,ju);}",
    " else{al=.34+.16*fbm(a*5.)+.07*noise(a*160.)+.05*noise(a*60.);float zo=Z.y*.77;float m=q.y-zo;if(m>0.){float pa=abs(fract(a.x*2.4)-.5);al*=.62;al*=1.-.5*smoothstep(.43,.45,pa)*smoothstep(.47,.45,pa)-.25*smoothstep(.45,.5,pa);al*=.8+.5*smoothstep(0.,10.,m)*smoothstep(30.,14.,m);}al*=1.-.55*smoothstep(12.,0.,abs(m));}",
    " vec4 e=texture(esc,uv);return mix(vec3(al),e.rgb,e.a);}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;float f=floor(t*24.);",
    " vec3 col=pinta0(q,uv);float sat=max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b));",
    " float b=bandas(q);vec2 dl=(q-lam.xy)/vec2(1.,.86);float L=exp(-dot(dl,dl)/(lam.z*lam.z))*lam.w;L+=lam.w*.35*smoothstep(lam.z*1.45,lam.z*1.3,length(dl));",
    " vec2 dp=(q-pan.xy)/vec2(1.2,1.);float S=pan.w/(1.+dot(dp,dp)/(pan.z*pan.z));",
    " vec3 o=col*(.05+per*b*1.55+L*1.5+S*.9);",
    " vec2 h=q/900.;float n=fbm(vec2(h.x*2.6+fbm(h*3.+vec2(0.,t*.12))*1.6,h.y*2.2+t*.16));n=smoothstep(.36,.86,n);",
    " float n2=fbm(vec2(h.x*7.+n*2.,h.y*5.+t*.3));float hu=n*(.55+.6*n2)*hum;",
    " o+=vec3(hu*(.03+per*b*.3+L*.2+S*.42));",
    " o=mix(o,col*1.05,smoothstep(.25,.7,sat));",
    " vec2 v=uv-.5;o*=1.-smoothstep(.28,.86,length(v*vec2(1.05,1.)))*.86;",
    " o*=exp0*(.965+.05*hash(vec2(f,3.)));o=o/(1.+o*.28);o=pow(o,vec3(.92));",
    " float g=hash(p+vec2(f*17.3,f*5.1))-.5;float gg=hash(floor(p*.5)+vec2(f*3.3,f*9.7))-.5;float lu=dot(o,vec3(.33));o+=(g*.07+gg*.07)*(.35+.9*sqrt(clamp(lu,0.,1.)));",
    " float rx=hash(vec2(floor(f/5.),1.));if(hash(vec2(floor(f/5.),8.))>.62)o+=.09*smoothstep(1.4,0.,abs(p.x-rx*R.x))*step(.3,noise(vec2(p.y*.02,f)));",
    " return vec4(o,1.);}"
  ].join("\n");

  var gris = function (v, a) { v = Math.round(v * 255); return a === undefined ? "rgb(" + v + "," + v + "," + v + ")" : "rgba(" + v + "," + v + "," + v + "," + a + ")"; };

  function papelTex(clave, w, h, base, seed) {
    return T.hacer("noir-pap-" + clave, w, h, function (k) {
      k.fillStyle = gris(base); k.fillRect(0, 0, w, h);
      for (var i = 0; i < 900; i++) { k.strokeStyle = gris(T.azar(i + seed) > 0.5 ? 1 : 0.2, 0.05); k.lineWidth = 1; var x = T.azar(i * 3 + seed) * w, y = T.azar(i * 5 + seed) * h, a = T.azar(i * 7) * 6.3, l = 6 + T.azar(i * 11) * 22; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); k.stroke(); }
      for (i = 0; i < 26; i++) { var r = 20 + T.azar(i + 60) * 90; T.F(k, T.C(T.azar(i + seed * 2) * w, T.azar(i * 9 + seed) * h, r), T.rad(k, 0, 0, 0, 1, [gris(0, 0.012), gris(0, 0.012)])); }
      k.strokeStyle = gris(0, 0.1); k.lineWidth = 7; k.strokeRect(0, 0, w, h);
      /* dobleces */
      [0.34, 0.67].forEach(function (f) { k.fillStyle = gris(0, 0.13); k.fillRect(0, h * f, w, 2); k.fillStyle = gris(1, 0.35); k.fillRect(0, h * f + 2, w, 2); k.fillStyle = T.lin(k, 0, h * f - 40, 0, h * f, [gris(0, 0), gris(0, 0.07)]); k.fillRect(0, h * f - 40, w, 40); });
    });
  }
  /* sombra blanda sin depender de filtros: se dibuja chica y se estira */
  function sombraCaja(c, x, y, w, h, a) {
    var n = T.hacer("noir-som", 64, 64, function (k) { for (var i = 0; i < 14; i++) { k.fillStyle = "rgba(0,0,0,.13)"; k.beginPath(); k.roundRect(4 + i * 0.75, 4 + i * 0.75, 56 - i * 1.5, 56 - i * 1.5, 10 - i * 0.5); k.fill(); } });
    c.globalAlpha = a; c.drawImage(n, x - w * 0.07, y - h * 0.09, w * 1.14, h * 1.18); c.globalAlpha = 1;
  }
  /* letra de máquina: tinta despareja y golpe corrido */
  function maquina(c, s, x, y, tam, n, col, marca, colMarca) {
    T.tipo(c, tam, FN, 400); c.textAlign = "left"; c.textBaseline = "middle";
    for (var i = 0; i < Math.min(n, s.length); i++) {
      var X = x + c.measureText(s.slice(0, i)).width, d = (T.azar(i * 3.1 + s.length) - 0.5) * tam * 0.05;
      if (i === marca && colMarca) c.fillStyle = colMarca; else c.fillStyle = gris(col + T.azar(i + 5) * 0.1);
      c.fillText(s[i], X, y + d); if (T.azar(i * 7.7) > 0.45) { c.globalAlpha = 0.4; c.fillText(s[i], X + tam * 0.018, y + d); c.globalAlpha = 1; }
    }
    return c.measureText(s).width;
  }

  var CW = 740, CH = 430;
  function carta(c, n, marca, sinTexto) {
    c.drawImage(papelTex("carta", CW, CH, 0.86, 4), -CW / 2, -CH / 2);
    if (sinTexto) return;
    /* membrete con columnas de banco */
    c.save(); c.translate(-CW / 2 + 74, -CH / 2 + 66); c.fillStyle = gris(0.13); T.F(c, T.P([-36, -14, 0, -36, 36, -14]), gris(0.13)); for (var i = 0; i < 4; i++) c.fillRect(-31 + i * 17.5, -9, 9, 30); c.fillRect(-38, 25, 76, 8); c.restore();
    maquina(c, "TU BANCO", -CW / 2 + 128, -CH / 2 + 70, 44, 99, 0.1);
    c.fillStyle = gris(0.13); c.fillRect(-CW / 2 + 38, -CH / 2 + 114, CW - 76, 3);
    maquina(c, "Bloqueamos tu cuenta.", -CW / 2 + 38, -CH / 2 + 164, 40, n, 0.12);
    maquina(c, "Para usarla, entrá acá:", -CW / 2 + 38, -CH / 2 + 222, 40, n - 18, 0.12);
    var w = maquina(c, MALA, -CW / 2 + 38, -CH / 2 + 318, 62, n - 38, 0.05, 4, marca);
    if (n > 52) { c.strokeStyle = gris(0.1); c.lineWidth = 3; c.beginPath(); c.moveTo(-CW / 2 + 38, -CH / 2 + 351); c.lineTo(-CW / 2 + 38 + w, -CH / 2 + 351); c.stroke(); }
  }
  function sobre(c, abre) {
    var w = 800, h = 470; c.save();
    c.drawImage(papelTex("sobre", w, h, 0.6, 9), -w / 2, -h / 2);
    c.restore();
    return { w: w, h: h };
  }
  function solapa(c, abre) {
    var w = 800, h = 470, y = -h / 2, p = T.lerp(265, -235, abre);
    c.save(); if (abre < 0.5) { c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 22; c.shadowOffsetY = 8; }
    T.F(c, T.P([-w / 2, y, w / 2, y, 34, y + p, 0, y + p + (p > 0 ? 14 : -14), -34, y + p]), gris(T.lerp(0.68, 0.4, abre))); c.restore();
    if (abre < 0.5) { T.F(c, T.C(0, y + p - 34, 34), gris(0.24)); T.F(c, T.C(-3, y + p - 37, 26), gris(0.32)); T.S(c, T.C(-2, y + p - 36, 19), gris(0.16), 3); }
  }
  function bolsillo(c) {
    var w = 800, h = 470; c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 16; c.shadowOffsetY = -5;
    T.F(c, T.P([-w / 2, -h / 2 + 6, 0, 40, w / 2, -h / 2 + 6, w / 2, h / 2, -w / 2, h / 2]), gris(0.63)); c.restore();
    T.L(c, [-w / 2, h / 2, 0, 6, w / 2, h / 2], gris(0.25, 0.5), 3); T.L(c, [-w / 2, h / 2 + 3, 0, 9, w / 2, h / 2 + 3], gris(1, 0.25), 2);
    c.fillStyle = gris(0, 0.12); c.fillRect(-w / 2, h / 2 - 8, w, 8);
  }

  /* hombre de sombrero, de tres cuartos: sirve de sombra en la pared */
  function ladron(k) {
    k.beginPath(); k.moveTo(-230, 330); k.bezierCurveTo(-222, 165, -170, 95, -74, 66); k.lineTo(-96, 8); k.bezierCurveTo(-78, 2, -70, 10, -62, 20);
    k.bezierCurveTo(-72, -4, -78, -26, -80, -46); k.lineTo(-88, -58); k.lineTo(-101, -72); k.lineTo(-88, -84); k.bezierCurveTo(-84, -96, -84, -106, -82, -116);
    k.bezierCurveTo(-118, -108, -158, -104, -186, -104); k.bezierCurveTo(-190, -114, -150, -126, -88, -136); k.bezierCurveTo(-88, -190, -84, -240, -54, -250); k.bezierCurveTo(-30, -256, -14, -236, 4, -238);
    k.bezierCurveTo(28, -254, 72, -250, 82, -206); k.bezierCurveTo(88, -182, 90, -160, 92, -138); k.bezierCurveTo(130, -134, 168, -130, 182, -140); k.bezierCurveTo(184, -118, 130, -108, 80, -112); k.bezierCurveTo(82, -80, 76, -30, 62, 14); k.lineTo(94, -10); k.lineTo(88, 66);
    k.bezierCurveTo(170, 92, 214, 160, 224, 330); k.closePath();
  }
  function sombraLadron(c, x, y, esc, a) {
    var n = T.hacer("noir-ladron", 230, 300, function (k) { k.translate(115, 125); k.scale(0.5, 0.5); k.fillStyle = "#000"; for (var i = 0; i < 9; i++) { k.save(); k.globalAlpha = 0.2; k.translate((i % 3 - 1) * 5, (Math.floor(i / 3) - 1) * 5); ladron(k); k.fill(); k.restore(); } });
    c.globalAlpha = a; c.drawImage(n, x - 230 * esc, y - 250 * esc, 460 * esc, 600 * esc); c.globalAlpha = 1;
  }

  /* en esta letra el "¿" viene mal dibujado: se arma girando el "?" */
  function titular(c, l, x, y, i, tam, aw) {
    if (l !== "¿") { c.fillText(l, x, y); return; }
    c.save(); c.translate(x + aw / 2, y + tam * 0.03); c.rotate(Math.PI); c.textAlign = "center"; c.fillText("?", 0, 0); c.restore();
  }

  function lupa(c, x, y, r, fn, zoom, zurda) {
    c.save(); c.translate(x, y);
    c.save(); c.globalAlpha = 0.5; c.translate(26, 34); if (zurda) c.scale(-1, 1); c.lineCap = "round"; T.S(c, T.C(0, 0, r), "#000", 30); T.L(c, [r * 0.74, r * 0.74, r * 1.75, r * 1.75], "#000", 46); c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.fillStyle = gris(0.95); c.fillRect(-r, -r, 2 * r, 2 * r); c.scale(zoom, zoom); c.translate(-x, -y); fn(); c.restore();
    c.save(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.clip(); c.fillStyle = T.rad(c, 0, 0, r * 0.62, r, ["rgba(0,0,0,0)", "rgba(0,0,0,.5)"]); c.fillRect(-r, -r, 2 * r, 2 * r); T.F(c, function (k) { k.ellipse(-r * 0.36, -r * 0.62, r * 0.46, r * 0.17, -0.55, 0, 7); }, "rgba(255,255,255,.5)"); c.restore();
    /* mango */
    c.save(); c.rotate(zurda ? Math.PI * 0.75 : Math.PI / 4); c.fillStyle = T.lin(c, 0, -13, 0, 13, [gris(0.9), gris(0.35), gris(0.7), gris(0.15)]); c.fillRect(r, -11, 52, 22); T.F(c, T.R(r + 44, -25, r * 0.95 + 60, 50, 24), T.lin(c, 0, -25, 0, 25, [gris(0.5), gris(0.12), gris(0.05), gris(0.2)])); c.fillStyle = gris(0.85); c.fillRect(r + 58, -25, 10, 50); T.F(c, T.R(r + 90, -17, r * 0.7, 6, 3), gris(0.9, 0.5)); c.restore();
    T.S(c, T.C(0, 0, r + 8), T.lin(c, -r, -r, r, r, [gris(1), gris(0.35), gris(0.85), gris(0.18), gris(0.6)]), 24); T.S(c, T.C(0, 0, r - 3), gris(0.08), 4); T.S(c, T.C(0, 0, r + 20), gris(0.1), 3);
    c.restore();
  }

  function pantalla(c, e, cx, cy, s, n) {
    c.save(); c.translate(cx, cy); c.scale(s, s);
    /* monitor viejo */
    T.F(c, T.P([-130, 250, 130, 250, 190, 330, -190, 330]), gris(0.1)); T.F(c, T.R(-250, 322, 500, 26, 10), gris(0.14));
    T.F(c, T.R(-400, -270, 800, 540, 44), T.lin(c, 0, -270, 0, 270, [gris(0.32), gris(0.16), gris(0.09)])); T.S(c, T.R(-397, -267, 794, 534, 42), gris(0.55, 0.6), 4); T.F(c, T.R(-352, -226, 704, 440, 34), gris(0.02));
    T.F(c, T.C(350, 244, 6), gris(1));
    c.save(); c.beginPath(); c.roundRect(-340, -214, 680, 416, 40); c.clip();
    c.fillStyle = gris(0.95); c.fillRect(-340, -214, 680, 416);
    c.fillStyle = gris(0.16); c.fillRect(-340, -214, 680, 84); T.F(c, T.R(-262, -198, 560, 50, 12), gris(0.85));
    maquina(c, MALA, -240, -170, 34, 99, 0.1); T.F(c, T.C(-300, -172, 12), gris(0.6));
    c.save(); c.translate(-240, -76); T.F(c, T.P([-36, -14, 0, -36, 36, -14]), gris(0.2)); for (var i = 0; i < 4; i++) { c.fillStyle = gris(0.2); c.fillRect(-31 + i * 17.5, -9, 9, 30); } c.fillRect(-38, 25, 76, 8); c.restore();
    maquina(c, "TU BANCO", -180, -66, 46, 99, 0.12); maquina(c, "Tu clave:", -280, 10, 38, 99, 0.2);
    T.F(c, T.R(-284, 40, 568, 78, 8), "#fff"); T.S(c, T.R(-284, 40, 568, 78, 8), gris(0.15), 5);
    for (i = 0; i < n; i++) T.F(c, T.C(-244 + i * 52, 79, 16), gris(0.05));
    if (Math.floor(e.t * 2.4) % 2) { c.fillStyle = gris(0.05); c.fillRect(-256 + n * 52, 54, 5, 50); }
    T.F(c, T.R(-284, 138, 220, 50, 6), gris(0.12)); T.tipo(c, 32, FN, 400); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("ENTRAR", -174, 165);
    c.fillStyle = gris(0, 0.06); for (i = 0; i < 104; i++) c.fillRect(-340, -214 + i * 4, 680, 1.6);
    c.fillStyle = T.rad(c, 0, 0, 200, 440, [gris(0, 0), gris(0, 0.55)]); c.fillRect(-340, -214, 680, 416); c.restore();
    c.restore();
  }
  function persona(c, x, y, s, mov) {
    c.save(); c.translate(x, y + mov); c.scale(s, s);
    var forma = function (k) { k.moveTo(-330, 460); k.bezierCurveTo(-320, 250, -230, 178, -84, 148); k.bezierCurveTo(-64, 120, -62, 100, -66, 78); k.bezierCurveTo(-112, 30, -118, -80, -74, -128); k.bezierCurveTo(-40, -166, 44, -166, 78, -126); k.bezierCurveTo(118, -78, 112, 30, 68, 78); k.bezierCurveTo(64, 100, 68, 122, 88, 148); k.bezierCurveTo(236, 180, 320, 250, 336, 460); k.closePath(); };
    T.F(c, forma, gris(0.012));
    c.save(); c.beginPath(); forma(c); c.clip(); for (var i = 0; i < 4; i++) T.S(c, forma, gris(1, 0.13 + i * 0.05), 22 - i * 6);
    c.save(); c.translate(26, 14); T.F(c, forma, gris(0.012, 0.75)); c.restore();
    c.strokeStyle = gris(1, 0.13); c.lineWidth = 2.5; for (i = 0; i < 26; i++) { var a = -2.7 + i * 0.088; c.beginPath(); c.moveTo(Math.cos(a) * 74, -20 + Math.sin(a) * 90); c.quadraticCurveTo(Math.cos(a) * 118, -34 + Math.sin(a) * 138, Math.cos(a + 0.1) * 122, -30 + Math.sin(a + 0.1) * 134); c.stroke(); }
    c.restore();
    T.S(c, function (k) { k.moveTo(-90, 158); k.quadraticCurveTo(0, 210, 92, 158); }, gris(0.5, 0.5), 5);
    c.restore();
  }

  MybMotor.registrar("noir", {
    fuentes: [FT, FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, z = e.zDibujo, cx = z.x + z.w / 2, cy = z.y + z.h / 2;
      var n = T.tela("noir-esc", W * e.px, H * e.px), k = n.getContext("2d"); n.vivo = true; k.scale(n.width / W, n.height / H); k.lineCap = k.lineJoin = "round";
      var u = { t: t, Z: [W, H], esc: n, lam: [cx, cy, 500, 0], pan: [cx, cy, 300, 0], per: 0, cor: 0, hum: 1, mesa: 0, exp0: 1, ven: [W * 0.5, H * 0.42, 0.62, 0.62] };
      var ambar = e.ac("#f0a81c");
      if (i === 0) {
        sombraLadron(k, v ? W * 0.56 + 20 : W * 0.77 - e.lt * 14, v ? H * 0.66 : q ? H * 0.7 : H * 0.6, v ? 1.35 : q ? 0.95 : 1.12, 0.94);
        u.per = 1.25 * T.suave(e.lt / 0.7) ; u.cor = (v || q ? 0 : 0.1) + Math.sin(t * 0.5) * 0.02;
      } else if (i === 1) {
        u.mesa = 1; var esc = v ? 1.02 : q ? 0.84 : 1.02, entra = e.k(1, 0.9, 0.15), abre = T.suave(e.kl(1, 0.45, 1.0)), sale = T.suave(e.kl(1, 0.8, 1.35)), letras = Math.floor(T.clamp((e.desde(1) - 1.75) / 1.25) * 56), ay = v ? 150 : q ? 60 : 42;
        k.save(); k.translate(cx - (1 - entra) * W * 0.95, cy + ay); k.rotate(-0.05 + (1 - entra) * 0.3); k.scale(esc, esc);
        sombraCaja(k, -386, -210, 800, 470, 0.85); sobre(k);
        if (abre > 0.5) solapa(k, abre);
        k.save(); k.translate(0, -sale * (v ? 330 : 78)); if (!v) k.rotate(0); sale > 0 && sombraCaja(k, -CW / 2 + 8, -CH / 2 + 12, CW, CH, 0.5 * sale); if (abre > 0.6 && sale < 0.55) carta(k, 0, null); k.restore();
        bolsillo(k);
        /* la carta ya afuera queda apoyada arriba del sobre */
        if (sale >= 0.55) { var kk = (sale - 0.55) / 0.45; k.save(); k.translate(0, -T.lerp(v ? 330 : 78, v ? 130 : 52, kk)); k.rotate(0.03 * kk); sombraCaja(k, -CW / 2 + 12, -CH / 2 + 16, CW, CH, 0.75); carta(k, letras, null); k.restore(); }
        if (abre <= 0.5) solapa(k, abre);
        k.restore();
        u.lam = [cx + 30, cy + (v ? -30 : 0), v ? 520 : q ? 430 : 560, 0.62]; u.per = 0.12; u.cor = -0.2; u.hum = 0.8;
      } else if (i === 2) {
        var es = v ? 0.98 : q ? 0.72 : 0.94, mx = v ? cx : q ? cx - 110 : cx - 270, my = v ? cy + 130 : q ? cy + 40 : cy + 28, clave = Math.floor(T.clamp((e.desde(2) - 0.6) / 2.1) * 8.99), acerca = T.suave(e.kl(2, 3.4, 0.2));
        sombraLadron(k, v ? T.lerp(W * 1.1, W * 0.56, acerca) : T.lerp(W * 1.0, q ? W * 0.8 : W * 0.8, acerca), v ? T.lerp(560, 500, acerca) : T.lerp(H * 0.62, q ? H * 0.42 : H * 0.47, acerca), T.lerp(0.75, v ? 1.02 : q ? 0.98 : 1.18, acerca), 0.97);
        k.fillStyle = gris(0.09); k.fillRect(0, my + 336 * es, W, H); k.fillStyle = gris(0.3); k.fillRect(0, my + 336 * es, W, 4);
        pantalla(k, e, mx, my, es, clave);
        persona(k, mx + (v ? 215 : q ? 215 : 330) * 1, my + (v ? 235 : q ? 170 : 205), v ? 0.94 : q ? 0.66 : 0.88, Math.sin(t * 9) * 1.6);
        u.pan = [mx - 40, my - 30, 300, 1.0]; u.per = 0.95; u.hum = 1.5; u.ven = v ? [W * 0.56, 430, 0.5, 0.36] : q ? [W * 0.8, H * 0.42, 0.24, 0.42] : [W * 0.81, H * 0.44, 0.34, 0.5];
      } else {
        u.mesa = 1; var m = T.suave(e.kl(3, 1.5, 0.35)), hallo = T.suave(e.kl(3, 0.35, 1.75)), s3 = v ? 1.02 : q ? 0.96 : 1.1, r = v ? 146 : q ? 122 : 150, col = hallo > 0 ? T.mezcla("#141414", ambar, hallo) : null;
        T.tipo(k, 62, FN, 400); var an = k.measureText(MALA.slice(0, 4)).width + k.measureText("m").width / 2;
        var oy = v ? -120 : q ? -58 : -20, ox = 0, giro = -0.025;
        var hoja = function () { k.save(); k.translate(cx + ox, cy + oy); k.rotate(giro); k.scale(s3, s3); carta(k, 99, col); k.restore(); };
        k.save(); k.translate(cx + ox, cy + oy); k.rotate(giro); k.scale(s3, s3); sombraCaja(k, -CW / 2 + 14, -CH / 2 + 18, CW, CH, 0.8); k.restore(); hoja();
        /* tarjeta verdadera del banco */
        var tw = v ? 640 : q ? 500 : 560, th = v ? 176 : 150, tx = v ? cx - 60 : q ? cx + 172 : cx + 400, ty = v ? cy + 368 : q ? cy + 238 : cy + 218, kt = e.k(3, 0.6, 0.5);
        k.save(); k.translate(tx, ty + (1 - kt) * 500); k.rotate(0.035); sombraCaja(k, -tw / 2 + 10, -th / 2 + 12, tw, th, 0.8); k.drawImage(papelTex("tarj", tw, th, 0.72, 21), -tw / 2, -th / 2); maquina(k, "La dirección de verdad:", -tw / 2 + 30, -th / 2 + (v ? 54 : 44), v ? 38 : q ? 30 : 32, 99, 0.2); maquina(k, BUENA, -tw / 2 + 30, th / 2 - (v ? 54 : 48), v ? 58 : q ? 46 : 50, 99, 0.05); k.restore();
        var bx = -CW / 2 + 38, lx = T.lerp(bx + 40, bx + an, m), ly = -CH / 2 + 318, co = Math.cos(giro), si = Math.sin(giro), px = cx + ox + (lx * co - ly * si) * s3 + Math.sin(t * 1.3) * 3, py = cy + oy + (lx * si + ly * co) * s3 + Math.cos(t * 1.1) * 3 + (1 - e.k(3, 0.7)) * 600;
        lupa(k, px, py, r, function () { hoja(); }, 2.15, q);
        if (hallo > 0) { k.save(); k.globalAlpha = hallo; k.translate(px, py); T.S(k, T.C(0, 0, r - 8), ambar, 7); k.restore(); }
        u.lam = [px + 20, py - 40, v ? 480 : q ? 430 : 580, 0.66]; u.per = 0.1; u.cor = 0.2; u.hum = 0.7;
      }
      /* pasa un auto: los faros barren la persiana, encandilan y en el negro cambia el plano */
      var sale0 = i < 3 ? T.clamp((e.lt - (e.dur - 0.34)) / 0.34) : 0, entra0 = i > 0 ? T.clamp(e.lt / 0.42) : 1;
      if (sale0 > 0) { u.per = T.lerp(u.per, 2.6, T.suave(sale0)); u.cor += sale0 * sale0 * 1.1; u.exp0 = 1 + 0.6 * Math.sin(sale0 * Math.PI) - Math.max(0, sale0 - 0.75) * 3.6; }
      if (entra0 < 1) { u.per += (1 - entra0) * 0.9; u.cor -= (1 - entra0) * 0.9; u.exp0 = T.suave(entra0 * 1.2); }
      var wx = Math.sin(t * 7.3) * 0.7, wy = Math.sin(t * 9.1) * 0.8;
      if (!T.sombreador(c, "noir", LUZ, u, 0, 0, W, H, 1600)) c.drawImage(n, 0, 0, W, H);
      c.save(); c.translate(wx, wy);
      /* pie negro del copión, donde va el texto */
      if (i > 0) { var by = v ? 1120 : q ? 690 : 700; c.fillStyle = T.lin(c, 0, by, 0, by + (v ? 90 : 50), ["rgba(5,5,6,0)", "rgba(5,5,6,.93)"]); c.fillRect(-9, by, W + 18, H - by + 9); var ty0 = v ? 330 : 150; c.fillStyle = T.lin(c, 0, 0, 0, ty0, ["rgba(5,5,6,.88)", "rgba(5,5,6,.7)", "rgba(5,5,6,0)"]); c.fillRect(-9, -9, W + 18, ty0); }
      var blanco = "#f1f1ee", tit = { fuente: FT, peso: 400, inter: 1.1, color: blanco, letra: titular };
      if (i === 0) {
        var a = T.suave((e.lt - 0.25) / 0.7), o = Object.assign({ x: v ? W / 2 : q ? W / 2 : W * 0.4, y: v ? H * 0.27 : q ? H * 0.27 : H * 0.44, w: v ? 780 : q ? 800 : 900, h: v ? 420 : q ? 300 : 440, max: v ? 138 : q ? 112 : 158 }, tit);
        c.globalAlpha = a; T.frase(c, e.titulo, Object.assign({}, o, { x: o.x + 7, y: o.y + 9, color: "rgba(0,0,0,.85)" })); T.frase(c, e.titulo, o);
      } else {
        T.frase(c, e.titulo, Object.assign({ x: e.zTitulo.x, y: e.zTitulo.y - (v ? 6 : 12), w: e.zTitulo.w, h: v ? 110 : 62, max: v ? 54 : 48 }, tit));
        var z2 = e.zTexto; T.frase(c, e.txt, { x: z2.x, y: z2.y + (v ? 0 : 12), w: z2.w, h: z2.h, max: v ? 76 : 68, fuente: FN, peso: 400, color: blanco, escribir: e.kl(i, 1.15, 0.3), letra: function (c, l, x, y, j, tam) { c.fillStyle = blanco; c.fillText(l, x, y + (T.azar(j * 3.3) - 0.5) * tam * 0.05); } });
      }
      c.restore();
    }
  });
})();
