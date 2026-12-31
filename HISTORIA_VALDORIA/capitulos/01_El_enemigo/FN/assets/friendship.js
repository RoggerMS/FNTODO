// La primera amistad. Vectores de cámara en el mundo, blancos de IK en la raíz
// del intérprete. Cada plano es función del tiempo local, también al rebobinar.
import * as T from 'three'
import {contact,holdAt,fitGrip,patShoulder} from './actor.js'
import {pin,DX,V,put,at,PI,sin,cos} from './market.js'

export function friendship(ctx){
 const {t,n,A,B,M,m,prop,actor,extra,I,L,E,W,mood,cam,shot,own,path}=ctx
 const sway=sin(1.68*t),breath=sin(2.39*t)
 const a={hood:true,headPitch:.029*breath,headYaw:.052*sway}
 const b={hood:false,headPitch:.035*sway,headYaw:-.041*breath}
 const milo={emotion:'happy',headYaw:.09*sway,headPitch:.043*breath}
 const isPay=n===12,finish=n===16
 const seated=isPay?E(34.18,35.74):finish?1-E(58.72,60.14):1
 const road=finish&&t>=63
 const support=n===15?W(33.22,40.76,.73):0
 let x=-8.04+DX,z=-13.78,yaw=PI+.23,bx=-9.02+DX,bz=-13.78,byaw=PI-.23
 let mx=-3.54+DX,mz=-13.73,myaw=-2.22
 let baked=false,leftover=0,water=false,borrow=0,showStone=0
 let smile=0
 const walk=(person,pace,move)=>Object.assign(person,{pose:'walk',pace,move})
 m.apple.visible=m.delivery.visible=true
 put(m.apple,-4.53+DX,1.11,-13.49)
 put(m.delivery,-3.83+DX,1.205,-13.38)
 m.seat1.visible=m.seat2.visible=true
 prop.root.visible=false
 if(isPay){
  const offer=E(20.24,21.67),turn=E(5.59,7.04),gone=W(4.41,18.25,2.82)
  const split=E(18.24,19.42),weigh=W(19.02,21.08,.39)*sin((t-19)*5),bite=W(3.56,6.41,.77)
  const approach=E(15.85,18.7)
  // Salir al pasillo antes de cruzar el cajón alto de las frutas (x = −14.02).
  const first=E(30.31,33.08),follow=E(30.98,33.64)
  x=-5.15+DX-.26*approach-2.63*follow
  bx=-6.63+DX-.97*gone+.19*approach-2.58*first
  z=-14-.41*E(30.43,31.41)+.25*E(33.63,34.18)+.38*seated
  bz=-13.95-.45*gone-.46*E(29.71,30.51)+.25*E(33.2,34.18)+.38*seated
  yaw=1.48+3.08*turn+.15*E(29.7,31)-1.3384*E(33.3,34.16)
  byaw=1.1-2.71*W(3.44,16.89,1.1)+3.61*E(29.22,30.46)-1.7984*E(32.95,34.11)
  baked=true;leftover=split
  smile=W(28.87,30.43)
  Object.assign(a,{
   emotion:mood(0,'happy',5.76,'surprised',7.72,'worried',12.29,'shy',15,'determined',17.23,'happy'),
   headYaw:.14*sway+.74*W(5.22,6.84)-.43*W(8,12.29)-.68*W(19,21.4),
   headPitch:.28*W(.5,5.51)+.48*W(9.45,12.06)+.45*W(17,21.41)-.13*smile,
   lean:.08*W(1.13,2.8)+.11*W(20.18,22.47)-.035*smile*sin(16*t),
   rh:[-.085-.12*split,.96+.28*bite-.425*seated+.059*weigh,.33+.032*bite,W(.6,37,.74),1.32,.53],
   lh:[.115+.068*split,.949-.056*weigh,.293+.111*offer,W(17,23.38,.75),1.24,.37]
  })
  Object.assign(b,{
   emotion:mood(0,'happy',5.42,'neutral',15.47,'surprised',20.61,'confused',25.1,'happy'),
   headYaw:.09*breath+.85*W(14.98,16.59)-.18*W(20.21,26),
   headPitch:.45*W(3.8,5.3)+.29*W(20.59,24.11)-.12*smile,
   lean:.15*W(4,5.77)-.056*smile*sin(17*t),
   lh:[.082,.95-.407*seated,.37,W(21,37,.56),1.2,.48]
  })
  if(I(4,7.4)||I(16,18.35))walk(b,1.04*(t<8?gone:1-gone),.75*(W(4,7.4)+W(16,18.35)))
  if(t>=29.22){
   walk(a,.41*E(30.43,31.41)+2.63*follow+.28*E(33.3,34.16),W(30.36,34.17,.55))
   walk(b,.46*E(29.71,30.51)+2.58*first+.28*E(32.95,34.11),W(29.36,34.16,.66))
   for(const [person,lag] of [[a,.36],[b,0]]){
    person.headPitch+=.38*W(29+lag,30.35+lag)+.36*W(33+lag,34.94)
    person.headYaw+=.65*W(29+lag,30.54+lag)+.79*W(33+lag,34.81)
   }
  }
  const pay=W(0,3.75,.7)
  mx-=.374*pay;myaw+=.51*pay;x+=.087*pay-.079*(1-E(0,.71))
  a.rh[5]=.14;milo.lean=.15*pay
  milo.rh=[-.141,.976,.389,W(-.54,3.3),1.3,.13]
  milo.headPitch=.21*W(0,2.53)
 }else{
  // Los objetos permanecen en la misma mano mientras cambian las miradas.
  const phone=n===13?W(4.92,9.84,.65):0
  const inspect=n===13?W(-.5,5.78,.8):0
  const down=n===13?E(5.51,13.42):0
  baked=n<=14;leftover=1
  water=n>=14&&!finish||n===13&&t>=19.8
  borrow=n===13?E(22.16,23.82):n===15?1-E(30.9,32.78):1
  const cup=water?1:0
  const food=n===13?W(-1,9.7)+W(10.3,26.4):n===14?1-E(32,36):0
  const biteA=n===14?W(19,21.33,.9)+W(27.65,29.7,.84):0
  const biteB=n===13?W(1,3.7,1):n===14?W(11.29,14.27,1.16)+W(31,33):0
  a.rh=[-.18,.534+.25*inspect+.247*biteA,.346+.061*inspect,food,1.53,.24]
  b.lh=[.163,.528+.243*biteB,.363,n===13?1:n===14?1-E(32,34):0,1.53,.24]
  if(phone)a.lh=[.28,.502-.24*phone,.28-.141*phone,phone,1.29,.47]
  a.stretchL=.14*cup
  b.stretchR=.14*cup
  if(n===13){
   a.emotion=mood(0,'happy',5.58,'confused',8.74,'neutral',13,'sad',23.62,'shy')
   a.headYaw=-.51+.11*sway+.32*phone+1.04*E(20.58,22.49)
   a.headPitch=.18+.36*phone+.18*down-.31*E(20.53,22.14)
   a.lean=.16*phone+.091*down-.09*E(21,22.35)
   a.brows=-.16*down
   a.gazeY=-.46*down+.59*E(20.46,22.48)
   b.emotion=mood(0,'happy',11.6,'neutral',14.93,'worried',21.81,'shy')
   b.headYaw=-.09-.54*E(12.42,15.37)
   b.headPitch=.26*W(0,6)+.09*W(19.25,21)
   b.lean=.123*cup
  }
  if(n===14){
   smile=W(27.4,29.7)
   a.emotion=mood(0,'confused',2.57,'surprised',7.6,'happy',15.1,'surprised',17.22,'happy',22.54,'surprised',25,'happy')
   a.headPitch=.47*W(-1,3.7)-.091*smile
   a.headYaw=.48*E(2.75,3.76)-.65*W(29.87,34.53)+.067*sway
   b.emotion=mood(0,'neutral',7.34,'determined',10.32,'happy',17.18,'neutral',27.43,'happy',35.78,'shy')
   b.headYaw=-.46+.077*breath
   b.headPitch=-.071*smile+.14*W(7.91,9)
   b.rh=[-.087,.53,.18,W(7.36,10.03),1.46,.66]
   a.lean=-smile*.048*sin(t*15)
   b.lean=-smile*.057*sin(t*16)
   if(I(29.82,35.76))a.rh=[-.32+.273*E(30.3,35.01),.585,.404,W(29.82,35.76),1.29,.11]
  }
  if(n===15){
   a.emotion=mood(0,'happy',2.31,'confused',7.1,'neutral',14.2,'worried',37.53,'shy')
   b.emotion=mood(0,'neutral',26,'worried',34.15,'happy')
   a.headYaw=.083*breath+.83*W(2.14,19.98)+.48*W(20,28.25)+.79*W(28.44,33.52)+.53*E(33.5,34.88)
   a.headPitch=.22*W(1.97,4.52)-.34*W(5.45,19.79)-.16*W(28.4,33.37)
   b.headYaw=.58*W(4,19.63)-.56*E(19.87,20.62)
   bx+=.18*support
   b.lean=.12*support
   b.stretchR=.14*support
   const hop=W(-.2,1.92,.53),scared=E(1.58,2.61)
   extra(m.kid,true,'-',-10.03+DX+.32*hop,-14.14,-1.16,{emotion:t<1.77?'happy':'scared',headPitch:-.67*scared,headYaw:.68*scared,armL:1.93*hop},.119*hop)
   for(const [j,e] of m.kid.ears.entries())e.rotation.z=(j?-.29:.29)*(1+2.4*scared)
   extra(m.mom,true,'-',-11.31+DX,-14.59,1.25,{headPitch:.36-.6*scared,emotion:'worried'})
   for(const [j,e] of m.mom.ears.entries())e.rotation.z=j?-.27:.21
   const leave=E(2.19,8.39)
   extra(m.herald,t<9,'-',-10.93+DX-5.3*leave,-13.37,1.96-3.48*E(2,3),{pose:'walk',pace:leave*5.3,move:W(2.48,8.43),armR:1.97*W(.13,2.4)})
  }
  if(finish){
   const pulse=W(9.03,9.5,.17)+W(9.67,10.2,.2)
   const listen=W(6.68,11.98,.48),look=W(17.78,20.04)+W(23.32,30.24)+W(49.44,55.64)
   const retrieve=W(22.89,55.83,.67)
   showStone=W(23.53,55.32,.63)
   a.emotion=mood(0,'happy',6.71,'surprised',12,'confused',18.67,'worried',22.56,'determined',32.4,'worried',39.95,'confused',46.86,'neutral',52.22,'determined',57.79,'happy',71,'confused',74.83,'worried')
   a.headYaw=.5+.065*sway-.84*(listen+look)-.66*W(46,49.37)
   a.headPitch=.48*(listen+look)+.055*sway
   a.gazeY=-.83*(listen+look)
   a.gripRadius=.044
   a.gemGrip=retrieve
   a.stretchR=.106*retrieve
   a.pulse=pulse
   b.emotion=mood(0,'happy',10.14,'confused',15.71,'surprised',21.42,'neutral',37.1,'happy',42.31,'shy',46.04,'happy')
   b.headYaw=-.57+.09*sway+.91*W(45,49.45)
   b.headPitch=.44*W(23.68,35.52)
   b.lean=.21*W(23.84,34.97,.95)
   b.rh=[-.37,.65,.28,W(45.04,49.8),1.45,.09]
   if(t>=58.7){
    const go=E(60.14,60.82),fast=Math.max(0,t-60.54)
    x-=1.126*fast;bx-=1.126*fast
    z-=.38*(1-seated)+.25*go;bz-=.38*(1-seated)+.29*go
    yaw+=1.34*go;byaw+=1.80*go
    a.headYaw=-.37*go;b.headYaw=.38*go
    walk(a,fast*1.126,go);walk(b,fast*1.126,go)
    if(road){
     const u=t-63,turn=E(63,65),stride=Math.max(0,u-.9)
     x=-29.52-.79*turn;bx=-30.84-.57*turn
     z=-13.97-stride*1.1;bz=-14-stride*1.1-.51*E(68,74)
     // Pasillo central y curva entre las dos sillas de primera fila.
     const dodge=W(73.36,77.71,1.23)
     x-=.53*dodge;bx-=.18*dodge
     yaw=byaw=-PI/2-PI/2*turn
     a.headYaw=.59*sin(u*3.86)*W(63,65.04)+.69*W(72.86,76.16)
     b.headYaw=-.61*W(72.89,74.72)
     a.pace=stride*1.1+.79*turn;b.pace=stride*1.1+.57*turn+.51*E(68,74)
    }
   }
  }
 }
 // La raíz sigue en el suelo. Las botas quedan en el borde exterior mientras retrocede la pelvis.
 for(const [state,scale] of [[a,1],[b,.97]]){
  state.seated=seated;state.crate=true
  state.hipOffset=(.452/scale-.139)*seated
  state.lean=(state.lean||0)+.18*sin(PI*seated)
  state.flutter=.29*seated
  if(seated){
   for(const h of [state.rh,state.lh])if(h)h[1]+=.315*seated
   for(const side of [-1,1])state[side<0?'footR':'footL']=[
    .115*side,.091,.38*seated/scale,1,side*.09]
  }
 }
 actor(A,'Viajero',x,z,yaw,a)
 extra(B,true,'Teo',bx,bz,byaw,b)
 if(support)patShoulder(B,A.left.upperSleeve,support)
 extra(M,!road,'Milo',mx,mz,myaw,milo)
 if(road){
  extra(m.lady,true,'-',-34.2,-28.3,2.85,{pose:'wave'})
  extra(m.herald,true,'-',-28.4,-29,-2.8,{pose:'look'})
  extra(m.elf,true,'-',-33.2,-28.8,3.02,{pose:'idle'})
  for(const [i,p] of m.porters.entries())extra(p,true,'-',-28+i*.84,-26.3+i*.71,-2.25,{pose:'idle'})
 }
 const eye=at(A.head),te=at(B.head),mid=path(eye,te,.5)
 const pocket=at(A.spine,-.18,.16,.148)
 const move=(g,v)=>g.position.copy(v)
 if(baked){
  const share=isPay?E(21.67,22.61):1
  // El mayor trozo viaja de la mano izquierda del viajero a la de Teo.
  const portion=isPay?1:n===13?1-.32*E(1.64,2.46):.68-.29*E(12.27,13.1)-.39*E(31.41,32.28)
  const remain=n===14?1-.29*E(19.83,20.56)-.71*E(28.24,29.12):1
  // Palmas abiertas debajo de la corteza. Primero se juntan los apoyos,
  // después se transfiere el peso y solo entonces se retira la otra mano.
  const tray=V(-11.314,1.02,-13.91)
  if(isPay){
   contact(M,M.right,tray.clone().add(V(.107,0,0)),W(0,2.56,.55),1.52)
   contact(A,A.right,tray.clone().add(V(-.107,0,0)),W(.47,3,.67),1.52)
  }
  const carry=(arm,scale,dx=0)=>at(arm.grasp).add(V(dx,.089*scale,0))
  const lifted=carry(A.right,(1-.34*leftover)*remain,.107*(1-E(2.1,2.96))*(isPay?1:0))
  const take=isPay?E(1.28,1.83):1
  pin(m.bread,V(),path(carry(M.right,1,-.107*E(0,.49)),lifted,take))
  m.bread.visible=remain>.01
  m.bread.scale.setScalar((1-.34*leftover)*remain)
  m.half.visible=leftover>.01&&portion>.01
  move(m.half,path(path(lifted,carry(A.left,.81),leftover),carry(B.left,.81*portion),share))
  m.half.scale.setScalar(.81*leftover*portion)
  // Al comer cambia el diámetro de la corteza. El pan descansa en la
  // palma y las falanges se cierran hasta ese nuevo diámetro.
  if(!isPay)for(const [owner,d,roll] of [[A,A.right,m.bread],[B,B.left,m.half]]){
   if(!roll.visible)continue
   const r=roll.scale.x
   move(roll,at(d.hand,0,.05,-.04-.102*r/owner.root.scale.x))
   fitGrip(d,roll.position,.116*r)
  }
 }
 if(water){
  m.flask.visible=true
  // Cada personaje toma su propia asa. La entrega tiene un intervalo de doble apoyo.
  const sip=n===14?W(-.5,6.82,1.15):0,setDown=n===15?E(32,33.34):0
  const from=at(B.root,-.31,.739,.352)
  const low=n===15?1:n===14?E(9.4,12.35):0
  const to=at(A.root,.305-.128*sip+.118*low,.744+.227*sip-.18*low,.36+.112*sip-.042*low)
  move(m.flask,path(from,to,borrow))
  m.flask.position.lerp(V(-9.21+DX,.48,-13.36),setDown)
  m.flask.rotation.set(.53*sip,.045*sway,0)
  for(const [person,arm,w] of [[A,A.left,T.MathUtils.smoothstep(borrow,.14,.48)],[B,B.right,1-T.MathUtils.smoothstep(borrow,.52,.86)]]){
   const k=w*(1-setDown)
   if(!k)continue
   const target=at(m.flask,.193*arm.i,0,0)
   const q=new T.Quaternion().setFromEuler(new T.Euler(.53*sip,arm.i*1.95,arm.i*PI/2))
   holdAt(person,arm,arm.grasp,target,q,k)
   fitGrip(arm,target,.022,k,true)
  }
 }
 if(n>=15){
  m.notice.position.y=1.84
  m.notice.visible=finish||t>.65
  m.notice.scale.y=finish?1:.07+.93*E(.65,1.74)
 }
 if(finish){
  prop.root.visible=showStone>0
  // La mano derecha recoge la piedra por el borde del bolsillo. El objeto
  // permanece en el hueco de los dedos durante el diálogo y al guardarlo.
  const lift=showStone,offer=W(26,52,1.8)
  const target=at(A.pocket,-.029-.018*lift,.055+.094*lift+.009*breath*offer,.103+.101*lift+.035*offer)
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(1.87+.18*lift,-.36,-.13))
  holdAt(A,A.right,A.grip,target,rotation,a.gemGrip)
  move(prop.root,at(A.grip))
  prop.root.scale.setScalar(.77*lift)
  prop.root.rotation.set(.19,.42+.21*offer,.1)
  prop.halo.scale.setScalar(.19)
  prop.halo.material.opacity=.28
  m.light.position.copy(at(A.pocket,0,0,.081)).lerp(prop.root.position,lift)
  m.light.intensity=.024*lift+.36*a.pulse
 }
 function pair(dist=2.7,h=.11,aside=0,fov=43){
  shot(mid.clone().add(V(aside,h,-dist)),mid.clone().add(V(0,-.185,0)),fov)
 }
 function close(p,dx=0,dz=1.56,fov=40){
  shot(p.clone().add(V(dx,.038,-dz)),p.clone().add(V(0,-.052,0)),fov)
 }
 function detail(p,dx,dy,dz,angle=39){
  shot(p.clone().add(V(dx,dy,dz)),p,angle)
 }
 if(isPay){
  if(t<4.38)cam(-4.56+DX,1.36,-15.91,path(m.bread.position,groupHead(eye,at(M.head)),.45),42)
  else if(t<6.62)cam(-4.01+DX,1.36,-14.97,eye,42)
  else if(t<14.84){
   const focus=path(te,m.bread.position,.91*W(9.28,12.41,1.18))
   shot(eye.clone().add(V(.51,.21,-.79)),focus,52)
  }else if(t<17)pair(2.77,.12,-.13,45)
  else if(t<21.44)cam(-6+DX,1.45,-15.76,path(path(m.bread.position,m.half.position,.5),eye,.22),39)
  else if(t<30.43)pair(2.29,.06,.37-.73*E(21.44,30.42),47)
  else cam(mid.x+.92,1.64,mid.z-3.04,V(mid.x,.84,mid.z),44)
 }else if(n===13){
  if(t<5)own(m.bread.position,64)
  else if(t<9.6)detail(at(A.spine,.165,.123,.209),-.62,.041,-.85,39)
  else if(t<14.45)shot(eye.clone().add(V(-.55,.12,-1.61)),path(eye,m.bread.position,.32),44)
  else if(t<20.35)close(eye,-.27,1.76-.39*E(14.45,19.8),42)
  else pair(2.33,.07,-.12,49)
 }else if(n===14){
  if(t<2.7)detail(m.flask.position,.09,.072,-.72,37)
  else if(t<7.1)close(eye,-.64,1.54,45)
  else if(t<10.28)close(te,.68,1.55,46)
  else if(t<17.62)close(eye,-.84,1.49-.18*E(10.28,15.34),43)
  else if(t<22.49)close(te,.84,1.39,42)
  else if(t<29.61)pair(2.55,.09,.21,44)
  else if(t<35.65)close(eye,-.75,1.79,49)
  else pair(2.46,.091,-.23,45)
 }else if(n===15){
  if(t<2.94)cam(-10.98+DX,1.29,-16.16,V(-10.49+DX,1.27,-13.65),49)
  else if(t<5.12)close(eye,-.85,1.58,42)
  else if(t<9.43)cam(-10.67+DX,1.34,-15.95,path(at(m.kid.head),m.notice.position,E(5.4,7.65)),44)
  else if(t<14.32)detail(m.notice.position,.27,.04,-2.06+.29*E(9.43,14.32),41)
  else if(t<20.03)close(eye,-1.01,1.3,43)
  else if(t<28.47)pair(2.52,.11,.23-.45*E(20.03,28.47),44)
  else if(t<33.62)close(eye,-1.02,1.31,41)
  else pair(2.43-.17*E(33.62,37.3),.051,-.07,43)
 }else{
  if(t<6.63)pair(2.46,.08,.18-.27*E(0,6.63))
  else if(t<12.14)detail(pocket,-.13,.368,-.833,41)
  else if(t<17.89)pair(2.33,.08,.01)
  else if(t<23.32)close(eye,-.36,1.49,42)
  else if(t<29.86)detail(path(pocket,prop.root.position,.64),.23,.36,-.84,41)
  else if(t<40.53)pair(2.33,.09,.21-.37*E(29.86,40.53),47)
  else if(t<49.49)pair(2.62,.19,.38-.73*E(43,49.49),49)
  else if(t<55.72){
   const aim=path(eye,pocket,.86*E(53.82,55.52))
   shot(eye.clone().add(V(.19,.07,-1.51)),aim,45)
  }else if(t<63)pair(2.45+.79*E(57.89,60.4),.05,.32,49)
  else if(t<67.85)shot(mid.clone().add(V(-2.68+2.29*E(63,66.9),.48,-2.42-.96*E(63,66.9))),mid.clone().add(V(0,-.36,0)),47)
  else if(t<74.55)pair(2.96,.092,-.18,47)
  else shot(mid.clone().add(V(.25,.29,3.7)),mid.clone().add(V(0,-.18,-1.2)),45)
 }
}
function groupHead(a,b){return a.clone().lerp(b,.5)}
