/* Motor gráfico MYB · Estudio.
   Cada estilo es un mundo propio: su fondo, sus personajes, su composición y su manera de escribir.
   Todos cuentan la misma historia en cuatro momentos (flor, colmena, panal, frasco) y saben dibujar los objetos de cada rubro.
   Es determinista: el mismo cfg y el mismo t dan siempre el mismo cuadro. Sin dependencias. */
(function (g) {
  "use strict";

  var TAU = Math.PI * 2;
  var MOMENTOS = ["flor", "colmena", "panal", "frasco"];
  /* fuentes que algunos estilos usan por dentro, además de la elegida */
  var FUENTES = ["Fredoka", "Caveat", "Libre Baskerville", "Special Elite", "Press Start 2P", "IBM Plex Mono"];

  /* ───────────── Utilidades ───────────── */
  var clamp = function (v, a, b) { if (a === undefined) { a = 0; b = 1; } return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var sal = function (k) { k = clamp(k); return 1 - Math.pow(1 - k, 3); };
  var suave = function (k) { k = clamp(k); return k * k * (3 - 2 * k); };
  var rebote = function (k) { k = clamp(k); var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  var azar = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var bz = function (a, b, c, k) { return (1 - k) * (1 - k) * a + 2 * (1 - k) * k * b + k * k * c; };

  function tono(h, k) {
    var n = [1, 3, 5].map(function (i) { var v = parseInt(h.slice(i, i + 2), 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); });
    return "rgb(" + n.join(",") + ")";
  }

  /* Color de la persona (cfg.acento): reemplaza al principal de cada estilo. `firme` y `claro` lo ajustan para que se lea. */
  var ac = function (e, base) { return e.cfg.acento || base; };
  function brillo(h) { return (parseInt(h.slice(1, 3), 16) * 0.299 + parseInt(h.slice(3, 5), 16) * 0.587 + parseInt(h.slice(5, 7), 16) * 0.114) / 255; }
  var aHex = function (v) { return v[0] === "#" ? v : "#" + v.match(/\d+/g).slice(0, 3).map(function (n) { return ("0" + (+n).toString(16)).slice(-2); }).join(""); };
  function firme(h) { for (var i = 0; i < 12 && brillo(h) > 0.42; i++) h = aHex(tono(h, -0.14)); return h; }
  function claro(h) { for (var i = 0; i < 12 && brillo(h) < 0.62; i++) h = aHex(tono(h, 0.16)); return h; }
  var encima = function (h, oscuro) { return brillo(h) > 0.55 ? oscuro || "#16110c" : "#fff"; };

  function lienzo(w, h) { var n = document.createElement("canvas"); n.width = w; n.height = h; return n; }
  var cache = {};
  function patron(c, clave, lado, fn) {
    if (!cache[clave]) { var n = lienzo(lado, lado); fn(n.getContext("2d"), lado); cache[clave] = n; }
    return c.createPattern(cache[clave], "repeat");
  }

  /* Formas: devuelven una función que agrega el trazo al camino actual. */
  var E = function (x, y, rx, ry, rot) { rot = rot || 0; return function (k) { k.moveTo(x + Math.cos(rot) * rx, y + Math.sin(rot) * rx); k.ellipse(x, y, rx, ry, rot, 0, TAU); }; };
  var C = function (x, y, r) { return E(x, y, r, r); };
  var R = function (x, y, w, h, r) { return function (k) { k.roundRect(x, y, w, h, r || 0); }; };
  var P = function (p) { return function (k) { k.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) k.lineTo(p[i], p[i + 1]); k.closePath(); }; };
  var Hx = function (x, y, r, rot) {
    var p = []; rot = rot === undefined ? Math.PI / 6 : rot;
    for (var i = 0; i < 6; i++) { var a = rot + (i * Math.PI) / 3; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    return P(p);
  };
  var lagrima = function (largo, ancho) {
    return function (k) {
      k.moveTo(0, 0);
      k.bezierCurveTo(ancho, -largo * 0.3, ancho * 0.6, -largo * 0.85, 0, -largo);
      k.bezierCurveTo(-ancho * 0.6, -largo * 0.85, -ancho, -largo * 0.3, 0, 0);
    };
  };
  function F(c, forma, estilo) { c.beginPath(); forma(c); c.fillStyle = estilo; c.fill(); }
  function S(c, forma, estilo, ancho) { c.beginPath(); forma(c); c.strokeStyle = estilo; c.lineWidth = ancho; c.stroke(); }
  function L(c, p, estilo, ancho) {
    c.beginPath(); c.moveTo(p[0], p[1]);
    if (p.length === 4) c.lineTo(p[2], p[3]);
    else if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
    else c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]);
    c.strokeStyle = estilo; c.lineWidth = ancho; c.stroke();
  }
  function lin(c, x1, y1, x2, y2, paradas) {
    var gr = c.createLinearGradient(x1, y1, x2, y2);
    paradas.forEach(function (p, i) { gr.addColorStop(i / (paradas.length - 1), p); });
    return gr;
  }
  function rad(c, x, y, r0, r1, paradas) {
    var gr = c.createRadialGradient(x, y, r0, x, y, r1);
    paradas.forEach(function (p, i) { gr.addColorStop(i / (paradas.length - 1), p); });
    return gr;
  }
  /* sombra en media luna: oscurece la parte de la forma que no tapa una copia corrida */
  function luna(c, forma, dx, dy, color) {
    c.save(); c.beginPath(); forma(c); c.clip();
    c.beginPath(); c.rect(-5000, -5000, 10000, 10000);
    c.translate(dx, dy); forma(c); c.translate(-dx, -dy);
    c.fillStyle = color; c.fill("evenodd"); c.restore();
  }
  function estrella(c, x, y, r, color) {
    F(c, function (k) {
      k.moveTo(x, y - r); k.quadraticCurveTo(x, y, x + r, y); k.quadraticCurveTo(x, y, x, y + r);
      k.quadraticCurveTo(x, y, x - r, y); k.quadraticCurveTo(x, y, x, y - r);
    }, color);
  }
  function todo(c, e, estilo) { c.fillStyle = estilo; c.fillRect(-e.W * 0.25, -e.H * 0.25, e.W * 1.5, e.H * 1.5); }

  /* Recorridos con avance parcial (para trazos que se dibujan solos). p es una lista plana x,y,x,y */
  function largo(p) { var t = 0; for (var i = 2; i < p.length; i += 2) t += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return t; }
  function trazar(c, p, k) {
    c.beginPath();
    k = clamp(k); if (k <= 0) return false;
    var meta = largo(p) * k, a = 0;
    c.moveTo(p[0], p[1]);
    for (var i = 2; i < p.length; i += 2) {
      var d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
      if (a + d >= meta) { var f = d ? (meta - a) / d : 1; c.lineTo(lerp(p[i - 2], p[i], f), lerp(p[i - 1], p[i + 1], f)); return true; }
      c.lineTo(p[i], p[i + 1]); a += d;
    }
    return true;
  }
  function pCirculo(x, y, rx, ry, n, a0) {
    var p = []; n = n || 48;
    for (var i = 0; i <= n; i++) { var a = (a0 || 0) + (i / n) * TAU; p.push(x + Math.cos(a) * rx, y + Math.sin(a) * ry); }
    return p;
  }
  function pRect(x, y, w, h) { return [x, y, x + w, y, x + w, y + h, x, y + h, x, y]; }
  function subdividir(p, paso) {
    var o = [p[0], p[1]];
    for (var i = 2; i < p.length; i += 2) {
      var d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]), n = Math.max(1, Math.round(d / paso));
      for (var j = 1; j <= n; j++) o.push(lerp(p[i - 2], p[i], j / n), lerp(p[i - 1], p[i + 1], j / n));
    }
    return o;
  }
  function temblor(p, amp, s) { return p.map(function (v, i) { return v + (azar(s + i * 1.37) - 0.5) * amp; }); }

  /* ───────────── Texto ───────────── */
  function tipo(c, tam, fam, peso, it) { c.font = (it ? "italic " : "") + (peso || 700) + " " + Math.max(1, Math.round(tam)) + 'px "' + fam + '", sans-serif'; }
  function partir(c, texto, ancho) {
    var palabras = String(texto).split(/\s+/), lineas = [], actual = "";
    palabras.forEach(function (p) {
      var prueba = actual ? actual + " " + p : p;
      if (c.measureText(prueba).width > ancho && actual) { lineas.push(actual); actual = p; } else actual = prueba;
    });
    if (actual) lineas.push(actual);
    return lineas;
  }
  function medir(c, texto, fam, peso, ancho, alto, max, inter, it) {
    var tam = max, l = [texto], w = 0;
    inter = inter || 1.15;
    for (;;) {
      tipo(c, tam, fam, peso, it);
      l = partir(c, texto, ancho);
      w = 0; l.forEach(function (x) { w = Math.max(w, c.measureText(x).width); });
      if ((w <= ancho && l.length * tam * inter <= alto) || tam < 9) break;
      tam *= 0.92;
    }
    /* renglones parejos: angosta la caja mientras no sume un renglón, así no queda una palabra sola abajo */
    if (l.length > 1) {
      for (var a = w * 0.96; a > w * 0.5; a *= 0.96) { var otra = partir(c, texto, a); if (otra.length !== l.length) break; l = otra; }
      w = 0; l.forEach(function (x) { w = Math.max(w, c.measureText(x).width); });
    }
    return { tam: tam, lineas: l, paso: tam * inter, ancho: w, alto: l.length * tam * inter, fam: fam, peso: peso, it: it };
  }
  function renglones(c, m, x, y, fn) {
    tipo(c, m.tam, m.fam, m.peso, m.it);
    c.textBaseline = "middle";
    var y0 = y - m.alto / 2 + m.paso / 2;
    m.lineas.forEach(function (l, i) { fn(l, x, y0 + i * m.paso, i); });
  }
  function texto(c, s, x, y, tam, fam, color, peso, alinear, it) {
    tipo(c, tam, fam, peso, it); c.fillStyle = color; c.textAlign = alinear || "center"; c.textBaseline = "middle"; c.fillText(s, x, y);
  }
  /* revela de izquierda a derecha, como si se escribiera */
  function revelar(c, x, y, w, h, k, fn) { if (k <= 0) return; c.save(); c.beginPath(); c.rect(x, y, w * clamp(k), h); c.clip(); fn(); c.restore(); }

  /* Dónde va la leyenda según el formato (en píxeles de pantalla). */
  function zona(e) {
    if (e.soloTexto) return { x: e.W / 2, y: e.H * 0.5, w: e.W * 0.84, h: e.H * 0.55 };
    if (e.vertical) return { x: e.W / 2, y: e.H * 0.83, w: e.W * 0.86, h: e.u * 22 };
    return { x: e.W / 2, y: e.H - e.u * 11.5, w: e.W * 0.8, h: e.u * 12 };
  }

  /* ───────────── Capas comunes ───────────── */
  function grano(e, c, fuerza) {
    var pat = patron(c, "grano", 160, function (x, n) {
      var d = x.createImageData(n, n);
      for (var i = 0; i < d.data.length; i += 4) { var v = azar(i) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      x.putImageData(d, 0, 0);
    });
    c.save(); c.globalAlpha = fuerza; c.globalCompositeOperation = "overlay"; c.fillStyle = pat;
    var f = Math.floor(e.t * 12);
    c.translate((azar(f) * 160) | 0, (azar(f + 9) * 160) | 0);
    c.fillRect(-200, -200, e.W + 400, e.H + 400);
    c.restore();
  }
  function vineta(e, c, fuerza, color) {
    var r = Math.hypot(e.W, e.H) / 2;
    c.fillStyle = rad(c, e.W / 2, e.H / 2, r * 0.45, r, ["rgba(0,0,0,0)", color || "rgba(0,0,0," + fuerza + ")"]);
    c.fillRect(0, 0, e.W, e.H);
  }
  var agua = function (e) { return 70 - 52 * suave((e.lt - 0.4) / (e.dur * 0.7)); };

  /* Qué parte del escenario de 1600 × 900 se ve en este formato, y dónde empieza la leyenda. */
  function visible(e) {
    var s = Math.min(e.W / 1120, e.H / 900), cy = e.H * (e.vertical ? 0.46 : 0.5), z = zona(e);
    return { s: s, cy: cy, x0: 800 - e.W / 2 / s, x1: 800 + e.W / 2 / s, y0: 450 - cy / s, y1: 450 + (e.H - cy) / s, ly: 450 + (z.y - z.h / 2 - cy) / s };
  }

  var ESTILOS = {};

  /* ═════════════ 01 · Ciencia en vector ═════════════
     Cielo de amanecer, formas sin contorno con degradados, sombra en media luna y brillos. */
  function abejaV(c, x, y, s, t, dir, fase) {
    fase = fase || 0;
    c.save(); c.translate(x, y + Math.sin(t * 5 + fase) * 7); c.scale(s * (dir || 1), s);
    var al = Math.sin(t * 32 + fase) * 0.4;
    [[-18, -26, -0.4, 1], [8, -30, 0.25, -1]].forEach(function (w) {
      c.save(); c.translate(w[0], w[1]); c.rotate(w[2] + al * w[3]);
      F(c, E(0, -30, 22, 34), "rgba(222,238,255,.85)");
      F(c, E(-6, -40, 7, 13), "rgba(255,255,255,.75)");
      c.restore();
    });
    F(c, P([-60, 2, -88, 12, -58, 20]), "#3b2a63");
    var cuerpo = E(-6, 6, 60, 44);
    F(c, cuerpo, lin(c, 0, -40, 0, 50, ["#ffe58a", "#f6a823"]));
    c.save(); c.beginPath(); cuerpo(c); c.clip();
    c.fillStyle = "#3b2a63"; c.fillRect(-36, -50, 17, 110); c.fillRect(-4, -50, 17, 110);
    c.restore();
    luna(c, cuerpo, -12, -12, "rgba(110,40,120,.3)");
    c.beginPath(); c.ellipse(-6, 6, 50, 34, 0, Math.PI * 1.08, Math.PI * 1.55); c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 5; c.stroke();
    L(c, [44, -30, 40, -52, 30, -66], "#3b2a63", 4); L(c, [62, -30, 72, -52, 80, -64], "#3b2a63", 4);
    F(c, C(30, -66, 6), "#3b2a63"); F(c, C(80, -64, 6), "#3b2a63");
    var cabeza = C(54, -2, 34);
    F(c, cabeza, lin(c, 30, -36, 70, 34, ["#ffe58a", "#f4a51f"]));
    luna(c, cabeza, -8, -9, "rgba(110,40,120,.28)");
    F(c, E(52, -10, 10, 12), "#fff"); F(c, C(55, -9, 6.5), "#2a1b4a"); F(c, C(57, -12, 2.4), "#fff");
    F(c, E(74, -9, 7, 10), "#fff"); F(c, C(76, -8, 5), "#2a1b4a");
    F(c, E(46, 10, 7, 4), "rgba(255,110,150,.6)");
    c.beginPath(); c.arc(62, 6, 9, 0.2 * Math.PI, 0.85 * Math.PI); c.strokeStyle = "#3b2a63"; c.lineWidth = 3.5; c.stroke();
    c.restore();
  }
  function florV(c, x, y, r, t, col) {
    F(c, C(x, y, r * 2.4), rad(c, x, y, 0, r * 2.4, ["rgba(255,170,215,.5)", "rgba(255,170,215,0)"]));
    for (var i = 0; i < 8; i++) {
      var a = t * 0.25 + (i * TAU) / 8;
      var pet = E(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.8, r * 0.48, a);
      F(c, pet, lin(c, x, y - r * 1.8, x, y + r * 1.8, [col[0], col[1]]));
      luna(c, pet, -r * 0.12, -r * 0.12, "rgba(90,20,90,.2)");
    }
    var cen = C(x, y, r * 0.62);
    F(c, cen, rad(c, x - r * 0.2, y - r * 0.2, 0, r * 0.75, ["#fff4a8", "#ffb52e"]));
    luna(c, cen, -r * 0.14, -r * 0.16, "rgba(170,70,0,.25)");
    for (var j = 1; j < 10; j++) { var b = j * 2.4, d = r * 0.42 * Math.sqrt(j / 10); F(c, C(x + Math.cos(b) * d, y + Math.sin(b) * d, r * 0.05), "rgba(170,80,0,.35)"); }
  }
  function colinaV(c) {
    F(c, function (k) { k.moveTo(-500, 2200); k.lineTo(-500, 690); k.bezierCurveTo(200, 600, 600, 700, 1000, 660); k.bezierCurveTo(1400, 620, 1800, 660, 2100, 700); k.lineTo(2100, 2200); }, lin(c, 0, 620, 0, 900, ["#3fa877", "#1f6b56"]));
    F(c, function (k) { k.moveTo(-500, 2200); k.lineTo(-500, 760); k.bezierCurveTo(300, 700, 900, 790, 2100, 740); k.lineTo(2100, 2200); }, lin(c, 0, 700, 0, 900, ["#7fd98a", "#3aa16a"]));
  }
  function frascoV(c, x, y, nivel) {
    var vidrio = R(x - 140, y - 140, 280, 340, 70);
    F(c, vidrio, "rgba(255,255,255,.16)");
    c.save(); c.beginPath(); vidrio(c); c.clip();
    var top = y + 200 - 330 * nivel;
    F(c, R(x - 150, top, 300, 400, 0), lin(c, 0, top, 0, y + 200, ["#ffd24a", "#f08a12"]));
    F(c, E(x, top, 150, 18), "rgba(255,240,170,.8)");
    c.restore();
    luna(c, vidrio, -20, -16, "rgba(120,40,0,.18)");
    S(c, vidrio, "rgba(255,255,255,.55)", 4);
    F(c, R(x - 112, y - 120, 26, 250, 13), "rgba(255,255,255,.35)");
    F(c, R(x - 120, y - 196, 240, 70, 22), lin(c, 0, y - 196, 0, y - 126, ["#8e6be0", "#5a3fb0"]));
    F(c, R(x - 150, y - 140, 300, 22, 11), "#4a3196");
  }
  ESTILOS.vector = {
    fondo: function (e, c) {
      todo(c, e, lin(c, 0, 0, 0, e.H, ["#15205c", "#45307f", "#c4587a", "#f5955f"]));
      for (var i = 0; i < 46; i++) {
        var y = azar(i + 1) * e.H * 0.5;
        c.globalAlpha = Math.max(0, (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(e.t * 2.2 + i))) * (1 - y / (e.H * 0.55)));
        estrella(c, azar(i) * e.W, y, e.u * (0.3 + azar(i + 2) * 0.5), "#fff");
      }
      c.globalAlpha = 1;
    },
    escena: function (c, e) {
      var t = e.t, lt = e.lt;
      if (e.b !== 2) colinaV(c);
      if (e.b === 0) {
        L(c, [1020, 700, 1000, 560, 1030, 460, 1020, 400], "#2f8f62", 22);
        F(c, E(960, 600, 60, 22, -0.6), "#3fa877");
        florV(c, 1020, 380, 110, t, ["#ff9ad1", "#d6449a"]);
        [[420, 700, "#7cc6ff"], [560, 712, "#ffd166"], [1290, 706, "#ff8fab"]].forEach(function (f, n) {
          L(c, [f[0], f[1], f[0], f[1] - 70], "#2f8f62", 8);
          for (var p = 0; p < 5; p++) F(c, C(f[0] + Math.cos(p * 1.26 + n) * 18, f[1] - 70 + Math.sin(p * 1.26 + n) * 18, 14), f[2]);
          F(c, C(f[0], f[1] - 70, 10), "#fff3a0");
        });
        var k = sal(lt / 1.7);
        for (var j = 8; j >= 1; j--) {
          var kj = clamp(k - j * 0.035); if (kj <= 0) continue;
          c.globalAlpha = (1 - j / 9) * 0.8;
          F(c, C(bz(300, 700, 900, kj), bz(220, 60, 300, kj), 5), "#fff");
        }
        c.globalAlpha = 1;
        abejaV(c, bz(300, 700, 900, k), bz(220, 60, 300, k), 1.05, t, 1);
        if (lt > 1.7) {
          var g2 = clamp((lt - 1.7) / 0.7);
          F(c, C(lerp(1010, 930, g2), lerp(380, 320, g2), 16 * (1 - g2 * 0.4)), rad(c, lerp(1010, 930, g2), lerp(380, 320, g2), 0, 26, ["#fff6c0", "rgba(255,200,60,0)"]));
          for (var s2 = 0; s2 < 4; s2++) { c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 6 + s2 * 1.7); estrella(c, 880 + s2 * 50, 240 + (s2 % 2) * 60, 16, "#fff"); }
          c.globalAlpha = 1;
        }
      } else if (e.b === 1) {
        L(c, [1600, 120, 1400, 150, 1200, 200, 1010, 210], "#6b3e2e", 34);
        F(c, C(1420, 90, 160), "#2f8f62"); F(c, C(1250, 120, 110), "#3fa877");
        L(c, [1040, 210, 1040, 240], "#6b3e2e", 10);
        for (var n = 0; n < 5; n++) {
          var anillo = E(1040, 280 + n * 62, 110 - Math.abs(n - 2) * 18, 40);
          F(c, anillo, lin(c, 0, 240 + n * 62, 0, 320 + n * 62, ["#ffcf5a", "#e08a14"]));
          luna(c, anillo, -14, -10, "rgba(120,50,0,.25)");
        }
        F(c, E(1040, 420, 30, 24), "#4a2a14");
        var vaiven = (Math.sin(t * 2.4) + 1) / 2;
        abejaV(c, 650, 460, 0.95, t, 1, 0);
        abejaV(c, 880, 440, 0.95, t, -1, 2);
        var gx = lerp(720, 820, vaiven), gy = 420 - Math.sin(vaiven * Math.PI) * 50;
        F(c, C(gx, gy, 34), rad(c, gx, gy, 0, 34, ["rgba(255,240,160,.9)", "rgba(255,190,40,0)"]));
        F(c, C(gx, gy, 13), "#ffcf3f");
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52;
        for (var h = 0; h < 7; h++) {
          var hx = 470 + (h === 0 ? 0 : Math.cos((h - 1) * Math.PI / 3 + Math.PI / 6) * 128), hy = 470 + (h === 0 ? 0 : Math.sin((h - 1) * Math.PI / 3 + Math.PI / 6) * 128);
          F(c, Hx(hx, hy, 70), "rgba(255,255,255,.14)");
          c.save(); c.beginPath(); Hx(hx, hy, 62)(c); c.clip();
          F(c, R(hx - 70, hy + 62 - 124 * clamp(nivel * 1.3 - h * 0.05), 140, 140, 0), lin(c, 0, hy - 60, 0, hy + 60, ["#ffd24a", "#f08a12"]));
          c.restore();
          S(c, Hx(hx, hy, 66), "rgba(255,230,160,.7)", 4);
        }
        abejaV(c, 470, 220, 0.9, t * 1.8, 1, 1);
        for (var m = 0; m < 3; m++) { var a = (t * 1.5 + m / 3) % 1; c.globalAlpha = 1 - a; L(c, [400 - a * 60, 170 + m * 30, 370 - a * 60, 190 + m * 30, 400 - a * 60, 210 + m * 30], "#fff", 4); }
        c.globalAlpha = 1;
        texto(c, "agua", 1070, 230, 56, e.F, "rgba(255,255,255,.8)", 600);
        tipo(c, 240, e.F, 700); c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = lin(c, 0, 280, 0, 520, ["#ffffff", "#ffd36b"]); c.fillText(Math.round(v) + "%", 1070, 400);
        texto(c, "de 70%", 1070, 540, 40, e.F, "rgba(255,255,255,.6)", 600);
        for (var bb = 0; bb < 5; bb++) {
          var alto = (150 - bb * 26) * sal((lt - 0.2 - bb * 0.12) / 0.6);
          F(c, R(960 + bb * 48, 720 - alto, 34, alto, 8), lin(c, 0, 570, 0, 720, ["#ffe58a", "#ff8a4c"]));
        }
      } else {
        frascoV(c, 800, 410, sal(lt / 1.4));
        F(c, P([760, 420, 800, 450, 840, 420, 820, 400, 800, 410, 780, 400]), "#ff6f9f");
        for (var z = 0; z < 6; z++) { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + z)); estrella(c, 800 + Math.cos(z * 1.1) * 260, 380 + Math.sin(z * 1.1) * 220, 18 + (z % 3) * 6, "#fff"); }
        c.globalAlpha = 1;
        abejaV(c, 800 + Math.cos(t * 1.4) * 330, 300 + Math.sin(t * 2.8) * 60, 0.8, t, Math.sin(t * 1.4) > 0 ? -1 : 1);
      }
    },
    titulo: function (e, c, s, x, y) {
      tipo(c, e.u * 2.4, e.F, 700); var w = c.measureText(s).width + e.u * 3.2;
      F(c, R(x, y, w, e.u * 5, e.u * 2.5), "#fff");
      texto(c, s, x + e.u * 1.6, y + e.u * 2.55, e.u * 2.4, e.F, "#2a1b4a", 700, "left");
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 700, z.w, z.h, e.u * 6.4);
      var a = e.cfg.acento;
      if (a) F(c, R(z.x - m.ancho / 2 - e.u * 3, z.y - m.alto / 2 - e.u * 1.2, m.ancho + e.u * 6, m.alto + e.u * 2.4, e.u * 2), a);
      else { c.shadowColor = "rgba(40,10,80,.65)"; c.shadowBlur = e.u * 2.2; c.shadowOffsetY = e.u * 0.4; }
      renglones(c, m, z.x, z.y, function (l, x, y) { c.fillStyle = a ? encima(a, "#2a1748") : "#fff"; c.textAlign = "center"; c.fillText(l, x, y); });
    }
  };

  /* ═════════════ 02 · Acuarela ═════════════
     Papel de grano grueso, capas transparentes que se acumulan, bordes oscuros y lápiz que se ve. */
  function mancha(c, x, y, rx, ry, color, s, k) {
    if (k <= 0) return;
    c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = color; c.strokeStyle = color;
    for (var j = 0; j < 8; j++) {
      c.globalAlpha = 0.12; c.beginPath();
      for (var i = 0; i <= 20; i++) {
        var a = (i / 20) * TAU, f = 0.78 + azar(s + j * 31 + (i % 20) * 7) * 0.3;
        var px = x + Math.cos(a) * rx * f * k, py = y + Math.sin(a) * ry * f * k;
        if (i) c.lineTo(px, py); else c.moveTo(px, py);
      }
      c.closePath(); c.fill();
      if (j === 7) { c.globalAlpha = 0.32; c.lineWidth = 2.5; c.stroke(); }
    }
    c.restore();
  }
  function lapiz(c, p, k, s) {
    c.save(); c.strokeStyle = "rgba(70,55,45,.5)"; c.lineWidth = 1.8;
    if (trazar(c, temblor(subdividir(p, 14), 3, s), k)) c.stroke();
    c.globalAlpha = 0.5; if (trazar(c, temblor(subdividir(p, 14), 4, s + 9), k)) c.stroke();
    c.restore();
  }
  function abejaA(c, x, y, s, t, dir) {
    c.save(); c.translate(x, y + Math.sin(t * 4) * 6); c.scale(s * (dir || 1), s);
    var al = Math.sin(t * 22) * 6;
    mancha(c, -14, -40 - al, 24, 32, "#8fbfdc", 5, 1); mancha(c, 14, -44 + al, 22, 30, "#8fbfdc", 6, 1);
    mancha(c, 0, 0, 58, 40, "#f2b632", 1, 1);
    mancha(c, -18, 0, 9, 34, "#4a3426", 2, 1); mancha(c, 12, 0, 9, 34, "#4a3426", 3, 1);
    mancha(c, 54, -6, 28, 26, "#e5a92a", 4, 1);
    F(c, C(62, -10, 4.5), "#3a2618");
    lapiz(c, pCirculo(0, 0, 58, 40, 30), 1, 11); lapiz(c, pCirculo(54, -6, 28, 26, 20), 1, 13);
    lapiz(c, [44, -26, 36, -54], 1, 15); lapiz(c, [62, -28, 70, -56], 1, 17);
    c.restore();
  }
  function lavado(c, p, color, s) {
    c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = color; c.strokeStyle = color;
    for (var j = 0; j < 5; j++) { c.globalAlpha = 0.13; F(c, P(temblor(p, 10, s + j * 50)), color); }
    c.globalAlpha = 0.3; c.lineWidth = 2; S(c, P(temblor(p, 6, s + 300)), color, 2);
    c.restore();
  }
  ESTILOS.acuarela = {
    fondo: function (e, c) {
      todo(c, e, "#f6f0e3");
      c.fillStyle = patron(c, "papel", 256, function (x, n) {
        x.fillStyle = "#f6f0e3"; x.fillRect(0, 0, n, n);
        for (var i = 0; i < 220; i++) { x.strokeStyle = "rgba(120,90,60," + (0.03 + azar(i) * 0.05) + ")"; x.lineWidth = 1; x.beginPath(); var px = azar(i + 1) * n, py = azar(i + 2) * n; x.moveTo(px, py); x.lineTo(px + (azar(i + 3) - 0.5) * 14, py + (azar(i + 4) - 0.5) * 6); x.stroke(); }
      });
      c.fillRect(-e.W * 0.25, -e.H * 0.25, e.W * 1.5, e.H * 1.5);
    },
    escena: function (c, e) {
      var t = e.t, lt = e.lt;
      mancha(c, 800, 120, 760, 150, "#a9cfe3", 801, 1);
      if (e.b !== 2) mancha(c, 800, 790, 780, 110, "#9cc48a", 802, 1);
      if (e.b === 0) {
        var bosquejo = clamp(lt / 0.8);
        lapiz(c, [990, 760, 980, 600, 1000, 470], bosquejo, 20);
        for (var p = 0; p < 5; p++) lapiz(c, pCirculo(990 + Math.cos(p * 1.26) * 80, 380 + Math.sin(p * 1.26) * 80, 70, 70, 24), bosquejo, 30 + p);
        mancha(c, 992, 620, 14, 150, "#5f9e6e", 21, sal((lt - 0.5) / 0.6));
        mancha(c, 930, 640, 50, 18, "#5f9e6e", 22, sal((lt - 0.6) / 0.6));
        for (var q = 0; q < 5; q++) mancha(c, 990 + Math.cos(q * 1.26) * 80, 380 + Math.sin(q * 1.26) * 80, 82, 74, "#e4572e", 40 + q, sal((lt - 0.6 - q * 0.08) / 0.8));
        mancha(c, 990, 380, 48, 46, "#4a3426", 50, sal((lt - 1.1) / 0.5));
        var k = sal((lt - 0.4) / 1.6);
        abejaA(c, bz(300, 640, 880, k), bz(260, 120, 290, k), 1, t, 1);
        [[420, 720, "#7d6bb7"], [1260, 730, "#e9a03a"]].forEach(function (f, n) {
          lapiz(c, [f[0], f[1] + 40, f[0], f[1] - 40], 1, 60 + n);
          mancha(c, f[0], f[1] - 50, 34, 30, f[2], 61 + n, 1);
        });
      } else if (e.b === 1) {
        lapiz(c, [1500, 160, 1300, 190, 1100, 200, 980, 230], clamp(lt / 0.6), 70);
        mancha(c, 1240, 186, 260, 26, "#8a5a3c", 71, sal(lt / 0.8));
        mancha(c, 1400, 110, 150, 110, "#5f9e6e", 72, 1);
        for (var n = 0; n < 4; n++) mancha(c, 980, 290 + n * 70, 120 - Math.abs(n - 1.5) * 24, 46, "#c98a2b", 80 + n, sal((lt - 0.2 - n * 0.12) / 0.6));
        mancha(c, 980, 470, 28, 22, "#4a3426", 90, sal((lt - 0.8) / 0.4));
        abejaA(c, 640, 470, 0.95, t, 1); abejaA(c, 820, 450, 0.95, t + 1, -1);
        var va = (Math.sin(t * 2.4) + 1) / 2;
        mancha(c, lerp(710, 760, va), 430 - Math.sin(va * Math.PI) * 30, 14, 14, "#e5a92a", 91, 1);
      } else if (e.b === 2) {
        var x0 = 440, y0 = 640, x1 = 1180, top = 200, kc = clamp((lt - 0.3) / (e.dur * 0.72));
        lapiz(c, [x0, top, x0, y0, x1, y0], clamp(lt / 0.5), 100);
        var pts = [], area = [x0, y0];
        for (var i = 0; i <= 40; i++) {
          var f = (i / 40) * kc, v = 18 + 52 * Math.exp(-3.2 * f), px = lerp(x0, x1, f), py = y0 - (v / 80) * (y0 - top);
          pts.push(px, py); area.push(px, py);
        }
        area.push(lerp(x0, x1, kc), y0);
        if (kc > 0.02) lavado(c, area, "#6aa6c8", 110);
        lapiz(c, pts, 1, 120);
        var ult = 18 + 52 * Math.exp(-3.2 * kc);
        texto(c, "70%", x0 - 20, y0 - (70 / 80) * (y0 - top), 44, "Caveat", "#4a3426", 700, "right");
        texto(c, Math.round(ult) + "%", pts[pts.length - 2] + 16, pts[pts.length - 1] - 34, 52, "Caveat", "#b4432a", 700, "left");
        texto(c, "agua en el néctar", x0 + 20, top - 10, 40, "Caveat", "#4a3426", 700, "left");
        abejaA(c, 1180, 250, 0.8, t * 2.4, -1);
      } else {
        var kj = clamp(lt / 0.9);
        lapiz(c, [700, 270, 700, 600, 900, 600, 900, 270], kj, 130);
        lapiz(c, [690, 230, 910, 230, 910, 270, 690, 270, 690, 230], kj, 131);
        c.save(); c.beginPath(); c.rect(706, 280, 188, 314); c.clip();
        var nivel = sal((lt - 0.4) / 1.4);
        for (var a = 0; a < 4; a++) mancha(c, 800, 600 - 150 * nivel + a * 40, 120, 170 * nivel, a % 2 ? "#e9a03a" : "#f2b632", 140 + a, nivel);
        c.restore();
        mancha(c, 800, 250, 116, 26, "#8a5a3c", 150, sal((lt - 0.3) / 0.6));
        F(c, R(724, 300, 14, 250, 7), "rgba(255,250,240,.75)");
        abejaA(c, 1040 + Math.sin(t) * 40, 300, 0.85, t, -1);
      }
    },
    encima: function (e, c) { grano(e, c, 0.12); },
    titulo: function (e, c, s, x, y) {
      texto(c, s, x, y + e.u * 2.6, e.u * 3.6, e.F, "#4a3426", 700, "left");
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 700, z.w, z.h, e.u * 7.5, 1.05);
      mancha(c, z.x, z.y, m.ancho / 2 + e.u * 4, m.alto / 2 + e.u * 1.6, e.cfg.acento ? tono(e.cfg.acento, 0.3) : "#f3cf7a", 900 + e.i, 1);
      renglones(c, m, z.x, z.y, function (l, x, y) { c.fillStyle = "#4a3426"; c.textAlign = "center"; c.fillText(l, x, y); });
    }
  };

  /* ═════════════ 03 · Teatro de sombras ═════════════
     Títeres negros calados, con varillas y pernos, contra una tela iluminada de atrás. */
  var NEG = "#140904", LUZ = "#ffd28a";
  function perno(c, x, y) { F(c, C(x, y, 8), NEG); S(c, C(x, y, 4.5), "rgba(255,200,120,.7)", 2); }
  function varilla(c, x, y, t) { L(c, [x, y, x + Math.sin(t * 1.3) * 24, 1000], NEG, 4); }
  function abejaS(c, x, y, s, t, dir) {
    c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    varilla(c, 0, 30, t);
    var al = Math.sin(t * 8) * 0.35;
    [[-10, -30, -0.5, 1], [18, -32, 0.3, -1]].forEach(function (w) {
      c.save(); c.translate(w[0], w[1]); c.rotate(w[2] + al * w[3]);
      F(c, E(0, -36, 24, 38), NEG);
      for (var i = 0; i < 5; i++) F(c, C(-8 + (i % 2) * 14, -22 - i * 10, 4.5), LUZ);
      c.restore(); perno(c, w[0], w[1]);
    });
    F(c, E(0, 4, 62, 40), NEG);
    [-26, -2, 22].forEach(function (px) { F(c, E(px, 4, 6, 26), "rgba(255,160,60,.92)"); });
    F(c, P([-58, -2, -92, 8, -58, 16]), NEG);
    F(c, C(62, -8, 34), NEG); F(c, C(72, -14, 8), "#ffd66b");
    L(c, [52, -36, 46, -60, 34, -70], NEG, 5); L(c, [70, -38, 80, -62, 94, -66], NEG, 5);
    F(c, C(34, -70, 7), NEG); F(c, C(94, -66, 7), NEG);
    [-30, -6, 18].forEach(function (px, i) { L(c, [px, 40, px - 6 + Math.sin(t * 6 + i) * 4, 66], NEG, 5); });
    perno(c, 0, 4);
    c.restore();
  }
  function cinta(c, x, y, w, h) {
    var n = h * 0.4;
    F(c, P([x - n, y, x + w + n, y, x + w + n * 0.4, y + h / 2, x + w + n, y + h, x - n, y + h, x - n * 0.4, y + h / 2]), NEG);
  }
  function pasto(c, t) {
    F(c, function (k) {
      k.moveTo(-400, 2200); k.lineTo(-400, 800);
      for (var i = 0; i <= 80; i++) { var x = -400 + i * 30; k.lineTo(x, 800 - (azar(i) * 50 + 14) + Math.sin(t * 1.3 + i) * 3); k.lineTo(x + 15, 810); }
      k.lineTo(2000, 2200);
    }, NEG);
  }
  ESTILOS.sombras = {
    fondo: function (e, c) {
      todo(c, e, rad(c, e.W / 2, e.H * 0.42, 0, Math.max(e.W, e.H) * 0.78, ["#ffe2a6", "#f6aa4a", "#b04a1c", "#3a1208"]));
      c.fillStyle = patron(c, "tela", 8, function (x, n) { x.fillStyle = "rgba(0,0,0,.07)"; x.fillRect(0, 0, n, 1); x.fillRect(0, 0, 1, n); });
      c.fillRect(-e.W * 0.25, -e.H * 0.25, e.W * 1.5, e.H * 1.5);
      c.fillStyle = "rgba(60,10,0," + azar(Math.floor(e.t * 10)) * 0.07 + ")"; c.fillRect(0, 0, e.W, e.H);
    },
    escena: function (c, e) {
      var t = e.t, lt = e.lt;
      if (e.b === 0) {
        c.save(); c.translate(1000, 780); c.rotate(Math.sin(t * 0.9) * 0.04);
        L(c, [0, 0, -20, -200, 10, -330], NEG, 16);
        F(c, E(-60, -170, 58, 20, -0.5), NEG); F(c, E(40, -250, 52, 18, 0.6), NEG);
        for (var i = 0; i < 6; i++) {
          c.save(); c.translate(10, -430); c.rotate(i * TAU / 6 + t * 0.15);
          F(c, E(0, -78, 40, 70), NEG);
          for (var j = 0; j < 3; j++) F(c, C(0, -48 - j * 26, 7 - j), LUZ);
          c.restore();
        }
        F(c, C(10, -430, 48), NEG); F(c, C(10, -430, 26), "rgba(224,67,92,.88)");
        for (var h = 0; h < 10; h++) F(c, C(10 + Math.cos(h * TAU / 10) * 37, -430 + Math.sin(h * TAU / 10) * 37, 4), LUZ);
        c.restore();
        perno(c, 1010, 350);
        var k = sal(lt / 1.8);
        abejaS(c, bz(300, 600, 880, k), bz(300, 140, 250, k) + Math.sin(t * 3) * 10, 1, t, 1);
      } else if (e.b === 1) {
        F(c, function (k) { k.moveTo(1700, 120); k.bezierCurveTo(1400, 120, 1200, 160, 1000, 190); k.lineTo(1000, 214); k.bezierCurveTo(1200, 190, 1400, 160, 1700, 160); }, NEG);
        L(c, [1300, 150, 1340, 90], NEG, 10); L(c, [1180, 170, 1150, 110], NEG, 8);
        L(c, [1040, 200, 1040, 240], NEG, 8);
        c.save(); c.translate(1040, 240); c.rotate(Math.sin(t * 1.2) * 0.03);
        F(c, function (k) { k.moveTo(-40, 0); k.bezierCurveTo(-170, 40, -170, 330, 0, 340); k.bezierCurveTo(170, 330, 170, 40, 40, 0); k.closePath(); }, NEG);
        for (var r = 0; r < 5; r++) for (var s2 = -2; s2 <= 2; s2++) { if (Math.abs(s2) > 2 - (r === 0 ? 1 : 0)) continue; F(c, E(s2 * 44, 60 + r * 52, 16, 5), "rgba(255,170,60,.9)"); }
        F(c, E(0, 290, 26, 20), "rgba(224,67,92,.9)");
        c.restore();
        abejaS(c, 620, 460, 0.92, t, 1); abejaS(c, 840, 430, 0.92, t + 2, -1);
        var va = (Math.sin(t * 2.4) + 1) / 2;
        F(c, C(lerp(700, 770, va), 400 - Math.sin(va * Math.PI) * 30, 14), "#ffb347");
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52;
        F(c, R(500, 150, 600, 420, 34), NEG);
        for (var f = 0; f < 3; f++) for (var cc = 0; cc < 5; cc++) {
          var hx = 580 + cc * 110 + (f % 2) * 55, hy = 240 + f * 100;
          if (hx > 1060) continue;
          F(c, Hx(hx, hy, 46), LUZ);
          c.save(); c.beginPath(); Hx(hx, hy, 46)(c); c.clip();
          F(c, R(hx - 50, hy + 46 - 92 * clamp(nivel * 1.25 - f * 0.08), 100, 100, 0), "rgba(240,140,30,.9)");
          c.restore();
        }
        F(c, E(800, 650, 190, 64), NEG);
        texto(c, Math.round(v) + "% agua", 800, 652, 54, "Libre Baskerville", LUZ, 700);
        perno(c, 520, 170); perno(c, 1080, 170);
        L(c, [800, 714, 800, 1000], NEG, 5);
        abejaS(c, 330, 330 + Math.sin(t * 2) * 30, 0.85, t * 1.6, 1);
      } else {
        c.save(); c.beginPath(); c.arc(1260, 190, 80, 0, TAU); c.clip();
        c.beginPath(); c.rect(1100, 50, 400, 300); c.arc(1300, 170, 76, 0, TAU); c.fillStyle = NEG; c.fill("evenodd"); c.restore();
        for (var st = 0; st < 5; st++) { var sx = 360 + st * 150, sy = 140 + (st % 2) * 70 + Math.sin(t + st) * 6; F(c, P([sx, sy - 22, sx + 7, sy - 7, sx + 22, sy, sx + 7, sy + 7, sx, sy + 22, sx - 7, sy + 7, sx - 22, sy, sx - 7, sy - 7]), NEG); L(c, [sx, sy + 22, sx, 1000], "rgba(20,9,4,.6)", 2); }
        var frasco = function (k) { k.moveTo(700, 330); k.lineTo(900, 330); k.bezierCurveTo(960, 340, 960, 380, 960, 420); k.lineTo(960, 690); k.bezierCurveTo(960, 730, 930, 750, 890, 750); k.lineTo(710, 750); k.bezierCurveTo(670, 750, 640, 730, 640, 690); k.lineTo(640, 420); k.bezierCurveTo(640, 380, 640, 340, 700, 330); };
        F(c, frasco, NEG);
        var nv = sal(lt / 1.4);
        F(c, R(680, 720 - 300 * nv, 240, 300 * nv, 26), lin(c, 0, 420, 0, 720, ["rgba(255,210,120,.95)", "rgba(230,120,30,.95)"]));
        F(c, P([775, 560, 800, 590, 825, 560, 812, 545, 800, 555, 788, 545]), NEG);
        F(c, R(670, 270, 260, 70, 12), NEG);
        perno(c, 800, 300);
        abejaS(c, 1080 + Math.sin(t) * 40, 400, 0.8, t, -1);
      }
      pasto(c, t);
    },
    encima: function (e, c) { vineta(e, c, 0.5); },
    titulo: function (e, c, s, x, y) {
      tipo(c, e.u * 2.4, e.F, 700); var w = c.measureText(s).width + e.u * 2;
      cinta(c, x + e.u * 1.5, y, w, e.u * 4.8);
      texto(c, s, x + e.u * 2.5, y + e.u * 2.45, e.u * 2.4, e.F, "#ffe7b0", 700, "left");
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 700, z.w * 0.86, z.h * 0.8, e.u * 4.8);
      cinta(c, z.x - m.ancho / 2 - e.u * 2, z.y - m.alto / 2 - e.u * 1.4, m.ancho + e.u * 4, m.alto + e.u * 2.8);
      renglones(c, m, z.x, z.y, function (l, x, y) { c.fillStyle = e.cfg.acento ? claro(e.cfg.acento) : "#ffe7b0"; c.textAlign = "center"; c.fillText(l, x, y); });
    }
  };

  /* ═════════════ 04 · Pizarra blanca ═════════════
     Marcador sobre pizarra: un diagrama que se va dibujando y queda armado al final. */
  var TINTAS = { negro: "#1d1d1f", azul: "#1f5fd6", rojo: "#d63a2f", verde: "#1d8a4a" };
  function marcador(c, p, k, color, s, ancho) {
    c.save(); c.strokeStyle = color; c.lineWidth = ancho || 7; c.globalAlpha = 0.92;
    var q = temblor(subdividir(p, 16), 3, s);
    if (trazar(c, q, k)) c.stroke();
    c.globalAlpha = 0.4; c.lineWidth = (ancho || 7) * 0.55;
    if (trazar(c, temblor(q, 4, s + 50), k)) c.stroke();
    c.restore();
  }
  function serie(c, lista, k, color, s, ancho) {
    var n = lista.length;
    lista.forEach(function (p, i) { marcador(c, p, k * n - i, color, s + i * 13, ancho); });
  }
  var DOODLES = [
    function (x, y) {
      var l = [pCirculo(x, y - 20, 20, 20, 20)];
      for (var i = 0; i < 6; i++) { var a = i * TAU / 6; l.push(pCirculo(x + Math.cos(a) * 42, y - 20 + Math.sin(a) * 42, 22, 22, 16)); }
      l.push([x, y + 4, x - 4, y + 70]); l.push([x - 2, y + 46, x - 34, y + 30, x - 4, y + 56]);
      return l;
    },
    function (x, y) {
      return [pCirculo(x, y, 52, 34, 26), [x - 14, y - 32, x - 14, y + 32], [x + 12, y - 33, x + 12, y + 33],
        pCirculo(x - 6, y - 56, 20, 28, 16), pCirculo(x + 22, y - 54, 18, 26, 16), [x - 52, y, x - 72, y + 6], pCirculo(x + 36, y - 6, 4, 4, 8)];
    },
    function (x, y) {
      var l = [];
      for (var r = 0; r < 4; r++) l.push(pCirculo(x, y - 60 + r * 36, 70 - Math.abs(r - 1.5) * 14, 20, 26));
      l.push(pCirculo(x, y + 52, 14, 12, 12));
      return l;
    },
    function (x, y) {
      return [[x - 50, y - 50, x - 54, y + 62, x + 54, y + 62, x + 50, y - 50], pRect(x - 58, y - 74, 116, 24), [x - 30, y + 10, x + 30, y + 10], [x - 22, y + 30, x + 22, y + 30]];
    }
  ];
  var NOMBRES = ["flores", "abejas", "panal", "frasco"];
  ESTILOS.pizarra = {
    fondo: function (e, c) {
      todo(c, e, "#eef1ef");
      c.fillStyle = lin(c, 0, 0, e.W, e.H, ["rgba(255,255,255,0)", "rgba(255,255,255,.7)", "rgba(255,255,255,0)", "rgba(255,255,255,.35)", "rgba(255,255,255,0)"]);
      c.fillRect(0, 0, e.W, e.H);
      c.strokeStyle = "rgba(80,90,110,.03)"; c.lineWidth = e.u * 3;
      for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(azar(i) * e.W, azar(i + 5) * e.H); c.quadraticCurveTo(azar(i + 2) * e.W, azar(i + 3) * e.H, azar(i + 7) * e.W, azar(i + 8) * e.H); c.stroke(); }
    },
    escena: function (c, e) {
      var X = [370, 640, 910, 1180], y = 330;
      for (var j = 0; j <= e.b; j++) {
        var k = j < e.b ? 1 : clamp((e.lt - 0.15) / (e.dur * 0.55));
        marcador(c, pRect(X[j] - 110, y - 110, 220, 210), k * 1.6, TINTAS.azul, 300 + j * 40, 6);
        serie(c, DOODLES[j](X[j], y), (k - 0.3) * 1.6, TINTAS.negro, 400 + j * 60, 6);
        if (j > 0) marcador(c, [X[j - 1] + 118, y, X[j] - 118, y, X[j] - 138, y - 16, X[j] - 118, y, X[j] - 138, y + 16], k * 2, TINTAS.rojo, 500 + j, 6);
        revelar(c, X[j] - 110, y + 110, 220, 70, (k - 0.55) * 2.5, function () { texto(c, NOMBRES[j], X[j], y + 146, 40, e.F, TINTAS.negro, 400); });
      }
      if (e.b >= 2) {
        var k2 = e.b > 2 ? 1 : clamp((e.lt - 1) / 1.2);
        revelar(c, 700, 520, 460, 90, k2 * 1.4, function () { texto(c, "agua 70% → 18%", 910, 566, 50, e.F, TINTAS.rojo, 400); });
        marcador(c, pCirculo(910, 566, 230, 56, 40, -1.4), (k2 - 0.5) * 2, TINTAS.rojo, 700, 5);
        for (var w = 0; w < 3; w++) marcador(c, [856 + w * 12, 238 - w * 14, 836 + w * 12, 220 - w * 14], k2 * 3 - w, TINTAS.negro, 720 + w, 4);
      }
      if (e.b === 3) {
        var k3 = clamp((e.lt - 1.4) / 0.8);
        marcador(c, [1130, 240, 1160, 270, 1230, 190], k3, TINTAS.verde, 800, 9);
        marcador(c, [260, 640, 1300, 630], (k3 - 0.4) * 2, TINTAS.verde, 810, 6);
      }
    },
    titulo: function (e, c, s, x, y) {
      texto(c, s, x + e.u, y + e.u * 2.8, e.u * 3.4, e.F, TINTAS.azul, 400, "left");
      tipo(c, e.u * 3.4, e.F, 400);
      marcador(c, [x + e.u, y + e.u * 5.6, x + e.u + c.measureText(s).width, y + e.u * 5.4], 1, TINTAS.azul, 900, e.u * 0.5);
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 400, z.w, z.h, e.u * 6.2, 1.1);
      revelar(c, z.x - m.ancho / 2 - 10, z.y - m.alto, m.ancho + 20, m.alto * 2, (e.lt - 0.2) / 1, function () {
        renglones(c, m, z.x, z.y, function (l, x, y) { c.fillStyle = e.cfg.acento ? firme(e.cfg.acento) : TINTAS.negro; c.textAlign = "center"; c.fillText(l, x, y); });
      });
    }
  };
  /* ═════════════ 05 · Cine negro ═════════════
     Blanco y negro con lluvia, persianas y bandas de cine. La miel es lo único con color. */
  var GR = ["#0b0b0c", "#1c1c1f", "#33333a", "#55555d", "#8a8a92", "#c8c8cc", "#f1f1ee"], ORO = "#f0a81c";
  function abejaN(c, x, y, s, t, dir, saludo) {
    c.save(); c.translate(x, y + Math.sin(t * 3) * 5); c.scale(s * (dir || 1), s);
    var al = Math.sin(t * 26) * 0.35;
    [[-14, -28, -0.45, 1], [12, -32, 0.25, -1]].forEach(function (w) {
      c.save(); c.translate(w[0], w[1]); c.rotate(w[2] + al * w[3]);
      F(c, E(0, -30, 22, 34), "rgba(210,210,220,.28)"); S(c, E(0, -30, 22, 34), "rgba(230,230,240,.5)", 2);
      c.restore();
    });
    var cuerpo = E(-6, 6, 58, 40);
    F(c, cuerpo, GR[3]);
    c.save(); c.beginPath(); cuerpo(c); c.clip();
    c.fillStyle = GR[0]; c.fillRect(-36, -50, 17, 110); c.fillRect(-4, -50, 17, 110);
    F(c, E(10, 40, 70, 30), "rgba(0,0,0,.45)");
    c.restore();
    c.beginPath(); c.ellipse(-6, 6, 56, 38, 0, -1.4, -0.2); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 4; c.stroke();
    F(c, P([-60, 2, -86, 10, -58, 18]), GR[0]);
    F(c, C(54, -2, 32), GR[2]);
    F(c, E(68, -6, 8, 4), "#e6e6e6"); F(c, C(70, -6, 3), GR[0]);
    c.beginPath(); c.arc(54, -2, 30, -1.3, -0.1); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 3; c.stroke();
    /* el sombrero: el gesto del estilo */
    c.save(); c.translate(52, -30); c.rotate(-0.12 - (saludo || 0) * 0.5); c.translate(0, -(saludo || 0) * 16);
    F(c, E(0, 0, 48, 9), GR[0]);
    F(c, function (k) { k.moveTo(-26, 0); k.lineTo(-22, -34); k.quadraticCurveTo(0, -44, 22, -34); k.lineTo(26, 0); k.closePath(); }, GR[1]);
    F(c, R(-25, -10, 50, 8, 0), GR[4]);
    c.restore();
    c.restore();
  }
  function gota(c, x, y, r) {
    c.save(); c.shadowColor = ORO; c.shadowBlur = r * 2.2;
    F(c, function (k) { k.moveTo(x, y - r * 1.6); k.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x, y + r); k.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.6); }, ORO);
    c.restore();
  }
  ESTILOS.noir = {
    fondo: function (e, c) {
      todo(c, e, lin(c, 0, 0, 0, e.H, ["#2c2c31", "#121214"]));
      c.strokeStyle = "rgba(210,210,220,.22)"; c.lineWidth = Math.max(1, e.u * 0.14);
      c.beginPath();
      for (var i = 0; i < 140; i++) {
        var y = ((azar(i + 3) + e.t * (1.3 + azar(i) * 0.6)) % 1) * e.H * 1.25 - e.H * 0.1, x = azar(i) * e.W * 1.3 - y * 0.18;
        c.moveTo(x, y); c.lineTo(x - e.u * 0.7, y + e.u * 4.5);
      }
      c.stroke();
    },
    escena: function (c, e) {
      var t = e.t, lt = e.lt;
      F(c, R(-500, 770, 2600, 1500, 0), GR[0]);
      if (e.b === 0) {
        L(c, [380, 790, 380, 170], GR[1], 18); L(c, [380, 180, 400, 150, 500, 150], GR[1], 12);
        F(c, P([470, 150, 540, 150, 560, 196, 450, 196]), GR[1]);
        F(c, E(505, 198, 42, 8), "#fffbe8");
        F(c, P([470, 200, 540, 200, 920, 790, 120, 790]), lin(c, 0, 200, 0, 790, ["rgba(255,250,232,.42)", "rgba(255,250,232,.05)"]));
        F(c, E(505, 820, 260, 20), "rgba(255,250,232,.12)");
        L(c, [700, 790, 690, 660, 705, 530], GR[3], 12);
        F(c, E(650, 670, 46, 14, -0.5), GR[3]);
        for (var p = 0; p < 7; p++) { var a = p * TAU / 7; F(c, E(705 + Math.cos(a) * 46, 470 + Math.sin(a) * 46, 40, 22, a), p % 2 ? GR[5] : GR[4]); }
        F(c, C(705, 470, 26), GR[2]);
        var k = sal(lt / 1.8);
        abejaN(c, bz(1350, 1000, 800, k), bz(260, 140, 370, k), 1, t, -1);
        if (lt > 1.6) gota(c, 760, 420 + Math.sin(t * 3) * 4, 12 * sal((lt - 1.6) / 0.4));
      } else if (e.b === 1) {
        F(c, R(150, 120, 380, 660, 0), GR[1]); F(c, R(1100, 60, 520, 720, 0), GR[1]);
        [[200, 200], [330, 200], [200, 360], [1180, 160], [1330, 300], [1460, 160]].forEach(function (w, n) {
          F(c, R(w[0], w[1], 90, 120, 0), n === 4 ? "rgba(255,240,200,.55)" : GR[2]);
          L(c, [w[0] + 45, w[1], w[0] + 45, w[1] + 120], GR[1], 5);
        });
        L(c, [520, 180, 1110, 180], GR[3], 14);
        L(c, [820, 186, 820, 230], GR[3], 6);
        for (var n = 0; n < 5; n++) S(c, E(820, 270 + n * 46, 96 - Math.abs(n - 2) * 16, 26), GR[4], 9);
        F(c, E(820, 380, 24, 18), ORO);
        F(c, E(820, 380, 60, 40), "rgba(240,168,28,.15)");
        abejaN(c, 640, 540, 0.9, t, 1); abejaN(c, 1000, 520, 0.9, t + 1, -1, sal((lt - 1.2) / 0.3) * (1 - sal((lt - 2) / 0.3)));
        var va = (Math.sin(t * 2.2) + 1) / 2;
        gota(c, lerp(720, 920, va), 500 - Math.sin(va * Math.PI) * 50, 11);
      } else if (e.b === 2) {
        var v = agua(e);
        F(c, E(800, 450, 700, 380), rad(c, 800, 420, 40, 700, ["rgba(255,248,225,.3)", "rgba(255,248,225,0)"]));
        c.save(); c.translate(800, 450); c.rotate(-0.04);
        F(c, R(-430, -300, 860, 560, 6), GR[5]);
        F(c, R(-430, -300, 860, 560, 6), lin(c, -430, -300, 430, 260, ["rgba(0,0,0,0)", "rgba(0,0,0,.35)"]));
        texto(c, "EXPEDIENTE  N.º 18", -390, -250, 34, "Special Elite", GR[1], 400, "left");
        L(c, [-390, -220, 380, -220], GR[3], 2);
        texto(c, "Sospechoso: el agua del néctar", -390, -170, 30, "Special Elite", GR[1], 400, "left");
        texto(c, "Lo echan batiendo las alas.", -390, -125, 30, "Special Elite", GR[1], 400, "left");
        c.save(); c.translate(-210, 70); c.rotate(0.06);
        F(c, R(-170, -110, 340, 250, 0), "#f4f4f0"); F(c, R(-150, -90, 300, 180, 0), GR[2]);
        for (var f = 0; f < 3; f++) for (var cc = 0; cc < 5; cc++) {
          var hx = -110 + cc * 56 + (f % 2) * 28, hy = -50 + f * 48;
          F(c, Hx(hx, hy, 26), GR[3]);
          if ((f * 5 + cc) / 15 < (70 - v) / 52) F(c, Hx(hx, hy, 20), ORO); else F(c, Hx(hx, hy, 20), GR[1]);
        }
        L(c, [-120, -120, -120, -60], GR[4], 7);
        c.restore();
        var escrito = clamp((lt - 0.3) / 0.6);
        tipo(c, 170, "Special Elite", 400); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = GR[0];
        c.fillText((Math.round(v) + "%").slice(0, Math.max(1, Math.ceil(escrito * 3))), 200, 40);
        texto(c, "de agua", 200, 150, 40, "Special Elite", GR[2], 400);
        S(c, E(200, 40, 190, 110, -0.08), "rgba(170,20,20," + clamp((lt - 2.2) / 0.3) * 0.8 + ")", 6);
        c.restore();
      } else {
        F(c, R(-500, 620, 2600, 200, 0), GR[2]); F(c, R(-500, 620, 2600, 14, 0), GR[4]);
        L(c, [1150, 620, 1220, 300], GR[1], 12); F(c, P([1160, 260, 1320, 260, 1290, 330, 1190, 330]), GR[1]);
        F(c, P([1190, 330, 1290, 330, 1420, 620, 980, 620]), "rgba(255,250,232,.18)");
        var frasco = R(650, 300, 260, 320, 40);
        F(c, frasco, "rgba(200,200,210,.12)");
        c.save(); c.beginPath(); frasco(c); c.clip();
        var nv = sal(lt / 1.4);
        c.shadowColor = ORO; c.shadowBlur = 40;
        F(c, R(640, 620 - 300 * nv, 280, 320, 0), lin(c, 0, 320, 0, 620, ["#ffc24a", "#c97a0c"]));
        c.restore();
        S(c, frasco, "rgba(230,230,235,.7)", 5);
        F(c, R(672, 330, 16, 250, 8), "rgba(255,255,255,.4)");
        F(c, R(630, 262, 300, 48, 10), GR[1]);
        F(c, R(700, 430, 160, 80, 4), GR[6]);
        texto(c, "MIEL", 780, 472, 46, "Special Elite", GR[0], 400);
        abejaN(c, 1000, 220, 0.8, t, -1, sal((lt - 1.4) / 0.3) * (1 - sal((lt - 2.4) / 0.3)));
      }
    },
    encima: function (e, c) {
      c.save(); c.translate(e.W * 0.55, e.H * 0.4); c.rotate(-0.42);
      c.fillStyle = "rgba(0,0,0,.28)";
      for (var i = -14; i < 14; i++) c.fillRect(-e.W, i * e.u * 9, e.W * 2, e.u * 4.2);
      c.restore();
      grano(e, c, 0.28); vineta(e, c, 0.75);
      if (azar(Math.floor(e.t * 24)) > 0.93) { c.fillStyle = "rgba(255,255,255,.05)"; c.fillRect(0, 0, e.W, e.H); }
      var barra = e.H * (e.vertical ? 0.1 : 0.128);
      c.fillStyle = "#000"; c.fillRect(0, 0, e.W, barra); c.fillRect(0, e.H - barra, e.W, barra);
    },
    titulo: function (e, c, s) {
      var barra = e.H * (e.vertical ? 0.1 : 0.128);
      texto(c, s.toUpperCase(), e.W / 2, barra / 2, Math.min(barra * 0.32, e.u * 3), "Special Elite", "#bdbdbd", 400);
    },
    leyenda: function (e, c, z) {
      var barra = e.H * (e.vertical ? 0.1 : 0.128);
      if (!e.soloTexto) z = { x: e.W / 2, y: e.H - barra / 2, w: e.W * 0.84, h: barra * 0.8 };
      var m = medir(c, e.txt, e.F, 400, z.w, z.h, e.soloTexto ? e.u * 8 : barra * 0.48, 1.1);
      c.globalAlpha = clamp(e.lt / 0.5);
      renglones(c, m, z.x, z.y, function (l, x, y) { c.fillStyle = e.soloTexto && e.cfg.acento ? claro(e.cfg.acento) : "#f1f1ee"; c.textAlign = "center"; c.fillText(l, x, y); });
    }
  };

  /* ═════════════ 06 · Pixel de 8 bits ═════════════
     Sprites de bloques, movimiento a 12 cuadros, marcador de juego y diálogo con texto que se tipea. */
  function spr(c, filas, x, y, k, pal, espejo) {
    x = Math.round(x / k) * k; y = Math.round(y / k) * k;
    var w = filas[0].length;
    for (var r = 0; r < filas.length; r++) for (var col = 0; col < w; col++) {
      var ch = filas[r][espejo ? w - 1 - col : col];
      if (ch !== "." && pal[ch]) { c.fillStyle = pal[ch]; c.fillRect(x + col * k, y + r * k, k + 0.6, k + 0.6); }
    }
  }
  var ABEJA_ARRIBA = ["....ww..ww....", "...wwww.wwww..", "....wwwwwww...", "..kkkkkkkkkk..", ".kyykyykyyyyk.", "kkyykyykyykyyk", ".kyykyykyyyyk.", "..kkkkkkkkkk..", "...k..k..k...."];
  var ABEJA_ABAJO = ["..............", "..............", "...wwwwwwwww..", "..kkkkkkkkkk..", ".kyykyykyyyyk.", "kkyykyykyykyyk", ".kyykyykyyyyk.", "..kkkkkkkkkk..", "...k..k..k...."];
  var FLOR8 = ["...ppp...", "..ppppp..", ".ppooopp.", ".ppooopp.", ".ppooopp.", "..ppppp..", "...ppp...", "....g....", ".gg.g....", "..ggg.gg.", "....ggg..", "....g...."];
  var COLMENA8 = [".....kk.....", "....oooo....", "...oOOOOo...", "..oooooooo..", ".oOOOOOOOOo.", ".oooooooooo.", "oOOOOOOOOOOo", "oooookkooooo", ".OOOkkkkOOO.", "..oooooooo..", "...OOOOOO..."];
  var PAL8 = { k: "#20142c", y: "#ffcc33", w: "#e9f6ff", p: "#ff5c8a", o: "#f0a830", O: "#c97c14", g: "#2fa84f" };
  var PAL8B = { k: "#20142c", y: "#ffcc33", w: "#e9f6ff", p: "#8f6bff", o: "#ffd23f", g: "#2fa84f" };
  function abeja8(c, x, y, k, t, espejo) { spr(c, Math.floor(t * 12) % 2 ? ABEJA_ARRIBA : ABEJA_ABAJO, x, y, k, PAL8, espejo); }
  function piso8(c) {
    for (var x = -400; x < 2000; x += 40) {
      c.fillStyle = "#3cc85a"; c.fillRect(x, 740, 40.6, 20);
      c.fillStyle = "#2a9a46"; c.fillRect(x + 20, 740, 20.6, 10);
      for (var y = 760; y < 2200; y += 40) {
        c.fillStyle = (x / 40 + y / 40) % 2 ? "#b86b35" : "#a95f2e"; c.fillRect(x, y, 40.6, 40.6);
        c.fillStyle = "#7d4420"; c.fillRect(x + ((y / 40) % 2 ? 0 : 20), y + 30, 10, 10);
      }
    }
  }
  function nube8(c, x, y) {
    c.fillStyle = "#ffffff";
    [[0, 20, 160, 40], [30, 0, 60, 30], [90, 0, 40, 30], [20, 60, 120, 10]].forEach(function (r) { c.fillRect(x + r[0], y + r[1], r[2], r[3]); });
    c.fillStyle = "#cfe8ff"; c.fillRect(x + 20, y + 60, 120, 10);
  }
  function hud8(e, c, nivel, rotulo) {
    if (e.objeto) return;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    var k = Math.max(2, Math.round(e.u * 0.5)), x = e.W - e.u * 3 - 10 * k * 3, y = e.u * 3;
    tipo(c, e.u * 1.8, "Press Start 2P", 400); c.textAlign = "left"; c.textBaseline = "top";
    c.fillStyle = "#20142c"; c.fillText(rotulo, x + k, y + k); c.fillStyle = "#fff"; c.fillText(rotulo, x, y);
    for (var i = 0; i < 10; i++) {
      c.fillStyle = "#20142c"; c.fillRect(x + i * k * 3, y + e.u * 3, k * 2.6, k * 4);
      c.fillStyle = i < Math.round(nivel * 10) ? "#ffcc33" : "#5a4a78"; c.fillRect(x + i * k * 3 + k * 0.4, y + e.u * 3 + k * 0.4, k * 1.8, k * 3.2);
    }
    c.restore();
  }
  ESTILOS.pixel = {
    fondo: function (e, c) {
      var bandas = ["#5aa7ff", "#6cb6ff", "#82c4ff", "#9bd2ff", "#b7e0ff"], q = Math.max(2, Math.round(e.u * 0.6));
      for (var i = 0; i < bandas.length; i++) {
        c.fillStyle = bandas[i]; c.fillRect(0, (e.H * i) / bandas.length, e.W, e.H / bandas.length + 1);
        if (i < bandas.length - 1) {
          c.fillStyle = bandas[i + 1];
          var y0 = (e.H * (i + 1)) / bandas.length - q * 2;
          for (var x = 0; x < e.W; x += q * 2) { c.fillRect(x, y0, q, q); c.fillRect(x + q, y0 + q, q, q); }
        }
      }
    },
    escena: function (c, e) {
      var t = Math.floor(e.t * 12) / 12, lt = Math.floor(e.lt * 12) / 12, b = e.b;
      nube8(c, 200 + ((t * 20) % 200), 120); nube8(c, 1100 - ((t * 14) % 200), 200);
      c.fillStyle = "#ffe14d"; c.fillRect(1120, 60, 100, 100); c.fillStyle = "#ffb020"; c.fillRect(1140, 80, 60, 60);
      piso8(c);
      if (b === 0) {
        spr(c, FLOR8, 380, 572, 14, PAL8B); spr(c, FLOR8, 1240, 572, 14, PAL8B);
        spr(c, FLOR8, 820, 420, 30, PAL8);
        var k = sal(lt / 1.8);
        abeja8(c, bz(260, 600, 860, k), bz(220, 120, 330, k), 14, t);
        if (lt > 1.8) {
          var s = (lt - 1.8) % 1.2;
          texto(c, "+1", 1080, 320 - s * 80, 44, "Press Start 2P", "#fff", 400);
        }
      } else if (b === 1) {
        c.fillStyle = "#7d4420"; c.fillRect(1180, 200, 70, 540); c.fillRect(840, 200, 400, 40);
        c.fillStyle = "#2fa84f"; c.fillRect(1080, 80, 300, 130); c.fillRect(1120, 40, 200, 60);
        c.fillStyle = "#24873d"; c.fillRect(1100, 170, 260, 30);
        spr(c, COLMENA8, 860, 240, 18, PAL8);
        abeja8(c, 480, 470, 12, t); abeja8(c, 700, 450, 12, t + 0.04, true);
        var va = (Math.floor(lt * 6) % 8) / 7;
        c.fillStyle = "#ffcc33"; c.fillRect(Math.round(lerp(660, 700, va) / 12) * 12, 520, 24, 24);
      } else if (b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52, K = 12;
        for (var f = 0; f < 4; f++) for (var cc = 0; cc < 7; cc++) {
          var x = 300 + cc * 96 + (f % 2) * 48, y = 330 + f * 84;
          c.fillStyle = "#c97c14"; c.fillRect(x, y, 84, 72);
          c.fillStyle = "#4a2c10"; c.fillRect(x + K, y + K, 84 - K * 2, 72 - K * 2);
          var lleno = clamp(nivel * 1.4 - (3 - f) * 0.1 - cc * 0.03);
          var filas = Math.round(lleno * 4);
          c.fillStyle = "#ffcc33"; c.fillRect(x + K, y + 72 - K - filas * K, 84 - K * 2, filas * K);
          if (lleno >= 1) { c.fillStyle = "#fff1a8"; c.fillRect(x + K, y + K, 84 - K * 2, K); }
        }
        for (var a = 0; a < 3; a++) abeja8(c, 380 + a * 230, 200 + (Math.floor(t * 6 + a) % 2) * 12, 12, t + a * 0.08);
        c.fillStyle = "#20142c"; c.fillRect(1060, 300, 300, 220);
        c.fillStyle = "#fff"; c.fillRect(1072, 312, 276, 196); c.fillStyle = "#20142c"; c.fillRect(1084, 324, 252, 172);
        texto(c, "AGUA", 1210, 370, 30, "Press Start 2P", "#9bd2ff", 400);
        texto(c, Math.round(v) + "%", 1210, 440, 54, "Press Start 2P", "#ffcc33", 400);
      } else {
        var nv = sal(lt / 1.4), K2 = 20;
        c.fillStyle = "#20142c"; c.fillRect(640, 280, 320, 400);
        c.fillStyle = "#e9f6ff"; c.fillRect(660, 300, 280, 360);
        var rows = Math.round(nv * 16);
        c.fillStyle = "#ffcc33"; c.fillRect(680, 640 - rows * K2, 240, rows * K2 + 20);
        c.fillStyle = "#f0a830"; c.fillRect(680, 640, 240, 20);
        c.fillStyle = "#ffffff"; c.fillRect(690, 320, 20, 120);
        c.fillStyle = "#20142c"; c.fillRect(620, 220, 360, 80);
        c.fillStyle = "#e84a4a"; c.fillRect(640, 240, 320, 40);
        if (lt > 1.4 && Math.floor(lt * 4) % 2 === 0) texto(c, "¡NIVEL COMPLETO!", 800, 140, 48, "Press Start 2P", "#fff", 400);
        for (var z = 0; z < 6; z++) if ((Math.floor(t * 6) + z) % 3 === 0) {
          var sx = 800 + Math.cos(z * 1.05) * 300, sy = 440 + Math.sin(z * 1.05) * 230;
          c.fillStyle = "#fff"; c.fillRect(sx - 6, sy - 18, 12, 36); c.fillRect(sx - 18, sy - 6, 36, 12);
        }
        var ang = Math.floor(t * 8) / 8;
        abeja8(c, 800 + Math.cos(ang) * 360, 420 + Math.sin(ang * 2) * 80, 12, t, Math.sin(ang) > 0);
      }
    },
    encima: function (e, c) {
      var b = e.b, nivel = b === 2 ? 1 - (agua(e) - 18) / 52 : b === 3 ? 1 : clamp((b + e.p) / 3);
      if (!e.soloTexto) hud8(e, c, nivel, "NÉCTAR");
    },
    titulo: function (e, c, s, x, y) {
      tipo(c, e.u * 1.8, "Press Start 2P", 400); c.textAlign = "left"; c.textBaseline = "top";
      c.fillStyle = "#20142c"; c.fillText(s, x + e.u * 0.4, y + e.u * 0.4); c.fillStyle = "#fff"; c.fillText(s, x, y);
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 400, z.w * 0.86, z.h * 0.7, e.u * 3, 1.7);
      var w = Math.max(m.ancho, z.w * 0.6) + e.u * 6, h = m.alto + e.u * 4, x = z.x - w / 2, y = z.y - h / 2, k = Math.max(2, Math.round(e.u * 0.5));
      c.fillStyle = "#fff"; c.fillRect(x, y, w, h);
      c.fillStyle = "#20142c"; c.fillRect(x + k, y + k, w - k * 2, h - k * 2);
      c.fillStyle = ac(e, "#fff"); c.fillRect(x + k * 2, y + k * 2, w - k * 4, h - k * 4);
      c.fillStyle = "#20142c"; c.fillRect(x + k * 3, y + k * 3, w - k * 6, h - k * 6);
      var letras = Math.floor((e.lt - 0.15) * 30), cuenta = 0;
      renglones(c, m, x + e.u * 3, z.y, function (l, lx, ly) {
        var n = clamp(letras - cuenta, 0, l.length); cuenta += l.length;
        c.textAlign = "left"; c.fillStyle = "#fff"; c.fillText(l.slice(0, n), lx, ly);
      });
      if (letras > cuenta && Math.floor(e.t * 3) % 2) { c.fillStyle = "#ffcc33"; c.beginPath(); c.moveTo(x + w - e.u * 4, y + h - e.u * 2.6); c.lineTo(x + w - e.u * 2.4, y + h - e.u * 2.6); c.lineTo(x + w - e.u * 3.2, y + h - e.u * 1.7); c.fill(); }
    }
  };

  /* ═════════════ 07 · Plastilina ═════════════
     Masa con brillo suave y huellas, ojos saltones, sombra de contacto y movimiento a 12 cuadros con temblor. */
  function masa(c, forma, color, brillo) {
    if (brillo === undefined) brillo = 0.4;
    F(c, forma, color);
    c.save(); c.beginPath(); forma(c); c.clip();
    /* sombra abajo a la derecha: lo que no tapa una copia corrida hacia arriba */
    c.beginPath(); c.rect(-5000, -5000, 10000, 10000); c.translate(-9, -11); forma(c); c.translate(9, 11);
    c.fillStyle = "rgba(90,40,20,.2)"; c.fill("evenodd");
    /* brillo arriba a la izquierda: el borde de una copia corrida hacia abajo */
    c.translate(7, 9); c.beginPath(); forma(c);
    c.strokeStyle = "rgba(255,255,255," + brillo * 0.35 + ")"; c.lineWidth = 16; c.stroke();
    c.strokeStyle = "rgba(255,255,255," + brillo * 0.7 + ")"; c.lineWidth = 5; c.stroke();
    c.restore();
  }
  function contacto(c, x, y, rx) {
    c.save(); c.translate(x, y); c.scale(1, 0.22);
    F(c, C(0, 0, rx), rad(c, 0, 0, 0, rx, ["rgba(70,30,20,.42)", "rgba(70,30,20,0)"]));
    c.restore();
  }
  function churro(c, p, color, ancho) {
    L(c, p, tono(color, -0.25), ancho); L(c, p.map(function (v, i) { return v - (i % 2 ? 2 : 1); }), color, ancho * 0.8);
    L(c, p.map(function (v, i) { return v - (i % 2 ? ancho * 0.22 : ancho * 0.1); }), "rgba(255,255,255,.35)", ancho * 0.22);
  }
  function abejaM(c, x, y, s, t, dir) {
    var q = Math.floor(t * 12);
    c.save(); c.translate(x + (azar(q) - 0.5) * 3, y + (azar(q + 5) - 0.5) * 3); c.scale(s * (dir || 1), s);
    var al = q % 2 ? -0.35 : 0.15;
    [[-16, -30, -0.4], [14, -34, 0.3]].forEach(function (w) { c.save(); c.translate(w[0], w[1]); c.rotate(w[2] + al); masa(c, E(0, -30, 22, 32), "#bfe3f2", 0.5); c.restore(); });
    masa(c, E(-4, 8, 62, 46), "#ffc93a");
    c.save(); c.beginPath(); E(-4, 8, 62, 46)(c); c.clip();
    churro(c, [-30, -40, -38, 8, -30, 56], "#3b2b25", 16); churro(c, [2, -42, -6, 8, 2, 58], "#3b2b25", 16);
    c.restore();
    masa(c, P([-62, 2, -84, 12, -62, 20]), "#3b2b25");
    masa(c, C(56, -2, 34), "#ffc93a");
    var mira = (azar(q + 1) - 0.5) * 4;
    [[48, -12, 15], [74, -10, 13]].forEach(function (o) { masa(c, C(o[0], o[1], o[2]), "#fffdf6", 0.2); F(c, C(o[0] + 4 + mira, o[1] + 3, o[2] * 0.5), "#1d1512"); F(c, C(o[0] + 2 + mira, o[1], 2.4), "#fff"); });
    churro(c, [50, 16, 62, 26, 76, 14], "#3b2b25", 6);
    churro(c, [46, -34, 40, -56, 30, -68], "#3b2b25", 7); churro(c, [66, -34, 74, -56, 84, -66], "#3b2b25", 7);
    masa(c, C(30, -70, 8), "#ff6f61"); masa(c, C(84, -68, 8), "#ff6f61");
    c.restore();
  }
  ESTILOS.plastilina = {
    fondo: function (e, c) {
      todo(c, e, lin(c, 0, 0, 0, e.H, ["#ffd9b8", "#f9c39a", "#eea47a", "#e7956a"]));
      c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(0, e.H * 0.6, e.W, e.H * 0.04);
    },
    escena: function (c, e) {
      var t = Math.floor(e.t * 12) / 12, lt = Math.floor(e.lt * 12) / 12;
      if (e.b === 0) {
        contacto(c, 960, 744, 150);
        masa(c, P([860, 560, 1060, 560, 1036, 740, 884, 740]), "#d9714a");
        masa(c, R(844, 536, 232, 44, 18), "#e8825a");
        churro(c, [960, 540, 950, 420, 965, 330], "#4fa35a", 18);
        masa(c, E(905, 450, 50, 18, -0.5), "#5cb867"); masa(c, E(1015, 410, 46, 16, 0.5), "#5cb867");
        for (var p = 0; p < 7; p++) { var a = p * TAU / 7; masa(c, C(965 + Math.cos(a) * 58, 290 + Math.sin(a) * 58, 40), "#ff7aa8"); }
        masa(c, C(965, 290, 36), "#ffd23f");
        var k = sal(lt / 1.8);
        contacto(c, bz(300, 600, 820, k), 748, 60);
        abejaM(c, bz(300, 600, 820, k), bz(250, 120, 230, k), 1, e.t, 1);
        if (lt > 1.8) masa(c, C(880, 300 - Math.min(1, lt - 1.8) * 20, 12), "#ffa726");
      } else if (e.b === 1) {
        contacto(c, 1000, 746, 220);
        masa(c, R(800, 600, 400, 40, 14), "#b07a4f"); masa(c, R(830, 640, 30, 106, 10), "#9a6842"); masa(c, R(1140, 640, 30, 106, 10), "#9a6842");
        for (var n = 0; n < 6; n++) { var rw = 150 - Math.abs(n - 2.5) * 22 - (n < 2 ? 20 : 0); churro(c, [1000 - rw, 580 - n * 50, 1000, 560 - n * 50 - 4, 1000 + rw, 580 - n * 50], n % 2 ? "#e9a53a" : "#f2b84e", 52); }
        masa(c, E(1000, 556, 30, 24), "#3b2b25", 0.1);
        abejaM(c, 520, 440, 0.95, e.t, 1); abejaM(c, 740, 420, 0.95, e.t + 0.3, -1);
        contacto(c, 520, 746, 60); contacto(c, 740, 746, 60);
        var va = (Math.floor(lt * 4) % 4) / 3;
        masa(c, C(lerp(590, 670, va), 400, 13), "#ffa726");
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52;
        contacto(c, 620, 748, 330);
        masa(c, R(300, 300, 640, 440, 50), "#f6d27a", 0.3);
        for (var f = 0; f < 4; f++) for (var cc = 0; cc < 5; cc++) {
          var hx = 390 + cc * 112 + (f % 2) * 56, hy = 370 + f * 96;
          if (hx > 900) continue;
          var lleno = clamp(nivel * 1.5 - (f * 5 + cc) * 0.035);
          masa(c, Hx(hx, hy, 50), lleno > 0.5 ? "#f39a1f" : "#fff0b8", 0.35);
        }
        for (var a2 = 0; a2 < 3; a2++) abejaM(c, 420 + a2 * 220, 200, 0.75, e.t + a2 * 0.2, 1);
        contacto(c, 1210, 748, 170);
        masa(c, R(1050, 330, 320, 300, 60), "#fff3dc", 0.4);
        tipo(c, 130, "Fredoka", 700); c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = "#a8441f"; c.fillText(Math.round(v) + "%", 1210, 470); c.fillStyle = "#ef6a3a"; c.fillText(Math.round(v) + "%", 1210, 462);
        texto(c, "de agua", 1210, 570, 40, "Fredoka", "#a8441f", 700);
      } else {
        contacto(c, 800, 748, 200);
        masa(c, function (k) { k.moveTo(660, 360); k.bezierCurveTo(600, 420, 600, 740, 800, 740); k.bezierCurveTo(1000, 740, 1000, 420, 940, 360); k.closePath(); }, "#e07a3c");
        masa(c, R(640, 320, 320, 60, 24), "#f08c4a");
        masa(c, R(700, 470, 200, 110, 30), "#fff3dc", 0.3);
        tipo(c, 64, "Fredoka", 700); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#a8441f"; c.fillText("MIEL", 800, 528);
        var oscila = Math.sin(Math.floor(e.t * 12) / 12 * 2) * 0.08;
        c.save(); c.translate(860, 330); c.rotate(0.5 + oscila);
        churro(c, [0, 0, 0, -260], "#b07a4f", 20);
        for (var r = 0; r < 4; r++) masa(c, E(0, 30 + r * 22, 40 - r * 2, 14), "#c98a5a");
        c.restore();
        var gc = (e.lt % 1.2) / 1.2;
        masa(c, function (k) { k.save(); k.translate(830, 440 + gc * 260); lagrima(36, 16)(k); k.restore(); }, "#ffae2b");
        abejaM(c, 1120, 330, 0.85, e.t, -1);
        for (var h = 0; h < 3; h++) { var hy2 = 300 - ((e.lt * 0.5 + h / 3) % 1) * 160; c.save(); c.translate(560 + h * 60, hy2); c.scale(0.7, 0.7); masa(c, P([0, 18, -26, -6, -14, -22, 0, -10, 14, -22, 26, -6]), "#ff6f8a"); c.restore(); }
      }
    },
    encima: function (e, c) { grano(e, c, 0.1); },
    titulo: function (e, c, s, x, y) {
      tipo(c, e.u * 2.6, e.F, 700); var w = c.measureText(s).width + e.u * 4;
      masa(c, R(x, y, w, e.u * 5.6, e.u * 2.8), "#fff3dc", 0.3);
      c.fillStyle = "#a8441f"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(s, x + e.u * 2, y + e.u * 2.9);
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 700, z.w * 0.9, z.h * 0.8, e.u * 5.6);
      var w = m.ancho + e.u * 6, h = m.alto + e.u * 3.4;
      var ent = rebote(e.lt / 0.45);
      c.translate(z.x, z.y); c.scale(ent, ent); c.translate(-z.x, -z.y);
      contacto(c, z.x, z.y + h / 2 + e.u * 0.6, w * 0.5);
      masa(c, R(z.x - w / 2, z.y - h / 2, w, h, h / 2.2), "#fff3dc", 0.35);
      renglones(c, m, z.x, z.y, function (l, x, y) { c.textAlign = "center"; var a = e.cfg.acento && firme(e.cfg.acento); c.fillStyle = a ? tono(a, -0.4) : "#a8441f"; c.fillText(l, x, y + e.u * 0.4); c.fillStyle = a || "#ef6a3a"; c.fillText(l, x, y); });
    }
  };

  /* ═════════════ 08 · Diorama de papel ═════════════
     Capas de papel con sombra entre ellas, bordes cortados a tijera y personajes colgados de un hilo. */
  var PAPEL = { crema: "#fbf3e4", menta: "#a8dcc8", verde: "#4f9e8c", verde2: "#2f7466", coral: "#ff8a6b", mostaza: "#f2b134", azul: "#26355e", rosa: "#f7a8b8" };
  function capa(c, forma, color, prof) {
    c.save(); c.shadowColor = "rgba(50,35,30,.32)"; c.shadowBlur = 8 + prof * 6; c.shadowOffsetY = 3 + prof * 3; c.shadowOffsetX = 1 + prof;
    F(c, forma, color); c.restore();
  }
  function colinaP(y, amp, sem) {
    var p = [-500, 2200];
    for (var x = -500; x <= 2100; x += 50) p.push(x, y + Math.sin(x / 260 + sem) * amp + Math.sin(x / 90 + sem * 2) * amp * 0.25);
    p.push(2100, 2200);
    return temblor(p, 3, sem * 10);
  }
  function colgada(c, ax, ay, largoHilo, t, fn) {
    var ang = Math.sin(t * 1.6) * 0.12;
    c.save(); c.translate(ax, ay); c.rotate(ang);
    L(c, [0, 0, 0, largoHilo], "rgba(90,74,64,.8)", 2.5);
    c.translate(0, largoHilo); fn(); c.restore();
  }
  function abejaP(c, s, t) {
    c.save(); c.scale(s, s);
    var al = Math.sin(t * 10) * 0.25;
    capa(c, function (k) { k.save(); k.translate(-14, -34); k.rotate(-0.4 + al); E(0, -28, 22, 32)(k); k.restore(); }, "#ffffff", 1);
    capa(c, E(-4, 10, 62, 44), PAPEL.mostaza, 1);
    capa(c, R(-34, -30, 18, 80, 8), PAPEL.azul, 0.5); capa(c, R(-2, -32, 18, 84, 8), PAPEL.azul, 0.5);
    capa(c, P([-62, 4, -88, 14, -62, 22]), PAPEL.azul, 0.5);
    capa(c, C(56, 0, 32), PAPEL.mostaza, 1);
    F(c, C(66, -6, 6), PAPEL.azul); F(c, C(52, 12, 6), PAPEL.rosa);
    capa(c, function (k) { k.save(); k.translate(12, -36); k.rotate(0.3 - al); E(0, -26, 20, 30)(k); k.restore(); }, "#ffffff", 1.5);
    c.restore();
  }
  ESTILOS.diorama = {
    fondo: function (e, c) { todo(c, e, "#f3ead8"); },
    escena: function (c, e) {
      var t = e.t, lt = e.lt, px = Math.sin(t * 0.5) * 10;
      c.save(); c.translate(px * 0.3, 0); capa(c, P(colinaP(560, 40, 1)), PAPEL.menta, 1); c.restore();
      c.save(); c.translate(px * 0.6, 0); capa(c, P(colinaP(650, 30, 2)), PAPEL.verde, 2); c.restore();
      if (e.b === 0) {
        colgada(c, 1340, -100, 260, t * 0.7, function () {
          c.save(); c.rotate(t * 0.3);
          for (var r = 0; r < 10; r++) { c.save(); c.rotate(r * TAU / 10); capa(c, P([-14, -70, 0, -100, 14, -70]), PAPEL.mostaza, 1); c.restore(); }
          c.restore();
          capa(c, C(0, 0, 60), PAPEL.coral, 2);
        });
        capa(c, R(986, 470, 22, 330, 8), PAPEL.verde2, 3);
        capa(c, E(940, 600, 60, 20, -0.5), PAPEL.verde, 3);
        for (var p = 0; p < 8; p++) { var a = p * TAU / 8; capa(c, E(997 + Math.cos(a) * 70, 400 + Math.sin(a) * 70, 62, 34, a), PAPEL.coral, 3); }
        for (var p2 = 0; p2 < 8; p2++) { var a2 = p2 * TAU / 8 + 0.4; capa(c, E(997 + Math.cos(a2) * 40, 400 + Math.sin(a2) * 40, 40, 22, a2), PAPEL.rosa, 4); }
        capa(c, C(997, 400, 30), PAPEL.mostaza, 5);
        var k = sal(lt / 1.8);
        colgada(c, lerp(380, 860, k), -100, 400 + Math.sin(k * Math.PI) * -60, t, function () { abejaP(c, 1, t); });
      } else if (e.b === 1) {
        capa(c, R(1180, 160, 60, 640, 10), "#9c6b4e", 3);
        capa(c, R(860, 210, 380, 36, 14), "#9c6b4e", 3);
        capa(c, C(1240, 140, 150), PAPEL.verde2, 3); capa(c, C(1120, 170, 100), PAPEL.verde, 4);
        for (var n = 0; n < 5; n++) capa(c, R(900 - (110 - Math.abs(n - 2) * 18), 250 + n * 56, 2 * (110 - Math.abs(n - 2) * 18), 62, 30), n % 2 ? "#e9a227" : PAPEL.mostaza, 4 + n * 0.3);
        F(c, E(900, 470, 26, 20), PAPEL.azul);
        colgada(c, 500, -100, 520, t, function () { abejaP(c, 0.9, t); });
        colgada(c, 700, -100, 500, t + 1.4, function () { c.scale(-1, 1); abejaP(c, 0.9, t); });
        var va = (Math.sin(t * 2.2) + 1) / 2;
        capa(c, C(lerp(560, 650, va), 380 - Math.sin(va * Math.PI) * 30, 14), "#e98a1c", 5);
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52;
        capa(c, R(280, 260, 700, 500, 20), PAPEL.crema, 3);
        for (var f = 0; f < 4; f++) for (var cc = 0; cc < 6; cc++) {
          var hx = 360 + cc * 108 + (f % 2) * 54, hy = 340 + f * 100, idx = f * 6 + cc;
          if (hx > 940) continue;
          var sube = rebote((lt - idx * 0.06) / 0.4);
          if (sube <= 0) continue;
          var lleno = clamp(nivel * 1.5 - idx * 0.03);
          c.save(); c.translate(hx, hy); c.scale(sube, sube);
          capa(c, Hx(0, 0, 50), lleno > 0.5 ? "#e9921c" : PAPEL.mostaza, 3 + sube * 3);
          c.restore();
        }
        colgada(c, 620, -100, 260, t * 1.6, function () { abejaP(c, 0.8, t * 2); });
        var giro = Math.cos(clamp((lt % 1) * 6) * Math.PI);
        c.save(); c.translate(1240, 470); c.scale(Math.max(0.05, Math.abs(giro)), 1);
        capa(c, R(-170, -150, 340, 300, 16), PAPEL.azul, 4);
        texto(c, Math.round(v) + "%", 0, -20, 120, e.F, PAPEL.crema, 400);
        texto(c, "de agua", 0, 90, 40, e.F, PAPEL.mostaza, 400);
        c.restore();
      } else {
        var nv = sal(lt / 1.4);
        var frasco = R(640, 300, 320, 400, 50);
        capa(c, frasco, "rgba(255,255,255,.75)", 3);
        c.save(); c.beginPath(); frasco(c); c.clip();
        capa(c, P(temblor([600, 720 - 380 * nv, 700, 700 - 380 * nv, 800, 730 - 380 * nv, 900, 700 - 380 * nv, 1000, 720 - 380 * nv, 1000, 760, 600, 760], 4, 77)), "#f0a020", 4);
        c.restore();
        capa(c, R(616, 250, 368, 70, 20), PAPEL.azul, 5);
        capa(c, R(690, 470, 220, 100, 8), PAPEL.crema, 6);
        texto(c, "miel", 800, 520, 60, e.F, PAPEL.azul, 400);
        [[460, 220], [1140, 260], [1260, 160]].forEach(function (h, i) {
          colgada(c, h[0], -100, 300 + h[1] * 0.3, t + i, function () { capa(c, P([0, 30, -34, -4, -18, -30, 0, -14, 18, -30, 34, -4]), i % 2 ? PAPEL.coral : PAPEL.rosa, 3); });
        });
        colgada(c, 1080, -100, 470, t, function () { c.scale(-1, 1); abejaP(c, 0.85, t); });
      }
      c.save(); c.translate(px, 0); capa(c, P(colinaP(770, 16, 3)), PAPEL.verde2, 5); c.restore();
    },
    encima: function (e, c) { grano(e, c, 0.1); vineta(e, c, 0.25); },
    titulo: function (e, c, s, x, y) {
      tipo(c, e.u * 2.4, e.F, 400); var w = c.measureText(s).width + e.u * 5;
      L(c, [x + e.u * 2, 0, x + e.u * 2, y + e.u * 2.6], "rgba(90,74,64,.8)", Math.max(1, e.u * 0.2));
      capa(c, R(x, y, w, e.u * 5.2, e.u), PAPEL.crema, 1);
      F(c, C(x + e.u * 2, y + e.u * 2.6, e.u * 0.7), "#e8dcc4");
      texto(c, s, x + e.u * 3.6, y + e.u * 2.7, e.u * 2.4, e.F, PAPEL.azul, 400, "left");
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 400, z.w * 0.9, z.h * 0.8, e.u * 5.4);
      var w = m.ancho + e.u * 7, h = m.alto + e.u * 3.2, x = z.x - w / 2, y = z.y - h / 2;
      c.save(); c.translate(0, -(1 - sal(e.lt / 0.5)) * e.u * 6); c.globalAlpha = clamp(e.lt / 0.25);
      capa(c, P(temblor([x, y, x + w, y, x + w, y + h, x, y + h], e.u * 0.4, 5)), PAPEL.crema, 2);
      [[x + e.u, y, -0.5], [x + w - e.u, y, 0.5]].forEach(function (cinta) {
        c.save(); c.translate(cinta[0], cinta[1]); c.rotate(cinta[2]); F(c, R(-e.u * 3, -e.u, e.u * 6, e.u * 2, 0), e.cfg.acento ? e.cfg.acento + "b3" : "rgba(242,177,52,.6)"); c.restore();
      });
      renglones(c, m, z.x, z.y, function (l, lx, ly) { c.textAlign = "center"; c.fillStyle = e.soloTexto && e.cfg.acento ? firme(e.cfg.acento) : PAPEL.azul; c.fillText(l, lx, ly); });
      c.restore();
    }
  };
  /* ═════════════ 09 · Cartel de neón ═════════════
     Tubos de vidrio sobre ladrillo. Se anima como un cartel de verdad: prende con parpadeo y alterna tubos. */
  function tubo(c, forma, color, on, ancho) {
    ancho = ancho || 7;
    c.save(); c.beginPath(); forma(c);
    c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = ancho + 2; c.stroke();
    if (on > 0) {
      c.shadowColor = color; c.strokeStyle = color;
      c.shadowBlur = 34; c.lineWidth = ancho * 1.7; c.globalAlpha = on * 0.5; c.stroke();
      c.shadowBlur = 12; c.lineWidth = ancho; c.globalAlpha = on; c.stroke();
      c.shadowBlur = 0; c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = ancho * 0.35; c.stroke();
    }
    c.restore();
  }
  function prende(e, demora, sem) {
    var k = (e.lt - demora) / 0.35;
    if (k <= 0) return 0;
    if (k < 1) return azar(Math.floor(e.t * 30) + sem) > 0.45 ? 1 : 0.12;
    if (sem % 3 === 0 && azar(Math.floor(e.t * 8) + sem * 3) > 0.95) return 0.25;
    return 1;
  }
  function grampa(c, x, y) { F(c, R(x - 8, y - 4, 16, 8, 2), "#5d5763"); }
  function abejaNeon(c, x, y, s, on, ala, dir) {
    c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    tubo(c, E(-14, -42, 22, 32, -0.4), "#7fe7ff", ala ? on : 0, 6);
    tubo(c, E(-10, -22, 30, 16, -0.25), "#7fe7ff", ala ? 0 : on, 6);
    tubo(c, E(-6, 6, 58, 40), "#ffd23f", on, 8);
    tubo(c, function (k) { k.moveTo(-26, -30); k.quadraticCurveTo(-34, 6, -26, 42); k.moveTo(4, -33); k.quadraticCurveTo(-4, 6, 4, 45); }, "#ffb21f", on, 7);
    tubo(c, C(56, -4, 30), "#ffd23f", on, 8);
    tubo(c, function (k) { k.moveTo(68, -10); k.arc(64, -10, 4, 0, TAU); }, "#ffffff", on, 4);
    tubo(c, function (k) { k.moveTo(48, -30); k.quadraticCurveTo(44, -52, 32, -62); k.moveTo(66, -32); k.quadraticCurveTo(72, -54, 84, -60); }, "#ffd23f", on, 5);
    c.restore();
  }
  ESTILOS.neon = {
    fondo: function (e, c) {
      var n = Math.max(24, Math.round(e.u * 12));
      todo(c, e, "#0f0c13");
      c.fillStyle = patron(c, "ladrillo" + n, n, function (x, L) {
        x.fillStyle = "#0b090e"; x.fillRect(0, 0, L, L);
        for (var r = 0; r < 4; r++) for (var col = -1; col < 2; col++) {
          var bx = col * L / 2 + (r % 2) * L / 4, by = r * L / 4;
          x.fillStyle = ["#1f1823", "#1b1520", "#221a26"][(r + col + 3) % 3];
          x.fillRect(bx + 1.5, by + 1.5, L / 2 - 3, L / 4 - 3);
        }
      });
      c.fillRect(0, 0, e.W, e.H);
      c.fillStyle = rad(c, e.W / 2, e.H * 0.45, 0, Math.max(e.W, e.H) * 0.7, ["rgba(255,60,140,.1)", "rgba(0,0,0,.6)"]);
      c.fillRect(0, 0, e.W, e.H);
    },
    escena: function (c, e) {
      var t = e.t, lt = e.lt, ala = Math.floor(t * 5) % 2;
      if (e.b === 0) {
        var onF = prende(e, 0, 4);
        tubo(c, function (k) { k.moveTo(1060, 760); k.quadraticCurveTo(1040, 600, 1060, 470); }, "#3dff8a", onF, 8);
        tubo(c, function (k) { k.moveTo(1050, 640); k.quadraticCurveTo(980, 600, 960, 640); k.quadraticCurveTo(1000, 670, 1050, 640); }, "#3dff8a", onF, 6);
        for (var p = 0; p < 6; p++) { var a = p * TAU / 6 + 0.3; tubo(c, E(1060 + Math.cos(a) * 66, 390 + Math.sin(a) * 66, 52, 30, a), "#ff3d81", onF, 7); }
        tubo(c, C(1060, 390, 30), "#ffd23f", onF, 7);
        grampa(c, 1060, 700); grampa(c, 1000, 330); grampa(c, 1130, 440);
        var pos = [[340, 300], [600, 210], [860, 320]], idx = Math.min(2, Math.floor(lt / 0.6));
        pos.forEach(function (q, i) { abejaNeon(c, q[0], q[1], 0.85, i === idx ? prende(e, i * 0.6, 9 + i) : 0, ala, 1); });
        if (lt > 1.9) { c.save(); c.translate(980, 330); tubo(c, lagrima(40, 20), "#ffb21f", prende(e, 1.9, 2), 5); c.restore(); }
      } else if (e.b === 1) {
        var onH = prende(e, 0, 5);
        tubo(c, function (k) { k.moveTo(1240, 170); k.lineTo(1240, 220); }, "#ffb21f", onH, 6);
        for (var n = 0; n < 5; n++) tubo(c, E(1240, 260 + n * 58, 120 - Math.abs(n - 2) * 22, 28), "#ffb21f", onH, 8);
        tubo(c, E(1240, 450, 24, 18), "#ff3d81", onH, 6);
        grampa(c, 1240, 160); grampa(c, 1110, 380); grampa(c, 1370, 380);
        abejaNeon(c, 420, 460, 0.9, prende(e, 0.2, 7), ala, 1);
        abejaNeon(c, 860, 440, 0.9, prende(e, 0.35, 8), ala, -1);
        c.save(); c.setLineDash([20, 16]); c.lineDashOffset = -t * 70;
        tubo(c, function (k) { k.moveTo(520, 380); k.quadraticCurveTo(640, 290, 760, 370); }, "#ff3d81", prende(e, 0.7, 10), 6);
        c.restore();
        tubo(c, P([760, 370, 730, 340, 740, 380]), "#ff3d81", prende(e, 0.7, 10), 5);
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52;
        for (var f = 0; f < 3; f++) for (var cc = 0; cc < 5; cc++) {
          var hx = 380 + cc * 116 + (f % 2) * 58, hy = 280 + f * 100, idx2 = f * 5 + cc;
          var lleno = clamp(nivel * 1.4 - idx2 * 0.04);
          if (lleno > 0.4) { c.save(); c.shadowColor = "#ffb21f"; c.shadowBlur = 24; F(c, Hx(hx, hy, 44), "rgba(255,178,31," + (0.35 + lleno * 0.4) + ")"); c.restore(); }
          tubo(c, Hx(hx, hy, 52), "#ffb21f", prende(e, idx2 * 0.03, idx2), 6);
        }
        abejaNeon(c, 520, 610, 0.7, prende(e, 0.4, 3), ala, 1);
        abejaNeon(c, 760, 620, 0.7, prende(e, 0.5, 6), 1 - ala, 1);
        var onT = prende(e, 0.3, 12);
        c.save(); c.globalAlpha = onT; c.shadowColor = "#3de0ff"; c.shadowBlur = 24;
        tipo(c, 50, e.F, 800); c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "#3de0ff"; c.lineWidth = 4;
        c.strokeText("AGUA", 1220, 300); tipo(c, 170, e.F, 800); c.strokeText(Math.round(v) + "%", 1220, 450);
        c.shadowBlur = 0; c.fillStyle = "rgba(220,250,255,.9)"; c.fillText(Math.round(v) + "%", 1220, 450);
        c.restore();
      } else {
        var nv = sal(lt / 1.4), onJ = prende(e, 0, 2);
        var frasco = R(650, 320, 300, 380, 50);
        c.save(); c.beginPath(); frasco(c); c.clip();
        c.shadowColor = "#ffb21f"; c.shadowBlur = 40;
        F(c, R(640, 700 - 360 * nv, 320, 400, 0), "rgba(255,170,30," + 0.55 * onJ + ")");
        c.restore();
        tubo(c, frasco, "#3de0ff", onJ, 7);
        tubo(c, R(630, 270, 340, 50, 14), "#3de0ff", onJ, 6);
        var lat = 1 + Math.sin(t * 6) * 0.08;
        c.save(); c.translate(1200, 260); c.scale(lat, lat);
        tubo(c, function (k) { k.moveTo(0, 50); k.bezierCurveTo(-80, -10, -50, -80, 0, -40); k.bezierCurveTo(50, -80, 80, -10, 0, 50); }, "#ff3d81", prende(e, 0.6, 1), 7);
        c.restore();
        c.save(); c.globalAlpha = prende(e, 0.9, 5); c.shadowColor = "#ff3d81"; c.shadowBlur = 26;
        tipo(c, 110, "Caveat", 700); c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "#ff3d81"; c.lineWidth = 4; c.strokeText("miel", 800, 520);
        c.restore();
        abejaNeon(c, 400, 300 + Math.sin(t * 2) * 20, 0.8, prende(e, 0.3, 11), ala, 1);
        grampa(c, 650, 500); grampa(c, 950, 500);
      }
    },
    titulo: function (e, c, s, x, y) {
      c.shadowColor = "#3de0ff"; c.shadowBlur = e.u * 1.5;
      tipo(c, e.u * 2.4, e.F, 800); c.textAlign = "left"; c.textBaseline = "top"; c.strokeStyle = "#3de0ff"; c.lineWidth = Math.max(1, e.u * 0.18);
      c.strokeText(s, x, y);
    },
    leyenda: function (e, c, z) {
      var m = medir(c, e.txt, e.F, 800, z.w, z.h, e.u * 6);
      var on = prende(e, 0.05, 7);
      c.globalAlpha = Math.max(on, 0.08);
      renglones(c, m, z.x, z.y, function (l, x, y) {
        c.textAlign = "center"; c.shadowColor = ac(e, "#ff3d81"); c.shadowBlur = e.u * 2.4;
        c.strokeStyle = ac(e, "#ff3d81"); c.lineWidth = e.u * 0.5; c.strokeText(l, x, y);
        c.shadowBlur = e.u * 0.8; c.fillStyle = "#fff0f6"; c.fillText(l, x, y);
      });
    }
  };

  /* ═════════════ 10 · Plano técnico ═════════════
     Lámina de ingeniería: líneas que se trazan solas, cotas, cortes rayados y rótulo de plano. */
  var TIN = "rgba(236,244,255,.94)", TIN2 = "rgba(236,244,255,.5)";
  function linea(c, p, k, ancho, guion) {
    c.save(); if (guion) c.setLineDash(guion);
    c.strokeStyle = TIN; c.lineWidth = ancho || 3;
    if (trazar(c, p, k)) c.stroke();
    c.restore();
  }
  function cota(c, x1, y1, x2, y2, txt, k, fam) {
    if (k <= 0) return;
    c.save(); c.globalAlpha = clamp(k * 2);
    L(c, [x1, y1, x2, y2], TIN2, 2);
    var a = Math.atan2(y2 - y1, x2 - x1);
    [[x1, y1, a], [x2, y2, a + Math.PI]].forEach(function (q) { c.save(); c.translate(q[0], q[1]); c.rotate(q[2]); F(c, P([0, 0, 18, -6, 18, 6]), TIN); c.restore(); });
    c.translate((x1 + x2) / 2, (y1 + y2) / 2); c.rotate(a);
    tipo(c, 26, fam, 600); var w = c.measureText(txt).width + 16;
    F(c, R(-w / 2, -18, w, 36, 0), "#17468a");
    texto(c, txt, 0, 0, 26, fam, TIN, 600);
    c.restore();
  }
  function etiqueta(c, x, y, tx, ty, txt, k, fam) {
    if (k <= 0) return;
    var dir = tx >= x ? 1 : -1;
    S(c, C(x, y, 7), TIN, 2.5);
    linea(c, [x, y, tx, ty, tx + dir * 46, ty], k * 1.5, 2);
    c.save(); c.globalAlpha = clamp(k * 2 - 1);
    texto(c, txt, tx + dir * 56, ty, 28, fam, TIN, 600, dir > 0 ? "left" : "right");
    c.restore();
  }
  function corte(c, forma, gap) {
    c.save(); c.beginPath(); forma(c); c.clip();
    c.beginPath();
    for (var d = -1800; d < 2600; d += gap || 16) { c.moveTo(d, -500); c.lineTo(d + 1500, 1000); }
    c.strokeStyle = TIN2; c.lineWidth = 1.6; c.stroke(); c.restore();
  }
  ESTILOS.plano = {
    fondo: function (e, c) {
      todo(c, e, "#17468a");
      var g = Math.max(6, e.u * 2);
      c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 1; c.beginPath();
      for (var x = 0; x < e.W; x += g) { c.moveTo(x, 0); c.lineTo(x, e.H); }
      for (var y = 0; y < e.H; y += g) { c.moveTo(0, y); c.lineTo(e.W, y); }
      c.stroke();
      c.strokeStyle = "rgba(255,255,255,.13)"; c.beginPath();
      for (x = 0; x < e.W; x += g * 5) { c.moveTo(x, 0); c.lineTo(x, e.H); }
      for (y = 0; y < e.H; y += g * 5) { c.moveTo(0, y); c.lineTo(e.W, y); }
      c.stroke();
      c.fillStyle = rad(c, e.W / 2, e.H / 2, 0, Math.max(e.W, e.H) * 0.7, ["rgba(255,255,255,.05)", "rgba(0,10,40,.35)"]); c.fillRect(0, 0, e.W, e.H);
    },
    escena: function (c, e) {
      var lt = e.lt, fam = e.F, k = function (a, d) { return clamp((lt - a) / (d || 0.8)); };
      var figs = ["FIG. 1  ·  RECOLECCIÓN", "FIG. 2  ·  TRASPASO", "FIG. 3  ·  EVAPORACIÓN", "FIG. 4  ·  ALMACENAJE"];
      revelar(c, 300, 120, 700, 60, k(0, 0.5), function () { texto(c, figs[e.b], 300, 150, 30, fam, TIN, 600, "left"); });
      linea(c, [300, 178, 700, 178], k(0, 0.5), 2);
      if (e.b === 0) {
        linea(c, pCirculo(560, 420, 110, 66, 50), k(0.1), 3);
        linea(c, pCirculo(694, 396, 50, 50, 40), k(0.3), 3);
        linea(c, [500, 356, 494, 484], k(0.5, 0.3), 2); linea(c, [560, 354, 556, 486], k(0.6, 0.3), 2);
        linea(c, pCirculo(500, 320, 46, 70, 36, 0), k(0.6), 2, [10, 8]); linea(c, pCirculo(580, 312, 40, 64, 36, 0), k(0.7), 2, [10, 8]);
        linea(c, [740, 410, 830, 440], k(0.9, 0.3), 3);
        corte(c, function (q) { E(560, 420, 110, 66)(q); }, 18);
        linea(c, [1090, 760, 1090, 520], k(0.2), 3);
        for (var p = 0; p < 6; p++) { var a = p * TAU / 6; linea(c, pCirculo(1090 + Math.cos(a) * 66, 440 + Math.sin(a) * 66, 48, 48, 30), k(0.3 + p * 0.08), 3); }
        linea(c, pCirculo(1090, 440, 30, 30, 30), k(0.8), 3);
        linea(c, subdividir([260, 600, 420, 540, 760, 560, 1000, 470], 20), k(1.2, 1), 2, [4, 12]);
        cota(c, 450, 540, 670, 540, "≈ 12 mm", k(1.4, 0.4), fam);
        etiqueta(c, 830, 440, 900, 300, "probóscide", k(1.6, 0.5), fam);
        etiqueta(c, 1090, 440, 1180, 620, "néctar", k(1.9, 0.5), fam);
        etiqueta(c, 520, 262, 640, 214, "alas · 230 batidos/s", k(2.2, 0.5), fam);
      } else if (e.b === 1) {
        var colmena = function (q) { q.moveTo(560, 700); q.bezierCurveTo(500, 320, 640, 240, 800, 240); q.bezierCurveTo(960, 240, 1100, 320, 1040, 700); q.closePath(); };
        linea(c, [560, 700, 520, 520, 600, 260, 800, 240, 1000, 260, 1080, 520, 1040, 700, 560, 700], k(0, 1.2), 3);
        corte(c, colmena, 16);
        F(c, function (q) { q.moveTo(600, 680); q.bezierCurveTo(560, 360, 680, 290, 800, 290); q.bezierCurveTo(920, 290, 1040, 360, 1000, 680); q.closePath(); }, "#17468a");
        for (var r = 0; r < 4; r++) linea(c, [610, 360 + r * 80, 990, 360 + r * 80], k(0.5 + r * 0.1, 0.5), 2, [6, 10]);
        linea(c, pCirculo(720, 470, 54, 34, 36), k(0.8), 3); linea(c, pCirculo(880, 470, 54, 34, 36), k(0.9), 3);
        linea(c, [770, 470, 830, 470], k(1.2, 0.3), 3);
        etiqueta(c, 800, 470, 1110, 330, "trofalaxia", k(1.5, 0.6), fam);
        etiqueta(c, 1000, 620, 1110, 640, "boca a boca", k(2, 0.6), fam);
        cota(c, 520, 740, 1080, 740, "≈ 45 cm", k(2.3, 0.5), fam);
      } else if (e.b === 2) {
        var v = agua(e);
        for (var f = 0; f < 3; f++) for (var cc = 0; cc < 4; cc++) {
          var hx = 360 + cc * 104 + (f % 2) * 52, hy = 320 + f * 90;
          linea(c, subdividir([hx, hy - 60, hx + 52, hy - 30, hx + 52, hy + 30, hx, hy + 60, hx - 52, hy + 30, hx - 52, hy - 30, hx, hy - 60], 8), k(f * 0.15 + cc * 0.05, 0.6), 3);
        }
        cota(c, 308, 650, 412, 650, "5,4 mm", k(1, 0.4), fam);
        var cx = 1120, cy = 560;
        linea(c, pCirculo(cx, cy, 230, 230, 60, Math.PI).slice(0, 62), k(0.3, 0.8), 3);
        for (var tk = 0; tk <= 10; tk++) { var ta = Math.PI + tk * Math.PI / 10; L(c, [cx + Math.cos(ta) * 230, cy + Math.sin(ta) * 230, cx + Math.cos(ta) * (tk % 5 ? 210 : 196), cy + Math.sin(ta) * (tk % 5 ? 210 : 196)], TIN2, 2); }
        var na = Math.PI + (v / 100) * Math.PI;
        L(c, [cx, cy, cx + Math.cos(na) * 190, cy + Math.sin(na) * 190], TIN, 5); F(c, C(cx, cy, 12), TIN);
        texto(c, "AGUA  " + Math.round(v) + " %", cx, cy + 70, 44, fam, TIN, 600);
        etiqueta(c, 412, 410, 560, 690, "celdas hexagonales", k(1.4, 0.5), fam);
      } else {
        var nv = sal((lt - 0.6) / 1.2);
        linea(c, [620, 300, 620, 690, 980, 690, 980, 300], k(0, 0.8), 3);
        linea(c, pRect(600, 250, 400, 50), k(0.4, 0.6), 3);
        var nivelY = 690 - 330 * nv;
        corte(c, R(620, nivelY, 360, 690 - nivelY, 0), 12);
        linea(c, [600, nivelY, 1000, nivelY], nv, 2, [14, 10]);
        cota(c, 1060, 690, 1060, 300, "≈ 12 cm", k(1, 0.4), fam);
        etiqueta(c, 700, 275, 640, 200, "tapa", k(1.3, 0.5), fam);
        etiqueta(c, 700, 600, 600, 560, "18 % de agua", k(1.7, 0.5), fam);
      }
    },
    titulo: function (e, c, s, x, y) {
      tipo(c, e.u * 2, e.F, 600); var w = c.measureText(s.toUpperCase()).width + e.u * 3;
      c.strokeStyle = TIN; c.lineWidth = Math.max(1, e.u * 0.2); c.strokeRect(x, y, w, e.u * 4.6);
      texto(c, s.toUpperCase(), x + e.u * 1.5, y + e.u * 2.35, e.u * 2, e.F, TIN, 600, "left");
    },
    leyenda: function (e, c, z) {
      var s = e.txt.toUpperCase(), m = medir(c, s, e.F, 600, z.w * 0.8, z.h * 0.8, e.u * 3.4, 1.3);
      var cel = e.u * 9, w = m.ancho + cel + e.u * 4, h = m.alto + e.u * 2.6, x = z.x - w / 2, y = z.y - h / 2;
      F(c, R(x, y, w, h, 0), "rgba(18,58,120,.9)");
      c.strokeStyle = TIN; c.lineWidth = Math.max(1, e.u * 0.25); c.strokeRect(x, y, w, h);
      c.lineWidth = Math.max(1, e.u * 0.1); c.strokeRect(x + e.u * 0.6, y + e.u * 0.6, w - e.u * 1.2, h - e.u * 1.2);
      L(c, [x + cel, y, x + cel, y + h], TIN, Math.max(1, e.u * 0.15));
      if (e.cfg.acento) F(c, R(x, y, cel, h, 0), e.cfg.acento);
      texto(c, "NOTA", x + cel / 2, z.y, e.u * 2, e.F, e.cfg.acento ? encima(e.cfg.acento) : TIN2, 600);
      revelar(c, x + cel, y, w - cel, h, e.lt / 0.9, function () {
        renglones(c, m, x + cel + e.u * 2, z.y, function (l, lx, ly) { c.textAlign = "left"; c.fillStyle = TIN; c.fillText(l, lx, ly); });
      });
    }
  };

  /* ═════════════ 11 · Grabado ═════════════
     Linóleo a dos tintas: negro con rayado y rojo que no calza justo. Se mueve a 8 cuadros por segundo. */
  var TINTA = "#1a1612", ROJO = "#c8402a", HOJA = "#efe6d2", REG = [0, 0];
  function rayas(c, forma, ang, gap, ancho, color) {
    c.save(); c.beginPath(); forma(c); c.clip();
    c.translate(800, 450); c.rotate(ang); c.beginPath();
    for (var d = -1500; d < 1500; d += gap) { c.moveTo(d, -1500); c.lineTo(d, 1500); }
    c.strokeStyle = color || TINTA; c.lineWidth = ancho; c.stroke(); c.restore();
  }
  function rojo(c, forma, color) { c.save(); c.translate(REG[0], REG[1]); F(c, forma, color || ROJO); c.restore(); }
  function abejaG(c, x, y, s, t, dir) {
    c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    var al = Math.floor(t * 8) % 2 ? -0.3 : 0.2;
    [[-14, -30, -0.4], [14, -34, 0.3]].forEach(function (w) {
      c.save(); c.translate(w[0], w[1]); c.rotate(w[2] + al);
      var ala = E(0, -30, 22, 34); F(c, ala, HOJA); rayas(c, ala, 0.6, 10, 2.5); S(c, ala, TINTA, 5); c.restore();
    });
    var cuerpo = E(-4, 8, 60, 42);
    F(c, cuerpo, TINTA);
    c.save(); c.beginPath(); cuerpo(c); c.clip();
    L(c, [-30, -40, -36, 8, -30, 56], HOJA, 13); L(c, [2, -42, -4, 8, 2, 58], HOJA, 13);
    rojo(c, R(-26, -40, 22, 100, 0));
    c.restore();
    L(c, [-44, 28, -22, 40], HOJA, 3); L(c, [16, 34, 34, 30], HOJA, 3);
    F(c, P([-60, 2, -86, 12, -60, 20]), TINTA);
    F(c, C(56, -2, 32), TINTA);
    F(c, C(66, -8, 8), HOJA); F(c, C(68, -8, 3.5), TINTA);
    L(c, [44, 14, 60, 20], HOJA, 3);
    L(c, [46, -30, 40, -54, 28, -66], TINTA, 5); L(c, [64, -32, 72, -56, 84, -64], TINTA, 5);
    [-26, -4, 18].forEach(function (lx) { L(c, [lx, 46, lx - 6, 68], TINTA, 5); });
    c.restore();
  }
  function sol(c, x, y, r, t) {
    rojo(c, C(x, y, r));
    var giro = Math.floor(t * 8) / 8 * 0.15;
    for (var i = 0; i < 16; i++) {
      var a = giro + i * TAU / 16;
      F(c, P([x + Math.cos(a - 0.08) * (r + 14), y + Math.sin(a - 0.08) * (r + 14), x + Math.cos(a) * (r + (i % 2 ? 70 : 46)), y + Math.sin(a) * (r + (i % 2 ? 70 : 46)), x + Math.cos(a + 0.08) * (r + 14), y + Math.sin(a + 0.08) * (r + 14)]), TINTA);
    }
    S(c, C(x, y, r), TINTA, 6);
  }
  function sueloG(c) {
    var p = [-500, 2200]; for (var x = -500; x <= 2100; x += 60) p.push(x, 760 + Math.sin(x / 170) * 14);
    p.push(2100, 2200);
    F(c, P(p), TINTA);
    for (var g2 = 0; g2 < 40; g2++) { var gx = -100 + g2 * 46; L(c, [gx, 800 + (g2 % 3) * 14, gx + 14, 784 + (g2 % 3) * 14], HOJA, 3); }
  }
  ESTILOS.grabado = {
    fondo: function (e, c) { todo(c, e, HOJA); },
    escena: function (c, e) {
      var t = Math.floor(e.t * 8) / 8, lt = Math.floor(e.lt * 8) / 8, q = Math.floor(e.t * 8);
      REG = [(azar(q) - 0.5) * 6, (azar(q + 1) - 0.5) * 6];
      if (e.b === 0) {
        sol(c, 330, 230, 70, t);
        var colina = function (k) { k.moveTo(-500, 1200); k.lineTo(-500, 640); k.bezierCurveTo(200, 520, 600, 640, 900, 600); k.bezierCurveTo(1200, 560, 1500, 620, 2100, 600); k.lineTo(2100, 1200); };
        rayas(c, colina, Math.PI / 2, 16, 3);
        L(c, [1040, 770, 1030, 600, 1045, 470], TINTA, 14);
        F(c, E(980, 640, 58, 18, -0.5), TINTA); L(c, [940, 660, 1020, 624], HOJA, 3);
        for (var p = 0; p < 7; p++) {
          var a = p * TAU / 7, petalo = E(1045 + Math.cos(a) * 66, 400 + Math.sin(a) * 66, 54, 30, a);
          rojo(c, petalo); rayas(c, function (k) { k.save(); k.translate(REG[0], REG[1]); petalo(k); k.restore(); }, 0.8, 12, 3); S(c, petalo, TINTA, 5);
        }
        F(c, C(1045, 400, 36), TINTA);
        for (var d = 0; d < 9; d++) F(c, C(1045 + Math.cos(d * 2.4) * 20 * Math.sqrt(d / 9), 400 + Math.sin(d * 2.4) * 20 * Math.sqrt(d / 9), 4), HOJA);
        var k = sal(lt / 1.8);
        abejaG(c, bz(320, 640, 900, k), bz(420, 220, 330, k), 1, t, 1);
      } else if (e.b === 1) {
        F(c, R(1220, 160, 70, 620, 0), TINTA);
        F(c, function (k) { k.moveTo(1240, 220); k.lineTo(860, 200); k.lineTo(860, 236); k.lineTo(1240, 260); }, TINTA);
        F(c, C(1290, 150, 150), TINTA); F(c, C(1140, 120, 100), TINTA);
        for (var gq = 0; gq < 10; gq++) { var gx = 1160 + azar(gq) * 260, gy = 60 + azar(gq + 4) * 180; L(c, [gx, gy, gx + 24, gy - 10, gx + 40, gy], HOJA, 3); }
        L(c, [900, 236, 900, 264], TINTA, 6);
        for (var n = 0; n < 5; n++) {
          var anillo = E(900, 300 + n * 58, 116 - Math.abs(n - 2) * 20, 32);
          F(c, anillo, HOJA); rayas(c, anillo, 0, 10, 2.5); S(c, anillo, TINTA, 6);
        }
        F(c, E(900, 470, 26, 20), TINTA);
        abejaG(c, 420, 470, 0.95, t, 1); abejaG(c, 660, 450, 0.95, t + 0.12, -1);
        var va = (Math.floor(lt * 4) % 4) / 3;
        rojo(c, C(lerp(500, 580, va), 410, 14)); S(c, C(lerp(500, 580, va), 410, 14), TINTA, 4);
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52;
        for (var f = 0; f < 4; f++) for (var cc = 0; cc < 4; cc++) {
          var hx = 330 + cc * 112 + (f % 2) * 56, hy = 260 + f * 98, celda = Hx(hx, hy, 52);
          if (clamp(nivel * 1.5 - (f * 4 + cc) * 0.05) > 0.5) { rojo(c, celda); rayas(c, celda, 0.9, 12, 3); }
          S(c, celda, TINTA, 7);
        }
        abejaG(c, 520, 160, 0.7, t * 2, 1);
        tipo(c, 230, e.F, 400); c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = ROJO; c.fillText(Math.round(v) + "%", 1130 + 10 + REG[0], 420 + 10 + REG[1]);
        c.fillStyle = TINTA; c.fillText(Math.round(v) + "%", 1130, 420);
        texto(c, "DE AGUA", 1130, 580, 54, e.F, TINTA, 400);
        L(c, [930, 640, 1330, 640], TINTA, 6);
      } else {
        for (var r = 0; r < 24; r++) {
          var a2 = r * TAU / 24 + t * 0.05;
          if (r % 2) F(c, P([800, 470, 800 + Math.cos(a2 - 0.07) * 1400, 470 + Math.sin(a2 - 0.07) * 1400, 800 + Math.cos(a2 + 0.07) * 1400, 470 + Math.sin(a2 + 0.07) * 1400]), "rgba(26,22,18,.85)");
        }
        F(c, C(800, 470, 290), HOJA); S(c, C(800, 470, 290), TINTA, 6);
        var nv = sal(lt / 1.4), frasco = R(660, 330, 280, 340, 44);
        F(c, frasco, HOJA);
        c.save(); c.beginPath(); frasco(c); c.clip();
        var miel = R(640, 670 - 320 * nv, 320, 360, 0);
        rojo(c, miel);
        rayas(c, R(860, 300, 100, 400, 0), Math.PI / 2, 10, 3);
        c.restore();
        S(c, frasco, TINTA, 7);
        L(c, [690, 370, 690, 600], TINTA, 3);
        F(c, R(640, 280, 320, 60, 10), TINTA);
        for (var li = 0; li < 6; li++) L(c, [660 + li * 50, 290, 660 + li * 50, 330], HOJA, 3);
        abejaG(c, 1130, 300, 0.8, t, -1);
      }
      sueloG(c);
    },
    encima: function (e, c) { grano(e, c, 0.2); vineta(e, c, 0, "rgba(90,60,30,.3)"); },
    titulo: function (e, c, s, x, y) {
      var S2 = s.toUpperCase(); tipo(c, e.u * 2.2, e.F, 400); var w = c.measureText(S2).width + e.u * 4;
      F(c, R(x, y, w, e.u * 5.2, 0), HOJA);
      c.strokeStyle = TINTA; c.lineWidth = Math.max(1, e.u * 0.35); c.strokeRect(x, y, w, e.u * 5.2);
      c.lineWidth = Math.max(1, e.u * 0.12); c.strokeRect(x + e.u * 0.6, y + e.u * 0.6, w - e.u * 1.2, e.u * 4);
      texto(c, S2, x + w / 2, y + e.u * 2.7, e.u * 2.2, e.F, TINTA, 400);
    },
    leyenda: function (e, c, z) {
      var s = e.txt.toUpperCase(), m = medir(c, s, e.F, 400, z.w * 0.76, z.h * 0.8, e.u * 4.6, 1.12);
      var w = m.ancho + e.u * 8, h = m.alto + e.u * 3, x = z.x - w / 2, y = z.y - h / 2, u = e.u, cae = u * 1.4;
      var ent = sal(e.lt / 0.4);
      c.translate(z.x, z.y); c.scale(lerp(0.2, 1, ent), 1); c.translate(-z.x, -z.y);
      [-1, 1].forEach(function (lado) {
        var bx = lado < 0 ? x : x + w;
        var cola = P([bx, y + cae, bx + lado * u * 7, y + cae, bx + lado * u * 4.5, y + cae + h / 2, bx + lado * u * 7, y + cae + h, bx, y + cae + h]);
        F(c, cola, HOJA); rayas(c, cola, 0.8, u * 0.9, u * 0.18); S(c, cola, TINTA, u * 0.4);
        F(c, P([bx, y + h, bx + lado * u * 1.6, y + h + cae, bx, y + h + cae]), TINTA);
      });
      F(c, R(x, y, w, h, 0), HOJA);
      c.strokeStyle = TINTA; c.lineWidth = u * 0.45; c.strokeRect(x, y, w, h);
      c.lineWidth = u * 0.15; c.strokeRect(x + u * 0.7, y + u * 0.7, w - u * 1.4, h - u * 1.4);
      renglones(c, m, z.x, z.y, function (l, lx, ly) { c.textAlign = "center"; c.fillStyle = e.soloTexto && e.cfg.acento ? firme(e.cfg.acento) : TINTA; c.fillText(l, lx, ly); });
    }
  };

  /* ═════════════ 12 · Historieta ═════════════
     Viñetas con trama de puntos, contorno grueso, globos de diálogo y onomatopeyas. */
  var NEGRO = "#111111";
  function cuadros(e, pesos) {
    var vis = visible(e), x0 = vis.x0 + 30, x1 = vis.x1 - 30, y0 = vis.y0 + Math.max(30, (e.u * 9) / vis.s), y1 = vis.ly - 24;
    var vert = e.vertical, total = pesos.reduce(function (a, b) { return a + b; }, 0), gap = 26, pos = 0, lista = [];
    var largoT = (vert ? y1 - y0 : x1 - x0) - gap * (pesos.length - 1);
    pesos.forEach(function (p) {
      var tam = largoT * p / total;
      lista.push(vert ? [x0, y0 + pos, x1 - x0, tam] : [x0 + pos, y0, tam, y1 - y0]);
      pos += tam + gap;
    });
    return lista;
  }
  function panel(c, r, fondo, fn) {
    c.save(); c.beginPath(); c.rect(r[0], r[1], r[2], r[3]); c.clip();
    c.fillStyle = fondo; c.fillRect(r[0], r[1], r[2], r[3]);
    c.fillStyle = patron(c, "benday", 22, function (x, n) { x.fillStyle = "rgba(0,0,0,.14)"; x.beginPath(); x.arc(n / 4, n / 4, 3.4, 0, TAU); x.moveTo(n * 3 / 4 + 3.4, n * 3 / 4); x.arc(n * 3 / 4, n * 3 / 4, 3.4, 0, TAU); x.fill(); });
    c.fillRect(r[0], r[1], r[2], r[3]);
    c.translate(r[0] + r[2] / 2, r[1] + r[3] / 2);
    var esc = Math.min(r[2] / 900, r[3] / 640);
    c.scale(esc, esc);
    fn(r[2] / esc, r[3] / esc);
    c.restore();
    c.lineWidth = 9; c.strokeStyle = NEGRO; c.strokeRect(r[0], r[1], r[2], r[3]);
  }
  function foco(c, w, h, t, color) {
    var q = Math.floor(t * 8);
    for (var i = 0; i < 44; i++) {
      var a = i * TAU / 44 + azar(i) * 0.06, r0 = 260 + azar(i + q * 3) * 90, r1 = Math.max(w, h);
      F(c, P([Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a - 0.025) * r1, Math.sin(a - 0.025) * r1, Math.cos(a + 0.025) * r1, Math.sin(a + 0.025) * r1]), color || "rgba(0,0,0,.7)");
    }
  }
  function abejaC(c, x, y, s, t, dir) {
    c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
    var al = Math.sin(t * 30) * 0.4;
    [[-14, -30, -0.4, 1], [12, -34, 0.3, -1]].forEach(function (w) {
      c.save(); c.translate(w[0], w[1]); c.rotate(w[2] + al * w[3]);
      var ala = E(0, -30, 22, 34); F(c, ala, "#e8f8ff"); S(c, ala, NEGRO, 6); c.restore();
    });
    L(c, [-40, -80, -60, -96], NEGRO, 4); L(c, [-10, -88, -14, -110], NEGRO, 4);
    var cuerpo = E(-4, 8, 60, 42);
    F(c, cuerpo, "#ffd400"); luna(c, cuerpo, -12, -12, "#e39a00");
    c.save(); c.beginPath(); cuerpo(c); c.clip(); c.fillStyle = NEGRO; c.fillRect(-34, -40, 18, 100); c.fillRect(-2, -40, 18, 100); c.restore();
    S(c, cuerpo, NEGRO, 6);
    F(c, P([-62, 2, -88, 12, -62, 20]), NEGRO);
    var cabeza = C(56, -2, 32);
    F(c, cabeza, "#ffd400"); luna(c, cabeza, -10, -10, "#e39a00"); S(c, cabeza, NEGRO, 6);
    F(c, E(64, -10, 9, 12), "#fff"); S(c, E(64, -10, 9, 12), NEGRO, 3); F(c, C(67, -9, 5), NEGRO); F(c, C(65, -12, 2), "#fff");
    c.beginPath(); c.arc(60, 8, 10, 0.2 * Math.PI, 0.85 * Math.PI); c.strokeStyle = NEGRO; c.lineWidth = 4; c.stroke();
    L(c, [46, -30, 40, -54, 28, -66], NEGRO, 5); L(c, [64, -32, 72, -56, 84, -64], NEGRO, 5);
    F(c, C(28, -66, 7), NEGRO); F(c, C(84, -64, 7), NEGRO);
    F(c, E(-24, -14, 10, 5, -0.4), "rgba(255,255,255,.85)");
    c.restore();
  }
  function estallido(c, x, y, r, txt, fam, fondo, k) {
    if (k <= 0) return;
    var s = rebote(k);
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.08);
    var p = [];
    for (var i = 0; i < 28; i++) { var rr = (i % 2 ? r * 0.7 : r) * (0.9 + azar(i + x) * 0.2), a = i * TAU / 28; p.push(Math.cos(a) * rr * 1.35, Math.sin(a) * rr); }
    F(c, P(p), fondo); S(c, P(p), NEGRO, 6);
    tipo(c, r * 0.6, fam, 400); c.textAlign = "center"; c.textBaseline = "middle";
    c.lineWidth = r * 0.08; c.strokeStyle = NEGRO; c.strokeText(txt, 0, 4); c.fillStyle = "#e3262f"; c.fillText(txt, 0, 4);
    c.restore();
  }
  function globo(c, x, y, txt, fam, tx, ty, k) {
    if (k <= 0) return;
    tipo(c, 46, fam, 400); var w = c.measureText(txt).width + 60, h = 84;
    c.save(); c.translate(x, y); var s = rebote(k); c.scale(s, s);
    var cola = P([-18, h / 2 - 8, tx - x, ty - y, 14, h / 2 - 8]), cuerpo = E(0, 0, w / 2 + 10, h / 2 + 6);
    S(c, cola, NEGRO, 10); S(c, cuerpo, NEGRO, 10); F(c, cola, "#fff"); F(c, cuerpo, "#fff");
    tipo(c, 46, fam, 400); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = NEGRO; c.fillText(txt, 0, 4);
    c.restore();
  }
  function florC(c, x, y, r) {
    for (var p = 0; p < 6; p++) { var a = p * TAU / 6, pet = E(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, r * 0.48, a); F(c, pet, "#ff5c8a"); luna(c, pet, -8, -8, "#d63a6b"); S(c, pet, NEGRO, 6); }
    F(c, C(x, y, r * 0.55), "#ffd400"); S(c, C(x, y, r * 0.55), NEGRO, 6);
  }
  ESTILOS.comic = {
    fondo: function (e, c) { todo(c, e, "#fffdf3"); },
    escena: function (c, e) {
      var t = e.t, lt = e.lt, fam = e.F;
      if (e.b === 0) {
        var vv = cuadros(e, [1.6, 1]);
        panel(c, vv[0], "#8fd4ff", function (w, h) {
          F(c, R(-w, h / 2 - 120, w * 2, 200, 0), "#5ccf6e"); L(c, [-w, h / 2 - 120, w, h / 2 - 120], NEGRO, 6);
          L(c, [280, h / 2 - 120, 280, 0], "#2f8f46", 12); florC(c, 280, -40, 60);
          var k = sal(lt / 1.6), bx = bz(-420, -100, 150, k), by = bz(-60, -220, -90, k);
          for (var s2 = 0; s2 < 5; s2++) L(c, [bx - 120 - s2 * 30, by - 40 + s2 * 22, bx - 260 - s2 * 40, by - 40 + s2 * 22], NEGRO, 4);
          abejaC(c, bx, by, 1.1, t, 1);
          estallido(c, -260, -200, 90, "BZZZ!", fam, "#ffe14d", (lt - 0.3) / 0.4);
        });
        panel(c, vv[1], "#ffd400", function (w, h) {
          foco(c, w, h, t);
          florC(c, 0, 40, 110);
          var g = sal((lt - 1.4) / 0.5);
          if (g > 0) { F(c, C(0, -120 + g * 40, 26), "#ff9f1a"); S(c, C(0, -120 + g * 40, 26), NEGRO, 5); }
          estallido(c, 0, -200, 120, "¡SLURP!", fam, "#fff", (lt - 1.6) / 0.4);
        });
      } else if (e.b === 1) {
        var v1 = cuadros(e, [1]);
        panel(c, v1[0], "#bfe9ff", function (w, h) {
          F(c, R(-w, -h / 2 + 40, w * 2, 40, 0), "#8b5a3c"); L(c, [-w, -h / 2 + 80, w, -h / 2 + 80], NEGRO, 6);
          L(c, [360, -h / 2 + 80, 360, -h / 2 + 120], NEGRO, 6);
          for (var n = 0; n < 5; n++) { var an = E(360, -h / 2 + 150 + n * 52, 110 - Math.abs(n - 2) * 20, 30); F(c, an, n % 2 ? "#ffb800" : "#ffd400"); S(c, an, NEGRO, 6); }
          F(c, E(360, -h / 2 + 330, 24, 18), NEGRO);
          abejaC(c, -300, 80, 1, t, 1); abejaC(c, 40, 60, 1, t + 1, -1);
          var va = (Math.sin(t * 2.2) + 1) / 2, gx = lerp(-200, -60, va);
          F(c, C(gx, 40, 18), "#ff9f1a"); S(c, C(gx, 40, 18), NEGRO, 5);
          globo(c, -330, -150, "¡Tomá!", fam, -280, 10, (lt - 0.3) / 0.35);
          globo(c, 60, -190, "¡Gracias!", fam, 40, -10, (lt - 1.5) / 0.35);
        });
      } else if (e.b === 2) {
        var v = agua(e), nivel = 1 - (v - 18) / 52, v2 = cuadros(e, [1.4, 1]);
        panel(c, v2[0], "#ffe8a3", function (w, h) {
          for (var f = 0; f < 3; f++) for (var cc = 0; cc < 5; cc++) {
            var hx = -260 + cc * 116 + (f % 2) * 58, hy = -20 + f * 100, celda = Hx(hx, hy, 54);
            F(c, celda, clamp(nivel * 1.5 - (f * 5 + cc) * 0.05) > 0.5 ? "#ffb000" : "#fff6cc"); S(c, celda, NEGRO, 6);
          }
          for (var a3 = 0; a3 < 3; a3++) abejaC(c, -260 + a3 * 240, -200, 0.7, t + a3, 1);
          texto(c, "FFFFF", 330, -130, 64, fam, NEGRO, 400);
        });
        panel(c, v2[1], "#ff6b6b", function (w, h) {
          foco(c, w, h, t, "rgba(255,255,255,.35)");
          tipo(c, 220, fam, 400); c.textAlign = "center"; c.textBaseline = "middle";
          c.lineWidth = 18; c.strokeStyle = NEGRO; c.strokeText(Math.round(v) + "%", 0, -10); c.fillStyle = "#fff"; c.fillText(Math.round(v) + "%", 0, -10);
          F(c, R(-170, 120, 340, 70, 0), "#ffe14d"); c.lineWidth = 6; c.strokeRect(-170, 120, 340, 70);
          texto(c, "DE AGUA", 0, 158, 50, fam, NEGRO, 400);
        });
      } else {
        var v3 = cuadros(e, [1]);
        panel(c, v3[0], "#ffd400", function (w, h) {
          foco(c, w, h, t);
          var nv = sal(lt / 1.3), frasco = R(-150, -150, 300, 360, 50);
          F(c, frasco, "#e8f8ff");
          c.save(); c.beginPath(); frasco(c); c.clip(); F(c, R(-160, 210 - 340 * nv, 320, 400, 0), "#ffa000"); F(c, R(60, -150, 60, 400, 0), "rgba(0,0,0,.12)"); c.restore();
          S(c, frasco, NEGRO, 8); F(c, R(-120, -120, 26, 220, 13), "rgba(255,255,255,.8)");
          F(c, R(-170, -200, 340, 64, 14), "#e3262f"); S(c, R(-170, -200, 340, 64, 14), NEGRO, 8);
          estallido(c, 250, -180, 100, "¡LISTO!", fam, "#fff", (lt - 1.2) / 0.4);
          abejaC(c, -320, -60 + Math.sin(t * 3) * 20, 0.9, t, 1);
        });
      }
    },
    titulo: function (e, c, s, x, y) {
      var S2 = s.toUpperCase(); tipo(c, e.u * 2.4, e.F, 400); var w = c.measureText(S2).width + e.u * 3;
      F(c, R(x, y, w, e.u * 5, 0), "#fff"); c.strokeStyle = NEGRO; c.lineWidth = Math.max(1, e.u * 0.4); c.strokeRect(x, y, w, e.u * 5);
      texto(c, S2, x + w / 2, y + e.u * 2.6, e.u * 2.4, e.F, NEGRO, 400);
    },
    leyenda: function (e, c, z) {
      var s = e.txt.toUpperCase(), m = medir(c, s, e.F, 400, z.w * 0.86, z.h * 0.8, e.u * 5.4, 1.05);
      var w = m.ancho + e.u * 5, h = m.alto + e.u * 2.4;
      c.translate(z.x, z.y); c.rotate(-0.015); c.translate(-z.x, -z.y);
      F(c, R(z.x - w / 2 + e.u * 0.7, z.y - h / 2 + e.u * 0.7, w, h, 0), NEGRO);
      F(c, R(z.x - w / 2, z.y - h / 2, w, h, 0), ac(e, "#ffe14d"));
      c.strokeStyle = NEGRO; c.lineWidth = e.u * 0.45; c.strokeRect(z.x - w / 2, z.y - h / 2, w, h);
      revelar(c, z.x - w / 2, z.y - h / 2, w, h, e.lt / 0.35, function () {
        renglones(c, m, z.x, z.y, function (l, lx, ly) { c.textAlign = "center"; c.fillStyle = e.cfg.acento ? encima(e.cfg.acento, NEGRO) : NEGRO; c.fillText(l, lx, ly); });
      });
    }
  };


  /* ───────────── Cámara ─────────────
     lt: segundos dentro de la escena, p: avance 0..1 de la escena */
  var CAMARAS = {
    fija: function () { return {}; },
    acercar: function (e) { return { s: 1 + sal(e.p) * 0.16 }; },
    alejar: function (e) { return { s: 1.18 - sal(e.p) * 0.18 }; },
    paneo: function (e) { return { x: lerp(e.W * 0.06, -e.W * 0.06, e.p), s: 1.04 }; },
    cabeceo: function (e) { return { y: lerp(e.H * 0.05, -e.H * 0.05, e.p), s: 1.04 }; },
    holandes: function (e) { return { r: lerp(-0.07, 0.02, sal(e.p)), s: 1.08 }; },
    mano: function (e) {
      return {
        x: (Math.sin(e.t * 2.3) + Math.sin(e.t * 5.1) * 0.4) * e.u * 0.9,
        y: (Math.sin(e.t * 3.1) + Math.sin(e.t * 6.7) * 0.4) * e.u * 0.9,
        r: Math.sin(e.t * 1.7) * 0.008, s: 1.04
      };
    },
    golpe: function (e) { return { s: 1 + Math.pow(1 - clamp(e.lt / 0.35, 0, 1), 3) * 0.35 }; },
    latigo: function (e) {
      var k = 1 - sal(e.lt / 0.3);
      var fuera = sal((e.lt - (e.dur - 0.18)) / 0.18);
      return { x: k * e.W * 0.9 - fuera * e.W * 0.9 };
    },
    orbita: function (e) { var a = lerp(-1, 1, e.p); return { x: a * e.W * 0.035, sx: 1 - Math.abs(a) * 0.07, k: a * 0.035, s: 1.03 }; }
  };

  function aplicar(e, cam, peso) {
    var c = e.ctx;
    c.translate(e.W / 2 + (cam.x || 0) * peso, e.H / 2 + (cam.y || 0) * peso);
    c.rotate((cam.r || 0) * peso);
    c.transform(1, (cam.k || 0) * peso, 0, 1, 0, 0);
    var s = 1 + ((cam.s || 1) - 1) * peso;
    c.scale(s * (1 + ((cam.sx || 1) - 1) * peso), s);
    c.translate(-e.W / 2, -e.H / 2);
  }

  /* ═════════════ Objetos de cada rubro ═════════════
     Cada objeto se define una sola vez, con formas simples en una caja de ±240 alrededor del centro.
     Cada estilo lo hace con su propio material: tubo, masa, papel, linóleo, marcador…
     Una pieza es [color, forma] o [color, forma, grosor] cuando es una línea.
     Colores: a principal, b segundo, c detalle, d oscuro, w claro. */
  function gira(ang, x, y, forma) { return function (k) { k.save(); k.translate(x, y); k.rotate(ang); k.translate(-x, -y); forma(k); k.restore(); }; }
  function ruta(p) {
    return function (k) {
      k.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length; i += 6) k.bezierCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5]);
    };
  }
  function arco(x, y, r, a0, a1) { return function (k) { k.moveTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); k.arc(x, y, r, a0, a1); }; }

  var OBJETOS = {
    taza: function (t) {
      var o = [["b", E(0, 200, 235, 28)], ["a", arco(165, 20, 66, -1.5, 1.7), 32],
        ["a", ruta([-175, -70, -175, 60, -130, 180, -70, 188, -40, 192, 40, 192, 70, 188, 130, 180, 175, 60, 175, -70])],
        ["w", E(0, -70, 175, 34)], ["d", E(0, -66, 148, 22)]];
      for (var i = -1; i <= 1; i++) {
        var m = Math.sin(t * 2.2 + i * 1.7) * 22, x = i * 66;
        o.push(["w", ruta([x, -122, x + m, -150, x - m, -178, x + m * 0.4, -215 - (i ? 0 : 22)]), 13]);
      }
      return o;
    },
    tijera: function (t) {
      var a = 0.2 + 0.24 * Math.abs(Math.sin(t * 3.4)), o = [];
      [-1, 1].forEach(function (l) {
        o.push([l < 0 ? "a" : "b", gira(-l * a, 0, 20, E(l * 34, 158, 50, 66)), 28]);
        o.push(["w", gira(l * a, 0, 20, P([-20, 46, -4, -235, 10, -225, 24, 46]))]);
        o.push([l < 0 ? "a" : "b", gira(-l * a, 0, 20, P([-14, 22, 14, 22, l * 20 + 16, 100, l * 20 - 16, 100]))]);
      });
      o.push(["d", C(0, 20, 16)]);
      return o;
    },
    copa: function (t) {
      var ola = Math.sin(t * 2.4) * 10;
      return [["w", R(-9, 30, 18, 160, 6)], ["w", E(0, 200, 112, 20)], ["w", P([-205, -190, 205, -190, 0, 50])],
        ["a", P([-162, -142 + ola, 162, -142 - ola, 0, 40])], ["d", ruta([112, -240, 80, -190, 40, -130, 10, -84]), 9],
        ["c", C(70, -176, 34)], ["b", C(-54, -98 + Math.sin(t * 3) * 6, 12)], ["b", C(-8, -60 + Math.sin(t * 3 + 2) * 6, 9)]];
    },
    mancuerna: function (t) {
      var a = -0.16 + Math.sin(t * 3) * 0.07, y = Math.sin(t * 3) * 16, o = [["d", gira(a, 0, 0, R(-240, y - 17, 480, 34, 17))]];
      [-1, 1].forEach(function (l) {
        o.push(["a", gira(a, 0, 0, R(l * 160 - 32, y - 135, 64, 270, 20))]);
        o.push(["b", gira(a, 0, 0, R(l * 100 - 24, y - 98, 48, 196, 16))]);
      });
      return o;
    },
    casa: function (t) {
      var luz = Math.sin(t * 1.5) > -0.3 ? "c" : "d";
      return [["b", R(88, -205, 48, 120, 4)], ["w", R(-168, -46, 336, 246, 4)], ["a", P([-232, -36, 0, -226, 232, -36])],
        ["b", R(-38, 64, 80, 136, 6)], ["d", C(24, 134, 7)], [luz, R(-134, 6, 74, 74, 4)], [luz, R(64, 6, 74, 74, 4)], ["d", R(-236, 196, 472, 14, 6)]];
    },
    regalo: function (t) {
      var s = Math.max(0, Math.sin(t * 2.6)) * 30, g = Math.sin(t * 2.6) * 0.04;
      var o = [["a", R(-172, -36, 344, 236, 8)], ["b", R(-30, -36, 60, 236, 0)]];
      [["a", R(-200, -108, 400, 78, 8)], ["b", R(-30, -108, 60, 78, 0)], ["b", E(-68, -146, 66, 36, 0.42)], ["b", E(68, -146, 66, 36, -0.42)], ["c", C(0, -128, 24)]].forEach(function (p) {
        o.push([p[0], (function (f) { return function (k) { k.save(); k.translate(0, -s); k.rotate(g); f(k); k.restore(); }; })(p[1])]);
      });
      return o;
    },
    bolsa: function (t) {
      var g = Math.sin(t * 2.4) * 0.22;
      return [["d", ruta([-78, -70, -78, -250, 78, -250, 78, -70]), 18], ["a", P([-168, -96, 168, -96, 200, 206, -200, 206])], ["b", P([-184, 56, 184, 56, 193, 138, -193, 138])],
        ["d", C(-78, -62, 11)], ["d", C(78, -62, 11)], ["c", gira(g, 78, -62, P([78, -50, 112, -16, 112, 62, 44, 62, 44, -16]))]];
    },
    celular: function (t, lt) {
      var o = [["d", R(-124, -236, 248, 452, 36)], ["w", R(-104, -208, 208, 396, 16)]];
      [["a", -84, -174, 128], ["b", -28, -104, 112], ["a", -84, -34, 150]].forEach(function (b, i) {
        var k = rebote((lt - 0.4 - i * 0.45) / 0.4);
        if (k > 0) o.push([b[0], R(b[1] + (i === 1 ? b[3] * (1 - k) : 0), b[2], b[3] * k, 50, 18)]);
      });
      o.push(["c", R(-64, 108, 128, 48, 16)]);
      var n = rebote((lt - 1.5) / 0.4) * (1 + Math.sin(t * 6) * 0.05);
      if (n > 0) o.push(["c", C(126, -222, Math.max(1, 40 * n))]);
      return o;
    },
    megafono: function (t) {
      var a = Math.sin(t * 5) * 0.035 - 0.14, o = [["d", gira(a, 0, 0, P([-96, 40, -36, 40, -14, 178, -72, 178]))], ["b", gira(a, 0, 0, R(-196, -58, 104, 116, 22))],
        ["a", gira(a, 0, 0, P([-100, -54, 116, -170, 116, 170, -100, 54]))], ["w", gira(a, 0, 0, E(116, 0, 32, 170))]];
      for (var i = 0; i < 3; i++) if ((t * 2.4) % 4 > i + 0.4) o.push(["c", gira(a, 0, 0, arco(110, 0, 84 + i * 44, -0.52, 0.52)), 15]);
      return o;
    }
  };

  /* Trazo que se va dibujando, para cualquier forma */
  function aMedida(c, k, fn) { c.save(); if (k < 1) c.setLineDash([Math.max(0.1, 1900 * clamp(k)), 4000]); fn(); c.restore(); }
  /* Las líneas también necesitan volumen en los estilos que lo tienen */
  var entra = function (e) { return Math.max(0.01, rebote(e.lt / 0.55)); };

  var MATERIAL = {
    vector: function (c, e, o) {
      var col = { a: ac(e, "#f6a823"), b: "#3fb8a6", c: "#ff5f8f", d: "#3a2468", w: "#f4ecff" };
      F(c, E(0, 232, 250, 26), "rgba(30,10,60,.28)");
      var k = entra(e); c.scale(k, k);
      o.forEach(function (p) {
        var g = lin(c, 0, -230, 0, 210, [tono(col[p[0]], 0.28), col[p[0]], tono(col[p[0]], -0.16)]);
        if (p[2]) { S(c, p[1], g, p[2]); return; }
        F(c, p[1], g); luna(c, p[1], -16, -14, "rgba(60,10,70,.17)");
      });
    },
    acuarela: function (c, e, o) {
      var col = { a: ac(e, "#e4572e"), b: "#6aa6c8", c: "#e9a83a", d: "#4a3426", w: "#b9d3d8" };
      o.forEach(function (p, i) {
        var k = clamp((e.lt - i * 0.12) / 0.8); if (!k) return;
        /* papel debajo, para que las capas no se ensucien entre sí */
        if (!p[2]) { c.globalAlpha = 0.9 * k; F(c, p[1], "#f6f0e3"); c.globalAlpha = 1; }
        c.save(); c.globalCompositeOperation = "multiply";
        for (var j = 0; j < 5; j++) {
          c.save(); c.translate((azar(i * 9 + j) - 0.5) * 13, (azar(i * 5 + j + 3) - 0.5) * 13); c.globalAlpha = 0.2 * k;
          if (p[2]) S(c, p[1], col[p[0]], p[2] * (0.8 + azar(j) * 0.4)); else F(c, p[1], col[p[0]]);
          c.restore();
        }
        c.globalAlpha = 0.4 * k; if (!p[2]) S(c, p[1], col[p[0]], 3);
        c.restore();
        aMedida(c, k, function () { S(c, p[1], "rgba(70,55,45,.42)", 1.8); });
      });
    },
    sombras: function (c, e, o) {
      varilla(c, -40, 150, e.t); varilla(c, 40, 150, e.t + 1);
      c.rotate(Math.sin(e.t * 1.4) * 0.03);
      var cal = { a: e.cfg.acento, b: "rgba(255,160,60,.92)", c: "#e0435c", w: "rgba(255,226,160,.9)" };
      o.forEach(function (p) {
        if (p[2]) { S(c, p[1], NEG, p[2]); return; }
        F(c, p[1], NEG);
        if (cal[p[0]]) { F(c, p[1], cal[p[0]]); S(c, p[1], NEG, 15); }
      });
    },
    pizarra: function (c, e, o) {
      var col = { a: e.cfg.acento ? firme(e.cfg.acento) : TINTAS.azul, b: TINTAS.negro, c: TINTAS.rojo, d: TINTAS.negro, w: TINTAS.negro }, n = o.length;
      o.forEach(function (p, i) {
        var k = clamp((e.lt / 1.7) * n - i); if (k <= 0) return;
        /* tapa lo de atrás para que no se vean los trazos cruzados */
        if (!p[2]) { c.globalAlpha = 0.94 * k; F(c, p[1], "#f1f4f2"); c.globalAlpha = 1; }
        c.lineJoin = "round";
        aMedida(c, k, function () { c.globalAlpha = 0.93; S(c, p[1], col[p[0]], 10); c.translate(3, 2); c.globalAlpha = 0.35; S(c, p[1], col[p[0]], 5); });
        if (p[0] === "a" && !p[2] && k >= 1) { c.save(); c.beginPath(); p[1](c); c.clip(); c.globalAlpha = 0.28; for (var d = -700; d < 500; d += 26) L(c, [d, 260, d + 300, -260], col.a, 6); c.restore(); }
      });
    },
    noir: function (c, e, o) {
      var col = { b: GR[3], c: GR[5], d: GR[3], w: GR[5] };
      F(c, E(0, 228, 260, 22), "rgba(0,0,0,.6)");
      c.globalAlpha = clamp(e.lt / 0.6);
      o.forEach(function (p) {
        /* el principal es lo único con color, como la miel */
        var g = p[0] === "a" ? lin(c, -200, 0, 220, 0, e.cfg.acento ? [tono(e.cfg.acento, 0.25), e.cfg.acento, tono(e.cfg.acento, -0.45)] : ["#ffc64a", ORO, "#8a5a08"]) : lin(c, -200, 0, 220, 0, [tono(col[p[0]], 0.15), col[p[0]], GR[0]]);
        if (p[2]) S(c, p[1], g, p[2]);
        else { F(c, p[1], g); luna(c, p[1], -18, 4, "rgba(0,0,0,.36)"); }
      });
    },
    pixel: function (c, e, o) {
      var col = { a: ac(e, "#ffcc33"), b: "#ff5c8a", c: "#3cc85a", d: "#4a3a63", w: "#e9f6ff" }, lado = 52, caja = 520;
      c.save(); c.translate(-800, -415); piso8(c); c.restore();
      var n = MATERIAL.mini || (MATERIAL.mini = lienzo(lado, lado)), x = MATERIAL.miniX || (MATERIAL.miniX = n.getContext("2d", { willReadFrequently: true }));
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, lado, lado);
      x.setTransform(lado / caja, 0, 0, lado / caja, lado / 2, lado / 2); x.lineJoin = "round";
      o.forEach(function (p) { if (p[2]) { S(x, p[1], PAL8.k, p[2] + 22); S(x, p[1], col[p[0]], Math.max(14, p[2])); } else { S(x, p[1], PAL8.k, 22); F(x, p[1], col[p[0]]); } });
      var d = x.getImageData(0, 0, lado, lado), b = d.data, pal = [PAL8.k, col.a, col.b, col.c, col.d, col.w].map(function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); });
      for (var i = 0; i < b.length; i += 4) {
        if (b[i + 3] < 128) { b[i + 3] = 0; continue; }
        var m = 1e9, q = pal[0];
        pal.forEach(function (h) { var z = Math.pow(h[0] - b[i], 2) + Math.pow(h[1] - b[i + 1], 2) + Math.pow(h[2] - b[i + 2], 2); if (z < m) { m = z; q = h; } });
        b[i] = q[0]; b[i + 1] = q[1]; b[i + 2] = q[2]; b[i + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      c.save(); c.imageSmoothingEnabled = false; var sube = Math.round(Math.max(0, 1 - e.lt / 0.4) * 20) * 20 + (Math.floor(e.t * 3) % 2) * 10;
      c.drawImage(n, -caja / 2, -caja / 2 + 60 - sube, caja, caja); c.restore();
    },
    plastilina: function (c, e, o) {
      var col = { a: ac(e, "#ffc93a"), b: "#ff7aa8", c: "#5cc3a4", d: "#a8441f", w: "#fff3dc" }, q = Math.floor(e.t * 12);
      contacto(c, 0, 224, 270);
      var k = entra(e); c.scale(k, k); c.rotate((azar(q) - 0.5) * 0.012);
      o.forEach(function (p) {
        if (!p[2]) { masa(c, p[1], col[p[0]]); return; }
        S(c, p[1], tono(col[p[0]], -0.2), p[2]); c.save(); c.translate(-2, -3); S(c, p[1], col[p[0]], p[2] * 0.78); c.translate(-2, -3); S(c, p[1], "rgba(255,255,255,.4)", p[2] * 0.2); c.restore();
      });
    },
    diorama: function (c, e, o) {
      var col = { a: ac(e, PAPEL.coral), b: PAPEL.verde, c: PAPEL.mostaza, d: PAPEL.azul, w: PAPEL.crema };
      c.save(); c.translate(-800, -415); capa(c, P(colinaP(690, 16, 2)), PAPEL.menta, 1); c.restore();
      c.translate(0, 236); c.scale(1, Math.max(0.01, rebote(e.lt / 0.6))); c.translate(0, -236);
      o.forEach(function (p, i) {
        if (!p[2]) { capa(c, p[1], col[p[0]], 1 + (i % 3)); return; }
        c.save(); c.shadowColor = "rgba(50,35,30,.32)"; c.shadowBlur = 9; c.shadowOffsetY = 5; S(c, p[1], col[p[0]], p[2]); c.restore();
      });
    },
    neon: function (c, e, o) {
      var col = { a: ac(e, "#ff3d81"), b: "#7fe7ff", c: "#ffd23f", d: "#b98cff", w: "#fff0f6" };
      o.forEach(function (p, i) { tubo(c, p[1], col[p[0]], prende(e, 0.1 + i * 0.11, i + 1), 9); });
    },
    plano: function (c, e, o) {
      var n = o.length;
      o.forEach(function (p, i) {
        var k = clamp((e.lt / 1.6) * n - i * 0.8); if (k <= 0) return;
        if (!p[2]) F(c, p[1], "rgba(23,70,138,.96)");
        aMedida(c, k, function () { S(c, p[1], p[0] === "a" && e.cfg.acento ? claro(e.cfg.acento) : TIN, p[2] ? Math.min(p[2], 10) : 4); });
        if (p[0] === "a" && !p[2] && k >= 1) corte(c, p[1], 18);
      });
      cota(c, -240, 262, 240, 262, "480", (e.lt - 1.4) / 0.5, e.F);
      cota(c, -292, -230, -292, 214, "444", (e.lt - 1.6) / 0.5, e.F);
    },
    grabado: function (c, e, o) {
      var q = Math.floor(e.t * 8); REG = [7 + azar(q) * 5, 6 + azar(q + 3) * 5];
      F(c, E(0, 226, 260, 16), TINTA);
      o.forEach(function (p, i) {
        if (p[2]) { S(c, p[1], TINTA, p[2]); if (p[2] > 20) S(c, p[1], HOJA, 4); return; }
        if (p[0] === "a") { F(c, p[1], HOJA); rojo(c, p[1], e.cfg.acento); S(c, p[1], TINTA, 9); }
        else if (p[0] === "w") { F(c, p[1], HOJA); rayas(c, p[1], 0.7, 15, 3); S(c, p[1], TINTA, 9); }
        else { F(c, p[1], TINTA); rayas(c, p[1], p[0] === "c" ? -0.6 : 0.5, 17, 3.5, HOJA); S(c, p[1], TINTA, 8); }
      });
    },
    comic: function (c, e, o) {
      var col = { a: ac(e, "#ffd400"), b: "#ff5c8a", c: "#37c0f0", d: "#3b3b46", w: "#fffdf3" }, r = cuadros(e, [1])[0];
      c.translate(-800, -415);
      panel(c, r, "#7fd6f5", function (w, h) {
        foco(c, w, h, e.t, "rgba(255,255,255,.75)");
        var k = entra(e) * 1.12; c.scale(k, k); c.rotate(Math.sin(e.t * 9) * 0.012);
        o.forEach(function (p) {
          if (p[2]) { S(c, p[1], NEGRO, p[2] + 14); S(c, p[1], col[p[0]], p[2]); return; }
          F(c, p[1], col[p[0]]); luna(c, p[1], -14, -12, "rgba(0,0,0,.16)"); S(c, p[1], NEGRO, 10);
        });
      });
    }
  };
  function dibujarObjeto(c, e) {
    c.save(); c.translate(800, 415);
    MATERIAL[ESTILOS[e.cfg.estilo] ? e.cfg.estilo : "vector"](c, e, OBJETOS[e.objeto](e.t, e.lt));
    c.restore();
  }

  function duracion(cfg) { return cfg.escenas.reduce(function (a, s) { return a + (s.dur || 3); }, 0); }

  function cuadro(ctx, cfg, t, i, inicio) {
    var W = ctx.canvas.width, H = ctx.canvas.height, esc = cfg.escenas[i], dur = esc.dur || 3;
    var b = MOMENTOS.indexOf(esc.dibujo === "mesa" ? "frasco" : esc.dibujo);
    if (b < 0) b = i % 4;
    return {
      ctx: ctx, cfg: cfg, W: W, H: H, u: Math.min(W, H) / 100, t: t, lt: t - inicio, dur: dur,
      p: clamp((t - inicio) / dur), i: i, b: b, txt: (esc.texto || "").trim(), F: cfg.fuente || "Archivo", vertical: H > W * 1.1, soloTexto: esc.dibujo === "texto", objeto: OBJETOS[esc.dibujo] ? esc.dibujo : ""
    };
  }

  function pintar(e) {
    var st = ESTILOS[e.cfg.estilo] || ESTILOS.vector, c = e.ctx;
    var cam = (CAMARAS[e.cfg.camara] || CAMARAS.fija)(e);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, e.W, e.H);
    c.save(); aplicar(e, cam, 0.35); st.fondo(e, c); c.restore();
    c.save(); aplicar(e, cam, 1);
    var v = visible(e);
    c.translate(e.W / 2, v.cy); c.scale(v.s, v.s); c.translate(-800, -450);
    c.lineCap = "round"; c.lineJoin = "round";
    if (e.objeto) dibujarObjeto(c, e); else if (!e.soloTexto) st.escena(c, e);
    c.restore();
    if (st.encima) { c.save(); st.encima(e, c); c.restore(); }
    if (e.cfg.titulo) { c.save(); st.titulo(e, c, e.cfg.titulo, e.u * 3, e.vertical ? e.H * 0.05 : e.u * 3); c.restore(); }
    if (e.txt) {
      c.save();
      var z = zona(e);
      if (e.soloTexto || e.objeto) { var k = e.objeto ? (e.cfg.estilo === "noir" ? 1 : e.txt.length <= 26 ? 1.5 : 1.3) : (e.vertical ? 1.7 : 2.1) * (e.txt.length <= 12 ? 1.7 : e.txt.length <= 26 ? 1.25 : 1); c.translate(z.x, z.y); c.scale(k, k); c.translate(-z.x, -z.y); z.w /= k; z.h /= k; }
      st.leyenda(e, c, z);
      c.restore();
    }
    c.restore();
  }

  /* ───────────── Explicaciones: cada estilo vive en su archivo (public/estudio/estilos) ─────────────
     El lado corto del cuadro mide siempre 900: 1600 × 900, 900 × 1600 o 900 × 900. */
  var MUESTRAS = {};
  function lugares(W, H) {
    if (H > W) return { titulo: { x: 450, y: 190, w: 760, h: 110 }, dibujo: { x: 50, y: 290, w: 800, h: 830 }, texto: { x: 450, y: 1255, w: 760, h: 210 } };
    if (H === W) return { titulo: { x: 450, y: 74, w: 800, h: 74 }, dibujo: { x: 50, y: 130, w: 800, h: 560 }, texto: { x: 450, y: 785, w: 800, h: 150 } };
    return { titulo: { x: 800, y: 74, w: 1400, h: 74 }, dibujo: { x: 100, y: 130, w: 1400, h: 570 }, texto: { x: 800, y: 790, w: 1300, h: 130 } };
  }
  function pintarMuestra(ctx, cfg, t) {
    var cw = ctx.canvas.width, ch = ctx.canvas.height, s = Math.min(cw, ch) / 900, m = MUESTRAS[cfg.estilo], ini = 0;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!m) { ctx.fillStyle = (cfg.paleta || ["#0a2a20"])[0]; ctx.fillRect(0, 0, cw, ch); ctx.restore(); return; }
    var pasos = cfg.escenas.map(function (q) { var o = { texto: (q.texto || "").trim(), ini: ini, dur: q.dur || 3 }; ini += o.dur; return o; });
    var i = pasos.length - 1; while (i > 0 && t < pasos[i].ini) i--;
    var W = Math.round(cw / s), H = Math.round(ch / s), l = lugares(W, H);
    var e = {
      cfg: cfg, id: cfg.estilo, W: W, H: H, t: t, total: ini, i: i, lt: t - pasos[i].ini, dur: pasos[i].dur, p: clamp((t - pasos[i].ini) / pasos[i].dur),
      vertical: H > W, cuadrado: H === W, titulo: pasos[0].texto, txt: pasos[i].texto, pasos: pasos, px: s,
      zTitulo: l.titulo, zDibujo: l.dibujo, zTexto: l.texto,
      /* segundos desde que empezó el paso n (negativo si todavía no) */
      desde: function (n) { return t - (pasos[n] ? pasos[n].ini : ini); },
      /* 0 → 1 suavizado: arranca "espera" segundos después del paso n y tarda "dur" */
      k: function (n, dur, espera) { return sal((this.desde(n) - (espera || 0)) / (dur || 0.6)); },
      kl: function (n, dur, espera) { return clamp((this.desde(n) - (espera || 0)) / (dur || 0.6)); },
      ac: function (base) { return cfg.acento || base; },
      /* capa fija del tamaño del cuadro: se calcula una vez y se pega */
      capa: function (clave, fn) {
        var n = T.hacer(cfg.estilo + "-" + clave + "-" + (cfg.acento || ""), cw, ch, function (k) { k.scale(s, s); k.lineCap = "round"; k.lineJoin = "round"; fn(k); });
        ctx.drawImage(n, 0, 0, W, H);
      }
    };
    ctx.setTransform(cw / W, 0, 0, ch / H, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    m.dibujar(ctx, e);
    ctx.restore();
  }

  var previa = null;
  function render(ctx, cfg, t) {
    if (cfg.muestra) { var largoM = duracion(cfg); return pintarMuestra(ctx, cfg, ((t % largoM) + largoM) % largoM); }
    var total = duracion(cfg);
    t = ((t % total) + total) % total;
    var i = 0, inicio = 0;
    while (i < cfg.escenas.length - 1 && t >= inicio + (cfg.escenas[i].dur || 3)) { inicio += cfg.escenas[i].dur || 3; i++; }
    var e = cuadro(ctx, cfg, t, i, inicio);
    pintar(e);
    /* fundido corto con el final de la escena anterior */
    var fundido = 0.4;
    if (i > 0 && e.lt < fundido) {
      var W = ctx.canvas.width, H = ctx.canvas.height;
      if (!previa || previa.width !== W || previa.height !== H) previa = lienzo(W, H);
      pintar(cuadro(previa.getContext("2d"), cfg, inicio - 0.001, i - 1, inicio - (cfg.escenas[i - 1].dur || 3)));
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - suave(e.lt / fundido); ctx.drawImage(previa, 0, 0); ctx.restore();
    }
  }

  /* ───────────── Luces y sombras ───────────── */
  function luz(ctx, o) {
    var W = ctx.canvas.width, H = ctx.canvas.height, u = Math.min(W, H) / 100;
    var a = (o.angulo * Math.PI) / 180;
    var lx = Math.cos(a), ly = Math.sin(a); /* de dónde viene la luz */
    var piso = H * 0.68, x = W / 2, r = u * 17, y = piso - r;
    var tipo = o.tipo;
    var fondo = tipo === "plana" ? "#e8b23a" : tipo === "contraluz" ? "#0d0d10" : "#4a4a50";
    ctx.save();
    ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = tipo === "plana" ? "#d79c22" : tipo === "contraluz" ? "#16161a" : "#5c5c63";
    ctx.fillRect(0, piso, W, H - piso);

    var largo = clamp(1 / Math.max(0.25, Math.abs(ly)), 1, 3.6);
    if (tipo === "plana") {
      ctx.fillStyle = "#a9740f";
      ctx.beginPath();
      var nx = -ly, ny = lx, L = u * 90;
      ctx.moveTo(x + nx * r, y + ny * r);
      ctx.lineTo(x + nx * r - lx * L, y + ny * r - ly * L);
      ctx.lineTo(x - nx * r - lx * L, y - ny * r - ly * L);
      ctx.lineTo(x - nx * r, y - ny * r);
      ctx.fill();
    } else if (tipo !== "contacto") {
      var blur = tipo === "suave" ? u * 7 : tipo === "dura" || tipo === "cenital" ? u * 0.4 : u * 2.5;
      ctx.filter = "blur(" + blur + "px)";
      ctx.fillStyle = "rgba(0,0,0," + (tipo === "suave" ? 0.38 : 0.62) + ")";
      var sx = tipo === "cenital" ? x : x - lx * r * largo * 0.85;
      ctx.beginPath();
      ctx.ellipse(sx, piso + u, tipo === "cenital" ? r * 0.95 : r * (0.6 + largo * 0.45), r * 0.17, 0, 0, TAU);
      ctx.fill();
      ctx.filter = "none";
    }
    /* sombra de contacto: siempre pega el objeto al piso */
    ctx.filter = "blur(" + u * 0.9 + "px)";
    ctx.fillStyle = "rgba(0,0,0,.55)";
    ctx.beginPath(); ctx.ellipse(x, piso + u * 0.4, r * 0.5, r * 0.07, 0, 0, TAU); ctx.fill();
    ctx.filter = "none";

    var dx = tipo === "cenital" ? 0 : lx, dy = tipo === "cenital" ? -1 : ly;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (tipo === "plana") { ctx.fillStyle = "#f4f1e8"; ctx.fill(); }
    else if (tipo === "contraluz") { ctx.fillStyle = "#1b1b20"; ctx.fill(); }
    else {
      var gr = ctx.createRadialGradient(x + dx * r * 0.55, y + dy * r * 0.55, r * 0.04, x, y, r * (tipo === "suave" ? 1.7 : 1.25));
      gr.addColorStop(0, "#fbfbf6");
      gr.addColorStop(tipo === "suave" ? 0.6 : 0.45, "#a9a9a2");
      gr.addColorStop(1, tipo === "suave" ? "#5d5d5a" : "#141416");
      ctx.fillStyle = gr; ctx.fill();
    }
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    var recorte = function (vx, vy, color, grosor) {
      ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.filter = "blur(" + u * 0.7 + "px)";
      var ang = Math.atan2(vy, vx);
      ctx.beginPath(); ctx.arc(x, y, r - grosor * 0.2, ang - 1, ang + 1); ctx.stroke();
      ctx.filter = "none";
    };
    if (tipo === "contraluz") recorte(lx, ly, "#9FE0BD", u * 3);
    if (tipo === "tres") { recorte(-lx, ly, "#6fb4ff", u * 2.2); recorte(-lx * 0.6, -0.8, "#fff3d6", u * 1.6); }
    ctx.restore();

    if (tipo !== "contacto") {
      var px = x + dx * u * 36, py = y + dy * u * 36;
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath(); ctx.arc(px, py, u * 2.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  /* Graba una pasada completa a tiempo real. Devuelve { blob, ext }. */
  function grabar(cfg, w, h, avisar) {
    var lienzo = document.createElement("canvas");
    lienzo.width = w; lienzo.height = h;
    var ctx = lienzo.getContext("2d"), total = duracion(cfg);
    var tipos = ["video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm"];
    var tipo = tipos.filter(function (m) { return g.MediaRecorder && MediaRecorder.isTypeSupported(m); })[0];
    if (!tipo || !lienzo.captureStream) return Promise.reject(new Error("Este navegador no puede grabar video. Probá con Chrome o Edge."));
    var cargas = FUENTES.concat([cfg.fuente], (MUESTRAS[cfg.estilo] && MUESTRAS[cfg.estilo].fuentes) || []).map(function (f) { return document.fonts.load('700 40px "' + f + '"'); });
    return Promise.all(cargas).then(function () {
      return new Promise(function (listo) {
        /* un cuadro de cada escena antes de grabar: deja listas las texturas y el arranque no se traba */
        var antes = 0; (cfg.escenas || []).forEach(function (s) { render(ctx, cfg, antes + s.dur * 0.6); antes += s.dur; });
        render(ctx, cfg, 0);
        var rec = new MediaRecorder(lienzo.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 10000000 });
        var partes = [], arranque = null;
        rec.ondataavailable = function (ev) { partes.push(ev.data); };
        rec.onstop = function () {
          listo({ blob: new Blob(partes, { type: tipo }), ext: tipo.indexOf("mp4") > 0 ? "mp4" : "webm" });
        };
        rec.start();
        (function cuadro(ahora) {
          if (arranque === null) arranque = ahora || performance.now();
          var t = ((ahora || arranque) - arranque) / 1000;
          if (t >= total) { rec.stop(); return; }
          render(ctx, cfg, t);
          if (avisar) avisar(t / total);
          requestAnimationFrame(cuadro);
        })();
      });
    });
  }

  /* lo que usan los archivos de cada estilo (kit.js le suma ruido, texto que se ajusta, sombreadores y 3D) */
  var T = { TAU: TAU, clamp: clamp, lerp: lerp, sal: sal, suave: suave, rebote: rebote, azar: azar, bz: bz, tono: tono, aHex: aHex, brillo: brillo, claro: claro, firme: firme, encima: encima, lienzo: lienzo,
    E: E, C: C, R: R, P: P, Hx: Hx, F: F, S: S, L: L, lin: lin, rad: rad, luna: luna, estrella: estrella, largo: largo, trazar: trazar, pCirculo: pCirculo, pRect: pRect, subdividir: subdividir, temblor: temblor,
    tipo: tipo, partir: partir, medir: medir, renglones: renglones, texto: texto, revelar: revelar };
  function registrar(id, m) { MUESTRAS[id] = m; }

  g.MybMotor = { T: T, registrar: registrar, tiene: function (id) { return !!MUESTRAS[id]; }, render: render, duracion: duracion, luz: luz, grabar: grabar, momentos: MOMENTOS, objetos: Object.keys(OBJETOS) };
})(window);
