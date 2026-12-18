import React from "react";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), eq: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => {
  const from = () => {
    const q: Record<string, unknown> = {};
    q.select = () => q;
    q.eq = (...args: unknown[]) => { mocks.eq(...args); return q; };
    q.order = () => Promise.resolve({ data: [], error: null });
    return q;
  };
  return { supabase: { rpc: mocks.rpc, from } };
});

import { DescuentosTiendasReport } from "@/components/dashboard/DescuentosTiendasReport";
import { PresupuestosHistorial } from "@/components/dashboard/PresupuestosHistorial";

const montar = (ui: React.ReactElement) => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter>{ui}</MemoryRouter>
  </QueryClientProvider>,
);

const reporte = {
  kpis: {},
  por_tienda: [{ tienda: "MST OVIEDO MEDELLIN", und_total: 10 }, { tienda: "MST TESORO", und_total: 20 }],
  por_vendedor: [{ tienda: "MST OVIEDO MEDELLIN", vendedor: "Ana" }],
  tiendas: ["MST OVIEDO MEDELLIN", "MST TESORO"], vendedores: ["Ana", "Beto"],
};

beforeEach(() => {
  cleanup();
  mocks.rpc.mockReset();
  mocks.eq.mockReset();
  mocks.rpc.mockImplementation(async (fn: string) => ({ data: fn === "reporte_descuentos_tiendas" ? reporte : [], error: null }));
});

describe("pantallas de consulta del rol tienda", () => {
  it("Descuentos con tienda fija consulta solo esa tienda, sin exportar ni comparar tiendas", async () => {
    montar(<DescuentosTiendasReport tiendaFija="MST OVIEDO MEDELLIN" soloLectura />);
    await screen.findByRole("tab", { name: "Por vendedor" });
    expect(mocks.rpc.mock.calls.length).toBeGreaterThan(0);
    for (const [, params] of mocks.rpc.mock.calls) expect(params.p_tienda).toBe("MST OVIEDO MEDELLIN");
    expect(screen.queryByRole("tab", { name: "Por tienda" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Excel/ })).not.toBeInTheDocument();
    expect(screen.queryByText("MST TESORO")).not.toBeInTheDocument();
  });

  it("Descuentos sin tienda fija sigue igual para los demás roles", async () => {
    montar(<DescuentosTiendasReport />);
    expect(await screen.findByRole("tab", { name: "Por tienda" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Excel/ })).toBeInTheDocument();
    expect(await screen.findByText("MST TESORO")).toBeInTheDocument();
    for (const [, params] of mocks.rpc.mock.calls) expect(params.p_tienda).toBeNull();
  });

  it("el historial de presupuesto de la tienda solo consulta el suyo y no ofrece filtro de tipo", async () => {
    montar(<PresupuestosHistorial tienda={{ nombre: "Tienda Oviedo" }} />);
    await waitFor(() => expect(mocks.eq).toHaveBeenCalledWith("nombre_identificador", "Tienda Oviedo"));
    expect(mocks.eq).toHaveBeenCalledWith("tipo", "tienda");
    expect(screen.queryByLabelText("Tipo")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Mes")).toBeInTheDocument();
  });
});
