/** Línea de tiempo adaptable a la voz.
 * Cada escena se anima en su "tiempo de diseño". Los puntos de anclaje unen ese tiempo con el inicio
 * real de cada frase. Si la voz cambia de duración, la escena se estira o comprime tramo a tramo. */

export type Palabra = { t: string; a: number; b: number };
export type VozLinea = { dur: number; palabras: Palabra[]; env: number[] };
export type LineaGuion = { id: string; escena: number; voz: string; texto: string };
export type EscenaDef = {
  n: number; titulo: string; dur: number;
  /** instante de diseño en que empieza cada frase */
  frases: Record<string, number>;
};

export type Frase = LineaGuion & VozLinea & { inicio: number; fin: number };
export type EscenaT = EscenaDef & { inicio: number; fin: number; anclas: [number, number][] };
export type Linea = { escenas: EscenaT[]; frases: Frase[]; dur: number };

export function construirLinea(defs: EscenaDef[], guion: LineaGuion[], voz: Record<string, VozLinea>, ref: Record<string, number>, hueco = 0.12): Linea {
  let t0 = 0;
  const escenas: EscenaT[] = [], frases: Frase[] = [];
  for (const d of defs) {
    const ls = guion.filter((l) => l.escena === d.n).sort((a, b) => d.frases[a.id] - d.frases[b.id]);
    const anclas: [number, number][] = [[0, 0]];
    let desfase = 0;
    ls.forEach((l, i) => {
      const v = voz[l.id];
      const dis = d.frases[l.id];
      const sigDis = i + 1 < ls.length ? d.frases[ls[i + 1].id] : d.dur;
      const ini = dis + desfase;
      if (dis > 0) anclas.push([ini, dis]);
      frases.push({ ...l, ...v, inicio: t0 + ini, fin: t0 + ini + v.dur });
      const delta = v.dur - (ref[l.id] ?? v.dur);
      desfase += delta;
      // nunca solapar la frase siguiente
      const limite = ini + v.dur + hueco;
      if (sigDis + desfase < limite) desfase = limite - sigDis;
    });
    const real = d.dur + desfase;
    anclas.push([real, d.dur]);
    escenas.push({ ...d, inicio: t0, fin: t0 + real, anclas });
    t0 += real;
  }
  return { escenas, frases, dur: t0 };
}

export function escenaEn(l: Linea, t: number) {
  for (const e of l.escenas) if (t < e.fin) return e;
  return l.escenas[l.escenas.length - 1];
}

export function aDiseno(e: EscenaT, t: number) {
  const x = Math.max(0, t - e.inicio), a = e.anclas;
  for (let i = 1; i < a.length; i++) if (x <= a[i][0]) {
    const [x0, y0] = a[i - 1], [x1, y1] = a[i];
    return y0 + ((x - x0) / Math.max(1e-6, x1 - x0)) * (y1 - y0);
  }
  return e.dur;
}

export function aReal(e: EscenaT, d: number) {
  const a = e.anclas;
  for (let i = 1; i < a.length; i++) if (d <= a[i][1]) {
    const [x0, y0] = a[i - 1], [x1, y1] = a[i];
    return e.inicio + x0 + ((d - y0) / Math.max(1e-6, y1 - y0)) * (x1 - x0);
  }
  return e.fin;
}

export function boca(l: Linea, voz: string, t: number) {
  for (const f of l.frases) if (f.voz === voz && t >= f.inicio && t < f.fin) return f.env[Math.floor((t - f.inicio) * 60)] ?? 0;
  return 0;
}
