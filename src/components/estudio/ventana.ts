/* La ventana de un video vive en la dirección (?ver=id): se puede compartir y "atrás" la cierra.
   Es "ver" y no "estilo" porque /estudio/taller ya usa ?estilo= para elegir con cuál se edita. */

export const PARAM = "ver";
/* las ediciones usan otro nombre porque algunas se llaman igual que un estilo */
export const PARAM_EDICION = "edicion";
const MARCA = "estudioVentana";

/* Siempre un objeto nuevo: si se le pasa history.state, Next lo toma como un cambio propio y no actualiza useSearchParams. */
const estado = (abierta: boolean) => ({ [MARCA]: abierta });

/** Cambia la dirección en el lugar, sin sumar un paso al historial ni perder si la ventana está abierta. */
export function guardarDireccion(cambiar: (u: URL) => void) {
  const u = new URL(window.location.href);
  cambiar(u);
  window.history.replaceState(estado(!!window.history.state?.[MARCA]), "", u);
}

export function abrirVideo(id: string, param = PARAM) {
  const u = new URL(window.location.href);
  const yaAbierta = u.searchParams.has(param);
  u.searchParams.set(param, id);
  if (yaAbierta) window.history.replaceState(estado(!!window.history.state?.[MARCA]), "", u);
  else window.history.pushState(estado(true), "", u);
}

export function cerrarVideo(param = PARAM) {
  if (window.history.state?.[MARCA]) {
    window.history.back();
    return;
  }
  const u = new URL(window.location.href);
  u.searchParams.delete(param);
  window.history.replaceState(estado(false), "", u);
}
