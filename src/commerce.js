import {mallHall} from './mallHall.js'
import {towerSites} from './mallSite.js'
import {tex,canvas,arc,lineShape,tint,white} from './mesh.js'
import {PI,TAU,abs,sin,cos,min,max,round,mix,random} from './math.js'
import {label} from './paint.js'
import {tree,bush,bench,lamp,bollard} from './flora.js'
import {parkedLot} from './traffic.js'
import {atrium} from './atrium.js'
import {eastSquare,roofService} from './marketEast.js'
import {marketLot} from './forecourt.js'

// Painted at startup. Advertisements are original illustrations, independent
// from the photographs used to estimate the architecture.
const decals={
 crown:[0,0,1460,320],coffee:[1470,0,568,100],awning:[1470,114,568,103],line:[1470,227,568,92],
 spring:[0,330,808,435],gold:[820,330,296,493],skin:[1127,330,296,493],lens:[1434,330,600,371],hotel:[1434,707,600,116],
 display:[0,836,1016,324],style:[1026,836,1016,324],hide:[0,1170,1016,324],side:[1026,1170,1016,324],
 door:[0,1506,708,531],cafe:[720,1506,1056,531],number:[1788,1506,250,250],arrow:[1788,1768,250,250]
}
function tag(p,key,x,y,z,w,h,a=0,c=white,behind=false){
 const [u,v,A,B]=decals[key],e=1.6
 p.k.get(behind?'backletter':key==='door'||key==='cafe'?'shopGlass':['spring','gold','skin','crown','line','lens'].includes(key)?'facadeAd':'print').face(x,y,z,w,h,a,c,[(u+e)/2048,1-(v+B-e)/2048,(u+A-e)/2048,1-(v+e)/2048])
}
function rect(c,k,x,y,w,h){c.fillStyle=k;c.fillRect(x,y,w,h)}
function grad(c,w,h,...colors){
 const g=c.createLinearGradient(0,0,w,h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function circle(c,f,x,y,r){
 c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function stroke(c,color,w,coords){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(coords[0],coords[1])
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 c.stroke()
}
const gold='#ffe4aa'
export function commercialArt(){
 const r=random(2015042)
 return tex(canvas(2048,2048,c=>{
  function zone(id,draw){
   const [x,y,w,h]=decals[id]
   c.save();c.translate(x,y);c.beginPath();c.rect(1,1,w-2,h-2);c.clip();draw(w,h);c.restore()
  }
  zone('crown',(w,h)=>{
   const scarlet='#ec1429'
   c.lineCap='round';c.lineJoin='round'
   c.strokeStyle=scarlet;c.lineWidth=17;c.beginPath();c.arc(160,158,136,0,TAU);c.stroke()
   c.beginPath();c.arc(160,161,108,3.16,TAU-.02);c.arc(160,176,102,0,PI*.23);c.lineTo(203,211);c.lineTo(202,111);c.lineTo(166,88);c.lineTo(166,207);c.lineTo(152,213);c.lineTo(152,88);c.lineTo(114,110);c.lineTo(115,203);c.lineTo(72,187);c.closePath();c.fillStyle=scarlet;c.fill()
   stroke(c,scarlet,12,[68,217,115,229,151,243,206,227,258,208])
   c.save();c.translate(327,-9);c.scale(1.21,1)
   label(c,'万达广场',436,126,900,219,scarlet,900,true);c.restore()
   c.save();c.translate(350,234);c.scale(1.51,1)
   label(c,'WANDA PLAZA',339,41,676,89,scarlet,900,true);c.restore()
   label(c,'®',1411,50,74,71,scarlet,900)
  })
  zone('hotel',(w,h)=>label(c,'皮都国际酒店',w/2,h/2,566,96,'#fff1d5',900,true))
  zone('coffee',(w,h)=>{
   rect(c,'#2d231f',0,0,w,h);circle(c,'#ecf0df',56,50,37);circle(c,'#38624b',56,50,31)
   label(c,'✦',56,51,56,53,'#fffee9')
   label(c,'STARBUCKS',331,54,410,51,'#fffbe1',780,true)
  })
  zone('awning',(w,h)=>{
   rect(c,'#e2dbce',0,0,w,h);rect(c,'#cbc7b8',0,h-16,w,16)
   label(c,'✧',54,53,83,75,'#ad352f')
   label(c,'珠 宝',225,52,254,54,'#a42927')
   label(c,'JEWELLERY',430,54,195,28,'#fbf5df')
  })
  zone('line',(w,h)=>{
   rect(c,grad(c,w,h,'#872312','#cc4631','#770f12'),0,0,w,h)
   label(c,'欢迎光临辛集万达广场',w/2,50,w-32,50,'#ffdca8',800,true)
  })
  for(const [key,palette] of [['spring',['#b01124','#e33538','#980320']],['gold',['#392420','#201b20','#a57957']],['skin',['#182943','#364357','#947454']],['lens',['#263145','#243049','#47616a']],['display',['#131a25','#314354','#1c4859']],['style',['#90123e','#de7296','#682549']],['hide',['#171531','#cb2135','#950e1f']],['side',['#321b38','#5b3654','#a3263f']]]){
   zone(key,(w,h)=>{
    rect(c,grad(c,w,h,...palette),0,0,w,h)
    for(let i=0;i<240;i++)circle(c,r()>.32?'#fff6d12c':'#25142023',r()*w,r()*h,r()*2.9)
    if(key==='spring'){
     for(let side of [0,1])for(let q=0;q<8;q++){
      c.save();c.translate(side*w,h*(q%2));c.strokeStyle='#ecd88378';c.lineWidth=2.7;c.beginPath();c.arc(0,0,43+q*9,0,TAU);c.stroke();c.restore()
     }
     for(let j=0;j<15;j++){
      c.save();c.translate(620,218);c.rotate(j*TAU/15)
      c.fillStyle=j%2?'#ffd681':'#f6b352';c.beginPath();c.ellipse(0,57,15,61,0,0,TAU);c.fill();c.restore()
     }
     circle(c,'#ffedaf',620,218,35)
     label(c,'花 开',282,176,425,136,gold,900,true);label(c,'辛 集 春 日 集',280,285,351,42,'#fff1cf',650,true)
     label(c,'WANDA PLAZA    /    XINJI',397,383,420,22,'#ffe5cd',720,true)
    }else if(key==='skin'){
     label(c,'匠 心',148,61,177,37,gold,800,true)
     c.lineWidth=7;c.strokeStyle='#eebc71'
     for(let a=0;a<37;a++){c.save();c.translate(147,254);c.rotate(.17*a);c.beginPath();c.ellipse(0,65,24,55,.08,0,TAU);c.stroke();c.restore()}
     circle(c,'#9d2e28',147,262,29);circle(c,gold,137,253,9)
     label(c,'珍藏时光',148,432,236,29,gold,640,true)
    }else if(key==='gold'){
     label(c,'皮都风尚',148,67,233,39,'#f8eee3',640,true)
     const ink=grad(c,220,0,'#a56a49','#523221','#bb8a67','#34211f')
     c.fillStyle=ink;c.beginPath();c.moveTo(116,114);c.lineTo(71,150);c.lineTo(40,303);c.lineTo(68,310);c.lineTo(98,224);c.lineTo(82,358);c.lineTo(208,358);c.lineTo(197,219);c.lineTo(227,307);c.lineTo(252,294);c.lineTo(222,149);c.lineTo(176,112);c.closePath();c.fill()
     stroke(c,gold,2,[110,117,148,218,151,352]);stroke(c,'#edc497',4,[178,110,147,208,181,177,173,160,195,155])
     label(c,'COLLECTION',146,425,240,22,'#fbf2e4',700,true)
    }else if(key==='lens'){
     circle(c,'#1e2028',300,251,149);circle(c,'#868878',300,251,137);circle(c,'#112331',300,251,116)
     label(c,'光影',299,240,245,87,'#f6e0a6',740,true)
    }else{
     c.beginPath();c.moveTo(0,300);c.bezierCurveTo(290,240,192,33,409,0);c.lineTo(0,0);c.fillStyle='#07061444';c.fill()
     for(let i=0;i<13;i++){
      c.beginPath();c.moveTo(-70+i*11,h);c.bezierCurveTo(380,70,628,418,i*12+988,0);c.strokeStyle='#ffedf21a';c.lineWidth=4;c.stroke()
     }
     const [main,latin]=key==='display'?['辛集国际皮革城','XINJI   INTERNATIONAL   LEATHER   CITY']:key==='hide'?['中国皮都','XINJI     ·     HEBEI']:key==='style'?['时尚辛集','FASHION    XINJI']:['辛集国际皮革城','XINJI   INTERNATIONAL   LEATHER   CITY']
     const x=key==='display'?531:507
     if(key==='display'){
      c.strokeStyle='#fff5de';c.lineWidth=5;c.beginPath();c.arc(103,146,62,0,TAU);c.stroke()
      stroke(c,'#eee7da',8,[59,171,113,111,145,111,103,170,74,170,117,128])
     }
     label(c,main,x+3,141,key==='display'?703:805,104,'#19090466',900,true)
     label(c,main,x,137,key==='display'?703:805,104,key==='hide'?'#fff0ba':'#fff9ea',900,true)
     label(c,latin,x,228,785,24,'#fff6df',710,true)
     rect(c,'#fff6dcaa',x-320,193,640,1.5)
    }
    for(let j=3;j<h;j+=4)rect(c,'#190b0726',0,j,w,1)
   })
  }
  for(const key of ['door','cafe']){
   zone(key,(w,h)=>{
    const D=key==='door'
    rect(c,grad(c,0,h,'#103245','#3e5660','#282123','#594735','#262527'),0,0,w,h)
    const n=D?4:8
    for(let i=0;i<n;i++){
     let x=i*w/n,b=w/n
     rect(c,'#272630',x,0,b,12)
     rect(c,'#1e2227',x+9,75,b-17,247)
     for(let j=0;j<15;j++){
      const X=x+6+r()*(b-23),Y=140+r()*100
      rect(c,['#7b5e4b','#88543a','#afa789','#4b3f35','#cfac70'][j%5],X,Y,r()*8+4,r()*56+65)
     }
     rect(c,'#f7ca85',x+12,97,b-20,5)
     rect(c,'#e0d0c8',x+14,104,b-26,2)
     rect(c,'#554234',x+4,300,b-5,55)
     rect(c,grad(c,0,h,'#aac7d22c','#6b919d56','#24313f80'),x+3,0,b-6,h)
     rect(c,'#24262d',x+1,2,8,h)
     rect(c,'#a3a19c',x+9,0,2,h)
     rect(c,'#1e222a',x,125,b,9)
     if(D){
      rect(c,'#f0e2ab77',x+4,273,b-8,8)
      for(let v of [x+21,x+b-18]){rect(c,'#211d1b',v,217,6,124);rect(c,'#eddcbd',v,217,2,122)}
     }
    }
    rect(c,'#252326',0,514,w,17)
   })
  }
  zone('number',(w,h)=>{rect(c,'#393339',0,0,w,h);label(c,'1',125,130,212,196,'#ffefce')})
  zone('arrow',(w,h)=>{rect(c,'#12416c',0,0,w,h);label(c,'P',125,130,214,193)})
 }))
}

// A narrow, light stone mullion sits between each pair of vertical windows.
// Geometry is used up close, broad rear elevations are simplified.
const frame=0x373e44,cream=0xe0d9cd,soffit=0xaca69d,granite=0xc9c4bb,nightGlass=0x1e3745
const half=PI/2
function screen(p,key,x,y,z,w,h,a=0){
 const {m}=p
 m.box(x,y+h/2,z,w+.32,h+.28,.28,frame,a)
 tag(p,key,x-sin(a)*.151,y,z+cos(a)*.151,w,h,a)
}
function tower(p,x,z,w,d,h,seed){
 const {k,m,glass,light}=p,rng=random(seed)
 const bottom=20.54,top=h-4.9,south=x<0
 m.box(x,(bottom+top)/2,z,w,top-bottom,d,0xa99e97)
 for(let dir=0;dir<4;dir++){
  const a=dir*half,length=dir%2?d:w,depth=dir%2?w:d
  const front=dir===0,side=dir%2!==0,glowing=front||south&&dir===1
  const n=front?20:glowing?13:side?9:16,b=(length-.37)/n
  const point=(u,v=.04)=>[x+cos(a)*u-sin(a)*(depth/2+v),z+sin(a)*u+cos(a)*(depth/2+v)]
  const piece=(B,u,y,v,w,h,c,dc=c,uv)=>{const [X,Z]=point(u,v);B.face(X,y,Z,w,h,a,c,uv,dc)}
  const levels=20,floor=(top-bottom)/levels
  for(let j=0;j<n;j++){
   const u=(j-(n-1)/2)*b
   if(side&&!glowing&&(j===3||j===5))continue
   piece(glass,u,bottom,.045,b*.77,top-bottom,j%6===2?0x33495d:0x233d55,0x7690a2)
   piece(m,u-b*.357,bottom,.062,.061,top-bottom,0x3f403d)
   piece(m,u+b*.357,bottom,.062,.06,top-bottom,0x727277)
   for(let v=0;v<levels;v++){
    if(rng()>.86)piece(k.get('pane'),u,bottom+v*floor+.18,.084,b*.65,floor*.72,[.154,.138,.113],[.655,.535,.413])
    piece(m,u,bottom+v*floor,.11,b*.76,.43,frame)
    if(front)piece(m,u,bottom+v*floor+1.38,.106,b*.72,.069,0x596064)
   }
  }
  if(glowing){
   for(let j=0;j<=n;j++){
    const u=(j-n*.5)*b,[X,Z]=point(u,.128)
    m.box(X,(bottom+top)/2,Z,b*.248,top-bottom,.31,cream,a)
    piece(m,u,bottom,.291,.082,top-bottom,0x989083)
   }
   piece(k.get('mast'),0,20.8,.318,b*(n+1),top-20.8,white,white,[0,0,n+1,1])
  }
  for(let v=0;v<=levels;v++)piece(m,0,bottom+v*floor,.019,length,.033,0xa69e93)
  // Continuous roof belt with a thin jade line and a gold coping.
  piece(glass,0,top,.12,length+.21,h-top,0x1c303b,0x434b56)
  for(let j=0;j<length;j+=1.51)piece(m,j-length*.5,top,.144,.046,h-top,0x43423f)
  for(let j=1;j<4;j++)piece(m,0,top+j*1.23,.14,length,.065,0x464446)
  piece(light,0,top,.313,length+.52,.118,0x92ecc8)
  piece(light,0,h-.32,.379,length+.74,.388,0xffba27)
  piece(k.get('wash'),0,h-1.23,.376,length+.63,.97,0x322914,0xffab14)
 }
 m.box(x,h-2.44,z,w+.134,4.89,d+.132,0x303c4a)
 m.box(x,h+.09,z,w+.69,.215,d+.69,0xf1c76e)
 m.box(x,h+.38,z-1,w*.62,1.25,d*.58,0xbeb9af)
 for(let j=-1;j<=1;j++)m.box(x+j*w*.216,h+1.13,z,4.28,1.01,5.32,0xc5c4ba)
 if(south){
  const X=x-w/2
  tag(p,'crown',X-.341,top+.357,z,d*.88,4.02,half)
  k.get('wash').face(X-.352,top+.11,z,d,4.37,half,0x721800,undefined,0x4a1a0d)
 }
 // The towers begin above the podium. Flight clearance is checked in mallRoof().
}
function star(m,x,y,z,r,c){
 for(let j=0;j<10;j++){
  let t=PI*j/5,u=t+PI*.2,h=r*(j%2?.43:1),v=r*(j%2?1:.43)
  m.tube(x+h*sin(t),y+h*cos(t),z,x+v*sin(u),y+v*cos(u),z,.043,c,.043,5)
 }
}
function parasol(p,x,z){
 const {m,k}=p
 m.pole(x,.06,z,.044,2.68,0x594738)
 for(let i=0;i<10;i++){
  const a=i*TAU/10,b=(i+1)*TAU/10
  m.tri([x,2.78,z],[x+1.61*cos(a),2.23,z+1.61*sin(a)],[x+1.61*cos(b),2.23,z+1.61*sin(b)],i%2?0x193458:0x284670)
 }
 m.pole(x,.71,z,.61,.077,0x815638,.6,14)
 for(let j=0;j<3;j++){
  const a=j*TAU/3,X=x+cos(a)*.96,Z=z+sin(a)*.96
  m.pole(X,.1,Z,.07,.34,0x392c2a)
  m.pole(X,.43,Z,.265,.12,0x6d4630,.265,9)
  m.box(X+cos(a)*.23,.712,Z+sin(a)*.23,.065,.45,.398,0x543e32,a)
 }
}
export function wanda(p){
 // East elevation along Jiaoyu Road. Local right points north, +z faces east.
 // The volume and internal roof plant are estimated, not architectural surveys.
 const {k,m,glass,light}=p,wall=0xded7cc,edge=0xaaa299,line=0x988d84
 const wash=k.get('wash')
 p.platform(17,18.6,156.33,51.68,0xfffdfa,.071)
 p.platform(-58.4,-103.1,13.7,237.3,0xd3d3ce,.069)
 p.platform(82,-112,67,219,0xe2dfd8,.064)
 p.platform(8,-224.19,136.6,13.53,0xc2bab1,.056)
 const paving=k.get('paving')
 // A broad paved open square with a crossing and narrow dark stone inlays.
 for(let i=-6;i<=9;i++)paving.flat(i*9.3,.09,22.4,.29,44.5,0,0xc0bcb1)
 for(let j=1;j<=6;j++)paving.flat(16,.087,j*6.61,151,.23,0,0xcdccc8)
 for(let i=-7;i<=6;i++)paving.flat(i*1.08+.55,.103,31.17,.69,6.2,0,0xf2f2ef)
 for(let z of [12,24,36])for(let x of [-52,-35,-10,27,52]){
  m.disc(x,.099,z,.35,.35,0x646363,14)
  m.disc(x,.104,z,.293,.293,0x7a7975,14)
 }
 const display=k.get('displayGlass')
 // South and north ranges of the podium. Keep the outer stone directly
 // below the east elevation. The roof is drawn separately from the shops.
 m.box(-1.3,9.84,-218.42,104.4,20.47,.36,wall)
 m.box(50.71,9.84,-111.03,.38,20.47,215.14,wall)
 for(const [a,b] of [[3.46,141.85],[154.15,218.6]])m.box(-53.31,9.84,-(a+b)*.5,.38,20.47,b-a,wall)
 m.box(-1.3,20.32,-111.03,104.99,.57,215.62,granite)
 for(let i=-2;i<=2;i++){
  const x=i*19.6
  for(let j=0;j<6;j++){
   const z=-47-j*29.5
   if(!i||j===0&&i===1)continue
   m.box(x,21.05,z,12.64,1.27,18.3,(j+i)%2?0xaaa9a1:0xb6b3a7)
   if(i===-2||i===1)for(let r=-1;r<=1;r++){
    m.box(x+r*3.94,22.53,z+2,3.7,2.12,7.8,0x868884)
    for(let t=-1;t<=1;t++)m.pole(x+r*3.94,23.59,z+2+t*2.54,1.08,.212,0x464c4c,1.21,10)
   }
  }
 }
 for(let j=0;j<12;j++)glass.box(-2,21.33,-56-j*13,8.54,1.67,11.6,0x617a7f)
 for(const s of [-1,1]){
  const X=s===-1?-53.54:50.94
  for(let j=0;j<18;j++){
   const z=-9.43-11.91*j,a=-s*half
   if(s===-1&&(j===11||j===12))continue
   tag(p,'cafe',X,.12,z,11.71,4.21,a)
   m.box(X,4.49,z,.41,.42,11.91,frame)
   m.box(X,5.66,z,.22,2.19,11.85,j%4?0xb9b3a9:0xb8b4af)
   if(j%3===0&&j!==0){
    glass.face(X+s*.08,7.88,z,9.28,11.43,a,0x243d4c,undefined,0x486372)
    for(let v=1;v<5;v++)m.box(X+s*.137,7.87+v*2.23,z,.27,.12,9.3,frame)
   }
   m.box(X+s*.12,13.26,z-5.82,.52,13.97,.42,0xe8e0d6)
   for(let t=-2;t<=2;t++)m.box(X+s*.154,12.34+t*2.67,z,.129,.044,11.78,0xb0a28f)
   if(j%3===1)screen(p,(j%2?'skin':'gold'),X+s*.33,8.19,z,6.4,9.15,a)
   wash.face(X+s*.32,4.73,z,11.74,2.38,a,0x693807,undefined,0x391902)
   wash.face(X+s*.45,6.66,z,11.86,12.07,a,0x742c09,undefined,0x41200e)
   wash.face(X+s*.126,.19,z,11.71,4.32,a,0x4e2e0f,undefined,0x8d4b1d)
  }
  light.face(X+s*.41,20.28,-110.99,215.45,.21,-s*half,0xffd961)
  wash.face(X+s*.53,18.18,-111,215.48,2.21,-s*half,0x452918,undefined,0xffb017)
 }
 // Projecting sign box and a second bank of doors facing Yong'an Street.
 m.box(-54.14,12.76,-148,2.19,16.74,16.41,0xb4ac9d)
 for(const sign of [-1,1])m.box(-54.14,2.17,-148+sign*7.175,2.19,4.61,2.062,0xb4ac9d)
 glass.face(-55.26,4.66,-148,12.38,14.82,half,0x22364e)
 screen(p,'lens',-55.47,8.07,-148,10.68,8.52,half)
 m.box(-56.3,6.97,-148,4.11,.4,13.44,frame)
 tag(p,'crown',-55.35,21.1,-148,16.28,3.6,half)

 for(let j=-1;j<=1;j++)m.box(-54.98,22.91,-148+j*6.53,.138,4,.16,frame)
 for(let i=0;i<4;i++)light.box(-56.3,6.69,-152.7+i*3.12,3.9,.108,.145,0xffeeb6)
 // Smaller buildings across the pedestrian service lane. Individual
 // storefronts are fictional, their outlines follow the separate roof rows.
 for(const [a,b] of [[-215.3,-107.8],[-98.4,-7.1]]){
  const z=(a+b)/2,width=b-a
  m.box(76.9,7.02,z,21.2,14.84,width,0xc4ac9d)
  p.wall(76.9,z,21.2,width,14.78)
  m.box(76.9,14.64,z,21.9,.51,width+.77,0x746b64)
  const N=round(width/10.63),step=width/N
  for(let j=0;j<N;j++){
   const v=a+step*(j+.5)
   for(const y of [66.25,87.56]){
    const sign=y>75?1:-1
    tag(p,'cafe',y,.12,v,step-.156,4.1,-sign*half)
    m.box(y,4.88,v,.41,1.2,step-.24,[0x58382f,0x254549,0x84474a,0x403438][j%4])
    for(let l=0;l<2;l++)glass.face(y+sign*.082,6.06+3.83*l,v,step-.86,3.11,-sign*half,0x2c3945,undefined,0x42545c)
    for(let l=-2;l<=2;l++)m.box(y+sign*.132,9.58,v+l*step*.2,.222,7.81,.067,frame)
   }
   m.box(77,15.32,v,6.3,1.3,4.52,0x8c8b87)
  }
  for(let i=0;i<3;i++){
   if(i===0){
    for(const x of [71.94,81.86])tag(p,'cafe',x,.13,b+.094,9.59,4.16)
    m.box(76.9,4.69,b+.21,20.6,1.11,.428,0x403437)
    light.box(76.9,4.02,b+.354,20.55,.085,.184,0xf9d398)
   }else{
    glass.face(76.91,1.04+i*4.22,b+.096,19.23,3.21,0,0x203844,undefined,0x506474)
    display.face(76.91,1.04+i*4.22,b+.132,19.23,3.21,0,0x7b9169)
   }
   for(let j=-5;j<=5;j++)m.box(76.91+j*1.86,2.52+i*4.32,b+.17,.117,3.76,.19,frame)
  }
  m.box(76.91,13.42,b+.2,20.76,.529,.39,0x635a56)
 }
 // Car park and tree guards are approximations. Keep the road to the
 // eastern entrance and the centre of the square completely unobstructed.
 const randomShop=random(159744),cars=[]
 for(let j=0;j<20;j++){
  const z=-212.92+j*10.27
  if(abs(z+148)<18)continue
  if(j%3===1)lamp(k,-59.66,.079,z,-half,8.58,true)
  p.turf(-62.2,z,2.32,7.6,0x71854f,.095)
  p.tree(-62.2,z,.034*randomShop()+6.1,j%3===1?2:0)
 }
 for(let j=0;j<33;j++){
  if(j>15&&j<19)continue
  const v=-210.68+j*6.16
  for(const [u,a] of [[96.14,-half],[62.54,half]]){
   if(u===62.54&&j%5===0){lamp(k,u,.073,v,-half,6.5,true);continue}
   if(randomShop()<.65)cars.push([u,v,a,0])
   k.get('paint').flat(u,.095,v-1.48,5.32,.125,0,0xffffff)
   k.get('paint').flat(u,.095,v+1.48,5.32,.125,0,0xffffff)
  }
 }
 parkedLot(k,cars,701)
 for(const [u,v,a] of cars)p.wall(u,v,1.93,4.38,1.63,a)
 for(const spec of towerSites)tower(p,...spec)
 // The east facade under both towers, looking across Jiaoyu Road.
 for(const [lo,hi] of [[-53.5,-9],[9,50.9]]){
  const mid=(lo+hi)*.5,w=hi-lo
  m.box(mid,12.73,-1.85,w,15.56,3.68,wall)
  p.wall(mid,-1.6,w,3.46,23)
  m.box(mid,4.97,-1.1,w+.2,.35,3.6,soffit)
  m.box(mid,20.52,-1.53,w+.13,.54,3.89,cream)
  light.face(mid,20.58,.45,w,.215,0,0xffc445)
  wash.face(mid,5.1,.097,w,14.78,0,0x692e10,undefined,0x321d0e)
  wash.face(mid,.2,.049,w,3.63,0,0x37200e,undefined,0x8a481c)
  wash.face(mid,19.36,.46,w,1.26,0,0x442c13,undefined,0xffb81a)
  for(let y=6.03;y<20.47;y+=.9)m.face(mid,y,.009,w,.025,0,line)
  for(let i=lo+1.59;i<hi-.32;i+=1.66){
   m.face(i,5.13,.011,.022,15.29,0,edge)
   const j=round((i-lo)/1.66)
   if(j%10===4||j%10===7)continue
   const a=abs(i)
   const low=a<14?5.24:(j%4===0?6.7:((j+2)%3===0?15.04:10.96))
   const pane=a>42&&j%5<3
   if(pane&&j%5===1)continue
   const wi=a<14?1.56:1.02
   m.face(i,low,.038,wi+.145,20.37-low,0,0x2a3036)
   glass.face(i,low+.13,.052,wi,20.18-low,0,0x213b4c,undefined,j%3?0x506b7e:0x48677a)
   for(let y=19.12;y>low+.24;y-=2.41)m.face(i,y,.064,wi,.095,0,frame)
   if(j%3===0){
    m.face(i,6.22,.054,.76,low-6.22,0,0x484848)
    for(let y=6.37;y<low;y+=.22)m.face(i,y,.064,.78,.052,0,0x8e887d)
   }
  }
  for(let j=0,N=round(w/9.7);j<N;j++){
   const l=w/N,x=lo+(j+.5)*l
   tag(p,'cafe',x,.12,-.26,l-.25,4.24)
   m.box(x-l*.5,2.47,-.58,.46,4.94,1.46,0xb7b1a8)
   m.box(x,4.1,-.061,l-.33,1.18,.46,j%2?0x49423b:0x453a34)
   light.box(x,3.39,.032,l-.44,.046,.083,0xffd495)
  }
 }
 for(const s of [-1,1]){
  const outer=s<0?-53.5:50.9
  const z=outer-s*7.26
  // The two glazed returns wrap the corners above the shopfronts.
  glass.face(z,5.16,.147,14.74,10.98,0,0x143448,undefined,0x436477)
  glass.face(outer+s*.224,5.16,-4.8,10.03,10.98,-s*half,0x143448,undefined,0x436477)
  display.face(z,5.16,.171,14.74,10.98,0,0xffedc7)
  display.face(outer+s*.251,5.16,-4.8,10.03,10.98,-s*half,0xfdebdc)
  for(let j=-4;j<=4;j++)m.box(z+j*1.766,10.73,.251,.111,11.06,.44,frame)
  for(let j=0;j<6;j++)m.box(outer+s*.313,10.73,-1.81*j,.28,11.06,.11,frame)
  for(let j=0;j<=4;j++){
   const y=5.39+j*2.67
   m.box(z,y,.261,14.78,.166,.21,frame)
   m.box(outer+s*.34,y,-4.87,.21,.166,10.06,frame)
   if(j%2===0){
    light.face(z,y+.084,.38,14.73,.092,0,0xffdfa2)
    light.face(outer+s*.46,y+.084,-4.83,10.12,.092,-s*half,0xffdfa2)
   }
  }
  m.box(z,16.42,.31,15.22,.5,1.22,cream)
  m.box(outer+s*.14,16.42,-4.62,1.38,.5,10.21,cream)
  for(let j=0;j<6;j++){
   const X=outer-s*(1.52+2.18*j)
   m.face(X,17.62,.08,1.11,1.44,0,0x403f3e)
   for(let i=0;i<7;i++)m.face(X,17.63+i*.216,.12,1.22,.056,0,0x918b81)
  }
 }
 for(const [x,key] of [[-33,'skin'],[-18.6,'gold'],[18.6,'skin'],[32,'gold']]){
  m.box(x,12.99,.28,5.54,10.18,.63,0xe6e2d6)
  screen(p,key,x,8.44,.69,5.08,9.1)
 }
 tag(p,'coffee',-14.77,3.49,.19,10.42,1.22)
 tag(p,'awning',14.54,3.49,.23,10.12,1.22)
 // An inset glazed lobby behind projecting stone piers.
 for(let s of [-1,1]){
  m.box(7.27*s,12.36,.15,3.78,24.72,8.48,wall)
  for(let j=1;j<25;j++){
   m.face(7.27*s,j*.974,4.402,3.78,.025,0,line)
   m.face(5.37*s,j*.974,.62,7.47,.029,s*half,line)
   m.face(9.17*s,j*.974,2.19,4.53,.025,-s*half,line)
  }
  wash.face(s*7.27,.2,4.435,3.78,24.53,0,0x682508,undefined,0x2c1606)
  light.box(5.34*s,13.856,4.23,.058,17.04,.27,0xffd38a)
  m.box(s*7.27,.31,4.3,3.78,.56,.22,0xb6afa6)
  p.wall(7.27*s,.22,3.78,8.43,25)
 }
 m.box(0,23.82,0,18.35,2.21,8.95,wall)
 m.box(0,24.96,.06,18.67,.27,9.07,cream)
 m.box(0,22.686,.55,10.8,.18,7.7,0xf7edde)
 for(let j=-6;j<=6;j++)m.box(j*.817,22.589,.55,.033,.042,7.57,line)
 glass.face(0,3.97,.87,10.78,18.7,0,0x1d364d,undefined,0x7094a9)
 for(let j=-3;j<=3;j++)m.box(j*1.78,13.32,.962,.079,18.7,.19,frame)
 for(let j=0;j<=8;j++)m.box(0,4.85+j*2.196,1,10.8,.097,.12,frame)
 screen(p,'spring',0,13.2,1.13,10.47,6.07)
 mallHall(p)
 screen(p,'line',0,3.94,1.35,10.45,1.39)
 // Steel canopy and the metal diamond railing above the doors.
 m.box(0,7.33,3.5,12.33,.64,5.51,0x29282b)
 for(let j=0;j<5;j++)m.box(0,7.03+j*.134,6.257,12.74+j*.15,.064,.2,0x675c56)
 for(let j=-4;j<=4;j++){
  m.box(j*1.32,6.93,3.47,.11,.21,5.5,frame)
  light.box(j*1.32+.56,6.986,3.68,.12,.09,3.47,0xffdfaa)
 }
 for(let j=-5;j<5;j++){
  for(let dir of [0,1])m.tube(1.21*j,7.66+dir*1.92,5.83,1.21*j+1.21,9.58-dir*1.92,5.83,.045,frame,.045,5)
 }
 m.tube(-6.12,9.57,5.83,6.12,9.57,5.83,.05,frame)
 arc(m,0,8.55,6.53,1.08,1.08,.10,0xcf3c38)
 arc(light,0,8.55,6.59,1,1,.039,0xffba5f)
 tag(p,'number',0,7.79,6.54,1.33,1.56)
 for(const s of [-1,1]){
  star(m,s*3.35,8.46,6.22,1.06,0xdb3c39);star(light,s*5.3,8.33,6.27,.65,0xfcb34a)
  m.box(s*6.85,2.56,4.47,.87,.37,.08,0x223c71)
  light.box(s*6.85,2.56,4.52,.57,.08,.08,0x9fa7c5)
 }
 // Separate back and front faces give the rooftop characters thickness and self-shadow.
 for(let i=0;i<3;i++)m.box(0,25.24+i*1.34,4.15,20,.068,.089,0x7d7671)
 for(let j=-6;j<=6;j++){
  const x=j*1.48
  m.tube(x,25.01,4.18,x,28.11,4.18,.043,0x514d4a)
  m.tube(x,28.08,4.18,x,25.02,1.46,.057,0x524d48)
 }
 tag(p,'crown',0,25.18,4.27,21.3,4.66,0,0x673132,true)
 tag(p,'crown',0,25.23,4.41,21.3,4.66)
 for(let x of [-49,-45,-41,-37]){
  parasol(p,x,5.3);p.wall(x,5.3,1.07,1.09,2.63)
 }
 // Slim illuminated directory on the south side of the east forecourt.
 const X=-38.8,Z=32.53
 m.box(X,.28,Z,3.19,.44,1.67,0x897c71)
 m.box(X,5.57,Z,2.98,10.32,1.18,0xd9cdb9)
 p.wall(X,Z,3.18,1.64,10.87)
 for(const s of [-1,1]){
  const a=s>0?0:PI
  tag(p,'spring',X,7.18,Z+s*.62,2.57,2.47,a)
  tag(p,'crown',X,9.82,Z+s*.62,2.69,.661,a)
  tag(p,'skin',X,1.08,Z+s*.62,2.59,5.86,a)
  light.box(X+s*1.42,5.61,Z,.084,10.26,1.24,0xffefd8)
 }
 for(let j=0;j<2;j++){
  const z=12.21+14.52*j
  bench(k,55,.08,z,-half)
  lamp(k,56.55,.08,z,-half,7.32,true)
 }
 for(const s of [-1,1]){
  light.box(5.16*s,18.695,1.28,.087,7.79,.09,0xffc879)
  wash.face(5.337*s,9.62,2.23,3.89,12.84,s*half,0x723808,undefined,0xffb11b)
 }

 for(let j of [-1,1])for(let v=0;v<5;v++){
  let x=j*(12+v*7.54)
  m.pole(x,.072,18.4,.71,.64,0x918a80,.97,11)
  m.pole(x,.7,18.4,.91,.095,0xc7bcb0,.96,11)
  bush(k,x,.72,18.4,1.92,1.06)
  p.wall(x,18.4,1.56,1.56,1.38)
 }
 for(let i=-3;i<4;i++){
  if(i===0||i===-1)continue
  const x=i*14.5+2.2
  if(i>=-5&&i<4){
   bench(k,x,.1,22.5,0)
   p.wall(x,22.5,1.82,.539,.83)
   if(i%2)lamp(k,x-1.89,.1,24.31,-half,8.69,false,true)
  }
 }
 for(let j=-10;j<=10;j++)if(abs(j)>2){bollard(k,j*5,.1,29.41,.144);p.wall(j*5,29.41,.27,.27,.66)}
 for(let x of [-55,-44,-35,35,45,55]){
  p.turf(x,37.66,7.5,5.7,0x8baf60,.111)
  for(let j=-1;j<=1;j++)p.tree(x+j*2.75,37.65,5.13+j*.4,0)
 }
}


// The market's silver rhombi are broad, flat aluminium bands that wrap
// continuously around the west wall. Punch softly rounded apertures in the skin.
export function weave(){
 return tex(canvas(1024,512,(c,w,h)=>{
  rect(c,'#f3f4f2',0,0,w,h)
  for(let j=1;j<10;j++)rect(c,'#66615724',0,51.2*j,w,.9)
  for(let i=1;i<20;i++)rect(c,'#51494123',51.2*i,0,.7,h)
  for(const [x,y] of [[0,0],[w,0],[0,h],[w,h],[w/2,h/2]]){
   c.save();c.translate(x,y)
   c.beginPath()
   c.moveTo(-42,-191)
   c.quadraticCurveTo(0,-212,42,-191)
   c.lineTo(366,-24);c.quadraticCurveTo(404,0,366,24)
   c.lineTo(42,191);c.quadraticCurveTo(0,212,-42,191)
   c.lineTo(-366,24);c.quadraticCurveTo(-404,0,-366,-24);c.closePath()
   c.strokeStyle='#7d858b';c.lineWidth=7;c.stroke()
   c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill()
   c.restore()
  }
 }),true)
}
// Rounded illuminated publicity cabinets on the three main entrances.
function marquee(p,key,x,y,z,w,h,a=0){
 const panel=p.k.get('metal'),m=p.m,ink=p.k.get('print')
 const [u,v,A,B]=decals[key],n=[-sin(a),0,cos(a)]
 const world=(s,t,d)=>[x+s*cos(a)-d*sin(a),y+t,z+s*sin(a)+d*cos(a)]
 const shape=(w,h,r,d)=>{
  const poly=[]
  for(let j=0;j<4;j++){
   const cx=j===0||j===3?w/2-r:r-w/2,cy=j<2?h/2-r:r-h/2
   for(let i=0;i<=8;i++){
    const angle=(j+i/8)*half
    const X=cx+r*cos(angle),Y=cy+r*sin(angle)
    poly.push([world(X,Y,d),X/w+.5,Y/h+.5])
   }
  }
  return poly
 }
 const ring=(b,from,to,c)=>{
  for(let i=0;i<from.length;i++){
   const j=(i+1)%from.length
   b.quad(from[i][0],from[j][0],to[j][0],to[i][0],c)
  }
 }
 const back=shape(w,h,h*.269,-.98)
 const rim=shape(w-.28,h-.21,h*.257,.34)
 const rim2=shape(w-1.18,h-1.05,h*.232,.54)
 const border=shape(w-4.13,h-3.95,h*.148,.54)
 const inner=shape(w-4.38,h-4.21,h*.137,.31)
 const poster=shape(w-4.65,h-4.47,h*.125,.31)
 ring(panel,back,rim,0xaab4b6);ring(m,rim,rim2,0xe9ece9)
 ring(m,rim2,border,0xf3f4ef);ring(m,border,inner,0x82888a);ring(m,inner,poster,frame)
 for(let i=0;i<poster.length;i++){
  const f=poster[i],t=poster[(i+1)%poster.length]
  const uv=(a,b)=>[(u+2+a*(A-4))/2048,1-(v+2+(1-b)*(B-4))/2048]
  ink.tri(world(0,0,.31),f[0],t[0],white,[...uv(.5,.5),...uv(f[1],f[2]),...uv(t[1],t[2])],n)
 }
}
function sunshades(p,side){
 const {k,m,glass}=p
 // Streamlined side returns above the secondary doors facing Gucheng and Yong'an.
 const point=(u,y,t)=>[side*u,y,t]
 const flank=(u,y,z,w,h,c,b=m)=>b.face(side*u,y,z,w,h,side===1?-half:half,c)
 for(const [mid,depth] of [[-26,62],[-254,68]]){
  m.box(side*155.04,9.07,mid,10.12,18.14,depth,0xb9c1c2)
  for(let j=0;j<=18;j++){
   const t=mid-depth/2+j*depth/18,step=depth/18
   const silver=j<2||j>16
   if(j>=18)continue
   const cl=silver?0xd0d5d3:0x435863,wall=silver?m:glass
   const rib=(u,h,v,H,color,material=wall)=>{
    material.quad(point(u,h,t),point(u,h,t+step),point(v,H,t+step),point(v,H,t),color)
    if(!silver)m.quad(point(u+.07,h,t),point(u+.07,h,t+.34),point(v+.07,H,t+.34),point(v+.07,H,t),0xc6cfcc)
   }
   rib(164.42,0,164.42,14.46,cl)
   for(let l=0;l<8;l++){
    const pt=i=>[160.2+4.22*cos(i*PI/16),14.46+4.22*sin(i*PI/16)]
    rib(...pt(l),...pt(l+1),cl)
   }
   if(silver&&j===17&&mid===-26)tag(p,'style',side*164.564,2.88,t+step*.5,step-.21,5.69,-side*half)
   if(!silver){
    for(let f=0;f<6;f++)flank(164.48,2+2.12*f,t+step*.5,step,.09,0x0e222f)
    tag(p,'cafe',side*164.65,.13,t+step*.5,step-.17,3.4,-side*half)
    flank(164.66,3.61,t+step*.5,step,1.22,(j%3===1?0x313940:0x434d55))
   }
  }
  m.box(side*155.04,18.22,mid,10.73,.94,depth+.08,0xd2d8d5)
 }
 // A lower, curved arcade occupies the notches of the north and south walls.
 for(let j=0;j<28;j++){
  const A=t=>[151.43+12.49*(.5+.5*cos((t-1.35)*PI*2.5/28)),-57-t*163/28]
  const [u,t]=A(j),[v,z]=A(j+1)
  for(let f=0;f<4;f++){
   const h=f*4.95
   glass.quad(point(u,h,t),point(v,h,z),point(v,h+3.39,z),point(u,h+3.39,t),0x204258)
   m.quad(point(u,h+3.39,t),point(v,h+3.39,z),point(v,h+5,z),point(u,h+5,t),0xd8ddd9)
  }
  m.quad(point(u,19.8,t),point(v,19.8,z),point(143,19.8,z),point(143,19.8,t),0xc8c8bc)
 }
 m.box(side*157.8,11.46,-139,13.25,22.9,53.2,0xadbbbe)
 marquee(p,'side',side*164.3,14.49,-139,42.9,15.67,-side*half)
 for(let i=-3;i<=3;i++)tag(p,'door',side*164.51,.21,-139+5.27*i,5.18,5.32,-side*half)
 m.box(side*166.14,5.56,-139,5.86,.47,41.51,0xc2cbd0)
 p.wall(side*157,-139,14.9,54,23.39)
 for(const z of [-26,-254])p.wall(side*160,z,8.7,61,18.2)
}
function visitorGate(p,x,z,key,a){
 const {m,k,glass,light}=p
 const pos=(u,v)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]
 const box=(mat,u,y,d,w,h,v,c)=>{const [X,Z]=pos(u,d);mat.box(X,y,Z,w,h,v,c,a)}
 const [X,Z]=pos(0,2.17)
 marquee(p,key,X,11.98,Z,35.93,13.81,a)
 box(m,0,4.535,2.38,30.91,.61,6.14,0x9fa8aa)
 box(m,0,4.779,5.54,30.72,.49,.26,0x748288)
 box(m,0,4.525,5.69,30.72,.13,.143,0x1c343c)
 box(m,0,4.144,3,30.72,.19,5.3,0x212e35)
 box(light,0,4.08,5.4,30.05,.078,.125,0xf8deaa)
 const middle=key==='display'
 if(middle)for(const sign of [-1,1])box(m,sign*9.269,2.18,.47,12.512,4.35,.88,0x1b242c)
 else box(m,0,2.18,.47,31.05,4.35,.88,0x1b242c)
 for(let j=-4;j<=4;j++){
  if(middle&&!j){
   for(const sign of [-1,1]){
    const [bx,bz]=pos(sign*1.49,7.72)
    bollard(k,bx,.17,bz,.17)
   }
   continue
  }
  const b=j*3.37,cut=middle&&abs(j)===1
  const [X,Z]=pos(cut?j*4.06:b,1.22)
  tag(p,'door',X,.12,Z,cut?1.911:3.31,3.87,a)
  if(!cut||j>0)box(m,b+1.67,2.12,1.23,.105,4.12,.095,0x7f8587)
  if(cut)box(m,j*3.019,2.12,1.23,.119,4.12,.107,0xa7a998)
  const [sx,sz]=pos(b,5.23)
  if(j%2===0)m.pole(sx,.01,sz,.108,4.49,0xc2c6c8,.121,8)
  const [bx,bz]=pos(j*3.68,7.72);bollard(k,bx,.09,bz,.17)
 }
 for(let j=0;j<3;j++)box(m,0,.061+(2-j)*.049,4.36+j*.83,30.7,.124,1.23,0xc9c8c2)
}
export function market(p){
 const {m,k,glass}=p,silver=0xe3e6e1,shadowSilver=0xa3b2b6,panel=k.get('metal'),mesh=k.get('weave')
 p.platform(0,-117.1,397,437.5,0xfffffe,.068)
 // West front follows the curved line of the survey footprint, at x 1581–1593.
 const Z=x=>-2.2+11.41*(x/165)**2,H=x=>24.15-6.19*(x/165)**2
 const pt=(u,v,d=0)=>[u,v,Z(u)+d]
 // Preserve the broad curved facade, leaving space for the illuminated
 // atrium and the central entrance. The rear of the complex is a shell.
 m.box(0,8.88,-173.52,297,17.76,227.04,0xa8b6bb)
 m.box(0,18.18,-173.52,298,.91,227.04,0xcececa)
 p.wall(0,-174.55,300,229.3,19.3)
 for(const side of [-1,1]){
  m.box(side*83.25,8.88,-32.01,130.5,17.76,56.02,0xa8b6bb)
  m.box(side*83.5,18.18,-32.01,131,.91,56.02,0xcececa)
  p.wall(side*84.1,-33.6,132.2,55,19.3)
 }
 for(let j=0;j<20;j++){
  let x=mix(-156.75,156.75,j/19)
  if(abs(x)>16)p.wall(x,(Z(x)-11)*.5,16.54,Z(x)+12,23.51)
 }
 for(let j=-82;j<82;j++){
  const x=2*j,v=x+2,top=H(x),end=H(v)
  const base=j%7===1||j%7===3?0x1d3842:0x1b3642
  const low=abs(x+1)<4?4.17:.1
  glass.quad(pt(x,low),pt(v,low),pt(v,end),pt(x,top),base,undefined,j%5===0?0x426371:0x345969)
  m.quad(pt(x,low,.08),pt(x+.057,low,.08),pt(x+.057,top,.08),pt(x,top,.08),0x172935)
  for(let h=1.96;h<min(end,top);h+=1.94)if(h>low)m.quad(pt(x,h,.09),pt(v,h,.09),pt(v,h+.036,.09),pt(x,h+.036,.09),0x112735)
  // Approximately 28 × 12 px per lattice repeat in the west-facing
  // newspaper photo at 1080 px width (about 2.72 image pixels per metre).
  mesh.quad(pt(x,low-.08,.68),pt(v,low-.08,.68),pt(v,top,.68),pt(x,top,.68),white,[x/10.236,.28+(low-.1)/4.48,v/10.236,.28+top/4.48])
  m.quad(pt(x,top-.61,.727),pt(v,end-.61,.727),pt(v,end+.57,.727),pt(x,top+.57,.727),silver)
  m.quad(pt(x,top+.57,.73),pt(v,end+.57,.73),[v,20.68,-62],[x,20.68,-62],silver)
  m.quad([x,20.68,-62],[v,20.68,-62],[v,18.61,-83],[x,18.61,-83],0xafb7b6)
 }
 for(const s of [-1,1]){
  m.box(s*164.4,8.94,7.13,1.04,18,6.13,silver)
  sunshades(p,s)
 }
 for(let j=-1;j<=1;j++){
  const x=j*89.5,a=Math.atan(2*11.41*x/(165*165))
  visitorGate(p,x,Z(x),['style','display','hide'][j+1],a)
 }
 // Roof collectors, central skylight banks and mechanical plant.
 for(let side of [-1,1]){
  for(let i=0;i<6;i++)m.box(side*(78+i*13),19.18,-142,10.08,1.31,125,0xb5bbb7)
  m.box(side*68.6,19.62,-142,13.35,2.79,152,0xe2e3df)
  for(let j=0;j<19;j++)m.box(side*68.6,21.24,-72-j*7.7,9.64,.92,2.93,0xadb3ad)
  for(let j=0;j<17;j++){
   const x=side*(7.24+j*9.105)
   const front=Z(x)-.442,back=-61.7,spacing=(front-back)/16
   for(let i=0;i<16;i++){
    const t=front-(i+.044)*spacing
    const at=(u,t)=>mix(H(u)+.57,20.68,(Z(u)+.73-t)/(Z(u)+62.73))
    const P=(u,d)=>[u,at(u,t-d)+.137+.174*d,t-d]
    const end=spacing*.866
    const cells=k.get('solar')
    for(let part=-2;part<=1;part++){
     const a=x+part*2.242+.029,b=a+2.187
     cells.quad(P(a,0),P(b,0),P(b,end),P(a,end),j%3?0x253249:0x28354b)
    }
    m.tube(...P(x-4.493,end),...P(x+4.493,end),.045,0xa2a9a9,.043,4)
    if(i<13)m.box(x,19.43,-223-i*4.64,8.45,.86,2.1,0x6d6e68)
   }
  }
 }
 glass.flat(0,18.73,-141,167,82,0,0x47697c)
 for(let i=-14;i<=14;i++)m.box(i*5.79,18.84,-141,.32,.44,82,0xbcbfbb)
 for(let j=-5;j<=5;j++)m.box(0,18.96,-141+j*7.77,168,.27,.26,silver)
 eastSquare(p,tag)
 roofService(p)
 // The west apron has warm pools at the side bays and a cooler wash
 // over the entrance, following the distribution in the 2019 night view.
 for(let j=-8;j<=8;j++){
  const x=j*18.6,d=Z(x),h=H(x)
  m.box(x,h+.64,d+.72,.912,.29,.42,0x5b6269)
  p.light.box(x,h+.66,d+.92,.758,.162,.077,0xffedcb)
  k.get('glow').face(x,h-1.33,d+1.06,4.56,4,0,0xffe6bc)
  k.get('pool').flat(x,.173,d+13.51,41.34,32.23,0,j%3===0?0x7e90b4:0x71879e)
 }
 for(let j=-1;j<=1;j++){
  const x=j*89.5,d=Z(x)
  k.get('pool').flat(x,.162,d+6.783,52.17,24.34,0,0x997754)
  k.get('pool').flat(x,.164,d+12.802,48.67,23,0,0x587991)
  k.get('pool').flat(x,.138,d+42.681,58.7,77.4,0,j?0xca824b:0x859aba)
 }
 for(let j=-3;j<=3;j++){
  const x=j*5.63-44
  m.pole(x,.055,88.25,.117,12.2,0xb8c3c5,.091,8)
  for(let t=0;t<7;t++){
   const vertex=t=>[x+t*.52,11.5+sin(.84*t)*.145,88.25+sin(.77*t)*.25]
   const a=vertex(t),b=vertex(t+1)
   m.quad([a[0],a[1]-2.23,a[2]],[b[0],b[1]-2.23,b[2]],b,a,0xc92c23)
  }
 }
 atrium(p)
 marketLot(p,tag)
}

// Pidu International Hotel, south of the market. The podium and tower occupy
// the two limbs of the surveyed L-shaped building. The top is an estimate.
export function pidu(p){
 const {m,k,glass,light}=p,stone=0xc6b6a4,trim=0xb2a089,bar=0x39444b,r=random(88721)
 // Easting 1570 to 1638, northing 1904 to 1862. The hotel faces the parking court.
 p.platform(0,15,75,87,0xfffbf3,.069)
 p.wall(0,-16.5,42.1,33,15.27)
 p.wall(-6.7,-50.5,27,35,96)
 m.box(0,7.35,-16.5,42.1,14.8,33,stone)
 m.box(-6.7,8.4,-50.46,27,16.81,35,stone)
 m.box(0,14.96,-16.5,42.55,.73,33.44,trim)
 m.box(0,15.34,-16.5,42.62,.22,33.53,0xe7ddd0)
 m.box(0,15.72,-17,15.45,.76,11.31,0xa19a8b)
 // A four-storey drop-off porch.
 for(let j=-3;j<=3;j++){
  let x=j*5.03
  glass.face(x,.11,.24,4.47,11.68,0,0x1a2a30,undefined,0x617383)
  tag(p,'door',x,.15,.31,4.4,3.78)
  for(let l=0;l<3;l++)m.box(x,4.08+l*3.65,.39,4.53,.31,.33,bar)
  for(let l=-1;l<=1;l++)m.box(x+l*1.22,7.86,.37,.114,7.67,.22,bar)
  m.box(x-2.51,6.04,.45,.55,12.08,1.06,0xe1d4c1)
  light.box(x-2.23,6.04,.55,.05,11.64,.055,0xfac996)
 }
 for(let j of [-1,1]){
  m.box(j*19.34,6.18,.66,3.5,12.39,1.83,trim)
  glass.face(j*21.1,.33,-14,22,10.85,-j*half,0x2c414c)
  for(let t=0;t<7;t++)m.box(j*21.35,6.2,-3.65-3.57*t,.64,12,.47,stone)
  m.box(j*19.7,13.5,-16.4,3.8,2.34,33.6,trim)
  for(let i=0;i<2;i++)m.box(j*6.78,2.2,4.08+i*3.46,.5,4.37,.56,0x8e7c62)
 }
 m.box(0,4.52,4.43,15.37,.53,9.49,0x8a795e)
 m.box(0,4.8,4.49,15.49,.112,9.58,0xceb692)
 for(let j=0;j<4;j++)light.box(0,4.23,1.97+2.11*j,13.91,.04,.126,0xffca8a)
 tag(p,'hotel',0,15.45,-.23,19.43,3.37)
 for(let i=-5;i<=5;i++)m.box(i*1.66,16.46,-.45,.073,2.68,.08,frame)
 // 27 floors reported for the property, 23 upper guest floors with vertical stone fins.
 const cx=-6.34,cz=-49.92,W=18.48,D=34.77,h=94.83,start=15.45
 m.box(cx,(h+start)/2,cz,W,h-start,D,stone)
 for(let i=0;i<4;i++){
  const a=i*half,depth=(i%2?W:D)/2,L=i%2?D:W,facade=i%2
  const face=(b,x,y,t,w,h,c,c2=c)=>b.face(cx+x*cos(a)-(t+depth)*sin(a),y,cz+x*sin(a)+(t+depth)*cos(a),w,h,a,c,undefined,c2)
  if(facade){
   face(glass,0,start,.036,L-1.62,78.88,0x223a4d,0x3b576b)
   const n=11,each=(L-2.91)/n
   for(let j=0;j<n;j++){
    const x=(j-5)*each
    face(m,x-each*.5,start,.15,j%2===0?.44:.19,79.25,j%2?0x766959:0xd9cfc3)
    for(let l=0;l<23;l++){
     let y=start+3.44*l
     if(r()>.64)face(k.get('pane'),x,y+.61,.08,2.03,2.31,0x6d5b45,0xffcb8e)
     face(m,x,y,.17,each,.46,l%2?0x4c4440:0xab9e90)
     face(m,x,y+.61,.18,.08,2.88,bar)
    }
   }
  }else{
   for(let l=0;l<23;l++)face(glass,-3.22,start+3.44*l+.47,.07,1.26,1.74,0x243747)
   face(glass,7.64,start,.061,3.12,79.14,0x143248,0x2e4759)
  }
  face(glass,0,h,.16,L+1.26,7.63,0x163849,0x335368)
  for(let j=0;j<round(L);j++)face(m,j-L*.5,h,.27,.09,7.43,bar)
  if(facade)tag(p,'hotel',cx-(depth+.34)*sin(a),h+1.61,cz+(depth+.34)*cos(a),25.57,4.48,a)
 }
 m.box(cx,h+3.7,cz,W+.25,7.4,D+.21,0x2d3c43)
 m.box(cx,h+7.61,cz,W+1.4,.61,D+1.42,0x53646e)
 m.box(cx,h+9.4,cz,11,3.12,15,0x879597)
 const cars=[]
 for(let t of [-1,1])for(let j=0;j<8;j++){
  let X=t*(6.74+j*3.15)
  k.get('paint').flat(X,.126,41, .091,5.56,0,0xfdf9d6)
  if(r()<.65)cars.push([X+t*1.54,41,t<0?PI:0,0])
 }
 parkedLot(k,cars,802)
 for(const [x,z,a] of cars)p.wall(x,z,1.88,4.47,1.65)
 for(let j=0;j<9;j++){
  const x=j*8.1-33
  if(abs(x)<6)continue
  p.turf(x,52.5,7.83,5.3,0x7f9d50,.131);p.tree(x,52,6+r()*2.5,0)
 }
}

