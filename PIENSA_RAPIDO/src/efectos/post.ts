import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

export type Calidad = "baja" | "media" | "alta";
export const CALIDADES: Record<Calidad, { escala: number; msaa: number; sombra: number; dof: number; bloom: boolean; ao: boolean }> = {
  baja: { escala: 0.35, msaa: 0, sombra: 1024, dof: 0, bloom: false, ao: false },
  media: { escala: 0.55, msaa: 2, sombra: 2048, dof: 12, bloom: true, ao: true },
  alta: { escala: 1, msaa: 4, sombra: 4096, dof: 24, bloom: true, ao: true },
};

export type Acabado = {
  foco: number; desenfoque: number;
  exposicion: number; contraste: number; saturacion: number;
  sombras: THREE.Color; luces: THREE.Color;
  vineta: number; bloom: number; aberracion: number;
  flash: number; flashColor: THREE.Color; negro: number;
  grano: number; viejo: number; grabacion: number;
  desenfoqueMov: number;
};
export const acabadoBase = (): Acabado => ({
  foco: 5, desenfoque: 0, exposicion: 1, contraste: 1.05, saturacion: 1.1,
  sombras: new THREE.Color(0.95, 1, 1.08), luces: new THREE.Color(1.04, 1, 0.95),
  vineta: 0.35, bloom: 0.5, aberracion: 0.0015, flash: 0, flashColor: new THREE.Color(1, 1, 1), negro: 0,
  grano: 0.03, viejo: 0, grabacion: 0, desenfoqueMov: 0,
});

const VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const mat = (u: Record<string, THREE.IUniform>, fs: string, defines: Record<string, number> = {}) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: fs, defines, depthTest: false, depthWrite: false });

export class Post {
  rt: THREE.WebGLRenderTarget; a: THREE.WebGLRenderTarget; b: THREE.WebGLRenderTarget;
  quad = new FullScreenQuad();
  mBrillo: THREE.ShaderMaterial; mBlur: THREE.ShaderMaterial; mFinal: THREE.ShaderMaterial;

