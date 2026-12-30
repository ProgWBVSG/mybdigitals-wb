/* Cartel de neón · ¿Cómo prende un cartel de neón?
   Tubos de vidrio de verdad (apagados se ven) sobre ladrillo que recibe la luz, y vereda mojada que la devuelve. */
(function () {
  var T = MybMotor.T, FN = "Tilt Neon";
  var PARED = [
    "uniform vec2 Z;uniform vec3 cam;uniform float piso;uniform sampler2D tub,glo;",
    "vec3 luz(vec2 q){return texture(glo,vec2(q.x,Z.y-q.y)/Z).rgb;}",
    "vec2 lad(vec2 w,out vec2 id,out vec2 f){vec2 s=vec2(118.,44.);vec2 g=w/s;float fi=floor(g.y);g.x+=mod(fi,2.)*.5+hash(vec2(fi,2.))*.04;id=floor(g);f=(fract(g))*s;vec2 b=min(f,s-f);return b;}",
    "float alt(vec2 w){vec2 id,f;vec2 b=lad(w,id,f);b+=(noise(w*.09)-.5)*3.5;float d=min(b.x,b.y);float h=smoothstep(2.6,7.5,d);return h*(1.+.35*(hash(id)-.5))+.22*fbm(w*.11)*h+.10*noise(w*.5);}",
    "vec3 ladrillo(vec2 q){vec2 w=(q-Z*.5)/cam.z+cam.xy;vec2 id,f;vec2 b=lad(w,id,f);float h=alt(w);float e=1.7;vec2 n=vec2(alt(w+vec2(e,0.))-h,alt(w+vec2(0.,e))-h);",
    " float jun=smoothstep(2.6,7.,min(b.x,b.y)+(noise(w*.09)-.5)*3.5);float hh=hash(id+3.);vec3 c=mix(vec3(.30,.115,.10),vec3(.47,.205,.16),hh);c=mix(c,vec3(.16,.075,.085),step(.86,hash(id+9.)));c*=.68+.62*fbm(w*.05+id);c*=.86+.28*noise(w*.9);c=mix(vec3(.21,.19,.20)*(.7+.5*noise(w*.4)),c,jun);",
    " float man=smoothstep(.5,.8,fbm(w*.006+4.));c*=1.-.35*man;",
    " vec3 L=luz(q);vec3 Lx=luz(q+vec2(26.,0.))-luz(q-vec2(26.,0.)),Ly=luz(q+vec2(0.,26.))-luz(q-vec2(0.,26.));vec3 re=clamp(1.-(Lx*n.x+Ly*n.y)*3.2/(L+.05),.15,2.4);",
    " float amb=.15+.07*(1.-q.y/Z.y);float som=clamp(1.-(n.x*.7+n.y*1.5)*1.5,.4,1.8);return c*(vec3(.62,.60,.95)*amb*som+L*re*2.3);}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;vec3 o;",
    " if(q.y<piso)o=ladrillo(q);else{float d=q.y-piso;float pr=d/(Z.y-piso);vec2 w=vec2((q.x-Z.x*.5)/(.35+pr*1.1)+400.,60./(pr+.18));float ch=smoothstep(.40,.60,fbm(w*vec2(.0052,.03)+7.));",
    "  float on=(fbm(vec2(w.x*.02,w.y*.5+t*.25))-.5)*mix(26.,7.,ch)+sin(d*.55+t*2.)*1.3*ch;vec2 r=vec2(q.x+on,piso-d*2.55-6.);vec3 s=vec3(0.),g=vec3(0.);float pe=0.;for(int i=-5;i<=5;i++){float f=float(i);float k=exp(-f*f*.07);vec2 x=r+vec2((hash(p+f)-.5)*mix(20.,3.,ch),f*mix(17.,6.,ch)*(1.+pr));vec4 a=texture(tub,vec2(x.x,Z.y-x.y)/Z);s+=a.rgb*a.a*k;g+=luz(x)*k;pe+=k;}s/=pe;g/=pe;",
    "  float ba=abs(fract(w.x/170.)-.5);float grn=noise(w*vec2(.4,2.))*.5+noise(p*.7)*.5;vec3 cem=vec3(.115,.105,.13)*(.55+.7*grn)*(1.-.6*smoothstep(.49,.5,ba));",
    "  o=cem*(.16+g*1.5)*mix(1.,.45,ch)+s*mix(.22,1.15,ch)+g*mix(.08,.34,ch);o+=vec3(.05,.045,.08)*ch*.6;o*=smoothstep(0.,16.,d)*.55+.45;o*=1.-.35*pr;}",
    " vec2 v=uv-.5;o*=1.-dot(v,v)*.95;o+=(hash(p+fract(t))-.5)*.016;return vec4(o,1.);}"
  ].join("\n");

  /* ─── recorridos del cartel, en unidades propias, con esquinas redondeadas como vidrio curvado ─── */
  function curva(p, r) {
    var o = [p[0][0], p[0][1]], i, j;
    for (i = 1; i < p.length - 1; i++) { var a = p[i - 1], b = p[i], d = p[i + 1], u = Math.hypot(a[0] - b[0], a[1] - b[1]), w = Math.hypot(d[0] - b[0], d[1] - b[1]), q = Math.min(b[2] === undefined ? r : b[2], u * 0.5, w * 0.5), A = [b[0] + (a[0] - b[0]) * q / u, b[1] + (a[1] - b[1]) * q / u], D = [b[0] + (d[0] - b[0]) * q / w, b[1] + (d[1] - b[1]) * q / w]; for (j = 0; j <= 8; j++) o.push(T.bz(A[0], b[0], D[0], j / 8), T.bz(A[1], b[1], D[1], j / 8)); }
    var f = p[p.length - 1]; o.push(f[0], f[1]); return o;
  }
  var COPA = [curva([[-18, 34], [-190, -170], [190, -170], [18, 34], [10, 190], [100, 204]], 34), curva([[-10, 60], [-10, 190], [-100, 204]], 26), curva([[-128, -118], [-80, -132], [-30, -108], [30, -130], [128, -114]], 30)];
  var ACEI = [curva([[150, -250], [20, -62]], 1), T.pCirculo(52, -108, 34, 30, 30, 2.4)];
  var BAR = [curva([[0, 0], [0, -230], [130, -230], [130, -124], [20, -124]], 52), curva([[34, -124], [150, -124], [150, 0], [26, 0]], 56), curva([[214, 0], [300, -230], [330, -230], [416, 0]], 16), curva([[256, -80], [374, -80]], 1), curva([[486, 0], [486, -230], [620, -230], [620, -110], [508, -110]], 54), curva([[560, -96], [636, 0]], 1)];
  var FLECHA = [curva([[0, 0], [470, 0], [560, 0], [560, 74]], 60), curva([[520, 44], [560, 86], [600, 44]], 3)];

  function camino(c, p) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); }
  function enPunto(p, d) { for (var i = 2; i < p.length; i += 2) { var l = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (d <= l || i === p.length - 2) { var k = l ? d / l : 0; return [T.lerp(p[i - 2], p[i], k), T.lerp(p[i - 1], p[i + 1], k), Math.atan2(p[i + 1] - p[i - 1], p[i] - p[i - 2])]; } d -= l; } return [p[0], p[1], 0]; }
  var G = 17;
  /* vidrio: sombra en la pared, borde, hueco, brillo, sostenes y electrodos */
  function vidrio(c, p, z, t, sem, prendido) {
    var L = T.largo(p), i;
    c.save(); c.translate(9, 14); camino(c, p); c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth = G + 3; c.stroke(); c.restore();
    for (i = 70; i < L - 40; i += 165) { var s = enPunto(p, i); c.save(); c.translate(s[0], s[1]); c.rotate(s[2]); T.F(c, T.R(-5, -15, 10, 34, 4), "rgba(24,20,28,.95)"); T.F(c, T.R(-3.5, -13, 3, 30, 1.5), "rgba(180,185,205,.5)"); T.F(c, T.C(0, 20, 6), "#19161d"); T.F(c, T.C(-1.5, 18.5, 2), "rgba(220,220,240,.6)"); c.restore(); }
    camino(c, p); c.strokeStyle = "rgba(206,214,236,.42)"; c.lineWidth = G; c.stroke(); c.strokeStyle = prendido > 0.5 ? "rgba(60,20,36,.6)" : "rgba(34,27,42,.84)"; c.lineWidth = G - 4; c.stroke(); c.strokeStyle = "rgba(170,180,215,.13)"; c.lineWidth = G - 9; c.stroke();
    c.save(); c.translate(-3.2, -4); camino(c, p); c.strokeStyle = "rgba(255,255,255,.62)"; c.lineWidth = 2; c.stroke(); c.translate(6.8, 8.4); camino(c, p); c.strokeStyle = "rgba(255,255,255,.2)"; c.lineWidth = 1.2; c.stroke(); c.restore();
    [0, L].forEach(function (d, j) { var s = enPunto(p, d); c.save(); c.translate(s[0], s[1]); c.rotate(s[2] + (j ? 0 : Math.PI)); T.F(c, T.R(-20, -G / 2 - 1, 26, G + 2, 3), "#17131a"); T.F(c, T.R(4, -7, 15, 14, 3), T.lin(c, 0, -7, 0, 7, ["#f0ece4", "#8d8a94", "#4a4853"])); T.F(c, T.R(-17, -G / 2 + 1, 20, 2.4, 1), "rgba(255,255,255,.28)"); T.L(c, [18, 0, 34, 0, 40, 20], "#0f0d12", 4); c.restore(); });
  }
  /* átomos de gas adentro del tubo: sólo se ven de cerca */
  function gas(c, p, z, t, sem, hasta, col) {
    var a = T.clamp((z - 1.25) / 1); if (a <= 0) return; var L = T.largo(p);
    for (var d = 26, i = 0; d < L - 20; d += 9, i++) { var s = enPunto(p, d + Math.sin(t * 2.2 + i * 1.7) * 6), of = Math.sin(t * 3.1 + i * 2.4 + sem) * 3.9, ex = d < hasta && (T.ruido(i * 3.1, t * 9) > 0.45); T.F(c, T.C(s[0] - Math.sin(s[2]) * of, s[1] + Math.cos(s[2]) * of, ex ? 1.9 : 1.35), ex ? "#ffffff" : T.alfa(col || "#cfe0ff", 0.85 * a)); }
  }
  function encendido(g, p, col, a, desde, hasta) {
    if (a <= 0.01) return; var L = T.largo(p), k0 = hasta === undefined ? 1 : T.clamp(hasta / L); g.save(); g.globalAlpha = a;
    [[G + 5, T.alfa(col, 0.32)], [G - 1, T.mezcla(col, "#000000", 0.05)], [G - 8, T.mezcla(col, "#ffffff", 0.42)], [4, T.mezcla(col, "#ffffff", 0.9)]].forEach(function (q) { if (T.trazar(g, p, k0)) { g.strokeStyle = q[1]; g.lineWidth = q[0]; g.stroke(); } }); g.restore();
  }
  var parpadeo = function (s) { return s < 0 ? 0 : s < 0.08 ? 0.9 : s < 0.17 ? 0.08 : s < 0.25 ? 0.75 : s < 0.42 ? 0.05 : s < 0.5 ? 1 : s < 0.56 ? 0.3 : 1; };

  /* letras hechas con tubo */
  function letras(c, g, txt, o, col, a, sem) {
    T.frase(c, txt, Object.assign({}, o, { letra: function (c, l, x, y, i, tam) { c.fillStyle = "rgba(0,0,0,.4)"; c.fillText(l, x + tam * 0.05, y + tam * 0.08); c.lineWidth = tam * 0.02; c.strokeStyle = "rgba(210,216,240,.5)"; c.strokeText(l, x, y); c.fillStyle = "rgba(60,44,70,.9)"; c.fillText(l, x, y); } }));
    if (a > 0.01) T.frase(g, txt, Object.assign({}, o, { letra: function (g, l, x, y, i, tam) { var f = a; if (i === sem) f *= T.ruido(e_t * 11) > 0.32 ? 1 : 0.35; g.globalAlpha = f; g.lineJoin = "round"; g.lineWidth = tam * 0.085; g.strokeStyle = T.alfa(col, 0.85); g.strokeText(l, x, y); g.lineWidth = tam * 0.03; g.strokeStyle = T.mezcla(col, "#ffffff", 0.1); g.strokeText(l, x, y); g.fillStyle = T.mezcla(col, "#ffffff", 0.84); g.fillText(l, x, y); } }));
  }
  var e_t = 0;

  MybMotor.registrar("neon", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, rosa = e.ac("#ff2f86"), rojo = "#ff3a26", cel = "#38e1ff", dur = "#ffb27a"; e_t = t;
      var piso = v ? 1390 : q ? 800 : 790, oy = v ? 700 : q ? 400 : 385, S = v ? 0.98 : q ? 0.72 : 1;
      /* lugares de cada parte respecto del centro del cartel */
      var L = v ? { copa: [0, -220, 1.0], bar: [-318, 262, 1.0], fle: [-290, 330, 1.0] } : q ? { copa: [-330, 10, 0.95], bar: [-70, 96, 0.88], fle: [-60, 170, 0.8] } : { copa: [-420, 10, 1.08], bar: [-120, 100, 1.02], fle: [-110, 176, 1.02] };
      /* cámara: arranca pegada al vidrio, sigue la chispa y se aleja */
      var Bx = L.bar[0], By = L.bar[1], s1 = e.desde(1), s2 = e.desde(2), corre = T.clamp((s2 - 0.35) / 1.7), z, fx, fy, aleja = T.suave((s1 - 1.35) / 1.2);
      if (i === 0) { z = 1; fx = 0; fy = 0; }
      else if (i === 1) { z = T.lerp(v ? 3.4 : 3.8, 1, aleja); fx = T.lerp(Bx + (v ? 60 : 110) + s1 * 14, 0, aleja); fy = T.lerp(By - 62, 0, aleja); }
      else { var ac0 = T.suave(s2 / 0.5) * (1 - T.suave((s2 - 1.5) / 0.8)); z = T.lerp(1, v ? 1.9 : 2.1, ac0); fx = T.lerp(0, Bx + corre * 520 * L.bar[2], ac0); fy = T.lerp(0, By - 110, ac0); }
      var n = T.tela("neon-luz", W * e.px, H * e.px), g = n.getContext("2d"), vd = T.tela("neon-vid", W * e.px, H * e.px), k = vd.getContext("2d");
      [g, k].forEach(function (x) { x.scale(n.width / W, n.height / H); x.lineCap = x.lineJoin = "round"; });
      var recorte = function (x) { x.beginPath(); x.rect(0, 0, W, piso - 4); x.clip(); };
      if (i > 0) {
        g.save(); k.save(); [g, k].forEach(function (x) { recorte(x); x.translate(W / 2, oy); x.scale(z * S, z * S); x.translate(-fx, -fy); });
        var s3 = e.desde(3), aBar = i === 3 ? 1 : parpadeo(s2 - 2.15), aCopa = parpadeo(s3 - 0.35), aFl = parpadeo(s3 - 1.15), aAc = parpadeo(s3 - 0.75);
        /* cables hacia el transformador */
        var tx = v ? 225 : q ? 480 : 610, ty = v ? -70 : q ? 262 : 210; k.strokeStyle = "#0d0b10"; k.lineWidth = 6; [[L.copa[0] + 100, L.copa[1] + 214], [Bx + 640 * L.bar[2], By + 6], [L.fle[0] - 30, L.fle[1]]].forEach(function (b, j) { k.beginPath(); k.moveTo(b[0], b[1]); k.bezierCurveTo(b[0] + 30, b[1] + 90, tx - 150, ty + 30 + j * 14, tx, ty - 10 + j * 14); k.stroke(); });
        T.F(k, T.R(tx - 8, ty - 50, 120, 84, 8), T.lin(k, 0, ty - 50, 0, ty + 34, ["#4a4652", "#25222b", "#17141b"])); T.S(k, T.R(tx - 8, ty - 50, 120, 84, 8), "rgba(210,210,235,.25)", 2); for (var j = 0; j < 5; j++) T.F(k, T.R(tx + 8 + j * 18, ty - 36, 8, 34, 3), "#0c0a0f"); T.F(k, T.C(tx + 92, ty + 18, 5), i > 1 ? "#6dff9a" : "#3b2230");
        var parte = function (lista, l, col, a, sem, chispa) {
          [g, k].forEach(function (x) { x.save(); x.translate(l[0], l[1]); x.scale(l[2], l[2]); });
          var tot = 0; lista.forEach(function (p) { tot += T.largo(p); }); var ha = chispa === undefined ? -1 : chispa * tot;
          lista.forEach(function (p, j) {
            var lp = T.largo(p), mio = T.clamp(ha, 0, lp); vidrio(k, p, z, t, sem + j, a); gas(k, p, z, t, sem + j, ha > 0 ? mio : -1, "#d5e2ff");
            if (a > 0) encendido(g, p, col, a);
            else if (ha > 0) { encendido(g, p, col, 0.42 + 0.3 * T.ruido(t * 21, j), 0, mio); if (ha < lp) { var h = enPunto(p, mio); g.save(); g.translate(h[0], h[1]); T.F(g, T.C(0, 0, 46), T.rad(g, 0, 0, 0, 46, ["#ffffff", "rgba(190,220,255,.7)", "rgba(120,170,255,0)"])); g.strokeStyle = "#fff"; g.lineWidth = 2.6; for (var r = 0; r < 7; r++) { var an = T.azar(Math.floor(t * 24) * 7 + r) * 6.3, le = 20 + T.azar(Math.floor(t * 24) * 3 + r) * 38; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * le * 0.5 + 6 * Math.sin(r * 9), Math.sin(an) * le * 0.5 - 5 * Math.cos(r * 7)); g.lineTo(Math.cos(an) * le, Math.sin(an) * le); g.stroke(); } g.restore(); } }
            ha -= lp;
          });
          g.restore(); k.restore();
        };
        parte(COPA, L.copa, cel, aCopa, 1); parte(ACEI, L.copa, "#7dff9a", aAc, 5); parte(BAR, L.bar, rojo, aBar, 9, i === 2 ? corre : undefined); parte(FLECHA, L.fle, rosa, aFl, 14);
        g.restore(); k.restore();
        /* de cerca, los bordes quedan a oscuras para que se lea */
        if (z > 1.02) [g, k].forEach(function (x) { var az = T.clamp((z - 1) / 0.5), y1 = v ? 270 : 118, y2 = v ? 1130 : 640; x.save(); x.globalCompositeOperation = "destination-out"; x.fillStyle = T.lin(x, 0, 0, 0, y1 + 60, ["rgba(0,0,0," + az + ")", "rgba(0,0,0," + az * 0.96 + ")", "rgba(0,0,0,0)"]); x.fillRect(0, 0, W, y1 + 60); x.fillStyle = T.lin(x, 0, y2 - 70, 0, y2 + 60, ["rgba(0,0,0,0)", "rgba(0,0,0," + az * 0.96 + ")"]); x.fillRect(0, y2 - 70, W, H); x.restore(); });
        /* nombres de los gases, en chapitas colgadas */
        if (i === 3) [["argón", v ? [W * 0.16, 600] : q ? [100, 470] : [205, 480], aCopa, cel], ["neón", v ? [W * 0.76, 330] : q ? [W * 0.65, 258] : [905, 190], 1, rojo], ["helio", v ? [W * 0.28, 1106] : q ? [W * 0.42, 588] : [905, 626], aFl, rosa]].forEach(function (b, j) { if (v) b[1] = [[160, 470], [180, 690], [230, 1096]][j]; var a = T.clamp(e.k(3, 0.5, [0.9, 0.2, 1.7][j])); if (a <= 0) return; k.save(); k.globalAlpha = a; k.translate(b[1][0], b[1][1]); T.tipo(k, q ? 34 : 42, FN, 400); var w = k.measureText(b[0]).width + 44, h = q ? 50 : 60; T.F(k, T.R(-w / 2 + 6, -h / 2 + 9, w, h, 8), "rgba(0,0,0,.45)"); T.F(k, T.R(-w / 2, -h / 2, w, h, 8), "#19131d"); T.S(k, T.R(-w / 2, -h / 2, w, h, 8), b[3], 3); [-1, 1].forEach(function (s) { T.F(k, T.C(s * (w / 2 - 9), 0, 3), "#8f8a99"); }); k.fillStyle = "#fff0f6"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillText(b[0], 0, 2); k.restore(); });
      }
      /* textos de tubo */
      var corte = i === 0 && e.lt > 2.2 ? (e.lt > 2.27 && e.lt < 2.32 ? 0.6 : 0.05) : 1;
      if (i === 0) { var o = { x: W / 2, y: v ? 640 : q ? 390 : 375, w: v ? 780 : q ? 800 : 1240, h: v ? 640 : 460, max: v ? 150 : q ? 128 : 178, fuente: FN, peso: 400, inter: 1.1 }; letras(k, g, e.titulo, o, rosa, parpadeo(e.lt - 0.18) * corte, 9); var B = T.frase(k, e.titulo, Object.assign({ sinDibujar: true }, o)), sub = curva([[B.x + B.w * 0.06, B.y + B.h + 34], [B.x + B.w * 0.5, B.y + B.h + 54], [B.x + B.w * 0.94, B.y + B.h + 30]], 200); vidrio(k, sub, 1, t, 3, 1); encendido(g, sub, cel, parpadeo(e.lt - 0.6) * corte); }
      else {
        var zt = e.zTitulo, z2 = e.zTexto, ap = T.clamp(z > 1.15 ? 0.0 + (1.6 - z) : 1);
        letras(k, g, e.titulo, { x: zt.x, y: zt.y - (v ? 0 : 10), w: zt.w, h: v ? 110 : 60, max: v ? 54 : 46, fuente: FN, peso: 400 }, rosa, 0.95, -1);
        letras(k, g, e.txt, { x: z2.x, y: v ? 1262 : q ? 710 : 700, w: z2.w, h: v ? 190 : 120, max: v ? 80 : q ? 58 : 74, fuente: FN, peso: 400, inter: 1.1 }, cel, parpadeo(e.lt - 0.12), -1);
      }
      /* resplandor sobre la pared: la misma luz, achicada varias veces */
      var ms = [], p = n; for (j = 0; j < 7; j++) { var m = T.tela("neon-g" + j, Math.max(4, n.width >> (j + 1)), Math.max(4, n.height >> (j + 1))); m.getContext("2d").drawImage(p, 0, 0, m.width, m.height); ms.push(m); p = m; }
      for (j = 6; j > 1; j--) { var km = ms[j - 1].getContext("2d"); km.globalCompositeOperation = "lighter"; km.globalAlpha = 0.86; km.drawImage(ms[j], 0, 0, ms[j - 1].width, ms[j - 1].height); }
      var glo = T.tela("neon-glo", ms[1].width, ms[1].height), kg = glo.getContext("2d"); kg.fillStyle = "#000"; kg.fillRect(0, 0, glo.width, glo.height); kg.globalCompositeOperation = "lighter"; kg.globalAlpha = 0.62; kg.drawImage(ms[2], 0, 0, glo.width, glo.height); glo.vivo = true; n.vivo = true;
      if (!T.sombreador(c, "neon", PARED, { t: t, Z: [W, H], cam: [fx + W / 2, fy + oy, i === 0 ? 1 : z], piso: piso, tub: n, glo: glo }, 0, 0, W, H, 1400)) { c.fillStyle = "#2a1418"; c.fillRect(0, 0, W, H); }
      c.fillStyle = "rgba(5,3,7,.9)"; c.fillRect(0, piso - 5, W, 7);
      c.drawImage(vd, 0, 0, W, H); c.drawImage(n, 0, 0, W, H); c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5; c.drawImage(ms[1], 0, 0, W, H); c.restore();
    }
  });
})();
