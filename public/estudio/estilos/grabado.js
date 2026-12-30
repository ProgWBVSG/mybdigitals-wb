/* Grabado en linóleo · ¿De dónde sale el café? */
(function () {
  var T = MybMotor.T, FN = "Rye", FZ = "Zilla Slab", ESC = 0.8;
  /* dos planchas: R = negro, G = rojo. Falta tinta en la sal del papel, la gubia deja rebabas y el rojo no calza */
  var LINO = [
    "uniform sampler2D S;uniform float z,tajo;uniform vec3 rojo;",
    "vec4 pinta(vec2 p){vec2 q=p/z;",
    " vec2 w=(vec2(noise(q*.085),noise(q*.085+7.))-.5)*4.4+(vec2(noise(q*.31),noise(q*.31+3.))-.5)*1.9;",
    " float n=1.-texture(S,(q+w)*z/R).r,r=1.-texture(S,(q+w*.7+vec2(-6.,4.5))*z/R).g,nb=1.-textureLod(S,(q+w)*z/R,3.8).r;",
    " vec2 g=vec2(q.x*.91+q.y*.42,-q.x*.42+q.y*.91);float co=noise(vec2(g.x*.018,g.y*.105)+20.)*.62+noise(vec2(g.x*.05,g.y*.3))*.38;",
    " n=max(n,smoothstep(tajo-.05,tajo+.05,co*.94+.03));",
    " float re=noise(vec2(g.x*.055,g.y*.52)+40.),zo=noise(q*.017+9.);n=max(n,smoothstep(.79,.83,re)*smoothstep(.42,.62,zo)*smoothstep(.12,.35,nb)*step(n,.5));",
    " float sal=noise(q*.55)*.5+noise(q*1.15+8.)*.5,man=noise(q*.012+2.)*.65+noise(q*.05+5.)*.35;",
    " float na=smoothstep(.36,.62,n)*(1.-smoothstep(.735,.79,sal+(.5-man)*.24))*(.90+.10*noise(q*.3));",
    " float ra=smoothstep(.4,.6,r)*(1.-smoothstep(.64,.72,noise(q*.5+33.)*.55+noise(q*1.1+31.)*.45+(man-.5)*.3))*.94;",
    " vec3 pap=vec3(.937,.894,.80)*(.965+.05*noise(q*.45)+.03*(noise(vec2(q.x*.02,q.y*.4))-.5)*2.);",
    " vec3 o=pap*mix(vec3(1.),rojo,ra);float bi=noise(q*.55+.25)-noise(q*.55-.25);o=mix(o,vec3(.085,.072,.062)*(1.+bi*.9+ra*.25),na);return vec4(o,1.);}"
  ].join("\n");
  var NE = "rgb(0,255,255)", RO = "rgb(255,0,255)";
  var k; /* contexto de la plancha */
  function negro(f) { k.globalCompositeOperation = "multiply"; T.F(k, f, NE); }
  function rojo(f) { k.globalCompositeOperation = "multiply"; T.F(k, f, RO); }
  function saca(f) { k.globalCompositeOperation = "lighter"; T.F(k, f, "#f00"); }
  function filo(f, g) { k.globalCompositeOperation = "lighter"; T.S(k, f, "#f00", g); }
  function linea(f, g) { k.globalCompositeOperation = "multiply"; T.S(k, f, NE, g); }
  function limpia(f) { k.globalCompositeOperation = "source-over"; T.F(k, f, "#fff"); }
  /* golpe de gubia: entra fino, engorda y sale en punta */
  function gubia(x0, y0, x1, y1, g, neg) { var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * g / 2, ny = dx / l * g / 2, f = T.P([x0, y0, x0 + dx * 0.3 + nx, y0 + dy * 0.3 + ny, x0 + dx * 0.75 + nx * 0.8, y0 + dy * 0.75 + ny * 0.8, x1, y1, x0 + dx * 0.75 - nx * 0.8, y0 + dy * 0.75 - ny * 0.8, x0 + dx * 0.3 - nx, y0 + dy * 0.3 - ny]); (neg ? negro : saca)(f); }
  function sol(x, y, r0, r1, n, gi, g, s) { for (var i = 0; i < n; i++) { var a = gi + i / n * T.TAU + (T.azar(i + s) - 0.5) * 0.05, b = r0 * (1 + 0.16 * T.azar(i * 3 + s)), c = r1 * (0.55 + 0.45 * T.azar(i * 7 + s)); gubia(x + Math.cos(a) * b, y + Math.sin(a) * b, x + Math.cos(a) * c, y + Math.sin(a) * c, g * (0.6 + 0.8 * T.azar(i + s))); } }
  function hoja(x, y, a, L) {
    k.save(); k.translate(x, y); k.rotate(a); var A = L * 0.27, f = function (q) { q.moveTo(0, 0); q.bezierCurveTo(L * 0.2, -A * 1.25, L * 0.68, -A * 1.1, L, 0); q.bezierCurveTo(L * 0.7, A * 1.05, L * 0.22, A * 1.2, 0, 0); }; negro(f); filo(f, 7); gubia(4, 0, L * 0.97, 0, 7);
    for (var i = 1; i < 8; i++) { var t = i / 8.6, h = A * 1.6 * Math.sin(Math.PI * Math.pow(t, 0.85)) * 0.62; gubia(L * t, 0, L * (t + 0.11), -h, 6); gubia(L * t, 0, L * (t + 0.11), h, 6); if (i < 7) { gubia(L * (t + 0.05), h * 0.3, L * (t + 0.1), h * 0.86, 4); gubia(L * (t + 0.075), h * 0.24, L * (t + 0.12), h * 0.74, 3.4); } } k.restore();
  }
  function fruto(x, y, r, pinta) {
    var c = T.C(x, y, r); limpia(c); if (pinta > 0) { k.save(); k.beginPath(); k.rect(x - r - 9, y - r - 9, (r * 2 + 18) * pinta, r * 2 + 18); k.clip(); rojo(c); k.restore(); }
    k.save(); k.beginPath(); c(k); k.clip(); negro(function (q) { q.rect(x - r * 2, y - r * 2, r * 4, r * 4); q.moveTo(x - r * 0.18 + r * 1.02, y - r * 0.2); q.arc(x - r * 0.18, y - r * 0.2, r * 1.02, 0, T.TAU, true); }); for (var i = 0; i < 4; i++) gubia(x + r * (0.3 + i * 0.13), y + r * (0.82 - i * 0.16), x + r * (0.62 + i * 0.08), y + r * (0.3 - i * 0.2), 2.6); k.restore(); linea(c, 4.5); limpiaBrillo(x - r * 0.34, y - r * 0.36, r); T.F(k, T.C(x + r * 0.12, y + r * 0.86, r * 0.13), NE);
  }
  function limpiaBrillo(x, y, r) { limpia(T.E(x, y, r * 0.2, r * 0.13, -0.7)); }
  function grano(x, y, r, a, osc) { k.save(); k.translate(x, y); k.rotate(a); var f = T.E(0, 0, r, r * 0.68); if (osc) { negro(f); filo(f, r * 0.24); gubia(-r * 0.86, 0, -r * 0.05, r * 0.13, r * 0.2); gubia(r * 0.86, 0, r * 0.05, -r * 0.1, r * 0.2); gubia(-r * 0.4, -r * 0.42, r * 0.4, -r * 0.46, r * 0.11); } else { limpia(f); linea(f, r * 0.17); k.globalCompositeOperation = "multiply"; T.L(k, [-r * 0.9, 0, -r * 0.3, r * 0.34, r * 0.2, -r * 0.34, r * 0.9, 0], NE, r * 0.17); gubia(-r * 0.5, r * 0.5, r * 0.55, r * 0.42, r * 0.17, true); } k.restore(); }
  /* grano pálido ya tallado: se estampa cientos de veces en el patio */
  function sello() { return T.hacer("grabado-sello", 96, 96, function (q) { var a = k; k = q; k.translate(48, 48); k.scale(96 / 54, 96 / 54); grano(0, 0, 21, 0, false); k = a; }); }
  function humo(x, y, h, t, s, g) { /* volutas talladas que suben y se abren */ for (var j = 0; j < 3; j++) { var P = [], n = 22; for (var i = 0; i <= n; i++) { var u = i / n; P.push(x + (j - 1) * g * 1.5 * (0.5 + u) + Math.sin(u * 6.5 - t * 1.7 + j * 1.3 + s) * h * 0.11 * u, y - u * h); } for (i = 0; i < n; i++) { var f = Math.sin(Math.PI * Math.min(1, (i + 0.6) / n)); k.globalCompositeOperation = "lighter"; k.beginPath(); k.moveTo(P[i * 2], P[i * 2 + 1]); k.lineTo(P[i * 2 + 2], P[i * 2 + 3]); k.strokeStyle = "#f00"; k.lineWidth = g * f * (0.55 + 0.5 * Math.sin(i * 0.9 - t * 3 + j)); k.lineCap = "round"; if (k.lineWidth > 1.2) k.stroke(); } } }
  function taza(x, y, s) {
    k.save(); k.translate(x, y); k.scale(s, s); var p = T.E(0, 118, 210, 34); limpia(p); linea(p, 7); negro(T.E(8, 122, 128, 17)); limpia(T.C(150, 16, 58)); linea(T.C(150, 16, 58), 8); negro(T.C(150, 16, 34));
    var f = function (q) { q.moveTo(-140, -62); q.lineTo(140, -62); q.bezierCurveTo(140, 40, 92, 108, 50, 116); q.lineTo(-50, 116); q.bezierCurveTo(-92, 108, -140, 40, -140, -62); q.closePath(); }; limpia(f); rojoFranja(f); k.save(); k.beginPath(); f(k); k.clip(); negro(function (q) { q.moveTo(150, -70); q.lineTo(66, -70); q.bezierCurveTo(84, 20, 50, 90, 4, 120); q.lineTo(150, 130); q.closePath(); }); for (var i = 0; i < 11; i++) gubia(62 - i * 1.5 + 8, -44 + i * 15, 104 - i * 5, -40 + i * 14, 6); for (i = 0; i < 9; i++) gubia(28 - i * 2, -40 + i * 16, 66 - i * 2, -44 + i * 16, 5, true); k.restore(); linea(f, 8); var b = T.E(0, -62, 140, 30); limpia(b); linea(b, 8); negro(T.E(0, -58, 118, 20)); gubia(-84, -60, -14, -66, 5); gubia(10, -50, 70, -54, 4); k.restore();
  }
  function rojoFranja(f) { k.save(); k.beginPath(); f(k); k.clip(); rojo(T.R(-160, -14, 320, 40)); k.restore(); }

  MybMotor.registrar("grabado", {
    fuentes: [FN, FZ],
    dibujar: function (c, e) {
      var chico = null, t = Math.floor(e.t * 24) / 24, W = e.W, Hh = e.H, H = !e.vertical && !e.cuadrado, i, j, S = T.tela("grabado-s", W * ESC, Hh * ESC); k = S.getContext("2d"); S.vivo = true; k.setTransform(ESC, 0, 0, ESC, 0, 0); k.fillStyle = "#fff"; k.fillRect(0, 0, W, Hh); k.lineJoin = "round";
      var z = e.zDibujo, X = z.x + z.w / 2, Y = z.y + z.h / 2, u = H ? 1 : e.vertical ? 0.92 : 0.74, L = e.i ? e.lt : 9;
      /* el taco entero, entintado, con el canto mal cortado */
      negro(T.P([34, 40, W * 0.4, 32, W - 36, 38, W - 31, Hh * 0.5, W - 38, Hh - 34, W * 0.55, Hh - 40, 40, Hh - 33, 33, Hh * 0.45]));
      k.save(); k.beginPath(); k.rect(52, 52, W - 104, Hh - 104); k.clip();
      if (e.i === 0) {
        var gx = H ? 1175 : 450, gy = H ? 430 : e.vertical ? 960 : 585, s = H ? 1 : e.vertical ? 1.05 : 0.66; sol(gx, gy, 285 * s, 900, 74, t * 0.03, 17, 3); rojo(T.C(gx, gy, 268 * s)); filo(T.C(gx, gy, 276 * s), 9); saca(T.C(gx, gy, 268 * s));
        k.save(); k.translate(gx, gy); k.scale(s, s); [[-2.7, 230], [-0.5, 240], [-2.1, 200], [-1.05, 205]].forEach(function (h, i) { hoja(0, 40, h[0] + Math.sin(t * 1.2 + i) * 0.03, h[1]); }); [[-66, 50], [60, 56], [-4, 14], [-6, 100], [88, 0], [-92, -6]].forEach(function (f, i) { fruto(f[0], f[1], 50, 1); }); k.restore();
      } else if (e.i === 1) cosecha(e.lt); else if (e.i === 2) patio(e.lt); else tostador(e.lt);
      k.restore();

      function cosecha(lt) {
        sol(X - 60 * u, Y - 40 * u, 330 * u, 1200, 66, 0.1, 12, 9);
        k.save(); k.translate(X, Y); k.scale(u, u); var bm = Math.sin(t * 1.6) * 5, xs = H ? 1 : 0.72;
        /* rama */
        var R = function (x) { return -120 + Math.sin(x * 0.006 + 0.6) * 46 + bm * (x + 600) / 900; }, p = [], q = []; for (i = 0; i <= 26; i++) { var x = -780 * xs + i * 54 * xs; p.push(x, R(x) - 11 - T.azar(i) * 4); q.unshift(x, R(x) + 11 + T.azar(i + 5) * 4); } var pol = []; for (i = 0; i < q.length; i += 2) pol.push(q[i], q[i + 1]); negro(T.P(p.concat(pol))); filo(T.P(p.concat(pol)), 6); for (i = 0; i < 24; i++) { x = -760 * xs + i * 56 * xs; gubia(x, R(x) - 2, x + 40, R(x + 40) + 3, 4.5); }
        var nud = H ? [-520, -230, 70, 360] : [-330, -80, 175], cv = [H ? 400 : 200, H ? 168 : e.vertical ? 330 : 200];
        nud.forEach(function (x, n) { var y = R(x); hoja(x, y, -2.25 + n * 0.12 + bm * 0.004, 190); hoja(x, y, -0.85 - n * 0.08 - bm * 0.004, 205); hoja(x, y, 2.5 - n * 0.1, 150); });
        /* canasto */
        var cy = cv[1], cx = cv[0], cf = T.P([cx - 158, cy - 52, cx + 158, cy - 52, cx + 124, cy + 92, cx - 124, cy + 92]), lleno = 0, caidos = [];
        nud.forEach(function (x, n) { [[-34, 34], [34, 38], [0, 74], [-62, 84], [58, 92], [-6, 128]].forEach(function (d, j) {
          var id = n * 6 + j, sale = 1.15 + ((id * 7) % (nud.length * 6)) * (H ? 0.082 : 0.11), pinta = T.clamp((lt - 0.45 - n * 0.09 - j * 0.05) / 0.22), fx = x + d[0], fy = R(x) + d[1], v = (lt - sale) / 0.62; if (v > 1) { lleno++; return; }
          if (v <= 0) { k.globalCompositeOperation = "lighter"; T.L(k, [x + d[0] * 0.2, R(x) + 8, fx, fy - 26], "#f00", 5); fruto(fx, fy, 31, pinta); } else caidos.push([T.lerp(fx, cx + (T.azar(id) - 0.5) * 170, v), fy + (cy - 72 - fy) * v * v - Math.sin(v * Math.PI) * 70 * (1 - v)]);
        }); });
        negro(T.E(cx, cy - 52, 158, 34)); filo(T.E(cx, cy - 52, 158, 34), 7); for (i = 0; i < Math.min(lleno, 20); i++) { j = i < 7 ? 0 : i < 13 ? 1 : i < 17 ? 2 : 3; var ini = [0, 7, 13, 17][j], nn = [7, 6, 4, 3][j]; fruto(cx + (i - ini - (nn - 1) / 2) * 40, cy - 50 - j * 25, 27, 1); } caidos.forEach(function (f) { fruto(f[0], f[1], 31, 1); });
        limpia(cf); linea(cf, 8); k.save(); k.beginPath(); cf(k); k.clip(); for (j = 0; j < 6; j++) for (i = -7; i < 8; i++) if ((i + j) % 2) { var bx = cx + i * 25, by = cy - 40 + j * 26; negro(T.R(bx - 11, by - 10, 23, 20, 3)); gubia(bx - 8, by, bx + 9, by, 4); } k.restore(); negro(T.R(cx - 170, cy - 62, 340, 24, 8)); filo(T.R(cx - 170, cy - 62, 340, 24, 8), 5); for (i = 0; i < 13; i++) gubia(cx - 156 + i * 25, cy - 44, cx - 142 + i * 25, cy - 56, 5);
        k.restore();
      }

      function patio(lt) {
        var hz = Y + (e.vertical ? -90 : 5) * u, f = T.clamp(lt / 3.8), sx = X + T.lerp(-430, 430, f) * (H ? 1.1 : 0.6), sy = hz - (H ? 118 + Math.sin(f * Math.PI) * 26 : e.vertical ? 150 + Math.sin(f * Math.PI) * 170 : 120 + Math.sin(f * Math.PI) * 30) * u, r = (H ? 66 : 80) * u; sol(sx, sy, r * 1.3, 1500, 62, lt * 0.16, 19 * u, 5); rojo(T.C(sx, sy, r)); saca(T.C(sx, sy, r)); filo(T.C(sx, sy, r * 1.06), 7 * u);
        /* cerros con curvas de gubia */
        [[-0.32, 300, 120], [0.3, 380, 160], [0.02, 340, 84]].forEach(function (m, n) { var mx = X + m[0] * W, p = []; for (i = 0; i <= 20; i++) { var a = i / 20; p.push(mx + (a - 0.5) * 2 * m[1] * u * 1.3, hz + 8 - Math.sin(a * Math.PI) * m[2] * u * (0.86 + 0.2 * T.azar(i + n * 9))); } negro(T.P(p)); k.globalCompositeOperation = "lighter"; T.trazar(k, p, 1); k.strokeStyle = "#f00"; k.lineWidth = 7 * u; k.stroke(); for (i = 2; i < 19; i++) gubia(p[i * 2] + 4, p[i * 2 + 1] + 12, p[i * 2] + (i - 10) * 5 * u, Math.min(hz, p[i * 2 + 1] + (60 + T.azar(i) * 40) * u), 6 * u); });
        var by = Y + z.h / 2 + 18; limpia(T.P([X - 380 * u * (H ? 1.45 : 1), hz + 10, X + 380 * u * (H ? 1.45 : 1), hz + 10, X + 900 * u, by, X - 900 * u, by])); k.save(); k.beginPath(); T.P([X - 380 * u * (H ? 1.45 : 1), hz + 10, X + 380 * u * (H ? 1.45 : 1), hz + 10, X + 900 * u, by, X - 900 * u, by])(k); k.clip();
        /* granos en perspectiva; el rastrillo los da vuelta */
        var rx = X + (H ? 620 : 430) * T.lerp(-1, 1, (Math.sin(lt * 1.65 - 1.57) + 1) / 2) * u, ida = Math.cos(lt * 1.65 - 1.57) > 0, seco = T.clamp((lt - 0.7) / 2.6);
        for (j = 0; j < 8; j++) { var v = Math.pow((j + 0.7) / 8, 1.35), y = hz + 14 + (by - hz) * v, es = 0.32 + v * 0.95, paso = 62 * es * u, n = Math.ceil(W / paso / 2) + 1; for (i = -n; i <= n; i++) { var xx = X + (i + (j % 2) * 0.5) * paso * 1.02 + (T.azar(i + j * 40) - 0.5) * 12 * es; if (xx < 20 || xx > W - 20) continue; var d = Math.abs(xx - rx), em = d < 90 * u ? 1 - d / 90 / u : 0, an = T.azar(i * 3 + j) * 3 + em * 4; k.globalCompositeOperation = "source-over"; k.save(); k.translate(xx, y + (T.azar(i + j) - 0.5) * 12 * es - em * 26 * es); k.rotate(an); var gr = 27 * es * u; k.drawImage(sello(), -gr, -gr, gr * 2, gr * 2); k.restore(); gubia(xx - 16 * es * u, y + 19 * es * u, xx + 24 * es * u, y + 18 * es * u, 5 * es, true); } }
        k.restore();
        /* vapor que se va mientras se secan */
        if (seco < 1) for (i = 0; i < 5; i++) { k.save(); humo(X + (i - 2) * (H ? 230 : 150) * u, hz + 60 * u, 150 * u * (1 - seco * 0.6), t + i, i * 2, 11 * u * (1 - seco)); k.restore(); }
        /* rastrillo */
        k.save(); k.translate(rx, hz + (by - hz) * 0.62); k.scale(u, u); k.rotate(ida ? 0.32 : -0.32); var man = T.R(-10, -430, 20, 430, 5), cab = T.R(-104, -10, 208, 36, 6); limpia(man); linea(man, 7); gubia(-2, -400, 2, -30, 5, true); for (i = -4; i < 5; i++) { var di = T.R(i * 23 - 7, 20, 14, 44, 5); limpia(di); linea(di, 6); } limpia(cab); rojo(cab); linea(cab, 8); gubia(-90, 8, 60, 6, 5, true); k.restore();
      }

      function tostador(lt) {
        var dx = X - (H ? 360 : e.vertical ? 130 : 190) * u, dy = Y - (H ? 10 : e.vertical ? 130 : 30) * u, R = (H ? 172 : 180) * u, tx = X + (H ? 440 : e.vertical ? 175 : 285) * u, ty = Y + (H ? 100 : e.vertical ? 285 : 120) * u, gi = lt * 3.4;
        sol(dx, dy, R * 1.55, 1500, 58, 0.05, 13, 2);
        humo(dx - 30 * u, dy - R - 90 * u, 260 * u, t, 0, 24 * u); 
        /* llamas */
        for (i = 0; i < 7; i++) { var fx = dx + (i - 3) * 48 * u, fh = (100 + 44 * Math.sin(t * 9 + i * 2.1) + 20 * (3 - Math.abs(i - 3))) * u, by = dy + R + 116 * u, ll = function (h, w) { return function (q) { q.moveTo(fx - w, by); q.bezierCurveTo(fx - w * 1.3, by - h * 0.5, fx - w * 0.1, by - h * 0.6, fx + Math.sin(t * 7 + i) * 12 * u, by - h); q.bezierCurveTo(fx + w * 0.4, by - h * 0.6, fx + w * 1.4, by - h * 0.4, fx + w, by); q.closePath(); }; }; limpia(ll(fh, 30 * u)); rojo(ll(fh, 30 * u)); limpia(ll(fh * 0.45, 13 * u)); }
        negro(T.R(dx - 240 * u, dy + R + 104 * u, 480 * u, 34 * u, 5)); filo(T.R(dx - 240 * u, dy + R + 104 * u, 480 * u, 34 * u, 5), 6); [-1, 1].forEach(function (l) { var f = T.P([dx + l * 186 * u, dy + 10 * u, dx + l * 214 * u, dy + 10 * u, dx + l * 236 * u, dy + R + 110 * u, dx + l * 196 * u, dy + R + 110 * u]); negro(f); filo(f, 6); gubia(dx + l * 202 * u, dy + 40 * u, dx + l * 216 * u, dy + R + 86 * u, 6); });
        /* tolva y tambor */
        var tol = T.P([dx - 96 * u, dy - R - 96 * u, dx + 96 * u, dy - R - 96 * u, dx + 40 * u, dy - R + 16 * u, dx - 40 * u, dy - R + 16 * u]); negro(tol); filo(tol, 7); for (i = 0; i < 6; i++) gubia(dx + (-70 + i * 28) * u, dy - R - 80 * u, dx + (-28 + i * 11) * u, dy - R + 4 * u, 6);
        limpia(T.C(dx, dy, R)); linea(T.C(dx, dy, R), 10 * u); negro(T.C(dx, dy, R * 0.9)); for (i = 0; i < 30; i++) { var a = gi + i / 30 * T.TAU; if (i % 2) gubia(dx + Math.cos(a) * R * 0.99, dy + Math.sin(a) * R * 0.99, dx + Math.cos(a) * R * 0.9, dy + Math.sin(a) * R * 0.9, 13 * u, true); }
        /* ventana: los granos suben con la pared y caen, cada vez más oscuros */
        limpia(T.C(dx, dy, R * 0.74)); rojo(T.C(dx, dy, R * 0.74)); linea(T.C(dx, dy, R * 0.74), 8 * u); k.save(); k.beginPath(); T.C(dx, dy, R * 0.72)(k); k.clip(); for (i = 0; i < 3; i++) { a = gi + i * 2.094; k.globalCompositeOperation = "multiply"; T.L(k, [dx + Math.cos(a) * R * 0.74, dy + Math.sin(a) * R * 0.74, dx + Math.cos(a) * R * 0.52, dy + Math.sin(a) * R * 0.52], NE, 12 * u); }
        for (i = 0; i < 26; i++) { var fa = (lt * 0.85 + T.azar(i)) % 1, rr = R * (0.36 + 0.28 * T.azar(i + 4)), gx, gy; if (fa < 0.6) { a = 1.9 + fa / 0.6 * 2.5 - T.azar(i + 2) * 0.35; gx = dx - Math.cos(a) * -rr; gy = dy + Math.sin(a) * rr; a = 2.4 - fa / 0.6 * -1.9; gx = dx + Math.cos(a) * rr * 1.02; gy = dy + Math.sin(a) * rr * 1.02; } else { var ff = (fa - 0.6) / 0.4, ax = dx + Math.cos(4.3) * rr, ay = dy + Math.sin(4.3) * rr; gx = ax + ff * R * 0.55; gy = ay + ff * ff * R * 0.95; } grano(gx, gy, 23 * u, i + lt * 3, T.azar(i + 9) < T.clamp((lt - 0.5) / 1.7)); } k.restore(); filo(T.C(dx, dy, R * 0.79), 5 * u);
        for (i = 0; i < 8; i++) { a = i * 0.785 + 0.3; saca(T.C(dx + Math.cos(a) * R * 0.845, dy + Math.sin(a) * R * 0.845, 7 * u)); }
        /* boca de salida: caen ya tostados junto a la taza */
        var bx = dx + R * 0.9, b0 = dy + R * 0.5, can = T.P([bx - 30 * u, b0 - 30 * u, bx + 116 * u, b0 + 26 * u, bx + 104 * u, b0 + 58 * u, bx - 40 * u, b0 + 22 * u]); negro(can); filo(can, 6); gubia(bx - 10 * u, b0 - 6 * u, bx + 98 * u, b0 + 36 * u, 6);
        var ban = T.E(bx + 168 * u, pisoY + 12 * u, 132 * u, 25 * u); limpia(ban); linea(ban, 8 * u); limpia(T.E(bx + 168 * u, pisoY + 4 * u, 118 * u, 17 * u)); linea(T.E(bx + 168 * u, pisoY + 4 * u, 118 * u, 17 * u), 4 * u); var cae = T.clamp((lt - 1.3) / 0.3), pisoY = ty + 118 * (H ? 1.02 : 0.8) * u; if (cae > 0) { for (i = 0; i < 9; i++) { fa = (lt * 1.5 + i / 9) % 1; if (lt < 1.4 + i * 0.07) continue; grano(bx + (112 + fa * 52) * u, b0 + 44 * u + fa * fa * (pisoY - b0 - 60 * u), 20 * u, i + fa * 6, true); } var mon = Math.min(16, Math.floor((lt - 1.5) * 9)); for (i = 0; i < mon; i++) { j = i < 7 ? 0 : i < 12 ? 1 : 2; ini = [0, 7, 12][j]; nn = [7, 5, 4][j]; grano(bx + 168 * u + (i - ini - (nn - 1) / 2) * 29 * u, pisoY - j * 19 * u, 17 * u, T.azar(i) * 3, true); } }
        var es = T.rebote((lt - 0.55) / 0.5) * (H ? 1.02 : 0.8) * u; if (lt > 0.55) { taza(tx, ty, es); if (lt > 1) humo(tx, ty - 80 * es, 280 * u * T.sal((lt - 1) / 1.3), t * 1.1, 2, 26 * u); }
        var ini, nn;
      }

      /* letra tallada; la leyenda va en una cinta */
      function tallada(s, o) { k.globalCompositeOperation = "lighter"; o.color = "#f00"; o.peso = 400; o.fuente = o.fuente || FN; return T.frase(k, s, o); }
      if (e.i === 0) {
        var o = H ? { x: 445, y: 430, w: 690, h: 640, max: 150, inter: 1.08 } : e.vertical ? { x: 450, y: 370, w: 740, h: 420, max: 128, inter: 1.08 } : { x: 450, y: 190, w: 770, h: 230, max: 100, inter: 1.05 }, b = T.frase(k, e.titulo, Object.assign({ sinDibujar: true, fuente: FN, peso: 400 }, o)); negro(T.P([b.x - 44, b.y - 36, b.x + b.w + 40, b.y - 44, b.x + b.w + 46, b.y + b.h + 38, b.x - 38, b.y + b.h + 42])); tallada(e.titulo, o);
        k.globalCompositeOperation = "lighter"; [b.y - 26, b.y + b.h + 18].forEach(function (y) { for (var i = 0; i < 16; i++) gubia(b.x + i * b.w / 16, y + (i % 2) * 6, b.x + (i + 0.86) * b.w / 16, y + ((i + 1) % 2) * 6, 11); });
      } else {
        var ot = { x: H ? 800 : 450, y: H ? 90 : e.vertical ? 186 : 92, w: H ? 1000 : 720, h: 58, max: 56, fuente: FZ, peso: 700 }, bt = T.frase(k, e.titulo, Object.assign({ sinDibujar: true }, ot)); negro(T.R(bt.x - 26, bt.y - 10, bt.w + 52, bt.h + 20, 4)); k.globalCompositeOperation = "lighter"; chico = ot; gubia(bt.x - 30, bt.y + bt.h / 2, bt.x - 200, bt.y + bt.h / 2, 12); gubia(bt.x + bt.w + 30, bt.y + bt.h / 2, bt.x + bt.w + 200, bt.y + bt.h / 2, 12);
        var ol = H ? { x: 800, y: 784, w: 1180, h: 100, max: 84 } : e.vertical ? { x: 450, y: 1290, w: 640, h: 190, max: 84, inter: 1.1 } : { x: 450, y: 780, w: 690, h: 120, max: 60, inter: 1.08 }; ol.fuente = FN; ol.peso = 400; b = T.frase(k, e.txt, Object.assign({ sinDibujar: true }, ol)); var ab = T.sal((e.lt - 0.12) / 0.45), hw = (b.w / 2 + 54) * ab, hh = b.h / 2 + 22, cx = ol.x, cy = ol.y;
        [-1, 1].forEach(function (l) { var f = T.P([cx + l * (hw - 26), cy - hh + 26, cx + l * (hw + 66), cy - hh + 26, cx + l * (hw + 36), cy + 22, cx + l * (hw + 66), cy + hh + 22, cx + l * (hw - 26), cy + hh + 22]); limpia(f); rojo(f); linea(f, 8); negro(T.P([cx + l * (hw - 26), cy + hh, cx + l * hw, cy + hh, cx + l * (hw - 26), cy + hh + 24])); }); f = T.P([cx - hw, cy - hh, cx + hw, cy - hh, cx + hw, cy + hh, cx - hw, cy + hh]); limpia(f); linea(f, 9); var f;
        if (ab > 0.6) { k.save(); k.beginPath(); k.rect(cx - hw + 14, cy - hh, hw * 2 - 28, hh * 2); k.clip(); k.globalCompositeOperation = "multiply"; T.frase(k, e.txt, Object.assign({ color: NE }, ol)); k.restore(); }
      }
      /* transición: el rodillo entinta todo y la gubia vuelve a tallar */
      var tapa = e.i === 0 ? T.lerp(0.32, 1.15, T.clamp((e.t + 0.12) / 0.7)) : T.lerp(-0.1, 1.15, T.suave((e.lt - 0.05) / 0.75)); if (e.i < 3 && e.lt > e.dur - 0.28) tapa = T.lerp(1.15, -0.1, (e.lt - e.dur + 0.28) / 0.28);
      if (!T.sombreador(c, "grabado", LINO, { S: S, z: e.px, tajo: tapa, rojo: T.rgb(e.ac("#c8402a")).map(function (v) { return v / 255; }) }, 0, 0, W, Hh, 1280)) c.drawImage(S, 0, 0, W, Hh);
      /* el título chico va en tipo suelto, limpio, para que se lea */
      if (chico) T.frase(c, e.titulo, Object.assign({ color: tapa > 0.9 ? "#efe4cc" : "rgba(239,228,204," + T.clamp((tapa - 0.35) * 2) + ")" }, chico));
    }
  });
})();
