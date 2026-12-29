// La plazuela. Las acciones se resuelven en el tiempo local del plano para
// conservar las miradas, las manos y la utilería también al mover el cabezal.
import {contact} from './actor.js'
import {V,at,line,PI,sin,cos} from './market.js'

const up=V(0,1,0)
const aim=(p,x,z,yaw,w,size=1,y=0)=>[
 ...p.clone().sub(V(x,y,z)).applyAxisAngle(up,-yaw).divideScalar(size).toArray(),w
]
const chestPose=u=>({
 lean:.51+.049*sin(u*3.6),headPitch:.38,headYaw:.09*sin(u*2),
 rh:[-.18,.824,.46,1,2.29,.35],lh:[.176,.738,.399,1,2.21,.4]
})
const step=(p,pace,move)=>Object.assign(p,{pose:'walk',pace,move})
const shift=(v,x,y,z)=>v.clone().add(V(x,y,z))

// La tabla antigua y la nueva comparten el mango, tanto al levantarlo como
// al dejarlo. El giro de la hoja se hace alrededor de los dedos.
function sword(kit,D,grasp,lift,turn,raise){
 const s=kit.sword
 s.visible=true
 s.position.set(-30.255,.879,-31.669).lerp(at(D.right.grasp),grasp)
 const edge=V(.955,-.215,.194).lerp(V(-.16,.94,.39),lift)
 edge.x-=.27*turn+.36*raise
 edge.y-=.24*raise
 edge.z+=.16*raise
 edge.applyAxisAngle(up,PI+turn*(PI-.41))
 s.quaternion.setFromUnitVectors(up,edge.normalize())
}

