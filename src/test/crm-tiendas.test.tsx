import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), invoke: vi.fn(), role: "crm_tienda" }));
vi.mock("@/integrations/supabase/client", () => {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "eq", "limit"]) q[m] = () => q;
  q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [{ name: "Showroom" }], error: null }).then(ok);
  return { supabase: {
    rpc: mocks.rpc, functions: { invoke: mocks.invoke }, from: () => q,
    storage: { from: () => ({ getPublicUrl: (p: string) => ({ data: { publicUrl: `https://cdn/${p}` } }) }) },
  } };
});
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ session: { user: { id: "u1", app_metadata: { role: mocks.role, location_id: "69531238615" } } }, loading: false }) }));
vi.mock("@/hooks/useUserRole", () => ({ useUserRole: () => ({ role: mocks.role, isAdmin: mocks.role === "admin", loading: false }) }));
vi.mock("@/components/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("@/components/ui/sidebar", () => ({ SidebarProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>, SidebarTrigger: () => null }));

import CrmTiendasPage from "@/pages/CrmTiendas";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import {
  celularOculto, cuerpoMensaje, enlaceCatalogo, fechaHoraEnvio, filtrarClientes, mensajeMotivo, mmss, puedeEnviar, rutaForzada, rutaInicial,
  rutaPieza, segundosRestantes, textoFreno, totalesEnviados, urlWhatsappWeb, validarArchivoPieza, type ClienteCrm, type EnvioCrm, type Freno,
} from "@/lib/crm-tiendas";

const freno: Freno = { puede: true, espera_seg: 0, enviados_hora: 3, max_hora: 20, enviados_dia: 12, max_dia: 60, tope_dia: false };
const ana: ClienteCrm = { celular: "573001234567", nombre: "Ana Pérez", compras_aqui: 2, ticket: 180000, dias_sin_compra: 200, nivel_bono: "alto", bono_sugerido: 40000, compra_minima: 250000 };
const luz: ClienteCrm = { ...ana, celular: "573119876543", nombre: "Luz Gómez", dias_sin_compra: 70, nivel_bono: "bajo" };

describe("reglas de CRM Tiendas", () => {
  it("el rol crm_tienda solo puede estar en /crm-tiendas", () => {
    expect(rutaForzada("crm_tienda", "/")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/inventarios")).toBe("/crm-tiendas");
    expect(rutaForzada("crm_tienda", "/crm-tiendas")).toBeNull();
    expect(rutaForzada("admin", "/inventarios")).toBeNull();
    expect(rutaInicial("crm_tienda")).toBe("/crm-tiendas");
    expect(rutaInicial("personal_shopper")).toBe("/");
  });
  it("oculta los 4 dígitos del medio del celular", () => {
    expect(celularOculto("573001234567")).toBe("300 •••• 567");
    expect(celularOculto("3001234567")).toBe("300 •••• 567");
  });
  it("filtra por nivel, rango de días y nombre", () => {
    const f = { nivel: "todos", diasMin: "", diasMax: "", q: "" };
    expect(filtrarClientes([ana, luz], { ...f, nivel: "alto" })).toEqual([ana]);
    expect(filtrarClientes([ana, luz], { ...f, diasMin: "60", diasMax: "90" })).toEqual([luz]);
    expect(filtrarClientes([ana, luz], { ...f, q: "perez" })).toEqual([ana]);
  });
  it("arma el indicador y la cuenta regresiva del freno", () => {
    expect(textoFreno(freno)).toBe("Enviados hoy 12/60 · esta hora 3/20");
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
  it("arma el enlace del catálogo, el de WhatsApp Web y el cuerpo de crm-mensaje", () => {
    expect(enlaceCatalogo("abc1234", "tok12345")).toBe("https://monasterysmart.shop/c/abc1234?r=tok12345");
    expect(urlWhatsappWeb("573001234567", "Hola Ana & cía")).toBe("https://web.whatsapp.com/send?phone=573001234567&text=Hola%20Ana%20%26%20c%C3%ADa");
    const base = { location: "69531238615", celular: ana.celular, bono: "40000", compraMinima: "250000", enlace: "https://x", asesora: " Sara ", pieza: null };
    expect(cuerpoMensaje({ ...base, enfoque: "bono" })).toEqual({
      location_id: "69531238615", celular: ana.celular, enfoque: "bono", bono: 40000, compra_minima: 250000,
      enlace: "https://x", asesora_nombre: "Sara", con_pieza: false, activacion: null,
    });
    expect(cuerpoMensaje({ ...base, enfoque: "novedades" })).toMatchObject({ bono: null, compra_minima: null });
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
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route path="/crm-tiendas" element={<ProtectedRoute><CrmTiendasPage /></ProtectedRoute>} />
          <Route path="/inventarios" element={<ProtectedRoute><p>Inventario secreto</p></ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("página CRM Tiendas", () => {
  let envio: unknown;
  beforeEach(() => {
    mocks.role = "crm_tienda";
    envio = { ok: true, freno: { ...freno, enviados_dia: 13 } };
    localStorage.clear();
    mocks.rpc.mockReset();
    mocks.invoke.mockReset();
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
    expect(await screen.findByRole("heading", { name: "CRM Tiendas" })).toBeInTheDocument();
    expect(screen.queryByText("Inventario secreto")).not.toBeInTheDocument();
  });

  it("crm_tienda ve su tienda sin selector, el freno y los celulares ocultos", async () => {
    montar();
    expect(await screen.findByText("Ana Pérez")).toBeInTheDocument();
    expect(await screen.findByText("Showroom")).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Tienda" })).not.toBeInTheDocument();
    expect(screen.getByText("Enviados hoy 12/60 · esta hora 3/20")).toBeInTheDocument();
    expect(screen.queryByText(/3001234567/)).not.toBeInTheDocument();
    expect(mocks.rpc).toHaveBeenCalledWith("crm_segmento", { p_location: "69531238615", p_limite: 500 });
  });

  async function generar() {
    montar();
    fireEvent.click(await screen.findByText("Ana Pérez"));
    fireEvent.change(await screen.findByLabelText("Tu nombre"), { target: { value: "Sara" } });
    fireEvent.click(screen.getByRole("button", { name: "Generar mensaje" }));
    await screen.findByDisplayValue("Hola Ana, te escribe Sara");
  }

  it("genera el mensaje, registra el envío, abre WhatsApp Web y quita al cliente", async () => {
    const pestana = { location: { href: "" }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(pestana as unknown as Window);
    await generar();
    expect(localStorage.getItem("crm_tiendas_asesora")).toBe("Sara");
    expect(mocks.invoke).toHaveBeenCalledWith("crm-mensaje", { body: {
      location_id: "69531238615", celular: "573001234567", enfoque: "bono", bono: 40000, compra_minima: 250000,
      enlace: "https://monasterysmart.shop/c/abc1234?r=tok12345", asesora_nombre: "Sara", con_pieza: false, activacion: null,
    } });
    expect(screen.getByRole("button", { name: "Regenerar" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Abrir en WhatsApp" }));
    await waitFor(() => expect(pestana.location.href).toBe(`https://web.whatsapp.com/send?phone=573001234567&text=${encodeURIComponent("Hola Ana, te escribe Sara")}`));
    expect(mocks.rpc).toHaveBeenCalledWith("crm_registrar_envio", {
      p_location: "69531238615", p_celular: "573001234567", p_enfoque: "bono", p_bono: 40000, p_compra_minima: 250000,
      p_mensaje: "Hola Ana, te escribe Sara", p_slug: "abc1234", p_token: "tok12345", p_pieza_id: null,
      p_asesora_nombre: "Sara",
    });
    await waitFor(() => expect(screen.queryByText("Ana Pérez")).not.toBeInTheDocument());
    expect(screen.getByText("Luz Gómez")).toBeInTheDocument();
    expect(await screen.findByText("Enviados hoy 13/60 · esta hora 3/20")).toBeInTheDocument();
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

  it("si el cliente está en cooldown no abre WhatsApp y lo explica", async () => {
    const pestana = { location: { href: "" }, close: vi.fn() };
    vi.spyOn(window, "open").mockReturnValue(pestana as unknown as Window);
    envio = { ok: false, motivo: "cooldown" };
    await generar();
    fireEvent.click(screen.getByRole("button", { name: "Abrir en WhatsApp" }));
    expect(await screen.findByText("A este cliente ya se le escribió hace poco")).toBeInTheDocument();
    expect(pestana.close).toHaveBeenCalled();
    expect(pestana.location.href).toBe("");
  });

  it("muestra tal cual el error de crm-mensaje y no deja enviar sin mensaje", async () => {
    mocks.invoke.mockResolvedValue({ data: { ok: false, error: "Se acabó el cupo de mensajes de hoy" }, error: null });
    montar();
    fireEvent.click(await screen.findByText("Ana Pérez"));
    fireEvent.change(await screen.findByLabelText("Tu nombre"), { target: { value: "Sara" } });
    fireEvent.click(screen.getByRole("button", { name: "Generar mensaje" }));
    expect(await screen.findByText("Se acabó el cupo de mensajes de hoy")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir en WhatsApp" })).toBeDisabled();
  });
});
