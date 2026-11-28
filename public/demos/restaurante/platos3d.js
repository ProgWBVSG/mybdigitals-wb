/* Platos en 3D para la carta del restaurante: sirven de "foto" de cada plato (render fijo con luz cálida sobre madera)
   y de visor 3D dentro del celular (el plato gira con la medida real). Medidas en metros: el plato mide 28 cm.
   Uso: const P = crearPlatos(THREE); P.foto(renderer, 'milanesa', 512, 512) -> canvas; P.visor(renderer, t, w, h) -> canvas. */
export function crearPlatos(THREE) {
  const mate = (c, r = .7, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const M = {
    plato: mate('#F6F3EC', .25), borde: mate('#E9E3D6', .3), mila: mate('#B8722E', .78), milaOsc: mate('#8E5420', .85), salsa: mate('#B9301C', .45),
    queso: mate('#F3DE9A', .42), jamon: mate('#D98C86', .55), oregano: mate('#4C6A2A', .9), papa: mate('#E8B94A', .62), papaOsc: mate('#C98F2C', .7),
    noqui: mate('#EBCF8C', .55), albahaca: mate('#3E7A2E', .6), parme: mate('#F4ECD2', .8), vino: new THREE.MeshPhysicalMaterial({ color: '#5A0E1A', roughness: .1, transmission: 0, clearcoat: 1 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .28, clearcoat: 1 }), cebolla: mate('#F2EEE4', .35),
    madera: mate('#6E4A2E', .55), mimbre: mate('#9A6A36', .85), pan: mate('#D39A52', .6), panOsc: mate('#A86A2E', .7), agua: new THREE.MeshPhysicalMaterial({ color: '#cfe6f2', roughness: .05, transparent: true, opacity: .45 }), tapa: mate('#1d3a8a', .4),
  };
  const m = (geo, mat, x, y, z, padre) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o; };
  const rnd = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // plato playo de loza como uno real: pie bajo, fondo ancho y casi plano (5,8 mm), ala suave de 2 cm. Antes el fondo era hondo y la comida quedaba escondida bajo el borde.
  const PISO = .0058, PERFIL_SUP = [[0, PISO], [.088, .0064], [.0945, .0092], [.1235, .0166], [.1385, .0198], [.2, .0198]];
  M.plato = new THREE.MeshPhysicalMaterial({ color: '#F8F6F1', roughness: .22, clearcoat: .7, clearcoatRoughness: .08 });
  function plato(padre, r = .14) { const k = r / .14;
    const pl = [[0, .0042], [.058, .0042], [.062, 0], [.067, 0], [.071, .0032], [.095, .0068], [.124, .0142], [.1385, .0176], [.1402, .0186], [.1395, .0196], ...PERFIL_SUP.slice(0, 5).reverse()].map(([x, y]) => new THREE.Vector2(x * k, y));
    m(new THREE.LatheGeometry(pl, 96), M.plato, 0, 0, 0, padre); }
  const alturaPlato = r => { const P = PERFIL_SUP; for (let i = 1; i < P.length; i++) if (r <= P[i][0]) { const [x0, y0] = P[i - 1], [x1, y1] = P[i]; return y0 + (y1 - y0) * (r - x0) / (x1 - x0); } return P[P.length - 1][1]; };
  /* texturas pintadas en un lienzo (viajan dentro del GLB y del USDZ). Cada una tiene color y relieve (mapa de normales)
     dibujados con LAS MISMAS migas/burbujas, así la luz marca el relieve donde se ve la miga. */
  const texCache = {};
  const lienzo = L => { const c = document.createElement('canvas'); c.width = c.height = L; return c; };
  const aTex = (c, color = true) => { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.mimeType = 'image/jpeg'; return t; };
  // alto (gris) -> normales, con bordes que se repiten
  function normales(cAlto, fuerza) { const L = cAlto.width, d = cAlto.getContext('2d').getImageData(0, 0, L, L).data, c = lienzo(L), g = c.getContext('2d'), o = g.createImageData(L, L);
    const h = (x, y) => d[(((y + L) % L) * L + ((x + L) % L)) * 4] / 255;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const dx = (h(x + 1, y) - h(x - 1, y)) * fuerza, dy = (h(x, y + 1) - h(x, y - 1)) * fuerza, n = Math.hypot(dx, dy, 1), i = (y * L + x) * 4;
      o.data[i] = (-dx / n * .5 + .5) * 255; o.data[i + 1] = (dy / n * .5 + .5) * 255; o.data[i + 2] = (1 / n * .5 + .5) * 255; o.data[i + 3] = 255; }
    g.putImageData(o, 0, 0); return aTex(c, false); }
  // pinta color y alto a la vez; manchas repetidas en los bordes para que la textura no tenga costura
  function par(nombre, L, pintar, fuerza) { if (texCache[nombre]) return texCache[nombre]; const cc = lienzo(L), ca = lienzo(L), gc = cc.getContext('2d'), ga = ca.getContext('2d');
    const mancha = (x, y, rx, ry, rot, color, alto, a = 1, blur = 0) => { for (const ox of [-L, 0, L]) for (const oy of [-L, 0, L]) { const X = x + ox, Y = y + oy; if (X < -rx * 2 || X > L + rx * 2 || Y < -ry * 2 || Y > L + ry * 2) continue;
      for (const [g, col] of [[gc, color], [ga, alto]]) { if (col == null) continue; g.globalAlpha = a; g.filter = blur ? `blur(${blur}px)` : 'none'; g.fillStyle = col; g.beginPath(); g.ellipse(X, Y, rx, ry, rot, 0, 7); g.fill(); } } gc.globalAlpha = ga.globalAlpha = 1; gc.filter = ga.filter = 'none'; };
    pintar(gc, ga, mancha, L); const tmp = lienzo(L), gt = tmp.getContext('2d'); gt.filter = 'blur(1px)'; gt.drawImage(ca, 0, 0); ga.drawImage(tmp, 0, 0); return texCache[nombre] = { map: aTex(cc), normalMap: normales(ca, fuerza) }; }
  const gris = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  const TX = {
    // pan rallado dorado: tostado parejo con zonas más oscuras, miles de migas claras en relieve y huequitos oscuros
    rebozado: () => par('rebozado', 512, (gc, ga, mancha, L) => { gc.fillStyle = '#BB7A33'; gc.fillRect(0, 0, L, L); ga.fillStyle = gris(100); ga.fillRect(0, 0, L, L);
      for (let i = 0; i < 70; i++) mancha(rnd(i + 1) * L, rnd(i * 1.3 + 2) * L, 15 + rnd(i * 2.1) * 35, 12 + rnd(i * 3.3) * 30, rnd(i) * 3, ['#A9652A', '#D79C4E', '#B9742F', '#9A5523'][i % 4], null, .35, 9);
      for (let i = 0; i < 2600; i++) { const r = .8 + rnd(i * 2.7 + 5) ** 2 * 3.2, claro = rnd(i * 4.1 + 9);
        mancha(rnd(i * 1.7 + 3) * L, rnd(i * 2.9 + 7) * L, r, r * (.6 + rnd(i * 5.3) * .5), rnd(i * 6.1) * 3, claro > .7 ? ['#CB8C43', '#D4974C', '#C4853D'][i % 3] : claro > .2 ? ['#A9652A', '#9A5823'][i % 2] : '#74401A', gris(claro > .2 ? 150 + claro * 105 : 40), .55); }
      for (let i = 0; i < 220; i++) mancha(rnd(i * 7.7 + 1) * L, rnd(i * 8.3 + 2) * L, .5 + rnd(i) * .9, .5 + rnd(i * 2) * .7, 0, '#5A2E10', gris(10), .45); }, 9),
    // salsa de tomate: roja brillante, con pulpa más oscura y algún brillo
    salsa: () => par('salsa', 512, (gc, ga, mancha, L) => { gc.fillStyle = '#76200F'; gc.fillRect(0, 0, L, L); ga.fillStyle = gris(120); ga.fillRect(0, 0, L, L);
      for (let i = 0; i < 60; i++) mancha(rnd(i + 3) * L, rnd(i * 1.9 + 4) * L, 10 + rnd(i * 2.2) * 26, 8 + rnd(i * 3.4) * 20, rnd(i) * 3, ['#8E2A14', '#5E150A', '#9C3A1C'][i % 3], gris(100 + rnd(i) * 80), .5, 6);
      for (let i = 0; i < 700; i++) mancha(rnd(i * 1.3 + 6) * L, rnd(i * 2.1 + 8) * L, 1 + rnd(i * 3.7) * 3.5, 1 + rnd(i * 4.3) * 2.5, rnd(i) * 3, ['#7C170C', '#A52715', '#D9572E'][i % 3], gris(140 + rnd(i * 5) * 100), .8); }, 2.5),
    // muzzarella gratinada: blanca cremosa, burbujas con la punta dorada, orégano seco pegado
    queso: () => par('queso', 512, (gc, ga, mancha, L) => { gc.fillStyle = '#E9D6A3'; gc.fillRect(0, 0, L, L); ga.fillStyle = gris(90); ga.fillRect(0, 0, L, L);
      for (let i = 0; i < 90; i++) mancha(rnd(i * 1.1 + 2) * L, rnd(i * 1.7 + 5) * L, 11 + rnd(i * 2.3) * 30, 9 + rnd(i * 3.1) * 25, rnd(i) * 3, ['#F1E3BC', '#E2C786', '#F4E8C8'][i % 3], gris(110 + rnd(i * 4) * 90), .6, 7);
      for (let i = 0; i < 160; i++) { const x = rnd(i * 2.3 + 11) * L, y = rnd(i * 3.7 + 13) * L, r = 2.5 + rnd(i * 4.9) * 8, dor = rnd(i * 5.5) > .86;
        mancha(x, y, r, r * .85, rnd(i) * 3, dor ? '#D9AE62' : '#F5EACB', gris(190), .75, 3); if (dor) mancha(x - r * .15, y - r * .15, r * .45, r * .4, 0, ['#C99247', '#B47A33'][i % 2], gris(225), .65, 2); }
      for (let i = 0; i < 380; i++) mancha(rnd(i * 6.1 + 17) * L, rnd(i * 7.3 + 19) * L, .6 + rnd(i * 8.7) * 1.5, .5 + rnd(i * 9.1) * .8, rnd(i) * 3, ['#3F5A22', '#556F2C', '#2E441A'][i % 3], gris(170), .9); }, 3),
    jamon: () => par('jamon', 256, (gc, ga, mancha, L) => { gc.fillStyle = '#DE958B'; gc.fillRect(0, 0, L, L); ga.fillStyle = gris(128); ga.fillRect(0, 0, L, L);
      for (let i = 0; i < 40; i++) mancha(rnd(i + 31) * L, rnd(i * 2 + 33) * L, 4 + rnd(i * 3) * 14, 3 + rnd(i * 4) * 9, rnd(i) * 3, ['#F0B7AE', '#C9766C'][i % 2], gris(110 + rnd(i) * 40), .35, 3); }, 1.5),
    // papa frita: cuerpo dorado claro con vetas a lo largo, puntas más tostadas y ampollitas
    papa: () => par('papa', 512, (gc, ga, mancha, L) => { const gr = gc.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, '#A9661F'); gr.addColorStop(.07, '#D9A040'); gr.addColorStop(.2, '#E9B24A'); gr.addColorStop(.8, '#EDB952'); gr.addColorStop(.93, '#D69A3B'); gr.addColorStop(1, '#9E5C1A');
      gc.fillStyle = gr; gc.fillRect(0, 0, L, L); ga.fillStyle = gris(128); ga.fillRect(0, 0, L, L);
      for (let i = 0; i < 40; i++) { gc.globalAlpha = .08 + rnd(i) * .12; gc.fillStyle = ['#F8DC8C', '#D59B3C', '#E9B550'][i % 3]; gc.fillRect(0, rnd(i * 3.3 + 1) * L, L, 1 + rnd(i * 2.2) * 6); } gc.globalAlpha = 1;
      for (let i = 0; i < 26; i++) mancha(rnd(i * 4.4 + 2) * L, rnd(i * 5.1 + 3) * L, 6 + rnd(i * 6) * 20, 3 + rnd(i * 7) * 8, 0, ['#C9852E', '#B06E24'][i % 2], null, .3, 6);
      for (let i = 0; i < 500; i++) { const r = .8 + rnd(i * 2.3) * 3; mancha(rnd(i * 1.9 + 41) * L, rnd(i * 2.7 + 43) * L, r, r * .8, 0, rnd(i * 3.9) > .7 ? '#FBE3A0' : '#D89E44', gris(160 + rnd(i * 5) * 90), .55); } }, 2.2),
  };
  const conTex = (par, r = .7, extra = {}) => new THREE.MeshStandardMaterial({ ...par, roughness: r, ...extra });
  // compatibilidad con el resto de los platos
  function ovalo({ a, b, h, borde = [], relieve = 0, base = .35, sem = 1, seg = 72 }) {
    const geo = new THREE.SphereGeometry(1, seg, Math.round(seg / 2)), p = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const ang = Math.atan2(v.z, v.x); let f = 1; for (const [amp, fr, fase] of borde) f += amp * Math.sin(ang * fr + fase);
      let y = v.y > 0 ? v.y : v.y * base; if (v.y > 0 && relieve) { const x = v.x * a, z = v.z * b; y += relieve * v.y * (Math.sin(x * 260 + sem) * Math.sin(z * 240 + sem * 2) + .6 * Math.sin(x * 610 + z * 430 + sem * 3)); }
      p.setXYZ(i, v.x * a * f, y * h, v.z * b * f); }
    geo.computeVertexNormals(); return geo; }

  /* superficie con forma libre: anillos (s de 0 = centro a 1 = borde) x ángulo. Las capas de arriba se apoyan en la de abajo
     leyendo su altura, así la salsa y el queso copian el relieve de la milanesa y chorrean por el borde sin flotar. */
  function sup(anillos, segs, punto, escalaUV) { const pos = [], uv = [], idx = [], nA = anillos.length;
    for (let i = 0; i < nA; i++) for (let j = 0; j <= segs; j++) { const [x, y, z] = punto(anillos[i], j / segs * Math.PI * 2); pos.push(x, y, z); uv.push(x * escalaUV, z * escalaUV); }
    for (let i = 0; i < nA - 1; i++) for (let j = 0; j < segs; j++) { const a = i * (segs + 1) + j, b = a + segs + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  const rango = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // papa frita: bastón de sección casi cuadrada con aristas redondeadas, un poco curvo y desparejo
  function papaGeo(L, t1, t2, rr, curva, sem) { const g = new THREE.BoxGeometry(L, t1, t2, 8, 3, 3), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
    const hx = L / 2 - rr, hy = t1 / 2 - rr, hz = t2 / 2 - rr;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z))); d.subVectors(v, c).normalize();
      v.copy(c).addScaledVector(d, rr); const u = v.x / (L / 2); v.y += curva * (1 - u * u) * L * .5 + Math.sin(u * 4 + sem) * .00025; v.z += Math.sin(u * 2.6 + sem * 2) * .0003; v.multiplyScalar(1);
      p.setXYZ(i, v.x, v.y, v.z); n.setXYZ(i, d.x, d.y, d.z); }
    return g; }

  // milanesa napolitana con papas fritas (cebolla opcional), en el tamaño real de un plato de bodegón
  function milanesa(cebolla = false) { const g = new THREE.Group(); plato(g);
    const cx = -.036, A = .085, B = .066, H = .0055, W = .075, yc = PISO + H * .92; // 17,5 x 13 cm, 1,1 cm de alto
    const cont = t => 1 + .05 * Math.sin(2 * t + .7) + .032 * Math.sin(3 * t + 2.1) + .02 * Math.sin(5 * t + .3) + .009 * Math.sin(9 * t + 1.3) + .005 * Math.sin(17 * t + 4);
    const ond = (x, z) => .0009 * Math.sin(x * 64 + 1) * Math.sin(z * 58 + 2) + .0005 * Math.sin(x * 140 + z * 105 + .4) + .0004 * Math.sin(x * 23 - z * 31);
    const aXZ = (s, t) => [cx + Math.cos(t) * s * A * cont(t), Math.sin(t) * s * B * cont(t)];
    // alto del rebozado en (x,z): arriba plano con ondas de carne golpeada y un lomo suave; el borde baja redondeado
    const alto = (x, z) => { const u = (x - cx) / A, w = z / B, t = Math.atan2(w, u), s = Math.hypot(u, w) / cont(t);
      if (s <= 1 - W) return yc + H + .0007 * (1 - s * s) + ond(x, z) + sube(x, z); if (s >= 1) return -1; const a = Math.asin((s - 1 + W) / W); return yc + (H + ond(x, z)) * Math.cos(a) + sube(x, z); };
    // donde la milanesa llega al ala del plato se curva y se apoya en ella (antes la atravesaba)
    function sube(x, z) { const d = Math.max(0, alturaPlato(Math.hypot(x, z)) - PISO); return d + .0009 * Math.min(1, d / .002); }
    // rebozado: arriba, borde redondeado y abajo
    const arriba = rango(0, 1 - W, 18), borde = rango(0, Math.PI, 14).slice(1), abajo = rango(1 - W, 0, 8).slice(1), anillos = [...arriba.map(s => [s, 0]), ...borde.map(a => [1 - W + W * Math.sin(a), a]), ...abajo.map(s => [s, Math.PI])];
    m(sup(anillos, 110, ([s, a], t) => { const [x, z] = aXZ(s, t); const y = a === 0 ? alto(x, z) : (a === Math.PI ? yc - H * .85 : (Math.cos(a) < 0 ? yc + H * Math.cos(a) * .85 : yc + (H + ond(x, z)) * Math.cos(a))) + sube(x, z); return [x, y, z]; }, 9), conTex(TX.rebozado(), .86, { normalScale: new THREE.Vector2(1.4, 1.4) }), 0, 0, 0, g);
    // capa apoyada: contorno propio (en s), grosor que se afina hasta 0 en el borde
    const capa = (contorno, grosor, ruido, mat, sobre, borde = .5) => m(sup(rango(0, 1, 22), 100, (q, t) => { const s = q * contorno(t), [x, z] = aXZ(s, t); let y = Math.max(alto(x, z), sobre ? sobre(x, z) : 0);
      const f = Math.max(0, 1 - q ** 8) ** borde; return [x, y + .00025 + (grosor + ruido(x, z)) * f, z]; }, 8), mat, 0, 0, 0, g);
    const sinRuido = () => 0;
    capa(t => .9 + .04 * Math.sin(4 * t + 1.1) + .025 * Math.sin(7 * t + .4) + .015 * Math.sin(13 * t + 2), .0012, (x, z) => .0004 * Math.sin(x * 300) * Math.sin(z * 280), conTex(TX.salsa(), .26));
    const hSalsa = .0013;
    for (const [x, z, r, rot] of [[-.026, -.016, .032, .4], [.014, .018, .03, 2.2]]) { const geo = sup(rango(0, 1, 10), 64, (q, t) => { const rr = q * r * (1 + .05 * Math.sin(5 * t + rot)), X = cx + x + Math.cos(t + rot) * rr, Z = z + Math.sin(t + rot) * rr * .85; return [X, alto(X, Z) + hSalsa + .0004 + .0007 * Math.sqrt(Math.max(0, 1 - q ** 6)), Z]; }, 10); m(geo, conTex(TX.jamon(), .5), 0, 0, 0, g); }
    // queso fundido: cubre casi todo, deja ver la salsa en el borde y chorrea por dos lados
    const burb = (x, z) => .0009 * Math.max(0, Math.sin(x * 170 + 1.2) * Math.sin(z * 150 + .5)) + .0009 * Math.sin(x * 75 - z * 96) + .0008 * Math.sin(x * 37 + z * 49 + 1);
    capa(t => .8 + .06 * Math.sin(3 * t + .4) + .035 * Math.sin(8 * t + 3) + .02 * Math.sin(13 * t + 1) + .03 * Math.sin(6 * t + 2.2) + .016 * Math.sin(11 * t + 1) + .12 * Math.exp(-((t - 1.3) ** 2) * 18) + .1 * Math.exp(-((t - 4.1) ** 2) * 22), .0034, burb, conTex(TX.queso(), .3, { normalScale: new THREE.Vector2(1.6, 1.6) }), (x, z) => { const a = alto(x, z); return a < 0 ? a : a + hSalsa; }, .3);
    if (cebolla) for (let i = 0; i < 7; i++) { const x = cx - .04 + i * .013, z = (i % 2) * .016 - .008, c = m(new THREE.TorusGeometry(.011 + (i % 3) * .003, .0022, 10, 28), M.cebolla, x, alto(x, z) + .0055, z, g); c.rotation.x = Math.PI / 2; c.scale.z = .5; }

    // papas: montaña apoyada de verdad. Un mapa de alturas guarda lo que ya hay (plato, milanesa, otras papas) y cada papa
    // se apoya sobre lo más alto que toca, inclinada según lo que tiene abajo. Ninguna flota ni atraviesa a otra.
    const C = .001, N = 300, off = .15, mapa = new Float32Array(N * N);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = i * C - off, z = j * C - off, a = alto(x, z); mapa[i * N + j] = Math.max(alturaPlato(Math.hypot(x, z)), a < 0 ? 0 : a + .004); }
    const H2 = (x, z) => { const i = Math.round((x + off) / C), j = Math.round((z + off) / C); return i < 0 || j < 0 || i >= N || j >= N ? 0 : mapa[i * N + j]; };
    const tipos = Array.from({ length: 10 }, (_, k) => { const L = .052 + rnd(k * 9.1) * .036, t1 = .0078 + rnd(k * 4.3) * .002, t2 = .0078 + rnd(k * 6.7) * .002; return { L, t1, t2, geo: papaGeo(L, t1, t2, .0022, (rnd(k * 2.9) - .5) * .025, k) }; });
    const matP = [conTex(TX.papa(), .5), conTex(TX.papa(), .55, { color: '#F3D7A6' }), conTex(TX.papa(), .48, { color: '#FFF2D8' })];
    const gauss = k => (rnd(k) + rnd(k + .37) + rnd(k + .71) - 1.5) / 1.5;
    let puestas = 0; const motivo = { radio: 0, mila: 0, alto: 0 };
    // cada papa se prueba en 16 lugares al azar y cae en el más bajo: así primero se llena el plato y después se arma la montaña
    const probar = i => { const tp = tipos[Math.floor(rnd(i * 3.3 + .2) * tipos.length)], x = .045 + rnd(i * 1.7) * .09, z = (rnd(i * 2.9 + .5) - .5) * .2, ang = Math.PI / 2 + (rnd(i * 5.3) - .5) * 1.8;
      const dx = Math.cos(ang), dz = Math.sin(ang), med = tp.L / 2;
      if (Math.hypot(x + dx * med, z + dz * med) > .131 || Math.hypot(x - dx * med, z - dz * med) > .131) { motivo.radio++; return null; }
      if (rango(-1, 1, 8).some(s => alto(x + dx * med * s, z + dz * med * s) >= 0)) { motivo.mila++; return null; }
      const ss = rango(-1, 1, 12), hs = ss.map(s => { const px = x + dx * med * s, pz = z + dz * med * s, w = tp.t2 / 2 - .0022; return Math.max(H2(px, pz), H2(px - dz * w, pz + dx * w), H2(px + dz * w, pz - dx * w)); });
      let a0 = Infinity, b = 0; for (let p = 0; p < ss.length; p++) for (let q = 0; q < ss.length; q++) { if (ss[p] > 0 || ss[q] < 0 || p === q) continue; const bb = (hs[q] - hs[p]) / (ss[q] - ss[p]), aa = hs[p] - bb * ss[p]; if (hs.every((h, k) => aa + bb * ss[k] >= h - 1e-6) && aa < a0) { a0 = aa; b = bb; } }
      if (!isFinite(a0)) a0 = Math.max(...hs);
      const lim = med * .62; if (Math.abs(b) > lim) { b = Math.sign(b) * lim; a0 = Math.max(...hs.map((h, k) => h - b * ss[k])); }
      if (a0 > .04) { motivo.alto++; return null; } return { tp, x, z, ang, dx, dz, med, a0, b, i }; };
    for (let i = 0, k = 0; k < 6000 && puestas < 64; i++) { let mejor = null; for (let c = 0; c < 24; c++) { const p = probar(k++); if (p && (!mejor || p.a0 < mejor.a0)) mejor = p; } if (!mejor) continue;
      const { tp, x, z, ang, dx, dz, med, a0, b } = mejor;
      const f = new THREE.Mesh(tp.geo, matP[puestas % 7 === 0 ? 1 : puestas % 5 === 0 ? 2 : 0]); f.castShadow = f.receiveShadow = true; f.rotation.order = 'YZX'; f.rotation.set((rnd(i * 7.1) - .5) * .12, -ang, Math.atan2(b, med)); f.position.set(x, a0 + tp.t1 / 2, z); g.add(f); puestas++;
      for (let ii = Math.floor((x - med + off) / C) - 1; ii <= (x + med + off) / C + 1; ii++) for (let jj = Math.floor((z - med + off) / C) - 1; jj <= (z + med + off) / C + 1; jj++) { if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
        const px = ii * C - off - x, pz = jj * C - off - z, s = (px * dx + pz * dz) / med, perp = Math.abs(-px * dz + pz * dx); if (Math.abs(s) <= 1 && perp <= tp.t2 / 2) { const e = Math.max(0, perp - (tp.t2 / 2 - .0022)), baja = .0022 - Math.sqrt(Math.max(0, .0022 ** 2 - e * e)); mapa[ii * N + jj] = Math.max(mapa[ii * N + jj], a0 + b * s + tp.t1 - baja); } } }
    g.userData.papas = { puestas, motivo };
    return g; }
  function noquis() { const g = new THREE.Group(); plato(g);
    const sal = m(new THREE.CylinderGeometry(.095, .1, .006, 40), M.salsa, 0, .012, 0, g); sal.scale.z = .9;
    for (let i = 0; i < 26; i++) { const a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i * 3)) * .075; const n = m(new THREE.CapsuleGeometry(.009, .016, 6, 10), M.noqui, Math.cos(a) * r, .022 + rnd(i * 5) * .01, Math.sin(a) * r, g); n.rotation.set(Math.PI / 2, 0, rnd(i * 7) * Math.PI); }
    for (let i = 0; i < 4; i++) { const h = m(new THREE.SphereGeometry(.014, 10, 8), M.albahaca, -.02 + i * .015, .04, -.01 + (i % 2) * .02, g); h.scale.set(1.3, .25, .8); h.rotation.y = i; }
    for (let i = 0; i < 30; i++) m(new THREE.BoxGeometry(.004, .002, .004), M.parme, -.06 + rnd(i * 11) * .12, .04, -.06 + rnd(i * 13) * .12, g);
    return g; }
  function copaVino() { const g = new THREE.Group();
    const perfil = [[0, 0], [.04, 0], [.042, .004], [.006, .008], [.005, .11], [.03, .13], [.043, .17], [.041, .215], [.038, .215], [.04, .17], [.028, .135], [.004, .115]].map(([x, y]) => new THREE.Vector2(x, y));
    m(new THREE.LatheGeometry(perfil, 48), M.vidrio, 0, 0, 0, g);
    const liq = [[0, .117], [.025, .133], [.037, .16], [0, .16]].map(([x, y]) => new THREE.Vector2(x, y)); m(new THREE.LatheGeometry(liq, 48), M.vino, 0, 0, 0, g); return g; }
  function panera() { const g = new THREE.Group(); const c = m(new THREE.CylinderGeometry(.09, .07, .055, 28, 1, true), M.mimbre, 0, .028, 0, g); c.material.side = THREE.DoubleSide; m(new THREE.CylinderGeometry(.07, .07, .004, 28), M.mimbre, 0, .002, 0, g);
    for (let i = 0; i < 5; i++) { const b = m(new THREE.SphereGeometry(.032, 16, 12), i % 2 ? M.pan : M.panOsc, -.035 + (i % 3) * .035, .06, -.025 + Math.floor(i / 3) * .045, g); b.scale.set(1.25, .72, .9); b.rotation.y = i; } return g; }
  function agua() { const g = new THREE.Group(); m(new THREE.CylinderGeometry(.034, .034, .19, 24), M.agua, 0, .095, 0, g); m(new THREE.CylinderGeometry(.014, .03, .04, 16), M.agua, 0, .21, 0, g); m(new THREE.CylinderGeometry(.015, .015, .018, 16), M.tapa, 0, .238, 0, g); return g; }
  const M2 = { masa: mate('#D9A25A', .62), masaOsc: mate('#B97A34', .7), hierro: mate('#2A2623', .55, .4), provo: mate('#EBC46A', .45), dorado: mate('#B8701F', .6),
    aji: mate('#B3261A', .7), carne: mate('#6E3A22', .72), grill: mate('#2A160C', .9), grasa: mate('#E9D3A8', .5), chimi: mate('#3F5E22', .8), papaR: mate('#D9A048', .66),
    flan: mate('#EDB84E', .32), caramelo: new THREE.MeshPhysicalMaterial({ color: '#8A4510', roughness: .15, clearcoat: 1 }), ddl: mate('#94562A', .5), crema: mate('#FBF6EC', .6) };
  // empanadas de carne con repulgue
  function empanadas() { const g = new THREE.Group(); plato(g, .13);
    [[-.035, -.02, .3], [.04, .015, -.5], [-.01, .055, 2.6]].forEach(([x, z, ry], k) => { const e = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-.058, 0); s.absarc(0, 0, .058, Math.PI, 0, true); s.lineTo(-.058, 0);
      const geo = new THREE.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .013, bevelSize: .009, bevelSegments: 3, curveSegments: 20 }); geo.rotateX(-Math.PI / 2); m(geo, k % 2 ? M2.masaOsc : M2.masa, 0, .018, 0, e);
      for (let i = 0; i <= 12; i++) { const a = Math.PI - i / 12 * Math.PI, b = m(new THREE.SphereGeometry(.0075, 8, 6), M2.masaOsc, Math.cos(a) * .064, .02, -Math.sin(a) * .064, e); b.scale.set(1.25, .55, .8); b.rotation.y = -a; }
      e.position.set(x, 0, z); e.rotation.y = ry; g.add(e); });
    return g; }
  // provoleta en sartén de hierro
  function provoleta() { const g = new THREE.Group(); m(new THREE.CylinderGeometry(.078, .07, .022, 40), M2.hierro, 0, .011, 0, g); const mango = m(new THREE.BoxGeometry(.09, .01, .022), M2.hierro, .12, .018, 0, g); mango.rotation.z = .12;
    m(new THREE.CylinderGeometry(.066, .066, .016, 40), M2.provo, 0, .024, 0, g);
    for (let i = 0; i < 16; i++) { const a = rnd(i) * 6.28, r = Math.sqrt(rnd(i * 3)) * .055, d = m(new THREE.SphereGeometry(.012 + rnd(i * 2) * .01, 12, 8), M2.dorado, Math.cos(a) * r, .032, Math.sin(a) * r, g); d.scale.y = .12; }
    for (let i = 0; i < 26; i++) m(new THREE.BoxGeometry(.003, .001, .003), M.oregano, -.05 + rnd(i * 5) * .1, .034, -.05 + rnd(i * 9) * .1, g);
    for (let i = 0; i < 14; i++) m(new THREE.BoxGeometry(.0025, .001, .0025), M2.aji, -.05 + rnd(i * 17) * .1, .034, -.05 + rnd(i * 19) * .1, g);
    return g; }
  // bife de chorizo con papas rústicas y chimichurri
  function bife() { const g = new THREE.Group(); plato(g);
    const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, rr = .07 + .008 * Math.sin(a * 2 + .5) + .004 * Math.sin(a * 5); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr * 1.2, Math.sin(a) * rr * .78); }
    const geo = new THREE.ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelThickness: .005, bevelSize: .005, bevelSegments: 3 }); geo.rotateX(-Math.PI / 2); m(geo, M2.carne, -.03, .012, 0, g);
    const borde = m(new THREE.TorusGeometry(.06, .006, 8, 24, 1.6), M2.grasa, -.03, .024, 0, g); borde.rotation.x = Math.PI / 2; borde.rotation.z = 2.2; borde.scale.set(1.35, .9, 1);
    for (let i = 0; i < 5; i++) { const b = m(new THREE.BoxGeometry(.13, .0012, .005), M2.grill, -.03 + (i - 2) * .024, .0315, 0, g); b.rotation.y = .75; b.scale.x = 1 - Math.abs(i - 2) * .16; }
    for (let i = 0; i < 7; i++) { const p = m(new THREE.SphereGeometry(.019, 12, 10), i % 2 ? M2.papaR : M.papaOsc, .085 + rnd(i * 3) * .03, .02, -.055 + i * .018, g); p.scale.set(1.5, .7, .8); p.rotation.y = rnd(i) * 3; }
    for (let i = 0; i < 18; i++) { const c = m(new THREE.SphereGeometry(.004, 8, 6), M2.chimi, -.06 + rnd(i * 23) * .06, .033, -.03 + rnd(i * 29) * .05, g); c.scale.y = .35; }
    return g; }
  // flan casero con dulce de leche y crema
  function flan() { const g = new THREE.Group(); plato(g, .1);
    const perfil = [[0, 0], [.044, 0], [.045, .004], [.035, .046], [0, .046]].map(([x, y]) => new THREE.Vector2(x, y)); m(new THREE.LatheGeometry(perfil, 48), M2.flan, 0, PISO, 0, g);
    m(new THREE.CylinderGeometry(.035, .035, .003, 40), M2.caramelo, 0, .055, 0, g); const charco = m(new THREE.CylinderGeometry(.062, .062, .002, 40), M2.caramelo, 0, .009, 0, g); charco.scale.z = .92;
    const d = m(new THREE.SphereGeometry(.022, 16, 12), M2.ddl, .052, .022, .035, g); d.scale.y = .7; const c = m(new THREE.SphereGeometry(.02, 16, 12), M2.crema, -.05, .02, .04, g); c.scale.y = .75;
    const p = m(new THREE.ConeGeometry(.01, .02, 12), M2.crema, -.05, .038, .04, g); p.rotation.z = .2;
    return g; }
  const MODELOS = { milanesa: () => milanesa(false), milanesaCebolla: () => milanesa(true), noquis, vino: copaVino, panera, agua, empanadas, provoleta, bife, flan };

  /* estudio para las fotos y el visor */
  const escena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .01, 10);
  const hemi = new THREE.HemisphereLight('#fff1dc', '#3a2a1c', .35); escena.add(hemi);
  const key = new THREE.DirectionalLight('#ffe6c6', 2.4); key.position.set(-.6, 1.2, .5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -.3, right: .3, top: .3, bottom: -.3, near: .1, far: 3 }); key.shadow.bias = -.0005; escena.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', .8); rim.position.set(.8, .6, -.8); escena.add(rim);
  const madera = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g0 = c.getContext('2d');
    for (let i = 0; i < 5; i++) { g0.fillStyle = ['#5b3a22', '#64402a', '#573721', '#6a442a', '#5f3d24'][i]; g0.fillRect(0, i * 205, 1024, 205); g0.fillStyle = 'rgba(20,10,4,.5)'; g0.fillRect(0, i * 205, 1024, 2); }
    for (let k = 0; k < 900; k++) { const y0 = rnd(k * 1.3) * 1024, a = .03 + rnd(k * 2.1) * .07, fr = .004 + rnd(k * 3.3) * .01, am = 2 + rnd(k * 4.7) * 6; g0.strokeStyle = rnd(k * 5.9) > .5 ? `rgba(35,18,8,${a})` : `rgba(200,150,100,${a * .6})`; g0.lineWidth = .6 + rnd(k * 6.1) * 1.6; g0.beginPath(); for (let x = 0; x <= 1024; x += 16) g0.lineTo(x, y0 + Math.sin(x * fr + k) * am); g0.stroke(); }
    const t0 = new THREE.CanvasTexture(c); t0.colorSpace = THREE.SRGBColorSpace; t0.anisotropy = 8; return t0; })(); const maderaVieja = (() => { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); for (let i = 0; i < 6; i++) { g.fillStyle = ['#6a4529', '#5e3c22', '#73492b'][i % 3]; g.fillRect(0, i * 86, 512, 86); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i * 86, 512, 2); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,220,180,${.03 + rnd(i * 40 + k) * .04})`; g.fillRect(rnd(k * 3 + i) * 512, i * 86 + rnd(k * 7) * 86, 60 + rnd(k) * 120, 1); } } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: madera, roughness: .6 })); mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; escena.add(mesa);
  const piso = new THREE.Mesh(new THREE.CircleGeometry(.4, 48), new THREE.ShadowMaterial({ opacity: .35 })); piso.rotation.x = -Math.PI / 2; piso.position.y = .0005; piso.receiveShadow = true; escena.add(piso);
  // luz de ambiente con reflejos (ventana y cartelones de luz cálida): da el brillo de la salsa, el queso y la loza
  let conEntorno = false;
  function entorno(R) { if (conEntorno || !R) return; conEntorno = true; const s = new THREE.Scene(); s.background = new THREE.Color('#2a211b');
    const panel = (w, h, x, y, z, col, k) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
    panel(2.5, 1.6, -2, 3.2, 1.6, '#fff0dc', 2.2); panel(3, 1, 3, 1.6, -2.2, '#ffffff', 1); panel(4, 1.2, 0, 1, 3.4, '#ffe2bd', .55); panel(8, 8, 0, -3, 0, '#5a3a22', .5);
    const pm = new THREE.PMREMGenerator(R); escena.environment = pm.fromScene(s, .03).texture; pm.dispose(); }
  const cache = {}; let actual = null;
  function poner(nombre) { if (actual) escena.remove(actual); if (!cache[nombre]) cache[nombre] = MODELOS[nombre](); actual = cache[nombre]; escena.add(actual); return actual; }
  function render(R, w, h, fondo) { const sz = new THREE.Vector2(); R.getSize(sz); const prevT = R.toneMapping, prevE = R.toneMappingExposure;
    R.setScissorTest(true); R.setViewport(0, sz.y - h, w, h); R.setScissor(0, sz.y - h, w, h); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    escena.background = fondo ? new THREE.Color(fondo) : null; R.render(escena, cam); R.setScissorTest(false); R.setViewport(0, 0, sz.x, sz.y); R.toneMapping = prevT; R.toneMappingExposure = prevE;
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(R.domElement, 0, 0, w, h, 0, 0, w, h); return c; }
  // foto fija: cámara a 3/4 desde arriba, sobre la madera
  function foto(R, nombre, w = 512, h = 512, { dist = .52, alt = .46, objetivo = [0, .02, 0], ry = .5 } = {}) {
    entorno(R); mesa.visible = true; piso.visible = false; const o = poner(nombre); o.rotation.y = ry; cam.aspect = w / h; cam.fov = 30; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(.4) * dist, alt, Math.cos(.4) * dist); cam.lookAt(...objetivo); return render(R, w, h, '#6a4529'); }
  // visor: el plato gira sobre fondo neutro con su sombra
  const lienzoVisor = document.createElement('canvas'); const gV = lienzoVisor.getContext('2d');
  function visor(R, t, w, h, nombre = 'milanesa') { entorno(R); mesa.visible = false; piso.visible = true; const o = poner(nombre); o.rotation.y = t * .9; cam.aspect = w / h; cam.fov = 28; cam.updateProjectionMatrix();
    const a = .55 + Math.sin(t * .6) * .08; cam.position.set(Math.sin(.3) * .62, a * .62 + .05, Math.cos(.3) * .62); cam.lookAt(0, .02, 0);
    const c = render(R, w, h, '#ECE7DE'); lienzoVisor.width = w; lienzoVisor.height = h; gV.drawImage(c, 0, 0); return lienzoVisor; }
  // punto 3D del estudio a píxeles de la imagen del visor/foto (para dibujar la medida)
  function aPixel(x, y, z, w, h) { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }
  // visor en vivo (la app maneja el render y el giro con el dedo)
  function estudio(nombre) { mesa.visible = false; piso.visible = true; const o = poner(nombre); o.rotation.y = 0; escena.background = null; return { escena, cam, obj: o }; }
  return { MODELOS, foto, visor, aPixel, estudio, entorno, crear: n => MODELOS[n]() };
}
