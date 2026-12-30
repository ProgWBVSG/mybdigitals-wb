/* Plastilina · ¿Por qué se infla el pan? Doce cuadros por segundo, masa con huellas de dedos. */
(function () {
  var T = MybMotor.T, FN = "Fredoka";
  var GLSL = [
    "uniform sampler2D letras,alturas;uniform vec3 cAc,cMasa;uniform float vert,bur[8],horno,infla,come,duerme,dist,alt,cuadroT,boca,vapor,brillo,ancho;",
    "mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
    "float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}",
    "float smax(float a,float b,float k){return -smin(-a,-b,k);}",
    "float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}",
    "vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}",
    "vec3 lugar(int i){if(vert>.5)return i==0?vec3(-.56,.88,0.):i==1?vec3(.1,1.4,0.):i==2?vec3(.6,.74,0.):i==3?vec3(-.22,.4,0.):i==4?vec3(.28,.32,0.):i==5?vec3(-.8,.42,0.):i==6?vec3(.02,.86,0.):vec3(-.38,1.4,0.);return i==0?vec3(-.95,.6,0.):i==1?vec3(.08,.84,0.):i==2?vec3(1.05,.55,0.):i==3?vec3(-.42,.3,0.):i==4?vec3(.55,.3,0.):i==5?vec3(-1.55,.35,0.):i==6?vec3(1.62,.32,0.):vec3(.62,.98,0.);}\nvec3 fm(){return vert>.5?vec3(.78,.54,.8):vec3(.5,.73,.72);}",
    "vec3 esc(vec3 p){return p/vec3(infla,infla*mix(.86,1.05,smoothstep(1.,1.5,infla)),infla);}",
    /* bicho de levadura */
    "vec2 bicho(vec3 p,float f,float s){vec2 r;p.y-=sin(t*9.+f)*.018;float ab=come*(.5+.5*sin(t*13.+f*2.));p/=s;float e=length(p*vec3(1.,1.08,1.1))-.34;e=smin(e,length(p-vec3(.24,.24,-.02))-.13,.1);r=vec2(e,2.);",
    " vec3 b=p-vec3(0.,-.1,.32);r.x=smax(r.x,-(length(b*vec3(1.,1.5/(.35+ab),1.))-.13),.03);",
    " for(int k=0;k<2;k++){float l=k==0?-1.:1.;vec3 o=p-vec3(l*.125,.1,.29);float d=length(o)-.092;r=mn(r,vec2(d,3.));vec3 q=o-vec3(.01,-.01,.07);r=mn(r,vec2(length(q*vec3(1.,duerme>.5?3.5:1.,1.))-.045,4.));if(duerme>.5)r=mn(r,vec2(length(o-vec3(0,.02,.02))-.1,2.));}",
    " vec3 a=p;a.x=abs(a.x)-.33;a.xy=rot(.6)*a.xy;r=mn(r,vec2(length(vec2(length(a.xz),max(abs(a.y+.06)-.08,0.)))-.05,2.));r.x*=s*.8;return r;}",
    "vec2 mapa(vec3 p){float on=.035*(noise(p.xz*1.7+3.)+noise(p.zx*4.)*.35);vec2 r=vec2(p.y-on,0.);",
    /* pared del fondo */
    " float pa=p.z+3.1+.05*noise(p.xy*2.3)+.02*noise(p.xy*7.);r=mn(r,vec2(pa,1.));",
    /* tabla */
    " vec3 tb=p-vec3(0.,.1,.1);r=mn(r,vec2(caja(tb,vec3(2.75,.11,1.35),.1)-.012*noise(p.xz*5.),9.));",
    /* bollo cortado de frente */
    " vec3 q=esc(p-vec3(0.,.2,-.1));float el=(length(q*fm())-1.)/.82;if(el<.45){float m=smax(el+.02*noise(q.xy*4.+q.z*3.),-q.y+.02,.12);m=smax(m,q.z-.12,.13);for(int i=0;i<8;i++){if(bur[i]>.01){vec3 l=lugar(i);m=smax(m,-(length((q-l-vec3(0.,0.,.18))*vec3(1.,1.,.8))-bur[i]),.06);}}",
    /* cortes de la corteza de arriba */
    "  if(horno>.02){for(int k=-1;k<2;k++){vec3 s=q-vec3(float(k)*.72,(vert>.5?1.8:1.3)-.14*abs(float(k)),-.35);s.xz=rot(.5)*s.xz;m=smax(m,-(length(vec2(length(s.xy*vec2(1.,.8)),max(abs(s.z)-.4,0.)))-.09*horno),.08);}}",
    "  r=mn(r,vec2(m*.72,5.));}else r=mn(r,vec2(el*.72,5.));",
    /* bichos en sus huecos y cubitos de azúcar */
    " float es=infla;for(int i=0;i<3;i++){vec3 l=lugar(i);vec3 w=p-vec3(0.,.2,-.1)-(l+vec3(0.,-.06,-.02))*vec3(infla,infla*mix(.86,1.05,smoothstep(1.,1.5,infla)),infla);float cerca=length(w)-.6;if(cerca<.25)r=mn(r,bicho(w,float(i)*2.1,.72+.12*(es-1.)));else r=mn(r,vec2(cerca,2.));}",
    " if(come>.01){for(int i=0;i<6;i++){float f=fract(cuadroT*.55+float(i)*.37);int b=i-(i/3)*3;vec3 l=lugar(b);float an=float(i)*2.4+.6;vec3 de=l+vec3(cos(an)*.78,sin(an)*.42+.05,.42),a=l+vec3(0.,-.1,.4);vec3 c=mix(de,a,smoothstep(.35,.95,f));float s=.085*(1.-smoothstep(.82,.97,f))*smoothstep(0.,.12,f)*come;if(s>.005){vec3 w=p-vec3(0.,.2,-.1)-c*vec3(infla,infla*.86,infla);w.xy=rot(an+f*3.)*w.xy;w.xz=rot(an)*w.xz;r=mn(r,vec2(caja(w,vec3(s),s*.3),6.));}}}",
    /* horno: llega desde atrás y rodea */
    " if(horno>.001){float ab=1.-horno;float ma=vert>.5?.45:0.;vec3 h=p-vec3(0.,2.05+ma+ab*6.5,-.55);float ex=caja(h,vec3(3.35*ancho,2.3+ma,1.75),.35);float hu=caja(h-vec3(0.,-.2,.7),vec3(2.78*ancho,1.8+ma,2.1),.3);float d=smax(ex,-hu,.14)+.016*noise(p.xy*3.+p.z);r=mn(r,vec2(d*.9,7.));",
    "  for(int k=0;k<4;k++){vec3 b=h-vec3((float(k)-1.5)*.62*1.3*ancho,1.95+ma,1.72);r=mn(r,vec2(length(b)-.15,k==0?8.:3.));}",
    "  vec3 g=h-vec3(0.,1.32+ma,.25);g.z=abs(g.z)-.42;r=mn(r,vec2(max(length(g.yz+vec2(.04*sin(g.x*3.),0.))-.085,abs(h.x)-2.7*ancho),8.));}",
    /* vapor: rulitos de masa */
    " if(vapor>.01){for(int k=0;k<3;k++){float f=fract(cuadroT*.35+float(k)*.33);vec3 v=p-vec3((float(k)-1.)*(vert>.5?.62:1.05),.2+(vert>.5?1.85:1.36)*infla*1.05-.25*abs(float(k)-1.)+f*.7+.1,.3);v.x-=.12*sin(v.y*7.+float(k)*2.+cuadroT*3.);float s=vapor*sin(f*3.14);r=mn(r,vec2((length(vec2(length(v.xz),max(abs(v.y)-.2*s,0.)))-.085*s)*.7,3.));}}",
    " return r;}",
    "vec3 normal(vec3 p){vec2 e=vec2(.003,-.003);return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}",
    "float sombra(vec3 o,vec3 d){float r=1.,s=.05;for(int i=0;i<20;i++){float h=mapa(o+d*s).x;r=min(r,8.*h/s);s+=clamp(h,.05,.35);if(r<.01||s>5.)break;}return clamp(r,0.,1.);}",
    "float hueca(vec3 p,vec3 n){float o=0.,k=1.;for(int i=1;i<5;i++){float h=.075*float(i);o+=(h-mapa(p+n*h).x)*k;k*=.65;}return clamp(1.-1.7*o,0.,1.);}",
    /* huellas: surcos concéntricos en manchones */
    "float huella(vec2 u,float s){vec2 c=floor(u),f=fract(u)-.5;float a=hash(c+s);if(a<.45)return 0.;vec2 o=(vec2(hash(c+s+3.),hash(c+s+7.))-.5)*.4;f-=o;f=rot(a*6.)*f;float r=length(f*vec2(1.,.68));return smoothstep(.3,.16,r)*sin(r*120.+noise(f*9.)*4.);}",
    "vec4 pinta(vec2 g){vec2 u=(g-.5*R)/R.y;float ce=floor(t*12.+.5);u+=(vec2(hash(vec2(ce,1.)),hash(vec2(ce,2.)))-.5)*.0016;",
    " vec3 mira=vec3(0.,alt,0.),ojo=mira+vec3(0.,dist*.17,dist);vec3 f=normalize(mira-ojo),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f);vec3 d=normalize(f*2.1+x*u.x+y*u.y);",
    " float s=dist*.35;vec2 h=vec2(1.,0.);for(int i=0;i<80;i++){h=mapa(ojo+d*s);if(h.x<.0016*s*.35)break;s+=h.x*.92;if(s>30.)break;}",
    " vec3 p=ojo+d*s,n=normal(p);float id=h.y;vec3 a=vec3(.2,.52,.5);if(id<.5)a=vec3(.8,.36,.17);if(id>1.5)a=cAc;if(id>2.5)a=vec3(1.,.96,.88);if(id>3.5)a=vec3(.16,.1,.1);",
    " if(id>4.5&&id<5.5){vec3 q=esc(p-vec3(0.,.2,-.1));float corte=smoothstep(-.02,.09,q.z);vec3 cos=mix(cMasa,mix(vec3(.86,.5,.16),vec3(.62,.3,.09),smoothstep(.5,1.2,q.y)*.6+.3*noise(q.xy*5.)),brillo);a=mix(cos,mix(vec3(.98,.9,.72),vec3(1.,.9,.66),brillo),corte*(1.-brillo*.0));float bor=(length(q*fm())-1.);a=mix(a,cos,smoothstep(-.09,-.045,bor));}",
    " if(id>5.5)a=vec3(1.,1.,.99);if(id>6.5)a=vec3(.78,.24,.2);if(id>7.5)a=vec3(.95,.76,.3);if(id>8.5)a=vec3(.62,.37,.2);a=pow(a,vec3(2.1));a*=.9+.22*fbm(p.xy*3.+p.z*2.+ce*.0);",
    /* relieve de la masa */
    " vec3 an=abs(n);vec2 uv=an.y>.6?p.xz:an.x>.6?p.zy:p.xy;float es=id<1.5?1.3:2.4;float e=.004;vec2 j=vec2(floor(ce/3.)*.013);",
    " #define REL(q) (huella((q)*es*.62+j,1.)*.0021+huella((q)*es*.9+5.,4.)*.0015+noise((q)*9.)*.011+noise((q)*28.)*.0032)",
    " float r0=REL(uv);vec2 gr=vec2(REL(uv+vec2(e,0.))-r0,REL(uv+vec2(0.,e))-r0)/e;if(id>2.5&&id<4.5)gr*=.3;vec3 bn=an.y>.6?vec3(gr.x,0.,gr.y):an.x>.6?vec3(0.,gr.y,gr.x):vec3(gr,0.);n=normalize(n-bn*1.1);",
    " vec3 L=normalize(vec3(-.55,.85,.75));float so=sombra(p+n*.02,L),ao=hueca(p,n);float df=clamp(dot(n,L)*.75+.25,0.,1.);vec3 l=vec3(1.5,1.36,1.16)*df*mix(.2,1.,so)+mix(vec3(.5,.26,.16),vec3(.42,.52,.62),n.y*.5+.5)*.62*ao;",
    " if(horno>.4&&id>1.5){vec3 q=p-vec3(0.,3.4,-.3);l+=vec3(1.5,.5,.1)*(horno-.4)*.9*max(dot(n,normalize(q)),0.)/(1.+dot(q,q)*.3);}",
    " vec3 c=a*l*mix(.55,1.,ao);vec3 H=normalize(L-d);c+=vec3(1.)*(pow(max(dot(n,H),0.),22.)*.09+(id>3.5&&id<4.5?pow(max(dot(n,H),0.),60.)*.9:0.))*so;if(id>7.5&&id<8.5&&horno>.5)c+=vec3(1.,.35,.05)*.5*(p.z<.9?1.6:0.);",
    " c*=1.-.35*dot(u*vec2(R.y/R.x*1.6,1.),u*vec2(R.y/R.x*1.6,1.));c=pow(clamp(c/(1.+c*.12),0.,1.),vec3(1./2.1));",
    /* letras de plastilina pegadas adelante */
    " vec2 w=g/R+(vec2(hash(vec2(ce,5.)),hash(vec2(ce,6.)))-.5)*.0012;vec2 px=1.6/R;float al=texture(alturas,w).r;float sm=texture(alturas,w+vec2(5.,9.)*1.3/R*(R.y/720.)).r,sm2=texture(alturas,w+vec2(9.,16.)*1.3/R*(R.y/720.)).r;c*=1.-.5*max(smoothstep(.2,.7,sm),.6*smoothstep(.1,.6,sm2));",
    " float bo=smoothstep(.46,.53,al+.02*noise(g*.05));if(bo>0.){vec2 dg=vec2(texture(alturas,w+vec2(px.x*2.,0.)).r-texture(alturas,w-vec2(px.x*2.,0.)).r,texture(alturas,w+vec2(0.,px.y*2.)).r-texture(alturas,w-vec2(0.,px.y*2.)).r);vec2 k=g/R.y*9.;float r1=huella(k*.8+3.,2.)*.12+noise(k*5.)*.5,r2=huella(k*.8+3.+vec2(.03,0.),2.)*.12+noise(k*5.+vec2(.2,0.))*.5;vec3 m=normalize(vec3(-dg*(3.4*R.y/720.)-vec2(r2-r1,0.)*.9,1.));vec4 tc=texture(letras,w);vec3 q=pow(tc.rgb,vec3(2.1));float dl=clamp(dot(m,L)*.8+.2,0.,1.);vec3 cc=q*(vec3(1.35,1.25,1.1)*dl+vec3(.22,.24,.3));cc+=pow(max(dot(m,normalize(L+vec3(0,0,1))),0.),26.)*.16;c=mix(c,pow(clamp(cc,0.,1.),vec3(1./2.1)),bo);}",
    " return vec4(c,1.);}"
  ].join("\n");
  function col(h) { return T.rgb(h).map(function (v) { return v / 255; }); }
  var TONOS = ["#fff4e0", "#f2c14e", "#ff9f7a", "#ffffff", "#ffd98a"];

  MybMotor.registrar("plastilina", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#f2c14e"), v = e.vertical, t = Math.floor(e.t * 12 + 0.001) / 12, i, D = function (n) { return t - (n ? [0, e.pasos[1].ini, e.pasos[2].ini, e.pasos[3].ini][n] : 0); }, K = function (n, d, a) { return T.suave((D(n) - (a || 0)) / d); };
      var gas = K(2, 3, 0.35), coc = K(3, 2.2, 1), hor = T.rebote(T.clamp((D(3) - 0.05) / 0.8)), come = K(1, 0.4, 0.1) * (1 - K(2, 0.35, 0.1));
      if (e.i === 0) come = 0.6 * K(0, 0.3, 1);
      var bur = [0.42, 0.42, 0.42, 0, 0, 0, 0, 0]; for (i = 0; i < 8; i++) { var a = T.suave(gas * 1.7 - i * 0.09); bur[i] = i < 3 ? 0.41 + 0.05 * a : [0, 0, 0, 0.2, 0.22, 0.24, 0.24, 0.2][i] * a; bur[i] *= 1 + 0.05 * Math.sin(t * 7 + i * 2) * gas * (1 - coc); }
      var inf = 1 + 0.42 * gas + 0.06 * coc + 0.025 * Math.sin(t * 8) * gas * (1 - coc);
      /* letras: color y altura */
      var s = v ? 0.8 : 0.75, w = e.W * s, h = e.H * s, letras = function (k, o, txt, modo) { T.frase(k, txt, Object.assign({}, o, { letra: function (q, l, x, y, n, tam) { q.save(); q.translate(x, y + (T.azar(n * 3 + 1) - 0.5) * tam * 0.07); q.rotate((T.azar(n + 5) - 0.5) * 0.1); var g = modo ? "#fff" : o.tono || TONOS[n % TONOS.length]; q.fillStyle = q.strokeStyle = g; q.lineWidth = tam * (modo ? (o.tono ? 0.006 : 0.05) : 0.22); q.lineJoin = "round"; q.strokeText(l, 0, 0); q.fillText(l, 0, 0); q.restore(); } })); };
      var zt = e.zTitulo, zl = e.zTexto, grande = { x: e.W / 2, y: v ? e.H * 0.225 : e.H * 0.2, w: e.W * 0.84, h: v ? 380 : 230, max: v ? 132 : 124, fuente: FN, peso: 700, inter: 1.06 }, chico = { x: zt.x, y: zt.y, w: zt.w * 0.96, h: zt.h * 0.95, max: v ? 60 : 58, fuente: FN, peso: 500, tono: "#fff4e0" }, ley = { x: zl.x, y: zl.y, w: zl.w * 0.94, h: zl.h * 0.94, max: v ? 88 : 86, fuente: FN, peso: 500, inter: 1.06, tono: "#fff4e0" };
      var paso = e.i, pinta = function (modo) { return function (k) { k.scale(s, s); if (modo) { k.fillStyle = "#000"; k.fillRect(0, 0, e.W, e.H); k.filter = "blur(" + (paso ? 0.9 : 4.2) * s + "px)"; } if (paso === 0) letras(k, grande, e.titulo, modo); else { letras(k, chico, e.titulo, modo); if (modo) k.filter = "blur(" + 1.5 * s + "px)"; letras(k, ley, e.txt, modo); } if (modo) k.filter = "none"; }; };
      var base = "plastilina-" + e.titulo + paso + e.txt + ac, tl = T.hacer(base + "c", w, h, pinta(false)), ta = T.hacer(base + "h", w, h, pinta(true));
      /* entran de a pedazos, como en el cuadro a cuadro */
      var kk = Math.floor(T.clamp((e.lt + 0.04) / (paso ? 0.5 : 0.75)) * 9) / 9, viva = T.tela("plastilina-viva", w, h), q = viva.getContext("2d"); q.fillStyle = "#000"; q.fillRect(0, 0, w, h);
      var N = 14, b = paso ? ley : grande, y0 = (b.y - b.h / 2 - 20) * s, y1 = (b.y + b.h / 2 + 20) * s; if (paso) q.drawImage(ta, 0, 0, w, y0 > 0 ? Math.min(y0, h * 0.4) : 1, 0, 0, w, y0 > 0 ? Math.min(y0, h * 0.4) : 1);
      for (i = 0; i < N; i++) { var r = T.clamp(kk * 1.6 - (i / N) * 0.6), z = T.rebote(r); if (r <= 0) continue; q.save(); q.beginPath(); q.rect((i / N) * w, y0, w / N + 1, y1 - y0); if (r < 1) { q.clip(); q.globalAlpha = T.clamp(z); } else q.clip(); q.drawImage(ta, 0, (1 - z) * 26 * s); q.restore(); }
      viva.vivo = true;
      var sube = K(2, 1.6, 0.2), fin = K(3, 1, 0), pre = 1 - K(1, 0.9, 0), dis = v ? [12, 10.8, 14.6, 18.4] : e.cuadrado ? [9.8, 8.6, 11.6, 13.4] : [7, 5.2, 7.7, 9.8], al2 = v ? [1.75, 1.05, 1.45, 1.95] : e.cuadrado ? [1.9, 0.95, 1.05, 1.8] : [1.75, 0.68, 0.95, 1.7], pone = function (l) { return T.lerp(T.lerp(T.lerp(l[1], l[0], pre), l[2], sube), l[3], fin); };
      var ok = T.sombreador(c, "plastilina", GLSL, { t: t, cuadroT: t, letras: tl, alturas: viva, cAc: col(ac), cMasa: [0.96, 0.85, 0.64], bur: bur, horno: D(3) > 0.05 ? Math.max(0.002, hor) : 0, infla: inf, come: come, duerme: coc > 0.45 ? 1 : 0, dist: pone(dis), alt: pone(al2), vapor: K(3, 0.6, 1.9), brillo: coc, boca: 0, vert: v ? 1 : 0, ancho: v ? 0.76 : e.cuadrado ? 1.08 : 1.18 }, 0, 0, e.W, e.H, v ? 880 : 820);
      if (!ok) { c.fillStyle = "#3f8f8a"; c.fillRect(0, 0, e.W, e.H); T.frase(c, e.txt, Object.assign({ color: "#fff4e0" }, ley)); }
    }
  });
})();
