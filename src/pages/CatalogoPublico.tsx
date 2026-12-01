import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, Minus, Plus, ShoppingBag, SlidersHorizontal, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  FILTROS_VACIOS, RANGOS_PRECIO, UMBRAL_FILTROS, emailValido, filtrarProductos, hayFiltros, mensajePedidoRegistrado,
  normalizarCelular, opcionesFiltros, waNumero, type FiltrosPublicos, type OrdenPublico, type PedidoRegistrado,
} from "@/lib/catalogo-publico";
import {
  agregarProductoAlPedido,
  cambiarCantidadPedido,
  formatCOP,
  totalPedido,
  unidadesPedido,
  type PedidoItem,
} from "@/lib/catalogo";
import { imagenReducida } from "@/lib/catalogo-export";
import logo from "@/assets/monastery-logo-white.png";

type Talla = { sku: string; talla: string; disponible: number; ultimas: boolean };
type Prod = {
  product_id: string; nombre: string; color: string | null; imagen: string | null; precio: number; precio_antes: number | null;
  pct_descuento: number | null; categoria?: string | null; genero?: string | null; disponible: number; agotado: boolean; ultimas_unidades: boolean; vendidas_24h: number; vendidas_7d: number; tallas: Talla[];
};
type Resp = { estado: "activo" | "vencido" | "no_existe"; titulo?: string; expira_en?: string; whatsapp?: string; productos?: Prod[]; total?: number; agotados?: number };

const WEB = "https://monasterycouture.com";
const waUrl = (num: string | undefined, txt: string) => `https://wa.me/${(num ?? "").replace(/\D/g, "")}?text=${encodeURIComponent(txt)}`;

function leerPedidoLocal(slug: string): PedidoItem[] {
  try {
    const valor = JSON.parse(localStorage.getItem(`pedido_catalogo_${slug}`) ?? "[]");
    return Array.isArray(valor) ? valor as PedidoItem[] : [];
  } catch {
    return [];
  }
}

export function restante(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <FranjaLogo />
      <div className="mx-auto max-w-xl px-3 pb-10">{children}
        <p className="mt-8 text-center text-xs text-muted-foreground">Precios y disponibilidad sujetos a cambio</p>
      </div>
    </div>
  );
}
/** Franja negra superior con el logo oficial blanco, centrado. */
const FranjaLogo = () => (
  <div className="bg-black py-4">
    <div className="flex justify-center"><img src={logo} alt="MONASTERY" className="h-12 w-auto object-contain sm:h-14" /></div>
  </div>
);

