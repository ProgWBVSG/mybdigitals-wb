/* Bauhaus · ¿Qué dice cada forma? */
(function () {
  var T = MybMotor.T, FN = "Jost", PAPEL = "#ece1c9", NEGRO = "#17150f", AZUL = "#2b57a5", AMARILLO = "#e2a325", PI = Math.PI;

  function papel(e) {
    e.capa("papel", function (k) {
      k.fillStyle = PAPEL; k.fillRect(0, 0, e.W, e.H);
      for (var i = 0; i < 26; i++) { var x = T.azar(i) * e.W, y = T.azar(i + 40) * e.H, r = 120 + T.azar(i + 9) * 260; k.fillStyle = T.rad(k, x, y, 0, r, [i % 2 ? "rgba(255,248,226,.32)" : "rgba(150,112,58,.10)", "rgba(200,170,110,0)"]); k.fillRect(0, 0, e.W, e.H); }
      for (i = 0; i < 1500; i++) { var a = T.azar(i + 3) * 6.3, l = 5 + T.azar(i + 7) * 16; x = T.azar(i * 2) * e.W; y = T.azar(i * 2 + 1) * e.H; T.L(k, [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], i % 3 ? "rgba(110,80,40,.13)" : "rgba(255,252,240,.4)", 1); }
      /* dobleces de la hoja guardada */
      [[e.W / 2, 0, e.W / 2, e.H], [0, e.H / 2, e.W, e.H / 2]].forEach(function (d) { T.L(k, d, "rgba(120,90,50,.20)", 2.2); T.L(k, [d[0] + 3, d[1] + 3, d[2] + 3, d[3] + 3], "rgba(255,250,235,.55)", 3); });
      var R = Math.hypot(e.W, e.H) / 2; k.fillStyle = T.rad(k, e.W / 2, e.H / 2, R * 0.55, R * 1.05, ["rgba(110,70,20,0)", "rgba(110,70,20,.26)"]); k.fillRect(0, 0, e.W, e.H);
    });
  }
  /* desgaste de piedra litográfica: lo opaco es donde la tinta no prendió */
  function piedra() {
    return T.hacer("bauhaus-piedra", 800, 800, function (k, w, h) {
      var d = k.createImageData(w, h), i = 0, red = [], m = 102; for (var q = 0; q < m * m; q++) { var a = (q % m) * 8, b = ((q / m) | 0) * 8; red.push(T.ruido(a * 0.013, b * 0.013) * 0.6 + T.ruido(a * 0.05 + 5, b * 0.05) * 0.4); }
      var Z = function (a, b) { return red[b * m + a]; };
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++, i += 4) {
        if (x % 8 === 0) { var za = Z(x >> 3, y >> 3), zb = Z((x >> 3) + 1, y >> 3), zc = Z(x >> 3, (y >> 3) + 1), zd = Z((x >> 3) + 1, (y >> 3) + 1), fy = (y % 8) / 8; za += (zc - za) * fy; zb += (zd - zb) * fy; }
        var g = T.azar(i * 0.731), z = za + (zb - za) * (x % 8) / 8;
        var v = (g > 0.95 - z * 0.2 ? 190 : 0) + (z > 0.62 && g > 0.6 ? 70 : 0) + g * 26; d.data[i + 3] = v;
      }
      k.putImageData(d, 0, 0);
    });
  }
  /* piezas: forma centrada en su punto de apoyo visual */
  var L = 300, FORMAS = {
    tri: T.P([-L / 2, L / 4, L / 2, L / 4, 0, -L / 4]), bar: T.R(-130, -17, 260, 34), cir: T.C(0, 0, 95), sem: function (k) { k.moveTo(-130, 0); k.arc(0, 0, 130, PI, 0); k.closePath(); }, cua: T.R(-45, -45, 90, 90), pun: T.C(0, 0, 30)
  };
  /* [forma, color, poses 0..3]; pose = [x, y, giro, escala x, escala y] en un cuadro de 800 × 800 */
  var AZ = AZUL, NE = NEGRO, AM = AMARILLO, PIEZAS = [
    ["sem", AM, [-150, 40, -PI / 2, 1.5, 1.5], [0, 27, 0, 1, 1], null, [0, 20, -PI / 2, 2.42, 2.42]],
    ["sem", AM, [130, 300, 0, 1.35, 1.35], [172, -206, PI, 0.52, 0.52], null, [0, 20, PI / 2, 2.42, 2.42]],
    ["cir", "R", [70, -60, 0, 2.45, 2.45], [-86, -222, 0, 0.88, 0.88], null, [-120, -50, 0, 1, 1]],
    ["tri", AZ, [-262, 262, 0, 0.9, 0.9], [0, 285, 0, 1, 1], null, [0, 74, 0, 0.62, 1.05]],
    ["tri", AZ, [-262, 127, PI, 0.9, 0.9], [0, 135, PI, 1, 1], null, [-188, -318, -0.52, 0.72, 0.95]],
    ["tri", AZ, [-330, 194, PI / 2, 0.9, 0.9], [-75, 210, PI / 2, 1, 1], null, [0, -356, 0, 0.72, 0.95]],
    ["tri", AZ, [-195, 194, -PI / 2, 0.9, 0.9], [75, 210, -PI / 2, 1, 1], null, [188, -318, 0.52, 0.72, 0.95]],
    ["bar", NE, [70, 262, 0, 2.3, 0.7], [0, 377, 0, 2.9, 1], null, [0, 208, 0, 1.0, 1.25]],
    ["bar", NE, [70, 300, 0, 2.3, 0.34], [0, 43, 0, 1.75, 0.95], null, [-122, -180, -0.12, 0.78, 0.9]],
    ["bar", NE, [330, -60, PI / 2, 2.3, 0.7], [0, -120, 0, 1.75, 0.95], null, [128, -186, 0.1, 0.78, 0.9]],
    ["bar", NE, [368, -60, PI / 2, 2.3, 0.34], [60, -239, 0, 0.46, 0.55], null, [0, 372, PI / 2, 0.42, 5]],
    ["cua", NE, [-300, -300, 0, 1.2, 1.2], [60, -184, 0, 1, 1], null, [126, -50, 0, 1.75, 1.75]],
    ["pun", NE, [70, -60, 0, 1.5, 1.5], [172, -236, 0, 1, 1], null, [-120, -50, 0, 1.25, 1.25]],
    ["pun", PAPEL, [70, -60, 0, 0.5, 0.5], [60, -184, 0, 0.6, 0.6], null, [126, -50, 0, 1.25, 1.25]]
  ];
  var ORDEN1 = [0.95, 1.95, 1.75, 0, 0, 0, 0, -1, 0.7, 1.25, 1.85, 1.55, 2.2, 1.6];
  /* el blanco salta de un lugar a otro y las flechas lo buscan */
  function blanco(t) { var P = [[140, -110], [-140, -60], [90, 130], [0, 0]], n = T.clamp(t / 0.95, 0, 2.999), i = Math.floor(n), k = T.suave((n - i) / 0.55), a = P[i], b = P[i + 1]; if (t < 0) return P[0]; return [T.lerp(a[0], b[0], k), T.lerp(a[1], b[1], k) - Math.sin(k * PI) * 60]; }
  var juntar = 1;
  function pose2(i, t) {
    var b = blanco(t), F = [[-300, 280], [310, 290], [-310, -290], [305, -300]];
    if (i === 0) return [b[0], b[1], -PI / 2, 0.95, 0.95]; if (i === 1) return [b[0], b[1], PI / 2, 0.95, 0.95]; if (i === 2) return [b[0], b[1], 0, 0.8, 0.8];
    if (i === 12) return [b[0], b[1], 0, 1.1, 1.1]; if (i === 13) return [b[0], b[1], 0, 0.45, 0.45];
    if (i >= 3 && i <= 10) {
      var n = (i - 3) % 4, f = [F[n][0] * juntar, F[n][1]], b2 = blanco(t - 0.1), a = Math.atan2(b2[1] - f[1], b2[0] - f[0]) + Math.sin(t * 5 + n) * 0.03, emp = Math.max(0, Math.sin(t * 6.6)) * 12, dx = Math.cos(a), dy = Math.sin(a);
      return i < 7 ? [f[0] + dx * (62 + emp), f[1] + dy * (62 + emp), a + PI / 2, 0.62, 0.98] : [f[0] - dx * (62 - emp), f[1] - dy * (62 - emp), a, 0.72, 1.4];
    }
    return [0, 352, 0, 0.8, 0.8];
  }
  function mezclar(a, b, k, arco) {
    var g = b[2] - a[2]; while (g > PI) g -= 2 * PI; while (g < -PI) g += 2 * PI;
    return [T.lerp(a[0], b[0], k), T.lerp(a[1], b[1], k) - Math.sin(k * PI) * arco, a[2] + g * k + (arco ? Math.sin(k * PI / 2) * 2 * PI * (arco > 60 ? 1 : 0) : 0), T.lerp(a[3], b[3], k), T.lerp(a[4], b[4], k)];
  }

  MybMotor.registrar("bauhaus", {
    fuentes: [FN],
    dibujar: function (c, e) {
      papel(e);
      juntar = e.vertical ? 0.8 : 1;
      var V = e.vertical, Q = e.cuadrado, rojo = e.ac("#d3352b"), H = !V && !Q;
      var esc = V ? 0.94 : Q ? 0.69 : 1.02, ox = H ? 1130 : V ? 486 : 470, oy = V ? 705 : Q ? 412 : 452;
      var n = T.tela("bauhaus-tinta", e.W * e.px, e.H * e.px), k = n.getContext("2d"); k.scale(e.px, e.px); k.lineJoin = "round"; k.lineCap = "butt";
      var lt = e.lt, golpe = e.i === 1 ? Math.max(0, 1 - Math.abs(lt - 0.5) / 0.16) : 0;

      /* la escuadra negra que sostiene la hoja */
      var kr = e.k(0, 0.8), esq = V ? [60, 130, 60, 1400] : Q ? [38, 30, 38, 860] : [70, 60, 70, 840];
      k.fillStyle = NEGRO; k.fillRect(esq[0] - 9, esq[1], 18, (esq[3] - esq[1]) * kr); k.fillRect(esq[0] - 9, esq[3] - 9, (H ? 520 : Q ? 824 : 780) * kr, 18);

      k.save(); k.translate(ox, oy + golpe * 9); k.scale(esc, esc);
      var cabeceo = e.i === 3 ? Math.sin((lt - 1.4) * 2.1) * 0.05 * T.clamp((lt - 1.4) / 0.6) : 0, guino = e.i === 3 && lt > 2.4 && lt < 2.62 ? 0.12 : 1;
      if (cabeceo) { k.translate(0, 380); k.rotate(cabeceo); k.translate(0, -380); }
      var vaiven = e.i === 1 ? Math.sin(lt * 4.2) * 0.02 * T.clamp((lt - 1.1) / 0.4) * (1 - T.clamp((lt - 2.7) / 0.9) * 0.7) : 0;
      PIEZAS.forEach(function (p, i) {
        var P0 = p[2], P1 = p[3], P3 = p[5], q;
        if (e.i === 0) { var a = T.rebote(e.kl(0, 0.6, 0.05 + i * 0.05)); q = P0.slice(); q[3] *= a; q[4] *= a; if (i < 2) q[2] += (1 - a) * 1.5; if (i === 2 || i > 11) { q[3] *= 1 + Math.sin(e.t * 3) * 0.012; q[4] = q[3]; } }
        else if (e.i === 1) {
          var ord = ORDEN1[i], sale = T.suave(lt / 0.28);
          if (ord < 0) q = mezclar(P0, P1, T.suave(lt / 0.35), 0);
          else {
            var cae = T.clamp((lt - 0.2 - ord) / 0.32), y = P1[1] - (1 - cae * cae) * 900, reb = lt - 0.52 - ord, bo = reb > 0 && reb < 0.5 ? Math.abs(Math.sin(reb * 12)) * 26 * (1 - reb * 2) : 0;
            if (i >= 3 && i <= 6) bo *= 0.25;
            if (lt < 0.2 + ord) { q = P0.slice(); q[1] -= sale * 1000 * (i % 2 ? 1 : -1); q[2] += sale; if (sale >= 1) return; }
            else { q = [P1[0], y - bo, P1[2], P1[3], P1[4]]; if (!(i >= 3 && i <= 6)) { var co = Math.cos(vaiven), si = Math.sin(vaiven), rx = q[0], ry = q[1] - 60; q[0] = rx * co - ry * si; q[1] = 60 + rx * si + ry * co; q[2] += vaiven; } if (golpe && i >= 3 && i <= 6) { q[4] *= 1 - golpe * 0.02; } }
          }
        } else if (e.i === 2) q = mezclar(P1, pose2(i, lt - 0.9), T.suave((lt - 0.05 - (i % 5) * 0.05) / 0.75), 70 + (i % 3) * 30);
        else { q = mezclar(pose2(i, e.pasos[2].dur - 0.9 + lt), P3, T.suave((lt - 0.1 - (i > 1 ? 0.25 + (i % 6) * 0.07 : 0)) / 0.8), i > 1 ? 90 : 0); if (i === 2 || i > 10) q[4] *= guino; if (i === 12 || i === 13) { var m = T.clamp((lt - 1.5) / 0.3) * Math.sin(lt * 1.9) * 16; q[0] += m; } }
        k.save(); k.translate(q[0], q[1]); k.rotate(q[2]); k.scale(q[3], q[4]); T.F(k, FORMAS[p[0]], p[1] === "R" ? rojo : p[1]); k.restore();
      });
      /* polvo del golpe */
      if (e.i === 1 && lt > 0.5 && lt < 1) for (var j = 0; j < 10; j++) { var u = (lt - 0.5) / 0.5, s = j % 2 ? 1 : -1; T.F(k, T.C(s * (170 + u * (60 + j * 18)), 350 - Math.sin(u * PI) * (12 + j * 5), 9 * (1 - u)), NEGRO); }
      k.restore();

      /* textos */
      k.letterSpacing = "-1px"; var x, w, o;
      if (e.i === 0) {
        o = { x: H ? 385 : Q ? 470 : 480, y: V ? 1250 : Q ? 760 : 450, w: H ? 540 : 780, h: H ? 620 : V ? 260 : 170, max: H ? 148 : V ? 124 : 104, fuente: FN, peso: 800, inter: 0.95, alinear: "left", color: NEGRO };
        x = T.frase(k, e.titulo, Object.assign({ sinDibujar: true }, o)); k.save(); k.beginPath(); k.rect(x.x - 10, x.y - 20, (o.w + 40) * T.suave(e.kl(0, 0.8, 0.15)), x.h + 40); k.clip(); T.frase(k, e.titulo, o); k.restore();
      } else {
        o = { x: H ? 385 : Q ? 470 : 475, y: V ? 190 : Q ? 68 : 118, w: H ? 540 : Q ? 780 : 770, h: V ? 110 : Q ? 56 : 116, max: H ? 48 : V ? 52 : 44, fuente: FN, peso: 600, inter: 1.02, alinear: "left", color: NEGRO }; T.frase(k, e.titulo, o);
        o = { x: H ? 385 : Q ? 470 : 470, y: V ? 1250 : Q ? 775 : 610, w: H ? 540 : 750, h: H ? 400 : V ? 230 : 140, max: H ? 116 : V ? 112 : 84, fuente: FN, peso: 800, inter: 0.96, alinear: "left", color: NEGRO };
        var ke = T.suave(e.kl(e.i, 0.6, 0.1)); x = T.frase(k, e.txt, Object.assign({ sinDibujar: true }, o));
        if (H) { o.y = 800 - x.h / 2; x.y = 800 - x.h; T.F(k, T.R(x.x, x.y - 34, 120 * ke, 20), rojo); }
        k.save(); k.beginPath(); k.rect(x.x - 10, x.y - 20, (o.w + 40) * ke, x.h + 40); k.clip(); T.frase(k, e.txt, o); k.restore();
      }
      k.letterSpacing = "0px";
      /* gastado de imprenta y pasada sobre el papel */
      k.save(); k.globalCompositeOperation = "destination-out"; k.fillStyle = k.createPattern(piedra(), "repeat"); k.fillRect(0, 0, e.W, e.H); k.restore();
      c.save(); c.globalCompositeOperation = "multiply"; c.drawImage(n, 0, 0, e.W, e.H); c.restore();
    }
  });
})();
