// The player's coat, cuffs, articulated hands and trousers share a single
// skinned draw with the face. Distances are measured from the unposed joints.
import {abs,min,max,sin,cos,PI,TAU,mix,smooth,ease} from './math.js'
import {tint,blend} from './mesh.js'
import {patch,profile,cord,trace,seam,sides,CLOTH,SKIN,METAL,GLASS,RUBBER,LEATHER} from './needle.js'
const {atan2,exp}=Math
const key=s=>s<0?'L':'R'
const ink=0x182734,cream=0xffe8ba,brass=0xd8ae6a,orange=0xe4552b,zip=0xc6b79c
const bend=(x,r)=>exp(-((x/r)**2))
const squish=(t,k=.9)=>Math.sign(t)*abs(t)**k
const flap=[
 // y, width, depth, offset, light, opening
 [-.031,.174,.125,-.002,.54,.028],
 [-.023,.18,.129,.001,.78,.028],
 [ .006,.178,.13,0,.926,.03],
 [ .017,.181,.133,.002,.761,.03],
 [ .031,.19,.143,.002,1.036,.032],
 [ .055,.187,.134,.003,.942,.034],
 [ .078,.178,.131,.004,.811,.035],
 [ .114,.18,.13,0,1.063,.036],
 [ .159,.171,.126,-.002,.973,.037],
 [ .214,.176,.127,0,.941,.038],
 [ .287,.185,.14,-.006,1.037,.04],
 [ .344,.193,.145,-.008,1.09,.043],
 [ .395,.205,.137,-.005,.982,.048],
 [ .436,.217,.115,.003,1.027,.059],
 [ .458,.212,.104,.001,1.154,.065],
 [ .472,.191,.098,0,1.209,.069],
 [ .489,.127,.091,-.007,.997,.065],
 [ .495,.08,.083,-.013,.877,.057]]
