"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Accion } from "./cuota";
import { DESTINOS, promptEdicion, type Edicion } from "./ediciones";
import { useGuardados } from "./guardados";
import { Icono } from "./Iconos";
import { afiche } from "./motorEdicion";
import { useIr, usePedido } from "./pedido";
import { Reproductor } from "./Reproductor";
import { abrirVideo, PARAM_EDICION } from "./ventana";

/* en la lista de guardados conviven con los estilos */
export const claveEdicion = (id: string) => `ed-${id}`;

/** Una edición del muro: quieta en su mejor cuadro, se reproduce al pasar el mouse o al tocar el botón. */
export function TarjetaEdicion({ e, fijo }: { e: Edicion; fijo?: boolean }) {
  const { frase, acento } = usePedido();
  const caja = useRef<HTMLDivElement>(null);
  const [cerca, setCerca] = useState(false);
  const [encima, setEncima] = useState(false);
  const [tocado, setTocado] = useState(false);
  const guardados = useGuardados();
  const ir = useIr();
  const activo = encima || tocado;
  const propia = !fijo && !!(frase || acento);
  const clave = claveEdicion(e.id);

  useEffect(() => {
    const io = new IntersectionObserver(([en]) => {
      setCerca(en.isIntersecting);
      if (!en.isIntersecting) setTocado(false);
    });
    if (caja.current) io.observe(caja.current);
    return () => io.disconnect();
  }, []);

  /* clic normal abre el visor; con Ctrl o la rueda del mouse abre la ficha en otra pestaña */
  const abrir = (ev: React.MouseEvent) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
    ev.preventDefault();
    setEncima(false);
    setTocado(false);
    abrirVideo(e.id, PARAM_EDICION);
  };
  const href = ir(`/estudio/ediciones/${e.id}`);

  return (
    <li className="tarjeta">
      <div className="tarjeta-vista" ref={caja} style={{ aspectRatio: "9 / 16", background: "#0b2b20" }} onPointerEnter={(ev) => ev.pointerType === "mouse" && setEncima(true)} onPointerLeave={() => setEncima(false)}>
        <Link href={href} onClick={abrir} scroll={false} tabIndex={-1} aria-hidden="true" prefetch={false}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={afiche(e.id)} alt="" loading="lazy" decoding="async" />
          {cerca && (propia || activo) && <Reproductor e={e} frase={fijo ? "" : frase} acento={fijo ? "" : acento} activo={activo} />}
        </Link>
        <button type="button" className="reproducir" aria-label={`${activo ? "Pausar" : "Reproducir"} ${e.nombre}`} onClick={() => setTocado(!tocado)}>
          <Icono n={activo ? "pausa" : "play"} size={14} />
        </button>
      </div>
      <div className="tarjeta-pie">
        <div>
          <h3>
            <Link href={href} onClick={abrir} scroll={false} prefetch={false}>
              {e.nombre}
            </Link>
            {e.pro && <span className="marca-pro">Pro</span>}
          </h3>
          <p className="dos-renglones">{e.hace}</p>
        </div>
        <button type="button" className="icono" aria-pressed={guardados.tiene(clave)} aria-label={`Guardar ${e.nombre}`} title="Guardar" onClick={() => guardados.alternar(clave)}>
          <Icono n="guardar" lleno={guardados.tiene(clave)} />
        </button>
      </div>
      {!fijo && (
        <Accion
          pro={e.pro}
          hacer={async () => {
            await navigator.clipboard.writeText(promptEdicion(e, DESTINOS[0], frase, acento));
            return "Prompt copiado";
          }}
        >
          <Icono n="copiar" /> Copiar prompt
        </Accion>
      )}
    </li>
  );
}
