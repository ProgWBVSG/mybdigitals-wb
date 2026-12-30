/* Óleo de noche · ¿Por qué titilan las estrellas? */
(function () {
  var T = MybMotor.T, FN = "Playfair Display", ESC = 0.4;
  /* cada píxel busca la pincelada que lo tapa: tres capas de espátula que siguen el viento, con cerdas y luz rasante */
  var OLEO = [
    "uniform sampler2D S;uniform sampler2D F;uniform float z;",
    "vec4 col;float niv;vec2 lat;float per;",
    "void capa(vec2 q,float L,float W,float s,float lod,float fuerza,float det){float G=L*.5;vec2 g=floor(q/G);",
    " for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int n=0;n<2;n++){vec2 c=g+vec2(i,j);vec2 h=c+s+float(n)*37.3;float a=hash(h),b=hash(h+9.1),d=hash(h+21.7);",
    "  vec2 o=(c+vec2(a,b))*G;vec2 uv=o*z/R;vec2 f=texture(F,uv).rg*2.-1.;f=normalize(f+vec2(.001,.002));",
    "  float fase=fract(t*(.10+.09*d)+a*7.),vive=sin(fase*3.14159);o+=f*(fase-.5)*L*.75;",
    "  vec2 r=q-o;float x=dot(r,f)/(L*.5),y=dot(r,vec2(-f.y,f.x));y+=x*x*W*.18*(b-.5);y/=W*.5*(.45+.55*vive);",
    "  if(abs(x)>1.||abs(y)>1.)continue;float cer=noise(vec2(y*5.+d*60.,x*2.2+a*30.)),bor=1.-x*x*x*x;",
    "  float m=(1.-pow(abs(y),3.))*bor-cer*.42*smoothstep(-.2,1.,x);if(m<.16)continue;",
    "  float pr=d+vive*.35+s*.0001+niv*0.;if(pr<per)continue;",
    "  vec3 k=textureLod(S,o*z/R,lod).rgb;float lu=dot(k,vec3(.3,.59,.11));if(det>0.){vec3 k2=textureLod(S,o*z/R,lod+2.5).rgb;if(length(k-k2)<det*b)continue;}",
    "  per=pr;k*=.80+.42*cer+.16*(a-.5);k=mix(k,k.brg*vec3(.9,1.05,1.1),(b-.5)*.10);k+=(a>.82?.07:0.)*vec3(.5,.8,1.);",
    "  col=vec4(k,1.);float cresta=cos((y*5.+d*60.)*6.283)*.35*(cer);niv=(1.-y*y)*.5+cer*.6;lat=vec2(-f.y,f.x)*(y*1.15+cresta*.5+(cer-.5)*.9)*fuerza;}",
    "}",
    "vec4 pinta(vec2 p){vec2 q=p/z;col=vec4(textureLod(S,p/R,2.5).rgb*.72,1.);niv=0.;lat=vec2(0.);",
    " per=-1.;capa(q,96.,25.,1.,2.,1.,0.);per=-1.;capa(q+7.,62.,14.,5.,1.,1.1,0.);per=.22;capa(q+3.,36.,8.,9.,0.,1.,.05);",
    " float fino=texture(F,p/R).b;if(fino>.12){per=.55-fino*.75;capa(q+11.,19.,5.6,13.,0.,.8,0.);}",
    " float te=noise(vec2(q.x*.9,q.y*.12))*.5+noise(vec2(q.x*.12,q.y*.9))*.5;",
    " float l=dot(lat,normalize(vec2(-.6,.8)));vec3 o=col.rgb*(1.+l*.42)*(.92+.14*te);",
    " o+=pow(clamp(l*.9-.12,0.,1.),2.)*.30*(col.rgb+.18);return vec4(o,1.);}"
  ].join("\n");

  /* remolinos de aire: x, y, radio, sentido (en el espacio 1600 × 900, centrado) */
  function aire(e, m) {
    var t = e.t, H = !e.vertical && !e.cuadrado, W = e.W, cy = H ? 455 : e.vertical ? 800 : 470, an = H ? 1 : e.vertical ? 0.62 : 0.6, y = e.vertical ? 1.5 : e.cuadrado ? 0.8 : 1, r = H ? 1 : e.vertical ? 1.05 : 0.7;
    return [[-560, -40, 175, 1], [-220, 70, 150, -1], [120, -20, 165, 1], [430, 90, 150, -1], [690, -40, 140, 1]].map(function (v, i) { return [W / 2 + v[0] * an + Math.sin(t * 0.5 + i * 2) * 26, cy + v[1] * y + Math.cos(t * 0.42 + i) * 18, v[2] * r * (0.65 + 0.35 * m), v[3]]; });
  }
  function loma(e, x, n) { var y = [e.vertical ? 1120 : e.cuadrado ? 660 : 660, e.vertical ? 1180 : e.cuadrado ? 706 : 716][n]; return y + Math.sin(x * 0.0055 + n * 2.2) * 26 + Math.sin(x * 0.013 + n) * 10; }
  function casa(k, x, y, w, h, i) {
    T.F(k, T.R(x - w / 2, y - h, w, h), i % 2 ? "#26356c" : "#1b2857"); T.F(k, T.P([x - w * 0.62, y - h + 6, x, y - h - w * 0.46, x + w * 0.62, y - h + 6]), i % 3 ? "#0f1a44" : "#33477f"); if (i % 2) T.F(k, T.R(x + w * 0.22, y - h - w * 0.42, w * 0.14, w * 0.34), "#0f1a44");
  }
  function ventanas(c, x, y, w, h, t, i) {
    var f = 0.88 + 0.12 * Math.sin(t * 3 + i * 2); c.lineCap = "round"; T.L(c, [x - w * 0.6, y - h + 4, x, y - h - w * 0.45], "rgba(150,185,225,.75)", 3.5); T.L(c, [x + 2, y - h - w * 0.44, x + w * 0.6, y - h + 4], "rgba(80,115,180,.6)", 3); T.L(c, [x - w * 0.49, y - h + 8, x - w * 0.49, y - 4], "rgba(120,155,210,.5)", 2.5);
    [[-0.25, 0.62], [0.2, 0.62]].forEach(function (q, n) { if ((i + n) % 4 === 3) return; var X = x + q[0] * w, Y = y - h * q[1], s = w * 0.085; T.F(c, T.C(X, Y, s * 3.2), T.rad(c, X, Y, 1, s * 3.2, ["rgba(255,205,90," + 0.5 * f + ")", "rgba(255,190,70,0)"])); T.L(c, [X, Y - s * 0.9, X + 1, Y + s * 0.9], "#f0a52e", s * 2); T.L(c, [X - 1, Y - s * 0.8, X, Y + s * 0.6], "#ffe693", s * 1.2); });
  }

  MybMotor.registrar("oleo", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var t = e.t, H = !e.vertical && !e.cuadrado, amar = e.ac("#f4c23c"), i, j, W = e.W;
      var S = T.tela("oleo-s", W * ESC, e.H * ESC), k = S.getContext("2d"); S.vivo = true; k.setTransform(ESC, 0, 0, ESC, 0, 0); k.lineCap = k.lineJoin = "round";
      var mov = e.i === 0 ? 0.6 : T.lerp(0.55, 1, T.suave(e.kl(2, 0.8))), vor = aire(e, mov), baja = e.i ? T.suave(e.kl(1, 2.1, 0.55)) : 0, zig = T.suave(e.kl(2, 0.8, 0.1)), pl = T.suave(e.kl(3, 1.1, 0.1));
      /* sitios */
      var E0 = H ? [1180, 158] : e.vertical ? [600, 350] : [600, 195], Pt = H ? [480, 200] : e.vertical ? [255, 360] : [240, 205], ojo = H ? [905, 0] : e.vertical ? [440, 0] : [430, 0]; ojo[1] = loma(e, ojo[0], 0) - 62;
      if (e.i === 0) E0 = H ? [1210, 330] : e.vertical ? [450, 830] : [450, 520];
      else { var via = T.suave(e.kl(1, 0.9)), D = H ? [1210, 330] : e.vertical ? [450, 830] : [450, 520]; E0 = [T.lerp(D[0], E0[0], via), T.lerp(D[1], E0[1], via)]; }
      var f8 = Math.floor(t * 11), q8 = t * 11 - f8, tem = function (s) { return T.lerp(T.azar(f8 + s), T.azar(f8 + 1 + s), q8) - 0.5; };
      var jit = e.i === 0 ? 0.75 : Math.max(zig, 0.12), X = E0[0] + tem(3) * 26 * jit, Y = E0[1] + tem(9) * 20 * jit, br = 1 + tem(20) * 0.75 * jit;

      /* cielo */
      var hz = loma(e, 0, 0); k.fillStyle = T.lin(k, 0, 0, 0, hz, ["#0d1640", "#13235a", "#1f449a", "#4d87c4", "#9cc3cf"]); k.fillRect(0, 0, W, e.H);
      for (i = 0; i < 26; i++) { var yy = 40 + i * (hz / 26), p = []; for (j = 0; j <= 14; j++) p.push(j / 14 * W, yy + Math.sin(j * 0.8 + i * 1.3 + t * 0.25) * 16); k.beginPath(); for (j = 0; j < p.length; j += 2) k[j ? "lineTo" : "moveTo"](p[j], p[j + 1]); k.strokeStyle = ["rgba(120,170,225,.30)", "rgba(12,20,64,.42)", "rgba(70,120,200,.36)", "rgba(160,205,225,.20)"][i % 4]; k.lineWidth = 13; k.stroke(); }
      vor.forEach(function (v, n) {
        T.F(k, T.C(v[0], v[1], v[2]), T.rad(k, v[0], v[1], 0, v[2], ["rgba(190,220,232,.75)", "rgba(80,135,205,.5)", "rgba(40,80,170,0)"]));
        for (var b = 0; b < 3; b++) { k.beginPath(); for (j = 0; j <= 46; j++) { var a = v[3] * (j * 0.24) + b * 2.09 - t * 1.1 * v[3] * -1, r = 10 + j / 46 * v[2] * 1.02; k[j ? "lineTo" : "moveTo"](v[0] + Math.cos(a) * r, v[1] + Math.sin(a) * r * 0.86); } k.strokeStyle = ["#d9ecec", "#17296c", "#8fbfe0"][b]; k.globalAlpha = 0.85; k.lineWidth = 11; k.stroke(); k.globalAlpha = 1; }
      });
      /* estrellitas */
      for (i = 0; i < (H ? 13 : 8); i++) { var sx = T.azar(i * 3 + 2) * W, sy = (e.vertical ? 150 : 40) + T.azar(i * 5 + 1) * (e.vertical ? 330 : 200), pu = 0.7 + 0.3 * Math.sin(t * (4 + T.azar(i) * 4) + i); if (Math.hypot(sx - E0[0], sy - E0[1]) < 150 || (pl > 0 && Math.hypot(sx - Pt[0], sy - Pt[1]) < 170)) continue; T.F(k, T.C(sx, sy, 26 * pu), T.rad(k, sx, sy, 2, 26 * pu, ["#fff6cf", "rgba(240,210,110,.75)", "rgba(120,170,220,0)"])); }

      /* rayos */
      function camino(A, v, tuerce) { var o = [], N = 26, hasta = v * N; for (var i = 0; i <= N && i <= hasta + 1; i++) { var u = Math.min(i, hasta) / N, x = T.lerp(A[0], ojo[0], u), y = T.lerp(A[1], ojo[1], u), en = Math.sin(T.clamp((u - 0.14) / 0.74) * Math.PI); o.push(x + tuerce * en * (Math.sin(u * 23 - t * 7.5) * (H ? 50 : 36) + tem(40) * 20), y + tuerce * en * Math.cos(u * 17 + t * 5) * 10); } return o; }
      var rayos = []; if (e.i && baja > 0) rayos.push([camino([X, Y], baja, zig), e.i === 1 ? 15 : 13 * (0.75 + br * 0.3), false]); if (pl > 0) rayos.push([camino(Pt, T.suave(e.kl(3, 1, 0.75)), 0), 26, true]);
      rayos.forEach(function (r) { if (r[0].length < 4) return; [[3.1, r[2] ? "rgba(255,160,70,.30)" : "rgba(255,215,110,.28)"], [1.5, r[2] ? "#f09a3e" : amar], [0.7, "#fff6cf"]].forEach(function (q) { k.beginPath(); for (var j = 0; j < r[0].length; j += 2) k[j ? "lineTo" : "moveTo"](r[0][j], r[0][j + 1]); k.strokeStyle = q[1]; k.lineWidth = r[1] * q[0]; k.stroke(); }); });

      rayos.forEach(function (r) { var X = r[0].filter(function (v, i) { return !(i % 2); }), Y = r[0].filter(function (v, i) { return i % 2; }); r[3] = Math.min.apply(null, Y); r[4] = Math.max.apply(null, Y); r[5] = Math.min.apply(null, X); r[6] = Math.max.apply(null, X); });
      /* la estrella: aureolas que laten y puntas inquietas */
      var R0 = (e.i === 0 ? (H ? 1.5 : e.vertical ? 1.45 : 1) : 1) * (H ? 1 : 0.95), Rr = 118 * R0 * (0.9 + br * 0.12);
      T.F(k, T.C(X, Y, Rr * 1.5), T.rad(k, X, Y, 4, Rr * 1.5, ["#fff9dc", amar, "rgba(236,190,70,.55)", "rgba(130,180,220,0)"]));
      for (j = 0; j < 4; j++) { k.beginPath(); for (i = 0; i <= 40; i++) { a = i / 40 * T.TAU; r = Rr * (0.42 + j * 0.23) * (1 + 0.05 * Math.sin(a * 7 + t * 9 + j)); k[i ? "lineTo" : "moveTo"](X + Math.cos(a) * r, Y + Math.sin(a) * r); } k.strokeStyle = ["#fff6cf", "#f7dc7a", "#d9b64a", "#9cc3cf"][j]; k.lineWidth = 12 - j * 2; k.stroke(); }
      for (i = 0; i < 8; i++) { a = i * 0.785 + tem(50) * 0.3 * jit; r = Rr * (i % 2 ? 0.62 : 1.02) * (1 + (T.azar(f8 + i) - 0.5) * 0.5 * jit); T.L(k, [X, Y, X + Math.cos(a) * r, Y + Math.sin(a) * r], "#fffbe6", 13 - (i % 2) * 5); }
      T.F(k, T.C(X, Y, 27 * R0), "#fffdf0");
      /* el planeta: disco grande, firme, con su anillo */
      if (pl > 0) {
        var px = Pt[0], py = Pt[1], pr = 72 * (H ? 1 : 0.9) * T.sal(pl); T.F(k, T.C(px, py, pr * 2.3), T.rad(k, px, py, pr * 0.8, pr * 2.3, ["rgba(255,190,110,.75)", "rgba(230,150,90,.25)", "rgba(120,150,220,0)"]));
        k.save(); k.translate(px, py); k.rotate(-0.32); k.beginPath(); k.ellipse(0, 0, pr * 1.95, pr * 0.5, 0, Math.PI, T.TAU); k.strokeStyle = "#caa26a"; k.lineWidth = 15; k.stroke(); T.F(k, T.C(0, 0, pr), T.rad(k, -pr * 0.35, -pr * 0.4, 4, pr * 1.45, ["#ffe9b0", "#f2a24e", "#a9502f"])); k.save(); k.beginPath(); T.C(0, 0, pr)(k); k.clip(); [[-0.42, "#d9803c", 13], [-0.02, "#ffdf9a", 15], [0.36, "#b85a34", 14]].forEach(function (b) { k.fillStyle = b[1]; k.globalAlpha = 0.75; k.fillRect(-pr, b[0] * pr, pr * 2, b[2]); }); k.restore(); k.beginPath(); k.ellipse(0, 0, pr * 1.95, pr * 0.5, 0, 0, Math.PI); k.strokeStyle = "#ffe3a6"; k.lineWidth = 15; k.stroke(); k.restore();
      }
      /* lomas, pueblo y quien mira */
      function suelo(n, cols) { p = [-20, e.H + 20]; for (var x = -20; x <= W + 20; x += 20) p.push(x, loma(e, x, n)); p.push(W + 20, e.H + 20); T.F(k, T.P(p), T.lin(k, 0, loma(e, 0, n) - 30, 0, e.H, cols)); }
      suelo(0, ["#3f6f6a", "#1f4650", "#0f2433"]);
      var ax = ojo[0], ay = loma(e, ax, 0); T.F(k, T.E(ax - 38, ay - 6, 120, 20), "rgba(255,220,130," + 0.45 * baja + ")");
      var casas = H ? [[1120, 72, 56], [1206, 84, 74], [1330, 76, 54], [1420, 92, 70], [1520, 74, 56], [150, 76, 56], [246, 88, 70], [340, 66, 50]] : [[650, 68, 52], [736, 82, 68], [830, 72, 56], [70, 68, 54], [158, 78, 66]];
      casas.forEach(function (h, i) { casa(k, h[0], loma(e, h[0], 0) + 16, h[1], h[2], i); });
      suelo(1, ["#2c5a4a", "#16363c", "#0a1826"]); for (i = 0; i < 30; i++) { var gx = T.azar(i) * W, gy = loma(e, gx, 1) + 20 + T.azar(i + 4) * 150; T.L(k, [gx, gy, gx + 50, gy - 8, gx + 110, gy + 4], ["rgba(90,140,90,.4)", "rgba(30,70,90,.5)", "rgba(120,150,80,.3)"][i % 3], 10); }

      /* hacia dónde va la pincelada */
      var cerca = function (x) { for (var i = 0; i < casas.length; i++) if (Math.abs(x - casas[i][0]) < casas[i][1] * 0.72) return true; return false; };
      var fw = H ? 80 : 60, fh = Math.round(fw * e.H / W), Fl = T.tela("oleo-f", fw, fh), fk = Fl.getContext("2d"); Fl.vivo = true; var im = fk.createImageData(fw, fh), d = im.data, focos = [[X, Y, Rr * 1.15, 1]]; if (pl > 0) focos.push([Pt[0], Pt[1], 120, 1]);
      for (var fy = 0; fy < fh; fy++) for (var fx = 0; fx < fw; fx++) {
        x = (fx + 0.5) / fw * W; y = (fy + 0.5) / fh * e.H; var dx = 1, dy = 0.22 * Math.sin(x * 0.008 + y * 0.012 + t * 0.2), n, q, rr, fino = 0;
        if (y > loma(e, x, 1)) { dx = 1; dy = 0.15 * Math.cos(x * 0.0055 + 2.2) + 0.12 * Math.sin(y * 0.05); } else if (y > loma(e, x, 0)) { dx = 1; dy = 0.14 * Math.cos(x * 0.0055); }
        else {
          for (n = 0; n < vor.length; n++) { q = vor[n]; var ex = x - q[0], ey = (y - q[1]) * 1.15; rr = Math.hypot(ex, ey) || 1; var g = T.clamp(1.6 - rr / q[2] * 1.15); if (g > 0) { dx = T.lerp(dx, (-ey / rr) * q[3] + ex / rr * 0.12, g); dy = T.lerp(dy, (ex / rr) * q[3] + ey / rr * 0.12, g); } }
          focos.forEach(function (q) { var ex = x - q[0], ey = y - q[1], rr = Math.hypot(ex, ey) || 1, g = T.clamp(1.7 - rr / q[2] * 1.2); if (g > 0) { dx = T.lerp(dx, -ey / rr, g); dy = T.lerp(dy, ex / rr, g); } });
          rayos.forEach(function (r) { if (y < r[3] - 32 || y > r[4] + 32 || x < r[5] - 34 || x > r[6] + 34) return; for (var j = 0; j + 3 < r[0].length; j += 2) { var ax = r[0][j], ay = r[0][j + 1], bx = r[0][j + 2] - ax, by = r[0][j + 3] - ay, l2 = bx * bx + by * by || 1, u = T.clamp(((x - ax) * bx + (y - ay) * by) / l2), ds = Math.hypot(x - ax - bx * u, y - ay - by * u); if (ds < 32) { var l = Math.sqrt(l2), g = 1 - ds / 32 * 0.5; dx = T.lerp(dx, bx / l, g); dy = T.lerp(dy, by / l, g); } } });
        }
        if (pl > 0) { ex = (x - Pt[0]) * 0.95 - (y - Pt[1]) * 0.31; ey = (x - Pt[0]) * 0.31 + (y - Pt[1]) * 0.95; rr = Math.hypot(ex / 190, ey / 120); if (rr < 1.25) { fino = T.clamp((1.25 - rr) * 5) * pl; if (rr < 1) { dx = 0.95; dy = -0.31 + (ey > 0 ? 1 : -1) * 0.0; dy += ex / 190 * (Math.abs(ey) > 70 ? 0.8 * (ey > 0 ? -1 : 1) : 0); } } }
        n = loma(e, x, 0); if (y > n - 105 && y < n + 34 && cerca(x)) { fino = 1; if (y < n - 40) { dx = 1; dy = 0; } }
        var L = Math.hypot(dx, dy) || 1, o = (fy * fw + fx) * 4; d[o] = (dx / L * 0.5 + 0.5) * 255; d[o + 1] = (-dy / L * 0.5 + 0.5) * 255; d[o + 2] = fino * 255; d[o + 3] = 255;
      }
      fk.putImageData(im, 0, 0);
      if (!T.sombreador(c, "oleo", OLEO, { S: S, F: Fl, z: e.px, t: t }, 0, 0, W, e.H, 1280)) c.drawImage(S, 0, 0, W, e.H);

      /* quien mira, con telescopio: se pinta encima para que se entienda */
      casas.forEach(function (h, i) { ventanas(c, h[0], loma(e, h[0], 0) + 16, h[1], h[2], t, i); });
      c.save(); c.translate(ojo[0], ay); c.scale(H ? 1 : 0.92, H ? 1 : 0.92); c.lineCap = "round"; var osc = "#0b1026";
      T.L(c, [10, -44, -8, 6], osc, 5); T.L(c, [10, -44, 28, 6], osc, 5); T.L(c, [10, -44, 12, 8], osc, 5); c.save(); c.translate(6, -50); c.rotate(-0.98 - 0.0 * zig); T.F(c, T.R(-24, -8, 66, 16, 4), osc); T.F(c, T.R(34, -11, 16, 22, 4), "#24346e"); T.L(c, [-18, -6, 34, -6], "rgba(255,226,140,.75)", 2.5); c.restore();
      T.F(c, T.P([-46, 8, -42, -34, -30, -52, -14, -50, -8, -30, -12, 8]), osc); T.F(c, T.C(-22, -64, 12.5), osc); T.L(c, [-20, -40, -8, -34, -4, -44], osc, 7); T.L(c, [-13, -72, -10, -64, -12, -54], "rgba(255,226,140,.8)", 3); T.L(c, [-12, -46, -7, -30, -11, -4], "rgba(255,226,140,.45)", 2.5); c.restore();

      /* letra en pasta: canto oscuro, cuerpo con vetas y filo de luz */
      function pasta(txt, o, ap, claro) {
        o.fuente = FN; o.peso = 800; o.italica = true; var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)), g = Math.max(2, b.tam * 0.05), q = T.tela("oleo-t", W * e.px, e.H * e.px), h = q.getContext("2d"); if (ap <= 0) return b; h.setTransform(e.px, 0, 0, e.px, 0, 0);
        var vet = T.hacer("oleo-pasta" + (claro ? "c" : amar), 512, 256, function (u, w, a) { u.fillStyle = claro ? "#fff3c4" : amar; u.fillRect(0, 0, w, a); for (var i = 0; i < 620; i++) { var x = T.azar(i) * w, y = T.azar(i + 500) * a, l = 20 + T.azar(i + 90) * 70; u.strokeStyle = i % 3 ? "rgba(255,252,225," + T.azar(i + 7) * 0.5 + ")" : claro ? "rgba(214,160,70,.32)" : "rgba(190,96,10,.34)"; u.lineWidth = 1 + T.azar(i + 3) * 2.4; u.beginPath(); u.moveTo(x, y); u.quadraticCurveTo(x + l / 2, y - 9, x + l, y - 3); u.stroke(); } });
        T.frase(h, txt, Object.assign({}, o, { color: h.createPattern(vet, "repeat"), x: o.x, y: o.y })); h.globalCompositeOperation = "source-atop"; h.shadowColor = "rgba(120,50,0,.85)"; h.shadowOffsetX = 0; h.globalCompositeOperation = "source-over";
        c.save(); c.globalAlpha = ap; c.save(); c.shadowColor = "rgba(6,10,40,.95)"; c.shadowBlur = b.tam * 0.16 * e.px; c.globalAlpha = ap; for (var i = 4; i > 0; i--) T.frase(c, txt, Object.assign({}, o, { x: o.x + g * i * 0.32, y: o.y + g * i * 0.36, color: i > 2 ? "#081036" : "#7a4a12" })); c.restore();
        T.frase(c, txt, Object.assign({}, o, { x: o.x - g * 0.32, y: o.y - g * 0.36, color: "#fffdf0" })); c.drawImage(q, 0, 0, W, e.H); c.restore(); return b;
      }
      var s = function (k) { return T.sal(k); };
      if (e.i === 0) { pasta(e.titulo, H ? { x: 560, y: 345, w: 900, h: 420, max: 168, inter: 1.04 } : e.vertical ? { x: 450, y: 360, w: 780, h: 420, max: 140, inter: 1.05 } : { x: 450, y: 225, w: 800, h: 250, max: 108, inter: 1.05 }, e.kl(0, 0.5, 0.05)); return; }
      z = e.zTitulo; pasta(e.titulo, H ? { x: 560, y: 58, w: 940, h: 62, max: 52 } : { x: 450, y: e.vertical ? 190 : 56, w: 790, h: 62, max: 50 }, 1, true);
      /* rótulos */
      function rotulo(s, x, y, a, tono) { if (a <= 0) return; c.save(); c.globalAlpha = a; c.shadowColor = "rgba(5,8,40,.95)"; c.shadowBlur = 12 * e.px; T.texto(c, s, x + 2, y + 2, H ? 46 : 42, FN, "#081036", 800, "center", true); T.texto(c, s, x, y, H ? 46 : 42, FN, tono, 800, "center", true); c.restore(); }
      rotulo("estrella", E0[0] + (H ? 225 : 120), E0[1] + (H ? 0 : 128), e.k(1, 0.4, 0.7), "#fff3c4"); if (e.i < 3) rotulo("aire", H ? 330 : e.vertical ? 170 : 150, H ? 330 : e.vertical ? 640 : 330, e.k(1, 0.4, 1.4), "#d6ecf2"); rotulo("planeta", Pt[0] - (H ? 245 : 125), Pt[1] + (H ? 0 : 128), e.k(3, 0.4, 0.8), "#ffc98a");
      var z = e.zTexto, kk = e.k(e.i, 0.5, 0.08); c.save(); c.translate((1 - kk) * -40, 0); pasta(e.txt, { x: z.x, y: H ? 800 : z.y + (e.vertical ? 40 : 10), w: z.w, h: z.h, max: e.vertical ? 86 : e.cuadrado ? 66 : 82, inter: 1.08 }, kk); c.restore();
    }
  });
})();
