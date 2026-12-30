"use client";

import { useState } from "react";
import { TIPOGRAFIAS } from "@/components/estudio/datos";

export function Tipografias() {
  const [texto, setTexto] = useState("");
  const [tam, setTam] = useState(52);
  const [copiada, setCopiada] = useState("");

  const copiar = async (familia: string) => {
    const nombre = familia.replace(/ /g, "+");
    await navigator.clipboard.writeText(`https://fonts.google.com/specimen/${nombre}`);
    setCopiada(familia);
  };

  return (
    <>
      <div className="titulo">
        <h1>Tipografías</h1>
        <p className="suave">Todas de Google Fonts, con licencia libre para usar en videos comerciales.</p>
      </div>
      <div className="campos">
        <label>
          Tu texto
          <input type="text" value={texto} maxLength={60} onChange={(e) => setTexto(e.target.value)} placeholder="Abrimos el sábado" />
        </label>
        <label>
          Tamaño: {tam} px
          <input type="range" min={20} max={110} value={tam} onChange={(e) => setTam(Number(e.target.value))} />
        </label>
      </div>
      <div className="tipos">
        {TIPOGRAFIAS.map((t) => (
          <article className="tipo" key={t.familia}>
            <p className="prueba" style={{ fontFamily: `"${t.familia}"`, fontWeight: t.peso, fontSize: `min(${tam}px, ${tam / 6}vw + ${tam / 2}px)` }}>
              {texto || "Abrimos el sábado"}
            </p>
            <div className="datos">
              <b>{t.familia}</b>
              <span>{t.uso}</span>
              <span>Combina con {t.par}</span>
              <button type="button" className="btn segundo" onClick={() => copiar(t.familia)}>
                {copiada === t.familia ? "Enlace copiado" : "Copiar enlace"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
