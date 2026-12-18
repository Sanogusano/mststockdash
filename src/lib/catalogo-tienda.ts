import { supabase } from "@/integrations/supabase/client";
import { compararTallas } from "@/lib/catalogo";
import type { CatalogoShowroomProducto } from "@/lib/catalogo-showroom";

export const SHOWROOM_ID = "69531238615";
/** Origen de inventario que se envía a catalogo_compartir. */
export const origenStock = (location: string): "showroom" | "tienda" => (location === SHOWROOM_ID ? "showroom" : "tienda");

/** En la pestaña de catálogo del CRM solo se muestra el precio lleno: sin tachado ni porcentaje. */
export const soloPrecioLleno = (p: CatalogoShowroomProducto): CatalogoShowroomProducto =>
  ({ ...p, precio_pagina: p.precio_full, pct_descuento: 0, solo_lleno: true });

export type StockTienda = { sku: string; disponible: number | null; actualizado_en?: string | null };
export type FilaCatalogo = {
  sku: string; product_id: string | number | null; title: string | null; variant_name: string | null; color: string | null;
  image_url: string | null; price: number | null; compare_at_price: number | null; category: string | null;
  collection_season: string | null; coleccion_ns: string | null; genero_norm: string | null;
  fecha_publicacion: string | null; updated_at: string | null;
};

const GENEROS = "MEN|WOMEN|UNISEX|KIDS|BOY|GIRL|NIÑO|NIÑA";
const limpio = (s: string | null | undefined) => (s ?? "").trim();
const mayus = (s: string | null | undefined) => limpio(s).toUpperCase();
const mayor = <T extends string | number>(a: T | null | undefined, b: T | null | undefined) =>
  a == null ? b ?? null : b == null ? a : (b > a ? b : a);

/** Mismas reglas de catalogo_norm_cat, catalogo_norm_color y del nombre en catalogo_showroom_productos. */
export function categoriaCatalogo(cat: string | null | undefined): string | null {
  const x = mayus(cat).replace(/\s+/g, " ");
  if (!x) return null;
  return ({ "MEN T-SHIRTS": "T-SHIRT MEN", "MEN OVERSIZED T-SHIRTS": "T-SHIRT OVERSIZED MEN", "MEN JACKET": "JACKET MEN" } as Record<string, string>)[x] ?? x;
}
export function colorCatalogo(titulo: string | null | undefined): string {
  const m = (titulo ?? "").match(new RegExp(`(?:${GENEROS})\\s+(.+)$`));
  const c = (m?.[1] ?? "").toUpperCase().replace(/\s+(U|XXL\/EEG)$/, "").replace(/^(\w+)\s*-?\s*\1$/, "$1").replace(/\s+/g, " ").trim();
  return !c ? "" : /[-/]/.test(c) ? "MULTICOLOR" : c;
}
export function nombreCatalogo(titulo: string | null | undefined): string {
  const t = titulo ?? "";
  const m = t.match(new RegExp(`^(.*?)\\s+(?:${GENEROS})(?![\\wñÑ])`));
  return (m ? m[1] : t).trim();
}

