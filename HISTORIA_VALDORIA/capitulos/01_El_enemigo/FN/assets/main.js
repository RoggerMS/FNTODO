import {doorShot} from '../../../02_El_farol_de_Neral/personajes/Ivo/door.js'
import {lastLight,finishPlea} from './lastLight.js'
import {Narration} from './speech.js'
import {partStart,parts,marks,score,voices,cueAt} from './cues.js'
import {stage} from './sequence.js'
import * as T from 'three'
import {Performer} from './choreography.js'
import {CameraTrack,duration,timecode,bridge} from './director.js'
import {Powers} from './powers.js'
import {Actor,liraDesign,fitGrip} from './actor.js'
import {Prop,World} from './world.js'
import {studio,el,icon,defaults,bar} from './studio.js'
import {shot,cameraControl,chapters} from './director.js'
import {Sound} from './sound.js'

const V=(...p)=>new T.Vector3(...p),{clamp,degToRad:rad,radToDeg:degrees}=T.MathUtils
const wrap=x=>(x%360+540)%360-180
const canvas=el('view'),gl=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
if(!gl){
 el('loading').textContent='Activa WebGL 2 y la aceleración gráfica en Chrome o Edge.'
 throw new Error('WebGL 2 no disponible')
}
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
renderer.localClippingEnabled=true
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const world=new World(),prop=new Prop(world.scene),audio=new Sound(),powers=new Powers(world.scene)
const roles={
 lira:liraDesign,
 traveler:{gait:'hero'},elf:{horns:false,ears:true,feminine:true,styleHair:'elf',outfit:'vest',gait:'graceful',skin:'#bc7950',hair:'#732e24',cape:'#166454',tunic:'#784033'},
 squire:{horns:false,gait:'squire',skin:'#f1b981',hair:'#a55023',cape:'#9e2a46',tunic:'#394e76'}
}
const cast={traveler:new Actor()}
let actor=cast.traveler
function selectActor(name){
 world.scene.remove(actor.root)
 actor=cast[name]??=new Actor(roles[name]);world.scene.add(actor.root)
 for(const k of ['hair','cape','tunic','skin'])s[k]=roles[name][k]||defaults[k]
 s.hood=name==='traveler'
 if(name==='lira'){
  s.item='none';s.magic=false;s.sword=false
  s.focusY=.97;s.distance=3.18;s.pan=0;s.tilt=0
 }
 sync()
}
world.scene.add(actor.root)
const camera=new T.PerspectiveCamera(42,16/9,.025,900)
const s={...defaults},keys=new Set(),extras=[]
const filmSet=stage(world)
let cursor=0,opening=false
let play=false,t=0,last=0,dirty=true,captions=true,drag=null,held=false,chapter=-2,override=null
let ground=null,carryingSince=null
let doorView=null
let frame=null,moving=0,relative=0,jump=-1,manualHeld=false
const narrator=new Narration(el('read'),el('voiceWarning'),()=>{dirty=true})
const stateName=()=>s.cam==='movie'
function changeQuality(){
 const w={low:640,medium:1280,high:1920}[s.quality]
 renderer.setSize(w,w*9/16,false)
 const sh=world.sun.shadow
 const n={low:512,medium:1536,high:2048}[s.quality]
 if(sh.mapSize.x!==n){
  sh.mapSize.set(n,n)
  if(sh.map){sh.map.dispose();sh.map=null}
 }
 dirty=true
}
function playNow(value){
 if(value&&opening){seek(0);opening=false}
 if(value&&stateName())narrator.start()
 if(!value)narrator.pause()
 play=value;last=performance.now();dirty=true
 if(!play)audio.stop()
 else if(audio.on)audio.unlock()
 el('play').innerHTML=icon(play?'pause':'play')
}
function seek(v){opening=false;narrator.cancel();t=clamp(v,0,duration);dirty=true;audio.stop()}
function setPose(name,auto=true){
 if(frame?.held&&chapter<0&&name!=='pickup'&&name!=='putdown'&&s.pose==='pickup')held=true
 if(name==='pickup'||name==='putdown'){
  s.sword=false;s.magic=false
  if(frame&&chapter<0){s.x=actor.root.position.x;s.z=actor.root.position.z}
  ground=null;held=false
 }
 s.pose=name
 if(name==='pickup'||['guard','attack','thrust','slash','cast'].includes(name)){
  held=false;s.sword=false;s.magic=false
  if(name==='pickup'&&s.item==='none')s.item='gem'
 }
 seek(0);playNow(auto);sync()
}
function location(id){
 s.place=id
 Object.assign(s,{x:0,y:0,z:id==='city'?-17:0,yaw:-12,cam:'manual',cx:0,cz:id==='city'?-12:4,cy:1.45,
  pan:0,tilt:0,height:id==='alley'?.26:.18,focusY:id==='alley'?.94:1.19,focusX:0,focusZ:0,distance:id==='alley'?3.25:3.94,fov:id==='alley'?39:46})
 world.set(id);held=false;ground=null;seek(0);sync()
}
function leaveMovie(){
 if(!stateName())return
 s.cam='manual';s.pose='idle';held=false;seek(0);playNow(false);sync()
}
function movie(at=0,auto=true){
 if(!stateName()){
  s.pose='idle'
  location('alley')
  if(s.role!=='traveler'){s.role='traveler';selectActor(s.role)}
 }
 s.cam='movie';keys.clear();moving=0;jump=-1
 seek(at);playNow(auto);sync()
}
function edit(id){
 if(id==='quality')changeQuality()
 if(id==='cam'){
  if(s.cam==='movie')return movie()
  if(chapter>=0){playNow(false);seek(0)}
  if(s.cam==='fixed')s.focusZ=s.z
  else s.focusZ=0
  if(s.cam==='orbit')playNow(true)
  if(s.cam==='first')s.pan=s.tilt=0
  sync()
 }else if(id==='place'){location(s.place);playNow(false)}
 else if(!['day','quality','shadows','fog','light','dust','skin','hair','cape','tunic'].includes(id)){
  if(stateName()){s.cam='manual';playNow(false);seek(0)}
  if(['x','y','z','scale','yaw','item'].includes(id))ground=null
  if(id==='role')selectActor(s.role)
  if(id==='pose')setPose(s.pose)
  if(id==='power'){s.magic=true;edit('magic');seek(0);playNow(true)}
  if((id==='sword'&&s.sword)||(id==='magic'&&s.magic)){
   held=false
   if(id==='sword')s.magic=false;else s.sword=false
   if(['pickup','putdown','hands','cast','guard','attack','thrust','slash'].includes(s.pose))setPose('idle',false)
  }
  if(id==='item'&&s.item==='none')held=false
  sync()
 }
 dirty=true
}
const sync=studio(s,edit,at=>movie(at,false))
function move(dt,now){
 const dx=+keys.has('KeyD')-keys.has('KeyA'),dz=+keys.has('KeyW')-keys.has('KeyS')
 const fast=keys.has('ShiftLeft')||keys.has('ShiftRight')
 const delta=Math.min(dt,.11),direction=camera.getWorldDirection(V());direction.y=0;direction.normalize()
 direction.multiplyScalar(dz).addScaledVector(camera.getWorldDirection(V()).cross(V(0,1,0)).normalize(),dx).normalize()
 if(dx||dz){
  const speed=dz<0&&['first','follow','third'].includes(s.cam)?-Actor.speed.back:fast?Actor.speed.run:Actor.speed.walk
  if(s.cam==='free'){
   s.cx+=direction.x*delta*speed*2*s.cameraSpeed;s.cz+=direction.z*delta*speed*2*s.cameraSpeed
  }else{
   if(!moving){if(!ground)ground=prop.root.position.clone();s.x=actor.root.position.x;s.z=actor.root.position.z;relative=0;manualHeld=!!frame?.held;s.pose='idle'}
   moving=fast?2:1
   const p=V(s.x,s.y,s.z)
   const next=world.constrain(p,p.clone().addScaledVector(direction,speed*s.scale*delta),.23*s.scale)
   relative+=p.distanceTo(next)/speed/s.scale
   s.x=next.x;s.z=next.z
   if(!['first','follow','third','side'].includes(s.cam))s.yaw=degrees(Math.atan2(direction.x,direction.z))
   else if(dz<0)s.yaw=wrap(s.yaw)
  }
  dirty=true;sync()
 }else if(moving){held=manualHeld;moving=0;dirty=true;sync()}
 if(jump>=0){if(now-jump>1150)jump=-1;dirty=true}
 if(drag||Math.abs(residual.x)+Math.abs(residual.y)>.02){
  const k=s.smooth?1-Math.exp(-delta/s.smooth):1
  s.pan=wrap(s.pan+residual.x*k);s.tilt=clamp(s.tilt+residual.y*k,-85,85)
  residual.multiplyScalar(1-k);dirty=true;sync()
 }
}
function rehearsal(now){
 const local=t*s.tempo,yaw=rad(s.yaw),p=V(s.x,s.y,s.z),state={...s}
 if(!s.blink)delete state.blink
 if(!s.curl)delete state.curl
 const n=Actor.speed[s.pose]
 let elapsed=local
 if(n&&!moving){
  const dest=p.clone().addScaledVector(V(Math.sin(yaw),0,Math.cos(yaw)),local*n*s.scale)
  const target=world.constrain(p,dest,.25*s.scale)
  elapsed=target.distanceTo(p)/Math.abs(n*s.scale)
  if(Math.abs(local-elapsed)>.1)state.move=0
  p.copy(target)
 }
 if(moving){
  elapsed=relative;state.pose=moving===2?'run':'walk'
  if(keys.has('KeyS')&&['first','follow','third'].includes(s.cam))state.pose='back'
 }
 if(jump>=0){elapsed=(now-jump)/1000;state.pose='jump'}
 state.first=s.cam==='first'
 if(state.pose==='putdown'){state.pose=local<3?'pickup':'idle';elapsed=local<3?3-local:local-3}
 const got=moving?manualHeld:held||s.pose==='pickup'&&local>=1.18||s.pose==='putdown'&&local<=1.82
 state.holding=got
 if(!got)carryingSince=null
 if(carryingSince!==null){
  state.carry=T.MathUtils.smoothstep(now-carryingSince,0,490)
  if(state.carry<1)dirty=true
  else carryingSince=null
 }
 state.gripRadius=s.item==='fruit'?.075:s.item==='orb'?.074:.056
 if(['bow','listen','expect','conjure'].includes(state.pose)){
  const u=local%4,beat=(lo,hi)=>T.MathUtils.smoothstep(u,lo,hi)
  const k=beat(0,.85)-beat(2.6,3.83)
  if(state.pose==='bow'){
   state.lean=.73*k;state.headPitch=.18*k
   state.rh=[-.046,.89,.322,k,.64,.31,-.17,.92];state.armL=1.35*k
  }else if(state.pose==='expect'){
   for(const side of [-1,1])state[side<0?'rh':'lh']=[.224*side,.717,.053,k,2.95,.37,1.35*side]
   state.weight=.068*k;state.browLift=k;state.headRoll=.15*k
  }else if(state.pose==='listen'){
   state.earFlick=k;state.browLift=.8*k;state.headRoll=.18*k
   state.headYaw=.66*k;state.turnLag=.22*(beat(.09,.55)-beat(.57,1.39)-beat(2.58,3.14)+beat(3.19,4))
  }else{
   state.charm=k;state.rh=[-.26+.112*Math.cos(u*5),1.19+.128*Math.sin(u*5),.351,k,.82,.36];state.pointR=k
  }
  state.pose='idle'
 }
 return {chapter:-1,p,yaw,s:state,local:elapsed,held:got}
}
function paint(now=performance.now()){
 dirty=false
 const film=stateName()
 const time=opening?score[1].start+11:t
 frame=film?shot(time):rehearsal(now)
 const f=frame,state=f.s
 if(film)for(const k of ['skin','hair','cape','tunic'])state[k]=s[k]
 const scale=film?1:s.scale
 actor.root.position.copy(f.p);actor.root.rotation.y=f.yaw;actor.root.scale.setScalar(scale)
 filmSet.m.p.visible=film
 if(film){
  powers.root.visible=false
  prop.show(actor,'gem',false,time,V())
  const q=cueAt(time)
  if(play)narrator.play(q,+el('rate').value)
  const speaking=!play||!narrator.enabled||!narrator.available||narrator.active===q
  world.night=s.day==='night'
  filmSet.direct(time,actor,f,camera,prop,speaking,s.quality)
  const sunrise=f.take==='wheel'?1:f.scene<4?0:f.scene===4?T.MathUtils.smoothstep(f.sceneTime,15,27):1
  world.light({...s,light:s.light*(.78+.28*sunrise)},actor.root.position,time)
  if((f.scene===7||f.scene===11)&&!world.night)world.sun.position.copy(world.sun.target.position).add(V(0,23,-5.98))
  world.blob.position.y=.029
 }else{
  actor.update(f.local,state);powers.root.visible=true;powers.update(actor,f.local,state)
  const rest=V(-.31,.075,.38).multiplyScalar(scale).applyAxisAngle(V(0,1,0),rad(s.yaw)).add(V(s.x,s.y,s.z))
  prop.show(actor,s.item,f.held,t,drag?.item||ground||rest)
  if(prop.root.visible){
   // En el Estudio se puede acercar un objeto libre a la mano del viajero.
   // Respetar el instante de recogida y la suelta cuando se ensayan esas poses.
   const free=s.role==='traveler'&&!f.held&&!state.sword&&!state.magic&&!['pickup','putdown'].includes(s.pose)
   if(free&&actor.grip.getWorldPosition(V()).distanceTo(prop.root.position)<.056*scale){
    held=manualHeld=f.held=true
    carryingSince=now
    drag=null;dirty=true
    prop.show(actor,s.item,true,t,ground||rest)
   }
   fitGrip(actor.right,prop.root.position,state.gripRadius*scale)
  }
  world.light(s,f.p,t)
  cameraControl(camera,actor,world,s,t,state)
 }
 if(opening){f.chapter=0;f.part=0;f.shot=1;f.line=null}
 extras.forEach(cb=>cb(t,frame))
 if(override)override(t,frame)
 bridge(camera,world.sky,f,film)
 world.sky.position.copy(camera.position)
 // Con la puerta cerrada el interior opaco ocluye ambos barrios, también en el espejo.
 const indoor=film&&f.inside
 const exterior=indoor?[world.layers.alley,world.layers.city,filmSet.theatre.root,filmSet.bridge.show.stage]:[]
 const visible=exterior.map(o=>o.visible)
 try{
  for(const o of exterior)o.visible=false
  if(film&&(indoor||filmSet.bridge.bath.door.rotation.y>0))filmSet.bridge.bath.reflect(renderer,world,camera,s.quality)
  const timeInRoom=film&&f.scene===33?f.sceneTime:0
  const beam=el('beam')
  lastLight(beam,timeInRoom)
  f.atDoor=timeInRoom>=623.84&&timeInRoom<631.4
  if(f.atDoor){
   doorView??=doorShot(beam)
   doorView.update(timeInRoom-623.84)
   finishPlea(doorView.actor,timeInRoom)
   renderer.render(doorView.scene,doorView.camera)
  }else if(film&&f.room)renderer.render(f.room.scene,camera)
  else if(film&&f.memory)filmSet.bridge.home.render(renderer,world.scene,camera,f.memory)
  else renderer.render(world.scene,camera)
 }finally{exterior.forEach((o,i)=>o.visible=visible[i])}
 el('loading').hidden=true
 el('tc').textContent=timecode(t)
 el('seek').value=t;bar(el('seek'))
 present(film,f)
 el('title').textContent=film?'0'+(f.part+1)+'  /  '+parts[f.part]:({alley:'Callejón de Valdoria',city:'Mercado de Valdoria',palace:'Salón del trono'})[s.place]
 el('shot').textContent=film?chapters[f.chapter][1]:el('cam').selectedOptions[0].textContent
 const sequence=film&&score[f.chapter].sections
 el('sections').hidden=!sequence
 el('shot').hidden=!!sequence
 if(sequence)el('sections').selectedIndex=sequence.findLastIndex(([start])=>f.sceneTime>=start)
 if(chapter!==f.chapter){
  chapter=f.chapter
  for(const btn of document.querySelectorAll('[data-part]'))btn.setAttribute('aria-pressed',film&&+btn.dataset.part===partStart[f.part])
  if(film){const c=el('chapters'),b=c.children[chapter];c.scrollLeft=b.offsetLeft-c.offsetLeft-c.clientWidth/2+b.offsetWidth/2}
  ;[...el('chapters').children].forEach((e,i)=>e.classList.toggle('selected',chapter===i))
 }
 if(film&&play)audio.sample(t,+el('rate').value,!!f.line,f.scene,f.sceneTime)
}
function animate(now){
 const dt=Math.max(0,(now-last)/1000);last=now
 move(dt,now)
 if(play){
  let target=t+dt*+el('rate').value
  if(stateName()){
   target=narrator.advance(t,target)
   if(t<7.2&&target>=7.2)target=7.2
  }
  t=target
  if(t>=duration){t=duration;playNow(false)}
  dirty=true
 }
 if(dirty)paint(now)
 requestAnimationFrame(animate)
}
function interact(drop=frame?.held){
 leaveMovie()
 if(drop){
  if(frame?.held)setPose('putdown')
 }else setPose('pickup')
}
function toggle(){if(t>=duration)seek(0);playNow(!play)}
function restore(){
 playNow(false);seek(0);Object.assign(s,defaults);selectActor(s.role);keys.clear();moving=0;jump=-1;held=false;ground=null
 residual.set(0,0);world.set(s.place);changeQuality();sync()
}
function clean(){document.body.classList.toggle('clean')}
el('clean').onclick=clean
el('demo').onclick=()=>movie()
el('defaults').onclick=restore
el('play').onclick=toggle
el('pick').onclick=()=>interact(false)
el('drop').onclick=()=>interact(true)
el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
el('cc').onclick=()=>{captions=!captions;el('cc').setAttribute('aria-pressed',captions);dirty=true}
audio.on=true
el('audio').setAttribute('aria-pressed',true)
el('audio').innerHTML=icon('sound')
el('audio').onclick=()=>{
 audio.on=!audio.on
 if(audio.on&&play)audio.unlock();else audio.stop()
 el('audio').setAttribute('aria-pressed',audio.on);el('audio').innerHTML=icon(audio.on?'sound':'mute')
}
el('reset').onclick=()=>seek(0)
el('seek').oninput=e=>{playNow(false);seek(+e.target.value)}
function step(n){playNow(false);seek((Math.round(t*30)+n)/30)}
el('prev').onclick=()=>step(-1)
el('next').onclick=()=>step(1)
const residual=new T.Vector2()
// Arrastrar la utilería en el Estudio. Desproyectar a la profundidad del
// guante evita que el zoom cambie la distancia de captura en el mundo.
function pointer(e){
 const rect=canvas.getBoundingClientRect()
 return V(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height,0)
}
function moveItem(e){
 const grip=actor.grip.getWorldPosition(V()).project(camera),p=pointer(e)
 p.z=grip.z
 const world=p.unproject(camera)
 drag.item=world
 dirty=true
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(stateName()&&document.body.classList.contains('cinema')){toggle();return}
 leaveMovie();drag=[e.clientX,e.clientY,e.button];canvas.setPointerCapture(e.pointerId)
 if(!e.button&&s.role==='traveler'&&prop.root.visible&&!frame?.held&&!s.magic&&!s.sword&&
    !['pickup','putdown'].includes(s.pose)){
  const ray=new T.Raycaster()
  ray.setFromCamera(pointer(e),camera)
  if(ray.intersectObject(prop.models[s.item],true).length){
   drag.item=prop.root.position.clone()
   residual.set(0,0)
  }
 }
}
canvas.onpointermove=e=>{
 if(!drag)return
 if(drag.item)return moveItem(e)
 const x=e.clientX-drag[0],y=e.clientY-drag[1]
 drag[0]=e.clientX;drag[1]=e.clientY
 if(drag[2]===2){s.focusX-=x*.005;s.focusY=clamp(s.focusY+y*.005,0,14);sync();dirty=true}
 else residual.add(new T.Vector2(-x,y).multiplyScalar(.27*s.cameraSpeed))
}
canvas.onpointerup=e=>{
 if(drag?.item){
  moveItem(e);paint()
  dirty=true
 }
 drag=null
}
canvas.onlostpointercapture=canvas.onpointercancel=()=>{if(drag?.item)dirty=true;drag=null}
canvas.onwheel=e=>{
 e.preventDefault();if(document.body.classList.contains('cinema'))return;leaveMovie()
 if(['first','free','fixed'].includes(s.cam))s.fov=clamp(s.fov+e.deltaY*.024,22,85)
 else s.distance=clamp(s.distance*Math.exp(e.deltaY*.001),.7,16)
 sync();dirty=true
}
const perspectives=['manual','first','third','follow','side','free','orbit','fixed']
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.code==='Tab'){e.preventDefault();if(!e.repeat)clean();return}
 if(e.code==='Escape'){document.body.classList.remove('clean');return}
 if(['INPUT','SELECT'].includes(e.target.tagName)&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].includes(e.code))return
 if(stateName()&&document.body.classList.contains('cinema')&&['KeyW','KeyA','KeyS','KeyD','KeyE','KeyH','KeyV','KeyF'].includes(e.code))return
 if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){
  if(!e.code.startsWith('Shift'))leaveMovie()
  keys.add(e.code);return
 }
 if(e.repeat)return
 switch(e.code){
  case 'KeyP':toggle();break
  case 'KeyC':el('demo').click();break
  case 'KeyR':seek(0);break
  case 'KeyF':interact();break
  case 'KeyH':s.hood=!s.hood;edit('hood');break
  case 'KeyE':s.sword=!s.sword;edit('sword');break
  case 'KeyV':s.cam=perspectives[(perspectives.indexOf(s.cam)+1)%perspectives.length];edit('cam');break
  case 'Space':if(stateName()){toggle();break}leaveMovie();jump=performance.now();break
  case 'ArrowLeft':step(-1);break
  case 'ArrowRight':step(1);break
  default:return
 }
 e.preventDefault()
})
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();drag=null}
window.Flip={score,voices,marks,filmSet,T,duration,Actor,Performer,CameraTrack,get actor(){return actor},world,camera,renderer,prop,state:s,chapters,extras,restore,edit,
 get doorView(){return doorView},get frame(){return frame},get time(){return t},get playing(){return play},
 cut(at){movie(at,false);paint()},seek(at){playNow(false);seek(at);paint()},
 render:paint,play:playNow,location,movie,setPose,override(fn){override=fn;dirty=true}}
