import * as T from 'three'
import {cos,sin,PI,dist2,ahead,rect,orientDistance} from './math.js'
import {tex,canvas,faceUV} from './mesh.js'
import {stopList,stationsOf,transfer} from './service503.js'

// Small two-sided wayfinding boards are game props. They share coordinates
// with the downloadable survey files and the walking interaction.
function posts(items){
 const n=8,m=Math.ceil(items.length/n),w=256,h=152
 const map=tex(canvas(n*w,h*m,c=>{
  c.textAlign='center';c.textBaseline='middle'
  for(let i=0;i<items.length;i++){
   const s=items[i]
   c.save();c.translate(i%n*w,Math.floor(i/n)*h)
   c.fillStyle=s.code===2?'#8b462a':'#047759';c.fillRect(0,0,w,h)
   c.font='900 39px system-ui';c.fillStyle='#fcfff4'
   c.fillText(s.sharedBoard?'2 · 503':String(s.code),s.sharedBoard?65:46,30,114)
   c.font='700 19px sans-serif';c.fillText('辛 集 公 交',s.sharedBoard?189:166,32,111)
   c.fillStyle='#f7f5e6';c.fillRect(0,58,w,57)
   c.fillStyle='#092e2a';c.font='800 29px sans-serif';c.fillText(s.name,w/2,88,w-12)
   c.fillStyle='#fefffa';c.font='600 20px sans-serif'
   c.fillText(s.sharedBoard&&s.dir===1?'范家庄 / 小章村方向':s.heading,w/2,131,235)
   c.restore()
  }
 }))
 const mat=new T.MeshLambertMaterial({map,emissive:0x191818,emissiveMap:map})
 return {mat,uv:i=>faceUV(i%n,Math.floor(i/n),n,m,.0018)}
}
// The freestanding stop and the curbside shelter have different footprints.
// Reserve space only where both projected road edges and walk paths clear it.
export function planShelter(g,s,all){
 const p=s.marker
 if(!p||s.code===503&&!s.sharedBoard||p.z>4430||p.z< -4790)return
 // Keep the paired landmark sight lines clear for seated passengers.
 for(const direction of s.link==='leather'?[1,-1]:[-1,1]){
  const walls=[],sign=ahead(p,p.h,0,.27)
  let free=true
  for(let j=0;j<8&&free;j++)for(const side of [.1,.82,1.52]){
   const q=ahead(p,p.h,direction*j*.864,side)
   if(!g.within(q.x,q.z)||g.solid(q.x,q.z,.572)||g.nearRail(q.x,q.z,1)||g.nearRoad(q.x,q.z,.318)||g.isWater(q.x,q.z)||Math.abs(g.ground(q.x,q.z)-p.y)>.195){
    free=false;break
   }
  }
  if(!free)continue
  walls.push(rect(sign.x,sign.z,1.178,.215,p.h,2.75,'公交站牌'))
  for(const [d,w,z,h] of [[1.46,2.7,1.16,2.09],[4.23,2.72,1.36,2.08],[4.23,2.1,.845,.71]]){
   const a=ahead(p,p.h,direction*d,z)
   walls.push(rect(a.x,a.z,d===4.23&&z<1?.492:.166,w,p.h,h,'候车亭'))
  }
  if(all.some(t=>t.foot&&dist2(t.foot,p)<150&&walls.some(b=>orientDistance(b,t.foot.x,t.foot.z)<.86)))continue
  return {walls,direction}
 }
}
export function streetStops(g){
 const items=[]
 for(const dir of [1,-1]){
  const main=stationsOf(g,dir,503),city=stationsOf(g,dir,2)
  items.push(...main)
  for(const s of city){
   const id=transfer(s)?.id
   const other=main.find(a=>a.id===id&&a.marker&&s.marker&&dist2(a.marker,s.marker)<.16)
   if(other)other.sharedBoard=true
   else items.push(s)
  }
 }
 return items
}
function posters(){
 const map=tex(canvas(1024,980,c=>{
  c.textBaseline='middle';c.textAlign='center'
  const palette=[['#2f5081','#ffb276','#ffe2a5','#1f3853','风从滹沱来','麦熟时节　·　冀中平原'],['#5c343c','#bd4947','#ffca78','#5c2232','千年皮都','皮贴画　·　辛集记忆'],['#16665d','#afdbac','#fcf5dd','#417943','梨花满枝','春光正好　·　辛集郊外'],['#454b73','#cb8178','#ffd299','#333449','夜幕初上','华灯正好　·　老城街巷']]
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512,Math.floor(i/2)*250);c.beginPath();c.rect(0,0,512,250);c.clip()
   const [a,b,t,d,name,small]=palette[i],sky=c.createLinearGradient(0,0,60,229)
   sky.addColorStop(0,a);sky.addColorStop(.91,b);c.fillStyle=sky;c.fillRect(0,0,512,250)
   c.fillStyle=t;c.beginPath();c.arc(387,117,68,0,6.284);c.fill()
   for(let j=0;j<2;j++){
    c.fillStyle=j===0?a:d;c.globalAlpha=j===0?.56:1
    c.beginPath();c.moveTo(0,250)
    for(let x=0;x<542;x+=3)c.lineTo(x,197+j*26+17*sin(x*.009+i-j*2)+8*cos(x*.028+i))
    c.lineTo(542,250);c.fill()
   }
   c.globalAlpha=1
   if(i===2){
    c.strokeStyle=d;c.lineWidth=5;c.beginPath();c.moveTo(551,15);c.quadraticCurveTo(408,50,294,189);c.stroke()
    for(let j=0;j<19;j++){
     const x=300+j*12,z=168-j*8+sin(j*12.5)*11+cos(j*2.71)*25
     for(let k=0;k<5;k++){c.beginPath();c.arc(x+6*cos(k*1.257),z+6*sin(k*1.257),5,0,6.284);c.fillStyle='#fff9f5';c.fill()}
     c.fillStyle='#d28253';c.beginPath();c.arc(x,z,3,0,6.283);c.fill()
    }
   }else if(i===0){
    for(let j=0;j<122;j++){
     const x=228+j*2.5,h=183+22*sin(j*.199)+18*cos(j*1.614)
     c.fillStyle=j%2?'#cc813a':t
     c.fillRect(x,h,1.45,244-h)
     for(let k=0;k<7;k++){
      c.beginPath();c.ellipse(x+(k%2?2:-2),h-k*3,2,4,k%2?.43:-.43,0,6.283);c.fill()
     }
    }
   }else{
    c.fillStyle=d
    for(let j=0;j<15;j++){
     const x=250+j*18,y=131+57*sin(j*12.78+i)+12*cos(j*3)
     c.fillRect(x,y,18,204-y+42)
     for(let w=0;w<2;w++)for(let v=0;v<7;v++)if((w+v+j)%4&&y+v*10<221){c.fillStyle=t;c.fillRect(x+3+w*7,y+5+v*10,4,5)}
     c.fillStyle=d
    }
   }
   c.fillStyle='#fbf8e4';c.font='800 39px sans-serif';c.fillText(name,146,108,241)
   c.font='500 16px sans-serif';c.fillText(small,146,158)
   c.fillRect(116,66,60,2);c.restore()
  }
  for(let j=0;j<4;j++){
   const x=j*256
   c.fillStyle=['#17444a','#ac3636','#126663','#824537'][j];c.fillRect(x,500,256,480)
   c.fillStyle='#fce8aa';c.font='bold 28px sans-serif';c.fillText('城 市 公 交',x+128,552)
   c.fillStyle='#ffffec';c.font='900 90px sans-serif';c.fillText('辛',x+128,661);c.fillText('集',x+128,773)
   c.font='500 21px system-ui';c.fillText('X I N J I',x+128,856);c.fillRect(x+51,897,154,2);c.font='600 19px sans-serif';c.fillText('绿 色 出 行',x+128,941)
  }
 }))
 return new T.MeshLambertMaterial({map,emissive:0x545454,emissiveMap:map})
}
function shelter(k,s,rich){
 const {marker:p,index:i,stationUV,canopy}=s,y=p.y,h=p.h,dir=canopy.direction,b=k.get()
 const box=(d,r,l,w,a,t,c,top=c)=>{
  const q=ahead(p,h,d*dir,r)
  b.box(q.x,y+l,q.z,w,a,t,c,h,top)
 }
 const metal=0x35464c,alum=0xcbc9ba,dark=0x14212a,oak=0x995636
 box(2.85,.675,2.704,1.894,.122,6.38,metal,0xc2c5be)
 box(2.85,.666,2.628,1.791,.063,6.284,0xbdbcae)
 box(0,.27,1.248,1.023,2.701,.18,metal)
 for(const r of [-.277,.817])box(0,r,1.248,.115,2.701,.234,alum)
 for(const v of [.02,2.78,5.63]){
  box(v,1.335,1.237,.112,2.733,.114,alum)
  box(v,1.332,.092,.145,.278,.146,metal)
  box(v,.66,2.544,1.75,.112,.097,alum)
 }
 box(4.23,.864,.392,.519,.131,2.118,0x604d43)
 if(!rich)return
 for(const r of [.696,.809,.922,1.035])box(4.23,r,.466,.102,.045,2.18,oak,0xc48950)
 for(const d of [3.42,5.04]){
  box(d,.847,.173,.376,.382,.083,metal)
  box(d,.847,.013,.423,.043,.12,dark)
 }
 for(const side of [-1,1]){
  const q=ahead(p,h,.132*side,.27)
  const a=h+(side===-1?0:PI)
  box(0,.27,1.245,.853,1.523,.248,dark)
  k.get('stopPanel').face(q.x,y+.546,q.z,.764,1.398,a,0xffffff,[i%4/4+.002,.003,(i%4+1)/4-.002,.488])
  box(0,.27,2.301,.936,.498,.263,dark)
  k.get('station').face(q.x,y+2.068,q.z,.881,.451,a,0xffffff,stationUV)
 }
 let j=0
 for(const d of [1.45,4.208]){
  const r=j?1.367:1.16,idx=(i+j+1)%4
  box(d,r,1.401,.156,1.417,2.645,metal)
  const uv=[(idx%2)*.5+.002,1-(Math.floor(idx/2)+1)*250/980+.003,(idx%2+1)*.5-.002,1-(Math.floor(idx/2))*250/980-.003]
  for(const side of [-1,1]){
   const q=ahead(p,h,d*dir,r+side*.083)
   k.get('stopPanel').face(q.x,y+.773,q.z,2.523,1.247,h-side*PI/2,0xffffff,uv)
  }
  j++
 }
 box(2.83,-.187,2.644,.029,.093,5.41,alum)
 box(2.83,.36,2.559,.12,.04,4.96,0xfff2cc)
 const q=ahead(p,h,1.408*dir,-.213)
 box(1.408,-.172,2.32,.068,.516,1.071,dark)
 k.get('station').face(q.x,y+2.082,q.z,1.014,.472,h+PI/2,0xffffff,stationUV)
}
export class StopSigns{
 constructor(world){
  const {g,m}=world
  this.items=streetStops(g)
  const {mat,uv}=posts(this.items)
  m.station=mat;m.stopPanel=posters()
  for(const [i,s] of this.items.entries()){
   const p=s.marker
   if(!p)continue
   s.stationUV=uv(i)
   s.canopy=planShelter(g,s,this.items)
   if(s.canopy)for(const b of s.canopy.walls)g.addCollider(b)
   const place=g.tile(p.x,p.z)
   ;(place.stops??=[]).push(s)
  }
 }
 draw(k,cell,rich){
  for(const s of cell.stops){
   if(s.canopy){shelter(k,s,rich);continue}
   const {x,y,z,h}=s.marker
   const angle=h+.32,b=k.get(),a=k.get('station')
   b.pole(x,y-.22,z,.049,2.57,0x9aa4a0,.036,7)
   b.pole(x,y-.079,z,.113,.236,0x62625f,.097,8)
   if(rich)for(let j=0;j<4;j++)b.pole(x,y+.201+j*.133,z,.054,.132,j%2?0x3b403e:0xe6be60,.054,6)
   b.box(x,y+2.218,z,1.137,.699,.095,0x294c41,angle)
   b.box(x,y+1.578,z,.541,.482,.079,0x055c49,angle)
   b.box(x,y+1.582,z,.497,.435,.087,0xf3f5e8,angle)
   for(const r of [-1,1]){
    a.face(x-r*.053*sin(angle),y+1.893,z+r*.053*cos(angle),1.089,.646,angle+(r===1?0:PI),0xffffff,s.stationUV)
    if(rich)for(let j=0;j<8;j++){
     const z1=z+.052*r*cos(angle),x1=x-.052*r*sin(angle)
     b.face(x1,y+1.427+j*.039,z1,j===7?.411:.358,j===7?.029:.014,angle+(r===1?0:PI),j===7?0x197565:0x61807b)
    }
   }
  }
 }
 nearby(p,r=24){
  let found=null,d=r*r
  for(const q of this.items){
   if(!q.marker)continue
   const l=dist2(q.marker,p)
   if(l<d){d=l;found=stopList(q.code)[q.i]}
  }
  return found
 }
}
