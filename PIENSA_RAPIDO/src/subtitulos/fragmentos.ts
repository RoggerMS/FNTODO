import type { Linea } from "../motor/linea";

export type Color = "amarillo" | "rojo";
export type Destacado = { frase: string; color: Color };
export type PalabraS = { t: string; a: number; b: number; color?: Color };
export type Fragmento = { palabras: PalabraS[]; a: number; b: number; voz: string };

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");

const LIBRES = new Set(["a", "de", "la", "el", "y", "o", "un", "una", "tu", "su", "en", "que", "te", "ha", "no", "los", "con"]);

/** Divide la narración en fragmentos breves y marca las expresiones destacadas. */
export function fragmentos(l: Linea, destacados: Destacado[], maxCars = 20): Fragmento[] {
  const pats = destacados.map((d) => ({ w: d.frase.split(/\s+/).map(norm), c: d.color }));
  const res: Fragmento[] = [];
  for (const f of l.frases) {
    const ws: (PalabraS & { grupo: number })[] = f.palabras.map((p) => ({ t: p.t, a: f.inicio + p.a, b: f.inicio + p.b, grupo: -1 }));
    ws.forEach((_, i) => {
      for (const p of pats) if (p.w.every((w, k) => ws[i + k] && norm(ws[i + k].t) === w)) {
        p.w.forEach((_, k) => { ws[i + k].color = p.c; ws[i + k].grupo = i; });
      }
    });
    let cur: typeof ws = [];
    const cerrar = () => { if (cur.length) res.push({ palabras: cur, a: cur[0].a, b: cur[cur.length - 1].b, voz: f.voz }); cur = []; };
    for (let i = 0; i < ws.length; i++) {
      const w = ws[i], prev = cur[cur.length - 1];
      const largo = cur.reduce((s, x) => s + x.t.length + 1, 0) + w.t.length;
      const mismo = prev && prev.grupo >= 0 && prev.grupo === w.grupo;
      if (prev && !mismo) {
        const corte = prev.grupo >= 0 || w.grupo >= 0 || /[.,!?;:]$/.test(prev.t) || w.a - prev.b > 0.3;
        if (corte) cerrar();
        else if (largo > maxCars || cur.length >= 4) {
          // no dejar artículos ni preposiciones sueltos al final
          const lleva: typeof ws = [];
          while (cur.length > 1 && LIBRES.has(norm(cur[cur.length - 1].t))) lleva.unshift(cur.pop()!);
          cerrar(); cur = lleva;
        }
      }
      cur.push(w);
    }
    cerrar();
  }
  res.forEach((r, i) => {
    const sig = res[i + 1];
    r.b = Math.max(r.b, r.a + 0.35);
    r.b = sig ? Math.min(r.b + 0.25, sig.a) : r.b + 0.3;
    if (sig && sig.a - r.b < 0.12) r.b = sig.a;
  });
  return res;
}
