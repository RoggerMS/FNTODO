// El cuarto del viajero en su mundo. La cámara mira las tapas desde los
// pies de la cama. El lector conserva la escala y las manos de la cocina.
import * as T from 'three'
import {Actor,holdAt} from './actor.js'
import {at,ball,box,cyl,ring,glow,group,put,V,PI,sin,cos} from './market.js'
import {dissolve} from './home.js'

const ivory=0xffeac8,wood=0x944e38,night=0x202747,honey=0xf7b55d,blue=0x29638b
const moon=glow(0xfff3bc),lamp=glow(0xffd791)
function furnish(scene){
 const room=group(scene)
 box(room,0x36405c,0,1.7,-1.21,6,3.6,.08)
 box(room,0x402739,0,-.06,0,6,.12,6)
 // La luz azul de la ventana recorta la cama contra el velador encendido.
 const window=group(room,1.04,1.87,-1.14)
 box(window,night,0,0,0,1.8,1.68,.074)
 box(window,glow(0x4467ac),0,0,.04,1.71,1.58,.01)
 ball(window,moon,.36,-.086,.054,.194,.194,.008)
 for(let j=0;j<14;j++){
  const x=-.79+.12*j,y=.23+.087*cos(j*8)
  box(window,glow(j%2?0x272c53:0x353c6c),x,-.79+y,.072,.127,2*y,.015)
  for(let i=0;i<3;i++)if((j+i)%3)box(window,i===2?lamp:moon,x,-.832+2*y-.088*i,.084,.035,.051,.007)
 }
 for(let j=-1;j<=1;j++)box(window,0x948599,j*.87,0,.091,.05,1.62,.051)
 box(window,ivory,0,-.822,.083,1.88,.08,.27)
 for(let i=0;i<4;i++)ball(window,i%2?0x27517c:0x354c7a,.8-i*.083,.01,.166,.086,.99,.065)
 // Cabecero, dos almohadas y láminas de la mesita.
 box(room,0x522d32,0,.694,-.938,1.78,1.35,.088)
 box(room,wood,0,1.351,-.934,1.821,.088,.148)
 for(let j=-4;j<=4;j++)box(room,0x8b4533,j*.192,.968,-.881,.178,.734,.043)
 box(room,ivory,0,.482,.31,1.68,.235,2.38)
 for(const s of [-1,1]){
  const pillow=group(room,s*.341,.713,-.476)
  pillow.rotation.set(.19,-s*.143,s*.092)
  ball(pillow,0xe8cfbf,0,0,0,.465,.178,.365)
  ball(pillow,0xffefd6,0,.032,0,.466,.172,.361)
  for(const d of [-1,1])ball(pillow,ivory,s*.362,0,d*.227,.092,.082,.136).rotation.y=s*d*.69
 }
 const nightstand=group(room,-1.259,.71,-.525)
 box(nightstand,wood,0,0,0,.719,.073,.644)
 box(nightstand,0x673038,0,-.336,0,.651,.602,.571)
 for(const h of [-.174,-.467]){
  box(nightstand,wood,0,h,.289,.613,.25,.044)
  ball(nightstand,honey,0,h,.338,.044,.037,.034)
 }
 const light=group(nightstand,-.041,0,-.067)
 cyl(light,night,0,.067,0,.163,.052)
 cyl(light,honey,0,.294,0,.022,.43)
 const shade=new T.Mesh(new T.CylinderGeometry(.156,.249,.28,32,1,true),new T.MeshBasicMaterial({color:0xffba68,side:T.DoubleSide}))
 put(shade,0,.539,0);light.add(shade)
 for(const [y,r] of [[.399,.25],[.68,.16]])cyl(light,lamp,0,y,0,r,.019)
 ball(light,moon,0,.391,0,.076)
 light.add(put(new T.PointLight(0xff934a,2.46,3.82,1.65),.081,.366,.123))
 for(const j of [0,1,2]){
  const b=group(nightstand,.065,.061+j*.052,.185)
  b.rotation.y=.084*cos(3*j)
  box(b,[0xbd4e3c,blue,honey][j],0,0,0,.281,.051,.203)
  box(b,ivory,0,0,.009,.264,.034,.196)
 }
 const clock=group(nightstand,-.182,.185,.212)
 clock.rotation.y=.32
 ball(clock,0xc04e35,0,0,0,.129,.129,.061)
 ball(clock,ivory,0,0,.037,.112,.112,.034)
 for(let j=0;j<12;j++)box(clock,night,.091*sin(j*PI/6),.091*cos(j*PI/6),.06,.01,.016,.007).rotation.z=-j*PI/6
 box(clock,night,-.022,.015,.074,.061,.01,.009).rotation.z=-.59
 box(clock,night,.021,.032,.074,.009,.081,.009).rotation.z=-.58
 for(const d of [-1,1])ball(clock,honey,d*.079,.111,0,.059,.035,.048).rotation.z=-d*.57
 const shelf=group(room,-1.115,1.73,-1.031)
 box(shelf,wood,0,0,0,1.53,.05,.277)
 for(let j=0;j<9;j++){
  const h=.293+.044*cos(j*19.7)
  box(shelf,[0x974843,ivory,blue,honey][j%4],-.55+.077*j,h/2+.025,0,.073,h,.201)
  box(shelf,ivory,-.55+.077*j,.094,.102,.06,.019,.005)
 }
 // Alfombra trenzada y pantuflas a los pies de la cama.
 for(let i=0;i<5;i++)ball(room,i%2?0x97514c:0x572f43,1.45,.006+i*.003,.55,.896-.084*i,.018,.675-.073*i)
 for(const s of [-1,1]){
  const shoe=group(room,1.231+s*.093,.038,.524+s*.076)
  shoe.rotation.y=-.17+s*.22
  ball(shoe,0x3a3242,0,0,0,.089,.021,.179)
  ball(shoe,ivory,0,.016,0,.083,.018,.17)
  ball(shoe,0xd8814c,0,.042,.067,.089,.052,.112)
 }
 cyl(shelf,0xb4573a,.4,.132,0,.104,.21)
 for(let j=-2;j<=2;j++)ball(shelf,0x368b68,.4+.058*j,.306-.015*j*j,.04*cos(j),.06,.148,.035).rotation.z=-j*.52
}

