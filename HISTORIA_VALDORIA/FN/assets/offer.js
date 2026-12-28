import * as T from 'three'
import {V,at,PI,sin,cos} from './market.js'

// La coordinación se hace en metros. Convertir el centro deseado de la piedra
// a la muñeca local permite que ambas palmas coincidan en el mismo fotograma.
function palm(root,yaw,point,rx,ry,curl){
 const offset=V(0,.035,-.108+.012*curl).applyEuler(new T.Euler(rx,ry,0))
 const hand=point.clone().sub(root).applyAxisAngle(V(0,1,0),-yaw).sub(offset)
 return [hand.x,hand.y,hand.z,1,rx,curl,ry]
}
const blend=(a,b,k)=>a.map((v,i)=>v+((b[i]??0)-v)*k)
const place=(g,p,x=0,y=0,z=0)=>{
 g.visible=true;g.position.copy(p);g.rotation.set(x,y,z)
}
const walk=(o,pace,k,pose='walk')=>Object.assign(o,{pose,pace,move:k})

export function offer(ctx){
 const {n,t,A,B,D,theatre:h,kit,m,prop,extra,actor,E,W,I,mood,path,shot,f}=ctx
 const a={headYaw:.08*cos(2*t),headPitch:.05*sin(1.5*t)}
 const b={headYaw:.07*sin(1.81*t),headPitch:.06*cos(t)}
 const d={headPitch:.043*cos(1.9*t),headYaw:.076*sin(t*1.7)}
 const p=V(-30.30,0,-29.02),q=V(-31.40,0,-29.04),r=V(-30.85,0,-29.91)
 let yaw=-2.42,byaw=2.58,dyaw=.4
 const read=n===20,deal=n===21
 const dream=n===22&&I(12.99,15.1)
 const trade=read?W(17.91,21.5,1.19):deal?W(-.06,2.32,.79):0
 const give=read?E(19.25,19.89):deal?1-E(.89,1.42):0
 const pocket=read?1-E(1.04,2.91):E(2.15,3.73)
 const reach=read?E(.12,.91):1-E(3.84,4.72)
 const lift=read?W(21.35,32.57,1.44)+W(41.16,57.53,1.38):0
 const study=read?W(23.14,27.33,1)+W(42.13,46.71,1.02)+W(54.48,56.74,.46):0
 const interrupted=read?W(55.48,56.75,.14):0
 const magic=study*(1-.8*interrupted*Math.abs(sin(28*t)))
 const step=read?E(52.33,53.15):deal?1-E(2.39,3.92):0
 const twist=deal?W(15.43,20.56,.68):0
 const payment=deal?W(25.35,46.49,.79):0
 const turn=deal?E(46.37,47.13):0
 if(read||deal){
  // Los brazos hacen la entrega. Las cabezas conservan espacio para la capucha y el flequillo.
  p.x-=.029*trade+.011*step;p.z-=.041*trade+.068*step
  r.x+=.034*trade;r.z+=.042*trade
  yaw-=.27*trade
  dyaw+=.14*trade
  if(read){
   const protect=W(8.67,17.88,1),seek=W(11.21,16.38,.94),blush=W(30.82,35.37,.81)
   a.emotion=mood(0,'curious',7.1,'worried',13.86,'determined',20.52,'worried',30.97,'shy',35,'determined',45.1,'worried',48.94,'surprised',52.63,'happy',55.49,'confused',57.42,'worried',62.78,'happy',66.7,'confused')
   a.headPitch+=.64*pocket+.42*protect-.35*seek+.22*blush-.21*lift+.135*step
   a.headYaw+=-.18+.97*seek-.36*blush-1.39*W(66.89,71.23,.75)
   a.gazeY=-.78*pocket-.53*protect+.5*lift
   a.lean=.045*step-.044*trade-.12*blush
   a.eyesOpen=1+.21*W(48.65,55)
   if(I(52.3,53.35))walk(a,.18*step,W(52.3,53.35))
   a.lh=[-.049,.792,.238,Math.max(pocket*reach,W(37.38,41.46,.89)),.69,.38,.69]
   a.pinchL=pocket*reach
   if(t>30)a.lh=[.29,1.06,.31,W(37.38,41.62),1.32,.21,.31]
   b.emotion=mood(0,'neutral',10,'happy',20.3,'curious',31,'playful',42.9,'curious',55.5,'worried',62.3,'happy')
   b.headYaw+=-.72*W(10.51,17.88)+.14*W(18,30)-.43*W(31,37)
   b.headPitch+=.24*W(13.35,14.48,.45)-.095*W(14.48,15.35)+.31*trade
   b.headRoll=.097*W(33,39)
   const search=W(66.13,71.24,.87)
   d.emotion=mood(0,'playful',4.21,'curious',8.78,'neutral',18.31,'curious',29.65,'playful',36.21,'curious',45,'confused',49.51,'curious',54.8,'determined',56.81,'worried',60.48,'neutral',65.78,'curious',70.91,'playful')
   d.browLift=.71*W(4.4,7)+W(43.3,47.18)+E(70.26,71.88)
   d.charm=magic;d.earFlick=W(66.91,67.39,.21)
   d.lean=.084*W(3.67,10)+-.059*trade+.049*study
   d.headPitch+=.36*W(3,8.22)+.41*trade+.25*W(43.23,58.37)
   d.headYaw+=.27*lift-.93*search+.21*W(30.64,33)+.202*W(47.17,53)
   d.headRoll=.119*W(30,33)-.127*W(43,46.5)
   dyaw-=.53*search
   d.turnLag=.24*W(66.39,67.32)-.19*W(70.66,71.72)
   d.rh=[-.112+.078*cos(5*t),1.13+.063*sin(5*t),.364,study,1.14,.15]
   d.pointR=study
   d.pinchR=interrupted
  }else{
   const weigh=W(29,41.44,1),look=W(29.34,33.27,.68)
   a.emotion=mood(0,'curious',3.92,'confused',14.33,'surprised',16.93,'scared',20.4,'worried',24.31,'neutral',29.18,'shy',33.61,'worried',37.92,'curious',41.27,'determined',45.83,'surprised')
   a.headYaw+=-.11+.94*W(18.87,22.86,.9)-1.29*look+.52*turn
   a.headPitch+=.34*W(.26,4.91)-.21*look+.58*W(33.29,37.59)+.28*W(37.91,41.36)+.25*W(41.49,42.27)-.38*turn
   a.lean=-.13*twist-.11*weigh+.089*W(41.13,42.55)
   a.gazeX=.85*sin(t*2.9)*look
   a.lh=[-.043,.767,.237,reach*pocket,.68,.41,.6]
   b.emotion=mood(0,'happy',10.43,'curious',14.61,'shy',18.77,'worried',24.32,'neutral',41.22,'happy')
   b.headYaw-=.76*W(19.29,23.47,.8)+.84*twist-.44*turn
   // Contraplano subjetivo desde los ojos de Lira. La capucha del viajero
   // y la cara de Teo quedan a ambos lados de la misma línea de mirada.
   d.first=I(19.63,22.85)
   b.lh=[.239,.91,.343,W(10.52,12.77),1.37,.17]
   d.emotion=mood(0,'playful',11.34,'shy',15.92,'angry',20.27,'neutral',22.69,'playful',30.48,'curious',42.99,'happy')
   d.headYaw-=.88*W(10.15,12.75)+.46*twist-.83*W(12.83,14.98)
   d.headPitch+=.23*trade+.14*W(13.04,14.65)-.21*twist+.23*W(45.46,46.62)
   d.turnLag=.51*W(15.56,16.71)-.49*W(20.16,21.33)-.43*W(46.78,47.82)
   d.browLift=W(6.37,8.33)+.73*W(29,44)
   d.lean=-.078*trade+.19*twist+.16*W(45.39,46.68,.52)
   dyaw-=2.12*twist
   d.rh=[-.254,1.106+.066*sin(t*3),.315,W(5.78,10.56)+twist,1.47,.14]
   d.aimR=[-.18,1.48,.97,twist]
   if(t>23){
    d.rh=[-.166,1.14+.057*cos(3*t),.357,payment,.67,.36,.59]
    d.pinchR=payment
    d.lh=[.23,.761,.061,W(28.9,44.61),2.93,.41,1.54]
   }
   if(t>=46.37){
    const toSteps=E(46.72,48.31),up=E(48.23,49.38),cross=E(49.22,51)
    // Dobla la esquina del escenario antes de cruzar hacia los escalones.
    const side=E(46.72,47.81),round=E(47.48,48.32)
    r.set(-30.85+1.60*side-1.33*cross,.4*up,-29.91+.96*round-1.68*up-.36*cross)
    dyaw=.4+1.17*turn-1.57*E(47.31,47.96)+PI*E(48.12,48.53)+1.14*W(49.17,50.94,.42)
    walk(d,1.87*toSteps+1.68*up+1.39*cross,W(46.56,51,.24),'run')
    d.turnLag-=.31*W(48.07,49.31)
   }
  }
  // Se aproxima primero la mano que recibe. Solo se retira la que entrega
  // después de haber desplazado el peso al nuevo punto de apoyo.
  const rendezvous=V(-30.426,1.061,-29.519)
  const withdraw=read?W(8.68,17.89,.7):0
  const show=[-.21,.961+.049*withdraw,.365-.131*withdraw,reach,1.52,.29+.43*withdraw,0]
  const inside=[-.246,.715,.234,reach,.39,.62,-.73]
  const clamp=read?1-E(19.47,20):E(.79,1.24)
  const loose=read?1-E(19.9,21.74):1
  a.rh=blend(blend(show,inside,pocket),palm(p,yaw,rendezvous,1.56,-1.32,.27*clamp),trade)
  a.rh[3]*=loose
  if(deal&&t>30)a.rh=[-.188,.743,.204,W(33.24,37.61,.72),.19,.34,-.45]
  a.gemGrip=reach*loose
  if(read||t<3.15){
   const take=read?E(6.61,7.54):1-E(1.48,2.89)
   const roll=.28*sin(3.3*t)*lift
   d.lh=blend([.164,1.018+.217*lift,.386,take,1.5-.17*lift,.12+.43*give,roll],
    palm(r,dyaw,rendezvous,PI/2,0,.12+.43*give),trade)
   d.gemGripL=take
  }
  const drift=deal?E(47.64,50.53):0
  p.z-=.32*drift;q.z-=.34*drift
  yaw-=.39*drift;byaw-=.23*drift
 }else{
  p.z-=.32;q.z-=.34
  yaw=-2.81;byaw=2.35
  const open=E(.23,1.24),appear=E(24.43,26.94)
  h.lid.rotation.x=-1.72*open
  const turnBack=W(14.06,23.94,.97)
  const show=E(26.27,27.98)
  const closer=E(34.84,38.83)
  r.set(-30.58-.411*show+.419*closer,.4,-30.99+.484*show+.163*closer)
  dyaw=PI-2.84*turnBack-2.68*show-.33*closer
  d.turnLag=.4*W(14.42,15.72)-.33*W(23.38,24.52)+.51*W(26.47,28.09)
  d.emotion=mood(0,'happy',15,'curious',18.28,'surprised',21.17,'playful',25,'happy',29.37,'playful',36.2,'happy')
  d.browLift=W(18.28,21.73)+W(29.38,31.91)
  d.headYaw=.21*sin(t*2.9)*W(0,12)-.88*W(19.41,22.51)-.28*closer
  d.headPitch=.32-.26*turnBack-.125*show+.131*closer
  const dip=[1.63,3.85,5.9,7.52,25.52].reduce((v,x)=>v+W(x-.8,x+.88,.67),0)
  d.lean=.13+.51*dip-.13*show
  d.rh=[-.16-.077*appear,.69+.35*(1-dip)+.119*appear,.419,W(.02,12.86,.51)+E(24.58,25.07),1.31,.67]
  d.lh=[.219,.692,.396,W(.07,8.24)+W(24.93,35.09),1.49,.43]
  if(t>35.09)d.lh=[.31,1.21+.051*sin(t*3),.372,W(35.3,46.84,.45),1.57,.1,-PI]
  if(I(26.27,28.03)||I(34.83,38.86))walk(d,.64*show+.451*closer,W(26.27,28.03)+W(34.83,38.86))
  a.emotion=mood(0,'curious',3.66,'surprised',8.94,'happy',12.99,'determined',15.1,'happy',19.75,'confused',24.08,'worried',28.76,'surprised',30,'scared',33.77,'confused',38.78,'tired')
  a.headYaw=-.28*W(3.52,12.62)-.46*W(22.54,25.8)-.12*W(28.71,34.36)
  a.headPitch=-.26+.24*W(4.07,10.57)-.19*W(15.17,20.62)+.36*W(38.49,40.55)
  a.lean=.103*W(6.58,12.47)-.13*W(29.71,34.88)+.086*W(38.92,41.54)
  a.eyesOpen=1+.19*W(28.27,34.76)
  a.rh=[-.21,1.058,.285,W(33.49,35.64),.17,.13]
  a.aimR=[0,.994,.13,W(33.49,35.64)]
  b.emotion=mood(0,'curious',19,'happy',25.82,'shy',31.29,'happy')
  b.headPitch=-.26+.17*W(31.95,37.47)
  b.headYaw=.48*W(17.8,21.09)+.77*W(30.6,35.43)
  b.lean=.046*sin(t*15.47)*W(32.82,37.48)
  b.rh=[-.094,1.177,.344,W(32.57,38.36,.86),.34,.63]
  if(dream){
   p.set(-31.44,.4,-30.65);yaw=.27
   a.rh=[-.41,1.36,.29,1,.41,.94]
   a.lh=[.237,.72,.135,1,2.83,.47];a.headPitch=-.13
  }
 }
 actor(A,'Viajero',p.x,p.z,yaw,a,p.y)
 extra(B,!dream,'Teo',q.x,q.z,byaw,b)
 extra(D,!dream,'Lira',r.x,r.z,dyaw,d,r.y)
 const head=at(A.head),teo=at(B.head),lira=at(D.head)
 const gem=prop.root
 if(read||deal){
  const visible=read?t>=1.04:t<3.73
  gem.visible=visible
  if(visible){
   const from=at(A.grip),to=at(D.left.hand,0,.035,-.108+.012*(d.lh?.[5]??0))
   const slide=read?1-E(1.04,1.63):E(3.13,3.73)
   gem.position.copy(path(from,to,give)).lerp(at(A.pocket,0,-.084,-.019),slide)
   gem.rotation.set(.21*lift,.14+1.98*lift+.26*sin(3.3*t)*lift,.18*lift)
   const pulse=read?W(26.36,26.81,.15)+W(26.93,27.41,.15):0
   const vibration=interrupted*(.014*sin(73*t)+.009*cos(41*t))
   gem.position.x+=vibration;gem.position.y+=vibration*.51
   const glow=.04+.29*pulse+.045*magic+.073*W(27.52,30.23)+interrupted*.15*(.5+.5*sin(47*t))
   prop.halo.scale.setScalar(.35+.22*pulse);prop.halo.material.opacity=.17+glow
   m.light.position.copy(gem.position);m.light.intensity=glow
   f.custody=give===0?'Viajero':give===1?'Lira':'Entrega'
   if(magic>0)kit.wave(at(D.right.indexTip),gem.position,(t*1.19)%1,magic)
  }
  if(payment)place(kit.coins,at(D.right.pinch),-.12,dyaw+.21,.17)
 }else{
  f.dream=dream
  const floor=[
   [kit.crown,1.56,V(-31.37,.405,-31.47),0],
   [kit.sword,3.78,V(-30.16,.478,-31.14),1.57],
   [kit.shield,5.87,V(-31.49,.492,-30.95),-1.57],
   [kit.wig,7.49,V(-30.02,.666,-31.54),0]
  ]
  for(const [obj,start,rest,angle] of floor){
   if(t<start||dream)continue
   const rise=E(start,start+.57),put=E(start+.85,start+1.68)
   const held=at(D.right.grasp)
   const pos=path(path(V(-30.54,.77,-31.86),held,rise),rest,put)
   pos.y+=.145*sin(put*PI)
   // Al sacar la espada, la punta sale por el costado libre del baúl.
   const blade=obj===kit.sword
   place(obj,pos,(blade?-.52:.14)*(1-put)+angle*put,1.54*put,(blade?-.72:.11)*(1-put))
  }
  if(dream)place(kit.sword,at(A.right.grasp),.14,.39,.53)
  if(t>25.37){
   const k=E(25.37,26.23)
   const base=path(V(-30.58,.693,-31.72),at(D.right.grasp),k)
   place(kit.horns,base,.105,dyaw+.095*sin(3*t),.062*cos(3*t))
  }
 }
 cameras(ctx,head,teo,lira,gem.position,dream)
}

