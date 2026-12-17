import { useSearchParams } from "react-router-dom";

/** Lee y cambia parámetros de la URL conservando los demás. */
export function useParamsUrl() {
  const [sp, setSp] = useSearchParams();
  const cambiar = (cambios: Record<string, string | null>) =>
    setSp((prev) => {
      const n = new URLSearchParams(prev);
      Object.entries(cambios).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k)));
      return n;
    }, { replace: true });
  return [sp, cambiar] as const;
}

export const errMsg = (e: unknown) => (e as { message?: string })?.message ?? String(e);
