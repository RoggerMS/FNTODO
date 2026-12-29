import {V,at,PI,sin,cos} from './market.js'

export function finalCamera(c,key,p,u){
 const {A,B,D,m,kit,bridge:{show},theatre,end:{book,rope,publicSet},shot,cam,own,path}=c
 const {child,mom,toy,baby,basket}=publicSet
 const [kid,heckler,mother,son,friend,niece,gran]=theatre.spectators
 const head=a=>at(a.head),h=head(A),d=head(show.daro.a),k=head(child)
 const z=p*p*(3-2*p)
 const close=(v,x,y,depth,fov=43,dy=-.053)=>shot(v.clone().add(V(x,y,depth).multiplyScalar(1.04-.086*z)),v.clone().add(V(0,dy,0)),fov)
 const face=(a,r=1.5,fov=43,offset=.17,dy=-.06)=>{
  const eye=at(a.root,offset,0,r),target=head(a)
  eye.y=target.y+.077
  target.y+=dy
  shot(eye.lerp(target,.078*z),target,fov)
 }
 switch(key){
 case 'scriptBoy':return close(head(kid),.52,.153,-1.06,43)
 case 'lira':return close(head(D),.593,.39,1.137,52,-.12)
 case 'script':return shot(at(book,0,.03,.532),at(book,0,-.016,0),39)
 case 'teo':return close(head(B),.45,.133,-1.53,48,-.132)
 case 'basket':return close(path(at(basket),head(theatre.spectators[7]),.57),.07,.29,-1.28,64)
 case 'hat':return close(V(-34.13,.689,-30.31),-.57,.535,-.72,46,-.078)
 case 'rope':return close(at(rope,0,1.377,0),.262,.324,.55,47,0)
 case 'signal':return close(at(show.daro.a.right.grasp),.117,.053,-.684,41,.062)
 case 'whisper':return close(path(h,d,.56),-.011,.343,-1.62,48,-.09)
 case 'pocket':return close(at(A.pocket),-.56,.19,.671,39,0)
 case 'pair':return close(path(h,d,.5),.114,.324,2.23,47,-.258)
 case 'wide':case 'rewind':return cam(-31.29+.56*z,2.93,-26.42,V(-31.54,1.52,-31.23),48)
 case 'daro':return close(d,.693,.233,1.87,48,-.179)
 case 'knocks':return close(at(kit.shield),-.784,.28,.727,45,.021)
 case 'knight':case 'rewindBoy':return close(k,-.207,.142,-1.432,50,-.123)
 case 'freeze':case 'helmet':return close(k,-.435,.148,-1.41,key==='freeze'?40-5*z:43,-.004)
 case 'toy':return close(at(toy,0,.14,0),-.414,.094,-.799,49,.04)
 case 'family':return close(path(k,head(mom),.48),-.398,.181,-1.434,42,-.087)
 case 'crowd':return cam(-30.85-.65*z,2.18,-29.96,V(-31.24+.72*z,1.03,-27.2),61)
 case 'block':return close(path(at(kit.shield),h,.44),.18,.577,2.244,48,-.06)
 case 'embrace':return close(path(head(mother),head(son),.59),-.393,.211,-1.49,52,u>164?-.312:-.086)
 case 'heckler':return close(head(heckler),-.128,.069,-1.084,58,-.025)
 case 'elf':return face(m.elf,1.82,49)
 case 'rabbit':return close(path(head(niece),head(gran),.32),-1.34,.295,-1.85,54)
 case 'vendors':return close(path(...m.porters.map(head),.5),-1.305,.284,-1.89,48)
 case 'orbit':{
  const a=-.69+2.87*z
  return close(h,1.57*sin(a),.356+.27*sin(z*PI),1.57*cos(a),47,-.025)
 }
 case 'knot':return shot(at(A.head,.187,.223,-1.397),at(show.knot),39)
 case 'gloves':return close(path(at(A.left.grasp),at(A.right.grasp),.5),-.83,.34,.67,41,0)
 case 'baby':return close(at(baby.g,0,.089,.04),-.322,.117,-.62,39,.003)
 case 'cradle':return close(path(head(friend),at(baby.g),.52),-.735,.149,-1.073,48,-.047)
 case 'hood':return shot(at(A.head,.89,-.032,.99),at(A.head,.21,-.112,.17),42)
 case 'survey':return own(path(d,V(-33,1.27,-26),z),65)
 case 'side':return cam(-30.76,2.34,-31.591,head(D),43)
 case 'search':return own(path(head(mom),head(B),z),52-14*z)
 case 'reverse':return cam(-29.82,2.58,-31.99,path(head(B),h,.56),48)
 case 'push':return close(h,-.483,.12,1.589-.158*z,46,.023)
 case 'traveler':return close(h,-.71,.156,1.51,53,.003)
 default:throw Error('Plano sin cámara: '+key)
 }
}
