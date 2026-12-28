// Plazuela de los Juglares. La tarima de la ciudad se conserva en y=.40.
import * as T from 'three'
import {bunny,V,group,box,cyl,ring,line,ball,at,figure,sin,cos,PI} from './market.js'
const cedar=0x9d5735,oak=0xd89049,walnut=0x522b2e,gold=0xf7c852,brass=0xb77828
const scarlet=0xb52840,velvet=0x711834,cream=0xffe6a3,indigo=0x28345e
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)

// Cada conjunto rígido se dibuja por lotes, con una instancia por pieza.
const paint=new T.MeshStandardMaterial({roughness:.86})
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),parts=new Map()
 root.traverse(q=>{
  if(!q.isMesh)return
  if(!parts.has(q.geometry))parts.set(q.geometry,[])
  parts.get(q.geometry).push(q)
 })
 root.clear()
 for(const [g,items] of parts){
  const mesh=new T.InstancedMesh(g,paint,items.length)
  items.forEach((q,i)=>{
   mesh.setMatrixAt(i,q.matrixWorld.clone().premultiply(inverse))
   mesh.setColorAt(i,q.material.color)
  })
  mesh.receiveShadow=true
  root.add(mesh)
 }
}
function pole(p,c,start,end,r=.022){
 line(cyl(p,c,0,0,0,r,1),V(...start),V(...end))
}
function star(p,x,y,z,r,c=gold){
 const g=group(p,x,y,z)
 for(let i=0;i<4;i++){
  const a=i*PI/4
  ball(g,c,0,0,0,r*.128,r*(i%2?.58:1),.012).rotation.z=a
 }
}
// Una tela continua de dos caras con un borde bordado. La línea de las
// anillas permanece fija aunque el dobladillo ondee.
function drape(p,side){
 const width=36,height=24
 const g=new T.PlaneGeometry(1,1,width,height)
 const pos=g.attributes.position
 const colors=new Float32Array(3*pos.count)
 const stripe=new T.Color(gold),silk=new T.Color(scarlet),wine=new T.Color(velvet)
 for(let j=0,k=0;j<=height;j++)for(let i=0;i<=width;i++,k++){
  const c=i===0||j===height-1?stripe:silk.clone().lerp(wine,.29+.28*cos(12*PI*i/width)+.12*j/height)
  c.toArray(colors,k*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 const cloth=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.74}))
 cloth.receiveShadow=true;cloth.frustumCulled=false;p.add(cloth)
 return t=>{
  for(let j=0,k=0;j<=height;j++)for(let i=0;i<=width;i++,k++){
   const v=j/height,u=i/width
   const fold=cos(12*PI*u+.43*v),hold=Math.exp(-(((v-.617)*4.53)**2))
   const wind=v*(1-hold)*(.094*sin(t*2.7+side*3*u+v*4)+.041*sin(t*4.2+u*7+side))
   const x=2.36+1.36*hold+.61*v+u*(2.15-.49*v-1.31*hold)
   pos.setXYZ(k,side*x,3.71-3.56*v+.067*fold*v+.05*wind,.036+.103*fold+wind)
  }
  pos.needsUpdate=true;g.computeVertexNormals()
 }
}
function mask(p,s,x,y,z){
 const f=group(p,x,y,z)
 f.rotation.z=.13*s
 for(const dx of [-1,1]){
  pole(f,brass,[dx*.125,.14,0],[dx*.125,.565,0],.009)
  ball(f,cream,.099*dx,.036,0,.141,.2,.082)
  ball(f,indigo,dx*.099,.052,.08,.067,.032,.012).rotation.z=.22*dx*s
  ball(f,brass,.099*dx,.12,.074,.057,.014,.011).rotation.z=-s*dx*.41
 }
 ball(f,cream,0,-.07,.017,.141,.184,.083)
 for(let j=-5;j<=5;j++)ball(f,velvet,.018*j,-.114+s*.0021*j*j,.103,.018,.015,.008)
}
function weapons(p,s){
 const rack=group(p,s*3.39,.036,.86)
 for(const i of [-1,1]){
  const blade=group(rack,i*.18,.64,0)
  blade.rotation.z=.52*i
  box(blade,walnut,0,0,0,.055,1.33,.056)
  box(blade,oak,0,-.146,0,.117,1.09,.068)
  box(blade,cream,-.036,-.146,.036,.014,1.03,.012)
  box(blade,brass,0,.38,0,.4,.068,.084)
  ball(blade,gold,0,.636,0,.072)
 }
 const board=group(rack,0,.412,.14)
 cyl(board,walnut,0,0,0,.438,.116).rotation.x=PI/2
 for(let i=-3;i<=3;i++){
  box(board,i%2?cedar:oak,.105*i,0,.06,.097,Math.sqrt(.162-.011*i*i)*2,.027)
 }
 ring(board,brass,0,0,.081,.411)
 ball(board,indigo,0,0,.084,.196,.196,.073)
 star(board,0,0,.159,.152)
}
function sign(p){
 const panel=group(p,-35.71,0,-29.09)
 panel.rotation.y=.29
 const board=group(panel)
 for(const s of [-1,1]){
  box(board,walnut,.486*s,.724,0,.071,1.448,.072)
  box(board,walnut,.486*s,.688,-.2,.067,1.46,.066).rotation.x=.29
  ball(board,gold,.486*s,1.49,0,.072)
 }
 box(board,cedar,0,.892,0,1.051,1.1,.087)
 for(const y of [.384,1.382])box(board,oak,0,y,.06,1.14,.07,.045)
 batch(board)
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 const c=canvas.getContext('2d')
 c.fillStyle='#ffe6ad';c.fillRect(0,0,384,384)
 c.strokeStyle='#992d42';c.lineWidth=5
 c.strokeRect(10,10,364,364)
 c.textAlign='center';c.fillStyle='#863049'
 c.font='bold 42px serif';c.fillText('✦  HOY  ✦',192,74)
 c.fillStyle='#342140';c.font='bold 75px serif';c.fillText('ALDREN',192,166)
 c.font='italic 43px serif';c.fillText('en escena',192,222)
 c.fillStyle='#863049';c.fillRect(66,256,252,4)
 c.font='bold 30px serif';c.fillText('Compañía de Lira',192,325)
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const notice=new T.Mesh(new T.PlaneGeometry(.9,.915),new T.MeshStandardMaterial({map:texture}))
 notice.position.set(0,.887,.058);panel.add(notice)
}
function stage(root){
 const fixed=group(root,-31.5,.4,-32.84)
 // Entablonado sobre la plataforma original, bastidores y remates de latón.
 for(let j=0;j<10;j++){
  const z=-.016+j*.296
  box(fixed,j%2?0x945132:0x9e5b38,0,.005,z,9.97,.01,.287)
  for(const side of [-1,1]){
   cyl(fixed,walnut,side*4.812,.011,z,.022,.01)
   box(fixed,0x6c3728,side*(1.07+(j%3)*1.15),.011,z,.012,.005,.288)
  }
 }
 box(fixed,oak,0,-.037,2.84,10.03,.083,.05)
 box(fixed,brass,0,-.072,2.851,10.04,.018,.051)
 for(let i=0;i<3;i++){
  box(fixed,cedar,2.25,.05*(1+i)-.4,3.555-.29*i,.94,.1*(1+i),.29)
  box(fixed,oak,2.25,.1*(1+i)-.41,3.572-.29*i,.944,.023,.29)
 }
 box(fixed,indigo,0,1.814,-.095,9.49,3.62,.086)
 for(let i=-11;i<=11;i++){
  box(fixed,0x343962,.396*i,1.774,-.044,.009,3.54,.01)
  const h=2.118+.63*sin(i*4.321)
  if(Math.abs(i)>2)star(fixed,i*.32,h,-.03,.08+.063*cos(7*i),i%3?0xecbd57:cream)
 }
 // Sol de la compañía. El distinto relieve atrapa la luz durante las panorámicas.
 ring(fixed,brass,0,2.14,.015,.539)
 star(fixed,0,2.14,.026,.418)
 ball(fixed,cream,0,2.14,.048,.169,.169,.038)
 for(let i=0;i<16;i++){
  const u=i*PI/8
  ball(fixed,gold,.676*sin(u),2.14+.676*cos(u),.026,.028,i%2?.064:.135,.014).rotation.z=-u
 }
 for(const side of [-1,1]){
  const x=side*4.665
  cyl(fixed,walnut,x,1.94,0,.113,3.88)
  for(const y of [.15,3.51,3.83])cyl(fixed,brass,x,y,0,.147,.117)
  ball(fixed,gold,x,4,0,.139)
  const knot=side*4.37
  pole(fixed,gold,[side*4.02,1.534,.208],[side*4.81,1.596,.208],.043)
  for(const i of [-1,1]){
   pole(fixed,gold,[knot,1.566,.244],[knot-.106*i,1.22+.091*i,.244],.013)
   cyl(fixed,brass,knot-.106*i,1.14+.091*i,.244,.05,.131)
   ball(fixed,gold,knot-.106*i,1.22+.091*i,.244,.052)
  }
  mask(fixed,side,side*1.84,2.52,.084)
  weapons(fixed,side)
  // Bancos laterales, dejando despejado el corredor de los protagonistas.
  const bench=group(fixed,side*3.54,-.4,5.538)
  bench.rotation.y=-side*.14
  for(let i=0;i<3;i++)box(bench,i%2?oak:cedar,0,.312,(i-1)*.169,2.68,.067,.159)
  for(const j of [-1,1])box(bench,walnut,j,.14,0,.133,.306,.433)
 }
 // Guirnaldas de paño, faldones y borlas.
 box(fixed,walnut,0,3.734,.025,9.55,.21,.263)
 for(let k=-1;k<=1;k++){
  const x=3.08*k
  for(let j=0;j<27;j++){
   const u=j/26,rise=.459*(2*u-1)**2,y=3.013+rise
   const px=x+2.998*(u-.5)
   box(fixed,j%2?scarlet:0x942139,px,(3.74+y)/2,.26,.124,3.74-y,.127+.042*cos(j*4))
   if(j>0)pole(fixed,gold,[px-2.998/26,3.01+.459*(2*(j-1)/26-1)**2,.348],[px,y,.348],.021)
   if(j%4===1)ball(fixed,gold,px,y-.043,.351,.025,.045,.025)
  }
 }
 // Sombrero vuelto del revés con varios cobres.
 const hat=group(fixed,-2.63,.132,2.53)
 cyl(hat,indigo,0,0,0,.199,.242)
 cyl(hat,brass,0,.063,0,.208,.037)
 cyl(hat,indigo,0,.115,0,.28,.038)
 cyl(hat,0x190f25,0,.142,0,.178,.027)
 for(let i=0;i<6;i++){
  const coin=cyl(hat,0xf0a049,.116*sin(5*i),.162+.002*i,.12*cos(5*i),.039,.012)
  coin.rotation.z=.2*sin(i)
 }
 batch(fixed)
 sign(root)
 const fabric=group(root,-31.5,.4,-32.84)
 return [drape(fabric,1),drape(fabric,-1)]
}
function furniture(chair,chest,lid){
 const wood=group(chair)
 box(wood,cedar,0,.425,0,.56,.07,.50)
 box(wood,scarlet,0,.468,.01,.495,.047,.414)
 for(const s of [-1,1]){
  box(wood,walnut,s*.231,.22,.194,.073,.44,.073)
  box(wood,walnut,s*.231,.51,-.19,.073,1.02,.073)
  ball(wood,gold,s*.231,1.045,-.19,.054)
  box(wood,oak,s*.071,.731,-.192,.046,.451,.043)
  box(wood,oak,0,.148,s*.191,.46,.045,.042)
 }
 box(wood,cedar,0,.91,-.19,.466,.168,.055)
 box(wood,oak,0,.987,-.19,.53,.059,.069)
 star(wood,0,.903,-.146,.075)
 batch(wood)
 // La boca del baúl deja 1,64 × 0,77 m entre las tablas. Las bandejas
 // auxiliares tienen superficies independientes para mantener libre la tapa.
 const panels=group(chest)
 panels.scale.set(1.59,1.45,1.4)
 lid.scale.set(1.59,1,1.4)
 const shelves=group(chest)
 for(const side of [-1,1]){
  const cx=1.208*side,y=side>0?.655:.552
  box(shelves,walnut,cx,y/2,0,.603,y-.018,.71)
  box(shelves,oak,cx,y-.03,0,.612,.06,.736)
  for(let j=0;j<3;j++){
   box(shelves,cedar,cx,.085+(y-.171)*j/2,.36,.571,(y-.23)/3,.02)
   ball(shelves,gold,cx,.085+(y-.171)*j/2,.383,.026)
  }
  for(const s of [-1,1])box(shelves,brass,cx+.275*s,y/2,.37,.025,y,.017)
 }
 // Soporte cóncavo para el pomo. La espada queda vertical, sujeta por la horquilla.
 cyl(shelves,walnut,1.425,.687,.301,.082,.064)
 for(const side of [-1,1])cyl(shelves,brass,1.425+side*.053,.804,.301,.017,.194)
 batch(shelves)
 // La mitad superior del frente corre por las dos guías al abrir.
 // El antebrazo queda libre incluso al alcanzar el forro del fondo.
 const front=group(panels)
 chest.userData.front=front
 chest.userData.hinge=lid
 box(panels,walnut,0,.016,0,1.13,.032,.622)
 for(const s of [-1,1])box(panels,brass,s*.512,.12,0,.006,.24,.039)
 for(const s of [-1,1]){
  box(panels,cedar,s*.538,.254,0,.044,.506,.62)
  const high=s===1?front:panels
  for(let j=0;j<4;j++)box(j<2?panels:high,j%2?cedar:0x85462d,0,.068+.123*j,s*.292+(s>0&&j>=2?.039:0),1.117,.119,.036)
  box(high,brass,0,.483,s>0?.341:-.302,1.132,.055,.034)
  for(const u of [-1,1]){
   box(panels,walnut,.378*u,.123,s*.314,.081,.246,.02)
   box(high,walnut,.378*u,.377,s>0?.354:-.314,.081,.255,.02)
   ball(panels,gold,.378*u,.092,s*.33,.019)
   ball(high,gold,.378*u,.44,s>0?.37:-.33,.019)
  }
 }
 box(front,gold,0,.409,.366,.127,.132,.024)
 ball(front,walnut,0,.424,.384,.019)
 box(front,walnut,0,.401,.384,.019,.038,.008)
 batch(front)
 // La parte móvil no se incluye en el lote estático del baúl.
 panels.remove(front)
 batch(panels)
 panels.add(front)
 box(lid,oak,0,.037,.31,1.12,.074,.62)
 for(let j=-3;j<=3;j++){
  const y=.127-j*j*.006
  box(lid,cedar,0,y,j*.087+.31,1.115,.074,.092)
  for(const s of [-1,1])box(lid,walnut,.379*s,y+.009,j*.087+.31,.089,.076,.094)
 }
 box(lid,brass,0,.037,.618,1.129,.075,.021)
 box(lid,gold,0,-.016,.636,.083,.121,.026)
 batch(lid)
}

