import * as T from 'three'
import {belfry} from './belfry.js'
import {market,V,put,line,at,sin,cos,ball} from './market.js'
import {cueAt,score,marks} from './cues.js'
import {solarSet,solarScene} from './solar.js'
import {returnToAlley} from './introCues.js'
import {intro} from './intro.js'
import {plaza} from './plaza.js'
import {Actor,liraDesign,fitGrip} from './actor.js'
import {theatre as makeTheatre} from './theatre.js'
import {requisites} from './requisites.js'
import {greeting} from './greeting.js'
import {bridgeScene,bridgeSet} from './bridgeScene.js'
import {endSet,stageTime,finale} from './finale.js'
import {offer} from './offer.js'
import {friendship} from './friendship.js'

const path=(a,b,k)=>a.clone().lerp(b,k)
const hidden=['cart','plank','horse','mud','mudHand','drip','towel','cloth','washRipple','delivery','beam','spark','apple','appleMagic','bag','bread','half','flask','notice','portal','glove','cap','paint','drip0','arrival']
const wardrobe=['skin','hair','cape','tunic']
// Integrar el tiempo de actuación, sin frenar el reloj del sonido ni
// acumular estado por fotograma. La repetición usa los mismos instantes.
const pauses=score.slice(30).flatMap(({lines},j)=>lines
 .filter(line=>/pensamiento|narrador/i.test(line[3]))
 .map(([a,b,,role])=>[a-[57,38,0][j],b-[57,38,0][j],role==='Narrador'?.71:.58]))
