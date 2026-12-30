/* Dibujo con letras · ¿Cómo dibuja una compu con letras? La rosca se calcula en chico y cada punto elige su signo. */
(function () {
  var T = MybMotor.T, FN = "IBM Plex Mono", RAMPA = " .:-=+*#%@";

  /* 1ª pasada: la rosca, un píxel por letra. rojo = luz, verde = color, azul = cuerpo */
  var ROSCA = "uniform float gi,gj,asp;uniform vec3 pos;uniform vec3 luz;float so(vec3 p){vec2 q=vec2(length(p.xz)-1.,p.y);return length(q)-.46;}mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}\n" +
    "vec4 pinta(vec2 p){vec2 u=(p-pos.xy)*vec2(asp,1.)/pos.z;vec3 o=vec3(u*1.62,4.),d=normalize(vec3(-u*.12,-1.));float t0=2.;vec3 q;float h=1.;mat2 A=r(gi),B=r(gj);for(int i=0;i<44;i++){q=o+d*t0;q.yz=A*q.yz;q.xy=B*q.xy;h=so(q);t0+=h*.92;if(h<.002||t0>6.)break;}if(h>.01)return vec4(0.,0.,0.,1.);" +
    "vec2 e=vec2(.002,0.);vec3 n=normalize(vec3(so(q+e.xyy)-so(q-e.xyy),so(q+e.yxy)-so(q-e.yxy),so(q+e.yyx)-so(q-e.yyx)));vec3 l=normalize(luz);l.yz=A*l.yz;l.xy=B*l.xy;vec3 v=vec3(0.,0.,1.);v.yz=A*v.yz;v.xy=B*v.xy;float k=max(dot(n,l),0.);float s=pow(max(dot(reflect(-l,n),v),0.),14.);float L=.1+.74*k+.35*s;float an=atan(q.z,q.x)/6.2832+.5,am=atan(q.y,length(q.xz)-1.)/6.2832+.5;return vec4(clamp(L,.06,1.),fract(an+am*.35),1.,1.);}";

  /* 2ª pasada: por cada casillero, número, signo o signo a color */
  var LETRAS = "uniform sampler2D ro,at,mt;uniform vec2 N;uniform float bar,cual,tin,k0,dur;uniform vec3 c1,c2,c3;vec4 gl(float n,vec2 f,float fila){vec2 a=vec2((n+f.x)/10.,(fila+f.y)/3.);return textureLod(at,a,0.);}\n" +
    "vec3 arco(float h){h=fract(h)*3.;return h<1.?mix(c1,c2,h):h<2.?mix(c2,c3,h-1.):mix(c3,c1,h-2.);}\n" +
    "vec4 pinta(vec2 p){vec2 v=p/R,g=v*N,i=floor(g),f=fract(g);vec4 r=texelFetch(ro,ivec2(i),0);vec3 c=vec3(.012,.016,.032);float L=r.r;float n=clamp(floor(L*9.99),0.,9.);float w=hash(i+3.);" +
    "float ll=floor(mod(i.y+t*(3.+5.*hash(vec2(i.x,1.))),N.y));float fo=step(.9,hash(vec2(i.x,floor(i.y*.5)+floor(t*.7))));float q=floor(hash(i+floor(t*2.+w*4.))*3.)+1.;c+=gl(q,f,0.).a*vec3(.09,.13,.24)*(.55+fo);" +
    "if(r.b>.5){bool hecho=v.y>bar;float a;vec3 col;if(cual<.5||!hecho){a=gl(n,f,1.).a;col=mix(vec3(.2,.34,.42),vec3(.95,1.,.95),L);}else{a=gl(n,f,0.).a;col=mix(vec3(.55,.75,.72),vec3(1.),L);}vec3 z=arco(r.g+t*.12+i.y*.004)*(.42+.85*L);col=mix(col,z,tin);c=vec3(.012,.016,.032)+col*.09*(.4+L)+a*col*1.12;}" +
    "float b=(v.y-bar)*N.y;if(cual>.5&&bar>-.05&&bar<1.05){c+=c1*(smoothstep(1.4,0.,abs(b))*.55+smoothstep(6.,0.,abs(b))*.1)*r.b+c1*smoothstep(.25,0.,abs(b))*.35;}" +
    "vec4 m=textureLod(mt,v,0.);if(m.a>.02){float h=v.x*1.1-v.y*.5+t*.1;vec3 z=arco(h);float k=floor(hash(i+floor(t*5.+w*9.))*4.)+6.;float a=gl(k,f,0.).a;vec3 q2=mix(z,vec3(1.),.25)*(.76+.5*a);c=mix(c,q2,m.a);}" +
    "c*=.93+.07*cos(p.y*3.1416);c*=1.-.35*pow(length(v*2.-1.)*.7,3.);return vec4(c,1.);}";

  MybMotor.registrar("ascii", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, W = e.W, H = e.H, rosa = e.ac("#ff5fd2"), CE = "#5ff0ff", BL = "#e8ffe8", AM = "#ffe45f", lt = e.lt, t = e.t, d2 = e.desde(2), d3 = e.desde(3), i, j;
      var cw = v ? 15.6 : 17, ch = v ? 25 : 27, NX = Math.round(W / cw), NY = Math.round(H / ch), f3 = function (h) { return T.rgb(h).map(function (z) { return z / 255; }); };
      /* hoja de signos: fila 0 símbolos, fila 1 números */
      T.tipo(c, 40, FN, 700); var fir = Math.round(c.measureText("mÑ@").width * 10), at = T.hacer("ascii-signos" + fir, 10 * 52, 3 * 84, function (k) { k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = "#fff"; for (var i = 0; i < 10; i++) { k.font = '700 72px "' + FN + '"'; k.fillText(RAMPA[i], i * 52 + 26, 84 * 2 + 44); k.font = '700 66px "' + FN + '"'; k.fillText(String(i), i * 52 + 26, 84 + 44); } });
      /* dónde está la rosca */
      var ini = T.suave(e.desde(1) / 0.7), fin = T.suave(d3 / 0.8), D = v ? { x: 450, y: 625, r: 285 } : u ? { x: 280, y: 390, r: 190 } : { x: 490, y: 392, r: 226 }, C0 = v ? { x: 450, y: 1110, r: 340 } : u ? { x: 450, y: 730, r: 250 } : { x: 800, y: 850, r: 390 }, D3 = v ? { x: 450, y: 660, r: 325 } : u ? { x: 450, y: 398, r: 215 } : { x: 800, y: 398, r: 232 }, P = {};
      ["x", "y", "r"].forEach(function (k) { P[k] = T.lerp(T.lerp(C0[k], D[k], ini), D3[k], fin); });
      var ro = T.tela("ascii-rosca", NX, NY), gr = 0.55 + t * 0.55 + Math.max(0, d3) * 0.55, sol = e.i === 1 ? T.lerp(-1.1, 0.35, T.suave((lt - 0.4) / 2.6)) : 0.35;
      T.sombreador(ro.getContext("2d"), "ascii-rosca", ROSCA, { gi: 1.02 + 0.34 * Math.sin(gr * 1.1), gj: 0.62 * Math.sin(gr * 0.83 + 0.6), asp: cw / ch, pos: [P.x / W * NX, (1 - P.y / H) * NY, P.r / H * NY], luz: [-1.2 + sol, 1.1, 1.3] }, 0, 0, NX, NY);
      /* la fila de letras no es cuadrada: se corrige en ancho */
      ro.vivo = true;
      var mt = T.tela("ascii-texto", Math.round(W * Math.min(1, e.px)), Math.round(H * Math.min(1, e.px))), q = mt.getContext("2d"); q.setTransform(mt.width / W, 0, 0, mt.height / H, 0, 0);
      if (e.i === 0) { var z0 = { x: W / 2, y: v ? 430 : u ? 220 : 225, w: W * (v ? 0.88 : 0.84), h: v ? 520 : u ? 320 : 290, max: v ? 124 : 126, fuente: FN, peso: 700, inter: 1.08, color: "#fff", escribir: (lt - 0.05) / 1.05 }; T.frase(q, e.titulo, z0); }
      mt.vivo = true; var bar = d2 < 0 ? 1.2 : 1 - T.clamp((d2 - 0.35) / 2.3) * 1.05;
      if (e.i === 0) bar = -0.2;
      T.sombreador(c, "ascii", LETRAS, { ro: ro, at: at, mt: mt, N: [NX, NY], bar: bar, cual: e.i === 1 ? 0 : 1, tin: e.i === 0 ? 0.85 * (1 - 0) : fin, c1: f3(rosa), c2: f3(CE), c3: f3(AM), t: t }, 0, 0, W, H, 1700);
      if (e.i === 0) return;

      /* título: renglón de arriba, como comentario */
      var tz = { x: W / 2, y: v ? 186 : u ? 56 : 58, w: W * (v ? 0.86 : 0.92), h: v ? 110 : u ? 76 : 50, max: v ? 44 : u ? 34 : 40, fuente: FN, peso: 700, color: CE }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, tz)); c.fillStyle = "rgba(5,6,10,.9)"; c.fillRect(b.x - 18, b.y - 6, b.w + 36, b.h + 12); T.frase(c, e.titulo, tz);
      c.strokeStyle = T.alfa(CE, 0.5); c.lineWidth = 3; c.setLineDash([12, 9]); c.beginPath(); c.moveTo(b.x - 18, b.y + b.h + 8); c.lineTo(b.x + b.w + 18, b.y + b.h + 8); c.stroke(); c.setLineDash([]);

      /* lámpara que ilumina, hecha con signos */
      var mono = function (s, x, y, tam, col, al) { T.texto(c, s, x, y, tam, FN, col, 700, al); };
      if (e.i === 1) {
        var a1 = T.clamp(lt / 0.3), lx = P.x - P.r * (v ? 1.18 : u ? 1.12 : 1.5) + (sol + 1.1) * P.r * 0.12, ly = P.y - P.r * (v ? 1.05 : 1.08), dx = P.x - P.r * 0.25 - lx, dy = P.y - P.r * 0.25 - ly, L = Math.hypot(dx, dy); c.globalAlpha = a1;
        ["\\ | /", "- @ -", "/ | \\"].forEach(function (s, i) { mono(s, lx, ly + (i - 1) * 32, 38, AM); });
        for (j = 0; j < 3; j++) for (i = 0; i < 5; i++) { var k = ((i + t * 3) % 5) / 5, r0 = 70 + k * (L - 130), an = Math.atan2(dy, dx) + (j - 1) * 0.24; if (r0 > 60) mono("*", lx + Math.cos(an) * r0, ly + Math.sin(an) * r0, 26, T.alfa(AM, Math.sin(k * Math.PI))); } c.globalAlpha = 1;
      }
      /* a la derecha (o abajo): la tabla número → signo */
      if (e.i < 3 || fin < 1) {
        var ap = T.sal((e.desde(1) - 0.25) / 0.5) * (1 - fin), n = 10, tx = v ? 72 : u ? 560 : 900, ty = v ? 985 : u ? 160 : 150, fw = v ? 75.6 : u ? 0 : 0, fh = u ? 44 : 47, act = bar < 1.1 ? Math.floor(T.clamp((d2 - 0.35) / 2.3) * 10) : -1, cu = d2 > 0, an2 = v ? 756 : u ? 300 : 600;
        c.globalAlpha = ap;
        if (!v) {
          for (i = 0; i < n; i++) {
            var y = ty + i * fh + fh / 2, on = cu && i <= act, ya = cu && i === act, lum = 0.14 + 0.86 * i / 9; if (ya) { c.fillStyle = T.alfa(rosa, 0.3); c.fillRect(tx - 12, y - fh / 2 + 2, an2 + 24, fh - 4); }
            mono(String(i), tx + 16, y, 38, T.mezcla("#46616c", BL, lum)); c.fillStyle = T.mezcla("#0a0d14", BL, lum); var bw = u ? 60 : 96, sg = 8; c.fillRect(tx + 50, y - 13, bw, 26); c.strokeStyle = "rgba(232,255,232,.35)"; c.lineWidth = 2; c.strokeRect(tx + 50, y - 13, bw, 26);
            if (cu) { mono(">", tx + 50 + bw + 34, y, 32, T.alfa(CE, on ? 1 : 0.25)); if (on) { mono(i ? RAMPA[i] : "·", tx + 50 + bw + 80, y, 42, i ? (ya ? "#ffffff" : rosa) : "rgba(0,0,0,0)"); if (!i) mono("vacío", tx + 50 + bw + (u ? 112 : 124), y, 28, rosa); else if (!u) { var rr = ""; for (j = 0; j < 9; j++) rr += RAMPA[i]; mono(rr, tx + 50 + bw + 128, y, 40, T.mezcla("#46616c", BL, lum), "left"); } } }
            else if (!u) { var nn = ""; for (j = 0; j < Math.round((i + 1) * 1.2 * T.clamp((lt - 0.5 - i * 0.08) / 0.5)); j++) nn += i; mono(nn, tx + 176, y, 38, T.mezcla("#46616c", BL, lum), "left"); }
          }
        } else for (i = 0; i < n; i++) { var x = tx + i * fw + fw / 2; on = cu && i <= act; ya = cu && i === act; lum = 0.14 + 0.86 * i / 9; if (ya) { c.fillStyle = T.alfa(rosa, 0.3); c.fillRect(x - fw / 2 + 2, ty - 8, fw - 4, 176); } mono(String(i), x, ty + 24, 44, T.mezcla("#46616c", BL, lum)); c.fillStyle = T.mezcla("#0a0d14", BL, lum); c.fillRect(x - 27, ty + 54, 54, 34); c.strokeStyle = "rgba(232,255,232,.35)"; c.lineWidth = 2; c.strokeRect(x - 27, ty + 54, 54, 34); if (on && i) mono(RAMPA[i], x, ty + 130, 58, ya ? "#ffffff" : rosa); }
        c.globalAlpha = 1;
      }
      /* leyenda que ondula, letra por letra */
      var op = { x: W / 2, y: v ? 1290 : u ? 786 : 792, w: W * (v ? 0.88 : u ? 0.92 : 0.88), h: v ? 220 : u ? 150 : 140, max: v ? 72 : u ? 58 : 70, fuente: FN, peso: 700, inter: 1.2 }, cj = T.frase(c, e.txt, Object.assign({ sinDibujar: true }, op)), dk = c.createLinearGradient(0, cj.y - 50, 0, cj.y); dk.addColorStop(0, "rgba(5,6,10,0)"); dk.addColorStop(1, "rgba(5,6,10,.88)"); c.fillStyle = dk; c.fillRect(0, cj.y - 50, W, H - cj.y + 50);
      op.escribir = (lt - 0.05) / (0.25 + e.txt.length * 0.022); var onda = e.i === 3 ? 13 : 5;
      op.letra = function (k, s, x, y, n, tam) { var yy = y + Math.sin(t * 4.2 - n * 0.42) * onda, h = ((n * 0.035 - t * 0.25) % 1 + 1) % 1, col = h < 0.33 ? T.mezcla(rosa, CE, h * 3) : h < 0.66 ? T.mezcla(CE, AM, h * 3 - 1) : T.mezcla(AM, rosa, h * 3 - 2); k.fillStyle = T.mezcla("#05060a", col, 0.5); k.fillText(s, x + 4, yy + 5); k.fillStyle = e.i === 3 ? T.mezcla(col, "#ffffff", 0.25) : BL; k.fillText(s, x, yy); };
      T.frase(c, e.txt, op);
    }
  });
})();
