import {headAction,costumeHands,dress,bandHands} from './headwear.js'
// Parte 5. La pista de cada actor y el estado de los objetos se reconstruyen
// desde un solo reloj, sin depender de la última imagen mostrada.
import * as T from 'three'
import {V,group,at,line,PI,sin,cos,ball} from './market.js'
import {contact} from './actor.js'
import {washroom} from './washroom.js'
import {troupe} from './troupe.js'
import {bridgeCamera} from './bridgeCamera.js'
import {homeSet} from './home.js'

// Durante el recuerdo se detiene la marcha, no el reloj de las miradas.
const stageClock=elapsed=>elapsed-Math.max(0,Math.min(elapsed-254-33,30))

export function bridgeSet(m,kit,theatre){
 const root=group(m.p),bath=washroom(root),show=troupe(root,kit)
 const feet=Array.from({length:2},()=>ball(m.p,new T.MeshBasicMaterial({color:0x321831,transparent:true,opacity:.25,depthWrite:false}),0,0,0,.13,.008,.14))
 function reset(n){
  root.visible=n>=22
  show.root.visible=n>=22
  for(const a of feet)a.visible=false
  for(const q of [show.knot,show.shield,show.patch,show.daro.a.root,show.daro.a.shadow,show.strap,show.braid])q.visible=false
  bath.door.rotation.y=0;bath.latch.position.x=-1.27
  bath.stream.visible=false;bath.jar.position.set(.774,.85,.206);bath.jar.rotation.z=0
  theatre.chest.position.set(-30.6,.4,-31.8)
  if(n===22)stageProps(show,0)
 }
 let home
 // Previsualización de la planta en metros sin actualizar las mallas.
 // Usa la misma marcha, anticipaciones y apoyos que la toma cinematográfica.
 function blocking(elapsed,A,D){
  const u=stageClock(elapsed)
  const marks=new Map()
  const actor=(a,name,x,z,yaw,pose,y=0)=>marks.set(a,{x,z,y,yaw,pose})
  const extra=(a,on,...args)=>{if(on)actor(a,...args)}
  const E=(a,b)=>smooth(u,a,b),W=(a,b,d=.4)=>E(a,a+d)-E(b-d,b)
  const c={A,B:m.teo,D,bridge:{show},theatre,actor,extra,u,t:elapsed-254,time:elapsed,E,W,plan:true}
  players(c)
  hero(c)
  audience(c)
  return marks
 }
 return {root,bath,show,feet,reset,blocking,get home(){return home??=homeSet()}}
}
export function stageProps(show,u){
 const E=(a,b)=>T.MathUtils.smoothstep(u,a,b)
 show.fabric.scale.x=1-.83*E(30.7,33.3)+.59*E(40,43)-.48*E(209,214)
 show.fabric.rotation.x=.032*sin(u*2.6)+.084*sin(u*5)*(E(33,34)-E(35,37))
 show.rails.forEach((g,i)=>{
  const deployed=E(80+5*i,82+5*i)
  g.position.y=.023-.72*(1-deployed)
  g.rotation.x=(i?1:-1)*1.39*(1-deployed)
 })
 show.river.scale.y=E(77,81)
 show.river.visible=u>77
 show.river.rotation.z=.014*sin(u*3.7)
 show.families.forEach((g,j)=>{
  g.visible=u>=250
  g.position.x=-1.29-.81*j-1.52*E(253,260)
  g.position.y=.088+.047*sin(7*u+2*j)
  g.rotation.z=.064*sin(u*4+j)
 })
}
// Marcas en el suelo [segundo, X, Z, rumbo, altura]. Las dos huellas se
// fijan en coordenadas de mundo hasta el despegue. Al rebobinar se obtiene
// la misma zancada sin integrar velocidades ni recordar el último apoyo.
const smooth=(x,a=0,b=1)=>T.MathUtils.smoothstep(x,a,b)
export function route(u,keys,scale=1){
 let prev=keys[0],pace=0
 for(let j=1;j<keys.length;j++){
  const next=keys[j]
  const [t,x,z,yaw,h=0]=prev,[end,X,Z,angle,H=0]=next
  const length=Math.hypot(X-x,Z-z,H-h)
  const turn=Math.atan2(sin(angle-yaw),cos(angle-yaw))
  const dist=length+.115*Math.abs(turn)
  if(u<end){
   const k=smooth(u,t,end),weight=Math.min(1,6*k,6*(1-k))
   const pos={x:x+(X-x)*k,z:z+(Z-z)*k,y:h+(H-h)*k,yaw:yaw+turn*k,
    pose:'walk',move:weight*Math.min(1,1.32*length/(end-t)+.34*Math.abs(turn)),pace:pace+k*dist}
   if(!dist)return pos
   const count=Math.max(2,Math.ceil(dist/(.202*scale)))
   const step=Math.min(count-1,Math.floor(k*count)),s=k*count-step
   const high=H>h
   // El pie que sube se eleva antes de pasar sobre la arista del peldaño.
   const flight=high?smooth(s,.24,.83):smooth(s)
   const lift=high?.116*Math.sin(Math.PI*s)**2:.085*Math.sin(Math.PI*s)**2
   for(const side of [-1,1]){
    const active=(step+j+(side<0?1:0))%2===0
    const mark=j=>j<=0?0:j>=count-1?1:(j+.5)/count
    const from=mark(step-1),to=mark(step+1)
    const q=active?from+(to-from)*flight:mark(step)
    const heading=yaw+turn*q
    const sx=x+(X-x)*q+side*.111*scale*cos(heading)-pos.x
    const sz=z+(Z-z)*q-side*.111*scale*sin(heading)-pos.z
    const sy=(H-h)*(q-k)+(active?scale*lift:0)
    pos[side<0?'footR':'footL']=[
     (sx*cos(pos.yaw)-sz*sin(pos.yaw))/scale,.091+sy/scale,
     (sx*sin(pos.yaw)+sz*cos(pos.yaw))/scale,1,heading-pos.yaw+side*.1]
   }
   pos.crate=true
   return pos
  }
  pace+=dist;prev=next
 }
 return {x:prev[1],z:prev[2],yaw:prev[3],y:prev[4]||0,move:0,pace,pose:'idle'}
}
const traveler=[
 [0,-30.3,-29.34,-2.81],[.65,-30.3,-29.34,-2.81],[2.39,-30.47,-29.5,-2.94],
 [5,-30.47,-29.5,-2.94],[6.25,-30.47,-29.5,-2.07],[9.4,-30.47,-29.5,-2.07],
 [10.64,-30.4,-29.5,2.95],[31.7,-30.4,-29.5,2.95],[33.8,-30.31,-28.66,1.28],
 [36.12,-28.64,-28.79,1.96],[38.84,-27.45,-29.23,1.77],
 [42.6,-25.23,-29.33,1.88],[45.2,-25.23,-29.33,-1.67],
 // Tirar desde el lado de la cerradura, fuera del sector barrido por la hoja.
 [47.4,-25.23,-29.33,-1.67],[48.8,-25.99,-30.14,2.63],[49.17,-26.08,-30.09,2.63],[49.74,-26.13,-29.39,2.63],
 [50.49,-25.12,-30.04,PI],
 [51.54,-25.28,-31.21,PI],[52.25,-25.28,-31.21,0],[52.96,-25.28,-31.21,0],
 [54.25,-25.609,-32.41,PI],[55,-25.609,-32.41,PI],[57,-24.68,-32.41,PI],[58.47,-24.68,-32.41,PI],
 [59.86,-25.609,-32.41,PI],[64.6,-25.609,-32.41,PI],[65.5,-24.836,-32.41,PI],
 [75.17,-24.836,-32.41,PI],[76.13,-25.609,-32.41,PI],[78.95,-25.609,-32.41,PI],
 [79.96,-24.836,-32.41,PI],[94,-24.836,-32.41,PI],[96.5,-25.18,-31.045,PI],
 [98,-25.18,-31.045,PI],[99.54,-25.32,-31.18,0],[120,-25.32,-31.18,0],
 [120.81,-25.24,-31.53,.18],[123.6,-25.24,-31.53,.18],[125.4,-25.29,-31.41,2.95],
 [129,-25.29,-31.41,2.95],[131,-25.32,-31.14,0],[142.6,-25.32,-31.14,0],
 [143.31,-25.32,-31.14,PI],[145.5,-24.836,-32.41,PI],[156.6,-24.836,-32.41,PI],
 [157.85,-24.836,-32.41,1.04],[158.26,-24.836,-32.41,1.04],[159.73,-24.836,-32.41,PI],
 [170.16,-24.836,-32.41,PI],[171.1,-25.609,-32.41,PI],[175.67,-25.609,-32.41,PI],
 [176.74,-24.836,-32.41,PI],[177.6,-24.836,-32.41,PI],[178.28,-24.836,-32.41,0],[179.59,-25.28,-31.08,0],[180.84,-25.28,-31.08,0],
 [182.29,-25.27,-29.72,-.43],[184.27,-25.94,-28.99,-.43],[185.65,-25.94,-28.99,-.43],[187,-25.27,-29.72,-.43],[193.5,-25.27,-29.72,-.43],[195.77,-25.33,-29.42,-1.98],
 [205.24,-25.33,-29.42,-1.98],[206.84,-26.45,-29.31,-1.45],[209.38,-27.96,-29.19,-1.43],[210.58,-28.45,-29.06,-1.67],
 [212,-28.45,-29.06,1.53],[215.56,-28.45,-29.06,1.53],[218.4,-29.25,-28.81,PI],
 [231.38,-29.25,-28.81,PI],[232.86,-29.25,-29.29,PI,.1],[233.42,-29.25,-29.58,PI,.2],
 [233.99,-29.25,-29.87,PI,.3],[234.64,-29.25,-30.28,PI,.416],[236.81,-28.49,-30.94,-1.34,.416],
 [265,-28.49,-30.94,-1.34,.416],[267.03,-29.65,-30.93,-1.32,.416],[280,-29.65,-30.93,-1.32,.416],
 [282.17,-29.65,-30.93,-.66,.416]]
