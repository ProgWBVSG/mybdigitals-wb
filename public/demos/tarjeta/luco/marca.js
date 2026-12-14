/* Luco Gourmet (Nueva Córdoba): el oliva, la vainilla y el logo de Luco Gourmet, comedor y mercado en José Manuel Estrada 54.
   Armado por output/cafes-cordoba/tarjetas-nuevas.mjs: editar ahí, no acá. */
window.MARCA = {
  id: "luco",
  nombre: "Luco Gourmet",
  logo: ["Luco Gourmet", ""],
  logoEstilo: "luco",
  sellos: 10,
  hitos: [{"en":5,"pct":10},{"en":10,"pct":20}],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4245, lng: -64.1871, radio: 120 },
  sucursales: [{"id":"estrada","nombre":"Estrada 54","zona":"Nueva Córdoba","direccion":"José Manuel Estrada 54, Córdoba","lat":-31.4245,"lng":-64.1871}],
  tema: {"--carbon":"#62714F","--panel":"#6C7B58","--linea":"#83916E","--gris":"#E0CEBD","--crema":"#F3EBE2","--crema-2":"#E0CEBD","--tinta":"#F3EBE2","--tinta-suave":"#E0CEBD","--acento":"#E3A95B","--acento-2":"#D0944A","--sobre-acento":"#262626","--sobre-sello":"#F3EBE2","--premio":"#E3A95B"},
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<span class="lu" role="img" aria-label="Luco Gourmet, comedor y mercado"><img src="propias/logo.png" alt="" width="900" height="514"></span>',
};
window.MARCA.selloIcono = function (c) { return '<path fill="' + c + '" fill-rule="evenodd" transform="translate(50 50) scale(0.8) translate(-50 -50)" d="M63.0 36.2L62.2 41.7L59.7 47.5L57.0 51.4L51.6 57.9L48.5 63.3L47.3 67.0L46.6 70.1L46.3 74.8L46.7 76.1L47.8 72.8L48.8 71.1L53.5 66.1L59.9 60.9L61.9 58.4L63.9 54.7L65.5 49.1L65.8 43.6L64.7 39.2L63.7 37.0ZM42.5 20.0L40.0 20.5L37.0 22.4L35.0 24.7L34.3 26.0L34.2 26.9L34.7 27.2L37.4 26.6L39.7 26.8L42.6 27.7L44.8 29.1L46.1 30.4L47.1 32.6L47.4 34.8L47.2 38.0L45.9 41.7L36.7 58.1L34.8 63.4L34.5 66.4L35.4 70.0L37.6 73.7L39.9 76.2L43.9 79.6L44.9 79.9L44.9 79.0L42.4 74.7L41.2 71.2L40.8 68.1L41.2 63.9L43.7 58.9L50.9 49.1L53.2 45.5L55.9 39.3L56.6 36.0L56.7 33.1L56.2 30.5L55.4 28.6L53.8 26.1L51.9 23.9L49.9 22.3L47.6 21.0L44.9 20.1Z"/>'; };
