// Los contactos usan metros en el espacio del actor. Todas las curvas son
// reversibles y comparten reloj con la cámara del espejo.
import * as T from 'three'
import {V,at,PI,sin,cos} from './market.js'
import {animateFingers} from './actor.js'
import {volumes,reachFor} from './arms.js'
const mix=T.MathUtils.lerp,S=T.MathUtils.smoothstep
const sides=a=>[a.right,a.left]
const ringAngle=1.98

// La misma costura genera la tela, las dos bandas del ribete y las presillas
// seguidas por los guantes. El arco superior se infla antes de pasar las puntas.
function pattern(p){
 const open=S(p,0,.21),pull=S(p,.15,.79),drop=S(p,.56,1)
 const lift=open*(1-S(p,.59,.86))
 const r=.435+.029*lift,h=.444+.191*lift
 return (angle,v,hem=0)=>{
  const side=sin(angle),top=cos(angle)
  const b=v*(2.19-1.53*pull),pleat=1+.012*cos(5*angle)+.025*drop*sin(9*angle)
  const x=(r*sin(b)*pleat+hem)*side
  const y=.016+((top>0?h:.444)*sin(b)*pleat+hem)*top-.113*pull*v*(1-Math.max(top,0))
  const z=-.036-.432*cos(b)+hem*.4
  const gathers=.022*sin(8*angle+v*2)
  return V(mix(x,(.192+.076*v)*side*v,drop),
    mix(y,-.39+(.07+gathers)*top*v,drop),
    mix(z,-.234-.14*(1-v)+gathers*v,drop))
 }
}
function stitch(a){
 const pieces=[]
 const swatch=(material,rows,fn)=>{
  const geometry=new T.PlaneGeometry(1,1,56,rows)
  const mesh=new T.Mesh(geometry,material)
  mesh.castShadow=true;mesh.frustumCulled=false
  a.hood.add(mesh)
  pieces.push([mesh,rows,fn])
 }
 const original=a.hood.children.slice()
 swatch(a.c.cape,28,(cut,w,v)=>cut(w,v))
 swatch(a.c.liner,3,(cut,w,v)=>cut(w,1-v*.049,-.029*v))
 for(const [mat,r,b] of [[a.c.liner,.019,.014],[a.c.cape,.022,0],[a.c.trim,.005,.001]]){
  swatch(mat,8,(cut,w,v)=>{
   const pt=cut(w,1,b+r*cos(2*PI*v))
   pt.z+=r*sin(2*PI*v)+(mat===a.c.trim?.02:0)
   return pt
  })
 }
 return (cut=null)=>{
  for(const obj of original)obj.visible=!cut
  for(const [mesh,rows,fn] of pieces){
   mesh.visible=!!cut
   if(!cut)continue
   const pos=mesh.geometry.attributes.position
   for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=56;i++){
    const v=fn(cut,2*PI*i/56,j/rows)
    pos.setXYZ(k++,v.x,v.y,v.z)
   }
   pos.needsUpdate=true
   mesh.geometry.computeVertexNormals()
  }
 }
}
export function dress(a,p){
 a.hood.visible=p<1
 a.fold.visible=p>.76
 a.fold.scale.set(.306,.119,.204).multiplyScalar(S(p,.76,1))
 a.bare.visible=p>=.205
 if(p>0&&p<1){
  a.stitch??=stitch(a)
  a.stitch(pattern(p))
 }
 a.hoodProgress=p
 // La cabellera cede bajo la tela y vuelve al volumen original al liberarse.
 for(const hair of a.locks)hair.scale.y=.16*(.77+.23*S(p,.23,.71))
}
export function headAction(c,s){
 const {u,E,W}=c
 const pull=W(64.94,71.84,.96)+W(163.27,171.07,.83)
 const feel=W(81.06,87.55,.91),jerk=W(86.41,87.31,.23)
 const guard=W(120.65,124.86,.62),duck=W(120.41,124.93,.56)
 const band=W(60,64.99,.58)+W(170.94,177.65,.72)
 const other=W(158.94,163.38,.81)+W(184.96,190.18,.76)+W(194.52,200.2,.92)
 const high=Math.max(pull,guard,band,other,feel)
 s.liftR=.028*high;s.liftL=.026*high
 s.stretchR=s.stretchL=.15*Math.max(high,W(52.9,55,.4))
 if(!high&&!duck&&!(u>80&&u<89))return
 const look=W(80.83,87.87,1.36)
 const inspect=W(81.4,87.42,1.31)
 const bow=W(65.83,71.68,.96)+W(163.18,170.62,1.08)
 const cover=W(65.72,67.31,.84)+W(168.67,170.37,.82)
 s.headPitch=mix(s.headPitch,.061+.19*cover,bow)
 s.lean+=.158*bow
 s.gazeX+=.63*W(64.86,65.64)-.84*look
 s.gazeY+=.81*look
 // El cuerno derecho desciende hacia el índice. No se acorta el cuello.
 s.headRoll+=inspect*(1.136-.065*E(83.7,85.94))-.087*jerk
 s.headYaw=mix(s.headYaw,-.093,look)
 s.headPitch=mix(s.headPitch,.116-.109*jerk,look)
 s.lean+=.068*look
 s.brows=.83*jerk
 s.eyesOpen*=1+.22*W(87.1,89.46,.49)
 s.headPitch+=.223*duck
 s.headYaw+=.421*W(120.19,121.11,.35)-.21*guard
 s.hipOffset-=.132*duck
 s.lean+=.26*duck
 s.gazeX-=.8*guard
 s.gazeY+=.52*duck
 s.headYaw*=1-.98*pull
 const arc=W(60.61,64.37,.74)+W(173.18,176.24,.85)
 s.headPitch=mix(s.headPitch,.788,arc)
 s.headRoll*=1-.82*arc
 s.lean=mix(s.lean,.036,arc)
 s.headYaw*=1-.96*arc
}
function handle(a,d,kind,target,k,guard,opts={}){
 if(k<=0)return
 const {i}=d
 const {curl=.5,pinch=0,point=0,normal=V(i,0,.07),up=V(0,1,0),pole=V(i,.02,-.38),anchor,arc}=opts
 animateFingers(d,mix(.24,curl,k),point*k,pinch*k,0,0,false)
 reachFor(a,d,{kind,target,weight:k,anchor,pole,arc,guard,
  normal:normal.applyQuaternion(a.spine.quaternion),up:up.applyQuaternion(a.spine.quaternion)})
}
export function costumeHands(c,off){
 const {A,B,u,E,W,kit,bridge:{show:{tail}}}=c
 const grip=W(64.94,71.84,.96)+W(163.27,171.07,.83)
 const test=E(81.36,82.64)*(1-E(86.41,87.1))
 const lift=W(120.67,124.87,.71)
 const guard=volumes(A,1-S(off,.15,.74))
 const cut=pattern(off)
 for(const d of sides(A)){
  const i=d.i
  if(grip){
   const seam=cut(i*ringAngle,1)
   const normal=V(i,.04,.51-.93*off)
   handle(A,d,'ribete',A.head.localToWorld(seam),grip,guard,
    {normal,pole:V(i,-.44,-.51+.81*off),arc:.205,curl:.69})
  }
  if(i<0&&test){
   const scan=1-.9*E(83.37,85.98)
   const tip=at(A.head,-.172-.051*sin(scan*3.73),.319+.203*scan+.08*(1-scan)**.79,.071-.077*scan+.018)
   handle(A,d,'cuerno',tip,test,guard,{anchor:d.indexTip,arc:.223,point:1-.35*W(85.78,86.92,.43),
    normal:V(-1,.36,.12),up:V(.24,1,-.13),pole:V(-1,-.28,.12)})
  }
  if(lift){
   // Protege las sienes y la base de los cuernos con las palmas abiertas.
   const place=at(A.head,i*.392,.011,.103)
   handle(A,d,'susto',place,lift,guard,{curl:.18,normal:V(i,0,.22),arc:.176})
  }
  const wait=W(158.96,163.21,.88)+W(184.96,190.18,.76)+(i>0?W(194.52,200.2,.92):0)
  if(wait){
   const position=u<164?at(A.head,.388*i,.019,.091):at(A.head,.422*i,.036,.162)
   handle(A,d,u<164?'pelo':'cinta',position,wait,guard,{curl:.21,normal:V(i,0,.35)})
  }
 }
 if(u>=195&&u<200){
  const k=W(196.08,199.58,.83)
  handle(B,B.right,'extremo',at(tail,.061,0,0),k,volumes(B,0),{
   normal:V(-.78,.01,-1),pole:V(-1,-.36,-.15),curl:.63,arc:.087})
 }
}

