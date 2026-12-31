// Se comprueban los contactos en coordenadas del objeto, no sólo en pantalla.
()=>{
 const F=Flip,{T,actor:A,filmSet:{m,bridge},renderer}=F,B=m.teo
 const V=(...p)=>new T.Vector3(...p),at=(o,...p)=>o.localToWorld(V(...p))
 const saved=renderer.render
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' en '+F.time+' s')}
 let frames=0
 function sample(n,a,b,fn){
  for(let i=0;i<=(b-a)*30;i++){
   F.cut(+(F.score[n-1].start+a+i/30).toFixed(4))
   frames++
   fn(F.frame.sceneTime)
  }
 }
 try{
  renderer.render=()=>{}
  sample(2,12.85,15.27,()=>{
   F.camera.updateMatrixWorld(true)
   const p=at(m.rat.root,0,.104,0).project(F.camera)
   check(m.rat.root.visible&&Math.abs(p.x)<.83&&Math.abs(p.y)<.8&&p.z<1,'Rata fuera de plano')
  })
  sample(2,23.6,30.1,()=>{
   const {book,reader,camera}=F.frame.bedroom
   camera.updateMatrixWorld(true)
   check(!reader.head.visible&&F.frame.reading>0,'Rostro expuesto')
   const head=at(reader.head).project(camera),cover=at(book).project(camera)
   check(Math.abs(head.x-cover.x)<.1&&Math.abs(head.y-cover.y)<.22&&head.z>cover.z,'El manga no cubre la cara')
   for(const [j,d] of [reader.right,reader.left].entries()){
    const side=book.children[j],p=side.worldToLocal(at(d.hand))
    check(Math.abs(p.z-.057)<.004&&Math.abs(p.x-d.i*.431)<.004,'El lector pierde el canto del libro')
    const thumb=side.worldToLocal(at(d.thumbTip,0,.047,0))
    check(thumb.z<-.056&&d.fingers.every(f=>{
     const pad=side.worldToLocal(at(f.pad))
     return pad.z>.02&&pad.z<.042&&Math.abs(pad.x)<.38
    }),'Los dedos deben rodear el canto del tomo')
   }
  })
  for(const [n,a,b] of [[13,11,13.66],[33,43.65,46.12]])sample(n,a,b,()=>{
   const {mom,eyes}=bridge.home
   eyes.updateMatrixWorld(true)
   const p=at(mom.head).project(eyes)
   check(F.frame.memory===1&&!F.frame.room&&!F.frame.bedroom&&Math.abs(p.x)<.98&&p.z<1,'Falta el recuerdo de mamá')
  })
  for(const [n,a,b] of [[7,75.56,77.47],[15,33.96,40]])sample(n,a,b,t=>{
   const d=B.right,center=at(A.left.upperSleeve,0,-.094,0)
   const distance=at(d.hand).distanceTo(center)
   const recoil=n===7&&t>75.78&&t<76.33
   check(!m.towel.visible&&distance>.119&&distance<(recoil?.203:.13),'La mano de Teo no llega a la manga')
   for(const f of d.fingers)for(const joint of [f.middle,f.tip,f.pad])
    check(gapToArm(at(joint))>.101,'Dedo dentro del brazo del viajero')
   function gapToArm(p){
    return new T.Line3(at(A.left.shoulder),at(A.left.elbow)).closestPointToPoint(p,true,V()).distanceTo(p)
   }
  })
  sample(10,22.16,39.06,t=>{
   const p=at(A.grip)
   if(t<=23.4||t>=38.96){
    check(!F.prop.root.visible&&p.distanceTo(at(A.pocket,0,0,.047))<.025,'Mano fuera del bolsillo')
   }else{
    check(F.frame.held&&p.distanceTo(at(F.prop.root))<.001,'Cristal suspendido')
    if(t>=25.62&&t<=37.35){
     check(A.right.fingers.every(f=>p.distanceTo(at(f.pad))<.068),'Dedos abiertos sobre el cristal')
     check(p.distanceTo(at(A.right.thumbTip,0,.047,0))<.065,'Pulgar fuera de la piedra')
    }
   }
  })
  sample(14,12.5,27.5,()=>{
   check(at(A.left.grasp).distanceTo(at(m.flask,.193,0,0))<.002,'Asa de la cantimplora')
   for(const [d,g] of [[A.right,m.bread],[B.left,m.half]]){
    const p=at(g),r=.116*g.scale.x
    check(g.visible&&d.fingers.every(f=>Math.abs(at(f.pad).distanceTo(p)-r)<.022),'Dedos separados del pan')
    check(at(d.thumbTip,0,.047,0).distanceTo(p)<r+.022,'El pulgar suelta el pan')
   }
  })
  for(const t of [676,42,1569.8,30,0])F.cut(t)
  check(!F.frame.memory&&!F.frame.bedroom&&!m.rat.root.visible,'El recuerdo invade la apertura')
  return {frames}
 }finally{renderer.render=saved}
}
