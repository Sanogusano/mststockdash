import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  role: "admin", rpc: vi.fn(), historial: vi.fn(), fetch: vi.fn(), open: vi.fn(), toastError: vi.fn(), events: [] as string[],
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  functions: { invoke: vi.fn().mockResolvedValue({ data: { ok: true, prendas: [], gestiones: [] }, error: null }) },
  rpc: mocks.rpc,
  from: () => ({ select: () => ({ eq: () => ({ order: mocks.historial }) }) }),
} }));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({
  session: { access_token: "token-de-prueba", user: { id: "u1", email: "ana@monastery.co", app_metadata: { role: mocks.role } } },
  loading: false,
}) }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({
  SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null,
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: mocks.toastError } }));

import CambiosGarantiasPage from "@/pages/ecommerce/CambiosGarantias";
import { rolPuedeImprimirNotaCredito } from "@/lib/imprimir-nota-credito";

const casos = [
  {
    ticket_id: "t1", ticket: "#R1350", bandeja: "por_atender", clase: "Talla", dias_abierto: 8,
    proxima_accion: "Entregar nota crédito", cliente_nombre: "Yenis Padilla", pedido_original: "1269741",
    nc_ns_numero: "CM13671", nc_ns_valor: 490000, nc_ns_ubicacion: "GUAYABAL", nc_ns_aplicada: false,
    linea_tiempo: [], prendas: [],
  },
  {
    ticket_id: "t2", ticket: "#R1400", bandeja: "por_atender", clase: "Garantía", dias_abierto: 2,
    proxima_accion: "Generar nota crédito", cliente_nombre: "Ana Gómez", pedido_original: "1270000",
    nc_ns_numero: null, linea_tiempo: [], prendas: [],
  },
];

const respuestaHtml = (html = "<html><body><button>Imprimir</button></body></html>") => ({
  status: 200,
  headers: { get: () => "text/html; charset=UTF-8" },
  text: vi.fn().mockResolvedValue(html),
  json: vi.fn(),
});
const respuestaJson = (datos: unknown, status = 200) => ({
  status,
  headers: { get: () => "application/json" },
  text: vi.fn(),
  json: vi.fn().mockResolvedValue(datos),
});

let ventana: {
  document: { open: ReturnType<typeof vi.fn>; write: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn> };
  close: ReturnType<typeof vi.fn>;
};

const pintar = (ruta = "/ecommerce/cambios-garantias") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[ruta]}><CambiosGarantiasPage /></MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => {
  mocks.role = "admin";
  mocks.rpc.mockReset().mockResolvedValue({ data: casos, error: null });
  mocks.historial.mockReset().mockResolvedValue({ data: [], error: null });
  mocks.events = [];
  mocks.fetch.mockReset().mockImplementation(() => {
    mocks.events.push("fetch");
    return Promise.resolve(respuestaHtml());
  });
  mocks.open.mockReset();
  mocks.toastError.mockReset();
  ventana = {
    document: { open: vi.fn(), write: vi.fn(), close: vi.fn() },
    close: vi.fn(),
  };
  mocks.open.mockImplementation(() => {
    mocks.events.push("open");
    return ventana;
  });
  vi.spyOn(window, "open").mockImplementation(mocks.open);
  vi.stubGlobal("fetch", mocks.fetch);
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("permite imprimir a los seis roles solicitados y no a otros", () => {
  for (const rol of ["admin", "finanzas", "personal_shopper", "operaciones", "gerencia", "calidad"]) {
    expect(rolPuedeImprimirNotaCredito(rol)).toBe(true);
  }
  expect(rolPuedeImprimirNotaCredito("tienda")).toBe(false);
  expect(rolPuedeImprimirNotaCredito(undefined)).toBe(false);
});

it("muestra el botón en la fila y el detalle solo si hay nota, junto al campo por número", async () => {
  mocks.role = "operaciones";
  pintar();
  const filaConNota = (await screen.findByText("Yenis Padilla")).closest("li")!;
  const filaSinNota = screen.getByText("Ana Gómez").closest("li")!;
  expect(within(filaConNota).getByRole("button", { name: /^Imprimir nota crédito$/ })).toBeInTheDocument();
  expect(within(filaSinNota).queryByRole("button", { name: /^Imprimir nota crédito$/ })).not.toBeInTheDocument();
  expect(screen.getByLabelText("Imprimir nota por número")).toBeInTheDocument();

  fireEvent.click(screen.getByText("Yenis Padilla"));
  const panel = await screen.findByRole("dialog");
  expect(within(panel).getByRole("button", { name: /^Imprimir nota crédito$/ })).toBeInTheDocument();
});

it("Calidad ve la impresión en la fila, el detalle y el campo por número", async () => {
  mocks.role = "calidad";
  pintar();
  const fila = (await screen.findByText("Yenis Padilla")).closest("li")!;
  expect(within(fila).getByRole("button", { name: "Imprimir nota crédito" })).toBeInTheDocument();
  expect(screen.getByLabelText("Imprimir nota por número")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Yenis Padilla"));
  const panel = await screen.findByRole("dialog");
  await within(panel).findByRole("heading", { name: "Yenis Padilla" });
  expect(within(panel).getByRole("button", { name: "Imprimir nota crédito" })).toBeInTheDocument();
});

it("oculta las tres entradas a un rol no autorizado", async () => {
  mocks.role = "tienda";
  pintar("/ecommerce/cambios-garantias?caso=t1");
  expect(await screen.findByRole("dialog")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Imprimir nota crédito$/ })).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Imprimir nota por número")).not.toBeInTheDocument();
});

