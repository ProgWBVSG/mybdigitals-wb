"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FORMATOS, GUION_AL_TALLER, GUIONES } from "@/components/estudio/datos";

export function Guiones() {
  const router = useRouter();
  const [id, setId] = useState(GUIONES[0].id);
  const [textos, setTextos] = useState<Record<string, string>>({});
  const guion = GUIONES.find((g) => g.id === id)!;
  const total = guion.pasos.reduce((a, p) => a + p.dur, 0);

  const alTaller = () => {
    const escenas = guion.pasos.map((p, i) => ({ rol: p.rol, texto: textos[`${id}-${i}`]?.trim() || p.ejemplo, dur: p.dur, dibujo: "texto" }));
    sessionStorage.setItem(GUION_AL_TALLER, JSON.stringify(escenas));
    router.push("/estudio/taller?libre=vector");
  };

  return (
    <>
      <div className="titulo">
        <h1>Guiones</h1>
        <p className="suave">Elegí una estructura, escribí cada escena y mirala animada en el taller.</p>
      </div>

      <section className="bloque">
        <div className="segmentos" role="group" aria-label="Estructura">
          {GUIONES.map((g) => (
            <button key={g.id} type="button" aria-pressed={g.id === id} onClick={() => setId(g.id)}>
              {g.nombre}
            </button>
          ))}
        </div>
        <p className="suave centrado">
          {guion.sirve} Dura {total.toLocaleString("es-AR")} segundos.
        </p>
        <ol className="pasos">
          {guion.pasos.map((p, i) => (
            <li key={`${id}-${i}`}>
              <div>
                <b>{p.rol}</b>
                <small>{p.dur.toLocaleString("es-AR")} s</small>
              </div>
              <label>
                {p.guia}
                <input
                  type="text"
                  maxLength={90}
                  placeholder={p.ejemplo}
                  value={textos[`${id}-${i}`] ?? ""}
                  onChange={(e) => setTextos((t) => ({ ...t, [`${id}-${i}`]: e.target.value }))}
                />
              </label>
            </li>
          ))}
        </ol>
        <div className="centrar">
          <button type="button" className="btn" onClick={alTaller}>
            Animar en el taller
          </button>
        </div>
      </section>

      <section className="bloque">
        <h2>Formatos</h2>
        <dl className="tabla">
          {FORMATOS.map((f) => (
            <div key={f.id} style={{ display: "contents" }}>
              <dt>{f.nombre}</dt>
              <dd>
                <b>{f.donde}</b>, {f.ancho} × {f.alto}. {f.margen}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
