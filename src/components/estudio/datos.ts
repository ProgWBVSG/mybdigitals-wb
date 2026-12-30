/* Contenido de las guías y del taller. Los estilos de la biblioteca están en catalogo.ts. */

export const MARCA = "Estudio MYB";

/* Precio y límite gratis en un solo lugar. */
export const PRECIO_PRO = 29;
export const USOS_GRATIS_POR_DIA = 3;

export type EstiloLibre = {
  id: string;
  nombre: string;
  familia: "Ilustración" | "A mano" | "Papel e impresión" | "Cine y luz" | "Volumen" | "Juego" | "Datos y técnica";
  pro: boolean;
  resumen: string;
  paraQue: string;
  paleta: [string, string, string, string];
  fuente: string;
  camara: string;
  luz: string;
  textura: string;
  movimiento: string[];
  /* cómo se dibuja el mundo de este estilo (va al prompt) */
  dibujo: string;
};

/* Los 12 que en el taller aceptan escenas armadas a mano, con los dibujos de DIBUJOS. */
export const ESTILOS_LIBRES: EstiloLibre[] = [
  {
    id: "vector", nombre: "Ciencia en vector", familia: "Ilustración", pro: false,
    resumen: "Amanecer violeta, formas sin contorno con degradé y brillo.",
    paraQue: "Explicar procesos y datos con calidez.",
    paleta: ["#15205c", "#ffffff", "#f6a823", "#d6449a"], fuente: "Rubik", camara: "acercar", luz: "suave",
    textura: "Degradés suaves, sombra en media luna y destellos",
    movimiento: ["La abeja deja una estela de puntos", "Las cifras cuentan hacia abajo", "Barras que crecen con rebote"],
    dibujo: "ilustración vectorial sin contornos, degradés suaves, sombra en media luna, cielo de amanecer violeta a durazno con estrellas",
  },
  {
    id: "acuarela", nombre: "Acuarela", familia: "Ilustración", pro: false,
    resumen: "Manchas que se acumulan sobre papel, con el lápiz a la vista.",
    paraQue: "Historias tranquilas, salud, educación.",
    paleta: ["#f6f0e3", "#4a3426", "#e4572e", "#6aa6c8"], fuente: "Caveat", camara: "fija", luz: "suave",
    textura: "Papel de grano grueso y capas transparentes",
    movimiento: ["Primero el boceto en lápiz, después el color", "Cada mancha crece desde el centro", "El gráfico se pinta a medida que avanza"],
    dibujo: "acuarela con capas transparentes y bordes más oscuros, boceto en lápiz visible, papel de grano grueso",
  },
  {
    id: "sombras", nombre: "Teatro de sombras", familia: "Cine y luz", pro: false,
    resumen: "Títeres negros calados, con varillas, contra una tela iluminada.",
    paraQue: "Cuentos, leyendas, marcas con historia.",
    paleta: ["#140904", "#ffe7b0", "#f6aa4a", "#e0435c"], fuente: "Libre Baskerville", camara: "fija", luz: "contraluz",
    textura: "Tela con trama, luz cálida que parpadea",
    movimiento: ["Las piezas giran sobre sus pernos", "Las varillas se balancean", "La luz de atrás titila como una vela"],
    dibujo: "títeres de sombra negros con calados de color, varillas y pernos visibles, tela iluminada desde atrás en naranja",
  },
  {
    id: "pizarra", nombre: "Pizarra blanca", familia: "A mano", pro: false,
    resumen: "Un diagrama que se dibuja con marcador y queda armado al final.",
    paraQue: "Tutoriales, procesos, clases.",
    paleta: ["#eef1ef", "#1d1d1f", "#1f5fd6", "#d63a2f"], fuente: "Permanent Marker", camara: "fija", luz: "plana",
    textura: "Pizarra con reflejos y marcas de borrador",
    movimiento: ["Cada trazo se dibuja solo", "Una caja por paso, unidas con flechas", "Lo importante se encierra en rojo"],
    dibujo: "pizarra blanca, dibujos simples con marcador negro, cajas azules, flechas y círculos rojos",
  },
  {
    id: "noir", nombre: "Cine negro", familia: "Cine y luz", pro: true,
    resumen: "Blanco y negro, lluvia y persianas. Una sola cosa tiene color.",
    paraQue: "Misterios, revelaciones, antes y después.",
    paleta: ["#0b0b0c", "#f1f1ee", "#f0a81c", "#55555d"], fuente: "Special Elite", camara: "acercar", luz: "dura",
    textura: "Grano de película, lluvia y bandas de cine",
    movimiento: ["Un solo color que brilla en todo el gris", "El expediente se escribe a máquina", "La abeja se levanta el sombrero"],
    dibujo: "cine negro en blanco y negro, lluvia, sombra de persianas, faroles; un solo objeto en dorado",
  },
  {
    id: "pixel", nombre: "Pixel de 8 bits", familia: "Juego", pro: false,
    resumen: "Sprites de bloques, marcador de juego y diálogo que se tipea.",
    paraQue: "Juegos, tecnología, humor.",
    paleta: ["#5aa7ff", "#20142c", "#ffcc33", "#3cc85a"], fuente: "Press Start 2P", camara: "fija", luz: "plana",
    textura: "Bloques nítidos y cielo con tramado",
    movimiento: ["Todo se mueve a 12 cuadros por segundo", "La barra de néctar se llena", "El texto aparece letra por letra"],
    dibujo: "pixel art de 8 bits, sprites con contorno oscuro, cielo con tramado en bandas, piso de ladrillos, interfaz de videojuego",
  },
  {
    id: "plastilina", nombre: "Plastilina", familia: "Volumen", pro: true,
    resumen: "Masa con brillo suave, ojos saltones y movimiento cuadro a cuadro.",
    paraQue: "Infancia, comida, marcas simpáticas.",
    paleta: ["#ffd9b8", "#a8441f", "#ffc93a", "#ff7aa8"], fuente: "Fredoka", camara: "mano", luz: "suave",
    textura: "Masa mate con huellas y sombra de contacto",
    movimiento: ["12 cuadros por segundo con un temblor leve", "Las letras entran con rebote", "La gota de miel cae del cucharón"],
    dibujo: "animación en plastilina, formas redondeadas con brillo suave, ojos saltones, sombra de contacto, fondo de cartulina curva",
  },
  {
    id: "diorama", nombre: "Diorama de papel", familia: "Papel e impresión", pro: true,
    resumen: "Capas de papel con sombra entre ellas y personajes colgados de un hilo.",
    paraQue: "Marcas artesanales, regalos, eventos.",
    paleta: ["#f3ead8", "#26355e", "#f2b134", "#4f9e8c"], fuente: "DM Serif Display", camara: "paneo", luz: "suave",
    textura: "Papel cortado a tijera con relieve",
    movimiento: ["Las capas se mueven a distinta velocidad", "Todo lo que vuela cuelga de un hilo", "Las piezas saltan como en un libro desplegable"],
    dibujo: "diorama de papel en capas con sombra entre ellas, bordes cortados a tijera, personajes colgados de hilos",
  },
  {
    id: "neon", nombre: "Cartel de neón", familia: "Cine y luz", pro: true,
    resumen: "Tubos de vidrio sobre ladrillo que prenden y alternan como un cartel.",
    paraQue: "Noche, bares, lanzamientos.",
    paleta: ["#0f0c13", "#fff0f6", "#ff3d81", "#ffd23f"], fuente: "Syne", camara: "acercar", luz: "contraluz",
    textura: "Ladrillo oscuro y halo de luz",
    movimiento: ["Los tubos prenden con parpadeo", "Se anima alternando tubos, como los carteles reales", "Flechas con guiones que corren"],
    dibujo: "cartel de neón sobre pared de ladrillo, tubos con halo de color y centro blanco, grampas y cables",
  },
  {
    id: "plano", nombre: "Plano técnico", familia: "Datos y técnica", pro: true,
    resumen: "Lámina de ingeniería con cotas, cortes rayados y rótulo de plano.",
    paraQue: "Producto, ciencia, cómo funciona algo.",
    paleta: ["#17468a", "#ecf4ff", "#8fc4ff", "#123a78"], fuente: "IBM Plex Mono", camara: "paneo", luz: "plana",
    textura: "Papel azul con cuadrícula",
    movimiento: ["Cada línea se traza sola", "Las cotas y etiquetas aparecen al final", "La aguja del medidor baja"],
    dibujo: "plano técnico azul con cuadrícula, líneas blancas finas, cotas con flechas, cortes rayados y etiquetas",
  },
  {
    id: "grabado", nombre: "Grabado", familia: "Papel e impresión", pro: true,
    resumen: "Linóleo a dos tintas, con rayado y un rojo que no calza justo.",
    paraQue: "Oficios, gastronomía, marcas con tradición.",
    paleta: ["#efe6d2", "#1a1612", "#c8402a", "#efe6d2"], fuente: "Alfa Slab One", camara: "fija", luz: "plana",
    textura: "Papel crema, tinta con grano y registro corrido",
    movimiento: ["8 cuadros por segundo, como una tirada", "El rojo se corre unos píxeles en cada cuadro", "Sol con rayos que giran a saltos"],
    dibujo: "grabado en linóleo a dos tintas, negro y rojo, rayado para las sombras, marcas de gubia, cintas con texto",
  },
  {
    id: "comic", nombre: "Historieta", familia: "Papel e impresión", pro: false,
    resumen: "Viñetas con trama de puntos, globos de diálogo y onomatopeyas.",
    paraQue: "Humor, ganchos, antes y después.",
    paleta: ["#fffdf3", "#111111", "#ffd400", "#ff5c8a"], fuente: "Bangers", camara: "golpe", luz: "plana",
    textura: "Trama de puntos y contorno grueso",
    movimiento: ["La historia se parte en viñetas", "Los globos y estallidos entran con rebote", "Líneas de velocidad y de foco"],
    dibujo: "historieta con viñetas, contorno negro grueso, trama de puntos, globos de diálogo y onomatopeyas",
  },
];

