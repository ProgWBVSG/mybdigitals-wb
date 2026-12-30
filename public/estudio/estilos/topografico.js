/* Mapa topográfico · ¿Cómo se lee un mapa de montaña? Un relieve de verdad: se sombrea por píxel y sus curvas de nivel se calculan con cuadrados marchantes. */
(function () {
  var T = MybMotor.T, FN = "Libre Caslon Text", PAPEL = "#efe6cf", TI = "#3a2f22", OCRE = "#b0703a", LAGO = "#6fa3b8", ROJO = "#c0392b";
  var AX = 16, AY = 10, PASO = 0.13, HL = 0.42, SEC = 4.3; /* mundo de 16 × 10, separación de curvas, nivel de la laguna, corte A–B */

  /* lomas: x, y, alto, ancho hacia el oeste, ancho hacia el este, ancho norte-sur. El cerro cae a pique al oeste y suave al este */
  var LOMAS = [[4.7, 4.3, 2.35, 0.72, 2.3, 1.5], [10.9, 2.0, 1.25, 1.3, 1.1, 0.95], [1.2, 8.6, 0.8, 1.3, 1.5, 1.1], [14.9, 4.6, 0.95, 1.1, 1.2, 1.4], [8.6, 8.9, 0.5, 1.4, 1.1, 0.8], [1.0, 1.2, 0.55, 1, 1.3, 1.1], [12.4, 7.0, -0.75, 1.35, 1.5, 0.95]];
  function alto(x, y) {
    var h = 0.62 + 0.07 * Math.sin(2.1 * x + 0.7 * y + 1) * Math.cos(1.7 * y - 0.9 * x); LOMAS.forEach(function (l) { var dx = (x - l[0]) / (x < l[0] ? l[3] : l[4]), dy = (y - l[1]) / l[5]; h += l[2] * Math.exp(-0.5 * (dx * dx + dy * dy)); });
    return h + 0.075 * (h - 0.4) * Math.sin(4.3 * x - 2 * y) * Math.sin(3.7 * y + x);
  }
  var n1 = function (v) { return v.toFixed(3); };
  var GH = "float alto(vec2 q){float h=.62+.07*sin(2.1*q.x+.7*q.y+1.)*cos(1.7*q.y-.9*q.x);vec2 d;\n" + LOMAS.map(function (l) { return "d=vec2((q.x-(" + n1(l[0]) + "))/(q.x<" + n1(l[0]) + "?" + n1(l[3]) + ":" + n1(l[4]) + "),(q.y-(" + n1(l[1]) + "))/" + n1(l[5]) + ");h+=(" + n1(l[2]) + ")*exp(-.5*dot(d,d));"; }).join("\n") + "return h+.075*(h-.4)*sin(4.3*q.x-2.*q.y)*sin(3.7*q.y+q.x);}\n";
  /* vista oblicua ortográfica: en cada columna se busca, de adelante hacia atrás, dónde el rayo toca el suelo */
  var SUELO = "uniform vec4 cam;uniform float th;uniform vec3 papel,agua;\n" + GH + "const float HL=" + n1(HL) + ";float H(vec2 q){return max(alto(q),HL);}\nvec4 pinta(vec2 p){float S=cam.z*R.x/cam.w,sn=sin(th),cs=cos(th);vec2 u=(p-.5*R)/S;u.y=-u.y;float x=cam.x+u.x,v=cam.y*sn-" + n1(0) + "+u.y,y=v;bool corte=false;\n" +
    "if(cs>.004){float hc=cam.y;float y1=min((v+3.4*cs)/sn,10.),y0=max((v+.2*cs)/sn,0.);if(x<0.||x>16.)return vec4(0.);float f1=y1*sn-H(vec2(x,y1))*cs;if(f1<=v){if((v-10.*sn)/cs>.0||y1<9.99)return vec4(0.);corte=true;y=10.;}else{float a=y1,b=y1;bool ok=false;for(int i=0;i<84;i++){b=y1+(y0-y1)*float(i+1)/84.;if(b*sn-H(vec2(x,b))*cs<=v){ok=true;break;}a=b;}if(!ok)return vec4(0.);for(int i=0;i<7;i++){float m=.5*(a+b);if(m*sn-H(vec2(x,m))*cs<=v)b=m;else a=m;}y=b;}}\n" +
    "vec2 q=vec2(x,y);if(corte){float z=-(v-10.*sn)/cs,h=H(q);float k=(h-z);float e=smoothstep(.02,.0,abs(fract(k*3.2+fbm(vec2(x*.8,k))*.8)-.5)-.44);vec3 c=mix(vec3(.60,.45,.31),vec3(.42,.31,.22),clamp(k*.55,0.,1.));c=mix(c,c*.72,e)*(.92+.16*noise(q*60.+k*90.));return vec4(c,1.);}\n" +
    "float h=alto(q),e=.012;vec2 g=vec2(H(q+vec2(e,0))-H(q-vec2(e,0)),H(q+vec2(0,e))-H(q-vec2(0,e)))/(2.*e);g+=(vec2(noise(q*7.),noise(q*7.+31.))-.5)*.16*smoothstep(.5,1.4,h);vec3 n=normalize(vec3(-g*1.15,1.)),l=normalize(vec3(-.62,-.58,.62));float d=dot(n,l),s=clamp(d/.62,0.,1.6);\n" +
    "float so=0.;for(int i=1;i<9;i++){float r=float(i)*.17;so=max(so,H(q-vec2(.62,.58)*r*1.18)-(H(q)+r*.80));}float sm=1.-.30*smoothstep(0.,.16,so);\n" +
    "float bos=smoothstep(.47,.56,fbm(q*.75+3.)-.14*smoothstep(.9,1.9,h))*(1.-smoothstep(1.5,2.1,h));vec3 c=mix(papel,vec3(.76,.80,.60),bos*.85);c=mix(c,vec3(.93,.87,.78),smoothstep(1.6,2.7,h)*.7);\n" +
    "vec2 ce=fract(q*7.)-.5;float ar=hash(floor(q*7.));float pu=smoothstep(.15,.09,length(ce-(vec2(ar,fract(ar*7.))-.5)*.5))*step(.35,ar)*bos;c=mix(c,vec3(.45,.55,.36),pu*.55);\n" +
    "vec3 som=mix(vec3(.42,.33,.36),vec3(1.),clamp(s*.72+.28,0.,1.)*sm);c*=som;c+=vec3(.10,.09,.05)*max(0.,s-1.);\n" +
    "if(h<HL){float dp=HL-h;c=mix(agua*1.16,agua*.86,smoothstep(0.,.45,dp));float w=fwidth(dp)+1e-5;for(int i=1;i<5;i++){float li=.012*float(i*i);c=mix(c,vec3(.93,.96,.95),.6*smoothstep(1.3,.4,abs(dp-li)/w)/float(i));}c*=.97+.05*noise(q*vec2(9.,34.)+t*.6);}\n" +
    "c*=.965+.06*noise(p*.9)+.03*noise(p*.21);return vec4(c,1.);}";

  /* ───── curvas de nivel ───── */
  var datos = null;
  function curvas() {
    if (datos) return datos; var NX = 288, NY = 180, D = AX / NX, g = new Float32Array((NX + 1) * (NY + 1)), i, j; for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++) g[j * (NX + 1) + i] = Math.max(alto(i * D, j * D), HL - 0.001);
    var ls = [];
    for (var k = Math.ceil(HL / PASO); k * PASO < 3.4; k++) {
      var z = k * PASO + 1e-5, ady = {}, pt = {}, une = function (a, b) { (ady[a] = ady[a] || []).push(b); (ady[b] = ady[b] || []).push(a); };
      var cruce = function (i0, j0, i1, j1, id) { if (!pt[id]) { var a = g[j0 * (NX + 1) + i0], b = g[j1 * (NX + 1) + i1], q = (z - a) / (b - a); pt[id] = [(i0 + (i1 - i0) * q) * D, (j0 + (j1 - j0) * q) * D]; } return id; };
      for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
        var o = j * (NX + 1) + i, a = g[o] > z, b = g[o + 1] > z, c = g[o + NX + 2] > z, d = g[o + NX + 1] > z, m = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0); if (!m || m === 15) continue;
        var ar = function () { return cruce(i, j, i + 1, j, "h" + i + "," + j); }, ab = function () { return cruce(i, j + 1, i + 1, j + 1, "h" + i + "," + (j + 1)); }, iz = function () { return cruce(i, j, i, j + 1, "v" + i + "," + j); }, de = function () { return cruce(i + 1, j, i + 1, j + 1, "v" + (i + 1) + "," + j); };
        if (m === 1 || m === 14) une(iz(), ar()); else if (m === 2 || m === 13) une(ar(), de()); else if (m === 4 || m === 11) une(de(), ab()); else if (m === 8 || m === 7) une(ab(), iz()); else if (m === 3 || m === 12) une(iz(), de()); else if (m === 6 || m === 9) une(ar(), ab()); else if (m === 5) { une(iz(), ar()); une(de(), ab()); } else { une(ar(), de()); une(ab(), iz()); }
      }
      var visto = {}, sigue = function (ini) { var p = [ini], v = ini; visto[v] = 1; for (;;) { var s = ady[v].filter(function (q) { return !visto[q]; })[0]; if (!s) break; visto[s] = 1; p.push(s); v = s; } return p; };
      var guarda = function (p) { if (p.length < 14) return; var cer = ady[p[p.length - 1]].indexOf(p[0]) >= 0, q = p.map(function (id) { return pt[id]; }); if (cer) q.push(q[0]); ls.push({ k: k, h: z, p: q, cer: cer }); };
      Object.keys(ady).forEach(function (v) { if (!visto[v] && ady[v].length === 1) guarda(sigue(v)); }); Object.keys(ady).forEach(function (v) { if (!visto[v]) guarda(sigue(v)); });
    }
    /* la curva que se resalta: cerrada alrededor del cerro */
    var dest = null; ls.forEach(function (l) { l.fina = new Path2D(); l.p.forEach(function (q, i) { l.fina[i ? "lineTo" : "moveTo"](q[0], q[1]); }); if (l.k === 12 && l.cer && l.p.some(function (q) { return q[0] < 4.7; }) && (!dest || l.p.length > dest.p.length)) dest = l; });
    return (datos = { ls: ls, g: g, NX: NX, NY: NY, D: D, dest: dest });
  }
  function metros(k) { return 1000 + k * 50; }

  /* sendero: curva suave por estos puntos */
  var SEND = [[6.9, 4.6], [7.7, 5.3], [7.6, 6.2], [8.5, 6.7], [9.3, 6.2], [9.95, 6.35], [10.3, 6.85]], sen = null;
  function sendero() { if (sen) return sen; sen = []; for (var i = 0; i < SEND.length - 1; i++) { var a = SEND[Math.max(0, i - 1)], b = SEND[i], c = SEND[i + 1], d = SEND[Math.min(SEND.length - 1, i + 2)]; for (var j = 0; j < 14; j++) { var u = j / 14, f = function (q) { return 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u); }; sen.push(f(0), f(1)); } } sen.push(10.3, 6.85); return sen; }

  function caminante(c, x, y, s, a, paso) {
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(a * 0.3); c.strokeStyle = TI; c.lineCap = "round"; c.lineJoin = "round"; var q = Math.sin(paso) * 9; c.lineWidth = 6.5; c.beginPath(); c.moveTo(-q, 0); c.lineTo(-q * 0.3 + 2, -14); c.lineTo(0, -27); c.lineTo(q * 0.4 + 3, -14); c.lineTo(q, 0); c.stroke(); c.lineWidth = 9; T.L(c, [0, -28, 4, -45], TI, 10); c.lineWidth = 4.5; c.beginPath(); c.moveTo(4, -42); c.lineTo(13, -34); c.lineTo(19, -36); c.stroke(); T.L(c, [19, -38, 23 + q * 0.3, 0], TI, 2.6); T.F(c, T.C(7, -55, 7.2), TI); T.F(c, T.R(-9, -48, 9, 18, 3), ROJO); c.restore();
  }

  MybMotor.registrar("topografico", {
    fuentes: [FN],
    dibujar: function (c, e) {
      var V = e.vertical, Q = e.cuadrado, W = e.W, H = e.H, t = e.t, D = curvas(), ocre = e.ac(OCRE), i;
      var F = V ? { x: 44, y: 250, w: 812, h: 870 } : Q ? { x: 40, y: 40, w: 820, h: 640 } : { x: 44, y: 40, w: 1512, h: 690 };
      e.capa("hoja", function (k) { k.fillStyle = PAPEL; k.fillRect(0, 0, W, H); for (var i = 0; i < 2400; i++) { k.fillStyle = i % 2 ? "rgba(120,90,45,.06)" : "rgba(255,255,255,.28)"; k.fillRect(T.azar(i) * W, T.azar(i + 0.5) * H, 1 + T.azar(i + 2) * 6, 1.2); } });
      /* cámara: [centro x, centro y, píxeles por unidad, inclinación] */
      var P2 = Math.PI / 2, Y0 = V ? [6.2, 5, 90, P2] : Q ? [6.6, 5, 92, P2] : [8, 5, 100, P2], LA = V ? [5.4, 5.6, 104, 0.3] : Q ? [5.6, 5.4, 88, 0.3] : [6.9, 5.4, 106, 0.27], CE = V ? [5.3, 4.5, 112, P2] : Q ? [5.4, 4.4, 118, P2] : [6.4, 4.4, 128, P2];
      var AC = V ? [5.6, 5.55, 122, P2] : Q ? [5.7, 5.0, 122, P2] : [6.4, 4.95, 176, P2], FI = V ? [9.2, 5.2, 92, P2] : Q ? [9.4, 5.7, 92, P2] : [9.3, 5.7, 126, P2];
      var mez = function (a, b, k) { return a.map(function (v, i) { return T.lerp(v, b[i], k); }); }, cam = Y0;
      cam = mez(cam, LA, T.suave(e.kl(1, 0.95))); cam = mez(cam, CE, T.suave(e.kl(1, 1.15, 2.0))); cam = mez(cam, AC, T.suave(e.kl(2, 0.9))); cam = mez(cam, FI, T.suave(e.kl(3, 1.3)));
      var th = cam[3], sn = Math.sin(th), cs = Math.cos(th), S = cam[2], plano = cs < 0.004, lev = T.clamp((P2 - th) / 1.1), cx = F.x + F.w / 2, cy = F.y + F.h / 2 + lev * (V ? 60 : 90);
      if (plano) { sn = 1; cs = 0; }
      var X = function (x) { return cx + (x - cam[0]) * S; }, Y = function (y, h) { return cy + ((y - cam[1]) * sn - h * cs) * S; };

      c.save(); c.beginPath(); c.rect(F.x, F.y, F.w, F.h); c.clip(); c.fillStyle = "#e9dfc4"; c.fillRect(F.x, F.y, F.w, F.h);
      if (lev > 0) { c.save(); c.globalAlpha = lev; c.fillStyle = T.lin(c, 0, F.y, 0, F.y + F.h, ["#dfe3d6", "#efe6cf", "#e6d9ba"]); c.fillRect(F.x, F.y, F.w, F.h); c.restore(); }
      var rg = T.rgb(PAPEL).map(function (v) { return v / 255; }), ag = T.rgb(LAGO).map(function (v) { return v / 255; });
      T.sombreador(c, "topografico", SUELO, { cam: [cam[0], cam[1], S, F.w], th: plano ? P2 : th, papel: rg, agua: ag, t: t }, F.x, F.y + (cy - F.y - F.h / 2), F.w, F.h, plano ? 1600 : 1300);

      /* curvas: de plano, trazo directo; inclinado, punto por punto y sólo lo que no tapa el cerro */
      var g = D.g, NX = D.NX, NY = D.NY, dd = D.D, hG = function (x, y) { return g[Math.min(NY, Math.round(y / dd)) * (NX + 1) + Math.min(NX, Math.max(0, Math.round(x / dd)))]; };
      var visible = function (x, y, h) { var v = y * sn - h * cs, tope = Math.min(AY, y + (3.2 - h) * cs / sn), st = Math.max(0.07, (tope - y) / 22); for (var q = y + 0.12; q < tope; q += st) if (q * sn - hG(x, q) * cs < v - 0.02) return false; return true; };
      var traza = function (l, a) { var p = l.p, on = false, n = Math.ceil(p.length * (a === undefined ? 1 : a)); c.beginPath(); for (var i = 0; i < n; i += 1) { var q = p[i], ok = plano || visible(q[0], q[1], l.h); if (ok) { var xx = X(q[0]), yy = Y(q[1], l.h); if (on) c.lineTo(xx, yy); else c.moveTo(xx, yy); } on = ok; } };
      if (plano) { c.save(); c.translate(X(0), Y(0, 0)); c.scale(S, S); D.ls.forEach(function (l) { var gr = l.k % 5 === 0; c.strokeStyle = gr ? "rgba(122,72,32,.92)" : "rgba(150,92,46,.72)"; c.lineWidth = (gr ? 3 : 1.5) / S; c.stroke(l.fina); }); c.restore(); }
      else D.ls.forEach(function (l) { var sale = e.i === 1 && e.lt < 2 ? T.clamp((e.lt - 0.35 - l.k * 0.045) / 0.3) : 1; if (e.i === 1 && e.lt < 0.35) sale = 1 - e.lt / 0.35; if (sale <= 0) return; var gr = l.k % 5 === 0; traza(l); c.globalAlpha = sale; c.strokeStyle = gr ? "rgba(112,62,24,.95)" : "rgba(140,84,40,.8)"; c.lineWidth = gr ? 3 : 1.6; c.stroke(); c.globalAlpha = 1; });

      /* cotas sobre las curvas gruesas */
      if (plano) D.ls.forEach(function (l, n) { if (l.k % 5 || l.p.length < 150) return; [0.18, 0.62].forEach(function (f) { var i = Math.floor(l.p.length * f), a = l.p[i], b = l.p[Math.min(l.p.length - 1, i + 6)], x = X(a[0]), y = Y(a[1], 0); if (x < F.x + 70 || x > F.x + F.w - 70 || y < F.y + 40 || y > F.y + F.h - 40) return; if (e.i === 3 && SEND.some(function (q) { return Math.hypot(q[0] - a[0], q[1] - a[1]) < 0.75; })) return; var an = Math.atan2(b[1] - a[1], b[0] - a[0]); if (an > P2) an -= Math.PI; if (an < -P2) an += Math.PI; c.save(); c.translate(x, y); c.rotate(an); T.tipo(c, 26, FN, 400, true); c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(236,226,200,.9)"; c.lineWidth = 9; c.strokeText(metros(l.k), 0, 0); c.fillStyle = "#7a4820"; c.fillText(metros(l.k), 0, 0); c.restore(); }); });

      /* la curva resaltada: alguien la camina sin subir ni bajar */
      if (e.i === 1) {
        var kd = T.suave(e.kl(1, 0.9, 1.0)), l = D.dest, al = 1 - e.kl(1, 0.3, 3.5); if (kd > 0 && l) {
          c.globalAlpha = al; traza(l, kd); c.strokeStyle = PAPEL; c.lineWidth = 11; c.stroke(); c.strokeStyle = e.ac(ROJO); c.lineWidth = 6; c.stroke();
          var pi = l.p[Math.floor(((t * 0.16) % 1) * (l.p.length - 1))]; if (kd >= 1 && (plano || visible(pi[0], pi[1], l.h))) { T.F(c, T.C(X(pi[0]), Y(pi[1], l.h), 13), PAPEL); T.F(c, T.C(X(pi[0]), Y(pi[1], l.h), 9), e.ac(ROJO)); }
          /* regla de altura al costado */
          var kr = kd * lev; if (kr > 0.05) { var xr = F.x + (V || Q ? 96 : 150), yb = Y(cam[1], 0); c.globalAlpha = kr; var y5 = Y(4.3 + 0.0, 5 * PASO), y20 = Y(4.3, 20 * PASO); T.L(c, [xr, y5 + 24, xr, y20 - 24], TI, 3); for (i = 5; i <= 20; i++) { var yy = Y(4.3, i * PASO); T.L(c, [xr, yy, xr + (i % 5 ? 10 : 22), yy], TI, i % 5 ? 1.8 : 3); if (i % 5 === 0) T.texto(c, metros(i) + " m", xr - 8, yy - 20, 26, FN, TI, 400, "center", true); } c.setLineDash([8, 9]); T.L(c, [xr + 24, Y(4.3, l.h), X(3.4), Y(4.3, l.h)], e.ac(ROJO), 3); c.setLineDash([]); }
          c.globalAlpha = 1;
        }
      }

      /* corte A–B: el perfil cuelga justo debajo de las curvas que cruza */
      if (e.i === 2 || (e.i === 3 && e.lt < 0.5)) {
        var kp = T.suave(e.kl(2, 0.7, 0.55)) * (1 - e.kl(3, 0.5)), ph = V ? 380 : Q ? 235 : 262, py = F.y + F.h - ph * kp, ys = Y(SEC, 0), xa = F.x + 70, xb = F.x + F.w - 70, esc = (ph - 74) / 2.7, hp = function (h) { return py + ph - 14 - (h - 0.5) * esc; }, ix = function (x) { return (x - cx) / S + cam[0]; };
        var kt = T.suave(e.kl(2, 0.8, 0.5)), xc = T.lerp(xa, xb, kt);
        c.fillStyle = "#f3ebd6"; c.fillRect(F.x, py, F.w, ph + 4); c.fillStyle = TI; c.fillRect(F.x, py - 2, F.w, 3); c.fillRect(F.x, py + 5, F.w, 1.2);
        c.save(); c.globalAlpha = 1 - e.kl(3, 0.3); c.setLineDash([18, 7, 4, 7]); T.L(c, [xa, ys, xc, ys], PAPEL, 9); T.L(c, [xa, ys, xc, ys], TI, 3.5); c.setLineDash([]);
        [["A", xa, 1], ["B", xb, kt > 0.96 ? 1 : 0]].forEach(function (q) { if (!q[2]) return; T.F(c, T.C(q[1], ys, 25), PAPEL); T.S(c, T.C(q[1], ys, 25), TI, 3); T.texto(c, q[0], q[1], ys + 1, 30, FN, TI, 700); });
        if (kp > 0.9) {
          /* bajadas: una por cada curva cruzada */
          var kb = e.kl(2, 0.9, 1.15), antes = null, tope = T.lerp(xa, xb, kb); c.lineWidth = 1.8; for (var x = xa; x < tope; x += 2) { var h = alto(ix(x), SEC), ni = Math.floor(h / PASO); if (antes !== null && ni !== antes) { var emp = ix(x) < 4.35; c.strokeStyle = emp ? T.alfa(T.aHex(e.ac(ROJO)), 0.85) : "rgba(58,47,34,.38)"; c.setLineDash(emp ? [] : [3, 6]); c.beginPath(); c.moveTo(x, ys); c.lineTo(x, hp(h)); c.stroke(); } antes = ni; } c.setLineDash([]);
          /* perfil rayado como corte de terreno */
          var tr = new Path2D(), pr = new Path2D(); tr.moveTo(xa, py + ph); for (x = xa; x <= tope; x += 4) { var yy2 = hp(alto(ix(x), SEC)); tr.lineTo(x, yy2); if (x === xa) pr.moveTo(x, yy2); else pr.lineTo(x, yy2); } tr.lineTo(Math.max(xa, tope), py + ph); tr.closePath(); c.save(); c.clip(tr); c.fillStyle = "#dcc79f"; c.fillRect(F.x, py, F.w, ph); c.strokeStyle = "rgba(122,72,32,.5)"; c.lineWidth = 1.6; c.beginPath(); for (x = -ph; x < F.w; x += 13) { c.moveTo(F.x + x, py + ph); c.lineTo(F.x + x + ph, py); } c.stroke(); c.restore(); c.strokeStyle = TI; c.lineWidth = 4; c.stroke(pr);
          /* tramo empinado */
          var kz = e.kl(2, 0.5, 2.0); if (kz > 0) { c.beginPath(); for (var u = 0; u <= 40 * kz; u++) { var wx = T.lerp(3.25, 4.4, u / 40); c[u ? "lineTo" : "moveTo"](X(wx), hp(alto(wx, SEC))); } c.strokeStyle = e.ac(ROJO); c.lineWidth = 9; c.stroke(); }
          var ka = T.clamp(e.kl(2, 1.7, 1.95)), wx2 = T.lerp(2.7, 4.3, ka), sl = Math.atan2(alto(wx2 + 0.05, SEC) - alto(wx2 - 0.05, SEC), 0.1); if (ka > 0) { caminante(c, X(wx2), hp(alto(wx2, SEC)) - 3, V ? 1.15 : 1.0, -sl * 0.0 + 0.3, t * 9); T.F(c, T.C(X(wx2), ys, 13), PAPEL); T.F(c, T.C(X(wx2), ys, 9), e.ac(ROJO)); }
        }
        c.restore();
      }

      /* sendero */
      if (e.i === 3) {
        var ks = T.lerp(e.kl(3, 2.5, 0.9), T.suave(e.kl(3, 2.5, 0.9)), 0.6), p = sendero(), pp = []; for (i = 0; i < p.length; i += 2) pp.push(X(p[i]), Y(p[i + 1], 0));
        if (ks > 0) {
          T.trazar(c, pp, ks); c.strokeStyle = "rgba(239,230,207,.85)"; c.lineWidth = 15; c.stroke(); c.setLineDash([20, 14]); T.trazar(c, pp, ks); c.strokeStyle = e.ac(ROJO); c.lineWidth = 7.5; c.stroke(); c.setLineDash([]);
          var r = (pp.length / 2 - 1) * ks, r0 = Math.min(pp.length / 2 - 2, Math.floor(r)), fx = T.lerp(pp[r0 * 2], pp[r0 * 2 + 2], r - r0), fy = T.lerp(pp[r0 * 2 + 1], pp[r0 * 2 + 3], r - r0); T.F(c, T.E(fx, fy + 4, 22, 7), "rgba(58,47,34,.3)"); caminante(c, fx, fy, V || Q ? 1.15 : 1.3, 0.1, t * 7);
        }
        var kr2 = e.k(3, 0.5, 0.7), rx = pp[0], ry = pp[1]; c.globalAlpha = kr2; T.F(c, T.P([rx - 22, ry - 4, rx - 22, ry - 28, rx, ry - 48, rx + 22, ry - 28, rx + 22, ry - 4]), TI); T.F(c, T.R(rx - 6, ry - 22, 12, 18), PAPEL);
        var rot = function (s, x, y, col) { T.tipo(c, V || Q ? 34 : 40, FN, 400, true); c.textAlign = "center"; c.textBaseline = "middle"; c.strokeStyle = "rgba(239,230,207,.85)"; c.lineWidth = 9; if (col === TI) c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
        rot("refugio", rx, ry - 74, TI); rot("Laguna", X(12.35), Y(7.05, 0), "#173f52"); c.globalAlpha = 1;
      }
      c.restore();

      /* marco de carta con su cebra de coordenadas */
      e.capa("marco", function (k) {
        k.clearRect(0, 0, W, H); k.strokeStyle = TI; k.lineWidth = 3; k.strokeRect(F.x, F.y, F.w, F.h); k.lineWidth = 1.6; k.strokeRect(F.x - 16, F.y - 16, F.w + 32, F.h + 32); var u = (F.w) / Math.round(F.w / 76), v = F.h / Math.round(F.h / 76); k.fillStyle = TI; for (var i = 0; i * u < F.w - 2; i++) { k.fillRect(F.x + i * u, i % 2 ? F.y - 12 : F.y - 6, u, 4); k.fillRect(F.x + i * u, i % 2 ? F.y + F.h + 8 : F.y + F.h + 2, u, 4); } for (i = 0; i * v < F.h - 2; i++) { k.fillRect(i % 2 ? F.x - 12 : F.x - 6, F.y + i * v, 4, v); k.fillRect(i % 2 ? F.x + F.w + 8 : F.x + F.w + 2, F.y + i * v, 4, v); }
        /* dobleces de guardar en la mochila */
        [1 / 3, 2 / 3].forEach(function (f) { var x = W * f; k.fillStyle = T.lin(k, x - 16, 0, x + 16, 0, ["rgba(90,65,30,0)", "rgba(90,65,30,.13)", "rgba(255,255,255,.28)", "rgba(255,255,255,0)"]); k.fillRect(x - 16, 0, 32, H); }); var y = H / 2; k.fillStyle = T.lin(k, 0, y - 16, 0, y + 16, ["rgba(90,65,30,0)", "rgba(90,65,30,.13)", "rgba(255,255,255,.28)", "rgba(255,255,255,0)"]); k.fillRect(0, y - 16, W, 32);
        k.fillStyle = T.rad(k, W / 2, H / 2, Math.min(W, H) * 0.5, Math.max(W, H) * 0.65, ["rgba(110,80,35,0)", "rgba(110,80,35,.16)"]); k.fillRect(0, 0, W, H);
      });

      /* cartela: caja doble con esquinas rebajadas */
      var cartela = function (b, m) { var x = b.x - m, y = b.y - m * 0.6, w = b.w + m * 2, h = b.h + m * 1.2, q = Math.min(16, m * 0.5), f = function (d) { return T.P([x + q + d, y + d, x + w - q - d, y + d, x + w - q - d, y + q + d, x + w - d, y + q + d, x + w - d, y + h - q - d, x + w - q - d, y + h - q - d, x + w - q - d, y + h - d, x + q + d, y + h - d, x + q + d, y + h - q - d, x + d, y + h - q - d, x + d, y + q + d, x + q + d, y + q + d]); }; T.F(c, function (k) { k.save(); k.translate(5, 7); f(0)(k); k.restore(); }, "rgba(58,47,34,.22)"); T.F(c, f(0), "#f3ebd6"); T.S(c, f(0), TI, 3); T.S(c, f(7), TI, 1.4); };
      var kc0 = 1 - T.suave(e.kl(1, 0.5)); if (kc0 > 0) { var o = { x: W / 2, y: V ? 640 : Q ? 350 : 385, w: V ? 660 : Q ? 660 : 1080, h: V ? 460 : Q ? 340 : 330, max: V ? 104 : Q ? 92 : 122, fuente: FN, peso: 700, inter: 1.14, color: TI }; c.save(); c.globalAlpha = kc0 * e.k(0, 0.5); c.translate(0, (1 - e.k(0, 0.6)) * 24); cartela(T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, o)), 52); T.frase(c, e.titulo, o); c.restore(); }
      if (e.i > 0) {
        var k1 = e.k(1, 0.5, 0.4), ot = V ? { x: 450, y: 180, w: 800, h: 90, max: 50, fuente: FN, peso: 700, color: TI } : { x: F.x + 34 + (Q ? 390 : 480), y: F.y + (Q ? 48 : 52), w: Q ? 740 : 960, h: 54, max: Q ? 34 : 40, fuente: FN, peso: 700, color: TI, alinear: "left" }; c.save(); c.globalAlpha = k1; if (!V) { var bb = T.frase(c, e.titulo, Object.assign({ sinDibujar: true }, ot)); cartela(bb, 22); } T.frase(c, e.titulo, ot); c.restore();
      }
      /* pie de la hoja: leyenda, norte y escala */
      var pie = V ? 1272 : Q ? 790 : 822, kt2 = e.i ? e.k(e.i, 0.5, 0.05) : 0, wl = V ? 800 : Q ? 800 : 1230;
      if (e.i > 0) { c.save(); c.globalAlpha = kt2; T.frase(c, e.txt, { x: V || Q ? W / 2 : F.x + wl / 2, y: pie, w: wl, h: V ? 230 : Q ? 170 : 126, max: V ? 82 : Q ? 64 : 64, fuente: FN, peso: 700, inter: 1.16, color: TI, alinear: V || Q ? "center" : "left" }); c.restore(); }
      if (!V && !Q || e.i === 0) { var ex = V ? 340 : Q ? 340 : W - 300, ey = pie + 14; for (i = 0; i < 4; i++) { T.F(c, T.R(ex + i * 45, ey, 45, 11), i % 2 ? "#f3ebd6" : TI); T.S(c, T.R(ex + i * 45, ey, 45, 11), TI, 2); } T.texto(c, "1 km", ex + 90, ey - 24, 28, FN, TI, 400, "center", true); T.F(c, T.P([ex + 232, ey - 40, ex + 250, ey + 14, ex + 232, ey + 2]), TI); T.S(c, T.P([ex + 232, ey - 40, ex + 214, ey + 14, ex + 232, ey + 2]), TI, 2); T.texto(c, "N", ex + 232, ey - 56, 26, FN, TI, 700); }
    }
  });
})();
