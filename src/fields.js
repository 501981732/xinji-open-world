import * as T from 'three'
import {PI,cos,sin,abs,round,floor,mix,random,rnd,hash,choice} from './math.js'
import {Batch,release,canvas,faceUV,tint} from './mesh.js'
import {bush,tree,tufts} from './flora.js'
import {privateGarden} from './residences.js'
import {aroundSign} from './verges.js'
import {urban} from './geo.js'
import {bayCut} from './pondSite.js'
import {contactDefs} from './occlusion.js'

// Coordinates and sizes reference the grids in map/cover.gz,
// map/green.gz, map/furrows.gz and the true-colour layer respectively.
export function ground(g,U,maps){
 function single(bytes,w,h,filter=T.LinearFilter){
  const map=new T.DataTexture(bytes||new Uint8Array(w*h),w,h,T.RedFormat)
  map.magFilter=filter;map.minFilter=filter;map.needsUpdate=true
  return {value:map}
 }
 U.xjTexture={value:maps.meadow};U.xjBase={value:maps.concrete}
 U.xjCover=single(g.cover,2241,3777)
 U.xjRural=single(g.green,2241,3777)
 U.xjTown=single(g.downtownGreen,1024,1456)
 U.xjRows=single(g.furrows,140,236,T.NearestFilter)
 return {
  defs:contactDefs+`
    uniform sampler2D xjTexture;
    uniform sampler2D xjBase;
    uniform sampler2D xjCover;
    uniform sampler2D xjRural;
    uniform sampler2D xjTown;
    uniform sampler2D xjRows;
  `,
  map:`
   vec2 p=xjWorld.xz;
   float range=length(xjWorld-cameraPosition);
   ${bayCut}
   vec2 uvGeo=(p+vec2(10240.,24576.))/vec2(35840.,60416.);
   vec2 at=(uvGeo*vec2(2240.,3776.)+.5)/vec2(2241.,3777.);
   vec2 highAt=((p+vec2(2304.,5504.))*.125+.5)/vec2(1024.,1456.);
   vec3 sat=texture2D(map,vec2(uvGeo.x,1.-uvGeo.y*(60416./60420.))).rgb;
   float wc=texture2D(xjCover,at).r*255.;
   float vi=texture2D(xjRural,at).r*255.;
   float v2=texture2D(xjTown,highAt).r*255.;
   vec2 edge=min(highAt,1.-highAt);
   float core=smoothstep(.002,.04,min(edge.x,edge.y));
   float angle=(texture2D(xjRows,uvGeo).r*255.-128.)*.01;
   vec2 rot=vec2(cos(angle),sin(angle));
   vec2 row=vec2(dot(p,rot),dot(p,vec2(-rot.y,rot.x)));
   vec2 uvStrip=row/vec2(32.2,208.);
   vec2 fieldId=floor(uvStrip);
   float shade=xjHash(fieldId);
   vec2 rim=abs(fract(uvStrip)-.5)*vec2(32.2,208.);
   float track=1.-smoothstep(.14,.78,min(16.1-rim.x,104.-rim.y));
   vec3 grass=texture2D(xjTexture,p*.118).rgb;
   vec3 cloud=texture2D(xjTexture,p*.0183).rgb;
   float value=dot(grass,vec3(.31,.6,.09));
   float base=dot(cloud,vec3(.31,.6,.09));
   float urban=1.-smoothstep(1.,7.8,abs(wc-50.));
   float wood=1.-smoothstep(13.,32.,wc);
   float rural=smoothstep(28.,39.,wc)*(1.-smoothstep(40.,49.,wc));
   float tint=mix(vi,v2,core*(1.-rural));
   float intensity=clamp(tint+(base-.14)*2.4,0.,7.);
   float lush=smoothstep(3.3,6.3,intensity+.46*shade);
   float close=1.-smoothstep(32.,170.,range);
   float dist=1.-smoothstep(192.,667.,range);
   float trench=cos((row.x+sin(row.y*.077)*.06)*9.);
   float groundShade=(.92+.08*trench*close)*(.748+.53*shade);
   vec3 wheat=mix(vec3(.238,.141,.073),vec3(.46,.329,.101),smoothstep(1.16,2.94,tint+shade*.72));
   wheat=mix(wheat,vec3(.07,.237,.027)*(.78+min(1.55,tint)*.271),xjSpring);
   vec3 crop=mix(wheat,vec3(.078,.206,.032),lush);
   crop=mix(crop,vec3(.162,.171,.069),track*(.32+shade*.25)*dist);
   float late=xjWinter+xjAutumn;
   if(late>.001){
    float cover=smoothstep(.214,.914,shade*.533+intensity*.093);
    vec3 seedling=mix(vec3(.287,.179,.095),vec3(.094,.207,.045),cover);
    seedling*=.87+.13*trench*close;
    crop=mix(seedling,vec3(.167,.126,.067),xjWinter*.412+track*.33);
   }
   crop*=mix(.983,groundShade,.86);
   vec3 trees=mix(vec3(.204,.219,.067),vec3(.056,.179,.033),smoothstep(1.75,5.8,intensity));
   trees=mix(trees,vec3(.218,.154,.068)*(.74+base*1.654),.641*xjAutumn+.921*xjWinter);
   trees*=1.-wood*.21;
   float thicket=smoothstep(2.3,4.87,intensity+(.27-base)*2.1);
   vec3 cityBase=texture2D(xjBase,p*.141).rgb;
   float paved=.11+.76*dot(cityBase,vec3(.32,.58,.10));
   vec3 paving=vec3(.87,.864,.84)*paved;
   vec3 field=mix(trees,crop,rural);
   // The open corner west of the wholesale blocks was still bare in
   // the late-2026 forecourt photo. Do not fill the proposed plaza.
   vec2 shoulder=abs((p-vec2(1563.,-2546.))/vec2(71.,167.));
   float lot=1.-smoothstep(.83,1.,max(shoulder.x,shoulder.y));
   field=mix(field,vec3(.25,.164,.087)*(.677+1.81*base+shade*.142),lot*(.47+.42*late));
   vec3 plants=field*clamp(.32+value*3.66,.39,1.95)*(.66+base*1.65);
   vec3 dirt=mix(plants,paving,urban*(1.-thicket));
   vec3 mosaic=mix(field*.985,vec3(.277,.279,.27),urban*(1.-thicket));
   vec3 viewColor=mix(mosaic,sat*.93,clamp(.22+range*.000156,.18,.64));
   diffuseColor.rgb=mix(dirt,viewColor,smoothstep(12.,468.,range));
   diffuseColor.rgb*=1.-xjWet*.24;
   if(xjSnow>.01){
    float deposit=clamp(.87+.279*base-.18*track-.26*urban-.14*wood,.0,.988);
    vec3 pack=vec3(.68,.78,.89)*(.836+.569*value);
    diffuseColor.rgb=mix(diffuseColor.rgb,pack,xjSnow*deposit);
   }
   diffuseColor.rgb*=xjContact(p);
  `,head:true
 }
}

