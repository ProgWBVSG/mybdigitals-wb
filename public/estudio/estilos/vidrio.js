/* Vidrio esmerilado · ¿Cómo repartir el sueldo? */
(function () {
  var T = MybMotor.T, FN = "Inter", PI = Math.PI, NOCHE = "#1d1147";
  var FONDO = [
    "uniform vec3 c1,c2,c3;uniform float vv;",
    "vec3 bola(vec3 col,vec2 q,vec2 o,float r,vec3 tinte){vec2 d=(q-o)/r;float l=dot(d,d);vec2 s=(q-o-vec2(.10,-.16)*r)/r;col=mix(col,col*vec3(.55,.42,.8),smoothstep(1.35,.55,length(s))*.55);if(l<1.03){vec3 n=vec3(d,sqrt(max(0.,1.-l)));vec3 L=normalize(vec3(-.5,.75,.6));float df=max(dot(n,L),0.);vec3 b=tinte*(.35+.85*df)+vec3(1.)*pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),46.)*.9+c3*pow(1.-n.z,3.)*.7;b+=c2*.35*max(-n.y,0.);col=mix(col,b,smoothstep(1.03,.985,l));}return col;}",
    "vec4 pinta(vec2 g){vec2 q=(g-.5*R)/min(R.x,R.y);float a=t*.22;",
    " vec2 w=q+.16*vec2(sin(q.y*2.6+a*2.),cos(q.x*2.2-a*1.6));vec3 c=mix(c1*.62,c1,smoothstep(-.7,.6,w.y));",
    " c=mix(c,c2,smoothstep(.85,.0,length(w-vec2(.55*cos(a)+.25,-.34+.1*sin(a*1.3))))*.95);c=mix(c,c3,smoothstep(.8,.0,length(w-vec2(-.72+.12*sin(a),.22+.1*cos(a))))*.9);c=mix(c,vec3(1.,.72,.45),smoothstep(.55,.0,length(w-vec2(.75,.45+.06*sin(a*2.))))*.75);c=mix(c,c1*.55,smoothstep(.6,.0,length(w-vec2(-.15,-.55)))*.55);",
    " vec2 o1=vv>.5?vec2(.33,.43+.02*sin(t*.9)):vec2(.74,.27+.02*sin(t*.9)),o2=vv>.5?vec2(-.38,-.28+.02*cos(t*.8)):vec2(-.79,-.13+.02*cos(t*.8));c=bola(c,q,o1,.15,vec3(1.,.5,.42));c=bola(c,q,o2,.19,mix(c2,vec3(1.),.1));c=bola(c,q,vv>.5?vec2(.4,-.52):vec2(.42,-.4+.015*sin(t)),.085,c3);",
    " c+=(hash(g)-.5)*.018;return vec4(clamp(c,0.,1.),1.);}"
  ].join("\n");
  function col(h) { return T.rgb(h).map(function (v) { return v / 255; }); }

  /* placa: desenfoca lo que ya está pintado atrás y le suma espesor, grano y filo de luz */
  function placa(c, e, x, y, w, h, r, o) {
    o = o || {}; var a = o.a === undefined ? 1 : o.a; if (a <= 0.01 || w < 4) return; var cv = c.canvas, m = c.getTransform(), s = m.a, q = 6, pad = 60;
    var X = x * m.a + m.e, Y = y * m.d + m.f, W = w * s, H = h * s, P = pad * e.px, bw = (W + 2 * P) / q, bh = (H + 2 * P) / q, n = T.tela("vidrio-b", bw, bh), k = n.getContext("2d");
    k.filter = "blur(" + (o.borroso || 15) * e.px / q * 1.15 + "px) saturate(1.35)"; k.imageSmoothingQuality = "high"; k.drawImage(cv, X - P, Y - P, W + 2 * P, H + 2 * P, 0, 0, bw, bh); k.filter = "none";
    c.save(); c.globalAlpha = a;
    /* sombra que no ensucia el interior */
    c.save(); c.beginPath(); c.rect(x - 200, y - 200, w + 400, h + 400); c.roundRect(x, y, w, h, r); c.clip("evenodd"); var so = T.hacer("vidrio-sombra", 300, 300, function (z) { z.shadowColor = "rgba(24,8,80,.5)"; z.shadowBlur = 44; z.shadowOffsetX = 600; T.F(z, T.R(-550, 50, 200, 200, 22), "#000000"); }); c.drawImage(so, x - w * 0.25, y + 26 - h * 0.25, w * 1.5, h * 1.5); c.restore();
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); c.imageSmoothingQuality = "high";
    var pp = P / s; c.drawImage(n, x - pp, y - pp, w + 2 * pp, h + 2 * pp);
    /* refracción en el borde: la misma imagen corrida hacia adentro */
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.roundRect(x + 13, y + 13, w - 26, h - 26, Math.max(2, r - 13)); c.clip("evenodd"); c.translate(x + w / 2, y + h / 2); c.scale(-1, -1); c.globalAlpha = a * 0.55; c.drawImage(n, -w / 2 - pp, -h / 2 - pp, w + 2 * pp, h + 2 * pp); c.restore();
    c.fillStyle = T.lin(c, x, y, x + w * 0.7, y + h, ["rgba(255,255,255,.34)", "rgba(255,255,255,.13)", "rgba(255,255,255,.2)"]); c.fillRect(x, y, w, h);
    c.fillStyle = "rgba(38,16,120," + (o.oscuro === undefined ? 0.2 : o.oscuro) + ")"; c.fillRect(x, y, w, h);
    var g = T.hacer("vidrio-grano", 220, 220, function (z) { var d = z.createImageData(220, 220); for (var i = 0; i < d.data.length; i += 4) { var v = T.azar(i * 0.37) > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = T.azar(i * 0.91 + 3) * 34; } z.putImageData(d, 0, 0); });
    c.save(); c.scale(0.75, 0.75); c.fillStyle = g.pat || (g.pat = c.createPattern(g, "repeat")); c.fillRect(x / 0.75, y / 0.75, w / 0.75, h / 0.75); c.restore();
    /* reflejo que cruza */
    var b = x - w * 0.6 + ((e.t * 0.11 + (o.fase || 0)) % 1) * w * 2.2; c.fillStyle = T.lin(c, b, y, b + w * 0.35, y + h * 0.2, ["rgba(255,255,255,0)", "rgba(255,255,255,.13)", "rgba(255,255,255,0)"]); c.fillRect(x, y, w, h);
    c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = 26; c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke();
    c.restore();
    c.lineWidth = 3; c.strokeStyle = T.lin(c, x, y, x + w * 0.6, y + h, ["rgba(255,255,255,.98)", "rgba(255,255,255,.28)", "rgba(255,255,255,.75)"]); c.beginPath(); c.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, r - 1); c.stroke(); c.restore();
  }
  /* ficha de vidrio: un diez por ciento del sueldo */
  function ficha(c, x, y, r, tinta, giro) {
    var n = T.hacer("vidrio-ficha" + tinta, 160, 160, function (k) { k.translate(80, 80); k.shadowColor = "rgba(24,8,80,.45)"; k.shadowBlur = 14; k.shadowOffsetY = 8; T.F(k, T.C(0, 0, 58), tinta); k.shadowColor = "transparent"; T.F(k, T.C(0, 0, 58), T.rad(k, -20, -26, 4, 78, ["rgba(255,255,255,.75)", "rgba(255,255,255,.12)", "rgba(40,10,110,.25)"])); T.S(k, T.C(0, 0, 45), "rgba(255,255,255,.6)", 3); T.S(k, T.C(0, 0, 56.5), "rgba(255,255,255,.9)", 3); T.texto(k, "$", 0, 3, 54, FN, "#ffffff", 700); T.F(k, T.E(-18, -34, 22, 9, -0.5), "rgba(255,255,255,.75)"); });
    c.save(); c.translate(x, y); c.scale(Math.max(0.12, Math.abs(Math.cos(giro || 0))), 1); c.drawImage(n, -r * 1.38, -r * 1.38, r * 2.76, r * 2.76); c.restore();
  }
  var ICONO = {
    casa: function (c) { c.moveTo(-22, 0); c.lineTo(0, -21); c.lineTo(22, 0); c.moveTo(-15, -5); c.lineTo(-15, 20); c.lineTo(15, 20); c.lineTo(15, -5); c.moveTo(-5, 20); c.lineTo(-5, 7); c.lineTo(5, 7); c.lineTo(5, 20); },
    luz: function (c) { c.arc(0, -5, 15, 0.75 * PI, 0.25 * PI); c.lineTo(8, 13); c.lineTo(-8, 13); c.closePath(); c.moveTo(-6, 20); c.lineTo(6, 20); c.moveTo(-5, 0); c.lineTo(0, -6); c.lineTo(5, 0); },
    super: function (c) { c.moveTo(-23, -17); c.lineTo(-16, -17); c.lineTo(-10, 9); c.lineTo(14, 9); c.lineTo(20, -9); c.lineTo(-14, -9); c.moveTo(-4, 18); c.arc(-7, 18, 3, 0, 6.3); c.moveTo(14, 18); c.arc(11, 18, 3, 0, 6.3); },
    cine: function (c) { c.moveTo(-22, -12); c.lineTo(22, -12); c.lineTo(22, -5); c.arc(22, 0, 5, -PI / 2, PI / 2, true); c.lineTo(22, 12); c.lineTo(-22, 12); c.lineTo(-22, 5); c.arc(-22, 0, 5, PI / 2, -PI / 2, true); c.closePath(); c.moveTo(8, -7); c.lineTo(8, -3); c.moveTo(8, 3); c.lineTo(8, 7); },
    helado: function (c) { c.moveTo(-12, 0); c.lineTo(0, 23); c.lineTo(12, 0); c.moveTo(-14, 0); c.arc(0, -4, 14, PI * 0.9, PI * 0.1); c.closePath(); c.moveTo(-6, 11); c.lineTo(6, 0); },
    valija: function (c) { c.roundRect(-20, -9, 40, 28, 5); c.moveTo(-8, -9); c.lineTo(-8, -18); c.lineTo(8, -18); c.lineTo(8, -9); c.moveTo(-9, -9); c.lineTo(-9, 19); c.moveTo(9, -9); c.lineTo(9, 19); },
    frasco: function (c) { c.roundRect(-16, -11, 32, 32, 8); c.moveTo(-12, -11); c.lineTo(-12, -18); c.lineTo(12, -18); c.lineTo(12, -11); c.moveTo(-9, 12); c.lineTo(9, 12); c.moveTo(-9, 5); c.lineTo(9, 5); c.moveTo(-6, -2); c.lineTo(6, -2); },
    brote: function (c) { c.moveTo(0, 21); c.lineTo(0, -4); c.moveTo(0, 4); c.quadraticCurveTo(-20, 4, -20, -13); c.quadraticCurveTo(-2, -13, 0, 4); c.moveTo(0, -3); c.quadraticCurveTo(0, -20, 19, -20); c.quadraticCurveTo(19, -3, 0, -3); }
  };
  function icono(c, n, x, y, r, k) { if (k <= 0) return; c.save(); c.translate(x, y); c.scale(k, k); T.F(c, T.R(-r, -r, r * 2, r * 2, r * 0.55), "rgba(255,255,255,.2)"); T.S(c, T.R(-r, -r, r * 2, r * 2, r * 0.55), "rgba(255,255,255,.55)", 2); c.scale(r / 38, r / 38); c.beginPath(); ICONO[n](c); c.strokeStyle = "#ffffff"; c.lineWidth = 4.4; c.lineCap = c.lineJoin = "round"; c.stroke(); c.restore(); }
  function anillo(c, x, y, r, g, k, tinta, num) {
    c.save(); c.lineCap = "round"; T.S(c, T.C(x, y, r), "rgba(255,255,255,.24)", g); if (k > 0.002) { for (var j = 0; j < 4; j++) { c.beginPath(); c.arc(x, y, r, -PI / 2, -PI / 2 + PI * 2 * k); c.strokeStyle = j < 3 ? T.alfa(tinta, 0.1) : tinta; c.lineWidth = g * (j < 3 ? 2 - j * 0.3 : 1); c.stroke(); } c.beginPath(); c.arc(x, y, r + g * 0.2, -PI / 2, -PI / 2 + PI * 2 * k); c.strokeStyle = "rgba(255,255,255,.42)"; c.lineWidth = g * 0.18; c.stroke(); }
    c.restore(); T.texto(c, num + "%", x, y + r * 0.03, r * 0.66, FN, "#ffffff", 700);
  }
  var PARTES = [
    { n: 5, nombre: "Fijo", i: ["casa", "luz", "super"], tinta: null, a: 1 }, { n: 3, nombre: "Gustos", i: ["cine", "helado", "valija"], tinta: "#ff8ac6", a: 2 }, { n: 2, nombre: "Ahorro", i: ["frasco", "brote"], tinta: "#59d0ff", a: 3 }
  ];

  MybMotor.registrar("vidrio", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var ac = e.ac("#6a4bff"), v = e.vertical, q = e.cuadrado, t = e.t, i, j; PARTES[0].tinta = "#ffc46b";
      if (!T.sombreador(c, "vidrio", FONDO, { t: t, c1: col(ac), c2: col("#ff8ac6"), c3: col("#59d0ff"), vv: v ? 1 : 0 }, 0, 0, e.W, e.H, 600)) { c.fillStyle = ac; c.fillRect(0, 0, e.W, e.H); }

      /* dónde está cada tarjeta en cada momento: x, y (centro), w, h */
      var L = v ? [[[450, 610, 780, 440], [450, 470, 780, 350], [450, 424, 790, 250]], [null, [450, 800, 780, 400], [450, 692, 790, 250]], [null, null, [450, 960, 790, 250]]]
        : q ? [[[450, 400, 480, 480], [290, 385, 400, 440], [170, 388, 262, 456]], [null, [600, 415, 420, 460], [450, 388, 262, 456]], [null, null, [730, 388, 262, 456]]]
          : [[[800, 395, 560, 500], [585, 385, 500, 470], [335, 385, 430, 460]], [null, [955, 415, 520, 480], [800, 385, 430, 460]], [null, null, [1265, 385, 430, 460]]];
      var caja = function (n) { var a = L[n], r; if (e.i < n + 1) return null; var ent = T.sal(e.kl(n + 1, 0.8, 0.05)); r = a[n].slice(); for (var p = n + 2; p <= 3; p++) { var k = T.suave(e.kl(p, 0.95, p === 3 ? 0.35 : 0.05)); r = r.map(function (z, u) { return T.lerp(z, a[p - 1][u], k); }); } if (v) r[1] += (1 - ent) * 700; else r[0] += (1 - ent) * 900; r[1] += Math.sin(t * 1.1 + n * 1.7) * 5; r.a = T.clamp(ent * 3); return r; };
      var cs = [caja(0), caja(1), caja(2)];

      /* las diez fichas: flotan juntas y cada una cae en su tarjeta */
      var rf = v ? 46 : q ? 40 : 46, dueno = [0, 0, 0, 0, 0, 1, 1, 1, 2, 2], ord = [0, 1, 2, 3, 4, 0, 1, 2, 0, 1], enc = [], destino = function (n, m) {
        var b = cs[n]; if (!b) return null; var x = b[0] - b[2] / 2, y = b[1] - b[3] / 2, tall = !v, N = PARTES[n].n, r = Math.min(rf * (tall ? 0.78 : 0.68), (tall ? b[2] * 0.82 : b[2] * 0.52) / (5 * 2.2)); if (tall) return [b[0] + (m - (N - 1) / 2) * r * 2.2, y + b[3] * 0.67, r]; return [x + b[2] * 0.4 + r + m * r * 2.2, y + b[3] * 0.5, r];
      };
      var fichas = []; for (i = 0; i < 10; i++) {
        var n = dueno[i], cx = (i % 5 - 2) * (v ? 150 : q ? 145 : 210), fila = Math.floor(i / 5), sx = e.W / 2 + cx + (fila ? 60 : -20) + Math.sin(t * 0.8 + i) * 12, sy = (v ? e.H * 0.5 : e.H * 0.62) + fila * (v ? 150 : 135) + Math.cos(t * 0.9 + i * 1.6) * 14, ent = T.rebote(T.clamp((t - 0.1 - i * 0.06) / 0.6)), sr = rf * 1.25 * ent;
        if (e.i > 0) { var res = T.suave(e.kl(1, 0.7, 0)); sx = T.lerp(sx, e.W / 2 + (i - 4.5) * (v ? 84 : q ? 86 : 150), res); sy = T.lerp(sy, v ? 1110 : q ? 668 : 686, res); sr = T.lerp(sr, rf * 0.55, res); }
        var k = T.suave(e.kl(n + 1, 0.6, 0.75 + ord[i] * 0.16)), d = destino(n, ord[i]);
        if (k > 0 && d) fichas.push([T.lerp(sx, d[0], k), T.lerp(sy, d[1], k) - Math.sin(k * PI) * 130, T.lerp(sr, d[2], k), PARTES[n].tinta, k * PI * 2, true, n]); else fichas.push([sx, sy, sr, PARTES[n].tinta, Math.sin(t + i) * 0.5, false, n]);
      }
      fichas.forEach(function (f) { if (!f[5]) ficha(c, f[0], f[1], f[2], e.i === 0 ? "#ffb347" : f[3], f[4]); });

      if (e.i === 0) {
        var kt = T.rebote(T.clamp(t / 0.75)), o = { x: e.W / 2, y: v ? e.H * 0.27 : e.H * 0.33, w: e.W * (v ? 0.78 : 0.66), h: v ? 400 : 250, max: v ? 112 : 118, fuente: FN, peso: 700, inter: 1.08, color: "#ffffff" }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), px = 76, py = 60;
        o.y += (1 - kt) * 60; placa(c, e, b.x - px, b.y - py + (1 - kt) * 60, b.w + px * 2, b.h + py * 2, 54, { a: T.clamp(kt * 1.6), oscuro: 0.3 }); c.save(); c.globalAlpha = T.clamp(kt * 1.4 - 0.3); c.shadowColor = "rgba(30,8,90,.45)"; c.shadowBlur = 18; T.frase(c, e.titulo, o); c.restore(); return;
      }

      /* tarjetas, de atrás para adelante: cada una esmerila a la anterior */
      cs.forEach(function (b, n) {
        if (!b) return; var P = PARTES[n], x = b[0] - b[2] / 2, y = b[1] - b[3] / 2, w = b[2], h = b[3], kr = T.suave(e.kl(n + 1, 1.25, 0.8)), nu = Math.round(P.n * 10 * kr); placa(c, e, x, y, w, h, v ? 44 : 40, { a: b.a, fase: n * 0.3, oscuro: 0.24 });
        c.save(); c.globalAlpha = b.a;
        if (!v) { var r = Math.min(w * 0.23, h * 0.175); T.texto(c, P.nombre, b[0], y + h * 0.095, q ? Math.max(32, w * 0.115) : w * 0.085, FN, "#ffffff", 700); anillo(c, b[0], y + h * 0.37, r, r * 0.23, P.n / 10 * kr, P.tinta, nu); var ri = Math.min(w * 0.085, 38), m = P.i.length; P.i.forEach(function (z, u) { icono(c, z, b[0] + (u - (m - 1) / 2) * ri * 2.7, y + h * 0.865, ri, T.rebote(e.kl(n + 1, 0.4, 1.3 + u * 0.18))); }); }
        else { r = Math.min(h * 0.33, 118); anillo(c, x + w * 0.2, b[1], r, r * 0.23, P.n / 10 * kr, P.tinta, nu); T.texto(c, P.nombre, x + w * 0.4, y + h * 0.2, 48, FN, "#ffffff", 700, "left"); P.i.forEach(function (z, u) { icono(c, z, x + w * 0.4 + 29 + u * 78, y + h * 0.82, 28, T.rebote(e.kl(n + 1, 0.4, 1.3 + u * 0.18))); }); }
        c.restore();
        fichas.forEach(function (f) { if (f[5] && f[6] === n) ficha(c, f[0], f[1], f[2], f[3], f[4]); });
      });
      /* el total: barra que se completa */
      var kb = e.k(3, 0.5, 1.2); if (kb > 0) { var bw = v ? 790 : q ? 822 : 1360, bx = e.W / 2 - bw / 2, by = v ? 1108 : q ? 646 : 652, ac2 = bx, tot = T.suave(e.kl(3, 1.2, 1.5)); c.save(); c.globalAlpha = kb; T.F(c, T.R(bx, by, bw, 26, 13), "rgba(255,255,255,.28)"); c.save(); c.beginPath(); c.roundRect(bx, by, bw * tot, 26, 13); c.clip(); PARTES.forEach(function (P) { c.fillStyle = P.tinta; c.fillRect(ac2, by, bw * P.n / 10 + 1, 26); ac2 += bw * P.n / 10; }); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(bx, by + 4, bw, 6); c.restore(); T.S(c, T.R(bx, by, bw, 26, 13), "rgba(255,255,255,.85)", 2.5); c.restore();
        if (tot > 0.03) { var gx = T.clamp(bx + bw * tot, bx + 60, bx + bw - 62); c.save(); c.globalAlpha = kb; T.F(c, T.R(gx - 62, by - 13, 124, 52, 26), "#ffffff"); T.texto(c, Math.round(100 * tot) + "%", gx, by + 15, 34, FN, NOCHE, 700); c.restore(); } }

      /* textos: el título sobre el fondo y la leyenda en una lámina que cruza todo el ancho */
      var z = e.zTitulo; c.save(); c.globalAlpha = e.k(1, 0.5, 0.3); c.shadowColor = "rgba(30,8,90,.55)"; c.shadowOffsetY = 3; T.frase(c, e.titulo, { x: z.x, y: z.y, w: z.w * 0.96, h: z.h * 0.7, max: 46, fuente: FN, peso: 700, color: "#ffffff" }); c.restore();
      z = e.zTexto; var kl = T.sal(e.kl(e.i, 0.5, 0.05)), hy = v ? z.y - 105 : q ? 706 : 728; placa(c, e, -40, hy + (v ? 10 : 0), e.W + 80, v ? 222 : e.H - hy + 40, 6, { oscuro: 0.42, fase: 0.5, borroso: 20 });
      c.save(); c.globalAlpha = kl; c.shadowColor = "rgba(30,8,90,.5)"; c.shadowOffsetY = 3; T.frase(c, e.txt, { x: z.x, y: (v ? z.y + 14 : q ? 802 : 812) + (1 - kl) * 26, w: z.w * 0.98, h: z.h * 0.92, max: 76, fuente: FN, peso: 700, inter: 1.12, color: "#ffffff" }); c.restore();
    }
  });
})();
