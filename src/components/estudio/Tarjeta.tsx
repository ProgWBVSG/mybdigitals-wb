"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Accion } from "./cuota";
import { useGuardados } from "./guardados";
import { Icono } from "./Iconos";
import { Lienzo } from "./Lienzo";
import { promptJSON } from "./motor";
import { useIr, usePedido, VISTAS } from "./pedido";
import { abrirVideo } from "./ventana";
import { configVideo, poseDe, type Video } from "./videos";

/** Un video del muro: quieto en su mejor cuadro, se reproduce al pasar el mouse o al tocar el botón. */
export function Tarjeta({ video, fijo }: { video: Video; fijo?: boolean }) {
  const pedido = usePedido();
  const { frase, acento } = pedido;
  const formato = fijo ? VISTAS[0] : pedido.formato;
  const caja = useRef<HTMLDivElement>(null);
  const [cerca, setCerca] = useState(false);
  const [encima, setEncima] = useState(false);
  const [tocado, setTocado] = useState(false);
  const guardados = useGuardados();
  const ir = useIr();
  const cfg = useMemo(() => configVideo(video, { frase, acento }), [video, frase, acento]);
  const activo = encima || tocado;
  const propia = !!(frase || acento);

  /* sólo se dibuja lo que está cerca de la pantalla */
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => setCerca(en.isIntersecting), { rootMargin: "350px 0px" });
    if (caja.current) io.observe(caja.current);
    return () => io.disconnect();
  }, []);

  /* clic normal abre el visor; con Ctrl o la rueda del mouse abre la ficha en otra pestaña */
  const abrir = (ev: React.MouseEvent) => {
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
    ev.preventDefault();
    abrirVideo(video.id);
  };
  const href = ir(`/estudio/videos/${video.id}`);

  return (
    <li className="tarjeta">
      <div
        className="tarjeta-vista"
        ref={caja}
        style={{ aspectRatio: `${formato.ancho} / ${formato.alto}`, background: video.estilo.paleta[0] }}
        onPointerEnter={(ev) => ev.pointerType === "mouse" && setEncima(true)}
        onPointerLeave={() => setEncima(false)}
      >
        <Link href={href} onClick={abrir} scroll={false} tabIndex={-1} aria-hidden="true" prefetch={false}>
          {/* quieta y sin cambios es una imagen ya hecha: el motor sólo trabaja cuando hace falta */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {!propia && <img src={`/estudio/muestras/${video.id}-${formato.id}.webp`} alt="" loading="lazy" decoding="async" />}
          {cerca && (propia || activo) && <Lienzo cfg={cfg} ancho={formato.ancho} alto={formato.alto} activo={activo} pose={poseDe(video, frase)} etiqueta={video.titulo} />}
        </Link>
        <button type="button" className="reproducir" aria-label={`${activo ? "Pausar" : "Reproducir"} ${video.titulo}`} onClick={() => setTocado(!tocado)}>
          <Icono n={activo ? "pausa" : "play"} size={14} />
        </button>
      </div>
      <div className="tarjeta-pie">
        <div>
          <h3>
            <Link href={href} onClick={abrir} scroll={false} prefetch={false}>
              {video.titulo}
            </Link>
            {video.estilo.pro && <span className="marca-pro">Pro</span>}
          </h3>
          <p>{video.estilo.titulo}</p>
        </div>
        <button type="button" className="icono" aria-pressed={guardados.tiene(video.id)} aria-label={`Guardar ${video.titulo}`} title="Guardar" onClick={() => guardados.alternar(video.id)}>
          <Icono n="guardar" lleno={guardados.tiene(video.id)} />
        </button>
      </div>
      {!fijo && (
        <Accion
          pro={video.estilo.pro}
          hacer={async () => {
            await navigator.clipboard.writeText(promptJSON(cfg, formato));
            return "Prompt copiado";
          }}
        >
          <Icono n="copiar" /> Copiar prompt
        </Accion>
      )}
    </li>
  );
}
