import * as T from 'three'
import {PI,TAU,sin,cos} from './math.js'
import {tint} from './mesh.js'

// The road network leaves a tiny island in the four-way crossing.
// Centre from the four mapped pavement axes. The plinth & pose are estimates.
export const STAG={x:455.7,z:-5775.7,a:.117}
const finish=0xe3ae42,shadow=0x9c6623,highlight=0xf5c557
function bronze(b,profile,color=finish,n=12,detail=2){
 const knots=profile.map(q=>new T.Vector3(q[0],q[1]+10,q[2]))
 const path=new T.CatmullRomCurve3(knots,false,'centripetal')
 const num=(knots.length-1)*detail
 let edge=new T.Vector3(0,0,1)
 const lastIndex=b.p.length/3
 for(let i=0;i<=num;i++){
  const p=path.getPoint(i/num),u=path.getTangent(i/num)
  const v=edge.clone().cross(u).normalize()
  edge=u.clone().cross(v).normalize()
  const index=Math.min(knots.length-2,Math.floor(i/detail)),t=i/detail-index
  const a=profile[index],c=profile[index+1]
  const ry=Math.max(.003,(1-t)*a[3]+t*c[3]),rz=Math.max(.003,(1-t)*(a[4]??a[3])+t*(c[4]??c[3]))
  for(let j=0;j<n;j++){
   const co=cos(j*TAU/n),si=sin(j*TAU/n)
   const point=p.clone().addScaledVector(v,ry*co).addScaledVector(edge,rz*si)
   const normal=v.clone().multiplyScalar(co/ry).addScaledVector(edge,si/rz).normalize()
   b.vertex(point.toArray(),normal.toArray(),tint(color,.961+normal.y*.093))
   if(!i)continue
   const g=lastIndex+i*n,k=g+j,h=g+(j+1)%n
   b.index.push(k-n,h-n,h,k-n,h,k)
  }
 }
}
function stag(b){
 // Withers, narrow waist, croup. Model scale is five metres, hoof to crown.
 bronze(b,[[-1.21,2.13,0,.014],[-1.094,2.196,0,.363,.322],[-.775,2.182,0,.535,.395],[-.21,2.041,0,.494,.38],[.316,1.983,0,.398,.322],[.752,1.923,0,.45,.381],[1.038,1.857,0,.375,.362],[1.208,1.84,0,.028]],finish,20,4)
 bronze(b,[[-.568,2.017,0,.207],[-.838,2.336,0,.392,.333],[-1.024,2.677,-.011,.318,.26],[-1.092,3.014,-.04,.224,.177],[-1.145,3.257,-.065,.189,.163],[-1.236,3.399,-.085,.035]],finish,18,4)
 bronze(b,[[-.91,3.421,-.04,.024],[-1.083,3.423,-.06,.239,.199],[-1.286,3.45,-.092,.219,.177],[-1.486,3.498,-.121,.139,.131],[-1.702,3.59,-.14,.109,.115],[-1.775,3.611,-.146,.026]],highlight,16,4)
 bronze(b,[[-1.214,3.288,-.08,.051],[-1.402,3.318,-.097,.092,.118],[-1.679,3.508,-.139,.046,.094],[-1.702,3.531,-.14,.018]],finish)
 b.ellipsoid(-1.743,13.631,-.147,.063,.057,.096,shadow)
 bronze(b,[[.904,1.989,0,.084],[1.161,2.105,0,.097],[1.418,2.208,0,.047],[1.484,2.271,0,.001]],highlight)
 for(const side of [-1,1]){
  const z=side*.246
  // Raised forelegs, bowed knees and trailing hind legs, staggered in depth.
  const knee=side>0?-1.85:-1.49,toe=side>0?-1.537:-1.27
  const head=side>0?.22:0
  bronze(b,[[-.562,2.39,z,.038],[-.801,2.174,z,.214,.141],[-1.009,1.903,z,.122],[-1.212,1.85+head,z,.108],[(knee-1.2)/2,1.836+head,z,.069],[knee,1.787+head,z,.095,.083],[knee+.079,1.569+head,z,.064],[toe-.057,1.224+head,z,.038],[toe,1.102+head,z,.048],[toe-.045,1.016+head,z,.026]],finish,11,3)
  bronze(b,[[toe-.003,1.081+head,z,.041],[toe-.055,.997+head,z,.069],[toe-.088,.871+head,z,.025]],shadow)
  const ankle=side>0?1.92:1.353,foot=side>0?2.115:1.229
  bronze(b,[[.793,2.245,z,.027],[.803,1.923,z,.296,.162],[.718,1.638,z,.256,.159],[.592,1.427,z,.152,.114],[.791,1.281,z,.137],[(ankle+.807)/2,1.047,z,.079],[ankle,.794,z,.087],[ankle*.64+foot*.36,.581,z,.057],[foot,.29,z,.047],[foot-.021,.174,z,.07],[foot-.112,.127,z,.022]],finish,13,3)
  bronze(b,[[foot-.041,.196,z,.056],[foot-.11,.108,z,.085],[foot-.153,.048,z,.078],[foot-.176,.011,z,.027]],shadow)
  b.ellipsoid(-1.342,13.488,side*.16-.091,.037,.034,.021,0x734219)
  bronze(b,[[-1.122,3.472,-.057+side*.089,.014],[-.99,3.576,-.054+side*.227,.089,.041],[-.823,3.706,-.062+side*.311,.008]],highlight)
  const beam=(...points)=>bronze(b,points.map(([x,y,d,r])=>[x+(side===1?.037:0),y,side*d-.066,r]),highlight,9,3)
  beam([-1.185,3.551,.102,.078],[-1.149,3.808,.18,.062],[-1.03,3.976,.295,.057],[-.795,4.185,.435,.051],[-.413,4.34,.561,.044],[-.037,4.593,.634,.035],[.294,4.857,.618,.012],[.322,4.963,.594,.004])
  beam([-1.161,3.766,.175,.047],[-1.302,3.935,.248,.037],[-1.474,4.003,.274,.022],[-1.601,4.146,.307,.003])
  beam([-.993,4.003,.33,.051],[-.958,4.237,.384,.041],[-1.086,4.52,.446,.021],[-1.049,4.71,.446,.001])
  beam([-.694,4.208,.483,.044],[-.535,4.474,.551,.037],[-.574,4.696,.581,.018],[-.478,4.938,.603,.003])
  beam([-.221,4.451,.631,.037],[-.079,4.713,.691,.032],[-.075,4.932,.701,.01],[-.013,5,.692,.002])
 }
}
export function goldenDeer(l){
 const b=l.m,m=l.k.get('metal'),a=PI/8
 l.wall(0,0,3.59,3.63,10)
 b.disc(0,.146,0,3.12,3.09,0x757b64,16)
 b.pole(0,.087,0,2.92,.34,0x4a4b45,2.92,8,true,a)
 b.pole(0,.425,0,2.73,.26,0x5c4143,2.68,8,true,a)
 for(let j=0;j<11;j++){
  const y=.675+j*.826,c=j%2?0x8b5350:0x89514f
  b.pole(0,y,0,2.461,.826,0x623936,2.461,8,false,a)
  l.k.get('granite').pole(0,y+.018,0,2.474,.803,c,2.474,8,false,a)
 }
 b.pole(0,9.748,0,2.537,.176,0x6a4946,2.536,8,true,a)
 b.pole(0,9.923,0,2.51,.085,0x44342b,2.51,8,true,a)
 for(let i=0;i<22;i++){
  const v=i*TAU/22
  b.ellipsoid(2.91*sin(v),.479,2.91*cos(v),.45,.377,.45,i%3?0x425d29:0x526934,8,4)
 }
 for(const side of [-1,1]){
  m.pole(0,.266,side*2.83,.046,4.877,0x424344,.046,8,true)
  m.box(0,5.01,side*2.83,.988,.099,.08,0x373737)
  for(const i of [-1,1]){
   m.box(i*.239,5.267,side*2.83,.432,.44,.16,0x343236)
   l.light.box(i*.239,5.311,side*2.743,.371,.372,.018,0xffedc7)
  }
 }
 stag(l.k.get('gilt'))
}