// Dos ojales rígidos en el aro. La piedra de la repisa se orienta según el
// personaje para que las manos no intercambien lados al tomarla de nuevo.
export function bandHands(c,up){
 const {A,u,W,E,kit}=c
 const k=E(53.42,53.9)*(1-E(54.74,55.29))+W(59.93,65,.59)+E(170.94,171.53)*(1-E(176.86,177.6))
 if(!k)return
 const guard=volumes(A,1)
 for(const d of sides(A)){
  if(u<56&&d.i<0)continue
  const target=at(kit.band,d.i*.295,.014,0)
  // De los ojales al lazo por el exterior. Sin bajar el brazo entre ambos.
  const slide=E(175.16,175.89),back=E(175.89,176.62)
  const x=.452-.229*back+.064*sin(back*PI)
  target.lerp(at(A.head,d.i*x,-.068-.063*back,.031-.43*back),slide)
  target.add(V(.024*d.i*sin(PI*slide),0,0).applyQuaternion(A.head.getWorldQuaternion(new T.Quaternion())))
  handle(A,d,slide?'lazo':'aro',target,k,guard,{
    normal:V(d.i*(.8+.23*up),-.1,.38-1.51*back),up:V(0,1,.33-.33*slide),
    pole:V(d.i,-.54,-.26),arc:.122,curl:.58
  })
 }
}