const squire=[
 [0,-31.4,-29.38,2.35],[1.76,-31.94,-29.18,2.17],[31,-31.94,-29.18,2.17],[37,-30.52,-28.78,1.45],[112,-30.52,-28.78,1.45],
 [114.4,-28.64,-28.79,1.86],[115.72,-27.58,-29.22,1.78],
 [117.45,-25.92,-29.31,2.12],[119.84,-25.39,-30.12,PI],[178.8,-25.39,-30.12,PI],
 [180,-26.16,-29.62,1.89],[181.54,-26.34,-29.09,1.89],[183.5,-26.8,-29.06,1.89],[186,-26.8,-29.06,1.89],[192,-26.34,-29.09,1.89],[194,-25.66,-28.34,2.9],[197.2,-24.72,-28.77,-2.08],
 [199,-24.72,-28.77,-2.08],[200.24,-25.59,-28.34,3.09],[201.53,-26.29,-29.29,1.57],[204,-26.29,-29.29,1.57],
 [205.73,-26.19,-28.13,2.89],[208.31,-26.46,-28.14,-2.31],[210.53,-27.49,-29.03,-1.64],
 [217.66,-27.49,-29.03,-1.64],[218.54,-28.33,-28.78,-.82],[219.42,-28.68,-28,-1.38],
 [220.67,-29.81,-27.94,-1.75],
 [222.1,-31.27,-28.64,3.01],[280,-31.27,-28.64,3.01],[282,-31.27,-28.64,2.48]]
