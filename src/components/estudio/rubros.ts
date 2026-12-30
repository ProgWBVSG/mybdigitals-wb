import type { Escena } from "./motor";

/* Un rubro = qué se dibuja, un guion entero para arrancar y los estilos que mejor le quedan (el primero es el de la receta). */
export type Rubro = {
  id: string;
  nombre: string;
  /* cómo lo busca la gente */
  claves: string;
  dibujo: string;
  frase: string;
  estilos: [string, string, string];
  guion: string;
  consejo: string;
  escenas: Escena[];
};

const e = (rol: string, dibujo: string, texto: string, dur = 3.4): Escena => ({ rol, dibujo, texto, dur });

export const RUBROS: Rubro[] = [
  {
    id: "cafeteria", claves: "cafe cafeteria panaderia pasteleria brunch desayuno merienda", nombre: "Cafetería", dibujo: "taza", frase: "El primer café de la mañana",
    estilos: ["acuarela", "grabado", "plastilina"], guion: "historia",
    consejo: "Publicalo antes de las nueve, cuando la gente decide dónde desayunar.",
    escenas: [e("Escena", "taza", "Dormiste poco y hoy arrancás temprano"), e("Traba", "texto", "El café de casa no alcanza", 2.8), e("Salida", "taza", "Acá te lo servimos recién molido"), e("Cierre", "texto", "Abrimos a las ocho", 2.8)],
  },
  {
    id: "barberia", claves: "barberia barbero peluqueria pelo corte cortes salon estilista", nombre: "Barbería", dibujo: "tijera", frase: "Reservá tu turno en un minuto",
    estilos: ["noir", "neon", "comic"], guion: "problema",
    consejo: "Poné el link de reservas en el primer comentario y nombralo en el cierre.",
    escenas: [e("Gancho", "tijera", "¿Otra vez esperando para cortarte?"), e("Costo", "texto", "Se te va media tarde en el sillón", 2.8), e("Solución", "celular", "Elegís día, hora y barbero"), e("Cierre", "tijera", "Reservá desde el link")],
  },
  {
    id: "bar", claves: "bar boliche trago tragos cerveza cerveceria pub fiesta", nombre: "Bar", dibujo: "copa", frase: "Hoy, tragos dos por uno",
    estilos: ["neon", "noir", "comic"], guion: "lista",
    consejo: "Subilo el mismo día, entre las seis y las ocho de la tarde.",
    escenas: [e("Gancho", "copa", "Hoy no te quedes en casa"), e("Punto 1", "texto", "Dos por uno hasta las once", 2.8), e("Punto 2", "megafono", "Música en vivo desde las diez"), e("Cierre", "copa", "Reservá tu mesa")],
  },
  {
    id: "gimnasio", claves: "gimnasio gym entrenar entrenador deporte fitness crossfit", nombre: "Gimnasio", dibujo: "mancuerna", frase: "Tu primera clase es gratis",
    estilos: ["comic", "pixel", "neon"], guion: "mito",
    consejo: "Una sola objeción por video. Si querés contestar otra, hacé otro video.",
    escenas: [e("Mito", "texto", "“No tengo tiempo para entrenar”", 3), e("Giro", "mancuerna", "Con cuarenta minutos alcanza"), e("Prueba", "celular", "Tenés la rutina en el celular"), e("Cierre", "mancuerna", "La primera clase es gratis")],
  },
  {
    id: "inmobiliaria", claves: "inmobiliaria casa casas departamento propiedad propiedades alquiler alquileres", nombre: "Inmobiliaria", dibujo: "casa", frase: "Tu próxima casa está en este barrio",
    estilos: ["plano", "diorama", "vector"], guion: "lista",
    consejo: "Un dato por escena: metros, ambientes, distancia. Nunca los tres juntos.",
    escenas: [e("Gancho", "casa", "Tres cosas para mirar antes de comprar"), e("Punto 1", "texto", "A qué hora le da el sol", 2.8), e("Punto 2", "casa", "Quién construyó y en qué año"), e("Punto 3", "texto", "Cuánto se paga de expensas", 2.8), e("Cierre", "celular", "Escribinos y la visitamos")],
  },
  {
    id: "tienda", claves: "tienda ropa negocio local moda indumentaria comercio shopping", nombre: "Tienda", dibujo: "bolsa", frase: "Llegó la ropa de verano",
    estilos: ["diorama", "vector", "comic"], guion: "antes",
    consejo: "Decí la forma de pago en pantalla, así no tienen que preguntarla por mensaje.",
    escenas: [e("Antes", "texto", "Abriste el placard y no hay nada para el calor", 3.2), e("Después", "bolsa", "Llegó la ropa de verano"), e("Cómo", "celular", "Elegís por el catálogo y te la enviamos"), e("Cierre", "bolsa", "Todo en tres cuotas")],
  },
  {
    id: "eventos", claves: "evento eventos casamiento boda cumple cumpleanos quince fiesta invitacion", nombre: "Eventos", dibujo: "regalo", frase: "Guardá la fecha",
    estilos: ["plastilina", "diorama", "acuarela"], guion: "pasos",
    consejo: "La fecha va en la primera escena y se repite en la última.",
    escenas: [e("Promesa", "regalo", "Guardá la fecha: sábado doce"), e("Paso 1", "copa", "Recepción a las nueve"), e("Paso 2", "texto", "Vestimenta elegante sport", 2.8), e("Cierre", "celular", "Confirmá desde el link")],
  },
  {
    id: "app", claves: "app aplicacion software sistema tecnologia startup", nombre: "App o software", dibujo: "celular", frase: "Contestá todos los mensajes",
    estilos: ["pixel", "vector", "plano"], guion: "problema",
    consejo: "Mostrá la pantalla real después del segundo tres. Antes, el problema.",
    escenas: [e("Gancho", "celular", "Te escriben y contestás tarde"), e("Costo", "texto", "El que pregunta se va con otro", 2.8), e("Solución", "celular", "La app responde y toma el pedido"), e("Cierre", "megafono", "Probala con tu negocio")],
  },
  {
    id: "cursos", claves: "curso cursos clase clases taller academia escuela docente profesor", nombre: "Cursos", dibujo: "megafono", frase: "Abrió la inscripción",
    estilos: ["pizarra", "vector", "comic"], guion: "pasos",
    consejo: "Enseñá algo útil en el video. El que aprende gratis, después paga.",
    escenas: [e("Promesa", "megafono", "Hacé tu primera portada hoy"), e("Paso 1", "texto", "Elegí un solo dato", 2.8), e("Paso 2", "texto", "Ponelo enorme", 2.6), e("Paso 3", "texto", "Sacá todo lo demás", 2.8), e("Cierre", "megafono", "El curso abre el lunes")],
  },
];

/* Filtros del muro: cada estilo dice en catalogo.json cuáles le tocan. */
export const CLIMAS = [
  { id: "calido", nombre: "Cálido" },
  { id: "nocturno", nombre: "Nocturno" },
  { id: "divertido", nombre: "Divertido" },
  { id: "serio", nombre: "Serio" },
  { id: "artesanal", nombre: "Artesanal" },
  { id: "claro", nombre: "Fácil de seguir" },
];

/* Color que manda en la pantalla, no el de la paleta entera. */
export const COLORES = [
  { id: "negro", nombre: "Negro", hex: "#0b0b0c" },
  { id: "blanco", nombre: "Claro", hex: "#f3eee0" },
  { id: "azul", nombre: "Azul", hex: "#2f74d0" },
  { id: "verde", nombre: "Verde", hex: "#3f9a63" },
  { id: "amarillo", nombre: "Amarillo", hex: "#ffd23f" },
  { id: "naranja", nombre: "Naranja", hex: "#f28a2e" },
  { id: "rojo", nombre: "Rojo", hex: "#d1372a" },
  { id: "rosa", nombre: "Rosa", hex: "#ff5c8a" },
  { id: "violeta", nombre: "Violeta", hex: "#7a4fd0" },
];
