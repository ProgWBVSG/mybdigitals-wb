/* Baldosas infinitas · ¿Cómo sale un laberinto de una sola pieza? Baldosas esmaltadas de Truchet: dos cuartos de círculo que, giren como giren, siempre empalman. */
(function () {
  var T = MybMotor.T, FN = "Unbounded", CREMA = "#f2e9d8", AZ = "#1b2a4a", NA = "#e8562f", G = 0.17; /* G: medio ancho de la cinta, en lados de baldosa */

  /* esmalte: base, manchas suaves del horno, brillo y canto biselado */
  function esmalte(k, w, color, s) {
    k.fillStyle = color; k.fillRect(0, 0, w, w); var osc = T.brillo(color) < 0.4;
    for (var i = 0; i < 26; i++) { var x = T.azar(s + i) * w, y = T.azar(s + i + 0.5) * w, r = w * (0.08 + T.azar(s + i * 2) * 0.25); k.fillStyle = T.rad(k, x, y, 0, r, [i % 2 ? "rgba(255,255,255," + (osc ? 0.05 : 0.2) + ")" : "rgba(80,50,20," + (osc ? 0.14 : 0.055) + ")", "rgba(128,100,70,0)"]); k.fillRect(0, 0, w, w); }
    for (i = 0; i < 46; i++) { k.fillStyle = i % 3 ? "rgba(70,45,20,.13)" : "rgba(255,255,255,.25)"; k.beginPath(); k.arc(T.azar(s + i * 5) * w, T.azar(s + i * 5 + 2) * w, w * 0.0035 * (0.5 + T.azar(i)), 0, T.TAU); k.fill(); }
  }
  function canto(k, w) {
    var b = Math.max(1.5, w * 0.028); k.fillStyle = "rgba(255,255,255,.5)"; k.beginPath(); k.moveTo(0, 0); k.lineTo(w, 0); k.lineTo(w - b, b); k.lineTo(b, b); k.lineTo(b, w - b); k.lineTo(0, w); k.fill();
    k.fillStyle = "rgba(20,12,4,.34)"; k.beginPath(); k.moveTo(w, w); k.lineTo(0, w); k.lineTo(b, w - b); k.lineTo(w - b, w - b); k.lineTo(w - b, b); k.lineTo(w, 0); k.fill();
    k.save(); k.globalCompositeOperation = "source-over"; k.fillStyle = T.lin(k, 0, 0, w, w, ["rgba(255,255,255,.26)", "rgba(255,255,255,.03)", "rgba(255,255,255,0)", "rgba(20,10,0,.10)"]); k.fillRect(b, b, w - 2 * b, w - 2 * b); k.restore();
  }
  function lisa(px, s) { return T.hacer("truchet-lisa-" + s, px, px, function (k, w) { esmalte(k, w, AZ, s * 31 + 7); canto(k, w); }); }
  /* baldosa con sus dos curvas en las esquinas de arriba a la izquierda y abajo a la derecha; kp = cuánto del dibujo está pintado */
  function curvas(k, w, kp) {
    [[0, 0, 0], [w, w, Math.PI]].forEach(function (q, i) {
      var a = T.clamp(kp * 2 - i); if (a <= 0) return; k.lineCap = "butt"; k.beginPath(); k.arc(q[0], q[1], w / 2, q[2], q[2] + Math.PI / 2 * a); k.strokeStyle = AZ; k.lineWidth = w * G * 2; k.stroke();
      k.beginPath(); k.arc(q[0], q[1], w / 2, q[2], q[2] + Math.PI / 2 * a); k.strokeStyle = T.mezcla(AZ, CREMA, 0.86); k.lineWidth = w * 0.028; k.stroke();
      [-1, 1].forEach(function (l) { k.beginPath(); k.arc(q[0], q[1], w / 2 + l * w * (G + 0.05), q[2], q[2] + Math.PI / 2 * a); k.strokeStyle = "rgba(27,42,74,.55)"; k.lineWidth = w * 0.016; k.stroke(); });
    });
  }
  function baldosa(px, s) { return T.hacer("truchet-b-" + s, px, px, function (k, w) { esmalte(k, w, CREMA, s * 17 + 3); curvas(k, w, 1); canto(k, w); }); }

  /* grilla y caminos. o = 0: curvas en ↖ y ↘; o = 1: curvas en ↗ y ↙ */
  var memo = {};
  function giro(s, i, j) { return Math.floor(T.azar(s * 53 + i * 7.31 + j * 131.7) * 4); }
  function camino(o, cols, f0, f1, ci, cj, lado) {
    /* sigue la cinta desde la baldosa (ci, cj) entrando por lado: 0 arriba, 1 derecha, 2 abajo, 3 izquierda */
    var p = [], i = ci, j = cj, l = lado, n = 0;
    do {
      var or = o(i, j), sal = or === 0 ? [3, 2, 1, 0][l] : [1, 0, 3, 2][l]; p.push([i, j, l, sal]);
      if (sal === 0) j--; else if (sal === 1) i++; else if (sal === 2) j++; else i--;
      l = (sal + 2) % 4; if (i < 0 || j < f0 || i >= cols || j >= f1) return { p: p, cerrado: false };
    } while ((i !== ci || j !== cj || l !== lado) && ++n < 900);
    return { p: p, cerrado: true };
  }
  /* semilla y punto de partida elegidos por tener el camino cerrado más largo de cada formato: [semilla, columna, fila] */
  var MEJOR = { "16|1|7": [691, 7, 2], "9|3|12": [1149, 2, 4], "9|1|7": [2282, 4, 3] };
  function plano(cols, f0, f1) {
    var k = cols + "|" + f0 + "|" + f1, m = MEJOR[k] || [691, 4, f0 + 1]; if (memo[k]) return memo[k];
    return (memo[k] = { s: m[0], c: camino(function (a, b) { return giro(m[0], a, b) % 2; }, cols, f0, f1, m[1], m[2], 0) });
  }
  /* agrega al camino actual el cuarto de círculo de una baldosa */
  var LADO = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];
  function arco(k, x, y, w, a, b, h) {
    var es = { 3: [0, 0], 1: [1, 0], 32: [0, 1], 12: [1, 1] }, q = (a === 0 || b === 0) ? ((a === 3 || b === 3) ? [0, 0] : [1, 0]) : ((a === 3 || b === 3) ? [0, 1] : [1, 1]);
    var A = LADO[a], B = LADO[b], a0 = Math.atan2(A[1] - q[1], A[0] - q[0]), a1 = Math.atan2(B[1] - q[1], B[0] - q[0]), d = a1 - a0; while (d > Math.PI) d -= T.TAU; while (d < -Math.PI) d += T.TAU;
    k.arc(x + q[0] * w, y + q[1] * w, w / 2, a0, a0 + d * h, d < 0); return [x + q[0] * w + Math.cos(a0 + d * h) * w / 2, y + q[1] * w + Math.sin(a0 + d * h) * w / 2];
  }

  MybMotor.registrar("truchet", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, L = 100, cols = Math.ceil(W / L), y0 = V ? -70 : 0, filas = Math.ceil((H - y0) / L), color = e.ac(NA), t = e.t;
      var fT = V ? 2 : 0, f0 = fT + 1, f1 = V ? 12 : 7, fL = f1, nL = 2, pl = plano(cols, f0, f1), px = Math.max(8, Math.round(L * e.px)), i, j;
      var ci = V ? 4 : Q ? 4 : 7, cj = V ? 6 : 3;
      /* junta de cemento */
      e.capa("junta", function (k) { k.fillStyle = "#b9ab92"; k.fillRect(0, 0, W, H); for (var i = 0; i < 5000; i++) { k.fillStyle = i % 2 ? "rgba(80,60,40,.18)" : "rgba(255,250,235,.25)"; k.fillRect(T.azar(i) * W, T.azar(i + 0.3) * H, 2, 2); }
        /* adhesivo peinado con la llana dentada, listo para recibir las baldosas */
        k.lineCap = "round"; for (var r = 90; r < W + H; r += 23) { [["rgba(70,50,28,.30)", 5, 4], ["rgba(255,248,230,.55)", 4, -3], ["#c3b69d", 7, 0]].forEach(function (q) { k.beginPath(); for (var a = 0; a <= 60; a++) { var an = a / 60 * Math.PI / 2, rr = r + (T.ruido(a * 0.4, r) - 0.5) * 7; k.lineTo(-40 + Math.cos(an) * rr, y0 - 40 + Math.sin(an) * rr + q[2]); } k.strokeStyle = q[0]; k.lineWidth = q[1]; k.stroke(); }); }
      });
      /* cuándo aparece y cuándo gira cada una */
      var suelta = function (g, w, cx, cy, ang, alto) {
        c.save(); c.translate(cx, cy);
        if (alto > 0.001) { c.save(); c.translate(6 * alto, 16 * alto); c.rotate(ang); c.fillStyle = "rgba(30,18,6,.36)"; c.filter = "none"; var m = w * (1 + 0.04 * alto); c.globalAlpha = 0.5; c.fillRect(-m / 2 - 5, -m / 2 - 5, m + 10, m + 10); c.globalAlpha = 1; c.fillRect(-m / 2, -m / 2, m, m); c.restore(); }
        c.rotate(ang); var z = 1 + 0.1 * alto; c.scale(z, z); c.drawImage(g, -w / 2, -w / 2, w, w); c.restore();
      };
      var arriba = [], w1 = L - 5;
      var enTitulo = e.i === 0, bw = V ? 9 : Q ? 9 : 12, bh = V ? 7 : Q ? 6 : 5, bi = Math.floor((cols - bw) / 2), bj = V ? 3 : Q ? 1 : 2, tapaS = T.suave(e.kl(1, 0.7));
      for (j = 0; j < filas; j++) for (i = 0; i < cols; i++) {
        var x = i * L + L / 2, y = y0 + j * L + L / 2, r = Math.hypot(i - ci, j - cj), n = i + j * 40, tex = Math.floor(T.azar(n) * 5), zoc = j >= fL && j < fL + nL || j === fT, dest = giro(pl.s, i, j);
        /* salen girando: una ola tapa la portada y deja lugar a la baldosa grande */
        var liso = zoc && e.i > 0 && e.desde(1) > 0.35 + i * 0.03, ap = 1, ang = 0, alto = 0;
        if (enTitulo) { var ent = T.clamp((e.lt - r * 0.045) / 0.35); ap = ent; var fase = (e.lt * 0.8 - r * 0.09); var pas = Math.floor(fase), fr = T.suave((fase - pas) / 0.5); ang = (dest + Math.max(0, pas) + (fase > 0 ? fr : 0)) * Math.PI / 2; alto = fase > 0 ? Math.sin(Math.PI * T.clamp((fase - pas) / 0.5)) * 0.5 : 0; if (i >= bi && i < bi + bw && j >= bj && j < bj + bh) { liso = true; ang = 0; alto = 0; } }
        else if (e.i === 1 && !zoc) { var va = T.clamp((e.desde(1) - (11 - r) * 0.045) / 0.35); ap = 1 - va; ang = dest * Math.PI / 2 + va * 0.8; if (i >= bi && i < bi + bw && j >= bj && j < bj + bh) { ang = va * 0.8; liso = true; } if (ap <= 0) continue; }
        else if (!zoc) {
          var d2 = e.desde(2) - 0.35 - r * 0.075; ap = T.clamp(d2 / 0.28); if (ap <= 0) continue;
          var g2 = T.clamp((e.desde(2) - 1.55 - T.azar(n + 9) * 1.15) / 0.5); ang = dest * Math.PI / 2 * T.rebote(g2); alto = g2 > 0 && g2 < 1 && dest ? Math.sin(Math.PI * g2) : 0; if (i === ci && j === cj && e.desde(2) < 0.62) continue;
        }
        var img = liso ? lisa(px, tex) : baldosa(px, tex), wz = w1 * (ap < 1 ? T.rebote(ap) : 1);
        if (alto > 0) arriba.push([img, wz, x, y, ang, alto]); else suelta(img, wz, x, y, ang, 0);
      }
      arriba.forEach(function (a) { suelta.apply(null, a); });

      /* paso 1: la baldosa gigante se pinta con un compás en cada esquina */
      if (e.i === 1 || (e.i === 2 && e.lt < 0.62)) {
        var kg = T.rebote(e.kl(1, 0.55, 0.35)), kz = T.suave(e.kl(2, 0.6)), S0 = V ? 700 : Q ? 480 : 500, S = T.lerp(S0, w1, kz) * kg, gx = T.lerp(W / 2, ci * L + L / 2, kz), gy = T.lerp(V ? 680 : 400, y0 + cj * L + L / 2, kz), kp = T.suave(e.kl(1, 0.95, 1)) * 0.5 + T.suave(e.kl(1, 0.95, 2.1)) * 0.5, gp = Math.round(S0 * e.px);
        if (S > 2) {
          var base = T.hacer("truchet-base", gp, gp, function (k, w) { esmalte(k, w, CREMA, 3); }), borde = T.hacer("truchet-canto", gp, gp, function (k, w) { canto(k, w); });
          c.save(); c.translate(gx, gy); c.fillStyle = "rgba(30,18,6,.22)"; c.fillRect(-S / 2 - 2, -S / 2 + 4, S + 22, S + 24); c.fillStyle = "rgba(30,18,6,.35)"; c.fillRect(-S / 2 + 2, -S / 2 + 4, S + 8, S + 10); c.drawImage(base, -S / 2, -S / 2, S, S);
          c.save(); c.beginPath(); c.rect(-S / 2, -S / 2, S, S); c.clip(); c.translate(-S / 2, -S / 2); curvas(c, S, kp); c.restore(); c.drawImage(borde, -S / 2, -S / 2, S, S);
          /* puntos medios de cada lado: ahí empalman */
          var km = e.kl(1, 0.4, 3.15) * (1 - kz); if (km > 0) LADO.forEach(function (q, n) { var pul = 1 + Math.sin(t * 8 - n) * 0.12; T.S(c, T.C((q[0] - 0.5) * S, (q[1] - 0.5) * S, S * 0.052 * T.rebote(km) * pul), CREMA, S * 0.026); T.F(c, T.C((q[0] - 0.5) * S, (q[1] - 0.5) * S, S * 0.045 * T.rebote(km) * pul), color); });
          /* compás */
          [[0, 0, 0], [1, 1, Math.PI]].forEach(function (q, n) {
            var a = T.clamp(kp * 2 - n), v = T.clamp(e.kl(1, 0.25, 0.8 + n * 1.12)) * (1 - e.kl(1, 0.22, 1.98 + n * 1.1)); if (v <= 0) return; var cx = (q[0] - 0.5) * S, cy = (q[1] - 0.5) * S, an = q[2] + a * Math.PI / 2, pxx = cx + Math.cos(an) * S / 2, pyy = cy + Math.sin(an) * S / 2, vx = (cx + pxx) / 2 + (q[0] ? -1 : 1) * S * 0.03, vy = Math.min(cy, pyy) - S * 0.36;
            c.globalAlpha = v; c.lineCap = "round"; T.L(c, [cx + 12, cy + 16, vx + 22, vy + 30], "rgba(30,18,6,.2)", S * 0.03); T.L(c, [pxx + 12, pyy + 16, vx + 22, vy + 30], "rgba(30,18,6,.2)", S * 0.03);
            [[cx, cy], [pxx, pyy]].forEach(function (f, m) { T.L(c, [f[0], f[1], vx, vy], "#8b7440", S * 0.032); T.L(c, [f[0], f[1], vx, vy], "#d9bd74", S * 0.016); T.F(c, T.C(f[0], f[1], S * (m ? 0.03 : 0.014)), m ? AZ : "#5b4a26"); }); T.F(c, T.C(vx, vy, S * 0.036), "#8b7440"); T.F(c, T.C(vx - 2, vy - 2, S * 0.024), "#efd795"); T.L(c, [vx, vy, vx, vy - S * 0.07], "#8b7440", S * 0.028); c.globalAlpha = 1;
          });
          c.restore();
        }
      }

      /* paso 3: se pinta un camino entero, baldosa por baldosa, hasta que se cierra */
      if (e.i === 3) {
        var P = pl.c.p, tot = P.length, av = T.lerp(e.kl(3, 2.7, 0.3), T.suave(e.kl(3, 2.7, 0.3)), 0.6) * tot, fin = av >= tot, pun = null, q;
        var pasada = function (ancho, estilo, desde) { c.beginPath(); for (q = 0; q < Math.min(tot, Math.ceil(av)); q++) { if (q < (desde || 0)) continue; var h = T.clamp(av - q), b = P[q]; c.moveTo(b[0] * L + LADO[b[2]][0] * L, y0 + b[1] * L + LADO[b[2]][1] * L); pun = arco(c, b[0] * L, y0 + b[1] * L, L, b[2], b[3], h); } c.strokeStyle = estilo; c.lineWidth = ancho; c.lineCap = "butt"; c.stroke(); };
        var late = fin ? Math.max(0, Math.sin((e.lt - 3) * 7)) * 0.35 : 0;
        pasada(L * G * 2 + 7, CREMA); pasada(L * G * 2 + 1, T.mezcla(color, "#000000", 0.12)); pasada(L * G * 1.7, T.mezcla(color, "#ffffff", late)); c.save(); c.translate(-2, -4); pasada(L * 0.05, "rgba(255,255,255,.5)"); c.restore();
        /* la gota de esmalte que va pintando */
        if (!fin && pun) { T.F(c, T.C(pun[0] + 6, pun[1] + 12, 31), "rgba(30,18,6,.3)"); T.F(c, T.C(pun[0], pun[1], 31), T.rad(c, pun[0] - 10, pun[1] - 12, 2, 34, [T.mezcla(color, "#ffffff", 0.65), color, T.mezcla(color, "#000000", 0.25)])); T.F(c, T.E(pun[0] - 10, pun[1] - 13, 8, 5, -0.6), "rgba(255,255,255,.8)"); }
      }

      /* letras: esmalte crema sobre el zócalo azul */
      var letra = function (s, o, k) { if (k <= 0) return; o.fuente = FN; o.peso = 800; c.save(); c.globalAlpha = T.clamp(k * 1.5); /* una pieza larga de esmalte liso, sin juntas: la letra nunca queda cruzada por una línea */ var cj = T.frase(c, s, Object.assign({}, o, { sinDibujar: true })), mx = cj.tam * 0.32, my = cj.tam * 0.16; c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.roundRect(cj.x - mx + 2, cj.y - my + 4, cj.w + mx * 2, cj.h + my * 2, 10); c.fill(); c.fillStyle = T.lin(c, 0, cj.y - my, 0, cj.y + cj.h + my, ["#26386a", "#1a284b"]); c.beginPath(); c.roundRect(cj.x - mx, cj.y - my, cj.w + mx * 2, cj.h + my * 2, 10); c.fill(); c.fillStyle = "rgba(255,255,255,.16)"; c.fillRect(cj.x - mx + 10, cj.y - my + 2, cj.w + mx * 2 - 20, 2); T.frase(c, s, Object.assign({}, o, { color: CREMA })); c.restore(); };
      if (enTitulo || tapaS < 1) letra(e.titulo, { x: (bi + bw / 2) * L, y: y0 + (bj + bh / 2) * L, w: bw * L - (V || Q ? 80 : 90), h: bh * L - 50, max: 118, inter: 1.1 }, e.k(0, 0.5, 0.35) * (1 - T.clamp(tapaS * 3)));
      if (e.i > 0) {
        letra(e.titulo, { x: W / 2, y: y0 + (fT + 0.5) * L, w: W - 70, h: 80, max: 44, alinear: V || Q ? "center" : "left" }, e.k(1, 0.4, 0.9));
        letra(e.txt, { x: W / 2, y: y0 + (fL + nL / 2) * L, w: W - 70, h: 178, max: 78, inter: 1.12, alinear: V || Q ? "center" : "left" }, e.i === 1 ? e.k(1, 0.4, 0.9) : e.k(e.i, 0.4));
        c.fillStyle = color; c.fillRect(0, y0 + (fL) * L - 3, W * e.kl(e.i, e.dur), 7);
      }
    }
  });
})();
