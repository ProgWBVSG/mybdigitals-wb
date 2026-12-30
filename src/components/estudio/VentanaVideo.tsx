"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Accion } from "./cuota";
import { useGuardados } from "./guardados";
import { Icono } from "./Iconos";
import { Lienzo } from "./Lienzo";
import { Campo } from "./Marco";
import { bajar, motorHTML, promptJSON } from "./motor";
import { LARGO_FRASE, useIr, useMuro, VISTAS } from "./pedido";
import { Tarjeta } from "./Tarjeta";
import { abrirVideo, cerrarVideo, PARAM } from "./ventana";
import { buscarVideo, configVideo, duracionDe, familiaDe, VIDEOS } from "./videos";

/** El visor: pantalla completa en negro, con el video, lo que podés hacer con él y los parecidos abajo. */
export function VentanaVideo() {
  const v = buscarVideo(useSearchParams().get(PARAM));
  const muro = useMuro();
  const { frase, acento } = muro;
  const dialogo = useRef<HTMLDialogElement>(null);
  const parecidos = useRef<HTMLElement>(null);
  const guardados = useGuardados();
  const ir = useIr();
  const [elegido, setFormato] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const f = VISTAS.find((x) => x.id === elegido) ?? muro.formato;
  const cfg = useMemo(() => (v ? configVideo(v, { frase, acento }) : null), [v, frase, acento]);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (v && !d.open) d.showModal();
    if (!v && d.open) d.close();
    d.scrollTo({ top: 0 });
  }, [v]);

  /* las flechas recorren lo mismo que se estaba viendo en el muro */
  const fila = v && muro.lista.includes(v) ? muro.lista : VIDEOS;
  const k = v ? fila.indexOf(v) : -1;
  const mover = (paso: number) => {
    const sig = fila[k + paso];
    if (k >= 0 && sig) abrirVideo(sig.id);
  };
  const conTecla = useEffectEvent(mover);
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => {
      if (!dialogo.current?.open) return;
      if (ev.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
      if (ev.key === "ArrowRight") conTecla(1);
      if (ev.key === "ArrowLeft") conTecla(-1);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  const cerrar = () => dialogo.current?.close();

  return (
    <dialog
      ref={dialogo}
      className="visor"
      aria-labelledby="visor-titulo"
      onClose={() => {
        setFormato(null);
        /* si se cerró con Esc o con la cruz, la dirección todavía tiene ?ver */
        if (new URL(window.location.href).searchParams.has(PARAM)) cerrarVideo();
      }}
    >
      {v && cfg && (
        <>
          <div className="visor-pantalla">
            <header>
              <div>
                <h2 id="visor-titulo">
                  {v.titulo} {v.estilo.pro && <span className="marca-pro">Pro</span>}
                </h2>
                <p>
                  {v.estilo.titulo} · {duracionDe(cfg.escenas)}
                </p>
              </div>
              <div className="formatos" role="group" aria-label="Formato">
                {VISTAS.map((x) => (
                  <button key={x.id} type="button" aria-pressed={f === x} title={x.donde} onClick={() => setFormato(x.id)}>
                    <i style={{ aspectRatio: `${x.ancho} / ${x.alto}` }} aria-hidden="true" />
                    {x.id.replace("x", ":")}
                  </button>
                ))}
              </div>
              <div className="visor-iconos">
                <button
                  type="button"
                  className="icono"
                  aria-label={copiado ? "Link copiado" : "Copiar link"}
                  title={copiado ? "Link copiado" : "Copiar link"}
                  onClick={async () => {
                    await navigator.clipboard.writeText(window.location.href);
                    setCopiado(true);
                    setTimeout(() => setCopiado(false), 1800);
                  }}
                >
                  <Icono n="enlace" size={18} />
                </button>
                <Link className="icono" href={ir(`/estudio/videos/${v.id}`)} aria-label="Abrir la ficha" title="Abrir la ficha">
                  <Icono n="externo" size={18} />
                </Link>
                <button type="button" className="icono" onClick={cerrar} aria-label="Cerrar" title="Cerrar">
                  <Icono n="cerrar" size={20} />
                </button>
              </div>
            </header>

            <div
              className="visor-escena"
              onClick={(ev) => {
                if (ev.target === ev.currentTarget) cerrar();
              }}
            >
              <button type="button" className="icono flecha" disabled={k <= 0} onClick={() => mover(-1)} aria-label="Video anterior">
                <Icono n="izquierda" size={22} />
              </button>
              <div className="visor-video" style={{ "--prop": f.ancho / f.alto } as React.CSSProperties}>
                <Lienzo key={`${v.id}-${f.id}`} cfg={cfg} ancho={f.ancho} alto={f.alto} controles etiqueta={v.titulo} />
              </div>
              <button type="button" className="icono flecha" disabled={k >= fila.length - 1} onClick={() => mover(1)} aria-label="Video siguiente">
                <Icono n="derecha" size={22} />
              </button>
            </div>

            <div className="visor-acciones">
              <Campo param="frase" valor={frase} type="text" aria-label="Tu frase" placeholder="Probá tu frase…" maxLength={LARGO_FRASE} />
              <Accion
                pro={v.estilo.pro}
                hacer={async () => {
                  await navigator.clipboard.writeText(promptJSON(cfg, f));
                  return "Prompt copiado. Pegalo en tu asistente.";
                }}
              >
                <Icono n="copiar" /> Copiar prompt
              </Accion>
              <Accion
                pro={v.estilo.pro}
                hacer={async () => {
                  bajar(`motor-${v.id}.html`, new Blob([await motorHTML(cfg, f)], { type: "text/html" }));
                  return "Motor descargado. Abrilo con doble clic.";
                }}
              >
                <Icono n="bajar" /> Bajar motor
              </Accion>
              <button type="button" className="btn segundo" aria-pressed={guardados.tiene(v.id)} onClick={() => guardados.alternar(v.id)}>
                <Icono n="guardar" lleno={guardados.tiene(v.id)} /> {guardados.tiene(v.id) ? "Guardado" : "Guardar"}
              </button>
              <Link href={ir("/estudio/taller", { video: v.id })} className="btn">
                <Icono n="lapiz" /> Abrir en el taller
              </Link>
            </div>
            <button type="button" className="ver-parecidos" onClick={() => parecidos.current?.scrollIntoView({ behavior: "smooth" })}>
              Ver parecidos <Icono n="abajo" />
            </button>
          </div>

          <section className="visor-parecidos" ref={parecidos}>
            <h2>Más de {familiaDe(v).nombre.toLowerCase()}</h2>
            <ul className="muro cuatro">
              {VIDEOS.filter((x) => x.estilo.familia === v.estilo.familia && x.id !== v.id)
                .slice(0, 8)
                .map((x) => (
                  <Tarjeta key={x.id} video={x} fijo />
                ))}
            </ul>
          </section>
        </>
      )}
    </dialog>
  );
}
