import * as T from 'three'
import {PI,TAU,cos,sin,sqrt,abs,mix,min,max,clamp,ease} from './math.js'
import {Kit,col,canvas,tex,white} from './mesh.js'
import {Human,reach} from './human.js'

// Original four-door car for the shared-ride stories. All parts live in the
// vehicle frame, +x is the passenger side, -z is the nose. Metres.
const dark=0x111821,seal=0x151b25,grey=0x475465,alloy=0xb5bcc2,bright=0xe6ebed,glass=0x31465b
const sides=[-1,1],hinge=.061,edge=1.081,nose=-2.404,tail=2.373,axle=[-1.453,1.399]
const width=z=>.924+.024*cos(z*1.08)+.032*ease(.81,1.28,abs(z))-.046*ease(1.55,2.38,abs(z))-.162*ease(2.073,2.478,abs(z))
const shoulder=z=>.921+.093*z/3+.058*ease(-1.78,-.04,z)+.012*sin(z*1.56)-.166*ease(1.969,2.625,-z)-.055*ease(2.114,2.49,z)
const arch=z=>{
 const d=min(abs(z-axle[0]),abs(z-axle[1]))
 return d<.388?.322+sqrt(max(0,.388**2-d*d)):.322-.149*ease(.388,.447,d)
}
function panel(m,func,n,h,c=white){
 const start=m.p.length/3,color=col(c),width=n+1
 for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/h,a=func(u,v),k=start+j*width+i
  m.vertex(a,[0,0,0],color,u,v)
  if(i&&j)m.index.push(k-width-1,k-1,k,k-width-1,k,k-width)
 }
}
function bead(m,start,end,n,fn,r,c,N=6){
 let a=fn(start)
 for(let i=1;i<=n;i++){
  const b=fn(mix(start,end,i/n));m.tube(...a,...b,r,c,r,N)
  a=b
 }
}
function sideX(z,y){
 const q=clamp(y/shoulder(z))
 return width(z)*(.915+.082*sin(PI*(q-.044))+.057*q-.03*ease(.817,1,q))+.022*ease(.793,.837,q)*(1-ease(.837,.978,q))-.117*ease(1.81,2.429,abs(z))*ease(.429,.173,y)
}
const skin=(s,z,y,w=0)=>[s*(sideX(z,y)+w),y,z]

