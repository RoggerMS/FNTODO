import * as T from 'three'
import {butterfly} from './butterfly.js'
import {alleyTravel} from './director.js'
import {DX,V,put,at,group,ball,box,cyl,line,PI,sin,cos} from './market.js'

// Se detiene al oír al viajero. La cola recorre el mismo arco que el cuerpo
// unos pasos antes, incluso si se entra en el plano a mitad de la carrera.
function alleyRat(parent){
 const root=group(parent),body=group(root),face=group(body,0,.111,.137)
 const fur=0x4c3d4d,cream=0xc29284,pink=0xea938a,feet=[],tail=[]
 ball(body,fur,0,.105,0,.094,.092,.178)
 ball(body,cream,0,.063,.052,.079,.047,.128)
 ball(face,fur,0,.008,.006,.076,.074,.097)
 ball(face,cream,0,-.014,.065,.056,.045,.071)
 ball(face,pink,0,-.014,.134,.018)
 for(const side of [-1,1]){
  ball(face,fur,side*.063,.06,-.021,.042,.05,.023)
  ball(face,pink,side*.063,.061,-.009,.031,.036,.015)
  ball(face,0x171221,side*.052,.022,.064,.015)
  ball(face,0xfff6eb,side*.055,.028,.075,.004)
  for(const a of [-1,1])box(face,cream,side*.073,-.015,.097,.101,.003,.003).rotation.y=a*.32
  for(const d of [-1,1]){
   const paw=group(root,side*.056,0,d*.101)
   ball(paw,fur,0,.058,0,.03,.042,.039)
   ball(paw,pink,0,.023,.019,.022,.016,.044)
   feet.push({paw,side,d})
  }
 }
 for(let i=0;i<16;i++)tail.push(cyl(root,0xc98282,0,0,0,.012-.00052*i,1))
 const shade=new T.MeshBasicMaterial({color:0x281829,transparent:true,opacity:.39,depthWrite:false})
 ball(root,shade,0,.013,0,.129,.004,.21)
 function run(t){
  const E=(a,b)=>T.MathUtils.smoothstep(t,a,b)
  const angle=1.58-.61*E(11.93,12.85)-2.11*E(13.23,15.26)-1.56*E(15.26,16.08)
  const stride=angle*20,look=E(12.61,12.91)-E(13.14,13.45)
  root.position.set(1.58*sin(angle),0,.37+1.58*cos(angle))
  root.rotation.y=angle-PI/2
  body.position.y=.012*(1+sin(stride))
  face.rotation.set(-.39*look+.08*cos(stride),-.86*look,0)
  for(const {paw,side,d} of feet){
   paw.position.z=d*(.101+.039*side*cos(stride))
   paw.position.y=.036*Math.max(0,side*d*sin(stride))
  }
  let a=V(0,.092,-.123)
  tail.forEach((part,j)=>{
   const u=(j+1)/tail.length
   const b=V(.053*sin(6*u+8*t)*u-.076*u*u,.026+.066*(1-u)**5,-.123-.347*u)
   line(part,a,b);a=b
  })
 }
 return {root,run}
}

