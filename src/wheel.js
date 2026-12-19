import {abs,cos,sin,TAU} from './math.js'
import {Kit} from './mesh.js'
import {finish,panel} from './coachwork.js'

const steel=0x798088,inox=0xe4e6e9,graphite=0x252c34,iron=0x454e59
const point=(x,r,t)=>[x,r*cos(t),r*sin(t)]
function lathe(batch,profile,color,N=56){
 panel(batch,(u,v)=>{
  const [x,r]=profile[Math.round(v*(profile.length-1))]
  return point(x,r,u*TAU)
 },N,profile.length-1,color)
}
// Wheel local axis +x points outward. The red brake carrier turns with the
// knuckle but stays put when the tyre spins. One copy shared by the four hubs.
export function wheelSet(mats){
 const k=new Kit(mats),rubber=k.get('trim'),metal=k.get('alloy')
 const brake=new Kit(mats),red=brake.get('trim')
 lathe(rubber,[[-.077,.097],[-.121,.182],[-.129,.31],[-.126,.336],[-.117,.347],[-.097,.355],[0,.356],[.097,.355],[.117,.347],[.126,.336],[.13,.312],[.128,.287],[.119,.274],[.118,.263]],0x14171b)
 lathe(rubber,[[.129,.304],[.13,.306],[.131,.308],[.13,.31]],0x292d34)
 lathe(rubber,[[.125,.337],[.128,.335],[.129,.333]],0x212328)
 for(let line of [-.079,-.031,.031,.079]){
  lathe(rubber,[[line-.005,.356],[line+.005,.356]],0x080a0b,48)
 }
 for(let i=0;i<47;i++){
  const a=i*TAU/47
  for(let s of [-1,1]){
   rubber.quad(point(s*.038,.357,a),point(s*.039,.357,a+.011),point(s*.11,.352,a+.098),point(s*.11,.352,a+.075),0x080a0c)
   rubber.quad(point(.13,.331,a),point(.13,.324,a+.016),point(.13,.322,a+.087),point(.13,.33,a+.086),0x202328)
  }
 }
 // Recessed barrel, polished lip, iron rotor and cross-drilled surface.
 lathe(metal,[[.125,.273],[.125,.253],[-.059,.247],[-.06,.06]],graphite)
 lathe(metal,[[.125,.273],[.127,.269],[.127,.264],[.118,.261]],steel)
 lathe(metal,[[.125,.275],[.126,.273],[.126,.272]],inox)
 lathe(metal,[[.053,.078],[.053,.202],[.043,.206],[.037,.201]],steel)
 lathe(metal,[[.055,.076],[.055,.114],[.052,.122]],iron)
 for(let i=0;i<18;i++)for(let j=0;j<3;j++){
  const t=TAU*i/18+.067*j,r=.19-.021*j
  rubber.tube(...point(.052,r,t),...point(.055,r,t),.0059,0x151b1b,.0059,5,true)
 }
 for(let i=0;i<5;i++){
  const t=i*TAU/5
  const base=(h,r,off)=>point(h,r,t+off)
  // Paired, swept spokes. Mill only one bevel of each spoke.
  for(let s of [-1,1]){
   const a=base(.128,.056,-.023+s*.062),b=base(.153,.138,.037+s*.061),c=base(.133,.263,.134+s*.151)
   const d=base(.133,.263,.088+s*.172),e=base(.158,.136,-.051+s*.113),f=base(.13,.056,-.218+s*.191)
   const g=base(.105,.142,-.10+s*.141),h=base(.089,.266,.068+s*.208),l=base(.102,.062,-.286+s*.26)
   const aa=base(.125,.06,.209+s*.06),bb=base(.113,.139,.097+s*.08),cc=base(.098,.259,.175+s*.13)
   metal.quad(a,b,e,f,s<0?0x929ba5:0xd9dbe0)
   metal.quad(b,c,d,e,s<0?0xbac0c7:inox)
   metal.quad(f,e,g,l,iron);metal.quad(e,d,h,g,graphite)
   metal.quad(l,g,bb,aa,graphite);metal.quad(g,h,cc,bb,graphite)
   metal.quad(aa,bb,b,a,iron);metal.quad(bb,cc,c,b,graphite)
  }
  metal.tube(...base(.129,.048,.391),...base(.143,.048,.391),.01,inox,.009,6,true)
 }
 metal.tube(.014,0,0,.135,0,0,.093,graphite,.071,30,true)
 lathe(metal,[[.135,.062],[.14,.063],[.141,.066]],steel,36)
 metal.tube(.134,0,0,.144,0,0,.032,graphite,.031,26,true)
 lathe(metal,[[.145,.03],[.145,.026]],inox,32)
 metal.quad([.146,-.014,-.015],[.146,.013,0],[.146,-.014,.015],[.146,-.006,0],inox)
 red.ellipsoid(.068,.014,.176,.035,.122,.046,0xa0160c,14,8)
 for(let i=-2;i<=2;i++){
  const t=i*.161,d=.194-.004*abs(i)
  red.tube(...point(.049,d,1.55+t),...point(.094,d,1.55+t),.028,0xce2d16,.022,8,true)
 }
 red.box(.102,.01,.171,.005,.074,.009,0xf7dfbb)
 return {rim:finish(k),caliper:brake.make()}
}
