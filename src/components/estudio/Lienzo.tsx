"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cargarPara, type Config } from "./motor";

const CONSULTA = "(prefers-reduced-motion: reduce)";
const mirarMovimiento = (avisar: () => void) => {
  const m = window.matchMedia(CONSULTA);
  m.addEventListener("change", avisar);
  return () => m.removeEventListener("change", avisar);
};

/** Reproduce una configuración. Solo anima cuando está en pantalla. */
export function Lienzo({
  cfg,
  ancho = 1920,
  alto = 1080,
  controles = false,
  etiqueta,
  activo,
  pose,
}: {
  cfg: Config;
  ancho?: number;
  alto?: number;
  controles?: boolean;
  etiqueta: string;
  /* si viene, manda sobre la reproducción (por ejemplo, solo al pasar el mouse) */
  activo?: boolean;
  /* segundo que se muestra quieto antes de reproducir */
  pose?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const barra = useRef<HTMLInputElement>(null);
  const tiempo = useRef(0);
  /* null = sin decidir: arranca solo salvo que el sistema pida menos movimiento */
  const [elegido, setPlay] = useState<boolean | null>(null);
  const calmo = useSyncExternalStore(mirarMovimiento, () => window.matchMedia(CONSULTA).matches, () => true);
  const play = activo === undefined ? (elegido ?? !calmo) : activo && !calmo;
  const [error, setError] = useState("");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let vivo = true;
    let visible = false;
    let raf = 0;
    let previo = 0;
    let dibujar = () => {};
    if (activo === false && pose !== undefined) tiempo.current = pose;
    /* al pasar el mouse, la explicación arranca desde el principio */
    if (activo) tiempo.current = play ? 0.01 : (pose ?? 0);

    const medir = () => {
      const w = canvas.clientWidth;
      if (!w) return;
      /* nunca menos de 540: por debajo, la letra llega a su mínimo y se sale del cartel */
      const px = Math.min(Math.max(w * Math.min(window.devicePixelRatio || 1, 2), 540), ancho);
      canvas.width = Math.round(px);
      canvas.height = Math.round((px * alto) / ancho);
      dibujar();
    };
    const ro = new ResizeObserver(medir);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
    });

    cargarPara(cfg)
      .then((motor) => {
        if (!vivo) return;
        const ctx = canvas.getContext("2d")!;
        const total = motor.duracion(cfg);
        if (!tiempo.current && pose !== undefined) tiempo.current = pose % total;
        dibujar = () => motor.render(ctx, cfg, tiempo.current || (pose ?? total * 0.25));
        medir();
        ro.observe(canvas);
        io.observe(canvas);
        if (!cfg.muestra) document.fonts.load(`700 40px "${cfg.fuente}"`).then(() => vivo && dibujar());
        const cuadro = (ahora: number) => {
          raf = requestAnimationFrame(cuadro);
          if (!visible || !play) {
            previo = ahora;
            return;
          }
          if (ahora - previo < 32) return;
          tiempo.current = (tiempo.current + Math.min((ahora - previo) / 1000, 0.1)) % total;
          previo = ahora;
          dibujar();
          if (barra.current) barra.current.value = String(tiempo.current / total);
        };
        raf = requestAnimationFrame(cuadro);
      })
      .catch((e: Error) => setError(e.message));

    const buscar = () => {
      const m = window.MybMotor;
      if (!m || !barra.current) return;
      tiempo.current = Number(barra.current.value) * m.duracion(cfg) * 0.999;
      dibujar();
    };
    const control = barra.current;
    control?.addEventListener("input", buscar);

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      control?.removeEventListener("input", buscar);
    };
  }, [cfg, ancho, alto, play, pose, activo]);

  return (
    <figure className="lienzo">
      <canvas ref={ref} role="img" aria-label={etiqueta} style={{ aspectRatio: `${ancho} / ${alto}`, "--prop": ancho / alto } as React.CSSProperties} />
      {error && <p className="aviso">{error}</p>}
      {controles && (
        <figcaption className="transporte">
          <button type="button" className="btn segundo" onClick={() => setPlay(!play)}>
            {play ? "Pausar" : "Reproducir"}
          </button>
          <input ref={barra} type="range" min="0" max="1" step="0.001" defaultValue="0" aria-label="Posición en el video" />
        </figcaption>
      )}
    </figure>
  );
}