// Elementos pequeños de la apertura. La geometría de las calles sigue compartida.
function props(m){
 const all=m.arrival=group(m.p),g=m.stream=group(all,-.31,0,.63)
 m.rat=alleyRat(all)
 m.butterfly=butterfly(all)
 box(g,0x302135,0,.016,0,.57,.018,.17)
 box(g,0x3486a6,0,.026,0,.53,.006,.13)
 for(let i=-2;i<=2;i++)box(g,0x66575e,.105*i,.033,0,.024,.021,.18)
 m.ripples=Array.from({length:6},()=>ball(g,0x88d3e4,0,.031,0,.028,.003,.007))
 const mud=new T.MeshStandardMaterial({color:0x503f41,roughness:.27})
 ball(all,mud,-.43,.008,-.23,.343,.018,.367)
 for(let j=0;j<11;j++){
  const a=j*2.4
  ball(all,mud,-.43+.30*cos(a),.01,-.23+.32*sin(a),.058+.037*cos(j),.009,.05+.03*sin(j))
 }
 // El borde de luz y el reflejo viajan con la gota al caer.
 const white=new T.MeshBasicMaterial({color:0xe5fbff})
 ball(m.drip0,white,.21,.53,.57,.21,.21,.23)
 m.spray=Array.from({length:8},(_,j)=>ball(all,j%3?0x8dccf2:white,0,0,0,.01))
 m.silt=Array.from({length:9},(_,j)=>ball(all,j%2?0x94725c:0x644f46,0,0,0,.01))
 const rings=new T.TorusGeometry(1,.023,5,40)
 m.rings=Array.from({length:2},()=>{
  const mat=new T.MeshBasicMaterial({color:0xe8d9c3,transparent:true,depthWrite:false})
  const r=new T.Mesh(rings,mat)
  r.rotation.x=PI/2;all.add(r);return r
 })
 ball(all,0x566077,-.32,.009,.39,.42,.013,.24)
 ball(all,0x596684,.13,.01,-6.75,.57,.019,.86)
 for(let i=0;i<6;i++)ball(all,0x8a97a7,.36*sin(34*i),.028,-6.75+.39*sin(47*i),.066,.003,.015)
 const broken=group(all,.94,0,-5.38)
 for(let i=-1;i<=1;i++){
  box(broken,0x87543a,.28,.105+.17*(i+1),0,.064,.14,.6)
  box(broken,0xad744f,.036,.12+.07*(i+1),.3,.52,.147,.038).rotation.z=.36
  box(broken,0x976342,.036,.105+.17*(i+1),-.3,.57,.14,.038)
 }
 box(broken,0xd2a062,-.19,.42,-.26,.058,.73,.068).rotation.z=.28
 box(broken,0xb18259,-.28,.054,.33,.72,.06,.12).rotation.y=.72
 const ears=m.beast=group(all)
 for(const side of [-1,1]){
  ball(ears,0x905132,side*.269,.244,.019,.117,.137,.089)
  ball(ears,0xbd7543,side*.269,.244,.068,.08,.088,.053)
 }
 ball(ears,0xd89354,0,-.104,.32,.193,.118,.103)
 ball(ears,0x381b27,0,-.075,.418,.063,.034,.032)
 const crates=m.crates=group(all)
 for(let j=0;j<3;j++){
  const q=group(crates,0,.254*j,0);q.rotation.y=sin(j*3.64)*.28
  box(q,0x9e603e,0,0,0,.57,.245,.42)
  for(const i of [-1,1]){
   box(q,0xe0a458,.25*i,0,0,.044,.255,.43)
   box(q,0xd18a49,0,0,.215*i,.55,.041,.016).rotation.z=.34
  }
 }
}

export function intro(ctx){
 const {n,t,m,prop}=ctx
 if(!m.arrival)props(m)
 m.arrival.visible=true
 m.rat.root.visible=false
 m.butterfly.root.visible=false
 for(const g of m.spray)g.visible=false
 for(const g of m.rings)g.visible=false
 for(const g of m.silt)g.visible=false
 m.sheet.position.y=3.26
 m.crates.visible=m.beast.visible=false
 m.ripples.forEach((g,j)=>{g.position.x=-.24+((t*.27+.217*j)%.48);g.position.z=.047*sin(t*3+j)})
 prop.root.visible=false
 if(n===1)establish(ctx)
 if(n===2)discover(ctx)
 if(n===3)recording(ctx)
 if(n===4)departure(ctx)
}

