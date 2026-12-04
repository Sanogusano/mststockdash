import { describe, it, expect } from "vitest";
import { validarTramos } from "@/lib/incentivo-tramos";

describe("validarTramos", () => {
  it("acepta tramos continuos desde 1 con último abierto", () => {
    expect(validarTramos([{ desde: 1, hasta: 5, valor: 10000 }, { desde: 6, hasta: 10, valor: 20000 }, { desde: 11, hasta: null, valor: 30000 }])).toBeNull();
  });
  it("exige empezar en 1", () => {
    expect(validarTramos([{ desde: 2, hasta: null, valor: 1 }])).toMatch(/empezar en 1/);
  });
  it("rechaza tramos cruzados", () => {
    expect(validarTramos([{ desde: 1, hasta: 5, valor: 1 }, { desde: 5, hasta: null, valor: 2 }])).toMatch(/cruzan/);
  });
  it("rechaza tramo abierto que no es el último", () => {
    expect(validarTramos([{ desde: 1, hasta: null, valor: 1 }, { desde: 6, hasta: null, valor: 2 }])).not.toBeNull();
  });
});
