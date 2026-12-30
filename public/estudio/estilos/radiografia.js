/* Radiografía · ¿Cómo se cura un hueso?
   La placa se calcula sumando densidades (piel, hueso hueco, coágulo, callo) como hace la película. Cada control es una placa nueva sobre el negatoscopio. */
(function () {
  var T = MybMotor.T, FN = "Share Tech Mono", FM = "Reenie Beanie";
  var PLACA = [
    "uniform vec2 Z;uniform vec4 cam;uniform float coa,callo,duro,grieta,corr,luz0,sem;uniform vec3 cAc;",
    "float hue(vec2 p,vec2 a,vec2 b,float r,float ens,float den){vec2 d=b-a;float L=length(d);vec2 u=d/L;vec2 q=p-a;float s=dot(q,u);float n=abs(dot(q,vec2(-u.y,u.x)));float k=clamp(s/L,0.,1.);float w=r*(1.+ens*(pow(1.-k,7.)+pow(k,7.)));float ex=max(0.,max(-s,s-L));float dd=length(vec2(n,ex*1.25));if(dd>w)return 0.;float o=sqrt(w*w-dd*dd);float wi=w*(.66+.18*(pow(1.-k,5.)+pow(k,5.)));float hq=max(0.,wi*wi-dd*dd);float tr=.55+.75*noise(p*.16*18./r)*noise(p*.41+9.);return (o-sqrt(hq)*.80*(1.-.35*tr*(pow(1.-k,3.)+pow(k,3.))))/18.*den;}",
    "float bola(vec2 p,vec2 c,vec2 r,float a){vec2 q=p-c;float s=sin(a),k=cos(a);q=vec2(q.x*k+q.y*s,-q.x*s+q.y*k)/r;float d=dot(q,q);if(d>1.)return 0.;return sqrt(1.-d)*.46+smoothstep(.62,.96,d)*.42*sqrt(1.-d*.8);}",
    "float cap(vec2 p,vec2 a,vec2 b,float r,float r2){vec2 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*k)-mix(r,r2,k);}",
    "float dedo(vec2 p,vec2 a,float an,float L,float r){vec2 u=vec2(cos(an),sin(an));vec2 b=a+u*L*.50;float o=hue(p,a+u*3.,b-u*4.,r,.55,1.1);vec2 a2=b+u*2.;vec2 b2=a2+u*L*.31;o+=hue(p,a2+u*3.,b2-u*3.,r*.88,.45,1.1);vec2 a3=b2+u*2.;o+=hue(p,a3+u*2.,a3+u*L*.20,r*.72,.5,1.);return o;}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;",
    " vec2 w=(q-cam.xy)/cam.z;float ca=cos(cam.w),sa=sin(cam.w);w=vec2(w.x*ca+w.y*sa,-w.x*sa+w.y*ca);",
    " float D=0.;",
    /* piel */
    " float piel=min(cap(w,vec2(-520.,6.),vec2(-60.,2.),150.,128.),cap(w,vec2(-60.,2.),vec2(300.,2.),128.,92.));piel=min(piel,cap(w,vec2(330.,4.),vec2(440.,6.),104.,122.));if(w.x>200.){piel=min(piel,cap(w,vec2(470.,-84.),vec2(700.,-128.),42.,32.));piel=min(piel,cap(w,vec2(470.,-28.),vec2(760.,-38.),44.,33.));piel=min(piel,cap(w,vec2(470.,28.),vec2(740.,52.),43.,32.));piel=min(piel,cap(w,vec2(460.,80.),vec2(660.,132.),38.,28.));piel=min(piel,cap(w,vec2(330.,-70.),vec2(520.,-232.),46.,34.));}",
    " D+=.17*smoothstep(4.,-46.,piel)+.06*smoothstep(3.,-6.,piel);D+=.05*smoothstep(0.,-60.,piel)*fbm(w*.02);",
    /* radio quebrado: la punta de la derecha está corrida */
    " float zig=(noise(vec2(w.y*.10,3.))-.5)*30.+(noise(vec2(w.y*.33,8.))-.5)*11.+w.y*.22+10.;float lado=step(zig,w.x);vec2 wr=w;wr.y-=corr*lado*(17.+(w.x-zig)*.045);",
    " float ra=hue(wr,vec2(-470.,-52.),vec2(292.,-42.),27.,.62,1.35);float gz=abs(w.x-zig);ra*=1.-grieta*smoothstep(8.5,2.5,gz)*.94;D+=ra;",
    " D+=hue(w,vec2(-520.,56.),vec2(268.,52.),22.,.42,1.3);D+=bola(w,vec2(-520.,-6.),vec2(110.,104.),0.)*.9;",
    " if(w.x>250.){D+=bola(w,vec2(338.,-44.),vec2(25.,20.),.6)*1.2+bola(w,vec2(342.,-6.),vec2(22.,24.),0.)*1.2+bola(w,vec2(334.,34.),vec2(21.,20.),0.)*1.2+bola(w,vec2(384.,-52.),vec2(20.,19.),.4)*1.2+bola(w,vec2(388.,-18.),vec2(26.,20.),0.)*1.2+bola(w,vec2(384.,18.),vec2(21.,20.),0.)*1.2+bola(w,vec2(376.,50.),vec2(20.,17.),0.)*1.2+bola(w,vec2(366.,-78.),vec2(17.,17.),0.)*1.1;",
    "  D+=hue(w,vec2(414.,-52.),vec2(506.,-78.),13.,.6,1.2)+hue(w,vec2(418.,-18.),vec2(516.,-28.),13.,.6,1.2)+hue(w,vec2(414.,14.),vec2(510.,24.),12.,.6,1.2)+hue(w,vec2(404.,44.),vec2(494.,72.),11.,.6,1.2)+hue(w,vec2(372.,-96.),vec2(434.,-154.),13.,.55,1.2);",
    "  D+=dedo(w,vec2(516.,-81.),-.19,176.,11.)+dedo(w,vec2(526.,-29.),-.03,198.,11.5)+dedo(w,vec2(520.,26.),.11,184.,11.)+dedo(w,vec2(503.,75.),.26,146.,9.5);vec2 u=vec2(.72,-.69);D+=hue(w,vec2(441.,-161.),vec2(441.,-161.)+u*56.,11.5,.5,1.2)+hue(w,vec2(441.,-161.)+u*62.,vec2(441.,-161.)+u*98.,9.5,.45,1.1);}",
    /* coágulo, callo blando y hueso nuevo */
    " vec2 f=w-vec2(8.,-46.);float ru=fbm(w*.022+sem);float e1=length(f/vec2(150.,92.))+ (ru-.5)*.75;D+=coa*.46*smoothstep(1.,.15,e1)*(.65+.6*fbm(w*.045));",
    " float e2=length(f/vec2(118.,66.))+(fbm(w*.034+4.)-.5)*.62;float nub=smoothstep(1.,.35,e2);D+=callo*nub*(.50+.75*fbm(w*.075+2.))*.92;",
    " float an=31.+20.*exp(-pow(f.x/72.,2.));float bd=abs(f.y-corr*lado*9.);float hu=sqrt(max(0.,an*an-bd*bd))/an*smoothstep(150.,90.,abs(f.x));float fib=.62+.55*noise(vec2(w.x*.05,w.y*.32))+.18*noise(w*.4);D+=duro*hu*fib*.62*smoothstep(120.,30.,abs(f.x))+duro*smoothstep(4.,0.,abs(bd-an+4.))*.30*smoothstep(110.,60.,abs(f.x));",
    " float x=1.-exp(-1.12*D);x+=(fbm(q*.004)-.5)*.02;float gr=(hash(p)-.5)*.055+(noise(p*.8)-.5)*.05;x+=gr*(.35+x);x=clamp(x,0.,1.);",
    " vec3 o=mix(vec3(.010,.040,.075),vec3(.10,.30,.47),smoothstep(0.,.30,x));o=mix(o,vec3(.52,.79,.94),smoothstep(.26,.62,x));o=mix(o,vec3(.95,.99,1.),smoothstep(.58,.97,x));",
    " vec2 v=uv-.5;o*=1.08-dot(v,v)*.5;float ra2=smoothstep(.9985,1.,noise(vec2(q.x*.9+q.y*.05,q.y*.004)));o+=ra2*.10;",
    " return vec4(o*luz0,1.);}"
  ].join("\n");

  function negatoscopio(k, e) {
    var W = e.W, H = e.H, i; k.fillStyle = T.lin(k, 0, 0, 0, H, ["#e9f4fb", "#f8fcff", "#dfeef8"]); k.fillRect(0, 0, W, H);
    /* tubos detrás del acrílico */
    for (i = 0; i < 4; i++) { var y = H * (0.14 + i * 0.24); k.fillStyle = T.lin(k, 0, y - 90, 0, y + 90, ["rgba(255,255,255,0)", "rgba(255,255,255,.95)", "rgba(255,255,255,0)"]); k.fillRect(0, y - 90, W, 180); }
    k.fillStyle = T.rad(k, W / 2, H / 2, Math.min(W, H) * 0.4, Math.hypot(W, H) * 0.56, ["rgba(120,165,195,0)", "rgba(96,146,180,.42)"]); k.fillRect(0, 0, W, H);
    for (i = 0; i < 260; i++) T.F(k, T.C(T.azar(i) * W, T.azar(i * 3 + 1) * H, 0.6 + T.azar(i * 7) * 1.3), "rgba(60,100,130,.14)");
    /* marco de chapa */
    k.lineWidth = 26; k.strokeStyle = T.lin(k, 0, 0, W, H, ["#c9d6de", "#8fa3b0", "#dfe8ee", "#7d909d"]); k.strokeRect(0, 0, W, H); k.lineWidth = 3; k.strokeStyle = "rgba(20,50,70,.45)"; k.strokeRect(14, 14, W - 28, H - 28);
  }
  function pinza(c, x, y) {
    c.save(); c.translate(x, y); c.fillStyle = "rgba(10,30,45,.28)"; c.fillRect(-46, -8, 104, 52); T.F(c, T.R(-52, -22, 104, 54, 5), T.lin(c, 0, -22, 0, 32, ["#ffffff", "#aebdc8", "#e6edf2", "#7f929f"])); T.F(c, T.R(-42, 16, 84, 9, 3), "#33454f"); [-34, 34].forEach(function (d) { T.F(c, T.C(d, -6, 6), "#6d808c"); T.L(c, [d - 4, -6, d + 4, -6], "#2d3c46", 2); }); c.restore();
  }
  /* lápiz graso: trazo con grumos */
  function graso(c, p, k, col, an) {
    if (k <= 0) return; p = T.subdividir(p, 7); var n = Math.floor(p.length / 2 * T.clamp(k)); c.save(); c.lineCap = "round"; for (var i = 1; i < n; i++) { c.globalAlpha = 0.72 + 0.28 * T.azar(i * 3.3); c.strokeStyle = col; c.lineWidth = an * (0.72 + 0.5 * T.ruido(i * 0.31)); c.beginPath(); c.moveTo(p[i * 2 - 2], p[i * 2 - 1]); c.lineTo(p[i * 2], p[i * 2 + 1]); c.stroke(); if (T.azar(i * 1.9) > 0.5) { c.globalAlpha = 0.5; T.F(c, T.C(p[i * 2] + (T.azar(i) - 0.5) * an * 1.5, p[i * 2 + 1] + (T.azar(i + 9) - 0.5) * an * 1.5, 1.2), col); } } c.restore();
  }
  function manuscrita(c, s, x, y, tam, col, k, rot, al) { c.save(); c.translate(x, y); c.rotate(rot || 0); T.tipo(c, tam, FM, 400); c.textAlign = al || "left"; c.textBaseline = "middle"; c.fillStyle = col; var w = c.measureText(s).width, x0 = al === "center" ? -w / 2 : al === "right" ? -w : 0; c.beginPath(); c.rect(x0 - 10, -tam, (w + 24) * T.clamp(k), tam * 2); c.clip(); c.fillText(s, 0, 0); c.globalAlpha = 0.7; c.fillText(s, 0.9, 0.6); c.restore(); return w; }

  MybMotor.registrar("radiografia", {
    fuentes: [FN, FM],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, nar = e.ac("#ffb45c");
      e.capa("caja", function (k) { negatoscopio(k, e); });
      var X = v ? 62 : q ? 54 : 110, Y = v ? 262 : q ? 118 : 118, w = W - 2 * X, h = v ? 850 : q ? 556 : 560, X0 = X, Y0 = v ? 180 : q ? 74 : 74, w0 = w, h0 = v ? 1250 : q ? 752 : 752;
      var prende = i === 0 ? (e.lt < 0.12 ? 0.25 : e.lt < 0.2 ? 0.9 : e.lt < 0.28 ? 0.4 : 1) : 1;
      /* placas: 0 general, 1 a 3 controles de cerca */
      var dato = ["", "día 2", "semana 3", "semana 10"], cambia = i > 0 ? T.suave(e.lt / 0.55) : 1;
      function placa(n, dy, rot, sombra) {
        var x = n ? X : X0, y = n ? Y : Y0, ww = n ? w : w0, hh = n ? h : h0, d = e.desde(n), u = { t: 0, Z: [ww, hh], luz0: prende, sem: 1, cAc: [1, 1, 1], coa: 0, callo: 0, duro: 0, grieta: 1, corr: 1 };
        var zz = v ? 1.16 : q ? 1.12 : 1.42, ang = v ? -1.22 : -0.16; if (n) zz *= 1 + 0.035 * T.clamp(d / 4);
        u.cam = n === 0 ? (v ? [ww * 0.40, hh * 0.83, 0.80, -1.35] : q ? [ww * 0.40, hh * 0.64, 0.62, -0.12] : [ww * 0.44, hh * 0.70, 1.02, -0.05]) : (v ? [ww * 0.46, hh * 0.47, zz, ang] : [ww * (q ? 0.46 : 0.44), hh * 0.55, zz, ang]);
        if (n === 0) { u.corr = 1; u.coa = 0.25; }
        if (n === 1) { u.coa = 0.25 + 0.75 * T.suave((d - 0.7) / 1.7); u.corr = 1 - 0.55 * T.suave((d - 0.7) / 2.6); }
        if (n === 2) { u.corr = 0.45 - 0.2 * T.suave((d - 0.6) / 2); u.coa = 0.7 * (1 - T.suave((d - 0.6) / 1.8)); u.callo = 0.12 + 0.88 * T.suave((d - 0.6) / 2); u.grieta = 0.95 - 0.25 * T.suave((d - 1) / 2); }
        if (n === 3) { var kd = T.suave((d - 0.6) / 1.9); u.corr = 0.25 * (1 - kd); u.callo = 1 - 0.8 * kd; u.duro = kd; u.grieta = 0.7 * (1 - kd); }
        c.save(); c.translate(x + ww / 2, y + dy); c.rotate(rot); c.translate(-ww / 2, 0);
        c.save(); c.shadowColor = "rgba(8,34,54,.5)"; c.shadowBlur = 26; c.shadowOffsetY = 12; T.F(c, T.R(0, 0, ww, hh, 16), "#04121e"); c.restore();
        c.save(); c.beginPath(); c.roundRect(0, 0, ww, hh, 16); c.clip(); T.sombreador(c, "radiografia", PLACA, u, 0, 0, ww, hh, 1300);
        c.fillStyle = T.lin(c, 0, 0, ww * 0.5, hh, ["rgba(255,255,255,.10)", "rgba(255,255,255,0)", "rgba(255,255,255,0)"]); c.fillRect(0, 0, ww, hh); c.restore(); T.S(c, T.R(1.5, 1.5, ww - 3, hh - 3, 15), "rgba(170,215,240,.45)", 3);
        /* letras de plomo */
        if (n) { T.tipo(c, v ? 56 : q ? 44 : 52, FN, 400); c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#e8f6ff"; c.globalAlpha = 0.95 * prende; c.fillText(dato[n], 34, v ? 74 : q ? 62 : 66); c.globalAlpha = 1; }
        c.restore();
      }
      if (i > 0 && cambia < 1) { placa(i - 1, 0, 0); placa(i, -(1 - cambia) * (v ? 1300 : 900), (1 - cambia) * 0.05); } else placa(i, 0, 0);
      [0.16, 0.84].forEach(function (f) { pinza(c, X + w * f, (i === 0 ? Y0 : i === 1 && cambia < 1 ? T.lerp(Y0, Y, cambia) : Y) - 4); });
      /* marcas a mano */
      if (i > 0) {
        var fx = X + w * (v ? 0.46 : q ? 0.46 : 0.44) + (v ? -30 : 0), fy = Y + h * (v ? 0.47 : 0.55) + (v ? -6 : q ? -54 : -66), rx = v ? 150 : q ? 168 : 215, ry = v ? 190 : q ? 112 : 132, ov = [], a; for (a = 0; a <= 44; a++) { var an = -2.4 + a / 44 * (T.TAU + 0.5), rr = 1 + 0.05 * Math.sin(an * 2 + 1) + a * 0.0016; ov.push(fx + Math.cos(an) * rx * rr, fy + Math.sin(an) * ry * rr); }
        var nota = [null, ["coágulo", "tapa la quebradura"], ["callo blando", "todavía flexible"], ["hueso nuevo", "sin la línea"]][i], k1 = e.kl(i, 0.7, i === 3 ? 1.8 : 1.0), k2 = e.kl(i, 0.5, (i === 3 ? 1.8 : 1.0) + 0.55), k3 = e.kl(i, 0.5, (i === 3 ? 1.8 : 1.0) + 0.85), amar = i === 3 ? "#ffffff" : nar;
        if (i === 3) amar = nar; graso(c, ov, k1, amar, 7);
        var nx = v ? X + w - 40 : q ? X + w - 30 : X + w - 60, tam = v ? 88 : q ? 70 : 88, ny = Y + h - tam * (v ? 1.7 : 1.35), al = "right";
        manuscrita(c, nota[0], nx, ny, tam, amar, k2, -0.03, al); manuscrita(c, nota[1], nx, ny + tam * 0.72, tam * 0.68, "#e8f6ff", k3, -0.03, al);
        var sx = v ? nx - 120 : q ? nx - 330 : nx - 440, sy = ny - tam * (v ? 0.75 : 0.05), ex = fx + rx * (v ? 0.72 : 0.74), ey = fy + ry * (v ? 0.80 : 0.80); graso(c, [sx, sy, (sx + ex) / 2 + 4, (sy + ey) / 2 + 12, ex + 12, ey + 8], k3, amar, 6); if (k3 >= 1) { var aa = Math.atan2(ey - sy, ex - sx); graso(c, [ex + 12 - Math.cos(aa - 0.55) * 34, ey + 8 - Math.sin(aa - 0.55) * 34, ex + 12, ey + 8, ex + 12 - Math.cos(aa + 0.55) * 34, ey + 8 - Math.sin(aa + 0.55) * 34], 1, amar, 6); }
      }
      /* textos: blancos de plomo en la portada, tinta oscura sobre el acrílico después */
      if (i === 0) {
        var kt = T.suave((e.lt - 0.3) / 0.5), o = { x: W / 2, y: v ? Y0 + 215 : q ? Y0 + 135 : Y0 + 140, w: v ? 700 : q ? 700 : 1220, h: v ? 330 : 220, max: v ? 130 : q ? 98 : 116, fuente: FN, peso: 400, inter: 1.05 };
        c.save(); c.globalAlpha = kt; c.shadowColor = "rgba(150,215,255,.75)"; c.shadowBlur = 22; T.frase(c, e.titulo, Object.assign({ color: "#f2faff" }, o)); c.restore(); graso(c, [W / 2 - (v ? 250 : 330), o.y + (v ? 190 : q ? 128 : 92), W / 2 - 40, o.y + (v ? 176 : q ? 118 : 80), W / 2 + (v ? 250 : 330), o.y + (v ? 188 : q ? 126 : 90)], e.kl(0, 0.5, 0.8), nar, 8);
      } else {
        var zt = e.zTitulo, z2 = e.zTexto, tin = "#071826"; T.frase(c, e.titulo, { x: zt.x, y: v ? 178 : 62, w: zt.w * 0.9, h: v ? 100 : 54, max: v ? 56 : 48, fuente: FN, peso: 400, color: tin });
        T.frase(c, e.txt, { x: z2.x, y: v ? 1250 : q ? 782 : 782, w: z2.w, h: z2.h, max: v ? 88 : q ? 70 : 80, fuente: FN, peso: 400, inter: 1.04, color: tin, escribir: e.kl(i, 0.9, 0.25) });
      }
    }
  });
})();
