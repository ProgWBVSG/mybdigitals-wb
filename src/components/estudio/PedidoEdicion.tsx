"use client";

import Link from "next/link";
import { useState } from "react";
import { Accion, useCuota } from "./cuota";
import { DESTINOS, promptEdicion, type Edicion } from "./ediciones";
import { Icono } from "./Iconos";

/** El prompt completo o los pasos a mano, con el formato de salida que elija la persona. */
export function PedidoEdicion({ e, frase, acento }: { e: Edicion; frase: string; acento: string }) {
  const { equipo } = useCuota();
  const [modo, setModo] = useState<"prompt" | "capcut">("prompt");
  const [destino, setDestino] = useState(DESTINOS[0]);
  const cerrado = e.pro && !equipo;
  const texto = modo === "prompt" ? promptEdicion(e, destino, frase, acento) : e.capcut.map((p, i) => `${i + 1}. ${p}`).join("\n");

  return (
    <div className="pedido">
      <div className="pedido-barra">
        <div className="segmentos" role="group" aria-label="Cómo la vas a hacer">
          <button type="button" aria-pressed={modo === "prompt"} onClick={() => setModo("prompt")}>
            Con un asistente
          </button>
          <button type="button" aria-pressed={modo === "capcut"} onClick={() => setModo("capcut")}>
            A mano, en CapCut
          </button>
        </div>
        {modo === "prompt" && (
          <div className="segmentos" role="group" aria-label="Formato del video">
            {DESTINOS.map((d) => (
              <button key={d.id} type="button" aria-pressed={d === destino} title={d.nombre} onClick={() => setDestino(d)}>
                {d.id.replace("x", ":")}
              </button>
            ))}
          </div>
        )}
      </div>
      <p>
        {modo === "prompt"
          ? "Pegalo en un asistente que trabaje con tus archivos, como Claude Code o Cursor, junto con tu video. También le sirve a un editor."
          : "Los mismos efectos con las herramientas de la aplicación. Los nombres de los menús pueden cambiar según la versión."}
      </p>
      <div className="codigo">
        {cerrado ? (
          <div className="codigo-cerrado">
            <pre aria-hidden="true">{texto.split("\n").slice(0, 14).join("\n")}</pre>
            <p>
              {modo === "prompt" ? "El prompt completo" : "La guía completa"} de esta edición es parte de Pro.
              <Link href="/estudio/planes" className="btn">
                Ver planes
              </Link>
            </p>
          </div>
        ) : modo === "prompt" ? (
          <pre tabIndex={0}>{texto}</pre>
        ) : (
          <ol className="pasos-capcut">
            {e.capcut.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        )}
      </div>
      {!cerrado && (
        <Accion
          principal
          pro={e.pro}
          hacer={async () => {
            await navigator.clipboard.writeText(texto);
            return modo === "prompt" ? "Prompt copiado. Pegalo junto con tu video." : "Pasos copiados.";
          }}
        >
          <Icono n="copiar" /> {modo === "prompt" ? "Copiar prompt" : "Copiar pasos"}
        </Accion>
      )}
    </div>
  );
}
