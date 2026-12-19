// Lettering and materials for the old town. The canvases are generated at
// run time. The speckled signs are not photographs or copied shop artwork.
import {canvas,faceUV,tex,white} from './mesh.js'
import {random,ceil,min} from './math.js'
import {historicLots} from './oldTownSite.js'
const copy=[...new Set(['商古巷','服务第一　读者至上','百货公司','日杂百货','欢迎再来','图书馆','商场街','51','雍殿巷',
 '配钥匙','修　理','钟表修理','文　具','缝补','铁艺','老式木凳','旧书','皮店街','顺城街','复康街',
 ...historicLots.flatMap(q=>q.names||[])])]
const cols=4,rows=ceil(copy.length/cols)
export function imprint(p,txt,x,y,z,w,h,color=white,a=0){
 const i=copy.indexOf(txt)
 if(i<0)throw Error('老街字模缺失 '+txt)
 p.k.get('oldLetters').face(x,y,z,w,h,a,color,faceUV(i%cols,Math.floor(i/cols),cols,rows,.0005))
}
function letters(){
 const r=random(783)
 return tex(canvas(cols*400,rows*120,c=>{
  for(let i=0;i<copy.length;i++){
   const txt=copy[i],old=i<6,n=txt.length
   c.save()
   c.translate(i%cols*400,Math.floor(i/cols)*120)
   c.fillStyle=c.strokeStyle='white'
   c.beginPath();c.rect(0,0,400,120);c.clip()
   c.font='900 99px '+(old?'"Kaiti SC","STKaiti",KaiTi,"Songti SC",serif':'"PingFang SC","Microsoft YaHei",sans-serif')
   c.textAlign='center';c.textBaseline='middle'
   c.lineWidth=i===0?1.54:old?1.05:2.84
   for(let j=0;j<n;j++){
    const x=200+(j-(n-1)*.5)*380/n
    c.save();c.translate(x,65)
    c.scale(min(1.75,350/n/96),1)
    c.fillText(txt[j],0,0);c.strokeText(txt[j],0,0);c.restore()
   }
   c.globalCompositeOperation='destination-out'
   for(let a=0;a<(i===1?4900:old?1000:240);a++)c.fillRect(400*r(),120*r(),.8+r()*3,.65+r()*1.6)
   c.restore()
  }
 }))
}
function oldSurfaces(){
 const r=random(5763)
 return tex(canvas(768,768,c=>{
  for(let type=0;type<4;type++){
   c.save();c.translate((type%2)*384,(type>>1)*384);c.beginPath();c.rect(0,0,384,384);c.clip()
   const brick=type===0,tile=type===1,shutter=type===2
   c.fillStyle=['#9e9784','#93928e','#3d4449','#eae5db'][type]
   c.fillRect(0,0,384,384)
   if(shutter){
    for(let y=0;y<384;y+=12){
     const g=c.createLinearGradient(0,y,0,y+12)
     g.addColorStop(0,'#919697');g.addColorStop(.18,'#f1f2ee');g.addColorStop(.92,'#a3a4a0');g.addColorStop(1,'#333739')
     c.fillStyle=g;c.fillRect(0,y,384,12)
    }
   }else if(brick||tile){
    const w=brick?48:32,h=brick?16:32
    for(let j=0;j<384/h;j++)for(let k=-1;k<384/w;k++){
     const x=k*w+(brick&&j%2?24:0),y=j*h,v=(brick?132+r()*73:221+r()*32)|0
     c.fillStyle='rgb('+v+','+(v-(brick?20:1))+','+(v-(brick?39:3))+')'
     c.fillRect(x+.8,y+.7,w-(brick?1.7:1.13),h-(brick?1.2:1))
     c.fillStyle=brick?'#0002':'#fff7';c.fillRect(x+2,y+1,w-4,.71)
    }
   }
   c.fillStyle=brick?'#27130421':'#302a2115'
   for(let j=0;j<11000;j++)c.fillRect(r()*384,r()*384,.7+r()*1.9,.7+r())
   for(let j=0;j<155;j++){
    c.fillStyle='rgba(70,52,36,'+(r()*(type===3?.105:.036))+')'
    c.beginPath();c.ellipse(r()*384,r()*384,r()*10,r()*30,r()*.55,0,6.29);c.fill()
   }
   c.restore()
  }
 }))
}
export function oldMaterials(m,paint,diffuse,U){
 m.oldLetters=paint(diffuse({map:letters(),alphaTest:.43}),'signpaint',U,{head:true,light:'outgoingLight+=diffuseColor.rgb*(.168+xjNight*.437);'})
 m.oldLetters.userData.noCast=true
 m.aged=paint(diffuse({map:oldSurfaces()}),'oldSurfaces',U,{head:true,
  map:`
   float idx=floor(vMapUv.x/128.);
   vec2 uv=vMapUv-vec2(idx*128.,0.);
   vec2 cell=vec2(mod(idx,2.),1.-floor(idx*.5));
   diffuseColor*=textureGrad(map,(cell+fract(uv)*.994+.003)*.5,dFdx(uv)*.5,dFdy(uv)*.5);
   `})
}