export type Camara = { id: string; nombre: string; que: string; cuando: string; evitar: string };

export const CAMARAS: Camara[] = [
  { id: "fija", nombre: "Fija", que: "No se mueve. Todo el movimiento es del contenido.", cuando: "Texto largo, datos, pantallas.", evitar: "Dos escenas seguidas sin nada que cambie." },
  { id: "acercar", nombre: "Acercamiento", que: "Avanza despacio hacia el centro.", cuando: "Subir la tensión antes de la respuesta.", evitar: "Usarlo en todas las escenas." },
  { id: "alejar", nombre: "Alejamiento", que: "Arranca cerca y va abriendo.", cuando: "Cierres y revelar el contexto.", evitar: "Ganchos: quita urgencia." },
  { id: "paneo", nombre: "Paneo", que: "Se desliza en horizontal.", cuando: "Recorrer una secuencia o una línea de tiempo.", evitar: "Texto ancho que se sale del cuadro." },
  { id: "cabeceo", nombre: "Cabeceo", que: "Sube o baja en vertical.", cuando: "Listas y formatos 9:16.", evitar: "Combinarlo con subtítulos abajo." },
  { id: "holandes", nombre: "Ángulo holandés", que: "Cuadro inclinado que se va enderezando.", cuando: "Algo está mal y se va a resolver.", evitar: "Marcas formales." },
  { id: "mano", nombre: "Cámara en mano", que: "Temblor leve y continuo.", cuando: "Sensación de real, sin producción.", evitar: "Números chicos que hay que leer." },
  { id: "golpe", nombre: "Golpe de zoom", que: "Entra grande y frena en seco.", cuando: "Cambios de idea y remates.", evitar: "Más de una vez cada dos segundos." },
  { id: "latigo", nombre: "Barrido", que: "La escena entra y sale de costado a toda velocidad.", cuando: "Listas y antes y después.", evitar: "Escenas de menos de un segundo." },
  { id: "orbita", nombre: "Órbita", que: "Rodea el centro con una leve perspectiva.", cuando: "Productos y maquetas.", evitar: "Bloques grandes de texto." },
];

