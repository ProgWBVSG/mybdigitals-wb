import { EDICIONES } from "@/components/estudio/ediciones";
import type { Metadata } from "next";
import Link from "next/link";
import { ESTILOS } from "@/components/estudio/catalogo";
import { PRECIO_PRO, USOS_GRATIS_POR_DIA } from "@/components/estudio/datos";
import { ModoEquipo } from "./ModoEquipo";

export const metadata: Metadata = { title: "Planes" };

const gratis = ESTILOS.filter((e) => !e.pro).length;

const PREGUNTAS = [
  ["¿Con qué asistente funciona el prompt?", "Con Claude, ChatGPT o Cursor. Lo pegás en un chat nuevo y el asistente arma el video en un archivo HTML. Si no usás ninguno, bajá el motor: se abre con doble clic."],
  ["¿El video sale con sonido?", "No. Sale la imagen y el texto. La voz y la música las sumás después en CapCut o en el editor que uses."],
  ["¿Puedo cambiar los textos, la duración y el formato?", "Sí, en el taller: cambiás el título, cada paso, cuánto dura, tu color y si es vertical, cuadrado u horizontal. En 12 estilos también podés armar las escenas de cero."],
  ["¿Anda en el celular?", "Mirar, probar y copiar, sí. Para grabar el video conviene la compu con Chrome o Edge."],
];

export default function PlanesPage() {
  return (
    <div className="seccion">
      <div className="titulo">
        <h1>Planes</h1>
        <p className="suave">Mirar y probar es libre. Se paga por llevarte todo sin límite.</p>
      </div>

      <div className="planes">
        <section className="plan">
          <h2>Gratis</h2>
          <p className="precio">US$0</p>
          <ul>
            <li>Todas las muestras, el taller y las guías</li>
            <li>
              {USOS_GRATIS_POR_DIA} descargas o copias por día (video, motor o prompt)
            </li>
            <li>{gratis} estilos con su motor y su prompt</li>
            <li>{EDICIONES.filter((e) => !e.pro).length} ediciones con su prompt y sus pasos</li>
            <li>Sin tarjeta y sin marca de agua</li>
          </ul>
          <Link href="/estudio" className="btn segundo">
            Empezar
          </Link>
        </section>
        <section className="plan destacado">
          <h2>Pro</h2>
          <p className="precio">
            US${PRECIO_PRO}
            <small>pago único</small>
          </p>
          <ul>
            <li>Los {ESTILOS.length} estilos, con motor y prompt</li>
            <li>Las {EDICIONES.length} ediciones, con prompt y pasos</li>
            <li>Descargas y copias sin límite</li>
            <li>Los estilos nuevos que salgan durante un año</li>
            <li>Uso en videos para tus clientes</li>
          </ul>
          <button type="button" className="btn" disabled style={{ cursor: "not-allowed" }}>
            El pago todavía no está habilitado
          </button>
        </section>
      </div>

      <p className="suave nota-planes">
        Para usar los prompts necesitás tu propio asistente de IA. El taller y los motores funcionan sin ninguna suscripción.
      </p>

      <section className="preguntas">
        <h2>Preguntas</h2>
        {PREGUNTAS.map(([p, r]) => (
          <details key={p}>
            <summary>{p}</summary>
            <p>{r}</p>
          </details>
        ))}
      </section>

      {process.env.NODE_ENV !== "production" && <ModoEquipo />}
    </div>
  );
}
