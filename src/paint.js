import * as T from 'three'
import {random,choice,PI,TAU,cos,sin,floor,round,min,max,clamp} from './math.js'
import {tex,canvas,faceUV} from './mesh.js'
const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Heiti SC",sans-serif'
export function label(ctx,s,x,y,w,h,c='#fff',weight=800,spaced=false){
 ctx.save();ctx.fillStyle=c;ctx.font=weight+' '+h+'px '+font;ctx.textBaseline='middle';ctx.textAlign='center'
 if(spaced&&s.length>1){
  let dx=Math.min(w/s.length,h*1.65)
  Array.from(s).forEach((char,i)=>ctx.fillText(char,x+(i-(s.length-1)/2)*dx,y,dx*.96))
 }else ctx.fillText(s,x,y,w)
 ctx.restore()
}
function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
function gradient(c,x1,y1,x2,y2,...colors){
 const g=c.createLinearGradient(x1,y1,x2,y2)
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function grain(c,w,h,n,r){
 for(let i=0;i<n;i++)rect(c,r()<.48?'rgba(25,13,2,.086)':'rgba(245,246,238,.11)',floor(r()*w),floor(r()*h),1+r()*2,1+r()*2)
}
export function facadeMap(){
 const rand=random(2204)
 const atlas=canvas(2048,2048,c=>{
  const plaster=['#d6c6b3','#d2c6b5','#aa7458','#cdc5ab','#e6dcca','#c6bca9','#938473','#c6c0ad','#a99d90','#c9c6be','#748692','#c0b6ac','#e4dcce','#b3b6b4','#c7a58a','#b99d87']
  for(let style=0;style<16;style++){
   c.save();c.translate((style%4)*512,floor(style/4)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   const industrial=style===8||style===9,glass=style===10||style===13
   rect(c,plaster[style],0,0,512,512)
   if(industrial){
    for(let x=0;x<512;x+=7){rect(c,'#fff3',x,0,2,512);rect(c,'#201a1526',x+2,0,1,512)}
   }else if(style===2||style===3||style===15){
    for(let y=0;y<512;y+=6){
     rect(c,'#2a18261c',0,y,512,1)
     for(let x=(y%12?0:-8);x<512;x+=16){
      rect(c,rand()>.5?'#fff1':'#1100000b',x,y,15,5)
      rect(c,'#11000012',x,y,1,6)
     }
    }
   }else{
    for(let x=0;x<512;x+=32)rect(c,'#151f2310',x,0,1,512)
    for(let y=0;y<512;y+=32)rect(c,'#151f2312',0,y,512,1)
   }
   for(let i=0;i<105;i++)rect(c,gradient(c,0,0,0,200,'#261e1510','#261e1500'),rand()*512,rand()*512,2+rand()*6,rand()*135)
   const nc=glass?6:4,nf=4,ww=512/nc,hh=512/nf
   for(let j=0;j<nf;j++)for(let i=0;i<nc;i++){
    const x=i*ww,y=j*hh
    if(!glass){
     if(style===4||style===5||style===6||style===14)rect(c,style===6?'#b9b0a4':'#7a696261',x,y,ww,13)
     if(style===7||style===4||style===1||style===12){
      rect(c,'#885747',x,y,ww,6);rect(c,'#f4f1dc',x,y+6,ww,3)
     }
     if(i%2===0&&(style===6||style===12||style===5)){
      rect(c,style===5?'#c3a885':'#a7927b',x,y,13,hh)
      rect(c,'#ffffff41',x,y,2,hh);rect(c,'#3b302b37',x+12,y,5,hh)
     }
    }
    const balcony=!glass&&!industrial&&[1,4,5,7,12,14].includes(style)&&i%3===0
    const dx=glass?1:industrial?6:balcony?10:19+rand()*4
    const dy=glass?3:industrial?21:balcony?14:22
    const wx=x+dx,wy=y+dy,sw=ww-2*dx,sh=glass?hh-6:industrial?30:balcony?88:62+rand()*10
    if(industrial&&j%2===1)continue
    if(!glass){
     rect(c,'#3e342f48',wx+1,wy+2,sw+6,sh+6)
     rect(c,'#f1e9d4',wx-3,wy-3,sw+6,sh+6)
     rect(c,'#5a5351',wx-1,wy-1,sw+2,sh+2)
    }
    const tint=glass?choice(['#6d8996','#516e80','#87a5b1','#456477'],rand):choice(['#758793','#9facad','#6a818e','#4b606d','#778690','#576676'],rand)
    rect(c,gradient(c,0,wy,0,wy+sh,tint,glass?'#38536a':'#35424e','#26343c'),wx,wy,sw,sh)
    const frame=glass?'#25394b':style===2?'#987b68':'#d5d6cc'
    for(let k=0;k<3;k++){
     const u=wx+sw*k/3
     if(!glass&&rand()<.39){
      const q=choice(['#aba499','#8b9090','#5c6d7b','#aaa499','#65777d','#998578'],rand)
      rect(c,q,u,wy,sw/3,sh*(.27+rand()*.72))
      for(let t=0;t<sw/3;t+=4)rect(c,'#0d1b251a',u+t,wy,1,sh*.8)
     }
     if(rand()<.085)rect(c,'#182126',u,wy,sw/3,sh)
     if(k>0&&!glass)rect(c,frame,u,wy,2,sh)
    }
    rect(c,'#131f2c42',wx,wy,sw,5);rect(c,'#e9f4ff20',wx,wy+5,sw,2)
    if(!glass||j%2)rect(c,frame,wx,wy+sh*.32,sw,glass?3:2)
    if(glass){rect(c,'#c8d3d8',x,y,2,hh);rect(c,'#192c37',x,y+hh-11,ww,11)}
    if(balcony){
     rect(c,'#524946',x+4,y+78,ww-8,34)
     rect(c,'#b7c0bd',x+5,y+80,ww-10,24)
     for(let k=5;k<ww-3;k+=9)rect(c,'#636b6a',x+k,y+79,2,25)
     rect(c,'#f5eddb',x+2,y+105,ww-4,6);rect(c,'#432d253e',x+7,y+112,ww-8,11)
     if(rand()<.7)for(let k=0;k<4;k++)rect(c,choice(['#8c2d24','#c4b799','#337694','#2a383b'],rand),x+17+k*18,y+71,11,8+rand()*14)
    }
    if(!balcony&&!industrial&&!glass&&rand()<.72){
     const ax=wx+sw-12,ay=wy+sh+5
     rect(c,'#181d2180',ax+3,ay+3,30,19);rect(c,'#d6d5c6',ax,ay,28,17)
     c.fillStyle='#5b6260';c.beginPath();c.arc(ax+9,ay+8,7,0,TAU);c.fill()
     for(let k=0;k<6;k++)rect(c,'#adada8',ax+2,ay+2+2*k,15,1)
     rect(c,'#ab5543',ax+20,ay+2,6,2)
    }
    if(!glass)rect(c,'#f0eadc',wx-3,wy+sh+1,sw+6,3)
   }
   grain(c,512,512,4400,rand)
   c.restore()
  }
 })
 return tex(atlas)
}
export function roofMap(){
 const rand=random(18)
 return tex(canvas(512,512,c=>{
  rect(c,'#c3bcb4',0,0,512,512)
  for(let i=0;i<512;i+=12){
   rect(c,gradient(c,i,0,i+12,0,'#837c72','#fffdf9','#c0b9b0','#827a78'),i,0,12,512)
  }
  for(let i=0;i<512;i+=64){rect(c,'#372b2430',0,i,512,2);rect(c,'#fffee753',0,i+2,512,2)}
  grain(c,512,512,6400,rand)
 }),true)
}

const storefronts=[
 '证件照相','皮具箱包','芝麻烧饼','理发店','雪梨批发','图书文具','家常菜馆','布鞋专卖',
 '百货门市部','裁缝铺','自行车行','便民超市','手工皮衣','五金电料','鲜花礼品','手擀面',
 '药房','早点铺子','住宿','茶庄','手工水饺','咖啡','水暖建材','修鞋配钥匙',
 '农机服务','农家饭馆','面粉粮油','传统糕点','书画装裱','小吃店','牛肉板面','裘皮服饰'
]
export const boards=[
 '辛集国际皮革城','万达广场','辛集站','辛集南站','润泽湖公园','辛集市人民政府','辛集电视塔','澳森全民健身中心',
 '王下村','农民画小镇','辛集欢迎您','河北一集','一路平安','锦绣湿地','浣溪园','清河湾公园',
 '石德铁路','市府广场','市府大街','方碑大街','兴华路','教育路','澳森大街','建设大街',
 '河北辛集中学','辛中桥','辛集汽车站','古城大街','朝阳路','文昌路','束鹿大街','安定大街',
 '皮都工匠坊','皮革 · 时尚 · 生活','梨乡风物','汽车服务','蓝天加油站','乡村大集','辛集鲜梨','赵望云艺术馆',
 '冀 A · XJ960','X I N J I','城际公交','出租','客运中心','城市书房','和平公园','金鹿公园',
 '西华路','东华路','妍园路','育红街','宴城路','车站街','工业路','通武线',
 '乡村振兴','好客辛集','皮都快运','果园直供','梨花驿站','公共停车场','出 口','北 方'
]
export function signage(){
 const sheet=canvas(2048,2048,c=>{
  const rand=random(785)
  const schemes=['#ab281b','#275474','#103c47','#ab181d','#664331','#94251f','#274a42','#a35c2c','#824328','#254864','#285969','#84482d']
  for(let i=0;i<128;i++){
   c.save();c.translate(i%4*512,floor(i/4)*64)
   if(i<64){
    const s=boards[i]
    const street=i>=18&&i<=31||i>=48&&i<=55
    rect(c,street?'#006396':i===40?'#114695':i===0?'#86231f':i===1?'#302a27':i===7?'#304971':[2,3,5,10,11,17].includes(i)?'#79251c':choice(schemes,rand),0,0,512,64)
    rect(c,'#ece3cd65',0,1,512,2);rect(c,'#0508078c',0,60,512,4)
    if(street){
     rect(c,'#ffffff',6,5,3,54);rect(c,'#ffffff',503,5,3,54)
     label(c,'◇',42,32,50,34);label(c,'↑',465,30,35,41)
    }
    label(c,s,256,32,street?374:487,i===40?56:48,[0,5,6,11,17].includes(i)?'#ffde8c':'#fffdf0',800,i!==40)
   }else if(i<96){
    let base=choice(schemes,rand)
    rect(c,base,0,0,512,64)
    rect(c,'#020f2444',1,0,510,7);rect(c,'#efe8d19a',1,59,510,3)
    c.fillStyle='#ffffffd0';c.beginPath();c.arc(51,33,20,0,TAU);c.fill()
    label(c,storefronts[i-64][0],51,32,35,27,base,900)
    label(c,storefronts[i-64],279,33,373,43,choice(['#fff7cc','#fefdf8','#fed98a'],rand),800,true)
   }else{
    const bg=choice(['#c9c1b0','#c8bdb2','#e0d8c5','#7c7269','#b5a28b','#9e9d91'],rand)
    rect(c,bg,0,0,512,64)
    for(let a=0;a<4;a++){
     let x=8+a*125
     rect(c,'#4a433b',x,2,119,61)
     rect(c,gradient(c,0,2,0,62,'#1f343e','#61717a','#293a42'),x+2,3,115,58)
     for(let v=0;v<12;v++)rect(c,choice(['#978b75','#af9884','#4e615d','#805444','#784f3a','#d6ba72'],rand),x+8+rand()*92,18+rand()*29,2+rand()*6,6+rand()*8)
     rect(c,'#adb6ae',x+58,4,3,58);rect(c,'#999f9d',x+2,17,115,2);rect(c,'#f8ecc8',x+10,8,89,1.8)
     rect(c,'#aab4ad4c',x+1,21,118,30)
    }
   }
   c.restore()
  }
 })
 return tex(sheet)
}
export function signUV(id){return faceUV(id%4,floor(id/4),4,32,.0007)}
// Generate both sides from the road database. East and south correspond to +x and +z.
// The glyph on the right follows the actual local direction of the sign face.
export function streetPlates(g){
 const names=[...g.streetNames.keys()].filter(Boolean)
 const rows=Math.ceil(names.length/2),cols=8
 const records=[...new Map(g.nameSigns.map(p=>[p.code,p])).values()]
 const wide=cols*288,cellW=192,cellH=84,tall=rows*68+Math.ceil(records.length/12)*cellH
 const atlas=canvas(wide,tall,c=>{
  g.plateUV=new Map();g.settlementUV=new Map()
  for(let i=0;i<records.length;i++){
   const q=records[i],u=(i%12)*cellW,v=rows*68+floor(i/12)*cellH
   c.save();c.translate(u,v)
   const fill=q.town?'#096554':'#12548c'
   rect(c,fill,0,0,cellW,cellH)
   c.beginPath();c.roundRect(4,4,cellW-8,cellH-8,6)
   c.lineWidth=2.2;c.strokeStyle='#f3f6ed';c.stroke()
   const sub=q.parent?'辛集市  ·  '+q.parent:'河北省  ·  辛集市'
   label(c,sub,96,20,151,15.6,'#e0f0ee',600)
   label(c,q.name,96,53,165,q.name.length>5?30:37,'#fbfcf1',720,true)
   c.restore()
   g.settlementUV.set(q.code,[(u+1.26)/wide,1-(v+cellH-1.26)/tall,(u+cellW-1.26)/wide,1-(v+1.26)/tall])
  }
  for(let i=0;i<names.length;i++){
   const name=names[i],list=[]
   for(let j=0;j<4;j++){
    const cell=i*4+j,u=cell%cols,v=floor(cell/cols)
    list.push(faceUV(u,v,cols,tall/68,.00043))
    c.save();c.translate(u*288,v*68)
    const t=/^[SGX]\d|高速$/.test(name)
    rect(c,t?'#075535':'#075693',0,0,288,68)
    c.beginPath();c.roundRect(4,4,280,60,5);c.lineWidth=2;c.strokeStyle='#f8fbec';c.stroke()
    for(let s of [-1,1]){
     const x=s<0?24:264,dir=(j+(s<0?2:0))%4
     label(c,'东南西北'[dir],x,24,24,23)
     label(c,'ESWN'[dir],x,48,18,15)
     rect(c,'#eee',s<0?43:244,9,1.3,50)
    }
    label(c,name,144,34,188,name.length>4?35:41,'#fff',750,true)
    c.restore()
   }
   g.plateUV.set(name,list)
  }
 })
 return tex(atlas)
}
export function roadUV(g,name,a){
 const j=(round(a*2/PI)%4+4)%4
 return g.plateUV.get(name)?.[j]
}

import {leafAtlas} from './canopy.js'
export function vegetation(){
 const leaf=leafAtlas()
 const blades=canvas(512,256,c=>{
  const r=random(33)
  for(let i=0;i<520;i++){
   const x=16+r()*480,bell=1-((x-256)/240)**2,h=(r()**2*178+33)*bell,z=r()*44*bell
   const s=round(150+r()*104)
   c.fillStyle=gradient(c,0,256-h,0,256,'rgb('+s+','+s+','+s+')','#515149')
   c.beginPath();c.moveTo(x-5,260);c.lineTo(x-1,256-h*.6);c.lineTo(x+z-16,256-h);c.lineTo(x+3,256-h*.58);c.lineTo(x+5,260);c.fill()
  }
 })
 return {leaf,blades:tex(blades)}
}
export function shadowTex(){
 return tex(canvas(192,192,(c,w)=>{
  const g=c.createRadialGradient(96,96,0,96,96,96)
  for(const [x,a] of [[0,.8],[.36,.67],[.62,.42],[.84,.12],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,w,w)
 }))
}
export function glowTex(){
 return tex(canvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [x,a] of [[0,1],[.08,.87],[.19,.38],[.52,.081],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }))
}
export function muralMap(){
 return tex(canvas(1024,512,(c,w,h)=>{
  const r=random(1077)
  rect(c,'#bd3626',0,0,w,h)
  for(let i=0;i<8;i++){
   const x=i*136-12
   c.fillStyle=choice(['#e79933','#e8c278','#528665','#1b5366','#e26f35'],r)
   c.beginPath();c.arc(x,385,189+r()*220,0,TAU);c.fill()
  }
  for(let i=0;i<10;i++){
   c.save();c.translate(i*118-30,80+95*r())
   const k=.62+r()*.55;c.scale(k,k)
   c.fillStyle='#40352f';c.beginPath();c.moveTo(-24,240);c.lineTo(-9,80);c.lineTo(-88,-35);c.lineTo(-64,-35);c.lineTo(0,32);c.lineTo(76,-86);c.lineTo(87,-71);c.lineTo(9,66);c.lineTo(22,240);c.fill()
   for(let s=0;s<60;s++){
    let d=r()*122,a=r()*TAU
    c.fillStyle=choice(['#173d36','#378450','#b92d27','#f4c142','#e67234','#b4b333','#f7df8e'],r)
    c.beginPath();c.arc(d*cos(a),d*sin(a),r()*15+5,0,TAU);c.fill()
   }
   c.restore()
  }
  for(let j=0;j<3;j++)for(let i=0;i<16;i++){
   const x=70*i+(j%2?6:-8),y=370+j*72
   c.fillStyle=['#f0b139','#de5f2f','#7b2520'][j];c.beginPath();c.arc(x,y,56,0,TAU);c.fill();c.strokeStyle='#ffe48d';c.lineWidth=4;c.stroke()
   for(let a=0;a<13;a++){c.fillStyle='#fff1bc';c.beginPath();c.arc(x+39*cos(a*TAU/13),y+39*sin(a*TAU/13),4,0,TAU);c.fill()}
  }
  rect(c,'#7a1519',236,182,552,117);label(c,'王下农民画',512,242,522,84,'#ffe18f',900,true)
  grain(c,w,h,31000,r)
 }))
}
