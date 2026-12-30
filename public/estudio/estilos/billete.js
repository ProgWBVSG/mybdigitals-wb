/* Guarda de billete · ¿Cómo ver si un billete es falso? Un billete inventado con rosetas de hipotrocoides; el sombreador simula el relieve, el trasluz y la tinta que cambia. */
(function () {
  var T = MybMotor.T, FN = "Playfair Display SC", FC = "Courier Prime", CL = "#e7ecd9", VE = "#1f4a3f", VI = "#8a3f6b", AZ = "#2f6f8f", NW = 1500, NH = 700, PX = 1.25;

  /* ───── plancha: guilloches ───── */
  function roseta(k, x, y, R, r, d, esc, col, w, vueltas) { var n = 900; k.beginPath(); for (var i = 0; i <= n; i++) { var a = i / n * T.TAU * vueltas, u = (R - r) / r * a, px = x + ((R - r) * Math.cos(a) + d * Math.cos(u)) * esc, py = y + ((R - r) * Math.sin(a) - d * Math.sin(u)) * esc; if (i) k.lineTo(px, py); else k.moveTo(px, py); } k.strokeStyle = col; k.lineWidth = w; k.stroke(); }
  /* corona: dos ondas que se trenzan alrededor de un aro */
  function corona(k, x, y, r0, r1, n, capas, col, w) { for (var c = 0; c < capas; c++) { k.beginPath(); for (var i = 0; i <= 720; i++) { var a = i / 720 * T.TAU, m = (r0 + r1) / 2, h = (r1 - r0) / 2, q = m + h * Math.cos(n * a + c / capas * T.TAU) * (0.72 + 0.28 * Math.cos(n * 0.5 * a * 2 + c)); k[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } k.strokeStyle = typeof col === "string" ? col : col[c % col.length]; k.lineWidth = w; k.stroke(); } }
  function guarda(k, x0, y0, x1, y1, h, paso, col, w) { var L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); k.save(); k.translate(x0, y0); k.rotate(a); for (var c = 0; c < 8; c++) { k.beginPath(); for (var s = 0; s <= L; s += 3) k[s ? "lineTo" : "moveTo"](s, Math.sin(s / paso * T.TAU + c * T.TAU / 8) * h * (0.6 + 0.4 * Math.cos(s / paso * Math.PI + c))); k.strokeStyle = typeof col === "string" ? col : col[c % col.length]; k.lineWidth = w; k.stroke(); } k.restore(); }
  function contexto(fn) { return function (k) { k.scale(PX, PX); k.lineJoin = "round"; k.lineCap = "round"; fn(k); }; }
  function numero(k, x, y, tam, color) { T.texto(k, "100", x, y, tam, FN, color, 700); }

  function relieve(k) { /* todo lo que se imprime con relieve, sin color: sirve para la tinta y para la luz */
    return function (tinta, tinta2) {
      T.texto(k, "BILLETE DE MUESTRA", 760, 92, 54, FN, tinta, 700); numero(k, 770, 610, 118, tinta);
      corona(k, 760, 340, 40, 92, 12, 9, tinta, 1.7); corona(k, 760, 340, 96, 150, 24, 8, tinta, 1.5); corona(k, 760, 340, 150, 196, 36, 6, tinta2 || tinta, 1.4); T.F(k, T.C(760, 340, 37), tinta); T.texto(k, "M", 760, 342, 50, FN, tinta === "#fff" ? "#000" : CL, 700);
      for (var i = 0; i < 7; i++) { T.F(k, T.R(66, 250 + i * 30, 46, 15, 3), tinta); } for (i = 0; i < 7; i++) T.F(k, T.R(NW - 112, 250 + i * 30, 46, 15, 3), tinta);
      k.strokeStyle = tinta; k.lineWidth = 5; k.strokeRect(34, 34, NW - 68, NH - 68); k.lineWidth = 1.6; k.strokeRect(46, 46, NW - 92, NH - 92);
    };
  }
  function nota() {
    return T.hacer("billete-nota", NW * PX, NH * PX, contexto(function (k) {
      k.fillStyle = "#eef0df"; k.fillRect(0, 0, NW, NH); var g = T.lin(k, 0, 0, NW, 0, ["rgba(120,175,150,.42)", "rgba(222,226,190,.25)", "rgba(214,160,186,.38)", "rgba(140,184,204,.42)"]); k.fillStyle = g; k.fillRect(0, 0, NW, NH);
      /* fondo de seguridad: ondas finas con tinta que se funde de verde a violeta a azul */
      var ir = T.lin(k, 0, 0, NW, 0, ["#4c8f78", "#7d9a6b", VI, AZ]); k.strokeStyle = ir; k.lineWidth = 0.9; k.globalAlpha = 0.62; for (var j = -12; j < 92; j++) { k.beginPath(); for (var x = 0; x <= NW; x += 6) k[x ? "lineTo" : "moveTo"](x, j * 8.6 + Math.sin(x / 88 + j * 0.16) * 13 + Math.sin(x / 31 - j * 0.32) * 4); k.stroke(); } k.globalAlpha = 1;
      /* ventana limpia para la marca de agua */
      k.save(); T.F(k, T.E(1200, 345, 152, 196), T.rad(k, 1200, 345, 90, 200, ["rgba(240,242,226,1)", "rgba(240,242,226,.93)", "rgba(240,242,226,.0)"])); k.restore();
      /* rosetas de fondo */
      roseta(k, 320, 330, 105, 41, 62, 1.42, ir, 1.1, 41); roseta(k, 320, 330, 96, 35, 30, 1.5, VI, 0.9, 35); corona(k, 320, 330, 150, 208, 30, 7, [VI, AZ, "#4c8f78"], 1.1); corona(k, 320, 330, 26, 66, 14, 6, [VE, VI], 1.1);
      corona(k, 760, 340, 198, 252, 44, 5, [VI, "#4c8f78", AZ], 0.9);
      /* guardas del marco y esquinas */
      [[62, 62, NW - 62, 62], [62, NH - 62, NW - 62, NH - 62]].forEach(function (q) { guarda(k, q[0], q[1], q[2], q[3], 13, 58, [VE, "#4c8f78", VI], 0.95); }); [[62, 62, 62, NH - 62], [NW - 62, 62, NW - 62, NH - 62]].forEach(function (q) { guarda(k, q[0], q[1], q[2], q[3], 13, 58, [VE, "#4c8f78", AZ], 0.95); });
      [[92, 92], [NW - 92, 92], [92, NH - 92], [NW - 92, NH - 92]].forEach(function (q) { T.F(k, T.C(q[0], q[1], 48), "#e9ecd8"); corona(k, q[0], q[1], 16, 50, 11, 7, [VE, VI], 1); });
      /* microtexto y leyendas */
      k.save(); T.tipo(k, 10.5, FC, 700); k.fillStyle = VE; k.textAlign = "left"; k.textBaseline = "middle"; for (j = 0; j < 3; j++) k.fillText("BILLETE DE MUESTRA SIN VALOR · ".repeat(7).slice(0, 118), 500, 541 + j * 12.5 - 12); k.restore();
      T.texto(k, "SIN VALOR", 320, 586, 40, FN, VE, 700); T.texto(k, "M 000000 A", 1200, 114, 27, FC, VI, 700);
      relieve(k)(VE, "#2f6a5a");
      for (j = 0; j < 3600; j++) { k.fillStyle = j % 2 ? "rgba(70,80,50,.06)" : "rgba(255,255,255,.22)"; k.fillRect(T.azar(j) * NW, T.azar(j + 0.5) * NH, 1 + T.azar(j + 2) * 5, 0.8); } for (j = 0; j < 60; j++) { k.strokeStyle = [VI, AZ, "#c8553d"][j % 3]; k.globalAlpha = 0.5; k.lineWidth = 1; var fx = T.azar(j + 0.1) * NW, fy = T.azar(j + 0.7) * NH; k.beginPath(); k.moveTo(fx, fy); k.quadraticCurveTo(fx + 6, fy - 5, fx + 13, fy + 2); k.stroke(); } k.globalAlpha = 1;
    }));
  }
  function mascara() { return T.hacer("billete-relieve", NW * PX, NH * PX, contexto(function (k) { k.fillStyle = "#000"; k.fillRect(0, 0, NW, NH); relieve(k)("#fff"); })); }
  function cambia() { return T.hacer("billete-numero", NW * PX, NH * PX, contexto(function (k) { k.fillStyle = "#000"; k.fillRect(0, 0, NW, NH); numero(k, 1200, 612, 124, "#fff"); })); }
  /* marca de agua: retrato inventado, hecho de zonas de papel más grueso y más fino, y el hilo de seguridad en el canal azul */
  function agua() {
    return T.hacer("billete-agua", NW * PX, NH * PX, contexto(function (k) {
      k.fillStyle = "rgb(128,128,0)"; k.fillRect(0, 0, NW, NH); k.save(); k.translate(1196, 352); k.scale(1.12, 1.12); var g = function (v) { return "rgb(" + v + "," + v + ",0)"; }, F = function (f, v, b) { k.save(); k.filter = "blur(" + b * PX + "px)"; T.F(k, f, g(v)); k.restore(); };
      F(T.E(0, 0, 128, 164), 150, 24);
      F(function (q) { q.moveTo(-96, 172); q.bezierCurveTo(-88, 116, -40, 108, -22, 92); q.lineTo(30, 92); q.bezierCurveTo(46, 112, 92, 118, 100, 172); q.closePath(); }, 84, 4); F(function (q) { q.moveTo(-26, 52); q.lineTo(30, 52); q.lineTo(34, 112); q.quadraticCurveTo(2, 138, -30, 112); q.closePath(); }, 176, 4);
      F(T.E(2, -36, 80, 90), 52, 5); F(T.E(-52, -96, 40, 34), 44, 5); F(T.E(4, 0, 52, 70), 214, 4); F(T.E(24, 12, 30, 52), 178, 9);
      F(function (q) { q.moveTo(-54, -8); q.bezierCurveTo(-56, -76, 0, -88, 22, -76); q.bezierCurveTo(-2, -58, -34, -40, -54, -8); }, 50, 3); F(function (q) { q.moveTo(20, -78); q.bezierCurveTo(52, -70, 62, -30, 57, 4); q.bezierCurveTo(48, -28, 36, -54, 20, -78); }, 54, 3);
      [-19, 27].forEach(function (x) { F(T.E(x, -6, 12, 5), 78, 1.6); F(T.E(x, -21, 14, 3, x < 0 ? 0.08 : -0.08), 92, 1.8); }); F(T.P([4, -4, 13, 24, 1, 25]), 150, 2.4); F(T.E(5, 40, 15, 4.6), 104, 1.8); F(T.E(5, 49, 11, 3), 226, 2); F(T.E(-20, 20, 12, 10), 236, 6); F(T.E(4, -38, 26, 10), 240, 7);
      k.strokeStyle = g(74); k.lineWidth = 2.4; for (var i = 0; i < 6; i++) { k.beginPath(); k.moveTo(-66 + i * 9, -40 + i * 2); k.quadraticCurveTo(-52 + i * 12, -108 + i * 4, 6 + i * 8, -112 + i * 4); k.stroke(); } k.restore();
      k.globalCompositeOperation = "lighter"; k.fillStyle = "rgb(0,0,255)"; k.fillRect(1004, 0, 15, NH); k.globalCompositeOperation = "source-over"; k.save(); k.translate(1011.5, 0); k.rotate(Math.PI / 2); T.tipo(k, 13, FC, 700); k.textBaseline = "middle"; k.fillStyle = "rgb(128,128,40)"; for (i = 0; i < 5; i++) k.fillText("MUESTRA", 40 + i * 140, 0); k.restore();
    }));
  }

  var COD = "uniform sampler2D nota,rel,mar,num;uniform float h[9];uniform vec3 dedo;uniform vec4 lupa;uniform vec2 luz;uniform float tras,giro;uniform vec3 verde,viole;\n" +
    "vec2 uv(vec2 p){float w=h[6]*p.x+h[7]*p.y+h[8];return vec2(h[0]*p.x+h[1]*p.y+h[2],h[3]*p.x+h[4]*p.y+h[5])/w;}\n" +
    "vec4 pinta(vec2 p){vec2 s=vec2(p.x,R.y-p.y)/R.x;vec2 u=uv(s);float le=0.;if(lupa.z>.0){float d=length(s-lupa.xy)/lupa.z;if(d<1.){le=1.;u=uv(lupa.xy)+(u-uv(lupa.xy))*(1.-.30*0.)/lupa.w*mix(1.,1.25,pow(d,4.));}}\n" +
    "if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);vec2 t2=vec2(u.x,1.-u.y);vec3 c=texture(nota,t2).rgb;vec2 px=vec2(1./1500.,1./700.)*(le>.5?.9:1.3);float a=texture(rel,t2-vec2(px.x,0.)).r-texture(rel,t2+vec2(px.x,0.)).r,b=texture(rel,t2-vec2(0.,px.y)).r-texture(rel,t2+vec2(0.,px.y)).r,m=texture(rel,t2).r;\n" +
    "vec2 q=vec2(u.x,u.y*.4667);vec2 dl=luz-q;vec2 l=normalize(dl+vec2(.0001));float cer=exp(-dot(q-dedo.xy,q-dedo.xy)*34.)*dedo.z;float fu=mix(.10,1.,max(cer,le));float bu=dot(vec2(-a,b),l);c+=bu*fu*(le>.5?.85:.6)*vec3(1.,.98,.86);c*=1.-.35*fu*clamp(-bu,0.,1.);c+=m*cer*vec3(.10,.15,.10);\n" +
    /* número con tinta que vira según el ángulo, con una franja de brillo que lo recorre */
    "float n=texture(num,t2).r;float vi=smoothstep(.02,.40,giro+(u.y-.875)*1.4);vec3 cn=mix(verde,viole,vi);float ba=exp(-pow((u.y-.875+giro*.16)/.028,2.));cn=mix(cn,vec3(.93,.86,.62),ba*.55*step(.01,abs(giro)));float ln=.90+.10*sin(u.y*1500.);c=mix(c,cn*ln,n);\n" +
    /* trasluz: el papel deja pasar la lámpara; lo grueso queda oscuro */
    "vec3 w=texture(mar,t2).rgb;float la=exp(-dot(dl,dl)*3.2);float gr=noise(q*160.)*.5+noise(q*vec2(420.,60.))*.5;float pa=.70+.62*(w.r-.5)*2.*.62+.07*(gr-.5);vec3 atr=vec3(1.05,.93,.66)*(.30+.95*la)*pa;atr*=mix(vec3(1.),c*1.04,.62);atr*=1.-.86*w.b;c=mix(c,atr,tras);c+=vec3(.5,.48,.4)*(w.r-.502)*.05*(1.-tras);\n" +
    "float gl=exp(-pow((u.x*.8+u.y*.35-.55-giro*.9)/.13,2.))*abs(giro)*.32;c+=gl;c*=1.-abs(giro)*.16;float e=min(min(u.x,1.-u.x)*2.14,min(u.y,1.-u.y));c*=.93+.07*smoothstep(0.,.012,e);return vec4(c,1.);}";

  /* homografía de la nota (0..1) a pantalla (unidades de ancho) y su inversa */
  function inversa(m) { var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8], A = e * i - f * h, B = c * h - b * i, C = b * f - c * e, D = f * g - d * i, E = a * i - c * g, F = c * d - a * f, G = d * h - e * g, H = b * g - a * h, I = a * e - b * d, t = a * A + b * D + c * G; return [A, B, C, D, E, F, G, H, I].map(function (v) { return v / t; }); }

  /* dedo índice grabado: gris con volumen → renglones de tinta sobre un tono piel */
  function dedo() {
    return T.hacer("billete-dedo", 420, 760, function (k, w, h) {
      var n = T.lienzo(w, h), q = n.getContext("2d", { willReadFrequently: true }), forma = function (c) { c.moveTo(96, 150); c.bezierCurveTo(92, 60, 150, 22, 206, 24); c.bezierCurveTo(268, 26, 312, 74, 312, 160); c.bezierCurveTo(314, 230, 298, 290, 306, 360); c.bezierCurveTo(314, 440, 336, 560, 350, 760); c.lineTo(60, 760); c.bezierCurveTo(74, 600, 104, 470, 106, 370); c.bezierCurveTo(108, 290, 92, 230, 96, 150); };
      T.F(q, forma, "#999"); q.save(); q.beginPath(); forma(q); q.clip(); q.fillStyle = T.lin(q, 70, 0, 340, 0, ["#8a8a8a", "#e8e8e8", "#f4f4f4", "#b0b0b0", "#3c3c3c"]); q.fillRect(0, 0, w, h); q.filter = "blur(9px)"; [[205, 372, 92, 16], [206, 398, 84, 9]].forEach(function (a) { T.F(q, T.E(a[0], a[1], a[2], a[3]), "rgba(60,60,60,.42)"); }); T.F(q, T.E(205, 640, 120, 26), "rgba(60,60,60,.35)"); q.filter = "none";
      [[352, 0], [366, 8], [381, 4], [396, 10]].forEach(function (a) { T.L(q, [142 + a[1], a[0], 206, a[0] + 9, 272 - a[1], a[0] - 1], "rgba(50,50,50,.75)", 3); });
      var una = function (c) { c.moveTo(142, 146); c.bezierCurveTo(140, 76, 164, 48, 204, 47); c.bezierCurveTo(246, 48, 268, 78, 266, 146); c.bezierCurveTo(264, 190, 240, 202, 204, 202); c.bezierCurveTo(166, 202, 144, 190, 142, 146); }; T.F(q, una, T.lin(q, 142, 0, 268, 0, ["#cfcfcf", "#ffffff", "#f3f3f3", "#a6a6a6"])); T.S(q, una, "#444", 4); T.F(q, function (c) { c.moveTo(146, 104); c.bezierCurveTo(152, 62, 176, 47, 204, 47); c.bezierCurveTo(236, 47, 258, 66, 263, 104); c.bezierCurveTo(240, 76, 170, 76, 146, 104); }, "#fff"); T.L(q, [148, 178, 204, 226, 262, 178], "rgba(70,70,70,.6)", 3); q.restore();
      var d = q.getImageData(0, 0, w, h).data, o = k.createImageData(w, h), b = o.data; for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) { var i = (y * w + x) * 4, a = d[i + 3] / 255; if (a < 0.02) continue; var l = d[i] / 255, os = 1 - l, f = (y + Math.pow((x - 205) / 120, 2) * 30 + l * 14) / 6.4, m = Math.abs(f - Math.floor(f) - 0.5) * 2, ti = T.clamp((os * 1.05 - m) * 3 + 0.5) * (os > 0.03 ? 1 : 0); if (os > 0.5) { f = (y * 0.6 + x) / 6.4; m = Math.abs(f - Math.floor(f) - 0.5) * 2; ti = Math.max(ti, T.clamp(((os - 0.45) * 1.4 - m) * 3 + 0.5)); } var bo = Math.abs(d[i + 4] - d[i - 4]) / 255 + Math.abs(d[i + w * 4] - d[i - w * 4]) / 255 + Math.abs(d[i + 7] - d[i - 1]) / 255 + Math.abs(d[i + w * 4 + 3] - d[i - w * 4 + 3]) / 255; ti = Math.max(ti, T.clamp((bo - 0.25) * 2.5)); var pi = [T.lerp(206, 246, l), T.lerp(150, 214, l), T.lerp(118, 184, l)]; b[i] = T.lerp(pi[0], 60, ti * 0.85); b[i + 1] = T.lerp(pi[1], 44, ti * 0.85); b[i + 2] = T.lerp(pi[2], 40, ti * 0.85); b[i + 3] = a * 255; }
      k.putImageData(o, 0, 0);
    });
  }

  MybMotor.registrar("billete", {
    fuentes: [FN, FC],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, tinta = e.ac(VE), v3 = function (h) { return T.rgb(T.aHex(h)).map(function (v) { return v / 255; }); };
      var tr = T.suave(e.kl(2, 0.8, 0.1)) * (1 - T.suave(e.kl(3, 0.6))), i;
      /* mesa: papel de seguridad claro que se apaga cuando la luz pasa por detrás */
      e.capa("fondo", function (k) { k.fillStyle = CL; k.fillRect(0, 0, W, H); k.strokeStyle = "rgba(31,74,63,.17)"; k.lineWidth = 1; for (var j = -10; j < H / 11 + 10; j++) { k.beginPath(); for (var x = 0; x <= W; x += 8) k[x ? "lineTo" : "moveTo"](x, j * 11 + Math.sin(x / 120 + j * 0.1) * 16 + Math.sin(x / 47 - j * 0.23) * 5); k.stroke(); } k.fillStyle = T.rad(k, W / 2, H * 0.42, 100, Math.max(W, H) * 0.7, ["rgba(255,255,248,.5)", "rgba(160,178,140,.28)"]); k.fillRect(0, 0, W, H); });
      if (tr > 0) { c.fillStyle = T.alfa("#0c211b", 0.965 * tr); c.fillRect(0, 0, W, H); }

      /* cámara sobre la nota: [centro x en la nota, centro y, ancho en pantalla] */
      var ZC = V ? { x: 450, y: 690 } : Q ? { x: 450, y: 390 } : { x: 800, y: 410 }, A = V ? [[760, 350, 1950], [700, 350, 1700], [1130, 352, 1800], [1130, 380, 1700]] : Q ? [[750, 350, 1240], [740, 340, 1140], [1060, 352, 1130], [1080, 370, 1120]] : [[750, 350, 1430], [760, 350, 1290], [770, 350, 1370], [770, 370, 1270]], cam = A[0]; for (i = 1; i < 4; i++) { var kk = T.suave(e.kl(i, 1.1)); cam = cam.map(function (v, j) { return T.lerp(v, A[i][j], kk); }); }
      if (e.i === 0) ZC = { x: ZC.x, y: V ? 690 : 450 }; else { var k0 = T.suave(e.kl(1, 1.1)); ZC.y = T.lerp(V ? 690 : 450, ZC.y, k0); }
      /* giro alrededor del eje horizontal: la nota cabecea en la mano */
      var gi = e.i === 3 ? -Math.sin(T.clamp(e.lt - 0.5, 0, 9) * 1.5) * 0.6 * T.clamp((e.lt - 0.5) * 2) : 0, gy = e.i === 3 ? gi * 0.28 : Math.sin(t * 0.8) * 0.012, esc = cam[2] / NW, fo = 2600;
      var cg = Math.cos(gi), sg = Math.sin(gi), cy = Math.cos(gy), sy = Math.sin(gy);
      /* X = (u*NW-camx)*esc, Y = (v*NH-camy)*esc; gira en X y en Y; proyecta */
      var ax = NW * esc, bx = -cam[0] * esc, ay = NH * esc, by = -cam[1] * esc;
      /* x3 = X*cy + Y*sg*sy ; y3 = Y*cg ; z3 = -X*sy + Y*sg*cy ; w = 1 + z3/fo */
      var m = [ax * cy, ay * sg * sy, bx * cy + by * sg * sy, 0, ay * cg, by * cg, -ax * sy / fo, ay * sg * cy / fo, 1 + (-bx * sy + by * sg * cy) / fo];
      var M = [m[0] + ZC.x * m[6], m[1] + ZC.x * m[7], m[2] + ZC.x * m[8], m[3] + ZC.y * m[6], m[4] + ZC.y * m[7], m[5] + ZC.y * m[8], m[6], m[7], m[8]].map(function (v, n) { return n < 6 ? v / W : v; }), I = inversa(M);
      var don = function (x, y) { var u = x / NW, v = y / NH, w = M[6] * u + M[7] * v + M[8]; return [(M[0] * u + M[1] * v + M[2]) / w * W, (M[3] * u + M[4] * v + M[5]) / w * W]; };
      var es = [don(0, 0), don(NW, 0), don(NW, NH), don(0, NH)], qd = T.P([].concat.apply([], es));

      /* lámpara detrás */
      var lx = V ? 1130 : 1160, lu = e.i === 2 ? [T.lerp(420, lx, T.suave(e.kl(2, 1.7, 0.5))) + Math.sin(t * 1.2) * 14, 330 + Math.sin(t * 0.9) * 14] : e.i === 3 ? [lx, 330] : [0, 0];
      if (tr > 0) { var pl = don(lu[0], lu[1]); c.save(); c.globalAlpha = tr; T.F(c, T.C(pl[0], pl[1], 760), T.rad(c, pl[0], pl[1], 40, 760, ["rgba(255,224,150,.75)", "rgba(255,200,110,.22)", "rgba(255,190,100,0)"])); c.restore(); }
      /* sombra */
      c.save(); c.shadowColor = "rgba(20,36,28," + 0.5 * (1 - tr) + ")"; c.shadowBlur = (26 + Math.abs(gi) * 70) * e.px; c.shadowOffsetY = (14 + Math.abs(gi) * 60) * e.px; c.shadowOffsetX = 7 * e.px; T.F(c, qd, "#dfe5d0"); c.restore();

      /* recorrido del dedo: sube por las barras, cruza la roseta y llega al número */
      var kd = e.i === 1 ? T.suave(e.kl(1, 2.7, 0.75)) : 0, vis = e.i === 1 ? T.suave(e.kl(1, 0.6, 0.45)) * (1 - T.suave(e.kl(1, 0.35, 3.45))) : 0, dx = V ? T.lerp(640, 800, kd) + Math.sin(kd * 9) * 70 : kd < 0.7 ? T.lerp(100, 800, kd / 0.7) : T.lerp(800, 730, (kd - 0.7) / 0.3), dy = 330 + Math.sin(kd * 11) * 34 + 235 * T.suave((kd - 0.55) / 0.35), pd = don(dx, dy);
      var lup = V ? { x: 640, y: 330, r: 150 } : Q ? { x: 730, y: 190, r: 118 } : { x: 1330, y: 270, r: 178 }, kl = vis;
      var pas = function (lupa) { T.sombreador(c, "billete", COD, { nota: nota(), rel: mascara(), mar: agua(), num: cambia(), h: I, dedo: [dx / NW, dy / NW, vis], lupa: lupa || [0, 0, 0, 1], luz: e.i >= 2 ? [lu[0] / NW, lu[1] / NW] : [dx / NW - 0.16, dy / NW - 0.14], tras: tr, giro: e.i === 3 ? gi : 0, verde: v3("#1f7a52"), viole: v3(VI) }, 0, 0, W, H, 1600); };
      pas();

      /* lupa: muestra de cerca la tinta levantada bajo la yema */
      if (kl > 0.02) {
        var rr = lup.r * T.rebote(kl), lp = don(dx, dy); c.save(); T.F(c, T.C(lup.x + 10, lup.y + 18, rr + 12), "rgba(20,36,28,.3)"); T.L(c, [lp[0], lp[1], lup.x, lup.y], T.alfa(T.aHex(tinta), 0.7), 3); c.beginPath(); c.arc(lup.x, lup.y, rr, 0, T.TAU); c.clip(); c.fillStyle = "#eef0df"; c.fillRect(0, 0, W, H);
        /* la misma nota corrida para que el punto tocado caiga en el centro del vidrio, 3,4 veces más grande */
        var z = 3.4, dxp = lup.x - lp[0], dyp = lup.y - lp[1], N = [M[0] * z + 0, 0], M2 = [0, 1, 2].map(function (n) { return M[n] * z + M[6 + n] * (lup.x - lp[0] * z) / W; }).concat([3, 4, 5].map(function (n) { return M[n] * z + M[3 + n] * (lup.y - lp[1] * z) / W; }), [M[6], M[7], M[8]]), I0 = I; I = inversa(M2); pas([lup.x / W, lup.y / W, 9, 1]); I = I0;
        c.fillStyle = T.rad(c, lup.x - rr * 0.3, lup.y - rr * 0.4, rr * 0.1, rr * 1.15, ["rgba(255,255,255,.22)", "rgba(255,255,255,0)", "rgba(20,40,30,.32)"]); c.fillRect(0, 0, W, H); c.restore(); T.S(c, T.C(lup.x, lup.y, rr), tinta, 13); T.S(c, T.C(lup.x, lup.y, rr + 1), "#d9c27a", 5); T.S(c, T.C(lup.x, lup.y, rr - 9), "rgba(255,255,255,.5)", 2);
      }
      if (vis > 0) { var sd = V ? 0.62 : Q ? 0.5 : 0.66; c.save(); c.translate(pd[0], pd[1] + (1 - vis) * 700); c.rotate(-0.34 + Math.sin(kd * 7) * 0.03); c.scale(sd, sd); c.globalAlpha = 0.3; T.F(c, T.E(30, 60, 118, 90), "#14241c"); c.globalAlpha = 1; c.drawImage(dedo(), -206, -58); c.restore(); }

      /* rótulos del trasluz */
      var rot = function (s, x, y, k, col, al) { if (k <= 0) return; c.save(); c.globalAlpha = k; T.tipo(c, V ? 34 : Q ? 30 : 34, FC, 700); c.textAlign = al || "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(40,30,8,.82)"; c.lineWidth = 11; c.strokeText(s, x, y); T.texto(c, s, x, y, V ? 34 : Q ? 30 : 34, FC, col, 700, al || "center"); c.restore(); };
      if (e.i === 2) { var k5 = e.k(2, 0.5, 2.0), a1 = don(1200, 168), a2 = don(1011, 604); rot("marca de agua", a1[0], a1[1], k5, "#fff3cf"); rot("hilo", a2[0] - 22, a2[1], k5, "#fff3cf", "right"); }

      /* portada: cartela de guilloche en el centro del billete */
      var va = T.suave(e.kl(1, 0.55)); if (va < 1) {
        var o = { x: W / 2, y: ZC.y, w: V ? 720 : Q ? 740 : 1080, h: V ? 430 : 300, max: V ? 116 : Q ? 98 : 124, fuente: FN, peso: 700, inter: 1.06, color: tinta }, b = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), kq = e.k(0, 0.6, 0.05), mx = 62, X = b.x - mx, Y = b.y - 46, w = b.w + mx * 2, h = b.h + 92; X = Math.max(X, 34); w = Math.min(w, W - 68);
        c.save(); c.globalAlpha = kq * (1 - va); c.shadowColor = "rgba(20,40,30,.4)"; c.shadowBlur = 20 * e.px; T.F(c, T.R(X, Y, w, h, 4), "#f1f3e4"); c.shadowBlur = 0; c.shadowColor = "transparent"; T.S(c, T.R(X + 8, Y + 8, w - 16, h - 16, 2), tinta, 3); [[X + 22, Y + 22, X + w - 22, Y + 22], [X + 22, Y + h - 22, X + w - 22, Y + h - 22]].forEach(function (q) { guarda(c, q[0], q[1], T.lerp(q[0], q[2], e.k(0, 1.1, 0.2)), q[3], 10, 46, [tinta, VI, AZ], 1.4); }); c.save(); c.beginPath(); c.rect(X, Y, w, h); c.clip(); T.frase(c, e.titulo, o); c.restore(); c.restore();
      }
      /* textos grabados */
      if (e.i > 0) {
        var claro = T.mezcla(T.aHex(tinta), "#fff3cf", tr); c.save(); c.globalAlpha = e.k(1, 0.5, 0.4); T.frase(c, e.titulo, { x: W / 2, y: V ? 184 : Q ? 54 : 46, w: W - 110, h: 62, max: V ? 50 : 46, fuente: FN, peso: 700, color: claro }); c.restore();
        var yb = V ? 1262 : Q ? 772 : 812, kt = e.k(e.i, 0.5, 0.05), caja = { x: W / 2, y: yb, w: W - (V || Q ? 100 : 200), h: V ? 210 : Q ? 160 : 104, max: V ? 88 : Q ? 72 : 76, fuente: FN, peso: 700, inter: 1.08, color: claro };
        /* franja de papel para que la leyenda no pise el billete */
        c.save(); var yf = V ? 1128 : Q ? 670 : 752; c.fillStyle = T.mezcla(CL, "#0c211b", tr); c.fillRect(0, yf, W, V ? 280 : H - yf); guarda(c, 0, yf, W * e.k(1, 0.9), yf, 9, 52, [claro, tr > 0.5 ? "#d9a0c0" : VI, tr > 0.5 ? "#9fd0e4" : AZ], 1.6); if (V) guarda(c, 0, yf + 280, W, yf + 280, 9, 52, [claro, VI, AZ], 1.6); c.globalAlpha = kt; c.beginPath(); c.rect(0, yf + 12, W, 400); c.clip(); c.translate(0, (1 - kt) * 50); T.frase(c, e.txt, caja); c.restore();
      }
    }
  });
})();
