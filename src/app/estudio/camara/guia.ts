/* Qué hace cada cámara, para qué parte del video sirve y qué provoca.
   Lo que sale de un estudio está en FUENTES; el resto es oficio de rodaje y edición. */

export const PARTES = ["Gancho", "Desarrollo", "Giro", "Cierre"] as const;
/** 2: acá rinde más · 1: también sirve · 0: mejor otra */
export type Uso = 0 | 1 | 2;

export type Guia = {
  id: string;
  nombre: string;
  hace: string;
  dice: string;
  partes: [Uso, Uso, Uso, Uso];
  porque: string;
  caracter: string;
  retencion: string;
  dura: string;
  evita: string;
  prompt: string;
};

export const GUIAS: Guia[] = [
  {
    id: "acercar", nombre: "Acercamiento", hace: "Avanza hacia lo importante",
    dice: "Esto importa, prestá atención.",
    partes: [1, 1, 2, 0],
    porque: "Arrancalo un segundo antes de la respuesta y que llegue justo con la palabra clave.",
    caracter: "Tensión que crece. Cercanía.",
    retencion: "Lo que se agranda hacia nosotros llama la atención casi sin querer. Además promete: si te acercás, algo se va a revelar.",
    dura: "De 2 a 6 segundos. Medio segundo si es un golpe.",
    evita: "Acercarte a algo que no cambia ni se explica.",
    prompt: "la cámara avanza lento hacia el objeto principal, de plano general a primer plano, y frena suave al llegar",
  },
  {
    id: "alejar", nombre: "Alejamiento", hace: "Retrocede y muestra el contexto",
    dice: "Esta era la historia completa.",
    partes: [0, 1, 1, 2],
    porque: "En el cierre, para mostrar el resultado entero después de haber explicado el detalle.",
    caracter: "Alivio y perspectiva. Lento, también soledad.",
    retencion: "Retiene si al abrir aparece algo que no se veía. Si solo se achica, avisa que terminó y la gente se va.",
    dura: "De 3 a 6 segundos.",
    evita: "Usarlo en el gancho: quita urgencia.",
    prompt: "la cámara arranca en un primer plano del detalle y retrocede hasta mostrar toda la escena, con una sorpresa que aparece al abrir",
  },
  {
    id: "fija", nombre: "Fija", hace: "No se mueve; cambia lo de adentro",
    dice: "Mirá lo que pasa acá.",
    partes: [0, 2, 0, 1],
    porque: "Cuando hay que leer: precios, pasos, pantallas de una app.",
    caracter: "Clara y seria. No opina.",
    retencion: "Sola no engancha. Hacé que algo entre, salga o cambie cada 2 o 3 segundos.",
    dura: "Lo que tardás en leer el texto en voz alta.",
    evita: "Dos planos quietos seguidos sin que cambie nada.",
    prompt: "cámara fija y frontal, sin ningún movimiento; todo lo que se mueve está dentro del cuadro",
  },
  {
    id: "paneo", nombre: "Paneo", hace: "Gira de costado desde un punto",
    dice: "Hay más para ver, seguime.",
    partes: [0, 2, 1, 0],
    porque: "Para recorrer opciones, una línea de tiempo o los productos de un local.",
    caracter: "Ordenado, tranquilo, de recorrida.",
    retencion: "Cada cosa que entra al cuadro es una novedad. Guardá la mejor para el final del giro.",
    dura: "Unos 7 segundos por pantalla si hay detalle. Más rápido, la imagen tironea.",
    evita: "Texto ancho: se corta en los bordes.",
    prompt: "la cámara gira en horizontal de izquierda a derecha desde un punto fijo, a velocidad pareja, y termina en el elemento más importante",
  },
  {
    id: "cabeceo", nombre: "Cabeceo", hace: "Sube o baja la mirada",
    dice: "Mirá el tamaño que tiene.",
    partes: [1, 1, 2, 0],
    porque: "Para revelar algo grande arriba, o para recorrer una lista en un video vertical.",
    caracter: "Hacia arriba, admiración. Hacia abajo, vuelta a la realidad.",
    retencion: "Esconde el final hasta lo último: la curiosidad dura lo que dura la subida.",
    dura: "De 1,5 a 4 segundos.",
    evita: "Terminar en un cielo vacío.",
    prompt: "la cámara sube la mirada desde la base hasta la punta, sin desplazarse, y frena cuando aparece lo que estaba escondido arriba",
  },
  {
    id: "orbita", nombre: "Órbita", hace: "Rodea el objeto sin soltarlo",
    dice: "Miralo bien, vale la pena.",
    partes: [1, 1, 0, 2],
    porque: "Para lucir el producto terminado justo antes de pedir la compra.",
    caracter: "Valor, cuidado, producto caro.",
    retencion: "Muestra un lado nuevo todo el tiempo. En un estudio de compras online, poder girar el producto dio más ganas de comprar que una foto fija.",
    dura: "De 2 a 5 segundos para un cuarto de vuelta.",
    evita: "Bloques de texto: nadie lee mientras gira.",
    prompt: "la cámara rodea el producto en un arco de 90 grados, siempre a la misma distancia y con el producto en el centro",
  },
  {
    id: "mano", nombre: "Cámara en mano", hace: "Camina y tiembla apenas",
    dice: "Esto está pasando de verdad.",
    partes: [2, 1, 1, 0],
    porque: "Para arrancar en medio de la acción: entrar al local, mostrar un problema.",
    caracter: "Cercana, urgente, sin producción.",
    retencion: "Te pone adentro. En un estudio con 44 personas, la cámara en movimiento las metió más en la escena que la cámara quieta.",
    dura: "Hasta 5 segundos, con temblor leve.",
    evita: "Números chicos y temblor fuerte: cansa y puede marear.",
    prompt: "cámara en mano que camina hacia la escena, con un temblor leve y natural, a la altura de los ojos",
  },
  {
    id: "golpe", nombre: "Golpe de zoom", hace: "Cierra el lente de una vez",
    dice: "¡Esto! Acá está la clave.",
    partes: [2, 1, 2, 0],
    porque: "En la palabra más fuerte del gancho o en el remate, junto con un sonido seco.",
    caracter: "Sorpresa, humor, énfasis.",
    retencion: "Corta la monotonía y señala dónde mirar. Usá uno por idea: repetido, deja de sorprender.",
    dura: "Un cuarto de segundo, y después quieto para que se lea.",
    evita: "Más de uno cada dos segundos.",
    prompt: "zoom brusco de plano general a primer plano en un cuarto de segundo, con un rebote mínimo, y después la cámara queda quieta",
  },
  {
    id: "latigo", nombre: "Barrido", hace: "Gira tan rápido que borronea",
    dice: "Y mientras tanto, del otro lado…",
    partes: [1, 2, 1, 0],
    porque: "Para pasar de un punto al siguiente, o del antes al después, sin que se note el corte.",
    caracter: "Energía, apuro, ritmo.",
    retencion: "El corte queda escondido en el borrón y la escena nueva empieza con impulso, sin un hueco para irse.",
    dura: "De 4 a 8 cuadros. Después, un segundo quieto.",
    evita: "Cambiar de dirección entre una escena y la otra.",
    prompt: "barrido horizontal rapidísimo con desenfoque de movimiento que esconde el corte; la escena siguiente entra en la misma dirección",
  },
  {
    id: "holandes", nombre: "Ángulo holandés", hace: "Se inclina y se endereza",
    dice: "Acá hay algo que no anda bien.",
    partes: [2, 0, 1, 0],
    porque: "Inclinada mientras contás el problema; derecha cuando llega la solución.",
    caracter: "Incomodidad, desorden, tensión.",
    retencion: "Un cuadro torcido se siente sin terminar. Enderezarlo es la recompensa, así que hacelo esperar.",
    dura: "De 2 a 4 segundos, con 15 a 25 grados.",
    evita: "Menos de 5 grados: parece un error.",
    prompt: "plano inclinado 20 grados hacia un lado que se endereza de a poco hasta quedar nivelado cuando aparece la solución",
  },
];

export const FUENTES: { que: string; quien: string; url: string }[] = [
  { que: "Con la cámara en movimiento la gente se sintió más adentro de la escena que con la cámara quieta. Entre un movimiento y otro no hubo diferencia: elegí por lo que querés decir.", quien: "Yilmaz y otros, 2023", url: "https://www.frontiersin.org/articles/10.3389/fnins.2023.1160843/full" },
  { que: "Lo que se agranda hacia nosotros captura la atención.", quien: "Franconeri y Simons, 2003", url: "https://visualcognition.psych.northwestern.edu/publications/FranconeriSimons_Motion.pdf" },
  { que: "Un producto que se puede girar dio más intención de compra que una foto fija.", quien: "Kim, Baek y Yoon, 2020", url: "https://digitalcommons.bryant.edu/mark_jou/125" },
  { que: "Siete segundos por pantalla para que un paneo no tironee.", quien: "RED, fabricante de cámaras", url: "https://www.red.com/red-101/camera-panning-speed" },
  { que: "De 15 a 25 grados para el ángulo holandés.", quien: "Adobe", url: "https://www.adobe.com/creativecloud/video/production/cinematography/camera-shots-and-angles/dutch-angle-shot" },
];
