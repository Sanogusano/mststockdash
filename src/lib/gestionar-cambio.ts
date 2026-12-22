import { supabase } from "@/integrations/supabase/client";

export type OpcionCambio = "cliente_paga" | "igualar" | "descuento";
export type WhatsappCambio = { estado: "enviado" | "error"; a: string | null; error: string | null };
export type ArticuloCambio = { nombre?: string; sku?: string; precio_actual?: number; precio?: number; pagado?: number; disponible?: number; stock_guayabal?: number; stock?: number };
export type GestionCambio = { tipo?: string; modo?: string; nombre?: string; draft_nombre?: string; saldo?: number; valor?: number; shopify_url?: string; whatsapp?: WhatsappCambio | null; mensaje_cliente?: string };
export type PreparacionCambio = {
  ok: boolean; error?: string; mensaje?: string; cliente?: string | { nombre?: string };
  prendas?: { devuelta?: ArticuloCambio; nueva?: ArticuloCambio }[];
  credito?: number; total_nuevo?: number; diferencia?: number; saldo_sugerido?: number;
  pago_original?: { medio?: string; autorizacion?: string; id?: string; valor?: number }[];
  errores?: string[]; avisos?: string[]; gestiones?: GestionCambio[];
  puede_crear_draft?: boolean; puede_dar_saldo?: boolean; requiere_opcion?: boolean;
  draft?: { nombre?: string; url?: string; invoice_url?: string; total_a_pagar?: number };
  total_a_pagar?: number; saldo?: { url?: string };
  whatsapp?: WhatsappCambio | null; mensaje_cliente?: string;
};
export const rolPuedeGestionarCambio = (role?: string) => ["admin", "finanzas", "personal_shopper"].includes(role ?? "");
export const descuentoValido = (valor: string, diferencia: number) => valor.trim() !== "" && Number.isFinite(Number(valor)) && Number(valor) >= 0 && Number(valor) <= Math.max(0, diferencia);
export const excedenteCambio = (diferencia: number, opcion: OpcionCambio, descuento: number) => opcion === "igualar" ? 0 : Math.max(0, diferencia - (opcion === "descuento" ? descuento : 0));
export function tipoGestion(g: GestionCambio) {
  const tipo = g.tipo ?? g.modo;
  return tipo === "draft" || tipo === "crear_draft" || tipo === "pedido_cambio" ? "draft" : tipo === "saldo" || tipo === "saldo_favor" ? "saldo" : tipo;
}
export async function invocarGestionCambio(body: { modo: "preparar" | "crear_draft" | "saldo_favor" | "reenviar_whatsapp"; ticket_id: string; opcion?: OpcionCambio; descuento_valor?: number }): Promise<PreparacionCambio> {
  const { data, error } = await supabase.functions.invoke("cambio-gestionar", { body });
  if (error) {
    let mensaje = error.message;
    try { const respuesta = await error.context?.json(); mensaje = respuesta?.error || respuesta?.mensaje || mensaje; } catch { /* El servidor puede no devolver JSON. */ }
    throw new Error(mensaje);
  }
  if (!data) throw new Error("La función no devolvió una respuesta");
  return data as PreparacionCambio;
}