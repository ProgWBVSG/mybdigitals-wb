/* Escritorio de los noventa · ¿Cómo era conectarse en los 90? Ventanas grises que se amontonan: casa, módem, foto y cartel de error. */
(function () {
  var T = MybMotor.T, FN = "Arimo", G = "#c0c0c0", GO = "#808080", NE = "#000000", BL = "#ffffff";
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
  var F = function (n) { return letra(FN, n, 700); };
  function B(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function relieve(c, x, y, w, h, hund) { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); var a = hund ? [GO, NE, BL, "#dfdfdf"] : ["#dfdfdf", BL, NE, GO]; B(c, x, y, w, h, G); B(c, x, y, w, 1, a[0]); B(c, x, y, 1, h, a[0]); B(c, x + 1, y + 1, w - 2, 1, a[1]); B(c, x + 1, y + 1, 1, h - 2, a[1]); B(c, x, y + h - 1, w, 1, a[2]); B(c, x + w - 1, y, 1, h, a[2]); B(c, x + 1, y + h - 2, w - 2, 1, a[3]); B(c, x + w - 2, y + 1, 1, h - 2, a[3]); }
  function centro(c, s, x, y, f, col) { return escribir(c, s, Math.round(x - ancho(s, f) / 2), y, f, col); }
  function cruz(c, x, y, col) { for (var i = 0; i < 7; i++) { B(c, x + i, y + i, 2, 1, col); B(c, x + 6 - i, y + i, 2, 1, col); } }
  function ventana(c, x, y, w, h, tit, col, f, apagada) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); relieve(c, x, y, w, h); var hb = Math.round(f.tam * 1.12) + 5; B(c, x + 3, y + 3, w - 6, hb, apagada ? GO : col); if (!apagada) for (var i = 0; i < 24; i++) B(c, x + w - 3 - (w * 0.55 * (24 - i)) / 24, y + 3, (w * 0.55) / 24 + 1, hb, T.mezcla(col, "#1c7fd0", i / 24));
    escribir(c, tit, x + 9, y + 3 + Math.round(hb / 2 + f.tam * 0.36), f, apagada ? G : BL); relieve(c, x + w - 21, y + 3 + (hb - 15) / 2, 16, 15); cruz(c, x + w - 17, y + 7 + (hb - 15) / 2, NE); return y + 3 + hb;
  }
  function boton(c, x, y, w, h, s, f, ap) { B(c, x - 1, y - 1, w + 2, h + 2, NE); relieve(c, x, y, w, h, ap); centro(c, s, x + w / 2 + (ap ? 1 : 0), y + Math.round(h / 2 + f.tam * 0.36) + (ap ? 1 : 0), f, NE); }
  var FLECHA = ["#...........", "##..........", "#o#.........", "#oo#........", "#ooo#.......", "#oooo#......", "#ooooo#.....", "#oooooo#....", "#ooooooo#...", "#oooooooo#..", "#ooooo#####.", "#oo#oo#.....", "#o#.#oo#....", "##..#oo#....", "#....#oo#...", ".....#oo#...", "......##...."];
  function mouse(c, x, y) { c.drawImage(figura("e95-fl", FLECHA, { "#": NE, o: BL }), Math.round(x), Math.round(y), 18, 25.5); }

  /* íconos: 32 × 32 aprox., hechos a rectángulos */
  function iCompu(c, x, y, on) { B(c, x + 2, y + 2, 28, 20, NE); B(c, x + 3, y + 3, 26, 18, G); B(c, x + 3, y + 3, 26, 1, BL); B(c, x + 3, y + 3, 1, 18, BL); B(c, x + 6, y + 6, 20, 12, NE); B(c, x + 7, y + 7, 18, 10, on ? "#00c8d8" : "#006878"); if (on) { B(c, x + 9, y + 9, 8, 1, BL); B(c, x + 9, y + 11, 12, 1, BL); } B(c, x + 12, y + 22, 8, 2, GO); B(c, x, y + 24, 32, 7, NE); B(c, x + 1, y + 25, 30, 5, G); B(c, x + 1, y + 25, 30, 1, BL); B(c, x + 20, y + 27, 8, 1, NE); B(c, x + 4, y + 27, 2, 1, "#00a000"); }
  function iModem(c, x, y, t, viva) { B(c, x, y + 10, 34, 14, NE); B(c, x + 1, y + 11, 32, 12, "#e8e0c8"); B(c, x + 1, y + 11, 32, 2, BL); B(c, x + 1, y + 20, 32, 3, "#a89f86"); B(c, x + 3, y + 15, 28, 4, "#2a2a2a"); for (var i = 0; i < 6; i++) B(c, x + 5 + i * 4, y + 16, 2, 2, viva && T.azar(Math.floor(t * 11) + i * 7) > 0.4 ? "#ff3a2a" : "#5c1410"); B(c, x + 28, y + 2, 1, 8, NE); B(c, x + 27, y + 1, 3, 2, NE); }
  function iTacho(c, x, y) { B(c, x + 7, y + 6, 18, 25, NE); B(c, x + 8, y + 9, 16, 21, "#9fb4b4"); for (var i = 0; i < 4; i++) B(c, x + 10 + i * 4, y + 11, 1, 17, "#5c7474"); B(c, x + 5, y + 5, 22, 4, NE); B(c, x + 6, y + 6, 20, 2, "#d8e4e4"); B(c, x + 13, y + 2, 6, 3, NE); }
  function iAviso(c, x, y, tipo) { var i, r = 15; for (i = -r; i <= r; i++) { var w = Math.round(Math.sqrt(r * r - i * i)); B(c, x + r - w, y + r + i, w * 2 + 1, 1, NE); } for (i = -r + 1; i < r; i++) { w = Math.round(Math.sqrt((r - 1) * (r - 1) - i * i)); B(c, x + r - w, y + r + i, w * 2 + 1, 1, tipo === "x" ? "#e01010" : BL); }
    if (tipo === "x") for (i = 0; i < 13; i++) { B(c, x + 8 + i, y + 9 + i, 4, 1, BL); B(c, x + 20 - i, y + 9 + i, 4, 1, BL); } else if (tipo === "i") { B(c, x + 13, y + 5, 5, 4, "#0000c0"); B(c, x + 11, y + 12, 7, 2, "#0000c0"); B(c, x + 13, y + 12, 5, 12, "#0000c0"); B(c, x + 11, y + 23, 9, 2, "#0000c0"); B(c, x + 20, y + 28, 5, 3, NE); B(c, x + 23, y + 30, 5, 3, NE); } }
  function interroga(c, x, y) { var i, r = 24; for (i = -r; i <= r; i++) { var w = Math.round(Math.sqrt(r * r - i * i)); B(c, x + r - w, y + r + i, w * 2 + 1, 1, NE); } for (i = -r + 2; i < r - 1; i++) { w = Math.round(Math.sqrt((r - 2) * (r - 2) - i * i)); B(c, x + r - w, y + r + i, w * 2 + 1, 1, BL); } for (i = 0; i < 12; i++) B(c, x + 30 + i, y + 40, 1, 14 - Math.abs(i - 3), NE); centro(c, "?", x + r + 1, y + 38, F(38), "#0000c0"); }

  /* persona de 14 × 30, de costado; pose: "pc" sentada, "tel" con tubo */
  function gente(c, x, y, pelo, ropa, pose, t, da) {
    var P = "#e8a878", S = "#b8744c", b = function (a, d, w, h, col) { B(c, da ? x + 16 - a - w : x + a, y + d, w, h, col); }; b(3, 0, 10, 4, pelo); b(2, 2, 4, 9, pelo); b(5, 3, 9, 9, P); b(11, 6, 2, 2, NE); b(14, 7, 1, 2, P); b(6, 11, 6, 2, S); b(11, 10, 2, 1, "#a03020");
    if (pose === "pc") { b(3, 13, 9, 12, ropa); b(10, 16 + (Math.floor(t * 7) % 2), 9, 3, P); b(4, 25, 13, 4, "#28407c"); b(14, 25, 4, 12, "#28407c"); b(14, 36, 7, 3, NE); b(0, 27, 12, 2, "#7a4a20"); b(1, 14, 2, 14, "#7a4a20"); b(2, 29, 2, 10, "#7a4a20"); b(9, 29, 2, 10, "#7a4a20"); }
    else { b(3, 13, 10, 14, ropa); b(4, 27, 4, 11, "#4a3060"); b(9, 27, 4, 11, "#4a3060"); b(3, 37, 6, 3, NE); b(9, 37, 6, 3, NE); if (pose === "tel") { b(10, 15, 3, 6, P); b(12, 10, 3, 7, P); b(13, 3, 3, 10, NE); b(12, 3, 2, 3, NE); b(12, 10, 2, 3, NE); } else { b(5, 15, 3, 10, P); } }
  }

  /* la casa en corte: la misma línea alimenta el teléfono y la compu */
  function casa(c, W, H, s) {
    var gx = Math.round(W / 2 - 98), gy = H - 14, i, j, t = s.t; for (i = 0; i < H; i += 4) B(c, 0, i, W, 4, T.mezcla("#101040", "#4a3a88", i / H)); for (i = 0; i < 46; i++) if (T.azar(i * 3) * H < H - 60) B(c, T.azar(i) * W, T.azar(i * 3) * (H - 50), 1 + (i % 7 === 0), 1 + (i % 7 === 0), (Math.floor(t * 2 + i) % 5) ? "#c8c8ff" : "#6868b8");
    B(c, W - 44, 12, 18, 18, "#fff4c0"); B(c, W - 47, 15, 24, 12, "#fff4c0"); B(c, W - 38, 17, 4, 4, "#e0cc88"); B(c, W - 32, 22, 3, 3, "#e0cc88"); B(c, 0, gy, W, 14, "#1c5c34"); for (i = 0; i < W; i += 5) B(c, i + (i % 3), gy, 2, 1, "#4aa860");
    /* poste y cable */
    var px = Math.max(12, gx - 34), py = gy - 104; B(c, px, py, 5, 104, "#5c3c1c"); B(c, px, py, 1, 104, "#9a6a38"); B(c, px - 9, py + 6, 23, 4, "#5c3c1c"); B(c, px - 8, py + 3, 3, 3, BL); B(c, px + 10, py + 3, 3, 3, BL);
    /* techo y paredes */
    for (i = 0; i < 26; i++) B(c, gx + 4 + (26 - i) * 2.2 - 8, gy - 100 + i, 204 - (26 - i) * 4.4, 1, i % 5 === 4 ? "#7c2010" : "#c84828"); B(c, gx - 4, gy - 74, 204, 3, "#5c1408"); B(c, gx, gy - 71, 196, 71, "#f0e0b8"); B(c, gx, gy - 71, 3, 71, "#a88850"); B(c, gx + 193, gy - 71, 3, 71, "#a88850");
    B(c, gx + 3, gy - 71, 92, 66, "#88b8c8"); B(c, gx + 100, gy - 71, 93, 66, "#e8c890"); for (i = 0; i < 7; i++) B(c, gx + 9 + i * 13, gy - 71, 2, 66, "#7aa8b8"); for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) B(c, gx + 107 + i * 15, gy - 64 + j * 15, 3, 3, "#d8a860"); B(c, gx + 3, gy - 5, 190, 5, "#8a5a30"); B(c, gx + 3, gy - 5, 190, 1, "#c89058");
    /* cuarto: mesa y compu */
    B(c, gx + 48, gy - 27, 44, 3, "#7a4a20"); B(c, gx + 51, gy - 24, 3, 19, "#5c3414"); B(c, gx + 86, gy - 24, 3, 19, "#5c3414"); iCompu(c, gx + 54, gy - 58, s.on); B(c, gx + 10, gy - 62, 18, 20, "#d83c6c"); B(c, gx + 12, gy - 60, 14, 16, "#ffd040"); B(c, gx + 16, gy - 56, 6, 8, "#3848c0"); gente(c, gx + 32, gy - 45, "#3a2010", "#e04848", "pc", s.on ? t : 0);
    /* cocina: teléfono de pared */
    var tx = gx + 172, ty = gy - 54; B(c, tx, ty, 16, 22, NE); B(c, tx + 1, ty + 1, 14, 20, s.on ? "#a0403c" : "#e04838"); for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) B(c, tx + 4 + i * 3, ty + 8 + j * 3, 2, 2, BL); if (!s.tubo) { B(c, tx - 1, ty - 3, 18, 5, NE); B(c, tx, ty - 2, 16, 2, "#ff8878"); }
    B(c, gx + 104, gy - 44, 20, 39, "#e8f0f0"); B(c, gx + 104, gy - 44, 20, 1, BL); B(c, gx + 104, gy - 30, 20, 1, GO); B(c, gx + 120, gy - 40, 2, 7, GO); B(c, gx + 120, gy - 27, 2, 9, GO); gente(c, gx + 147, gy - 45, "#8a8a98", "#3a9a6a", s.tubo ? "tel" : "", t); if (s.tubo) for (i = 0; i < 9; i++) B(c, gx + 162 + i * 1.6, gy - 34 + Math.round(Math.sin(i * 0.9) * 2 + i * 0.3), 2, 2, NE);
    /* recorrido del cable: calle → caja → teléfono o compu */
    var A = []; for (i = 0; i <= 20; i++) A.push([T.lerp(px + 11, gx + 97, i / 20), T.lerp(py + 5, gy - 74, i / 20) + Math.sin((i / 20) * Math.PI) * -2 + (i / 20) * 0]); var caja = [gx + 97, gy - 68], Rc = [[gx + 97, gy - 74], caja, [gx + 97, gy - 8], [gx + 70, gy - 8], [gx + 70, gy - 27]], Rt = [[gx + 97, gy - 74], caja, [gx + 180, gy - 68], [gx + 180, gy - 57]], pinta = function (P, col, g) { for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (var j = 0; j <= n; j++) B(c, T.lerp(a[0], b[0], j / n) - (g > 1 ? 1 : 0), T.lerp(a[1], b[1], j / n) - (g > 1 ? 1 : 0), g, g, col); } }; pinta(A, "#c8c8d8", 1); pinta(Rt, s.on ? "#8a7a68" : NE, 2); pinta(Rc, NE, 2);
    if (s.on) { pinta(A, "#ffe040", 2); pinta(Rc, "#ffe040", 2); var R = A.concat(Rc.slice(1)), L = [0]; for (i = 1; i < R.length; i++) L.push(L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); for (j = 0; j < 7; j++) { var d = ((t * 0.55 + j / 7) % 1) * L[L.length - 1]; for (i = 1; i < R.length - 1 && L[i] < d; i++); var q = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); B(c, T.lerp(R[i - 1][0], R[i][0], q) - 3, T.lerp(R[i - 1][1], R[i][1], q) - 3, 6, 6, NE); B(c, T.lerp(R[i - 1][0], R[i][0], q) - 2, T.lerp(R[i - 1][1], R[i][1], q) - 2, 4, 4, BL); } B(c, gx + 130, gy - 71, 6, 6, "#e8c890"); cruz(c, gx + 134, gy - 71, "#d00000"); cruz(c, gx + 135, gy - 71, "#d00000"); }
    B(c, gx + 93, gy - 73, 9, 10, NE); B(c, gx + 94, gy - 72, 7, 8, "#d8d0b8");
    if (s.globo) { var f = F(15), w = ancho(s.globo, f) + 14, bx = Math.min(W - w - 4, gx + 120), by = gy - 128; B(c, bx, by, w, 24, NE); B(c, bx + 1, by + 1, w - 2, 22, "#ffffe1"); B(c, bx + 34, by + 23, 8, 12, NE); B(c, bx + 35, by + 22, 6, 11, "#ffffe1"); escribir(c, s.globo, bx + 7, by + 17, f, "#c00000"); }
  }

  /* la foto que baja: lago con sierras, en pocos colores */
  function foto(w, h) { return T.hacer("e95-foto" + w + "x" + h, w, h, function (c) { var x, y, pal = ["#5c8ce0", "#8cb4f0", "#c8dcf8", "#f8e8c0", "#f8c888"]; for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var u = x / w, v = y / h, d = ((x & 1) * 2 + (y & 1) * 3 - (x & 1) * (y & 1) * 4) / 4 - 0.4, col, m1 = 0.36 - 0.2 * Math.abs(Math.sin(u * 5.2 + 0.6)) - 0.05 * Math.sin(u * 23) - 0.02 * Math.sin(u * 61), m2 = 0.5 - 0.09 * Math.abs(Math.sin(u * 7 + 2)) - 0.03 * Math.sin(u * 31), z = 0.56;
    if (v < m1) { col = pal[Math.max(0, Math.min(4, Math.floor(v * 9 + d * 0.9)))]; if (Math.hypot(u - 0.74, (v - 0.13) * h / w) < 0.05) col = "#fff8d0"; } else if (v < m2) col = v < m1 + 0.05 + d * 0.03 ? "#f4f8ff" : (Math.sin(u * 40 + v * 30) + d * 2 > 0.3 ? "#7c84b0" : "#5a6090"); else if (v < z) col = Math.sin(u * 90) + d * 2 > 0 ? "#2c6c3c" : "#1c4c2c"; else { var q = (v - z) / (1 - z), on = Math.sin(v * 160 + Math.sin(u * 14) * 3); col = on + d > 0.55 ? "#a8d0f0" : q < 0.35 + d * 0.2 ? "#4c84a8" : "#2c5c94"; if (Math.abs(u - 0.74) < 0.035 + 0.02 * Math.sin(v * 90) && on > -0.2) col = "#ffe8a8"; }
    var bx = (u - 0.3) / 0.13, by = (v - 0.72) / 0.05; if (Math.abs(bx) < 1 - Math.max(0, by) * 0.35 && by > 0 && by < 1) col = by < 0.3 ? "#f0d0a0" : "#a03c20"; if (v > 0.5 && v < 0.72 && Math.abs(u - 0.3) < 0.006) col = "#402010"; if (v > 0.52 && v < 0.7 && u > 0.31 && u < 0.31 + (v - 0.52) * 0.5) col = "#ffffff"; if (v > 0.9 - 0.05 * Math.sin(u * 9) && (u < 0.5 || v > 0.96)) col = Math.sin(u * 130 + v * 40) + d * 2 > 0 ? "#4c9c3c" : "#2c6c2c"; c.fillStyle = col; c.fillRect(x, y, 1, 1); } }); }

  MybMotor.registrar("escritorio95", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var v = e.vertical, u = e.cuadrado, W = v || u ? 360 : 640, H = v ? 640 : 360, t = e.t, lt = e.lt, n = T.tela("e95", W, H), q = n.getContext("2d", { willReadFrequently: true }), az = e.ac("#000080"), i, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), BT = 26;
      q.imageSmoothingEnabled = false; B(q, 0, 0, W, H, "#008080");
      /* íconos del escritorio */
      if (!u) { var ic = v ? [[36, 552], [150, 552], [262, 552]] : [[22, 18], [22, 104], [22, 190]]; [iCompu, iModem, iTacho].forEach(function (f, i) { f(q, ic[i][0], ic[i][1], t, true); if (!v) centro(q, ["Mi compu", "Módem", "Papelera"][i], ic[i][0] + 17, ic[i][1] + 48, F(13), BL); }); }
      /* barra de abajo */
      B(q, 0, H - BT, W, BT, G); B(q, 0, H - BT, W, 1, "#dfdfdf"); B(q, 0, H - BT + 1, W, 1, BL); relieve(q, 3, H - BT + 4, 62, BT - 7); escribir(q, "Inicio", 13, H - 8, F(14), NE); relieve(q, W - 62, H - BT + 4, 59, BT - 7, true); B(q, W - 60, H - BT + 6, 55, BT - 11, G); escribir(q, "21:" + (47 + Math.floor(t / 5)), W - 52, H - 8, F(14), NE);
      var bot = function (k, x, s, act, w) { if (k <= 0) return; relieve(q, x, H - BT + 4, w, BT - 7, act); escribir(q, s, x + 8, H - 8, F(13), NE); };
      if (!v && !u) { bot(d1, 72, "Conexión", e.i === 1, 96); bot(d2 - 0.1, 172, "Módem", e.i === 2, 84); bot(d3 - 0.1, 260, "Foto", e.i === 3, 70); }

      var MX, MY;
      if (e.i === 0) {
        /* cuadro de diálogo con la pregunta */
        var en = entra(e.titulo, v || u ? 258 : 372, v ? 5 : 4, [F(v ? 38 : u ? 34 : 40), F(30), F(24), F(20)]), lh = Math.round(en.f.tam * 1.16), dw = Math.min(W - 16, Math.max(en.w + 92, 250)), dh = 30 + 26 + en.l.length * lh + 52, x0 = Math.round((W + (v || u ? 0 : 70) - dw) / 2), y0 = Math.round(((v ? 600 : H - BT) - dh) / 2), ab = T.clamp(lt / 0.28);
        if (ab < 1) { q.strokeStyle = BL; var ww = dw * ab, hh = dh * ab; for (i = 0; i < ww; i += 4) { B(q, x0 + (dw - ww) / 2 + i, y0 + (dh - hh) / 2, 2, 2, BL); B(q, x0 + (dw - ww) / 2 + i, y0 + (dh + hh) / 2, 2, 2, BL); } for (i = 0; i < hh; i += 4) { B(q, x0 + (dw - ww) / 2, y0 + (dh - hh) / 2 + i, 2, 2, BL); B(q, x0 + (dw + ww) / 2, y0 + (dh - hh) / 2 + i, 2, 2, BL); } }
        else { ventana(q, x0, y0, dw, dh, "Pregunta", az, F(16)); interroga(q, x0 + 16, y0 + 46); var nn = Math.floor((lt - 0.28) / 0.024), y = y0 + 44 + Math.round(en.f.tam * 0.8); en.l.forEach(function (s) { escribir(q, s, x0 + 80, y, en.f, NE, nn); nn -= s.length + 1; y += lh; }); var ap = lt > 2.1; boton(q, x0 + dw / 2 - 48, y0 + dh - 40, 96, 27, "Aceptar", F(16), ap); }
        var km = T.suave((lt - 1.1) / 0.8); MX = T.lerp(W * 0.86, x0 + dw / 2 + 12, km); MY = T.lerp(H * (v ? 0.8 : 0.3), y0 + dh - 24, km);
      } else {
        var mx = v || u ? 6 : 86, my = v ? 54 : u ? 5 : 8, mw = v || u ? 348 : 548, mh = v ? 336 : u ? 218 : 226, ft = entra(e.titulo, mw - 40, 1, [F(20), F(18), F(16), F(14), F(12)]), k = T.clamp(d1 / 0.2);
        var cy = ventana(q, mx, my, mw, mh, ft.l[0] + (ft.l[1] ? "..." : ""), az, ft.f, e.i > 1 && false), cx = mx + 6, cw = mw - 12, ch = my + mh - cy - 6; cy += 2;
        var on = e.i > 1 || lt > 1.25, pre = e.i === 1 && lt > 1.1 && lt < 1.35, sw = v || u ? cw : 384, sh = v || u ? ch - 36 : ch, es = T.tela("e95-casa", sw - 4, sh - 4), eq = es.getContext("2d", { willReadFrequently: true }); eq.imageSmoothingEnabled = false;
        if (e.i === 1 || lt < 0.3) { var gl = e.i === 1 && lt > 2.3 ? ["¡Tu,", "¡Tu, tu,", "¡Tu, tu, tu!"][Math.min(2, Math.floor((lt - 2.3) / 0.22))] : ""; casa(eq, sw - 4, sh - 4, { t: t, on: on, tubo: on && (e.i > 1 || lt > 1.9), globo: gl }); relieve(q, cx, cy, sw, sh, true); q.drawImage(es, cx + 2, cy + 2);
          var est = !on ? "Sin conectar" : "Línea ocupada"; if (v || u) { boton(q, cx + cw - 112, cy + sh + 6, 108, 26, "Conectar", F(17), pre); escribir(q, est, cx + 8, cy + sh + 25, F(17), on ? "#c00000" : NE); MX = cx + cw - 44; MY = cy + sh + 20; } else { var rx = cx + sw + 8, rw = cw - sw - 8; relieve(q, rx, cy, rw, 88, true); B(q, rx + 2, cy + 2, rw - 4, 84, BL); iModem(q, rx + rw / 2 - 51, cy + 22, t, on); T.lerp(0, 1, 0); q.drawImage(n, rx + rw / 2 - 51, cy + 22, 34, 26, rx + rw / 2 - 34, cy + 16, 68, 52); B(q, rx + rw / 2 - 51, cy + 22, 17, 28, BL); boton(q, rx + 10, cy + 126, rw - 20, 32, "Conectar", F(18), pre); centro(q, est, rx + rw / 2, cy + 112, F(16), on ? "#c00000" : NE); MX = rx + rw / 2 + 14; MY = cy + 144; }
        }
        /* paso 2: ventana del módem */
        var wx = mx + (v || u ? 8 : 26), wy = cy + (v ? 10 : 4), ww2 = mw - (v || u ? 16 : 52), hh2 = my + mh - wy - (v ? 12 : 5);
        if (e.i === 2 || (e.i === 3 && lt < 0.3)) {
          var cy2 = ventana(q, wx, wy, ww2, hh2, "Módem", az, F(16)) + 4, bh = hh2 - (cy2 - wy) - (v ? 74 : 44), px = wx + 8, pw = ww2 - 16; relieve(q, px, cy2, pw, bh, true); B(q, px + 2, cy2 + 2, pw - 4, bh - 4, NE); var ln = e.i === 3 ? 9 : lt, ac = T.suave((ln - 1.5) / 1.2), md = v || u ? 0 : 58, ax = px + 8 + md, aw = pw - 16 - md * 2;
          if (md) { [[px + 10, "vos"], [px + pw - 78, "red"]].forEach(function (z, j) { var tm = T.tela("e95-mo", 34, 26), tq = tm.getContext("2d"); iModem(tq, 0, 0, t + j * 3, true); q.drawImage(tm, z[0], cy2 + bh / 2 - 38, 68, 52); }); ax += 24; aw -= 48; }
          for (i = 0; i < aw; i += 16) B(q, ax + i, cy2 + bh / 2, 6, 1, "#204020"); var am = bh * 0.2; [0, 1].forEach(function (j) { var y0 = cy2 + bh * T.lerp(j ? 0.74 : 0.27, 0.5, ac), col = j ? "#ff60d0" : "#40ff60", yp = null; for (var x = 0; x < aw; x += 1) { var xx = j ? aw - x : x, ph = t * 9, feo = Math.sin(xx * 0.31 - ph * 1.7) * Math.sin(xx * 0.093 + ph) + (T.azar(Math.floor(xx / 3) + Math.floor(t * 14) * 97 + j * 500) - 0.5) * 1.4, ok = Math.sin(x * 0.11 - ph), habla = j ? Math.sin(t * 5) < 0.2 : Math.sin(t * 5) > -0.2, val = T.lerp(feo * (habla || ac > 0.2 ? 1 : 0.15), ok, ac), y = y0 + val * am * (0.9 + 0.4 * ac), h = yp === null ? 2 : Math.max(2, Math.abs(y - yp)); B(q, ax + x, Math.min(y, yp === null ? y : yp), 2, h, col); yp = y; } });
          var gr = ac < 0.5 ? ["¡Iiiiiiii!", "¡Krrrrrr!", "¡Bi-bop!"][Math.floor(t * 2.4) % 3] : "¡Conectado!", fg = F(v ? 26 : 22), gx = ax + aw / 2; if (ac < 0.5) { var gw = ancho(gr, fg) + 16, gjx = Math.round(gx - gw / 2 + Math.sin(t * 40) * 2), gjy = Math.round(cy2 + bh / 2 - 15); B(q, gjx - 1, gjy - 1, gw + 2, 32, NE); B(q, gjx, gjy, gw, 30, "#ffff60"); escribir(q, gr, gjx + 8, gjy + 23, fg, NE); }
          var by = cy2 + bh + 7, kb = T.clamp((ln - 0.2) / 2.5), bw = v ? pw : pw - 128, nb = Math.floor((bw - 6) / 13); relieve(q, px, by, bw, 24, true); B(q, px + 2, by + 2, bw - 4, 20, BL); for (i = 0; i < Math.floor(nb * Math.floor(kb * 14) / 14); i++) B(q, px + 4 + i * 13, by + 4, 11, 16, az); var tb = kb >= 1 ? "¡Conectado!" : Math.floor(kb * 14) * 7 + " %"; if (v) centro(q, tb, px + pw / 2, by + 50, F(22), NE); else escribir(q, tb, px + bw + 10, by + 18, F(18), NE);
        }
        /* paso 3: la foto baja renglón por renglón */
        if (e.i === 3) {
          var ka = T.clamp(lt / 0.15); if (ka >= 1) {
            var cy3 = ventana(q, wx, wy, ww2, hh2, "Foto del lago", az, F(16)) + 4, ph3 = hh2 - (cy3 - wy) - (v ? 72 : 8), lado = v || u ? 0 : 150, pw3 = ww2 - 14 - lado, fx = wx + 7; if (u) { pw3 = ww2 - 14 - 108; lado = 108; } relieve(q, fx, cy3, pw3, ph3, true); B(q, fx + 2, cy3 + 2, pw3 - 4, ph3 - 4, BL); var fw = pw3 - 4, fh = ph3 - 4, im = foto(fw, fh), seg = T.clamp((lt - 0.25) / 2.35) * 46, ba = Math.floor((seg / 60) * fh / 3) * 3; if (ba > 0) q.drawImage(im, 0, 0, fw, ba, fx + 2, cy3 + 2, fw, ba); if (seg < 46) B(q, fx + 2, cy3 + 2 + ba, fw, 2, "#0000c0");
            var sg = "0:" + (seg < 10 ? "0" : "") + Math.floor(seg), corta = lt > 2.65, xx = v ? wx + ww2 / 2 : fx + pw3 + lado / 2 + 2, yy = v ? cy3 + ph3 + 30 : cy3 + (u ? 34 : 44); centro(q, sg, v ? xx - 80 : xx, yy + (v ? 8 : 0), F(v ? 36 : u ? 32 : 40), corta ? "#c00000" : NE); var pc = Math.floor((seg / 60) * 100) + " %"; centro(q, pc, v ? xx + 70 : xx, yy + (v ? 6 : 34), F(v ? 26 : 22), NE); var bx3 = v ? wx + 8 : fx + pw3 + 8, bw3 = v ? ww2 - 16 : lado - 8, by3 = v ? cy3 + ph3 + 44 : yy + 46; relieve(q, bx3, by3, bw3, 20, true); B(q, bx3 + 2, by3 + 2, bw3 - 4, 16, BL); for (i = 0; i < Math.floor(((bw3 - 6) / 11) * (seg / 60)); i++) B(q, bx3 + 4 + i * 11, by3 + 4, 9, 12, az);
            /* alguien levanta el tubo: se corta y los carteles se amontonan */
            var ne = corta ? Math.min(v ? 5 : 4, 1 + Math.floor((lt - 2.65) / 0.11)) : 0, ew = v || u ? 270 : 322, eh = 88; for (i = 0; i < ne; i++) { var ex = (v || u ? 14 : 150) + i * (v || u ? 14 : 22), ey = (v ? 120 : u ? 34 : 40) + i * 24, cy4 = ventana(q, ex, ey, ew, eh, "Error", az, F(16), i < ne - 1); iAviso(q, ex + 13, cy4 + 14, "x"); escribir(q, "Se cortó la conexión:", ex + 56, cy4 + 26, F(v || u ? 17 : 20), NE); escribir(q, "atendieron el teléfono", ex + 56, cy4 + 47, F(v || u ? 17 : 20), NE); }
            MX = T.lerp(W * 0.7, v || u ? 320 : 560, T.suave(lt / 2)); MY = T.lerp(H * 0.55, v ? 330 : 190, T.suave(lt / 2));
          }
        }
        if (e.i === 2) { MX = v || u ? W - 20 : mx + mw - 18; MY = my + mh * 0.6 + Math.cos(t * 1.3) * 12; }
        if (e.i === 1) { var k1 = T.suave((lt - 0.2) / 0.8), k2 = T.suave((lt - 1.7) / 0.8); MX = T.lerp(T.lerp(W * 0.5, MX, k1), W * 0.62, k2); MY = T.lerp(T.lerp(H * 0.6, MY, k1), my + mh + 4, k2); }
        /* la explicación, en su propia ventana de aviso */
        var ly = v ? 402 : u ? 227 : 240, lx = mx, lw = mw, lhh = v ? 132 : u ? 104 : 88, el = [v ? 34 : 31, 28, 25, 22, 19].reduce(function (a, z) { if (a) return a; var b = entra(e.txt, lw - 74, 4, [F(z)]); return z === 19 || (b.w <= lw - 74 && b.l.length * z * 1.1 < lhh - 16) ? b : null; }, null), l2 = Math.round(el.f.tam * 1.1); relieve(q, lx, ly, lw, lhh); B(q, lx + 3, ly + 3, lw - 6, 6, az); iAviso(q, lx + 16, ly + Math.round(lhh / 2) - 12, "i"); var m = Math.floor((lt - 0.1) / 0.02), yb = ly + 5 + Math.round((lhh - el.l.length * l2) / 2 + el.f.tam * 0.87); el.l.forEach(function (s) { escribir(q, s, lx + 62, yb, el.f, NE, m); m -= s.length + 1; yb += l2; });
      }
      if (MX !== undefined) mouse(q, MX, MY);
      ampliar(c, n, 0, 0, e.W, e.H);
    }
  });
})();