/** Arma los productos de una tienda a partir de su inventario y del catálogo, igual que el catálogo de Showroom. */
export function armarProductosTienda(stock: StockTienda[], catalogo: FilaCatalogo[]): CatalogoShowroomProducto[] {
  const disp = new Map<string, number>();
  for (const s of stock) disp.set(s.sku, Math.max(0, Number(s.disponible) || 0));
  type Acum = {
    product_id: string | number; title: string | null; imagen: string | null; imagenFecha: string; precio: number; antes: number | null;
    categoria: string | null; coleccion: string | null; genero: string | null; hex: string | null; publicado: string | null;
    tallas: Map<string, { sku: string; talla: string; disponible: number; ultimas: boolean }>;
  };
  const prods = new Map<string, Acum>();
  for (const pc of catalogo) {
    if (!disp.has(pc.sku) || pc.product_id == null || !(Number(pc.price) > 0)) continue;
    // BOLSA e INSUMOS nunca entran al catálogo, ni las tarjetas de regalo (GCD).
    if (["BOLSA", "INSUMOS"].includes(mayus(pc.category)) || /^GCD/i.test(pc.sku)) continue;
    const k = String(pc.product_id);
    let a = prods.get(k);
    if (!a) { a = { product_id: pc.product_id, title: null, imagen: null, imagenFecha: "", precio: 0, antes: null, categoria: null, coleccion: null, genero: null, hex: null, publicado: null, tallas: new Map() }; prods.set(k, a); }
    a.title = mayor(a.title, pc.title);
    a.precio = Math.max(a.precio, Number(pc.price));
    a.antes = mayor(a.antes, pc.compare_at_price == null ? null : Number(pc.compare_at_price));
    a.categoria = mayor(a.categoria, categoriaCatalogo(pc.category));
    a.coleccion = mayor(a.coleccion, mayus(pc.collection_season) || mayus(pc.coleccion_ns) || "SIN COLECCIÓN");
    a.genero = mayor(a.genero, pc.genero_norm ?? "UNISEX");
    a.hex = mayor(a.hex, pc.color);
    a.publicado = mayor(a.publicado, pc.fecha_publicacion);
    if (pc.image_url && (!a.imagen || (pc.updated_at ?? "") > a.imagenFecha)) { a.imagen = pc.image_url; a.imagenFecha = pc.updated_at ?? ""; }
    const d = disp.get(pc.sku)!;
    if (d > 0) {
      const talla = !limpio(pc.variant_name) || /^default/i.test(pc.variant_name!) ? "U" : limpio(pc.variant_name);
      a.tallas.set(pc.sku, { sku: pc.sku, talla, disponible: d, ultimas: d <= 2 });
    }
  }
  const out: (CatalogoShowroomProducto & { publicado?: string | null })[] = [];
  for (const a of prods.values()) {
    const tallas = [...a.tallas.values()].sort((x, y) => compararTallas(x.talla, y.talla));
    const total = tallas.reduce((s, t) => s + t.disponible, 0);
    if (total <= 0) continue;
    const rebajado = a.antes != null && a.antes > a.precio;
    out.push({
      product_id: a.product_id, nombre: nombreCatalogo(a.title), titulo: a.title, color: colorCatalogo(a.title),
      color_hex: /^[0-9a-fA-F]{6}$/.test(a.hex ?? "") ? `#${a.hex!.toLowerCase()}` : null, imagen: a.imagen,
      precio_full: rebajado ? a.antes! : a.precio, precio_pagina: a.precio, pct_descuento: rebajado ? Math.round(100 * (1 - a.precio / a.antes!)) : 0,
      categoria: a.categoria, coleccion: a.coleccion, genero: a.genero, disponible_total: total, vendidas_14d: null,
      alerta: total <= 5 ? "ULTIMAS UNIDADES" : null, tallas, publicado: a.publicado,
    });
  }
  return out;
}

