"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ESTILOS, FAMILIAS } from "@/components/estudio/catalogo";
import { Accion } from "@/components/estudio/cuota";
import { CAMARAS, DIBUJOS, ESTILOS_LIBRES, FORMATOS, GUION_AL_TALLER, GUIONES, TIPOGRAFIAS } from "@/components/estudio/datos";
import { Lienzo } from "@/components/estudio/Lienzo";
import { bajar, buscarLibre, cargarPara, DEMO, motorHTML, promptJSON, TITULO_DEMO, type Config, type Escena } from "@/components/estudio/motor";
import { RUBROS } from "@/components/estudio/rubros";
import { buscarVideo, configVideo, VIDEOS } from "@/components/estudio/videos";

const GUARDADO = "estudio-taller-4";

type Proyecto = Config & { formato: string };

const deMuestra = (id: string | null): Proyecto => ({ ...configVideo(buscarVideo(id) ?? VIDEOS[0]), formato: "16x9" });

const libre = (id: string): Proyecto => {
  const e = buscarLibre(id);
  return { estilo: e.id, camara: e.camara, fuente: e.fuente, paleta: [...e.paleta], escenas: DEMO, titulo: TITULO_DEMO, formato: "16x9" };
};

export function Taller() {
  const params = useSearchParams();
  const [p, setP] = useState<Proyecto>(() => deMuestra(params.get("video")));
  const [listo, setListo] = useState(false);
  const [avance, setAvance] = useState(0);

  /* Al entrar: lo que venga en el enlace pisa al borrador guardado. */
  useEffect(() => {
    const video = buscarVideo(params.get("video"));
    const frase = params.get("frase") ?? "";
    const acento = params.get("acento");
    /* diferido: localStorage recién existe en el navegador */
    const turno = requestAnimationFrame(() => {
      const pedido = params.get("libre");
      let inicial = pedido ? libre(pedido) : deMuestra(null);
      try {
        const guion = JSON.parse(sessionStorage.getItem(GUION_AL_TALLER) ?? "null") as Escena[] | null;
        const g = JSON.parse(localStorage.getItem(GUARDADO) ?? "null") as Proyecto | null;
        if (pedido && guion?.length) inicial = { ...inicial, escenas: guion, titulo: undefined };
        else if (g?.escenas?.length) inicial = g;
        /* desde la guía de cámaras: el movimiento se prueba sobre escenas propias, no sobre una muestra */
        const camara = params.get("camara");
        if (camara && CAMARAS.some((c) => c.id === camara)) inicial = { ...(inicial.muestra && pedido ? libre(pedido) : inicial), camara };
        sessionStorage.removeItem(GUION_AL_TALLER);
      } catch {}
      if (video) inicial = { ...configVideo(video, { frase, acento: acento ? `#${acento}` : "" }), formato: params.get("formato") ?? "16x9" };
      setP(inicial);
      setListo(true);
    });
    return () => cancelAnimationFrame(turno);
  }, [params]);

  useEffect(() => {
    if (listo) localStorage.setItem(GUARDADO, JSON.stringify(p));
  }, [p, listo]);

  const muestra = p.muestra ? ESTILOS.find((e) => e.id === p.estilo) : undefined;
  const estilo = muestra ?? buscarLibre(p.estilo);
  const formato = FORMATOS.find((f) => f.id === p.formato) ?? FORMATOS[0];
  const cfg = useMemo<Config>(
    () => ({ muestra: p.muestra, estilo: p.estilo, camara: p.camara, fuente: p.fuente, paleta: p.paleta, escenas: p.escenas, titulo: p.titulo, acento: p.acento }),
    [p.muestra, p.estilo, p.camara, p.fuente, p.paleta, p.escenas, p.titulo, p.acento],
  );
  const total = p.escenas.reduce((a, s) => a + s.dur, 0);
  const fuentes = [...new Set([p.fuente, estilo.fuente, ...TIPOGRAFIAS.map((t) => t.familia)])];

  const cambiar = (parcial: Partial<Proyecto>) => setP((v) => ({ ...v, ...parcial }));
  const escena = (i: number, parcial: Partial<Escena>) => cambiar({ escenas: p.escenas.map((s, n) => (n === i ? { ...s, ...parcial } : s)) });

  return (
    <div className="seccion">
      <div className="titulo">
        <h1>Taller</h1>
        <p className="suave">El borrador se guarda solo en este navegador.</p>
      </div>
      <div className="dos ancho">
        <div className="fijo">
          <Lienzo cfg={cfg} ancho={formato.ancho} alto={formato.alto} controles etiqueta="Vista previa del video" />
        </div>

        <div className="columna">
          <div className="segmentos" role="group" aria-label="Qué vas a armar">
            <button type="button" aria-pressed={!!muestra} onClick={() => !muestra && setP({ ...deMuestra(p.estilo), formato: p.formato })}>
              Editar la explicación
            </button>
            <button type="button" aria-pressed={!muestra} onClick={() => muestra && setP({ ...libre(p.estilo), formato: p.formato })}>
              Armar escenas propias
            </button>
          </div>

          <div className="campos">
            {muestra ? (
              <label>
                Estilo
                <select value={p.estilo} onChange={(ev) => setP({ ...configVideo(buscarVideo(ev.target.value)!, { frase: "", acento: p.acento ?? "" }), formato: p.formato })}>
                  {FAMILIAS.map((f) => (
                    <optgroup key={f.id} label={f.nombre}>
                      {ESTILOS.filter((e) => e.familia === f.nombre).map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.nombre}
                          {e.pro ? " (Pro)" : ""}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            ) : (
              <label>
                Estilo
                <select
                  value={p.estilo}
                  onChange={(ev) => {
                    const e = buscarLibre(ev.target.value);
                    cambiar({ estilo: e.id, camara: e.camara, fuente: e.fuente, paleta: e.paleta.map((c, i) => (i === 2 && p.acento ? p.acento : c)) });
                  }}
                >
                  {ESTILOS_LIBRES.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nombre}
                      {e.pro ? " (Pro)" : ""}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Formato
              <select value={p.formato} onChange={(e) => cambiar({ formato: e.target.value })}>
                {FORMATOS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nombre}
                  </option>
                ))}
              </select>
            </label>
            {!muestra && (
              <>
                <label>
                  Cámara
                  <select value={p.camara} onChange={(e) => cambiar({ camara: e.target.value })}>
                    {CAMARAS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Tipografía
                  <select value={p.fuente} onChange={(e) => cambiar({ fuente: e.target.value })}>
                    {fuentes.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label>
              Tu color
              <input type="color" value={p.acento ?? p.paleta[2]} onChange={(ev) => cambiar({ acento: ev.target.value, paleta: p.paleta.map((c, i) => (i === 2 ? ev.target.value : c)) })} />
            </label>
          </div>

          <section className="bloque">
            <h2>{muestra ? "Textos" : "Escenas"}</h2>
            <div className="linea-tiempo" aria-hidden="true">
              {p.escenas.map((s, i) => (
                <div key={i} style={{ flex: s.dur }}>
                  {s.rol} {s.dur.toLocaleString("es-AR")} s
                </div>
              ))}
            </div>
            {!muestra && (
              <>
                <label>
                  Rótulo de arriba (opcional)
                  <input type="text" value={p.titulo ?? ""} maxLength={40} onChange={(e) => cambiar({ titulo: e.target.value })} />
                </label>
                <label>
                  Arrancar desde una estructura
                  <select
                    value=""
                    onChange={(ev) => {
                      const r = RUBROS.find((x) => x.id === ev.target.value);
                      const g = GUIONES.find((x) => x.id === ev.target.value);
                      if (r) cambiar({ titulo: undefined, escenas: r.escenas });
                      if (g) cambiar({ titulo: undefined, escenas: g.pasos.map((s) => ({ rol: s.rol, texto: s.ejemplo, dur: s.dur, dibujo: "texto" })) });
                    }}
                  >
                    <option value="">Elegir (reemplaza las escenas)</option>
                    <optgroup label="Estructuras">
                      {GUIONES.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.nombre}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Por rubro">
                      {RUBROS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nombre}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </label>
              </>
            )}
            <div>
              {p.escenas.map((s, i) => (
                <div className="escena" key={i}>
                  <label>
                    {s.rol}
                    <input type="text" value={s.texto} maxLength={muestra ? 60 : 90} onChange={(e) => escena(i, { texto: e.target.value })} />
                  </label>
                  {muestra ? (
                    <p className="suave">{i ? `Se ve: ${muestra.pasos[i - 1]?.accion}` : "Es la pregunta que abre el video."}</p>
                  ) : (
                    <label>
                      Dibujo
                      <select value={s.dibujo ?? "texto"} onChange={(e) => escena(i, { dibujo: e.target.value })}>
                        {DIBUJOS.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    Segundos
                    <select value={s.dur} onChange={(e) => escena(i, { dur: Number(e.target.value) })}>
                      {[...new Set([s.dur, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6])]
                        .sort((a, b) => a - b)
                        .map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                    </select>
                  </label>
                  {!muestra && (
                    <button
                      type="button"
                      className="btn segundo"
                      disabled={p.escenas.length === 1}
                      onClick={() => cambiar({ escenas: p.escenas.filter((_, n) => n !== i) })}
                      aria-label={`Quitar escena ${i + 1}`}
                    >
                      Quitar
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="fila">
              {!muestra && (
                <button
                  type="button"
                  className="btn segundo"
                  disabled={p.escenas.length >= 8}
                  onClick={() => cambiar({ escenas: [...p.escenas, { rol: `Escena ${p.escenas.length + 1}`, texto: "Nueva escena", dur: 2.5, dibujo: "texto" }] })}
                >
                  Agregar escena
                </button>
              )}
              <span className="suave">Duración total: {total.toLocaleString("es-AR", { maximumFractionDigits: 1 })} s</span>
            </div>
            <p className="suave">{formato.margen}</p>
          </section>

          <section className="bloque">
            <h2>Llevarte el trabajo</h2>
            <div className="fila">
              <Accion
                principal
                pro={estilo.pro}
                hacer={async () => {
                  const motor = await cargarPara(cfg);
                  const video = await motor.grabar(cfg, formato.ancho, formato.alto, setAvance);
                  setAvance(0);
                  bajar(`video-${p.estilo}-${p.formato}.${video.ext}`, video.blob);
                  return "Video descargado";
                }}
              >
                {avance ? `Grabando ${Math.round(avance * 100)}%` : "Grabar video"}
              </Accion>
              <Accion
                pro={estilo.pro}
                hacer={async () => {
                  await navigator.clipboard.writeText(promptJSON(cfg, formato));
                  return "Prompt copiado";
                }}
              >
                Copiar prompt
              </Accion>
              <Accion
                pro={estilo.pro}
                hacer={async () => {
                  const html = await motorHTML(cfg, formato);
                  bajar(`motor-${p.estilo}.html`, new Blob([html], { type: "text/html" }));
                  return "Motor descargado";
                }}
              >
                Descargar motor
              </Accion>
            </div>
            <p className="suave">La grabación tarda lo mismo que dura el video y no lleva audio. Dejá esta pestaña a la vista mientras graba.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
