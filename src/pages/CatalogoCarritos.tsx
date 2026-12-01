import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { formatCOP } from "@/lib/catalogo";
import { mensajeCarritoAbandonado, resumenItems, type ItemPedido } from "@/lib/catalogo-pedidos";

export default function CatalogoCarritosPage() {
  const { session } = useAuth();
  return (
    <div className="space-y-4 p-4 md:p-6">
      <div>
        <h1 className="text-xl font-semibold">Carritos abandonados</h1>
        <p className="text-sm text-muted-foreground">Clientes que agregaron productos desde su enlace personal y no enviaron el pedido.</p>
      </div>
      <CarritosAbandonados uid={session?.user?.id ?? null} />
    </div>
  );
}

const haceCuanto = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  return h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} d`;
};

type Carrito = {
  token: string; slug: string; items: ItemPedido[] | null; unidades: number; total: number; actualizado_en: string;
  catalogo_destinatarios: { cliente_nombre: string | null; cliente_celular: string; asesora: string | null; aperturas: number | null; ultima_apertura: string | null } | null;
};

function CarritosAbandonados({ uid }: { uid: string | null }) {
  const [soloMios, setSoloMios] = useState(true);
  const q = useQuery({
    queryKey: ["catalogo_carritos_abiertos"],
    queryFn: async () => {
      const { data, error } = await supabase.from("catalogo_carritos")
        .select("token, slug, items, unidades, total, actualizado_en, catalogo_destinatarios(cliente_nombre, cliente_celular, asesora, aperturas, ultima_apertura)")
        .is("pedido_consecutivo", null).gt("unidades", 0).order("actualizado_en", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Carrito[];
    },
  });
  const ids = useMemo(() => [...new Set((q.data ?? []).map((c) => c.catalogo_destinatarios?.asesora).filter(Boolean))] as string[], [q.data]);
  const asesoras = useQuery({
    queryKey: ["catalogo_carritos_asesoras", ids],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("user_profiles").select("user_id, full_name").in("user_id", ids);
      if (error) throw error;
      return new Map((data ?? []).map((r) => [r.user_id, r.full_name ?? ""]));
    },
  });
  const lista = (q.data ?? []).filter((c) => !soloMios || (uid && c.catalogo_destinatarios?.asesora === uid));
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Switch id="solo-mis-clientes" checked={soloMios} onCheckedChange={setSoloMios} />
        <Label htmlFor="solo-mis-clientes" className="text-sm">Solo mis clientes</Label>
      </div>
      {q.error && <p className="text-sm text-destructive">{(q.error as Error).message}</p>}
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr><th className="p-2">Cliente</th><th className="p-2">Asesora</th><th className="p-2">Productos</th><th className="p-2 text-right">Unidades</th><th className="p-2 text-right">Total</th><th className="p-2">Última actividad</th><th className="p-2 text-right">Aperturas</th><th className="p-2"></th></tr>
          </thead>
          <tbody>
            {q.isLoading && <tr><td colSpan={8} className="p-4 text-center text-muted-foreground">Cargando…</td></tr>}
            {!q.isLoading && lista.length === 0 && <tr><td colSpan={8} className="p-4 text-center text-muted-foreground">No hay carritos abandonados</td></tr>}
            {lista.map((c) => {
              const d = c.catalogo_destinatarios;
              const nombre = d?.cliente_nombre?.trim() || null;
              return (
                <tr key={c.token} className="border-t border-border align-top">
                  <td className="p-2"><div>{nombre ?? "Sin nombre"}</div><div className="text-xs text-muted-foreground">{d?.cliente_celular}</div></td>
                  <td className="p-2">{d?.asesora ? asesoras.data?.get(d.asesora) || "—" : "—"}</td>
                  <td className="max-w-xs p-2 text-xs">{resumenItems(c.items)}</td>
                  <td className="p-2 text-right">{c.unidades}</td>
                  <td className="p-2 text-right">{formatCOP(c.total)}</td>
                  <td className="p-2 whitespace-nowrap">{haceCuanto(c.actualizado_en)}</td>
                  <td className="p-2 text-right">{d?.aperturas ?? 0}</td>
                  <td className="p-2">
                    {d?.cliente_celular && (
                      <Button asChild size="sm" variant="outline">
                        <a href={`https://wa.me/57${d.cliente_celular}?text=${encodeURIComponent(mensajeCarritoAbandonado(nombre, c.items))}`} target="_blank" rel="noreferrer">
                          <MessageCircle className="mr-1 h-4 w-4" />Escribir por WhatsApp
                        </a>
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
