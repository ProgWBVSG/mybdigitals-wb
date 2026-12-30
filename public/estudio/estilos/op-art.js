/* Arte óptico · ¿Por qué se mueve si está quieto? Todo sale de un solo sombreador en blanco y negro puro: damero que se infla, líneas que tiemblan con los ojos y anillos que frenan de golpe. */
(function () {
  var T = MybMotor.T, FN = "Archivo Black", BL = "#f3efe4", NE = "#0c0c0c", RO = "#e2261c";
  var COD = "uniform float infla,ojos,anillos,fase,pulso,zoom,celda,park,gira;uniform vec2 cen,mira,sep,pup;uniform vec3 bl,ne,ro;\n" +
    "float dam(vec2 q){vec2 f=floor(q);return mod(f.x+f.y,2.);}\n" +
    /* damero: dentro de la bola las casillas se ven como sobre una esfera que gira; afuera se aprietan contra el borde */
    "vec4 damero(vec2 p){float RB=.40*infla;vec2 d=p-cen;float r=length(d);vec2 q=p;float den=0.;if(RB>.001){if(r<RB){float z=sqrt(max(RB*RB-r*r,0.));vec3 n=vec3(d,z)/RB;float a=gira;n=vec3(n.x*cos(a)+n.z*sin(a),n.y,-n.x*sin(a)+n.z*cos(a));vec2 s=vec2(atan(n.x,n.z),asin(clamp(n.y,-1.,1.)));q=cen+s*RB*.92;q=floor(vec2(20.))*0.+q;den=1.;}else{float k=1.-.42*exp(-(r-RB)/(.20*infla));q=cen+d*k;}}return vec4(q,den,r/max(RB,.001));}\n" +
    "vec3 col(vec2 p){\n" +
    "vec4 D=damero(p);float c=dam(D.xy/celda+vec2(.0,.0));vec3 o=c>.5?bl:ne;if(D.z>.5&&c>.5&&D.w<.99)o=mod(floor(D.x/celda)+3.*floor(D.y/celda),4.)<2.?ro:bl;\n" +
    /* ojos: renglones ondulados que rodean dos almendras; cada temblor de la pupila corre todo el campo */
    "if(ojos>0.){float ab=ojos;vec2 e1=p-vec2(-sep.x,sep.y),e2=p-vec2(sep.x,sep.y);if(pup.x<.5){e1=p-vec2(0.,sep.y+.24);e2=p-vec2(0.,sep.y-.24);}vec2 eo=length(e1)<length(e2)?e1:e2;float an=.30,al=.155*clamp(ab*1.4-.4,0.02,1.);float bor=al*(1.-pow(abs(eo.x)/an,2.));float lim=abs(p.y)-ab*1.3*(1.-.25*p.x*p.x);if(lim<0.){vec3 v;float en=abs(eo.x)<an?abs(eo.y)-bor:1.;if(en<0.){float r=length(eo-mira);float an2=step(.5,fract((r-.066)/.030));v=r<.066?ne:an2>.5?ne:bl;if(r<.094&&r>=.066)v=ro;if(r<.066&&length(eo-mira-vec2(-.022,.024))<.014)v=bl;if(en>-.010)v=ne;}else{float y=p.y;float emp=.115*exp(-pow(abs(eo.x)/.27,3.))*sign(eo.y)*exp(-max(0.,abs(eo.y)-.10)*5.)*clamp(ab,0.,1.);float w=.020*sin(p.x*11.+fase*1.3)+.012*sin(p.x*23.-fase*2.+p.y*9.)+mira.y*1.1+mira.x*.9*sin(p.x*7.);v=step(.5,fract((y-emp+w)/.052))>.5?bl:ne;}o=v;}}\n" +
    /* anillos: nacen en una pupila y ocupan todo; cuñas alternadas que laten hacia adentro y afuera */
    "if(anillos>0.){vec2 d=p-cen;float r=length(d);if(r<anillos){float a=atan(d.y,d.x);float s=floor(a/6.28318*12.+.5);float alt=mod(s,2.)*2.-1.;float rr=pow(r,.80);float f=fract(rr*15.+alt*(pulso*.42)-pulso*.15+.5*step(0.,alt));vec3 v=f<.5?ne:bl;if(r<.105)v=ro;if(r<.066)v=ne;if(abs(r-.108)<.007)v=bl;o=v;}}return o;}\n" +
    "vec4 pinta(vec2 p){vec2 q=(p-.5*R)/min(R.x,R.y);float u=1./min(R.x,R.y);vec3 s=vec3(0.);for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=col((q+(vec2(float(i),float(j))-1.)*u*.333)/zoom);s/=9.;return vec4(s,1.);}";

  MybMotor.registrar("op-art", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, ro = e.ac(RO), v3 = function (h) { return T.rgb(T.aHex(h)).map(function (v) { return v / 255; }); };
      var L = 50, fr = V ? { y0: 150, y1: 1400 } : { y0: 0, y1: H };
      /* faja de abajo y de arriba: filas lisas del mismo damero */
      var hB = V ? 250 : Q ? 200 : 150, yB = V ? 1150 : H - hB, hT = V ? 100 : 100, yT = V ? 130 : 0;
      var cy = (yT + hT + yB) / 2, off = (H / 2 - cy) / 900; /* centro del dibujo en unidades del sombreador */
      var infla = e.i === 0 ? 0.0 : T.rebote(e.kl(1, 1.3, 0.55)), k2 = T.suave(e.kl(2, 0.9)), k3 = e.kl(3, 0.9);
      /* micro-saltos del ojo: quieto, y cada tanto un tirón */
      var s = Math.floor(t * 7.5), ks = T.sal((t * 7.5 - s) * 2.6), jit = function (n, m) { return (T.azar(n * 3.7 + m) - 0.5); }, tem = 0.034 * e.kl(2, 0.5, 0.9), mx = T.lerp(jit(s - 1, 1), jit(s, 1), ks) * tem, my = T.lerp(jit(s - 1, 5), jit(s, 5), ks) * tem;
      var freno = 2.75, tl = Math.max(0, e.desde(3)), viv = Math.min(tl, freno), pul = viv * 1.9 + Math.sin(viv * 5) * 0.5, sepx = V ? 0 : Q ? 0.0 : 0.38, dos = V || Q ? 0 : 1;
      var cen = [0, off]; if (e.i === 3) { var p0 = dos ? [0.38, off] : [0, off + 0.24]; cen = [T.lerp(p0[0], 0, T.suave(k3)), T.lerp(p0[1], off, T.suave(k3))]; }
      var respira = e.i === 1 ? 1 + 0.025 * Math.sin(t * 3.2) * T.clamp(e.lt - 1.6) : 1;
      T.sombreador(c, "op-art", COD, { t: t, infla: Math.max(0, infla) * respira * (V ? 1.05 : Q ? 0.8 : 0.84), ojos: e.i === 2 ? k2 * 1.02 : e.i === 3 && k3 < 1 ? 1.02 : 0, anillos: e.i === 3 ? 0.08 + T.suave(k3) * 1.5 : 0, fase: e.i >= 2 ? e.desde(2) * 1.4 : 0, pulso: pul, zoom: 1, celda: L / 900, park: 0, gira: e.i ? e.desde(1) * 0.55 : 0, cen: cen, mira: [mx, my], sep: [sepx, off], pup: [dos, 0], bl: v3(BL), ne: v3(NE), ro: v3(ro) }, 0, 0, W, H, 1600);

      /* portada: el título ocupa casillas lisas */
      var tit = function (s, x, y, w, h, max, col, k, al) { c.save(); c.globalAlpha = k; T.frase(c, s, { x: x, y: y, w: w, h: h, max: max, fuente: FN, peso: 400, inter: 1.1, color: col, alinear: al }); c.restore(); };
      var va = T.suave(e.kl(1, 0.45)); if (va < 1) {
        var bw = V ? 800 : Q ? 800 : 1200, bh = V ? 600 : 400, bx = (W - bw) / 2, by = V ? 450 : 250, col = Math.round(bw / L), k0 = e.kl(0, 0.75);
        /* las casillas se dan vuelta una por una hasta dejar el bloque negro */
        for (var j = 0; j < bh / L; j++) for (var i = 0; i < col; i++) { var ord = (i + j * 1.3) / (col + bh / L), a = T.clamp(k0 * 1.8 - ord) * (1 - T.clamp(va * 1.8 - ord)); if (a > 0) { c.fillStyle = NE; var q = L * Math.min(1, a * 1.6); c.fillRect(bx + i * L + (L - q) / 2, by + j * L + (L - q) / 2, q + 0.6, q + 0.6); } }
        if (k0 >= 1 && va <= 0) { c.fillStyle = NE; c.fillRect(bx, by, bw, bh); }
        tit(e.titulo, W / 2, by + bh / 2, bw - 100, bh - 90, V ? 124 : 118, BL, e.k(0, 0.4, 0.55) * (1 - T.clamp(va * 3)));
        c.fillStyle = ro; c.fillRect(bx, by + bh, bw * e.k(0, 0.7, 0.5) * (1 - va), L * 0.5);
      }
      if (e.i > 0) {
        var kf = e.k(1, 0.5, 0.2), ini = V ? 0 : 0; c.fillStyle = BL; c.fillRect(0, yT - (1 - kf) * 260, W, hT); c.fillStyle = NE; c.fillRect(0, yT + hT - (1 - kf) * 260, W, 10);
        if (V) c.fillRect(0, yT - 10 - (1 - kf) * 260, W, 10);
        tit(e.titulo, W / 2, yT + hT / 2 + 2 - (1 - kf) * 260, W - 90, 74, V ? 40 : 44, NE, 1, "center");
        var baja = (1 - kf) * (hB + 60) + 0; c.fillStyle = NE; c.fillRect(0, yB + baja, W, hB + (V ? 0 : 4)); c.fillStyle = BL; c.fillRect(0, yB + baja - 10, W, 10); if (V) c.fillRect(0, yB + hB, W, 10);
        /* regla de avance hecha con casillas */
        c.fillStyle = ro; c.fillRect(0, yB + baja, W * e.kl(e.i, e.dur), 12);
        var kt = e.k(e.i, 0.4, 0.05); c.save(); c.beginPath(); c.rect(0, yB + 12, W, hB); c.clip(); tit(e.txt, W / 2, yB + 12 + (hB - 12) / 2 + (1 - kt) * 80 + baja, W - (V || Q ? 80 : 160), hB - 48, V ? 80 : Q ? 64 : 70, BL, kt); c.restore();
        /* el frenazo */
        if (e.i === 3 && tl > freno) { var kq = T.rebote((tl - freno) / 0.22), tw = V ? 420 : 400; c.save(); c.translate(W / 2, cy); c.scale(1.5 - 0.5 * kq, 1.5 - 0.5 * kq); c.globalAlpha = T.clamp((tl - freno) / 0.08); c.fillStyle = NE; c.fillRect(-tw / 2 - 12, -72, tw + 24, 144); c.fillStyle = ro; c.fillRect(-tw / 2, -60, tw, 120); T.texto(c, "quieto", 0, 0, 92, FN, BL, 400); c.restore(); }
      }
    }
  });
})();
