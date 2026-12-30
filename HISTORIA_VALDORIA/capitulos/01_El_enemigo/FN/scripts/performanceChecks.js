// Presupuesto de render estable entre equipos: geometría visible, no tiempo de GPU.
()=>{
 const F=Flip,{renderer,score,state}=F
 const saved={time:F.time,quality:state.quality,shadows:state.shadows}
 const samples=[[5,1,1600,1_150_000],[26,15,2050,1_250_000],[29,18,1100,800_000]]
 const results=[]
 try{
  state.quality='medium'
  for(const [scene,local,maxCalls,maxTriangles] of samples){
   F.cut(+(score[scene-1].start+local).toFixed(4))
   const {calls,triangles}=renderer.info.render
   if(calls>maxCalls||triangles>maxTriangles)
    throw Error(`Presupuesto WebGL excedido en escena ${scene}: ${calls} draw calls, ${triangles} triángulos`)
   results.push({scene,calls,triangles})
  }
  if(renderer.getContext().isContextLost())throw Error('Contexto WebGL perdido durante la prueba de rendimiento')
  return results
 }finally{
  state.quality=saved.quality
  state.shadows=saved.shadows
  F.cut(saved.time)
 }
}
