// Una sola obra para el rodaje y el estudio. Coordenadas locales respecto a la torre menor.
import * as T from 'three'
import {contact} from './actor.js'
import {V,group,box,ball,ring,cyl,line,at,PI,sin,cos} from './market.js'

const stone=0xdfac79,block=0xac7560,cream=0xffdaa0,wood=0x783e2d,slate=0x265278,iron=0x472f39
const profile=[[.43,0],[.53,0],[.54,.07],[.46,.14],[.38,.26],[.31,.68],[.26,.78],[.12,.84],[0,.84],[0,.74],[.21,.68],[.27,.52],[.32,.24],[.43,0]]
function arch(p,x,y,z,r,c){
 const a=new T.Mesh(new T.TorusGeometry(r,.093,6,16,PI),new T.MeshStandardMaterial({color:c}))
 a.position.set(x,y,z);p.add(a)
 box(p,cream,x,y+r,z,.17,.26,.24)
}
// Las dos campanas mayores miden 5,88 m sin contar el badajo.
// La fábrica retrocede para alinear las tres fachadas con el andamio.
function greatTower(base,side,shape,metal){
 const g=group(base,side*5.98,0,-3.08)
 const blue=new T.MeshStandardMaterial({color:slate})
 // Soportales transitables bajo las dos cámaras de campanas.
 box(g,stone,0,6.28,0,8.28,4,8.28)
 for(const x of [-1,1])for(const z of [-1,1]){
  box(g,stone,3.74*x,2.16,3.74*z,.96,4.32,.96)
  for(const y of [.21,3.98])box(g,block,3.74*x,y,3.74*z,1.22,.41,1.22)
 }
 for(const y of [4.36,8.23,16.43]){
  box(g,block,0,y,0,8.68,.34,8.68)
  box(g,cream,0,y+.23,0,8.79,.14,8.79)
 }
 for(let j=0;j<4;j++){
  const face=group(g)
  face.rotation.y=PI*j/2
  box(face,cream,3.99,8.24,3.99,.57,16.48,.57)
  for(const y of [4.45,8.4,15.96])box(face,wood,0,y,4.16,8.46,.31,.29)
  for(const x of [-2.51,0,2.51])for(const y of [5.91]){
   box(face,iron,x,y,4.15,1.21,2.09,.081)
   ball(face,iron,x,y+1.04,4.15,.606,.606,.04)
   arch(face,x,y+1.04,4.22,.641,cream)
   for(const s of [-1,1])box(face,cream,x+.64*s,y,4.22,.154,2.11,.14)
   box(face,slate,x,y,4.209,.88,1.97,.072)
   box(face,cream,x,y-.061,4.27,.1,2.01,.106)
   box(face,cream,x,y-1.12,4.22,1.66,.17,.31)
  }
  for(const s of [-1,1]){
   box(face,wood,s*3.05,15.12,4.05,.23,2.64,.31).rotation.z=-s*.83
   box(face,cream,s*3.95,12.19,4.04,.58,7.67,.57)
  }
 }
 const bell=group(g,0,9.64,0)
 bell.scale.setScalar(7)
 bell.add(new T.Mesh(shape,metal))
 for(const [r,y] of [[.49,.104],[.38,.25],[.31,.644],[.304,.677]])ring(bell,metal,0,y,0,r).rotation.x=PI/2
 cyl(bell,iron,0,.312,0,.026,.82)
 ball(bell,metal,0,-.073,0,.075)
 box(g,wood,0,15.73,0,8.26,.51,1.26)
 for(const i of [-1,1])box(g,iron,i*.88,15.62,0,.26,1.13,1.37)
 for(let j=0;j<3;j++){
  const roof=new T.Mesh(new T.ConeGeometry(6.88-1.67*j,5.85-1.48*j,4),blue)
  roof.rotation.y=PI/4;roof.position.y=19.44+.82*j;g.add(roof)
 }
 cyl(g,metal,0,22.61,0,.104,1.87);ball(g,metal,0,23.46,0,.28)
}
function towers(parent){
 const base=group(parent,-8.67,0,-30)
 const metal=new T.MeshStandardMaterial({color:0xec9e39,metalness:.42,roughness:.32})
 const shape=new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),32)
 box(base,block,0,.14,0,8.3,.3,2.64)
 for(const i of [-1,0,1]){
  if(i){greatTower(base,i,shape,metal);continue}
  const g=group(base),h=9.6,f=h-2.48
  box(g,stone,0,f/2,0,2.28,f,2.28)
  for(const y of [.45,2.83,f-.21,f,h]){
   box(g,y===h?wood:block,0,y,0,2.57,.17,2.57)
   box(g,cream,0,y+.12,0,2.47,.075,2.47)
  }
  for(let k=0;k<4;k++){
   const w=group(g);w.rotation.y=k*PI/2
   box(w,cream,1.04,h/2,1.04,.34,h,.34)
   box(w,block,.95,1.29,1.2,.39,2.56,.32)
   box(w,cream,.95,2.6,1.2,.42,.18,.41)
   for(let j=0;j<6;j++)box(w,block,j%2?.87:-.87,.71+j*.33,1.145,.34,.135,.062)
   arch(w,0,h-.91,1.035,.84,cream)
   box(w,wood,0,h-.12,1.04,2.39,.25,.25)
   for(const y of [1.45,4.25,6.09]){
    const door=k===0&&y===1.45
    const r=door?.59:.35
    box(w,iron,0,y-.18,1.148,2*r,door?2.46:1.34,.057)
    ball(w,iron,0,y+.48,1.15,r,r,.03)
    arch(w,0,y+.48,1.19,r,cream)
    for(const s of [-1,1])box(w,cream,s*r,y-.23,1.2,.137,door?2.13:1.45,.18)
    if(door){
     for(let j=-3;j<=3;j++)box(w,wood,.145*j,1.085,1.19,.138,1.72,.08)
     for(const j of [.6,1.63])box(w,iron,0,j,1.25,1.05,.088,.065)
     ring(w,metal,-.12,1.1,1.29,.093)
     box(w,block,0,.077,1.48,1.54,.175,.42)
    }else{
     box(w,slate,0,y-.11,1.18,.48,1.08,.054)
     box(w,cream,0,y,1.22,.061,1.35,.06)
     box(w,cream,0,y-.82,1.23,.96,.13,.26)
    }
   }
  }
  for(const s of [-1,1]){
   box(g,wood,s*.84,h-1.04,0,.16,2.09,.21)
   box(g,wood,s*.84,h-.88,0,.19,.21,2.16)
   cyl(g,iron,s*.8,h-.92,0,.143,.23).rotation.z=PI/2
  }
  cyl(g,iron,0,h-.92,0,.082,1.99).rotation.z=PI/2
  box(g,wood,0,h-.92,0,1.29,.24,.25)
  const bell=group(g,0,h-1.9,0)
  bell.add(new T.Mesh(shape,metal))
  cyl(bell,iron,0,.4,0,.047,1.14)
  ball(bell,metal,0,-.13,0,.11)
  for(const y of [.105,.65])ring(bell,metal,0,y,0,y<.2?.49:.328).rotation.x=PI/2
  cyl(g,wood,.56,f+.76,.085,.018,1.52)
  {
   for(const s of [-1,1])for(const z of [-1,0,1])
    box(g,wood,.64*s,h+.8,z,.14,2.18,.15).rotation.z=s*.71
   box(g,wood,0,h+1.62,0,.18,.17,2.59)
   for(let j=0;j<5;j++)box(g,slate,-1.26+.19*j,h+.15+.22*j,0,.344,.095,2.62).rotation.z=.86
   for(const x of [-.86,.86,0]){
    box(g,wood,x,9.44,1.28,.14,.14,1.67)
    ring(g,iron,x,9.35,1.77,.097)
   }
  }
 }
 // Agrupar el decorado inmóvil por geometría y material.
 base.updateWorldMatrix(true,true)
 const inverse=base.matrixWorld.clone().invert(),batches=new Map()
 base.traverse(o=>{
  if(!o.isMesh)return
  const key=o.geometry.uuid+o.material.uuid
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(o)
 })
 base.clear()
 for(const list of batches.values()){
  const mesh=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  list.forEach((o,i)=>mesh.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
  mesh.receiveShadow=mesh.castShadow=true;base.add(mesh)
 }
 return base
}

