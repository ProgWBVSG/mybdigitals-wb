/* Nevora Café (Nueva Córdoba): el verde salvia y la letra de @nevora.cafe, en José Manuel Estrada 23.
   Armado por output/cafes-cordoba/tarjetas-nuevas.mjs: editar ahí, no acá. */
window.MARCA = {
  id: "nevoracafe",
  nombre: "Nevora Café",
  logo: ["Nevora Café", ""],
  logoEstilo: "nevora",
  sellos: 10,
  hitos: [{"en":5,"pct":25},{"en":10,"pct":100}],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4247, lng: -64.1868, radio: 120 },
  sucursales: [{"id":"estrada","nombre":"Estrada 23","zona":"Nueva Córdoba","direccion":"José Manuel Estrada 23, Córdoba","lat":-31.4247,"lng":-64.1868}],
  tema: {"--carbon":"#3F6453","--panel":"#47705E","--linea":"#628A77","--gris":"#CFDCD3","--crema":"#F3EEE4","--crema-2":"#DCD6CA","--tinta":"#F3EEE4","--tinta-suave":"#CFDCD3","--acento":"#F3EEE4","--acento-2":"#DCD6CA","--sobre-acento":"#2D4A3C","--sobre-sello":"#F3EEE4","--premio":"#F3EEE4"},
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<span class="nv" role="img" aria-label="Nevora café"><i class="nv-palabra"></i><em>café</em></span>',
};
window.MARCA.selloIcono = function (c) { return '<path fill="' + c + '" fill-rule="evenodd" transform="translate(50 50) scale(0.72) translate(-50 -50)" d="M67.1 27.8L63.6 25.8L60.2 25.2L59.6 24.6L54.0 24.6L53.5 25.2L48.6 26.5L45.5 28.4L42.0 31.9L39.8 35.1L38.9 37.0L38.1 37.4L37.7 36.9L38.1 30.9L38.8 28.6L39.8 26.9L39.7 26.5L25.7 26.4L23.0 26.7L23.4 27.1L24.8 27.3L26.9 28.2L28.3 29.6L29.5 33.1L29.6 35.0L29.5 69.0L29.0 71.6L27.9 73.4L25.0 75.3L42.3 75.3L40.6 74.2L39.0 72.6L38.1 70.0L38.1 68.1L37.7 66.8L37.7 42.0L40.0 36.7L44.0 31.7L47.4 29.5L50.7 28.4L52.6 28.2L55.7 28.4L57.8 28.9L60.2 30.5L61.9 32.2L62.5 33.4L63.7 37.5L64.0 40.2L63.7 70.0L62.4 73.2L59.7 75.3L76.9 75.3L74.7 74.1L73.7 73.1L72.5 70.1L72.3 64.2L71.9 63.5L71.8 37.4L71.4 36.4L71.3 34.7L70.2 31.7L68.6 29.3Z"/>'; };
