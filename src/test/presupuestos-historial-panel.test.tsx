import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PresupuestosHistorial } from "@/components/dashboard/PresupuestosHistorial";

const mocks = vi.hoisted(() => ({ from: vi.fn(), select: vi.fn(), order: vi.fn() }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: mocks.from },
}));

const filas = [
  {
    id: 3, accion: "eliminar", tipo: "tienda", nombre_identificador: "Tienda Norte",
    anio: 2026, mes: 12, monto_anterior: 200, monto_nuevo: null,
    motivo: "Cierre de tienda", cambiado_por_email: null, cambiado_en: "2026-12-18T20:00:00Z",
  },
  {
    id: 2, accion: "crear", tipo: "canal", nombre_identificador: "Canal Online",
    anio: 2026, mes: 12, monto_anterior: null, monto_nuevo: 100,
    motivo: "Nueva meta", cambiado_por_email: "admin@empresa.co", cambiado_en: "2026-12-18T19:00:00Z",
  },
  {
    id: 1, accion: "modificar", tipo: "tienda", nombre_identificador: "Tienda Centro",
    anio: 2026, mes: 12, monto_anterior: 100, monto_nuevo: 150,
    motivo: "Ajuste de zona", cambiado_por_email: "gerencia@empresa.co", cambiado_en: "2026-12-18T18:00:00Z",
  },
];

function montar(ruta = "/presupuestos?historial_anio=2026&historial_mes=12&historial_tipo=todos") {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[ruta]}><PresupuestosHistorial /></MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  mocks.from.mockReturnValue({ select: mocks.select });
  mocks.select.mockReturnValue({ order: mocks.order });
  mocks.order.mockResolvedValue({ data: filas, error: null });
});

describe("panel de historial de presupuestos", () => {
  it("consulta directamente la tabla ordenada por fecha descendente y muestra el resumen", async () => {
    montar();
    expect(await screen.findByText("Tienda Norte")).toBeTruthy();
    expect(mocks.from).toHaveBeenCalledWith("presupuestos_historial");
    expect(mocks.select).toHaveBeenCalledWith(expect.stringContaining("cambiado_por_email"));
    expect(mocks.order).toHaveBeenCalledWith("cambiado_en", { ascending: false });
    expect(screen.getByText("Cambios en Diciembre 2026").parentElement?.textContent).toContain("3");
    expect(screen.getByText("Diferencia neta de Diciembre 2026").parentElement?.textContent).toContain("-$ 50");
    expect(screen.getByText("Sistema")).toBeTruthy();
    expect(screen.getByText("Cierre de tienda")).toBeTruthy();
  });

  it("aplica el filtro de tipo al detalle y al resumen", async () => {
    montar("/presupuestos?historial_anio=2026&historial_mes=12&historial_tipo=canal");
    expect(await screen.findByText("Canal Online")).toBeTruthy();
    expect(screen.queryByText("Tienda Norte")).toBeNull();
    expect(screen.queryByText("Tienda Centro")).toBeNull();
    expect(screen.getByText("Cambios en Diciembre 2026").parentElement?.textContent).toContain("1");
    expect(screen.getByText("Diferencia neta de Diciembre 2026").parentElement?.textContent).toContain("+$ 100");
  });
});
