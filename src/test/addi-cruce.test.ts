import { describe, expect, it } from "vitest";
import {
  cambiosConfirmar, cambiosDescartar, filtrarSinPedido, opcionesUnicas, resumenCruce, textoCruceError,
  type AddiTransaccion,
} from "@/lib/addi-cruce";

const fila = (p: Partial<AddiTransaccion>): AddiTransaccion => ({
  id: "1", id_transaccion: "T1", fecha_creacion: null, nombre_tienda: null, nombre_cliente: null, cc: null,
  monto: 0, canal: null, cruce_estado: null, cruce_candidato_order_id: null, ...p,
});

describe("addi-cruce", () => {
  it("arma el resumen del cruce con los cuatro valores", () => {
    expect(resumenCruce({ ecommerce: 12, paylink_auto: 3, paylink_revisar: 4, marketplace: 5 }))
      .toBe("Ecommerce: 12 · Pay Link automático: 3 · Pay Link por revisar: 4 · Marketplace: 5");
  });

  it("usa 0 en los valores ausentes y null si no hay cruce", () => {
    expect(resumenCruce({ ecommerce: 2 }))
      .toBe("Ecommerce: 2 · Pay Link automático: 0 · Pay Link por revisar: 0 · Marketplace: 0");
    expect(resumenCruce(undefined)).toBeNull();
  });

  it("devuelve el texto de cruce_error o null", () => {
    expect(textoCruceError("falló el cruce")).toBe("falló el cruce");
    expect(textoCruceError(null)).toBeNull();
  });

  it("Confirmar asigna el pedido sugerido y marca manual_confirmado", () => {
    expect(cambiosConfirmar({ cruce_candidato_order_id: "NS-INV1" }))
      .toEqual({ shopify_order_id: "NS-INV1", cruce_estado: "manual_confirmado" });
    expect(() => cambiosConfirmar({ cruce_candidato_order_id: null })).toThrow();
  });

  it("Descartar marca descartado y limpia el candidato", () => {
    expect(cambiosDescartar()).toEqual({ cruce_estado: "descartado", cruce_candidato_order_id: null });
  });

  it("filtra por tienda y canal y lista opciones únicas ordenadas", () => {
    const rows = [
      fila({ id: "1", nombre_tienda: "Viva", canal: "PAY_LINK" }),
      fila({ id: "2", nombre_tienda: "Arkadia", canal: "PAY_LINK" }),
      fila({ id: "3", nombre_tienda: "Viva", canal: "ADDI_MARKETPLACE" }),
    ];
    expect(opcionesUnicas(rows, "nombre_tienda")).toEqual(["Arkadia", "Viva"]);
    expect(filtrarSinPedido(rows, "Viva", "all").map((r) => r.id)).toEqual(["1", "3"]);
    expect(filtrarSinPedido(rows, "Viva", "PAY_LINK").map((r) => r.id)).toEqual(["1"]);
    expect(filtrarSinPedido(rows, "all", "all")).toHaveLength(3);
  });
});
