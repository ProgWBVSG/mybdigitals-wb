/* Estudio MYB · caja de herramientas de los estilos.
   Se carga después de motor.js. Agrega a MybMotor.T: ruido, texto que se ajusta solo, telas de trabajo, sombreadores y 3D con sombras. */
(function (g) {
  "use strict";
  var T = g.MybMotor.T, clamp = T.clamp, lienzo = T.lienzo;

  /* ───────────── Números y color ───────────── */
  function h3(x, y, z) { var n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); }
  T.ruido = function (x, y, z) {
    y = y || 0; z = z || 0;
    var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), a = x - X, b = y - Y, c = z - Z;
    a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
    var m = function (p, q, k) { return p + (q - p) * k; };
    return m(m(m(h3(X, Y, Z), h3(X + 1, Y, Z), a), m(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), a), b), m(m(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), a), m(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), a), b), c);
  };
  T.fbm = function (x, y, oct, z) { var s = 0, a = 0.5, n = 0; for (var i = 0; i < (oct || 4); i++) { s += T.ruido(x, y, z) * a; n += a; x *= 2.03; y *= 2.03; a *= 0.5; } return s / n; };
  T.rgb = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  T.hex = function (r) { return "#" + r.map(function (v) { return ("0" + Math.round(clamp(v, 0, 255)).toString(16)).slice(-2); }).join(""); };
  T.mezcla = function (a, b, k) { a = T.rgb(a); b = T.rgb(b); k = clamp(k); return T.hex([0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * k; })); };
  T.alfa = function (h, a) { return "rgba(" + T.rgb(h).join(",") + "," + a + ")"; };

  /* ───────────── Telas ───────────── */
  var telas = {}, orden = [];
  /* textura o dibujo que se calcula una sola vez: (clave, ancho, alto en píxeles, fn(contexto, w, h)) */
  T.hacer = function (clave, w, h, fn) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    var k = clave + "|" + w + "x" + h, n = telas[k];
    if (!n) {
      n = telas[k] = lienzo(w, h); fn(n.getContext("2d"), w, h); orden.push(k);
      while (orden.length > 60) delete telas[orden.shift()];
    }
    return n;
  };
  /* tela de trabajo reutilizable, vacía en cada llamada */
  var trabajo = {};
  T.tela = function (clave, w, h) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    var n = trabajo[clave] || (trabajo[clave] = lienzo(w, h));
    if (n.width !== w || n.height !== h) { n.width = w; n.height = h; } else { var k = n.getContext("2d"); k.setTransform(1, 0, 0, 1, 0, 0); k.globalAlpha = 1; k.globalCompositeOperation = "source-over"; k.filter = "none"; k.clearRect(0, 0, w, h); }
    return n;
  };

  /* ───────────── Texto que entra solo en su caja ─────────────
     o: { x, y (centro), w, h, max, fuente, peso, italica, inter, color, alinear: "center"|"left", escribir: 0..1, sinDibujar, letra: fn(c, letra, x, y, i, tam, ancho) }
     Devuelve { x, y, w, h, tam, lineas } con la caja real del texto. */
  T.frase = function (c, txt, o) {
    var fam = o.fuente, peso = o.peso || 700, inter = o.inter || 1.14;
    var m = T.medir(c, txt, fam, peso, o.w, o.h, o.max || 120, inter, o.italica);
    var izq = o.alinear === "left", x0 = izq ? o.x - o.w / 2 : o.x, caja = { x: izq ? x0 : o.x - m.ancho / 2, y: o.y - m.alto / 2, w: m.ancho, h: m.alto, tam: m.tam, lineas: m.lineas };
    if (o.sinDibujar) return caja;
    c.save(); T.tipo(c, m.tam, fam, peso, o.italica); c.textBaseline = "middle"; c.textAlign = "left";
    if (o.color) c.fillStyle = o.color;
    var total = m.lineas.join("").length, tope = o.escribir === undefined ? 1e9 : Math.floor(clamp(o.escribir) * total + 0.001), n = 0;
    m.lineas.forEach(function (l, i) {
      var w = c.measureText(l).width, x = izq ? x0 : o.x - w / 2, y = o.y - m.alto / 2 + m.paso / 2 + i * m.paso;
      if (o.letra) { for (var j = 0; j < l.length && n < tope; j++, n++) { var antes = c.measureText(l.slice(0, j)).width, aw = c.measureText(l[j]).width; if (l[j] !== " ") o.letra(c, l[j], x + antes, y, n, m.tam, aw); } }
      else { var s = l.slice(0, Math.max(0, tope - n)); n += l.length; if (o.borde) { c.strokeStyle = o.borde[0]; c.lineWidth = o.borde[1]; c.lineJoin = "round"; c.strokeText(s, x, y); } c.fillText(s, x, y); }
    });
    c.restore();
    return caja;
  };

  /* ───────────── WebGL compartido ───────────── */
  var gl = null, nodo = null, progs = {}, bufs = new Map(), texs = new Map(), sombraFB = null, vaoLleno = null;
  function abrirGL() {
    if (gl && !gl.isContextLost()) return gl;
    nodo = lienzo(16, 16); progs = {}; bufs = new Map(); texs = new Map(); sombraFB = null; vaoLleno = null;
    gl = nodo.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false });
    return gl;
  }
  function programa(clave, v, f) {
    if (progs[clave]) return progs[clave];
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) {
      var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("Sombreador " + clave + ": " + gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("Sombreador " + clave + ": " + gl.getProgramInfoLog(p));
    var u = {}; return (progs[clave] = { p: p, u: function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)); } });
  }
  function tamano(w, h) { if (nodo.width < w) nodo.width = w; if (nodo.height < h) nodo.height = h; }
  function textura(cv, viva) {
    var t = texs.get(cv);
    if (!t) { t = gl.createTexture(); texs.set(cv, t); viva = true; gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (viva) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); }
    if (texs.size > 40) { var viejo = texs.keys().next().value; if (viejo !== cv) { gl.deleteTexture(texs.get(viejo)); texs.delete(viejo); } }
    return t;
  }
  /* pega en c lo recién dibujado; res = píxeles reales */
  function pegar(c, w, h, x, y, W, H) { c.drawImage(nodo, 0, nodo.height - h, w, h, x, y, W, H); }
  function pixeles(c, W, H, tope) {
    var m = c.getTransform(), s = Math.hypot(m.a, m.b) || 1, k = Math.min(1, (tope || 1600) / (Math.max(W, H) * s));
    return [Math.max(2, Math.round(W * s * k)), Math.max(2, Math.round(H * s * k))];
  }

  /* Sombreador a pantalla completa.
     codigo: GLSL ES 3.00 con "vec4 pinta(vec2 p)" (p en píxeles, origen abajo a la izquierda). Ya vienen: uniform vec2 R; uniform float t; hash(), noise(), fbm().
     unis: { nombre: número | [2..4] | [números…] (float[n]) | canvas } declarados en el código. canvas = sampler2D; si cambia cuadro a cuadro ponerle canvas.vivo = true. */
  var RUIDO = "float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}\nfloat fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}\n";
  T.sombreador = function (c, clave, codigo, unis, x, y, W, H, tope) {
    if (!abrirGL()) return false;
    var px = pixeles(c, W, H, tope), w = px[0], h = px[1]; tamano(w, h);
    var P = programa("s-" + clave, "#version 300 es\nlayout(location=0) in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}", "#version 300 es\nprecision highp float;precision highp int;uniform vec2 R;uniform float t;out vec4 sale;\n" + RUIDO + codigo + "\nvoid main(){vec4 o=pinta(gl_FragCoord.xy);sale=vec4(o.rgb*o.a,o.a);}");
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.useProgram(P.p); gl.uniform2f(P.u("R"), w, h);
    var n = 0;
    Object.keys(unis || {}).forEach(function (k) {
      var v = unis[k], u = P.u(k); if (!u) return;
      if (v && v.getContext) { gl.activeTexture(gl.TEXTURE0 + n); textura(v, v.vivo); gl.uniform1i(u, n++); }
      else if (typeof v === "number") gl.uniform1f(u, v);
      else if (v.length <= 4) gl["uniform" + v.length + "fv"](u, v);
      else gl.uniform1fv(P.u(k + "[0]") || u, v);
    });
    if (!vaoLleno) { vaoLleno = gl.createVertexArray(); gl.bindVertexArray(vaoLleno); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    gl.bindVertexArray(vaoLleno); gl.drawArrays(gl.TRIANGLES, 0, 3);
    pegar(c, w, h, x, y, W, H);
    return true;
  };

  /* ───────────── 3D facetado con sombras ─────────────
     Eje Y para arriba. Matrices 4×4 por columnas. */
  var M = {
    id: function () { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    por: function (a, b) { var o = []; for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    mover: function (x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; },
    escala: function (x, y, z) { if (y === undefined) y = z = x; return [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]; },
    giroX: function (a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    giroY: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    giroZ: function (a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    /* M.serie(M.mover(..), M.giroY(..), M.escala(..)): se aplica de derecha a izquierda */
    serie: function () { var o = arguments[0]; for (var i = 1; i < arguments.length; i++) o = M.por(o, arguments[i]); return o; },
    punto: function (m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]]; }
  };
  var res = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  var cruz = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  var uni = function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; };
  function mirar(ojo, a, arriba) { var z = uni(res(ojo, a)), x = uni(cruz(arriba || [0, 1, 0], z)), y = cruz(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, ojo), -dot(y, ojo), -dot(z, ojo), 1]; }
  function persp(fov, a, n, f) { var k = 1 / Math.tan((fov * Math.PI) / 360); return [k / a, 0, 0, 0, 0, k, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; }
  function orto(w, h, n, f) { return [2 / w, 0, 0, 0, 0, 2 / h, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]; }

  /* Geometría: lista de triángulos sueltos con normal por cara. { p, n, u?, c? } */
  function malla() { return { p: [], n: [], u: [], c: [] }; }
  function lin2(h) { return T.rgb(h).map(function (v) { return Math.pow(v / 255, 2.2); }); }
  /* tri(malla, a, b, c, uv?, color?) en sentido antihorario visto de afuera */
  function tri(g3, a, b, c, uv, col) {
    var n = uni(cruz(res(b, a), res(c, a))), k = col ? (typeof col === "string" ? lin2(col) : col) : [1, 1, 1];
    [a, b, c].forEach(function (q, i) { g3.p.push(q[0], q[1], q[2]); g3.n.push(n[0], n[1], n[2]); var t = uv ? uv[i] : [0, 0]; g3.u.push(t[0], t[1]); g3.c.push(k[0], k[1], k[2]); });
    return g3;
  }
  function quad(g3, a, b, c, d, col) { tri(g3, a, b, c, [[0, 0], [1, 0], [1, 1]], col); return tri(g3, a, c, d, [[0, 0], [1, 1], [0, 1]], col); }
  var geo = {
    malla: malla, tri: tri, quad: quad,
    caja: function (w, h, d) { var x = w / 2, y = h / 2, z = d / 2, m = malla(); quad(m, [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]); quad(m, [x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]); quad(m, [x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]); quad(m, [-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]); quad(m, [-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]); return quad(m, [-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]); },
    /* cartel parado mirando a +z */
    cuadro: function (w, h) { return quad(malla(), [-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0]); },
    /* tronco de cono apoyado en y=0: r1 abajo, r2 arriba (r2 = 0 → cono) */
    cilindro: function (r1, r2, h, n) { var m = malla(); n = n || 8; for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, A = [Math.cos(a), -Math.sin(a)], B = [Math.cos(b), -Math.sin(b)]; var p = [A[0] * r1, 0, A[1] * r1], q = [B[0] * r1, 0, B[1] * r1], r = [B[0] * r2, h, B[1] * r2], s = [A[0] * r2, h, A[1] * r2]; if (r2 > 0) { quad(m, p, q, r, s); tri(m, [0, h, 0], s, r); } else tri(m, p, q, [0, h, 0]); tri(m, [0, 0, 0], q, p); } return m; },
    /* piedra o bola facetada; irregular 0..1 */
    esfera: function (r, det, irregular, semilla) {
      var f = (1 + Math.sqrt(5)) / 2, v = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]].map(uni);
      var c = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].map(function (t) { return t.map(function (i) { return v[i]; }); });
      for (var d = 0; d < (det === undefined ? 1 : det); d++) c = [].concat.apply([], c.map(function (t) { var a = uni([0, 1, 2].map(function (i) { return t[0][i] + t[1][i]; })), b = uni([0, 1, 2].map(function (i) { return t[1][i] + t[2][i]; })), e = uni([0, 1, 2].map(function (i) { return t[2][i] + t[0][i]; })); return [[t[0], a, e], [t[1], b, a], [t[2], e, b], [a, b, e]]; }));
      var m = malla(), k = function (p) { var q = r * (1 + (h3(Math.round(p[0] * 97) + (semilla || 0), Math.round(p[1] * 97), Math.round(p[2] * 97)) - 0.5) * (irregular || 0)); return [p[0] * q, p[1] * q, p[2] * q]; };
      c.forEach(function (t) { tri(m, k(t[0]), k(t[1]), k(t[2])); }); return m;
    },
    /* polígono [[x, y]…] antihorario, con espesor en z (convexo, o estrella desde su centro) */
    prisma: function (p, e) { var m = malla(), z = e / 2, cx = 0, cy = 0; p.forEach(function (q) { cx += q[0] / p.length; cy += q[1] / p.length; }); p.forEach(function (a, i) { var b = p[(i + 1) % p.length]; tri(m, [cx, cy, z], [a[0], a[1], z], [b[0], b[1], z]); tri(m, [cx, cy, -z], [b[0], b[1], -z], [a[0], a[1], -z]); quad(m, [a[0], a[1], -z], [b[0], b[1], -z], [b[0], b[1], z], [a[0], a[1], z]); }); return m; },
    /* terreno triangulado: alto(x, z) → y; color(x, y, z, normal) → "#hex" por cara */
    terreno: function (w, d, nx, nz, alto, color, desorden) {
      var m = malla(), P = function (i, j) { var b = i > 0 && j > 0 && i < nx && j < nz ? desorden || 0 : 0, x = (i / nx - 0.5) * w + (h3(i, j, 1) - 0.5) * b * (w / nx), z = (j / nz - 0.5) * d + (h3(i, j, 2) - 0.5) * b * (d / nz); return [x, alto(x, z), z]; };
      var cara = function (a, b, c) { var n = uni(cruz(res(b, a), res(c, a))); tri(m, a, b, c, null, color ? color((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3, n) : null); };
      for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) { var a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + 1), e = P(i + 1, j); if (h3(i, j, 3) > 0.5) { cara(a, b, c); cara(a, c, e); } else { cara(a, b, e); cara(b, c, e); } }
      return m;
    },
    /* cubos: lista de [x, y, z, "#color"]; saca las caras tapadas y oscurece los rincones */
    voxeles: function (lista, lado) {
      var L = lado || 1, hay = new Set(lista.map(function (v) { return v[0] + "," + v[1] + "," + v[2]; })), H = function (x, y, z) { return hay.has(x + "," + y + "," + z) ? 1 : 0; }, m = malla();
      var D = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]];
      lista.forEach(function (v) {
        var col = lin2(v[3]);
        D.forEach(function (d) {
          var n = d[0], a = d[1], b = d[2], x = v[0], y = v[1], z = v[2]; if (H(x + n[0], y + n[1], z + n[2])) return;
          var esq = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(function (q) {
            var f = function (i, j) { return H(x + n[0] + a[0] * i + b[0] * j, y + n[1] + a[1] * i + b[1] * j, z + n[2] + a[2] * i + b[2] * j); }, s1 = f(q[0], 0), s2 = f(0, q[1]), s3 = f(q[0], q[1]);
            return { p: [0, 1, 2].map(function (i) { return ([x, y, z][i] + 0.5 * (n[i] + a[i] * q[0] + b[i] * q[1])) * L; }), k: 1 - 0.17 * (s1 && s2 ? 3 : s1 + s2 + s3) };
          });
          var O = esq[0].k + esq[2].k < esq[1].k + esq[3].k ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3];
          O.forEach(function (i) { var q = esq[i]; m.p.push(q.p[0], q.p[1], q.p[2]); m.n.push(n[0], n[1], n[2]); m.u.push(0, 0); m.c.push(col[0] * q.k, col[1] * q.k, col[2] * q.k); });
        });
      });
      return m;
    },
    /* junta [[geo, matriz, "#color"]…] en una sola malla (mucho más rápido que objetos sueltos) */
    unir: function (partes) {
      var m = malla();
      partes.forEach(function (q) { var s = q[0], t = q[1] || M.id(), c = q[2] ? lin2(q[2]) : null; for (var i = 0; i < s.p.length; i += 9) { var v = [0, 3, 6].map(function (k) { return M.punto(t, [s.p[i + k], s.p[i + k + 1], s.p[i + k + 2]]); }), j = (i / 3) * 2, col = c ? [c[0] * s.c[i], c[1] * s.c[i + 1], c[2] * s.c[i + 2]] : null; tri(m, v[0], v[1], v[2], [[s.u[j], s.u[j + 1]], [s.u[j + 2], s.u[j + 3]], [s.u[j + 4], s.u[j + 5]]], col || [s.c[i], s.c[i + 1], s.c[i + 2]]); } });
      return m;
    }
  };

  var V3 = "#version 300 es\nlayout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 u;layout(location=3) in vec3 c;uniform mat4 VP,Mo,SO;out vec3 vP,vN,vC;out vec2 vU;out vec4 vS;void main(){vec4 w=Mo*vec4(p,1.);vP=w.xyz;vN=mat3(Mo)*n;vC=c;vU=u;vS=SO*w;gl_Position=VP*w;}";
  var F3 = "#version 300 es\nprecision highp float;precision highp sampler2DShadow;in vec3 vP,vN,vC;in vec2 vU;in vec4 vS;uniform vec3 color,luz,cLuz,cielo,suelo,ojo,cNiebla;uniform vec2 niebla;uniform float propia,esp,alfa,haySombra,tex,dosCaras;uniform sampler2D tx;uniform sampler2DShadow so;out vec4 sale;void main(){vec3 n=normalize(vN),v=normalize(ojo-vP);if(dosCaras>.5&&dot(n,v)<0.)n=-n;vec3 b=color*vC;float a=alfa;if(tex>.5){vec4 q=texture(tx,vU);b*=pow(q.rgb,vec3(2.2));a*=q.a;if(q.a<.05)discard;}float d=max(dot(n,luz),0.),s=1.;if(haySombra>.5){vec3 q=vS.xyz/vS.w*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){s=0.;float g=1./2048.;float bi=.0012+.003*(1.-d);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(so,vec3(q.xy+vec2(i,j)*g*1.3,q.z-bi));s/=9.;}}vec3 am=mix(suelo,cielo,n.y*.5+.5);vec3 o=b*(am+cLuz*d*s);vec3 r=reflect(-luz,n);o+=esp*cLuz*pow(max(dot(r,v),0.),32.)*s;o=mix(o,b,propia);float f=niebla.y>0.?smoothstep(niebla.x,niebla.y,length(ojo-vP)):0.;o=mix(o,cNiebla,f);sale=vec4(pow(clamp(o,0.,1.),vec3(1./2.2))*a,a);}";
  var VS = "#version 300 es\nlayout(location=0) in vec3 p;uniform mat4 SO,Mo;void main(){gl_Position=SO*Mo*vec4(p,1.);}";
  function vao(m) {
    var b = bufs.get(m); if (b) return b;
    b = { v: gl.createVertexArray(), n: m.p.length / 3, b: [] }; gl.bindVertexArray(b.v);
    [[m.p, 3], [m.n, 3], [m.u, 2], [m.c, 3]].forEach(function (a, i) { var q = gl.createBuffer(); b.b.push(q); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a[0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, a[1], gl.FLOAT, false, 0, 0); });
    bufs.set(m, b);
    if (bufs.size > 400) { var k = bufs.keys().next().value, o = bufs.get(k); gl.deleteVertexArray(o.v); o.b.forEach(function (q) { gl.deleteBuffer(q); }); bufs.delete(k); }
    return b;
  }
  function camara(o, a) { var V = mirar(o.ojo, o.mira || [0, 0, 0], o.arriba), n = o.cerca || 0.1, f = o.lejos || 400; return M.por(o.orto ? orto(o.orto * a, o.orto, -f, f) : persp(o.fov || 35, a, n, f), V); }

  /* T.g3.pintar(c, escena, x, y, w, h). escena:
     { ojo:[x,y,z], mira:[x,y,z], fov (vertical) u orto: alto del cuadro, luz:[hacia la luz], colorLuz, cielo, suelo (ambiente de arriba y de abajo),
       fondo: "#hex" o nada (transparente), niebla:{ color, desde, hasta }, sombra: radio que cubre la sombra alrededor de mira (0 = sin),
       objetos: [{ g: geo, m: matriz, color, textura: canvas, propia: 0..1 (luz propia), esp: 0..1 (brillo), alfa, dosCaras, sinSombra }] }
     Las geometrías se crean UNA vez y se guardan; sólo cambian las matrices. */
  T.g3 = {
    m: M, geo: geo,
    pintar: function (c, o, x, y, W, H, tope) {
      if (!abrirGL()) return false;
      var px = pixeles(c, W, H, tope), w = px[0], h = px[1]; tamano(w, h);
      var luz = uni(o.luz || [0.5, 0.8, 0.4]), mira = o.mira || [0, 0, 0], VP = camara(o, W / H), rs = o.sombra === undefined ? 20 : o.sombra, SO = M.id();
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
      if (rs) {
        if (!sombraFB) { var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); }); var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tx, 0); sombraFB = { fb: fb, tx: tx }; }
        SO = M.por(orto(rs * 2, rs * 2, -rs * 4, rs * 4), mirar([mira[0] + luz[0], mira[1] + luz[1], mira[2] + luz[2]], mira, Math.abs(luz[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0]));
        gl.bindFramebuffer(gl.FRAMEBUFFER, sombraFB.fb); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
        var Q = programa("sombra", VS, "#version 300 es\nprecision mediump float;void main(){}"); gl.useProgram(Q.p); gl.uniformMatrix4fv(Q.u("SO"), false, SO);
        o.objetos.forEach(function (b) { if (b.sinSombra || (b.alfa !== undefined && b.alfa < 0.6)) return; var v = vao(b.g); gl.uniformMatrix4fv(Q.u("Mo"), false, b.m || M.id()); gl.bindVertexArray(v.v); gl.drawArrays(gl.TRIANGLES, 0, v.n); });
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h);
      var fo = o.fondo ? T.rgb(o.fondo).map(function (v) { return v / 255; }) : null; gl.clearColor(fo ? fo[0] : 0, fo ? fo[1] : 0, fo ? fo[2] : 0, fo ? 1 : 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var P = programa("facetas", V3, F3), l3 = function (n, h) { var v = lin2(h); gl.uniform3f(P.u(n), v[0], v[1], v[2]); };
      gl.useProgram(P.p); gl.uniformMatrix4fv(P.u("VP"), false, VP); gl.uniformMatrix4fv(P.u("SO"), false, SO); gl.uniform3fv(P.u("luz"), luz); gl.uniform3fv(P.u("ojo"), o.ojo);
      l3("cLuz", o.colorLuz || "#ffffff"); l3("cielo", o.cielo || "#a9b8d8"); l3("suelo", o.suelo || "#6a5a5a"); l3("cNiebla", (o.niebla && o.niebla.color) || "#ffffff"); gl.uniform2f(P.u("niebla"), o.niebla ? o.niebla.desde : 0, o.niebla ? o.niebla.hasta : 0);
      gl.uniform1i(P.u("tx"), 0); gl.uniform1i(P.u("so"), 1); gl.uniform1f(P.u("haySombra"), rs ? 1 : 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sombraFB ? sombraFB.tx : null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      [0, 1].forEach(function (pasada) {
        if (pasada) gl.enable(gl.BLEND);
        o.objetos.forEach(function (b) {
          var transp = b.alfa !== undefined && b.alfa < 1; if (transp !== !!pasada || b.alfa === 0) return;
          var v = vao(b.g); l3("color", b.color || "#ffffff"); gl.uniformMatrix4fv(P.u("Mo"), false, b.m || M.id()); gl.uniform1f(P.u("propia"), b.propia || 0); gl.uniform1f(P.u("esp"), b.esp || 0); gl.uniform1f(P.u("alfa"), transp ? b.alfa : 1); gl.uniform1f(P.u("dosCaras"), b.dosCaras ? 1 : 0); gl.uniform1f(P.u("tex"), b.textura ? 1 : 0);
          if (b.textura) { gl.activeTexture(gl.TEXTURE0); textura(b.textura, b.textura.vivo); }
          gl.bindVertexArray(v.v); gl.drawArrays(gl.TRIANGLES, 0, v.n);
        });
      });
      gl.disable(gl.BLEND);
      pegar(c, w, h, x, y, W, H);
      return true;
    },
    /* dónde cae un punto 3D dentro del recuadro x, y, w, h: [x, y, visible] */
    donde: function (o, p, x, y, W, H) { var q = M.punto(camara(o, W / H), p); return [x + (q[0] / q[3] * 0.5 + 0.5) * W, y + (0.5 - q[1] / q[3] * 0.5) * H, q[3] > 0]; }
  };
})(window);
