// Valdoria · Arquitectura y objetos de la plaza y el palacio. Metros, Y hacia arriba.
import * as T from 'three'

const pi=Math.PI, tau=2*pi, ivory=0xffdfa2, gold=0xe99c37, bronze=0x98572d, ink=0x3e2743,
  timber=0x613736, cedar=0x985139, blue=0x334880, lightBlue=0x4777ac, plum=0x66366b,
  scarlet=0xcf3b4b, night=0x31274b, marble=0x968c9d, chalk=0xdcc5b3;
const sides=[-1,1], C=t=>new T.Color(t), tint=(c,k)=>C(c).multiplyScalar(k);
const vector=(x,y,z)=>new T.Vector3(x,y,z), up=vector(0,1,0);
function gradientTexture(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'), g=ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [k,a] of [[0,1],[.23,.64],[.55,.2],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  return new T.CanvasTexture(canvas);
}
// Lotes por topología. Cada constructor de objetos trabaja en su espacio local.
function atelier(group,blocks){
  let seed=85323, frame=new T.Matrix4();
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const pools=new Map(), glowMap=gradientTexture(), geo=new Map();
  const mats={
    lit:new T.MeshLambertMaterial(),
    bright:new T.MeshBasicMaterial(),
    penumbra:new T.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,opacity:.59}),
    aura:new T.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,opacity:.82,blending:T.AdditiveBlending,side:T.DoubleSide}),
    glass:new T.MeshBasicMaterial({transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  };
  const batches={lit:[[],[]],bright:[[],[]],glass:[[],[]]};
  function at(x,y,z,angle,fn,scale=1){
    const last=frame;
    frame=last.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z)).scale(vector(scale,scale,scale));
    fn();frame=last;
  }
  function instance(name,make,c,x,y,z,w,h,d,rot,mat='lit'){
    if(!geo.has(name))geo.set(name,make());

    const q=rot?.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]),'YXZ'));
    const m=new T.Matrix4().compose(vector(x,y,z),q,vector(w,h,d)).premultiply(frame);
    // Zonas independientes para descartar barrios completos fuera del encuadre.
    const cell=mat==='lit'?Math.floor(m.elements[12]/22)+','+Math.floor(m.elements[14]/22):''
    const key=name+mat+cell
    if(!pools.has(key))pools.set(key,{mesh:geo.get(name),mat,items:[]})
    pools.get(key).items.push([m,C(c)]);
  }
  function box(x,y,z,w,h,d,c,rot,mat){instance('b',()=>new T.BoxGeometry(),c,x,y,z,w,h,d,rot,mat)}
  function ball(x,y,z,w,h,d,c,rot,mat){instance('o',()=>new T.IcosahedronGeometry(1,0),c,x,y,z,w,h,d,rot,mat)}
  function cyl(x,y,z,r,h,c,n=12,taper=1,rot,mat){
    instance('c'+n+':'+taper,()=>new T.CylinderGeometry(taper,1,1,n),c,x,y,z,r,h,r,rot,mat);
  }
  function rod(a,b,r,c,n=6,mat='lit'){
    let v=vector(...b).sub(vector(...a)), h=v.length();
    let m=a.map((v,i)=>(v+b[i])*.5), q=new T.Quaternion().setFromUnitVectors(up,v.normalize());
    if(!n)box(...m,r,h,r,c,q,mat);
    else cyl(...m,r,h,c,n,1,q,mat);
  }
  function face(points,c,mat='lit'){
    const [pos,col]=batches[mat];
    let verts=points.map(p=>vector(...p).applyMatrix4(frame)), rgb=C(c);
    for(let i=2;i<verts.length;i++)for(let v of [verts[0],verts[i-1],verts[i]]){pos.push(v.x,v.y,v.z);col.push(rgb.r,rgb.g,rgb.b)}
  }
  function glow(x,y,z,size,c,rx=0,ry=0){
    instance('p',()=>new T.PlaneGeometry(),c,x,y,z,size,size,1,[rx,ry,0],'aura');
  }
  function shade(x,y,z,w,d){
    instance('p',()=>new T.PlaneGeometry(),0x241638,x,y,z,w,d,1,[-pi/2,0,0],'penumbra');
  }
  function obstacle(x,z,w,d){
    let a=vector(x-w/2,0,z-d/2).applyMatrix4(frame),b=vector(x+w/2,0,z+d/2).applyMatrix4(frame);
    blocks.push([Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z)]);
  }
  function arch(x,y,z,r,w,d,c,n=13){
    const a=pi/n;
    for(let i=0;i<n;i++){
      let u=(i+.5)*a;
      box(x+r*Math.cos(u),y+r*Math.sin(u),z,2*(r+w*.43)*Math.tan(a*.5),w,d,tint(c,.89+.2*rand()),[0,0,u-pi/2]);
    }
  }
  function finish(){
    for(const {mesh,items,mat} of pools.values()){
      const m=new T.InstancedMesh(mesh,mats[mat],items.length);
      items.forEach(([transform,rgb],i)=>{m.setMatrixAt(i,transform);m.setColorAt(i,rgb)});
      m.castShadow=m.receiveShadow=mat==='lit';
      m.computeBoundingSphere();group.add(m);
    }
    for(const [mat,[pos,col]] of Object.entries(batches))if(pos.length){
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
      const m=mats[mat].clone();m.vertexColors=true;m.side=T.DoubleSide;
      const mesh=new T.Mesh(g,m);mesh.castShadow=mesh.receiveShadow=mat==='lit';group.add(mesh);
    }
  }
  return {at,box,ball,cyl,rod,face,shade,glow,arch,obstacle,finish,rand,pick,instance};
}

