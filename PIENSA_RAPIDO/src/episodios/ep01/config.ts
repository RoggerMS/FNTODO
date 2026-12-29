import type { EscenaDef } from "../../motor/linea";

export const REF_VOZ: Record<string, number> = {s1a: 0.731, s1b: 2.743, s2a: 4.676, s2b: 1.019, s3a: 1.829, s3b: 1.62, s4a: 2.717, s4b: 1.463, s5a: 2.22, s5b: 3.161, s5c: 1.829, s6a: 1.332, s6b: 1.306, s6c: 0.836, s6d: 1.228, s7a: 2.429, s7b: 1.75, s7c: 1.933, s8a: 1.593};

export const ESCENAS: EscenaDef[] = [
  { n: 1, titulo: "Gancho extremo", dur: 5, frases: { s1a: 0.15, s1b: 1.15 } },
  { n: 2, titulo: "El origen", dur: 7.5, frases: { s2a: 0.45, s2b: 5.3 } },
  { n: 3, titulo: "El accidente", dur: 7, frases: { s3a: 0.35, s3b: 2.45 } },
  { n: 4, titulo: "Sin escapatoria", dur: 6.5, frases: { s4a: 0.4, s4b: 3.6 } },
  { n: 5, titulo: "Falsa esperanza", dur: 8.2, frases: { s5a: 0.15, s5b: 2.6, s5c: 6.0 } },
  { n: 6, titulo: "Algo no encaja", dur: 8.3, frases: { s6a: 0.2, s6b: 1.8, s6c: 3.4, s6d: 4.7 } },
  { n: 7, titulo: "La revelación", dur: 9.3, frases: { s7a: 0.2, s7b: 3.0, s7c: 6.3 } },
  { n: 8, titulo: "Final y bucle", dur: 5.6, frases: { s8a: 2.7 } },
];
