/* La maqueta de la guía de cámaras: una cuadra en 3D filmada dos veces.
   Una vista es lo que ve el público; la otra muestra dónde está la cámara y qué hace. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; roll: number };
type Toma = {
  /** segundos que tarda el movimiento */
  dur: number;
  pose: (p: number, t: number) => Pose;
  /** desde dónde se mira la maqueta en la vista de afuera */
  afuera: { pos: [number, number, number]; tgt: [number, number, number]; fov: number };
  /** tamaño de la filmadora, para que no tape lo que filma */
  cuerpo?: number;
  /** tramo que necesita desenfoque por movimiento */
  veloz?: (p: number) => boolean;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mez = (a: number, b: number, k: number) => a + (b - a) * k;
const lim = (x: number) => Math.min(1, Math.max(0, x));
/* arranca rápido y frena largo; y una pareja para recorridos */
const llega = (p: number) => 1 - Math.pow(1 - lim(p), 3);
const pareja = (p: number) => { const k = lim(p); return k * k * (3 - 2 * k); };
const frena = (p: number) => 1 - Math.pow(1 - lim(p), 5);

const TAZA = V(2.35, 1.08, 2.5);

export const TOMAS: Record<string, Toma> = {
  fija: {
    dur: 4,
    pose: () => ({ pos: V(0.4, 2.6, 15), tgt: V(0.4, 1.75, 0), fov: 26, roll: 0 }),
    afuera: { pos: [-13, 11, 25], tgt: [0.6, 1.7, 5.4], fov: 21 },
  },
  acercar: {
    dur: 3.4,
    cuerpo: 0.72,
    pose: (p) => {
      const k = pareja(p), d = Math.exp(mez(Math.log(12), Math.log(2.1), k));
      const dir = V(-0.1, 0.16, 1).lerp(V(-0.28, 0.24, 1), k).normalize();
      const tgt = V(0.2, 2.4, 1).lerp(TAZA, Math.min(1, k * 1.15));
      return { pos: tgt.clone().addScaledVector(dir, d), tgt, fov: 30, roll: 0 };
    },
    afuera: { pos: [-13, 11, 25], tgt: [0.6, 1.7, 5.4], fov: 21 },
  },
  alejar: {
    dur: 3.8,
    cuerpo: 0.8,
    pose: (p) => {
      const k = pareja(p), d = Math.exp(mez(Math.log(1.9), Math.log(18), k));
      const dir = V(-0.2, 0.2, 1).lerp(V(-0.1, 0.16, 1), k).normalize();
      const tgt = TAZA.clone().lerp(V(0, 4.1, 0), k);
      return { pos: tgt.clone().addScaledVector(dir, d), tgt, fov: 32, roll: 0 };
    },
    afuera: { pos: [-15, 11, 30], tgt: [0.2, 3.1, 6.6], fov: 24 },
  },
  paneo: {
    dur: 4.2,
    pose: (p) => {
      const a = mez(-0.52, 0.52, pareja(p));
      const pos = V(0, 1.9, 9.6);
      return { pos, tgt: V(Math.sin(a) * 10, 2.15, 9.6 - Math.cos(a) * 10), fov: 30, roll: 0 };
    },
    afuera: { pos: [-7, 17, 25], tgt: [0, 0.9, 4.3], fov: 23 },
  },
  cabeceo: {
    dur: 3.6,
    pose: (p) => {
      const a = mez(-0.05, 0.53, pareja(p));
      const pos = V(0, 1.5, 9.4);
      return { pos, tgt: V(0, 1.5 + Math.sin(a) * 9, 9.4 - Math.cos(a) * 9), fov: 30, roll: 0 };
    },
    afuera: { pos: [-22, 6, 17], tgt: [1, 4.1, 4.6], fov: 24 },
  },
  holandes: {
    dur: 3,
    pose: (p) => {
      const k = llega((p - 0.35) / 0.65);
      return { pos: V(-1.6, 1.4, 9), tgt: V(0.3, 2.1, 0), fov: 34, roll: mez(0.34, 0, k) };
    },
    afuera: { pos: [-9, 7, 21], tgt: [-0.5, 1.8, 6], fov: 25 },
  },
  mano: {
    dur: 5,
    pose: (p, t) => {
      const s = (a: number, b: number) => Math.sin(t * a) * 0.6 + Math.sin(t * b + 1.3) * 0.4;
      const paso = Math.abs(Math.sin(t * 5.2));
      return {
        pos: V(mez(-3.4, 0.6, p) + s(1.9, 4.3) * 0.1, 1.72 + paso * 0.07, mez(10.6, 7.6, p)),
        tgt: V(mez(-0.6, 1.4, p) + s(2.3, 6.1) * 0.24, 2 + s(3.1, 7.3) * 0.17, 0),
        fov: 36,
        roll: s(1.7, 4.9) * 0.028,
      };
    },
    afuera: { pos: [-13, 9, 22], tgt: [-0.5, 1.4, 5.4], fov: 25 },
  },
  golpe: {
    dur: 2.6,
    veloz: (p) => p > 0.38 && p < 0.52,
    pose: (p) => {
      const k = frena((p - 0.38) / 0.16);
      const pasa = p > 0.5 ? Math.exp(-(p - 0.5) * 26) * Math.sin((p - 0.5) * 60) * 0.05 : 0;
      const tgt = V(0.3, 2.3, 0).lerp(TAZA, k);
      return { pos: V(0.6, 2, 11), tgt, fov: Math.exp(mez(Math.log(31), Math.log(6.4), k)) * (1 + pasa), roll: 0 };
    },
    afuera: { pos: [-13, 11, 25], tgt: [0.6, 1.7, 5.4], fov: 21 },
  },
  latigo: {
    dur: 2.4,
    veloz: (p) => p > 0.4 && p < 0.6,
    pose: (p) => {
      const q = lim((p - 0.4) / 0.2), k = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      const a = mez(-0.5, 0.5, k);
      const pos = V(0, 1.9, 9.6);
      return { pos, tgt: V(Math.sin(a) * 10, 2, 9.6 - Math.cos(a) * 10), fov: 27, roll: 0 };
    },
    afuera: { pos: [-7, 17, 25], tgt: [0, 0.9, 4.3], fov: 23 },
  },
  orbita: {
    dur: 5,
    cuerpo: 0.6,
    pose: (p) => {
      const a = mez(-1.02, 1.02, pareja(p)), r = 3.5;
      return { pos: V(TAZA.x + Math.sin(a) * r, 1.95, TAZA.z + Math.cos(a) * r), tgt: V(TAZA.x, 0.98, TAZA.z), fov: 32, roll: 0 };
    },
    afuera: { pos: [-6, 10.5, 16], tgt: [1.6, 0.7, 2.9], fov: 24 },
  },
};

