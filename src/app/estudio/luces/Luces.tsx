"use client";

import { useEffect, useRef, useState } from "react";
import { LUCES } from "@/components/estudio/datos";
import { cargarMotor } from "@/components/estudio/motor";

export function Luces() {
  const [id, setId] = useState("dura");
  const [angulo, setAngulo] = useState(-135);
  const ref = useRef<HTMLCanvasElement>(null);
  const luz = LUCES.find((l) => l.id === id)!;
  const fija = id === "cenital" || id === "contacto";

  useEffect(() => {
    cargarMotor().then((m) => {
      const ctx = ref.current?.getContext("2d");
      if (ctx) m.luz(ctx, { tipo: id, angulo });
    });
  }, [id, angulo]);

  return (
    <div className="seccion">
      <div className="titulo">
        <h1>Luces y sombras</h1>
        <p className="suave">La sombra dice dónde está el objeto y qué hora del relato es.</p>
      </div>
      <div className="dos">
        <div className="fijo columna">
          <div className="escenario">
            <canvas ref={ref} width={900} height={900} role="img" aria-label={`Esfera con luz ${luz.nombre}`} />
          </div>
          <label>
            {fija ? "Este esquema no depende del ángulo" : "Desde dónde viene la luz"}
            <input type="range" min={-175} max={-5} value={angulo} disabled={fija} onChange={(e) => setAngulo(Number(e.target.value))} />
          </label>
        </div>
        <div className="columna">
          <div className="opciones">
            {LUCES.map((l) => (
              <button key={l.id} type="button" aria-pressed={l.id === id} onClick={() => setId(l.id)}>
                <b>{l.nombre}</b>
                <span>{l.que}</span>
                {l.id === id && (
                  <span style={{ display: "block", marginTop: 6 }}>
                    Usalo en: {l.cuando} En el prompt: “{l.prompt}”.
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
