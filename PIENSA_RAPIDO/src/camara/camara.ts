import * as THREE from "three";
import { ambas, fbm1, lerp, lt, rango, V, v3, type V3 } from "../motor/mate";

export type Toma = { pos: THREE.Vector3; mira: THREE.Vector3; fov: number; giro: number; temblor: number; mano: number; foco?: number; dof?: number; near?: number };

export const toma = (pos: THREE.Vector3 | V3, mira: THREE.Vector3 | V3, fov = 50, extra: Partial<Toma> = {}): Toma => ({
  pos: Array.isArray(pos) ? v3(pos) : pos.clone(), mira: Array.isArray(mira) ? v3(mira) : mira.clone(), fov, giro: 0, temblor: 0, mano: 0.3, ...extra,
});

/** Travelling entre dos encuadres. */
export function travelling(t: number, dur: number, a: [V3, V3], b: [V3, V3], fov: [number, number] = [50, 50], f = ambas, extra: Partial<Toma> = {}) {
  const k = f(rango(t, 0, dur));
  return toma(lt(a[0], b[0], k), lt(a[1], b[1], k), lerp(fov[0], fov[1], k), extra);
}

/** Órbita alrededor de un centro. */
export function orbita(c: THREE.Vector3 | V3, r: number, h: number, ang: number, fov = 50, extra: Partial<Toma> = {}) {
  const C = Array.isArray(c) ? v3(c) : c;
  return toma(V(C.x + Math.sin(ang) * r, C.y + h, C.z + Math.cos(ang) * r), C, fov, extra);
}

/** Desplazamiento con zoom compensado: el sujeto conserva su tamaño. */
export function dollyZoom(c: THREE.Vector3, dir: THREE.Vector3, d0: number, d1: number, k: number, fov0: number, extra: Partial<Toma> = {}) {
  const d = lerp(d0, d1, k);
  const fov = (2 * Math.atan((Math.tan((fov0 * Math.PI) / 360) * d0) / d) * 180) / Math.PI;
  return toma(c.clone().addScaledVector(dir.clone().normalize(), d), c, fov, extra);
}

export function impacto(t: number, en: number, f = 1) { const x = t - en; return x < 0 ? 0 : f * Math.exp(-x * 7); }

/** Coloca la cámara con inercia de mano y vibración deterministas. */
export function aplicarToma(cam: THREE.PerspectiveCamera, T: Toma, t: number) {
  cam.position.copy(T.pos);
  const dist = T.pos.distanceTo(T.mira);
  const m = T.mano * 0.01 * Math.min(dist, 4);
  cam.position.x += fbm1(t * 0.8, 1) * m; cam.position.y += fbm1(t * 0.7, 2) * m; cam.position.z += fbm1(t * 0.9, 3) * m;
  const s = T.temblor * 0.02;
  if (s) { cam.position.x += fbm1(t * 22, 4) * s; cam.position.y += fbm1(t * 25, 5) * s; }
  const up = V(0, 1, 0), dir = T.mira.clone().sub(cam.position).normalize();
  cam.up.copy(Math.abs(dir.y) > 0.995 ? V(0, 0, -1) : up);
  cam.lookAt(T.mira);
  cam.rotateX(fbm1(t * 0.6, 6) * 0.006 * T.mano + fbm1(t * 18, 8) * 0.01 * T.temblor);
  cam.rotateY(fbm1(t * 0.5, 7) * 0.006 * T.mano + fbm1(t * 17, 9) * 0.01 * T.temblor);
  cam.rotateZ(T.giro + fbm1(t * 0.4, 10) * 0.008 * T.mano);
  cam.fov = T.fov;
  cam.near = T.near ?? Math.min(0.5, Math.max(0.03, dist * 0.08));
  cam.far = 12000;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  return dist;
}
