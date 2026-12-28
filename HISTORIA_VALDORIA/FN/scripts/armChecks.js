// Cinemática del viajero y del brazo de Teo. Se evalúan las mallas reales
// del montaje a 30 Hz. Solo se omite la rasterización durante el barrido.
()=>{
 const F=Flip,{actor:A,T,filmSet:{m:{teo:B},bridge,kit},renderer}=F
 const render=renderer.render,point=o=>o.getWorldPosition(new T.Vector3())
 const cut=u=>F.cut(+(F.score[22].start+u).toFixed(5))
 const samples=[[53,55.4],[59.9,72],[81,89],[120,125],[158.9,178],[184.9,190.3],[194.5,200.3]]
 const previous=new Map(),contacts={},saved=new Map()
 const mm=x=>Math.round(x*10000)/10
 let frames=0,extension=0,minGap=Infinity,delta=0
 const state=()=>[A.hoodProgress,+A.fold.visible,+A.bare.visible,+A.hood.visible,+kit.horns.visible,
  ...[A.head,A.left.hand,A.right.hand,A.right.elbow,A.left.elbow,kit.band,bridge.show.tail].flatMap(o=>point(o).toArray())]
 renderer.render=()=>{}
 try{
  for(const [start,end] of samples){
   previous.clear()
   for(let i=Math.round(start*30);i<=Math.round(end*30);i++){
    const u=i/30
    cut(u)
    frames++
    const check=(ok,what)=>{if(!ok)throw Error(what+' · parte 5, segundo '+u.toFixed(3))}
    const off=T.MathUtils.smoothstep(u,66.16,70.77)-T.MathUtils.smoothstep(u,164.4,170.19)
    check(Math.abs(A.hoodProgress-off)<.0001,'Recorrido de la tela')
    check(A.hood.visible===(off<1)&&A.fold.visible===(off>.76)&&A.bare.visible===(off>=.205),'Visibilidad de la capucha y los cuernos')
    check(kit.horns.visible&&bridge.show.knot.visible===(u>=175.37),'Continuidad del atrezo')
    if(u>=175.1)check(kit.band.localToWorld(new T.Vector3()).distanceTo(A.head.localToWorld(new T.Vector3(0,.218,.205)))<.001,'Aro descentrado')
    if(u<55.4){
     // Al girarse hacia el espejo una punta puede atravesar la cara aunque
     // el ojal siga en la palma. Comprobar toda la madera y sus clavijas.
     const head=point(A.head),v=new T.Vector3()
     kit.band.updateWorldMatrix(true,true)
     kit.band.traverseVisible(o=>{
      if(!o.isMesh)return
      const pos=o.geometry.attributes.position
      for(let j=0;j<pos.count;j++){
       v.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld)
       check(v.distanceToSquared(head)>.36**2,'Diadema dentro de la cara')
       check(v.z>-33.28,'La diadema atraviesa el espejo')
      }
     })
    }
    if(i%30===0)saved.set(i,state())
    for(const a of u>=194.5?[A,B]:[A]){
     const head=point(a.head),scale=a.root.scale.y
     check(Math.abs(a.neck.position.y-.423)<1e-6,'Retracción del cuello')
     const floor=point(a.root).y,ankle=Math.min(point(a.left.foot).y,point(a.right.foot).y)
     check(Math.abs((ankle-floor)/scale-.091)<.012,'La suela pierde el apoyo')
     for(const d of a===A?[a.right,a.left]:[B.right]){
      const p=point(d.shoulder),e=point(d.elbow),w=point(d.hand),tip=point(d.indexTip)
      const local=a.spine.worldToLocal(p.clone())
      check(Math.abs(p.distanceTo(point(d.clavicle))/scale-.225)<1e-5&&Math.abs(local.y-.359)<.0321,'Clavícula fuera de rango')
      const stretch=p.distanceTo(e)/(.239*scale)
      check(stretch>=.99999&&stretch<=1.15001&&Math.abs(e.distanceTo(w)/(.255*scale)-stretch)<1e-5,'Longitud de los brazos')
      check(d.flex>=0&&d.flex<=2.6601&&Math.abs(w.distanceTo(e)/scale-.255*d.lowerSleeve.scale.y)<1e-5,'Codo o manga')
      check(Math.abs(d.upperSleeve.scale.y-stretch)<1e-5&&Math.abs(d.hand.getWorldScale(new T.Vector3()).x-scale)<1e-5,'Escala de la mano')
      extension=Math.max(extension,stretch-1)
      // Distancia al punto más cercano de CADA segmento, incluidos sus extremos.
      // El núcleo rígido de la cabeza mide .348. Se admite el roce de la
      // manga exterior y del pelo con la superficie acolchada de la capucha.
      for(const [from,to] of [[p,e],[e,w]]){
       const line=new T.Line3(from,to)
       const gap=head.distanceTo(line.closestPointToPoint(head,true,new T.Vector3()))/scale-.348-.054
       check(gap>=0,'Brazo dentro de la cabeza ('+mm(gap)+' mm)')
       minGap=Math.min(minGap,gap)
      }
      check(w.distanceTo(head)/scale>.425&&d.fingers.every(f=>point(f.pad).distanceTo(head)/scale>.366),'Mano dentro de la cara')
      const q=d.contact
      if(q&&q.weight>=.9999){
       // Pinza, yema o centro de la palma según el objeto, nunca la muñeca.
       const error=point(q.anchor).distanceTo(q.target)
       contacts[q.kind]=Math.max(contacts[q.kind]||0,mm(error))
       if(q.kind==='lazo'){
        // Contrastar con la geometría final y no solo con el destino de IK.
        const grip=point(d.grasp)
        const distance=Math.min(...bridge.show.braid.children.map(piece=>{
         const tip=y=>piece.localToWorld(new T.Vector3(0,y,0))
         return new T.Line3(tip(-.5),tip(.5)).closestPointToPoint(grip,true,new T.Vector3()).distanceTo(grip)
        }))
        check(distance<.013,'Los dedos pierden la cinta')
        contacts.banda=Math.max(contacts.banda||0,mm(distance))
       }
       check(error<=.012,'Se pierde el contacto con '+q.kind+' ('+mm(error)+' mm)')
      }
      const prev=previous.get(d)
      if(prev){
       const jump=Math.max(e.distanceTo(prev.e),w.distanceTo(prev.w),tip.distanceTo(prev.tip))
       delta=Math.max(delta,jump)
       check(jump<.155,'Salto de brazo ('+mm(jump)+' mm)')
      }
      previous.set(d,{e,w,tip})
     }
    }
   }
  }
  for(const key of ['aro','ribete','cuerno','susto','pelo','lazo','cinta','extremo'])
   if(!(key in contacts))throw Error('No se ensayó el contacto con '+key)
  for(const [i,pose] of [...saved].reverse()){
   cut(i/30)
   if(!state().every((x,j)=>Math.abs(x-pose[j])<1e-5))throw Error('Pose distinta al rebobinar a '+i/30)
  }
  return {frames,rewinds:saved.size,stretchPercent:+(extension*100).toFixed(2),clearanceMm:mm(minGap),maxStepMm:mm(delta),contactMm:contacts}
 }finally{renderer.render=render}
}
