/* PAUZA · café de especialidad & vermut bar (Córdoba, 3 locales). Sello rearmado en vector desde su foto de perfil.
   Clientes, descuentos y precio de la membresía son de ejemplo. */
window.MARCA = {
  id: "pauza",
  nombre: "PAUZA",
  logo: ["PAUZA", "café de especialidad"],
  logoEstilo: "pauza",
  sellos: 10,
  hitos: [{ en: 5, pct: 25 }, { en: 10, pct: 100 }],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4253, lng: -64.1837, radio: 120 },
  sucursales: [
    { id: "chacabuco", nombre: "Chacabuco 682", zona: "Nueva Córdoba", direccion: "Bv. Chacabuco 682, Córdoba", lat: -31.4253, lng: -64.1837 },
    { id: "estrada", nombre: "Estrada 175", zona: "Nueva Córdoba", direccion: "Av. Estrada 175, Córdoba", lat: -31.4249, lng: -64.1880 },
    { id: "caseros", nombre: "Caseros 79", zona: "Centro", direccion: "Caseros 79, Córdoba", lat: -31.4170, lng: -64.1843 },
  ],
  tema: {
    "--carbon": "#F9F0E9", "--panel": "#FFFFFF", "--linea": "#E2D5C8", "--gris": "#7A7466",
    "--crema": "#2B2E22", "--crema-2": "#555847", "--tinta": "#2B2E22", "--tinta-suave": "#7A7466",
    "--acento": "#2B2E22", "--acento-2": "#16180F", "--sobre-acento": "#F9F0E9", "--sobre-sello": "#C9B79F",
    "--ladrillo": "#A65A3C", "--kraft": "#C9B79F",
  },
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<svg class="pz-sello" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="pz-a" d="M26 100a74 74 0 0 1 148 0"/><path id="pz-b" d="M14 100a86 86 0 0 0 172 0"/></defs><circle cx="100" cy="100" r="62" fill="none" stroke="currentColor" stroke-width="1.6"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6"><path d="M52 115V85h6a8 8 0 0 1 0 16h-6"/><path d="M69 115 78 85l9 30M71 110h14"/><path d="M94 85v20a8 8 0 0 0 16 0V85"/><path d="M114 85h15l-15 30h16"/><path d="M134 115l9-30 9 30M136 110h14"/></g><circle cx="90.5" cy="115.5" r="2.3400000000000003" fill="currentColor"/><g class="pz-giro"><text><textPath href="#pz-a" startOffset="50%" text-anchor="middle">CAFÉ DE ESPECIALIDAD</textPath></text><text><textPath href="#pz-b" startOffset="50%" text-anchor="middle">&amp; VERMUT BAR</textPath></text></g></svg>',
};
// Sello: el símbolo de pausa (dos barras) con el punto de PA.UZA abajo.
window.MARCA.selloIcono = function (c) {
  return '<g fill="' + c + '"><rect x="33" y="31" width="9" height="38" rx="1.5"/><rect x="50" y="31" width="9" height="38" rx="1.5"/><circle class="punto" cx="68" cy="64.5" r="4.5"/></g>';
};
