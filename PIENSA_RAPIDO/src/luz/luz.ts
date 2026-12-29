import * as THREE from "three";
import { nube } from "../motor/texturas";
import { azar, lerp, V, type V3 } from "../motor/mate";

export type Ambiente = {
  cenit: string; horizonte: string; suelo: string; sol: string; solI: number; solDir: V3;
  disco: string; cieloI: string; rebote: string; hemiI: number; niebla: number; nubes: string; nubosidad: number; estrellas: number; env: number;
};

export const AMBIENTES: Record<string, Ambiente> = {
  dia: { cenit: "#2f6fc4", horizonte: "#e9d2b4", suelo: "#c99a6a", sol: "#fff0d8", solI: 3.2, solDir: [0.5, 0.75, 0.4], disco: "#fff4dc", cieloI: "#b9d4ff", rebote: "#c58d5c", hemiI: 0.9, niebla: 0.00028, nubes: "#ffffff", nubosidad: 0.55, estrellas: 0, env: 0.6 },
  tormenta: { cenit: "#1c222c", horizonte: "#6d6a68", suelo: "#4a4038", sol: "#b7c4d6", solI: 1.1, solDir: [-0.4, 0.8, 0.3], disco: "#8a8f98", cieloI: "#8d99ad", rebote: "#4a3d33", hemiI: 1.0, niebla: 0.0009, nubes: "#3c414c", nubosidad: 1, estrellas: 0, env: 0.7 },
  tarde: { cenit: "#3b78b8", horizonte: "#f0c99a", suelo: "#c48b5c", sol: "#ffe1b5", solI: 3.0, solDir: [-0.6, 0.45, 0.5], disco: "#ffe7c0", cieloI: "#b5ccee", rebote: "#c58d5c", hemiI: 0.85, niebla: 0.0003, nubes: "#f6e6d8", nubosidad: 0.45, estrellas: 0, env: 0.6 },
  ocaso: { cenit: "#27315e", horizonte: "#ff8a4c", suelo: "#8a4a3a", sol: "#ff9a55", solI: 2.6, solDir: [-0.8, 0.12, 0.55], disco: "#ffb36b", cieloI: "#8d8fc8", rebote: "#8a4a30", hemiI: 0.8, niebla: 0.00035, nubes: "#ff9f80", nubosidad: 0.7, estrellas: 0.1, env: 0.5 },
  crepusculo: { cenit: "#141b3d", horizonte: "#b25a5a", suelo: "#3c2a30", sol: "#ff7a5a", solI: 1.5, solDir: [-0.9, 0.06, 0.3], disco: "#ff8a5a", cieloI: "#6f78b8", rebote: "#3a2a30", hemiI: 0.8, niebla: 0.00035, nubes: "#7a5a78", nubosidad: 0.6, estrellas: 0.5, env: 0.5 },
  noche: { cenit: "#050a1c", horizonte: "#1d2c55", suelo: "#141827", sol: "#8fb0ff", solI: 1.3, solDir: [0.6, 0.5, 0.6], disco: "#dfe8ff", cieloI: "#4d64a8", rebote: "#1c2030", hemiI: 0.6, niebla: 0.0006, nubes: "#2a3555", nubosidad: 0.5, estrellas: 1, env: 0.25 },
};

const cA = new THREE.Color(), cB = new THREE.Color();
const mc = (a: string, b: string, t: number) => "#" + cA.set(a).lerp(cB.set(b), t).getHexString();
export function mezclar(a: string, b: string, t: number): Ambiente {
  const A = AMBIENTES[a], B = AMBIENTES[b]; if (t <= 0) return A; if (t >= 1) return B;
  const o = {} as Record<string, unknown>;
  for (const k of Object.keys(A) as (keyof Ambiente)[]) {
    const x = A[k], y = B[k];
    o[k] = typeof x === "string" ? mc(x, y as string, t) : Array.isArray(x) ? x.map((v, i) => lerp(v, (y as V3)[i], t)) : lerp(x as number, y as number, t);
  }
  return o as Ambiente;
}

export class Luz {
  sol = new THREE.DirectionalLight();
  hemi = new THREE.HemisphereLight();
  borde = new THREE.PointLight("#ffffff", 1, 0, 1);
  relleno = new THREE.PointLight("#ffffff", 1, 0, 1);
  extra = new THREE.PointLight("#ff2a1a", 0, 12, 2);
  lateral = new THREE.SpotLight("#ffffff", 0, 0, 0.6, 0.5, 1);
  cielo: THREE.Mesh; u: Record<string, THREE.IUniform>;
  nubes: THREE.Sprite[] = [];
  niebla = new THREE.FogExp2("#fff", 0.0003);
  rayo = 0; rellenoK = 1;

