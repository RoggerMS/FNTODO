import * as THREE from "three";
import { clamp, V } from "../motor/mate";

/** Medidas del esqueleto común, en metros. El personaje mira hacia +Z y su izquierda es +X. */
export const M = {
  cadera: 0.94, anchoCadera: 0.095,
  muslo: 0.43, pierna: 0.43, tobillo: 0.08,
  cintura: 0.12, pecho: 0.2, hombroY: 0.2, hombroX: 0.185,
  brazo: 0.285, antebrazo: 0.26,
  cuello: 0.08, cabeza: 0.06,
};

export const hueso = (padre: THREE.Object3D, nombre: string, x = 0, y = 0, z = 0) => {
  const b = new THREE.Bone(); b.name = nombre; b.position.set(x, y, z); padre.add(b); return b;
};

/** Cinemática inversa de dos huesos. Devuelve la posición de la articulación intermedia. */
export function ik2(raiz: THREE.Vector3, objetivo: THREE.Vector3, l1: number, l2: number, polo: THREE.Vector3, medio: THREE.Vector3, fin: THREE.Vector3) {
  const d = objetivo.clone().sub(raiz);
  let L = d.length();
  if (L < 1e-5) { d.set(0, -1, 0); L = 1e-5; }
  d.divideScalar(L);
  const max = (l1 + l2) * 0.999, Lc = clamp(L, Math.abs(l1 - l2) + 1e-3, max);
  const a = (l1 * l1 - l2 * l2 + Lc * Lc) / (2 * Lc);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const p = polo.clone().addScaledVector(d, -polo.dot(d));
  if (p.lengthSq() < 1e-8) p.set(0, 0, 1).addScaledVector(d, -d.z);
  p.normalize();
  medio.copy(raiz).addScaledVector(d, a).addScaledVector(p, h);
  fin.copy(raiz).addScaledVector(d, Lc);
  return Lc / L;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _x = V(), _y = V(), _z = V();
/** Orienta un hueso cuyo eje de reposo es -Y para que apunte de a hacia b, con +Z del hueso hacia `frente`. */
export function apuntar(b: THREE.Object3D, a: THREE.Vector3, c: THREE.Vector3, frente: THREE.Vector3) {
  _y.copy(a).sub(c).normalize();
  _x.crossVectors(_y, frente);
  if (_x.lengthSq() < 1e-6) _x.set(1, 0, 0).cross(_y);
  _x.normalize();
  _z.crossVectors(_x, _y);
  _m.makeBasis(_x, _y, _z);
  _q.setFromRotationMatrix(_m);
  orientarMundo(b, _q);
}
const _pq = new THREE.Quaternion();
export function orientarMundo(b: THREE.Object3D, q: THREE.Quaternion) {
  b.parent!.getWorldQuaternion(_pq).invert();
  b.quaternion.copy(_pq).multiply(q);
  b.updateMatrixWorld(true);
}
export const wp = (o: THREE.Object3D, out = V()) => o.getWorldPosition(out);

/** Piel deformable de un miembro de dos segmentos en pose de reposo vertical. */
export function pielMiembro(g: THREE.BufferGeometry, mat: THREE.Material, b1: THREE.Bone, b2: THREE.Bone, l1: number, blando = 0.06, b0?: THREE.Bone) {
  const p = g.attributes.position, n = p.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const y = -p.getY(i);
    let w = clamp((y - (l1 - blando)) / (2 * blando)); w = w * w * (3 - 2 * w);
    if (b0 && y < 0.05) {
      const k = clamp(1 - (y + 0.03) / 0.08) * 0.5;
      si.set([0, 2, 0, 0], i * 4); sw.set([1 - k, k, 0, 0], i * 4);
    } else { si.set([0, 1, 0, 0], i * 4); sw.set([1 - w, w, 0, 0], i * 4); }
  }
  g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
  g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(sw, 4));
  const huesos = b0 ? [b1, b2, b0] : [b1, b2];
  const inv = [new THREE.Matrix4(), new THREE.Matrix4().makeTranslation(0, l1, 0)];
  if (b0) { b1.updateMatrixWorld(true); b0.updateMatrixWorld(true); inv.push(new THREE.Matrix4().copy(b0.matrixWorld).invert().multiply(b1.matrixWorld)); }
  const s = new THREE.Skeleton(huesos, inv);
  const o = new THREE.SkinnedMesh(g, mat);
  o.bind(s, new THREE.Matrix4());
  o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
  b1.add(o);
  return o;
}