export default function CatalogoPublicoPage() {
  const { slug = "" } = useParams();
  const [d, setD] = useState<Resp | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ahora, setAhora] = useState(Date.now());
  const [pedido, setPedido] = useState<PedidoItem[]>(() => leerPedidoLocal(slug));
  const [pedidoAbierto, setPedidoAbierto] = useState(false);
  const [filtros, setFiltros] = useState<FiltrosPublicos>(FILTROS_VACIOS);
  const [formAbierto, setFormAbierto] = useState(false);
  const [enviado, setEnviado] = useState<{ r: PedidoRegistrado; url: string } | null>(null);

  useEffect(() => {
    document.title = "Catálogo Monastery";
    supabase.rpc("catalogo_publico", { p_slug: slug }).then(({ data, error }) => {
      if (error) setErr(error.message); else setD(data as unknown as Resp);
    });
  }, [slug]);
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    try { localStorage.setItem(`pedido_catalogo_${slug}`, JSON.stringify(pedido)); } catch { /* El pedido sigue disponible durante esta visita. */ }
  }, [pedido, slug]);

  const todos = useMemo(() => d?.productos ?? [], [d]);
  const conFiltros = todos.length > UMBRAL_FILTROS;
  const opciones = useMemo(() => opcionesFiltros(todos), [todos]);
  const productos = useMemo(() => filtrarProductos(todos, conFiltros ? filtros : FILTROS_VACIOS), [todos, filtros, conFiltros]);
  const disponibilidad = useMemo(() => new Map(
    (d?.productos ?? []).flatMap((p) => p.tallas.map((t) => [t.sku, Number(t.disponible) || 0] as const)),
  ), [d]);

  const agregar = (p: Prod, talla: Talla) => {
    const resultado = agregarProductoAlPedido(pedido, p, talla);
    if (!resultado.agregado) {
      toast.error("No hay más unidades de esa talla");
      return false;
    }
    setPedido(resultado.pedido);
    toast.success("Agregado al pedido");
    return true;
  };
  const cambiarCantidad = (item: PedidoItem, delta: number) => {
    const disponible = disponibilidad.get(item.sku) ?? 0;
    if (delta > 0 && item.cantidad >= disponible) {
      toast.error("No hay más unidades de esa talla");
      return;
    }
    setPedido((actual) => cambiarCantidadPedido(actual, item.sku, delta, disponible));
  };
  const eliminar = (sku: string) => {
    const siguiente = pedido.filter((item) => item.sku !== sku);
    setPedido(siguiente);
    if (!siguiente.length) setPedidoAbierto(false);
  };

  if (err) return <Shell><p className="text-center text-sm text-destructive">{err}</p></Shell>;
  if (!d) return <Shell><p className="text-center text-sm text-muted-foreground">Cargando catálogo…</p></Shell>;

  if (d.estado === "no_existe") return (
    <Shell>
      <div className="mt-16 space-y-4 text-center">
        <h1 className="text-xl font-semibold">Este catálogo no existe</h1>
        <Button asChild variant="outline"><a href={WEB}>Ir a monasterycouture.com</a></Button>
      </div>
    </Shell>
  );
  const vencidoPorReloj = d.expira_en ? new Date(d.expira_en).getTime() <= ahora : false;
  if (d.estado === "vencido" || vencidoPorReloj) return (
    <Shell>
      <div className="mt-16 space-y-4 text-center">
        <h1 className="text-lg font-semibold">Este catálogo ya venció. Muchos de estos productos ya no están disponibles o cambiaron de precio.</h1>
        <div className="flex flex-col gap-2">
          <Button asChild className="bg-success text-success-foreground hover:bg-success/90">
            <a href={waUrl(d.whatsapp, "Hola, abrí un catálogo vencido y quiero ver qué hay disponible")} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a>
          </Button>
          <Button asChild variant="outline"><a href={WEB}>Ir a monasterycouture.com</a></Button>
        </div>
      </div>
    </Shell>
  );

  const ms = new Date(d.expira_en!).getTime() - ahora;
  const total = totalPedido(pedido);
  const enviarPedido = () => { setPedidoAbierto(false); setFormAbierto(true); };
  const registrado = (r: PedidoRegistrado, cliente: string) => {
    supabase.rpc("catalogo_publico_clic", { p_slug: slug }).then(() => undefined, () => undefined);
    const url = `https://wa.me/${waNumero(r.whatsapp || d.whatsapp)}?text=${encodeURIComponent(mensajePedidoRegistrado(r, cliente))}`;
    setEnviado({ r, url });
    setFormAbierto(false);
    setPedido([]);
    if (Number(r.ajustados) > 0) {
      toast.warning("Algunas tallas tenían menos unidades disponibles; ajustamos las cantidades.");
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <FranjaLogo />
      <div className={cn("sticky top-0 z-10 px-3 py-2 text-center text-sm font-medium", ms < 6 * 3600e3 ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background")}>
        Este catálogo vence en {restante(ms)}
      </div>
      <div className="mx-auto max-w-xl px-3 pb-10">
        {d.titulo && <h1 className="mb-3 text-center text-base font-semibold">{d.titulo}</h1>}
        {(d.agotados ?? 0) > 0 && (
          <p className="mb-3 rounded-md border border-border bg-muted px-3 py-2 text-center text-xs text-muted-foreground">
            {d.agotados} productos de este catálogo ya se agotaron.
          </p>
        )}
        {enviado && (
          <div className="mb-3 rounded-lg border border-success bg-success/10 p-3 text-center">
            <p className="flex items-center justify-center gap-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-success" />Pedido {enviado.r.consecutivo} enviado</p>
            <Button asChild size="sm" className="mt-2 bg-success text-success-foreground hover:bg-success/90">
              <a href={enviado.url} target="_blank" rel="noreferrer">Abrir WhatsApp de nuevo</a>
            </Button>
          </div>
        )}
        {conFiltros && <BarraFiltros f={filtros} setF={setFiltros} opciones={opciones} total={productos.length} />}
        {conFiltros && productos.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No hay productos con esos filtros</p>}
        <div className={cn("grid grid-cols-2 gap-3", pedido.length > 0 && "pb-24")}>
          {productos.map((p) => <Tarjeta key={p.product_id} p={p} onAgregar={(talla) => agregar(p, talla)} />)}
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">Precios y disponibilidad sujetos a cambio</p>
      </div>

      {pedido.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setPedidoAbierto(true)}
            className="fixed inset-x-0 bottom-0 z-40 flex min-h-14 items-center justify-center gap-2 bg-foreground px-4 py-3 text-sm font-semibold text-background shadow-lg"
          >
            <ShoppingBag className="h-5 w-5" />
            Ver pedido ({unidadesPedido(pedido)} productos) · {formatCOP(total)}
          </button>
          <Sheet open={pedidoAbierto} onOpenChange={setPedidoAbierto}>
            <SheetContent side="bottom" className="mx-auto max-h-[85vh] w-full max-w-xl overflow-y-auto p-4 sm:p-6">
              <SheetHeader>
                <SheetTitle>Tu pedido</SheetTitle>
                <SheetDescription className="sr-only">Revisa los productos y las cantidades de tu pedido.</SheetDescription>
              </SheetHeader>
              <div className="divide-y divide-border">
                {pedido.map((item) => {
                  const disponible = disponibilidad.get(item.sku) ?? 0;
                  return (
                    <div key={item.sku} className="flex gap-3 py-4">
                      {item.imagen ? (
                        <img src={imagenReducida(item.imagen)} alt={item.nombre} className="h-20 w-16 shrink-0 rounded object-cover" />
                      ) : <div className="h-20 w-16 shrink-0 rounded bg-muted" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-tight">{item.nombre}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{[item.color, `Talla ${item.talla}`].filter(Boolean).join(" · ")}</p>
                        <p className="mt-1 text-sm font-medium">{formatCOP(item.precio)} c/u</p>
                        <div className="mt-2 flex items-center gap-2">
                          <Button type="button" variant="outline" size="icon" className="h-8 w-8" disabled={item.cantidad <= 1} onClick={() => cambiarCantidad(item, -1)} aria-label={`Quitar una unidad de ${item.nombre}`}>
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-6 text-center text-sm font-semibold">{item.cantidad}</span>
                          <Button type="button" variant="outline" size="icon" className="h-8 w-8" disabled={item.cantidad >= disponible} onClick={() => cambiarCantidad(item, 1)} aria-label={`Agregar una unidad de ${item.nombre}`}>
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button type="button" variant="ghost" size="icon" className="ml-auto h-8 w-8 text-destructive" onClick={() => eliminar(item.sku)} aria-label={`Eliminar ${item.nombre}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between border-t border-border py-4 text-base font-bold">
                <span>Total</span><span>{formatCOP(total)}</span>
              </div>
              <Button className="w-full bg-success text-success-foreground hover:bg-success/90" size="lg" onClick={enviarPedido}>
                Enviar pedido
              </Button>
              <Button variant="outline" className="mt-2 w-full" onClick={() => setPedidoAbierto(false)}>Seguir comprando</Button>
            </SheetContent>
          </Sheet>
        </>
      )}
      <FormularioPedido abierto={formAbierto} onOpenChange={setFormAbierto} slug={slug} pedido={pedido} onRegistrado={registrado} />
    </div>
  );
}

function FormularioPedido({ abierto, onOpenChange, slug, pedido, onRegistrado }: {
  abierto: boolean; onOpenChange: (v: boolean) => void; slug: string; pedido: PedidoItem[];
  onRegistrado: (r: PedidoRegistrado, cliente: string) => void;
}) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [cel, setCel] = useState("");
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const confirmar = async () => {
    const n = nombre.trim().slice(0, 120);
    const celular = normalizarCelular(cel);
    const e: Record<string, string> = {};
    if (!n) e.nombre = "Escribe tu nombre completo";
    if (!emailValido(email) || email.length > 255) e.email = "Escribe un correo válido";
    if (!celular) e.cel = "Celular de 10 dígitos que empiece por 3";
    setErrores(e);
    if (Object.keys(e).length || !celular || enviando) return;
    setEnviando(true);
    const { data, error } = await supabase.rpc("catalogo_pedido_registrar", {
      p_slug: slug, p_nombre: n, p_email: email.trim(), p_celular: celular,
      p_items: pedido.map((i) => ({ sku: i.sku, cantidad: i.cantidad })),
    });
    setEnviando(false);
    if (error) { toast.error(error.message); return; }
    onRegistrado(data as unknown as PedidoRegistrado, n);
  };
  return (
    <Dialog open={abierto} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Enviar pedido</DialogTitle>
          <DialogDescription>Una asesora te contactará por WhatsApp para confirmar la dirección y el método de pago.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label htmlFor="pp-nombre">Nombre completo</Label>
            <Input id="pp-nombre" value={nombre} maxLength={120} onChange={(ev) => setNombre(ev.target.value)} autoComplete="name" />
            {errores.nombre && <p className="text-xs text-destructive">{errores.nombre}</p>}</div>
          <div className="space-y-1"><Label htmlFor="pp-email">Correo</Label>
            <Input id="pp-email" type="email" value={email} maxLength={255} onChange={(ev) => setEmail(ev.target.value)} autoComplete="email" />
            {errores.email && <p className="text-xs text-destructive">{errores.email}</p>}</div>
          <div className="space-y-1"><Label htmlFor="pp-cel">Celular</Label>
            <Input id="pp-cel" type="tel" inputMode="tel" value={cel} maxLength={20} placeholder="300 123 4567" onChange={(ev) => setCel(ev.target.value)} autoComplete="tel" />
            {errores.cel && <p className="text-xs text-destructive">{errores.cel}</p>}</div>
        </div>
        <DialogFooter>
          <Button className="w-full bg-success text-success-foreground hover:bg-success/90" disabled={enviando} onClick={confirmar}>
            {enviando ? "Enviando…" : "Confirmar pedido"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={cn("whitespace-nowrap rounded-full border px-3 py-1 text-xs", on ? "border-foreground bg-foreground text-background" : "border-border bg-background")}>
      {children}
    </button>
  );
}

function BarraFiltros({ f, setF, opciones, total }: {
  f: FiltrosPublicos; setF: (f: FiltrosPublicos) => void; total: number;
  opciones: { categorias: string[]; tallas: string[]; colores: string[]; generos: string[] };
}) {
  const [abierto, setAbierto] = useState(false);
  const toggle = <K extends "categorias" | "tallas" | "colores" | "generos" | "precios">(k: K, v: FiltrosPublicos[K][number]) => {
    const arr = f[k] as string[];
    setF({ ...f, [k]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] });
  };
  const n = f.categorias.length + f.tallas.length + f.colores.length + f.generos.length + f.precios.length;
  const grupo = (titulo: string, items: { v: string; label: string; on: boolean; k: "categorias" | "tallas" | "colores" | "generos" | "precios" }[]) =>
    items.length > 0 && (
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-muted-foreground">{titulo}</p>
        <div className="flex flex-wrap gap-1.5">{items.map((i) => <Chip key={i.v} on={i.on} onClick={() => toggle(i.k, i.v as never)}>{i.label}</Chip>)}</div>
      </div>
    );
  return (
    <div className="sticky top-9 z-[5] -mx-3 mb-3 border-b border-border bg-background/95 px-3 py-2 backdrop-blur">
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto}>
          <SlidersHorizontal className="mr-1 h-4 w-4" />Filtrar{n > 0 ? ` · ${n}` : ""}
        </Button>
        <select aria-label="Orden" value={f.orden} onChange={(e) => setF({ ...f, orden: e.target.value as OrdenPublico })}
          className="h-9 rounded-md border border-input bg-background px-2 text-sm">
          <option value="vendidos">Más vendidos</option>
          <option value="precio">Menor precio</option>
          <option value="descuento">Mayor descuento</option>
        </select>
        <span className="ml-auto text-xs text-muted-foreground">{total} productos</span>
      </div>
      {abierto && (
        <div className="mt-3 max-h-[60vh] space-y-3 overflow-y-auto pb-1">
          {grupo("Categoría", opciones.categorias.map((v) => ({ v, label: v, on: f.categorias.includes(v), k: "categorias" })))}
          {grupo("Talla", opciones.tallas.map((v) => ({ v, label: v, on: f.tallas.includes(v), k: "tallas" })))}
          {grupo("Color", opciones.colores.map((v) => ({ v, label: v, on: f.colores.includes(v), k: "colores" })))}
          {opciones.generos.length > 1 && grupo("Género", opciones.generos.map((v) => ({ v, label: v, on: f.generos.includes(v), k: "generos" })))}
          {grupo("Precio", RANGOS_PRECIO.map((r) => ({ v: r.id, label: r.label, on: f.precios.includes(r.id), k: "precios" })))}
        </div>
      )}
      {hayFiltros(f) && (
        <button type="button" className="mt-2 text-xs font-medium underline" onClick={() => setF({ ...FILTROS_VACIOS, orden: f.orden })}>Limpiar filtros</button>
      )}
    </div>
  );
}

function Tarjeta({ p, onAgregar }: { p: Prod; onAgregar: (talla: Talla) => boolean }) {
  const [talla, setTalla] = useState<Talla | null>(null);
  const pct = Math.round(Number(p.pct_descuento) || 0);
  const antes = p.precio_antes && Number(p.precio_antes) > Number(p.precio) ? p.precio_antes : null;
  const agregar = () => {
    if (!talla) return;
    if (onAgregar(talla)) setTalla(null);
  };
  return (
    <div className={cn("flex flex-col overflow-hidden rounded-lg border border-border bg-card", p.agotado && "opacity-60 grayscale")}>
      <div className="relative aspect-[4/5] bg-muted">
        {p.imagen && <img src={imagenReducida(p.imagen)} alt={p.nombre} loading="lazy" className="h-full w-full object-cover" />}
        {pct > 0 && !p.agotado && <span className="absolute left-2 top-2 rounded bg-destructive px-1.5 py-0.5 text-xs font-bold text-destructive-foreground">-{pct}%</span>}
        {p.agotado && <span className="absolute inset-0 m-auto h-fit w-fit -rotate-12 rounded border-2 border-foreground px-3 py-1 text-sm font-bold tracking-widest text-foreground bg-background/80">AGOTADO</span>}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-2">
        <p className="text-sm font-semibold leading-tight">{p.nombre}</p>
        {p.color && <p className="text-xs text-muted-foreground">{p.color}</p>}
        <div className="flex items-baseline gap-1.5">
          <span className="text-lg font-bold">{formatCOP(p.precio)}</span>
          {antes && <span className="text-xs text-muted-foreground line-through">{formatCOP(antes)}</span>}
        </div>
        {!p.agotado && p.vendidas_24h > 0 && <p className="text-[11px] font-medium text-destructive">🔥 {p.vendidas_24h} vendidas en las últimas 24 h</p>}
        {!p.agotado && p.ultimas_unidades && <p className="text-[11px] font-medium text-warning-foreground">¡Últimas {p.disponible} unidades!</p>}
        {!p.agotado && (
          <>
            <div className="mt-1 flex flex-wrap gap-1">
              {p.tallas.map((t) => {
                const off = !(t.disponible > 0);
                return (
                  <button key={t.sku} disabled={off} onClick={() => setTalla(t)}
                    className={cn("rounded border px-1.5 py-0.5 text-xs",
                      off ? "border-border text-muted-foreground line-through" : talla?.sku === t.sku ? "border-foreground bg-foreground text-background" : "border-border")}>
                    {t.talla}{!off && t.ultimas ? <span className="ml-1 text-[10px]">quedan {t.disponible}</span> : null}
                  </button>
                );
              })}
            </div>
            <Button size="sm" disabled={!talla} onClick={agregar} className="mt-auto bg-success text-success-foreground hover:bg-success/90">
              {talla ? "Agregar al pedido" : "Elige tu talla"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