/* ───────────── Maqueta ───────────── */
const COLOR = {
  pared: 0xf3f1e8, pared2: 0xe4ebe3, pared3: 0xf6e7d2, verde: 0x1f7f57, oscuro: 0x12402f, vidrio: 0x24483c, madera: 0xb98555,
  vereda: 0xdcdfd6, cordon: 0xbfc6bd, calle: 0x66776f, copa: 0x2f8f5f, copa2: 0x3fa56e, tronco: 0x7a5a40, blanco: 0xffffff, azul: 0x3d6f9e, acento: 0xf0542d, amarillo: 0xf6bd3c, metal: 0x2b3431, luz: 0xffdf9e,
};

function letrero(texto: string, fondo: string, tinta: string) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 192;
  const x = c.getContext("2d")!;
  x.fillStyle = fondo; x.fillRect(0, 0, 1024, 192);
  x.fillStyle = tinta; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = '800 118px "Montserrat", "Archivo", sans-serif';
  x.letterSpacing = "10px";
  x.fillText(texto, 517, 102);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function construir() {
  const mundo = new THREE.Group();
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const M = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const k = color + JSON.stringify(extra);
    if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.86, metalness: 0, ...extra }));
    return mats.get(k)!;
  };
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const pon = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, padre: THREE.Object3D = mundo) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    padre.add(m);
    return m;
  };
  const caja = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
  const cil = (a: number, b: number, h: number, n = 28) => new THREE.CylinderGeometry(a, b, h, n);

  /* piso: vereda con juntas, cordón y calle */
  pon(caja(44, 1, 26, 0.12), M(COLOR.calle), 0, -0.68, 4);
  pon(caja(44, 0.36, 12.6, 0.06), M(COLOR.vereda), 0, -0.18, -2);
  pon(caja(44, 0.38, 0.28, 0.05), M(COLOR.cordon), 0, -0.18, 4.42);
  for (let x = -21; x <= 21; x += 1.5) pon(new THREE.BoxGeometry(0.03, 0.012, 4.2), M(COLOR.cordon), x, 0.002, 2.18).castShadow = false;
  for (const z of [1.4, 2.8]) pon(new THREE.BoxGeometry(44, 0.012, 0.03), M(COLOR.cordon), 0, 0.002, z).castShadow = false;
  for (let i = -9; i <= 9; i++) if (i < -2 || i > 1) pon(new THREE.BoxGeometry(1.2, 0.02, 0.14), M(COLOR.blanco), i * 2.3 + 0.6, -0.175, 9.4).castShadow = false;
  for (let i = 0; i < 7; i++) pon(new THREE.BoxGeometry(0.42, 0.02, 7.4), M(COLOR.blanco), -4.4 + i * 0.8, -0.175, 8.5).castShadow = false;

  const ventana = (g: THREE.Group, x: number, y: number, w: number, h: number, hojas: number, marco: number, prendida = false) => {
    pon(caja(w + 0.26, h + 0.26, 0.16), M(marco), x, y, 0.04, g);
    pon(new THREE.BoxGeometry(w, h, 0.06), prendida ? M(COLOR.luz, { emissive: 0xffb958, emissiveIntensity: 0.55, roughness: 0.5 }) : M(COLOR.vidrio, { roughness: 0.22 }), x, y, 0.105, g);
    for (let i = 1; i < hojas; i++) pon(new THREE.BoxGeometry(0.07, h, 0.05), M(marco), x - w / 2 + (w / hojas) * i, y, 0.15, g);
    pon(caja(w + 0.5, 0.1, 0.34), M(marco), x, y - h / 2 - 0.16, 0.14, g);
  };
  const toldo = (g: THREE.Group, x: number, y: number, w: number, color: number) => {
    const n = Math.round(w / 0.42), a = w / n;
    const t = new THREE.Group(); t.position.set(x, y, 0.1); g.add(t);
    for (let i = 0; i < n; i++) {
      const m = M(i % 2 ? COLOR.blanco : color), px = -w / 2 + a * (i + 0.5);
      const s = pon(new THREE.BoxGeometry(a, 0.06, 1.42), m, px, -0.32, 0.62, t); s.rotation.x = 0.46;
      pon(new THREE.BoxGeometry(a, 0.16, 0.05), m, px, -0.7, 1.26, t);
      const o = pon(cil(a / 2, a / 2, 0.05, 18), m, px, -0.78, 1.26, t); o.rotation.x = Math.PI / 2;
    }
  };
  const puerta = (g: THREE.Group, x: number, color: number) => {
    pon(caja(1.3, 2.5, 0.18), M(COLOR.blanco), x, 1.25, 0.04, g);
    pon(caja(1.04, 2.3, 0.14), M(color), x, 1.17, 0.1, g);
    pon(new THREE.BoxGeometry(0.7, 1.3, 0.05), M(COLOR.vidrio, { roughness: 0.22 }), x, 1.5, 0.17, g);
    pon(caja(0.06, 0.34, 0.08), M(COLOR.amarillo, { roughness: 0.35 }), x + 0.4, 1.12, 0.21, g);
    pon(caja(1.6, 0.12, 0.6), M(COLOR.cordon), x, 0.06, 0.32, g);
  };
  const edificio = (x: number, w: number, h: number, pared: number, borde: number) => {
    const g = new THREE.Group(); g.position.x = x; mundo.add(g);
    pon(caja(w, h, 5, 0.05), M(pared), 0, h / 2, -2.5, g);
    pon(caja(w + 0.02, 0.42, 5.12, 0.03), M(borde), 0, 0.21, -2.5, g);
    pon(caja(w + 0.24, 0.24, 5.3, 0.05), M(borde), 0, h + 0.06, -2.5, g);
    return g;
  };
  const cartel = (g: THREE.Group, texto: string, y: number, w: number, fondo: string, tinta: string) => {
    pon(caja(w + 0.12, (w * 192) / 1024 + 0.12, 0.14), M(COLOR.blanco), 0, y, 0.08, g);
    const m = pon(new THREE.PlaneGeometry(w, (w * 192) / 1024), new THREE.MeshStandardMaterial({ map: letrero(texto, fondo, tinta), roughness: 0.7 }), 0, y, 0.158, g);
    m.castShadow = false;
  };

  /* café: dos pisos y una taza gigante en el techo */
  const cafe = edificio(0, 5.4, 6.4, COLOR.pared, COLOR.oscuro);
  puerta(cafe, -1.55, COLOR.verde);
  ventana(cafe, 0.95, 1.55, 2.5, 1.5, 3, COLOR.blanco, true);
  toldo(cafe, 0.95, 3.02, 3.1, COLOR.verde);
  cartel(cafe, "CAFÉ", 3.72, 3.5, "#12402f", "#ffffff");
  for (const x of [-1.6, 0, 1.6]) ventana(cafe, x, 5.15, 0.85, 1.2, 2, COLOR.blanco);
  const tg = new THREE.Group(); tg.position.set(0, 6.6, -1.1); cafe.add(tg);
  pon(cil(0.9, 1.05, 0.3), M(COLOR.oscuro), 0, 0.15, 0, tg);
  const perfil = [[0, 0], [0.55, 0], [0.62, 0.08], [0.86, 0.5], [0.98, 1.05], [1.02, 1.5], [0.95, 1.5], [0.9, 1.08], [0, 0.98]].map(([a, b]) => new THREE.Vector2(a, b));
  const curva = new THREE.SplineCurve(perfil.slice(1, 6)).getPoints(18);
  const tazon = new THREE.LatheGeometry([perfil[0], ...curva, ...perfil.slice(6)], 40);
  const taza = (padre: THREE.Object3D, x: number, y: number, z: number, s: number, giro: number) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = giro; padre.add(g);
    const esm = M(COLOR.acento, { roughness: 0.32, side: THREE.DoubleSide });
    pon(cil(1.5, 1.2, 0.12, 40), M(COLOR.oscuro, { roughness: 0.35 }), 0, 0.07, 0, g);
    pon(tazon, esm, 0, 0.12, 0, g);
    pon(cil(0.93, 0.93, 0.03, 40), M(0x4a2a18, { roughness: 0.3 }), 0, 1.42, 0, g);
    const asa = pon(new THREE.TorusGeometry(0.4, 0.11, 14, 28, Math.PI * 1.25), esm, 0.88, 0.92, 0, g); asa.rotation.z = -Math.PI * 0.62;
    return g;
  };
  taza(tg, 0, 0.3, 0, 1.05, 0);

  /* florería */
  const flor = edificio(-5.5, 5.2, 4.3, COLOR.pared3, COLOR.verde);
  puerta(flor, 1.5, COLOR.oscuro);
  ventana(flor, -0.9, 1.55, 2.5, 1.5, 2, COLOR.blanco);
  toldo(flor, -0.9, 3.02, 3, COLOR.amarillo);
  cartel(flor, "FLORES", 3.62, 3.1, "#1f7f57", "#ffffff");
  const petalo = [0xd9486a, COLOR.amarillo, COLOR.blanco, 0xf08fa6];
  for (let i = 0; i < 5; i++) {
    const x = -2.1 + i * 0.62, z = 1 + (i % 2) * 0.46;
    pon(cil(0.24, 0.18, 0.46, 20), M(i % 2 ? COLOR.metal : COLOR.verde), x, 0.23, z, flor);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4, r = 0.06 + (k / 9) * 0.2, y = 0.78 + azar() * 0.2 - r * 0.5;
      pon(new THREE.IcosahedronGeometry(0.095, 1), M(k % 4 === 3 ? COLOR.copa : petalo[i % 4]), x + Math.cos(a) * r, y, z + Math.sin(a) * r, flor);
    }
    pon(new THREE.ConeGeometry(0.24, 0.36, 9), M(COLOR.copa), x, 0.58, z, flor).rotation.x = Math.PI;
  }

  /* librería */
  const lib = edificio(5.5, 5.2, 4.7, COLOR.pared2, COLOR.oscuro);
  puerta(lib, -1.5, COLOR.oscuro);
  ventana(lib, 0.95, 1.55, 2.5, 1.5, 2, COLOR.blanco);
  toldo(lib, 0.95, 3.02, 3, COLOR.azul);
  cartel(lib, "LIBROS", 3.9, 3.1, "#f3f1e8", "#12402f");
  const lomo = [COLOR.verde, 0xc9803c, COLOR.amarillo, COLOR.oscuro, COLOR.blanco, COLOR.azul];
  pon(caja(1.9, 0.08, 0.62), M(COLOR.madera), 0.9, 0.62, 1.15, lib);
  for (const x of [0.08, 1.72]) pon(caja(0.08, 0.6, 0.52), M(COLOR.madera), x, 0.3, 1.15, lib);
  for (let i = 0, x = 0.1; x < 1.66; i++) { const a = 0.08 + azar() * 0.07, h = 0.36 + azar() * 0.16; pon(caja(a, h, 0.38, 0.012), M(lomo[i % 6]), x + a / 2, 0.66 + h / 2, 1.15, lib); x += a + 0.008; }

  /* vecinos y fondo */
  const vec: [number, number, number, number][] = [[-11, 5.4, 5.6, COLOR.pared2], [-16.6, 5.4, 4.2, COLOR.pared], [11, 5.4, 5.9, COLOR.pared3], [16.6, 5.4, 4.4, COLOR.pared]];
  for (const [x, w, h, c] of vec) {
    const g = edificio(x, w, h, c, x < 0 ? COLOR.oscuro : COLOR.verde);
    puerta(g, x < 0 ? 1.4 : -1.4, x < 0 ? COLOR.madera : COLOR.verde);
    for (let y = 1.7; y < h - 0.8; y += 2.4) for (const vx of y < 2 ? [x < 0 ? -1 : 1] : [-1.4, 0, 1.4]) ventana(g, vx, y, y < 2 ? 1.7 : 0.8, 1.15, 2, COLOR.blanco);
  }

  /* árboles, faroles, banco */
  const arbol = (x: number, z: number, s: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); mundo.add(g);
    pon(caja(0.95, 0.42, 0.95, 0.06), M(COLOR.oscuro), 0, 0.21, 0, g);
    pon(cil(0.09, 0.13, 1.7, 9), M(COLOR.tronco), 0, 1.15, 0, g);
    const hoja = (r: number, a: number, b: number, c: number, m: number) => { const o = pon(new THREE.IcosahedronGeometry(r, 1), M(m, { flatShading: true }), a, b, c, g); o.rotation.set(azar() * 3, azar() * 3, 0); };
    hoja(0.82, 0, 2.5, 0, COLOR.copa); hoja(0.58, 0.45, 2.15, 0.2, COLOR.copa2); hoja(0.55, -0.46, 2.25, 0.1, COLOR.copa); hoja(0.5, 0.1, 3.05, 0.05, COLOR.copa2);
  };
  for (const x of [-2.55, -0.5]) {
    pon(caja(0.46, 0.5, 0.46, 0.05), M(COLOR.oscuro), x, 0.25, 0.75);
    pon(new THREE.IcosahedronGeometry(0.36, 1), M(COLOR.copa, { flatShading: true }), x, 0.8, 0.75);
  }
  arbol(-8.4, 3.2, 1.05); arbol(8.4, 3.2, 1.1); arbol(-13.6, 3.2, 1); arbol(13.8, 3.2, 0.95);
  for (const x of [-6.1, 6.6]) {
    pon(cil(0.05, 0.08, 3.5, 12), M(COLOR.metal), x, 1.75, 3.85);
    pon(cil(0.2, 0.13, 0.42, 12), M(COLOR.luz, { emissive: 0xffc86a, emissiveIntensity: 0.4 }), x, 3.68, 3.85);
    pon(cil(0.05, 0.27, 0.16, 12), M(COLOR.metal), x, 3.96, 3.85);
  }
  for (let i = 0; i < 3; i++) { pon(caja(1.7, 0.06, 0.13), M(COLOR.madera), 5.2, 0.5, 2.75 + i * 0.16); pon(caja(1.7, 0.13, 0.05), M(COLOR.madera), 5.2, 0.68 + i * 0.16, 2.62); }
  for (const x of [4.5, 5.9]) pon(caja(0.08, 0.5, 0.5), M(COLOR.metal), x, 0.25, 2.88);

  /* mesa del café: la protagonista es la taza naranja */
  pon(cil(0.62, 0.62, 0.06, 40), M(COLOR.blanco, { roughness: 0.5 }), TAZA.x, 0.86, TAZA.z);
  pon(cil(0.045, 0.045, 0.84, 14), M(COLOR.metal), TAZA.x, 0.43, TAZA.z);
  pon(cil(0.3, 0.34, 0.05, 28), M(COLOR.metal), TAZA.x, 0.03, TAZA.z);
  taza(mundo, TAZA.x, 0.89, TAZA.z, 0.19, 0.35);
  const silla = (x: number, z: number, giro: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = giro; mundo.add(g);
    pon(caja(0.52, 0.06, 0.5), M(COLOR.verde), 0, 0.5, 0, g);
    pon(caja(0.52, 0.3, 0.05), M(COLOR.verde), 0, 0.92, -0.24, g);
    for (const a of [-0.21, 0.21]) { pon(cil(0.022, 0.022, 0.5, 8), M(COLOR.metal), a, 0.25, 0.2, g); pon(cil(0.022, 0.022, 1, 8), M(COLOR.metal), a, 0.5, -0.24, g); }
  };
  silla(TAZA.x - 1.02, TAZA.z - 0.18, 1.35); silla(TAZA.x + 1.05, TAZA.z - 0.1, -1.4);

  /* autito que cruza cuando la cámara no se mueve */
  const auto = new THREE.Group(); mundo.add(auto);
  pon(caja(2.7, 0.6, 1.25, 0.2), M(COLOR.amarillo, { roughness: 0.4 }), 0, 0.55, 0, auto);
  pon(caja(1.5, 0.55, 1.1, 0.2), M(COLOR.amarillo, { roughness: 0.4 }), -0.12, 1.04, 0, auto);
  for (const x of [-0.46, 0.24]) pon(caja(0.58, 0.32, 1.14, 0.05), M(COLOR.vidrio, { roughness: 0.2 }), x, 1.05, 0, auto);
  pon(caja(0.06, 0.16, 0.9), M(COLOR.blanco), 1.34, 0.6, 0, auto);
  const ruedas = [[-0.82, 0.6], [0.82, 0.6], [-0.82, -0.6], [0.82, -0.6]].map(([x, z]) => {
    const r = new THREE.Group(); r.position.set(x, 0.29, z); auto.add(r);
    pon(cil(0.29, 0.29, 0.2, 24), M(COLOR.metal), 0, 0, 0, r).rotation.x = Math.PI / 2;
    pon(new THREE.BoxGeometry(0.28, 0.09, 0.22), M(COLOR.blanco), 0, 0, 0, r);
    return r;
  });
  auto.position.set(0, -0.18, 5.7);

  /* vapor de la taza */
  const v = document.createElement("canvas"); v.width = v.height = 64;
  const vx = v.getContext("2d")!, gr = vx.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,.75)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  vx.fillStyle = gr; vx.fillRect(0, 0, 64, 64);
  const mapa = new THREE.CanvasTexture(v);
  const vapor = Array.from({ length: 6 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false })); mundo.add(s); return s; });

  return { mundo, auto, ruedas, vapor };
}

