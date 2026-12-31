// El séptimo campanario se comparte entre el montaje y el Estudio 3D.
import * as T from 'three'
import {bellSite} from './city.js'
import {contact,fitGrip} from './actor.js'
import {V,group,box,ball,ring,cyl,line,at,PI,sin,cos} from './market.js'

const stone=0xe0a877,block=0xb66e50,cream=0xffdea5,wood=0x70352a,cedar=0xb76232,iron=0x412d3b
const slate=0x234e79,brass=0xb46725,gold=0xffc052,red=0xb52c44
const sides=[-1,1],{px,pz,foot}=bellSite
// El andamio queda por fuera del pilar derecho y debajo de las tres ménsulas.
const deckY=29.36,wallZ=pz+.85,deckZ=wallZ+.5,boltY=34.88,lipY=21.89
const anchors=[[-.86,0],[.86,0],[.73,.43]]

function beam(p,c,x,y,z,X,Y,Z,w,d=w){
 const v=V(X-x,Y-y,Z-z)
 const b=box(p,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,v.length(),d)
 b.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
 return b
}
function arc(p,r,y,z,width,depth,c,count=19){
 for(let i=0;i<count;i++){
  const a=(i+.5)*PI/count
  box(p,i===(count-1)/2?cream:c,r*cos(a),y+r*sin(a),z,width,r*PI/count*1.04,depth).rotation.z=a
 }
}
// Las dos agujas enmarcan una tercera torre más baja. Comparten la galería
// del pasaje, pero la celosía, los huecos y las cornisas siguen cada fuste.
function lancet(side,x,y,z,width,height){
 const win=group(side,x,y,z)
 const r=width*.5,h=height*.5
 box(win,iron,0,0,0,width,height,.13)
 ball(win,iron,0,h,0,r,r,.062)
 box(win,slate,0,.035,.08,width*.79,height-.08,.04)
 box(win,cream,0,.07,.115,.075,height+.16,.105)
 box(win,brass,0,h*.31,.125,width,.078,.112)
 for(const s of sides)box(win,cream,s*r,0,.12,.135,height,.176)
 arc(win,r,h,.12,.143,.178,cream,9)
 box(win,block,0,-h-.117,.09,width+.44,.23,.36)
 box(win,cream,0,-h,.13,width+.56,.083,.42)
}
function spire(base,s){
 const shaft=group(base,s*px,0,wallZ-2.02)
 box(shaft,stone,0,23.1,0,4.04,36.2,4.04)
 for(const i of sides)for(const j of sides){
  box(shaft,block,1.91*i,23.14,1.91*j,.41,36.02,.41)
  box(shaft,cream,2.066*i,23.14,2.066*j,.19,36.02,.19)
 }
 for(const y of [5.2,10.45,15.79,21.12,26.57,32,36.22,41.1]){
  box(shaft,block,0,y,0,4.38,.32,4.38)
  box(shaft,cream,0,y+.19,0,4.5,.12,4.5)
 }
 for(let j=0;j<4;j++){
  const side=group(shaft)
  side.rotation.y=j*PI/2
  for(const [k,y] of [7.56,12.81,18.16,23.54,28.89,33.78,38.45].entries()){
   if(s>0&&j===0&&k===4)continue // Paño que está pintando el obrero.
   if(k===5)lancet(side,0,y,2.04,1.35,2.07)
   else for(const x of [-.787,.787])lancet(side,x,y,2.04,.93,k===6?2.89:3.09)
  }
  const pennant=group(side,0,15.52,2.39)
  cyl(pennant,brass,0,0,0,.062,1.7).rotation.z=PI/2
  box(pennant,red,0,-1.98,0,1.23,3.94,.061)
  box(pennant,red,0,-3.9,0,.865,.865,.061).rotation.z=PI/4
  ring(pennant,gold,0,-.93,.061,.373)
  box(pennant,gold,0,-.93,.061,.342,.342,.084).rotation.z=PI/4
  for(const d of sides)box(pennant,gold,d*.536,-1.976,.04,.046,3.94,.04)
 }
 // Cubierta de cuatro aguas con bandas de pizarra y remate de cobre.
 for(let j=0;j<7;j++){
  const y=41.39+j*1.14
  const r=3.45*(1-j/7)
  const cone=new T.Mesh(new T.CylinderGeometry(Math.max(.024,r-.545),r,1.26,4,1,false,PI/4),new T.MeshStandardMaterial({color:j%2?slate:0x30639a}))
  shaft.add(cone);cone.position.y=y+.61
 }
 box(shaft,brass,0,41.38,0,4.88,.16,4.88)
 ball(shaft,gold,0,49.48,0,.258)
 cyl(shaft,brass,0,49.94,0,.082,1.32)
 ball(shaft,gold,0,50.64,0,.113)
}
function stonework(base){
 // Conservar el paso libre entre las cuatro pilas a nivel de la calle.
 for(const s of sides){
  spire(base,s)
  for(const j of sides){
   box(base,stone,s*px,7.5,j*pz,1.48,15,1.48)
   for(const y of [.26,4.68,8.14,14.74])box(base,block,s*px,y,j*pz,foot,.53,foot)
   beam(base,wood,s*(px-.64),2.8,j*pz,s*(px-3.02),5,j*pz,.49,.75)
  }
 }
 box(base,stone,0,9.9,0,13.14,9.85,11.1)
 for(const y of [5.17,9.96,14.87]){
  box(base,block,0,y,0,13.95,.42,11.93)
  box(base,cream,0,y+.25,0,14.19,.14,12.15)
 }
 for(let j=0;j<4;j++){
  const face=group(base)
  face.rotation.y=j*PI/2
  for(const h of [7.28,12.08]){
   for(const x of [-2.22,0,2.22])lancet(face,x,h,j%2?6.59:5.57,1.25,2.68)
  }
  const archway=group(face,0,0,3.67)
  for(const x of [-2.13,0,2.13])lancet(archway,x,17.16,.056,1.09,2.43)
  arc(archway,3.27,26.23,0,.62,.83,stone)
  arc(archway,3.01,26.23,.44,.17,.15,cream)
  box(archway,cream,0,29.37,.48,.48,.76,.28)
  for(const s of sides)beam(archway,wood,s*3.41,27.64,0,s*1.84,30.42,0,.29)
 }
 box(base,stone,0,17.19,0,7.34,4.41,7.34)
 for(const x of sides)for(const z of sides){
  box(base,stone,3.38*x,24.94,3.38*z,.98,10.96,.98)
  box(base,cream,3.38*x,24.94,3.898*z,.44,10.96,.095)
 }
 for(const y of [19.54,30.29]){
  box(base,block,0,y,0,8.09,.52,8.09)
  box(base,cream,0,y+.29,0,8.23,.134,8.23)
 }
}
// Sección de fundición en metros. El labio vuelve hacia dentro para dejar la boca hueca.
function bronzeBell(base){
 const bell=group(base,0,lipY,0)
 bell.scale.set(.458,.606,.458)
 const profile=[
  [4.91,0,0x5b2b22],[5.77,0,0xa35524],[5.93,.16,0xffc251],[5.93,.35,0xffcd63],
  [5.74,.48,0xb06624],[5.45,.82,0xf5a840],[5.02,1.49,0xcd7122],[4.72,2.17,0xf5a83a],
  [4.38,3.37,0xffc252],[4.02,5.41,0xe69230],[3.75,7.89,0xc86f22],[3.6,9.32,0xf6a841],
  [3.39,10.03,0xffc965],[3.03,10.67,0xd98b30],[2.43,11.14,0xe29432],[1.39,11.61,0xaa5a22],
  [0,11.76,0x7c3b24],[0,10.98,0x472232],[1.23,10.93,0x522432],[2.47,10.31,0x51292a],
  [2.98,9.26,0x5e2d24],[3.28,6.38,0x713426],[3.71,3.39,0x834026],[4.32,1.18,0x954624],[4.91,0,0xb2672d]
 ]
 const lathe=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),80)
 const colors=[]
 for(let i=0;i<lathe.attributes.position.count;i++){
  const [,y,c]=profile[i%profile.length],a=Math.floor(i/profile.length)*PI/40
  // Reflejos suaves y pátina en el bronce, también con sombras desactivadas.
  const glint=1+.31*cos(2*a+.12*y)+.18*cos(5*a+.1*y)+.047*sin(13*a)
  colors.push(...new T.Color(c).multiplyScalar(glint).toArray())
 }
 lathe.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const shell=new T.Mesh(lathe,new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.22}))
 shell.name='Campana de Valdoria'
 bell.add(shell)
 // Filetes de fundición y medallones de ocho puntas.
 for(const [r,y,t,c] of [[5.36,.91,.11,gold],[5.09,1.36,.085,brass],[4.77,2.08,.12,gold],
  [4.43,3.22,.085,brass],[3.74,7.98,.123,gold],[3.69,8.32,.067,brass],[3.55,9.63,.135,gold]]){
  const moulding=ring(bell,c,0,y,0,r)
  moulding.scale.z=t/.075
  moulding.rotation.x=PI/2
 }
 for(let i=0;i<32;i++){
  const face=group(bell)
  face.rotation.y=i*PI/16
  box(face,gold,0,2.66,4.593,.381,.381,.135).rotation.z=PI/4
  ball(face,gold,0,8.97,3.64,.118,.118,.118)
  if(i%8)continue
  const sun=group(face,0,5.54,4.04)
  sun.rotation.x=.164
  ball(sun,brass,0,0,0,1.29,1.29,.167)
  ring(sun,gold,0,0,.091,1.08)
  ball(sun,gold,0,0,.158,.812,.812,.117)
  for(let j=0;j<8;j++){
   const ray=group(sun)
   ray.rotation.z=PI*j/4
   box(ray,gold,0,1.44,-.069,.428,.428,.32).rotation.z=PI/4
  }
 }
 cyl(bell,iron,0,4.84,0,.236,12.12)
 ball(bell,brass,0,-1.19,0,.835,.954,.835)
 ball(bell,iron,0,-1.98,0,.38)
 for(const x of [-1,0,1]){
  ring(bell,brass,1.12*x,11.79,0,.61)
  box(bell,iron,1.12*x,12.73,0,.34,1.83,1.69)
  ball(bell,gold,1.12*x,12.91,.86,.133)
 }
 box(bell,wood,0,12.94,0,9.2,1.03,1.55)
 cyl(bell,iron,0,12.94,0,.34,15.12).rotation.z=PI/2
 for(const s of sides){
  box(bell,wood,s*7.41,12.61,0,.78,.92,15.88)
  cyl(bell,brass,s*7.41,12.94,0,.636,1.04).rotation.z=PI/2
 }
 return shell
}
// Media cubierta de pizarra. Por el otro faldón se ven el cielo y la armadura.
function roof(parent){
 const base=group(parent,0,8.13,0)
 base.scale.set(.512,.64,.635)
 const eave=35.55,rise=9.79,span=7.47
 for(const s of sides){
  box(base,wood,0,34.38,s*pz,13.99,.64,.71)
  box(base,cedar,s*px,34.93,0,.71,.55,12.52)
  box(base,wood,s*span,35.41,0,.51,.46,13.72)
  for(const z of [-6.32,-4.96,-2.48,0,2.48,4.96,6.32])
   beam(base,cedar,s*span,eave,z,0,eave+rise,z,.43)
  for(const t of [.15,.38,.65,.85])
   box(base,wood,s*span*(1-t),eave+rise*t-.51,0,.33,.35,13.1)
  for(let j=0;j<14;j++){
   const t=(j+.39)/14
   const row=group(base,s*(span*(1-t)+.21),eave+rise*t+.17,0)
   row.rotation.z=-s*Math.atan2(rise,span)
   for(let i=0;i<12;i++){
    if(s>0&&i>2&&j>1+(i%3===0?1:0))continue
    box(row,[slate,0x326697,0x417baa][(i+2*j)%3],0,0,(i-5.5)*1.115,1.04,.17,1.127)
   }
   if(s<0)box(row,brass,0,0,6.743,1.013,.207,.18)
  }
 }
 box(base,wood,0,eave+rise,0,.55,.52,13.89)
 for(const z of [-6.32,6.32]){
  box(base,wood,0,eave,z,15.14,.43,.48)
  box(base,cedar,0,eave+4.88,z,.43,9.78,.43)
  for(const s of sides)beam(base,cedar,0,eave+.3,z,s*3.65,eave+4.92,z,.27)
  for(const x of [-6,-3,0,3,6])ball(base,brass,x,eave,z+Math.sign(z)*.25,.105)
 }
}
function hoist(base){
 // Pasarela lateral, escalera y cabrestante que eleva un palé de tejas.
 for(const z of [-5,0,5]){
  beam(base,wood,px,30.06,z,8.41,32.6,z,.24)
  box(base,wood,7.32,32.6,z,2.86,.26,.29)
  box(base,cedar,8.36,33.61,z,.19,2.28,.21)
 }
 for(let j=0;j<4;j++)box(base,j%2?wood:cedar,6.94+j*.43,32.82,0,.406,.18,11.26)
 for(const y of [33.44,34.61])box(base,cedar,8.36,y,0,.16,.17,10.3)
 const ladder=group(base,8.54,30.75,-3)
 ladder.rotation.z=.21
 for(const s of sides)box(ladder,cedar,s*.057,0,s*.452,.125,6.74,.12)
 for(let i=-6;i<=6;i++)box(ladder,wood,0,.48*i,0,.142,.12,1.03)
 const derrick=group(base,7.84,32.78,-.46)
 box(derrick,wood,0,3.74,0,.48,7.66,.48)
 beam(derrick,cedar,0,4.07,0,3.73,7.05,0,.35)
 box(derrick,cedar,1.94,7.14,0,6.27,.46,.43)
 for(const x of [0,4.46]){
  box(derrick,iron,x,7.14,0,.33,.59,.52)
  cyl(derrick,brass,x,6.78,0,.398,.26).rotation.x=PI/2
  ball(derrick,iron,x,6.78,.122,.14)
 }
 cyl(derrick,wood,4.46,1.23,0,.068,11.06)
 for(const s of sides)beam(derrick,wood,4.46,-4.29,0,4.46+s*1.02,-6.16,0,.085)
 box(derrick,wood,4.46,-6.22,0,2.34,.27,1.37)
 for(let j=0;j<4;j++)box(derrick,j%2?slate:0x4079a0,4.46,-5.96+j*.18,0,1.47,.145,1.11)
 for(const [offset,depth] of anchors){
  const x=px+offset
  box(base,wood,x,35.14,5.87,.226,.319,3.14)
  box(base,iron,x,35.14,deckZ+depth,.256,.36,.233)
  ring(base,iron,x,boltY,deckZ+depth,.141)
 }
}
function tower(parent){
 const base=group(parent,bellSite.x,0,bellSite.z)
 stonework(base)
 const shell=bronzeBell(base)
 roof(base)
 hoist(base)
 // Agrupar el decorado inmóvil por geometría y material.
 base.updateWorldMatrix(true,true)
 const inverse=base.matrixWorld.clone().invert(),batches=new Map()
 base.traverse(o=>{
  if(!o.isMesh||o===shell)return
  const key=o.geometry.uuid+o.material.uuid
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(o)
 })
 const bellMatrix=new T.Matrix4().multiplyMatrices(inverse,shell.matrixWorld)
 base.clear()
 shell.applyMatrix4(bellMatrix)
 shell.castShadow=shell.receiveShadow=true
 base.add(shell)
 for(const list of batches.values()){
  const mesh=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  list.forEach((o,i)=>mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
  mesh.receiveShadow=mesh.castShadow=true;base.add(mesh)
 }
 return base
}

export function belfry(world,m){
 const base=tower(world.layers.city)
 const {roofer:a,scaffold:deck,bucket,brush,safety,safetyL,safetyR}=m
 world.layers.city.add(deck,bucket,brush,safety,safetyL,safetyR,a.root)
 const linen=0xffebbf,leather=0x60372a
 ball(a.head,0x99513b,0,.266,-.037,.457,.268,.46)
 cyl(a.head,0xbc6441,0,.2,-.024,.432,.109)
 ball(a.head,0xab5334,.342,.19,-.22,.095,.072,.1)
 for(const d of [a.left,a.right]){
  cyl(d.elbow,linen,0,-.087,0,.085,.075)
  box(d.hip,0x926547,0,-.213,.09,.116,.091,.013)
  box(a.spine,leather,.099*d.i,.26,.167,.052,.41,.043).rotation.z=-d.i*.41
  box(a.spine,leather,.099*d.i,.26,-.16,.056,.41,.048).rotation.z=d.i*.58
  for(let j=0;j<4;j++){
   ball(d.shoulder,0xfff9df,.033*sin(j*5),-.065*j,.081,.016+.006*sin(j))
   ball(d.knee,linen,.029*cos(j),-.026*j,.079,.013)
  }
 }
 box(a.spine,wood,-.224,.046,.097,.03,.29,.033).rotation.z=.19
 box(a.spine,iron,-.25,.185,.095,.132,.068,.072)
 ring(a.spine,iron,0,.21,-.197,.057)
 for(const s of [-1,1]){
  box(deck,wood,s*.86,-.064,0,.16,.102,.64)
  box(deck,iron,s*.86,.065,0,.092,.184,.12)
 }
 box(deck,wood,.59,.08,.13,.31,.054,.06)
 box(deck,iron,.71,.087,.13,.08,.085,.187)
 const hanger=(x,y,z)=>at(base,px+x,deckY+y,deckZ+z)
 const mark=box(base,linen,px,deckY+1.12,wallZ+.009,1,.114,.019)
 // La línea de vida pasa por un bloqueador lateral, lejos de la cabeza.
 const eye=ring(deck,brass,.72,1.04,.382,.049)
 const lifeline=cyl(world.layers.city,leather,0,0,0,.018,1)
 const lash=cyl(deck,leather,0,0,0,.018,1)
 line(lash,eye.position,V(.86,.11,.19))
 const hooks=anchors.map(([x,z])=>at(base,px+x,boltY,deckZ+z))
 function paint(t){
  const u=((t%8)+8)%8,S=(l,h)=>T.MathUtils.smoothstep(u,l,h)
  const dip=S(0,1)-S(1.21,2.23),turn=S(2,3.57)-S(6.3,7.94)
  const stroke=S(3.3,4)-S(5.5,6.13),slip=S(5.6,5.94)-S(6.1,7.42)
  const tilt=.023*sin(1.95*t)-.071*slip
  deck.position.copy(hanger(.046*sin(t*1.95),0,0))
  deck.rotation.z=tilt
  line(safetyL,hooks[0],at(deck,-.86,.11,0))
  line(safetyR,hooks[1],at(deck,.86,.11,0))
  line(lifeline,hooks[2],at(eye))
  bucket.position.copy(at(deck,-.55,.042,.095));bucket.rotation.z=tilt
  a.root.position.copy(at(deck,.035+.07*turn,.043,0))
  a.root.rotation.set(0,-1.34-.91*turn,tilt,'ZXY')
  a.update(u,{clock:t,emotion:slip>.4?'scared':'tired',hood:false,pose:'idle',
   lean:.12+.66*dip-.13*turn,headPitch:.29+.31*dip-.6*turn+.64*slip,headYaw:-.22+.47*turn,
   hipOffset:-.07*slip-.279*dip,
   stretchL:.15,liftL:.053*stroke,
   lh:[.21,.79-.41*dip+.46*stroke,.29,1,1.19,.84],rh:[-.31-.24*slip,.77+.19*slip,.18,1,1.74,.53]})
  // La palma guía la brocha entre el cubo y el remate de piedra.
  // El trazo queda en la cara de la pilastra, sin prolongar el mango.
  const sweep=S(4,4.76)-S(4.76,5.46)
  const dx=-.296-.152*sweep
  const target=at(bucket,0,.251+.31*(1-dip),0).lerp(hanger(dx,1.12,-.48),turn)
  const palm=at(deck,-.314,.47+.299*(1-dip),.136)
  palm.lerp(hanger(-.271-.061*sweep,.986,-.188),turn)
  palm.sub(target).setLength(.3275).add(target)
  contact(a,a.left,palm,1,1.19)
  brush.position.copy(at(a.left.grasp))
  fitGrip(a.left,brush.position,.018,1,true)
  brush.quaternion.setFromUnitVectors(V(0,1,0),target.sub(brush.position).normalize())
  const width=.064+.152*S(4,4.76)
  mark.scale.x=width
  mark.position.x=px-.264-width/2
  mark.visible=u>=3.9
  line(safety,at(eye),at(a.spine,0,.21,-.197))
 }
 paint(4)
 return {base,paint,hanger,boltY,summits:[at(base,-px,50.75,wallZ-2.02),at(base,0,37.31,0),at(base,px,50.75,wallZ-2.02)]}
}
