/* Ediciones para videos de una persona hablando. El dibujo de cada una vive en public/estudio/ediciones (motor.js y tres archivos),
   y su video de base, con la persona recortada, en public/estudio/ediciones/<id>.mp4.
   Medidas de letra y posiciones: para 1080 × 1920. */

export type Uso = "vender" | "enseñar" | "contar" | "frenar";

export type Edicion = {
  id: string;
  nombre: string;
  /* qué se ve, en una línea */
  hace: string;
  pro: boolean;
  usos: Uso[];
  /* con quién se lo asocia o de dónde sale la referencia */
  viene: string;
  sirve: string;
  evita: string;
  frase: string;
  acento: string;
  cortes: string;
  encuadre: string;
  letra: string;
  elementos: string[];
  color: string;
  sonido: string;
  /* primeros segundos, para copiar el ritmo */
  linea: [string, string][];
  no: string[];
  capcut: string[];
  fuentes: string[];
  claves: string;
  /* necesita separar a la persona del fondo */
  recorte?: boolean;
  /* segundo que mejor la muestra quieta */
  pose: number;
};

export const USOS: { id: Uso; nombre: string }[] = [
  { id: "vender", nombre: "Para vender" },
  { id: "enseñar", nombre: "Para enseñar" },
  { id: "contar", nombre: "Para contar algo" },
  { id: "frenar", nombre: "Para frenar el dedo" },
];

