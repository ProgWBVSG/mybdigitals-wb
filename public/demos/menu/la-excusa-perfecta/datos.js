/* La Excusa Perfecta · carta demo armada por MYB Digitals (output/cafes-cordoba/armar.mjs). Estado compartido en localStorage.
   El estado vive en localStorage del navegador: si abrís la carta y la cocina en dos pestañas, se hablan solas. */
export const MARCA = {"nombre":"La Excusa Perfecta","sub":"Cafetería & pastelería","inicial":"LE"};

export const CATS = [["desayunos","Desayunos y meriendas"],["autor","Cafetería de autor"],["cafe","Café y té"],["frios","Cafés fríos"],["batidos","Batidos y jugos"],["pasteleria","Pastelería"],["sintacc","Sin TACC"]];
export const CARTA = [
 {
  "id": "avocado",
  "cat": "desayunos",
  "nombre": "Avocado",
  "desc": "Infusión, tostón de masa madre, revuelto de huevos, palta, cherry, dip de queso crema, jamón y queso y jugo de naranja.",
  "precio": 18000,
  "efectivo": 16200,
  "vaBien": "flat-white"
 },
 {
  "id": "omelette",
  "foto": "propias/foto-omelette",
  "cat": "desayunos",
  "nombre": "Omelette",
  "desc": "Infusión, omelette de jamón y mozzarella y jugo de naranja.",
  "precio": 15500,
  "efectivo": 13950
 },
 {
  "id": "saludable",
  "foto": "propias/foto-saludable",
  "cat": "desayunos",
  "nombre": "Saludable",
  "desc": "Infusión, tostadas de pan multicereal, dip de queso crema, jamón y queso y frutas de estación.",
  "precio": 15500,
  "efectivo": 13950
 },
 {
  "id": "simple",
  "foto": "propias/foto-simple",
  "cat": "desayunos",
  "nombre": "Simple",
  "desc": "Infusión con dos medialunas, dos criollos o tres tostadas.",
  "corta": "Infusión con dos medialunas, dos criollos o tres tostadas",
  "precio": 7500,
  "efectivo": 6750,
  "elegir": {
   "titulo": "¿Con qué?",
   "opciones": [
    "Dos medialunas",
    "Dos criollos",
    "Tres tostadas"
   ],
   "def": 0
  },
  "vaBien": "exprimido"
 },
 {
  "id": "tostado",
  "foto": "propias/foto-tostado",
  "cat": "desayunos",
  "nombre": "Tostado",
  "desc": "Infusión y tostado de pan de molde de jamón cocido y queso.",
  "precio": 16500,
  "efectivo": 14850,
  "vaBien": "exprimido"
 },
 {
  "id": "bowls",
  "cat": "desayunos",
  "nombre": "Bowls",
  "desc": "Infusión y bowl de yogur, cereales y frutas de estación.",
  "precio": 15500,
  "efectivo": 13950
 },
 {
  "id": "bacon",
  "cat": "desayunos",
  "nombre": "Bacon",
  "desc": "Infusión, dos tostadas de pan de campo y huevo revuelto con panceta crocante.",
  "precio": 15000,
  "efectivo": 13500,
  "vaBien": "exprimido"
 },
 {
  "id": "keto",
  "cat": "desayunos",
  "nombre": "Pancake keto",
  "desc": "Infusión y dos pancakes a base de coco, huevo y harina de maní, con miel y frutas de estación.",
  "precio": 15000,
  "efectivo": 13500
 },
 {
  "id": "dulce",
  "foto": "propias/foto-dulce",
  "cat": "desayunos",
  "nombre": "Dulce",
  "desc": "Infusión y torta individual.",
  "precio": 15500,
  "efectivo": 13900,
  "elegir": {
   "titulo": "¿Qué torta?",
   "opciones": [
    "Lemon pie",
    "Cheesecake",
    "Mousse de chocolate",
    "Cabsha"
   ],
   "def": 0
  }
 },
 {
  "id": "cucurucho",
  "cat": "autor",
  "nombre": "Café en cucurucho",
  "desc": "Shot de espresso y leche texturizada en un cono de helado bañado en chocolate.",
  "precio": 7700,
  "efectivo": 6930,
  "vaBien": "cookie"
 },
 {
  "id": "affogato-excusa",
  "cat": "autor",
  "nombre": "Affogato La Excusa",
  "desc": "Shot de espresso, helado a elección y praliné, en cono de helado.",
  "precio": 8800,
  "efectivo": 7920
 },
 {
  "id": "pistacho",
  "cat": "autor",
  "nombre": "Pistacho",
  "desc": "Shot de espresso, leche texturizada y syrup de pistacho.",
  "precio": 5800,
  "efectivo": 5220,
  "vaBien": "croissant-pistacho"
 },
 {
  "id": "affogato",
  "cat": "autor",
  "nombre": "Affogato",
  "desc": "Shot de espresso y helado a elección.",
  "precio": 8300,
  "efectivo": 7470
 },
 {
  "id": "kids",
  "cat": "autor",
  "nombre": "Infusión kids",
  "desc": "Para los más chicos.",
  "precio": 4600,
  "efectivo": 4140,
  "vaBien": "alfajor"
 },
 {
  "id": "espresso",
  "cat": "cafe",
  "nombre": "Espresso",
  "desc": "Café de especialidad.",
  "precio": 3900,
  "efectivo": 3500,
  "vaBien": "alfajor"
 },
 {
  "id": "cortado",
  "foto": "propias/foto-cortado",
  "cat": "cafe",
  "nombre": "Cortado",
  "desc": "Espresso con un toque de leche.",
  "precio": 4100,
  "efectivo": 3700,
  "vaBien": "medialuna"
 },
 {
  "id": "flat-white",
  "foto": "propias/foto-flat-white",
  "cat": "cafe",
  "nombre": "Flat white",
  "desc": "Doble espresso y leche texturizada.",
  "precio": 5200,
  "efectivo": 4700,
  "elegir": {
   "titulo": "¿Qué leche?",
   "opciones": [
    "Entera",
    "Descremada",
    "De almendras"
   ],
   "def": 0
  },
  "sacar": [
   "Azúcar"
  ],
  "vaBien": "medialuna"
 },
 {
  "id": "capuchino",
  "foto": "propias/foto-capuchino",
  "cat": "cafe",
  "nombre": "Capuchino",
  "desc": "Espresso, leche espumada y cacao.",
  "precio": 5200,
  "efectivo": 4700,
  "vaBien": "medialuna"
 },
 {
  "id": "te",
  "cat": "cafe",
  "nombre": "Té en hebras",
  "desc": "Blends en tetera.",
  "precio": 5500,
  "efectivo": 4950,
  "elegir": {
   "titulo": "¿Qué blend?",
   "opciones": [
    "Comarca Andina",
    "Winter in London",
    "Jardines de Babilonia",
    "Elixir"
   ],
   "def": 0
  },
  "vaBien": "medialuna"
 },
 {
  "id": "frappe",
  "cat": "frios",
  "nombre": "Frappé",
  "desc": "Shot de espresso, leche, hielo, syrup y crema chantilly.",
  "precio": 9900,
  "efectivo": 8910,
  "elegir": {
   "titulo": "¿De qué?",
   "opciones": [
    "Oreo",
    "Dulce de leche",
    "Avellana"
   ],
   "def": 0
  },
  "vaBien": "cookie"
 },
 {
  "id": "ice-latte",
  "foto": "propias/foto-ice-latte",
  "cat": "frios",
  "nombre": "Ice latte",
  "desc": "Shot de espresso, leche y hielo. Syrup opcional.",
  "precio": 4900,
  "efectivo": 4410,
  "sacar": [
   "Hielo"
  ]
 },
 {
  "id": "ice-coffee",
  "cat": "frios",
  "nombre": "Ice coffee",
  "desc": "Dos shots de espresso, americano y hielo.",
  "precio": 4600,
  "efectivo": 4140,
  "sacar": [
   "Hielo"
  ]
 },
 {
  "id": "ice-cream",
  "cat": "frios",
  "nombre": "Ice cream",
  "desc": "Dos shots de espresso, una bocha de helado y crema chantilly.",
  "precio": 10500,
  "efectivo": 9450
 },
 {
  "id": "licuado",
  "cat": "batidos",
  "nombre": "Licuado clásico",
  "desc": "Con leche o con agua.",
  "precio": 7200,
  "efectivo": 6480,
  "elegir": {
   "titulo": "¿De qué?",
   "opciones": [
    "Banana",
    "Durazno",
    "Frutilla"
   ],
   "def": 0
  }
 },
 {
  "id": "milkshake",
  "cat": "batidos",
  "nombre": "Milkshake",
  "desc": "Dos bochas de helado, leche y crema chantilly.",
  "precio": 8800,
  "efectivo": 7920
 },
 {
  "id": "batido-azul",
  "cat": "batidos",
  "nombre": "Batido azul",
  "desc": "El batido de la casa.",
  "precio": 9700,
  "efectivo": 8730
 },
 {
  "id": "exprimido",
  "cat": "batidos",
  "nombre": "Exprimido de naranja",
  "desc": "Recién exprimido.",
  "precio": 7200,
  "efectivo": 6480
 },
 {
  "id": "limonada",
  "cat": "batidos",
  "nombre": "Limonada",
  "desc": "Limón exprimido con menta y jengibre.",
  "precio": 7200,
  "efectivo": 6480
 },
 {
  "id": "medialuna",
  "foto": "propias/foto-medialuna",
  "cat": "pasteleria",
  "nombre": "Medialuna",
  "desc": "De manteca, con almíbar.",
  "precio": 1600,
  "efectivo": 1450
 },
 {
  "id": "alfajor",
  "cat": "pasteleria",
  "nombre": "Alfajor de maicena",
  "desc": "Con dulce de leche y coco.",
  "precio": 3500,
  "efectivo": 3150
 },
 {
  "id": "alfajor-black",
  "cat": "pasteleria",
  "nombre": "Alfajor Black",
  "desc": "Bañado en chocolate.",
  "precio": 6600,
  "efectivo": 5940
 },
 {
  "id": "torta",
  "cat": "pasteleria",
  "nombre": "Torta individual",
  "desc": "Lemon pie, cheesecake, mousse de chocolate o Cabsha.",
  "precio": 14000,
  "efectivo": 12600,
  "elegir": {
   "titulo": "¿Qué torta?",
   "opciones": [
    "Lemon pie",
    "Cheesecake",
    "Mousse de chocolate",
    "Cabsha"
   ],
   "def": 0
  },
  "vaBien": "flat-white"
 },
 {
  "id": "croissant-pistacho",
  "foto": "propias/foto-croissant-pistacho",
  "cat": "pasteleria",
  "nombre": "Croissant de pistacho",
  "desc": "Relleno de crema de pistacho.",
  "precio": 12000,
  "efectivo": 10800,
  "vaBien": "pistacho"
 },
 {
  "id": "cookie",
  "cat": "pasteleria",
  "nombre": "Cookie Red Velvet",
  "desc": "Grande, blandita en el centro.",
  "precio": 7700,
  "efectivo": 6930,
  "vaBien": "ice-latte"
 },
 {
  "id": "pizza",
  "cat": "sintacc",
  "nombre": "Pizza de muzza y jamón",
  "desc": "Sin TACC.",
  "precio": 12000,
  "efectivo": 10800
 },
 {
  "id": "tarta",
  "cat": "sintacc",
  "nombre": "Tarta de jamón y queso",
  "desc": "Sin TACC.",
  "precio": 17500,
  "efectivo": 15750
 },
 {
  "id": "agua",
  "cat": "batidos",
  "nombre": "Agua sin gas 500 ml",
  "desc": "",
  "precio": 2800,
  "oculto": true
 },
 {
  "id": "vaso-agua",
  "cat": "batidos",
  "nombre": "Vaso de agua",
  "desc": "",
  "precio": 0,
  "oculto": true
 }
];
for (const p of CARTA) p.tags = [];
export const FILTROS = [];
export const RAPIDOS = [
  { id: 'mozo', n: 'Llamar al mozo', sub: 'Viene a tu mesa', ic: 'mozo' }, { id: 'agua', n: 'Vaso de agua', sub: 'Sin cargo', ic: 'agua', pedido: 'vaso-agua' },
  { id: 'azucar', n: 'Azúcar o edulcorante', sub: 'Te lo traen a la mesa', ic: 'azucar' }, { id: 'servilletas', n: 'Servilletas', sub: 'Y una cucharita', ic: 'servilleta' },
  { id: 'cuenta', n: 'La cuenta', sub: 'Pagás desde acá', ic: 'cuenta' },
];
export const TXT_LLAMADO = { mozo: 'Llama al mozo', azucar: 'Pide azúcar o edulcorante', servilletas: 'Pide servilletas', cuenta: 'Pide la cuenta', agua: 'Pide un vaso de agua' };
export const porId = id => CARTA.find(p => p.id === id);
export const pesos = n => n === 0 ? 'Sin cargo' : '$ ' + Math.round(n).toLocaleString('es-AR');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- estado compartido ---------- */
const CLAVE = 'laexcusaperfecta-demo-v1';
const INICIAL = () => ({ pedidos: [], llamados: [], agotados: {}, recomendado: 'simple', clientes: [], resenas: [], promos: [] });
let memoria = null;
export function leer() { try { const s = JSON.parse(localStorage.getItem(CLAVE)); if (s && s.pedidos) return { ...INICIAL(), ...s }; } catch {} return memoria || (memoria = INICIAL()); }
let canal = null; try { canal = new BroadcastChannel(CLAVE); } catch {}
export function guardar(fn) { const s = leer(); fn(s); memoria = s; try { localStorage.setItem(CLAVE, JSON.stringify(s)); } catch {} try { canal && canal.postMessage(1); } catch {} return s; }
export function alCambiar(fn) { try { canal && canal.addEventListener('message', fn); } catch {} window.addEventListener('storage', e => { if (e.key === CLAVE) fn(); }); }
export function reiniciar() { try { localStorage.removeItem(CLAVE); } catch {} memoria = null; try { canal && canal.postMessage(1); } catch {} }
export const nuevoId = () => Math.random().toString(36).slice(2, 9);
export const hace = ts => { const s = Math.max(0, Math.round((Date.now() - ts) / 1000)); return s < 45 ? 'recién' : s < 3600 ? `hace ${Math.round(s / 60) || 1} min` : `hace ${Math.round(s / 3600)} h`; };

