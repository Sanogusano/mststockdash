import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { exportCumplimientoDiarioXLS, fechaDefaultExcel } from "@/lib/cumplimiento-xls-export";

export function ExportarCumplimientoDiario({ anio, mes }: { anio: number; mes: number }) {
  const [fecha, setFecha] = useState(() => fechaDefaultExcel(anio, mes));
  const [abierto, setAbierto] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const desde = new Date(anio, mes - 1, 1), hasta = new Date(anio, mes, 0);
  const seleccion = new Date(`${fecha}T12:00:00`);
  async function descargar() {
    setDescargando(true);
    try { await exportCumplimientoDiarioXLS(fecha); }
    catch (error) { toast.error((error as { message?: string })?.message || "No se pudo descargar el reporte diario"); }
    finally { setDescargando(false); }
  }
  return <div className="flex flex-wrap items-center gap-2">
    <Popover open={abierto} onOpenChange={setAbierto}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" aria-label="Fecha del Excel" disabled={descargando} className="gap-2">
          <CalendarIcon className="h-4 w-4" />{format(seleccion, "dd MMM yyyy", { locale: es })}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar mode="single" selected={seleccion} defaultMonth={seleccion} locale={es} weekStartsOn={1}
          fromDate={desde} toDate={hasta} disabled={[{ before: desde }, { after: hasta }]}
          onSelect={dia => { if (dia) { setFecha(format(dia, "yyyy-MM-dd")); setAbierto(false); } }}
          initialFocus className="p-3 pointer-events-auto" />
      </PopoverContent>
    </Popover>
    <Button variant="outline" size="sm" className="gap-2" onClick={descargar} disabled={descargando}>
      <FileSpreadsheet className="h-4 w-4" />{descargando ? "Generando Excel…" : "Generar Excel"}
    </Button>
  </div>;
}