// Siete vecinos se suman a las cinco personas que ya se veían desde la calle.
// Sus marcas despejan las escaleras y el pasillo de la cámara.
function company(root,m){
 const kid=figure(root,'#cb8a5d','#613448','#29667a','#e9813d',.64,false,'brisk',.25,{styleHair:'curly'})
 const heckler=figure(root,'#bf7249','#703e2b','#664890','#2c7184',1.01,false,'merchant',.13,{styleHair:'swept',outfit:'vest'})
 heckler.root.scale.x*=1.13
 for(const s of [-1,1])ball(heckler.head,0x653324,s*.063,-.086,.348,.083,.035,.024).rotation.z=-.24*s
 const mother=figure(root,'#84503b','#3a1f2c','#34715b','#f0af71',.97,false,'graceful',.11,{feminine:true,styleHair:'waves',outfit:'dress'})
 const son=figure(root,'#9c6140','#332235','#5886bd','#e9c48d',.56,false,'brisk',.84,{styleHair:'crop',outfit:'tunic'})
 const friend=figure(root,'#db9773','#73342a','#4d499a','#f5cec4',.91,true,'graceful',.47,{feminine:true,styleHair:'long',outfit:'skirt'})
 const niece=figure(root,'#fac792','#994830','#b14962','#fcd368',.57,false,'bunny',.92,{feminine:true,styleHair:'ponytail',outfit:'skirt',freckles:true})
 const gran=figure(root,'#a96f50','#ddcebe','#725167','#f1cca6',.82,false,'merchant',.68,{feminine:true,styleHair:'short',outfit:'apron'})
 gran.root.scale.x*=1.09
 bunny(heckler)
 for(const [i,e] of heckler.ears.entries())e.rotation.z=i?-.24:.24
 const all=[kid,heckler,mother,son,friend,niece,gran]
 // Parte del reparto puede actuar en el mercado antes de llegar a la plazuela.
 const ensemble=[...all,m.lady,m.herald,m.elf,...m.porters]
 function animate({n,t,time,extra,quality}){
  for(const a of all)a.root.visible=a.shadow.visible=false
  m.curios.sample.position.set(-4.72,.99,-12.78)
  if(n<16||n===16&&t<63){
   marketLife({n,t,time,extra,mother,friend,gran,m})
   return
  }
  if(n>=23)return
  const when=(a,b,d=.42)=>ease(t,a,a+d)-ease(t,b-d,b)
  const laugh=n===17?when(.84,2.33):n===18?when(14.68,16.35)+when(35.63,37.49):n===19?when(42.35,46.64)+when(49.93,51.94):0
  const waiting=n===16?0:n===17?ease(t,.48,3.2):1
  const eager=n===20?when(65.94,70.41,.61):0
  const shout=n===21?when(13.94,16.61):0
  const up=n===19?when(36.33,52.53,1):0
  const talk=n===16?1:n===17?1-ease(t,2.16,5.22):0
  const fidget=sin(time*2.16),nod=sin(time*2.83)
  function play(a,x,z,angle,key,details={},y=0){
   const u=details.pace==null?time*(1+.091*key)+key*1.63:details.pace/1.12
   const bouncing=sin(13*u)*laugh
   const s={
    emotion:laugh>.05?'happy':'curious',headYaw:.15*sin(u*.92)+up*.28,headRoll:.054*cos(u),
    headPitch:-.176-.097*up+.05*sin(u*1.37)+.075*bouncing,
    mouth:laugh*(.22+.16*bouncing),lean:.016*cos(1.3*u)+.056*bouncing,phase:u,...details
   }
   extra(a,true,a===kid?'Niño':a===heckler?'Espectador':'-',x,z,angle,s,y)
  }
  play(kid,-32.38,-28.33,2.47,1,{pose:'sit',headPitch:-.37+.081*nod-.08*eager,
   emotion:eager>.09?'worried':'happy',rh:[-.34+.081*sin(t*14),.902,.12,eager,.06,.053]})
  play(heckler,-34.95,-27.3,2.53,2,{seated:1,lean:.06+.137*shout,emotion:shout>.1?'happy':'neutral',
   rh:[-.27,.814,.345,shout,.04,.14,-.71]},.349)
  play(mother,-33.78,-27.22,2.79,3,{seated:1,headPitch:.42*(1-waiting)-.14*waiting,
   headYaw:.62*(1-waiting)-.13*nod,lean:.3*(1-waiting),rh:[-.215,.521,.385,1-waiting,1.57,.61]},.348)
  play(son,-33.34,-28.04,2.78,4,{pose:'idle',seated:waiting,footR:[-.12,.091,.514,waiting],footL:[.12,.091,.514,waiting],
   headYaw:.74*(1-waiting)+.08*nod,armR:1.38*(1-waiting)+.6*laugh,armL:.63*laugh})
  play(friend,-27.73,-27.3,-2.73-.67*talk,5,{seated:1,headYaw:-.71*talk+.07*nod,
   mouth:talk*(.07+.24*Math.max(0,fidget)),lh:[.29,.71,.231,talk,1.28,.19]},.35)
  if(quality!=='low')play(niece,-27.56,-28.61,-2.13,6,{pose:'sit',emotion:'happy',headPitch:-.378+.08*sin(1.8*time),
   rh:[-.13+.066*fidget,.51,.315,laugh,.57,.1],lh:[.13-.066*fidget,.51,.313,laugh,.52,.12]})
  if(quality!=='low')play(gran,-27,-26.56,-2.47,7,{lean:.08,headRoll:.12*sin(.69*time),emotion:'happy'})
  if(n===16)return // Las cinco marcas de llegada se animan en friendship.js.
  const settle=n===17?ease(t,0,1.94):1
  play(m.lady,-34.2,-28.3,2.85,8,{armR:2.71*(1-settle)+.09*nod,emotion:'happy'})
  const aside=n===17?ease(t,.39,3.36):1
  const moving=sin(PI*aside)
  play(m.herald,-28.4+1.54*aside,-29-.29*aside-.139*moving,-2.8-1.71*moving,9,{
   pose:'walk',move:moving,pace:1.62*aside,headYaw:.34*cos(time*.63),headRoll:-.05*fidget
  })
  play(m.elf,-33.2,-28.8,3.02-.52*settle,10,{rh:[-.27,.92,.32,1,1.52,.23],gemGrip:1,
   headPitch:.05*fidget-.26*settle,headYaw:.32*up-.19*sin(time)})
  for(const [i,p] of m.porters.entries())play(p,-28+i*.84,-26.3+i*.71,-2.25-i*.21,i+11,{
   headYaw:(i?-.46:.52)*talk+.16*cos(time*1.12+i),
   mouth:talk*(.13+.11*sin(7.1*time+i)),armL:(i?.8:.19)*talk
  })
 }
 return {kid,heckler,animate,ensemble}
}

