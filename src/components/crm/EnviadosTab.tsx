import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MousePointerClick, Send, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CardRed } from "@/components/dashboard/TarjetasRed";
import { formatCOP } from "@/lib/catalogo";
import { ENFOQUES, TEXTO_ANULAR, fechaHoraEnvio, totalesEnviados, type EnvioCrm } from "@/lib/crm-tiendas";
import { Aviso, EstadoVacio, cargarEnviados, errMsg, rpc, useToastError } from "./comun";

const CHIP_ENFOQUE: Record<string, string> = {
  bono: "border-amber-200 bg-amber-50 text-amber-800",
  prepedido: "border-sky-200 bg-sky-50 text-sky-800",
  novedades: "border-slate-200 bg-slate-100 text-slate-700",
  especial: "border-violet-200 bg-violet-50 text-violet-800",
};

function ChipEnfoque({ enfoque, instruccion }: { enfoque: string | null; instruccion?: string | null }) {
  if (!enfoque) return <>—</>;
  const label = ENFOQUES.find((e) => e.id === enfoque)?.label ?? enfoque;
  // La instrucción solo se muestra si viene en el registro; nunca se reconstruye aquí.
  const texto = enfoque === "especial" ? (instruccion ?? "").trim() : "";
  const chip = (
    <span tabIndex={texto ? 0 : undefined} className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-sm font-medium ${CHIP_ENFOQUE[enfoque] ?? CHIP_ENFOQUE.novedades}`}>{label}</span>
  );
  if (!texto) return chip;
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>{chip}</TooltipTrigger>
        <TooltipContent className="max-w-xs whitespace-pre-wrap text-sm">{texto}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function EnviadosTab({ location }: { location: string }) {
  const consulta = useQuery({ queryKey: ["crm-enviados", location], enabled: !!location, queryFn: () => cargarEnviados(location) });
  useToastError(consulta.error);
  const envios = consulta.data ?? [];
  const totales = totalesEnviados(envios);
  const qc = useQueryClient();
  const [porAnular, setPorAnular] = useState<EnvioCrm | null>(null);
  const anular = useMutation({
    mutationFn: async (id: EnvioCrm["id"]) => {
      const { error } = await rpc("crm_anular_envio", { p_id: id });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Envío anulado");
      // El cliente vuelve a la lista y el envío deja de contar en el límite.
      for (const k of ["crm-enviados", "crm-freno", "crm-segmento"]) qc.invalidateQueries({ queryKey: [k, location] });
    },
    onError: (e) => toast.error(errMsg(e)),
    onSettled: () => setPorAnular(null),
  });
  const chip = "inline-block whitespace-nowrap rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700";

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
            <CardRed titulo="Enviados" valor={String(totales.enviados)} detalle="Últimos 200 envíos, sin pruebas ni anulados" tono="neutral" icon={Send} />
            <CardRed titulo="Abrió catálogo" valor={`${totales.pctAbrio}%`} detalle={`${totales.abrieron} de ${totales.enviados} envíos`} tono="neutral" icon={MousePointerClick} />
            <CardRed titulo="Pidió" valor={`${totales.pctPidio}%`} detalle={`${totales.pidieron} de ${totales.enviados} envíos`} tono="neutral" icon={ShoppingBag} />
          </section>

          {envios.length === 0 ? (
            <EstadoVacio texto="Todavía no hay envíos registrados en esta tienda" />
          ) : (
            <div className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Table className="min-w-[1000px] text-base">
                <TableHeader>
                  <TableRow className="bg-slate-50 hover:bg-slate-50">
                    {["Fecha", "Cliente", "Enfoque", "Bono", "Asesora", "Pieza", "Abrió catálogo", "Pedido", "Acción"].map((t) => (
                      <TableHead key={t} className="text-[11px] font-medium uppercase tracking-wider text-slate-600">{t}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {envios.map((envio, i) => (
                    <TableRow key={envio.id ?? `${envio.enviado_en}-${envio.celular}-${i}`} className={cn(envio.anulado && "text-muted-foreground [&_p]:line-through [&_td>span]:line-through")}>
                      <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">{fechaHoraEnvio(envio.enviado_en)}</TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">{envio.cliente || "Sin nombre"}</p>
                        <p className="text-sm tabular-nums text-muted-foreground">{envio.celular || "—"}</p>
                        {(envio.es_prueba || envio.anulado) && (
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                            {envio.es_prueba && <span className={chip}>Prueba</span>}
                            {envio.anulado && <span className={chip}>Anulado</span>}
                            {envio.anulado && envio.anulado_por && <span>por {envio.anulado_por}</span>}
                          </div>
                        )}
                      </TableCell>
                      <TableCell><ChipEnfoque enfoque={envio.enfoque} instruccion={envio.instruccion} /></TableCell>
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
                      <TableCell>
                        {envio.puede_anular && envio.id !== undefined && (
                          <Button type="button" variant="outline" className="h-10 text-base" onClick={() => setPorAnular(envio)}>Anular</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}
      <AlertDialog open={!!porAnular} onOpenChange={(o) => !o && !anular.isPending && setPorAnular(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Anular el envío a {porAnular?.cliente || "este cliente"}</AlertDialogTitle>
            <AlertDialogDescription className="text-base">{TEXTO_ANULAR}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={anular.isPending}>No anular</AlertDialogCancel>
            <AlertDialogAction disabled={anular.isPending} onClick={(e) => { e.preventDefault(); if (porAnular) anular.mutate(porAnular.id); }}>Sí, anular</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
