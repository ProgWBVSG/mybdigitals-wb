"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { buscar } from "./buscar";
import { Icono } from "./Iconos";
import { cambiarPedido, useMuro } from "./pedido";
import { CLIMAS, COLORES } from "./rubros";
import { EDICIONES } from "./ediciones";
import { useGuardados } from "./guardados";
import { Tarjeta } from "./Tarjeta";
import { claveEdicion, TarjetaEdicion } from "./TarjetaEdicion";

const TODO = { q: null, rubro: null, familia: null, clima: null, color: null, plan: null, guardados: null };

function Filtros() {
  const { clima, color, gratis, filtros } = useMuro();
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const cerrar = (ev: Event) => {
      const d = ref.current;
      if (!d?.open) return;
      if (ev instanceof KeyboardEvent ? ev.key === "Escape" : !d.contains(ev.target as Node)) d.open = false;
    };
    document.addEventListener("pointerdown", cerrar);
    document.addEventListener("keydown", cerrar);
    return () => {
      document.removeEventListener("pointerdown", cerrar);
      document.removeEventListener("keydown", cerrar);
    };
  }, []);

  return (
    <details className="filtros" ref={ref}>
      <summary>
        <Icono n="filtro" /> Filtrar{filtros > 0 && ` (${filtros})`}
      </summary>
      <div className="filtros-panel">
        <h3>Clima</h3>
        <div className="opciones-filtro">
          {CLIMAS.map((c) => (
            <button key={c.id} type="button" aria-pressed={clima?.id === c.id} onClick={() => cambiarPedido({ clima: clima?.id === c.id ? null : c.id })}>
              {c.nombre}
            </button>
          ))}
        </div>
        <h3>Color que manda</h3>
        <div className="opciones-filtro">
          {COLORES.map((c) => (
            <button key={c.id} type="button" aria-pressed={color?.id === c.id} onClick={() => cambiarPedido({ color: color?.id === c.id ? null : c.id })}>
              <i style={{ background: c.hex }} aria-hidden="true" />
              {c.nombre}
            </button>
          ))}
        </div>
        <label>
          <input type="checkbox" checked={gratis} onChange={(ev) => cambiarPedido({ plan: ev.target.checked ? "gratis" : null })} />
          Solo gratis
        </label>
        {filtros > 0 && (
          <button type="button" className="enlace" onClick={() => cambiarPedido({ clima: null, color: null, plan: null })}>
            Sacar los filtros
          </button>
        )}
      </div>
    </details>
  );
}

export function Muro() {
  const { lista, q, rubro, familia, guardados, formato, clima, color, gratis } = useMuro();
  const titulo = q ? `“${q}”` : guardados ? "Guardados" : (familia?.nombre ?? (rubro ? `Para ${rubro.nombre.toLowerCase()}` : "Todos los estilos"));
  const guias = q ? buscar(q).lista.filter((i) => i.grupo !== "Estilos" && i.puntos >= 4).slice(0, 4) : [];
  const { tiene } = useGuardados();
  const ediciones = guardados && !q && !clima && !color && !gratis ? EDICIONES.filter((e) => tiene(claveEdicion(e.id))) : [];
  const vacioDeGuardados = guardados && !lista.length && !q && !clima && !color && !gratis;

  return (
    <>
      <div className="submarco">
        <p role="status">{lista.length === 1 ? "1 estilo" : `${lista.length} estilos`}
          {ediciones.length > 0 && ` y ${ediciones.length === 1 ? "1 edición" : `${ediciones.length} ediciones`}`}</p>
        <h1>{titulo}</h1>
        <Filtros />
      </div>

      {guias.length > 0 && (
        <p className="guias">
          También en las guías:{" "}
          {guias.map((g) => (
            <Link key={g.clave} href={g.href}>
              {g.nombre}
            </Link>
          ))}
        </p>
      )}

      {lista.length > 0 ? (
        <ul className="muro" data-formato={formato.id}>
          {lista.map((v) => (
            <Tarjeta key={v.id} video={v} />
          ))}
        </ul>
      ) : ediciones.length > 0 ? null : (
        <div className="vacio">
          <p>{vacioDeGuardados ? "Todavía no guardaste ninguno. Tocá el marcador de un estilo y lo encontrás acá." : q ? `No hay estilos para “${q}”. Probá con un rubro, un color o un clima.` : "Ningún estilo cumple todo eso junto."}</p>
          <div className="fila">
            <button type="button" className="btn" onClick={() => cambiarPedido(TODO)}>
              Ver todos los estilos
            </button>
            {q && (
              <button type="button" className="btn segundo" onClick={() => cambiarPedido({ ...TODO, frase: q.slice(0, 60) })}>
                Escribir “{q}” en los videos
              </button>
            )}
          </div>
        </div>
      )}

      {ediciones.length > 0 && (
        <ul className="muro" data-formato="9x16" aria-label="Ediciones guardadas">
          {ediciones.map((e) => (
            <TarjetaEdicion key={e.id} e={e} />
          ))}
        </ul>
      )}
    </>
  );
}
