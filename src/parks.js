import {PI,TAU,sin,cos,abs,min,max,mix,hypot,floor,round,atan2,random,inPoly,clamp,bound} from './math.js'
import {bush,tufts,lamp,bench,bollard} from './flora.js'
import {tint,arc} from './mesh.js'
import {shores} from './shores.js'
import {fountain,SPRAYS} from './fountains.js'
import {conifer} from './cypress.js'

const half=PI/2,granite=0xcfc9ba,ivory=0xe6dfd3,grey=0x3e4548,wood=0x633632
function spline(points,n=6,loop=false){
 const out=[],p=(i,a=0)=>points[loop?(i+points.length)%points.length:clamp(i,0,points.length-1)][a]
 for(let i=0;i<points.length-(loop?0:1);i++){
  for(let j=0;j<n;j++){
   const t=j/n,u=t*t,v=u*t
   out.push([0,1].map(d=>.5*(p(i-1,d)*(-t+u*2-v)+p(i,d)*(2-u*5+v*3)+p(i+1,d)*(t+u*4-v*3)+p(i+2,d)*(-u+v))))
  }
 }
 out.push(loop?points[0]:points[points.length-1])
 return out
}
export function path(p,points,width,c=0xe3d8bd,loop=false,mat='paving',y=.106){
 const line=spline(points,7,loop),m=p.k.get(mat)
 const sides=[],lens=[0];let len=0
 for(let j=0;j<line.length;j++){
  const [x,z]=line[j],A=line[j-1]||(loop?line[line.length-2]:line[0]),B=line[j+1]||(loop?line[1]:line[j])
  const a=atan2(B[1]-A[1],B[0]-A[0])
  const X=sin(a)*width/2,Z=-cos(a)*width/2
  sides.push([[x-X,y,z-Z],[x+X,y,z+Z]])
  if(j){
   len+=hypot(x-line[j-1][0],z-line[j-1][1]);lens.push(len)
   m.quad(sides[j-1][0],sides[j][0],sides[j][1],sides[j-1][1],c,[lens[j-1]*.16,0,len*.16,width*.16])
  }
 }
 return line
}
function clearOf(paths,x,z,dist){
 for(const q of paths)for(const u of q)if((x-u[0])**2+(z-u[1])**2<dist**2)return false
 return true
}
function lawn(p,coords,c=0x9db95a){p.k.get('park').poly(coords,.057,c,.12)}
function parcel(p,x,z){
 const a=p.g.zone(x,z,'park')
 if(a)return a.p.map((v,i)=>v-(i%2?p.z:p.x))
}
function water(p,poly,rng,{reeds=true,shore=true,flowers=false}={}){
 const {m,k}=p
 k.get('water').poly(poly,.087,0x40888b)
 for(let j=0;j<poly.length;j+=2){
  const t=(j+2)%poly.length,x=poly[j],z=poly[j+1],u=poly[t],v=poly[t+1],w=hypot(u-x,v-z),a=atan2(v-z,u-x)
  if(shore)m.box((x+u)*.5,.091,(v+z)*.5,w+.54,.29,.83,granite,a)
  for(let i=0;i<w*.36;i++){
   const q=rng(),X=mix(x,u,q),Z=mix(z,v,q)
   if(reeds&&rng()>.23)tufts(k,X,.085,Z,2.11+rng()*1.5,.71+rng()*.92,rng()<.5?0x759045:0xa1ac50,a+.3*(rng()-.5))
   if(rng()>.4&&shore)k.get('detail').ellipsoid(X,.141,Z,.6+rng()*.65,.24+rng()*.43,.64+rng()*.5,rng()>.5?0x928c80:0xaba291,6,3,a)
   const X2=X+sin(a)*4.6,Z2=Z-cos(a)*4.6
   if(flowers&&rng()>.31&&inPoly(poly,X2,Z2)){
    for(let h=0;h<7;h++){
     const x=X2+3*rng()-1.5,z=Z2+3*rng()-1.5
     m.disc(x,.118,z,.31,.274,0x72883c,8)
     if(h%5===0)k.get('detail').ellipsoid(x,.23,z,.115,.127,.115,0xedb6c8,6,3)
    }
   }
  }
 }
}
export function lantern(p,x,z,red=false){
 const {m,light}=p
 m.pole(x,.055,z,.136,3.95,0x4e4c43,.063,7)
 m.pole(x,.08,z,.211,.385,stone,.188,8)
 m.pole(x,3.47,z,.38,.125,0x394448,.38,8)
 light.pole(x,3.58,z,.256,.59,red?0xff6142:0xffd592,.364,6)
 m.pole(x,4.17,z,.48,.316,0x374348,.119,6)
 m.pole(x,4.47,z,.078,.22,0x534a39,.028,6)
 const glow=p.k.get('glow')
 glow.face(x,2.01,z,3.72,3.72,0,red?0xf27e58:0xffc566)
 glow.face(x,2.01,z,3.72,3.72,half,red?0xf27e58:0xffc566)
 p.k.get('pool').flat(x,.141,z,8.73,8.73,0,0xffba65)
}
const stone=0xcac5b8
function signStone(p,id,x,z,w,a=0){
 const {m}=p
 m.box(x,.46,z,w+1.4,.77,2,0x787971,a)
 m.box(x,1.73,z,w+.47,2.09,1.29,0xd3c5b5,a)
 p.sign(id,x-sin(a)*.658,1.16,z+cos(a)*.658,w,1.38,a)
}
function footbridge(p,x,z,u,v,w,stone,lift){
 const a=atan2(v-z,u-x),length=hypot(v-z,u-x)
 const {m,k}=p
 const deck=stone?0xd8d1c0:0x865838,post=stone?0xdad6ca:0x643620
 const at=(t,off,h=0)=>[mix(x,u,t)-sin(a)*off,.129+sin(t*PI)*lift+h,mix(z,v,t)+cos(a)*off]
 const N=Math.ceil(length/(stone?1.74:1.95))
 for(let j=0;j<N;j++){
  const t=j/N,T=(j+1)/N
  m.quad(at(t,w*.5),at(T,w*.5),at(T,-w*.5),at(t,-w*.5),deck)
  const count=stone?2:6
  for(let i=0;i<count;i++){
   const f=mix(t,T,i/count)
   m.quad(at(f,-w*.5,.006),at(f,w*.5,.006),at(f+.022/length,w*.5,.006),at(f+.022/length,-w*.5,.006),stone?0x807c6f:0x412e22)
  }
  for(let s of [-1,1]){
   const d=s*w*.5
   const start=at(t,d),end=at(T,d)
   m.quad(at(t,d,-.63),at(T,d,-.63),at(T,d,.046),at(t,d,.046),post)
   m.tube(...start,...at(t,d,1.17),.108,post,.104,stone?8:4)
   m.tube(...at(t,d,1.02),...at(T,d,1.02),.079,deck,.079,stone?7:4)
   m.tube(...at(t,d,.31),...at(T,d,.31),.066,deck,.066)
   if(stone){
    m.ellipsoid(...at(t,d,1.26),.157,.194,.157,0xe8e3cf,8,5)
    m.tube(...at((T+t)/2,d,.21),...at((T+t)/2,d,.987),.055,post,.056,7)
    k.get('pane').tube(...at(t,d,-.37),...at(T,d,-.37),.035,0xdfac72)
   }else{
    m.tube(...at(t,d,.24),...at(T,d,1),.071,post)
    m.tube(...at(t,d,1),...at(T,d,.24),.071,post)
   }
   if((stone?abs(t-.5)>.222:j%3===1)&&j%2===1)m.tube(...at(t,d,-.44),start[0],-.024,start[2],stone?.37:.115,post)
  }
 }
}
export function bloom(p,x,z,width,depth,r,c=0xefa32d){
 const detail=p.k.get('detail')
 for(let i=0;i<round(width*depth*.42);i++){
  const X=x+(r()-.5)*width,Z=z+(r()-.5)*depth
  detail.ellipsoid(X,.26,Z,.54,.36,.61,0x729335,6,3)
  for(let j=0;j<3;j++)detail.ellipsoid(X+r()*.71-.35,.51+r()*.18,Z+r()*.74-.36,.143,.14,.148,j%2?0xf8ca4b:c,5,3)
 }
}
export function lakePark(p){
 const {m,k}=p,r=random(831),boundary=parcel(p,-986,-1121)
 if(boundary)lawn(p,boundary)
 else p.turf(0,0,482,490)
 for(const poly of shores.lake)water(p,poly,r,{flowers:true})
 // The light eastern promenade, fan-shaped forecourt and south walk can be
 // picked out in the Sentinel observation independently of the water mask.
 p.platform(171,18.1,151.6,28.1,0xfff9ea,.113)
 m.disc(62,.115,18.1,49,45.1,0xbbad98,80)
 k.get('paving').poly(Array.from({length:80},(_,j)=>[62+48.6*cos(j*TAU/80),18.1+44.8*sin(j*TAU/80)]).flat(),.118,0xfff9f0,.144)
 for(let i=0;i<4;i++)m.ring(62,.126,18.1,15+i*8,.42,0x8d7b71,68)
 m.disc(62,.135,18.1,9.98,9.86,0x958e80,36)
 m.disc(62,.163,18.1,9.23,9.26,0xb4aea0,36)
 // The tree island sits on the plaza axis. The curved stone screen has
 // discrete piers, leaving the approaches and bridge line open.
 m.pole(62,.164,18.1,7.93,.27,0x94806a,8.01,51)
 m.pole(62,.439,18.1,8.16,.132,0xd5cdbe,8.16,51)
 m.disc(62,.574,18.1,7.39,7.39,0x729143,49)
 conifer(p,60.63,16.4,9.21)
 conifer(p,63.3,19.9,7.47)
 p.wall(62,18.1,11.56,11.56,1.26)
 for(let j=0;j<17;j++){
  const a=j*TAU/17
  bush(k,62+cos(a)*5.87,.521,18.1+sin(a)*5.87,2.6,1.05+j%3*.22)
 }
 for(const side of [-1,1]){
  const rad=47.64,cream=0xf0e8d7
  const pt=(a,d=0)=>[62+cos(a)*(rad+d),18.1+side*sin(a)*(rad+d)]
  for(let j=0;j<17;j++){
   const a=.295+j*.0703,b=a+.0703
   const [x,z]=pt(a),[u,v]=pt(b)
   if(j%2===0)for(let face of [-1,1]){
    const [X,Z]=pt(a,face*1.52)
    m.box(X,3.27,Z,.66,6.39,.69,cream,side*a)
    m.box(X,.28,Z,.87,.37,.88,granite,side*a)
    m.box(X,6.19,Z,.9,.43,.91,granite,side*a)
    p.wall(X,Z,.63,.63,6.27,side*a)
   }
   if(j===16)break
   const angle=atan2(v-z,u-x)
   m.box((u+x)/2,6.7,(z+v)/2,3.588,.73,4.51,cream,angle)
   m.box((u+x)/2,7.132,(z+v)/2,3.624,.16,4.78,0xd4c9b5,angle)
   m.box((u+x)/2,6.26,(z+v)/2,3.501,.203,.26,0x917761,angle)
   if(j%4===0)k.get('light').box((u+x)/2,6.14,(z+v)/2,1.43,.06,.24,0xffd682,angle)
  }
  const x=84,z=18.1+side*24.5
  m.box(x,.37,z,13.01,.57,4.48,0x8b6148)
  bloom(p,x,z,12.37,4.15,r,0xd15150)
  p.tree(x,z,9.27,0)
  bench(k,76,.161,z,half)
 }
 // Lake jets kept away from the bridge and swimming boundary.
 const jet=SPRAYS.lake
 fountain(p,jet.x-p.x,jet.z-p.z,6.7,18,5.3,.108)
 fountain(p,jet.x-p.x,jet.z-p.z,1.74,8,10.1,.108)
 for(let j=0;j<7;j++){
  m.ring(9,.105,-2,7.14+j*.137,.084,j%2?0x89aaa3:0x79a396,43)
 }
 for(let j=0;j<6;j++){
  const x=-20.3-j*2.3,z=17+j*3.6
  p.tree(x,z,7.47+3.34*r(),2)
  bush(k,x,.09,z+.73,4.81,1.34)
 }
 p.platform(61,148,11.66,197,0xdad6cb,.095)
 for(let j=0;j<16;j++){
  let a=TAU*j/16
  m.flat(62+cos(a)*28,.127,18.1+sin(a)*28,32,.137,a,0xa49b89)
 }
 for(let i=0;i<10;i++){
  if(i>1&&i<8){
   const x=96+16.27*i
   k.get('paving').flat(x,.134,18.12,.45,28.43,0,0xa39883)
  }
 }
 for(let s of [-1,1])for(let j=0;j<7;j++){
  const x=128+j*15.22
  p.tree(x,18+s*17.69,6+r()*3.7,j%3===1?2:0,1)
  if(j%2===0)lantern(p,x-2.71,18+s*13.49)
  bench(k,x,.125,18+s*11.75,s===1?PI:0)
  if(j===5)bloom(p,x,18+s*20.1,24,4,r,0xd67259)
 }
 const roundWalk=path(p,[[-189,-167],[-96,-203],[22,-181],[139,-188],[194,-148],[199,-19],[207,114],[161,191],[56,199],[-65,196],[-167,151],[-202,56],[-199,-34]],6.3,0xe5d6bf,true)
 const walks=[roundWalk,
  path(p,[[105,9],[127,-32],[154,-91],[145,-153],[161,-184]],4.3),
  path(p,[[53,-18],[96,-12],[138,11]],4.7),
  path(p,[[-241,-10],[-193,-11],[-169,2],[-157,20]],7),
  path(p,[[69,108],[39,126],[7,153],[-34,148],[-109,113],[-175,102],[-160,27]],4.2),
  path(p,[[0,-243],[0,-190],[-23,-150],[-84,-159],[-155,-127],[-160,-67],[-173,-22]],5.41),
  path(p,[[227,19],[240,19]],8)]
 // A white bridge across the inlet north of the promenade and a low
 // viewing deck on the smaller peninsula.
 for(const a of PARKS.lake.spans)footbridge(p,...a)
 path(p,[[-15,20],[-18,34],[-11,54],[16,69],[60,92]],4.92,0xd8cab6)
 path(p,[[-166,18],[-178,36],[-169,74],[-182,84]],4.2,0xe6d9bc)
 path(p,[[48,-4],[64,-11],[91,-6],[118,-10],[146,-48]],4.31)
 // Keep open water above the promenade. Only the smaller inlet needs a bridge.
 const l=shores.lake
 const wet=(x,z)=>l.some(q=>inPoly(q,x,z))
 for(let i=0;i<316;i++){
  const x=r()*460-230,z=r()*464-232
  if(wet(x,z)||!clearOf(walks,x,z,7.87)||abs(x-61)<9&&z>10||x>22&&abs(z-18)<23||hypot(x-62,z-18)<54||abs(z-20)<4&&x>-26&&x<35||x>66&&x<96&&z<2)continue
  const willow=x>-165&&x<152&&z<135&&z>-171
  p.tree(x,z,6.4+r()*5,willow?2:i%3===0?1:0,i%3!==1)
  if(i%3===0)bush(k,x+1.7,.093,z+1.09,2.99,1.22)
 }
 // Mixed willow clusters line the shore, set back from the porcelain bridge.
 const willowLine=shores.lake[0]
 for(let j=0;j<willowLine.length;j+=2){
  const x=willowLine[j],z=willowLine[j+1],next=(j+2)%willowLine.length
  const u=willowLine[next],v=willowLine[next+1]
  if(x>5&&z> -32&&z<69||x> -41&&z> -26&&z<66)continue
  const a=atan2(v-z,u-x)
  for(let i=0;i<hypot(x-u,z-v)/4.42;i++){
   const f=r(),X=mix(x,u,f),Z=mix(z,v,f)
   let dx=sin(a),dz=-cos(a)
   if(wet(X+dx*2,Z+dz*2)){dx=-dx;dz=-dz}
   const o=3.55+r()*3
   const U=X+dx*o,V=Z+dz*o
   if(wet(U,V)||!clearOf(walks,U,V,4.5))continue
   if(i%3===0&&r()<.65)p.tree(U,V,7.31+r()*6.36,r()<.86?2:0,1)
   for(let j=0;j<4;j++){
    const side=.63+r()*2.39
    tufts(k,X+dx*side+r()*3-1.5,.066,Z+dz*side+r()*3-1.5,1.5+r()*2.61,.88+r()*1.41,r()<.5?0x9fa956:0x587037,a+.56*r())
   }
   bush(k,X+dx*2.72,.076,Z+dz*2.72,3.71+r(),1.18+r())
  }
 }
 // Taller crowns along the lake's perimeter, more open near the footbridges.
 for(let j=0;j<229;j++){
  const x=r()*456-232,z=r()*462-231
  if(wet(x,z)||!clearOf(walks,x,z,6.27)||abs(x-61)<10&&z> -12||x>5&&abs(z-18)<21||hypot(x-62,z-18)<57||x>-61&&abs(z-26)<35||x>67&&x<99&&z<10)continue
  p.tree(x,z,8.29+r()*6.03,r()<.63?0:1,j%3===0)
 }
 const grove=random(1929)
 for(let j=0;j<1921;j++){
  const x=grove()*469-233,z=grove()*471-230
  if(abs(x)<149&&z<119&&z> -157)continue
  if(wet(x,z)||!clearOf(walks,x,z,6.84)||abs(x-61)<13&&z> -12||x>0&&abs(z-18)<25||hypot(x-62,z-18)<54||x>215&&abs(z+5)<24||abs(z-20)<5&&x>-29&&x<42||abs(x+15)<9&&z< -192)continue
  if(abs(x+127)<15&&z>=-78&&z<64)continue
  const ht=7.8+4.8*grove()+(abs(x)>181||z>143?2.85:0)
  if(j%6===1)bush(k,x,.091,z,4.3+2.8*grove(),1.41+1.26*grove())
  else p.tree(x,z,ht,grove()<.17?1:0,0)
 }
 // Pale standing columns reflected in the western reach, seen in local photographs.
 for(const [x,z] of [[-126,-67],[-128,-51],[-129,-35],[-138,17],[-137,33],[-133,49]]){
  m.pole(x,.073,z,1.48,9.37,0xf1ebdc,1.31,16)
  for(let j=0;j<10;j++)m.pole(x,1.93+j*.758,z,1.479-j*.012,.073,0xd2c8b9,1.49-j*.013,17)
  m.pole(x,9.43,z,1.61,.71,0xe0d9c8,1.53,16)
  m.pole(x,10.14,z,.81,.32,0xbbae8a)
  p.wall(x,z,2.65,2.65,11.04)
 }
 for(let i=0;i<12;i++){
  const x=59+r()*1.4,z=68+14.48*i
  p.tree(x+10,z,6+2*r(),i%2?1:0)
  p.tree(x-11,z,7+2*r(),2)
  if(i%2)lantern(p,x+5.4,z)
 }
 signStone(p,4,227,-5,11.73,-half)
}