export type Luz = { id: string; nombre: string; que: string; cuando: string; prompt: string };

export const LUCES: Luz[] = [
  { id: "dura", nombre: "Lateral dura", que: "Una fuente chica y directa: borde de sombra nítido.", cuando: "Carácter, contraste, producto con textura.", prompt: "luz principal lateral dura, sombra proyectada de borde definido" },
  { id: "suave", nombre: "Difusa", que: "Fuente grande: la sombra se desarma y la forma se lee suave.", cuando: "Piel, comida, salud.", prompt: "luz difusa amplia, transición suave entre luz y sombra" },
  { id: "contraluz", nombre: "Contraluz", que: "La luz viene de atrás y dibuja solo el borde.", cuando: "Misterio, lanzamientos, noche.", prompt: "objeto a contraluz con borde de color, frente casi a oscuras" },
  { id: "cenital", nombre: "Cenital", que: "Desde arriba. La sombra queda justo debajo.", cuando: "Escenario, protagonista único.", prompt: "luz cenital puntual, sombra corta bajo el objeto, entorno apagado" },
  { id: "tres", nombre: "Tres puntos", que: "Principal, relleno de color y un borde que separa del fondo.", cuando: "3D y maquetas.", prompt: "esquema de tres puntos: principal cálida, relleno frío, borde de separación" },
  { id: "plana", nombre: "Sombra larga plana", que: "Sin degradados: una franja sólida hacia el lado contrario.", cuando: "Motion 2D, íconos, infografías.", prompt: "colores planos con sombra larga sólida, sin degradados" },
  { id: "contacto", nombre: "Solo contacto", que: "Una sombra chica bajo el objeto para que no flote.", cuando: "Interfaces y fondos claros.", prompt: "sombra de contacto corta y densa en la base" },
];

