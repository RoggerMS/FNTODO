// Una pista por intérprete. La escritura avanza el cursor, sample(t) evalúa sin avanzar.
import {Actor} from './actor.js'
import * as T from 'three'

const V=(...p)=>new T.Vector3(...p)
const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))
const point=p=>p?.isObject3D?p.getWorldPosition(V()):p?.isVector3?p.clone():V(...p)
const itemOffset=V(-.31,.075,.38)
const up=V(0,1,0)
const palette={fire:0xff7026,ice:0x91e5ff,arcane:0xd38aff,aether:0x82fff6}
const floor=(at,yaw,size)=>itemOffset.clone().multiplyScalar(size).applyAxisAngle(up,yaw).add(at)
function place(obj,world){
  obj.position.copy(obj.parent?obj.parent.worldToLocal(world.clone()):world)
}
export class Performer{
  constructor(scene,options={}){
    this.actor=new Actor(options)
    this.root=this.actor.root
    scene.add(this.root)
    this.size=options.size??1
    this.root.scale.setScalar(this.size)
    this.duration=0
    this.clips=[]
    this.props=new Map()
    this.cursor={
      p:point(options.position||[0,0,0]),yaw:options.yaw||0,
      face:options.emotion||'neutral',hood:options.hood!==false,
      sword:!!options.sword,held:null,aim:null
    }
    this.sample(0)
  }
  setEmotion(name){this.cursor.face=name;return this}
  setHood(on=true){this.cursor.hood=!!on;return this}
  equipSword(on=true){
    if(on&&this.cursor.held)throw Error('La mano derecha está ocupada. Usa putDown() primero.')
    this.cursor.sword=!!on
    return this
  }
  lookAt(target){
    // Fijar una copia impide que una toma anterior dependa del último cuadro dibujado.
    this.cursor.aim=target?point(target):null
    return this
  }
  add(clip,seconds){
    if(!(Number.isFinite(seconds)&&seconds>0))throw Error('Duración inválida')
    this.clips.push({...this.cursor,pose:'idle',at:this.duration,seconds,...clip})
    this.duration+=seconds
    return this
  }
  pose(name,seconds=1,controls={}){return this.add({pose:name,controls:{...controls}},seconds)}
  wait(seconds){return this.pose('idle',seconds)}
  turnTo(yaw,seconds=.48){
    if(seconds!==0)this.add({endYaw:yaw},seconds)
    this.cursor.yaw=yaw
    return this
  }
  walkTo(x,y,z,style='walk'){
    const speed=Actor.speed[style]
    if(!speed)throw Error('Marcha desconocida: '+style)
    const end=V(x,y,z),delta=end.clone().sub(this.cursor.p)
    if(delta.length()<1e-6)return this
    const yaw=Math.atan2(delta.x,delta.z)+(speed<0?Math.PI:0)
    const angle=Math.abs(turn(this.cursor.yaw,yaw))
    if(angle>.01)this.turnTo(yaw,Math.max(.16,angle*.29))
    this.add({pose:style,end},delta.length()/(Math.abs(speed)*this.size))
    this.cursor.p=end
    return this
  }
  runTo(x,y,z){return this.walkTo(x,y,z,'run')}
  pickUp(object){
    if(!object?.isObject3D||this.cursor.held)throw Error('Se necesita una mano libre y un Object3D.')
    if(this.props.has(object))throw Error('Usa un objeto distinto por cada recogida de la pista.')
    this.equipSword(false)
    this.props.set(object,{start:this.duration+1.18,from:floor(this.cursor.p,this.cursor.yaw,this.size),until:Infinity})
    this.add({pose:'pickup',object},3)
    this.cursor.held=object
    return this
  }
  putDown(){
    const object=this.cursor.held
    if(!object)throw Error('No hay objeto en la mano.')
    const track=this.props.get(object)
    track.until=this.duration+3-1.18
    track.to=floor(this.cursor.p,this.cursor.yaw,this.size)
    this.add({pose:'pickup',reverse:true,object},3)
    this.cursor.held=null
    return this
  }
  castMagic(kind='aether',seconds=2){
    if(this.cursor.held)throw Error('Deposita el objeto antes de invocar magia.')
    this.equipSword(false)
    return this.add({pose:'cast',power:palette[kind]??kind},seconds)
  }
  sample(t){
    const time=T.MathUtils.clamp(t,0,this.duration)
    const clip=this.clips.find(k=>time<k.at+k.seconds)||{...this.cursor,pose:'idle',at:this.duration,seconds:1}
    const dt=time-clip.at,q=dt/clip.seconds
    const p=this.root.position.copy(clip.p)
    if(clip.end)p.lerp(clip.end,q)
    const yaw=clip.yaw+turn(clip.yaw,clip.endYaw??clip.yaw)*T.MathUtils.smoothstep(q,0,1)
    this.root.rotation.y=yaw
    const s={pose:clip.pose,emotion:clip.face,hood:clip.hood,sword:clip.sword,holding:!!clip.held&&!clip.object}
    if(clip.aim){
      const gaze=clip.aim.clone().sub(p)
      const h=turn(yaw,Math.atan2(gaze.x,gaze.z))
      s.headYaw=T.MathUtils.clamp(.79*h,-1.19,1.19)
      s.gazeX=T.MathUtils.clamp(h-s.headYaw,-1,1)
      s.headPitch=T.MathUtils.clamp(Math.atan2(1.39*this.size-gaze.y,Math.hypot(gaze.x,gaze.z)),-.57,.68)
    }
    this.actor.orb.material.color.set(clip.power??palette.aether)
    this.actor.update(clip.reverse?clip.seconds-dt:dt,Object.assign(s,clip.controls))
    for(const [obj,key] of this.props){
      const goal=time<key.start?key.from:time>=key.until?key.to:this.actor.grip.getWorldPosition(V())
      place(obj,goal)
    }
    return this.actor
  }
}