const lista = (v: unknown) => (Array.isArray(v) && v.length ? (v as string[]) : null);
const texto = (p: CatalogoShowroomProducto) => p.titulo ?? p.nombre ?? "";
/** Filtra, ordena y pagina en el navegador con los mismos parámetros del catálogo de Showroom; el precio es el lleno. */
export function consultarProductosTienda(ps: CatalogoShowroomProducto[], q: Record<string, unknown>) {
  const busca = String(q.p_busqueda ?? "").trim().toLowerCase();
  const cats = lista(q.p_categorias), cols = lista(q.p_colecciones), gens = lista(q.p_generos), tallas = lista(q.p_tallas), colores = lista(q.p_colores);
  const min = q.p_precio_min == null ? null : Number(q.p_precio_min), max = q.p_precio_max == null ? null : Number(q.p_precio_max);
  const filt = ps.filter((p) =>
    (!busca || texto(p).toLowerCase().includes(busca) || p.tallas.some((t) => t.sku.toLowerCase().startsWith(busca)))
    && (!cats || cats.includes(p.categoria ?? "")) && (!cols || cols.includes(p.coleccion ?? ""))
    && (!gens || gens.includes(p.genero ?? "")) && (!colores || colores.includes(p.color ?? ""))
    && (min === null || p.precio_full >= min) && (max === null || p.precio_full <= max)
    && (!tallas || p.tallas.some((t) => tallas.includes(t.talla))));
  const orden = String(q.p_orden ?? "");
  const base = (a: CatalogoShowroomProducto, b: CatalogoShowroomProducto) => b.disponible_total - a.disponible_total || texto(a).localeCompare(texto(b), "es");
  const fecha = (p: CatalogoShowroomProducto) => String((p as { publicado?: string | null }).publicado ?? "");
  filt.sort((a, b) => {
    if (orden === "precio_menor") return a.precio_full - b.precio_full || base(a, b);
    if (orden === "precio_mayor") return b.precio_full - a.precio_full || base(a, b);
    if (orden === "mas_nuevos") return fecha(b).localeCompare(fecha(a)) || base(a, b);
    return base(a, b);
  });
  const limite = Math.max(1, Math.min(Number(q.p_limite) || 48, 200)), offset = Math.max(Number(q.p_offset) || 0, 0);
  return { total: filt.length, unidades_total: filt.reduce((s, p) => s + p.disponible_total, 0), productos: filt.slice(offset, offset + limite) };
}

/** Opciones de los filtros con el número de productos de cada una. */
export function filtrosProductosTienda(ps: CatalogoShowroomProducto[]) {
  const contar = (valores: (p: CatalogoShowroomProducto) => (string | null | undefined)[]) => {
    const m = new Map<string, number>();
    for (const p of ps) for (const v of new Set(valores(p))) if (v) m.set(v, (m.get(v) ?? 0) + 1);
    return [...m].map(([valor, productos]) => ({ valor, productos })).sort((a, b) => b.productos - a.productos);
  };
  const hex = new Map<string, string>();
  for (const p of ps) if (p.color && p.color_hex && !hex.has(p.color)) hex.set(p.color, p.color_hex);
  const precios = ps.map((p) => p.precio_full);
  return {
    categorias: contar((p) => [p.categoria]), colecciones: contar((p) => [p.coleccion]), generos: contar((p) => [p.genero]),
    colores: contar((p) => [p.color]).map((c) => ({ ...c, color_hex: hex.get(c.valor) })),
    tallas: contar((p) => p.tallas.map((t) => t.talla)),
    precio_min: precios.length ? Math.min(...precios) : 0, precio_max: precios.length ? Math.max(...precios) : 0,
  };
}

const COLUMNAS = "sku,product_id,title,variant_name,color,image_url,price,compare_at_price,category,collection_season,coleccion_ns,genero_norm,fecha_publicacion,updated_at";
/** Inventario disponible de la tienda (catalogo_stock_tienda) cruzado con el catálogo de productos. */
export async function cargarCatalogoTienda(location: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = supabase as any;
  const stock: StockTienda[] = [];
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await db.from("catalogo_stock_tienda").select("sku,disponible,actualizado_en")
      .eq("location_id", location).gt("disponible", 0).order("sku").range(desde, desde + 999);
    if (error) throw error;
    stock.push(...((data ?? []) as StockTienda[]));
    if ((data ?? []).length < 1000) break;
  }
  const skus = stock.map((s) => s.sku);
  const lotes: string[][] = [];
  for (let i = 0; i < skus.length; i += 200) lotes.push(skus.slice(i, i + 200));
  const filas = await Promise.all(lotes.map(async (lote) => {
    const { data, error } = await db.from("product_catalog").select(COLUMNAS).in("sku", lote);
    if (error) throw error;
    return (data ?? []) as FilaCatalogo[];
  }));
  const actualizado_en = stock.reduce<string | null>((m, s) => mayor(m, s.actualizado_en ?? null), null);
  return { productos: armarProductosTienda(stock, filas.flat()), actualizado_en };
}
