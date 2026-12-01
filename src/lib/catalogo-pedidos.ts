import { formatCOP } from "@/lib/catalogo";

export type EstadoPedido = "nuevo" | "draft_creado" | "pagado" | "descartado";
export const ESTADOS_PEDIDO: { id: EstadoPedido; label: string }[] = [
  { id: "nuevo", label: "nuevo" },
  { id: "draft_creado", label: "draft creado" },
  { id: "pagado", label: "pagado" },
  { id: "descartado", label: "descartado" },
];
export type ItemPedido = { sku?: string; nombre: string; color?: string | null; talla?: string | null; cantidad: number; precio: number; imagen?: string | null };
export type PedidoCatalogo = {
  id: number; consecutivo: string; creado_en: string; cliente_nombre: string; cliente_email: string; cliente_celular: string;
  items: ItemPedido[] | null; total: number; asesora: string | null; estado: string; notas: string | null; slug: string;
  shopify_draft_id: string | null; shopify_draft_name: string | null; shopify_invoice_url: string | null;
};
export type CambioDraft = { tipo: "precio" | "stock" | "sin_variante" | string; nombre?: string; talla?: string; antes?: number; ahora?: number; pedido?: number; disponible?: number; pidio?: number; hay?: number };

export const SHOPIFY_TIENDA = "monasterycouture";

export const unidadesItems = (items: ItemPedido[] | null | undefined) =>
  (Array.isArray(items) ? items : []).reduce((s, i) => s + (Number(i.cantidad) || 0), 0);

/** gid://shopify/DraftOrder/123 → link del admin. */
export function adminUrlDraft(id: string | null | undefined): string | null {
  const num = String(id ?? "").match(/(\d+)\s*$/)?.[1];
  return num ? `https://admin.shopify.com/store/${SHOPIFY_TIENDA}/draft_orders/${num}` : null;
}

export function textoCambio(c: CambioDraft): string {
  const quien = [c.nombre, c.talla && `talla ${c.talla}`].filter(Boolean).join(" ");
  const pre = quien ? `${quien}: ` : "";
  if (c.tipo === "precio") return `${pre}antes ${formatCOP(c.antes)} → ahora ${formatCOP(c.ahora)}`;
  if (c.tipo === "stock") return `${pre}pidió ${c.pidio ?? c.pedido ?? 0}, hay ${c.hay ?? c.disponible ?? 0}`;
  if (c.tipo === "sin_variante") return `${pre}producto no disponible en Shopify`;
  return `${pre}${c.tipo}`;
}

export function filtrarPedidos(ps: PedidoCatalogo[], f: { estados: string[]; soloMios: boolean; uid: string | null; q: string }) {
  const q = f.q.trim().toLowerCase();
  const qd = q.replace(/\D/g, "");
  return ps.filter((p) =>
    (!f.estados.length || f.estados.includes(p.estado))
    && (!f.soloMios || (!!f.uid && p.asesora === f.uid))
    && (!q || p.consecutivo.toLowerCase().includes(q) || p.cliente_nombre.toLowerCase().includes(q) || (!!qd && p.cliente_celular.includes(qd))));
}

/** "HOSS T-SHIRT L ×1, …" */
export const resumenItems = (items: ItemPedido[] | null | undefined) =>
  (Array.isArray(items) ? items : []).map((i) => `${[i.nombre, i.talla].filter(Boolean).join(" ")} ×${Number(i.cantidad) || 0}`).join(", ");

export const mensajeCarritoAbandonado = (nombre: string | null | undefined, items: ItemPedido[] | null | undefined) =>
  `Hola${nombre?.trim() ? ` ${nombre.trim()}` : ""}, vi que dejaste en tu carrito ${resumenItems(items)}. ¿Te ayudo a terminar tu pedido? Las unidades son limitadas.`;

export const esEnlacePersonal = (notas: string | null | undefined) => (notas ?? "").startsWith("Enlace personal");
