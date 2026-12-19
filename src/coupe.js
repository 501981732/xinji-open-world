import {PI,TAU,abs,cos,sin,sqrt,min,max,clamp,damp,ease,mix} from './math.js'
import {Kit,white} from './mesh.js'
import {Human} from './human.js'
import {bead,cabinGlass,finish,panel,sit,driverHinge} from './coachwork.js'

// GT 960. Longitudinal sections of the shell, in the vehicle's local metres.
// Nose is -z. Crown, shoulder and glass share one set of station coordinates.
const sides=[-1,1]
const night=0x0a1017,seal=0x161e27,carbon=0x202732,steel=0x62717d,silver=0xb7c3ca,chrome=0xe0e5e8
const head=-2.287,tail=2.279,cowl=-1.131,hatch=1.603
const front=-1.488,rear=1.436,hub=.354,radius=.407
const section=[
 // z, half-beam, bonnet, haunch height
 [head,.816,.647,.692],[-2.247,.875,.678,.731],
 [-2.145,.931,.721,.785],[-1.916,.978,.749,.851],
 [-1.561,1,.785,.895],[-1.331,.992,.821,.911],
 [cowl,.972,.852,.921],[-.581,.951,.886,.926],
 [-.121,.941,.899,.933],[.421,.955,.914,.961],
 [.876,1.002,.937,.997],[1.328,1.03,.962,1.016],
 [1.581,1.032,.977,1.022],[1.912,1.007,.975,1.006],
 [2.121,.973,.962,.978],[2.247,.901,.951,.946],
 [tail,.831,.946,.932]
]
// Shape-preserving cubic Hermite interpolation keeps stations tangent at extrema.
function curve(table,i=1){
 const n=table.length-1
 const slope=j=>(table[j+1][i]-table[j][i])/(table[j+1][0]-table[j][0])
 const rates=table.map((_,j)=>{
  const a=slope(max(0,j-1)),b=slope(min(n-1,j))
  return a*b>0?2*a*b/(a+b):0
 })
 return z=>{
  let j=0
  while(j<n-1&&z>table[j+1][0])j++
  const a=table[j],b=table[j+1],d=b[0]-a[0],t=clamp((z-a[0])/d)
  return mix(a[i],b[i],t*t*(3-2*t))+d*t*(1-t)*mix(rates[j],-rates[j+1],t)
 }
}
const width=curve(section),crown=curve(section,2),ridge=curve(section,3)
const axle=z=>z<0?front:rear
const bottom=z=>.158+.025*ease(1.82,2.24,abs(z))
const sill=z=>{
 const d=abs(z-axle(z))
 return d<radius?hub+sqrt(max(0,radius**2-d*d)):mix(hub,bottom(z),ease(radius,radius+.048,d))
}
const top=(z,t)=>{
 const r=abs(t),q=r*r
 const power=.011*ease(.317,.536,r)*(1-ease(.54,.577,r))*ease(-2.24,-1.94,z)*(1-ease(-1.27,-1.012,z))
 return mix(crown(z),ridge(z),q*(2-q))+.013*sin(r*PI)-.053*q**9+power
}
const deck=(s,z,x,h=0)=>[s*x,top(z,x/width(z))+h,z]
const edge=z=>ridge(z)-.053
const sideX=(z,y)=>{
 const q=clamp((y-bottom(z))/(edge(z)-bottom(z)))
 const wheel=ease(.659,.422,abs(z-axle(z)))
 const intake=ease(-.91,.467,z)*(1-ease(.754,1.025,z))
 const relief=.028*ease(.682,.824,q)*(1-ease(.823,.999,q))
 return width(z)-.064*(1-q)**3-.027*sin(PI*q)+relief+.015*wheel*sin(PI*q)
    -.054*intake*sin(PI*q)**3-.074*ease(1.808,2.397,abs(z))*(1-ease(.063,.528,q))
}
const side=(s,z,y,h=0)=>[s*(sideX(z,y)+h),y,z]
const interpolate=(a,b,v)=>[mix(a[0],b[0],v),mix(a[1],b[1],v),mix(a[2],b[2],v)]
const strip=(batch,a,b,n,c=white)=>panel(batch,(u,v)=>interpolate(a(u),b(u),v),n,1,c)
const floorX=z=>.819+.032*sin(PI*(z+.832)/2.68)-.034*ease(.756,hatch,z)
const upper=curve([[cowl,0],[-.867,.133],[-.495,.321],[-.279,.403],[-.137,.44],[.201,.466],[.479,.446],[.697,.404],[1.015,.274],[1.369,.093],[hatch,0]])
const pane=z=>floorX(z)-.51*upper(z)
const roof=(z,t,h=0)=>{
 const d=upper(z),x=t*pane(z)
 const shoulder=top(z,x/width(z))-crown(z)
 return [x,crown(z)+d*(1.056-.107*t*t)+shoulder*(1-d*2.035)+.002+h,z]
}
const windowPt=(s,z,v,d=0)=>{
 const a=deck(s,z,floorX(z),.002),b=roof(z,s)
 const p=interpolate(a,b,v)
 p[0]+=s*(d+.019*sin(PI*v)*ease(.013,.269,upper(z)))
 return p
}
function sections(){
 const out=[]
 function to(z,n){
  const last=out.at(-1)??head
  for(let j=1;j<=n;j++)out.push(mix(last,z,j/n))
 }
 out.push(head)
 for(const z of [front,rear]){
  to(z-radius-.048,z===front?21:42);to(z-radius,6)
  for(let j=1;j<=42;j++)out.push(z-radius*cos(PI*j/42))
  to(z+radius+.048,6)
 }
 to(tail,22)
 return out
}
const leading=v=>-.968+.111*(1-v)**2+.052*sin(PI*v)
const trailing=v=>.66+.096*(1-v)-.164*(1-v)**3
const driverSkin=(z,v,d=0)=>side(-1,z,mix(.271,edge(z),v),d)
function makeAperture(k,leaf,zs){
 const m=k.get('body'),f=k.get('trim'),metal=k.get('alloy')
 const a=-1.017,b=.852,p=leaf.get('body'),liner=leaf.get('trim'),alloy=leaf.get('alloy')
 // Split only the left flank. At each height the two adjacent panels share
 // exactly the same curved seam. Original wheel arch stations are unchanged.
 for(const seq of [[...zs.filter(z=>z<a),a],[b,...zs.filter(z=>z>b)]]){
  const n=seq.length-1
  panel(m,(u,v)=>{
   const z=seq[Math.round(u*n)]
   return side(-1,z,mix(sill(z),edge(z),v))
  },n,22)
 }
 panel(m,(u,v)=>side(-1,mix(a,b,u),mix(.158,.271,v)),59,4)
 panel(m,(u,v)=>driverSkin(mix(a,leading(v),u),v),9,22)
 panel(m,(u,v)=>driverSkin(mix(trailing(v),b,u),v),14,22)
 for(const fn of [leading,trailing]){
  panel(f,(u,v)=>driverSkin(fn(v),v,-u*.118),3,22,seal)
  panel(liner,(u,v)=>driverSkin(fn(v),v,-u*.081),3,22,carbon)
  bead(liner,0,1,28,v=>driverSkin(fn(v),v,.003),.0043,night)
  bead(liner,floorX(fn(1)),width(fn(1)),10,x=>deck(-1,fn(1),x,.001),.0042,night)
  bead(f,0,1,22,v=>driverSkin(fn(v),v,-.118),.018,night)
 }
 panel(p,(u,v)=>driverSkin(mix(leading(v),trailing(v),u),v),46,22)
 panel(liner,(u,v)=>driverSkin(mix(leading(v),trailing(v),u),v,-.076),33,13,carbon)
 panel(liner,(u,v)=>driverSkin(mix(leading(0),trailing(0),u),0,-.077*v),25,2,night)
 bead(liner,leading(0),trailing(0),28,z=>driverSkin(z,0,.002),.004,night)
 bead(liner,.319,.557,13,z=>side(-1,z,edge(z)-.063,.007),.017,night,10)
 bead(alloy,.329,.543,11,z=>side(-1,z,edge(z)-.061,.019),.009,steel,8)
 f.box(-.819,.238,-.14,.194,.086,1.548,night)
 metal.box(-.839,.286,-.086,.077,.018,1.34,0x8997a2)
 f.tube(-.76,.26,.602,-.745,.827,.613,.055,night)
}
function shell(k,leaf){
 const m=k.get('body'),f=k.get('trim'),a=k.get('alloy'),zs=sections(),len=zs.length-1
 const station=u=>zs[Math.round(u*len)]
 for(const s of sides){
  // Proper wheel wells with an arched cut in the side skin. Fold the skin back
  // to a dark liner so the tread remains visible when the wheels steer.
  if(s<0)makeAperture(k,leaf,zs)
  else panel(m,(u,v)=>{
   const z=station(u)
   return side(s,z,mix(sill(z),edge(z),v))
  },len,18)
  panel(f,(u,v)=>{
   const z=station(u),lo=sill(z)
   return [s*mix(sideX(z,lo),.614,v),lo-.006*sin(v*PI),z]
  },len,3,night)
  for(const z of [front,rear]){
   f.tube(s*.565,hub,z,s*.665,hub,z,.436,night,.436,42,true)
   const joint=(t,r,d)=>{
    const w=z+r*cos(t),y=hub+r*sin(t)
    return side(s,w,y,d)
   }
   panel(m,(u,v)=>joint(PI*u,radius+v*.037,.001+.011*sin(PI*v)),56,5,0xf4f3ef)
   bead(f,0,PI,52,t=>joint(t,radius-.002,.001),.0045,night)
  }
  const a0=front+radius+.018,b0=rear-radius-.016
  const skirt=(z,d,y)=>side(s,z,y,d+.009*sin(PI*(z-a0)/(b0-a0)))
  strip(f,u=>skirt(mix(a0,b0,u),.071,.133),u=>skirt(mix(a0,b0,u),.054,.206),28,carbon)
  strip(m,u=>skirt(mix(a0,b0,u),.053,.193),u=>skirt(mix(a0,b0,u),.003,.235+.077*ease(.41,1,u)),28)
  strip(a,u=>skirt(mix(a0,b0,u),.071,.156),u=>skirt(mix(a0,b0,u),.072,.165),24,0x434856)
  // The bonnet and rear cap run to centreline. Leave a real aperture below the glazing.
  const upperPanels=s<0?[[cowl,leading(1),9,true],[leading(1),trailing(1),54,true],[trailing(1),hatch,28,true]]:[[cowl,hatch,81,true]]
  for(const [l,r,n,open] of [[head,cowl,58,false],...upperPanels,[hatch,tail,36,false]]){
   panel(s<0&&l===leading(1)?leaf.get('body'):m,(u,v)=>{
    const z=mix(l,r,u)
    return deck(s,z,mix(open?floorX(z):0,width(z),v))
   },n,open?7:26)
  }
  // Flushed shut lines and break in the shoulder under the mirror.
  if(s>0){
   for(const fn of [leading,trailing]){
    const h=v=>{const z=fn(v);return side(s,z,mix(.271,edge(z),v),.003)}
    bead(f,0,1,31,h,.0038,night)
    bead(f,floorX(fn(1)),width(fn(1)),11,x=>deck(s,fn(1),x,.001),.0039,night)
   }
   bead(f,leading(0),trailing(0),27,z=>side(s,z,.271,.002),.0035,night)
   bead(f,.319,.557,11,z=>side(s,z,edge(z)-.063,.007),.016,night,10)
   bead(a,.329,.543,9,z=>side(s,z,edge(z)-.061,.019),.009,steel,8)
  }
  bead(f,-2.232,cowl,35,z=>deck(s,z,width(z)*(.62+.216*ease(-2.232,cowl,z)),.002),.0035,seal)
  bead(f,hatch,2.186,23,z=>deck(s,z,floorX(z)-.011,.001),.0036,seal)
  // Air extractor follows the wake of the front arch and the rocker kick.
  const slit=(u,v,d=.009)=>side(s,-1.008+.093*v+u*(.149-.109*v),.662-.304*v+.008*u,d)
  panel(f,slit,9,14,night)
  for(let i=0;i<3;i++){
   strip(a,u=>slit(u,.094+.189*i,.015),u=>slit(u,.129+.189*i,.015),9,steel)
  }
 }
 f.box(0,.157,-.026,1.38,.067,4.399,night)
}

