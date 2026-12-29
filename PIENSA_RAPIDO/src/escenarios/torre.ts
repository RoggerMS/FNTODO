import * as THREE from "three";
import { azar, V, type V3 } from "../motor/mate";
import { chapa, metal, rejilla, solido, suavePunto } from "../motor/texturas";
import { cajaR, entre, Lote, malla, uvMundo } from "../motor/geo";

export const ALTO = 606;
/** Cubierta superior en coordenadas locales de la cubierta (y=0 es el piso). */
export const CUB = { x0: -2.6, x1: 2.6, z0: -2.2, z1: 2.4, centroZ: 1.6 };
/** Escalera: plano z local de la cubierta. */
export const ESC = { x: 0.6, z: 0.55, ancho: 0.46, tramo: 12 };
export const ANTENA: V3 = [-1.0, 0, 0.9];
export const BAJA: V3 = [4.2, -2.4, -3.4];
export const HUECO = { x0: 0.1, x1: 1.1, z0: 0.15, z1: 1.35 };

const ancho = (y: number) => 9 - 7.6 * Math.pow(Math.min(1, y / ALTO), 0.7);

export class Torre {
  raiz = new THREE.Group();
  /** bisagra de la cubierta */
  bisagra = new THREE.Group();
  cubierta = new THREE.Group();
  escalera = new THREE.Group();
  baranda = new THREE.Group();
  soporte = new THREE.Group();
  balizas: THREE.Sprite[] = [];
  placaSuelta = new THREE.Group();
  postes: THREE.Vector3[] = [];
  constructor() {
    const r = azar(7);
    const acero = metal([150, 142, 135], 0.5, 2), rojo = metal([175, 60, 45], 0.42, 3), blanco = metal([210, 205, 195], 0.4, 4), oscuro = metal([70, 66, 64], 0.55, 5);
    const L = { acero: new Lote(), rojo: new Lote(), blanco: new Lote(), oscuro: new Lote(), lejos: new Lote() };
    const esq = (y: number) => { const w = ancho(y); return [V(-w, y, -w), V(w, y, -w), V(w, y, w), V(-w, y, w)]; };
    // cuerpo de celosía
    const pasos: number[] = []; for (let y = 0; y < ALTO - 8;) { pasos.push(y); y += 4 + 8 * (1 - y / ALTO); } pasos.push(ALTO - 0.3);
    for (let i = 0; i < pasos.length - 1; i++) {
      const a = esq(pasos[i]), b = esq(pasos[i + 1]), ym = pasos[i];
      const grossor = 0.18 + 0.5 * (1 - ym / ALTO);
      const lote = Math.floor(ym / 60) % 2 ? L.rojo : L.blanco;
      for (let k = 0; k < 4; k++) {
        const n = (k + 1) % 4;
        lote.add(entre(a[k], b[k], grossor));
        if (pasos[i + 1] < ALTO - 1) L.acero.add(entre(b[k], b[n], grossor * 0.6));
        L.acero.add(entre(a[k], b[n], grossor * 0.4));
        L.acero.add(entre(a[n], b[k], grossor * 0.4));
        const m1 = a[k].clone().lerp(a[n], 0.5), m2 = b[k].clone().lerp(b[n], 0.5);
        if (ym < 450) L.acero.add(entre(m1, m2, grossor * 0.3));
        // uniones y tornillos en la parte alta
        L.oscuro.add(new THREE.BoxGeometry(grossor * 1.6, grossor * 2, grossor * 1.6), new THREE.Matrix4().makeTranslation(b[k].x, b[k].y, b[k].z));
        if (ym > ALTO - 40) for (let j = 0; j < 4; j++) L.acero.cil(0.025, 0.025, grossor * 1.9, b[k].x, b[k].y - 0.12 + (j % 2) * 0.2, b[k].z + (j < 2 ? -0.08 : 0.08), 6);
      }
    }
    for (let i = 0; i < 6; i++) {
      const y = ALTO - 14 - i * 9, w = ancho(y), sg = i % 2 ? 1 : -1;
      L.oscuro.caja(0.9, 0.08, w * 2, sg * (w + 0.45), y, 0);
      L.rojo.caja(0.05, 0.05, w * 2, sg * (w + 0.9), y + 1, 0);
      for (const z of [-w, 0, w]) L.rojo.caja(0.05, 1, 0.05, sg * (w + 0.9), y + 0.5, z);
      this.baliza(V(sg * (w + 0.9), y + 1.08, -w), 0.5);
    }
    // cimientos
    esq(0).forEach((p) => L.oscuro.caja(2.5, 1.5, 2.5, p.x, 0.5, p.z));
    // plataformas inferiores
    for (let y = 80; y < ALTO - 40; y += 75) {
      const w = ancho(y) + 1.2;
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2, ox = Math.cos(ang) * w, oz = Math.sin(ang) * w;
        L.oscuro.caja(k % 2 ? w * 2 : 1.4, 0.12, k % 2 ? 1.4 : w * 2, ox, y, oz);
        const o2 = w + 0.7;
        L.acero.caja(k % 2 ? o2 * 2 : 0.05, 0.05, k % 2 ? 0.05 : o2 * 2, Math.cos(ang) * o2, y + 1, Math.sin(ang) * o2);
        for (let j = -1; j <= 1; j++) L.acero.caja(0.05, 1, 0.05, Math.cos(ang) * o2 + (k % 2 ? j * o2 : 0), y + 0.5, Math.sin(ang) * o2 + (k % 2 ? 0 : j * o2));
      }
      this.baliza(V(w + 0.7, y + 1.1, w + 0.7)); this.baliza(V(-w - 0.7, y + 1.1, -w - 0.7));
    }
    // antenas parabólicas a media altura
    const disco = new THREE.SphereGeometry(1.4, 20, 8, 0, Math.PI * 2, 0, 0.9);
    for (const y of [330, 420, 520, 560]) {
      const w = ancho(y) + 1;
      const ang = r() * 6.28; const p = V(Math.cos(ang) * w, y, Math.sin(ang) * w);
      const d = malla(disco, new THREE.MeshStandardMaterial({ color: "#cfc9bd", roughness: 0.6, side: THREE.DoubleSide }), this.raiz, p.x, y, p.z);
      d.lookAt(V(p.x * 2, y, p.z * 2)); d.rotateX(-Math.PI / 2);
      L.oscuro.add(entre(V(0, y, 0), p, 0.2));
    }
    for (let i = 0; i < 12; i++) {
      const y = 250 + i * 27, w = ancho(y), k = i % 4, ang = k * Math.PI / 2;
      const p = V(Math.cos(ang) * (w + 0.4), y, Math.sin(ang) * (w + 0.4));
      L.blanco.caja(k % 2 ? 0.4 : 0.15, 2.4, k % 2 ? 0.15 : 0.4, p.x, y, p.z);
    }

