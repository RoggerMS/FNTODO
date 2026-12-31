// Recuerdo privado del caballerito y cuarto del lector. Solo las ilustraciones
// impresas son planas. Las hojas doblan sobre el lomo al pasar y al rebobinar.
import * as T from 'three'
import {at,PI,group,box,cyl,ball,ring,V,sin,cos,glow} from './market.js'
import {batch} from './theatre.js'
import {readers,seat} from './auditorium.js'
import {contact,Actor} from './actor.js'
import {print} from './illustrations.js'

const plank=0x61352c,honey=0xb97239,brass=0xe9aa4e,blue=0x364b70,linen=0xf4dfbf
function bedroom(scene){
 const root=group(scene),wood=group(root)
 for(let j=-10;j<=10;j++){
  box(wood,j%2?0x6b4b46:0x69443a,j*.32,-.039,0,.317,.078,5.9)
  box(wood,0x895039,j*.32,1.7,-1.612,.318,3.4,.14)
 }
 for(let j=-2;j<=2;j++)box(wood,plank,j*1.416,1.57,-1.483,.184,3.15,.19)
 for(let i=0;i<3;i++)box(wood,plank,0,.42+i*1.36,-1.49,6,.105,.12)
 const frame=group(wood,-.424,.53,.477)
 box(frame,plank,0,-.089,.08,1.36,.174,2.09)
 box(frame,honey,0,-.04,.08,1.38,.042,2.11)
 for(const s of [-1,1])for(const d of [-1,1]){
  const h=d===1?.74:1.57
  box(frame,plank,s*.655,h/2-.53,.05+d,.108,h,.11)
  ball(frame,brass,s*.655,h-.49,.05+d,.085)
 }
 for(let j=0;j<4;j++)box(frame,honey,0,j*.175+.16,-.875,1.28,.167,.098)
 box(frame,linen,0,.061,0,1.235,.181,1.93)
 ball(frame,linen,-.067,.339,-.665,.545,.37,.139).rotation.x=-.43
 box(frame,blue,0,.149,.593,1.306,.18,.937)
 for(let j=-5;j<=5;j++)box(frame,0x4a6987,j*.114,.243,.64,.011,.011,.752)
 for(const s of [-1,1]){
  box(frame,0xd5a35b,s*.546,.249,.647,.032,.023,.733)
  box(frame,0x447888,s*.622,.016,.621,.084,.331,.837)
 }
 seat(wood,1.786,.026,-.9,.465,.738,.661)
 seat(wood,.53,0,-.54,.416)
 box(wood,plank,-1.58,.644,-.039,.662,.083,.652)
 for(const s of [-1,1])for(const i of [-1,1])box(wood,honey,-1.58+s*.254,.316,-.039+i*.26,.062,.637,.062)
 cyl(wood,brass,-1.51,.699,.027,.165,.031)
 cyl(wood,linen,-1.51,.855,.027,.059,.281)
 cyl(wood,0x2d1632,-1.51,1,.027,.006,.051)
 for(let i=0;i<4;i++)box(wood,[0x6c354b,0xb0813d,0x334869,0x833e22][i],-1.69,.703+.042*i,-.16,.211,.041,.29).rotation.y=i*.09
 const window=group(root,-.697,1.798,-1.392)
 box(window,glow(0x303e79),0,0,0,1.142,1.062,.058)
 ball(window,glow(0xffefc4),-.243,.211,.036,.157,.157,.015)
 for(let i=0;i<17;i++)ball(window,glow(0xf8e4bd),.494*sin(i*1.79),.465*cos(i*.64),.04,.009)
 for(const s of [-1,0,1]){
  box(window,honey,.531*s,0,.075,.062,1.16,.09)
  box(window,plank,0,.526*s,.076,1.17,.058,.083)
 }
 for(let j=0;j<5;j++)box(wood,j%2?0x972d38:0x571f36,-1.47+j*.084,1.696,-1.098,.115,1.42,.066+.026*cos(j))
 batch(wood)
 const flame=ball(root,glow(0xffcc41),-1.51,1.064,.027,.034,.084,.034)
 ball(root,glow(0xfff8af),-1.51,1.044,.042,.023,.052,.023)
 const light=new T.PointLight(0xffa749,3.8,5,1.6)
 root.add(light);light.position.set(-1.28,1.22,.32)
 const cloth=group(root,-.437,.773,.192)
 for(let i=-6;i<=6;i++)ball(cloth,i%2?0x406086:0x456285,i*.094,0,.082,.136,.197+.021*cos(i),.225)
 for(let j=-6;j<=6;j++)ball(cloth,0xf9d07b,j*.091,.134,.173,.078,.024,.033)
 batch(cloth)
 return {root,light,flame,cloth}
}
function volume(parent){
 const root=group(parent,-.032,.997,.768)
 root.rotation.set(-1.213,PI,0,'YXZ')
 box(root,0x802537,0,0,-.053,1.185,.761,.076)
 box(root,0xecd0a1,0,0,-.017,1.148,.717,.044)
 for(const side of [-1,1])box(root,brass,.559*side,0,-.051,.041,.761,.082)
 // Un filo de luz entre los tablones aparece al descorrer el cerrojo.
 const edge=box(root,glow(0xffe5a3),-.054,0,.033,.002,.64,.001)
 const sheets=[],cache=new Map()
 for(let i=0;i<3;i++){
  const geo=new T.PlaneGeometry(.57,.712,26,1)
  const pos=geo.attributes.position,uv=geo.attributes.uv
  const side=i===0?-1:1
  for(let j=0;j<pos.count;j++){
   const q=uv.getX(j)
   pos.setX(j,pos.getX(j)+side*.285)
   pos.setZ(j,.007+.024*sin(q*PI))
   uv.setX(j,(q+(side>0?1:0))/2)
  }
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
  root.add(mesh);sheets.push(mesh)
 }
 const pages=[[0,'cover'],[334.71,'town'],[360.52,'guard'],[384.45,'boy'],[397,'hands'],
  [419,'father'],[442.26,'bolt'],[455.27,'trees'],[469.62,'ruin'],[539.63,'manga'],
  [584.53,'ruin'],[590.36,'trees'],[592.44,'bolt'],[594.55,'father'],[596.89,'town'],
  [601.06,'guard'],[604.71,'boy'],[611.41,'hands']]
 function turn(t){
  const i=pages.findLastIndex(([a])=>a<=t),[a,name]=pages[i]
  edge.visible=t>=451.61&&t<455.28
  edge.scale.x=.001+.021*T.MathUtils.smoothstep(t,451.61,452.94)
  const reverse=t>=590.36
  const progress=!i||[539.63,584.53].includes(a)?1:T.MathUtils.smoothstep(t,a,a+.83)
  const old=pages[Math.max(0,i-1)][1]
  const [left,right,leaf]=sheets
  leaf.visible=progress<1
  const paint=(mesh,id)=>{
   if(!cache.has(id))cache.set(id,print(id))
   mesh.material.map=cache.get(id)
   mesh.material.map.userData.tick?.(t)
  }
  paint(left,!reverse&&leaf.visible?old:name)
  paint(right,reverse&&leaf.visible?old:name)
  if(leaf.visible){
   paint(leaf,progress>.5?(reverse?old:name):(reverse?name:old))
   leaf.rotation.y=-PI*(reverse?1-progress:progress)
   leaf.position.z=.043*sin(progress*PI)+.017
   const uv=leaf.geometry.attributes.uv
   for(let j=0;j<uv.count;j++){
    const x=(j%27)/26
    uv.setX(j,(1+(leaf.rotation.y<-PI/2?-x:x))/2)
   }
   uv.needsUpdate=true
  }
  return name
 }
 return {root,turn}
}
function desk(scene){
 const room=group(scene)
 box(room,0x613624,0,.907,.75,2.43,.116,1.44)
 for(let k=0;k<6;k++)box(room,k%2?0x696087:0xba6347,.887,.998+.058*k,.95,.39,.053,.478).rotation.y=.092*cos(k)
 box(room,0x343044,-.77,.982,.633,.223,.026,.384).rotation.y=-.17
 box(room,0x25263d,-.77,.994,.633,.197,.016,.353).rotation.y=-.17
 cyl(room,linen,-.776,1.079,1.165,.121,.232)
 ring(room,linen,-.889,1.102,1.166,.082)
 cyl(room,0x5e331d,-.776,1.196,1.165,.102,.007)
 const reader=new Actor({styleHair:'crop',horns:false,skin:'#ba7048'})
 room.add(reader.root);reader.root.position.set(0,.172,.024)
 return {room,reader}
}
// Centro de interés local del pliego, distancia y recorrido de cámara.
const windows={
 cover:[.276,0,.728],village:[0,0,.832],mill:[-.227,.021,.491],gate:[.013,-.135,.467],
 winter:[0,0,.823],guard:[-.229,.037,.524],lantern:[-.184,-.105,.349],
 stranger:[-.119,.012,.927],feet:[-.211,-.198,.343],hands:[-.079,-.076,.568],scarf:[-.29,-.117,.394],
 father:[0,0,.821],window:[.197,.014,.424],bolt:[.115,-.045,.684],iron:[.193,-.07,.4],
 opening:[.061,-.074,.613],trees:[0,0,.858],horde:[.145,.033,.477],fallen:[-.279,-.17,.349],
 ruin:[0,0,.863],ash:[-.197,.049,.523],manga:[0,0,1.056],title:[0,.208,.714],panel:[-.242,-.017,.536],ashes:[.242,-.03,.582],
 back:[0,0,.832]
}
export function storyRoom(){
 const scene=new T.Scene(),bed=bedroom(scene)
 scene.background=new T.Color(0x39263b)
 const light=new T.DirectionalLight(0xffca91,1.64)
 light.position.set(1.9,3,2.8)
 const moon=new T.DirectionalLight(0x9bbaff,1.6)
 moon.position.set(-1,2,-3)
 scene.add(new T.HemisphereLight(0xffebc9,0x784d84,1.06),light,moon)
 const {child,mom,helm}=readers(bed.root)
 const {reader,room}=desk(scene),book=volume(scene)
 // El casco se quita para dormir y descansa en el asiento, separado del niño.
 bed.root.add(helm)
 helm.position.set(1.763,.632,.047);helm.scale.setScalar(.674);helm.rotation.set(.03,-.714,.056)
 child.shadow.visible=mom.shadow.visible=false
 function animate({t,sp,speaking,shot,path,mouth},key,p){
  const manga=t>=539.63&&t<561.68
  const black=t>=620.84
  room.visible=manga
  bed.root.visible=!manga&&!black&&!windows[key]
  book.root.visible=!black
  if(black){
   scene.background.set(0)
   shot(V(0,1,2),V(0,1,0))
   return
  }
  scene.background.set(0x39263b)
  const E=(a,b)=>T.MathUtils.smoothstep(t,a,b),W=(a,b,d=.4)=>E(a,a+d)-E(b-d,b)
  const tap=[382.48,382.9,383.32].reduce((v,a)=>v+W(a-.18,a+.18,.18),0)
  const fret=W(383.23,418,1.35)+W(477,492,1.22)
  const stroke=W(512.12,517.45,1.13)
  const parent=E(490,494)
  const show=W(381.31,383.95)
  const smile=E(515.82,517.26)
  const tick=sin(t*5.3)+.38*sin(t*7.4)
  bed.light.intensity=3.06+.18*tick
  bed.flame.scale.y=.086+.012*tick;bed.flame.rotation.z=.1*sin(t*4.5)
  bed.cloth.position.y=.769+.18*fret+.012*sin(t*2.71+.23*sin(t))
  book.root.position.set(-.032,manga?1.061:.997,manga?.722:.768-.101*show)
  book.root.rotation.x=manga?-1.56:-1.213-.086*show
  book.turn(t)
  if(manga){
   reader.update(t,{first:true,clock:t,storyPocket:false,lean:.24,stretchR:.14,stretchL:.14})
   for(const d of [reader.right,reader.left])contact(reader,d,at(book.root,-d.i*.536,-.202,.018),1,1.42)
  }else{
   child.root.position.set(-.349+.065*stroke,.687,-.035)
   child.root.rotation.y=.282
   child.update(t,{seated:1,clock:t,headPitch:.298-.456*parent-.083*smile+.043*tick,
    headYaw:.058+.681*parent+.039*sin(2.77*t),lean:.103-.19*fret,headRoll:.069*sin(t*2),
    emotion:fret?'worried':smile?'happy':t<334||t>492?'curious':'determined',eyesOpen:1-.22*stroke,
    talk:speaking&&sp==='Caballerito',mouth:speaking&&sp==='Caballerito'&&mouth!=null?mouth:undefined,storyPocket:false,curl:.64})
   for(const d of [child.right,child.left])contact(child,d,at(bed.cloth,d.i*.176,.129,.051),1,1.49)
   mom.root.position.set(.506-.09*stroke,0,.023)
   mom.root.rotation.y=-.56-.253*stroke
   mom.update(t,{clock:t,seated:1,hipOffset:.416/.959,crate:true,footR:[-.12,.091,.446],footL:[.12,.091,.446],
    lean:.178+.13*stroke,headPitch:.254-.161*parent+.043*sin(t*2.7),
    headYaw:-.077-.49*parent+.089*sin(t*.87),headRoll:.047*cos(t*1.71),
    talk:speaking&&sp==='Madre del caballerito',mouth:speaking&&sp==='Madre del caballerito'&&mouth!=null?mouth:undefined,emotion:t<334||t>489?'happy':'curious',
    stretchR:.15*(stroke+show),liftR:.075*stroke,curl:.24+.73*show,stretchL:.089,storyPocket:false})
   const hair=at(child.head,.288-.074*E(513.1,515.61),.182+.026*sin(t*4),.045)
   const lid=at(book.root,-.273,-.234+.083*show,.012+show*(.088+.102*(1-tap)))
   contact(mom,mom.right,lid.lerp(hair,stroke),1,1.46)
   contact(mom,mom.left,at(book.root,-.539,-.211,.019),1,1.56)
  }
  const k=at(child.head),a=at(mom.head),pan=T.MathUtils.smoothstep(p,0,1)
  function close(point,x,y,z,angle=43,dy=-.057){
   shot(point.clone().add(V(x,y,z).multiplyScalar(1.06-.112*pan)),point.clone().add(V(0,dy,0)),angle)
  }
  switch(key){
   case 'chair':return close(at(helm,0,.173,0),-.567,.217,1.142,46)
   case 'bed':return close(path(k,a,.493),-.164+.312*pan,.25,2.32,46,-.23)
   case 'boyBed':return close(k,.665,.126,1.063,39,-.082)
   case 'reader':return close(a,-1.07,.091,1.064,41,-.046)
   case 'stroke':return close(path(k,a,.391),.085,.16,1.652,44)
   case 'bookKnock':return close(at(book.root,-.274,-.151,.068),-.157,.37,.558,44,.025)
  }
  const [x,y,d]=windows[key]
  const target=at(book.root,x+.038*(pan-.5),y,.012)
  const eye=at(book.root,x+.038*(pan-.5),y-.132,d*(1.055-.127*pan))
  shot(eye,target,48)
 }
 return {scene,animate,book,bed,child,mom,helm,desk:room}
}
