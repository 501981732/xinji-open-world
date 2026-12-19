import {roomView} from './occlusion.js'
import * as T from 'three'
import {PI,TAU,abs,sin,cos,min,max,hypot,mix,clamp,mod,ease,random} from './math.js'
import {Kit,tint,lineShape} from './mesh.js'
import {RETAIL,atLevel,stairs,decks,inRetail} from './concourse.js'
import {retailTag} from './retailArt.js'
import {showrooms,shoppers} from './showrooms.js'

const cream=0xe6dbca,stone=0xd1c8b6,ash=0x9a8879,oak=0x956e55,brass=0xbc9b6c,black=0x242628,steel=0xb5ae9e,pane=0x81b6b6
const half=PI*.5,ledge=RETAIL.rail,H=RETAIL.rise
function buildDoors(k){
 const a=k.get('metal'),w=k.get('railing')
 const leaves=[]
 for(const side of [-1,1]){
  const leaf=new Kit(k.mats)
  const m=leaf.get('metal'),g=leaf.get('railing')
  const width=2.94
  for(const u of [-1,1])m.box(u*width*.5,2.028,0,.091,3.66,.102,steel)
  for(const y of [.309,3.773])m.box(0,y,0,width,.138,.108,steel)
  m.box(0,1.21,0,width,.093,.062,0xb88545)
  m.box(0,1.157,0,width,.023,.069,0x9d402e)
  m.box(0,1.235,0,width,.028,.067,0xffecb3)
  m.box(0,2.33,0,.037,3.071,.065,0xa2a19a)
  g.face(0,.279,0,width,3.48,0,0x769eac)
  const mesh=leaf.make()
  mesh.position.set(side*1.482,0,-.995)
  leaves.push(mesh)
 }
 a.box(0,3.974,-.88,6.423,.306,.551,0x464e4d)
 a.box(0,3.826,-.605,.22,.09,.123,0x232b31)
 a.box(0,4.081,-.57,6.421,.065,.082,brass)
 for(const side of [-1,1])a.box(side*3.056,2.111,-1.024,.212,3.99,.387,steel)
 w.face(0,3.834,-1.06,5.861,.131,0,0x6899a5)
 return root=>{
  root.add(...leaves)
  return (t,hr,p)=>{
   const d=hypot(p.x-1591.96,p.z+2126)
   const op=p.mode==='walk'?1-ease(2.33,6.55,d):0
   for(let i=0;i<2;i++)leaves[i].position.x=(i?1:-1)*(1.482+op*2.941)
  }
 }
}
export function rail(k,x1,z1,x2,z2,y,rise=0,belt=false){
 const steelwork=k.get('metal'),glass=k.get('railing'),b=k.get('counter')
 const len=hypot(x1-x2,z1-z2),n=Math.ceil(len/1.65)
 const q=(i,h)=>[mix(x1,x2,i),y+i*rise+h,mix(z1,z2,i)]
 const r=belt?.056:.033
 const top=belt?black:steel
 steelwork.tube(...q(0,1.108),...q(1,1.108),r,top,r,10,true)
 steelwork.tube(...q(0,.113),...q(1,.113),belt?.063:.034,ash,belt?.063:.034,7)
 for(let j=0;j<=n;j++){
  const t=j/n
  if(!belt||j===0||j===n)b.pole(...q(t,0),.024,1.121,steel,.022,6)
  if(j===n)break
  const a=t+.005/n,c=(j+.995)/n
  glass.quad(q(a,.14),q(c,.14),q(c,1.087),q(a,1.087),pane)
  b.tube(...q(a,1.071),...q(c,1.071),.009,0x79a7a7)
 }
}
function stretch(k,x,z,x2,z2,y,base,flights){
 // Leave a landing opposite each moving belt and the main stair.
 let u=x
 for(const r of flights){
  if(r.x-r.w>u)rail(k,u,z,r.x-r.w,z2,y)
  u=r.x+r.w
 }
 if(u<x2)rail(k,u,z,x2,z2,y)
}
export function staircases(k,stairsSpec=stairs,at=atLevel,H=RETAIL.rise,runs=3,rate=.937,material='counter'){
 const moving=stairsSpec.filter(r=>r.ride)
 const b=k.get('limestone'),m=k.get('metal'),d=k.get(material),l=k.get('light')
 for(let i=0;i<runs;i++){
  const h=at(i)
  for(const r of stairsSpec){
   const {x,a,b:end,w,steps,ride}=r
   const length=end-a,depth=length/steps,rise=H/steps,t=(v,y)=>[x+w*v,y,-a]
   // Stair stringers and sloping soffit.
   const bottom=ride?0x91989c:0xd8d0c1
   d.quad(t(-1,h-.35),t(1,h-.35),[x+w,h+H-.35,-end],[x-w,h+H-.35,-end],bottom)
   for(const side of [-1,1]){
    const u=x+side*w
    m.tube(u,h-.291,-a,u,h+H-.291,-end,.093,steel,.093,6)
    d.quad([u,h-.351,-a],[u,h+H-.351,-end],[u,h+H+.143,-end],[u,h+.143,-a],bottom)
    const drift=ride?.033:.027
    rail(k,u,-a,u,-end,h,H,!!ride)
    m.tube(u,h+.207,-a,u,h+H+.207,-end,drift,steel,drift,8)
    for(const [z,y] of [[-a,h],[-end,h+H]]){
     d.pole(u,y+.008,z,.085,1.132,ride?0x444445:brass,.055,10)
     if(ride){
      const entry=(z===-a)===(ride>0)
      l.box(u,y+.794,z,.049,.143,.155,entry?0x34f184:0xfa5334)
     }
    }
   }
   if(!ride){
    for(let j=0;j<steps;j++){
     const y=h+(j+1)*rise,z=-a-depth*(j+.5)
     b.box(0,y-rise*.5,z,w*2,rise,depth+.006,ash,0,j===0||j===steps-1?0xe2c688:0xe4d7c5)
     d.box(0,y+.004,z+depth*.391,w*2,.009,.034,0x705849)
    }
    for(const u of [-.038,.038]){
     m.tube(u,h+.921,-a,u,h+H+.921,-end,.033,brass,.033,8)
     for(let j=0;j<=7;j++)m.pole(u,h+H*j/7,-a-length*j/7,.022,.928,brass)
    }
   }else for(const [z,y] of [[-a+.242,h],[-end-.242,h+H]]){
    d.box(x,y+.021,z,w*2,.036,.493,steel)
    for(let j=0;j<16;j++)d.box(x-w+.079+j*w/8,y+.041,z,.01,.018,.478,0x616664)
    d.box(x,y+.047,z+.179,w*2,.027,.071,0xe9c344)
   }
  }
 }
 // A single instanced tread mesh for every moving belt and floor.
 const stepKit=new Kit(k.mats),m0=stepKit.get('counter')
 const r=moving[0],step=(r.b-r.a)/r.steps,dh=H/r.steps
 m0.box(0,-dh*.58,0,r.w*1.987,dh*1.14,step+.007,0x343538,0,0x646869)
 m0.box(0,.004,step*.378,r.w*1.97,.013,.034,0xeac439)
 for(let j=0;j<24;j++)m0.box(-r.w+.046+j*2*r.w/24,.003,0,.011,.008,step*.963,0x333639)
 const shape=stepKit.get('counter').build(),mover=new T.InstancedMesh(shape,k.mats[material],runs*moving.length*r.steps)
 mover.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mover.userData.ownsInstanceGeometry=true;mover.frustumCulled=false
 const M=new T.Matrix4()
 return root=>{
  root.add(mover)
  return time=>{
   let index=0
   for(let i=0;i<runs;i++)for(const f of moving){
    const shift=mod(time*rate/step*f.ride,1)
    for(let j=0;j<f.steps;j++){
     const t=j+shift
     mover.setMatrixAt(index++,M.makeTranslation(f.x,at(i)+dh*(t+.19),-f.a-step*t))
    }
   }
   mover.instanceMatrix.needsUpdate=true
  }
 }
}
function deck(k,level){
 const b=k.get('limestone'),d=k.get('counter'),f=k.get('terrazzo'),l=k.get('light')
 const y=atLevel(level)
 const slab=(x,a,z,w)=>{
  const len=z-a,mid=-(a+z)*.5
  b.box(x,y-.292,mid,w,.568,len,cream)
  f.flat(x,y,mid,w,len,0,0xe0d9cc,[0,0,w*.057,len*.057])
  if(level===0)return
  for(let i=0;i<Math.floor(w/2.17);i++)for(let j=0;j<Math.floor(len/2.39);j++){
   const u=x+w*((i+.5)/Math.floor(w/2.17)-.5),v=-a-len*(j+.5)/Math.floor(len/2.39)
   d.pole(u,y-.601,v,.089,.031,0x95816c,.121,8)
   l.box(u,y-.613,v,.115,.018,.115,0xffedc2)
  }
 }
 if(level===0){
  slab(0,.867,59.3,36.3)
  return
 }
 for(const [a,z] of decks){
  slab(0,a,z,ledge*2)
  for(const depth of [a,z]){
   const front=depth===a
   const sg=front?1:-1
   const flights=stairs.filter(r=>front?level>=1&&abs(r.b-depth)<.01:level<3&&abs(r.a-depth)<.01)
   if(depth>1.08&&depth<55){
    stretch(k,-ledge,-depth,ledge,-depth,y,front,flights)
    d.box(0,y-.485,-depth+sg*.039,ledge*2,.032,.069,ash)
    d.box(0,y-.085,-depth+sg*.028,ledge*2,.04,.061,cream)
    for(const gap of [1.618,6.728])for(const side of [-1,1]){
     if(flights.some(r=>abs(r.x-gap*side)<r.w+.267))continue
     l.box(gap*side,y-.587,-depth-sg*.162,1.259,.016,.059,0xffebb8)
    }
   }
  }
 }
 for(const sign of [-1,1]){
  slab(sign*(ledge+18.19)*.5,1.039,59.3,18.19-ledge)
  for(let i=0;i<decks.length-1;i++){
   const a=decks[i][1],z=decks[i+1][0],u=sign*ledge
   rail(k,u,-a,u,-z,y)
   d.box(u,y-.183,-.5*(a+z),.091,.07,z-a,stone)
  }
 }
 // Twinned lettering plates on the bridge and both ends of the gallery.
 const plaque=(x,z,i,w,a=0)=>{
  d.box(x,y-.356,z,w,.541,.081,i===18?0x842d29:0x373634,a)
  retailTag(k,i,x-.046*sin(a),y-.584,z+.048*cos(a),w-.06,.47,a)
 }
 plaque(0,-12.11,level===1?18:24+level,level===1?5.414:3.9)
 plaque(0,-25.823,24+level,3.939)
 plaque(0,-32.607,17,3.481,PI)
 plaque(0,-5.209,17,3.578,PI)
}

