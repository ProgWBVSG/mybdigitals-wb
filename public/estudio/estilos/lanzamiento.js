/* Lanzamiento · ¿Cómo apaga el ruido un auricular?
   Estudio negro con luces de caja: el auricular está calculado rayo por rayo, se abre en capas y vuelve a cerrarse. */
(function () {
  var T = MybMotor.T, F = "Inter", D = 7, CX = 0.92, CY = -0.35, OY = 0.18, PISO = -1.16;
  var ESTUDIO = [
    "uniform vec2 Z,cen;uniform float esc,ang,pit,ex,otr,luz,sep,onda;uniform vec3 off,cAc;",
    "float tor(vec3 p,float R1,float r){return length(vec2(length(p.yz)-R1,p.x))-r;}",
    "float dis(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.yz)-r+b,abs(p.x)-h+b);return length(max(d,0.))+min(max(d.x,d.y),0.)-b;}",
    "float caj(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}",
    "vec2 mi(vec2 a,vec2 b){return a.x<b.x?a:b;}",
    /* carcasa con aro de metal */
    "vec2 carc(vec3 p){p.z*=.95;float d=dis(p,.60,.135,.075);float hu=dis(p+vec3(.10,0.,0.),.50,.13,.02);d=max(d,-hu);vec2 o=vec2(d,5.);float a=length(vec2(length(p.yz)-.47,p.x-.137))-.017;o=mi(o,vec2(a,6.));return o;}",
    "vec2 almo(vec3 p){p.z*=.95;float d=tor(vec3(p.x*.88,p.yz),.43,.145);return vec2(d*.95,1.);}",
    "vec2 mapa(vec3 p){vec2 o=vec2(1e3,0.);",
    " vec3 r=p-vec3(" + CX + "," + CY + ",0.);float e=ex*sep;",
    " o=mi(o,almo(r-vec3(-.17-e*2.,0.,0.)));o=mi(o,carc(r-vec3(e*2.,0.,0.)));",
    " if(ex>.01){vec3 a=r-vec3(-.03-e,0.,0.);float l=length(a.yz);float s=dis(a-vec3(-.02,0.,0.),.40,.05,.02);float co=.09*smoothstep(.34,.08,l);s=max(s,-(dis(a-vec3(-.09,0.,0.),.33,.055,.01)));o=mi(o,vec2(s,2.));o=mi(o,vec2(dis(a-vec3(-.035+0.*co,0.,0.),.325,.012,.008),7.));o=mi(o,vec2(length((a-vec3(-.045,0.,0.))*vec3(1.6,1.,1.))/1.6-.075,6.));o=mi(o,vec2(dis(a-vec3(.07,0.,0.),.17,.06,.02),2.));",
    "  vec3 b=r;o=mi(o,vec2(caj(b,vec3(.018,.34,.34),.016),3.));o=mi(o,vec2(caj(b-vec3(.035,0.,0.),vec3(.03,.135,.135),.012),4.));o=mi(o,vec2(caj(b-vec3(.03,.235,-.18),vec3(.025,.045,.075),.008),6.));o=mi(o,vec2(caj(b-vec3(.03,-.24,.12),vec3(.02,.05,.10),.008),6.));",
    "  vec3 m=r-vec3(.05+e,0.,0.);float md=dis(m,.44,.022,.015);md=max(md,-dis(m,.34,.05,.01));o=mi(o,vec2(md,2.));o=mi(o,vec2(caj(m,vec3(.012,.03,.36),.01),2.));o=mi(o,vec2(dis(m-vec3(.02,0.,0.),.13,.055,.02),6.));o=mi(o,vec2(dis(m-vec3(.08,0.,0.),.10,.012,.008),8.));}",
    " if(otr<.99){vec3 u=p-vec3(0.,otr*3.6,0.);vec3 l=vec3(-u.x,u.yz)-vec3(" + CX + "," + CY + ",0.);if(otr>0.||u.x<.4){o=mi(o,almo(l-vec3(-.17,0.,0.)));o=mi(o,carc(l));}",
    "  float y=max(0.,u.y-.22);float ra=length(vec2(u.x,y));float R1=1.085+.03*smoothstep(.2,1.2,u.y);vec2 q=abs(vec2(ra-R1,u.z))-vec2(.012,mix(.055,.12,smoothstep(-.3,.75,u.y)));float bd=length(max(q,0.))+min(max(q.x,q.y),0.)-.018;bd=max(bd,-.40-u.y);o=mi(o,vec2(bd*.9,5.));",
    "  vec2 q2=abs(vec2(ra-R1+.055,u.z))-vec2(.012,.115);float b2=length(max(q2,0.))+min(max(q2.x,q2.y),0.)-.035;b2=max(b2,.72-u.y);o=mi(o,vec2(b2*.9,1.));",
    "  vec3 hb=vec3(abs(u.x),u.yz)-vec3(1.10," + CY + ",0.);if(u.x<0.||otr>0.||ex<.01)o=mi(o,vec2(dis(hb,.10,.03,.02),6.));}",
    " return o;}",
    /* luces de caja del estudio */
    "vec3 cielo(vec3 r){float te=smoothstep(.52,.62,r.y)*smoothstep(-.75,-.55,r.x)*smoothstep(.75,.55,r.x);vec3 o=vec3(1.,1.02,1.08)*te*1.15;",
    " float a=atan(r.x,-r.z);float iz=smoothstep(.16,.05,abs(a+1.25))*smoothstep(-.35,-.1,r.y)*smoothstep(.85,.6,r.y);float de=smoothstep(.13,.04,abs(a-1.45))*smoothstep(-.35,-.1,r.y)*smoothstep(.85,.6,r.y);o+=cAc*iz*2.3+vec3(.78,.61,1.)*de*2.1;",
    " float at=smoothstep(.30,.0,abs(abs(a)-2.7))*smoothstep(-.2,.3,r.y);o+=vec3(.75,.85,1.)*at*.9;o+=vec3(.16,.175,.215)*pow(r.y*.5+.5,1.5);o+=vec3(.30,.33,.40)*smoothstep(.25,.0,abs(r.y-.12))*smoothstep(.2,.9,-r.z)*.8;return o;}",
    "vec3 color(vec3 p,vec3 n,vec3 rd,float id,vec3 nw,vec3 rw){float f=pow(1.-max(0.,-dot(n,rd)),5.);vec3 r=reflect(rw,nw);vec3 e=cielo(r);float di=max(0.,dot(nw,normalize(vec3(-.3,.8,-.6))));float dl=max(0.,dot(nw,normalize(vec3(-.9,.2,-.3)))),dr=max(0.,dot(nw,normalize(vec3(.9,.2,-.1))));vec3 su=vec3(.9)*di+cAc*dl*.7+vec3(.78,.61,1.)*dr*.6;",
    " vec3 o;if(id<1.5)o=vec3(.050,.051,.058)*su*1.7+e*(.075+.35*f)+noise(p.yz*60.)*.004;else if(id<2.5)o=vec3(.24,.25,.28)*su+e*(.30+.5*f);else if(id<3.5){vec3 r3=p-vec3(" + CX + "," + CY + ",0.);vec2 g=abs(fract(r3.yz*13.)-.5);float li=smoothstep(.42,.47,max(g.x,g.y))*step(.16,max(abs(r3.y),abs(r3.z)));o=vec3(.02,.05,.12)*su*2.+cAc*li*(.35+.4*step(.86,fract(r3.y*3.+r3.z*2.-t*.9)))*1.1+e*.07;}",
    " else if(id<4.5){vec3 r3=p-vec3(" + CX + "," + CY + ",0.);float ma=max(abs(r3.y),abs(r3.z));o=vec3(.03)*su+e*.22;o+=mix(cAc,vec3(.78,.61,1.),smoothstep(-.1,.1,r3.z))*(smoothstep(.008,.0,abs(ma-.095))*1.4+smoothstep(.055,.0,ma)*(.6+.4*sin(t*6.)));}",
    " else if(id<5.5){vec3 r3=p-vec3(" + CX + "+ex*sep*2.," + CY + ",0.);float ho=1.;if(r3.x>.09&&abs(r3.x)<.2){vec2 h=r3.yz-vec2(.36,-.36)*.98;float d=length(h);ho=1.-.95*smoothstep(.030,.024,d);}o=(vec3(.085,.09,.105)*su+e*(.46+.9*f))*ho;}",
    " else if(id<6.5)o=mix(vec3(.62,.70,.86),vec3(.80,.72,.95),nw.x*.5+.5)*(su*.30+e*1.0)+.02;else if(id<7.5){float l=length(p.yz-vec2(" + CY + ",0.));o=vec3(.10,.10,.115)*su*(.8+.35*sin(l*120.))+e*.10;}else{vec2 g=fract((p.yz)*26.)-.5;float h=smoothstep(.34,.26,length(g));o=mix(vec3(.55,.5,.42)*(su*.5+e*.6),vec3(.01),h);}return o;}",
    "vec2 caj2(vec3 ro,vec3 rd,vec3 b){vec3 m=1./rd,n=m*ro,k=abs(m)*b,a=-n-k,z=-n+k;return vec2(max(max(a.x,a.y),a.z),min(min(z.x,z.y),z.z));}",
    "vec4 marcha(vec3 ro,vec3 rd,float N,mat3 iv,vec3 rw){vec3 b=vec3(1.32+ex*sep*1.35+abs(off.x)*0.,mix(1.32,.85,step(.99,otr)),.72);vec3 c0=vec3(ex*.55*sep,mix(.16," + CY + ",step(.99,otr)),0.);if(otr>0.&&otr<.99){b.y=3.2;c0.y=1.8;}vec2 li=caj2(ro-c0,rd,b);if(li.x>li.y||li.y<0.)return vec4(0.);float s=max(li.x,0.);float px=1.3/(esc*R.x/Z.x);vec2 h=vec2(1.);float mn=1e3,sm=s;for(float i=0.;i<N;i++){h=mapa(ro+rd*s);if(h.x<mn){mn=h.x;sm=s;}if(h.x<.0012||s>li.y)break;s+=h.x*.92;}if(mn>px)return vec4(0.);vec3 p=ro+rd*sm;vec2 k=vec2(1.,-1.)*.0016;vec3 n=normalize(k.xyy*mapa(p+k.xyy).x+k.yyx*mapa(p+k.yyx).x+k.yxy*mapa(p+k.yxy).x+k.xxx*mapa(p+k.xxx).x);float id=mapa(p).y;float ao=clamp(.35+mapa(p+n*.07).x/.07*.65,0.,1.);return vec4(color(p,n,rd,id,iv*n,rw)*ao,1.-smoothstep(px*.2,px,mn));}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;vec2 s=vec2(q.x-cen.x,cen.y-q.y)/esc;vec3 rc=normalize(vec3(s," + D + ".));",
    " float cp=cos(pit),sp=sin(pit),ca=cos(ang),sa=sin(ang);vec3 ow=vec3(0.," + D + ".*sp,-" + D + ".*cp),rw=vec3(rc.x,rc.y*cp-rc.z*sp,rc.y*sp+rc.z*cp);",
    " mat3 iv=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca);mat3 ob=transpose(iv);vec3 ro=ob*ow+off,rd=ob*rw;",
    " vec2 v=uv-.5;vec3 o=vec3(.012,.0125,.016)+vec3(.040,.045,.062)*exp(-dot(s-vec2(0.,.1),s-vec2(0.,.1))*.22)*luz;",
    " float yp=" + PISO + "-off.y;float tp=(yp-ow.y)/rw.y;if(rw.y<0.&&tp>0.){vec3 w=ow+rw*tp;float le=length(w.xz*vec2(.55,.8));o=mix(o,vec3(.050,.054,.072)*luz*exp(-le*le*.35)+vec3(.010),smoothstep(5.,2.,abs(w.z)));vec3 r2=vec3(rw.x,-rw.y,rw.z);vec4 e=marcha(ob*w+off,ob*r2,34.,iv,r2);float di=exp(-max(0.,length(w-vec3(0.,yp,0.))-.4)*.55);o+=e.rgb*e.a*.55*di*luz;float so=exp(-dot(w.xz*vec2(.9,1.6),w.xz*vec2(.9,1.6)));o*=1.-.45*so*(1.-e.a)*(1.-ex*.6);}",
    " vec4 m=marcha(ro,rd,64.,iv,rw);vec3 cm=m.rgb;cm=cm*luz;cm=cm*1.25/(1.+cm*.42);o=mix(o,pow(max(cm,0.),vec3(.76)),m.a);",
    " o*=1.-dot(v,v)*.5;o+=(hash(p)-.5)*.010;return vec4(o,1.);}"
  ].join("\n");

  /* mismo recorrido de cámara que el sombreador, para colgar rótulos de los puntos */
  function punto(K, p) { var x = p[0] - K.off[0], y = p[1] - K.off[1], z = p[2] - K.off[2], c = Math.cos(K.ang), s = Math.sin(K.ang), X = x * c + z * s, Zz = -x * s + z * c, cp = Math.cos(K.pit), sp = Math.sin(K.pit), Y = y * cp + Zz * sp, Q = -y * sp + Zz * cp, f = D / (D + Q); return [K.cen[0] + X * f * K.esc, K.cen[1] - Y * f * K.esc]; }
  function plata(c, y, h) { return T.lin(c, 0, y - h / 2, 0, y + h / 2, ["#ffffff", "#e9e9ef", "#8e8e98"]); }
  function rotulo(c, s, P, dy, k, W) { if (k <= 0) return; var y = P[1] + dy, m = dy > 0 ? 1 : -1; c.save(); c.globalAlpha = T.clamp(k * 1.6); T.L(c, [P[0], P[1], P[0], T.lerp(P[1], y - m * 24, T.sal(k))], "rgba(245,245,247,.55)", 1.8); T.F(c, T.C(P[0], P[1], 5), "#f5f5f7"); T.tipo(c, 32, F, 500); var w = c.measureText(s).width / 2; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f5f5f7"; c.fillText(s, T.clamp(P[0], w + 22, W - w - 22), y); c.restore(); }
  function ruido(x, t) { return Math.sin(x * 0.021 + t * 5) * 0.46 + Math.sin(x * 0.047 - t * 3.7) * 0.30 + Math.sin(x * 0.083 + t * 7.1) * 0.17 + (T.ruido(x * 0.05 + t * 2, 3, 1) - 0.5) * 0.5; }
  function musica(x, t) { return Math.sin(x * 0.0135 - t * 3.2) * (0.62 + 0.38 * Math.sin(x * 0.0042 + t * 0.9)) + Math.sin(x * 0.027 - t * 3.2) * 0.16; }
  function curva(c, x0, x1, y, amp, f, col, w, k, halo) { var x, fin = T.lerp(x0, x1, k), p = function () { c.beginPath(); for (x = x0; x <= fin; x += 5) { var b = Math.sin(T.clamp((x - x0) / (x1 - x0)) * Math.PI), yy = y + f(x) * amp * Math.pow(b, 0.6); x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); } }; if (fin <= x0) return; c.save(); c.lineCap = c.lineJoin = "round"; c.strokeStyle = col; if (halo) { c.globalAlpha = 0.05; [6, 4.8, 3.6, 2.6, 1.8].forEach(function (m) { p(); c.lineWidth = w * m; c.stroke(); }); c.globalAlpha = 1; } p(); c.lineWidth = w; c.stroke(); c.restore(); }

  MybMotor.registrar("lanzamiento", {
    fuentes: [F],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, ac = e.ac("#8fd0ff"), j, L = function (a, b, k) { return a.map(function (n, m) { return T.lerp(n, b[m], k); }); };
      /* cada momento: centro, escala, giro, cabeceo */
      var E = v ? [[450, 1010, 300, -2.5, 0.12], [395, 660, 285, 0.62, 0.14], [400, 545, 292, 0.95, 0.18], [450, 548, 192, -0.35, 0.12]] : q ? [[450, 660, 205, -2.5, 0.12], [430, 405, 224, 0.62, 0.14], [440, 330, 215, 0.72, 0.18], [195, 400, 146, 0.35, 0.12]] : [[800, 668, 232, -2.5, 0.12], [760, 394, 226, 0.62, 0.14], [800, 340, 262, 0.55, 0.18], [390, 400, 222, 0.40, 0.12]];
      var ab = i < 2 ? 0 : i === 2 ? T.suave((e.desde(2) - 0.35) / 1.2) : 1 - T.suave(e.desde(3) / 0.85), k1 = T.suave(e.desde(1) / 1.9), k2 = T.suave(e.desde(2) / 1.2), k3 = T.suave((e.desde(3) - 0.15) / 1.1), P = i === 0 ? E[0].slice() : i === 1 ? L(E[0], E[1], T.suave(e.desde(1) / 0.9)) : i === 2 ? L(E[1], E[2], k2) : L(E[2], E[3], k3);
      if (i === 0) P[3] += e.lt * 0.42; if (i === 1) P[3] = T.lerp(-2.5 + 2.4 * 0.42, 0.62, k1); P[3] += Math.sin(t * 0.8) * (i === 0 ? 0 : 0.05);
      var otr = i < 2 ? 0 : i === 2 ? T.suave(e.desde(2) / 0.75) : 1 - T.suave((e.desde(3) - 0.5) / 0.75), OX = v ? CX - 0.02 : CX + 0.02, sep = v ? 0.72 : q ? 0.72 : 0.80, fo = i === 2 ? k2 : i === 3 ? 1 - k3 : 0, K = { cen: [P[0], P[1]], esc: P[2], ang: P[3], pit: P[4], off: [OX * fo, T.lerp(OY, CY, fo), 0] }, luz = i === 0 ? T.lerp(0.12, 1, T.suave((e.lt - 0.1) / 1.3)) : 1, aa = T.rgb(ac).map(function (n) { return n / 255; });
      T.sombreador(c, "lanza", ESTUDIO, { t: t, Z: [W, H], cen: K.cen, esc: K.esc, ang: K.ang, pit: K.pit, ex: ab, otr: otr, luz: luz, sep: sep, onda: 0, off: K.off, cAc: aa }, 0, 0, W, H, 900);
      if (i === 1) { /* el ruido llega de afuera al micrófono */
        var M = punto(K, [CX + 0.145, CY + 0.35, -0.37]), km = T.clamp((e.lt - 1.75) / 0.5), org = v ? [M[0] + 330, M[1] - 300] : q ? [M[0] + 330, M[1] - 120] : [M[0] + 620, M[1] - 150], an = Math.atan2(org[1] - M[1], org[0] - M[0]), di = Math.hypot(org[0] - M[0], org[1] - M[1]); if (km > 0) { c.save(); c.lineCap = "round"; for (j = 0; j < 9; j++) { var u = ((j / 9 - t * 0.42) % 1 + 1) % 1, r = 46 + u * di, x, ap = 0.42 - 0.12 * u; c.globalAlpha = km * T.clamp(u * 5) * T.clamp((1 - u) * 3.5) * 0.95; c.beginPath(); for (x = -10; x <= 10; x++) { var g = an + ap * x / 10, rr = r + (T.ruido(x * 0.7 + j * 9, t * 3, 2) - 0.5) * 30; x === -10 ? c.moveTo(M[0] + Math.cos(g) * rr, M[1] + Math.sin(g) * rr) : c.lineTo(M[0] + Math.cos(g) * rr, M[1] + Math.sin(g) * rr); } c.strokeStyle = u < 0.35 ? ac : "#e6e6ee"; c.lineWidth = 3.2; c.stroke(); } c.globalAlpha = km; T.S(c, T.C(M[0], M[1], 17 + 4 * Math.sin(t * 6)), ac, 3); T.F(c, T.C(M[0], M[1], 7), ac); c.restore(); rotulo(c, "micrófono", [M[0], M[1] + 18], v ? 262 : q ? 180 : 200, T.clamp((e.lt - 1.9) / 0.5), W); }
      }
      if (i === 2) { /* rótulos de las capas y ondas enfrentadas */
        var s2 = ab * sep, cs = [["almohadilla", -0.17 - s2 * 2, 1], ["parlante", -0.03 - s2, -1], ["chip", 0, 1], ["micrófono", 0.05 + s2, -1], ["carcasa", s2 * 2, v || q ? 1 : -1]], hr = [0.57, 0.40, 0.34, 0.44, 0.60]; cs.forEach(function (d, n) { var up = d[2] < 0, p = punto(K, [CX + d[1], CY + (up ? hr[n] : -hr[n]), 0]); rotulo(c, d[0], p, up ? -(v ? 90 : 62) - (n === 3 && v ? 0 : 0) : v ? 62 + (n === 2 ? 40 : 0) : q ? 52 + (n === 2 ? 30 : 0) : 62, T.clamp((e.lt - 1.15 - n * 0.1) / 0.45), W); });
        var y2 = v ? 1040 : q ? 628 : 640, am = v ? 74 : q ? 40 : 46, x0 = v ? 60 : q ? 60 : 250, x1 = W - x0, f = function (x) { return ruido(x, t); }, fi = function (x) { return -ruido(x, t); }, ka = T.clamp((e.lt - 1.2) / 0.7), kb = T.clamp((e.lt - 1.9) / 0.8); curva(c, x0, x1, y2, am, f, "rgba(236,236,242,.92)", 4, ka); curva(c, x0, x1, y2, am, fi, ac, 4.5, kb, true);
      }
      if (i === 3) {
        var y3 = v ? 1070 : q ? 600 : 590, a3 = v ? 50 : q ? 46 : 62, X0 = v ? 60 : q ? 60 : 640, X1 = v ? 840 : q ? 840 : 1520, pl = 1 - T.suave((e.lt - 0.75) / 0.95), mu = T.suave((e.lt - 2.05) / 0.8), gm = T.lin(c, X0, 0, X1, 0, [ac, "#ffffff", "#c79bff", "#ff9fd0"]);
        if (mu <= 0) { curva(c, X0, X1, y3, a3 * pl, function (x) { return ruido(x, t); }, "rgba(236,236,242,.92)", 4, 1); curva(c, X0, X1, y3, a3 * pl, function (x) { return -ruido(x, t); }, ac, 4.5, 1, pl > 0.05); if (pl < 0.05) { var br = Math.max(0, 1 - Math.abs(e.lt - 1.75) / 0.35); c.save(); c.globalAlpha = br; T.F(c, T.E((X0 + X1) / 2, y3, (X1 - X0) / 2, 26), T.rad(c, (X0 + X1) / 2, y3, 0, (X1 - X0) / 2, ["rgba(255,255,255,.8)", "rgba(143,208,255,0)"])); c.restore(); } }
        else curva(c, X0, X1, y3, a3 * mu, function (x) { return musica(x, t); }, gm, 9, 1, true);
        var nx = v ? 450 : q ? 630 : 1080, ny = v ? 866 : q ? 330 : 325, tm = v ? 150 : q ? 98 : 172; T.tipo(c, tm, F, 800); c.textBaseline = "middle"; c.textAlign = "left"; var pa = ["+1", " −1", " = 0"], an2 = pa.map(function (s) { return c.measureText(s).width; }), tw = an2[0] + an2[1] + an2[2], px = nx - tw / 2, gr = T.lin(c, nx - tw / 2, ny - tm / 2, nx + tw / 2, ny + tm / 2, ["#f5f5f7", ac, "#c79bff", "#ff9fd0"]); pa.forEach(function (s, n) { var k = T.suave((e.lt - [0.6, 0.85, 1.6][n]) / 0.45); if (k > 0) { c.save(); c.globalAlpha = k; c.fillStyle = gr; c.fillText(s, px, ny + (1 - k) * 36); c.restore(); } px += an2[n]; });
        if (mu > 0) { c.save(); c.globalAlpha = mu; T.tipo(c, 34, F, 500); c.textAlign = "right"; c.fillStyle = "#f5f5f7"; c.fillText("música", X1, y3 - a3 - (v ? 26 : 34)); c.restore(); }
      }
      /* textos: plata con un reflejo que los cruza */
      var brillo = function (o, s, desde) { var B = T.frase(c, s, Object.assign({ sinDibujar: true }, o)), u = (e.lt - desde) / 1.1, x = B.x - 200 + u * (B.w + 400); T.frase(c, s, Object.assign({}, o, { letra: function (c, l, x, y, n, tam) { var a = T.suave((e.lt - 0.05 - n * 0.014) / 0.45); if (a <= 0) return; c.globalAlpha = a; c.fillStyle = T.lin(c, 0, y - tam * 0.42, 0, y + tam * 0.45, ["#ffffff", "#ececf2", "#9a9aa6"]); c.fillText(l, x, y + (1 - a) * 18); } })); if (u > 0 && u < 1) { T.frase(c, s, Object.assign({}, o, { color: T.lin(c, x - 130, 0, x + 130, 40, ["rgba(255,255,255,0)", T.alfa(ac, 0.95), "rgba(199,155,255,.9)", "rgba(255,255,255,0)"]) })); } };
      if (i === 0) brillo({ x: W / 2, y: v ? 420 : q ? 190 : 196, w: v ? 780 : q ? 800 : 1300, h: v ? 420 : q ? 260 : 260, max: v ? 118 : q ? 92 : 116, fuente: F, peso: 800, inter: 1.02 }, e.titulo, 0.9);
      else { var zt = e.zTitulo, z2 = e.zTexto; T.frase(c, e.titulo, { x: zt.x, y: zt.y - (v ? 0 : 8), w: zt.w * 0.94, h: v ? 100 : 50, max: v ? 50 : 42, fuente: F, peso: 600, color: "#f5f5f7" }); brillo({ x: z2.x, y: z2.y + (v ? 6 : 10), w: z2.w, h: v ? 190 : 116, max: v ? 86 : q ? 68 : 78, fuente: F, peso: 800, inter: 1.06 }, e.txt, 0.7); }
    }
  });
})();
