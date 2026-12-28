import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Qué datos maneja MYB Digitals, para qué los usa y cómo pedir que los borremos.",
  alternates: { canonical: "/privacidad" },
};

const CORREO = "digitalmatiybenja@gmail.com";
const WHATSAPP = "https://wa.me/5493513781063";

const titulo = "mt-10 mb-3 text-xl font-bold text-white scroll-mt-28";
const lista = "list-disc space-y-2 pl-5";
const enlace = "text-white underline underline-offset-4";

export default function Privacidad() {
  return (
    <article className="mx-auto w-full max-w-2xl px-5 pt-32 pb-20 leading-relaxed text-gray-300">
      <h1 className="text-3xl font-black text-white sm:text-4xl">Política de privacidad</h1>
      <p className="mt-3 text-sm text-gray-400">
        Última actualización: <time dateTime="2026-12-28">28 de diciembre de 2026</time>
      </p>
      <p className="mt-6">
        MYB Digitals es un estudio de desarrollo web y automatizaciones de Córdoba, Argentina. Acá te
        contamos qué datos tuyos manejamos en este sitio y en nuestros chats de WhatsApp.
      </p>
      <p className="mt-4">
        MYB Digitals es el nombre comercial de Benjamin Guillermo Vidal Sanchez, que dirige el estudio
        junto con Matías König.
      </p>

      <h2 className={titulo}>Qué datos recibimos</h2>
      <ul className={lista}>
        <li>Tu nombre, tu número de teléfono y lo que nos escribas o envíes por WhatsApp o Instagram.</li>
        <li>Lo que cargues en un turno, una reserva, una tarjeta o una confirmación de invitación.</li>
        <li>Datos técnicos de la conexión, como la dirección IP, que registra nuestro proveedor de alojamiento.</li>
      </ul>

      <h2 className={titulo}>Para qué los usamos</h2>
      <p>
        Para responder tus consultas, gestionar turnos y reservas, mandarte recordatorios que pediste y
        prestar el servicio contratado. No vendemos tus datos ni se los damos a terceros para que te hagan
        publicidad.
      </p>

      <h2 className={titulo}>Asistente automático en WhatsApp</h2>
      <p>
        Cuando nos escribís, puede responderte un asistente con inteligencia artificial. Para armar la
        respuesta, tus mensajes pasan por el proveedor de esa tecnología. Si preferís hablar con una
        persona, pedilo en el chat.
      </p>

      <h2 className={titulo}>Cuando trabajamos para otro negocio</h2>
      <p>
        Si le escribís o le sacás un turno a un comercio que usa nuestro sistema, los datos son de ese
        comercio y nosotros los procesamos por encargo suyo.
      </p>

      <h2 className={titulo}>Quiénes intervienen</h2>
      <p>
        Usamos servicios de otras empresas para funcionar: Meta (WhatsApp e Instagram) y proveedores de
        alojamiento, base de datos e inteligencia artificial. Algunos están fuera de Argentina.
      </p>

      <h2 className={titulo}>Datos guardados en tu dispositivo</h2>
      <p>
        Algunas tarjetas y demostraciones guardan información en tu propio navegador para recordar tu
        turno o tus sellos. La borrás limpiando los datos del sitio. No usamos cookies de publicidad ni de
        seguimiento.
      </p>

      <h2 className={titulo}>Cuánto tiempo los guardamos</h2>
      <p>El tiempo necesario para atenderte o prestar el servicio, o el que exija la ley.</p>

      <h2 id="borrar-datos" className={titulo}>Cómo ver, corregir o borrar tus datos</h2>
      <p>
        Escribinos a{" "}
        <a className={enlace} href={`mailto:${CORREO}`}>{CORREO}</a> o por{" "}
        <a className={enlace} href={WHATSAPP}>WhatsApp</a> y decinos qué querés hacer. Es gratis. Podemos
        pedirte que confirmes que sos el titular del número o del correo.
      </p>
      <p className="mt-4">
        La Agencia de Acceso a la Información Pública, como órgano de control de la Ley 25.326, atiende
        las denuncias y reclamos de quienes resulten afectados en sus derechos por el incumplimiento de las
        normas de protección de datos personales.
      </p>

      <h2 className={titulo}>Cambios</h2>
      <p>Si cambiamos esta política, publicamos la versión nueva en esta página con su fecha.</p>
    </article>
  );
}
