/* 3D suave · ¿Cómo funciona una tarjeta de sellos? Formas infladas trazadas por rayos. */
(function () {
  var T = MybMotor.T, FN = "Baloo 2", TINTA = "#3a2f63";
  var GLSL = [
    "uniform vec3 mira,cAc,cTar;uniform vec2 foco,tar,cuadro;uniform float sel[5],filas,vaso;uniform vec4 timbre,regalo,moneda;uniform float tapa,dist,giro,aplasta;",
    "mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
    "float caja(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}",
    "float disco(vec3 p,float R,float h,float r){vec2 d=abs(vec2(length(p.xy),p.z))-vec2(R,h)+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}",
    "float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}",
    "float smax(float a,float b,float k){return -smin(-a,-b,k);}",
    "float estre(vec2 p,float r){float a=atan(p.x,p.y),n=6.28318/5.;a=mod(a+n*.5,n)-n*.5;vec2 q=length(p)*vec2(cos(a),abs(sin(a)));vec2 v=vec2(r,0.),w=r*.5*vec2(cos(n*.5),sin(n*.5));vec2 e=w-v;vec2 m=normalize(vec2(e.y,-e.x));return dot(q-v,m)*(m.x>0.?1.:-1.);}",
    "vec2 hueco(int i){if(filas<1.5)return vec2((float(i)-2.)*.735,-.2);return i<3?vec2((float(i)-1.)*.8,.12):vec2((float(i)-3.5)*.8,-.68);}",
    "vec2 mn(vec2 a,vec2 b){return a.x<b.x?a:b;}",
    /* tarjeta y todo lo que vive sobre ella (z hacia afuera) */
    "vec3 enTar(vec3 p){p-=vec3(0.,.12-aplasta*.05,0.);p.yz=rot(.2+aplasta*.07)*p.yz;p.xz=rot(giro)*p.xz;return p;}",
    "vec2 mapa(vec3 p){vec2 r=vec2(p.y+1.62,0.);vec3 q=enTar(p);",
    " float dt=caja(q,vec3(tar,.2),.19);if(dt<.35){float d=dt;for(int i=0;i<5;i++){vec2 h=hueco(i);d=smax(d,-disco(q-vec3(h,.24),.31,.13,.1),.07);}r=mn(r,vec2(d,1.));",
    "  float y0=filas<1.5?.46:.78;r=mn(r,vec2(caja(q-vec3(-tar.x*.42,y0,.2),vec3(tar.x*.4,.1,.07),.07),2.));r=mn(r,vec2(disco(q-vec3(tar.x-.34,y0,.2),.13,.07,.06),4.));",
    "  for(int i=0;i<5;i++){float s=sel[i];if(s>.01){vec3 h=q-vec3(hueco(i),.17+(1.-s)*.1);float d1=disco(h/s,.27,.13,.1)*s;d1=smin(d1,max(estre(h.xy/s,.17)*s-.012,abs(h.z-.13*s)-.05*s)-.012,.03);r=mn(r,vec2(d1,3.));}}}else r=mn(r,vec2(dt-.2,1.));",
    /* timbre de goma */
    " if(timbre.w>0.){vec3 k=q-timbre.xyz;float bt=length(k-vec3(0,0,.6))-.85;if(bt>.4)r=mn(r,vec2(bt,3.));else{float b=disco(k-vec3(0,0,.13),.32,.13,.09);b=min(b,length(k-vec3(0,0,.45))-.0);float m=length(vec2(length(k.xy),max(abs(k.z-.5)-.28,0.)))-.11;float o=length((k-vec3(0,0,1.02))*vec3(1,1,1.1))-.27;r=mn(r,vec2(disco(k-vec3(0,0,.13),.32,.13,.09),3.));r=mn(r,vec2(smin(m,o,.16),4.));}}",
    /* regalo */
    " if(regalo.w>.01){float s=regalo.w;vec3 g=(p-regalo.xyz)/s;if(length(g)>1.6)r=mn(r,vec2((length(g)-1.35)*s,5.));else{g.xz=rot(.5+sin(t*1.6)*.08)*g.xz;float c=caja(g,vec3(.6,.48,.6),.2);vec3 l=g-vec3(0,.52+tapa*.5,0);l.xy=rot(tapa*.35)*l.xy;float d=caja(l,vec3(.69,.17,.69),.14);r=mn(r,vec2(min(c,d)*s,5.));",
    "  float z=min(caja(g,vec3(.15,.5,.63),.08),caja(g,vec3(.63,.5,.15),.08));z=min(z,min(caja(l,vec3(.15,.19,.72),.08),caja(l,vec3(.72,.19,.15),.08)));vec3 a=l-vec3(0,.36,0);a.x=abs(a.x)-.27;a.xy=rot(.5)*a.xy;float to=length(vec2(length(a.xy*vec2(1.,1.35))-.2,a.z))-.085;z=min(z,min(to,length(l-vec3(0,.27,0))-.13));r=mn(r,vec2(z*s*.9,3.));}}",
    /* moneda */
    " if(moneda.w>.01){float s=moneda.w;vec3 m=(p-moneda.xyz)/s;float bm=length(m)-.62;if(bm>.3)r=mn(r,vec2(bm*s,6.));else{m.xz=rot(t*3.4)*m.xz;float d=disco(m,.5,.12,.1);d=smax(d,-disco(vec3(m.xy,abs(m.z)-.16),.37,.07,.05),.04);d=smin(d,max(estre(m.xy,.27)-.02,abs(m.z)-.13)-.015,.04);r=mn(r,vec2(d*s*.9,6.));}}",
    /* vaso de café: la compra */
    " if(vaso>.01){vec3 v=(p-vec3(-foco.x,-1.62,foco.y))/vaso;float bv=length(v-vec3(0,.75,0))-1.05;if(bv>.4)r=mn(r,vec2(bv*vaso,2.));else{float h=clamp(v.y/1.25,0.,1.);float ra=mix(.36,.5,h);float d=(length(vec2(max(length(v.xz)-ra+.08,0.),max(abs(v.y-.66)-.56,0.)))-.09)*.9;r=mn(r,vec2(d*vaso,2.));float f=(length(vec2(max(length(v.xz)-ra+.05,0.),max(abs(v.y-.62)-.22,0.)))-.09)*.9;r=mn(r,vec2(f*vaso,4.));vec3 w=v-vec3(0,1.32,0);float k=length(vec2(max(length(w.xz)-.47,0.),max(abs(w.y)-.03,0.)))-.09;k=smin(k,length(vec2(max(length(w.xz)-.3,0.),max(abs(w.y-.13)-.03,0.)))-.07,.08);r=mn(r,vec2(k*vaso,1.));}}",
    /* pelotitas */
    " vec3 b=p-vec3(-foco.x*1.55,-1.28,-1.2);r=mn(r,vec2(length(b)-.34,4.));b=p-vec3(foco.x*1.7,-1.36,-.9);r=mn(r,vec2(length(b)-.26,3.));b=p-vec3(foco.x*1.45,1.1+sin(t*.9)*.15,-2.6);r=mn(r,vec2(length(b)-.38,1.));b=p-vec3(-foco.x*1.3,1.5+sin(t*.8+2.)*.15,-3.);r=mn(r,vec2(length(b)-.3,6.));",
    " return r;}",
    "vec3 normal(vec3 p){vec2 e=vec2(.0022,-.0022);return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}",
    "float sombra(vec3 o,vec3 d){float r=1.,s=.05+.05*hash(o.xz*91.7);for(int i=0;i<22;i++){float h=mapa(o+d*s).x;r=min(r,5.5*h/s);s+=clamp(h,.05,.4);if(r<.01||s>6.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}",
    "float hueca(vec3 p,vec3 n){float o=0.,k=1.;for(int i=1;i<5;i++){float h=.09*float(i)*1.4;o+=(h-mapa(p+n*h).x)*k;k*=.62;}return clamp(1.-1.25*o,0.,1.);}",
    "vec4 pinta(vec2 g){vec2 u=(g-.5*R)/R.y;u.y-=cuadro.y;vec3 ojo=mira+vec3(0.,.62,1.)*vec3(1.,dist*.42,dist);vec3 f=normalize(mira-ojo),x=normalize(cross(f,vec3(0,1,0))),y=cross(x,f);vec3 d=normalize(f*2.2+x*u.x+y*u.y);",
    " vec3 cielo=mix(vec3(.72,.62,.97),vec3(.93,.89,1.),smoothstep(-.6,.55,u.y+.25*sin(u.x*.8)));cielo=pow(cielo,vec3(1.8));",
    " float s=dist*.45;vec2 h=vec2(1.,0.);bool ok=false;for(int i=0;i<90;i++){h=mapa(ojo+d*s);if(h.x<.0012*s*.4){ok=true;break;}s+=h.x*.95;if(s>26.)break;}",
    " vec3 c=cielo;if(ok){vec3 p=ojo+d*s,n=normal(p);vec3 L=normalize(vec3(-.5,.95,.65));vec3 a=vec3(.77,.68,.98);float id=h.y;",
    "  if(id>.5)a=cTar;if(id>1.5)a=vec3(.98,.96,1.);if(id>2.5)a=cAc;if(id>3.5)a=vec3(.33,.8,.66);if(id>4.5)a=vec3(1.,.9,.72);if(id>5.5)a=vec3(1.,.76,.26);a=pow(a,vec3(2.));",
    "  float dif=clamp(dot(n,L)*.62+.38,0.,1.);dif*=dif;float so=sombra(p+n*.02,L),ao=hueca(p,n);vec3 piso=pow(vec3(.8,.7,1.),vec3(2.));",
    "  vec3 l=vec3(1.18,1.1,1.02)*dif*mix(.32,1.,so)+mix(piso*.62,vec3(.72,.76,1.),n.y*.5+.5)*.52*ao;c=a*l*mix(vec3(.62,.5,.78),vec3(1.),ao);float fr=pow(1.-max(dot(n,-d),0.),3.);if(id>.5){c+=vec3(.95,.85,1.)*fr*.3*ao;vec3 H=normalize(L-d);c+=vec3(1.)*(pow(max(dot(n,H),0.),38.)*.3+pow(max(dot(n,H),0.),160.)*.25)*so;c+=a*a*.12;}",
    "  if(id<.5)c=mix(cielo*mix(.5,1.,so*.5+ao*.5)*mix(vec3(.82,.72,1.),vec3(1.),so),cielo,smoothstep(9.,19.,s-dist*.3));}",
    " c=c/(1.+c*.18)*1.12;return vec4(pow(clamp(c,0.,1.),vec3(1./2.05)),1.);}"
  ].join("\n");
  function col(h) { return T.rgb(h).map(function (v) { return v / 255; }); }

  /* letras infladas: canto, cuerpo, brillo de arriba */
  function inflado(c, e, clave, txt, op, cuerpo, canto, k) {
    if (k <= 0) return; var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, op)), s = e.px * 1.2, m = 46, w = b.w + m * 2, h = b.h + m * 2, al = b.tam * 0.075;
    var n = T.hacer("suave3d-" + clave + txt + cuerpo + Math.round(b.tam), w * s, h * s, function (q, W, H) {
      var o = Object.assign({}, op, { x: w / 2, y: h / 2, w: op.w + 2 }), cap = T.lienzo(W, H), z = cap.getContext("2d"); q.scale(s, s); z.scale(s, s);
      q.save(); q.shadowColor = "rgba(70,40,140,.38)"; q.shadowBlur = 22 * s; q.shadowOffsetY = 14 * s; T.frase(q, txt, Object.assign({}, o, { color: canto, borde: [canto, b.tam * 0.1] })); q.restore();
      for (var i = 8; i >= 0; i--) T.frase(q, txt, Object.assign({}, o, { y: h / 2 + al * i / 8, color: canto, borde: [canto, b.tam * 0.075] }));
      T.frase(z, txt, Object.assign({}, o, { color: cuerpo, borde: [cuerpo, b.tam * 0.03] }));
      z.globalCompositeOperation = "source-atop"; z.fillStyle = T.lin(z, 0, h / 2 - b.h / 2, 0, h / 2 + b.h / 2, ["rgba(255,255,255,.20)", "rgba(255,255,255,0)", "rgba(40,10,110,.16)"]); z.fillRect(0, 0, w, h);
      z.filter = "blur(" + b.tam * 0.028 * s + "px)"; T.frase(z, txt, Object.assign({}, o, { y: h / 2 - b.tam * 0.035, x: w / 2 - b.tam * 0.015, color: "rgba(255,255,255,.5)", peso: 700 })); T.frase(z, txt, Object.assign({}, o, { y: h / 2 + b.tam * 0.02, color: cuerpo })); z.filter = "none";
      q.drawImage(cap, 0, 0, w, h);
    });
    c.save(); c.globalAlpha = T.clamp(k * 2.5); c.translate(op.x, op.y); c.scale(T.lerp(0.7, 1, k) * (1 + (1 - k) * 0.25), T.lerp(0.55, 1, k)); c.drawImage(n, -w / 2, -h / 2, w, h); c.restore();
  }

  MybMotor.registrar("suave3d", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#ff8f6b"), t = e.t, v = e.vertical, an = v || e.cuadrado;
      /* cuándo cae cada sello */
      var g = [e.desde(1) - 0.95, e.desde(1) - 2.5, e.desde(2) - 0.35, e.desde(2) - 0.85, e.desde(2) - 1.35], otra = e.desde(3) - 2.75, sel = [], apr = 0, tim = [0, 0, 3, 0];
      var P = function (i) { return an ? (i < 3 ? [(i - 1) * 0.8, 0.12] : [(i - 3.5) * 0.8, -0.68]) : [(i - 2) * 0.735, -0.2]; };
      for (var i = 0; i < 5; i++) { var s = g[i] >= 0 ? T.rebote(T.clamp(0.6 + g[i] * 2.4)) : 0, fuera = e.desde(3) - 0.35 - i * 0.2; if (fuera > 0) s *= 1 - T.suave(fuera / 0.28); if (i === 0 && otra >= 0) s = T.rebote(T.clamp(0.6 + otra * 2.4)); sel.push(s); }
      /* el timbre viaja de hueco en hueco y aprieta */
      var golpes = g.concat([otra]), lugar = [0, 1, 2, 3, 4, 0];
      golpes.forEach(function (d, n) { apr = Math.max(apr, d > -0.06 && d < 0.4 ? 1 - Math.abs(d - 0.02) / 0.38 : 0); });
      var act = -1; golpes.forEach(function (d, n) { if (d > -0.75 && d < 0.75 && act < 0) act = n; if (d > -0.42 && d < 0.2) act = n; });
      if (act >= 0) { var d = golpes[act], q = P(lugar[act]), pr = act > 0 && Math.abs(golpes[act - 1] - d) < 0.7 ? P(lugar[act - 1]) : null, z = d < 0 ? T.lerp(1.5, 0.27, Math.pow(T.clamp((d + 0.42) / 0.42), 2)) : T.lerp(0.27, 1.5, T.sal((d - 0.1) / 0.45)); if (d < -0.42) z = T.lerp(3.4, 1.5, T.sal((d + 0.75) / 0.33)); if (d > 0.55) z = T.lerp(1.5, 3.6, (d - 0.55) / 0.2); if (pr && d < 0) { var u = T.suave((d + 0.42) / 0.3); q = [T.lerp(pr[0], q[0], u), T.lerp(pr[1], q[1], u)]; z = Math.min(z, 1.1); } tim = [q[0], q[1] + (z - 0.27) * 0.25, z, 1]; }
      /* regalo: sale de atrás de la tarjeta, cae y se abre */
      var r = e.desde(2) - 1.75, rx = v ? 0.3 : e.cuadrado ? 1.5 : 2.95, rg = [0, 0, 0, 0], tapa = 0, chico = v ? 0.66 : e.cuadrado ? 0.8 : 1.15, py = v ? 1.78 : -1.62 + 0.5 * chico;
      if (r > 0) { var u2 = T.clamp(r / 0.7), y2 = T.lerp(-0.2, py, u2) + Math.sin(u2 * Math.PI) * 1.7; if (u2 >= 1) y2 += Math.abs(Math.sin((r - 0.7) * 8)) * 0.28 * Math.exp(-(r - 0.7) * 4) + (v ? Math.sin(t * 2) * 0.05 : 0); rg = [T.lerp(0, rx, T.sal(u2)), y2, T.lerp(-0.9, v ? -0.2 : 0.55, u2), chico * T.lerp(0.25, 1, T.sal(u2))]; tapa = Math.max(0, Math.sin(T.clamp((r - 1.25) / 0.75) * Math.PI)); var va = T.clamp((e.desde(3) - 0.5) / 0.6); if (va > 0) { rg[0] += va * va * 5.5; rg[1] += Math.sin(va * Math.PI) * 0.7; if (va >= 1) rg[3] = 0; } }
      /* moneda: paga y arranca otra vuelta */
      var mo = [0, 0, 0, 0], m1 = e.desde(1) - 0.05, m3 = e.desde(3) - 1.15, vx = v ? 1.15 : e.cuadrado ? 1.75 : 2.75;
      if (e.i === 1) { var k1 = T.clamp(m1 / 0.75); mo = [T.lerp(-vx - 2.4, -vx * 0.5, k1), 0.4 + Math.sin(k1 * Math.PI) * 1.4, T.lerp(0.9, 0.2, k1), 0.75 * (1 - T.suave((m1 - 0.6) / 0.25))]; }
      if (m3 > 0) mo = [v ? 0.1 : rx, (v ? 1.85 : -0.25) + Math.sin(t * 2.2) * 0.1 + (1 - T.rebote(T.clamp(m3 / 0.6))) * 3, v ? 0 : 0.4, v ? 0.95 : e.cuadrado ? 0.95 : 1.35];
      if (e.i === 0) mo = [v ? 0 : 2.75, (v ? 1.6 : 0.1) + Math.sin(t * 2) * 0.08, 0.2, v || e.cuadrado ? 0 : 1.25];
      var inicio = 1 - T.suave(e.kl(1, 0.7, 0)), an1 = e.i === 0 ? T.rebote(T.clamp(t / 0.8)) : 1;
      var dist = v ? 14.2 : e.cuadrado ? 11.4 : 9.9, ok = T.sombreador(c, "suave3d", GLSL, {
        t: t, mira: [0, 0, 0], cAc: col(ac), cTar: [0.52, 0.4, 0.97], foco: v ? [1.38, -0.1] : e.cuadrado ? [1.85, 0.8] : [2.95, 0.3], tar: an ? [1.42, 1.22] : [2.05, 0.98], cuadro: [0, v ? T.lerp(-0.035, -0.05, inicio) : T.lerp(0.075, -0.07, inicio)], sel: sel, filas: an ? 2 : 1, vaso: v ? 0.6 : e.cuadrado ? 0.85 : 1, timbre: tim, regalo: rg, moneda: mo, tapa: tapa, dist: dist, giro: Math.sin(t * 0.9) * 0.13 + (1 - an1) * 1.2, aplasta: apr
      }, 0, 0, e.W, e.H, 1000);
      if (!ok) { c.fillStyle = "#d9ccff"; c.fillRect(0, 0, e.W, e.H); }
      /* papelitos inflados cuando salta el premio */
      var pa = e.desde(2) - 2.95; if (pa > 0 && pa < 1.9) for (i = 0; i < 26; i++) { var a = T.azar(i) * 6.28, ve = 240 + T.azar(i + 9) * 420, cx = e.W * (v ? 0.55 : e.cuadrado ? 0.72 : 0.81), cy = e.H * (v ? 0.3 : 0.42), X = cx + Math.cos(a) * ve * pa * 0.75, Y = cy + Math.sin(a) * ve * pa * 0.6 - 260 * pa + 520 * pa * pa, ta = (8 + T.azar(i + 4) * 10) * T.clamp((1.9 - pa) * 2); c.save(); c.translate(X, Y); c.rotate(i + pa * 5); var cl = [ac, "#6fd3b5", "#ffc244", "#8b6cf5", "#ffffff"][i % 5]; T.F(c, T.R(-ta, -ta * 0.6, ta * 2, ta * 1.2, ta * 0.6), cl); T.F(c, T.R(-ta * 0.7, -ta * 0.42, ta * 1.1, ta * 0.4, ta * 0.2), "rgba(255,255,255,.55)"); c.restore(); }

      if (e.i === 0 || e.desde(1) < 0.25) inflado(c, e, "g", e.titulo, { x: e.W / 2, y: v ? e.H * 0.235 : e.cuadrado ? 190 : e.H * 0.2, w: e.W * (v ? 0.84 : 0.78), h: v ? 380 : 230, max: v ? 110 : 108, fuente: FN, peso: 800, inter: 1.02 }, "#ffffff", "#5a41bd", e.i === 0 ? T.rebote(T.clamp((t - 0.1) / 0.7)) : 1 - e.desde(1) * 4);
      if (e.i === 0) return;
      var z1 = e.zTitulo; inflado(c, e, "c", e.titulo, { x: z1.x, y: z1.y, w: z1.w * 0.94, h: z1.h * (v ? 0.6 : 0.74), max: 46, fuente: FN, peso: 800, inter: 1.02 }, "#6d51de", "#ffffff", T.rebote(e.kl(1, 0.5, 0.3)));
      z1 = e.zTexto; inflado(c, e, "l", e.txt, { x: z1.x, y: z1.y + (v ? 0 : 8), w: v ? z1.w * 0.96 : e.cuadrado ? z1.w * 0.96 : 1010, h: z1.h * 0.92, max: v ? 88 : 80, fuente: FN, peso: 800, inter: 1.02 }, "#ffffff", "#5a41bd", T.rebote(e.kl(e.i, 0.55, 0.05)));
    }
  });
})();