el('read').onclick=()=>{narrator.toggle();dirty=true}
const noise=el('noise'),nc=noise.getContext('2d')
function present(film,f){
 const q=film?f.line:null
 const fallback=film&&narrator.fallback&&narrator.started
 el('voiceWarning').hidden=!fallback
 el('cc').setAttribute('aria-pressed',captions||fallback)
 el('cc').disabled=fallback
 const sub=el('subtitle'),text=q?.[2]||''
 let words=text
 if(film&&f.scene===1&&q?.[3]==='Narrador'&&text.includes(' lleva ')){
  // Dos unidades de sentido. La frase se sintetiza una sola vez.
  const split=text.indexOf(' lleva ')
  words=t<3.48?text.slice(0,split):text.slice(split+1)
 }else if(text.length>72){
  const chunks=text.match(/.{1,66}(?:\s|$)/g)||[text]
  const progress=(t-q[0])/(q[1]-q[0])
  let boundary=0
  words=(chunks.find(c=>(boundary+=c.length)>progress*text.length)||chunks.at(-1)).trim()
 }
 const glitch=film&&t>=7.2&&t<8
 sub.textContent=(captions||fallback)&&!glitch?words:''
 sub.dataset.voice=q?.[3]||''
 el('angle').textContent=film?'C'+String(f.shot).padStart(2,'0')+'  /  '+marks.length:''
 const manga=film&&f.scene===9&&f.sceneTime>=14.35&&f.sceneTime<30.15
 el('frame').classList.toggle('manga',manga)
 canvas.style.filter=manga?'grayscale(1) contrast(1.87) brightness(1.16)':film&&f.dream?'sepia(.3) brightness(1.13) saturate(1.19)':''
 if(film&&f.memoryVeil)canvas.style.filter+=' blur('+(5*f.memoryVeil)+'px) brightness('+(1+.25*f.memoryVeil)+')'
 if(film&&f.dark&&!f.atDoor)canvas.style.filter+=' brightness('+(1-f.dark)+')'
 if(film&&f.recall)canvas.style.filter='sepia(.25) saturate(.82) brightness(1.09)'
 // El libro ya tiene su propia paleta de tinta. Las voces sobre la plaza
 // se distinguen por color, sin afectar al texto ni a la velocidad del audio.
 el('frame').style.setProperty('--thought','0')
 if(film&&f.scene>=31&&!f.room&&!manga){
  let thought=0,narration=0
  for(const [a,b,,role] of score[f.scene-1].lines){
   const u=f.sceneTime
   if(u<a-.34||u>b+.34)continue
   const k=T.MathUtils.smoothstep(u,a-.34,a)*(1-T.MathUtils.smoothstep(u,b,b+.34))
   if(role==='Narrador')narration=Math.max(narration,k)
   else if(/pensamiento/i.test(role))thought=Math.max(thought,k)
  }
  if(thought)el('frame').style.setProperty('--thought',String(.24*thought))
  if(narration||thought)canvas.style.filter+=' sepia('+(.58*narration+.37*thought)+') saturate('+(1-.34*narration-.31*thought)+') hue-rotate('+(-18*thought)+'deg) brightness('+(1+.065*narration)+')'
 }
 noise.hidden=!glitch
 if(glitch){
  noise.width=canvas.width;noise.height=canvas.height
  const seed=Math.floor(t*30)
  for(let j=0;j<13;j++){
   const y=noise.height*(.5+.48*Math.sin(j*132+seed)),h=noise.height*(j<3?.069:.012)
   nc.drawImage(canvas,0,y,noise.width,h,Math.sin(seed*33+j)*noise.width*.078,y,noise.width,h)
   nc.fillStyle=j%2?'#80ffdd37':'#bd46ff3d';nc.fillRect(0,y,noise.width,h)
  }
 }
}
el('cc').setAttribute('aria-pressed',true)
el('study').onclick=()=>{
 const cine=document.body.classList.toggle('cinema')
 el('study').textContent=cine?'Estudio 3D':'Volver al montaje'
 if(!cine){cursor=t;restore()}else movie(cursor,false)
}
// La escena 33 contiene nueve apartados largos. Se navegan en pausa sin
// cambiar ni la numeración de escenas ni la duración de los planos.
const closing=score[32]
closing.sections.forEach(([local,title],i)=>{
 const label=(i?'33.'+i:'33')+' · '+title
 el('sections').add(new Option(label,String(+(closing.start+local).toFixed(4))))
})
el('sections').onchange=()=>movie(+el('sections').value,false)
document.querySelectorAll('[data-part]').forEach((b,i)=>{
 b.dataset.part=partStart[i]
 b.onclick=()=>movie(partStart[i],false)
})
window.addEventListener('pagehide',()=>{narrator.cancel();audio.stop()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&play)playNow(false)})
changeQuality();movie(0,false);opening=true;paint();requestAnimationFrame(animate)

