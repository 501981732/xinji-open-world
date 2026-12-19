// Source photographs informed colours and proportions. No photo textures.
// One repeating 4 x 4 atlas: houses, blind walls, gates and small shops.
import {canvas,tex} from './mesh.js'
import {PI,random,choice} from './math.js'
import {label} from './paint.js'
const paper='#fff1ca'
function fill(c,x,y,w,h,colour){
 c.fillStyle=colour;c.fillRect(x,y,w,h)
}
function stroke(c,x,y,w,h,colour,r=1){
 c.lineWidth=r;c.strokeStyle=colour;c.strokeRect(x,y,w,h)
}
function grad(c,x,y,X,Y,...colors){
 const v=c.createLinearGradient(x,y,X,Y)
 colors.forEach((a,i)=>v.addColorStop(i/(colors.length-1),a))
 return v
}
function brick(c,x,y,w,h,r,colour='#8f8e88',large=false,contrast=.36){
 const W=large?24:14,H=large?12:5
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 fill(c,x,y,w,h,colour)
 for(let i=0;i<h/H;i++){
  const v=y+H*i
  for(let j=-1;j<=w/W;j++){
   const u=x+W*(j+i%2*.5)
   fill(c,u,v,W-1,H-1,r()<.46?'#25140718':'#fffff413')
   fill(c,u,v+H-1,W+.05,.9,'rgba(254,246,228,'+contrast+')')
   fill(c,u,v,1,H,'rgba(238,230,208,'+contrast+')')
  }
 }
 c.restore()
}
function pane(c,x,y,w,h,style,r,blank){
 const blue=style===3,brown=style===2
 const outer=blue?'#315553':brown?'#7f5438':'#e1ded1'
 const bars=blue?'#254343':brown?'#765336':'#ccd2cb'
 const dark='#221b18'
 fill(c,x+3,y+3,w+5,h+4,'#19101060')
 if(style===0||style===2){
  fill(c,x-5,y-7,w+10,h+11,style===0?'#565551':'#ac8a66')
  fill(c,x-2,y-4,w+4,h+5,'#ddd5bd')
 }
 fill(c,x-1,y-1,w+2,h+3,dark)
 fill(c,x+1,y+1,w-2,h-2,outer)
 fill(c,x+3,y+3,w-6,h-6,'#171c1a')
 const glass=grad(c,x,y,x+w*.19,y+h,'#6b7d85','#465b64','#40515a','#263134')
 fill(c,x+5,y+5,w-10,h-10,glass)
 fill(c,x+5,y+5,w-10,h*.16,'#00000036')
 if(!blank&&r()<.86){
  const curtain=choice(['#f2dea94a','#e0c1b345','#d8d9c45e','#a7c9ab2e','#b4a09042'],r)
  for(const side of [1,-1])for(let j=0;j<=3;j++){
   c.beginPath();c.moveTo(x+w*.5+side*(w*.5-6-j*4.1),y+6)
   c.lineTo(x+w*.5+side*(w*.5-6-j*4.1-3),y+6)
   c.lineTo(x+w*.5+side*(w*.5-7-j*1.15),y+h*.79)
   c.lineTo(x+w*.5+side*(w*.5-6-j*1.15),y+h-6)
   c.lineTo(x+w*.5+side*(w*.5-5),y+h-6)
   c.fillStyle=curtain;c.fill()
  }
 }
 const n=style===3?4:style===0?3:2
 for(let k=1;k<n;k++){
  const t=x+w*k/n
  fill(c,t-1.59,y+1,4,h-2,'#141713');fill(c,t-1.1,y+1,2.5,h-3,bars)
 }
 fill(c,x+2,y+h*.32,w-4,4.48,dark);fill(c,x+1,y+h*.32,w-2,2.7,bars)
 fill(c,x-2,y+h,w+4,3.53,outer)
 if(blank||style===0||style===1&&r()>.44){
  for(let k=0;k<w-6;k+=8)fill(c,x+k+3,y+h*.38,1.2,h*.61,'#1a1918cf')
  for(const v of [.58,.85])fill(c,x+1,y+h*v,w-2,1.38,'#2c2823eb')
 }
 fill(c,x-7,y+h+4,w+14,3.53,'#43382c67')
 fill(c,x-6,y+h+1,w+12,2.8,'#ebe1ce')
}
function house(c,i,r){
 const flat=i>=4,style=i%4
 const colours=['#928d87','#e9e7de','#b48b77','#bcd0c4']
 for(let j=0;j<2;j++){
  c.save();c.translate(0,j*256)
  const colour=colours[style]
  if(style===0||style===2)brick(c,0,0,512,256,r,colour,false,style===2?.24:.45)
  else{
   fill(c,0,0,512,256,colour)
   if(style===1)for(let k=0;k<256;k+=14){
    fill(c,0,k,512,1,'#33281112')
    for(let a=0;a<512;a+=32)fill(c,a,k,1,14,'#33281112')
   }
  }
  for(let k=0;k<38;k++){
   const w=2+r()*16,t=17+r()*82
   fill(c,r()*512,0,w,t,grad(c,0,0,0,t,'#48321f14','#55331800'))
  }
  const trim=['#575958','#706966','#845648','#4b695c'][style]
  if(style!==3)brick(c,0,191,512,65,r,trim,true,.21)
  else fill(c,0,193,512,63,trim)
  fill(c,0,191,512,3.7,'#322e2a94');fill(c,0,190,512,2.4,'#eeead8')
  fill(c,0,216,512,40,grad(c,0,217,0,256,'#12171900','#22180c72'))
  fill(c,0,0,512,38,grad(c,0,0,0,38,'#15130db0','#32343000'))
  fill(c,0,3,512,6,trim);fill(c,0,10,512,2.4,'#fff3daae')
  if(style===0||style===2)for(let j=0;j<512;j+=16){
   fill(c,j,11,10,5,'#261e1bc2');fill(c,j+1,10,9,4,trim);fill(c,j+1,10,8,1.51,'#ead9b8')
  }
  if(flat){
   if(i!==5&&i!==7)pane(c,185,56,98,34,style,r,true)
  }else for(let j=0;j<3;j++){
   const arched=style===0,W=arched?81:style===1?113:style===2?91:102
   const u=(j+.5)*512/3-W/2
   if(arched){
    c.beginPath();c.arc(u+W*.5,71,45,PI,PI*2);c.fillStyle='#56524e';c.fill()
    c.lineWidth=3;c.strokeStyle='#eae3cb';c.stroke()
    c.beginPath();c.arc(u+W*.5,71,38,PI,PI*2);c.fillStyle='#34484b';c.fill()
    for(let k=0;k<7;k++){
     const a=k*PI/6
     c.beginPath();c.moveTo(u+W/2,71);c.lineTo(u+W*.5+38*Math.cos(a),71-38*Math.sin(a))
     c.strokeStyle='#7f796b';c.lineWidth=3;c.stroke()
    }
   }
   pane(c,u,arched?72:51,W,arched?101:118,style,r,false)
  }
  c.restore()
 }
}
const folk=[['福星高照','一帆风顺年年好','万事如意步步高'],['和气生财','迎春迎喜迎富贵','接福接财接平安'],['喜迎新春','春回大地千山秀','日照神州百业兴'],['家和业兴','和顺一门生百福','平安二字值千金']]
function gate(c,i,r){
 const red=['#9b2a20','#7a392b','#4b544c','#5d3433'][i]
 const edge=['#6a160f','#5a2920','#24302e','#35282a'][i]
 const rim=['#bf4940','#95503a','#727b6d','#8b6768'][i]
 const gold=['#dfb069','#b49361','#b6b090','#cea06c'][i]
 const couplet=folk[i]
 fill(c,0,0,512,512,edge)
 for(const n of [0,1]){
  const x=41+216*n
  fill(c,x,67,214,442,grad(c,x,0,x+214,0,edge,red,rim,red,edge))
  for(let j=0;j<214;j+=12){
   fill(c,x+j,69,1.3,429,'#100d084a')
   fill(c,x+j+2,69,1.13,427,'#ffedd545')
  }
  for(const [y,h] of [[81,84],[185,182],[387,99]]){
   stroke(c,x+13,y,187,h,'#190907ad',6);stroke(c,x+14,y+2,184,h-2,rim,4)
   stroke(c,x+21,y+8,171,h-16,edge,3)
   if(y===185){
    const u=x+107
    if(i!==1){
     c.save();c.translate(u,269);c.rotate(Math.PI/4)
     fill(c,-39,-39,78,78,'#dc2b1a')
     stroke(c,-36,-36,72,72,'#dca053',1.6)
     c.restore()
     label(c,'福',u,271,59,52,'#fddd7e',860)
    }
   }else for(let j=0;j<7;j++)fill(c,x+36+j*23,y+15,5.1,h-30,rim)
  }
  for(const y of [101,152,206,347,410,465])for(const shift of [25,188]){
   c.beginPath();c.arc(x+shift,y+2,4.55,0,6.29);c.fillStyle='#23130f';c.fill()
   c.beginPath();c.arc(x+shift-1.2,y,3.6,0,6.29);c.fillStyle=gold;c.fill()
  }
  const lock=n===1?277:235
  fill(c,lock-8,242,16,44,edge);stroke(c,lock-7,242,14,44,gold,1.6)
  c.beginPath();c.arc(lock,271,10.4,0,6.29);c.lineWidth=3.6;c.strokeStyle=gold;c.stroke()
 }
 for(const x of [5,474]){
  fill(c,x,72,33,398,'#cd2216')
  stroke(c,x+1,74,31,394,'#edb64b',1)
  let k=0
  for(const ch of couplet[x<40?2:1])label(c,ch,x+16,102+56*k++,31,31,'#ffe781')
 }
 fill(c,1,0,510,61,grad(c,0,0,0,60,'#180c07',edge,rim))
 fill(c,143,9,226,48,'#c92816')
 label(c,couplet[0],256,35,209,38,'#ffd883',800,true)
 fill(c,0,0,512,102,grad(c,0,0,0,102,'#090304a1','#30090500'))
 fill(c,0,447,512,65,grad(c,0,447,0,512,'#24221700','#18100a66'))
}
const stores=[
 ['农资服务站','#197045','种子   农膜   化肥'],['早 点 铺','#a83416','豆腐脑   油条'],['电动车维修','#255689','补胎   充气   换电瓶'],['便民超市','#ad3329','食品   饮料   百货'],
 ['五金电料','#32679e','工具   水暖管件'],['老 式 烧 饼','#9a2d16','现烤现卖'],['乡 村 发 艺','#70594c','剪发   理发'],['粮 油 店','#86341f','米面   粮油']]
