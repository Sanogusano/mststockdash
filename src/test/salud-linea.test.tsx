import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import SaludLineaPage, { esLineaVisible, ordenarLineas, resolverOrdenLinea } from "@/pages/SaludLinea";

const h = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), csv: vi.fn() }));

vi.mock("@/hooks/useSoloLectura", () => ({ useSoloLectura: () => false }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: h.rpc, from: h.from } }));
vi.mock("@/lib/csv-export", () => ({ exportToCSV: h.csv }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({
  SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SidebarTrigger: () => null,
}));
vi.mock("@/components/dashboard/TimeFilter", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/dashboard/TimeFilter")>();
  return { ...actual, TimeFilter: () => null };
});
vi.mock("@/components/dashboard/LineaDetailDrawer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/components/dashboard/LineaDetailDrawer")>();
  return { ...actual, LineaDetailDrawer: () => null };
});
vi.mock("@/components/dashboard/LoadingState", () => ({
  LoadingState: () => <div>Cargando</div>,
  EmptyState: ({ message }: { message: string }) => <div>{message}</div>,
}));
vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipContent: () => null,
  TooltipProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
// Un select nativo permite probar el cambio de orden sin depender del portal de Radix.
vi.mock("@/components/ui/select", () => ({
  Select: ({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: React.ReactNode }) => (
    <select value={value} onChange={(event) => onValueChange(event.target.value)}>{children}</select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectItem: ({ children, value }: { children: React.ReactNode; value: string }) => <option value={value}>{children}</option>,
}));

function fila(linea: string | null, und_vendidas: number | null, stock_total: number | null, pct_uds_en_ventana: number | null) {
  return {
    linea,
    und_vendidas,
    venta_neta: linea === "T-SHIRT" ? 10000000 : linea === "HOODIE" ? 2000000 : null,
    costo_inventario: linea === "T-SHIRT" ? 1000000 : linea === "HOODIE" ? 5000000 : null,
    venta_neta_con_costo: linea === "T-SHIRT" ? 10000000 : 0,
    costo_venta: linea === "T-SHIRT" ? 4000000 : 0,
    stock_total,
    pct_uds_en_ventana,
    productos: 1,
    productos_activos: 1,
    cobertura_tallas_pct: null,
    distribucion_wos: null,
    distribucion_antiguedad: null,
    distribuido: 0,
    dist_tiendas: 0,
    dist_online: 0,
    dist_standby: 0,
    dist_mayoristas: 0,
    dias_en_venta: 30,
    semanas_en_venta: 4,
    ritmo_semanal: 1,
    ritmo_pdv: 1,
    ritmo_tienda: 1,
    ritmo_online: 1,
    rdv_indice: 100,
    rdv_estado: "BUENO",
    und_vendidas_vida: und_vendidas ?? 0,
    und_full_price: und_vendidas ?? 0,
    und_rebajas: 0,
    und_promo: 0,
    stock_tiendas: stock_total ?? 0,
    stock_digital: 0,
    stock_standby: 0,
    bod_principal: 0,
    bod_reserva: 0,
    bod_tiendas: 0,
    bod_exportaciones: 0,
    clasificacion: "Ganador",
    st_120d: 50,
    sell_through_pct: 50,
    base_st: null,
    wos: 10,
    wos_total: 10,
    estado_salud: "EN VENTANA",
  };
}

const DATOS = [
  fila("T-SHIRT", 100, 500, 40),
  fila("HOODIE", 100, 800, 80),
  fila("CAP", 50, 100, null),
  fila("MUESTRAS", 999, 999, 99),
  fila("OTHER", 999, 999, 99),
  fila("BOLSA", 999, 999, 99),
  fila("INSUMOS", 999, 999, 99),
  fila("", 999, 999, 99),
  fila(null, 999, 999, 99),
  fila("SIN MOVIMIENTO", 0, 0, 0),
];

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="url">{location.search}</output>;
}

