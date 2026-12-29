import * as THREE from "three";
import { azar, V } from "../motor/mate";
import { suavePunto } from "../motor/texturas";

/** Campo de partículas determinista que envuelve a la cámara. */
export class Campo {
  obj: THREE.Points;
  private base: Float32Array;
  private pos: THREE.BufferAttribute;
  constructor(private n: number, private caja: number, color: string, tam: number, semilla: number, opacidad = 0.5) {
    const r = azar(semilla);
    this.base = new Float32Array(n * 4).map(() => r());
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", this.pos);
    this.obj = new THREE.Points(g, new THREE.PointsMaterial({ map: suavePunto(), color, size: tam, transparent: true, opacity: opacidad, depthWrite: false, sizeAttenuation: true }));
    this.obj.frustumCulled = false;
  }
  actualizar(t: number, centro: THREE.Vector3, vel: THREE.Vector3, alfa: number) {
    this.obj.visible = alfa > 0.01;
    if (!this.obj.visible) return;
    (this.obj.material as THREE.PointsMaterial).opacity = alfa;
    const B = this.caja;
    for (let i = 0; i < this.n; i++) {
      const k = 0.6 + this.base[i * 4 + 3] * 0.8;
      const w = (o: number, v: number, c: number) => { const x = this.base[i * 4 + o] * B + v * t * k; return c + ((((x - c) % B) + B) % B) - B / 2; };
      this.pos.setXYZ(i, w(0, vel.x, centro.x) + Math.sin(t * 2 + i) * 0.05, w(1, vel.y, centro.y) + Math.sin(t * 1.3 + i * 2) * 0.05, w(2, vel.z, centro.z));
    }
    this.pos.needsUpdate = true;
  }
}

/** Lluvia en trazos. */
export class Lluvia {
  obj: THREE.LineSegments;
  private base: Float32Array; private pos: THREE.BufferAttribute;
  constructor(private n = 1400, private caja = 18) {
    const r = azar(99); this.base = new Float32Array(n * 3).map(() => r());
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 6), 3);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", this.pos);
    this.obj = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#c5d2e6", transparent: true, opacity: 0.35, depthWrite: false }));
    this.obj.frustumCulled = false;
  }
  actualizar(t: number, c: THREE.Vector3, alfa: number) {
    this.obj.visible = alfa > 0.01; if (!this.obj.visible) return;
    (this.obj.material as THREE.LineBasicMaterial).opacity = 0.4 * alfa;
    const B = this.caja, v = V(4, -14, 1);
    for (let i = 0; i < this.n; i++) {
      const f = (o: number, vv: number, cc: number) => cc + ((((this.base[i * 3 + o] * B + vv * t) - cc) % B + B) % B) - B / 2;
      const x = f(0, v.x, c.x), y = f(1, v.y, c.y), z = f(2, v.z, c.z);
      this.pos.setXYZ(i * 2, x, y, z); this.pos.setXYZ(i * 2 + 1, x + v.x * 0.03, y + v.y * 0.03, z + v.z * 0.03);
    }
    this.pos.needsUpdate = true;
  }
}

/** Nubes de polvo a ras de suelo. */
export class Polvo {
  raiz = new THREE.Group(); s: THREE.Sprite[] = [];
  constructor() {
    const r = azar(12);
    for (let i = 0; i < 26; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: suavePunto(), color: "#d9a878", transparent: true, opacity: 0.18, depthWrite: false }));
      sp.userData = { x: r() * 3000 - 1500, z: r() * 3000 - 1500, s: 120 + r() * 260, y: 20 + r() * 60 }; sp.scale.set(sp.userData.s * 3, sp.userData.s, 1);
      this.raiz.add(sp); this.s.push(sp);
    }
  }
  actualizar(t: number, color: THREE.ColorRepresentation, alfa: number) {
    for (const sp of this.s) {
      const d = sp.userData; const x = ((d.x + 1500 + t * 25) % 3000) - 1500;
      sp.position.set(x, d.y, d.z); sp.material.color.set(color); sp.material.opacity = alfa;
    }
  }
}
