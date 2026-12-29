// Final del capítulo. La repetición recorre las mismas posiciones y gestos.
import * as T from 'three'
import {PI,V,at,group,box,cyl,ball,sin,cos} from './market.js'
import {route,wardrobe,audience,stageProps} from './bridgeScene.js'
import {contact} from './actor.js'
import {finaleCues} from './finalCues.js'
import {audienceProps,seating} from './auditorium.js'
import {finalCamera} from './finalCamera.js'
import {storyRoom} from './storyRoom.js'

export function stageTime(n,t){
 if(n<33)return t-(n===31?57:38)
 if(t<304.8)return t
 if(t<307.85)return 47.2-39.35*T.MathUtils.smoothstep(t,304.8,307.85)
 if(t<519.15)return Math.min(12.14,Math.round((t-300)*1e4)/1e4)
 return t<521.5?10.6+(t-519.15)*.68:32+(t-521.5)*.41
}
export function endSet(m,theatre){
 const root=group(m.p)
 const chairs=seating(theatre.root)
 const publicSet=audienceProps(m,theatre)
 const rope=group(root,-35.027,0,-31.731)
 cyl(rope,0xefbd75,0,2.337,0,.019,2.963)
 for(let j=0;j<6;j++)ball(rope,0xb3733d,0,.814+j*.018,0,.044,.024,.045)
 cyl(rope,0xefbb64,0,.736,0,.059,.096)
 const book=group(root)
 box(book,0x653446,0,0,-.012,.429,.31,.019)
 const ink=document.createElement('canvas');ink.width=768;ink.height=512
 const p=ink.getContext('2d')
 p.fillStyle='#ffe4a5';p.fillRect(0,0,768,512)
 p.strokeStyle='#b87938';p.lineWidth=6;p.strokeRect(17,17,734,478)
 p.textAlign='center';p.fillStyle='#4d2932'
 p.font='bold 46px Georgia,serif';p.fillText('EL PUENTE DE ALDREN',384,105)
 p.font='italic 40px Georgia,serif';p.fillText('¿Qué buscas al otro lado?',384,208)
 p.font='bold 70px Georgia,serif';p.fillText('Mi cena.',384,332)
 p.strokeStyle='#c82e23';p.beginPath();p.moveTo(220,355);p.lineTo(558,346);p.stroke()
 const map=new T.CanvasTexture(ink);map.colorSpace=T.SRGBColorSpace
 const sheet=new T.Mesh(new T.PlaneGeometry(.403,.284),new T.MeshBasicMaterial({map}))
 book.add(sheet)
 const table=group(root,-34.71,.412,-31.65)
 box(table,0x71402d,0,.671,0,.562,.052,.326)
 for(const s of [-1,1])for(const d of [-1,1])box(table,0x562c25,.21*s,.33,d*.106,.053,.662,.058)
 let room
 function reset(n){
  root.visible=n>=29
  book.position.set(-34.626,1.118,-31.658);book.rotation.set(-PI/2,0,.04)
  rope.position.y=0
  publicSet.root.visible=false
 }
 return {root,chairs,publicSet,book,rope,reset,get room(){return room??=storyRoom()}}
}
function stageCast(c,u,E,W){
 const {A,B,D,actor,extra,bridge:{show},end:{book,rope},time}=c
 const step=(a,name,keys,opts)=>{
  const {x,z,yaw,...walk}=route(u,keys,a.root.scale.y)
  if(a===A)actor(a,name,x,z,yaw,{...walk,...opts},.416)
  else extra(a,true,name,x,z,yaw,{...walk,...opts},.418)
  if(a.shadow)a.shadow.position.y=.432
 }
 const nod=W(-10.99,-9.38,.66)+W(-2.01,-.79,.49)
 const alarm=E(-43.45,-42.89),cross=E(9.17,10.61)
 const palm=W(105.58,116.1,1.53)+W(126.94,133.1,1)+W(211.6,214.6,.5)
 const cloth=E(193.37,194.22)-E(269,271.4)
 const tighten=W(255.97,261,.64)+W(246,252,1.25)
 const glance=W(-46,-42.93)+W(219,254,1.3)+W(256,269,1.3)
 const lean=.06*W(-38,0)+.071*W(30,31.47)
 const sideways=W(10.13,29.92,1.26)
 step(A,'Viajero',[
  [-57,-29.65,-30.93,-.66],[-44,-29.65,-30.93,-.66],[-42.28,-29.65,-30.93,-1.38],
  [9.33,-29.65,-30.93,-1.38],[10.63,-30.05,-30.96,-1.215],
  [28.72,-30.05,-30.96,-1.215],[30.14,-30.57,-30.96,-1.35],[41.28,-30.57,-30.96,-1.35],
  [43.34,-30.57,-30.96,-.44],[81,-30.57,-30.96,-.44],[90,-30.57,-30.96,-.91],
  [195,-30.57,-30.96,-.91],[201,-30.57,-30.96,-.04],[217,-30.57,-30.96,-.04],[225,-30.57,-30.96,-.28]
 ],{
  emotion:u<-43?'sad':u<-38?'surprised':u<10?'worried':u<31?'confused':u<192?'sad':'scared',
  lean,headPitch:.076+.23*nod+.31*palm+.132*sideways+.14*W(38,63,2)+.043*cos(time*1.83),
  headYaw:.23*glance+.94*sideways+.34*W(43,80,1.45)+.44*W(87,150,2)+.103*sin(time*.85)-.35*W(253.8,256.63),
  headRoll:.044*sin(time*1.53)+.086*W(38,61),gazeX:.18*sin(time*3.1)+.37*sideways,
  blink:W(-43.24,-42.88,.128)+W(29.94,30.24,.084)+W(193.25,193.53,.12),
  mouth:.193*W(-40,-38,.36),pupil:1-.29*alarm+.2*E(34,50),
  rh:[-.199,.941+.16*palm,.367,palm,1.78,.17],
  lh:[.235+.11*cloth,1.02+.25*cloth,.372,Math.max(palm,cloth,W(-40.56,-37.31)),1.21,.21+.65*tighten],
  stretchL:.108*cloth
 })
 // Se emplea la misma diadema atada en la parte 5, incluso al mirar hacia abajo.
 const done=(a,b)=>T.MathUtils.smoothstep(300,a,b)
 wardrobe({...c,u:300,E:done,W:(a,b,d=.4)=>done(a,a+d)-done(b-d,b)})
 contact(A,A.right,at(A.pocket),1-E(-44.5,-42.8)+W(-16.6,-10.7,.89),.58)
 const gust=W(192.74,194.05,.5)
 A.hood.rotation.x=-.081*gust
 A.hood.position.y=.026*gust
 contact(A,A.left,at(A.head,.311-.023*tighten,-.158+.039*gust,.236),cloth,.44)
 const cheers=W(41.79,63,1.5),clap=.164+.111*sin(time*18.7),good=W(235.53,244.24,1.41)
 extra(B,true,'Teo',-31.27,-28.64,2.48,{
  emotion:u<-38?'confused':u<29?'worried':'happy',headPitch:-.225+.058*sin(time*2)+.107*good,
  headYaw:.19+.38*cross+.075*sin(time*1.56),
  mouth:W(-45.39,-43.19,.29)*(.14+.52*Math.max(0,sin(u*11))),
  rh:[-clap-.158*good,1+.17*good,.374,cheers+good,.11+.88*cheers,.97*good],thumbR:good,
  lh:[clap,1,.365,cheers,1.01,.14]
 })
 const grasp=E(-29.33,-27.97)-E(53.57,55.29),lay=E(-33.1,-30.67)
 const scan=W(-51.4,-48.5,1.2)
 extra(D,true,'Lira',-34.72,-32.09,0,{
  headYaw:.73-.812*W(-54.42,-48.16,.73)-.14*lay+.145*sin(time*.9),
  headPitch:.414*W(-54,-48.43)+.26*W(-31,-28)-.071+.061*sin(time*1.87),
  emotion:u<-25?'surprised':u<30?'worried':'happy',lean:.122*W(-34,-30),
  rh:[-.27,1.06,.34,1,1.51,.88],lh:[.18,.95,.385,1-lay,1.55,.5]
 },.418)
 book.position.set(-34.626,1.426-.308*lay,-31.658)
 book.rotation.set(-.8-.771*lay,.1*(1-lay),.04)
 contact(D,D.left,at(book,.146-.077*scan,-.06,.01),1-lay,1.69)
 rope.position.y=-.072*grasp
 contact(D,D.right,at(rope,0,1.377,0),grasp,1.27)
 show.families.forEach((g,i)=>{
  g.position.x=-3.89+1.48*i
  g.position.y=-.016+.079*(1-lay)+.022*cos(time*3.8)*(1-lay)
  g.rotation.z=.08*(1-lay)*sin(time*3.11+i)
  if(!i)contact(D,D.right,at(g,0,.928,-.058),1-lay,1.4)
 })
}
function aldren(c,u,E,W){
 const {kit,bridge:{show},extra,time}=c
 const {a,cape,wig}=show.daro
 const hide=W(-39.96,.98,1.13),signal=W(-26.99,-23.13,.67)
 const turn=E(1.6,4.83),tap=E(7.25,8.03)-E(9.12,9.74)
 const rap=[8.19,8.61,9.03].reduce((k,s)=>k+W(s-.157,s+.157,.157),0)
 const stop=E(29.53,30.12),declaim=W(31.94,41.52,1.11)
 const play=E(44,46)
 const {x,z,yaw,...walk}=route(u,[
  [-57,-31.98,-30.9,1.49],[-40.8,-31.98,-30.9,1.49],[-38,-30.68,-30.98,1.52],
  [-1.8,-30.68,-30.98,1.52],[.84,-31.17,-31.18,1.23],[5.32,-31.89,-31.27,.36],
  [9.22,-31.89,-31.27,.36],[10.89,-32.19,-31.15,-.38],[12.91,-32.19,-31.15,.52],
  [28.54,-32.19,-31.15,.52],[30.04,-31.68,-30.94,1.49],[41,-31.68,-30.94,1.49],
  [44,-31.81,-30.96,.44]
 ],a.root.scale.y)
 extra(a,true,'Daro',x,z,yaw,{...walk,
  emotion:u<-30?'confused':u<1?'worried':u<29?'playful':'determined',
  headPitch:.1+.261*W(9,29)+.058*sin(time*2.74)+.224*hide,
  headYaw:-.04*hide+.49*W(10,29)-.715*W(34,42)+.28*sin(time*.91)-.81*signal,
  lean:.067*hide+.2*stop-.16*play+.04*sin(time*1.6),hipOffset:-.224*(stop-play),
  lh:[.215+.128*hide,.96+.369*hide+.081*turn-.242*stop,.369,1,.54,.94],
  stretchR:.143*signal,liftR:.04*signal,pointR:signal,
  rh:[-.33+.561*hide+.443*tap-.24*signal,.951+.222*signal+.41*declaim+.05*sin(time*3.2),.327+.235*signal,1,.45-.46*signal,.91]
 },.418)
 a.shadow.position.y=.433
 cape.rotation.x=.34+.076*cos(3*time)+.21*walk.move
 wig.rotation.z=-.029+.041*walk.move*sin(time*7)
 const {shield,sword}=kit
 shield.visible=sword.visible=show.shield.visible=show.patch.visible=true
 const knock=at(a.root,.087,1.033,.462)
 const pivot=at(a.root,.235-.59*hide,1.02+.249*hide-.718*stop+.567*play,.434)
 shield.position.copy(pivot.lerp(knock,tap))
 shield.rotation.set(.056,yaw-.22-1.22*hide,.14*hide)
 shield.scale.setScalar(1.13)
 contact(a,a.left,at(shield,0,0,-.083),1,.56)
 contact(a,a.right,at(shield,-.13-.193*(1-rap),.086,-.067),tap,.69)
 sword.position.copy(at(a.right.grasp))
 sword.rotation.set(1.52+1.391*W(-41,4,.98)-1.42*declaim-.923*tap+.21*play*sin(time*1.52),yaw,-.36+.81*turn+.39*tap+.38*hide+.367*play*cos(time*.88)+.91*stop,'YXZ')
}
function crowd(c,u,E,W){
 const {theatre,sp,time,m}=c
 const [kid,heckler,mother,son,friend,niece,gran,lady]=theatre.spectators
 const done=(a,b)=>T.MathUtils.smoothstep(300,a,b)
 const toLift=W(-37.45,-3,.9)
 function perform(a,yes,role,x,z,yaw,s,y){
  const j=theatre.spectators.indexOf(a)
  const cheer=W(41.8+.082*j,66+.22*j,1.3)
  const reply=W(28.46,30.13,.23)
  s.headYaw=(s.headYaw||0)+.114*sin(time*.73+j)+.35*W(-37.8,-34.72,.91)*(j%2?1:-1)
  s.emotion=u<-35?'confused':u<28?'curious':'happy'
  if(a===kid){role='Niño del libreto';s.headYaw+=.92*W(-57,-54,.51)}
  if(a===friend){s.headPitch+=.67*W(173,193,1.92);s.lean+=.32*W(187.3,192,1.74)}
  if(a===m.elf)x+=.64*toLift
  if(a===lady){
   const stand=E(-37.6,-35.7)-E(-6,-3)
   s.lean=.24*toLift;s.hipOffset=-.17*sin(stand*PI);s.rh=[-.293,.54+.31*stand,.14,toLift,1.47,.71]
  }
  if(a===niece){s.armR=2.33*W(53,59);s.headRoll=.21*sin(time*2.9)}
  if(a===gran)s.mouth=W(54,58)*(.27+.12*sin(time*18))
  if(a===heckler)s.armR=2.16*(W(48,51)+W(254,256))
  if(cheer&&a!==mother&&a!==son&&a!==friend&&a!==niece){
   const x=.172+.113*sin(time*(15+j*.46)+j)
   s.rh=[-x,.98,.374,cheer,1.16,.18];s.lh=[x,.98,.374,cheer,1.14,.17]
  }
  if(sp==='Público'&&a!==son){role='Público';s.mouth=.62*reply}
  c.extra(a,yes,role,x,z,yaw,s,y)
 }
 audience({...c,u:300,t:76,E:done,W:(a,b,d=.4)=>done(a,a+d)-done(b-d,b),quality:'medium',extra:perform})
 const stroke=W(41,46.35,1.5)
 contact(mother,mother.right,at(son.head,.053+.063*cos(time*4),.137,-.126),stroke,.96)
}
export function finale(c){
 const {n,t,f,end,bridge:{show},theatre}=c
 const s=finaleCues[n-31],j=s.shots.findLastIndex(([a])=>t>=a)
 const [start,,key]=s.shots[j]
 const p=(t-start)/((s.shots[j+1]?.[0]??s.duration)-start)
 const u=stageTime(n,t),E=(a,b)=>T.MathUtils.smoothstep(u,a,b),W=(a,b,d=.43)=>E(a,a+d)-E(b-d,b)
 f.take=key
 stageProps(show,300+u+57)
 theatre.chair.position.x-=2.08
 theatre.chest.position.set(-27.96,.4,-32.155)
 stageCast(c,u,E,W)
 aldren(c,u,E,W)
 crowd(c,u,E,W)
 end.publicSet.place(c,u)
 if(n===33&&(t>=323.72&&t<519.15||t>=539.63&&t<561.68||t>=584.53)){
  f.room=end.room
  end.room.animate(c,key,p)
 }else finalCamera(c,key,p,u)
 if(n===33){
  f.dark=T.MathUtils.smoothstep(t,577.5,584.53)*(1-T.MathUtils.smoothstep(t,584.53,586.26))+T.MathUtils.smoothstep(t,615,620.84)
 }
}