export function greeting(ctx){
 const {n,t,A,B,D,actor,extra,kit,theatre,E,W,mood,cam,shot,own,path,sp}=ctx
 const {chair,lid}=theatre
 const a={},b={}
 let d={},x=-30.18,z=-29.09,yaw=-2.91,bx=-31.49,bz=-29.27,byaw=-3.58
 let dx=-30.58,dz=-30.99,dyaw=PI,height=.4
 let grasp=0,lift=0,turn=0,raise=0,spell=0
 const glance=.032*sin(2.18*t),beat=.041*cos(2.82*t)
 lid.rotation.x=-1.72

 if(n===17){
  // Distancia, cadencia y encuadre prolongan el paso del segundo 78 de la 16.
  const last=1-E(0,.38),coast=t<.38?t*(1-t/.76):.19
  const open=E(.36,1.59),look=E(.18,2.04),point=W(5.13,7.86,.56)
  x=-30.31+.13*open;z=-29.48-1.1*coast+.599*open
  bx=-31.41-.08*open;bz=-30.02-1.1*coast+.959*open
  yaw=-PI+(PI-2.91)*open;byaw=-PI+(PI-3.58)*open
  step(a,16.3+1.1*coast+.61*open,last+W(.36,1.71,.31))
  step(b,16.59+1.1*coast+.96*open,last+W(.36,1.71,.31))
  if(t>.36){a.pose='back';b.pose='back'}
  a.emotion=mood(0,'worried',1.68,'curious',3.73,'surprised')
  b.emotion='happy'
  a.headPitch=.055*sin(2.39*(t+78))-.28*look+.13*point
  b.headPitch=.035*sin(1.68*(t+78))-.19*look
  a.headYaw=.42*W(4.72,6.31,.53)-.14*look
  b.headYaw=-.64*W(2.91,5.4,.74)+.08*look
  a.gazeY=.51*look;b.gazeY=.32*look
  b.rh=[-.18,1.145,.355,point,1.34,.2,-1.05]
  b.aimR=aim(V(dx,1.58,dz),bx,bz,byaw,point,.97)
  d=chestPose(t)
  d.rh[0]+=.16*sin(t*2)*W(.1,7.94,.71)
  d.rh[1]-=.16*W(1.04,3.92,.82)
  d.lh[2]+=.08*W(4.08,6.59,.64)
 }else if(n===18){
  const grab=E(.49,1.63),rise=E(1.79,3.61),returning=E(40.47,42.02)
  const search=grab-rise+E(41.82,42.69)
  const hear=E(4.31,4.94),recognize=E(5.57,6.84),bow=W(8.68,10.12,.65)
  const shrug=W(12.51,14.87,.59),curious=W(22.75,29.97,.89)
  const ears=W(29.45,32.23,.57),joke=W(32.67,35.69,.61),laugh=W(35.54,37.75,.55)
  const back=E(41.15,42.64)
  grasp=E(1.44,1.67)-E(42.65,42.93)
  lift=E(1.79,3.59)-E(41.79,42.72)
  turn=E(5.05,6.74)-returning
  raise=W(7.02,10.77,.54)+.51*shrug
  const visit=E(15.75,19.1)-E(39.71,41.2)
  dyaw=PI+(PI-.41)*turn+.53*visit
  dz+=.31*visit
  d=chestPose(8+t)
  d.lean=d.lean*(1-rise+back)+.36*bow+.27*curious+.073*joke
  d.emotion=mood(0,'determined',4.27,'curious',6.24,'happy',12.36,'playful',20.52,'curious',29.97,'playful',34.3,'happy',39.69,'neutral')
  d.headPitch=.38*(1-rise+back)+.18*turn-.24*bow-.12*curious-.12*hear*(1-turn)+.064*sin(6*t)*(shrug+joke)
  d.headYaw=.97*(hear-recognize)-.37*W(11.79,14.93)+.085*visit+.24*ears-.84*W(39.98,42.16,.8)
  d.headRoll=-.13*curious+.092*joke-.07*shrug
  d.turnLag=-.91*W(4.45,7.49,1.18)+.18*W(7.41,8,.28)+.87*W(40.71,42.93,.91)
  d.gazeY=-.46*turn+.67*ears
  d.gazeX=.58*(hear-recognize)+.46*ears-.45*W(39.84,41.42)
  d.earFlick=W(32.12,32.65,.21)+.52*W(32.61,32.96,.14)
  d.browLift=.79*curious+.42*shrug+.26*ears
  d.weight=.049*shrug-.033*bow-.042*visit
  d.rh=[-.18-.15*search-.21*lift-.13*raise,.824-.234*search+.211*rise-.215*back+.103*raise,
   .46+.15*search-.21*lift,1,2.29-1.15*lift,.33+.63*grasp,-1.18*lift]
  const waist=W(18.03,30.08,.83)
  d.lh=[.176+.11*waist+.19*shrug+.139*joke,.738+.53*shrug+.49*joke-.037*waist,.399-.294*waist,
   1-rise+back+shrug+joke+waist,2.21-.66*shrug-.71*joke,.4-.26*(shrug+joke)]
  d.pinchL=.41*joke
  const wow=W(15.52,23.57,1.07),flinch=W(26.62,30.21,.41),shame=W(35.91,42.7,.78)
  const sigh=W(10.1,12.21,.8)
  a.emotion=mood(0,'surprised',14.91,'curious',20.24,'surprised',27.08,'shy',30.1,'worried',34.34,'shy')
  a.headYaw=-.16+.175*W(18.24,19.83)+.21*ears+.47*W(36.5,38.43,.75)+beat
  a.headPitch=-.18-.117*wow+.214*W(21.13,24.66,.83)-.133*flinch+.51*shame
  a.gazeX=.89*ears+.76*W(17.34,19.43)-.62*shame
  a.gazeY=.44+.38*wow+.39*ears-1.19*shame
  a.eyesOpen=1+.17*wow;a.blink=W(26.9,27.15,.105)||undefined
  a.lean=.092*wow-.12*flinch+.17*shame
  a.rh=[-.266-.161*shame,1.13+.136*shame,.321-.412*shame,flinch+shame,.22+.75*shame,.11+.41*shame,-2.82+1.18*shame]
  a.lh=[.296,1.059,.345,flinch,.23,.14,2.79]
  b.emotion=mood(0,'happy',9.96,'tired',12.39,'confused',15.63,'happy',23.8,'curious',31.67,'happy')
  b.headYaw=-.14-.77*W(16.17,18.44,.72)-.86*W(25.56,30.71,.68)-.72*laugh+glance
  b.headPitch=-.18+.49*sigh+.069*sin(t*14)*laugh
  b.lean=.11*sigh+.167*laugh+.041*sin(t*14)*laugh
  b.blink=.83*sigh||undefined
  b.rh=[-.073,.862,.28,sigh+W(35.58,37.89),1,.53]
  b.mouth=.63*laugh
 }else{
  const toSide=E(.19,1.24),close=E(1.32,2.09),stairs=E(2.07,3.67)
  const descend=E(3.53,5.07),around=E(5.02,6.12),arrive=E(5.85,7.43)
  // Los cuatro apoyos de la escalera tienen las alturas de las tablas reales.
  height=.4-.1*(E(3.78,4.04)+E(4.04,4.29)+E(4.29,4.57)+E(4.57,4.85))
  dx+=.27*toSide+1.06*stairs-.58*around-1.02*arrive
  dz+=.085*toSide+.696*stairs+1.246*descend-.728*around-.219*arrive
  x+=.054*descend-.174*arrive
  z+=.336*descend+.116*W(4.55,6.85,.70)-.058*arrive-.208*E(58.39,60.04)
  bx+=.09*arrive;bz+=.23*stairs
  const alarm=E(42.64,43.24)-E(47.4,49.1)
  z+=.232*alarm
  const toward=E(6.62,8.32),friend=W(9.19,13.65,.83)
  const suggest=W(18.95,22.29,.81),remind=W(21.87,25.76,.67),magic=W(26.42,28.08,.41)
  const wait=W(14.76,19.51,.71),turnChair=W(32.71,52.32,1.12)
  const circle=W(35.69,38.43,.55),cast=W(35.62,51.75,.72)
  const laugh=W(45.39,46.42,.36),explain=W(51.86,59.67,.75),realize=E(59.68,61.31)
  const lookChair=W(35.51,55.49,1.14)+W(57.41,60.57,.83)
  spell=W(36.63,51.74,.55)
  dyaw=PI-.17*toSide-(PI-.17)*stairs-2.39*E(4.63,5.7)+1.83*arrive
   +.96*W(8.76,15.82,.92)-1.62*turnChair+.69*W(33.82,35.6,.59)+.52*W(45.31,48.41,.58)+(4.1-PI)*E(51.18,53.24)
  yaw+=.49*toward+.57*friend-.47*W(30.31,31.96)-.54*lookChair
  byaw-=.123*toward+.64*friend-.39*lookChair
  lid.rotation.x=-1.72*(1-close)
  const reach=W(1,2.36,.32)
  const corner=V(-30.49,1.67-.369*close,-31.31+.129*close)
  const grab=aim(corner,dx,dz,dyaw,reach,1,height)
  const first=W(5.98,8.89,.62)
  const eyebrow=W(14.83,18.29,.63)+.81*magic+.64*W(33.58,35.5)
  const toss=W(38.47,42.02,.5)+W(48.27,50.73,.41)
  const flourish=W(55.41,59.46,.79)
  const hands=W(0,2.54,.33)
  d.emotion=mood(0,'neutral',3.79,'happy',7.95,'curious',14.99,'playful',21.58,'curious',29.73,'confused',
   33.95,'playful',36.16,'determined',39.87,'playful',45.43,'happy',46.85,'playful',51.48,'happy',57.39,'curious')
  d.headPitch=.38*(1-toSide)+.28*stairs*(1-arrive)+.026*turnChair-.21*cast-.14*wait+.15*laugh+beat
  d.headYaw=-.34*toSide*(1-stairs)+.58*arrive-.54*toward-.47*friend+.78*W(31.27,32.55)
    -.75*W(32.67,34.06)+.55*W(34.09,35.79)-.27*cast+.89*W(44.53,47.91,.71)+1.16*W(25.77,30.81,.61)+glance
  d.browLift=eyebrow
  d.lean=.51*(1-toSide)-.17*reach+.102*wait+.19*magic+.122*laugh+.045*sin(16*t)*laugh+.09*flourish
  d.turnLag=.71*W(2.09,3.82,.74)+.76*W(4.69,6.07,.39)-.51*W(6.28,7.62,.58)+.42*W(32.72,34.21,.49)
  d.weight=-.045*wait+.041*magic+.047*flourish
  d.gazeX=-.59*W(31.04,31.81)+.58*W(31.84,32.52)-.81*turnChair+.81*W(44.53,47.91,.71)
  d.gazeY=.29*reach-.51*stairs*(1-arrive)-.57*cast
  d.charm=W(36.08,51.46,.59)*(.81+.19*sin(t*14))
  d.mouth=.42*laugh
  step(d,.28*toSide+1.27*stairs+1.246*descend+.96*around+1.04*arrive,W(.14,1.31)+W(2,7.61,.51))
  const arc=(t-35.68)*5.29
  const gesture=V(-.31+.106*circle*cos(arc),1.125+.092*circle*sin(arc)+.045*toss,.32)
  d.rh=[-.296,.715,.075,wait,2.33,.4,-1.33]
  d.lh=[.286,.701,.075,wait,2.33,.4,1.33]
  if(t<2.57){
   d.rh=[-.29,.641,.075,hands,2.28,.32,-.81]
   d.lh=[grab[0],grab[1],grab[2],reach,1.68,.5,2.19]
  }else if(first>0)d.lh=[.369,1.044,.278,first,1.37,.12]
  else if(magic>0)d.rh=[-.067,.955,.336,magic,.78,.31]
  else if(cast>0){
   d.rh=[...gesture.toArray(),cast,.97,.32,-1.33]
   d.aimR=aim(V(-33.21,1.19,-31.1),dx,dz,dyaw,cast,1,height)
   d.pointR=cast
   d.lh=[.082,.998,.329,W(46.02,47.92,.39),1.19,.48]
  }else if(explain>0){
   d.rh=[-.276-.135*flourish,.961+.068*sin(t*4.1),.335-.119*flourish,explain,1.44,.17]
   d.lh=[.24+.097*flourish,.929+.065*cos(t*3),.301,explain,1.19,.21]
  }
  a.emotion=mood(0,'shy',5.49,'happy',9.98,'confused',14.96,'shy',22.92,'worried',27.34,'neutral',
   31.33,'curious',36.73,'surprised',42.62,'scared',45.79,'confused',49.52,'surprised',52.83,'curious',59.89,'determined')
  a.headYaw=-.16+.72*W(2.76,6.1,.71)+.15*friend+.18*suggest+.51*lookChair+glance
  a.headPitch=-.27+.27*arrive+.21*W(15.37,19.67,.8)+.134*alarm+.087*lookChair+.62*realize+beat
  a.gazeX=-.43*W(2.76,6.1,.71)+.53*lookChair-.44*realize
  a.gazeY=.15*cast-.94*realize
  a.eyesOpen=1+.22*alarm
  a.lean=.063*suggest+.092*circle-.219*alarm+.068*realize
  a.rh=[-.084,.942,.29,suggest,1.29,.23]
  if(alarm>0){
   a.rh=[-.312,1.16,.273,alarm,.48,.1,-2.57]
   a.lh=[.303,1.08,.281,alarm,.66,.09,2.67]
  }else if(t>27)a.lh=[.298,.992,.315,W(28.58,31.76,.62),1.34,.19]
  a.weight=-.052*alarm
  if(t<7.7)step(a,.346*descend+.181*arrive,W(3.92,7.55,.48))
  if(t>42.54&&t<43.42)Object.assign(a,{pose:'back',pace:.232*alarm,move:W(42.54,43.42,.24)})
  if(t>58.34)step(a,.208*E(58.39,60.04),W(58.34,60.14,.48))
  b.emotion=mood(0,'happy',8.99,'neutral',10.07,'confused',14.57,'shy',20.47,'determined',26.37,'neutral',36,'happy')
  b.headYaw=.13-.57*friend-.32*W(19.59,21.98)+.67*lookChair+beat
  b.headPitch=-.22+.24*arrive+.11*friend+.13*remind+.15*lookChair+.062*sin(14*t)*laugh+glance
  b.lean=.078*remind+.12*laugh
  b.lh=[.266,1.019,.29,remind,1.29,.21]
  b.rh=[-.258,.946,.286,W(11.04,14.73,.5)+W(20.51,22.39,.47),1.23,.13]
  if(t<7.62)step(b,.23*stairs+.09*arrive,W(2.18,3.81,.5)+W(5.91,7.31,.4))
 }

 actor(A,'Viajero',x,z,yaw,a)
 extra(B,true,'Teo',bx,bz,byaw,b)
 extra(D,true,'Lira',dx,dz,dyaw,d,height)
 D.shadow.position.y=height+.014
 if(n!==19||t<2.09)sword(kit,D,grasp,lift,turn,raise)
 if(n===19){
  // Tirador textil del centro. Lira cierra la tapa sin pisar los cajones laterales.
  const draw=E(1.32,2.09)
  contact(D,D.left,V(-30.49,1.67-.369*draw,-31.31+.129*draw),W(1,2.36,.32),1.54)
  const tie=at(lid,.064,.136,.596)
  theatre.pull.visible=t<2.39
  line(theatre.pull,tie,path(tie,at(D.left.grasp),W(.3,2.39,.29)))
  const fatigue=W(37.84,51.46,.42)
  const complaint=W(38.52,42.69,.36)+W(48.48,50.93,.39)
  const tilt=fatigue*(.047*sin(5*t)+.034)+complaint*.075*sin(10.32*t)
  chair.rotation.set(.069*fatigue*sin(5*t),.17*fatigue,tilt)
  chair.position.y=.4+.266*Math.abs(sin(tilt))+.22*Math.abs(sin(chair.rotation.x))
  if(spell>0){
   const finger=at(D.right.indexTip)
   const back=at(chair,0,.872,-.18)
   kit.wave(finger,back,E(36.64,38.59),spell*(1-.42*W(38.65,51.37,.73)))
  }
 }

 const eye=at(A.head),te=at(B.head),mid=path(eye,te,.5),face=at(D.head)
 const close=(p,dx,dy,dz,angle=42)=>shot(shift(p,dx,dy,dz),shift(p,0,-.048,0),angle)
 const group=path(mid,face,.49)
 if(n===17){
  if(t<4.84){
   const u=E(0,4.84)
   shot(shift(mid,.25-.24*u,.29+1.06*u,3.7-1.68*u),shift(mid,-.21*u,-.18+.16*u,-1.2-.47*u),45+9*u)
  }else cam(-30.92,1.96,-28.36,path(te,face,.50),55)
 }else if(n===18){
  if(t<4.02){
   const u=E(0,4.02)
   cam(-31.69-.49*u,1.571+.54*u,-29.58-.29*u,path(face,kit.sword.position,.47-.14*u),48)
  }else if(t<7.07){
   const u=E(4.02,7.07)
   cam(-32.08+1.04*u,1.846+.092*u,-29.97+.317*u,shift(face,0,-.125,0),44)
  }else if(t<10.08)close(face,-.58+.41*E(7.07,10.08),.11,1.86,46)
  else if(t<12.18)cam(-31.65,1.62,-30.72,path(te,eye,.19),42)
  else if(t<15.72)close(face,-.64,-.038,1.56,43)
  else if(t<18.08)close(eye,.69,.05,-1.53)
  else if(t<23.22){
   const ear=at(D.earRight,-.285,.16,.02),hair=at(D.head,-.284,.159,.13)
   const pendant=D.pendant?at(D.pendant):at(D.spine,0,.34,.215)
   const focus=path(path(path(ear,hair,E(18.79,19.67)),face,E(19.71,20.65)),pendant,E(21.29,22.75))
   own(focus,26+5*W(19.89,22.27,.82))
  }else if(t<26.78){
   const target=path(at(D.spine,0,.37,.209),at(D.head,0,.024,.29),E(24.53,24.96))
   own(target,32+9*E(24.52,25.06))
  }else if(t<30.03)close(eye,.52,.057,-1.43,43)
  else if(t<35.64){
   const u=W(31.52,33.82,.86)
   cam( -30.94-.18*u,1.917,-29.34-.26*u,at(D.head,-.24*u,-.018,.09),43-7*u)
  }else if(t<40.64)cam(-30.87,1.47,-30.04,path(te,eye,.27+.46*E(36.1,37.77)),62)
  else cam(-32.11,2.08,-29.17,path(face,kit.sword.position,.38),46)
 }else{
  const chairBack=at(chair,0,.785,-.106)
  if(t<6.32){
   const u=E(1.02,6.31)
   cam(-28.56+1.59*u,2.56+.12*u,-29.10-.70*u,path(shift(face,0,-.51,0),mid,.12*u),50+7*u)
  }else if(t<8.79)cam(-30.86,1.55,-28.97,shift(face,0,-.09,0),57)
  else if(t<15.1)cam(-30.67,1.48,-29.39,shift(te,0,-.066,0),69)
  else if(t<18.86)cam(-30.84,1.52,-28.84,shift(face,0,-.22,0),60)
  else if(t<22.17)cam(-30.86,1.46,-29.41,shift(path(eye,te,.06+.88*E(20.49,21.49)),0,-.025,0),82)
  else if(t<28.22)cam(-28.27,1.90,-30.03+.58*E(22.17,28.22),shift(group,0,-.176,0),40)
  else if(t<32.18)cam(-29.58,1.44,-30.43,path(eye,te,.117),42)
  else if(t<35.54)cam(-32.13,1.56,-30.43,shift(face,0,-.08,0),46)
  else if(t<38.45){
   const u=E(36.62,38.44),finger=at(D.right.indexTip)
   const focus=path(path(face,finger,.61),chairBack,.77*u)
   cam(-31.83+.37*u,1.65+.38*u,-31.42-.51*u,focus,43+14*u)
  }else if(t<42.57)cam(-32.68-.19*E(38.45,42.57),1.113,-29.24,shift(chairBack,0,-.14,0),45)
  else if(t<45.49)cam(-29.24,1.44,-30.51,path(eye,te,.15),47)
  else if(t<48.17)close(face,-1.36,.08,-.31,43)
  else if(t<51.06)cam(-32.84,1.09,-29.51,shift(chairBack,0,-.176,0),46)
  else if(t<59.67)cam(-30.86,1.49,-28.86-.22*E(51.06,59.67),shift(face,0,-.157,0),64)
  else cam(-30.11,1.534-.52*E(60.36,62.73),-30.42+.18*E(60.36,62.73),path(eye,at(A.pocket,0,0,.044),E(60.36,62.73)),38)
 }
}
