// Volver desde el negro final no debe contaminar el vuelo ni el despertar.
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
  const b=m.butterfly.root
  return [...at(d.hand).toArray(),...at(A.head).toArray(),...camera.position.toArray(),
   ...(b.visible?[1,...at(b).toArray(),b.children[0].rotation.y]:[0]),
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
  // El primer movimiento de cámara ya empieza en el callejón. Medir a
  // ambos lados de la marca C002 y del fallo, hasta la primera gota.
  let eye,turn
  for(let j=0;j<=240;j++){
   const t=j/30
   sample(t)
   check(m.arrival.visible&&!m.teo.root.visible&&!m.cart.visible&&!m.horse.visible,'Callejón ocupado')
   check(F.frame.scene===1&&!F.frame.s.talk&&F.frame.s.pose==='lie','El viajero debe seguir dormido')
   if(eye){
    check(eye.distanceTo(camera.position)<.09,'Salto de cámara')
    check(turn.angleTo(camera.quaternion)<.032,'Giro de cámara brusco')
   }
   eye=camera.position.clone()
   turn=camera.quaternion.clone()
   const b=m.butterfly.root
   if(t<5){
    const p=at(b).project(camera)
    check(b.visible&&Math.abs(p.x)<.67&&Math.abs(p.y)<.5&&p.z<1&&p.z>0,'Vuelo fuera de plano')
   }
   if(t>=5.5){
    const h=at(A.head).project(camera)
    check(Math.abs(h.x)<.19&&Math.abs(h.y)<.25&&h.z<1,'Rostro fuera de plano')
    if(b.visible){
     const clip=camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse)
     const frustum=new T.Frustum().setFromProjectionMatrix(clip)
     check(!frustum.intersectsSphere(new T.Sphere(at(b),.20)),'Mariposa sobre el rostro')
    }
   }
  }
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
  const times=[0,.65,1.7,3.5,5.07,7.99,13.48,16.07,17.2],initial=times.map(pose)
  F.cut(F.duration)
  for(let i=times.length-1;i>=0;i--){
   check(pose(times[i]).every((v,k)=>Math.abs(v-initial[i][k])<1e-6),'Cambio al rebobinar')
  }
  return {alleyFrames:241,wheelMm:Math.round(1000*wheel),clothMm:Math.round(1000*cloth),rewinds:times.length}
 }finally{renderer.render=saved}
}
