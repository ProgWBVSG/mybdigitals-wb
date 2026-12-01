import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

/**
 * Base de la tarjeta de fidelización (demo de cafetería).
 *
 * Una fila por cliente: { codigo, datos (la tarjeta tal cual la usa datos.js), version }.
 * Cada guardado lleva la versión que el navegador leyó; si otro celular la cambió
 * en el medio, se rechaza y el navegador vuelve a aplicar su cambio sobre la copia
 * nueva. Así el sello del NFC y el del panel nunca se pisan.
 *
 * Motores: Postgres (Neon) si hay TARJETA_DATABASE_URL; archivo en desarrollo;
 * en Vercel sin base, ninguno (la página sigue andando sólo en el navegador).
 */

export type Fila = { codigo: string; datos: Record<string, unknown>; version: number };
export class Choque extends Error {
  constructor(public actual: Fila | null) {
    super("version vieja");
  }
}

const url = () =>
  process.env.TARJETA_DATABASE_URL || process.env.TARJETA_URL || process.env.TARJETA_POSTGRES_URL || process.env.DATABASE_URL || "";
export const motor = () => (url() ? "postgres" : process.env.VERCEL ? "ninguno" : "archivo");

/* ── Postgres ── */
const sql = () => neon(url());
let tablaLista: Promise<void> | null = null;
function asegurarTabla() {
  tablaLista ??= (async () => {
    await sql()`
      CREATE TABLE IF NOT EXISTS tarjeta_clientes (
        negocio     text        NOT NULL,
        codigo      text        NOT NULL,
        datos       jsonb       NOT NULL,
        version     integer     NOT NULL,
        actualizado timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (negocio, codigo)
      )`;
  })().catch((e) => {
    tablaLista = null;
    throw e;
  });
  return tablaLista;
}

/* ── Archivo (sólo desarrollo) ── */
const archivo = (negocio: string) => path.join(process.cwd(), "datos", "tarjeta", `${negocio}.json`);
async function leerArchivo(negocio: string): Promise<Fila[]> {
  try {
    return JSON.parse(await readFile(archivo(negocio), "utf8"));
  } catch {
    return [];
  }
}
async function escribirArchivo(negocio: string, filas: Fila[]) {
  const a = archivo(negocio);
  await mkdir(path.dirname(a), { recursive: true });
  await writeFile(a + ".tmp", JSON.stringify(filas));
  await rename(a + ".tmp", a);
}

/* ── Interfaz ── */

export async function listar(negocio: string): Promise<Fila[]> {
  if (motor() === "archivo") return leerArchivo(negocio);
  await asegurarTabla();
  const filas = await sql()`
    SELECT codigo, datos, version FROM tarjeta_clientes WHERE negocio = ${negocio} ORDER BY codigo`;
  return filas as Fila[];
}

/** Guarda un cliente. version 0 = alta nueva. Devuelve la versión nueva o lanza Choque. */
export async function guardar(negocio: string, codigo: string, datos: object, version: number): Promise<number> {
  if (motor() === "archivo") {
    const filas = await leerArchivo(negocio);
    const i = filas.findIndex((f) => f.codigo === codigo);
    const actual = i >= 0 ? filas[i] : null;
    if ((actual?.version ?? 0) !== version) throw new Choque(actual);
    const nueva = { codigo, datos: datos as Fila["datos"], version: version + 1 };
    if (i >= 0) filas[i] = nueva; else filas.push(nueva);
    await escribirArchivo(negocio, filas);
    return nueva.version;
  }
  await asegurarTabla();
  const json = JSON.stringify(datos);
  const r = version === 0
    ? await sql()`
        INSERT INTO tarjeta_clientes (negocio, codigo, datos, version)
        VALUES (${negocio}, ${codigo}, ${json}::jsonb, 1)
        ON CONFLICT DO NOTHING RETURNING version`
    : await sql()`
        UPDATE tarjeta_clientes SET datos = ${json}::jsonb, version = version + 1, actualizado = now()
        WHERE negocio = ${negocio} AND codigo = ${codigo} AND version = ${version}
        RETURNING version`;
  if (r.length) return r[0].version as number;
  const actual = await sql()`
    SELECT codigo, datos, version FROM tarjeta_clientes WHERE negocio = ${negocio} AND codigo = ${codigo}`;
  throw new Choque((actual[0] as Fila) ?? null);
}

/** Carga los clientes de ejemplo si el negocio está vacío. */
export async function sembrar(negocio: string, clientes: { codigo: string }[]) {
  if ((await listar(negocio)).length) return;
  for (const c of clientes) {
    try {
      await guardar(negocio, c.codigo, c, 0);
    } catch (e) {
      if (!(e instanceof Choque)) throw e;
    }
  }
}

/** Borra todo el negocio (botón "Volver a los datos de ejemplo" de la demo). */
export async function vaciar(negocio: string) {
  if (motor() === "archivo") return escribirArchivo(negocio, []);
  await asegurarTabla();
  await sql()`DELETE FROM tarjeta_clientes WHERE negocio = ${negocio}`;
}
