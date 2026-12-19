// Jiaoyu Road. Axes are local to each building, with +z towards the street.
// Public photos supply the floor rhythms, lights and shop fronts. Distances,
// roofs out of sight of the camera, vehicles and garden planting are estimates.
import {PI,TAU,sin,cos,abs,random} from './math.js'
import {tex,canvas,arc,white} from './mesh.js'
import {label} from './paint.js'
import {bush,bollard} from './flora.js'
import {parkedLot} from './fleet.js'
const half=PI*.5,ink=0x292e33,brass=0x876842,stone=0xceb99c,ivory=0xe6daca
const marks={
 roof:[0,0,1000,184],canopy:[0,193,922,256],vertical:[932,191,92,673],
 magn:[0,463,912,157],han:[0,642,912,232]
}
export function hotelSigns(){
 return tex(canvas(1024,1024,c=>{
  function draw(key,fn){
   const [x,y,w,h]=marks[key]
   c.save();c.translate(x,y);c.beginPath();c.rect(2,2,w-4,h-4);c.clip();fn(w,h);c.restore()
  }
  const green='#73c61a'
  function H(x,y,b){
   c.save()
   const back=c.createLinearGradient(x,y,x+b,y+b)
   back.addColorStop(0,'#7acf23');back.addColorStop(1,'#008865')
   c.fillStyle=back;c.fillRect(x,y,b,b)
   c.translate(x+b*.5,y+b*.49);c.transform(1,0,-.26,1,0,0)
   label(c,'H',0,0,b*.758,b*1.01,'#fff',700)
   c.restore()
  }
  function inn(x,y,w,px){
   c.save();c.translate(x,y);c.transform(1,0,-.2,1,0,0)
   label(c,'Holiday Inn',w*.297,0,w*.584,px,green)
   label(c,'Express',w*.804,0,w*.394,px,'#eef8ff',600)
   c.restore()
  }
  draw('roof',()=>{H(7,8,168);inn(196,88,779,109)})
  draw('canopy',()=>{
   H(9,10,201);label(c,'智选假日酒店',570,58,488,77,green,700)
   inn(240,145,659,92)
   label(c,'洲际酒店集团旗下',573,219,479,49,'#f3fbff',600,true)
  })
  draw('magn',()=>{
   c.save();c.lineWidth=6.5;c.strokeStyle='#fff9de'
   for(const i of [-2,-1,0,1,2]){
    c.save();c.translate(83,129);c.rotate(.545*i)
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(39,-59,0,-113+abs(i)*21);c.quadraticCurveTo(-39,-59,0,0);c.stroke()
    c.restore()
   }
   c.restore()
   label(c,'白玉兰酒店',331,87,301,60,'#fffdf0',690,true)
   c.save();c.translate(686,96);c.transform(1.02,-.02,-.18,1,0,0)
   c.font='bold italic 69px Georgia,serif';c.fillStyle='#fffdf4';c.textAlign='center';c.textBaseline='middle'
   c.fillText('Magnotel',-67,0,237);c.font='italic 55px Georgia,serif';c.fillText('Classic',127,4,130);c.restore()
   label(c,'锦 江 酒 店',328,134,170,19,'#fff4d4',530)
  })
  draw('vertical',()=>{
   H(5,8,82)
   for(const [i,s] of Array.from('智选假日酒店').entries())label(c,s,46,149+i*89,79,78,'#76ea45')
  })
 }))
}
export function mark(p,key,x,y,z,w,h,a=0,c=white){
 const [u,v,du,dv]=marks[key],pad=1.3
 p.k.get('hotelSigns').face(x,y,z,w,h,a,c,[(u+pad)/1024,1-(v+dv-pad)/1024,(u+du-pad)/1024,1-(v+pad)/1024])
}
export function faceKit(p,a,d){
 const px=(x,z)=>[x*cos(a)-(d+z)*sin(a),x*sin(a)+(d+z)*cos(a)]
 const face=(b,x,y,z,w,h,c,t=c)=>{const [u,v]=px(x,z);b.face(u,y,v,w,h,a,c,undefined,t)}
 const box=(b,x,y,z,w,h,g,c,t=c)=>{const [u,v]=px(x,z);b.box(u,y,v,w,h,g,c,a,t)}
 return {px,face,box}
}
function grille(p,a,v,w,n,side,rng){
 const {m,glass,k,light}=p,pane=k.get('pane'),warm=k.get('wash')
 const {face,box}=faceKit(p,a,v)
 const step=w/n
 for(let i=0;i<n;i++){
  const x=(i+.5)*step-w*.5,door=i>=n*.5-1&&i<=n*.5
  // Ground floor glazing, followed by a narrow, recessed spandrel.
  const bright=(a===0&&i>1)||a===3*half&&i<n-2
  face(m,x,.08,.055,step-.19,4.22,ink)
  face(glass,x,.32,.08,step-.27,3.78,0x192b35,0x748087)
  if(bright){
   face(pane,x,.46,.109,step-.34,3.34,0x8f6449,0xdbbc92)
   face(m,x,.37,.119,step-.32,.62,0x64463a)
   face(light,x,3.64,.137,step-.31,.043,0xffe7c1)
  }
  for(const s of [-1,0,1])face(m,x+s*step*.255,.2,.14,.069,4.02,ink)
  for(const y of [.28,3.26,4.12])face(m,x,y,.14,step-.1,.115,ink)
  for(let j=0;j<3;j++){
   const y=4.45+j*3.98
   face(m,x,y,.032,step-.05,3.96,0xaca08e,stone)
   face(m,x,y+1.45,.073,step-.36,2.42,ink)
   face(glass,x,y+1.53,.104,step-.51,2.25,0x172938,0x446075)
   if(!side&&a===0&&((door&&j===0)||rng()>.92))face(pane,x,y+1.58,.126,step-.49,2.08,0x654d33,0xac814c)
   for(const s of [-1,1])face(m,x+s*step*.21,y+1.51,.162,.063,2.3,0x353433)
   face(m,x,y+3.11,.146,step-.32,.093,0x2b333c)
   for(let l=0;l<5;l++)face(m,x+l*step/5-step*.5,y,.062,.022,1.43,brass)
   if(j>0||side||!door){
    face(warm,x,y-.07,.21,step+.04,1.67,0xfd9519,0x7a360a)
    face(light,x,y-.09,.225,step-.06,.039,0xffda71)
   }
  }
  if(i===0)box(m,x-step*.5,8.55,.26,1.03,17.38,.9,stone)
  const pilaster=x+step*.5,wide=i%2===1||i===n-1
  if(a===0&&i===n*.5-1)continue
  box(m,pilaster,10.78,.34,wide?1.04:.65,13.01,.72,wide?stone:ink)
  box(m,pilaster,2.07,.26,wide?1.04:.65,4.5,.62,wide?0xb8a88e:ink)
  if(wide){
   for(let y=1;y<17;y+=1.08)face(m,pilaster,y,.73,1.044,.026,brass)
   face(warm,pilaster,4.3,.744,.83,9,0xff9718,0x431c08)
  }else for(const s of [-1,0,1])face(m,pilaster+s*.183,4.39,.733,.049,12.89,0x5d4c40)
 }
}
function suites(p,a,v,w,n,rng){
 const {m,glass,k,light}=p,pane=k.get('pane'),warm=k.get('wash'),{face,box}=faceKit(p,a,v)
 const step=w/n,front=a===0,side=n===6,base=16.24,floor=3.33,cornice=base+floor*9
 for(let j=0;j<n;j++){
  const x=(j+.5)*step-w*.5,blank=side&&(j===0||j===5)
  if(!blank)for(let i=0;i<9;i++){
   const y=base+i*floor,s=step-.82
   face(m,x,y,.021,s,2.23,0x262a29)
   face(glass,x,y+.154,.047,s-.26,1.99,0x203046,0x446274)
   const lit=rng()>.34
   if(lit)face(pane,x,y+.173,.059,s-.48,1.63,0x715040,rng()<.65?0xc6a685:0x9e8268)
   face(m,x,y+1.636,.088,s-.21,.058,ink)
   for(const u of [-1,1])face(m,x+s*.217*u,y+.106,.099,.059,2.07,ink)
   face(m,x,y+2.23,.04,step,.047,0x9f9385)
   if(front||side){
    for(let u=0;u<=2;u++)face(m,x+(u-1)*.644,y+2.23,.052,.018,1.13,brass)
    if(i===0)box(m,x,32.985,.132,.242,33.54,.37,0x343943)
   }
  }
  if(front||side){
   face(warm,x,cornice+.95,.085,step-.12,2.19,0xffae22,0x873409)
   face(warm,x,cornice-1.4,.11,step-.12,2.06,0x141668,0x184fff)
  }
  for(const sign of j?[1]:[-1,1]){
   const f=x+sign*step*.5
   const edge=j===0&&sign===-1||j===n-1&&sign===1
   box(m,f,32.72,.195,.91,32.88,.47,ivory)
   if(front||side){
    for(let l=17.36;l<48.65;l+=1.11)face(m,f,l,.46,.92,.013,0x98887d)
    if(edge){
     face(light,f,16.37,.487,.146,32.84,0xffdc74)
     face(k.get('halo'),f,16.37,.57,1.47,32.84,0xffae31)
    }else if(j%2===0){
     box(m,f,33.84,.43,.54,34.44,.67,0x463833)
     for(const s of [-1,1])face(light,f+s*.206,16.61,.79,.114,34.5,0xffec89)
     face(k.get('halo'),f,16.61,.866,1.782,34.49,0xffac10)
    }else{
     for(let l=0;l<8;l++)face(light,f,base+floor*(l+.777),.482,.114,.156,[0xd32130,0x52bae1,0xf3ae38][(l+j)%3])
    }
   }
  }
 }
 box(m,0,cornice+.861,.38,w+.35,.3,.65,0x415171)
 face(light,0,cornice+.91,.767,w+.18,.117,0x266cff)
}

