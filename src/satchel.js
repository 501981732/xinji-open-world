// The leather flap and the removable workbench motif share one curved surface.
// The pack swings on its own bone while the two shoulder straps stay put.
import {abs,cos,sin,PI,ease} from './math.js'
import {tint,blend} from './mesh.js'
import {patch,profile,cord,trace,seam,roundEdge,sides,LEATHER,METAL,CLOTH} from './needle.js'
const brass=0xb79056,thread=0xf3bc7f
const origin=[0,.38,.127]
export function packJoint(bone){bone('ruck','spine',...origin)}
export const lid=(x,y)=>.279-.758*x*x-.051*(y-.308)-1.84*(y-.308)**2
export function applique(o,player){
 const v=o.geometry.getAttribute('position')
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i)
  v.setZ(i,lid(x,y+.308)-origin[2]+.0021)
 }
 o.geometry.computeVertexNormals()
 o.position.set(0,.308-origin[1],0);o.receiveShadow=true
 player.ruck.add(o);o.visible=!!player.p.pack
}
function harness(m,s,leather){
 m.kind=LEATHER
 const route=[
  [0,.122,.371,.172,.017],[1,.139,.47,.047,.022],[2,.129,.485,-.029,.023],
  [3,.122,.462,-.093,.023],[4,.109,.382,-.138,.022],[5,.098,.29,-.152,.021],
  [6,.105,.228,-.132,.016],[7,.144,.161,-.092,.013],[8,.17,.121,-.016,.013],
  [9,.164,.093,.082,.013],[10,.131,.085,.184,.009]]
 const path=(t,v=0,bump=0)=>{
  const [x,y,z,r]=profile(route,t*10),d=v*r
  const a=PI*.5*ease(.529,.824,t)
  return [s*(x+d*cos(a)+bump*sin(a)),y-d*sin(a)+bump*ease(.5,.15,t),
   z-bump*ease(.208,.351,t)*ease(.785,.61,t)+d*.23]
 }
 // Slightly padded front with lighter skived edges.
 m.on('spine','ruck',(x,y,z)=>ease(.091,.174,z))
 patch(m,31,6,(u,v)=>path(u,2*v-1,.0025+.005*sin(v*PI)),
  (u,v)=>tint(leather,.672+.59*sin(v*PI)),s<0)
 for(const side of sides){
  cord(m,trace(31,t=>path(t,side,.0023)),.0021,tint(leather,.711),5)
  seam(m,t=>path(.186+.41*t,side*.771,.0064),36,tint(thread,.639))
 }
 m.on('spine')
 const [x,y,z]=path(.564,0,.012)
 m.kind=METAL
 cord(m,roundEdge(m,x,y,z,.043,.021,.004),.00241,brass)
 m.tube(x-.019,y,z-.001,x+.019,y,z-.001,.0019,brass)
 if(s===1){
  const p=path(.367,0,.01)
  m.kind=LEATHER;m.box(...p,.034,.027,.005,0x46271d)
  m.kind=METAL
  for(let k of sides)m.tube(p[0]+k*.005-.0037,p[1]-.005,p[2]-.003,p[0]+k*.005+.0037,p[1]+.005,p[2]-.005,.0019,brass,.0019,6)
 }
}
function closure(m,s,leather){
 const hook=(u,v,w=0)=>{
  const x=s*.094+v*.0126,y=.176+.219*u+.0048*v*v*ease(.08,0,u)
  return [x,y,lid(x,y)+.012+w-.004*ease(.28,.19,y)]
 }
 m.kind=LEATHER
 patch(m,19,6,(u,v)=>hook(u,2*v-1,.003*sin(PI*v)),(u,v)=>tint(leather,.663+.48*sin(v*PI)))
 for(const side of sides){
  seam(m,t=>hook(t,.679*side,.0027),22,thread,.00068)
  cord(m,trace(13,t=>hook(t,side)),.00123,tint(leather,.623),5)
 }
 m.kind=METAL
 const [x,y,z]=hook(.246,0,.007)
 cord(m,roundEdge(m,x,y,z,.035,.033,.0051),.00276,brass,7)
 m.tube(x-.015,y,z,x+.015,y,z,.00211,brass,.00211,7)
 m.tube(x,y,z+.001,x,y+.016,z,.00226,brass,.00146,7)
 for(const u of [.065,.414,.48,.837]){
  m.ellipsoid(...hook(u,0,.0034),.00359,.00359,.00232,u===.065||u===.837?brass:0x2a1c18,9,5)
 }
 m.kind=LEATHER
 cord(m,trace(9,u=>{
  const [x,y,z]=hook(1,0)
  return [x-s*u*.034,y+.026*sin(u*PI)+.015*u,z-u*.116]
 }),u=>.0094+.0017*u,leather,8)
}
export function satchel(m,p){
 const c=p.pack,dark=tint(c,.49),strap=blend(0x4a2c21,dark,.296)
 for(const s of sides)harness(m,s,strap)
 m.on('spine','ruck',()=>1);m.kind=LEATHER
 m.cloth([[.022,.093,.047,.171,.618],[.03,.121,.059,.179,.827],[.046,.134,.072,.183,.879],
  [.081,.14,.075,.183,.994],[.131,.141,.074,.182,1.034],[.221,.136,.073,.181,.918],
  [.307,.135,.073,.176,1.092],[.355,.13,.069,.17,1.071],[.387,.119,.059,.17,1.152],
  [.403,.099,.049,.171,.985],[.409,.069,.04,.171,.743]],c,32,.51)
 const border=(u,v,extra=0)=>{
  const x=(u*2-1)*(.132-.014*v**6-.009*(1-v)**9)
  const y=.213+.187*v+.029*(abs(2*u-1)**8)*(1-v)-.019*abs(2*u-1)**5*v**6
  return [x,y,lid(x,y)+extra]
 }
 patch(m,30,12,border,(u,v)=>tint(c,1.135-.282*(2*u-1)**8-.161*(1-v)**10),true)
 patch(m,27,3,(u,v)=>border(u,0,-v*.023),dark)
 for(const s of sides){
  const e=(s+1)*.5
  patch(m,16,3,(u,v)=>border(e,u,-v*.065),dark,s<0)
  cord(m,trace(18,t=>border(e,t)),.0021,dark)
  seam(m,t=>border(e-s*.023,t,.0013),19,thread)
  closure(m,s,strap)
  m.kind=LEATHER
  const x=s*.127
  m.cloth([[.052,.012,.024,.184,.667,x],[.073,.021,.041,.189,.931,x],[.151,.018,.04,.189,1.071,x],
   [.164,.018,.04,.189,.951,x],[.169,.017,.04,.189,.827,x]],tint(c,.721),14,.526)
  cord(m,[[s*.144,.077,.148],[s*.147,.161,.146],[s*.138,.262,.146],[s*.132,.34,.148],[s*.119,.39,.144]],.0028,dark)
 }
 patch(m,22,4,(u,v)=>{
  const [x,y,z]=border(u,1)
  return [x,y+.0135*sin(v*PI),z-.097*v]
 },(u,v)=>tint(c,1.18-.351*v),true)
 cord(m,trace(36,t=>border(t,0)),.0027,dark)
 seam(m,t=>border(t,.031,.0015),31,thread,.00084)
 // Small maker's mark hidden under the player's own leatherwork.
 const badge=(u,v)=>{
  const x=(2*u-1)*.037,y=.288+v*.04
  return [x,y,lid(x,y)+.00067]
 }
 patch(m,8,4,badge,dark,true)
 for(const s of sides){
  const x=s*.008
  m.tube(x-.006,.3,.2806,x+.006,.316,.2801,.0034,brass,.0034,7)
 }
 // Rounded outside pocket, piped welt and a sliding brass pull.
 const pocket=(u,v,k=0)=>{
  const x=(u*2-1)*(.124-.019*(1-v)**5-.013*v**6)
  const y=.044+.142*v+.012*(2*u-1)**8*(1-2*v)
  return [x,y,.289-.017*(2*u-1)**6-.016*(2*v-1)**6+k]
 }
 patch(m,24,9,(u,v)=>pocket(u,v),(u,v)=>tint(c,.943-.196*(2*u-1)**6-.203*(1-v)**5),true)
 for(const v of [0,1]){
  patch(m,18,3,(t,u)=>pocket(t,v,-.047*u),dark,!v)
  patch(m,10,3,(t,u)=>pocket(v,t,-.048*u),dark,!!v)
  cord(m,trace(23,u=>pocket(u,v)),.00226,dark)
  cord(m,trace(11,u=>pocket(v,u)),.00226,dark)
 }
 seam(m,t=>pocket(.036+.928*t,.063,.00092),26,thread,.0007)
 cord(m,trace(22,t=>pocket(.06+.88*t,.724)),.0054,strap)
 m.kind=METAL
 seam(m,t=>pocket(.06+.88*t,.724,.0051),38,brass,.00142,.72)
 const [x,y,z]=pocket(.136,.724,.008)
 m.box(x,y,z,.013,.01,.007,brass)
 m.tube(x,y,z,x+.002,y-.028,z+.002,.0036,brass,.0051,6)
 m.kind=LEATHER
 cord(m,trace(16,t=>[.062*cos(PI*t),.391+.057*sin(PI*t),.159+.008*sin(PI*t)]),.0076,strap,8)
 m.kind=CLOTH
}
