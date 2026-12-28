// La misma pista gobierna el accesorio y los dedos. Todas las coordenadas de
// las piezas se expresan en metros relativos al suelo del baúl. Ni la cámara
// ni el historial de reproducción intervienen en los puntos de contacto.
import * as T from 'three'
import {V,PI,sin,cos,at} from './market.js'
const ease=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp
const up=V(0,1,0)
const beats=[
 // aproximación, contacto, cierre, borde superado, llegada, apoyo, apertura, retirada
 [.76,1.43,1.64,2.18,2.72,3.03,3.20,3.55],
 [3.55,4.17,4.34,4.96,5.73,6.04,6.19,6.57],
 [6.57,7.14,7.31,7.90,8.71,9.03,9.17,9.50],
 [9.50,9.94,10.10,10.68,11.26,11.54,11.73,12.32],
 [24.69,25.28,25.54,26.34,27.13,28,28,28]
]
// Traslado lateral en dos o tres pasos. Cada pie se apoya mientras el otro
// recorre el siguiente tramo, con una pequeña flexión de rodillas.
const travel=[
 [0,.02],[.62,.02],[1.34,.32],[1.98,.32],[2.76,.879],[3.14,.879],
 [4.15,.014],[4.83,.014],[5.88,1.103],[6.11,1.103],[7.11,0],[7.85,0],
 [8.77,-1.204],[9.16,-1.204],[9.91,-.335],[10.55,-.335],[11.34,-.946],
 [11.72,-.946],[12.94,.02]
]
function steps(t,d){
 let x=.02
 for(let i=1;i<travel.length;i++){
  const [a,start]=travel[i-1],[b,end]=travel[i]
  if(t>=b){x=end;continue}
  if(start===end)break
  const stride=end-start,sign=Math.sign(stride),count=Math.ceil(Math.abs(stride)/.42)
  const phase=(t-a)/(b-a)*count,j=Math.floor(phase),u=phase-j
  const lead=ease(u,0,.55),follow=ease(u,.45,1)
  x=start+stride*(j+(lead+follow)*.5)/count
  for(const side of [1,-1]){
   const front=side===sign,k=front?lead:follow
   const offset=start+stride*(j+k)/count-x
   d[side===1?'footR':'footL']=[-side*.091-offset,.101+.074*sin(k*PI),0,1]
  }
  d.weight=.024*sign*sin(PI*2*u)
  d.hipOffset=-.031*sin(u*PI)
  d.turnLag=.24*sign*sin(u*PI)
  break
 }
 return x
}
function hand(d,side,root,yaw,target,k,curl,rx,ry=0,rz=0){
 const handOffset=V(0,.046,-.067).applyEuler(new T.Euler(rx,ry,rz))
 const wrist=target.clone().sub(root).applyAxisAngle(up,-yaw).sub(handOffset)
 const key=side==='R'?'rh':'lh'
 const dest=[wrist.x,wrist.y,wrist.z,1,rx,curl,ry,rz]
 d[key]=k>=1?dest:dest.map((v,i)=>lerp(d[key]?.[i]??0,v,k))
 d['stretch'+side]=.15*k
 d['pole'+side]=[side==='R'?-.61:.61,.4,.74,k]
}
export function gripPoint(piece,side){
 const pin=piece.pin.clone()
 if(side==='L'&&piece.hand==='RL')pin.x*=-1
 return piece.mesh.localToWorld(pin)
}
// Se eleva primero en vertical. El barrido horizontal y el giro de muñeca
// empiezan cuando incluso la guarda y el pomo están por encima del latón.
const trayLift=E=>.257*E(24.70,25.16)
function propPose(ctx,piece,j){
 const {t,E,kit,theatre:{chest}}=ctx
 const [begin,contact,close,edge,across,seat,open,finish]=beats[j]
 const rise=E(close,edge),turn=E(edge,across),lower=E(across,seat)
 const {mesh,id,spin,placed,rest}=piece
 kit.park(piece,chest)
 if(id==='horns'){
  mesh.position.y+=trayLift(E)+.411*rise+.104*turn
  mesh.rotation.x=lerp(-PI/2,-.15,E(26.34,27.12))
 }else{
  const height=[.806,.946,.821,.910][j]
  const center=rest.clone().lerp(piece.seat,turn)
  center.y=lerp(lerp(rest.y,height,rise),piece.seat.y,lower)
  center.y+=.046*sin(turn*PI)+(j===3?.071*sin(turn*PI):0)
  center.z+=.016*sin(rise*PI)+.018*sin(turn*PI)
  mesh.position.copy(chest.position).add(center)
  mesh.rotation.set(...spin.map((x,i)=>lerp(x,placed[i],turn)))
  if(id==='sword'){
   mesh.rotation.set(.35*(1-turn)-.72*sin(PI*turn),PI*.5*E(across,seat),PI*.5*(1-turn))
  }
 }
 return {begin,contact,close,edge,across,seat,open,finish,rise,turn,lower}
}
export function searchChest(ctx,r,dyaw,d){
 const {t,kit,theatre:{chest,lid},W,E,f}=ctx
 const carry=d.rh
 const dreamed=t>=12.99&&t<15.1
 lid.rotation.x=-1.72*E(.35,1.05)
 kit.cloth(chest,E(23.94,24.71),trayLift(E)*(1-E(25.85,26.47)))
 f.chestGrip=null
 if(dreamed)return
 if(t<13){
  r.x=chest.position.x+steps(t,d)
  d.rh=[-.277,.738+.206*W(8.93,9.85,.29),.155,W(0,12.86,.23),3.59,.21,-.084]
  d.lh=[.274,.731,.147,W(0,12.86,.23),3.59,.21,.084]
  d.headPitch=.29+.122*cos(t*4)
  d.lean=.28*W(0,13,.45)+.077*W(.02,.81,.33)
  d.headYaw=.219*cos(2.88*t)
  d.gazeY=-.68
  if(t<.62){
   const palm=at(lid,.175,.049,.592)
   hand(d,'R',r,dyaw,palm,E(.03,.27)*(1-E(.41,.62)),.72,3.38)
  }
 }
 if(t>=23.01&&t<27.69){
  if(t<26.94)d.rh=[-.278,.735,.154,W(23.01,27.51,.26),3.59,.21,-.084]
  const free=E(26.04,27.02)
  d.lh=[.274-.055*free,.731-.039*free,.147+.249*free,E(23.01,23.27),3.59-2.1*free,.21+.22*free,.084*(1-free)]
 }
 if(t>=23.28&&t<25.26){
  const peel=E(23.94,24.71)
  const hold=W(23.28,24.88,.37)
  d.lean+=.54*hold
  d.headPitch=.22
  const edge=chest.position.clone().add(V(-.164,.37+.469*peel,.31-.137*peel))
  hand(d,'L',r,dyaw,edge,hold,.57,3.91)
 }
 for(const [j,piece] of kit.table.entries()){
  const state=propPose(ctx,piece,j)
  const {begin,contact,close,edge,across,seat,open,finish,rise,turn,lower}=state
  if(t<begin||t>=finish||t>=26.94)continue
  const held=t>=contact&&t<=open
  const enter=E(begin,contact),leave=E(open,finish)
  const k=E(begin,lerp(begin,contact,.53))*(1-E(lerp(open,finish,.17),finish))
  const curl=.14+.75*(E(contact,close)-E(seat,open))
  const bend=[.8,.651,.81,.614,.748][j]
  const bent=lerp(lerp(.29,bend,enter),[.294,.176,.272,.211,.152][j],rise)
  d.lean=lerp(lerp(bent,[.496,.204,.578,.231,.31][j],lower),.284,leave)
  d.headYaw=.213*(piece.hand==='L'?1:-1)*cos(PI*turn)
  d.headPitch=.10+.149*cos(PI*rise)
  d.gazeY=-.62+.4*rise-.34*lower
  if(held)f.chestGrip=piece.id
  for(const side of piece.hand){
   const target=gripPoint(piece,side)
   target.y+=Math.max(0,.815-target.y+chest.position.y)*(1-enter)+(j===2?.197:.117)*leave
   target.z+=.126*(1-enter)+.082*leave
   const rx=3.89-.39*rise+.31*lower
   const rz=piece.id==='sword'?-1.5*turn:0
   hand(d,side,r,dyaw,target,k,curl,rx,side==='R'?-.093:.093,rz)
   if(j===4&&t>=26.34){
    const roll=E(26.34,26.94)
    d.rh=d.rh.map((v,i)=>lerp(v,carry[i]??0,roll))
   }
  }
 }
}
// Al girarse, el ojal permanece exactamente en la mano. Se conserva el eje
// anterior del mango para el empalme con la entrega de la escena 23.
export function showHeadband(ctx,dyaw){
 const {t,D,kit,E}=ctx
 if(t<26.34)return
 // Primero libera la punta de la tapa. Al volver la muñeca, ambos
 // cuernos describen un arco exterior, sin barrer el rostro ni las orejas.
 const k=E(26.6,27.21),yaw=dyaw+.095*sin(3*t),roll=.062*cos(3*t)
 kit.horns.position.copy(at(D.right.grasp))
 const swing=new T.Euler(lerp(-PI/2,.105,E(26.51,27.11)),lerp(2*PI,yaw,k),roll*k,'YXZ')
 kit.horns.quaternion.setFromEuler(swing)
 kit.horns.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(.105,yaw,roll)),E(27.22,27.74))
}
