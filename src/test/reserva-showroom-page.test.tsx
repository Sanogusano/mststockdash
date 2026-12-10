import React from "react";
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), from: vi.fn(), descargar: vi.fn(), permissions: [] as { module_key: string; action_key: string; granted: boolean }[], admin: false }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke: mocks.invoke }, from: mocks.from } }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ isAdmin: mocks.admin }) }));
vi.mock("@/hooks/useUserPermissions", () => ({ useUserPermissions: () => ({ data: mocks.permissions }) }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));
vi.mock("@/lib/reserva-showroom", async (original) => ({ ...await original<object>(), descargarTraslado: mocks.descargar }));
import ReservaShowroomPage from "@/pages/ecommerce/ReservaShowroom";

let reservas: Record<string, unknown>[];
let faltaEmpleado: boolean;
beforeEach(() => {
  mocks.permissions = ["view", "create", "delete", "approve"].map((action_key) => ({ module_key: "operaciones.reserva_showroom", action_key, granted: true }));
  mocks.admin = false;
  faltaEmpleado = false;
  reservas = [{ id: 7, sku: "001", producto: "Camisa", cantidad: 2, estado: "reservada", nota: "Para Ana", empleado_ns_id: null }];
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  Element.prototype.scrollIntoView = vi.fn();
  mocks.from.mockImplementation((table: string) => {
    const b = { select: () => b, eq: () => b, order: () => Promise.resolve({ data: table === "reserva_showroom" ? reservas : [{ id: 3, external_id: "E1" }], error: null }) };
    return b;
  });
  mocks.invoke.mockImplementation(async (_name: string, { body }: { body: Record<string, unknown> }) => {
    if (body.accion === "empleados") return { data: { ok: true, empleados: [{ id: 12, nombre: "Ana Pérez", departamento: "Ventas" }, { id: 13, nombre: "Luis", departamento: "Logística" }] } };
    if (body.accion === "buscar") return { data: { ok: true, variantes: [{ sku: "001", producto: "Camisa", talla: "M", disponible: 3 }] } };
    if (body.accion === "asignar_empleado") { reservas = reservas.map((r) => ({ ...r, empleado_ns_id: body.empleado_id, empleado_nombre: "Ana Pérez", empleado_departamento: "Ventas" })); return { data: { ok: true } }; }
    if (body.accion === "generar" && faltaEmpleado) return { data: { ok: false, sin_empleado: [{ id: 7, sku: "001", cantidad: 2 }] } };
    if (body.accion === "generar" || body.accion === "archivo") return { data: { ok: true, filas: [{ Articulo: "001", Cantidad: 2 }], entregas: [{ empleado_nombre: "Ana Pérez", cantidad: 2 }], external_id: "E1" } };
    return { data: { ok: true } };
  });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(<QueryClientProvider client={client}><ReservaShowroomPage /></QueryClientProvider>);
}
async function buscar() {
  fireEvent.change(screen.getByPlaceholderText("Nombre, referencia o SKU (mínimo 3 caracteres)"), { target: { value: "Camisa" } });
  fireEvent.click(screen.getByRole("button", { name: /^Buscar$/ }));
  await screen.findByRole("button", { name: /^Reservar$/ });
}
async function seleccionar() {
  fireEvent.click(screen.getByRole("combobox", { name: "Empleado" }));
  fireEvent.change(screen.getByPlaceholderText("Buscar empleado o departamento"), { target: { value: "Ventas" } });
  fireEvent.click(await screen.findByRole("option", { name: /Ana Pérez/ }));
}

it("reservar con empleado envía su id con cantidad y nota", async () => {
  mount(); await buscar();
  expect(screen.getByRole("button", { name: /^Reservar$/ })).toBeDisabled();
  await seleccionar();
  expect(screen.queryByText("Si no hay empleado, escribe para quién es")).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole("spinbutton", { name: "Cantidad" }), { target: { value: "2" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Nota" }), { target: { value: "Entrega" } });
  fireEvent.click(screen.getByRole("button", { name: /^Reservar$/ }));
  await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("reserva-showroom", { body: { accion: "reservar", sku: "001", cantidad: 2, nota: "Entrega", empleado_id: 12 } }));
});

it("sin empleado ni nota no se puede reservar y pide para quién es", async () => {
  mount(); await buscar();
  expect(screen.getByText("Si no hay empleado, escribe para quién es")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /^Reservar$/ })).toBeDisabled();
  fireEvent.change(screen.getByRole("spinbutton", { name: "Cantidad" }), { target: { value: "2" } });
  expect(screen.getByRole("button", { name: /^Reservar$/ })).toBeDisabled();
});

