"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Accion, Saldo, useCuota } from "@/components/estudio/cuota";
import { useGuardados } from "@/components/estudio/guardados";
import { Icono } from "@/components/estudio/Iconos";
import { Lienzo } from "@/components/estudio/Lienzo";
import { bajar, motorHTML, promptJSON } from "@/components/estudio/motor";
import { useIr, usePedido } from "@/components/estudio/pedido";
import { CLIMAS, RUBROS } from "@/components/estudio/rubros";
import { Tarjeta } from "@/components/estudio/Tarjeta";
import { buscarVideo, configVideo, duracionDe, familiaDe, segundos, VIDEOS } from "@/components/estudio/videos";

export function Ficha({ id }: { id: string }) {
  const v = buscarVideo(id)!;
  const e = v.estilo;
  const { frase, acento, formato: f } = usePedido();
  const { equipo } = useCuota();
  const guardados = useGuardados();
  const ir = useIr();
  const cfg = useMemo(() => configVideo(buscarVideo(id)!, { frase, acento }), [id, frase, acento]);
  const json = promptJSON(cfg, f);
  const cerrado = e.pro && !equipo;
  const suma = duracionDe(cfg.escenas);
  const familia = familiaDe(v);

  const rubro = RUBROS.find((r) => r.id === e.rubros[0])!;
  const otros = [
    { titulo: `Más de ${familia.nombre.toLowerCase()}`, href: ir("/estudio", { familia: familia.id }), lista: VIDEOS.filter((x) => x.estilo.familia === e.familia && x.id !== v.id).slice(0, 4) },
    {
      titulo: `Otros para ${rubro.nombre.toLowerCase()}`,
      href: ir("/estudio", { rubro: rubro.id }),
      lista: VIDEOS.filter((x) => x.estilo.rubros.includes(rubro.id) && x.estilo.familia !== e.familia).slice(0, 4),
    },
  ];

  return (
    <div className="ficha">
      <nav className="miga" aria-label="Dónde estás">
        <Link href={ir("/estudio")}>Estilos</Link>
        <Icono n="derecha" size={14} />
        <Link href={ir("/estudio", { familia: familia.id })}>{familia.nombre}</Link>
        <Icono n="derecha" size={14} />
        <span aria-current="page">{v.titulo}</span>
      </nav>

      <div className="ficha-frente">
        <div className="ficha-datos">
          <h1>{v.titulo}</h1>
          <p>
            {e.titulo} {suma} · {e.pro ? <span className="marca-pro">Pro</span> : "Gratis"}
          </p>
          <div className="fila">
            <Accion
              principal
              pro={e.pro}
              hacer={async () => {
                await navigator.clipboard.writeText(json);
                return "Prompt copiado. Pegalo en tu asistente.";
              }}
            >
              <Icono n="copiar" /> Copiar prompt
            </Accion>
            <Link href={ir("/estudio/taller", { video: v.id })} className="btn segundo">
              Abrir en el taller
            </Link>
          </div>
          <Saldo />
        </div>
        <Lienzo cfg={cfg} ancho={f.ancho} alto={f.alto} controles etiqueta={v.titulo} />
      </div>

      <div className="ficha-cuerpo">
        <div>
          <section>
            <h2>Sobre este estilo</h2>
            <p>{e.resumen}</p>
            <p>Va bien para: {e.paraQue.toLowerCase()}</p>
            {e.movimiento && (
              <ul className="ficha-mueve">
                {e.movimiento.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2>Cómo lo explica</h2>
            <ol className="ficha-guion">
              {cfg.escenas.map((s, i) => (
                <li key={i}>
                  <span>{s.rol}</span>
                  <div>
                    <b>{s.texto}</b>
                    {i > 0 && <p>{e.pasos[i - 1].accion}</p>}
                  </div>
                  <small>{segundos(s.dur)}</small>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2>Prompt</h2>
            <p>Pegalo en Claude, ChatGPT o Cursor y tu asistente arma el video en un archivo HTML.</p>
            <div className="codigo">
              <header>{v.id}.json</header>
              {cerrado ? (
                <div className="codigo-cerrado">
                  <pre aria-hidden="true">{json.split("\n").slice(0, 10).join("\n")}</pre>
                  <p>
                    El prompt completo de este estilo es parte de Pro.
                    <Link href="/estudio/planes" className="btn">
                      Ver planes
                    </Link>
                  </p>
                </div>
              ) : (
                <pre tabIndex={0}>{json}</pre>
              )}
            </div>
          </section>
        </div>

        <aside>
          <h2>Etiquetas</h2>
          <div className="etiquetas">
            <Link href={ir("/estudio", { familia: familia.id })}>{familia.nombre}</Link>
            {RUBROS.filter((r) => e.rubros.includes(r.id)).map((r) => (
              <Link key={r.id} href={ir("/estudio", { rubro: r.id })}>
                {r.nombre}
              </Link>
            ))}
            {CLIMAS.filter((c) => e.climas.includes(c.id)).map((c) => (
              <Link key={c.id} href={ir("/estudio", { clima: c.id })}>
                {c.nombre}
              </Link>
            ))}
          </div>
          <dl>
            {e.textura && (
              <>
                <dt>Material</dt>
                <dd>{e.textura}</dd>
              </>
            )}
            <dt>Letra</dt>
            <dd>{e.fuentes.map((x) => x.split(":")[0]).join(", ")}</dd>
            <dt>Colores</dt>
            <dd className="ficha-colores">
              {cfg.paleta.map((c, i) => (
                <i key={i} style={{ background: c }} title={c} />
              ))}
            </dd>
          </dl>
          <button type="button" className="btn segundo ancho" aria-pressed={guardados.tiene(v.id)} onClick={() => guardados.alternar(v.id)}>
            <Icono n="guardar" lleno={guardados.tiene(v.id)} /> {guardados.tiene(v.id) ? "Guardado" : "Guardar"}
          </button>
          <Accion
            pro={e.pro}
            hacer={async () => {
              bajar(`motor-${v.id}.html`, new Blob([await motorHTML(cfg, f)], { type: "text/html" }));
              return "Motor descargado. Abrilo con doble clic.";
            }}
          >
            <Icono n="bajar" /> Bajar motor
          </Accion>
        </aside>
      </div>

      {otros.map((o) => (
        <section key={o.titulo} className="ficha-otros">
          <header>
            <h2>{o.titulo}</h2>
            <Link href={o.href}>
              Ver todos <Icono n="derecha" size={14} />
            </Link>
          </header>
          <ul className="muro cuatro">
            {o.lista.map((x) => (
              <Tarjeta key={x.id} video={x} fijo />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
