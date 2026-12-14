/* Tarjeta de fidelización: capa de datos compartida por todas las marcas.
   La marca (nombre, descuentos, colores) viene de window.MARCA, definida en marca.js.
   Cafetería: además del navegador, los datos se guardan en la base compartida
   (/api/tarjeta/tucafeteria). El navegador guarda una copia para mostrar al instante,
   y cada cambio se sube con la versión que leyó: si otro celular la cambió en el medio,
   se vuelve a aplicar el cambio sobre la copia nueva. Sin base, todo sigue en el navegador. */
(function () {
  "use strict";

  const CONFIG = Object.assign({
    id: "demo", nombre: "Tu barbería", logo: ["Tu", "Barbería"], logoEstilo: "script",
    sellos: 10, hitos: [{ en: 5, pct: 10 }, { en: 7, pct: 20 }, { en: 10, pct: 70 }],
    whatsapp: "", pinDemo: "1234", diasInactivo: 45, horasEntreSellosNfc: 12,
    membresia: { nombre: "Club", precio: 30000, detalle: "Cortes ilimitados de lunes a jueves" },
    local: { lat: 0, lng: 0, radio: 150 }, tema: {},
    sucursales: [], // [{ id, nombre, direccion, lat, lng }]: cada NFC sabe en qué local se selló

  }, window.MARCA || {});

  const CLAVE = CONFIG.id + ".tarjetas.v4";
  const DIA = 864e5;
  const hace = (d) => new Date(Date.now() - d * DIA).toISOString();
  const hitoEn = (n) => CONFIG.hitos.find((h) => h.en === n) || null;
  const SUCS = CONFIG.sucursales || [];
  const sucursal = (id) => SUCS.find((s) => s.id === id) || null;
  let memoria = null;

  function semilla() {
    const base = CONFIG.semilla || [
      ["Tomás Agüero", [150, 122, 96, 70, 41, 30, 20, 3]],
      ["Lautaro Paz", [228, 200, 171, 140, 112, 85, 60, 33, 9]],
      ["Franco Medina", [95, 66, 38, 12]],
      ["Joaquín Sosa", [120, 88, 61]],
      ["Bruno Ledesma", [210, 180, 150, 121, 93, 70]],
      ["Ignacio Ruiz", [30, 5]],
      ["Mateo Giménez", [260, 230, 200, 171, 140, 110, 82, 55, 30, 6]],
      ["Santiago Vera", [14]],
    ];
    const clientes = base.map(([nombre, dias], i) => ({
      codigo: String(101 + i).padStart(4, "0"),
      nombre, tel: "", alta: hace(dias[0]), ciclo: 1, desde: 0,
      visitas: dias.map((d, k) => Object.assign({ fecha: hace(d), descuento: hitoEn(k + 1) ? hitoEn(k + 1).pct : 0, origen: k % 3 ? "nfc" : "panel" },
        SUCS.length ? { suc: SUCS[(i + (k % 2 ? 0 : k)) % SUCS.length].id } : {})),
    }));
    // Socios de la cuota mensual: tres al día y uno con la cuota vencida.
    [[0, 70, 18], [2, 41, 11], [6, 130, 24], [3, 100, -12]].filter(([i]) => clientes[i]).forEach(([i, desde, hasta]) => {
      clientes[i].socio = { desde: hace(desde), pagoHasta: hace(-hasta) };
    });
    return { clientes, sig: 101 + base.length };
  }

  function leer() {
    if (memoria) return memoria;
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (crudo) return (memoria = JSON.parse(crudo));
    } catch (e) { /* sin almacenamiento: seguimos en memoria */ }
    memoria = semilla();
    guardar(memoria);
    return memoria;
  }

  function guardar(estado) {
    memoria = estado;
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* idem */ }
    window.dispatchEvent(new Event("tarjeta:cambio"));
  }

  // Otra pestaña cambió los datos: descartamos la copia en memoria.
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVE || e.key === null) {
      memoria = null;
      window.dispatchEvent(new Event("tarjeta:cambio"));
    }
  });

  /* ── Base compartida ─────────────────────────────────────── */
  const API = "/api/tarjeta/" + CONFIG.id;
  let enLinea = false, pendientes = 0;

  async function pedir(cuerpo) {
    const r = await fetch(API, cuerpo
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }
      : { cache: "no-store" });
    if (r.status === 503 || r.status === 404) throw new Error("sin base");
    return { status: r.status, datos: await r.json() };
  }
  function copiar() { try { localStorage.setItem(CLAVE, JSON.stringify(memoria)); } catch (e) { /* idem */ } }
  function ponerServidor(lista) {
    const antes = JSON.stringify(leer().clientes);
    memoria = { clientes: lista, sig: memoria.sig };
    copiar();
    if (JSON.stringify(lista) !== antes) window.dispatchEvent(new Event("tarjeta:cambio"));
  }
  function reemplazar(c) {
    const lista = leer().clientes, i = lista.findIndex((x) => x.codigo === c.codigo);
    if (i >= 0) lista[i] = c; else lista.push(c);
    copiar();
    window.dispatchEvent(new Event("tarjeta:cambio"));
  }
  async function sincronizar() {
    if (pendientes) return;
    try {
      let { datos } = await pedir();
      if (!datos.clientes.length && semilla().clientes.length) ({ datos } = await pedir({ accion: "sembrar", clientes: semilla().clientes }));
      enLinea = true;
      if (!pendientes) ponerServidor(datos.clientes);
    } catch (e) { enLinea = false; }
  }
  // Sube un cliente. Si chocó con un cambio de otro celular, repite el cambio (fn) sobre la copia nueva.
  async function subir(codigo, fn) {
    if (!enLinea) return;
    pendientes++;
    try {
      for (let intento = 0; intento < 3; intento++) {
        const c = porCodigo(codigo);
        if (!c) return;
        const { status, datos } = await pedir({ accion: "guardar", cliente: c, version: c._v || 0 });
        if (status === 200) { c._v = datos.version; copiar(); return; }
        if (status !== 409 || !datos.cliente) return;
        const fresca = datos.cliente;
        if (!fn) { // alta con un número que ya existe: le damos otro
          c.codigo = codigoNuevo(); codigo = c.codigo;
          guardado.poner("miTarjeta", codigo);
          reemplazar(fresca);
          continue;
        }
        const r = fn(fresca) || {};
        reemplazar(fresca);
        if (r.ok === false) return;
      }
    } catch (e) { /* sin conexión: queda en este navegador */ } finally { pendientes--; }
  }
  function codigoNuevo() {
    let cod;
    do { cod = String(1000 + Math.floor(Math.random() * 9000)); } while (leer().clientes.some((x) => x.codigo === cod));
    return cod;
  }

  const listo = sincronizar();
  setInterval(() => { if (document.visibilityState === "visible") sincronizar(); }, 5000);
  // Al volver a la pestaña se refresca: sin esto, una tarjeta abierta de antes no mostraba el sello nuevo.
  function alVolver() {
    if (document.visibilityState !== "visible") return;
    memoria = null;
    window.dispatchEvent(new Event("tarjeta:cambio"));
    sincronizar();
  }
  document.addEventListener("visibilitychange", alVolver);
  window.addEventListener("pageshow", (e) => { if (e.persisted) alVolver(); });

  const guardado = {
    leer: (k) => { try { return localStorage.getItem(CONFIG.id + "." + k) || ""; } catch (e) { return ""; } },
    poner: (k, v) => { try { localStorage.setItem(CONFIG.id + "." + k, v); } catch (e) { /* idem */ } },
  };

  const norm = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const clientes = () => leer().clientes;
  const porCodigo = (codigo) => clientes().find((c) => c.codigo === String(codigo).padStart(4, "0")) || null;
  const sellosDe = (c) => c.visitas.slice(c.desde);
  // Último café de verdad: un sello de regalo no es una visita.
  const ultima = (c) => { const r = c.visitas.filter((v) => v.origen !== "regalo"); return r.length ? r[r.length - 1].fecha : c.alta; };
  const diasSin = (c) => Math.floor((Date.now() - new Date(ultima(c)).getTime()) / DIA);

  // Con la tarjeta completa, el próximo corte abre una tarjeta nueva.
  const sellosVigentes = (c) => { const n = sellosDe(c).length; return n >= CONFIG.sellos ? 0 : n; };
  // Descuento que le toca al corte que viene (0 si no hay).
  const descuentoAhora = (c) => { const h = hitoEn(sellosVigentes(c) + 1); return h ? h.pct : 0; };
  // Próximo descuento y cuántos cafés faltan para llegar a él.
  function proximo(c) {
    const n = sellosVigentes(c);
    const h = CONFIG.hitos.find((x) => x.en > n);
    return { pct: h.pct, en: h.en, faltan: h.en - n };
  }

  function buscar(texto) {
    const q = norm(texto);
    if (!q) return clientes();
    return clientes().filter((c) => norm(c.nombre).includes(q) || c.codigo.includes(q) || (c.tel && c.tel.includes(q)));
  }

  function cambiar(codigo, fn) {
    const estado = leer();
    const c = estado.clientes.find((x) => x.codigo === codigo);
    if (!c) return { ok: false, motivo: "no-existe" };
    const r = fn(c) || {};
    if (r.ok !== false) { guardar(estado); subir(codigo, fn); }
    return Object.assign({ ok: true, cliente: c }, r);
  }

  function crear({ nombre, tel, conSello, ref }) {
    const estado = leer();
    const c = {
      codigo: codigoNuevo(),
      nombre: String(nombre).trim().slice(0, 60),
      tel: String(tel || "").replace(/\D/g, "").slice(0, 15),
      alta: new Date().toISOString(), ciclo: 1, desde: 0, visitas: [],
    };
    // Lo invitó un amigo: cuando tome su primer café, el amigo recibe un sello de regalo.
    if (ref && estado.clientes.some((x) => x.codigo === String(ref))) c.ref = String(ref);
    if (conSello) c.visitas.push({ fecha: c.alta, descuento: 0, origen: "panel" });
    estado.sig += 1;
    estado.clientes.push(c);
    guardar(estado);
    subir(c.codigo, null);
    return c;
  }

  // origen: "panel" (lo suma el dueño) o "nfc" (el cliente acercó su celular a la tarjeta NFC).
  // suc: id del local donde se selló (cada local tiene su NFC y su caja).
  const sumar0 = (codigo, origen, suc) => cambiar(codigo, (c) => {
    if (origen === "nfc" && c.visitas.length) {
      // Un solo sello por visita: evita que alguien sume varios acercando el celular de nuevo.
      const horas = (Date.now() - new Date(ultima(c)).getTime()) / 36e5;
      if (horas < CONFIG.horasEntreSellosNfc) return { ok: false, motivo: "hoy" };
    }
    if (sellosDe(c).length >= CONFIG.sellos) { c.desde = c.visitas.length; c.ciclo += 1; }
    const numero = sellosDe(c).length + 1;
    const h = hitoEn(numero);
    const v = { fecha: new Date().toISOString(), descuento: h ? h.pct : 0, origen: origen || "panel" };
    if (sucursal(suc)) v.suc = suc;
    c.visitas.push(v);
    // Un sello de regalo guardado entra ahora, si no le pisa un premio.
    if (c.regalo > 0 && origen !== "regalo" && regaloEntra(c)) { c.visitas.push({ fecha: v.fecha, descuento: 0, origen: "regalo" }); c.regalo -= 1; }
    // Primer café del que vino invitado.
    if (c.ref && !c.refPago && c.visitas.some((x) => x.origen !== "regalo")) { c.refPago = v.fecha; pagarRef = c.ref; }
    return { numero, descuento: h ? h.pct : 0 };
  });
  let pagarRef = "";
  const regaloEntra = (c) => sellosDe(c).length < CONFIG.sellos && !hitoEn(sellosDe(c).length + 1);
  // El sello de regalo nunca cae en el lugar de un premio: si toca, espera al próximo café.
  const regalar = (codigo) => cambiar(codigo, (c) => {
    if (regaloEntra(c)) c.visitas.push({ fecha: new Date().toISOString(), descuento: 0, origen: "regalo" });
    else c.regalo = (c.regalo || 0) + 1;
  });
  function sumar(codigo, origen, suc) {
    pagarRef = "";
    const r = sumar0(codigo, origen, suc);
    if (r.ok && pagarRef) { const quien = pagarRef; pagarRef = ""; regalar(quien); }
    return r;
  }
  // Cuántos amigos trajo (que ya tomaron su primer café).
  const invitados = (codigo) => clientes().filter((x) => x.ref === codigo && x.refPago).length;

  // Datos que carga el dueño: nombre, celular, notas ("flat white con leche de almendras") y cumpleaños ("MM-DD").
  const CAMPOS = { nombre: 60, tel: 15, notas: 280, cumple: 5 };
  const editar = (codigo, campos) => cambiar(codigo, (c) => {
    Object.keys(CAMPOS).forEach((k) => {
      if (campos[k] === undefined) return;
      let v = String(campos[k]).trim().slice(0, CAMPOS[k]);
      if (k === "tel") v = v.replace(/\D/g, "");
      if (k === "cumple" && v && !/^\d{2}-\d{2}$/.test(v)) return;
      if (k === "nombre" && !v) return;
      c[k] = v;
    });
  });
  // Anota que se le escribió para que vuelva: así se sabe si volvió por el mensaje.
  const contactar = (codigo) => cambiar(codigo, (c) => { c.contactado = new Date().toISOString(); });

  const deshacer = (codigo) => cambiar(codigo, (c) => {
    if (!c.visitas.length) return { ok: false, motivo: "vacia" };
    // Si el último café trajo un sello de regalo pegado, vuelve a quedar guardado.
    const ult = c.visitas[c.visitas.length - 1], prev = c.visitas[c.visitas.length - 2];
    if (ult.origen === "regalo" && prev && prev.origen !== "regalo" && prev.fecha === ult.fecha) { c.visitas.pop(); c.regalo = (c.regalo || 0) + 1; }
    c.visitas.pop();
    // Si el sello quitado había abierto una tarjeta nueva, volvemos a la anterior.
    if (c.ciclo > 1 && c.visitas.length === c.desde) { c.desde -= CONFIG.sellos; c.ciclo -= 1; }
  });

  // suc (opcional): sólo los sellos de ese local.
  function resumen(suc) {
    const hoy = new Date().toDateString();
    const lista = clientes();
    const deHoy = (v) => new Date(v.fecha).toDateString() === hoy && (!suc || v.suc === suc);
    return {
      hoy: lista.reduce((n, c) => n + c.visitas.filter(deHoy).length, 0),
      porLocal: SUCS.map((s) => ({ id: s.id, nombre: s.nombre,
        hoy: lista.reduce((n, c) => n + c.visitas.filter((v) => v.suc === s.id && new Date(v.fecha).toDateString() === hoy).length, 0),
        semana: lista.reduce((n, c) => n + c.visitas.filter((v) => v.suc === s.id && Date.now() - new Date(v.fecha).getTime() < 7 * DIA).length, 0) })),
      activos: lista.filter((c) => c.visitas.length && diasSin(c) <= CONFIG.diasInactivo).length,
      conDescuento: lista.filter((c) => descuentoAhora(c) > 0).length,
      socios: lista.filter(alDia).length,
      vencidas: lista.filter((c) => c.socio && !alDia(c)).length,
      ingreso: lista.filter(alDia).length * (CONFIG.membresia ? CONFIG.membresia.precio : 0),
    };
  }

  // Los últimos sellos de todo el local, del más nuevo al más viejo.
  function movimientos(cuantos, suc) {
    const todos = [];
    clientes().forEach((c) => c.visitas.forEach((v, i) => { if (!suc || v.suc === suc) todos.push({
      nombre: c.nombre, codigo: c.codigo, fecha: v.fecha, descuento: v.descuento, origen: v.origen || "panel",
      numero: ((i % CONFIG.sellos) + 1), suc: v.suc || "",
    }); }));
    return todos.sort((a, b) => new Date(b.fecha) - new Date(a.fecha)).slice(0, cuantos || 6);
  }

  /* Cuota mensual: quién es socio y hasta cuándo tiene paga la cuota. */
  const alDia = (c) => !!c.socio && new Date(c.socio.pagoHasta).getTime() > Date.now();
  const unMesDesde = (t) => new Date(t + 30 * DIA).toISOString();
  const altaSocio = (codigo) => cambiar(codigo, (c) => {
    const ahora = new Date().toISOString();
    c.socio = { desde: ahora, pagoHasta: unMesDesde(Date.now()) };
  });
  const bajaSocio = (codigo) => cambiar(codigo, (c) => { delete c.socio; });
  const cobrarCuota = (codigo) => cambiar(codigo, (c) => {
    if (!c.socio) return { ok: false, motivo: "no-socio" };
    c.socio.pagoHasta = unMesDesde(Math.max(Date.now(), new Date(c.socio.pagoHasta).getTime()));
  });
  const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const pesos = (n) => (CONFIG.moneda === "eur" ? miles(n) + " €" : "$" + Math.round(n).toLocaleString("es-AR"));

  function reiniciar() {
    memoria = null;
    try { localStorage.removeItem(CLAVE); } catch (e) { /* idem */ }
    leer();
    if (!enLinea) return;
    pendientes++;
    pedir({ accion: "reiniciar" })
      .then(() => pedir({ accion: "sembrar", clientes: memoria.clientes }))
      .then(({ datos }) => { pendientes--; ponerServidor(datos.clientes); })
      .catch(() => { pendientes--; });
  }

  // Distancia en metros entre dos puntos.
  function metrosEntre(lat, lng, L) {
    const rad = (g) => (g * Math.PI) / 180, R = 6371000;
    const a = Math.sin(rad(lat - L.lat) / 2) ** 2 + Math.cos(rad(L.lat)) * Math.cos(rad(lat)) * Math.sin(rad(lng - L.lng) / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  // El local más cercano (con varias sucursales, la más próxima).
  function localCercano(lat, lng) {
    const lista = SUCS.length ? SUCS : [Object.assign({ id: "", nombre: CONFIG.nombre }, CONFIG.local)];
    return lista.map((s) => ({ suc: s, metros: metrosEntre(lat, lng, s) })).sort((a, b) => a.metros - b.metros)[0];
  }
  const distanciaAlLocal = (lat, lng) => localCercano(lat, lng).metros;

  // Texto del aviso que recibe el cliente cuando pasa cerca.
  function textoCerca(c) {
    const d = descuentoAhora(c), p = proximo(c);
    return d ? (d >= 100 ? "Tu próximo café es gratis. " : "Tu próximo café tiene " + d + "% de descuento. ") + "¿Pasás hoy?"
             : "Te faltan " + p.faltan + " cafés para tu " + premio(p.pct) + ".";
  }

  // Cómo se nombra un premio: el 100 % es un café gratis.
  const premio = (pct) => (pct >= 100 ? "café gratis" : pct + "% de descuento");
  const corto = (pct) => (pct >= 100 ? "gratis" : "−" + pct + "%");
  const dos = (n) => String(n).padStart(2, "0");
  const haceCuanto = (dias) => (dias <= 0 ? "hoy" : dias === 1 ? "ayer" : "hace " + dias + " días");
  function cuando(iso) {
    const d = new Date(iso);
    return d.toDateString() === new Date().toDateString()
      ? "hoy " + dos(d.getHours()) + ":" + dos(d.getMinutes())
      : dos(d.getDate()) + "/" + dos(d.getMonth() + 1);
  }
  const esc = (t) => String(t).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  // Viste la página con la marca: colores, logo y nombre.
  function vestir() {
    const raiz = document.documentElement;
    Object.keys(CONFIG.tema).forEach((k) => raiz.style.setProperty(k, CONFIG.tema[k]));
    raiz.dataset.letra = CONFIG.logoEstilo;
    if (CONFIG.css) { const st = document.createElement("style"); st.textContent = CONFIG.css; document.head.appendChild(st); }
    document.querySelectorAll("[data-logo]").forEach((el) => { el.innerHTML = CONFIG.logoHtml || (esc(CONFIG.logo[0]) + "<span>" + esc(CONFIG.logo[1]) + "</span>"); });
    document.querySelectorAll("[data-marca]").forEach((el) => { el.textContent = CONFIG.nombre; });
    document.title = document.title.replace("{marca}", CONFIG.nombre);
    if (!document.getElementById("tarjeta-defs")) {
      document.body.insertAdjacentHTML("afterbegin",
        '<svg id="tarjeta-defs" width="0" height="0" aria-hidden="true" style="position:absolute"><defs>' +
        '<clipPath id="t-palo"><rect x="41" y="28" width="18" height="44" rx="2"/></clipPath>' +
        '<filter id="t-tinta" x="-10%" y="-10%" width="120%" height="120%">' +
        '<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="ruido"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.2" result="borde"/>' +
        '<feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed="9" result="grano"/>' +
        '<feColorMatrix in="grano" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.1" result="mascara"/>' +
        '<feComposite in="borde" in2="mascara" operator="in"/></filter></defs></svg>');
    }
  }

  // Sello de goma. Los de descuento van llenos, en el color de acento.
  function sello(indice, codigo, esHito, nuevo) {
    const giro = ((Number(codigo) * 31 + indice * 17) % 23) - 11;
    const trazo = esHito ? "var(--sobre-sello)" : "currentColor";
    return '<svg class="sello' + (esHito ? " hito" : "") + (nuevo ? " nuevo" : "") + '" viewBox="0 0 100 100" style="--giro:' + giro + 'deg" aria-hidden="true">' +
      '<g filter="url(#t-tinta)">' +
      (esHito ? '<circle cx="50" cy="50" r="47" fill="currentColor"/>'
              : '<circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="3.4"/>') +
      (CONFIG.selloIcono ? CONFIG.selloIcono(trazo) : (
      '<g fill="none" stroke="' + trazo + '" stroke-linecap="round">' +
      '<rect x="41" y="28" width="18" height="44" rx="2" stroke-width="2.6"/>' +
      '<g clip-path="url(#t-palo)" stroke-width="5"><path d="M34 40 66 28M34 53 66 41M34 66 66 54M34 79 66 67"/></g></g>' +
      '<g fill="' + trazo + '"><rect x="37" y="21" width="26" height="6" rx="2"/><rect x="37" y="73" width="26" height="6" rx="2"/><circle cx="50" cy="17" r="3.6"/></g>') ) +
      "</g></svg>";
  }

  window.TARJETA = {
    CONFIG, guardado, listo, sucursal, localCercano, premio, corto, enLinea: () => enLinea, clientes, porCodigo, buscar, sellosDe, sellosVigentes, descuentoAhora, proximo, hitoEn, ultima, diasSin,
    crear, sumar, invitados, deshacer, editar, contactar, alDia, altaSocio, bajaSocio, cobrarCuota, pesos, resumen, movimientos, reiniciar, distanciaAlLocal, textoCerca, haceCuanto, cuando, esc, vestir, sello,
  };
})();
