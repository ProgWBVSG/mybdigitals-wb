/* Ediciones que construyen un mundo alrededor de la persona: Devin Jatho, papel, documental, cuaderno, impresión y cine. */
(function (E) {
  "use strict";
  var TAU = Math.PI * 2;

  /* ───────────── Devin Jatho: ventanas que flotan, selección con el mouse y letra con brillo ───────────── */
  E.registrar("jatho", {
    pintar: function (k, c) {
      var t = k.t, ac = k.claro(k.ac("#9ec5ff")), hondo = k.tono(k.firme(ac), -0.62);
      c.fillStyle = "#07090f"; c.fillRect(0, 0, 540, 960);
      var l = c.createRadialGradient(270 + Math.sin(t * 0.6) * 40, 330, 20, 270, 380, 560); l.addColorStop(0, k.rgba(k.firme(ac), 0.75)); l.addColorStop(0.5, k.rgba(hondo, 0.8)); l.addColorStop(1, "rgba(7,9,15,0)"); c.fillStyle = l; c.fillRect(0, 0, 540, 960);
      var flota = function (n) { return Math.sin(t * 1.5 + n) * 5; };
      var panel = function (x, y, w, h, r, op) { c.save(); k.sombra("rgba(0,0,0,.55)", 34, 18); c.fillStyle = "rgba(24,28,40," + (op || 0.94) + ")"; k.redondo(x, y, w, h, r); c.fill(); k.sombra(); var b = c.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, "rgba(255,255,255,.34)"); b.addColorStop(0.4, "rgba(255,255,255,.07)"); b.addColorStop(1, "rgba(255,255,255,.03)"); c.strokeStyle = b; c.lineWidth = 1.4; c.stroke(); c.restore(); };
      var acto = t < 2.7 ? 0 : t < 5.7 ? 1 : 2;

      /* palabra enorme detrás de la cabeza, sólo en el remate */
      if (acto === 2) { var e = k.sal(k.va(5.7, 0.5)); c.save(); k.letra(800, "Montserrat", 150); c.textAlign = "center"; var w = "TE ELIGEN", tm = (150 * 494) / c.measureText(w).width; k.letra(800, "Montserrat", tm); c.globalAlpha = e; k.sombra(ac, 46); var g = c.createLinearGradient(0, -60, 0, 10); g.addColorStop(0, "#fff"); g.addColorStop(1, ac); c.fillStyle = g; c.translate(270, 446 + (1 - e) * 60 + flota(0)); c.fillText(w, 0, 0); c.restore(); }

      /* 1. buscan */
      if (acto === 0) {
        var a = k.rebote(k.va(0.1, 0.45)), sa = k.ambos(k.va(2.35, 0.35));
        c.save(); c.globalAlpha = 1 - sa; c.translate(270, 286 + flota(1) - sa * 60); c.scale(a, a); panel(-222, -36, 444, 72, 36); c.strokeStyle = "#c9d2e6"; c.lineWidth = 3.2; c.lineCap = "round"; c.beginPath(); c.arc(-184, -3, 10, 0, TAU); c.moveTo(-176, 5); c.lineTo(-169, 12); c.stroke();
        var q = "cafetería cerca", n = Math.floor(k.va(0.55, 1.05) * q.length); k.letra(500, "Archivo", 27); c.fillStyle = "#fff"; c.fillText(q.slice(0, n), -152, 9); if (Math.floor(t * 3) % 2 === 0 || n < q.length) { c.fillStyle = ac; c.fillRect(-150 + c.measureText(q.slice(0, n)).width, -15, 2.6, 30); }
        c.fillStyle = ac; k.redondo(112, -25, 100, 50, 25); c.fill(); k.letra(700, "Archivo", 20); c.fillStyle = "#0b0f18"; c.textAlign = "center"; c.fillText("Buscar", 162, 7); c.restore();
      }
      /* 2. comparan: tres fichas y el recuadro de selección */
      if (acto === 1) {
        var cafes = [["Café del Pasaje", "3,9", 0], ["La Tostadora", "4,8", 1], ["Bar Central", "4,1", 2]], sel = k.sal(k.va(4.05, 0.4)), fin = k.ambos(k.va(5.35, 0.35));
        cafes.forEach(function (f, i) {
          var en = k.sal(k.va(2.7 + i * 0.12, 0.5)), mia = i === 1, y = 164 + i * 86 + (1 - en) * 90 + flota(i), x = 60 + (mia ? 0 : 0); c.save(); c.globalAlpha = en * (mia ? 1 : 1 - sel * 0.6) * (1 - fin); panel(x, y, 420, 78, 18);
          var fo = c.createLinearGradient(x + 12, y + 12, x + 66, y + 66); fo.addColorStop(0, ["#6b4a34", "#c98a4b", "#4b5563"][i]); fo.addColorStop(1, ["#2e1f16", "#6d3f1b", "#1f2430"][i]); c.fillStyle = fo; k.redondo(x + 12, y + 12, 54, 54, 11); c.fill();
          c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x + 27, y + 32); c.lineTo(x + 27, y + 43); c.quadraticCurveTo(x + 27, y + 50, x + 35, y + 50); c.quadraticCurveTo(x + 46, y + 50, x + 46, y + 43); c.lineTo(x + 46, y + 32); c.closePath(); c.moveTo(x + 46, y + 35); c.quadraticCurveTo(x + 54, y + 38, x + 46, y + 44); c.stroke();
          k.letra(700, "Archivo", 23); c.fillStyle = "#fff"; c.fillText(f[0], x + 82, y + 35); k.letra(500, "Archivo", 17.5); c.fillStyle = "#9aa6bd"; c.fillText(["Abre a las 9", "Abierto ahora", "Abre a las 8"][i], x + 82, y + 59);
          k.letra(700, "Archivo", 24); c.fillStyle = mia ? ac : "#c9d2e6"; c.textAlign = "right"; c.fillText(f[1], x + 400, y + 47); c.restore();
        });
        if (sel > 0 && fin < 1) { var yy = 250 + flota(1); c.save(); c.globalAlpha = 1 - fin; c.strokeStyle = ac; c.lineWidth = 2.6; var bw = 440 * sel, bh = 98 * sel; k.sombra(ac, 18); c.strokeRect(50, yy - 10, bw, bh); k.sombra(); c.fillStyle = "#fff"; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (p) { c.fillRect(50 + p[0] * bw - 6, yy - 10 + p[1] * bh - 6, 12, 12); c.strokeRect(50 + p[0] * bw - 6, yy - 10 + p[1] * bh - 6, 12, 12); }); c.restore(); }
      }
      k.sombraDe({ cx: 290, base: 1062, ancho: 640, silueta: "#000000" }, 0.4); k.recorte({ cx: 270, base: 1052, ancho: 620 + (acto === 2 ? k.sal(k.va(5.7, 0.5)) * 34 : 0), contraste: 1.08, brillo: 1.14, tinte: [0.95, 0.99, 1.1] });
      /* luz del ambiente que se apoya sobre la persona */
      c.save(); c.globalCompositeOperation = "screen"; var h = c.createLinearGradient(0, 330, 540, 960); h.addColorStop(0, k.rgba(ac, 0.13)); h.addColorStop(0.5, "rgba(0,0,0,0)"); c.fillStyle = h; c.fillRect(0, 0, 540, 960); c.restore();
      var s = c.createLinearGradient(0, 560, 0, 960); s.addColorStop(0, "rgba(7,9,15,0)"); s.addColorStop(0.6, "rgba(7,9,15,.7)"); s.addColorStop(1, "rgba(7,9,15,.96)"); c.fillStyle = s; c.fillRect(0, 560, 540, 400);

      /* 3. avisos que caen por delante */
      if (acto === 2) [["Nueva reserva", "Mesa para 4, viernes 21 h"], ["Mensaje nuevo", "¿Tienen lugar el sábado?"]].forEach(function (m, i) {
        var en = k.rebote(k.va(6.5 + i * 0.75, 0.45)); if (en <= 0) return; c.save(); c.translate(270 + (i ? 26 : -26), 212 + i * 88 + flota(i + 3)); c.scale(0.8 + 0.2 * en, 0.8 + 0.2 * en); c.globalAlpha = k.clamp(en * 1.6); panel(-190, -36, 380, 74, 20, 0.97);
        c.fillStyle = ac; k.redondo(-176, -22, 46, 46, 13); c.fill(); c.strokeStyle = "#0b0f18"; c.lineWidth = 3.4; c.lineJoin = c.lineCap = "round"; c.beginPath(); if (i) { k.redondo(-165, -11, 24, 18, 5); c.moveTo(-159, 7); c.lineTo(-159, 14); c.lineTo(-152, 7); } else { c.moveTo(-164, 2); c.lineTo(-156, 10); c.lineTo(-142, -8); } c.stroke();
        k.letra(700, "Archivo", 21); c.fillStyle = "#fff"; c.fillText(m[0], -114, -5); k.letra(500, "Archivo", 17.5); c.fillStyle = "#a9b4ca"; c.fillText(m[1], -114, 20); c.restore();
      });

      /* letra: mayúsculas claras con halo, que flota */
      var gs = k.grupos(k.palabras(k.frase("Te buscan, te comparan y recién ahí te eligen."), 0.2, 8.1), 3, 14), v = k.vigente(gs);
      if (v) { var tx = v.g.map(function (p) { return k.limpia(p.w); }).join(" ").toUpperCase(), aa = k.acomodar(tx, 800, "Montserrat", 50, 440, 2), en2 = k.sal(k.va(v.g[0].a, 0.28)); k.letra(800, "Montserrat", aa.tam); c.save(); c.textAlign = "center"; c.globalAlpha = en2; c.translate(262, 724 + flota(2) + (1 - en2) * 22); aa.renglones.forEach(function (r, j) { var y = (j - (aa.renglones.length - 1) / 2) * aa.tam * 1.1; k.sombra(ac, 30); c.fillStyle = ac; c.fillText(r, 0, y); k.sombra(ac, 10); var g2 = c.createLinearGradient(0, y - aa.tam, 0, y); g2.addColorStop(0, "#fff"); g2.addColorStop(1, k.tono(ac, 0.45)); c.fillStyle = g2; c.fillText(r, 0, y); }); c.restore(); }

      /* el mouse que hace todo */
      var P = [[0, 470, 560], [1.75, 420, 420], [2.15, 442, 300], [2.7, 470, 520], [3.9, 60, 262], [4.05, 52, 242], [4.5, 484, 334], [5.3, 500, 470], [9, 560, 700]], x = 0, y = 0;
      for (var i = 0; i < P.length - 1; i++) if (t >= P[i][0]) { var u = k.ambos((t - P[i][0]) / (P[i + 1][0] - P[i][0])); x = k.lerp(P[i][1], P[i + 1][1], u); y = k.lerp(P[i][2], P[i + 1][2], u); }
      if (t < 5.9) k.puntero(x, y, (t > 2.12 && t < 2.3) || (t > 4.05 && t < 4.5));
    }
  });

  /* ───────────── Papel: la persona recortada con tijera, a nueve cuadros por segundo ───────────── */
  E.registrar("papel", {
    fps: 9,
    pintar: function (k, c) {
      var t = k.t, paso = Math.round(t * 9), tem = function (n, a) { return (k.azar(paso * 0.71 + n) - 0.5) * (a || 1); }, ac = k.ac("#e4572e");
      var P = { crema: k.papel("#efe6d2"), noche: k.papel("#2c4a6e", "n"), ac: k.papel(ac, "acento"), blanco: k.papel("#fbf9f3", "blanco"), kraft: k.papel("#c79d6b", "k"), oro: k.papel("#f0bd4a", "o") };
      var hoja = function (img, trazo, prof, borde) { c.save(); trazo(0); k.sombra("rgba(40,24,10,.42)", prof || 11, (prof || 11) * 0.55, 2); c.fillStyle = "#fffdf6"; c.fill(); k.sombra(); c.clip(); c.drawImage(img, -300, -480); c.restore(); if (borde) { c.save(); trazo(borde); c.clip(); c.drawImage(img, -300, -480); c.restore(); } };
      c.drawImage(P.crema, 0, 0);
      var acto = t < 3 ? 0 : t < 6 ? 1 : 2, base = [0, 3, 6][acto], en = function (d, l) { return k.sal(k.va(base + d, l || 0.4)); };

      /* fondo rasgado: cambia en cada idea, y se ve el papel blanco en la rotura */
      var fo = [P.noche, P.ac, P.oro][acto], sube = (1 - en(0, 0.45)) * 760;
      c.save(); c.translate(0, sube); k.rasgado(-20, 176, 580, 480, 3 + acto * 9, "ac", 8); k.sombra("rgba(40,24,10,.45)", 16, 7); c.fillStyle = "#fffdf6"; c.fill(); k.sombra(); c.save(); k.rasgado(-20, 188, 580, 456, 8 + acto * 9, "ac", 8); c.clip(); c.drawImage(fo, 0, 0); c.restore(); c.restore();

      if (acto === 0) {
        /* luna que baja colgada de un hilo, y estrellas pegadas */
        var ly = k.lerp(-120, 296, k.rebote(k.va(0.2, 0.7))); c.save(); c.translate(406, 0); c.rotate(Math.sin(t * 1.6) * 0.05); c.strokeStyle = "#efe6d2"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -10); c.lineTo(0, ly - 60); c.stroke();
        hoja(P.oro, function () { c.beginPath(); c.arc(0, ly, 64, 0.782, TAU - 1.204, false); c.arc(28, ly - 6, 54, -1.899, 1.477, true); c.closePath(); }, 10); c.restore();
        [[70, 250, 17], [150, 330, 11], [486, 440, 13], [62, 420, 12]].forEach(function (s, i) { var e = k.rebote(k.va(0.5 + i * 0.16, 0.3)); if (e <= 0) return; c.save(); c.translate(s[0], s[1]); c.rotate(tem(i, 0.2) + i); c.scale(e, e); hoja(P.blanco, function () { c.beginPath(); for (var j = 0; j < 10; j++) { var r = j % 2 ? s[2] * 0.45 : s[2]; c.lineTo(Math.cos(j * TAU / 10) * r, Math.sin(j * TAU / 10) * r); } c.closePath(); }, 5); c.restore(); });
      }
      if (acto === 1) {
        /* celular de cartón que se tacha con marcador */
        var e1 = k.rebote(k.va(3.2, 0.4)); c.save(); c.translate(424, 350); c.rotate(0.13 + tem(2, 0.02)); c.scale(e1, e1); hoja(P.noche, function () { k.redondo(-56, -104, 112, 208, 16); }, 13); hoja(P.blanco, function () { k.redondo(-46, -86, 92, 164, 5); }, 2);
        [["#e4a72e", -80, 44], ["#5d8f7b", -30, 50], ["#c9d6df", 26, 42]].forEach(function (b) { c.fillStyle = b[0]; c.fillRect(-38, b[1], 76, b[2]); });
        var tr = k.va(3.95, 0.5); c.strokeStyle = "#1c1712"; c.lineWidth = 13; c.lineCap = "round"; c.beginPath(); c.moveTo(-74, -96); c.lineTo(k.lerp(-74, 74, k.clamp(tr * 2)), k.lerp(-96, 94, k.clamp(tr * 2))); if (tr > 0.5) { c.moveTo(76, -90); c.lineTo(k.lerp(76, -72, (tr - 0.5) * 2), k.lerp(-90, 98, (tr - 0.5) * 2)); } if (tr > 0) c.stroke(); c.restore();
      }
      if (acto === 2) {
        /* reloj con agujas de cartulina que retroceden una hora */
        var e2 = k.rebote(k.va(6.2, 0.4)); c.save(); c.translate(414, 326); c.scale(e2, e2); c.rotate(tem(4, 0.02)); hoja(P.blanco, function () { c.beginPath(); c.arc(0, 0, 92, 0, TAU); }, 13); c.fillStyle = "#1c1712"; for (var j = 0; j < 12; j++) { c.save(); c.rotate(j * TAU / 12); c.fillRect(-2.5, -82, 5, j % 3 ? 9 : 17); c.restore(); }
        var an = -k.ambos(k.va(6.9, 1.1)) * TAU; c.save(); c.rotate(TAU * 11 / 12 + an / 12); hoja(P.noche, function () { c.beginPath(); c.rect(-6, -48, 12, 58); }, 5); c.restore(); c.save(); c.rotate(an); hoja(P.ac, function () { c.beginPath(); c.rect(-4.5, -72, 9, 84); }, 5); c.restore(); c.fillStyle = "#1c1712"; c.beginPath(); c.arc(0, 0, 7, 0, TAU); c.fill(); c.restore();
      }

      /* la persona: contorno blanco desparejo de tijera y sombra apoyada */
      var mov = tem(9, 5), gi = tem(10, 0.012), po = [[232, 760], [214, 760], [214, 760]][acto];
      k.sombraDe({ cx: po[0] + mov + 10, base: 1020, ancho: po[1], silueta: "#2a1a0a" }, 0.36);
      c.save(); c.translate(po[0] + mov, 960); c.rotate(gi); 
      k.recorte({ cx: 0, base: 46, ancho: po[1], borde: 11, irregular: 1, colorBorde: "#fdfaf1", contraste: 1.08, sat: 1.05, brillo: 1.02 }); c.restore();

      /* mesa: papel madera que tapa el corte de abajo */
      k.rasgado(-20, 826, 580, 200, 71, "a", 8); c.save(); k.sombra("rgba(40,24,10,.45)", 14, -4); c.fillStyle = "#e9d6b6"; c.fill(); k.sombra(); c.restore(); c.save(); k.rasgado(-20, 836, 580, 200, 78, "a", 8); c.clip(); c.drawImage(P.kraft, 0, 0); c.restore();

      /* texto en tiras, como recortado de una hoja escrita a máquina */
      var fr = k.propia() ? [k.frase(""), "Apagá la pantalla", "Una hora antes"] : ["¿Dormís mal?", "Apagá la pantalla", "Una hora antes"], a = k.acomodar(fr[acto], 400, "Special Elite", 43, 420, 3); k.letra(400, "Special Elite", a.tam);
      a.renglones.forEach(function (r, j) {
        var e = k.sal(k.va(base + 0.35 + j * 0.15, 0.3)); if (e <= 0) return; k.letra(400, "Special Elite", a.tam); var w = c.measureText(r).width + 40, h = a.tam * 1.36; c.save(); c.translate(262 + (j % 2 ? 14 : -10) + (1 - e) * -420, 714 + j * h * 0.98 - (a.renglones.length - 1) * h * 0.4); c.rotate((j % 2 ? 0.018 : -0.026) + tem(20 + j, 0.012));
        k.rasgado(-w / 2, -h / 2, w, h, 40 + j * 7 + acto * 3, "bd", 6); k.sombra("rgba(40,24,10,.5)", 9, 5); c.fillStyle = "#fbf9f3"; c.fill(); k.sombra(); c.fillStyle = "#1c1712"; c.textAlign = "center"; c.fillText(r, 0, a.tam * 0.36); c.restore();
      });
      /* cinta */
      c.save(); c.translate(66, 192); c.rotate(-0.5); c.globalAlpha = 0.72; c.fillStyle = "#f2e3b4"; c.fillRect(-52, -14, 104, 28); c.globalAlpha = 0.25; c.fillStyle = "#fff"; c.fillRect(-52, -14, 104, 5); c.restore();
    }
  });

  /* ───────────── Documental: el dato se muestra en su papel y la cámara lo recorre ───────────── */
  E.registrar("documental", {
    pintar: function (k, c) {
      var t = k.t, ac = k.firme(k.ac("#d42a1e")), amar = k.op.acento ? k.claro(k.op.acento) : "#ffe14d";
      if (t < 2.5) {
        k.cuadro({ zoom: 1.06 + t * 0.03, fy: 0.27, sat: 0.55, contraste: 1.12, brillo: 1, tinte: [1.04, 1, 0.92] });
        var s = c.createLinearGradient(0, 430, 0, 960); s.addColorStop(0, "rgba(10,8,6,0)"); s.addColorStop(1, "rgba(10,8,6,.92)"); c.fillStyle = s; c.fillRect(0, 430, 540, 530);
        var a = k.acomodar(k.frase("¿Por qué tu teclado dice QWERTY?"), 700, "Archivo Narrow", 66, 440, 4); k.letra(700, "Archivo Narrow", a.tam); c.fillStyle = "#fff";
        a.renglones.forEach(function (r, j) { var e = k.sal(k.va(0.2 + j * 0.13, 0.5)), y = 764 - (a.renglones.length - 1 - j) * a.tam * 1.02; c.save(); c.beginPath(); c.rect(0, y - a.tam, 540, a.tam * 1.24); c.clip(); c.fillText(r, 40, y + (1 - e) * a.tam * 1.2); c.restore(); });
        k.grano(0.2); return;
      }
      if (t < 6.5) {
        /* la patente: hoja grande y una cámara que baja del número a las teclas */
        var d = k.guardada("patente", 900, 1500, function (x, w, h) {
          x.drawImage(k.papel("#e7d9b8", "patente"), 0, 0, w, h); var v = x.createRadialGradient(w / 2, h / 2, 300, w / 2, h / 2, 980); v.addColorStop(0, "rgba(120,80,30,0)"); v.addColorStop(1, "rgba(90,55,20,.55)"); x.fillStyle = v; x.fillRect(0, 0, w, h);
          var tx = function (s, y, f, al) { x.font = f; x.textAlign = al || "center"; x.fillStyle = "#2a2118"; x.fillText(s, al === "left" ? 90 : w / 2, y); };
          tx("UNITED STATES PATENT OFFICE.", 130, "700 40px 'Old Standard TT', serif"); x.fillStyle = "#2a2118"; x.fillRect(330, 156, 240, 2); tx("C. LATHAM SHOLES, OF MILWAUKEE, WISCONSIN.", 204, "400 25px 'Old Standard TT', serif"); tx("IMPROVEMENT IN TYPE-WRITING MACHINES.", 262, "700 30px 'Old Standard TT', serif");
          tx("No. 207,559. Patented August 27, 1878.", 334, "italic 400 35px 'Old Standard TT', serif");
          for (var i = 0; i < 9; i++) for (var j = 0; j < 2; j++) { var y = 400 + i * 25, X = 90 + j * 370, l = 350 * (i === 8 ? 0.6 : 1), p = X; while (p < X + l - 10) { var an = 14 + k.azar(i * 7 + j * 31 + p) * 46; an = Math.min(an, X + l - p); x.fillStyle = "rgba(42,33,24,.62)"; x.fillRect(p, y, an, 6.500 + k.azar(p) * 3); p += an + 8; } }
          /* teclas redondas, dibujadas a línea como en la lámina */
          x.strokeStyle = "#2a2118"; x.lineWidth = 3; x.strokeRect(80, 690, 740, 620);
          [["2 3 4 5 6 7 8 9", 0], ["Q W E R T Y U I O P", 0], ["A S D F G H J K L M", 18], ["Z C X V B N", 60]].forEach(function (f, r) { f[0].split(" ").forEach(function (L, q) { var X = 142 + f[1] + q * 67, Y = 800 + r * 124; x.lineWidth = 3; x.fillStyle = "#efe4c8"; x.beginPath(); x.arc(X, Y, 29, 0, TAU); x.fill(); x.stroke(); x.lineWidth = 1.3; x.beginPath(); x.arc(X, Y, 23, 0, TAU); x.stroke(); for (var g = 0; g < 5; g++) { x.beginPath(); x.arc(X, Y + 3 + g * 2.2, 30 + g, 0.5, 1.5); x.stroke(); } x.font = "700 27px 'Old Standard TT', serif"; x.fillStyle = "#2a2118"; x.textAlign = "center"; x.fillText(L, X, Y + 9); }); });
          tx("Fig. 3.", 1268, "italic 400 30px 'Old Standard TT', serif");
        });
        c.fillStyle = "#15100b"; c.fillRect(0, 0, 540, 960); var u = k.ambos(k.va(4.05, 0.95)), z = k.lerp(0.62, 0.92, u) + (t - 2.5) * 0.012, px = k.lerp(450, 318, u), py = k.lerp(300, 905, u), en = k.sal(k.va(2.5, 0.5));
        c.save(); c.translate(270, 400 + (1 - en) * 700); c.rotate(-0.035 + u * 0.05); c.scale(z, z); c.translate(-px, -py); k.sombra("rgba(0,0,0,.6)", 40, 14); c.drawImage(d, 0, 0); k.sombra();
        c.globalCompositeOperation = "multiply"; c.fillStyle = amar; var h = k.ambos(k.va(3.1, 0.7)); c.beginPath(); c.moveTo(206, 304); c.lineTo(206 + 486 * h, 301); c.lineTo(208 + 486 * h, 346); c.lineTo(207, 348); c.fill(); c.globalCompositeOperation = "source-over";
        var r = k.ambos(k.va(5.0, 0.75)); if (r > 0) { c.strokeStyle = ac; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.ellipse(310, 924, 222, 54, -0.03, -2.6, -2.6 + TAU * 1.04 * r); c.stroke(); } c.restore();
        var ec = k.sal(k.va(2.9, 0.5)); k.sombraDe({ cx: 408, base: 1010 + (1 - ec) * 400, ancho: 470, silueta: "#000000" }, 0.4); k.recorte({ cx: 396, base: 1000 + (1 - ec) * 400, ancho: 470, sat: 0, contraste: 1.2, brillo: 1.12, borde: 7, colorBorde: "#f7f0df" });
        var es = k.sal(k.va(3.2, 0.4)); k.letra(700, "Archivo Narrow", 60); c.fillStyle = "#fff"; var w1 = c.measureText("1878").width; c.save(); c.translate((1 - es) * -260, 0); c.fillStyle = ac; c.fillRect(0, 700, w1 + 66, 80); c.fillStyle = "#fff"; c.fillText("1878", 40, 761); c.restore();
        k.grano(0.24); return;
      }
      /* cierre: línea de tiempo por detrás y la persona de vuelta en color */
      c.drawImage(k.papel("#e7d9b8", "patente"), 0, 0); var e3 = k.ambos(k.va(6.6, 1.2)); c.strokeStyle = ac; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(56, 330); c.lineTo(56 + 428 * e3, 330); c.stroke(); [["1878", 56, 0], ["Hoy", 484, 1]].forEach(function (p, i) { var e4 = k.rebote(k.va(6.6 + i * 1.05, 0.35)); if (e4 <= 0) return; c.fillStyle = ac; c.beginPath(); c.arc(p[1], 330, 13 * e4, 0, TAU); c.fill(); k.letra(700, "Archivo Narrow", 54); c.fillStyle = "#1d150d"; c.textAlign = p[2] ? "right" : "left"; c.globalAlpha = k.clamp(e4); c.fillText(p[0], p[1] + (p[2] ? 14 : -14), 292); c.globalAlpha = 1; });
      k.sombraDe({ cx: 288, base: 1012, ancho: 700, silueta: "#1d0f04" }, 0.35); k.recorte({ cx: 270, base: 1000, ancho: 700, contraste: 1.08, brillo: 1.08, borde: 7, colorBorde: "#f7f0df" });
      var b = k.acomodar("Y ese orden sigue en tu celular", 700, "Archivo Narrow", 50, 430, 2); k.letra(700, "Archivo Narrow", b.tam); c.textAlign = "left"; b.renglones.forEach(function (r, j) { var e5 = k.sal(k.va(7.1 + j * 0.15, 0.35)), w = c.measureText(r).width; c.fillStyle = "#1d150d"; c.fillRect(0, 684 + j * 64, (w + 62) * e5, 66); if (e5 > 0.5) { c.globalAlpha = (e5 - 0.5) * 2; c.fillStyle = "#fff"; c.fillText(r, 38, 733 + j * 64); c.globalAlpha = 1; } });
      k.grano(0.2);
    }
  });

  /* ───────────── Cuaderno: el fondo pierde el color y encima se dibuja a mano ───────────── */
  E.registrar("cuaderno", {
    pintar: function (k, c) {
      var t = k.t, q = Math.floor(t * 7), ac = k.claro(k.ac("#ffd84a"));
      /* pared en gris y la persona a color, con aire a los costados para dibujar */
      var g = c.createRadialGradient(200, 260, 40, 270, 480, 760); g.addColorStop(0, "#8d9290"); g.addColorStop(1, "#4b504e"); c.fillStyle = g; c.fillRect(0, 0, 540, 960);
      var an = 664 + 16 * k.suave(t / 9); k.sombraDe({ cx: 288, base: 996, ancho: an, silueta: "#000000" }, 0.3); k.recorte({ cx: 270, base: 982, ancho: an, sat: 1.12, contraste: 1.06, brillo: 0.98 }); k.grano(0.12, 1);
      /* trazo a mano: tiembla cada séptimo de segundo y se dibuja de a poco */
      var mano = function (pts, k1, ancho, color) { if (k1 <= 0) return; var L = [0], i; for (i = 1; i < pts.length; i++) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); var fin = L[L.length - 1] * k1; c.strokeStyle = color || "#fff"; c.lineWidth = ancho || 5.500; c.lineCap = c.lineJoin = "round"; c.beginPath(); for (i = 0; i < pts.length; i++) { var x = pts[i][0], y = pts[i][1]; if (L[i] > fin) { var f = (fin - L[i - 1]) / (L[i] - L[i - 1]); x = k.lerp(pts[i - 1][0], x, f); y = k.lerp(pts[i - 1][1], y, f); } x += (k.azar(i * 3.1 + q) - 0.5) * 1.8; y += (k.azar(i * 5.7 + q) - 0.5) * 1.8; i ? c.lineTo(x, y) : c.moveTo(x, y); if (L[i] > fin) break; } c.stroke(); };
      var curva = function (fn, n) { var r = []; for (var i = 0; i <= n; i++) r.push(fn(i / n)); return r; };
      k.sombra("rgba(0,0,0,.45)", 9, 2);
      var escribe = function (s, x, y, tam, desde, color, giro) { var n = Math.ceil(k.va(desde, Math.min(0.9, s.length * 0.045)) * s.length); if (!n) return; c.save(); c.translate(x, y); c.rotate(giro || 0); k.letra(700, "Caveat", tam); c.fillStyle = color || "#fff"; c.textAlign = "left"; c.fillText(s.slice(0, n), 0, 0); c.restore(); };
      /* título con subrayado doble */
      var a = k.acomodar(k.frase("Tres cosas antes de dormir"), 700, "Caveat", 74, 450, 2);
      a.renglones.forEach(function (r, j) { escribe(r, 44, 208 + j * a.tam * 0.92, a.tam, 0.2 + j * 0.4, "#fff", -0.02); });
      k.letra(700, "Caveat", a.tam); var uy = 224 + (a.renglones.length - 1) * a.tam * 0.92, uw = c.measureText(a.renglones[a.renglones.length - 1]).width;
      mano(curva(function (u) { return [44 + uw * u, uy + Math.sin(u * 5) * 3 - u * 6]; }, 16), k.ambos(k.va(1.0, 0.4)), 6, ac);
      /* 1. café tachado */
      var o1 = k.va(2.2, 0.7), X = 84, Y = 420; mano([[X - 34, Y - 22], [X - 28, Y + 26], [X - 12, Y + 36], [X + 14, Y + 36], [X + 28, Y + 26], [X + 34, Y - 22], [X - 34, Y - 22]], o1, 5.500); mano(curva(function (u) { return [X + 33 + Math.sin(u * Math.PI) * 25, Y - 12 + u * 30]; }, 10), k.va(2.6, 0.3), 5); [-14, 10].forEach(function (d, i) { mano(curva(function (u) { return [X + d + Math.sin(u * 7) * 5, Y - 34 - u * 30]; }, 10), k.va(2.7 + i * 0.1, 0.3), 4); });
      mano([[X - 50, Y + 48], [X + 56, Y - 62]], k.va(3.05, 0.22), 9, ac); escribe("sin café", 34, 500, 38, 3.1, "#fff", -0.04);
      /* 2. libro */
      var o2 = k.va(4.3, 0.7); X = 456; Y = 358; mano([[X, Y + 30], [X - 44, Y + 20], [X - 44, Y - 34], [X, Y - 24], [X + 44, Y - 34], [X + 44, Y + 20], [X, Y + 30], [X, Y - 24]], o2, 5.500); [0, 1, 2].forEach(function (i) { mano([[X - 34, Y - 16 + i * 13], [X - 10, Y - 10 + i * 13]], k.va(4.8 + i * 0.06, 0.15), 3.500); mano([[X + 10, Y - 10 + i * 13], [X + 34, Y - 16 + i * 13]], k.va(4.9 + i * 0.06, 0.15), 3.500); }); escribe("diez páginas", 378, 432, 36, 5.0, "#fff", 0.03);
      /* 3. celular apagado, del mismo lado */
      X = 458; Y = 498; mano([[X - 20, Y - 38], [X + 20, Y - 38], [X + 24, Y - 34], [X + 24, Y + 34], [X + 20, Y + 38], [X - 20, Y + 38], [X - 24, Y + 34], [X - 24, Y - 34], [X - 20, Y - 38]], k.va(6.3, 0.5), 5.500); mano([[X - 7, Y + 27], [X + 7, Y + 27]], k.va(6.7, 0.1), 4); mano([[X - 13, Y - 4], [X - 1, Y + 9], [X + 40, Y - 44]], k.ambos(k.va(7.0, 0.3)), 8, ac); escribe("celular lejos", 382, 572, 38, 6.8, "#fff", -0.03);
      k.sombra();
    }
  });

  /* ───────────── Impresión: la persona en trama de puntos sobre color pleno ───────────── */
  E.registrar("impresion", {
    fps: 12,
    pintar: function (k, c) {
      var t = k.t, B = 1.5, i = Math.floor(t / B + 1e-3) % 5, q = (t % B) / B, ac = k.ac("#ffcf0d"), fondos = [ac, "#f2a7c3", "#58c4b4", ac, "#ff6b3d"], f = fondos[i], tinta = "#141210", golpe = 1 - k.sal(q * 4);
      c.drawImage(k.papel("#f4efe3", "imp"), 0, 0); c.globalCompositeOperation = "multiply"; c.fillStyle = f; c.fillRect(14, 14, 512, 932); c.globalCompositeOperation = "source-over";
      var P = [[270, 760, 0], [330, 1000, 0.03], [210, 900, -0.03], [288, 1090, 0.02], [270, 800, 0]][i];
      if (i === 4) { for (var j = 0; j < 2; j++) { c.save(); c.beginPath(); c.rect(14, 14, 512, 932); c.clip(); k.recorte({ cx: 96 + j * 348, base: 800, ancho: 440, sat: 0, contraste: 1.16, brillo: 1.3, trama: 5.4, tinta: tinta, papel: "#f7f2e6" }); c.restore(); } }
      /* bloque de color corrido: se nota que las tintas no calzan */
      c.save(); c.beginPath(); c.rect(14, 14, 512, 932); c.clip(); c.translate(P[0], 960); c.rotate(P[2]);
      c.save(); c.globalCompositeOperation = "multiply"; k.recorte({ cx: -13, base: 40 + golpe * 60, ancho: P[1], silueta: ["#ff6b3d", "#ffcf0d", "#f2a7c3", "#58c4b4", "#ffcf0d"][i] }); c.restore();
      k.recorte({ cx: 0, base: 32 + golpe * 60, ancho: P[1], sat: 0, contraste: 1.16, brillo: 1.3, trama: 5.4, tinta: tinta, papel: "#f7f2e6" }); c.restore();
      /* carteles de tipo pesado, cortados y girados */
      var ws = k.frase("Menos reuniones, más trabajo terminado").toUpperCase().split(/\s+/).map(k.limpia), por = Math.max(1, Math.ceil(ws.length / 5)), g = ws.slice(i * por, i * por + por); if (!g.length) g = ws.slice(-por);
      var a = k.acomodar(g.join(" "), 400, "Archivo Black", 88, 420, 3); k.letra(400, "Archivo Black", a.tam); a.renglones.forEach(function (r, j) { var w = c.measureText(r).width, e = k.sal(k.clamp(q * 5 - j * 0.4)); c.save(); c.translate(262, 656 + j * a.tam * 1.12 - (a.renglones.length - 1) * a.tam * 0.5); c.rotate([-0.045, 0.03, -0.03, 0.04, -0.02][i]); c.fillStyle = tinta; c.fillRect(-w / 2 - 20, -a.tam * 0.88, (w + 40) * e, a.tam * 1.16); c.beginPath(); c.rect(-w / 2 - 20, -a.tam, (w + 40) * e, a.tam * 1.5); c.clip(); c.fillStyle = "#f7f2e6"; c.textAlign = "center"; c.fillText(r, 0, 0); c.restore(); });
      /* desgaste de tinta */
      c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = 0.2; for (var m = 0; m < 70; m++) { c.fillStyle = "#f4efe3"; c.fillRect(k.azar(m + i * 80) * 540, k.azar(m * 3 + i * 80) * 960, 1 + k.azar(m) * 3, 1 + k.azar(m + 4) * 3); } c.restore();
    }
  });

  /* ───────────── Cine: barras, color parejo, grano y silencio entre frases ───────────── */
  E.registrar("cine", {
    pintar: function (k, c) {
      var t = k.t, ap = (t >= 3 && t < 5) || (t >= 6.4 && t < 8.8);
      if (ap) { var d = t < 5 ? 3 : 6.4; k.apoyo({ y: 118, h: 724, zoom: 1.06 + (t - d) * 0.03, fy: d === 3 ? 0.4 : 0.82 }); }
      else { var z = k.tramo([[0, 1.12], [5, 1.34]]); k.cuadro({ y: 118, h: 724, zoom: z.v + (t - z.desde) * 0.022, fx: z.i ? 0.52 : 0.5, fy: 0.27, sat: 0.78, contraste: 1.12, brillo: 1.02, tinte: [1.05, 0.99, 0.9] }); }
      /* sombras hacia el verde azulado, luces hacia el ámbar */
      c.save(); c.globalCompositeOperation = "soft-light"; var g = c.createLinearGradient(0, 118, 0, 842); g.addColorStop(0, "rgba(255,170,90,.34)"); g.addColorStop(1, "rgba(14,70,84,.6)"); c.fillStyle = g; c.fillRect(0, 118, 540, 724); c.restore();
      var v = c.createRadialGradient(270, 440, 220, 270, 480, 620); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.62)"); c.fillStyle = v; c.fillRect(0, 118, 540, 724);
      /* quemado de película justo en el cambio de toma */
      [3, 5, 6.4].forEach(function (s, i) { var f = 1 - Math.abs(t - s) / 0.26; if (f <= 0) return; c.save(); c.globalCompositeOperation = "screen"; c.globalAlpha = k.suave(f); var x = 120 + i * 130, q = c.createRadialGradient(x, 300, 10, x, 380, 560); q.addColorStop(0, "#fff3d0"); q.addColorStop(0.3, "#ff9a3c"); q.addColorStop(0.7, "rgba(150,30,8,.7)"); q.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = q; c.fillRect(0, 118, 540, 724); c.restore(); });
      k.grano(0.34, 1.1);
      c.fillStyle = "#000"; c.fillRect(0, 0, 540, 118); c.fillRect(0, 842, 540, 118);
      var fr = k.propia() ? [[0.6, 4.4, k.frase("")]] : [[0.5, 2.6, "Trabajé diez años apurada."], [3.3, 5.9, "Un día paré a mirar la hora."], [6.6, 8.8, "Y me fui a ver el mar."]];
      var pie = c.createLinearGradient(0, 640, 0, 842); pie.addColorStop(0, "rgba(0,0,0,0)"); pie.addColorStop(1, "rgba(0,0,0,.82)"); c.fillStyle = pie; c.fillRect(0, 640, 540, 202);
      fr.forEach(function (f) { var o = k.entre(f[0], f[1], 0.4, 0.4); if (o <= 0) return; var a = k.acomodar(f[2], "italic 500", "EB Garamond", 38, 450, 2); k.letra("italic 500", "EB Garamond", a.tam); c.textAlign = "center"; c.globalAlpha = k.suave(o); k.sombra("rgba(0,0,0,.8)", 8, 1); c.fillStyle = k.op.acento ? k.claro(k.op.acento) : "#fbf3df"; a.renglones.forEach(function (r, j) { c.fillText(r, 270, 780 + (j - a.renglones.length + 1) * a.tam * 1.15); }); k.sombra(); c.globalAlpha = 1; });
      var en = 1 - k.va(0, 0.6); if (en > 0) { c.fillStyle = "rgba(0,0,0," + en + ")"; c.fillRect(0, 0, 540, 960); }
    }
  });
})(window.MybEdicion);
