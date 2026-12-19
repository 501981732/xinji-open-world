import {Kit,lineShape} from './mesh.js'
import {PI,TAU,sin,cos,clamp} from './math.js'

const dark=0x171c20,red=0xef5424,silver=0x9ba5a8,coal=0x29323a
const cx=.336,cz=-.095,r=.167
function wheel(m,hive){
 const k=new Kit(m),b=k.get('solid'),u=k.get('metal')
 const edge=(x,r,a)=>[x,r*cos(a),r*sin(a)]
 for(let i=0;i<48;i++){
  const a=TAU*i/48,c=TAU*(i+1)/48
  b.tube(...edge(0,.327,a),...edge(0,.327,c),.028,i%2?0x181c20:0x202325,.028,8)
  for(const s of [-1,1]){
   u.quad(edge(s*.018,.281,a),edge(s*.018,.303,a),edge(s*.018,.303,c),edge(s*.018,.281,c),i%8===2?0xcec9b1:coal)
   u.tube(...edge(s*.019,.298,a),...edge(s*.019,.298,c),.0024,silver,.0024,4)
  }
  if(i%2===0){
   const s=i%4?-1:1
   u.tube(.036*s,0,0,...edge(.008*s,.287,a+.12*s),.0021,0xbaafa9,.002,4)
   if(i===14||i===38)b.tube(...edge(0,.212,a),...edge(0,.28,a),.011,0xeb9e32,.013,6)
  }
 }
 u.tube(-.096,0,0,.096,0,0,.027,0x393f47,.027,12,true)
 u.tube(-.063,0,0,-.071,0,0,.078,silver,.078,23,true)
 if(hive){
  for(let j=0;j<4;j++)u.tube(.042+j*.009,0,0,.049+j*.009,0,0,.072-j*.012,0x585b60,.072-j*.012,20,true)
 }
 return k.make()
}
export function bicycle(m){
 const k=new Kit(m),b=k.get('solid'),u=k.get('metal')
 for(const side of [-1,1]){
  u.tube(side*.07,.356,-.616,0,.901,-.479,.021,dark,.035,9)
  u.tube(side*.046,.554,-.563,0,.893,-.477,.025,red,.029,9)
  b.tube(side*.076,.356,.616,0,.789,.081,.017,red,.021,8)
  b.tube(side*.076,.356,.616,0,cx,cz,.016,red,.019,8)
 }
 b.tube(0,cx,cz,0,.81,.085,.027,red,.03,10)
 b.tube(0,cx,cz,0,.776,-.511,.042,red,.036,10)
 b.tube(0,.763,.057,0,.843,-.49,.027,red,.024,10)
 b.tube(0,.729,-.511,0,.911,-.474,.034,dark,.033,9)
 b.tube(0,.794,.077,0,.92,.113,.021,coal,.022,8)
 b.ellipsoid(0,.91,.1,.093,.035,.156,0x282727,14,6)
 b.ellipsoid(0,.914,-.002,.042,.022,.107,dark,12,5)
 u.tube(0,.902,-.472,0,1.015,-.539,.019,0x27282e,.021,9)
 u.tube(0,1.014,-.537,0,1.016,-.599,.024,dark,.023,8)
 b.tube(-.366,1.019,-.591,.366,1.019,-.591,.014,0x35373b,.014,10,true)
 for(const s of [-1,1]){
  b.tube(s*.245,1.019,-.591,s*.371,1.019,-.591,.021,dark,.021,12,true)
  b.tube(s*.223,1.019,-.591,s*.321,1.046,-.644,.006,coal,.005,6)
  lineShape(b,[[s*.232,1.019,-.591],[s*.117,.991,-.688],[s*.047,.891,-.687],[s*.019,.754,-.541]],.004,dark,4)
  b.tube(.081,cx+s*.095,cz,.081,.356+s*.059,.616,.006,0x252628,.006,5)
 }
 b.tube(-.122,cx,cz,.114,cx,cz,.025,0x515352,.024,11,true)
 u.tube(.059,cx,cz,.074,cx,cz,.104,0x3c484a,.104,24,true)
 u.tube(.071,cx,cz,.076,cx,cz,.081,0x909394,.082,16,true)
 k.get('light').box(0,.856,.143,.063,.036,.043,0xf22410)
 k.get('light').box(0,.978,-.602,.062,.036,.044,0xfff2d5)
 const group=k.make()
 const cranks=new Kit(m),pedals=[]
 for(let side of [-1,1]){
  cranks.get('metal').tube(side*.09,0,0,side*.091,-side*r,0,.021,coal,.014,8)
  const kit=new Kit(m),k=kit.get('solid')
  k.box(0,0,0,.109,.021,.097,dark)
  for(let v of [-1,1])k.box(0,.0,v*.047,.077,.013,.01,0xe1a439)
  const pedal=kit.make();pedals.push(pedal);group.add(pedal)
 }
 const crank=cranks.make(),wheels=[wheel(m,false),wheel(m,true)]
 group.add(...wheels,crank)
 crank.position.set(0,cx,cz)
 wheels[0].position.set(0,.356,-.616);wheels[1].position.set(0,.356,.616)
 group.spin=(dt,speed,phase,steer)=>{
  for(let w of wheels)w.rotation.x-=speed*dt/.355
  wheels[0].rotation.order='YXZ'
  wheels[0].rotation.y=-steer*clamp(.398-.029*speed,.06,.37)
  crank.rotation.x=-phase
  for(let i=0;i<2;i++){
   let v=i?1:-1
   pedals[i].position.set(v*.133,cx-v*r*cos(phase),cz+v*r*sin(phase))
  }
 }
 return group
}

