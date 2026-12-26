import * as T from 'three'
import {Actor} from './actor.js'
const {PI,sin,cos}=Math
const V=(...p)=>new T.Vector3(...p), mix=T.MathUtils.lerp,rad=T.MathUtils.degToRad,degrees=T.MathUtils.radToDeg
const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b)
export const duration=30
export function timecode(t){
 const cs=Math.round(100*t),pad=n=>String(n).padStart(2,'0')
 return pad(Math.floor(cs/6000))+':'+pad(Math.floor(cs/100)%60)+'.'+pad(cs%100)
}
export const chapters=[[0,'El callejón'],[4.6,'Despertar'],[8.7,'Sospecha'],[11.7,'Los guantes'],[14.1,'El cristal'],[17.1,'La salida'],[26.7,'Valdoria']]
export const lines=[[1,4.2,'Lo último que recuerdas es una página de tu manga.'],[5.8,8.4,'Ahora te despiertas sobre piedra fría.'],[9,11.4,'¿Dónde estoy?'],[12,13.9,'Estos guantes…'],[15.7,18,'El cristal está caliente.'],[22.7,25.9,'Reconoces el sonido de las campanas.'],[27.2,29.8,'Valdoria. La ciudad de los siete campanarios.']]
// Cada muestra depende sólo del tiempo de montaje, incluso después de saltar de plano.
export function shot(t){
 const chapter=chapters.findLastIndex(c=>c[0]<=t)
 const s={pose:'lie',hood:true,emotion:'tired'}
 const frame={s,chapter,local:t,yaw:0,p:V(),fov:47,eye:null,aim:null}
 function cam(pos,to,fov){frame.eye=V(...pos);frame.aim=V(...to);frame.fov=fov}
 if(t<4.6){
  const k=t/4.6,z=13.65-9.1*k-2.08*ease(3.1,4.6,t),pass=ease(0,2.55,t)
  cam([.24-1.25*pass+1.09*ease(2.6,4.6,t),1.53+.23*pass-.71*ease(2.85,4.6,t),z],
      [-.95*(1-ease(1.35,3.4,t)),1.61-1.23*ease(1.45,4.5,t),Math.max(-.15,z-5.4)],55-10*ease(2.4,4.6,t))
 }else if(t<8.7){
  const u=t-4.6,k=ease(0,4.1,u),a=-.03-PI*k,r=2.48-.45*sin(PI*k)
  s.pose='wake';s.emotion=u<1.4?'tired':'confused';frame.local=u
  cam([sin(a)*r,1.05+1.14*sin(PI*k)+.32*k,cos(a)*r],[0,.35+.65*ease(.52,3.8,u),-.19+.29*ease(.44,2,u)],45+8*k)
 }else if(t<11.7){
  const u=t-8.7,look=-.59*ease(.04,.51,u)+1.13*ease(.92,1.62,u)-.54*ease(2.15,2.72,u)
  Object.assign(s,{pose:'idle',emotion:u<1.5?'worried':'confused',gazeX:look,headYaw:look,headPitch:.35*ease(2.25,3,u)})
  cam([.32-.62*u/3,1.49,1.63-.19*u/3],[0,1.39-.12*ease(2.3,3,u),0],40)
 }else if(t<14.1){
  s.pose='hands';s.first=true;frame.local=t-11.7
  frame.fov=70
 }else if(t<17.1){
  const u=t-14.1,k=ease(1.36,2.9,u),low=ease(0,1,u)
  Object.assign(s,{pose:'pickup',emotion:'surprised',gazeY:-.8,headPitch:.16})
  frame.local=u
  cam([-1.04+.46*k,.64-.41*low+.91*k,2-.85*low+1.23*k],[-.17,.92-.66*low+.68*k,.3-.22*k],48)
 }else{
  const u=t-17.1,turn=ease(0,1.32,u),time=Math.max(0,u-1.15)*1.18
  const final=ease(25.3,30,t)
  frame.local=time;frame.yaw=PI*turn
  s.pose=time>0?'walk':'idle';s.emotion='determined';s.holding=true
  s.move=ease(0,.27,time);s.turn=sin(PI*turn);s.headYaw=.43*sin(PI*turn);s.headPitch=-.24*final
  const z=frame.p.z=-time*Actor.speed.walk
  const d=ease(0,3,u)
  cam([-.58-.42*sin(u*.68)*d+.71*final,1.14+.09*d+.32*final,z+2.14+1.35*d+.54*final],[.03,.98+.31*d+1.77*final,z-.95*d-.94*final],45+6*d+8*final)
 }
 frame.held=t>=15.28
 return frame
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
 else view(camera,f.eye,f.aim,f.fov)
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