const torso=(m)=>m.on('spine','hips',(_,y)=>.57*smooth((.124-y)/.168))
// Ease the two fronts apart near the neck and give the cloth some slack
// around the lower hem. Pocket welts, the zip and straps read the same shape.
function coat(u,y,s,extra=0){
 const [w,d,z,,gap]=profile(flap,y)
 const a=mix(Math.asin(gap/w),PI,u),f=sin(a),c=cos(a)
 const fold=(.0048*sin(62*y+4*a+1.8*s)+.0038*sin(127*y-3*a-2*s))*bend(y-.098,.082)
 const pleat=.0042*sin(22*a-7*y*s)*bend(y-.32,.108)*max(c,0)
 const r=fold+pleat+extra
 const x=s*(w+r)*f
 return [x,y-.011*f*f*ease(.408,.497,y)+.0041*sin(11*a+s)*bend(y-.081,.068),
  z-(d+r)*squish(c,.867)-.004*bend(u,.015)]
}
function jacket(m,p){
 const {outer,shirt}=p
 torso(m);m.kind=CLOTH
 m.cloth([[-.032,.149,.109,.0,.648],[.008,.161,.117,.0,.794],[.018,.162,.118,.0,1.027],
  [.047,.16,.114,.002,.916],[.062,.16,.119,.003,1.091],[.089,.156,.113,.0,.93],
  [.123,.154,.112,.0,.831],[.163,.15,.111,.0,.983],[.246,.154,.114,-.003,1.031],
  [.311,.171,.13,-.004,1.014],[.359,.166,.134,-.006,1.121],[.427,.149,.112,.002,.963],
  [.461,.129,.092,0,1.079],[.49,.082,.077,-.014,.834],[.499,.062,.064,-.013,.956]],shirt,20,.908,(q,c,i,t,f)=>{
   if(f<-.36){
    q[2]+=.0029*sin(16*t+q[1]*7)
    const ao=1-.49*ease(.015,.061,abs(q[0]))
    for(let j=0;j<3;j++)c[j]*=ao
   }
  })
 m.on('spine','head',(x,y)=>.784*ease(.506,.589,y));m.kind=SKIN
 m.cloth([[.454,.076,.072,-.009,.667],[.497,.062,.057,-.012,.711],
  [.532,.051,.044,-.009,.854],[.568,.054,.047,-.008,.786],[.592,.057,.061,-.012,.738]],p.skin,22)
 m.on('spine');m.kind=CLOTH
 m.cloth([[.461,.085,.084,-.014,.653],[.478,.086,.081,-.015,.904],[.491,.082,.077,-.015,1.19],
  [.503,.072,.064,-.014,1.12],[.506,.067,.061,-.014,.889],[.504,.057,.054,-.013,.691]],shirt,26,.924,(q,c,i,t,f)=>{q[1]+=.018*f})
 for(const s of sides){
  torso(m)
  const seamColor=tint(outer,.537)
  const vent=(t,v)=>coat(.066+.149*t+.019*(v-.5),.046+.147*t,s,.0037+.0043*sin(v*PI))
  patch(m,27,flap.length-1,(u,v)=>coat(u,flap[Math.round(v*(flap.length-1))][0],s),(u,v,[x,y])=>{
   const a=profile(flap,y)[3],under=.34*bend(u-.481,.137)*bend(y-.316,.168)
   const shade=1-.228*bend(u,.019)-under
   return tint(outer,a*shade*(y<.015?.757:1))
  },s<0)
  for(const y of [-.021,.012]){
   cord(m,trace(26,u=>coat(u,y,s,.0012)),.00187,tint(outer,y<0?.726:1.24),5)
  }
  // Lining and the narrow double lip on the edge of the jacket.
  const front=(t,u=0,ext=0)=>coat(u,-.028+.52*t,s,ext)
  patch(m,22,3,(t,v)=>{
   const [x,y,z]=front(t,.001,.0009)
   return [x-.0033*s*v,y,z+.036*v]
  },(u,v)=>tint(outer,.76-.36*v),s>0)
  patch(m,26,3,(t,v)=>front(t,.025*v,.0022+.0016*sin(v*PI)),(u,v)=>v>.82?ink:tint(outer,.616),s>0)
  cord(m,trace(31,t=>front(t,.002,.0032)),.00277,ink)
  seam(m,t=>front(t,.025,.0046),44,tint(outer,1.71),.0007)
  m.kind=METAL
  cord(m,trace(29,t=>front(t,0,.0054)),.00097,zip,5)
  seam(m,t=>front(t,.002,.0059),52,zip,.00145,.519)
  if(s===1){
   const [x,y,z]=front(.112,0,.009)
   m.box(x,y,z,.012,.022,.006,brass)
   m.tube(x,y,z-.004,x+.004,y-.031,z-.011,.0046,zip,.0032,6)
   m.kind=LEATHER;m.tube(x+.004,y-.021,z-.01,x+.004,y-.052,z-.01,.0053,0x833918,.0047,5)
  }
  m.kind=CLOTH
  patch(m,12,4,vent,(u,v)=>tint(outer,v<.4?.687:1.211),s>0)
  cord(m,trace(12,t=>vent(t,.103)),.00226,ink,5)
  seam(m,t=>vent(t,.93),16,tint(outer,1.68),.00072)
  m.on('spine')
  // The two collar points are cut on the bias and turned away from the neck.
  const collar=(u,v)=>{
   const a=mix(.482+.17*v,PI,u),c=cos(a)
   return [s*(.105-.008*v)*sin(a),.432+.03*(1-c)+(.079-.039*(1-c)*.5)*v,
    -.012-(.113-.022*v)*c-.022*max(c,0)*(1-v)]
  }
  patch(m,19,6,collar,(u,v)=>tint(outer,.67+.52*v-.23*cos(v*TAU)),s<0)
  cord(m,trace(20,t=>collar(t,1)),.00318,tint(outer,.75))
  cord(m,trace(6,t=>collar(0,t)),.00221,ink)
  seam(m,t=>collar(t,.927),25,tint(outer,1.45),.00079)
 }
}
function hand(m,p,s){
 const {skin}=p,name=key(s)
 m.kind=SKIN
 m.on('hand'+name,'fore'+name,(x,y)=>.41*ease(-.032,.01,y))
 m.cloth([[-.097,.016,.032,-.001,.917],[-.082,.021,.042,-.003,.976],
  [-.062,.024,.041,-.005,1.006],[-.039,.025,.034,-.004,.982],
  [-.019,.024,.029,-.002,1.009],[.003,.027,.03,0,.819],[.023,.029,.034,0,.543]],skin,13,.802,
  (q,c,i,f,h)=>{q[0]-=s*.005*bend(q[1]+.052,.023)*max(0,-h)})
 m.on('hand'+name)
 m.on('hand'+name,'fingers'+name,(_,y)=>ease(-.078,-.103,y))
 const tintNail=blend(skin,0xffcfae,.52)
 for(let i=0;i<4;i++){
  const z=-.033+.0203*i,h=.086-.005*abs(i-1),r=.01016-.00079*max(0,i-1)
  const a=.08+i*.093,b=.59+.035*i
  const len=[.074,.08,.076,.061][i]
  const track=(u)=>{
   const t=max(0,u-.434),q=max(0,u-.811)
   return [s*(.0078-len*(u*sin(a)+sin(b)*t+.091*q)),
    -h-len*(cos(a)*u-.248*t-.284*q),z+(i-1.6)*.001*u]
  }
  const nail=track(.894)
  // Continuous rings across both knuckles, with tangent end caps.
  patch(m,9,12,(u,v)=>{
   const t=min(1,v*1.214),a=TAU*u,k=mix(.12,.89,ease(.34,.85,t))
   const [x,y,z]=track(t),w=r*(1.059-.214*t+.051*cos(t*12.56))
   const phi=ease(.81,1,v)*1.552
   const d=w*cos(phi)*cos(a),l=w*sin(phi)
   return [x+s*(d*cos(k)-l*sin(k)),y-d*sin(k)-l*cos(k),z+w*cos(phi)*sin(a)]
  },(u,v)=>tint(skin,.978+.033*cos(v*TAU*2.34)),s>0,true)
  patch(m,6,4,(u,v)=>{
   const d=(2*u-1)*.0062,l=(v-.5)*.0119*(1-.369*(2*u-1)**2)
   const z=r*.881-d*d*44
   return [nail[0]+s*(z*.679-l*.713),nail[1]-z*.713-l*.679,nail[2]+d]
  },tintNail,s<0)
 }
 m.on('hand'+name)
 const thumb=[[-.009*s,-.043,-.024],[-.019*s,-.064,-.037],[-.029*s,-.086,-.045],[-.038*s,-.107,-.041]]
 cord(m,thumb,u=>.0187-.008*u,skin,8)
 for(let i=0;i<4;i++){
  const d=.0189-.00246*i
  m.ellipsoid(...thumb[i],d,d,d*.897,skin,10,6)
 }
 m.ellipsoid(-s*.036,-.102,-.05,.0071,.008,.0022,tintNail,8,5)
}
function sleeve(m,p,s){
 const {outer}=p,name=key(s)
 m.kind=CLOTH
 m.on('arm'+name,'fore'+name,(x,y)=>smooth((-y-.223)/.161))
 const rows=[
  [-.512,.043,.045,.001,.643],[-.493,.049,.053,.001,.858],[-.486,.055,.056,0,1.049],
  [-.47,.058,.057,0,1.157],[-.452,.054,.056,0,.785],[-.446,.055,.058,0,1.039],
  [-.426,.057,.06,-.001,1.068],[-.392,.059,.061,-.002,.977],[-.365,.062,.065,-.003,1.117],
  [-.35,.063,.062,.003,.817],[-.331,.067,.072,.003,1.028],[-.311,.064,.071,.002,.743],
  [-.291,.072,.075,.001,1.116],[-.27,.063,.068,0,.77],[-.246,.068,.075,.001,.964],
  [-.191,.07,.077,0,1.037],[-.16,.071,.078,.001,.978],[-.114,.074,.082,.001,1.054],
  [-.086,.075,.082,.001,.919],[-.056,.076,.087,.0,1.016],[-.018,.077,.092,0,1.043],
  [.011,.071,.085,.0,1.12],[.029,.057,.075,.0,1.137],[.043,.033,.052,.0,1.121],[.049,.013,.023,.0,.985]]
 m.cloth(rows,(i,j,f,h)=>tint(outer,f*s<-.4?.683:1),18,.958,(q,c,i,f,h)=>{
  const y=q[1],w=ease(-.514,-.472,y)*ease(-.151,-.22,y)
  q[1]+=.013*w*(f*sin(1.76*i+2*h)+h*cos(.81*i))
  q[0]+=s*(.004*w*sin(i*2+3*h)-.011*ease(-.038,.049,y))
  q[2]-=.004*h*h*w*cos(4*f+i)
  q[1]-=(.023*max(0,s*f)+.007)*ease(-.077,.036,y)
 })
 m.on('arm'+name)
 for(const [y,w,d,r,color] of [[-.131,.075,.083,.02,cream],[-.148,.074,.0815,.011,orange]]){
  m.cloth([[y,w,d,0,.815],[y+.002,w+.0015,d+.0015,0,.963],[y+r-.002,w+.002,d+.002,0,1.016],
   [y+r,w+.001,d+.001,0,1.03]],color,22,.963,(q,c,i,f,h)=>{q[1]+=.0034*h+.0036*f*s})
 }
 if(s>0){
  m.kind=LEATHER
  m.ellipsoid(.07,-.196,-.006,.006,.029,.025,ink,14,8)
  m.ellipsoid(.072,-.196,-.006,.0057,.025,.021,0xc17638,14,8)
  for(const d of sides)m.tube(.078,-.202,-.011+.006*d,.078,-.189,-.003+.006*d,.0024,cream,.0024,6)
 }
 m.on('fore'+name);m.kind=CLOTH
 m.cloth([[-.226,.035,.038,0,.69],[-.218,.039,.041,0,1.08],[-.201,.04,.042,0,1.057],
  [-.182,.046,.049,0,1.217],[-.174,.044,.047,0,.868]],ink,30,.973,(q,c,i,f,h)=>{
  const k=atan2(f,h),d=.00115*cos(15*k)
  q[0]+=f*d;q[2]+=h*d
 })
 if(s<0){
  m.kind=LEATHER
  m.cloth([[-.243,.035,.037],[-.241,.0365,.038],[-.222,.037,.039],[-.22,.034,.037]],0x563626,16)
  m.kind=METAL
  m.tube(-.033,-.232,0,-.044,-.232,0,.022,brass,.021,18,true)
  m.kind=GLASS;m.tube(-.043,-.232,0,-.045,-.232,0,.0174,ink,.0174,18,true)
  m.tube(-.046,-.232,0,-.046,-.225,.009,.0013,cream,.00084,5)
  m.tube(-.046,-.232,0,-.046,-.24,.002,.0011,cream,.0011,5)
 }
 hand(m,p,s)
}

