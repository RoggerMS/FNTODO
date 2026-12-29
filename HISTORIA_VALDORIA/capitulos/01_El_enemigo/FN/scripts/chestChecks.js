// El borde móvil, la tapa y los cinco accesorios del teatro, en metros.
// Se inspeccionan las mallas de las piezas. Un AABB de la diadema abarcaría
// también el espacio libre entre los cuernos y daría falsos positivos.
()=>{
 const F=Flip,{T,filmSet:{lira,kit,theatre:{chest}}}=F
 const render=F.renderer.render
 const V=(...args)=>new T.Vector3(...args)
 const at=o=>o.getWorldPosition(V())
 const cut=t=>F.cut(+(F.score[21].start+t).toFixed(4))
 const check=(ok,why)=>{if(!ok)throw Error(why+' en el baúl a '+F.frame.sceneTime+' s')}
 const walls=[
  new T.Box3(V(-.818,0,-.434),V(.818,.74,-.385)),
  new T.Box3(V(.82,0,-.434),V(.887,.735,.43)),
  new T.Box3(V(-.887,0,-.434),V(-.82,.735,.43)),
  new T.Box3(V(-.887,0,.385),V(.887,.365,.434))
 ]
 let frames=0,maxError=0
 const held=new Set(),samples=[]
 function anchors(){
  const {chestGrip:id}=F.frame
  const item=kit.table.find(p=>p.id===id)
  if(!item)return
  for(const side of item.hand){
   const pin=item.pin.clone()
   if(side==='L'&&item.hand==='RL')pin.x*=-1
   const arm=side==='R'?lira.right:lira.left
   const delta=at(arm.grasp).distanceTo(item.mesh.localToWorld(pin))
   check(delta<.003,'Mano fuera del agarre de '+id+' ('+delta.toFixed(4)+')')
   maxError=Math.max(maxError,delta)
   held.add(id+side)
  }
 }
 function verifyMesh(piece,head,origin){
  const p=V()
  piece.mesh.updateWorldMatrix(true,true)
  piece.mesh.traverseVisible(obj=>{
   if(!obj.isMesh)return
   const verts=obj.geometry.attributes.position
   for(let j=0;j<verts.count;j++){
    p.fromBufferAttribute(verts,j).applyMatrix4(obj.matrixWorld).sub(origin)
    if(p.distanceToSquared(head)<.348**2)check(false,piece.id+' atraviesa la cabeza')
    if(p.y<.74)for(const wall of walls)if(wall.containsPoint(p))check(false,piece.id+' atraviesa la madera')
   }
  })
 }
 try{
  F.renderer.render=()=>{}
  for(const [start,end] of [[0,12.95],[23.1,28.5]]){
   const previous=new Map()
   for(let j=0;j<=Math.round((end-start)*30);j++){
    const t=start+j/30
    cut(t)
    frames++
    const origin=at(chest),head=at(lira.head).sub(origin)
    anchors()
    if(t<=25.54){
     const base=at(kit.tray).y+.009
     // El extremo inferior de los dos casquillos de latón está a
     // 107 mm del origen del aro. No debe levitar ni hundirse.
     check(Math.abs(at(kit.horns).y-.107-base)<.002,'Diadema sin apoyo en el fondo móvil')
     if(kit.velvet.visible)
      check(at(kit.horns).y+.126<at(kit.velvet).y-.013,'La diadema atraviesa el forro')
    }
    for(const piece of kit.table){
     const pos=at(piece.mesh),prev=previous.get(piece)
     check(piece.mesh.visible,'Falta '+piece.id)
     if(prev)check(prev.distanceTo(pos)<.09,'Salto de '+piece.id)
     previous.set(piece,pos)
     if(piece.id===F.frame.chestGrip||piece.id==='horns'&&t>=26.34)
      verifyMesh(piece,head,origin)
    }
    for(const arm of [lira.right,lira.left]){
     const elbow=at(arm.elbow).sub(origin),wrist=at(arm.hand).sub(origin)
     const grip=at(arm.grasp).sub(origin)
     for(let k=0;k<=12;k++){
      const forearm=wrist.clone().lerp(elbow,k/12)
      const palm=wrist.clone().lerp(grip,k/12)
      check(forearm.distanceTo(head)>.409,'Antebrazo dentro de la cara')
      for(const wall of walls){
       check(wall.distanceToPoint(forearm)>.06,'Antebrazo dentro de la madera')
       check(wall.distanceToPoint(palm)>.041,'Palma dentro de la madera')
      }
     }
    }
    if(j%39===0)samples.push([t,at(lira.right.grasp),at(kit.horns)])
   }
  }
  check(held.size===6,'Faltan agarres, incluido el segundo apoyo del escudo')
  cut(12.7)
  for(const piece of kit.table.filter(p=>p.seat)){
   check(at(piece.mesh).sub(at(chest)).distanceTo(piece.seat)<.001,'Apoyo de '+piece.id)
  }
  const bottom=o=>new T.Box3().setFromObject(o,true).min.y-at(chest).y
  check(Math.abs(bottom(kit.shield)-.552)<.001,'El escudo se separa del estante')
  check(Math.abs(bottom(kit.wig)-.614)<.002,'La peluca se separa del escudo')
  check(Math.abs(bottom(kit.sword)-.719)<.001,'El pomo se separa de su base')
  check(Math.abs(bottom(kit.crown)-.655)<.002,'La corona se separa del estante')
  for(const [t,hand,prop] of samples.reverse()){
   cut(t)
   check(hand.distanceTo(at(lira.right.grasp))<.0001&&prop.distanceTo(at(kit.horns))<.0001,'Rebobinado')
  }
  return {frames,grips:held.size,maxErrorMm:+(maxError*1000).toFixed(2)}
 }finally{F.renderer.render=render}
}
