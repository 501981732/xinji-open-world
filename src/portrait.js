// The traveller's portrait is sculpted on the skull surface so the cheeks,
// nose, brow ridge and chin share normals. Coordinates below are in metres.
import {blend,tint} from './mesh.js'
import {patch,profile,cord,trace,seam,sides,SKIN,CLOTH,HAIR,GLASS,METAL} from './needle.js'
import {PI,TAU,abs,sin,cos,ease,clamp,min,max,mix} from './math.js'

const {exp,sqrt}=Math
const gauss=(x,s)=>exp(-(x*x)/(s*s))
const skull=[
 // height, width, front, back, colour
 [-.013,.009,-.079,-.052,.61],
 [-.009,.028,-.095,-.026,.77],
 [ .002,.043,-.102,-.004,.92],
 [ .018,.057,-.099, .029,.976],
 [ .037,.067,-.100, .064,.973],
 [ .053,.073,-.100, .086,.97],
 [ .072,.078,-.097, .097,.998],
 [ .085,.081,-.096, .104,1.036],
 [ .102,.081,-.094, .109,.963],
 [ .119,.081,-.098, .111,.98],
 [ .142,.080,-.097, .109,.939],
 [ .169,.077,-.090, .103,.88],
 [ .194,.068,-.073, .093,.86],
 [ .212,.046,-.047, .071,.821],
 [ .222,.012,-.016, .035,.75]]
const nose=[
 [.045,0,.005],[.054,.002,.006],[.0575,.008,.008],[.061,.017,.010],
 [.067,.0218,.011],[.073,.019,.0105],[.082,.015,.0098],
 [.097,.010,.0094],[.111,.005,.0097],[.123,.001,.012],[.144,0,.012]]
