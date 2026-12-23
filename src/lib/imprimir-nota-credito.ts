import { toast } from "sonner";

export const ROLES_IMPRIMIR_NOTA_CREDITO = ["admin", "finanzas", "personal_shopper", "operaciones", "gerencia", "calidad"];

export const rolPuedeImprimirNotaCredito = (role: string | null | undefined) =>
  ROLES_IMPRIMIR_NOTA_CREDITO.includes(role ?? "");

const HTML_CARGANDO = "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><title>Nota crédito</title></head><body><p>Cargando nota crédito…</p></body></html>";

/** Abre la pestaña durante el clic y escribe allí el HTML entregado por la función de impresión. */
export async function imprimirNotaCredito(numero: string, accessToken: string): Promise<void> {
  const nc = numero.trim();
  if (!nc) return;
  const w = window.open("", "_blank");
  if (!w) {
    toast.error("El navegador bloqueó la pestaña de impresión. Permite ventanas emergentes e inténtalo de nuevo.");
    return;
  }

  try {
    w.document.open();
    w.document.write(HTML_CARGANDO);
    w.document.close();

    const respuesta = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/nota-credito-imprimir`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nc, imprimir: true }),
    });

    const tipo = respuesta.headers.get("content-type")?.toLowerCase() ?? "";
    if (tipo.includes("text/html")) {
      const html = await respuesta.text();
      w.document.open();
      w.document.write(html);
      w.document.close();
      return;
    }

    const datos = await respuesta.json().catch(() => null) as { error?: unknown; message?: unknown } | null;
    const error = typeof datos?.error === "string" ? datos.error.trim() : "";
    const mensaje = typeof datos?.message === "string" ? datos.message.trim() : "";
    throw new Error(error || mensaje || `No se pudo imprimir la nota crédito (HTTP ${respuesta.status}).`);
  } catch (e) {
    w.close();
    toast.error(e instanceof Error ? e.message : String(e));
  }
}
