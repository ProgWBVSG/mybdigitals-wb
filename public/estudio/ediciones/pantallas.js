/* Ediciones que comparten la pantalla con la persona: partida, reacción, lista, datos, tutorial y chat. */
(function (E) {
  "use strict";
  var TAU = Math.PI * 2;

  /* ───────────── Pantalla partida: arriba lo que se cuenta, abajo quien lo cuenta ───────────── */
  E.registrar("partida", {
    pintar: function (k, c) {
      var t = k.t, ac = k.claro(k.ac("#ffe11a")), Y = 442, cor = k.tramo([[0, 1.0], [2.6, 1.32], [5.8, 1.06]]), pos = k.va(cor.desde, 0.3), entra = cor.i ? 1 - k.sal(pos) : 0;
      /* arriba: cada toma empuja a la anterior hacia arriba */
      c.save(); c.beginPath(); c.rect(0, 0, 540, Y); c.clip(); c.fillStyle = "#0b0b0b"; c.fillRect(0, 0, 540, Y);
      for (var i = entra > 0.02 ? 4 : 0; i >= 0; i--) { c.globalAlpha = i ? 0.22 : 1; k.apoyo({ x: 0, y: entra * Y + i * entra * 46, w: 540, h: Y, zoom: 1.04 + (t - cor.desde) * 0.02, fy: [0.6, 0.3, 0.5][cor.i] }); } c.restore();
      /* abajo: la persona, con un acercamiento distinto por idea */
      k.cuadro({ y: Y, h: 960 - Y, zoom: cor.v + (t - cor.desde) * 0.016 + (1 - k.sal(pos)) * 0.08 * (cor.i ? 1 : 0), fx: 0.48, fy: 0.24, contraste: 1.08, brillo: 1.03, sat: 1.06 });
      /* el texto vive en la unión: es donde se cruzan las dos miradas */
      var fr = k.propia() ? [k.frase(""), "Grabás y hablás de vos", "Y ya deslizaron"] : ["¿Nadie ve tus videos?", "Grabás y hablás de vos", "Y ya deslizaron"], a = k.acomodar(fr[cor.i], 800, "Montserrat", 40, 416, 2), al = a.tam * 1.34, e = k.rebote(k.va(cor.desde + 0.08, 0.28));
      k.letra(800, "Montserrat", a.tam); c.save(); c.translate(270, Y); c.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e); c.textAlign = "center";
      a.renglones.forEach(function (r, j) { var w = c.measureText(r).width + 34, y = (j - a.renglones.length / 2) * al; c.fillStyle = j === a.renglones.length - 1 ? ac : "#fff"; k.redondo(-w / 2, y, w, al, 5); c.fill(); c.fillStyle = "#101010"; c.fillText(r, 0, y + al * 0.71); }); c.restore();
    }
  });

  /* ───────────── Reacción: la persona recortada delante de la pantalla que comenta ───────────── */
  E.registrar("reaccion", {
    pintar: function (k, c) {
      var t = k.t, ac = k.ac("#ffd84a"), scr = k.lerp(0, 214, k.ambos(k.va(1.5, 0.8))) + 14 * k.suave(k.va(2.3, 5)), z = 1 + 0.16 * k.ambos(k.va(2.6, 0.7)) - 0.16 * k.ambos(k.va(6.1, 0.6));
      c.fillStyle = "#f3f4f2"; c.fillRect(0, 0, 540, 960);
      c.save(); c.translate(24, 330); c.scale(z, z); c.translate(-24, -330 - scr);
      var fo = c.createLinearGradient(0, 0, 540, 240); fo.addColorStop(0, "#3a2417"); fo.addColorStop(0.55, "#8a5630"); fo.addColorStop(1, "#d79a57"); c.fillStyle = fo; c.fillRect(0, 0, 540, 236);
      /* mostrador con tazas, para que la ficha parezca de un café */
      c.fillStyle = "rgba(20,10,5,.55)"; c.fillRect(0, 178, 540, 58); [[96, 1], [168, 0.86], [400, 1.1], [474, 0.9]].forEach(function (m) { c.save(); c.translate(m[0], 178); c.scale(m[1], m[1]); c.fillStyle = "#f6ead9"; k.redondo(-22, -38, 44, 38, 8); c.fill(); c.strokeStyle = "#f6ead9"; c.lineWidth = 6; c.beginPath(); c.arc(24, -20, 11, -1.4, 1.4); c.stroke(); c.restore(); });
      k.letra(700, "Archivo", 36); c.fillStyle = "#161616"; c.fillText("Café del Pasaje", 30, 290); k.letra(500, "Archivo", 21); c.fillStyle = "#5e5e5e"; c.fillText("3,9", 30, 324); estrellas(c, 72, 317, 4, 10); c.fillStyle = "#5e5e5e"; c.fillText("128 opiniones", 196, 324);
      c.fillStyle = "#dfe1dd"; c.fillRect(0, 348, 540, 2);
      var res = [["Diego", 5, ["Lindo lugar para trabajar,", "buen wifi y sin apuro."]], ["Marta", 2, ["Rico el café, pero esperé", "cuarenta minutos la cuenta."]], ["Sol", 4, ["Las medialunas, un diez."]]], y = 388;
      res.forEach(function (r, i) {
        c.fillStyle = ["#6c8f7d", "#a8644a", "#54708f"][i]; c.beginPath(); c.arc(52, y + 10, 22, 0, TAU); c.fill(); k.letra(700, "Archivo", 21); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText(r[0][0], 52, y + 17.500); c.textAlign = "left"; c.fillStyle = "#161616"; k.letra(700, "Archivo", 21); c.fillText(r[0], 88, y + 8); estrellas(c, 88, y + 25, r[1], 8);
        k.letra(500, "Archivo", 27); r[2].forEach(function (l, j) {
          if (i === 1) { var h = k.ambos(k.va(3.1 + j * 0.65, 0.55)), w = c.measureText(l).width; c.fillStyle = ac; if (h > 0) { c.beginPath(); c.moveTo(26, y + 52 + j * 36); c.lineTo(26 + (w + 10) * h, y + 50 + j * 36); c.lineTo(28 + (w + 10) * h, y + 83 + j * 36); c.lineTo(24, y + 84 + j * 36); c.fill(); } }
          c.fillStyle = i === 1 && brilloBajo(k, ac) && k.va(3.1 + j * 0.65, 0.55) > 0.9 ? "#fff" : "#1d1d1d"; c.fillText(l, 30, y + 77 + j * 36);
        });
        y += 70 + r[2].length * 36 + (i === 1 ? 14 : 26);
        if (i === 1) { var e = k.sal(k.va(6.2, 0.4)); if (e > 0) { c.save(); c.globalAlpha = e; c.fillStyle = "#fff"; k.sombra("rgba(0,0,0,.14)", 16, 5); k.redondo(30, y, 482, 116, 14); c.fill(); k.sombra(); k.letra(700, "Archivo", 18); c.fillStyle = "#2a473e"; c.fillText("Respuesta del local", 50, y + 32); var s = "Gracias, Marta. Sumamos a alguien en caja. El próximo café va de casa.", n = Math.floor(k.va(6.5, 2.1) * s.length); k.letra(500, "Archivo", 21); c.fillStyle = "#1d1d1d"; parte(c, s, 446).forEach(function (l, j) { var ya = l[1]; c.fillText(l[0].slice(0, Math.max(0, n - ya)), 50, y + 62 + j * 27); }); c.restore(); } y += 134 * k.suave(e); }
      });
      c.restore();
      var s = c.createLinearGradient(0, 610, 0, 960); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,0,0,.38)"); c.fillStyle = s; c.fillRect(0, 610, 540, 350);
      /* se corre para no tapar lo que está señalando */
      var ch = k.ambos(k.va(2.4, 0.6)) - k.ambos(k.va(6.1, 0.5)) * 0.05, an = 540 - ch * 130, cx = 262 + ch * 118;
      k.sombraDe({ cx: cx + 14, base: 968, ancho: an, silueta: "#000000" }, 0.34); k.recorte({ cx: cx, base: 962, ancho: an, contraste: 1.06, brillo: 1.12, borde: 5, colorBorde: "#ffffff" });
      var a = k.acomodar(k.frase("Una mala reseña también vende"), 800, "Archivo", 37, 410, 2), en = k.rebote(k.va(0.1, 0.35)) * (1 - k.ambos(k.va(2.2, 0.35))); if (en > 0.01) { k.letra(800, "Archivo", a.tam); c.save(); c.translate(270, 430); c.scale(en, en); c.textAlign = "center"; a.renglones.forEach(function (r, j) { var w = c.measureText(r).width + 32; c.fillStyle = "#101010"; k.redondo(-w / 2, j * a.tam * 1.36 - a.tam, w, a.tam * 1.4, 7); c.fill(); c.fillStyle = "#fff"; c.fillText(r, 0, j * a.tam * 1.36); }); c.restore(); }
    }
  });
  function brilloBajo(k, h) { return k.brillo(h) < 0.45; }
  function parte(c, s, ancho) { var r = [], u = "", ini = 0, pos = 0; s.split(" ").forEach(function (p) { var q = u ? u + " " + p : p; if (c.measureText(q).width > ancho) { r.push([u, ini]); ini = pos; u = p; } else u = q; pos += p.length + 1; }); r.push([u, ini]); return r; }
  function estrellas(c, x, y, n, r) { for (var i = 0; i < 5; i++) { c.fillStyle = i < n ? "#e8a013" : "#cfd1cc"; c.beginPath(); for (var j = 0; j < 10; j++) { var q = j % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (j * Math.PI) / 5; c.lineTo(x + r + i * r * 2.35 + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } }

  /* ───────────── Lista: la persona se achica y los pasos quedan a la vista ───────────── */
  E.registrar("lista", {
    pintar: function (k, c) {
      var t = k.t, ac = k.firme(k.ac("#ff5a1f")), acv = k.ac("#ff5a1f"), u = k.ambos(k.va(1.75, 0.55));
      c.fillStyle = "#e6e9e7"; c.fillRect(0, 0, 540, 960);
      var x = k.lerp(0, 30, u), y = k.lerp(0, 168, u), w = 540 - x * 2, h = k.lerp(960, 296, u), r = k.lerp(0, 26, u);
      c.save(); k.sombra("rgba(0,0,0,.22)", 26 * u, 10 * u); k.redondo(x, y, w, h, r); c.fillStyle = "#222"; c.fill(); k.sombra(); c.clip(); k.cuadro({ x: x, y: y, w: w, h: h, zoom: k.lerp(1.04 + t * 0.03, 1.06, u), fy: k.lerp(0.27, 0.235, u), contraste: 1.08, brillo: 1.06 });
      if (u < 1) { var s = c.createLinearGradient(0, 480, 0, 960); s.addColorStop(0, "rgba(0,0,0,0)"); s.addColorStop(1, "rgba(0,0,0,.8)"); c.globalAlpha = 1 - u; c.fillStyle = s; c.fillRect(0, 0, 540, 960); } c.restore();
      if (u < 1) { var a = k.acomodar(k.frase("Pedí un aumento en tres pasos"), 800, "Archivo", 60, 440, 3); k.letra(800, "Archivo", a.tam); c.globalAlpha = 1 - u; a.renglones.forEach(function (l, j) { var e = k.sal(k.va(0.1 + j * 0.1, 0.4)); c.fillStyle = "#fff"; c.fillText(l, 40, 726 - (a.renglones.length - 1 - j) * a.tam * 1.06 + (1 - e) * 40); }); c.globalAlpha = 1; }
      var ps = [["Anotá lo que lograste", "Con fecha y con número"], ["Pedí la reunión antes", "Nunca de pasada, en el pasillo"], ["Decí vos la cifra primero", "Y después hacé silencio"]], ini = [2.2, 4.6, 6.9], Y = 488;
      ps.forEach(function (p, i) {
        var e = k.sal(k.va(ini[i], 0.45)); if (e <= 0) return; var sig = i < 2 ? k.ambos(k.va(ini[i + 1] - 0.05, 0.4)) : 0, alto = k.lerp(134, 78, sig), q = 1 - sig;
        c.save(); c.translate(0, (1 - e) * 120); c.globalAlpha = e; k.sombra("rgba(20,40,30,.16)", 18, 7); c.fillStyle = "#fff"; k.redondo(30, Y, 480, alto, 18); c.fill(); k.sombra();
        /* número grande mientras se explica; tilde cuando ya pasó */
        var nx = 82, ny = Y + alto / 2, nr = k.lerp(36, 23, sig); c.fillStyle = sig > 0.5 ? "#1f7a4d" : acv; c.beginPath(); c.arc(nx, ny, nr, 0, TAU); c.fill();
        if (sig > 0.5) { c.strokeStyle = "#fff"; c.lineWidth = 4.500; c.lineCap = c.lineJoin = "round"; c.beginPath(); var tl = (sig - 0.5) * 2; c.moveTo(nx - 9, ny); c.lineTo(nx - 2, ny + 7); if (tl > 0.4) c.lineTo(nx + 11, ny - 8); c.stroke(); } else { k.letra(800, "Archivo", 44 * (nr / 36)); c.fillStyle = k.encima(acv); c.textAlign = "center"; c.fillText(i + 1, nx, ny + 15.500 * (nr / 36)); }
        c.textAlign = "left"; var tm = k.lerp(29, 24, sig); k.letra(700, "Archivo", tm); c.fillStyle = "#12211a"; c.fillText(p[0], k.lerp(136, 122, sig), Y + k.lerp(58, 45, sig)); if (q > 0.02) { c.globalAlpha = e * q; k.letra(500, "Archivo", 21); c.fillStyle = "#53665c"; c.fillText(p[1], 136, Y + 91); } c.restore(); Y += (alto + 14) * e;
      });
      /* avance: cuánto falta */
      if (u > 0.5) for (var j = 0; j < 3; j++) { c.fillStyle = "rgba(18,33,26,.16)"; k.redondo(30 + j * 163, 148, 154, 6, 3); c.fill(); var f = j < 2 ? k.clamp((t - ini[j]) / (ini[j + 1] - ini[j])) : k.va(ini[2], 2.6); if (f > 0) { c.fillStyle = ac; k.redondo(30 + j * 163, 148, 154 * f, 6, 3); c.fill(); } }
    }
  });

  /* ───────────── Datos: el gráfico está en la misma habitación que la persona ───────────── */
  E.registrar("datos", {
    pintar: function (k, c) {
      var t = k.t, ac = k.ac("#1f8a5b"), col = [ac, "#e9b23c", "#d8573c", "#3f6fb0", "#f2e6cf", k.tono(ac, -0.35)];
      var tapa = c.createLinearGradient(0, 0, 540, 0); tapa.addColorStop(0, "#d9c7ae"); tapa.addColorStop(1, "#cdb898"); c.fillStyle = tapa; c.fillRect(0, 0, 540, 960);
      var l = c.createRadialGradient(150, 200, 20, 200, 300, 560); l.addColorStop(0, "rgba(255,248,232,.7)"); l.addColorStop(1, "rgba(90,60,30,.32)"); c.fillStyle = l; c.fillRect(0, 0, 540, 960);
      /* escritorio donde se apoyan los libros */
      var me = c.createLinearGradient(0, 772, 0, 960); me.addColorStop(0, "#a8744a"); me.addColorStop(0.06, "#8c5a35"); me.addColorStop(1, "#4e2f1a"); c.fillStyle = me; c.fillRect(0, 772, 540, 188); c.fillStyle = "rgba(40,20,6,.28)"; c.fillRect(318, 772, 200, 9);
      /* doce libros que se apilan: uno por cada mes */
      var n = k.va(3.4, 4.0) * 12, X = 412, base = 772, H = 39;
      for (var i = 0; i < 12; i++) {
        var e = k.clamp(n - i); if (e <= 0) break; var cae = k.sal(e), an = 148 + k.azar(i * 3) * 34, dx = (k.azar(i * 7) - 0.5) * 20, y = base - (i + 1) * H - (1 - cae) * 90; c.save(); c.globalAlpha = Math.min(1, e * 3); c.translate(X + dx, y); c.rotate((k.azar(i + 9) - 0.5) * 0.03);
        c.fillStyle = "rgba(60,34,12,.22)"; k.redondo(-an / 2 + 14, 5, an, H, 4); c.fill();
        var q = col[i % 6], g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, k.tono(q, 0.2)); g.addColorStop(0.25, q); g.addColorStop(1, k.tono(q, -0.32)); c.fillStyle = g; k.redondo(-an / 2, 0, an, H - 1.500, 5); c.fill();
        c.fillStyle = "#f4ecd9"; c.fillRect(an / 2 - 11, 5, 11, H - 11); c.fillStyle = "rgba(70,45,20,.35)"; for (var j = 0; j < 4; j++) c.fillRect(an / 2 - 11, 9 + j * 6, 11, 1); c.fillStyle = k.rgba(k.encima(q), 0.6); c.fillRect(-an / 2 + 16, 7, 4, H - 15); c.fillRect(-an / 2 + 24, 7, 1.800, H - 15); c.fillRect(-an / 2 + 40, H / 2 - 4, 46 + k.azar(i) * 26, 5); c.restore();
      }
      k.sombraDe({ cx: 226, base: 990, ancho: 730, silueta: "#3a2410" }, 0.24); k.recorte({ cx: 204, base: 984, ancho: 730, contraste: 1.06, brillo: 1.02 });
      /* el número que crece junto con la pila */
      var et = k.tramo([[0, ["10", "páginas por día"]], [1.7, ["300", "páginas por mes"]], [3.4, ["3.650", "páginas por año"]], [7.3, ["12 libros", "de 300 páginas"]]]), e2 = k.rebote(k.va(et.desde, 0.3)), val = et.v[0];
      if (et.i === 2) val = String(Math.round(k.lerp(300, 3650, k.ambos(k.va(3.4, 3.5))) / 10) * 10).replace(/(\d)(\d{3})$/, "$1.$2");
      c.save(); c.translate(38, 188); var es = 0.86 + 0.14 * e2; c.scale(es, es); k.letra(800, "Archivo", et.i === 3 ? 84 : 112); c.fillStyle = k.firme(ac); c.textAlign = "left"; c.fillText(val, 0, 0); k.letra(600, "Archivo", 31); c.fillStyle = "#33220f"; c.fillText(et.v[1], 3, 40); c.restore();
      var a = k.acomodar(k.frase("Leé poco, pero todos los días"), 700, "Archivo", 34, 400, 2); k.letra(700, "Archivo", a.tam); a.renglones.forEach(function (r, j) { var w = c.measureText(r).width, e3 = k.sal(k.va(0.3 + j * 0.12, 0.35)); c.save(); c.beginPath(); c.rect(0, 690, 540 * e3, 140); c.clip(); c.fillStyle = "#fff"; c.fillRect(30, 700 + j * a.tam * 1.42, w + 28, a.tam * 1.44); c.fillStyle = "#22170a"; c.fillText(r, 44, 700 + j * a.tam * 1.42 + a.tam * 1.05); c.restore(); });
    }
  });

  /* ───────────── Tutorial: manda la pantalla; la persona acompaña en un círculo ───────────── */
  E.registrar("pantalla", {
    pintar: function (k, c) {
      var t = k.t, ac = k.firme(k.ac("#1a8f55")), fo = c.createLinearGradient(0, 0, 540, 960); fo.addColorStop(0, k.tono(ac, -0.2)); fo.addColorStop(1, k.tono(ac, -0.66)); c.fillStyle = fo; c.fillRect(0, 0, 540, 960);
      /* cámara de la pantalla: entera, a la celda y al resultado */
      var F = [[0, 1, 270, 330], [1.7, 1, 270, 330], [2.4, 1.56, 352, 372], [6.2, 1.58, 352, 372], [6.9, 1.02, 270, 332], [10, 1.04, 270, 334]], z = 1, cx = 270, cy = 330;
      for (var i = 0; i < F.length - 1; i++) if (t >= F[i][0]) { var u = k.ambos((t - F[i][0]) / (F[i + 1][0] - F[i][0])); z = k.lerp(F[i][1], F[i + 1][1], u); cx = k.lerp(F[i][2], F[i + 1][2], u); cy = k.lerp(F[i][3], F[i + 1][3], u); }
      c.save(); c.beginPath(); c.rect(0, 150, 540, 470); c.clip(); c.translate(270, 385); c.scale(z, z); c.translate(-cx, -cy - 20);
      c.save(); k.sombra("rgba(0,0,0,.4)", 30, 14); c.fillStyle = "#fff"; k.redondo(24, 140, 492, 420, 12); c.fill(); k.sombra(); c.clip();
      c.fillStyle = "#eceeed"; c.fillRect(24, 140, 492, 34); k.letra(600, "Archivo", 15); c.fillStyle = "#3f4a45"; c.textAlign = "center"; c.fillText("Gastos de marzo", 270, 162);
      var esc = "=SUMA(B2:B6)", ne = Math.floor(k.va(3.0, 1.5) * esc.length), listo = t >= 5.5;
      c.fillStyle = "#f8f9f8"; c.fillRect(24, 174, 492, 30); k.letra(500, "IBM Plex Mono", 15); c.fillStyle = "#1f2a25"; c.textAlign = "left"; c.fillText("fx  " + (t > 2.6 ? esc.slice(0, ne) : ""), 36, 194);
      var fil = [["Concepto", "Importe"], ["Alquiler", "4.200"], ["Harina", "3.150"], ["Sueldos", "5.600"], ["Luz", "2.750"], ["Café", "1.800"], ["Total", ""]], y0 = 204, al = 44;
      c.fillStyle = "#f1f3f2"; c.fillRect(24, y0, 36, 400);
      fil.forEach(function (f, r) { var y = y0 + r * al; if (r === 0) { c.fillStyle = k.rgba(ac, 0.16); c.fillRect(60, y, 456, al); } c.fillStyle = "#d8dcda"; c.fillRect(24, y + al - 1, 492, 1); k.letra(500, "Archivo", 14); c.fillStyle = "#77827c"; c.textAlign = "center"; c.fillText(r + 1, 42, y + 28); k.letra(r === 0 || r === 6 ? 700 : 500, "Archivo", 20); c.fillStyle = "#1a241f"; c.textAlign = "left"; c.fillText(f[0], 76, y + 29); c.textAlign = "right"; c.fillText(f[1], 498, y + 29); }); c.fillStyle = "#d8dcda"; c.fillRect(60, y0, 1, 400); c.fillRect(290, y0, 1, 400);
      /* rango que se marca solo mientras se escribe la fórmula */
      var ma = k.ambos(k.va(3.7, 0.7)); if (ma > 0 && !listo) { c.fillStyle = k.rgba(ac, 0.14); c.fillRect(291, y0 + al, 224, al * 5 * ma); c.strokeStyle = ac; c.setLineDash([7, 5]); c.lineDashOffset = -t * 20; c.lineWidth = 2.4; c.strokeRect(292, y0 + al + 1, 222, al * 5 * ma - 2); c.setLineDash([]); }
      var yb = y0 + al * 6; if (t > 2.55) { c.fillStyle = "#fff"; c.fillRect(291, yb, 224, al - 1); c.strokeStyle = ac; c.lineWidth = 3; c.strokeRect(291.500, yb, 222, al - 1); if (listo) { var s = k.rebote(k.va(5.5, 0.35)); c.save(); c.translate(498, yb + 30); c.scale(s, s); k.letra(800, "Archivo", 24); c.fillStyle = ac; c.textAlign = "right"; c.fillText("17.500", 0, 0); c.restore(); } else { k.letra(500, "IBM Plex Mono", 18.500); c.fillStyle = "#1a241f"; c.textAlign = "left"; c.fillText(esc.slice(0, ne), 300, yb + 28); if (Math.floor(t * 2.6) % 2) c.fillRect(302 + c.measureText(esc.slice(0, ne)).width, yb + 11, 2, 23); } }
      c.restore();
      var mx = k.lerp(180, 396, k.ambos(k.va(1.5, 0.9))), my = k.lerp(520, 488, k.ambos(k.va(1.5, 0.9))); if (t > 6.2) { mx = k.lerp(396, 470, k.ambos(k.va(6.2, 0.8))); my = k.lerp(488, 540, k.ambos(k.va(6.2, 0.8))); } if (t < 3 || t > 6) k.puntero(mx, my, t > 2.42 && t < 2.6);
      var on = k.va(2.45, 0.45); if (on > 0 && on < 1) { c.strokeStyle = k.rgba(ac, 1 - on); c.lineWidth = 4; c.beginPath(); c.arc(396, 488, 8 + on * 34, 0, TAU); c.stroke(); } c.restore();
      /* tecla que se aprieta, en grande */
      var te = k.entre(5.0, 6.2, 0.16, 0.25); if (te > 0) { var ap = t > 5.42 && t < 5.62 ? 6 : 0; c.save(); c.globalAlpha = te; c.translate(104, 540 + ap); k.sombra("rgba(0,0,0,.35)", 18, 8); c.fillStyle = "#06110c"; k.redondo(-66, -28 - ap + 9, 132, 62, 13); c.fill(); k.sombra(); c.fillStyle = "#24332b"; k.redondo(-66, -32, 132, 60, 13); c.fill(); k.letra(700, "Archivo", 27); c.fillStyle = "#fff"; c.textAlign = "center"; c.fillText("Enter", 0, 7); c.restore(); }
      /* la persona, en un círculo que no tapa la acción */
      var e = k.rebote(k.va(0, 0.45)), R = 108 * e; c.save(); c.beginPath(); c.arc(146, 706, R + 7, 0, TAU); c.fillStyle = "#fff"; k.sombra("rgba(0,0,0,.4)", 22, 8); c.fill(); k.sombra(); c.beginPath(); c.arc(146, 706, Math.max(0.1, R), 0, TAU); c.clip(); k.cuadro({ x: 146 - R, y: 706 - R, w: R * 2 + 0.1, h: R * 2 + 0.1, zoom: 1.04, fx: 0.46, fy: 0.24, brillo: 1.35, contraste: 1.04 }); c.restore();
      var a = k.acomodar(k.frase("Sumá una columna sin calculadora"), 700, "Archivo", 33, 224, 4); k.letra(700, "Archivo", a.tam); c.textAlign = "left"; c.fillStyle = "#fff"; a.renglones.forEach(function (r, j) { var e3 = k.sal(k.va(0.25 + j * 0.09, 0.4)); c.globalAlpha = e3; c.fillText(r, 278, 712 + (j - (a.renglones.length - 1) / 2) * a.tam * 1.16 + (1 - e3) * 20); }); c.globalAlpha = 1;
    }
  });

  /* ───────────── Chat: la anécdota se lee en los mensajes mientras la cuenta ───────────── */
  E.registrar("chat", {
    pintar: function (k, c) {
      var t = k.t, ac = k.ac("#bfe8a8"); c.fillStyle = "#dcd3c5"; c.fillRect(0, 0, 540, 960);
      /* fondo de conversación: dibujitos finos repetidos */
      c.save(); c.strokeStyle = "rgba(96,78,54,.13)"; c.lineWidth = 2; c.lineCap = "round"; for (var i = 0; i < 60; i++) { c.save(); c.translate((i % 6) * 98 + (Math.floor(i / 6) % 2) * 46, Math.floor(i / 6) * 96 + 26); c.rotate(k.azar(i) * TAU); c.beginPath(); if (i % 4 === 0) c.arc(0, 0, 11, 0, TAU); else if (i % 4 === 1) { c.moveTo(-11, 0); c.lineTo(11, 0); c.moveTo(0, -11); c.lineTo(0, 11); } else if (i % 4 === 2) c.rect(-9, -9, 18, 18); else c.arc(0, 0, 12, 0, 3.1); c.stroke(); c.restore(); } c.restore();
      var M = [[0.35, 0, "Hola! ¿Me hacés un descuento?"], [2.2, 1, "Por una, no. Llevando tres, sí"], [4.4, 0, "Mmm ¿y cuánto quedan?"], [6.0, 1, "Tres por el precio de dos y media"], [7.7, 0, "Dale, mandame las tres"]];
      /* lo nuevo empuja hacia arriba lo viejo */
      var alturas = M.map(function (m) { k.letra(500, "Archivo", 27); return Math.max(1, parteChat(c, m[2], 288).length) * 33 + 25; }), y = 398, tot = 0; for (i = M.length - 1; i >= 0; i--) tot += (alturas[i] + 12) * k.sal(k.va(M[i][0], 0.32));
      y -= tot; c.save(); c.beginPath(); c.rect(0, 0, 540, 520); c.clip();
      M.forEach(function (m, i) {
        var e = k.va(m[0], 0.32), ee = k.sal(e); if (e <= 0) return; k.letra(500, "Archivo", 27); var ls = parteChat(c, m[2], 288), w = Math.max.apply(0, ls.map(function (l) { return c.measureText(l).width; })) + 40, h = alturas[i], x = m[1] ? 500 - w : 34, op = k.clamp((y + h - 90) / 60); c.save(); c.globalAlpha = Math.min(1, e * 3) * op; var px = m[1] ? 500 : 34, s = 0.7 + 0.3 * k.rebote(e); c.translate(px, y + h); c.scale(s, s); c.translate(-px, -y - h);
        k.sombra("rgba(60,40,20,.22)", 5, 2); c.fillStyle = m[1] ? ac : "#fff"; k.redondo(x, y, w, h, 17); c.fill(); c.beginPath(); if (m[1]) { c.moveTo(x + w - 14, y + 2); c.lineTo(x + w + 11, y + 1); c.lineTo(x + w - 2, y + 20); } else { c.moveTo(x + 14, y + 2); c.lineTo(x - 11, y + 1); c.lineTo(x + 2, y + 20); } c.fill(); k.sombra(); c.fillStyle = m[1] ? k.encima(ac) : "#1b1b1b"; c.textAlign = "left"; ls.forEach(function (l, j) { c.fillText(l, x + 20, y + 37 + j * 33); }); c.restore(); y += (h + 12) * ee;
      }); c.restore();
      /* escribiendo… */
      [[1.35, 2.2, 1], [3.6, 4.4, 0], [5.2, 6.0, 1], [7.0, 7.7, 0]].forEach(function (p) { var o = k.entre(p[0], p[1], 0.12, 0.08); if (o <= 0) return; c.save(); c.globalAlpha = o; var x = p[2] ? 412 : 34; c.fillStyle = p[2] ? ac : "#fff"; k.redondo(x, 404, 88, 46, 17); c.fill(); for (var j = 0; j < 3; j++) { c.fillStyle = "rgba(40,40,40,.55)"; c.beginPath(); c.arc(x + 25 + j * 19, 427 - Math.max(0, Math.sin(t * 9 - j * 0.9)) * 6, 5.4, 0, TAU); c.fill(); } c.restore(); });
      k.sombraDe({ cx: 288, base: 998, ancho: 606, silueta: "#3a2a14" }, 0.3); k.recorte({ cx: 270, base: 986, ancho: 596 + 12 * k.suave(t / 9), contraste: 1.06, brillo: 1.04, borde: 6, colorBorde: "#ffffff" });
      var a = k.acomodar(k.frase("No bajes el precio: vendé más cantidad"), 800, "Archivo", 37, 430, 2), v = k.sal(k.va(0.2, 0.4)); k.letra(800, "Archivo", a.tam); c.textAlign = "center"; c.save(); c.translate(270, 740 + (1 - v) * 40); c.globalAlpha = v; a.renglones.forEach(function (r, j) { var w = c.measureText(r).width + 30; c.fillStyle = "#121212"; k.redondo(-w / 2, j * a.tam * 1.36 - a.tam * 1.04, w, a.tam * 1.42, 7); c.fill(); c.fillStyle = "#fff"; c.fillText(r, 0, j * a.tam * 1.36); }); c.restore();
    }
  });
  function parteChat(c, s, ancho) { return parte(c, s, ancho).map(function (x) { return x[0]; }); }
})(window.MybEdicion);
