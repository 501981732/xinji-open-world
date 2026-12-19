import * as T from 'three'
import {cos,sin,PI,dist2} from './math.js'
import {Kit,tex,canvas,faceUV} from './mesh.js'
import {STOPS,stations503} from './service503.js'

// Small two-sided wayfinding boards are game props. They share coordinates
// with the downloadable survey files and the walking interaction.
function posts(items){
 const n=8,m=12,w=256,h=152
 const map=tex(canvas(n*w,h*m,c=>{
  c.textAlign='center';c.textBaseline='middle'
  for(let i=0;i<items.length;i++){
   const s=items[i]
   c.save();c.translate(i%n*w,Math.floor(i/n)*h)
   c.fillStyle='#047759';c.fillRect(0,0,w,h)
   c.font='900 39px system-ui';c.fillStyle='#fcfff4';c.fillText('503',46,30)
   c.font='700 19px sans-serif';c.fillText('辛 集 公 交',166,32)
   c.fillStyle='#f7f5e6';c.fillRect(0,58,w,57)
   c.fillStyle='#092e2a';c.font='800 29px sans-serif';c.fillText(s.name,w/2,88,w-12)
   c.fillStyle='#fefffa';c.font='600 20px sans-serif';c.fillText(s.heading,w/2,131,218)
   c.restore()
  }
 }))
 const mat=new T.MeshLambertMaterial({map,emissive:0x191818,emissiveMap:map})
 return {mat,uv:i=>faceUV(i%n,Math.floor(i/n),n,m,.0018)}
}
export class StopSigns{
 constructor(world){
  const {g,m,scenery}=world
  this.items=[...stations503(g,1),...stations503(g,-1)]
  const {mat,uv}=posts(this.items)
  const k=new Kit({...m,station:mat}),b=k.get(),a=k.get('station')
  for(const [i,s] of this.items.entries()){
   if(!s.marker)continue
   const {x,y,z,h}=s.marker
   const angle=h+.32
   b.pole(x,y-.22,z,.049,2.57,0x9aa4a0,.036,7)
   b.pole(x,y-.079,z,.113,.236,0x62625f,.097,8)
   for(let j=0;j<4;j++)b.pole(x,y+.201+j*.133,z,.054,.132,j%2?0x3b403e:0xe6be60,.054,6)
   b.box(x,y+2.218,z,1.137,.699,.095,0x294c41,angle)
   b.box(x,y+1.578,z,.541,.482,.079,0x055c49,angle)
   b.box(x,y+1.582,z,.497,.435,.087,0xf3f5e8,angle)
   for(const r of [-1,1]){
    a.face(x-r*.053*sin(angle),y+1.893,z+r*.053*cos(angle),1.089,.646,angle+(r===1?0:PI),0xffffff,uv(i))
    for(let j=0;j<8;j++){
     const z1=z+.052*r*cos(angle),x1=x-.052*r*sin(angle)
     b.face(x1,y+1.427+j*.039,z1,j===7?.411:.358,j===7?.029:.014,angle+(r===1?0:PI),j===7?0x197565:0x61807b)
    }
   }
  }
  const group=k.make(null,false,true);group.name='503 路站牌 · 估算站位'
  scenery.add(group)
 }
 nearby(p,r=24){
  let found=null,d=r*r
  for(const q of this.items){
   if(!q.marker)continue
   const l=dist2(q.marker,p)
   if(l<d){d=l;found=STOPS[q.i]}
  }
  return found
 }
}
