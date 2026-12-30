// Medir en el torso de cada intérprete para incluir las distintas estaturas.
// Los tiempos son los mismos eventos de percusión que programa Sound.
()=>{
 const F=Flip,{T,renderer,filmSet:{m,theatre,bridge:{palmHits}}}=F
 const saved=renderer.render,quality=F.state?.quality
 const hits={},previous=new Map()
 let open=Infinity,error=0,thumb=Infinity,pad=Infinity
 try{
  renderer.render=()=>{}
  if(F.state)F.state.quality='medium'
  for(const {scene,seat,at} of palmHits){
   const a=seat<0?m.teo:theatre.spectators[seat]
   const local=(o,z=0)=>a.spine.worldToLocal(o.localToWorld(new T.Vector3(0,0,z)))
   const {left:l,right:r}=a
   const distance=t=>{
    F.cut(+(F.score[scene-1].start+t).toFixed(5))
    return local(l.hand).distanceTo(local(r.hand))
   }
   const key=scene*100+seat,last=previous.get(key)
   if(last!=null&&at-last<2)open=Math.min(open,distance((last+at)/2))
   previous.set(key,at)
   const d=distance(at)
   const nl=local(l.hand,1).sub(local(l.hand)),nr=local(r.hand,1).sub(local(r.hand))
   if(nl.normalize().dot(nr.normalize())>-.999||Math.abs(d-.082)>.001)
    throw Error(`Palmas en escena ${scene}, t=${at}, asiento ${seat}, distancia ${d}`)
   error=Math.max(error,Math.abs(d-.082))
   thumb=Math.min(thumb,local(l.thumbTip).distanceTo(local(r.thumbTip)))
   for(const i of l.fingers)for(const j of r.fingers)
    pad=Math.min(pad,local(i.pad).distanceTo(local(j.pad)))
   const take=scene===33&&at>300?'vuelta':scene
   hits[take]=(hits[take]||0)+1
  }
  if(!(hits[29]&&hits[30]&&hits[33]&&hits.vuelta&&open>.3&&thumb>.04&&pad>.032))
   throw Error('Tandas incompletas o manos solapadas '+JSON.stringify({hits,open,thumb,pad}))
  return {hits,open,error,thumb,pad}
 }finally{
  renderer.render=saved
  if(F.state)F.state.quality=quality
 }
}