  constructor(private r: THREE.WebGLRenderer, public w: number, public h: number, public q: Calidad) {
    const c = CALIDADES[q];
    this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: c.msaa, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    const sw = Math.max(1, w >> 2), sh = Math.max(1, h >> 2);
    this.a = new THREE.WebGLRenderTarget(sw, sh, { type: THREE.HalfFloatType });
    this.b = this.a.clone();
    this.mBrillo = mat({ t: { value: this.rt.texture }, umbral: { value: 1.2 } }, `uniform sampler2D t; uniform float umbral; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c * smoothstep(umbral, umbral*2., l), vec3(8.)), 1.); }`);
    this.mBlur = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 d; varying vec2 vUv;
      void main(){ vec3 c = texture2D(t, vUv).rgb*.227; c += (texture2D(t, vUv+d*1.38).rgb + texture2D(t, vUv-d*1.38).rgb)*.316; c += (texture2D(t, vUv+d*3.23).rgb + texture2D(t, vUv-d*3.23).rgb)*.07; gl_FragColor = vec4(c,1.); }`);
    this.mFinal = mat({
      t: { value: this.rt.texture }, td: { value: this.rt.depthTexture }, tb: { value: this.a.texture },
      res: { value: new THREE.Vector2(w, h) }, near: { value: 0.1 }, far: { value: 100 },
      foco: { value: 5 }, dof: { value: 0 }, expo: { value: 1 }, con: { value: 1 }, sat: { value: 1 },
      cs: { value: new THREE.Color() }, cl: { value: new THREE.Color() }, vin: { value: 0 }, blo: { value: 0 }, abe: { value: 0 },
      flash: { value: 0 }, fc: { value: new THREE.Color() }, negro: { value: 0 }, grano: { value: 0 }, seed: { value: 0 }, viejo: { value: 0 }, grab: { value: 0 }, mov: { value: 0 },
    }, `
      uniform sampler2D t, td, tb; uniform vec2 res; uniform float near, far, foco, dof, expo, con, sat, vin, blo, abe, flash, negro, grano, seed, viejo, grab, mov; uniform vec3 cs, cl, fc;
      varying vec2 vUv;
      float z(vec2 uv){ float d = texture2D(td, uv).x*2.-1.; return 2.*near*far/(far+near-d*(far-near)); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0., 1.); }
      float coc(float d){ return clamp(abs(d-foco)/max(d, .01)*dof, 0., 1.); }
      void main(){
        vec2 uv = vUv; vec2 px = 1./res; float sc = res.y/1920.;
        if (grab > 0.) uv.x += sin(uv.y*90.+seed)*.0015*grab;
        float d0 = z(uv);
        vec2 dir = uv-.5;
        vec3 c = texture2D(t, uv).rgb;
        if (abe > 0.) { c.r = texture2D(t, uv+dir*abe*2.).r; c.b = texture2D(t, uv-dir*abe*2.).b; }
        if (mov > 0.) { vec3 acc = c; for (int i=1;i<8;i++){ acc += texture2D(t, uv + dir*mov*float(i)*.004).rgb; } c = acc/8.; }
        #if NS > 0
        if (dof > 0.) {
          float k = coc(d0); float rad = 14.*sc;
          if (k > .02) { vec3 acc = c; float wsum = 1.;
            for (int i=0;i<NS;i++){ float fi=float(i); float a=fi*2.39996; float rr=sqrt((fi+.5)/float(NS))*rad*k;
              vec2 o = uv + vec2(cos(a),sin(a))*rr*px; float dd=z(o); float w = dd < d0 - .5 ? coc(dd) : 1.;
              acc += texture2D(t,o).rgb*w; wsum += w; }
            c = acc/wsum; }
        }
        #endif
        #if AO
        if (d0 < far*.5) { float occ = 0.; float rr = clamp(res.y*.02/max(d0,.5), 2., 28.*sc+4.);
          for (int i=0;i<8;i++){ float a=float(i)*.785+hash(uv)*6.28; vec2 o=vec2(cos(a),sin(a))*rr*px;
            float d1=z(uv+o), d2=z(uv-o); float diff=(d0-(d1+d2)*.5)/d0; occ += smoothstep(.002,.03,diff)*(1.-smoothstep(.08,.2,diff)); }
          c *= 1.-occ/8.*.45; }
        #endif
        c += texture2D(tb, uv).rgb*blo;
        c = aces(c*expo);
        c = pow(c, vec3(1./2.2));
        float l = dot(c, vec3(.299,.587,.114));
        c *= mix(cs, cl, smoothstep(.1,.8,l));
        c = (c-.5)*con+.5;
        l = dot(c, vec3(.299,.587,.114));
        c = mix(vec3(l), c, sat);
        if (viejo > 0.) c = mix(c, vec3(l*1.08, l*.95, l*.78), viejo*.8);
        if (grab > 0.) { c = mix(c, mix(vec3(l), c, .35)*vec3(.95,1.05,1.0), grab); c *= 1.-.08*grab*step(.5, fract(uv.y*240.)); }
        float v = smoothstep(.95, .3, length(dir*vec2(1.1,1.))); c *= mix(1.-vin, 1., v);
        c += (hash(uv*res+seed)-.5)*grano;
        c = mix(c, fc, flash);
        c *= 1.-negro;
        gl_FragColor = vec4(clamp(c,0.,1.), 1.);
      }`, { NS: c.dof, AO: c.ao ? 1 : 0 });
  }

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, f: Acabado, seed: number) {
    const r = this.r, c = CALIDADES[this.q];
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam);
    if (c.bloom) {
      const p = (m: THREE.ShaderMaterial, tgt: THREE.WebGLRenderTarget) => { this.quad.material = m; r.setRenderTarget(tgt); this.quad.render(r); };
      p(this.mBrillo, this.a);
      for (const k of [1, 2, 3]) {
        this.mBlur.uniforms.t.value = this.a.texture; this.mBlur.uniforms.d.value.set(k / this.a.width, 0); p(this.mBlur, this.b);
        this.mBlur.uniforms.t.value = this.b.texture; this.mBlur.uniforms.d.value.set(0, k / this.a.height); p(this.mBlur, this.a);
      }
    }
    const u = this.mFinal.uniforms;
    u.near.value = cam.near; u.far.value = cam.far; u.foco.value = f.foco; u.dof.value = f.desenfoque; u.expo.value = f.exposicion;
    u.con.value = f.contraste; u.sat.value = f.saturacion; u.cs.value.copy(f.sombras); u.cl.value.copy(f.luces); u.vin.value = f.vineta;
    u.blo.value = c.bloom ? f.bloom : 0; u.abe.value = f.aberracion; u.flash.value = f.flash; u.fc.value.copy(f.flashColor); u.negro.value = f.negro;
    u.grano.value = f.grano; u.seed.value = (seed % 997) * 0.137; u.viejo.value = f.viejo; u.grab.value = f.grabacion; u.mov.value = f.desenfoqueMov;
    this.quad.material = this.mFinal; r.setRenderTarget(null); this.quad.render(r);
  }
  dispose() { this.rt.dispose(); this.a.dispose(); this.b.dispose(); this.mBrillo.dispose(); this.mBlur.dispose(); this.mFinal.dispose(); this.quad.dispose(); }
}
