"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icono } from "@/components/estudio/Iconos";
import type { Maqueta } from "./escena";
import { FUENTES, GUIAS, PARTES } from "./guia";

const VEREDICTO = ["Mejor otra", "También sirve", "Acá rinde más"];
/* quieto antes de arrancar y después de llegar, para que se lea el principio y el final */
const ANTES = 0.6, DESPUES = 1.3;

export function Movimientos() {
  const pedida = useSearchParams().get("camara");
  const [id, setId] = useState(() => (GUIAS.some((g) => g.id === pedida) ? pedida! : "acercar"));
  const [andando, setAndando] = useState(true);
  const [estado, setEstado] = useState<"cargando" | "lista" | "sin3d">("cargando");
  const [copiado, setCopiado] = useState(false);
  const guia = GUIAS.find((g) => g.id === id)!;

  const publico = useRef<HTMLCanvasElement>(null), afuera = useRef<HTMLCanvasElement>(null);
  const control = useRef<HTMLInputElement>(null), lista = useRef<HTMLDivElement>(null);
  /* lo que cambia en cada cuadro va por fuera de React */
  const vivo = useRef({ id, andando, reloj: 0, p: 0, t: 0, sucio: true, tomas: {} as Record<string, { dur: number }> });

  useEffect(() => {
    let maqueta: Maqueta | null = null, turno = 0, previo = 0, elegida = "", visible = true, fin = false;
    const v = vivo.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(() => setAndando(false));
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    if (publico.current) io.observe(publico.current);
    /* en el celular la vista de afuera es más alta, así la filmadora se distingue */
    if (afuera.current && matchMedia("(max-width: 860px)").matches) afuera.current.height = 540;

    const cuadro = (ahora: number) => {
      turno = requestAnimationFrame(cuadro);
      const paso = Math.min(0.05, (ahora - previo) / 1000);
      previo = ahora;
      if (!maqueta || !visible || document.hidden) return;
      if (elegida !== v.id) { elegida = v.id; maqueta.elegir(v.id); v.sucio = true; }
      if (v.andando) {
        const dur = v.tomas[v.id].dur;
        v.reloj = (v.reloj + paso) % (ANTES + dur + DESPUES);
        v.p = Math.min(1, Math.max(0, (v.reloj - ANTES) / dur));
        v.t += paso;
        if (control.current) control.current.value = String(Math.round(v.p * 1000));
      } else if (!v.sucio) return;
      v.sucio = false;
      const a = publico.current?.getContext("2d"), b = afuera.current?.getContext("2d");
      if (a && b) maqueta.dibujar(a, b, v.p, v.t);
    };

    Promise.all([import("./escena"), document.fonts.load('800 40px "Montserrat"').catch(() => null)])
      .then(([m]) => {
        if (fin) return;
        v.tomas = m.TOMAS;
        maqueta = m.crearMaqueta();
        setEstado("lista");
        turno = requestAnimationFrame(cuadro);
      })
      .catch(() => !fin && setEstado("sin3d"));
    return () => { fin = true; cancelAnimationFrame(turno); io.disconnect(); maqueta?.cerrar(); };
  }, []);

  useEffect(() => { Object.assign(vivo.current, { andando, sucio: true }); }, [andando]);

  const elegir = (nuevo: string, boton: HTMLElement) => {
    setId(nuevo); setAndando(true); setCopiado(false);
    Object.assign(vivo.current, { id: nuevo, reloj: 0, p: 0, t: 0 });
    /* en el celular la lista es una fila: el elegido queda a la vista */
    const fila = lista.current;
    if (fila && fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: boton.offsetLeft - (fila.clientWidth - boton.offsetWidth) / 2, behavior: "smooth" });
  };
  const aMano = (valor: number) => {
    setAndando(false);
    const v = vivo.current, dur = v.tomas[v.id]?.dur ?? 1;
    Object.assign(v, { andando: false, p: valor / 1000, reloj: ANTES + (valor / 1000) * dur, t: (valor / 1000) * dur, sucio: true });
  };
  const copiar = async () => {
    await navigator.clipboard.writeText(guia.prompt);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2200);
  };

  return (
    <div className="seccion">
      <div className="titulo">
        <h1>Movimientos de cámara</h1>
        <p className="suave">Mirá la misma cuadra filmada de diez maneras.</p>
      </div>
      <div className="camaras">
        <div className="opciones" ref={lista}>
          {GUIAS.map((g) => (
            <button key={g.id} type="button" aria-pressed={g.id === id} onClick={(ev) => elegir(g.id, ev.currentTarget)}>
              <b>{g.nombre}</b>
              <span>{g.hace}</span>
            </button>
          ))}
        </div>

        <div className="camara-cuerpo">
          <div className="toma" data-estado={estado}>
            <figure>
              <canvas ref={publico} width={1120} height={630} role="img" aria-label={`${guia.nombre}: lo que ve el público`} />
              <figcaption>Lo que ve tu público</figcaption>
            </figure>
            <figure>
              <canvas ref={afuera} width={1120} height={360} role="img" aria-label={`${guia.nombre}: dónde está la cámara. ${guia.hace}`} />
              <figcaption>Lo que hace la cámara</figcaption>
            </figure>
            {estado === "sin3d" && <p>Tu navegador no pudo abrir la maqueta 3D. La guía de abajo sirve igual.</p>}
            <div className="toma-control">
              <button type="button" className="icono" aria-label={andando ? "Pausar" : "Reproducir"} onClick={() => setAndando(!andando)}>
                <Icono n={andando ? "pausa" : "play"} />
              </button>
              <label>
                {id === "fija" ? "La cámara no se mueve: deslizá y pasa el auto" : "Mové la cámara a mano"}
                <input ref={control} type="range" min={0} max={1000} defaultValue={0} onChange={(ev) => aMano(Number(ev.target.value))} />
              </label>
            </div>
          </div>

          <div className="guia">
            <div className="guia-dice">
              <h2>{guia.nombre}</h2>
              <p>Le dice al que mira: “{guia.dice}”</p>
            </div>
            <div className="bloque">
              <h3>En qué parte del video</h3>
              <ol className="partes">
                {PARTES.map((parte, i) => (
                  <li key={parte} data-uso={guia.partes[i]}>
                    <b>{parte}</b>
                    <span>{VEREDICTO[guia.partes[i]]}</span>
                  </li>
                ))}
              </ol>
              <p>{guia.porque}</p>
            </div>
            <div className="guia-datos">
              <div><h3>Qué hace con la retención</h3><p>{guia.retencion}</p></div>
              <div><h3>Qué carácter le da</h3><p>{guia.caracter}</p></div>
              <div><h3>Cuánto dura</h3><p>{guia.dura}</p></div>
              <div><h3>Qué evitar</h3><p>{guia.evita}</p></div>
            </div>
            <div className="guia-prompt">
              <p>{guia.prompt}</p>
              <div>
                <button type="button" className="btn" onClick={copiar}>
                  <Icono n="copiar" /> <span role="status">{copiado ? "Copiado" : "Copiar para tu prompt"}</span>
                </button>
                <Link className="btn segundo" href={`/estudio/taller?libre=vector&camara=${id}`}>Probarla en el taller</Link>
              </div>
            </div>
            <details className="guia-fuentes">
              <summary>De dónde salen estos datos</summary>
              <ul>
                {FUENTES.map((f) => (
                  <li key={f.url}>{f.que} <a href={f.url} target="_blank" rel="noreferrer">{f.quien}</a></li>
                ))}
              </ul>
              <p>Lo demás es oficio de rodaje y edición: probalo y compará con tu propia curva de retención.</p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