    // La cubierta está desplazada hacia +z respecto del eje de la torre
    this.bisagra.position.set(-CUB.x1, ALTO, CUB.centroZ); // punto de giro en el borde -x
    this.raiz.add(this.bisagra);
    this.cubierta.position.set(CUB.x1, 0, 0); this.bisagra.add(this.cubierta);
    const zE = ESC.z + CUB.centroZ, xE = ESC.x;
    // escalera fija por debajo del tramo que cae
    const fija = new Lote(), xa = xE - ESC.ancho / 2, xb = xE + ESC.ancho / 2, yTop = ALTO - ESC.tramo;
    fija.caja(0.05, yTop, 0.05, xa, yTop / 2, zE); fija.caja(0.05, yTop, 0.05, xb, yTop / 2, zE);
    for (let y = 0.3; y < yTop; y += 0.3) fija.caja(ESC.ancho, 0.03, 0.03, xE, y, zE);
    for (let y = 5; y < yTop; y += 6) { const w = ancho(y); fija.add(entre(V(xE, y, zE), V(xE, y, Math.min(w, zE) - 0.01 + (w > zE ? 0 : 0)), 0.06)); }
    malla(uvMundo(fija.geo(), 1.5), oscuro, this.raiz);
    // tramo desprendible con pivote arriba
    this.escalera.position.set(xE, ALTO, zE); this.raiz.add(this.escalera);
    const tr = new Lote();
    tr.caja(0.05, ESC.tramo, 0.05, -ESC.ancho / 2, -ESC.tramo / 2, 0); tr.caja(0.05, ESC.tramo, 0.05, ESC.ancho / 2, -ESC.tramo / 2, 0);
    for (let y = 0.3; y <= ESC.tramo; y += 0.3) tr.caja(ESC.ancho, 0.03, 0.03, 0, -y + 0.0, 0);
    for (const y of [-1, -6, -11]) tr.caja(ESC.ancho + 0.2, 0.06, 0.4, 0, y, -0.2);
    malla(uvMundo(tr.geo(), 1.5), rojo, this.escalera);

