/* Campo de flujo · ¿Por qué hay viento? Las líneas son las de una corriente de verdad: curvas iguales de una función de corriente que va de aire quieto a dos vueltas de convección. */
(function () {
  var T = MybMotor.T, FN = "Manrope", NOCHE = "#0a0d18", BL = "#f3efe6", NAR = "#ff9a4d", CEL = "#4fc3ff";
  /* q: x desde el centro, y desde el suelo (1 = tope del cielo). sube/cierra: 0..1 */
  var COD = "uniform float sube,cierra,tibio,ancho,entra,calma;uniform vec2 piso;uniform vec3 nar,cel,noche;\n" +
    "float psi(vec2 q,float f){float s=sin(3.14159*clamp(q.y,0.,1.)*.98+.03);float y2=q.y*(1.+.25*q.y);float g=q.x*exp(-q.x*q.x*1.9)*2.35;float col=q.x*exp(-q.x*q.x*9.)*2.6;float cel1=mix(col*smoothstep(0.,.12,q.y)*.8,g*s,cierra);float olas=.020*sin(q.x*5.+t*.5+f)+.012*sin(q.x*11.-t*.7+q.y*9.);float bulto=tibio*.10*(exp(-pow((q.x)/.20,2.))+.55*exp(-pow((q.x-.42)/.12,2.))+.55*exp(-pow((q.x+.42)/.12,2.)))*exp(-q.y*2.6)*(1.+.25*sin(t*3.+q.x*20.));float quieto=(y2-olas-bulto)*1.05;float tr=.030*sube*(noise(vec2(q.x*9.+f*7.,q.y*5.-t*1.1))-.5);return mix(quieto,cel1+q.y*.10*(1.-cierra),sube)+tr*(1.+f*.2)+.006*noise(q*18.+f);}\n" +
    "vec3 capa(vec2 q,float N,float f,float heat){float n=psi(q,f)*N,w=fwidth(n),id=floor(n),d=abs(fract(n)-.5);float r=hash(vec2(id,f*13.+1.)),r2=hash(vec2(id*1.7,f*5.+9.));float gr=mix(.55,1.35,r2);float li=smoothstep(gr*w+.02,gr*w*.25,d);li=mix(li,.34,smoothstep(.45,1.1,w));\n" +
    "float ang=atan(q.y-.5,(abs(q.x)-.52)*1.25);float s=mix(q.x*1.6,q.y*2.4,sube);float vel=mix(.10,.85,sube);float pul=noise(vec2(id*7.31+f*50.,s*3.2-t*vel*(1.2+r)));float gi=ang+t*(.9+r*.6);pul=mix(pul,noise(vec2(id*7.31+f*50.+1.7*cos(gi),40.+1.7*sin(gi)))*.55+.45*noise(vec2(id*3.7+f*9.+3.*cos(gi+1.),90.+3.*sin(gi+1.))),cierra*sube);pul=smoothstep(.22,.86,pul);float br=mix(.16,1.,r)*(.22+1.15*pul);return vec3(li*br);}\n" +
    "vec4 pinta(vec2 p){vec2 q=vec2((p.x-.5*R.x)/piso.y*ancho,(p.y-piso.x)/piso.y);if(q.y<-.02)return vec4(noche,1.);float pl=exp(-pow(q.x/(.15+.20*q.y),2.));float heat=mix(tibio*exp(-q.y*5.)*(pl+.5*exp(-pow((abs(q.x)-.42)/.12,2.))),pl*smoothstep(1.35,.55,q.y)+.45*smoothstep(.55,1.,q.y)*exp(-q.x*q.x*3.),sube);heat=clamp(heat,0.,1.);\n" +
    "vec3 a=capa(q,46.,1.,heat)*.95+capa(q,83.,2.,heat)*.62+capa(q,131.,3.,heat)*.42;float frio=clamp((1.-heat)*cierra*smoothstep(entra-.05,entra+.35,abs(q.x)+.25*(1.-q.y)),0.,1.);vec3 gris=vec3(.34,.40,.56);vec3 co=mix(gris*mix(1.,.5,sube*(1.-cierra)),cel,frio);co=mix(co,nar,smoothstep(.12,.62,heat));co=mix(co,vec3(1.,.93,.80),smoothstep(.80,1.,heat)*.45);\n" +
    "vec3 o=noche+vec3(.02,.03,.07)*q.y;o+=nar*heat*.13*mix(1.,1.3,sube)+cel*frio*.045;o+=co*a*mix(.8,1.15,sube);float m=1.-calma;o=mix(noche,o,m);o=mix(o,noche,smoothstep(.93,1.03,q.y)*cierra);o*=smoothstep(1.32,.95,q.y)*.35+.65;o+=(hash(p+fract(t))-.5)*.018;return vec4(o,1.);}";

  MybMotor.registrar("flujo", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, nar = e.ac(NAR), i;
      var suelo = V ? 1090 : Q ? 668 : 716, tope = V ? 260 : Q ? 100 : 104, alto = suelo - tope, ancho = V ? 1.72 : Q ? 1.42 : 1;
      var tibio = e.i ? T.suave(e.kl(1, 1.6, 0.7)) : 0, sube = T.suave(e.kl(2, 1.8, 0.1)), cierra = T.suave(e.kl(3, 2.0, 0.1)), v3 = function (h) { return T.rgb(T.aHex(h)).map(function (v) { return v / 255; }); };
      var calma = e.i === 0 ? 0.12 : 0;
      /* cielo: el sombreador ocupa sólo de arriba al suelo */
      c.fillStyle = NOCHE; c.fillRect(0, 0, W, H); var px = Math.min(1600, W * e.px) / W;
      T.sombreador(c, "flujo", COD, { t: t, sube: sube, cierra: cierra, tibio: tibio, ancho: ancho, entra: T.lerp(1.5, -0.3, T.suave(e.kl(3, 2.2, 0.1))), calma: calma, piso: [0, alto * px], nar: v3(nar), cel: v3(CEL), noche: v3(NOCHE) }, 0, 0, W, suelo, Math.max(W, suelo) * px);

      /* sol y rayos que caen más juntos sobre el campo del medio */
      var sx = V ? 700 : Q ? 700 : 1240, sy = V ? 380 : Q ? 210 : 230, ks = (e.i === 0 ? e.k(0, 0.8) : 1) * (1 - 0.75 * sube), rs = V ? 62 : Q ? 50 : 62;
      if (ks > 0) {
        c.save(); c.globalAlpha = ks; T.F(c, T.C(sx, sy, rs * 4), T.rad(c, sx, sy, rs * 0.6, rs * 4, ["rgba(255,170,90,.42)", "rgba(255,150,80,0)"])); c.beginPath(); c.arc(sx, sy, rs, 0, T.TAU); c.save(); c.clip(); c.fillStyle = NOCHE; c.fillRect(sx - rs, sy - rs, rs * 2, rs * 2); c.strokeStyle = T.mezcla(T.aHex(nar), "#ffffff", 0.35); c.lineWidth = 2.6; for (i = 0; i < 16; i++) { c.beginPath(); for (var u = 0; u <= 20; u++) c.lineTo(sx - rs + u / 20 * rs * 2, sy - rs + (i + 0.5) * rs / 8 + Math.sin(u * 0.5 + t * 1.6 + i) * 2.4); c.stroke(); } c.restore(); T.S(c, T.C(sx, sy, rs), nar, 3.5);
        var kr = e.i ? e.kl(1, 0.8, 0.1) * (1 - e.k(2, 0.6)) : 0; if (kr > 0) for (i = 0; i < 26; i++) { var f = (i + 0.5) / 26, cen = f - 0.5, dx = W / 2 + (cen * 0.55 + Math.pow(cen * 2, 3) * 0.35) * W * 0.95 / 1, dy = suelo - 4, an = Math.atan2(dy - sy, dx - sx), ax = sx + Math.cos(an) * (rs + 16), ay = sy + Math.sin(an) * (rs + 16); c.strokeStyle = T.alfa(T.aHex(nar), 0.62 * kr); c.lineWidth = 2; c.setLineDash([34, 22]); c.lineDashOffset = -t * 170; T.trazar(c, [ax, ay, dx, dy], kr); c.stroke(); } c.setLineDash([]); c.restore();
      }

      /* suelo: campo tibio en el medio, bosque y agua frescos a los lados */
      var Xq = function (q) { return W / 2 + q * alto / ancho; }, vto = cierra * (0.55 + 0.2 * Math.sin(t * 5)), loma = function (x) { return suelo + 6 + Math.sin(x / 170) * 5; };
      T.F(c, function (k) { k.moveTo(0, H); for (var x = 0; x <= W + 20; x += 20) k.lineTo(x, loma(x)); k.lineTo(W, H); k.closePath(); }, "#0d111d");
      for (i = 0; i < 7; i++) { c.beginPath(); for (var x = 0; x <= W + 20; x += 20) c.lineTo(x, loma(x) + i * i * 1.1 + i * 4); c.strokeStyle = "rgba(120,140,190," + (0.5 - i * 0.065) + ")"; c.lineWidth = 2; c.stroke(); }
      /* focos calientes */
      [[0, 0.24, 1], [-0.42, 0.13, 0.7], [0.42, 0.13, 0.7]].forEach(function (q, n) { var k = tibio * q[2] * (0.85 + 0.15 * Math.sin(t * 3 + n)), x = Xq(q[0]), r = q[1] * alto / ancho * 1.35; if (k <= 0) return; c.save(); c.globalAlpha = k; c.translate(x, suelo + 8); c.scale(1, 0.16); T.F(c, T.C(0, 0, r), T.rad(c, 0, 0, 0, r, ["rgba(255,225,175,1)", T.alfa(T.aHex(nar), 0.75), T.alfa(T.aHex(nar), 0)])); c.restore(); for (var j = 0; j < 9; j++) { var xx = x + (j - 4) / 4.5 * r * 0.75; T.F(c, T.C(xx, loma(xx), 4.5 * k * (0.7 + 0.5 * Math.sin(t * 4 + j * 2))), "#ffe6c2"); } });
      /* árboles y pasto: se inclinan hacia donde corre el aire */
      for (i = 0; i < (V ? 22 : 40); i++) {
        var az = T.azar(i + 3), lado = i % 2 ? 1 : -1, q0 = lado * (0.62 + az * 0.75), xt = Xq(q0); if (xt < -30 || xt > W + 30) continue; var yt = loma(xt) + 4, h = (V ? 56 : 62) * (0.6 + 0.6 * T.azar(i + 40)), inc = -lado * vto * 0.42 + Math.sin(t * 1.3 + i) * 0.03; c.strokeStyle = T.mezcla("#5d6f9b", CEL, 0.25 + cierra * 0.4); c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(xt, yt); c.quadraticCurveTo(xt, yt - h * 0.5, xt + Math.sin(inc) * h, yt - Math.cos(inc) * h); c.stroke(); for (var b = 0; b < 6; b++) { var g = 0.3 + b * 0.12, bx = xt + Math.sin(inc) * h * g * g, by = yt - h * g, l = h * 0.26 * (1.15 - g); c.beginPath(); c.moveTo(bx - l, by + l * 0.55); c.lineTo(bx + Math.sin(inc) * 5, by); c.lineTo(bx + l, by + l * 0.55); c.stroke(); }
      }

      /* rótulos sobre la corriente */
      var tr = V ? 34 : Q ? 30 : 34, rot = function (s, x, y, k, col) { if (k <= 0) return; c.save(); c.globalAlpha = k; T.tipo(c, tr, FN, 700); c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(10,13,24,.88)"; c.lineWidth = 12; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); };
      var no = 1 - e.k(3, 0.4); rot("aire caliente", Xq(0), tope + alto * (V ? 0.5 : 0.46), e.i >= 2 ? e.k(2, 0.6, 1.5) : 0, "#ffd9b0"); rot("aire frío", V ? 150 : Xq(-0.62), suelo - alto * 0.13, e.i === 3 ? e.k(3, 0.6, 1.4) : 0, "#bfe8ff"); rot("aire frío", V ? W - 150 : Xq(0.62), suelo - alto * 0.13, e.i === 3 ? e.k(3, 0.6, 1.4) : 0, "#bfe8ff");

      /* textos */
      var sal = T.suave(e.kl(1, 0.5)); if (sal < 1) { var o = V ? { x: 420, y: 660, w: 720, h: 420, max: 150 } : Q ? { x: 400, y: 400, w: 700, h: 320, max: 124 } : { x: 100 + 520, y: 400, w: 1040, h: 340, max: 156 }; c.save(); c.globalAlpha = e.k(0, 0.7) * (1 - sal); c.shadowColor = NOCHE; c.shadowBlur = 46 * e.px; for (i = 0; i < 3; i++) T.frase(c, e.titulo, Object.assign({ fuente: FN, peso: 700, inter: 1.04, color: BL, alinear: "left" }, o)); c.restore(); }
      if (e.i > 0) {
        var k1 = e.k(1, 0.5, 0.35), g0 = V ? 236 : 104; c.save(); c.fillStyle = T.lin(c, 0, 0, 0, g0 + 30, [NOCHE, NOCHE, "rgba(10,13,24,0)"]); c.fillRect(0, 0, W, g0 + 30); c.globalAlpha = k1; T.frase(c, e.titulo, { x: W / 2, y: V ? 180 : 56, w: W - (V || Q ? 110 : 200), h: 60, max: V ? 52 : 46, fuente: FN, peso: 700, color: "#c9cfe2", alinear: "left" }); c.restore();
        var kt = e.k(e.i, 0.55, 0.05), col = e.i === 3 ? CEL : nar, my = V ? 1272 : Q ? 790 : 820, mw = W - (V || Q ? 110 : 200); c.save(); c.globalAlpha = kt; T.frase(c, e.txt, { x: W / 2 + (1 - kt) * 60, y: my, w: mw, h: V ? 210 : Q ? 150 : 116, max: V ? 84 : Q ? 68 : 76, fuente: FN, peso: 700, inter: 1.1, color: BL, alinear: "left" }); c.restore();
      }
    }
  });
})();
