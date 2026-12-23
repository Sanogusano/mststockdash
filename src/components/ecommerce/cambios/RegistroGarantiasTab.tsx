import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/dashboard/LoadingState";
import { fmtInt } from "@/lib/finanzas-format";
import { hoyBogota, restarDias } from "@/lib/cambios-garantias";
import { COLUMNAS_REGISTRO, filasExcelRegistro, filtrarRegistro, valorCelda, type FilaGarantia } from "@/lib/registro-garantias";
import { exportToXLS } from "@/lib/xls-export";
import { errMsg, useParamsUrl } from "./useParamsUrl";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function RegistroGarantiasTab() {
  const [sp, cambiar] = useParamsUrl();
  const hoy = hoyBogota();
  const hasta = ISO.test(sp.get("rg_hasta") ?? "") ? sp.get("rg_hasta")! : hoy;
  const desde = ISO.test(sp.get("rg_desde") ?? "") ? sp.get("rg_desde")! : restarDias(hasta, 30);
  const buscar = sp.get("rg_q") ?? "";
  const valido = desde <= hasta;

  const q = useQuery({
    queryKey: ["registro-garantias", desde, hasta],
    enabled: valido,
    queryFn: async (): Promise<FilaGarantia[]> => {
      const { data, error } = await (supabase.rpc as any)("registro_garantias", { p_desde: desde, p_hasta: hasta });
      if (error) throw error;
      return (data ?? []) as FilaGarantia[];
    },
  });
  const filas = useMemo(() => filtrarRegistro(q.data ?? [], buscar), [q.data, buscar]);

  return (
    <div className="space-y-4 min-w-0">
      <Card>
        <CardContent className="flex flex-wrap items-end gap-3 p-4">
          <div className="space-y-1">
            <label htmlFor="rg-desde" className="block text-xs text-muted-foreground">Desde</label>
            <Input id="rg-desde" type="date" value={desde} max={hasta} className="h-9 w-[150px]"
              onChange={(e) => e.target.value && cambiar({ rg_desde: e.target.value })} />
          </div>
          <div className="space-y-1">
            <label htmlFor="rg-hasta" className="block text-xs text-muted-foreground">Hasta</label>
            <Input id="rg-hasta" type="date" value={hasta} min={desde} className="h-9 w-[150px]"
              onChange={(e) => e.target.value && cambiar({ rg_hasta: e.target.value })} />
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input aria-label="Buscar en el registro" placeholder="Código, SKU, cliente, pedido…" className="h-9 pl-8"
              value={buscar} onChange={(e) => cambiar({ rg_q: e.target.value || null })} />
          </div>
          <div className="ml-auto flex items-center gap-3">
            {q.data && <span className="text-xs text-muted-foreground">{fmtInt(filas.length)} {filas.length === 1 ? "registro" : "registros"}</span>}
            <Button size="sm" variant="outline" disabled={!filas.length || q.isFetching}
              onClick={() => exportToXLS(filasExcelRegistro(filas), `registro_garantias_${desde}_${hasta}`, "Garantías")}>
              <Download className="h-4 w-4 mr-1" /> Descargar Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {!valido && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">La fecha inicial debe ser anterior a la final.</p>}
      {q.error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">No se pudo cargar el registro de garantías: {errMsg(q.error)}</p>}
      {q.isLoading && <LoadingState rows={6} message="Cargando registro de garantías…" />}

      {q.data && (
        <Card className="min-w-0 overflow-hidden">
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[1500px] text-sm">
              <thead className="bg-muted/30 text-xs text-muted-foreground">
                <tr>{COLUMNAS_REGISTRO.map((c) => <th key={c.key} scope="col" title={c.encabezado} className="whitespace-nowrap px-3 py-2 text-left font-medium">{c.titulo}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filas.map((f, i) => (
                  <tr key={`${f.codigo}-${f.sku}-${i}`} className="align-top">
                    {COLUMNAS_REGISTRO.map((c) => (
                      <td key={c.key} className={c.key === "observaciones" || c.key === "causa" ? "min-w-[220px] px-3 py-2" : "whitespace-nowrap px-3 py-2"}>{valorCelda(f, c) === "" ? "—" : valorCelda(f, c)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filas.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {buscar ? "Ninguna garantía coincide con la búsqueda." : "No hay garantías registradas en estas fechas."}
            </p>
          )}
        </Card>
      )}
    </div>
  );
}
