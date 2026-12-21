import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Check, Copy, Info, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { debeCambiarClave } from "@/lib/cambiar-clave";
import { cn } from "@/lib/utils";
import {
  clavePhilip, filasPhilip, guardarConversacionPhilip, historialPhilip, leerConversacionPhilip,
  leerRespuestaPhilip, nuevoIdPhilip, puedeUsarPhilip,
  type ConsultaPhilip, type MensajePhilip, type RespuestaPhilip,
} from "@/lib/philip";

/** Llama la función sin límite de tiempo propio: Philip puede tardar hasta un minuto. */
async function invocarPhilip(mensajes: { role: string; content: string }[]): Promise<RespuestaPhilip> {
  try {
    const { data, error } = await supabase.functions.invoke("philip", { body: { mensajes } });
    if (error) {
      let cuerpo: Record<string, unknown> = {};
      try {
        const c = await (error as { context?: { json?: () => Promise<unknown> } }).context?.json?.();
        if (c && typeof c === "object") cuerpo = c as Record<string, unknown>;
      } catch { /* respuesta sin JSON */ }
      return leerRespuestaPhilip({ ...cuerpo, ok: false, error: cuerpo.error ?? cuerpo.mensaje ?? cuerpo.message ?? error.message });
    }
    return leerRespuestaPhilip(data);
  } catch (e) {
    return { ok: false, texto: e instanceof Error ? e.message : "No se pudo contactar a Philip.", consultas: [] };
  }
}

const SUGERENCIAS = ["¿Cómo vamos hoy?", "¿Cómo va diciembre contra la meta?", "¿Qué se está vendiendo más esta semana?"];
const FRASES = ["Revisando las ventas…", "Cruzando con el presupuesto…", "Armando la respuesta…"];
const ERROR_HUMANO = "Uy, no pude traer eso ahora. ¿Lo intentamos de nuevo?";

export function saludoPhilip(nombre: string | null | undefined, ahora = new Date()) {
  const hora = Number(new Intl.DateTimeFormat("es-CO", { timeZone: "America/Bogota", hour: "numeric", hourCycle: "h23" }).format(ahora));
  const saludo = hora < 12 ? "Buenos días" : hora < 18 ? "Buenas tardes" : "Buenas noches";
  const primero = nombre?.trim().split(/\s+/)[0];
  return primero ? `${saludo}, ${primero}` : saludo;
}

function Avatar({ tamanho = "panel" }: { tamanho?: "flotante" | "panel" | "pequeno" }) {
  return <img alt="" aria-hidden="true" src={`/philip/philip-avatar-${tamanho === "pequeno" ? 128 : 512}.png`} className={cn("shrink-0 rounded-full object-contain", tamanho === "flotante" ? "h-14 w-14" : tamanho === "pequeno" ? "h-7 w-7" : "h-10 w-10")} />;
}

function Pensando() {
  const [frase, setFrase] = useState(0);
  useEffect(() => {
    const reloj = setInterval(() => setFrase(v => (v + 1) % FRASES.length), 3000);
    return () => clearInterval(reloj);
  }, []);
  return <div role="status" className="flex items-start gap-2.5 text-sm text-muted-foreground">
    <Avatar tamanho="pequeno" />
    <div className="space-y-2 pt-0.5">
      <p>{FRASES[frase]}</p>
      <span className="flex gap-1" aria-hidden="true">{[0, 150, 300].map(d => <span key={d} className="h-1 w-1 animate-bounce rounded-full bg-primary motion-reduce:animate-none" style={{ animationDelay: `${d}ms` }} />)}</span>
    </div>
  </div>;
}

function Markdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 break-words text-sm leading-7 [&_strong]:font-medium [&_p]:mb-3 [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="whitespace-nowrap border-b border-border bg-muted px-2 py-1.5 text-left font-semibold">{children}</th>,
          td: ({ children }) => <td className="whitespace-nowrap border-b border-border/60 px-2 py-1.5 tabular-nums">{children}</td>,
          a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline">{children}</a>,
          h1: ({ children }) => <h3 className="text-base font-semibold">{children}</h3>,
          h2: ({ children }) => <h3 className="text-sm font-semibold">{children}</h3>,
          h3: ({ children }) => <h4 className="text-sm font-semibold">{children}</h4>,
          pre: ({ children }) => <pre className="overflow-x-auto rounded-md bg-muted p-2 font-mono text-xs">{children}</pre>,
          code: ({ children }) => <code className="rounded bg-muted px-1 font-mono text-xs">{children}</code>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

function Calculo({ consultas, texto, error }: { consultas: ConsultaPhilip[]; texto: string; error?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-3">
      <Copiar texto={error ? ERROR_HUMANO : texto} />
      <button
        type="button"
        aria-label="Ver cómo lo calculé"
        title="Ver cómo lo calculé"
        aria-expanded={abierto}
        onClick={() => setAbierto(v => !v)}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      </div>
      {abierto && error && <p className="mt-2 break-words text-xs text-muted-foreground">Error: {texto}</p>}
      {abierto && (
        consultas.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">Philip no registró consultas para esta respuesta.</p>
        ) : (
          <ol className="mt-2 space-y-2">
            {consultas.map((c, i) => (
              <li key={i} className="rounded-md border border-border bg-background p-2 text-xs">
                <p className="font-medium text-foreground">{i + 1}. {c.proposito}</p>
                <p className="mt-0.5 text-muted-foreground">{filasPhilip(c.filas)}</p>
                {c.error && <p className="mt-1 break-words text-destructive">Error: {c.error}</p>}
                {c.sql && (
                  <details className="mt-1.5">
                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">SQL</summary>
                    <pre className="mt-1 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-muted p-2 font-mono text-[11px] leading-snug">{c.sql}</pre>
                  </details>
                )}
              </li>
            ))}
          </ol>
        )
      )}
    </div>
  );
}

function Copiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch { /* el navegador no permitió copiar */ }
  };
  return (
    <button
      type="button"
      onClick={copiar}
      aria-label={copiado ? "Respuesta copiada" : "Copiar respuesta"}
      title={copiado ? "Respuesta copiada" : "Copiar respuesta"}
      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function Burbuja({ m, reintentar, pendiente }: { m: MensajePhilip; reintentar: () => void; pendiente: boolean }) {
  if (m.role === "user") return <div className="flex justify-end">
    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-muted/60 px-3.5 py-2.5 text-sm leading-relaxed text-foreground">{m.content}</div>
  </div>;
  return <div className="flex min-w-0 items-start gap-2.5">
    <Avatar tamanho="pequeno" />
    <div className="min-w-0 flex-1 space-y-2">
      {m.error ? <div role="alert" className="space-y-2 text-sm leading-7 text-foreground">
        <p>{ERROR_HUMANO}</p>
        <Button variant="outline" size="sm" disabled={pendiente} onClick={reintentar}>Reintentar</Button>
      </div> : <Markdown>{m.content}</Markdown>}
      <Calculo consultas={m.consultas ?? []} texto={m.content} error={m.error} />
    </div>
  </div>;
}

function Panel({ userId }: { userId: string }) {
  const clave = clavePhilip(userId);
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<MensajePhilip[]>(() => leerConversacionPhilip(clave));
  const [texto, setTexto] = useState("");
  const [pendiente, setPendiente] = useState(false);
  const perfil = useQuery({
    queryKey: ["philip-perfil", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("user_profiles").select("full_name").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      return data?.full_name ?? null;
    },
    enabled: abierto,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const turno = useRef(0);
  const fin = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { guardarConversacionPhilip(clave, mensajes); }, [clave, mensajes]);
  useEffect(() => { if (abierto) fin.current?.scrollIntoView?.({ block: "end" }); }, [abierto, mensajes, pendiente]);
  useEffect(() => { if (abierto) caja.current?.focus(); }, [abierto]);

  const consultar = async (nuevos: MensajePhilip[]) => {
    setMensajes(nuevos);
    setPendiente(true);
    const mio = ++turno.current;
    const r = await invocarPhilip(historialPhilip(nuevos));
    if (mio !== turno.current) return;
    setMensajes(prev => [...prev, { id: nuevoIdPhilip(), role: "assistant", content: r.texto, error: !r.ok, consultas: r.consultas }]);
    setPendiente(false);
  };

  const enviar = async (contenido: string) => {
    const limpio = contenido.trim();
    if (!limpio || pendiente) return;
    setTexto("");
    await consultar([...mensajes, { id: nuevoIdPhilip(), role: "user", content: limpio }]);
  };

  const reintentar = (id: string) => {
    if (pendiente) return;
    const indice = mensajes.findIndex(m => m.id === id);
    if (indice < 0) return;
    consultar(mensajes.slice(0, indice));
  };

  const nueva = () => {
    turno.current++;
    setMensajes([]);
    setPendiente(false);
    setTexto("");
    caja.current?.focus();
  };

  if (!abierto) {
    return (
      <button
        type="button"
        aria-label="Philip"
        onClick={() => setAbierto(true)}
        className="fixed bottom-4 right-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full shadow-md transition-transform hover:scale-105 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 print:hidden"
      >
        <Avatar tamanho="flotante" />
      </button>
    );
  }

  return (
    <aside
      role="dialog"
      aria-label="Philip, analista de datos de Selliq"
      onKeyDown={e => { if (e.key === "Escape") setAbierto(false); }}
      className="fixed inset-0 z-50 flex flex-col border-border bg-background shadow-2xl sm:left-auto sm:w-[420px] sm:border-l print:hidden"
    >
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Avatar />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground">Philip</h2>
          <p className="text-xs text-muted-foreground">Tu analista en Selliq</p>
        </div>
        <Button variant="ghost" size="sm" onClick={nueva} disabled={mensajes.length === 0 && !pendiente} title="Nueva conversación" className="h-8 w-8 shrink-0 px-0">
          <Plus className="h-3.5 w-3.5" />
          <span className="sr-only">Nueva conversación</span>
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setAbierto(false)} aria-label="Cerrar Philip" className="h-8 w-8 shrink-0">
          <X className="h-4 w-4" />
        </Button>
      </header>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {mensajes.length === 0 && !pendiente && (
          <div className="space-y-3">
            <div className="pb-3 pt-5">
              <p className="text-xl font-medium tracking-tight text-foreground">{saludoPhilip(perfil.data)}</p>
              <p className="mt-2 text-sm text-muted-foreground">¿Qué quieres revisar hoy?</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {SUGERENCIAS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => enviar(s)}
                  className="rounded-full border border-border/60 bg-background px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-muted"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {mensajes.map(m => <Burbuja key={m.id} m={m} pendiente={pendiente} reintentar={() => reintentar(m.id)} />)}
        {pendiente && <Pensando />}
        <div ref={fin} />
      </div>

      <form
        onSubmit={e => { e.preventDefault(); enviar(texto); }}
        className="flex items-end gap-2 border-t border-border p-3"
      >
        <Textarea
          ref={caja}
          value={texto}
          onChange={e => setTexto(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              enviar(texto);
            }
          }}
          rows={2}
          aria-label="Pregunta para Philip"
          placeholder="Escríbele a Philip…"
          className={cn("max-h-40 min-h-[44px] flex-1 resize-none text-sm")}
        />
        <Button type="submit" aria-label="Enviar" title="Enviar" disabled={pendiente || texto.trim() === ""} className="h-11 w-11 shrink-0 rounded-full p-0">
          <ArrowUp className="h-5 w-5" />
        </Button>
      </form>
    </aside>
  );
}

/** Chat flotante de Philip: solo existe para admin y gerencia con sesión lista. */
export function PhilipChat() {
  const { session } = useAuth();
  const role = session?.user?.app_metadata?.role as string | undefined;
  if (!session || !puedeUsarPhilip(role) || debeCambiarClave(session)) return null;
  return <Panel key={session.user.id} userId={session.user.id} />;
}