function shop(c,i){
 const [name,color,small]=stores[i]
 fill(c,0,0,512,256,'#443f39')
 fill(c,0,0,512,61,color)
 fill(c,9,5,494,1.2,'#fff8')
 fill(c,9,56,494,1.2,'#fff8')
 label(c,name,205,32,345,44,paper,840,true)
 label(c,small,418,32,142,14,paper)
 fill(c,0,60,512,196,grad(c,0,60,0,256,'#253436','#455558','#38464a','#252625'))
 const shutter=i===6||i===0
 for(let j=0;j<9;j++){
  const x=j*56
  if(shutter&&j>4){
   fill(c,x,70,59,184,'#999d95')
   for(let k=0;k<184;k+=5)fill(c,x,k+70,59,1.9,'#5e6265')
  }else{
   fill(c,x,68,5,181,'#d8d7c9')
   fill(c,x+2,71,51,34,'#587077')
   fill(c,x+2,109,54,3.2,'#bdbdb5')
   fill(c,x+2,179,54,7,color)
   fill(c,x+2,217,54,39,'#aba794')
   if(j%4===2)fill(c,x+10,125,34,41,'#b99760')
   if(j===3||j===4){
    fill(c,x+2,121,53,125,'#303333')
    fill(c,x+(j===4?6:49),160,3.4,42,'#c5c7c2')
   }
  }
 }
 fill(c,0,62,512,29,grad(c,0,62,0,91,'#17120ab1','#0000'))
}
function brickSheet(){
 const r=random(572066)
 const sheet=canvas(2048,2048,c=>{
  for(let i=0;i<16;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   if(i<8)house(c,i,r)
   else if(i<12)gate(c,i-8,r)
   else{shop(c,i-12);c.translate(0,256);shop(c,i-8)}
   c.restore()
  }
  // Fine mineral variation. A single buffer keeps start-up predictable.
  const rgba=c.getImageData(0,0,c.canvas.width,c.canvas.height),p=rgba.data
  for(let n=0;n<p.length;n+=4){
   const f=(r()-.5)*13
   p[n]+=f;p[n+1]+=f;p[n+2]+=f
  }
  c.putImageData(rgba,0,0)
 })
 return tex(sheet)
}
export function yardMaterial(paint,diffuse,U){
 return paint(diffuse({map:brickSheet()}),'villageWalls',U,{
  map:`
   float idx=floor(vMapUv.x/128.);
   vec2 coord=vec2(vMapUv.x-idx*128.,vMapUv.y);
   vec2 tile=vec2(mod(idx,4.),3.-floor(idx/4.));
   vec4 wall=textureGrad(map,(tile+fract(coord)*.995+.0025)*.25,dFdx(coord)*.25,dFdy(coord)*.25);
   float pane=(1.-step(8.,idx)+step(12.,idx))*smoothstep(.014,.041,wall.b-wall.r);
   diffuseColor*=wall;`,
  light:`
   vec3 dir=reflect(normalize(-vViewPosition),normal);
   vec3 skyDir=(vec4(dir,0.)*viewMatrix).xyz;
   float glint=smoothstep(-.17,.48,skyDir.y);
   float id=xjHash(floor(coord*vec2(3.,2.))+floor(xjWorld.xz*.045));
   float lit=step(.69,id)*pane;
   outgoingLight+=pane*glint*xjSky*(1.-xjNight)*.24;
   outgoingLight+=lit*vec3(.996,.624,.317)*(wall.b*3.82+.12)*xjNight;
   outgoingLight+=diffuseColor.rgb*(.03+.082*xjNight+.44*xjNight*step(12.,idx));
  `,head:true})
}

