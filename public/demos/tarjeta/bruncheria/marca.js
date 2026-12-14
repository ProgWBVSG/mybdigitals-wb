/* Bruncheria (Güemes, Córdoba): mancha marino con ojos, logotipo y lema recortados de su carta.
   Clientes, descuentos y precio del club son de ejemplo. */
window.MARCA = {
  id: "bruncheria",
  nombre: "Bruncheria",
  logo: ["Bruncheria", "café, vinito y vermut"],
  logoEstilo: "bruncheria",
  sellos: 10,
  hitos: [{ en: 5, pct: 20 }, { en: 10, pct: 100 }],
  whatsapp: "",
  pinDemo: "1234",
  diasInactivo: 21,
  horasEntreSellosNfc: 3,
  // El club queda oculto: depende de cada cafetería.
  membresia: null,
  local: { lat: -31.4247, lng: -64.1902, radio: 120 },
  sucursales: [
    { id: "barrio", nombre: "Galería Barrio", zona: "Achával Rodríguez 244, Güemes", direccion: "Dr. T. Achával Rodríguez 244, Córdoba", lat: -31.4247, lng: -64.1902 },
  ],
  tema: {
    "--carbon": "#F6F4F0", "--panel": "#FFFFFF", "--linea": "#DEDBD2", "--gris": "#6B6F8A",
    "--crema": "#263068", "--crema-2": "#4A5285", "--tinta": "#263068", "--tinta-suave": "#6B6F8A",
    "--acento": "#263068", "--acento-2": "#1A2150", "--sobre-acento": "#FFFFFF", "--sobre-sello": "#FFFFFF",
    "--naranja": "#EC6A39",
  },
  semilla: [], // arranca vacía: se llena con clientes reales
  logoHtml: '<span class="bru" role="img" aria-label="Bruncheria, café, vinito y vermut"><svg class="mancha " viewBox="0 0 646 706" aria-hidden="true"><path fill="#263068" d="M645 353C645 370 643 387 641 404C639 420 637 437 633 454C630 471 624 487 618 504C612 520 604 536 596 552C587 567 578 583 566 597C555 611 543 625 529 637C515 649 500 660 484 669C468 679 451 688 433 693C415 699 397 703 378 705C360 706 341 705 322 704C304 703 286 703 267 701C249 698 231 695 213 691C194 686 176 682 158 676C140 669 123 660 107 650C91 639 76 626 63 613C50 599 38 583 29 566C20 550 13 531 8 513C3 495 1 476 0 458C-1 440 -0 421 0 404C1 387 2 370 4 353C6 336 9 320 12 304C16 288 19 272 24 256C28 240 32 224 38 208C44 192 50 176 58 161C66 145 75 130 85 115C95 101 107 86 120 74C133 62 148 51 164 41C179 32 196 24 213 17C231 11 249 6 267 3C285 0 304 -0 322 0C341 0 359 3 377 6C395 10 413 15 430 21C447 27 464 36 479 45C495 54 510 65 523 76C537 88 549 102 560 115C571 129 582 143 591 158C600 173 608 188 615 204C622 220 628 236 632 252C637 269 639 286 641 302C644 319 645 336 645 353Z"/><g class="ojos"><circle cx="140" cy="201" r="39" fill="#fff"/><circle cx="297" cy="201" r="39" fill="#fff"/><g class="pupilas" fill="#263068"><circle cx="140" cy="201" r="15"/><circle cx="297" cy="201" r="15"/></g></g></svg>' +
    '<img class="bru-nombre" src="propias/bruncheria.webp" alt="" width="640" height="141"><img class="bru-lema" src="propias/lema.webp" alt="" width="560" height="54"></span>',
};
// Sello: la mancha con ojos, chiquita.
window.MARCA.selloIcono = function (c) {
  const ojo = c === "currentColor" ? "#fff" : "currentColor"; // en el sello de premio la mancha va blanca y los ojos naranja
  return '<g transform="translate(22 18) scale(.077)"><path fill="' + c + '" d="M645 353C645 540 520 706 330 705C140 705 0 610 0 420C0 190 120 0 322 0C520 0 645 170 645 353Z"/>' +
    '<g class="ojitos"><circle cx="190" cy="230" r="58" fill="' + ojo + '"/><circle cx="400" cy="230" r="58" fill="' + ojo + '"/><circle cx="200" cy="240" r="24" fill="' + c + '"/><circle cx="410" cy="240" r="24" fill="' + c + '"/></g></g>';
};
(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
document.documentElement.classList.add('ojos-vivos');
let x=0,y=0,raf=0,t=0;
const mover=()=>{raf=0;document.querySelectorAll('.mancha').forEach(m=>{const r=m.getBoundingClientRect();if(!r.width)return;
const cx=r.left+r.width*.34,cy=r.top+r.height*.29,a=Math.atan2(y-cy,x-cx),d=Math.min(1,Math.hypot(x-cx,y-cy)/160),p=m.querySelector('.pupilas');
if(p){p.style.animation='none';p.style.transform='translate('+(Math.cos(a)*17*d).toFixed(1)+'px,'+(Math.sin(a)*17*d).toFixed(1)+'px)';}});};
const soltar=()=>document.querySelectorAll('.mancha .pupilas').forEach(p=>{p.style.transform='';p.style.animation='';});
const mirar=(px,py)=>{x=px;y=py;if(!raf)raf=requestAnimationFrame(mover);clearTimeout(t);t=setTimeout(soltar,2200);};
addEventListener('pointermove',e=>mirar(e.clientX,e.clientY),{passive:true});
addEventListener('pointerdown',e=>mirar(e.clientX,e.clientY),{passive:true});
const alCampo=e=>{const c=e.target;if(!c.matches||!c.matches('input'))return;const r=c.getBoundingClientRect();mirar(r.left+Math.min(r.width-12,16+(c.value||'').length*9),r.top+r.height/2);};
document.addEventListener('focusin',alCampo);document.addEventListener('input',alCampo);
})();