export type Formato = { id: string; nombre: string; ancho: number; alto: number; donde: string; margen: string };

export const FORMATOS: Formato[] = [
  { id: "9x16", nombre: "Vertical 9:16", ancho: 1080, alto: 1920, donde: "Reels, TikTok, Shorts", margen: "Dejá libre el 14% de arriba, el 20% de abajo y la columna de botones de la derecha." },
  { id: "4x5", nombre: "Publicación 4:5", ancho: 1080, alto: 1350, donde: "Feed de Instagram y Facebook", margen: "La grilla del perfil recorta los bordes: centrá el título." },
  { id: "1x1", nombre: "Cuadrado 1:1", ancho: 1080, alto: 1080, donde: "Anuncios y LinkedIn", margen: "Margen parejo del 8%." },
  { id: "16x9", nombre: "Horizontal 16:9", ancho: 1920, alto: 1080, donde: "YouTube, web, presentaciones", margen: "El 10% de abajo lo tapa la barra del reproductor." },
];

export type Paso = { rol: string; dur: number; guia: string; ejemplo: string };
export type Guion = { id: string; nombre: string; sirve: string; pasos: Paso[] };

export const GUIONES: Guion[] = [
  { id: "lista", nombre: "Lista de tres", sirve: "Enseñar rápido y que lo guarden.", pasos: [
    { rol: "Gancho", dur: 2.5, guia: "Qué pierde quien no mira hasta el final.", ejemplo: "Tres errores que frenan tus videos" },
    { rol: "Punto 1", dur: 3, guia: "El más fácil de reconocer.", ejemplo: "Arrancar saludando" },
    { rol: "Punto 2", dur: 3, guia: "Uno que casi nadie ve.", ejemplo: "Letra que no se lee en el celular" },
    { rol: "Punto 3", dur: 3.5, guia: "El que más pesa.", ejemplo: "Terminar sin decir qué hacer" },
    { rol: "Cierre", dur: 2.5, guia: "Una sola acción.", ejemplo: "Guardalo para tu próximo video" },
  ] },
  { id: "problema", nombre: "Problema y solución", sirve: "Vender sin sonar a aviso.", pasos: [
    { rol: "Gancho", dur: 2.5, guia: "El problema dicho como lo dice el cliente.", ejemplo: "Te escriben y contestás tarde" },
    { rol: "Costo", dur: 3, guia: "Qué pasa si sigue igual.", ejemplo: "El que pregunta se va con otro" },
    { rol: "Solución", dur: 3.5, guia: "Qué hacés, en una frase.", ejemplo: "Una respuesta automática que ya toma el pedido" },
    { rol: "Cierre", dur: 2.5, guia: "El próximo paso, concreto.", ejemplo: "Escribinos la palabra TURNO" },
  ] },
  { id: "mito", nombre: "Mito y verdad", sirve: "Discutir una creencia y ganar comentarios.", pasos: [
    { rol: "Mito", dur: 3, guia: "La frase que todos repiten.", ejemplo: "Para animar hay que saber diseño" },
    { rol: "Giro", dur: 2, guia: "Negarlo sin vueltas.", ejemplo: "No es así" },
    { rol: "Prueba", dur: 4, guia: "Mostrar, no opinar.", ejemplo: "Este video salió de un archivo de texto" },
    { rol: "Cierre", dur: 2.5, guia: "Pregunta abierta.", ejemplo: "¿Cuál más querés que pruebe?" },
  ] },
  { id: "antes", nombre: "Antes y después", sirve: "Mostrar trabajo hecho.", pasos: [
    { rol: "Antes", dur: 3, guia: "El estado feo, sin exagerar.", ejemplo: "Así estaba el menú" },
    { rol: "Después", dur: 3.5, guia: "El cambio visible.", ejemplo: "Así quedó" },
    { rol: "Cómo", dur: 3.5, guia: "La decisión que hizo la diferencia.", ejemplo: "Menos platos por pantalla" },
    { rol: "Cierre", dur: 2.5, guia: "Invitar a pedirlo.", ejemplo: "¿Hacemos el tuyo?" },
  ] },
  { id: "historia", nombre: "Historia en cuatro", sirve: "Retención larga y confianza.", pasos: [
    { rol: "Escena", dur: 3, guia: "Arrancar en medio de la acción, hablándole a quien mira.", ejemplo: "Son las once y todavía estás editando" },
    { rol: "Traba", dur: 3.5, guia: "Lo que sale mal.", ejemplo: "El video no se parece a lo que imaginaste" },
    { rol: "Salida", dur: 4, guia: "El cambio concreto.", ejemplo: "Armás el guion antes de abrir el editor" },
    { rol: "Final", dur: 3, guia: "El resultado deseado.", ejemplo: "Cerrás la compu a las nueve" },
  ] },
  { id: "pasos", nombre: "Paso a paso", sirve: "Tutoriales que se guardan.", pasos: [
    { rol: "Promesa", dur: 2.5, guia: "Qué van a saber hacer.", ejemplo: "Hacé una portada en un minuto" },
    { rol: "Paso 1", dur: 3, guia: "Verbo primero.", ejemplo: "Elegí un solo dato" },
    { rol: "Paso 2", dur: 3, guia: "Verbo primero.", ejemplo: "Ponelo enorme" },
    { rol: "Paso 3", dur: 3, guia: "Verbo primero.", ejemplo: "Sacá todo lo demás" },
    { rol: "Cierre", dur: 2.5, guia: "Pedir que lo prueben.", ejemplo: "Probalo y mostrame cómo quedó" },
  ] },
];

