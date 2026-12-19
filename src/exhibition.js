import * as T from 'three'
import {canvas,tex,faceUV,white} from './mesh.js'
import {PI,min,cos,sin} from './math.js'
import {letters} from './lettering.js'

const W=768,H=432
async function picture(url){
 const i=new Image()
 i.src=url
 await i.decode();return i
}
const labels=['教育路 · 国际皮革城','教育路 · 万达广场','府北街 · 三月','辛集南站 · 列车','润泽湖 · 初夏','建设大街 · 河北一集','文昌路 · 体育馆','平原 · 麦收时节']
class Exhibition{
 constructor(m){
  const paper=canvas(W*2,(H+64)*4)
  this.ctx=paper.getContext('2d')
  this.texture=tex(paper)
  m.prints=new T.MeshBasicMaterial({map:this.texture,toneMapped:false,side:T.DoubleSide})
  m.prints.userData.noCast=true
  this.base=picture('data:image/webp;base64,'+globalThis.XJ_FILES['media/exhibit.webp']).catch(()=>null)
  this.key=null
 }
 async sync(album){
  const entries=album?.game.profile.album.slice(0,8)||[]
  const key=entries.map(a=>a.id).join(',')
  if(this.key===key)return
  this.key=key
  const {ctx:c,texture}=this,base=await this.base
  // Photographs always remain in the browser. If an original is no longer
  // available, use that save's preview. Never fetch arbitrary saved URLs.
  if(this.key!==key)return
  const draw=(j,image,entry)=>{
   const x=(j%2)*W,y=(j>>1)*(H+64)
   c.save();c.translate(x,y)
   c.fillStyle='#f0eee8';c.fillRect(0,0,W,H+64)
   if(image){
    const k=min(W/image.width,H/image.height)
    const w=image.width*k,h=image.height*k
    c.drawImage(image,(W-w)*.5,(H-h)*.5,w,h)
   }else if(base)c.drawImage(base,x,(j>>1)*H,W,H,0,0,W,H)
   c.fillStyle='#1c292e';c.font='600 23px "PingFang SC",sans-serif'
   c.fillText(entry?.name||labels[j],20,H+42,W-313)
   c.textAlign='right';c.fillStyle='#975331'
   c.font='bold 19px "PingFang SC",sans-serif'
   c.fillText(entry?'我的镜头    '+entry.time:'归途    /    0'+(j+1),W-18,H+42,265)
   c.restore();texture.needsUpdate=true
  }
  for(let j=0;j<8;j++)draw(j)
  for(const [j,e] of entries.entries()){
   if(this.key!==key)return
   let image
   try{
    const blob=await album.file(e)
    if(blob&&blob instanceof Blob){
     const url=URL.createObjectURL(blob)
     try{image=await picture(url)}finally{URL.revokeObjectURL(url)}
    }else if(/^data:image\/jpeg;base64,/.test(e.thumb))image=await picture(e.thumb)
    if(image&&this.key===key)draw(j,image,e)
   }catch{}
  }
 }
}
function print(p,i,x,z,a,w=3.62){
 const {m,k}=p,s=sin(a),c=cos(a),h=w*(H+64)/W
 const post=(d,y,width,height,depth,color)=>m.box(x-s*d,y,z+c*d,width,height,depth,color,a)
 post(.08,1.875,w+.33,h+.33,.178,0x35291d)
 post(.174,1.875,w+.266,h+.266,.027,0xc0ab87)
 post(.19,1.875,w+.215,h+.215,.025,0xece5d6)
 k.get('prints').face(x-s*.211,1.875-h*.5,z+c*.211,w,h,a,white,faceUV(i%2,i>>1,2,4))
 post(.54,4.33,.098,.094,.96,0x4d4439)
 post(1.02,4.3,1.39,.102,.107,0x574832)
 k.get('hall').box(x-s*1.02,4.239,z+c*1.02,1.24,.042,.077,0xffefce,a)
}
// An invented visitor photo exhibition, unrelated to the real collection.
export function exhibition(p){
 const w=p.owner.world,{m,k}=p,oak=0x90603f,bronze=0x8e683b,paper=0xede6d8
 const works=w.exhibition??(w.exhibition=new Exhibition(w.m))
 p.effects.push(()=>()=>{
  if(w.album&&works.latest!==w.album.game.profile.album[0]?.id){
   works.latest=w.album.game.profile.album[0]?.id
   works.sync(w.album)
  }
 })
 works.sync(w.album)
 const inner=k.get('exhibitWall'),lamps=k.get('hall')
 // Side spaces and low cross-walls keep the views of the two galleries distinct.
 inner.box(0,6.23,0,36.64,.26,29.81,0xe4dbcb)
 inner.box(0,3.09,-14.43,36.47,6.19,.2,paper)
 inner.box(0,.006,0,36.57,.224,30.19,0xb1a899)
 for(let j=-13;j<=14;j++){
  inner.flat(0,.121,j*1.02,36.4,.014,0,0x958e80)
  if(j>=-11&&j<=11)inner.flat(j*1.56,.121,0,.015,30,0,0x958e80)
 }
 for(let side of [-1,1]){
  inner.box(side*17.96,3.06,0,.24,6.17,29.53,paper)
  inner.box(side*11.46,3.06,14.57,13.43,6.17,.23,paper)
  inner.box(side*12.5,2.61,5.07,10.88,5.11,.44,paper)
  p.wall(side*12.5,5.07,10.88,.44,5.16)
  k.get('shadow').flat(side*12.5,.13,5.07,14.28,2.29,0,0x2c241f)
  inner.box(side*12.5,.22,5.07,11,.31,.528,bronze)
  for(let j=0;j<2;j++)print(p,(side>0?1:0)+2*j,side*(9.81+j*5.17),5.29,0,3.79)
  for(let i=0;i<2;i++)print(p,4+(side===-1?0:2)+i,side*17.834,1.26-8.43*i,side*PI/2,4.53)
  for(const z of [10.4,-4.36]){
   inner.box(side*9.86,.302,z,3.51,.368,.689,0x433d37)
   inner.box(side*9.86,.549,z,4.75,.162,.832,oak)
   k.get('shadow').flat(side*9.86,.129,z,6.366,2.493,0,0x2c241f)
   p.wall(side*9.86,z,4.61,.754,.58)
  }
  for(let x=1;x<5;x++){
   const X=4*x*side
   m.box(X,6.051,0,.114,.14,29,0x473b30)
   if(x%2)lamps.box(X,5.964,0,.15,.036,27.31,0xffecce)
   for(let z=-12;z<=12;z+=6){
    inner.pole(X,5.796,z,.104,.236,0x303033,.09,9)
    lamps.pole(X,5.78,z,.087,.017,0xfff7d8,.09,9)
   }
  }
  for(let i=0;i<27;i++){
   const x=side*(6.08+i*.434)
   inner.box(x,3.17,-14.15,.108,5.995,.332,i%2?0x926341:0xa57b54)
  }
 }
 // Warm stone and walnut, with a suspended mobile of brass leaves.
 inner.box(0,2.511,-9.66,11.508,4.918,.682,0x52463a)
 k.get('shadow').flat(0,.129,-9.66,15.34,2.91,0,0x2c241f)
 p.wall(0,-9.66,11.51,.723,5)
 for(let j=-32;j<=32;j++){
  inner.box(j*.175,2.49,-9.297,.089,4.915,.05,0x6b5141)
 }
 letters(p,54,0,2.08,-9.201,6.15,1.186,0,.021)
 letters(p,55,0,1.34,-9.192,4.62,.394,0,.021)
 for(let side of [-1,1]){
  inner.box(4.09*side,1.97,-9.227,.035,2.88,.069,0xb58b54)
  inner.box(4.24*side,1.97,-9.227,.021,2.88,.069,0xb58b54)
 }
 for(let i=0;i<35;i++){
  const a=i*2.1513,s=sin(a),c=cos(a),x=4.7*c,z=-1.35+3.93*s,y=4.632+sin(i*.7425)*.617+.322*s
  inner.tube(x,6.1,z,x,y,z,.006,0x999082,.006,3)
  const A=[x-.36*s,y-.123,z+.36*c],B=[x+.34*s,y+.184,z-.34*c]
  const mid=[x,y-.023,z]
  const metal=k.get('metal')
  for(const side of [-1,1]){
   const V=[x+side*.133*c,y+.038,z+side*.133*s]
   metal.tri(A,mid,V,i%3?0xcb9648:0xb97a45)
   metal.tri(V,mid,B,i%2?0xeecc89:0xc1985b)
  }
 }
}

