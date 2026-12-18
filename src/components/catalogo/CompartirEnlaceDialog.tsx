import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, MessageSquareText, UserPlus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { normalizarCelular } from "@/lib/catalogo-publico";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchCatalogoCompleto } from "@/lib/catalogo-export";
import { catalogoPublicoUrl, mensajeCatalogoZenvia } from "@/lib/catalogo";

type ProductoCompartible = { product_id: unknown };

export const fechaHoraBogota = (iso: string) =>
  new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", hour12: true, timeZone: "America/Bogota" })
    .format(new Date(iso)).replace(/\u00a0/g, " ");

/**
 * Sin `cargarProductos`, `stockOrigen` ni `whatsapp` comparte el catálogo en línea como siempre.
 * CRM Tiendas los pasa para compartir el surtido de la tienda (o de Showroom) con su WhatsApp; el servidor fuerza la tienda del usuario.
 */
export function CompartirEnlaceDialog({ open, onOpenChange, params, seleccionados, titulo, cargarProductos, stockOrigen, whatsapp }: {
  open: boolean; onOpenChange: (o: boolean) => void; params: Record<string, unknown>;
  seleccionados: ProductoCompartible[]; titulo: string;
  cargarProductos?: () => Promise<ProductoCompartible[]>; stockOrigen?: "showroom" | "tienda"; whatsapp?: string | null;
}) {
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState<{ url: string; slug: string; expira_en: string; productos: number } | null>(null);
  const [cel, setCel] = useState("");
  const [nombre, setNombre] = useState("");
  const [errCel, setErrCel] = useState<string | null>(null);
  const [generando, setGenerando] = useState(false);
  const [cliente, setCliente] = useState<{ url: string; nombre: string } | null>(null);
  const otroCliente = () => { setCel(""); setNombre(""); setErrCel(null); setCliente(null); };

  useEffect(() => {
    if (!open) { setRes(null); otroCliente(); return; }
    let vivo = true;
    (async () => {
      setCargando(true);
      try {
        const ps: ProductoCompartible[] = seleccionados.length ? seleccionados
          : cargarProductos ? await cargarProductos() : await fetchCatalogoCompleto({ ...params }, 300);
        if (!ps.length) throw new Error("No hay productos para compartir");
        const { data, error } = await supabase.rpc("catalogo_compartir", {
          p_titulo: seleccionados.length ? "Selección" : titulo,
          p_product_ids: ps.slice(0, 300).map((p) => String(p.product_id)),
          ...(stockOrigen ? { p_stock_origen: stockOrigen, p_whatsapp: whatsapp ?? undefined } : {}),
        });
        if (error) throw error;
        const d = data as any;
        if (vivo) setRes({ url: catalogoPublicoUrl(String(d.slug)), slug: String(d.slug), expira_en: d.expira_en, productos: Number(d.productos ?? ps.length) });
      } catch (e: any) {
        toast.error(`No se pudo crear el enlace: ${e?.message ?? e}`);
        if (vivo) onOpenChange(false);
      } finally { if (vivo) setCargando(false); }
    })();
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const copiar = async (url = res!.url) => { await navigator.clipboard.writeText(url); toast.success("Enlace copiado"); };
  const copiarMensaje = async (url = res!.url, nombreCliente?: string) => {
    const opciones = {
      categorias: (params.p_categorias as string[] | undefined) ?? [],
      tallas: (params.p_tallas as string[] | undefined) ?? [],
      seleccionados: seleccionados.length,
      nombre: nombreCliente,
    };
    await navigator.clipboard.writeText(mensajeCatalogoZenvia(url, opciones));
    toast.success("Mensaje copiado");
  };
  const generarCliente = async () => {
    const celular = normalizarCelular(cel);
    if (!celular) { setErrCel("Celular de 10 dígitos que empiece por 3"); return; }
    setErrCel(null);
    setGenerando(true);
    const n = nombre.trim().slice(0, 120);
    const { data, error } = await supabase.rpc("catalogo_destinatario_crear", { p_slug: res!.slug, p_celular: celular, p_nombre: n || undefined });
    setGenerando(false);
    if (error) { toast.error(`No se pudo generar el enlace: ${(error as Error).message}`); return; }
    const token = (data as { token?: string } | null)?.token;
    if (!token) { toast.error("No se pudo generar el enlace del cliente"); return; }
    setCliente({ url: `${catalogoPublicoUrl(res!.slug)}?r=${token}`, nombre: n });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Compartir enlace</DialogTitle></DialogHeader>
        {cargando || !res ? <p className="text-sm text-muted-foreground">Creando enlace…</p> : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{res.productos.toLocaleString("es-CO")} productos</p>
            <div className="space-y-2 rounded-lg border border-border p-3">
              <p className="text-sm font-semibold">Enviar a un cliente</p>
              {!cliente ? (
                <>
                  <div className="space-y-1"><Label htmlFor="ce-cel">Celular del cliente</Label>
                    <Input id="ce-cel" type="tel" inputMode="tel" value={cel} maxLength={20} placeholder="300 123 4567" onChange={(e) => setCel(e.target.value)} />
                    {errCel && <p className="text-xs text-destructive">{errCel}</p>}</div>
                  <div className="space-y-1"><Label htmlFor="ce-nombre">Nombre (opcional)</Label>
                    <Input id="ce-nombre" value={nombre} maxLength={120} onChange={(e) => setNombre(e.target.value)} /></div>
                  <Button className="w-full" disabled={generando} onClick={generarCliente}>
                    <UserPlus className="h-4 w-4 mr-1" />{generando ? "Generando…" : "Generar enlace del cliente"}
                  </Button>
                </>
              ) : (
                <>
                  <Input readOnly value={cliente.url} onFocus={(e) => e.target.select()} />
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" onClick={() => copiar(cliente.url)}><Copy className="h-4 w-4 mr-1" />Copiar enlace</Button>
                    <Button variant="outline" onClick={() => copiarMensaje(cliente.url, cliente.nombre)}><MessageSquareText className="h-4 w-4 mr-1" />Copiar mensaje</Button>
                  </div>
                  <Button variant="ghost" size="sm" className="w-full" onClick={otroCliente}>Otro cliente</Button>
                </>
              )}
            </div>
            <p className="text-xs font-medium text-muted-foreground">Enlace general (no registra al cliente)</p>
            <div className="flex gap-2">
              <Input readOnly value={res.url} onFocus={(e) => e.target.select()} />
              <Button variant="outline" onClick={() => copiar()}><Copy className="h-4 w-4 mr-1" />Copiar enlace</Button>
            </div>
            <Button variant="outline" className="w-full" onClick={() => copiarMensaje()}><MessageSquareText className="h-4 w-4 mr-1" />Copiar mensaje</Button>
            <p className="text-xs text-muted-foreground">Vence el {fechaHoraBogota(res.expira_en)} (48 h)</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
