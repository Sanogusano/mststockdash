import { describe, it, expect } from "vitest";
import { filasTraslado } from "@/lib/reserva-showroom";

describe("filasTraslado", () => {
  it("keeps only the import columns in order, drops _ keys and makes Articulo text", () => {
    const out = filasTraslado([{ _x: 1, Cantidad: 2, Articulo: 12345, "ID Externo": "E1", Empleado: "Ana" }]);
    expect(out[0]).toEqual(["E1", "", "", "", "", "12345", "", "Ana", 2]);
  });
});
