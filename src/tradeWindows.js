import {canvas,tex,faceUV} from './mesh.js'
import {random,choice,round} from './math.js'

// Two depths separated by physical mullions outside the glass. A repeated
// 2:1 interior cell includes a counter, rolls of cloth and colour samples.
// The shader reprojects the shelves a short distance behind the windows.
const dyes=[
 ['#956247','#452c24','#322e2e','#573024','#b1824f','#c1a481','#48201a'],
 ['#78675c','#8f7775','#ab9694','#39343c','#392425','#52535b','#dac8b0'],
 ['#b69c7f','#645042','#c1aaa3','#f3e4c6','#72645a','#99988a','#503e33'],
 ['#863741','#7d4b35','#ceb797','#495c64','#9b757f','#4c4643','#47656e']
]
const interiors=Array.from({length:16},(_,i)=>faceUV(i%4,i>>2,4,4,.0017))
export const shopUV=(type,r)=>interiors[(type+round(3*r())*4)%16]
function displayMap(){
 const r=random(874503)
 return tex(canvas(1536,768,c=>{
  const rect=(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h)}
  const gradient=(x,y,u,v,...cols)=>{
   const g=c.createLinearGradient(x,y,u,v)
   cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
   return g
  }
  const glow=(x,y,m,color)=>{
   const g=c.createRadialGradient(x,y,1,x,y,m)
   g.addColorStop(0,color);g.addColorStop(1,'#ffdeb200')
   rect(x-m,y-m,m*2,m*2,g)
  }
  for(let i=0;i<16;i++){
   c.save();c.translate(i%4*384,(i>>2)*192)
   c.beginPath();c.rect(0,0,384,192);c.clip()
   const ink=dyes[i%4]
   const shelf=choice(['#3a2d21','#151a1d','#392d27','#202126'],r)
   const ledge=choice(['#726459','#746450','#b48b61','#635c5b'],r)
   rect(0,0,384,192,gradient(0,0,0,192,'#6b5e54','#40352f','#1d1611','#9f8a7a'))
   rect(25,24,334,114,shelf)
   for(let j=0;j<4;j++){
    const x=26+j*84,display=j===0||j===3||r()>.66
    rect(x-2,22,4,118,ledge)
    if(!display){
     rect(x,24,80,111,gradient(x,24,x+32,142,'#7c7164','#514236','#241e19'))
     for(let k=0;k<3;k++){
      rect(x+3+k*26,48,20,31,'#d1ba90')
      rect(x+5+k*26,50,16,27,choice(ink,r))
     }
     if(j===1)rect(x+19,91,44,32,'#111819')
     continue
    }
    for(let h=0;h<4;h++){
     const y=28+h*27
     for(let k=0;k<9;k++){
      const u=x+1+k*9.1
      const H=15+8*r(),v=y+24-H
      rect(u,v,8.4,H,choice(ink,r));rect(u,v,8.4,H,gradient(u,v,u+9,v,'#06010073','#eddfa340','#00000055'))
      rect(u+.7,v,6.5,1.31,'#d8b78880')
      if((h+j)%3===0)rect(u+.6,v+6,6.4,3.68,'#d5ceba')
     }
     rect(x,y+24,84,2.8,ledge)
     if(!(j%2))rect(x,y+26.8,84,.74,'#fbd28c')
    }
   }
   const offset=r()>.5?90:174
   rect(offset,116,112,38,gradient(offset,118,offset,151,'#a3836a','#382f29'))
   for(let j=0;j<6;j++)rect(offset+3+18*j,121,16.6,27,shelf)
   rect(offset-4,114,118,4,'#c6a585')
   rect(offset+22,98,23,16,'#161819')
   for(let j=0;j<2;j++)for(let k=0;k<12;k++){
    let u=(j?302:12)+k*5.38,y=95+32*r()
    rect(u,y,5.2,163-y,choice(ink,r));rect(u,y,5.2,163-y,gradient(u,y,u+5.3,y,'#48321630','#f8d8a645','#19141185'))
    rect(u,y,5,.94,'#d8c2af')
   }
   for(let j=0;j<7;j++){
    const u=20+58*j
    if(i%3===1&&j%3===0)continue
    glow(u,18,58,i%2?'#ffeab177':'#fff4d6a7');rect(u-6,15,12,2,'#fff9db')
   }
   rect(0,0,384,192,gradient(0,0,0,192,'#05060654','#00000009','#10181618','#08070664'))
   rect(0,0,24,192,gradient(0,0,24,0,'#251914','#1b171400'))
   rect(360,0,24,192,gradient(360,0,384,0,'#18141100','#251914'))
   c.restore()
  }
 }))
}
export function textileWindows(paint,U,diffuse){
 return paint(diffuse({map:displayMap()}),'textile',U,{
  map:`
   vec2 inner=fract(vMapUv*4.);
   vec2 tile=floor(vMapUv*4.);
   vec3 V=normalize(cameraPosition-xjWorld);
   vec3 N=inverseTransformDirection(normalize(vNormal),viewMatrix);
   vec3 T=normalize(vec3(N.z,0.,-N.x));
   vec2 eye=vec2(dot(T,V),V.y);
   float axis=abs(dot(V,N));
   vec2 point=inner-vec2(.247,.451)*eye/max(.34,axis);
   vec2 look=clamp((point-.5)*vec2(.666,.683)+.5,.012,.988);
   vec3 inside=textureGrad(map,(tile+look)*.25,dFdx(vMapUv)*.73,dFdy(vMapUv)*.73).rgb;
   float edge=smoothstep(0.,.058,min(min(inner.x,inner.y),min(1.-inner.x,1.-inner.y)));
   diffuseColor.rgb*=vec3(.093,.139,.162);
  `,
  light:`
   float glare=.104+.91*pow(1.-axis,3.);
   float haze=mix(1.,.487,xjNight);
   vec3 sky=xjSky*glare*haze*(.911+.322*V.y);
   vec3 contents=inside*((1.3+xjNight*1.57)*(.714+vColor.g*.46));
   outgoingLight=mix(outgoingLight*.77,(contents*(1.-glare*.75)+sky),edge);
  `
 })
}
