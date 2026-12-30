/* Cromo líquido · ¿Por qué el mercurio es líquido? Gotas trazadas con rayos, con un cielo celeste y lila que se refleja. */
(function () {
  var T = MybMotor.T, FN = "Michroma";
  /* cielo que se refleja: bandas suaves, ventana blanca y piso lila */
  var CIELO = "uniform vec3 c1,c2;vec3 env(vec3 d){float y=d.y;vec3 c=mix(vec3(.93,.95,1.),c1,smoothstep(-.05,.75,y));c=mix(c,vec3(.33,.42,.72),smoothstep(.72,1.,y)*.55);if(y<0.)c=mix(vec3(.18,.2,.4),c2,smoothstep(0.,-.55,y));c=mix(c,vec3(.09,.1,.24),smoothstep(.13,0.,abs(y+.03))*.85);" +
    "float s=sin(d.x*3.1+d.z*2.3+t*.35)*.5+.5;c=mix(c,vec3(1.),smoothstep(.72,.95,s)*smoothstep(.1,.45,y)*.9);c+=vec3(1.)*smoothstep(.965,.985,dot(d,normalize(vec3(-.55,.68,.5))))*1.3;c+=vec3(1.,.85,1.)*smoothstep(.93,.98,dot(d,normalize(vec3(.75,.25,.6))))*.55;c=mix(c,c*vec3(1.05,.9,1.08),.5+.5*sin(d.y*7.+d.x*3.));return c;}\n";
  var GOTAS = CIELO + "uniform float bx[12],by[12],br[12];uniform float kk,charco,hp,n,asp,esc,yo;float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}\n" +
    "float ola(vec2 p){float w=0.;w+=sin(p.x*2.1+t*1.6)*.045+sin(p.y*2.7-t*1.3+p.x)*.04+sin(length(p-vec2(-.6,.3))*7.-t*4.2)*.028*exp(-length(p-vec2(-.6,.3))*.7);return w;}\n" +
    "float mapa(vec3 p){float d=1e3;int m=int(n);for(int i=0;i<12;i++){if(i>=m)break;float r=br[i];if(r<.001)continue;vec3 c=vec3(bx[i],by[i],0.);vec3 q=p-c;q.y*=1.+.03*sin(t*3.+float(i));d=sm(d,length(q)-r,kk);}if(charco>.001){vec3 q=p-vec3(0.,hp,0.);float rr=length(q.xz*vec2(1.,1.35));float bor=2.15*charco+.16*sin(atan(q.z,q.x)*3.+t*.7)+.1*sin(atan(q.z,q.x)*5.-t);float w=length(vec2(max(rr-bor,0.),q.y-ola(p.xz)*smoothstep(bor,bor*.6,rr)))-.2*charco;d=sm(d,w*.8,.35);}return d;}\n" +
    "vec4 pinta(vec2 p){vec2 u=(p/R*2.-1.)*vec2(asp,1.)*esc;u.y+=yo;vec3 o=vec3(0.,1.25+0.,7.5),fw=normalize(vec3(0.,-.165,-1.)),rt=vec3(1.,0.,0.),up=cross(rt,fw);vec3 d=normalize(fw*4.2+rt*u.x+up*u.y);float s=4.6,h=1.;vec3 q,qm;float mn=1e3,al=1.,w=2.6*esc/R.y*1.75;bool pego=false;for(int i=0;i<80;i++){q=o+d*s;h=mapa(q);if(h<mn){mn=h;qm=q;}if(h<.0015){pego=true;break;}if(s>12.)break;s+=h*.9;}" +
    "if(!pego){if(mn>w)return vec4(0.);q=qm;al=1.-mn/w;}vec2 e=vec2(.0035,0.);vec3 nn=normalize(vec3(mapa(q+e.xyy)-mapa(q-e.xyy),mapa(q+e.yxy)-mapa(q-e.yxy),mapa(q+e.yyx)-mapa(q-e.yyx)));vec3 r=reflect(d,nn);vec3 c=env(r);float s2=.06;float oc=1.;for(int i=0;i<5;i++){float hh=mapa(q+r*s2);if(hh<.004){vec3 q2=q+r*s2;vec3 n2=normalize(q2-vec3(q2.x*.8,q2.y-.3,-.2));c=mix(c,env(reflect(r,n2))*.8,.85);break;}oc=min(oc,4.*hh/s2);s2+=max(hh,.05);}c*=.72+.28*clamp(oc,0.,1.);float fr=pow(1.-max(dot(-d,nn),0.),4.);c=mix(c,vec3(.97,.98,1.)*mix(c1,vec3(1.),.7),fr*.55);" +
    "vec3 ir=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+dot(nn,-d)*1.4+.1*t));c+=(ir-.5)*.11;c=pow(clamp(c,0.,1.3),vec3(1.12));return vec4(min(c,1.),al);}";
  MybMotor.registrar("cromo", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, W = e.W, H = e.H, t = e.t, lt = e.lt, i, tinta = "#1d2340", az = e.ac("#8fb7ff"), li = "#d6b8ff", d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);
      var v3 = function (h) { return T.rgb(h).map(function (z) { return z / 255; }); }, C1 = v3(az), C2 = v3(li);
      /* fondo de nácar */
      T.sombreador(c, "cromo-fondo", "uniform vec3 c1,c2;vec4 pinta(vec2 p){vec2 v=p/R;vec2 q=v*vec2(R.x/R.y,1.);float a=fbm(q*1.3+vec2(t*.05,0.)),b=fbm(q*1.1+vec2(7.,t*.04)+a);vec3 c=mix(vec3(.9,.94,1.),mix(c1,vec3(1.),.35),smoothstep(.3,.75,a)*.75);c=mix(c,mix(c2,vec3(1.),.3),smoothstep(.4,.8,b)*.8);c=mix(c,vec3(1.),smoothstep(.75,0.,length(v-vec2(.5,.56)))*.55);c-=.07*pow(length(v-.5)*1.2,2.);c+=(hash(p)-.5)*.012;return vec4(c,1.);}", { c1: C1, c2: C2, t: t }, 0, 0, W, H, 700);
      /* escena: z del dibujo en unidades; el centro cae en la zona de dibujo */
      var esc = v ? 2.02 : u ? 1.62 : 1.42, asp = W / H, cy = v ? H * 0.445 : u ? H * 0.44 : H * 0.45, yo = (cy / H * 2 - 1) * esc, bx = [], by = [], br = [], n = 0, pon = function (x, y, r) { bx.push(x); by.push(y); br.push(Math.max(0, r)); n++; };
      /* unidad de mundo → píxeles del cuadro (a la altura del plano z = 0) */
      var um = (4.2 / 7.55) * (H / 2) / esc, px = function (x) { return W / 2 + x * um; }, py = function (y) { return cy - y * um * 1.0; };
      var ju = d3 > 0 ? T.suave((d3 - 0.25) / 1.9) : 0, ch = d2 > 0 ? T.suave((d2 - 0.1) / 0.9) * (1 - T.suave((d3 - 0) / 0.5)) : 0, kk = 0.24, Y0 = v ? 0 : 0;
      var an = v || u ? 0.86 : 1.35;
      if (e.i === 0) { for (i = 0; i < 6; i++) pon((v ? 1 : 1) * [-2.2, -1.2, 0.2, 1.5, 2.3, -0.3][i] * (v || u ? 0.55 : 1) + Math.sin(t * 0.9 + i * 2) * 0.12, (v ? -1.35 : u ? -1.4 : -0.98) + Math.sin(t * 1.3 + i) * 0.1 - (i % 2) * 0.16, [0.3, 0.42, 0.52, 0.36, 0.24, 0.18][i] * (v ? 0.9 : 0.8) * T.rebote((lt - i * 0.08) / 0.6)); }
      else if (e.i === 1) {
        /* dos átomos se acercan, se rozan, y resbalan sin engancharse; repite con otro par */
        var q = Math.min(1, lt / 0.7), pas = function (t0, y, r, inv) { var k = (lt - t0) / 1.9, x = Math.cos(Math.PI * T.clamp(k)) * an * 1.25, cer = Math.exp(-x * x * 2.6); return [x, y, r, cer, inv]; };
        var A = pas(0.25, 0, 0.58), B = pas(1.75, 0, 0.58), S = lt < 2.15 ? A : B, x = S[0], cer = S[3], alz = cer * 0.72;
        pon(-x, alz * 0.98 - 0.02, 0.6 * T.sal(lt / 0.4)); pon(x, -alz * 0.98 - 0.02, 0.6 * T.sal(lt / 0.4));
        for (i = 0; i < (v ? 4 : 7); i++) { var a = i * 0.9 + t * 0.35, rx = (v || u ? 1.62 : 2.95) + 0.1 * Math.sin(i * 3), ry = v ? 1.75 : 0.5; pon(v ? (i % 2 ? 1 : -1) * [0.98, 0.94, 0.96, 1][i] + Math.sin(a) * 0.05 : (i % 2 ? 1 : -1) * (rx - 0.08 * (i % 3)), v ? (i < 2 ? 1 : -1) * (1.38 + 0.12 * Math.sin(a)) : (u ? [1.32, 1.28, -1.3, -1.34, 9, 9, 9] : [0.75, 0.7, -0.7, -0.75, 0.05, -0.02, 9])[i] + 0.12 * Math.sin(a), (v ? 0.2 : u ? 0.11 : 0.17) + 0.08 * T.azar(i)); }
        kk = 0.09;
      } else if (e.i === 2) { for (i = 0; i < 5; i++) { var k = T.clamp((lt - 0.05 - i * 0.06) / 0.5), x0 = [-1.3, -0.55, 0.15, 0.8, 1.45][i] * (v || u ? 0.62 : 1.05); pon(x0, T.lerp(0.9 + 0.3 * Math.sin(i * 2), -0.62, k * k), 0.34 * (1 - T.clamp((k - 0.8) / 0.2))); } var g0 = (t * 0.55) % 1; pon((v || u ? -0.35 : -0.6), T.lerp(1.25, -0.6, Math.pow(g0, 2)), lt > 0.9 ? 0.13 * T.clamp(g0 * 8) : 0); }
      else {
        for (i = 0; i < 9; i++) { var a2 = i * 2.4 + 0.4, R0 = (v || u ? 0.98 : 1.0) + 0.42 * T.azar(i + 3), ll = T.suave((d3 - 0.2 - i * 0.15) / 1.1), ox = Math.cos(a2) * R0 * (v || u ? 0.95 : 1.75), oy = Math.sin(a2) * R0 * (v ? 1.05 : 0.72) + 0.02, te = Math.sin(t * 2 + i) * 0.05 * (1 - ll); pon(T.lerp(ox, 0, ll) + te, T.lerp(oy, 0, ll) + te, T.lerp((0.2 + 0.2 * T.azar(i + 8)) * T.sal((d3 + 0.05) / 0.35), 0.62, ll)); }
        kk = T.lerp(0.45, 0.8, ju);
        var li2 = T.clamp((d3 - 2.0) / 0.3), osc = li2 * Math.exp(-(d3 - 2.0) * 1.7) * Math.sin((d3 - 2.0) * 11); if (li2 > 0) { bx[0] = osc * 0.34; bx[1] = -osc * 0.34; by[2] = -osc * 0.22; by[3] = osc * 0.22; br[4] = 0.62 + 0.24 * T.sal((d3 - 1.9) / 0.8) * 1; }
      }
      while (bx.length < 12) { bx.push(0); by.push(0); br.push(0); }
      /* sombra de contacto y reflejo suave en la mesa de nácar */
      var ys = py(v ? -1.12 : -0.98), som = function (x, r, a) { c.save(); c.translate(x, ys + (e.i === 0 ? H * 0.055 : 0)); c.scale(1, 0.17); T.F(c, T.C(0, 0, r), T.rad(c, 0, 0, 0, r, ["rgba(60,66,130," + a + ")", "rgba(90,96,170,0)"])); c.restore(); };
      if (e.i > 0) for (i = 0; i < n; i++) if (br[i] > 0.02) som(px(bx[i]), br[i] * um * 1.7, 0.2 * T.clamp(1.3 - Math.abs(by[i] + 1) * 0.4)); if (ch > 0) som(W / 2, um * 2.7 * ch, 0.42);
      T.sombreador(c, "cromo-gotas", GOTAS, { bx: bx, by: by, br: br, n: n, kk: kk, charco: ch * (v ? 0.76 : u ? 0.62 : 0.94), hp: -0.72, asp: asp, esc: esc, yo: yo - 0.0, c1: C1, c2: C2, t: t }, 0, 0, W, H, v ? 1100 : 1000);

      var panel = function (x, y, w, h, r) { c.save(); c.shadowColor = "rgba(70,80,160,.25)"; c.shadowBlur = 30; c.shadowOffsetY = 10; T.F(c, T.R(x, y, w, h, r), "rgba(255,255,255,.42)"); c.restore(); T.S(c, T.R(x + 1.5, y + 1.5, w - 3, h - 3, r), T.lin(c, x, y, x + w, y + h, ["#ffffff", "rgba(255,255,255,.25)", "#ffffff"]), 3); };
      /* rótulos dentro del dibujo */
      if (e.i === 1) {
        /* el agarre: un hilo que se estira entre los dos y se corta */
        var X1 = px(-x), Y1 = py(alz * 0.98 - 0.02), X2 = px(x), Y2 = py(-alz * 0.98 - 0.02), D = Math.hypot(X2 - X1, Y2 - Y1), roto = lt < 2.15 ? T.clamp((lt - 1.42) / 0.25) : T.clamp((lt - 2.95) / 0.25), hay = lt < 2.15 ? T.clamp((lt - 0.85) / 0.2) : T.clamp((lt - 2.4) / 0.2); c.globalAlpha = T.sal(lt / 0.4); [[X1, Y1], [X2, Y2]].forEach(function (q) { T.texto(c, "Hg", q[0], q[1] + 0.27 * um + 2, 0.32 * um, FN, "#ffffff", 400); T.texto(c, "Hg", q[0], q[1] + 0.27 * um, 0.32 * um, FN, tinta, 400); }); c.globalAlpha = 1;
        if (hay > 0 && D > 1.24 * um) { var ux = (X2 - X1) / D, uy = (Y2 - Y1) / D, r1 = 0.6 * um, a0 = [X1 + ux * r1, Y1 + uy * r1], b0 = [X2 - ux * r1, Y2 - uy * r1], go = roto > 0 ? 0.5 * (1 - roto) : 0.5; c.lineCap = "round"; [[14, "rgba(255,255,255,.85)"], [7, "#5b6fd6"]].forEach(function (s) { c.setLineDash(roto ? [] : [1, 17]); T.L(c, [a0[0], a0[1], T.lerp(a0[0], b0[0], go), T.lerp(a0[1], b0[1], go)], s[1], s[0] * hay); T.L(c, [b0[0], b0[1], T.lerp(b0[0], a0[0], go), T.lerp(b0[1], a0[1], go)], s[1], s[0] * hay); }); c.setLineDash([]); if (roto > 0 && roto < 1) for (i = 0; i < 8; i++) { var w = i / 8 * T.TAU; T.L(c, [(a0[0] + b0[0]) / 2 + Math.cos(w) * 20 * (1 + roto * 2), (a0[1] + b0[1]) / 2 + Math.sin(w) * 20 * (1 + roto * 2), (a0[0] + b0[0]) / 2 + Math.cos(w) * 34 * (1 + roto * 2), (a0[1] + b0[1]) / 2 + Math.sin(w) * 34 * (1 + roto * 2)], "rgba(91,111,214," + (1 - roto) + ")", 6); } }
      }
      if (e.i === 2 || (e.i === 3 && d3 < 0.4)) {
        /* termómetro de vidrio: la gota roja no hace falta, el mercurio mismo sube */
        var ap = T.sal((d2 - 0.3) / 0.6) * (1 - T.clamp(d3 / 0.4)), tx = v ? 720 : u ? 775 : 1310, ty = v ? 330 : u ? 118 : 150, th = v ? 385 : u ? 262 : 400, tw = 46, gy = function (g) { return ty + th - 30 - (g + 50) / 90 * (th - 60); }, niv = gy(T.lerp(-39, 20, T.suave((d2 - 0.9) / 1.6)));
        c.save(); c.globalAlpha = ap; c.translate(0, (1 - ap) * 40); panel(tx - tw / 2, ty, tw, th + 20, tw / 2); c.save(); c.shadowColor = "rgba(70,80,160,.3)"; c.shadowBlur = 26; T.F(c, T.C(tx, ty + th + 24, 50), "rgba(255,255,255,.55)"); c.restore(); var cr = T.lin(c, tx - 40, 0, tx + 40, 0, ["#3d4877", "#5a6795", "#c9d4f6", "#56629a", "#39436f"]); T.F(c, T.C(tx, ty + th + 24, 36), T.rad(c, tx - 12, ty + th + 10, 2, 48, ["#ffffff", "#b9c6ee", "#4a5588", "#aab6e6"])); T.F(c, T.R(tx - 9, niv, 18, ty + th - niv + 6, 9), cr); T.S(c, T.C(tx, ty + th + 24, 49), "rgba(255,255,255,.95)", 3); T.F(c, T.R(tx - tw / 2 + 7, ty + 16, 7, th - 40, 4), "rgba(255,255,255,.75)");
        for (i = -40; i <= 40; i += 10) T.L(c, [tx - tw / 2 - 8, gy(i), tx - tw / 2 - (i % 20 ? 20 : 32), gy(i)], tinta, 3.4);
        var marca = function (g, s, col, on) { c.globalAlpha = ap * on; var q = v || u ? 36 : 40, dr = !v && !u, x = dr ? tx + tw / 2 + 50 : tx - tw / 2 - 54, y = gy(g); T.L(c, dr ? [tx + tw / 2 + 6, y, tx + tw / 2 + 38, y] : [tx - tw / 2 - 8, y, tx - tw / 2 - 40, y], col, 7); T.tipo(c, q, FN, 400); var w1 = c.measureText(s).width, w2 = c.measureText("C").width; if (!dr) x -= w1 + w2 + q * 0.5; T.texto(c, s, x, y, q, FN, tinta, 400, "left"); T.S(c, T.C(x + w1 + q * 0.24, y - q * 0.26, q * 0.12), tinta, 4); T.texto(c, "C", x + w1 + q * 0.46, y, q, FN, tinta, 400, "left"); }; marca(20, "20", "#5b6fd6", T.clamp((d2 - 2.1) / 0.3)); marca(-39, "-39", "#5b6fd6", T.clamp((d2 - 0.6) / 0.3)); c.globalAlpha = ap * T.clamp((d2 - 0.8) / 0.3); T.texto(c, "se congela", v || u ? tx - tw / 2 - 54 : tx + tw / 2 + 50, gy(-39) + 42, 28, FN, "#3a4382", 400, v || u ? "right" : "left"); c.restore();
      }

      /* título inflado de cromo */
      if (e.i === 0) {
        var o = { x: W / 2, y: v ? 520 : u ? 330 : 320, w: W * 0.88, h: v ? 560 : u ? 420 : 380, max: v ? 104 : u ? 94 : 116, fuente: FN, peso: 400, inter: 1.3 }, pas0 = 0;
        o.letra = function (q, s, x, y, i, tam, aw) {
          var kq = T.rebote((lt - 0.05 - i * 0.025) / 0.45); if (kq <= 0) return; q.save(); q.translate(x + aw / 2, y); q.scale(kq, kq); q.textAlign = "center"; q.lineJoin = "round";
          if (pas0 === 0) { q.shadowColor = "rgba(70,80,180,.45)"; q.shadowBlur = 26 * e.px; q.shadowOffsetY = 14 * e.px; q.strokeStyle = "#20265c"; q.lineWidth = tam * 0.17; q.strokeText(s, 0, 0); }
          else { var ol = Math.sin(x * 0.011 + t * 2.1) * 0.075, g = q.createLinearGradient(0, -tam * 0.46, 0, tam * 0.46), z = 0.54 + ol; [[0, "#ffffff"], [z - 0.3, "#dfe9ff"], [z - 0.14, az], [z - 0.02, "#3b4aa8"], [z + 0.01, "#2a2f78"], [z + 0.05, "#efc9ff"], [z + 0.2, li], [1, "#ffffff"]].forEach(function (p) { g.addColorStop(T.clamp(p[0]), p[1]); }); q.strokeStyle = g; q.fillStyle = g; q.lineWidth = tam * 0.075; q.strokeText(s, 0, 0); q.fillText(s, 0, 0); q.translate(0, -tam * 0.012); q.strokeStyle = "rgba(255,255,255,.8)"; q.lineWidth = tam * 0.014; q.strokeText(s, 0, 0); }
          q.restore();
        };
        T.frase(c, e.titulo, o); pas0 = 1; T.frase(c, e.titulo, o);
        return;
      }
      T.frase(c, e.titulo, { x: W / 2, y: v ? 190 : u ? 62 : 62, w: W * 0.88, h: v ? 120 : u ? 80 : 56, max: v ? 42 : u ? 32 : 38, fuente: FN, peso: 400, inter: 1.3, color: tinta });
      /* leyenda: letras de mercurio que caen y se aplastan en el renglón */
      var ol = { x: W / 2, y: v ? 1262 : u ? 784 : 796, w: W * (v || u ? 0.88 : 0.86), h: v ? 240 : u ? 160 : 150, max: v ? 62 : u ? 50 : 60, fuente: FN, peso: 400, inter: 1.32 }, bb = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, ol)); ol.letra = function (q, s, x, y, i, tam, aw) { var kq = T.clamp((lt - 0.05 - i * 0.02) / 0.35); if (kq <= 0) return; var ap2 = Math.sin(kq * Math.PI) * 0.35; q.save(); q.translate(x + aw / 2, y - (1 - T.sal(kq)) * 46); q.scale(1 + ap2, 1 - ap2); q.globalAlpha = Math.min(1, kq * 2); q.textAlign = "center"; q.lineJoin = "round"; q.strokeStyle = "rgba(255,255,255,.75)"; q.lineWidth = 9; q.strokeText(s, 0, 0); q.fillStyle = tinta; q.fillText(s, 0, 0); q.restore(); }; T.frase(c, e.txt, ol);
    }
  });
})();