function skinSide(k,s,a,b){
 const m=k.get('body'),f=k.get('trim'),steel=k.get('alloy')
 const side=(z,v)=>skin(s,z,mix(arch(z),shoulder(z),v))
 panel(m,(u,v)=>side(mix(a,b,u),v),Math.ceil((b-a)*58),19)
 const n=Math.ceil((b-a)*12)
 bead(f,a,b,n,z=>side(z,0),.019,seal)
 for(const z of axle)if(z>=a-.318&&z<=b+.318){
  // A properly cut circular wheel well with an inner shadow liner.
  const low=max(a,z-.435),high=min(b,z+.435)
  if(high<=low)continue
  panel(f,(u,v)=>{
   const z=mix(low,high,u),p=side(z,0)
   return [p[0]-s*v*.31,p[1]-.022*v,z]
  },44,1,dark)
  bead(m,low,high,48,z=>skin(s,z,arch(z)+.035,.001),.022,white)
 }
 if(a<.81&&b>-.821){
  const x0=max(a,-.999),x1=min(b,.999)
  bead(f,x0,x1,15,z=>skin(s,z,.212,.011),.039,dark)
  bead(steel,x0,x1,11,z=>skin(s,z,.242,.024),.009,bright)
 }
 const l=max(a,-1.157),r=min(b,1.446)
 if(r>l){
  bead(steel,l,r,22,z=>skin(s,z,shoulder(z)-.007,.008),.012,bright)
  bead(f,l,r,22,z=>skin(s,z,shoulder(z)-.024,.002),.009,seal)
 }
}
// Back window edge of the front door and hinge edge of the rear door.
function passengerSide(k,s,rear,glassSmoked){
 const f=k.get('trim'),c=k.get('body'),m=k.get('alloy'),window=k.get('clearCab')
 const t0=rear?hinge:-1.047,t1=rear?edge:.026
 if(rear)skinSide(k,s,t0,t1)
 for(const z of [t0,t1]){
  const start=arch(z)+.016
  bead(f,start,shoulder(z),17,y=>skin(s,z,y,.004),.00621,dark)
  if(rear)panel(f,(u,v)=>skin(s,z,mix(start,shoulder(z),v),-u*.087),1,10,seal)
 }
 const roof=(u,v)=>{
  const low=mix(t0,t1,u),high=rear?mix(.059,.86,u):mix(-.467,.024,u)
  const z=mix(low,high,v)
  const y=mix(shoulder(low),rear?1.48-.018*u-.093*u*u*u:1.439+.047*u,v)
  const x=mix(sideX(low,shoulder(low))-.008,.718-(rear?.014*u:0),v)+.024*sin(v*PI)
  return [x*s,y,z]
 }
 panel(window,roof,18,7,glassSmoked?0x213543:glass)
 for(const v of [0,1])bead(f,0,1,14,u=>roof(u,v),.024,dark)
 for(const u of [0,1])bead(f,0,1,8,v=>roof(u,v),.032,dark)
 bead(m,0,1,12,u=>roof(u,1),.015,bright)
 const z=t1-.195,y=shoulder(z)-.138,x=sideX(z,y)*s
 f.ellipsoid(x,y,z,.031,.04,.125,0x212d38,16,7)
 c.ellipsoid(x+.024*s,y+.007,z,.03,.021,.108,white,16,7)
 m.box(x+.053*s,y+.011,z,.013,.014,.178,bright)
 if(rear){
  panel(f,(u,v)=>{
   const z=mix(t0+.014,t1-.014,u),y=mix(arch(z)+.013,shoulder(z)-.038,v)
   return [s*(sideX(z,y)-.085),y,z]
  },20,5,dark)
  f.box(s*.82,.736,.596,.108,.097,.75,grey)
  f.box(s*.816,.816,.4,.107,.022,.157,alloy)
  m.tube(s*.777,.712,.626,s*.777,.721,.394,.008,alloy)
  f.box(s*.846,.937,.584,.094,.061,.948,dark)
 }
}
function roofline(k,s){
 const f=k.get('trim'),body=k.get('body'),m=k.get('alloy')
 // Welded pillars, with the quarter light set in the rear pillar.
 f.box(s*.806,.652,.043,.116,.686,.061,dark)
 f.tube(s*.866,.987,.04,s*.7,1.484,.045,.052,dark,.051)
 body.tube(s*.883,.929,-1.122,s*.696,1.46,-.472,.052,white,.063,10)
 f.tube(s*.867,.866,-1.152,s*.687,1.406,-.513,.048,dark,.038,10)
 panel(body,(u,v)=>{
  const z=mix(mix(1.086,1.682,u),mix(.833,1.027,u),v)
  const x=mix(mix(.889,.864,u),.693,v)+.022*sin(v*PI)
  return [s*x,mix(shoulder(z)-.012,1.395-.047*u+.086*sin(PI*u),v),z]
 },15,5)
 f.tube(s*.891,1.013,1.128,s*.694,1.382,.884,.027,seal)
 panel(k.get('clearCab'),(u,v)=>[s*(.899-v*.142),mix(1.018,1.293,v),mix(1.114+u*.244,.946,v)],6,4,glass)
 m.tube(s*.893,1.013,1.12,s*.901,1.013,1.34,.009,alloy)
 // Folding mirror, repeater and reflector.
 f.tube(s*.87,.96,-.871,s*1.009,1.012,-.801,.048,dark,.036)
 body.ellipsoid(s*1.02,1.047,-.809,.115,.064,.089,white,20,8)
 f.ellipsoid(s*1.024,1.032,-.77,.113,.06,.07,seal,18,8)
 m.ellipsoid(s*1.027,1.04,-.739,.102,.045,.048,0x7293a4,14,6)
 m.tube(s*.975,1.041,-.893,s*1.111,1.041,-.863,.007,bright)
}
function mainPanels(k){
 const b=k.get('body'),w=k.get('clearCab'),f=k.get('trim')
 panel(b,(u,v)=>{
  const z=mix(nose,-1.074,u),j=v*2-1
  return [j*width(z)*.956,shoulder(z)+.08*(1-j*j)+.024*cos(j*4.3)+.027*(1-u),z]
 },36,30)
 panel(b,(u,v)=>{
  const z=mix(1.542,tail,u),j=v*2-1
  return [j*width(z)*.957,shoulder(z)+.058*(1-j*j)+.033*u,z]
 },18,19)
 const roof=(u,v)=>{
  const z=mix(-.498,.932,u),j=v*2-1
  return [j*(.727-.016*u),1.564-.058*j*j-.064*(1-u)**5-.108*u**5,z]
 }
 panel(b,roof,35,29)
 for(const s of sides){
  const fn=(u,v)=>{
   const j=u*2-1
   const y=mix(s<0?.941:1.021,roof(s<0?0:1,u)[1],v)+.048*sin(v*PI)+.016*(1-j*j)
   const z=mix(s<0?-1.179:1.707,s<0?-.496:.929,v)+s*.059*(1-j*j)*sin(v*PI)
   return [j*mix(s<0?.858:.846,s<0?.711:.698,v),y,z]
  }
  panel(w,fn,28,12,s>0?0x243341:glass)
  for(let j of [0,1]){
   bead(f,0,1,14,t=>fn(t,j),.021,dark)
   bead(f,0,1,11,t=>fn(j,t),.026,dark)
  }
  if(s>0)for(let j=1;j<=8;j++)bead(f,.046,.954,14,u=>fn(u,.055+.095*j),.00127,0x77634e,3)
 }
 for(const s of sides){
  skinSide(k,s,nose,hinge)
  skinSide(k,s,edge,tail)
  passengerSide(k,s,false)
  roofline(k,s)
  // Front and rear glass seals, hood shut lines and rear fender fins.
  bead(f,nose+.16,-1.188,21,z=>{
   const j=.755+.124*(z-nose)
   return [s*j*width(z)*.956,shoulder(z)+.08*(1-j*j)+.024*cos(j*4.3)+.027*(-1.074-z)/1.33+.004,z]
  },.004,dark)
  b.tube(s*.884,shoulder(1.56),1.56,s*.714,1.392,.942,.085,white,.049,10)
  b.tube(s*.702,1.495,.009,s*.698,1.395,.921,.039,white,.065,10)
  b.tube(s*.699,1.455,-.475,s*.712,1.5,.027,.047,white,.039,10)
 }
 // Roll the deck lids down onto the shoulder to keep the body watertight.
 for(const s of sides){
  for(const back of [true,false]){
   const j=back?1.542:nose,l=back?tail:-1.074
   panel(b,(u,v)=>{
    const z=mix(j,l,u),y=shoulder(z)
    const endY=y+(back?.033*u:.024*cos(4.3)+.027*(1-u))
    const x0=sideX(z,y)
    return [s*mix(x0,width(z)*(back?.957:.956),v),mix(y,endY,v),z]
   },30,1)
   // Dark shut line along the deck at the quarter panel.
   if(back)bead(f,1.684,tail,12,z=>{
    const t=.84+.102*(z-1.681)
    return [s*t*width(z)*.957,shoulder(z)+.058*(1-t*t)+.033*((z-1.542)/(tail-1.542)),z]
   },.004,seal)
  }
  bead(f,.197,.975,24,y=>skin(s,.044,y,.003),.009,dark)
  const gap=(u,v)=>{
   const z=mix(.027,.061,u),y=mix(.193,shoulder(z),v)
   return skin(s,z,y,-.002)
  }
  panel(b,gap,2,15)
  for(let j=0;j<=1;j++)bead(f,0,1,9,u=>gap(u,j),.008,dark)
 }
 b.pole(.075,1.53,.658,.049,.086,seal,.005,7)
}


