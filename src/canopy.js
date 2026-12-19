import * as T from 'three'
import {litter} from './seasons.js'
import {PI,TAU,cos,sin,min,max,floor,round,mix,choice,clamp,random,hash} from './math.js'
import {Batch,canvas,faceUV,tint,blend} from './mesh.js'

// A set of individual sprays, loose crowns and trailing willow twigs. Their
// mask, pigment and value are drawn together so a leaf still has a sunlit
// side when it is only a few pixels across. No cutout photos or tree assets.
export function leafAtlas(){
 const W=2048,H=1024,r=random(820731)
 const img=canvas(W,H,c=>{
  const branch=(x,y,u,v,w,color)=>{
   c.strokeStyle=color;c.lineWidth=w;c.beginPath()
   c.moveTo(x,y);c.quadraticCurveTo((x+u)/2+r()*9-4,(y+v)/2+r()*12-3,u,v);c.stroke()
  }
  const leaf=(x,y,a,l,b,v)=>{
   const grey=clamp(round(v),62,255),g=round(grey*.988)
   c.fillStyle='rgb('+g+','+grey+','+round(grey*(.726+.25*r()))+')'
   c.beginPath()
   const dx=cos(a)*l,dy=sin(a)*l,w=cos(a)*b,t=sin(a)*b
   c.moveTo(x,y)
   c.bezierCurveTo(x+.27*dx-t,y+.27*dy+w,x+.49*dx-t,y+.49*dy+w,x+dx,y+dy)
   c.bezierCurveTo(x+.61*dx+t,y+.61*dy-w,x+.21*dx+t,y+.21*dy-w,x,y)
   c.fill()
   if(l>11&&r()<.67){
    c.fillStyle='rgba(255,255,229,.24)'
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.34*dx-t*.97,y+.34*dy+w*.97,x+dx,y+dy);c.fill()
   }
  }
  for(let id=0;id<8;id++){
   const willow=id===2,thin=id===5,whole=id>=4&&id!==5
   c.save();c.translate((id%4)*512,floor(id/4)*512)
   c.beginPath();c.rect(9,9,494,494);c.clip()
   if(willow){
    for(let i=0;i<46;i++){
     let x=137+r()*238,y=stage(i)
     const a=(i-22.5)/22.5,L=(294+r()*161)*(1-.14*a*a)
     branch(252,42,x,y,2.47,'#97733f')
     for(let j=0;j<24;j++){
      const X=x+(1.9+r()*4.1)*a+(r()-.51)*9,Y=y+L/24
      branch(x,y,X,Y,2.3-j*.069,'#aca370')
      for(let k=0;k<5;k++){
       const u=r(),angle=.94+r()*.69+(k%2)*.51
       leaf(mix(x,X,u),mix(y,Y,u),angle,10+r()*21,1.16+2.22*r(),124+94*r()+(1-j/26)*45)
      }
      x=X;y=Y
     }
    }
    c.restore();continue
   }
   const base=whole?432:468,sprigs=[]
   // The central stem is deliberately asymmetrical. Bunches of leaves are
   // grown from its tips, with gaps of sky between neighbouring shoots.
   const mainCount=whole?13:thin?7:9
   for(let j=0;j<mainCount;j++){
    const s=(j-(mainCount-1)*.5)/((mainCount-1)*.5)
    const X=254+s*(150+r()*30)+r()*38-19,Y=(whole?98:62)+s*s*(whole?140:220)+r()*61
    const x0=254+r()*12-6,y0=base-r()*24
    const bend=s*(28+r()*32)
    const f=t=>[mix(x0,X,t)+sin(t*PI)*bend,mix(y0,Y,t)+sin(t*PI)*23]
    let last=f(0)
    for(let u=1;u<=6;u++){
     const [x,y]=f(u/6)
     branch(last[0],last[1],x,y,(7-u)*.7+.41,'#a4866e')
     last=[x,y]
     if(u<2)continue
     for(const side of [-1,1]){
      const wind=r()*31,dist=(u===6?23:38)+r()*34
      const a=side*(.78+u*.022)+s*.38
      const xx=x+sin(a)*dist,yy=y-cos(a)*dist+wind*.51
      branch(x,y,xx,yy,1.58,'#b7a87a')
      sprigs.push([xx,yy,a,116+r()*61+u*7,whole&&u<4])
     }
    }
   }
   sprigs.sort((a,b)=>a[3]-b[3])
   for(const [x,y,a,v,low] of sprigs){
    const count=whole?4:thin?3:5
    for(let k=0;k<count;k++){
     let t=a+(k-(count-1)*.5)*.48+r()*.36-.18
     const reach=(thin?25:24)+r()*35,ux=sin(t)*reach,uy=-cos(t)*reach
     branch(x,y,x+ux,y+uy,1.14,'#bbb278')
     for(let i=0;i<(thin?19:whole?13:10);i++){
      const f=.16+r()*.86,x0=x+ux*f,y0=y+uy*f
      const angle=t-PI*.5+(i%2?1:-1)*(.39+r()*.93)
      const value=v+(r()-.44)*99+(255-y)*.102-(low?14:0)
      leaf(x0,y0,angle,thin?10+14*r():whole?7+12*r():9+18*r(),thin?.8+r()*1.1:2.4+r()*5.82,value)
     }
    }
   }
   c.restore()
  }
  function stage(i){return (i%3)*13+32+r()*17}
  // UV zero belongs to the trunk. The depth pass uses the same texture.
  c.fillStyle='#fff';c.fillRect(0,H-8,8,8)
 })
 const ctx=img.getContext('2d'),rgba=ctx.getImageData(0,0,W,H).data
 // Deliberately preserve pigment under the transparent texels for mipmaps.
 // Otherwise a fine twig becomes a black outline as the camera moves away.
 for(let i=0;i<rgba.length;i+=4){
  if(!rgba[i+3]){rgba[i]=161;rgba[i+1]=165;rgba[i+2]=137}
  else if(rgba[i+3]<167)rgba[i+3]=min(235,rgba[i+3]*1.33)
 }
 const t=new T.DataTexture(new Uint8Array(rgba.buffer),W,H,T.RGBAFormat,T.UnsignedByteType)
 t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true
 return t
}
const uv=Array.from({length:8},(_,i)=>faceUV(i%4,i>>2,4,2,.005))
const patterns=new Map()
const treeCol=[0x779151,0x6b873f,0x80964b,0x719044,0x869e4a,0x749555,0x73965c,0x88904b]
const trunkCol=[0x564536,0x695342,0x665346,0x5a5144,0x553e35]
function pattern(form,detail){
 const key=form*4+detail
 if(patterns.has(key))return patterns.get(key)
 const b=new Batch(),r=random(6815+571*form),narrow=form===1,willow=form===2,pear=form===3,cherry=form===4
 const y0=cherry?.335:pear?.185:narrow?.323:willow?.255:.291
 const radius=cherry?.568:pear?.498:narrow?.203:willow?.47:.399
 const core=willow?0x91aa54:pear?0x698947:treeCol[form]
 const bark=trunkCol[form],w=cherry?.0237:pear?.029:willow?.028:narrow?.0132:.0178
 const tube=(a,c,d,e,color=bark,n=detail===2?6:4)=>{
  const i=b.uv.length
  b.tube(...a,...c,d,color,e,n)
  b.uv.fill(0,i)
 }
 const D=new T.Vector3()
 // Each spray has a curved normal field centred on its own branch. The
 // sloping sprays close the upper canopy when flying directly overhead.
 const bunch=(x,y,z,W,H,a,lean,tilt,id,color,base=.64,light=1.43)=>{
  const u=cos(a),v=sin(a),rot=sin(tilt),up=cos(tilt),offset=b.p.length/3
  const coords=uv[id]
  for(const i of [0,1,2,3]){
   const left=i===0||i===3?-1:1,top=i>1?1:-1
   const U=left*W*.5*up+top*H*.5*rot,V=-left*W*.5*rot+top*H*.5*up
   const dx=x+u*U-v*V*sin(lean),dy=y+V*cos(lean),dz=z+v*U+u*V*sin(lean)
   D.set(x*.76/radius+(dx-x)*1.21/W,(y-.47)*1.37+(dy-y)*1.23/H+.21,z*.76/radius+(dz-z)*1.21/W).normalize()
   b.vertex([dx,dy,dz],[D.x,D.y,D.z],tint(color,(top===1?light:base)*(1+.064*left)),coords[left===1?2:0],coords[top===1?3:1])
  }
  b.index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
 }
 const c0=[0,-.022,0],c1=[.008,y0*(cherry?.404:.51),.005],c2=[-.002,y0+.023,-.013]
 if(!detail){
  tube(c0,[0,.658,0],w*1.18,w*.19,bark,4)
  const H=narrow?.84:willow?.861:pear?.973:.828
  for(let i=0;i<3;i++)bunch(0,1-H*.508,0,radius*2.48,H,i*PI/3,0,0,willow?2:[4,6,7][i],core,.592,1.9)
  bunch(0,.637,0,radius*2.41,radius*2.32,.72,1.43,0,6,core,1.07,1.43)
 }else{
  if(!willow&&!pear){
   tube(c0,c1,w*1.22,w*.94,0xd6d6c4,6)
   tube(c1,[c1[0],c1[1]+(cherry?.017:.006),c1[2]],w*.971,w*.96,cherry?0xc6342f:0xa5654a,6)
  }else tube(c0,c1,w*1.47,w*1.01,bark,7)
  tube(cherry?[c1[0],c1[1]+.0168,c1[2]]:c1,c2,w,w*.746,bark,7)
  tube(c2,[.023,.68,.014],w*.82,w*.35)
  const n=cherry?10:narrow?7:willow?9:pear?6:8
  for(let i=0;i<n;i++){
   const a=i*2.399+form*.604+(r()-.5)*.36,frac=i/n,u=cos(a),v=sin(a)
   const rad=radius*(.41+r()*.26)*(.78+.24*cos(frac*2.89-1))
   const height=mix(y0+.087,.75,frac)+r()*.105
   const fork=[u*rad*.46+(r()-.5)*.04,mix(y0,height,.43),v*rad*.52]
   const tip=[u*rad,height,v*rad]
   if(detail===2){
    tube(c2,fork,w*.62,w*.416,bark,5)
    tube(fork,tip,w*.425,w*.184,bark,4)
   }else tube(c2,tip,w*.554,w*.16,bark,4)
   const leaf=blend(core,choice(treeCol,r),.38),c=tint(leaf,.96+r()*.263)
   const s=(.86+r()*.29)*(1-.26*frac)
   const lH=(cherry?.451:narrow?.424:willow?.588:pear?.551:.473)*s
   const lW=radius*s*(cherry?1.33:narrow?1.58:willow?1.36:1.56)
   const yy=willow?height*.58+.161:height+lH*.227
   const id=willow?2:choice([0,1,3,7],r)
   bunch(tip[0],yy,tip[2],lW,lH,a-PI/2,r()*.48+(willow?-.29:.11),r()*.42-.21,id,c,.62+frac*.23,1.54+frac*.47)
   bunch(tip[0],yy,tip[2],lW*.89,lH*(.89+r()*.17),a+.14,-.12+r()*.35,r()*.38,willow?2:6,c,.54+frac*.22,1.52+frac*.412)
   // Small side leaders spread low and wide instead of making a sphere.
   if(detail===2){
    const t=a-.9+r()*.36,dx=cos(t)*rad*.79,dz=sin(t)*rad*.79
    const X=fork[0]+dx,Y=min(.9,height+.081+r()*.15),Z=fork[2]+dz
    tube(fork,[X,Y,Z],w*.287,w*.077,bark,4)
    bunch(X,Y+(willow?-.164:.018),Z,lW*.793,lH*.758,t-PI/2,.43,.22,willow?2:3,c,.66,1.72)
    bunch(X*.93,Y+.016,Z*.93,lW*.697,lH*.596,a,.83+r()*.354,r()*.3,7,c,.94,1.94)
    if(willow){
     const R=rad*1.24
     bunch(u*R,.334+r()*.212,v*R,lW*.765,.716+r()*.128,a-PI/2,.02,.01,2,c,.66,2.05)
    }
   }
  }
  for(let i=0;i<4;i++)bunch(cos(i*2.4)*.25*radius,.773,sin(i*2.4)*.25*radius,radius*1.54,.482,i*PI*.25,.28,.06,6,core,.85,2.04)
  bunch(0,.821,0,radius*1.32,radius*1.4,1.34,1.264,.19,1,core,1.61,1.92)
 }
 const result=b.build()
 patterns.set(key,result);return result
}
const transform=new T.Object3D(),shade=new T.Color()
function grove(k,root){
 litter(k,root)
 // The local trunk, twigs and foliage of one species share a single draw.
 // Use simpler crowns outside the near range, including in the mirrors.
 for(const [form,items] of k.treeBatch){
  let minX=1e8,maxX=-1e8,minZ=1e8,maxZ=-1e8,Y=0
  for(const p of items){minX=min(minX,p.x);maxX=max(maxX,p.x);minZ=min(minZ,p.z);maxZ=max(maxZ,p.z);Y+=p.y}
  const x=(minX+maxX)/2,z=(minZ+maxZ)/2,y=Y/items.length
  const radius=Math.sqrt((maxX-minX)**2+(maxZ-minZ)**2)*.5
  const lod=new T.LOD(),detail=items.some(p=>p.level)
  lod.position.set(x,y,z);lod.matrixAutoUpdate=false;lod.updateMatrix()
  for(const i of detail?[2,1,0]:[1,0]){
   const mat=form===4?k.mats.sakura:k.mats.canopy
   const obj=new T.InstancedMesh(pattern(form,i),mat,items.length)
   obj.name='树冠 '+form+' / '+i;obj.matrixAutoUpdate=false
   obj.castShadow=i>0;obj.receiveShadow=i>0
   obj.customDepthMaterial=mat.userData.depthMaterial
   for(let j=0;j<items.length;j++){
    const p=items[j]
    transform.position.set(p.x-x,p.y-y,p.z-z)
    transform.rotation.set(0,p.a,0)
    transform.scale.set(p.w,p.h,p.d);transform.updateMatrix()
    obj.setMatrixAt(j,transform.matrix)
    shade.setRGB(...p.tint);obj.setColorAt(j,shade)
   }
   lod.addLevel(obj,i===2||(!detail&&i===1)?0:i===1?79+radius*.84:249+radius*.83,.13)
  }
  lod.addLevel(new T.Group(),913+radius,.09)
  root.add(lod)
 }
}
export function plant(k,x,y,z,h,form,level,seed){
 const r=random(seed),a=TAU*r()
 if(!k.treeBatch){
  k.treeBatch=new Map()
  ;(k.after??=[]).push(group=>grove(k,group))
 }
 if(!k.treeBatch.has(form))k.treeBatch.set(form,[])
 const w=(.81+r()*.39)*h,d=(.85+r()*.306)*h
 const value=r()*.274+.893,green=r()-.45
 k.treeBatch.get(form).push({x,y,z,w,d,a,h,level,tint:[value*(1-.32*green),value*(1+.05*green),value*(1+.47*green)]})
 if(level){
  const s=h*[1.19,.837,1.24,1.29,1.52][form]
  k.get('shadow').flat(x,y+(form===4?.182:.123),z,s,s*.92,a,0x322721)
  k.get('shadow').flat(x,y+(form===4?.207:.127),z,h*.263,h*.259,a,0x241d1b)
  if(form===3){
   const fruit=k.get('fruit')
   for(let i=0;i<9;i++){const t=r()*TAU;fruit.ellipsoid(x+cos(t)*h*.262,y+h*(.441+r()*.264),z+sin(t)*h*.292,.076,.106,.076,0xefd369,5,3)}
  }
 }
}