async function montar(ruta = "/lineas") {
  h.rpc.mockResolvedValue({ data: DATOS, error: null });
  h.from.mockImplementation(() => {
    const builder: Record<string, unknown> = {};
    builder.select = () => builder;
    builder.eq = () => builder;
    builder.order = async () => ({ data: [], error: null });
    return builder;
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const view = render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[ruta]}>
        <LocationProbe />
        <SaludLineaPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await screen.findByRole("button", { name: /T-SHIRT/ });
  return view;
}

function lineasTabla(container: HTMLElement) {
  return [...container.querySelectorAll("tbody tr")].map((row) => row.querySelector("td p")?.textContent);
}

function grupoLineas(container: HTMLElement) {
  return container.querySelector('[role="group"][aria-label="Filtrar por línea"]') as HTMLElement;
}

function selectorOrden(container: HTMLElement) {
  return [...container.querySelectorAll("select")].find((select) =>
    [...select.querySelectorAll("option")].some((option) => option.value === "ventana"),
  ) as HTMLSelectElement;
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Salud por Línea — orden y depuración", () => {
  it("ordena por venta, inventario o ventana con desempates y nulos al final", () => {
    const lineas = [
      { linea: "B", und_vendidas: 10, stock_total: 20, pct_uds_en_ventana: 50 },
      { linea: "A", und_vendidas: 10, stock_total: 20, pct_uds_en_ventana: 50 },
      { linea: "C", und_vendidas: 10, stock_total: 30, pct_uds_en_ventana: 50 },
      { linea: "N", und_vendidas: null, stock_total: null, pct_uds_en_ventana: null },
    ];
    expect(ordenarLineas(lineas, "venta").map((r) => r.linea)).toEqual(["C", "A", "B", "N"]);
    expect(ordenarLineas(lineas, "inventario").map((r) => r.linea)).toEqual(["C", "A", "B", "N"]);
    expect(ordenarLineas(lineas, "ventana").map((r) => r.linea)).toEqual(["C", "A", "B", "N"]);
    expect(ordenarLineas([
      { linea: "Más venta", und_vendidas: 20, stock_total: 1, pct_uds_en_ventana: 80 },
      { linea: "Más stock", und_vendidas: 10, stock_total: 99, pct_uds_en_ventana: 80 },
    ], "ventana").map((r) => r.linea)).toEqual(["Más venta", "Más stock"]);
  });

  it("resuelve el orden de la URL y excluye nombres y líneas sin movimiento", () => {
    expect(resolverOrdenLinea(null)).toBe("venta");
    expect(resolverOrdenLinea("inventario")).toBe("inventario");
    expect(resolverOrdenLinea("ventana")).toBe("ventana");
    expect(resolverOrdenLinea("otro")).toBe("venta");
    for (const linea of ["MUESTRAS", "OTHER", "BOLSA", "INSUMOS", "", "   "]) {
      expect(esLineaVisible({ linea, und_vendidas: 10, stock_total: 10 })).toBe(false);
    }
    expect(esLineaVisible({ linea: "SIN MOVIMIENTO", und_vendidas: 0, stock_total: 0 })).toBe(false);
    expect(esLineaVisible({ linea: "CON STOCK", und_vendidas: 0, stock_total: 10 })).toBe(true);
    expect(esLineaVisible({ linea: "CON VENTA", und_vendidas: 10, stock_total: 0 })).toBe(true);
    expect(esLineaVisible({ linea: "SIN DATOS", und_vendidas: null, stock_total: null })).toBe(true);
  });

  it("muestra los chips en el orden de venta y omite las líneas depuradas", async () => {
    const { container } = await montar();
    expect(lineasTabla(container)).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
    const chips = [...grupoLineas(container).querySelectorAll("button")].map((button) => button.textContent);
    expect(chips[0]).toBe("Todas");
    expect(chips.slice(1).map((texto) => texto?.split(" ·")[0])).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
    expect(container.textContent).not.toContain("MUESTRAS");
    expect(container.textContent).not.toContain("SIN MOVIMIENTO");
    expect(chips[1]).toContain("100 und");
    expect(chips[1]).not.toContain("800 inv");
  });

  it("guarda el orden en la URL y los chips muestran la métrica elegida", async () => {
    const { container } = await montar();
    fireEvent.change(selectorOrden(container), { target: { value: "inventario" } });
    await waitFor(() => expect(screen.getByTestId("url")).toHaveTextContent("orden=inventario"));
    expect(lineasTabla(container)).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
    expect(grupoLineas(container).textContent).toContain("500 inv");
    expect(grupoLineas(container).textContent).not.toContain("100 und");
  });

  it("filtra con un chip, lo deshace con otro clic y exporta el orden visible", async () => {
    const { container } = await montar("/lineas?orden=inventario");
    const chip = [...grupoLineas(container).querySelectorAll("button")].find((button) => button.textContent?.startsWith("T-SHIRT"))!;
    fireEvent.click(chip);
    expect(lineasTabla(container)).toEqual(["T-SHIRT"]);
    fireEvent.click(chip);
    expect(lineasTabla(container)).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
    fireEvent.click(screen.getByRole("button", { name: "CSV" }));
    expect(h.csv).toHaveBeenCalledTimes(1);
    expect(h.csv.mock.calls[0][0].map((r: Record<string, unknown>) => r["Línea"])).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
  });
  it("ordena las métricas monetarias con nulos al final y desempates", () => {
    const rows = [
      { ...fila("B", 10, 5, 0), venta_neta: 20, costo_inventario: 30 },
      { ...fila("A", 10, 5, 0), venta_neta: 20, costo_inventario: 30 },
      { ...fila("C", 20, 2, 0), venta_neta: 20, costo_inventario: 30 },
      { ...fila("N", 99, 99, 0), venta_neta: null, costo_inventario: null },
    ];
    for (const orden of ["venta_neta", "costo_inventario"] as const) {
      expect(ordenarLineas(rows, orden).map((r) => r.linea)).toEqual(["C", "A", "B", "N"]);
      expect(resolverOrdenLinea(orden)).toBe(orden);
    }
  });

  it("sincroniza tabla, chips, URL y exportación con los nuevos órdenes y columnas", async () => {
    const { container } = await montar("/lineas?orden=venta_neta");
    expect(lineasTabla(container)).toEqual(["T-SHIRT", "HOODIE", "CAP"]);
    expect(grupoLineas(container).textContent).toContain("$10,0M");
    const tr = container.querySelector("tbody tr")!;
    expect(tr.textContent).toContain("60,0%");
    expect(tr.querySelector("td.text-success")).not.toBeNull();
    const headers = [...container.querySelectorAll("th")].map((th) => th.textContent);
    expect(headers.slice(3, 6)).toEqual(["Venta neta", "Margen %ⓘ", "Inventario al costoⓘ"]);
    fireEvent.change(selectorOrden(container), { target: { value: "costo_inventario" } });
    await waitFor(() => expect(screen.getByTestId("url")).toHaveTextContent("orden=costo_inventario"));
    expect(lineasTabla(container)).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
    expect(grupoLineas(container).textContent).toContain("$5,0M");
    fireEvent.click(screen.getByRole("button", { name: "CSV" }));
    const exported = h.csv.mock.calls[0][0];
    expect(exported.map((r: Record<string, unknown>) => r["Línea"])).toEqual(["HOODIE", "T-SHIRT", "CAP"]);
    expect(exported[1]).toMatchObject({ "Venta neta": 10000000, "Margen %": 60, "Inventario al costo": 1000000 });
    expect(exported[0]["Margen %"]).toBe("–");
  });

});