// Centro y pilas del séptimo campanario. Las colisiones siguen los cuatro apoyos del soportal.
export const bellSite={x:-8.67,z:-33.75,px:5.97,pz:4.96,foot:1.76}
export function city(group,blocks){
  const {at,box,ball,cyl,rod,face,shade,glow,arch,obstacle,finish,rand,pick,instance}=atelier(group,blocks);
  function pavers(){
    let points=[],indices=[];
    for(let i=0;i<8;i++){
      let a=pi*(2*i+1)/8;
      const x=Math.sign(Math.cos(a))*(Math.abs(Math.cos(a))>.6?.5:.32),z=Math.sign(Math.sin(a))*(Math.abs(Math.sin(a))>.6?.5:.345);
      points.push(x,0,z,x*.944,1,z*.929);
      let k=i*2,l=(k+2)%16;indices.push(k,k+1,l+1,l+1,l,k);
      if(i>0&&i<7)indices.push(1,l+1,k+1);
    }
    const g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();return g;
  }
  box(0,-.15,-27,100,.25,32,0x746275);
  // La trama de la calzada se prolonga por las dos calles transversales.
  for(let j=0;j<22;j++)for(let i=-60;i<=60;i++){
    const x=i*.8+(j%2)*.4,z=-11.26-j*.5;
    let edge=Math.abs(x)>10||z< -32;
    let c=pick(edge?[0xab8882,0xac8684,0xca9e85]:[0xb69fa0,0xcfb6a4,0xb09891,0xb8a2a2,0xc6aca2]);
    instance('paver',pavers,c,x,-.025,z,.78,.021+.004*rand(),.49,[0,rand()*.06-.03,0]);
  }
  const flags=[scarlet,0xf6a433,0x2396a2,0x824caa,blue];
  function pennant(x,y,z,col){
    face([[x,y,z],[x+1.3,y+.12,z],[x+.86,y-.26,z],[x+1.05,y-.55,z],[x,y-.48,z]],col);
    rod([x,y-.78,z],[x,y+.14,z],.034,bronze);
    ball(x,y+.14,z,.09,.12,.09,ivory);
  }
  function spire(x,y,z,r,h,cap,stone,flag=false){
    const n=10;
    cyl(x,y+h/2,z,r,h,stone,n);
    for(let d of [.06,.68,.89,.98])cyl(x,y+h*d,z,r*(d>.85?1.13:1.035),.12*r,marble,n);
    cyl(x,y+h-.24*r,z,r,.39*r,chalk,n,1.15);
    for(let i=0;i<8;i++){
      let a=i*pi*.25;
      box(x+Math.sin(a)*r,y+.78*h,z+Math.cos(a)*r,r*.24,h*.13,r*.07,ink,[0,a,0]);
    }
    const base=y+h;
    if(flag)for(let s of sides){
      const q=s*r*.56,y=base-h*.414;
      box(x+q,y,z+r*.835,.325*r,.253*h,.081,scarlet);
      box(x+q,y+.124*h,z+r*.883,.461*r,.047,.081,gold);
      box(x+q,y,z+r*.891,.148*r,.148*r,.074,gold,[0,0,pi/4]);
      face([[x+q-.161*r,y-.124*h,z+r*.876],[x+q+.161*r,y-.124*h,z+r*.876],[x+q,y-.164*h,z+r*.891]],scarlet);
    }
    cyl(x,base+r*.22,z,r*1.35,r*.47,cap,n,.66);
    cyl(x,base+r*1.58,z,r*.90,r*2.35,tint(cap,1.18),n,0);
    for(let f of [.58,1.38,2.28])cyl(x,base+f*r,z,(2.8-f)*.40*r,r*.065,f===2.28?gold:cap,n);
    ball(x,base+2.73*r,z,r*.105,r*.18,r*.105,gold);
    if(flag)pennant(x,base+2.73*r+.74,z,scarlet);
  }
  function gable(w,h,rise,d,c,roof,rafters=false){
    const p=w/2,t=h+rise;
    box(0,h/2,-d/2,w,h,d,c);
    for(const z of [0,-d])face([[-p,h,z],[p,h,z],[0,t,z]],c);
    const a=Math.atan2(rise,p);
    for(const s of sides){
      box(s*p*.5,h+rise*.5,-d*.5,Math.hypot(rise,p)+.71,.25,d+.74,roof,[0,0,-s*a]);
      rod([0,t+.07,.4],[s*(p+.28),h-.14,.4],.17,timber,0);
      if(rafters){
        for(let j=0;j<7;j++)box(s*p*j/7,h+rise*(1-j/7)+.12,-d*.5,.13,.14,d+.75,tint(roof,1.23),[0,0,-s*a]);
      }
    }
    box(0,t+.14,-d/2,.28,.26,d+.95,tint(roof,.64));
  }
  function doorway(x,y,z,r,h,glass=false){
    const c=glass?0x316492:0x743941;
    box(x,y+h/2,z,r*2,h,.14,c);
    cyl(x,y+h,z,r,.16,c,12,1,[pi/2,0,0]);
    arch(x,y+h,z+.06,r,.15,.23,glass?cedar:marble,9);
    for(let s of sides)box(x+s*r,y+h*.5,z+.075,.16,h,.21,glass?timber:marble);
    box(x,y+h*.5+r*.45,z+.10,.06,h+r,.06,timber);
    for(let f of [.28,.82])box(x,y+h*f,z+.13,r*1.88,.09,.04,glass?ivory:ink);
    if(!glass)ball(x+.24,y+h*.58,z+.16,.09,.09,.09,gold);
  }
  function flowers(x,y,z,w){
    box(x,y,z,w,.25,.34,cedar);box(x,y+.13,z,w+.1,.065,.39,timber);
    const c=pick([0xff6080,0xffbf34,0xfde7b3,0xc771d2]);
    for(let i=0;i<6;i++){
      let X=x+w*(i-2.5)/6;
      ball(X,y+.16,z,.21,.13+.16*rand(),.18,0x418151);
      ball(X,y+.34+.11*rand(),z+.11,.09,.1,.1,c);
    }
  }
  function facade(len,h){
    for(let i=0,n=Math.floor(len/.6);i<n;i++)for(let k=0;k<2;k++)
      box(-len/2+.3+i*.6+(k%2)*.15,.2+k*.36,.08,.55,.32,.14,pick([0x968c9d,0x80758e,0xab9a99]));
    for(const x of [-len*.24,len*.24])for(const y of [1.8,h-1.5]){
      box(x,y,.06,1,1.2,.08,timber);box(x,y,.11,.78,.98,.04,0x316492);
      box(x,y,.14,.06,.98,.03,ivory);box(x,y-.66,.16,1.2,.12,.3,cedar);
    }
    box(0,h*.52,.1,len,.18,.16,timber);
    box(len*.24,h-2.2,.42,1.7,.12,.8,cedar);box(len*.24,h-1.65,.8,1.7,.08,.08,timber);
    for(let k=-2;k<=2;k++)box(len*.24+k*.4,h-1.92,.8,.07,.52,.07,timber);
    flowers(-len*.24,1.07,.3,1);
  }
  function shop(w,h){
    for(const s of sides)at(s*w/2,0,-2.4,s*pi/2,()=>facade(4.6,h));
    at(0,0,-4.8,pi,()=>facade(w,h));
    const t=h+1.85, c=pick([0xdfb182,0xe5c18d,0xdf8e6d,0xeed5a4]),roof=pick([0xa44043,0xbc5540,0x33577b,0x695289]);
    gable(w,h,1.85,4.8,c,roof,true);
    box(0,1.42,.02,w,2.84,.1,0xa5817e);
    for(let f of [-.48,-.23,.23,.48]){
      box(w*f,h*.5,.1,.18,h,.23,timber);
      if(Math.abs(f)>.4){
        rod([w*f,3.19,.15],[w*f*.48,4.12,.15],.15,timber,0);
        rod([w*f,5.24,.15],[w*f*.48,h-.09,.15],.15,timber,0);
      }
    }
    for(let y of [.26,2.82,3.11,h])box(0,y,.12,w+.12,.18,.36,timber);
    box(0,h+.87,.1,.22,1.88,.2,timber);
    doorway(0,.04,.15,.78,1.74);
    for(let s of sides){
      doorway(s*w*.32,.88,.1,.53,.85,true);
      doorway(s*w*.19,h-2.15,.18,.59,1.09,true);
      box(s*w*.19,h-2.18,.3,1.62,.13,.44,timber);
      if(rand()<.74)flowers(s*w*.19,h-2.05,.54,1.49);
      box(s*w*.19,h-1.17,.075,Math.min(1.9,w*.37),1.77,.12,cedar);
    }
    box(w*.31,h+.83,-2.15,.72,2.6,.78,0x945452);
    box(w*.31,h+2.14,-2.15,.9,.26,.96,timber);
    // Extremos de viga, escuadras y contraventanas con celosías.
    for(let i=-4;i<=4;i++)box(.11*w*i,2.96,.36,.143,.216,.41,timber);
    for(let s of sides){
      const x=s*w*.19;
      for(let j=0;j<5;j++)box(x+s*.853,h-1.62+.235*j,.22,.29,.198,.089,0x804133);
      rod([x+s*.729,h-1.73,.311],[x+s*.978,h-.568,.311],.038,0xf5ba69,0);
      for(let v of [-1,1])cyl(x+v*.431,h-1.248,.355,.034,1.07,ivory,5);
      box(s*(w*.5-.12),1.39,.227,.112,2.74,.291,cedar);
      for(let i=0;i<4;i++)box(s*w*.49,.431+i*.571,.314,.268,.127,.142,timber);
    }
    cyl(0,h+.687,.25,.413,.156,timber,8,1,[pi/2,0,0]);
    cyl(0,h+.687,.348,.312,.064,0x408698,8,1,[pi/2,0,0]);
    for(let i=0;i<2;i++)box(0,h+.687,.383,.051,.68,.052,ivory,[0,0,i*pi/2]);
    shade(0,.006,0,w*2,3.9);
  }
  function tree(x,z,r){
    shade(x,.009,z,4.3*r,3.2*r);obstacle(x,z,1,1);
    cyl(x,1.6*r,z,.22*r,3.2*r,timber,8,.66);
    for(let i=0;i<10;i++){
      let a=2.4*i,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
      let p=[x+dx,2.78*r+i*r*.17,z+dz];
      if(i<5)rod([x,1.38*r,z],p,.11*r,cedar);
      ball(...p,1.08*r,1.12*r,1.07*r,pick([0x34724e,0x51994c,0x7aa549,0x86ac44]),[a,0,i]);
    }
    ball(x,4.3*r,z,1.34*r,1.35*r,1.32*r,0xb3c756);
    cyl(x,.098,z,.66,.239,0x896c6b,8);
    for(let i=0;i<12;i++){
      const a=i*pi/6,dx=Math.sin(a),dz=Math.cos(a);
      ball(x+.466*dx,.255,z+.466*dz,.24,.15,.246,0x4b923e);
      ball(x+.466*dx,.374,z+.466*dz,.086,.096,.073,i%2?0xf88a88:0xfae482);
      ball(x+1.61*dx*r,(3.2+.519*Math.sin(i*3.39))*r,z+1.61*dz*r,.145,.186,.139,i%2?0xff533d:0xf6b225);
    }
  }
  function stall(color,curios=false,solar=false){
    const lift=solar?.57:0
    for(let s of sides){
      for(let z of [-.72,.75]){
        cyl(s*1.53,1.26+lift/2,z,.075,2.57+lift,timber,6);
        cyl(s*1.53,2.27+lift,z,.103,.18,gold,6);
      }
      rod([s*1.53,2.25+lift,.77],[s*1.53,3.13+lift,-.25],.085,timber);
      rod([s*1.53,2.25+lift,-.76],[s*1.53,3.13+lift,-.25],.085,timber);
    }
    box(0,.48,0,3.06,.94,1.4,cedar);
    for(let i=0;i<10;i++)box((i-4.5)*.304,.49,.706,.275,.91,.067,tint(cedar,1+.32*rand()));
    for(let y of [.14,.85])box(0,y,.75,3.14,.12,.11,timber);
    for(let i=0;i<9;i++){
      let x=(i-4)*.41,c=i%2?ivory:color;
      box(x,2.79+lift,.43,.411,.06,1.55,c,[.49,0,0]);
      box(x,2.79+lift,-.77,.411,.06,1.06,c,[-.77,0,0]);
      box(x,2.34+lift,1.106,.41,.23,.05,c);
      cyl(x,2.257+lift,1.106,.205,.05,c,10,1,[pi/2,0,0]);
    }
    if(curios){
      // Mostrador despejado y repisa trasera para pociones y animales del tendero gruñón.
      box(0,.965,0,3.14,.05,1.46,timber);
      box(0,1.54,-.58,2.92,.07,.32,cedar);
      for(let s of sides)box(s*1.36,1.24,-.58,.08,.56,.28,timber);
      box(0,.763,.827,1.18,.26,.04,timber);
      box(0,.766,.858,1.02,.19,.024,ivory);
    }else{
      for(let t=-1;t<=1;t++){
        const c=pick([0xc72c48,0xffa313,0x8ec852,0x9040bf,0x18cbcf]);let x=t*.93;
        for(let s of sides){
          box(x+s*.44,1.05,.12,.07,.19,1,0xd99752);
          box(x,1.05,.12+s*.47,.91,.2,.07,0xe49950);
        }
        for(let i=0;i<16;i++){
          let f=i%4-1.5,g=(i>>2)-1.5;
          ball(x+f*.196,1.15+.23/(f*f+g*g+1),.12+g*.21,.123,.134,.123,tint(c,.85+rand()*.42));
        }
      }
      // Letreros, balanza y parte trasera de la frutería.
      for(let i=0;i<3;i++){
        const x=(i-1)*.925;
        box(x,.763,.827,.46,.236,.04,timber);
        box(x,.766,.858,.335,.183,.024,ivory);
        for(let j=0;j<=i;j++)ball(x+.083*(j-.5*i),.769,.887,.038,.057,.029,bronze);
      }
    }
    box(0,2.18,-.742,3.14,.139,.151,timber);
    for(let s of sides)rod([1.54*s,1.89,.74],[1.143*s,2.489,.74],.078,timber,0);
    for(let i=0;i<7;i++)box((i-3)*.391,.481,-.728,.037,.826,.073,timber);
    if(!curios)for(let j=0;j<4;j++){
      cyl(-1+j*.33,1.737,-.697,.012,.756,ivory,5);
      for(let k=-1;k<=1;k++)ball(-1+j*.33+k*.061,1.34+.076*k,-.697,.11,.104,.144,j%2?0xf7bc28:0xb63b54);
    }
    shade(0,.007,0,6.3,3.86);
  }
  function lantern(x,z){
    obstacle(x,z,.42,.42);
    cyl(x,.25,z,.25,.5,marble,8,.66);cyl(x,1.48,z,.074,2.58,ink,8);
    for(let d of [2.57,2.66,3.15])cyl(x,d,z,.207,.065,bronze,8);
    ball(x,2.91,z,.19,.34,.19,0x8bffff,null,'bright');
    cyl(x,3.31,z,.32,.36,ink,8,0);
    ball(x,3.54,z,.061,.111,.061,gold);
    for(let s of sides)box(x+s*.158,2.91,z,.037,.53,.071,ink);
    glow(x,2.91,z+.19,1.37,0x4fecff);
    glow(x,2.91,z,1.37,0x4fecff,0,pi/2);
  }
  // Cordillera gigante y lejana: no le afecta la niebla y no se puede alcanzar.
  const rock=new T.MeshBasicMaterial({color:0x7896bd,fog:false}),snow=new T.MeshBasicMaterial({color:0xeef4ff,fog:false});
  for(let i=0;i<28;i++){
    const a=tau*i/28,d=480+40*rand(),h=110+100*rand(),r=70+30*rand(),x=d*Math.sin(a),z=d*Math.cos(a);
    for(const [mat,k,y] of [[rock,1,h/2-3],[snow,.3,h*.85-2.7]]){
      const m=new T.Mesh(new T.ConeGeometry(r*k+(mat===snow?.7:0),h*k,7),mat);m.position.set(x,y,z);group.add(m);
    }
  }
  box(0,-.35,0,1100,.3,1100,0x6f8a5a);
  // Calle del mercado. Huecos: plazuela de juglares (-X) y camino al castillo (+X).
  for(const s of sides){
    // La primera casa la aporta el callejón. Dejar 0,84 m a cada lado
    // de las fachadas para los balcones, más separación entre parcelas.
    for(const x of [12.4,19.8,27.2,34.6,42])at(s*x,0,-10,pi,()=>shop(5.12,5.8+rand()));
    const north=s<0?[-20.3,-43.5]:[2.77,10.13,25.9,33.31,40.72]
    for(const x of north)at(x,0,x>0&&x<12?-21.96:-20.6,0,()=>shop(5.12,5.8+rand()));
    for(const x of [5.6,12.4]){
      const curios=s<0&&x===5.6,solar=s<0&&x===12.4
      const col=curios?0x5c376d:solar||x===5.6?scarlet:0x3287a9;
      at(s*x,0,-12.3,pi,()=>{stall(col,curios,solar);obstacle(0,0,3.3,1.7)});
    }
    lantern(s*3.53,-12);
  }
  // Los tres toldos se agrupan a la derecha del pasaje. La fachada
  // se retranquea para que ni los aleros ni las jardineras entren en ellos.
  for(const [x,color] of [[2.32,0x994394],[6.67,0x994394],[11.02,0xc95335]])
    at(x,0,-19.62,0,()=>{stall(color);obstacle(0,0,3.3,1.7)});
  for(const x of [-16.8,.08,8.84])lantern(x,-19.72);
  const floor=(x,z,w,d,c=0xab9a99)=>box(x,-.16,z,w,.24,d,c);
  // Plazuela de los juglares, apartada del paso de los carruajes.
  floor(-31.5,-27.5,23.8,16.5);
  box(-31.5,.2,-31.5,10,.4,3,cedar);obstacle(-31.5,-31.5,10,3);
  for(const x of [-36,-35.17,-27.08]){cyl(x,.7,-32.52,.35,.6,scarlet,12);cyl(x,1.03,-32.52,.37,.06,ivory,12)}
  // El telón y el lavabo conservan el espacio trasero. Las esquinas
  // dejan paso entre los balcones laterales y la última fila de casas.
  for(const x of [-39.8,-32.9,-26])at(x,0,-35.4,0,()=>shop(4.96,6));
  for(const [x,a] of [[-44.42,pi/2],[-21.72,-pi/2]])
    for(const z of [-30.33,-38.03])at(x,0,z,a,()=>shop(5.31,6));
  for(const x of [-39,-24])for(const z of [-23,-30])lantern(x===-24&&z===-30?-23.15:x,z);
  // Barrio de tabernas: letreros y barriles pegados a las fachadas.
  for(const x of [28.9,40.1]){
    box(x,3.3,-20.25,1.5,1,.15,timber);box(x,3.25,-20.14,.45,.6,.08,gold);
    for(const dx of [1.3,2.2])cyl(x+dx,.45,-20.1,.42,.9,cedar,10);
    obstacle(x+1.75,-20.1,1.8,.9);
  }
  // Camino largo al castillo, lejos para que su magia no detecte al demonio.
  floor(17.5,-82,11,124);
  for(let z=-32;z>-135;z-=14)for(const x of [12.3,22.7]){lantern(x,z);if(z<-50)tree(x+(x<17?-4:4),z-7,1.2)}
  at(17.5,0,-160,0,()=>{
    box(0,9,0,44,18,14,chalk);
    for(let x=-21;x<=21;x+=3.5)box(x,18.8,7,1.8,1.8,1.4,marble);
    for(const s of sides){spire(s*23,0,7,4.5,28,blue,chalk,true);spire(s*10,12,0,3,22,0x415795,chalk,true)}
  });
  at(17.5,0,-158,0,()=>{
    box(0,4,0,12,9,9,chalk);
    for(let i=-6;i<=6;i++)box(i,8.7,4.5,.65,.8,.82,marble);
    for(let s of sides){
      spire(s*5.6,0,5.5,1.72,11.6,0x405392,chalk,true);
      spire(s*4,4,-1,1.32,11.3,0x415795,chalk);
      spire(s*2.35,5,2.2,1.08,s===1?10.5:12,0x3568a1,chalk,true);
    }
    spire(0,6,0,2.1,12,0x43488e,0xe4cbb1,true);
    for(let s of sides){
      box(s*1.58,7.11,4.58,1.07,3.23,.08,scarlet);
      box(s*1.58,7.11,4.67,.46,.46,.078,gold,[0,0,pi/4]);
      for(let i=0;i<4;i++)box(s*(2.59+.594*i),6.07,4.488,.291,1.51,.106,ink);
    }
    doorway(0,.22,4.61,1.223,3.33);
    for(let y of [4.61,8.39])box(0,y,4.59,11.66,.22,.44,marble);
  },1.8);
  // Calle del mesón (otro extremo del callejón) hacia la plaza.
  floor(9,21,44,6.2);floor(44,25,30,32,0xbcaaa4);
  for(const x of [14.5,20.3,26.1])at(x,0,24.2,pi,()=>shop(5.6,6));
  for(const x of [12,17.8,23.6])at(x,0,17.6,0,()=>shop(5.6,5.6));
  // Plaza de los campanarios con su fuente.
  for(const x of [34,40,46,52]){at(x,0,9.6,0,()=>shop(5.8,6));at(x,0,40.6,pi,()=>shop(5.8,6))}
  for(const z of [15,21,27,33])at(58.8,0,z,-pi/2,()=>shop(5.8,6));
  obstacle(44,25,7,7);
  for(const [y,r,h,c] of [[.25,3.4,.5,marble],[.52,3,.08,0x29c9d3],[1.4,.5,1.8,chalk],[2.4,1.4,.25,marble],[3.2,.25,1.4,gold]])cyl(44,y,25,r,h,c,24);
  for(const s of sides){tree(44+s*9,17,1.1);tree(44+s*9,33,1.1);spire(44+s*13,0,39,1.6,13,blue,chalk,true)}
  // Segunda plaza: la original, con la Fuente del Custodio y la basílica de las campanas.
  floor(-27,25,34,32,0xb69fa0);
  at(-44,0,25,pi/2,()=>{
    gable(6,7.4,3.45,7,0xd5b9a7,0x484785);
    doorway(0,.05,.12,1.25,2.41);
    for(let s of sides)spire(s*2.8,0,.08,1.1,s<0?11:10,blue,chalk,true);
    for(const [r,z,c] of [[1.62,.12,marble],[1.4,.26,0x3e768f],[.52,.35,gold]])
      cyl(0,6,z,r,.12,c,12,1,[pi/2,0,0]);
    for(let i=0;i<12;i++)rod([0,6,.35],[1.4*Math.sin(i*pi/6),6+1.4*Math.cos(i*pi/6),.35],.048,ivory);
  });
  // Fuente del Custodio
  at(-28,0,25,0,()=>{
    obstacle(0,0,6.23,6.23);shade(0,.008,0,7,7);
    for(let [y,r,h,c] of [[.083,3.18,.16,marble],[.22,2.86,.14,chalk],[.32,2.19,.19,marble],[.47,2,.29,0x675278],[.62,2.12,.13,ivory],[.699,1.9,.07,0x29c9d3],[.9,.48,.4,marble],[1.09,.62,.17,ivory],[1.38,.42,.58,marble],[1.69,1.09,.21,chalk],[1.81,1.16,.09,gold],[1.87,1.04,.058,0x7cf9fb],[2.06,.44,.43,marble],[2.31,.61,.12,ivory]])
      cyl(0,y,0,r,h,c,24,1,null,c===0x7cf9fb?'bright':'lit');
    for(let i=0;i<12;i++)at(0,0,0,i*pi/6,()=>{
      let last=[0,1.88,1.02];
      for(let j=1;j<=6;j++){
        let t=j/6, p=[0,1.88-1.17*t*t,1.02+.62*t];
        rod(last,p,.037,0xb7fbff,5,'bright');last=p;
      }
      ball(0,.72,1.65,.14,.05,.17,0xc5ffff,null,'bright');
      box(0,.004,3.43,.19,.012,.19,0xe7b161,[0,.78,0]);
    });
    const patina=0x398385;
    cyl(0,2.87,0,.38,1.05,patina,8,.66);
    ball(0,3.7,0,.30,.36,.3,0x569fa0);cyl(0,3.53,0,.347,.15,gold);
    for(let s of sides){
      rod([0,3.35,0],[s*.54,3.02,.14],.131,patina);
      rod([s*.54,3.02,.14],[0,3.23,.41],.119,patina);
      for(let i=0;i<4;i++)ball(s*(.4+i*.14),3.39+i*.115,-.25,.21,.64,.108,0x70a8a1,[0,0,-s*(.54+i*.12)]);
    }
    box(0,3.28,.47,.95,.1,.1,gold);box(0,2.83,.465,.133,1.14,.092,ivory);
  });
  for(const x of [-37,-31,-25,-19]){at(x,0,9.6,0,()=>shop(5.8,6));at(x,0,40.6,pi,()=>shop(5.8,6))}
  for(const z of [13.6,28,34,39]){at(-10.6,0,z,-pi/2,()=>shop(5.4,6));at(28.6,0,z,pi/2,()=>shop(5.4,6))}
  for(const x of [-36,-20])for(const z of [16,34]){tree(x,z,1.1);lantern(x+2,z);flowers(x,.14,z+2,1.8)}
  for(const [x,z,c] of [[-33,13,scarlet],[-23,13,0x3287a9],[-33,37,0x994394],[-23,37,0xc95335]])at(x,0,z,z>25?pi:0,()=>{stall(c);obstacle(0,0,3.3,1.7)});
  // Camino al castillo: casas al inicio, muretes, estandartes y arboleda.
  for(const [x,a] of [[10.8,pi/2],[24.2,-pi/2]])for(let z=-31.7;z>-60;z-=7.69)at(x,0,z,a,()=>shop(5.6,5.4+rand()));
  for(const x of [11.6,23.4]){
    box(x,.5,-106,.7,1,90,marble);
    for(let z=-64;z>-148;z-=12){
      box(x,1.1,z,1.1,2.2,1.1,chalk);ball(x,2.5,z,.4,.4,.4,gold);
      box(x,5,z,.14,5.6,.14,timber);box(x+.7,6.6,z,1.3,2,.06,scarlet);box(x+.7,6.6,z+.05,.45,.45,.04,gold,[0,0,pi/4]);
    }
  }
  const used=[[-175,175,-21,-10],[-11,-6,-125,-19],[-3,3,-12,19],[-47,47,-20,-11],[-50,12,-43,-19],[11,24,-165,-19],[-12,31,18,24],[29,58,11,39],[-44,-11,11,39],[-12,49,-176,-140]];
  const free=(x,z,m)=>!used.some(([a,b,c,d])=>x>a-m&&x<b+m&&z>c-m&&z<d+m);
  // Salidas del pueblo por ambos lados: más casas, un portón abierto y el bosque.
  for(const s of sides){
    floor(s*111,-15.7,128,9.4,0x9a7b5c);
    for(let x=51.4;x<92;x+=7.7){at(s*x,0,-10.9,pi,()=>shop(5.8,5+2*rand()));at(s*x,0,-20.6,0,()=>shop(5.8,5+2*rand()))}
    for(const z of [-9.6,-22]){box(s*97,2.8,z,2.2,5.6,2.2,marble);cyl(s*97,6.4,z,1.6,1.8,blue,8,0)}
    box(s*97,5.6,-15.8,1.4,.8,10.4,timber);
    for(let x=100;x<172;x+=4.5)for(const z of [-8,-24]){tree(s*x,z+(rand()-.5)*2,.9+.5*rand())}
  }
  floor(bellSite.x,-30,22.5,21.7)
  const site=bellSite
  for(const x of sides)for(const z of sides)
    obstacle(site.x+site.px*x,site.z+site.pz*z,site.foot,site.foot)
  // La primera pareja de casas queda después de las dos pilas traseras.
  floor(-8.7,-72,4.6,104,0x9a7b5c);
  for(const [x,a] of [[-11.2,pi/2],[-6.2,-pi/2]])for(let z=-47.56;z>-60;z-=7.6)at(x,0,z,a,()=>shop(5.54,4.6+2*rand()));
  for(let z=-64;z>-122;z-=4)for(const x of [-13,-4.5])tree(x+(rand()-.5),z,.8+.5*rand());
  // Detalles en los rincones: tierra caída, piedras, tablones y matas.
  function debris(x,z){
    for(let i=0;i<4;i++)ball(x+rand()-.5,.12,z+rand()-.5,.4+.3*rand(),.18+.2*rand(),.4,pick([0x7a5c40,0x8d6e4c]));
    for(let i=0;i<5;i++)box(x+1.6*rand()-.8,.12,z+1.6*rand()-.8,.22,.18,.26,marble,[rand(),rand(),0]);
    box(x,.3,z,1.3,.08,.18,timber,[0,3*rand(),.3]);
  }
  function bush(x,z){
    for(let i=0;i<3;i++)ball(x+.35*i-.35,.3,z+.2*rand(),.4,.4+.15*rand(),.4,pick([0x34724e,0x51994c,0x7aa549]));
    ball(x,.68,z+.2,.1,.1,.1,pick([0xff6080,0xffbf34,0xfde7b3]));
  }
  for(let x=-90;x<=90;x+=6.3){
    if(Math.abs(x)>4&&!(x>11&&x<24)){bush(x,-11.35);if(rand()<.35)debris(x+2.5,-20)}
  }
  for(let i=0;i<700;i++){
    const x=rand()*180-90,z=rand()*128-60;
    if(free(x,z,1.5))(rand()<.3?debris:bush)(x,z);
  }
  // Relleno: casas detrás de toda fachada y bosque alrededor, sin suelo vacío a la vista.
  for(let x=-84;x<=84;x+=8.2)for(let z=-60;z<=68;z+=8.2)if(free(x,z,8.5)){
    const h=4.5+4*rand(),c=pick([0xdfb182,0xe5c18d,0xdf8e6d,0xeed5a4,0xc6aca2]);
    // Girar alrededor del centro de cada parcela, incluso en las calles laterales.
    const angle=rand()<.5?0:pi/2;
    at(x+2.8*Math.sin(angle),0,z+2.8*Math.cos(angle),angle,()=>{gable(6.2,h,2,5.6,c,pick([0xa44043,0xbc5540,0x33577b,0x695289]));
      facade(6.2,h);at(0,0,-5.6,pi,()=>facade(6.2,h));
      for(const s of sides)at(s*3.1,0,-2.8,s*pi/2,()=>facade(5.4,h));});
  }
  for(let i=0;i<2600;i++){
    const near=i<900,x=near?(rand()<.5?9-30*rand():26+30*rand()):rand()*320-160,z=near?-62-105*rand():rand()*340-230;
    if(!free(x,z,3)||(Math.abs(x)<90&&z>-64&&z<73))continue;
    const h=3+3.5*rand();
    cyl(x,h*.2,z,.25,h*.4,timber,5);cyl(x,h*.8,z,h*.32,h,pick([0x34724e,0x51994c,0x3f7a48]),7,0);
  }
  finish();
  group.add(carriage());
}