// Una superficie continua sobre el cuerpo. El borde y las franjas usan la
// misma función que los pliegues, incluida la caída por los laterales.
function quilt(scene){
 const cover=group(scene)
 function panel(color,from,to,dy=0){
  const geo=new T.PlaneGeometry(1,1,56,24),p=geo.attributes.position
  for(let j=0;j<p.count;j++){
   const u=2*p.getX(j),z=from+(to-from)*(.5-p.getY(j)),x=.89*u
   const fall=.39*Math.max(0,(Math.abs(u)-.85)/.15)**2
   const rise=.218*Math.exp(-8*x*x)+.144*Math.exp(-21*(z-.447)**2-292*x**4)+.109*Math.exp(-17*((x-.19)**2+(z-.92)**2))
   const folds=.017*cos(26*x+3*z)+.01*sin(55*x-5*z)+.01*sin(z*28+sin(x*6))
   p.setXYZ(j,x,.636+rise+folds-fall+dy,z+.032*sin(7*x))
  }
  geo.computeVertexNormals()
  const cloth=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  cover.add(cloth)
 }
 panel(0x216388,.431,1.79)
 panel(0x4294ac,.42,.546,.017)
 for(const z of [.528,.568,.846,.904,1.24,1.298])panel(z<.6?ivory:0x53a7b0,z,z+.017,.023)
 return cover
}