export const EDICIONES: Edicion[] = [
  {
    id: "hormozi", nombre: "Estilo Hormozi", pro: false, usos: ["vender", "enseñar"], pose: 2.2,
    hace: "Letra enorme palabra por palabra y cortes secos a la cara.",
    viene: "Lo popularizó Alex Hormozi en sus videos de negocios.",
    sirve: "Consejos directos, ventas y opiniones fuertes. Cuando cada frase vale por sí sola.",
    evita: "Temas delicados o relatos con pausas: el ritmo los aplasta.",
    frase: "Si nadie se queja de tu precio, estás cobrando poco. Subilo hoy y mirá quién se queda.", acento: "#ffe11a",
    cortes: "Uno cada 1 a 3 segundos, siempre en la palabra fuerte. Sin silencios ni muletillas.",
    encuadre: "Alterná plano medio (100 %) con cara grande (120 a 134 %). Entre corte y corte, acercamiento lento de 3 % por segundo. La cara ocupa más de la mitad del ancho.",
    letra: "Montserrat Black en mayúsculas, 148 px, blanca con borde negro de 16 px y sombra corta. De 2 a 3 palabras en pantalla, hasta 2 renglones, centro en y = 1330. La palabra que suena va en el color de acento. Cada palabra entra en 160 ms, de 72 a 100 % con un rebote chico.",
    elementos: ["Una toma de apoyo de 1,5 segundos cuando nombrás algo concreto (la plata, el cliente, el producto)", "Degradé negro abajo para que la letra se lea siempre"],
    color: "Fondo oscuro y casi sin color, contraste alto, piel cálida.",
    sonido: "Voz cerca y limpia, música grave muy baja. Sin golpes en cada corte.",
    linea: [["0,0 a 1,3", "Plano medio. La primera palabra ya está escrita en el primer cuadro."], ["1,3 a 2,5", "Corte a cara grande justo en la palabra clave."], ["2,5 a 3,7", "Vuelve al plano medio."], ["3,7 a 5,2", "Toma de apoyo a pantalla completa. La letra sigue."], ["5,2 a 9,0", "Cara grande, medio y cara grande para la última frase."]],
    no: ["Emojis al lado de cada palabra", "Más de una palabra pintada a la vez", "Oraciones completas en pantalla"],
    capcut: ["Subtítulos automáticos con una a tres palabras por bloque.", "Letra Montserrat Black, tamaño grande, contorno negro y resaltado de palabra en amarillo.", "Partí el clip en cada palabra fuerte y subí la escala a 124 % en una sí y una no.", "Animación de entrada Rebote en 0,2 s.", "Ajuste: menos exposición, más contraste."],
    fuentes: ["Montserrat:wght@900"], claves: "hormozi alex negocios amarillo mayusculas subtitulos palabra por palabra rapido ventas consejo",
  },
  {
    id: "jatho", nombre: "Estilo Devin Jatho", pro: true, usos: ["vender", "frenar"], pose: 5.0, recorte: true,
    hace: "Ventanas que flotan, el mouse que selecciona y letra con brillo.",
    viene: "La marca de Devin Jatho, editor conocido por sus interfaces animadas en After Effects.",
    sirve: "Marcas personales, tecnología y servicios digitales. Mostrar un proceso como si fuera una aplicación.",
    evita: "Subirlo sin tiempo: es de las que más horas lleva por segundo de video.",
    frase: "Te buscan, te comparan y recién ahí te eligen.", acento: "#9ec5ff",
    cortes: "Casi ninguno sobre la persona. Lo que cambia son las ventanas: una idea nueva cada 2,5 a 3 segundos.",
    encuadre: "Persona recortada, abajo y al centro, con la cabeza a 42 % del alto. Las ventanas y los avisos ocupan el aire que queda arriba.",
    letra: "Montserrat ExtraBold en mayúsculas, 100 px, degradé de blanco a acento claro, con halo de 60 px del mismo color. De 2 a 3 palabras, y = 1430. Flota 10 px hacia arriba y abajo, sin parar.",
    elementos: ["Buscador donde se escribe la consulta letra por letra", "Tres fichas para comparar; la elegida recibe un recuadro de selección con cuatro puntos en las esquinas", "Puntero del mouse que hace cada acción antes de que pase", "Palabra enorme tapada en parte por la cabeza, en el remate", "Avisos de teléfono que caen de a uno"],
    color: "Fondo azul casi negro con luz del acento detrás. Todo en un solo tono más blanco.",
    sonido: "Teclas, clic y un golpe de aire corto en cada ventana. Música electrónica suave.",
    linea: [["0,0 a 2,7", "Aparece el buscador, se escribe la consulta y el mouse toca Buscar."], ["2,7 a 5,7", "Suben tres fichas. El mouse arrastra un recuadro sobre la elegida y las otras se apagan."], ["5,7 a 6,5", "La palabra del remate sale por detrás de la cabeza."], ["6,5 a 9,0", "Caen dos avisos arriba, uno cada 0,75 segundos."]],
    no: ["Ventanas de colores distintos", "Interfaces de marcas reales sin permiso", "Mover algo sin que el mouse o la voz lo motiven"],
    capcut: ["Quitar fondo en el clip de la persona.", "Fondo azul oscuro en la pista de abajo y las ventanas como PNG entre el fondo y la persona.", "Fotogramas clave de posición y opacidad con curva suave.", "Texto con efecto Brillo y degradé.", "Las ventanas salen mejor en After Effects o con el prompt: CapCut no las dibuja."],
    fuentes: ["Montserrat:wght@800", "Archivo:wght@500;700"], claves: "devin jatho subtitulos interfaz ui ventanas brillo glow after effects cursor mouse tecnologia premium",
  },
  {
    id: "papel", nombre: "Recorte de papel", pro: false, usos: ["contar", "enseñar"], pose: 2.4, recorte: true,
    hace: "La persona recortada con tijera, sobre papel rasgado y a pocos cuadros.",
    viene: "Del collage de los documentales explicativos y de la animación cuadro por cuadro.",
    sirve: "Explicar algo cotidiano con cariño: salud, cocina, oficios, historias chicas.",
    evita: "Videos de más de un minuto y temas muy serios: el juego cansa y resta peso.",
    frase: "¿Dormís mal?", acento: "#e4572e",
    cortes: "Uno por idea, cada 3 segundos. El fondo nuevo sube como una hoja que se apoya.",
    encuadre: "Persona recortada, corrida hacia un lado, con el objeto del que habla en el otro.",
    letra: "Special Elite (máquina de escribir), 86 px, tinta negra sobre tiras de papel blanco con los costados rasgados, apenas giradas. Hasta 2 tiras, y = 1420.",
    elementos: ["Borde blanco irregular de 22 px alrededor de la persona y sombra corta debajo", "Fondo de color con los bordes rotos, donde se ve el papel blanco de adentro", "Un objeto de cartulina por idea: luna, celular tachado, reloj", "Un pedazo de cinta en una esquina"],
    color: "Papel crema, un color fuerte y uno oscuro por idea. La persona queda en sus colores reales.",
    sonido: "Papel que se rasga en cada cambio, un golpecito al apoyar cada pieza, música acústica.",
    linea: [["0,0 a 3,0", "Fondo azul rasgado. Baja la luna colgada de un hilo y entra la pregunta en una tira."], ["3,0 a 6,0", "Sube un fondo rojo. Aparece el celular de cartón y un marcador lo tacha."], ["6,0 a 9,0", "Fondo amarillo. Reloj con agujas de cartulina que retroceden una hora."]],
    no: ["Movimientos suaves: todo va a 8 o 10 cuadros por segundo, también la persona", "Filtros o trama sobre la cara", "Más de tres piezas a la vez"],
    capcut: ["Quitar fondo y agregar contorno blanco grueso.", "Texturas de papel en pistas separadas, con sombra.", "Para el salto cuadro por cuadro, efecto de baja velocidad de fotogramas o duplicar cuadros cada 3.", "Giro de 1 grado que cambia cada 4 cuadros, con fotogramas clave sin curva.", "Transición de papel rasgado entre ideas."],
    fuentes: ["Special+Elite"], claves: "papel collage recorte tijera carton stop motion rasgado manualidades paper cutout",
  },
  {
    id: "documental", nombre: "Documental", pro: true, usos: ["contar", "enseñar"], pose: 5.8, recorte: true,
    hace: "El dato aparece en su documento y la cámara lo recorre.",
    viene: "De los videos explicativos de Vox y los ensayos con archivo y mapas.",
    sirve: "Origen de las cosas, historia, investigaciones. Cuando podés mostrar la prueba.",
    evita: "Usarlo con datos que no podés respaldar: el formato promete una fuente.",
    frase: "¿Por qué tu teclado dice QWERTY?", acento: "#d42a1e",
    cortes: "Uno cada 3 a 4 segundos, y siempre hacia algo que prueba lo que decís.",
    encuadre: "Arranca con la persona a pantalla completa. Después el documento ocupa todo y la persona queda en blanco y negro, chica, abajo a la derecha.",
    letra: "Archivo Narrow Bold, 132 px, blanca, alineada a la izquierda, renglones que suben desde una línea. Las fechas van en bloque de color pegado al borde.",
    elementos: ["El documento real, escaneado o reconstruido con sus datos verdaderos", "Resaltador amarillo que avanza sobre la frase exacta", "Círculo rojo dibujado sobre el detalle", "Línea de tiempo con dos fechas para el cierre"],
    color: "Papel viejo, negros cálidos y un solo rojo. Grano de película en todo.",
    sonido: "Hoja que se apoya, marcador, un golpe grave en la fecha. Música de fondo tensa y baja.",
    linea: [["0,0 a 2,5", "La persona hace la pregunta. El título sube por renglones."], ["2,5 a 4,0", "Entra el documento y se resalta la fecha. La persona pasa a un costado."], ["4,0 a 6,5", "La cámara baja al detalle y un trazo lo encierra."], ["6,5 a 9,0", "Línea de tiempo hasta hoy y la conclusión en dos bloques."]],
    no: ["Documentos inventados o fechas sin verificar", "Más de un resaltado por toma", "Mapas o papeles sólo de adorno"],
    capcut: ["Buscá el documento en un archivo público y anotá el enlace.", "Movimiento de cámara con fotogramas clave de escala y posición, 1 segundo, curva suave.", "Resaltador: rectángulo amarillo en modo Multiplicar con máscara que avanza.", "Quitar fondo a la persona, blanco y negro y contorno crema.", "Efecto de grano bajo en todo el video."],
    fuentes: ["Archivo+Narrow:wght@700", "Old+Standard+TT:ital,wght@0,400;0,700;1,400"], claves: "documental vox johnny harris archivo historia mapa resaltador fuente investigacion explicativo diario",
  },
  {
    id: "podcast", nombre: "Recorte de podcast", pro: false, usos: ["contar", "vender"], pose: 4.2,
    hace: "La pregunta fija arriba, dos encuadres y la onda de la voz.",
    viene: "Del formato con el que se cortan entrevistas largas para redes.",
    sirve: "Sacar varios videos de una charla. La pregunta engancha aunque no conozcan a quien habla.",
    evita: "Respuestas que necesitan contexto: si no se entiende sola, elegí otro tramo.",
    frase: "¿Cuándo supiste que tenías que renunciar?", acento: "#ffb52e",
    cortes: "Cambio de encuadre cada 3 segundos, como si hubiera dos cámaras.",
    encuadre: "Cuadro de 976 × 808 px con esquinas redondeadas, al medio. Plano abierto (100 %) y cerrado (142 %). Atrás, la misma toma muy desenfocada y oscura.",
    letra: "Pregunta en Montserrat ExtraBold, 72 px, blanca, arriba del cuadro y quieta todo el video. Subtítulo en Montserrat Bold, 58 px, un renglón de 4 o 5 palabras; la que suena va sobre una cajita de color.",
    elementos: ["Onda de voz de 46 barras abajo, que se va pintando a medida que avanza", "Nada más: la cara y la frase alcanzan"],
    color: "Cálido, con un poco más de luz en la cara.",
    sonido: "La voz original, sin música o apenas audible. Dejá una respiración antes de la frase fuerte.",
    linea: [["0,0 a 2,9", "Pregunta y plano abierto desde el primer cuadro."], ["2,9 a 5,9", "Plano cerrado cuando llega lo personal."], ["5,9 a 9,0", "Vuelve el plano abierto y se deja la reacción."]],
    no: ["Cortar la risa o el silencio que sigue a la respuesta", "Cambiar la pregunta a mitad de camino", "Poner el nombre del programa más grande que la pregunta"],
    capcut: ["Fondo del lienzo en Desenfoque.", "Partí el clip cada 3 segundos y alterná la escala entre 100 y 142 %.", "Texto fijo arriba con la pregunta.", "Subtítulos automáticos con resaltado de palabra en caja.", "Pegatina de onda de audio o la forma de onda de Texto a audio."],
    fuentes: ["Montserrat:wght@700;800"], claves: "podcast subtitulos karaoke entrevista charla clip onda audio pregunta dos camaras",
  },
  {
    id: "una-toma", nombre: "Una sola toma", pro: false, usos: ["contar", "vender"], pose: 2.0,
    hace: "Sin cortes ni efectos: un acercamiento lento y una frase por vez.",
    viene: "Del regreso a lo simple: Leila Hormozi y quienes hablan directo, sin adornos.",
    sirve: "Confesiones, opiniones y marcas donde la confianza está en la cara.",
    evita: "Guiones largos o leídos. Sin cortes, todo lo que sobra se nota.",
    frase: "Descansar también es parte del trabajo.", acento: "#ffffff",
    cortes: "Ninguno. Elegí la mejor toma completa.",
    encuadre: "Acercamiento continuo de 100 a 113 % en 9 segundos. No se tiene que notar.",
    letra: "Archivo SemiBold, 74 px, blanca, en minúscula, alineada a la izquierda y corrida del centro (x = 84, y = 1430). Una oración por vez; aparece en 0,5 segundos.",
    elementos: ["Ninguno"],
    color: "Un poco menos de color, tono cálido y parejo.",
    sonido: "La voz y el ambiente real de la habitación. Sin música, o un piano muy bajo.",
    linea: [["0,0 a 0,5", "Mirada a cámara, sin texto."], ["0,5 a 3,4", "Primera frase."], ["3,5 a 6,0", "Segunda frase: la que contradice."], ["6,1 a 9,0", "Tercera, y se sostiene la mirada un segundo de más."]],
    no: ["Cortes escondidos con zoom", "Palabras resaltadas", "Música emotiva para forzar"],
    capcut: ["Dejá el clip entero.", "Dos fotogramas clave de escala: 100 % al principio y 113 % al final.", "Texto a mano, una frase por bloque, con aparición Fundido.", "Bajá la saturación a la mitad del recorrido hacia la izquierda y subí apenas la temperatura."],
    fuentes: ["Archivo:wght@600"], claves: "minimalista simple una toma natural leila hormozi limpio sin efectos honesto confianza",
  },
  {
    id: "titulo-atras", nombre: "Título por detrás", pro: true, usos: ["frenar", "vender"], pose: 1.0, recorte: true,
    hace: "Una palabra gigante en la pared, tapada por la persona.",
    viene: "De las tapas de revista: la cabeza pisa el título.",
    sirve: "Ganchos, lanzamientos y frases de tres o cuatro palabras.",
    evita: "Palabras largas o con la letra clave justo detrás de la cabeza.",
    frase: "Empezá antes de estar listo", acento: "#e23f22",
    cortes: "Ninguno en la persona. La palabra cambia cada 1,5 a 2 segundos con un empujón hacia arriba.",
    encuadre: "Persona recortada y grande, centrada. La palabra empieza a la altura de los ojos y sobresale a los dos lados.",
    letra: "Anton en mayúsculas, ancha hasta casi tocar los bordes (1000 px). Entra desde abajo en 0,4 segundos. En la última, se repite sólo el contorno por delante de la persona.",
    elementos: ["Pared de un solo color, con luz de un costado", "Sombra blanda de la persona sobre la pared"],
    color: "Un color pleno y saturado, y la letra en crema o negro según contraste.",
    sonido: "Golpe seco con cada palabra.",
    linea: [["0,0 a 2,0", "Primera palabra, enorme."], ["2,0 a 3,8", "La segunda empuja a la primera hacia arriba."], ["3,8 a 6,0", "Tercera. La persona crece un poco en cada cambio."], ["6,0 a 8,0", "Última, con el contorno pasando por delante."]],
    no: ["Dos palabras largas juntas", "Degradés de colores en la letra", "Tapar más de un tercio de la palabra"],
    capcut: ["Duplicá el clip. En el de arriba, Quitar fondo.", "Texto gigante entre los dos clips.", "Para la pared lisa, reemplazá el clip de abajo por un color.", "Animación de entrada Deslizar hacia arriba, 0,4 s.", "Sombra suave en el clip recortado."],
    fuentes: ["Anton"], claves: "titulo atras detras cabeza texto fondo profundidad revista tapa gigante",
  },
  {
    id: "partida", nombre: "Pantalla partida", pro: false, usos: ["frenar", "enseñar"], pose: 3.6,
    hace: "Arriba se ve lo que contás; abajo, vos contándolo.",
    viene: "De los videos de dos pisos, con el texto justo en la unión.",
    sirve: "Mostrar y hablar a la vez: productos, lugares, procesos, errores.",
    evita: "Llenar la mitad de arriba con algo que no tiene relación, sólo para retener.",
    frase: "¿Nadie ve tus videos?", acento: "#ffe11a",
    cortes: "Las dos mitades cambian juntas, cada 2,5 a 3 segundos.",
    encuadre: "Arriba 46 % del alto, abajo 54 %. Tu cara cerca de la unión, y un acercamiento distinto por idea.",
    letra: "Montserrat ExtraBold, 80 px, negra sobre cajas blancas; el último renglón sobre color. Montada en la unión, en y = 884.",
    elementos: ["Una toma de apoyo por idea, vertical o cuadrada", "La nueva empuja a la anterior hacia arriba en 0,3 segundos"],
    color: "Las dos mitades con el mismo brillo, para que ninguna gane.",
    sonido: "Un golpe de aire en cada cambio.",
    linea: [["0,0 a 2,6", "Pregunta en la unión. Arriba, el problema."], ["2,6 a 5,8", "Cambian las dos mitades: arriba, lo que hacés mal."], ["5,8 a 9,0", "Remate: arriba, la consecuencia."]],
    no: ["Texto en tres lugares", "Dos tomas con mucho movimiento a la vez", "Separar las mitades con una línea gruesa"],
    capcut: ["Lienzo 9:16. Tu clip abajo, recortado al 54 % del alto.", "Las tomas de apoyo en Superposición, arriba.", "Cortá las dos pistas en el mismo segundo.", "Texto con fondo de color, centrado en la unión.", "Transición Deslizar hacia arriba de 0,3 s, sólo en la pista de arriba."],
    fuentes: ["Montserrat:wght@800"], claves: "pantalla partida dividida split dos mitades apoyo broll brainrot gameplay",
  },
  {
    id: "reaccion", nombre: "Reacción a pantalla", pro: true, usos: ["enseñar", "vender", "frenar"], pose: 4.8, recorte: true,
    hace: "Vos recortado delante de la nota, reseña o página que comentás.",
    viene: "Del efecto de fondo verde de TikTok y los programas de análisis.",
    sirve: "Comentar noticias, reseñas y casos. Se entiende de qué hablás sin explicarlo.",
    evita: "Mostrar datos personales o capturas que no podés publicar.",
    frase: "Una mala reseña también vende", acento: "#ffd84a",
    cortes: "No hacen falta: se mueve la página. Un cambio cada 2 a 3 segundos.",
    encuadre: "Persona recortada abajo a la izquierda, a la mitad del ancho. Se corre cuando la pantalla tiene algo para leer.",
    letra: "Archivo ExtraBold, 74 px, blanca sobre caja negra. Sólo en el gancho; después manda la página.",
    elementos: ["La página completa, con desplazamiento hacia lo importante", "Acercamiento de 16 % al párrafo", "Resaltador que avanza al ritmo de tu lectura", "Tu respuesta escribiéndose en vivo"],
    color: "La página tal cual es. Persona con borde blanco fino.",
    sonido: "Desplazamiento, marcador y teclas.",
    linea: [["0,0 a 1,5", "Página de fondo y gancho en una caja."], ["1,5 a 2,6", "La página baja hasta la reseña. Te corrés a un costado."], ["2,6 a 6,0", "Acercamiento y resaltado, renglón por renglón."], ["6,1 a 10,0", "Se aleja y aparece la respuesta escribiéndose."]],
    no: ["Tapar con el cuerpo la frase que leés", "Capturas borrosas", "Desplazar más rápido de lo que se puede leer"],
    capcut: ["Captura larga de la página como clip de base.", "Quitar fondo a tu video, contorno blanco fino.", "Fotogramas clave de posición para bajar, y de escala para acercar.", "Resaltador amarillo en Multiplicar, por debajo de tu clip.", "Texto con animación Máquina de escribir para la respuesta."],
    fuentes: ["Archivo:wght@500;700;800"], claves: "reaccion fondo verde green screen noticia captura resena comentar pagina web",
  },
  {
    id: "cuaderno", nombre: "Apuntes a mano", pro: false, usos: ["enseñar", "contar"], pose: 5.9, recorte: true,
    hace: "El fondo queda en gris y encima se dibuja con marcador.",
    viene: "Ali Abdaal lo usa mucho: letra manuscrita y color sólo en la persona.",
    sirve: "Clases, hábitos, salud y consejos con lista corta.",
    evita: "Fondos cargados de cosas: el dibujo se pierde.",
    frase: "Tres cosas antes de dormir", acento: "#ffd84a",
    cortes: "Pocos. El interés lo sostiene el dibujo, con uno nuevo cada 2 segundos.",
    encuadre: "Plano medio con aire a los dos costados de la cabeza: ahí va cada dibujo.",
    letra: "Caveat Bold, 124 px el título y 80 px las notas, blanca, apenas girada. Se escribe letra por letra, 45 ms cada una.",
    elementos: ["Dibujos de línea blanca de 11 px que se trazan solos", "Un acento de color para tachar, subrayar y señalar", "Los trazos tiemblan 7 veces por segundo, como hechos a mano"],
    color: "Persona en color, fondo en blanco y negro y un poco más oscuro.",
    sonido: "Marcador sobre papel en cada trazo.",
    linea: [["0,0 a 2,0", "Título escrito arriba a la izquierda y subrayado en color."], ["2,2 a 4,0", "Primera nota: dibujo, tachado y dos palabras."], ["4,3 a 6,0", "Segunda nota, del otro lado de la cabeza."], ["6,3 a 9,0", "Tercera nota, debajo de la segunda, con una tilde en color."]],
    no: ["Íconos prolijos mezclados con trazo a mano", "Dibujar sobre la cara", "Más de cuatro dibujos en pantalla"],
    capcut: ["Duplicá el clip. Abajo, saturación en cero; arriba, Quitar fondo.", "Dibujá en el celular o la tablet con fondo negro y grabá la pantalla.", "Poné ese dibujo en modo Trama: el negro desaparece.", "Letra manuscrita con animación Máquina de escribir."],
    fuentes: ["Caveat:wght@700"], claves: "ali abdaal mano dibujo garabato marcador apuntes cuaderno pizarra gris color selectivo notas",
  },
  {
    id: "comentario", nombre: "Respuesta a comentario", pro: false, usos: ["vender", "contar"], pose: 1.8,
    hace: "El comentario pegado en pantalla y texto simple, como del celular.",
    viene: "De los videos de usuarios: grabado a mano, sin que parezca publicidad.",
    sirve: "Dudas frecuentes, reseñas de producto y anuncios que no parecen anuncios.",
    evita: "Usarlo con comentarios inventados: respondé uno real.",
    frase: "¿Y si no sé editar?", acento: "#fe5b3a",
    cortes: "Uno cada 2,5 segundos, donde respirás. Que se note que es casero.",
    encuadre: "Cámara en mano, apenas inestable. Escala entre 105 y 124 %.",
    letra: "Archivo Bold, 64 px, negra sobre cajitas blancas redondeadas que siguen cada renglón. En y = 1424, debajo de la tarjeta, una frase por vez.",
    elementos: ["El comentario en una tarjeta blanca, apenas girada, con su globito", "Nada de títulos animados ni logos"],
    color: "Luz real, sin filtro.",
    sonido: "Audio del celular, limpio pero no de estudio.",
    linea: [["0,0 a 0,9", "Entra la tarjeta del comentario mientras empezás a hablar."], ["0,9 a 2,7", "Primera respuesta: contás que te pasó."], ["2,7 a 5,3", "Corte con cara más grande."], ["5,3 a 8,6", "La respuesta que deja algo."]],
    no: ["Mostrar el usuario real sin permiso", "Música épica", "Tipografías de marca"],
    capcut: ["Pegatina de comentario, o respondé con video desde la propia red.", "Texto clásico con fondo blanco redondeado.", "Cortá las pausas y subí la escala al 118 % en el corte del medio.", "Sin filtros."],
    fuentes: ["Archivo:wght@500;700"], claves: "ugc subtitulos comentario respuesta tiktok casero celular natural testimonio usuario publicidad",
  },
  {
    id: "cine", nombre: "Cinematográfico", pro: true, usos: ["contar"], pose: 3.9,
    hace: "Barras negras, color parejo, grano y tomas que respiran.",
    viene: "De los cortos documentales y creadores como Tom Noske, con tomas de apoyo cuidadas.",
    sirve: "Historias personales, presentar una marca, homenajes.",
    evita: "Consejos rápidos o listas: el tono pide tiempo.",
    frase: "Trabajé diez años apurada.", acento: "#fbf3df",
    cortes: "Uno cada 2 a 3 segundos, sin apuro. La imagen de apoyo llega antes que la frase.",
    encuadre: "Imagen de 1080 × 1448 entre dos barras negras. Acercamiento lento en todas las tomas, en el mismo sentido.",
    letra: "EB Garamond itálica, 76 px, crema, centrada dentro de la imagen, en y = 1560. Una frase por vez, con fundido de 0,4 segundos.",
    elementos: ["Tomas de apoyo propias: manos, lugares, objetos", "Quemado de película de medio segundo, sólo en los cambios", "Grano y bordes oscurecidos"],
    color: "Sombras verde azuladas, luces ámbar y poca saturación. Igual en todas las tomas.",
    sonido: "Ambiente de cada lugar y una sola pieza musical. Silencio antes de la última frase.",
    linea: [["0,0 a 3,0", "Sale de negro. Primera frase sobre la cara."], ["3,0 a 5,0", "Toma de apoyo: el reloj."], ["5,0 a 6,4", "Vuelve la cara, más cerca y sin texto."], ["6,4 a 8,8", "El mar y la última frase."]],
    no: ["Tomas de archivo genéricas que no tienen que ver con vos", "Subtítulos palabra por palabra", "Más de un quemado por cambio"],
    capcut: ["Dos barras negras o máscara de cine.", "Un filtro de cine al 40 %, el mismo en todos los clips.", "Efectos Grano y Viñeta, bajos.", "Transición Quemado de película de 0,5 s.", "Letra con remate en itálica, aparición Fundido."],
    fuentes: ["EB+Garamond:ital,wght@1,500"], claves: "cine subtitulos cinematografico pelicula corto grano barras negras tom noske emocion historia marca",
  },
  {
    id: "lista", nombre: "Pasos en tarjetas", pro: false, usos: ["enseñar"], pose: 6.0,
    hace: "Te achicás arriba y los pasos quedan escritos abajo.",
    viene: "De los videos de coaches y cursos que numeran cada idea.",
    sirve: "Tres a cinco pasos que la gente quiera guardar.",
    evita: "Más de cinco pasos: nadie lee la última tarjeta.",
    frase: "Pedí un aumento en tres pasos", acento: "#ff5a1f",
    cortes: "Casi ninguno. Cada 2,5 segundos entra una tarjeta.",
    encuadre: "Primeros 2 segundos a pantalla completa. Después, ventana de 960 × 540 px arriba, con esquinas redondeadas.",
    letra: "Archivo ExtraBold, 120 px, para el título. En las tarjetas, Archivo Bold de 58 px y una aclaración de 42 px.",
    elementos: ["Tarjeta blanca con número grande", "Al pasar al siguiente, la anterior se achica y el número se vuelve tilde", "Barra de avance en tres tramos"],
    color: "Fondo gris claro, tarjetas blancas y un solo color para los números.",
    sonido: "Un golpecito por tarjeta.",
    linea: [["0,0 a 1,8", "Promesa a pantalla completa."], ["1,8 a 2,3", "La imagen se achica y sube."], ["2,3 a 4,6", "Paso 1."], ["4,6 a 6,9", "Paso 2. El 1 se cierra con una tilde."], ["6,9 a 9,5", "Paso 3 y pausa para guardar el video."]],
    no: ["Escribir en la tarjeta todo lo que decís", "Mostrar los pasos antes de nombrarlos", "Un color distinto por tarjeta"],
    capcut: ["Fotogramas clave de escala y posición para pasar de pantalla completa a ventana.", "Máscara Rectángulo con esquinas redondeadas.", "Las tarjetas, como imágenes desde Canva o Figma.", "Animación Deslizar hacia arriba de 0,4 s, una por paso."],
    fuentes: ["Archivo:wght@500;700;800"], claves: "lista pasos tarjetas numeros tutorial coach mentor guardar tilde",
  },
  {
    id: "datos", nombre: "Dato en escena", pro: true, usos: ["enseñar", "vender"], pose: 6.6, recorte: true,
    hace: "El gráfico crece detrás tuyo, con objetos en vez de barras.",
    viene: "De los noticieros y los explicativos que ponen el número en escena.",
    sirve: "Ahorro, resultados, antes y después, comparaciones simples.",
    evita: "Más de un gráfico por video y cifras sin fuente.",
    frase: "Leé poco, pero todos los días", acento: "#1f8a5b",
    cortes: "Ninguno mientras crece el gráfico: cortar ahí hace perder la cuenta.",
    encuadre: "Persona recortada a la izquierda; el gráfico sube del otro lado y queda en parte tapado por el hombro.",
    letra: "Archivo ExtraBold, 224 px para el número y 62 px para la unidad. Arriba a la izquierda. El número cuenta hasta llegar.",
    elementos: ["Objetos que se apilan: un libro por cada mes", "Tres escalones de la misma cuenta: día, mes y año", "Sombra de los objetos y de la persona sobre la pared"],
    color: "Pared clara y cálida; los objetos con cuatro colores.",
    sonido: "Un golpe por objeto, cada vez más grave, y silencio en el total.",
    linea: [["0,0 a 1,7", "El número chico, el que cualquiera puede cumplir."], ["1,7 a 3,4", "La misma cuenta por mes."], ["3,4 a 7,3", "Se apilan los objetos mientras el número sube."], ["7,3 a 9,0", "El total traducido a algo que se imagina."]],
    no: ["Decimales", "Gráficos de torta", "Un total que no coincide con la cuenta que mostraste"],
    capcut: ["Quitar fondo y pared de color detrás.", "Cada objeto en su pista, con entrada Caer de 0,2 s y 0,3 s de diferencia.", "El número con la animación Contador, o partido en tres textos.", "La persona siempre en la pista de arriba."],
    fuentes: ["Archivo:wght@600;700;800"], claves: "datos grafico numero estadistica barras contador ahorro resultado cifras",
  },
  {
    id: "ritmo", nombre: "Al ritmo", pro: true, usos: ["frenar", "vender"], pose: 5.8, recorte: true,
    hace: "Cada medio segundo, un cambio clavado en el golpe de la música.",
    viene: "De las ediciones de deportes y moda, cortadas sobre la canción.",
    sirve: "Lanzamientos, promos, eventos y aperturas de video.",
    evita: "Explicar algo: a esta velocidad se siente, no se entiende.",
    frase: "Dejá de esperar grabá hoy", acento: "#c8ff2e",
    cortes: "Cada 0,5 segundos con una canción de 120 pulsos por minuto. El corte cae en el golpe, nunca al lado.",
    encuadre: "Saltos de 115 a 170 %, tiras horizontales, persona repetida tres veces.",
    letra: "Anton en mayúsculas, una palabra por golpe, de hasta 600 px. Arranca 16 % más grande y se asienta.",
    elementos: ["Separación de rojo y azul en el golpe, que se va en 0,2 segundos", "Placas de color pleno con la persona en trama de puntos", "Un destello blanco cada 2 segundos, no más"],
    color: "Negro, blanco y un color eléctrico.",
    sonido: "La canción manda. Elegila primero y marcá los golpes antes de cortar.",
    linea: [["0,0 a 1,0", "Cara, palabra a pantalla llena."], ["1,0 a 2,5", "Cara grande, palabra y toma de apoyo."], ["2,5 a 4,5", "Persona por tres, cara, palabra y tiras."], ["4,5 a 7,0", "Se repite con otro orden y termina en la cara."]],
    no: ["Más de tres destellos por segundo: puede hacerle mal a personas con epilepsia", "Transiciones de catálogo", "Frases de más de seis palabras"],
    capcut: ["Subí la canción y usá Ritmo para marcar los golpes.", "Cortá cada clip en una marca.", "Escala alta al inicio de cada clip y curva que frena.", "Efecto de separación de colores, sólo los primeros 5 cuadros."],
    fuentes: ["Anton"], claves: "ritmo musica beat velocity rapido energia evento promo gimnasio moda deporte flash",
  },
  {
    id: "impresion", nombre: "Trama y color pleno", pro: true, usos: ["frenar"], pose: 0.9, recorte: true,
    hace: "La persona impresa en puntos negros sobre un color fuerte.",
    viene: "De los afiches y las revistas hechas a mano, con las tintas corridas.",
    sirve: "Marcas con actitud: música, comida, ropa, cultura.",
    evita: "Mostrar producto o piel con detalle: la trama se come todo.",
    frase: "Menos reuniones, más trabajo terminado", acento: "#ffcf0d",
    cortes: "Uno cada 1,5 segundos. En cada corte cambian el color y el tamaño de la persona.",
    encuadre: "Persona recortada, de la cintura para arriba, después cara enorme, después repetida.",
    letra: "Archivo Black en mayúsculas, 176 px, clara sobre bloques negros girados entre 2 y 3 grados. Una o dos palabras por corte.",
    elementos: ["Trama de puntos de 13 px a 30 grados", "Silueta de otro color corrida 26 px, como una tinta mal calzada", "Margen de papel y pequeñas fallas de impresión"],
    color: "Negro y papel, con un fondo distinto por corte: amarillo, rosa, turquesa y naranja.",
    sonido: "Impresora o golpe de sello en cada corte.",
    linea: [["0,0 a 1,5", "Fondo amarillo, plano medio y primera palabra."], ["1,5 a 3,0", "Rosa, cara más grande y girada."], ["3,0 a 4,5", "Turquesa, girada para el otro lado."], ["4,5 a 7,5", "Cara enorme y cierre con la persona repetida."]],
    no: ["Degradés", "Trama tan fina que se vuelve gris", "Más de 12 cuadros por segundo"],
    capcut: ["Quitar fondo, blanco y negro y contraste al máximo.", "Efecto Semitono o Trama de puntos.", "Fondo de color pleno; cambialo en cada corte.", "Duplicá el clip recortado, pintalo de un color y corrélo unos píxeles por detrás."],
    fuentes: ["Archivo+Black"], claves: "halftone semitono puntos afiche pop fanzine revista impresion riso color pleno punk",
  },
  {
    id: "pantalla", nombre: "Tutorial de pantalla", pro: false, usos: ["enseñar"], pose: 4.6,
    hace: "La pantalla se acerca sola a cada clic y vos vas en un círculo.",
    viene: "De los tutoriales de programas, con acercamiento automático.",
    sirve: "Enseñar una app, una planilla o tu propio sistema.",
    evita: "Mostrar la pantalla completa en vertical: no se lee nada.",
    frase: "Sumá una columna sin calculadora", acento: "#1a8f55",
    cortes: "Ninguno durante la acción. Sacá las esperas y las cargas.",
    encuadre: "Pantalla al 100 % para ubicar, 160 % en cada acción y de vuelta para mostrar el resultado. Tu cara, en un círculo de 430 px abajo a la izquierda.",
    letra: "Archivo Bold, 66 px, blanca, al lado del círculo. Dice qué se logra, no qué botón se toca.",
    elementos: ["Onda que marca cada clic", "Tecla grande cuando apretás una", "Rango que se marca en el mismo momento en que lo nombrás"],
    color: "Fondo de un color oscuro de tu marca, pantalla clara con sombra.",
    sonido: "Clic y teclas reales, un toque más fuertes.",
    linea: [["0,0 a 1,7", "Qué vas a lograr, con la pantalla entera."], ["1,7 a 2,5", "El mouse va a la celda y la cámara lo sigue."], ["2,5 a 5,5", "Se escribe la fórmula y se marca el rango."], ["5,5 a 6,2", "Tecla Enter y resultado."], ["6,2 a 10,0", "Se aleja para ver todo resuelto."]],
    no: ["Mostrar datos de clientes", "El círculo encima de lo que se está usando", "Acercamientos en cada movimiento del mouse"],
    capcut: ["Grabá la pantalla en alta, con el navegador angosto.", "Fotogramas clave de escala y posición en cada acción, 0,6 s.", "Tu clip con máscara Círculo y borde blanco.", "Texto grande para la tecla, con animación Rebote."],
    fuentes: ["Archivo:wght@500;600;700;800", "IBM+Plex+Mono:wght@500"], claves: "tutorial pantalla screencast app software planilla excel cursor zoom circulo",
  },
  {
    id: "chat", nombre: "Historia por chat", pro: false, usos: ["contar", "vender"], pose: 7.0, recorte: true,
    hace: "La conversación aparece mensaje a mensaje mientras la contás.",
    viene: "De los videos que cuentan una anécdota con los mensajes a la vista.",
    sirve: "Casos de clientes, objeciones de venta y anécdotas con remate.",
    evita: "Publicar chats reales sin permiso. Rearmalos y cambiá los nombres.",
    frase: "No bajes el precio: vendé más cantidad", acento: "#bfe8a8",
    cortes: "Ninguno. Cada mensaje es el cambio, uno cada 1,5 a 2 segundos.",
    encuadre: "Persona recortada abajo, hasta el pecho. La conversación ocupa la mitad de arriba.",
    letra: "Mensajes en Archivo Medium, 54 px. La idea del video, en Archivo ExtraBold de 74 px sobre caja negra, fija abajo.",
    elementos: ["Tres puntos de “escribiendo” antes de cada respuesta", "Globos que empujan a los anteriores hacia arriba", "Fondo de conversación con dibujitos suaves"],
    color: "Fondo arena, globos blancos para el cliente y de color para vos.",
    sonido: "Sonido corto al enviar y otro al recibir. Propios, no los de una aplicación conocida.",
    linea: [["0,0 a 2,2", "La idea fija abajo y el primer mensaje."], ["2,2 a 4,4", "Tu respuesta, después de los tres puntos."], ["4,4 a 7,7", "La duda y el número."], ["7,7 a 9,5", "El sí, y tu cara reaccionando."]],
    no: ["Copiar el diseño exacto de una aplicación", "Mensajes de más de dos renglones", "Mostrar la conversación completa desde el principio"],
    capcut: ["Armá los globos en Canva o con un generador de chats y exportalos sin fondo.", "Uno por pista, con entrada Rebote de 0,3 s.", "Subí los anteriores con fotogramas clave cuando entra uno nuevo.", "Quitar fondo a tu clip y contorno blanco."],
    fuentes: ["Archivo:wght@500;800"], claves: "chat mensajes whatsapp conversacion historia cliente globos anecdota venta",
  },
];