// Carruaje de mercancías, de unos 2 m de ancho, con su caballo. Avanza hacia +X.
function carriage(){
  const g=new T.Group();g.name='carriage';
  const {box,ball,cyl,rod,finish}=atelier(g,[]);
  box(-.5,.95,0,2.3,.18,1.6,cedar);
  for(const s of sides){
    box(-.5,1.25,s*.78,2.3,.45,.1,timber);
    for(const x of [-1.25,.25]){
      cyl(x,.55,s*.93,.55,.13,timber,14,1,[pi/2,0,0]);
      cyl(x,.55,s*1.01,.14,.08,gold,8,1,[pi/2,0,0]);
    }
    rod([.6,.9,s*.42],[2.3,1,s*.42],.05,timber);
  }
  for(const [x,y,z,c] of [[-1.15,1.4,-.35,0xd99752],[-1.05,1.4,.36,0xb8a2a2],[-.35,1.45,0,cedar],[.25,1.35,.32,0xd99752]])box(x,y,z,.65,.7,.6,c);
  ball(2.15,1.15,0,.75,.42,.34,0x6b4434);
  rod([2.6,1.3,0],[3,1.9,0],.17,0x6b4434);
  ball(3.15,1.95,0,.33,.19,.17,0x6b4434);
  
  finish();
  for(const s of sides){
    for(const x of [-1.25,.25]){
      const w=new T.Group();w.name='wheel';g.add(w);w.position.set(x,.55,1.01*s);
      const a=atelier(w,[]);for(let j=0;j<6;j++)a.box(0,0,0,1,.048,.035,0xab7444,[0,0,j*Math.PI/6]);a.finish()
    }
    for(const x of [1.7,2.6]){
      const l=new T.Group();l.position.set(x,1,s*.2);l.name='hoof';g.add(l)
      const a=atelier(l,[]);a.rod([0,0,0],[0,-.94,0],.094,0x573433);a.box(.028,-.92,0,.22,.15,.195,0x30232c);a.finish()
      l.userData.phase=s*(x<2?-1:1)
    }
  }
  return g;
}

