// Galería y lavabo, contiguos al lado de la escalera del teatro.
import * as T from 'three'
import {V,group,box,ball,cyl,ring,line,PI,sin,cos} from './market.js'
import {batch} from './theatre.js'
const oak=0x935233,trim=0x5a2e30,brass=0xe9a347,mortar=0x876655,ivory=0xffdfa0
const X=-25,Z=-33.28,W=2.17,H=1.48,Y=1.68

// El ojo virtual está detrás del metal. Las cuatro esquinas de la superficie
// definen el frustum asimétrico y el plano cercano elimina la pared del fondo.
function mirror(parent){
 const target=new T.WebGLRenderTarget(512,352)
 const eye=new T.PerspectiveCamera()
 eye.rotation.y=PI
 const plane=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:target.texture,color:0xeffaff,toneMapped:false}))
 plane.scale.x=-1;plane.position.set(X,Y,Z);parent.add(plane)
 function reflect(renderer,world,camera,quality){
  const {x,y,z}=camera.position,d=z-Z
  if(d<=.005||camera.getWorldDirection(V()).z>.45)return
  const pixels=quality==='low'?768:quality==='high'?1536:1024
  target.setSize(pixels,Math.round(pixels*H/W))
  eye.position.set(x,y,Z-d)
  eye.projectionMatrix.makePerspective(x-X-W/2,x-X+W/2,Y+H/2-y,Y-H/2-y,d,d+4)
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  const saved=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate
  plane.visible=false
  try{
   renderer.shadowMap.autoUpdate=false
   renderer.setRenderTarget(target)
   renderer.render(world.scene,eye)
  }finally{
   renderer.setRenderTarget(saved);renderer.shadowMap.autoUpdate=shadow;plane.visible=true
  }
 }
 return {reflect,plane}
}
export function washroom(parent){
 const room=group(parent,X,0,Z),walls=group(room)
 for(const s of [-1,1]){
  const side=group(walls,s*1.56,0,1.31)
  side.rotation.y=-s*PI/2
  for(const [y,h] of [[1.05,2.1],[2.99,.56]])box(side,mortar,0,y,0,2.79,h,.156)
  for(const k of [-1,1])box(side,oak,k*.943,2.4,0,.98,.63,.18)
  for(let i=0;i<7;i++)for(let j=0;j<4;j++)
   box(side,[0xbb896c,0xcf9b77,0xc18f75][(j+i)%3],-.99+j*.66,.153+i*.3,.09,.644,.29,.048)
  for(const y of [.15,1.86,2.11,2.73,3.14])box(side,trim,0,y,.123,2.79,.114,.113)
  for(let j=-2;j<=2;j++)box(side,oak,j*.202,2.4,.05,.039,.62,.096)
  for(let j=-1;j<2;j++)box(side,oak,j*1.32,1.57,.136,.126,3.16,.12)
  const front=group(walls,s*1.155,0,2.68)
  box(front,mortar,0,1.58,0,.855,3.24,.18)
  for(let i=0;i<9;i++)for(let j of [-1,1])box(front,i%2?0xc88b65:0xdfac84,.206*j,.18+.35*i,.103,.401,.334,.072)
  box(front,trim,-s*.409,1.29,0,.118,2.58,.32)
  box(walls,brass,s*(W/2+.04),Y,-.018,.081,H+.18,.098)
  box(walls,brass,0,Y+s*(H/2+.04),-.018,W+.15,.08,.104)
  for(let i=-4;i<=4;i++)ball(walls,ivory,i*.23,Y+s*(H/2+.04),.033,.017)
 }
 box(walls,trim,0,1.63,-.157,3.3,3.28,.18)
 for(let j=-7;j<=7;j++)box(walls,j%2?oak:0xa96339,.216*j,1.55,-.059,.21,3.1,.04)
 box(walls,trim,0,3.24,1.36,3.38,.186,3.04)
 for(let j=-4;j<=4;j++)box(walls,oak,j*.369,3.1,1.31,.126,.161,2.79)
 for(let j=-3;j<=3;j++)for(let k=0;k<6;k++)box(walls,(j+k)%2?0x948184:0xb49c93,j*.435,-.034,.224+.449*k,.428,.069,.441)
 box(walls,oak,0,2.868,2.68,1.61,.749,.23)
 box(walls,trim,0,2.54,2.82,1.96,.132,.23)
 // Palangana pintada en relieve sobre la puerta.
 box(walls,0x294864,0,2.91,2.83,.91,.52,.088)
 ball(walls,ivory,0,2.85,2.89,.255,.115,.04)
 box(walls,brass,0,2.92,2.93,.57,.036,.041)
 for(let i=-1;i<=1;i++)ball(walls,0x94efff,.123*i,3.036,2.924,.029,.049,.024)
 const door=group(room,.71,0,2.68)
 for(let i=0;i<8;i++)box(door,i%2?0x215b95:0x346fac,-.089-i*.1775,1.305,0,.176,2.414,.079)
 for(const y of [.35,2.19]){
  box(door,0x193b68,-.71,y,0,1.42,.157,.13)
  box(door,0x392a35,-.3,y,.078,.69,.109,.045)
  cyl(door,brass,.009,y,.015,.057,.243)
  for(let j=0;j<3;j++)ball(door,brass,-.116-.201*j,y,.104,.024)
 }
 for(const s of [-1,1])ring(door,brass,-1.15,.894,.086*s,.096)
 const latch=group(door,-1.32,1.06,-.092)
 box(latch,0x564750,0,0,0,.43,.054,.065)
 ball(latch,brass,.121,0,-.069,.048)
 for(let i=0;i<2;i++)box(door,brass,-1.352+.248*i,1.06,-.087,.054,.143,.104)
 box(walls,oak,0,.784,.223,2.53,.126,.572)
 box(walls,brass,0,.799,.508,2.54,.018,.02)
 for(let i=-1;i<=1;i++)box(walls,trim,i*1.042,.386,.29,.13,.77,.15)
 for(let j=0;j<3;j++){
  const screen=group(walls,-1.211-.1*(j%2),0,1.04+.384*j)
  screen.rotation.y=.37*(j%2?1:-1)
  box(screen,0x467474,0,.933,0,.048,1.49,.435)
  for(let s of [-1,1])box(screen,oak,0,.932,.202*s,.074,1.86,.064)
  for(let h of [.21,.35,1.57,1.7])box(screen,brass,0,h,0,.069,.032,.43)
 }
 const basin=group(walls,.24,.875,.269)
 for(let j=0;j<5;j++)cyl(basin,j===3?brass:0x337884,0,.026*j,0,.159+.025*j,.033)
 cyl(basin,0x99deed,0,.125,0,.242,.01)
 ring(basin,brass,0,.14,0,.261).rotation.x=PI/2
 const jar=group(room,.774,.85,.206)
 ball(jar,ivory,0,.15,0,.132,.167,.132)
 cyl(jar,0x488686,0,.306,0,.073,.145)
 cyl(jar,brass,0,.371,0,.091,.02)
 ring(jar,ivory,.124,.215,0,.093)
 const stream=cyl(room,0xadfaff,.31,1.15,.262,.012,.33)
 const towel=group(room,.68,.851,.453)
 for(let j=0;j<10;j++)box(towel,j===8?0x316174:ivory,0,-.046*j,.076,.264,.053,.046)
 box(towel,ivory,0,0,-.035,.265,.024,.24)
 batch(walls);batch(latch)
 // El hueco de la ventana se cierra con vidrio esmerilado.
 for(const s of [-1,1])box(room,new T.MeshBasicMaterial({color:0xfff2d8}),1.56*s,2.43,1.31,.036,.6,1.02)
 const glass=mirror(parent)
 return {room,door,latch,stream,jar,towel,...glass}
}