it("reservar sin empleado exige nota y la envía con empleado_id nulo", async () => {
  mount(); await buscar();
  const nota = screen.getByRole("textbox", { name: "Nota" });
  expect(nota).toHaveAttribute("aria-required", "true");
  fireEvent.change(screen.getByRole("spinbutton", { name: "Cantidad" }), { target: { value: "2" } });
  fireEvent.change(nota, { target: { value: " Para Ana " } });
  expect(screen.getByRole("button", { name: /^Reservar$/ })).toBeEnabled();
  fireEvent.click(screen.getByRole("button", { name: /^Reservar$/ }));
  await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("reserva-showroom", { body: { accion: "reservar", sku: "001", cantidad: 2, nota: "Para Ana", empleado_id: null } }));
});

it("sin empleado muestra la nota en la columna Empleado en gris", async () => {
  mount();
  const celdas = await screen.findAllByRole("cell", { name: "Para Ana" });
  expect(celdas[0].querySelector("span")).toHaveClass("text-muted-foreground");
  expect(celdas[1].querySelector("span")).toBeNull();
  expect(screen.getByRole("button", { name: "Asignar empleado" })).toBeEnabled();
});

it("asigna empleado a reserva pendiente y lee de nuevo nombre y departamento", async () => {
  mount();
  fireEvent.click(await screen.findByRole("button", { name: "Asignar empleado" }));
  expect(screen.getByRole("button", { name: "Guardar" })).toBeDisabled();
  await seleccionar();
  fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
  await waitFor(() => expect(mocks.invoke).toHaveBeenCalledWith("reserva-showroom", { body: { accion: "asignar_empleado", id: 7, empleado_id: 12 } }));
  expect(await screen.findByRole("cell", { name: "Ana Pérez" })).toBeInTheDocument();
  expect(screen.getByRole("cell", { name: "Ventas" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Asignar empleado" })).not.toBeInTheDocument();
});

it("view no habilita create, delete ni approve", async () => {
  mocks.permissions = mocks.permissions.filter((p) => p.action_key === "view");
  mount(); await buscar();
  for (const name of ["Reservar", "Liberar", "Generar traslado", "Asignar empleado"]) expect(screen.getByRole("button", { name: new RegExp(`^${name}$`) })).toBeDisabled();
});

it("admin habilita acciones sin permisos individuales", async () => {
  mocks.admin = true; mocks.permissions = [];
  mount();
  expect(await screen.findByRole("button", { name: /^Liberar$/ })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Generar traslado" })).toBeEnabled();
});

it("generar sin_empleado muestra las reservas y no descarga", async () => {
  faltaEmpleado = true; mount();
  await waitFor(() => expect(screen.getByRole("button", { name: "Generar traslado" })).toBeEnabled());
  fireEvent.click(screen.getByRole("button", { name: "Generar traslado" }));
  fireEvent.click(screen.getByRole("button", { name: /^Generar$/ }));
  await waitFor(() => expect(screen.getAllByRole("button", { name: "Asignar empleado" })).toHaveLength(2));
  expect(mocks.descargar).not.toHaveBeenCalled();
});

it("generar y descargar pasan entregas al mismo exportador", async () => {
  mount();
  await waitFor(() => expect(screen.getByRole("button", { name: "Generar traslado" })).toBeEnabled());
  fireEvent.click(screen.getByRole("button", { name: "Generar traslado" }));
  fireEvent.click(screen.getByRole("button", { name: /^Generar$/ }));
  await waitFor(() => expect(mocks.descargar).toHaveBeenCalledWith([{ Articulo: "001", Cantidad: 2 }], "E1", [{ empleado_nombre: "Ana Pérez", cantidad: 2 }]));
  mocks.descargar.mockClear();
  fireEvent.click(screen.getByRole("button", { name: "Descargar archivo" }));
  await waitFor(() => expect(mocks.descargar).toHaveBeenCalledWith([{ Articulo: "001", Cantidad: 2 }], "E1", [{ empleado_nombre: "Ana Pérez", cantidad: 2 }]));
});