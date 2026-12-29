import * as THREE from "three";
import type { Mundo, Cuadro } from "../../motor/mundo";
import { Torre, ALTO, CUB } from "../../escenarios/torre";
import { Desierto } from "../../escenarios/desierto";
import { Telefono, Botella, CamaraAccion, Panuelo, Brazalete, perno } from "../../objetos/objetos";
import { Campo, Lluvia, Polvo } from "../../efectos/particulas";
import { Cable, caidaRigida, piezas, viento, type Pieza } from "../../fisica/fisica";
import { azar, V, type V3 } from "../../motor/mate";
import { solido, tela } from "../../motor/texturas";
import { torno } from "../../motor/geo";
import { qMano } from "../../personajes/personaje";

/** Coordenadas de la cubierta en reposo a mundo. */
export const D = (x: number, y: number, z: number): V3 => [x, ALTO + y, z + CUB.centroZ];

export class Escenario {
  torre = new Torre(); desierto = new Desierto();
  tel = new Telefono(); tel2 = new Telefono();
  botella = new Botella(); gopro = new CamaraAccion();
  panuelo = new Panuelo(); cinta = new Brazalete(); cinta2 = new Brazalete();
  polvo = new Campo(500, 14, "#e8c49a", 0.05, 3, 0.5);
  chispas = new Campo(160, 10, "#ffffff", 0.03, 8, 0.4);
  lluvia = new Lluvia(); polvoSuelo = new Polvo();
  fpBrazo = new THREE.Group();
  cables: Cable[] = [];
  pernos: THREE.InstancedMesh;
  privados: THREE.Object3D[] = [];
  private m4 = new THREE.Matrix4(); private tmp = new THREE.Object3D();

  constructor(public m: Mundo) {
    const s = m.scene;
    s.add(this.torre.raiz, this.desierto.raiz, this.polvo.obj, this.chispas.obj, this.lluvia.obj, this.polvoSuelo.raiz);
    this.privados = [this.tel.raiz, this.tel2.raiz, this.botella.raiz];
    s.add(...this.privados, this.fpBrazo);
    const A = m.actores.yo, B = m.actores.amigo;
    // brazo en primera persona: mano copiada del protagonista y manga
    const mano = A.mano[1].clone(true); mano.position.set(0, 0, 0); mano.rotation.set(0, 0, 0);
    const manga = new THREE.Mesh(torno([[0.6, 0.06, 0.06], [0.25, 0.05, 0.05], [0.02, 0.037, 0.038]]), tela(A.d.chaqueta));
    this.fpBrazo.add(mano, manga);
    this.fpBrazo.traverse((o) => { o.castShadow = false; });
    A.pecho.add(this.gopro.raiz); this.gopro.raiz.position.set(0.0, 0.13, 0.155);
    // pañuelo rojo en la baranda, del mismo color que las pulseras
    this.torre.cubierta.add(this.panuelo.raiz); this.panuelo.raiz.position.set(1.6, 1.05, CUB.z0 + 0.03); this.panuelo.raiz.rotation.y = 0.4;
    this.cinta.raiz.position.set(0, -0.004, 0); A.mano[1].add(this.cinta.raiz);
    this.cinta2.raiz.position.set(0, -0.004, 0); B.mano[1].add(this.cinta2.raiz);
    this.cinta.raiz.traverse((o) => (o.userData.sombra = true));
    for (let i = 0; i < 3; i++) {
      const a = V(-2.2 + i * 0.45, ALTO - 0.25, CUB.z1 + CUB.centroZ - 0.1 - (i % 2) * 4.2);
      const c = i % 2 ? new Cable(a, a.clone().add(V(0.4, -3.0, 0)), 3.4, 70, 0.3, i, 0.014, "#2a2725") : new Cable(a, null, 1.8 + i * 0.3, 70, 0.35, i + 10, 0.014, "#2a2725");
      s.add(c.malla); this.cables.push(c);
    }
    this.pernos = new THREE.InstancedMesh(perno(), solido("#8a6a55", 0.5, 0.7), 60);
    this.pernos.frustumCulled = false; this.pernos.castShadow = true; s.add(this.pernos);
  }

  private proyectores: THREE.Object3D[] = [];
  private aislado = false;
  /** En el plano de la sombra única solo los personajes proyectan sombra. */
  soloActores(si: boolean) {
    if (si === this.aislado) return;
    this.aislado = si;
    if (si) {
      this.proyectores = [];
      const f = (o: THREE.Object3D) => { if (o.name === "personaje") return; if ((o as THREE.Mesh).isMesh && o.castShadow) { this.proyectores.push(o); o.castShadow = false; } o.children.forEach(f); };
      f(this.torre.raiz);
    } else for (const o of this.proyectores) o.castShadow = true;
  }

