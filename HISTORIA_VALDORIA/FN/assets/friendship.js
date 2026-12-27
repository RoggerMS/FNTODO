// La primera amistad. Vectores de cámara en el mundo, blancos de IK en la raíz
// del intérprete. Cada plano es función del tiempo local, también al rebobinar.
import {DX,V,put,at,grip,PI,sin,cos,line,box} from './market.js'

export function friendship(ctx){
 const {t,n,A,B,M,m,prop,actor,extra,I,L,E,W,mood,cam,shot,own,path}=ctx
 const sway=sin(1.68*t),breath=sin(2.39*t)
 const a={hood:true,headPitch:.029*breath,headYaw:.052*sway}
 const b={hood:false,headPitch:.035*sway,headYaw:-.041*breath}
 const milo={emotion:'happy',headYaw:.09*sway,headPitch:.043*breath}
 const isJob=n===11,isPay=n===12,finish=n===16
 const seated=isJob?0:isPay?E(34.18,35.74):finish?1-E(58.72,60.14):1
 const road=finish&&t>=63
 let x=-8.04+DX,z=-13.55,yaw=PI+.51,bx=-9.02+DX,bz=-13.55,byaw=PI-.51
 let mx=-3.54+DX,mz=-13.73,myaw=-2.22
 let rise=0,tense=0,brace=0,hook=0,climb=0
 let baked=false,leftover=0,water=false,borrow=0,showStone=0
 let smile=0
 const walk=(person,pace,move)=>Object.assign(person,{pose:'walk',pace,move})
 // El travesaño bajo el extremo del mostrador es el apoyo de la bota.
 if(!m.base)m.base=box(m.p,0x7b3c24,-4.688+DX,.105,-13.614,.121,.21,.74)
 m.base.visible=true
 m.apple.visible=m.delivery.visible=true
 put(m.apple,-4.53+DX,1.11,-13.49)
 put(m.delivery,-3.83+DX,1.205,-13.38)
 m.seat1.visible=m.seat2.visible=true
 m.stool.visible=isJob
 prop.root.visible=false
 if(isJob){
  const tug=W(14.13,58.85,1.36),slip=W(18.68,59.47,1.2),reach=W(29.64,33.75,.74)
  const away=W(33,41.24,.91),call=W(46.63,50.08,.76),back=W(51,52.56,.48)
  brace=W(22.58,59.48,1)
  tense=tug*(.93+.07*sin(4*t))
  hook=W(50.8,57.3,.96)
  climb=W(49.79,57.83,1.22)
  const hold=W(12.87,59.41,.85),zoom=E(1.8,3.1)
  x=-5.15+DX-.087*slip+.078*brace
  z=-14-.129*slip+.087*brace+.04*tense*sin(4*t)
  yaw=1.02+.45*hold+.75*away-.48*reach+.87*call-.55*hook
  bx=-6.34+DX+.51*W(38.26,41.31,.9)-.5*climb-.29*E(57.8,60)
  bz=-14.24+.45*climb+.29*E(57.8,60)
  byaw=.92+.38*W(38,56,.9)-.4*W(53,58)
  rise=.39*climb+.08*sin(PI*climb)
  mx-=.14*zoom;mz-=.06*zoom
  Object.assign(a,{
   emotion:mood(0,'neutral',7.74,'confused',11.39,'happy',15.17,'surprised',19.22,'worried',21.65,'determined',24,'happy',28.42,'scared',33.75,'determined',40.64,'worried',43.72,'determined',54.55,'happy'),
   headPitch:.036*breath+.41*W(1,4.16)-.39*W(7.35,10.91)-.24*hold+.74*W(19.32,24.38,.76)-.27*W(28.3,32.8)-.22*W(40.55,45)+.51*W(45,47.45),
   headYaw:.11*sway-.62*W(7.29,10.89)-.81*W(28.48,32.8)+.93*away+.9*call+.78*W(53.77,57.5),
   gazeY:.68*tense-1.37*W(19.03,24.26),gazeX:.63*(call+away)-.86*reach,
   lean:-.21*tense+.09*slip*sin(5*t)+.15*reach+.14*hook,
   rh:[-.14,.94+.264*tense+.04*back,.319-.083*tense,hold,1.02,.93],
   lh:[.068+.157*reach+.31*hook,.874+.233*tense+.262*reach-.193*hook,.31-.13*reach-.28*hook,hold,1,.87-.76*reach],
   footR:[-.094,.109+.16*sin(PI*brace),.235,brace]
  })
  if(I(18.68,20.1))Object.assign(a,{pose:'back',move:.65*W(18.68,20.1),phase:t-18.68})
  Object.assign(b,{
   emotion:mood(0,'neutral',14.3,'surprised',21.99,'worried',35.3,'confused',38.75,'determined',40.53,'pain',41.21,'worried',49.26,'determined',54.46,'happy'),
   headPitch:-.45*W(27.96,54.71,1)+.56*W(47.53,50.85,.7)+.21*W(55.14,58.23),
   headYaw:.23*sway+.7*W(33.5,37.86)-.46*W(48,51)-.3*W(54.2,56.58)
  })
  const lift=W(39.17,40.82,.38)+W(50.79,59.04,.67)
  b.rh=[-.073,1.276-.315*E(54.39,55.83),.319,lift,.52,.77*E(54.27,54.77)]
  b.lh=[.073,1.276-.315*E(54.39,55.83),.319,lift,.52,.77*E(54.27,54.77)]
  if(I(39.23,40.65))Object.assign(b,{pose:'jump',phase:t-39.23})
  if(I(49.79,51.01))walk(b,.46*climb,W(49.79,51.01))
  const knot=W(53.91,60.85,1.3)
  milo.rh=[-.16,.91+.037*sin(t*8),.37,W(.2,6.52)+W(12.2,59.41),1,.85]
  milo.lh=[.02,.95+.071*cos(6*t),.36,knot,1,.86]
  milo.emotion=mood(0,'neutral',15,'confused',29,'worried',54.52,'happy')
  milo.headPitch=.42*knot-.39*W(27.82,44.1)
  milo.lean=.16*knot
 }else if(isPay){
  const offer=E(20.24,21.67),turn=E(5.59,7.04),gone=W(4.41,18.25,2.82)
  const split=E(18.24,19.42),weigh=W(19.02,21.08,.39)*sin((t-19)*5),bite=W(3.56,6.41,.77)
  const approach=W(15.85,30.24,2.85)
  const stride=E(30.19,34.28),go=W(29.7,34.41,.67)
  const distance=3.08*stride
  x=-5.15+DX-distance-.26*approach+ .19*stride
  z=-14+.45*stride
  bx=-6.63+DX-.97*gone+.19*approach-2.39*stride
  bz=-13.95-.45*gone+.4*stride
  yaw=1.48+3.08*turn+.16*go-1.42*stride+.51*seated
  byaw=1.1-2.71*W(3.44,16.89,1.1)-2.78*go+1.53*stride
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
  if(I(29.7,34.41)){walk(a,distance,go);walk(b,distance*.78,go)}
  milo.rh=[-.141,.976,.389,W(-.54,3.3),1.3,.47]
  milo.headPitch=.21*W(0,2.53)
 }else{
  // Los objetos permanecen en la misma mano mientras cambian las miradas.
  const phone=n===13?W(4.92,9.84,.65):0
  const inspect=n===13?W(-.5,5.78,.8):0
  const sip=n===14?W(-.5,6.82,1.15):0
  const down=n===13?E(5.51,13.42):0
  baked=n<=14;leftover=1
  water=n>=14&&!finish||n===13&&t>=19.8
  borrow=n===13?E(22.16,23.82):n===15?1-E(30.9,32.78):1
  const cup=n===13?E(20.14,22.27):n===15?1-E(32,34):1
  const food=n===13?W(-1,9.7)+W(10.3,26.4):n===14?1-E(32,36):0
  const biteA=n===14?W(19,21.33,.9)+W(27.65,29.7,.84):0
  const biteB=n===13?W(1,3.7,1):n===14?W(11.29,14.27,1.16)+W(31,33):0
  a.rh=[-.18,.534+.25*inspect+.247*biteA,.346+.061*inspect,food,1.17,.47]
  b.lh=[.163,.528+.243*biteB,.363,n===13?1:n===14?1-E(32,34):0,1.2,.45]
  a.lh=[.28-.08*sip,.502+.201*sip-.24*phone,.28+.092*sip-.141*phone,Math.max(phone,cup*borrow),1.29,.47]
  b.rh=[-.43,.565,.19,cup*(1-borrow),1.28,.43]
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
   const support=W(33.22,40.76,.73)
   a.emotion=mood(0,'happy',2.31,'confused',7.1,'neutral',14.2,'worried',37.53,'shy')
   b.emotion=mood(0,'neutral',26,'worried',34.15,'happy')
   a.headYaw=.083*breath+.83*W(2.14,19.98)+.48*W(20,28.25)+.79*W(28.44,33.52)+.53*E(33.5,34.88)
   a.headPitch=.22*W(1.97,4.52)-.34*W(5.45,19.79)-.16*W(28.4,33.37)
   b.headYaw=.58*W(4,19.63)-.56*E(19.87,20.62)
   bx+=.18*support
   b.lean=.12*support
   if(t>=33)b.rh=[-.616,.51,.234,support,1.56,.32]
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
   a.rh=[-.19,.35+.076*showStone,.194,retrieve,1.69,.57]
   a.lh=[.055,.374,.251,retrieve,1.6,.36]
   a.pulse=pulse
   b.emotion=mood(0,'happy',10.14,'confused',15.71,'surprised',21.42,'neutral',37.1,'happy',42.31,'shy',46.04,'happy')
   b.headYaw=-.57+.09*sway+.91*W(45,49.45)
   b.headPitch=.44*W(23.68,35.52)
   b.lean=.21*W(23.84,34.97,.95)
   b.rh=[-.37,.65,.28,W(45.04,49.8),1.45,.09]
   if(t>=58.7){
    const go=E(59.42,60.43),fast=Math.max(0,t-60.04)
    x-=1.126*fast;bx-=1.126*fast
    z-=.64*go;bz-=.77*go
    yaw=PI+.51+1.06*go;byaw=PI-.51+2.08*go
    a.headYaw=-.37*go;b.headYaw=.38*go
    walk(a,fast*1.126,go);walk(b,fast*1.126,go)
    if(road){
     const u=t-63,turn=E(63,65),stride=Math.max(0,u-.9)
     x=-29.52-.79*turn;bx=-30.84-.57*turn
     z=-13.97-stride*1.1;bz=-14-stride*1.1-.51*E(68,74)
     yaw=byaw=-PI/2-PI/2*turn
     a.headYaw=.59*sin(u*3.86)*W(63,65.04)+.69*W(72.86,76.16)
     b.headYaw=-.61*W(72.89,74.72)
     a.pace=stride*1.1+.79*turn;b.pace=stride*1.1+.57*turn+.51*E(68,74)
    }
   }
  }
 }
 a.seated=b.seated=seated
 actor(A,'Viajero',x,z,yaw,a,.315*seated)
 extra(B,true,'Teo',bx,bz,byaw,b,.315*seated+rise)
 extra(M,!road,'Milo',mx,mz,myaw,milo)
 if(road){
  extra(m.lady,true,'-',-34.2,-28.3,2.85,{pose:'wave'})
  extra(m.herald,true,'-',-28.4,-29,-2.8,{pose:'look'})
  extra(m.elf,true,'-',-33.2,-28.8,3.02,{pose:'idle'})
  for(const [i,p] of m.porters.entries())extra(p,true,'-',-28+i*.84,-26.3+i*.71,-2.25,{pose:'idle'})
 }
 // Utilería en el espacio de los actores. Para aflojar la mano izquierda se
 // mantiene la derecha como anclaje. El cordel lateral sigue el codo izquierdo.
 const right=grip(A),left=grip(A,true),teoR=grip(B),teoL=grip(B,true)
 const fist=path(right,left,.5),caught=path(teoR,teoL,.5)
 const eye=at(A.head),te=at(B.head),mid=path(eye,te,.5)
 const pocket=at(A.spine,-.18,.16,.148)
 const move=(g,v)=>g.position.copy(v)
 if(isJob){
  put(m.stool,-6.84+DX,-.004,-13.79)
  const tilt=W(51.32,56.76,.83)
  m.flap.rotation.z=-.22*tilt
  m.flap.rotation.x=.043*sin(t*3.3)-.39*tilt
  const loop=at(m.flap,-.012,0,-.2)
  const end=path(V(-5.77+DX,1.32,-13.56),at(A.left.elbow,.019,-.025,-.031),hook)
  move(m.cord,end);line(m.loop,loop,end)
  const anchor=path(m.peg,path(fist,right,Math.max(hook,W(29.4,34))),W(13.52,58.91,.61))
  line(m.rope,m.peg,anchor)
  for(const [i,g] of m.blue.entries()){
   const start=g.position.clone()
   start.y+=.263*tense+.031*tense*sin(t*4.1+i)
   start.x-=.069*tense
   if(i===11){
    const loose=W(28.4,59.9,.29),roll=E(51.71,54.23),under=E(28.41,40.77)
    const crumb=path(start,V(-5.14+DX-.19*under,2.207+.03*sin(t*2),-13.63),E(28.41,33.92))
    crumb.lerp(V(-6.46+DX,2.36,-13.85),roll)
    const catchTime=E(53.68,54.43)
    crumb.lerp(caught,catchTime)
    crumb.lerp(start,E(57.61,59.85))
    move(g,crumb)
    m.ties[i].visible=loose<.5
   }else move(g,start)
   line(m.ties[i],anchor,g.position)
  }
 }
 if(baked){
  const share=isPay?E(21.67,22.61):1
  // El mayor trozo viaja de la mano izquierda del viajero a la de Teo.
  const portion=isPay?1:n===13?1-.32*E(1.64,2.46):.68-.29*E(12.27,13.1)-.39*E(31.41,32.28)
  const remain=n===14?1-.29*E(19.83,20.56)-.71*E(28.24,29.12):1
  const toMouth=isPay?W(3.56,6.41,.77):n===14?W(19,21.33,.9)+W(27.65,29.7,.84):0
  const lifted=path(right,at(A.head,0,-.18,.434),.79*toMouth)
  const take=isPay?E(.55,2.46):1
  move(m.bread,path(grip(M),lifted,take))
  m.bread.visible=remain>.01
  m.bread.scale.setScalar((1-.34*leftover)*remain)
  m.half.visible=leftover>.01&&portion>.01
  move(m.half,path(path(lifted,left,leftover),teoL,share))
  m.half.scale.setScalar(.81*leftover*portion)
 }
 if(water){
  m.flask.visible=true
  move(m.flask,path(teoR,left,borrow))
  m.flask.rotation.y=.108*sway
  if(n===15&&t>=32)m.flask.position.lerp(V(-9.21+DX,.48,-13.36),E(32,33.34))
 }
 if(n>=15){
  m.notice.position.y=1.84
  m.notice.visible=finish||t>.65
  m.notice.scale.y=finish?1:.07+.93*E(.65,1.74)
 }
 if(finish){
  prop.root.visible=showStone>0
  const point=at(A.spine,-.18,.16+.091*showStone,.158+.059*showStone)
  move(prop.root,point)
  prop.root.scale.setScalar(.77*showStone)
  prop.halo.scale.setScalar(.22)
  m.light.position.copy(at(A.spine,-.18,.169,.234))
  m.light.intensity=.19*showStone+.43*a.pulse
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
 if(isJob){
  const fruit=m.blue[11].position
  const group=V(-4.75+DX,1.22,-13.83)
  if(t<7.7)cam(-4.36+DX+.52*E(0,7.7),1.76,-16.87,group,44)
  else if(t<13.35)close(eye,1.37,.88,42)
  else if(t<18.75)cam(-5.09+DX+.48*E(13.35,17),1.13,-16.12,path(fist,eye,.42),49)
  else if(t<24){
   const r=E(20.79,22.81)
   cam(-4.02+DX-.06*r,1.15-.88*r,-15.94+.92*r,path(eye,V(-4.85+DX,.17,-13.83),r),42)
  }else if(t<28)close(eye,1.48,.94,42)
  else if(t<33.5)cam(-4.9+DX+.31*E(28,32),1.57,-16.28,path(fruit,fist,.41),46)
  else if(t<40.8)cam(-5.82+DX,.91,-17.84,V(-5.85+DX,1.25,-13.96),41)
  else if(t<47.1){
   const idea=path(fruit,m.cord.position,E(43.76,45.2))
   own(path(idea,V(-6.84+DX,.31,-13.79),E(45.48,46.97)),69)
  }else if(t<51.6)cam(-6.08+DX,1.59,-17.72,V(-5.74+DX,1.19,-14.01),44)
  else if(t<55.9){
   const focus=path(fruit,te,.24*E(53.41,54.87))
   cam(-5.64+DX-.87*E(51.82,54.33),1.66,-16.42,focus,41)
  }else cam(-4.73+DX,1.67,-17.46,path(mid,at(M.head),.52*E(56.36,58.72)),49)
 }else if(isPay){
  if(t<4.38)cam(-4.56+DX,1.5,-15.58,path(m.bread.position,groupHead(eye,at(M.head)),.52),43)
  else if(t<6.62)cam(-4.01+DX,1.36,-14.97,eye,42)
  else if(t<14.84){
   const focus=path(te,m.bread.position,.91*W(9.28,12.41,1.18))
   shot(eye.clone().add(V(.51,.21,-.79)),focus,52)
  }else if(t<17)pair(2.77,.12,-.13,45)
  else if(t<21.44)cam(-6+DX,1.45,-15.76,path(path(m.bread.position,m.half.position,.5),eye,.22),39)
  else if(t<30.43)pair(2.29,.06,.37-.73*E(21.44,30.42),47)
  else pair(3.24,.26,.16,47)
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
  else if(t<12.14)detail(pocket,.29,.025,-.89,41)
  else if(t<17.89)pair(2.33,.08,.01)
  else if(t<23.32)close(eye,-.36,1.49,42)
  else if(t<29.86)detail(prop.root.position,.34,.132,-.86,42)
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
