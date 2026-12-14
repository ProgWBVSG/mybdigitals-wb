import { Choque, guardar, listar, motor } from "@/lib/tarjeta-almacen";

/** Pedidos y llamados en vivo de las cartas demo (public/demos/salon.js). Nunca se cachea. */
export const dynamic = "force-dynamic";

const NEGOCIOS = new Set(["bruncheria", "pauza", "la-excusa-perfecta", "cafeclub", "nevora", "lattertulia", "chez", "cafe-de-barrio", "luco"]);
const LISTAS = ["pedidos", "llamados"] as const;
const VIDA = 12 * 60 * 60 * 1000; // un pedido viejo se borra solo

type Cosa = Record<string, unknown>;
type Estado = { pedidos: Cosa[]; llamados: Cosa[]; agotados?: Cosa; recomendado?: string };
type Ctx = { params: Promise<{ negocio: string }> };

const vacio = (): Estado => ({ pedidos: [], llamados: [] });
const mal = (msg: string, status = 400) => Response.json({ error: msg }, { status });

/**
 * Los paneles escriben estos datos con innerHTML y la ruta es pública: acá se
 * sacan los caracteres que permiten meter HTML y se recorta todo.
 */
function limpio(x: unknown, hondo = 0): unknown {
  if (typeof x === "string") return x.replace(/[<>"'`\\]/g, "").slice(0, 140);
  if (typeof x === "number") return Number.isFinite(x) ? x : 0;
  if (typeof x === "boolean" || x === null) return x;
  if (hondo > 3 || typeof x !== "object") return null;
  if (Array.isArray(x)) return x.slice(0, 60).map((v) => limpio(v, hondo + 1));
  return Object.fromEntries(
    Object.entries(x as Cosa).slice(0, 80).filter(([k]) => /^[\w-]{1,40}$/.test(k) && k !== "__proto__")
      .map(([k, v]) => [k, limpio(v, hondo + 1)]),
  );
}

function aplicar(e: Estado, op: Cosa): Estado {
  if (op.t === "reset") return vacio();
  if (op.t === "item") {
    const lista = LISTAS.find((l) => l === op.lista);
    const item = limpio(op.item) as Cosa | null;
    if (!lista || !item || typeof item.id !== "string" || !/^[\w-]{1,24}$/.test(item.id)) return e;
    if (lista === "pedidos" && !Array.isArray(item.items)) return e;
    const i = e[lista].findIndex((x) => x.id === item.id);
    if (i >= 0) e[lista][i] = item; else e[lista].push(item);
  }
  if (op.t === "set" && op.campo === "agotados") e.agotados = (limpio(op.valor) as Cosa) ?? {};
  if (op.t === "set" && op.campo === "recomendado") e.recomendado = String(limpio(op.valor) ?? "");
  return e;
}

async function leer(id: string) {
  const fila = (await listar(id))[0];
  return { version: fila?.version ?? 0, estado: (fila?.datos as unknown as Estado) ?? vacio() };
}

async function negocioDe(ctx: Ctx) {
  const { negocio } = await ctx.params;
  return NEGOCIOS.has(negocio) ? `salon-${negocio}` : null;
}

export async function GET(pedido: Request, ctx: Ctx) {
  const id = await negocioDe(ctx);
  if (!id) return mal("No existe", 404);
  if (motor() === "ninguno") return mal("Sin base", 503);
  const actual = await leer(id);
  if (new URL(pedido.url).searchParams.get("v") === String(actual.version)) return new Response(null, { status: 204 });
  return Response.json(actual);
}

export async function POST(pedido: Request, ctx: Ctx) {
  const id = await negocioDe(ctx);
  if (!id) return mal("No existe", 404);
  if (motor() === "ninguno") return mal("Sin base", 503);

  const texto = await pedido.text();
  if (texto.length > 60_000) return mal("Demasiado grande", 413);
  let ops: Cosa[];
  try {
    ops = JSON.parse(texto).ops;
  } catch {
    return mal("JSON inválido");
  }
  if (!Array.isArray(ops) || ops.length > 60) return mal("Datos inválidos");

  // si dos aparatos escriben a la vez, se vuelve a aplicar sobre la copia nueva
  for (let intento = 0; intento < 6; intento++) {
    const { version, estado } = await leer(id);
    const nuevo = ops.reduce<Estado>((e, op) => (op && typeof op === "object" ? aplicar(e, op) : e), estado);
    const desde = Date.now() - VIDA;
    for (const l of LISTAS) nuevo[l] = nuevo[l].filter((x) => Number(x.creado ?? x.ts) > desde).slice(-80);
    try {
      return Response.json({ version: await guardar(id, "0000", nuevo, version), estado: nuevo });
    } catch (e) {
      if (!(e instanceof Choque)) throw e;
    }
  }
  return mal("Ocupado, probá de nuevo", 409);
}