/* La cámara que se ve desde afuera, con su cono de visión. */
function filmadora() {
  const g = new THREE.Group();
  const negro = new THREE.MeshStandardMaterial({ color: 0x2d3734, roughness: 0.4 }), aro = new THREE.MeshStandardMaterial({ color: 0xf0542d, roughness: 0.4 });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new RoundedBoxGeometry(0.85, 0.8, 1.35, 2, 0.1), negro, 0, 0, 0.75);
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.26, 28), negro, 0, 0.72, 0.42).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.4, 0.4, 0.26, 28), negro, 0, 0.72, 1.18).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.33, 0.27, 0.5, 28), negro, 0, 0, -0.1).rotation.x = -Math.PI / 2;
  add(new THREE.CylinderGeometry(0.35, 0.35, 0.09, 28), aro, 0, 0, -0.32).rotation.x = Math.PI / 2;
  return g;
}

export type Maqueta = {
  elegir: (id: string) => void;
  /** dibuja las dos vistas en p (0 a 1) y t (segundos corridos) */
  dibujar: (publico: CanvasRenderingContext2D, afuera: CanvasRenderingContext2D, p: number, t: number) => void;
  cerrar: () => void;
};

const RELACION = 16 / 9;
const SUBE = V(0, 1, 0);

export function crearMaqueta(): Maqueta {
  const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1;

  const escena = new THREE.Scene();
  const cielo = new THREE.Color(0xc9e2d6);
  escena.background = cielo; escena.fog = new THREE.Fog(cielo, 26, 60);
  escena.add(new THREE.HemisphereLight(0xeaf6ff, 0x8a9a84, 1.75));
  const sol = new THREE.DirectionalLight(0xfff0d2, 3.1);
  sol.position.set(-13, 17, 15); sol.target.position.set(0, 0, 1); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 3; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 14, bottom: -14, near: 4, far: 50 });
  escena.add(sol, sol.target);

  const { mundo, auto, ruedas, vapor } = construir();
  escena.add(mundo);

  /* lo que sólo se ve desde afuera */
  const ayudas = new THREE.Group(); escena.add(ayudas);
  const cuerpo = filmadora(); ayudas.add(cuerpo);
  const cono = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false }));
  const bordes = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xfff3c4, transparent: true, opacity: 0.95, fog: false, toneMapped: false }));
  cono.frustumCulled = bordes.frustumCulled = false; bordes.renderOrder = 3; cono.renderOrder = 2;
  cono.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(15), 3)); cono.geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1]);
  bordes.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(48), 3));
  ayudas.add(cono, bordes);
  let riel: THREE.Mesh | null = null;
  const matRiel = new THREE.MeshBasicMaterial({ color: 0xf0542d, toneMapped: false, fog: false });

  const cam = new THREE.PerspectiveCamera(30, RELACION, 0.05, 120), ojo = new THREE.PerspectiveCamera(27, 2.6, 0.5, 140);
  let toma = TOMAS.acercar, id = "acercar";

  const ubicar = (c: THREE.PerspectiveCamera, q: Pose) => {
    c.position.copy(q.pos); c.up.copy(SUBE); c.lookAt(q.tgt); c.rotateZ(q.roll);
    if (c.fov !== q.fov) c.fov = q.fov;
    c.updateProjectionMatrix(); c.updateMatrixWorld();
  };
  const ambiente = (p: number, t: number) => {
    auto.visible = id === "fija" || id === "alejar" || id === "mano";
    if (id === "fija") auto.position.x = mez(-9.5, 9.5, p); else auto.position.x = id === "mano" ? 7 : -8.6;
    ruedas.forEach((x) => (x.rotation.z = -auto.position.x / 0.29));
    vapor.forEach((s, i) => {
      const k = (t * 0.28 + i / 6) % 1;
      s.position.set(TAZA.x + Math.sin(t * 1.3 + i * 2) * 0.05 * (0.4 + k), 1.2 + k * 0.62, TAZA.z);
      s.scale.setScalar(0.12 + k * 0.26); s.material.opacity = Math.sin(k * Math.PI) * 0.55;
    });
  };
  const conoDe = (q: Pose) => {
    ubicar(cam, q);
    const d = Math.min(q.pos.distanceTo(q.tgt), 11), h = Math.tan((q.fov * Math.PI) / 360) * d, w = h * RELACION;
    const pts = [V(0, 0, -0.4), V(-w, h, -d), V(w, h, -d), V(w, -h, -d), V(-w, -h, -d)].map((v) => cam.localToWorld(v));
    const a = cono.geometry.getAttribute("position") as THREE.BufferAttribute, b = bordes.geometry.getAttribute("position") as THREE.BufferAttribute;
    pts.forEach((v, i) => a.setXYZ(i, v.x, v.y, v.z));
    [0, 1, 0, 2, 0, 3, 0, 4, 1, 2, 2, 3, 3, 4, 4, 1].forEach((n, i) => b.setXYZ(i, pts[n].x, pts[n].y, pts[n].z));
    a.needsUpdate = b.needsUpdate = true;
    cuerpo.position.copy(cam.position); cuerpo.quaternion.copy(cam.quaternion);
  };
  const tamano = (w: number, h: number) => { const s = r.getSize(new THREE.Vector2()); if (s.x !== w || s.y !== h) r.setSize(w, h, false); };

  const elegir = (nuevo: string) => {
    id = TOMAS[nuevo] ? nuevo : "acercar"; toma = TOMAS[id];
    cuerpo.scale.setScalar(toma.cuerpo ?? 1);
    if (riel) { ayudas.remove(riel); riel.geometry.dispose(); riel = null; }
    const pts = Array.from({ length: 41 }, (_, i) => toma.pose(i / 40, (i / 40) * toma.dur).pos);
    const largo = pts.reduce((s, v, i) => s + (i ? v.distanceTo(pts[i - 1]) : 0), 0);
    if (largo > 0.5) {
      const recta = id === "mano" ? [pts[0], pts[40]] : pts;
      riel = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(recta), 60, 0.07, 8), matRiel);
      ayudas.add(riel);
    }
    r.shadowMap.needsUpdate = true;
  };
  elegir("acercar");

  return {
    elegir,
    dibujar(publico, afuera, p, t) {
      ambiente(p, t);
      if (id === "fija") r.shadowMap.needsUpdate = true;
      const a = publico.canvas, b = afuera.canvas;
      /* un solo lienzo de WebGL del ancho común; cada vista se copia a la suya */
      ayudas.visible = false; vapor.forEach((s) => (s.visible = true));
      tamano(a.width, a.height);
      const pasadas = toma.veloz?.(p) ? 18 : 1;
      for (let i = 0; i < pasadas; i++) {
        ubicar(cam, toma.pose(pasadas > 1 ? p + ((i / pasadas) * 0.015) / toma.dur : p, t));
        r.render(escena, cam);
        publico.globalAlpha = 1 / (i + 1);
        publico.drawImage(r.domElement, 0, 0);
      }
      publico.globalAlpha = 1;

      conoDe(toma.pose(p, t));
      ayudas.visible = true;
      const o = toma.afuera;
      ojo.position.set(...o.pos); ojo.lookAt(...o.tgt); ojo.fov = o.fov; ojo.aspect = b.width / b.height; ojo.updateProjectionMatrix();
      tamano(b.width, b.height);
      r.render(escena, ojo);
      afuera.drawImage(r.domElement, 0, 0);
    },
    cerrar() {
      escena.traverse((x) => {
        const m = x as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of [m.material ?? []].flat() as THREE.MeshStandardMaterial[]) { mat.map?.dispose(); mat.dispose(); }
      });
      r.dispose(); r.forceContextLoss();
    },
  };
}
