import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn(), role: "crm_tienda", location: "69531238615", tablas: {} as Record<string, { data: unknown; error: unknown }>, toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("sonner", () => ({ toast: mocks.toast }));
vi.mock("@/integrations/supabase/client", () => {
  const from = (tabla: string) => {
    const q: Record<string, unknown> = {};
    for (const m of ["select", "eq", "limit", "in", "gt", "order", "range"]) q[m] = () => q;
    q.then = (ok: (v: unknown) => unknown) => Promise.resolve(mocks.tablas[tabla] ?? { data: [], error: null }).then(ok);
    return q;
  };
  return { supabase: {
    rpc: mocks.rpc, functions: { invoke: mocks.invoke }, from,
    storage: { from: () => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn/${p}` } }) }) },
  } };
});
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1", app_metadata: { role: mocks.role, location_id: mocks.location } } }, loading: false }) }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: mocks.role === "admin", loading: false }) }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));

import CrmTiendasPage from "@/pages/CrmTiendas";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CompartirEnlaceDialog } from "@/components/catalogo/CompartirEnlaceDialog";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import {
  aperturas7d, celularOculto, conteosRango, cuerpoMensaje, enlaceCatalogo, esDormido, esPiezaDelMes, fechaHoraEnvio, filtrarClientes, iniciales,
  mensajeMotivo, menuTienda, mmss, ordenarClientes, puedeEnviar, rutaForzada, tiendaEnDescuentos, rutaInicial, rutaPieza, segundosRestantes, totalesEnviados, urlWhatsapp, validarArchivoPieza, type ClienteCrm, type EnvioCrm, type Freno,
} from "@/lib/crm-tiendas";

const freno: Freno = { puede: true, espera_seg: 0, enviados_hora: 3, max_hora: 20, enviados_dia: 12, max_dia: 60, tope_dia: false };
const ana: ClienteCrm = { celular: "573001234567", nombre: "Ana Pérez", compras_aqui: 2, ticket: 180000, dias_sin_compra: 200, nivel_bono: "alto", bono_sugerido: 40000, compra_minima: 250000 };
const luz: ClienteCrm = { ...ana, celular: "573119876543", nombre: "Luz Gómez", dias_sin_compra: 70, nivel_bono: "bajo" };

describe("reglas de CRM Tiendas", () => {
  it("el rol crm_tienda solo entra a su CRM y a las pantallas de consulta de su tienda", () => {
    expect(rutaForzada("crm_tienda", "/", "111")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/inventarios", "111")).toBe("/crm-tiendas");
    for (const ruta of ["/crm-tiendas", "/tienda/111", "/ventas-vivo", "/rendimiento-vendedores", "/presupuestos", "/asignacion/111", "/descuentos-tiendas", "/cambiar-clave"]) {
      expect(rutaForzada("crm_tienda", ruta, "111")).toBeNull();
    }
    expect(rutaForzada("admin", "/inventarios")).toBeNull();
  });
  it("la tienda solo abre el detalle y la asignación de su propia tienda", () => {
    expect(rutaForzada("crm_tienda", "/tienda/222", "111")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/asignacion/222", "111")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/asignacion", "111")).toBe("/asignacion/111");
    expect(rutaForzada("crm_tienda", "/tienda/111")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/asignacion")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/tienda/1110", "111")).toBe("/crm-tiendas");
  });
  it("el menú de la tienda trae solo sus siete entradas, con su tienda en las rutas", () => {
    expect(menuTienda("111").map((i) => [i.title, i.url])).toEqual([
      ["CRM Tiendas", "/crm-tiendas"], ["Mi tienda", "/tienda/111"], ["Ventas en Vivo", "/ventas-vivo"],
      ["Vendedores", "/rendimiento-vendedores"], ["Presupuesto", "/presupuestos"],
      ["Inventario asignado", "/asignacion/111"], ["Descuentos", "/descuentos-tiendas"],
    ]);
    expect(menuTienda(null).map((i) => i.title)).not.toContain("Mi tienda");
  });
  it("el nombre de la tienda en descuentos es la parte final del nombre de NetSuite", () => {
    expect(tiendaEnDescuentos("TIENDAS FISICAS : MST OVIEDO MEDELLIN")).toBe("MST OVIEDO MEDELLIN");
    expect(tiendaEnDescuentos(null)).toBe("");
  });
  it("la tienda aterriza en CRM Tiendas al entrar", () => {
    expect(rutaInicial("crm_tienda")).toBe("/crm-tiendas");
    expect(rutaInicial("personal_shopper")).toBe("/");
  });
  it("oculta los 4 dígitos del medio del celular", () => {
    expect(celularOculto("573001234567")).toBe("300 •••• 567");
    expect(celularOculto("3001234567")).toBe("300 •••• 567");
  });
  it("filtra por nivel, rango de días y nombre", () => {
    const f = { nivel: "todos", rango: "todos", q: "" };
    expect(filtrarClientes([ana, luz], { ...f, nivel: "alto" })).toEqual([ana]);
    expect(filtrarClientes([ana, luz], { ...f, rango: "61-90" })).toEqual([luz]);
    expect(filtrarClientes([ana, luz], { ...f, rango: "dormidos" })).toEqual([ana]);
    expect(filtrarClientes([ana, luz], { ...f, q: "perez" })).toEqual([ana]);
  });
  it("los rangos de días no se cruzan y Dormidos es más de 180", () => {
    const con = (dias: number) => ({ ...ana, celular: String(dias), dias_sin_compra: dias });
    const cs = [30, 60, 61, 90, 91, 120, 121, 180, 181, 400].map(con);
    expect(conteosRango(cs, { nivel: "todos", q: "" })).toEqual({ todos: 10, "30-60": 2, "61-90": 2, "91-120": 2, "121-180": 2, dormidos: 2 });
    expect(esDormido(con(180))).toBe(false);
    expect(esDormido(con(181))).toBe(true);
    // El conteo respeta el nivel y la búsqueda activos.
    expect(conteosRango([ana, luz], { nivel: "bajo", q: "" })).toMatchObject({ todos: 1, "61-90": 1, dormidos: 0 });
  });
  it("ordena por prioridad, días sin comprar o ticket", () => {
    const caro = { ...luz, celular: "1", ticket: 900000, dias_sin_compra: 40 };
    expect(ordenarClientes([luz, ana, caro], "prioridad")).toEqual([luz, ana, caro]);
    expect(ordenarClientes([luz, ana, caro], "dias")).toEqual([ana, luz, caro]);
    expect(ordenarClientes([luz, ana, caro], "ticket")[0]).toBe(caro);
  });
  it("calcula el % que abrió el catálogo en los últimos 7 días", () => {
    const ahora = new Date("2026-12-18T20:00:00Z").getTime();
    const e = (enviado_en: string, abrio: boolean) => ({ enviado_en, abrio }) as EnvioCrm;
    expect(aperturas7d([e("2026-12-18T10:00:00Z", true), e("2026-12-12T10:00:00Z", false), e("2026-12-10T10:00:00Z", true)], ahora))
      .toEqual({ total: 2, abrieron: 1, pct: 50 });
    expect(aperturas7d([e("2026-12-01T10:00:00Z", true)], ahora)).toEqual({ total: 0, abrieron: 0, pct: null });
  });
  it("arma las iniciales y reconoce las piezas del mes en curso", () => {
    expect(iniciales("Ana Pérez Gómez")).toBe("AP");
    expect(iniciales("luz")).toBe("L");
    expect(iniciales(null)).toBe("?");
    expect(esPiezaDelMes("2026-12-01", new Date("2026-12-18T19:00:00Z"))).toBe(true);
    expect(esPiezaDelMes("2026-11-01", new Date("2026-12-18T19:00:00Z"))).toBe(false);
  });
  it("arma el indicador y la cuenta regresiva del freno", () => {
    expect(mmss(125)).toBe("02:05");
    expect(segundosRestantes(90, 1000, 31000)).toBe(60);
    expect(puedeEnviar(freno, 0)).toBe(true);
    expect(puedeEnviar(freno, 5)).toBe(false);
    expect(puedeEnviar({ ...freno, tope_dia: true }, 0)).toBe(false);
  });
  it("traduce los motivos de rechazo", () => {
    expect(mensajeMotivo("tope_dia")).toBe("Se alcanzó el máximo de hoy");
    expect(mensajeMotivo("cooldown")).toBe("A este cliente ya se le escribió hace poco");
  });
  it("arma el enlace del catálogo, el de WhatsApp y el cuerpo de crm-mensaje", () => {
    expect(enlaceCatalogo("abc1234", "tok12345")).toBe("https://monasterysmart.shop/c/abc1234?r=tok12345");
    expect(urlWhatsapp("+57 300 123-4567", "Hola Ana & cía")).toBe("https://api.whatsapp.com/send?phone=573001234567&text=Hola%20Ana%20%26%20c%C3%ADa");
    const base = { location: "69531238615", celular: ana.celular, bono: "40000", compraMinima: "250000", enlace: "https://x", asesora: " Sara ", pieza: null };
    expect(cuerpoMensaje({ ...base, enfoque: "bono" })).toEqual({
      location_id: "69531238615", celular: ana.celular, enfoque: "bono", bono: 40000, compra_minima: 250000,
      enlace: "https://x", asesora_nombre: "Sara", con_pieza: false, activacion: null,
    });
    expect(cuerpoMensaje({ ...base, enfoque: "novedades" })).toMatchObject({ bono: null, compra_minima: null });
    // La descripción solo viaja con la activación especial.
    expect(cuerpoMensaje({ ...base, enfoque: "especial", instruccion: " Noche de compras " })).toMatchObject({ enfoque: "especial", instruccion: "Noche de compras", bono: null });
    expect(cuerpoMensaje({ ...base, enfoque: "bono", instruccion: "Noche de compras" })).not.toHaveProperty("instruccion");
  });
  it("calcula los totales visibles y presenta la fecha en hora de Bogotá", () => {
    const envios = [
      { abrio: true, pidio: true }, { abrio: false, pidio: false }, { abrio: true, pidio: false },
    ] as EnvioCrm[];
    expect(totalesEnviados(envios)).toEqual({ enviados: 3, abrieron: 2, pidieron: 1, pctAbrio: 67, pctPidio: 33 });
    expect(totalesEnviados([])).toEqual({ enviados: 0, abrieron: 0, pidieron: 0, pctAbrio: 0, pctPidio: 0 });
    expect(fechaHoraEnvio("2026-12-18T19:17:00Z")).toBe("18/12 14:17");
  });
  it("valida tipo y tamaño de la pieza y arma su ruta", () => {
    const MB = 1024 * 1024;
    expect(validarArchivoPieza({ type: "image/webp", size: 5 * MB })).toBeNull();
    expect(validarArchivoPieza({ type: "image/jpeg", size: 5 * MB + 1 })).toBe("La imagen supera 5 MB");
    expect(validarArchivoPieza({ type: "video/mp4", size: 16 * MB })).toBeNull();
    expect(validarArchivoPieza({ type: "video/mp4", size: 16 * MB + 1 })).toBe("El video supera 16 MB");
    expect(validarArchivoPieza({ type: "image/gif", size: 10 })).toMatch(/Formato no permitido/);
    // 1 de enero 03:00 UTC todavía es diciembre en Bogotá.
    expect(rutaPieza(new Date("2027-01-01T03:00:00Z"), "u-1", "image/png")).toBe("2026-12/u-1.png");
  });
});

function montar(ruta = "/crm-tiendas") {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <TooltipProvider>
        <MemoryRouter initialEntries={[ruta]}>
          <Routes>
            <Route path="/crm-tiendas" element={<ProtectedRoute><CrmTiendasPage /></ProtectedRoute>} />
            <Route path="/inventarios" element={<ProtectedRoute><p>Inventario secreto</p></ProtectedRoute>} />
          </Routes>
        </MemoryRouter>
      </TooltipProvider>
    </QueryClientProvider>,
  );
}

describe("página CRM Tiendas", () => {
  let envio: unknown;
  beforeEach(() => {
    mocks.role = "crm_tienda";
    envio = { ok: true, enviar_a: "573001234567", freno: { ...freno, enviados_dia: 13 } };
    mocks.role = "crm_tienda";
    mocks.location = "69531238615";
    mocks.tablas = {
      locations: { data: [{ location_id: "69531238615", name: "Showroom" }], error: null },
      crm_config_tienda: { data: [{ location_id: "69531238615" }], error: null },
    };
    localStorage.clear();
    mocks.rpc.mockReset();
    mocks.invoke.mockReset();
    mocks.toast.success.mockReset();
    mocks.toast.error.mockReset();
    mocks.rpc.mockImplementation(async (fn: string) => {
      if (fn === "crm_segmento") return { data: { clientes: [ana, luz], total: 2 }, error: null };
      if (fn === "crm_freno") return { data: freno, error: null };
      if (fn === "crm_biblioteca") return { data: { activaciones: [], meses: [], piezas: [] }, error: null };
      if (fn === "crm_catalogo_tienda") return { data: { slug: "abc1234" }, error: null };
      if (fn === "catalogo_destinatario_crear") return { data: { token: "tok12345" }, error: null };
      if (fn === "crm_registrar_envio") return { data: envio, error: null };
      if (fn === "crm_enviados") return { data: { envios: [
        { id: 1, enviado_en: "2026-12-18T19:17:00Z", cliente: "Ana Pérez", celular: "300 •••• 567", enfoque: "bono", bono: 40000,
          compra_minima: 250000, asesora: "Sara", activacion: "Bono diciembre", abrio: true, aperturas: 3, pidio: true },
        { id: 2, enviado_en: "2026-12-17T14:05:00Z", cliente: "Luz Gómez", celular: "311 •••• 543", enfoque: "novedades", bono: null,
          compra_minima: null, asesora: null, activacion: null, abrio: false, aperturas: 0, pidio: false },
      ] }, error: null };
      return { data: null, error: { message: `sin mock: ${fn}` } };
    });
    mocks.invoke.mockResolvedValue({ data: { ok: true, mensaje: "Hola Ana, te escribe Sara" }, error: null });
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it("devuelve a crm_tienda a su módulo desde otra ruta", async () => {
    montar("/inventarios");
    expect(await screen.findByRole("heading", { name: "CRM Tiendas · Showroom" })).toBeInTheDocument();
    expect(screen.queryByText("Inventario secreto")).not.toBeInTheDocument();
  });

  it("crm_tienda ve su tienda sin selector, el freno y los celulares ocultos", async () => {
    montar();
    expect(await screen.findByText("Ana Pérez")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "CRM Tiendas · Showroom" })).toBeInTheDocument();
    expect(screen.getByText("Reactiva clientes de la tienda por WhatsApp")).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Tienda" })).not.toBeInTheDocument();
    const resumen = screen.getByLabelText("Resumen de la tienda");
    expect(await within(resumen).findByText("12/60")).toBeInTheDocument();
    expect(within(resumen).getByText("3/20")).toBeInTheDocument();
    expect(within(resumen).getByText("Por contactar").parentElement).toHaveTextContent("2");
    expect(screen.getByText("Mostrando 2 de 2 clientes")).toBeInTheDocument();
    expect(within(tarjeta("Ana Pérez")).getByText("Dormido")).toBeInTheDocument();
    expect(within(tarjeta("Luz Gómez")).queryByText("Dormido")).not.toBeInTheDocument();
    expect(screen.queryByText(/3001234567/)).not.toBeInTheDocument();
    expect(mocks.rpc).toHaveBeenCalledWith("crm_segmento", { p_location: "69531238615", p_limite: 500 });
  });

  it.each([
    ["crm_tienda", false],
    ["personal_shopper", false],
    ["admin", true],
    ["gerencia", true],
    ["marketing_vendedor", true],
  ])("%s: visibilidad de Subir pieza = %s", async (role, visible) => {
    mocks.role = role;
    montar("/crm-tiendas?tab=biblioteca");
    expect(await screen.findByText("Aún no hay piezas con estos filtros")).toBeInTheDocument();
    if (visible) expect(screen.getByRole("button", { name: "Subir pieza" })).toBeInTheDocument();
    else expect(screen.queryByRole("button", { name: "Subir pieza" })).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Subir pieza" })).not.toBeInTheDocument();
  });

  it("marketing_vendedor puede subir piezas, pero no crear activaciones", async () => {
    mocks.role = "marketing_vendedor";
    montar("/crm-tiendas?tab=biblioteca");
    fireEvent.click(await screen.findByRole("button", { name: "Subir pieza" }));
    expect(await screen.findByRole("dialog", { name: "Subir pieza" })).toBeInTheDocument();
    expect(screen.getByLabelText("Archivo")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Nueva activación" })).not.toBeInTheDocument();
  });

  const tarjeta = (nombre: string) => screen.getByText(nombre).closest("li") as HTMLElement;
  async function abrirPanel() {
    montar();
    await screen.findByText("Ana Pérez");
    fireEvent.click(within(tarjeta("Ana Pérez")).getByRole("button", { name: "Preparar mensaje" }));
    fireEvent.change(await screen.findByLabelText("Tu nombre"), { target: { value: "Sara" } });
  }
  async function generar() {
    await abrirPanel();
    fireEvent.click(screen.getByRole("button", { name: "Generar con IA" }));
    expect(await screen.findByTestId("burbuja-whatsapp")).toHaveTextContent("Hola Ana, te escribe Sara");
  }

  it("filtra con los chips de días y de nivel, con su conteo", async () => {
    montar();
    await screen.findByText("Ana Pérez");
    const dias = screen.getByRole("radiogroup", { name: "Días sin comprar" });
    expect(within(dias).getByRole("radio", { name: "Todos (2)" })).toHaveAttribute("aria-checked", "true");
    expect(within(dias).getByRole("radio", { name: "61–90 d (1)" })).toBeInTheDocument();
    fireEvent.click(within(dias).getByRole("radio", { name: "Dormidos +180 d (1)" }));
    expect(screen.queryByText("Luz Gómez")).not.toBeInTheDocument();
    expect(screen.getByText("Mostrando 1 de 2 clientes")).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Nivel de bono" })).getByRole("radio", { name: "Bajo" }));
    expect(screen.getByText("No hay clientes en este filtro")).toBeInTheDocument();
  });

  it("deja editar el mensaje generado y vuelve a la vista previa", async () => {
    await generar();
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Mensaje"), { target: { value: "Hola Ana, soy Sara" } });
    fireEvent.click(screen.getByRole("button", { name: "Ver vista previa" }));
    expect(screen.getByTestId("burbuja-whatsapp")).toHaveTextContent("Hola Ana, soy Sara");
  });

  it("genera el mensaje, registra el envío, deja el enlace real de WhatsApp y quita al cliente", async () => {
    const abrir = vi.spyOn(window, "open");
    await generar();
    expect(localStorage.getItem("crm_tiendas_asesora")).toBe("Sara");
    expect(mocks.invoke).toHaveBeenCalledWith("crm-mensaje", { body: {
      location_id: "69531238615", celular: "573001234567", enfoque: "bono", bono: 40000, compra_minima: 250000,
      enlace: "https://monasterysmart.shop/c/abc1234?r=tok12345", asesora_nombre: "Sara", con_pieza: false, activacion: null,
    } });
    expect(screen.getByRole("button", { name: "Regenerar" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Abrir chat en WhatsApp" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Registrar envío" }));
    const chat = await screen.findByRole("link", { name: "Abrir chat en WhatsApp" });
    expect(chat).toHaveAttribute("href", `https://api.whatsapp.com/send?phone=573001234567&text=${encodeURIComponent("Hola Ana, te escribe Sara")}`);
    expect(chat).toHaveAttribute("target", "_blank");
    expect(chat).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.queryByRole("button", { name: "Registrar envío" })).not.toBeInTheDocument();
    expect(abrir).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith("crm_registrar_envio", {
      p_location: "69531238615", p_celular: "573001234567", p_enfoque: "bono", p_bono: 40000, p_compra_minima: 250000,
      p_mensaje: "Hola Ana, te escribe Sara", p_slug: "abc1234", p_token: "tok12345", p_pieza_id: null,
      p_asesora_nombre: "Sara",
    });
    await waitFor(() => expect(Array.from(document.querySelectorAll("li")).some((li) => li.textContent?.includes("Ana Pérez"))).toBe(false));
    expect(screen.getByRole("link", { name: "Abrir chat en WhatsApp" })).toBeInTheDocument();
    expect(mocks.toast.success).toHaveBeenCalledWith("Mensaje registrado · Ana Pérez");
    expect(screen.getByText("Luz Gómez")).toBeInTheDocument();
    expect(await screen.findByText("13/60")).toBeInTheDocument();
  });

  it("abre el chat al número que devuelve el servidor (enviar_a)", async () => {
    envio = { ok: true, enviar_a: "573205550000", freno };
    await generar();
    fireEvent.click(screen.getByRole("button", { name: "Registrar envío" }));
    expect(await screen.findByRole("link", { name: "Abrir chat en WhatsApp" }))
      .toHaveAttribute("href", `https://api.whatsapp.com/send?phone=573205550000&text=${encodeURIComponent("Hola Ana, te escribe Sara")}`);
  });

  it("el modo prueba no lo ve la tienda", async () => {
    await generar();
    expect(screen.queryByRole("switch", { name: "Modo prueba" })).not.toBeInTheDocument();
  });

  it("en modo prueba el mensaje va al número de prueba, el cliente sigue en la lista y el freno no cambia", async () => {
    mocks.role = "admin";
    envio = { ok: true, prueba: true, enviar_a: "573205550000", freno: { ...freno, enviados_dia: 13 } };
    await generar();
    expect(screen.queryByText("Modo prueba: el mensaje irá a tu número, no al cliente")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Modo prueba" }));
    expect(screen.getByText("Modo prueba: el mensaje irá a tu número, no al cliente")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Registrar envío" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Número de prueba"), { target: { value: "320 555 0000" } });
    expect(localStorage.getItem("crm_tiendas_numero_prueba")).toBe("3205550000");
    fireEvent.click(screen.getByRole("button", { name: "Registrar envío" }));
    expect(await screen.findByRole("link", { name: "Abrir chat en WhatsApp" }))
      .toHaveAttribute("href", `https://api.whatsapp.com/send?phone=573205550000&text=${encodeURIComponent("Hola Ana, te escribe Sara")}`);
    expect(mocks.rpc).toHaveBeenCalledWith("crm_registrar_envio", expect.objectContaining({
      p_celular: "573001234567", p_asesora_nombre: "Sara", p_prueba: true, p_celular_prueba: "3205550000",
    }));
    await new Promise((r) => setTimeout(r, 400));
    expect(Array.from(document.querySelectorAll("li")).some((li) => li.textContent?.includes("Ana Pérez"))).toBe(true);
    expect(screen.getByText("12/60")).toBeInTheDocument();
    expect(screen.queryByText("13/60")).not.toBeInTheDocument();
  });

  it("Enviados marca pruebas y anulados, los saca de los totales y deja anular con confirmación", async () => {
    const base = { enfoque: "bono", bono: null, compra_minima: null, asesora: "Sara", activacion: null, aperturas: 1 };
    mocks.rpc.mockImplementation(async (fn: string) => {
      if (fn === "crm_enviados") return { data: { envios: [
        { ...base, id: 11, enviado_en: "2026-12-18T19:17:00Z", cliente: "Ana Pérez", celular: "300 •••• 567", abrio: false, pidio: false, puede_anular: true },
        { ...base, id: 12, enviado_en: "2026-12-18T19:10:00Z", cliente: "Eva Prueba", celular: "320 •••• 000", abrio: true, pidio: true, es_prueba: true, puede_anular: false },
        { ...base, id: 13, enviado_en: "2026-12-18T19:05:00Z", cliente: "Luz Gómez", celular: "311 •••• 543", abrio: true, pidio: true, anulado: true, anulado_por: "jefe@monastery.co", puede_anular: false },
      ] }, error: null };
      if (fn === "crm_anular_envio") return { data: { ok: true, id: 11 }, error: null };
      if (fn === "crm_segmento") return { data: { clientes: [], total: 0 }, error: null };
      if (fn === "crm_freno") return { data: freno, error: null };
      return { data: null, error: { message: `sin mock: ${fn}` } };
    });
    montar("/crm-tiendas?tab=enviados");
    await screen.findByRole("columnheader", { name: "Acción" });
    const resumen = screen.getByLabelText("Totales del período visible");
    expect(within(resumen).getByText("1")).toBeInTheDocument();
    expect(within(resumen).getAllByText("0%")).toHaveLength(2);
    expect(within(screen.getByText("Eva Prueba").closest("tr")!).getByText("Prueba")).toBeInTheDocument();
    const anulada = screen.getByText("Luz Gómez").closest("tr")!;
    expect(within(anulada).getByText("Anulado")).toBeInTheDocument();
    expect(within(anulada).getByText("por jefe@monastery.co")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Anular" })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Anular" }));
    expect(await screen.findByText("¿El mensaje no se envió? El cliente volverá a la lista y no contará en el límite del día.")).toBeInTheDocument();
    expect(mocks.rpc).not.toHaveBeenCalledWith("crm_anular_envio", expect.anything());
    const antes = mocks.rpc.mock.calls.filter((c) => c[0] === "crm_segmento").length;
    fireEvent.click(screen.getByRole("button", { name: "Sí, anular" }));
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("crm_anular_envio", { p_id: 11 }));
    await waitFor(() => expect(mocks.rpc.mock.calls.filter((c) => c[0] === "crm_segmento").length).toBeGreaterThan(antes));
    expect(mocks.toast.success).toHaveBeenCalledWith("Envío anulado");
  });

  it("si anular falla muestra el error del servidor tal cual", async () => {
    const original = mocks.rpc.getMockImplementation()!;
    mocks.rpc.mockImplementation(async (fn: string, args: unknown) => {
      if (fn === "crm_enviados") return { data: { envios: [{ id: 11, enviado_en: "2026-12-18T19:17:00Z", cliente: "Ana Pérez", celular: "300 •••• 567",
        enfoque: "bono", bono: null, compra_minima: null, asesora: "Sara", activacion: null, abrio: false, aperturas: 0, pidio: false, puede_anular: true }] }, error: null };
      if (fn === "crm_anular_envio") return { data: null, error: { message: "Solo se pueden anular envíos de los últimos 15 minutos. Pide apoyo a gerencia." } };
      return original(fn, args);
    });
    montar("/crm-tiendas?tab=enviados");
    fireEvent.click(await screen.findByRole("button", { name: "Anular" }));
    fireEvent.click(await screen.findByRole("button", { name: "Sí, anular" }));
    await waitFor(() => expect(mocks.toast.error).toHaveBeenCalledWith("Solo se pueden anular envíos de los últimos 15 minutos. Pide apoyo a gerencia."));
  });

  it("lista los envíos con la asesora, las aperturas, los pedidos y sus totales", async () => {
    montar("/crm-tiendas?tab=enviados");
    expect(await screen.findByRole("columnheader", { name: "Abrió catálogo" })).toBeInTheDocument();
    expect(mocks.rpc).toHaveBeenCalledWith("crm_enviados", { p_location: "69531238615", p_limite: 200 });

    const resumen = screen.getByLabelText("Totales del período visible");
    expect(within(resumen).getByText("2")).toBeInTheDocument();
    expect(within(resumen).getAllByText("50%")).toHaveLength(2);

    const fila = screen.getByText("Ana Pérez").closest("tr")!;
    expect(within(fila).getByText("18/12 14:17")).toBeInTheDocument();
    expect(within(fila).getByText("300 •••• 567")).toBeInTheDocument();
    expect(within(fila).getByText("Bono")).toBeInTheDocument();
    expect(within(fila).getByText("$ 40.000")).toBeInTheDocument();
    expect(within(fila).getByText("Mín. $ 250.000")).toBeInTheDocument();
    expect(within(fila).getByText("Sara")).toBeInTheDocument();
    expect(within(fila).getByText("Bono diciembre")).toBeInTheDocument();
    expect(within(fila).getByText("✓ 3 aperturas")).toBeInTheDocument();
    expect(within(fila).getByText("✓")).toBeInTheDocument();
    expect(screen.getByText("Luz Gómez")).toBeInTheDocument();
    expect(screen.queryByText(/falta la función/)).not.toBeInTheDocument();
  });

  it("si el cliente está en cooldown no aparece el enlace de WhatsApp y lo explica", async () => {
    const abrir = vi.spyOn(window, "open");
    envio = { ok: false, motivo: "cooldown" };
    await generar();
    fireEvent.click(screen.getByRole("button", { name: "Registrar envío" }));
    expect(await screen.findByText("A este cliente ya se le escribió hace poco")).toBeInTheDocument();
    expect(mocks.toast.error).toHaveBeenCalledWith("A este cliente ya se le escribió hace poco");
    expect(screen.queryByRole("link", { name: "Abrir chat en WhatsApp" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Registrar envío" })).toBeInTheDocument();
    expect(abrir).not.toHaveBeenCalled();
  });

  it("muestra tal cual el error de crm-mensaje y no deja enviar sin mensaje", async () => {
    mocks.invoke.mockResolvedValue({ data: { ok: false, error: "Se acabó el cupo de mensajes de hoy" }, error: null });
    await abrirPanel();
    fireEvent.click(screen.getByRole("button", { name: "Generar con IA" }));
    await waitFor(() => expect(mocks.toast.error).toHaveBeenCalledWith("Se acabó el cupo de mensajes de hoy"));
    expect(screen.getByRole("button", { name: "Registrar envío" })).toBeDisabled();
  });

  const descripcion = "Noche de compras privada el jueves 8 pm";
  async function elegirEspecial() {
    await abrirPanel();
    fireEvent.click(screen.getByRole("radio", { name: "Activación especial" }));
    expect(screen.getByText("Un evento o campaña de la tienda")).toBeInTheDocument();
  }

  it("la activación especial exige la descripción y la envía al generar y al registrar", async () => {
    await elegirEspecial();
    const campo = screen.getByLabelText("Describe la activación");
    expect(campo).toHaveAttribute("maxlength", "400");
    expect(screen.getByText("0/400")).toBeInTheDocument();
    expect(screen.getByText(/No escribas descuentos, valores, regalos ni códigos/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Generar con IA" })).toBeDisabled();
    fireEvent.change(campo, { target: { value: descripcion } });
    expect(screen.getByText(`${descripcion.length}/400`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Generar con IA" }));
    await screen.findByTestId("burbuja-whatsapp");
    expect(mocks.invoke).toHaveBeenCalledWith("crm-mensaje", { body: expect.objectContaining({ enfoque: "especial", instruccion: descripcion, bono: null, compra_minima: null }) });
    fireEvent.click(screen.getByRole("button", { name: "Registrar envío" }));
    await screen.findByRole("link", { name: "Abrir chat en WhatsApp" });
    expect(mocks.rpc).toHaveBeenCalledWith("crm_registrar_envio", expect.objectContaining({ p_enfoque: "especial", p_bono: null, p_instruccion: descripcion }));
  });

  it("si crm-mensaje bloquea la descripción, el error sale junto al campo y no en toast", async () => {
    mocks.invoke.mockResolvedValue({ data: { ok: false, bloqueado: true, error: "No menciones descuentos ni regalos" }, error: null });
    await elegirEspecial();
    fireEvent.change(screen.getByLabelText("Describe la activación"), { target: { value: "20% de descuento el jueves" } });
    fireEvent.click(screen.getByRole("button", { name: "Generar con IA" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No menciones descuentos ni regalos");
    expect(mocks.toast.error).not.toHaveBeenCalled();
    expect(screen.queryByTestId("burbuja-whatsapp")).not.toBeInTheDocument();
    // Al corregir el texto desaparece el error.
    fireEvent.change(screen.getByLabelText("Describe la activación"), { target: { value: descripcion } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("Enviados muestra el chip Activación especial", async () => {
    const original = mocks.rpc.getMockImplementation()!;
    mocks.rpc.mockImplementation(async (fn: string, args: unknown) => {
      if (fn === "crm_enviados") return { data: { envios: [{ id: 21, enviado_en: "2026-12-18T19:17:00Z", cliente: "Ana Pérez", celular: "300 •••• 567",
        enfoque: "especial", bono: null, compra_minima: null, asesora: "Sara", activacion: null, abrio: false, aperturas: 0, pidio: false }] }, error: null };
      return original(fn, args);
    });
    montar("/crm-tiendas?tab=enviados");
    expect(within((await screen.findByText("Ana Pérez")).closest("tr")!).getByText("Activación especial")).toBeInTheDocument();
  });

  it("Showroom: la pestaña es \"Catálogo de mi tienda\", solo muestra el precio lleno y comparte con origen showroom", async () => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} unobserve() {} });
    const producto = { product_id: 77, nombre: "ARMINIA T-SHIRT", color: "BLACK", precio_full: 149900, precio_pagina: 89900, pct_descuento: 40,
      disponible_total: 5, alerta: null, tallas: [{ sku: "A-S", talla: "S", disponible: 5, ultimas: false }] };
    const original = mocks.rpc.getMockImplementation()!;
    mocks.rpc.mockImplementation(async (fn: string, args: unknown) => {
      if (fn === "crm_segmento") return { data: { clientes: [ana], total: 1, whatsapp: "573160000000" }, error: null };
      if (fn === "catalogo_showroom_filtros") return { data: { categorias: [], colecciones: [], generos: [], colores: [], tallas: [], precio_min: 0, precio_max: 0 }, error: null };
      if (fn === "catalogo_showroom_productos") return { data: { total: 1, unidades_total: 5, productos: [producto] }, error: null };
      if (fn === "catalogo_compartir") return { data: { slug: "zzz9999", expira_en: "2026-12-20T20:00:00Z", productos: 1 }, error: null };
      return original(fn, args);
    });
    montar("/crm-tiendas?tab=catalogo");
    expect(await screen.findByRole("tab", { name: "Catálogo de mi tienda" })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByText("ARMINIA T-SHIRT")).toBeInTheDocument();
    // Solo el precio lleno: ni el precio rebajado ni el porcentaje.
    expect(screen.getByText(/149\.900/)).toBeInTheDocument();
    expect(screen.queryByText(/89\.900/)).not.toBeInTheDocument();
    expect(screen.queryByText("-40%")).not.toBeInTheDocument();
    expect(screen.queryByText("Solo rebajados")).not.toBeInTheDocument();
    const compartir = screen.getByRole("button", { name: "Compartir enlace" });
    await waitFor(() => expect(compartir).toBeEnabled());
    fireEvent.click(compartir);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("catalogo_compartir", {
      p_titulo: "Todos", p_product_ids: ["77"], p_stock_origen: "showroom", p_whatsapp: "573160000000",
    }));
    expect(await screen.findByDisplayValue("https://monasterysmart.shop/c/zzz9999")).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("otra tienda: el catálogo sale de su inventario, con precio lleno, y comparte con origen tienda", async () => {
    vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} unobserve() {} });
    mocks.location = "82432393431";
    mocks.tablas = {
      locations: { data: [{ location_id: "82432393431", name: "Tienda Andino" }], error: null },
      catalogo_stock_tienda: { data: [{ sku: "B-M", disponible: 4, actualizado_en: "2026-12-18T15:00:00Z" }], error: null },
      product_catalog: { data: [{ sku: "B-M", product_id: 88, title: "BOREAL HOODIE MEN BLACK", variant_name: "M", color: "000000", image_url: null,
        price: 199900, compare_at_price: 299900, category: "HOODIES", collection_season: "FW26", coleccion_ns: null, genero_norm: "MEN", fecha_publicacion: null, updated_at: null }], error: null },
    };
    const original = mocks.rpc.getMockImplementation()!;
    mocks.rpc.mockImplementation(async (fn: string, args: unknown) => {
      if (fn === "crm_segmento") return { data: { clientes: [ana], total: 1, whatsapp: "573170000000" }, error: null };
      if (fn === "catalogo_compartir") return { data: { slug: "ttt1111", expira_en: "2026-12-20T20:00:00Z", productos: 1 }, error: null };
      return original(fn, args);
    });
    montar("/crm-tiendas?tab=catalogo");
    expect(await screen.findByRole("heading", { name: "CRM Tiendas · Tienda Andino" })).toBeInTheDocument();
    expect(await screen.findByText("BOREAL HOODIE")).toBeInTheDocument();
    expect(screen.getByText(/299\.900/)).toBeInTheDocument();
    expect(screen.queryByText(/199\.900/)).not.toBeInTheDocument();
    expect(screen.queryByText("-33%")).not.toBeInTheDocument();
    // El inventario de tienda no pasa por las funciones de Showroom, y todo el módulo usa la tienda del usuario.
    expect(mocks.rpc).not.toHaveBeenCalledWith("catalogo_showroom_productos", expect.anything());
    expect(mocks.rpc).toHaveBeenCalledWith("crm_segmento", { p_location: "82432393431", p_limite: 500 });
    expect(mocks.rpc).toHaveBeenCalledWith("crm_freno", { p_location: "82432393431" });
    const compartir = screen.getByRole("button", { name: "Compartir enlace" });
    await waitFor(() => expect(compartir).toBeEnabled());
    fireEvent.click(compartir);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("catalogo_compartir", {
      p_titulo: "Todos", p_product_ids: ["88"], p_stock_origen: "tienda", p_whatsapp: "573170000000",
    }));
    vi.unstubAllGlobals();
  });

  it("admin elige entre las tiendas con el CRM activo y la pestaña lleva el nombre de la tienda", async () => {
    mocks.role = "admin";
    mocks.tablas = {
      crm_config_tienda: { data: [{ location_id: "82432393431" }, { location_id: "69531238615" }], error: null },
      locations: { data: [{ location_id: "82432393431", name: "Tienda Andino" }, { location_id: "69531238615", name: "Showroom" }], error: null },
    };
    montar("/crm-tiendas?tienda=82432393431");
    expect(await screen.findByRole("heading", { name: "CRM Tiendas · Tienda Andino" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Tienda" })).toHaveTextContent("Tienda Andino");
    expect(screen.getByRole("tab", { name: "Catálogo de Tienda Andino" })).toBeInTheDocument();
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("crm_segmento", { p_location: "82432393431", p_limite: 500 }));
  });

  it("si no se puede leer la lista de tiendas, avisa con el error real y deja Showroom", async () => {
    mocks.role = "gerencia";
    mocks.tablas = { crm_config_tienda: { data: null, error: { message: "permission denied for table crm_config_tienda" } } };
    montar();
    expect(await screen.findByText(/permission denied for table crm_config_tienda/)).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "CRM Tiendas · Showroom" })).toBeInTheDocument();
  });
});

describe("compartir enlace fuera de CRM Tiendas", () => {
  afterEach(() => cleanup());
  it("Personal Shopper llama catalogo_compartir sin origen ni WhatsApp, como siempre", async () => {
    mocks.rpc.mockReset();
    mocks.rpc.mockResolvedValue({ data: { slug: "abc1234", expira_en: "2026-12-20T20:00:00Z", productos: 1 }, error: null });
    render(<CompartirEnlaceDialog open onOpenChange={() => {}} params={{}} seleccionados={[{ product_id: 5 }]} titulo="Todos" />);
    await waitFor(() => expect(mocks.rpc).toHaveBeenCalledWith("catalogo_compartir", { p_titulo: "Selección", p_product_ids: ["5"] }));
  });
});
