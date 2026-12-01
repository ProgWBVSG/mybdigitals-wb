# Sistema: Tarjeta de Fidelización (MYB Digitals)

Actualizado: 2026-11-28.

## Qué hace
Tarjeta de sellos digital para negocios (barberías, peluquerías, restaurante, cafetería). El cliente abre su tarjeta en el celular, suma sellos tocando el NFC del mostrador y gana descuentos; el dueño ve todo en un panel. Algunas marcas suman turnos y club de cuota mensual.

## Funciones
- Tarjeta del cliente con sellos, hitos de descuento y transiciones suaves (desenfoque, números que suben, brillo, tarjeta que se inclina).
- Sello por NFC (`sello.html`): un sello cada 12 h (cafetería 3 h); con `?prueba=1` cada toque suma.
- Aviso por cercanía (`distanciaAlLocal`, `textoCerca` en `datos.js`).
- Panel del dueño: clientes, movimientos, "No vienen" (días sin venir, `diasInactivo`), socios del club, cuotas vencidas, ingreso fijo.
- Club / membresía: cuota mensual (barbería $30.000, cortes ilimitados lun a jue; cafetería "Club del café" $25.000). En la demo no se cobra; cobro real = Mercado Pago.
- Turnos (sólo algunas marcas, `turnos.js` + `turnos.css`, config en `marca.js → turnos`): pedir, confirmar, cambiar, cancelar (sin costo hasta 2 h antes), lista de espera, recordatorio, Google Calendar; en el panel, agenda por barbero, "Llegó · sumar sello", "No vino", reprogramar.

## Archivos
- `website/public/demos/tarjeta/` — estático. Compartidos: `app.css`, `datos.js` (guardado en localStorage, sellos, cercanía).
- Una carpeta por marca: `marca.js` (id, nombre, logo, tema, sellos, hitos, horasEntreSellosNfc, diasInactivo, membresia, pinDemo, whatsapp, local) + `demo.html`, `index.html`, `cliente.html`, `dueno.html` (panel sin PIN), `panel.html`, `sello.html`. Otra marca = copiar carpeta y cambiar `marca.js`.
- Tarjetas restaurante/cafetería se rearman con `MYB Digitals/output/restaurante-app/armar-tarjetas.py` (base roy-barberia, `datos.js` propio).
- Plan original: `MYB Digitals/output/crew-barbers/PLAN.md`.
- Imprenta: `MYB Digitals/output/qr-tarjetas/` (QR svg/png/con texto; `node gen-qr.mjs`) y `MYB Digitals/output/tarjetas-hd/` (5 carteles en alta; `fondo.py` + `armar.mjs` + `spec.json`, salida `final/`).

## Rutas fijas impresas (NUNCA cambiar la ruta, sólo el destino en `public/qr/<n>/index.html`)
| Ruta | Destino actual |
|---|---|
| /qr/restaurante | /demos/tarjeta/tu-restaurante/cliente.html |
| /qr/cafeteria | /demos/tarjeta/tu-cafeteria/cliente.html |
| /qr/sello-restaurante | /demos/tarjeta/tu-restaurante/sello.html?prueba=1 |
| /qr/sello-cafeteria | /demos/tarjeta/tu-cafeteria/sello.html?prueba=1 |
| /qr/barberia y /qr/sello-barberia | /demos/tu-barberia/… (demo de la sesión barbería-turnos, no de esta carpeta) |

/qr/menu y /qr/menu-cafe son del sistema menú digital.

## Demos publicadas (ocultas, sin enlaces; abrir siempre el archivo, la carpeta sola no sirve)
Base: `https://www.mybdigitals.com/demos/tarjeta/<marca>/demo.html` (también `cliente.html` y `dueno.html`).
- Sólo sellos: crew-barbers, hair-barber, roy-barberia (blanco y negro, logo R con corona), tu-restaurante, tu-cafeteria.
- Con turnos: og-barbershop (negro y dorado, logo de ejemplo), off-basic (peluquería, azul noche), omi-okan, esquina-ou (logo OU real), dami-shop (verde, de ejemplo), mira-cutz / miras-cutz (taller, euros, rojo como tercer color), arielito-barber, makito-barber (una sola silla).

## Reglas aprobadas
- Descuentos barbería: 5.º corte 10 %, 7.º 20 %, 10.º 70 %. Restaurante: 15 % al 5.º, 40 % al 10.º, sin club. Cafetería: 30 % al 5.º, 10.º gratis, club $25.000.
- Estilo aprobado ("safa", muestra de Gemini): fondo carbón, tarjeta de papel crema sobre estante de madera, acento naranja, logo manuscrito, tipografía condensada (Big Shoulders Display en mayúscula con sombra de cartel + Archivo). Textos centrados y pocos. Oswald/Barlow y azulejos/cartón azul y rojo = "muy IA", descartados.
- Sello por NFC en el mostrador; aviso cuando el cliente pasa cerca; todo queda en el panel.
- Demos en mybdigitals.com/demos, ocultas; nunca proyectos vercel.app. Publicar = commit y push sólo de los archivos propios.

## Base compartida (sólo tu-cafeteria, 2026-12-01)
- API `src/app/api/tarjeta/[negocio]/route.ts` + `src/lib/tarjeta-almacen.ts`: tabla `tarjeta_clientes` (una fila por cliente, con versión para que NFC y panel no se pisen). Variable `TARJETA_DATABASE_URL` (Neon); en desarrollo usa `datos/tarjeta/*.json`; en Vercel sin base, la página sigue andando sólo en el navegador.
- `datos.js` de tu-cafeteria sincroniza cada 5 s y al volver a la pestaña. `sello.html`: animación de sello de goma, después abre la tarjeta (`?nuevo=1`); si el navegador no tiene la tarjeta, la busca por celular o número. `index.html`: botón "Ya tengo tarjeta".

## NFC universal (2026-12-01)
- `/qr/sello` → `/demos/tarjeta/nfc.html?prueba=1`: un solo NFC para barbería, restaurante y cafetería. Lee `tubarberia|turestaurante|tucafeteria.miTarjeta`; una tarjeta = va directo al `sello.html` de ese negocio; varias = la última abierta (`myb.tarjetaActiva`, menos de 6 h); si no se sabe, selector. Recargar no suma.
- Restaurante también usa la base (`turestaurante`). La barbería (`/demos/tu-barberia`) es de su sesión: guarda sólo en el navegador; marca `myb.tarjetaActiva` desde 2026-12-01 (`marca: true` en nfc.html).

## Estado / modo prueba
- Los links NFC impresos usan `?prueba=1` (sin espera entre sellos): es modo demo.
- Los datos viven en el navegador (localStorage): no conecta dos celulares; el sello se suma a la tarjeta abierta en ese mismo navegador.
- Precios, barberos y horarios de OG/Off/Dami son de ejemplo. Club sin cobro real.
- QR de WiFi de los carteles de menú = de ejemplo (red "Invitados").
- Mira.cutz: panel rehecho; servidor previsto en Cloudflare Workers + D1 (ver memoria stack-barberia).

## Pendientes / límites a decir siempre
- Backend real (sincronizar cliente y dueño entre dispositivos) — hoy no existe.
- Aviso por cercanía con el celular bloqueado: requiere Apple/Google Wallet o app nativa.
- NFC anti-fraude real: etiqueta NTAG 424 DNA + servidor.
- Cobro del club: integrar Mercado Pago.
- Quitar `?prueba=1` de los /qr/sello-* cuando haya cliente real.
