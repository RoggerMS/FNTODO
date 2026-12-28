// Parte 5. La pista de cada actor y el estado de los objetos se reconstruyen
// desde un solo reloj, sin depender de la última imagen mostrada.
import * as T from 'three'
import {V,group,at,line,PI,sin,cos,ball} from './market.js'
import {contact} from './actor.js'
import {washroom} from './washroom.js'
import {troupe} from './troupe.js'
import {bridgeCamera} from './bridgeCamera.js'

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
 return {root,bath,show,feet,reset}
}
function stageProps(show,u){
 const E=(a,b)=>T.MathUtils.smoothstep(u,a,b)
 show.fabric.scale.x=1-.83*E(30.7,33.3)+.59*E(40,43)-.48*E(209,214)
 show.fabric.rotation.x=.032*sin(u*2.6)+.084*sin(u*5)*(E(33,34)-E(35,37))
 show.rails.forEach((g,i)=>g.rotation.x=(i?1:-1)*1.39*(1-E(63+5*i,65+5*i)))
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
// [segundo, x, z, rumbo, altura]. Distancia acumulada para la fase de las botas.
function route(u,keys){
 let prev=keys[0],pace=0
 for(const next of keys.slice(1)){
  const [t,x,z,yaw,h=0]=prev,[end,X,Z,angle,H=0]=next
  const length=Math.hypot(X-x,Z-z,H-h)
  const turn=Math.atan2(sin(angle-yaw),cos(angle-yaw))
  if(u<end){
   const k=T.MathUtils.smoothstep(u,t,end)
   const weight=Math.min(1,6*k,6*(1-k))
   return {x:x+(X-x)*k,z:z+(Z-z)*k,y:h+(H-h)*k,yaw:yaw+turn*k,
    pose:'walk',move:weight*Math.min(1,1.32*length/(end-t)+.34*Math.abs(turn)),pace:pace+k*(length+.115*Math.abs(turn))}
  }
  pace+=length+.115*Math.abs(turn);prev=next
 }
 return {x:prev[1],z:prev[2],yaw:prev[3],y:prev[4]||0,move:0,pace,pose:'idle'}
}
const traveler=[
 [0,-30.3,-29.34,-2.81],[.65,-30.3,-29.34,-2.81],[2.39,-30.47,-29.5,-2.94],
 [5,-30.47,-29.5,-2.94],[6.25,-30.47,-29.5,-2.07],[9.4,-30.47,-29.5,-2.07],
 [10.64,-30.4,-29.5,2.95],[31.7,-30.4,-29.5,2.95],[33.8,-30.31,-28.85,1.19],
 [37.4,-28.11,-28.72,1.62],[42.6,-25.23,-29.33,1.88],[45.2,-25.23,-29.33,-1.67],
 [47.4,-25.23,-29.33,-1.67],[49,-25.27,-30.12,PI],[50,-25.27,-30.12,PI],
 [51.54,-25.28,-31.21,PI],[52.25,-25.28,-31.21,0],[52.96,-25.28,-31.21,0],
 [54.41,-25,-32.41,PI],[55,-25,-32.41,PI],[57,-24.68,-32.41,PI],[58.47,-24.68,-32.41,PI],
 [59.86,-25,-32.41,PI],[94,-25,-32.41,PI],[96.5,-25.18,-31.045,PI],
 [98,-25.18,-31.045,PI],[99.54,-25.32,-31.18,0],[120,-25.32,-31.18,0],
 [120.62,-25.24,-31.41,.18],[123.6,-25.24,-31.41,.18],[125.4,-25.29,-31.41,2.95],
 [129,-25.29,-31.41,2.95],[131,-25.32,-31.14,0],[142.6,-25.32,-31.14,0],
 [143.31,-25.32,-31.14,PI],[145.5,-25,-32.41,PI],[156.6,-25,-32.41,PI],
 [157.85,-25,-32.41,1.04],[158.26,-25,-32.41,1.04],[159.73,-25,-32.41,PI],
 [177.6,-25,-32.41,PI],[178.28,-25,-32.41,0],[179.59,-25.28,-31.08,0],[180.84,-25.28,-31.08,0],
 [182.29,-25.27,-29.72,-.43],[193.5,-25.27,-29.72,-.43],[195.77,-25.33,-29.42,-1.98],
 [204,-25.33,-29.42,-1.98],[206,-25.98,-29.14,-1.35],[210.58,-28.4,-28.65,-1.67],
 [212,-28.42,-28.63,1.2],[215.56,-28.42,-28.63,1.2],[218.4,-29.25,-28.81,PI],
 [231.38,-29.25,-28.81,PI],[232.86,-29.25,-29.29,PI,.1],[233.42,-29.25,-29.58,PI,.2],
 [233.99,-29.25,-29.87,PI,.3],[234.64,-29.25,-30.28,PI,.416],[236.81,-28.49,-30.94,-1.34,.416],
 [265,-28.49,-30.94,-1.34,.416],[267.03,-29.65,-30.93,-1.32,.416],[280,-29.65,-30.93,-1.32,.416],
 [282.17,-29.65,-30.93,-.66,.416]]
const squire=[
 [0,-31.4,-29.38,2.35],[1.76,-31.94,-29.18,2.17],[31,-31.94,-29.18,2.17],[37,-30.52,-28.78,1.45],[112,-30.52,-28.78,1.45],
 [116.7,-26.43,-28.66,1.62],[119.84,-25.39,-30.12,PI],[178.8,-25.39,-30.12,PI],
 [181.54,-26.34,-29.09,1.89],[192,-26.34,-29.09,1.89],[194,-25.66,-28.34,2.9],[197.2,-24.72,-28.77,-2.08],
 [199,-24.72,-28.77,-2.08],[200.24,-25.59,-28.34,3.09],[201.53,-26.29,-29.29,1.57],[204,-26.29,-29.29,1.57],
 [210.2,-27.38,-28.52,-1.78],[216,-27.38,-28.52,-1.78],[219,-29.06,-28.05,-1.55],
 [222.1,-31.27,-28.64,3.01],[280,-31.27,-28.64,3.01],[282,-31.27,-28.64,2.48]]
const elf=[
 [0,-30.572,-30.343,.13159,.4],[3.6,-30.572,-30.343,.13159,.4],[5.31,-30.18,-30.921,.077,.415],[8.95,-30.18,-30.921,.077,.415],[11.53,-29.66,-30.76,.37,.415],
 [29.95,-29.66,-30.76,.37,.415],[32.88,-28.58,-30.43,.57,.415],[35.62,-28.58,-30.75,.57,.415],[40,-28.58,-30.75,.57,.415],
 [48,-29.84,-30.45,.15,.415],[218,-29.84,-30.45,.15,.415],[220,-29.76,-30.24,.46,.415],
 [230,-29.76,-30.24,.46,.415],[235,-31.18,-31.97,-1.55,.415],[244,-34.48,-32.05,.57,.415],
 [249,-34.48,-32.05,.57,.415],[252.8,-33.2,-32.09,0,.415],[260,-34.72,-32.09,0,.415]]
function gesture(x,y,z,k=1,rx=1.29,curl=.45){return [x,y,z,k,rx,curl]}
function dress(a,p){
 // Se abre la boca de la capucha hacia arriba antes de plegarse detrás del cuello.
 const S=(l,h)=>T.MathUtils.smoothstep(p,l,h),lift=S(0,.3)-S(.45,.8),down=S(.4,1)
 const hood=a.hood
 hood.visible=p<1;a.fold.visible=p>.87;a.bare.visible=p>.237
 hood.rotation.x=-1.54*S(.23,.76)
 hood.position.set(0,.108*lift-.584*down,-.162*S(.24,.58)-.081*down)
 hood.scale.set(1+.18*lift-.39*down,1+.25*lift-.83*down,1+.1*lift-.6*down)
 a.fold.scale.set(.291,.11,.18).multiplyScalar(S(.87,1))
}
function wardrobe(c){
 const {u,A,D,B,m,kit,bridge:{show,bath},path,E,W}=c
 const {strap,knot,tail,braid}=show
 const off=E(66.16,70.77)-E(164.4,170.19)
 dress(A,off)
 const trying=E(60.58,62.08)-E(62.62,64.39),on=E(173.18,175.09)
 const grab=E(2.08,2.65),rest=E(53.23,54.31),slip=W(61.52,63.67,.71)
 const shelf=V(-25.63,.886,-33.11),hand=at(A.left.grasp)
 const worn=at(A.head,0,.242,.125)
 const h=kit.horns
 h.visible=true
 const pos=path(at(D.right.grasp),hand,grab)
 // El pivote está en el ojal que sostenía Lira. Al soltarlo se alinea el centro.
 const carry=path(pos.clone().add(V(.295,0,0).applyAxisAngle(V(0,1,0),A.root.rotation.y)),shelf,rest)
 const up=Math.max(trying,on)
 const center=path(carry,worn,up)
 center.y+=.17*sin(up*PI)
 center.x+=.106*slip
 h.rotation.set(.105*(1-grab),(.13159+.095*sin(138+u*3))*(1-grab),.062*cos(138+u*3)*(1-grab)+.15*W(2,4)+.39*slip)
 const rot=new T.Quaternion().setFromAxisAngle(V(0,1,0),A.root.rotation.y)
 h.quaternion.slerp(rot,grab)
 h.quaternion.slerp(new T.Quaternion(),rest)
 h.quaternion.slerp(A.head.getWorldQuaternion(new T.Quaternion()),up)
 if(slip)h.rotateZ(.4*slip)
 if(u>=53)h.position.copy(center).add(V(.295,0,0).applyQuaternion(h.quaternion))
 else h.position.copy(pos)
 if(u<3.81){
  contact(A,A.left,h.position,W(.45,3.81,.95))
  contact(D,D.right,h.position,W(1.68,2.88,.26))
 }
 if(u>=2.4&&u<53.45)h.rotateX(.78*W(2.4,53.45,.73))
 if(u<6.23)contact(A,A.right,at(kit.band,-.234,0,0),W(2.2,6.23,.82))
 const handling=W(53,54.68,.35)+W(60,64.93,.48)+W(171.05,175.63,.56)
 if(handling){
  contact(A,A.left,at(kit.band,.295,0,0),handling,.48)
  contact(A,A.right,at(kit.band,-.295,0,0),handling,.48)
 }
 const pull=W(65,71.15,.91)+W(163.48,170.99,.84)
 if(pull)for(const d of [A.right,A.left]){
  const target=at(A.hood,d.i*.339,-.091,.217)
  contact(A,d,target,pull,.39)
 }
 if(u>=76&&u<79)contact(A,A.left,at(kit.band,.295,0,0),W(76,79,.82))
 if(u>=81&&u<90)for(const d of [A.right,A.left]){
  const back=d.i>0?W(81.7,85.8,.81):0
  contact(A,d,at(A.head,.219*d.i,.411-.51*back,.072-.34*back),W(81.74,89.41,.91),.19)
 }
 const thread=E(171.37,172.35),tie=E(175.37,176.68)
 knot.visible=u>=175.37
 knot.scale.setScalar(tie)
 tail.rotation.z=-.24-.98*E(197,198.53)+.17*sin(5*u)*(1-E(197,198.53))
 tail.scale.x=1-.72*E(197,198.53)
 strap.visible=u>=112&&u<172.35
 strap.scale.y=1-.54*W(138.3,143.7,.61)
 const ribbon=path(at(B.right.grasp),V(-25.175,.044,-30.27),E(134,135.52))
 ribbon.lerp(V(-25.175,.044,-30.83),E(135.52,137.6)).lerp(at(A.left.grasp),E(137.36,138.23))
 ribbon.lerp(V(-25.63,.855,-32.83),E(145,146.52)).lerp(at(kit.band,.295,0,0),thread)
 strap.position.copy(ribbon)
 strap.rotation.set(1.57*W(134,138.46,1.1),0,-1.53*E(145,146.6))
 braid.visible=u>=171.37&&u<176.64
 if(braid.visible)braid.children.forEach((q,i)=>{
  const s=i?1:-1,start=at(kit.band,.295*s,0,0)
  const end=path(start,at(A.head,.39*s,.041,.012),thread)
  end.lerp(at(A.head,.09*s,.01,-.36),E(175,176.5))
  line(q,start,end)
 })
 if(u>=159&&u<164||u>=185&&u<190)for(const d of [A.left,A.right])
  contact(A,d,at(A.head,d.i*.341,.154,.116),W(159,164,.82)+W(185,190,.57),.4)
 if(u>=195&&u<200)contact(B,B.right,at(tail,.16,0,0),W(195.6,199.78,.8),.57)
 if(u>=210&&u<214.42)contact(B,B.right,at(A.right.shoulder),W(210.37,213.92,.58)*(.79+.21*cos(11*u)))
 if(u>=192&&u<201)contact(A,A.left,at(kit.band,.29,0,0),W(195,200,.67),.24)
 if(u>=175&&u<177.49)for(const d of [A.left,A.right])
  contact(A,d,at(A.head,d.i*.25,.082,-.382),W(175,177.49,.74),.1)
 if(u>=287||u>=155&&u<157)contact(A,A.right,at(A.pocket),E(287,289.19)+W(155,157,.5),.48)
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

function audience({u,time,quality,extra,theatre,sp,E,W}){
 const [kid,heckler,mother,son,friend,niece,gran,lady,herald,elf,...vendors]=theatre.spectators
 const family=W(20,132,12),visit=W(29,130,10),hug=E(285.26,287.65)
 const child=E(287,288)
 function play(a,role,x,z,yaw,opts={},y=0){
  const j=theatre.spectators.indexOf(a),beat=(1+.043*j)*time+j*2
  const roar=W(248+j*.09,252.6+j*.07,.64)
  const wave=W(265+j*.24,274+j*.69,.75)
  const hush=E(295.4+.11*j,296.23+.11*j)
  const cheer=roar+.71*wave
  const clap=(.5+.5*sin(beat*16))*cheer
  const move={
   headYaw:.107*sin(beat)+.36*wave,headPitch:-.21+.061*cos(beat*1.13)+.042*clap,
   lean:.05*cheer+.017*sin(beat*2.7)-.08*hush,
   emotion:hush>.4?(j%2?'confused':'surprised'):cheer>.3?'happy':'curious',
   mouth:.33*roar+.24*wave,armL:.83*cheer,armR:1.32*cheer,phase:beat,...opts}
  if(cheer&&j%3===0)for(const s of [-1,1])move[s<0?'rh':'lh']=gesture(s*(.242-.176*clap),.964,.29,cheer,1.33,.08)
  extra(a,true,role,x,z,yaw,move,y)
 }
 const rise=E(247.8,248.71)
 play(kid,'-',-32.38,-28.33,2.47,{seated:1-rise,headPitch:-.37+.08*sin(time*2),emotion:u>=297?'surprised':'happy',
  mouth:W(17.3,18.7,.22)*(.51+.33*sin(u*19))+W(248.4,250,.24),armR:1.74*rise*(1-E(251,252))})
 const front=E(22,24)-E(130,132)
 const march=sin(PI*family)
 const steps={pose:'walk',move:march,pace:7.27*family}
 play(mother,'Madre',-33.78+6.79*family,-27.22-1.04*family+1.12*march,2.79-1.65*march-1.17*family,{
  ...steps,seated:1-front,headPitch:.41*family-.14+.39*hug,headYaw:.39*family+.42*hug,emotion:u>296?'confused':family>.4?'worried':'curious',
  rh:gesture(-.371,.74-.16*family,.48,W(39.4,44.72,.71)+hug),lh:gesture(-.068,.69,.423,hug)
 },.348*(1-front))
 play(son,'Niño',-33.34+6.96*family-.067*hug,-28.04-.14*family+1.44*march+.56*hug,2.78-.45*family-1.23*march-.41*hug,{
  ...steps,seated:1-front-E(247,248.62),headYaw:.54*family-.53*child,headPitch:-.39+.49*hug,
  armR:1.71*W(35.36,40.9,.58)+1.76*W(265,268)+1.42*hug,armL:1.66*hug,
  emotion:u>297?'surprised':family>.3?'worried':'happy'
 },.721*hug)
 son.shadow.visible=hug<.38
 if(family>.95)contact(mother,mother.right,at(son.right.hand),W(39.3,44.51,.82))
 if(hug>0){
  contact(mother,mother.left,at(son.spine,.127,.138,.069),hug)
  contact(mother,mother.right,at(son.pelvis,-.091,0,.113),hug)
  contact(son,son.right,at(mother.left.shoulder),hug)
 }
 play(heckler,'Espectador',-34.95+9.26*visit,-27.3-.46*visit+1.59*sin(visit*PI),2.53-.38*visit,
  {seated:1-visit,pose:'walk',move:sin(PI*visit),pace:9.26*visit,headPitch:.24*W(42.4,43.8)+.07*sin(time*4),
   armR:2.26*W(268.8,271.93),emotion:u>295?'confused':u>=269?'angry':'neutral'},.349*(1-visit))
 play(friend,'-',-27.73,-27.3,-2.73,{seated:1,footR:[-.16,-.28,.28-.24*W(35,42)],footL:[.16,-.28,.28-.24*W(35,42)],headYaw:.74*W(35,43)},.35)
 if(quality!=='low'||u>245)play(niece,'-',-27.56,-28.61,-2.13,{pose:'sit',armR:W(270.4,273.3,.49)*(1.41+.71*cos(6*u)),emotion:u>296?'confused':'happy'})
 if(quality!=='low')play(gran,'-',-27,-26.56,-2.47,{lean:.08,headRoll:.11*sin(time)})
 play(lady,'-',-34.2-1.45*E(42,48),-28.3,2.85,{pose:'walk',pace:1.45*E(42,48),move:W(42,48,2),headPitch:-.18+.18*W(271,272)})
 play(herald,'-',-26.86+2.81*W(8,244,8),-29.29+3.58*W(8,244,8),-2.8,{pose:'walk',move:sin(PI*W(8,244,8)),pace:4.54*W(8,244,8),headYaw:.26*cos(time)})
 play(elf,'Elfa',-33.2-1.64*E(54,63),-28.8,2.5,{pose:'walk',pace:1.64*E(54,63),move:W(54,63,2),armR:1.85*W(266.8,269.7),emotion:sp==='Elfa'?'angry':u>296?'confused':'curious'})
 vendors.forEach((p,i)=>play(p,'-',-28+i*.84,-26.3+i*.71,-2.25-i*.21,{headPitch:.43*(1-E(268,269))-.18,armR:1.57*W(269,272)}))
}

function players(c){
 const {u,A,B,D,extra,actor,bridge:{show},E,W}=c
 const run=(a,name,keys,opts)=>{
  const {x,y,z,yaw,...walk}=route(u,keys)
  if(a===A)actor(a,name,x,z,yaw,{...walk,...opts},y)
  else extra(a,true,name,x,z,yaw,{...walk,...opts},y)
  if(a.shadow)a.shadow.position.y=y+.014
 }
 const hushed=W(94,166,1.4),shake=(hushed+.49*W(185,207))*sin(u*39)
 const hood=W(65,71,1.1)+W(163.6,171,1.18),ouch=W(86.42,87.27,.24)
 const feel=W(81.5,89.47,.8),tie=W(175,177.26,.7),hold=W(185,189.91)+W(195,200)
 const fright=W(120,123.87,.58),crouch=W(135.7,143.13,1.24)
 const wash=W(55.88,59.39,.8),reach=W(60,65,.56)+W(171,175.34,.41)
 const blink=W(86.54,86.88,.11)+W(120.26,120.61,.15)
 const moods=[[0,'tired'],[2,'curious'],[4,'happy'],[16.6,'determined'],[18.8,'happy'],[25.6,'worried'],[33,'shy'],[40,'neutral'],[45,'happy'],[60,'confused'],[65,'neutral'],[71.5,'surprised'],[76,'confused'],[86.5,'pain'],[87.38,'worried'],[94,'scared'],[97,'sad'],[99,'worried'],[120,'scared'],[124,'worried'],[129,'shy'],[134,'worried'],[146,'confused'],[150,'worried'],[159,'determined'],[175,'shy'],[183,'scared'],[193,'confused'],[199,'shy'],[203,'worried'],[214,'happy'],[217,'worried'],[225,'playful'],[230,'curious'],[241,'worried'],[245,'surprised'],[264,'determined'],[267,'scared'],[276,'worried'],[286,'sad']]
 const raise=hood+feel+tie+hold+fright+W(159,163.75,.67)
 const a={
  emotion:moods.findLast(([at])=>u>=at)[1],
  headYaw:.047*sin(2*u)-.62*W(4.84,9)+.41*W(11,15.79)-.49*W(26,33)+.41*W(36,43)
   +.58*W(75.61,78.27)+.44*W(79,80.43)-.51*W(80.52,81.78)+.33*W(100,111)
   +.52*W(146,149)-.66*W(152,155)+.81*W(169,171)+.39*W(176,177.51)
   -.56*W(206,210)+.27*W(230,235)+.59*W(266,274)+.32*E(284,286),
  headPitch:.03*cos(u*2.36)-.26*(1-E(0,2))+.25*W(2,4.98)-.21*W(10,17)+.32*W(25,29)+.31*W(36,41)
   +.32*W(48.3,53)+.42*W(53.3,61.22)+.31*W(63,71.71,1.15)+.35*W(75.69,78.89)
   +.46*feel-.19*ouch+.26*W(98,111)+.26*W(136,143)+.39*W(145,149.41)-.47*W(153,155)
   +.29*W(155.1,157)+.26*W(164,169)+.37*W(170,173)+.22*W(195.4,196.61)
   -.25*W(217,234)+.45*W(237,240)+.2*W(265,267)+.14*E(280,282),
  lean:.05*sin(14*u)*W(19,21.71)+.21*wash+.23*W(53,55)+.34*W(75.9,79,.96)+.21*W(60,61.6)+.21*W(63,65)+.24*W(171,173.5)+.61*crouch+.047*hushed*sin(u*5)
   -.17*ouch-.117*fright+.13*W(287.8,290.7),
  weight:.018*sin(u*2)+.012*shake,
  headRoll:.02*sin(u)+.16*W(61,63.5)+.08*E(286,289),
  gazeX:.57*W(5,7)+.84*W(75,78.5)+.43*W(145,151)-.5*W(153,156)+.51*W(280,285),
  gazeY:-.73*(W(65,71.49)+W(76,78)+W(136,142)+W(170.2,173.2))+.36*W(71.7,75),
  eyesOpen:1+.19*W(71.9,76)-.24*E(289,294),pupil:1-.22*W(72,75),
  tuck:.126*raise+.073*reach,shrug:.171*raise+.111*reach,hipOffset:-.318*crouch-.041*W(25.69,28.19)*Math.abs(sin(8*u)),
  hairLag:.17*sin(6*u)*hood,turnLag:.12*sin(4*u)*W(169,171)
 }
 if(blink)a.blink=blink
 if(u<55){
  a.lh=gesture(.269,1.031-.172*E(2.34,3.67)+.031*sin(u*2),.366,W(.42,54.7,.91),1.22,.74)
  a.rh=gesture(-.239,1.02,.357,W(1.7,25.98)+W(31,36),1.28,.59)
 }else if(u<60){
  a.rh=gesture(-.29,1.06,.38,wash)
  a.lh=gesture(.063,.98,.421,wash)
 }else if(u<98){
  a.lh=gesture(.31,.91,.43,W(70,78.71,.87),1.53,.17)
  a.rh=gesture(-.34,1.26,.21,W(81,90,.6),.41)
 }else if(u<159){
  a.lh=gesture(.127+.021*shake,.886-.667*crouch,.323,W(135.31,146.7),1.92,.74)
  a.rh=gesture(-.292+.012*shake,.89,.342,W(100,119)+W(125,134),1.27,.33)
  if(u>153)a.rh=gesture(-.182,.751,.19,W(154.5,157.4),.43,.4)
 }else if(u<200){
  for(const s of [-1,1])a[s<0?'rh':'lh']=gesture(s*.382,1.41,.14-.34*tie,Math.max(raise,reach),.23,.29)
 }else{
  a.rh=gesture(-.164+.011*shake,.89,.253,W(200,208),1.36,.15)
  if(u>231)a.rh=gesture(-.239,1.15,.392,W(231.42,235.56),1.49,.75)
  if(u>282)a.rh=gesture(-.181,.748,.192,E(287,289.19),.48,.64)
 }
 if(fright)for(const s of [-1,1])a[s<0?'rh':'lh']=gesture(s*.24,1.54,.109,fright,.31,.27)
 if(u>=94&&u<96.51)a.pose='back'
 run(A,'Viajero',traveler,a)
 const knock=W(120.08,121.39,.15)*(.5+.5*cos((u-120.24)*14)),bend=W(133.22,139.04,1.12)
 const help=W(280.18,285.51,.56),applause=W(246,252.2)
 const b={
  emotion:u<47?'happy':u<129?'worried':u<182?'happy':u<192?'confused':u<201?'happy':u<215?'curious':u<280?'happy':u<295?'determined':'confused',
  headPitch:-.26*(1-E(1,3))+.34*W(129,134)+.18*bend-.27*W(190,201)-.21*E(237,240),
  headYaw:.25*W(2,6)+.21*sin(2*u),lean:.05*W(17,21)*sin(u*12)+.61*bend+.18*help,
  hipOffset:-.314*bend,shrug:.198*W(195,200),thumbR:W(44,49),
  rh:gesture(-.23,1.19,.32,W(44,49),.15,.94)
 }
 if(u>=110)b.rh=gesture(-.169,.94-.721*bend,.334,W(111,137.3),1.39,.71)
 b.lh=gesture(.156,1.16,.257+.186*knock,W(119,123),1.11,.96)
 if(u>180){
  b.rh=gesture(-.32,1.305,.31,W(190,199.65),.76,.14)
  b.pointR=W(190,194.6)+help
  if(u>208)b.rh=gesture(-.28,1,.41+.044*cos(u*14),W(210.74,214.76),1.22,.27)
  if(u>243)for(const s of [-1,1])b[s<0?'rh':'lh']=gesture(s*(.159+.097*sin(17*u)),.964,.348,applause)
  if(u>279){
   b.rh=gesture(-.153,1.191,.348,help,.58,.14)
   b.mouth=help*(.07+.58*(W(280.87,281.95)+W(282.34,283.13)+W(283.22,284.77)))
  }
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
 run(D,'Lira',elf,d)
 const puppets=W(251.6,262,1.1)
 if(puppets)show.families.forEach((figure,i)=>{
  contact(D,i?D.right:D.left,at(figure,0,.779,-.058),puppets,1.48)
 })
}
function hero({u,A,actor,extra,bridge:{show},kit,E,W}){
 const {a,cape,wig}=show.daro
 if(u<230)return
 const welcome=W(232.7,234.56,.5),adjust=W(245.18,246.18),lift=W(241.07,244.42,.72)
 const role=E(245,248)-E(290,292),inhale=E(298.71,300)
 const {x,z,yaw,...walk}=route(u,[[230,-30.04,-31.92,1.41],[231.24,-29.76,-30.55,.39],
  [233.46,-29.76,-30.55,.39],[234.65,-30.19,-30.61,.83],[235.38,-30.19,-30.61,.83],[238.1,-30.94,-30.96,1.51],[245.37,-30.94,-30.96,1.51],
  [248.77,-32.04,-30.91,.28],[256,-32.04,-30.91,.28],[259.91,-31.83,-30.9,1.31],
  [274.93,-31.83,-30.9,1.31],[276,-32.19,-30.9,1.49]])
 extra(a,true,'Daro',x,z,yaw,{...walk,
  emotion:u<246?'happy':u<291?'determined':u<295?'curious':'confused',
  headPitch:.36*W(231,235.48,.83)-.16*role+.31*E(291,292)-.19*inhale,headYaw:.27*sin(u)*W(230,243)-.35*E(295,297),
  lean:.24*welcome+.18*W(291,295)-.084*inhale,weight:.065*W(275,280),hipOffset:.052*inhale,
  rh:gesture(-.32,.946+.276*role+.061*inhale,.33,1,.43,.98),
  lh:gesture(.22,1+.32*lift+.36*adjust-.33*E(290,295)-.18*role,.351,1,.51,.77),pointL:W(242,244,.55),shrug:.066*inhale
 },.418)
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
 const angle=.41+.88*W(236.14,241.06,1.49)+1.06*W(257,276,1.44)+.49*E(291,292)+.51*E(298.32,299.48)
 sword.rotation.set(angle,yaw,-.33+.24*role,'YXZ')
}
export function bridgeScene(c){
 const {n,t,A,B,D,bridge:{show,bath},m,theatre,cam,shot,extra,actor,f}=c
 const u=c.u=[0,34,60,98,142,180,216,254][n-23]+t
 c.E=(a,b)=>T.MathUtils.smoothstep(u,a,b)
 c.W=(a,b,r=.4)=>c.E(a,a+r)-c.E(b-r,b)
 stageProps(show,u)
 const change=c.E(62,78)
 theatre.chair.position.x-=2.08*change
 theatre.chest.position.x+=2.09*change
 theatre.lid.rotation.x=-1.72*(1-change)
 if(n===25&&t>=30.6&&t<32){
  m.notice.visible=true;m.notice.position.y=1.84;m.notice.scale.y=1
  actor(A,'Viajero',-25,-32.41,PI,{hood:false})
  dress(A,1)
  cam(-17.56,1.82,-14.09,V(-17.38,1.8,-13.06),52)
  return
 }
 if(n===26&&t>=5&&t<10){
  actor(A,'Viajero',-14.84,-13.78,PI+.23,{emotion:'worried'})
  extra(B,true,'Teo',-15.72,-13.78,2.26,{emotion:'happy',rh:gesture(-.54,.96,.29),lh:gesture(.18,.84,.32)})
  m.flask.visible=true;m.flask.position.copy(at(B.left.grasp));m.flask.rotation.y=.17
  contact(B,B.right,at(A.left.shoulder))
  const focus=t<7.3?m.flask.position:at(B.right.grasp)
  shot(focus.clone().add(V(.21,.083,-.91)),focus,t<7.3?33:49)
  return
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
}