/* ---------- íconos de línea ---------- */
const P = {
  campana: '<path d="M6 17h12M7 17c0-5 0-11 5-11s5 6 5 11M10 20h4M12 4v2"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>', cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
  cubo: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  check: '<path d="M5 12.5l5 4.5 9-10"/>', mas: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>',
  regla: '<path d="M3 9h18v6H3zM6 9v3M9 9v3M12 9v3M15 9v3M18 9v3"/>',
  girar: '<path d="M19.4 14.6A8 8 0 1 1 18 7M19 3v4.5h-4.5"/>',
  cuenta: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  copa: '<path d="M7 3h10c0 7-2 9-5 9s-5-2-5-9zM12 12v8M8 21h8"/>',
  olla: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h20M9 6c0-1 1-1 1-2M14 6c0-1 1-1 1-2"/>',
  reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>', nota: '<path d="M5 4h14v12l-4 4H5zM15 20v-4h4"/>',
  tarjeta: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>', billete: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="12" cy="12" r="2.2"/>',
  celular: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
  grafico: '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>', lista: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  personas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 4.5a3 3 0 0 1 0 6M18 14c2 .8 3 2.8 3 6"/>',
  estrella: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8-4.3-4.1 5.9-.8z"/>',
  enviar: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>', mozo: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7M10 14l2 3 2-3"/>',
  agua: '<path d="M9 2h6v3l1.5 2.5V20a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V7.5L9 5zM7.5 11h9M7.5 16h9"/>', pan: '<path d="M4 13c0-4 3.6-7 8-7s8 3 8 7v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 9.5l-1 3M13 9l-1 3.5M17 10l-1 3"/>',
  hielo: '<rect x="4" y="4" width="9" height="9" rx="2"/><rect x="11" y="11" width="9" height="9" rx="2"/><path d="M7 7l3 3M14 14l3 3"/>', servilleta: '<path d="M4 4h16v16H4zM4 4l16 16M9 20v-5h-5"/>',
  camara: '<path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  mesa: '<path d="M3 9h18M6 9v11M18 9v11M8 9l-1-5M16 9l1-5M4 14h16"/>', filtro: '<path d="M4 5h16M7 12h10M10 19h4"/>', dividir: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="M5 19L19 5"/>',
  azucar: '<rect x="5" y="9" width="10" height="10" rx="1.5"/><rect x="11" y="4" width="8" height="8" rx="1.5"/>',
  taza: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3c-1 1.3 1 2.2 0 3.6M12 3c-1 1.3 1 2.2 0 3.6"/>',
  ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', nfc: '<path d="M6 8a8 8 0 0 1 0 8M9.5 6a12 12 0 0 1 0 12M13 4a16 16 0 0 1 0 16"/>',
};
export const ic = (n, s = 22, extra = '') => `<svg class="ic ${extra}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
export const foto = (n, ancha = false) => `${n.includes('/') ? '' : '/demos/cafeteria/fotos/'}${n}${ancha ? '-ancha' : ''}.webp`;