function bumpers(k){
 const b=k.get('body'),f=k.get('trim'),a=k.get('alloy'),led=k.get('running'),brake=k.get('brake')
 for(const dir of sides){
  const fore=dir<0,z=fore?nose:tail,h=shoulder(z),w=width(z)
  const end=(x,y,over=0)=>{
   const t=min(1,abs(x)/(.956*w))
   const d=(1-t*t)*(.065+.048*ease(.714,.475,y))-.117*ease(.416,.173,y)-.028*ease(.512,.457,y)*(1-ease(.457,.371,y))
   return [x,y,z+dir*(d+over)]
  }
  const edgeTop=t=>h+(fore?.08*(1-t*t)+.024*cos(t*4.3)+.027:.058*(1-t*t)+.033)
  panel(b,(u,v)=>{
   const t=2*u-1,y=mix(.172,edgeTop(t),v)
   const X=sideX(z,y)+(.956*w-sideX(z,y))*v**9
   const p=end(t*X,y)
   p[2]=mix(p[2],z,v**5)
   return p
  },50,19)
  for(const s of sides){
   panel(b,(u,v)=>{
    const y=mix(.172,edgeTop(1),v),x=sideX(z,y)
    const p=end(s*(x+(.956*w-x)*v**9),y)
    return [mix(s*x,p[0],u),y,mix(z,p[2],u)]
   },2,18)
   // Flush vertical corner vents and their slim reflectors.
   const vent=(u,v)=>end(s*(.539+.113*u+.041*v),.247+.193*v,.012)
   panel(f,vent,6,7,dark)
   for(const y of [.21,.41,.61,.81])bead(a,.06,.94,5,u=>vent(u,y),.005,grey)
   bead(f,.07,1,7,t=>vent(1,t),.016,seal)
   bead(fore?led:k.get('rear'),.12,.95,5,t=>vent(t,.956),.011,fore?0xdfeaff:0xc7190a)
   // The outer end of each lens wraps the corner.
   const lens=(u,v,w=0)=>{
    const pos=fore?.545:.815
    const X=mix(fore?.327:.18,.843,u)
    const top=pos+.083*u+.106-.025*u*u
    const y=top-(fore?.093:.113)*(1-.46*u)*v
    const P=end(X*s,y,w+.028)
    const Z=mix(P[2],z-dir*.291,ease(.676,.898,X))
    const xx=sideX(Z,y)
    return [mix(X,xx+.011+w,ease(.659,.848,X))*s,y,Z]
   }
   panel(f,lens,36,5,0x141c29)
   bead(a,0,1,32,u=>lens(u,0,.004),.009,bright)
   bead(fore?led:k.get('rear'),0,.99,36,u=>lens(u,.333,.009),.013,fore?0xeaf9ff:0xfe2611)
   bead(fore?led:brake,.147,.957,32,u=>lens(u,.86,.009),.008,fore?0xdfedfa:0xef0900)
   for(let j=0;j<6;j++){
    const t=.262+j*.097
    bead(fore?a:brake,.319,.904,4,v=>lens(t+v*.046,v,.008),.011,fore?0xabb8c9:0xf02716)
   }
   bead(k.get('signal'),.537,.963,19,u=>lens(u,.617,.012),.009,0xff9203)
   if(!fore){
    a.tube(s*.53,.196,2.32,s*.53,.201,2.426,.053,alloy,.053,15,true)
    f.tube(s*.53,.2,2.415,s*.53,.201,2.428,.042,dark,.042,15,true)
    f.tube(.568*s,.214,2.41,.695*s,.238,2.376,.023,dark)
   }
  }
  bead(f,-.631,.631,33,x=>end(x,.194,.021),.037,seal)
  bead(a,-.631,.631,29,x=>end(x,.221,.021),.008,bright)
  if(fore){
   const inlet=(u,v,add=.018)=>end((2*u-1)*(.482-.089*v-.059*v**7),.261+.369*v,add)
   panel(f,inlet,23,6,dark)
   for(const u of [0,1])bead(a,0,1,9,v=>inlet(u,v),.014,bright)
   for(let j=0;j<9;j++)bead(a,.011,.989,18,u=>inlet(u,(j+.5)/9,.023),.0057,j===8?bright:grey)
   bead(a,0,1,16,u=>inlet(u,1),.009,bright)
  }else{
   bead(f,-.305,.305,20,x=>end(x,.875,.019),.042,seal)
   bead(k.get('rear'),-.333,.333,26,x=>end(x,.886,.062),.009,0xfe1a0e)
   bead(a,-.494,.494,24,x=>end(x,.658,.018),.008,bright)
   bead(f,-.468,.468,22,x=>end(x,.256,.014),.044,dark)
   for(let j=-3;j<=3;j++)f.box(.091*j,.202,2.403,.019,.081,.06,seal)
   const valance=(u,v)=>end((u*2-1)*(.607-.033*v),.174+.131*v,.029)
   panel(f,valance,24,5,0x191e21)
   bead(a,.006,.994,24,u=>valance(u,1),.007,alloy)
   for(let s of sides){
    bead(f,0,1,18,u=>end(s*(.486-.172*u**4),.836-.43*u,.004),.004,seal)
    bead(f,0,1,7,u=>end(s*.318*u,.405,.004),.005,seal)
    for(let x of [.352,.572])f.tube(...end(s*x,.367,.001),...end(s*x,.367,.009),.012,0x526677,.012,8,true)
   }
   brake.box(0,1.345,1.096,.37,.027,.061,0xf63615)
  }
  // Paired swept wings — unique marque for the in-game vehicles.
  const hh=fore?.571:.741
  for(const s of sides){
   bead(a,.017,.1,9,t=>end(s*t,hh+t*.316,.054),.008,bright)
   bead(a,0,.074,7,t=>end(s*t,hh+t*.321-.019,.056),.007,bright)
  }
  const yy=fore?.436:.539,P=end(0,yy,fore?.055:.034)
  f.box(0,yy,P[2],.479,.165,.026,dark)
  k.get('plate').face(0,yy-.067,P[2]+.014*dir,.458,.134,fore?PI:0)
 }
 f.box(0,.174,-.041,1.424,.067,4.496,0x191f24)
}
function fittings(k){
 const f=k.get('trim'),a=k.get('alloy'),seat=0x313338,pipe=0x5c5959
 for(const s of sides){
  f.box(s*.83,.609,-.486,.106,.619,1.024,dark)
  f.box(s*.829,.759,-.439,.086,.087,.672,seat)
  f.box(s*.793,.795,-.519,.011,.021,.135,alloy)
  for(const back of [true,false]){
   const x=s*.395,z=back?.866:-.094
   f.box(x,.347,z-.073,.539,.148,.48,seat)
   f.ellipsoid(x,.417,z-.083,.287,.074,.294,seat,17,8)
   f.tube(x,.424,z+.109,x,1.001,z+.219,.199,seat,.154,14)
   for(const sg of sides){
    f.tube(x+sg*.195,.396,z+.093,x+sg*.152,.955,z+.185,.076,seat,.061,10)
    a.pole(x+sg*.072,.972,z+.214,.01,.176,grey)
    f.tube(x+sg*.213,.572,z+.027,x+sg*.187,.914,z+.137,.006,pipe)
   }
   f.ellipsoid(x,1.108,z+.217,.146,.141,.092,seat,14,10)
  }
 }
 f.box(0,.236,0,1.597,.104,2.889,dark)
 f.box(0,.501,-.561,.256,.485,1.069,seal)
 f.box(0,.724,-1.002,1.714,.39,.426,seal)
 f.box(0,.822,1.462,1.655,.311,.55,seal)
 f.box(0,1.347,-.549,.241,.073,.041,dark)
 f.box(0,1.384,-.535,.037,.093,.027,seal)
 f.ellipsoid(-.393,.915,-.936,.247,.092,.17,dark)
 f.box(0,.931,-.815,.269,.173,.047,dark)
 f.box(0,.93,-.787,.243,.149,.009,0x255566)
 a.tube(-.398,.844,-.85,-.398,.892,-.571,.041,grey,.053)
 bead(f,0,TAU,34,t=>[-.398+.172*cos(t),.894+.154*sin(t),-.568-.044*sin(t)],.019,dark)
 for(const s of sides)a.tube(-.398,.896,-.568,-.398+s*.159,.914,-.569,.019,grey,.009)
 f.ellipsoid(-.398,.895,-.565,.087,.072,.037,seat,12,7)
}
function cabSign(mats){
 const tag=new T.MeshBasicMaterial({map:tex(canvas(512,126,(c,w,h)=>{
  c.fillStyle='#ffe886';c.fillRect(0,0,w,h);c.fillStyle='#092634'
  c.font='900 93px "PingFang SC",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText('捎 你 一 程',w/2,h*.55,w-26)
 })),vertexColors:true,toneMapped:false,side:T.DoubleSide})
 const k=new Kit({...mats,tag})
 k.get('trim').box(0,1.565,.119,.648,.049,.216,dark)
 k.get('alloy').box(0,1.663,.119,.602,.153,.143,bright)
 for(const s of sides){
  k.get('tag').face(0,1.594,.119+.073*s,.591,.138,s>0?0:PI)
  k.get('trim').tube(.322*s,1.568,.119,.287*s,1.729,.119,.043,dark,.029)
 }
 return k.make()
}
function finish(k){
 const g=k.make()
 g.traverse(o=>{
  if(!o.geometry)return
  if(['body','trim','clearCab'].includes(o.name))o.geometry.computeVertexNormals()
  if(o.name==='clearCab')o.castShadow=false
 })
 return g
}
export function sit(human,time,k,driver=false,steer=0,side=1){
 // Blend the pelvis and both kinetic chains so the feet still touch down on exit.
 const lean=4*k*(1-k)
 const {hips,spine,head}=human
 hips.position.y=mix(hips.position.y,.534,ease(.013,.731,k))
 hips.position.x*=1-k
 spine.rotation.x=mix(spine.rotation.x,.066,k)-.697*lean
 head.rotation.x=mix(head.rotation.x,-.047+.039*sin(time*1.25),k)-.037*lean
 head.rotation.y=mix(head.rotation.y,(driver?-.41*steer:-.174)+.091*sin(time+human.seed),k)
 for(let s of sides){
  const l=s>0?'R':'L',thigh=human['thigh'+l],shin=human['shin'+l],foot=human['foot'+l]
  const advance=s===side?ease(.312,.913,k):ease(.023,.612,k)
  const toe=.099+.263*advance+.103*sin(advance*PI)
  const [angle,knee]=reach(.028+.579*advance,hips.position.y-toe)
  const planted=ease(0,.211,k)
  thigh.rotation.set(mix(thigh.rotation.x,angle,planted),0,mix(thigh.rotation.z,s*.103,planted))
  shin.rotation.x=mix(shin.rotation.x,knee,planted)
  foot.rotation.x=mix(foot.rotation.x,-angle-knee+.052*advance,planted)
  const upper=human['arm'+l],fore=human['fore'+l],hand=human['hand'+l]
  upper.rotation.set(mix(upper.rotation.x,driver?1.157-s*steer:.217,k),0,mix(upper.rotation.z,-s*.108,k))
  fore.rotation.x=mix(fore.rotation.x,driver?.815+s*.42*steer:1.118,k)
  hand.rotation.x=mix(hand.rotation.x,-.284,k)
  if(!driver&&s===side){upper.rotation.z+=.417*lean;upper.rotation.x+=.364*lean;fore.rotation.x+=.35*lean}
 }
}
export class Saloon{
 constructor(mats,env){
  this.root=new T.Group()
  this.env=env
  const glass=mats.autoGlass
  const clearCab=glass.clone()
  Object.assign(clearCab,{transparent:true,opacity:.424,depthWrite:false,onBeforeCompile:glass.onBeforeCompile,customProgramCacheKey:glass.customProgramCacheKey})
  this.signal=mats.running.clone()
  const kit={...mats,clearCab,signal:this.signal}
  const k=new Kit(kit)
  mainPanels(k);bumpers(k);fittings(k)
  this.root.add(finish(k))
  this.doors=[]
  for(const s of sides){
   const dk=new Kit(kit)
   passengerSide(dk,s,true,true)
   const door=finish(dk),pivot=new T.Group()
   pivot.position.set(.894*s,0,hinge)
   door.position.copy(pivot.position).multiplyScalar(-1)
   pivot.add(door);this.root.add(pivot);this.doors.push({s,pivot})
  }
  this.sign=cabSign(kit);this.root.add(this.sign)
  this.driver=new Human(mats.fiber,1996,true,true)
  this.driver.mesh.scale.setScalar(.96)
  this.driver.mesh.position.set(-.397,0,-.063)
  this.root.add(this.driver.mesh)
  this.close()
 }
 close(){this.door(1,0);this.hazard=false}
 door(side,t){
  for(const {s,pivot} of this.doors)pivot.rotation.y=s===side?t*s*1.233:0
 }
 update(p,dt,service){
  const t=this.env.time
  this.driver.mesh.visible=!p.parked
  this.sign.visible=service
  this.signal.color.setScalar(this.hazard&&t%1<.482?2.216:.089)
  if(!p.parked){
   this.driver.animate(dt,0,'walk',t)
   sit(this.driver,t,1,true,p.steer||0)
  }
 }
}