const elf=[
 [0,-30.572,-30.343,.13159,.4],[3.6,-30.572,-30.343,.13159,.4],[5.31,-30.18,-30.921,.077,.415],[8.95,-30.18,-30.921,.077,.415],[11.53,-29.66,-30.76,.37,.415],
 [29.95,-29.66,-30.76,.37,.415],[32.88,-28.58,-30.43,.57,.415],[35.62,-28.58,-30.75,.57,.415],[40,-28.58,-30.75,.57,.415],
 [48,-29.84,-30.45,.15,.415],[218,-29.84,-30.45,.15,.415],[220,-29.76,-30.24,.46,.415],
 [227.18,-29.76,-30.24,.46,.415],[229.41,-28.93,-30.76,2.74,.415],
 [231.86,-28.96,-32.24,PI,.415],[233,-29.61,-32.24,-1.55,.415],[244,-34.48,-32.24,.57,.415],
 [249,-34.48,-32.05,.57,.415],[252.8,-33.2,-32.09,0,.415],[260,-34.72,-32.09,0,.415]]
function gesture(x,y,z,k=1,rx=1.29,curl=.45){return [x,y,z,k,rx,curl]}
export function wardrobe(c){
 const {u,A,D,B,m,kit,bridge:{show,bath},path,E,W}=c
 const {strap,knot,tail,braid}=show
 const off=E(66.16,70.77)-E(164.4,170.19)
 dress(A,off)
 const trying=E(60.58,62.08)-E(62.62,64.39),on=E(173.18,175.09)
 const grab=E(2.08,2.65),rest=E(53.91,54.74),slip=W(61.7,63.44,.57)
 const shelf=V(-25.686,.886,-32.903),hand=at(A.left.grasp)
 const worn=at(A.head,0,.218,.205)
 const h=kit.horns
 h.visible=true
 const pos=path(at(D.right.grasp),hand,grab)
 // El pivote está en el ojal que sostenía Lira. Al soltarlo se alinea el centro.
 const carry=path(pos.clone().sub(V(.295,0,0).applyAxisAngle(V(0,1,0),A.root.rotation.y)),shelf,rest)
 const up=Math.max(trying,on)
 // Primero separa el aro de la repisa. Supera el flequillo por delante,
 // manteniendo el hueco entre las dos puntas y la cara.
 const center=path(carry,worn,up)
 center.z-=.066*sin(up*PI)
 center.x+=.026*slip
 h.rotation.set(.105*(1-grab),(.13159+.095*sin(138+u*3))*(1-grab),.062*cos(138+u*3)*(1-grab)+.15*W(2,4)+.39*slip)
 const rot=new T.Quaternion().setFromAxisAngle(V(0,1,0),A.root.rotation.y)
 h.quaternion.slerp(rot,grab)
 h.quaternion.slerp(new T.Quaternion().setFromAxisAngle(V(0,1,0),PI),rest)
 h.quaternion.slerp(A.head.getWorldQuaternion(new T.Quaternion()),up)
 if(slip)h.rotateZ(.221*slip)
 if(u>=53.91)h.position.copy(center).add(V(.295,0,0).applyQuaternion(h.quaternion))
 else h.position.copy(pos)
 if(u<3.81){
  contact(A,A.left,h.position,W(.45,3.81,.95))
  contact(D,D.right,h.position,W(1.68,2.88,.26))
 }
 // La diadema se mantiene inclinada hacia delante al girarse. Solo
 // endereza las puntas cuando el brazo ya la acerca a la repisa.
 if(u>=2.4&&u<54.72)h.rotateX(.78*E(2.4,3.13)*(1-E(53.87,54.72)))
 if(u<6.23)contact(A,A.right,at(kit.band,-.234,0,0),W(2.2,6.23,.82))
 bandHands(c,up)
 if(u>=76&&u<79)contact(A,A.left,at(kit.band,.295,0,0),W(76,79,.82))
 const thread=E(171.37,172.35),tie=E(175.37,176.68)
 knot.visible=u>=175.37
 knot.scale.setScalar(tie)
 tail.rotation.z=-.24-.98*E(197,198.53)+.17*sin(5*u)*(1-E(197,198.53))
 tail.scale.x=1-.72*E(197,198.53)
 strap.visible=u>=112&&u<172.35
 strap.scale.y=1-.54*W(138.3,143.7,.61)
 const ribbon=path(at(B.right.grasp),V(-25.175,.044,-30.27),E(134,135.52))
 ribbon.lerp(V(-25.175,.044,-30.83),E(135.52,137.6)).lerp(at(A.left.grasp),E(137.36,138.23))
 ribbon.lerp(V(-25.889,.855,-32.83),E(145,146.52)).lerp(at(kit.band,.295,0,0),thread)
 strap.position.copy(ribbon)
 strap.rotation.set(1.57*W(134,138.46,1.1),0,-1.53*E(145,146.6))
 braid.visible=u>=171.37
 if(braid.visible){
  // El extremo libre cuelga del ojal. Al tensarlo, la cinta sigue la
  // circunferencia de la tela hasta la nuca, sin cortar por el cráneo.
  const sweep=E(174.22,176.62),span=thread*(.29+.71*sweep)
  const a0=Math.atan2(.295,.255),depth=-knot.position.z-.241
  for(const side of [-1,1]){
   const start=V(.295*side,.018,.014)
   const curve=k=>{
    const t=k*span,angle=a0+(PI-a0)*t
    const radius=depth*Math.sqrt(1-(.48*(1-t))**2)
    const end=V(side*radius*sin(angle),.018-.208*t,-.241+radius*cos(angle))
    end.y-=.215*k*(1-sweep)
    end.x+=side*.071*k*(1-sweep)
    return end
   }
   // Los dedos deslizan la cinta sobre la tela. Se hunde bajo la
   // pinza y recupera la tensión sin soltar el ojal ni el nudo.
   const tension=E(175.16,175.36)*(1-E(176.86,177.33))
   let grip,offset
   if(tension){
    const p=kit.band.worldToLocal(at(side>0?A.left.grasp:A.right.grasp))
    const theta=Math.atan2(side*p.x,p.z+.241)
    grip=T.MathUtils.clamp((theta-a0)/((PI-a0)*span),.04,.95)
    offset=p.sub(curve(grip))
   }
   let a=start
   for(let i=1;i<=12;i++){
    const k=i/12,end=curve(k)
    if(tension){
     const w=k<=grip?k/grip:(1-k)/(1-grip)
     end.addScaledVector(offset,tension*smooth(w))
    }
    line(braid.children[(side>0?12:0)+i-1],a,end)
    a=end
   }
  }
 }
 costumeHands(c,off)
 if(u>=210&&u<214.42)contact(B,B.right,at(A.right.shoulder),W(210.37,213.92,.58)*(.79+.21*cos(11*u)))
 if(c.n===30&&c.t>=61||u>=155&&u<157)contact(A,A.right,at(A.pocket),c.n===30?T.MathUtils.smoothstep(c.t,61,62.83):W(155,157,.5),.48)
 if(u>=136.7&&u<138.9)contact(A,A.left,V(-25.175,.081,-30.83),W(136.7,138.9,.51),2.39)
 // La hoja se abre hacia la galería. Al cerrar queda una rendija de diez centímetros.
 bath.door.rotation.y=1.51*(W(49.13,52.41,.86)+W(180,185.61,.99))
 bath.latch.position.x=-1.27-.13*W(52.43,179.94,.47)+.031*W(101.26,107.92,.47)
 const pour=W(56.03,58.52,.81)
 bath.jar.position.set(.774-.194*pour,.85+.392*pour,.206+.089*pour)
 bath.jar.rotation.z=1.36*pour
 if(u>=55.41&&u<59.61){
  contact(A,A.right,at(bath.jar,.162,.226,0),W(55.41,58.88,.69))
  contact(A,A.left,V(-24.752,1.073,-32.928),W(55.78,58.43,.68))
  contact(A,A.right,at(bath.towel,0,-.034,.067),W(58.56,59.61,.36))
 }
 bath.stream.visible=pour>.81
 bath.stream.position.x=.245+.01*sin(19*u)
 bath.towel.rotation.x=.19*W(58.26,59.21)*sin(16*u)
 if(u>=49&&u<53||u>=99&&u<111||u>=178.7&&u<181){
  const weight=W(49,50,.35)+W(51.78,53.09,.47)+W(99.6,110.6,.95)+W(178.94,181,.47)
  contact(A,A.right,at(bath.latch,.121,0,-.02),weight)
 }
}

