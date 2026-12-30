import type { Edicion } from "./ediciones";
import { cargarFuentes, script } from "./motor";

export type Toma = { dur: number; w: number; h: number; apoyo: number };

export type MotorEdicion = {
  anda(): boolean;
  /* crudo = la toma como salió de la cámara, para comparar */
  pintar(ctx: CanvasRenderingContext2D, id: string, video: HTMLVideoElement, toma: Toma, t: number, op: { frase?: string; acento?: string }, crudo?: boolean): boolean;
};

declare global {
  interface Window {
    MybEdicion?: MotorEdicion;
  }
}

const BASE = "/estudio/ediciones/";
let carga: Promise<Record<string, Toma>> | null = null;

const cargar = () => {
  carga ??= Promise.all([
    script(`${BASE}motor.js`).then(() => Promise.all(["letras", "objetos", "pantallas"].map((a) => script(`${BASE}${a}.js`)))),
    fetch(`${BASE}tomas.json`).then((r) => r.json()),
  ])
    .then(([, tomas]) => tomas)
    .catch((e) => {
      carga = null;
      throw e;
    });
  return carga;
};

export const afiche = (id: string) => `${BASE}${id}.webp`;

/** El motor, las letras y la toma de una edición. Las letras se esperan como mucho 4 segundos. */
export async function cargarEdicion(e: Edicion): Promise<{ motor: MotorEdicion; toma: Toma; src: string }> {
  const [tomas] = await Promise.all([cargar(), Promise.race([cargarFuentes(e.fuentes), new Promise((ok) => setTimeout(ok, 4000))])]);
  const motor = window.MybEdicion!;
  if (!motor.anda()) throw new Error("Este navegador no puede mostrar la edición en movimiento. Probá con la aceleración gráfica activada.");
  return { motor, toma: tomas[e.id], src: `${BASE}${e.id}.mp4` };
}