export const buscarEdicion = (id: string | null | undefined) => EDICIONES.find((e) => e.id === id);

export type Destino = { id: string; nombre: string; ancho: number; alto: number; nota: string };
export const DESTINOS: Destino[] = [
  { id: "9x16", nombre: "Vertical 9:16", ancho: 1080, alto: 1920, nota: "Dejá libres los 330 px de arriba, los 380 de abajo y 150 a la derecha: ahí van los botones de la red." },
  { id: "1x1", nombre: "Cuadrado 1:1", ancho: 1080, alto: 1080, nota: "Las medidas y alturas de este pedido son para 1080 × 1920: achicá la letra un 20 % y repartí las alturas en proporción. Dejá 60 px libres en cada borde." },
  { id: "16x9", nombre: "Horizontal 16:9", ancho: 1920, alto: 1080, nota: "Las medidas y alturas de este pedido son para 1080 × 1920: la persona ocupa la mitad izquierda y los elementos la derecha, con la letra al 75 %. Dejá 80 px libres en cada borde." },
];

const lista = (l: string[]) => l.map((x) => `- ${x}`).join("\n");

/** El pedido completo para un asistente que pueda editar archivos (Claude Code, Cursor, Codex) o para pasarle a un editor. */
export function promptEdicion(e: Edicion, d: Destino, frase: string, acento: string): string {
  return `Editá mi video hablado con el estilo «${e.nombre}». ${e.hace}

# 1. Lo que tenés
- Mi video: [ruta o archivo]. Soy yo hablando a cámara.
- Tomas de apoyo mías: [carpeta, o "no tengo"].
- Texto de apertura: "${frase || e.frase}"
- Color de acento: ${acento || e.acento}
Si falta el video, pedímelo antes de empezar. No generes personas, voces ni clientes.

# 2. Antes de editar
1. Transcribí el audio con el tiempo de cada palabra.
2. Marcá la frase que abre, las ideas, la palabra más fuerte de cada una y el cierre.
3. Señalá los silencios de más de 0,35 s, las muletillas y las repeticiones.
4. Mostrame una tabla con segundo, qué digo, qué se ve y qué se escribe. Esperá mi OK.

# 3. Salida
${d.ancho} × ${d.alto} px, 30 cuadros por segundo, H.264, audio AAC a -14 LUFS.
${d.nota}

# 4. El estilo
**Cortes.** ${e.cortes}
**Encuadre.** ${e.encuadre}
**Letra.** ${e.letra}
**Elementos.**
${lista(e.elementos)}
**Color.** ${e.color}
**Sonido.** ${e.sonido}

# 5. Ritmo de referencia
Es un ejemplo de los primeros segundos. Adaptalo a lo que digo: los cambios caen en mis palabras, no en estos números.
${e.linea.map(([s, q]) => `- ${s} s: ${q}`).join("\n")}

# 6. Cómo armarlo
- FFmpeg para cortar y unir. Las letras y los elementos, en HTML o Remotion, exportados cuadro por cuadro.${e.recorte ? "\n- Este estilo separa a la persona del fondo. Usá un modelo de recorte de video (por ejemplo Robust Video Matting) y revisá pelo, manos y lentes. Si el borde vibra, avisame en vez de taparlo." : ""}
- Entradas con curva que frena (cubic-bezier 0.16, 1, 0.3, 1), de 160 a 450 ms. Nada a velocidad constante, salvo los acercamientos lentos.
- La animación depende sólo del tiempo, así cada cuadro sale siempre igual.

# 7. No hagas
${lista([...e.no, "Texto encima de los ojos o la boca", "Cifras, frases o logos que no están en mi video"])}

# 8. Revisá antes de entregar
- Mirá un cuadro antes y uno después de cada corte.
- El texto coincide con lo que digo y aparece a menos de 0,1 s de la palabra.
- Todo se lee en un celular, sin zoom.
- Ninguna palabra quedó cortada al empezar o terminar un clip.
Entregame el video, los subtítulos en .srt y la lista de lo que no pudiste resolver.
`;
}

