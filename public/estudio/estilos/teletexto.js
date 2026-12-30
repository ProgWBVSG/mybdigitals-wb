/* Teletexto · ¿Cómo se arma un pronóstico? Grilla de letras de 16 × 20 y mosaicos de 2 × 3 por letra, ocho colores. */
(function () {
  var T = MybMotor.T;
  /* Letra de pixeles: cada signo se dibuja una vez al tamaño justo, sin suavizar, y avanza de a pixeles enteros. */
  var med = T.lienzo(4, 4).getContext("2d"), signos = {};
  function letra(fam, tam, peso, sy) { return { f: (peso || 400) + " " + tam + 'px "' + fam + '", monospace', tam: tam * (sy || 1), sy: sy || 1 }; }
  function firma(f) { med.font = f.f; return f.f + f.sy + Math.round(med.measureText("mÑ¿W").width * 8); }
  function signo(ch, f, color, fi) {
    var k = fi + color + ch, s = signos[k]; if (s) return s;
    med.font = f.f; var a = Math.max(1, Math.round(med.measureText(ch).width)), w = a + 6, h = Math.ceil(f.tam * 1.7), n = T.lienzo(w, h), q = n.getContext("2d", { willReadFrequently: true });
    q.font = f.f; q.textBaseline = "alphabetic"; q.fillStyle = "#fff"; q.scale(1, f.sy); if (f.propio && f.propio[ch]) f.propio[ch].forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (r[x] === "x") q.fillRect(3 + x, Math.ceil(f.tam * 1.25) - f.propio[ch].length - (f.sube || 0) + y, 1, 1); }); else q.fillText(ch, 3, Math.ceil(f.tam * 1.25) / f.sy);
    var d = q.getImageData(0, 0, w, h), r = T.rgb(color);
    for (var i = 0; i < d.data.length; i += 4) { var v = d.data[i + 3] > 118; d.data[i] = r[0]; d.data[i + 1] = r[1]; d.data[i + 2] = r[2]; d.data[i + 3] = v ? 255 : 0; }
    q.putImageData(d, 0, 0); var g = T.lienzo(w, h); g.getContext("2d").drawImage(n, 0, 0); return (signos[k] = { n: g, a: a });
  }
  /* y = renglón de apoyo; n = cuántas letras se ven */
  function escribir(c, txt, x, y, f, color, n) {
    var fi = firma(f), b = Math.ceil(f.tam * 1.25); txt = String(txt);
    for (var i = 0; i < txt.length && (n === undefined || i < n); i++) { var s = signo(txt[i], f, color, fi); if (txt[i] !== " ") c.drawImage(s.n, Math.round(x) - 3, Math.round(y) - b); x += s.a; }
    return x;
  }
  function ancho(txt, f) { med.font = f.f; var w = 0; for (var i = 0; i < txt.length; i++) w += Math.max(1, Math.round(med.measureText(txt[i]).width)); return w; }
  function cortar(txt, w, f) { var o = [], a = ""; String(txt).split(/\s+/).forEach(function (p) { var q = a ? a + " " + p : p; if (a && ancho(q, f) > w) { o.push(a); a = p; } else a = q; }); if (a) o.push(a); return o; }
  /* primera letra de la lista que entra en w × max renglones; empareja los renglones */
  function entra(txt, w, max, fs) {
    for (var i = 0; i < fs.length; i++) {
      var l = cortar(txt, w, fs[i]), m = Math.max.apply(0, l.map(function (s) { return ancho(s, fs[i]); }));
      if ((l.length <= max && m <= w) || i === fs.length - 1) { for (var a = m - 2; a > m * 0.5; a -= 3) { var o = cortar(txt, a, fs[i]); if (o.length !== l.length) break; l = o; } return { f: fs[i], l: l, w: Math.max.apply(0, l.map(function (s) { return ancho(s, fs[i]); })) }; }
    }
  }
  /* agranda la tela con pixeles duros a cualquier tamaño, sin columnas desparejas */
  function ampliar(c, n, x, y, W, H) {
    var m = c.getTransform(), k = (W * Math.hypot(m.a, m.b)) / n.width, e = Math.max(1, Math.ceil(k - 0.02));
    c.save();
    if (Math.abs(k - e) < 0.02 || k > 7) { c.imageSmoothingEnabled = false; c.drawImage(n, x, y, W, H); }
    else { var g = T.tela("px-grande", n.width * e, n.height * e), q = g.getContext("2d"); q.imageSmoothingEnabled = false; q.drawImage(n, 0, 0, g.width, g.height); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "low"; c.drawImage(g, x, y, W, H); }
    c.restore();
  }
  /* dibujo hecho a mano: renglones de letras + paleta; da = espejado */
  function figura(clave, filas, pal, da) {
    return T.hacer(clave + (da ? "<" : ""), filas[0].length, filas.length, function (k, w) { filas.forEach(function (r, y) { for (var x = 0; x < r.length; x++) if (pal[r[x]]) { k.fillStyle = pal[r[x]]; k.fillRect(da ? w - 1 - x : x, y, 1, 1); } }); });
  }
  var K = "#000000", BL = "#ffffff", AM = "#ffff00", CI = "#00ffff", VE = "#00ff00", MA = "#ff00ff", RO = "#ff0000", AZ = "#0000ff";
  var F1 = letra("VT323", 40, 400, 0.625), F2 = letra("VT323", 40, 400, 1.25), F4 = letra("VT323", 80, 400, 0.625), PX = 16, PY = 20;
  var B = function (c, x, y, w, h, k) { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  /* renglón y columna → letra. doble alto ocupa dos renglones */
  function pon(c, s, col, fila, k, n) { escribir(c, s, col * PX, fila * PY + 16, F1, k, n); }
  function ponD(c, s, col, fila, k, n) { escribir(c, s, col * PX, fila * PY + 33, F2, k, n); }
  /* mosaico: x en medias letras, y en tercios de renglón */
  function mo(c, x, y, k) { x = Math.round(x); y = Math.round(y); var f = Math.floor(y / 3), j = y - f * 3; c.fillStyle = k; c.fillRect(x * 8, f * PY + [0, 7, 13][j], 8, [7, 6, 7][j]); }
  function dibujo(c, filas, x, y, pal) { filas.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (pal[r[i]]) mo(c, x + i, y + j, pal[r[i]]); }); }

  /* contorno de la Argentina en longitud y latitud */
  var TIERRA = [-66.2, -21.8, -64.3, -22.8, -62.8, -22, -61, -23.8, -57.7, -25.3, -58.6, -27.3, -56, -27.3, -55.7, -26.6, -54.6, -25.6, -53.7, -26.8, -54.2, -27.5, -55.8, -28.3, -57.6, -30.2, -58.1, -32.9, -58.4, -34.2, -57.1, -35.5, -56.7, -36.5, -57.6, -38.1, -59, -38.7, -62, -39, -62.2, -40.6, -65, -41, -63.7, -42.5, -65, -43.2, -65.4, -45, -67.5, -46, -65.8, -47.5, -67.7, -49.8, -69, -51, -68.4, -52.3, -71.9, -52, -72.3, -51, -73.4, -49.5, -72.2, -48, -71.7, -46.5, -71.5, -44.5, -71.9, -42, -71.5, -40, -70.9, -38.5, -70.2, -36, -69.8, -33.5, -70.3, -31.5, -69.8, -29.5, -68.5, -27, -68.4, -24.5, -67.2, -23];
  var ISLAS = [[-68.6, -52.7, -68.6, -54.9, -65, -54.8, -67.6, -53.6], [-61, -51.3, -57.8, -51.3, -57.8, -52.3, -61, -52.3]];
  var CIUDAD = [[-65.4, -24.8, 28], [-64.2, -31.4, 24], [-68.8, -32.9, 22], [-58.6, -34.6, 21], [-71.3, -41.1, 9], [-67.5, -45.9, 12], [-68.3, -54.6, 4], [-58.9, -27.5, 30]];
  var dentro = function (p, x, y) { for (var i = 0, j = p.length - 2, d = false; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) d = !d; return d; };
  function mapa(filas, cols) {
    var pr = mapa[filas + "x" + cols]; if (pr) return pr;
    var esc = (filas * 20) / 34.4, x0 = -64 - (cols * 8) / (esc * 0.78) / 2, o = { m: [], lugar: function (lo, la) { return [((lo - x0) * esc * 0.78) / 8, ((-21.2 - la) * esc) / (20 / 3)]; } };
    for (var y = 0; y < filas * 3; y++) { o.m[y] = []; for (var x = 0; x < cols; x++) { var lo = x0 + ((x + 0.5) * 8) / (esc * 0.78), la = -21.2 - ((y + 0.5) * (20 / 3)) / esc, a = dentro(TIERRA, lo, la) || ISLAS.some(function (p) { return dentro(p, lo, la); }), oeste = la > -56 && lo < -64 && !a && lo > -75.2 + Math.max(0, -40 - la) * 0.12 + (la > -30 ? (la + 30) * 0.28 : 0), este = !a && lo > -64 && la > -34.6 && lo < -51 + (la + 34) * 0.25; o.m[y][x] = a ? 1 : oeste || este ? 2 : 0; } }
    return (mapa[filas + "x" + cols] = o);
  }
  var SOL = ["....a....", ".a..a..a.", "..aaaaa..", "..aaaaa..", "aaaaaaaaa", "..aaaaa..", "..aaaaa..", ".a..a..a."], NUBE = ["...bb....", "..bbbbb..", ".bbbbbbb.", "bbbbbbbbb", "bbbbbbbbb"], AGUA = ["c..c..c..", "..c..c..c"];
  function estacion(c, x, y, t, k) {
    /* torre de medición con aspas que giran, veleta y casilla */
    for (var j = 0; j < 17; j++) { mo(c, x + 9, y + 5 + j, BL); if (j > 3) { var a = Math.floor((j - 3) * 0.28); mo(c, x + 9 - a, y + 5 + j, BL); mo(c, x + 9 + a, y + 5 + j, BL); if (j % 4 === 0) for (var q = -a; q <= a; q++) mo(c, x + 9 + q, y + 5 + j, BL); } }
    var g = Math.floor(t * 8) % 4, L = [7, 5, 1, 5][g]; for (var i = -L; i <= L; i++) mo(c, x + 9 + i, y + 4, CI); [[-L, 1], [L, 1]].forEach(function (p) { for (var a = -1; a < 1; a++) for (var b = 0; b < 3; b++) mo(c, x + 9 + p[0] + a + (p[0] > 0 ? 1 : 0), y + 3 + b, g === 2 ? BL : MA); });
    for (i = 0; i < 9; i++) for (j = 0; j < 7; j++) mo(c, x + 19 + i, y + 13 + j, j === 0 ? BL : j % 2 ? BL : k); for (j = 0; j < 3; j++) { mo(c, x + 20, y + 20 + j, BL); mo(c, x + 26, y + 20 + j, BL); }
    for (i = -1; i < 30; i++) mo(c, x + i, y + 22, VE);
  }
  function compu(c, x, y, t, k) {
    for (var j = 0; j < 14; j++) for (var i = 0; i < 24; i++) { var bor = j < 1 || j > 12 || i < 1 || i > 22; mo(c, x + i, y + j, bor ? BL : j < 2 || j > 11 || i < 2 || i > 21 ? K : ((i + Math.sin(j * 0.7 + t * 2) * 3 - t * 9) % 9 + 9) % 9 < 3 ? CI : (i + j) % 5 === 0 ? AZ : K); }
    for (i = 9; i < 15; i++) { mo(c, x + i, y + 14, BL); mo(c, x + i, y + 15, BL); } for (i = 3; i < 21; i++) mo(c, x + i, y + 16, BL); for (i = 0; i < 24; i++) { mo(c, x + i, y + 18, MA); mo(c, x + i, y + 19, i % 2 ? MA : BL); mo(c, x + i, y + 20, MA); }
  }
  /* tele: letra que chorrea un poco de color, líneas, máscara de tres colores y vidrio apenas curvo */
  var TV = "uniform sampler2D tx;uniform vec2 S;vec3 m(vec2 u){vec2 g=u*S-.5,i=floor(g),f=fract(g);vec2 k=clamp((f-.5)*max(R/S,vec2(1.))+.5,0.,1.);return textureLod(tx,(i+k+.5)/S,0.).rgb;}\n" +
    "vec4 pinta(vec2 p){vec2 v=p/R,q=v*2.-1.;q*=1.03+.02*q.yx*q.yx;vec2 u=q*.5+.5;vec2 dx=vec2(1./S.x,0.);vec3 a=m(u),b=vec3(m(u-dx*1.1).r,m(u).g,m(u+dx*.8).b);vec3 c=mix(a,b,.55);vec3 l=textureLod(tx,u,3.).rgb*.5+textureLod(tx,u,5.).rgb*.7;c+=l*.2;" +
    "float li=.5+.5*cos(u.y*S.y*6.2832);c*=mix(1.,.8+.28*li,step(1.6,R.y/S.y));float t3=mod(floor(p.x),3.);c*=vec3(.94)+.1*vec3(t3<.5,t3>.5&&t3<1.5,t3>1.5);c+=.012+.016*hash(p+t);c*=1.-.33*pow(length(q)*.72,4.);vec2 e=abs(q);float bo=smoothstep(1.03,1.,max(e.x,e.y));c*=bo;c+=.035*smoothstep(.7,0.,length(v-vec2(.2,.92)))*bo;return vec4(c,1.);}";

  MybMotor.registrar("teletexto", {
    fuentes: ["VT323"],
    dibujar: function (cc, e) {
      var v = e.vertical, u = e.cuadrado, W = Math.round(e.W / 2.5 / 8) * 8, H = Math.round(e.H / 2.5), C = Math.floor(W / PX), RN = Math.floor(H / PY), n = T.tela("teletexto", W, H), c = n.getContext("2d"), t = Math.floor(e.t * 12) / 12, ac = e.ac(AM), i, j, x, y;
      B(c, 0, 0, W, H, K); var ox = Math.floor((W - C * PX) / 2);
      c.save(); c.translate(ox, 0);
      /* cabecera con reloj */
      var f0 = v ? 3 : 0, seg = 13 + Math.floor(t); pon(c, v || u ? "P401" : "P401  TELETEXTO", 1, f0, BL); pon(c, "10:24:" + ("0" + seg).slice(-2), C - 9, f0, ac);
      if (e.i === 0) {
        var o = entra(e.titulo, W - PX * (v || u ? 0 : 15), v ? 5 : 4, v || u ? [F4, F2] : [F4, F2]), alto = 2, f1 = v ? 7 : u ? 3 : Math.max(2, Math.round((RN - o.l.length * 2.4) / 2) - 1), vis = Math.floor(e.lt * 34);
        for (x = 0; x < C * 2; x++) { mo(c, x, (f0 + 1) * 3 + 1, AZ); mo(c, x, (f0 + 1) * 3 + 2, AZ); }
        o.l.forEach(function (s, i) { if (vis > 0) escribir(c, s, v || u ? Math.round((W - ancho(s, o.f)) / 2) - ox : PX, (f1 + i * 2.5) * PY + 34, o.f, i === o.l.length - 1 ? ac : BL, vis); vis -= s.length; });
        /* sol y nube con lluvia en mosaico, al doble */
        var gx = v ? 9 : u ? 13 : C * 2 - 27, gy = v ? 54 : u ? 36 : 12, G = function (f, dx, dy, pal, z) { f.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (pal[r[i]]) for (var a = 0; a < z; a++) for (var b = 0; b < z; b++) mo(c, gx + dx + i * z + a, gy + dy + j * z + b, pal[r[i]]); }); };
        var baja = Math.round((1 - T.sal((e.lt - 0.2) / 0.8)) * 12); G(SOL, 8 + baja, 0, { a: Math.floor(t * 3) % 2 ? AM : "#ffff00" }, 2); if (Math.floor(t * 3) % 2) [[15, -2], [28, 7]].forEach(function (q) { mo(c, gx + q[0] + baja, gy + q[1], AM); });
        G(NUBE, 0 - baja, 9, { b: BL }, 2); for (j = 0; j < (u ? 5 : 9); j++) for (i = 0; i < 6; i++) if ((j + i * 2 + Math.floor(t * 9) * 2) % 4 < 2) mo(c, gx + 1 + i * 3 - (j >> 2) - baja, gy + 20 + j, CI);
        for (x = 0; x < C * 2; x++) { var ola = Math.floor(Math.sin(x * 0.35 + t * 2) * 1.2 + 1.5), fy = (v ? 27 : RN - 1) * 3; if (!u) for (j = 0; j < 3 - ola + 1; j++) mo(c, x, fy + ola + j - 1, VE); }
      } else {
        /* título en franja */
        var tl = entra(e.titulo, (C - 1) * PX, 2, [F1]).l, ft = f0 + 1; B(c, -ox, ft * PY, W, tl.length * PY, AZ); tl.forEach(function (s, i) { pon(c, s, v || u ? Math.floor((C - s.length) / 2) : 1, ft + i, BL); });
        var f2 = ft + tl.length, mcol = v || u ? C : 22, mf = u ? 9 : v ? 15 : RN - f2, M = mapa(mf, mcol * 2), hoja = e.desde(3), carga = Math.floor(T.clamp(hoja / 0.7) * RN), d1 = e.desde(1), d2 = e.desde(2);
        /* leyenda en doble alto */
        var lc = v || u ? 0 : 23, lw = (v || u ? C : 17), lf = v ? 22 : u ? RN - 5 : f2 + 1, max = u ? 2 : 4;
        if (e.i === 3 && !v && !u) { lc = 1; lw = C - 2; lf = f2; max = 1; }
        var g = entra(e.txt, lw * PX, max, [F2, F1]), van = Math.floor((e.lt - 0.1) * 30);
        /* mapa */
        if (hoja < 0.7) {
          c.save(); c.beginPath(); c.rect(0, Math.max(f2, f2 + carga) * PY, mcol * PX, H); c.clip();
          var frente = d2 < 0 ? -9 : d2 * 17 - 6;
          for (y = 0; y < mf * 3; y++) for (x = 0; x < mcol * 2; x++) {
            var q = M.m[y][x], k = q === 1 ? VE : q === 0 ? AZ : null, w = d1 * 60 - y * 1.1; if (w < 0 && e.i === 1) k = null;
            var fr = x + (mf * 3 - y) * 0.55 + Math.sin(y * 0.4 + t) * 2.2, dd = frente * 1.4 - fr;
            if (d2 > 0) { if (dd > 0 && dd < 5) k = CI; else if (dd >= 5 && dd < 14 && (x + y + Math.floor(t * 6)) % 3 === 0) k = CI; else if (dd >= 5 && q === 1 && (x + y) % 2) k = "#00ff00"; var de = dd + 11; if (dd < -3 && dd > -7) k = (x + y) % 2 ? RO : k; }
            if (k) mo(c, x, y + f2 * 3, k);
          }
          /* casilleros del modelo */
          if (d2 > 0) { var gr = T.clamp(d2 / 0.8); c.fillStyle = K; for (x = 0; x <= mcol * gr; x += 2) c.fillRect(x * PX - 1, f2 * PY, 2, mf * PY); for (y = 0; y <= mf * gr; y += 2) c.fillRect(0, (f2 + y) * PY - 1, mcol * PX, 2); }
          CIUDAD.forEach(function (q, i) { if (u && (i === 5 || i === 2)) return; var p = M.lugar(q[0], q[1]), a = Math.round(p[0] / 2 - 0.5), b = Math.round(p[1] / 3 - 0.5), s = d1 - 0.7 - i * 0.18; a = T.clamp(a, 0, mcol - 2); b = T.clamp(b, 0, mf - 1); if (s < 0) return; var fr = p[0] + (mf * 3 - p[1]) * 0.55, pas = d2 > 0 && frente * 1.4 - fr > 2, hora = d2 > 0 ? 2 : Math.floor(T.clamp((d1 - 2.2) / 0.5, 0, 2.99)), val = q[2] + (pas ? -8 : hora * (i % 2 ? 1 : 0)); var s2 = String(val); if (s2.length < 2) s2 = " " + s2; B(c, a * PX - 2, (f2 + b) * PY, 36, PY, s < 0.2 ? ac : K); pon(c, s2, a, f2 + b, s < 0.2 ? K : pas ? CI : ac); });
          c.restore();
        }
        if (hoja > 0) {
          /* diez días: el dibujo se vuelve pregunta y la barra se achica */
          var nd = 10, an = Math.floor((C * 2 - 2) / nd), x0 = Math.floor((C * 2 - an * nd) / 2), base = v ? 20 * 3 : u ? (RN - 6) * 3 : (RN - 1) * 3, ar = v ? (f2 + 1) * 3 : u ? f2 * 3 + 1 : (f2 + 3) * 3, alto2 = base - ar - (v || u ? 9 : 12) - 1;
          for (i = 0; i < nd; i++) {
            var ap = T.sal((hoja - 0.5 - i * 0.16) / 0.4); if (ap <= 0) continue; var seguro = [1, 0.97, 0.94, 0.9, 0.84, 0.76, 0.66, 0.46, 0.38, 0.3][i], h = Math.round(alto2 * seguro * ap), col = i < 4 ? VE : i < 7 ? ac : RO, X = x0 + i * an, vib = i > 6 ? Math.round(Math.sin(t * 9 + i * 2) * 1.6) : 0;
            for (j = 0; j < h + vib; j++) for (x = 0; x < an - (an > 5 ? 2 : 1); x++) if (i < 7 || (x + j) % 2 === 0) mo(c, X + x + (an > 5 ? 0 : 0), base - 1 - j, col);
            var cx = (X + (an - (an > 5 ? 2 : 1)) / 2) * 8; escribir(c, String(i + 1), cx - (i > 8 ? 16 : 8), base / 3 * PY + 16, F1, i > 6 ? RO : BL);
            if (i > 6) { if (Math.floor(t * 3 + i) % 9) { if (an > 5) escribir(c, "?", cx - 16, (ar / 3) * PY + 34, F4, MA); else ponD(c, "?", cx / PX - 0.5, Math.floor(ar / 3), MA); } }
            else if (an > 5) { var es = [0, 0, 1, 2, 1, 0, 2][i]; if (es === 0) dibujo(c, ["..a..", "aaaaa", ".aaa.", "aaaaa", "..a.."], X, ar + 1, { a: AM }); else { dibujo(c, [".bb..", "bbbbb", "bbbbb"], X, ar + 1, { b: BL }); if (es === 2) dibujo(c, ["c.c.c", ".c.c."], X, ar + 4 + (Math.floor(t * 6) % 2), { c: CI }); } }
            else { es = [0, 0, 1, 2, 1, 0, 2][i]; dibujo(c, es ? ["bb.", "bbb"] : ["a.a", "aaa", "aaa"], X, ar + 1, { a: AM, b: BL }); if (es === 2) dibujo(c, ["c.c"], X, ar + 3 + (Math.floor(t * 6) % 2), { c: CI }); }
          }
          for (x = 0; x < C * 2; x++) if (hoja < 0.7) mo(c, x, carga * 3, x % 2 ? BL : AZ);
        }
        /* dibujo de la derecha */
        if (!v && !u && e.i < 3 && lf + g.l.length * 2 <= RN - 8) { var ay = (RN - 8) * 3 - 1; if (e.i === 1) estacion(c, 49, ay, t, AZ); else compu(c, 50, ay + 1, t, CI); }
        if (e.i === 3 && !v && !u) { }
        /* páginas, con la actual encendida */
        if (v) { var cp = 2; [["Mapa", RO], ["Aire", VE], ["Semana", CI]].forEach(function (q, i) { if (e.i === i + 1) { B(c, cp * PX - 4, 29 * PY, q[0].length * PX + 8, PY, q[1]); } pon(c, q[0], cp, 29, e.i === i + 1 ? K : q[1]); cp += q[0].length + 2; }); }
        var qd = van; g.l.forEach(function (s, i) { if (qd > 0) { var ff = lf + i * (g.f === F2 ? 2 : 1), xx = v || u || e.i === 3 ? Math.round((C * PX - ancho(s, g.f)) / 2) : lc * PX; if (v || u) B(c, -ox, ff * PY, W, PY * 2, K); if (g.f === F2) escribir(c, s, xx, ff * PY + 33, F2, i === g.l.length - 1 ? ac : BL, qd); else escribir(c, s, xx, ff * PY + 16, F1, BL, qd); } qd -= s.length; });
      }
      c.restore(); n.vivo = true;
      T.sombreador(cc, "teletexto", TV, { tx: n, S: [W, H], t: Math.floor(e.t * 25) / 25 }, 0, 0, e.W, e.H, 1700);
    }
  });
})();
