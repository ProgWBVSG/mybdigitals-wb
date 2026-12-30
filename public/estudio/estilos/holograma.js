/* Figurita holográfica · ¿Por qué brilla un holograma?
   El metal arcoíris se calcula de verdad: cada zona tiene sus surcos y el color depende del ángulo entre luz, figurita y ojo. */
(function () {
  var T = MybMotor.T, FT = "Bungee", FN = "Barlow Condensed", AW = 600, AH = 840;

  var FOIL = [
    "uniform vec2 Z,cc,luzP;uniform vec4 giro;uniform float capa,verC,acer;uniform sampler2D arte,atras,mas;uniform vec4 lup;uniform vec3 cAc;",
    "vec3 esp(float x){return .5+.5*cos(6.2831*(x+vec3(0.,.33,.67)));}",
    "vec2 h2(vec2 p){return vec2(hash(p+1.7),hash(p*1.3+9.1));}",
    "vec3 hielo(vec2 u){vec2 g=floor(u),f=fract(u);float d=9.,d2=9.;vec2 id=g;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j);vec2 r=o+h2(g+o)-f;float k=dot(r,r);if(k<d){d2=d;d=k;id=g+o;}else if(k<d2)d2=k;}return vec3(id,sqrt(d2)-sqrt(d));}",
    /* u: lugar en la figurita; h: cuánto se inclina respecto de la luz y del ojo */
    "vec3 metal(vec2 u,vec2 h,float rayos){vec3 vo=hielo(u*.017);float a=hash(vo.xy)*6.283;vec2 c=u-vec2(0.,-60.);float an=atan(c.y,c.x);float se=floor(an/6.2831*36.);",
    " float a2=mix(a,(se+.5)/36.*6.2831+1.5708*mod(se,2.),rayos);vec2 g=vec2(cos(a2),sin(a2));float f=dot(h,g)*2.6+dot(u,vec2(.0011,.0016))+length(c)*.0016*rayos;",
    " vec3 r=esp(f);float in1=pow(.5+.5*cos(6.2831*(f*.5+hash(vo.xy+3.))),2.);vec3 o=mix(vec3(.62,.65,.74),r,.62)*(.60+.72*in1);",
    " float b=dot(h,vec2(.8,.6))*2.4-dot(u,vec2(.0016,.0011));o+=vec3(1.)*pow(.5+.5*cos(6.2831*b),14.)*.55;",
    " vec2 q=u*.16;vec2 qi=floor(q);float s=hash(qi+vec2(floor(h.x*9.),floor(h.y*9.)));float dd=length(fract(q)-.5);o+=esp(s*7.)*step(.965,s)*smoothstep(.5,.1,dd)*1.3;",
    " o*=.82+.18*smoothstep(0.,.10,vo.z);o*=.94+.06*sin(u.x*2.2+u.y*2.2);return o;}",
    "float caja(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}",
    /* surcos vistos con lupa, con un pelo cruzado para comparar */
    "vec3 surcos(vec2 q,float z){float x=q.x*.96+q.y*.28;float s=fract(x/z);float pend=smoothstep(0.,.82,s)*(1.-smoothstep(.82,1.,s));float id=floor(x/z);vec3 c=esp(q.y*.0024+x*.0032+t*.22+pend*.38)*(.16+1.05*pend);c+=vec3(1.)*pow(pend,9.)*.5;c*=.75+.35*noise(vec2(id*3.,q.y*.04));c*=smoothstep(0.,.07,s);",
    " vec2 k=q-vec2(0.,0.);float hp=dot(k,vec2(.36,.93))+16.*sin(dot(k,vec2(.93,-.36))*.006);float w=52.;float sh=smoothstep(w+34.,w-6.,abs(hp-16.));c*=1.-.72*sh;if(abs(hp)<w){float n=hp/w;float l=dot(k,vec2(.93,-.36));float es=fract((l+18.*sin(n*3.+floor(l/34.))+n*n*22.)/34.);vec3 p=mix(vec3(.20,.10,.055),vec3(.62,.38,.22),pow(1.-n*n,.8));p*=.72+.42*es;p+=vec3(.9,.75,.6)*pow(max(0.,1.-abs(n+.35)*2.4),3.)*.5;c=p*(.35+.75*sqrt(1.-n*n));}return c;}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;vec4 m=texture(mas,uv);if(capa>.5&&m.r+m.g+m.b<.004)return vec4(0.);",
    " vec2 v=uv-.5;vec3 o=mix(vec3(.145,.155,.225),vec3(.030,.033,.055),smoothstep(0.,.75,length(v*vec2(1.,.95)-vec2(-.05,.12))));o+=(fbm(q*.35)-.5)*.018;",
    " float cr=cos(giro.x),sr=sin(giro.x),cy=cos(giro.y),sy=sin(giro.y),cz=cos(giro.z),sz=sin(giro.z);",
    " vec3 U=vec3(cy*cz,cr*sz+sr*sy*cz,sr*sz-cr*sy*cz),V=vec3(-cy*sz,cr*cz-sr*sy*sz,sr*cz+cr*sy*sz),N=cross(U,V);",
    " if(verC>.5){float es=giro.w;vec2 pc=(q-cc)/es;",
    "  vec2 rc=pc/vec2(560.,560.);float ra=length(rc),aa=atan(rc.y,rc.x);vec2 un=rc/max(ra,.001);float fz=noise(un*4.6+giro.y*2.1+7.)*noise(un*10.-giro.y*3.+ra*.7);fz=smoothstep(.16,.62,fz)*smoothstep(.55,.95,ra)*exp(-ra*.75);o+=esp(ra*1.1+un.x*.4+un.y*.3+giro.y*1.4)*fz*.9;",
"  float so=caja((pc-vec2(26.,46.))/vec2(max(.12,abs(cy)),max(.3,abs(cr))),vec2(300.,420.),40.);o*=1.-.72*smoothstep(70.,-50.,so);",
    "  vec3 O=vec3(0.,0.,-2300.);vec3 D=normalize(vec3(pc,0.)-O);float dn=dot(D,N);",
    "  for(int ca=0;ca<2;ca++){float gr=ca==0?9.:0.;vec3 C=N*(dn>0.?gr:-gr);float tt=dot(C-O,N)/dn;vec3 P=O+tt*D;vec2 u=vec2(dot(P-C,U),dot(P-C,V));float d=caja(u,vec2(300.,420.),26.);float a=smoothstep(1.2,-1.2,d);if(a<=0.)continue;",
    "   if(ca==0){o=mix(o,vec3(.55,.57,.66)*(.35+.6*abs(sy)),a);continue;}",
    "   vec3 L=normalize(vec3(luzP.x-P.x*.6,luzP.y-P.y*.6,-1300.)),W=normalize(O-P);vec3 H=L+W;vec2 h=vec2(dot(H,U),dot(H,V));vec3 c;bool cara=dn>0.;",
    "   vec2 tu=vec2(cara?u.x:-u.x,-u.y)/vec2(600.,840.)+.5;",
    "   if(cara){float bor=smoothstep(-20.,-23.,d);vec3 m=metal(u,h*1.15,bor);vec4 t4=texture(arte,tu);c=mix(m,t4.rgb*(.62+.5*max(0.,dot(normalize(H),-N)))+m*.13,t4.a);c*=1.-.5*smoothstep(3.,0.,abs(d+21.5));}",
    "   else{vec4 t4=texture(atras,tu);c=t4.rgb*(.5+.5*abs(dot(normalize(H),N)))+metal(u,h,0.)*.10;}",
    "   float ba=dot(h,vec2(.7,.7))*1.5-dot(u,vec2(.0011,.0007));c+=vec3(1.)*smoothstep(.10,0.,abs(fract(ba+.5)-.5))*.17;",
    "   c*=.9+.2*smoothstep(-6.,0.,d);o=mix(o,c,a);}}",
    " if(lup.z>0.){vec2 l=q-lup.xy;float d=length(l)-lup.z;float a=smoothstep(1.2,-1.2,d);if(a>0.){vec3 c=surcos(l/acer,20.);c*=1.-.45*smoothstep(-lup.z*.35,0.,d)*lup.w;o=mix(o,c,a);}}",
    " vec2 hh=vec2(.35+q.x*.0011+sin(t*.8)*.35,q.y*.0010+cos(t*.6)*.3);vec3 mt=vec3(0.);if(m.r>.004)mt=metal(q-Z*.5,hh,0.)*1.12+.10;",
    " o=mix(o,o*.35,m.b*.75);o=mix(o,vec3(.97,.98,1.),m.g);o=mix(o,mt,m.r);",
    " o+=(hash(p+fract(t))-.5)*.012;return vec4(capa>.5?mix(o,vec3(.03),0.):o,capa>.5?max(max(m.r,m.g),m.b*.7):1.);}"
  ].join("\n");

  function estrella5(k, x, y, r, col) { T.F(k, function (k) { for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; i ? k.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : k.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } k.closePath(); }, col); }
  /* tinta de la figurita: donde no hay tinta se ve el metal */
  function arte() {
    return T.hacer("holo-arte", AW, AH, function (k) {
      k.lineJoin = k.lineCap = "round"; var i, b = "#171a2c", bl = "#f4f6fb", s1 = "#c3cbe0", s2 = "#8b95b8", cel = "#2bb8e6", ros = "#ff4fa8", am = "#ffc93d";
      /* marco interior y planeta */
      T.S(k, T.R(34, 34, 532, 772, 18), b, 7);
      k.save(); k.beginPath(); k.roundRect(38, 38, 524, 764, 15); k.clip();
      T.F(k, T.C(300, 842, 330), "rgba(40,30,104,.93)"); T.S(k, T.C(300, 842, 330), b, 7); [[170, 600, 34], [400, 560, 22], [474, 640, 40], [300, 640, 16], [110, 690, 20]].forEach(function (q) { T.F(k, T.E(q[0], q[1], q[2], q[2] * 0.55), "rgba(24,16,72,.9)"); T.S(k, function (k) { k.ellipse(q[0], q[1] + 3, q[2], q[2] * 0.55, 0, 0.2, 2.9); }, "rgba(150,130,240,.7)", 4); });
      k.restore();
      for (i = 0; i < 16; i++) { var ex = 70 + T.azar(i * 3) * 460, ey = 130 + T.azar(i * 5 + 1) * 330; if (Math.abs(ex - 300) > 165) estrella5(k, ex, ey, 6 + T.azar(i) * 11, i % 3 ? bl : am); }
      /* mochila, piernas, brazos, torso */
      var pieza = function (f, col, som) { T.F(k, f, col); if (som) { k.save(); k.beginPath(); f(k); k.clip(); som(); k.restore(); } T.S(k, f, b, 8); };
      pieza(T.R(176, 372, 248, 190, 34), s2, function () { T.F(k, T.R(300, 372, 130, 190), "rgba(40,48,92,.35)"); });
      [[222, 545, 0.12], [378, 545, -0.12]].forEach(function (q, i) { k.save(); k.translate(q[0], q[1]); k.rotate(q[2]); pieza(T.R(-42, -40, 84, 150, 30), bl, function () { T.F(k, T.R(12, -40, 40, 150), s1); T.F(k, T.R(-46, 40, 92, 14), cel); }); pieza(T.R(-54, 84, 108, 50, 22), ros, function () { T.F(k, T.R(-54, 112, 108, 30), "#c02c78"); }); k.restore(); });
      k.save(); k.translate(172, 430); k.rotate(0.5); pieza(T.R(-34, -26, 68, 150, 30), bl, function () { T.F(k, T.R(-40, -30, 26, 160), s1); T.F(k, T.R(-40, 62, 80, 14), cel); }); pieza(T.C(0, 132, 36), ros); k.restore();
      /* brazo que saluda */
      k.save(); k.translate(424, 418); k.rotate(-2.45); pieza(T.R(-34, -26, 68, 158, 30), bl, function () { T.F(k, T.R(-40, -30, 28, 170), s1); T.F(k, T.R(-40, 74, 80, 14), cel); }); pieza(T.C(0, 144, 38), ros, function () { T.F(k, T.C(-14, 160, 30), "#d93a8f"); }); [-22, 0, 22].forEach(function (x) { pieza(T.R(x - 9, 160, 18, 36, 9), ros); }); k.restore();
      pieza(T.R(196, 386, 208, 196, 56), bl, function () { T.F(k, T.R(330, 380, 90, 210), s1); T.F(k, T.R(196, 540, 220, 18), cel); });
      pieza(T.R(242, 446, 116, 74, 12), "#28304f", function () { T.F(k, T.R(256, 460, 40, 12, 4), ros); T.F(k, T.R(256, 480, 60, 8, 4), cel); T.F(k, T.R(256, 496, 48, 8, 4), am); T.F(k, T.C(336, 474, 11), am); });
      /* casco: el visor queda sin tinta */
      pieza(T.C(300, 282, 146), bl, function () { T.F(k, T.C(372, 316, 150), s1); T.F(k, T.C(272, 268, 140), bl); });
      pieza(T.R(144, 246, 34, 84, 14), cel); pieza(T.R(422, 246, 34, 84, 14), cel);
      k.save(); k.globalCompositeOperation = "destination-out"; T.F(k, T.E(300, 290, 112, 94), "#000"); k.restore();
      T.F(k, T.E(300, 290, 112, 94), "rgba(26,22,70,.42)"); T.S(k, T.E(300, 290, 112, 94), b, 9); T.S(k, T.E(300, 290, 124, 106), s2, 5);
      T.S(k, function (k) { k.ellipse(300, 290, 88, 70, 0, 3.5, 4.35); }, "rgba(255,255,255,.95)", 13); T.S(k, function (k) { k.ellipse(300, 290, 88, 70, 0, 4.52, 4.66); }, "rgba(255,255,255,.95)", 13);
      T.L(k, [300, 138, 300, 104], b, 8); T.F(k, T.C(300, 98, 13), ros); T.S(k, T.C(300, 98, 13), b, 6);
      /* cartela */
      T.F(k, T.P([52, 690, 548, 662, 548, 770, 52, 782]), b); T.F(k, T.P([62, 700, 538, 674, 538, 760, 62, 772]), "#f6f7fc");
      k.save(); k.translate(300, 725); k.rotate(-0.045); T.tipo(k, 56, FT, 400); k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = b; k.fillText("ASTRONAUTA", 0, 3); k.restore();
      T.F(k, T.C(92, 96, 44), b); T.F(k, T.C(92, 96, 36), am); T.tipo(k, 48, FT, 400); k.fillStyle = b; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText("7", 92, 99);
      T.F(k, T.P([384, 60, 548, 60, 548, 106, 400, 106]), b); T.tipo(k, 40, FN, 700); k.fillStyle = "#fff"; k.fillText("BRILLANTE", 473, 85);
    });
  }
  function dorso() {
    return T.hacer("holo-dorso", AW, AH, function (k) {
      k.fillStyle = "#f4f5fa"; k.fillRect(0, 0, AW, AH); T.F(k, T.R(26, 26, 548, 788, 18), "#28246b"); k.save(); k.beginPath(); k.roundRect(26, 26, 548, 788, 18); k.clip();
      for (var i = 0; i < 24; i++) { k.save(); k.translate(300, 420); k.rotate(i * Math.PI / 12); T.F(k, T.P([0, 0, 700, -46, 700, 46]), i % 2 ? "rgba(255,79,168,.32)" : "rgba(43,184,230,.26)"); k.restore(); } k.restore();
      T.F(k, T.C(300, 420, 168), "#171a2c"); T.S(k, T.C(300, 420, 168), "#f4f5fa", 10); estrella5(k, 300, 424, 128, "#ffc93d"); estrella5(k, 300, 424, 76, "#ff4fa8");
    });
  }

  function sticker(m, txt, o, borde) { /* rojo = metal · verde = blanco · azul = sombra */
    var B = T.frase(m, txt, Object.assign({ sinDibujar: true }, o));
    m.save(); m.globalCompositeOperation = "lighter"; m.lineJoin = "round"; m.lineWidth = borde * 2; m.save(); m.translate(borde * 0.5, borde * 0.9); T.frase(m, txt, Object.assign({}, o, { color: "#00f", borde: ["#00f", borde * 2.2] })); m.restore(); m.restore();
    T.frase(m, txt, Object.assign({}, o, { color: "#0f0", borde: ["#0f0", borde * 2] })); T.frase(m, txt, Object.assign({}, o, { color: "#200", borde: ["#200", borde * 0.8] })); T.frase(m, txt, Object.assign({}, o, { color: "#f00" })); return B;
  }

  /* corte de la superficie: dientes de metal en primer plano que se van hacia el fondo */
  function rotulo(m, txt, o) { /* letra blanca con filo de metal: chica y legible */
    m.save(); m.globalCompositeOperation = "lighter"; T.frase(m, txt, Object.assign({}, o, { color: "#00f", borde: ["#00f", 24] })); m.restore();
    T.frase(m, txt, Object.assign({}, o, { color: "#f00", borde: ["#f00", 13] })); T.frase(m, txt, Object.assign({}, o, { color: "#000", borde: ["#000", 5] })); T.frase(m, txt, Object.assign({}, o, { color: "#0f0" }));
  }
  function macro(c, g, e, a, X, Y, s) {
    var W = e.W, H = e.H, i, t = e.t, paso = 92 * s, base = Y, fuga = Y - 150 * s, n = Math.ceil(W / paso) + 4;
    c.save(); c.globalAlpha = a;
    e.capa("holo-fondo", function (c) { c.fillStyle = T.lin(c, 0, 0, 0, H, ["#0a0b16", "#15172a", "#0a0b16"]); c.fillRect(0, 0, W, H);
    T.F(c, function (k) { k.rect(0, 0, W, fuga); }, T.rad(c, X, Y, 20, W * 0.7, ["rgba(110,110,190,.35)", "rgba(40,40,90,0)"])); });
    for (i = -n; i < n; i++) {
      var x = X + (i - 0.12) * paso, x1 = x + paso * 0.8, x2 = x + paso, h = 46 * s, f = 0.52, F = function (v) { return X + (v - X) * f; };
      if (x2 < -paso * 3 || x > W + paso * 3) continue;
      var u = (i * 0.085 + t * 0.12) % 1, H1 = Math.round(((u + 1) % 1) * 360), cerca = Math.max(0, 1 - Math.abs(x - X) / (W * 0.55));
      T.F(c, T.P([x, base, x1, base - h, F(x1), fuga - h * f, F(x), fuga]), T.lin(c, x, base, F(x1), fuga, ["hsl(" + H1 + ",85%," + (40 + 26 * cerca) + "%)", "hsl(" + (H1 + 70) + ",75%," + (26 + 24 * cerca) + "%)", "hsl(" + (H1 + 130) + ",60%,16%)"]));
      T.F(c, T.P([x1, base - h, x2, base, F(x2), fuga, F(x1), fuga - h * f]), T.lin(c, 0, base, 0, fuga, ["#23253d", "#0d0e1b"])); T.L(c, [x1, base - h, F(x1), fuga - h * f], "rgba(255,255,255,.75)", 2.4);
    }
    /* corte: aluminio finito sobre plástico */
    var perfil = function (d) { return function (k) { k.moveTo(-paso, base + d); for (var i = -n; i < n; i++) { var x = X + (i - 0.12) * paso; k.lineTo(x, base + d); k.lineTo(x + paso * 0.8, base - 46 * s + d); } k.lineTo(W + paso, base + d); k.lineTo(W + paso, H + 40); k.lineTo(-paso, H + 40); k.closePath(); }; };
    e.capa("holo-corte", function (c) { T.F(c, perfil(0), T.lin(c, 0, base - 46 * s, 0, base + 30 * s, ["#f6f8ff", "#9aa3bf", "#5a6282"])); T.F(c, perfil(15 * s), T.lin(c, 0, base, 0, base + 260 * s, ["#3d3777", "#1c1a3c", "#12122a"])); T.S(c, perfil(15 * s), "rgba(150,140,255,.5)", 2); });
    c.restore();
    /* luz blanca que entra y abanico que sale */
    var k1 = T.suave(e.kl(2, 0.55, 0.75)), k2 = T.sal(e.kl(2, 1.1, 1.25)), oy = Y - 40 * s, sx = X - (e.vertical ? 420 : 640) * s, sy = Y - (e.vertical ? 760 : 520) * s;
    g.save(); g.globalAlpha = a; g.globalCompositeOperation = "lighter"; g.lineCap = "butt";
    if (k1 > 0) { var px = T.lerp(sx, X, k1), py = T.lerp(sy, oy, k1), dx = X - sx, dy = oy - sy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; [[34, 0.16], [22, 0.3], [11, 0.95]].forEach(function (q) { T.F(g, T.P([sx + nx * q[0] * s, sy + ny * q[0] * s, px + nx * q[0] * s * 0.8, py + ny * q[0] * s * 0.8, px - nx * q[0] * s * 0.8, py - ny * q[0] * s * 0.8, sx - nx * q[0] * s, sy - ny * q[0] * s]), "rgba(255,255,255," + q[1] + ")"); }); }
    if (k2 > 0) {
      var NC = 72, a0 = e.vertical ? -1.62 : -1.42, a1 = e.vertical ? -0.42 : -0.2, R = Math.min((e.vertical ? 700 : 940) * s, (oy - (e.vertical ? 300 : 104)) * 1.02) * k2;
      var aa, aban = T.hacer("holo-aban" + a0, 700, 700, function (g) { g.globalCompositeOperation = "lighter"; g.translate(20, 680); var X = 0, oy = 0, RR = 660;
      for (var i = 0; i < NC; i++) { var v = i / NC, aa = T.lerp(a0, a1, v), ab = T.lerp(a0, a1, v + 1.5 / NC); T.F(g, T.P([X, oy, X + Math.cos(aa) * RR, oy + Math.sin(aa) * RR, X + Math.cos(ab) * RR, oy + Math.sin(ab) * RR]), T.rad(g, X, oy, 0, RR, ["hsla(" + Math.round(272 - v * 272) + ",100%,60%,.95)", "hsla(" + Math.round(272 - v * 272) + ",100%,56%,.62)", "hsla(" + Math.round(272 - v * 272) + ",100%,55%,.0)"])); } }), ea = R / 660; g.drawImage(aban, X - 20 * ea, oy - 680 * ea, 700 * ea, 700 * ea);
      for (i = 0; i < 7; i++) { aa = T.lerp(a0, a1, (i + 0.5) / 7); for (var j = 0; j < 3; j++) { var RQ = R, d = ((t * 0.62 + j / 3) % 1) * RQ; T.F(g, T.C(X + Math.cos(aa) * d, oy + Math.sin(aa) * d, 8 * s), "rgba(255,255,255," + 0.85 * (1 - d / RQ) + ")"); } }
    }
    if (k1 >= 1) T.F(g, T.C(X, oy, 90 * s), T.rad(g, X, oy, 0, 90 * s, ["#fff", "rgba(255,255,255,.5)", "rgba(255,255,255,0)"]));
    g.restore();
  }

  MybMotor.registrar("holograma", {
    fuentes: [FT, FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, z = e.zDibujo, cx = z.x + z.w / 2, cy = z.y + z.h / 2;
      var quieto = i === 0 || e.lt > 0.52, k;
      var esc1 = v ? 0.93 : q ? 0.62 : 0.66, C0 = v ? [W / 2, 990] : q ? [W / 2, 585] : [W * 0.755, H * 0.5], E0 = v ? 0.8 : q ? 0.6 : 0.9, C1 = v ? [W / 2, cy] : q ? [W * 0.4, cy] : [W * 0.4, cy];
      var pas = T.suave(e.kl(1, 0.7)), sal2 = T.suave(e.kl(2, 0.75, 0.05)), vuelve = T.suave(e.kl(3, 0.75, 0.05));
      var pos = i === 3 ? [T.lerp(C1[0], W / 2, vuelve), cy] : [T.lerp(C0[0], C1[0], pas), T.lerp(C0[1], C1[1], pas)], es = i === 3 ? (v ? 0.95 : q ? 0.64 : 0.68) : T.lerp(E0, esc1, pas);
      var ry = i === 0 ? -0.42 + Math.sin(t * 1.7) * 0.34 : i === 1 ? T.lerp(-0.42 + Math.sin(2.4 * 1.7) * 0.34, 0.34, T.suave(e.kl(1, 1.2))) + Math.sin(t * 1.3) * 0.05 : i === 3 ? 0.34 - Math.PI * 2 * T.suave((e.desde(3) - 0.35) / 2.2) - 0.75 * Math.sin(Math.max(0, e.desde(3) - 2.4) * 2.1) * T.clamp(e.desde(3) - 2.4) : 0.34;
      var rx = 0.08 + Math.sin(t * 1.1) * 0.12;
      /* lupa: aparece, y en el paso 2 crece hasta tragarse el cuadro */
      var kl = T.rebote(e.kl(1, 0.55, 0.95)), r0 = v ? 215 : q ? 160 : 205, lx = v ? W * 0.62 : q ? W * 0.71 : W * 0.645, ly = v ? cy + 160 : cy + (q ? 50 : 14), rr = 0;
      if (i === 1) rr = r0 * kl; if (i === 2) rr = r0 + sal2 * sal2 * Math.hypot(W, H); if (i === 3) { rr = (1 - vuelve) * (1 - vuelve) * Math.hypot(W, H) * 0.7; lx = W / 2; ly = cy; }
      lx += Math.sin(t * 1.2) * 5; ly += Math.cos(t) * 5;
      /* textos: metal troquelado (el molde se guarda cuando ya no se mueve) */
      var ent = quieto ? 1 : T.sal(e.lt / 0.5), of, dy = (1 - ent) * 260, z2 = e.zTexto;
      if (i > 0) of = { x: z2.x, y: z2.y + (v ? 0 : 10), w: z2.w * 0.9, h: z2.h * 0.82, max: v ? 86 : 82, fuente: FN, peso: 700, inter: 1.02 };
      var molde = function (kk, mw, mh) { k = kk; k.lineCap = k.lineJoin = "round"; k.scale(mw / W, mh / H); k.fillStyle = "#000"; k.fillRect(0, 0, W, H);
      if (i === 0) sticker(k, e.titulo, { x: v ? W / 2 : q ? W / 2 : W * 0.29, y: v ? 400 : q ? 190 : H * 0.49, w: v ? 790 : q ? 800 : 780, h: v ? 380 : q ? 230 : 560, max: v ? 116 : q ? 84 : 122, fuente: FT, peso: 400, inter: 1.08 }, v ? 13 : q ? 10 : 14);
      else {
        var zt = e.zTitulo; rotulo(k, e.titulo, { x: zt.x, y: zt.y - (v ? 6 : 14), w: zt.w * 0.96, h: v ? 110 : 54, max: v ? 50 : 42, fuente: FT, peso: 400 });
        var B = T.frase(k, e.txt, Object.assign({ sinDibujar: true }, of)), bx = B.x - 44, by = B.y - 20 + dy, bw = B.w + 88, bh = B.h + 40;
        T.F(k, T.R(bx - 4, by + 4, bw + 20, bh + 20, 22), "#00f"); T.F(k, T.R(bx - 12, by - 12, bw + 24, bh + 24, 22), "#f00"); T.F(k, T.R(bx, by, bw, bh, 12), "#0f0");
      } };
      var m; if (quieto) m = T.hacer("holo-molde" + i + e.titulo + e.txt + document.fonts.check('40px "' + FT + '"'), W * e.px, H * e.px, molde); else { m = T.tela("holo-mas", W * e.px, H * e.px); m.vivo = true; molde(m.getContext("2d"), m.width, m.height); }
      var g = T.tela("holo-luz", W * e.px * 0.5, H * e.px * 0.5), kg = g.getContext("2d"); kg.scale(g.width / W, g.height / H);
      var am = i === 2 ? T.suave(e.kl(2, 0.45, 0.35)) : i === 3 ? 1 - T.suave(e.kl(3, 0.3)) : 0;
      var u = { t: t, Z: [W, H], cc: pos, giro: [rx, ry, i === 0 ? -0.05 : 0.02, es], luzP: [-500 + Math.sin(t * 0.9) * 500, -700], verC: am >= 1 ? 0 : 1, acer: Math.max(1, rr / r0) * (v ? 1.05 : 1), lup: [lx, ly, rr, i === 1 ? 1 : 0], arte: arte(), atras: dorso(), mas: m, cAc: [0, 0, 0] };
      if (am > 0) { /* el corte va abajo de los textos: se pinta el fondo, el corte y después sólo los carteles */
        if (am < 1) { u.capa = 0; T.sombreador(c, "holo", FOIL, u, 0, 0, W, H, 1600); }
        c.save(); c.globalAlpha = am; macro(c, kg, e, am, v ? W * 0.42 : q ? W * 0.4 : W * 0.43, v ? 985 : q ? 610 : 632, v ? 0.92 : q ? 0.7 : 1);
        c.save(); c.globalCompositeOperation = "lighter"; var p = g, ms = []; for (var j = 0; j < 4; j++) { var n = T.tela("holo-b" + j, Math.max(2, g.width >> (j + 1)), Math.max(2, g.height >> (j + 1))); n.getContext("2d").drawImage(p, 0, 0, n.width, n.height); ms.push(n); p = n; } kg.setTransform(1, 0, 0, 1, 0, 0); kg.globalCompositeOperation = "lighter"; kg.globalAlpha = 0.4; ms.slice(1).forEach(function (n) { kg.drawImage(n, 0, 0, g.width, g.height); }); c.drawImage(g, 0, 0, W, H); c.restore(); c.restore(); u.capa = 1;
      } else u.capa = 0;
      T.sombreador(c, "holo", FOIL, u, 0, 0, W, H, 1600);
      /* aro y mango de la lupa */
      if (rr > 0 && rr < Math.hypot(W, H) * 0.62) { c.save(); c.translate(lx, ly); var an = v ? 0.95 : 0.8; c.save(); c.rotate(an); c.fillStyle = T.lin(c, 0, -14, 0, 14, ["#fff", "#6c7390", "#d5daea", "#363b52"]); c.fillRect(rr, -12, 46, 24); T.F(c, T.R(rr + 40, -24, r0 * 0.8, 48, 22), T.lin(c, 0, -24, 0, 24, ["#59607e", e.ac("#ff7ae0"), "#7a2f69", "#2a1a33"])); T.F(c, T.R(rr + 60, -14, r0 * 0.6, 6, 3), "rgba(255,255,255,.6)"); c.restore(); T.S(c, T.C(0, 0, rr + 8), T.lin(c, -rr, -rr, rr, rr, ["#ffffff", "#7a819e", "#eef1fa", "#3d4260", "#aab2cc"]), 22); T.S(c, T.C(0, 0, rr - 3), "rgba(10,12,24,.8)", 3); T.S(c, function (k) { k.arc(0, 0, rr * 0.86, 3.6, 4.5); }, "rgba(255,255,255,.5)", rr * 0.05); c.restore();
        if (i === 1 && kl > 0.8) { var ap = e.k(1, 0.5, 1.5), y0 = v ? ly - rr - 78 : ly - rr * 0.42, x0 = v ? W * 0.76 : lx + rr + 74; c.save(); c.globalAlpha = ap; c.lineCap = "round"; T.tipo(c, q ? 40 : 46, FN, 700); c.fillStyle = "#fff"; c.textBaseline = "middle"; c.textAlign = v || q ? "center" : "left"; if (v) { c.fillText("un pelo", x0, y0); T.L(c, [x0, y0 + 28, x0 + 6, y0 + 70, lx + rr * 0.42, ly - rr * 0.18], "#fff", 4); } else if (q) { c.fillText("un pelo", W * 0.86, ly - rr - 46); T.L(c, [W * 0.86, ly - rr - 20, W * 0.86, ly - rr * 0.5, lx + rr * 0.42, ly - rr * 0.18], "#fff", 4); } else { c.fillText("un pelo", x0, y0 - 80); T.L(c, [x0 - 12, y0 - 78, x0 - 60, y0 - 74, lx + rr * 0.5, ly - rr * 0.2], "#fff", 4); c.fillText("los surcos", x0, y0 + 190); T.L(c, [x0 - 12, y0 + 190, x0 - 50, y0 + 190, lx + rr * 0.55, ly + rr * 0.45], "#fff", 4); } c.restore(); }
      }
      if (i > 0) T.frase(c, e.txt, Object.assign({}, of, { y: of.y + dy, color: "#171a2c" }));
    }
  });
})();