function pajamas(a){
 const {skin}=a.c
 for(const d of [a.right,a.left]){
  ball(d.upperSleeve,blue,0,-.092,0,.095,.177,.093)
  cyl(d.upperSleeve,ivory,0,-.151,0,.094,.032)
  ball(d.lowerSleeve,skin,0,-.114,0,.066,.158,.065)
 }
 ball(a.spine,blue,0,.18,0,.263,.337,.171)
 ball(a.spine,blue,0,-.03,.003,.218,.223,.139)
 for(let j=0;j<3;j++)ball(a.spine,ivory,0,.11*j,.163,.014)
 ball(a.neck,skin,0,.03,0,.102,.178,.113)
 // Sólo el pelo asoma tras el tomo. No hay una cara visible desde otro ángulo.
 ball(a.neck,night,0,.331,-.088,.329,.333,.281)
 for(let i=-3;i<=3;i++)ball(a.neck,night,i*.077,.576-.012*i*i,-.003,.097,.138,.105).rotation.z=-.38
 return (body,t)=>{a.neck.rotation.z=.016*sin(1.67*t)}
}

function volume(scene){
 const book=group(scene),gold=0xffc965,red=0xbe4943
 for(const s of [-1,1]){
  const cover=group(book)
  cover.rotation.y=s*.174
  box(cover,ivory,s*.213,0,-.029,.416,.589,.053)
  box(cover,night,s*.216,0,.006,.434,.614,.015)
  box(cover,red,s*.219,-.219,.015,.426,.059,.006)
  for(const y of [-.251,-.185,.272])box(cover,gold,s*.216,y,.019,.41,.006,.004)
  for(const x of [.039,.405])box(cover,gold,s*x,.045,.019,.005,.458,.005)
  const emblem=group(cover,s*.222,.049,.021)
  if(s===-1){
   ring(emblem,gold,0,0,0,.103)
   for(let j=0;j<8;j++){
    const a=j*PI/4
    box(emblem,gold,.135*sin(a),.135*cos(a),0,.014,.028,.006).rotation.z=-a
   }
   box(emblem,red,0,0,.001,.106,.106,.008).rotation.z=PI/4
   box(emblem,gold,0,0,.008,.066,.066,.008).rotation.z=PI/4
  }else box(emblem,gold,0,0,0,.042,.042,.004).rotation.z=PI/4
 }
 cyl(book,red,0,0,0,.027,.616)
 for(const y of [-.244,-.22,.22,.244])cyl(book,gold,0,y,0,.029,.011)
 return book
}

export function readingRoom(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,16/9,.025,10),mix=dissolve()
 scene.background=new T.Color(0x232947)
 scene.add(new T.HemisphereLight(0xffe9da,0x827090,1.31),put(new T.DirectionalLight(0x86c5ff,1.46),1,2,-1))
 furnish(scene)
 const reader=new Actor({horns:false,styleHair:'crop',tailor:pajamas,skin:'#d88d57'})
 scene.add(reader.root)
 reader.root.rotation.x=-PI/2
 const book=volume(scene),blanket=quilt(scene)
 function animate(t){
  const breath=sin(2.04*t),u=T.MathUtils.smoothstep(t,0,6.1)
  reader.root.position.set(0,.804+.008*breath,.988)
  reader.update(t,{clock:t,first:true,stretchL:.12,stretchR:.12,curl:.12})
  blanket.position.y=.006*breath
  book.position.set(.009*sin(t),1.278+.012*breath,.034+.008*cos(t))
  book.rotation.set(-.477+.03*sin(1.36*t),.038*cos(1.52*t),.033*sin(1.67*t))
  for(const d of [reader.right,reader.left]){
   const cover=book.children[d.i===1?1:0],q=cover.getWorldQuaternion(new T.Quaternion())
   q.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),d.i*PI/2))
   q.premultiply(reader.root.getWorldQuaternion(new T.Quaternion()).invert())
   const target=at(cover,d.i*.431,-.123+.016*d.i,.057)
   holdAt(reader,d,d.surface[0],target,q,1)
   // Cuatro dedos quedan sobre la tapa. El pulgar se opone tras el canto.
   d.thumb.position.z=-.033
   d.thumb.rotation.set(-1.96,0,0)
   d.thumbTip.rotation.x=.94
  }
  camera.position.set(.38-.55*u,2.37+.038*u,2.32-.37*u)
  camera.lookAt(0,1.055+.098*u,.154-.09*u)
 }
 const render=(renderer,world,lens,k)=>mix(renderer,world,lens,k,scene,camera)
 return {scene,camera,book,reader,animate,render}
}