function cabin(k,leaf){
 const m=k.get('body'),f=k.get('trim'),g=k.get('clearCab'),a=k.get('alloy')
 const hi=-.17,lo=.532
 function arc(mat,start,end,n,c){
  panel(mat,(u,v)=>roof(mix(start,end,u),v*2-1),n,24,c)
 }
 arc(f,cowl,cowl+.048,4,night)
 arc(g,cowl+.048,hi-.024,31,0x485972)
 arc(f,hi-.024,hi,2,night)
 arc(m,hi,lo,20,white)
 arc(f,lo,lo+.043,3,night)
 arc(g,lo+.043,hatch-.065,35,0x263749)
 arc(f,hatch-.065,hatch,4,seal)
 for(let i=0;i<13;i++)bead(f,-1,1,21,t=>roof(.633+i*.069,t,.0011),.0016,0x564033,4)
 strip(k.get('brake'),u=>roof(.552,.67*u-.335,.0033),u=>roof(.582,.67*u-.335,.0023),16,0xf2060a)
 for(const s of sides){
  const d=s<0?leaf:k,liner=d.get('trim'),alloy=d.get('alloy'),skin=d.get('body'),mirror=d.get('autoGlass')
  const glazing=(mat,start,end,n,amount,color)=>{
   panel(mat,(u,v)=>windowPt(s,mix(start,end,u),v,amount),n,9,color)
  }
  const b=.511,end=1.129
  glazing(m,cowl,-.997,11,0,white)
  glazing(d.get('clearCab'),-.997,b,37,0,0x304059)
  glazing(f,b,b+.074,5,0,night)
  glazing(g,b+.074,end,22,0,0x223247)
  glazing(m,end,hatch,26,0,white)
  for(const [z,dr] of [[-.997,1],[end,-1]]){
   panel(f,(u,v)=>windowPt(s,z+dr*u*(.04+.038*v*v),v,.003),4,13,night)
  }
  // Painted A- and C-pillars meet the roof on its actual edge. No floating rail.
  const frame=(z,v,r=0)=>{
   const d=upper(z)
   const v0=.075*ease(0,.166,d)
   const p=v<.5?windowPt(s,z,mix(1-v0,1,v*2),0):roof(z,s*(1-v0*(v*2-1)),0)
   p[0]+=s*(r+.012*sin(PI*v)*ease(0,.154,d))
   p[1]+=r+.011*sin(PI*v)**2*ease(0,.201,d)
   return p
  }
  panel(m,(u,v)=>frame(mix(cowl,hatch,u),v),85,8)
  bead(liner,-.983,b,38,z=>windowPt(s,z,.903,.003),.009,night)
  bead(f,b,1.11,17,z=>windowPt(s,z,.903,.003),.009,night)
  bead(liner,-.991,b,36,z=>windowPt(s,z,.036,.004),.016,night)
  bead(f,b,end,17,z=>windowPt(s,z,.036,.004),.016,night)
  bead(alloy,-.989,b,34,z=>windowPt(s,z,.019,.014),.006,steel)
  bead(a,b,end,19,z=>windowPt(s,z,.019,.014),.006,steel)
  for(const [from,to] of [[cowl,hi],[lo,hatch]]){
   bead(f,from,to,24,z=>roof(z,s*(1-.084*ease(0,.163,upper(z))),.001),.009,night)
  }
  const foot=windowPt(s,-.813,.065,.017)
  liner.tube(...foot,s*.974,1.035,-.705,.036,night,.022,9,true)
  liner.ellipsoid(s*1.021,1.051,-.699,.126,.059,.083,carbon,24,11,.21*s)
  skin.ellipsoid(s*1.022,1.071,-.716,.123,.051,.084,white,22,10,.21*s)
  mirror.ellipsoid(s*1.016,1.05,-.646,.107,.044,.016,0xb4bec7,18,8,.238*s)
  alloy.ellipsoid(s*1.089,1.055,-.761,.047,.009,.043,silver,14,6,.179*s)
  // Sculpted leather buckets and raised shoulder bolsters.
  const seat=0x28252b,stitch=0xbd8864,x=.393*s
  f.ellipsoid(x,.399,-.173,.269,.081,.281,seat,18,8)
  f.tube(x,.394,.082,x,.976,.187,.19,seat,.156,18)
  f.ellipsoid(x,1.028,.195,.142,.164,.086,seat,18,9)
  for(const sg of sides){
   f.tube(x+sg*.192,.382,.016,x+sg*.137,.989,.167,.079,seal,.051,12)
   f.tube(x+sg*.21,.443,-.326,x+sg*.198,.454,.024,.061,seal,.068,9)
   f.tube(x+sg*.219,.511,-.296,x+sg*.194,.523,.014,.005,stitch)
   f.tube(x+sg*.202,.489,-.039,x+sg*.163,.91,.088,.006,stitch)
  }
  liner.box(s*.761,.646,-.124,.127,.523,1.311,carbon)
  alloy.box(s*.687,.796,-.297,.026,.017,.227,steel)
  liner.box(s*.692,.67,-.317,.089,.048,.431,seal)
  alloy.tube(s*.676,.656,-.129,s*.672,.667,-.458,.012,steel)
  f.box(s*.694,.845,.529,.061,.171,.038,carbon)
  f.tube(s*.694,.844,.53,s*.575,1.13,.483,.026,night,.019)
 }
 f.box(0,.251,-.131,1.57,.131,2.218,night)
 f.box(0,.426,-.278,.218,.377,1.153,carbon)
 f.box(0,.776,1.044,1.558,.291,1.037,night)
 f.box(0,.667,-.893,1.529,.347,.422,seal)
 f.ellipsoid(-.39,.835,-.857,.248,.087,.174,night,22,9)
 a.box(0,.812,-.629,.261,.174,.04,carbon)
 f.box(0,.813,-.604,.245,.158,.011,0x24425a)
 f.box(0,1.236,-.354,.208,.069,.041,night)
 f.box(0,1.276,-.379,.022,.04,.032,seal)
 a.tube(-.397,.793,-.727,-.397,.835,-.515,.043,steel,.048)
 bead(f,0,TAU,31,t=>[-.397+.157*cos(t),.832+.146*sin(t),-.509-.041*sin(t)],.017,night)
 for(const s of sides)a.tube(-.397,.832,-.51,-.397+s*.153,.849,-.51,.018,steel,.009)
 f.ellipsoid(-.397,.831,-.503,.082,.063,.028,seal,13,7)
}

