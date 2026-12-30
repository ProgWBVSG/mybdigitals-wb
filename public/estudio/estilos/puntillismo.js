/* Puntillismo · ¿Cómo sale un color de dos? */
(function () {
  var T = MybMotor.T, FN = "Playfair Display", ESC = 0.6;
  /* cada punto elige un color puro; el ojo hace la mezcla. Los puntos viven en la tela, así la cámara puede acercarse */
  var PUNTOS = [
    "uniform sampler2D S;uniform float z,zoom;uniform vec2 C,D;uniform vec4 A,B;uniform vec3 rojo;",
    "float mejor;vec3 tono;vec2 rel;float azul;",
    "vec3 puro(vec3 o,vec2 h){vec3 v=o+(vec3(hash(h+1.7),hash(h+5.3),hash(h+8.9))-.5)*.62;float nar=step(.62,o.r)*step(.2,o.g)*step(o.g,.72)*step(o.b,.40)*step(o.b+.25,o.r);",
    " if(nar>.5){float a=hash(h+2.2);float p=clamp((.86-o.g)*1.3,.14,.95);if(o.r<.8&&a>.86)return vec3(.42,.20,.48);return a<p?rojo:(hash(h+4.)>.86?vec3(1.,.60,.12):vec3(1.,.80,.15));}",
    " vec3 m=vec3(.93,.89,.78);float d=9.,e;",
    " vec3 P[11];P[0]=vec3(.96,.92,.80);P[1]=vec3(.98,.80,.24);P[2]=vec3(.94,.50,.14);P[3]=vec3(.86,.22,.20);P[4]=vec3(.93,.66,.62);P[5]=vec3(.42,.64,.26);P[6]=vec3(.10,.42,.32);P[7]=vec3(.42,.68,.86);P[8]=vec3(.18,.36,.72);P[9]=vec3(.16,.16,.42);P[10]=vec3(.50,.34,.62);",
    " for(int i=0;i<11;i++){vec3 r=(v-P[i])*vec3(1.,1.15,.85);e=dot(r,r);if(e<d){d=e;m=P[i];}}return mix(m,o,.12);}",
    "void capa(vec2 m,float g,float s,float rad,float pase){vec2 c=floor(m/g);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 h=c+vec2(i,j)+s*41.;vec2 o=(c+vec2(i,j)+.5+(vec2(hash(h),hash(h+3.1))-.5)*.82)*g;float r=g*rad*(.72+.5*hash(h+6.));vec2 q=m-o;q+=(vec2(noise(q*3./g+h),noise(q*3./g-h))-.5)*r*.35;float l=length(q)/r;if(l>1.)continue;float p=hash(h+11.)+pase;if(p<mejor)continue;",
    "  vec3 k;if(pase>2.){vec4 X=pase>3.?B:A;vec2 a=abs(o-X.xy)-X.zw;if(max(a.x,a.y)>(hash(h+15.)-.5)*9.)continue;float n=hash(h+19.);k=n<.62?vec3(.975,.945,.86):n<.78?vec3(.98,.88,.62):n<.9?vec3(.95,.80,.76):vec3(.76,.86,.93);}",
    "  else{vec2 uv=o/D+.5;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)continue;k=puro(textureLod(S,uv,1.).rgb,h);}",
    "  mejor=p;tono=k;rel=q/r;}}",
    "vec4 pinta(vec2 p){vec2 q=p/z,m=C+(q-R/z*.5)/zoom;mejor=0.;tono=vec3(0.);rel=vec2(0.);azul=0.;",
    " vec2 u=m*1.6;float tr=(.5+.5*sin(u.x*3.14159))*(.5+.5*sin(u.y*3.14159+3.14159*step(1.,mod(u.x,2.))));vec3 tela=vec3(.85,.78,.61)*(.80+.28*tr)*(.95+.1*noise(m*.7));",
    " vec3 base=mix(tela,textureLod(S,m/D+.5,3.).rgb,.30);",
    " capa(m,8.2,1.,.56,0.);capa(m+3.,8.2,2.,.54,.1);capa(m+6.,7.4,3.,.50,.2);capa(m+1.,6.,4.,.46,.3);",
    " if(A.z>0.){vec2 a=abs(q-A.xy)-A.zw;if(max(a.x,a.y)<12.){capa(q,7.,7.,.72,2.05);capa(q+3.,7.,8.,.70,2.3);capa(q+5.,5.,9.,.6,2.5);}}",
    " if(B.z>0.){vec2 a=abs(q-B.xy)-B.zw;if(max(a.x,a.y)<12.){capa(q,7.,7.,.72,3.1);capa(q+3.,7.,8.,.70,3.4);capa(q+5.,5.,9.,.6,3.6);}}",
    " if(mejor<=0.)return vec4(base,1.);float l=length(rel),luz=dot(rel,normalize(vec2(-.6,.8)));vec3 o=tono*(1.+luz*.16-smoothstep(.72,1.,l)*.16);o+=smoothstep(.30,.0,length(rel-vec2(-.32,.40)))*.12;",
    " float s=max(1.,zoom*.5);o*=1.+(noise(m*vec2(5.,1.4)+tono.rg*30.)-.5)*.16*smoothstep(1.5,5.,zoom);return vec4(o,1.);}"
  ].join("\n");

  function lagrima(l, a) { return function (k) { k.moveTo(0, 0); k.bezierCurveTo(a, -l * 0.3, a * 0.6, -l * 0.85, 0, -l); k.bezierCurveTo(-a * 0.6, -l * 0.85, -a, -l * 0.3, 0, 0); }; }
  function naranja(k, x, y, r, hoja) {
    T.F(k, T.E(x + r * 0.35, y + r * 0.86, r * 1.25, r * 0.26), "rgba(58,52,120,.62)");
    T.F(k, T.C(x, y, r), T.rad(k, x - r * 0.36, y - r * 0.42, r * 0.05, r * 1.5, ["#ffcf4a", "#fbab30", "#f07f22", "#d8481f", "#a52a2c"]));
    k.save(); k.beginPath(); T.C(x, y, r)(k); k.clip(); T.F(k, T.E(x + r * 0.42, y + r * 0.62, r * 0.55, r * 0.3, -0.6), "rgba(110,60,120,.42)"); T.F(k, T.E(x - r * 0.38, y - r * 0.46, r * 0.2, r * 0.13, -0.6), "#fff0b0"); k.restore();
    T.F(k, T.E(x + r * 0.05, y - r * 0.86, r * 0.09, r * 0.05), "#2f6a3a");
    if (hoja) { k.save(); k.translate(x + r * 0.05, y - r * 0.88); k.rotate(hoja); T.F(k, lagrima(r * 0.95, r * 0.42), "#3f8a3f"); T.F(k, lagrima(r * 0.8, r * 0.16), "#8fc04a"); k.restore(); }
  }
  /* el cuadro: bodegón en la orilla, con marco de puntos */
  function cuadro(k, W, H, m) {
    var hz = H * m.hz, i, x, y;
    k.fillStyle = T.lin(k, 0, 0, 0, hz, ["#7fb2dc", "#a9cfe4", "#f2d9b4"]); k.fillRect(0, 0, W, hz + 4);
    [[0.18, 0.3, 150], [0.62, 0.2, 190], [0.9, 0.42, 130]].forEach(function (n) { for (i = 0; i < 6; i++) T.F(k, T.E(W * n[0] + (i - 2.5) * n[2] * 0.36, hz * n[1] + Math.sin(i * 2) * 12, n[2] * 0.36, n[2] * 0.17), i % 2 ? "#f7ead0" : "#f3cfc0"); });
    k.fillStyle = "#6f9a5a"; k.fillRect(0, hz - 26, W, 40); for (i = 0; i < 26; i++) { x = (i + T.azar(i) * 0.7) / 25 * W; y = 26 + T.azar(i + 4) * 58; T.F(k, T.E(x, hz - 16 - y * 0.42, 24 + T.azar(i) * 26, y * 0.72), ["#2f6f4a", "#4f8f4a", "#275a5a", "#86a84a"][i % 4]); T.F(k, T.E(x - 9, hz - 24 - y * 0.6, 13, y * 0.3), "#a9c45a"); }
    /* río con reflejos y un velero */
    var or = H * m.mesa; k.fillStyle = T.lin(k, 0, hz, 0, or, ["#8fc0dc", "#4f86c6", "#3a62aa"]); k.fillRect(0, hz + 8, W, or - hz); for (i = 0; i < 26; i++) T.F(k, T.E(T.azar(i) * W, hz + 12 + T.azar(i) * 26, 26, 14), "rgba(47,100,80,.55)"); for (i = 0; i < 60; i++) { x = T.azar(i + 9) * W; y = hz + 18 + T.azar(i + 70) * (or - hz - 24); T.F(k, T.E(x, y, 26 + T.azar(i) * 46, 3.2), i % 3 ? "#cfe4ea" : "#f7d99a"); }
    x = W * m.vela; y = hz + (or - hz) * 0.34; T.F(k, T.P([x - 4, y - 6, x - 4, y - 120, x - 62, y - 10]), "#fdf6e2"); T.F(k, T.P([x + 4, y - 8, x + 4, y - 104, x + 48, y - 12]), "#f3cfae"); T.F(k, T.P([x - 66, y - 2, x + 56, y - 2, x + 38, y + 16, x - 48, y + 16]), "#a5372c"); T.F(k, T.E(x, y + 40, 40, 20), "rgba(250,240,220,.6)");
    /* mesa con mantel */
    T.F(k, T.P([0, or + 16, W * 0.3, or, W, or + 10, W, H, 0, H]), T.lin(k, 0, or, 0, H, ["#f4e9d2", "#e9dcc6", "#b9b4cf"])); for (i = 0; i < 9; i++) { x = i / 8 * W; T.L(k, [x, or + 14, x - 20, or + 130, x + 14, H], i % 2 ? "rgba(110,120,185,.38)" : "rgba(255,250,235,.8)", 16); } T.L(k, [0, or + 16, W * 0.3, or, W, or + 10], "#fffaf0", 8); T.L(k, [0, or + 62, W * 0.4, or + 46, W, or + 58], "#c4453a", 9);
    var s = m.s, X = m.x, Y = m.y;
    /* botella, canasto, copa */
    k.save(); k.translate(X + 330 * s, Y + 70 * s); k.scale(s, s); T.F(k, T.E(40, 34, 100, 20), "rgba(58,52,120,.55)"); T.F(k, function (q) { q.moveTo(-50, 30); q.lineTo(-50, -150); q.quadraticCurveTo(-48, -205, -20, -230); q.lineTo(-18, -330); q.lineTo(18, -330); q.lineTo(20, -230); q.quadraticCurveTo(48, -205, 50, -150); q.lineTo(50, 30); q.closePath(); }, T.lin(k, -50, 0, 50, 0, ["#2a6a4a", "#5fa04a", "#1f4f4a", "#173a4a"])); T.F(k, T.R(-22, -346, 44, 30, 4), "#a5372c"); T.F(k, T.R(-44, -120, 88, 88, 3), "#f4e6bc"); T.F(k, T.R(-34, -200, 9, 190, 4), "#d9efc0"); k.restore();
    k.save(); k.translate(X - 330 * s, Y + 60 * s); k.scale(s, s); T.F(k, T.E(30, 42, 170, 26), "rgba(58,52,120,.5)"); naranja(k, -62, -78, 66); naranja(k, 58, -84, 70, -0.8); naranja(k, 0, -132, 62, 0.9); T.F(k, function (q) { q.moveTo(-150, -58); q.lineTo(150, -58); q.quadraticCurveTo(140, 40, 90, 44); q.lineTo(-90, 44); q.quadraticCurveTo(-140, 40, -150, -58); }, T.lin(k, -150, 0, 150, 0, ["#d9a24a", "#c07f38", "#7a4a4a"])); for (i = -4; i < 5; i++) { T.L(k, [i * 32, -54, i * 28, 0, i * 20, 42], "#8a5230", 6); if (i < 0) T.L(k, [-146, -40 + (i + 4) * 24, 0, -26 + (i + 4) * 24, 146, -40 + (i + 4) * 24], "#f0c878", 6); } k.restore();
    naranja(k, X + 176 * s, Y + 62 * s, 74 * s, 0.6);
    /* media naranja cortada */
    k.save(); k.translate(X - 150 * s, Y + 96 * s); k.scale(s, s * 0.82); T.F(k, T.E(12, 26, 92, 70), "rgba(58,52,120,.5)"); T.F(k, T.C(0, 0, 80), "#e06a1c"); T.F(k, T.C(0, -2, 71), "#fff0c4"); for (i = 0; i < 9; i++) { k.save(); k.rotate(i * T.TAU / 9 + 0.2); T.F(k, function (q) { q.moveTo(0, -8); q.lineTo(20, -52); q.quadraticCurveTo(0, -68, -20, -52); q.closePath(); }, i % 2 ? "#f79a2a" : "#fbb238"); k.restore(); } k.restore();
    naranja(k, X, Y, 132 * s, -0.75);
    /* marco */
    k.lineWidth = 46; k.strokeStyle = "#2a2f6b"; k.strokeRect(0, 0, W, H); k.lineWidth = 7; k.strokeStyle = "#f08a24"; k.strokeRect(28, 28, W - 56, H - 56);
  }

  MybMotor.registrar("puntillismo", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var t = e.t, H = !e.vertical && !e.cuadrado, W = e.W, m = H ? { hz: 0.3, mesa: 0.52, vela: 0.8, x: 800, y: 500, s: 1.12 } : e.vertical ? { hz: 0.31, mesa: 0.49, vela: 0.76, x: 450, y: 930, s: 1.02 } : { hz: 0.33, mesa: 0.5, vela: 0.78, x: 450, y: 520, s: 0.82 };
      var S = T.hacer("puntillismo-cuadro", W * ESC, e.H * ESC, function (k) { k.scale(ESC, ESC); k.lineCap = "round"; cuadro(k, W, e.H, m); });
      /* cámara: del cuadro a los puntos, y de vuelta */
      var ent = T.suave(e.kl(1, 1.5)), sale = T.suave(e.kl(2, 3.1, 0.15)), todo = T.suave(e.kl(3, 1.7, 0.1)), ZM = e.vertical ? 13 : 13.5, ZN = H ? 2.15 : e.vertical ? 2 : 2.1;
      var lz = Math.log(1.0 + 0.03 * Math.sin(t * 0.5)); if (e.i === 1) lz = T.lerp(0, Math.log(ZM), ent) - 0.05 * Math.max(0, e.lt - 1.5) * 0.5; else if (e.i === 2) lz = T.lerp(Math.log(ZM) - 0.058, Math.log(ZN), sale); else if (e.i === 3) lz = T.lerp(Math.log(ZN), 0.012 + 0.01 * Math.sin(t * 0.7), todo);
      var zoom = Math.max(1, Math.exp(lz)), fx = m.x + 26 * m.s, fy = m.y + 8 * m.s, q = T.clamp((zoom - 1) / (ZN - 1)); if (e.i === 0) q = 0; q = 1 - Math.pow(1 - q, 2);
      var vis = function (a, L) { return T.clamp(a, L / 2 / zoom, L - L / 2 / zoom); }, dz = T.clamp((zoom - 1.6) / 3), des = e.vertical ? -60 / zoom : e.cuadrado ? 40 / zoom : 40 / zoom;
      var X = vis(T.lerp(W / 2, fx + dz * Math.sin(t * 0.35) * 5, q), W), Y = vis(T.lerp(e.H / 2, fy + des * dz + dz * Math.cos(t * 0.3) * 4, q), e.H);

      /* letra: índigo hecho de puntos apretados sobre un claro de puntos */
      var o = e.i === 0 ? (H ? { x: 800, y: 166, w: 1240, h: 170, max: 122, inter: 1.06 } : e.vertical ? { x: 450, y: 290, w: 740, h: 280, max: 124, inter: 1.08 } : { x: 450, y: 160, w: 770, h: 190, max: 96, inter: 1.06 }) : (H ? { x: 800, y: 798, w: 1300, h: 110, max: 88 } : e.vertical ? { x: 450, y: 1270, w: 720, h: 210, max: 92, inter: 1.08 } : { x: 450, y: 790, w: 770, h: 140, max: 70, inter: 1.06 });
      o.fuente = FN; o.italica = true; o.peso = 700; var txt = e.i ? e.txt : e.titulo, b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), ka = e.i ? e.k(e.i, 0.5, 0.05) : 1, caja = function (b, k, mx, my) { return [b.x + b.w / 2, e.H - (b.y + b.h / 2), (b.w / 2 + mx) * k, b.h / 2 + my]; }, A = caja(b, ka, 34, e.i ? 14 : 12), B = [0, 0, 0, 0], ot, bt;
      if (e.i) { ot = { x: e.zTitulo.x, y: H ? 82 : e.vertical ? 190 : 80, w: H ? 1200 : 720, h: 60, max: 50, fuente: FN, italica: true, peso: 700 }; bt = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); B = caja(bt, e.k(1, 0.5), 26, 9); }
      if (!T.sombreador(c, "puntillismo", PUNTOS, { S: S, z: e.px, zoom: zoom, C: [X - W / 2, -(Y - e.H / 2)], D: [W, e.H], A: A, B: B, rojo: T.rgb(e.ac("#e0332c")).map(function (v) { return v / 255; }) }, 0, 0, W, e.H, 1600)) c.drawImage(S, 0, 0, W, e.H);

      var pat = T.hacer("puntillismo-tinta", 260, 260, function (k, w) { k.fillStyle = "#232860"; k.fillRect(0, 0, w, w); for (var i = 0; i < 1900; i++) T.F(k, T.C(T.azar(i) * w, T.azar(i + 900) * w, 1.6 + T.azar(i + 5) * 1.5), ["#2f3b8c", "#1b1d4a", "#5a3a86", "#3a5fae", "#2a2f6b", "#1b1d4a"][i % 6]); });
      function letra(s, o, v) { c.save(); var p = c.createPattern(pat, "repeat"); T.frase(c, s, Object.assign({}, o, { color: p, letra: function (q, l, x, y, n) { var a = T.clamp(v * (s.length + 6) / 6 - n / 6); if (a <= 0) return; q.globalAlpha = a; q.strokeStyle = "#232860"; q.lineWidth = 1.6; q.strokeText(l, x, y); q.fillText(l, x, y); } })); c.restore(); }
      letra(txt, o, e.i ? e.kl(e.i, 0.7, 0.2) : e.kl(0, 0.8, 0.1)); if (e.i) letra(e.titulo, ot, e.kl(1, 0.4, 0.2));
    }
  });
})();