export type Tipografia = { familia: string; peso: number; uso: string; par: string };

export const TIPOGRAFIAS: Tipografia[] = [
  { familia: "Anton", peso: 400, uso: "Ganchos a pantalla completa", par: "Work Sans" },
  { familia: "Bebas Neue", peso: 400, uso: "Títulos altos y angostos", par: "Space Grotesk" },
  { familia: "Big Shoulders Display", peso: 800, uso: "Afiches y carteles", par: "IBM Plex Mono" },
  { familia: "Oswald", peso: 600, uso: "Noticias y deportes", par: "Libre Baskerville" },
  { familia: "Archivo", peso: 800, uso: "Sistema completo, con anchos", par: "Archivo" },
  { familia: "Space Grotesk", peso: 700, uso: "Datos y tecnología", par: "IBM Plex Mono" },
  { familia: "Familjen Grotesk", peso: 700, uso: "Producto y procesos", par: "Work Sans" },
  { familia: "Rubik", peso: 800, uso: "Cercano, de bordes suaves", par: "Caveat" },
  { familia: "Syne", peso: 800, uso: "Cultura y noche", par: "Work Sans" },
  { familia: "Unbounded", peso: 700, uso: "Lanzamientos, muy ancha", par: "Space Grotesk" },
  { familia: "Alfa Slab One", peso: 400, uso: "Gastronomía y oficios", par: "Archivo" },
  { familia: "DM Serif Display", peso: 400, uso: "Editorial y calma", par: "Work Sans" },
  { familia: "Libre Baskerville", peso: 700, uso: "Relato y premios", par: "Oswald" },
  { familia: "Caveat", peso: 700, uso: "Notas a mano", par: "Rubik" },
  { familia: "Permanent Marker", peso: 400, uso: "Marcador sobre foto", par: "Archivo" },
  { familia: "Bangers", peso: 400, uso: "Historieta y humor", par: "Rubik" },
  { familia: "IBM Plex Mono", peso: 600, uso: "Código y fichas técnicas", par: "Space Grotesk" },
  { familia: "VT323", peso: 400, uso: "Retro de computadora", par: "IBM Plex Mono" },
  { familia: "Fredoka", peso: 700, uso: "Infantil y redonda", par: "Rubik" },
  { familia: "Special Elite", peso: 400, uso: "Máquina de escribir", par: "Libre Baskerville" },
  { familia: "Press Start 2P", peso: 400, uso: "Videojuegos de 8 bits", par: "IBM Plex Mono" },
];

/* Títulos de la plataforma (no va a los motores) */
export const FUENTE_TITULOS = "https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&display=swap";

