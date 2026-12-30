/* Consola de bolsillo · ¿Cómo entraba un juego en un cartucho? Pantalla de 160 × 144 con cuatro verdes exactos. */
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
  var V = ["#9bbc0f", "#8bac0f", "#306230", "#0f380f"], P1 = letra("Press Start 2P", 8), P2 = letra("Press Start 2P", 16);
  /* a 8 pixeles la m y la w de la fuente se empastan: van dibujadas a mano */
  P1.sube = 1; P1.propio = { m: ["xxx.xx.", "xx.x.xx", "xx.x.xx", "xx.x.xx", "xx.x.xx"], w: ["xx.x.xx", "xx.x.xx", "xx.x.xx", "xx.x.xx", ".xx.xx."] };
  var PAL = { ".": V[0], a: V[1], b: V[2], c: V[3] }, PAL2 = { ".": V[1], a: V[2], b: V[3], c: V[3] };
  var B = function (c, x, y, w, h, i) { c.fillStyle = V[i]; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  /* fichas de 8 × 8 (espacio = se ve el fondo) */
  var FI = {
    pasto: ["cccccccc", ".a.a.a.a", "a.aba.ab", "babbabbb", "bcbbbcbb", "bbbbbbbb", "bbabbbab", "bbbbbbbb"],
    tierra: ["bbbbbbbb", "bbabbbbb", "bbbbbbab", "babbbbbb", "bbbbabbb", "bbbbbbbb", "bbbabbbb", "bbbbbbba"],
    ladrillo: ["aaaaaaac", "abbbbbbc", "abbbbbbc", "cccccccc", "aaacaaaa", "bbbcabbb", "bbbcabbb", "cccccccc"],
    nubeI: ["    cccc", "  cc....", " c......", "c.......", "c..a....", "c.aaa.a.", " caaaaaa", "  cccccc"],
    nubeM: ["cc      ", "..cc  cc", "....cc..", "........", ".a......", "aaa.a..a", "aaaaaaaa", "cccccccc"],
    nubeD: ["cc      ", "..c     ", "...cc   ", ".....c  ", "..a...c ", ".aaa.ac ", "aaaaac  ", "cccccc  "],
    caja: ["cccccccc", "c.aaaaac", "caabbaac", "cab..bac", "cab..bac", "caabbaac", "caaaaabc", "cccccccc"],
    moneda: ["  cccc  ", " c..aac ", "c..c.aac", "c.cc.aac", "c..c.abc", "c..c.abc", " caabbc ", "  cccc  "],
    tronco: [" cbaabc ", " cbabbc ", " cabbbc ", " cbbabc ", " cbabbc ", " cabbbc ", " cbbabc ", " cbabbc "],
    copa: ["  cccc  ", " cbabac ", "cbabbbac", "cabbbbbc", "cbbbabbc", "cbbbbbac", " cbabbc ", "  cccc  "],
    pua: ["   cc   ", "   cc   ", "  c.bc  ", "  c.bc  ", " c.abbc ", " c.abbc ", "c.aabbbc", "cccccccc"]
  };
  function ficha(k, pal) { var f = FI[k]; return figura("po-" + k + (pal ? 2 : 1), f, pal || PAL); }

  /* 11 renglones de fichas; se repite cada 48 columnas */
  var MAPA = [
    "                                                ",
    "   nmd                  nmd          nmmd       ",
    "              nmmd                              ",
    "                                nmd             ",
    "          oo                 ooo                ",
    "         LCL                LLLL          CC    ",
    "                     o                          ",
    "   q                LL              q     o     ",
    "   t  NMD      o   LLL      NMMD    t   LLLL    ",
    "PPPPPPPPPPPPP  PPPPPPPPPPPPPPPPPPP  PPPPPPPPPPPP",
    "EEEEEEEEEEEEE  EEEEEEEEEEEEEEEEEEE  EEEEEEEEEEEE"];
  var QUE = { n: ["nubeI"], m: ["nubeM"], d: ["nubeD"], N: ["nubeI", 1], M: ["nubeM", 1], D: ["nubeD", 1], P: ["pasto"], E: ["tierra"], L: ["ladrillo"], C: ["caja"], o: ["moneda"], t: ["tronco"], q: ["copa"] };
  function dato(col, f) { return MAPA[f][((col % 48) + 48) % 48]; }

  /* Personaje de 16 × 16: gaucho con boina y pañuelo */
  var ALTO = [
    "     cccccc     ",
    "   ccbbbbbbcc   ",
    "  cbbbbbbbbbbc  ",
    "  cccccccccccc  ",
    "   cb.......c   ",
    "   cb..c.c..c   ",
    "   cb..c.c...c  ",
    "    c...ccc.c   ",
    "    cc.....c    ",
    "   caacccccac   ",
    "  c.caaacaaac.c ",
    "  c.caaaaaaac.c ",
    "   cccccccccccc "], PIE = [
    ["    cbbccbbc    ", "    cbc  cbc    ", "    cccc cccc   "],
    ["   cbbc  cbbc   ", "  cbc     cbbc  ", "  ccc      cccc "],
    ["     cbbbbc     ", "     cbccbc     ", "     cccccc     "],
    ["   cbbbccbbbcc  ", "  cccc    ccccc ", "                "]];
  function gaucho(c, x, y, f) { c.drawImage(figura("gaucho" + f, ALTO.concat(PIE[f]), PAL), Math.round(x), Math.round(y)); }

  function nivel(c, x0, y0, w, cam, op) {
    op = op || {};
    var a = Math.floor(cam / 8), n = Math.ceil(w / 8) + 1;
    for (var f = 0; f < 11; f++) for (var i = 0; i < n; i++) {
      var k = dato(a + i, f), q = QUE[k]; if (!q) continue; if (op.sin && op.sin.indexOf(k) >= 0) continue;
      var x = x0 + (a + i) * 8 - Math.round(cam), y = y0 + f * 8;
      if (k === "o" && op.come !== undefined && x - x0 < op.come) continue;
      if (op.cae) { var d = op.cae(i, f); if (d === null) continue; y -= Math.round(d / 2) * 2; }
      c.drawImage(ficha(q[0], q[1] && PAL2), x, y + (k === "o" && op.t !== undefined ? Math.round(Math.sin(op.t * 6 + i) * 0.8) : 0));
    }
  }
  function marco(c, x, y, w, h, f) { B(c, x, y, w, h, f || 0); B(c, x, y, w, 1, 3); B(c, x, y + h - 1, w, 1, 3); B(c, x, y, 1, h, 3); B(c, x + w - 1, y, 1, h, 3); B(c, x + 2, y + 2, w - 4, 1, 2); B(c, x + 2, y + h - 3, w - 4, 1, 2); B(c, x + 2, y + 2, 1, h - 4, 2); B(c, x + w - 3, y + 2, 1, h - 4, 2); }

  /* todo lo que pasa en la pantalla */
  function pantalla(c, e) {
    var t = Math.floor(e.t * 15) / 15, lt = e.lt, d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3), i, j;
    B(c, 0, 0, 160, 144, 0);
    var fondo = function (cam) { for (var k = -1; k < 4; k++) { var x = k * 64 - Math.round(cam * 0.4) % 64, al = [22, 32, 18, 28][((k + Math.floor(cam * 0.4 / 64)) % 4 + 4) % 4]; for (var h = 0; h < al; h++) { var w = Math.round(Math.sqrt(1 - Math.pow(1 - h / al, 2)) * 26); B(c, x + 32 - w, 84 - al + h, w * 2, 1, 1); } } };
    if (e.i === 0) {
      fondo(t * 10); c.save(); c.translate(0, 56); nivel(c, 0, 0, 160, t * 16, { t: t, sin: "nmdLCoNMDqt" }); c.restore();
      gaucho(c, 24, 112, [1, 2, 3, 2][Math.floor(t * 9) % 4]);
      var o = entra(e.titulo, 156, 6, [P2, P1]), lh = o.f === P2 ? 18 : 12, y0 = 51 - (o.l.length * lh) / 2, n = Math.floor(lt * 28);
      o.l.forEach(function (s, i) { var x = Math.round((160 - ancho(s, o.f)) / 2); if (n <= 0) return; escribir(c, s, x + 1, y0 + (i + 1) * lh, o.f, V[1], n); escribir(c, s, x, y0 + (i + 1) * lh - 1, o.f, V[3], n); n -= s.length; });
      return;
    }
    /* ventana de texto de abajo */
    var ye = 112, cam = 0;
    if (e.i === 1) {
      /* una ficha gigante se dibuja punto por punto; después cae el mundo */
      var pega = T.clamp((lt - 1.35) / 1.9); fondo(0);
      if (pega > 0) nivel(c, 0, 24, 160, 0, { cae: function (i, f) { var r = pega * 34 - (i * 0.9 + (10 - f) * 0.8); return r <= 0 ? null : r < 3 ? (3 - r) * 26 : 0; } });
      if (lt < 3.4) for (i = 0; i <= 20; i++) for (j = 0; j < 111; j += 2) { B(c, i * 8, j, 1, 1, 1); if (i < 14) B(c, j * 1.45, i * 8, 1, 1, 1); }
      var chico = T.suave((lt - 1.15) / 0.45), lado = Math.round(T.lerp(10, 1, chico)), gx = Math.round(T.lerp(40, 72, chico)), gy = Math.round(T.lerp(20, 96, chico));
      if (chico < 1) {
        var n2 = Math.floor(T.clamp(lt / 0.85) * 64); if (chico === 0) { B(c, gx - 4, gy - 4, 88, 88, 0); marco(c, gx - 5, gy - 5, 90, 90); }
        FI.caja.forEach(function (r, y) { for (var x = 0; x < 8; x++) if (y * 8 + x < n2) { c.fillStyle = PAL[r[x]]; c.fillRect(gx + x * lado, gy + y * lado, lado > 3 ? lado - 1 : lado, lado > 3 ? lado - 1 : lado); } });
        if (chico === 0) { B(c, gx - 26, gy + 34, 19, 12, 0); escribir(c, "8", gx - 20, gy + 44, P1, V[3]); escribir(c, "8", gx + 92, gy + 44, P1, V[3]); }
      }
    } else if (e.i === 2) {
      /* la misma ficha: nube arriba, arbusto abajo, y el piso sellado de a una */
      fondo(0); var sello = T.clamp((lt - 1.9) / 1.3);
      nivel(c, 0, 24, 160, 0, { sin: "nmdNMDLCoqt" });
      B(c, 0, 96, 160, 16, 0); for (i = 0; i < 20; i++) { var li = sello * 21 > i; if (li) { c.drawImage(ficha("pasto"), i * 8, 96); c.drawImage(ficha("tierra"), i * 8, 104); } else for (j = 0; j < 8; j += 2) { B(c, i * 8 + j, 96, 1, 1, 2); B(c, i * 8, 96 + j, 1, 1, 2); B(c, i * 8 + j, 104, 1, 1, 1); } }
      /* nube grande viaja al cielo y baja como arbusto */
      var N = ["nubeI", "nubeM", "nubeD"], pon = function (x, y, p) { N.forEach(function (f, i) { c.drawImage(ficha(f, p), Math.round(x) + i * 8, Math.round(y)); }); };
      var a1 = T.suave(lt / 0.5), a2 = T.suave((lt - 0.75) / 0.6);
      marco(c, 98, 30, 56, 36); escribir(c, "FICHA", 107, 45, P1, V[3]); pon(114, 50);
      if (Math.floor(t * 6) % 2 && lt < 1.6) { B(c, 113, 49, 26, 1, 3); B(c, 113, 59, 26, 1, 3); B(c, 112, 49, 1, 11, 3); B(c, 139, 49, 1, 11, 3); }
      pon(T.lerp(114, 48, a1), T.lerp(50, 36, a1)); if (lt > 0.75) pon(T.lerp(114, 56, a2), T.lerp(50, 88, a2), a2 > 0.6 ? PAL2 : null);
      [[8, 28, 0], [108, 88, 1], [14, 46, 0], [8, 88, 1], [70, 24, 0]].forEach(function (p, i) { if (lt > 1.45 + i * 0.13) pon(p[0], p[1], p[2] ? PAL2 : null); });
      var guia = function (x1, y1, x2, y2, k) { var L = Math.hypot(x2 - x1, y2 - y1); for (var d = 0; d < L * k; d += 4) B(c, x1 + (x2 - x1) * d / L, y1 + (y2 - y1) * d / L, 2, 2, 3); };
      if (lt > 0.45) guia(108, 54, 76, 42, T.clamp((lt - 0.45) / 0.2)); if (lt > 1.3) guia(108, 60, 84, 90, T.clamp((lt - 1.3) / 0.2));
      if (sello > 0 && sello < 1) { var sx = Math.min(152, Math.floor(sello * 21) * 8); B(c, sx, 82, 8, 6, 3); B(c, sx + 2, 74, 4, 8, 3); B(c, sx + 3, 75, 1, 6, 1); B(c, sx - 1, 87, 10, 5 + (Math.floor(t * 15) % 2) * 3, 3); }
      if (sello > 0) { var u = "x" + Math.max(1, Math.round(Math.pow(sello, 2) * 1000)); marco(c, 4, 62, 50, 18); escribir(c, u, 29 - u.length * 4, 75, P1, V[3]); }
    } else {
      cam = Math.max(0, d3 - 0.3) * 46; var hx = 44, m = cam + hx + 8, pozo = function (x) { x = ((x % 384) + 384) % 384; return x; }, s = 0;
      fondo(cam);
      /* saltos sobre los pozos y para juntar monedas */
      [[88, 44], [150, 34], [268, 46]].forEach(function (q) { var k = (pozo(m) - q[0]) / q[1]; if (k > 0 && k < 1) s = Math.sin(k * Math.PI) * (q[1] > 40 ? 34 : 22); });
      nivel(c, 0, 24, 160, cam, { t: t, come: hx + 10 }); gaucho(c, hx, 80 - s, s > 0 ? 3 : [1, 2, 0, 2][Math.floor(t * 12) % 4]);
      if (s <= 0) for (i = 0; i < 3; i++) B(c, hx - 3 - i * 4 - (Math.floor(t * 12) % 3), 93 - i, 2, 2, 2);
      e.salta = s > 0;
      /* medidor: 32 casilleros de 1 KB */
      var ll = Math.floor(T.clamp((d3 - 0.4) / 2.2) * 32.01); marco(c, 0, 0, 160, 24); escribir(c, ("0" + ll).slice(-2) + " KB", 6, 16, P1, V[3]);
      for (i = 0; i < 32; i++) { var x = 50 + (i % 16) * 6.5, y = 6 + Math.floor(i / 16) * 7; B(c, x, y, 5, 5, i < ll ? 3 : 1); if (i < ll) B(c, x + 1, y + 1, 1, 1, 0); }
      if (ll === 32 && Math.floor(t * 4) % 2 && d3 < 3.6) { B(c, 48, 4, 107, 1, 3); B(c, 48, 19, 107, 1, 3); }
    }
    marco(c, 0, ye, 160, 32); var g = entra(e.txt, 152, 2, [P1]), n3 = Math.floor((lt - 0.1) * 26), yy = ye + (g.l.length > 2 ? 11 : g.l.length === 2 ? 14 : 20);
    if (g.l.length > 2) { B(c, 0, ye - 8 * (g.l.length - 2) - 2, 160, 8 * (g.l.length - 2) + 6, 0); marco(c, 0, ye - 8 * (g.l.length - 2) - 2, 160, 34 + 8 * (g.l.length - 2)); yy = ye - 8 * (g.l.length - 2) + 12; }
    g.l.forEach(function (s, i) { if (n3 > 0) escribir(c, s, 6, yy + i * 10, P1, V[3], n3); n3 -= s.length; });
    /* cortinilla al cambiar de paso: persiana de fichas */
    var cor = e.i > 1 ? T.clamp(1 - lt / 0.3) : 0, fin = e.i < 3 ? T.clamp((lt - e.dur + 0.18) / 0.18) : 0, z = Math.max(cor, fin);
    if (z > 0) for (i = 0; i < 20; i++) for (j = 0; j < 14; j++) if (T.azar(i * 31 + j * 7) < z) B(c, i * 8, j * 8, 8, 8, 1);
  }

  /* vidrio: rejilla de puntos, sombra que tira cada punto oscuro sobre el fondo y reflejo */
  var LCD = "uniform sampler2D tx;uniform float cua;vec3 q(vec2 g){return texelFetch(tx,ivec2(clamp(g,vec2(0.),vec2(159.,143.))),0).rgb;}\n" +
    "vec4 pinta(vec2 p){vec2 u=p/R*vec2(160.,144.),g=floor(u),f=fract(u);float px=R.x/160.;vec3 a=q(g);vec2 s=u-vec2(.55,-.5);vec3 b=q(floor(s));float som=smoothstep(.45,.1,b.g)*step(.5,a.g);vec3 col=a;float bor=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*px;float r=px>2.2?smoothstep(0.,1.1,bor):1.;vec3 base=vec3(.62,.735,.12);col=mix(mix(a,base,.2),a,r);col*=1.-som*.13;" +
    "vec2 v=p/R;col*=.95+.07*v.y+.02*noise(p*.02);float ref=smoothstep(.03,.0,abs(v.x-v.y*.55-.62))*.0+smoothstep(0.,.02,v.x-v.y*.5-.55)*smoothstep(.2,.18,v.x-v.y*.5-.55)*.05;col+=ref;float d=min(min(v.x,1.-v.x)*1.1,min(1.-v.y,v.y*3.));col*=.72+.28*smoothstep(0.,.05,d);return vec4(col,1.);}";

  function carcasa(c, W, H, L, e) {
    /* plástico gris con moleteado finito */
    c.fillStyle = T.lin(c, 0, 0, W * 0.3, H, ["#a7a6ae", "#8f8e98", "#777682"]); c.fillRect(0, 0, W, H);
    for (var i = 0; i < 9000 * (W * H) / 1440000; i++) { var x = T.azar(i) * W, y = T.azar(i + 9999) * H; c.fillStyle = T.azar(i + 5) > 0.5 ? "rgba(255,255,255,.07)" : "rgba(20,20,40,.07)"; c.fillRect(x, y, 2, 2); }
    /* junta de las dos mitades y cantos */
    c.fillStyle = T.lin(c, 0, 0, 0, 34, ["rgba(255,255,255,.55)", "rgba(255,255,255,0)"]); c.fillRect(0, 0, W, 34); c.fillStyle = T.lin(c, 0, H - 60, 0, H, ["rgba(20,20,40,0)", "rgba(20,20,40,.4)"]); c.fillRect(0, H - 60, W, 60);
    /* marco de la pantalla */
    var m = 26, x0 = L.x - m, y0 = L.y - m, w = L.w + m * 2, h = L.h + m * 2;
    c.save(); c.shadowColor = "rgba(255,255,255,.5)"; c.shadowOffsetY = 3 * e.px; c.shadowBlur = 2; T.F(c, T.R(x0, y0, w, h, [16, 16, 16, 60]), "#4b4a57"); c.restore();
    T.F(c, T.R(x0, y0, w, h, [16, 16, 16, 60]), T.lin(c, x0, y0, x0 + w * 0.4, y0 + h, ["#35343f", "#4a4956", "#55545f"])); T.S(c, T.R(x0 + 2, y0 + 2, w - 4, h - 4, [14, 14, 14, 58]), "rgba(0,0,0,.45)", 4);
    T.F(c, T.R(L.x - 6, L.y - 6, L.w + 12, L.h + 12, 4), "#1d1d22");
  }
  function hueco(c, x, y, r) { T.F(c, T.C(x, y, r), T.lin(c, x, y - r, x, y + r, ["rgba(20,20,40,.42)", "rgba(255,255,255,.3)"])); }
  function cruz(c, x, y, s, der) {
    hueco(c, x, y, s * 1.24); var g = s * 0.36, f = function (d) { return function (k) { k.roundRect(x - g + d[0], y - s + d[1], g * 2, s * 2, 8); k.roundRect(x - s + d[0], y - g + d[1], s * 2, g * 2, 8); }; };
    c.save(); c.translate(x, y); c.transform(1, der * 0.02, 0, 1, 0, 0); c.translate(-x, -y); T.F(c, f([0, 9]), "rgba(10,10,20,.5)"); T.F(c, f([0, 4]), "#17171c"); T.F(c, f([0, 0]), T.lin(c, x, y - s, x, y + s, ["#45454f", "#2b2b33"]));
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d, i) { var a = d[0] * s * 0.72, b = d[1] * s * 0.72, k = s * 0.13; c.save(); c.translate(x + a, y + b); c.rotate(Math.atan2(d[1], d[0])); T.F(c, T.P([k, 0, -k * 0.7, -k, -k * 0.7, k]), der && i === 3 ? "#8b8a94" : "#17171c"); c.restore(); });
    T.F(c, T.C(x, y, g * 0.62), T.rad(c, x, y, 0, g * 0.62, ["#17171c", "#34343d"])); T.L(c, [x - g + 4, y - s + 3, x + g - 4, y - s + 3], "rgba(255,255,255,.25)", 3); c.restore();
  }
  function boton(c, x, y, r, col, ap, s) {
    hueco(c, x, y, r * 1.22); var d = ap ? 2 : 9; T.F(c, T.C(x, y + 4, r), "rgba(10,10,20,.45)"); T.F(c, T.C(x, y, r), T.tono(col, -0.5)); T.F(c, T.C(x, y - d, r), T.rad(c, x - r * 0.35, y - d - r * 0.45, 2, r * 1.6, [T.tono(col, 0.35), col, T.tono(col, -0.3)]));
    T.S(c, function (k) { k.arc(x, y - d, r - 4, -2.5, -0.9); }, "rgba(255,255,255,.55)", 4); T.texto(c, s, x + r * 0.05, y - d + 3, r * 0.56, "Press Start 2P", "rgba(0,0,0,.32)", 400);
  }

  MybMotor.registrar("portatil", {
    fuentes: ["Press Start 2P"],
    dibujar: function (c, e) {
      var n = T.tela("portatil", 160, 144), q = n.getContext("2d"), v = e.vertical, u = e.cuadrado, k = v ? 5.2 : u ? 5.05 : 5.85, col = e.ac("#e0662f");
      var L = { w: 160 * k, h: 144 * k }; L.x = (e.W - L.w) / 2; L.y = v ? 330 : u ? 118 : (900 - L.h) / 2;
      e.salta = false; pantalla(q, e); n.vivo = true;
      e.capa("carcasa", function (g) {
        carcasa(g, e.W, e.H, L, e);
        var ran = function (x, y, an) { for (var i = 0; i < 5; i++) { g.save(); g.translate(x + i * 34, y); g.rotate(-0.5); T.F(g, T.R(-7, -an / 2, 14, an, 7), T.lin(g, -7, 0, 7, 0, ["#3a3944", "#5d5c68"])); T.S(g, T.R(-7, -an / 2, 14, an, 7), "rgba(255,255,255,.18)", 2); g.restore(); } };
        if (v) ran(660, 1500, 120); else if (!u) ran(1370, 740, 120);
        var pil = function (x, y) { hueco(g, x, y, 24); g.save(); g.translate(x, y); g.rotate(-0.45); T.F(g, T.R(-36, -9, 72, 22, 11), "rgba(10,10,20,.4)"); T.F(g, T.R(-36, -12, 72, 20, 10), T.lin(g, 0, -12, 0, 10, ["#5a5964", "#33323b"])); g.restore(); };
        if (v) { pil(330, 1500); pil(450, 1500); } else if (!u) { pil(110, 700); pil(220, 700); }
        /* ranura con el cartucho puesto (parado, arriba) */
        if (v) { T.F(g, T.R(150, 0, 600, 118, [0, 0, 18, 18]), T.lin(g, 0, 0, 0, 118, ["#5b5a66", "#6d6c78"])); for (var i = 0; i < 12; i++) T.F(g, T.R(190 + i * 44, 0, 14, 74, 4), "rgba(20,20,40,.35)"); T.F(g, T.R(150, 112, 600, 8, 4), "rgba(255,255,255,.35)"); }
      });
      var der = e.i === 3 || e.i === 0, mano = e.salta;
      if (v) { cruz(c, 215, 1290, 112, der ? 1 : 0); boton(c, 575, 1340, 62, col, false, "B"); boton(c, 735, 1250, 62, col, mano || (e.i === 2 && e.lt > 1.9 && Math.floor(e.t * 8) % 2 === 0), "A"); }
      else if (!u) { cruz(c, 165, 520, 98, der ? 1 : 0); boton(c, 1362, 560, 50, col, false, "B"); boton(c, 1492, 480, 50, col, mano || (e.i === 2 && e.lt > 1.9 && Math.floor(e.t * 8) % 2 === 0), "A"); }
      /* luz de encendido */
      var lx = v ? L.x + 4 : u ? 60 : 1430, ly = v ? 262 : u ? 60 : 120; if (!u) { T.F(c, T.C(lx + 22, ly, 26), T.rad(c, lx + 22, ly, 4, 26, [T.alfa(col, 0.7), T.alfa(col, 0)])); T.F(c, T.C(lx + 22, ly, 10), T.rad(c, lx + 19, ly - 3, 1, 11, ["#fff0d8", col])); }
      T.sombreador(c, "portatil", LCD, { tx: n }, L.x, L.y, L.w, L.h, 1700);
      /* título impreso en el plástico */
      if (e.i > 0) { var z = v ? { x: 470, y: 220, w: 720, h: 104, max: 38 } : u ? { x: 450, y: 48, w: 830, h: 74, max: 28 } : { x: 168, y: 215, w: 280, h: 300, max: 29 }; z.fuente = "Press Start 2P"; z.peso = 400; z.inter = 1.5; z.color = "rgba(255,255,255,.45)"; c.save(); c.translate(0, 2); T.frase(c, e.titulo, z); c.restore(); z.color = "#26253a"; T.frase(c, e.titulo, z); }
    }
  });
})();
