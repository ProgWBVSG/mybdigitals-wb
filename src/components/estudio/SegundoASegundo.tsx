"use client";

import type { Edicion } from "./ediciones";

export const inicioDe = (s: string) => Number(s.split(" a ")[0].replace(",", "."));

/** Qué pasa en cada tramo. Tocar uno lleva el video a ese momento. */
export function SegundoASegundo({ e, tramo, ir }: { e: Edicion; tramo: number; ir: (s: number) => void }) {
  return (
    <ol className="tramos">
      {e.linea.map(([s, que], i) => (
        <li key={s}>
          <button type="button" aria-current={i === tramo ? "step" : undefined} onClick={() => ir(inicioDe(s) + 0.02)}>
            <span>{s.replace(" a ", " – ")} s</span>
            {que}
          </button>
        </li>
      ))}
    </ol>
  );
}

export const tramoEn = (e: Edicion, t: number) => {
  let k = 0;
  e.linea.forEach(([s], i) => {
    if (t >= inicioDe(s) - 0.01) k = i;
  });
  return k;
};
