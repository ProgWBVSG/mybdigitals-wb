import { Choque, guardar, listar, motor, sembrar, vaciar } from "@/lib/tarjeta-almacen";

/** Datos en vivo: nunca se cachea. */
export const dynamic = "force-dynamic";

/* Demos de cafetería y restaurante (la barbería tiene su propio sistema). */
const NEGOCIOS = new Set(["tucafeteria", "turestaurante", "cafedebarrio", "chez", "bruncheria", "pauza", "laexcusa", "lattertulia", "nevoracafe", "cafeclub", "luco"]);
const CODIGO = /^\d{4}$/;

type Ctx = { params: Promise<{ negocio: string }> };

async function negocioDe(ctx: Ctx) {
  const { negocio } = await ctx.params;
  return NEGOCIOS.has(negocio) ? negocio : null;
}

const sinBase = () => Response.json({ error: "Sin base" }, { status: 503 });
const mal = (msg: string, status = 400) => Response.json({ error: msg }, { status });

/** Una tarjeta mínimamente sana: lo justo para que nadie meta cualquier cosa. */
function sana(c: unknown): c is { codigo: string; visitas: unknown[] } {
  if (!c || typeof c !== "object") return false;
  const x = c as Record<string, unknown>;
  return typeof x.codigo === "string" && CODIGO.test(x.codigo) && typeof x.nombre === "string" &&
    Array.isArray(x.visitas) && x.visitas.length <= 1000;
}
const limpiar = (c: Record<string, unknown>) => {
  const { _v, ...resto } = c; // la versión viaja aparte
  void _v;
  return resto;
};

export async function GET(_: Request, ctx: Ctx) {
  const negocio = await negocioDe(ctx);
  if (!negocio) return mal("No existe", 404);
  if (motor() === "ninguno") return sinBase();
  const filas = await listar(negocio);
  return Response.json({ clientes: filas.map((f) => ({ ...f.datos, _v: f.version })) });
}

export async function POST(pedido: Request, ctx: Ctx) {
  const negocio = await negocioDe(ctx);
  if (!negocio) return mal("No existe", 404);
  if (motor() === "ninguno") return sinBase();

  const texto = await pedido.text();
  if (texto.length > 300_000) return mal("Demasiado grande", 413);
  let cuerpo: { accion?: string; cliente?: unknown; version?: unknown; clientes?: unknown };
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return mal("JSON inválido");
  }

  if (cuerpo.accion === "sembrar") {
    const lista = Array.isArray(cuerpo.clientes) ? cuerpo.clientes.slice(0, 50) : [];
    if (!lista.every(sana)) return mal("Datos inválidos");
    await sembrar(negocio, lista.map((c) => limpiar(c as Record<string, unknown>) as { codigo: string }));
    return GET(pedido, ctx);
  }

  if (cuerpo.accion === "guardar") {
    const c = cuerpo.cliente, v = Number(cuerpo.version);
    if (!sana(c) || !Number.isInteger(v) || v < 0) return mal("Datos inválidos");
    if (JSON.stringify(c).length > 60_000) return mal("Demasiado grande", 413);
    try {
      const version = await guardar(negocio, c.codigo, limpiar(c as Record<string, unknown>), v);
      return Response.json({ version });
    } catch (e) {
      if (e instanceof Choque) {
        const a = e.actual;
        return Response.json({ choque: true, cliente: a ? { ...a.datos, _v: a.version } : null }, { status: 409 });
      }
      throw e;
    }
  }

  if (cuerpo.accion === "reiniciar") {
    await vaciar(negocio);
    return Response.json({ ok: true });
  }

  return mal("Acción desconocida");
}
