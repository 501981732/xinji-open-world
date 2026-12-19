import * as T from 'three'
import {Batch,tint} from './mesh.js'
import {TAU,sin,cos,abs} from './math.js'

// Build a neutral, axis-aligned skeleton and retain the global rest
// coordinates so geometry can be authored in the space of each joint.
export function joints(owner){
 const bones=[],offsets=[],lookup={}
 const bone=(name,parent,x,y,z)=>{
  const b=owner[name]=new T.Bone()
  b.name=name;b.position.set(x,y,z)
  const i=bones.length;bones.push(b);lookup[name]=i
  offsets.push(b.position.clone().add(parent?offsets[lookup[parent]]:new T.Vector3()))
  if(parent)owner[parent].add(b)
 }
 return {bones,offsets,lookup,bone}
}

export class Skin extends Batch{
 constructor(body,p,hi){
  super()
  this.joints=body;this.preset=p;this.hi=hi
  this.ids=[];this.weights=[];this.N=hi?16:7
 }
 on(name,secondary,weight){
  this.idx=this.joints.lookup[name]
  this.v=this.joints.offsets[this.idx]
  this.other=this.joints.lookup[secondary]||0;this.weight=weight
  return this
 }
 vertex([x,y,z],n,c,u,v){
  const k=this.weight?this.weight(x,y,z):0
  this.ids.push(this.idx,this.other,0,0);this.weights.push(1-k,k,0,0)
  super.vertex([x+this.v.x,y+this.v.y,z+this.v.z],n,c,this.kind?-this.kind:u,v)
 }
 // Each section is height, half-width, depth, centre z, ambient factor, x-origin.
 // With a squarish profile a jacket or sole keeps a sewn edge instead of tubing.
 cloth(rows,color,n=this.N,shape=1,adapt){
  const offset=this.p.length/3
  const chop=x=>Math.sign(x)*Math.pow(abs(x),shape)
  for(let i=0;i<rows.length;i++){
   const [y,w,d,z=0,s=1,x=0]=rows[i]
   for(let j=0;j<n;j++){
    const a=j*TAU/n,f=sin(a),h=-cos(a)
    const p=[x+w*chop(f),y,z+d*chop(h)]
    let base=tint(typeof color==='function'?color(i,j,f,h):color,s*(.942+.058*cos(a*2)))
    if(adapt)adapt(p,base,i,f,h)
    const k=offset+i*n+j,next=offset+i*n+(j+1)%n
    this.vertex(p,[f,0,h],base,j/n,i/(rows.length-1))
    if(i)this.index.push(k-n,k,next,next,next-n,k-n)
    if(!i&&j>1)this.index.push(offset,k-1,k)
    if(i===rows.length-1&&j>1)this.index.push(k-j,k,k-1)
   }
  }
 }
 finish(){
  const g=this.build()
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(this.ids,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(this.weights,4))
  g.computeVertexNormals()
  return g
 }
}

