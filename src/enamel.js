import {PI,TAU,sin,cos,random} from './math.js'
import {canvas,tex} from './mesh.js'

// Original repeating patterns. The valance is assembled from the same blue,
// malachite and gilt colours as the wooden brackets beneath it.
export function glazedTiles(){
 return tex(canvas(512,512,c=>{
  const rng=random(3719)
  for(let j=-1;j<8;j++){
   const y=j*64
   for(let i=0;i<8;i++){
    const x=i*64
    const g=c.createLinearGradient(x,0,x+64,0)
    for(const [q,h] of [[0,'#984c28'],[.09,'#663924'],[.17,'#b15428'],[.47,'#dd7c31'],[.68,'#ef983e'],[.82,'#db8731'],[.86,'#99431a'],[.94,'#f09c42'],[1,'#ffcf71']])g.addColorStop(q,h)
    c.fillStyle=g;c.fillRect(x,y,64,64)
    c.fillStyle='rgba(77,32,11,'+(.14*rng())+')';c.fillRect(x,y,64,64)
    c.beginPath();c.moveTo(x,y+61);c.quadraticCurveTo(x+32,y+68,x+64,y+61)
    c.strokeStyle='#ffbd73';c.lineWidth=1.77;c.stroke()
    c.strokeStyle='#873d24';c.translate(0,1.86);c.lineWidth=3.13;c.stroke();c.translate(0,-1.86)
    for(let j=0;j<30;j++){
     c.fillStyle=rng()<.7?'#5e372833':'#ffdcaa26'
     c.fillRect(x+rng()*64,y+rng()*64,1+rng()*4,1+rng()*7)
    }
   }
  }
 }),true)
}
export function beams(){
 return tex(canvas(1024,256,(c,w,h)=>{
  const line=(color,l)=>{c.strokeStyle=color;c.lineWidth=l;c.stroke()}
  const wash=c.createLinearGradient(0,0,0,h)
  wash.addColorStop(0,'#102641');wash.addColorStop(.36,'#25556e');wash.addColorStop(.67,'#124467');wash.addColorStop(1,'#102539')
  c.fillStyle=wash;c.fillRect(0,0,w,h)
  for(const j of [0,1]){
   c.save()
   if(j){c.translate(w,h);c.rotate(PI)}
   for(const [u,d,col] of [[3,5,'#8b4b37'],[11,5,'#ffe19b'],[17,17,'#24746e'],[35,4,'#bdac74'],[44,2,'#61a698']]){
    c.fillStyle=col;c.fillRect(0,u,w,d)
   }
   for(let j=0;j<32;j++){
    const x=j*32
    c.beginPath()
    for(const [a,b] of [[0,30],[0,20],[12,20],[12,27],[7,27],[7,23],[19,23],[19,31],[30,31],[30,20]])c.lineTo(x+a,b)
    line('#dfd29b',2)
   }
   c.restore()
  }
  const rosette=(x,y,r)=>{
   c.save();c.translate(x,y)
   c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#164154';c.fill();line('#edc983',3)
   for(let i=0;i<12;i++){
    c.beginPath();c.moveTo(0,-r*.095);c.bezierCurveTo(-r*.36,-r*.43,-r*.09,-r*.76,0,-r*.91)
    c.bezierCurveTo(r*.26,-r*.62,r*.24,-r*.35,0,-r*.095)
    c.fillStyle=i%2?'#50a6a5':'#208470';c.fill();line('#f1d59a',1.52)
    c.rotate(PI/6)
   }
   c.beginPath();c.arc(0,0,r*.193,0,TAU);c.fillStyle='#dda351';c.fill()
   c.restore()
  }
  for(let s of [-1,1]){
   c.save();c.translate(512,128);c.scale(s,1)
   for(const t of [-1,1]){
    c.save();c.scale(1,t)
    c.beginPath();c.moveTo(42,71);c.lineTo(166,71);c.lineTo(272,35);c.lineTo(371,35);c.lineTo(418,70);c.lineTo(506,70)
    line('#1c987d',11);line('#f6d18c',2.7)
    for(let j=0;j<4;j++){
     c.beginPath();c.arc(95+j*73,17,24,0,PI*1.78);line('#2b8b87',9);line('#f0d0a1',2.5)
    }
    c.restore()
   }
   c.restore()
   rosette(512+s*447,128,55)
   rosette(512+s*228,128,33)
  }
  rosette(512,128,77)
 }),true)
}
