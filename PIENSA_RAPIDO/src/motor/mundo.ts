import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Personaje, type Diseno, type Pose } from "../personajes/personaje";
import { Luz, AMBIENTES, type Ambiente } from "../luz/luz";
import { aplicarToma, toma, type Toma } from "../camara/camara";
import { Post, CALIDADES, acabadoBase, type Acabado, type Calidad } from "../efectos/post";
import { V } from "./mate";

/** Estado de un fotograma que escribe el episodio. */
export type Cuadro = {
  t: number; tAnim: number; toma: Toma; amb: Ambiente; fin: Acabado;
  centro: THREE.Vector3; radioSombra: number; viento: number;
  poses: Record<string, Pose | undefined>;
  /** objetos que dependen de la posición final de las manos */
  despues: (() => void)[];
};

export interface Episodio {
  elenco: Record<string, Diseno>;
  construir(m: Mundo): void;
  animar(m: Mundo, c: Cuadro, t: number): void;
}

export class Mundo {
  scene = new THREE.Scene();
  cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.1, 12000);
  luz: Luz; post: Post;
  actores: Record<string, Personaje> = {};
  private env: THREE.WebGLRenderTarget;
  constructor(private r: THREE.WebGLRenderer, w: number, h: number, public q: Calidad, public ep: Episodio) {
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NoToneMapping;
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(new RoomEnvironment(), 0.04); pm.dispose();
    this.scene.environment = this.env.texture;
    this.luz = new Luz(this.scene, CALIDADES[q].sombra);
    this.post = new Post(r, w, h, q);
    this.cam.aspect = w / h;
    let i = 1;
    for (const [k, d] of Object.entries(ep.elenco)) { const p = new Personaje(d, i++); this.actores[k] = p; this.scene.add(p.raiz); }
    ep.construir(this);
  }
  /** Coloca un actor dentro de un marco (por ejemplo una plataforma inclinada). */
  enMarco(k: string, marco: THREE.Object3D) { const a = this.actores[k].raiz; if (a.parent !== marco) marco.add(a); }

  dibujar(t: number, seed: number) {
    const c: Cuadro = { t, tAnim: t, toma: toma([0, 2, 5], [0, 1, 0]), amb: AMBIENTES.dia, fin: acabadoBase(), centro: V(), radioSombra: 6, viento: 0.3, poses: {}, despues: [] };
    this.luz.rayo = 0; this.luz.rellenoK = 1; this.luz.lateral.visible = false; this.luz.lateral.intensity = 0; this.luz.extra.intensity = 0;
    for (const k in this.actores) this.enMarco(k, this.scene);
    this.ep.animar(this, c, t);
    for (const k in this.actores) {
      const p = c.poses[k];
      if (p) this.actores[k].aplicar(p, c.tAnim); else this.actores[k].raiz.visible = false;
    }
    for (const f of c.despues) f();
    const d = aplicarToma(this.cam, c.toma, c.tAnim);
    c.fin.foco = c.toma.foco ?? d; c.fin.desenfoque = c.toma.dof ?? c.fin.desenfoque;
    this.luz.aplicar(c.amb, this.cam, c.centro, c.radioSombra, c.tAnim, c.viento);
    this.post.render(this.scene, this.cam, c.fin, seed);
    return c;
  }
  dispose() {
    this.post.dispose(); this.env.dispose();
    this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); });
    void this.r;
  }
}
