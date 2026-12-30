/* Tinta japonesa · ¿Cómo crece el bambú? */
(function () {
  var T = MybMotor.T, FN = "Yuji Boku", ESC = 0.8;
  /* papel de arroz: fibras largas, la tinta se mete en ellas y el lavado se parte en nubes */
  var ARROZ = [
    "uniform sampler2D S;uniform float z;",
    "vec4 pinta(vec2 p){vec2 q=p/z;",
    " float f1=noise(vec2(q.x*.022+q.y*.006,q.y*.55-q.x*.09)),f2=noise(vec2(q.x*.5+q.y*.11,q.y*.02)),fi=f1*.55+f2*.45;",
    " vec2 w=(vec2(noise(q*.09),noise(q*.09+7.))-.5)*4.5+(vec2(noise(q*.45),noise(q*.45+3.))-.5)*2.6;",
    " vec2 u=(p+w*z)/R;vec3 a=texture(S,u).rgb,b=textureLod(S,u,2.6).rgb,g=textureLod(S,u+vec2(fi-.5)*.006,4.4).rgb;",
    " vec3 k=min(a,mix(vec3(1.),b,.55+.35*fi));k*=mix(vec3(1.),g,.16);",
    " float da=1.-min(k.r,min(k.g,k.b)),medio=smoothstep(.02,.25,da)*(1.-smoothstep(.55,.9,da));",
    " float nube=fbm(q*.012+5.),gr=noise(q*.6)*.5+noise(q*1.2)*.5;",
    " k=pow(max(k,vec3(.02)),vec3(1.+medio*((nube-.5)*1.7+(gr-.5)*.7+(fi-.5)*.8)));",
    " vec3 h=vec3(.948,.925,.878)*(.97+.05*fbm(q*.005))*(.972+.05*fi);",
    " float hi=smoothstep(.80,.9,noise(vec2(q.x*.03+q.y*.012,q.y*.21-q.x*.04)))*.022;h-=hi;",
    " return vec4(h*mix(vec3(1.),k,1.)+vec3(.012,.012,.018)*da,1.);}"
  ].join("\n");

  /* pincelada de cerdas: p = eje [x,y…], ancho(0..1), seca 0..1, tono 0..1, v = avance */
  function trazo(k, p, ancho, o) {
    var n = p.length / 2, N = o.cerdas || 22, v = o.v === undefined ? 1 : T.clamp(o.v); if (v <= 0) return;
    var nx = [], ny = [], i, hasta = v * (n - 1);
    for (i = 0; i < n; i++) { var a = Math.max(0, i - 1) * 2, b = Math.min(n - 1, i + 1) * 2, dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], l = Math.hypot(dx, dy) || 1; nx.push(-dy / l); ny.push(dx / l); }
    k.lineCap = "butt"; k.lineJoin = "round"; k.strokeStyle = o.color || "#111";
    for (var c = 0; c < N; c++) {
      var u = (c + 0.5) / N * 2 - 1, r = T.azar(o.sem + c * 3.3), tono = (o.tono || 1) * (o.hueco ? T.lerp(0.32, 1, Math.pow(Math.abs(u + 0.12), 1.4)) : 0.72 + 0.28 * r), w = 0, abierto = false;
      k.globalAlpha = T.clamp(tono * (0.62 + r * 0.45)); k.beginPath();
      for (i = 0; i < n; i++) {
        if (i > hasta + 1) break; var f = i > hasta ? hasta - (i - 1) : 1, x = p[i * 2], y = p[i * 2 + 1], q = i / (n - 1), an = ancho(q) / 2; w = Math.max(w, an);
        if (f < 1) { x = T.lerp(p[i * 2 - 2], x, f); y = T.lerp(p[i * 2 - 1], y, f); }
        var moja = T.ruido(c * 0.55 + o.sem, i * 0.16 + o.sem * 2) + (1 - q) * 0.35 - (o.seca || 0) * (0.45 + q * 0.75);
        x += nx[i] * u * an; y += ny[i] * u * an;
        if (moja > 0) { k[abierto ? "lineTo" : "moveTo"](x, y); abierto = true; } else abierto = false;
      }
      k.lineWidth = Math.max(0.8, (w * 2 / N) * 1.6); k.stroke();
    }
    k.globalAlpha = 1;
  }
  function linea(x0, y0, x1, y1, n, comba) { var p = []; for (var i = 0; i <= n; i++) { var u = i / n; p.push(T.lerp(x0, x1, u) + Math.sin(u * Math.PI) * (comba || 0), T.lerp(y0, y1, u)); } return p; }
  function hoja(k, x, y, a, l, w, tono, v) {
    if (v <= 0) return; l *= v; /* la hoja se pinta una vez y se estira */
    var im = pintado("hoja", 160, 64, function (q) { q.translate(4, 32); q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(37.5, -26, 90, -18.2, 150, 0); q.bezierCurveTo(82.5, 14.3, 30, 10.4, 0, 0); q.fillStyle = "#121212"; q.fill(); });
    k.save(); k.globalAlpha = tono; k.translate(x, y); k.rotate(a); k.scale(l / 150, w / 26); k.drawImage(im, -4, -32); k.restore();
  }
  function monte(k, x, y, w, h, s, tono) {
    var p = [x - w / 2, y + 40], i; for (i = 0; i <= 26; i++) { var u = i / 26; p.push(x - w / 2 + u * w, y - h * Math.pow(Math.sin(u * Math.PI), 1.3) * (0.62 + 0.62 * T.fbm(u * 5 + s, s, 3))); } p.push(x + w / 2, y + 40);
    T.F(k, T.P(p), T.lin(k, 0, y - h, 0, y + 10, ["rgba(20,22,26," + tono + ")", "rgba(20,22,26," + tono * 0.45 + ")", "rgba(20,22,26,0)"]));
  }
  /* cañas: x, ancho, alto, tono, arranque */
  var CANAS = [[-268, 17, 760, 0.34, 0.5], [205, 20, 900, 0.42, 0.35], [-120, 30, 940, 0.8, 0.12], [30, 38, 1010, 1, 0], [118, 24, 700, 0.62, 0.42]];
  var SEG = 132;
  /* raíces: [ángulo inicial, largo, ancho, semilla] desde el pie */
  var RAIZ = [[0.3, 500, 26, 1], [2.86, 520, 24, 2], [0.62, 380, 17, 3], [2.5, 400, 18, 4], [1.15, 270, 12, 5], [1.95, 285, 13, 6], [1.55, 210, 10, 7]];
  function raiz(r) { var p = [30, 8], a = r[0], n = 26; for (var i = 0; i < n; i++) { a += (T.ruido(i * 0.35, r[3] * 9) - 0.5) * 0.4 + (Math.PI / 2 - a) * 0.02; a = T.clamp(a, 0.06, 3.08); p.push(p[p.length - 2] + Math.cos(a) * r[1] / n, p[p.length - 1] + Math.sin(a) * r[1] / n * 0.86); } return p; }
  var RAICES = RAIZ.map(raiz);

  /* tramos de caña y raíces ya pintados: se guardan y sólo se doblan */
  var guardado = {};
  function pintado(clave, w, h, fn) { if (guardado[clave]) return guardado[clave]; var n = T.lienzo(w, h), k = n.getContext("2d"); fn(k); return (guardado[clave] = n); }
  function tramo(n, j) {
    var b = CANAS[n], w = b[1];
    return pintado("c" + n + "-" + j, w * 3, (SEG - 10) * 1.5, function (k) { k.scale(1.5, 1.5); k.globalCompositeOperation = "multiply"; trazo(k, linea(w, SEG - 10, w, 0, 9, 0), function (u) { return w * (1 - (j + u) * SEG / 2600) * (1 + 0.16 * Math.pow(Math.abs(u * 2 - 1), 6)); }, { sem: n * 31 + j * 5, seca: 0.2 + 0.18 * T.azar(n + j), cerdas: Math.round(w * 0.6) + 5, tono: 1, hueco: true }); });
  }

  MybMotor.registrar("tinta", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var H = !e.vertical && !e.cuadrado, dias = [], t = e.t, i, rojo = e.ac("#c23a2b"), S = T.tela("tinta-s", e.W * ESC, e.H * ESC), k = S.getContext("2d"); S.vivo = true;
      k.setTransform(ESC, 0, 0, ESC, 0, 0); k.fillStyle = "#fff"; k.fillRect(0, 0, e.W, e.H); k.globalCompositeOperation = "multiply";
      var cx = e.vertical ? 440 : e.cuadrado ? 450 : 1130, s = e.vertical ? 1.02 : e.cuadrado ? 0.72 : 1;
      var g0 = e.vertical ? 1290 : e.cuadrado ? 800 : 800, g1 = e.vertical ? 640 : e.cuadrado ? 330 : 430, g2 = e.vertical ? 1130 : e.cuadrado ? 668 : 800, hs = e.vertical ? 0.86 : e.cuadrado ? 0.76 : 1, borra = T.suave((t - 1.95) / 0.75);
      var baja = T.suave(e.kl(1, 1.1)), sube = T.suave(e.kl(2, 1.5)), gy = T.lerp(T.lerp(g0, g1, baja), g2, sube);
      var viento = T.suave(e.kl(3, 1.3, 0.1)), rafaga = viento * (0.8 + 0.28 * Math.sin(t * 1.9) + 0.12 * Math.sin(t * 4.3)) + 0.03 * Math.sin(t * 1.3), l2 = e.desde(2), l1 = e.desde(1);

      /* montes de lavado, lejos */
      var my = gy - 20 + (g2 - gy) * 0.35, vm = T.suave((t + 0.6) / 1.4);
      k.globalAlpha = vm; k.drawImage(pintado("montes" + e.W + cx, e.W * 0.8, 400, function (q) { q.scale(0.8, 0.8); q.globalCompositeOperation = "multiply"; monte(q, cx - 330, 440, 900, 330, 2, 0.2); monte(q, cx + 260, 440, 760, 230, 7, 0.27); if (e.W > 1000) monte(q, 330, 450, 900, 170, 11, 0.16); }), 0, my - 440, e.W, 500); k.globalAlpha = 1;

      k.save(); k.translate(cx, gy); k.scale(s, s);
      /* línea del suelo: un solo trazo seco */
      var sg = e.W > 1000 ? 1 : 0.72; var suelo = function (k, v) { trazo(k, linea(-440 * sg, 6, 470 * sg, -4, 40, 0).map(function (v, j) { return j % 2 ? v + Math.sin(j * 0.13) * 5 : v; }), function (u) { return 15 * (0.4 + Math.sin(u * 2.6 + 0.3) * 0.7); }, { sem: 5, seca: 0.62, v: v, cerdas: 16, tono: 0.9 }); };
      if (t < 1) suelo(k, T.clamp((t - 0.05) / 0.9)); else k.drawImage(pintado("suelo" + sg, 1000, 60, function (q) { q.translate(480, 30); q.globalCompositeOperation = "multiply"; suelo(q, 1); }), -480, -30);
      k.globalAlpha = 1; k.save(); k.translate(0, 8); k.scale(1, 0.55); k.beginPath(); k.rect(-700, 0, 1400, 700); k.clip(); T.F(k, T.C(0, 0, 640), T.rad(k, 0, 0, 40, 640, ["rgba(20,20,22," + 0.2 * baja * (1 - sube * 0.6) + ")", "rgba(20,20,22,0)"])); k.restore();

      /* raíces que avanzan */
      function raices(k, l1) { RAICES.forEach(function (p, n) {
        var r = RAIZ[n], v = T.sal((l1 - 0.55 - n * 0.2) / 1.7); trazo(k, p, function (u) { return r[2] * (1.15 - u * 0.95) * (1 + 0.16 * Math.sin(u * 40)); }, { sem: 20 + n * 7, seca: 0.42, v: v, cerdas: 9, tono: 0.95, hueco: n < 2 });
        for (var j = 4; j < 25; j += 3) { var kv = T.sal((v * 26 - j) / 5); if (kv <= 0) continue; var a = (j % 2 ? 1 : -1) * 0.7 + 1.45 + (T.azar(j + n) - 0.5), q = linea(p[j * 2], p[j * 2 + 1], p[j * 2] + Math.cos(a) * 62 * (1 - j / 34), p[j * 2 + 1] + Math.sin(a) * 58 * (1 - j / 34), 7, 9 * (T.azar(j) - 0.5)); trazo(k, q, function (u) { return 5.5 * (1 - u * 0.8); }, { sem: 90 + j + n * 5, seca: 0.35, v: kv, cerdas: 5, tono: 0.85 }); }
      }); }
      if (l1 < 3.7) raices(k, l1); else k.drawImage(pintado("raices", 1320, 480, function (q) { q.translate(660, 40); q.globalCompositeOperation = "multiply"; raices(q, 9); }), -660, -40);

      /* cañas: cada tramo es una pincelada */
      function eje(b, h, H) { var u = h / 1000; return [b[0] + rafaga * 300 * u * u * (0.75 + 0.35 * (17 / b[1])) + Math.sin(b[0]) * h * 0.035, -h + Math.abs(rafaga) * 70 * u * u * u]; }
      var punta = null;
      CANAS.forEach(function (b, n) {
        var crece = T.clamp((l2 - 0.55 - b[4]) / 2.75), H = (n === 3 ? T.lerp(66 * T.sal((l1 - 2.2) / 1), b[2], crece) : b[2] * crece) * hs, w = b[1], tn = b[3]; if (borra < 1) { H = b[2] * hs * (e.vertical ? 0.78 : e.cuadrado ? 0.62 : 1) * T.sal((t + 0.35 - n * 0.1) / 1.15); tn *= 1 - borra; } if (H < 6 || tn < 0.02) return;
        var nseg = Math.ceil(H / SEG);
        for (var j = 0; j < nseg; j++) {
          var h0 = j * SEG + 5, h1 = Math.min(H, (j + 1) * SEG - 5), pts = []; if (h1 - h0 < 4) continue; var ult = j === nseg - 1, m = ult ? 6 : 4;
          if (!ult) { var A0 = eje(b, h0), A1 = eje(b, h1); k.save(); k.translate(A1[0], A1[1]); k.rotate(Math.atan2(A1[0] - A0[0], A0[1] - A1[1])); k.globalAlpha = tn; k.drawImage(tramo(n, j), -w, 0, w * 2, Math.hypot(A1[0] - A0[0], A1[1] - A0[1])); k.restore(); }
          else { for (var q = 0; q <= m; q++) { var a = eje(b, T.lerp(h0, h1, q / m)); pts.push(a[0], a[1]); }
          var af = function (u) { var hh = T.lerp(h0, h1, u); return w * (1 - hh / 2600) * (1 + 0.16 * Math.pow(Math.abs(u * 2 - 1), 6)) * (ult ? Math.pow(T.clamp(1 - (u - 0.35) / 0.68), 0.6) + 0.04 : 1); };
          trazo(k, pts, af, { sem: n * 31 + j * 5, seca: 0.2 + 0.18 * T.azar(n + j), cerdas: Math.round(w * 0.42) + 5, tono: tn, hueco: true }); }
          if (!ult) { a = eje(b, (j + 1) * SEG); var z = w * 0.64; trazo(k, [a[0] - z, a[1] + 3, a[0] - z * 0.5, a[1] - 2, a[0], a[1] - 3, a[0] + z * 0.5, a[1] - 2, a[0] + z, a[1] + 4], function (u) { return 7 * (0.6 + Math.abs(u - 0.5)); }, { sem: n + j * 3, seca: 0.05, cerdas: 6, tono: Math.min(1, tn * 1.25) }); }
        }
        if (n === 3) punta = eje(b, H);
        /* ramas y hojas en los nudos altos */
        for (j = 2; j < Math.floor(b[2] * hs / SEG); j++) {
          var kh = T.sal((H - (j + 0.9) * SEG) / 170); if (kh <= 0) continue; a = eje(b, j * SEG); var la = (j + n) % 2 ? 1 : -1, ra = linea(a[0], a[1], a[0] + la * (70 + 34 * T.azar(j + n)) * kh + rafaga * 26, a[1] - 52 * kh + rafaga * 14, 6, 0); trazo(k, ra, function (u) { return 5 * (1 - u * 0.5); }, { sem: j + n * 8, seca: 0.1, cerdas: 4, tono: tn });
          for (q = 0; q < 6; q++) { var u = 0.35 + q * 0.13, o = Math.min(ra.length / 2 - 1, Math.round(u * 6)) * 2, an = (la > 0 ? 0 : Math.PI) + la * (0.25 + (T.azar(q + j * 4 + n) - 0.35) * 1.5); an = an * (1 - viento * 0.72) + (la > 0 ? 0.32 : Math.PI * 0.0 + 0.42) * viento * 1 + Math.sin(t * (2 + viento * 5) + q + j) * (0.04 + 0.07 * viento); hoja(k, ra[o], ra[o + 1], an, (62 + 40 * T.azar(q * 3 + j)) * (0.7 + w / 90), 8 + 4 * T.azar(q + n), Math.min(0.96, tn * (0.75 + 0.35 * T.azar(q + j * 2))), kh); }
        }
      });
      /* hojas que se lleva el viento */
      if (viento > 0) for (i = 0; i < 15; i++) { var f = ((t - 9.9) * (0.24 + T.azar(i) * 0.12) + T.azar(i + 3)) % 1, x = -260 + f * 1000, y = -820 + T.azar(i + 8) * 480 + f * 420 + Math.sin(f * 9 + i) * 42; hoja(k, x, y, Math.sin(f * 11 + i) * 1.1 + 0.3, 50 + T.azar(i) * 26, 8, (0.35 + 0.55 * T.azar(i + 1)) * viento * T.clamp(f * 8) * T.clamp((1 - f) * 6), 1); }
      if (sube > 0) { k.globalCompositeOperation = "source-over"; k.fillStyle = T.lin(k, 0, H ? 20 : 14, 0, H ? 170 : e.vertical ? 105 : 80, ["rgba(255,255,255,0)", "rgba(255,255,255," + sube * (H ? 0.75 : 0.97) + ")"]); k.fillRect(-1200, 20, 2400, 900); }
      k.restore();

      /* niebla: papel que vuelve */
      k.globalCompositeOperation = "source-over"; var nb = T.lerp(0.25, 0.8, viento) * vm;
      [[-0.1, 0.45, 520, 58], [0.5, 0.2, 640, 46], [0.2, 0.66, 700, 40]].forEach(function (n, j) { var x = cx - 520 + ((n[0] * 1300 + t * (14 + j * 7) * (1 + viento * 2)) % 1300), y = gy - 700 * s * n[1] * (e.cuadrado ? 0.6 : 1) - 40; k.save(); k.translate(x, y); k.scale(1, n[3] / n[2]); k.globalAlpha = nb; k.drawImage(pintado("niebla", 160, 160, function (q) { T.F(q, T.C(80, 80, 80), T.rad(q, 80, 80, 0, 80, ["#fff", "rgba(255,255,255,.6)", "rgba(255,255,255,0)"])); }), -n[2], -n[2], n[2] * 2, n[2] * 2); k.restore(); });
      k.globalCompositeOperation = "multiply";

      /* medida: un metro por día, en tinta roja */
      if (e.i === 2 || (e.i === 3 && e.lt < 0.5)) {
        var am = e.i === 3 ? 1 - e.lt / 0.5 : 1, px = cx + (e.vertical ? 215 : e.cuadrado ? 190 : 250) * s, day = H ? 300 : 262; k.globalAlpha = am;
        for (j = 0; j < 3; j++) { var ll = T.sal((-punta[1] - j * day) / day), y0 = gy - j * day * s, y1 = gy - (j + 1) * day * s + 14; if (ll <= 0) continue; if (y1 < (e.cuadrado ? 120 : 110)) y1 = Math.max(y1, e.cuadrado ? 120 : 110); if (y0 - y1 < 60) continue; k.globalAlpha = am; trazo(k, linea(px, y0 - 8, px, T.lerp(y0, y1, ll), 10, 5), function () { return 6; }, { sem: j + 60, seca: 0.25, cerdas: 5, color: rojo }); trazo(k, linea(px - 15, y0 - 8, px + 15, y0 - 11, 3, 0), function () { return 6; }, { sem: j + 70, cerdas: 4, color: rojo }); if (ll > 0.93) trazo(k, linea(px - 15, y1, px + 15, y1 - 3, 3, 0), function () { return 6; }, { sem: j + 75, cerdas: 4, color: rojo }); dias.push(["día " + (j + 1), px + 26, (y0 + Math.max(y1, y0 - day * s)) / 2, am * T.clamp(ll * 2.2 - 0.6)]); }
        k.globalAlpha = 1;
      }
      /* tinta corriéndose detrás de la letra al escribir */
      if (!T.sombreador(c, "tinta", ARROZ, { S: S, z: e.px }, 0, 0, e.W, e.H, 1040)) c.drawImage(S, 0, 0, e.W, e.H);

      /* letra */
      function escribe(txt, o, v, h) {
        o.fuente = FN; o.peso = 400; var b = T.frase(c, txt, Object.assign({ sinDibujar: true }, o)); c.save(); c.globalCompositeOperation = "multiply";
        o.letra = function (q, l, x, y, n, tam) { var a = T.clamp(v * (txt.length + 5) / 5 - n / 5); if (a <= 0) return; q.save(); if (a < 1) { q.globalAlpha = 0.35 * a; q.filter = "blur(" + (6 * (1 - a) + 1) + "px)"; q.fillStyle = "#1a1a1a"; q.fillText(l, x, y); q.filter = "none"; } q.globalAlpha = a * (0.86 + 0.14 * T.azar(n)); q.fillStyle = q.strokeStyle = h || "#161616"; q.lineWidth = tam * 0.026; q.lineJoin = "round"; q.fillText(l, x, y); q.strokeText(l, x, y); q.restore(); };
        T.frase(c, txt, o); c.restore(); return b;
      }
      function sello(x, y, l, v) {
        if (v <= 0) return; var q = 1 + (1 - T.sal(v)) * 0.7; c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = T.clamp(v * 2); c.translate(x, y); c.rotate(-0.04); c.scale(q, q);
        c.drawImage(T.hacer("tinta-sello" + rojo, 160, 160, function (k) { T.F(k, T.R(8, 8, 144, 144, 12), rojo); k.globalCompositeOperation = "destination-out"; k.lineCap = "round"; [58, 100].forEach(function (x, n) { [[30, 62], [70, 102], [110, 134]].forEach(function (s) { T.L(k, [x, s[0], x + 1, s[1]], "#000", n ? 10 : 13); }); }); T.L(k, [64, 62, 40, 50], "#000", 7); T.L(k, [100, 62, 130, 44], "#000", 8); T.L(k, [102, 104, 128, 92], "#000", 7); T.L(k, [56, 104, 32, 92], "#000", 7); for (var i = 0; i < 260; i++) { k.globalAlpha = T.azar(i); T.F(k, T.C(T.azar(i + 1) * 160, T.azar(i + 2) * 160, T.azar(i + 3) * 1.8), "#000"); } }), -l / 2, -l / 2, l, l); c.restore();
      }
      var izq = "left", b;
      dias.forEach(function (d) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = d[3]; T.texto(c, d[0], d[1], d[2], e.cuadrado ? 40 : 46, FN, rojo, 400, "left"); c.fillText(d[0], d[1] + 0.8, d[2]); c.restore(); });
      if (e.i === 0) { b = escribe(e.titulo, H ? { x: 450, y: 350, w: 640, h: 380, max: 150, alinear: izq, inter: 1.1 } : e.vertical ? { x: 450, y: 300, w: 740, h: 290, max: 128, inter: 1.12 } : { x: 450, y: 210, w: 760, h: 230, max: 112, inter: 1.08 }, e.kl(0, 1.05, 0.1)); sello(H ? b.x + 52 : 450, b.y + b.h + (e.cuadrado ? 48 : 78), e.cuadrado ? 72 : 96, e.kl(0, 0.25, 1.25)); return; }
      var zt = e.zTitulo; b = escribe(e.titulo, H ? { x: 470, y: 112, w: 680, h: 64, max: 50, alinear: izq } : { x: zt.x, y: zt.y, w: zt.w - 90, h: 62, max: 50 }, 1); sello(b.x + b.w + 42, b.y + b.h / 2, 46, 1);
      escribe(e.txt, H ? { x: 430, y: e.i === 1 ? 330 : 400, w: 600, h: e.i === 1 ? 300 : 340, max: 92, alinear: izq, inter: 1.14 } : e.vertical ? { x: 450, y: 1320, w: 780, h: 200, max: 86, inter: 1.14 } : { x: 450, y: 808, w: 800, h: 140, max: 64, inter: 1.12 }, e.kl(e.i, 1, 0.15));
    }
  });
})();
