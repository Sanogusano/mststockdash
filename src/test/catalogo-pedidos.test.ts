import { describe, expect, it } from "vitest";
import { categoriaPublica, familiaColor, filtrarProductos, FILTROS_VACIOS, mensajePedidoRegistrado, normalizarCelular, waNumero, opcionesFiltros } from "@/lib/catalogo-publico";
import { adminUrlDraft, mensajeCarritoAbandonado, esEnlacePersonal, filtrarPedidos, textoCambio } from "@/lib/catalogo-pedidos";

describe("catálogo público", () => {
  it("categoría en español y mayúsculas, sin género", () => {
    expect(categoriaPublica("CROP TOP WOMEN")).toBe("CROP TOPS");
    expect(categoriaPublica("JEAN MEN")).toBe("JEANS");
    expect(categoriaPublica("T-SHIRT OVERSIZED UNISEX")).toBe("CAMISETAS OVERSIZED");
    expect(categoriaPublica("Kimono women")).toBe("KIMONO");
  });
  it("color por familia en español; otros en título", () => {
    expect(familiaColor("CINDER")?.nombre).toBe("Negro");
    expect(familiaColor("rose quartz")?.nombre).toBe("Rosado");
    expect(familiaColor("DEEP OCEAN")).toEqual({ nombre: "Deep Ocean", hex: null, otros: true });
  });
  it("filtros: OR dentro de sección, AND entre secciones", () => {
    const ps = [
      { product_id: "1", nombre: "a", color: "BLACK", categoria: "T-SHIRT MEN", precio: 90000, pct_descuento: 0, tallas: [] },
      { product_id: "2", nombre: "b", color: "WHITE", categoria: "POLO MEN", precio: 90000, pct_descuento: 0, tallas: [] },
      { product_id: "3", nombre: "c", color: "BLACK", categoria: "POLO MEN", precio: 250000, pct_descuento: 0, tallas: [] },
    ];
    expect(filtrarProductos(ps, { ...FILTROS_VACIOS, categorias: ["CAMISETAS", "POLOS"], colores: ["Negro"] }).map((p) => p.product_id)).toEqual(["1", "3"]);
    expect(opcionesFiltros(ps).categorias).toEqual([{ v: "POLOS", n: 2 }, { v: "CAMISETAS", n: 1 }]);
    expect(opcionesFiltros(ps).precios.map((r) => r.v)).toEqual(["menos100", "200a300"]);
  });
  it("celular: 10 dígitos empezando por 3, acepta espacios y +57", () => {
    expect(normalizarCelular("300 123 4567")).toBe("3001234567");
    expect(normalizarCelular("+57 300 123 4567")).toBe("3001234567");
    expect(normalizarCelular("2001234567")).toBeNull();
    expect(normalizarCelular("30012345")).toBeNull();
  });
  it("número de WhatsApp: se usa tal cual, sin agregar indicativo", () => {
    expect(waNumero("5753162974")).toBe("5753162974");
    expect(waNumero("+57 5 3162974")).toBe("5753162974");
    expect(waNumero("57-531-62974")).toBe("5753162974");
    expect(waNumero("")).toBe("");
    expect(waNumero(null)).toBe("");
  });
  it("tallas solo con disponible y ordenadas", () => {
    const o = opcionesFiltros([{ product_id: "1", nombre: "a", color: null, precio: 1, pct_descuento: 0, tallas: [
      { sku: "a", talla: "L", disponible: 1 }, { sku: "b", talla: "XS", disponible: 2 }, { sku: "c", talla: "M", disponible: 0 }, { sku: "d", talla: "32", disponible: 1 }] }]);
    expect(o.tallas).toEqual(["XS", "L", "32"]);
  });
  it("rango de precio y orden menor precio", () => {
    const ps = [90000, 150000, 350000].map((precio, i) => ({ product_id: String(i), nombre: "x", color: null, precio, pct_descuento: 0, tallas: [] }));
    expect(filtrarProductos(ps, { ...FILTROS_VACIOS, precios: ["100a200"] }).map((p) => p.precio)).toEqual([150000]);
    expect(filtrarProductos([...ps].reverse(), { ...FILTROS_VACIOS, orden: "precio" }).map((p) => p.precio)).toEqual([90000, 150000, 350000]);
  });
  it("mensaje usa items y total del RPC", () => {
    const m = mensajePedidoRegistrado({ consecutivo: "CP-1", total: 300000, whatsapp: "", ajustados: 0,
      items: [{ nombre: "Crop", color: "Negro", talla: "M", cantidad: 2, precio: 150000 }] }, "Ana");
    expect(m).toBe("¡Hola! Quiero hacer el pedido CP-1 del catálogo Monastery:\n1. Crop Negro – Talla M – 2 und – $150.000 c/u\nTotal: $300.000\nA nombre de: Ana");
  });
});

describe("pedidos de catálogo", () => {
  it("mensaje de carrito abandonado", () => {
    expect(mensajeCarritoAbandonado("Ana", [{ nombre: "HOSS T-SHIRT", talla: "L", cantidad: 1, precio: 1 }, { nombre: "CAP", cantidad: 2, precio: 1 }]))
      .toBe("Hola Ana, vi que dejaste en tu carrito HOSS T-SHIRT L ×1, CAP ×2. ¿Te ayudo a terminar tu pedido? Las unidades son limitadas.");
    expect(mensajeCarritoAbandonado(null, []).startsWith("Hola, vi")).toBe(true);
    expect(esEnlacePersonal("Enlace personal de Ana")).toBe(true);
  });
  it("link admin desde gid", () => {
    expect(adminUrlDraft("gid://shopify/DraftOrder/987")).toBe("https://admin.shopify.com/store/monasterycouture/draft_orders/987");
    expect(adminUrlDraft(null)).toBeNull();
  });
  it("textos de cambios", () => {
    expect(textoCambio({ tipo: "stock", pidio: 3, hay: 1 })).toBe("pidió 3, hay 1");
    expect(textoCambio({ tipo: "sin_variante" })).toBe("producto no disponible en Shopify");
  });
  it("filtros por estado y solo míos", () => {
    const base = { consecutivo: "C1", creado_en: "", cliente_nombre: "Ana", cliente_email: "", cliente_celular: "3001234567", items: [], total: 0, notas: null, slug: "s", shopify_draft_id: null, shopify_draft_name: null, shopify_invoice_url: null };
    const ps = [{ ...base, id: 1, estado: "nuevo", asesora: "u1" }, { ...base, id: 2, estado: "pagado", asesora: "u2" }];
    expect(filtrarPedidos(ps, { estados: ["nuevo", "draft_creado"], soloMios: false, uid: null, q: "" }).map((p) => p.id)).toEqual([1]);
    expect(filtrarPedidos(ps, { estados: [], soloMios: true, uid: "u2", q: "" }).map((p) => p.id)).toEqual([2]);
  });
});
