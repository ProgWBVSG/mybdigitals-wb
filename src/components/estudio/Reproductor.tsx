"use client";

import { useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";
import type { Edicion } from "./ediciones";
import { Icono } from "./Iconos";
import { afiche, cargarEdicion } from "./motorEdicion";

const CONSULTA = "(prefers-reduced-motion: reduce)";
const mirar = (avisar: () => void) => {
  const m = window.matchMedia(CONSULTA);
  m.addEventListener("change", avisar);
  return () => m.removeEventListener("change", avisar);
};

export type Mando = { ir: (segundo: number) => void };

/** Una edición en movimiento sobre la persona real. El reloj es el del video. */
export function Reproductor({
  e,
  frase,
  acento,
  controles,
  activo,
  mando,
  alTiempo,
}: {
  e: Edicion;
  frase: string;
  acento: string;
  controles?: boolean;
  /* si viene, manda sobre la reproducción: en el muro, sólo al pasar el mouse */
  activo?: boolean;
  mando?: React.Ref<Mando>;
  alTiempo?: (t: number) => void;
}) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const barra = useRef<HTMLInputElement>(null);
  const [elegido, setPlay] = useState<boolean | null>(null);
  const [crudo, setCrudo] = useState(false);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState("");
  const calmo = useSyncExternalStore(mirar, () => window.matchMedia(CONSULTA).matches, () => true);
  const play = activo === undefined ? (elegido ?? !calmo) : activo && !calmo;
  /* lo que cambia sin tener que volver a cargar el video */
  const actual = useRef({ frase, acento, crudo, play, alTiempo });
  const pintar = useRef(() => {});

  useEffect(() => {
    actual.current = { frase, acento, crudo, play, alTiempo };
    const v = video.current;
    if (!v) return;
    if (!play) v.pause();
    pintar.current();
  }, [frase, acento, crudo, play, alTiempo]);

  useImperativeHandle(mando, () => ({
    ir: (s) => {
      if (video.current) video.current.currentTime = s;
    },
  }));

  useEffect(() => {
    const canvas = lienzo.current;
    const v = video.current;
    if (!canvas || !v) return;
    let vivo = true;
    let visible = false;
    let raf = 0;
    let previo = 0;
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (!visible) v.pause();
    });
    let ro: ResizeObserver | undefined;
    let soltar = () => {};

    cargarEdicion(e)
      .then(({ motor, toma, src }) => {
        if (!vivo) return;
        const ctx = canvas.getContext("2d", { alpha: false })!;
        const dibujar = () => {
          if (v.readyState < 2) return;
          const a = actual.current;
          motor.pintar(ctx, e.id, v, toma, Math.min(v.currentTime, toma.dur - 0.001), { frase: a.frase, acento: a.acento }, a.crudo);
          if (barra.current) barra.current.value = String(v.currentTime / toma.dur);
          a.alTiempo?.(v.currentTime);
          setListo(true);
        };
        pintar.current = dibujar;
        const medir = () => {
          const px = Math.round(Math.min(Math.max(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2), 300), 1080));
          if (canvas.width === px && canvas.height === Math.round((px * 16) / 9)) return;
          canvas.width = px;
          canvas.height = Math.round((px * 16) / 9);
          dibujar();
        };
        /* quieta se muestra en su mejor momento; al reproducir arranca de cero */
        const primero = () => {
          if (!actual.current.play) v.currentTime = Math.min(e.pose, toma.dur - 0.1);
          medir();
          dibujar();
        };
        v.addEventListener("loadeddata", primero, { once: true });
        v.addEventListener("seeked", dibujar);
        soltar = () => {
          v.removeEventListener("loadeddata", primero);
          v.removeEventListener("seeked", dibujar);
        };
        v.src = src;
        ro = new ResizeObserver(medir);
        ro.observe(canvas);
        io.observe(canvas);
        const cuadro = (ahora: number) => {
          raf = requestAnimationFrame(cuadro);
          if (!visible || !actual.current.play || ahora - previo < 30) return;
          previo = ahora;
          if (v.paused) v.play().catch(() => {});
          dibujar();
        };
        raf = requestAnimationFrame(cuadro);
      })
      .catch((x: Error) => vivo && setError(x.message));

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro?.disconnect();
      soltar();
      pintar.current = () => {};
      v.pause();
      v.removeAttribute("src");
      v.load();
    };
  }, [e]);

  return (
    <figure className="lienzo reproductor">
      <div className="reproductor-cuadro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {!listo && <img src={afiche(e.id)} alt="" />}
        <canvas ref={lienzo} role="img" aria-label={`${e.nombre}: ${e.hace}`} style={{ aspectRatio: "9 / 16", "--prop": 9 / 16, opacity: listo ? 1 : 0 } as React.CSSProperties} />
        <video ref={video} muted playsInline loop preload="auto" hidden />
      </div>
      {error && controles && <p className="aviso">{error}</p>}
      {controles && (
        <figcaption>
          <div className="transporte">
            <button type="button" className="icono" onClick={() => setPlay(!play)} aria-label={play ? "Pausar" : "Reproducir"}>
              <Icono n={play ? "pausa" : "play"} size={20} />
            </button>
            <input ref={barra} type="range" min="0" max="0.999" step="0.001" defaultValue="0" aria-label="Posición en el video" onInput={(ev) => video.current?.duration && (video.current.currentTime = Number(ev.currentTarget.value) * video.current.duration)} />
          </div>
          <div className="comparar" role="group" aria-label="Comparar">
            <button type="button" aria-pressed={crudo} onClick={() => setCrudo(true)}>
              Sin editar
            </button>
            <button type="button" aria-pressed={!crudo} onClick={() => setCrudo(false)}>
              Editado
            </button>
          </div>
        </figcaption>
      )}
    </figure>
  );
}
