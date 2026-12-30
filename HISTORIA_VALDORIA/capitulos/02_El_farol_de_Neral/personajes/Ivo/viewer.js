// Visor de producción. El fondo se dibuja fuera de WebGL para que el PNG
// conserve la transparencia. Las posturas usan el mismo reloj que el montaje.
const T=FNLib,by=id=>document.getElementById(id)
const canvas=by('view'),back=by('world'),scene=new T.Scene(),actor=modules.ivo.createIvo()
if(!canvas.getContext('webgl2',{antialias:true,alpha:true})){
 by('notice').textContent='Activa WebGL 2 y la aceleración gráfica para abrir el modelo.'
 throw Error('WebGL 2 no disponible')
}
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const camera=new T.PerspectiveCamera(34,1,.01,16)
const key=new T.DirectionalLight(0xffe4bc,1.82),rim=new T.DirectionalLight(0xa8ddff,2.36)
scene.add(actor.root,key,rim,new T.HemisphereLight(0xfff5e9,0xe9bfd9,1.38))
const shadowMap=document.createElement('canvas')
shadowMap.width=shadowMap.height=128
const ctx=shadowMap.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64)
fade.addColorStop(0,'#0a0e1e');fade.addColorStop(.54,'#0a0e1eb7');fade.addColorStop(1,'#0a0e1e00')
ctx.fillStyle=fade;ctx.fillRect(0,0,128,128)
const map=new T.CanvasTexture(shadowMap)
const shadows=[null,actor.right,actor.left].map(d=>{
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:d?.68:.42})
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),mat)
 mesh.rotation.x=d?-1.742:-1.706
 mesh.scale.setScalar(d?.25:.81);scene.add(mesh)
 return {mesh,d}
})
// La loma, el sendero y el molino de aspas rojas sitúan la prueba en N01.
function landscape(w,h){
 const p=back.getContext('2d')
 let seed=1337
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const tone=(color,...pts)=>{
  p.fillStyle=color;p.beginPath();p.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)p.lineTo(pts[j],pts[j+1])
  p.closePath();p.fill()
 }
 const glow=(x,y,r,color)=>{
  const g=p.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
 }
 const sky=p.createLinearGradient(0,0,0,h)
 for(const [s,col] of [[0,'#102333'],[.34,'#386175'],[.63,'#e6ad78'],[.84,'#233c39'],[1,'#0e1b22']])sky.addColorStop(s,col)
 p.fillStyle=sky;p.fillRect(0,0,w,h)
 glow(.72*w,.57*h,.52*h,'#ffeabe99')
 for(let i=0;i<116;i++){
  const x=rand()*w,y=rand()*.44*h,r=rand()*1.7
  p.fillStyle='#fce7bd8a';p.fillRect(x,y,r,r)
 }
 for(let i=0;i<36;i++){
  const x=rand()*w,y=rand()*.31*h+.21*h
  p.fillStyle='#ffdda710';p.beginPath();p.ellipse(x,y,w*rand()*.21,h*.007*rand()+4,-.062,0,Math.PI*2);p.fill()
 }
 const pine=(x,y,d,col)=>{
  p.fillStyle=col;p.fillRect(x-d*.02,y-d*.71,d*.04,d*.74)
  for(let j=0;j<5;j++){
   const k=d*(.085+j*.026),b=y-d*(.67-j*.132)
   tone(col,x-k,b,x-k*.52,b-.062*d,x-k*.79,b-.055*d,x,b-.35*d,x+.78*k,b-.09*d,x+.53*k,b-.093*d,x+k,b,x,b-.049*d)
  }
 }
 for(let i=0;i<3;i++){
  const col=['#60687a','#445869','#254652'][i]
  for(let j=0;j<125;j++){
   const x=j*w/120,u=x/w
   const y=h*(.508+i*.066+.049*Math.sin(u*12-i)+.055*Math.sin(u*8+i))
   p.fillStyle=col;p.fillRect(x,y,w/119+1,h-y)
   if(i)pine(x,y+h*.025,h*(.055+.065*rand()),col)
  }
 }
 // Ventanas y aspas vistas a contraluz desde la salida del bosque.
 p.save();p.translate(w*.807,h*.586);p.scale(h/900,h/900)
 tone('#263845',-37,17,-25,-108,25,-108,36,17)
 tone('#1b3441',-38,-101,-4,-148,37,-101)
 for(let i=0;i<4;i++){
  p.save();p.translate(0,-89);p.rotate(.64+i*Math.PI/2)
  tone('#502d32',0,0,-4,-109,0,-109,4,0)
  tone('#8f3930',0,-26,0,-105,22,-103,16,-26)
  p.restore()
 }
 p.fillStyle='#ffe399';p.fillRect(-10,-58,12,21);glow(-5,-49,33,'#ff9c37b0')
 tone('#29434b',-200,35,200,35,225,153,-159,183)
 for(let j=0;j<10;j++){
  const x=-184+j*40,y=25+rand()*21
  p.fillStyle='#1f3447';p.fillRect(x,y-32,50,54)
  tone('#3a3138',x-6,y-30,x+13,y-59,x+39,y-59,x+57,y-30)
  p.fillStyle='#f9b664';p.fillRect(x+7,y-21,6,9);glow(x+9,y-16,19,'#ffb34895')
 }
 p.restore()
 for(let j=0;j<80;j++){
  const x=rand()*w,q=Math.abs(x/w-.5)
  pine(x,h*(.71+.1*rand()),h*(.039+q*q*rand()*.87),'#1a353b')
 }
 for(const sign of [-1,1]){
  p.save();p.translate(sign<0?0:w,0);p.scale(sign<0?1:-1,1)
  for(let j=0;j<7;j++){
   const x=w*(.01+rand()*.176)
   pine(x,.83*h,h*(.24+.67*rand())*(1-1.7*x/w),'#132e34')
  }
  tone('#102129',0,0,.084*w,0,.074*w,.218*h,.248*w,.049*h,.075*w,.26*h,.136*w,.84*h,0,h)
  for(let j=0;j<69;j++){
   p.fillStyle='#11262e';p.beginPath();p.ellipse(w*rand()*.231,h*rand()*.139,w*.054*rand()+6,rand()*.056*h,-.45,0,Math.PI*2);p.fill()
  }
  p.restore()
 }
 const floor=p.createLinearGradient(0,h*.713,0,h)
 floor.addColorStop(0,'#314541');floor.addColorStop(1,'#0c1b23')
 tone(floor,0,h*.654,w*.46,h*.74,w,h*.661,w,h,0,h)
 p.save();p.translate(w*.505,h*.874);p.scale(1,.215)
 glow(0,0,h*.57,'#cb855778');p.restore()
 for(let i=0;i<950;i++){
  const x=w*rand(),y=h*(.744+.245*rand()),s=h*(.001+.006*rand())
  p.fillStyle=i%3?'#0e1d292a':'#efb38125'
  p.beginPath();p.ellipse(x,y,s*1.9,s*.37,rand()*.2,0,Math.PI*2);p.fill()
  if(Math.abs(x/w-.5)>.26)tone(i%2?'#142f30':'#203e39',x-s*.42,y,x-s,y-6*s*rand(),x+s*.42,y)
 }
 for(let i=0;i<41;i++){
  const x=rand()*w,y=(.52+rand()*.405)*h,r=1+rand()*2
  glow(x,y,r*6,'#ffb55948');glow(x,y,r*1.6,'#ffdd82e0')
 }
 const vignette=p.createRadialGradient(w*.5,h*.46,h*.26,w*.5,h*.46,Math.max(w*.74,h*.7))
 vignette.addColorStop(0,'#04162000');vignette.addColorStop(1,'#04121cba')
 p.fillStyle=vignette;p.fillRect(0,0,w,h)
}
// Superficie de ensayo con la cara interior exactamente en el plano de contacto.
// Al pasar al otro lado de la madera se oculta para inspeccionar los dedos.
const door=new T.Group()
door.position.z=modules.door.plank*actor.root.scale.z
scene.add(door)
function beam(material,x,y,z,w,h,d){
 const part=new T.Mesh(new T.BoxGeometry(w,h,d),material)
 part.position.set(x,y,z);door.add(part)
}
const timber=document.createElement('canvas')
timber.width=144;timber.height=1024
const wood=timber.getContext('2d')
wood.fillStyle='#a76b40';wood.fillRect(0,0,144,1024)
for(let j=0;j<170;j++){
 wood.beginPath()
 for(let y=0;y<=1024;y+=9)wood.lineTo(j*.93+2*Math.cos(y*.033+j)+2.2*Math.sin(y*.017),y)
 wood.strokeStyle=j%5?'#44182e29':'#f3bb7245';wood.lineWidth=.45+.47*(j%4);wood.stroke()
}
const grain=new T.CanvasTexture(timber);grain.colorSpace=T.SRGBColorSpace
for(let j=0;j<7;j++){
 const surface=new T.MeshStandardMaterial({map:grain,color:[0xc39b87,0xc4a99c,0xae937f][j%3]})
 beam(surface,(j-3)*.129,.76,.025,.127,1.52,.05)
}
const band=new T.MeshStandardMaterial({color:0x382e37,roughness:.6,metalness:.22})
for(const y of [.156,1.291]){
 beam(band,0,y,-.012,.904,.065,.024)
 for(let j=-3;j<=3;j++){
  const bolt=new T.Mesh(new T.SphereGeometry(.014,8,6),band)
  bolt.position.set(.129*j,y,-.022);door.add(bolt)
 }
}
const duration=()=>state.pose==='door'?9.56:8
const notes={
 road:'Avanza descalzo por el barro. Reconoce las aspas rojas entre los árboles.',
 care:'Elna le ha vendado los pies. Tom y Eren se asoman a la cama.',
 boots:'Lleva la camisa remendada por Elna y las botas prestadas de Tom.'
}
let state={stage:'road',pose:'idle',face:'worried',time:0,azimuth:.28,pitch:.078,zoom:1,orbit:false,play:!matchMedia('(prefers-reduced-motion: reduce)').matches}
let prev=performance.now(),dirty=true
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const k=Math.min(2,devicePixelRatio,2048/Math.max(w,h))
 renderer.setPixelRatio(k);renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 back.width=canvas.width;back.height=canvas.height
 landscape(back.width,back.height);dirty=true
}
function render(){
 const {time:t,pose,stage,face:emotion,azimuth:y,pitch,zoom}=state
 const moving=pose==='run'||pose==='walk'
 const focus=.581+Math.min(1,(zoom-1)/1.08)*.309
 const radius=2.41*Math.max(1,.81/camera.aspect)/zoom
 const distance=radius*Math.cos(pitch)
 camera.position.set(distance*Math.sin(y),focus+radius*Math.sin(pitch),distance*Math.cos(y))
 camera.lookAt(0,focus,0)
 key.position.set(3*Math.sin(y+.87),3,3*Math.cos(y+.87))
 rim.position.set(-3*Math.sin(y+.65),2,-3*Math.cos(y+.65))
 const knocking=pose==='door'
 actor.root.position.z=0
 door.visible=knocking&&camera.position.z<door.position.z
 if(knocking){
  const movement=modules.door.atDoor(actor,t-2,stage,emotion)
  actor.root.position.z=movement.offset
  shadows[0].mesh.position.z=movement.offset
 }else{
  shadows[0].mesh.position.z=0
  actor.update(t,{clock:t,stage,pose,emotion,
  headYaw:.086*Math.sin(t*1.5),headPitch:-.033+.032*Math.sin(t*1.9),
  gazeX:.23*Math.sin(1.5*t+.21),gazeY:emotion==='shy'?-.49:.18,
  weight:moving?0:.012*Math.sin(1.4*t)})
 }
 actor.root.updateMatrixWorld(true)
 for(const {mesh,d} of shadows){
  if(!d)continue
  d.foot.localToWorld(mesh.position.set(0,-.09,.044))
  mesh.material.opacity=.68*(1-T.MathUtils.smoothstep(mesh.position.y,.01,.13))
  mesh.position.y=.001
 }
 renderer.render(scene,camera)
 by('time').value=t;by('elapsed').textContent=t.toFixed(1).replace('.',',')+' / '+duration().toString().replace('.',',')+' s'
 by('notice').hidden=true;dirty=false
}
function tick(now){
 const dt=Math.min(.12,(now-prev)/1000);prev=now
 if(state.play)state.time=(state.time+dt)%duration()
 if(state.orbit)state.azimuth+=dt*.53
 if(state.play||state.orbit||dirty)render()
 requestAnimationFrame(tick)
}
function pressed(id,v){by(id).setAttribute('aria-pressed',String(v))}
function update(changes){
 Object.assign(state,changes)
 for(const button of document.querySelectorAll('[data-stage]'))
  button.setAttribute('aria-pressed',String(state.stage===button.dataset.stage))
 by('note').textContent=notes[state.stage]
 by('time').max=duration()
 by('pose').value=state.pose;by('face').value=state.face
 pressed('orbit',state.orbit);pressed('portrait',state.zoom>1.46)
 const name=state.play?'Pausar':'Reproducir'
 by('play').title=name+' · Espacio';by('play').setAttribute('aria-label',name)
 by('play').querySelector('path').setAttribute('d',state.play?'M8 5V19M16 5V19':'M7 5L18 12L7 19Z')
 dirty=true
}
for(const button of document.querySelectorAll('[data-stage]')){
 button.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24"><path d="M4 12L9 17L20 6"/></svg>')
 button.onclick=()=>update({stage:button.dataset.stage})
}
by('pose').onchange=e=>{
 const pose=e.target.value
 update(pose==='door'?{pose,stage:'boots',face:'worried',time:state.play?0:2.86,azimuth:-1.98,zoom:1,orbit:false}:{pose,time:1.2})
}
by('face').onchange=e=>update({face:e.target.value})
by('play').onclick=()=>update({play:!state.play})
by('time').oninput=e=>update({time:+e.target.value,play:false})
by('reset').onclick=()=>update({azimuth:.28,pitch:.078,zoom:1,orbit:false})
by('portrait').onclick=()=>update({zoom:state.zoom>1.46?1:2.17})
by('orbit').onclick=()=>update({orbit:!state.orbit})
by('clean').onclick=()=>document.body.classList.add('clean')
canvas.ondblclick=()=>document.body.classList.toggle('clean')
by('save').onclick=()=>{
 const link=document.createElement('a')
 shadows.forEach(s=>s.mesh.visible=false);render()
 door.visible=false;renderer.render(scene,camera)
 link.href=canvas.toDataURL('image/png')
 link.download='Ivo_'+state.stage+'_'+state.pose+'.png'
 shadows.forEach(s=>s.mesh.visible=true);render()
 link.click()
}
const clamp=T.MathUtils.clamp
let last=null
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY];update({orbit:false})
}
canvas.onpointermove=e=>{
 if(!last)return
 state.azimuth-=(e.clientX-last[0])*.012
 state.pitch=clamp(state.pitch+(e.clientY-last[1])*.007,-.42,.56)
 last=[e.clientX,e.clientY];dirty=true
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>last=null
canvas.onwheel=e=>{
 e.preventDefault()
 update({zoom:clamp(state.zoom*Math.exp(-e.deltaY*.0015),.88,2.65)})
}
window.onkeydown=e=>{
 if(e.key==='Escape')document.body.classList.remove('clean')
 if(e.target.matches('input,select,button'))return
 if(e.code==='Space'){by('play').click();e.preventDefault()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')update({orbit:false,azimuth:state.azimuth+(e.key==='ArrowRight'?1:-1)*Math.PI/12})
}
window.Neral={actor,door,scene,camera,renderer,state,T,show(p){update(p);render()}}
new ResizeObserver(resize).observe(canvas)
resize();update({});render();requestAnimationFrame(tick)
