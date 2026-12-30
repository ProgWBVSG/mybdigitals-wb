/* Motor de ediciones · Estudio MYB.
   Cada edición dibuja, sobre una persona real hablando, lo que un editor le agregaría: recorte, cortes, letras y elementos.
   El video de cada una trae tres paneles pegados: la toma cruda, la máscara de la persona y las tomas de apoyo.
   Todo se dibuja sobre un cuadro de 540 × 960. Sin dependencias. */
(function (g) {
  "use strict";

  var W = 540, H = 960, TAU = Math.PI * 2;
  var defs = {}, cache = {};

  /* ───────────── Utilidades ───────────── */
  var clamp = function (v, a, b) { if (a === undefined) { a = 0; b = 1; } return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var sal = function (k) { k = clamp(k); return 1 - Math.pow(1 - k, 4); };
  var suave = function (k) { k = clamp(k); return k * k * (3 - 2 * k); };
  var ambos = function (k) { k = clamp(k); return k < 0.5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2; };
  var rebote = function (k) { k = clamp(k); var c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  var azar = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  var num = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); };
  var rgba = function (h, a) { var n = num(h); return "rgba(" + n[0] + "," + n[1] + "," + n[2] + "," + a + ")"; };
  var tono = function (h, k) { return "#" + num(h).map(function (v) { v = Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); return ("0" + v.toString(16)).slice(-2); }).join(""); };
  var brillo = function (h) { var n = num(h); return (n[0] * 0.299 + n[1] * 0.587 + n[2] * 0.114) / 255; };
  var encima = function (h) { return brillo(h) > 0.55 ? "#101010" : "#ffffff"; };
  var claro = function (h) { for (var i = 0; i < 12 && brillo(h) < 0.62; i++) h = tono(h, 0.16); return h; };
  var firme = function (h) { for (var i = 0; i < 12 && brillo(h) > 0.45; i++) h = tono(h, -0.12); return h; };
  function hoja(w, h) { var n = document.createElement("canvas"); n.width = w; n.height = h; return n; }
  function guardada(clave, w, h, fn) { if (!cache[clave]) { var n = hoja(w, h); fn(n.getContext("2d"), w, h); cache[clave] = n; } return cache[clave]; }

  /* ───────────── La toma: recorte, borde, color y trama, en la placa de video ───────────── */
  var VS = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
  var FS = [
    "precision highp float;varying vec2 v;uniform sampler2D u;",
    "uniform vec4 cr,mr,vista;uniform vec2 px,sal;uniform float modo,borde,irreg,satP,satF,cont,bri,trama,semilla,separa;uniform vec3 colB,tinte,tinta,papel;",
    "float mask(vec2 p){if(p.x<0.||p.x>1.||p.y<0.)return 0.;p=clamp(p,vec2(.003),vec2(.997));return smoothstep(.12,.88,texture2D(u,mr.xy+p*mr.zw).r);}",
    "vec3 toma(vec2 p){p=clamp(p,vec2(.003),vec2(.997));return texture2D(u,cr.xy+p*cr.zw).rgb;}",
    "float az(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+semilla)*43758.5453);}",
    "float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}",
    "void main(){vec2 p=vista.xy+v*vista.zw;float m=mask(p);vec3 c=toma(p);",
    "if(separa>0.){c.r=toma(p+vec2(separa,0.)*px).r;c.b=toma(p-vec2(separa,0.)*px).b;}",
    "float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,mix(satF,satP,m));",
    "c=(c-.5)*cont+.5;c=c*bri*tinte;c=clamp(c,0.,1.);",
    "if(trama>0.){float L=dot(c,vec3(.299,.587,.114));vec2 q=v*sal;q=mat2(.866,.5,-.5,.866)*q/trama;vec2 d=fract(q)-.5;L=smoothstep(.05,.86,pow(max(L,0.),.58));float r=sqrt(clamp(1.-L*1.1,0.,1.))*.72;float k=smoothstep(r+.07,r-.07,length(d));c=mix(papel,tinta,k);}",
    "if(modo<.5){gl_FragColor=vec4(c,1.);return;}",
    "if(modo>1.5){gl_FragColor=vec4(colB*m,m);return;}",
    "float a=m;if(borde>0.){float b=borde*mix(1.,.55+.9*ru(p/px/26.),irreg);float o=0.;",
    "for(int i=0;i<20;i++){float t=float(i)*.314159;vec2 d=vec2(cos(t),sin(t))*px;o=max(o,mask(p+d*b));o=max(o,mask(p+d*b*.55));}",
    "c=mix(colB,c,m);a=max(m,o);}",
    "gl_FragColor=vec4(c*a,a);}"
  ].join("\n");

  var placa = null;
  function abrirPlaca() {
    if (placa) return placa;
    var n = hoja(16, 16), gl = n.getContext("webgl", { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return null;
    var sh = function (tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
    var u = {};
    "cr mr vista px sal modo borde irreg satP satF cont bri trama semilla separa colB tinte tinta papel".split(" ").forEach(function (k) { u[k] = gl.getUniformLocation(pr, k); });
    n.addEventListener("webglcontextlost", function () { placa = null; });
    placa = { n: n, gl: gl, u: u };
    return placa;
  }
  var v3 = function (h) { return num(h).map(function (x) { return x / 255; }); };

  /* o: rectángulo de salida (x, y, w, h) y qué parte del cuadro se ve (vista). Escribe en ctx ya escalado. */
  function pasar(k, o, vista) {
    var P = placa, gl = P.gl, m = k.toma, tw = m.w * 2 + m.apoyo, e = k.escala;
    var pw = Math.min(1600, Math.max(2, Math.round(o.w * e))), ph = Math.min(2400, Math.max(2, Math.round(o.h * e)));
    if (P.n.width < pw || P.n.height < ph) { P.n.width = Math.max(P.n.width, pw); P.n.height = Math.max(P.n.height, ph); }
    gl.viewport(0, P.n.height - ph, pw, ph);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, P.n.height - ph, pw, ph);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    var f = function (n, v) { gl.uniform1f(P.u[n], v); }, d = function (v, x) { return v === undefined ? x : v; };
    gl.uniform4f(P.u.cr, 0, 0, m.w / tw, 1); gl.uniform4f(P.u.mr, m.w / tw, 0, m.w / tw, 1);
    gl.uniform4f(P.u.vista, vista[0], vista[1], vista[2], vista[3]);
    gl.uniform2f(P.u.px, 1 / m.w, 1 / m.h); gl.uniform2f(P.u.sal, o.w, o.h);
    f("modo", o.silueta ? 2 : o.recorte ? 1 : 0); f("borde", d(o.borde, 0)); f("irreg", d(o.irregular, 0));
    f("satP", d(o.sat, 1)); f("satF", d(o.satFondo, d(o.sat, 1))); f("cont", d(o.contraste, 1)); f("bri", d(o.brillo, 1));
    f("trama", d(o.trama, 0)); f("semilla", d(o.semilla, 0)); f("separa", d(o.separa, 0));
    gl.uniform3fv(P.u.colB, v3(o.colorBorde || o.silueta || "#ffffff")); gl.uniform3fv(P.u.tinte, o.tinte || [1, 1, 1]);
    gl.uniform3fv(P.u.tinta, v3(o.tinta || "#111111")); gl.uniform3fv(P.u.papel, v3(o.papel || "#ffffff"));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    k.c.drawImage(P.n, 0, 0, pw, ph, o.x, o.y, o.w, o.h);
  }

  /* ───────────── Lo que recibe cada edición ───────────── */
  function Kit(c, t, toma, video, op, escala) {
    this.c = c; this.t = t; this.W = W; this.H = H; this.toma = toma; this.video = video; this.op = op || {}; this.escala = escala;
  }
  var K = Kit.prototype;
  K.clamp = clamp; K.lerp = lerp; K.sal = sal; K.suave = suave; K.ambos = ambos; K.rebote = rebote; K.azar = azar; K.TAU = TAU;
  K.rgba = rgba; K.tono = tono; K.brillo = brillo; K.encima = encima; K.claro = claro; K.firme = firme; K.guardada = guardada; K.hoja = hoja;

  K.frase = function (base) { return (this.op.frase || "").trim() || base; };
  K.propia = function () { return !!(this.op.frase || "").trim(); };
  K.ac = function (base) { return this.op.acento || base; };
  /* cuánto avanzó algo que empieza en a y dura d */
  K.va = function (a, d) { return clamp((this.t - a) / d); };
  /* 1 mientras está entre a y b, con entrada y salida */
  K.entre = function (a, b, e, s) { return Math.min(clamp((this.t - a) / (e || 0.2)), clamp((b - this.t) / (s || e || 0.2))); };
  /* tramo vigente de una lista [[desde, valor], ...] */
  K.tramo = function (lista) { var r = lista[0]; for (var i = 0; i < lista.length; i++) if (this.t >= lista[i][0]) r = lista[i]; return { desde: r[0], v: r[1], i: lista.indexOf(r) }; };

  /* la toma cruda cubriendo un rectángulo. fx, fy: hacia dónde mira el encuadre; zoom ≥ 1 */
  K.cuadro = function (o) {
    o = Object.assign({ x: 0, y: 0, w: W, h: H, zoom: 1, fx: 0.5, fy: 0.3 }, o);
    var m = this.toma, s = Math.max(o.w / m.w, o.h / m.h) * o.zoom, vw = o.w / s / m.w, vh = o.h / s / m.h;
    pasar(this, o, [clamp(o.fx - vw / 2, 0, 1 - vw), clamp(o.fy - vh * 0.36, 0, 1 - vh), vw, vh]);
  };
  /* la persona sola. cx: centro; base: dónde apoya; ancho: ancho del cuadro completo */
  K.recorte = function (o) {
    var m = this.toma, h = (o.ancho * m.h) / m.w;
    pasar(this, Object.assign({ recorte: !o.silueta }, o, { x: o.cx - o.ancho / 2, y: o.base - h, w: o.ancho, h: h }), [0, 0, 1, 1]);
  };
  /* sombra blanda de la persona: la silueta dibujada chiquita y estirada (el filtro blur no anda en Safari) */
  K.sombraDe = function (o, fuerza) {
    var n = (cache.sombra = cache.sombra || hoja(54, 96)), x = n.getContext("2d"), c = this.c, e = this.escala;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 54, 96); x.setTransform(0.1, 0, 0, 0.1, 0, 0); x.imageSmoothingQuality = "high";
    this.c = x; this.escala = 0.2; this.recorte(o); this.c = c; this.escala = e;
    var n2 = (cache.sombra2 = cache.sombra2 || hoja(18, 32)), x2 = n2.getContext("2d"); x2.clearRect(0, 0, 18, 32); x2.imageSmoothingQuality = "high"; x2.drawImage(n, 0, 0, 18, 32);
    c.save(); c.globalAlpha *= fuerza; c.imageSmoothingQuality = "high"; c.drawImage(n2, 0, 0, W, H); c.restore();
  };
  /* toma de apoyo (panel derecho del video) */
  K.apoyo = function (o) {
    o = Object.assign({ x: 0, y: 0, w: W, h: H, zoom: 1, fx: 0.5, fy: 0.5 }, o);
    var m = this.toma, aw = m.apoyo, s = Math.max(o.w / aw, o.h / m.h) * o.zoom, w = o.w / s, h = o.h / s;
    this.c.drawImage(this.video, m.w * 2 + clamp(o.fx * aw - w / 2, 1, aw - w - 1), clamp(o.fy * m.h - h / 2, 0, m.h - h), w, h, o.x, o.y, o.w, o.h);
  };
  /* la toma muy desenfocada, para rellenar un fondo */
  K.borroso = function (o) {
    var n = (cache.borroso = cache.borroso || hoja(18, 32)), n2 = (cache.borroso2 = cache.borroso2 || hoja(90, 160)), m = this.toma, x = n.getContext("2d"), y = n2.getContext("2d");
    var sw = Math.min(m.w, (m.h * 9) / 16); x.imageSmoothingQuality = y.imageSmoothingQuality = "high";
    x.drawImage(this.video, (m.w - sw) / 2, 0, sw, m.h, 0, 0, 18, 32); y.drawImage(n, 0, 0, 90, 160);
    this.c.imageSmoothingQuality = "high"; this.c.drawImage(n2, 0, 0, W, H);
    if (o && o.oscuro) { this.c.fillStyle = "rgba(0,0,0," + o.oscuro + ")"; this.c.fillRect(0, 0, W, H); }
  };

  K.letra = function (peso, familia, tam) { this.c.font = peso + " " + tam + "px '" + familia + "', Archivo, sans-serif"; };
  K.redondo = function (x, y, w, h, r) { var c = this.c; r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  K.sombra = function (color, blur, y, x) { var c = this.c; c.shadowColor = color || "transparent"; c.shadowBlur = (blur || 0) * this.escala; c.shadowOffsetY = (y || 0) * this.escala; c.shadowOffsetX = (x || 0) * this.escala; };
  K.guardar = function (fn) { this.c.save(); fn(this.c); this.c.restore(); };

  /* parte un texto en renglones que entran en ancho, achicando la letra si hace falta */
  K.acomodar = function (texto, peso, familia, tam, ancho, maximo) {
    var c = this.c, piezas = String(texto).split(/\s+/), r;
    for (; tam > 12; tam -= 2) {
      this.letra(peso, familia, tam); r = [""];
      piezas.forEach(function (p) { var u = r[r.length - 1], s = u ? u + " " + p : p; if (c.measureText(s).width <= ancho || !u) r[r.length - 1] = s; else r.push(p); });
      if (r.length <= maximo && r.every(function (l) { return c.measureText(l).width <= ancho; })) break;
    }
    /* que no quede una palabra sola abajo */
    if (r.length > 1) for (var a = ancho - 8; a > ancho * 0.5; a -= 10) {
      var q = [""], n = r.length;
      piezas.forEach(function (p) { var u = q[q.length - 1], s = u ? u + " " + p : p; if (c.measureText(s).width <= a || !u) q[q.length - 1] = s; else q.push(p); });
      if (q.length !== n) break; r = q;
    }
    return { renglones: r, tam: tam };
  };
  /* cada palabra con el momento en que se dice */
  K.palabras = function (texto, desde, hasta) {
    var p = String(texto).split(/\s+/).filter(Boolean), peso = p.map(function (w) { return w.replace(/[^\wáéíóúñü]/gi, "").length + 2.4 + (/[.,;:?!]$/.test(w) ? 2.4 : 0); });
    var total = peso.reduce(function (a, b) { return a + b; }, 0), t = desde;
    return p.map(function (w, i) { var d = (peso[i] / total) * (hasta - desde), r = { w: w, a: t, b: t + d }; t += d; return r; });
  };
  /* junta palabras de a pocas, sin cruzar un punto */
  K.grupos = function (palabras, cuantas, letras) {
    var r = [], act = [];
    palabras.forEach(function (p) {
      var largo = act.reduce(function (a, x) { return a + x.w.length + 1; }, 0);
      if (act.length && (act.length >= cuantas || largo + p.w.length > letras)) { r.push(act); act = []; }
      act.push(p);
      if (/[.?!]$/.test(p.w)) { r.push(act); act = []; }
    });
    if (act.length) r.push(act);
    return r;
  };
  K.vigente = function (grupos) { var t = this.t, r = null; grupos.forEach(function (x, i) { if (t >= x[0].a - 0.03) r = { g: x, i: i }; }); return r; };
  K.limpia = function (w) { return w.replace(/[.,;:]+$/, ""); };

  /* grano de película */
  K.grano = function (fuerza, tam) {
    var n = guardada("grano", 256, 256, function (x, w, h) { var d = x.createImageData(w, h); for (var i = 0; i < d.data.length; i += 4) { var v = azar(i * 0.37) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); });
    var c = this.c, s = tam || 1.2, q = Math.floor(this.t * 24); c.save(); c.globalAlpha = fuerza; c.globalCompositeOperation = "overlay"; c.scale(s, s); c.translate(-azar(q) * 250, -azar(q + 9) * 250);
    c.fillStyle = c.createPattern(n, "repeat"); c.fillRect(0, 0, W / s + 260, H / s + 260); c.restore();
  };
  /* papel con fibra y manchas: se calcula una vez */
  K.papel = function (color, clave) {
    return guardada("papel" + color + (clave || ""), 540, 960, function (x, w, h) {
      var n = num(color), d = x.createImageData(w, h), G = 34, gw = Math.ceil(w / G) + 2, base = (clave || "a").length * 91;
      var ru = function (X, Y, e, s) { X /= e; Y /= e; var i = Math.floor(X), j = Math.floor(Y), f = X - i, l = Y - j; f = f * f * (3 - 2 * f); l = l * l * (3 - 2 * l); var p = function (a, b) { return azar(a * 1.7 + b * gw * 3.1 + s); }; return lerp(lerp(p(i, j), p(i + 1, j), f), lerp(p(i, j + 1), p(i + 1, j + 1), f), l); };
      for (var y = 0; y < h; y++) for (var X = 0; X < w; X++) {
        var a = ru(X, y, 90, base), b = ru(X, y, 11, base + 40), f = ru(X, y, 2.6, base + 7), v = 1 + (a - 0.5) * 0.09 + (b - 0.5) * 0.05 + (f - 0.5) * 0.09 + (azar(X * 3.1 + y * 917.7) - 0.5) * 0.05, q = (y * w + X) * 4;
        d.data[q] = n[0] * v; d.data[q + 1] = n[1] * v; d.data[q + 2] = n[2] * v; d.data[q + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      for (var i = 0; i < 90; i++) { x.strokeStyle = "rgba(" + (i % 2 ? "255,255,255" : "60,40,20") + "," + (0.05 + azar(i) * 0.07) + ")"; x.lineWidth = 0.7; var px = azar(i + 5) * w, py = azar(i + 77) * h, an = azar(i + 3) * TAU; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(an) * 9, py + Math.sin(an) * 9, px + Math.cos(an + 0.7) * 17, py + Math.sin(an + 0.7) * 17); x.stroke(); }
    });
  };
  /* contorno rasgado de un rectángulo: lados = qué bordes van rotos */
  K.rasgado = function (x, y, w, h, semilla, lados, paso) {
    var c = this.c, p = paso || 7, am = p * 0.62, L = lados || "abcd"; c.beginPath();
    var tira = function (x0, y0, x1, y1, roto, s) { var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / p)), nx = -(y1 - y0) / Math.hypot(x1 - x0, y1 - y0), ny = (x1 - x0) / Math.hypot(x1 - x0, y1 - y0); for (var i = 0; i <= n; i++) { var k = i / n, o = roto ? (azar(i * 1.3 + s) - 0.5) * am * 2 + Math.sin(i * 0.45 + s) * am : 0; c.lineTo(lerp(x0, x1, k) + nx * o, lerp(y0, y1, k) + ny * o); } };
    tira(x, y, x + w, y, L.indexOf("a") >= 0, semilla); tira(x + w, y, x + w, y + h, L.indexOf("b") >= 0, semilla + 11);
    tira(x + w, y + h, x, y + h, L.indexOf("c") >= 0, semilla + 23); tira(x, y + h, x, y, L.indexOf("d") >= 0, semilla + 37); c.closePath();
  };
  /* flecha del mouse */
  K.puntero = function (x, y, apretado) {
    var c = this.c, s = apretado ? 0.86 : 1; c.save(); c.translate(x, y); c.scale(s * 1.5, s * 1.5); this.sombra("rgba(0,0,0,.45)", 6, 3); c.fillStyle = "#111"; c.strokeStyle = "#fff"; c.lineWidth = 1.7; c.lineJoin = "round";
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 17); c.lineTo(4.4, 13.2); c.lineTo(7.4, 19.6); c.lineTo(10.4, 18.2); c.lineTo(7.5, 12); c.lineTo(13, 11.6); c.closePath(); c.fill(); this.sombra(); c.stroke(); c.restore();
  };

  /* ───────────── Entrada del motor ───────────── */
  var ultimo = null;
  function pintar(ctx, id, video, toma, t, op, crudo) {
    var d = defs[id]; if (!d || !abrirPlaca()) return false;
    var e = ctx.canvas.width / W, quieto = d.fps ? Math.floor(t * d.fps + 1e-4) / d.fps : t, gl = placa.gl;
    /* las ediciones a pocos cuadros por segundo sostienen también la imagen de la persona */
    var sello = id + quieto + (video.dataset.n || (video.dataset.n = String(Math.random())));
    if (!d.fps || crudo || ultimo !== sello) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); ultimo = sello; }
    ctx.setTransform(e, 0, 0, e, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.imageSmoothingEnabled = true;
    var k = new Kit(ctx, quieto, toma, video, op, e);
    k.libre = t;
    ctx.save(); if (crudo) k.cuadro({ fx: d.fx || 0.5 }); else d.pintar(k, ctx); ctx.restore();
    return true;
  }

  g.MybEdicion = {
    registrar: function (id, def) { defs[id] = def; },
    tiene: function (id) { return !!defs[id]; },
    anda: function () { return !!abrirPlaca(); },
    pintar: pintar,
    W: W, H: H
  };
})(window);
