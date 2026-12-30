// Volver desde el negro final no debe contaminar el anticipo ni el despertar.
()=>{
 const F=Flip,{T,camera,renderer,actor:A,filmSet:{m}}=F
 const saved=renderer.render,d=A.right,at=o=>o.getWorldPosition(new T.Vector3())
 const check=(ok,reason)=>{if(!ok)throw Error(reason+' en '+F.time+' s')}
 const sample=t=>{F.cut(+t.toFixed(5));camera.updateMatrixWorld(true)}
 const visible=(o,r)=>{
  const p=at(o).project(camera)
  check(Math.abs(p.x)<r&&Math.abs(p.y)<r&&p.z<1&&p.z>0,'Guante fuera del encuadre')
 }
 const pose=t=>{
  sample(t)
  return [...at(d.hand).toArray(),...at(m.cart).toArray(),...camera.position.toArray(),
   ...camera.quaternion.toArray(),+m.cart.visible,+m.arrival.visible]
 }
 const point=new T.Vector3(),box=new T.Box3()
 let wheel=Infinity,cloth=Infinity
 try{
  renderer.render=()=>{}
  // La llanta y el cubo son dos cilindros coaxiales. Comprobar los vértices
  // de la piel del guante contra sus caras exteriores y radios reales.
  for(let j=0;j<=120;j++){
   sample(F.score[4].start+2.1+j/100)
   const centers=m.wheels.map(at).filter(c=>c.z>m.cart.position.z)
   d.elbow.updateWorldMatrix(true,true)
   for(const surface of d.surface){
    const pos=surface.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
     point.fromBufferAttribute(pos,i).applyMatrix4(surface.matrixWorld)
     for(const c of centers){
      const r=Math.hypot(point.x-c.x,point.y-c.y),z=point.z-c.z
      wheel=Math.min(wheel,Math.max(r-.55,z+.015),Math.max(r-.14,z-.04))
     }
    }
   }
   check(wheel>.01,'El guante toca la rueda')
  }
  for(let j=0;j<30*F.score[0].shots[1][0];j++){
   sample(j/30)
   check(m.cart.visible&&F.frame.scene===1&&!F.frame.s.talk,'Anticipo')
   visible(d.grasp,.81)
  }
  sample(3)
  check(!m.cart.visible&&!m.teo.root.visible&&m.arrival.visible,'Callejón ocupado')
  for(const t of [8.88,13.48]){
   sample(t)
   check(m.drip0.visible&&m.spray.every(g=>g.visible),'Gota sin impacto')
  }
  for(let j=0;j<=98;j++){
   sample(F.score[1].start+j/30)
   visible(d.grasp,.72)
   check(!A.head.visible&&!m.spray.some(g=>g.visible),'Restos del plano cenital')
   // La mano completa debe quedar fuera de la caja que contiene la tela.
   d.elbow.updateWorldMatrix(true,true)
   box.setFromObject(A.cloak,true)
   for(const part of d.surface){
    const hand=new T.Box3().setFromObject(part,true)
    cloth=Math.min(cloth,box.min.x-hand.max.x)
   }
   check(cloth>.01,'Mano bajo la capa')
  }
  const times=[0,1.7,2.68,7.99,13.48,16.07,17.2],initial=times.map(pose)
  F.cut(F.duration)
  for(let i=times.length-1;i>=0;i--){
   check(pose(times[i]).every((v,k)=>Math.abs(v-initial[i][k])<1e-6),'Cambio al rebobinar')
  }
  return {wheelMm:Math.round(1000*wheel),clothMm:Math.round(1000*cloth),rewinds:times.length}
 }finally{renderer.render=saved}
}
