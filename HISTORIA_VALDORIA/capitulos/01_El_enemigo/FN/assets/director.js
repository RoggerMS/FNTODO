import {voices,scenes,duration as filmDuration} from './cues.js'
import * as T from 'three'
const {PI,sin,cos}=Math
const V=(...p)=>new T.Vector3(...p),rad=T.MathUtils.degToRad,degrees=T.MathUtils.radToDeg
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
export const duration=filmDuration
export function timecode(t){
 const cs=Math.round(100*t),pad=n=>String(n).padStart(2,'0')
 return pad(Math.floor(cs/6000))+':'+pad(Math.floor(cs/100)%60)+'.'+pad(cs%100)
}
export const chapters=scenes
export const lines=voices
// Cada muestra depende sólo del tiempo de montaje, incluso después de saltar de plano.
export function shot(t){
 const chapter=chapters.findLastIndex(c=>c[0]<=t)
 return {s:{pose:'idle',hood:true},chapter,local:t,yaw:0,p:V(),fov:47,eye:null,aim:null,held:false}
}
// C001 y C002 son dos momentos del mismo recorrido. La cámara sigue la
// dirección del vuelo sin copiar el aleteo y termina sobre el rostro.
// Cada punto corresponde a medio segundo del reloj del montaje.
const path=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'catmullrom')
const alleyEye=path([
 [-1.317,2.329,8.314],[-1.235,2.36,8.363],[-.963,2.435,8.25],
 [-.58,2.33,7.79],[-.24,2.07,7.03],[.03,1.8,6.18],
 [.13,1.61,5.32],[.035,1.37,4.48],[-.14,1.14,3.77],
 [-.29,.97,3.11],[-.38,.98,2.52],[-.49,1.18,1.94],
 [-.63,1.46,1.36],[-.68,1.705,.825],[-.61,1.861,.42],
 [-.516,1.911,.226],[-.48,1.92,.18]
])
const alleyAim=path([
 [-1.395,2.216,7.806],[-1.355,2.25,7.77],[-1.034,2.364,7.29],
 [-.468,2.045,6.48],[.067,1.858,5.5],[.24,1.56,4.5],
 [-.058,1.244,3.47],[-.33,1.09,2.52],[-.22,.827,1.37],
 [.025,.604,.51],[.086,.484,.09],[.052,.43,-.28],
 [0,.45,-.44]
])
export function alleyTravel(t,cam,face){
 const eye=alleyEye.getPoint(t/8)
 const aim=alleyAim.getPoint(Math.min(t/6,1)).lerp(face,ease(4.85,6.86,t))
 const fov=39+21*ease(.21,2.12,t)-12*ease(4.12,7.22,t)
 cam(eye.x,eye.y,eye.z,aim,fov)
}
function view(camera,p,to,fov){
 camera.position.copy(p);camera.lookAt(to);camera.fov=fov;camera.updateProjectionMatrix()
}
export function pov(camera,actor,yaw,pitch,fov){
 const eye=actor.eyes.getWorldPosition(V())
 // El cuello no debe interceptar la vista al mirar las botas.
 const down=ease(.84,1.33,pitch)
 const front=V(0,0,1).applyQuaternion(actor.root.quaternion)
 eye.addScaledVector(front,.285*down*actor.root.scale.x)
 const dir=V(sin(yaw)*cos(pitch),-sin(pitch),cos(yaw)*cos(pitch))
 view(camera,eye,eye.clone().add(dir),fov)
}
export function movieCamera(camera,actor,f,t){
 if(f.s.first)pov(camera,actor,.10*sin(f.local*3.2),.46+.34*ease(0,.96,f.local),f.fov)
 else if(f.eye&&f.aim)view(camera,f.eye,f.aim,f.fov)
}
export function cameraControl(camera,actor,world,s,t,state){
 const p=actor.root.position,h=actor.root.scale.x,yaw=actor.root.rotation.y
 const focus=p.clone().add(V(s.focusX,s.focusY*h,s.focusZ))
 const a=rad(s.pan),b=rad(s.tilt),height=s.height*h
 const mode=s.cam
 if(mode==='first'){
  const wake=state.pose==='wake'?1-ease(.42,1.9,t):state.pose==='lie'?1:0
  const get=state.pose==='pickup'?ease(0,1,t)-ease(1.38,2.7,t):0
  const inspect=state.pose==='hands'?.74:state.pose==='pickup'?.67+.62*get:state.sword||state.magic?.4:.05
  const blade=actor.sword.visible
  const pitch=blade?.55:inspect
  pov(camera,actor,yaw+a+s.headYaw-.84*get,T.MathUtils.clamp(pitch+b+s.headPitch-1.22*wake,-1.56,1.56),Math.min(110,s.fov+(blade||get>0?44:28)))
 }else if(mode==='free'){
  const eye=V(s.cx,s.cy,s.cz)
  view(camera,eye,eye.clone().add(V(-sin(a)*cos(b),-sin(b),-cos(a)*cos(b))),s.fov)
 }else if(mode==='fixed'){
  view(camera,V(s.cx,s.cy,s.cz),V(s.focusX,s.focusY,s.focusZ),s.fov)
 }else{
  const spin=mode==='orbit'?t*s.cameraSpeed*.55:0
  const az=a+(mode==='side'?PI/2:mode==='follow'?yaw+PI:mode==='third'?yaw:spin)
  const distance=s.distance*h
  let fov=s.fov
  const eye=focus.clone().add(V(sin(az)*cos(b)*distance,sin(b)*distance+height,cos(az)*cos(b)*distance))
  eye.y=Math.max(.12,eye.y)
  if(s.safe&&eye.y<3.6&&world.allowed(focus.x,focus.z,.09)){
   const ray=eye.clone().sub(focus)
   for(let f=.04;f<=1;f+=.02){
    const q=focus.clone().addScaledVector(ray,f)
    if(!world.allowed(q.x,q.z,.09)){
     const factor=Math.max(.12,f-.03)
     eye.copy(focus).addScaledVector(ray,factor)
     fov=Math.min(95,2*degrees(Math.atan(Math.tan(rad(s.fov)*.5)/factor)));break
    }
   }
  }
  view(camera,eye,focus,fov)
 }
}