function trousers(m,p,s){
 const name=key(s),denim=p.legs
 m.kind=CLOTH
 m.on('thigh'+name,'shin'+name,(_,y)=>smooth((-y-.33)/.156))
 const rows=[
  [-.754,.051,.056,0,.552],[-.744,.056,.057,-.001,.705],[-.722,.056,.059,-.002,.841],
  [-.716,.057,.061,-.003,.784],[-.701,.065,.067,-.003,1.158],[-.69,.063,.064,.002,.94],
  [-.669,.06,.064,.006,.781],[-.651,.064,.067,.008,1.112],[-.611,.062,.069,.009,.996],
  [-.539,.067,.074,.011,1.088],[-.495,.071,.077,.006,.98],[-.463,.069,.074,.002,.863],
  [-.449,.069,.078,0,1.092],[-.436,.067,.078,-.005,.813],[-.414,.07,.085,-.006,1.114],
  [-.391,.073,.086,-.005,1.025],[-.378,.068,.082,-.005,.826],[-.361,.072,.087,-.005,1.183],
  [-.329,.074,.089,-.005,.974],[-.304,.076,.091,-.004,.928],[-.193,.085,.103,-.003,1.061],
  [-.117,.092,.106,.007,.987],[-.087,.094,.111,.01,.861],[-.05,.095,.113,.012,1.032],
  [.014,.091,.103,.017,.883],[.051,.072,.091,.011,.738]]
 function crease([x,y,z],i,f,h){
  const w=bend(y+.414,.065)+bend(y+.68,.05)+.53*bend(y+.109,.041)
  return [x+s*.0041*sin(i*.833+1.87*h)*w,
   y+.0141*cos(1.97*i+h*3.7+s*.74)*f*w,z+.0049*h*h*w*cos(4*f+i)]
 }
 m.cloth(rows,(i,j,f,h)=>tint(denim,(1-.35*max(0,-s*f))*(1+.19*max(0,-h))),
  18,.946,(q,c,i,f,h)=>{
   const a=crease(q,i,f,h)
   for(let k=0;k<3;k++)q[k]=a[k]
  })
 const welt=rows.slice(0,-3).map(([y,w,d,z],i)=>crease([s*(w+.0014),y,z],i,s,0))
 cord(m,welt,.00146,tint(denim,1.745),5)
 // A three-sided utility pocket wraps around the outer thigh.
 const pocket=(u,v,extra=0)=>{
  const y=-.242+.128*v+.0052*abs(2*u-1)
  const [w,d,z]=profile(rows,y),a=.602*(2*u-1)+.056
  return [s*((w+.006+extra)*cos(a)+.002),y,z+d*sin(a)]
 }
 patch(m,9,5,(u,v)=>pocket(u,v),(u,v)=>tint(denim,1.08-.281*v),s>0)
 for(const u of [0,1])cord(m,trace(5,v=>pocket(u,v)),.00247,ink)
 cord(m,trace(10,u=>pocket(u,0)),.00246,ink)
 patch(m,9,2,(u,v)=>pocket(u,.712+.318*v,.0061),tint(denim,1.29),s>0)
 seam(m,t=>pocket(t,.756,.0072),11,0x66717a)
 m.kind=METAL
 m.ellipsoid(...pocket(.469,.826,.0063),.0033,.005,.005,0x78766a,7,5)
}
function shoes(m,p,s){
 m.on('foot'+key(s));m.kind=RUBBER
 const dark=0x222b33,base=p.boots,suede=tint(base,.788)
 const roll=([x,y,z])=>[x,y+max(0,-.172-z)*.613+max(0,z-.057)*.639,z]
 const rocker=(q,c,i,t,f)=>{q[1]=roll(q)[1];q[0]+=s*.0053*sin(f*PI)}
 m.cloth([[-.099,.052,.124,-.059,.768],[-.097,.056,.132,-.059,.925],
  [-.088,.06,.138,-.06,1.012],[-.082,.06,.139,-.06,1.16]],(i,j,t,f)=>f<-.81||f>.9?0x45352c:dark,28,.736,rocker)
 m.cloth([[-.084,.06,.139,-.06,.797],[-.081,.061,.141,-.06,.959],[-.069,.062,.141,-.06,1.041],
  [-.063,.062,.14,-.06,.885],[-.06,.062,.14,-.06,.921],[-.055,.06,.137,-.06,1.083]],0xf5ebd8,28,.736,rocker)
 m.kind=LEATHER
 m.cloth([[-.061,.059,.138,-.061,.75],[-.048,.059,.137,-.062,.864],[-.037,.058,.133,-.062,1.025],
  [-.029,.056,.122,-.055,1.06],[-.025,.055,.112,-.04,1.064],[-.006,.052,.088,-.026,1.071],
  [.022,.05,.072,-.009,1.017],[.041,.05,.062,.003,1.055],[.056,.048,.056,.006,.897],
  [.067,.046,.054,.009,.916],[.069,.041,.049,.008,.653]],(i,j,t,f)=>i<3||f>.7?suede:base,28,.754,
  (q,c,i,t,f)=>{if(i<5)rocker(q,c,i,t,f)})
 const rear=(u,v)=>{
  const a=(u-.5)*2.193
  return [sin(a)*(.06-v*.009),-.054+v*.113-.01*sin(u*PI)*v,.004+(.074-.013*v)*cos(a)]
 }
 patch(m,14,5,rear,(u,v)=>v>.47?orange:suede,true)
 cord(m,trace(14,u=>rear(u,.572)),.00122,tint(orange,.772))
 seam(m,t=>rear(t,.649),13,cream,.00071)
 for(const k of sides){
  const check=(u,v)=>{
   const h=2*v-1
   return [k*(.0594-.0065*u+.00042*sin(u*PI))+.00091*s,-.048+.043*u+.0061*h,-.084+.086*u-.005*h]
  }
  patch(m,6,3,check,(u,v)=>v<.32?tint(orange,.77):orange,k>0)
  seam(m,t=>check(t,.81),9,0xffbb8e,.00054)
 }
 m.kind=CLOTH
 const tongue=(u,v)=>{
  const t=2*u-1
  return [.0328*t,-.019+.07*v-.005*t*t,-.154+.073*v**.71+.009*t*t]
 }
 patch(m,7,8,tongue,(u,v)=>v>.887?orange:0xf8eedc)
 for(let i=0;i<5;i++){
  const v=i*.169
  m.kind=METAL
  for(const k of [0,1])m.ellipsoid(...tongue(k,v),.004,.0054,.0054,0xaba393,8,5)
  m.kind=CLOTH
  for(const k of [0,1])cord(m,trace(6,t=>{
   const [x,y,z]=tongue(k?t:1-t,v+t*.119)
   return [x,y+.0024*sin(PI*t),z-.002-.003*sin(t*PI)-k*.0016]
  }),.00223,0xfff6e6,5)
 }
}
export function dress(m,p){
 m.on('hips');m.kind=CLOTH
 m.cloth([[-.093,.122,.065,.023,.623],[-.067,.153,.099,.021,.774],[-.024,.179,.12,.013,.849],
  [.021,.178,.113,.007,.966],[.07,.161,.104,.004,.833]],p.legs,20,.891)
 jacket(m,p)
 for(const s of sides){sleeve(m,p,s);trousers(m,p,s);shoes(m,p,s)}
}
