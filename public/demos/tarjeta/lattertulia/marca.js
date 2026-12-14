/* Lattertulia (Nueva Córdoba): el azul noche y la tulipa crema de latte art de su perfil (@lattertulia.cafe), frente a Plaza España.
   Armado por output/cafes-cordoba/tarjetas-nuevas.mjs: editar ahí, no acá. */
window.MARCA = {
  id: "lattertulia",
  nombre: "Lattertulia",
  logo: ["Lattertulia", ""],
  logoEstilo: "lattertulia",
  sellos: 10,
  hitos: [{"en":5,"pct":20},{"en":10,"pct":100}],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4287, lng: -64.1836, radio: 120 },
  sucursales: [{"id":"plaza","nombre":"Plaza España","zona":"Nueva Córdoba","direccion":"Lattertulia, Plaza España, Córdoba","lat":-31.4287,"lng":-64.1836}],
  tema: {"--carbon":"#0B1D3F","--panel":"#132A55","--linea":"#2A4170","--gris":"#A9B3C7","--crema":"#ECE5DD","--crema-2":"#C9C2BA","--tinta":"#ECE5DD","--tinta-suave":"#A9B3C7","--acento":"#ECE5DD","--acento-2":"#C9C2BA","--sobre-acento":"#0B1D3F","--sobre-sello":"#ECE5DD","--premio":"#D19A6A"},
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<span class="lt" role="img" aria-label="Lattertulia, café de especialidad"><i class="lt-iso"></i><b>Lattertulia</b><small>café de especialidad</small></span>',
};
window.MARCA.selloIcono = function (c) { return '<path fill="' + c + '" fill-rule="evenodd" transform="translate(50 50) scale(0.78) translate(-50 -50)" d="M80.9 42.1L80.5 40.2L79.9 39.4L78.3 39.1L77.3 39.9L74.3 47.6L71.9 52.1L69.8 55.0L66.8 58.3L60.5 62.9L59.7 64.8L59.5 67.7L57.9 69.2L56.2 69.0L53.8 66.2L52.4 65.3L44.7 64.7L38.6 62.3L34.4 59.6L29.4 55.4L25.7 51.5L21.5 45.7L20.7 45.4L19.8 45.5L19.1 46.1L19.0 47.8L20.3 52.7L22.7 57.8L26.1 62.5L30.8 66.8L36.7 70.4L42.4 72.6L49.1 73.9L54.3 74.3L59.1 73.4L64.7 71.0L69.7 67.6L73.5 63.7L76.6 59.2L79.1 53.7L80.6 47.9ZM70.5 35.8L69.6 34.9L68.7 35.2L61.7 41.9L55.7 46.5L53.0 50.4L52.2 51.2L51.3 51.0L49.2 48.2L46.7 46.0L36.2 41.4L30.3 37.4L29.0 37.6L28.5 39.5L28.5 42.4L29.0 45.4L31.2 49.7L33.2 51.8L35.4 53.4L41.7 56.4L54.7 60.6L58.0 57.3L64.2 52.4L67.7 48.2L69.2 45.4L70.3 42.1L70.7 39.6ZM41.2 26.1L40.6 28.1L40.5 31.6L41.1 35.2L42.0 37.5L43.9 39.8L47.7 41.6L50.4 44.0L51.3 44.2L51.9 43.8L53.8 41.7L58.1 38.5L59.8 36.7L60.5 34.4L60.5 32.4L59.7 30.0L58.4 28.8L57.1 28.3L55.8 28.3L54.7 28.8L52.7 31.4L51.1 35.2L50.1 35.8L49.2 35.2L43.4 26.3L42.6 25.5L41.7 25.5Z"/>'; };
