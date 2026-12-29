import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ role: "calidad" }));
const permisos = [
  "dashboards.resumen_ejecutivo", "ecommerce.precios", "config.usuarios", "finanzas.view",
  "comercial.catalogo", "dashboards.salud_producto", "operaciones.reserva_showroom",
].map((module_key) => ({ module_key, action_key: "view", granted: true, source: "role" }));

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({
  session: { user: { id: "u1", email: "calidad@monastery.co", app_metadata: { role: mocks.role } }, access_token: "token" },
  loading: false,
  signOut: vi.fn(),
}) }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: mocks.role === "admin", loading: false }) }));
vi.mock("@/hooks/useUserPermissions", () => ({ useUserPermissions: () => ({ data: permisos, isLoading: false, isPending: false }) }));
vi.mock("@/hooks/useHasPermission", () => ({ useHasPermission: () => true }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: () => ({ select: () => ({ eq: async () => ({ count: 0, error: null }) }) }),
} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { AppSidebar } from "@/components/AppSidebar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SidebarProvider } from "@/components/ui/sidebar";
import { RUTA_CALIDAD, rutaForzadaCalidad } from "@/lib/rol-calidad";

function pintarMenu(ruta = RUTA_CALIDAD) {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[ruta]}><SidebarProvider><AppSidebar /></SidebarProvider></MemoryRouter>
    </QueryClientProvider>,
  );
}

function pintarRuta(role: string) {
  mocks.role = role;
  return render(
    <MemoryRouter initialEntries={["/configuracion/netsuite-upload"]}>
      <Routes>
        <Route path="/configuracion/netsuite-upload" element={<ProtectedRoute><p>Otro módulo</p></ProtectedRoute>} />
        <Route path={RUTA_CALIDAD} element={<ProtectedRoute><h1>Cambios permitidos</h1></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mocks.role = "calidad";
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("acceso del rol Calidad", () => {
  it("solo permite Cambios y Garantías y no cambia las rutas de otros roles", () => {
    for (const ruta of ["/", "/ecommerce/recibir-paquetes", "/ecommerce/precios", "/configuracion/netsuite-upload", "/ruta-inexistente"]) {
      expect(rutaForzadaCalidad("calidad", ruta)).toBe(RUTA_CALIDAD);
    }
    expect(rutaForzadaCalidad("calidad", RUTA_CALIDAD)).toBeNull();
    expect(rutaForzadaCalidad("calidad", `${RUTA_CALIDAD}/`)).toBeNull();
    for (const role of ["admin", "finanzas", "personal_shopper", "operaciones", undefined]) {
      expect(rutaForzadaCalidad(role, "/configuracion/netsuite-upload")).toBeNull();
    }
  });

  it("redirige a Calidad desde otra ruta y deja pasar a Personal Shopper", async () => {
    pintarRuta("calidad");
    expect(await screen.findByRole("heading", { name: "Cambios permitidos" })).toBeInTheDocument();
    expect(screen.queryByText("Otro módulo")).not.toBeInTheDocument();
    cleanup();
    pintarRuta("personal_shopper");
    expect(await screen.findByText("Otro módulo")).toBeInTheDocument();
  });

  it("el menú de Calidad solo contiene Gestión E-commerce → Cambios y Garantías", () => {
    pintarMenu();
    expect(screen.getByRole("button", { name: "Gestión E-commerce" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cambios y Garantías" })).toHaveAttribute("href", RUTA_CALIDAD);
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual(["Cambios y Garantías"]);
    for (const texto of ["Resumen Ejecutivo", "Recibir paquetes", "Precios Ecommerce", "Reserva Showroom", "Configuración", "Finanzas", "Producto", "Herramientas"]) {
      expect(screen.queryByText(texto)).not.toBeInTheDocument();
    }
  });

  it("Personal Shopper conserva sus entradas de menú", () => {
    mocks.role = "personal_shopper";
    pintarMenu("/ecommerce/recibir-paquetes");
    expect(screen.getByRole("link", { name: "Resumen Ejecutivo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Recibir paquetes" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Cambios y Garantías" })).toBeInTheDocument();
  });
});

it("CRM → Segmentos solo aparece para admin y queda separado de CRM Tiendas", () => {
  mocks.role = "admin";
  pintarMenu("/crm/segmentos");
  expect(screen.getByRole("button", { name: "CRM" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Segmentos" })).toHaveAttribute("href", "/crm/segmentos");
  expect(screen.getByRole("link", { name: "CRM Tiendas" })).toHaveAttribute("href", "/crm-tiendas");
  cleanup();
  for (const role of ["gerencia", "personal_shopper", "crm_tienda", "calidad", "finanzas"]) {
    mocks.role = role;
    pintarMenu("/crm/segmentos");
    expect(screen.queryByRole("button", { name: "CRM" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Segmentos" })).not.toBeInTheDocument();
    cleanup();
  }
});
