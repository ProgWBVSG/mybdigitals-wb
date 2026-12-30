import { ESTILOS } from "./catalogo";
import { CAMARAS, DIBUJOS, ESTILOS_LIBRES, FUENTES_URL, LUCES, type EstiloLibre, type Formato } from "./datos";

export type Escena = { rol: string; texto: string; dur: number; dibujo?: string };

export type Config = {
  /* true = la explicación propia del estilo (escena 0 es el título); si no, escenas libres con dibujos */
  muestra?: boolean;
  estilo: string;
  camara: string;
  fuente: string;
  paleta: string[];
  escenas: Escena[];
  /* rótulo fijo arriba a la izquierda en las escenas ilustradas */
  titulo?: string;
  /* color de la persona: reemplaza al principal del estilo */
  acento?: string;
};

type Motor = {
  render: (ctx: CanvasRenderingContext2D, cfg: Config, t: number) => void;
  duracion: (cfg: Config) => number;
  tiene: (estilo: string) => boolean;
  luz: (ctx: CanvasRenderingContext2D, o: { tipo: string; angulo: number }) => void;
  grabar: (cfg: Config, w: number, h: number, avisar?: (k: number) => void) => Promise<{ blob: Blob; ext: string }>;
};

declare global {
  interface Window {
    MybMotor?: Motor;
  }
}

const ARCHIVOS = ["/estudio/motor.js", "/estudio/kit.js"];
const archivoDe = (id: string) => `/estudio/estilos/${id}.js`;
export const fuentesURL = (fuentes: string[]) => `https://fonts.googleapis.com/css2?${fuentes.map((f) => `family=${f.replace(/ /g, "+")}`).join("&")}&display=swap`;
let carga: Promise<Motor> | null = null;

export const script = (src: string) =>
  new Promise<void>((ok, mal) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => ok();
    s.onerror = () => {
      s.remove();
      mal(new Error("No se pudo cargar el motor."));
    };
    document.head.appendChild(s);
  });

export function cargarMotor(): Promise<Motor> {
  carga ??= ARCHIVOS.reduce((antes, a) => antes.then(() => script(a)), Promise.resolve())
    .then(() => window.MybMotor!)
    .catch((e) => {
      carga = null;
      throw e;
    });
  return carga;
}

