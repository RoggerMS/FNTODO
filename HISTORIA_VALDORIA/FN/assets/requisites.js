// Accesorios teatrales. Los cuernos rojos pertenecen a la diadema, jamás al actor.
import * as T from 'three'
import {V,group,ball,cyl,box,ring,line,PI,sin,cos} from './market.js'

export function requisites(m){
 const wood=0x9a512e,edge=0xf4bd6f,brass=0xd88633,dark=0x5c3130
 const sword=group(m.p),crown=group(m.p),shield=group(m.p),wig=group(m.p)
 // El origen del accesorio es la punta del aro que empuña Lira.
 const horns=group(m.p),band=group(horns,-.295,0,0),coins=group(m.p)
 function rod(parent,a,b,r,color){
  const mesh=cyl(parent,color,0,0,0,r,1)
  line(mesh,a,b)
 }
 function conic(parent,x,y,z,r1,r2,h,color,sides=12){
  const g=new T.Mesh(new T.CylinderGeometry(r1,r2,h,sides),new T.MeshStandardMaterial({color,flatShading:true}))
  parent.add(g);g.castShadow=true;g.position.set(x,y,z)
  return g
 }
 cyl(sword,dark,0,0,0,.029,.251)
 ball(sword,brass,0,-.128,0,.048)
 for(let i=0;i<5;i++)cyl(sword,wood,0,.034*i-.08,0,.031,.012)
 box(sword,wood,0,.118,0,.357,.059,.079)
 box(sword,edge,0,.431,0,.092,.596,.042)
 box(sword,0xbe7841,0,.423,0,.014,.573,.047)
 conic(sword,0,.769,0,.014,.063,.097,edge,4).scale.z=.5
 for(const k of [-1,1])ball(sword,brass,.167*k,.118,0,.043)
 cyl(crown,brass,0,.036,0,.206,.076)
 ring(crown,edge,0,.009,0,.211).rotation.x=PI/2
 for(let i=0;i<9;i++){
  const a=2*PI*i/9,x=.179*sin(a),z=.179*cos(a)
  conic(crown,x,.136,z,.012,.075,.14,0xeba842,5)
  ball(crown,edge,x,.212,z,.025)
  ball(crown,i%2?0x167979:0x991e42,1.12*x,.051,1.12*z,.026)
 }
 cyl(shield,wood,0,0,0,.268,.058).rotation.x=PI/2
 ring(shield,brass,0,0,0,.268)
 for(let i=-2;i<=2;i++)box(shield,dark,.087*i,0,.031,.008,.5-.047*i*i,.005)
 ball(shield,edge,0,0,.04,.092,.092,.065)
 for(let i=0;i<12;i++)ball(shield,edge,.223*cos(i*PI/6),.223*sin(i*PI/6),.032,.015)
 ball(wig,0xe1dce2,0,.06,0,.213,.164,.203)
 for(let i=0;i<15;i++){
  const a=i*PI*2/15
  ball(wig,i%2?0xffefda:0xfcfaf7,.184*cos(a),.089,.18*sin(a),.081,.139,.087)
  if(sin(a)<.48)for(let j=0;j<3;j++)ball(wig,j%2?0xfff4de:0xe4e1ed,.189*cos(a),-.089*j,.19*sin(a),.077)
 }
 for(let i=0;i<2;i++){
  const c=group(coins,.086*i-.043,.018*i,0)
  c.rotation.y=.14-.31*i
  cyl(c,0xb65a25,0,0,0,.044,.013).rotation.x=PI/2
  ring(c,0xffb354,0,0,.008,.038)
  for(let j=0;j<2;j++)box(c,0xffc777,0,0,.009,.011,.052,.004).rotation.z=j*PI/2
 }
 // El arco forrado y las clavijas visibles distinguen el atrezo de unos cuernos reales.
 for(let i=0;i<20;i++){
  const arc=j=>V(.295*cos(PI*j/20),.206*sin(PI*j/20),0)
  rod(band,arc(i),arc(i+1),.029,i%3?dark:wood)
 }
 for(const side of [-1,1]){
  ring(band,brass,side*.295,.018,.026,.039)
  const base=group(band,side*.206,.146,0)
  base.rotation.z=-side*.4
  cyl(base,brass,0,.027,0,.107,.05)
  ball(base,edge,0,.025,.108,.018)
  let prev=V(0,.044,0)
  for(let i=1;i<=8;i++){
   const u=i/8,p=V(side*.11*sin(PI*u),.044+u*.422,-.027*sin(PI*u))
   const r=k=>.098*(1-.95*k),h=p.distanceTo(prev)
   const q=conic(base,0,0,0,r(u),r(u-.125),h+.003,i%3?0xcd332a:0xa92225)
   q.position.lerpVectors(prev,p,.5);q.quaternion.setFromUnitVectors(V(0,1,0),p.clone().sub(prev).normalize())
   prev=p
  }
 }
 const waves=Array.from({length:5},(_,i)=>{
  const mat=new T.MeshBasicMaterial({color:i%2?0xffef9d:0x62ffb2,transparent:true,depthWrite:false})
  return ring(m.p,mat,0,0,0,.064)
 })
 const particles=Array.from({length:18},(_,i)=>ball(m.p,waves[i%5].material,0,0,0,.009))
 function wave(from,to,phase,power){
  const dir=to.clone().sub(from)
  if(dir.lengthSq()<.00001||power<=0)return
  const normal=dir.normalize()
  waves.forEach((w,i)=>{
   const u=T.MathUtils.clamp(phase*1.39-i*.097,0,1)
   w.visible=u>0&&u<1
   w.position.lerpVectors(from,to,u)
   w.scale.setScalar(.036+.089*sin(PI*u)+.013*cos(i*3.7))
   w.quaternion.setFromUnitVectors(V(0,0,1),normal)
   w.material.opacity=.86*power*Math.pow(sin(PI*u),.4)
  })
  particles.forEach((p,i)=>{
   const u=T.MathUtils.clamp(phase*1.39-i*.021,0,1)
   p.visible=u>0&&u<1
   p.position.lerpVectors(from,to,u).add(V(.099*cos(i*2.65),.124*sin(i*2.65),.056*sin(i)))
  })
 }
 // Medidas desde el suelo del cofre. La corona se toma por el aro,
 // el escudo por dos puntos del canto y la peluca por un mechón frontal.
 // Cada anclaje está en coordenadas de su propia malla.
 // El doble fondo del baúl sube por las guías al retirar el forro.
 // El aro se apoya sobre las dos bases metálicas de los cuernos.
 const velvet=group(m.p),tray=group(m.p)
 box(tray,0x68213d,0,0,0,1.618,.018,.73)
 for(const x of [-.78,.78])box(tray,brass,x,.011,0,.012,.008,.724)

 box(velvet,0x531b37,0,0,0,1.60,.026,.742)
 box(velvet,0xe2aa5c,0,.022,.328,1.574,.019,.021)
 const table=[
  {id:'crown',mesh:crown,hand:'R',pin:V(0,.044,.205),
   rest:V(.545,.337,-.007),seat:V(1.153,.662,.005),spin:[0,0,0],placed:[0,.124,0]},
  {id:'sword',mesh:sword,hand:'R',pin:V(),
   rest:V(.239,.535,.266),seat:V(1.425,.895,.301),spin:[.35,0,PI/2],placed:[0,PI/2,0]},
  {id:'shield',mesh:shield,hand:'RL',pin:V(.178,-.204,0),
   rest:V(0,.359,.038),seat:V(-1.181,.581,.084),spin:[-PI/2,0,0],placed:[-PI/2,0,-.18]},
  {id:'wig',mesh:wig,hand:'L',pin:V(0,.072,.219),size:.78,
   rest:V(-.553,.529,.002),seat:V(-1.181,.813,.084),spin:[0,0,0],placed:[0,-.17,0]},
  {id:'horns',mesh:horns,hand:'R',pin:V(),
   rest:V(.295,.172,.285),spin:[-PI/2,0,0]}
 ]
 function park(piece,chest,out=false){
  const {mesh,spin,placed,rest,seat,size}=piece
  mesh.visible=true
  mesh.position.copy(chest.position).add(out?seat:rest)
  mesh.scale.setScalar(size||1)
  mesh.rotation.set(...(out?placed:spin))
 }
 function rack(n,t,chest){
  const lid=chest.userData.hinge
  chest.userData.front.position.y=-.24*T.MathUtils.smoothstep(-lid.rotation.x,.085,1.34)
  if(n>=17&&n<=21){
   // La espada tiene pista propia en la presentación. No duplicarla.
   for(const piece of table)if(piece.id!=='horns'&&(piece.id!=='sword'||!sword.visible))park(piece,chest)
   cloth(chest,0)
  }
  // Los objetos siguen apoyados después del corte a la parte 5, hasta
  // que la cámara entra al baño y se cambia la escenografía de la obra.
  if(n===23||n===24)for(const piece of table)if(piece.seat)park(piece,chest,true)
 }
 function cloth(chest,u,lift=0){
  tray.visible=true
  tray.position.copy(chest.position).add(V(0,.056+lift,0))
  velvet.visible=u<1
  velvet.position.copy(chest.position).add(V(0,.317,-.37*u))
  velvet.scale.z=1-u
 }
 const props=[sword,crown,shield,wig,horns,coins,velvet,tray]
 function reset(){
  for(const g of props){g.visible=false;g.rotation.set(0,0,0);g.scale.setScalar(1)}
  for(const g of waves)g.visible=false
  for(const g of particles)g.visible=false
 }
 return {sword,crown,shield,wig,horns,band,coins,velvet,tray,wave,waves,reset,table,rack,cloth,park}
}
