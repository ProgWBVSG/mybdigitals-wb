"use client";

import { useEffect, useState } from "react";
import { CANALES, HILOS, type Hilo } from "@/components/estudio/datos";

const CLAVE = "estudio-hilos";

export function Foro() {
  const [canal, setCanal] = useState("Todos");
  const [mios, setMios] = useState<Hilo[]>([]);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const turno = requestAnimationFrame(() => {
      try {
        setMios(JSON.parse(localStorage.getItem(CLAVE) ?? "[]"));
      } catch {}
    });
    return () => cancelAnimationFrame(turno);
  }, []);

  const guardar = (lista: Hilo[]) => {
    setMios(lista);
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  };

  const publicar = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const titulo = String(f.get("titulo")).trim();
    const cuerpo = String(f.get("cuerpo")).trim();
    if (!titulo || !cuerpo) return;
    guardar([{ id: `mio-${Date.now()}`, canal: String(f.get("canal")), titulo, cuerpo: [cuerpo] }, ...mios]);
    setAbierto(false);
    setCanal("Todos");
  };

  const lista = [...mios, ...HILOS].filter((h) => canal === "Todos" || h.canal === canal);

  return (
    <>
      <div className="titulo">
        <h1>Comunidad</h1>
        <p className="suave">
          El foro todavía no está abierto al público. Por ahora están las guías del equipo, y lo que escribas queda solo en este
          navegador.
        </p>
      </div>

      <div className="bloque">
        <div className="segmentos" role="group" aria-label="Canal">
          {["Todos", ...CANALES].map((c) => (
            <button key={c} type="button" aria-pressed={c === canal} onClick={() => setCanal(c)}>
              {c}
            </button>
          ))}
        </div>
        <div>
          <button type="button" className="btn" aria-expanded={abierto} onClick={() => setAbierto((v) => !v)}>
            {abierto ? "Cerrar" : "Escribir un tema"}
          </button>
        </div>
        {abierto && (
          <form className="bloque" onSubmit={publicar}>
            <div className="campos">
              <label>
                Título
                <input type="text" name="titulo" required maxLength={90} />
              </label>
              <label>
                Canal
                <select name="canal" defaultValue={CANALES[1]}>
                  {CANALES.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Mensaje
              <textarea name="cuerpo" required rows={5} maxLength={2000} />
            </label>
            <div>
              <button type="submit" className="btn">
                Guardar borrador
              </button>
            </div>
          </form>
        )}
      </div>

      {lista.length ? (
        <div className="hilos">
          {lista.map((h) => (
            <details key={h.id}>
              <summary>
                {h.titulo}
                <small>
                  {h.canal}
                  {h.id.startsWith("mio-") ? ", borrador tuyo" : ", equipo MYB"}
                </small>
              </summary>
              <div>
                {h.cuerpo.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {h.id.startsWith("mio-") && (
                  <span>
                    <button type="button" className="btn segundo" onClick={() => guardar(mios.filter((m) => m.id !== h.id))}>
                      Borrar borrador
                    </button>
                  </span>
                )}
              </div>
            </details>
          ))}
        </div>
      ) : (
        <p className="suave">Todavía no hay temas en este canal. Escribí el primero.</p>
      )}
    </>
  );
}