function performanceClock(u){
 let result=u
 for(const [a,b,k] of pauses){
  if(u<=a)break
  result-=k*(Math.min(u,b)-a)
 }
 return result
}
export function stage(world){
 const m=market(world),{teo:B,milo:M}=m
 const solar=solarSet(m),tower=belfry(world,m)
 const D=new Actor(liraDesign)
 D.shadow=ball(m.p,new T.MeshBasicMaterial({color:0x321831,transparent:true,opacity:.29,depthWrite:false}),0,.013,0,.44,.012,.30)
 m.p.add(D.root)
 const theatre=makeTheatre(m),kit=requisites(m)
 const bridge=bridgeSet(m,kit,theatre),end=endSet(m,theatre)
 const cast=[D,B,M,m.grumpy,m.bram,m.mom,m.kid,m.elf,m.man,m.lady,m.herald,...m.porters]
 const bits=[...m.pears,...m.drops,...m.washDrops]
 function prepare(time,n,prop){
  // Una muestra no hereda utilería ni siluetas del plano que se vio antes.
  for(const a of cast)a.root.visible=a.shadow.visible=false
  for(const name of hidden)if(m[name])m[name].visible=false
  for(const bit of bits)bit.visible=false
  kit.reset();bridge.reset(n);end.reset(n)
  m.light.intensity=0
  m.man.root.scale.setScalar(1)
  m.man.setClipPlane(null)
  if(m.cap.userData.mats)for(const mt of m.cap.userData.mats)mt.clippingPlanes=[]
  if(m.glove.userData.mats)for(const mt of m.glove.userData.mats)mt.clippingPlanes=[]
  m.cap.scale.setScalar(1);m.cap.rotation.set(0,0,0)
  m.glove.scale.setScalar(1);m.glove.rotation.set(0,0,0)
  m.portal.rotation.set(0,0,0)
  m.cloth.rotation.set(0,0,0);m.cloth.userData.shape?.(0,0)
  m.washTub.visible=n>=4
  m.mud.scale.setScalar(1)
  m.drip.position.y=-.09
  m.seat1.visible=m.seat2.visible=true
  const sway=sin(2.7*time)
  solar.reset(time,world.night,n>=12)
  // Animación sutil de los animales en el puesto de pociones y mascotas (primer puesto).
  const cr=m.curios
  cr.root.visible=n>=4
  cr.owlHead.rotation.y=.38*sin(time*1.35);cr.owlHead.rotation.z=.12*sin(time*2.1)
  cr.catHead.rotation.y=.26*sin(time*1.7+1);cr.catTail.rotation.z=.32*sin(time*3.4)
  const hop=Math.max(0,sin(time*2.2))**4
  cr.frog.position.y=1.04+.065*hop;cr.frog.scale.set(1-.08*hop,1+.14*hop,1-.08*hop)
  cr.cage.rotation.z=.06*sin(time*1.9);cr.bird.position.y=-.06+.018*Math.abs(sin(time*4.5))
  m.sheet.position.y=3.10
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
 function direct(time,A,f,camera,prop,speaking=true,quality='medium'){
  const scene=score[f.chapter],n=f.chapter+1,t=Math.round((time-scene.start)*10000)/10000
  const cue=cueAt(time)
  f.shot=marks.findLastIndex(x=>x<=time)+1
  // Anticipo sin diálogo ni desenlace. Muestrear el rescate real conserva
  // las manos, la ropa y la fase de la rueda aun si se salta desde el final.
  if(n===1&&t<returnToAlley){
   const u=t/returnToAlley,prior={...f,s:{...f.s},chapter:4}
   direct(score[4].start+2.19+.49*u,A,prior,camera,prop,false,quality)
   const eye=V(.59-.071*u,.52+.025*u,-15.976)
   const aim=V(-.59,.82,-15.86-.076*u)
   camera.position.copy(eye);camera.lookAt(aim);camera.rotateZ(.027-.068*u)
   camera.fov=69;camera.updateProjectionMatrix()
   Object.assign(f,prior,{shot:f.shot,chapter:0,scene:1,sceneTime:t,part:0,line:cue,
     take:'wheel',eye,aim,fov:camera.fov})
   return
  }
  // Conservar las fases originales de marcha, viento y gestos fuera del inserto.
  // Sólo el rescate y las escenas posteriores conservan la fase anterior.
  if(n===33&&t>=65&&t<87.47){
   // Volver a dirigir las tomas originales sin relanzar su diálogo ni su sonido.
   const [id,start,speed,offset,key]=t<70.82?[5,65,.71,.89,'rescue']:t<75.67?[12,70.82,.82,.15,'bread']:
    t<80.77?[21,75.67,1,23.21,'offer']:[28,80.77,.73,14.91,'tie']
   const prior={...f,s:{...f.s},chapter:id-1}
   direct(score[id-1].start+offset+(t-start)*speed,A,prior,camera,prop,false,quality)
   Object.assign(f,prior,{shot:f.shot,chapter:n-1,scene:n,sceneTime:t,part:scene.part,line:cue,take:key,recall:id})
   return
  }
  const actingTime=n>=31?stageTime(n,t):t
  if(n>=31)time=score[32].start+performanceClock(actingTime)
  const local=n===7&&t>=42.19?t-20:t
  if(n>=8)time-=13
  if(n>=7)time-=16
  if(n>=8||local!==t)time-=20
  if(n>=12)time-=34
  const I=(a,b)=>a<=local&&local<b,L=(a,b)=>T.MathUtils.clamp((local-a)/(b-a),0,1)
  const E=(a,b)=>T.MathUtils.smoothstep(local,a,b),W=(a,b,d=.35)=>E(a,a+d)-E(b-d,b)
  const mood=(...list)=>{let o='neutral';for(let i=0;i<list.length;i+=2)if(local>=list[i])o=list[i+1];return o}
  const sp=cue?.[3],look=f.s
  f.line=cue;f.scene=n;f.sceneTime=t;f.part=scene.part
  prepare(time,n,prop)
  function actor(a,name,x,z,yaw,params={},y=0){
   const {pace,phase,...state}=params
   const speed=({slow:.68,run:2.8,fear:.58,back:.74})[state.pose]||1.12
   const elapsed=phase??(pace!=null?pace/speed/a.root.scale.y:n>=31?actingTime:local)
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
    f.s=opts;f.local=elapsed;f.yaw=yaw;f.p.copy(a.root.position)
   }
   a.update(elapsed,opts)
   if(a.shadow)put(a.shadow,x,.014,z)
  }
  function extra(a,on,...args){
   a.root.visible=a.shadow.visible=!!on
   if(on){
    const pose=args[4]
    if(n>=16&&(a===theatre.kid||a===theatre.spectators[3]||a===theatre.spectators[5])){
     const seated=pose.seated??(pose.pose==='sit'?1:0)
     if(seated){
      const h=a===theatre.kid?.221:a===theatre.spectators[3]?.197:.203
      pose.hipOffset=h*seated/a.root.scale.y
      pose.crate=true
      pose.footR??=[-.124,.091,.423*seated];pose.footL??=[.124,.091,.423*seated]
     }
    }
    actor(a,...args)
   }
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
  // Tendero gruñón en el primer puesto (pociones y animales), visible al salir del callejón y caminar por el mercado.
  const showGrumpy=(n===4&&t>=18)||(n>=5&&n<=16&&!(n===16&&t>=63))
  extra(m.grumpy,showGrumpy,'-',-3.68,-12.92,-2.45,{
   emotion:'angry',lean:.06,headYaw:-.24+.28*sin(time*.85),headPitch:.08+.06*cos(time*1.3),
   rh:[-.18,.98+.045*sin(time*2.2),.34,1,1.35,.72],
   lh:[.26,.88,.18,1,1.85,.65]
  })
  tower.paint(n===9?t-20.5:time)
  const run=n>=31?finale:n>=23?bridgeScene:n>=20?offer:n>=17?greeting:n===11||n===7&&t<42.19?solarScene:n<=4?intro:n<=10?plaza:friendship
  const ctx={t:local,time,quality,solar,tower,n,A,B,M,D,m,f,camera,prop,world,actor,extra,I,L,E,W,mood,cam,shot,own,sp,path,theatre,kit,bridge,end,speaking}
  theatre.animate(ctx)
  if(n===16&&t>=63){
   theatre.lid.rotation.x=-1.72
   extra(D,true,'Lira',-30.58,-30.99,Math.PI,{lean:.51+.049*sin((t-78)*3.6),headPitch:.38,
    rh:[-.18,.824,.46,1,2.29,.35],lh:[.176,.738,.399,1,2.21,.4]},.4)
  }
  run(ctx)
  if(kit.sword.visible){
   const hand=n>=23?bridge.show.daro.a.right:n===18?D.right:A.right
   fitGrip(hand,kit.sword.position,.023,1,true)
  }
  if(prop.root.visible){
   const r=.056*prop.root.scale.x
   fitGrip(A.right,prop.root.position,r)
   if((n===20||n===21)&&D.root.visible)fitGrip(D.left,prop.root.position,r)
  }
  if(n===29||n===30)end.publicSet.place(ctx,-58)
  kit.rack?.(n,t,theatre.chest)
  if(D.root.visible)D.shadow.position.y=D.root.position.y+.014
  theatre.cull?.(camera)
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
  f.held=prop.root.visible&&((n===3&&t>=25.29)||n===16||n===20||n===21)
 }
 return {end,bridge,tower,m,direct,theatre,kit,lira:D}
}
