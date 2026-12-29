// Matrices mundiales en los contactos. Este barrido complementa los renders de verify.py.
()=>{
 const F=Flip,{T,world,actor:A}=F,{tower,m,bridge,kit,lira:D}=F.filmSet,B=m.teo
 const render=F.renderer.render
 const cut=(n,t)=>F.cut(+(F.score[n-1].start+t).toFixed(4))
 const point=o=>o.getWorldPosition(new T.Vector3)
 const check=(valid,msg)=>{if(!valid)throw Error(msg+' en '+F.frame.scene+' / '+F.frame.sceneTime)}
 F.renderer.render=()=>{}
 try{
  for(const [j,part] of document.querySelectorAll('#parts button').entries()){
   part.click();F.render()
   check(!F.playing&&F.frame.part===j,'Selector de parte')
  }
  cut(7,68)
  check(m.beam.visible&&m.apple.visible,'Magia de la manzana')
  const tip=point(m.milo.right.indexTip)
  check(m.beam.localToWorld(new T.Vector3(0,-.5,0)).distanceTo(tip)<.001,'Hilo de Milo')
  check(m.beam.localToWorld(new T.Vector3(0,.5,0)).distanceTo(point(m.apple))<.001,'Hilo de la manzana')
  const boxes=[m.seat1,m.seat2,m.stool].map(o=>new T.Box3().setFromObject(o))
  for(const [n,start,end] of [[12,29.7,35.99],[13,0,2],[16,58.7,62.9]]){
   for(let i=0;i<=(end-start)*15;i++){
    const t=start+i/15
    cut(n,t)
    for(const [j,a] of [A,B].entries()){
     const hip=point(a.pelvis)
     check(m.seat1.visible&&m.seat2.visible,'Falta un asiento')
     if(n===12)check(m.bread.visible&&m.half.visible,'Pan durante la marcha')
     for(const d of [a.left,a.right]){
      const foot=point(d.foot),knee=point(d.knee)
      for(const box of boxes){
       check(box.distanceToPoint(foot)>.084,'Bota dentro de la madera')
       check(box.distanceToPoint(knee)>.076,'Rodilla dentro de la madera')
       for(let k=1;k<5;k++)check(box.distanceToPoint(foot.clone().lerp(knee,k/5))>.075,'Pierna dentro de la madera')
      }
      if(F.frame.s.seated===1){
       check(Math.abs(foot.y/a.root.scale.y-.091)<.004,'Altura de la suela')
       check(Math.abs(hip.y-boxes[j].max.y-.132)<.002,'Apoyo de cadera')
      }
     }
    }
   }
  }
  cut(22,45.9999)
  const hand=point(kit.horns),eye=F.frame.eye
  cut(23,0)
  check(eye.distanceTo(F.frame.eye)<.001&&hand.distanceTo(point(kit.horns))<.002,'Empalme con Lira')
  cut(23,2.15)
  for(const grip of [D.right.grasp,A.left.grasp])
   check(point(grip).distanceTo(point(kit.horns))<.018,'Entrega de la diadema')
  cut(24,16)
  check(bridge.bath.door.rotation.y>1.4,'Puerta azul')
  // El objetivo puede quedar despejado en el fotograma de entrada y
  // oculto al final de un giro. Recorremos también el interior del plano.
  for(const [scene,start,end] of [[20,54.67,57.04],[24,19,21],[25,16,18.4],[27,29,31.1],[28,21,25]]){
   for(let i=0;start+i/30<end;i++){
    cut(scene,start+i/30)
    const eye=F.camera.position
    for(const actor of [A,B,D,...F.filmSet.theatre.spectators]){
     if(actor.root.visible&&actor.head.visible)
      check(eye.distanceTo(point(actor.head))>.446*actor.root.scale.x,'Cámara dentro del cabello o la capucha')
    }
    if(scene===24||scene===25||scene===27)
     check(eye.x>-25&&eye.z>-33.28,'Cámara detrás del biombo o del espejo')
   }
  }
  cut(25,14)
  const shelf=point(kit.horns)
  check(F.frame.mirror&&shelf.y>.85&&shelf.y<.94,'Reflejo y repisa')
  cut(26,39)
  check(bridge.bath.door.rotation.y===0&&bridge.show.strap.visible,'Entrega bajo la puerta')
  cut(27,35.6)
  check(bridge.show.knot.visible&&A.hood.visible&&!A.bare.visible,'Lazo y capucha')
  cut(28,18)
  check(point(B.right.grasp).distanceTo(point(bridge.show.knot))<.09,'Mano de Teo junto al lazo')
  cut(29,17.7)
  check(point(A.right.grasp).distanceTo(point(bridge.show.daro.a.left.grasp))<.02,'Apoyo al subir')
  cut(1,0)
  check(!bridge.root.visible&&!bridge.show.knot.visible,'Fuga después de rebobinar')
  cut(25,14)
  check(point(kit.horns).distanceTo(shelf)<.001&&F.frame.mirror,'Salto al espejo')
  for(let t=0;t<F.score[29].duration;t+=.35){
   cut(30,t)
   check(!A.bare.visible&&!F.prop.root.visible,'Secreto del viajero')
   check(point(A.head).distanceTo(kit.sword.localToWorld(new T.Vector3(0,.79,0)))>1,'Distancia de la espada')
  }
  cut(30,F.score[29].duration-.01)
  check(!F.playing&&!F.frame.line&&F.frame.scene===30&&bridge.show.daro.a.root.visible,'Inhalación de Daro')
 }finally{F.renderer.render=render}
}
