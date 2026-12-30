import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TOOLTIP_COSTO } from "@/lib/costos-comerciales";
import { createPortal } from "react-dom";

export function EtiquetaCosto({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1">
    {children}
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" aria-label={`Información de ${children}`} className="text-muted-foreground normal-case shrink-0" onClick={(e) => e.stopPropagation()}>ⓘ</button>
        </TooltipTrigger>
        {createPortal(<TooltipContent className="max-w-[min(360px,calc(100vw-32px))] text-xs normal-case tracking-normal font-normal">{TOOLTIP_COSTO}</TooltipContent>, document.body)}
      </Tooltip>
    </TooltipProvider>
  </span>;
}