// The fascia wraps back to the exact end station of each quarter panel.
// Lamp guides follow its curvature and continue around the corner.
const ends={
 1:curve([[.16,.142],[.297,.156],[.391,.161],[.439,.143],[.588,.119],[.692,.124],[.761,.147],[.833,.138],[.928,.142],[.979,.121]]),
 '-1':curve([[.16,.147],[.213,.154],[.292,.141],[.455,.137],[.536,.162],[.605,.146],[.703,.122]])
}
const endZ=r=>r<0?head:tail
const fascia=(r,u,y,h=0)=>{
 const z=endZ(r),x=sideX(z,min(y,edge(z)))*u
 const d=sqrt(max(0,1-u*u))
 return [x,y,z+r*(h+ends[r](y)*(.386*d+.614*(1-u*u)))]
}
function closeEnds(k,r){
 const m=k.get('body'),f=k.get('trim'),a=k.get('alloy')
 const z=endZ(r),t=u=>sin(PI*(u-.5))
 const dome=(u,v,h=0)=>fascia(r,t(u),mix(bottom(z),top(z,t(u)),v),h)
 panel(m,(u,v)=>dome(u,v),66,29)
 strip(m,u=>dome(u,1),u=>deck(1,z,t(u)*width(z)),66)
 strip(f,u=>dome(u,0),u=>[t(u)*.642,.155,z-.301*r],66,night)
 const center=(v,y)=>fascia(r,v,y,.006)
 for(const s of sides){
  const z0=r>0?1.901:-1.962
  const ymax=r>0?.318:.208
  // The dark side of the splitter rises gradually from the wheel to the bumper.
  strip(f,u=>side(s,mix(z0,z,u),bottom(mix(z0,z,u)),.002),u=>side(s,mix(z0,z,u),mix(.206,ymax,u),.003),32,carbon)
  strip(a,u=>side(s,mix(z0,z,u),bottom(mix(z0,z,u)),.009),u=>side(s,mix(z0,z,u),mix(bottom(mix(z0,z,u))-.027,.139,u),.009),31,graphite)
  strip(a,u=>side(s,z,mix(.139,.175,u),.009),u=>fascia(r,s,mix(.139,.176,u),.03),3,graphite)
  strip(f,u=>side(s,z,mix(.167,ymax,u),.007),u=>fascia(r,s,mix(.167,ymax,u),.006),8,night)
 }
 // Curved lower valance.
 panel(f,(u,v)=>center(t(u),mix(.169,(r>0?.419:.208)-(r>0?.101:0)*abs(t(u))**4,v)),65,12,night)
 strip(a,u=>fascia(r,t(u),.168,.029),u=>fascia(r,t(u),.139,.031),65,graphite)
 strip(f,u=>fascia(r,t(u),.177,.004),u=>fascia(r,t(u),.168,.029),65,carbon)
 // Continue lamp bands around the bevel to remove the vertical strip of paint at the joint.
 for(const s of sides){
  const bridge=(mat,y,h,d,c)=>strip(mat,u=>side(s,z,y+h*u,d),u=>fascia(r,s,y+h*u,d),4,c)
  if(r>0){
   bridge(f,.742,.111,.007,night)
   bridge(k.get('rear'),.818,.019,.018,0xf90b11)
   bridge(k.get('rear'),.772,.012,.018,0xcf0212)
  }else{
   bridge(f,.561,.067,.009,night)
   bridge(k.get('running'),.569,.013,.02,0xdfecff)
   bridge(a,.621,.006,.017,silver)
  }
 }
 const h=r>0?.516:.353,d=r>0?.142:.157
 f.box(0,h,z+r*(d-.019),.486,.154,.056,seal)
 k.get('plate').face(0,h-.0666,z+r*(d+.011),.456,.133,r===1?0:PI)
 // Inlaid stainless chevron badge on the upper bumper.
 const y=r>0?.683:.576
 for(const s of sides){
  a.tube(...fascia(r,0,y-.014,.011),...fascia(r,s*.081,y+.021,.015),.009,chrome,.0065,7,true)
  a.tube(...fascia(r,0,y+.001,.014),...fascia(r,s*.041,y+.025,.015),.006,silver,.005,6)
 }
}
const graphite=0x363b45
function rearFascia(k){
 const f=k.get('trim'),a=k.get('alloy'),b=k.get('brake'),red=k.get('rear')
 const profile=(u,d=0)=>.756+.025*u*u+.018*ease(.421,.91,abs(u))+d
 const bar=(m,h,d,color,offset=.015)=>{
  panel(m,(t,v)=>{
   const u=sin((t-.5)*PI)
   return fascia(1,u,profile(u,h+v*d),offset)
  },66,3,color)
 }
 bar(f,-.055,.111,0x16161d,.006)
 bar(a,-.052,.092,0x340f1b,.009)
 bar(red,.019,.019,0xf90b11)
 bar(red,-.027,.011,0xcf0212)
 for(const s of sides){
  const cont=(m,h,d,c,offset=.012)=>{
   panel(m,(t,v)=>{
    const z=mix(tail,2.032,t),dy=profile(1,.03*t+(h+d*v)*(1-.632*t))
    return side(s,z,dy,offset)
   },22,3,c)
  }
  cont(f,-.055,.111,0x17141c,.006)
  cont(a,-.047,.091,0x380d15,.009)
  cont(red,.019,.018,0xff1215)
  cont(red,-.027,.011,0xbf061a)
  for(let j=0;j<15;j++){
   const u=.492+j*.0338
   strip(b,v=>fascia(1,s*(u+.024*v),profile(u,-.028),.019),
     v=>fascia(1,s*(u+.024*v+.019),profile(u,.018),.019),2,0xf7110c)
  }
  for(let j=0;j<7;j++){
   const z=2.265-j*.027
   strip(b,t=>side(s,z-.017*t,.792+.006*j,.018),
    t=>side(s,z-.017*t-.018,.83+.0046*j,.018),2,0xf61812)
  }
  panel(f,(u,v)=>fascia(1,s*(.841+.159*u),.374+.199*v+.064*u,.005),12,7,night)
  for(let j=0;j<3;j++){
   const y=.412+.049*j
   bead(a,.841,1,11,u=>fascia(1,s*u,y+.061*(u-.841)/.159,.011),.006,steel)
  }
  for(const dx of [-.072,.072]){
   const x=s*(.569+dx),p=fascia(1,x/.79,.263)
   const flange=2.481-.196*abs(x)**2
   a.tube(x,.26,p[2]-.091,x,.26,flange,.073,steel,.07,20,true)
   f.tube(x,.26,flange-.011,x,.26,flange+.002,.063,0x050407,.062,20,true)
   bead(a,0,TAU,27,t=>[x+.065*cos(t),.26+.065*sin(t),flange+.002],.005,silver)
  }
  strip(red,u=>fascia(1,s*(.614+u*.201),.352-.012*u,.016),u=>fascia(1,s*(.614+u*.201),.372-.012*u,.016),12,0xe10709)
 }
 for(let j=-3;j<=3;j++){
  const x=.119*j
  const d=2.435-.199*x*x
  f.box(x,.215,d-.109,.019,.194,.243,carbon)
  f.box(x,.217,d+.012,.012,.146,.009,graphite)
 }
 // A narrow centre brake light above the licence plate.
 strip(b,u=>fascia(1,.42*u-.21,.37,.016),u=>fascia(1,.42*u-.21,.386,.016),19,0xde1115)
}
function headlamps(k){
 const f=k.get('trim'),a=k.get('alloy'),g=k.get('autoGlass'),lamp=k.get('running')
 // Main intake, dark wire mesh and lower splitter.
 panel(f,(u,v)=>fascia(-1,(u*2-1)*(.61-.169*v),.205+v*.268,.007),34,11,night)
 for(let i=0;i<5;i++){
  const d=.596-.031*i
  bead(a,-d,d,26,u=>fascia(-1,u,.227+.045*i,.012),.007,0x424950)
 }
 for(const s of sides){
  const duct=(u,v,h=.008)=>fascia(-1,s*(.677-.091*v+(.248+.149*v)*u),.223+.237*v+.039*u,h)
  panel(f,(u,v)=>duct(u,v),17,9,night)
  for(let j=0;j<3;j++)bead(a,.025,.972,12,u=>duct(u,.194+j*.235,.016),.009,graphite)
  const beam=(u,v,h=.008)=>fascia(-1,s*(.403+.597*u),.487+.059*u+.016*u*u+(.107-.042*u)*v,h)
  panel(f,(u,v)=>beam(u,v),31,4,night)
  panel(g,(u,v)=>beam(u,.147+.693*v,.013),28,5,0x3d474d)
  strip(a,u=>beam(u,.947,.015),u=>beam(u,1,.015),31,chrome)
  for(let i=0;i<3;i++){
   const t=.219+i*.207
   strip(lamp,u=>beam(t+.141*u,.392,.019),u=>beam(t+.141*u+.019,.619,.019),9,0xdfecff)
  }
  strip(lamp,u=>beam(u,.119,.019),u=>beam(u,.236,.019),31,0xdcf4ff)
  strip(lamp,u=>beam(u*.061,.181+u*.63,.019),u=>beam(u*.061+.018,.181+u*.63,.02),14,0xe2f3ff)
  const wrap=(u,v,h)=>side(s,mix(head,-2.073,u),.56+.122*u+.065*(1-.519*u)*v,h)
  strip(f,u=>wrap(u,0,.008),u=>wrap(u,1,.008),23,night)
  strip(lamp,u=>wrap(u,.116,.014),u=>wrap(u,.327,.014),23,0xe5f4ff)
  strip(a,u=>wrap(u,.791,.014),u=>wrap(u,.91,.014),23,chrome)
 }
}

