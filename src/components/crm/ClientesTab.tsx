import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCOP } from "@/lib/catalogo";
import { celularOculto, filtrarClientes, type ClienteCrm, type Nivel } from "@/lib/crm-tiendas";
import { useParamsUrl } from "@/components/ecommerce/cambios/useParamsUrl";
import { Aviso } from "./comun";

const CHIP: Record<Nivel, string> = {
  bajo: "bg-slate-100 text-slate-700 border-slate-300",
  medio: "bg-amber-100 text-amber-800 border-amber-300",
  alto: "bg-red-100 text-red-800 border-red-300",
};
const Dato = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="min-w-0">
    <p className="text-xs uppercase tracking-wide text-muted-foreground">{t}</p>
    <p className="text-base font-medium text-foreground">{children}</p>
  </div>
);

export function ClientesTab({ clientes, total, cargando, error, onElegir }: {
  clientes: ClienteCrm[]; total: number; cargando: boolean; error: string | null; onElegir: (c: ClienteCrm) => void;
}) {
  const [sp, cambiar] = useParamsUrl();
  const f = { nivel: sp.get("nivel") ?? "todos", diasMin: sp.get("dmin") ?? "", diasMax: sp.get("dmax") ?? "", q: sp.get("q") ?? "" };
  const lista = filtrarClientes(clientes, f);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Buscar por nombre" placeholder="Buscar por nombre" value={f.q} onChange={(e) => cambiar({ q: e.target.value || null })} className="h-12 pl-10 text-base" />
        </div>
        <div>
          <p className="mb-1 text-sm text-muted-foreground">Nivel</p>
          <Select value={f.nivel} onValueChange={(v) => cambiar({ nivel: v === "todos" ? null : v })}>
            <SelectTrigger aria-label="Nivel" className="h-12 w-36 text-base"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="bajo">Bajo</SelectItem>
              <SelectItem value="medio">Medio</SelectItem>
              <SelectItem value="alto">Alto</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <p className="mb-1 text-sm text-muted-foreground">Días sin comprar</p>
          <div className="flex items-center gap-2">
            <Input aria-label="Días sin comprar desde" inputMode="numeric" placeholder="Desde" value={f.diasMin} onChange={(e) => cambiar({ dmin: e.target.value.replace(/\D/g, "") || null })} className="h-12 w-24 text-base" />
            <span className="text-muted-foreground">a</span>
            <Input aria-label="Días sin comprar hasta" inputMode="numeric" placeholder="Hasta" value={f.diasMax} onChange={(e) => cambiar({ dmax: e.target.value.replace(/\D/g, "") || null })} className="h-12 w-24 text-base" />
          </div>
        </div>
      </div>

      {error && <Aviso>{error}</Aviso>}
      {cargando && <p className="flex items-center gap-2 text-base text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> Cargando clientes…</p>}
      {!cargando && !error && (
        <>
          <p className="text-sm text-muted-foreground">{lista.length} de {total} clientes</p>
          {lista.length === 0 && <p className="rounded-lg border border-dashed border-border p-8 text-center text-base text-muted-foreground">No hay clientes para contactar con estos filtros.</p>}
          <ul className="space-y-2">
            {lista.map((c) => (
              <li key={c.celular}>
                <button
                  type="button"
                  onClick={() => onElegir(c)}
                  className="grid w-full grid-cols-2 items-center gap-x-6 gap-y-3 rounded-lg border border-border bg-card p-4 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:grid-cols-[minmax(0,2fr)_repeat(5,minmax(0,1fr))_auto]"
                >
                  <div className="col-span-2 min-w-0 md:col-span-1">
                    <p className="truncate text-lg font-semibold text-foreground">{c.nombre || "Sin nombre"}</p>
                    <p className="text-base text-muted-foreground">{celularOculto(c.celular)}</p>
                  </div>
                  <Dato t="Compras aquí">{Number(c.compras_aqui) || 0}</Dato>
                  <Dato t="Ticket promedio">{formatCOP(c.ticket)}</Dato>
                  <Dato t="Días sin comprar">{Number(c.dias_sin_compra) || 0}</Dato>
                  <Dato t="Bono sugerido">{formatCOP(c.bono_sugerido)}</Dato>
                  <Dato t="Compra mínima">{formatCOP(c.compra_minima)}</Dato>
                  {c.nivel_bono && <span className={`justify-self-start rounded-full border px-3 py-1 text-sm font-semibold capitalize ${CHIP[c.nivel_bono] ?? CHIP.bajo}`}>{c.nivel_bono}</span>}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