function establish({t,A,m,f,actor,L,I,E,W,cam}){
 const fall1=E(8.77,8.94),fall2=E(13.39,13.52)
 const tense=W(8.8,9.54,.22)+W(13.38,13.92,.11)
 const state={hood:true,pose:'lie',groundFold:1,emotion:t<13.48?'tired':'surprised',
  sleep:1-.78*E(9.02,9.58)+.72*E(10.55,12.05)-.94*E(13.42,13.73),
  headYaw:-.19-.28*fall1+.19*E(9.08,10.14)+.63*fall2-.64*E(14.7,15.78),
  headPitch:.17*tense,eyesOpen:t<13.4?.61:1.15,wind:1.6,scrunch:tense}
 actor(A,'Viajero',0,0,0,state)
 m.sheet.visible=true
 m.sheet.rotation.x=.22*sin(t*2.4)
 m.sheet.position.z=6+.16*sin(t*2.4)
 m.leaves.forEach((g,j)=>{g.visible=t<6;put(g,.36+1.3*sin(t*.91+j*2),.082+.064*sin(t*4+j),2.2+j*2+t*1.26);g.rotation.y=3*t})
 const face=at(A.head,0,0,.273),impact=at(A.head,t<11?-.08:.095,-.052,.345)
 const v=t-(t<11?8.8:13.4)
 m.drip0.visible=v>=-.62&&v<.31
 m.drip0.position.copy(impact)
 m.drip0.position.y+=v<0?.83*(1-((v+.62)/.62)**2):.014
 m.drip0.scale.set(.025,.056-.043*E(t-v-.02,t-v+.05),.025)
 if(v>0){m.drip0.position.x-=v*.29;m.drip0.position.z+=v*.15}
 m.spray.forEach((g,j)=>{
  const q=v/(.16+.034*(j%4))
  if(q<=0||q>=1)return
  const r=.022+.108*q,a=j*2.4
  g.visible=true
  g.position.copy(impact).add(V(r*cos(a),.012+.244*q*(1-q),r*sin(a)))
  g.scale.setScalar((.008+.002*(j%3))*(1-q*q))
 })
 if(t<8){
  m.butterfly.animate(t)
  alleyTravel(t,cam,face)
 }else{
  const u=E(8,12.54),j=E(13.4,13.67)-E(13.67,14.3),k=E(14.79,15.8)
  cam(-.48+.67*u+.073*j-.43*k,1.92-.25*u+.126*j-.26*k,.18-.21*u-.235*k,face,48+4*j+4*k)
 }
}

function discover({t,A,m,f,camera,actor,I,L,E,W,cam,shot,path}){
 const slip=W(.84,2.45,.37),rise=E(8.64,10.12),getUp=E(47.78,49)
 const look=.94*W(11.94,14.4,.69)-.96*W(14.37,16.44,.66)
 const sky=W(15.78,20.38,.93),think=W(20.91,30.12,1.1),rub=W(33,35.5,.65)
 const inspect=W(34.84,40.9,.77),down=W(38.56,44,.99),touch=W(42.54,45.93,.74)
 const state={hood:true,pose:t<10.12||t>=47.78?'wake':'sit',
   emotion:t<8.65?'confused':t<18?'surprised':t<29?'worried':t<36?'confused':t<44?'surprised':'happy',
   sleep:0,headYaw:look+.38*W(4.9,8.73)+.086*cos(t*1.26)-.19*think,
   headPitch:.14+.03*sin(1.67*t)-.78*sky+.14*think+.24*down+.13*inspect,
   gazeY:.63*sky-.73*down,gazeX:look-.49*think,lean:.083*think-.076*sky,
   blink:W(33.34,34.21,.16)||undefined}
 if(t<10.12){
  state.phase=.64+.34*E(.2,1.85)+.68*rise
  state.groundFold=1-rise
  state.rh=[-.401-.135*slip,.07,-.256+.118*slip,1-rise,1.57,.068,-PI,-.18]
  // El guante desplaza una pequeña lámina de barro en la dirección del resbalón.
  m.rings.forEach((r,j)=>{
   const q=L(1.04+.115*j,1.64+.19*j)
   r.visible=q>0&&q<1
   put(r,-.55,.027-.004*q,-.099)
   r.scale.setScalar(.037+.148*q)
   r.material.opacity=.45*sin(PI*q)*(1-q)
  })
  m.silt.forEach((g,j)=>{
   const q=L(.978+.024*j,1.331+.034*j),a=.48+.26*j
   g.visible=q>0&&q<1
   put(g,-.536+.164*q*cos(a),.021+(.17+.026*(j%4))*q*(1-q),-.087+.184*q*sin(a))
   g.scale.setScalar((.008+.002*(j%4))*sin(PI*q))
  })
 }else if(t>=47.78)state.phase=1.66+1.28*getUp
 if(think)state.rh=[-.384,.84,.16,think,.28,.31]
 if(rub)state.rh=[-.192,.84,.388,rub,.33,.16]
 if(inspect){
  const curl=.055+.73*W(36.95,37.97,.42)+.49*W(38.26,39.17,.42)
  state.rh=[-.213,.669+.066*sin(3*t),.39,inspect,.065+.14*cos(3*t),curl,-.28+.28*sin(2.8*t),.09]
  state.lh=[.199,.649+.046*sin(2*t),.43,inspect,.088-.14*cos(2*t),curl,.26+.24*cos(2.8*t),-.09]
 }
 if(touch){
  state.lh=[.246,.422,.192,touch,.81,.49,.57]
  state.pinchL=touch
 }
 actor(A,'Viajero',0,0,0,state)
 function eyes(p,q,fov,roll=0){
  A.head.visible=false;f.s.first=true;shot(p,q,fov)
  camera.rotateZ(roll)
 }
 if(t<8.65){
  // Mirar por el exterior de la manga. La mirada sigue a los dedos
  // con un pequeño retraso y después se eleva hasta el muro.
  const h=E(2.21,5.73),follow=W(.956,2.58,.38)
  const p=V(-.61-.051*slip+.24*h,.509+.13*h-.038*slip,-.315+.075*h)
  const q=V(-.43-.082*follow,.052,-.18+.087*follow)
  const direction=q.sub(p).normalize().lerp(V(-1,-.035,.04+.47*E(5.15,8.45)),h)
  eyes(p,p.clone().add(direction),58+12*h,-.23+.18*h-.09*slip)
 }else if(t<11.9){
  cam(-1.39+.99*rise,.6+.28*rise,1.26+.42*rise,at(A.head,0,-.17,0),56)
 }else if(t<20.5){
  m.rat.root.visible=t<16.1
  m.rat.run(t)
  const pan=E(13.42,15.44),up=E(15.86,17.89)
  const a=1.03-2.09*pan+1.37*up,b=.05-.494*W(11.94,16.03,.76)+1.4*up
  const p=at(A.eyes,0,.04,.119)
  eyes(p,p.clone().add(V(sin(a)*cos(b),sin(b),cos(a)*cos(b))),70)
 }else if(t<35){
  const u=E(20.5,32.84)
  cam(-.68+.99*u,.882+.23*u,1.99-.42*u,at(A.head,0,-.141,.054),44+5*(1-u))
 }else if(t<40.4){
  const p=at(A.eyes,0,.023,.084)
  eyes(p,path(V(0,.628,.46),V(0,.091,.575),down),76)
 }else{
  cam(.56-.48*E(40.4,47.75),1.08+.39*getUp,1.95+.59*getUp,at(A.spine,0,.47,0),49)
 }
}

