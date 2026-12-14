/* CHEZ café y deli (Córdoba): todo lo que es de esta marca. El logo está rearmado de la fachada (no hay archivo oficial);
   clientes, precios del club y descuentos son de ejemplo. */
window.MARCA = {
  id: "chez",
  nombre: "CHEZ",
  logo: ["CHEZ", "café y deli"],
  logoEstilo: "chez",
  sellos: 10,
  hitos: [{ en: 5, pct: 20 }, { en: 10, pct: 100 }],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 14,
  horasEntreSellosNfc: 3,
  membresia: { nombre: "Club Chez", precio: 45000, detalle: "Un café de autor por día y 10 % en pastelería, en cualquier local" },
  local: { lat: -31.4237, lng: -64.1852, radio: 120 },
  sucursales: [
    { id: "sanlorenzo", nombre: "San Lorenzo 135", zona: "Nueva Córdoba", direccion: "San Lorenzo 135, Córdoba", lat: -31.42372, lng: -64.18521 },
    { id: "petit", nombre: "CHEZ Petit", zona: "Bv. Chacabuco 690", direccion: "Bv. Chacabuco 690, Córdoba", lat: -31.42544, lng: -64.18364 },
    { id: "generalpaz", nombre: "General Paz", zona: "Lima 823", direccion: "Lima 823, Córdoba", lat: -31.41414, lng: -64.17205 },
  ],
  tema: {
    "--carbon": "#F2F0E9", "--panel": "#FFFFFF", "--linea": "#DCD7C8", "--gris": "#787362",
    "--crema": "#33312A", "--crema-2": "#6A6656", "--tinta": "#33312A", "--tinta-suave": "#7A7562",
    "--acento": "#7E7738", "--acento-2": "#5E5926", "--sobre-acento": "#FFFFFF", "--sobre-sello": "#FFFFFF",
    "--oliva": "#A39A5A", "--madera": "#D9BC8F",
  },
  semilla: [
    ["Lucía Bazán", [30, 26, 21, 16, 12, 8, 5, 2]],
    ["Martín Ochoa", [14, 9, 6, 1]],
    ["Vale Quinteros", [60, 41, 22]],
    ["Franco Allende", [8, 3]],
    ["Pilar Echenique", [25, 20, 17, 13, 10, 7, 4, 1, 0]],
    ["Germán Sosa", [90, 55]],
    ["Delfi Arias", [5]],
  ],
  // Como en la fachada: vapor sobre la C, "CHEZ", el arco "DESPERTÁ TUS SENTIDOS" y "café y deli" en cursiva.
  logoHtml: '<span class="chez" role="img" aria-label="CHEZ café y deli">' +
    '<svg class="chez-vapor" viewBox="0 0 30 64" aria-hidden="true"><path d="M17 62c-9-6-11-13-5-20s6-12-1-18c-5-4-5-10 1-15 2-2 5-3 7-6"/></svg>' +
    '<svg class="chez-arco" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="chez-curva" d="M16.7 52.4A44 44 0 1 1 93.7 88.3"/></defs>' +
    '<use href="#chez-curva" class="banda"/><text><textPath href="#chez-curva" startOffset="4" textLength="152" lengthAdjust="spacing" dominant-baseline="central">DESPERTÁ TUS SENTIDOS</textPath></text></svg>' +
    '<b>CHEZ</b><i>café y deli</i></span>',
};
// Sello: la taza con el mismo vapor del logo.
window.MARCA.selloIcono = function (c) {
  return '<g fill="none" stroke="' + c + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M27 50h38v8a16 16 0 0 1-16 16h-6a16 16 0 0 1-16-16z"/><path d="M65 53h3a6 6 0 0 1 0 12h-4M24 80h46"/>' +
    '<path class="vaporcito" d="M47 44c-5-3-6-7-3-10s3-6 0-9c-2-2-2-5 1-7"/></g>';
};
