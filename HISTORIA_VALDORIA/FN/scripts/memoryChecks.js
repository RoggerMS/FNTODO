// Escena 30. El recuerdo tiene cámara, intérpretes y objetos propios.
()=>{
 const F=Flip,{T,renderer,filmSet:{bridge,theatre}}=F,render=renderer.render
 const cut=t=>F.cut(+(F.score[29].start+t).toFixed(4))
 const point=o=>o.getWorldPosition(new T.Vector3())
 const check=(ok,label,t)=>{if(!ok)throw Error(label+' en la escena 30, segundo '+t.toFixed(3))}
 const line=(t,who,talk=false)=>{
  cut(t)
  check(F.frame.line?.[3]===who&&!!F.frame.s.talk===talk,'Voz o labios de '+who,t)
 }
 renderer.render=()=>{}
 try{
  cut(31.4)
  const boy=theatre.spectators[3],floor=point(boy.root).y
  cut(34.22)
  check(point(boy.root).y>floor+.35,'El niño no se ha acomodado sobre su madre',34.22)
  line(36.87,'Pensamiento')
  check(F.frame.line[2]==='Mamá…'&&!F.frame.memory,'Pensamiento anterior al recuerdo',36.87)
  for(const t of [38.45,55.5]){
   cut(t)
   check(F.frame.memory>0&&F.frame.memory<1,'Transición de regreso a casa',t)
  }
  line(39.4,'Mamá')
  const {mom,reader,plate,phone,scene,eyes,animate}=bridge.home
  check(scene!==F.world.scene&&mom!==theatre.spectators[2]&&eyes!==F.camera,'Falta el escenario doméstico independiente',39.4)
  check(!reader.gloved&&!reader.head.visible&&!mom.gloved,'Primera persona sin guantes',39.4)
  line(45,'Viajero · recuerdo')
  line(48,'Mamá')
  const pose=()=>[point(phone),point(plate),point(mom.right.indexTip),eyes.position.clone()]
  const saved=pose()
  const table=new T.Box3(new T.Vector3(-.623,.621,-1.331),new T.Vector3(.623,.757,-.191))
  let last
  for(let i=0;i<=540;i++){
   const t=i/30
   animate(t,null)
   const food=point(plate)
   check(!last||food.distanceTo(last)<.038,'Salto del plato',t+38)
   last=food
   if(t<5.98)check(food.distanceTo(point(mom.left.grasp))<.203,'Plato sin apoyo',t+38)
   else check(food.distanceTo(new T.Vector3(-.071,.766,-.609))<1e-5,'Plato fuera del mantel',t+38)
   const grip=phone.worldToLocal(point(reader.right.grasp))
   check(grip.distanceTo(new T.Vector3(.062,-.067,-.001))<1e-5,'El teléfono se despega de la mano',t+38)
   for(const arm of [mom.left,mom.right]){
    for(const [joint,radius] of [['elbow',.052],['hand',.045],['grasp',.036],['indexTip',.022]]){
     check(table.distanceToPoint(point(arm[joint]))>=radius,'Contacto con la mesa, '+joint,t+38)
    }
   }
   if(t>=8.8&&t<=10.3){
    const dist=point(mom.right.indexTip).distanceTo(point(reader.head))
    check(dist>.34&&dist<.405,'La caricia pierde el contorno del cabello',t+38)
   }
  }
  line(54.72,'Daro')
  check(F.frame.memory===1,'Daro debe oírse aún en la cocina',54.72)
  line(65.7,'Daro')
  line(69.11,'Viajero',true)
  check(!F.frame.memory&&F.frame.line[2]==='A mi mamá.','Respuesta audible en la tarima',69.11)
  cut(48)
  check(pose().every((p,i)=>p.distanceTo(saved[i])<1e-5),'Cambio de pose al rebobinar',48)
  cut(74)
  check(!F.frame.memory&&!F.frame.s.talk&&point(boy.root).y>floor+.35,'Continuidad del público al volver',74)
  return 'Escena 30 verificada en 541 muestras del hogar y 13 cortes de continuidad.'
 }finally{renderer.render=render}
}