export function audience({u,t,time,quality,extra,theatre,sp,E,W,plan}){
 const [kid,heckler,mother,son,friend,niece,gran,lady,herald,elf,...vendors]=theatre.spectators
 function play(a,role,x,z,yaw,opts={},y=0){
  const j=theatre.spectators.indexOf(a),beat=(1+.043*j)*time+j*2
  const roar=W(248+j*.09,252.6+j*.07,.64)
  const wave=W(265+j*.24,274+j*.69,.75)
  const hush=E(294.4+.071*j,295.14+.071*j)
  const cheer=roar+.71*wave
  const clap=(.5+.5*sin(beat*16))*cheer
  const move={
   headYaw:.107*sin(beat)+.36*wave,headPitch:-.21+.061*cos(beat*1.13)+.042*clap,
   lean:.05*cheer+.017*sin(beat*2.7)-.08*hush,
   emotion:hush>.4?(j%2?'confused':'surprised'):cheer>.3?'happy':'curious',
   mouth:.33*roar+.24*wave,armL:.83*cheer,armR:1.32*cheer,phase:beat,...opts}
  if(cheer&&j%3===0)for(const s of [-1,1])move[s<0?'rh':'lh']=gesture(s*(.242-.176*clap),.964,.29,cheer,1.33,.08)
  if(opts.pace!=null)delete move.phase
  extra(a,true,role,x,z,yaw,move,y)
 }
 const rise=E(247.8,248.71)
 play(kid,'-',-32.38,-28.33,2.47,{seated:1-rise,headPitch:-.37+.08*sin(time*2),emotion:u>=297?'surprised':'happy',
  mouth:W(17.3,18.7,.22)*(.51+.33*sin(u*19))+W(248.4,250,.24),armR:1.74*rise*(1-E(251,252))})
 // Se levantan por delante del banco y siguen el pasillo inferior en fila.
 // El pequeño marcha primero a la ida. Al volver lo guía su madre.
 const front=E(19,20.5)-E(135.5,137)
 const returnTrip=E(119,121)-E(134,135.4)
 const trip=Math.max(19,Math.min(u,155.5-u))
 const family=E(19,33)-E(122.5,136.5)
 const moves=(a,keys)=>{
  const v=route(trip,keys,a.root.scale.y)
  v.yaw+=PI*returnTrip
  if(returnTrip){
   // La orientación cambia al volver. La misma zancada se reproduce en orden inverso.
   ;[v.footR,v.footL]=[v.footL,v.footR]
   for(const sole of [v.footR,v.footL])if(sole){sole[0]*=-1;sole[2]*=-1}
  }
  return v
 }
 const mum=moves(mother,[
  [20.5,-33.78,-27.22,2.79],[21.64,-33.12,-27.51,1.64],
  [24.88,-30.68,-27.54,1.8],[28.06,-29.02,-28.69,2.03],
  [30.64,-27.73,-29.04,1.12],[32.82,-26.93,-28.18,1.12]])
 const boy=moves(son,[
  [19.42,-33.34,-28.04,2.78],[20.91,-32.4,-27.55,1.4],
  [23.11,-30.68,-27.54,1.8],[25.92,-29.02,-28.69,2.03],
  [28.18,-27.73,-29.04,1.32],[31.7,-26.23,-28, .92],[32.8,-26.23,-28,-2.48]])
 const guard=E(34.66,36.17)-E(43.71,45.9)
 const line=W(39.4,44.72,.71)
 const bench=1-front
 const seatedMom={...mum,seated:bench,crate:true,hipOffset:0}
 if(bench){
  seatedMom.hipOffset=.345*bench/.97
  for(const s of [-1,1])seatedMom[s<0?'footR':'footL']=[s*.129,.091,.412*bench]
 }
 if(u<284){
  play(mother,'Madre',mum.x,mum.z+.14*guard,mum.yaw,{
   ...seatedMom,headPitch:.41*family-.14,headYaw:.39*family,emotion:u>296?'confused':family>.4?'worried':'curious',
   rh:gesture(-.371,.74-.16*family,.48,line),lh:gesture(-.068,.69,.423,0)
  })
  const sitBoy=bench-E(247,248.62)
  const boyFeet=sitBoy?{footR:[-.122,.091,.5*sitBoy],footL:[.122,.091,.5*sitBoy]}:{}
  play(son,'Niño',boy.x-.082*guard,boy.z+.066*guard,boy.yaw,{
   ...boy,...boyFeet,seated:sitBoy,headYaw:.54*family,headPitch:-.39,
   armR:1.71*W(35.36,40.9,.58)+1.76*W(265,268),
   emotion:u>297?'surprised':family>.3?'worried':'happy'
  })
  if(!plan)son.shadow.visible=true
  if(!plan&&family>.95)contact(mother,mother.right,at(son.right.hand),W(39.3,44.51,.82))
 }else{
  // La caída del hombro y la mano por el pelo son el detonante del recuerdo.
  // El niño gira los pies hacia el banco antes de que su madre lo levante.
  const k=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const turn=k(30.12,31.55),arms=k(30.84,31.94),lift=k(31.85,33.27),settle=k(33.06,33.93)
  const stroke=k(33.1,33.79)-k(34.69,35.68),brush=k(33.81,34.65)
  const hush=k(69.82,71.2)
  play(mother,'Madre',mum.x,mum.z,mum.yaw,{
   ...seatedMom,headPitch:-.14+.31*turn-.153*lift-.18*hush,
   headYaw:-.5*turn+.63*hush,lean:.327*(arms-lift)-.092*settle,
   emotion:hush>.48?'curious':turn>.25?'playful':'curious',
   stretchR:.131*stroke,rh:gesture(-.294,.852,.431,arms),lh:gesture(.019,.762,.373,arms)
  })
  play(son,'Niño',boy.x-.052*settle,boy.z+.187*turn+.264*lift,boy.yaw+2.708*turn,{
   headPitch:-.39+.52*lift,headYaw:-.45*settle,headRoll:.19*settle,
   armR:1.52*turn,armL:1.26*turn,emotion:hush>.6?'curious':'happy',eyesOpen:1-.461*settle,
   pose:'walk',move:sin(PI*turn),pace:.22*turn
  },.393*lift+.049*sin(PI*lift))
  if(!plan){
   son.shadow.visible=lift<.12
   const side=at(son.pelvis).add(V(.055,.094,-.05))
   const hair=at(son.head).add(V(.102-.113*brush,.127+.016*brush,-.117-.032*brush))
   const palm=side.lerp(hair,stroke)
   palm.x+=.092*sin(PI*stroke)
   contact(mother,mother.right,palm,arms,1.58-.71*stroke)
   contact(mother,mother.left,at(son.pelvis).add(V(-.121,-.023,-.074)),arms,1.49)
   contact(son,son.right,at(mother.right.shoulder),lift)
  }
 }
 play(heckler,'Espectador',-34.95,-27.3,2.53,
  {seated:1,headPitch:.24*W(42.4,43.8)+.07*sin(time*4),
   armR:2.26*W(268.8,271.93),emotion:u>295?'confused':u>=269?'angry':'neutral'},.349)
 const fold=W(25,47,1.22)+W(110,133,1.28)+W(204,224,1.39)
 play(friend,'-',-27.73,-27.3,-2.73,{seated:1,footR:[-.16,-.28,.28-.18*fold],footL:[.16,-.28,.28-.18*fold],headYaw:.74*W(35,43),lean:-.095*fold},.35)
 const tuck=E(24.81,26.8)-E(222,224.47)
 // Se apoya en una mano, recoge los pies y se echa hacia el banco.
 play(niece,'-',-27.56-.29*tuck,-28.61+.486*tuck,-2.13-.67*tuck,{
  pose:'sit',lean:-.13*tuck,headYaw:.52*fold,headPitch:-.35-.16*fold,
  footR:[-.19,.091,.56-.24*tuck],footL:[.19,.091,.56-.24*tuck],
  lh:gesture(.23,.153,-.13,W(24.35,27.51)+W(221.83,225),2.81),
  armR:W(270.4,273.3,.49)*(1.41+.71*cos(6*u)),emotion:u>296?'confused':'happy'})
 if(quality!=='low')play(gran,'-',-27,-26.56,-2.47,{lean:.08,headRoll:.11*sin(time)})
 play(lady,'-',-34.2-1.45*E(42,48),-28.3,2.85,{pose:'walk',pace:1.45*E(42,48),move:W(42,48,2),headPitch:-.18+.18*W(271,272)})
 const aside=route(u,[[8,-26.86,-29.29,-2.8],[9,-26.86,-29.29,.71],[13,-25.39,-27.16,.71],[14.3,-25.39,-27.16,-2.8],
  [237,-25.39,-27.16,-2.8],[242,-26.86,-29.29,-2.8]],herald.root.scale.y)
 play(herald,'-',aside.x,aside.z,aside.yaw,{...aside,headYaw:.26*cos(time),headPitch:.21*W(42.4,43.8)})
 play(elf,'Elfa',-33.2-1.64*E(54,63),-28.8,2.5,{pose:'walk',pace:1.64*E(54,63),move:W(54,63,2),armR:1.85*W(266.8,269.7),emotion:sp==='Elfa'?'angry':u>296?'confused':'curious'})
 vendors.forEach((p,i)=>play(p,'-',-28+i*.84,-26.3+i*.71,-2.25-i*.21,{headPitch:.43*(1-E(268,269))-.18,armR:1.57*W(269,272)}))
}

