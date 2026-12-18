import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import {
  armarProductosTienda, consultarProductosTienda, filtrosProductosTienda, origenStock, soloPrecioLleno, type FilaCatalogo,
} from "@/lib/catalogo-tienda";

const fila = (v: Partial<FilaCatalogo> & { sku: string }): FilaCatalogo => ({
  product_id: 1, title: "ARMINIA T-SHIRT MEN BLACK", variant_name: "M", color: "000000", image_url: "https://img/a.jpg", price: 89900,
  compare_at_price: 149900, category: "T-SHIRTS", collection_season: "fw26", coleccion_ns: null, genero_norm: "MEN",
  fecha_publicacion: "2026-10-01", updated_at: "2026-11-01", ...v,
});

describe("catálogo de tienda en CRM Tiendas", () => {
  it("Showroom usa su propio inventario y las demás tiendas el de tienda", () => {
    expect(origenStock("69531238615")).toBe("showroom");
    expect(origenStock("82432393431")).toBe("tienda");
  });
  it("muestra solo el precio lleno, sin rebaja ni porcentaje", () => {
    const [p] = armarProductosTienda([{ sku: "A-M", disponible: 3 }], [fila({ sku: "A-M" })]);
    expect(p).toMatchObject({ precio_full: 149900, precio_pagina: 89900, pct_descuento: 40 });
    expect(soloPrecioLleno(p)).toMatchObject({ precio_full: 149900, precio_pagina: 149900, pct_descuento: 0, solo_lleno: true });
  });
  it("arma productos solo con el inventario disponible de la tienda y sin BOLSA ni INSUMOS", () => {
    const ps = armarProductosTienda(
      [{ sku: "A-S", disponible: 2 }, { sku: "A-M", disponible: 3 }, { sku: "A-L", disponible: 0 }, { sku: "BOL-1", disponible: 50 }, { sku: "GCD100", disponible: 9 }],
      [fila({ sku: "A-M" }), fila({ sku: "A-S", variant_name: "S" }), fila({ sku: "A-L", variant_name: "L" }), fila({ sku: "A-XL", variant_name: "XL" }),
        fila({ sku: "BOL-1", product_id: 2, category: "BOLSA" }), fila({ sku: "GCD100", product_id: 3 })],
    );
    expect(ps).toHaveLength(1);
    expect(ps[0]).toMatchObject({ product_id: 1, nombre: "ARMINIA T-SHIRT", color: "BLACK", color_hex: "#000000", coleccion: "FW26", disponible_total: 5, alerta: "ULTIMAS UNIDADES" });
    expect(ps[0].tallas).toEqual([
      { sku: "A-S", talla: "S", disponible: 2, ultimas: true },
      { sku: "A-M", talla: "M", disponible: 3, ultimas: false },
    ]);
  });
  it("filtra, ordena y pagina por precio lleno", () => {
    const ps = armarProductosTienda(
      [{ sku: "A-M", disponible: 3 }, { sku: "B-M", disponible: 10 }, { sku: "C-U", disponible: 7 }],
      [fila({ sku: "A-M" }), fila({ sku: "B-M", product_id: 2, title: "BOREAL HOODIE WOMEN RED", price: 299900, compare_at_price: null, category: "HOODIES", genero_norm: "WOMEN" }),
        fila({ sku: "C-U", product_id: 3, title: "CAP UNISEX BLUE", variant_name: "Default Title", price: 59900, compare_at_price: null, category: "CAPS", genero_norm: "UNISEX" })],
    );
    const ids = (q: Record<string, unknown>) => consultarProductosTienda(ps, q).productos.map((p) => p.product_id);
    expect(ids({ p_orden: "mas_stock" })).toEqual([2, 3, 1]);
    expect(ids({ p_orden: "precio_menor" })).toEqual([3, 1, 2]);
    expect(ids({ p_precio_min: 100000 })).toEqual([2, 1]);
    expect(ids({ p_categorias: ["CAPS"] })).toEqual([3]);
    expect(ids({ p_tallas: ["U"] })).toEqual([3]);
    expect(ids({ p_busqueda: "b-m" })).toEqual([2]);
    expect(consultarProductosTienda(ps, { p_limite: 2, p_offset: 2 })).toMatchObject({ total: 3, unidades_total: 20, productos: [{ product_id: 1 }] });
    expect(filtrosProductosTienda(ps)).toMatchObject({ precio_min: 59900, precio_max: 299900, generos: expect.arrayContaining([{ valor: "MEN", productos: 1 }]) });
  });
});