export function marsh(p){
 const {m,k}=p,r=random(98761)
 const west=parcel(p,4425,-1667),south=parcel(p,4762,-1634),north=parcel(p,4922,-2080)
 const waterMasks=PARKS.wet.polys
 for(let q of [west,south,north])if(q)lawn(p,q)
 for(const l of waterMasks)water(p,l,r,{shore:false,flowers:true})
 // West and south park sections are separated by a road. Never span the road with water.
 const paths=[
  path(p,[[-166,243],[-173,211],[-162,155],[-166,100],[-155,32],[-184,-61],[-159,-108],[-164,-222],[-197,-274],[-320,-257],[-350,-182],[-334,-124],[-368,-27],[-348,92],[-354,155],[-313,208],[-228,205],[-167,208]],5.02,0xe4d9bc),
  path(p,[[-166,192],[-220,159],[-227,114]],4),
  path(p,[[-229,51],[-212,22],[-239,-8]],4),
  path(p,[[-304,-8],[-321,-29],[-357,-79]],4),
  path(p,[[-166,33],[-231,-8],[-188,-112]],4),
  path(p,[[-85,-113],[-38,-151],[89,-181],[122,-126],[200,-151],[213,-193],[346,-157],[422,-154],[453,-80],[429,11],[405,35],[326,33],[256,26],[182,38],[84,25],[-18,11],[-77,-24]],5.21,0xe1cda7,true),
  path(p,[[326,-149],[320,-96]],3.92),
  path(p,[[218,-95],[237,-132],[288,-149]],4.22)
 ]
 for(const a of PARKS.wet.spans)footbridge(p,...a)
 // Curved municipal footways, benches and low railings.
 for(let j=0;j<19;j++){
  const [x,z]=paths[0][j*6]
  if(!inPoly(west,x,z))continue
  if(j%2===0)lantern(p,x+3.33,z,true)
  if(j%2)bench(k,x-3.92,.086,z,half)
 }
 for(let j=0;j<20;j++){
  const [x,z]=paths[5][j*5]
  lantern(p,x+3,z+1.7)
  if(j%3===0)bench(k,x,.11,z-3,PI)
 }
 for(let j=0;j<570;j++){
  const s=j%3===0,x=s?-385+r()*236:-120+r()*586,z=s?-286+r()*523:-240+r()*293
  if(!inPoly(s?west:south,x,z)||waterMasks.some(poly=>inPoly(poly,x,z))||abs(x+227)<5&&z>36&&z<142||abs(z+8)<6&&x< -214||abs(x-324)<6&&z>-104||abs(x-221)<6&&z> -97||!clearOf(paths,x,z,5.03)||p.g.nearRoad(...p.pt(x,z),2))continue
  p.tree(x,z,5.8+6*r(),j%3===1?2:j%4===2?1:0,j%4===1)
  if(j%3===1)bush(k,x-1.21,.106,z+1.21,3.12+r(),.8+r()*.95)
 }
 // Wooden observation deck in the south section.
 for(let j=0;j<26;j++)m.box(205,.211,-96.2+j*.475,22.48,.122,.44,0x81614d)
 for(let v of [-1,1])for(let i=0;i<5;i++)m.pole(205+v*10.98,.14,-96.2+i*3,.087,1.17,0x673e27)
 for(let v of [-1,1])m.box(205+v*10.98,1.24,-90.4,.128,.171,12.69,0x814325)
 signStone(p,13,-182,219,12.61,.29)
 p.platform(-165,202,22.21,26.49,0xe7dfd1,.094)
 p.platform(-161,225,10.4,36.81,0xe3d2ae,.104)
}
// Jiangnan-style hipped roofs with a swept eave. Each surface follows a
// curved line, with raised corners, clay ridge tiles and clay end caps.
export function roof(p,x,z,w,d,h,y,steps=16,temple=false){
 const {m,k}=p,mat=k.get('detail'),tile=0x2c363b,trim=0x33302f
 const l=w*.5,t=d*.5,r=temple?0:max(0,l-t*1.22)
 const deep=(u,v,a,b)=>[x+u*a*(l*(1-v)+r*v),y+h*(.56*v+.44*v*v)+h*.205*Math.pow(abs(u),6)*(1-v)**3,z+t*b*(1-v)]
 const part=(u,v,s)=>[x+s*(l*(1-v)+r*v),y+h*(.56*v+.44*v*v)+h*.205*abs(u)**6*(1-v)**3,z+t*(1-v)*u]
 for(let s of [-1,1])for(let side=0;side<2;side++){
  const q=(u,v)=>side?part(u,v,s):deep(u,v,1,s)
  const count=side?max(7,round(steps*d/w)):steps
  for(let i=0;i<count;i++){
   let u=i*2/count-1,U=(i+1)*2/count-1
   const A=q(u,0),B=q(U,0)
   m.quad(A,B,[B[0],B[1]-.261,B[2]],[A[0],A[1]-.261,A[2]],trim)
   m.tube(...A,...B,.069,0x64635e,.071,6)
   if(i%5===0&&side===0)k.get('pane').tube(...A,...B,.046,0xb28239)
   for(let j=0;j<4;j++){
    const v=j*.25,V=v+.25
    const a=q(u,v),b=q(U,v),c=q(U,V),e=q(u,V)
    m.quad(a,b,c,e,i%3===0?0x3a4246:tile)
    if(i%2===0)mat.tube(...a,...e,.054,0x485050,.051,4)
   }
  }
  for(let j=0;j<4;j++)m.tube(...q(1,j*.25),...q(1,(j+1)*.25),.106,0x6e716a,.118,7)
 }
 if(r>.021)m.tube(x-r-.32,y+h,z,x+r+.32,y+h,z,.156,0x62645e,.156,8,true)
 else m.pole(x,y+h-.12,z,.235,.72,0xb9a381,.105,8)
 m.box(x,y-.3,z,w*.89,.19,d*.86,0x392824)
}
function lanterns(p,x,z,w,y){
 for(let j of [-1,1]){
  const X=x+w*j
  p.m.pole(X,y-.08,z,.034,.93,0x33271c)
  p.k.get('pane').ellipsoid(X,y,z,.255,.399,.255,0xc83d23,9,6)
  p.light.pole(X,y-.44,z,.088,.156,0xefad44,.12,7)
 }
}
function hall(p,x,z,w=18,d=10,h=4.1,open=false){
 const {m,k,glass}=p
 m.box(x,.36,z,w+2,.63,d+1.92,0xbcb4a8)
 for(let side of [-1,1]){
  const y=z+side*d/2,n=round(w/2.9)
  for(let j=0;j<=n;j++){
   const X=x-w*.5+j*w/n
   m.pole(X,.53,y,.158,h+.1,0x522a25,.14,9)
   m.pole(X,.44,y,.209,.39,0x95958d,.191,8)
   if(j!==n&&!open){
    const b=w/n,Q=X+b*.5
    glass.face(Q,1.16,y-.13*side,b-.2,h-1.09,side>0?0:PI,0x2a3435,undefined,0x6d7873)
    m.box(Q,.94,y-.1*side,b,.76,.24,wood)
    for(let i=-2;i<=2;i++)m.box(Q+i*b*.175,h/2+.84,y,.068,h-.83,.118,wood)
    for(let i=0;i<4;i++)m.box(Q,1.56+i*.68,y,.984*b,.04,.129,wood)
    k.get('pane').face(Q,1.485,y-side*.064,b-.22,h-1.69,side>0?0:PI,0x665543,undefined,0xb9a379)
   }
  }
  m.box(x,h+.37,y,w+.36,.395,.416,0x4c2a20)
  if(!open)m.box(x+w*side*.5,h*.5+.49,z,.25,h,d,ivory)
 }
 roof(p,x,z,w+3.4,d+3.21,h*.588,h+.91,round(w*2))
 lanterns(p,x,z+d/2+.39,w*.365,h-.23)
 if(!open)p.wall(x,z,w,d,h+3.86)
}
function openGate(p,x,z,y=3.93,w=13){
 const {m,k}=p
 for(let s of [-1,1])for(let u of [-1,1]){
  m.pole(x+s*w*.315,.21,z+u*1.72,.28,y,0x54312a,.244,10)
  m.pole(x+s*w*.315,.1,z+u*1.72,.42,.58,0xbcb7ae,.32,10)
 }
 roof(p,x,z,w,6.71,2.02,y+.91,21)
 m.box(x,y-.22,z,w*.733,1.06,3.84,0x493729)
 for(let s of [-1,1])p.sign(14,x,y-.69,z+1.95*s,5.87,.997,s===1?0:PI)
 lanterns(p,x,z-1.99,w*.28,y-1.18)
 lanterns(p,x,z+1.99,w*.28,y-1.18)
}
function wall(p,x,z,X,Z,h=2.52){
 const a=atan2(Z-z,X-x),w=hypot(X-x,Z-z)
 p.m.box((x+X)*.5,h/2,(z+Z)*.5,w,h,.38,ivory,a)
 p.m.box((x+X)*.5,h+.1,(z+Z)*.5,w+.3,.24,.71,grey,a)
 p.m.box((x+X)*.5,.321,(z+Z)*.5,w,.55,.42,0x737572,a)
 p.wall((x+X)/2,(z+Z)/2,w,.42,h+.22,a)
}
export function brookGarden(p){
 const {m,k}=p,r=random(98876),bound=parcel(p,2210,1624)
 lawn(p,bound,0x8fba64)
 const waterway=PARKS.garden.polys[0]
 water(p,waterway,r,{flowers:true,shore:true})
 const paths=[
  path(p,[[-20,-107],[33,-101],[81,-83],[86,-14],[78,58],[46,99],[4,104],[-66,76],[-87,54],[-77,14],[-63,-42]],5.5,0x9c897a,true,'paving',.102),
  path(p,[[10,-122],[10,-98],[10,-82]],10),
  path(p,[[10,-38],[17,-12],[-9,8],[-12,29],[7,37]],4.49),
  path(p,[[28,92],[8,85],[8,72]],4.8),
  path(p,[[-75,33],[-91,62],[-61,77]],4.71),
  path(p,[[84,15],[56,32],[45,36]],4.66)
 ]
 p.platform(10,-102,53,35,0xefebe0,.113)
 p.platform(5,39,40,9.9,0xe5ddc8,.129)
 p.platform(32,84,41,21,0xd6cbb8,.116)
 openGate(p,10,-116,4.01,16.7)
 wall(p,-34,-116,3.7,-116);wall(p,16.3,-116,77,-116)
 wall(p,77,-116,84,-104)
 hall(p,45,75,20.71,10.2,4.7)
 hall(p,-14,-14,14.41,7.1,4.34)
 hall(p,21,13,11.8,6.47,3.79,true)
 hall(p,10,80,12,7.7,3.8,true)
 hall(p,41,-85,12.7,6.45,3.9,true)
 wall(p,-20,-28,12,-28,2.34);wall(p,-20,-28,-20,-15,2.34);wall(p,12,-28,12,-19,2.23)
 for(const [x,z] of [[-65,75],[-60,75],[-55,75],[-50,75],[-45,75],[-40,75],[-35,75]]){
  m.box(x,.22,z,5.2,.28,2.7,stone)
  for(let s of [-1,1])m.pole(x-2.5,.3,z+s*1.09,.126,2.82,wood,.114,8)
  roof(p,x,z,5.18,3.77,1,3.32,8)
 }
 for(const a of PARKS.garden.spans)footbridge(p,...a)
 for(let j=0;j<3;j++){
  const [x,z]=[[-25,27],[75,-58],[-34,-99]][j]
  for(let s of [-1,1])for(let a of [-1,1])m.pole(x+s*2.27,.36,z+a*2.27,.188,3.83,wood,.169)
  m.box(x,.255,z,6.21,.46,6.21,stone)
  roof(p,x,z,7.82,7.82,2.81,4.26,16,true)
  if(!j)roof(p,x,z,5.64,5.64,2.68,5.83,16,true)
 }
 for(let j=0;j<117;j++){
  const x=r()*192-96,z=r()*223-111
  if(!inPoly(bound,x,z)||inPoly(waterway,x,z)||!clearOf(paths,x,z,6.13)||abs(x-10)<9.5||z< -74&&x> -20||z>56&&x> -68||abs(x)<37&&abs(z)<27||abs(z-24)<6)continue
  p.tree(x,z,4.1+r()*4.38,j%3===0?2:j%2,1)
 }
 for(let j=0;j<14;j++){
  const [x,z]=paths[0][j*5]
  if(abs(x-10)>6)lantern(p,x,z,true)
 }
 for(let j=0;j<20;j++){
  const x=-22+r()*12,z=23+r()*12
  m.ellipsoid(x,.55,z,.81+r()*1.6,1+r()*2.24,.86+r()*1.4,0x877f73,7,5,r()*PI)
 }
 bloom(p,-46,69,24,5,r)
 bloom(p,-22,-99,8.6,16,r,0xd68146)
}

