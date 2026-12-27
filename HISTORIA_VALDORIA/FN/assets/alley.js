import * as T from 'three'

// Calle de los Tintoreros. Todos los detalles se construyen en metros y
// se agrupan por elemento manipulable, independientemente del material.
export function alley(group, blocks) {
  let seed=28133;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const PI=Math.PI, {sin,cos}=Math, pick=a=>a[Math.floor(rnd()*a.length)];
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const wood=[0x734135,0x683734,0x8b5136,0x754036], dark=0x4c2c30, metal=0x352539, gold=0xc78540;
  const slate=[0x807889,0x887677,0x756f82,0x7d7280,0x92838d,0x847e89];
  const lime=[0xaf9e8d,0xb0927f,0x957f7c,0xb5968b], leaf=[0x375a39,0x447033,0x5d8e45,0x789842,0x8ca749];
  const paint=[0x8e2837,0x347a83,0x7a4a93,0xd88739,0xd7a578,0x4b668b];
  const lamps=[[-1.62,1.95,7.6,1],[2.42,2.14,-1.55,0],[-2.45,2.32,-5.55,0],[2.35,2.55,5.86,0],[2.42,2.35,13.5,1],[-2.5,2.38,15.72,0],[-2.5,2.12,1.7,0],[2.45,2.38,-8.34,1]];
  const stoneMat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
  const shineMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const shadowMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false});
  const colorCache=new Map();
  function color(c){
    if(c.isColor)return c;
    if(!colorCache.has(c))colorCache.set(c,new T.Color(c));
    return colorCache.get(c)
  }
  // Un solo buffer por lote para evitar un draw call por piedra, hoja o remache.
  let mat=new T.Matrix4(), batch, target;
  const contact={p:[],c:[]};
  function start(name,x=0,y=0,z=0,angle=0) {
    target=new T.Group();target.name=name;group.add(target);
    target.position.set(x,y,z);target.rotation.y=angle;
    batch=[0,1,2].map(()=>({p:[],c:[]}));
  }
  function finish(){
    target.updateMatrix();
    batch.forEach(({p,c},i)=>{
      if(!p.length)return;
      if(i===2&&['Tonel','Caja de provisiones','Saco'].includes(target.name)){
        const v=V();
        for(let j=0;j<p.length;j+=3){
          v.fromArray(p,j).applyMatrix4(target.matrix);
          contact.p.push(v.x,v.y,v.z)
        }
        contact.c.push(...c);return
      }
      // Oclusión de las cornisas y rebote de color de los faroles, horneados
      // una vez por vértice. Los dos faroles más cercanos añaden luz dinámica.
      if(i===0){
        const m=target.matrix.elements;
        for(let k=0;k<p.length;k+=3){
          const x=m[0]*p[k]+m[8]*p[k+2]+m[12],y=p[k+1]+m[13],z=m[2]*p[k]+m[10]*p[k+2]+m[14];
          const wall=Math.min(1,Math.max(0,Math.abs(x)-1.86));
          const contact=y>.5?1:.38+Math.max(.05,y)*1.24;
          const ao=wall*(y<=.5?1-contact:Math.max(0,.3-Math.abs(y-3.1)*.43));
          const damp=Math.min(1, .3+Math.abs(z-2)*.07);
          const v=(1-ao)*(.72+.24*damp);
          let cyan=0,amber=0;
          if(y<4.1&&wall>0){
            for(const [u,h,w,blue] of lamps){
              if(Math.abs(w-z)>2.9||Math.abs(u-x)>2.7)continue;
              const d=(x-u)**2+(y-h)**2+(z-w)**2;
              if(blue)cyan+=2.2/(1+2*d*d);
              else amber+=3.4/(1+2.7*d*d)
            }
          }
          c[k]*=v*(.76+amber);
          c[k+1]*=v*(.86+amber*.44+cyan*.81);
          c[k+2]*=v*(1.12+cyan);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(c,i===2?4:3));
      if(i===0)geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,[stoneMat,shineMat,shadowMat][i]);
      mesh.receiveShadow=mesh.castShadow=!i;
      target.add(mesh);
    })
  }
  function local(x,y,z,ry,rx,rz,f) {
    const prev=mat;
    mat=mat.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z));
    f();mat=prev;
  }
  const p3=(x,y,z)=>V(x,y,z).applyMatrix4(mat);
  function tri(a,b,c,col,i=0,l=1,m=l,n=l) {
    const out=batch[i],k=color(col);
    out.p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    if(i===2)out.c.push(k.r,k.g,k.b,l,k.r,k.g,k.b,m,k.r,k.g,k.b,n);
    else out.c.push(k.r*l,k.g*l,k.b*l,k.r*m,k.g*m,k.b*m,k.r*n,k.g*n,k.b*n);
  }
  function quad(a,b,c,d,col,i=0,l=1,m=l,n=l,o=l) {
    tri(a,b,d,col,i,l,m,o);tri(b,c,d,col,i,m,n,o)
  }
  const unit=new T.BoxGeometry(),knocker=new T.TorusGeometry(.08,.016,5,12), pebble=new T.IcosahedronGeometry();
  const shapes=new Map();
  function shape(g,x,y,z,w,h,d,col,i=0,q=null){
    const pos=g.attributes.position,arr=[];
    for(let k=0;k<pos.count;k++){
      const v=V(pos.getX(k)*w,pos.getY(k)*h,pos.getZ(k)*d);
      if(q)v.applyQuaternion(q);
      arr.push(p3(v.x+x,v.y+y,v.z+z));
    }
    if(g.index){const a=g.index.array;for(let k=0;k<a.length;k+=3)tri(arr[a[k]],arr[a[k+1]],arr[a[k+2]],col,i)}
    else for(let k=0;k<arr.length;k+=3)tri(arr[k],arr[k+1],arr[k+2],col,i)
  }
  const box=(x,y,z,w,h,d,c,i)=>shape(unit,x,y,z,w,h,d,c,i);
  function cyl(x,y,z,r,h,R,c,n=10,i=0) {
    const id=r+':'+R+':'+n;
    if(!shapes.has(id))shapes.set(id,new T.CylinderGeometry(r,R,1,n));
    shape(shapes.get(id),x,y,z,1,h,1,c,i)
  }
  function beam(x,y,z,X,Y,Z,width,c,depth=width,i=0) {
    const dir=V(X-x,Y-y,Z-z),len=dir.length();
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize());
    shape(unit,(X+x)/2,(Y+y)/2,(Z+z)/2,width,len,depth,c,i,q)
  }
  function disk(x,y,z,w,d,c,alpha=.56) {
    const a=p3(x,y,z);
    for(let j=0;j<14;j++){
      const u=j*PI/7,v=u+PI/7;
      tri(a,p3(x+w*sin(u),y,z+d*cos(u)),p3(x+w*sin(v),y,z+d*cos(v)),c,2,alpha,0,0);
    }
  }
  // Cara octogonal biselada con variaciones de relieve y oclusión en el borde.
  function brick(x,y,z,w,h,d,c,b=.026,l=1){
    let P=[],Q=[],R=[];
    for(const [u,v,f] of [[-1,-1,1],[1,-1,1],[1,-1,0],[1,1,0],[1,1,1],[-1,1,1],[-1,1,0],[-1,-1,0]]){
      const a=u*(w*.5-b*f*(1+rnd())),e=v*(h*.5-b*(1-f)*(1+rnd()));
      P.push(p3(x+a,y+e,z-d)); Q.push(p3(x+a,y+e,z-b)); R.push(p3(x+a-u*b*.76,y+e-v*b*.76,z+rnd()*.006));
    }
    const o=p3(x,y,z+.005);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      quad(P[j],P[k],Q[k],Q[j],c,0,.35*l,.35*l,.75*l,.75*l);
      quad(Q[j],Q[k],R[k],R[j],c,0,.78*l,.78*l,l,l);
      tri(R[j],R[k],o,c,0,l,l,l*1.06);
    }
  }
  function paving(){
    start('Adoquines');
    box(0,-.115,3.5,6.66,.184,29,0x50475b);
    local(0,0,0,0,-PI/2,0,()=>{
      const dz=29/71;
      for(let j=0;j<71;j++){
        let x=-3.32;
        while(x<3.31){
          let w=.42+rnd()*.47;
          if(3.32-x-w<.25)w=3.32-x;
          const col=pick([0x888294,0x7a778c,0x837c8b,0x938995,0x80768a,0x8c8293]);
          brick(x+w/2,-18+(j+.5)*dz,-.01+rnd()*.007,w-.005,dz-.005,.066,col,.017,.47+.5*Math.min(1,(3.3-Math.abs(x+w/2))*.65));
          x+=w
        }
      }
      for(const s of [-1,1])for(let j=0;j<40;j++)brick(s*3.17,-18+(j+.5)*.725,.105,.31,.717,.17,pick(slate),.023);
    });
    // Pequeños charcos con reflejo de cielo y reflejos lineales rotos.
    for(const [x,z,w,d] of [[-1.48,3.81,.75,.46],[.94,8.03,.76,1.13],[1.12,-4.3,.68,.58],[-1.6,-7,.51,.77],[-.82,12.22,.48,.64],[1.99,.15,.4,.6]]){
      const center=p3(x,.011,z),a=[];
      for(let j=0;j<22;j++){
        const u=j*PI/11,k=.66+.42*rnd();a.push(p3(x+k*w*sin(u),.011,z+k*d*cos(u)));
      }
      for(let j=0;j<22;j++)tri(center,a[j],a[(j+1)%22],0x497091,2,.67,.51,.51);
      for(let j=0;j<6;j++){
        const u=x+(rnd()-.5)*w,v=z+(rnd()-.5)*d;
        tri(p3(u-.12,.012,v),p3(u+.12,.012,v),p3(u+.02,.012,v+.018),0xbadbe8,2,.4,.58,.3);
      }
    }
    finish()
  }

  function ivy(x,y,z,height){
    let dx=x;
    for(let i=0;i<height;i+=.126){
      dx+=(rnd()-.5)*.12;
      const a=y-i;
      for(const s of [-1,1]){
        const w=(.095+rnd()*.074)*(1-.4*i/height),u=dx+s*w*.7,v=z+rnd()*.1;
        const l=p3(u-w,a,v),r=p3(u+w,a,v),t=p3(u,a+w*.62,v),b=p3(u+s*w*.58,a-1.41*w,v+w*.52),m=p3(u,a,v+w*.56),c=pick(leaf);
        tri(t,l,m,c,0,1.4,1,.8);tri(r,t,m,c,0,1,1.4,.72);
        tri(l,b,m,c,0,.89,1.22,1);tri(b,r,m,c,0,.84,.73,.61);
        tri(m,b,l,c);tri(m,r,b,c)
      }
    }
  }
  function plants(x,y,z,size) {
    for(let j=0;j<9;j++){
      const ang=j*2.4,h=(.4+rnd())*size,w=size*.136;
      const u=x+h*.7*cos(ang),v=z+h*.7*sin(ang),k=pick(leaf);
      const a=p3(x,y,z),b=p3(u,y+h,v),l=p3((u+x)*.5+w*sin(ang),y+h*.55,(v+z)*.5-w*cos(ang)),r=p3((u+x)*.5-w*sin(ang),y+h*.55,(v+z)*.5+w*cos(ang));
      quad(a,l,b,r,k,0,.25,.77,1.66,1);quad(a,r,b,l,k,0,.24,1,1.24,.71)
    }
  }
  // Dovelas individuales, clave central saliente.
  function arch(x,y,z,r,w,d,n) {
    for(let j=0;j<n;j++){
      const a=(j+.022)*PI/n,b=(j+.978)*PI/n,R=r+w*(j===(n-1)/2?1.32:1),l=z+rnd()*.036,c=pick(lime);
      const pt=(u,v,e)=>p3(x+v*cos(u),y+v*sin(u),e);
      const P=[pt(a,r,l),pt(a,R,l),pt(b,R,l),pt(b,r,l)];
      const Q=[pt(a,r,l-d),pt(a,R,l-d),pt(b,R,l-d),pt(b,r,l-d)];
      quad(...P,c,0,.84,1.09,1,.87);
      quad(Q[3],Q[2],Q[1],Q[0],c);
      for(let k=0;k<4;k++){
        const K=(k+1)%4;
        quad(P[k],Q[k],Q[K],P[K],c,0,.72,.53,.53,.72)
      }
    }
  }
  function entrance(x,y,r,door=false){
    const h=door?1.72:.92,back=door?0x331f2c:0x302539,inside=pick([0xffac4d,0xffc765,0xffd279,0xe19147]);
    box(x,y+h*.5,.144,2*r,h,.067,back);
    for(let j=0;j<13;j++)tri(p3(x,y+h,.182),p3(x+r*cos(PI*j/13),y+h+r*sin(PI*j/13),.182),p3(x+r*cos(PI*(j+1)/13),y+h+r*sin(PI*(j+1)/13),.182),back);
    const w=r*(door?.26:.31);
    arch(x,y+h,.29,r,w,.19,door?11:7);
    for(const s of [-1,1])for(let j=0;j<(door?5:3);j++){
      const b=h/(door?5:3);
      brick(x+s*(r+w/2),y+b*(j+.5),.3,w,b-.009,.18,pick(lime),.019);
    }
    const n=door?9:10,first=batch[0].p.length;
    for(let j=0;j<n;j++){
      const u=(j+.5)*2*r/n-r,H=h+Math.sqrt(r*r-u*u)-.064;
      box(x+u,y+H*.5,.197,r*2/n-.008,H,.025,door?pick(wood):inside,door?0:1);
    }
    if(door){
      for(const a of [.36,1.32]){
        box(x,y+a,.23,1.82*r,.11,.064,metal);
        for(let j=-2;j<=2;j++)shape(pebble,x+j*.37*r,y+a,.264,.023,.023,.02,gold);
      }
      const k=x+r*.51;
      box(k,y+.91,.235,.115,.185,.05,metal);
      shape(knocker,k,y+.86,.29,1,1,1,gold);
      // Bisagra en el jambaje izquierdo. rotation.y de 0 a -PI/2.
      const hinge=p3(x-r,y,.224);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(batch[0].p.splice(first),3));
      geo.setAttribute('color',new T.Float32BufferAttribute(batch[0].c.splice(first),3));
      geo.translate(-hinge.x,-hinge.y,-hinge.z);geo.computeVertexNormals();
      const panel=new T.Mesh(geo,stoneMat);
      panel.name='Hoja de puerta';panel.position.copy(hinge);
      panel.castShadow=panel.receiveShadow=true;
      target.add(panel);
      box(x,y*.5,.35,2*r+.54,y,.72,pick(lime))
    }else{
      box(x,y-.055,.26,r*2+.44,.15,.46,pick(lime));
      box(x,y+(h+r)*.5,.23,.054,h+r,.074,dark);
      for(const s of [-1,1]){
        for(let j=0;j<2;j++){
          const k=y+.08+j*.5;
          beam(x+s*(r-.025),k,.23,x,k+.52,.23,.029,dark);
          beam(x,k,.23,x+s*(r-.025),k+.52,.23,.029,dark)
        }
      }
      box(x,y+h,.235,2*r,.068,.058,dark)
    }
  }
  function house(s,z,length,num) {
    const H=[6.28,8.93,6.46,8.63,6.48][num];
    start('Casa '+(s>0?'este ':'oeste ')+num,s*3.3,0,z,-s*PI/2);
    const edge=length/2-.095;
    box(0,1.62,-2.37,length,3.26,4.76,0x514657);
    for(let j=0;j<8;j++){
      let x=-length/2;
      while(x<edge){
        let w=.55+rnd()*.56;
        if(length/2-x-w<.35)w=length/2-x;
        brick(x+w*.5,(j+.5)*.4,.084+rnd()*.045,w-.011,.394,.19,pick(slate),.025,.68+Math.min(.31,j*.15));
        x+=w;
      }
    }
    const k=(num%2?1:-1)*s;
    const door=num===0||num===2&&s===1||num===1&&s===-1||num===4&&s===1;
    if(door)entrance(k*1.25,.15,.625,true);
    else {
      entrance(k*1.25,1.12,.442);
      // Dos postigos, piñas de hierro y arriostramiento de madera.
      for(const b of [-1,1]){
        const u=k*1.25+.866*b;
        box(u,1.72,.218,.407,1.27,.079,pick(wood));
        for(const a of [-1,1])box(u,1.72+.454*a,.271,.389,.056,.035,metal);
        beam(u-.145*b,1.326,.276,u+.145*b,2.11,.276,.068,wood[2],.04)
      }
    }
    entrance(-k*1.18,1.08,.445);
    const plaster=pick([0xce986c,0xdcbe91,0xbf9186,0xcea383]);
    box(0,(H+3.14)*.5,-2.12,length,H-3.14,5.14,plaster);
    for(const u of [-edge,0,edge]){
      box(u,1.61,.15,.176,3.22,.26,dark);
      box(u,(H+3.16)*.5,.48,.19,H-3.16,.22,pick(wood));
      for(let j=0;j<2;j++)brick(u,.19+j*.38,.38,.33,.36,.39,pick(lime),.031);
      beam(u,2.52,.19,u,3.1,.78,.15,pick(wood));
      box(u,3.08,.35,.24,.19,1,dark);
    }
    for(let h=3.2;h<H-.63;h+=2.94){
      box(0,h,.42,length,.2,.48,dark);
      box(0,h+.126,.48,length,.053,.43,pick(wood));
      for(const dir of [-1,1]){
        beam(dir*.05,h+.21,.464,dir*.75,h+2.6,.464,.106,wood[0]);
        beam(dir*edge,h+.14,.464,dir*(edge-.87),h+2.6,.464,.106,wood[0]);
        const x=dir*1.44;
        box(x,h+1.41,.48,1.056,1.61,.143,dark);
        const glowing=rnd()<.54;
        box(x,h+1.41,.55,.86,1.36,.035,glowing?0xffbb5d:0x423b58,glowing?1:0);
        box(x,h+1.41,.59,.06,1.4,.05,wood[2]);
        for(const v of [-1,1]){
          box(x,h+1.41+.22*v,.59,.9,.068,.045,wood[0]);
          box(x+.75*v,h+1.41,.55,.4,1.41,.088,pick(paint));
          for(const l of [-1,1])box(x+.75*v,h+1.41+.48*l,.599,.38,.076,.04,dark);
        }
        box(x,h+.62,.66,1.23,.16,.45,dark);
        if(rnd()<.66){
          box(x,h+.81,.81,1.04,.22,.31,wood[2]);
          for(let j=-2;j<=2;j++)plants(x+j*.18,h+.92,.81,.22);
          ivy(x-.28,h+.94,.99,.6+rnd()*.66);
        }
      }
    }
    for(let j=0;j<4;j++)ivy((rnd()-.5)*5.4,3.292,.696,.42+1.12*rnd());
    const roof=pick([0x9a443a,0x92453b,0x484266,0x62374a]);
    box(0,H,.38,length,.22,.86,dark);
    for(const u of [-1,1]){
      beam(0,H+1.87,-2,0,H-.07,-2+u*3.12,length+.1,roof,.205);
      for(let j=0;j<7;j++)box(0,H+1.85-.286*j,-2+u*(.16+.46*j),length+.14,.104,.185,j%2?roof:0x673240)
    }
    box(1.48,H+1.43,-1,.64,3.35,.65,0x856162);
    box(1.48,H+3.05,-1,.89,.21,.9,dark);
    finish()
  }

  function portal(z,reverse) {
    const r=2.25,w=.46,y=2.94;
    start(reverse?'Puerta del molino':'Puerta de los Tintoreros',0,0,z,reverse?PI:0);
    for(const s of [-1,1]){
      box(s*5.12,2.79,0,5.7,5.58,.82,0x615361);
      for(let j=0;j<7;j++)brick(s*(r+w*.5),y*(j+.5)/7,.72,w,y/7-.017,1.35,pick(lime),.026);
      box(s*(r+w*.5),y,.014,w+.17,.21,1.59,pick(lime));
      box(s*(r+w*.5),.27,.014,w+.21,.54,1.57,pick(lime));
      for(let j=0;j<8;j++)brick(s*(r+w+.31),.188+j*.375,.49,.62,.365,.24,pick(slate));
      blocks.push(s>0?[2.19,8,z-.66,z+.66]:[-8,-2.19,z-.66,z+.66]);
    }
    for(let j=0;j<17;j++){
      const u=PI*j/17,v=PI*(j+1)/17,px=r*cos(u),py=y+r*sin(u),qx=r*cos(v),qy=y+r*sin(v);
      quad(p3(px,py,.43),p3(px,5.61,.43),p3(qx,5.61,.43),p3(qx,qy,.43),pick(slate));
      quad(p3(qx,qy,-.43),p3(qx,5.61,-.43),p3(px,5.61,-.43),p3(px,py,-.43),pick(slate));
    }
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const a=y+.27+j*.532,b=Math.sqrt(Math.max(0,(r+.07)**2-(a-y-.26)**2)),W=3.32-b;
      if(W>.3)brick(s*(b+W*.5),a,.513,W-.02,.52,.19,pick(slate));
    }
    for(let j=0;j<17;j++){
      const inner=(u,d)=>p3((r+.077)*cos(u),y+(r+.077)*sin(u),d);
      const u=PI*j/17,v=PI*(j+1)/17;
      quad(inner(u,.6),inner(v,.6),inner(v,-.6),inner(u,-.6),0x514254)
    }
    arch(0,y,.657,r,w,1.3,17);
    box(0,5.8,0,6.73,.48,1.03,0x797488);
    box(0,6.05,0,6.7,.16,1.34,0x563e47);
    for(let j=-15;j<=15;j++)box(j*.212,6.23,0,.204,.212,1.39,pick([0xb14f39,0x863945,0xba5840]));
    for(let j=-9;j<10;j++)ivy(j*.307,6.3,.72,.52+rnd()*1.29+(Math.abs(j)>6?.67:0));
    finish()
  }
  function barrel(x,z,size,y=0) {
    start('Tonel',x,y,z,rnd()*.9);
    const h=size,R=h*.4;
    if(!y)blocks.push([x-R,x+R,z-R,z+R]);
    disk(0,.018,0,R*1.66,R*1.65,0x160f24,.86);
    const N=14;
    for(let j=0;j<N;j++){
      const u=(j+.021)*2*PI/N,v=(j+.979)*2*PI/N,c=pick(wood);
      const pt=(t,f,k)=>p3(R*k*cos(t),h*f,R*k*sin(t));
      for(const [a,b,r,w] of [[0,.22,.82,.96],[.22,.5,.96,1],[.5,.78,1,.96],[.78,1,.96,.82]]){
        quad(pt(v,a,r),pt(u,a,r),pt(u,b,w),pt(v,b,w),c,0,.55+a*.44,.55+a*.44,.69+b*.55,.69+b*.55)
      }
    }
    cyl(0,h*.5,0,R*.805,h,R*.805,dark,N);
    for(const [t,r] of [[.054,.894],[.263,1.006],[.737,1.006],[.946,.894]]){
      cyl(0,h*t,0,R*r,.072*h,R*r,0x493b49,N);
      cyl(0,h*(t+.029),0,R*r*1.01,.008*h,R*r*1.01,0x987575,N);
      for(let j=0;j<7;j++){
        const a=(j+.25)*2*PI/7;
        shape(pebble,R*r*.982*cos(a),h*t,R*r*.982*sin(a),.014,.014,.014,0xb8906a);
      }
    }
    for(let j=-2;j<=2;j++)box(j*R*.28,h+.004,0,R*.261,.021,R*Math.sqrt(1.49-.29*j*j)*1.26,pick(wood));
    finish()
  }
  function crate(x,z,h,y=0){
    start('Caja de provisiones',x,y,z,(rnd()-.5)*.48);
    if(!y)blocks.push([x-h*.55,x+h*.55,z-h*.55,z+h*.55]);
    disk(0,.016,0,h*1.08,h,0x170e27,.86);
    box(0,h*.5,0,h*.966,h*.946,h*.966,0x482d36);
    for(let j=0;j<4;j++)local(0,0,0,j*PI/2,0,0,()=>{
      for(let i=-2;i<=2;i++)box(i*.187*h,h*.5,h*.49,h*.18,h*.938,.028,pick(wood));
      for(const s of [-1,1]){
        box(0,h*(.5+s*.444),h*.526,h,h*.106,h*.082,0xad6941);
        box(s*h*.44,h*.5,h*.52,h*.12,h*.806,h*.074,0x9a5737);
        for(const n of [-1,1])shape(pebble,n*h*.44,h*(.5+s*.444),h*.571,.019,.019,.01,metal)
      }
      beam(-h*.364,h*.141,h*.532,h*.364,h*.859,h*.532,h*.107,0x9e603a,.058*h);
    });
    for(let j=-2;j<=2;j++)box(0,h-.017,j*.185*h,h*.965,.041,h*.177,pick(wood));
    finish()
  }
  function sack(x,z,h){
    start('Saco',x,0,z);
    disk(0,.014,0,h*.75,h*.72,0x180f20,.82);
    cyl(0,h*.132,0,h*.454,h*.254,h*.358,0xbd8857,11);
    cyl(0,h*.342,0,h*.458,h*.171,h*.454,0xbe905d,11);
    for(let j=0;j<6;j++){
      const u=j*PI/3;
      beam(.44*h*cos(u),.425*h,.44*h*sin(u),.121*h*cos(u),.856*h,.121*h*sin(u),h*.042,0xb78459)
    }
    cyl(0,h*.642,0,h*.12,h*.45,h*.458,0xd6a267,11);
    cyl(0,h*.87,0,h*.145,h*.073,h*.148,0x704028,11);
    cyl(0,h*.968,0,h*.22,h*.14,h*.12,0xe5bf8f);
    blocks.push([x-h*.45,x+h*.45,z-h*.45,z+h*.45]);
    finish()
  }
  function bottle(x,y,z){
    const c=pick([0x216463,0x436347,0x6f3e3b]);
    cyl(x,y+.099,z,.062,.195,.064,c);
    cyl(x,y+.22,z,.026,.061,.063,c);
    cyl(x,y+.285,z,.026,.08,.026,c);
    cyl(x,y+.313,z,.034,.021,.034,c);
    cyl(x,y+.333,z,.021,.026,.02,wood[2]);
    cyl(x,y+.115,z,.063,.079,.065,0xcfaf7a)
  }
  function sign(s,z){
    start('Letrero del gremio',s*3.3,0,z,-s*PI/2);
    box(0,3.07,.97,.126,.112,1.72,metal);
    beam(0,2.52,.24,0,3.05,1.39,.053,metal);
    for(const a of [.88,1.56])box(0,2.9,a,.037,.52,.037,gold);
    box(0,2.47,1.21,.13,.683,1.11,dark);
    box(0,2.47,1.21,.14,.624,1.056,0xc8884a);
    box(0,2.47,1.21,.151,.566,.987,0x2c3d49);
    for(const d of [-1,1])local(d*.08,2.47,1.21,d*PI/2,0,0,()=>{
      const C=p3(0,0,.012);
      for(let j=0;j<8;j++){
        const u=j*PI*.25,v=u+PI*.25;
        const a=j%2?.066:.217,b=j%2?.217:.066;
        tri(C,p3(a*cos(u),a*sin(u),.012),p3(b*cos(v),b*sin(v),.012),0xffd782);
      }
      for(const l of [-1,1])shape(pebble,l*.33,0,.015,.038,.089,.026,0xe69942)
    });
    finish()
  }
  // Auras locales transparentes. No requieren un paso de posprocesado.
  const glowData=new Uint8Array(64*64*4);
  for(let j=0;j<4096;j++){
    const q=Math.hypot((j%64)-31.5,Math.floor(j/64)-31.5)/32;
    glowData.set([255,255,255,Math.round(255*Math.max(0,1-q)**2.7)],j*4)
  }
  const glow=new T.DataTexture(glowData,64,64,T.RGBAFormat);glow.needsUpdate=true;glow.magFilter=T.LinearFilter;
  function lantern([x,y,z,blue],j) {
    const s=Math.sign(x),length=3.3-Math.abs(x);
    start('Farol '+(j+1),x,y,z,-s*PI/2);
    box(0,.44,-length*.5+.12,.073,.076,length,metal);
    shape(pebble,0,.44,.151,.077,.097,.082,gold);
    beam(0,.039,.22-length,0,.44,-.24,.064,metal);
    box(0,.29,.176-length,.155,.744,.094,metal);
    cyl(0,.38,0,.027,.185,.027,gold);
    const main=blue?0x54ffe7:0xffb438,light=blue?0xcdfff9:0xfff4ac;
    cyl(0,.009,0,.18,.355,.146,main,6,1);
    cyl(0,.118,0,.186,.14,.174,light,6,1);
    cyl(0,.273,0,.056,.137,.253,metal,6);
    cyl(0,.194,0,.263,.026,.26,gold,6);
    cyl(0,-.178,0,.198,.046,.191,metal,6);
    cyl(0,-.243,0,.174,.093,.063,gold,6);
    cyl(0,-.322,0,.071,.1,0,main,6,1);
    for(let k=0;k<6;k++){
      const a=k*PI/3,b=a+PI/3;
      beam(.148*sin(a),-.166,.148*cos(a),.19*sin(a),.192,.19*cos(a),.018,metal);
      for(const u of [a,b])beam(.142*sin((a+b)/2),-.024,.142*cos((a+b)/2),.19*sin(u),.151,.19*cos(u),.011,metal)
    }
    for(const a of [-1,1]){
      const q=a*.168;
      beam(q,.51,-.33,q,.509,-.06,.023,gold);
      beam(q,.51,-.06,0,.329,0,.024,metal);
      beam(q,.51,-.33,0,.44,-.52,.023,metal)
    }
    const aura=new T.Sprite(new T.SpriteMaterial({map:glow,color:main,opacity:.54,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    aura.position.z=.18;aura.scale.setScalar(2.06);target.add(aura);
    if(j<2){
      const lamp=new T.PointLight(main,blue?2.23:4.68,3.5,1.68);lamp.position.z=.24;target.add(lamp)
    }
    finish()
  }

  const folds=[]
  function clothesline(z,h,angle){
    const sag=u=>h-.89*(1-u*u/8.41);
    for(let j=0;j<21;j++){
      const a=-2.94+j*.28,b=a+.28;
      beam(a,sag(a),z+a*angle,b,sag(b),z+b*angle,.021,dark)
    }
    for(let j=0;j<8;j++){
      const x=-2.45+j*.69,w=.38+rnd()*.24,d=.47+rnd()*.66,c=pick(paint);
      if(j===2||j===5)continue;
      for(const s of [-1,1])box(x+w*.4*s,sag(x+w*.4*s),z+(x+w*.4*s)*angle,.048,.124,.061,wood[0]);
      for(let u=0;u<6;u++){
        const pt=(i,f)=>{
          const t=x+w*(i/6-.5);
          return p3(t+f*.12,sag(t)-d*f,z+t*angle+sin(i*2.34)*.044*(f+.35)+f*.18);
        };
        for(const [a,b,col] of [[0,.81,c],[.81,.89,0xe8b572],[.89,1,c]]){
          const P=pt(u,a),Q=pt(u,b),R=pt(u+1,b),S=pt(u+1,a);
          folds.push([batch[0].p.length,[a,a,b,a,b,b,b,b,a,b,a,a]])
          quad(P,Q,R,S,col,0,.8,1,1,.8);quad(S,R,Q,P,col,0,.8,1,1,.8);
        }
      }
    }
  }
  function dressing(){
    start('Rastro de la ciudad');
    for(const s of [-1,1]){
      for(let j=0;j<43;j++){
        const z=-10.3+rnd()*27.1,x=s*(2.68+rnd()*.32);
        if(!((s===1?[-9.35,2.25,13.85]:[-9.35,-1.05]).some(u=>Math.abs(z-u)<.99)))plants(x,0,z,.106+.212*rnd());
        shape(pebble,x,.019,z,rnd()*.143,.056,.07+rnd()*.18,pick(leaf));
      }
      for(let j=0;j<102;j++){
        const x=s*(1.2+rnd()*1.75),z=-10+rnd()*27;
        if(j%3===0){
          const r=.019+rnd()*.04;
          shape(pebble,x,.008,z,r,.74*r,r*.94,pick(slate))
        } else {
          const v=(rnd()-.5)*.19,c=pick([0x825d38,0xcf7a3b,0xab7435,0x9aa658]);
          quad(p3(x-.07,.013,z-v),p3(x-.01,.019,z+.044),p3(x+.07,.016,z+v),p3(x+.03,.016,z-.042),c,2,.84);
        }
      }
    }
    for(const [x,y,z] of [[-2.3,.855,7.58],[-2.51,.855,7.71],[-2.37,.855,7.88],[2.88,.153,1.98],[2.73,.153,2.12],[2.4,0,-4.36],[-2.78,.153,-1.42]])bottle(x,y,z);
    for(const [x,z] of [[-2.88,.92],[2.76,-3.25],[-2.74,-6.21],[2.9,6.92],[-2.45,10.42]]){
      // Cristales nacidos en las junturas de los adoquines.
      for(let j=-1;j<=1;j++)local(x+j*.11,0,z+.061*j,0,j*.35,-j*.37,()=>{
        const h=j===0?.272:.168;
        cyl(0,h*.5,0,.052,h,.039,0x3ba6ae,5,1);
        cyl(0,h+.051,0,0,.102,.052,0x91fff1,5,1);
      });
      disk(x,.012,z,.54,.36,0x2196aa,.46)
    }
    for(const [x,z] of [[-1.92,10.42],[2.31,4.97],[-2.47,-4.62]]){
      for(let j=0;j<7;j++){
        const t=x+rnd()*.36,v=z+rnd()*.47;
        beam(t,.023,v,t+rnd()*.32,.021,v+rnd()*.56,.027,pick(wood));
      }
    }
    finish();start("Telas al viento");
    clothesline(10.25,5.06,.21);clothesline(3.45,4.97,-.16);clothesline(-6.95,5.29,.32);
    finish()
    const fabric=target.children[0].geometry,pos=fabric.attributes.position,rest=pos.array.slice()
    group.userData.flutter=time=>{
      for(const [i,weights] of folds)for(let j=0;j<weights.length;j++){
        const k=i+3*j,w=weights[j],phase=3.2*time+2.1*rest[k]+rest[k+2]*.3
        pos.array[k+2]=rest[k+2]+w*(.18*sin(phase)+.042*sin(3.1*phase))
        pos.array[k+1]=rest[k+1]+w*.06*(1+sin(phase-.8))
      }
      pos.needsUpdate=true;fabric.computeVertexNormals()
    }
  }
  // Luz polvorienta bajo el arco. El volumen se dibuja en bandas con
  // bordes de opacidad nula y recibe la iluminación del entorno.
  function shafts(){
    start('Luz del mediodía');
    for(const [x,z,w,intensity] of [[2.08,-10.33,.97,.19],[1.11,-9.89,.23,.18],[-.5,-9.86,.78,.082],[1.14,4.36,1.22,.024]]){
      const at=(a,b)=>p3(x-2.38*b+w*a*(.68+b),4.99-4.97*b,z+4.29*b);
      for(let j=0;j<4;j++){
        const y=j*.25,k=y+.25;
        const fade=t=>Math.sin(t*PI)*intensity;
        for(const d of [-1,1])quad(at(0,y),at(d,y),at(d,k),at(0,k),0xffe5af,2,fade(y),0,0,fade(k))
      }
    }
    finish();
    const ray=target.children[0];
    ray.geometry.computeVertexNormals();
    ray.material=new T.MeshLambertMaterial({transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false});
    ray.material.forceSinglePass=true;
  }
  // Un mesón al otro lado de la calle transversal remata el contracampo.
  function inn(){
    start('Mesón del molino',0,0,24.5,PI);
    box(0,-.09,3.25,24,.173,6.5,0x878395);
    for(let j=0;j<10;j++)for(let k=-5;k<=5;k++)
      box(k*.856+(j%2)*.372,-.048,.34+j*.648,.844,.106,.638,pick(slate));
    for(let j=-1;j<=1;j++)local(j*5.48,0,j===0?0:.54,0,0,0,()=>{
      const H=j===0?7.42:5.76;
      box(0,H*.5,-2.1,5.48,H,4.2,0xd9b086);
      box(0,1.36,-.046,5.46,2.72,.23,0x936150);
      entrance(0,.16,.63,true);
      for(const s of [-1,1]){
        entrance(s*1.74,.94,.468);
        box(s*2.56,H*.5,.15,.19,H,.3,dark);
        for(let y=3.16;y<H-1;y+=2){
          box(s*1.16,y+.65,.073,1.18,1.41,.098,dark);
          for(const a of [-1,1])box(s*1.16+a*.24,y+.65,.126,.422,1.23,.035,0xffd175,1);
          box(s*1.16,y+.76,.16,1.08,.064,.078,pick(wood));
          beam(s*1.77,y+.29,.064,s*2.55,y+1.55,.064,.122,dark)
        }
      }
      for(let y=2.86;y<H;y+=2)box(0,y,.14,5.48,.18,.34,dark);
      box(0,H*.5,.12,.15,H,.08,dark);
      beam(0,H-.3,.7,0,H+2,-2,5.5,0x803b41,.26);
      box(0,H-.31,.69,5.5,.165,.19,dark)
    });
    finish()
  }
  paving();
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)house(s,-8.1+i*5.8,5.8,i);
    blocks.push(s>0?[2.98,8,-11,18]:[-8,-2.98,-11,18])
  }
  portal(-10.27,false);portal(17.21,true);
  for(const item of [[-2.61,13.5,.92],[-1.94,12.87,.76],[2.43,10.6,1.12],[2.14,9.81,.86],[2.49,6.07,.91],[-2.47,5.22,1.08],[-2.1,4.51,.78],[-2.6,1.64,.82],[2.58,-1.63,.89],[2.51,-2.37,1.14],[-2.27,-4.11,1.08],[2.55,-6.05,.79],[2.12,-6.58,.77],[-2.38,-8.2,.88],[2.24,15.5,.98]])barrel(...item);
  for(const item of [[-2.47,7.71,.86],[-1.87,8.58,.71],[-2.62,8.62,.86],[-2.5,8.52,.64,.86],[2.46,3.63,.98],[2.51,3.57,.67,.98],[1.76,2.78,.66],[-2.52,-2.52,.88],[-2.49,-2.56,.63,.88],[-1.88,-2.96,.72],[2.45,-7.46,.81],[-2.57,14.82,.94]])crate(...item);
  for(const item of [[1.86,3.9,.52],[-1.87,5.5,.61],[2.1,-3.04,.55],[2.53,11.48,.61],[-2.49,-7.24,.73],[-2.02,7.05,.6]])sack(...item);
  start('Sombras de contacto');batch[2]=contact;finish();
  dressing();lamps.forEach(lantern);
  sign(-1,1.08);sign(1,-4.19);sign(1,9.49);
  inn();shafts();
  knocker.dispose();unit.dispose();pebble.dispose();shapes.forEach(g=>g.dispose());
}
