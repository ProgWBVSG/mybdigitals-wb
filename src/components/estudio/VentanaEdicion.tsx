"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { Accion } from "./cuota";
import { buscarEdicion, DESTINOS, EDICIONES, promptEdicion } from "./ediciones";
import { useGuardados } from "./guardados";
import { Icono } from "./Iconos";
import { Campo } from "./Marco";
import { useEdiciones } from "./MuroEdiciones";
import { LARGO_FRASE, useIr, usePedido } from "./pedido";
import { Reproductor, type Mando } from "./Reproductor";
import { SegundoASegundo, tramoEn } from "./SegundoASegundo";
import { claveEdicion } from "./TarjetaEdicion";
import { abrirVideo, cerrarVideo, PARAM_EDICION } from "./ventana";

/** El visor de una edición: el video a un lado y, al otro, qué pasa en cada segundo y el prompt. */
export function VentanaEdicion() {
  const e = buscarEdicion(useSearchParams().get(PARAM_EDICION));
  const { lista } = useEdiciones();
  const { frase, acento } = usePedido();
  const dialogo = useRef<HTMLDialogElement>(null);
  const mando = useRef<Mando>(null);
  const guardados = useGuardados();
  const ir = useIr();
  const [tramo, setTramo] = useState(0);
  const alTiempo = useCallback((t: number) => e && setTramo(tramoEn(e, t)), [e]);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (e && !d.open) d.showModal();
    if (!e && d.open) d.close();
    d.scrollTo({ top: 0 });
  }, [e]);

  const fila = e && lista.includes(e) ? lista : EDICIONES;
  const k = e ? fila.indexOf(e) : -1;
  const mover = (paso: number) => {
    const sig = fila[k + paso];
    if (k >= 0 && sig) abrirVideo(sig.id, PARAM_EDICION);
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
  const clave = e ? claveEdicion(e.id) : "";

  return (
    <dialog
      ref={dialogo}
      className="visor visor-edicion"
      aria-labelledby="visor-edicion-titulo"
      onClose={() => {
        if (new URL(window.location.href).searchParams.has(PARAM_EDICION)) cerrarVideo(PARAM_EDICION);
      }}
    >
      {e && (
        <>
          <div className="visor-iconos">
            <button type="button" className="icono" disabled={k <= 0} onClick={() => mover(-1)} aria-label="Edición anterior" title="Anterior">
              <Icono n="izquierda" size={20} />
            </button>
            <button type="button" className="icono" disabled={k >= fila.length - 1} onClick={() => mover(1)} aria-label="Edición siguiente" title="Siguiente">
              <Icono n="derecha" size={20} />
            </button>
            <button type="button" className="icono" onClick={cerrar} aria-label="Cerrar" title="Cerrar">
              <Icono n="cerrar" size={20} />
            </button>
          </div>
          <div className="edicion-dos">
            <Reproductor key={e.id} e={e} frase={frase} acento={acento} controles mando={mando} alTiempo={alTiempo} />
            <div className="edicion-panel">
              <div>
                <h2 id="visor-edicion-titulo">
                  {e.nombre} {e.pro && <span className="marca-pro">Pro</span>}
                </h2>
                <p>{e.hace}</p>
              </div>
              <div className="edicion-acciones">
                <Accion
                  principal
                  pro={e.pro}
                  hacer={async () => {
                    await navigator.clipboard.writeText(promptEdicion(e, DESTINOS[0], frase, acento));
                    return "Prompt copiado. Pegalo junto con tu video.";
                  }}
                >
                  <Icono n="copiar" /> Copiar prompt
                </Accion>
                <Link className="btn segundo" href={ir(`/estudio/ediciones/${e.id}`)}>
                  Ver cómo se hace
                </Link>
                <button type="button" className="icono" aria-pressed={guardados.tiene(clave)} aria-label={guardados.tiene(clave) ? "Guardada" : "Guardar"} title={guardados.tiene(clave) ? "Guardada" : "Guardar"} onClick={() => guardados.alternar(clave)}>
                  <Icono n="guardar" lleno={guardados.tiene(clave)} size={20} />
                </button>
              </div>
              <Campo param="frase" valor={frase} type="text" aria-label="Tu frase" placeholder="Probala con tu frase…" maxLength={LARGO_FRASE} />
              <SegundoASegundo e={e} tramo={tramo} ir={(s) => mando.current?.ir(s)} />
              <dl>
                <div>
                  <dt>Usala para</dt>
                  <dd>{e.sirve}</dd>
                </div>
                <div>
                  <dt>Evitala en</dt>
                  <dd>{e.evita}</dd>
                </div>
              </dl>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
