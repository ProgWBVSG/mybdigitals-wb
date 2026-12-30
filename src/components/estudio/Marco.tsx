"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FAMILIAS } from "./catalogo";
import { MARCA } from "./datos";
import { EDICIONES } from "./ediciones";
import { useGuardados } from "./guardados";
import { Icono, type NombreIcono } from "./Iconos";
import { cambiarPedido, LARGO_FRASE, useIr, usePedido, VISTAS } from "./pedido";
import { RUBROS } from "./rubros";
import { VIDEOS } from "./videos";

const SECCIONES = [
  ["/estudio", "Estilos"],
  ["/estudio/ediciones", "Ediciones"],
  ["/estudio/guiones", "Guiones"],
  ["/estudio/camara", "Cámaras"],
  ["/estudio/luces", "Luces"],
  ["/estudio/tipografias", "Tipografías"],
];

const DE_RUBRO: Record<string, NombreIcono> = {
  cafeteria: "taza",
  barberia: "tijera",
  bar: "copa",
  gimnasio: "mancuerna",
  inmobiliaria: "casa",
  tienda: "bolsa",
  eventos: "regalo",
  app: "celular",
  cursos: "megafono",
};

const ACENTOS = ["e5484d", "f28a2e", "ffd23f", "2f9e6e", "2f74d0", "b455e0"];

/** Texto que se escribe en la dirección al dejar de tipear, para no rehacer el muro en cada tecla. */
export function Campo({ param, valor, alEntrar, ...resto }: { param: string; valor: string; alEntrar?: (v: string) => void } & Omit<React.ComponentProps<"input">, "onChange" | "value">) {
  const [texto, setTexto] = useState(valor);
  const [visto, setVisto] = useState(valor);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  /* si cambió desde otro lado (un link, el botón de borrar), el campo lo sigue */
  if (visto !== valor) {
    setVisto(valor);
    if (valor !== texto.trim()) setTexto(valor);
  }
  useEffect(() => () => clearTimeout(espera.current), []);
  return (
    <input
      {...resto}
      value={texto}
      autoComplete="off"
      spellCheck={false}
      onChange={(ev) => {
        const v = ev.target.value;
        setTexto(v);
        clearTimeout(espera.current);
        if (!alEntrar) espera.current = setTimeout(() => cambiarPedido({ [param]: v.trim() || null }), 260);
      }}
      onKeyDown={(ev) => {
        if (ev.key !== "Enter") return;
        if (alEntrar) alEntrar(texto.trim());
        else ev.currentTarget.blur();
      }}
    />
  );
}

/** Buscador del muro. Fuera del muro, Enter lleva a los resultados. */
function Busca({ id, atajo }: { id: string; atajo?: boolean }) {
  const { q } = usePedido();
  const enEdiciones = usePathname().startsWith("/estudio/ediciones");
  const enMuro = ["/estudio", "/estudio/ediciones"].includes(usePathname());
  const que = enEdiciones ? "Buscar ediciones" : "Buscar estilos";
  const router = useRouter();
  const ref = useRef<HTMLLabelElement>(null);

  useEffect(() => {
    if (!atajo) return;
    const tecla = (e: KeyboardEvent) => {
      const escribiendo = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !escribiendo)) {
        if (document.querySelector("dialog[open]")) return;
        e.preventDefault();
        const campo = ref.current?.querySelector("input");
        campo?.focus();
        campo?.select();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [atajo]);

  return (
    <label className="busca" htmlFor={id} ref={ref}>
      <Icono n="lupa" />
      <Campo
        id={id}
        param="q"
        valor={q}
        type="search"
        aria-label={que}
        placeholder={`${que}…`}
        alEntrar={enMuro ? undefined : (v) => router.push(`/estudio${enEdiciones ? "/ediciones" : ""}?q=${encodeURIComponent(v)}`)}
      />
      {atajo && <kbd>/</kbd>}
    </label>
  );
}

/** La frase y el color de la persona, aplicados a todos los videos a la vez. */
function MiMarca() {
  const { frase, acento } = usePedido();
  return (
    <section className="marca" aria-label="Mi marca">
      <div className="marca-cabeza">
        <h2>Mi marca</h2>
        {(frase || acento) && (
          <button type="button" onClick={() => cambiarPedido({ frase: null, acento: null })}>
            Borrar
          </button>
        )}
      </div>
      <p>Tu frase y tu color en todas las muestras.</p>
      <Campo param="frase" valor={frase} type="text" aria-label="Tu frase" placeholder="Escribí tu frase…" maxLength={LARGO_FRASE} />
      <div className="marca-colores" role="group" aria-label="Tu color">
        {ACENTOS.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={acento === `#${c}`}
            aria-label={`Color #${c}`}
            style={{ background: `#${c}` }}
            onClick={() => cambiarPedido({ acento: acento === `#${c}` ? null : c })}
          />
        ))}
        <label title="Otro color">
          <input type="color" aria-label="Otro color" value={acento || "#ffffff"} onChange={(ev) => cambiarPedido({ acento: ev.target.value.slice(1) })} />
          <Icono n="mas" size={14} />
        </label>
      </div>
    </section>
  );
}