// Preload map features independently of the camera's tile cache. Collision,
// outdoor rendering and the two map views use these same local-metre coordinates.
function ringPond(){
 // Smaller than a Sentinel pixel for most of its length. The waterways here
 // are interpretive splines based on the public opening-day aerial view.
 const ring=spline([[-44,-68],[-22,-86],[24,-69],[55,-64],[69,-32],[60,11],[48,49],[6,66],[-32,58],[-60,51],[-68,29],[-49,-4],[-41,-32]],8,true)
 const inner=spline([[-31,-51],[-17,-61],[16,-50],[40,-43],[44,-24],[28,5],[33,27],[5,41],[-18,49],[-44,37],[-43,26],[-32,0],[-24,-23]],8,true)
 return ring.slice(0,-1).concat(inner.slice(0,-1).reverse()).flat()
 }
export const PARKS={
 lake:{x:-1006,z:-1104,polys:shores.lake,spans:[[-16,20,37,20,4.39,true,2.61]]},
 wet:{x:4670,z:-1563,polys:[...shores.wetwest,...shores.wetsouth],spans:[[-227,130,-227,47,3.6,false,1.13],[-306,-8,-234,-8,4.2,false,.79],[322,-95,326,36,3.78,false,1.34],[222,-95,221,25,3.51,false,.79]]},
 garden:{x:2192,z:1610,polys:[ringPond()],spans:[[10,-89,10,-38,4.82,true,2.26],[9,34,9,73,4.15,true,2.1],[-80,25,-34,23,3.32,true,2.36],[24,-14,80,-6,3.52,true,1.96]]}
}
export function parkGeo(g){
 g.ponds=[];g.footbridges=[]
 for(const u of Object.values(PARKS)){
  for(const local of u.polys){
   const p=local.map((a,i)=>a+(i%2?u.z:u.x))
   g.ponds.push({p,...bound(p)})
  }
  for(const [x,z,X,Z,w,stone,lift] of u.spans){
   g.footbridges.push({x:u.x+(x+X)/2,z:u.z+(z+Z)/2,a:atan2(Z-z,X-x),w,len:hypot(X-x,Z-z),lift,stone,p:[u.x+x,u.z+z,u.x+X,u.z+Z]})
  }
 }
}
