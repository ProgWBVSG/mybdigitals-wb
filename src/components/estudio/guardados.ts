"use client";

import { useSyncExternalStore } from "react";

/* Videos guardados: quedan en este navegador, sin cuenta. */
const CLAVE = "estudio-videos";
const AVISO = "estudio-lista";

const mirar = (avisar: () => void) => {
  window.addEventListener(AVISO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(AVISO, avisar);
    window.removeEventListener("storage", avisar);
  };
};
const leer = () => localStorage.getItem(CLAVE) ?? "";
const separar = (s: string) => (s ? s.split(",") : []);

export function useGuardados() {
  const lista = separar(useSyncExternalStore(mirar, leer, () => ""));
  return {
    lista,
    tiene: (id: string) => lista.includes(id),
    alternar: (id: string) => {
      const ahora = separar(leer());
      localStorage.setItem(CLAVE, (ahora.includes(id) ? ahora.filter((x) => x !== id) : [...ahora, id]).join(","));
      window.dispatchEvent(new Event(AVISO));
    },
  };
}
