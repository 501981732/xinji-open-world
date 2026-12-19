import {canvas} from './mesh.js'
import {random,TAU,PI,abs,sin,cos} from './math.js'
import {project,MOTIFS,POUCHES,FULL} from './craftPatterns.js'

const circle=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,TAU);return p}
const outline=new Map(),glyph=p=>{
 let v=outline.get(p)
 if(!v){v=new Path2D(p.path);outline.set(p,v)}
 return v
}
function gradient(c,x,y,u,v,...inks){
 const g=c.createLinearGradient(x,y,u,v)
 inks.forEach((ink,i)=>g.addColorStop(i/(inks.length-1),ink));return g
}
function fill(c,p,ink){c.fillStyle=ink;c.fill(p)}
function edge(c,p,ink,w=1){c.strokeStyle=ink;c.lineWidth=w;c.stroke(p)}
function beam(c,x,y,u,v,a,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=a;c.lineWidth=w;c.stroke()
}
let grain
function hide(c,p,color,scale=.69){
 grain??=canvas(512,512,(ctx,w,h)=>{
  const r=random(67819),im=ctx.createImageData(w,h)
  for(let j=0;j<im.data.length;j+=4){
   const v=r()>.51?255:0
   im.data.set([v,v,v,Math.floor(31*r()**1.3)],j)
  }
  ctx.putImageData(im,0,0)
  for(let i=0;i<15300;i++){
   const x=w*r(),y=h*r(),size=.44+r()*1.34
   ctx.save();ctx.translate(x,y);ctx.rotate(r()*PI)
   ctx.beginPath();ctx.ellipse(0,0,size*1.59,size*.82,0,0,TAU)
   ctx.fillStyle='#190a0916';ctx.fill()
   ctx.beginPath();ctx.ellipse(-.33,-.61,size*1.21,size*.48,0,0,TAU)
   ctx.fillStyle='#fff8da1b';ctx.fill();ctx.restore()
  }
 })
 fill(c,p,color)
 c.save();c.clip(p);c.scale(scale,scale)
 c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(-644,-644,2544,2544)
 c.restore()
}
function cord(c,p,bright,step=5.1){
 c.save()
 c.lineCap='round';c.setLineDash([step,step*.57]);edge(c,p,'#241209ac',2.15)
 c.translate(-.22,-.6);edge(c,p,bright,1.26);c.restore()
}
function brass(c,x,y,r){
 c.save();c.translate(x,y)
 const line=gradient(c,-r,0,r,r,'#fff5d7','#d7a357','#875026','#ffe895')
 fill(c,circle(0,.86,r+.34),'#11090599');fill(c,circle(0,0,r),line)
 edge(c,circle(0,0,r*.67),'#814b2497',.75)
 fill(c,circle(-.23*r,-.41*r,r*.26),'#fff4cdab');c.restore()
}
function monogram(c,color){
 c.save()
 c.font='bold 16px "Songti SC","STSong","SimSun",serif';c.textAlign='center';c.textBaseline='middle'
 c.translate(200,336);c.fillStyle='#210a0aa9';c.fillText('辛 集',0,.8)
 c.fillStyle='#ffdb8d';c.fillText('辛 集',0,-.5)
 for(const s of [-1,1]){
  c.save();c.scale(s,1);c.rotate(-.194)
  beam(c,24,5,51,3,'#fac679',1.1);brass(c,57,2,1.85);c.restore()
 }
 c.restore()
}
function emboss(c,part,tone,layer=0){
 const path=glyph(part)
 c.save();c.lineJoin='round'
 c.shadowColor='#180906a3';c.shadowBlur=4;c.shadowOffsetY=3
 edge(c,path,'#411c1394',1.286)
 c.shadowColor='transparent';c.translate(-.27,-.55)
 hide(c,path,tone,.48)
 c.clip(path)
 const {x,y}=part
 const gloss=gradient(c,x-43,y-58,x+37,y+51,'#fff6df39','#ffffff00','#50261121')
 fill(c,path,gloss);edge(c,path,'#fffad37d',2.04)
 c.translate(0,1.12);edge(c,path,'#6d361350',1.28)
 c.restore()
}
function details(c,code,mask){
 const i=code>>2
 if(!i){
  if(mask&2)beam(c,120,90,180,126,'#40532290',1.81)
  if(mask&4)beam(c,223,124,273,106,'#40422595',1.71)
  if(mask&32)brass(c,270,176,6.68)
  if((mask&24)===24){
   const r=random(749)
   for(let j=0;j<37;j++){
    const t=r()*TAU,L=r()
    fill(c,circle(198+65*L*sin(t),239+51*L*cos(t),.44+r()*.774),'#7e321154')
   }
  }
 }else if(i===1){
  if(mask&32){
   fill(c,circle(269,148,3.58),'#321b10');fill(c,circle(270,147,1.21),'#ffeab4')
   fill(c,circle(301,155,3.97),'#502710')
  }
  if(mask&8)for(const [x,y] of [[143,208],[156,201],[162,216],[177,207],[189,218]])fill(c,circle(x,y,3.135),'#ffeecc')
 }else{
  if(mask&16)fill(c,circle(277,182,2.468),'#432118')
  if(mask&64){
   beam(c,140,141,181,172,'#b68655ac',1.411)
   beam(c,163,169,188,182,'#b68655ac',1.19)
  }
  if(mask&4)beam(c,157,284,196,292,'#dff1d0a5',1.831)
 }
}
export function drawBadge(c,code,mask=FULL,stamp=false,focus=-1,shadow=false){
 const {color,art}=project(code)
 c.save();c.lineJoin='round';c.lineCap='round'
 const bg=circle(200,200,179)
 if(shadow){
  c.shadowColor='#140804ab';c.shadowBlur=22;c.shadowOffsetY=14
  fill(c,bg,color.edge);c.shadowColor='transparent'
 }
 fill(c,circle(200,203,180),color.edge);hide(c,bg,color.ground)
 edge(c,bg,'#ffdcb07b',1.76)
 fill(c,bg,gradient(c,90,60,249,375,'#fffad517','#ffffff00','#27060150'))
 edge(c,circle(200,201,173),color.edge,1.29)
 edge(c,circle(200,200,159),'#0c04064b',1.59)
 edge(c,circle(200,199,159),'#fbedbb48',.93)
 cord(c,circle(200,200,166),'#f1c38b',5.76)
 for(let j=0;j<art.parts.length;j++){
  if(mask&1<<j)continue
  const p=glyph(art.parts[j])
  fill(c,p,'#17060339')
  c.setLineDash([4,4]);edge(c,p,'#ffefc79e',1.476)
  c.setLineDash([])
 }
 art.parts.forEach((p,j)=>{if(mask&1<<j)emboss(c,p,color.leather[p.tone],j)})
 details(c,code,mask)
 if(focus>=0&&art.parts[focus]&&!(mask&1<<focus)){
  const piece=art.parts[focus],path=glyph(piece)
  fill(c,path,'#ffe7a423')
  c.shadowColor='#ffd542c2';c.shadowBlur=7
  edge(c,path,'#ffdf71',2.28);c.shadowColor='transparent'
 }
 if(stamp)monogram(c,color)
 else if(mask===FULL){
  c.setLineDash([4,4]);c.beginPath();c.roundRect(174,324,52,20,4)
  c.strokeStyle='#ffdd858d';c.lineWidth=1.35;c.stroke();c.setLineDash([])
 }
 c.restore()
}
export function badgeArt(code,size=392,mask=FULL,stamp=true){
 return canvas(size,size,c=>{c.scale(size/400,size/400);drawBadge(c,code,mask,stamp)})
}
export function swatch(node,index){
 const c=node.getContext('2d'),color=POUCHES[index]
 node.width=228;node.height=130;c.scale(1.55,1.55)
 const inks=[color.leather[0],color.leather[2],color.ground]
 for(let i=0;i<3;i++){
  c.save();c.translate(18+i*8,19-i*1.8);c.rotate(-.21+.145*i)
  const p=new Path2D();p.roundRect(0,0,93,59,4)
  const line=new Path2D();line.roundRect(4.55,4.36,84.05,50,2.41)
  c.shadowColor='#12090c9d';c.shadowBlur=8;c.shadowOffsetY=2
  fill(c,p,'#653622');c.shadowColor='transparent';hide(c,p,inks[i])
  cord(c,line,'#ecd3a7',3.96)
  c.restore()
 }
 brass(c,46,28,4.67)
}
export function scrap(node,code,i,big=false){
 const {art,color}=project(code)
 const part=art.parts[i]
 node.width=node.height=big?360:172
 const c=node.getContext('2d'),k=node.width/174
 c.scale(k,k);c.translate(87,87)
 if(big)c.scale(1.04,1.04)
 else{
  const zoom=art===MOTIFS[0]?[2,1.364,1.5,.78,.78,1.33,1.97]:art===MOTIFS[1]?[1.244,1.331,1.166,.934,1.268,1.31,.792]:[1.48,.617,.776,1.015,.944,.642,1.161]
  c.scale(zoom[i],zoom[i])
 }
 c.translate(-part.x,-part.y)
 emboss(c,part,color.leather[part.tone])
}
export const fits=(c,code,i,x,y)=>{
 const p=project(code).art.parts[i]
 if(!p)return false
 const item=glyph(p)
 c.save();c.resetTransform();c.lineWidth=39;c.lineJoin='round'
 const ok=c.isPointInPath(item,x,y)||c.isPointInStroke(item,x,y)
 c.restore();return ok
}


