import { aReal, type Linea } from "../motor/linea";
import bib from "./biblioteca.json";

export type Efecto = keyof typeof bib;
/** Evento sonoro anclado al tiempo de diseño de una escena. */
export type Cue = { e: number; t: number; s: Efecto; v: number; d?: number; fi?: number; fo?: number; solo?: boolean };
/** Silencio dramático del ambiente en tiempo de diseño. */
export type Silencio = { e: number; a: number; b: number; k?: number };

export type PistaMezcla = { src: string; inicio: number; dur: number; vol: number; fadeIn: number; fadeOut: number; voz: boolean; loop: boolean; bus: "voz" | "fondo" | "solo" };
export type Mezcla = { dur: number; pistas: PistaMezcla[]; silencios: { a: number; b: number; k: number }[] };

export const cue = (e: number, t: number, s: Efecto, v: number, o: Partial<Cue> = {}): Cue => ({ e, t, s, v, ...o });
/** Repite un efecto a intervalos regulares. */
export function serie(e: number, a: number, b: number, cada: number, s: Efecto, v: number, o: Partial<Cue> = {}): Cue[] {
  const r: Cue[] = [];
  for (let t = a; t < b - 1e-6; t += cada) r.push(cue(e, t, s, v, o));
  return r;
}

/** Convierte los eventos de diseño en pistas con tiempos reales de la línea de tiempo. */
export function planificarMezcla(l: Linea, ep: string, cues: Cue[], silencios: Silencio[] = []): Mezcla {
  const esc = (n: number) => l.escenas.find((x) => x.n === n)!;
  const pistas: PistaMezcla[] = l.frases.map((f) => ({ src: `${ep}/voz/${f.id}.mp3`, inicio: f.inicio, dur: f.dur, vol: 1, fadeIn: 0, fadeOut: 0, voz: true, loop: false, bus: "voz" as const }));
  for (const c of cues) {
    const E = esc(c.e);
    const inicio = aReal(E, c.t);
    let dur = bib[c.s];
    if (c.d) {
      const fin = c.t + c.d;
      dur = (fin <= E.dur ? aReal(E, fin) : E.fin + (fin - E.dur)) - inicio;
    }
    dur = Math.min(dur, l.dur - inicio);
    if (dur <= 0) continue;
    pistas.push({ src: `sfx/${c.s}.mp3`, inicio, dur, vol: c.v, fadeIn: c.fi ?? 0, fadeOut: c.fo ?? (c.d ? 0.25 : 0), loop: !!c.d, voz: false, bus: c.solo ? "solo" : "fondo" });
  }
  return { dur: l.dur, pistas, silencios: silencios.map((s) => ({ a: aReal(esc(s.e), s.a), b: aReal(esc(s.e), s.b), k: s.k ?? 0 })) };
}
