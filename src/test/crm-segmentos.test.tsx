import React from "react";
import { cleanup, fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as XLSX from "xlsx";
import { colorSegmento, fechaCrm, historialPorMes, parametrosClientesSegmento, porcentajeSegmento, SEGMENTOS, type TableroSegmentos } from "@/lib/crm-segmentos";
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: mocks.rpc } }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("xlsx", async (original) => ({ ...await original<typeof import("xlsx")>(), writeFile: vi.fn() }));
vi.mock("recharts", async (original) => ({ ...await original<typeof import("recharts")>(), ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
import CrmSegmentosPage from "@/pages/CrmSegmentos";
import { RequireRole } from "@/components/RequireRole";
const role = vi.hoisted(() => ({ value: "admin" }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: role.value, isAdmin: role.value === "admin", loading: false }) }));
const tablero: TableroSegmentos = { mes: "2026-12-01", calculado_en: "2026-12-29T20:00:00Z", segmentos: SEGMENTOS.map((s, i) => ({ segmento: s, clientes: (i + 1) * 10, valor_12m: 12000000, suscritos: 5, en_shopify: 7, omnicanal: 2, nuevos: 1, para_revisar: i === 0 ? 3 : 0 })), movimientos: [{ desde: "Leales", hacia: "Campeones", clientes: 2 }, { desde: "Prometedores", hacia: "Leales", clientes: 9 }], historial: [] };
const cliente = { cliente_key: "c1", nombre: "Ana Prueba", email: "ana@example.test", celular: "570000000000", segmento: "Campeones", segmento_anterior: "Leales", cambio_en: "2026-12-01", ciclo: "recurrente", canal: "omnicanal", valor_12m: 12000000, valor_total: 15000000, compras_total: 6, primera_compra: "2025-01-01", ultima_compra: "2026-12-01", dias_sin_compra: 28, acepta_email: true, revisar: true, shopify_customer_id: "00123" };
function pintar(ruta = "/crm/segmentos") { return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={[ruta]}><CrmSegmentosPage /></MemoryRouter></QueryClientProvider>); }
beforeEach(() => { vi.clearAllMocks(); role.value = "admin"; mocks.rpc.mockImplementation(async (fn) => ({ data: fn === "crm_tablero_segmentos" ? tablero : { total: 201, clientes: [cliente] }, error: null })); });
afterEach(cleanup);
describe("reglas de CRM Segmentos", () => {
  it("envía 100 clientes por página y filtros exactos", () => { expect(parametrosClientesSegmento("Campeones", false, "nuevo", " Ana ", 2)).toEqual({ p_segmento: "Campeones", p_ciclo: "nuevo", p_revisar: null, p_buscar: "Ana", p_limite: 100, p_offset: 100 }); expect(parametrosClientesSegmento(null, true, null, "", 1).p_revisar).toBe(true); });
  it("agrupa el historial por mes y segmento sin duplicar conteos", () => { expect(historialPorMes([{ mes: "2026-12-01", segmento: "Campeones", clientes: 3 }, { mes: "2026-11-01", segmento: "Leales", clientes: 1 }, { mes: "2026-12-01", segmento: "Campeones", clientes: 2 }])).toEqual([{ mes: "2026-11-01", Leales: 1 }, { mes: "2026-12-01", Campeones: 5 }]); });
  it("evita división por cero y mantiene fecha Bogotá y colores", () => { expect(porcentajeSegmento(3, 0)).toBe("0%"); expect(porcentajeSegmento(25, 100)).toBe("25%"); expect(fechaCrm("2026-12-01T02:00:00Z")).toContain("30"); expect(fechaCrm("2026-12-01")).toContain("1"); for (const s of SEGMENTOS) expect(colorSegmento(s)).toMatch(/^#[0-9a-f]{6}$/); });
});
describe("pantalla CRM Segmentos", () => {
  it("muestra siete segmentos sin duplicar celdas, datos, actualización y movimientos ordenados", async () => {
    pintar(); const campeones = await screen.findByRole("button", { name: "Ver segmento Campeones" }); expect(within(campeones).getByText(/10/)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^Ver segmento/ })).toHaveLength(7);
    expect(screen.getAllByRole("button", { name: "Ver segmento En riesgo" })).toHaveLength(1);
    expect(screen.getByText(/Actualizado:/)).toHaveTextContent(/29.*2026.*03:00/);
    expect(screen.getByRole("button", { name: "Ver Clientes para revisar" })).toHaveTextContent("3");
    const rows = screen.getAllByRole("row"); expect(rows[1]).toHaveTextContent("PrometedoresLeales9"); expect(rows[2]).toHaveTextContent("LealesCampeones2");
    expect(mocks.rpc).toHaveBeenCalledWith("crm_tablero_segmentos", {});
  });
  it("abre detalle, pagina y exporta solo la página actual con identificadores de texto", async () => {
    pintar(); fireEvent.click(await screen.findByRole("button", { name: "Ver segmento Campeones" }));
    const panel = await screen.findByRole("dialog"); await within(panel).findByText("Ana Prueba");
    fireEvent.click(within(panel).getByRole("button", { name: "Siguiente" })); await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("crm_clientes_segmento", expect.objectContaining({ p_segmento: "Campeones", p_limite: 100, p_offset: 100 })));
    const exportar = within(panel).getByRole("button", { name: "Exportar página a Excel" }); await waitFor(() => expect(exportar).toBeEnabled()); fireEvent.click(exportar);
    expect(XLSX.writeFile).toHaveBeenCalledOnce(); const [wb, filename] = vi.mocked(XLSX.writeFile).mock.calls[0]; const rows = XLSX.utils.sheet_to_json(wb.Sheets.Clientes); expect(rows).toHaveLength(1); expect(rows[0]).toMatchObject({ Nombre: "Ana Prueba", "Cliente Shopify": "00123", Suscrito: "Sí", Revisar: "Sí" }); expect(filename).toContain("pagina-2.xlsx");
  });
  it("consulta revisión y reinicia la página al buscar", async () => {
    pintar("/crm/segmentos?revisar=true&pagina=2&ciclo=nuevo"); await screen.findByText("Ana Prueba"); expect(mocks.rpc).toHaveBeenCalledWith("crm_clientes_segmento", expect.objectContaining({ p_revisar: true, p_segmento: null, p_ciclo: "nuevo", p_offset: 100 }));
    fireEvent.change(screen.getByRole("textbox", { name: "Buscar cliente" }), { target: { value: "ana" } }); await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("crm_clientes_segmento", expect.objectContaining({ p_buscar: "ana", p_offset: 0 })));
  });
  it("muestra error real del tablero sin datos inventados", async () => { mocks.rpc.mockResolvedValue({ data: { error: "Sin permiso" }, error: null }); pintar(); expect(await screen.findByRole("alert")).toHaveTextContent("Sin permiso"); expect(screen.queryByRole("button", { name: "Ver segmento Campeones" })).not.toBeInTheDocument(); });
  it("muestra lista vacía y deshabilita exportación", async () => { mocks.rpc.mockImplementation(async (fn) => ({ data: fn === "crm_tablero_segmentos" ? tablero : { total: 0, clientes: [] }, error: null })); pintar("/crm/segmentos?segmento=Leales"); await screen.findByText("No hay clientes con estos filtros."); expect(screen.getByRole("button", { name: "Exportar página a Excel" })).toBeDisabled(); });
  it.each(["gerencia", "personal_shopper", "crm_tienda", "calidad", "finanzas"])("bloquea acceso directo a %s", (r) => { role.value = r; render(<RequireRole roles={["admin"]}><h1>CRM privado</h1></RequireRole>); expect(screen.queryByRole("heading", { name: "CRM privado" })).not.toBeInTheDocument(); expect(screen.getByText("No tienes acceso a esta pantalla.")).toBeInTheDocument(); });
});
