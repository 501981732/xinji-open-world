// Original exterior studies. Never used to infer clinical availability.
// The reference photograph looks south. Positive x is on the viewer's
// left at the old gate, and positive z points down the drive.
import {PI,cos,sin,abs,round,floor,random,min,max,clamp} from './math.js'
import {letters} from './lettering.js'
import {tint,white} from './mesh.js'
import {bush,tree,bench,bollard,lamp} from './flora.js'
import {parkedLot} from './fleet.js'
import {oldBlocks,newBlocks} from './medicalSites.js'
const half=PI/2,cream=0xe5dfd0,smoke=0xa4a4a2,alum=0xc5c7c7,ink=0x2d3c4b,teal=0x316479,metal=0xa8afb1
const rufous=0xad463b,brass=0xd1ac72,butter=0xffe5b3
const roof=0xadaaa0,grass=0x8aa262
function grade(p){
 return (x,z)=>p.g.height(...p.pt(x,z))-p.y
}
function paintDeck(p,mat,x,z,w,d,c,offset=.069,uv=.13){
 const ground=grade(p)
 const X=x+w/2,Z=z+d/2
 p.k.get(mat).draped([X-w,Z-d,X,Z-d,X,Z,X-w,Z],(u,v)=>ground(u,v)+offset,c,uv)
}
function bay(p,X,Z,a,d,y){
 const co=cos(a),si=sin(a)
 const pos=(x,z)=>[X+x*co-(d+z)*si,Z+x*si+(d+z)*co]
 const face=(batch,x,h,z,w,t,c,top=c)=>{
  const [u,v]=pos(x,z)
  batch.face(u,y+h,v,w,t,a,c,undefined,top)
 }
 const box=(batch,x,h,z,w,t,b,c,top=c)=>{
  const [u,v]=pos(x,z)
  batch.box(u,y+h,v,w,t,b,c,a,top)
 }
 const letter=(i,x,h,z,w,t,dep=.067)=>{
  const [u,v]=pos(x,z);letters(p,i,u,h+y,v,w,t,a,dep)
 }
 return {pos,face,box,letter}
}
function hospitalBlock(p,b,r,fresh=false){
 const [x,z,w,d,a,n,id]=b
 const {k,m,light,glass}=p,pane=k.get('pane'),s=k.get('metal')
 const ward=id==='ward',clinic=id==='clinic',upper=id==='upper',lower=id==='lobby',wing=id.startsWith('fin')||id==='outer'
 const zero=grade(p)(x,z),level=fresh?3.89:ward?3.348:clinic?3.575:3.314
 const bottom=(fresh?5.109:4.287)
 const H=bottom+(n-1)*level+.733
 const tintWall=ward?0xf2e9df:clinic?0xe2d8c2:fresh?0xe4e0d8:0xcfc5ae
 const sill=fresh?0xa9b5b1:ward?0xbd625a:0xb2aa9a
 p.wall(x,z,w,d,H+1.3,a)
 m.box(x,zero+(H-.82)*.5,z,w,H+.82,d,tint(tintWall,.715),a,tintWall)
 m.box(x,zero+H+.037,z,w+.61,.361,d+.61,0xd6d4cd,a,roof)
 m.box(x,zero+H-.321,z,w+.27,.233,d+.27,sill,a)
 if(n>1){
  const cw=min(w*.364,16.23),cd=min(d*.411,12.641)
  m.box(x,zero+H+1.318,z,cw,2.31,cd,0xbab6a7,a)
  m.box(x,zero+H+2.391,z,cw+.38,.25,cd+.38,0x8f9899,a)
  for(let i=-1;i<=1;i+=2){
   m.box(x-sin(a)*i*d/2,zero+H+.315,z+cos(a)*i*d/2,w+.42,.32,.342,0xc0b9ad,a)
   m.box(x+cos(a)*i*w/2,zero+H+.315,z+sin(a)*i*w/2,.342,.32,d+.45,0xb8b5b1,a)
  }
  const vents=min(10,floor(w/8))
  for(let i=0;i<vents;i++){
   const u=(i-(vents-1)*.5)*6.94,v=d*.354
   const X=x+u*cos(a)-v*sin(a),Z=z+u*sin(a)+v*cos(a)
   m.box(X,zero+H+.516,Z,2.866,.641,1.299,0xb7b5af,a)
   m.pole(X,zero+H+.844,Z,.44,.119,0x727879,.44,9)
  }
 }
 const pole=upper||ward
 for(let i=0;i<4;i++){
  const width=i%2?d:w,depth=i%2?w:d,A=a+i*half
  const {box,face,letter}=bay(p,x,z,A,depth/2,zero)
  const schoolFront=i===2&&!fresh
  const front=fresh?i===0:i===2
  const span=width-1.05,N=max(1,round(span/(fresh?3.973:clinic?4.92:3.764))),step=span/N
  const clear=front&&(lower||clinic||ward)
  // Dark spandrels and warm punched windows on the older street.
  face(m,0,-.4,.022,width,1.365,0x97928a)
  if(fresh||ward||clinic){
   const accents=ward?rufous:fresh?teal:0x81796d
   box(m,0,bottom+.017,.098,width+.42,.207,.494,accents)
   box(m,0,H+.06,.127,width+1.02,.528,.774,tintWall)
   for(const side of [-1,1])box(m,side*(width*.5-.466),H*.52,.103,.728,H*.962,.274,clinic?0xaaa69e:tintWall)
  }
  if(n>1)for(let f=1;f<n;f++){
   const y=bottom+(f-1)*level
   const wh=level*(fresh?.616:.493),v=y+level*.279
   if(upper||lower||wing){
    face(glass,0,v-.113,.059,span,wh+.213,0x294154,0x608094)
    face(m,0,y+.442,.055,span,.407,0x879aa2)
   }
   if(ward){
    box(m,0,y+.153,.112,width-.268,.147,.262,0xc2554e)
    box(m,0,y+.069,.103,width-.229,.073,.293,0xdbc5b5)
   }
   for(let j=0;j<N;j++){
    const u=(j-(N-1)*.5)*step
    if(!fresh&&(id==='rear'||id==='link')&&j%4===0)continue
    const long=ward&&(j%4===0||j%4===3)
    const wide=step*(fresh?.81:long?.893:clinic?.536:.597)
    const color=0x213849,lightRoom=r()<.296
    if(!fresh||upper&&i===0)face(m,u,v-.087,.091,wide+.193,wh+.175,fresh?0x78888f:0xf9f6e9)
    face(lightRoom?pane:glass,u,v,.126,wide,wh,lightRoom?0x815e43:color,lightRoom?0xb58c5e:0x638196)
    if(upper||lower||wing)face(m,u,v-.11,.154,.078,wh+.22,0xb1bbbc)
    if(!fresh&&(clinic||ward||schoolFront)){
     face(m,u,v,.152,.092,wh,cream)
     face(m,u,v+wh*.69,.153,wide,.078,cream)
     if(ward||clinic&&f===1)box(m,u,v-.076,.221,wide+.17,.087,.305,0xcca392)
    }
    if(fresh&&j%3===0&&f===1){
     const thick=upper?.49:.249
     box(m,u-step*.46,(y+H)*.5,.166,thick,H-y-.469,.361,tintWall)
    }
   }
   if(fresh&&f%3===2)box(m,0,y-.142,.161,width+.053,.335,.582,tintWall)
  }
  for(let j=0;j<N;j++){
   const u=(j-(N-1)*.5)*step
   if(clear&&abs(u)<width*(lower?.17:.261))continue
   face(glass,u,.857,.092,step*.695,2.696,0x284151,0x607d86)
   face(m,u,.857,.129,.081,2.696,alum)
   face(m,u,2.958,.132,step*.696,.071,alum)
  }
  if(clear){
   const doorW=lower?29.65:clinic?14.73:11.57
   for(let j=-4;j<=4;j++){
    const u=doorW*j/9
    box(s,u,2.284,.25,doorW/9-.034,4.09,.25,0x4c5c60)
    face(glass,u,.356,.404,doorW/9-.161,3.701,0x143138,0x36545c)
    face(m,u,2.838,.427,doorW/9-.091,.074,0x9ba7a8)
   }
   const canopy=lower?10.894:4.704,W=doorW+4.41,h=lower?5.438:4.404
   for(let side of [-1,1])box(s,side*(W*.5-.861),h*.5,canopy-.871,.411,h,.423,metal)
   box(m,0,h,canopy*.5,W,.522,canopy,lower?0x39515c:smoke)
   box(m,0,h+.038,canopy-.019,W+.05,.773,.342,lower?0x416a76:0x486169)
   box(light,0,h-.338,canopy-.114,W-.236,.052,.196,butter)
   if(clinic||lower)letter(83,0,h-.24,canopy+.201,2.821,.542)
   if(ward)letter(84,0,h-.259,canopy+.218,3.512,.563)
  }
  if(front&&(ward||clinic||upper||lower)){
   const u=ward?-.314:0,k=upper?33.34:lower?24.5:ward?21:18
   const tall=upper?4.957:lower?3.843:ward?4.008:3.025
   const h=H+(upper?.668:ward?.223:.358)
   if(ward){
    box(m,u,h+tall*.5,.168,k+1.436,tall+.338,.61,0xe2ddd6)
    for(let l of [-.185,tall+.116])box(m,u,h+l,.427,k+1.53,.197,.231,0xc85e51)
   }else{
    for(let j=-7;j<=7;j++)box(s,u+j*k/14,h+tall*.45,.03,.086,tall+.36,.093,smoke)
    for(let l of [.131,tall-.11])box(s,u,h+l,.107,k+.26,.086,.087,smoke)
   }
   letter(81,u,h,ward?.611:.239,k,tall,.148)
  }
  if(clinic&&front){
   const u=.392*width
   box(m,u,H*.5+.18,.23,3.12,H+1.122,2.04,smoke)
   box(m,u,H-.61,1.241,2.786,2.786,.231,rufous,0xd5a380)
   box(m,u,H-.617,1.395,.693,2.042,.121,white)
   box(m,u,H-.617,1.395,2.041,.693,.121,white)
  }
 }
}