/* Letras del estilo: se esperan antes de dibujar, porque quedan pegadas en las capas fijas. Si no llegan en 4 s, se sigue. */
export async function cargarFuentes(fuentes: string[]) {
  const href = fuentesURL(fuentes);
  if (!document.querySelector(`link[href="${CSS.escape(href)}"]`))
    await new Promise<void>((ok) => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = href;
      l.onload = l.onerror = () => ok();
      document.head.append(l);
    });
  const familias = fuentes.map((f) => f.split(":")[0]);
  const caras = [...document.fonts].filter((f) => familias.includes(f.family.replace(/["']/g, "")));
  await Promise.all(caras.filter((f) => /U\+0-|U\+0000|U\+0?100/i.test(f.unicodeRange)).map((f) => f.load().catch(() => null)));
}

const estilos = new Map<string, Promise<void>>();

/** El motor con lo que necesita esta configuración: el archivo del estilo y sus letras. */
export async function cargarPara(cfg: Config): Promise<Motor> {
  const motor = await cargarMotor();
  if (!cfg.muestra) return motor;
  const id = cfg.estilo;
  if (!estilos.has(id)) {
    const fuentes = ESTILOS.find((e) => e.id === id)?.fuentes ?? [];
    const espera = new Promise<void>((ok) => setTimeout(ok, 4000));
    estilos.set(id, Promise.all([script(archivoDe(id)), Promise.race([cargarFuentes(fuentes), espera])]).then(() => {}));
    estilos.get(id)!.catch(() => estilos.delete(id));
  }
  await estilos.get(id);
  return motor;
}

export const buscarLibre = (id: string): EstiloLibre => ESTILOS_LIBRES.find((e) => e.id === id) ?? ESTILOS_LIBRES[0];

export function configDe(estilo: EstiloLibre, escenas: Escena[], extra: Partial<Config> = {}): Config {
  return { estilo: estilo.id, camara: estilo.camara, fuente: estilo.fuente, paleta: estilo.paleta, escenas, ...extra };
}

export const TITULO_DEMO = "¿Cómo se hace la miel?";

export const DEMO: Escena[] = [
  { rol: "La flor", dibujo: "flor", texto: "La abeja saca néctar de la flor", dur: 3.8 },
  { rol: "La colmena", dibujo: "colmena", texto: "En la colmena se lo pasa a otra", dur: 3.6 },
  { rol: "El panal", dibujo: "panal", texto: "Baten las alas hasta que espesa", dur: 3.8 },
  { rol: "El frasco", dibujo: "frasco", texto: "Y termina en tu tostada", dur: 3.8 },
];

export const DEMO_TEXTO: Escena[] = [
  { rol: "Gancho", texto: "Tu idea se mueve", dur: 2.6, dibujo: "texto" },
  { rol: "Desarrollo", texto: "Elegís estilo, cámara y guion", dur: 2.8, dibujo: "texto" },
  { rol: "Cierre", texto: "Y sale el video", dur: 2.4, dibujo: "texto" },
];

const TAREA = "Crear un video animado en un solo archivo HTML con canvas, sin librerías externas, que se pueda grabar cuadro por cuadro.";
const REGLAS = [
  "El texto se lee completo en un celular: nada por debajo del 4% del alto.",
  "La animación depende solo del tiempo t, para que cada cuadro sea repetible.",
  "No agregar textos, cifras ni logos que no estén en las escenas.",
];

function promptMuestra(cfg: Config, formato: Formato): string {
  const e = ESTILOS.find((x) => x.id === cfg.estilo) ?? ESTILOS[0];
  let inicio = 0;
  return JSON.stringify(
    {
      tarea: TAREA,
      formato: { ancho: formato.ancho, alto: formato.alto, fps: 30, margenes: formato.margen },
      estilo: {
        nombre: e.nombre,
        descripcion: e.dibujo ?? e.resumen,
        textura: e.textura,
        movimiento: e.movimiento,
        paleta: { fondo: cfg.paleta[0], tinta: cfg.paleta[1], acento: cfg.paleta[2], apoyo: cfg.paleta[3] },
        tipografias: e.fuentes.map((f) => f.split(":")[0]),
      },
      explicacion: cfg.escenas[0].texto,
      escenas: cfg.escenas.map((s, i) => {
        const desde = inicio;
        inicio = Math.round((inicio + s.dur) * 10) / 10;
        return { desde_s: desde, hasta_s: inicio, texto_en_pantalla: s.texto, se_ve: i ? e.pasos[i - 1]?.accion : "El título, escrito con el material del estilo, y el mundo donde va a pasar todo" };
      }),
      reglas: [
        "Es una sola escena que evoluciona de un paso al otro. Las transiciones usan el lenguaje del estilo.",
        "La explicación se entiende mirando, sin leer: el dibujo muestra la causa y el efecto.",
        "El título y las leyendas se escriben como lo haría ese material, no con carteles genéricos.",
        ...REGLAS,
      ],
      entrega: "Un archivo HTML con botón de reproducir y de grabar.",
    },
    null,
    2,
  );
}

/** Prompt en JSON para pegar en un asistente de código. */
export function promptJSON(cfg: Config, formato: Formato): string {
  if (cfg.muestra) return promptMuestra(cfg, formato);
  const e = buscarLibre(cfg.estilo);
  const camara = CAMARAS.find((c) => c.id === cfg.camara) ?? CAMARAS[0];
  const luz = LUCES.find((l) => l.id === e.luz);
  let inicio = 0;
  const conDibujos = cfg.escenas.some((s) => s.dibujo && s.dibujo !== "texto");
  const conMiel = cfg.escenas.some((s) => DIBUJOS.find((d) => d.id === s.dibujo)?.miel);
  return JSON.stringify(
    {
      tarea: TAREA,
      formato: { ancho: formato.ancho, alto: formato.alto, fps: 30, margenes: formato.margen },
      estilo: {
        nombre: e.nombre,
        descripcion: e.resumen,
        paleta: { fondo: cfg.paleta[0], tinta: cfg.paleta[1], acento: cfg.paleta[2], apoyo: cfg.paleta[3] },
        tipografia: cfg.fuente,
        textura: e.textura,
        luz: luz?.prompt,
        ...(conDibujos ? { dibujo: e.dibujo } : { movimiento: e.movimiento }),
      },
      ...(conMiel && {
        titulo_fijo: cfg.titulo,
        personajes: ["Abejas redondas con ojos grandes, dibujadas en el lenguaje del estilo", "Una flor, la colmena, el panal y un frasco de miel"],
      }),
      camara: { nombre: camara.nombre, comportamiento: camara.que },
      escenas: cfg.escenas.map((s) => {
        const desde = inicio;
        inicio = Math.round((inicio + s.dur) * 10) / 10;
        const dibujo = DIBUJOS.find((d) => d.id === s.dibujo && d.id !== "texto");
        return { rol: s.rol, desde_s: desde, hasta_s: inicio, accion: dibujo?.accion, texto_en_pantalla: s.texto };
      }),
      reglas: [...REGLAS, "Usar únicamente los colores de la paleta."],
      entrega: "Un archivo HTML con botón de reproducir y de grabar.",
    },
    null,
    2,
  );
}

export function bajar(nombre: string, blob: Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Motor descargable: un HTML que funciona solo, con la escena adentro y editable. */
export async function motorHTML(cfg: Config, formato: Formato): Promise<string> {
  const estilo = cfg.muestra ? ESTILOS.find((e) => e.id === cfg.estilo) : undefined;
  const fuentes = await Promise.all(
    [...ARCHIVOS, ...(estilo ? [archivoDe(estilo.id)] : [])].map(async (ruta) => {
      const res = await fetch(ruta);
      if (!res.ok) throw new Error("No se pudo leer el motor.");
      return res.text();
    }),
  );
  const fuente = fuentes.join("\n");
  const json = JSON.stringify(cfg, null, 2).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Motor ${estilo?.nombre ?? buscarLibre(cfg.estilo).nombre}</title>
<link rel="stylesheet" href="${estilo ? fuentesURL(estilo.fuentes) : FUENTES_URL}">
<style>body{margin:0;background:#141416;color:#eee;font:14px/1.4 system-ui;display:flex;flex-wrap:wrap;gap:16px;padding:16px}
canvas{height:min(88vh,160vw);max-width:100%;object-fit:contain;background:#000}section{flex:1;min-width:280px}
textarea{width:100%;height:60vh;background:#0d0d0f;color:#eee;border:1px solid #333;padding:10px;font:12px monospace;box-sizing:border-box}
button{padding:10px 16px;margin:0 8px 8px 0;border:0;border-radius:4px;background:#0f3b2d;color:#fff;font-weight:700;cursor:pointer}</style></head>
<body><canvas id="c" width="${formato.ancho}" height="${formato.alto}"></canvas>
<section><button id="aplicar">Aplicar cambios</button><button id="grabar">Grabar video</button><span id="estado" role="status"></span>
<textarea id="cfg" spellcheck="false">${json}</textarea></section>
<script>
${fuente}
</script>
<script>
var ctx=document.getElementById("c").getContext("2d"),area=document.getElementById("cfg"),estado=document.getElementById("estado");
var cfg=JSON.parse(area.value),t0=performance.now();
function cuadro(a){MybMotor.render(ctx,cfg,(a-t0)/1000);requestAnimationFrame(cuadro)}
/* primero las letras: quedan pegadas en las capas fijas */
Promise.race([Promise.all([].map.call(Array.from(document.fonts),function(f){return f.load().catch(function(){})})),new Promise(function(ok){setTimeout(ok,4000)})]).then(function(){t0=performance.now();requestAnimationFrame(cuadro)});
document.getElementById("aplicar").onclick=function(){try{cfg=JSON.parse(area.value);t0=performance.now();estado.textContent=""}catch(e){estado.textContent="El JSON tiene un error: "+e.message}};
document.getElementById("grabar").onclick=function(){estado.textContent="Grabando...";
MybMotor.grabar(cfg,${formato.ancho},${formato.alto}).then(function(r){var a=document.createElement("a");a.href=URL.createObjectURL(r.blob);a.download="video."+r.ext;a.click();estado.textContent="Video descargado"}).catch(function(e){estado.textContent=e.message})};
</script></body></html>`;
}