function wing(kit,root){
 const k=new Kit(kit),f=k.get('alloy'),b=k.get('trim')
 const blade=(t,v,h)=>{
  const x=1.636*(t-.5)
  return [x,.011+.019*x*x+.023*sin(v*PI)+v*.013+h,.26*(v-.5)-.13*x*x]
 }
 for(const h of [0,-.022])panel(f,(u,v)=>blade(u,v,h),26,7,h?0x181e25:graphite)
 for(const edge of [0,1]){
  strip(f,t=>blade(t,edge,0),t=>blade(t,edge,-.022),26,carbon)
  strip(f,t=>blade(edge,t,0),t=>blade(edge,t,-.022),8,carbon)
  const x=(edge-.5)*.931
  b.box(x,-.082,-.026,.041,.221,.093,night)
  f.box(x,-.037,-.026,.043,.103,.063,steel)
 }
 const foil=finish(k);root.add(foil)
 return foil
}
export const coupeProfile={sideX,top,sill,width,roof,windowPt,radius,front,rear,hub,head,tail,cowl,hatch}
export class Coupe{
 constructor(mats,env){
  this.env=env
  const kit={...mats,clearCab:cabinGlass(mats.autoGlass,.488)}
  const k=new Kit(kit)
  const frontDoor=new Kit(kit)
  shell(k,frontDoor);cabin(k,frontDoor)
  for(const r of sides)closeEnds(k,r)
  headlamps(k);rearFascia(k)
  const root=this.root=finish(k)
  this.driverDoor=driverHinge(root,frontDoor,-.927,-.977)
  this.foil=wing(kit,root)
  this.driver=new Human(mats.fiber,1996,true,true)
  this.driver.mesh.scale.setScalar(.895)
  this.driver.mesh.position.set(-.397,.005,-.061)
  root.add(this.driver.mesh)
  this.lift=0;this.deflect=0
  this.update({parked:true,speed:0},0)
 }
 update(p,dt){
  const t=this.env.time
  this.driver.mesh.visible=!p.parked
  if(!p.parked){
   this.driver.animate(dt,0,'walk',t)
   sit(this.driver,t,1,true,p.steer||0)
  }
  const air=p.parked?0:ease(19,27,p.speed)
  const brake=p.parked||!p.braking?0:ease(12,22,p.speed)
  this.lift=damp(this.lift,max(air,brake),brake?9:5,dt)
  this.deflect=damp(this.deflect,brake,11,dt)
  const h=this.lift
  this.foil.position.set(0,.975+.135*h,2.195+.031*h)
  this.foil.rotation.x=-.022-h*.077-this.deflect*.36
 }
}
