// Mariposa del callejón. Las dos alas comparten un dibujo facetado de doble cara.
import * as T from 'three'
import {ball,group,PI,sin,cos} from './market.js'

function wing(){
 const xyz=[],rgb=[]
 function fan(points,center,inner,outer,z){
  const a=new T.Color(inner),b=new T.Color(outer)
  for(let i=0;i<points.length;i++){
   const p=points[i],q=points[(i+1)%points.length]
   for(const side of [-1,1]){
    xyz.push(...center,(z+.001)*side,...p,z*side,...q,z*side)
    rgb.push(a.r,a.g,a.b,b.r,b.g,b.b,b.r,b.g,b.b)
   }
  }
 }
 const ink=0x2a1839,cream=0xfff4ba
 const top=[[0,.008],[.028,.046],[.078,.091],[.134,.118],[.148,.113],[.139,.055],[.12,.009],[.082,-.008],[.035,-.015]]
 const tail=[[.002,.002],[.057,.015],[.105,.006],[.118,-.015],[.111,-.038],[.092,-.046],[.081,-.076],[.074,-.05],[.053,-.054],[.029,-.045]]
 fan(tail,[.062,-.019],ink,ink,.001)
 fan(top,[.074,.035],ink,ink,.003)
 const cell=(points,center,z)=>fan(points,center,0xffb62d,0xe95621,z)
 cell([[.009,.011],[.033,.046],[.077,.084],[.117,.098],[.095,.068]],[.068,.064],.005)
 cell([[.012,.009],[.094,.062],[.111,.052],[.1,.03]],[.078,.037],.005)
 cell([[.012,.004],[.097,.024],[.093,.01],[.072,-.004],[.03,-.008]],[.062,.006],.005)
 cell([[.015,-.009],[.076,-.005],[.097,-.013],[.086,-.029],[.054,-.032]],[.061,-.018],.003)
 cell([[.01,-.01],[.064,-.036],[.05,-.045],[.032,-.039]],[.041,-.033],.003)
 for(const [x,y,r] of [[.133,.099,.005],[.123,.079,.008],[.12,.05,.005],[.111,.024,.006],[.101,.01,.003],[.099,-.026,.006],[.079,-.042,.004]]){
  const edge=Array.from({length:8},(_,j)=>[x+r*cos(j*PI/4),y+r*sin(j*PI/4)])
  fan(edge,[x,y],cream,0xffd64f,.006)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
}

export function butterfly(parent){
 const root=group(parent),right=wing(),left=right.clone()
 left.scale.x=-1
 root.add(left,right)
 const dark=0x261833
 ball(root,dark,0,-.01,0,.011,.057,.011)
 ball(root,dark,0,.038,0,.014)
 for(const s of [-1,1]){
  ball(root,dark,.013*s,.058,0,.0017,.025,.0017).rotation.z=-s*.52
  ball(root,0xffcc52,.025*s,.079,0,.0034)
 }
 // Las posiciones están espaciadas medio segundo. La salida por arriba
 // deja el rostro limpio antes de la interferencia.
 const flight=new T.CatmullRomCurve3([
  [-1.50,2.224,7.816],[-1.42,2.29,7.87],[-1.04,2.42,7.43],
  [-.49,2.05,6.63],[.17,1.85,5.68],[.42,1.52,4.64],
  [-.15,1.16,3.85],[-.54,1.25,3.1],[-.32,.92,2.47],
  [.29,.67,1.85],[.65,.94,1.29],[1.13,1.61,1.39],[1.78,2.65,1.88]
 ].map(p=>new T.Vector3(...p)),false,'catmullrom')
 function animate(t){
  root.visible=t<6
  if(!root.visible)return
  const move=T.MathUtils.smoothstep(t,.22,.68)
  const u=(t<=.22?0:t-.22*(1-T.MathUtils.smoothstep(t,.22,1)))/6
  const p=flight.getPoint(u),v=flight.getTangent(u)
  p.y+=move*(.025*sin(13*t)+.009*sin(30*t))
  root.position.copy(p)
  root.rotation.set(-.63*move+.15*sin(5*t),.22-.57*move*v.x,-.12-.66*move*v.x,'YXZ')
  const phase=t*25+1.35*sin(4.1*t)
  right.rotation.y=.08+.12*sin(5*t)+move*(.81*sin(phase)-.23)
  left.rotation.y=-right.rotation.y
 }
 return {root,animate}
}
