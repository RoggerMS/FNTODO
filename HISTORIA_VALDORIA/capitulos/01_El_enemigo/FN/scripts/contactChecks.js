// Puntos de apoyo del campanario y de los dos amigos. Se miden en el
// espacio de mundo después de resolver hombros, codos, manos y dedos.
()=>{
 const F=Flip,{T,actor:A,filmSet:{m,tower},renderer}=F,B=m.teo
 const V=(...p)=>new T.Vector3(...p),at=(o,...p)=>o.localToWorld(V(...p))
 const saved=renderer.render
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' en '+F.time+' s')}
 const cut=(n,t)=>F.cut(+(F.score[n-1].start+t).toFixed(5))
 const gap=(a,b,p)=>new T.Line3(a,b).closestPointToPoint(p,true,V()).distanceTo(p)
 let count=0,minClearance=Infinity
 function sample(n,start,end,test){
  for(let j=0;j<=(end-start)*30;j++){
   cut(n,start+j/30)
   count++
   test()
  }
 }
 const lap=d=>{
  const wrist=at(d.hand),normal=at(d.hand,0,0,-1).sub(wrist).normalize()
  const hip=at(d.hip),knee=at(d.knee)
  check(normal.y<-.79,'Palma libre hacia arriba')
  check(gap(hip,knee,wrist)>.132&&gap(hip,knee,wrist)<.18,'Palma fuera del muslo')
  for(const f of d.fingers){
   for(const part of [f.middle,f.tip,f.pad]){
    const clearance=gap(hip,knee,at(part))-.112
    minClearance=Math.min(minClearance,clearance)
    check(clearance>0,'Dedo dentro del muslo')
   }
  }
 }
 try{
  renderer.render=()=>{}
  const bells=[]
  tower.base.traverse(o=>{if(o.geometry?.type==='LatheGeometry')bells.push(o)})
  check(bells.length===1,'Debe haber una sola campana')
  const size=new T.Box3().setFromObject(bells[0]).getSize(V())
  check(Math.abs(size.y-7.13)<.01&&Math.abs(size.x-5.43)<.01,'Proporciones de la campana')
  for(const [n,t] of [[8,19.2],[8,43],[9,12.2]]){
   cut(n,t)
   F.camera.updateMatrixWorld()
   const [left,middle,right]=tower.summits.map(p=>p.clone().project(F.camera))
   check(left.x<middle.x&&middle.x<right.x&&middle.y+.29<Math.min(left.y,right.y),'Silueta de las tres torres')
   check([left,middle,right].every(p=>Math.abs(p.x)<1&&Math.abs(p.y)<.97&&p.z<1),'Aguja fuera de plano')
  }
  cut(9,11.65)
  const tip=at(A.right.indexTip)
  check(tip.clone().sub(at(A.right.fingers[0].knuckle)).normalize()
   .dot(tower.hanger(0,1,0).sub(tip).normalize())>.99,'El índice no señala el andamio')
  cut(9,12.2)
  F.camera.updateMatrixWorld()
  for(const point of [at(bells[0]),at(bells[0],0,11.76,0),at(m.roofer.head)]){
   const q=point.project(F.camera)
   check(Math.abs(q.x)<1&&Math.abs(q.y)<1&&q.z<1,'La cámara corta el campanario')
  }
  sample(9,21.12,29.97,()=>{
   check(at(m.scaffold).y>29&&at(m.scaffold).y<tower.boltY,'Altura del andamio')
   check(at(m.brush).distanceTo(at(m.roofer.left.grasp))<.001,'Se suelta la brocha')
   for(const [line,s] of [[m.safetyL,-1],[m.safetyR,1]]){
    check(at(line,0,.5,0).distanceTo(at(m.scaffold,s*.86,.11,0))<.001,'Cabo suelto')
    check(Math.abs(at(line,0,-.5,0).y-tower.boltY)<.001,'Anclaje suelto')
   }
   const t=F.frame.sceneTime
   if(t>=24.5&&t<=26)check(Math.abs(at(m.brush,0,.3275,0).z-tower.hanger(0,0,-.48).z)<.009,'Brocha sin contacto')
  })
  sample(15,20.04,28.45,()=>{
   lap(A.right);lap(B.left);lap(B.right)
   check(at(A.left.grasp).distanceTo(at(m.flask,.193,0,0))<.002,'Asa de la cantimplora')
  })
  sample(16,0,17.88,()=>{
   for(const d of [A.left,A.right,B.right,B.left])lap(d)
  })
  sample(16,24.2,54.62,()=>{
   lap(A.left)
   const stone=at(F.prop.root)
   check(F.prop.root.visible&&stone.distanceTo(at(A.grip))<.001,'El cristal se separa de la mano')
   const pads=A.right.fingers.map(f=>at(f.pad).distanceTo(stone))
   check(pads.filter(r=>r>.046&&r<.069).length>=2,'Dedos sin apoyo en el cristal')
   check(at(A.right.thumbTip,0,.047,0).distanceTo(stone)<.075,'El pulgar no sujeta el cristal')
  })
  for(const pose of ['idle','walk']){
   A.update(.1,{pose})
   for(const d of [A.left,A.right]){
    const direction=at(d.hand,0,1,0).sub(at(d.hand)).normalize()
    check(direction.y<-.78,'Muñeca invertida de pie')
   }
  }
  cut(1,0)
  return {frames:count,clearanceMm:Math.round(minClearance*1000),bellHeight:+size.y.toFixed(2)}
 }finally{renderer.render=saved}
}