// The upper part of each stalk has its own seed head and awns. Taller
// standing plants and low stubble share the same two-colour leaf palette.
function sheaves(){
 const W=2048,H=512
 const bitmap=canvas(W,H,c=>{
  const randomizer=random(834762)
  const line=(x,y,u,v,n,s,b=.38)=>{
   c.lineWidth=n;c.strokeStyle=s
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mix(x,u,b),mix(y,v,.62),u,v);c.stroke()
  }
  for(let i=0;i<4;i++){
   const wheat=i<2,reeds=i===2,q=randomizer
   c.save();c.translate(i*512,0);c.beginPath();c.rect(2,0,508,H);c.clip()
   for(let k=0;k<(wheat?194:reeds?214:158);k++){
    const x=q()*492+9
    const u=x+(q()-.44)*(wheat?72:146),m=1-abs(x/256-1)**3
    const y=(wheat?81:49)+(1-m)*123+q()**1.61*(wheat?154:307)
    const v=round((wheat?144:134)+k*.245+q()*39)
    const pigment=(f,ratio=1)=>`rgb(${round(v*f)} ${round(v*f*.99)} ${round(v*f*ratio)})`
    const stem=c.createLinearGradient(x,512,u,y)
    stem.addColorStop(0,pigment(.43,.71));stem.addColorStop(.79,pigment(.92,.85));stem.addColorStop(1,pigment(1.12))
    let w=(wheat?1.36:1.12)+q()*1.95
    line(x,524,u,y,w,stem,.19)
     for(let j=0;j<3;j++){
     const v=.19+j*.29,s=q()<.5?1:-1
     const bx=mix(x,u,v*v),by=mix(512,y,v),tx=bx+s*(5+q()*(wheat?49:91)),ty=by-41-q()*(wheat?68:112)
     const bend=ty-q()*71
     c.fillStyle=pigment(.66+v*.26+q()*.234,wheat?.87:1.04)
     c.beginPath();c.moveTo(bx,by)
     c.bezierCurveTo(bx-4*s,by-36,(tx+bx)*.5,bend,tx,ty)
     c.quadraticCurveTo((tx+bx)*.5,bend+22,bx+4*s,by);c.closePath();c.fill()
    }
    if(!wheat&&(!reeds||q()<.879))continue
    const h=31+q()*27,lean=(.47-q())*16+(i?8:1)
    line(u,y,u+lean,y-h,3.7,pigment(.93))
    for(let j=0;j<10;j++){
     const s=j%2?-1:1,u1=u+lean*(j*.1),v1=y-j*h*.1,u2=u1+s*(1.3+q()*3.24)+lean*.12,v2=v1-(4+q()*5)
     line(u1,v1,u2,v2,2.58+q()*1.73,pigment(.91+q()*.245,.82))
     line(u2,v2,u2+lean*.29+s*4,v2-13-q()*16,.67,pigment(1.01))
    }
   }
   c.restore()
  }
 })
 // Use pre-filled transparent border colours for mipmapped edges.
 const pixels=bitmap.getContext('2d').getImageData(0,0,W,H).data
 for(let j=0;j<pixels.length;j+=4)if(!pixels[j+3])pixels[j]=pixels[j+1]=pixels[j+2]=190
 for(let i=0;i<4;i++){
  for(let k=0;k<512;k++)for(let j=0;j<78;j++){
   const atten=Math.min(1,j/66)
   const n=(k*W+i*512)*4+3
   pixels[n+j*4]*=atten
   pixels[n+(511-j)*4]*=atten
  }
 }
 const t=new T.DataTexture(new Uint8Array(pixels.buffer),W,H,T.RGBAFormat,T.UnsignedByteType)
 t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.generateMipmaps=true
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true
 return t
}
export function grainMaterial(diffuse,paint,U){
 const m=paint(diffuse({map:sheaves(),alphaTest:.36}),'grain',U,{
  color:`
   vec3 grains=vColor.rgb;
   if(vMapUv.x<.50)grains=mix(grains,vec3(.209,.452,.063)*(.73+.786*grains.g),xjSpring);
   grains=mix(grains,vec3(.259,.372,.088)*(.81+.34*grains.g),xjAutumn*.783);
   grains=mix(grains,vec3(.348,.285,.121)*(.69+.47*grains.g),xjWinter);
   diffuseColor.rgb*=grains;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.641,.694,.723),xjSnow*.71);
  `,
  move:`
   vec2 flow=position.xz;
   float advect=sin(flow.x*1.06+flow.y*.918+xjTime*3.21);
   float blow=sin(xjTime*1.97+flow.y*.47+.59*sin(flow.x*1.03));
   float factor=uv.y*uv.y;
   transformed.x+=factor*(.081*blow+.039*advect);
   transformed.z+=factor*(.041*advect-.052*blow);
   float dst=length(position-cameraPosition);
   transformed.y-=uv.y*(uv.x<.75?(.32*xjSpring+.68*xjAutumn+.77*xjWinter):.28*xjWinter);
   transformed.y-=uv.y*1.4*smoothstep(48.,162.,dst);
  `,
  normal:`normal*=faceDirection;`,
  light:`
   float scatter=pow(max(0.,dot(normalize(xjWorld-cameraPosition),xjSun)),3.);
   outgoingLight+=diffuseColor.rgb*(.15+.324*scatter*vec3(1.2,1.05,.7))*(1.-xjNight);
  `
 })
 m.userData.noCast=true
 return m
}
const swatches=Array.from({length:4},(_,i)=>faceUV(i,0,4,1,.0017))
const GOLD=[0xe3b54e,0xf2cb64,0xeabb53,0xecc066,0xeac060]
const GREEN=[0x92af44,0x699c39,0x739d38,0x87ad4c,0x69983c]
const grassland=[0x799f46,0x7b9b36,0x7d973e,0x99aa3e,0xa1a446]
function clear(g,x,z,d,skipRoad=false){
 return (d<.6||!aroundSign(g,x,z,d+.94))&&(!g.noDecor||!g.noDecor(x,z))&&(skipRoad||!g.nearRoad(x,z,d))&&!g.nearRail(x,z,d)&&!g.nearStream(x,z,d)&&!g.solid(x,z,d)&&!g.isWater(x,z)
}
const span=48
function hay(g,m,tx,tz,fine){
 const x0=tx*span,z0=tz*span
 const r=random(hash(tx,tz)),a=g.rowAngle(x0+24,z0+24),u=cos(a),v=sin(a)
 let b
 const count=fine?24:13,spacing=span/count
 for(let i=0;i<count;i++)for(let j=0;j<count;j++){
  const x=x0+(i+.16+r()*.67)*spacing,z=z0+(j+.16+r()*.67)*spacing
  const wc=g.surface(x,z),strength=g.greenness(x,z,false)
  const land=wc===40,meadow=wc===30||wc===10&&strength>=4
  if(x>1494&&x<1634&&z> -2710&&z< -2379)continue
  if(!land&&!meadow||strength===0||meadow&&r()<.53||privateGarden(x,z))continue
  const tintId=floor((x*u+z*v)/32.2),stripId=floor((z*u-x*v)/208)
  const shade=rnd(tintId,stripId)
  const ripe=land&&strength<5
  if(land&&strength===1&&r()<.7||!clear(g,x,z,spacing*.714))continue
  const harvested=ripe&&(strength<=1||strength===2&&shade<.34)
  const s=ripe?(r()<.48?0:1):(meadow?3:2)
  const color=(ripe?GOLD:meadow?grassland:GREEN)[floor(shade*5)]
  const y=g.height(x,z)-.079,swatch=swatches[s]
  const h=(harvested?.36:ripe?1.03:meadow?.69:strength===5?1.15:.59)*(.82+r()*.21+.074*sin(x*.62+z*.341))
  const density=.887+r()*.39
  const base=tint(color,.412*density),top=tint(color,1.39*density)
  if(!b)b=new Batch()
  const stalks=(u,v,w,dx,dz,height,aSeed)=>{
   const r=cos(aSeed)*w*.5,s=sin(aSeed)*w*.5
   const X=u+dx,Z=v+dz
   b.quad([u-r,y,v-s],[u+r,y,v+s],[X+r,y+height,Z+s],[X-r,y+height,Z-s],base,swatch,top,[.16+.12*dx,.924,.14+.17*dz])
  }
  const offset=(r()-.5)*.49
  const w=spacing*(1.36+.318*r())
  stalks(x,z,w,offset,offset+.112,h,a+r()*.35-.16)
  stalks(x,z,w*.934,offset+.056,-offset,h*.988,a+1.4+r()*.38)
  if(fine){
   const x2=x+.77-1.64*r(),z2=z+.67-1.45*r()
   stalks(x2,z2,w*.784,offset,-offset,h*(.946+r()*.12),a+.66+r()*.15)
  }
 }
 if(!b)return null
 const obj=new T.Mesh(b.build(),m.crop)
 obj.name='麦穗与草甸';obj.receiveShadow=true;obj.matrixAutoUpdate=false;obj.updateMatrix()
 return obj
}
export class Grain{
 constructor(world){this.world=world;this.queue=[];this.cache=new Map()}
 update(x,z,h,force=false){
  const world=this.world,q=world.env.quality,near=q==='high'?78:q==='low'?30:58
  const extent=q==='high'?163:q==='low'?89:143
  const i=floor(x/24),j=floor(z/24),air=h>96
  if(this.i!==i||this.j!==j||q!==this.q||air!==this.air||force){
   this.i=i;this.j=j;this.q=q;this.air=air
   const wanted=new Set()
   this.queue.length=0
   if(!air)for(let u=floor((x-extent)/span);u<=floor((x+extent)/span);u++)for(let v=floor((z-extent)/span);v<=floor((z+extent)/span);v++){
    const id=u*65536+v,d=Math.hypot((u+.5)*span-x,(v+.5)*span-z)
    if(d>extent+31)continue
    wanted.add(id)
    const old=this.cache.get(id)
    const fine=d<near+(old?.fine?24:0)
    if(!old||old.fine!==fine)this.queue.push({id,u,v,fine,d})
   }
   for(const [id,data] of this.cache)if(!wanted.has(id)){
    if(data.obj)release(data.obj)
    this.cache.delete(id)
   }
   this.queue.sort((a,b)=>a.d-b.d)
  }
  if(!this.queue.length)return
  const t=performance.now()
  while(this.queue.length&&(force||performance.now()-t<1.7)){
   const {id,u,v,fine}=this.queue.shift()
   const old=this.cache.get(id),obj=hay(world.g,world.m,u,v,fine)
   if(obj)world.scenery.add(obj)
   if(old?.obj)release(old.obj)
   this.cache.set(id,{obj,fine})
  }
 }
}

