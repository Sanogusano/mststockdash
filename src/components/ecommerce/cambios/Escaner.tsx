import { useEffect, useRef } from "react";
import { FORMATOS_ESCANER } from "@/lib/recibir-paquetes";

const ID = "lector-guias";

/** Cámara trasera que lee guías (CODE_128, CODE_39, ITF y QR). Al leer vibra, detiene la cámara y entrega el código. */
export function Escaner({ onCodigo, onError }: { onCodigo: (codigo: string) => void; onError: (mensaje: string) => void }) {
  const alLeer = useRef(onCodigo);
  const alFallar = useRef(onError);
  alLeer.current = onCodigo;
  alFallar.current = onError;

  useEffect(() => {
    let cancelado = false;
    let leido = false;
    let lector: { isScanning: boolean; stop: () => Promise<void>; clear: () => void } | null = null;
    const detener = async () => {
      try {
        if (lector?.isScanning) await lector.stop();
        lector?.clear();
      } catch { /* la cámara ya estaba detenida */ }
    };
    (async () => {
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import("html5-qrcode");
        if (cancelado) return;
        const l = new Html5Qrcode(ID, { formatsToSupport: FORMATOS_ESCANER.map((f) => Html5QrcodeSupportedFormats[f]), verbose: false });
        lector = l;
        await l.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: (w: number, h: number) => ({ width: Math.floor(w * 0.9), height: Math.floor(Math.min(h * 0.6, w * 0.5)) }) },
          async (texto: string) => {
            if (leido) return;
            leido = true;
            try { navigator.vibrate?.(100); } catch { /* sin vibración */ }
            await detener();
            alLeer.current(texto);
          },
          () => { /* cuadro sin código */ },
        );
        if (cancelado) await detener();
      } catch (e) {
        if (!cancelado) alFallar.current((e as { message?: string })?.message ?? String(e));
      }
    })();
    return () => { cancelado = true; void detener(); };
  }, []);

  return <div id={ID} data-testid="lector-guias" className="w-full overflow-hidden rounded-lg bg-black min-h-[220px]" />;
}