// El reloj del alcance se detiene antes del contacto. El cristal permanece en
// reposo esos 0,5 s, incluso al saltar a un instante intermedio de la duda.
function recording({t,A,m,f,prop,actor,L,I,E,W,mood,cam,shot,path}){
 const touch=25.29,inside=81.62,heat=W(25.32,27.81,.27),blow=W(27.36,29.49,.65)
 const checking=W(9.66,16.9,.84),discard=W(30.86,36,.95)
 const freeze=I(32.43,34.43),lookBack=W(34.47,36.53,.64)
 const side=W(36.43,37.29,.22)-W(37.27,38.04,.24)
 const test=W(44.58,53.58,.39),ear=test*E(44.54,46.03),pull=W(53.24,55.72,.24)
 const checkHeat=W(66.51,70.42,.61),close=E(70.64,71.69)
 const putAway=E(79.32,81.6),press=W(81.54,83.58,.47),reach=W(79.43,82.17,.71)
 const state={hood:true,pose:'idle',emotion:mood(0,'surprised',5.67,'confused',12,'worried',19,'determined',24.41,'suspicious',
   touch,'pain',26.67,'surprised',29,'confused',31,'angry',32.43,'scared',35.2,'worried',38,'confused',44.23,'suspicious',
   50.85,'surprised',55.4,'happy',59.48,'confused',64.24,'worried',70,'neutral',72.34,'determined',84,'neutral'),
   headYaw:-.22-.14*W(.4,3)+.38*checking+.95*lookBack+.98*side-.13*ear,
   headPitch:.59-.38*E(23.19,24.79)-.29*heat-.19*lookBack-.25*ear+.15*discard-.24*W(57,67,2)+.17*putAway-.36*E(82.6,84.3),
   gazeY:-.58+.45*W(34.6,37.89)+.76*W(58.17,66.03,.87),gazeX:-.38+.32*sin(2.4*t)+.36*side,
   lean:.069*checking-.18*heat-.15*pull,wind:1.3}
 if(t<1){state.pose='wake';state.phase=2.94+.98*t;state.sleep=0}
 if(checking){
  state.rh=[-.168,.757+.04*sin(t*5),.175,checking,2.57,.31]
  state.lh=[.153,.745+.05*cos(t*3),.172,W(12.71,17.1,.77),2.42,.38]
 }
 if(I(23.22,27.24)){
  state.pose='pickup'
  state.phase=.84*L(23.22,24.54)+.34*L(25.04,touch)+1.82*L(touch,27.24)
  state.gemGrip=E(23.67,24.44)
 }
 if(I(27.24,84)){
  const curiosity=W(38.11,44.53,.92)+W(55.43,68.82,1.21)
  const poseTime=freeze?32.43:t
  const hand=V(-.204,.978+.016*sin(poseTime*2.54)*E(27.24,27.95),.369)
  hand.lerp(V(-.17,1.146,.422),blow).lerp(V(-.386,.723,.24),discard)
    .lerp(V(-.223,1.087,.411),curiosity).lerp(V(-.459,1.319,.149),ear)
    .lerp(V(-.57,.92,.192),pull).lerp(V(-.16,1.08,.411),checkHeat)
    .lerp(V(-.151,.916,.251),close*.62)
    .lerp(V(-.26,.895,.293),putAway).lerp(V(-.24,.707,.247),E(80.8,81.64))
  hand.z-=.031*press
  state.rh=[hand.x,hand.y,hand.z,1-E(83.17,84),1.52+.58*discard-.59*ear-1.21*putAway,
    .18+.56*ear+.77*close-.82*E(81.05,81.87),-.65*putAway-.32*ear,.14*discard]
  state.gemGrip=1-E(81.17,81.78)
  state.thumbR=checkHeat*(.85+.15*cos(t*6))
  state.pinchL=reach
  state.lh=[-.025,.756,.263,reach,.64,.42,.81,.54]
  if(blow)state.mouth=.39*blow
  if(freeze){state.phase=32.43;state.freeze=32.43;state.wind=0;state.gazeX=0;state.blink=0}
 }
 const yaw=1.29*lookBack
 actor(A,'Viajero',0,0,yaw,state)
 // Congelar también la respiración durante el primer eco. El pulso sigue
 // viajando por la piedra, que nunca usa la boca del viajero.
 if(freeze){f.s.clock=32.43;A.update(32.43,f.s)}
 const gem=prop.root,base=V(-.31,.075,.38)
 f.held=I(touch,inside);gem.visible=t<inside
 if(t<touch){
  const hop=(a,b,h)=>h*sin(PI*L(a,b))
  const release=L(0,.47)
  gem.position.copy(at(A.spine,-.184,.16,.191)).lerp(V(-.296,.075,.184),release*release)
  if(t>=.47)gem.position.set(-.296-.086*E(.47,1.16)+.072*E(1.19,2.41),
     .075+hop(.47,.88,.189)+hop(.88,1.19,.092)+hop(1.19,1.6,.026),.184+.196*E(.47,2.41))
  if(t>2.41)gem.position.copy(base)
  gem.rotation.y=2*E(0,.47)+6*E(.47,2.41)
 }else if(t<inside){
  gem.position.copy(at(A.grip))
  // La mano suelta la piedra solo en la boca del bolsillo. Los dedos
  // acompañan la bajada y el forro la cubre antes de retirar el guante.
  const release=E(81.02,inside)
  gem.position.lerp(at(A.pocket,0,-.072,-.023),release)
  gem.rotation.set(.38*E(25.63,26.68)-.18*discard,8+yaw-.35*ear+.27*close,.25*ear-.19*putAway)
 }
 if(gem.visible){
  const shimmer=W(6.1,6.81,.17),flash=W(49.93,50.24,.11)+W(50.34,50.71,.12)
  const echo=(W(32.4,33.89,.11)+W(50.84,53.38,.11))*(.68+.22*cos(17*t))
  const bright=.32+2.7*shimmer+3.8*W(touch,27.78,.16)+2.42*flash+1.91*echo
  const fade=(1-.89*E(66.41,68.92))*(1-E(81.09,inside))
  m.light.position.copy(gem.position);m.light.intensity=(t<touch?.33:.11)*bright*fade
  prop.halo.material.opacity=Math.min(.74,.13+bright*.23)*fade
  prop.halo.scale.setScalar(.32+.073*Math.min(2,bright))
 }
 const p=at(A.head),center=at(A.spine,0,.251,.192)
 if(t<2.36){
  const u=E(.13,.88)
  cam(-.84,.65-.39*u,1.22,path(V(-.184,.67,.196),gem.position,.82+.18*u),44)
 }else if(t<5.8){
  cam(-.56-.16*E(2.36,5.8),1.04,2.07,p.clone().add(V(0,-.178,0)),44)
 }else if(t<9.34){
  cam(-.94+.34*E(5.8,9.3),.39,.87,path(gem.position,V(-.31,.046,.682),.26),38)
 }else if(t<17.7){
  cam(.74-.98*E(9.34,17.7),1.36,1.72,path(center,p,.21),48)
 }else if(t<23.22){
  cam(-.74+.39*E(17.7,23.22),1.08,1.92-.42*E(17.7,23.22),p,41)
 }else if(t<27.51){
  const u=E(25.43,27.14),low=E(23.22,24.51)
  const handClose=path(V(-.17,.86,.32),V(-.31,.148,.38),low)
  const target=path(handClose,path(gem.position,p,.43),u)
  cam(-1.04+.35*low-.074*u,.64-.31*low+.88*u,2-1.23*low+1.17*u,target,48-5*low+6*u)
 }else if(t<34){
  cam(-.89+.29*E(27.51,32.29),1.145,1.59,path(p,gem.position,.38+.12*discard),51+4*discard)
 }else if(t<38){
  const u=E(34,38)
  cam(-.53+1.23*u,1.36,2.58,center,47)
 }else if(t<45.72){
  cam(-.51,.99+.23*E(38,45.72),1.53,path(p,gem.position,.41),44)
 }else if(t<53.4){
  cam(-1.21+.19*E(45.72,53.4),1.58,1.27,path(p,gem.position,.56),41)
 }else if(t<56){
  cam(-.67,1.28,1.99,path(p,gem.position,.38),48)
 }else if(t<66.37){
  const u=E(56,66.37)
  cam(-.88+.48*u,1.16+.24*u,2.38-1.16*u,path(p,gem.position,.51-.41*u),44)
 }else if(t<71.62){
  shot(gem.position.clone().add(V(-.282,.307,.411)),gem.position,38)
 }else if(t<79.16){
  cam(.3-.79*E(71.62,79.16),1.37,2.01,path(p,gem.position,.49),43)
 }else if(t<84){
  cam(-.89+.57*E(79.16,84),1.04,.93,at(A.spine,-.16,.228,.163),41)
 }else cam(-.23,1.29,1.98,p,43)
}

