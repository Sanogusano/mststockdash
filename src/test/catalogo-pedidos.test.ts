import { describe, expect, it } from "vitest";
import { categoriaPublica, filtrarProductos, FILTROS_VACIOS, mensajePedidoRegistrado, normalizarCelular, waNumero, opcionesFiltros } from "@/lib/catalogo-publico";
import { adminUrlDraft, filtrarPedidos, textoCambio } from "@/lib/catalogo-pedidos";

describe("catálogo público", () => {
  it("categoría sin MEN/WOMEN en título", () => {
    expect(categoriaPublica("CROP TOP WOMEN")).toBe("Crop Top");
    expect(categoriaPublica("JEAN MEN")).toBe("Jean");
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
    const ps = [100000, 200000, 300000].map((precio, i) => ({ product_id: String(i), nombre: "x", color: null, precio, pct_descuento: 0, tallas: [] }));
    expect(filtrarProductos(ps, { ...FILTROS_VACIOS, precios: ["150a250"] }).map((p) => p.precio)).toEqual([200000]);
    expect(filtrarProductos([...ps].reverse(), { ...FILTROS_VACIOS, orden: "precio" }).map((p) => p.precio)).toEqual([100000, 200000, 300000]);
  });
  it("mensaje usa items y total del RPC", () => {
    const m = mensajePedidoRegistrado({ consecutivo: "CP-1", total: 300000, whatsapp: "", ajustados: 0,
      items: [{ nombre: "Crop", color: "Negro", talla: "M", cantidad: 2, precio: 150000 }] }, "Ana");
    expect(m).toBe("¡Hola! Quiero hacer el pedido CP-1 del catálogo Monastery:\n1. Crop Negro – Talla M – 2 und – $150.000 c/u\nTotal: $300.000\nA nombre de: Ana");
  });
});

describe("pedidos de catálogo", () => {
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