function marketLife({n,t,time,extra,mother,friend,gran,m}){
 if(n<4||n===4&&t<20||n>15)return
 // Las amigas avanzan en dos franjas entre los puestos y las ruedas.
 const u=(time-174)*.165,forward=cos(u)
 const x=10.42+3.64*sin(u),angle=PI*.5*Math.tanh(12*forward)
 for(const [i,a] of [friend,gran].entries()){
  const look=(i?-.84:.73)*sin(angle)
  extra(a,true,'-',x+i*.28*cos(2*u),-14.08-.96*i,angle,{
   pose:'slow',pace:(time-174)*.535,move:Math.abs(forward),gazeX:look*.67,
   headYaw:look+.16*cos(2*time+i),emotion:'happy',armR:i?.14:.61+.18*sin(time*3),
   mouth:.18*Math.max(0,(i?1:-1)*sin(time*2))
  })
 }
 // Un gesto completo de recogida, inspección y devolución de la misma
 // poción verde. Su estado tampoco depende del orden de reproducción.
 const cycle=(time+1.48)%9
 const reach=ease(cycle,1,2.12)-ease(cycle,7.3,8.2)
 const take=ease(cycle,2.12,2.59)-ease(cycle,6.87,7.3)
 const lift=ease(cycle,2.44,3.62)-ease(cycle,5.82,7.01)
 extra(mother,true,'-',-4.54,-13.52,.014,{
  headPitch:.28*reach-.23*lift,headYaw:-.27*reach+.22*sin(time*.73),
  lean:.263*reach-.235*lift,emotion:lift>.5?'curious':'neutral',
  rh:[-.185,1.047+.19*lift,.482-.141*lift,reach,1.53,.64-.28*lift]
 })
 const support=at(mother.right.hand,0,.075,-.034)
 m.curios.sample.position.lerp(support,take)
}

