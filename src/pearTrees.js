import * as T from 'three'
import {Batch,faceUV,tint} from './mesh.js'
import {PI,TAU,sin,cos,random,mix,choice} from './math.js'

// Old orchard form. The scaffold arms start low and open outward, with
// short upright fruiting shoots. All distances here use the tree's height.
const forms=new Map(),height=5.44,up=new T.Vector3()
const uv=Array.from({length:8},(_,i)=>faceUV(i%4,i>>2,4,2,.005))
function blossom(b,x,y,z,w,h,a,k,roll,t,light){
 const coords=uv[k],o=b.p.length/3
 for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const u=i*w*.5,v=j*h*.5
  const dx=u*cos(a)-v*sin(roll)*sin(a),dz=u*sin(a)+v*sin(roll)*cos(a),dy=v*cos(roll)
  up.set(x*1.8+dx/w,(y-.405)*1.56+dy/h,z*1.8+dz/w).normalize()
  b.vertex([x+dx,y+dy,z+dz],[up.x,up.y,up.z],tint(t,light*(j>0?1.34:.58)),coords[i>0?2:0],coords[j>0?3:1])
 }
 b.index.push(o,o+1,o+2,o,o+2,o+3)
}
function form(variant,lod){
 const id=variant*3+lod
 if(forms.has(id))return forms.get(id)
 const b=new Batch(),f=new Batch(),r=random(135*variant+53087),detail=lod===2
 const branches=4+variant,limbs=[],twigs=[]
 const bark=choice([0x68594b,0x615449,0x625049],r),color=choice([0x6c8a42,0x77994d,0x709349],r)
 const tube=(a,c,ra,rb,t=bark,k=5,cap=false)=>b.tube(...a,...c,ra,t,rb,k,cap)
 const origin=[0,-.048,0],prong=[(r()-.5)*.056,.096,(r()-.5)*.059]
 const fork=[prong[0]+.034*(r()-.5),.187+r()*.063,prong[2]-.026*r()]
 tube(origin,prong,.051,.043,0x908983,detail?12:6)
 tube(prong,fork,.044,.054,bark,detail?10:6)
 const fine=random(417512+variant*75),fr=random(77134+variant*10)
 if(detail){
  for(let j=0;j<8;j++){
   const a=j*2.4+.13*variant,l=.079+fine()*.086
   tube([0,.071,0],[l*cos(a),-.013,l*sin(a)],.022,.004,j%4===0?bark:0x776b61)
  }
  for(let i=0;i<11;i++){
   const a=i*TAU/11,u=cos(a),v=sin(a)
   tube([u*.043+prong[0],.088+fine()*.016,v*.043+prong[2]],[u*.047+fork[0],fork[1]-.03,v*.045+fork[2]],.005,.007,tint(bark,.76+fine()*.51),4)
  }
 }
 for(let j=0;j<branches;j++){
  const a=(j+.42*r())*TAU/branches+.13*variant,l=.391+.156*r()
  const arm=[cos(a)*.142,.315+r()*.125,sin(a)*.142]
  const bend=[cos(a-.14)*l*.742,.372+r()*.095,sin(a-.14)*l*.742]
  const tip=[l*cos(a+.081),.389+r()*.216,l*sin(a+.081)]
  const side=[l*.76*cos(a+.673),.532+r()*.187,l*.74*sin(a+.673)]
  if(lod){
   const c=tint(bark,.91+.2*fine())
   tube(fork,arm,.035,.026,c,detail?8:4)
   tube(arm,bend,.027,.021,c,detail?7:4)
   tube(bend,tip,.021,.009,c,detail?6:4)
   tube(arm,side,.021,.008,c,detail?6:4)
   if(detail){
    const mid=arm.map((v,i)=>mix(v,bend[i],.65))
    const cut=[mid[0]+.026,mid[1]+.068,mid[2]+.023]
    tube(mid,cut,.017,.011,c,7,true)
    b.ellipsoid(...cut,.0096,.003,.0096,0xc19871,6,2)
    tube([bend[0],bend[1]+.021,bend[2]],[bend[0]*1.11,bend[1]+.171,bend[2]*1.071],.009,.002,c,4)
   }
  }
  for(const [n,p] of [tip,side,bend].entries()){
   const t=a+(n===1?.8:n===2?-.56:.04)
   const tip2=[p[0]+cos(t)*(.061+.09*r()),p[1]+.093+.114*r(),p[2]+sin(t)*(.065+.1*r())]
   limbs.push([...tip2,t])
   if(lod)tube(p,tip2,.011,.002,bark,detail?5:3)
   if(!detail)continue
   for(let h=0;h<3;h++){
    const x=t+1.17*(h-1)+.52*fine(),l=.105+.063*fine(),rise=.03+.127*fine()
    const low=p.map((v,i)=>mix(v,tip2[i],.27+fine()*.42))
    const end=[low[0]+l*cos(x),low[1]+rise,low[2]+l*sin(x)]
    tube(low,end,.0052,.0008,bark,4)
    twigs.push([...end,x])
   }
   const a1=fr()*.67+.13,stem=tip2.map((q,i)=>mix(p[i],q,a1)),[u,y,v]=stem
   const s=.0082+.0034*fr()
   if(n!==1||j%2===0){
    f.tube(u,y,v,u+.004,y-.021,v,.00085,0x534630,.0013,3)
    const gold=choice([0xf6d865,0xdbcc62,0xf3d75e,0xe2ba49],fr)
    f.ellipsoid(u+.004,y-.026,v,s,s*1.11,s,gold,7,4)
    f.ellipsoid(u+.004,y-.019,v,s*.67,s*.82,s*.67,gold,6,3)
   }
  }
 }
 // The lower-left atlas texel is solid white and marks real wood in
 // the depth pass. All remaining vertices belong to flower/leaf clusters.
 b.uv.fill(0)
 if(lod===0){
  for(let i=0;i<4;i++)blossom(b,0,.609,0,1.47,.914,i*PI*.25,4+(i+variant)%4,.066, color,1.035)
  blossom(b,0,.737,0,1.43,1.4,.31,6,1.51,color,1.21)
 }else{
  for(const [x,y,z,a] of limbs){
   const count=detail?2:3
   for(let j=0;j<count;j++){
    const size=(detail?.353:.585)*(.804+.332*r())
    blossom(b,x*.946,y-.034,z*.946,size,size*.93,a+PI*.5+j*1.71,4+Math.floor(r()*4),j===0?.832:-.34,color,y+.52)
   }
  }
  for(const [x,y,z,a] of twigs){
   const size=.168+r()*.158
   for(let j=0;j<2;j++)blossom(b,x,y+.023,z,size,size*.94,a+PI*.5+j*1.91,j===0?3:Math.floor(r()*2),j?.994:-.32,color,y+.43)
  }
  for(let i=0;i<6;i++)blossom(b,sin(i*2.4)*.22,.755+r()*.087,cos(i*2.4)*.21,.628,.46,i*1.34,5,.51,color,1.18)
 }
 const result=[b.build(),f.build()]
 forms.set(id,result)
 return result
}

