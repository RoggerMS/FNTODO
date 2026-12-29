import * as T from 'three'
import {group,box,ball,cyl,figure,bunny,line,at,V,sin,cos,PI} from './market.js'
import {contact} from './actor.js'
import {batch} from './theatre.js'

const brass=0xe9ad47,navy=0x293c63,steel=0x7992a8,oak=0x955332
export function seat(root,x,z,yaw,height=.348,w=.61,depth=.46){
 const g=group(root,x,0,z)
 g.rotation.y=yaw
 for(const s of [-1,1]){
  for(const side of [-1,1]){
   const h=height+(side<0?.48:0)
   box(g,0x5c3431,s*(w/2-.053),h/2,side*(depth/2-.043),.059,h,.067)
  }
  box(g,oak,s*(w/2-.053),height*.42,0,.042,.052,depth-.056)
 }
 for(let j=0;j<3;j++)box(g,j===1?oak:0xb9713e,0,height-.026,(j-1)*depth/3,w,.052,depth/3-.009)
 for(let j=0;j<2;j++)box(g,oak,0,height+.235+j*.183,-depth/2+.024,w,.128,.048)
 for(const s of [-1,1])ball(g,brass,s*(w/2-.053),height+.418,-depth/2+.052,.017)
 return g
}
// La primera función tiene catorce plazas ocupables, incluido el niño del peto.
// Los dos bloques del fondo dejan libres los pasillos central y de la puerta azul.
export function seating(root){
 const bank=group(root)
 const marks=[
  [-32.38,-28.33,2.47,.221,.46,.36],[-34.95,-27.3,2.53],[-33.78,-27.22,2.79],
  [-33.34,-28.04,2.78,.197,.43,.35],[-27.73,-27.3,-2.73],
  [-27.71,-28.38,-2.56,.203,.62,.85],[-29.94,-26.91,-2.8,.245,.49,.4],[-29.17,-26.95,-2.68]
 ]
 for(const row of marks)seat(bank,...row)
 for(const s of [-1,1])for(let j=0;j<4;j++)for(let i=0;i<6;i++){
  seat(bank,-30.86+s*(1.53+i*.879),-24.52+j*1.19-.12*i,PI+s*.065*i)
 }
 batch(bank)
 return {bank,marks,capacity:marks.length+48}
}
export function readers(root){
 const child=figure(root,'#d18b60','#532521','#175f68','#ffc059',.674,false,'brisk',.36,
  {styleHair:'crop',freckles:true})
 const mom=figure(root,'#b76d4a','#552521','#67375a','#cb5440',.959,false,'graceful',.55,
  {styleHair:'waves',feminine:true,outfit:'dress'})
 const helm=group(child.head)
 ball(helm,steel,0,.255,-.039,.427,.283,.439)
 for(const side of [-1,1]){
  ball(helm,navy,.388*side,.044,-.039,.063,.274,.292)
  ball(helm,brass,.388*side,.03,.217,.045)
 }
 cyl(helm,navy,0,.218,0,.452,.092)
 cyl(helm,brass,0,.183,0,.457,.022)
 for(let i=-4;i<=4;i++)ball(helm,brass,.448*sin(i*.34),.229,.448*cos(i*.34),.016)
 ball(helm,brass,0,.488,0,.086)
 for(let j=0;j<6;j++)ball(helm,0xd73833,0,.587+.095*sin(j*.67),-.066*j,.055,.111,.082)
 batch(helm)
 return {child,mom,helm}
}
function infant(parent){
 const g=group(parent)
 ball(g,0xa0ece1,0,-.075,0,.137,.238,.122)
 for(let i=0;i<4;i++)ball(g,i%2?0x429eaa:0x69cabc,0,-.17+i*.063,0,.135,.083,.139).rotation.z=i%2?.16:-.16
 ball(g,0xffc390,0,.133,0,.15,.153,.149)
 for(const s of [-1,1]){
  ball(g,0xe99167,.145*s,.116,0,.032)
  ball(g,0xf69c7e,.072*s,.109,.12,.029,.012,.015)
  for(let j=-2;j<=2;j++)ball(g,0x643039,.056*s+.01*j,.137+.002*j*j,.142-.004*j*s,.009,.004,.005)
 }
 ball(g,0x8c4538,0,.083,.143,.016,.009,.006)
 for(let i=-3;i<=3;i++)ball(g,0x642b32,i*.032,.26-.004*i*i,.064,.036,.031,.041)
 const hand=group(g,-.106,.008,.123)
 ball(hand,0xffc390,0,0,0,.032,.043,.021)
 for(let i=0;i<4;i++)ball(hand,0xffc390,(i-1.5)*.014,.039,0,.008,.024,.009)
 return {g,hand}
}
export function audienceProps(m,theatre){
 const root=group(m.p)
 const {child,mom,helm}=readers(root)
 const breast=group(child.spine)
 ball(breast,navy,0,.251,.081,.234,.188,.148)
 ball(breast,steel,0,.255,.113,.241,.173,.127)
 for(let k=0;k<5;k++)box(breast,brass,0,.264,.241,.02,.216,.015).rotation.z=k*PI/5
 ball(breast,0xffdf86,0,.264,.258,.061,.061,.014)
 for(const arm of [child.left,child.right]){
  ball(arm.shoulder,steel,0,-.04,0,.14,.096,.147)
  cyl(arm.shoulder,brass,0,-.081,0,.139,.027)
 }
 const toy=group(root)
 cyl(toy,oak,0,0,0,.026,.24)
 ball(toy,brass,0,-.123,0,.037)
 box(toy,0x753d24,0,.109,0,.272,.052,.058)
 box(toy,0xf7c880,0,.35,0,.083,.449,.039)
 box(toy,0xc28b44,0,.35,.021,.009,.447,.004)
 ball(toy,0xf7c880,0,.571,0,.041,.056,.02)
 const basket=group(root)
 for(let j=0;j<7;j++)cyl(basket,j%2?oak:0xc67a34,0,j*.029-.361,0,.164+.009*j,.031)
 for(let j=0;j<13;j++)ball(basket,oak,.18*cos(PI*j/12),-.181+.18*sin(PI*j/12),0,.028)
 const baby=infant(root)
 bunny(theatre.spectators[5])
 for(const g of [toy,breast,basket])batch(g)
 function place({n,t,time,extra,sp},u=-1){
  root.visible=n>=29
  if(!root.visible)return
  const E=(a,b)=>T.MathUtils.smoothstep(u,a,b),W=(a,b,d=.45)=>E(a,a+d)-E(b-d,b)
  const up=E(9.44,10.49),calling=W(10.4,12.2)+W(18,22.12)+W(28.36,30)+W(46.69,48.62)
  const alert=E(8.19,9.39)
  const slip=W(12.04,13.51,.4)+W(275.5,282.64,1.2)+W(292,296.8,.79)
  const fix=W(12.67,13.88,.41)+W(294.4,297.51,.71)
  const help=W(279.7,284.51,1.2),turn=W(30.18,35.82,1.2)
  const two=W(270.48,291.49,1.24),raise=W(45.43,60,1.2)+two
  const seat=1-up
  const x=-29.94-.096*up,z=-26.91-.26*up
  const cheer=sp==='Público'
  extra(child,true,cheer?'Público':'Caballerito',x,z,-2.8-1.39*turn,{
   seated:seat,crate:true,hipOffset:seat*.245/.674,lean:.16*sin(up*PI)+.076*calling,
   footR:[-.129,.091,.398*seat],footL:[.129,.091,.398*seat],
   emotion:slip>.41?'surprised':calling?'determined':u>28?'happy':'curious',
   headPitch:-.15-.21*alert+.19*slip+.071*sin(time*2.1),headYaw:-.11-.45*turn+.071*sin(time),
   mouth:cheer?.63:0,pointL:calling*(1-fix),stretchL:.135*fix,
   rh:[-.075-.234*up+.17*two,.61+.194*up+.222*raise+.07*calling,.334+.064*two,1,.44,.94],
   lh:[.29,.91+.45*calling,.367,Math.max(calling,two,fix),.56,.47]})
  // La visera bascula alrededor de las orejas, con la copa siempre por fuera.
  helm.position.set(0,.028*slip,.022*slip)
  helm.rotation.set(.74*slip,0,.043*sin(3*time)+.104*slip)
  toy.position.copy(at(child.right.grasp))
  toy.rotation.set(.085-.28*seat+.09*raise,-2.8-1.39*turn, .52*up-.32*raise-.17*help+.16*sin(time*3)*raise,'YXZ')
  contact(child,child.left,at(toy,0,.061,0),two,.58)
  contact(child,child.left,at(helm,.384,.087,.235),fix,.41)
  extra(mom,true,'-',-29.17-.112*help,-26.95-.344*help,-2.68+.83*help,{
   seated:1,hipOffset:.348/.959,crate:true,footR:[-.14,.091,.42],footL:[.14,.091,.42],
   headYaw:.71*(turn+help)+.09*sin(time),headPitch:-.179+.34*(turn+help)+.05*cos(2*time),
   lean:.25*help,emotion:u<27?'curious':'happy',stretchL:.138*help,
   lh:[.42,.914,.31,help,.86,.3]})
  contact(mom,mom.left,at(helm,-.29,.314,.065),help,1.06)
  const lady=theatre.spectators[7],friend=theatre.spectators[4]
  const lift=W(-37.45,-3,.9)
  basket.position.copy(V(-35.314,.378,-28.321).lerp(at(lady.right.grasp),lift))
  basket.rotation.z=.095*sin(6*u)*lift
  baby.g.position.copy(at(friend.spine,.051,.286,.359))
  baby.g.rotation.set(-.52,friend.root.rotation.y,.96,'YXZ')
  baby.hand.rotation.x=.51*sin(6*time)*W(170,187)
  baby.hand.rotation.z=.44*sin(time*4)
  contact(friend,friend.right,at(baby.g,0,.1,-.103),1,1.47)
  contact(friend,friend.left,at(baby.g,0,-.14,.086).lerp(at(baby.g,.107,.105,.084),W(175,187,1.87)),1,1.1)
 }
 return {root,mom,child,helm,toy,basket,baby,place}
}
