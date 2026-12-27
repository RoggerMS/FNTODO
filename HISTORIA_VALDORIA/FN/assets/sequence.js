import * as T from 'three'
import {market,V,put,line,at,grip,PI,sin,cos} from './market.js'
import {cueAt,score,marks} from './cues.js'
import {intro} from './intro.js'
import {plaza} from './plaza.js'
import {friendship} from './friendship.js'

const path=(a,b,k)=>a.clone().lerp(b,k)
const hidden=['cart','plank','horse','mud','mudHand','drip','towel','cloth','delivery','beam','spark','apple','appleMagic','bag','stool','bread','half','flask','notice','portal','glove','cap','paint','drip0','arrival','base']
const wardrobe=['skin','hair','cape','tunic']
export function stage(world){
 const m=market(world),{teo:B,milo:M}=m
 const cast=[B,M,m.bram,m.mom,m.kid,m.elf,m.man,m.lady,m.herald,...m.porters,m.roofer]
 const bits=[...m.pears,...m.drops]
 function prepare(time,n,prop){
  // Una muestra no hereda utilería ni siluetas del plano que se vio antes.
  for(const a of cast)a.root.visible=a.shadow.visible=false
  for(const name of hidden)if(m[name])m[name].visible=false
  for(const bit of bits)bit.visible=false
  m.light.intensity=0
  m.man.root.scale.setScalar(1)
  m.mud.scale.setScalar(1)
  m.drip.position.y=-.09
  m.seat1.visible=m.seat2.visible=true
  m.flap.rotation.x=.055*sin(2.9*time)
  m.flap.rotation.z=0; m.sheet.position.y=3.10
  const sway=sin(2.7*time)
  m.cord.position.set(-5.77,1.29,-13.53)
  line(m.loop,V(-5.75,2.32,-13.48),m.cord.position)
  line(m.rope,m.peg,m.peg)
  m.blue.forEach((fruit,i)=>{
   const p=put(fruit,-5.38+.258*(i%4),1.35+.26*Math.floor(i/4)+.034*sin(3*time+i),-13.26-.204*(i%2)).position
   fruit.visible=m.ties[i].visible=true
   line(m.ties[i],m.peg,p)
  })
  m.sheet.rotation.x=.13*sway;m.sheet.position.z=6-.75*sin(m.sheet.rotation.x)
  world.layers.alley.userData.flutter?.(time)
  m.leaves.forEach((leaf,j)=>{
   leaf.visible=n===1
   put(leaf,.35+1.31*sin(time*.91+j*2),.08+.06*sin(time*4+j),2+j*2+time*1.26)
   leaf.rotation.y=3*time
  })
  prop.root.visible=false;prop.root.rotation.x=prop.root.rotation.z=0
  prop.halo.scale.setScalar(.5)
 }
 function direct(time,A,f,camera,prop,speaking=true){
  const scene=score[f.chapter],n=f.chapter+1,t=Math.round((time-scene.start)*10000)/10000
  const I=(a,b)=>a<=t&&t<b,L=(a,b)=>T.MathUtils.clamp((t-a)/(b-a),0,1)
  const E=(a,b)=>T.MathUtils.smoothstep(t,a,b),W=(a,b,d=.35)=>E(a,a+d)-E(b-d,b)
  const mood=(...list)=>{let o='neutral';for(let i=0;i<list.length;i+=2)if(t>=list[i])o=list[i+1];return o}
  const sp=cueAt(time)?.[3],look=f.s
  f.shot=marks.findLastIndex(x=>x<=time)+1
  f.line=cueAt(time);f.scene=n;f.sceneTime=t;f.part=scene.part
  prepare(time,n,prop)
  function actor(a,name,x,z,yaw,params={},y=0){
   const {pace,phase,...state}=params
   const speed=({slow:.68,run:2.8,fear:.58,back:.74})[state.pose]||1.12
   const local=phase??(pace!=null?pace/speed/a.root.scale.y:t)
   const beat=time+(a===A?0:a===B?.76:a===M?1.82:x*.53)
   const active=speaking&&sp===name
   const rest=state.freeze==null&&!pace&&!state.seated&&!['wake','lie','pickup','sit','jump'].includes(state.pose)
   const opts={wind:1.24+.3*sin(time),headYaw:.05*sin(beat*1.4),headPitch:.035*cos(beat*2),...state,
    clock:state.freeze??beat,weight:state.weight??(rest?.012*sin(beat*1.94):0),hood:a===A,talk:active,storyPocket:a===A}
   if(rest){
    opts.gazeX??=.115*sin(beat*2.9)+.08*sin(beat*.8)
    opts.gazeY??=.076*cos(beat*2.3)
    opts.headRoll??=.019*sin(beat*1.7)
    if(active)opts.headPitch+=.033*sin(beat*6.2)
   }
   put(a.root,x,y,z);a.root.rotation.y=yaw
   if(a===A){
    for(const k of wardrobe)opts[k]=look[k]
    f.s=opts;f.local=local;f.yaw=yaw;f.p.copy(a.root.position)
   }
   a.update(local,opts)
   if(a.shadow)put(a.shadow,x,.014,z)
  }
  function extra(a,on,...args){
   a.root.visible=a.shadow.visible=!!on
   if(on)actor(a,...args)
  }
  function shot(eye,aim,fov=44){
   camera.position.copy(eye);camera.lookAt(aim);camera.fov=fov;camera.updateProjectionMatrix()
   f.eye=eye.clone();f.aim=aim.clone();f.fov=fov
  }
  function cam(x,y,z,v,fov){shot(V(x,y,z),v,fov)}
  function own(target,angle=62){
   f.s.first=true;A.head.visible=false
   shot(at(A.eyes,0,.03,.115),target,angle)
  }
  const sway=sin(time*2.92)
  extra(m.roofer,n>=4,'-',-8.67+.26*sway,-28.51,.32,{pose:'sit',armL:2.77,headPitch:.4},7.06+.07*sin(time*1.5))
  m.roofer.shadow.visible=false;m.bucket.visible=m.safety.visible=n>=4
  put(m.bucket,-9.19+.23*sway,7.12,-28.34);m.bucket.rotation.z=.36*sway
  line(m.safety,V(-8.67,10.12,-28.6),V(-8.67+.26*sway,7.26,-28.48))
  const run=n<=4?intro:n<=10?plaza:friendship
  run({t,n,A,B,M,m,f,camera,prop,world,actor,extra,I,L,E,W,mood,cam,shot,own,sp,path})
  if(m.cart.visible){
   const {x,z}=m.cart.position
   for(const w of m.wheels)w.rotation.z=-x/.55
   for(const leg of m.legs)leg.rotation.z=.51*sin(x*3.42)*leg.userData.phase
   m.horse.visible=true;put(m.horse,x,.026*sin(x*6.84),z)
   extra(m.bram,true,'Bram',x+.22,z,1.37,{pose:'sit',emotion:'worried',headYaw:n===5?-.88:0,armL:1.2,armR:1.2},1.67)
   m.bram.shadow.visible=false
  }
  if(n===5&&I(2.5,3.25)){
   const j=.079*W(2.5,3.25,.09)
   camera.translateY(j*sin(t*64));camera.translateX(j*cos(t*38));camera.rotateZ(j*sin(t*29))
  }
  f.held=prop.root.visible&&((n===3&&t>=25.29)||n===16)
 }
 return {m,direct}
}
