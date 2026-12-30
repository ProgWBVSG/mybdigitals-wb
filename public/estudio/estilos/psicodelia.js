/* Afiche psicodélico · ¿Por qué se te pega una canción?
   Todo el cuadro es un solo campo de bandas líquidas: rodean al disco, después a la cabeza, y al final se desenrollan por la oreja. */
(function () {
  var T = MybMotor.T, FT = "Shrikhand", FN = "Chicle", TINTA = "#1a0630";
  /* perfil mirando a la izquierda, con melena; unidades propias, alto ≈ 640 */
  function perfil(k) {
    k.moveTo(-60, 330); k.bezierCurveTo(-56, 290, -66, 262, -96, 252); k.bezierCurveTo(-140, 252, -172, 250, -180, 226); k.bezierCurveTo(-186, 206, -176, 192, -182, 178); k.bezierCurveTo(-198, 170, -200, 158, -188, 148); k.bezierCurveTo(-204, 140, -206, 124, -192, 112); k.bezierCurveTo(-196, 98, -214, 92, -232, 84); k.bezierCurveTo(-238, 66, -206, 34, -196, 4); k.bezierCurveTo(-190, -20, -204, -36, -198, -62);
    k.bezierCurveTo(-268, -130, -232, -238, -140, -262); k.bezierCurveTo(-100, -330, 40, -346, 100, -290); k.bezierCurveTo(206, -286, 268, -186, 236, -98); k.bezierCurveTo(286, -20, 254, 92, 176, 112); k.bezierCurveTo(158, 150, 138, 170, 122, 188); k.bezierCurveTo(122, 236, 134, 280, 176, 330); k.closePath();
  }
  /* puntos del contorno para la distancia exacta en el sombreador */
  var PTS = (function () {
    var o = [], x = 0, y = 0, N = 9, r = { moveTo: function (a, b) { x = a; y = b; o.push(a, b); }, closePath: function () {}, bezierCurveTo: function (a, b, c, d, e, f) { for (var i = 1; i <= N; i++) { var t = i / N, u = 1 - t; o.push(u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f); } x = e; y = f; } };
    perfil(r); return o;
  })(), NP = PTS.length / 2;
  /* distancia al contorno, calculada una sola vez y guardada en 16 bits */
  var MIT = 1250, LADO = 384;
  function distancias() {
    return T.hacer("psico-dist", LADO, LADO, function (k) {
      var im = k.createImageData(LADO, LADO), n = 0;
      for (var yy = 0; yy < LADO; yy++) for (var xx = 0; xx < LADO; xx++) {
        var x = (xx + 0.5) / LADO * 2 * MIT - MIT, y = (yy + 0.5) / LADO * 2 * MIT - MIT, d = 1e12, s = 1, j = NP - 1;
        for (var i = 0; i < NP; j = i++) { var ax = PTS[i * 2], ay = PTS[i * 2 + 1], bx = PTS[j * 2], by = PTS[j * 2 + 1], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, l = ex * ex + ey * ey, h = l ? Math.max(0, Math.min(1, (wx * ex + wy * ey) / l)) : 0, qx = wx - ex * h, qy = wy - ey * h; d = Math.min(d, qx * qx + qy * qy); if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) s = -s; }
        var v = Math.max(0, Math.min(65535, Math.round((s * Math.sqrt(d) + 400) * 36))); im.data[n++] = v >> 8; im.data[n++] = v & 255; im.data[n++] = 0; im.data[n++] = 255;
      }
      k.putImageData(im, 0, 0);
    });
  }
  var OREJA = [66, 44], GIRO = [18, -108];

  var ONDAS = [
    "uniform vec2 Z,cd,cc;uniform vec4 tit;uniform float rd,ec,a1,a2,a3,sal,lat,vert;uniform vec3 c0,c1,c2,c3,c4,ti;uniform sampler2D dis;",
    "float lee(ivec2 i){i=clamp(i,ivec2(0)," + "ivec2(" + (LADO - 1) + "));vec4 v=texelFetch(dis,ivec2(i.x," + (LADO - 1) + "-i.y),0);return (floor(v.r*255.+.5)*256.+floor(v.g*255.+.5))/36.-400.;}",
    "float cabeza(vec2 p){vec2 g=(p+" + MIT + ".)/" + (2 * MIT) + ".*" + LADO + ".-.5;ivec2 i=ivec2(floor(g));vec2 f=fract(g);return mix(mix(lee(i),lee(i+ivec2(1,0)),f.x),mix(lee(i+ivec2(0,1)),lee(i+ivec2(1,1)),f.x),f.y);}",
    "vec3 col(float k){k=mod(k,5.);return k<.5?c0:k<1.5?c1:k<2.5?c2:k<3.5?c3:c4;}",
    "vec4 pinta(vec2 p){vec2 uv=p/R;vec2 q=vec2(uv.x,1.-uv.y)*Z;float esc=Z.x/R.x;",
    " vec2 w=q+vec2(fbm(q*.0030+vec2(t*.10,3.))-.5,fbm(q*.0030+vec2(9.,-t*.09))-.5)*150.;vec2 w2=q+vec2(fbm(q*.0042+vec2(t*.14,1.))-.5,fbm(q*.0042+vec2(5.,-t*.12))-.5)*70.;",
    /* portada: el eco rodea al título */
    " vec2 e=(w-tit.xy)/tit.zw;float f0=(length(e*vec2(1.,1.))-1.)*min(tit.z,tit.w)/64.*1.25+sin(atan(e.y,e.x)*7.+t*.5)*.45*smoothstep(.2,.8,length(e));bool noche=a1<.5&&f0<-1.5;f0-=t*.35;",
    /* disco: los surcos se vuelven ondas al salir */
    " vec2 d=w2-cd;float r=length(d),an=atan(d.y,d.x);float af=smoothstep(rd,rd+420.,r);float f1=(r-rd)/62.+af*sin(an*6.+r*.012-t*1.4)*.9+lat*.0;f1-=t*.75;",
    /* cabeza: eco del contorno por fuera, espiral por dentro */
    " vec2 h=(q-cc)/ec;float dc=a2>0.?cabeza(h):0.;float f2=dc*ec/60.+(fbm(q*.0040+t*.12)-.5)*2.6*smoothstep(0.,220.,dc)-t*.45;",
    " float f=mix(f0,f1,a1);f=mix(f,f2,a2);",
    " float dd=length(q-cd);bool enD=dd<rd&&a1>.5&&a2<.5;",
    " float k=floor(f);float fr=fract(f);float g=fwidth(f);if(g>.5)g=.02;",
    " vec3 o=col(k);float bo=min(fr,1.-fr);float li=.075;float ink=noche?1.:smoothstep(li+g,li-g*.3,bo);",
    /* espiral que gira adentro de la cabeza */
    " if(a2>.5){vec2 s=h-vec2(" + GIRO.join(".,") + ".);float rs=length(s*vec2(1.,1.06)),as=atan(s.y,s.x);float RM=172.;float vis=RM*(1.-sal);float dent=smoothstep(1.5,-1.5,dc);",
    "  vec3 den=c4;float es=rs/40.+as*3./6.28318-t*.62-sal*3.;float ks=floor(es),fs=fract(es);float gs=1.6/40./ec*esc;vec3 co=mod(ks,3.)<.5?c1:mod(ks,3.)<1.5?c2:c0;float bs=min(fs,1.-fs);co=mix(co,ti,smoothstep(.10+gs,.10-gs,bs));",
    "  float on=RM+7.*sin(as*9.+t*3.);float bv=on*(1.-sal)-rs-smoothstep(.85,1.,sal)*12.;den=mix(den,ti,smoothstep(-7.,-5.,bv)*step(.001,vis));den=mix(den,co,smoothstep(-.8,.8,bv));",
    "  o=mix(o,den,dent);ink=mix(ink,0.,dent);ink=max(ink,smoothstep(7.5,5.5,abs(dc)));",
    /* cinta que sale por la oreja */
    "  if(a3>0.){vec2 m=h-vec2(" + OREJA.join(".,") + ".);float x=vert>.5?m.x*.80-m.y*.60:m.x*.985-m.y*.17;float y=vert>.5?m.x*.60+m.y*.80:m.x*.17+m.y*.985;float an2=mix(16.,96.,smoothstep(0.,260.,x));float cu=sin(x*.014-t*3.2)*mix(0.,64.,smoothstep(0.,300.,x));float yy=(y-cu)/an2;float fin=a3*1500.;float den2=step(0.,x)*smoothstep(1.03,1.,abs(yy))*smoothstep(fin,fin-3.,x+40.*yy*yy);float n=(yy*.5+.5)*5.;float kn=floor(n);vec3 ci=kn<.5?c1:kn<1.5?c0:kn<2.5?c2:kn<3.5?c3:c1;float bn=min(fract(n),1.-fract(n));ci=mix(ci,ti,smoothstep(.10,.07,bn));o=mix(o,ci,den2);ink*=1.-den2;}",
    " }",
    " if(enD){float an0=atan(q.y-cd.y,q.x-cd.x);float rr=dd/rd;vec3 v=ti*.9;float su=fract((dd+sin(an0*2.+t*4.)*1.4)/11.);v=mix(v,vec3(.32,.17,.46),smoothstep(.28,.5,su)*smoothstep(.72,.5,su)*.8);float br=pow(max(0.,cos(an0*2.-.9)),14.);v+=mix(c1,c2,.5+.5*sin(an0*3.))*br*.62;float pi=smoothstep(.03,.0,abs(rr-.72))+smoothstep(.03,.0,abs(rr-.52));v*=1.-.6*pi;o=v;ink=0.;o=mix(o,c4,smoothstep(rd-13.,rd-11.,dd)*step(dd,rd-6.)*0.);}",
    " if(a1>.5&&a2<.5)ink=max(ink,smoothstep(8.,6.,abs(dd-rd)));",
    " o=mix(o,ti,clamp(ink,0.,1.));",
    /* papel e impresión */
    " float pa=fbm(q*.05)*.5+noise(q*.75)*.5;o*=.90+.17*pa;float gr=noise(q*.42)*noise(q*1.1+4.);o=mix(o,vec3(1.,.95,.84),smoothstep(.60,.80,gr)*.35);vec2 v=uv-.5;o*=1.-dot(v,v)*.28;return vec4(o,1.);}"
  ].join("\n");

  var EPX = 1;
  /* letra inflada: sombra corrida, borde de tinta, relleno en dos tonos; cada una baila */
  function gordas(c, txt, o, t, col1, col2, borde, baile) {
    var ls = [], hay = document.fonts.check('40px "' + o.fuente + '"'); T.frase(c, txt, Object.assign({}, o, { letra: function (c, l, x, y, i, tam, aw) { if (l !== " ") ls.push([l, x, y, i, tam, aw]); } }));
    var pasada = function (f) { ls.forEach(function (d) { var l = d[0], x = d[1], y = d[2], i = d[3], tam = d[4], aw = d[5], a = o.sube ? T.rebote((o.sube - i * 0.022) / 0.4) : 1; if (a <= 0) return; c.save(); c.translate(x + aw / 2, y + Math.sin(t * 2.4 + i * 0.62) * tam * baile); c.rotate(Math.sin(t * 1.9 + i * 0.8) * baile * 0.8); c.scale(a, a * (1 + Math.sin(t * 2.1 + i) * baile * 0.7)); c.translate(-aw / 2, 0); f(c, l, tam, aw); c.restore(); }); }, molde = function (cl, f) { return function (c, l, tam, aw) { var m = tam * 0.45, w = aw + 2 * m, h = tam * 1.6 + 2 * m, z = EPX; c.drawImage(T.hacer("ps" + cl + l + Math.round(tam * 10) + col1 + col2 + borde + z + hay, Math.ceil(w * z), Math.ceil(h * z), function (k) { k.scale(z, z); k.translate(m, h / 2); T.tipo(k, tam, o.fuente, o.peso); k.textAlign = "left"; k.textBaseline = "middle"; k.lineJoin = "round"; f(k, l, tam); }), -m, -h / 2, w, h); }; };
    pasada(molde("a", function (c, l, tam) { c.strokeStyle = c.fillStyle = TINTA; c.lineWidth = tam * borde * 1.25; for (var j = 0; j < 4; j++) c.strokeText(l, tam * 0.03 * j, tam * 0.03 * j); }));
    pasada(molde("b", function (c, l, tam) { c.strokeStyle = c.fillStyle = col2; c.lineWidth = tam * borde * 0.52; c.strokeText(l, 0, 0); }));
    pasada(molde("c", function (c, l, tam) { c.fillStyle = T.lin(c, 0, -tam * 0.4, 0, tam * 0.42, [col1, col1, "#fff1d6"]); c.fillText(l, 0, 0); c.strokeStyle = TINTA; c.lineWidth = Math.max(1.5, tam * 0.025); c.strokeText(l, 0, 0); }));
  }
  function nota(c, x, y, s, rot, col, hueca) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = "round"; var f = function (k) { k.ellipse(-12, 26, 21, 15, -0.4, 0, 7); }, m = T.P([2, 26, 2, -46, 40, -28, 42, 6, 32, -8, 10, -16, 10, 26]);
    if (hueca) { c.setLineDash([9, 8]); T.S(c, f, "#fff1d6", 6); T.S(c, m, "#fff1d6", 5); } else { T.S(c, f, TINTA, 14); T.S(c, m, TINTA, 14); T.F(c, f, col); T.F(c, m, col); T.F(c, T.E(-18, 20, 7, 4, -0.5), "rgba(255,255,255,.85)"); } c.restore();
  }
  function ojo(c, x, y, r, t, col, mx, my, giro) {
    c.save(); c.translate(x, y); c.save(); c.rotate(giro); for (var i = 0; i < 14; i++) { c.save(); c.rotate(i * T.TAU / 14); var p = function (k) { k.moveTo(-r * 0.24, -r * 0.6); k.bezierCurveTo(-r * 0.42, -r * 1.1, -r * 0.1, -r * 1.35, 0, -r * 1.5); k.bezierCurveTo(r * 0.1, -r * 1.35, r * 0.42, -r * 1.1, r * 0.24, -r * 0.6); }; T.F(c, p, i % 2 ? col : "#ffd400"); T.S(c, p, TINTA, 5); T.L(c, [0, -r * 0.8, 0, -r * 1.25], TINTA, 3); c.restore(); } c.restore();
    var ab = 1 - 0.9 * Math.max(0, 1 - Math.abs((t % 2.6) - 2.4) / 0.1), f = function (k) { k.moveTo(-r, 0); k.quadraticCurveTo(0, -r * 1.25 * ab, r, 0); k.quadraticCurveTo(0, r * 1.25 * ab, -r, 0); }; T.F(c, T.C(0, 0, r * 1.02), "#ff8a00"); T.S(c, T.C(0, 0, r * 1.02), TINTA, 6); T.F(c, f, "#fff1d6"); c.save(); c.beginPath(); f(c); c.clip(); T.F(c, T.C(mx, my, r * 0.5), "#19c3b2"); for (i = 0; i < 18; i++) { var a = i * T.TAU / 18; T.L(c, [mx + Math.cos(a) * r * 0.24, my + Math.sin(a) * r * 0.24, mx + Math.cos(a) * r * 0.47, my + Math.sin(a) * r * 0.47], TINTA, 2.5); } T.S(c, T.C(mx, my, r * 0.5), TINTA, 5); T.F(c, T.C(mx, my, r * 0.23), TINTA); T.F(c, T.C(mx - r * 0.13, my - r * 0.15, r * 0.1), "#fff"); c.restore(); T.S(c, f, TINTA, 7); c.restore();
  }

  MybMotor.registrar("psicodelia", {
    fuentes: [FT, FN],
    dibujar: function (c, e) {
      EPX = e.px * 1.05; var W = e.W, H = e.H, v = e.vertical, q = e.cuadrado, t = e.t, i = e.i, z = e.zDibujo, cx = z.x + z.w / 2, cy = z.y + z.h / 2, ros = e.ac("#ff2e8a");
      var a1 = T.suave(e.kl(1, 0.9)), a2 = T.suave(e.kl(2, 0.9)), sale = T.suave(e.kl(3, 2.9, 0.7)), a3 = T.clamp((e.desde(3) - 0.35) / 1.5), S = v ? 1.08 : q ? 0.76 : 0.82;
      var Rd = v ? 292 : q ? 218 : 236, cd = [cx, cy + (v ? 0 : 6)], cc = [v ? cx - 50 : q ? cx - 60 : cx - 130, cy + (v ? 10 : 8)], golpe = e.desde(1) % 1.15, U = function (h) { return T.rgb(h).map(function (x) { return x / 255; }); };
      if (i === 1) Rd *= T.lerp(1.5, 1, a1) * (1 + 0.035 * Math.max(0, 1 - golpe * 5));
      var tb = v ? [W / 2, H * 0.45, 400, 330] : q ? [W / 2, 440, 400, 200] : [W / 2, 440, 690, 230];
      T.sombreador(c, "psico", ONDAS, { t: t, Z: [W, H], cd: cd, cc: cc, tit: tb, rd: Rd, ec: S, a1: a1, a2: a2, a3: i === 3 ? a3 : 0, sal: i === 3 ? sale : 0, lat: 0, vert: v ? 1 : 0, c0: U(ros), c1: U("#ffd400"), c2: U("#5b1fb8"), c3: U("#ff7a00"), c4: U("#19c3b2"), ti: U(TINTA), dis: distancias() }, 0, 0, W, H, 1280);
      if (i === 1 || (i === 2 && a2 < 0.5)) { /* disco con ojo y púa que salta y repite */
        c.save(); ojo(c, cd[0], cd[1], Rd * 0.27, t, ros, Math.sin(t * 2) * 10, Math.cos(t * 1.6) * 6, t * 2.2); var sal = Math.max(0, 1 - Math.abs(golpe - 0.06) / 0.09), ang = T.lerp(0.10, -0.07, golpe / 1.15) + sal * 0.05, bx = cd[0] + Rd * 1.24, by = cd[1] - Rd * 0.92; c.translate(bx, by - sal * 10); c.rotate(ang); c.lineCap = "round"; [[TINTA, 32], ["#fff1d6", 18]].forEach(function (s) { c.beginPath(); c.moveTo(0, 0); c.lineTo(-6, Rd * 1.02); c.lineTo(-Rd * 0.42, Rd * 1.34); c.strokeStyle = s[0]; c.lineWidth = s[1]; c.lineJoin = "round"; c.stroke(); }); c.save(); c.translate(-Rd * 0.42, Rd * 1.34); c.rotate(0.95); T.F(c, T.R(-24, -14, 48, 74, 10), ros); T.S(c, T.R(-24, -14, 48, 74, 10), TINTA, 7); c.restore(); T.F(c, T.C(0, 0, 44), "#ffd400"); T.S(c, T.C(0, 0, 44), TINTA, 8); T.F(c, T.C(0, 0, 18), TINTA); c.restore();
        /* las mismas tres notas, una y otra vez */
        if (e.lt > 0.4) for (var n = 0; n < 3; n++) { var u = T.clamp((golpe - n * 0.16) / 0.9), al = -2.62 + n * 0.42, d = Rd * (1.05 + u * 0.62); if (u > 0 && u < 1) { c.save(); c.globalAlpha = Math.min(1, (1 - u) * 3); nota(c, cd[0] + Math.cos(al) * d * (v ? 0.94 : 1.15), cd[1] + Math.sin(al) * d * (v ? 1 : 0.78), (v ? 0.95 : 0.8) * T.rebote(u * 4), 0.2 * Math.sin(n + t * 4), ["#ffd400", "#fff1d6", ros][n]); c.restore(); } }
      }
      if (a2 >= 0.5) { /* cara, oreja y notas que giran */
        c.save(); c.translate(cc[0], cc[1]); c.scale(S, S); c.lineCap = "round"; c.lineJoin = "round";
        T.F(c, T.E(-92, 112, 34, 24), T.alfa(ros, 0.85)); if (i === 3 && sale > 0.55) { T.L(c, [-170, 52, -140, 30, -104, 50], TINTA, 10); T.L(c, [-190, 148, -150, 172, -112, 140], TINTA, 10); } else { var mir = function (k) { k.moveTo(-184, 46); k.quadraticCurveTo(-140, 6, -98, 46); k.quadraticCurveTo(-140, 74, -184, 46); }; T.F(c, mir, "#fff1d6"); c.save(); c.beginPath(); mir(c); c.clip(); T.F(c, T.C(-150 + Math.sin(t * 5) * 10, 38 + Math.cos(t * 5) * 6, 20), TINTA); T.F(c, T.C(-156 + Math.sin(t * 5) * 10, 31 + Math.cos(t * 5) * 6, 6), "#fff"); c.restore(); T.S(c, mir, TINTA, 8); [[-180, 26, -196, 14], [-160, 14, -168, -4], [-134, 10, -134, -10]].forEach(function (p) { T.L(c, p, TINTA, 7); }); T.L(c, [-188, 148, -156, 152, -124, 146], TINTA, 9); } T.L(c, [-186, -2, -146, -26, -104, -10], TINTA, 11);
        T.F(c, T.E(OREJA[0], OREJA[1], 38, 52, 0.15), "#ff7a00"); T.S(c, T.E(OREJA[0], OREJA[1], 38, 52, 0.15), TINTA, 9); T.S(c, function (k) { k.moveTo(OREJA[0] + 14, OREJA[1] - 26); k.bezierCurveTo(OREJA[0] - 28, OREJA[1] - 34, OREJA[0] - 20, OREJA[1] + 8, OREJA[0] + 2, OREJA[1] + 6); k.bezierCurveTo(OREJA[0] + 14, OREJA[1] + 14, OREJA[0] - 2, OREJA[1] + 30, OREJA[0] - 10, OREJA[1] + 26); }, TINTA, 7);
        var N = 6, cierra = T.clamp((e.desde(2) - 1.75) / 0.35); for (n = 0; n < N; n++) { var fal = n === N - 1; if (i === 3) { var ini = 0.75 + n * 0.32, w = T.clamp((e.desde(3) - ini) / 2.2); if (w <= 0) { al = n * T.TAU / N + t * 1.3; nota(c, GIRO[0] + Math.cos(al) * 132 * (1 - sale * 0.4), GIRO[1] + Math.sin(al) * 124 * (1 - sale * 0.4), 0.8, 0, fal ? "#ffd400" : "#fff1d6"); } else if (w < 1) { var X = w * 1250, cu = Math.sin(X * 0.014 - t * 3.2) * T.lerp(0, 64, T.suave(X / 300)), dx = v ? 0.8 : 0.985, dy = v ? 0.6 : 0.17; nota(c, OREJA[0] + X * dx + cu * dy, OREJA[1] - X * dy + cu * dx, T.lerp(0.5, 1.25, T.clamp(w * 3)), Math.sin(t * 4 + n) * 0.2, n % 2 ? "#fff1d6" : "#ffd400"); } } else { al = n * T.TAU / N + t * 1.3; var ap = T.rebote((e.desde(2) - 0.5 - n * 0.09) / 0.35); if (ap > 0) nota(c, GIRO[0] + Math.cos(al) * 132, GIRO[1] + Math.sin(al) * 124, (fal ? 0.9 + 0.35 * Math.sin(cierra * Math.PI) : 0.8) * ap, 0, fal ? "#ffd400" : "#fff1d6", fal && cierra <= 0); } }
        c.restore();
      }
      /* letras */
      if (i === 0) gordas(c, e.titulo, { x: tb[0], y: tb[1], w: v ? 720 : q ? 740 : 1240, h: v ? 620 : 420, max: v ? 142 : q ? 120 : 168, fuente: FT, peso: 400, inter: 1.02, sube: e.lt }, t, "#ffd400", ros, 0.2, 0.05);
      else {
        var zt = e.zTitulo, z2 = e.zTexto; gordas(c, e.titulo, { x: zt.x, y: zt.y - (v ? 8 : 16), w: v ? 780 : zt.w, h: v ? 120 : 58, max: v ? 60 : 52, fuente: FT, peso: 400, inter: 1.0 }, t, "#fff1d6", ros, 0.24, 0.018);
        /* cinta ondulada de borde a borde con la frase montada en la onda */
        var hy = v ? 1262 : q ? 790 : 800, al2 = v ? 118 : q ? 76 : 66, onda = function (x) { return Math.sin(x * 0.0058 + t * 1.5) * (v ? 13 : 12); }, en = T.sal(e.lt / 0.45), xf = W * 1.02 * en, bor = function (s, gx) { return function (k) { var x; k.moveTo(-20, hy + onda(-20) - s * al2 - gx); for (x = -20; x <= xf; x += 20) k.lineTo(x, hy + onda(x) - al2 - gx); for (x = xf; x >= -20; x -= 20) k.lineTo(x, hy + onda(x) + al2 + gx); k.closePath(); }; };
        c.fillStyle = "rgba(26,6,48,.38)"; c.save(); c.translate(0, 14); T.F(c, bor(1, 10), "rgba(26,6,48,.45)"); c.restore(); T.F(c, bor(1, 13), TINTA); T.F(c, bor(1, 5), ros); T.F(c, bor(1, -4), TINTA); T.F(c, bor(1, -8), "#fff1d6");
        T.frase(c, e.txt, { x: z2.x, y: hy + 2, w: v ? 800 : q ? 820 : 1440, h: al2 * 2 - 26, max: v ? 100 : q ? 78 : 88, fuente: FN, peso: 400, inter: 0.98, letra: function (c, l, x, y, n, tam, aw) { var a = T.rebote((e.lt - 0.2 - n * 0.018) / 0.3); if (a <= 0) return; c.save(); c.translate(x + aw / 2, y + onda(x)); c.rotate(Math.cos(x * 0.0058 + t * 1.5) * 0.07); c.scale(a, a); c.fillStyle = "#4a1599"; c.fillText(l, -aw / 2, 0); c.restore(); } });
      }
    }
  });
})();