// La línea escénica permanece entre Lira y sus dos interlocutores. El cambio
// de eje se hace sobre un detalle o sobre la persona del público que interviene.
function cameras({n,t,A,D,kit,theatre:h,cam,shot,path,E,W},a,b,d,gem,dream){
 const offset=(p,x,y,z)=>p.clone().add(V(x,y,z))
 function close(p,x,y,z,fov=39,dy=-.076){
  shot(offset(p,x,y,z),offset(p,0,dy,0),fov)
 }
 // El espacio entre Teo y el viajero queda libre para el contraplano de Lira.
 const hero=(zoom=0)=>close(a,n===22?.38:.645,.088,-1.53+.255*zoom,42)
 const lira=(zoom=0)=>close(d,-.018,.026,.965-.124*zoom,57)
 const pair=path(a,d,.5)
 const group=path(path(a,b,.5),d,.36)
 const groupShot=k=>cam(-28.26-.31*k,1.96-.16*k,-30.2+.37*k,offset(group,0,-.18,0),42)
 const insert=(v,dx,dy,dz,fov=40)=>shot(offset(v,dx,dy,dz),v,fov)
 if(n===20){
  if(t<2.67)cam(-29.91,1.15,-30.19,path(at(A.pocket),gem,.98*E(1.04,2.67)),43)
  else if(t<4.39)insert(gem,.47,.28,-.371,37)
  else if(t<8.83)lira(E(4.39,6.61))
  else if(t<12.93)hero(.34)
  else if(t<16.98)close(b,-.31,.066,-1.35,45)
  else if(t<20.96)shot(offset(gem,.749,.329,-.184),offset(gem,.019,-.01,0),40)
  else if(t<25.33)shot(offset(d,-.026,.019,1.078),path(d,gem,.39),54)
  else if(t<30.32)insert(gem,-.17,.083,.404,44)
  else if(t<35.48)cam(-28.61,1.56,-29.91-.37*E(32.33,33.24),path(d,a,.34+.3*E(32.33,33.24)),45)
  else if(t<36.95)lira(.44)
  else if(t<42.12)hero(E(37.1,41.96))
  else if(t<46.97)lira(E(42.12,45.12))
  else if(t<52.36)groupShot(E(47,52))
  else if(t<54.67)hero(.67)
  else if(t<57.04)insert(gem,-.193,.08,.42,45)
  else if(t<66.11)cam(-28.77,1.58,-30.42,path(offset(pair,0,-.13,0),a,.39*E(62.2,64.78)),42)
  else if(t<69.87){
   const child=at(h.kid.head)
   shot(offset(child,.21,.26,-1.07),offset(child,0,.032,0),41)
  }else lira(.72*E(70,74))
 }else if(n===21){
  if(t<3.63)cam(-29.39,1.36,-29.68,path(gem,at(A.pocket),E(2.17,3.42)),35)
  else if(t<10.42)groupShot(E(3.63,9))
  else if(t<14.7)cam(-32.76,1.68,-29.52,path(b,d,.18+.56*E(12.25,13.36)),47)
  else if(t<16.39)close(at(h.heckler.head),.03,.04,-1.11,51)
  else if(t<19.63)close(d,-1.69,.071,.245,40)
  else if(t<22.85)shot(offset(d,0,.055,.035),path(a,b,.43),66)
  else if(t<28.78)lira(.22)
  else if(t<33.37){
   const pan=E(29.47,32.33)
   cam(-30.87,2.33,-30.94,path(V(-33.22,1.09,-31.01),V(-33.64,1.06,-27.26),pan),57)
  }else if(t<37.75)cam(-29.87,1.29,-30.29,path(a,at(A.pocket),.89*E(33.71,35.85)),41)
  else if(t<41.13)insert(kit.coins.position,.214,.052,.433,34)
  else if(t<46.69)cam(-28.63,1.53,-30.14,path(a,d,.29+.42*E(44.37,45.52)),48)
  else cam(-27.77,2.66,-28.29,path(offset(pair,0,-.42,0),offset(d,0,-.21,0),E(47.71,50.98)),49)
 }else{
  const box=at(h.chest,0,.77,.12)
  if(t<3.49)cam(-28.75,2.57,-31.86,path(box,d,.36),43)
  else if(t<5.64)cam(-29.17,2.13,-31.89,path(box,at(kit.sword,0,.28,0),.56*E(3.83,4.46)),51)
  else if(t<8.87)cam(-29.12,2.61,-31.83,path(box,d,.36),46)
  else if(t<12.99)hero(E(9.43,12.34))
  else if(dream)cam(-30.12-1.37*E(13,15),1.44,-28.49,offset(a,0,-.24,0),54)
  else if(t<18.18)hero(.23)
  else if(t<21.34)cam(-30.32,1.95,-29.78,offset(d,0,-.07,0),47)
  else if(t<25.24)cam(-28.94,2.34,-29.49,offset(d,0,-.217,0),41)
  else if(t<27.68)cam(-29.09,2.31,-31.8,path(d,kit.horns.visible?at(kit.band,0,.26,0):box,.51),45)
  else if(t<29.73){
   const k=E(28.37,29.66)
   const prop=at(kit.band,0,.272,0)
   // La cámara libra el borde superior de la capucha al cambiar el foco.
   const eye=path(offset(prop,.51,.135,.866),offset(a,.52,.12,-1.18),k)
   eye.y+=.32*sin(k*PI)
   shot(eye,path(prop,a,k),45+9*sin(k*PI))
  }else if(t<33.21)cam(-30.63,2.12,-28.91,path(d,at(kit.band,0,.23,0),.32),46)
  else if(t<35.49)cam(-30.16,1.59,-30.62,path(a,b,.37),49)
  else if(t<38.56)cam(-28.61,1.95,-30.21,offset(pair,0,-.083,0),49)
  else{
   const k=E(38.56,46)
   cam(-28.43+.58*sin(PI*k)-.11*k,2.12+1.94*k,-30.74+4.82*k,offset(group,-.21*k,-.18-.16*k,0),45+4*k)
  }
 }
}