function Lateral({ cerrar }: { cerrar?: () => void }) {
  const ruta = usePathname();
  const { rubro, familia, guardados: verGuardados } = usePedido();
  const { lista } = useGuardados();
  const ir = useIr();
  const enMuro = ruta === "/estudio";

  const fila = (clave: string, href: string, actual: boolean, icono: React.ReactNode, nombre: string, n?: number) => (
    <Link key={clave} href={href} className="fila-lateral" aria-current={actual ? "page" : undefined} onClick={cerrar}>
      {icono}
      <span>{nombre}</span>
      {n !== undefined && <small>{n}</small>}
    </Link>
  );

  return (
    <>
      <div className="lateral-fijo">
        <Link href="/estudio" className="logo" translate="no" onClick={cerrar}>
          {MARCA}
        </Link>
        {!cerrar && <Busca id="busca-lateral" atajo />}
        <Link href="/estudio/taller" className="btn ancho" onClick={cerrar}>
          <Icono n="mas" /> Crear video
        </Link>
      </div>
      <nav className="lateral-lista" aria-label="Estilos">
        {fila("todos", ir("/estudio"), enMuro && !rubro && !familia && !verGuardados, <Icono n="video" />, "Todos los estilos", VIDEOS.length)}
        {fila("ediciones", ir("/estudio/ediciones"), ruta.startsWith("/estudio/ediciones"), <Icono n="tijera" />, "Ediciones", EDICIONES.length)}
        {fila("guardados", ir("/estudio", { guardados: "1" }), enMuro && verGuardados, <Icono n="guardar" />, "Guardados", lista.length)}
        <h3>Familias</h3>
        {FAMILIAS.map((f) =>
          fila(f.id, ir("/estudio", { familia: f.id }), enMuro && familia?.id === f.id, <Icono n={f.icono} />, f.nombre, VIDEOS.filter((v) => v.estilo.familia === f.nombre).length),
        )}
        <h3>Para tu rubro</h3>
        {RUBROS.map((r) =>
          fila(r.id, ir("/estudio", { rubro: r.id }), enMuro && rubro?.id === r.id, <Icono n={DE_RUBRO[r.id]} />, r.nombre, VIDEOS.filter((v) => v.estilo.rubros.includes(r.id)).length),
        )}
        <h3>Más</h3>
        <div className="solo-cajon">{SECCIONES.slice(2).map(([href, nombre]) => fila(href, href, ruta === href, <Icono n="derecha" />, nombre))}</div>
        {fila("comunidad", "/estudio/comunidad", ruta === "/estudio/comunidad", <Icono n="derecha" />, "Comunidad")}
        {fila("planes", "/estudio/planes", ruta === "/estudio/planes", <Icono n="derecha" />, "Planes y preguntas")}
      </nav>
      {(enMuro || ruta.startsWith("/estudio/videos/") || ruta.startsWith("/estudio/ediciones")) && <MiMarca />}
    </>
  );
}

/** El marco de la aplicación: barra lateral, barra de arriba y, en el celular, buscador abajo con cajón. */
export function Marco({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();
  const { formato } = usePedido();
  const enMuro = ruta === "/estudio";
  const cajon = useRef<HTMLDialogElement>(null);

  return (
    <div className="marco">
      <a href="#contenido" className="saltar">
        Ir al contenido
      </a>
      <aside className="lateral">
        <Lateral />
      </aside>
      <div className="cuerpo">
        <header className="superior">
          <Link href="/estudio" className="logo" translate="no">
            {MARCA}
          </Link>
          <nav className="secciones" aria-label="Secciones">
            {SECCIONES.map(([href, nombre]) => (
              <Link key={href} href={href} aria-current={ruta === href || (href === "/estudio" && ruta.startsWith("/estudio/videos")) || (href === "/estudio/ediciones" && ruta.startsWith(href)) ? "page" : undefined}>
                {nombre}
              </Link>
            ))}
          </nav>
          {enMuro && (
            <div className="formatos" role="group" aria-label="Formato">
              {VISTAS.map((f, i) => (
                <button key={f.id} type="button" aria-pressed={formato === f} title={f.donde} onClick={() => cambiarPedido({ formato: i ? f.id : null })}>
                  <i style={{ aspectRatio: `${f.ancho} / ${f.alto}` }} aria-hidden="true" />
                  {f.id.replace("x", ":")}
                </button>
              ))}
            </div>
          )}
          <div className="superior-der">
            <Link href="/estudio/taller" className="sutil" aria-current={ruta === "/estudio/taller" ? "page" : undefined}>
              <Icono n="lapiz" /> Taller
            </Link>
            <Link href="/estudio/planes" className="btn" aria-label="Pasar a Pro">
              <span>Pasar a</span> Pro
            </Link>
          </div>
        </header>
        <main id="contenido" className={enMuro || ruta === "/estudio/ediciones" ? "en-muro" : ""}>
          {children}
        </main>
      </div>

      <div className="inferior">
        <Busca id="busca-abajo" />
        <button type="button" onClick={() => cajon.current?.showModal()}>
          <Icono n="menu" /> Categorías
        </button>
      </div>
      <dialog
        ref={cajon}
        className="cajon"
        aria-label="Categorías"
        onClick={(ev) => {
          if (ev.target === cajon.current) cajon.current?.close();
        }}
      >
        <button type="button" className="icono cajon-cerrar" aria-label="Cerrar" onClick={() => cajon.current?.close()}>
          <Icono n="cerrar" size={20} />
        </button>
        <Lateral cerrar={() => cajon.current?.close()} />
      </dialog>
    </div>
  );
}
