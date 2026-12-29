export type Expresion = {
  cejaA: number;   // altura de cejas
  cejaI: number;   // inclinación: + preocupación (interior arriba), - enfado
  ojos: number;    // apertura 0..1.3
  pupila: number;
  sonrisa: number; // -1 triste .. 1 sonrisa
  boca: number;    // apertura 0..1
  ancho: number;
  lado: number;    // asimetría
};

export const EXPRESIONES: Record<string, Expresion> = {
  neutra: { cejaA: 0, cejaI: 0, ojos: 1, pupila: 1, sonrisa: 0.1, boca: 0, ancho: 1, lado: 0 },
  confiada: { cejaA: 0.15, cejaI: -0.2, ojos: 0.95, pupila: 1, sonrisa: 0.75, boca: 0.05, ancho: 1.05, lado: 0.5 },
  alegre: { cejaA: 0.45, cejaI: 0, ojos: 0.85, pupila: 1, sonrisa: 1, boca: 0.45, ancho: 1.2, lado: 0.1 },
  tranquila: { cejaA: 0.05, cejaI: 0.1, ojos: 0.85, pupila: 1, sonrisa: 0.5, boca: 0, ancho: 1, lado: 0 },
  alivio: { cejaA: 0.2, cejaI: 0.45, ojos: 0.75, pupila: 1, sonrisa: 0.35, boca: 0.08, ancho: 0.95, lado: 0 },
  preocupada: { cejaA: 0.35, cejaI: 0.8, ojos: 1.05, pupila: 0.95, sonrisa: -0.45, boca: 0.08, ancho: 0.9, lado: 0 },
  miedo: { cejaA: 0.75, cejaI: 1, ojos: 1.25, pupila: 0.75, sonrisa: -0.8, boca: 0.35, ancho: 1.05, lado: 0 },
  panico: { cejaA: 1, cejaI: 1, ojos: 1.35, pupila: 0.65, sonrisa: -1, boca: 0.8, ancho: 1.15, lado: 0 },
  desesperada: { cejaA: 0.4, cejaI: 1, ojos: 0.9, pupila: 0.9, sonrisa: -1, boca: 0.3, ancho: 1.1, lado: 0.2 },
  sospecha: { cejaA: -0.1, cejaI: -0.35, ojos: 0.72, pupila: 0.95, sonrisa: -0.3, boca: 0.02, ancho: 0.9, lado: 0.6 },
  shock: { cejaA: 0.9, cejaI: 0.7, ojos: 1.35, pupila: 0.6, sonrisa: -0.4, boca: 0.55, ancho: 0.75, lado: 0 },
  extrana: { cejaA: 0.1, cejaI: 0, ojos: 1.05, pupila: 1.1, sonrisa: 0.55, boca: 0.02, ancho: 1.05, lado: 0 },
  esfuerzo: { cejaA: -0.3, cejaI: -0.8, ojos: 0.6, pupila: 1, sonrisa: -0.6, boca: 0.25, ancho: 1.2, lado: 0 },
  frio: { cejaA: 0.3, cejaI: 0.9, ojos: 0.8, pupila: 1, sonrisa: -0.5, boca: 0.18, ancho: 1, lado: 0 },
};

export function expr(a: string, b?: string, t = 0): Expresion {
  const A = EXPRESIONES[a]; if (!b) return { ...A };
  const B = EXPRESIONES[b], o = { ...A };
  for (const k of Object.keys(o) as (keyof Expresion)[]) o[k] = A[k] + (B[k] - A[k]) * t;
  return o;
}