export function theatre(m){
 const root=group(m.p)
 const chair=group(root,-33.2,.4,-31.05)
 const chest=group(root,-30.6,.4,-31.8),lid=group(chest,0,.7395,-.434)
 furniture(chair,chest,lid)
 const drapes=stage(root)
 const crowd=group(m.p)
 const people=company(crowd,m)
 function animate(ctx){
  const {n,t,time}=ctx
  root.visible=n>=17||(n===16&&t>=63)
  lid.rotation.x=0
  chair.position.set(-33.2,.4,-31.05);chair.rotation.set(0,0,0)
  people.animate(ctx)
  for(const [j,flag] of m.pennants.entries()){
   flag.rotation.x=.205*sin(time*2.6+.58*j)+.086*cos(4*time-.81*j)
   flag.rotation.y=.13*cos(time*2+j*.71)
  }
  if(root.visible)for(const update of drapes)update(time)
 }
 // Rechazar el cuerpo entero antes de enviar al motor todos sus
 // mechones, prendas y articulaciones. La esfera incluye el alcance de brazos.
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),bounds=new T.Sphere()
 function cull(camera){
  camera.updateWorldMatrix(true,false)
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const a of people.ensemble){
   if(!a.root.visible)continue
   bounds.center.copy(a.root.position)
   bounds.center.y+=.92*a.root.scale.y
   bounds.radius=1.24*Math.max(a.root.scale.x,a.root.scale.y)
   if(!frustum.intersectsSphere(bounds))a.root.visible=a.shadow.visible=false
  }
 }
 return {root,chair,chest,lid,animate,cull,kid:people.kid,heckler:people.heckler,spectators:people.ensemble}
}
