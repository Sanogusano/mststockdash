import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Permiso = { module_key: string; action_key: string; granted: boolean; source: string };
const estado = vi.hoisted(() => ({ role: "producto" as string | undefined, permisos: [] as Permiso[], rpc: vi.fn() }));

vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: estado.role, isAdmin: estado.role === "admin", loading: false }) }));
vi.mock("@/hooks/useUserPermissions", () => ({ useUserPermissions: () => ({ data: estado.permisos, isPending: false, isLoading: false }) }));
vi.mock("@/hooks/useUserScope", () => ({ useUserScope: () => ({ scope: null, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => {
  // Consulta encadenable que resuelve vacío: basta para las secciones que no se revisan aquí.
  const cadena = (): unknown => new Proxy(() => undefined, {
    get: (_t, prop) => (prop === "then" ? (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok) : () => cadena()),
  });
  return { supabase: { rpc: estado.rpc, from: () => cadena() } };
});

import { RequirePermission } from "@/components/RequirePermission";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ExecutiveDashboard } from "@/components/dashboard/ExecutiveDashboard";
import { rutaForzada, rutaInicial } from "@/lib/crm-tiendas";
import { MODULO_RESUMEN, MODULO_RESUMEN_TOPS, categoriasLimpias, esSoloLectura, puedeVerResumen, soloTops } from "@/lib/rol-producto";

const permiso = (module_key: string): Permiso => ({ module_key, action_key: "view", granted: true, source: "role" });
const TOPS = [permiso(MODULO_RESUMEN_TOPS)];
const COMPLETO = [permiso(MODULO_RESUMEN)];

const producto = (nombre: string) => ({ foto: null, producto: nombre, sku: "S1", categoria: "CAMISAS", clasificacion: "Full Price", und_total: 12, venta_neta: 1200000, stock_venta_directa: 30, coleccion: "FW26" });

const montar = (ui: React.ReactElement, ruta = "/") => render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[ruta]}><TooltipProvider>{ui}</TooltipProvider></MemoryRouter>
  </QueryClientProvider>,
);

beforeEach(() => {
  cleanup();
  estado.role = "producto";
  estado.permisos = TOPS;
  estado.rpc.mockReset();
  estado.rpc.mockImplementation((fn: string, params: { p_orden?: string }) => {
    const data = fn === "categorias_disponibles" ? [{ categoria_padre: "CAMISAS", tiene_venta: true }]
      : fn === "reporte_top_productos_global" ? [producto(params.p_orden === "TOP" ? "CAMISA LINO" : "PANTALON PANA")]
      : [];
    return Promise.resolve({ data, error: null });
  });
});

describe("permisos del Resumen Ejecutivo", () => {
  it("solo ve los tops quien tiene resumen_tops sin resumen_ejecutivo", () => {
    expect(soloTops(TOPS)).toBe(true);
    expect(soloTops(COMPLETO)).toBe(false);
    expect(soloTops([...TOPS, ...COMPLETO])).toBe(false);
    expect(soloTops(TOPS, true)).toBe(false);
    expect(soloTops([])).toBe(false);
    expect(soloTops([{ ...permiso(MODULO_RESUMEN_TOPS), granted: false }])).toBe(false);
  });

  it("cualquiera de los dos permisos abre el resumen", () => {
    expect(puedeVerResumen(TOPS)).toBe(true);
    expect(puedeVerResumen(COMPLETO)).toBe(true);
    expect(puedeVerResumen([permiso("dashboards.presupuestos")])).toBe(false);
    expect(puedeVerResumen([], true)).toBe(true);
  });

  it("el rol producto es de solo lectura y entra por el inicio", () => {
    expect(esSoloLectura("producto")).toBe(true);
    for (const rol of ["admin", "gerencia", "finanzas", "crm_tienda", "personal_shopper", undefined]) expect(esSoloLectura(rol)).toBe(false);
    expect(rutaInicial("producto")).toBe("/");
    expect(rutaForzada("producto", "/")).toBeNull();
  });

  it("arma la lista de categorías sin repetidos ni categorías sin venta", () => {
    expect(categoriasLimpias([
      { categoria_padre: "PANTALONES", tiene_venta: true }, { categoria_padre: " CAMISAS ", tiene_venta: true },
      { categoria_padre: "CAMISAS", tiene_venta: true }, { categoria_padre: "BOLSOS", tiene_venta: false }, { categoria_padre: null, tiene_venta: true },
    ])).toEqual(["CAMISAS", "PANTALONES"]);
  });
});

describe("acceso a la ruta del resumen", () => {
  const ruta = () => montar(
    <Routes>
      <Route path="/" element={<p>inicio</p>} />
      <Route path="/resumen" element={<RequirePermission module={MODULO_RESUMEN} anyOf={[MODULO_RESUMEN_TOPS]} action="view"><p>resumen</p></RequirePermission>} />
    </Routes>, "/resumen");

  it.each([["resumen_tops", TOPS], ["resumen_ejecutivo", COMPLETO]])("entra con %s", (_n, permisos) => {
    estado.permisos = permisos;
    ruta();
    expect(screen.getByText("resumen")).toBeInTheDocument();
  });

  it("no entra sin ninguno de los dos", () => {
    estado.permisos = [permiso("dashboards.presupuestos")];
    ruta();
    expect(screen.queryByText("resumen")).not.toBeInTheDocument();
    expect(screen.getByText("inicio")).toBeInTheDocument();
  });
});

describe("Resumen Ejecutivo con solo el permiso de tops", () => {
  it("muestra solo las tres secciones de tops, con sus filtros y sin descargas", async () => {
    montar(<ExecutiveDashboard days={30} />);
    expect(await screen.findByRole("heading", { name: "Top 20 — Más Vendidos" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Bottom 20 — Menor Rotación (con stock)" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Top 5 Menor Rotación" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Canal" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Categoría" })).toBeInTheDocument();

    for (const oculto of ["Venta Directa", "Zona", "Mayoristas"]) expect(screen.queryByRole("tab", { name: oculto })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Top 5 Más Vendidos" })).not.toBeInTheDocument();
    expect(screen.queryByText("Top Tiendas por Zona")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /CSV|PDF|Excel/ })).not.toBeInTheDocument();

    const llamadas = estado.rpc.mock.calls.map(c => c[0]);
    expect(new Set(llamadas)).toEqual(new Set(["reporte_top_productos_global", "categorias_disponibles"]));
  });

  it("aplica canal y categoría de la dirección a los tres rankings", async () => {
    montar(<ExecutiveDashboard days={30} />, "/?canal=digital&categoria=CAMISAS");
    await screen.findByRole("heading", { name: "Top 5 Menor Rotación" });
    const tops = estado.rpc.mock.calls.filter(c => c[0] === "reporte_top_productos_global").map(c => c[1]);
    expect(tops.map(p => `${p.p_orden}-${p.p_limite}`).sort()).toEqual(["BOTTOM-20", "BOTTOM-5", "TOP-20"]);
    for (const p of tops) expect(p).toMatchObject({ p_canal: "digital", p_categoria: "CAMISAS" });
  });

  it("muestra el error real de la función", async () => {
    estado.rpc.mockImplementation((fn: string) => Promise.resolve(fn === "categorias_disponibles" ? { data: [], error: null } : { data: null, error: { message: "permission denied for function" } }));
    montar(<ExecutiveDashboard days={30} />);
    expect((await screen.findAllByText(/permission denied for function/)).length).toBe(3);
  });

  it("quien tiene resumen_ejecutivo sigue viendo la página completa", async () => {
    estado.role = "gerencia";
    estado.permisos = [...COMPLETO, ...TOPS];
    montar(<ExecutiveDashboard days={30} />);
    for (const tab of ["Venta Directa", "Zona", "Canal", "Mayoristas"]) expect(screen.getByRole("tab", { name: tab })).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Categoría" })).not.toBeInTheDocument();
  });
});