export const REFERENCIAS: [string, string, string][] = [
  ["Choppity: cómo editan Alex Hormozi, Leila Hormozi, Ali Abdaal, Tom Noske y Codie Sanchez", "https://www.choppity.com/tools/recreate-video-editing-style/", "Cortes cada 1 a 3 segundos, acercamientos de 10 a 20 % y letra palabra por palabra en Hormozi."],
  ["Submagic: los subtítulos de Devin Jatho", "https://www.submagic.co/blog/how-to-make-subtitles-like-devin-jatho-in-3-clicks", "Mayúsculas, efecto flotante y brillo en colores claros."],
  ["OpusClip: estéticas de edición en video corto, 2026", "https://www.opus.pro/blog/editing-aesthetics-dominating-short-form-2026", "Una sola toma, pantalla partida, fondo verde y video de usuario."],
  ["Olaf Motion: estilos de edición en YouTube, 2026", "https://olafmotion.com/trends-inspiration/best-youtube-editing-styles-2026/", "Documental, letra en movimiento y collage."],
  ["Storyblocks: collage y técnicas mixtas", "https://www.storyblocks.com/resources/blog/collage-and-mixed-media-animation-in-video", "Bajar a 12, 10 u 8 cuadros por segundo para que parezca hecho a mano."],
  ["Vizard: pasar un video hablado a collage de papel", "https://agent.vizard.ai/how-to/turn-a-talking-head-clip-into-a-paper-collage.html", "La persona queda en color real; el papel es lo de alrededor."],
];
