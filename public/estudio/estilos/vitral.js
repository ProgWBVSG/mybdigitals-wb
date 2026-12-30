/* Vitral · ¿Cómo se hace un vitral? */
(function () {
  var T = MybMotor.T, FN = "Grenze Gotisch", PX = 1.5, LADO = 560, ALTO = 660;
  var BANDERA = "vec4 pinta(vec2 p){vec2 q=p*.5;float a=fbm(vec2(q.x*.045+fbm(q*.02)*2.6,q.y*.012)),b=fbm(q*.09+40.);float v=.5+(a-.48)*.95+(b-.48)*.35;vec2 g=floor(q/11.),f=fract(q/11.)-.5;float h=hash(g);vec2 o=(vec2(hash(g+3.),hash(g+8.))-.5)*.6;float d=length((f-o)*vec2(1.5,1.));if(h>.8){v+=smoothstep(.17,.1,d)*.2-smoothstep(.1,.04,d)*.16;}return vec4(vec3(clamp(v,0.,1.)),1.);}";
  var PIEDRA = "uniform vec3 co;vec4 pinta(vec2 p){float v=fbm(p*.012)*.55+fbm(p*.07)*.3+noise(p*.5)*.15;float e=fbm(p*.012+.12)-fbm(p*.012-.12);return vec4(co*(.45+v*1.05+e*.9),1.);}";

  /* ───── el dibujo: regiones que se tapan, cada una partida en vidrios ───── */
  function arco(f) { return function (k) { var a = 270 * f, b = 320 * f + (1 - f) * 10; k.moveTo(-a, b); k.lineTo(-a, -60); k.bezierCurveTo(-a, -190 * f, -140 * f, -275 * f, 0, -322 * f); k.bezierCurveTo(140 * f, -275 * f, a, -190 * f, a, -60); k.lineTo(a, b); k.closePath(); }; }
  function anillo(a, b) { return function (k) { a(k); b(k); }; }
  function pluma(ang, l, w) { return function (k) { var c = Math.cos(ang), s = Math.sin(ang), P = function (x, y) { return [18 + c * x - s * y, 2 + s * x + c * y]; }, q = [P(0, 0), P(l * 0.3, -w), P(l * 0.85, -w), P(l, 0), P(l * 0.85, w * 0.8), P(l * 0.3, w * 0.8), P(0, 0)]; k.moveTo(q[0][0], q[0][1]); k.bezierCurveTo(q[1][0], q[1][1], q[2][0], q[2][1], q[3][0], q[3][1]); k.bezierCurveTo(q[4][0], q[4][1], q[5][0], q[5][1], q[6][0], q[6][1]); k.closePath(); }; }
  function grilla(x0, y0, x1, y1, nx, ny, s) { var o = []; for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) o.push([x0 + (i + 0.5 + (j % 2 ? 0.25 : -0.25) + (T.azar(s + i * 7 + j * 31) - 0.5) * 0.6) * (x1 - x0) / nx, y0 + (j + 0.5 + (T.azar(s + 90 + i * 3 + j * 17) - 0.5) * 0.6) * (y1 - y0) / ny]); return o; }
  function elige(l) { return function (i) { return l[Math.floor(T.azar(i * 5.7 + l.length) * l.length)]; }; }
  function regiones(rojo) {
    var borde = [], i; for (i = 0; i < 11; i++) { borde.push([-258, 300 - i * 34]); borde.push([258, 300 - i * 34]); }
    [[-250, -120], [-222, -170], [-180, -215], [-130, -250], [-75, -280], [-22, -303], [22, -303], [75, -280], [130, -250], [180, -215], [222, -170], [250, -120]].forEach(function (p) { borde.push(p); }); for (i = 0; i < 12; i++) borde.push([-225 + i * 41, 318]);
    var rayos = []; for (i = 0; i < 9; i++) rayos.push([118 + Math.cos(i * 0.698) * 60, -168 + Math.sin(i * 0.698) * 60]);
    var r = [
      { p: arco(0.92), s: grilla(-262, -310, 262, 330, 6, 8, 3), c: function (i, p) { return T.mezcla(elige(["#1f4fc4", "#2a66da", "#173a9c", "#3a7fe0"])(i), "#5b2f9c", T.clamp((-p[1] - 20) / 330)); } },
      { p: function (k) { k.moveTo(-300, 215); k.bezierCurveTo(-140, 170, -20, 240, 80, 215); k.bezierCurveTo(160, 195, 220, 215, 300, 190); k.lineTo(300, 420); k.lineTo(-300, 420); k.closePath(); }, s: grilla(-262, 195, 262, 335, 6, 2, 8), c: elige(["#1f7a4a", "#2f9a55", "#14603f", "#58b04a"]) },
      { p: T.C(118, -168, 84), s: rayos, c: function (i) { return i % 2 ? "#f08a1e" : "#ffc02e"; } }, { p: T.C(118, -168, 44), s: [[118, -168]], c: function () { return "#ffe27a"; } },
      { p: function (k) { k.moveTo(-300, 178); k.bezierCurveTo(-120, 150, 60, 178, 300, 116); k.lineTo(300, 142); k.bezierCurveTo(60, 206, -120, 178, -300, 206); k.closePath(); }, s: [[-200, 180], [-90, 176], [30, 172], [130, 150], [225, 130]], c: elige(["#7a4a2a", "#8f5a30", "#693c26"]) }
    ];
    [[-190, 160, -2.2], [-120, 196, 0.6], [170, 118, -0.9], [212, 160, 1.1], [110, 186, 0.9]].forEach(function (h, i) { r.push({ p: function (k) { var c = Math.cos(h[2]), s = Math.sin(h[2]), P = function (x, y) { return [h[0] + c * x - s * y, h[1] + s * x + c * y]; }, a = P(0, 0), b = P(20, -24), d = P(52, -20), e = P(68, 0), f = P(48, 20), g = P(18, 22); k.moveTo(a[0], a[1]); k.bezierCurveTo(b[0], b[1], d[0], d[1], e[0], e[1]); k.bezierCurveTo(f[0], f[1], g[0], g[1], a[0], a[1]); k.closePath(); }, s: [[h[0] + Math.cos(h[2]) * 34, h[1] + Math.sin(h[2]) * 34]], c: function () { return i % 2 ? "#5fbf4a" : "#2f9a55"; } }); });
    [[0, "#f08a1e"], [1, rojo], [2, "#ffc02e"]].forEach(function (q) { r.push({ p: T.P([-60, 50 + q[0] * 22, -205 + q[0] * 26, 118 + q[0] * 34, -186 + q[0] * 34, 148 + q[0] * 34, -50, 80 + q[0] * 22]), s: [[-130 + q[0] * 15, 100 + q[0] * 26]], c: function () { return q[1]; } }); });
    r.push({ p: function (k) { k.moveTo(-88, 58); k.bezierCurveTo(-78, -12, -20, -62, 44, -84); k.bezierCurveTo(100, -92, 128, -30, 108, 34); k.bezierCurveTo(92, 104, 22, 158, -44, 136); k.bezierCurveTo(-84, 122, -94, 92, -88, 58); k.closePath(); }, s: [[-60, 90], [-34, 20], [10, 116], [30, 40], [70, -20], [78, 60]], c: function (i) { return [T.aHex(T.tono(rojo, -0.18)), rojo, "#ff9a3c", "#ffb84a", rojo, "#ffd36b"][i]; } });
    [[-2.95, 190, 25, "#f2f0e2"], [-2.66, 214, 27, "#ffc02e"], [-2.36, 224, 28, rojo], [-2.06, 214, 28, "#ffd98a"], [-1.77, 186, 26, "#f08a1e"]].forEach(function (f) { r.push({ p: pluma(f[0], f[1], f[2]), s: [[18 + Math.cos(f[0]) * f[1] * 0.42, 2 + Math.sin(f[0]) * f[1] * 0.42], [18 + Math.cos(f[0]) * f[1] * 0.95, 2 + Math.sin(f[0]) * f[1] * 0.95]], c: function (i) { return i ? f[3] : T.aHex(T.tono(f[3], -0.24)); } }); });
    r.push({ p: T.C(18, 4, 27), s: [[18, 4]], c: function () { return "#ffe9a8"; } });
    r.push({ p: T.P([116, -104, 186, -72, 112, -58]), s: [[140, -80]], c: function () { return "#ffd400"; } });
    r.push({ p: T.C(80, -86, 47), s: [[80, -86]], c: function () { return rojo; } });
    r.push({ p: anillo(arco(1), arco(0.92)), hueco: true, s: borde, c: function (i) { return [rojo, "#ffc02e", "#2a66da", "#2f9a55"][i % 4]; } });
    return r;
  }
  function celda(s, i) {
    var p = [[-400, -400], [400, -400], [400, 460], [-400, 460]], a = s[i];
    s.forEach(function (b, j) {
      if (j === i || Math.hypot(b[0] - a[0], b[1] - a[1]) > 420) return;
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = b[1] - a[1], o = [], f = function (q) { return (q[0] - mx) * nx + (q[1] - my) * ny; };
      p.forEach(function (q, n) { var r = p[(n + 1) % p.length], fq = f(q), fr = f(r); if (fq <= 0) o.push(q); if ((fq < 0) !== (fr < 0)) { var u = fq / (fq - fr); o.push([q[0] + (r[0] - q[0]) * u, q[1] + (r[1] - q[1]) * u]); } }); p = o;
    });
    return T.P([].concat.apply([], p));
  }
  var hechos = {};
  function armar(rojo) {
    if (hechos[rojo]) return hechos[rojo];
    var R = regiones(rojo), A = { piezas: [] }, w = LADO * PX, h = ALTO * PX, nuevo = function () { var n = T.lienzo(w, h), k = n.getContext("2d"); k.scale(PX, PX); k.translate(LADO / 2, ALTO / 2); k.lineJoin = k.lineCap = "round"; return [n, k]; };
    var vet = T.lienzo(w, h); if (!T.sombreador(vet.getContext("2d"), "vitral-vidrio", BANDERA, {}, 0, 0, w, h, 2000)) { var q = vet.getContext("2d"); q.fillStyle = "#808080"; q.fillRect(0, 0, w, h); }
    R.forEach(function (r) { r.celdas = r.s.map(function (p, i) { return celda(r.s, i); }); });
    function sin(k, n) { for (var j = n + 1; j < R.length; j++) { k.beginPath(); k.rect(-400, -400, 800, 900); R[j].p(k); k.clip("evenodd"); } if (R[n].hueco) return; }
    var en = function (k, r, i) { k.beginPath(); arco(1)(k); k.clip(); k.beginPath(); r.p(k); k.clip(r.hueco ? "evenodd" : "nonzero"); k.beginPath(); r.celdas[i](k); k.clip(); };
    /* vidrio completo */
    var V = nuevo(), k = V[1], n = 0;
    R.forEach(function (r, ri) { r.s.forEach(function (p, i) {
      var col = r.c(i, p); k.save(); en(k, r, i); k.fillStyle = col; k.fillRect(-400, -400, 800, 900);
      k.fillStyle = T.lin(k, p[0] - 50, p[1] - 60, p[0] + 50, p[1] + 60, ["rgba(255,255,255," + (0.12 + T.azar(n) * 0.3) + ")", "rgba(255,255,255,0)", "rgba(10,0,50," + (0.15 + T.azar(n + 5) * 0.3) + ")"]); k.fillRect(-400, -400, 800, 900);
      k.globalCompositeOperation = "overlay"; k.translate(p[0], p[1]); k.rotate(T.azar(n + 2) * 6); k.globalAlpha = 0.85; k.drawImage(vet, -LADO * 0.7, -ALTO * 0.7, LADO * 1.4, ALTO * 1.4); k.restore(); n++;
    }); });
    /* grisalla: detalles pintados sobre el vidrio */
    T.F(k, T.C(92, -92, 13), "#fff3cf"); T.F(k, T.C(94, -92, 8), "#15101a"); T.F(k, T.C(97, -95, 2.6), "#fff"); k.strokeStyle = "rgba(30,8,20,.55)"; k.lineWidth = 2.2;
    for (var f = 0; f < 14; f++) { var fx = -40 + (f % 5) * 24, fy = 40 + Math.floor(f / 5) * 30; k.beginPath(); k.arc(fx, fy, 9, 0.2, 2.6); k.stroke(); } T.L(k, [116, -80, 150, -78, 180, -72], "rgba(30,8,20,.6)", 2.2);
    [-2.95, -2.66, -2.36, -2.06, -1.77].forEach(function (a) { for (var j = 0; j < 7; j++) { var x = 18 + Math.cos(a) * (70 + j * 18), y = 2 + Math.sin(a) * (70 + j * 18); T.L(k, [x, y, x + Math.cos(a + 0.7) * 14, y + Math.sin(a + 0.7) * 14], "rgba(30,8,20,.4)", 1.8); T.L(k, [x, y, x + Math.cos(a - 0.7) * 14, y + Math.sin(a - 0.7) * 14], "rgba(30,8,20,.4)", 1.8); } });
    A.vidrio = V[0];
    function lineas(k, ancho, color, dx) {
      R.forEach(function (r, ri) {
        k.save(); k.beginPath(); arco(1)(k); k.clip(); sin(k, ri); k.translate(dx, dx); k.save(); k.beginPath(); r.p(k); k.clip(r.hueco ? "evenodd" : "nonzero"); if (r.s.length > 1) r.celdas.forEach(function (c) { T.S(k, c, color, ancho); }); k.restore(); T.S(k, r.p, color, ancho); k.restore();
      });
    }
    var P = nuevo(); lineas(P[1], 9, "#17151b", 0); lineas(P[1], 6, "#3d3b44", 0); lineas(P[1], 2.4, "#8d8b96", -1.2); T.S(P[1], arco(1), "#17151b", 15); T.S(P[1], arco(1), "#4a4852", 9); T.S(P[1], arco(1), "#9a98a4", 2.4); A.plomo = P[0];
    var D = nuevo(); lineas(D[1], 1.6, "#3a3f63", 0); T.S(D[1], arco(1), "#3a3f63", 2.6); A.trazo = D[0];
    /* cada vidrio suelto, con su canto */
    n = 0;
    R.forEach(function (r, ri) { r.s.forEach(function (p, i) {
      var m = 88, c = T.lienzo(m * 2 * PX, m * 2 * PX), q = c.getContext("2d"); q.scale(PX, PX); q.translate(m - p[0], m - p[1]); q.lineJoin = "round"; q.save(); sin(q, ri); en(q, r, i); q.drawImage(V[0], -LADO / 2, -ALTO / 2, LADO, ALTO);
      q.lineWidth = 3; q.strokeStyle = "rgba(255,255,255,.6)"; q.translate(1.2, 1.4); q.beginPath(); r.celdas[i](q); q.stroke(); q.beginPath(); r.p(q); q.stroke(); q.translate(-2.4, -2.8); q.strokeStyle = "rgba(10,6,40,.4)"; q.beginPath(); r.celdas[i](q); q.stroke(); q.beginPath(); r.p(q); q.stroke(); q.restore();
      var s = T.lienzo(m, m), u = s.getContext("2d"); u.filter = "blur(2px)"; u.drawImage(c, 0, 0, m, m); u.filter = "none"; u.globalCompositeOperation = "source-in"; u.fillStyle = "#1a1020"; u.fillRect(0, 0, m, m);
      /* recorte ajustado: así vuelan muchas a la vez sin trabar */
      var ch = T.lienzo(44, 44), chk = ch.getContext("2d", { willReadFrequently: true }); chk.drawImage(c, 0, 0, 44, 44); var dd = chk.getImageData(0, 0, 44, 44).data, mm = 2; for (var z = 0; z < 1936; z++) if (dd[z * 4 + 3] > 0) mm = Math.max(mm, Math.abs(z % 44 - 21.5) + 1.5, Math.abs(Math.floor(z / 44) - 21.5) + 1.5);
      mm = Math.min(m, mm * m / 22); var c2 = T.lienzo(mm * 2 * PX, mm * 2 * PX), s2 = T.lienzo(mm, mm); c2.getContext("2d").drawImage(c, (mm - m) * PX, (mm - m) * PX); s2.getContext("2d").drawImage(s, (mm - m) / 2, (mm - m) / 2); c = c2; s = s2; m = mm;
      A.piezas.push({ x: p[0], y: p[1], m: m, c: c, s: s, n: n, orden: (r.hueco ? 0.62 : ri === 0 ? 0 : 0.18 + 0.4 * ri / R.length) + T.azar(n + 7) * 0.32 }); n++;
    }); });
    var L = T.lienzo(150, 177), l = L.getContext("2d"); l.filter = "blur(2.2px) saturate(1.5) brightness(1.25)"; l.drawImage(V[0], 6, 6, 138, 165); A.luz = L;
    return (hechos[rojo] = A);
  }

  /* cartel de vidrio ámbar emplomado, letras de grisalla */
  function cartela(c, txt, o, ap) {
    var b = T.frase(c, txt, Object.assign({ sinDibujar: true, fuente: FN }, o)), mx = b.tam * 0.55 + 8, my = b.tam * 0.24 + 6, x = b.x - mx, y = b.y - my, w = b.w + mx * 2, h = b.h + my * 2, n = Math.max(3, Math.round(w / 110)), i;
    c.save(); c.globalAlpha = ap; c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(x + 8, y + 12, w, h); c.beginPath(); c.rect(x, y, w, h); c.save(); c.clip(); c.lineWidth = 5; c.strokeStyle = "#1c1a20";
    for (i = 0; i < n; i++) { var a = x + (i / n) * w + (i ? (T.azar(i + n) - 0.5) * 40 : 0), d = x + ((i + 1) / n) * w + 40, z = (T.azar(i * 3 + n) - 0.5) * 36; T.F(c, T.P([a, y, d, y, d, y + h, a + z, y + h]), T.lin(c, a, y, d, y + h, [["#fff6da", "#ffe7ad", "#fff0c4", "#ffdf98"][i % 4], ["#f7d58a", "#ffeec2", "#f4cd82"][i % 3]])); if (i) T.L(c, [a, y, a + z, y + h], "rgba(28,26,32,.8)", 5); }
    c.restore(); c.strokeStyle = "#17151b"; c.lineWidth = 15; c.strokeRect(x, y, w, h); c.strokeStyle = "#4a4852"; c.lineWidth = 9; c.strokeRect(x, y, w, h); c.strokeStyle = "#9a98a4"; c.lineWidth = 2; c.strokeRect(x - 1.5, y - 1.5, w, h);
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(function (p) { T.F(c, T.C(p[0], p[1], 10), "#55535e"); T.F(c, T.C(p[0] - 2, p[1] - 3, 4), "#b5b3be"); });
    T.frase(c, txt, Object.assign({ fuente: FN, color: "#2a0f12" }, o)); c.restore();
  }

  function sitios(e) {
    if (e.vertical) return { mesa: [450, 712, 1.24], pared: [450, 668, 0.86], hor: 958, hondo: 205, corre: 0.1, titulo: { x: 450, y: 222, w: 700, h: 210, max: 118, inter: 0.92 }, chico: { x: 450, y: 190, w: 700, h: 74, max: 64 }, txt: { x: 450, y: 1270, w: 690, h: 190, max: 92, inter: 0.96 } };
    if (e.cuadrado) return { mesa: [450, 408, 0.84], pared: [450, 322, 0.6], hor: 530, hondo: 165, corre: 0.25, titulo: { x: 450, y: 790, w: 760, h: 150, max: 92, inter: 0.92 }, chico: { x: 450, y: 66, w: 700, h: 58, max: 50 }, txt: { x: 450, y: 792, w: 750, h: 140, max: 70, inter: 0.96 } };
    return { mesa: [610, 452, 1.17], pared: [430, 338, 0.88], hor: 648, hondo: 215, corre: 0.85, titulo: { x: 1130, y: 300, w: 720, h: 360, max: 150, inter: 0.92 }, chico: { x: 1242, y: 150, w: 520, h: 62, max: 56 }, txt: { x: 1242, y: 390, w: 520, h: 320, max: 92, inter: 0.96 } };
  }

  MybMotor.registrar("vitral", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var t = e.t, A = armar(e.ac("#e0342c")), L = sitios(e), M = T.suave(e.kl(1, 0.85)) * (1 - T.suave(e.kl(3, 0.95))), i;
      var sol = e.i < 3 ? 1 - e.kl(1, 0.35) : T.suave(e.kl(3, 1.3, 0.95)), pone = T.suave(e.kl(3, 0.95)), py = -M * e.H;
      c.fillStyle = "#0d0a10"; c.fillRect(0, 0, e.W, e.H);
      function panel(que, x, y, s) { c.drawImage(que, x - LADO / 2 * s, y - ALTO / 2 * s, LADO * s, ALTO * s); }

      /* ───── la pared y el piso de piedra ───── */
      if (M < 1) {
        var P = L.pared, x = P[0], y = P[1], s = P[2];
        c.save(); c.translate(0, py);
        e.capa("piedra", function (k) {
          var tex = T.lienzo(800, 800); T.sombreador(tex.getContext("2d"), "vitral-piedra", PIEDRA, { co: [0.42, 0.37, 0.35] }, 0, 0, 800, 800); k.fillStyle = "#2a2422"; k.fillRect(0, 0, e.W, e.H);
          var fil = 0, alto = 84; for (var yy = L.hor - alto; yy > -alto; yy -= alto, fil++) for (var xx = -140 + (fil % 2) * 70; xx < e.W; ) { var an = 120 + T.azar(xx + fil * 9) * 60; k.save(); k.beginPath(); k.roundRect(xx + 3, yy + 3, an - 6, alto - 6, 7); k.clip(); k.drawImage(tex, xx - T.azar(xx + fil) * 400, yy - T.azar(fil + xx * 2) * 500, 800, 800); k.fillStyle = "rgba(20,10,20," + T.azar(xx * 3 + fil) * 0.35 + ")"; k.fillRect(xx, yy, an, alto); k.restore(); T.L(k, [xx + 6, yy + 5, xx + an - 8, yy + 5], "rgba(255,235,210,.14)", 3); T.L(k, [xx + 6, yy + alto - 5, xx + an - 8, yy + alto - 5], "rgba(0,0,0,.4)", 4); xx += an; }
          /* piso en perspectiva */
          k.save(); k.beginPath(); k.rect(0, L.hor, e.W, e.H); k.clip(); k.drawImage(tex, 0, L.hor, e.W * 1.2, 900); k.fillStyle = T.lin(k, 0, L.hor, 0, e.H, ["rgba(10,5,15,.75)", "rgba(10,5,15,.2)"]); k.fillRect(0, L.hor, e.W, e.H);
          for (var j = 1; j < 9; j++) { var fy = L.hor + Math.pow(j / 9, 1.8) * (e.H - L.hor) * 1.05; T.L(k, [0, fy, e.W, fy], "rgba(8,4,10,.75)", 2 + j * 0.6); T.L(k, [0, fy + 3 + j * 0.4, e.W, fy + 3 + j * 0.4], "rgba(255,230,210,.10)", 2); for (var i = -14; i < 15; i++) { var y0 = L.hor + Math.pow((j - 1) / 9, 1.8) * (e.H - L.hor) * 1.05, q = i + (j % 2) * 0.5, f = function (v) { return e.W / 2 + q * 190 * (0.45 + (v - L.hor) / (e.H - L.hor) * 1.1); }; T.L(k, [f(y0), y0, f(fy), fy], "rgba(8,4,10,.75)", 2 + j * 0.5); } } k.restore();
          k.fillStyle = T.lin(k, 0, L.hor - 26, 0, L.hor + 30, ["rgba(0,0,0,0)", "rgba(0,0,0,.65)", "rgba(0,0,0,0)"]); k.fillRect(0, L.hor - 26, e.W, 56);
          /* marco tallado y hueco */
          k.translate(x, y); k.scale(s, s); [[66, "#1b1512"], [58, "#6b5c50"], [44, "#8a7868"], [28, "#57493f"], [16, "#2a211d"]].forEach(function (m) { T.S(k, arco(1), m[1], m[0]); }); T.F(k, arco(1), "#0b0910");
        });
        var hay = e.i < 3 || pone >= 1;
        if (hay) {
          c.save(); c.translate(x, y); c.scale(s, s); T.F(c, arco(1), T.rad(c, 118, -168, 10, 620, [T.mezcla("#141322", "#fffbe0", sol), T.mezcla("#10101c", "#ffd890", sol), T.mezcla("#0c0c14", "#c87a50", sol)])); c.restore();
          c.save(); c.globalCompositeOperation = "multiply"; panel(A.vidrio, x, y, s); c.restore(); c.save(); c.globalAlpha = 0.72 * sol + 0.08; panel(A.vidrio, x, y, s); if (sol > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = sol * (0.2 + 0.03 * Math.sin(t * 1.7)); c.drawImage(A.luz, x - LADO / 2 * s * 1.13, y - ALTO / 2 * s * 1.13, LADO * s * 1.13, ALTO * s * 1.13); } c.restore();
          panel(A.plomo, x, y, s);
        }
        /* la luz cruza el aire y pinta el piso */
        if (sol > 0.01) {
          var abre = T.suave(sol), Fm = [s * 1.12, 0, -s * L.corre, -L.hondo / ALTO, x + s * L.corre * ALTO / 2 + (e.vertical || e.cuadrado ? 0 : 60) + Math.sin(t * 0.25) * 8, L.hor + 14 + L.hondo / 2], Wm = [s, 0, 0, s, x, y];
          c.save(); c.beginPath(); c.rect(-100, -100, e.W + 200, e.H + 200); c.save(); c.translate(x, y); c.scale(s, s); arco(1.02)(c); c.restore(); c.clip("evenodd"); c.globalCompositeOperation = "lighter";
          c.save(); c.transform(Fm[0], Fm[1], Fm[2], Fm[3], Fm[4], Fm[5]); c.globalAlpha = 0.74 * abre; c.drawImage(A.luz, -LADO / 2, -ALTO / 2, LADO, ALTO); c.globalAlpha = 0.14 * abre; c.drawImage(A.luz, -LADO / 2 * 1.15, -ALTO / 2 * 1.15, LADO * 1.15, ALTO * 1.15); c.restore();
          var hz = T.tela("vitral-haz", e.W / 2.5, e.H / 2.5), hk = hz.getContext("2d"); hk.setTransform(1, 0, 0, 1, 0, 0); hk.globalCompositeOperation = "source-over"; hk.clearRect(0, 0, hz.width, hz.height); hk.globalCompositeOperation = "lighter";
          for (i = 1; i < 24; i++) { var u = i / 24; if (u > abre * 1.1) break; var q = Wm.map(function (v, n) { return T.lerp(v, Fm[n], u); }); hk.setTransform(q[0] / 2.5, q[1] / 2.5, q[2] / 2.5, q[3] / 2.5, q[4] / 2.5, q[5] / 2.5); hk.globalAlpha = (0.086 - 0.042 * u) * abre; hk.drawImage(A.luz, -LADO / 2, -ALTO / 2, LADO, ALTO); } c.drawImage(hz, 0, 0, e.W, e.H);
          for (i = 0; i < 46; i++) { u = (T.azar(i) + t * 0.018 * (1 + T.azar(i + 4))) % 1; q = Wm.map(function (v, n) { return T.lerp(v, Fm[n], u); }); var px = (T.azar(i + 9) - 0.5) * 480 + Math.sin(t * 0.7 + i) * 14, yy = (T.azar(i + 20) - 0.5) * 500 + Math.cos(t * 0.5 + i) * 14; T.F(c, T.C(q[0] * px + q[2] * yy + q[4], q[3] * yy + q[5], 1.4 + T.azar(i) * 1.6), "rgba(255,240,200," + abre * (0.25 + 0.3 * Math.sin(t * 2 + i)) + ")"); }
          c.restore();
        }
        c.fillStyle = T.rad(c, x, y, 200, e.vertical ? 1100 : 1250, ["rgba(8,4,14,0)", "rgba(8,4,14," + T.lerp(0.72, 0.5, sol) + ")"]); c.fillRect(0, 0, e.W, e.H); c.restore();
      }

      /* ───── la mesa de trabajo ───── */
      if (M > 0) {
        var ty = (1 - M) * e.H, B = L.mesa, bx = B[0], by = B[1], bs = B[2], l1 = e.desde(1) - 0.45, l2 = e.desde(2), cierra = T.clamp((l2 - 0.15) / 2.9);
        c.save(); c.translate(0, ty);
        e.capa("mesa", function (k) {
          var tex = T.lienzo(1000, 1000); T.sombreador(tex.getContext("2d"), "vitral-mesa", "vec4 pinta(vec2 p){float v=fbm(vec2(p.x*.004,p.y*.05+fbm(p*.006)*3.));float g=noise(vec2(p.x*.02,p.y*.7));return vec4(mix(vec3(.28,.17,.11),vec3(.52,.35,.22),v)*(.8+.3*g),1.);}", {}, 0, 0, 1000, 1000);
          for (var y = 0, f = 0; y < e.H; y += 178, f++) { k.save(); k.beginPath(); k.rect(0, y, e.W, 176); k.clip(); k.drawImage(tex, -T.azar(f) * 200, y - T.azar(f + 3) * 600, e.W + 220, 1000); k.restore(); T.L(k, [0, y, e.W, y], "#1c100a", 5); T.L(k, [0, y + 5, e.W, y + 5], "rgba(255,220,180,.14)", 2); }
          k.fillStyle = T.rad(k, bx, by, 200, 1100, ["rgba(255,225,170,.16)", "rgba(20,8,10,.6)"]); k.fillRect(0, 0, e.W, e.H);
          if (!e.vertical && !e.cuadrado) {
            for (var v = 0; v < 7; v++) { var vy = 640 + v * 21 + T.azar(v) * 8, vx = 1010 + T.azar(v + 3) * 40, vl = 380 + T.azar(v + 6) * 90, bj = (T.azar(v + 8) - 0.5) * 22; T.L(k, [vx + 5, vy + 9, vx + vl + 5, vy + bj + 9], "rgba(0,0,0,.5)", 13); T.L(k, [vx, vy, vx + vl, vy + bj], "#2f2d36", 13); T.L(k, [vx, vy - 1, vx + vl, vy + bj - 1], "#7d7b88", 8); T.L(k, [vx, vy - 3, vx + vl, vy + bj - 3], "#c9c7d3", 2); T.L(k, [vx, vy + 1, vx + vl, vy + bj + 1], "#3a3842", 2); }
            [[1050, 830, "#e0342c"], [1140, 846, "#ffc02e"], [1235, 822, "#2f9a55"], [1330, 850, "#2a66da"], [1420, 826, "#7a3fb8"], [1500, 850, "#f08a1e"]].forEach(function (q, n) { var p = [], N = 5; for (var i = 0; i < N; i++) { var a = i / N * T.TAU + n, l = 26 + T.azar(n * 9 + i) * 18; p.push(q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l * 0.8); } k.save(); k.translate(5, 8); T.F(k, T.P(p), "rgba(0,0,0,.45)"); k.restore(); T.F(k, T.P(p), T.lin(k, q[0] - 30, q[1] - 30, q[0] + 30, q[1] + 30, ["#ffffff", q[2], T.aHex(T.tono(q[2], -0.35))])); T.S(k, T.P(p), "rgba(255,255,255,.55)", 2); });
          }
          k.save(); k.translate(bx, by); k.scale(bs, bs); k.rotate(-0.012); k.shadowColor = "rgba(0,0,0,.6)"; k.shadowBlur = 26; k.shadowOffsetY = 9; T.F(k, T.R(-306, -352, 612, 704, 3), "#ece3cb"); k.shadowColor = "transparent"; for (var i = 0; i < 700; i++) { k.fillStyle = "rgba(110,80,40," + T.azar(i) * 0.09 + ")"; k.fillRect(-306 + T.azar(i + 1) * 612, -352 + T.azar(i + 2) * 704, 1 + T.azar(i + 3) * 9, 1.2); }
          [[-296, -342], [270, -342], [-296, 324], [270, 324]].forEach(function (p) { k.save(); k.translate(p[0] + 13, p[1] + 9); k.rotate(-0.6 + T.azar(p[0]) * 1.4); T.F(k, T.R(-34, -13, 68, 26), "rgba(226,196,120,.85)"); k.restore(); }); k.restore();
        });
        c.save(); c.translate(bx, by); c.scale(bs, bs); if (e.i < 3) c.drawImage(A.trazo, -LADO / 2, -ALTO / 2, LADO, ALTO); c.restore();
        var esH = !e.vertical && !e.cuadrado;
        /* plancha azul de donde salen los vidrios, y el cortador que marca */
        if (esH) {
          c.save(); c.translate(152, 420); c.rotate(-0.07); c.fillStyle = "rgba(10,4,10,.5)"; c.fillRect(-104, -190, 226, 406); c.beginPath(); c.rect(-113, -203, 226, 406); c.save(); c.clip(); c.drawImage(A.vidrio, 60, 120, 260, 420, -113, -203, 226, 406); c.fillStyle = T.alfa("#2a66da", 0.86); c.fillRect(-113, -203, 226, 406); c.globalCompositeOperation = "overlay"; c.fillStyle = T.lin(c, -110, -200, 110, 200, ["rgba(255,255,255,.75)", "rgba(255,255,255,0)", "rgba(255,255,255,.3)", "rgba(0,0,0,.3)"]); c.fillRect(-113, -203, 226, 406); c.restore(); T.S(c, T.R(-113, -203, 226, 406), "rgba(205,230,255,.7)", 3);
          var cor = []; for (i = 0; i <= 30; i++) cor.push(-70 + i * 4.7 + Math.sin(i * 0.3) * 24, 150 - i * 10.5); var kc = e.i === 1 ? (T.clamp(l1 / 3) * 2) % 1 : 1; if (T.trazar(c, cor, kc)) { c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2.5; c.stroke(); }
          var ci = Math.min(30, Math.floor(kc * 30)) * 2, hx = e.i === 1 ? cor[ci] : 40, hy = e.i === 1 ? cor[ci + 1] : 170; c.translate(hx, hy); c.rotate(e.i === 1 ? 0.5 : 1.2); cortador(c); c.restore();
        } else { c.save(); c.translate(e.vertical ? 800 : 838, e.vertical ? 1010 : 560); c.rotate(0.12); cortador(c); c.restore(); }
        /* vidrios: caen, quedan separados y se juntan cuando llega el plomo */
        c.save(); c.translate(bx, by); c.scale(bs, bs);
        if (pone <= 0) {
          var alPie = [], arriba = []; A.piezas.forEach(function (p) { var k = T.clamp((l1 - p.orden * 2.45) / 0.55); if (k > 0) (k < 1 ? arriba : alPie).push([p, k]); });
          alPie.concat(arriba).forEach(function (a) {
            var p = a[0], k = T.sal(a[1]), z = 1 - k, x = p.x, y = p.y, fr = T.suave((cierra * 1.25 - frente(p.x, p.y)) / 0.12), sep = 1 - fr * 0.06, gx = p.x * (1.055 - 0.055 * fr), gy = p.y * (1.055 - 0.055 * fr);
            x = gx + z * (esH ? -420 - p.x * 0.6 : (p.n % 2 ? 1 : -1) * 260); y = gy - z * 160 - Math.sin(k * Math.PI) * 70; var g = z * (p.n % 2 ? 2.2 : -1.8), sc = sep * (1 + z * 0.55), m = p.m;
            c.save(); c.globalAlpha = 0.5; c.translate(x + 3 + z * 46, y + 4 + z * 70); c.rotate(g); c.scale(sc, sc); c.drawImage(p.s, -m, -m, m * 2, m * 2); c.restore();
            c.save(); c.translate(x, y); c.rotate(g + (1 - fr) * (T.azar(p.n) - 0.5) * 0.05); c.scale(sc, sc); c.drawImage(p.c, -m, -m, m * 2, m * 2); c.restore();
          });
        }
        if (cierra > 0 && pone <= 0) {
          c.save(); c.beginPath(); var bor = []; for (i = 0; i <= 24; i++) { var fy = 340 - i * 28.4; bor.push(-300 + (cierra * 1.25 * 1.0 - (340 - fy) / 680 * 0.55 - 0.02 + (i % 2) * 0.012) / 0.6 * 600, fy); } c.moveTo(-320, 340); for (i = 0; i < bor.length; i += 2) c.lineTo(bor[i], bor[i + 1]); c.lineTo(-320, -345); c.closePath(); c.clip(); c.drawImage(A.plomo, -LADO / 2, -ALTO / 2, LADO, ALTO); c.restore();
          if (cierra < 1) { var iy = 120 + Math.sin(t * 2.3) * 190, ix = -300 + (cierra * 1.25 - (340 - iy) / 680 * 0.55 - 0.02) / 0.6 * 600; ix = T.clamp(ix, -270, 270); T.F(c, T.C(ix, iy, 60), T.rad(c, ix, iy, 2, 60, ["rgba(255,240,190,.95)", "rgba(255,140,40,.45)", "rgba(255,120,20,0)"])); for (i = 0; i < 7; i++) { var hu = (t * 0.7 + i / 7) % 1; T.F(c, T.C(ix + Math.sin(hu * 5 + i) * 22, iy - hu * 190, 8 + hu * 34), "rgba(235,230,235," + 0.16 * (1 - hu) + ")"); } T.F(c, T.C(ix, iy, 6), "#f3f1f7"); c.save(); c.translate(ix, iy); c.rotate(0.55); soldador(c); c.restore(); }
        }
        c.restore(); c.restore();
      }
      /* el vitral terminado sube de la mesa a la pared */
      if (e.i === 3 && pone < 1) { var a = L.mesa, d = L.pared, ax = T.lerp(a[0], d[0], pone), ay = T.lerp(a[1], d[1], pone) - Math.sin(pone * Math.PI) * 40, as = T.lerp(a[2], d[2], pone); c.save(); c.translate(ax + 26 * (1 - pone) + 6, ay + 40 * (1 - pone) + 6); c.scale(as, as); c.globalAlpha = 0.45; T.F(c, arco(1.01), "#000"); c.restore(); panel(A.vidrio, ax, ay, as); c.save(); c.globalAlpha = pone * 0.5; c.translate(ax, ay); c.scale(as, as); T.F(c, arco(1), "#0b0914"); c.restore(); panel(A.plomo, ax, ay, as); }

      function frente(x, y) { return (x + 300) / 600 * 0.6 + (340 - y) / 680 * 0.55; }
      function cortador(c) { c.save(); T.F(c, T.P([-5, -6, 5, -6, 3, 0, -3, 0]), "#e8e8ee"); c.translate(0, -6); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(6, -170, 22, 168); T.F(c, T.P([-9, -44, 9, -44, 6, 0, -6, 0]), T.lin(c, -9, 0, 9, 0, ["#8d8f98", "#f2f3f7", "#6d6f78"])); T.F(c, T.R(-13, -186, 26, 146, 12), T.lin(c, -13, 0, 13, 0, ["#7a3f1c", "#d0813c", "#6a3214"])); T.F(c, T.R(-14, -64, 28, 12, 3), "#c9a24a"); c.restore(); }
      function soldador(c) { c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(14, -250, 26, 220); T.F(c, T.P([0, 0, 9, -26, 9, -56, -9, -56, -9, -26]), T.lin(c, -9, 0, 9, 0, ["#8a4a24", "#f0a060", "#7a3a1a"])); T.F(c, T.R(-12, -140, 24, 86, 4), T.lin(c, -12, 0, 12, 0, ["#5b5e68", "#dfe2ea", "#4b4e58"])); T.F(c, T.R(-17, -280, 34, 144, 14), T.lin(c, -17, 0, 17, 0, ["#26201e", "#6a4a3a", "#1c1614"])); }

      /* letras */
      if (e.i === 0) cartela(c, e.titulo, L.titulo, e.k(0, 0.55, 0.1) * (1 - e.kl(0, 0.3, e.dur - 0.3)));
      else { cartela(c, e.titulo, L.chico, e.k(1, 0.5)); c.save(); c.translate(0, (1 - e.k(e.i, 0.5, 0.1)) * -26); cartela(c, e.txt, L.txt, e.k(e.i, 0.4, 0.1)); c.restore(); }
    }
  });
})();
