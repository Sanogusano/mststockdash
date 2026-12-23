import { supabase } from "@/integrations/supabase/client";

export type OpcionCambio = "cliente_paga" | "igualar" | "descuento";
export type WhatsappCambio = { estado: "enviado" | "error"; a: string | null; error: string | null };
export type OrigenStock = { bodega?: string; disponible?: number; grupo?: "bodega" | "tienda"; ciudad?: string | null };
export type ArticuloCambio = { nombre?: string; sku?: string; precio_actual?: number; precio?: number; pagado?: number; disponible?: number; stock_guayabal?: number; stock?: number; origenes?: OrigenStock[] | null };
export type CambioTalla = { sku_devuelta: string; sku_nuevo: string };
export type OpcionTalla = { sku: string; talla: string; precio: number; disponible: number };
export type CambioTallaSugerido = {
  devuelta: ArticuloCambio & { motivo?: string | null; comentario_cliente?: string | null };
  talla_en_comentario?: string | null;
  sugerida: string | null;
  opciones: OpcionTalla[];
};
export type CambioTallaAplicado = CambioTalla & {
  talla: string;
  motivo?: string;
  comentario_cliente?: string | null;
  talla_en_comentario?: string | null;
};
export type GestionCambio = { tipo?: string; modo?: string; nombre?: string; draft_nombre?: string; saldo?: number; valor?: number; shopify_url?: string; whatsapp?: WhatsappCambio | null; mensaje_cliente?: string };
export type PreparacionCambio = {
  ok: boolean; error?: string; mensaje?: string; cliente?: string | { nombre?: string };
  prendas?: { devuelta?: ArticuloCambio; nueva?: ArticuloCambio }[];
  credito?: number; total_nuevo?: number; diferencia?: number; saldo_sugerido?: number;
  pago_original?: { medio?: string; autorizacion?: string; id?: string; valor?: number }[];
  errores?: string[]; avisos?: string[]; gestiones?: GestionCambio[];
  puede_crear_draft?: boolean; puede_dar_saldo?: boolean; requiere_opcion?: boolean;
  puede_crear_parcial?: boolean; prendas_disponibles?: number;
  draft?: { nombre?: string; url?: string; invoice_url?: string; total_a_pagar?: number; total_pedido?: number };
  credito_usado?: number; saldo_pendiente?: number;
  cambios_talla_sugeridos?: CambioTallaSugerido[];
  cambios_talla_aplicados?: CambioTallaAplicado[];
  total_a_pagar?: number; saldo?: { url?: string };
  whatsapp?: WhatsappCambio | null; mensaje_cliente?: string;
};
export const rolPuedeGestionarCambio = (role?: string) => ["admin", "finanzas", "personal_shopper", "calidad"].includes(role ?? "");
export const descuentoValido = (valor: string, diferencia: number) => valor.trim() !== "" && Number.isFinite(Number(valor)) && Number(valor) >= 0 && Number(valor) <= Math.max(0, diferencia);
export const excedenteCambio = (diferencia: number, opcion: OpcionCambio, descuento: number) => opcion === "igualar" ? 0 : Math.max(0, diferencia - (opcion === "descuento" ? descuento : 0));
/** "Pedido #D… por $X. Cubierto con la nota crédito: $Y. El cliente paga: $Z"; null si la respuesta no trae el total del pedido. */
export function resumenPedido(r: PreparacionCambio | null | undefined, fmt: (n: number) => string): string | null {
  if (!r?.draft || r.draft.total_pedido == null) return null;
  return `Pedido ${r.draft.nombre || ""} por ${fmt(Number(r.draft.total_pedido))}. Cubierto con la nota crédito: ${fmt(Number(r.credito_usado ?? 0))}. El cliente paga: ${fmt(Number(r.draft.total_a_pagar ?? r.total_a_pagar ?? 0))}`.replace("Pedido  por", "Pedido por");
}
export const textoConfirmarParcial = (n: number) => `Se creará el pedido con ${n} ${n === 1 ? "prenda disponible" : "prendas disponibles"}. Las prendas sin stock se compensan con saldo a favor (botón 'Dar saldo a favor' después)`;
export function tipoGestion(g: GestionCambio) {
  const tipo = g.tipo ?? g.modo;
  return tipo === "draft" || tipo === "crear_draft" || tipo === "pedido_cambio" ? "draft" : tipo === "saldo" || tipo === "saldo_favor" ? "saldo" : tipo;
}
export const cambiosTallaDesdeAplicados = (aplicados: CambioTallaAplicado[] | null | undefined): CambioTalla[] =>
  (aplicados ?? []).filter((a) => a.sku_devuelta && a.sku_nuevo).map(({ sku_devuelta, sku_nuevo }) => ({ sku_devuelta, sku_nuevo }));
export const aplicadoTallaPara = (skuDevuelta: string | null | undefined, aplicados: CambioTallaAplicado[] | null | undefined) =>
  skuDevuelta ? (aplicados ?? []).find((a) => a.sku_devuelta === skuDevuelta) : undefined;
export const tallaCambioAplicado = (aplicado: CambioTallaAplicado): string => aplicado.talla;
export const origenTallaAplicado = (aplicado: CambioTallaAplicado): string =>
  aplicado.talla_en_comentario === aplicado.talla ? "según comentario del cliente" : "elegida por el asesor";
export async function invocarGestionCambio(body: { modo: "preparar" | "crear_draft" | "saldo_favor" | "reenviar_whatsapp"; ticket_id: string; opcion?: OpcionCambio; descuento_valor?: number; parcial?: boolean; cambios_talla?: CambioTalla[] }): Promise<PreparacionCambio> {
  const { data, error } = await supabase.functions.invoke("cambio-gestionar", { body });
  if (error) {
    let mensaje = error.message;
    try { const respuesta = await error.context?.json(); mensaje = respuesta?.error || respuesta?.mensaje || mensaje; } catch { /* El servidor puede no devolver JSON. */ }
    throw new Error(mensaje);
  }
  if (!data) throw new Error("La función no devolvió una respuesta");
  return data as PreparacionCambio;
}