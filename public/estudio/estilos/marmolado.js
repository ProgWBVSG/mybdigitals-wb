/* Papel marmolado · ¿Cómo se marmola un papel? Cada píxel deshace las gotas y los peines con las transformaciones exactas del marmolado y averigua qué tinta le toca. */
(function () {
  var T = MybMotor.T, FN = "Philosopher", AZ = "#1f4b6e", CR = "#f7ecd9", RO = "#d9482f", OC = "#e8b23a", ND = 46;
  var COD = "uniform float g[" + ND * 4 + "];uniform float pe[9];uniform vec3 c0,c1,c2,c3,agua;uniform float modo,asp,limpio;\n" +
    /* pe: avance de cada pasada (0..1), separación y fuerza */
    "float dien(float x,float s){float m=abs(mod(x,s)-.5*s);return m;}\nvec2 peina(vec2 q){float a,k,d;" +
    "k=pe[6];if(k>0.){a=pe[8];d=.5*pe[7]-dien(q.y,pe[7]);float fr=mix(-asp-.1,asp+.35,k);q.x-=a*(.014/(.014+d))*smoothstep(0.,a*1.4,fr-q.x);}" +
    "k=pe[3];if(k>0.){a=pe[5];d=.5*pe[4]-dien(q.x+.5*pe[4],pe[4]);float fr=mix(-.6,.85,k);q.y+=-a*(.035/(.035+d))*smoothstep(0.,a*1.4,fr-q.y);}" +
    "k=pe[0];if(k>0.){a=pe[2];d=.5*pe[1]-dien(q.x,pe[1]);float fr=mix(.6,-.85,k);q.y+=a*(.035/(.035+d))*smoothstep(0.,a*1.4,q.y-fr);}return q;}\n" +
    "vec4 tinta(vec2 q){q=peina(q);for(int i=" + (ND - 1) + ";i>=0;i--){float r=g[i*4+2];if(r<=0.)continue;vec2 c=vec2(g[i*4],g[i*4+1]),d=q-c;float l2=dot(d,d);if(l2<r*r){float k=g[i*4+3];vec3 o=k<.5?c0:k<1.5?c1:k<2.5?c2:c3;float b=sqrt(l2)/r;return vec4(o*(1.-.10*smoothstep(.80,1.,b)+.05*(1.-b)),1.);}q=c+d*sqrt(1.-r*r/l2);}return vec4(agua,0.);}\n" +
    "vec4 pinta(vec2 p){vec2 q=(p-.5*R)/R.y;if(asp<1.)q=(p-.5*R)/R.x*asp;vec2 on=modo<.5?vec2(noise(q*9.+t*.35)-.5,noise(q*9.+40.-t*.3)-.5)*.0035:vec2(0.);float px=1./(asp<1.?R.x/asp:R.y);vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==3?.25:-.25,i<2?.25:-.25);if(i==1)o=vec2(-.25,.25);if(i==2)o=vec2(-.25,-.25);if(i==3)o=vec2(.25,-.25);s+=tinta(q+on+o*px);}s*=.25;vec3 c=s.rgb;if(limpio>.5){c=mix(agua,c,.13);s.a*=.13;}\n" +
    "if(modo<.5){vec2 w=vec2(noise(q*3.2+vec2(t*.16,0.)),noise(q*3.2+vec2(7.,-t*.13)));float br=smoothstep(.60,.70,noise(q*vec2(1.6,3.6)+w*1.4+t*.05));c*=.95+.09*w.x;c+=vec3(1.,.97,.9)*br*.085;c*=1.-.07*(1.-s.a)*fbm(q*9.+on*40.);vec2 e=min(p,R-p)/R.y;c*=.66+.34*smoothstep(0.,.06,min(e.x,e.y+0.));}\n" +
    "else{float f=noise(p*.55)*.5+noise(p*vec2(.12,.9))*.5;c=mix(c,vec3(.98,.94,.86),smoothstep(.70,.96,noise(p*.33+9.)*.6+f*.4)*.38);c*=.93+.11*f;c=mix(c,vec3(dot(c,vec3(.33))),.05);}return vec4(c,1.);}";

  /* gotas: racimos concéntricos, en el orden en que caen. x, y, radio, tinta */
  var memo = {};
  function gotas(asp) {
    var k = asp.toFixed(2); if (memo[k]) return memo[k]; var l = [], ax = Math.min(asp, 2.6) / 2, tot = Math.min(ND, Math.round(18 + asp * 12)), ce = [], i, j;
    for (i = 0; i < 9; i++) { var mejor = null; for (j = 0; j < 24; j++) { var p = [(T.azar(i * 31 + j) - 0.5) * 2 * (ax - 0.12), (T.azar(i * 17 + j + 0.5) - 0.5) * 0.8], d = ce.reduce(function (m, q) { return Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1])); }, 9); if (!mejor || d > mejor.d) mejor = { d: d, p: p }; } ce.push(mejor.p); }
    var CO = [0, 2, 1, 3, 0, 1, 2, 0, 3, 1]; for (i = 0; i < tot; i++) { var q = ce[(i * 4 + (i / 9 | 0)) % 9], b = i < 9 ? 0 : 0.05; l.push([q[0] + (T.azar(i + 70) - 0.5) * b, q[1] + (T.azar(i + 90) - 0.5) * b, (i < 9 ? 0.17 : 0.13) * (0.75 + T.azar(i + 5) * 0.6), CO[(i + (i / 9 | 0) * 3) % 10]]); }
    return (memo[k] = l);
  }
  function baño(c, e, asp, x, y, w, h, o) {
    var l = gotas(asp), g = [], v = function (s) { return T.rgb(T.aHex(s)).map(function (n) { return n / 255; }); };
    for (var i = 0; i < ND; i++) { var q = l[i]; if (!q) { g.push(0, 0, 0, 0); continue; } var k = o.gota === undefined ? 1 : T.clamp(o.gota - i); g.push(q[0], q[1], q[2] * Math.sqrt(T.sal(k)), q[3]); }
    var P = o.peine || [1, 1, 1]; T.sombreador(c, "marmolado", COD, { t: o.t || 0, g: g, pe: [P[0], 0.17, 0.30, P[1], 0.17, 0.30, P[2], 0.062, 0.085], c0: v(AZ), c1: v(CR), c2: v(e.ac(RO)), c3: v(OC), agua: v("#d9cfb4"), modo: o.papel ? 1 : 0, asp: asp, limpio: o.limpio ? 1 : 0 }, x, y, w, h, 1500);
  }
  function lamina(e, asp, w, h) { return T.hacer("marmolado-lamina-" + e.ac(RO) + asp.toFixed(2), w * e.px, h * e.px, function (k, W, H) { baño(k, e, asp, 0, 0, W, H, { papel: true }); }); }

  MybMotor.registrar("marmolado", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, i, B = V ? { x: 70, y: 300, w: 760, h: 780 } : Q ? { x: 80, y: 150, w: 740, h: 480 } : { x: 160, y: 136, w: 1280, h: 540 }, asp = B.w / B.h;
      /* mesa forrada en tela de encuadernar y batea de madera con fondo de chapa */
      e.capa("mesa", function (k) {
        k.fillStyle = "#1b4262"; k.fillRect(0, 0, W, H); for (var y = 0; y < H; y += 3) { k.fillStyle = "rgba(255,255,255," + 0.045 * T.azar(y) + ")"; k.fillRect(0, y, W, 1.4); k.fillStyle = "rgba(4,16,28,.16)"; k.fillRect(0, y + 1.6, W, 1); } for (var x = 0; x < W; x += 3) { k.fillStyle = "rgba(255,255,255," + 0.05 * T.azar(x + 0.3) + ")"; k.fillRect(x, 0, 1.3, H); k.fillStyle = "rgba(4,16,28,.14)"; k.fillRect(x + 1.6, 0, 1, H); }
        k.fillStyle = T.rad(k, W * 0.4, H * 0.3, 100, Math.max(W, H) * 0.8, ["rgba(255,240,210,.13)", "rgba(4,14,26,.42)"]); k.fillRect(0, 0, W, H);
        var m = 34, X = B.x - m, Y = B.y - m, w = B.w + m * 2, h = B.h + m * 2; k.save(); k.shadowColor = "rgba(3,10,18,.65)"; k.shadowBlur = 50 * e.px; k.shadowOffsetX = 12 * e.px; k.shadowOffsetY = 24 * e.px; T.F(k, T.R(X, Y, w, h, 8), "#8a5a33"); k.restore();
        [[[X, Y, X + w, Y, X + w - m, Y + m, X + m, Y + m], "#b98350", 1], [[X, Y + h, X + w, Y + h, X + w - m, Y + h - m, X + m, Y + h - m], "#9a6538", 1], [[X, Y, X + m, Y + m, X + m, Y + h - m, X, Y + h], "#a87142", 0], [[X + w, Y, X + w - m, Y + m, X + w - m, Y + h - m, X + w, Y + h], "#7f5029", 0]].forEach(function (p, n) { k.save(); k.beginPath(); T.P(p[0])(k); k.clip(); k.fillStyle = p[1]; k.fillRect(X, Y, w, h); for (var j = 0; j < 70; j++) { k.strokeStyle = j % 3 ? "rgba(70,36,12,.24)" : "rgba(255,220,170,.2)"; k.lineWidth = 0.8 + T.azar(j + n) * 1.3; var a = T.azar(j + n * 9), l = T.azar(j * 3 + n); k.beginPath(); if (p[2]) { var yy = (n ? Y + h - m : Y) + a * m, xx = X + l * w; k.moveTo(xx, yy); k.lineTo(xx + 260, yy + (a - 0.5) * 5); } else { xx = (n === 2 ? X : X + w - m) + a * m; yy = Y + l * h; k.moveTo(xx, yy); k.lineTo(xx + (a - 0.5) * 5, yy + 220); } k.stroke(); } k.restore(); T.S(k, T.P(p[0]), "rgba(50,24,8,.55)", 1.6); });
        k.fillStyle = "#4d3a22"; k.fillRect(B.x - 5, B.y - 5, B.w + 10, B.h + 10);
      });

      var P1 = T.suave(e.kl(2, 1.05, 0.15)), P2 = T.suave(e.kl(2, 1.0, 1.3)), P3 = T.suave(e.kl(2, 1.0, 2.5)), l = gotas(asp), nG = l.length, ng = e.i === 1 ? T.lerp(0, nG, Math.pow(e.kl(1, 2.95, 0.55), 1.35)) : e.i > 1 ? 99 : 0;
      var saca = e.kl(3, 1.35, 1.55), hoja = e.i === 3, cont = T.suave(e.kl(3, 0.85, 0.1));
      if (!(hoja && cont >= 1 && saca <= 0)) baño(c, e, asp, B.x, B.y, B.w, B.h, { gota: ng, peine: e.i < 2 ? [0, 0, 0] : [P1, P2, P3], t: t });
      /* sombra del borde de la batea sobre el agua */
      c.fillStyle = T.lin(c, 0, B.y, 0, B.y + 26, ["rgba(20,12,4,.5)", "rgba(20,12,4,0)"]); c.fillRect(B.x, B.y, B.w, 26); c.fillStyle = T.lin(c, B.x, 0, B.x + 20, 0, ["rgba(20,12,4,.4)", "rgba(20,12,4,0)"]); c.fillRect(B.x, B.y, 20, B.h);

      var aX = function (q) { return B.x + B.w / 2 + q * (asp < 1 ? B.w / asp : B.h); }, aY = function (q) { return B.y + B.h / 2 - q * (asp < 1 ? B.w / asp : B.h); }, U = asp < 1 ? B.w / asp : B.h;
      /* gotero: suelta cada gota y salta a la siguiente */
      if (e.i === 1) {
        var ig = Math.min(nG - 1, Math.floor(ng)), fr = ng - ig, a = l[Math.max(0, ig)], b = l[Math.min(nG - 1, ig + 1)], sg = T.suave((fr - 0.45) / 0.55), gx = aX(T.lerp(a[0], b[0], sg)), gy = aY(T.lerp(a[1], b[1], sg)), en = e.k(1, 0.6, 0.2) * (1 - e.k(1, 0.4, 3.45)), al = 70 + (1 - en) * 500, col = [AZ, CR, e.ac(RO), OC];
        if (fr < 0.3 && ng > 0 && ng < nG) for (i = 0; i < 2; i++) T.S(c, T.E(aX(a[0]), aY(a[1]), 30 + fr * 190 + i * 24, 30 + fr * 190 + i * 24), "rgba(255,252,240," + (0.5 - fr * 1.6 - i * 0.1 > 0 ? 0.5 - fr * 1.6 - i * 0.1 : 0) + ")", 3);
        T.F(c, T.E(gx + 46, gy + 40, 20, 12), "rgba(20,12,4,.22)"); c.save(); c.translate(gx, gy - al); c.rotate(0.32); var tin = col[(fr < 0.45 ? a : b)[3]];
        c.save(); c.translate(34, 62); T.F(c, T.R(-15, -330, 30, 300, 14), "rgba(20,12,4,.2)"); c.restore();
        T.F(c, T.P([-5, 0, 5, 0, 15, -54, -15, -54]), "rgba(225,238,240,.75)"); T.F(c, T.R(-16, -214, 32, 164, 8), "rgba(214,230,234,.62)"); T.F(c, T.R(-11, -160, 22, 106, 6), tin); T.F(c, T.P([-3, -4, 3, -4, 11, -56, -11, -56]), tin); T.F(c, T.R(-10, -208, 6, 150, 3), "rgba(255,255,255,.75)"); T.F(c, T.R(-21, -232, 42, 24, 5), "#3a2a20"); T.F(c, T.R(-19, -330, 38, 100, 19), T.lin(c, -19, 0, 19, 0, ["#8c2f22", "#cf5a44", "#6d2218"])); c.restore();
        if (fr > 0.55 && ig + 1 < nG) { var ca = (fr - 0.55) / 0.45, gx2 = aX(b[0]), gy2 = aY(b[1]) - 70 * (1 - ca * ca); T.F(c, T.C(gx2, gy2, 9), col[b[3]]); T.F(c, T.C(gx2 - 3, gy2 - 3, 2.6), "rgba(255,255,255,.8)"); }
      }
      /* peine: listón de madera con púas de alambre que se hunden en la tinta */
      if (e.i === 2) {
        var pas = e.lt < 1.24 ? 0 : e.lt < 2.42 ? 1 : 2, k = [P1, P2, P3][pas], sep = [0.17, 0.17, 0.062][pas] * U, hor = pas === 2, entra = T.clamp((e.lt - [0, 1.2, 2.4][pas]) / 0.15) * (1 - T.clamp((e.lt - 3.5) / 0.2));
        c.save(); c.globalAlpha = entra; var largo = hor ? B.h : B.w, n = Math.ceil(largo / sep) + 1, pos = hor ? aX(T.lerp(-asp / 2 - 0.06, asp / 2 + 0.02, k)) : aY(pas ? T.lerp(-0.5, 0.52, k) : T.lerp(0.52, -0.5, k));
        c.beginPath(); c.rect(0, B.y - 90, W, B.h + 180); c.clip(); var fase = hor ? 0 : pas ? 0.5 : 0; for (i = -n; i <= n; i++) { var q = (i + fase) * sep, x0 = hor ? pos : B.x + B.w / 2 + q, y0 = hor ? B.y + B.h / 2 + q : pos; if (hor ? y0 < B.y + 6 || y0 > B.y + B.h - 6 : x0 < B.x + 8 || x0 > B.x + B.w - 8) continue; var hx = hor ? 34 : 0, hy = hor ? 0 : -16; T.F(c, T.E(x0, y0, 7, 4), "rgba(255,255,255,.45)"); T.L(c, [x0 + 12, y0 + 12, x0 + hx + 22, y0 + hy + 34], "rgba(20,12,4,.28)", 5); T.L(c, [x0, y0, x0 + hx, y0 + hy], "#5c5f63", 5); T.L(c, [x0 - 1, y0, x0 + hx - 1, y0 + hy], "#dfe4e6", 2); }
        var bx = hor ? pos + 26 : B.x - 58, by = hor ? B.y - 54 : pos - 48, bw = hor ? 42 : B.w + 116, bh = hor ? B.h + 108 : 42; T.F(c, T.R(bx + 14, by + 26, bw, bh, 6), "rgba(16,9,3,.32)"); T.F(c, T.R(bx, by, bw, bh, 7), hor ? T.lin(c, bx, 0, bx + bw, 0, ["#e0b67c", "#c08d50", "#8f5f2e"]) : T.lin(c, 0, by, 0, by + bh, ["#e0b67c", "#c08d50", "#8f5f2e"])); for (i = 0; i < 9; i++) { var gp = (i + 0.5) / 9; T.L(c, hor ? [bx + gp * bw, by + 8, bx + gp * bw + 3, by + bh - 8] : [bx + 8, by + gp * bh, bx + bw - 8, by + gp * bh + 2], "rgba(84,44,14,.25)", 1.3); } c.restore();
      }

      /* el papel: baja, se apoya, chupa la tinta y se despega enrollándose */
      if (hoja) {
        var gros = Q ? 40 : 60, px = e.px, imp = lamina(e, asp, B.w, B.h), blanco = T.hacer("marmolado-dorso", B.w * px, B.h * px, function (k, w, h) { k.fillStyle = "#f3e8d2"; k.fillRect(0, 0, w, h); for (var i = 0; i < 5200; i++) { k.fillStyle = i % 2 ? "rgba(150,120,70,.09)" : "rgba(255,255,255,.4)"; k.fillRect(T.azar(i) * w, T.azar(i + 0.5) * h, 1 + T.azar(i + 2) * 6, 1); } });
        if (saca <= 0) {
          var z = 1 + (1 - cont) * 0.22, sy = -(1 - cont) * (B.y + B.h + 260), so = (1 - cont) * 70 + 5; c.save(); c.translate(B.x + B.w / 2, B.y + B.h / 2 + sy); c.scale(z, z); T.F(c, T.R(-B.w / 2 + so, -B.h / 2 + so, B.w, B.h, 2), "rgba(10,6,2,.28)"); c.drawImage(blanco, -B.w / 2, -B.h / 2, B.w, B.h);
          var moja = e.kl(3, 0.75, 0.9); if (moja > 0) { c.save(); c.globalAlpha = 0.3 * moja; c.scale(-1, 1); c.drawImage(imp, -B.w / 2, -B.h / 2, B.w, B.h); c.restore(); }
          T.S(c, T.R(-B.w / 2, -B.h / 2, B.w, B.h), "rgba(90,60,30,.35)", 1.6); c.restore();
        } else {
          var ks = T.suave(saca), P = ks * (B.w + gros * 0.02), Rr = gros * Math.min(1, ks * 6) * T.clamp((1 - ks) * 5, 0.02, 1), corre = T.suave((saca - 0.25) / 0.75) * B.w, Xl = B.x + B.w - P;
          c.save(); c.beginPath(); c.rect(B.x, B.y, B.w, B.h); c.clip(); baño(c, e, asp, B.x, B.y, B.w, B.h, { t: t, limpio: true }); c.fillStyle = T.lin(c, 0, B.y, 0, B.y + 26, ["rgba(20,12,4,.5)", "rgba(20,12,4,0)"]); c.fillRect(B.x, B.y, B.w, 26);
          if (P < B.w) { c.drawImage(blanco, 0, 0, (B.w - P) * px, B.h * px, B.x, B.y, B.w - P, B.h); c.globalAlpha = 0.3; c.save(); c.translate(B.x + B.w, B.y); c.scale(-1, 1); c.drawImage(imp, P * px, 0, (B.w - P) * px, B.h * px, P, 0, B.w - P, B.h); c.restore(); c.globalAlpha = 1; } c.restore();
          /* la hoja en el aire: el rollo va en tiras finas y lo que ya se dio vuelta, de una sola vez y espejado */
          var Xs = Xl + corre, plana = Math.max(0, P - Math.PI * Rr), izq = Xs - plana, dA = 3; T.F(c, T.R(izq + 26, B.y + 34, Xs - izq + Rr, B.h, 3), "rgba(8,5,2,.34)");
          for (var ar = 0; ar < Math.min(P, Math.PI * Rr); ar += dA) {
            var f1 = ar / Rr, f2 = Math.min(Math.PI, (ar + dA) / Rr), xa = Xs + Rr * Math.sin(f1), xb1 = Xs + Rr * Math.sin(f2), cara = f1 > Math.PI / 2, y0 = B.y - 10 * Math.sin(f1 / 2), hh = B.h + 20 * Math.sin(f1 / 2), or = cara ? imp : blanco, sr = T.clamp(P - ar - dA, 0, B.w - dA), x0 = Math.min(xa, xb1), an = Math.abs(xa - xb1) + 0.8;
            c.drawImage(or, sr * px, 0, dA * px, or.height, x0, y0, an, hh); var os = cara ? 0.42 * Math.max(0, 1 - (f1 - Math.PI / 2) * 1.1) : 0.12 + 0.36 * f1 / (Math.PI / 2); if (os > 0) { c.fillStyle = "rgba(40,22,8," + os.toFixed(3) + ")"; c.fillRect(x0, y0, an, hh); }
          }
          if (plana > 1) { c.save(); c.translate(Xs, B.y - 10); c.scale(-1, 1); c.drawImage(imp, 0, 0, plana * px, imp.height, 0, 0, plana, B.h + 20); c.restore(); }
          if (ks > 0.98) { T.S(c, T.R(izq, B.y - 10, Xs - izq, B.h + 20), "rgba(255,246,226,.5)", 2); }
          /* brillo de tinta mojada que cruza la lámina terminada */
          var bri = e.kl(3, 0.9, 3.0); if (bri > 0 && bri < 1) { c.save(); c.beginPath(); c.rect(izq, B.y - 10, Xs - izq, B.h + 20); c.clip(); var xb = T.lerp(izq - 300, Xs + 300, bri); c.fillStyle = T.lin(c, xb - 130, 0, xb + 130, 50, ["rgba(255,255,255,0)", "rgba(255,255,255,.33)", "rgba(255,255,255,0)"]); c.fillRect(izq, B.y - 10, Xs - izq, B.h + 20); c.restore(); }
        }
      }

      /* tapa: la lámina terminada con su etiqueta de cuaderno pegada; se corre y deja ver la batea */
      var va = T.suave(e.kl(1, 0.75)); if (va < 1) {
        var aT = W / H, tp = T.hacer("marmolado-tapa-" + e.ac(RO), W * e.px, H * e.px, function (k, w, h) { baño(k, e, aT, 0, 0, w, h, { papel: true }); k.fillStyle = T.rad(k, w / 2, h / 2, Math.min(w, h) * 0.4, Math.max(w, h) * 0.7, ["rgba(40,20,5,0)", "rgba(40,20,5,.35)"]); k.fillRect(0, 0, w, h); });
        c.save(); c.translate(0, -va * H * 1.12); c.fillStyle = T.lin(c, 0, H, 0, H + 80, ["rgba(5,3,1,.55)", "rgba(5,3,1,0)"]); c.fillRect(0, H, W, 80); c.save(); c.translate(W / 2, H / 2); var zz = 1.06 - 0.02 * e.t; c.scale(zz, zz); c.drawImage(tp, -W / 2, -H / 2, W, H); c.restore();
        var o = { x: W / 2, y: H * (V ? 0.44 : 0.5), w: V ? 640 : Q ? 640 : 960, h: V ? 440 : 330, max: V ? 124 : Q ? 110 : 132, fuente: FN, peso: 700, inter: 1.08, color: AZ }, b0 = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), kq = e.k(0, 0.6, 0.1), mx = 74, my = 52, X = b0.x - mx, Y = b0.y - my, w = b0.w + mx * 2, h = b0.h + my * 2, oc = function (d) { var q = 34; return T.P([X + q + d * 0.4, Y + d, X + w - q - d * 0.4, Y + d, X + w - d, Y + q + d * 0.4, X + w - d, Y + h - q - d * 0.4, X + w - q - d * 0.4, Y + h - d, X + q + d * 0.4, Y + h - d, X + d, Y + h - q - d * 0.4, X + d, Y + q + d * 0.4]); };
        c.globalAlpha = kq; c.save(); c.shadowColor = "rgba(20,10,2,.55)"; c.shadowBlur = 16 * e.px; c.shadowOffsetY = 6 * e.px; T.F(c, oc(0), CR); c.restore(); T.S(c, oc(15), e.ac(RO), 5); T.S(c, oc(25), AZ, 2); T.frase(c, e.titulo, o); c.restore();
      }
      /* letras estampadas en la tela */
      if (e.i > 0) {
        var est = function (s, o, k) { c.save(); c.globalAlpha = k; o.fuente = FN; o.peso = 700; c.translate(1.5, 3); T.frase(c, s, Object.assign({}, o, { color: "rgba(2,12,22,.6)" })); c.translate(-1.5, -3); T.frase(c, s, Object.assign({}, o, { color: CR })); c.restore(); };
        est(e.titulo, { x: W / 2, y: V ? 196 : Q ? 66 : 56, w: W - 120, h: 64, max: V ? 58 : 52 }, e.k(1, 0.5, 0.5));
        var yT = V ? 1262 : Q ? 778 : 808; est(e.txt, { x: W / 2, y: yT, w: W - (V || Q ? 110 : 200), h: V ? 200 : Q ? 160 : 110, max: V ? 88 : Q ? 74 : 84, inter: 1.08 }, e.i === 1 ? e.k(1, 0.5, 0.5) : e.k(e.i, 0.5));
      }
    }
  });
})();
