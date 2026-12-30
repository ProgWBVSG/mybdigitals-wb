/* Tipografía en movimiento · ¿Cuánto dura un gancho? La letra es la escena: ocupa todo, se estira, se corta y se repite. */
(function () {
  var T = MybMotor.T, FN = "Anton", AM = "#e8ff3a", NE = "#0b0b0b", memo = {};
  /* medidas de un renglón a 200 px: ancho, alto real (con tildes) y bajo */
  function med(c, s) { if (memo[s] && memo[s].ok) return memo[s]; T.tipo(c, 200, FN, 400); c.textBaseline = "alphabetic"; c.textAlign = "left"; var m = c.measureText(s), o = { w: m.width, a: m.actualBoundingBoxAscent, d: Math.max(0, m.actualBoundingBoxDescent), izq: m.actualBoundingBoxLeft, der: m.actualBoundingBoxRight, l: [], ok: document.fonts.check('200px "Anton"') }; for (var i = 0; i < s.length; i++) o.l.push(c.measureText(s.slice(0, i)).width); o.l.push(m.width); return (memo[s] = o); }
  /* escribe s deformado hasta llenar justo la caja. estira(i) = peso de ancho por letra */
  function llenar(c, s, x, y, w, h, color, o) {
    if (h < 1 || w < 1) return; o = o || {}; var m = med(c, s), alto = m.a + m.d, sy = h / alto, base = y + m.a * sy, n = s.length, i;
    c.save(); T.tipo(c, 200, FN, 400); c.textBaseline = "alphabetic"; c.textAlign = "left"; c.fillStyle = color; if (o.hueco) { c.strokeStyle = color; c.lineJoin = "miter"; }
    if (!o.estira) { var sx = w / (m.izq + m.der); c.translate(x + m.izq * sx, base); c.scale(sx, sy); if (o.hueco) { c.lineWidth = o.hueco / Math.min(sx, sy); c.strokeText(s, 0, 0); } else c.fillText(s, 0, 0); }
    else {
      var p = [], tot = 0; for (i = 0; i < n; i++) { p[i] = (m.l[i + 1] - m.l[i]) * o.estira(i, n); tot += p[i]; }
      var px = x; for (i = 0; i < n; i++) { var a = p[i] / tot * w, k = a / (m.l[i + 1] - m.l[i]); c.save(); c.translate(px, base); c.scale(k, sy); c.fillText(s[i], 0, 0); c.restore(); px += a; }
    }
    c.restore();
  }
  /* reparte las palabras en n renglones parejos */
  function bloques(c, txt, n) {
    var p = txt.toUpperCase().split(/\s+/).filter(Boolean); n = Math.min(n, p.length); var mejor = null, corte = [];
    (function prueba(desde, faltan, acc) {
      if (faltan === 1) { var r = acc.concat([p.slice(desde).join(" ")]), a = r.map(function (s) { return med(c, s).w; }), q = Math.max.apply(0, a) / Math.min.apply(0, a); if (!mejor || q < mejor.q) mejor = { q: q, r: r }; return; }
      for (var i = desde + 1; i <= p.length - faltan + 1; i++) prueba(i, faltan - 1, acc.concat([p.slice(desde, i).join(" ")]));
    })(0, n, corte); return mejor.r;
  }
  function larga(txt) { var p = txt.toUpperCase().split(/\s+/), n = p.filter(function (s) { return /\d|^(UNO|DOS|TRES|CUATRO|CINCO|SEIS|SIETE|OCHO|NUEVE|DIEZ|DOCE|QUINCE|VEINTE|TREINTA|CIEN|MIL)$/.test(s); })[0]; return n || p.reduce(function (a, b) { return b.replace(/[^A-ZÁÉÍÓÚÑÜ]/g, "").length > a.length ? b.replace(/[¿?¡!.,;:]/g, "") : a; }, ""); }
  var golpe = function (k) { k = T.clamp(k); return k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * 9); };
  /* bloque justificado: cada renglón ocupa el ancho; pesos = alturas relativas */
  function bloque(c, r, x, y, w, h, pesos, color, o) { var gap = Math.min(18, h * 0.08), tot = pesos.reduce(function (a, b) { return a + b; }, 0), alto = h - gap * (r.length - 1), py = y; r.forEach(function (s, i) { var hh = Math.max(0, alto * pesos[i] / tot); llenar(c, s, x, py, w, hh, color, o && o(i)); py += hh + gap; }); }

  MybMotor.registrar("cinetica", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, V = e.vertical, Q = e.cuadrado, am = e.ac(AM), t = e.t, m = V ? 44 : 40, y0 = V ? 130 : 40, y1 = V ? 1400 : H - 40, Z = { x: m, y: y0, w: W - m * 2, h: y1 - y0 };
      var fondo = function (f) { c.fillStyle = f; c.fillRect(0, 0, W, H); };
      var ren = function (s, hor, ver) { return bloques(c, s, Math.min(V ? ver : hor, s.split(/\s+/).length)); };

      if (e.i === 0) {
        fondo(NE); var r = ren(e.titulo, Q ? 3 : 2, 4), n = r.length;
        var ps = r.map(function (s, i) { var en = golpe((e.lt - i * 0.17) / 0.55); return Math.max(0.001, en * (1 + 0.55 * Math.sin(t * 2.6 - i * 1.7) * T.clamp((e.lt - 0.5) * 2))); });
        bloque(c, r, Z.x, Z.y, Z.w, Z.h, ps, am, function (i) { return { estira: function (j, k) { return 1 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 2.2 + i * 1.4 - j / k * 4)), 2) * T.clamp((e.lt - 0.4) * 2); } }; });
        /* salida: la hoja amarilla entra en persianas */
        var s0 = T.clamp((e.lt - 2.08) / 0.32); if (s0 > 0) for (var b = 0; b < 9; b++) { c.fillStyle = am; var hb = H / 9; c.fillRect(0, b * hb - 1, W, (hb + 2) * T.sal(T.clamp(s0 * 1.7 - b * 0.08))); }
        return;
      }
      /* franja del título, siempre arriba */
      var claro = e.i !== 2, ft = claro ? NE : am, ty = V ? 134 : 26, th = V ? 44 : 40;
      var titulo = function (col) { T.frase(c, e.titulo.toUpperCase(), { x: W / 2, y: ty + th / 2 + 2, w: W - m * 2, h: th * 1.3, max: V ? 46 : 42, fuente: FN, peso: 400, color: col, alinear: "left" }); c.fillStyle = col; c.fillRect(m, ty + th + 12, (W - m * 2) * e.kl(e.i, e.dur), 7); };
      var A = { x: m, y: ty + th + 38, w: W - m * 2 }; A.h = y1 - A.y;

      if (e.i === 1) {
        fondo(am); titulo(NE);
        var L = e.lt, fr = ren(e.txt, Q ? 3 : 2, 3), palabra = larga(e.txt), ini = 1.15;
        /* primero la frase entera; después la palabra que importa la tapa y pierde una rebanada por segundo */
        if (L < ini + 0.3) { var pf = fr.map(function (s, i) { return Math.max(0.001, golpe((L - i * 0.13) / 0.45) * (1 + 0.5 * Math.sin(t * 4 + i * 2))); }); bloque(c, fr, A.x, A.y, A.w, A.h, pf, NE); }
        if (L >= ini - 0.02) {
          var en = golpe((L - ini) / 0.45), cortes = 3, hh = A.h / cortes, chica = T.suave((L - 3.35) / 0.3);
          c.fillStyle = am; c.fillRect(0, A.y - 14, W, H);
          c.save(); c.beginPath(); c.rect(0, A.y - 10, W, H); c.clip();
          for (var k = 0; k < cortes; k++) {
            var cae = T.clamp((L - ini - 0.45 - k * 0.72) / 0.5), dir = k % 2 ? -1 : 1, dx = Math.pow(cae, 2.4) * W * 1.15 * dir, abre = T.sal(T.clamp((L - ini - 0.3 - k * 0.72) / 0.18)) * 26 * dir * (cae < 1 ? 1 : 0), yk = A.y + k * hh;
            if (cae < 1) { c.save(); c.beginPath(); c.rect(0, yk, W, hh - (L > ini + 0.35 ? 5 : -1)); c.clip(); llenar(c, palabra, A.x + dx + abre, A.y + (1 - en) * -A.h, A.w, A.h, NE); c.restore(); }
            /* lo que se va deja el contorno: cuánto tiempo ya pasó */
            if (cae > 0) { c.save(); c.globalAlpha = 1; c.beginPath(); c.rect(0, yk, W, hh * 1); c.clip(); c.beginPath(); c.rect(dir > 0 ? 0 : W, yk, dir * Math.min(W, Math.max(0, dx)), hh); c.clip(); llenar(c, palabra, A.x + 4, A.y + 4, A.w - 8, A.h - 8, NE, { hueco: 4 }); c.restore(); }
          }
          c.restore();
          if (chica > 0) { c.fillStyle = NE; c.fillRect(0, A.y - 14 + (H - A.y + 14) * (1 - chica), W, H); }
        }
        /* la frase queda como faja para poder leerla mientras se corta la palabra */
        if (L > ini + 0.25) { var kf = T.sal((L - ini - 0.25) / 0.3), fh = V ? 170 : 128, fy = V ? 1230 : H - fh; c.fillStyle = NE; c.fillRect(0, fy + (1 - kf) * fh * 1.5, W, V ? fh : fh + 10); T.frase(c, e.txt.toUpperCase(), { x: W / 2, y: fy + fh / 2 + 4 + (1 - kf) * fh * 1.5, w: W - m * 2, h: fh * 0.86, max: V ? 104 : 96, fuente: FN, peso: 400, inter: 1.06, color: am }); }
        return;
      }

      if (e.i === 2) {
        fondo(NE); var pal = e.txt.toUpperCase().split(/\s+/), nP = Math.min(pal.length, 6), dt = Math.min(0.42, 1.55 / nP), T2 = nP * dt, f2 = ren(e.txt, Q ? 3 : 2, 4);
        if (e.lt < T2) {
          /* una palabra por pantalla: cada una tapa a la anterior con una hoja del color contrario */
          var q = Math.min(nP - 1, Math.floor(e.lt / dt));
          for (var j = Math.max(0, q - 1); j <= q; j++) {
            var kj = golpe((e.lt - j * dt) / (dt * 0.8)), fa = j % 2 ? am : NE, tx = j % 2 ? NE : am; c.save(); c.beginPath(); var lado = j % 4;
            if (lado === 0) c.rect(0, H * (1 - T.clamp(kj)), W, H); else if (lado === 1) c.rect(0, 0, W * T.clamp(kj), H); else if (lado === 2) c.rect(0, 0, W, H * T.clamp(kj)); else c.rect(W * (1 - T.clamp(kj)), 0, W, H);
            c.clip(); c.fillStyle = fa; c.fillRect(0, 0, W, H);
            /* ecos de la palabra que se aplastan contra el borde */
            var ec = 3, hE = A.h * 0.4 * (1 - T.clamp(kj)) + A.h * 0.3; for (var z = 0; z < ec; z++) llenar(c, pal[j], A.x, A.y + z * (hE / ec), A.w, hE / ec - 7, tx);
            llenar(c, pal[j], A.x, A.y + hE + 6, A.w, A.h - hE - 6, tx); c.restore();
          }
          titulo(q % 2 && T.clamp((e.lt - q * dt) / (dt * 0.5)) >= 0.9 ? NE : am);
        } else {
          /* todas juntas: se pelean el lugar, siempre legibles */
          var l2 = e.lt - T2, qn = f2.length, sel = Math.floor(l2 / 0.62) % qn, ant = (sel + qn - 1) % qn, kk = golpe((l2 % 0.62) / 0.5);
          var p2 = f2.map(function (s, i) { var a = i === sel ? 1 : 0, b = i === ant ? 1 : 0; return 0.75 + 1.5 * (l2 < 0.62 ? a * kk + (1 - kk) * 0.3 : T.lerp(b, a, kk)); });
          bloque(c, f2, A.x, A.y, A.w, A.h, p2, am, function (i) { return { estira: function (a, b) { return 1 + 0.5 * Math.pow(Math.max(0, Math.sin(t * 3 - a / b * 5 + i * 2)), 2); } }; });
          titulo(am);
        }
        return;
      }

      /* 3: la frase llena la pantalla, se comprime en un botón y el botón se aprieta */
      fondo(am); var LL = e.lt, f3 = ren(e.txt, Q ? 3 : 2, 4), ap = T.sal((LL - 1.45) / 0.4), eco = larga(e.txt), pre = LL > 2.5 ? Math.max(0, Math.sin(T.clamp((LL - 2.5) / 0.34) * Math.PI)) : 0, onda = T.clamp((LL - 2.67) / 0.75);
      var bw = V ? 800 : Q ? 780 : 1180, bh = V ? 380 : Q ? 300 : 300, cy = A.y + A.h * (V ? 0.42 : 0.44), full = { x: -30, y: A.y - 12, w: W + 60, h: H }, bot = { x: W / 2 - bw / 2, y: cy - bh / 2, w: bw, h: bh };
      if (onda > 0) { for (var u = 3; u >= 0; u--) { var gr = T.sal(T.clamp(onda * 1.25 - u * 0.1)) * (V ? 1100 : 900); c.save(); c.beginPath(); c.rect(0, A.y - 14, W, H); c.clip(); T.F(c, T.R(bot.x - gr, bot.y - gr, bot.w + gr * 2, bot.h + gr * 2, 60 + gr * 0.5), u % 2 ? am : NE); c.restore(); } }
      /* detrás del botón, la palabra se repite en renglones que corren para lados distintos */
      if (ap > 0) { c.save(); c.beginPath(); c.rect(0, A.y - 14, W, H); c.clip(); var nf = V ? 6 : 4, af = (H - A.y) / nf, inv = onda > 0.5, an = V ? 620 : 760; for (var z = 0; z < nf; z++) { var dx0 = ((t * (z % 2 ? 90 : -90)) % an + an) % an - an, ay = A.y + z * af; for (var xx = dx0; xx < W; xx += an) llenar(c, eco, xx + 14, ay + (1 - ap) * af, an - 28, af - 22, inv ? T.mezcla(NE, am, 0.16) : T.mezcla(am, NE, 0.13)); } c.restore(); }
      titulo(NE);
      var luego = onda > 0.5, col = luego ? am : NE, tin = luego ? NE : am, sq = golpe((LL - 1.45) / 0.7), B = { x: T.lerp(full.x, bot.x, ap), y: T.lerp(full.y, bot.y, ap), w: T.lerp(full.w, bot.w, ap), h: T.lerp(full.h, bot.h, ap) }, off = 26 * ap * (1 - pre);
      if (ap > 0) { B.y += T.lerp(0, 1, ap) * Math.sin((sq - 1) * 3) * 30; T.F(c, T.R(B.x + 0, B.y + 26 * ap, B.w, B.h, 46 * ap), luego ? T.mezcla(am, NE, 0.35) : T.mezcla(am, NE, 0.45)); B.y += 26 * ap - off - 0; }
      T.F(c, T.R(B.x, B.y, B.w, B.h, 46 * ap), col);
      var pd = T.lerp(m + 30, 44, ap), ph = T.lerp(24, 40, ap), vis = Math.min(B.h, T.lerp(A.h + 10, B.h, ap));
      var en3 = f3.map(function (s, i) { return Math.max(0.001, golpe((LL - 0.05 - i * 0.12) / 0.5) * (1 + (1 - ap) * 0.6 * Math.sin(t * 4.5 + i * 2.2))); });
      bloque(c, f3, B.x + pd, B.y + ph, B.w - pd * 2, vis - ph * 2, en3, tin);
      /* el puntero que aprieta */
      var kc = T.suave((LL - 1.85) / 0.6); if (kc > 0) {
        var px = T.lerp(W + 100, bot.x + bot.w * 0.84, kc), py = T.lerp(H + 120, bot.y + bot.h * 0.86, kc) + 26 * pre, es = (V ? 2.1 : 1.9) * (1 - pre * 0.1); c.save(); c.translate(px, py); c.scale(es, es);
        var mano = T.P([0, 0, 0, 74, 18, 58, 31, 88, 47, 81, 34, 52, 58, 52]); c.lineJoin = "round"; c.translate(5, 7); T.F(c, mano, "rgba(11,11,11,.35)"); c.translate(-5, -7); T.S(c, mano, NE, 13); T.F(c, mano, "#ffffff"); c.restore();
      }
    }
  });
})();
