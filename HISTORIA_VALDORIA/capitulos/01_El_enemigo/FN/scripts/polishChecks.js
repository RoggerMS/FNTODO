// Regresiones del montaje. El plano del suelo usa metros de mundo y las
// distancias de los dedos se comprueban en la escala de cada intérprete.
()=>{
 const F=Flip,{T,actor:A,renderer,filmSet:{m,lira,bridge,end}}=F
 const saved=renderer.render,v=(...p)=>new T.Vector3(...p),at=(o,...p)=>o.localToWorld(v(...p))
 const stats={},spot={}
 let count=0
 function sample(n,start,stop,fn){
  for(let j=Math.round(start*30);j<=Math.round(stop*30);j++){
   F.cut(+(F.score[n-1].start+j/30).toFixed(5))
   count++
   fn(j/30)
  }
 }
 const gap=(name,x)=>{
  if(!Number.isFinite(x))throw Error(name+' sin coordenadas')
  if(!(name in stats)||x<stats[name]){stats[name]=x;spot[name]=F.frame.scene+'/'+F.frame.sceneTime}
 }
 const head=(a)=>{
  const p=at(a.head),scale=a.root.scale.y
  for(const d of [a.left,a.right]){
   const wrist=at(d.hand),elbow=at(d.elbow)
   gap('antebrazo',p.distanceTo(new T.Line3(elbow,wrist).closestPointToPoint(p,true,v()))/scale-.41)
   gap('palma',p.distanceTo(wrist)/scale-.418)
   for(const f of d.fingers)gap('dedos',p.distanceTo(at(f.pad))/scale-.368)
  }
 }
 try{
  renderer.render=()=>{}
  sample(8,8.42,9.91,()=>{
   gap('ala',.001-at(m.cap,.332,0,-.285).distanceTo(at(m.glove,.18,-.054,0)))
  })
  sample(12,1.3,1.8,()=>{
   for(const [person,dx] of [[A,-.107],[m.milo,.107]])
    gap('corteza',.002-at(person.right.grasp).distanceTo(at(m.bread,dx,-.089,0)))
  })
  sample(16,69,77.99,()=>{
   for(const a of [A,m.teo]){
    const p=at(a.root)
    for(const [x,z] of end.chairs.marks)gap('platea',Math.hypot(p.x-x,p.z-z)-.74)
    if(p.z>=-25.13)gap('pasillo',1.53-Math.abs(p.x+30.86)-.77)
   }
  })
  for(const [start,stop] of [[48,53],[179,186]])sample(23,start,stop,()=>{
   for(const a of [A,m.teo]){
    const p=bridge.bath.door.worldToLocal(at(a.root))
    gap('puerta',Math.hypot(p.x-T.MathUtils.clamp(p.x,-1.42,0),p.z)-.46)
   }
  })
  sample(19,0,3,()=>head(lira))
  sample(30,55,61,()=>head(m.teo))
  sample(33,9,14,()=>head(end.publicSet.child))
  sample(33,50,54,()=>head(m.teo))
  const {mom,helm}=end.publicSet
  sample(33,280.9,283.3,()=>{
   gap('casco',.01-at(mom.left.grasp).distanceTo(at(helm,-.29,.314,.065)))
   head(mom)
  })
  for(const [name,value] of Object.entries(stats)){
   if(value<-.0001)throw Error(name+' en '+spot[name]+' · '+value)
  }
  return {count,marginMm:Object.fromEntries(Object.entries(stats).map(([k,x])=>[k,Math.round(x*1000)]))}
 }finally{renderer.render=saved}
}