    // Cubierta
    const C = this.cubierta, W = CUB.x1 - CUB.x0, D = CUB.z1 - CUB.z0;
    const piso = new Lote(), vigas = new Lote(), torn = new Lote();
    // piso alrededor del hueco de la escalera
    const placa = (x0: number, x1: number, z0: number, z1: number) => piso.caja(x1 - x0, 0.06, z1 - z0, (x0 + x1) / 2, -0.03, (z0 + z1) / 2);
    placa(CUB.x0, HUECO.x0, CUB.z0, CUB.z1); placa(HUECO.x1, CUB.x0 + W, CUB.z0, CUB.z1);
    placa(HUECO.x0, HUECO.x1, CUB.z0, HUECO.z0); placa(HUECO.x0, HUECO.x1, HUECO.z1, CUB.z1);
    for (let x = CUB.x0; x <= CUB.x1 + 0.01; x += W / 6) if (x < HUECO.x0 || x > HUECO.x1) vigas.caja(0.08, 0.18, D, x, -0.15, (CUB.z0 + CUB.z1) / 2);
    for (const z of [CUB.z0, CUB.z1]) vigas.caja(W, 0.22, 0.1, 0, -0.17, z);
    for (const x of [CUB.x0, CUB.x1]) vigas.caja(0.1, 0.22, D, x, -0.17, (CUB.z0 + CUB.z1) / 2);
    for (let i = 0; i < 90; i++) {
      const x = CUB.x0 + 0.1 + Math.floor(r() * 7) * ((W - 0.2) / 6), z = CUB.z0 + 0.1 + r() * (D - 0.2);
      if (x > HUECO.x0 && x < HUECO.x1 && z > HUECO.z0 && z < HUECO.z1) continue;
      torn.cil(0.02, 0.022, 0.02, x, 0.01, z, 6);
    }
    malla(uvMundo(piso.geo(), 0.5), chapa(), C);
    malla(uvMundo(vigas.geo(), 1.2), oscuro, C);
    torn.malla(acero, C);
    // juntas de placas
    const jun = new Lote();
    for (let x = CUB.x0 + 1.3; x < CUB.x1; x += 1.3) if (x < HUECO.x0 || x > HUECO.x1) jun.caja(0.015, 0.004, D, x, 0.002, 0.1);
    for (let z = CUB.z0 + 1.15; z < CUB.z1; z += 1.15) { jun.caja(HUECO.x0 - CUB.x0, 0.004, 0.015, (CUB.x0 + HUECO.x0) / 2, 0.002, z); jun.caja(CUB.x1 - HUECO.x1, 0.004, 0.015, (CUB.x1 + HUECO.x1) / 2, 0.002, z); }
    jun.malla(solido("#2a1e18", 0.9), C, false);

