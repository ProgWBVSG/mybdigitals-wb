/* CaféClub (Nueva Córdoba): el verde y el sello "Directo al grano" de cafeclubcba.com.ar, con la guarda a cuadros de su vidriera.
   Armado por output/cafes-cordoba/tarjetas-nuevas.mjs: editar ahí, no acá. */
window.MARCA = {
  id: "cafeclub",
  nombre: "CaféClub",
  logo: ["CaféClub", ""],
  logoEstilo: "cafeclub",
  sellos: 10,
  hitos: [{"en":5,"pct":30},{"en":10,"pct":100}],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4262, lng: -64.1823, radio: 120 },
  sucursales: [{"id":"salguero","nombre":"Obispo Salguero 491","zona":"Nueva Córdoba","direccion":"Obispo Salguero 491, Córdoba","lat":-31.4262,"lng":-64.1823}],
  tema: {"--carbon":"#F6F8EC","--panel":"#FFFFFF","--linea":"#DCE3CB","--gris":"#585C52","--crema":"#1A4F22","--crema-2":"#2E6436","--tinta":"#1A3A1E","--tinta-suave":"#585C52","--acento":"#1A4F22","--acento-2":"#0F3315","--sobre-acento":"#FFFFFF","--sobre-sello":"#F6F8EC","--premio":"#BD5722"},
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<span class="cc" role="img" aria-label="CaféClub, directo al grano"><img src="propias/sello.png" alt="" width="357" height="357"></span>',
};
window.MARCA.selloIcono = function (c) { return '<path fill="' + c + '" fill-rule="evenodd" transform="translate(50 50) scale(0.74) translate(-50 -50)" d="M21.0 47.6L20.4 50.7L20.4 56.0L21.0 58.8L22.7 62.4L24.2 64.6L27.2 67.0L29.9 68.3L33.0 69.2L39.3 69.5L44.5 68.3L49.3 65.6L51.6 67.3L55.6 68.9L59.0 69.5L63.1 69.5L67.7 68.6L71.3 67.0L73.5 65.4L77.1 61.2L79.1 56.2L68.9 56.0L67.3 58.7L65.8 60.3L63.7 61.3L61.8 61.6L58.8 60.9L56.6 59.0L55.3 55.1L55.3 51.9L56.2 47.6L58.5 43.3L59.7 42.1L62.1 40.8L65.9 40.5L68.3 41.5L69.5 42.7L70.7 46.0L80.4 46.0L80.6 44.2L79.7 40.8L78.0 37.8L75.7 35.4L71.1 33.1L68.7 32.5L61.8 32.5L57.1 33.8L52.8 36.2L50.3 34.5L47.3 33.1L44.5 32.5L37.9 32.5L31.7 34.4L28.1 36.6L23.9 41.2L22.0 44.8ZM42.1 40.5L44.7 41.8L46.1 43.9L44.2 51.9L44.5 56.7L42.9 59.3L41.3 60.6L38.0 61.6L35.8 61.3L34.3 60.6L32.5 58.7L31.7 57.3L31.4 51.0L32.1 48.2L34.0 44.0L36.2 41.8L39.2 40.5Z"/>'; };
