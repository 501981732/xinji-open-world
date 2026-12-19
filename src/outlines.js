// Optional GBA footprint refinement. Each vertex is stored in the axes of
// its existing envelope. Thus a refined building cannot protrude into an
// already cleared carriageway. Winding is clockwise for exteriors, opposite
// for courtyard rings in the x/z plane.
export function outlineReader(data){
 if(!data)return null
 const v=new DataView(data.buffer,data.byteOffset,data.byteLength)
 if(v.getUint32(0)!==0x584a3031)throw Error('建筑轮廓格式不匹配')
 const count=v.getUint32(4,true)
 const pool=new Float32Array(2*v.getUint32(12,true))
 let n=0,index=16,used=0,record=v.getUint16(16,true)-1
 return {
  attach(b,key){
   if(n>=count||record!==key)return
   index+=2
   const size=data[index++],loops=b.rings=[]
   for(let i=0;i<size;i++){
    const length=data[index++]*2,r=pool.subarray(used,used+length)
    for(let j=0;j<length;j+=2){
     const u=(v.getUint16(index,true)/512-1)*b.hw,w=(v.getUint16(index+2,true)/512-1)*b.hd
     r[j]=b.x+b.co*u-b.si*w;r[j+1]=b.z+b.si*u+b.co*w
     index+=4
    }
    loops.push(r);used+=length
   }
   if(++n<count)record+=v.getUint16(index,true)
  },
  assertComplete(){
   if(n!==count||used!==pool.length||index!==data.length)throw Error('建筑索引与底图版本不匹配')
  }
 }
}

// Signed distance to a polygon, with even/odd crossings for the courtyards.
// When resolving a contact, use the nearest point on the actual edge.
export function outlineDistance(rings,x,z,body,radius){
 let inside=false,d2=Infinity,nx,nz,ex,ez
 for(const loop of rings){
  let ax=loop[loop.length-2],az=loop[loop.length-1]
  for(let i=0;i<loop.length;i+=2){
   const bx=loop[i],bz=loop[i+1],dx=bx-ax,dz=bz-az,px=x-ax,pz=z-az
   if((az>z)!==(bz>z)&&px<dx*pz/dz)inside=!inside
   const dot=px*dx+pz*dz,l=dx*dx+dz*dz
   const t=dot<=0?0:dot>=l?1:dot/l
   const u=px-t*dx,v=pz-t*dz,q=u*u+v*v
   if(q<d2){d2=q;nx=u;nz=v;ex=-dz;ez=dx}
   ax=bx;az=bz
  }
 }
 const d=Math.sqrt(d2)*(inside?-1:1)
 if(!body)return d
 if(d>=radius)return 0
 if(Math.abs(d)<1e-7){
  const l=Math.hypot(ex,ez)||1
  nx=ex/l;nz=ez/l
 }else{nx/=d;nz/=d}
 const correction=radius-d
 body.x+=nx*correction;body.z+=nz*correction
 return correction
}
