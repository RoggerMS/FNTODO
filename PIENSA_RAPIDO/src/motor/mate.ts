import { gsap } from "gsap";
import * as THREE from "three";

export type V3 = [number, number, number];
export const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rango = (t: number, a: number, b: number) => clamp((t - a) / (b - a || 1e-6));
export const suave = (t: number, a: number, b: number) => { const x = rango(t, a, b); return x * x * (3 - 2 * x); };
export const pulso = (t: number, a: number, b: number, c: number, d: number) => suave(t, a, b) * (1 - suave(t, c, d));

/** Curvas de GSAP muestreadas de forma determinista. */
const curvas: Record<string, (x: number) => number> = {};
export const curva = (nombre: string) => (curvas[nombre] ??= gsap.parseEase(nombre) as (x: number) => number);
export const entra = curva("power2.in");
export const sale = curva("power3.out");
export const ambas = curva("power2.inOut");
export const rebote = curva("back.out(1.8)");

export const lv = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);
export const lt = (a: V3, b: V3, t: number): THREE.Vector3 => V(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t));

export function azar(semilla: number) {
  let s = semilla >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const h1 = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Ruido suave 1D en [-1, 1]. */
export const ruido = (x: number, s = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i + s * 57), h1(i + 1 + s * 57), u) * 2 - 1; };
export const fbm1 = (x: number, s = 0) => ruido(x, s) * 0.6 + ruido(x * 2.3, s + 1) * 0.28 + ruido(x * 5.1, s + 2) * 0.12;

/** Recorrido por claves de tiempo: [t, valor]. */
export function claves(t: number, k: [number, number][], f: (x: number) => number = ambas) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], f((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
}
export function clavesV(t: number, k: [number, V3][], f: (x: number) => number = ambas) {
  if (t <= k[0][0]) return v3(k[0][1]);
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lt(k[i - 1][1], k[i][1], f((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return v3(k[k.length - 1][1]);
}