  constructor(private scene: THREE.Scene, sombra: number) {
    this.u = { cenit: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, suelo: { value: new THREE.Color() }, sol: { value: new THREE.Color() }, dir: { value: V() }, est: { value: 0 }, rayo: { value: 0 } };
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position = p.xyww; }`,
      fragmentShader: `uniform vec3 cenit, hor, suelo, sol, dir; uniform float est, rayo; varying vec3 vD;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164)))*43758.5453); }
        void main(){ vec3 d = normalize(vD); float y = d.y;
          vec3 c = y > 0. ? mix(hor, cenit, pow(clamp(y,0.,1.), .45)) : mix(hor, suelo, clamp(-y*6.,0.,1.));
          float s = max(dot(d, normalize(dir)), 0.);
          c += sol*(pow(s, 12.)*.18 + pow(s, 160.)*.45 + smoothstep(.9993,.9996,s)*4.);
          if (est > 0. && y > 0.) { vec3 g = d*300.; vec3 q = floor(g); vec3 f = fract(g)-.5; float k = h(q); c += vec3(step(.995,k)*smoothstep(.35,0.,length(f)))*est*smoothstep(.05,.4,y)*2.; }
          c += vec3(.6,.7,1.)*rayo;
          gl_FragColor = vec4(c,1.); }`,
    }));
    this.cielo.frustumCulled = false; this.cielo.renderOrder = -10;
    this.sol.castShadow = true; this.sol.shadow.mapSize.set(sombra, sombra);
    this.sol.shadow.bias = -0.0004; this.sol.shadow.normalBias = 0.02;
    this.lateral.castShadow = true; this.lateral.shadow.mapSize.set(Math.min(2048, sombra), Math.min(2048, sombra)); this.lateral.shadow.bias = -0.0005;
    this.lateral.visible = false;
    scene.add(this.cielo, this.sol, this.sol.target, this.hemi, this.borde, this.relleno, this.extra, this.lateral, this.lateral.target);
    scene.fog = this.niebla;
    const r = azar(5), tx = nube();
    for (let i = 0; i < 70; i++) {
      const m = new THREE.SpriteMaterial({ map: tx, fog: false, depthWrite: false, transparent: true });
      const s = new THREE.Sprite(m);
      const a = r() * Math.PI * 2, d = 400 + r() * 5000;
      s.userData = { a, d, y: 900 + r() * 700, s: 500 + r() * 900, k: r() };
      if (i < 18) { s.userData.y = 520 + r() * 400; s.userData.d = 150 + r() * 1200; }
      scene.add(s); this.nubes.push(s);
    }
  }

  /** Actualiza el ambiente. `centro` es el punto alrededor del cual se proyectan sombras. */
  aplicar(A: Ambiente, cam: THREE.Camera, centro: THREE.Vector3, radio: number, t: number, viento: number) {
    const dir = V(...A.solDir).normalize();
    this.u.cenit.value.set(A.cenit); this.u.hor.value.set(A.horizonte); this.u.suelo.value.set(A.suelo); this.u.sol.value.set(A.disco);
    this.u.dir.value.copy(dir); this.u.est.value = A.estrellas; this.u.rayo.value = this.rayo;
    this.sol.color.set(A.sol); this.sol.intensity = A.solI + this.rayo * 4;
    this.hemi.color.set(A.cieloI); this.hemi.groundColor.set(A.rebote); this.hemi.intensity = A.hemiI + this.rayo;
    this.niebla.color.set(A.horizonte); this.niebla.density = A.niebla;
    this.scene.environmentIntensity = A.env;
    this.sol.target.position.copy(centro);
    this.sol.position.copy(centro).addScaledVector(dir, radio * 3);
    const sc = this.sol.shadow.camera;
    sc.left = sc.bottom = -radio; sc.right = sc.top = radio; sc.near = 0.5; sc.far = radio * 7; sc.updateProjectionMatrix();
    // luz de contorno y relleno dependientes de la cámara para mantener legibles los rostros
    const toCam = cam.position.clone().sub(centro).setY(0).normalize();
    const lado = V(-toCam.z, 0, toCam.x);
    this.borde.position.copy(centro).addScaledVector(toCam, -5).addScaledVector(lado, 3).add(V(0, 3, 0));
    this.borde.color.set(A.cieloI).lerp(new THREE.Color("#ffffff"), 0.4); this.borde.intensity = 6 * this.rellenoK; this.borde.distance = 20;
    this.relleno.position.copy(centro).addScaledVector(toCam, 5).addScaledVector(lado, -3).add(V(0, 1.5, 0));
    this.relleno.color.set(A.cieloI); this.relleno.intensity = 3 * this.rellenoK; this.relleno.distance = 18;
    for (const n of this.nubes) {
      const k = n.userData;
      const cerca = k.d < 1400 && k.y < 950;
      const vis = cerca ? clamp01((A.nubosidad - 0.8) / 0.2) : clamp01((A.nubosidad - k.k * 0.6) * 2);
      n.visible = vis > 0.01;
      const a = k.a + t * 0.002 * (1 + viento);
      n.position.set(Math.cos(a) * k.d, k.y, Math.sin(a) * k.d);
      n.scale.set(k.s * 2, k.s, 1);
      n.material.color.set(A.nubes); n.material.opacity = vis * 0.85;
    }
  }
}
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
