"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { Saldo } from "@/components/estudio/cuota";
import { buscarEdicion, EDICIONES, USOS } from "@/components/estudio/ediciones";
import { useGuardados } from "@/components/estudio/guardados";
import { Icono } from "@/components/estudio/Iconos";
import { PedidoEdicion } from "@/components/estudio/PedidoEdicion";
import { useIr, usePedido } from "@/components/estudio/pedido";
import { Reproductor, type Mando } from "@/components/estudio/Reproductor";
import { SegundoASegundo, tramoEn } from "@/components/estudio/SegundoASegundo";
import { claveEdicion, TarjetaEdicion } from "@/components/estudio/TarjetaEdicion";

const legible = (f: string) => f.split(":")[0].replace(/\+/g, " ");

export function FichaEdicion({ id }: { id: string }) {
  const e = buscarEdicion(id)!;
  const { frase, acento } = usePedido();
  const guardados = useGuardados();
  const ir = useIr();
  const mando = useRef<Mando>(null);
  const [tramo, setTramo] = useState(0);
  const alTiempo = useCallback((t: number) => setTramo(tramoEn(e, t)), [e]);
  const uso = USOS.find((u) => u.id === e.usos[0])!;
  const clave = claveEdicion(e.id);
  const otras = EDICIONES.filter((x) => x.id !== e.id && x.usos.includes(uso.id)).slice(0, 4);

  const partes: [string, string][] = [
    ["Cortes", e.cortes],
    ["Encuadre", e.encuadre],
    ["Letra", e.letra],
    ["Color", e.color],
    ["Sonido", `${e.sonido} La muestra va sin audio.`],
  ];

  return (
    <div className="ficha ficha-edicion">
      <nav className="miga" aria-label="Dónde estás">
        <Link href={ir("/estudio/ediciones")}>Ediciones</Link>
        <Icono n="derecha" size={14} />
        <Link href={ir("/estudio/ediciones", { uso: uso.id })}>{uso.nombre}</Link>
        <Icono n="derecha" size={14} />
        <span aria-current="page">{e.nombre}</span>
      </nav>

      <div className="ficha-frente">
        <Reproductor e={e} frase={frase} acento={acento} controles mando={mando} alTiempo={alTiempo} />
        <div className="ficha-datos">
          <h1>{e.nombre}</h1>
          <p>{e.hace}</p>
          <p>
            {e.viene} {e.pro ? <span className="marca-pro">Pro</span> : "Gratis."}
          </p>
          <div className="fila">
            <a href="#pedido" className="btn">
              <Icono n="copiar" /> Ir al prompt
            </a>
            <button type="button" className="btn segundo" aria-pressed={guardados.tiene(clave)} onClick={() => guardados.alternar(clave)}>
              <Icono n="guardar" lleno={guardados.tiene(clave)} /> {guardados.tiene(clave) ? "Guardada" : "Guardar"}
            </button>
          </div>
          <Saldo />
          <h2>Qué pasa en cada segundo</h2>
          <SegundoASegundo e={e} tramo={tramo} ir={(s) => mando.current?.ir(s)} />
        </div>
      </div>

      <div className="ficha-cuerpo">
        <div>
          <section>
            <h2>Cómo está armada</h2>
            <dl className="armado">
              {partes.map(([n, d]) => (
                <div key={n}>
                  <dt>{n}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
              <div>
                <dt>Elementos</dt>
                <dd>
                  <ul>
                    {e.elementos.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </section>
          <section id="pedido">
            <h2>Hacela con tu video</h2>
            <PedidoEdicion e={e} frase={frase} acento={acento} />
          </section>
        </div>
        <aside>
          <h2>Cuándo conviene</h2>
          <p>{e.sirve}</p>
          <h2>Cuándo no</h2>
          <p>{e.evita}</p>
          <h2>Errores comunes</h2>
          <ul>
            {e.no.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h2>Letras</h2>
          <p>
            {[...new Set(e.fuentes.map(legible))].map((f, i) => (
              <span key={f}>
                {i > 0 && ", "}
                <a href={`https://fonts.google.com/specimen/${f.replace(/ /g, "+")}`} target="_blank" rel="noreferrer">
                  {f}
                </a>
              </span>
            ))}
            . Gratis en Google Fonts.
          </p>
        </aside>
      </div>

      <section className="ficha-otros">
        <header>
          <h2>Más {uso.nombre.toLowerCase()}</h2>
          <Link href={ir("/estudio/ediciones", { uso: uso.id })}>
            Ver todas <Icono n="derecha" size={14} />
          </Link>
        </header>
        <ul className="muro cuatro">
          {otras.map((x) => (
            <TarjetaEdicion key={x.id} e={x} fijo />
          ))}
        </ul>
      </section>
    </div>
  );
}