// Swept, segmented metal-clad fins. The two arcs pass at different
// elevations and neither crosses the central car opening at street level.
function ribbon(p,path,steps=22){
 const {m,k}=p,s=k.get('metal')
 const segment=(v)=>{
  const [x,y,thick,z,depth]=path(v)
  return [[x,y,z-depth],[x,y-thick,z-depth],[x,y-thick,z+depth],[x,y,z+depth]]
 }
 let prev=segment(0)
 m.quad(...prev,smoke)
 for(let i=1;i<=steps;i++){
  const next=segment(i/steps)
  for(let j=0;j<4;j++){
   const f=(j+1)%4
   m.quad(prev[j],next[j],next[f],prev[f],[i%2?0xbcbebd:0xbcbdbb,0x949791,0xaaa7a4,0xc7c7c5][j])
   if(j===0||j===1)s.tube(...prev[j],...next[j],j?.048:.079,j?0x958d88:0x8f9196)
  }
  if(!(i%2))s.tube(...next[0],...next[1],.012,0x858889)
  prev=next
 }
 m.quad(...prev,metal)
}
function rails(p,x,z,length,a,y=0){
 const {m}=p,N=max(1,round(length*1.21))
 const {box}=bay(p,x,z,a,0,y)
 for(const h of [.167,.614])box(m,0,h,0,length,.049,.069,0xe4e5e5)
 for(let i=0;i<5*N;i++){
  const u=(i+.5)/(5*N)*length-length*.5
  box(m,u,.394,0,.021,.433,.025,i%5===0?0x3c649a:0xf4f4ed)
 }
 for(let i=0;i<=N;i+=2){
  const u=i/N*length-length*.5
  box(m,u,.368,0,.084,.63,.084,cream)
  box(m,u,.079,0,.221,.109,.334,0x302f2c)
 }
}
function firstGate(p){
 const {m,k,glass,light}=p,steel=k.get('metal'),mahogany=0x753e31
 const axis=PI
 // The western half carries the inscription and a short gabled roof.
 ribbon(p,t=>[-12.039+12.36*t,.976+6.032*(1-(1-t)**1.76),1.412-.891*t,.421-.278*t,.86-.49*t],30)
 m.pole(-5.982,.043,.411,.278,5.561,alum,.25,16)
 m.box(-8.172,.854,-.169,5.9,1.524,.587,mahogany,0,0x9b6550)
 m.box(-8.172,.128,-.172,6.03,.173,.679,0x57372b)
 letters(p,80,-8.07,.718,-.506,5.413,.773,axis,.048)
 m.box(-10.97,1.04,-.491,.292,.192,.03,0x174a77)
 p.wall(-8.62,.413,6.93,2.32,2.02)
 m.box(-8.362,1.296,2.527,5.33,2.59,3.861,0xf5e6d2)
 for(let i of [-1,1]){
  m.quad([-11.324,2.438,2.55+i*2.197],[-5.42,2.438,2.55+i*2.197],[-5.42,3.141,2.55],[-11.324,3.141,2.55],0xa85544)
  m.tri([-8.36+2.674*i,2.471,.347],[-8.36+2.674*i,2.471,4.747],[-8.36+2.674*i,3.134,2.55],cream)
 }
 glass.face(-8.312,1.287,.55,3.792,1.005,PI,0x2b5060)
 p.wall(-8.362,2.534,5.384,3.885,3.11)
 // A lower return curve springs from the eastern balustrade.
 ribbon(p,t=>[12.37-7.398*t,3.91-.263*sin(t*PI)+.168*t,.464+.054*t,0,.881])
 ribbon(p,t=>[4.972-5.398*t,4.078+1.499*(1-(1-t)**1.77),.518-.163*t,0,.881-.594*t],16)
 m.box(4.761,2.089,.136,.731,4.155,1.071,0xb8b6b2)
 m.box(4.755,2.247,-.425,.428,3.621,.046,0x764b40)
 m.box(4.751,2.792,-.517,.322,.629,.075,0x9c1b1c)
 p.wall(4.763,.123,.75,1.063,4.455)
 m.box(9.225,1.924,.204,2.172,3.699,1.883,0xc9c8bd)
 p.wall(9.225,.205,2.173,1.883,3.706)
 m.box(9.225,1.842,-.802,1.812,2.68,.203,0x593b35)
 for(let j=-1;j<=1;j++)m.box(9.225+j*.536,1.948,-.932,.148,2.006,.123,0x992e23)
 for(let j of [5.573,7.271,10.954])steel.pole(j,.15,0,.067,3.41,metal,.067,8)
 m.box(8.798,.173,.131,8.612,.211,2.362,0xa89d90)
 for(let x of [-7.24,7.12]){
  const z=2.022
  m.pole(x,.071,z,.073,2.591,smoke)
  m.box(x,2.674,z,.874,1.221,.099,0x255087)
  letters(p,82,x,2.477,z-.069,.663,.838,PI)
  m.box(x,2.315,z-.077,.822,.053,.044,white)
  letters(p,87,x,2.112,z-.061,.771,.179,PI)
 }
 for(let i=-1;i<2;i+=2){
  const x=i*13.132
  steel.pole(x,.054,1.627,.073,3.733,brass)
  for(let j=-2;j<=2;j++){
   const v=x+j*.351,h=4.872-.392*abs(j)
   steel.tube(x,3.08,1.627,v,h,1.627,.041,brass)
   light.ellipsoid(v,h,1.627,.21,.218,.21,0xffdf9a)
  }
 }
 const divider=-.613
 m.box(divider,.173,2.973,1.319,.307,6.281,0xb9b09c)
 m.box(divider,1.601,3.753,1.718,2.754,2.235,0xe5dccd)
 m.box(divider,2.994,3.753,2.064,.249,2.589,0x364e87)
 glass.face(divider,1.302,2.595,1.498,1.201,PI,0x325164)
 for(let s of [-1,1])glass.face(divider+s*.87,1.302,3.739,2.014,1.201,-half*s,0x1e383f)
 p.wall(divider,3.443,1.723,4.891,2.99)
 m.box(divider,1.241,2.305,1.456,.323,.249,0x213c65)
 letters(p,85,divider+.349,1.133,2.168,.625,.236,axis)
 letters(p,86,divider-.348,1.133,2.168,.629,.236,axis)
 // The visitor can pass on either side of the booth.
 for(let s of [-1,1]){
  const x=divider+s*.784
  m.box(x,.639,.711,.294,1.219,.325,0xe0a126)
  m.box(x,1.251,.711,.317,.194,.361,ink)
  steel.tube(x,1.263,.711,x+s*.259,3.534,.594,.048,0xf2ce68)
  for(let i=1;i<=4;i++)m.tube(x+s*.0563*i,1.263+i*.477,.711-i*.026,x+s*(.0563*i+.018),1.426+i*.477,.709-i*.026,.055,0xad381f)
 }
 rails(p,-1.048,-4.495,7.876,half)
 for(let i of [-1,1]){
  rails(p,8.612*i,-2.716,6.026,0)
  rails(p,12.37*i,-6,6.454,half)
 }
 for(let j=0;j<3;j++){
  const x=-1.66-.482*j
  m.pole(x,.048,-8.724,.056,.714,rufous)
  for(let v of [.48,.612])m.pole(x,v,-8.724,.058,.047,cream)
 }
 for(let x of [-7.394,-2.858,1.676,6.21])m.flat(x,.108,-9.136,4.06,.106,.037,0xffc54c)
 for(let i=-2;i<3;i++)for(let s of [-1,1])m.flat(4.317*i,.113,-7.632,4.69,.087,.751*s,0xeebe63)
}


