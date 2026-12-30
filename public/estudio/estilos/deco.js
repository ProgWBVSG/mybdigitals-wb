/* Art déco dorado · ¿Cómo sube un ascensor? */
(function () {
  var T = MybMotor.T, FN = "Limelight", FL = "Poiret One", PI = Math.PI;

  /* la "¿" es la "?" de la misma letra girada media vuelta, con el punto a la altura de la x */
  function letraAbre(q, l, x, y, aw) {
    if (l !== "\u00bf") { q.fillText(l, x, y); return; }
    q.save(); q.textAlign = "left"; var m = q.measureText("?"), mx = q.measureText("x"), izq = -m.actualBoundingBoxLeft, der = m.actualBoundingBoxRight; q.translate(x + aw / 2 + (izq + der) / 2, y - mx.actualBoundingBoxAscent + m.actualBoundingBoxDescent); q.rotate(PI); q.fillText("?", 0, 0); q.restore();
  }
  function frase(k, txt, o) { return T.frase(k, txt, txt.indexOf("\u00bf") < 0 ? o : Object.assign({ letra: function (q, l, x, y, i, tam, aw) { letraAbre(q, l, x, y, aw); } }, o)); }

  MybMotor.registrar("deco", {
    fuentes: [FN, FL],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, t = e.t, W = e.W, H = e.H, base = T.aHex(e.ac("#d8a93f")), LUZ = T.mezcla(base, "#fff6dc", 0.72), MED = base, SOM = T.mezcla(base, "#1a1004", 0.52), LACA = "#0d0c0f";
      var d1 = e.desde(1), d2 = e.desde(2), d3 = e.desde(3);
      /* laca negra con reflejo profundo */
      e.capa("laca", function (k) {
        k.fillStyle = T.rad(k, W / 2, H * 0.42, 0, Math.hypot(W, H) * 0.6, ["#241c14", "#131014", "#08080a"]); k.fillRect(0, 0, W, H);
        for (var i = 0; i < 500; i++) { k.fillStyle = "rgba(255,230,170," + (0.02 + T.azar(i) * 0.05) + ")"; k.fillRect(T.azar(i * 2) * W, T.azar(i * 2 + 1) * H, 2, 2); }
      });
      /* todo el oro va a una tela y después recibe el brillo de una sola luz */
      var n = T.tela("deco-oro", W * e.px, H * e.px), k = n.getContext("2d"); k.scale(e.px, e.px); k.lineCap = "butt"; k.lineJoin = "miter";
      function L(p, g, col) { T.L(k, p, col || MED, g || 3); }
      function caja(x, y, w, h, g, col) { T.S(k, T.R(x, y, w, h), col || MED, g || 3); }
      function hueco(f) { k.save(); k.globalCompositeOperation = "destination-out"; T.F(k, f, "#000"); k.restore(); }
      function abanico(x, y, r0, r1, a0, a1, m, col, f) { for (var i = 0; i < m; i++) { var a = T.lerp(a0, a1, (i + 0.5) / m), w = (a1 - a0) / m * (f || 0.28); T.F(k, T.P([x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0, x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1, x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1, x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0]), col); } }
      function marco() {
        var y0 = V ? 130 : 24, y1 = V ? 1400 : H - 24, m = V ? 34 : 26; caja(m, y0, W - 2 * m, y1 - y0, 5); caja(m + 13, y0 + 13, W - 2 * m - 26, y1 - y0 - 26, 2);
        [[m, y0, 1, 1], [W - m, y0, -1, 1], [m, y1, 1, -1], [W - m, y1, -1, -1]].forEach(function (q) { k.save(); k.translate(q[0], q[1]); k.scale(q[2], q[3]); hueco(T.R(-6, -6, 84, 84)); for (var i = 0; i < 4; i++) { k.beginPath(); k.arc(0, 0, 26 + i * 17, 0, PI / 2); k.strokeStyle = i % 2 ? SOM : MED; k.lineWidth = i === 3 ? 5 : 3; k.stroke(); } abanico(0, 0, 0, 24, 0, PI / 2, 4, LUZ, 0.3); L([-2, 0, 78, 0], 5); L([0, -2, 0, 78], 5); k.restore(); });
      }
      function rueda(x, y, r, giro) {
        hueco(T.C(x, y, r)); T.S(k, T.C(x, y, r), LUZ, r * 0.1); T.S(k, T.C(x, y, r * 0.86), SOM, r * 0.07); T.S(k, T.C(x, y, r * 0.74), MED, r * 0.05);
        for (var i = 0; i < 8; i++) { var a = giro + i * PI / 4; T.F(k, T.P([x + Math.cos(a - 0.3) * r * 0.2, y + Math.sin(a - 0.3) * r * 0.2, x + Math.cos(a - 0.075) * r * 0.74, y + Math.sin(a - 0.075) * r * 0.74, x + Math.cos(a + 0.075) * r * 0.74, y + Math.sin(a + 0.075) * r * 0.74, x + Math.cos(a + 0.3) * r * 0.2, y + Math.sin(a + 0.3) * r * 0.2]), i % 2 ? MED : LUZ); }
        T.F(k, T.C(x, y, r * 0.25), LUZ); T.S(k, T.C(x, y, r * 0.25), SOM, r * 0.05); T.F(k, T.C(x, y, r * 0.09), LACA);
      }
      function persona(x, y, h, tipo) { /* figurín de la época */
        var u = h / 100; k.save(); k.translate(x, y); k.scale(u, u);
        if (tipo) { T.F(k, function (q) { q.moveTo(-9, -72); q.lineTo(9, -72); q.lineTo(13, -40); q.lineTo(22, -14); q.lineTo(-20, -14); q.lineTo(-12, -42); q.closePath(); }, LUZ); L([-5, -14, -6, 0], 4, MED); L([6, -14, 7, 0], 4, MED); for (var i = 0; i < 4; i++) L([-13 + i * 8, -18, -7 + i * 4, -42], 1.6, SOM); T.F(k, T.C(0, -82, 8), MED); T.F(k, function (q) { q.moveTo(-11, -80); q.bezierCurveTo(-12, -98, 11, -98, 11, -80); q.lineTo(14, -78); q.lineTo(-11, -78); }, LUZ); }
        else { T.F(k, T.P([-13, -72, 13, -72, 15, -34, 10, 0, 2, 0, 0, -32, -2, 0, -10, 0, -15, -34]), MED); T.F(k, T.P([-4, -72, 4, -72, 0, -48]), LUZ); T.F(k, T.C(0, -82, 8), LUZ); T.F(k, T.R(-15, -91, 30, 4), SOM); T.F(k, T.R(-9, -104, 18, 14, 2), SOM); L([15, -60, 19, -30], 4, MED); }
        k.restore();
      }
      function cabina(x, y, w, h, gente) { /* y = piso */
        hueco(T.R(x - w / 2, y - h, w, h)); T.F(k, T.P([x - w * 0.5, y - h, x - w * 0.34, y - h - h * 0.1, x - w * 0.12, y - h - h * 0.1, x, y - h - h * 0.2, x + w * 0.12, y - h - h * 0.1, x + w * 0.34, y - h - h * 0.1, x + w * 0.5, y - h]), LUZ);
        T.F(k, T.R(x - w / 2, y - h, w, h), T.alfa(MED, 0.2)); k.save(); k.beginPath(); k.rect(x - w / 2, y - h, w, h); k.clip(); abanico(x, y, 0, h * 1.1, -PI + 0.24, -0.24, 9, T.alfa(SOM, 0.8), 0.3); k.restore(); T.F(k, T.R(x - w / 2, y - 7, w, 9), LUZ); caja(x - w / 2, y - h, w, h, w * 0.055, LUZ); caja(x - w / 2 + w * 0.08, y - h + w * 0.08, w * 0.84, h - w * 0.08, 2, MED);
        for (var i = 0; i < gente; i++) persona(x + (i - (gente - 1) / 2) * w * 0.27, y - 8, h * 0.66, i % 2);
      }
      function pesa(x, y, w, h, m) { /* lingotes apilados */
        hueco(T.R(x - w / 2, y - h, w, h)); caja(x - w / 2, y - h, w, h, 4, LUZ); m = m || 5; for (var i = 0; i < m; i++) { var hh = (h - 14) / m; T.F(k, T.R(x - w / 2 + 8, y - h + 8 + i * hh, w - 16, hh - 5), i % 2 ? MED : LUZ); L([x - w / 2 + 14, y - h + 12 + i * hh, x + w / 2 - 14, y - h + 12 + i * hh], 1.6, SOM); } T.F(k, T.P([x - w * 0.5, y - h, x, y - h - 18, x + w * 0.5, y - h]), MED);
      }
      function rotulo(txt, x, y, tam, al, kk) { if (kk <= 0) return; k.save(); k.globalAlpha = kk; T.texto(k, txt, x, y, tam, FL, LUZ, 400, al); k.lineWidth = tam * 0.028; k.strokeStyle = LUZ; k.strokeText(txt, x, y); k.restore(); }
      function flecha(x, y, dir, u, col) { for (var i = 0; i < 3; i++) { var a = 0.25 + 0.75 * T.clamp(Math.sin(t * 6 - i * 1.1) * 0.5 + 0.5); k.globalAlpha = a; T.F(k, T.P([x - 30 * u, y - dir * i * 24 * u, x, y - dir * (i * 24 * u + 24 * u), x + 30 * u, y - dir * i * 24 * u, x + 30 * u, y - dir * (i * 24 * u - 11 * u), x, y - dir * (i * 24 * u + 13 * u), x - 30 * u, y - dir * (i * 24 * u - 11 * u)]), col || LUZ); } k.globalAlpha = 1; }

      /* ── el edificio en corte. Mundo: eje en x = 0, vereda en y = 0 ── */
      var cx = W / 2, piso = V ? 1090 : Q ? 676 : 690, zoom0 = V ? 0.93 : Q ? 0.62 : 0.655;
      var z2 = T.suave((d2 - 0.05) / 0.9), z3 = T.suave((d3 - 0.05) / 1.0), s = T.lerp(zoom0, V ? 1.45 : Q ? 1.02 : 1.12, z2), foco = T.lerp(0, V ? 95 : 110, z2);
      s = T.lerp(s, V ? 1.3 : Q ? 0.9 : 0.95, z3); var suelo = T.lerp(piso + foco * s, (V ? 395 : Q ? 208 : 210) + 804 * s, z3);
      var ALTO = 700, viaje = 0.5 - 0.5 * Math.cos(T.clamp((d1 - 1.2) / 2.2) * PI * 0.55); if (d2 > 0) viaje = 0.5 - 0.5 * Math.cos((0.55 + d2 * 0.62) * PI); if (d3 > 0) viaje = T.lerp(0.5 - 0.5 * Math.cos((0.55 + 3.8 * 0.62) * PI), 0.5 + 0.05 * Math.sin(d3 * 1.7), z3);
      if (e.i > 0 || e.lt > 2.2) {
        k.save(); k.beginPath(); if (V) k.rect(48, 275, W - 96, 850); else k.rect(40, 118, W - 80, (Q ? 690 : 706) - 118); k.clip();
        /* rayos del cielo desde la corona */
        k.save(); k.globalAlpha = 0.34; abanico(cx, suelo - 820 * s, 120 * s, 1700, -PI, PI, 44, SOM, 0.22); k.restore();
        k.save(); k.translate(cx, suelo); k.scale(s, s);
        /* vecinos escalonados */
        [[-560, 330, 150], [-400, 230, 130], [430, 280, 140], [590, 390, 160], [-760, 210, 180], [780, 240, 190]].forEach(function (q, i) { for (var j = 0; j < 3; j++) { var w = q[2] * (1 - j * 0.26), h = q[1] * (0.6 + j * 0.2); hueco(T.R(q[0] - w / 2, -h, w, h)); caja(q[0] - w / 2, -h, w, h, 2.4, SOM); } for (j = 0; j < 5; j++) L([q[0] - q[2] * 0.2 + j * q[2] * 0.1, -q[1] * 0.96, q[0] - q[2] * 0.2 + j * q[2] * 0.1, 0], 1.6, SOM); });
        /* cuerpo */
        var CUERPO = [[-290, 0, -290, -300], [-235, -300, -235, -520], [-180, -520, -180, -740]]; var perfil = [-290, 0, -290, -310, -235, -310, -235, -530, -182, -530, -182, -748, -120, -748, -120, -800, 120, -800, 120, -748, 182, -748, 182, -530, 235, -530, 235, -310, 290, -310, 290, 0]; hueco(T.P(perfil)); T.F(k, T.P(perfil), "rgba(30,22,12,.92)"); T.S(k, T.P(perfil), LUZ, 7); 
        /* corona de abanicos y aguja */
        for (var i = 0; i < 3; i++) { k.beginPath(); k.arc(0, -800, 118 - i * 32, PI, 0); k.closePath(); k.save(); k.globalCompositeOperation = "destination-out"; k.fill(); k.restore(); k.strokeStyle = i ? MED : LUZ; k.lineWidth = 5; k.stroke(); } T.F(k, T.P([-9, -916, 9, -916, 0, -1060]), LUZ); if (d3 <= 0) abanico(0, -800, 60, 114, -PI, 0, 11, MED, 0.3);
        /* pisos y ventanas encendidas */
        for (i = 0; i < 7; i++) { var y = -i * 100 - 30, an = y > -300 ? 286 : y > -520 ? 231 : 176; [-1, 1].forEach(function (l) { L([l * 118, y, l * an, y], 4, MED); for (var j = 0; j < (an > 280 ? 4 : an > 200 ? 3 : 1); j++) { var on = T.azar(i * 11 + j * 3 + l) > 0.35; T.F(k, T.P([l * (138 + j * 40), y - 14, l * (138 + j * 40), y - 62, l * (150 + j * 40), y - 76, l * (162 + j * 40), y - 62, l * (162 + j * 40), y - 14]), on ? T.alfa(LUZ, 0.9) : T.alfa(SOM, 0.7)); } L([l * 118, y - 44, l * 104, y - 44], 5, SOM); }); }
        /* hueco del ascensor */
        hueco(T.R(-116, -742, 232, 742)); caja(-116, -742, 232, 742, 5, MED); L([0, -700, 0, -8], 2, SOM); [-100, -16, 16, 100].forEach(function (x) { L([x, -730, x, -6], 2, SOM); });
        var yc = T.lerp(-34, -560, viaje), yp = T.lerp(-560, -34, viaje) - 6, rp = 58, py = -800 - 4, ch = 122, giro = viaje * 526 / rp;
        if (d3 > 0) { abanico(0, py, 92, 92 + 560 * z3, -PI, 0, 15, T.alfa(MED, 0.75), 0.26); abanico(0, py, 92, 92 + 400 * z3, -PI + 0.105, -0.105, 14, T.alfa(LUZ, 0.9), 0.1); k.save(); k.globalCompositeOperation = "destination-out"; T.F(k, T.R(-900, py - 700, 1800, 698), T.rad(k, 0, py, 130, 520, ["rgba(0,0,0,0)", "rgba(0,0,0,.55)", "rgba(0,0,0,1)"])); k.restore(); }
        [[-rp, yc - ch * 1.2], [rp, yp - 118]].forEach(function (q) { L([q[0] - 2.6, py, q[0] - 2.6, q[1]], 2.6, LUZ); L([q[0] + 2.6, py, q[0] + 2.6, q[1]], 2.6, MED); });
        rueda(0, py, rp, giro); k.beginPath(); k.arc(0, py, rp + 1, PI, 0); k.strokeStyle = LUZ; k.lineWidth = 5; k.stroke();
        cabina(-rp, yc, 88, ch, d3 > 0 ? 3 : 2); pesa(rp, yp, 70, 104, d3 > 0 ? 5 : 5);
        L([-1000, 2, 1000, 2], 8, LUZ); k.restore();
        /* flechas a los lados del hueco */
        if (e.i === 2 && d2 > 0.8) { var baja = Math.sin((0.55 + d2 * 0.62) * PI) > 0 ? 1 : -1, fk = V ? 1.5 : Q ? 1 : 1.35, fx = (V ? 235 : 250) * (V ? 1.2 : 1.1); }
        k.restore();
      }
      /* indicador de media luna: la aguja sigue a la cabina */
      if (e.i === 2 && !Q) {
        var kd = T.suave((d2 - 0.5) / 0.5), lado = V ? 0 : 1; if (!V) [-1, 1].forEach(function (l) {
          var x = cx + l * 560, y = 470, r = 150 * kd; if (r < 2) return; hueco(T.R(x - 192, y - 182, 384, 372)); k.globalAlpha = kd; caja(x - 192, y - 182, 384, 372, 5, MED); caja(x - 181, y - 171, 362, 350, 2, SOM); k.globalAlpha = 1; k.beginPath(); k.arc(x, y, r, PI, 0); k.closePath(); k.strokeStyle = LUZ; k.lineWidth = 7; k.stroke(); T.S(k, function (q) { q.arc(x, y, r * 0.86, PI, 0); }, SOM, 3); for (var i = 0; i < 7; i++) { var a = PI + i / 6 * PI, rr = r * 0.72; T.F(k, T.C(x + Math.cos(a) * rr * 0.98, y + Math.sin(a) * rr * 0.94 - 12, 9), Math.abs((l < 0 ? viaje : 1 - viaje) * 6 - i) < 0.6 ? LUZ : SOM); }
          var g = PI + (l < 0 ? viaje : 1 - viaje) * (PI - 0.3) + 0.15; T.F(k, T.P([x + Math.cos(g + PI / 2) * 9, y - 10 + Math.sin(g + PI / 2) * 9, x + Math.cos(g) * r * 0.62, y - 10 + Math.sin(g) * r * 0.62, x - Math.cos(g + PI / 2) * 9, y - 10 - Math.sin(g + PI / 2) * 9]), LUZ); T.F(k, T.C(x, y - 10, 16), MED); rotulo(l < 0 ? "cabina" : "contrapeso", x, y + 38, 44, "center", kd); flecha(x, y + 118 + (((l < 0) === (Math.sin((0.55 + d2 * 0.62) * PI) > 0)) ? 28 : -10), (l < 0) === (Math.sin((0.55 + d2 * 0.62) * PI) > 0) ? 1 : -1, 0.95); });
      }
      if (e.i === 2 && (V || Q)) { var sube = Math.sin((0.55 + d2 * 0.62) * PI) > 0, kk = T.suave((d2 - 0.6) / 0.4), xx = V ? 302 : 296, yy = V ? 640 : 380; if (kk > 0) [-1, 1].forEach(function (l) { hueco(T.R(cx + l * xx - 94, yy - 80, 188, 210)); caja(cx + l * xx - 94, yy - 80, 188, 210, 4); rotulo(l < 0 ? "cabina" : "contrapeso", cx + l * xx, yy - 46, 32, "center", kk); flecha(cx + l * xx, yy + 60 + ((l < 0) === sube ? 24 : -24), (l < 0) === sube ? 1 : -1, 1.3); }); }
      if (e.i === 1) { var q1 = T.suave((d1 - 1.3) / 0.5), yb = suelo + T.lerp(-34, -560, viaje) * s - 60 * s, yq = suelo + T.lerp(-560, -34, viaje) * s - 60 * s, dx = (V ? 300 : Q ? 280 : 330); [[-1, yb, "cabina"], [1, yq, "contrapeso"]].forEach(function (q) { var x0 = cx + q[0] * 104 * s, x1 = cx + q[0] * dx, yl = T.clamp(q[1], V ? 400 : 200, piso - 50), am = q[0] < 0 ? 210 : V || Q ? 236 : 260; k.globalAlpha = q1; if (V || Q) { x1 = cx + q[0] * (V ? 300 : 300); } hueco(T.R(x1 - am / 2, yl - 34, am, 68)); caja(x1 - am / 2, yl - 34, am, 68, 4, LUZ); L([x0, yl, x1 - q[0] * am / 2, yl], 3, LUZ); T.F(k, T.C(x0, yl, 7), LUZ); k.globalAlpha = 1; rotulo(q[2], x1, yl, 44, "center", q1); }); }
      /* la diferencia de peso, en lingotes */
      if (e.i === 3) { var ang = V ? 288 : Q ? 304 : 520, by = V ? 1060 : Q ? 660 : 660, lw = V ? 172 : Q ? 160 : 230, lh = V ? 44 : Q ? 36 : 46, k3 = d3 - 0.9;
        [[-1, 6, "cabina y gente"], [1, 5, "contrapeso"]].forEach(function (q) { var x = cx + q[0] * ang; hueco(T.R(x - lw / 2 - 22, by - 6 * (lh + 6) - 40, lw + 44, 6 * (lh + 6) + 52)); for (var i = 0; i < 6; i++) { var kk = T.sal((k3 - i * 0.12) / 0.3), y = by - 50 - (i + 1) * (lh + 6) + (1 - kk) * -160; if (kk <= 0) continue; k.globalAlpha = kk; if (i < q[1]) { var dif = q[0] < 0 && i === 5 && k3 > 1.1; T.F(k, T.P([x - lw / 2 + 12, y, x + lw / 2 - 12, y, x + lw / 2, y + lh, x - lw / 2, y + lh]), dif ? LUZ : i % 2 ? MED : T.mezcla(MED, LUZ, 0.4)); L([x - lw / 2 + 22, y + 9, x + lw / 2 - 22, y + 9], 2, SOM); } else if (k3 > 1.1) { var pu = 0.6 + 0.4 * Math.sin(t * 6); k.setLineDash([12, 9]); k.globalAlpha = pu; T.S(k, T.P([x - lw / 2 + 12, y, x + lw / 2 - 12, y, x + lw / 2, y + lh, x - lw / 2, y + lh]), LUZ, 4); k.setLineDash([]); k.globalAlpha = 1; rotulo("el motor", x, y + lh / 2, lh * (V || Q ? 0.68 : 0.8), "center", T.clamp((k3 - 1.1) / 0.3)); } k.globalAlpha = 1; } L([x - lw / 2 - 14, by - 46, x + lw / 2 + 14, by - 46], 5, LUZ); rotulo(q[2], x, by - 14, V || Q ? 30 : 42, "center", T.clamp(k3 / 0.4)); });
      }

      /* ── puertas del palier: tapa del video, y se abren ── */
      var abre = T.suave((d1 - 0.05) / 0.95);
      if (e.i === 0 || abre < 1) {
        var py0 = V ? 700 : Q ? 420 : 430, py1 = V ? 1385 : H - 40, ancho = V ? 340 : Q ? 330 : 430, corr = abre * (W / 2 + 40), kp = e.i ? 1 : T.suave(e.kl(0, 0.7, 0)); 
        /* placa de laca que cubre el edificio mientras no se abre */
        [-1, 1].forEach(function (l) {
          k.save(); k.translate(cx + l * corr, 0); var x0 = l < 0 ? -W : 0; hueco(T.R(x0, 0, W, H)); k.beginPath(); k.rect(x0, 0, W, H); k.clip();
          k.globalAlpha = kp; abanico(0, py1, 60, 1700, -PI, 0, 34, T.alfa(SOM, 0.55), 0.3); k.save(); k.globalCompositeOperation = "destination-out"; k.translate(0, V ? 430 : Q ? 205 : 218); k.scale(1, V ? 0.62 : 0.42); T.F(k, T.C(0, 0, W * 0.62), T.rad(k, 0, 0, W * 0.2, W * 0.62, ["rgba(0,0,0,1)", "rgba(0,0,0,.95)", "rgba(0,0,0,0)"])); k.restore(); hueco(T.R(-ancho - 22, py0 - 22, ancho * 2 + 44, py1 - py0 + 60)); 
          for (var j = 0; j < 3; j++) { var d = j * 12; T.S(k, T.P([-ancho - 14 - d, py1, -ancho - 14 - d, py0 + 30 - d, -ancho + 40 - d, py0 - 14 - d, ancho - 40 + d, py0 - 14 - d, ancho + 14 + d, py0 + 30 - d, ancho + 14 + d, py1]), j === 1 ? SOM : MED, j === 1 ? 3 : 5); }
          k.save(); k.beginPath(); k.rect(-ancho, py0, ancho * 2, py1 - py0); k.clip(); T.F(k, T.R(-ancho, py0, ancho * 2, py1 - py0), T.alfa(SOM, 0.32)); var gy = py1 - (py1 - py0) * 0.08; abanico(0, gy, 74, 760, -PI, 0, 18, MED, 0.32); for (j = 0; j < 4; j++) { k.beginPath(); k.arc(0, gy, (py1 - py0) * (0.34 + j * 0.2), PI, 0); k.strokeStyle = j % 2 ? LUZ : LACA; k.lineWidth = j % 2 ? 5 : 16; k.stroke(); } hueco(T.C(0, gy, 74)); T.S(k, T.C(0, gy, 74), LUZ, 7); T.S(k, T.C(0, gy, 54), MED, 3); abanico(0, gy, 12, 48, -PI, PI, 12, LUZ, 0.24); k.restore();
          L([l * 4, py0, l * 4, py1], 5, LUZ); k.globalAlpha = 1; k.restore();
        });
      }
      marco();

      /* ── textos ── */
      var o;
      if (e.i === 0) {
        o = { x: cx, y: V ? 430 : Q ? 205 : 218, w: V ? 740 : Q ? 740 : 1300, h: V ? 330 : Q ? 260 : 270, max: V ? 124 : Q ? 104 : 142, fuente: FN, peso: 400, inter: 1.12, letra: function (q, l, x, y, i, tam, aw) { var kk = T.suave((e.lt - 0.15 - i * 0.03) / 0.35); if (kk <= 0) return; q.globalAlpha = kk; q.fillStyle = LUZ; letraAbre(q, l, x, y + (1 - kk) * 26, aw); q.globalAlpha = 1; } }; T.frase(k, e.titulo, o);
      } else {
        var fr = V ? { x: cx, y: 214, w: 700, h: 96, max: 46 } : { x: cx, y: 74, w: Q ? 640 : 1000, h: 52, max: 42 }; fr.fuente = FN; fr.peso = 400; fr.inter = 1.1; fr.color = LUZ; k.globalAlpha = T.clamp((d1 - 0.5) / 0.4); var b = T.frase(k, e.titulo, Object.assign({ sinDibujar: true }, fr)); hueco(T.R(b.x - 60, b.y - 4, b.w + 120, b.h + 8)); frase(k, e.titulo, fr); if (!V) [-1, 1].forEach(function (l) { var x = cx + l * (b.w / 2 + 36), x2 = cx + l * (Q ? 372 : 700); if (Math.abs(x2 - cx) > Math.abs(x - cx) + 20) { L([x, 74, x2, 74], 3); } T.F(k, T.P([x, 62, x + 12, 74, x, 86, x - 12, 74]), LUZ); }); k.globalAlpha = 1;
        o = { x: cx, y: V ? 1262 : Q ? 782 : 786, w: V ? 740 : Q ? 720 : 1240, h: V ? 190 : Q ? 130 : 104, max: V ? 82 : Q ? 64 : 76, fuente: FN, peso: 400, inter: 1.14 }; b = T.frase(k, e.txt, Object.assign({ sinDibujar: true }, o)); var ks = T.suave(e.kl(e.i, 0.6, e.i === 1 ? 0.5 : 0.1)); hueco(T.R(54, b.y - 20, W - 108, b.h + 40));
        k.save(); k.beginPath(); k.rect(cx - W / 2 * ks, 0, W * ks, H); k.clip(); frase(k, e.txt, Object.assign({ color: LUZ }, o)); k.restore();
        var yl = b.y - (V || Q ? 22 : 16), al = (V ? 340 : Q ? 340 : 620) * ks; [-1, 1].forEach(function (l) { L([cx + l * 30, yl, cx + l * al, yl], 4); L([cx + l * 30, yl + 9, cx + l * al * 0.8, yl + 9], 2, SOM); if (!V && !Q) for (var j = 0; j < 3; j++) { var x = cx + l * (b.w / 2 + 50 + j * 24); if (Math.abs(x - cx) < 700) { k.beginPath(); k.moveTo(x, o.y - 24); k.lineTo(x + l * 20, o.y); k.lineTo(x, o.y + 24); k.strokeStyle = j % 2 ? SOM : MED; k.lineWidth = 5; k.stroke(); } } }); T.F(k, T.P([cx - 16, yl, cx, yl - 16, cx + 16, yl, cx, yl + 16]), LUZ);
      }
      /* luz que resbala por el oro + grano del metal */
      k.save(); k.globalCompositeOperation = "source-atop"; var g = k.createLinearGradient(0, 0, W * 0.5, H), f = (t * 0.09) % 1; [["rgba(60,36,6,.38)", 0], ["rgba(255,240,200,.30)", 0.16], ["rgba(70,42,8,.34)", 0.34], ["rgba(255,248,224,.42)", 0.5], ["rgba(60,36,6,.36)", 0.68], ["rgba(255,238,190,.26)", 0.84], ["rgba(60,36,6,.38)", 1]].forEach(function (q) { g.addColorStop(q[1], q[0]); }); k.translate(-f * W * 0.5, 0); k.fillStyle = g; k.fillRect(0, 0, W * 1.6, H); var bx = ((t * 0.32) % 1.6 - 0.3) * W; k.translate(f * W * 0.5, 0); k.fillStyle = T.lin(k, bx - 130, 0, bx + 130, 50, ["rgba(255,255,240,0)", "rgba(255,255,240,.55)", "rgba(255,255,240,0)"]); k.fillRect(0, 0, W, H); k.restore();
      c.save(); c.globalAlpha = 0.5; c.globalCompositeOperation = "lighter"; var m = T.tela("deco-halo", W / 16, H / 16), q = m.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(n, 0, 0, W / 16, H / 16); c.imageSmoothingQuality = "high"; c.drawImage(m, 0, 0, W, H); c.restore();
      c.drawImage(n, 0, 0, W, H);
    }
  });
})();
