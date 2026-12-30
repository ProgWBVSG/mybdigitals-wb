import { ESTILOS, type Estilo } from "./catalogo";
import { CAMARAS, GUIONES, LUCES, TIPOGRAFIAS } from "./datos";
import { EDICIONES, USOS } from "./ediciones";
import { CLIMAS, COLORES, RUBROS, type Rubro } from "./rubros";

/* Buscador del estudio: sin acentos, tolera errores de tipeo y entiende para qué lo querés
   ("algo para una barbería de noche" encuentra neón y cine negro). */

export type Grupo = "Estilos" | "Ediciones" | "Cámaras" | "Guiones" | "Tipografías" | "Luces" | "Páginas";
export const GRUPOS: Grupo[] = ["Estilos", "Ediciones", "Cámaras", "Guiones", "Tipografías", "Luces", "Páginas"];

export type Item = {
  clave: string;
  grupo: Grupo;
  nombre: string;
  detalle: string;
  href: string;
  estilo?: Estilo;
  pro?: boolean;
  /* texto por peso: [texto, peso] */
  campos: [string, number][];
};

export type Hallado = Item & { puntos: number; motivo?: string };

export const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export const palabras = (s: string) => plano(s).split(/[^a-z0-9%]+/).filter(Boolean);

const VACIAS = new Set(
  "a al algo alguno ante con como de del el en era es esta este hacer la las lo los mas me mi mis muy para por que quiero se sea ser sin sobre su sus tu tus un una uno unos unas y o video videos estilo estilos busco necesito tipo".split(" "),
);

/* Intenciones: palabras que la gente escribe → estilos que sirven, con el porqué. */
const INTENCIONES: { claves: string[]; estilos: string[]; motivo: string }[] = [
  { claves: ["noche", "bar", "boliche", "fiesta", "nocturno", "barberia", "tragos", "club"], estilos: ["neon", "noir", "ruta80", "pintar-luz", "vaporwave", "deco"], motivo: "de noche" },
  { claves: ["3d", "tresd", "volumen", "maqueta", "bloques", "render", "lowpoly", "facetado", "triangulos"], estilos: ["polygon", "voxel", "cartulina", "suave3d", "origami", "isometrico", "alambre"], motivo: "con volumen" },
  { claves: ["datos", "numeros", "estadistica", "porcentaje", "grafico", "metricas", "finanzas", "resultados"], estilos: ["grafico", "pictogramas", "crestas", "subte", "flujo", "vidrio"], motivo: "para datos" },
  { claves: ["explicar", "proceso", "paso", "pasos", "tutorial", "curso", "clase", "educacion", "enseñar", "aprender"], estilos: ["pizarra", "vector", "matematica", "plano", "tiza", "subte", "isometrico"], motivo: "para explicar" },
  { claves: ["chicos", "ninos", "infantil", "jardin", "juguete", "divertido", "familia", "cumple", "cumpleanos"], estilos: ["plastilina", "fieltro", "kawaii", "voxel", "diorama", "pixel"], motivo: "para chicos" },
  { claves: ["juego", "videojuego", "gamer", "gaming", "retro", "arcade"], estilos: ["pixel", "arcade", "portatil", "voxel", "ruta80", "ascii"], motivo: "gamer" },
  { claves: ["elegante", "lujo", "misterio", "drama", "suspenso", "cine", "serio", "abogado"], estilos: ["deco", "noir", "lanzamiento", "tarot", "sombras", "suizo"], motivo: "con presencia" },
  { claves: ["casamiento", "boda", "romantico", "delicado", "suave", "natural", "organico", "flores", "spa", "estetica"], estilos: ["acuarela", "botanica", "origami", "diorama", "marmolado", "tinta"], motivo: "suave y cálido" },
  { claves: ["humor", "accion", "energia", "deporte", "gimnasio", "gym", "oferta", "promo", "descuento"], estilos: ["comic", "manga", "cinetica", "memphis", "fanzine-punk", "constructivista"], motivo: "con energía" },
  { claves: ["vintage", "antiguo", "clasico", "editorial", "cartel", "afiche", "cerveza", "artesanal", "historia"], estilos: ["tipos-madera", "grabado", "diario", "gouache", "patente", "manuscrito"], motivo: "clásico" },
  { claves: ["cuento", "narrar", "relato", "leyenda", "origen"], estilos: ["sombras", "diorama", "ensayo", "manuscrito", "ola"], motivo: "para contar una historia" },
  { claves: ["marca", "producto", "startup", "tecnologia", "software", "lanzamiento", "moderno", "ia"], estilos: ["lanzamiento", "brillo", "vidrio", "suave3d", "suizo", "cromo"], motivo: "para marca o producto" },
  { claves: ["comida", "restaurante", "cafe", "cafeteria", "panaderia", "receta", "cocina"], estilos: ["plastilina", "grabado", "gouache", "acuarela", "serigrafia"], motivo: "para comida" },
  { claves: ["ingenieria", "arquitectura", "tecnico", "obra", "construccion", "mecanico"], estilos: ["plano", "patente", "isometrico", "termica", "topografico"], motivo: "técnico" },
  { claves: ["salud", "medico", "clinica", "cuerpo", "odontologo"], estilos: ["radiografia", "vector", "acuarela", "botanica"], motivo: "para salud" },
];

