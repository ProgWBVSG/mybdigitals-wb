/* Une la carta y los paneles de un local entre aparatos distintos.
   La demo sigue trabajando sobre localStorage; esto sube cada cambio a /api/salon/<slug>
   y trae lo que escribieron los otros. Uso:
   <script src="/demos/salon.js" data-slug="pauza" data-clave="pauza-demo-v1"></script> */
(() => {
  const yo = document.currentScript, CLAVE = yo.dataset.clave, API = '/api/salon/' + yo.dataset.slug;
  const poner = Storage.prototype.setItem, sacar = Storage.prototype.removeItem;
  const leer = t => { try { return JSON.parse(t) || {}; } catch { return {}; } };
  let cola = [], enviando = false, version = -1;

  function cambios(antes, ahora) {
    const ops = [];
    for (const lista of ['pedidos', 'llamados']) {
      const viejos = new Map((antes[lista] || []).map(x => [x.id, JSON.stringify(x)]));
      for (const item of ahora[lista] || []) if (viejos.get(item.id) !== JSON.stringify(item)) ops.push({ t: 'item', lista, item });
    }
    const ag = JSON.stringify(ahora.agotados || {});
    if (ag !== JSON.stringify(antes.agotados || {})) ops.push({ t: 'set', campo: 'agotados', valor: ahora.agotados || {} });
    if (antes.recomendado !== undefined && ahora.recomendado !== antes.recomendado) ops.push({ t: 'set', campo: 'recomendado', valor: ahora.recomendado });
    return ops;
  }

  function aplicar(d) {
    if (!d || cola.length) return; // primero sale lo propio
    version = d.version;
    const crudo = localStorage.getItem(CLAVE), s = leer(crudo), e = d.estado;
    s.pedidos = e.pedidos || []; s.llamados = e.llamados || [];
    for (const k of ['clientes', 'resenas', 'promos']) s[k] = s[k] || [];
    s.agotados = e.agotados || {};
    if (e.recomendado !== undefined) s.recomendado = e.recomendado;
    const t = JSON.stringify(s);
    if (t === crudo) return;
    poner.call(localStorage, CLAVE, t);
    dispatchEvent(new StorageEvent('storage', { key: CLAVE, newValue: t }));
  }

  async function enviar() {
    if (enviando || !cola.length) return;
    enviando = true;
    const ops = cola.splice(0, 60);
    let respuesta = null;
    try {
      const r = await fetch(API, { method: 'POST', body: JSON.stringify({ ops }), keepalive: true });
      if (!r.ok) throw new Error(r.status);
      respuesta = await r.json();
    } catch { cola.unshift(...ops); } // se reintenta en la próxima vuelta
    enviando = false;
    if (respuesta) { aplicar(respuesta); enviar(); }
  }

  async function traer() {
    if (enviando) return;
    if (cola.length) return enviar();
    try {
      const r = await fetch(API + '?v=' + version, { cache: 'no-store' });
      if (r.status === 200 && !enviando) aplicar(await r.json());
    } catch {}
  }

  Storage.prototype.setItem = function (k, v) {
    if (this !== localStorage || k !== CLAVE) return poner.call(this, k, v);
    cola.push(...cambios(leer(this.getItem(k)), leer(v)));
    poner.call(this, k, v);
    enviar();
  };
  Storage.prototype.removeItem = function (k) {
    sacar.call(this, k);
    if (this === localStorage && k === CLAVE) { cola = [{ t: 'reset' }]; enviar(); }
  };

  // recién cuando la página ya está escuchando
  addEventListener('load', () => { traer(); setInterval(() => { if (!document.hidden) traer(); }, 2500); });
  addEventListener('visibilitychange', () => { if (!document.hidden) traer(); });
})();
