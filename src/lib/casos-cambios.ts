/** Reglas puras de la pestaña Casos de Cambios y Garantías (bandejas, búsqueda, días y línea de tiempo). */
import { SHOPIFY_TIENDA } from "@/lib/catalogo-pedidos";

export type Bandeja = "por_atender" | "esperando" | "cerrado";
export const BANDEJAS: { key: Bandeja; label: string }[] = [
  { key: "por_atender", label: "Por atender" },
  { key: "esperando", label: "Esperando" },
  { key: "cerrado", label: "Cerrados" },
];
export const DIAS_CASOS = 120;

export type PasoCaso = { paso: string; hecho?: boolean | null; dato?: string | null; fecha?: string | null };
export type PrendaCaso = {
  nombre?: string | null; motivo?: string | null; comentario?: string | null;
  precio_pagado?: number | null; nombre_nuevo?: string | null; sku?: string | null;
};
export type Caso = {
  ticket_id: string; ticket?: string | null; bandeja: string; clase?: string | null;
  dias_abierto?: number | null; proxima_accion?: string | null; asignado_email?: string | null;
  recepcion_estado?: string | null;
  cliente_nombre?: string | null; cliente_email?: string | null; cliente_documento?: string | null; cliente_telefono?: string | null;
  factura_es_mostrador?: boolean | null; factura_ns_cliente?: string | null; factura_ns_numero?: string | null;
  pedido_original?: string | number | null; pedido_original_shopify_id?: string | number | null;
  pedido_nuevo?: string | number | null; pedido_nuevo_shopify_id?: string | number | null;
  nc_ns_numero?: string | null; nc_ns_valor?: number | null; nc_ns_ubicacion?: string | null; nc_ns_aplicada?: boolean | null;
  reembolso?: { valor?: number | null; fecha?: string | null } | null;
  linea_tiempo?: PasoCaso[] | null; prendas?: PrendaCaso[] | null; url_reverso?: string | null;
};

export const normalizarCasos = (data: unknown): Caso[] => (Array.isArray(data) ? (data as Caso[]) : []);

const limpio = (v: unknown) =>
  String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/#/g, "").trim();

/** Buscador único: cliente, correo, documento, número de pedido o ticket. Conserva el orden recibido. */
export function buscarCasos(casos: Caso[], texto: string): Caso[] {
  const q = limpio(texto);
  if (!q) return casos;
  return casos.filter((c) =>
    [c.cliente_nombre, c.cliente_email, c.cliente_documento, c.pedido_original, c.pedido_nuevo, c.ticket]
      .some((v) => limpio(v).includes(q)));
}

export function contarBandejas(casos: Caso[]): Record<Bandeja, number> {
  const n: Record<Bandeja, number> = { por_atender: 0, esperando: 0, cerrado: 0 };
  casos.forEach((c) => { if (c.bandeja in n) n[c.bandeja as Bandeja] += 1; });
  return n;
}

export const casosDeBandeja = (casos: Caso[], bandeja: Bandeja) => casos.filter((c) => c.bandeja === bandeja);

/** Días abierto: solo en "Por atender", ámbar si pasa de 7 y rojo si pasa de 15. */
export function nivelDias(dias: number | null | undefined, bandeja: string): "rojo" | "ambar" | null {
  if (bandeja !== "por_atender" || dias == null) return null;
  if (Number(dias) > 15) return "rojo";
  if (Number(dias) > 7) return "ambar";
  return null;
}

/** Índice del primer paso sin hacer (el "Paso actual"); -1 si todos están hechos. */
export const indicePasoActual = (linea: PasoCaso[] | null | undefined) =>
  (linea ?? []).findIndex((p) => p.hecho !== true);

/** Texto junto al paso: nunca códigos técnicos; "Paquete recibido" dice Recibido o Pendiente. */
export function datoPaso(p: PasoCaso): string | null {
  if (p.paso === "Paquete recibido") return p.hecho === true ? "Recibido" : "Pendiente";
  const d = (p.dato ?? "").trim();
  if (!d || /^[A-Z_]+$/.test(d)) return null;
  return d;
}

export function urlPedidoShopify(id: string | number | null | undefined): string | null {
  const num = String(id ?? "").match(/(\d+)\s*$/)?.[1];
  return num ? `https://admin.shopify.com/store/${SHOPIFY_TIENDA}/orders/${num}` : null;
}

/** Fecha corta dd/mm/aaaa en hora de Bogotá; acepta fecha sola o fecha con hora. */
export function fechaCorta(s: string | null | undefined): string | null {
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) { const [a, m, d] = s.split("-"); return `${d}/${m}/${a}`; }
  const d = new Date(s);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "2-digit", year: "numeric" });
}