const PAGINAS: Item[] = [
  { clave: "p-taller", grupo: "Páginas", nombre: "Taller", detalle: "Armá tu video escena por escena", href: "/estudio/taller", campos: [["taller editor crear armar video escenas grabar exportar vertical reel tiktok horizontal cuadrado", 1]] },
  { clave: "p-planes", grupo: "Páginas", nombre: "Planes", detalle: "Gratis y Pro", href: "/estudio/planes", campos: [["planes precio pagar pro gratis cuanto sale limite", 1]] },
  { clave: "p-comunidad", grupo: "Páginas", nombre: "Comunidad", detalle: "Guías, pedidos de estilos y ayuda", href: "/estudio/comunidad", campos: [["comunidad foro ayuda guias pedir estilo preguntas", 1]] },
];

export const ITEMS: Item[] = [
  ...ESTILOS.map((e) => ({
    clave: "e-" + e.id,
    grupo: "Estilos" as const,
    nombre: e.nombre,
    detalle: `${e.familia} · ${e.pro ? "Pro" : "Gratis"}`,
    href: `/estudio?ver=${e.id}`,
    estilo: e,
    pro: e.pro,
    campos: [
      [e.nombre, 6],
      [e.familia, 3],
      [e.id, 3],
      [e.titulo, 4],
      [[...CLIMAS.filter((x) => e.climas.includes(x.id)), ...COLORES.filter((x) => e.colores.includes(x.id))].map((x) => x.nombre).join(" "), 3],
      [`${e.resumen} ${e.paraQue}`, 2],
      [`${e.pasos.map((p) => p.texto).join(" ")} ${e.textura ?? ""} ${e.fuentes.map((f) => f.split(":")[0]).join(" ")} ${e.pro ? "pro" : "gratis"}`, 1],
    ] as [string, number][],
  })),
  ...EDICIONES.map((e) => ({
    clave: "x-" + e.id,
    grupo: "Ediciones" as const,
    nombre: e.nombre,
    detalle: e.hace,
    href: "/estudio/ediciones?edicion=" + e.id,
    pro: e.pro,
    campos: [
      [e.nombre, 6],
      [e.claves, 4],
      ["edicion editar hablando reel", 2],
      [USOS.filter((u) => e.usos.includes(u.id)).map((u) => u.nombre).join(" "), 2],
      [`${e.hace} ${e.viene} ${e.sirve} ${e.elementos.join(" ")}`, 1],
    ] as [string, number][],
  })),
  ...CAMARAS.map((c) => ({ clave: "c-" + c.id, grupo: "Cámaras" as const, nombre: c.nombre, detalle: c.cuando, href: "/estudio/camara?camara=" + c.id, campos: [[c.nombre, 6], ["camara movimiento", 2], [`${c.que} ${c.cuando}`, 1]] as [string, number][] })),
  ...GUIONES.map((g) => ({ clave: "g-" + g.id, grupo: "Guiones" as const, nombre: g.nombre, detalle: g.sirve, href: "/estudio/guiones", campos: [[g.nombre, 6], ["guion estructura formato", 2], [`${g.sirve} ${g.pasos.map((p) => p.rol).join(" ")}`, 1]] as [string, number][] })),
  ...TIPOGRAFIAS.map((t) => ({ clave: "t-" + t.familia, grupo: "Tipografías" as const, nombre: t.familia, detalle: t.uso, href: "/estudio/tipografias", campos: [[t.familia, 6], ["tipografia fuente letra", 2], [`${t.uso} ${t.par}`, 1]] as [string, number][] })),
  ...LUCES.map((l) => ({ clave: "l-" + l.id, grupo: "Luces" as const, nombre: l.nombre, detalle: l.cuando, href: "/estudio/luces", campos: [[l.nombre, 6], ["luz luces sombra iluminacion", 2], [`${l.que} ${l.cuando}`, 1]] as [string, number][] })),
  ...PAGINAS,
];