function envelope(k){
 const b=k.get('limestone'),d=k.get('counter'),l=k.get('light'),m=k.get('metal')
 const ceiling=18.337
 for(const side of [-1,1]){
  const x=side*13.36
  b.box(x,ceiling,-30.15,11.033,.48,59,cream)
  b.box(side*17.62,9.175,-30,.4,18.62,59.2,stone)
  b.box(side*10.34,2.49,-2.391,14.47,5,.34,cream)
  for(const z of [-2.662,-58.917]){
   for(let j=-1;j<=1;j++)d.box(x+j*2.167,14.279,z,.04,12.331,.072,ash)
  }
  for(const u of [9.728,12.838])for(let j=0;j<21;j++)l.box(side*u,18.076,-2.43-j*2.714,.143,.04,.143,0xffeecd)
 }
 b.box(0,11.98,-2.389,37.4,15.55,.341,cream)
 b.box(0,9.22,-59.45,34.72,18.75,.59,cream)
 b.box(0,ceiling,-3.778,16.1,.482,5.4,stone)
 b.box(0,ceiling,-57.69,16.1,.482,4.6,stone)
 for(const side of [-1,1])for(const sign of [-1,1]){
  const x=sign*7.132,d0=side===-1?-58.99:-2.652,y=atLevel(0)
  for(let level=0;level<4;level++){
   const h=atLevel(level)
   d.box(x,h+1.47,d0,3.583,2.936,.154,0x665346)
   d.box(x,h+1.372,d0-side*.12,3.039,2.693,.166,0x9a8774)
   d.box(x,h+1.361,d0-side*.21,.058,2.719,.034,0x674f41)
   for(const j of [-1,1])m.box(x+j*.112,h+1.2,d0-side*.253,.031,.62,.041,brass)
   const a=side===-1?0:PI,z=d0-side*.109
   d.box(x,h+3.268,z,1.351,.393,.082,0x276a4e)
   retailTag(k,28,x,h+3.092,z-side*.047,1.344,.35,a)
  }
 }
 // The lit clerestory is under the existing solar roof. The transverse
 // beams and narrow glazed bars describe the vault in the reference photo.
 const sky=k.get('courtSky'),top=x=>18.61+.946*(1-(x/8)**2)
 for(let i=0;i<14;i++){
  const x=-8+i*16/14,u=x+16/14
  sky.quad([x,top(x),-6.3],[x,top(x),-55.53],[u,top(u),-55.53],[u,top(u),-6.3],i%3?0xe3f4fc:0xd6eaf2)
  d.box(x,top(x)-.08,-30.88,.058,.17,49.29,0x656d6c)
 }
 for(let j=0;j<32;j++){
  const z=-6.37-j*1.581
  const h=j%5===0?.113:.039
  for(let i=0;i<14;i++){
   const u=-8+i*16/14,x=u+16/14
   d.tube(u,top(u)-.133,z,x,top(x)-.133,z,h,0x475059,h,5)
  }
  if(j%5===0)d.box(0,18.088,z,16.48,.268,.316,0xb1a697)
 }
 for(const side of [-1,1]){
  d.box(7.972*side,18.14,-30.6,.425,.813,50.9,cream)
  l.box(7.941*side,17.721,-30.64,.166,.04,50.84,0xffdb9d)
 }
 for(const u of [-8.585,8.585])for(const z of [-1.961,-13.564,-27.531,-43.401,-56.823]){
  b.box(u,9.142,z,.78,18.383,.71,0xd6bfaf)
  for(let i=0;i<4;i++){
   d.box(u,atLevel(i)+.128,z,.83,.269,.757,ash)
   d.box(u,atLevel(i)+3.901,z,.857,.148,.816,brass)
   d.box(u,atLevel(i)+3.996,z,.931,.119,.866,stone)
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const h=atLevel(j),x=s*4.063
   d.box(x,h+2.672,-2.827,2.131,.608,.147,0x673d2c)
   retailTag(k,24+j,x,h+2.405,-2.914,2.061,.526,PI)
  }
 }
 d.box(0,3.639,-2.484,5.62,.54,.21,0x263e39)
 retailTag(k,17,0,3.38,-2.602,3.68,.52,PI)
 const H0=RETAIL.base
 for(const z of [2.1,2.6,3.1])m.box(0,H0+.013,-z,5.82,.024,.043,brass)
}
function posted(k){
 const d=k.get('counter'),m=k.get('metal'),base=RETAIL.base
 for(const x of [-6.867,6.867]){
  for(const z of [-5.1,-30.004,-51.4]){
   const body=x<0?0x493d36:0x444246
   for(const u of [-1.26,1.26]){
    m.box(x,base+.294,z+u,.76,.54,.109,steel)
    m.box(x,base+.039,z+u,.829,.079,.21,0x595752)
   }
   d.box(x,base+.331,z,.703,.149,2.628,black)
   for(let j=-1;j<=1;j++){
    d.box(x,base+.431,z+j*.838,.682,.099,.781,body)
    d.box(x+Math.sign(x)*.302,base+.676,z+j*.838,.153,.498,.789,body)
    m.box(x,base+.551,z+j*.838+.407,.734,.065,.042,steel)
   }
  }
 }
 for(const [x,z,i] of [[-4.377,-12.75,20],[4.377,-12.75,21],[2.925,-30.88,22],[-12.182,-9,19]]){
  m.box(x,base+.055,z,.822,.114,.538,steel)
  d.box(x,base+.938,z,.726,1.827,.117,0x332f29)
  m.box(x,base+1.338,z,.589,.788,.128,0xa5875a)
  d.box(x,base+1.327,z,.559,.747,.136,0x382d27)
  retailTag(k,i,x,base+1.195,z+.079,.561,.181)
  const dy=base+1.582
  d.tube(x,dy-.04,z+.081,x,dy+.118,z+.081,.013,cream)
  for(const a of [-1,1])d.tube(x,dy+.118,z+.081,x+a*.076,dy+.044,z+.081,.016,cream)
 }
}
function detailed(root,mats,camera){
 const k=new Kit(mats),inside=new T.Group()
 for(let level=0;level<4;level++)deck(k,level)
 envelope(k);posted(k)
 const mover=staircases(k)
 const stores=showrooms(k)
 k.make(inside,false,true)
 const belt=mover(inside)
 const people=shoppers(inside,mats,camera)
 root.add(inside)
 inside.name='名品购物中心 · 西侧中庭'
 return {inside,update:(t,p)=>{belt(t);people(t,p);stores?.(t,p)}}
}
export function atrium(p){
 const {m,k}=p
 const base=RETAIL.base
 // Concourse walls enclose the playable cross-section. The doors themselves
 // open once a walker is within range. All shopfronts are display windows.
 for(const side of [-1,1]){
  p.wall(side*20.45,-30.13,12.16,58.54,17.97)
  p.wall(side*9.634,-1.521,13.22,2.166,18.475)
  for(const z of [-1.96,-13.56,-27.53,-43.4,-56.823])p.wall(side*8.585,z,.802,.725,18.28)
  for(const z of [-5.1,-30.004,-51.4])p.wall(side*6.867,z,.739,2.607,.938)
  for(const u of [1.49,3.68,7.36,11.04,14.72])p.wall(side*u,5.52,.283,.287,.746)
 }
 p.wall(0,-59.82,35,1.46,18.654)
 p.wall(-4.377,-12.75,.764,.457,1.938)
 p.wall(4.377,-12.75,.764,.457,1.938)
 p.wall(2.925,-30.88,.74,.412,1.938)
 p.wall(-12.182,-9,.74,.481,1.938)
 m.box(0,base-.077,.411,30.48,.144,3.425,cream)
 const doors=buildDoors(k),mats=k.mats,camera=p.owner.world.env?.camera
 p.effects.push(root=>{
  const animate=doors(root),view=roomView(root,[[{x:1591.94,z:-2126},.96,15.62]])
  let shop=null
  return (t,hr,player)=>{
   const near=player.mode!=='fly'&&player.x>1543&&player.x<1665&&abs(player.z+2126)<39
   animate(t,hr,player)
   if(!near){if(shop)shop.inside.visible=false;return}
   if(!shop)shop=detailed(root,mats,camera)
   if(inRetail(player)&&p.owner.world?.env)p.owner.world.env.room=view
   shop.inside.visible=true
   shop.update(t,player)
  }
 })
}