  reset() {
    const T = this.torre;
    T.inclinar(0);
    T.escalera.visible = true; T.escalera.rotation.set(0, 0, 0); T.escalera.position.set(0.6, ALTO, 0.55 + CUB.centroZ);
    T.baranda.visible = true; T.baranda.position.set(CUB.x1, 0, CUB.z0 + 1.2); T.baranda.rotation.set(0, 0, 0);
    T.placaSuelta.visible = true; T.placaSuelta.position.set(2.2, 0.01, 2.1); T.placaSuelta.rotation.set(0, 0, 0);
    T.soporte.rotation.set(0, 0, 0); this.soloActores(false);
    for (const o of this.privados) { o.visible = false; o.scale.setScalar(1); }
    this.pernos.count = 0;
    this.panuelo.raiz.visible = true; this.cinta.raiz.visible = true;
    this.lluviaNivel = 0; this.polvoNivel = 0.4;
    this.gopro.raiz.visible = true; this.gopro.raiz.userData.conservar = false; this.gopro.soporte.visible = true; this.gopro.raiz.position.set(0, 0.13, 0.155); this.gopro.raiz.rotation.set(0, 0, 0);
    for (const a of Object.values(this.m.actores)) { a.primeraPersona(false); a.brazosFP = false; a.muslo.forEach((m) => (m.visible = true)); }
    this.m.luz.sol.castShadow = true; this.m.luz.extra.color.set("#ff2a1a");
    this.fpBrazo.visible = false;
  }
  manoFP(c: Cuadro, k: number) {
    if (k <= 0.01) return;
    const T = c.toma, f = T.mira.clone().sub(T.pos).normalize();
    const r = new THREE.Vector3().crossVectors(f, V(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
    const p = T.pos.clone().addScaledVector(f, 0.25 + 0.22 * k).addScaledVector(r, 0.22 - 0.1 * k).addScaledVector(u, -0.4 + 0.22 * k);
    this.fpBrazo.visible = true; this.fpBrazo.position.copy(p);
    this.fpBrazo.quaternion.copy(qMano(f.clone().addScaledVector(r, -0.25).addScaledVector(u, 0.3), u.clone().addScaledVector(r, 0.5), 1));
    this.fpBrazo.scale.setScalar(1);
  }
  lluviaNivel = 0; polvoNivel = 0.4;

  soltar(ps: Pieza[], t: number, vx = 0.4) {
    let n = 0;
    for (const p of ps) {
      const dt = t - p.t0; if (dt < 0 || dt > 6 || n >= 60) continue;
      caidaRigida(this.tmp, p.p0, p.v0, p.giro, dt, vx);
      this.tmp.updateMatrix(); this.m4.copy(this.tmp.matrix); this.pernos.setMatrixAt(n++, this.m4);
    }
    this.pernos.count = n; this.pernos.instanceMatrix.needsUpdate = true;
  }

  terminar(c: Cuadro) {
    const t = c.tAnim, w = viento(t, c.viento);
    this.torre.actualizar(t, 1);
    for (const l of this.desierto.luces) l.material.opacity = c.amb.estrellas;
    const est = c.amb.estrellas;
    this.desierto.tono(new THREE.Color(c.amb.cieloI).lerp(new THREE.Color("#ffffff"), 0.1 - est * 0.1).lerp(new THREE.Color(0.12, 0.2, 0.42), est * 0.6), Math.min(1, est + (c.amb.nubosidad > 0.95 ? 0.5 : 0)));
    const cam = c.toma.pos;
    const cerca = cam.y > ALTO - 40;
    for (const k of this.cables) { k.malla.visible = cerca; if (cerca) k.actualizar((((t % 60) + 60) % 60) + 5); }
    this.polvo.actualizar(t, cam, V(3 + w * 4, -0.2, 0.8), this.polvoNivel);
    this.chispas.actualizar(t, cam, V(2 + w * 3, 0.1, 0.5), this.polvoNivel * 0.5);
    this.lluvia.actualizar(t, cam, this.lluviaNivel);
    this.polvoSuelo.actualizar(t, new THREE.Color(c.amb.suelo).lerp(new THREE.Color("#ffffff"), 0.2), 0.12 + this.lluviaNivel * 0.2 + c.viento * 0.05);
    this.panuelo.actualizar(t, Math.min(1, 0.25 + w));
    this.gopro.led.visible = Math.floor(t * 2) % 2 === 0;
  }
}

export const pernosEn = (n: number, s: number, c: V3, r: number, t0: number, t1: number, f = 0.8) => {
  const q = azar(s * 31);
  return piezas(n, s, () => V(c[0] + (q() - 0.5) * r, c[1] + (q() - 0.5) * r * 0.3, c[2] + (q() - 0.5) * r), t0, t1, f);
};