/* Palabras de cada ítem, ya sin acentos, para no recalcular en cada tecla. */
const INDICE = new Map(ITEMS.map((i) => [i.clave, i.campos.map(([t, p]) => [palabras(t), p] as [string[], number])]));

function distancia(a: string, b: string, tope: number) {
  if (Math.abs(a.length - b.length) > tope) return tope + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const fila = [i];
    let menor = i;
    for (let j = 1; j <= b.length; j++) {
      fila[j] = Math.min(prev[j] + 1, fila[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      menor = Math.min(menor, fila[j]);
    }
    if (menor > tope) return tope + 1;
    prev = fila;
  }
  return prev[b.length];
}

/* Qué tan bien coincide una palabra buscada con una palabra del ítem (0 = nada). */
export function coincide(q: string, w: string) {
  if (w === q) return 1;
  if (w.startsWith(q)) return q.length >= 2 ? 0.85 : 0.4;
  if (q.length >= 4 && w.includes(q)) return 0.6;
  if (q.length >= 4) {
    const tope = q.length >= 7 ? 2 : 1;
    const d = distancia(q, w.slice(0, q.length + tope), tope);
    if (d <= tope) return 0.55 - d * 0.1;
  }
  return 0;
}

export function entender(consulta: string) {
  const todas = palabras(consulta);
  const todos = todas.filter((t) => !VACIAS.has(t));
  const plan = todos.includes("gratis") ? "gratis" : todos.includes("pro") ? "pro" : "";
  const tokens = todos.filter((t) => t !== "gratis" && t !== "pro");
  const intenciones = INTENCIONES.filter((i) => tokens.some((t) => (t.length >= 3 || t === "3d") && i.claves.some((c) => coincide(t, plano(c)) >= 0.85)));
  /* un rubro nombrado: exacto, o parecido si la palabra es larga ("barberia", "barveria") */
  const delRubro = (t: string, r: Rubro) => r.claves.split(" ").some((c) => c === t || (t.length >= 5 && coincide(t, c) >= 0.45));
  const rubros = RUBROS.filter((r) => tokens.some((t) => delRubro(t, r)));
  return { tokens, plan, intenciones, rubros, delRubro };
}

export function buscar(consulta: string, grupo: Grupo | "Todo" = "Todo"): { lista: Hallado[]; parecidos: boolean; intenciones: typeof INTENCIONES; rubros: Rubro[] } {
  const { tokens, plan, intenciones, rubros, delRubro } = entender(consulta);
  const motivoDe = (id: string) => intenciones.find((i) => i.estilos.includes(id))?.motivo ?? undefined;
  const base = ITEMS.filter((i) => (grupo === "Todo" || i.grupo === grupo) && (!plan || (plan === "pro") === i.pro));

  if (!tokens.length) return { lista: base.map((i) => ({ ...i, puntos: 0 })), parecidos: false, intenciones, rubros };

  const puntuar = (i: Item, todos: boolean) => {
    const campos = INDICE.get(i.clave)!;
    let total = 0;
    let faltan = 0;
    for (const t of tokens) {
      let mejor = 0;
      for (const [ws, peso] of campos) for (const w of ws) mejor = Math.max(mejor, coincide(t, w) * peso);
      if (i.estilo)
        for (const x of intenciones) {
          const k = x.estilos.indexOf(i.estilo.id);
          if (k >= 0 && x.claves.some((c) => coincide(t, plano(c)) >= 0.85)) mejor = Math.max(mejor, 5 - k * 0.5);
        }
      if (i.estilo)
        for (const r of rubros) {
          const k = i.estilo.rubros.indexOf(r.id);
          if (k >= 0 && delRubro(t, r)) mejor = Math.max(mejor, 5 - k * 0.5);
        }
      if (!mejor) faltan++;
      total += mejor;
    }
    if (todos && faltan) return 0;
    /* que el nombre empiece igual que la búsqueda pesa más */
    if (plano(i.nombre).startsWith(plano(consulta.trim()))) total += 4;
    return total * (faltan ? 0.5 : 1);
  };

  const ordenar = (todos: boolean) =>
    base
      .map((i) => ({ ...i, puntos: puntuar(i, todos), motivo: i.estilo ? motivoDe(i.estilo.id) : undefined }))
      .filter((i) => i.puntos > 0.3)
      .sort((a, b) => b.puntos - a.puntos);

  const exactos = ordenar(true);
  if (exactos.length) return { lista: exactos, parecidos: false, intenciones, rubros };
  return { lista: ordenar(false), parecidos: true, intenciones, rubros };
}