let worktable
function surface(){
 return worktable??=canvas(1160,1160,(c,w)=>{
  c.scale(w/500,w/500)
  const r=random(72192)
  c.fillStyle=gradient(c,0,0,400,506,'#845034','#673d2a','#945a3f','#593821')
  c.fillRect(0,0,500,500)
  const wisps=[]
  for(let j=0;j<260;j++){
   const a=r()*740-120,b=r()*137
   wisps.push((x)=>a+7.14*sin(.021*x+b)*sin(.0017*x+.008*a)+11.744*sin(x*.00325+b*4))
  }
  for(let j=0;j<2353;j++){
   const layer=wisps[Math.floor(r()*wisps.length)],span=27+231*r()
   const x=r()*614-121,y=r()*5
   c.beginPath()
   for(let i=0;i<span;i+=6)c.lineTo(x+i,layer(x+i)+y+r()*.44)
   c.lineWidth=.114+r()*.62;c.strokeStyle=r()>.593?'#f8ac7321':'#280e0919';c.stroke()
  }
  for(let y of [112,393]){beam(c,0,y,500,y,'#311c0c86',2.16);beam(c,0,y+1.7,500,y+1.7,'#ffd6a14f',.92)}
  c.save();c.translate(194,215);c.rotate(-.19)
  const p=new Path2D();p.roundRect(-224,-175,425,393,9)
  c.shadowColor='#19050489';c.shadowBlur=37;c.shadowOffsetY=18;fill(c,p,'#253c34');c.shadowColor='transparent'
  hide(c,p,'#2d4843')
  c.clip(p)
  for(let k=-20;k<=20;k++){
   const ink=k%5?'#c5ebca26':'#c0edcf54',w=k%5?.262:.623
   beam(c,-252,k*14,251,k*14,ink,w)
   beam(c,k*14,-201,k*14,236,ink,w)
  }
  for(let j=0;j<126;j++){
   const x=440*r()-224,y=399*r()-175
   beam(c,x,y,x+r()*114,y+51-r()*120,r()<.46?'#c6ccae42':'#031b1c4f',.338)
  }
  c.restore()
  // Curled purl thread and a brass needle.
  const cordPath=new Path2D('M -16 113 C 128 136 11 25 89 12 S 148 64 105 61 S 158 -28 212 10')
  edge(c,cordPath,'#2d180dbf',2.145);c.translate(.6,-.89);edge(c,cordPath,'#f7d8a6',1.486);c.translate(-.6,.89)
  c.save();c.translate(111,61);c.rotate(-.519)
  const metal=gradient(c,0,-1.38,0,1.31,'#352f2c','#fffbe3','#d3b377','#5a4530')
  c.fillStyle=metal;c.beginPath();c.moveTo(-83,0);c.lineTo(-3,-1.29);c.lineTo(-3,1.29);c.closePath();c.fill()
  c.beginPath();c.ellipse(1,0,4.51,1.4,0,0,TAU);c.strokeStyle='#ebe0ca';c.lineWidth=.83;c.stroke()
  c.restore()
  // Punch with a turned handle and an offset mallet near the cutting mat.
  c.save();c.translate(473,297);c.rotate(.315)
  c.shadowColor='#1f0e09a9';c.shadowBlur=17;c.shadowOffsetX=2;c.shadowOffsetY=6
  let body=new Path2D('M-10 0 Q-13 48 -18 75 Q-23 111 0 113 Q23 111 18 75 Q13 48 10 0Z')
  fill(c,body,gradient(c,-21,0,18,0,'#35211b','#844529','#ca8052','#984a29','#5b261d','#2b170f'))
  c.fillStyle=gradient(c,-12,0,11,0,'#5f381a','#d29e4c','#ffe09c','#92541d','#f2c979')
  c.fillRect(-11,-12,22,25)
  c.fillStyle=gradient(c,-4,0,4,0,'#433c3b','#ccb89c','#fff6cc','#8f8f82','#3d3529')
  c.fillRect(-3.49,-49,6.98,37);c.fillRect(-5.6,-54,11.2,5)
  c.shadowColor='transparent'
  for(const y of [18,20,25,77,81,93])beam(c,-10,y,10,y,'#180b0978',1.47)
  c.restore()
  for(const [x,y,k] of [[56,395,4.42],[33,404,6.51],[41,427,6.84],[62,436,5.5]]){
   c.shadowColor='#110000a5';c.shadowBlur=9;c.shadowOffsetY=4;brass(c,x,y,k);c.shadowColor='transparent'
  }
  const shade=c.createRadialGradient(222,182,22,242,239,362)
  shade.addColorStop(0,'#fff4da2a');shade.addColorStop(.64,'#47160702');shade.addColorStop(1,'#0e0c0a94')
  c.fillStyle=shade;c.fillRect(0,0,500,500)
 })
}
export function workSurface(node,code,mask,stamp,focus=-1){
 const w=node.width,c=node.getContext('2d')
 c.resetTransform();c.clearRect(0,0,w,w)
 c.drawImage(surface(),0,0,w,w)
 c.scale(w/478,w/478);c.translate(39,39)
 drawBadge(c,code,mask,stamp,focus,true)
}
export function pressPoint(node,clientX,clientY){
 const r=node.getBoundingClientRect()
 return [(clientX-r.left)*478/r.width-39,(clientY-r.top)*478/r.height-39]
}