// Gran sala del Sol Velado. El dibujo en el pavimento, los paños y el rosetón comparten el sol de ocho puntas.
export function palace(group,blocks){
  const {at,box,ball,cyl,rod,face,shade,glow,arch,obstacle,finish,rand,pick}=atelier(group,blocks);
  const metal=0xffbe50, metalHi=0xffeb96, gore=0x921534, carpet=0x9e1c51, shadow=0x4b274c, stone=0x80758e, slate=0x584973, lapis=0x31285b;
  const W=8.48, rear=-16.62, h=12.6, windowPalette=[0x3364ba,0x377ada,0x62d9ec,0x6f5eec,0xaca1ff,0x60bcd8];
  function star(x,y,z,r,c,axis='z',mat='lit'){
    const pt=(a,k)=>axis==='z'?[x+r*k*Math.sin(a),y+r*k*Math.cos(a),z]:[x+r*k*Math.sin(a),y,z+r*k*Math.cos(a)];
    for(let i=0;i<8;i++){
      const a=pi*i/4,p=pt(a,i%2?.62:1),m=pt(a,0);
      face([m,pt(a-pi/8,.31),p],c,mat);
      face([m,p,pt(a+pi/8,.31)],tint(c,.72),mat);
    }
  }
  function disc(x,y,z,r,c,mat='bright'){cyl(x,y,z,r,.07,c,32,1,[pi/2,0,0],mat)}
  function banner(x,y,z,w,h,c=carpet){
    const X=w/2;
    rod([x-X-.16,y,z],[x+X+.16,y,z],.049,bronze);
    for(let s of sides)ball(x+s*(X+.16),y,z,.097,.097,.097,metal);
    for(let i=0;i<12;i++){
      const pt=(i,v)=>{
        const p=i/12;
        return [x+(p-.5)*w,y-v*h+v*.6*Math.abs(.5-p),z+.08*Math.cos(p*4*pi)+v*v*.09];
      };
      face([pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],tint(c,.87+.23*Math.sin((i+.5)*pi/3)));
      face([pt(i,.94),pt(i+1,.94),pt(i+1,.961),pt(i,.961)],metal);
    }
    for(let s of sides)box(x+s*(X-.038),y-h/2+.17,z+.188,.039,h-.32,.018,metal);
    star(x,y-h*.4,z+.21,w*.4,metal);
    for(let i of [-1,1])box(x,y-h*.4+i*(w*.42+.2),z+.21,.114,.114,.02,metal,[0,0,pi/4]);
  }
  function windowPane(){
    // Local +Z interior. Vidrios facetados con jambas y tracería en relieve.
    const w=1.35;
    box(0,5.7,.08,2*w,6.35,.21,0x283072);
    disc(0,8.82,.165,w,0x3944bb);
    arch(0,8.82,.32,w,.22,.4,chalk);
    for(let s of sides){
      box(w*s,5.56,.22,.24,6.68,.48,chalk);box(w*s,5.84,.48,.069,6.08,.085,gold);
      for(let d of [2.37,2.6,8.74])box(w*s,d,.24,.4,.16,.64,marble);
    }
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const x=(i-1)*.852,y=3.43+j*1.53;
      box(x,y,.188,.808,1.476,.059,windowPalette[(i+j)%6],null,'bright');
      face([[x-.38,y,.221],[x,y+.692,.221],[x+.38,y,.221],[x,y-.692,.221]],(i+j)%2?0x8df4f6:0x6c46c0,'bright');
      if(i===1)box(x,y,.23,.216,.216,.043,metalHi,[0,0,pi/4],'bright');
    }
    star(0,8.88,.278,1.14,0xffeea3,'z','bright');
    box(0,2.37,.32,3.23,.17,.87,chalk);
    glow(0,6,.43,5.7,0x5156dc);
  }
  function rose(){
    const Y=7.35;
    for(let [i,r,c] of [[0,4.16,slate],[1,3.87,metal],[2,3.74,lapis],[3,3.51,0x323fa2]])disc(0,Y,.18+i*.08,r,c,i===3?'bright':'lit');
    const p=(a,r)=>[Math.sin(a)*r,Y+Math.cos(a)*r,.49];
    for(let i=0;i<24;i++){
      let a=pi*i/12;
      face([p(a,1.32),p(a-pi/24,2.48),p(a,3.49),p(a+pi/24,2.48)],windowPalette[(i*2)%6],'bright');
      rod(p(a+pi/24,1.09),p(a+pi/24,3.55),.038,metal);
      ball(...p(a,3.8),.098,.098,.098,metalHi,null,'bright');
    }
    disc(0,Y,.55,1.59,0x513899);disc(0,Y,.61,1.42,0xff9859);
    star(0,Y,.696,2.32,0xfff4aa,'z','bright');
    disc(0,Y,.75,.53,0xffffe6);
    glow(0,Y,1,9.5,0xffa751);
  }
  function flame(x,y,z,r){
    ball(x,y,z,r*.57,r*1.04,r*.57,0xff8b20,null,'bright');
    ball(x,y+.063,z+.212,r*.37,r*.8,r*.37,0xffeb73,null,'bright');
    ball(x,y+.03,z+.176,r*.3,r*.54,r*.3,0xfffaca,null,'bright');
    glow(x,y,z+.043,r*7,0xe96929);
    glow(x,y,z,r*6,0xdd7822,0,pi/2);
  }
  function column(x,z){
    obstacle(x,z,1.48,1.48);
    shade(x,.008,z,3.6,3.6);
    for(let [y,r,h,c] of [[.17,.91,.34,slate],[.38,.79,.16,metal],[.7,.716,.49,marble],[1,.73,.16,bronze],[1.15,.69,.08,metalHi],[3.96,.509,5.6,marble],[6.74,.64,.22,gold],[6.92,.74,.18,metal],[7.19,.85,.37,marble],[7.45,.94,.19,gold]]){
      cyl(x,y,z,r,h,c,12);
    }
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      cyl(x+.495*Math.sin(a),3.91,z+.495*Math.cos(a),.065,5.5,chalk,6);
      ball(x+.731*Math.sin(a),7.14,z+.731*Math.cos(a),.127,.25,.127,metal);
    }
    for(let y of [1.37,1.52,6.31,6.44])cyl(x,y,z,.579,.061,metal,12);
  }
  function torch(){
    cyl(0,.19,0,.39,.36,slate,8,.66);cyl(0,.39,0,.287,.094,metal);
    cyl(0,1.08,0,.12,1.41,ink,8);
    for(let y of [.59,1.51,1.68])cyl(0,y,0,.189,.097,gold);
    cyl(0,1.83,0,.185,.31,bronze,8,1.9);
    cyl(0,2,0,.37,.07,metal,8);
    flame(0,2.31,0,.418);
    obstacle(0,0,.62,.62);
  }
  function candelabra(z){
    cyl(0,10,z,.03,5.22,bronze,6);
    cyl(0,7.54,z,.115,.79,metal,8,1.76);ball(0,7.21,z,.159,.31,.159,0x5ad3ef,null,'bright');
    for(let j=0;j<12;j++)at(0,7.44,z,j*pi/6,()=>{
      rod([-.374,0,1.4],[.374,0,1.4],.068,metal);
      rod([-.374,.147,1.4],[.374,.147,1.4],.037,metalHi);
      if(j%3===0)rod([0,.15,1.4],[0,1.77,0],.031,bronze);
      cyl(0,.207,1.4,.069,.43,ivory,6);
      flame(0,.522,1.4,.106);
      ball(0,-.116,1.4,.061,.185,.061,0x76c7ff,null,'bright');
    });
    glow(0,7.97,z+.45,4.65,0xff9b42);
  }
  function knight(){
    obstacle(0,0,.98,.9);
    box(0,.13,0,1.16,.25,1.05,stone);box(0,.28,0,1.06,.071,.99,gold);shade(0,.005,0,2.22,1.78);
    for(let s of sides){
      box(s*.205,.39,.033,.278,.16,.47,lapis);
      cyl(s*.206,.747,0,.12,.652,stone,8,1.15);
      ball(s*.205,.83,.074,.16,.17,.153,marble);
      ball(s*.37,1.59,0,.28,.23,.29,slate);
      rod([s*.43,1.55,0],[s*.34,1.21,.16],.131,marble);
      rod([s*.34,1.21,.16],[0,1.37,.32],.112,stone);
    }
    cyl(0,1.045,0,.39,.33,slate,8,.66);
    cyl(0,1.396,0,.258,.511,marble,8,1.52);
    cyl(0,1.687,0,.28,.115,gold);
    ball(0,1.967,0,.29,.349,.293,stone);
    box(0,1.96,.242,.39,.067,.056,ink);
    rod([0,1.82,.27],[0,2.27,.087],.025,metal);
    ball(0,2.28,-.11,.088,.25,.251,scarlet,[.6,0,0]);
    box(0,.844,.354,.12,.987,.068,chalk);
    box(0,1.19,.354,.53,.078,.105,gold);ball(0,1.45,.354,.089,.089,.089,gold);
  }

  box(0,-.173,-3.1,W*2+.82,.27,28.2,0x352a49);
  for(let j=0;j<19;j++)for(let i=-5;i<=5;i++){
    box(i*1.54,-.06,9.88-j*1.46,1.531,.118,1.451,tint((i+j)%2?stone:marble,.94+.08*rand()));
  }
  box(0,6.34,rear-.16,W*2+.44,h+.24,.42,stone);
  box(0,6.34,10.83,W*2+.44,h+.24,.42,slate);
  box(0,h+.21,-3,W*2+.44,.43,28.49,lapis);
  box(0,.001,.26,3.64,.008,20.5,shadow);
  box(0,.005,.26,3.37,.007,20.5,carpet);
  for(let s of sides){
    for(let x of [1.36,1.61,1.715,3.69,7.64])box(s*x,.009,.16,x===1.61?.084:.03,.005,20.44,metal);
    for(let j=0;j<35;j++)box(s*1.482,.009,10-j*.58,.082,.005,.082,metal,[0,pi/4,0]);
    box(s*(W+.21),6.34,-3.1,.42,h+.13,27.92,slate);
    for(let y of [.3,2.08,10.55,11.2,12.41])box(s*(W-.113),y,-3.11,.43,.19,27.91,y>10?metal:stone);
    for(let i=0;i<5;i++){
      const z=7.5-i*5;
      at(s*W,0,z,-s*pi*.5,windowPane);
      at(s*6.96,0,z+1.99,-s*1.01,knight);
      // Haces de contraluz, cada uno con núcleo más luminoso.
      if(s>0)for(let k=0;k<3;k++){
        const f=k*.42;
        face([[8.06,9.08,z-.97+f],[8.06,9.08,z+.94-f],[-2.7,.024,z+3.67-f],[-2.7,.024,z+.39+f]],0x384060,'glass');
      }
      glow(s*6.7,.06,z,5,0x496ec2,-pi/2);
    }
    for(let j=0;j<6;j++){
      const z=10-j*5;
      column(s*4.91,z);
      for(let y of [7.47,7.81])box(s*4.92,y,z,1.62,.21,5,slate);
      box(s*4.92,10,z,1.05,4.65,1.14,slate);
      if(j>0&&j<5){
        at(s*4.13,0,z,-s*pi/2,()=>banner(0,6.08,0,1.81,3.36,j%2?gore:blue));
        at(s*3.58,0,z,0,torch);
      }
    }
  }
  for(let i=0;i<6;i++){
    let z=10-i*5;
    arch(0,7.41,z,4.75,.45,.68,slate,26);
    arch(0,7.42,z+.045,4.48,.092,.69,metal,26);
    box(0,h-.16,z,16.98,.41,.57,slate);
  }
  for(let x of [-2.7,0,2.7])box(x,h-.061,-3,.206,.13,27.32,metal);
  for(let z of [6.61,-2.86,-11.61])candelabra(z);
  at(0,0,10.61,pi,()=>{
    for(let s of sides){
      banner(s*4.1,8.6,.26,1.67,5.13,blue);
      for(let j=0;j<7;j++)box(s*(.18+j*.35),3.42,.33,.34,6.84,.24,j%2?ink:timber);
      box(s*2.52,3.51,.27,.36,7.02,.58,marble);
      for(let y of [.58,2.56,4.91,6.59])box(s*1.26,y,.5,2.43,.163,.146,bronze);
      ball(s*.36,2.94,.58,.18,.18,.18,metal);
    }
    disc(0,6.77,.18,2.47,timber,'lit');
    arch(0,6.78,.34,2.54,.36,.52,marble);
    star(0,6.9,.62,1.32,metal);
  });
  at(0,0,rear,0,rose);
  for(let s of sides){
    banner(s*5.61,10.27,rear+.78,2.23,6.59,gore);
    at(s*2.86,0,-9.79,0,torch);
    const light=new T.PointLight(0xffa351,12,7,1.8);light.position.set(s*2.86,2.66,-9.79);group.add(light);
  }
  // El altar no es transitable. Su contrahuella forma el límite de la sala.
  for(let i=0;i<7;i++){
    let y=i*.183,z=-10.17-i*.423,w=8.92-i*.369;
    box(0,y+.076,z,w,.191,.45,stone);box(0,y+.155,z+.19,w,.031,.061,metal);
    box(0,y+.09,z,3.42,.206,.473,carpet);
    for(let s of sides)box(s*1.56,y+.102,z+.012,.061,.214,.482,metal);
  }
  box(0,.626,-14.74,6.74,1.27,3.77,marble);box(0,1.27,-14.74,3.42,.042,3.77,carpet);
  at(0,1.28,-14,0,()=>{
    shade(0,.017,0,5.1,3.41);
    box(0,.28,0,2.22,.54,1.76,bronze);box(0,.46,0,2.32,.2,1.79,metal);
    box(0,.69,0,2.11,.28,1.73,gore);box(0,1.97,-.79,2.15,3.32,.32,metal);
    box(0,2.07,-.6,1.82,2.82,.16,gore);
    for(let j=-3;j<=3;j++)box(j*.24,2.03,-.49,.21,2.82,.13,tint(carpet,1-.04*j));
    for(let s of sides){
      box(s*.975,.91,0,.27,.89,1.77,bronze);box(s*.975,1.34,0,.32,.17,1.86,metal);
      ball(s*.975,1.41,.79,.181,.26,.187,metalHi);
      cyl(s*1.08,2.07,-.68,.116,3.67,metal,8);
      ball(s*1.08,3.96,-.68,.173,.34,.153,metalHi);
    }
    for(let i=-2;i<=2;i++)cyl(i*.39,3.895-Math.abs(i)*.065,-.88,.295,.94-Math.abs(i)*.115,metal,6,0);
    star(0,2.86,-.35,.516,metalHi);
  });
  finish();
}
