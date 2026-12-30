/* Ruta de los ochenta · ¿Por qué el sol se pone rojo? La ruta cruza arcos de aire; la luz pierde el azul en cada uno. */
(function () {
  var T = MybMotor.T, FT = "Audiowide", FL = "Yellowtail";
  var MUNDO = "uniform float hy,f,cam,tin,rs,vel;uniform vec2 sol;uniform vec3 c1,c2;float al(float x,float s,float a){return a*(.35+.65*noise(vec2(x*s,3.+s)))*(.55+.45*noise(vec2(x*s*2.7,9.)));}\n" +
    "vec4 pinta(vec2 p){vec2 q=p;float y=q.y-hy;vec3 c;float e=R.y/900.;if(R.y>R.x)e=R.x/900.;float cx=R.x*.5;" +
    "if(y>0.){float v=y/(R.y-hy);vec3 a=mix(vec3(.045,.012,.13),vec3(.13,.015,.1),tin),b=mix(vec3(.32,.05,.42),vec3(.62,.07,.2),tin),d=mix(vec3(1.,.28,.55),vec3(1.,.36,.12),tin);c=mix(d,b,smoothstep(0.,.36,v));c=mix(c,a,smoothstep(.22,.85,v));" +
    "vec2 g=floor(q/e/3.);float s=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453);c+=step(.9978,s)*(.4+.6*sin(t*3.+s*900.))*smoothstep(.3,.8,v)*1.1;" +
    "vec2 k=(q-sol)/rs;float r=length(k);c+=mix(vec3(1.,.45,.4),vec3(1.,.3,.08),tin)*(.55*exp(-r*1.15)+.25*exp(-r*.45))*.8;float h=k.y*.5+.5;float ra=mix(1.,smoothstep(-.02,.02,abs(fract(h*7.5+t*.08)-.5)-.02-.38*(1.-h)*(1.-h)*1.25),step(h,.62));vec3 ss=mix(vec3(1.,.2,.5),vec3(1.,.86,.3),h);ss=mix(ss,mix(vec3(.95,.06,.12),vec3(1.,.5,.1),h),tin);c=mix(c,ss,smoothstep(1.,1.-3.*e/rs,r)*ra);" +
    "float x=(q.x-cx)/e+vel*2.;float m1=al(x*.01,.55,170.)*(.35+smoothstep(80.,620.,abs(q.x-cx)/e)),m2=al(x*.01+40.,.9,95.)*(.3+smoothstep(120.,500.,abs(q.x-cx)/e));float yy=y/e;vec3 mo=mix(vec3(.13,.03,.26),vec3(.26,.03,.14),tin);if(yy<m1){float li=smoothstep(3.,0.,m1-yy)+.35*smoothstep(1.6,0.,abs(fract((yy+x*.7)*.035)-.5)*28.6)*smoothstep(0.,70.,yy)+.35*smoothstep(1.6,0.,abs(fract((yy-x*.7)*.035)-.5)*28.6)*smoothstep(0.,70.,yy);c=mix(c,mo,.93)+c1*li*.42;}if(yy<m2){float li=smoothstep(3.,0.,m2-yy);c=mix(vec3(.06,.012,.14),vec3(.13,.012,.07),tin)+c2*li*.55;}" +
    "c+=c1*.9*exp(-yy*.055);}else{float z=f*cam/max(-y,.5),wx=(q.x-cx)*z/f,wz=z+vel;float px=z/f,pz=z*z/(f*cam);vec2 g=vec2(abs(fract(wx/1.6+.5)-.5)*1.6,abs(fract(wz/1.6)-.5)*1.6);float ax=max(px,.018),az=max(pz,.018);float li=smoothstep(ax*1.6,0.,abs(g.x))*min(1.,.02/px+.35)+smoothstep(az*1.6,0.,abs(g.y))*min(1.,.03/pz);float gl=exp(-g.x*9.)+exp(-g.y*9.);c=mix(vec3(.055,.01,.12),vec3(.12,.012,.07),tin)+c1*li*.75+c1*gl*.1;c+=c1*.75*exp(y/e*.05);" +
    "float ro=1.9;float en=smoothstep(ro+px*2.,ro,abs(wx));vec3 as=mix(vec3(.028,.012,.06),vec3(.06,.012,.035),tin)+.02*noise(vec2(wx*30.,wz*6.));vec2 rk=vec2((q.x-sol.x)/rs,(-y+(sol.y-hy)*.6)/rs);as+=mix(vec3(1.,.4,.45),vec3(1.,.25,.05),tin)*exp(-abs(rk.x)*2.2)*exp(-rk.y*.7)*(.35+.5*noise(vec2(q.x*.02/e,wz*3.)));c=mix(c,as,en);float bo=smoothstep(.07+px*1.5,.03,abs(abs(wx)-ro));c+=c2*bo*.9+c2*exp(-abs(abs(wx)-ro)*7.)*.2;c+=vec3(1.,.9,.8)*smoothstep(.05+px,.03,abs(wx))*step(fract(wz/3.2),.45)*.8*smoothstep(0.,40.,-y/e);}" +
    "c*=1.-.35*pow(length(p/R*2.-1.)*.72,3.);c+=(hash(p+t)-.5)*.02;return vec4(pow(max(c,0.),vec3(.92)),1.);}";

  function neon(c, tr, col, gr, a, bl) { c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = c.lineJoin = "round"; var cam = function () { c.beginPath(); tr.forEach(function (p) { c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); }); }; cam(); [[7, 0.07], [3.8, 0.13], [2, 0.3]].forEach(function (q) { c.strokeStyle = T.alfa(col, q[1] * a); c.lineWidth = gr * q[0]; c.stroke(); }); c.strokeStyle = T.alfa(T.mezcla(col, "#ffffff", bl === undefined ? 0.62 : bl), a); c.lineWidth = gr; c.stroke(); c.restore(); }

  /* deportivo visto de atrás; (x, y) = apoyo en el asfalto, s = píxeles por metro */
  function auto(c, x, y, s, k, t, rosa) {
    c.save(); c.translate(x, y); c.scale(s, s); var P = T.P, lg = function (y1, y2, p) { return T.lin(c, 0, y1, 0, y2, p); };
    var ci = [T.mezcla("#241055", "#5a0f33", k), T.mezcla("#7a2c8f", "#c0253a", k), T.mezcla("#ff7fb0", "#ff9a3d", k)];
    T.F(c, T.E(0, 0.02, 1.25, 0.12), "rgba(0,0,0,.65)"); c.save(); c.globalCompositeOperation = "lighter"; c.translate(0, 0.05); c.scale(1, 0.15); T.F(c, T.C(0, 0, 1.6), T.rad(c, 0, 0, 0.5, 1.6, [T.alfa(rosa, 0.6), T.alfa(rosa, 0)])); c.restore();
    /* ruedas */
    [-1, 1].forEach(function (l) { T.F(c, T.R(l * 0.82 - 0.19, -0.4, 0.38, 0.42, 0.08), "#08060f"); T.F(c, T.R(l * 0.82 - 0.19, -0.4, 0.06, 0.4, 0.03), "rgba(255,140,190,.25)"); for (var i = 0; i < 6; i++) T.F(c, T.R(l * 0.82 - 0.17, -0.38 + ((i * 0.07 + t * 1.3) % 0.4), 0.34, 0.012), "rgba(255,255,255,.09)"); });
    /* techo y luneta con persianas: reflejan el cielo */
    T.F(c, P([-0.62, -0.72, -0.44, -1.13, 0.44, -1.13, 0.62, -0.72]), lg(-1.14, -0.72, [ci[2], "#1a0b33", "#0d0620"])); T.F(c, P([-0.44, -1.13, -0.38, -1.165, 0.38, -1.165, 0.44, -1.13]), lg(-1.17, -1.12, ["#fff0f6", ci[2]]));
    T.F(c, P([-0.53, -0.74, -0.385, -1.09, 0.385, -1.09, 0.53, -0.74]), lg(-1.09, -0.74, [T.mezcla("#4a2a9a", "#8f1f3a", k), ci[1], ci[2], T.mezcla("#ffd58a", "#ffd23d", k)]));
    c.save(); c.beginPath(); P([-0.53, -0.74, -0.385, -1.09, 0.385, -1.09, 0.53, -0.74])(c); c.clip(); T.F(c, T.C(0, -0.76, 0.17), T.mezcla("#ffe07a", "#ff5a1f", k)); for (var i = 0; i < 5; i++) T.F(c, T.R(-0.6, -1.03 + i * 0.066, 1.2, 0.02), "rgba(14,6,30,.85)"); T.F(c, P([-0.3, -1.1, -0.18, -1.1, -0.34, -0.74, -0.5, -0.74]), "rgba(255,255,255,.18)"); c.restore();
    /* espejos */
    [-1, 1].forEach(function (l) { T.F(c, P([l * 0.6, -0.83, l * 0.8, -0.86, l * 0.8, -0.76, l * 0.62, -0.76]), lg(-0.86, -0.76, [ci[2], "#160a2b"])); });
    /* cola: chapa que recibe todo el cielo */
    T.F(c, P([-0.98, -0.6, -0.86, -0.74, 0.86, -0.74, 0.98, -0.6, 1.02, -0.3, 0.96, -0.16, -0.96, -0.16, -1.02, -0.3]), lg(-0.74, -0.16, ["#fff3f7", ci[2], ci[1], ci[0], "#0b0518"]));
    T.F(c, P([-0.86, -0.74, 0.86, -0.74, 0.96, -0.62, -0.96, -0.62]), lg(-0.74, -0.62, [T.mezcla("#ffd2e4", "#ffe0a0", k), ci[2], ci[1]])); T.F(c, P([-0.2, -0.74, 0.2, -0.74, 0.3, -0.62, -0.3, -0.62]), T.alfa(T.mezcla("#ffe9a8", "#ff4a1f", k), 0.75));
    /* alerón */
    [-1, 1].forEach(function (l) { T.F(c, P([l * 0.66, -0.72, l * 0.72, -0.72, l * 0.76, -0.88, l * 0.7, -0.88]), "#12082a"); }); T.F(c, P([-0.98, -0.93, 0.98, -0.93, 1.0, -0.865, -1.0, -0.865]), lg(-0.93, -0.865, ["#fff3f7", ci[2], "#1a0b33"]));
    /* faros en tiras */
    T.F(c, T.R(-0.93, -0.57, 1.86, 0.17, 0.03), "#0b0416"); [-1, 1].forEach(function (l) { c.save(); c.save(); c.globalCompositeOperation = "lighter"; c.translate(l * 0.62, -0.49); c.scale(1, 0.42); T.F(c, T.C(0, 0, 0.62), T.rad(c, 0, 0, 0.1, 0.62, ["rgba(255,42,77,.55)", "rgba(255,42,77,0)"])); c.restore(); for (var i = 0; i < 4; i++) T.F(c, T.R(l > 0 ? 0.34 : -0.9, -0.555 + i * 0.038, 0.56, 0.023, 0.01), i % 2 ? "#ff2a4d" : "#ff7a5c"); c.restore(); });
    T.F(c, T.R(-0.27, -0.555, 0.54, 0.14, 0.02), "#efe6d2"); T.S(c, T.R(-0.255, -0.54, 0.51, 0.11, 0.015), "#2a1050", 0.012); c.save(); c.scale(0.01, 0.01); T.texto(c, "1986", 0, -48, 11, FT, "#2a1050", 400); c.restore();
    /* paragolpes, escapes */
    T.F(c, P([-0.98, -0.36, 0.98, -0.36, 0.94, -0.12, -0.94, -0.12]), lg(-0.36, -0.12, ["#2b1550", "#0b0518"])); T.F(c, T.R(-0.97, -0.365, 1.94, 0.018), T.alfa(rosa, 0.95)); for (i = 0; i < 9; i++) T.F(c, T.R(-0.4 + i * 0.1, -0.22, 0.03, 0.12), "#050210"); [-0.6, -0.5, 0.5, 0.6].forEach(function (a) { T.F(c, T.C(a, -0.13, 0.042), "#8d86a5"); T.F(c, T.C(a, -0.13, 0.028), "#050210"); });
    T.L(c, [-0.98, -0.6, -1.02, -0.3], "rgba(255,190,220,.7)", 0.012); T.L(c, [0.98, -0.6, 1.02, -0.3], "rgba(255,190,220,.7)", 0.012); c.restore();
  }

  /* letra cromada e inclinada */
  function cromo(c, txt, o, k, rosa) {
    c.save(); c.transform(1, 0, -0.14, 1, o.y * 0.14, 0); var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), lh = b.tam * (o.inter || 1.14);
    c.beginPath(); c.rect(b.x - 80, b.y - 60, (b.w + 160) * k, b.h + 120); c.clip();
    o.letra = function (q, s, x, y, n, tam) { q.lineJoin = "round"; q.save(); q.shadowColor = rosa; q.shadowBlur = 34; q.strokeStyle = rosa; q.lineWidth = tam * 0.13; q.strokeText(s, x, y + tam * 0.03); q.restore(); q.strokeStyle = "#1a0533"; q.lineWidth = tam * 0.075; q.strokeText(s, x, y); q.fillStyle = T.lin(q, 0, y - tam * 0.4, 0, y + tam * 0.4, ["#3a5bd0", "#9fd4ff", "#ffffff", "#ffffff", "#5a1a6e", "#c8408f", "#ffc0a0", "#fff2d8"]); q.fillText(s, x, y); q.strokeStyle = "rgba(255,255,255,.75)"; q.lineWidth = tam * 0.012; q.strokeText(s, x, y); };
    T.frase(c, txt, o); c.restore(); return b;
  }

  MybMotor.registrar("ruta80", {
    fuentes: [FT, FL],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, W = e.W, H = e.H, t = e.t, rosa = e.ac("#ff3fa4"), naranja = "#ffb03a", CX = W / 2, i, j, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);
      var hy = v ? 700 : u ? 400 : 440, base = v ? 1085 : u ? 650 : 705, f = v ? 760 : u ? 560 : 680, cam = 1.5, z0 = f * cam / (base - hy), rs = v ? 215 : u ? 150 : 180, vel = t * 2.3, tin = T.suave(d3 / 1.6);
      /* altura del sol: arriba al empezar el paso 1 y cae hasta el horizonte */
      var bajo = 0.075, alto = v ? 0.31 : u ? 0.265 : 0.25, tan = e.i === 0 ? 0.02 : e.i === 1 ? (d1 < 0.7 ? T.lerp(0.02, alto, T.suave(d1 / 0.7)) : T.lerp(alto, bajo, T.suave((d1 - 1.1) / 1.9))) : bajo;
      var sy = hy - f * tan;
      var rgb = function (h) { return T.rgb(h).map(function (z) { return z / 255; }); }, m = c.getTransform(), es = Math.hypot(m.a, m.b), k = Math.min(1, 1600 / (Math.max(W, H) * es)) * es;
      T.sombreador(c, "ruta80", MUNDO, { hy: (H - hy) * k, f: f * k, cam: cam, tin: tin, rs: rs * k, vel: vel, sol: [CX * k, (H - sy) * k], c1: rgb(rosa), c2: rgb("#35d6ff"), t: t }, 0, 0, W, H, 1600);
      var pr = function (x, y, z) { return [CX + (f * x) / z, hy + (f * (cam - y)) / z]; };

      if (e.i > 0) {
        /* arcos de aire sobre la ruta */
        var ap = T.sal(d1 / 0.8), N = 8, paso = 2.5, fas = vel % paso, ho = 2.75, lista = [];
        for (i = N; i >= 0; i--) { var z = z0 + 0.9 + i * paso - fas + paso * 0.6; if (z < z0 + 0.35) continue; var cer = T.clamp((z - z0 - 0.35) / 1.2) * T.clamp((z0 + N * paso - z) / 3 + 0.2), yr = 0.95 + (z - z0) * tan, cruza = yr < ho; lista.push({ z: z, y: yr, si: cruza, a: cer }); }
        /* rayo: de sol a auto, recorriendo la profundidad */
        var pts = [], z1 = z0 + 0.25; for (i = 0; i <= 40; i++) { z = z1 * Math.pow(70 / z1, i / 40); pts.push(pr(0, 0.95 + (z - z0) * tan, z).concat(z)); }
        var kr = T.suave((d1 - 0.6) / 0.5);
        lista.forEach(function (g) {
          var A = [[-2.35, 0], [-2.35, 1.9], [-1.65, ho], [1.65, ho], [2.35, 1.9], [2.35, 0]], tr = []; A.forEach(function (q) { var p = pr(q[0], q[1], g.z); tr.push(p[0], p[1]); }); var gr = T.clamp(26 / g.z, 1.4, 6);
          c.save(); c.globalCompositeOperation = "lighter"; T.F(c, T.P(tr), T.alfa("#6fdcff", (g.si ? 0.055 : 0.02) * g.a * ap)); c.restore(); neon(c, [tr], g.si ? "#35d6ff" : "#5a3fae", gr, g.a * ap * (g.si ? T.lerp(0.95, 0.5, T.clamp(d2 * 2)) : 0.5), 0.4);
          if (g.si && kr > 0) { var p0 = pr(0, g.y, g.z); c.save(); c.globalCompositeOperation = "lighter"; T.F(c, T.E(p0[0], p0[1], 150 / g.z + 8, 60 / g.z + 4), T.rad(c, p0[0], p0[1], 0, 150 / g.z + 8, ["rgba(200,240,255," + 0.45 * g.a * kr + ")", "rgba(120,220,255,0)"])); c.restore(); }
        });
        /* color del rayo: blanco cerca del sol, rojo al llegar */
        c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; var rojo = d2 < 0 ? 0 : T.suave((d2 - 0.3) / 1.6);
        var pa = pts[40], pb = pts[Math.round(40 * (1 - kr))], lz = T.lin(c, pa[0], pa[1], pa[0], pts[0][1] + 1, ["#fffbe0", T.mezcla("#fffbe0", "#ffc04a", rojo), T.mezcla("#fff6cf", "#ff6a1f", rojo), T.mezcla("#fff3b0", "#ff1f1a", rojo)]);
        if (kr > 0) [[3.2, 0.16], [1.9, 0.26], [1, 0.9]].forEach(function (q, n) { c.globalCompositeOperation = n === 2 ? "source-over" : "lighter"; c.globalAlpha = q[1]; var w1 = 5 * q[0], w2 = T.clamp(120 / pb[2], 5, 34) * q[0]; T.F(c, T.P([pa[0] - w1, pa[1], pa[0] + w1, pa[1], pb[0] + w2, pb[1], pb[0] - w2, pb[1]]), lz); });
        c.globalAlpha = 1;
        c.restore();
        /* el azul sale disparado hacia los costados en cada arco */
        if (d2 > 0.2) lista.forEach(function (g, n) {
          if (!g.si || g.z > z0 + 9.5) return; var id = Math.floor(vel / paso) + Math.round((g.z - z0) / paso); [-1, 1].forEach(function (l, q) {
            for (var w = 0; w < 2; w++) { var kk = (e.t * 0.95 + T.azar(id * 7 + q + w * 13) + w * 0.5) % 1, fu = T.clamp((d2 - 0.2) * 1.5) * g.a * (1 - T.clamp((kk - 0.65) / 0.35)) * (1 - T.clamp((d3 - 1.8) / 1.5) * 0.7), an = (T.azar(id * 3 + q * 5 + w) - 0.2) * 0.8, L = 0.5 + kk * 5, P0 = pr(l * Math.max(0, L - 1.5) * Math.cos(an), g.y + Math.max(0, L - 1.5) * Math.sin(an), g.z), P1 = pr(l * L * Math.cos(an), g.y + L * Math.sin(an), g.z); if (fu <= 0) continue;
              var ga = T.clamp(34 / g.z, 2, 8), dx = P1[0] - P0[0], dy = P1[1] - P0[1], le = Math.hypot(dx, dy) || 1, ux = dx / le, uy = dy / le, hh = ga * 3.4; var fl = [[P0[0], P0[1], P1[0], P1[1]], [P1[0] - ux * hh - uy * hh * 0.75, P1[1] - uy * hh + ux * hh * 0.75, P1[0], P1[1], P1[0] - ux * hh + uy * hh * 0.75, P1[1] - uy * hh - ux * hh * 0.75]]; neon(c, fl, "#1f5bff", ga * 1.2, fu * 0.7, 0); c.save(); c.globalAlpha = fu; c.lineCap = c.lineJoin = "round"; [["#0f2fd0", 2.1], ["#3f8bff", 1.3], ["#a9d0ff", 0.45]].forEach(function (q) { c.strokeStyle = q[0]; c.lineWidth = ga * q[1]; c.beginPath(); fl.forEach(function (p) { c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); }); c.stroke(); }); c.restore(); }
          });
        });
      }
      /* auto */
      var bam = Math.sin(t * 11) * 1.4 + Math.sin(t * 7.3), sa = (f / z0) * (v ? 1.0 : 0.98); auto(c, CX, base + bam, sa, tin, t, rosa);
      if (e.i > 0 && kr > 0) { c.save(); c.globalCompositeOperation = "lighter"; var q0 = pts[0], cl = T.mezcla("#fff3c0", "#ff3a1f", rojo), br = (0.55 + 0.45 * tin) * kr; T.F(c, T.C(q0[0], q0[1], sa * 0.75), T.rad(c, q0[0], q0[1], 0, sa * 0.75, [T.alfa(cl, 0.62 * br), T.alfa(cl, 0.16 * br), T.alfa(cl, 0)])); c.restore(); }

      if (e.i === 0) {
        var o = { x: CX, y: v ? 345 : u ? 160 : 150, w: W * (v || u ? 0.86 : 0.86), h: v ? 380 : u ? 230 : 230, max: v ? 104 : u ? 92 : 104, fuente: FT, peso: 400, inter: 1.12 }, bb = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), ke = T.suave(e.lt / 0.9), br2 = (e.lt - 0.9) / 1.2; c.save(); c.beginPath(); c.rect(bb.x - 90, bb.y - 70, (bb.w + 180) * ke, bb.h + 140); c.clip(); e.capa("grande" + e.titulo, function (k) { cromo(k, e.titulo, Object.assign({}, o), 1, rosa); }); c.restore(); if (br2 > 0 && br2 < 1) T.estrella(c, bb.x + bb.w * br2, bb.y + bb.h * 0.2, 60 * Math.sin(br2 * Math.PI), "rgba(255,255,255,.95)");
        return;
      }
      /* título chico cromado y leyenda en cursiva de neón */
      e.capa("chico" + e.titulo, function (c) { c.shadowColor = rosa; c.shadowBlur = 16; T.frase(c, e.titulo, { x: CX, y: v ? 190 : u ? 58 : 56, w: W * 0.88, h: v ? 120 : u ? 60 : 50, max: v ? 50 : u ? 38 : 46, fuente: FT, peso: 400, inter: 1.2, color: "#fff0ff", borde: ["rgba(40,4,70,.9)", 8] }); });
      var ol = { x: CX, y: v ? 1262 : u ? 784 : 806, w: W * (v || u ? 0.9 : 0.9), h: v ? 240 : u ? 170 : 130, max: v ? 108 : u ? 86 : 98, fuente: FL, peso: 400, inter: 1.0 }, kl = T.clamp((e.lt - 0.1) / (0.3 + e.txt.length * 0.022)), bl = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, ol)), so = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      so.addColorStop(0, "rgba(14,2,32,.82)"); so.addColorStop(0.7, "rgba(14,2,32,.6)"); so.addColorStop(1, "rgba(14,2,32,0)"); c.save(); c.translate(CX, bl.y + bl.h / 2); c.scale(bl.w * 0.72, bl.h * 0.95); c.fillStyle = so; c.fillRect(-1, -1, 2, 2); c.restore();
      c.save(); c.beginPath(); var lh = bl.h / bl.lineas.length, tot = kl * bl.lineas.length; bl.lineas.forEach(function (s, i) { var q = T.clamp(tot - i); if (q > 0) c.rect(bl.x - 60, bl.y + i * lh - (i ? 0 : 40), (bl.w + 120) * q, lh + (i === bl.lineas.length - 1 ? 50 : 0) + (i ? 0 : 40)); }); c.clip();
      e.capa("ley" + e.i + e.txt, function (c) { c.shadowColor = rosa; c.shadowBlur = 30; T.frase(c, e.txt, Object.assign({ borde: [T.alfa(rosa, 0.95), 11], color: rosa }, ol)); c.shadowBlur = 0; T.frase(c, e.txt, Object.assign({ color: "#fff4fb" }, ol)); }); c.restore();
    }
  });
})();