    // baranda norte y oeste; el borde este está roto para que se vea la caída
    const bar = new Lote();
    const tramoB = (a: THREE.Vector3, b: THREE.Vector3) => {
      const n = Math.ceil(a.distanceTo(b) / 1.0);
      for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); bar.caja(0.045, 1.05, 0.045, p.x, 0.525, p.z); }
      for (const h of [0.55, 1.05]) bar.add(entre(a.clone().setY(h), b.clone().setY(h), 0.045, 0.045, true));
    };
    tramoB(V(CUB.x0, 0, CUB.z0), V(CUB.x1, 0, CUB.z0));
    tramoB(V(CUB.x0, 0, CUB.z0), V(CUB.x0, 0, CUB.z1));
    tramoB(V(CUB.x0, 0, CUB.z1), V(-0.4, 0, CUB.z1));
    // tramo roto doblado
    bar.add(entre(V(-0.4, 1.05, CUB.z1), V(0.5, 0.6, CUB.z1 + 0.5), 0.045, 0.045, true));
    bar.add(entre(V(CUB.x1, 0, 2.0), V(CUB.x1 + 0.25, 0.8, 2.15), 0.045));
    malla(uvMundo(bar.geo(), 1), blanco, C);
    // sección de baranda desprendible
    this.baranda.position.set(CUB.x1, 0, CUB.z0 + 1.2); C.add(this.baranda);
    const bs = new Lote(); bs.caja(0.045, 1.05, 0.045, 0, 0.52, -0.5); bs.caja(0.045, 1.05, 0.045, 0, 0.52, 0.5); bs.caja(0.045, 0.045, 1.1, 0, 1.05, 0); bs.caja(0.04, 0.04, 1.1, 0, 0.55, 0);
    malla(uvMundo(bs.geo(), 1), rojo, this.baranda);

    // soportes diagonales bajo la cubierta, fijos a la torre
    const w2 = ancho(ALTO - 4);
    L.oscuro.add(entre(V(-w2, ALTO - 4, w2), V(CUB.x0 + 0.2, ALTO - 0.2, CUB.z1 + CUB.centroZ - 0.1), 0.12));
    L.oscuro.add(entre(V(w2, ALTO - 4, -w2), V(CUB.x1 - 0.2, ALTO - 0.2, CUB.z0 + CUB.centroZ + 0.1), 0.12));
    L.oscuro.add(entre(V(-w2, ALTO - 4, -w2), V(CUB.x0 + 0.2, ALTO - 0.2, CUB.z0 + CUB.centroZ + 0.3), 0.12));
    this.soporte.position.set(w2, ALTO - 4, w2); this.raiz.add(this.soporte);
    const fin = V(CUB.x1 - 0.3, ALTO - 0.25, CUB.z1 + CUB.centroZ - 0.2).sub(this.soporte.position);
    malla(uvMundo(entre(V(), fin, 0.12).toNonIndexed(), 1), oscuro, this.soporte);

    // antena mástil, salida del cuerpo de la torre a través de la cubierta
    const ant = new THREE.Group(); ant.position.set(ANTENA[0], ALTO, ANTENA[2] + CUB.centroZ); this.raiz.add(ant);
    const ar = new Lote(), ab = new Lote();
    for (let i = 0; i < 12; i++) (i % 2 ? ab : ar).cil(0.09 - i * 0.004, 0.094 - i * 0.004, 1, 0, -2.5 + i + 3, 0, 12);
    ar.cil(0.16, 0.2, 4, 0, -2, 0, 12);
    ab.cil(0.02, 0.04, 3, 0, 13.5, 0, 8);
    for (let i = 0; i < 6; i++) { const y = 5 + i * 1.1, l = 1.6 - i * 0.15; ab.caja(l, 0.03, 0.03, 0, y, 0, i * 1.3); }
    for (let i = 0; i < 4; i++) ab.cil(0.05, 0.05, 0.04, 0, 0.4 + i * 0.7, 0, 10);
    malla(uvMundo(ar.geo(), 1), rojo, ant); malla(uvMundo(ab.geo(), 1), blanco, ant);
    malla(uvMundo(new THREE.BoxGeometry(0.4, 0.3, 0.4).toNonIndexed(), 1), oscuro, ant, 0, 0.15, 0);
    this.baliza(V(ANTENA[0], ALTO + 15.1, ANTENA[2] + CUB.centroZ), 1.5);
    // antena de panel deteriorada
    const pan = malla(cajaR(0.3, 1.6, 0.12, 0.04), solido("#c9c3b6", 0.7), C, -2.35, 2.0, -0.4); pan.rotation.set(0.05, 1.4, 0.12);
    const palo = new Lote(); palo.cil(0.04, 0.04, 2.8, -2.4, 1.4, -0.4); malla(uvMundo(palo.geo(), 1), oscuro, C);
    this.baliza(V(), 0.3, C, V(CUB.x0, 1.12, CUB.z0));

    // caja de equipos y placa suelta
    malla(cajaR(0.7, 0.9, 0.4, 0.03), solido("#6d6258", 0.6, 0.4), C, -2.0, 0.45, CUB.z0 + 0.3);
    malla(cajaR(0.5, 0.3, 0.02, 0.01), solido("#d6b23a", 0.6), C, -2.0, 0.6, CUB.z0 + 0.51);
    this.placaSuelta.position.set(2.2, 0.01, 2.1); C.add(this.placaSuelta);
    malla(uvMundo(new THREE.BoxGeometry(0.5, 0.02, 0.35).toNonIndexed(), 0.8), chapa(), this.placaSuelta);

    // plataforma inferior a la que se puede saltar
    const bj = new Lote();
    const bp = V(BAJA[0], ALTO + BAJA[1], BAJA[2] + CUB.centroZ);
    bj.caja(1.8, 0.08, 1.8, bp.x, bp.y - 0.04, bp.z);
    const ww = ancho(bp.y), wb = ancho(bp.y - 3);
    for (const dz of [-0.7, 0.7]) {
      bj.add(entre(V(ww, bp.y - 0.1, -ww), bp.clone().add(V(0.5, -0.1, dz)), 0.12));
      bj.add(entre(V(wb, bp.y - 3, -wb), bp.clone().add(V(0.4, -0.1, dz)), 0.1));
    }
    bj.caja(0.05, 0.9, 0.05, bp.x + 0.88, bp.y + 0.45, bp.z - 0.88); bj.caja(0.05, 0.9, 0.05, bp.x + 0.88, bp.y + 0.45, bp.z + 0.88);
    bj.caja(0.05, 0.05, 1.8, bp.x + 0.88, bp.y + 0.9, bp.z);
    malla(uvMundo(bj.geo(), 1.2), metal([200, 160, 50], 0.38, 8), this.raiz);
    const rej = new THREE.PlaneGeometry(1.8, 1.8); rej.rotateX(-Math.PI / 2);
    const rm = malla(rej, rejilla(), this.raiz, bp.x, bp.y + 0.005, bp.z); rm.castShadow = false;

    malla(uvMundo(L.acero.geo(), 2), acero, this.raiz);
    malla(uvMundo(L.rojo.geo(), 2), rojo, this.raiz);
    malla(uvMundo(L.blanco.geo(), 2), blanco, this.raiz);
    malla(uvMundo(L.oscuro.geo(), 2), oscuro, this.raiz);
  }

  baliza(p: THREE.Vector3, s = 8, padre: THREE.Object3D = this.raiz, loc?: THREE.Vector3) {
    const mat = new THREE.SpriteMaterial({ map: suavePunto(), color: new THREE.Color(4, 0.25, 0.15), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
    const sp = new THREE.Sprite(mat); sp.scale.setScalar(s); sp.position.copy(loc ?? p); sp.userData.s = s; padre.add(sp);
    malla(new THREE.SphereGeometry(Math.min(0.15, s * 0.03), 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.2, 0.1) }), padre, sp.position.x, sp.position.y, sp.position.z).castShadow = false;
    this.balizas.push(sp);
    return sp;
  }

  /** Posición de mundo de un punto de la cubierta. */
  w(x: number, y: number, z: number) { return this.cubierta.localToWorld(V(x, y, z)); }
  inclinar(a: number, vib = 0) { this.bisagra.rotation.set(vib * 0.3, 0, -a); this.raiz.updateMatrixWorld(true); }
  actualizar(t: number, intensidad: number) {
    this.balizas.forEach((b, i) => { const f = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 3 + i * 0.4), 3); b.material.opacity = f * intensidad; });
  }
}
