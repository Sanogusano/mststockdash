import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCOP } from "@/lib/catalogo";
import { ENFOQUES, fechaHoraEnvio, totalesEnviados, type EnvioCrm } from "@/lib/crm-tiendas";
import { Aviso, errMsg, rpc } from "./comun";

function Resumen({ titulo, valor, detalle }: { titulo: string; valor: string; detalle: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="text-sm text-muted-foreground">{titulo}</p>
      <p className="mt-1 text-2xl font-semibold text-foreground">{valor}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detalle}</p>
    </div>
  );
}

function nombreEnfoque(enfoque: string | null) {
  return ENFOQUES.find((e) => e.id === enfoque)?.label ?? enfoque ?? "—";
}

export function EnviadosTab({ location }: { location: string }) {
  const consulta = useQuery({
    queryKey: ["crm-enviados", location],
    enabled: !!location,
    queryFn: async (): Promise<EnvioCrm[]> => {
      const { data, error } = await rpc("crm_enviados", { p_location: location, p_limite: 200 });
      if (error) throw error;
      return (data?.envios ?? []) as EnvioCrm[];
    },
  });
  const envios = consulta.data ?? [];
  const totales = totalesEnviados(envios);

  return (
    <div className="min-w-0 space-y-4">
      {consulta.error && <Aviso>{errMsg(consulta.error)}</Aviso>}
      {consulta.isLoading && (
        <p className="flex items-center gap-2 text-base text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" /> Cargando envíos…
        </p>
      )}
      {consulta.data && (
        <>
          <section aria-label="Totales del período visible" className="grid gap-3 sm:grid-cols-3">
            <Resumen titulo="Enviados" valor={String(totales.enviados)} detalle="Últimos 200 envíos de la tienda" />
            <Resumen titulo="Abrió catálogo" valor={`${totales.pctAbrio}%`} detalle={`${totales.abrieron} de ${totales.enviados} envíos`} />
            <Resumen titulo="Pidió" valor={`${totales.pctPidio}%`} detalle={`${totales.pidieron} de ${totales.enviados} envíos`} />
          </section>

          {envios.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-8 text-center text-base text-muted-foreground">
              Todavía no hay envíos registrados en esta tienda.
            </p>
          ) : (
            <div className="min-w-0 rounded-lg border border-border bg-card">
              <Table className="min-w-[1180px] text-base">
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Enfoque</TableHead>
                    <TableHead>Bono</TableHead>
                    <TableHead>Asesora</TableHead>
                    <TableHead>Pieza</TableHead>
                    <TableHead>Abrió catálogo</TableHead>
                    <TableHead>Pedido</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {envios.map((envio, i) => (
                    <TableRow key={envio.id ?? `${envio.enviado_en}-${envio.celular}-${i}`}>
                      <TableCell className="whitespace-nowrap">{fechaHoraEnvio(envio.enviado_en)}</TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">{envio.cliente || "Sin nombre"}</p>
                        <p className="text-sm text-muted-foreground">{envio.celular || "—"}</p>
                      </TableCell>
                      <TableCell>{nombreEnfoque(envio.enfoque)}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {envio.bono === null || envio.bono === undefined ? "—" : (
                          <>
                            <p>{formatCOP(envio.bono)}</p>
                            {envio.compra_minima !== null && envio.compra_minima !== undefined && (
                              <p className="text-sm text-muted-foreground">Mín. {formatCOP(envio.compra_minima)}</p>
                            )}
                          </>
                        )}
                      </TableCell>
                      <TableCell>{envio.asesora || "—"}</TableCell>
                      <TableCell>{envio.activacion || "Sin pieza"}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {envio.abrio ? (
                          <span className="font-medium text-emerald-700">
                            ✓ {Number(envio.aperturas) || 0} {Number(envio.aperturas) === 1 ? "apertura" : "aperturas"}
                          </span>
                        ) : "—"}
                      </TableCell>
                      <TableCell>{envio.pidio ? <span className="text-lg font-semibold text-emerald-700">✓</span> : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
