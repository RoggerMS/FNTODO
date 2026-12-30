// Contactos, relectura del libreto y cortes entre el teatro y las dos versiones impresas.
()=>{
 const F=Flip, {renderer,actor:A,filmSet:{end,bridge,lira,kit}}=F
 const {child,helm,toy,mom}=end.publicSet,H=bridge.show.daro.a
 const render=renderer.render
 const at=(a,...p)=>a.localToWorld(new F.T.Vector3(...p))
 const cut=(t,n=33)=>F.cut(+(F.score[n-1].start+t).toFixed(4))
 const check=(ok,what)=>{if(!ok)throw Error(what+' en '+F.frame.scene+' / '+F.frame.sceneTime)}
 const near=(a,b,msg,max=.01)=>check(a.distanceTo(b)<max,msg)
 try{
  renderer.render=()=>{}
  cut(7,31)
  check(!F.frame.s.talk&&F.frame.line[3]==='Lira · pensamiento','Pensamiento de Lira')
  near(at(lira.left.grasp),at(end.book,.093,-.06,.01),'Libreto',.04)
  cut(11,32)
  near(at(lira.right.grasp),at(end.rope,0,1.377,0),'Cuerda')
  for(const t of [11.76,12.53,13.73]){
   cut(t,32)
   const finger=at(H.right.indexTip),grasp=at(H.right.grasp)
   check(finger.y>grasp.y+.08&&finger.distanceTo(at(H.head))>.4,'Señal de Daro')
   const screen=finger.project(F.camera)
   check(Math.abs(screen.x)<.6&&Math.abs(screen.y)<.6,'Encuadre del índice')
  }
  check(end.chairs.capacity===56,'Aforo de las filas')
  const pose=()=>[child.head,helm,toy,A.head,H.right.grasp,kit.shield].flatMap(o=>at(o).toArray())
  for(const t of [8.19,8.61,9.03,10.2,11.65]){
   cut(t)
   const original=pose()
   if(t<10){
    near(at(H.right.grasp),at(kit.shield,-.13,.086,-.067),'Golpe en el escudo')
    near(at(H.left.grasp),at(kit.shield,0,0,-.083),'Agarre del escudo')
   }
   cut(509)
   cut(300+t)
   check(pose().every((x,i)=>Math.abs(x-original[i])<.0001),'Repetición del aviso')
  }
  let clearance=Infinity
  for(let i=0;i<=42*30;i++){
   cut(i/30)
   clearance=Math.min(clearance,at(A.head).distanceTo(at(kit.sword,0,.79,0)))
   near(at(toy),at(child.right.grasp),'Espada del niño')
   check(!F.prop.root.visible&&A.hood.visible&&!A.bare.visible&&bridge.show.knot.visible,'Secreto del viajero')
  }
  check(clearance>1,'Distancia de seguridad de la espada')
  for(const [t,id] of [[68,5],[72,12],[78,21],[83,28]]){
   cut(t)
   check(F.frame.recall===id&&!F.frame.s.talk&&F.frame.line[3]==='Narrador','Recuerdo e intervención')
  }
  cut(282)
  near(at(mom.left.grasp),at(helm,-.29,.314,.065),'Casco')
  const room=end.room
  for(const t of [382.48,382.9,383.32]){
   cut(t)
   near(at(room.mom.right.grasp),at(room.book.root,-.273,-.151,.10),'Toque en el libro')
   const knuckle=room.book.root.worldToLocal(at(room.mom.right.fingers[0].knuckle))
   check(knuckle.z>.034&&knuckle.z<.054,'Nudillo sobre la página')
  }
  cut(515)
  near(at(room.mom.right.grasp),at(room.child.head,.23,.19,.045),'Caricia',.055)
  for(const [t,inBed,inDesk] of [[503,true,false],[541,false,true],[591,false,false],[624,false,false]]){
   cut(t)
   check(F.frame.room===room&&room.bed.root.visible===inBed&&room.desk.visible===inDesk,'Cuarto equivocado')
  }
  // Medir los píxeles de la hoja, al margen de los movimientos de cámara.
  const page=t=>{
   cut(t)
   const sheet=room.book.root.children.find(o=>o.material?.map?.userData.tick)
   return sheet.material.map.image.toDataURL()
  }
  for(const t of [346,355,369,390,402,459,614]){
   const first=page(t)
   check(first!==page(t+.71),'La ilustración permanece inmóvil')
   check(first===page(t),'La ilustración cambia al rebobinar')
  }
  const select=document.querySelector('#sections')
  check(!select.hidden&&select.options.length===10,'Apartados de la escena 33')
  select.selectedIndex=6
  select.dispatchEvent(new Event('change'))
  F.render()
  check(F.frame.take==='chair'&&!F.playing,'Inicio del cuento')
  for(const t of [620.85,622,623.83]){
   cut(t)
   check(F.frame.dark===1&&!F.frame.line,'Silencio en negro')
  }
  const beam=document.querySelector('#beam')
  check(beam.hidden,'Luz antes de la súplica')
  cut(627)
  const light=()=>{
   const pixels=beam.getContext('2d').getImageData(0,0,beam.width,beam.height).data
   let bright=0,total=0
   for(let i=0;i<pixels.length;i+=4){
    const value=pixels[i]*pixels[i+3]/255
    if(value>100)bright++
    total+=value
   }
   return {bright,average:4*total/pixels.length}
  }
  const first=light()
  check(!beam.hidden&&first.bright>0,'No entra luz entre las tablas')
  cut(630)
  const last=light()
  check(!beam.hidden&&last.bright>first.bright,'El reflejo no crece')
  check(last.bright<beam.width*beam.height*.01&&last.average<12,'La luz descubre el exterior')
  check(F.frame.dark===1&&F.frame.line[2]==='¡DÉJEME SALIR!'&&!F.frame.s.talk,'Última súplica')
  // El apoyo se mantiene entre los cuatro golpes iniciales y los dos del grito. La cámara
  // solo puede ver las manos y los puños de la camisa, incluso al rebobinar.
  const {actor:kid,camera:eye}=F.doorView
  const echo=()=>[kid.left.hand,kid.right.hand,kid.right.indexTip].flatMap(o=>at(o).toArray())
  const endPose=echo()
  const hits=F.score[32].fx.filter(([u,key])=>u>=623.84&&key==='door').map(([u])=>u)
  check(hits.length===6&&hits.slice(-2).every(u=>u>=629.71&&u<631.39),'Dos golpes sobre el grito')
  for(const t of hits){
   cut(t)
   check(F.frame.atDoor&&kid.stage==='boots'&&!kid.gloved,'Continuidad del almacén')
   check(!eye.layers.test(kid.head.layers)&&eye.layers.test(kid.left.hand.layers),'Identidad del niño')
   const z=at(kid.right.hand).z
   check(Math.abs(z-at(kid.left.hand).z)<.001,'Contacto al golpear')
   if(t>629){
    cut(t-.17)
    check(z-at(kid.right.hand).z>.068,'Falta impulso antes del golpe')
   }
   cut(t+(t===hits.at(-1)?.45:t>629?.29:.20))
   check(z-at(kid.right.hand).z>.05&&Math.abs(z-at(kid.left.hand).z)<.001,'Retirada de la mano')
  }
  cut(630)
  check(echo().every((x,i)=>Math.abs(x-endPose[i])<1e-7),'Rebobinado del último plano')
  F.cut(F.duration)
  check(!F.playing&&!F.frame.line&&F.frame.dark===1&&!F.frame.atDoor&&beam.hidden,'Fin del capítulo')
  cut(69,30)
  check(select.hidden&&!F.frame.room&&!F.frame.dark&&F.frame.line[2]==='A mi mamá.','Volver a la plaza')
  cut(0,1)
  check(!end.root.visible&&!end.publicSet.root.visible&&!F.frame.room&&!F.frame.dark,'Rebobinado al inicio')
  return {frames:1261,clearance,sections:select.options.length}
 }finally{renderer.render=render}
}
