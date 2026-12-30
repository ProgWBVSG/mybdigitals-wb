/* Íconos de un solo trazo, todos sobre una grilla de 24 y con el mismo grosor. */
const TRAZOS = {
  guardar: "M6 4h12v16l-6-4.5L6 20z",
  cerrar: "M6 6l12 12M18 6 6 18",
  izquierda: "M15 6l-6 6 6 6",
  derecha: "M9 6l6 6-6 6",
  abajo: "M6 9l6 6 6-6",
  mas: "M12 5v14M5 12h14",
  lupa: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
  filtro: "M4 8h9M17 8h3M4 16h3M11 16h9M15 5.5v5M9 13.5v5",
  play: "M8 5.5v13l10-6.5z",
  pausa: "M9 6v12M15 6v12",
  video: "M4 6h16v12H4zM10 9.5v5l4-2.5z",
  enlace: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  externo: "M14 5h5v5M19 5l-8 8M17 14v5H5V7h5",
  copiar: "M9 9h11v11H9zM15 9V4H4v11h5",
  bajar: "M12 4v11M7 11l5 5 5-5M5 20h14",
  lapiz: "M4 20l1-4L16 5l3 3L8 19z",
  casa: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  taza: "M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 11h1.5a2 2 0 0 1 0 5H16M8 6V4M12 6V4",
  tijera: "M6.5 15.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM17.5 15.5a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM8 16L17 4M16 16L7 4",
  copa: "M5 5h14l-7 8zM12 13v7M8 20h8",
  mancuerna: "M4 10v4M7 7v10M17 7v10M20 10v4M7 12h10",
  bolsa: "M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2",
  regalo: "M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9S7 8.500 8 5.500 12 9 12 9s3-6.500 4-3.500S12 9 12 9z",
  celular: "M7 3h10v18H7zM11 18h2",
  megafono: "M4 10v4h3l9 4V6l-9 4zM8 14l1.500 5H12M19 10v4",
  titulo: "M5 7V5h14v2M12 5v14M9 19h6",
  bandera: "M6 21V4h12l-3 4 3 4H6",
  libro: "M12 7c-2-2-5-2-8-1.500V18c3-.500 6-.500 8 1.500 2-2 5-2 8-1.500V5.500C17 5 14 5 12 7zM12 7v12",
  menu: "M4 7h16M4 12h16M4 17h16",
  foco: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.600.500 1 1.200 1 2V16h5v-.100c0-.800.400-1.500 1-2A6 6 0 0 0 12 3z",
  cubo: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
  camara: "M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 10a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400z",
  pincel: "M20 4c-5 2-9 6-10.500 9.500l2 2C15 14 19 10 20 4zM8.500 14.500c-2 0-3 1.200-3 3 0 1.300-.700 2-1.500 2.500 3.500.700 7 0 7-3.500",
  rodillo: "M5 4h12v5H5zM17 6.500h3V12h-8v3M10.500 15h3v6h-3z",
  formas: "M12 3l4 7H8zM4 13h7v7H4zM17 13a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z",
  joystick: "M5 15h14v5H5zM12 15V9M12 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",
  monitor: "M4 5h16v11H4zM9 20h6M12 16v4",
  barras: "M4 20h16M6 20v-7h3v7M11 20V5h3v15M16 20v-10h3v10",
  planeta: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM7.500 14.500C4.500 16.500 2.800 18.300 3.300 19c.700 1 5.500-1.200 10.600-5s8.600-7.700 7.800-8.800c-.500-.700-2.800.100-5.700 1.800",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ n, lleno, size = 16 }: { n: NombreIcono; lleno?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={lleno ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={TRAZOS[n]} />
    </svg>
  );
}
