import { ESTILOS, FAMILIAS, type Estilo } from "./catalogo";
import type { Config, Escena } from "./motor";

/* Un video por estilo: su explicación completa. No hay archivos de video: el motor los dibuja en el momento,
   así aceptan otra frase, otro color y otro formato. */
export type Video = { id: string; titulo: string; estilo: Estilo; escenas: Escena[] };

const DURACIONES = [3.8, 3.8, 4.2];

/* Orden del muro: cada vuelta toma uno de cada familia, así no quedan dos parecidos juntos. */
const PRIMEROS = ["polygon", "neon", "plano", "psicodelia", "ola", "suave3d", "subte", "comic", "cartulina"];
const enRonda = (): Estilo[] => {
  const filas = FAMILIAS.map((f) => ESTILOS.filter((e) => e.familia === f.nombre && !PRIMEROS.includes(e.id)));
  const mezcla: Estilo[] = [];
  for (let i = 0; filas.some((f) => i < f.length); i++) filas.forEach((f) => f[i] && mezcla.push(f[i]));
  return [...PRIMEROS.map((id) => ESTILOS.find((e) => e.id === id)!), ...mezcla];
};

export const VIDEOS: Video[] = enRonda().map((estilo) => ({
  id: estilo.id,
  titulo: estilo.nombre,
  estilo,
  escenas: [{ rol: "Título", texto: estilo.titulo, dur: 2.4 }, ...estilo.pasos.map((p, i) => ({ rol: `Paso ${i + 1}`, texto: p.texto, dur: DURACIONES[i] }))],
}));

export const buscarVideo = (id: string | null | undefined) => VIDEOS.find((v) => v.id === id);
export const familiaDe = (v: Video) => FAMILIAS.find((f) => f.nombre === v.estilo.familia)!;
export const segundos = (n: number) => `${Math.round(n)} s`;
export const duracionDe = (escenas: Escena[]) => segundos(escenas.reduce((a, s) => a + s.dur, 0));

export type Marca = { frase: string; acento: string };

/** El video tal cual, o con la frase y el color de la persona. */
export function configVideo(v: Video, { frase, acento }: Marca = { frase: "", acento: "" }): Config {
  const e = v.estilo;
  return {
    muestra: true,
    estilo: e.id,
    camara: "fija",
    fuente: e.fuente,
    paleta: acento ? e.paleta.map((c, i) => (i === 2 ? acento : c)) : e.paleta,
    escenas: frase ? [{ ...v.escenas[0], texto: frase }, ...v.escenas.slice(1)] : v.escenas,
    ...(acento && { acento }),
  };
}

/** Segundo que se muestra quieto en el muro: con frase propia, el del título, que es donde se lee grande. */
export const poseDe = (v: Video, frase = "") => (frase ? 1.9 : (v.estilo.pose ?? 9.2));