export const FUENTES_URL =
  "https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Anton&family=Archivo:wdth,wght@62..125,100..900&family=Bangers&family=Bebas+Neue&family=Big+Shoulders+Display:wght@800&family=Caveat:wght@700&family=DM+Serif+Display&family=Familjen+Grotesk:wght@700&family=Fredoka:wght@600;700&family=Press+Start+2P&family=Special+Elite&family=IBM+Plex+Mono:wght@400;600&family=Libre+Baskerville:wght@700&family=Oswald:wght@600&family=Permanent+Marker&family=Rubik:wght@800&family=Space+Grotesk:wght@500;700&family=Syne:wght@800&family=Unbounded:wght@700&family=VT323&family=Work+Sans:wght@400;600&display=swap";

export type Hilo = { id: string; canal: string; titulo: string; cuerpo: string[] };

export const CANALES = ["Guías del equipo", "Mostrá tu video", "Pedidos de estilos", "Ayuda con motores"];

export const HILOS: Hilo[] = [
  { id: "leer-en-celular", canal: "Guías del equipo", titulo: "Cómo saber si tu texto se va a leer", cuerpo: [
    "Exportá el video, mandátelo al celular y miralo a un brazo de distancia, sin sonido.",
    "Si tenés que acercarte, la letra es chica. Sacá palabras antes de achicar la fuente.",
    "Cada escena tiene que durar lo que tardás en leerla dos veces.",
  ] },
  { id: "una-camara", canal: "Guías del equipo", titulo: "Un movimiento de cámara por idea", cuerpo: [
    "La cámara marca que algo cambió. Si se mueve siempre, deja de avisar.",
    "Dejá fija la explicación y guardá el golpe de zoom para el remate.",
  ] },
  { id: "pedir-al-ia", canal: "Ayuda con motores", titulo: "Cómo pedirle cambios a la IA sin romper el estilo", cuerpo: [
    "Pegá el JSON completo del estilo una sola vez, al empezar el chat.",
    "Después pedí cambios de a uno y nombrando la escena: en la escena 2, el texto entra desde abajo.",
    "Si el resultado se desvía, volvé a pegar solo el bloque de movimiento.",
  ] },
  { id: "pedir-estilo", canal: "Pedidos de estilos", titulo: "Qué incluir cuando pedís un estilo nuevo", cuerpo: [
    "Un link de referencia, para qué rubro es y qué texto querés probar.",
    "Contá qué es lo que te gusta: el movimiento, el color, la textura o la letra.",
  ] },
];

/* con esta clave viaja un guion escrito en Guiones hasta el taller */
export const GUION_AL_TALLER = "estudio-guion";

export type Dibujo = { id: string; nombre: string; accion: string; miel?: boolean };

/* Lo que sabe dibujar el motor, cada estilo a su manera. "miel" son los cuatro momentos de la historia de la abeja. */
export const DIBUJOS: Dibujo[] = [
  { id: "flor", nombre: "La flor", accion: "una abeja vuela en arco hasta una flor y saca una gota de néctar", miel: true },
  { id: "colmena", nombre: "La colmena", accion: "dos abejas se pasan la gota frente a la colmena", miel: true },
  { id: "panal", nombre: "El panal", accion: "las celdas se llenan mientras las abejas baten las alas y el agua baja de 70% a 18%", miel: true },
  { id: "frasco", nombre: "El frasco", accion: "el frasco se llena de miel y una abeja lo acompaña", miel: true },
  { id: "taza", nombre: "Taza de café", accion: "una taza de café con vapor que ondula" },
  { id: "tijera", nombre: "Tijera", accion: "una tijera que se abre y se cierra" },
  { id: "copa", nombre: "Copa", accion: "una copa de trago con burbujas y el líquido que se mece" },
  { id: "mancuerna", nombre: "Mancuerna", accion: "una mancuerna que sube y baja" },
  { id: "casa", nombre: "Casa", accion: "una casa con techo a dos aguas y ventanas que se encienden" },
  { id: "bolsa", nombre: "Bolsa de compras", accion: "una bolsa de compras con la etiqueta que se balancea" },
  { id: "regalo", nombre: "Regalo", accion: "una caja de regalo con moño y la tapa que salta" },
  { id: "celular", nombre: "Celular", accion: "un celular donde van apareciendo mensajes y una notificación" },
  { id: "megafono", nombre: "Megáfono", accion: "un megáfono que vibra y lanza ondas" },
  { id: "texto", nombre: "Solo texto", accion: "tipografía animada, sin dibujos" },
]
