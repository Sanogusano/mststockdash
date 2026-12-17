import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), exportar: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));
vi.mock("@/lib/xls-export", () => ({ exportToXLS: mocks.exportar }));
vi.mock("recharts", async (original) => ({ ...await original<object>(), ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
import CambiosGarantiasPage from "@/pages/ecommerce/CambiosGarantias";

const reporte = {
  kpis: { prendas: 678, tickets: 551, cambios_talla: 435, garantias: 55, no_le_gusto: 142, pedido_equivocado: 18, valor_devuelto: 181620169.71, tasa_pct: 1.85, uds_vendidas_online: 36576 },
  por_motivo: [{ grupo: "Talla", n: 435 }],
  por_mes: [{ mes: "2026-09", talla: 23, garantia: 1, no_gusto: 6, total: 35 }],
  por_categoria: [{ categoria: "T-SHIRT MEN", solicitudes: 101, talla: 68, garantia: 12 }],
  referencias: [
    { product_id: 1, referencia: "SANDALIA NEGRA", categoria: "SANDALS", solicitudes: 17, talla: 17, garantia: 0, no_gusto: 0, pedido_equivocado: 0, uds_online: 44, pct: 38.6, valor: 5260000 },
    { product_id: 2, referencia: "CAMISA BLANCA", categoria: "T-SHIRT MEN", solicitudes: 9, talla: 2, garantia: 3, no_gusto: 4, pedido_equivocado: 0, uds_online: 100, pct: 9, valor: 900000 },
  ],
  detalle: [
    { product_id: 1, fecha: "2026-12-17", ticket: "#R1874", nombre: "SANDALIA NEGRA 38", grupo: "Talla", motivo: "Cambio de talla", comentario_cliente: "Me quedó pequeña", precio_pagado: 255000, nombre_nuevo: "SANDALIA NEGRA 39", url_reverso: "https://devoluciones.example/t/1" },
    { product_id: 2, fecha: "2026-12-10", ticket: "#R1800", nombre: "CAMISA BLANCA M", grupo: "Garantía (defecto)", motivo: "Defecto", comentario_cliente: null, precio_pagado: 100000, nombre_nuevo: null, url_reverso: null },
  ],
};

const pintar = (ruta = "/ecommerce/cambios-garantias") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[ruta]}><CambiosGarantiasPage /></MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  mocks.rpc.mockReset().mockResolvedValue({ data: reporte, error: null });
  mocks.exportar.mockReset();
});
afterEach(cleanup);

it("llama una sola vez la función con los últimos 90 días y muestra los KPI que devuelve", async () => {
  pintar();
  expect(await screen.findByText("678")).toBeInTheDocument();
  expect(mocks.rpc).toHaveBeenCalledTimes(1);
  const [fn, params] = mocks.rpc.mock.calls[0];
  expect(fn).toBe("reporte_cambios_garantias");
  expect(params.p_categoria).toBeNull();
  expect((new Date(params.p_hasta).getTime() - new Date(params.p_desde).getTime()) / 864e5).toBe(90);
  expect(screen.getByText("$ 181.620.170")).toBeInTheDocument();
  expect(screen.getByText("1,9%")).toBeInTheDocument();
  expect(screen.getByText("sobre 36.576 uds vendidas online")).toBeInTheDocument();
});

it("vuelve a llamar la función al cambiar el rango", async () => {
  pintar();
  await screen.findByText("678");
  fireEvent.click(screen.getByRole("button", { name: "Desde junio 2026" }));
  await waitFor(() => expect(mocks.rpc).toHaveBeenCalledTimes(2));
  expect(mocks.rpc.mock.calls[1][1].p_desde).toBe("2026-06-01");
});

it("resalta el % en rojo desde 15 y en ámbar entre 8 y 15", async () => {
  pintar();
  expect((await screen.findByText("38,6%")).className).toContain("text-red-600");
  expect(screen.getByText("9%").className).toContain("text-amber-600");
});

it("Más garantías deja solo referencias con garantías", async () => {
  pintar();
  await screen.findByText("38,6%");
  fireEvent.click(screen.getByRole("tab", { name: "Más garantías" }));
  await waitFor(() => expect(screen.queryByText("38,6%")).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: "CAMISA BLANCA" })).toBeInTheDocument();
});

it("abre el panel de una referencia con su detalle y el enlace a Reversso", async () => {
  pintar();
  fireEvent.click(await screen.findByRole("button", { name: "SANDALIA NEGRA" }));
  const panel = await screen.findByRole("dialog");
  expect(within(panel).getByText("Me quedó pequeña")).toBeInTheDocument();
  expect(within(panel).getByText("SANDALIA NEGRA 39")).toBeInTheDocument();
  expect(within(panel).queryByText("CAMISA BLANCA M")).not.toBeInTheDocument();
  expect(within(panel).getByRole("link", { name: /Ver en Reversso/ })).toHaveAttribute("href", "https://devoluciones.example/t/1");
});

it("exporta a Excel solo el detalle del motivo filtrado", async () => {
  pintar("/ecommerce/cambios-garantias?motivo=Talla");
  await screen.findByText("678");
  fireEvent.click(screen.getByRole("button", { name: /Exportar Excel/ }));
  const [filas] = mocks.exportar.mock.calls[0];
  expect(filas).toHaveLength(1);
  expect(filas[0].Ticket).toBe("#R1874");
});

it("muestra el error real de la función", async () => {
  mocks.rpc.mockResolvedValue({ data: null, error: { message: "permission denied for function" } });
  pintar();
  expect(await screen.findByRole("alert")).toHaveTextContent("permission denied for function");
});
