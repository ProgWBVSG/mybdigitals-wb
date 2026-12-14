/* Café de Barrio (Córdoba): todo lo que es de esta marca. Logo real; clientes, precios del club y descuentos son de ejemplo. */
window.MARCA = {
  id: "cafedebarrio",
  nombre: "Café de Barrio",
  logo: ["café de", "barrio"],
  logoEstilo: "barrio",
  sellos: 10,
  hitos: [{ en: 5, pct: 30 }, { en: 10, pct: 100 }],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  membresia: { nombre: "Club de Barrio", precio: 39000, detalle: "Un café de especialidad por día, de lunes a viernes, en cualquier local" },
  // Para el aviso por cercanía se usa el local más próximo.
  local: { lat: -31.4246, lng: -64.1856, radio: 120 },
  sucursales: [
    { id: "bsas", nombre: "Buenos Aires 601", zona: "Frente al Buen Pastor", direccion: "Buenos Aires 601, Córdoba", lat: -31.42372, lng: -64.18569 },
    { id: "chacabuco", nombre: "Chacabuco 611", zona: "Nueva Córdoba", direccion: "Bv. Chacabuco 611, Córdoba", lat: -31.42467, lng: -64.18296 },
    { id: "independencia", nombre: "Independencia 812", zona: "Nueva Córdoba", direccion: "Independencia 812, Córdoba", lat: -31.42563, lng: -64.18821 },
  ],
  tema: {
    "--carbon": "#121011", "--panel": "#1E1C1D", "--linea": "#353233", "--gris": "#A29C98",
    "--crema": "#F5F2EC", "--crema-2": "#D9D3CA", "--tinta": "#121011", "--tinta-suave": "#5F5853",
    "--acento": "#A8E8FA", "--acento-2": "#5FC3DF", "--sobre-acento": "#0E1A1F", "--sobre-sello": "#121011",
    "--caramelo": "#E8B17B", "--madera": "#7E340F",
  },
  semilla: [
    ["Mica Ferreyra", [30, 26, 21, 16, 12, 8, 5, 2]],
    ["Juan Cruz Ledesma", [14, 9, 6, 1]],
    ["Flor Bustos", [60, 41, 22]],
    ["Nacho Peralta", [8, 3]],
    ["Cami Olmedo", [25, 20, 17, 13, 10, 7, 4, 1, 0]],
    ["Santi Moyano", [90, 55]],
    ["Agus Carranza", [5]],
  ],
  // Logo real en blanco y negro: el vaso en línea fina y las letras delante, cortando la línea.
  logoHtml: '<span class="cartel"><svg class="cartel-vaso" viewBox="0 0 150 150" aria-hidden="true">' +
    '<path class="luz" d="M28 34c0-9 6-15 15-15h64c9 0 15 6 15 15v4c5 1 8 5 8 10v6c0 5-4 9-9 9h-1l-10 66c-1 8-7 13-15 13H54c-8 0-14-5-15-13L29 63h-1c-5 0-9-4-9-9v-6c0-5 3-9 9-10z"/>' +
    '<path class="trazo" d="M33 54h84M35 40h80M40 64l9 62c1 5 4 8 9 8h34c5 0 8-3 9-8l9-62"/></svg>' +
    '<i class="placa" aria-hidden="true"></i><img class="letras" src="logo.png" alt="Café de Barrio" width="300" height="119"></span>',
};
// Sello: el vaso para llevar con tapa, en línea como su cartel.
window.MARCA.selloIcono = function (c) {
  return '<g fill="none" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M32 30h36a4 4 0 0 1 4 4v4H28v-4a4 4 0 0 1 4-4z"/><path d="M26 38h48v6H26z"/>' +
    '<path d="M30 44l5 34a4 4 0 0 0 4 3h22a4 4 0 0 0 4-3l5-34"/><path d="M32 58h36M33 66h34"/></g>';
};
