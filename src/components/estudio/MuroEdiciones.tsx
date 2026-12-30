"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { buscar } from "./buscar";
import { EDICIONES, REFERENCIAS, USOS } from "./ediciones";
import { cambiarPedido, usePedido } from "./pedido";
import { TarjetaEdicion } from "./TarjetaEdicion";

/** Las ediciones que se están viendo, en su orden. La ventana lo usa para pasar a la siguiente. */
export function useEdiciones() {
  const { q } = usePedido();
  const pedido = useSearchParams().get("uso");
  const uso = USOS.find((u) => u.id === pedido);
  const lista = useMemo(() => {
    const base = EDICIONES.filter((e) => !uso || e.usos.includes(uso.id));
    if (!q.trim()) return base;
    const orden = buscar(q, "Ediciones").lista.map((i) => i.clave.slice(2));
    return base.filter((e) => orden.includes(e.id)).sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  }, [q, uso]);
  return { lista, uso, q };
}

export function MuroEdiciones() {
  const { lista, uso, q } = useEdiciones();

  return (
    <>
      <div className="submarco solo-titulo">
        <p role="status">{lista.length === 1 ? "1 edición" : `${lista.length} ediciones`}</p>
        <h1>{q ? `“${q}”` : "Ediciones para videos hablados"}</h1>
      </div>
      <div className="segmentos usos" role="group" aria-label="Para qué la querés">
        <button type="button" aria-pressed={!uso} onClick={() => cambiarPedido({ uso: null })}>
          Todas
        </button>
        {USOS.map((u) => (
          <button key={u.id} type="button" aria-pressed={uso?.id === u.id} onClick={() => cambiarPedido({ uso: uso?.id === u.id ? null : u.id })}>
            {u.nombre}
          </button>
        ))}
      </div>

      {lista.length > 0 ? (
        <ul className="muro" data-formato="9x16">
          {lista.map((e) => (
            <TarjetaEdicion key={e.id} e={e} />
          ))}
        </ul>
      ) : (
        <div className="vacio">
          <p>No hay ediciones para “{q}”. Probá con “subtítulos”, “podcast” o “lista”.</p>
          <button type="button" className="btn" onClick={() => cambiarPedido({ q: null, uso: null })}>
            Ver todas
          </button>
        </div>
      )}

      <details className="guia-fuentes pie-ediciones">
        <summary>De dónde sale cada una</summary>
        <p>Los nombres de creadores señalan un estilo conocido. Ninguno participa ni tiene relación con esta página. Las personas de las muestras son de videos de Mixkit y no dijeron estas frases.</p>
        <ul>
          {REFERENCIAS.map(([nombre, url, dice]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer">
                {nombre}
              </a>
              . {dice}
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
