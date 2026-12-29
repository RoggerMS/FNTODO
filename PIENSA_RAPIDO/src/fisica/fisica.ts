import * as THREE from "three";
import { azar, fbm1, ruido, V } from "../motor/mate";

export const G = 9.81;

/** Trayectoria balística determinista. */
export function balistica(p0: THREE.Vector3, v0: THREE.Vector3, t: number, viento = 0) {
  if (t <= 0) return p0.clone();
  return V(p0.x + v0.x * t + viento * t * t * 0.5, p0.y + v0.y * t - 0.5 * G * t * t, p0.z + v0.z * t + viento * 0.2 * t * t * 0.5);
}

/** Oscilación amortiguada tras un impulso. */
export const resorte = (t: number, f = 8, amort = 4) => (t < 0 ? 0 : Math.sin(t * f) * Math.exp(-t * amort));

/** Viento compartido por todo el mundo. */
export const viento = (t: number, fuerza: number) => fuerza * (0.65 + 0.35 * fbm1(t * 0.6, 11));

export type Pieza = { t0: number; p0: THREE.Vector3; v0: THREE.Vector3; giro: THREE.Vector3 };
/** Genera piezas sueltas a partir de una semilla. */
export function piezas(n: number, semilla: number, origen: () => THREE.Vector3, t0: number, t1: number, fuerza = 0.6): Pieza[] {
  const r = azar(semilla), out: Pieza[] = [];
  for (let i = 0; i < n; i++) out.push({ t0: lerpN(t0, t1, r()), p0: origen(), v0: V((r() - 0.5) * fuerza, r() * fuerza, (r() - 0.5) * fuerza), giro: V(r() * 12, r() * 12, r() * 12) });
  return out;
}
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

const _c = V(), _t = V(), _u = V(), _e1 = V(), _e2 = V();
/** Cable precalculado con Verlet a paso fijo. Se muestrea por tiempo. */
export class Cable {
  malla: THREE.Mesh;
  private datos: Float32Array;
  private n: number; private cuadros: number;
  constructor(a: THREE.Vector3, b: THREE.Vector3 | null, largo: number, dur: number, fuerza: number, semilla: number, radio = 0.012, color = "#1d1b1a") {
    this.n = 16; this.radio = radio;
    const hz = 20; this.cuadros = Math.ceil(dur * hz) + 1; this.hz = hz;
    const n = this.n, seg = largo / (n - 1);
    const P: THREE.Vector3[] = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1); P.push(b ? a.clone().lerp(b, u).add(V(0, -Math.sin(u * Math.PI) * largo * 0.2, 0)) : a.clone().add(V(0, -u * largo, 0))); }
    const Q = P.map((p) => p.clone());
    this.datos = new Float32Array(this.cuadros * n * 3);
    const r = azar(semilla)() * 100, dt = 1 / 60;
    const d = V();
    const paso = (t: number) => {
      const w = viento(t + r, fuerza);
      for (let i = 1; i < n; i++) {
        if (b && i === n - 1) break;
        const p = P[i], q = Q[i], vx = (p.x - q.x) * 0.985, vy = (p.y - q.y) * 0.985, vz = (p.z - q.z) * 0.985;
        q.copy(p);
        p.x += vx + w * 6 * dt * dt; p.y += vy - G * dt * dt; p.z += vz + ruido(t * 1.3, r) * w * 6 * dt * dt;
      }
      for (let k = 0; k < 8; k++) {
        P[0].copy(a); if (b) P[n - 1].copy(b);
        for (let i = 0; i < n - 1; i++) {
          d.subVectors(P[i + 1], P[i]); const L = d.length() || 1e-6; const f = (L - seg) / L / 2; d.multiplyScalar(f);
          if (i > 0) P[i].add(d);
          if (!(b && i + 1 === n - 1)) P[i + 1].sub(d);
        }
      }
    };
    for (let i = 0; i < 180; i++) paso(-3 + i * dt);
    for (let f = 0; f < this.cuadros; f++) {
      P.forEach((p, i) => this.datos.set([p.x, p.y, p.z], (f * n + i) * 3));
      for (let s = 0; s < 3; s++) paso(f / hz + s * dt);
    }
    const g = new THREE.BufferGeometry();
    const L = 4, pos = new Float32Array(n * (L + 1) * 3), idx: number[] = [];
    for (let i = 0; i < n - 1; i++) for (let s = 0; s < L; s++) { const k = i * (L + 1) + s; idx.push(k, k + L + 1, k + 1, k + 1, k + L + 1, k + L + 2); }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
    this.malla = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.6, side: THREE.DoubleSide }));
    this.malla.frustumCulled = false;
  }
  private hz: number; private radio: number;
  actualizar(t: number, offset?: THREE.Vector3) {
    const f = Math.max(0, Math.min(this.cuadros - 1.001, t * this.hz)), f0 = Math.floor(f), u = f - f0;
    const pos = this.malla.geometry.attributes.position as THREE.BufferAttribute;
    const n = this.n;
    const at = (i: number, o: number) => { const a = (f0 * n + i) * 3 + o, b = a + n * 3; return this.datos[a] + (this.datos[b] - this.datos[a]) * u; };
    const P = (i: number, out: THREE.Vector3) => out.set(at(i, 0) + (offset?.x ?? 0), at(i, 1) + (offset?.y ?? 0), at(i, 2) + (offset?.z ?? 0));
    for (let i = 0; i < n; i++) {
      const c = P(i, _c), tg = P(Math.min(n - 1, i + 1), _t).sub(P(Math.max(0, i - 1), _u)).normalize();
      const e1 = _e1.set(Math.abs(tg.y) > 0.9 ? 1 : 0, Math.abs(tg.y) > 0.9 ? 0 : 1, 0).cross(tg).normalize(), e2 = _e2.crossVectors(tg, e1);
      for (let s = 0; s <= 4; s++) { const a = (s / 4) * Math.PI * 2, ca = Math.cos(a) * this.radio, sa = Math.sin(a) * this.radio; pos.setXYZ(i * 5 + s, c.x + e1.x * ca + e2.x * sa, c.y + e1.y * ca + e2.y * sa, c.z + e1.z * ca + e2.z * sa); }
    }
    pos.needsUpdate = true; this.malla.geometry.computeVertexNormals();
  }
}

/** Pieza separada por la física, con pivote. */
export function caidaRigida(o: THREE.Object3D, p0: THREE.Vector3, v0: THREE.Vector3, giro: THREE.Vector3, t: number, vientoX = 0) {
  o.position.copy(balistica(p0, v0, t, vientoX));
  const k = Math.max(0, t);
  o.rotation.set(giro.x * k, giro.y * k, giro.z * k);
}
