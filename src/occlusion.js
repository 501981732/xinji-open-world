import * as T from 'three'
import {canvas} from './mesh.js'
import {footprints} from './groundTruth.js'

// The contact term covers an area two kilometres across. It only changes
// as the camera crosses a region, and follows the same footprint holes as
// collision. Mip levels provide soft near and far occlusion without drawing
// duplicate translucent geometry over every facade.
function ring(c,p){
 c.moveTo(p[0],p[1])
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 c.closePath()
}
function print(c,b){
 c.beginPath()
 if(b.rings){
  for(const r of b.rings)ring(c,r)
 }else{
  const {x,z,hw,hd,co,si}=b
  const u=hw*co,v=hw*si,j=hd*si,k=hd*co
  c.moveTo(x-u-j,z-v+k)
  c.lineTo(x+u-j,z+v+k)
  c.lineTo(x+u+j,z+v-k)
  c.lineTo(x-u+j,z-v-k)
  c.closePath()
 }
 c.fill('evenodd')
}
export class ContactMap{
 constructor(U){
  const field=canvas(1024,1024)
  const tex=this.tex=new T.CanvasTexture(field)
  tex.flipY=false
  tex.minFilter=T.LinearMipmapLinearFilter
  this.c=field.getContext('2d')
  U.xjSolids={value:tex}
  this.center=new T.Vector2(9e7,9e7)
  U.xjCentre={value:this.center}
 }
 move(g,x,z){
  const c=this.c
  if(Math.max(Math.abs(x-this.center.x),Math.abs(z-this.center.y))<387)return
  const a=Math.round(x/256),b=Math.round(z/256),x0=a*256-1024,z0=b*256-1024
  this.center.set(x0+1024,z0+1024)
  c.setTransform(.5,0,0,.5,-x0*.5,-z0*.5)
  c.fillStyle='#000'
  c.fillRect(x0,z0,2048,2048)
  c.fillStyle='#fff'
  for(let i=a-5;i<a+5;i++)for(let j=b-5;j<b+5;j++){
   const t=g.tiles.get(i*65536+j)
   if(!t)continue
   for(const q of t.buildings)print(c,q)
  }
  for(const p of footprints){
   c.beginPath();ring(c,p);c.fill()
  }
  this.tex.needsUpdate=true
 }
}
export const contactDefs=`
 uniform sampler2D xjSolids;
 uniform vec2 xjCentre;
 float xjContact(vec2 p){
  vec2 d=(p-xjCentre)/2048.;
  vec2 uv=d+.5;
  float fade=1.-smoothstep(.393,.49,max(abs(d.x),abs(d.y)));
  float edge=textureLod(xjSolids,uv,.74).r;
  float inner=textureLod(xjSolids,uv,2.16).r;
  float district=textureLod(xjSolids,uv,3.27).r;
  return 1.-min(.696,(edge*.663+inner*.396+district*.297))*fade;
 }
`

// A conservative portal test. Keep a high and low bound around each doorway
// so the polished-floor pass can still see the street. The mask is scoped to
// this draw, never applied to the map, movie, navigation or world simulation.
export function roomView(root,windows,visible=null){
 const portals=windows.map(([point,w,d=w])=>new T.Box3(
  new T.Vector3(point.x-w,-28,point.z-d),new T.Vector3(point.x+w,32,point.z+d)))
 const projection=new T.Matrix4(),view=new T.Frustum(),hidden=[]
 return {
  enter(env){
   const cam=env.camera
   if(!root.parent||!env.inHall||env.survey)return false
   view.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   if(portals.some((box,i)=>view.intersectsBox(box)&&(!visible||visible(cam.position,i))))return false
   for(const object of root.parent.children){
    if(object===root||!object.visible)continue
    hidden.push(object);object.visible=false
   }
   return true
  },
  leave(){
   for(const obj of hidden)obj.visible=true
   hidden.length=0
  }
 }
}