function features(x,y){
 const u=abs(x)
 const [tip,width]=profile(nose,y)
 const bridge=tip*gauss(x,width)+.0061*gauss(u-.0119,.0052)*gauss(y-.062,.0054)
 const socket=gauss(u-.032,.0183)*gauss(y-.101,.011)
 const cheek=gauss(u-.042,.026)*gauss(y-.079,.017)
 const brow=gauss(u-.033,.024)*gauss(y-.119,.0078)
 const mouth=gauss(u,.023)*gauss(y-.034,.014)
 const chin=gauss(u,.029)*gauss(y-.008,.011)
 const groove=gauss(x,.0026)*gauss(y-.048,.007)
 return bridge-.0036*socket+.0058*cheek+.0028*brow+.0029*mouth+.0021*chin-.001*groove
}
function zAt(x,y){
 const [w,front,back]=profile(skull,y)
 const side=abs(x)/w,cosine=sqrt(max(0,1-side*side))
 return (front+back+(front-back)*cosine**.829)*.5-features(x,y)
}
function face(m,p){
 m.kind=SKIN;m.on('head')
 const skin=p.skin
 // More edges around the eyes and nose, fewer at the nape.
 const around=88,high=57
 patch(m,around,high,(u,v)=>{
  const a=u*TAU-.67*sin(u*TAU)
  const h=-.013+.235*(v-.085*sin(v*TAU-PI))
  const [w,front,back]=profile(skull,h),f=cos(a)
  const x=sin(a)*w
  const z=f>0?(front+back+(front-back)*f**.829)*.5-features(x,h)*ease(0,.38,f):
   (front+back+(front-back)*f)*.5
  return [x,h,z]
 },(u,v,[x,y,z])=>{
  const a=abs(x),f=ease(.01,-.08,z)
  const shadow=gauss(y-.103,.013)*gauss(a-.031,.024)
  const cheek=gauss(y-.078,.016)*gauss(a-.043,.022)
  const beard=ease(.044,.007,y)*(.56+.45*ease(.026,.065,a))
  const heat=clamp(.19*cheek+.16*gauss(y-.064,.008)*gauss(a,.015))
  let base=blend(skin,0xb44836,heat*f)
  base=blend(base,0x604738,(.25*shadow+.133*beard+.185*gauss(y-.053,.003)*gauss(a,.014))*f)
  return tint(base,profile(skull,y)[3]*(.947+.092*f))
 },false,true)
 for(const s of sides){
  // The small alar fold and nostril are on the underside of the nose.
  const x=s*.0096,y=.0594
  m.ellipsoid(x,y,zAt(x,y)+.00021,.0036,.00109,.00173,0x874838,11,5,s*.33)
  const ear=tint(skin,.953)
  m.ellipsoid(.079*s,.081,-.003,.0128,.0272,.0159,ear,17,12,.146*s)
  m.ellipsoid(.089*s,.081,-.003,.0048,.0182,.011,blend(skin,0x902d21,.386),14,8,.143*s)
  cord(m,trace(17,t=>{
   const a=-.53+4.813*t
   return [.0901*s,.082+.0207*sin(a),-.003-.0119*cos(a)+.004*sin(a)]
  }),t=>.00121+.0018*sin(t*PI),tint(ear,1.037),6)
  cord(m,[[s*.093,.069,-.005],[s*.094,.08,.001],[s*.093,.092,-.004]],.0019,ear)
  m.ellipsoid(s*.092,.077,-.012,.0028,.0054,.0047,ear,9,5)
 }
}
function lips(m,p){
 const line=u=>.0333+.0021*u*u+.00041*sin(u*PI)-.00058*gauss(u,.26)
 const dark=blend(p.skin,0x661f25,.75),lip=blend(p.skin,0xb4514c,.646)
 for(const top of [true,false]){
  patch(m,28,5,(u,v)=>{
   const t=2*u-1,x=t*.0235
   const h=top?.0046+.0013*gauss(abs(t)-.26,.19)-.0012*gauss(t,.17):-.0062
   const fade=(1-t*t)**.882,y=line(t)+h*v*fade
   return [x,y,zAt(x,y)-(.00183+.00147*sin(v*PI))*(1-.62*v)*fade-.00047]
  },(u,v)=>blend(dark,blend(lip,p.skin,ease(.65,1,v)*.864),ease(0,.36,v)*(top?.776:1)),!top)
 }
 cord(m,trace(22,i=>{
  const t=i*2-1,x=.02346*t,y=line(t)
  return [x,y,zAt(x,y)-.00221*(1-t*t)-.00061]
 }),i=>.00039+.00031*sin(i*PI),0x743b31,5)
}
function eyes(m,p,s){
 // q runs from the inner to the outer eye corner on either side.
 const xAt=q=>s*(.0315+.0163*q)
 const line=q=>.1004+.00134*q+.00043*sin(PI*q)+s*.00031
 const f=q=>max(0,1-q*q)**.74
 const high=q=>line(q)+f(q)*(.00528-.00109*q)
 const low=q=>line(q)-f(q)*(.00342+.00021*q)
 const eyeZ=(q,y)=>zAt(xAt(q),y)-.00088-.00234*f(q)*gauss(y-line(q),.0075)
 m.on('head','blink',()=>1);m.kind=GLASS
 patch(m,26,6,(u,v)=>{
  const q=u*2-1,y=mix(low(q),high(q),v)
  return [xAt(q),y,eyeZ(q,y)]
 },(u,v)=>tint(0xffefe2,(.76+.22*sin(PI*u))*(1-.293*ease(.47,1,v))),s<0)
 // Both lids clip the iris; looking from the side never reveals a sphere.
 const irisRadius=.00618,ix=.03124-s*.00023,iy=line(0)+.00062
 patch(m,20,14,(u,v)=>{
  const t=u*2-1,x=ix+irisRadius*t,q=(x-.0315)/.0163
  const r=irisRadius*sqrt(max(0,1-t*t))
  const y=mix(max(low(q),iy-r),min(high(q),iy+r),v)
  return [s*x,y,eyeZ(q,y)-.00025]
 },(u,v,[x,y])=>{
  const r=Math.hypot(abs(x)-ix,y-iy)/irisRadius
  return blend(0x21191b,0x7b4828,ease(.46,.68,r)*ease(1,.784,r)*ease(.004,-.004,y-iy))
 },s<0)
 const q0=(ix-.0315+s*.00172)/.0163
 m.ellipsoid(xAt(q0),iy+.00151,eyeZ(q0,iy+.00151)-.00048,.00114,.00114,.00038,0xfffbf1,9,5)
 m.kind=SKIN
 const ridge=tint(p.skin,.897),shadow=blend(p.skin,0x753d32,.64)
 for(const top of [true,false]){
  patch(m,24,4,(u,v)=>{
   const q=u*2-1,x=xAt(q),start=top?high(q):low(q)
   const y=start+v*f(q)*(top?.0038:-.0026)
   return [x,y,mix(eyeZ(q,start)-.00073,zAt(x,y)-.0004,v)+sin(v*PI)*-.00047]
  },(u,v)=>blend(top?0x392121:shadow,ridge,ease(0,.56,v)),top?s<0:s>0)
 }
 cord(m,trace(23,i=>{
  const q=-.989+i*2.05,y=high(q)
  return [xAt(q),y,eyeZ(q,y)-.00082]
 }),i=>.00033+.00072*sin(PI*i)**.7,0x382324,5)
 m.on('head')
 // Tapered brows. A soft lower edge and separate fine hairs keep the inner
 // corners continuous when the expression is seen obliquely.
 const arch=u=>.1187+.0041*sin(u*PI*.998)-.0029*u*u+.00062*s
 const brow=u=>.00383*ease(-.21,.16,u)*(1-.88*ease(.47,1,u))
 m.kind=HAIR
 patch(m,24,5,(u,v)=>{
  const x=s*(.012+.045*u+(v-.5)*.00188),y=arch(u)+(2*v-1)*brow(u)
  return [x,y,zAt(x,y)-.00108-.00064*sin(v*PI)]
 },(u,v)=>blend(0x382723,0x684435,.61*(v**3+ease(.7,1,u))),s<0)
 for(let k=0;k<13;k++){
  const u=k/15+.02,x=s*(.012+.045*u),y=arch(u)
  const start=[x,y-.73*brow(u),zAt(x,y-.73*brow(u))-.0018]
  const X=x+s*(.001+.003*u),Y=y+1.035*brow(u)
  m.tube(...start,X,Y,zAt(X,Y)-.00136,.00048,0x291e1d,.000121,4)
 }
}

