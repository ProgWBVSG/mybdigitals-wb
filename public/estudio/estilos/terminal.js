/* Terminal de fósforo · ¿Qué hace segura a una clave? Pantalla de letras dentro de un monitor de plástico, con tubo curvo. */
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
  var F1 = letra("VT323", 40, 400, 0.625), F2 = letra("VT323", 80, 400, 0.625), FM = letra("VT323", 40, 400, 1.25), LL = "#ffffff", ME = "#9a9a9a", OS = "#4c4c4c", PX = 16, PY = 20;
  var B = function (c, x, y, w, h, k) { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  var ABC = "abcdefghijklmnopqrstuvwxyz";
  function marco(c, x, y, w, h, k, doble) { [[x, y, w, 2], [x, y + h - 2, w, 2], [x, y, 2, h], [x + w - 2, y, 2, h]].forEach(function (r) { B(c, r[0], r[1], r[2], r[3], k); }); if (doble) marco(c, x + 5, y + 5, w - 10, h - 10, k); }
  function centro(c, s, x, y, f, k, n) { escribir(c, s, Math.round(x - ancho(s, f) / 2), y, f, k, n); }
  function candado(c, x, y, z, cie) { /* dibujado con signos de la terminal, z = tamaño del punto */
    var p = ["..######..", ".########.", ".##....##.", ".##....##.", ".##....##."], q = ["##########", "##########", "####..####", "####..####", "#####.####", "##########", "##########"], up = Math.round((1 - cie) * 3) * z;
    p.forEach(function (r, j) { for (var i = 0; i < 10; i++) if (r[i] === "#" && !(cie < 1 && i > 5 && j > 2)) B(c, x + i * z, y + j * z - up, z - 2, z - 2, LL); }); q.forEach(function (r, j) { for (var i = 0; i < 10; i++) if (r[i] === "#") B(c, x + i * z, y + (j + 5) * z, z - 2, z - 2, j === 0 || i === 0 ? LL : ME); });
  }
  var TUBO = "uniform sampler2D tx;uniform vec2 S;uniform vec3 col;uniform float cor;float m(vec2 u){vec2 g=u*S-.5,i=floor(g),f=fract(g);vec2 k=clamp((f-.5)*max(R/S,vec2(1.))+.5,0.,1.);return textureLod(tx,(i+k+.5)/S,0.).r;}float g(vec2 u,float l){vec2 d=exp2(l)/S*.5;return .25*(textureLod(tx,u+d,l).r+textureLod(tx,u-d,l).r+textureLod(tx,u+vec2(d.x,-d.y),l).r+textureLod(tx,u-vec2(d.x,-d.y),l).r);}\n" +
    "vec4 pinta(vec2 p){vec2 v=p/R,q=v*2.-1.;float r2=dot(q*vec2(.9,.8),q);q*=1.+.05*r2;vec2 u=q*.5+.5;u.x+=cor*.02*sin(u.y*60.+t*50.);u.y+=cor*.06;vec2 e=max(abs(q)-vec2(1.)+110./R*vec2(1.),0.)*R/110.;float al=smoothstep(1.02,.97,length(e));" +
    "float a=0.;vec3 fo=col*.028+vec3(.004,.008,.006);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){a=m(u);a+=m(u+vec2(1.3/S.x,0.))*.22;}float b=g(u,2.)*.6+g(u,3.6)*.62+g(u,5.2)*.6;float li=.5+.5*cos(u.y*S.y*3.14159);float z=.68+.32*li;vec3 c=fo+col*b*.5+mix(col,vec3(1.),.38*a)*a*z*1.05;" +
    "float ba=fract(-t*.16+u.y);c*=1.+.22*smoothstep(.93,1.,ba);c+=col*.03*smoothstep(.93,1.,ba);c*=.965+.035*sin(t*63.);c+=col*.03*hash(p+fract(t)*91.);c*=1.-.5*pow(length(q)*.7,3.);" +
    "float br=smoothstep(.24,.0,abs(length((v-vec2(.5,-1.55))*vec2(.9,1.))-2.47))*smoothstep(.5,.1,abs(v.x-.36));c+=vec3(.7,.95,.8)*br*.05;return vec4(c,al);}";

  MybMotor.registrar("terminal", {
    fuentes: ["VT323"],
    dibujar: function (cc, e) {
      var v = e.vertical, u = e.cuadrado, col = e.ac("#6dff8b"), i, j, x, y;
      var Q = v ? { x: 58, y: 128, w: 784, h: 1240 } : u ? { x: 46, y: 44, w: 808, h: 760 } : { x: 92, y: 40, w: 1416, h: 748 };
      e.capa("monitor", function (g) {
        /* escritorio en penumbra con el resplandor del tubo */
        g.fillStyle = "#0a0c0a"; g.fillRect(0, 0, e.W, e.H);
        var m = v ? 44 : u ? 34 : 60, X = Q.x - m, Y = Q.y - 32, Wm = Q.w + m * 2, Hm = Q.h + (v ? 210 : u ? 120 : 126);
        T.F(g, T.R(X, Y, Wm, Hm, 40), T.lin(g, 0, Y, 0, Y + Hm, ["#6b6a5b", "#56564a", "#3f3f37", "#2d2d28"]));
        for (i = 0; i < 9000; i++) { x = X + T.azar(i) * Wm; y = Y + T.azar(i + 9000) * Hm; g.fillStyle = T.azar(i + 4) > 0.5 ? "rgba(255,255,230,.045)" : "rgba(0,0,0,.09)"; g.fillRect(x, y, 2.4, 2.4); }
        T.S(g, T.R(X + 3, Y + 3, Wm - 6, Hm - 6, 38), "rgba(255,255,230,.18)", 4);
        /* caída hacia el vidrio: cuatro planos */
        var a = [X + 22, Y + 16, X + Wm - 22, Q.y + Q.h + 22], b = [Q.x + 6, Q.y + 6, Q.x + Q.w - 6, Q.y + Q.h - 6];
        [[[a[0], a[1], a[2], a[1], b[2], b[1], b[0], b[1]], "#1c1d19"], [[a[2], a[1], a[2], a[3], b[2], b[3], b[2], b[1]], "#2a2b25"], [[a[0], a[3], a[2], a[3], b[2], b[3], b[0], b[3]], "#4a4a40"], [[a[0], a[1], b[0], b[1], b[0], b[3], a[0], a[3]], "#23241f"]].forEach(function (p) { T.F(g, T.P(p[0]), p[1]); });
        T.S(g, T.R(a[0], a[1], a[2] - a[0], a[3] - a[1], 10), "rgba(0,0,0,.5)", 5); T.S(g, T.R(Q.x - 4, Q.y - 4, Q.w + 8, Q.h + 8, 84), T.alfa(col, 0.12), 16); T.F(g, T.R(Q.x - 2, Q.y - 2, Q.w + 4, Q.h + 4, 78), "#020302");
        /* tablero de abajo: rejilla, perillas y llave */
        var yb = Q.y + Q.h + (v ? 106 : 58), pr = function (px, py, r, an) { T.F(g, T.C(px, py + 5, r * 1.12), "rgba(0,0,0,.45)"); T.F(g, T.C(px, py, r), T.lin(g, px - r, py - r, px + r, py + r, ["#35352f", "#131311"])); for (var z = 0; z < 18; z++) { var w = z / 18 * T.TAU; T.L(g, [px + Math.cos(w) * r * 0.82, py + Math.sin(w) * r * 0.82, px + Math.cos(w) * r, py + Math.sin(w) * r], "rgba(255,255,255," + (0.05 + 0.1 * Math.max(0, -Math.sin(w))) + ")", 2.4); } T.F(g, T.C(px, py, r * 0.7), T.lin(g, px, py - r, px, py + r, ["#48483f", "#22221e"])); T.L(g, [px + Math.cos(an) * r * 0.2, py + Math.sin(an) * r * 0.2, px + Math.cos(an) * r * 0.64, py + Math.sin(an) * r * 0.64], "#d8d6c4", 4); };
        for (i = 0; i < (v ? 12 : u ? 10 : 22); i++) { T.F(g, T.R(X + 60 + i * 20, yb - 22, 8, 44, 4), "#171714"); T.F(g, T.R(X + 68 + i * 20, yb - 20, 2, 42), "rgba(255,255,230,.13)"); }
        pr(X + Wm - (v ? 300 : 320), yb, 25, -2); pr(X + Wm - (v ? 230 : 250), yb, 25, -0.8); T.F(g, T.R(X + Wm - 180, yb - 20, 62, 40, 6), "#141412"); T.F(g, T.R(X + Wm - 176, yb - 16, 28, 32, 4), "#55554a"); T.F(g, T.R(X + Wm - 146, yb - 16, 24, 32, 4), "#2d2d27");
      });
      var lx = Q.x + Q.w + (v ? 44 : u ? 34 : 60) - 74, ly = Q.y + Q.h + (v ? 106 : 58); T.F(cc, T.C(lx, ly, 34), T.rad(cc, lx, ly, 3, 34, [T.alfa(col, 0.6), T.alfa(col, 0)])); T.F(cc, T.C(lx, ly, 8), T.rad(cc, lx - 2, ly - 2, 1, 9, ["#ffffff", col]));

      /* ── pantalla de letras ── */
      var W = Math.round(Q.w / 2), H = Math.round(Q.h / 2), n = T.tela("terminal", W, H), c = n.getContext("2d"), t = Math.floor(e.t * 20) / 20, lt = e.lt, mx = 26, d2 = e.desde(2), d3 = e.desde(3);
      B(c, 0, 0, W, H, "#000000"); var cx = W / 2, cur = Math.floor(e.t * 2.5) % 2;
      if (e.i === 0) {
        var ar = ["memoria ........ bien", "teclado ........ bien", "reloj .......... bien"]; ar.forEach(function (s, i) { escribir(c, s, mx, (v ? 60 : 40) + i * PY, F1, OS, Math.floor(lt * 90 - i * 18)); });
        var o = entra(e.titulo, W - mx * 2, v ? 6 : 3, [F2, FM, F1]), lh = o.f === F2 ? 48 : 42, y0 = v ? 230 : u ? 190 : 182, vis = Math.floor((lt - 0.35) * 30), fin = null;
        o.l.forEach(function (s, i) { var q = Math.max(0, Math.min(s.length, vis)); if (vis > 0 || i === 0) fin = [mx + ancho(s.slice(0, q), o.f), y0 + i * lh]; escribir(c, s, mx, y0 + i * lh, o.f, LL, q); vis -= s.length; });
        if (cur || vis < 0) B(c, fin[0] + 4, fin[1] - 28, 22, 32, LL); B(c, mx, y0 - 52, W - mx * 2, 2, ME); B(c, mx, y0 + o.l.length * lh - 14, (W - mx * 2) * T.clamp(lt / 1.4), 2, ME);
      } else {
        var tl = entra(e.titulo, W - mx * 2 - 20, 2, [F1]); tl.l.forEach(function (s, i) { escribir(c, i ? s : "> " + s, mx + (i ? 32 : 0), (v ? 44 : 34) + i * PY, F1, ME); }); var y1 = (v ? 44 : 34) + tl.l.length * PY - 8; B(c, mx, y1, W - mx * 2, 2, OS);
        var g = entra(e.txt, W - mx * 2 - 4, v ? 4 : u ? 3 : 2, v || u ? [FM, F1] : [F2, FM, F1]), lh2 = g.f === F2 ? 40 : 34, ly2 = H - (v ? 40 : u ? 26 : 26) - (g.l.length - 1) * lh2, yt = y1 + 10, yf = ly2 - 46, al = yf - yt, mid = yt + al / 2;
        if (e.i === 1) {
          /* seis casilleros que se prueban y se traban de a uno */
          var K = "futbol", cw = v || u ? 50 : 66, ch = 58, bx = cx - (cw * 6) / 2, by = v ? mid - 66 : yt + (u ? 28 : 14), cae = 1.75, rom = lt > cae + 0.15;
          var nt = T.clamp((lt - 0.65) / (cae - 0.65));
          /* pared de intentos detrás: cada renglón es una clave probada */
          if (lt > 0.6) for (y = 0; y < Math.ceil(al / PY); y++) for (x = 0; x < (v || u ? 3 : 5); x++) { var ry = yt + 14 + y * PY, rx = mx + x * ((W - mx * 2) / (v || u ? 3 : 5)) + 6; if (ry > by - 22 && ry < by + ch + (v ? 84 : 70)) continue; if (!rom && ry > yf - 6) continue; if (rom) { var ca = (lt - cae - 0.15) * (90 + 260 * T.azar(y * 7 + x)); ry += ca * ca * 0.006 + ca * 0.3; if (ry > yf - 6) continue; } var s = ""; for (i = 0; i < 6; i++) { var fijo = nt > (i + 1) / 6.3; s += fijo && !rom ? K[i] : ABC[Math.floor(T.azar(Math.floor(e.t * 20) * 3 + y * 91 + x * 17 + i * 5) * 26)]; } escribir(c, s, rx, ry, F1, OS); }
          for (i = 0; i < 6; i++) {
            var esc = lt > 0.06 + i * 0.08, tr = nt > (i + 1) / 6.3 || lt >= cae, g2 = esc ? (lt < 0.65 ? "*" : tr ? K[i] : ABC[Math.floor(T.azar(Math.floor(e.t * 20) + i * 9) * 26)]) : "", ox = 0, oy = 0; if (rom) { var q = lt - cae - 0.15; ox = (i - 2.5) * 9 * T.sal(q / 0.4); oy = Math.round(Math.sin(i * 2.1) * 7 * T.sal(q / 0.35)); }
            var X = bx + i * cw + 3 + ox, Y = by + oy; if (tr) { B(c, X, Y, cw - 6, ch, LL); centro(c, g2, X + (cw - 6) / 2, Y + 42, F2, "#000000"); } else { marco(c, X, Y, cw - 6, ch, ME); centro(c, g2, X + (cw - 6) / 2, Y + 42, F2, LL); }
            if (rom) for (j = 0; j < 5; j++) { q = lt - cae - 0.15; var a = T.azar(i * 9 + j) * T.TAU, r = q * (60 + 160 * T.azar(j + i * 3)); if (q < 0.7) B(c, X + cw / 2 + Math.cos(a) * r, Y + ch / 2 + Math.sin(a) * r * 0.6 + q * q * 90, 6 - q * 6, 6 - q * 6, LL); }
          }
          var num = String(Math.floor(T.sal(nt) * 308915776)).replace(/\B(?=(\d{3})+$)/g, "."); if (lt > 0.6) { var yn = by + ch + 34; if (rom && Math.floor(lt * 5) % 2 === 0 || !rom) { } centro(c, num, cx, yn + 4, FM, LL); centro(c, "combinaciones", cx, yn + 26, F1, ME); if (rom && !u) { var ya = yn + (v ? 78 : 58), wa = 10 * PX + 24; if (ya + 14 < yf + 12) { B(c, cx - wa / 2, ya - 18, wa, 24, Math.floor(lt * 5) % 2 ? LL : ME); centro(c, "ENCONTRADA", cx, ya, F1, "#000000"); } } }
        } else if (e.i === 2) {
          /* cada letra multiplica por 26: un punto, un renglón, una pared, y ya no entra */
          var et = [0.15, 0.75, 1.5, 2.45], pz = v || u ? 9 : 12, gx = v ? mx : u ? mx + 2 * PX : mx + 10 * PX, wr = W - mx - gx, porF = 26, sp = Math.floor(wr / porF), f0 = yt + 22 + (u ? 20 : 0); if (u) escribir(c, "letras", mx + 4, yt + 18, F1, ME);
          var ren = function (txt, y, k, on) { if (on) { B(c, mx, y - 17, (u ? 1 : 9) * PX + (u ? 8 : 4), 22, LL); escribir(c, txt, mx + 4, y, F1, "#000000"); } else escribir(c, txt, mx + 4, y, F1, k); }, ac = lt < et[1] ? 0 : lt < et[2] ? 1 : lt < et[3] ? 2 : 3, off = v ? 24 : 0, ys = [f0, f0 + 28 + off, f0 + 56 + off * 2];
          if (lt > et[0]) { ren(u ? "6" : "6 letras", ys[0], ME, ac === 0); B(c, gx, ys[0] - 12 + off, sp - 3, 12, LL); }
          if (lt > et[1]) { ren(u ? "7" : "7 letras", ys[1], ME, ac === 1); for (i = 0; i < 26 * T.clamp((lt - et[1]) / 0.5); i++) B(c, gx + i * sp, ys[1] - 12 + off, sp - 3, 12, LL); }
          if (lt > et[2]) { ren(u ? "8" : "8 letras", ys[2], ME, ac === 2); var fil = Math.floor((yf - ys[2] - off + 14) / 7), tot = 26 * 26, k2 = T.clamp((lt - et[2]) / 0.75), ch2 = Math.max(3, Math.floor((yf - ys[2] - off + 12) / 26 * 1)); for (j = 0; j < 26; j++) for (i = 0; i < 26; i++) if (j * 26 + i < tot * k2 * k2) B(c, gx + i * sp, ys[2] - 12 + off + j * ch2, sp - 3, Math.max(1, ch2 - 1), (i + j) % 3 ? ME : LL); }
          if (lt > et[3]) { /* la pared se come la pantalla */ var k3 = T.clamp((lt - et[3]) / 0.7), ce = 9, fr = Math.max(yt, T.lerp(yf + 40, yt - 40, k3) + 26); if (fr < yf + 14) B(c, 0, fr, W, yf + 14 - fr, "#000000"); for (y = yt; y < yf + 14; y += ce) for (x = mx; x < W - mx - 4; x += ce) if (y > T.lerp(yf + 40, yt - 40, k3) + T.azar(x * 3.1) * 26) B(c, x, y, ce - 2, ce - 2, T.azar(x + y * 3 + Math.floor(e.t * 8)) > 0.75 ? LL : ME); if (k3 > 0.4) { var w9 = 12 * 32 - 60, m9 = v || u ? "9 letras" : "9 letras", w0 = ancho(m9, F2) + 40; B(c, cx - w0 / 2 - 6, mid - 34, w0 + 12, 68, "#000000"); marco(c, cx - w0 / 2, mid - 28, w0, 56, LL); centro(c, m9, cx, mid + 14, F2, LL); } }
        } else {
          /* cuatro palabras, el ataque rebota y se cierra el candado */
          var P = ["mate", "nube", "tren", "luna"], cu = v || u ? 2 : 4, ww = v || u ? 160 : 156, apre = u && tl.l.length > 2, hh = apre ? 34 : 40, gap = apre ? 6 : 10, tx = cx - (cu * ww + (cu - 1) * gap) / 2, ty = yt + (v ? 40 : apre ? 0 : 8), sg = T.clamp((lt - 2.55) / 0.3), fw = Math.floor(4 / cu);
          var nn = Math.floor((lt - 0.1) * 17), yA = ty + fw * (hh + gap) + (apre ? 0 : 6);
          P.forEach(function (p, i) { var X = tx + (i % cu) * (ww + gap), Y = ty + Math.floor(i / cu) * (hh + gap); if (nn > 0) { marco(c, X, Y, ww, hh, nn >= p.length ? LL : ME); centro(c, p.slice(0, Math.max(0, nn)), X + ww / 2, Y + hh - 7, F2, LL); if (nn < p.length) B(c, X + ww / 2 + ancho(p.slice(0, nn), F2) / 2 + 2, Y + 8, 14, 26, LL); } nn -= p.length + 1; });
          var hi = lt > 1.25; if (hi) {
            var big = ["3.656.158.440.062.976"], nb = T.clamp((lt - 1.25) / 0.7), yc = yA + 26; var full = "3656158440062976", dg = Math.ceil(nb * 16), st = full.slice(0, dg).replace(/\B(?=(\d{3})+$)/g, "."); if (nb >= 1) big.forEach(function (s, i) { centro(c, s, cx - (sg > 0 && !v && !u ? 0 : 0), yc + i * 30, FM, LL); }); else { centro(c, st, cx, yc, FM, LL); }
            var yl = yc + big.length * 30 - 8; if (!u) centro(c, "combinaciones", cx, yl, F1, ME);
            /* flechas del ataque: chocan contra el marco y vuelven */
            if (lt < 2.6) for (i = 0; i < 5; i++) { var w = (e.t * 1.7 + i * 0.37) % 1, izq = i % 2, xx = w < 0.55 ? w / 0.55 : 1 - (w - 0.55) / 0.45 * 0.8, X2 = izq ? T.lerp(4, tx - 22, xx) : T.lerp(W - 20, tx + cu * ww + (cu - 1) * gap + 6, xx); if (!v && !u) escribir(c, izq === (w < 0.55 ? 1 : 0) ? ">" : "<", X2, ty + 28 + (i - 2) * 9, F1, LL); }
            var dis = yf - yl; if (sg > 0) { var z = v ? Math.min(12, Math.floor((yf - yl - 92) / 13)) : 6, an = 10 * z, hc = 12 * z, sx, sy, tg = "ACCESO SEGURO", wt = ancho(tg, FM) + 26; sy = v ? yl + 24 : u ? yf - 28 : yl + 14; if (v) { candado(c, cx - an / 2, sy + 12, z, sg); sy += hc + 26; } else if (!u) candado(c, cx - wt / 2 - an - 18, yf - hc + 4, z, sg); sy = v ? Math.min(sy, yf - 44) : yf - 36; var on = lt > 2.85; if (on) { B(c, cx - wt / 2, sy, wt, 40, LL); centro(c, tg, cx, sy + 33, FM, "#000000"); marco(c, cx - wt / 2 - 6, sy - 6, wt + 12, 52, ME); } }
          }
        }
        var vv = Math.floor((lt - 0.1) * 28), fi2 = [mx, ly2]; g.l.forEach(function (s, i) { var q = Math.max(0, Math.min(s.length, vv)); if (vv > 0 || i === 0) fi2 = [mx + ancho(s.slice(0, q), g.f), ly2 + i * lh2]; escribir(c, s, mx, ly2 + i * lh2, g.f, LL, q); vv -= s.length; }); if ((cur || vv < 0) && fi2[0] < W - 34) B(c, fi2[0] + 4, fi2[1] - 27, 14, 30, LL); B(c, mx, ly2 - 39, W - mx * 2, 2, OS);
      }
      n.vivo = true; var salto = e.i > 0 ? Math.max(0, 1 - lt / 0.16) : Math.max(0, 1 - lt / 0.25);
      T.sombreador(cc, "terminal", TUBO, { tx: n, S: [W, H], col: T.rgb(col).map(function (z) { return z / 255; }), cor: salto, t: Math.floor(e.t * 30) / 30 }, Q.x, Q.y, Q.w, Q.h, 1600);
    }
  });
})();