function portico(p){
 const {m,light,k,glass}=p
 m.box(0,3.176,13.462,9.91,6.39,1.044,ivory)
 glass.face(0,.157,14.009,7.114,4.144,0,0x416070)
 for(let x=-3;x<=3;x++){
  m.box(x,2.192,14.067,.087,4.184,.14,0x69655c)
  k.get('pane').face(x,.223,14.163,.938,3.45,0,0xc99064,0xfeda99)
  m.box(x-.461,2.191,14.277,.085,4.111,.117,ink)
  m.box(x,3.341,14.272,.99,.076,.129,brass)
 }
 for(let j=0;j<6;j++){
  const t=Math.PI*j/3,x=1.266*cos(t),z=14.764+1.266*sin(t)
  m.box(x,1.823,z,.076,3.52,.07,0xc39768)
  m.box(x*.76,1.22,z+.099,.052,.771,.05,0xfdd091)
 }
 m.box(0,3.54,14.767,6.691,.36,1.974,0x433a34)
 k.get('wash').face(0,.072,14.401,10.04,6.094,0,0x314977,undefined,0x6e8eaf)
 for(const s of [-1,1]){
  m.box(s*4.38,3.105,14.088,1.221,6.17,.488,0xd7d5cd)
  m.box(s*4.958,3.109,14.302,.074,6.177,.133,ink)
  light.box(s*3.788,3.094,14.302,.069,6.155,.159,0xdedbad)
  for(let j=0;j<5;j++)m.box(s*4.386,.515+j*1.16,14.342,1.22,.031,.053,0xa69f95)
  for(let j=0;j<6;j++){
   const a=j*PI/6
   m.box(s*2.181+sin(a)*1.193,1.911,14.731+cos(a)*1.193,.046,3.41,.082,0x614a2c,-a)
  }
  for(let j=0;j<7;j++)light.box(s*(j+.5)*.984,5.96,18.583,.114,.069,.114,0xfcffd9)
 }
 k.get('wash').flat(0,5.93,16.4,13.94,5.214,0,0x586076)
 for(let x=-6;x<7;x++)m.box(x,5.912,16,.079,.073,5.962,0x626b7a)
 for(let j=0;j<=4;j++)m.box(0,5.936,13+j*1.451,14.01,.069,.083,0x586674)
 m.box(0,6.225,15.983,14.33,.512,6.3,0x313c42)
 m.box(0,6.43,16.2,14.57,.135,6.01,0xa69270)
 light.box(0,6.149,19.156,14.36,.073,.127,0xffc558)
 for(const x of [-4.92,-3.54,-1.82,1.89,3.36])m.box(x,7.988,18.823,.12,2.994,.126,ink)
 for(const y of [6.92,8.99])m.box(0,y,18.82,9.96,.1,.071,ink)
 mark(p,'canopy',0,6.539,18.952,10.94,3.033)
 const pool=k.get('pool')
 pool.flat(0,.176,15.83,17,12,0,0xbc9b74)
 k.get('shadow').flat(0,.115,16,24,12,0,0x343233)
 for(const s of [-1,1])for(let j=0;j<4;j++)bollard(k,s*(4.68+j*1.819),.102,16.107)
}
function sphere(p,x,z){
 const {k,m,light}=p,metal=0xc59a3c
 for(let i=0;i<3;i++){
  const w=6.67-.99*i,y=.256+.211*i
  m.box(x,y,z,w,.242,2.94-.558*i,0x322d2c,0,0x494037)
  m.box(x,y+.124,z,w+.06,.06,3.12-.56*i,0x765d39)
 }
 const y=1.984,r=1.273
 for(let j=0;j<6;j++)arc(light,x,y,z,1.141,1.141,.028,0xffb918,0,TAU,19,PI*j/6)
 k.get('halo').face(x,.98,z+1.284,2.46,2.011,0,0x9a610a)
 for(let j=0;j<9;j++)arc(m,x,y,z,r,r,.039,metal,0,TAU,25,PI*j/9)
 for(let j=0;j<5;j++){
  const t=(j-2)*.47,f=cos(t),num=j===0||j===4?8:13
  for(let i=0;i<num;i++){
   const a=(i+.27*j)*TAU/num
   const point=b=>{
    const q=.225+.024*b,A=b+a*3.013,ang=a+q*sin(A)/(f*r),h=t+q*cos(A)/r
    return [x+r*cos(h)*sin(ang),y+r*sin(h),z+r*cos(h)*cos(ang)]
   }
   let q=point(-7.8)
   for(let l=1;l<=13;l++){
    const end=point(l*.6-7.8)
    m.tube(...q,...end,.047,0xdeb045,.044,4);q=end
   }
  }
 }
 for(let j=-3;j<=3;j++)light.box(x+j*.922,.225,z+1.507,.079,.098,.112,0xffc455)
 k.get('pool').flat(x,.136,z,9,7,0,0xffb128)
 k.get('shadow').flat(x,.127,z,13,6,0,0x12101a)
 for(let s of [-1,1]){
  const t=x+s*7.24
  m.box(t,.232,z,7.71,.287,3.29,0xbab5a7,0,0x69523c)
  for(let j=0;j<4;j++)bush(k,x+s*(4.56+j*1.8),.29,z,2.67,j===2?1.61:.955)
  p.tree(t+.26,.22+z,3.27,1)
 }
 p.wall(x,z,22.24,3.31,1.19)
}
export function express(p){
 const {m,light,k}=p,rng=random(3699)
 p.platform(-11.03,25.727,67.29,33.43,0xe6e2df,.08)
 p.platform(27.37,11.03,14.21,62.67,0xf0ece6,.079)
 for(const x of [-15.8,15.8,22.16])m.flat(x,.094,27.981,.168,28.75,0,0x928c83)
 m.box(0,8.02,0,39.43,16.28,26.63,stone)
 p.wall(0,0,40.3,27.49,49.61)
 m.box(0,32.295,0,38.51,32.672,23.99,0xd6c9b5)
 m.box(0,48.684,0,38.932,.31,24.391,0xc8bdaf)
 m.box(0,49.26,-1.483,25.72,1.14,13.031,0xb1aca5)
 for(const s of [-1,1])for(let j=-3;j<=3;j++){
  m.box(j*3.65,50.14,s*4.164-1.5,3.2,.89,2.444,0xc8cccc)
  m.pole(j*3.65,50.60,s*4.164-1.5,.93,.241,0x616363,.91,11)
 }
 for(let i=0;i<4;i++){
  const side=i%2
  grille(p,i*half,side?19.72:13.33,side?26.58:39.437,side?8:10,side,rng)
  suites(p,i*half,side?19.262:11.999,side?23.983:38.534,side?6:10,rng)
 }
 for(let j=-3;j<=3;j++)m.box(j*2.87,49.208,12.919,.112,3.499,.131,ink)
 for(const y of [48.43,49.811])m.box(0,y,12.987,20.1,.158,.143,ink)
 mark(p,'roof',0,47.372,13.107,20.63,3.796)
 m.box(19.935,40.55,9.175,.732,15.301,3.085,0x383735)
 mark(p,'vertical',20.329,33.719,9.17,2.04,14.319,-half)
 portico(p)
 sphere(p,0,26.59)
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const x=(14.44+j*1.411)*s
  m.box(x,.288,14.702,1.07,.54,1.11,0x483c32)
  bush(k,x,.44,14.69,1.48,1.31);light.box(x,.418,15.323,.11,.084,.07,0xffdd92)
 }
 const cars=[]
 for(let j=0;j<5;j++){
  const x=13.92+j*2.924
  m.flat(x-1.462,.107,34.662,.086,5.328,0,0xf0efec)
  if(j===0)continue
  cars.push([x,34.68,j%2===0?PI:0,j===2?5:0]);p.wall(x,34.68,1.91,4.68,1.58)
 }
 k.get('pool').flat(0,.12,21.041,44.9,28.3,0,0x657085)
 for(const x of [-17,0,17])k.get('pool').flat(x,.122,17,26,22,0,0xc67427)
 for(const x of [-14.67,-7.35,7.35,14.67]){
  k.get('wash').face(x,4.372,14.07,1.213,10.997,0,0xbb6e1d,undefined,0x362409)
 }
 for(let j=0;j<7;j++){
  const x=-22.51-2.91*j
  m.flat(x+1.442,.101,32.365,.093,5.43,0,0xece7db)
  if(j===3||j===6)continue
  const kind=j===0?5:0,a=j%3?0:PI
  cars.push([x,32.41,a,kind]);p.wall(x,32.41,1.89,4.64,1.63)
 }
 for(let j=0;j<5;j++){
  const z=10.879-j*6.72
  if(j%2===0){
   p.tree(24.694,z,6.32+rng()*.91)
   m.box(24.694,.26,z,2.24,.3,2.32,0x978974)
   bush(k,24.694,.32,z,2.35,1)
  }
  if(j===1)continue
  cars.push([31.527,z,0,0]);p.wall(31.527,z,1.85,4.67,1.52)
 }
 parkedLot(k,cars,86780)
}

