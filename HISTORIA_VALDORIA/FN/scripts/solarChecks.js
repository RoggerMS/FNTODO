// Se ejecuta en la página de Chromium desde verify.py, con el render pausado.
() => {
 const F=Flip, {T}=F, m=F.filmSet.m, B=m.teo, fruit=m.blue[11]
 const cut=(n,t)=>F.cut(+(F.score[n-1].start+t).toFixed(4))
 const point=o=>o.getWorldPosition(new T.Vector3)
 const palm=d=>d.hand.localToWorld(new T.Vector3(0,.026,-.038))
 const check=(ok,label)=>{if(!ok)throw Error(label+' en '+F.frame.scene+' / '+F.frame.sceneTime)}
 const render=F.renderer.render
 F.renderer.render=()=>{}
 try {
  cut(7,1)
  const box=new T.Box3().setFromObject(m.stool)
  check(m.stool.visible && box.max.y>.5,'Cajón antes del accidente')
  const energy=(n,t)=>{cut(n,t);return fruit.userData.energy}
  check(energy(7,27.6)>.95 && energy(7,29.3)<.7 && energy(7,31.6)<.01,'Descarga en la demostración')
  check(fruit.position.distanceTo(palm(m.milo.right))<.13,'Palma de Milo')
  check(energy(7,35.5)>.99,'Vuelta al sol')
  const sample=t=>{
   cut(11,t)
   return [fruit.position,point(B.left.hand),point(B.right.foot),m.cord.position,
    point(F.actor.right.hand),F.camera.position,...m.ties[11].pts].flatMap(v=>v.toArray())
  }
  for(const t of [13.95,31.2,34.01,43.36,62.41,67.5,70.9,73.14,80.51,90.25]){
   const a=sample(t)
   cut(7,30.2)
   const b=sample(t)
   check(a.every((v,i)=>Math.abs(v-b[i])<1e-6),'Rebobinado')
  }
  const trajectory=t=>{cut(11,t);return fruit.position.clone()}
  check(trajectory(33.999).distanceTo(trajectory(34.001))<.001,'Salida discontinua')
  let gap=Infinity
  for(let i=0;i<=30;i++){
   cut(11,42.87+i/30)
   for(const d of [B.left,B.right])for(const finger of d.fingers)
    gap=Math.min(gap,fruit.position.y-.12-point(finger.pad).y-.018)
  }
  check(gap>.3,'Alcance del salto')
  const sole=d=>point(d.foot).y-.089*B.root.scale.y
  for(const t of [62.52,62.62,63.98,66,73,79.83,80.76]){
   cut(11,t)
   check(Math.abs(sole(B.right)-box.max.y)<.008,'Apoyo derecho')
   if(t>63.65&&t<79.4)check(Math.abs(sole(B.left)-box.max.y)<.008,'Apoyo izquierdo')
  }
  check(trajectory(45.98).y>2.3 && fruit.userData.state==='contacto','Contacto con la lona')
  // Medir contra los triángulos deformados, incluidos los bordes de los paños.
  const tri=new T.Triangle(),nearest=new T.Vector3()
  for(const t of [45.7,46,68.9,69.5,70,70.5,71.6,72.1]){
   cut(11,t)
   let clearance=Infinity
   for(const o of m.canopy){
    o.updateWorldMatrix(true,false)
    const {attributes,index}=o.geometry
    for(let i=0;i<index.count;i+=3){
     for(const [j,v] of [tri.a,tri.b,tri.c].entries())
      v.fromBufferAttribute(attributes.position,index.getX(i+j)).applyMatrix4(o.matrixWorld)
     tri.closestPointToPoint(fruit.position,nearest)
     clearance=Math.min(clearance,nearest.distanceTo(fruit.position))
    }
   }
   check(clearance>=.114 && clearance<.122,'Distancia real a la lona')
  }
  check(energy(11,69.5)>.98 && energy(11,71.2)<.74 && energy(11,73.1)<.02,'Descarga en el toldo')
  const a=trajectory(72.84),b=trajectory(72.94),c=trajectory(73.04)
  check(Math.abs((c.y-2*b.y+a.y)*100+9.81)<.001,'Gravedad')
  const hand=palm(B.right).lerp(palm(B.left),.5)
  check(Math.hypot(hand.x-c.x,hand.z-c.z)<.015 && hand.y<c.y-.19,'Intercepción')
  const first=trajectory(73.15)
  check(fruit.userData.state==='captura' && first.distanceTo(palm(B.right))<.14,'Recepción')
  check(trajectory(73.4).y<first.y-.075,'Amortiguación')
  check(energy(11,86.6)<.01 && fruit.userData.state==='rearme','Reamarre a la sombra')
  check(energy(11,92)>.99 && fruit.position.y>1.6,'Recarga')
  check(m.ties.every((draw,i)=>draw.pts.at(-1).distanceTo(m.blue[i].position)<.13),'Cabos del racimo')
  return Math.round(100*gap)
 }finally{F.renderer.render=render}
}
