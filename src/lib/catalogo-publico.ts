import { compararTallas } from "@/lib/catalogo";

const pesos = (n: number) => "$" + Math.round(Number(n) || 0).toLocaleString("es-CO");

export type PubTalla = { sku: string; talla: string; disponible: number };
export type PubProducto = {
  product_id: string; nombre: string; color: string | null; precio: number; pct_descuento: number | null;
  categoria?: string | null; genero?: string | null; agotado?: boolean; vendidas_7d?: number; vendidas_24h?: number; tallas: PubTalla[];
};

export const UMBRAL_FILTROS = 12;
export type RangoPrecio = "hasta150" | "150a250" | "mas250";
export const RANGOS_PRECIO: { id: RangoPrecio; label: string; ok: (p: number) => boolean }[] = [
  { id: "hasta150", label: "Hasta $150.000", ok: (p) => p <= 150000 },
  { id: "150a250", label: "$150.000 – $250.000", ok: (p) => p > 150000 && p <= 250000 },
  { id: "mas250", label: "Más de $250.000", ok: (p) => p > 250000 },
];
export type OrdenPublico = "vendidos" | "precio" | "descuento";

export type FiltrosPublicos = { categorias: string[]; tallas: string[]; colores: string[]; generos: string[]; precios: RangoPrecio[]; orden: OrdenPublico };
export const FILTROS_VACIOS: FiltrosPublicos = { categorias: [], tallas: [], colores: [], generos: [], precios: [], orden: "vendidos" };

/** "CROP TOP WOMEN" → "Crop Top". */
export function categoriaPublica(c: string): string {
  return c.replace(/\b(WO)?MEN\b/gi, " ").trim().split(/\s+/).filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join(" ");
}

export function generoPublico(g: string | null | undefined): string | null {
  const v = (g ?? "").trim().toUpperCase();
  if (!v) return null;
  if (/^(MUJER|WOMEN|FEMENINO|F|DAMA)$/.test(v)) return "Mujer";
  if (/^(HOMBRE|MEN|MASCULINO|M|CABALLERO)$/.test(v)) return "Hombre";
  if (/UNISEX/.test(v)) return "Unisex";
  return v.charAt(0) + v.slice(1).toLowerCase();
}

const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x && !!x.trim()))];

export function opcionesFiltros(ps: PubProducto[]) {
  return {
    categorias: uniq(ps.map((p) => p.categoria ? categoriaPublica(p.categoria) : null)).sort((a, b) => a.localeCompare(b, "es")),
    tallas: uniq(ps.flatMap((p) => p.tallas.filter((t) => Number(t.disponible) > 0).map((t) => t.talla))).sort(compararTallas),
    colores: uniq(ps.map((p) => p.color)).sort((a, b) => a.localeCompare(b, "es")),
    generos: uniq(ps.map((p) => generoPublico(p.genero))).sort((a, b) => a.localeCompare(b, "es")),
  };
}

export function filtrarProductos<T extends PubProducto>(ps: T[], f: FiltrosPublicos): T[] {
  const r = ps.filter((p) =>
    (!f.categorias.length || (p.categoria && f.categorias.includes(categoriaPublica(p.categoria))))
    && (!f.tallas.length || p.tallas.some((t) => Number(t.disponible) > 0 && f.tallas.includes(t.talla)))
    && (!f.colores.length || (p.color && f.colores.includes(p.color)))
    && (!f.generos.length || f.generos.includes(generoPublico(p.genero) ?? ""))
    && (!f.precios.length || RANGOS_PRECIO.some((rg) => f.precios.includes(rg.id) && rg.ok(Number(p.precio)))));
  const sorted = [...r];
  if (f.orden === "precio") sorted.sort((a, b) => Number(a.precio) - Number(b.precio));
  else if (f.orden === "descuento") sorted.sort((a, b) => (Number(b.pct_descuento) || 0) - (Number(a.pct_descuento) || 0));
  // "vendidos": se conserva el orden que entrega la RPC; agotados al final.
  return [...sorted.filter((p) => !p.agotado), ...sorted.filter((p) => p.agotado)];
}

export const hayFiltros = (f: FiltrosPublicos) =>
  !!(f.categorias.length || f.tallas.length || f.colores.length || f.generos.length || f.precios.length);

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
