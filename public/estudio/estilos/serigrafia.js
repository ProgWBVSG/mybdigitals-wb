/* Serigrafía pop · ¿Por qué se repite una marca? */
(function () {
  var T = MybMotor.T, FN = "Bowlby One", N = "#121212";
  /* la "foto": un alfajor mordido y una mano, con luz de estudio. R = luz, G = pieza, B = silueta */
  var COM = "float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}float cil(vec3 p,float r,float h,float o){vec2 d=vec2(length(p.xz)-r+o,abs(p.y)-h+o);return min(max(d.x,d.y),0.)+length(max(d,0.))-o;}float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(r,s,h);}";
  var FIN = "vec4 pinta(vec2 p){vec2 v=(p/R-.5)*2.;vec3 ro=RO,f=normalize(TA-ro),r=normalize(cross(f,vec3(0.,1.,0.))),u=cross(r,f),d=normalize(f*FO+r*v.x+u*v.y);float t=0.;bool ok=false;for(int i=0;i<110;i++){float h=mapa(ro+d*t).x;if(h<.0012){ok=true;break;}t+=h*.8;if(t>14.)break;}if(!ok)return vec4(1.,0.,0.,1.);vec3 q=ro+d*t;vec2 e=vec2(.003,0.);float m=mapa(q).x;vec3 n=normalize(vec3(mapa(q+e.xyy).x-m,mapa(q+e.yxy).x-m,mapa(q+e.yyx).x-m));vec3 L=normalize(vec3(-.38,.70,.78));float s=1.;t=.03;for(int i=0;i<34;i++){float h=mapa(q+L*t).x;s=min(s,h*9./t);t+=clamp(h,.02,.2);if(h<.001||t>3.)break;}s=clamp(s,0.,1.);float ao=clamp(mapa(q+n*.16).x/.16,0.,1.);float l=max(dot(n,L),0.)*s*.82+.22*ao+.14*max(n.y,0.);l+=pow(max(dot(reflect(d,n),L),0.),20.)*.28*s;return vec4(clamp(l,0.,1.),mapa(q).y/4.,1.,1.);}";
  var ALF = COM + "\n#define RO vec3(-.5,2.15,4.3)\n#define TA vec3(0.,-.03,0.)\n#define FO 3.35\nfloat mord(vec3 p){vec2 q=p.xz-vec2(.74,1.06);float a=atan(q.y,q.x);return length(q)-.60-.045*abs(sin(a*5.+.4))-.05*p.y;}vec2 mapa(vec3 p){float b=(fbm(p.xz*5.+p.y*3.)-.5)*.035+(noise(p.xz*24.+p.y*20.)-.5)*.010;float a=min(cil(p-vec3(0.,.36,0.),1.14,.15,.10),cil(p+vec3(0.,.36,0.),1.14,.15,.10))+b;float an=atan(p.z,p.x);float r=cil(p,1.13+.03*sin(an*7.)+.02*sin(an*13.+1.),.225,.12)+(noise(p.xy*17.+p.z*13.)-.5)*.05;float m=-mord(p);float a2=max(a,m+(noise(p.xz*13.+p.y*9.)-.5)*.05),r2=max(r,m-.03);vec2 o=a2<r2?vec2(a2,m>a-.02?2.:1.):vec2(r2,3.);return o;}" + FIN;
  var MAN = COM + "\n#define RO vec3(0.,.15,7.)\n#define TA vec3(0.,.02,0.)\n#define FO 3.9\nvec2 mapa(vec3 p){vec3 q=p;float d=length((q-vec3(.02,-.10,0.))/vec3(.50,.56,.27))-1.;d*=.27;d=sm(d,cap(q,vec3(.02,-.35,0.),vec3(.06,-1.05,-.02),.30,.27),.16);float i=min(cap(q,vec3(-.30,.30,.05),vec3(-.33,.80,.12),.150,.132),cap(q,vec3(-.33,.80,.12),vec3(-.31,1.34,.04),.132,.100));d=sm(d,i,.07);for(int k=0;k<3;k++){float x=-.03+float(k)*.24,y=.42-float(k*k)*.045;float c=min(cap(q,vec3(x,y-.12,.08),vec3(x+.01,y+.10,.10),.140,.135),cap(q,vec3(x+.01,y+.10,.10),vec3(x,y-.05,-.32),.135,.12));d=sm(d,c,.045);}float th=min(cap(q,vec3(-.40,-.34,.05),vec3(-.63,.02,.16),.17,.14),cap(q,vec3(-.63,.02,.16),vec3(-.47,.36,.28),.14,.115));d=sm(d,th,.06);float u=length((q-vec3(-.312,1.33,.115))/vec3(.075,.12,.05))-1.;u*=.05;float m=cap(q,vec3(.07,-1.05,-.02),vec3(.14,-2.4,-.05),.40,.50)+.012*sin(q.y*34.);vec2 o=d<m?vec2(d,1.):vec2(m,3.);if(u<o.x)o=vec2(u,2.);return o;}" + FIN;
  /* la estampa: cada celda lleva fondo, dos colores planos y la plancha negra con trama; ninguna calza justo */
  var ESTAMPA = [
    "uniform sampler2D A,M;uniform float z,alto,sola,eleg,sube,gm,tam;uniform vec4 G,man;uniform vec2 n;uniform vec3 pasa,cr,ca,cv;",
    "vec3 pal(float i){i=mod(i,5.);return i<.5?cr:i<1.5?ca:i<2.5?cv:i<3.5?vec3(.965,.935,.87):vec3(.70,.36,.13);}",
    "float seda(vec2 q,float s){return 1.-smoothstep(.70,.80,noise(q*.42+s)*.55+noise(q*1.2+s*3.)*.45+(noise(q*.012+s)-.5)*.20)*.85;}",
    "float raya(float x,vec2 q,float s){return smoothstep(-2.,2.,x-q.x+(noise(vec2(q.y*.05,s))-.5)*18.);}",
    "vec3 foto(sampler2D S,vec2 d,float e){vec2 u=d/e+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(1.,0.,0.);return textureLod(S,vec2(u.x,1.-u.y),max(0.,log2(720./(e*z)))).rgb;}",
    "float negro(vec3 f,vec2 q,float es){vec2 h=mat2(.7071,-.7071,.7071,.7071)*q/es;float t=.5+.25*(cos(h.x*6.2832)+cos(h.y*6.2832));float l=f.r+(noise(q*.35)-.5)*.10;return f.b*(1.-smoothstep(-.10,.10,l-.20-t*.34));}",
    "vec4 pinta(vec2 p){vec2 q=vec2(p.x/z,alto-p.y/z);vec3 pap=vec3(.965,.935,.87)*(.97+.05*noise(q*.5));vec3 o=pap;",
    " vec2 g=(q-G.xy)/G.zw,c=floor(g);if(c.x>=0.&&c.y>=0.&&c.x<n.x&&c.y<n.y){float id=c.x+c.y*n.x;bool li=abs(id-sola)<.5,ya=li||n.x<1.5,el=abs(id-eleg)<.5;vec2 d=(g-c-.5)*G.zw;float e=min(G.z,G.w)*tam;",
    "  vec3 pp=li?vec3(1.):vec3(raya(pasa.x,q,1.),raya(pasa.y,q,2.),raya(pasa.z,q,3.));",
    "  float k=ya?0.:id+1.;vec2 co=vec2(hash(vec2(id,3.))-.5,hash(vec2(id,8.))-.5)*vec2(17.,13.)*min(1.,e/420.)+vec2(4.,-3.);vec2 m=abs(d)-G.zw*.5+vec2(5.)+(noise(q*.09)-.5)*5.;float cu=1.-smoothstep(0.,1.5,max(m.x,m.y));",
    "  float fo=ya?0.:mod(k*2.+floor(k/3.),4.),bo=ya?1.:mod(fo+1.+mod(k,2.),4.),re=ya?4.:mod(k+floor(k/2.),2.)<.5?4.:mod(fo+3.,4.);if(abs(re-fo)<.5||abs(re-bo)<.5)re=4.;",
    "  o=mix(o,pal(fo),cu*pp.x*seda(q,id+1.));if(el&&sube>0.){float a=atan(d.y,d.x),ry=step(.5,fract(a*11./6.2832+sube*.12));o=mix(o,pal(1.),cu*ry*smoothstep(0.,.3,sube));}",
    "  if(el){float b=1.+.20*sube;float w=.10*sin(sube*9.)*(1.-sube)-.08*sube;d=mat2(cos(w),-sin(w),sin(w),cos(w))*d/b;}",
    "  vec3 f1=foto(A,d-co,e),f=foto(A,d,e);float pz=f1.g*4.;bool co2=pz>2.5&&noise(d/e*95.+3.)*.6+noise(d/e*190.)*.4>.60;vec3 bc=co2?pap:pz>2.5?pal(re):pz>1.5?mix(pal(bo),pap,.55):pal(bo);o=mix(o,bc,step(.5,f1.b)*pp.y*seda(q,id+7.));o=mix(o,pap,step(.5,f1.b)*step(.90,f1.r)*step(pz,1.5)*pp.y*.8);",
    "  o=mix(o,vec3(.07),negro(f,q,mix(6.4,8.5,smoothstep(300.,700.,e)))*pp.z*seda(q,id+13.));}",
    " if(gm>0.){vec2 d=q-man.xy;float a=man.w;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;vec3 f1=foto(M,d-vec2(8.,-5.),man.z),f=foto(M,d,man.z);float pz=f1.g*4.;vec3 bc=pz>2.5?cv:pz>1.5?cr:vec3(1.,.72,.52);o=mix(o,bc,step(.5,f1.b)*seda(q,31.));o=mix(o,vec3(.07),negro(f,q,7.)*seda(q,37.));vec3 f2=foto(M,d+vec2(3.,3.),man.z),f3=foto(M,d-vec2(3.,3.),man.z);o=mix(o,vec3(.07),abs(f2.b-f3.b));}",
    " return vec4(o,1.);}"
  ].join("\n");
  function foto(clave, glsl) { return T.hacer("seri-" + clave, 720, 720, function (k) { T.sombreador(k, "seri-" + clave, glsl, {}, 0, 0, 720, 720, 720); }); }
  function v3(h) { return T.rgb(h).map(function (v) { return v / 255; }); }

  MybMotor.registrar("serigrafia", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var W = e.W, Hh = e.H, H = !e.vertical && !e.cuadrado, V = e.vertical, lt = e.lt, ro = e.ac("#ff5fa2"), nx = V ? 2 : 4, ny = V ? 4 : 2, ar = H ? [0, 122, W, 560] : V ? [0, 262, W, 890] : [0, 122, W, 566], cw = ar[2] / nx, ch = ar[3] / ny, cx = V ? 0 : 1, cy = V ? 1 : 0, G, u = { sola: -1, eleg: -1, sube: 0, gm: 0, tam: 1.08 }, pa = [9999, 9999, 9999], gri = [1, 1], sq = null, i;
      function pasada(t0, d) { return T.clamp((lt - t0) / d); }
      function tres(t0, d, pausa) { for (var j = 0; j < 3; j++) { var q = pasada(t0 + j * (d + pausa), d); pa[j] = q >= 1 ? 9999 : q <= 0 ? -99 : T.lerp(-40, W + 60, T.suave(q)); if (q > 0 && q < 1) sq = [pa[j], j]; } }
      if (e.i === 0) { G = H ? [700, 0, 900, 900] : V ? [0, 640, W, 960] : [0, 300, W, 600]; u.tam = H ? 1.12 : 1.06; u.sola = 0; if (lt < 0.55) { u.sola = -1; pa = [T.lerp(G[0] - 40, W + 80, T.sal(lt / 0.5)), T.lerp(G[0] - 200, W + 80, T.sal(lt / 0.55)), T.lerp(G[0] - 400, W + 80, T.sal(lt / 0.55))]; } }
      else if (e.i === 1) { G = [0, ar[1], W, ar[3]]; tres(0.12, 0.62, 0.1); u.tam = V ? 1.04 : 1.14; if (lt > 2.28) u.sola = 0; }
      else { var a = e.i === 2 ? T.suave(lt / 0.65) : 1; gri = [nx, ny]; G = [T.lerp(-cx * W, 0, a), T.lerp(ar[1] - cy * ar[3], ar[1], a), T.lerp(W, cw, a), T.lerp(ar[3], ch, a)]; u.sola = cx + cy * nx; u.tam = 1.1; if (e.i === 2) { tres(0.75, 0.78, 0.12); } }
      c.fillStyle = "#f6eede"; c.fillRect(0, 0, W, Hh);
      var mx = 0, my = 0, ms = H ? 640 : V ? 720 : 520;
      if (e.i === 3) { var k0 = V ? 4 : 6, ex = (k0 % nx + 0.5) * cw, ey = ar[1] + (Math.floor(k0 / nx) + 0.5) * ch, en = T.sal((lt - 0.45) / 0.7), to = Math.max(0, 1 - Math.abs(lt - 1.3) / 0.16); u.eleg = k0; u.sube = T.rebote((lt - 1.3) / 0.45); u.gm = 1; mx = ex + cw * 0.2 + ms * 0.395 + (1 - en) * 760 - to * 16 + Math.sin(e.t * 2.4) * 4; my = ey + ch * 0.12 + ms * 0.06 + (1 - en) * 120; }
      var un = { A: foto("alfajor", ALF), M: foto("mano", MAN), z: e.px, alto: Hh, G: G, n: gri, pasa: pa, sola: u.sola, eleg: u.eleg, sube: Math.max(0, u.sube), gm: u.gm, tam: u.tam, man: [mx, my, ms, -1.2], cr: v3(ro), ca: v3("#ffd400"), cv: v3("#22b8b0") };
      T.sombreador(c, "seri", ESTAMPA, un, 0, 0, W, Hh, 1600);

      /* la manigueta: goma, madera y el labio de tinta que arrastra */
      if (sq) { var x = sq[0], y0 = ar[1] - 16, h = ar[3] + 32, col = [ro, "#ffd400", N][sq[1]]; c.save(); c.translate(x, 0); T.F(c, T.R(46, y0 + 10, 74, h, 8), "rgba(18,18,18,.20)"); T.F(c, function (q) { q.moveTo(0, y0 + 14); for (var i = 0; i <= 24; i++) q.lineTo(20 + T.ruido(i * 0.7, e.t * 5) * 30, y0 + 14 + (h - 28) * i / 24); q.lineTo(0, y0 + h - 14); q.closePath(); }, col); T.F(c, T.R(-14, y0, 22, h, 4), "#3b3b3b"); T.F(c, T.R(-14, y0, 7, h, 3), "#6a6a6a"); T.F(c, T.R(-74, y0 - 6, 64, h + 12, 9), T.lin(c, -74, 0, -10, 0, ["#e9bf85", "#d79f5c", "#a86f34"])); for (i = 0; i < 6; i++) T.L(c, [-66 + i * 10, y0 + 8, -65 + i * 10 + Math.sin(i) * 3, y0 + h - 8], "rgba(110,62,20,.28)", 1.6); T.S(c, T.R(-74, y0 - 6, 64, h + 12, 9), N, 4); c.restore(); }

      /* letra impresa a dos pasadas, corrida */
      function estampar(s, o, abajo, arriba, d) { o.fuente = FN; o.peso = 400; T.frase(c, s, Object.assign({}, o, { x: o.x + d, y: o.y + d * 0.8, color: abajo })); return T.frase(c, s, Object.assign({}, o, { color: arriba })); }
      if (e.i === 0) { var o = H ? { x: 355, y: 450, w: 600, h: 720, max: 128, inter: 1.06 } : V ? { x: 450, y: 390, w: 780, h: 440, max: 118, inter: 1.06 } : { x: 450, y: 158, w: 820, h: 250, max: 88, inter: 1.04 }, q = T.rebote((lt - 0.05) / 0.4); c.save(); c.translate(o.x, o.y); c.scale(q, q); c.translate(-o.x, -o.y); estampar(e.titulo, o, ro, N, 9); c.restore(); }
      else {
        estampar(e.titulo, { x: H ? 800 : 450, y: H ? 62 : V ? 196 : 62, w: H ? 1200 : 780, h: 56, max: 46 }, ["", "#ffd400", "#22b8b0", ro][e.i], N, 4);
        var ol = H ? { x: 800, y: 793, w: 1460, h: 150, max: 84, inter: 1.1 } : V ? { x: 450, y: 1280, w: 780, h: 210, max: 84, inter: 1.12 } : { x: 450, y: 793, w: 820, h: 170, max: 62, inter: 1.1 }, ap = T.clamp((lt - 0.1) / 0.45); c.save(); c.beginPath(); c.rect(0, 0, W * T.suave(ap), Hh); c.clip(); estampar(e.txt, ol, [0, ro, "#ffd400", "#22b8b0"][e.i], N, 7); c.restore();
      }
      /* falta de tinta y grano sobre todo lo impreso */
      e.capa("seda", function (k) { for (var i = 0; i < 2600; i++) { k.fillStyle = "rgba(246,238,222," + (0.25 + 0.6 * T.azar(i)) + ")"; var r = 0.5 + Math.pow(T.azar(i + 5), 5) * 3; k.beginPath(); k.arc(T.azar(i * 3) * W, T.azar(i * 7 + 2) * Hh, r, 0, T.TAU); k.fill(); } });
    }
  });
})();
