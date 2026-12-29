import * as T from 'three'
import {alley} from './alley.js'
import {city, palace} from './city.js'
const V=(...a)=>new T.Vector3(...a)
const clamp=T.MathUtils.clamp
function radial(){
 const c=document.createElement('canvas'); c.width=c.height=128
 const g=c.getContext('2d'),f=g.createRadialGradient(64,64,1,64,64,64)
 f.addColorStop(0,'#fff');f.addColorStop(.32,'#ffffff90');f.addColorStop(1,'#ffffff00')
 g.fillStyle=f;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
const glow=radial()
export class World {
 constructor(){
  const scene=this.scene=new T.Scene()
  this.layers={};this.limits={};this.mode=null
  this.hemi=new T.HemisphereLight(0xffe9ec,0xaca1cf,2)
  this.sun=new T.DirectionalLight(0xffedc2,2.15)
  this.fill=new T.DirectionalLight(0xaccdff,.65)
  this.fill.position.set(-6,5,6)
  scene.add(this.hemi,this.sun,this.sun.target,this.fill)
  const sh=this.sun.shadow
  this.sun.castShadow=true
  sh.mapSize.set(1536,1536)
  Object.assign(sh.camera,{left:-12,right:12,bottom:-12,top:12,near:.1,far:65})
  sh.normalBias=.019;sh.bias=-.0002;sh.radius=2
  scene.fog=new T.FogExp2(0xffebdf,.019)
  this.sky=new T.Mesh(new T.SphereGeometry(700,32,16),new T.ShaderMaterial({
   uniforms:{zenith:{value:new T.Color()},horizon:{value:new T.Color()}},
   side:T.BackSide,depthWrite:false,
   vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 p;uniform vec3 zenith,horizon;
   float hash(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
   float clouds(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
   }
   void main(){vec3 d=normalize(p);float k=pow(clamp(d.y*1.45,0.,1.),.62);
   float sun=pow(max(0.,dot(d,normalize(vec3(.18,.29,-1.)))),18.);
   vec3 sky=mix(horizon,zenith,k)+sun*vec3(.54,.32,.14);
   if(d.y>.24){
     vec2 uv=d.xz/d.y*vec2(2.8,4.1)+vec2(2.03,5.11);
     float a=clouds(uv)*.64+clouds(uv*2.6)*.25+clouds(uv*6.1)*.11;
     float density=smoothstep(.24,.65,d.y)*smoothstep(.52,.71,a);
     sky=mix(sky,mix(zenith,horizon,.71),density*.88);
   }
   gl_FragColor=vec4(sky,1.);
   #include <colorspace_fragment>
   }`}))
  scene.add(this.sky)
  const dust=new T.BufferGeometry(),data=[]
  for(let i=0;i<950;i++) data.push(6*Math.sin(43.92*i),6*((i*.618)%1),12*Math.cos(11.3*i))
  dust.setAttribute('position',new T.Float32BufferAttribute(data,3))
  this.dust=new T.Points(dust,new T.PointsMaterial({map:glow,transparent:true,opacity:.72,color:0xffdf9b,size:.034,depthWrite:false,blending:T.AdditiveBlending}))
  this.blob=new T.Mesh(new T.PlaneGeometry(1.68,.91),new T.MeshBasicMaterial({map:glow,transparent:true,color:0x1f0e29,depthWrite:false,opacity:.76}))
  this.blob.rotation.x=-Math.PI/2
  scene.add(this.dust,this.blob)
  this.set('alley')
 }
 set(mode){
  if(this.mode===mode)return
  this.mode=mode
  this.blocks=[]
  for(const [id,make] of Object.entries({alley,city,palace})){
   const show=(id==='palace')===(mode==='palace')
   if(show&&!this.layers[id]){
    const g=this.layers[id]=new T.Group();g.name=id
    this.limits[id]=[];make(g,this.limits[id]);this.scene.add(g)
   }
   if(this.layers[id])this.layers[id].visible=show
   if(show)this.blocks.push(...this.limits[id])
  }
  this.sky.visible=mode!=='palace'
 }
 allowed(x,z,r=.26){
  if(this.mode==='palace'){if(Math.abs(x)>7.5-r||z>9-r||z< -10+r)return false}
  // Zonas transitables [x0,x1,z0,z1]: callejón, mercado, juglares, camino, calle del mesón y plaza.
  else if(![[-3.26,3.26,-12,19],[-168,168,-20.3,-11],[-13.9,-3.4,-34.6,-25.4],[-11,-6.4,-120,-19],[-39,-24,-33,-19],[13,22,-149,-19],[-12,31,18,23.7],[29,57,11,39],[-42,-11,11,39]]
   .some(([a,b,c,d])=>x>=a+r&&x<=b-r&&z>=c+r&&z<=d-r))return false
  return !this.blocks.some(([l,h,n,f])=>x>l-r&&x<h+r&&z>n-r&&z<f+r)
 }
 constrain(from,to,r=.26){
  const a=from.clone(),d=to.clone().sub(a),steps=Math.ceil(d.length()/.12)
  if(!steps)return a
  d.divideScalar(steps)
  for(let i=0;i<steps;i++){
   if(this.allowed(a.x+d.x,a.z,r))a.x+=d.x
   if(this.allowed(a.x,a.z+d.z,r))a.z+=d.z
  }
  a.y=to.y
  return a
 }
 light(s,pos,t){
  // Pasa un carruaje de vez en cuando (cada 45 s del reloj de escena).
  const cart=this.layers.city?.getObjectByName('carriage')
  if(cart&&s.cam!=='movie'){const u=(t+54.1)%60;cart.position.set(-48+u*1.9,0,-17.2);cart.visible=u<50}
  const castle=this.mode==='palace',night=s.day==='night',dusk=s.day==='sunset'
  const f=s.light
  this.hemi.color.set(night?0x8298ef:dusk?0xffc5b8:0xffe9ec)
  this.hemi.intensity=f*(night?1.1:castle?2.35:2)
  this.sun.intensity=f*(night?.55:dusk?1.95:2.15)
  this.fill.intensity=f*(night?.42:.65)
  this.sun.color.set(night?0xbacaff:dusk?0xffb467:0xffedc2)
  this.sun.target.position.set(pos.x,0,pos.z)
  this.sun.position.copy(this.sun.target.position).add(V(7,dusk?11:23,-19))
  this.sun.castShadow=s.shadows
  const sky=this.sky.material.uniforms
  sky.horizon.value.set(night?0x434477:dusk?0xffc491:0xfff5dd)
  sky.zenith.value.set(night?0x10102e:dusk?0x9967ac:0x4da3ed)
  this.scene.fog.color.set(castle?0x704476:night?0x302859:dusk?0xffbf99:0xd7e8f8)
  this.scene.fog.density=s.fog*(castle?.021:.006)
  this.dust.visible=s.dust
  this.dust.position.set(pos.x+.45*Math.sin(t*.3),Math.sin(t*.2),pos.z)
  this.dust.rotation.y=t*.019
  this.blob.position.set(pos.x,.029+pos.y,pos.z)
  this.blob.visible=s.shadows
 }
}
export class Prop {
 constructor(scene){
  this.root=new T.Group()
  this.models={
    gem:new T.Mesh(new T.OctahedronGeometry(.077),new T.MeshStandardMaterial({color:0x65fffc,roughness:.26,emissive:0x13bcbf,flatShading:true})),
    fruit:new T.Mesh(new T.SphereGeometry(.075,18,12),new T.MeshStandardMaterial({color:0xff333a,roughness:.48})),
    orb:new T.Mesh(new T.IcosahedronGeometry(.074,2),new T.MeshStandardMaterial({color:0xaa68ff,emissive:0x8125da,flatShading:true}))
  }
  const leaf=new T.Mesh(new T.SphereGeometry(.025),new T.MeshLambertMaterial({color:0x58a337}))
  leaf.scale.set(1.4,.31,.65);leaf.rotation.z=.5;leaf.position.set(.02,.085,0);this.models.fruit.add(leaf)
  this.halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}))
  this.halo.scale.setScalar(.5)
  this.root.add(...Object.values(this.models),this.halo)
  scene.add(this.root)
 }
 show(actor,kind,held,t,origin){
  this.root.visible=kind!=='none'
  for(const [k,m] of Object.entries(this.models))m.visible=k===kind
  this.halo.visible=kind!=='fruit'
  this.halo.material.color.set(kind==='gem'?0x30fff9:0xcd90ff)
  this.halo.material.opacity=.5+.15*Math.sin(5*t)
  if(held)actor.grip.getWorldPosition(this.root.position)
  else this.root.position.copy(origin)
  this.root.scale.copy(actor.root.scale)
  // El objeto en reposo no gira. Una vez recogido comparte el giro de la mano.
  if(held)actor.right.hand.getWorldQuaternion(this.root.quaternion)
  else this.root.rotation.set(0,0,0)
 }
}