// Small LOD cells let the player pass under the crowns at eye level,
// without having to draw hundreds of full branching systems at once.
export function pearTrees(p,items){
 const sheet=new Map(),scale=new T.Object3D(),shade=new T.Color()
 for(const t of items){
  const key=t.variant+3*Math.floor(t.d/45)
  if(!sheet.has(key))sheet.set(key,[])
  sheet.get(key).push(t)
 }
 ;(p.k.after??=[]).push(root=>{
  const mats=p.owner.m,mat=typeof mats.orchardMaterial==='function'?mats.orchardMaterial():mats.pearwood,sun=mats.fruit
  for(const plants of sheet.values()){
   const mid=plants.reduce((s,t)=>s+t.d,0)/plants.length
   const group=new T.LOD()
   group.position.set(0,0,-mid);group.matrixAutoUpdate=false;group.updateMatrix()
   for(const level of [2,1,0]){
    const [g,fruits]=form(plants[0].variant,level)
    const stage=new T.Group()
    for(const shape of fruits?[g,fruits]:[g]){
     const obj=new T.InstancedMesh(shape,shape===g?mat:sun,plants.length)
     obj.name=shape===g?'古梨树':'鸭梨'
     obj.castShadow=shape===g&&level>0;obj.receiveShadow=level>0
     if(shape===g)obj.customDepthMaterial=mat.userData.depthMaterial
     for(let j=0;j<plants.length;j++){
      const t=plants[j]
      scale.position.set(t.u,t.y,mid-t.d)
      scale.scale.setScalar(t.size*height)
      scale.rotation.set(0,t.t,0);scale.updateMatrix()
      obj.setMatrixAt(j,scale.matrix)
      const a=.972+.118*sin(t.t*4.71)
      shade.setRGB(a,a*.994,a*(.955+.084*cos(t.t)))
      obj.setColorAt(j,shade)
     }
     obj.matrixAutoUpdate=false;obj.updateMatrix();stage.add(obj)
    }
    group.addLevel(stage,level===2?0:level===1?51:133,.12)
   }
   group.addLevel(new T.Group(),665,.09)
   root.add(group)
  }
 })
}
