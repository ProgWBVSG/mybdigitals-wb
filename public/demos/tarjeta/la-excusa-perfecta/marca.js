/* La Excusa Perfecta (San Lorenzo 47, Nueva Córdoba): logo real con el fondo quitado.
   Clientes, descuentos y precio del club son de ejemplo. */
window.MARCA = {
  id: "laexcusa",
  nombre: "La Excusa Perfecta",
  logo: ["La Excusa", "perfecta"],
  logoEstilo: "excusa",
  sellos: 10,
  hitos: [{ en: 5, pct: 30 }, { en: 10, pct: 100 }],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4229, lng: -64.1867, radio: 120 },
  sucursales: [
    { id: "sanlorenzo", nombre: "San Lorenzo 47", zona: "Frente al Buen Pastor", direccion: "San Lorenzo 47, Córdoba", lat: -31.4229, lng: -64.1867 },
  ],
  tema: {
    "--carbon": "#F3E4DE", "--panel": "#FFFFFF", "--linea": "#E2CCC4", "--gris": "#8A6E6B",
    "--crema": "#291717", "--crema-2": "#5A4040", "--tinta": "#291717", "--tinta-suave": "#8A6E6B",
    "--acento": "#7A3E44", "--acento-2": "#5C2B31", "--sobre-acento": "#FFFFFF", "--sobre-sello": "#FFFFFF",
    "--menta": "#7FBE9B", "--salvia": "#B9CBBF",
  },
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<img class="lx-logo" src="propias/logo.webp" alt="La Excusa Perfecta" width="640" height="183">',
};
// Sello: el café en cucurucho, el de autor de la casa.
window.MARCA.selloIcono = function (c) {
  return '<g fill="none" stroke="' + c + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M35 44h30L50 82z"/><path d="M40 53l14 11M45 46l15 12M38 48l3 3M58 52l-9 11M52 46l-12 10M64 47l-4 3" stroke-width="1.8"/>' +
    '<path class="espuma" d="M33 44c-2-7 4-11 9-9 1-6 9-8 12-3 4-3 11 0 10 6 4 1 4 6 1 6"/></g>';
};