export function belfry(world,m){
 const base=towers(world.layers.city)
 const {roofer:a,scaffold:deck,bucket,brush,safety,safetyL,safetyR}=m
 world.layers.city.add(deck,bucket,brush,safety,safetyL,safetyR,a.root,m.bust)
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
 const mark=box(base,linen,0,6.69,1.304,.09,.13,.017)
 function paint(t){
  const u=((t%8)+8)%8,S=(l,h)=>T.MathUtils.smoothstep(u,l,h)
  const dip=S(0,1)-S(1.21,2.23),turn=S(2,3.57)-S(6.3,7.94)
  const stroke=S(3.3,4)-S(5.5,6.13),slip=S(5.6,5.94)-S(6.1,7.42)
  const tilt=.023*sin(1.95*t)-.071*slip
  deck.position.copy(at(base,.046*sin(t*1.95),5.58,1.79))
  deck.rotation.z=tilt
  for(const [c,s] of [[safetyL,-1],[safetyR,1]])line(c,at(base,.86*s,9.35,1.77),at(deck,.86*s,.11,0))
  bucket.position.copy(at(deck,-.55,.042,.095));bucket.rotation.z=tilt
  a.root.position.copy(at(deck,.035,.043,0))
  a.root.rotation.set(0,-1.03-1.34*turn,tilt,'ZXY')
  a.update(u,{clock:t,emotion:slip>.4?'scared':'tired',hood:false,pose:'idle',
   lean:.12+.66*dip-.13*turn,headPitch:.29+.31*dip-.6*turn+.64*slip,headYaw:-.22+.47*turn,
   hipOffset:-.07*slip-.279*dip,
   rh:[-.24,.79-.41*dip+.46*stroke,.29,1,1.19,.82],lh:[.31+.34*slip,.77+.29*slip,.18,1,1.74,.53]})
  const start=at(a.right.grasp),end=at(bucket,0,.244+.21*(1-dip),0)
  end.lerp(at(base,.028+.163*sin(4*u),6.713,1.304),turn)
  // La muñeca acompaña el trazo sin alargar el mango al alcanzar la pared.
  const grip=start.clone().sub(end).setLength(.326).add(end)
  contact(a,a.right,grip,Math.max(stroke,dip),1.19)
  brush.position.copy(at(a.right.grasp))
  brush.quaternion.setFromUnitVectors(V(0,1,0),end.sub(brush.position).normalize())
  mark.scale.x=.08+.42*S(3.3,5.39)
  line(safety,at(base,0,9.35,1.77),at(a.spine,0,.21,-.197))
 }
 paint(4)
 return {base,paint}
}