function departure({t,A,B,M,m,f,extra,actor,cam,own,I,E,L,W,path}){
 const turn=E(1,4.17),first=1.43*E(5.72,7.66),step=1.17*E(45.48,46.98)
 const pace=first+12.93*L(14.89,26.45)+step
 const x=-.81*W(17.41,21.73,1.48)
 const look=W(34.68,37.1,.7)-W(37.1,39.58,.73)
 const lift=W(18.25,21.21,.81)
 const state={hood:true,pose:'walk',pace,move:W(5.72,7.66)+W(14.89,26.45)+W(45.48,46.98),
  phase:t<5.72||I(7.66,14.89)||I(26.45,45.48)?t:undefined,
  wind:1.33,turn:sin(PI*turn),liftCape:lift,
  lh:[.369,.575,-.185,lift,2.82,.91],
  emotion:t<.66?'neutral':t<5.9?'surprised':t<24?'happy':t<39?'surprised':'confused',
  gazeX:.42*look,headYaw:.77*W(.31,3.83,.89)+.37*look+.19*W(16.39,19.47,.92)+.06*sin(t*2),
  headPitch:-.086+.036*sin(t*2.1)+.38*W(17,21.33,.8)-.27*W(25.18,34.81,1)-.38*E(39,41)}
 actor(A,'Viajero',x,-pace,PI*turn,state)
 if(t>=18){
  extra(M,true,'Vendedor',-3.19+DX,-13.14,-2.22,{pose:'wave',emotion:'happy',headYaw:.23*cos(t)})
  const tstep=E(40.7,47)
  extra(B,true,'Teo',-4.76+3.7*tstep,-14.36-.76*tstep,1.72+.21*tstep,{pose:'walk',pace:3.78*tstep,move:W(40.7,47),headYaw:.08+.23*sin(t)})
  // La calle se recorre en franjas. Los tenderetes ocupan hasta -13.15
  // y desde -18.55. Nadie cruza el carril de las ruedas mientras pasa Bram.
  const passer=1.18*(t-21)
  extra(m.lady,I(21,33),'-',-7.81+passer,-15.57,PI/2,{pose:'walk',armR:1.24,pace:passer})
  for(const [j,v] of [m.mom,m.kid].entries()){
   const b=E(21,30)
   extra(v,true,'-',-9.36+2.81*b+.86*j,-14.53+.29*j,1.57,{pose:'walk',move:W(21,30),pace:2.81*b,headYaw:.46*cos(t+j)})
   v.ears.forEach((ear,i)=>ear.rotation.z=(i?-.29:.29)+.05*sin(3*t))
  }
  // Primer carro cruza la calle comercial. El que anuncia Bram llega después.
  m.cart.visible=I(19,35.99)||t>39
  put(m.cart,t<36?(t-28.38)*2.72:-8.54+3.2*(t-47),0,-17.2)
  // Tras salir el carro, el cargador y la elfa se cruzan en sentidos
  // contrarios sin rozar ni la carga ni los tablones de los puestos.
  const d=t-35.75
  extra(m.man,I(27,46),'-',1.05*d,-16.67,PI/2,{pose:'walk',pace:1.05*(t-27),
    rh:[-.22,.948,.34,1,1.5,.21],lh:[.22,.948,.34,1,1.5,.21]})
  m.beast.visible=m.crates.visible=m.man.root.visible
  m.beast.position.copy(at(m.man.head))
  m.beast.quaternion.copy(m.man.head.getWorldQuaternion(new T.Quaternion()))
  m.crates.position.copy(at(m.man.spine,0,.397,.511));m.crates.rotation.y=PI/2
  extra(m.elf,I(32,44.8),'-',-1.08*(t-38.1),-17.91,-PI/2,{pose:'walk',pace:1.08*(t-32),
   gemGrip:1,rh:[-.286,.972,.412,1,1.52,.38],headYaw:.33*sin(1.2*t)})
 }
 if(t<4.43){
  cam(.22+1.86*sin(PI*turn),1.46,2.19-3.92*turn,at(A.head,0,-.161,0),48)
 }else if(t<14.89){
  const u=E(4.43,14.89)
  cam(-1.21+.98*u,1.19,-pace-2.42+.69*u,at(A.head,0,-.24,0),47)
 }else if(t<24.22){
  const u=E(14.89,19)
  cam(.41-.65*u,1.29+.51*lift,-pace+3.18,V(x*.66,.94-.31*lift,-pace-.28),48+8*lift)
 }else if(t<28.89){
  const u=E(24.22,28.89)
  cam(-.24+.91*u,1.29+.58*u,-pace+3.18-2.1*u,V(0,.94+3.18*u,-pace-.28-8.51*u),48+13*u)
 }else if(t<34.86){
  // Mantener la cámara entre el viajero y la trayectoria de las ruedas.
  cam(-.25+.64*E(28.89,34.86),1.36,-pace-1.57,at(A.head,0,-.073,.076),46)
 }else if(t<41){
  const creature=at(m.man.head,0,-.12,0),elf=at(m.elf.head,0,-.08,0)
  own(path(path(creature,elf,E(36.59,37.78)),V(-5.63,8.57,-30),E(38.92,40.86)),58)
 }else{
  const u=E(41,47)
  cam(.81+1.11*u,1.23-.51*u,-pace-1.81+.61*u,at(A.head,0,-.11-.32*u,0),46+9*u)
 }
}