it("la fila abre primero una pestaña de carga y luego escribe el HTML con la sesión y el número exactos", async () => {
  pintar();
  fireEvent.click(await screen.findByRole("button", { name: /^Imprimir nota crédito$/ }));

  expect(mocks.open).toHaveBeenCalledWith("", "_blank");
  await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(1));
  expect(mocks.events.slice(0, 2)).toEqual(["open", "fetch"]);
  expect(ventana.document.write.mock.calls[0][0]).toContain("Cargando nota crédito…");
  await waitFor(() => expect(ventana.document.write).toHaveBeenCalledTimes(2));
  expect(ventana.document.write.mock.calls[1][0]).toContain("<button>Imprimir</button>");
  expect(ventana.document.close).toHaveBeenCalledTimes(2);
  expect(ventana.close).not.toHaveBeenCalled();

  const [url, opciones] = mocks.fetch.mock.calls[0];
  expect(url).toBe(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/nota-credito-imprimir`);
  expect(opciones).toEqual({
    method: "POST",
    headers: {
      Authorization: "Bearer token-de-prueba",
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nc: "CM13671", imprimir: true }),
  });
});

it("el detalle usa la nota del caso y el campo manual permite imprimir una nota externa", async () => {
  pintar("/ecommerce/cambios-garantias?caso=t1");
  const panel = await screen.findByRole("dialog");
  fireEvent.click(await within(panel).findByRole("button", { name: /^Imprimir nota crédito$/ }));
  await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(1));
  expect(JSON.parse(mocks.fetch.mock.calls[0][1].body)).toEqual({ nc: "CM13671", imprimir: true });

  fireEvent.click(within(panel).getByRole("button", { name: "Close" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  fireEvent.change(screen.getByLabelText("Imprimir nota por número"), { target: { value: "CM15208" } });
  fireEvent.click(screen.getByRole("button", { name: /^Imprimir$/ }));
  await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(2));
  expect(JSON.parse(mocks.fetch.mock.calls[1][1].body)).toEqual({ nc: "CM15208", imprimir: true });
});

it("un error JSON cierra la pestaña y muestra exactamente su mensaje", async () => {
  mocks.fetch.mockResolvedValue(respuestaJson({ error: "No existe la nota CM15208" }, 404));
  pintar();
  fireEvent.change(await screen.findByLabelText("Imprimir nota por número"), { target: { value: "CM15208" } });
  fireEvent.click(screen.getByRole("button", { name: /^Imprimir$/ }));

  await waitFor(() => expect(mocks.toastError).toHaveBeenCalledWith("No existe la nota CM15208"));
  expect(ventana.close).toHaveBeenCalledTimes(1);
  expect(ventana.document.write).toHaveBeenCalledTimes(1);
});
