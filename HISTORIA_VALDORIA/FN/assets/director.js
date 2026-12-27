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
// La misma curva entre fachadas del plano original, dilatada de 4,6 a 8 s.
// El avance sigue durante la interferencia anterior al corte cenital.
export function alleyTravel(t,cam){
 const u=t*4.6/8,k=u/4.6,z=13.65-9.1*k-2.08*ease(3.1,4.6,u),pass=ease(0,2.55,u)
 cam(.24-1.25*pass+1.09*ease(2.6,4.6,u),1.53+.23*pass-.71*ease(2.85,4.6,u),z,
   V(-.95*(1-ease(1.35,3.4,u)),1.61-1.23*ease(1.45,4.5,u),Math.max(-.15,z-5.4)),
   55-10*ease(2.4,4.6,u))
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
