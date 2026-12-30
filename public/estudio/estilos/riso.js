/* Risografía · ¿Cómo se hace un fanzine? */
(function () {
  var T = MybMotor.T, FN = "Rubik", FM = "Space Mono", ESC = 0.8;
  /* tres tintas: cada canal es una plancha (R = rosa, G = azul, B = amarillo). Se corren, granulan y multiplican */
  var TINTAS = [
    "uniform sampler2D S;uniform float z,corre;uniform vec3 iR,iA,iM,pap;",
    "float gra(vec2 q,float s){return hash(floor(q*.95)+s)*.62+noise(q*.8+s)*.38;}",
    "float pla(vec2 q,vec2 d,int c,float s){vec2 u=(q+d+(vec2(noise(q*.35+s),noise(q*.35+s+9.))-.5)*1.5)*z/R;return 1.-texture(S,u)[c];}",
    "float tinta(float d,vec2 q,float s,float ang){float n=gra(q,s*13.),r=noise(q*vec2(.004,.03)+s*7.)*.6+noise(q*vec2(.02,.15)+s)*.4;float a=sin(ang),b=cos(ang);vec2 h=mat2(b,-a,a,b)*q*.62;float t=(sin(h.x)*sin(h.y))*.5+.5;",
    " float m=d<.93?smoothstep(-.10,.10,d-mix(t,n,.45)*.98):1.;m*=smoothstep(.02,.20,n+.10+(r-.42)*.55);m*=.90+.16*(r-.5)-smoothstep(.93,.99,noise(q*.09+s*5.))*.5;return clamp(m,0.,1.)*step(.02,d);}",
    "vec4 pinta(vec2 p){vec2 q=p/z;",
    " float r=tinta(pla(q,vec2(4.2,-2.4)*corre,0,1.),q,1.,.26),a=tinta(pla(q,vec2(-.8,.6)*corre,1,2.),q,2.,.79),m=tinta(pla(q,vec2(-3.6,-4.4)*corre,2,3.),q,3.,1.31);",
    " vec3 o=pap*(.975+.04*noise(q*.5)+.03*(noise(vec2(q.x*.03,q.y*.4))-.5));",
    " o*=mix(vec3(1.),iM,m);o*=mix(vec3(1.),iR,r*.96);o*=mix(vec3(1.),iA,a*.95);return vec4(o,1.);}"
  ].join("\n");
  function n(v) { return Math.round(255 * (1 - T.clamp(v))); }
  /* color de plancha: rosa, azul, amarillo de 0 a 1 */
  function K(r, a, m) { return "rgb(" + n(r) + "," + n(a || 0) + "," + n(m || 0) + ")"; }
  var AZ = K(0, 1, 0), RO = K(1, 0, 0), AM = K(0, 0, 1), B = "#fff";
  function calado(k, f) { k.globalCompositeOperation = "source-over"; T.F(k, f, B); k.globalCompositeOperation = "multiply"; }

  /* tapa del fanzine: un casete con sol. r, a, m = cuánto lleva impreso cada tinta (0..1 de abajo hacia arriba según el rodillo) */
  function tapa(k, w, h, r, a, m, d) {
    var u = w / 200; k.save(); k.translate(-w / 2, -h / 2); d = d || 0;
    function plancha(v, sen, fn) { if (v <= 0) return; k.save(); k.beginPath(); if (v < 1) { k.rect(sen > 0 ? 0 : w * (1 - v), 0, w * v, h); k.clip(); } fn(); k.restore(); }
    plancha(m, 1, function () { k.save(); k.translate(-5 * d, 4 * d); T.F(k, T.C(w / 2, h * 0.34, 62 * u), AM); for (var i = 0; i < 16; i++) { var q = i / 16 * T.TAU; T.F(k, T.P([w / 2 + Math.cos(q - 0.07) * 72 * u, h * 0.34 + Math.sin(q - 0.07) * 72 * u, w / 2 + Math.cos(q) * (i % 2 ? 98 : 116) * u, h * 0.34 + Math.sin(q) * (i % 2 ? 98 : 116) * u, w / 2 + Math.cos(q + 0.07) * 72 * u, h * 0.34 + Math.sin(q + 0.07) * 72 * u]), AM); } T.F(k, T.R(0, h * 0.8, w, h * 0.2), AM); k.restore(); });
    plancha(r, 1, function () { k.save(); k.translate(6 * d, -3 * d); T.F(k, T.R(w / 2 - 74 * u, h * 0.36, 148 * u, 94 * u, 9 * u), RO); T.F(k, T.R(0, h * 0.8, w, h * 0.035), RO); for (var i = 0; i < 6; i++) T.F(k, T.C(20 * u + i * 32 * u, h * 0.745, 6 * u), K(0.55)); k.restore(); });
    plancha(a, 1, function () { k.lineWidth = 4 * u; k.strokeStyle = AZ; k.beginPath(); T.R(w / 2 - 74 * u, h * 0.36, 148 * u, 94 * u, 9 * u)(k); k.stroke(); k.beginPath(); T.R(w / 2 - 58 * u, h * 0.36 + 12 * u, 116 * u, 46 * u, 4 * u)(k); k.stroke(); T.F(k, T.R(w / 2 - 34 * u, h * 0.36 + 24 * u, 68 * u, 25 * u, 12 * u), AZ); [-20, 20].forEach(function (x) { calado(k, T.C(w / 2 + x * u, h * 0.36 + 36.5 * u, 8 * u)); T.F(k, T.C(w / 2 + x * u, h * 0.36 + 36.5 * u, 3.4 * u), AZ); }); T.F(k, T.P([w / 2 - 44 * u, h * 0.36 + 94 * u, w / 2 - 36 * u, h * 0.36 + 72 * u, w / 2 + 36 * u, h * 0.36 + 72 * u, w / 2 + 44 * u, h * 0.36 + 94 * u]), K(0, 0.5, 0)); T.tipo(k, 45 * u, FN, 800); k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = AZ; k.fillText("RUIDO", w / 2, h * 0.115); T.tipo(k, 14 * u, FM, 700); k.fillText("cintas y dibujos", w / 2, h * 0.9); k.restore && 0; });
    k.lineWidth = 2.4; k.strokeStyle = K(0, 0.75, 0); k.strokeRect(0, 0, w, h); k.restore();
  }
  /* tapa terminada: se guarda por grado de corrimiento */
  function hecha(k, w, h, d) { d = Math.round(d * 4) / 4; var im = T.hacer("riso-tapa" + w + "_" + d, (w + 40) * 1.2, (h + 40) * 1.2, function (q) { q.scale(1.2, 1.2); q.translate(w / 2 + 20, h / 2 + 20); T.F(q, T.R(-w / 2, -h / 2, w, h), B); q.globalCompositeOperation = "multiply"; q.lineCap = q.lineJoin = "round"; tapa(q, w, h, 1, 1, 1, d); }); k.save(); k.globalCompositeOperation = "source-over"; k.drawImage(im, -w / 2 - 20, -h / 2 - 20, w + 40, h + 40); k.restore(); }
  function flecha(k, x, y, g, l, col) { k.save(); k.translate(x, y); k.rotate(g); T.F(k, T.P([-l, -9, l * 0.3, -9, l * 0.3, -26, l, 0, l * 0.3, 26, l * 0.3, 9, -l, 9]), col); k.restore(); }

  MybMotor.registrar("riso", {
    fuentes: [FM, FN],
    dibujar: function (c, e) {
      var t = e.t, W = e.W, Hh = e.H, H = !e.vertical && !e.cuadrado, i, z = e.zDibujo, X = z.x + z.w / 2, Y = z.y + z.h / 2 + (H ? 10 : 0), u = H ? 1 : e.vertical ? 0.86 : 0.72, S = T.tela("riso-s", W * ESC, Hh * ESC), k = S.getContext("2d"); S.vivo = true;
      k.setTransform(ESC, 0, 0, ESC, 0, 0); k.fillStyle = B; k.fillRect(0, 0, W, Hh); k.globalCompositeOperation = "multiply"; k.lineCap = k.lineJoin = "round";
      var corre = 1;

      if (e.i === 0) {
        /* tapa del video: tres discos que entran de a uno, un fanzine abierto en abanico */
        var fx = H ? 1210 : 450, fy = H ? 440 : e.vertical ? 930 : 620, s = H ? 1 : e.vertical ? 1.12 : 0.62; corre = T.lerp(9, 1.6, T.sal(e.lt / 1.1));
        T.F(k, T.C(fx + 40 * s, fy - 20, 330 * s * T.sal(e.lt / 0.6)), AM); T.F(k, T.C(fx - 170 * s, fy + 170 * s, 190 * s * T.sal((e.lt - 0.12) / 0.6)), K(0.85)); T.F(k, T.C(fx + 250 * s, fy - 220 * s, 96 * s * T.sal((e.lt - 0.24) / 0.6)), K(0, 0.55));
        for (i = 4; i >= 0; i--) { var ab = T.sal((e.lt - 0.2) / 0.9); k.save(); k.translate(fx + (i - 1.5) * 66 * s * ab, fy + (i * i * 5 - 10) * s); k.rotate((i - 1.6) * 0.17 * ab + Math.sin(t * 1.4 + i) * 0.012); k.scale(s, s); hecha(k, 320, 452, 0.8); if (i) { k.fillStyle = K(0, 0.16, 0); k.fillRect(-160, -226, 320, 452); } k.restore(); }
        for (i = 0; i < 9; i++) { var q = i * 0.7 + 0.2, rr = (400 + (i % 3) * 34) * s; estrella(k, fx + Math.cos(q) * rr, fy + Math.sin(q) * rr * 0.86, (15 + 9 * Math.abs(Math.sin(t * 3 + i))) * s, [RO, AZ, AM][i % 3]); }
      } else if (e.i === 1) plegado(e.lt); else if (e.i === 2) maquina(e.lt); else pila(e.lt);

      /* 1 · una hoja, tres dobleces, ocho páginas */
      function plegado(lt) {
        var w = 800 * u, h = 520 * u, ox = X - w / 2, oy = Y - h / 2, cw = w / 4, ch = h / 2, ent = T.sal((lt + 0.15) / 0.5), a = T.suave((lt - 1.35) / 0.55), b = T.suave((lt - 2.05) / 0.5), d = T.suave((lt - 2.7) / 0.5);
        T.F(k, T.C(X + 250 * u, Y - 60 * u, 270 * u), K(0, 0, 0.9)); k.save(); k.translate(0, (1 - ent) * 400);
        /* al doblar se achica hacia el centro: mitad de alto, mitad de ancho, mitad de ancho */
        var cx = X, y0 = Y; k.translate(0, 0); k.translate(X, Y); k.scale(1 + 0.5 * d, 1 + 0.5 * d); k.translate(-X - w / 4 * b - w / 8 * d, -Y - h / 4 * a); k.fillStyle = K(0, 0.28, 0);
        var x0 = ox, xm = X, x1 = ox + w, ym = Y;
        function hoja(x, y, W0, H0, inv, esp) { k.save(); k.translate(12, 14); T.F(k, T.R(x, y, W0, H0), K(0, 0.3, 0)); k.restore(); calado(k, T.R(x, y, W0, H0)); T.S(k, T.R(x, y, W0, H0), AZ, 5); for (var i = 1; i < esp; i++) { T.trazar(k, [x - i * 5, y + i * 5, x - i * 5, y + H0 + i * 5, x + W0 - i * 5, y + H0 + i * 5], 1); k.strokeStyle = AZ; k.lineWidth = 3; k.stroke(); } }
        function celda(x, y, W0, H0, num, op) { if (W0 < 12 || H0 < 12) return; T.F(k, T.R(x + W0 * 0.12, y + H0 * 0.1, W0 * 0.76, H0 * 0.46), [K(0.75), K(0, 0.35), K(0.4, 0, 0.8), K(0, 0, 0.9)][num % 4]); if (num % 2) T.F(k, T.C(x + W0 / 2, y + H0 * 0.33, Math.min(W0, H0) * 0.15), AZ); else for (var q = 0; q < 3; q++) T.L(k, [x + W0 * 0.22, y + H0 * (0.2 + q * 0.12), x + W0 * 0.78, y + H0 * (0.2 + q * 0.12)], AZ, 6 * u); k.save(); k.translate(x + W0 / 2, y + H0 * 0.78); k.scale(Math.min(1, W0 / cw), Math.min(1, H0 / ch)); T.texto(k, String(num), 0, 0, 84 * u, FN, AZ, 800); k.restore(); }
        var nums = [[1, 2, 3, 4], [5, 6, 7, 8]], f;
        if (a < 1) {
          hoja(ox, a > 0 ? ym : oy, w, a > 0 ? ch : h, 0, 1); for (var r = 0; r < 2; r++) for (i = 0; i < 4; i++) if (r === 1 || a === 0) celda(ox + i * cw, r ? ym : oy, cw, ch, nums[r][i]);
          if (a > 0) { var al = ch * Math.cos(a * Math.PI), top = al > 0 ? ym - al : ym, hh = Math.abs(al), sk = Math.sin(a * Math.PI) * 26; k.save(); k.globalCompositeOperation = "source-over"; T.F(k, T.P([ox - sk, al > 0 ? top : top + hh, ox + w + sk, al > 0 ? top : top + hh, ox + w, ym, ox, ym]), B); k.globalCompositeOperation = "multiply"; T.S(k, T.P([ox - sk, al > 0 ? top : top + hh, ox + w + sk, al > 0 ? top : top + hh, ox + w, ym, ox, ym]), AZ, 5); if (al > 0) for (i = 0; i < 4; i++) celda(ox + i * cw, top, cw, hh, nums[0][i]); else T.F(k, T.R(ox, ym, w, hh), K(0, 0.12)); k.restore(); }
          k.setLineDash([16, 13]); T.L(k, [ox - 34, ym, ox + w + 34, ym], RO, 5); for (i = 1; i < 4; i++) if (!a) T.L(k, [ox + i * cw, oy - 24, ox + i * cw, oy + h + 24], RO, 5); k.setLineDash([]);
        } else if (b < 1) {
          hoja(xm, ym, w / 2, ch, 0, 2); for (i = 2; i < 4; i++) celda(ox + i * cw, ym, cw, ch, [7, 8][i - 2]); al = w / 2 * Math.cos(b * Math.PI); sk = Math.sin(b * Math.PI) * 26; f = T.P([xm, ym, xm - al, ym - sk, xm - al, ym + ch + sk, xm, ym + ch]); if (b === 0) { calado(k, f); T.S(k, f, AZ, 5); for (i = 0; i < 2; i++) celda(ox + i * cw, ym, cw, ch, i + 5); } else { calado(k, f); T.S(k, f, AZ, 5); T.F(k, f, K(0, 0.12)); }
          k.setLineDash([16, 13]); T.L(k, [xm, ym - 34, xm, ym + ch + 34], RO, 5); k.setLineDash([]);
        } else {
          hoja(xm + cw, ym, cw, ch, 0, 4); if (d < 1) celda(xm + cw, ym, cw, ch, 8); al = cw * Math.cos(d * Math.PI); sk = Math.sin(d * Math.PI) * 24; f = T.P([xm + cw, ym, xm + cw - al, ym - sk, xm + cw - al, ym + ch + sk, xm + cw, ym + ch]); if (d < 1) { calado(k, f); T.S(k, f, AZ, 5); if (d === 0) celda(xm, ym, cw, ch, 7); else T.F(k, f, K(0, 0.12)); k.setLineDash([16, 13]); T.L(k, [xm + cw, ym - 34, xm + cw, ym + ch + 34], RO, 5); k.setLineDash([]); }
          else { celda(xm + cw, ym, cw, ch, 1); var pop = T.rebote((lt - 3.2) / 0.3); if (pop > 0) for (i = 0; i < 9; i++) { var g = i / 9 * T.TAU; T.L(k, [xm + cw * 1.5 + Math.cos(g) * cw * 0.95, ym + ch / 2 + Math.sin(g) * ch * 0.75, xm + cw * 1.5 + Math.cos(g) * cw * (0.95 + 0.25 * pop), ym + ch / 2 + Math.sin(g) * ch * (0.75 + 0.2 * pop)], i % 2 ? RO : AZ, 9); } }
        }
        k.restore();
        if (a > 0 && a < 1) flecha(k, X - w / 2 - 46 * u, Y - h * 0.2, 1.57, 46 * u, RO); if (b > 0 && b < 1) flecha(k, X, Y - 190 * u, 0, 46 * u, RO); if (d > 0 && d < 1) flecha(k, X + 150 * u, Y - 190 * u, 0, 46 * u, RO);
      }

      /* 2 · tres pasadas por el rodillo */
      function maquina(lt) {
        var p = Math.min(2, Math.floor(lt / 1.22)), f = T.clamp((lt - p * 1.22) / 1.12), tin = [K(1), K(0, 1), K(0, 0, 1)], pl = [RO, AZ, AM][p], R = 150 * u, dx = X, dy = Y - 66 * u, my = Y + 92 * u, hw = 310 * u, hh = 250 * u, sp = T.suave(f), recorrido = (H ? 640 : e.vertical ? 470 : 480) * (H ? 1 : 1), px = X + T.lerp(-recorrido, recorrido, sp), impreso = T.clamp((px + hw / 2 - dx) / hw);
        T.F(k, T.R(0, Y + 268 * u, W, 26 * u), K(0, 0.35)); T.F(k, T.C(X, dy + 20 * u, 300 * u), p === 2 ? K(0.85) : K(0, 0, 1));
        /* cuerpo de la máquina */
        calado(k, T.R(X - 300 * u, dy - 206 * u, 600 * u, 196 * u, 34 * u)); T.F(k, T.R(X - 300 * u, dy - 206 * u, 600 * u, 196 * u, 34 * u), AZ); T.L(k, [X - 280 * u, dy - 132 * u, X + 280 * u, dy - 132 * u], AZ, 2);
        for (i = 0; i < 3; i++) { var by = T.C(X + (146 + i * 52) * u, dy - 158 * u, (i === p ? 23 : 17) * u); calado(k, by); T.F(k, by, [RO, K(0, 0.5), AM][i]); } calado(k, T.R(X - 268 * u, dy - 176 * u, 150 * u, 36 * u, 6)); T.F(k, T.R(X - 262 * u, dy - 170 * u, 138 * u * T.clamp(f * 1.1), 24 * u, 3), pl); calado(k, T.C(dx, dy, R + 17 * u));
        /* tambor con su maestra */
        calado(k, T.C(dx, dy, R)); T.F(k, T.C(dx, dy, R), pl); if (p !== 1) T.F(k, T.C(dx, dy, R), K(0, 0.0)); T.S(k, T.C(dx, dy, R), AZ, 8); calado(k, T.C(dx, dy, R * 0.72)); T.S(k, T.C(dx, dy, R * 0.72), AZ, 6); var gi = lt * 5.2; for (i = 0; i < 6; i++) { q = gi + i * 1.047; T.L(k, [dx + Math.cos(q) * R * 0.2, dy + Math.sin(q) * R * 0.2, dx + Math.cos(q) * R * 0.7, dy + Math.sin(q) * R * 0.7], AZ, 8); } T.F(k, T.C(dx, dy, R * 0.22), AZ); for (i = 0; i < 22; i++) { q = gi + i / 22 * T.TAU; T.F(k, T.C(dx + Math.cos(q) * R * 0.86, dy + Math.sin(q) * R * 0.86, 4.6 * u), p === 2 ? AZ : B === 0 ? B : K(0, 0.8)); }
        flecha(k, dx, dy - R * 0.0 - 0, 0, 0.01, AZ);
        /* bandeja en perspectiva y la hoja que pasa */
        T.F(k, T.P([X - recorrido - 190 * u, my + 170 * u, X + recorrido + 190 * u, my + 170 * u, X + recorrido + 130 * u, my + 20 * u, X - recorrido - 130 * u, my + 20 * u]), K(0, 0.14)); T.L(k, [X - recorrido - 190 * u, my + 172 * u, X + recorrido + 190 * u, my + 172 * u], AZ, 7);
        k.save(); k.translate(px, my + 92 * u); k.transform(1, 0, -0.18, 0.62, 0, 0); k.save(); k.translate(10, 16); T.F(k, T.R(-hw / 2, -hh * 0.6, hw, hh * 1.2), K(0, 0.35)); k.restore(); calado(k, T.R(-hw / 2, -hh * 0.6, hw, hh * 1.2));
        var hecho = function (n) { return p > n ? 1 : p === n ? impreso : 0; }; k.save(); k.scale(-1, 1); k.restore(); tapaPas(k, hw, hh * 1.2, hecho(0), hecho(1), hecho(2)); k.restore();
        /* rodillo de presión, por delante del papel */
        calado(k, T.R(dx - 30 * u, my - 34 * u, 60 * u, 22 * u, 11 * u)); T.F(k, T.R(dx - 30 * u, my - 34 * u, 60 * u, 22 * u, 11 * u), pl); T.S(k, T.R(dx - 30 * u, my - 34 * u, 60 * u, 22 * u, 11 * u), AZ, 5); flecha(k, X + (H ? 390 : 300) * u, dy + 10 * u, 0, 50 * u, pl);
        /* cuántas tintas lleva */
        for (i = 0; i < 3; i++) { x = X - (H ? 470 : 330) * u + i * 56 * u; y = dy + 10 * u; if (!H) x = X + (i - 1) * 56 * u - 330 * u; T.S(k, T.C(x, y, 21 * u), AZ, 4); if (i < p || (i === p && impreso > 0.5)) T.F(k, T.C(x, y, 19 * u), [RO, AZ, AM][i]); }
      }
      function tapaPas(k, w, h, r, a, m) { /* se imprime desde el borde que ya cruzó el rodillo */ k.save(); k.translate(0, 0); var q = [r, a, m]; ["r", "a", "m"].forEach(function (_, n) { if (q[n] <= 0) return; k.save(); k.beginPath(); k.rect(w / 2 - w * q[n], -h / 2 - 9, w * q[n] + 9, h + 18); k.clip(); tapa(k, w, h, n === 0 ? 1 : 0, n === 1 ? 1 : 0, n === 2 ? 1 : 0, 1); k.restore(); }); T.S(k, T.R(-w / 2, -h / 2, w, h), AZ, 3); k.restore(); }

      /* 3 · la pila: ninguno calza igual */
      function pila(lt) {
        corre = 1.25; T.F(k, T.C(X, Y + 20 * u, 330 * u * T.sal(lt / 0.5)), K(0, 0, 1)); T.F(k, T.R(0, Y + 268 * u, W, 26 * u), K(0, 0.35));
        var nP = 11, base = Y + 262 * u, izq = X - (H ? 440 : e.vertical ? 255 : 290) * u; for (i = 0; i < nP; i++) { var c0 = T.clamp((lt - 0.1 - i * 0.13) / 0.32), yy = base - 26 * u * (i + 1) - (1 - T.sal(c0)) * 420 * u, dd = (T.azar(i) - 0.5) * 26 * u; if (c0 <= 0) continue; k.save(); k.translate(izq + dd, yy); k.rotate((T.azar(i + 3) - 0.5) * 0.03); calado(k, T.R(-150 * u, 0, 300 * u, 24 * u, 3)); T.F(k, T.R(-150 * u + 7, -5, 300 * u, 24 * u, 3), [K(0.8), K(0, 0, 1), K(0, 0.45), K(0.7, 0, 0.8)][i % 4]); T.S(k, T.R(-150 * u, 0, 300 * u, 24 * u, 3), AZ, 4); T.L(k, [-140 * u, 12 * u, 140 * u, 12 * u], AZ, 2); k.restore(); }
        T.F(k, T.C(X + (H ? 520 : 250) * u, Y - 170 * u, 120 * u * T.sal((lt - 0.2) / 0.5)), K(0.85)); var ej = H ? [[-60, -0.09, 1.36], [255, 0.05, 1.42], [560, -0.05, 1.36]] : [[160, 0.05, 1.62]]; ej.forEach(function (q, j) { var en = T.rebote((lt - 1 - j * 0.35) / 0.5); if (en <= 0) return; var dz = 1.7 + Math.sin(t * 1.7 + j * 2) * 1.1 + j * 0.3; k.save(); k.translate(X + q[0] * u - 20, Y + 20 * u - Math.abs(Math.sin(t * 2.6 + j)) * 8); k.rotate(q[1] + Math.sin(t * 1.6 + j) * 0.02); k.scale(en * q[2] * u, en * q[2] * u); k.save(); k.translate(11, 13); T.F(k, T.R(-105, -152, 210, 304), K(0, 0.4)); k.restore(); hecha(k, 210, 304, dz); k.restore(); });
        for (i = 0; i < 14; i++) { var fv = (t * 0.75 + T.azar(i)) % 1, g = T.azar(i + 5) * T.TAU, rr = (270 + fv * 150) * u; estrella(k, X + (H ? 120 : 60) * u + Math.cos(g) * rr * (H ? 1.7 : 1.05), Y + Math.sin(g) * rr * 0.72, 24 * u * Math.sin(fv * Math.PI), [RO, AZ, AM][i % 3]); }
      }
      function estrella(k, x, y, r, col) { if (r <= 0.5) return; T.F(k, T.P([x, y - r, x + r * 0.24, y - r * 0.24, x + r, y, x + r * 0.24, y + r * 0.24, x, y + r, x - r * 0.24, y + r * 0.24, x - r, y, x - r * 0.24, y - r * 0.24]), col); }
      var x, y;

      /* letra impresa a dos tintas, y leyenda en tiras recortadas y pegadas */
      if (e.i === 0) { var o = H ? { x: 455, y: 440, w: 700, h: 520, max: 158, inter: 0.98 } : e.vertical ? { x: 450, y: 350, w: 760, h: 400, max: 146, inter: 0.98 } : { x: 450, y: 185, w: 800, h: 260, max: 112, inter: 0.98 }; o.fuente = FN; o.peso = 800; if (H) o.alinear = "left"; var v = T.sal(e.lt / 0.55); T.frase(k, e.titulo, Object.assign({}, o, { x: o.x + 11 + (1 - v) * 90, y: o.y + 8, color: RO })); T.frase(k, e.titulo, Object.assign({}, o, { x: o.x - (1 - v) * 90, color: AZ })); }
      else {
        var ot = { x: H ? 500 : 450, y: H ? 70 : e.vertical ? 190 : 70, w: H ? 800 : 760, h: 56, max: 46, fuente: FN, peso: 800 }; if (H) ot.alinear = "left"; T.frase(k, e.titulo, Object.assign({}, ot, { x: ot.x + 4, y: ot.y + 3, color: RO })); var bt = T.frase(k, e.titulo, Object.assign({ color: AZ }, ot)); T.F(k, T.R(bt.x - 6, bt.y + bt.h + 3, (bt.w + 12) * e.k(1, 0.5), 8), AM);
        var ol = H ? { x: 800, y: 796, w: 1380, h: 124, max: 70, inter: 1.42 } : e.vertical ? { x: 450, y: 1265, w: 730, h: 280, max: 70, inter: 1.42 } : { x: 450, y: 792, w: 770, h: 160, max: 54, inter: 1.42 }; ol.fuente = FM; ol.peso = 700; var b = T.frase(k, e.txt, Object.assign({ sinDibujar: true }, ol)), ps = b.tam * 1.42; T.tipo(k, b.tam, FM, 700);
        b.lineas.forEach(function (l, i) { var en = T.sal((e.lt - 0.1 - i * 0.14) / 0.32), w = k.measureText(l).width + b.tam * 0.9, yy = ol.y - b.h / 2 + ps * (i + 0.5); if (en <= 0) return; k.save(); k.translate(ol.x + (1 - en) * (i % 2 ? 1 : -1) * W, yy); k.rotate((T.azar(i + e.i * 5) - 0.5) * 0.026); var hh = ps * 0.46, f = T.P([-w / 2, -hh + 3, w / 2 - 4, -hh - 2, w / 2 + 3, hh - 3, -w / 2 + 5, hh + 2]); k.save(); k.translate(7, 9); T.F(k, f, K(0, 0.42)); k.restore(); calado(k, f); T.F(k, f, AM); T.texto(k, l, 0, 2, b.tam, FM, AZ, 700); k.restore(); });
      }
      var col = function (h) { return T.rgb(h).map(function (v) { return v / 255; }); };
      if (!T.sombreador(c, "riso", TINTAS, { S: S, z: e.px, corre: corre, iR: col(e.ac("#ff4f8b")), iA: col("#2b4fd0"), iM: col("#ffd400"), pap: col("#f4efe2") }, 0, 0, W, Hh, 1280)) c.drawImage(S, 0, 0, W, Hh);
    }
  });
})();
