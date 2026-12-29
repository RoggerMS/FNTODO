import * as T from 'three'
// Geometría independiente para la descarga. El tiempo local controla las fases.
export class Powers{
 constructor(scene){
  this.root=new T.Group()
  scene.add(this.root)
  const p=this.fireball=new T.Group(),shield=this.shield=new T.Group()
  this.root.add(p,shield)
  const hot=new T.MeshBasicMaterial({color:0xffe587})
  const flame=new T.MeshBasicMaterial({color:0xff561c,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending})
  const glow=new T.MeshBasicMaterial({color:0x7efaff,transparent:true,opacity:.84,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
  p.add(new T.Mesh(new T.IcosahedronGeometry(.112,2),hot))
  this.trail=[]
  const ball=new T.IcosahedronGeometry(1,1)
  for(let i=0;i<22;i++){
   const a=new T.Mesh(ball,flame)
   this.trail.push(a);p.add(a)
  }
  const shieldMat=glow.clone();shieldMat.opacity=.14
  shield.add(new T.Mesh(new T.CircleGeometry(.71,48),shieldMat))
  for(const n of [6,40,64]){
   const ring=new T.Mesh(new T.TorusGeometry(n===6?.59:n===40?.68:.72,.008,5,n),glow)
   shield.add(ring)
   if(n===6){const second=ring.clone();second.rotation.z=Math.PI/6;shield.add(second)}
  }
  for(let i=0;i<18;i++){
   const a=i*Math.PI/9,x=new T.Mesh(new T.OctahedronGeometry(.041),glow)
   x.position.set(Math.cos(a)*.61,Math.sin(a)*.61,0)
   x.rotation.z=a;x.scale.set(.88,.36,.44);shield.add(x)
  }
 }
 update(actor,t,s){
  this.fireball.visible=this.shield.visible=false
  if(!actor.magic.visible)return
  const m=s.power||'aether'
  actor.orb.material.color.set(m==='fire'?0xffc467:0x82fff6)
  this.root.position.copy(actor.root.position)
  this.root.quaternion.copy(actor.root.quaternion)
  this.root.scale.copy(actor.root.scale)
  if(m==='shield'){
   this.shield.visible=true
   this.shield.position.set(-.1,1.15,1.02)
   this.shield.rotation.z=t*.47
   this.shield.scale.setScalar(.03+T.MathUtils.smoothstep(t,0,.85))
  }
  if(m!=='fire')return
  const u=t%3.6
  this.fireball.visible=u<2.58
  actor.magic.visible=u<=1.1
  const dt=Math.max(0,u-1.1),f=this.fireball
  const palm=actor.root.worldToLocal(actor.orb.getWorldPosition(new T.Vector3()))
  f.position.copy(palm)
  f.position.z+=dt*6.3;f.position.y+=dt*(.85-.5*dt)
  f.scale.setScalar((.26+T.MathUtils.smoothstep(u,0,1))*(1-T.MathUtils.smoothstep(u,2,2.6)))
  this.trail.forEach((a,i)=>{
   const k=i/22,r=.045+.055*k,phase=t*8+i*2.39
   a.position.set(Math.sin(phase)*r,Math.cos(phase)*r,-k*(.11+Math.min(dt*6,1.05)))
   a.scale.setScalar(.115*(1-k)+.024)
  })
 }
}