function players(c){
 const {u,A,B,D,extra,actor,bridge:{show},E,W}=c
 const run=(a,name,keys,opts)=>{
  const {x,y,z,yaw,...walk}=route(u,keys,a.root.scale.y)
  if(a===A){
   // Los pasos cortos y los giros no requieren el braceo de una carrera.
   actor(a,name,x,z,yaw,{...walk,...opts,armSwing:.54-.21*W(52.86,54.31,.28)},y)
  }
  else extra(a,true,name,x,z,yaw,{...walk,...opts,armSwing:.54-.22*W(199,200.22,.32)},y)
  if(!c.plan&&a.shadow)a.shadow.position.y=y+.014
 }
 const hushed=W(94,166,1.4),shake=(hushed+.49*W(185,207))*sin(u*39)
 const hood=W(65,71,1.1)+W(163.6,171,1.18),ouch=W(86.42,87.27,.24)
 const feel=W(81.5,89.47,.8)
 const fright=W(120.24,123.87,.58),crouch=W(135.7,143.13,1.24)
 const wash=W(55.88,59.39,.8)
 const blink=W(86.54,86.88,.11)+W(120.26,120.61,.15)
 const moods=[[0,'tired'],[2,'curious'],[4,'happy'],[16.6,'determined'],[18.8,'happy'],[25.6,'worried'],[33,'shy'],[40,'neutral'],[45,'happy'],[60,'confused'],[65,'neutral'],[71.5,'surprised'],[76,'confused'],[86.5,'pain'],[87.38,'worried'],[94,'scared'],[97,'sad'],[99,'worried'],[120,'scared'],[124,'worried'],[129,'shy'],[134,'worried'],[146,'confused'],[150,'worried'],[159,'determined'],[175,'shy'],[183,'scared'],[193,'confused'],[199,'shy'],[203,'worried'],[214,'happy'],[217,'worried'],[225,'playful'],[230,'curious'],[241,'worried'],[245,'surprised'],[264,'determined'],[267,'scared'],[276,'worried'],[286,'sad']]
 const face=moods.findLastIndex(([at])=>u>=at)
 const a={
  emotion:moods[face][1],oldMood:moods[face-1]?.[1],moodWeight:E(moods[face][0],moods[face][0]+.28),
  headYaw:.047*sin(2*u)-.62*W(4.84,9)+.41*W(11,15.79)-.49*W(26,33)+.41*W(36,43)
   +.58*W(75.61,78.27)+.44*W(79,80.43)-.51*W(80.52,81.78)+.33*W(100,111)
   +.52*W(146,149)-.66*W(152,155)+.81*W(169,171)+.12*W(176,177.51)
   -.56*W(206,210)+.27*W(230,235)+.59*W(266,274)+.32*E(284,286),
  headPitch:.03*cos(u*2.36)-.26*(1-E(0,2))+.25*W(2,4.98)-.21*W(10,17)+.32*W(25,29)+.31*W(36,41)
   +.32*W(48.3,53)+.42*W(53.3,61.22)+.31*W(63,71.71,1.15)+.35*W(75.69,78.89)
   +.46*feel-.19*ouch+.26*W(98,111)+.26*W(136,143)+.39*W(145,149.41)-.47*W(153,155)
   +.29*W(155.1,157)+.26*W(164,169)+.37*W(170,173)+.22*W(195.4,196.61)
   -.25*W(217,234)+.45*W(237,240)+.2*W(265,267)+.14*E(280,282),
  lean:.05*sin(14*u)*W(19,21.71)+.21*wash+.062*W(53,55)+.115*W(75.9,79,.96)+.21*W(60,61.6)+.21*W(63,65)+.24*W(171,173.5)+.61*crouch+.047*hushed*sin(u*5)
   -.17*ouch-.117*fright+.13*W(287.8,290.7),
  weight:.018*sin(u*2)+.012*shake,
  headRoll:.02*sin(u)+.16*W(61,63.5)+.08*E(286,289),
  gazeX:.57*W(5,7)+.84*W(75,78.5)+.43*W(145,151)-.5*W(153,156)+.51*W(280,285),
  gazeY:-.73*(W(65,71.49)+W(76,78)+W(136,142)+W(170.2,173.2))+.36*W(71.7,75),
  eyesOpen:1+.19*W(71.9,76)-.24*E(289,294),pupil:1-.22*W(72,75),
  hipOffset:-.092*W(195,200,.82)-.318*crouch-.041*W(25.69,28.19)*Math.abs(sin(8*u)),
  hairLag:.17*sin(6*u)*hood,turnLag:.12*sin(4*u)*W(169,171)
 }
 if(blink)a.blink=blink
 if(u<55){
  a.lh=gesture(.269,1.031-.172*E(2.34,3.67)+.031*sin(u*2),.366,W(.42,55,.49),1.22,.74)
  a.rh=gesture(-.239,1.02,.357,W(1.7,25.98)+W(31,36),1.28,.59)
 }else if(u<60){
  a.rh=gesture(-.29,1.06,.38,wash)
  a.lh=gesture(.063,.98,.421,wash)
 }else if(u<98){
  a.lh=gesture(.31,.91,.43,W(70,78.71,.87),1.53,.17)
  a.rh=gesture(-.311,1.07,.243,W(86.74,90,.9),.47)
 }else if(u<159){
  a.lh=gesture(.127+.021*shake,.886-.667*crouch,.323,W(135.31,146.7),1.92,.74)
  a.rh=gesture(-.292+.012*shake,.89,.342,W(100,119)+W(125,134),1.27,.33)
  if(u>153)a.rh=gesture(-.182,.751,.19,W(154.5,157.4),.43,.4)
 }else if(u<200){
  a.rh=gesture(-.28,.938,.32,W(170.66,174.98,.76),.56,.25)
 }else{
  a.rh=gesture(-.164+.011*shake,.89,.253,W(200,208),1.36,.15)
  if(u>231)a.rh=gesture(-.239,1.15,.392,W(231.42,235.56),1.49,.75)
  if(u>282)a.rh=gesture(-.181,.748,.192,T.MathUtils.smoothstep(c.t,61,62.83),.48,.64)
 }
 headAction(c,a)
 if(u>=94&&u<96.51)a.pose='back'
 if(c.n===30&&c.t>=26){
  const t=c.t,k=(x,y)=>T.MathUtils.smoothstep(t,x,y)
  const child=k(29.92,31.3),recall=k(32.75,36.17),returning=k(55.7,57.7)
  const pocket=k(60.78,62.7)-k(64.56,66.76),answer=k(65.79,67.56)
  a.headPitch+=.083*child+.364*pocket-.115*answer
  a.headYaw+=-.424*child-.482*answer
  a.headRoll+=-.121*recall+.057*returning
  a.gazeX=.441*W(280,284)-.426*child+.232*returning+.342*answer
  a.gazeY=-.19*child-.57*pocket+.24*answer
  a.blink=k(56.61,56.72)-k(56.78,56.94)+k(67.48,67.61)-k(67.74,67.93)
  a.brows=-.081*recall-.091*answer
  a.eyesOpen=1-.159*recall-.103*pocket+.069*answer
  a.emotion=t<34.57?'worried':'sad'
 }
 run(A,'Viajero',traveler,a)
 const knock=W(120.08,121.39,.15)*(.5+.5*cos((u-120.24)*14)),bend=W(133.22,139.04,1.12)
 const help=W(280.18,285.51,.56),applause=W(246,252.2)
 const b={
  emotion:u<47?'happy':u<129?'worried':u<182?'happy':u<192?'confused':u<201?'happy':u<215?'curious':u<280?'happy':u<295?'determined':'confused',
  headPitch:-.26*(1-E(1,3))+.34*W(129,134)+.18*bend-.27*W(190,201)-.21*E(237,240),
  headYaw:.25*W(2,6)+.21*sin(2*u),lean:.05*W(17,21)*sin(u*12)+.61*bend+.18*help,
  hipOffset:-.314*bend,liftR:.031*W(195,200),stretchR:.15*W(195,200),thumbR:W(44,49),
  rh:gesture(-.23,1.19,.32,W(44,49),.15,.94)
 }
 if(u>=110)b.rh=gesture(-.169,.94-.721*bend,.334,W(111,137.3),1.39,.71)
 b.lh=gesture(.156,1.16,.257+.186*knock,W(119,123),1.11,.96)
 if(u>180){
  b.rh=gesture(-.367,1.136,.337,W(190,200,.71),.94,.14)
  b.pointR=W(190,194.6)+help
  if(u>208)b.rh=gesture(-.28,1,.41+.044*cos(u*14),W(210.74,214.76),1.22,.27)
  if(u>243)for(const s of [-1,1])b[s<0?'rh':'lh']=gesture(s*(.159+.097*sin(17*u)),.964,.348,applause)
  if(u>279){
   b.rh=gesture(-.153,1.191,.348,help,.58,.14)
   b.mouth=help*(.07+.58*(W(280.87,281.95)+W(282.34,283.13)+W(283.22,284.77)))
  }
 }
 if(c.n===30&&c.t>=26){
  const hush=T.MathUtils.smoothstep(c.t,68.03,69.49)
  b.headYaw=.118+.14*hush+.041*sin(c.time*1.8)
  b.mouth=Math.max(b.mouth||0,.23*(1-hush)*(.5+.5*sin(8.29*c.t)))
  b.emotion=hush>.46?'confused':'determined'
 }
 run(B,'Teo',squire,b)
 const give=E(0,2),check=W(226,230),cue=W(252,254.7)
 const d={
  emotion:u<2?'happy':u<17?'curious':u<39?'playful':u>295?'confused':'happy',
  headPitch:.326+.19*W(1,3)+.24*W(9,13)+.18*W(216,226)-.39*check,
  headYaw:-.28+.24*sin(u*.91)+.74*W(248,254),
  lean:.18*W(.16,3.47,.97)+.23*check,hipOffset:-.266*check,
  rh:gesture(-.237,1.159-.488*give,.419,1-E(2.64,3.72),1.31,.67-.55*E(2.3,3)),
  lh:gesture(.31,1.21+.051*sin((46+u)*3),.372,1-E(.28,1.26),1.57,.1)
 }
 if(u>5){
  d.rh=gesture(-.29,1.26,.31,W(21.79,25.54)+cue,.24,.12)
  d.pointR=W(22,25)+cue
  d.lh=gesture(.51,1.066,.24,W(11,16.76)+W(30,35),1.21,.12)
  d.pointL=W(11,16.76)
  if(u>253)d.rh=gesture(-.21,.94,.36,W(253,261),1.16,.69)
 }
 if(c.n===30&&c.t>=26){
  const watch=T.MathUtils.smoothstep(c.t,67.43,70.8)
  d.headYaw+=1.156*watch;d.headPitch-=.414*watch
  if(watch>.42)d.emotion='worried'
 }
 run(D,'Lira',elf,d)
 const puppets=W(251.6,262,1.1)
 if(!c.plan&&puppets)show.families.forEach((figure,i)=>{
  contact(D,i?D.right:D.left,at(figure,0,.779,-.058),puppets,1.48)
 })
}
function hero({u,A,actor,extra,bridge:{show},kit,E,W,plan}){
 const {a,cape,wig}=show.daro
 if(u<224)return
 const welcome=W(232.7,234.56,.5),adjust=W(245.18,246.18),lift=W(241.07,244.42,.72)
 const role=E(245,248)-E(294,299.13),inhale=E(298.71,300)
 const {x,z,yaw,...walk}=route(u,[[224,-35.48,-30.98,1.41],[230.27,-30.32,-30.97,1.44],[231.24,-29.76,-30.55,.39],
  [233.46,-29.76,-30.55,.39],[234.65,-30.19,-30.61,.83],[235.38,-30.19,-30.61,.83],[238.1,-30.94,-30.96,1.51],[245.37,-30.94,-30.96,1.51],
  [248.77,-32.04,-30.91,.28],[256,-32.04,-30.91,.28],[259.91,-31.83,-30.9,1.31],
  [274.93,-31.83,-30.9,1.31],[276,-32.19,-30.9,1.49],[288.72,-32.19,-30.9,1.49],[289.74,-31.98,-30.9,1.49]],a.root.scale.y)
 extra(a,true,'Daro',x,z,yaw,{...walk,
  emotion:u<246?'happy':u<291?'determined':u<295?'curious':'confused',
  headPitch:.36*W(231,235.48,.83)-.16*role+.31*E(291,292)-.19*inhale,headYaw:.27*sin(u)*W(230,243)-.35*E(295,297),
  lean:.24*welcome+.18*W(291,295)-.084*inhale,weight:.065*W(275,280),hipOffset:.052*inhale,
  rh:gesture(-.32,.946+.276*role+.061*inhale,.33,1,.43,.98),
  lh:gesture(.22,1+.32*lift+.36*adjust-.33*E(290,295)-.18*role,.351,1,.51,.77),pointL:W(242,244,.55),shrug:.022*inhale
 },.418)
 if(plan)return
 a.shadow.position.y=.431
 cape.rotation.x=.33+.083*cos(3*u)+.18*walk.move
 wig.rotation.z=-.14+.111*E(245.5,246.12)+.024*sin(7*u)*walk.move
 const {sword,shield}=kit
 sword.visible=shield.visible=show.shield.visible=show.patch.visible=true
 const hand=at(a.right.grasp)
 if(welcome){
  contact(a,a.left,V(-29.356-.261*E(233.54,234.4),1.235+.146*E(233.54,234.4),-29.935-.213*E(233.54,234.4)),welcome,1.47)
  contact(A,A.right,at(a.left.grasp),welcome)
 }
 sword.position.copy(hand);shield.position.copy(at(a.left.elbow)).add(V(0,-.102,.087))
 shield.rotation.y=yaw-.22;shield.scale.setScalar(1.13)
 const angle=.41+.88*W(236.14,241.06,1.49)+1.06*W(257,276,1.44)+.49*E(294,297)+.51*E(297.6,299.48)
 sword.rotation.set(angle,yaw,-.33+.24*role-.594*W(274.73,296,1.66),'YXZ')
}
export function bridgeScene(c){
 const {n,t,A,B,D,bridge:{show,bath},m,theatre,cam,shot,extra,actor,f,path}=c
 // Los dieciocho segundos en casa y el silencio dilatan la pausa de los
 // intérpretes. El reloj de las miradas y el sonido sigue siendo el del plano.
 const u=c.u=stageClock([0,34,60,98,142,180,216,254][n-23]+t)
 c.E=(a,b)=>T.MathUtils.smoothstep(u,a,b)
 c.W=(a,b,r=.4)=>c.E(a,a+r)-c.E(b-r,b)
 stageProps(show,u)
 const change=c.E(62,78)
 theatre.chair.position.x-=2.08*change
 theatre.chest.position.x+=2.64*change
 theatre.chest.position.z=-31.8-.355*change
 theatre.lid.rotation.x=-1.72*(1-change)
 if(n===25&&t>=30.6&&t<32){
  m.notice.visible=true;m.notice.position.y=1.84;m.notice.scale.y=1
  actor(A,'Viajero',-24.836,-32.41,PI,{hood:false})
  dress(A,1)
  cam(-17.56,1.82,-14.09,V(-17.38,1.8,-13.06),52)
  return
 }
 if(n===26){
  f.memoryVeil=c.W(102.62,103.38,.38)+c.W(107.58,108.42,.42)
  if(t>=5&&t<10){
   // Recuperamos la disposición de la escena 15, incluido el apoyo sobre
   // los mismos cajones del puesto. La cantimplora pertenece al viajero.
   const open=smooth(t,5.23,6.95),reach=smooth(t,6.5,7.36)
   const friend=scale=>({
    seated:1,crate:true,hipOffset:.452/scale-.139,
    footR:[-.115,.091,.38/scale,1,-.09],footL:[.115,.091,.38/scale,1,.09]})
   actor(A,'Viajero',-14.84,-13.78,PI+.23,{...friend(1),
    emotion:t<8.66?'worried':'shy',headPitch:.19-.21*open,headYaw:.11+.49*open,
    lh:gesture(.208-.165*open,.748-.152*open,.274+.089*open,1,1.29,.51)})
   extra(B,true,'Teo · recuerdo',-15.82+.125*reach,-13.78,PI-.34,{...friend(.97),
    emotion:'happy',headYaw:-.51+.071*reach,headPitch:.047*sin(t*4),
    headRoll:-.05*open,lean:.046*reach,rh:gesture(-.375,.814,.196,1,1.23,.29)})
   m.flask.visible=true;m.flask.position.copy(at(A.left.grasp,0,-.033,-.04));m.flask.rotation.y=.17
   const sleeve=at(A.left.shoulder,.021,-.012,.046)
   contact(B,B.right,sleeve,reach,1.26)
   const eye=path(m.flask.position.clone().add(V(.142,.177,-.965)),V(-15.69,1.481,-16.09),open)
   const focus=path(m.flask.position,path(at(A.head),at(B.head),.53).add(V(0,-.164,0)),open)
   shot(eye,focus,33+9*open)
   return
  }
 }
 f.inside=u>=52.41&&u<180&&!(n===26&&(t>=15&&t<20||t>=31&&t<38.3))
 players(c)
 c.bridge.feet.forEach((o,i)=>{
  o.visible=true
  o.position.copy(at(i?A.left.foot:A.right.foot,0,0,.043))
  o.position.y=A.root.position.y+.012
 })
 wardrobe(c)
 hero(c)
 audience(c)
 bridgeCamera(c)
 if(n===30&&t>38&&t<56){
  f.memory=T.MathUtils.smoothstep(t,38,38.94)-T.MathUtils.smoothstep(t,55.11,56)
  c.bridge.home.animate(t-38,c.speaking?c.sp:null)
 }
}
