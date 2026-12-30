/* Ediciones donde manda la palabra: Hormozi, una sola toma, título atrás, al ritmo, respuesta a un comentario y podcast. */
(function (E) {
  "use strict";
  var TAU = Math.PI * 2;

  /* ───────────── Hormozi: cortes secos, cara grande, una palabra encendida por vez ───────────── */
  E.registrar("hormozi", {
    pintar: function (k, c) {
      var ac = k.claro(k.ac("#ffe11a")), t = k.t;
      var z = k.tramo([[0, 1.0], [1.35, 1.24], [2.5, 1.05], [5.2, 1.3], [6.35, 1.1], [7.6, 1.34]]);
      if (t >= 3.7 && t < 5.2) {
        k.apoyo({ zoom: 1.45 + (t - 3.7) * 0.06, fx: 0.56, fy: 0.4 });
        c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(0, 0, 540, 960);
      } else k.cuadro({ zoom: z.v + (t - z.desde) * 0.028, fx: 0.5, fy: 0.25, contraste: 1.16, brillo: 1.0, sat: 1.06, satFondo: 0.55, tinte: [1.03, 1, 0.95] });
      var s = c.createLinearGradient(0, 420, 0, 960); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(0.55, "rgba(0,0,0,.62)"); s.addColorStop(1, "rgba(0,0,0,.9)"); c.fillStyle = s; c.fillRect(0, 420, 540, 540);

      var texto = k.propia() ? k.frase("") : "Si nadie se queja de tu precio, estás cobrando poco. Subilo hoy y mirá quién se queda.";
      var gs = k.grupos(k.palabras(texto, 0.05, 8.6), 3, 13), v = k.vigente(gs); if (!v) return;
      var g = v.g, may = g.map(function (p) { return k.limpia(p.w).toUpperCase(); });
      /* hasta dos renglones, enormes */
      var a = k.acomodar(may.join(" "), 900, "Montserrat", 74, 452, 2), n = 0, alto = a.tam * 1.06, y0 = 668 - ((a.renglones.length - 1) * alto) / 2;
      k.letra(900, "Montserrat", a.tam); c.lineJoin = "round"; c.textAlign = "left";
      var esp = c.measureText(" ").width;
      a.renglones.forEach(function (r, j) {
        var ps = r.split(" "), an = c.measureText(r).width, x = 270 - an / 2;
        ps.forEach(function (w) {
          var p = g[n], ww = c.measureText(w).width, viva = t >= p.a - 0.03 && (n === g.length - 1 || t < g[n + 1].a - 0.03), kk = k.va(p.a - 0.05, 0.16); n++;
          if (t >= p.a - 0.06) {
            var es = 0.72 + 0.28 * k.rebote(kk); c.save(); c.translate(x + ww / 2, y0 + j * alto); c.scale(es, es); c.globalAlpha = Math.min(1, kk * 3 + 0.2);
            k.sombra("rgba(0,0,0,.75)", 14, 7); c.lineWidth = a.tam * 0.21; c.strokeStyle = "#000"; c.strokeText(w, -ww / 2, 0); k.sombra();
            c.fillStyle = viva ? ac : "#fff"; c.fillText(w, -ww / 2, 0); c.restore();
          }
          x += ww + esp;
        });
      });
    }
  });

  /* ───────────── Una sola toma: nada más que un acercamiento lento y una frase por vez ───────────── */
  E.registrar("una-toma", {
    pintar: function (k, c) {
      var t = k.t, z = 1.02 + 0.13 * k.suave(t / 9);
      k.cuadro({ zoom: z, fx: 0.46, fy: 0.33, contraste: 1.05, brillo: 0.95, sat: 0.82, tinte: [1.03, 0.995, 0.95] });
      var s = c.createLinearGradient(0, 560, 0, 960); s.addColorStop(0, "rgba(20,14,10,0)"); s.addColorStop(1, "rgba(20,14,10,.55)"); c.fillStyle = s; c.fillRect(0, 560, 540, 400);
      var fr = k.propia() ? [[0.5, k.frase("")]] : [[0.5, "Descansar también es parte del trabajo."], [3.5, "No es un premio por terminar."], [6.1, "Se agenda, como una reunión."]];
      fr.forEach(function (f, i) {
        var fin = i < fr.length - 1 ? fr[i + 1][0] - 0.15 : 9.2, o = k.entre(f[0], fin, 0.55, 0.35); if (o <= 0) return;
        var a = k.acomodar(f[1], 600, "Archivo", 37, 330, 3); k.letra(600, "Archivo", a.tam); c.fillStyle = "#fff"; k.sombra("rgba(0,0,0,.35)", 14, 1); c.globalAlpha = k.suave(o);
        a.renglones.forEach(function (r, j) { c.fillText(r, 42, 716 + j * a.tam * 1.2 - (a.renglones.length - 1) * a.tam * 0.6); }); c.globalAlpha = 1; k.sombra();
      });
    }
  });

  /* ───────────── Título atrás: la palabra ocupa la pared y la persona la tapa ───────────── */
  E.registrar("titulo-atras", {
    pintar: function (k, c) {
      var t = k.t, ac = k.ac("#e23f22"), tx = encimaDe(k, ac);
      /* pared lisa de estudio: luz de un costado y piso que se curva */
      c.fillStyle = ac; c.fillRect(0, 0, 540, 960);
      var l = c.createRadialGradient(150, 230, 40, 230, 380, 760); l.addColorStop(0, k.rgba(k.tono(ac, 0.42), 0.75)); l.addColorStop(0.42, k.rgba(ac, 0)); l.addColorStop(1, k.rgba(k.tono(ac, -0.62), 0.85)); c.fillStyle = l; c.fillRect(0, 0, 540, 960);
      var ps = k.palabras(k.frase("Empezá antes de estar listo"), 0.1, 7.2), gs = k.grupos(ps, 2, 9), v = k.vigente(gs) || { g: gs[0], i: 0 };
      var pal = function (g) { return g.map(function (p) { return k.limpia(p.w); }).join(" ").toUpperCase(); };
      var dibuja = function (g, desde, sale, contorno) {
        var w = pal(g); k.letra(400, "Anton", 200); var an = c.measureText(w).width, tam = Math.min(430, (200 * 500) / an), e = k.sal(k.va(desde - 0.05, 0.42)), dy = (1 - e) * 460 - sale * 520;
        k.letra(400, "Anton", tam); c.textAlign = "center"; var y = 128 + tam * 0.86 + dy;
        if (contorno) { c.lineWidth = 2.2; c.strokeStyle = tx; c.strokeText(w, 270, y); } else { c.fillStyle = tx; c.fillText(w, 270, y); }
      };
      c.save(); c.beginPath(); c.rect(0, 0, 540, 640); c.clip();
      if (v.i > 0) { var sa = k.ambos(k.va(v.g[0].a - 0.05, 0.3)); if (sa < 1) dibuja(gs[v.i - 1], 0, sa); }
      dibuja(v.g, v.g[0].a, 0); c.restore();
      var ult = v.i === gs.length - 1 ? k.va(v.g[0].a, 0.5) : 0, golpe = 1 - k.sal(k.va(v.g[0].a, 0.35)), an = 770 + t * 6 + golpe * 22;
      /* sombra sobre la pared, corrida hacia donde se va la luz */
      k.sombraDe({ cx: 306, base: 1000, ancho: an, silueta: "#000000" }, 0.3);
      k.recorte({ cx: 270, base: 978, ancho: an, contraste: 1.08, brillo: 1.12, sat: 1.05 });
      if (ult > 0) { c.save(); c.globalAlpha = 0.95 * k.suave(ult); dibuja(v.g, v.g[0].a, 0, true); c.restore(); }
      var s = c.createLinearGradient(0, 700, 0, 960); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,0,0,.5)"); c.fillStyle = s; c.fillRect(0, 700, 540, 260);
    }
  });
  function encimaDe(k, h) { return k.brillo(h) > 0.62 ? "#141414" : "#fff6ea"; }

  /* ───────────── Al ritmo: cada medio segundo pasa algo, y pasa en el golpe ───────────── */
  E.registrar("ritmo", {
    pintar: function (k, c) {
      var t = k.t, B = 0.5, i = Math.floor(t / B + 1e-3), q = (t - i * B) / B, ac = k.claro(k.ac("#c8ff2e")), golpe = Math.pow(1 - q, 4);
      var ws = k.frase("Dejá de esperar grabá hoy").toUpperCase().split(/\s+/);
      /* cada palabra dura según su largo, y la última cae en el último golpe */
      var conLetra = [0, 1, 2, 3, 4, 6, 7, 9, 10, 12, 13], turno = Math.max(0, conLetra.indexOf(i % 14)), total = ws.join("").length, meta = ((turno + 0.5) / conLetra.length) * total, suma = 0, palabra = ws[ws.length - 1];
      for (var w0 = 0; w0 < ws.length; w0++) { suma += ws[w0].length; if (meta <= suma) { palabra = ws[w0]; break; } }
      var grande = function (w, color, dy, borde) {
        k.letra(400, "Anton", 200); var tam = Math.min(300, (200 * 480) / c.measureText(w).width); k.letra(400, "Anton", tam); c.textAlign = "center"; c.save(); c.translate(270, 480 + (dy || 0)); var s = 1 + golpe * 0.16; c.scale(s, s);
        if (borde) { c.lineWidth = borde; c.strokeStyle = color; c.strokeText(w, 0, tam * 0.4); } else { c.fillStyle = color; c.fillText(w, 0, tam * 0.4); } c.restore();
      };
      /* guion por golpe: persona, palabra, corte, repetida */
      var plan = ["cara", "palabra", "cara2", "palabra2", "apoyo", "triple", "cara", "palabra", "tiras", "palabra2", "apoyo", "triple", "cara2", "final"][i % 14];
      if (plan === "cara" || plan === "cara2") {
        k.cuadro({ zoom: (plan === "cara" ? 1.15 : 1.7) + golpe * 0.32, fx: plan === "cara" ? 0.5 : 0.46, fy: 0.25, contraste: 1.2, sat: 1.15, separa: golpe * 26 });
        grande(palabra, "#fff", 200);
      } else if (plan === "palabra" || plan === "palabra2") {
        c.fillStyle = plan === "palabra" ? ac : "#0d0d0d"; c.fillRect(0, 0, 540, 960);
        k.recorte({ cx: 270 + (plan === "palabra" ? -1 : 1) * (90 - q * 26), base: 1010, ancho: 560 + golpe * 60, contraste: 1.25, sat: 0, trama: 5.2, tinta: "#0d0d0d", papel: plan === "palabra" ? "#ffffff" : ac }); c.lineJoin = "round"; grande(palabra, "#0d0d0d", 210, 26); grande(palabra, "#fff", 210);
      } else if (plan === "apoyo") {
        k.apoyo({ zoom: 1.5 + golpe * 0.3, fy: i === 4 ? 0.62 : 0.32 }); c.fillStyle = k.rgba(ac, 0.12 + golpe * 0.4); c.fillRect(0, 0, 540, 960); grande(palabra, "#fff", 0);
      } else if (plan === "triple") {
        c.fillStyle = "#0d0d0d"; c.fillRect(0, 0, 540, 960);
        [[-150, 0.35], [150, 0.65], [0, 1]].forEach(function (p, j) { var e = k.sal(k.clamp(q * 2.4 - j * 0.12)); k.recorte({ cx: 270 + p[0] * e, base: 990, ancho: 620, contraste: 1.15, brillo: p[1], borde: j === 2 ? 5 : 0, colorBorde: ac }); });
      } else if (plan === "tiras") {
        for (var j = 0; j < 4; j++) { var e2 = k.sal(k.clamp(q * 3 - j * 0.25)); k.cuadro({ x: (1 - e2) * (j % 2 ? 540 : -540), y: j * 240, w: 540, h: 240, zoom: 1.15 + j * 0.14, fx: 0.5, fy: 0.24, contraste: 1.2, sat: j % 2 ? 0 : 1.2 }); }
      } else { k.cuadro({ zoom: 1.02 + golpe * 0.5, contraste: 1.15, sat: 1.1, separa: golpe * 30 }); grande(palabra, ac, 210); }
      if (q < 0.09 && i % 4 === 0) { c.fillStyle = "rgba(255,255,255,.8)"; c.fillRect(0, 0, 540, 960); }
    }
  });

  /* ───────────── Respuesta a un comentario: parece grabado y subido desde el celular ───────────── */
  E.registrar("comentario", {
    pintar: function (k, c) {
      var t = k.t, corte = k.tramo([[0, 1.05], [2.7, 1.24], [5.3, 1.08]]);
      k.cuadro({ zoom: corte.v, fx: 0.5 + Math.sin(t * 1.7) * 0.006, fy: 0.3 + Math.sin(t * 2.3 + 1) * 0.005, brillo: 1.05, sat: 1.04 });
      var e = k.rebote(k.va(0.15, 0.4)), ac = k.ac("#fe5b3a");
      if (e > 0) k.guardar(function () {
        c.translate(216, 572); c.scale(e, e); c.rotate(-0.025); var a = k.acomodar(k.frase("¿Y si no sé editar?"), 700, "Archivo", 29, 268, 2), h = 74 + a.renglones.length * a.tam * 1.16;
        k.sombra("rgba(0,0,0,.28)", 18, 6); c.fillStyle = "#fff"; k.redondo(-172, -h / 2, 344, h, 20); c.fill(); k.sombra();
        c.beginPath(); c.moveTo(-128, h / 2 - 2); c.lineTo(-104, h / 2 + 20); c.lineTo(-92, h / 2 - 2); c.fill();
        c.fillStyle = ac; c.beginPath(); c.arc(-140, -h / 2 + 34, 17, 0, TAU); c.fill(); k.letra(700, "Archivo", 18); c.fillStyle = k.encima(ac); c.textAlign = "center"; c.fillText("L", -140, -h / 2 + 40.500);
        c.textAlign = "left"; k.letra(500, "Archivo", 16.5); c.fillStyle = "#7a7a7a"; c.fillText("Respuesta a lu.panadera", -112, -h / 2 + 40);
        k.letra(700, "Archivo", a.tam); c.fillStyle = "#141414"; a.renglones.forEach(function (r, j) { c.fillText(r, -150, -h / 2 + 54 + a.tam * 0.86 + j * a.tam * 1.16); });
      });
      /* cajitas de texto como las del celular, renglón por renglón */
      var fr = [[0.9, "No sabía ni cortar un video"], [2.7, "El primero lo subí tal cual salió"], [5.3, "Aprendés en el quinto, no antes de empezar"]], v = k.tramo(fr);
      if (t >= fr[0][0]) {
        var b = k.acomodar(v.v, 700, "Archivo", 32, 370, 3), e2 = 0.9 + 0.1 * k.rebote(k.va(v.desde, 0.2)), al = b.tam * 1.42; k.letra(700, "Archivo", b.tam); c.textAlign = "center"; c.save(); c.translate(244, 712); c.scale(e2, e2);
        c.fillStyle = "#fff"; b.renglones.forEach(function (r, j) { var w = c.measureText(r).width; k.redondo(-w / 2 - 14, (j - b.renglones.length / 2) * al, w + 28, al + 1, 9); c.fill(); });
        c.fillStyle = "#121212"; b.renglones.forEach(function (r, j) { c.fillText(r, 0, (j - b.renglones.length / 2) * al + b.tam * 1.05); }); c.restore();
      }
    }
  });

  /* ───────────── Podcast: la pregunta fija arriba, dos encuadres y la onda de la voz ───────────── */
  E.registrar("podcast", {
    pintar: function (k, c) {
      var t = k.t, ac = k.claro(k.ac("#ffb52e"));
      k.borroso({ oscuro: 0.58 });
      var z = k.tramo([[0, 1.0], [2.9, 1.42], [5.9, 1.08]]);
      c.save(); k.sombra("rgba(0,0,0,.5)", 40, 16); c.fillStyle = "#000"; k.redondo(26, 322, 488, 404, 22); c.fill(); k.sombra(); c.clip();
      k.cuadro({ x: 26, y: 322, w: 488, h: 404, zoom: z.v + (t - z.desde) * 0.014, fx: z.i === 1 ? 0.52 : 0.47, fy: z.i === 1 ? 0.24 : 0.3, contraste: 1.06, brillo: 1.12, tinte: [1.04, 1, 0.94] });
      var s = c.createLinearGradient(0, 540, 0, 726); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,0,0,.78)"); c.fillStyle = s; c.fillRect(26, 540, 488, 186); c.restore();
      var a = k.acomodar(k.frase("¿Cuándo supiste que tenías que renunciar?"), 800, "Montserrat", 36, 450, 3); k.letra(800, "Montserrat", a.tam); c.textAlign = "left"; c.fillStyle = "#fff";
      a.renglones.forEach(function (r, j) { c.fillText(r, 34, 290 - (a.renglones.length - 1 - j) * a.tam * 1.16); });
      /* subtítulo de a renglón, con la palabra que suena marcada */
      var gs = k.grupos(k.palabras("Un domingo a la noche me dolía la panza de solo pensar en el lunes.", 0.3, 8.4), 5, 21), v = k.vigente(gs);
      if (v) {
        k.letra(700, "Montserrat", 29); var txt = v.g.map(function (p) { return p.w; }).join(" "), x = 270 - c.measureText(txt).width / 2, esp = c.measureText(" ").width;
        v.g.forEach(function (p, i) { var w = c.measureText(p.w).width, on = t >= p.a - 0.02 && (i === v.g.length - 1 || t < v.g[i + 1].a - 0.02); if (on) { c.fillStyle = ac; k.redondo(x - 7, 653, w + 14, 41, 8); c.fill(); } c.fillStyle = on ? "#15110a" : "#fff"; c.fillText(p.w, x, 684); x += w + esp; });
      }
      /* onda: sube cuando hay palabra */
      for (var i = 0; i < 46; i++) { var am = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.7 + t * 7) * Math.sin(i * 0.31 - t * 4.1)) * (0.55 + 0.45 * Math.sin(t * 9)), h = 5 + am * 34, px = 34 + i * 10.4; c.fillStyle = i / 46 < t / 9 ? ac : "rgba(255,255,255,.34)"; k.redondo(px, 772 - h / 2, 5.2, h, 2.6); c.fill(); }
    }
  });
})(window.MybEdicion);
