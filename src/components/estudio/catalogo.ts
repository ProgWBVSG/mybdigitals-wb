import datos from "./catalogo.json";
import type { NombreIcono } from "./Iconos";

/* La biblioteca: 86 estilos, cada uno con una explicación propia. El dibujo de cada uno vive en public/estudio/estilos/<id>.js.
   Para sumar uno: agregarlo en catalogo.json y crear su archivo. */

export type Paso = { texto: string; accion: string };

export type Estilo = {
  id: string;
  nombre: string;
  familia: string;
  pro: boolean;
  /* la pregunta que contesta y los tres pasos con los que la explica */
  titulo: string;
  pasos: Paso[];
  resumen: string;
  paraQue: string;
  paleta: string[];
  fuente: string;
  /* como las pide Google Fonts: "Rubik:wght@700" */
  fuentes: string[];
  climas: string[];
  colores: string[];
  rubros: string[];
  textura?: string;
  movimiento?: string[];
  /* cómo se ve ese mundo (va al prompt) */
  dibujo?: string;
  /* segundo que mejor lo muestra quieto */
  pose?: number;
};

export const ESTILOS = datos as Estilo[];

export type Familia = { id: string; nombre: string; icono: NombreIcono };

export const FAMILIAS: Familia[] = [
  { id: "explicar", nombre: "Para explicar", icono: "foco" },
  { id: "volumen", nombre: "Volumen", icono: "cubo" },
  { id: "papel", nombre: "Papel y manualidades", icono: "tijera" },
  { id: "luz", nombre: "Luz y cámara", icono: "camara" },
  { id: "a-mano", nombre: "A mano", icono: "lapiz" },
  { id: "pintura", nombre: "Pintura", icono: "pincel" },
  { id: "impresion", nombre: "Impresión", icono: "rodillo" },
  { id: "ilustracion", nombre: "Ilustración", icono: "libro" },
  { id: "arte", nombre: "Movimientos de arte", icono: "formas" },
  { id: "retro", nombre: "Digital retro", icono: "joystick" },
  { id: "pantallas", nombre: "Pantallas y neón", icono: "monitor" },
  { id: "datos", nombre: "Datos", icono: "barras" },
  { id: "patrones", nombre: "Letras y patrones", icono: "titulo" },
  { id: "espacio", nombre: "Espacio y psicodelia", icono: "planeta" },
];