// Pista externa para escenas programadas. Se evalúa DESPUÉS de actualizar los actores.
export class CameraTrack{
 constructor(camera){
  this.camera=camera;this.clips=[];this.duration=0
 }
 add(seconds,apply){
  if(!(seconds>0))throw Error('La duración de una toma debe ser positiva')
  this.clips.push({start:this.duration,seconds,apply})
  this.duration+=seconds
  return this
 }
 orbit(actor,degrees=360,seconds=5,{radius=2.35,height=1.42,target=1,from=0,fov=49}={}){
  return this.add(seconds,k=>{
   const p=actor.root.getWorldPosition(V()),a=rad(from+degrees*k)
   view(this.camera,p.clone().add(V(radius*sin(a),height,radius*cos(a))),p.add(V(0,target,0)),fov)
  })
 }
 follow(actor,seconds=5,{back=3.4,height=1.45,side=0,fov=45}={}){
  return this.add(seconds,()=>view(this.camera,actor.root.localToWorld(V(side,height,-back)),actor.root.localToWorld(V(0,1.12,.5)),fov))
 }
 setFirstPerson(actor,seconds=2.5,{pitch=.72,fov=70}={}){
  return this.add(seconds,()=>{actor.head.visible=false;pov(this.camera,actor,actor.root.rotation.y,pitch,fov)})
 }
 travel(start,end,aimStart,aimEnd,seconds=4,fov=47){
  return this.add(seconds,k=>view(this.camera,V(...start).lerp(V(...end),k),V(...aimStart).lerp(V(...aimEnd),k),fov))
 }
 sample(t){
  const q=this.clips.find(c=>t<c.start+c.seconds)||this.clips.at(-1)
  if(q)q.apply(ease(q.start,q.start+q.seconds,t))
 }
}

// Se rueda la elipsis mirando al mismo trozo de cielo desde las dos calles.
// Tanto la trayectoria de las aves como la cámara se calculan al rebobinar.
function swallows(parent){
 const flock=new T.Group()
 const dark=new T.MeshBasicMaterial({color:0x313051,side:T.DoubleSide})
 const plumes=new T.BufferGeometry()
 plumes.setAttribute('position',new T.Float32BufferAttribute([
  .19,0,0, .12,.05,.36, -.18,.021,.13,
  -.18,.021,.13, .12,.05,.36, -.22,-.02,.77,
  -.22,-.02,.77, -.13,.018,.26, -.21,.01,.11,
  -.12,0,.02, -.56,.035,.19, -.29,0,0
 ],3))
 const body=new T.SphereGeometry(1,10,7)
 for(let i=0;i<4;i++){
  const bird=new T.Group(),breast=new T.Mesh(body,dark)
  breast.scale.set(.31,.067,.09)
  bird.add(breast)
  for(const side of [-1,1]){
   const wing=new T.Mesh(plumes,dark)
   wing.scale.z=side
   bird.add(wing)
  }
  flock.add(bird)
 }
 parent.add(flock)
 return flock
}

export function bridge(camera,sky,frame,film){
 const {scene:n,sceneTime:t}=frame
 const dt=n===5?t-scenes[5][0]+scenes[4][0]:n===6?t:n===16?t-63:Infinity
 const span=dt<0?1.55:1.24
 const pass=film&&Math.abs(dt)<span
 if(sky.userData.flock)sky.userData.flock.visible=pass
 if(!film)return
 let amount=0
 if(pass){
  const flock=sky.userData.flock??=swallows(sky)
  const sign=n===16?-1:1
  flock.children.forEach((bird,i)=>{
   const u=dt-.16*i,side=i%2?1:-1
   bird.position.set(sign*(10*u+2),17.5+.53*i,2.7+.76*i*side+1.45*u)
   bird.rotation.set(.31*side,sign>0?-.15:PI+.15,.07*cos(2*u),'YXZ')
   const beat=.18+.65*sin(u*15+i*.23)
   bird.children[1].rotation.x=beat
   bird.children[2].rotation.x=-beat
  })
  amount=1-T.MathUtils.smootherstep(Math.abs(dt),0,span)
  const to=camera.getWorldDirection(V()),heading=Math.atan2(to.x,to.z)*(1-amount)
  const pitch=T.MathUtils.lerp(Math.asin(to.y),1.422,amount)
  camera.position.y+=1.62*amount
  camera.lookAt(camera.position.clone().add(V(sin(heading)*cos(pitch),sin(pitch),cos(heading)*cos(pitch))))
  camera.fov=T.MathUtils.lerp(camera.fov,48,amount)
 }else if((n===10&&t>54.85)||(n===11&&t<1.55)){
  // Misma óptica y mismo eje durante la réplica de Milo, de la cara al nudo.
  amount=n===10?ease(54.85,56,t):1-ease(0,1.55,t)
  camera.position.lerp(V(-11.19,1.59,-16.46),amount)
  camera.lookAt(frame.aim.clone().lerp(V(-10.72,1.31,-13.8),amount))
  camera.fov=T.MathUtils.lerp(camera.fov,43,amount)
 }else return
 camera.updateProjectionMatrix()
 frame.eye.copy(camera.position)
 frame.aim.copy(camera.position).add(camera.getWorldDirection(V()))
 frame.fov=camera.fov
}
