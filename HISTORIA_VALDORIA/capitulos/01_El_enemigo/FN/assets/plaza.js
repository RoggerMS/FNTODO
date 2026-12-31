// Escenas 05–10. En el mercado la línea de la calzada está en z=-17.2.
// Las coordenadas de las manos se resuelven después de colocar los cuerpos.
import * as T from 'three'
import {fitGrip,holdAt,patShoulder} from './actor.js'
import {pin,DX,V,put,line,at,grip,PI,sin,cos} from './market.js'

export function plaza(ctx){
 const {t,n,A,B,M,m,tower,prop,actor,extra,I,L,E,W,mood,cam,shot,own,path}=ctx
 prop.root.visible=false
 const look=.048*sin(t*1.73), nod=.033*cos(t*2.3)
 const a={hood:true,headPitch:nod,headYaw:look},b={headPitch:-nod,headYaw:-look},c={headYaw:.15*sin(.85*t),headPitch:nod}
 const laugh=n===7?W(55.05,57.99,.51):0
 let x=-5.51+DX,z=-14.16,yaw=1.02,bx=-6.55+DX,bz=-14.28,byaw=1.36,mx=-3.19+DX,mz=-13.14,myaw=-2.22
 const step=(r,pace,move,pose='walk')=>{if(move>0)Object.assign(r,{pose,pace,move})}
 const show=(g,p)=>{g.visible=true;g.position.copy(p);return g}
 const pocket=(w,l,s=.76)=>[l?.194:-.18,s+.025*sin(6*t),.16,w,2.52,.61]
 // No se reutiliza un objeto con la pose residual del plano anterior.
 m.puddle.visible=true
 m.apple.visible=true
 put(m.apple,-4.53+DX,1.11,-13.49)
 m.man.root.scale.setScalar(1)
 m.mud.scale.setScalar(1)
 m.mud.visible=m.drip.visible=m.mudHand.visible=m.towel.visible=false
 if(n===5){
  const pull=E(2.62,3.38),touch=W(2.13,6.25,.42),wipe=W(20,21.21,.42)
  const inspect=W(21.06,24.34,.48),check=W(13.26,16.08,.64),leaving=E(51.2,52.3)
  const dist=2.4*L(52,55)
  m.cart.visible=t<9
  put(m.cart,-8.54+3.2*t,0,-17.2)
  x=-dist-.056*W(2.47,5.94,.43)
  z=-15.53-.15*E(.1,1.36)+1.28*pull
  bx=-1.06+.21*W(1.05,6.75,.98)-dist
  bz=-15.12-.45*E(1.51,2.54)+1.31*pull
  yaw=PI+.56*W(1.14,2.68,.49)+.51*E(6.23,8)-.98*W(8.42,11.73,.74)+1.06*leaving
  byaw=1.93-.24*W(1.83,6.23)+.45*E(6,8)+2.33*leaving
  a.emotion=mood(0,'confused',1.75,'scared',3.76,'surprised',6.1,'worried',15,'neutral',17.4,'confused',21.86,'happy',25.46,'shy',29.9,'worried',34.2,'shy',42,'suspicious',44,'neutral',49,'happy')
  b.emotion=mood(0,'worried',2,'determined',3.38,'pain',5,'worried',17.9,'confused',20,'surprised',22.53,'happy',28,'neutral',36,'happy')
  a.headYaw=look+.64*W(1.21,2.51)-.78*W(8.44,11.73)+.69*W(11.75,39.1,.48)
    +1.01*W(39,41.33)-1.03*W(41.32,42.72)+1.02*W(42.71,51.88)+.47*W(53,56)
  a.headPitch=nod+.74*check+.42*W(21.4,23)+.31*W(24,26)+.71*W(29.44,34.45)
    +.22*sin(6*(t-50.18))*W(50.16,51.48)
  a.gazeX=.7*W(1,2.23)+.75*W(16.38,19.9)-.86*W(41,42.43)+.85*W(42.43,43.88)
  a.gazeY=-.86*check-.83*W(29.3,34.5)
  a.lean=-.23*W(2.44,4.14)+.17*check+.18*W(29.6,34.29)+.053*sin(13*t)*W(23.71,25.53)
  a.lh=[.41,.86,-.044,touch]
  // Retira la muñeca antes de levantar el puño, fuera del cubo de la rueda.
  a.rh=[-.23,.83,.25-.17*W(2.28,3.1,.32),W(2.56,5.62)]
  if(t>12){
   const empty=W(33.59,36.82,.48)
   a.rh=t<29?palm(-1,check+W(17.75,20.05)+W(23.39,26),.93+.29*W(23.39,26)):pocket(W(29.8,32),false)
   a.lh=t<29?palm(1,W(14.12,16.16)):pocket(W(31.93,33.67),true)
   if(t>33.6){a.rh=palm(-1,empty);a.lh=palm(1,empty)}
  }
  b.headYaw=look+.66*W(1.15,3.23)-.64*W(5,20)-.31*W(25,38)+.85*W(38.11,41.22)-.67*W(42,51.6)
  b.headPitch=nod+.39*inspect+.48*check
  b.lean=.29*W(1.56,2.74)-.25*W(2.66,4)-.11*W(20,21.2)
  if(t>=20)b.rh=[-.18+.17*wipe,.88+.36*wipe,.353,wipe+inspect,1.12,.42]
  b.lh=[.32,1.04,.325,W(38,41.42),1.46,.1]
  if(I(2.5,3.73)){a.pose='back';a.phase=1.6*pull;a.move=W(2.5,3.73,.18)}
  for(const r of [a,b])step(r,dist,E(52,52.3))
  m.mud.visible=t>=3.46;m.mud.scale.setScalar(1-.81*E(20.25,20.98))
  m.mudHand.visible=t>20.4
  m.drip.visible=I(3.53,20.5);m.drip.position.y=-.052-.13*E(16.84,20.2)
  m.drops.forEach((g,i)=>{
   const start=3.06+.013*(i%7),u=L(start,start+.47+.009*(i%5))
   g.visible=u>0&&u<1
   put(g,-.84*u+.33*sin(43*i)*u,.085+1.43*u+1.92*u*(1-u)+.27*sin(i*32)*u,-16.19+1.74*u)
  })
 }
 if(n===6){
  // Pasan primero frente al puesto del tendero gruñón (pociones y animales),
  // se detienen en el mismo punto por las liebres y luego llegan al costado libre de Milo sin chocar con el poste.
  const walk1=3.55*L(0,6.56),walk2=2.85*L(18.74,22.8),arrive=E(22.8,28.4)
  x=-2.4-walk1-walk2-1.05*arrive;z=-14.4-1.35*arrive
  bx=-3.46-walk1-walk2-1.1*arrive;bz=-14.26-.3*arrive
  yaw=-PI/2+.41*W(.7,5.2)-1.35*W(6.32,18.76,1.27)+1.29*E(26.2,28.8)
  byaw=-PI/2-2.86*W(3.42,19.28,2.16)+2.29*E(26.0,28.6)+.24*E(42.6,44.6)
  a.emotion=mood(0,'happy',7.45,'confused',9.1,'surprised',18.24,'shy',22.41,'suspicious',29.2,'confused',35.2,'neutral',41,'happy')
  b.emotion=mood(0,'neutral',3.22,'happy',9,'confused',19.28,'happy',28.5,'shy',42,'happy')
  c.emotion=mood(0,'neutral',29,'happy',35.5,'confused',40.7,'happy')
  a.headYaw=look+.52*sin(t*2)*W(.27,4.22,1)+.82*W(4.31,6.36)-.98*W(7.02,12.4,2.4)-.94*W(12.45,16.96,1.53)+.96*W(17.39,18.8)
    +.55*sin(t*1.5)*W(22.56,28.8)-.32*W(34.8,40.6,.7)+.22*W(40.8,46.2,.7)-.28*W(46.2,49,.6)
  a.headPitch=nod-.47*W(7.7,12,.46)+.12*W(12.4,17)+.21*W(18.4,19.66)-.12*W(29.4,34.6,.8)
  a.eyesOpen=1+.15*W(9.04,16.44)
  b.headYaw=look+.59*W(10,16.45)+.56*W(21,25)+.22*W(26,29)-.08*W(35,45)
  b.lh=palm(1,W(16.8,18.54),1.11)
  // Teo señala su mejilla manchada de barro al pedir agua o un trapo.
  const askMud=W(35.1,40.3,.55)
  if(askMud>0)b.lh=[.23,1.18+.03*sin(t*5),.34,askMud,1.22,.24]
  const walk=W(-.45,6.64,.39)+W(18.61,28.5,.48)
  step(a,walk1+walk2+1.71*arrive,walk);step(b,walk1+walk2+1.14*arrive,walk)
  for(const [j,v] of [m.mom,m.kid].entries()){
   const u=Math.min(t,19)
   extra(v,t<19,'-',-12.55+.96*u-1.16*j,-15.52-.21*j,1.57,{pose:'walk',pace:.96*u,emotion:'happy',headYaw:.44*W(8,15)})
   v.ears.forEach((ear,i)=>{
    const side=i?1:-1
    ear.rotation.z=-.25*side+(j?-side*.76*W(12.82,15,.57):i?-.92*W(8.43,11,1):0)+.074*sin(4*t)
   })
  }
  // Milo gira hacia la cubeta, moja y escurre el trapo sobre el agua, rodea su mesa y lo entrega a Teo.
  const dip=W(40.5,43.0,.45),handover=E(42.8,44.6),offer=W(43.8,46.2,.45)
  mx=mx+.18*dip-.13*handover+.14*sin(PI*handover)
  mz=mz-.12*dip-.84*handover
  myaw=-2.22-.24*E(29.2,31.5)-1.68*dip+.3*handover
  step(c,.88*handover,W(42.8,44.6,.42))
  c.lean=.18*dip+.06*offer
  c.headPitch=nod+.36*dip+.12*offer
  if(dip>0){
   const sq=.045*sin(t*14)*W(41.2,42.8,.3)
   c.rh=[-.1+sq,.8+.11*E(41.1,42.2),.42,dip,1.45,.76]
   c.lh=[.1-sq,.79+.11*E(41.1,42.2),.4,dip,1.42,.74]
  }
  if(offer>0)c.rh=[-.06,.98,.45,offer,1.36,.32]
  const receive=W(44.1,45.45,.32),wipe=E(45.3,46.15)
  if(t>=44.0){
   const rub=.055*sin(6.2*t)*wipe
   b.rh=[-.06+.19*wipe+rub,.97+.28*wipe+.025*cos(6.2*t)*wipe,.44-.09*wipe,Math.max(receive,wipe),1.32-.14*wipe,.34+.24*wipe]
  }
  b.headPitch=nod+.14*askMud+.18*W(44.4,48.8,.5)
  m.mud.visible=true;m.mud.scale.setScalar(1-.84*E(45.8,48.9))
  m.mudHand.visible=t<46.2
 }
 if(n===7){
  // El aro queda sujeto al poste mientras Milo hace la demostración.
  ctx.solar.canopy(0,0,undefined,V(-11.55,1.54,-14.21))
  const imitate=W(34.4,45.99,.85),reveal=E(45.4,47.3)
  const steer=.27*(E(47,48.1)-2*E(48.45,49.8)+E(50.3,51.45))
  a.emotion=mood(0,'surprised',27,'confused',33,'happy',36,'determined',42,'surprised',43.4,'happy',46.5,'confused',52.9,'shy',56.4,'sad')
  a.rh=[-.16,1.05+.18*W(39.4,45.95),.36,imitate,1.4,.09+.61*W(39.36,40.94)]
  a.lh=[.27,1.08,.28,W(42.8,46.17),1.4,.08]
  a.headPitch=nod+.32*W(34.4,40.9)-.22*W(41.7,45.8)+.43*W(46,47.4)+.32*E(55,57)
  a.headYaw=look-.4*W(34.4,37.6)+.32*W(49.8,56)+steer
  a.lean=-.108*W(43.8,45.94)+.09*E(55,57)
  b.emotion=mood(0,'neutral',46,'happy')
  b.headYaw=look+.47*W(45,52)
  const turn=E(54.38,55.46)
  yaw+=1.46*turn;byaw+=.7*turn
  bx+=.215*laugh;bz-=.078*laugh
  b.headYaw-=.38*turn
  b.lean=.052*sin(t*12)*laugh
  b.eyesOpen=1-.91*W(55.49,56.99,.38)
  if(laugh)b.mouth=.54+(.22+.21*sin(t*12))*laugh
  b.stretchR=.14*laugh
  a.headPitch+=.094*W(55.62,56.12,.24)+.08*W(56.32,56.82,.24)
  c.emotion=mood(0,'neutral',37,'suspicious',52,'happy')
  c.rh=[-.114-.66*steer,1.04+.047*cos(t*4)+.13*reveal,.35,W(22,26.82)+W(40.08,56.89),1.25,.37]
  c.pointR=reveal
  c.headPitch=.28*W(22.73,25.74)
  c.headYaw+=steer
 }
 if(n===8||n===9){
  const pos=n===9?1:E(.51,2.6),sidestep=n===9?1:E(16.29,17.95)
  const stop=n===9?W(5.34,8.28,.72):0
  x-=.41*pos+.59*sidestep;z-=.47*pos+.12*sidestep+.4*stop
  bx-=.43*pos+.53*sidestep-.13*stop;bz-=.39*pos+.06*sidestep+.35*stop
  yaw=-.05-2.36*pos-.48*sidestep;byaw=-.05-2.44*pos-.18*sidestep
  if(n===8){
   yaw+=1.07*(1-pos)+1.14*W(26,42.36,1.11)
   byaw+=1.41*(1-pos)-1.65*W(23.24,41.63,1.22)
   a.emotion=mood(0,'confused',3.36,'surprised',7.18,'confused',14.57,'suspicious',22.43,'confused',26.84,'neutral',32.24,'surprised',35.4,'worried',39.54,'confused',42.72,'surprised')
   b.emotion=mood(0,'happy',20,'neutral',33,'confused')
   a.eyesOpen=1-.49*W(15.86,22.41,.72)
   a.headPitch=nod+.37*W(4.14,11,1.48)-.52*W(13.58,25.64,1.37)-.56*E(42,43.47)
   a.headYaw=look-.26*W(11,21)+.35*W(26.49,39.11)+.96*W(39.47,42.42)
   b.headPitch=nod-.35*W(12.7,24.19)
   b.headYaw=look+.48*W(26.18,40.03)
   step(a,.62*pos+.61*sidestep,W(.51,2.6)+W(16.29,17.95))
   step(b,.58*pos+.53*sidestep,W(.51,2.6)+W(16.29,17.95))
   c.lh=[.362,1.24,.18,W(39.48,42.74),.42,.18]
   // Portal en ángulo de 3/4 con plano de recorte real: el hombre y luego su brazo/sombrero
   // atraviesan el umbral del portal a escala completa sin encogerse jamás.
   const pYaw=-.92,nx=sin(pYaw),nz=cos(pYaw),normal=V(nx,0,nz)
   const lowMode=t>6
   const pCenter=V(-10.35,lowMode?.52:1.12,-17.35)
   const open1=W(1.4,5.68,.72),open2=W(6.28,10.44,.55)
   const port=lowMode?.54*open2:open1
   m.portal.visible=port>0
   m.portal.position.copy(pCenter)
   m.portal.rotation.set(0,pYaw,0)
   m.portal.scale.setScalar(Math.max(.001,port))
   m.vortex.rotation.z=-t*2.4
   m.stars.rotation.z=t*2.9
   m.portalPlane.setFromNormalAndCoplanarPoint(normal,pCenter)
   const walkIn=L(.2,5.18)
   const dist=2.85-3.65*walkIn
   const walkYaw=Math.atan2(-nx,-nz)
   const manPos=pCenter.clone().addScaledVector(normal,dist)
   const manShow=t<5.22
   extra(m.man,manShow,'-',manPos.x,manPos.z,walkYaw,{pose:'walk',pace:3.65*walkIn})
   m.man.root.scale.setScalar(1)
   m.man.setClipPlane(open1>0?m.portalPlane:null)
   if(dist<.32)m.man.shadow.visible=false
   // Sombrero apoyado sobre la cabeza real hasta tocar el borde del portal, luego cae y es recogido.
   const landPos=pCenter.clone().addScaledVector(normal,.78);landPos.y=.033+.03*E(7.74,8.19)
   const reach=W(6.72,10.12,1.15)
   const pullBack=E(8.42,10.02)
   const capShow=t<10.18
   m.cap.visible=capShow
   m.cap.scale.setScalar(1)
   if(capShow){
    if(t<3.75){
     m.man.root.updateMatrixWorld(true)
     m.cap.position.copy(at(m.man.head,0,.295,0))
     m.cap.quaternion.copy(m.man.head.getWorldQuaternion(new T.Quaternion()))
    }else if(t<8.42){
     const fall=E(3.75,5.08)
     const startPos=pCenter.clone().addScaledVector(normal,.124);startPos.y=1.616
     m.cap.position.copy(startPos).lerp(landPos,fall)
     m.cap.position.y+=.26*sin(PI*fall)
     m.cap.rotation.set(.45*sin(PI*fall),pYaw,-.28*sin(PI*fall))
    }else{
     const pullPos=landPos.clone().addScaledVector(normal,-1.32*pullBack)
     pullPos.y=.063+.36*sin(PI*.5*pullBack)
     m.cap.position.copy(pullPos)
     m.cap.rotation.set(.32*pullBack,pYaw,.22*pullBack)
    }
    const capClip=t>=6.28?[m.portalPlane]:[]
    if(m.cap.userData.mats)for(const mt of m.cap.userData.mats)mt.clippingPlanes=capClip
   }
   // Brazo con manga que sale del portal inferior a escala 1, toma el sombrero y vuelve a entrar.
   const armShow=t>=6.55&&t<=10.22&&reach>0
   m.glove.visible=armShow
   if(armShow){
    const hold=E(6.72,8.18)
    const edge=at(m.cap,.332,0,-.285)
    m.glove.quaternion.copy(m.cap.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-PI/2))
    m.glove.userData.thumb.position.y=-.12+.026*E(7.94,8.34)
    pin(m.glove,V(.18,-.054,0),pCenter.clone().addScaledVector(normal,-.31).lerp(edge,hold))
    m.glove.scale.setScalar(1)
    if(m.glove.userData.mats)for(const mt of m.glove.userData.mats)mt.clippingPlanes=[m.portalPlane]
   }
  }else{
   const frame=W(.3,5.91,.73),joy=E(39,41)
   step(a,.4*stop,W(5.35,6.24,.24)+W(7.38,8.25,.21),'back')
   a.emotion=mood(0,'suspicious',6.22,'determined',12,'surprised',30.28,'confused',33,'surprised',39,'happy')
   b.emotion=mood(0,'confused',5.56,'worried',10.81,'neutral',40.83,'happy')
   a.rh=[-.23,1.209,.351,frame,1.31,.02]
   a.lh=[.236,1.161,.352,frame+W(5.94,7.96),1.38,.04]
   if(t>8.24&&t<12.14){
    const point=W(8.24,12.14,.53)
    const roof=tower.hanger(0,1,0).sub(V(x,0,z)).applyAxisAngle(V(0,1,0),-yaw)
    a.aimR=[...roof.toArray(),point]
    a.rh=[-.43,1.303,.338,point,.64,.87]}
   if(t>12.13)a.pose='idle'
   a.headPitch=nod-.58*W(-1,31.8,1)+.19*W(35,37.5)
   a.headYaw=look-.28*W(3.84,6.01)+-.65*W(8.15,12.39,.61)+.62*sin(2.1*t)*W(33,37.33)
   a.lean=.055*sin(3.4*t)*W(37.45,39.78)-.084*joy
   a.armL=1.81*W(42,48.25,.87);if(t>30)a.armR=1.97*W(42.19,48.64,.87)
   yaw+=1.71*W(42.25,48.57,1.73)
   byaw-=1.59*W(5.27,11.81,.8)+1.54*W(37.84,48.49,1.6)
   b.headPitch=nod-.34*W(11,30)
   // Gota de pintura blanca que se escapa directamente del borde del balde en el andamio.
   const v=E(26.4,27.75)
   m.paint.visible=I(26.4,27.75)
   if(m.paint.visible){
    m.bucket.updateMatrixWorld(true)
    const rim=at(m.bucket,-.12,.25,.14)
    put(m.paint,rim.x,rim.y-1.75*v*v,rim.z)
   }
  }
 }
 if(n===10){
  const cross=E(13.55,20.52),toward=E(46.83,48.99)
  x=-6.51+DX+1.36*toward;z=-14.75+.75*toward
  bx=-7.51+DX+1.17*toward;bz=-14.73+.49*toward
  yaw=PI+.251-.89*W(1.94,13.86,.95)-.63*E(14.73,19.38)-1.742*E(41.91,46.49)
  byaw=PI+.47-1.38*E(.5,6)-1.31*E(43.86,47.79)
  step(a,1.56*toward,W(46.79,49.08));step(b,1.27*toward,W(46.79,49.08))
  a.emotion=mood(0,'happy',7.67,'surprised',9.57,'shy',14.31,'happy',19.52,'suspicious',21.66,'confused',25.44,'neutral',30.58,'worried',37.95,'determined',43,'neutral',48.17,'happy')
  b.emotion=mood(0,'happy',7.86,'surprised',10.8,'happy',20,'neutral')
  a.headYaw=look+.86*W(7.93,13.46)+.96*W(14.17,16.53,.88)-.78*W(16.57,19.69,.91)-.59*W(34.62,37.56)+.62*W(41.32,43.96)
  a.headPitch=nod+.54*W(7.69,9.98)+.26*W(14.46,19.23)+.67*W(19.39,31.42)+.35*W(37.1,39.12)
  a.lean=.13*W(7.69,9.66)+.1*W(19.9,23.3)-.074*W(30.22,31.51)
  b.headYaw=look-.53*W(8.06,11.7);b.headPitch=nod+.33*W(7.96,11.1)
  a.rh=[-.106,.91+.05*sin(t*5),.384,W(.29,7.71),1.17,.45+.28*sin(3*t)]
  if(t>7.69)a.rh=[-.025,.789,.197,W(7.69,13.68),1.36,.44]
  if(t>19.63){
   a.lh=pocket(W(19.76,22.6),true)
   a.gemGrip=W(21.06,40.09,1.01)
   a.gripRadius=.044
   a.stretchR=.13*a.gemGrip
   a.gazeY=-.7*W(21,31)
   a.rh=[-.23,.715,.299,a.gemGrip,1.78,.24]
  }
  if(t>48){a.rh=palm(-1,W(48.04,54.32));a.lh=palm(1,W(48.29,54.32))}
  extra(m.lady,I(13.3,20.6),'-',-10.31+DX+7.93*cross,-16.04,PI/2,{pose:'walk',pace:7.93*cross,rh:[-.12,.858,.38],lh:[.12,.84,.35]})
  m.bread.visible=I(13.3,20.6);m.bread.scale.setScalar(1.32)
  m.bread.position.copy(path(grip(m.lady),grip(m.lady,true),.5))
  // C096. Milo llega por el lateral abierto. Levanta primero la caja,
  // rebasa el tablero y deposita los dos patines antes de soltar las asas.
  const ready=E(37.7,40.1),lift=E(41.21,41.94),land=E(44.13,44.52)
  const release=E(44.84,45.44),clear=E(45.23,46.06)
  const approach=E(47.91,49.22),burden=ready*(1-clear)
  const y=.875+.407*lift-.077*land+.011*sin(9*t)*W(41.27,44.27,.39)
  // Seis apoyos alternos por tramo. La pelvis avanza entre los dos pies.
  const carry=L(41.97,44.39),depart=L(46.15,48.04)
  const zLoad=-14.22+.84*carry
  myaw+=(2.22-PI/2)*ready-(1.82-PI/2)*approach
  mx+=.02*ready-.37*approach
  mz+=(-1.08+.84*carry)*ready-.84*depart
  c.headPitch=.32*burden-.21*W(42.02,43.66,.49)+.39*W(52.74,54.29)
  c.headYaw=.31*W(41.16,41.83,.25)-1.16*W(41.94,43.74,.41)-.38*W(44.25,45.46,.35)-.18*depart
  c.emotion=mood(40,'determined',43.86,'tired',46.3,'curious',51,'confused')
  c.lean=.075*burden*(1-lift)-.025*(lift-land)
  c.weight=.027*sin(9*t)*W(42,44.23,.35)
  for(let i=0;i<2;i++){
   extra(m.porters[i],I(40.2,53.62),'-',-2.14+DX+.93*i+.73*E(48,53),-15+.23*i,-1.01,{headPitch:.22,armL:1.44*W(41.1+i,45+i)})
  }
  // Pasos laterales con apoyos alternos. Los pies cambian de sitio en
  // lugar de reproducir una marcha frontal mientras la caja va de lado.
  const distance=.84*(carry-depart)
  for(const [key,i] of [['R',-1],['L',1]]){
   let stepZ=0,height=0
   for(const [progress,span] of [[carry,.84],[depart,-.84]]){
    for(let k=0;k<3;k++){
     const phase=6*progress-2*k-(i*span>0?0:1)
     const u=T.MathUtils.smoothstep(phase,0,1)
     stepZ+=span*u/3
     height+=.07*sin(PI*u)
    }
   }
   c['foot'+key]=[i*.119+(stepZ-distance)/M.root.scale.x,.091+height,.02,W(41.19,48.52,.47)]
   c['stretch'+key]=.15*burden
   c['pole'+key]=[i,.33,-.28,burden]
   // Una rotación de un cuarto de vuelta deja el eje de la empuñadura
   // paralelo al eje X de la muñeca. Restar el anclaje local de la palma.
   const handle=m.handles[i].position
   const offset=M[key==='R'?'right':'left'].grasp.position
   const side=Math.abs(handle.z)/M.root.scale.x-offset.z+.097*release
   const high=(y+handle.y)/M.root.scale.y+.015*release
   const front=(.66-handle.x)/M.root.scale.z-offset.y-.389*release
   c[key==='R'?'rh':'lh']=[i*side,high,front,burden,PI/2,.92-.77*release,i*PI/2]
  }
  m.delivery.position.set(-10.63,y,zLoad)
  step(c,.37*approach,W(47.91,49.22,.43))
  m.delivery.visible=t>=40.2
 }
 actor(A,'Viajero',x,z,yaw,a)
 // Teo apunta a la manga real, incluso en el segundo frenazo junto a la calzada.
 const catchSleeve=n===5?W(2.13,6.25,.42):n===9?W(5.72,8.27,.51):0
 const sleeve=at(A.left.elbow,0,-.097,0)
 if(catchSleeve>0){
  const v=sleeve.clone().sub(V(bx,0,bz)).applyAxisAngle(V(0,1,0),-byaw).divideScalar(.97)
  b.rh=[v.x,v.y-.032,v.z-.068,catchSleeve,1.29,.8]
 }
 extra(B,true,'Teo',bx,bz,byaw,b)
 extra(M,true,'Milo',mx,mz,myaw,c)
 if(laugh)patShoulder(B,A.left.upperSleeve,laugh,.074*W(55.78,56.33,.27))
 if(n===10&&a.gemGrip){
  // El borde del bolsillo y la palma comparten el mismo recorrido al
  // extraer y guardar la piedra. Sólo asoma al sobrepasar el ribete.
  const lift=E(23.4,25.62)-E(37.35,38.96)
  const target=at(A.pocket,-.011-.038*lift,.018+.243*lift,.047+.205*lift+.058*sin(PI*lift))
  const q=new T.Quaternion().setFromEuler(new T.Euler(.22,.12,-2.93))
  q.slerp(new T.Quaternion().setFromEuler(new T.Euler(2.01,-.36,-.13)),lift)
  holdAt(A,A.right,A.grip,target,q,a.gemGrip)
  prop.root.visible=lift>0
  prop.root.position.copy(at(A.grip))
  prop.root.scale.setScalar(.77*Math.min(1,4*lift))
  prop.root.rotation.set(.19,.43+.17*lift,.1)
  prop.halo.scale.setScalar(.19)
  prop.halo.material.opacity=.28
 }
 if(n===6){
  const wring=W(41.15,42.85,.35),give=E(44.55,45.25)
  if(I(40.75,45.26)){
   const hands=path(grip(M),grip(M,true),.5)
   const held=t<42.9?path(V(-9.36,.74,-13.48),hands,E(40.75,41.45)):path(grip(M),grip(B),give)
   show(m.cloth,held)
   m.cloth.userData.shape(wring,.032*sin(t*5.5)*(1-wring))
   m.cloth.rotation.y=myaw+PI
  }
  if(I(40.9,43.4)){
   const r=L(40.9,43.4)
   m.washRipple.visible=true
   m.washRipple.scale.set(.06+.15*r,.06+.15*r,.03)
   m.washDrops.forEach((d,i)=>{
    const u=L(41.25+.18*i,42.05+.18*i)
    d.visible=u>0&&u<1
    put(d,-9.36+.055*sin(i*2.3),.88-.21*u*u,-13.48+.055*cos(i*2.3))
   })
  }
  m.towel.visible=t>=45.26
 }
 if(n===10&&m.delivery.visible)for(const d of [M.right,M.left]){
  fitGrip(d,at(m.handles[d.i]),m.handles[d.i].scale.x,1-E(44.84,45.44),true)
 }
 function palm(s,weight,h=.83){return [.24*s,h,.38,weight,1.25,.12]}
 const eye=at(A.head),te=at(B.head),mi=at(M.head),mid=path(eye,te,.5)
 const frame=(p,dx=0,dy=0,dz=0)=>p.clone().add(V(dx,dy,dz))
 const pair=(dist=2.73,h=.02,dx=0,fov=43)=>shot(frame(mid,dx,h,-dist),frame(mid,0,-.19),fov)
 const close=(p,dx=.05,dist=1.44,dy=-.067,fov=41)=>shot(frame(p,dx,.03,-dist),frame(p,0,dy),fov)
 const cloth=at(A.spine,-.18,.16,.15)
 if(n===5){
  if(t<1.9)cam(1.69,.88,-16.47,V(-1.17,1.01,-15.92),53)
  else if(t<2.49){
   // Acompañar el eje trasero sin cruzar al viajero ni la rueda delantera.
   const axle=m.cart.position.x-1.25,r=E(1.9,2.49)
   cam(axle+.52-.3*r,.39,-14.87-.37*r,V(axle,.54,-16.19),48)
  }
  else if(t<3.12)shot(frame(sleeve,-.32,.16,.87),sleeve,44)
  else if(t<5.16)close(te,.52,1.61-.23*E(3.48,4.21))
  else if(t<11.83)pair(2.75,.13,.55*E(7.9,9.56))
  else if(t<16.86){
   const check=W(13.35,15.66,1.02)
   shot(frame(mid,.19,.13,-2.74),frame(mid,.28*check,-.21-.59*check),47)
  }else if(t<23.7){
   const hand=W(20.58,23.7,.53)
   shot(frame(te,.55,.045,-1.32),path(frame(te,0,-.04),grip(B),.66*hand),42)
  }else if(t<29.62)close(eye,-.37,1.53+.39*L(23.7,29.62))
  else if(t<34.32)shot(frame(eye,-.36,-.31,-1.23),path(cloth,at(A.spine,.20,.207,.189),W(31.52,33.64,.64)),37)
  else if(t<39.51)pair(2.47,.124,.11-.36*L(34,39.5))
  else if(t<44)cam(1.65,1.79,-13.16,V(-6.5,1.2,-13.68-3.49*E(40.87,42.25)),46)
  else pair(2.41+.71*E(51.3,55),.06,-.26,47)
 }else if(n===6){
  if(t<6.12)pair(3.38,.22,-.52+.42*L(0,6.12),48)
  else if(t<12.36){
   const head=at(m.mom.head)
   shot(frame(head,.67,.23,-2.14),frame(head,0,.24),43)
  }else if(t<16.81){
   const head=at(m.kid.head)
   shot(frame(head,.69,.17,-1.56),frame(head,0,.13),40)
  }else if(t<23.41)pair(2.85,.14,.13,47)
  else if(t<29.16){
   const advance=E(23.41,28.8)
   cam(-13.45+.75*advance,1.86,-18.35+.85*advance,V(-10.55,1.25,-14.08),50)
  }else if(t<35){
   cam(-12.55+.25*E(29.16,35),1.62,-16.75+.2*E(29.16,35),V(-10.35,1.22,-13.88),46)
  }else if(t<40.7){
   cam(-9.05,1.4,-14.48,path(frame(te,0,-.06),mi,.2),40)
  }else if(t<45.4){
   const pass=E(42.6,44.7)
   cam(-8.35-.35*pass,1.46,-14.92-.25*pass,path(V(-9.6,1.02,-13.4),V(-10.52,1.08,-14.24),pass),42)
  }else{
   cam(-9.52,1.38,-14.74,frame(te,0,-.07),39)
  }
 }else if(n===7){
  m.bag.visible=t<29
  m.pears.forEach((g,j)=>{
   const u=E(22.59+j*.65,24.39+j*.65)
   g.visible=u<1
   put(g,-4.38+DX+.21*j+(.66-.21*j)*u,1.103+.69*sin(PI*u)+.071*u,-13.15-.26*u)
  })
  const rising=W(40.92,57.3,1.38)
  put(m.apple,-4.53+DX-.21*rising+.315*(E(47,48.1)-2*E(48.45,49.8)+E(50.3,51.45)),1.11+.31*rising,-13.55-.614*rising)
  if(I(22.37,25.99)||I(46.69,57.15)){
   const target=t>30?m.apple:m.pears[Math.min(2,Math.max(0,Math.floor((t-22.59)/.65)))]
   const source=t>30?at(M.right.indexTip):grip(M)
   show(m.spark,source).rotation.y=t*3
   m.beam.visible=true;line(m.beam,source,target.position)
  }
  if(rising>0)show(m.appleMagic,m.apple.position).rotation.y=t*3
  if(t<27.21)cam(-4.11+DX+.69*E(24.99,27.1),1.78,-15.26,path(V(-4.08+DX,1.31,-13.36),grip(M),.21+.47*E(24.47,26.61)),42)
  else if(t<34.21)cam(-11.3,1.55,-16.33,path(eye,mi,.47),43)
  else if(t<40.5)cam(-4.17+DX,1.45,-13.93,path(grip(A),eye,.41),43)
  else if(t<55.05){
   const reveal=E(45.12,46.96)
   cam(-3.89+DX-.141*reveal,1.19+.32*(1-reveal),-13.82-3.03*reveal,path(frame(eye,0,.032,.078),mi,.17+.35*reveal).add(V(0,-.21*reveal,0)),46+2*reveal)
  }else pair(2.29,.04,.83,43)
 }else if(n===8){
  if(t<5.64)cam(-11.75+.65*E(0,5.64),1.42,-14.35,V(-10.85+.55*E(0,4.75),1.12,-17.15),54)
  else if(t<10.56)cam(-11.45,.66,-15.18,V(-10.62,.38,-17.08),46)
  else if(t<15.28)own(path(V(-10.35,.55,-17.35),at(tower.base,0,24,0),E(12.24,15.14)),64-6*E(12,15))
  else if(t<18)close(eye,-.28,1.5)
  else if(t<22.26)shot(at(tower.base,-2.44+2.09*E(18,22),5.22,19.4),at(tower.base,0,23.75,2),62)
  else if(t<32.68)pair(2.98-.5*E(25,30),.14,-.29+.58*E(22,32))
  else if(t<39.32)close(eye,-.51,1.69-.22*E(32.68,38.7))
  else if(t<42.54)close(mi,-.64,2.17,-.11,44)
  else shot(at(tower.base,1.14,7.9,20.45),at(tower.base,0,24.5,2),62)
 }else if(n===9){
  if(t<5.72)cam(-6.57+DX,1.69,-16.64,frame(eye,0,-.044),46)
  else if(t<11.9)cam(-6.31+DX,1.47,-17.59,path(sleeve,mid,E(6.39,7.95)),43)
  else if(t<15.08){
   // Un solo ascenso desde la boca de bronce hasta la obra, antes de pasar a tinta.
   const h=E(11.9,15.08)
   shot(at(tower.base,2.3+6.11*h,14.6+11.4*h,39.5-17.5*h),at(tower.base,.28+2.72*h,28.53-1.63*h,1.8*h),60-16*h)
  }else if(t<21.12){
   const h=E(15.08,21.7)
   shot(tower.hanger(5.1-1.25*h,-3.05+3.38*h,13.52-7.3*h),
    tower.hanger(-3.11+2.21*h,-1.76+2.45*h,-1.7+1.54*h),48-5*h)
  }else if(t<30.15){
   const sway=E(25.5,27.35),slip=W(26.34,29.7,1.22)
   shot(tower.hanger(-1.87+.99*sway,1.4+.74*sway,1.4+.94*sway),
    tower.hanger(-.1,.79-.47*slip,0),48)
  }
  else if(t<32.55)close(eye,-.18,1.49)
  else if(t<37.38){
   // Iniciar el barrido en la boca del pasaje y retroceder hacia el puesto.
   const pan=E(33.77,36.73)
   cam(-8.58+(-5.78+DX+8.58)*pan,2.01,-17.72,path(at(tower.base,0,22.45,0),V(-5.15+DX,1.54,-13.47),pan),55)
  }
  else if(t<42.05)close(eye,-.23,1.72-.37*E(37.5,40))
  else pair(3.01,.14,.29)
 }else{
  if(t<7.67)pair(2.63,.06,-.25+.47*L(0,7.67))
  else if(t<14)pair(2.61,.04-.46*W(7.67,10.42,.67),.21)
  else if(t<19.75)shot(frame(m.bread.position,-.17,.23,-1.88),path(m.bread.position,eye,.25),49)
  else if(t<25.05)shot(frame(eye,.19,-.39,-1.06),at(A.spine,0,.171,.2),41)
  else if(t<30.28)shot(frame(eye,.69,-.29,-1.15),at(A.grip),33)
  else if(t<37.23)close(eye,.48,1.73-.15*L(30.28,37.23),-.214,44)
  else if(t<41.34)shot(frame(eye,.65,-.23,-1.13),path(path(eye,cloth,E(37.23,38.8)),eye,.71*E(39.37,40.77)),43)
  else if(t<46.93)cam(-5.19+DX,1.44,-16.62,V(-3.47+DX,1.13,-13.71),52)
  else if(t<52.7)cam(-4.21+DX,1.73,-17.67,path(mi,eye,.42),49)
  else close(mi,-.81,2.16,-.19-.24*W(52.69,54.36,.36),40)
 }
}