function visitorCars(p,rows,r){
 const h=grade(p),list=[]
 const pad=p.m
 for(let [x,z,a,n,chance=.69] of rows){
  const co=cos(a),si=sin(a),step=2.666
  for(let i=0;i<=n;i++){
   const u=(i-n/2)*step
   pad.flat(x+u*co,h(x+u*co,z+u*si)+.124,z+u*si,.082,5.14,a,cream)
   if(i===n||r()>chance)continue
   const X=x+(u+step*.5)*co,Z=z+(u+step*.5)*si
   const kind=r()<.326?5:r()<.311?6:0
   list.push([X,Z,a+(r()<.41?PI:0),kind])
   p.wall(X,Z,1.894,4.47,1.68,a)
  }
 }
 parkedLot(p.k,list,7892,h)
}
function beds(p,x,z,w,d,n=6,size=8,level=0){
 const {m,k}=p,h=grade(p)
 paintDeck(p,'park',x,z,w,d,grass,.132)
 for(let s of [-1,1]){
  const X=x+w*.5*s,Z=z+d*.5*s
  for(let j=0,N=Math.ceil(w/5);j<N;j++){
   const u=x-w*.5+(j+.5)*w/N
   m.box(u,h(u,Z)+.135,Z,w/N,.187,.134,smoke)
  }
  for(let j=0,N=Math.ceil(d/5);j<N;j++){
   const v=z-d*.5+(j+.5)*d/N
   m.box(X,h(X,v)+.135,v,.147,.189,d/N,smoke)
  }
 }
 for(let j=0;j<n;j++){
  const u=(j+.5)/n-.5
  const X=x+(w>d?w*u:0),Z=z+(w>d?0:d*u)
  tree(k,X,h(X,Z)+.121,Z,size+sin(j*7.514),j%4===0?1:0,level)
  for(let i=-1;i<=1;i++)bush(k,X+(w>d?i*2.13:.641),h(X,Z)+.096,Z+(w>d?-.238:i*2.11),3,.77+.23*cos(4.7*j))
 }
}
export function shulu(p){
 const {m,k,glass}=p
 const r=random(18496),ground=grade(p)
 paintDeck(p,'paving',-9.21,-10.27,130.51,6.11,0xdfdad4,.066,.201)
 paintDeck(p,'road',.216,-10.917,14.58,8.07,0xdbd9d4,.103,.201)
 paintDeck(p,'paving',-9.92,54.034,151.54,126.311,0xdddbd8,.069,.146)
 paintDeck(p,'road',.122,27.176,10.65,73.27,0xddd7cb,.098,.137)
 paintDeck(p,'road',-11.46,34.93,123.26,8.166,0xdcdbd2,.092,.162)
 paintDeck(p,'road',2.216,64.131,9.21,62.36,0xdad7cf,.098,.149)
 for(let b of oldBlocks)hospitalBlock(p,b,r)
 firstGate(p)
 const h=ground(0,81)
 m.box(-6.14,h+6.721,81,38.52,2.552,3.41,0x759fbb)
 m.box(-6.14,h+8.113,81,39.872,.211,3.837,0x566e7a)
 glass.face(-6.07,h+5.836,79.26,30.331,1.738,PI,0x4884a4)
 letters(p,81,-1.849,h+6.201,79.135,11.058,1.561,PI)
 for(const side of [-1,1]){
  const offset=side===1?-.08:-2.029
  const x=side*27
  beds(p,x,offset,25,6.98,3,10.8,1)
  beds(p,x,offset-6.03,26,3.28,3,9.11,1)
  for(let j=0;j<2;j++){
   const u=x+6.632*(j-.5)
   bench(k,u,ground(u,offset+4.24)+.098,offset+4.24,0)
  }
  const u=6.347*side
  for(let i=0;i<2;i++){
   const v=9.46+i*17.79
   tree(k,u,ground(u,v)+.091,v,6.51+i,1,1)
  }
  for(let j=0;j<2;j++){
   let v=13.81+j*16
   lamp(k,side*5.89,ground(side*5.89,v)+.041,v,half*side,6.02)
  }
 }
 // Dense roadside shade framing the two arches. Keep the view on the
 // west inscription open and leave a continuous gate driveway.
 for(let s of [-1,1]){
  for(let [X,Z,H] of [[15.35,-8.64,12.8],[14.29,2.73,11.44],[21.5,2.4,10.71],[26.48,7.1,10.73]]){
   tree(k,s*X,ground(s*X,Z)+.064,Z,H+.63*s,0,1)
  }
  let X=14.9*s
  for(let i=-1;i<=1;i++)bush(k,X+s*(2.85+i*2),ground(X,-9.12)+.08,-9.12,3.41,1.02)
  const A=s*10.88
  tree(k,A,ground(A,31.7)+.071,31.7,10.34,0,1)
 }
 for(let x of [-69,-45,49])beds(p,x+.81,17.127,3.3,23,3,7.7)
 for(let side of [-1,1]){
  const z=side<0?-7.66:-4.67
  for(let j=0;j<3;j++){
   const u=(47.51+j*6.74)*side
   tree(k,u,ground(u,z),z,9.388+r()*2.33,0,1)
  }
 }
 for(let x of [-11.8,12.43])for(let j=0;j<4;j++){
  const z=39.19+j*2.145
  bollard(k,x,ground(x,z)+.102,z,.11)
 }
 visitorCars(p,[[-8.479,18.27,half,8,.797],[9.013,17.89,half,9,.861],[-28.75,12.003,0,10],[29.273,23.402,PI,11],[-26.07,26.955,PI,11],[-55.518,25.067,PI,7]],r)
}
function newEntry(p){
 const {k,m,light,glass}=p,ground=grade(p)
 const z=207.927,h=ground(-2.123,z)
 for(const s of [-1,1]){
  const x=s*16.511-2.123
  m.box(x,h+2.002,z,8.18,3.94,4.357,0xa5a097)
  glass.face(x,h+.75,z+2.208,7.512,2.565,0,0x437085)
  for(let i=-2;i<3;i++)m.box(x+i*1.727,h+2.366,z+2.31,.101,2.69,.123,alum)
  m.box(x,h+4.104,z,9.27,.422,4.824,cream)
  p.wall(x,z,8.26,4.37,4.51)
  for(let j=0;j<2;j++){
   let u=x+s*(5.8+1.72*j)
   m.box(u,h+3.401,z,1.094,6.58,3.632,0x919893)
   p.wall(u,z,1.062,3.614,6.69)
  }
  for(let j=0;j<4;j++){
   let u=s*8.51-2.123,v=z+1.652-j*1.303
   bollard(k,u,h+.124,v,.173)
  }
 }
 m.box(-2.124,h+7.1,z,55.328,1.462,5.762,0x465a62)
 m.box(-2.124,h+7.965,z,57.328,.338,6.762,cream)
 m.box(-2.124,h+6.403,z+2.672,55.411,.157,.56,alum)
 light.box(-2.124,h+6.496,z+2.927,53.145,.069,.103,butter)
 letters(p,80,-2.124,h+6.514,z+3.007,13.784,1.248,0,.055)
 paintDeck(p,'road',-2.548,225.1,26.481,16.625,0xe1dddd,.113)
 for(const s of [-1,1]){
  const X=s*12.296-2.53
  for(const l of [0,4,8])bollard(k,X,ground(X,222.992+l)+.093,222.992+l,.113)
 }
}
export function eastCampus(p){
 const {m,k}=p,ground=grade(p),rng=random(317456)
 paintDeck(p,'paving',15,4.3,261,426.2,0xcecbc1)
 paintDeck(p,'park',5.2,-129.39,233.5,163.59,0x98a069,.074)
 paintDeck(p,'park',-91.34,68.02,25.21,206.91,0x83a66b,.094)
 for(let b of newBlocks)hospitalBlock(p,b,rng,true)
 // Long north-south shadows in the late autumn indicate a high northern
 // wing. Approximate roof runs enclose four short internal courtyards.
 for(let x of [-75.5,74.52]){
  paintDeck(p,'road',x,42.943,9.612,294.567,0xdddcd8,.094)
  const v=x<0?-87.433:106.977
  beds(p,v,68.97,6.233,209.756,15,7)
  for(let j=0;j<9;j++){
   const z=-34.617+j*25.725
   lamp(k,x+5.418,ground(x+5.418,z),z,half,7.41)
  }
 }
 for(let z of [-76.55,-11.676,188.172])paintDeck(p,'road',12.364,z,207.552,8.344,0xdbdad1,.094)
 paintDeck(p,'road',-2.074,210.7,27.772,42.666,0xddd8d0,.098)
 for(let s of [-1,1]){
  beds(p,s*45.19-2.07,199.34,53.473,8.14,6,6.67,1)
  beds(p,s*56.121-2.07,214.42,41.778,7.28,6,7.56)
  beds(p,s*87.422-2.07,189.09,14.278,24.64,3,8.23)
  for(let x of [27,51]){
   const u=x*s-2.072,z=194.1
   bench(k,u,ground(u,z)+.074,z,PI)
  }
  for(let x of [32,70]){
   const u=x*s-2.072,z=206.326
   lamp(k,u,ground(u,z),z,half*s,6.023)
  }
 }
 for(let j=0;j<4;j++)beds(p,-88.919+j*60.348,-159.37,54.213,7.62,5,8)
 visitorCars(p,[[-65.5,35.67,half,29,.791],[65.26,67.71,half,58],[82.99,83.12,half,53],[-64.418,126.19,half,33,.53],[-41.531,178.613,0,13],[41.61,178.964,PI,12]],rng)
 newEntry(p)
}
