import * as T from 'three'
import {Actor} from './actor.js'
export const V=(...p)=>new T.Vector3(...p)
export const sin=Math.sin
export const cos=Math.cos
export const PI=Math.PI
export function put(g,x,y,z){g.position.set(x,y,z);return g}
export function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);return put(g,x,y,z)}
const geo={ball:new T.SphereGeometry(1,16,10),box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,12),disc:new T.TorusGeometry(1,.075,7,36)}
const mats=new Map()
function obj(p,type,c,x,y,z,a,b,d){
 let mat=mats.get(c)
 if(!mat){mat=typeof c==='object'?c:new T.MeshStandardMaterial({color:c,roughness:.88});mats.set(c,mat)}
 const m=new T.Mesh(geo[type]||type,mat)
 m.scale.set(a,b,d);p.add(m);m.receiveShadow=true;return put(m,x,y,z)
}
export function ball(p,c,x,y,z,a,b=a,d=a){return obj(p,'ball',c,x,y,z,a,b,d)}
export function box(p,c,x,y,z,a,b,d){return obj(p,'box',c,x,y,z,a,b,d)}
export function cyl(p,c,x,y,z,r,h){return obj(p,'rod',c,x,y,z,r,h,r)}
export function ring(p,c,x,y,z,r){return obj(p,'disc',c,x,y,z,r,r,r)}
export function line(m,a,b){
 const D=b.clone().sub(a);m.position.copy(a).lerp(b,.5);m.scale.y=Math.max(.0001,D.length());if(D.length()>1e-5)m.quaternion.setFromUnitVectors(V(0,1,0),D.normalize())
}
export function at(p,x=0,y=0,z=0){return p.localToWorld(V(x,y,z))}
// Un mismo punto material sobre la palma o el borde, también entre dos dueños.
export function pin(object,local,target){
 const offset=local.clone().multiply(object.scale).applyQuaternion(object.quaternion)
 object.position.copy(object.parent.worldToLocal(target.clone())).sub(offset)
}
export function grip(a,l=false){return at(l?a.left.hand:a.right.hand,0,.079,.018)}
const gold=0xf8bc4e,brass=0xa55a26,cedar=0x884022,dark=0x49283a,cream=0xffe4a9
export function glow(c){return new T.MeshBasicMaterial({color:c})}
function barrel(p,x,y,z,w=.29){
 let g=group(p,x,y,z)
 cyl(g,0xb36938,0,0,0,w,w*.82)
 for(let i of [-1,1])cyl(g,0x633036,0,i*w*.32,0,1.02*w,.035)
 return g
}
export const DX=-6.8
function hat(p,c,clip=false){
 const h=group(p,0,.295,0)
 const m1=clip?new T.MeshStandardMaterial({color:c,roughness:.88}):c
 const m2=clip?new T.MeshStandardMaterial({color:gold,roughness:.88}):gold
 cyl(h,m1,0,0,0,.47,.044);cyl(h,m1,0,.11,0,.315,.21);cyl(h,m2,0,.046,0,.324,.044)
 if(clip)h.userData.mats=[m1,m2]
 return h
}
function fruit(p,color=0x2584f5,r=.105){
 const g=group(p)
 ball(g,color,0,0,0,r,r*1.06,r)
 ball(g,0x85c148,.043,r*1.12,0,.078,.028,.048).rotation.z=.3
 cyl(g,cedar,0,r,0,.011,.093)
 ball(g,0xfff6d2,-.034,r*.43,-r*.84,r*.15)
 return g
}
function crate(p,x,z,h=.32){
 const m=group(p,x,0,z);box(m,cedar,0,h/2,0,.72,h,.61)
 for(let i of [-1,1]){box(m,0xd59752,0,h*.5,i*.306,.69,.046,.025).rotation.z=.31
 for(let j of [-1,1])box(m,brass,i*.32,h*.5,j*.305,.05,h,.05)}
 return m
}
function roll(p){
 let g=group(p)
 ball(g,0xb85b22,0,-.052,0,.154,.05,.132)
 box(g,0xffbe33,0,0,0,.29,.028,.245).rotation.y=.19
 ball(g,0xeb963d,0,.049,0,.154,.076,.132)
 for(let i of [-1,0,1])ball(g,0xffcb72,.073*i,.118-.013*Math.abs(i),0,.014,.009,.038).rotation.y=.49
 return g
}
export function figure(p,skin,hair,cape,tunic,size=1,ears=false,gait='brisk',phaseOffset,design={}){
 const a=new Actor({horns:false,skin,hair,cape,tunic,ears,gait,phaseOffset,...design})
 a.root.scale.setScalar(size);p.add(a.root)
 a.shadow=ball(p,new T.MeshBasicMaterial({color:0x301930,transparent:true,opacity:.32,depthWrite:false}),0,.012,0,.44*size,.012,.3*size)
 return a
}
export function bunny(a){
 a.ears=[]
 for(let s of [-1,1]){
  const e=group(a.head,.162*s,.29,0);a.ears.push(e)
  ball(e,0xffdbba,0,.235,0,.114,.34,.076);ball(e,0xe68289,0,.246,.034,.078,.258,.051)
 }
}
function moustache(a,col=0x542534){
 for(let s of [-1,1])ball(a.head,col,s*.08,-.09,.375,.1,.043,.045).rotation.z=-s*.26
}
function beard(a,col=0x4a434a){
 moustache(a,col)
 ball(a.head,col,0,-.22,.335,.155,.145,.082)
 for(let s of [-1,1])ball(a.head,col,s*.115,-.18,.315,.082,.095,.068)
}
function potion(p,x,y,z,col,h=.22,r=.095){
 const g=group(p,x,y,z)
 const glass=new T.MeshStandardMaterial({color:0xdcf7ff,roughness:.18,transparent:true,opacity:.48})
 const liquid=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.45,roughness:.3})
 ball(g,liquid,0,r*.92,0,r*.88,r*.95,r*.88)
 ball(g,glass,0,r,0,r*1.04,r*1.08,r*1.04)
 cyl(g,glass,0,r*1.95+h*.28,0,r*.36,h*.55)
 cyl(g,0xc68b52,0,r*1.95+h*.58,0,r*.32,.055)
 ring(g,gold,0,r*1.92,0,r*.4)
 return g
}
function curiosStall(p){
 const root=group(p)
 // Pociones sobre el mostrador (z=-12.9..-12.3) y en la repisa trasera (y=1.575, z=-11.72).
 const frontPotions=[
  [-4.72,.99,-12.78,0x3df28a,.22,.095],[-5.02,.99,-12.64,0xff4769,.26,.085],
  [-5.26,.99,-12.82,0x45b8ff,.2,.08],[-4.5,.99,-12.55,0xc66cff,.24,.09],
  [-5.5,.99,-12.6,0xffc83b,.22,.082],[-6.08,.99,-12.86,0x57fff2,.19,.076]
 ]
 const bottles=frontPotions.map(([x,y,z,c,h,r])=>potion(root,x,y,z,c,h,r))
 const shelfPotions=[
  [-4.55,1.58,-11.72,0xff5a78,.24,.088],[-4.95,1.58,-11.72,0x49f29c,.28,.092],
  [-5.35,1.58,-11.72,0x58c2ff,.2,.078],[-5.95,1.58,-11.72,0xd378ff,.26,.09],
  [-6.35,1.58,-11.72,0xffbe42,.22,.082],[-6.7,1.58,-11.72,0x3ff5e8,.25,.085]
 ]
 for(const [x,y,z,c,h,r] of shelfPotions)potion(root,x,y,z,c,h,r)
 // Caldero pequeño con brillo verdoso en la repisa.
 const pot=group(root,-5.65,1.69,-11.72)
 ball(pot,0x382d3f,0,0,0,.19,.15,.19);ring(pot,0x50455a,0,.11,0,.145)
 ball(pot,glow(0x6aff8f),0,.11,0,.13,.035,.13)
 // Percha y búho mágico en el extremo izquierdo del puesto.
 cyl(root,cedar,-4.26,1.22,-12.88,.026,.48)
 cyl(root,cedar,-4.26,1.45,-12.88,.024,.34).rotation.z=PI/2
 const owl=group(root,-4.26,1.47,-12.88)
 ball(owl,0x9d6b43,0,.16,0,.135,.165,.125)
 ball(owl,0xf3dfc0,0,.13,-.065,.092,.11,.08)
 const owlHead=group(owl,0,.34,0)
 ball(owlHead,0xa67349,0,0,0,.12,.11,.11)
 for(const s of [-1,1]){
  ball(owlHead,0xf7e8c8,s*.048,.01,-.088,.044,.044,.025)
  ball(owlHead,0xffc738,s*.048,.01,-.102,.03,.03,.02)
  ball(owlHead,0x1d1324,s*.048,.01,-.112,.018,.018,.015)
  obj(owlHead,new T.ConeGeometry(.032,.08,5),0x7c4e2d,s*.085,.095,-.01,1,1,1).rotation.z=-s*.35
  ball(owl,0x7c4e2d,s*.135,.16,.01,.045,.12,.085).rotation.z=s*.15
 }
 obj(owlHead,new T.ConeGeometry(.028,.065,4),0xf29a2e,0,-.022,-.115,1,1,1).rotation.x=-PI/2
 // Zorrito/gato mágico en una cesta sobre la esquina derecha del mostrador.
 const basket=group(root,-6.58,1.08,-12.56)
 cyl(basket,0xb97b42,0,0,0,.31,.19);ring(basket,0x8b5328,0,.095,0,.31)
 const cat=group(basket,0,.08,0)
 ball(cat,0xe2833c,0,.13,.04,.16,.13,.2)
 ball(cat,0xffead0,0,.11,-.12,.1,.09,.08)
 const catHead=group(cat,0,.27,-.13)
 ball(catHead,0xe98c42,0,0,0,.135,.12,.125)
 ball(catHead,0xffead0,0,-.025,-.095,.075,.052,.055)
 ball(catHead,0xe6657c,0,-.012,-.142,.024,.018,.018)
 for(const s of [-1,1]){
  ball(catHead,0x22142a,s*.055,.02,-.105,.026,.032,.02)
  ball(catHead,0xffffff,s*.061,.03,-.122,.01,.012,.008)
  const ear=obj(catHead,new T.ConeGeometry(.052,.13,4),0xd97631,s*.082,.115,-.01,1,1,1)
  ear.rotation.z=-s*.25
  obj(catHead,new T.ConeGeometry(.028,.085,4),0xf4a8aa,s*.082,.11,-.032,1,1,1).rotation.z=-s*.25
 }
 const catTail=group(cat,0,.15,.2)
 ball(catTail,0xe98c42,0,.09,.09,.065,.13,.065).rotation.x=.55
 ball(catTail,0xffead0,0,.16,.14,.05,.065,.05)
 // Sapito verde mágico en un cojín de musgo en el mostrador.
 cyl(root,0x497d3f,-5.76,1.015,-12.78,.17,.045)
 const frog=group(root,-5.76,1.04,-12.78)
 ball(frog,0x58b847,0,.075,0,.12,.085,.13)
 ball(frog,0xc2f078,0,.05,-.055,.085,.055,.08)
 for(const s of [-1,1]){
  ball(frog,0x58b847,s*.065,.14,-.055,.046)
  ball(frog,0xffe455,s*.065,.145,-.088,.03)
  ball(frog,0x1d1324,s*.065,.145,-.108,.016)
  ball(frog,0x489c3b,s*.11,.045,.04,.05,.04,.07)
 }
 // Jaulita de latón colgada con pajarito azul.
 const cage=group(root,-6.78,1.98,-12.88)
 cyl(cage,brass,0,.32,0,.014,.36)
 ring(cage,gold,0,-.15,0,.17);ring(cage,gold,0,.14,0,.17)
 cyl(cage,cedar,0,-.16,0,.17,.03)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  cyl(cage,gold,.165*cos(a),-.005,.165*sin(a),.008,.3)
 }
 const bird=group(cage,0,-.06,0)
 ball(bird,0x47b9ff,0,0,0,.068,.058,.082)
 ball(bird,0xffdf59,0,.045,-.06,.048)
 obj(bird,new T.ConeGeometry(.016,.045,4),0xf29a2e,0,.04,-.115,1,1,1).rotation.x=-PI/2
 return {root,sample:bottles[0],owl,owlHead,cat,catHead,catTail,frog,cage,bird}
}
export function market(world){
 const p=group(world.scene);p.name='Rodaje'
 const teo=figure(p,'#f1b981','#a55023','#9e2a46','#394e76',.97,false,'squire',.37)
 const milo=figure(p,'#c57a47','#49202a','#774423','#fcdf9c',1.02,false,'merchant',.19)
 moustache(milo);milo.root.scale.x=1.19;hat(milo.head,0x63744b)
 box(milo.spine,0x384f49,0,.137,.172,.43,.53,.08)
 // Tendero gruñón del primer puesto (pociones y animales), distinto a Milo.
 const grumpy=figure(p,'#c98c63','#49424b','#4b2a3c','#596444',.94,false,'merchant',.41)
 grumpy.root.scale.x=1.14;beard(grumpy,0x49424b);hat(grumpy.head,0x3b2c49)
 box(grumpy.spine,0x664030,0,.12,.175,.39,.48,.075)
 potion(grumpy.right.hand,0,.075,-.065,0x44f58f,.16,.065)
 const curios=curiosStall(p)
 const mom=figure(p,'#eca36f','#61304a','#2a827f','#e87f48',.94,false,'bunny',.14,{feminine:true,styleHair:'braid',outfit:'dress',freckles:true})
 const kid=figure(p,'#eca36f','#703545','#efab2a','#ffd47b',.61,false,'bunny',.62,{feminine:true,styleHair:'bob',outfit:'skirt',cheeks:.22})
 bunny(mom);bunny(kid)
 const basket=barrel(mom.left.hand,.055,-.104,.04,.216)
 ring(basket,brass,0,.127,0,.15)
 for(let j=-1;j<=1;j++)ball(basket,0xe7a342,j*.092,.107,0,.06,.165,.07).rotation.z=-j*.28
 const elf=figure(p,'#d5a378','#dcdff8','#7468bc','#63acbf',.94,true,'graceful',.61,{feminine:true,styleHair:'elf',outfit:'cape'})
 ball(elf.grip,glow(0xb4ffff),0,0,0,.071)
 ball(elf.left.hand,cedar,0,-.131,0,.21,.19,.11)
 const man=figure(p,'#a36a4c','#27192b','#37437b','#975fad',1,false,'brisk',.52)
 const bram=figure(p,'#eda86a','#422136','#80462f','#c5a448',.77,false,'merchant',.1)
 moustache(bram);hat(bram.head,0x633339)
 const lady=figure(p,'#c8865a','#6a3147','#993264','#b69760',.92,false,'graceful',.23,{feminine:true,styleHair:'bun',outfit:'apron'})
 const herald=figure(p,'#e6975d','#241d39','#a8333e','#395076',1,false,'brisk',.11)
 hat(herald.head,0x46477a)
 const porters=[
  figure(p,'#93533c','#321f2a','#396661','#d6984f',1,false,'brisk',.2,{styleHair:'curly',outfit:'vest'}),
  figure(p,'#e5ab7a','#854831','#6d3b61','#a75549',.96,false,'brisk',.7,{styleHair:'swept',outfit:'tunic'})
 ]
 const plank=box(p,0xb06d41,0,0,0,3.38,.147,.215)
 const cart=world.layers.city.getObjectByName('carriage'),legs=[],wheels=[]
 cart.traverse(g=>{if(g.name==='hoof')legs.push(g);if(g.name==='wheel')wheels.push(g)})
 const horse=group(p)
 for(let s of [-1,1]){
  ball(horse,dark,3.22,2.035,.17*s,.044)
  ball(horse,cedar,2.98,2.26,.13*s,.066,.18,.05).rotation.z=.2
  ball(horse,dark,3.45,1.93,.09*s,.042)
 }
 ball(horse,dark,1.31,.99,0,.112,.53,.073).rotation.z=-.35
 for(let j=0;j<7;j++)ball(horse,dark,2.5+j*.057,1.37+j*.121,0,.16,.16,.154)
 const mud=group(teo.head)
 for(let i=0;i<9;i++)ball(mud,0x783e2b,.19+.075*sin(i*1.8),-.13+.074*cos(i*2.3),.327-.048*sin(i*1.8),.024+i*.002)
 const drip=ball(teo.head,0x783e2b,.046,-.091,.39,.026,.054,.031)
 // Paño húmedo con pliegues reales y bordes caídos (nunca un bloque rígido) + cubeta de agua junto a Milo.
 function wetClothMesh(parent,cols=16,rows=18){
  const g=new T.PlaneGeometry(1,1,cols,rows),n=g.attributes.position.count
  const colors=new Float32Array(n*3),cDry=new T.Color(0xeaf6fb),cWet=new T.Color(0x9fd3e8),cHem=new T.Color(0x4689a8),tmp=new T.Color()
  for(let y=0,k=0;y<=rows;y++)for(let x=0;x<=cols;x++,k++){
   const u=x/cols,v=y/rows
   const hem=(Math.abs(u-.11)<.035||Math.abs(u-.89)<.035||Math.abs(v-.91)<.032)?1:0
   const damp=.35+.45*sin(v*PI)+.2*cos(u*PI*3)
   tmp.copy(cDry).lerp(cWet,Math.max(0,Math.min(1,damp))).lerp(cHem,.75*hem)
   colors[k*3]=tmp.r;colors[k*3+1]=tmp.g;colors[k*3+2]=tmp.b
  }
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide})
  const mesh=new T.Mesh(g,mat);mesh.castShadow=true;mesh.frustumCulled=false;parent.add(mesh)
  mesh.reshape=fn=>{
   const pos=g.attributes.position
   for(let y=0,k=0;y<=rows;y++)for(let x=0;x<=cols;x++)pos.setXYZ(k++,...fn(x/cols,y/rows))
   pos.needsUpdate=true;g.computeVertexNormals()
  }
  return mesh
 }
 const towel=group(teo.right.hand)
 const towelPad=wetClothMesh(towel,14,16)
 towelPad.reshape((u,v)=>{
  // En la mano derecha (+Y dedos, -Z palma): almohadilla mullida en la palma y faldón plegado cayendo hacia abajo.
  const s=u-.5,pleat=.018*sin(u*PI*4)*(.3+.7*v)
  const x=s*(.11+.11*v)+.014*sin(v*PI*2)
  const y=.095-.18*v-.035*s*s*v
  const z=-.046+.16*v*v+pleat+.015*cos(u*PI*2)
  return [x,y,z]
 })
 const drops=Array.from({length:21},()=>ball(p,0x73431e,0,0,0,.026,.046,.027))
 const puddle=ball(p,0x626585,0,.012,-16.17,.73,.012,.39)
 const blue=[]
 const bright=glow(0x83fffc)
 const counter=box(p,0x864226,-4.05+DX,.93,-13.33,1.22,.10,.72)
 const supports=[-1,1].map(i=>box(p,cedar,-4.05+DX+i*.52,.47,-13.29,.09,.94,.43))
 const bag=barrel(p,-3.72+DX,1.13,-13.43,.207)
 // Cubeta de madera con agua limpia al costado libre de Milo para mojar y escurrir el trapo.
 const washTub=group(p,-2.56+DX,0,-13.48)
 crate(washTub,0,0,.34).scale.set(.74,1,.78)
 obj(washTub,new T.CylinderGeometry(.285,.235,.36,16),0xa96234,0,.52,0,1,1,1)
 for(const h of [.41,.63])obj(washTub,new T.CylinderGeometry(.293*(h>.5?1:.88),.293*(h>.5?1:.88),.032,16),0x4e3038,0,h,0,1,1,1)
 ring(washTub,0x7a4222,0,.7,0,.272).rotation.x=PI/2
 const waterMat=new T.MeshStandardMaterial({color:0x5fd0f2,emissive:0x1b6b8a,emissiveIntensity:.28,roughness:.16,transparent:true,opacity:.88})
 cyl(washTub,waterMat,0,.672,0,.258,.018)
 const rippleMat=new T.MeshBasicMaterial({color:0xdcfaff,transparent:true,opacity:.62})
 const washRipple=ring(washTub,rippleMat,0,.682,0,.08)
 washRipple.rotation.x=PI/2;washRipple.visible=false
 const spareCloth=wetClothMesh(washTub,10,12)
 spareCloth.reshape((u,v)=>{
  const s=u-.5,over=v<.38?v/.38:1-(v-.38)/.62
  const r=.255+.042*(v>.38?1:-1)*Math.min(1,Math.abs(v-.38)*3.2)
  const y=.718-.19*(v<.38?(.38-v)*1.2:(v-.38)*1.35)-.015*s*s
  return [.24+s*.13,y,r*.78+.01*sin(u*PI*3)+0*over]
 })
 const washDrops=Array.from({length:6},()=>ball(p,0x8ceaff,0,0,0,.017,.032,.017))
 const apple=fruit(p,0xe62135,.12)
 const pears=Array.from({length:3},()=>fruit(p,0xa3c238,.095))
 const appleMagic=group(p)
 for(let j=0;j<12;j++)ball(appleMagic,bright,.17*cos(j*PI/6),.053*sin(j),.17*sin(j*PI/6),.013)
 for(let j=0;j<12;j++){
  blue.push(fruit(p,j%2?0x197fe7:0x36b8fa,.113))
 }
 const cloth=group(p)
 const clothSheet=wetClothMesh(cloth,16,18)
 cloth.userData.shape=(wring=0,sway=0)=>{
  clothSheet.reshape((u,v)=>{
   const s=u-.5,pinch=.26+.74*v
   const width=(.075+.165*pinch)*(1-.44*wring*sin(v*PI))
   const twist=wring*1.9*(v-.25)
   const lx=s*width,lz=.024*sin(u*PI*3.4)*pinch*(1-.35*wring)+.014*cos(v*PI*2)
   const x=lx*cos(twist)-lz*sin(twist)+sway*v*v
   const z=lx*sin(twist)+lz*cos(twist)+.45*sway*v*v
   const y=.035-.255*v-.042*s*s*v+.022*wring*sin(v*PI)
   return [x,y,z]
  })
 }
 cloth.userData.shape(0,0)
 const mudHand=group(teo.right.hand)
 for(let j=0;j<12;j++)ball(mudHand,0x733f2b,sin(j*7)*.045,.04+.055*cos(j),.038*sin(j*2),.035,.029,.024)
 const delivery=group(p),handles={}
 // La carga descansa sobre dos patines a 22,5 cm del origen. Las asas
 // sobresalen del listón para que los nudillos rodeen el mango.
 for(const side of [-1,1]){
  box(delivery,cedar,.21*side,-.21,0,.068,.03,.398)
  for(const j of [-1,0,1]){
   box(delivery,j?0xab5d30:0xc3793d,.251*side,.123*j,0,.031,.116,.371)
   box(delivery,j?0xb96936:0xcf8243,0,.123*j,.183*side,.511,.116,.03)
  }
  for(const end of [-1,1]){
   box(delivery,0x77422e,.237*end,0,.194*side,.042,.399,.026)
   for(const y of [-.153,.153])ball(delivery,brass,.237*end,y,.21*side,.011)
  }
  for(const y of [-.154,.064])box(delivery,brass,.13,y,.248*side,.043,.033,.128)
  handles[side]=cyl(delivery,0x5b3329,.13,-.045,.294*side,.025,.218)
 }
 box(delivery,cedar,0,.091,0,.49,.025,.345)
 for(let j=-1;j<=1;j++)for(let i of [-1,1]){
  const orange=fruit(delivery,j===0?0xf2b12b:0xe7781e,.077)
  orange.position.set(.154*j,.159+.007*i*j,.076*i)
 }
 const beam=cyl(p,bright,0,0,0,.011,1),spark=group(p)
 for(let i=0;i<14;i++)ball(spark,bright,.15*sin(i*2.4),.16*cos(i*3.37),.10*sin(i*4.8),.007+.006*(i%2))

 const seat1=crate(p,-8.04+DX,-13.55),seat2=crate(p,-9.02+DX,-13.55)
 const bread=roll(p),half=roll(p)
 // La mitad que ofrece a Teo lleva una segunda loncha de queso.
 box(half,0xffcf48,-.019,.023,.003,.333,.034,.24).rotation.y=-.19
 const flask=group(p)
 for(const s of [-1,1]){
  cyl(flask,cedar,s*.193,0,0,.022,.172)
  for(const h of [-.086,.086])box(flask,brass,s*.155,h,0,.102,.027,.028)
 }
 ball(flask,0x406887,0,0,0,.145,.17,.102);cyl(flask,cedar,0,.172,0,.05,.08)
 box(flask,0x8c5027,0,.098,0,.058,.41,.05)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)box(flask,gold,0,0,s*.108,.165,.022,.012).rotation.z=j*PI/4
  ball(flask,gold,0,0,s*.11,.052,.052,.019)
  box(flask,cream,0,0,s*.126,.016,.18,.011)
  box(flask,cream,0,-.048,s*.128,.092,.02,.016)
 }
 const notice=group(p,-10.47+DX,1.49,-12.99)
 box(notice,0x6d3027,0,-.53,0,.095,2,.08)
 box(notice,dark,0,0,0,.84,1.16,.064)
 box(notice,cream,0,0,-.04,.75,1.054,.017)
 ball(notice,dark,0,.012,-.054,.227,.263,.026)
 for(let s of [-1,1]){
  obj(notice,new T.ConeGeometry(.096,.365,8),dark,.19*s,.247,-.063,1,1,1).rotation.z=-s*.39
  ball(notice,0xfa7d42,.102*s,.03,-.092,.059,.02,.014).rotation.z=s*.32
 }
 // Apunte de la guardia al margen, en tinta violeta.
 const detail=group(notice,-.284,-.17,-.084)
 detail.rotation.z=-.32
 obj(detail,new T.ConeGeometry(.055,.207,12),0x482450,0,.044,0,1,1,1)
 for(let i=0;i<3;i++)cyl(detail,0xdf98ff,0,-.038+i*.029,0,.052-i*.007,.013)
 for(let j=0;j<3;j++)box(notice,dark,0,-.326-j*.054,-.062,.55-j*.099,.018,.02)
 // Portal dimensional con profundidad, vórtice animado y borde luminoso (para atravesar sin encoger).
 const portal=group(p,-10.35,1.12,-17.35)
 const portalVoid=new T.MeshBasicMaterial({color:0x140d33,side:T.DoubleSide})
 const portalDepth=new T.MeshBasicMaterial({color:0x2c1b68,transparent:true,opacity:.85,side:T.DoubleSide})
 const portalRimA=new T.MeshBasicMaterial({color:0x7850ff})
 const portalRimB=new T.MeshBasicMaterial({color:0x4ceeff})
 const portalRimC=new T.MeshBasicMaterial({color:0xf3fbff})
 const iris=obj(portal,new T.CircleGeometry(1,36),portalVoid,0,0,-.03,.82,1.18,1)
 obj(portal,new T.CircleGeometry(1,36),portalDepth,0,0,-.01,.74,1.07,1)
 for(let j=0;j<3;j++){
  const r=ring(portal,[portalRimA,portalRimB,portalRimC][j],0,0,.015-j*.018,.86-.05*j)
  r.scale.set(.86-.05*j,1.22-.07*j,.65)
 }
 const vortex=group(portal,0,0,.008)
 for(let j=0;j<6;j++){
  const a=j*PI/3
  const arc=ring(vortex,j%2?portalRimB:portalRimA,.06*cos(a),.08*sin(a),-.005*(j%3),.56-.07*j)
  arc.scale.set(.58-.06*j,.84-.08*j,.35)
  arc.rotation.z=a
 }
 for(let j=0;j<14;j++){
  const a=j*.95,r=.22+.48*(j/14)
  ball(vortex,j%2?portalRimC:portalRimB,r*cos(a),r*1.4*sin(a),.015,.022,.022,.022)
 }
 const stars=group(portal)
 for(let j=0;j<22;j++)ball(stars,bright,.92*cos(j),1.26*sin(j),.06*sin(j*3),.026)
 const cap=hat(p,0x483866,true)
 // Brazo articulado con manga del hombre del portal que sale a recoger su sombrero.
 const glove=group(p)
 const sleeveMat=new T.MeshStandardMaterial({color:0x37437b,roughness:.8})
 const trimMat=new T.MeshStandardMaterial({color:0x8087ee,roughness:.75})
 const cuffMat=new T.MeshStandardMaterial({color:0xffc148,roughness:.6})
 const handMat=new T.MeshStandardMaterial({color:0xa36a4c,roughness:.82})
 cyl(glove,sleeveMat,-.24,0,0,.076,.44).rotation.z=PI/2
 cyl(glove,trimMat,-.01,0,0,.083,.058).rotation.z=PI/2
 cyl(glove,cuffMat,.02,0,0,.085,.018).rotation.z=PI/2
 ball(glove,handMat,.095,0,0,.072,.048,.068)
 for(let j=-1.5;j<=1.5;j++)ball(glove,handMat,.178,-.014,.026*j,.055,.017,.016).rotation.z=-.1
 ball(glove,handMat,.128,-.056,.044,.065,.022,.021).rotation.z=-.98
 glove.userData.thumb=ball(glove,handMat,.18,-.094,.035,.044,.018,.017)
 glove.userData.mats=[sleeveMat,trimMat,cuffMat,handMat]
 const portalPlane=new T.Plane(new T.Vector3(-1,0,0),0)
 // Obrero adulto en un andamio colgante de madera a la altura del alero, con brocha y balde de pintura.
 const roofer=figure(p,'#da965b','#6d3422','#74422e','#f1d59f',.84,false,'brisk',.25,{styleHair:'crop',outfit:'work'})
 const brush=group(p)
 cyl(brush,0xa86432,0,.09,0,.018,.24)
 box(brush,0x999fa8,0,.22,0,.065,.045,.028)
 box(brush,0xe9dcc2,0,.275,0,.072,.08,.03)
 box(brush,0xffffff,0,.305,0,.075,.045,.034)
 const scaffold=group(p)
 for(let j=-1;j<=1;j++)box(scaffold,j?0xb06c3c:0xce9154,0,0,.205*j,1.96,.085,.195)
 for(const s of [-1,1]){
  box(scaffold,0x7a4224,s*.86,.03,0,.12,.14,.48)
  ring(scaffold,dark,s*.86,.11,0,.055)
 }
 const bucket=group(p)
 obj(bucket,new T.CylinderGeometry(.175,.135,.28,14),0x6c727c,0,.14,0,1,1,1)
 ring(bucket,0x3c414a,0,.275,0,.175).rotation.x=PI/2
 cyl(bucket,0xffffff,0,.262,0,.156,.02)
 for(let j=0;j<4;j++){
  const a=-.5+j*.38
  box(bucket,0xffffff,.162*sin(a),.2-.035*(j%2),.162*cos(a),.032,.11+.03*(j%2),.02)
 }
 const bail=new T.Mesh(new T.TorusGeometry(.18,.011,6,18,PI),new T.MeshStandardMaterial({color:0x2d3038,roughness:.5}))
 bail.position.y=.27;bucket.add(bail)
 const safetyL=cyl(p,dark,0,0,0,.022,1),safetyR=cyl(p,dark,0,0,0,.022,1),safety=cyl(p,0x7e4d2c,0,0,0,.018,1)
 const paint=ball(p,0xffffff,0,0,0,.042,.082,.042)
 const drip0=ball(p,0x86daff,0,0,0,.025,.065,.026)
 const sheet=box(p,0xc2af87,1.8,3.1,6,.98,1.5,.018)
 const wash=cyl(p,cedar,0,0,0,.015,1);line(wash,V(-3,4,6),V(3,4,6))
 const leaves=[0,1].map(()=>ball(p,0xc18930,0,0,0,.09,.012,.042))
 const tiles=new T.InstancedMesh(geo.box,new T.MeshLambertMaterial(),24*25)
 for(let j=0;j<25;j++)for(let i=0;i<24;i++){
  const n=j*24+i
  tiles.setMatrixAt(n,new T.Matrix4().makeScale(.68,.059,.481).setPosition(-39.61+.698*i+.34*(j%2),-.042,-20.21-.503*j))
  tiles.setColorAt(n,new T.Color([0x96838b,0x9e8e92,0xa69490,0x958995,0x95848e][(i*7+j*j)%5]))
 }
 tiles.receiveShadow=true;p.add(tiles)
 for(let j=0;j<2;j++){
  const x=-36.5+j*10
  cyl(p,cedar,x,2,-30,.069,4)
  ball(p,gold,x,4,-30,.123)
  box(p,0x922343,x,2.07,-30,.85,3.36,.12)
  for(let h of [.52,3.73])box(p,gold,x,h,-29.927,.89,.072,.02)
 }
 const pennants=[]
 for(let j=0;j<17;j++){
  const y=3.94-.6*sin(PI*j/16),x=-36.4+j*.61
  const flag=group(p,x,y+.225,-30)
  obj(flag,new T.ConeGeometry(.29,.45,4),[0xe85745,0x2f9ea1,0xffc451][j%3],0,-.225,0,.95,1,.2).rotation.z=PI
  pennants.push(flag)
  if(j)line(cyl(p,cedar,0,0,0,.023,1),V(x-.61,4.15-.6*sin(PI*(j-1)/16),-30),V(x,y+.21,-30))
 }
 const light=new T.PointLight(0x60ebff,0,2)
 p.add(light)
 return {handles,supports,brush,pennants,cloth,washTub,washRipple,washDrops,delivery,mudHand,beam,spark,p,teo,milo,grumpy,curios,mom,kid,elf,man,bram,lady,herald,porters,plank,cart,legs,wheels,horse,mud,drip,towel,drops,puddle,blue,apple,pears,bag,appleMagic,counter,seat1,seat2,bread,half,flask,notice,portal,vortex,stars,portalPlane,cap,glove,roofer,scaffold,bucket,safety,safetyL,safetyR,paint,drip0,sheet,leaves,light}
}
