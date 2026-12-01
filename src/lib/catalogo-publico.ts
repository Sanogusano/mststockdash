import { compararTallas } from "@/lib/catalogo";

const pesos = (n: number) => "$" + Math.round(Number(n) || 0).toLocaleString("es-CO");

export type PubTalla = { sku: string; talla: string; disponible: number };
export type PubProducto = {
  product_id: string; nombre: string; color: string | null; precio: number; pct_descuento: number | null;
  color_hex?: string | null; categoria?: string | null; genero?: string | null; agotado?: boolean; vendidas_7d?: number; vendidas_24h?: number; tallas: PubTalla[];
};

export const UMBRAL_FILTROS = 12;
export type RangoPrecio = "menos100" | "100a200" | "200a300" | "mas300";
export const RANGOS_PRECIO: { id: RangoPrecio; label: string; ok: (p: number) => boolean }[] = [
  { id: "menos100", label: "Menos de $100.000", ok: (p) => p < 100000 },
  { id: "100a200", label: "$100.000 – $200.000", ok: (p) => p >= 100000 && p < 200000 },
  { id: "200a300", label: "$200.000 – $300.000", ok: (p) => p >= 200000 && p <= 300000 },
  { id: "mas300", label: "Más de $300.000", ok: (p) => p > 300000 },
];
export type OrdenPublico = "vendidos" | "precio" | "descuento";

export type FiltrosPublicos = { categorias: string[]; tallas: string[]; colores: string[]; precios: RangoPrecio[]; orden: OrdenPublico };
export const FILTROS_VACIOS: FiltrosPublicos = { categorias: [], tallas: [], colores: [], precios: [], orden: "vendidos" };

const MAPA_CATEGORIAS: Record<string, string> = {
  "T-SHIRT": "CAMISETAS", CAMISETA: "CAMISETAS", CAMISETAS: "CAMISETAS",
  "T-SHIRT OVERSIZED": "CAMISETAS OVERSIZED", OVERSIZE: "CAMISETAS OVERSIZED", OVERSIZED: "CAMISETAS OVERSIZED",
  "LONG SLEEVE": "CAMISETAS MANGA LARGA", POLO: "POLOS", SHIRT: "CAMISAS", OVERSHIRT: "SOBRECAMISAS", HOODIE: "HOODIES",
  SWEATSHIRT: "BUZOS", PULLOVER: "SACOS", JACKET: "CHAQUETAS", CHAQUETA: "CHAQUETAS", BLAZER: "CHAQUETAS", VEST: "CHALECOS",
  PANT: "PANTALONES", JEAN: "JEANS", JOGGER: "JOGGERS", SUDADERA: "JOGGERS", SHORT: "SHORTS", "SWIM SHORT": "VESTIDOS DE BAÑO",
  "CROP TOP": "CROP TOPS", TOP: "TOPS", "TANK TOP": "TOPS", CORSET: "TOPS", BRA: "BRAS", PANTY: "PANTIES", BOXER: "BÓXERS",
  BODY: "BODIES", DRESS: "VESTIDOS", SKIRT: "FALDAS", LEGGINS: "LEGGINGS", CAP: "GORRAS", HAT: "SOMBREROS",
  "BACK PACK": "MORRALES", "FANNY PACK": "RIÑONERAS", "SHOULDER BAG": "BOLSOS", DUFFLEBAG: "MALETAS", LUGGAGE: "MALETAS",
  SNEAKERS: "TENIS", HEELS: "TACONES", SANDALS: "SANDALIAS", BELT: "CORREAS", WALLET: "BILLETERAS", SUNGLASSES: "GAFAS",
  FRAGANCE: "FRAGANCIAS",
};

/** "CROP TOP WOMEN" → "CROP TOPS"; desconocidas en mayúsculas tal como vienen (sin género). */
export function categoriaPublica(c: string): string {
  const base = c.trim().toUpperCase().replace(/\s+(MEN|WOMEN|UNISEX|CHILD BOY)$/, "").replace(/\s+/g, " ").trim();
  return MAPA_CATEGORIAS[base] ?? base;
}

const FAMILIAS: [string, string, string[]][] = [
  ["Negro", "#000000", ["BLACK", "CINDER"]],
  ["Blanco", "#FFFFFF", ["WHITE", "EGRET", "MOONBEAM", "WHITE ASPARAGUS"]],
  ["Gris", "#8E8E8E", ["GRAY", "TAUPE GRAY", "ABBEY STONE"]],
  ["Beige", "#D8C3A5", ["BEIGE", "SAND DOLLAR", "SIMPLY TAUPE", "DESERT", "KHAKI", "IRISH CREAM", "NATURAL"]],
  ["Café", "#6F4E37", ["BROWN"]],
  ["Azul", "#2F5DA8", ["BLUE", "BLUE DENIM"]],
  ["Verde", "#4B5D3A", ["GREEN", "MILITARY", "WINTER MOSS"]],
  ["Rosado", "#E8B4BC", ["PINK", "ROSE QUARTZ", "CAMEO ROSE", "WOODROSE"]],
  ["Rojo", "#C0392B", ["RED", "SALSA"]],
  ["Lila", "#C8A2C8", ["PALE LILAC", "THISTLE"]],
  ["Multicolor", "conic-gradient(red, yellow, lime, cyan, blue, magenta, red)", ["MULTICOLOR"]],
];
const titulo = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (m) => m.toUpperCase());

