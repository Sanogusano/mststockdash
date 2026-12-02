import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DespachadoSinFacturaCard } from "@/components/netsuite/DespachadoSinFacturaCard";

const mocks = vi.hoisted(() => ({
  read: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  writeText: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: { success: mocks.success, error: mocks.error } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({ select: () => ({ order: mocks.read }) }),
  },
}));

const filas = [
  {
    pedido: "#1042",
    creado: "2026-11-30T10:00:00Z",
    so: "SO-889",
    estado_ns: "Pendiente despacho",
    factura: "FV0000123",
    dias: 3,
    unidades: 5,
    skus: "SKU-A",
  },
  {
    pedido: "#1043",
    creado: "2026-12-01T10:00:00Z",
    so: null,
    estado_ns: "Pendiente despacho",
    factura: null,
    dias: 1,
    unidades: 2,
    skus: "SKU-B",
  },
];

const mount = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <DespachadoSinFacturaCard />
    </QueryClientProvider>,
  );

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.read.mockResolvedValue({ data: filas, error: null });
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: mocks.writeText },
    configurable: true,
  });
});

describe("panel despachados sin ejecución de orden", () => {
  it("usa el título y la descripción nuevos", async () => {
    mount();
    expect(
      await screen.findByText("Despachados sin ejecución de orden en NetSuite"),
    ).toBeTruthy();
    expect(
      screen.getByText(/sin ejecución de orden en NetSuite\. La factura no descuenta inventario/),
    ).toBeTruthy();
    expect(screen.getByText(/La conciliación ya las resta en Shopify/)).toBeTruthy();
    expect(screen.queryByText(/sin factura en NetSuite/)).toBeNull();
  });

  it("etiqueta el estado como 'Falta ejecución'", async () => {
    mount();
    await screen.findByText("FV0000123");
    expect(screen.getAllByText("Falta ejecución")).toHaveLength(2);
    expect(screen.queryByText(/Pendiente despacho/)).toBeNull();
  });

  it("muestra la columna Factura y 'Sin factura' en rojo", async () => {
    mount();
    await screen.findByText("FV0000123");
    expect(screen.getByText("Factura")).toBeTruthy();
    const sinFactura = screen.getByText("Sin factura");
    expect(sinFactura.className).toContain("text-destructive");
  });

  it("'Copiar lista' pega pedido, SO y factura separados por tabulación", async () => {
    mount();
    await screen.findByText("FV0000123");
    fireEvent.click(screen.getByRole("button", { name: /Copiar lista/ }));
    await waitFor(() => expect(mocks.writeText).toHaveBeenCalledTimes(1));
    expect(mocks.writeText).toHaveBeenCalledWith(
      "#1042\tSO-889\tFV0000123\n#1043\t\t",
    );
  });
});
