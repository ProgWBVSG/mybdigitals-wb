"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { buscar, coincide, entender, palabras } from "./buscar";
import { FAMILIAS } from "./catalogo";
import { FORMATOS } from "./datos";
import { useGuardados } from "./guardados";
import { CLIMAS, COLORES, RUBROS } from "./rubros";
import { guardarDireccion } from "./ventana";
import { VIDEOS, type Video } from "./videos";

/* Todo lo que la persona eligió vive en la dirección: se comparte con un link y vuelve igual al recargar. */
export const LARGO_FRASE = 60;
export const VISTAS = ["16x9", "9x16", "1x1"].map((id) => FORMATOS.find((f) => f.id === id)!);

export function usePedido() {
  const p = useSearchParams();
  const acento = p.get("acento") ?? "";
  return {
    q: p.get("q") ?? "",
    rubro: RUBROS.find((r) => r.id === p.get("rubro")),
    familia: FAMILIAS.find((f) => f.id === p.get("familia")),
    frase: (p.get("frase") ?? "").slice(0, LARGO_FRASE),
    acento: /^[0-9a-f]{6}$/i.test(acento) ? `#${acento}` : "",
    clima: CLIMAS.find((c) => c.id === p.get("clima")),
    color: COLORES.find((c) => c.id === p.get("color")),
    gratis: p.get("plan") === "gratis",
    guardados: p.get("guardados") === "1",
    formato: VISTAS.find((f) => f.id === p.get("formato")) ?? VISTAS[0],
  };
}

export function cambiarPedido(cambios: Record<string, string | null>) {
  guardarDireccion((u) => {
    for (const [k, v] of Object.entries(cambios)) {
      if (v) u.searchParams.set(k, v);
      else u.searchParams.delete(k);
    }
  });
}

/** Un link que conserva lo propio de la persona (frase, color y formato) y cambia lo demás. */
export function useIr() {
  const { frase, acento, formato } = usePedido();
  return (ruta: string, extra: Record<string, string> = {}) => {
    const q = new URLSearchParams(extra);
    if (frase) q.set("frase", frase);
    if (acento) q.set("acento", acento.slice(1));
    if (formato !== VISTAS[0]) q.set("formato", formato.id);
    const s = q.toString();
    return s ? `${ruta}?${s}` : ruta;
  };
}

/* Búsqueda: un rubro nombrado filtra, y el resto de la frase ordena los estilos. */
function porBusqueda(lista: Video[], q: string): Video[] {
  const { tokens, plan, rubros } = entender(q);
  let base = plan ? lista.filter((v) => v.estilo.pro === (plan === "pro")) : lista;
  if (!tokens.length) return base;
  const { lista: estilos, parecidos } = buscar(q, "Estilos");
  const puntos = new Map(estilos.map((e) => [e.estilo!.id, e.puntos]));
  if (rubros.length) base = base.filter((v) => puntos.has(v.id) || rubros.some((r) => v.estilo.rubros.includes(r.id)));
  else
    base = base.filter((v) => {
      const suyas = palabras(`${v.titulo} ${v.estilo.titulo}`);
      return (!parecidos && puntos.has(v.id)) || tokens.every((t) => suyas.some((w) => coincide(t, w) >= 0.55));
    });
  return [...base].sort((a, b) => (puntos.get(b.id) ?? 0) - (puntos.get(a.id) ?? 0));
}

/** Los videos que se están viendo, en su orden. La ventana lo usa para pasar al siguiente. */
export function useMuro() {
  const p = usePedido();
  const { q, rubro, familia, clima, color, gratis, guardados: ver } = p;
  const guardados = useGuardados();
  const ids = guardados.lista.join();
  const lista = useMemo(() => {
    const suyos = ids.split(",");
    const base = VIDEOS.filter(
      (v) =>
        (!rubro || v.estilo.rubros.includes(rubro.id)) &&
        (!familia || v.estilo.familia === familia.nombre) &&
        (!clima || v.estilo.climas.includes(clima.id)) &&
        (!color || v.estilo.colores.includes(color.id)) &&
        (!gratis || !v.estilo.pro) &&
        (!ver || suyos.includes(v.id)),
    );
    return q.trim() ? porBusqueda(base, q) : base;
  }, [q, rubro, familia, clima, color, gratis, ver, ids]);
  return { ...p, lista, filtros: [clima, color, gratis].filter(Boolean).length };
}
