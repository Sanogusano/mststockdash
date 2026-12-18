import { useQuery } from "@tanstack/react-query";
import { MousePointerClick, Send, ShoppingBag } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CardRed } from "@/components/dashboard/TarjetasRed";
import { formatCOP } from "@/lib/catalogo";
import { ENFOQUES, fechaHoraEnvio, totalesEnviados } from "@/lib/crm-tiendas";
import { Aviso, EstadoVacio, cargarEnviados, errMsg, useToastError } from "./comun";

const CHIP_ENFOQUE: Record<string, string> = {
  bono: "border-amber-200 bg-amber-50 text-amber-800",
  prepedido: "border-sky-200 bg-sky-50 text-sky-800",
  novedades: "border-slate-200 bg-slate-100 text-slate-700",
};

function ChipEnfoque({ enfoque }: { enfoque: string | null }) {
  if (!enfoque) return <>—</>;
  const label = ENFOQUES.find((e) => e.id === enfoque)?.label ?? enfoque;
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-sm font-medium ${CHIP_ENFOQUE[enfoque] ?? CHIP_ENFOQUE.novedades}`}>{label}</span>;
}

export function EnviadosTab({ location }: { location: string }) {
  const consulta = useQuery({ queryKey: ["crm-enviados", location], enabled: !!location, queryFn: () => cargarEnviados(location) });
  useToastError(consulta.error);
  const envios = consulta.data ?? [];
  const totales = totalesEnviados(envios);

  return (
    <div className="min-w-0 space-y-4">
      {consulta.error && <Aviso>{errMsg(consulta.error)}</Aviso>}
      {consulta.isLoading && (
        <div aria-busy className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      )}
      {consulta.data && (
        <>
          <section aria-label="Totales del período visible" className="grid gap-3 sm:grid-cols-3">
            <CardRed titulo="Enviados" valor={String(totales.enviados)} detalle="Últimos 200 envíos de la tienda" tono="neutral" icon={Send} />
            <CardRed titulo="Abrió catálogo" valor={`${totales.pctAbrio}%`} detalle={`${totales.abrieron} de ${totales.enviados} envíos`} tono="neutral" icon={MousePointerClick} />
            <CardRed titulo="Pidió" valor={`${totales.pctPidio}%`} detalle={`${totales.pidieron} de ${totales.enviados} envíos`} tono="neutral" icon={ShoppingBag} />
          </section>

          {envios.length === 0 ? (
            <EstadoVacio texto="Todavía no hay envíos registrados en esta tienda" />
          ) : (
            <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Table className="min-w-[900px] text-base">
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    {["Fecha", "Cliente", "Enfoque", "Bono", "Asesora", "Pieza", "Abrió catálogo", "Pedido"].map((t) => (
                      <TableHead key={t} className="text-[11px] font-medium uppercase tracking-wider text-slate-600">{t}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {envios.map((envio, i) => (
                    <TableRow key={envio.id ?? `${envio.enviado_en}-${envio.celular}-${i}`}>
                      <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{fechaHoraEnvio(envio.enviado_en)}</TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">{envio.cliente || "Sin nombre"}</p>
                        <p className="text-sm tabular-nums text-muted-foreground">{envio.celular || "—"}</p>
                      </TableCell>
                      <TableCell><ChipEnfoque enfoque={envio.enfoque} /></TableCell>
                      <TableCell className="whitespace-nowrap tabular-nums">
                        {envio.bono === null || envio.bono === undefined ? <span className="text-muted-foreground">—</span> : (
                          <>
                            <p>{formatCOP(envio.bono)}</p>
                            {envio.compra_minima !== null && envio.compra_minima !== undefined && (
                              <p className="text-sm text-muted-foreground">Mín. {formatCOP(envio.compra_minima)}</p>
                            )}
                          </>
                        )}
                      </TableCell>
                      <TableCell>{envio.asesora || <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell>{envio.activacion || <span className="text-muted-foreground">Sin pieza</span>}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {envio.abrio ? (
                          <span className="font-medium tabular-nums text-emerald-700">
                            ✓ {Number(envio.aperturas) || 0} {Number(envio.aperturas) === 1 ? "apertura" : "aperturas"}
                          </span>
                        ) : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                      <TableCell>{envio.pidio ? <span aria-label="Hizo pedido" className="text-lg font-semibold text-emerald-700">✓</span> : <span className="text-muted-foreground">—</span>}</TableCell>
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