// Reproducible placements. Urban yards use the summer index, and on
// cropland high plant cover at wheat harvest suggests orchard-like rows.
// Exact orchard species, branches and individual trees are illustrative.
export function landscape(kit,g,tx,tz,rich){
 const x0=tx*256,z0=tz*256,r=random(hash(tx,tz))
 const nearTown=urban(x0+128,z0+128)
 const count=nearTown?335:234
 for(let i=0;i<count;i++){
  const x=x0+r()*256,z=z0+r()*256,c=g.surface(x,z)
  if(x>1494&&x<1634&&z> -2710&&z< -2379)continue
  if(c===40||c===80||privateGarden(x,z))continue
  const strength=g.greenness(x,z)
  if(c===10?strength<2:c===30?strength<3:c===50?strength<3||strength===3&&r()<.67:strength<4)continue
  if(!clear(g,x,z,1.61))continue
  const cover=c===10,y=g.height(x,z)
  const h=cover?8.31+r()*7.35:5.57+r()*5.72
  tree(kit,x,y,z,h,cover?r()<.6?1:0:i%5===1?1:0,rich)
  if(rich&&i%3===2){
   const a=x+1.6,b=z+1.4
   if(clear(g,a,b,.94))bush(kit,a,g.height(a,b),b,2.7+r()*2.8,.84+r()*.7)
  }
 }
 if(!nearTown){
  const d=g.rowAngle(x0+128,z0+128),u=cos(d),v=sin(d)
  const across=8.98,along=6.93
  for(let j=-25;j<=25;j++)for(let i=-20;i<=20;i++){
   const x=x0+128+i*across*u-j*along*v,z=z0+128+j*along*u+i*across*v
   if(x<x0||x>=x0+256||z<z0||z>=z0+256||g.surface(x,z)!==40)continue
   const green=g.greenness(x,z,false)
   if(green<6||green===6&&g.greenness(x+6*u,z+6*v,false)<6)continue
   if(g.greenness(x-4*v,z+4*u,false)<5||!clear(g,x,z,2.42))continue
   const a=x+r()*.47,b=z+r()*.52
   tree(kit,a,g.height(a,b),b,4.25+r()*1.43,3,rich&&i%3===1&&j%3===2)
  }
 }
 if(!rich)return
 for(let j=0;j<169;j++){
  const x=x0+r()*256,z=z0+r()*256,s=g.surface(x,z)
  if(s===40||s===80||privateGarden(x,z)||s===50&&g.greenness(x,z)<4)continue
  if(!clear(g,x,z,1.53))continue
  const h=g.greenness(x,z)
  if(h<2)continue
  const w=2.2+r()*3.1,y=g.height(x,z)
  if(h>4&&j%2===1)bush(kit,x,y,z,w,.88+r()*.97)
  else tufts(kit,x,y,z,w,.31+r()*.53,choice(grassland,r),r()*PI)
 }
}
