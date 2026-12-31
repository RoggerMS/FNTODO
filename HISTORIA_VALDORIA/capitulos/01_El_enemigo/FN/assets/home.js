// Recuerdo doméstico. Mundo cerrado, cámara a la altura del lector sentado.
// Ningún material, actor ni fuente de luz del teatro se traslada hasta aquí.
import * as T from 'three'
import {armIK} from './arms.js'
import {Actor} from './actor.js'
import {group,box,ball,cyl,ring,V,at,PI,sin,cos,glow} from './market.js'
export const motherDesign={
 feminine:true,horns:false,styleHair:'bun',outfit:'apron',gait:'graceful',
 skin:'#bd7149',hair:'#321d2e',iris:'#54304a',cape:'#b34341',tunic:'#ffbd77',
 cheeks:.78,browArch:1.08,smile:.92,lashes:.69,freckles:true
}
const oak=0xbe7444,honey=0xe69d59,pale=0xffe0a8,ivory=0xfff5df,milk=0xffebc2
const green=0x76b8a9,teal=0x307776,deep=0x29535b,red=0xc7483b,clay=0xd46139,grey=0x4b4349
const ramp=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
function rim(g,c,x,y,z,r){ring(g,c,x,y,z,r).rotation.x=PI/2}
function chair(parent,x,z,yaw){
 const g=group(parent,x,0,z);g.rotation.y=yaw
 box(g,oak,0,.424,0,.45,.057,.44)
 ball(g,green,0,.46,0,.245,.036,.224)
 for(const i of [-1,1]){
  box(g,oak,i*.182,.207,.17,.054,.435,.056)
  box(g,oak,i*.182,.49,-.17,.054,.965,.056)
 }
 for(const j of [0,1])box(g,honey,0,.688+j*.192,-.17,.416,.123,.046)
}
function kitchen(scene){
 const furniture=group(scene)
 const wall=0xffd9a8
 box(furniture,wall,0,1.49,-3.9,6.6,3,.1)
 for(const x of [-3.28,3.28])box(furniture,wall,x,1.49,-1,.11,3,6)
 box(furniture,milk,0,3,-1,6.6,.08,6)
 for(let i=0;i<19;i++)box(furniture,i%2?0xaa6942:0xbb7445,.364*i-3.3,-.04,-1,.36,.08,6)
 // La luz de la mañana entra entre cortinas estampadas.
 const window=group(furniture,-.67,1.849,-3.767)
 box(window,glow(0xfff5ca),0,0,0,2.31,1.64,.045)
 for(let j=0;j<10;j++)ball(window,j%2?0xcbd572:0xa9cb79,j*.228-1,-.787,.021,.19,.12+.192*sin(3*j)**2,.012)
 for(const i of [-1,0,1]){
  box(window,ivory,i*1.123,0,.074,.061,1.65,.081)
  box(window,ivory,0,i*.813,.074,2.36,.061,.081)
 }
 box(window,oak,0,-.834,.107,2.61,.076,.282)
 cyl(window,grey,0,.899,.158,.019,2.854).rotation.z=PI/2
 const curtains=[]
 for(const i of [-1,1]){
  ball(window,grey,i*1.448,.899,.158,.04)
  const c=group(window,i*1.18,.86,.154)
  curtains.push(c)
  for(let j=-2;j<=2;j++){
   const x=j*.113
   ring(c,oak,x,.041,.001,.051).rotation.y=PI/2
   const fold=group(c,x,0,0)
   fold.rotation.z=-j*.041
   cyl(fold,j%2?clay:red,0,-.745,.005,.093,1.508)
   cyl(fold,pale,0,-1.407,.005,.094,.026)
   for(let k=0;k<6;k++)ball(fold,pale,.015*(k%2?1:-1),-.118-k*.227,.094,.017,.018,.008)
  }
 }
 // Isla baja, fregadero, cocina y alacenas.
 for(let i=0;i<7;i++){
  const x=-2.864+i*.754
  box(furniture,deep,x,.454,-3.453,.757,.821,.706)
  for(let j=0;j<2;j++){
   box(furniture,i===5?grey:green,x,.279+j*.38,-3.071,.739,.365,.054)
   box(furniture,i===5?0x302734:0x80c4b3,x,.279+j*.38,-3.035,.629,.291,.033)
   box(furniture,i===5?0xb3abab:deep,x,.374+j*.38,-2.986,.252,.026,.043)
  }
  box(furniture,milk,x,.891,-3.459,.756,.095,.902)
  if(i<2||i>4){
   box(furniture,green,x,2.216,-3.591,.743,1.178,.47)
   box(furniture,0x8cc9b5,x,2.218,-3.346,.657,1.069,.044)
   ball(furniture,oak,x+.256,1.812,-3.298,.037)
  }
 }
 const tap=group(furniture,-.64,.949,-3.371)
 box(tap,0x928e8c,0,0,0,1.087,.032,.558)
 box(tap,deep,0,.008,0,.99,.026,.49)
 ring(tap,0xa89f93,0,.202,-.196,.124)
 cyl(tap,0xada098,-.124,.105,-.196,.019,.206)
 cyl(tap,0xada098,.124,.185,-.196,.019,.073)
 for(const side of [-1,1])cyl(tap,0xb2aba6,side*.222,.053,-.197,.045,.093)
 const fridge=group(furniture,2.478,0,-3.23)
 box(fridge,0xb6b9a4,0,1.11,0,.981,2.19,1)
 for(const [y,h] of [[.68,1.318],[1.771,.823]]){
  box(fridge,ivory,0,y,.516,.991,h,.082)
  box(fridge,grey,-.36,y,.61,.05,h*.56,.051)
 }
 for(let j=0;j<5;j++)ball(fridge,[green,red,teal,honey,red][j],-.15+.48*(j%2),1.307+.156*j,.581,.048,.048,.014)
 box(fridge,milk,.057,1.553,.561,.34,.42,.024).rotation.z=.14
 box(furniture,grey,.963,.977,-3.341,.716,.071,.52)
 const pot=group(furniture,1.018,1.115,-3.313)
 cyl(pot,red,0,0,0,.173,.196)
 cyl(pot,grey,0,.099,0,.187,.048)
 ball(pot,grey,0,.14,0,.069,.047,.069)
 for(const side of [-1,1])box(pot,grey,side*.173,.047,0,.175,.046,.05)
 for(let j=0;j<4;j++){
  const x=1.363+j*.157
  ring(furniture,oak,x,1.495,-3.352,.036)
  cyl(furniture,oak,x,1.343,-3.352,.016,.279)
  ball(furniture,oak,x,1.152,-3.352,.055,.09,.026)
 }
 cyl(furniture,grey,1.583,1.498,-3.36,.015,.728).rotation.z=PI/2
 for(const x of [-2.523,-1.985]){
  cyl(furniture,x<-2.1?green:red,x,1.026,-3.298,.145,.214)
  for(let i=0;i<11;i++)ball(furniture,i%2?0x52875b:0x83a149,x+.104*cos(i*2),1.262,-3.299+.08*sin(i*2),.057,.183,.052).rotation.z=-cos(i*2)
 }
 // Estante lateral y reloj doméstico, también visibles al girar hacia mamá.
 for(const y of [1.09,1.675]){
  box(furniture,oak,-3.107,y,-1.42,.364,.069,2.29)
  for(let i=0;i<4;i++){
   const x=i%2===0?-3.094:-3.037,z=-2.24+i*.46
   cyl(furniture,[milk,green,clay,ivory][i],x,y+.178,z,.134,.288)
   cyl(furniture,honey,x,y+.327,z,.14,.05)
  }
 }
 const clock=group(furniture,-3.179,2.312,-1.219)
 clock.rotation.y=PI/2
 cyl(clock,teal,0,0,0,.293,.087).rotation.x=PI/2
 cyl(clock,ivory,0,0,.051,.264,.032).rotation.x=PI/2
 for(let i=0;i<12;i++)ball(clock,deep,.224*cos(i*PI/6),.224*sin(i*PI/6),.074,.016)
 box(clock,deep,-.064,-.042,.078,.171,.022,.01).rotation.z=.61
 box(clock,deep,.046,.092,.078,.206,.016,.01).rotation.z=1.11
 ball(clock,red,0,0,.089,.022)
 const lamp=group(furniture,.013,2.147,-1.27)
 cyl(lamp,grey,0,.48,0,.014,.993)
 const cone=new T.Mesh(new T.CylinderGeometry(.106,.31,.246,26),new T.MeshStandardMaterial({color:red}))
 lamp.add(cone)
 rim(lamp,milk,0,-.118,0,.297)
 ball(lamp,glow(0xfff3ba),0,-.118,0,.121,.073,.121)
 // Mesa, salvamanteles y vajilla.
 const table=group(furniture,0,0,-.761)
 box(table,oak,0,.683,0,1.246,.124,1.136)
 for(let j=0;j<7;j++)box(table,[0xe29854,0xd7894b,0xdd9451][j%3],j*.178-.534,.747,0,.177,.02,1.14)
 for(const x of [-.518,.518])for(const z of [-.46,.46])box(table,oak,x,.33,z,.089,.66,.09)
 box(table,0xf5d998,.006,.762,.16,.604,.009,.442)
 for(const side of [-1,1])for(let j=0;j<2;j++)box(table,0xbc4934,.006,.768,.16+side*(.191-.013*j),.602,.003,.006)
 const cup=group(table,.356,.761,-.093)
 cyl(cup,teal,0,.1,0,.095,.2)
 rim(cup,ivory,0,.2,0,.094)
 cyl(cup,0x542e24,0,.203,0,.088,.003)
 ring(cup,teal,.1,.107,0,.066).scale.multiply(V(.97,1.12,2.46))
 for(let j=-2;j<=2;j++)ball(cup,milk,.041*j,.121,.093*cos(j*.49),.009)
 cyl(table,0x7a6460,.254,.778,.152,.007,.196).rotation.x=PI/2
 ball(table,0xa4a09a,.254,.774,.019,.029,.008,.053)
 const vase=group(table,.19,.762,-.414)
 ball(vase,teal,0,.111,0,.104,.137,.104)
 cyl(vase,teal,0,.219,0,.046,.101)
 for(let i=0;i<3;i++){
  const g=group(vase)
  g.rotation.z=.285*(i-1)
  cyl(g,0x558344,0,.346,0,.007,.352)
  for(let j=0;j<7;j++)ball(g,ivory,.046*cos(j*.897),.523+.046*sin(j*.897),.002,.033)
  ball(g,honey,0,.523,.031,.033)
 }
 chair(furniture,.968,-.712,-PI/2)
 chair(furniture,.061,-1.519,0)
 chair(furniture,0,.039,PI)
 return curtains
}
function breakfast(scene){
 const plate=group(scene)
 cyl(plate,ivory,0,.021,0,.196,.032)
 rim(plate,teal,0,.036,0,.187)
 rim(plate,ivory,0,.043,0,.19)
 const bun=group(plate,-.029,.032,.008)
 bun.rotation.y=-.327
 ball(bun,0xbe642e,0,.05,0,.133,.045,.093)
 box(bun,0xffb424,0,.083,.01,.239,.035,.158).rotation.y=.177
 box(bun,0xffd64c,.014,.101,.009,.232,.029,.148).rotation.y=-.238
 ball(bun,0xf2a748,0,.126,0,.131,.057,.09)
 for(let j=-2;j<=2;j++)ball(bun,milk,j*.042,.183-.013*j*j,0,.017,.004,.011)
 for(let i=0;i<3;i++){
  const slice=group(plate,.101+.033*sin(.29+i*1.1),.051,-.068+i*.064)
  slice.rotation.y=-.26+i*.28
  ball(slice,0xffab28,0,0,0,.037,.031,.046)
  ball(slice,0xffdb6d,-.016,.013,0,.02,.022,.034)
 }
 return plate
}
// La pantalla es parte del teléfono, no un fondo. Las dos viñetas en tinta
// se dibujan con arcos y polígonos para sugerir la primera página del manga.
function mobile(scene){
 const g=group(scene),ink=0x211e32
 box(g,ink,0,0,0,.155,.291,.021)
 for(const side of [-1,1])cyl(g,ink,.077*side,0,0,.011,.288)
 box(g,glow(0xf7f0da),0,0,.012,.149,.268,.003)
 cyl(g,grey,0,.139,.011,.002,.048).rotation.z=PI/2
 const frame=group(g,0,.025,.015),color=glow(ink)
 for(const y of [-.082,-.011,.088])box(frame,color,0,y,0,.125,.002,.001)
 for(const x of [-.062,.062])box(frame,color,x,.003,0,.002,.172,.001)
 for(let i=-1;i<=1;i++){
  const h=i===0?.032:.059
  box(frame,color,.038*i,-.011+h/2,0,.021,h,.001)
  for(let j=0;j<2;j++)box(frame,color,.038*i+.005*(j?1:-1),h+.001,.001,.003,.028,.001).rotation.z=(j?1:-1)*.39
 }
 for(let j=0;j<6;j++)box(frame,color,-.043+.014*j,.083,-.001,.001,.014,.001).rotation.z=.5
 for(let j=0;j<6;j++)box(frame,color,-.033+.01*j,-.045,0,.004,.054,.001).rotation.z=-.4
 box(frame,color,.031,-.049,0,.033,.007,.001).rotation.z=.73
 box(frame,color,.036,-.052,0,.007,.036,.001).rotation.z=.73
 for(let i=0;i<3;i++)box(g,color,-.019,-.084-i*.012,.014,.085,.005,.001)
 box(g,glow(teal),-.028,-.123,.014,.076,.004,.001)
 return g
}
function domesticMother(){
 const mom=new Actor(motherDesign)
 mom.root.scale.setScalar(1.074)
 mom.head.scale.setScalar(.962)
 mom.head.position.y=.359 // El mentón reducido sigue cubriendo el cuello al inclinarse.
 // La bata de casa no lleva las bolsas, la hebilla ni la joya de Valdoria.
 mom.pendant.visible=false
 for(const o of mom.spine.children){
  if(o.material===mom.c.boot||o.geometry?.type==='TorusGeometry'||
    (o.geometry?.type==='TubeGeometry'&&o.geometry.parameters.radius===.008)||
    (o.isGroup&&Math.abs(o.position.y-.068)<.001)||
    (o.isMesh&&Math.abs(o.position.y-.114)<.001))o.visible=false
 }
 for(let i=0;i<3;i++)ball(mom.spine,red,.082,.203+.044*i,.197,.009)
 return mom
}
export function dissolve(){
 const overlay=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const target=new T.WebGLRenderTarget(1,1)
 const material=new T.MeshBasicMaterial({map:target.texture,depthTest:false,depthWrite:false,transparent:true})
 overlay.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (renderer,world,camera,amount,home,eyes)=>{
  if(amount>=1){renderer.render(home,eyes);return}
  const {width,height}=renderer.domElement
  target.setSize(width,height)
  const oldTarget=renderer.getRenderTarget(),clear=renderer.autoClear
  try{
   renderer.setRenderTarget(target)
   renderer.render(home,eyes)
   renderer.setRenderTarget(oldTarget)
   renderer.render(world,camera)
   renderer.autoClear=false
   material.opacity=amount
   renderer.render(overlay,lens)
  }finally{renderer.autoClear=clear;renderer.setRenderTarget(oldTarget)}
 }
}
export function homeSet(){
 const scene=new T.Scene(),eyes=new T.PerspectiveCamera(56,16/9,.018,20)
 scene.background=new T.Color(0xffe4c5)
 scene.add(new T.HemisphereLight(0xffefd9,0xcba294,1.85))
 const sun=new T.DirectionalLight(0xffdf9b,2.52)
 sun.position.set(1.017,2.57,-3.71);sun.target.position.set(-.82,.83,-.42)
 sun.castShadow=true
 sun.shadow.mapSize.set(768,768)
 Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.1,far:9})
 sun.shadow.normalBias=.006
 const fill=new T.DirectionalLight(0xffeadc,.81)
 fill.position.set(.78,2,.93)
 scene.add(sun,sun.target,fill)
 const curtains=kitchen(scene),plate=breakfast(scene),phone=mobile(scene)
 const reader=new Actor({horns:false,styleHair:'crop',skin:'#d88d57',tunic:'#456578',cape:'#456578'})
 const mom=domesticMother()
 scene.add(reader.root,mom.root)
 reader.root.rotation.y=PI;reader.root.position.set(0,-.21,.021)
 const shadow=new T.MeshBasicMaterial({color:0x542d28,depthWrite:false,transparent:true,opacity:.224})
 const contactShadow=ball(scene,shadow,0,.769,0,.187,.003,.18)
 const mix=dissolve()
 const render=(renderer,world,camera,amount)=>mix(renderer,world,camera,amount,scene,eyes)
 function animate(t,voice,mouth=null){
  const E=(a,b)=>ramp(t,a,b),W=(a,b,len=.38)=>E(a,a+len)-E(b-len,b)
  const steps=E(.1,4.61),down=E(3.76,5.49),place=E(4.52,5.98),release=E(5.98,6.76)
  const near=E(6.26,8.26),ruffle=W(8.06,11.06,.733),turn=E(11.03,12.83),away=E(12.05,16.62)
  const laugh=W(11.53,12.94,.35),touch=sin(9.8*t)*W(8.71,10.54,.21)
  const look=E(.53,2.34),table=E(12.44,15.52)
  const weight=(x)=>Math.min(1,6*x,6*(1-x))
  const back=E(10.79,12.19)
  const move=weight(steps)+weight(near)+Math.max(weight(back),weight(away))
  const yaw=.114+1.009*steps+.17*near+1.85*turn
  const x=-1.145+.309*steps+.072*near-.39*back
  const z=-2.337+1.609*steps+.489*near-2.158*away
  mom.root.position.set(x,0,z);mom.root.rotation.y=yaw
  mom.update((1.83*steps+.489*near+.39*back+2.158*away)/1.12,{
   pose:'walk',move,wind:.075,clock:t,hipOffset:-.018*place*(1-release),stretchL:.11*place,stretchR:.147*ruffle,liftR:.029*ruffle,
   headPitch:.135+.241*W(4.02,6.84,.72)+.022*ruffle,headYaw:.27*W(.51,4.91,1)-.12*W(10.31,12.47),
   weight:.026*sin(2*t),lean:.16*W(4,6.8,.62)+.018*ruffle,headRoll:.02*sin(2*t)+.079*ruffle,
   gazeY:-.46*W(4,6.8)-.19-.29*ruffle,emotion:t<.74?'neutral':t<4.7?'curious':t<7.28?'neutral':t<11.7?'playful':'happy',
   talk:voice==='Mamá',mouth:voice==='Mamá'&&mouth!=null?mouth:voice==='Mamá'?undefined:0,browLift:W(.66,3.51,.64)+.9*W(9.56,11.36,.45),
   lh:[.212+.05*release,.886+.035*release,.323-.085*release,1-E(11.29,12.04),1.54+.08*release,.19,-1.986*release],
   rh:[-.267+.022*touch,1.315+.018*touch,.459-.013*touch,ruffle,1.062+.083*touch,.076,-2.95]
  })
  // El pulgar se desliza hacia el borde. La muñeca gira por fuera
  // mientras baja el plato, para que la palma quede libre sobre la mesa.
  const held=at(mom.left.grasp)
  const contact=held.clone().add(V(.143*sin(yaw),.012,.143*cos(yaw)))
  const onTable=V(-.071,.766,-.609)
  plate.position.copy(contact).lerp(onTable,place)
  plate.position.y+=.027*sin(PI*place)
  plate.rotation.y=.25*(1-place)
  if(place>0&&release<1){
   const rim=V(-.145-.043*place,-.012+.07*place,-.062*(1-place))
   const tilt=new T.Euler(1.54,-2.45*place,0)
   const handTarget=mom.root.worldToLocal(plate.position.clone().add(rim))
   const wrist=handTarget.sub(mom.left.grasp.position.clone().applyEuler(tilt))
   const rest=mom.root.worldToLocal(at(mom.left.hand))
   const q=mom.root.getWorldQuaternion(new T.Quaternion()).invert().multiply(mom.left.hand.getWorldQuaternion(new T.Quaternion()))
   const pole=mom.left.restPole.clone().lerp(V(.81,-.67,-.56),place*(1-release))
   armIK(mom.left,wrist.lerp(rest,release),pole,new T.Quaternion().setFromEuler(tilt).slerp(q,release))
  }
  contactShadow.position.set(plate.position.x,.769,plate.position.z)
  shadow.opacity=.21*place
  reader.update(t,{first:true,clock:t,storyPocket:false,talk:voice==='Viajero · recuerdo',mouth:voice==='Viajero · recuerdo'&&mouth!=null?mouth:voice==='Viajero · recuerdo'?undefined:0,
   rh:[-.203-.13*down,1.193-.158*down,.356-.07*down,1,.099+.52*down,.69,-1.36],
   lh:[.215,.991,.306,1,1.64,.09,.11]})
  const support=at(reader.right.grasp)
  phone.rotation.set(-.253-.49*down,-.191-.21*down,.083+.053*sin(2*t))
  phone.position.copy(support).add(V(-.062,.067,.001).applyQuaternion(phone.quaternion))
  for(const [j,c] of curtains.entries())c.rotation.x=.035*sin(2.18*t+j*.66)
  const eye=V(.012*ruffle+.007*laugh*sin(14*t),1.192+.008*sin(2.1*t)-.025*ruffle+.006*touch,.001+.003*touch)
  eyes.position.copy(eye)
  const aim=V(-.069,.936,-.726)
  aim.lerp(at(mom.head,0,-.097,.032),look*(1-table))
  aim.lerp(V(-.16,.867,-.693),.744*W(4.27,7.38,1.19))
  aim.lerp(V(-.011,.954,-.72),table)
  eyes.lookAt(aim)
  eyes.rotateZ(.015*sin(1.18*t)+.024*touch+.02*laugh*sin(14*t))
  eyes.fov=61+.79*sin(2*t)+11*near-15*table
  eyes.updateProjectionMatrix()
 }
 return {scene,eyes,reader,mom,plate,phone,animate,render}
}