function hair(m){
 m.on('head');m.kind=HAIR
 // Tucked behind the ears with a short taper at the nape.
 const root=0x221e21,light=0x44302b
 const start=.86
 const point=(a,v,lift=0)=>{
  const d=abs(a-PI)
  const t=PI-d
  const low=.042+.057*gauss(t-1.58,.352)+.024*gauss(t-1.972,.39)+.081*gauss(t-.73,.3)+
   .018*gauss(t-1.2,.295)+.0026*sin(a*33)+.0016*sin(a*55)
  const y=mix(low,.183,v),w=sin(v*PI)
  const [rx,z1,z2]=profile(skull,y),f=cos(a)
  const r=.0016+.005*w+.001*v+lift-.002*ease(.136,.15,y)
  return [(rx+r)*sin(a),y,(z1+z2)/2-(z2-z1)/2*(f<0?f:f**.829)-r*f]
 }
 patch(m,56,8,(u,v)=>point(start+(TAU-2*start)*u,v),
  (u,v)=>blend(root,light,.31+.17*cos(130*u+3.48*v)+.23*(1-v)))
 for(let j=0;j<44;j++){
  const a=start+.037+j*(TAU-2*start-.078)/43
  const k=.096*sin(a)+.016*cos(33*a)
  const lift=.00154+.00132*sin(j*5)**2
  patch(m,4,5,(u,v)=>{
   const b=a-k*(1-v)**1.5+(u-.5)*.139*(.14+sin(v*2.71))
   const p=point(b,v*.669,lift*sin(PI*u))
   p[1]-=(.0017+.0074*sin(j*2.34)**2)*(1-v)**3
   return p
  },(u,v)=>blend(root,light,.23+.17*sin(j*1.67)+.27*sin(u*PI)))
 }
 for(const s of sides){
  for(let i=0;i<12;i++){
   const a=.49+.051*i,b=i===0?.035:.108+.036*cos(i*9)
   const t=.017*sin(i*7)
   const x=u=>s*sin(a-b*(1-u))*(.079+u*.0051)
   const y=u=>.151-.008*sin(a*2.98)-t*.39+.028*u+.008*(1-u)**2
   cord(m,trace(5,u=>[x(u),y(u),zAt(x(u),y(u))-.002-sin(u*PI)*.0026]),
    u=>.00047+.0027*u,blend(root,light,.11+.21*(i%2)),5)
  }
 }
}
function baseball(m,p){
 m.kind=CLOTH
 const red=p.cap,edge=0x952d1e,thread=0xffbd77,cream=0xffedd5
 // Six curved gores, rear keyhole and a separate fabric covered visor.
 const crown=(a,t,k=0)=>{
  const f=cos(a),u=t*PI/2,h=sin(u)
  const low=.144+.002*f+.0027*f*f
  const r=(.013*sin(6*a+PI/2)*sin(PI*t)+1)*max(.0001,cos(u))**.677
  return [(.095*r+k)*sin(a),low+(.084+.0034*f)*h,.005-(.119*r+k)*f+.008*t]
 }
 const bottom=a=>.176*sqrt(max(0,1-(abs(a-PI)/.42)**2))
 patch(m,72,11,(u,v)=>crown(TAU*u,mix(bottom(TAU*u),1,v)),(u,v)=>{
  const a=u*TAU
  return tint(red,(.86+.135*cos(6*a))*(.76+.25*ease(0,.12,v)+.043*sin(PI*v)))
 },false,true)
 for(const s of sides){
  // Perimeter binding terminates on each side of the adjustment strap.
  cord(m,trace(25,t=>crown(s*t*(PI-.415),0,.0001)),.00248,edge)
  seam(m,t=>crown(s*t*(PI-.424),.035,.00055),37,0xf89667,.00046)
 }
 for(let j=0;j<6;j++){
  const a=(j+.5)*TAU/6
  cord(m,trace(12,t=>crown(a,.99*t,.00016)),.00086,edge,5)
  const pos=crown(j*TAU/6,.525,.00042)
  m.ellipsoid(...pos,.00388,.0031,.00388,edge,9,5)
  m.ellipsoid(...crown(j*TAU/6,.525,.00186),.00254,.00227,.00255,0x622417,8,4)
 }
 m.ellipsoid(0,.229,.013,.0112,.0046,.0112,edge,14,6)
 cord(m,trace(22,t=>{
  const d=PI*t
  return crown(PI-.42*cos(d),.176*sin(d),.00077)
 }),.00208,edge)
 const tab=(u,v)=>{
  const a=PI-.479+.958*u
  const [x,,z]=crown(a,.011,.0012)
  return [x,.14+.0132*v,z]
 }
 patch(m,16,3,tab,(u,v)=>tint(edge,.924+v*.219))
 for(let j=0;j<5;j++){
  const pos=tab(.12+.109*j,.5)
  m.ellipsoid(pos[0],pos[1],pos[2]+.0003,.0022,.0022,.00114,0x4e201e,9,5)
 }
 m.kind=METAL
 const buckle=tab(.733,.5)
 for(let j=-1;j<=1;j+=2){
  const [x,y,z]=buckle
  m.tube(x-.0088,y+j*.007,z+.002,x+.0088,y+j*.007,z+.0075,.00139,0xd3a567)
  m.tube(x+j*.0088,y-.007,z+.00472+j*.00275,x+j*.0088,y+.007,z+.00472+j*.00275,.00139,0xd3a567)
 }
 const peak=(u,v,k=0)=>{
  const q=2*u-1
  return [.084*q*(1-.068*v+.05*sin(v*PI)),.151-.016*q*q-.006*v+.0014*sin(PI*v)+k,
   -.045-.018*(1-q*q)-v*(.029+.091*sqrt(max(0,1-q*q)))]
 }
 m.kind=CLOTH
 patch(m,36,7,(u,v)=>peak(u,v),red)
 patch(m,36,4,(u,v)=>peak(u,v,-.0057),0x7d2b22,true)
 patch(m,36,3,(u,v)=>peak(u,1,-.0057*(1-v)),(u,v)=>v>.42?red:edge)
 for(const u of [0,1])patch(m,8,2,(t,v)=>peak(u,t,-.0057*(1-v)),edge,u===1)
 cord(m,trace(36,u=>peak(u,1,-.0042)),.00074,thread,5)
 seam(m,t=>peak(.04+.92*t,.914,.00039),39,0xff9873,.00044)
 for(const off of [-.047,.047]){
  patch(m,4,6,(u,v)=>crown(off+(v-.5)*.091+(u-.5)*.046,.124+v*.122,.00155),cream)
 }
}

export function portrait(m,p){
 face(m,p);lips(m,p)
 for(const s of sides)eyes(m,p,s)
 hair(m);baseball(m,p)
 m.kind=CLOTH
}
