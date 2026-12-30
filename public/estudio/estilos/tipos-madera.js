/* Tipos de madera · ¿Cómo se imprimía un cartel? */
(function () {
  var T = MybMotor.T, FA = "Alfa Slab One", FR = "Rye", FB = "Bevan", NEG = "#1c1714", PAP = "#ecdfc3";
  /* el taller visto de arriba: A = color, Z = altura (R), tinta fresca (G) y metal (B). La luz entra rasante y las sombras se calculan */
  var TALLER = [
    "uniform sampler2D A,Z;uniform float z;",
    "float al(vec2 u,float l){return textureLod(Z,u,l).r;}",
    "vec4 pinta(vec2 p){vec2 u=p/R,q=p/z,d=z/R*1.3;vec3 m=texture(Z,u).rgb;float h=m.r;",
    " vec2 g=vec2(al(u+vec2(d.x,0.),.4)-al(u-vec2(d.x,0.),.4),al(u+vec2(0.,d.y),.4)-al(u-vec2(0.,d.y),.4))*15.;vec2 d2=d*2.6;",
    " g+=vec2(al(u+vec2(d2.x,0.),1.6)-al(u-vec2(d2.x,0.),1.6),al(u+vec2(0.,d2.y),1.6)-al(u-vec2(0.,d2.y),1.6))*7.;",
    " g+=(vec2(noise(q*.9),noise(q*.9+50.))-.5)*mix(.10,.34,m.g);vec3 n=normalize(vec3(-g,1.)),L=normalize(vec3(-.62,.56,.55));",
    " float s=0.,j=hash(p);for(int i=1;i<=16;i++){float t=(float(i)-.5*j)*6.2;vec2 v=u+L.xy*t*z/R;float a=textureLod(Z,v,min(3.,float(i)*.22)).r;s=max(s,smoothstep(0.,.03+t*.0011,a-h-t*.0062));}",
    " float ao=clamp((al(u,4.5)-h)*1.5,0.,.42),di=max(dot(n,L),0.)/.55*.62;vec3 c=texture(A,u).rgb;c*=c;",
    " vec3 o=c*(vec3(1.18,1.08,.92)*di*(1.-s*.86)+vec3(.36,.38,.44)*(1.-ao));vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(n,H),0.),mix(16.,46.,m.g));",
    " o+=sp*(1.-s)*(m.g*.36+m.b*.34)*vec3(1.,.94,.84);vec2 e=u-.5;o*=1.10-dot(e,e)*.95;o=o*1.16/(1.+o*.18);return vec4(sqrt(max(o,0.)),1.);}"
  ].join("\n");
  function veta(clave, base, osc, fuerza) { /* madera: anillos estirados y poros */
    return T.hacer("tipos-v" + clave, 512, 512, function (k) { var a = T.rgb(base), b = T.rgb(osc), d = k.createImageData(512, 512), i = 0; for (var y = 0; y < 512; y++) for (var x = 0; x < 512; x++) { var n = T.ruido(x * 0.022, y * 0.0032) * 5.5 + T.ruido(x * 0.3, y * 0.012) * 0.5, r = Math.abs(n % 1 - 0.5) * 2, po = T.ruido(x * 0.95, y * 0.045) > 0.76 ? 0.45 : 0, v = T.clamp((r * 0.55 + T.ruido(x * 0.6, y * 0.02) * 0.35 + po) * fuerza); d.data[i++] = a[0] + (b[0] - a[0]) * v; d.data[i++] = a[1] + (b[1] - a[1]) * v; d.data[i++] = a[2] + (b[2] - a[2]) * v; d.data[i++] = 255; } k.putImageData(d, 0, 0); });
  }
  var memo = {}, ids = 0;
  function pat(k, clave, base, osc, f, i) { var n = clave + (k.canvas._id || (k.canvas._id = ++ids)) , p = memo[n]; if (!p) p = memo[n] = k.createPattern(veta(clave, base, osc, f), "repeat"); if (p.setTransform) p.setTransform(new DOMMatrix([0.55, 0, 0, 0.55, T.azar(i) * 400, T.azar(i + 9) * 400])); return p; }
  function astro(q, x, y, r) { for (var i = 0; i < 10; i++) { var a = i * Math.PI / 5 - Math.PI / 2, b = i % 2 ? r * 0.42 : r; q[i ? "lineTo" : "moveTo"](x + Math.cos(a) * b, y + Math.sin(a) * b); } q.closePath(); }
  /* cada renglón se estira a todo el ancho, como en los carteles de verdad */
  function armar(k, w, h) {
    var y = -h / 2, L = []; [["GRAN", FR, 0.27, 0], ["BAILE", FA, 0.43, 1], ["*HOY*", FB, 0.30, 0]].forEach(function (f) { var hh = h * f[2], a = f[0].split("").map(function (c) { if (c === "*") return 62; T.tipo(k, 100, f[1], 400); return k.measureText(c).width * (c === "I" ? 1.15 : 1) + 10; }), s = a.reduce(function (x, b) { return x + b; }, 0), x = -w / 2; f[0].split("").forEach(function (c, i) { var bw = a[i] / s * w; L.push({ c: c, f: f[1], x: x + bw / 2, y: y + hh / 2, w: bw - 3, h: hh - 3, r: f[3], n: L.length }); x += bw; }); y += hh; }); return L;
  }
  function glifo(k, b, esp, color, op) { /* letra estirada adentro de su taco */
    k.save(); k.translate(b.x, b.y); k.scale(esp, 1); k.fillStyle = color; if (op) k.globalAlpha = op; if (b.c === "*") { k.beginPath(); k.scale(1, Math.min(1.5, b.h / b.w)); astro(k, 0, b.w * 0.03, b.w * 0.44); k.fill(); } else { T.tipo(k, 100, b.f, 400); k.textAlign = "left"; k.textBaseline = "alphabetic"; var m = k.measureText(b.c), gw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; k.scale((b.w - 16) / gw, (b.h - 18) / gh); k.fillText(b.c, m.actualBoundingBoxLeft - gw / 2, m.actualBoundingBoxAscent - gh / 2); } k.restore();
  }
  /* tinta de prensa sobre papel: la veta del taco se marca como falta de tinta */
  function gastar(k, w, h, s) { k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = "destination-out"; for (var i = 0; i < 420; i++) { var x = T.azar(i + s) * w, y = T.azar(i * 3 + s) * h, l = (0.03 + T.azar(i + 5) * 0.16) * h; k.globalAlpha = 0.2 + 0.6 * T.azar(i + 2); k.fillRect(x, y, 0.8 + T.azar(i + 7) * 1.5, l); } for (i = 0; i < 1500; i++) { k.globalAlpha = 0.5 + 0.5 * T.azar(i); k.beginPath(); k.arc(T.azar(i + 77) * w, T.azar(i * 2 + 31) * h, 0.4 + T.azar(i + 3) * 1.6, 0, T.TAU); k.fill(); } k.restore(); }
  function repartir(s, n) { /* renglones parejos */ var p = s.split(" "), mejor = null, cm = 1e9; n = Math.min(n, p.length); (function va(i, q, L) { if (q === 1) { var a = L.concat([p.slice(i).join(" ")]), m = 0; a.forEach(function (l) { m += Math.pow(l.length, 2); }); if (m < cm) { cm = m; mejor = a; } return; } for (var j = i + 1; j <= p.length - q + 1; j++) va(j, q - 1, L.concat([p.slice(i, j).join(" ")])); })(0, n, []); return mejor; }

  MybMotor.registrar("tipos-madera", {
    fuentes: [FA, FR, FB],
    dibujar: function (c, e) {
      var W = e.W, Hh = e.H, H = !e.vertical && !e.cuadrado, V = e.vertical, t = e.t, ESC = Math.min(1, e.px), rojo = e.ac("#b5301f"), lt = e.lt, i;
      var ta = T.tela("tipos-a", W * ESC, Hh * ESC), tz = T.tela("tipos-z", W * ESC, Hh * ESC), ka = ta.getContext("2d"), kz = tz.getContext("2d"); ta.vivo = tz.vivo = true;
      function par(fn) { [ka, kz].forEach(function (k) { k.save(); fn(k); k.restore(); }); }
      function al(h, tin, met) { return "rgb(" + Math.round(T.clamp(h) * 255) + "," + Math.round((tin || 0) * 255) + "," + Math.round((met || 0) * 255) + ")"; }
      function pon(k, f, col, h, tin, met) { T.F(k, f, k === kz ? al(h, tin, met) : col); }
      par(function (k) { k.setTransform(ESC, 0, 0, ESC, 0, 0); k.lineCap = k.lineJoin = "round"; });
      [ka, kz].forEach(function (k) { k.setTransform(ESC, 0, 0, ESC, 0, 0); k.lineJoin = k.lineCap = "round"; });
      /* mesa de tablones */
      ka.drawImage(T.hacer("tipos-mesa" + W + Hh, W * ESC, Hh * ESC, function (k) { k.scale(ESC, ESC); for (var j = 0; j < Hh / 150; j++) { k.save(); k.beginPath(); k.rect(0, j * 150, W, 150); k.clip(); k.translate(T.azar(j) * 300, j * 150); k.rotate(-Math.PI / 2); k.scale(0.9, 1.7); k.fillStyle = k.createPattern(veta("mesa", "#7a5c40", "#35241a", 1), "repeat"); k.fillRect(-1200, -600, 2600, 3000); k.restore(); k.fillStyle = "rgba(20,10,4," + 0.22 * T.azar(j + 3) + ")"; k.fillRect(0, j * 150, W, 150); } }), 0, 0, W, Hh);
      kz.fillStyle = al(0.1); kz.fillRect(0, 0, W, Hh); for (i = 1; i < Hh / 150; i++) T.L(kz, [0, i * 150, W, i * 150], al(0.03), 5);

      var X = W / 2, Y = H ? 412 : V ? 716 : 414, fw = H ? 800 : V ? 640 : 590, fh = H ? 442 : V ? 690 : 410, B = armar(ka, fw, fh), BF = B.map(function (b) { var q = Object.assign({}, b); q.x = -b.x; return q; }); /* la forma va al revés: letras y orden */
      function taco(k, b, o) { /* o: alt, esc, rot, tinta (0..1), espejo */
        k.save(); k.translate(b.x + (o.dx || 0), b.y + (o.dy || 0)); if (o.rot) k.rotate(o.rot); var s = 1 + (o.alt || 0) * 0.55; k.scale(s, s); var c0 = { x: 0, y: 0, w: b.w, h: b.h, c: b.c, f: b.f }, z = 0.46 + (o.alt || 0), m = o.m || 1, r = T.R(-b.w / 2, -b.h / 2, b.w, b.h, 3);
        if (k === kz) { T.F(k, r, al(z * m)); glifo(k, c0, o.dere ? 1 : -1, al((z + 0.15) * m, o.tinta || 0)); } else { T.F(k, r, pat(k, "taco", "#e0b374", "#8d5a2c", 0.85, b.n)); k.fillStyle = "rgba(70,34,8," + (0.05 + 0.16 * T.azar(b.n + 4)) + ")"; k.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); glifo(k, c0, o.dere ? 1 : -1, "#a8703a", 0.62); if (o.tinta > 0) glifo(k, c0, o.dere ? 1 : -1, b.r ? rojo : NEG, 0.96); } k.restore();
      }
      function rama(k, trabada) { /* marco de hierro, imposiciones de madera y cuñas */
        var a = fw / 2, b = fh / 2, g = H ? 58 : 48; pon(k, T.R(-a - g, -b - g, fw + g * 2, fh + g * 2, 10), "#4b4844", 0.5, 0, 0.8); pon(k, T.R(-a - g + 28, -b - g + 28, fw + g * 2 - 56, fh + g * 2 - 56, 3), "#2b211a", 0.08); [[-a - g + 14, -b - g + 14], [a + g - 14, -b - g + 14], [-a - g + 14, b + g - 14], [a + g - 14, b + g - 14]].forEach(function (p) { pon(k, T.C(p[0], p[1], 8), "#77726a", 0.56, 0, 1); });
        var im = function (x, y, w, h, i) { pon(k, T.R(x, y, w, h, 2), k === ka ? pat(k, "imp", "#b98a58", "#6b4426", 0.9, i) : "", 0.3); }; im(-a, -b - g + 30, fw, g - 33, 40); im(-a - g + 30, -b, g - 33, fh, 41); im(a + 3, -b, g - 33, fh, 42); im(-a, b + 3, fw, g - 33, 43);
        [-0.6, -0.2, 0.2, 0.6].forEach(function (x, i) { var d = (1 - trabada) * 26 * (i % 2 ? 1 : -1); pon(k, T.P([x * a - 46 + d, b + 4, x * a + 46 + d, b + 4, x * a + 46 + d, b + 13, x * a - 46 + d, b + 20]), "#8b867c", 0.38, 0, 1); pon(k, T.P([x * a - 46 - d, b + 22, x * a + 46 - d, b + 15, x * a + 46 - d, b + 28, x * a - 46 - d, b + 28]), "#a39d90", 0.41, 0, 1); });
      }
      function rodillo(k, x, y, L, giro, col, alt) { /* x: eje del rodillo; el mango sale a la derecha */
        k.save(); k.translate(x, y); var z = alt || 0.62; pon(k, T.P([54, -L / 2 - 24, 74, -L / 2 - 24, 190, -26, 190, 26, 74, L / 2 + 24, 54, L / 2 + 24, 160, 0]), "#8f8a80", z + 0.1, 0, 1); pon(k, T.R(-12, -L / 2 - 32, 86, 17, 6), "#9b958a", z + 0.12, 0, 1); pon(k, T.R(-12, L / 2 + 15, 86, 17, 6), "#9b958a", z + 0.12, 0, 1);
        var r = T.R(-52, -L / 2, 104, L, 7); if (k === kz) T.F(k, r, T.lin(k, -52, 0, 52, 0, [al(z - 0.2, 0.9), al(z + 0.06, 0.9), al(z + 0.16, 0.9), al(z + 0.19, 0.9), al(z + 0.16, 0.9), al(z + 0.06, 0.9), al(z - 0.2, 0.9)])); else { T.F(k, r, col); if (L > 300) { k.save(); k.beginPath(); r(k); k.clip(); k.fillStyle = NEG; k.fillRect(-60, -L / 2, 120, 20 + fh * 0.27 - 4); k.fillRect(-60, L / 2 - 20 - fh * 0.3 + 4, 120, fh * 0.3 + 30); k.restore(); } for (var i = 0; i < 26; i++) { var a = (T.azar(i) + giro) % 1, xx = Math.cos(a * Math.PI) * 50; k.fillStyle = i % 2 ? "rgba(255,230,200,.10)" : "rgba(0,0,0,.18)"; k.fillRect(xx, -L / 2 + T.azar(i + 3) * L * 0.8, 3 * Math.sin(a * Math.PI), L * 0.2); } }
        var mg = T.R(186, -25, 190, 50, 24); if (k === kz) T.F(k, mg, T.lin(k, 0, -25, 0, 25, [al(z - 0.02, 0.4), al(z + 0.2, 0.4), al(z - 0.02, 0.4)])); else T.F(k, mg, "#7b2c1c"); pon(k, T.R(178, -21, 18, 42, 4), "#b9975a", z + 0.17, 0, 1); k.restore();
      }
      function hojaPapel(k, w, h, alt, op) { pon(k, T.R(-w / 2, -h / 2, w, h, 1), PAP, alt); if (k === ka) { k.save(); k.beginPath(); k.rect(-w / 2, -h / 2, w, h); k.clip(); for (var i = 0; i < 70; i++) T.L(k, [(T.azar(i) - 0.5) * w, (T.azar(i + 9) - 0.5) * h, (T.azar(i) - 0.5) * w + 14 * T.azar(i + 3), (T.azar(i + 9) - 0.5) * h + 6], "rgba(120,84,40,.22)", 1); k.restore(); } }
      function impreso() { var w = fw + 60, h = fh + 60; return T.hacer("tipos-imp" + W + Hh + rojo, w * 1.2, h * 1.2, function (k) { k.scale(1.2, 1.2); k.translate(w / 2, h / 2); B.forEach(function (b) { glifo(k, b, 1, b.r ? rojo : NEG); }); gastar(k, w * 1.2, h * 1.2, 3); }); }

      if (e.i === 0) {
        /* un cartel recién salido, con las herramientas alrededor */
        var pw = H ? 1010 : V ? 790 : 780, ph = H ? 780 : V ? 1160 : 770, py = H ? 450 : V ? 780 : 450, en = T.sal(lt / 0.7), gi = -0.022 + (1 - en) * 0.35, lin = repartir(e.titulo.toUpperCase(), H ? 3 : V ? 4 : 3);
        var tit = T.hacer("tipos-tit" + W + Hh + e.titulo + rojo, pw * 1.2, ph * 1.2, function (k) { k.scale(1.2, 1.2); var m = 54, y = m + 40, hl = (ph - y * 2) / lin.length, fu = [FA, FR, FB, FA], mx = Math.max.apply(null, lin.map(function (l) { return l.length; })); [m, ph - m].forEach(function (yy) { T.L(k, [m, yy, pw - m, yy], NEG, 9); T.L(k, [m, yy + (yy < 100 ? 14 : -14), pw - m, yy + (yy < 100 ? 14 : -14)], NEG, 3); }); lin.forEach(function (l, i) { T.tipo(k, 100, fu[i % 4], 400); k.textAlign = "left"; k.textBaseline = "alphabetic"; k.fillStyle = i === 1 ? rojo : NEG; var q = k.measureText(l), gw = q.actualBoundingBoxRight + q.actualBoundingBoxLeft, gh = q.actualBoundingBoxAscent + q.actualBoundingBoxDescent, sy = (hl - 24) / gh, sx = Math.min((pw - m * 2) / gw, sy * 1.15); sy = Math.min(sy, sx * 2.1); k.save(); k.translate(pw / 2, y + hl * (i + 0.5)); k.scale(sx, sy); k.fillText(l, q.actualBoundingBoxLeft - gw / 2, q.actualBoundingBoxAscent - gh / 2); k.restore(); }); gastar(k, pw * 1.2, ph * 1.2, 8); });
        par(function (k) { k.translate(W / 2, py + (1 - en) * Hh); k.rotate(gi); hojaPapel(k, pw, ph, 0.13 + (1 - en) * 0.5); if (k === ka) k.drawImage(tit, -pw / 2, -ph / 2, pw, ph); });
        var su = H ? [[128, 300, -0.2, 0], [170, 600, 0.16, 4], [1478, 640, 0.12, 6], [1452, 170, -0.24, 9]] : V ? [[110, 90, 0.2, 0], [330, 70, -0.1, 6], [800, 1490, 0.14, 4], [600, 1520, -0.1, 9]] : []; par(function (k) { su.forEach(function (s, i) { var a = T.sal((lt - 0.35 - i * 0.09) / 0.35); if (lt < 0.35 + i * 0.09) return; k.save(); k.translate(s[0], s[1]); k.rotate(s[2]); var b = B[s[3]], q = 190 / b.h; k.scale(q, q); taco(k, { x: 0, y: 0, w: b.w, h: b.h, c: b.c, f: b.f, r: b.r, n: b.n }, { alt: (1 - a) * 0.4 - 0.12, tinta: 1 }); k.restore(); }); if (V) { k.translate(210, 1500); rodillo(k, 0, 0, 170, 0, rojo, 0.4); } });
      } else {
        par(function (k) {
          k.translate(X, Y); var caida = 9; rama(k, e.i === 1 ? T.suave((lt - 3) / 0.4) : 1);
          if (e.i === 1) { BF.forEach(function (b, i) { var o = (i * 7) % B.length, q = (lt - 0.25 - o * 0.2) / 0.34; if (q <= 0) return; var a = q < 1 ? 1 - q * q : Math.max(0, Math.sin((q - 1) * 5) * 0.07 * (2 - q)); if (q > 2) a = 0; taco(k, b, { alt: a * 0.5, rot: a * (T.azar(i) - 0.5) * 1.2, dx: a * (T.azar(i + 3) - 0.5) * 160, dy: -a * 150 }); }); return; }
          /* paso 2: el rodillo va y vuelve dejando tinta */
          var rec = fw / 2 + 330, rx = lt < 1.35 ? T.lerp(-rec, rec * 0.9, T.suave((lt - 0.15) / 1.2)) : 9999, me = e.i === 3; BF.forEach(function (b) { taco(k, b, { tinta: me || rx > b.x + b.w * 0.2 ? 1 : 0 }); });
          if (e.i === 2) {
            if (lt < 1.5) rodillo(k, rx, 0, fh + 40, lt * 1.6, rojo);
            /* espejo de mano: adentro, las mismas letras se leen derechas */
            var es = T.sal((lt - 1.3) / 0.6), R = (H ? 178 : V ? 200 : 150); if (es > 0) { var ex = T.lerp(fw / 2 + 600, T.lerp(fw * 0.25, -fw * 0.25, T.suave((lt - 1.95) / 1.6)), es), ey = B[5].y; pon(k, T.C(ex, ey, R + 17), "#b9924a", 0.8, 0, 1); k.save(); k.translate(ex, ey); k.rotate(0.85); pon(k, T.R(R + 8, -20, R * 1.05, 40, 18), "#5d3320", 0.8, 0.5); pon(k, T.R(R + 6, -23, 34, 46, 6), "#b9924a", 0.84, 0, 1); k.restore(); k.save(); k.beginPath(); k.arc(ex, ey, R, 0, T.TAU); k.clip(); pon(k, T.C(ex, ey, R), "#cfd4d2", 0.66); k.translate(ex * 2, 0); k.scale(-1, 1); BF.forEach(function (b) { if (Math.abs(b.x - ex) < R + b.w && Math.abs(b.y - ey) < R + b.h) taco(k, b, { tinta: 1, alt: 0, m: 1.12 }); }); k.restore(); if (k === ka) { k.save(); k.beginPath(); k.arc(ex, ey, R, 0, T.TAU); k.clip(); k.globalAlpha = 0.24; T.F(k, T.P([ex - R, ey + R * 0.3, ex + R * 0.1, ey - R, ex + R * 0.5, ey - R, ex - R, ey + R]), "#fff"); k.globalAlpha = 0.12; k.fillStyle = "#dff0f4"; k.fillRect(ex - R, ey - R, R * 2, R * 2); k.restore(); } }
          } else {
            var pw = fw + 70, ph = fh + 70, ap = T.sal((lt - 0.1) / 0.5), pr = T.suave((lt - 0.6) / 0.35) * (1 - T.suave((lt - 1.45) / 0.45)), vu = T.suave((lt - 1.75) / 0.7);
            if (lt > 0.1) { k.save(); k.translate(0, (1 - ap) * -Hh); if (vu <= 0) { hojaPapel(k, pw, ph, 0.64 + (1 - ap) * 0.2); if (k === kz && lt > 1) { k.globalAlpha = 0.32; BF.forEach(function (b) { glifo(k, b, -1, al(0.72)); }); } } else { var co = -Math.cos(vu * Math.PI), le = Math.sin(vu * Math.PI), q = 1 + le * 0.12 + 0.03 * vu; k.rotate(-0.028 * vu); k.scale(Math.max(0.02, Math.abs(co)) * q, q); hojaPapel(k, pw, ph, 0.68 - 0.15 * T.clamp(vu * 2 - 1) + le * 0.28); if (co > 0 && k === ka) k.drawImage(impreso(), -fw / 2 - 30, -fh / 2 - 30, fw + 60, fh + 60); if (co > 0 && k === kz) B.forEach(function (b) { glifo(k, b, 1, al(0.665 - 0.15 * T.clamp(vu * 2 - 1) + le * 0.28, 0.4)); }); } k.restore(); }
            if (lt > 0.5 && lt < 2) { /* platina */ k.save(); var sc = 1 + (1 - pr) * 0.5; k.translate(0, (1 - pr) * -Hh * 0.95); k.scale(sc, sc); var gw = fw + 116, gh = fh + 100; pon(k, T.R(-gw / 2, -gh / 2, gw, gh, 16), "#5a5650", 0.86, 0, 0.7); pon(k, T.R(-gw / 2 + 22, -gh / 2 + 22, gw - 44, gh - 44, 8), "#4a4642", 0.81, 0, 0.6); [-1, 1].forEach(function (l) { pon(k, T.P([-gw / 2 + 24, l * gh / 2 - l * 24, -gw / 2 + 64, l * gh / 2 - l * 24, 40, 0, 0, l * 24]), "#5a5650", 0.86, 0, 0.7); pon(k, T.P([gw / 2 - 24, l * gh / 2 - l * 24, gw / 2 - 64, l * gh / 2 - l * 24, -40, 0, 0, l * 24]), "#5a5650", 0.86, 0, 0.7); }); pon(k, T.C(0, 0, 104), "#6b665e", 0.9, 0, 0.8); k.rotate(lt * 5); pon(k, T.C(0, 0, 66), "#8f887c", 0.95, 0, 1); pon(k, T.R(-230, -17, 460, 34, 16), "#a29a8b", 0.98, 0, 1); pon(k, T.C(-226, 0, 30), rojo, 1, 0.6); pon(k, T.C(226, 0, 30), rojo, 1, 0.6); k.restore(); }
          }
        });
        /* papeles impresos: el título arriba y la leyenda en una tira de prueba */
        var ot = { x: H ? 800 : 450, y: H ? 66 : V ? 190 : 66, w: H ? 900 : 740, h: 56, max: 48, fuente: FR, peso: 400 }, bt = T.frase(ka, e.titulo, Object.assign({ sinDibujar: true }, ot)); par(function (k) { k.translate(ot.x, ot.y); k.rotate(0.008); hojaPapel(k, bt.w + 64, bt.h + 32, 0.3); }); ka.save(); ka.translate(ot.x, ot.y); ka.rotate(0.008); ka.translate(-ot.x, -ot.y); T.frase(ka, e.titulo, Object.assign({ color: NEG }, ot)); ka.restore();
        var ol = H ? { x: 800, y: 806, w: 1420, h: 100, max: 88 } : V ? { x: 450, y: 1300, w: 780, h: 190, max: 92, inter: 1.12 } : { x: 450, y: 790, w: 800, h: 130, max: 62, inter: 1.1 }; ol.fuente = FA; ol.peso = 400; var bl = T.frase(ka, e.txt, Object.assign({ sinDibujar: true }, ol)), en2 = T.sal((lt - 0.05) / 0.45), al2 = bl.h + (H ? 62 : 70), dx = (1 - en2) * (e.i % 2 ? 1 : -1) * W * 1.1;
        par(function (k) { k.translate(W / 2 + dx, ol.y); k.rotate(-0.007); hojaPapel(k, W + 60, al2, 0.32); if (k === ka) [-1, 1].forEach(function (s) { T.L(k, [-W, s * (al2 / 2 - 13), W, s * (al2 / 2 - 13)], rojo, 6); T.L(k, [-W, s * (al2 / 2 - 22), W, s * (al2 / 2 - 22)], NEG, 2); }); });
        var tl = T.hacer("tipos-ley" + W + Hh + e.txt, W * 1.2, al2 * 1.2, function (k) { k.scale(1.2, 1.2); k.translate(W / 2 - ol.x, al2 / 2 - ol.y); T.frase(k, e.txt, Object.assign({ color: NEG }, ol)); gastar(k, W * 1.2, al2 * 1.2, e.i * 5); }); ka.save(); ka.translate(W / 2 + dx, ol.y); ka.rotate(-0.007); ka.drawImage(tl, -W / 2, -al2 / 2, W, al2); ka.restore();
      }
      /* golpe de prensa: tiembla la mesa */
      var g = e.i === 3 ? Math.max(0, 1 - Math.abs(lt - 1.02) / 0.16) * 7 * Math.sin(lt * 90) : 0; c.fillStyle = "#1c120b"; c.fillRect(0, 0, W, Hh);
      if (!T.sombreador(c, "tipos", TALLER, { A: ta, Z: tz, z: e.px }, 0, g, W, Hh, 1600)) c.drawImage(ta, 0, 0, W, Hh);
    }
  });
})();