/** Familia de color en español; otros colores en formato título (grupo "Otros"). */
export function familiaColor(c: string | null | undefined): { nombre: string; hex: string | null; otros: boolean } | null {
  const v = (c ?? "").trim().toUpperCase().replace(/\s+/g, " ");
  if (!v) return null;
  const f = FAMILIAS.find(([, , xs]) => xs.includes(v));
  return f ? { nombre: f[0], hex: f[1], otros: false } : { nombre: titulo(v), hex: null, otros: true };
}

const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x && !!x.trim()))];
type Conteo = { v: string; n: number };
const contar = (xs: string[]): Conteo[] => {
  const m = new Map<string, number>();
  xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
  return [...m].map(([v, n]) => ({ v, n }));
};

export type OpcionColor = Conteo & { hex: string | null; otros: boolean };
export function opcionesFiltros(ps: PubProducto[]) {
  const colores = new Map<string, OpcionColor>();
  ps.forEach((p) => {
    const f = familiaColor(p.color);
    if (!f) return;
    const o = colores.get(f.nombre) ?? { v: f.nombre, n: 0, hex: f.otros ? (p.color_hex ?? null) : f.hex, otros: f.otros };
    o.n += 1;
    if (!o.hex && p.color_hex) o.hex = p.color_hex;
    colores.set(f.nombre, o);
  });
  return {
    categorias: contar(ps.filter((p) => p.categoria).map((p) => categoriaPublica(p.categoria!))).sort((a, b) => b.n - a.n || a.v.localeCompare(b.v, "es")),
    tallas: uniq(ps.flatMap((p) => p.tallas.filter((t) => Number(t.disponible) > 0).map((t) => t.talla))).sort(compararTallas),
    colores: [...colores.values()].sort((a, b) => Number(a.otros) - Number(b.otros) || b.n - a.n),
    precios: RANGOS_PRECIO.map((r) => ({ v: r.id, label: r.label, n: ps.filter((p) => r.ok(Number(p.precio))).length })).filter((r) => r.n > 0),
  };
}

export function filtrarProductos<T extends PubProducto>(ps: T[], f: FiltrosPublicos): T[] {
  const r = ps.filter((p) =>
    (!f.categorias.length || (p.categoria && f.categorias.includes(categoriaPublica(p.categoria))))
    && (!f.tallas.length || p.tallas.some((t) => Number(t.disponible) > 0 && f.tallas.includes(t.talla)))
    && (!f.colores.length || f.colores.includes(familiaColor(p.color)?.nombre ?? ""))
    && (!f.precios.length || RANGOS_PRECIO.some((rg) => f.precios.includes(rg.id) && rg.ok(Number(p.precio)))));
  const sorted = [...r];
  if (f.orden === "precio") sorted.sort((a, b) => Number(a.precio) - Number(b.precio));
  else if (f.orden === "descuento") sorted.sort((a, b) => (Number(b.pct_descuento) || 0) - (Number(a.pct_descuento) || 0));
  // "vendidos": se conserva el orden que entrega la RPC; agotados al final.
  return [...sorted.filter((p) => !p.agotado), ...sorted.filter((p) => p.agotado)];
}

export const nFiltros = (f: FiltrosPublicos) => f.categorias.length + f.tallas.length + f.colores.length + f.precios.length;
export const hayFiltros = (f: FiltrosPublicos) => nFiltros(f) > 0;

/** Normaliza celular colombiano: acepta espacios y +57. Devuelve 10 dígitos o null. */
export function normalizarCelular(v: string): string | null {
  let d = v.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("57")) d = d.slice(2);
  return /^3\d{9}$/.test(d) ? d : null;
}

export const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Número de WhatsApp tal cual lo entrega la RPC (ya trae el indicativo del país):
 *  solo quita espacios, guiones y el signo +; no agrega ningún prefijo. */
export function waNumero(n: string | null | undefined): string {
  return (n ?? "").replace(/\D/g, "");
}

export type PedidoRegistrado = {
  consecutivo: string; total: number; whatsapp: string; ajustados: number;
  items: { nombre: string; color: string | null; talla: string; cantidad: number; precio: number }[];
};

export function mensajePedidoRegistrado(r: PedidoRegistrado, cliente: string): string {
  const lineas = r.items.map((i, k) =>
    `${k + 1}. ${[i.nombre, i.color].filter(Boolean).join(" ")} – Talla ${i.talla} – ${i.cantidad} und – ${pesos(i.precio)} c/u`);
  return [`¡Hola! Quiero hacer el pedido ${r.consecutivo} del catálogo Monastery:`, ...lineas, `Total: ${pesos(r.total)}`, `A nombre de: ${cliente}`].join("\n");
}
