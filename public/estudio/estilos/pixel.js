/* Aventura en pixel · ¿Cómo se arma un hábito? Todo se dibuja a 320 × 180 (o el alto que toque) y se agranda por 5. */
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
  var F1 = letra("Jersey 10", 18.667), F2 = letra("Jersey 15", 28), F3 = letra("Jersey 10", 37.333), P8 = letra("Press Start 2P", 8);
  var B = function (c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  var PAL = { k: "#1b1033", h: "#7a3b2a", H: "#a8583a", s: "#f2b98f", S: "#c98563", e: "#1b1033", w: "#ffffff", r: "#e8463c", R: "#ff8a5c", b: "#2f7fb8", B: "#59b4e0", d: "#1f4f86", p: "#3a2b5e", P: "#554284", f: "#5a3526", F: "#8a5836", g: "#ffcc33", m: "#e59a86" };
  var CUERPO = [
    ".....kkkkkk.....",
    "...kkhhHHhhkk...",
    "..khhHHhhhhhhk..",
    ".khhHhhhhhhhhk..",
    ".khhhhhhhhhhhhk.",
    ".khhhhhshssshhk.",
    ".khhhssssssssk..",
    ".khhssskssskSk..",
    "..khsssksssksk..",
    "..kkssssssssmk..",
    "...kSsmsssssk...",
    "....kkSSSSkk....",
    "...krrRRRrrrk...",
    "..krrrrrrrrRkk..",
    ".kFkbbrrbbBBbdk.",
    ".kFkbbbbbBBbbdk.",
    ".kfkdbbbbbbbdsk.",
    ".kkksdbbbbbddsk.",
    "...kkgggggggkk.."];
  var PIES = [
    ["...kpPPppPPpk...", "...kpPpkkpPpk...", "...kpPk..kpPk...", "...kffk..kffk...", "...kfFFk.kfFFk..", "...kkkkk.kkkkk.."],
    ["...kpPPppPPpkk..", "..kpPpkkkpPPPk..", ".kpPk....kkpPk..", ".kffk.....kffFk.", ".kfFk.....kkkkk.", ".kkk............"],
    ["...kkpPPPPpk....", "....kpPPpPk.....", "....kppkpPk.....", "....kffkffk.....", "....kfFFkFFk....", "....kkkkkkkk...."],
    ["...kpPPppPPpkk..", "..kpPPkkppPpk...", "..kpPk..kkpPpk..", "..kffk...kffFk..", "..kfFFk..kkkkk..", "..kkkkk........."]
  ];
  var FESTEJO = [".ss..kkkkkk..ss.", ".ks.khhHHhhk.sk."];
  function heroe(c, x, y, f, brazos) { c.drawImage(figura("heroe" + f, CUERPO.concat(PIES[f]), PAL), x - 8, y - 25); if (brazos) { [[-8, 0], [5, 1]].forEach(function (q) { B(c, x + q[0], y - 20, 3, 9, PAL.k); B(c, x + q[0] + (q[1] ? 0 : 1), y - 19, 2, 8, PAL.b); B(c, x + q[0] + (q[1] ? 0 : 1), y - 22, 2, 3, PAL.s); }); } }

  var LIBRO = [".kkkkkkkkkk.", "krrrrrrrrRRk", "krRggggggrRk", "krrgrrrrgrrk", "krrggggggrrk", "krrrrrrrrrrk", "krrrrrrrrrrk", "kddddddddddk", "kwwwwwwwwwwk", ".kkkkkkkkkk."];
  var BOTA = ["...kkkk.....", "...kbBk.....", "...kbBk.....", "...kbBkk....", "..kbbBBBkk..", "..kbbbbBBBk.", ".kwwwwwwwwwk", "..kkkkkkkkk."];
  var PLUMA = [".........kk.", ".......kkwk.", "......kwwwk.", ".....kwwSk..", "....kwwSk...", "...kwwSk....", "..kwSkk.....", "..kkk.......", ".kk.........", "k..........."];
  var RELOJ = ["...kkkk...", "..kwwwwk..", ".kwwkwwwk.", "kwwwkwwwwk", "kwwwkkkwwk", "kwwwwwwwwk", ".kwwwwwwk.", "..kwwwwk..", "...kkkk..."];
  var CALAVERA = ["Rr..Rr", "RrRRRr", ".RrRr.", "..Rr.."];
  function cofre(c, x, y, a) {
    var f = Math.floor(a * 3.99), o = "#5a2f1e", m = "#a4602f", l = "#d08a45", g = "#ffcc33";
    if (f < 2) { var h = f ? 6 : 9; B(c, x - 15, y - 13 - h, 30, h + 1, PAL.k); B(c, x - 14, y - 12 - h, 28, h - 1, m); B(c, x - 14, y - 12 - h, 28, 2, l); B(c, x - 11, y - 12 - h, 3, h, g); B(c, x + 8, y - 12 - h, 3, h, g); }
    else { B(c, x - 15, y - 26, 30, 13, PAL.k); B(c, x - 14, y - 25, 28, 11, o); B(c, x - 14, y - 25, 28, 2, l); B(c, x - 11, y - 25, 3, 11, "#c98f1c"); B(c, x + 8, y - 25, 3, 11, "#c98f1c"); B(c, x - 13, y - 16, 26, 3, "#fff1a8"); }
    B(c, x - 15, y - 14, 30, 14, PAL.k); B(c, x - 14, y - 13, 28, 12, m); B(c, x - 14, y - 13, 28, 1, l); B(c, x - 14, y - 7, 28, 1, o); B(c, x - 14, y - 2, 28, 1, o); B(c, x - 11, y - 13, 3, 12, g); B(c, x + 8, y - 13, 3, 12, g); B(c, x - 3, y - 14, 6, 6, PAL.k); B(c, x - 2, y - 13, 4, 4, f ? "#8a5836" : g); B(c, x - 1, y - 12, 2, 2, PAL.k);
  }

  /* cielo en franjas con trama en cada cambio */
  var NOCHE = ["#120d2e", "#1d1547", "#33216b", "#58307f", "#8f4089", "#cf5f7f", "#f4925f"], DIA = ["#2f63c4", "#4a86dc", "#70a9ec", "#9cc9f4", "#c8e4f6", "#f3f0d4", "#ffe3a0"];
  function cielo(W, H, gy, k) {
    k = Math.round(k * 6) / 6;
    return T.hacer("pixel-cielo" + k + "-" + gy, W, H, function (c) {
      var n = NOCHE.length, col = NOCHE.map(function (h, i) { return T.mezcla(h, DIA[i], k); }), hs = [0.2, 0.18, 0.16, 0.14, 0.13, 0.11, 0.08], y = 0;
      for (var i = 0; i < n; i++) {
        var a = Math.round(hs[i] * gy) + 1; B(c, 0, y, W, i === n - 1 ? H - y : a, col[i]);
        if (i) for (var x = 0; x < W; x++) { [[1, 2], [3, 2], [5, 4], [-2, 2], [-4, 4]].forEach(function (q) { if ((x + (q[0] < 0 ? 1 : 0)) % q[1] === 0) B(c, x, y + q[0], 1, 1, q[0] < 0 ? col[i] : col[i - 1]); }); }
        y += a;
      }
      if (k < 0.6) for (i = 0; i < W * 0.32; i++) { var sx = T.azar(i) * W, sy = T.azar(i + 500) * gy * 0.55, g = T.azar(i + 90); B(c, sx, sy, 1, 1, g > 0.6 ? "#ffffff" : "#a99be0"); if (g > 0.95) { B(c, sx - 1, sy, 3, 1, "#fff"); B(c, sx, sy - 1, 1, 3, "#fff"); } }
    });
  }
  function sierra(W2, alto, semilla, col, luz, borde) {
    return T.hacer("pixel-sierra" + semilla, W2, alto, function (c) {
      var P = function (x) { var a = (x / W2) * T.TAU; return Math.round(alto * (0.5 - 0.2 * Math.sin(a * 3 + semilla) - 0.14 * Math.sin(a * 7 + semilla * 2) - 0.08 * Math.sin(a * 17 + semilla * 5))); };
      for (var x = 0; x < W2; x++) { var y = P(x), s = P(x + 3) - y; B(c, x, y, 1, alto - y, col); B(c, x, y, 1, 1, borde); if (s > 0) { for (var j = 1; j < 16; j++) if ((x + y + j) % (j < 6 ? 2 : 4) === 0) B(c, x, y + j, 1, 1, luz); } }
    });
  }
  function bosque(W2, alto) {
    return T.hacer("pixel-bosque", W2, alto, function (c) {
      for (var i = 0; i < W2 / 9; i++) { var x = i * 9 + T.azar(i) * 6, h = 16 + T.azar(i + 40) * 20, y = alto - h; for (var j = 0; j < h; j++) { var w = Math.min(9, 1 + Math.floor((j % 9) * 0.8 + j * 0.16)); B(c, x - w / 2, y + j, w, 1, "#1d2a55"); if (j % 9 > 5) B(c, x - w / 2, y + j, 1 + w / 4, 1, "#2f4a72"); } }
      B(c, 0, alto - 5, W2, 5, "#1d2a55");
    });
  }
  function piso(W2, alto) {
    return T.hacer("pixel-piso", W2, alto, function (c) {
      B(c, 0, 0, W2, alto, "#4b2b45");
      for (var x = 0; x < W2; x++) { var h = 4 + Math.floor(T.azar(x * 3.1) * 3); B(c, x, 0, 1, h, "#3aa35f"); B(c, x, 0, 1, 1, "#8fe37e"); if (x % 5 === 0) B(c, x, 1, 1, 2, "#5ad67d"); B(c, x, h, 1, 1, "#1f6a52"); }
      for (var i = 0; i < W2 / 3; i++) { var px = T.azar(i + 7) * W2, py = 10 + T.azar(i + 77) * (alto - 12), g = T.azar(i + 3); B(c, px, py, 2 + g * 4, 1 + g * 2, g > 0.5 ? "#6d4157" : "#38203a"); if (g > 0.75) B(c, px, py, 2 + g * 3, 1, "#93607055".slice(0, 7)); }
      for (i = 0; i < W2 / 26; i++) { px = Math.floor(T.azar(i + 300) * W2); var cf = ["#ff7aa8", "#ffcc33", "#ffffff"][i % 3]; B(c, px, -1, 1, 2, "#1f6a52"); B(c, px - 1, 1, 3, 1, cf); B(c, px, 0, 1, 3, cf); B(c, px, 1, 1, 1, "#e8463c"); }
    });
  }
  function casa(sem, w, h, techo) {
    return T.hacer("pixel-casa" + sem, w + 12, h + 34, function (c) {
      var x = 6, y = 34, L = "#d9a877", M = "#b67f5f", O = "#8a5a55";
      B(c, x, y, w, h, M); for (var j = 0; j < h; j += 4) for (var i = (j / 4) % 2 * 4; i < w; i += 8) { B(c, x + i, y + j, Math.min(7, w - i), 3, T.azar(i + j * 7 + sem) > 0.6 ? L : M); B(c, x + i, y + j + 3, Math.min(8, w - i), 1, O); }
      B(c, x, y, 3, h, "#6e4038"); B(c, x + w - 3, y, 3, h, "#6e4038"); B(c, x, y, w, 3, "#4a2838");
      for (j = 0; j < 26; j++) { var q = Math.floor((j / 26) * (w / 2 + 6)); B(c, x + w / 2 - q, y - 26 + j, q * 2, 1, techo[0]); if (j % 5 === 4) B(c, x + w / 2 - q, y - 26 + j, q * 2, 1, techo[2]); else for (i = 0; i < q * 2; i += 6) B(c, x + w / 2 - q + i + (Math.floor(j / 5) % 2) * 3, y - 26 + j, 1, 1, techo[2]); B(c, x + w / 2 - q, y - 26 + j, 3, 1, techo[1]); }
      B(c, x + w * 0.72, y - 28, 8, 16, "#6e4038"); B(c, x + w * 0.72 - 1, y - 29, 10, 3, "#8f5a4a");
      var v = function (a, b) { B(c, a - 1, b - 1, 14, 14, "#4a2838"); B(c, a, b, 12, 12, "#ffd76a"); B(c, a, b, 12, 3, "#fff0b0"); B(c, a + 5, b, 2, 12, "#4a2838"); B(c, a, b + 5, 12, 2, "#4a2838"); B(c, a - 2, b + 13, 16, 2, "#d9a877"); };
      v(x + 8, y + 8); if (w > 50) v(x + w - 21, y + 8);
      B(c, x + w / 2 - 7, y + h - 22, 14, 22, "#4a2838"); B(c, x + w / 2 - 6, y + h - 21, 12, 21, "#2f7fb8"); B(c, x + w / 2 - 6, y + h - 21, 2, 21, "#59b4e0"); B(c, x + w / 2 + 3, y + h - 11, 2, 2, "#ffcc33");
    });
  }
  function arbol(c, x, y, s) {
    var n = T.hacer("pixel-arbol" + s, 44, 58, function (k) {
      B(k, 19, 34, 7, 24, "#4a2838"); B(k, 20, 34, 2, 24, "#7a4a3f"); B(k, 15, 42, 5, 2, "#4a2838");
      var hojas = [[22, 14, 13], [12, 24, 11], [32, 24, 11], [22, 30, 13]];
      [["#12304a", 1], ["#1f6a52", 0], ["#3aa35f", -3], ["#6fd37a", -6]].forEach(function (q, i) { hojas.forEach(function (h, n) { var r = h[2] + q[1] - i; for (var j = -r; j <= r; j++) for (var a = -r; a <= r; a++) if (a * a + j * j < r * r && (i < 2 || T.azar(a * 3 + j * 17 + n * 31 + i + s) > 0.42)) B(k, h[0] + a - i, h[1] + j - i, 1, 1, q[0]); }); });
    });
    c.drawImage(n, Math.round(x) - 22, y - 57);
  }
  function farol(c, x, y, k) { B(c, x - 1, y - 40, 3, 40, "#1b1033"); B(c, x - 3, y - 3, 7, 3, "#1b1033"); B(c, x - 4, y - 48, 9, 9, "#1b1033"); B(c, x - 3, y - 47, 7, 7, k ? "#ffcc33" : "#c98f1c"); B(c, x - 1, y - 46, 3, 4, "#fff6c9"); B(c, x - 5, y - 50, 11, 2, "#1b1033"); c.fillStyle = "rgba(255,204,51,.13)"; [16, 11].forEach(function (r) { for (var j = -r; j <= r; j++) { var q = Math.floor(Math.sqrt(r * r - j * j)); c.fillRect(Math.round(x) - q, y - 43 + j, q * 2 + 1, 1); } }); }
  function cartel(c, x, y, t, on) {
    B(c, x - 2, y - 22, 5, 22, "#1b1033"); B(c, x - 1, y - 22, 2, 22, "#a4602f");
    B(c, x - 19, y - 52, 39, 31, "#1b1033"); B(c, x - 18, y - 51, 37, 29, "#d08a45"); B(c, x - 18, y - 51, 37, 2, "#ffc27a"); B(c, x - 18, y - 42, 37, 1, "#a4602f"); B(c, x - 18, y - 32, 37, 1, "#a4602f"); B(c, x - 18, y - 24, 37, 2, "#a4602f");
    B(c, x - 9, y - 41, 16, 14, "#1b1033"); B(c, x - 8, y - 40, 14, 12, "#ffffff"); B(c, x + 3, y - 40, 3, 12, "#c9bfe6"); B(c, x - 8, y - 40, 14, 3, "#5a2f1e"); B(c, x + 7, y - 38, 5, 8, "#1b1033"); B(c, x + 7, y - 36, 3, 4, "#d08a45"); B(c, x + 10, y - 37, 1, 6, "#fff");
    for (var i = 0; i < 3; i++) for (var j = 0; j < 7; j++) { var yy = (t * 9 + i * 5 + j) % 14; B(c, x - 6 + i * 4 + Math.round(Math.sin(yy * 0.9 + i)), y - 43 - yy, 1, 1, on ? "#ffffff" : "#ffe9c9"); }
  }
  /* ventana de consola */
  function ventana(c, x, y, w, h, oro) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    B(c, x + 1, y, w - 2, h, "#0d0822"); B(c, x, y + 1, w, h - 2, "#0d0822"); B(c, x + 1, y + 1, w - 2, h - 2, oro); B(c, x + 2, y + 2, w - 4, 1, "#fff3c0"); B(c, x + 3, y + 3, w - 6, h - 6, "#0d0822");
    var n = h - 8, a = "#2f2370", b = "#1a1246"; for (var j = 0; j < n; j++) { B(c, x + 4, y + 4 + j, w - 8, 1, j < n * 0.5 ? a : b); if (Math.abs(j - n * 0.5) < 4) for (var i = j % 2; i < w - 8; i += 2) B(c, x + 4 + i, y + 4 + j, 1, 1, j < n * 0.5 ? b : a); }
    [[x + 2, y + 2], [x + w - 5, y + 2], [x + 2, y + h - 5], [x + w - 5, y + h - 5]].forEach(function (q) { B(c, q[0], q[1], 3, 3, "#fff3c0"); });
  }
  function sombra(c, s, x, y, f, col, n, o) { escribir(c, s, x + 1, y + 1, f, o || "#0d0822", n); return escribir(c, s, x, y, f, col, n); }
  function gordo(c, s, x, y, f, col) { [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [1, -1], [-1, 1], [0, 3], [1, 4], [-1, 4], [0, 5], [2, 3], [-2, 3]].forEach(function (q) { escribir(c, s, x + q[0], y + q[1], f, "#1b1033"); }); escribir(c, s, x, y, f, col); }

  MybMotor.registrar("pixel", {
    fuentes: ["Jersey 10", "Jersey 15", "Press Start 2P"],
    dibujar: function (cc, e) {
      var W = Math.round(e.W / 5), H = Math.round(e.H / 5), n = T.tela("pixel", W, H), c = n.getContext("2d"), t = Math.floor(e.t * 12) / 12, ch = !(W > H), oro = e.ac("#ffcc33");
      var baja = 1 - T.suave(e.desde(1) / 0.7), gy = (e.vertical ? 208 : e.cuadrado ? 106 : 124) + Math.round(baja * (e.vertical ? 46 : 34)), XH = 84, XC = 262, XB = 330, d2 = e.desde(2), d3 = e.desde(3);
      /* recorrido: camina, mira la taza, llega al cofre */
      var hx = XH, anda = false, fin = e.pasos[2] ? e.pasos[2].dur : 3.8, esc = Math.min(1, fin / 3.8);
      if (d2 > 0) { var q = d2 / esc; hx = q < 1.5 ? T.lerp(XH, XC + 6, q / 1.5) : q < 2 ? XC + 6 : T.lerp(XC + 6, XB - 26, Math.min(1, (q - 2) / 0.7)); anda = q < 1.5 || (q > 2 && q < 2.7); }
      if (e.i === 0) { hx = T.lerp(18, XH, T.clamp(e.lt / 1.9)); anda = e.lt < 1.9; }
      if (e.i > 2) hx = XB - 26;
      var cam = Math.round(Math.max(0, hx - W * (ch ? 0.36 : 0.26))); if (e.i >= 2 || cam > 0) cam = Math.min(cam, XB + 50 - W * (ch ? 0.86 : 0.62)); cam = Math.round(Math.max(0, cam));
      /* los días pasan: 0 noche, 1 día */
      var dias = 7, vuelo = T.clamp((d3 - 0.15) / 2.0), dia = e.i === 3 ? (vuelo < 1 ? 0.5 - 0.5 * Math.cos(vuelo * dias * T.TAU) : 0) : 0;
      c.drawImage(cielo(W, H, gy, dia), 0, 0);
      /* luna y sol en arco */
      var astro = function (k, sol) { var x = Math.round(W * (ch ? 0.93 : 0.925) + (k - 0.5) * W * 1.1), y = Math.round((e.vertical ? 34 : 24) + Math.pow((k - 0.5) * 2, 2) * gy * 0.5), r = sol ? 11 : 13; for (var j = -r; j <= r; j++) { var a = Math.floor(Math.sqrt(r * r - j * j)); B(c, x - a, y + j, a * 2 + 1, 1, sol ? "#ffe27a" : "#fdf3d8"); if (!sol) B(c, x + a - Math.max(1, a * 0.35), y + j, Math.max(1, a * 0.35), 1, "#d9c3d8"); } if (!sol) { B(c, x - 5, y - 4, 4, 3, "#e3cfd6"); B(c, x + 1, y + 4, 5, 4, "#e3cfd6"); B(c, x + 2, y - 7, 2, 2, "#e3cfd6"); B(c, x - 7, y + 3, 2, 2, "#e3cfd6"); } else for (j = 0; j < 8; j++) { var an = j * T.TAU / 8; B(c, x + Math.cos(an) * 16, y + Math.sin(an) * 16, 2, 2, "#ffe27a"); } };
      if (e.i === 3 && vuelo < 1) { var fase = (vuelo * dias) % 1; if (fase > 0.2 && fase < 0.8) astro((fase - 0.2) / 0.6, true); else astro(fase >= 0.8 ? (fase - 0.8) / 0.4 : 0.5 + fase / 0.4, false); } else astro(0.5, false);
      /* nubes, sierras, bosque */
      for (var i = 0; i < 5; i++) { var nx = ((i * 97 + t * 3 - cam * 0.1) % (W + 80) + W + 80) % (W + 80) - 60, ny = gy * (0.2 + 0.1 * i) + (i % 2) * 8; B(c, nx, ny, 40, 2, "rgba(255,190,190,.5)"); B(c, nx + 6, ny - 2, 24, 2, "rgba(255,210,200,.6)"); B(c, nx + 10, ny + 2, 40, 1, "rgba(150,80,140,.6)"); }
      var fila = function (im, y, v) { var o = -Math.round(cam * v) % im.width; for (var x = o; x < W; x += im.width) c.drawImage(im, x, y); };
      fila(sierra(512, 70, 2, "#4a2f7a", "#7d4a96", "#b5648f"), gy - 66, 0.15); fila(sierra(512, 46, 5, "#2d2361", "#4a3585", "#6d4c9c"), gy - 42, 0.3); fila(bosque(480, 40), gy - 38, 0.5);
      if (dia > 0) { c.globalAlpha = dia * 0.22; B(c, 0, 0, W, gy, "#ffe9b0"); c.globalAlpha = 1; }
      var X = function (x) { return Math.round(x) - cam; };
      c.drawImage(casa(1, 58, 40, ["#a8354f", "#e0625f", "#7a2342"]), X(4), gy - 74); arbol(c, X(148), gy + 1, 1); c.drawImage(casa(3, 46, 34, ["#2f7a8a", "#58b8b0", "#1f5a70"]), X(176), gy - 68); farol(c, X(112), gy, Math.floor(t * 6) % 17 !== 0); arbol(c, X(300), gy + 1, 2); arbol(c, X(402), gy + 1, 3); c.drawImage(casa(5, 58, 40, ["#7a5aa8", "#a98be0", "#573f85"]), X(420), gy - 74); farol(c, X(376), gy, true);
      for (i = 0; i < 9; i++) { var hy = (t * 7 + i * 4) % 34; B(c, X(4 + 6 + 58 * 0.72 + 3 + Math.sin(hy * 0.2 + i) * 3), gy - 76 - hy, 3 - hy / 14, 2, "rgba(230,215,245,.5)"); }
      for (i = 0; i < 6; i++) { B(c, X(84 + i * 9 - 4), gy - 9, 2, 9, "#7a4a3f"); } B(c, X(80), gy - 7, 49, 1, "#a4602f"); B(c, X(80), gy - 4, 49, 1, "#7a4a3f");
      cartel(c, X(XC), gy, t, d2 > 1.4 * esc);
      var ps = piso(640, H - gy + 4); fila(ps, gy - 1, 1);

      var abre = e.i < 2 ? 0 : e.i > 2 ? 1 : T.clamp((d2 / esc - 2.75) / 0.35);
      cofre(c, X(XB), gy + 1, abre);
      if (abre > 0.6) { var up = e.i > 2 ? 1 : T.sal((d2 / esc - 2.95) / 0.5), by = gy - 24 - up * 20 + Math.round(Math.sin(t * 4) * 1.4); for (i = 0; i < 8; i++) { var ar = i * T.TAU / 8 + t * 0.8; for (var j = 10; j < 20; j += 3) B(c, X(XB) + Math.cos(ar) * j, by + Math.sin(ar) * j, 1, 1, i % 2 ? "#fff3c0" : oro); } c.drawImage(figura("libro", LIBRO, PAL), X(XB) - 6, by - 5); }
      /* héroe */
      var sube = e.i === 3 && d3 > 2.2, salto = sube ? Math.abs(Math.sin((d3 - 2.2) * 5)) * (e.cuadrado ? 4 : 12) * T.clamp(4.4 - d3) : 0, paso = anda ? [1, 2, 3, 2][Math.floor(t * 9) % 4] : 0, rx = X(hx);
      for (i = -7; i < 8; i++) if ((i + 50) % 2) B(c, rx + i, gy + 1, 1, 1, "#1b1033"); B(c, rx - 6, gy, 12, 1, "#1f6a52");
      heroe(c, rx, Math.round(gy - salto - (paso === 2 ? 1 : 0)), paso, sube);
      if (d2 > 1.5 * esc && d2 < 2 * esc && e.i === 2) { ventana(c, rx - 8, gy - 46, 17, 17, oro); escribir(c, "!", rx - 3, gy - 33, P8, "#ffffff"); }

      /* si el título chico ocupa un renglón de más, lo de abajo baja lo mismo */
      var baja = e.i ? Math.max(0, entra(e.titulo, W - 24, 2, [F1]).l.length - (ch ? 2 : 1)) * 13 : 0;
      /* paso 1: menú de misiones */
      if (e.i === 1) {
        var ab = T.sal(e.lt / 0.35), mw = ch ? W - 14 : 176, mh = e.cuadrado ? 47 : 74, mx = ch ? 7 : W - mw - 10, my = (e.cuadrado ? 36 : e.vertical ? 74 : 26) + baja, fl = (mh - (e.cuadrado ? 6 : 20)) / 3, sel = e.lt < 1 ? 0 : e.lt < 1.5 ? 2 : 1, ok = e.lt > 2;
        c.save(); c.beginPath(); c.rect(mx, my + (mh / 2) * (1 - ab), mw, mh * ab); c.clip(); ventana(c, mx, my, mw, mh, oro);
        if (!e.cuadrado) sombra(c, "MISIONES", mx + 10, my + 17, P8, oro);
        [["Correr 10 km", BOTA, 1], ["Leer dos minutos", LIBRO, 0], ["Escribir un libro", PLUMA, 1]].forEach(function (m, i) {
          var y = Math.round(my + (e.cuadrado ? 4 : 19) + i * fl), on = sel === i, prende = ok && on && Math.floor(e.lt * 10) % 2 === 0 && e.lt < 2.8;
          if (on) B(c, mx + 5, y, mw - 10, fl - 2, prende ? "#ffffff" : ok ? "#2f9e5f" : "#5b45b8");
          var col = prende ? "#1b1033" : ok && !on ? "#7565ab" : "#ffffff"; c.globalAlpha = ok && !on ? 0.45 : 1; c.drawImage(figura("ico" + i, m[1], PAL), mx + (ch ? 18 : 21), y + Math.round((fl - 2 - m[1].length) / 2)); c.globalAlpha = 1;
          escribir(c, m[0], mx + (ch ? 34 : 38), y + Math.round(fl / 2) + 4, F1, col);
          if (on) { var px = mx + 8 + (Math.floor(t * 5) % 2); for (var j = 0; j < 5; j++) B(c, px + j, y + fl / 2 - 6 + j, 1, 9 - j * 2, prende ? "#1b1033" : oro); }
          if (!m[2]) c.drawImage(figura("reloj", RELOJ, PAL), mx + mw - (ch ? 15 : 20), y + Math.round((fl - 2 - 9) / 2)); else for (var z = 0; z < (ch ? 1 : 3); z++) c.drawImage(figura("cala", CALAVERA, PAL), mx + mw - (ch ? 13 : 30) + z * 8, y + Math.round((fl - 2 - 4) / 2));
        });
        c.restore();
      }
      /* paso 3: semana y experiencia */
      if (e.i === 3) {
        if (!(e.cuadrado && sube)) { var pw = ch ? W - 14 : 190, px0 = ch ? 7 : 12, py = (e.cuadrado ? 38 : e.vertical ? 70 : 27) + baja, ph = 40, cu = Math.min(7, Math.floor(vuelo * 7.001)), a3 = T.sal(d3 / 0.3);
        ventana(c, px0, py - (1 - a3) * 70, pw, ph, oro); py -= (1 - a3) * 70;
        var lado = Math.floor((pw - 18) / 7); ["L", "M", "M", "J", "V", "S", "D"].forEach(function (s, i) { var x = Math.round(px0 + 9 + i * lado), si = i < cu; B(c, x, py + 7, lado - 3, 13, si ? "#2f9e5f" : "#0d0822"); B(c, x, py + 7, lado - 3, 1, si ? "#8fe37e" : "#4b3b9a"); if (si) { for (var j = 0; j < 3; j++) B(c, x + lado / 2 - 6 + j, py + 12 + j, 2, 2, "#fff"); for (j = 0; j < 5; j++) B(c, x + lado / 2 - 4 + j, py + 14 - j, 2, 2, "#fff"); } else escribir(c, s, x + Math.round((lado - 3) / 2) - 4, py + 18, P8, "#8f7fd6"); });
        escribir(c, "EXP", px0 + 9, py + 33, P8, oro); var bx = px0 + 37, bw = pw - 46; B(c, bx, py + 24, bw, 9, "#0d0822"); B(c, bx + 1, py + 25, Math.round((bw - 2) * vuelo), 7, "#2f9e5f"); B(c, bx + 1, py + 25, Math.round((bw - 2) * vuelo), 3, "#5ad67d"); B(c, bx + 1, py + 25, Math.round((bw - 2) * vuelo), 1, "#c9ffc0"); if (vuelo < 1 && vuelo > 0) B(c, bx + (bw - 2) * vuelo - 1, py + 24, 2, 9, "#fff"); }
      }
      if (sube) {
        var k3 = d3 - 2.2, colF = ["#ffcc33", "#ff7aa8", "#7fe0ff", "#8fe37e", "#ffffff"];
        for (var f = 0; f < 6; f++) { var ta = k3 - f * 0.28; if (ta < 0) continue; ta = ta % 1.7; var fx = W * (0.12 + 0.76 * T.azar(f * 7 + 2)), fy = gy * (e.vertical ? 0.36 : 0.22) + T.azar(f + 11) * gy * 0.38; if (ta < 0.25) { B(c, fx, T.lerp(gy - 30, fy, ta / 0.25), 1, 5, "#fff3c0"); continue; } var r = T.sal((ta - 0.25) / 0.7) * 24, y2 = (ta - 0.25) * (ta - 0.25) * 16; if (ta < 1.35) for (i = 0; i < 18; i++) { var a = i * T.TAU / 18, s2 = i % 2 ? 1 : 0.6; if (ta > 0.95 && (i + Math.floor(t * 12)) % 2) continue; B(c, fx + Math.cos(a) * r * s2, fy + Math.sin(a) * r * s2 + y2, 2, 2, colF[f % 5]); if (ta < 0.8) B(c, fx + Math.cos(a) * r * s2 * 0.75, fy + Math.sin(a) * r * s2 * 0.75 + y2, 1, 1, "#fff"); } }
        var ls = ["¡SUBISTE", "DE NIVEL!"], yn = (e.cuadrado ? 54 : e.vertical ? 134 : 48) + baja, cxn = W > 200 ? 262 : W / 2, r2 = Math.round((1 - T.rebote(k3 / 0.4)) * 40), fx1 = W > 200 ? F2 : F2;
        ls.forEach(function (s, i) { gordo(c, s, Math.round(cxn - ancho(s, fx1) / 2), yn + i * 20 - r2, fx1, Math.floor(t * 8) % 2 && k3 < 1 ? "#ffffff" : oro); });
      }

      /* textos */
      if (e.i === 0) {
        var o0 = entra(e.titulo, W - 24, e.vertical ? 5 : 3, [F3, F2]), lh = o0.f.tam * 0.8, y0 = (e.vertical ? 92 : e.cuadrado ? 57 : 54) - ((o0.l.length - 1) * lh) / 2 + 6;
        var kk = 0; o0.l.forEach(function (s, i) { var x = Math.round((W - ancho(s, o0.f)) / 2); s.split("").forEach(function (g) { var en = T.rebote((e.lt - 0.1 - kk * 0.022) / 0.3), y = Math.round(y0 + i * lh - (1 - en) * 60 + Math.sin(t * 3 + kk * 0.5) * 1.2); if (g !== " " && en > 0) gordo(c, g, x, y, o0.f, i === o0.l.length - 1 ? oro : "#ffffff"); x += ancho(g, o0.f); kk++; }); });
      } else {
        var tt = entra(e.titulo, W - 24, 2, [F1]), tw = tt.w + 16, th = tt.l.length * 13 + 5, tx = ch ? Math.round((W - tw) / 2) : 6, ty = e.vertical ? 28 : 3;
        B(c, tx, ty, tw, th, "#0d0822"); B(c, tx + 1, ty + 1, tw - 2, 1, "#5b45b8"); B(c, tx, ty + th, tw, 1, oro); tt.l.forEach(function (s, i) { escribir(c, s, tx + 8, ty + 14 + i * 13, F1, "#ffffff"); });
        /* diálogo que se escribe */
        var cara = W > 200, dy = e.vertical ? 232 : e.cuadrado ? 116 : 131, dh = H - dy - (e.vertical ? 24 : 3), dw = W - 8; if (e.vertical) dh = 68;
        ventana(c, 4, dy, dw, dh, oro);
        var ax = 4 + (cara ? 46 : 8), aw = dw - (cara ? 54 : 14), g = entra(e.txt, aw, Math.floor((dh - 6) / 20), [F2, F1]), lh2 = g.f === F2 ? 20 : 14, yy = dy + Math.round((dh - g.l.length * lh2) / 2) + (g.f === F2 ? 17 : 11), van = Math.floor((e.lt - 0.15) * 30);
        if (cara) { B(c, 10, dy + 6, 36, dh - 12, "#0d0822"); B(c, 11, dy + 7, 34, dh - 14, "#8f4089"); B(c, 11, dy + 7, 34, 8, "#58307f"); c.save(); c.beginPath(); c.rect(11, dy + 7, 34, dh - 14); c.clip(); retrato(c, 12, dy + 7, van < e.txt.length && Math.floor(t * 8) % 2, Math.floor(t * 12) % 34 === 0); c.restore(); }
        var ya = 0; g.l.forEach(function (s, i) { if (van > ya) sombra(c, s, ax, yy + i * lh2, g.f, "#ffffff", van - ya); ya += s.length + 1; });
        if (van > ya + 3 && Math.floor(t * 3) % 2) for (i = 0; i < 4; i++) B(c, dw - 9 + i, dy + dh - 10 + i, 7 - i * 2, 1, oro);
      }
      ampliar(cc, n, 0, 0, e.W, e.H);
    }
  });

  /* cara del héroe para el diálogo, 32 × 32 */
  function retrato(c, x, y, habla, guino) {
    var p = function (a, b, w, h, k) { B(c, x + a, y + b, w, h, PAL[k] || k); };
    p(4, 30, 24, 6, "b"); p(2, 33, 28, 4, "b"); p(6, 26, 20, 6, "r"); p(6, 26, 20, 2, "R"); p(12, 22, 8, 5, "S");
    p(7, 7, 18, 16, "s"); p(8, 23, 16, 1, "s"); p(10, 24, 12, 1, "S"); p(7, 19, 1, 4, "S"); p(22, 9, 3, 13, "s"); p(5, 13, 2, 5, "S");
    p(7, 1, 17, 3, "h"); p(4, 3, 22, 5, "h"); p(3, 6, 5, 11, "h"); p(24, 6, 3, 6, "h"); p(8, 8, 4, 3, "h"); p(14, 8, 3, 2, "h"); p(19, 8, 5, 2, "h"); p(9, 2, 9, 2, "H"); p(6, 4, 6, 2, "H"); p(4, 8, 2, 5, "H"); p(6, 0, 4, 2, "h");
    if (guino) { p(12, 15, 3, 1, "k"); p(19, 15, 3, 1, "k"); } else { p(12, 13, 3, 4, "k"); p(19, 13, 3, 4, "k"); p(12, 13, 1, 2, "w"); p(19, 13, 1, 2, "w"); }
    p(11, 11, 4, 1, "f"); p(19, 11, 4, 1, "f"); p(17, 17, 2, 2, "S"); p(9, 18, 3, 1, "m"); p(22, 18, 2, 1, "m");
    if (habla) { p(14, 20, 5, 3, "k"); p(15, 22, 3, 1, "r"); } else { p(14, 21, 5, 1, "k"); p(19, 20, 1, 1, "k"); }
  }
})();
