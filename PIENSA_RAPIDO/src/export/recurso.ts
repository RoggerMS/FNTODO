import { staticFile } from "remotion";

declare global { interface Window { __RECURSOS__?: Record<string, string> } }

/** Ruta de un recurso público; en el HTML autónomo se usan datos incrustados. */
export const recurso = (p: string) => window.__RECURSOS__?.[p] ?? staticFile(p);
