// Reconstruct the original, unquantized layer bytes after the outer gzip
// stream is opened. These transforms change neither map values nor order.
const mark=[88,74,77]
export function unpack(data){
 if(data[0]!==mark[0]||data[1]!==mark[1]||data[2]!==mark[2])return data
 const len=new DataView(data.buffer,data.byteOffset,8).getUint32(4,true)
 const out=new Uint8Array(len)
 switch(data[3]){
  case 1:return raster(data,out,32,2241,2241*3777)
  case 2:return raster(data,out,20,2241,2241*3777)
  case 3:return heights(data,out)
  case 4:return boxes(data,out)
  case 5:return outlines(data,out)
  default:throw Error('地图编码格式未知')
 }
}
// 8 symbols conditioned on the four nearest pixels already read.
// Range asymmetric numeral systems with a 14-bit probability scale.
function raster(data,out,start,width,cells){
 const symbols=data.subarray(8,16),begin=16+start
 out.set(data.subarray(16,begin))
 const raw=new Uint8Array(out.length-start)
 const cdf=new Uint16Array(data.buffer,data.byteOffset+begin,4096*8)
 const v=new DataView(data.buffer,data.byteOffset)
 let index=begin+cdf.byteLength,state=v.getUint32(index,true)
 index+=4
 for(let lo=0;lo<raw.length;){
  const hi=lo===0?cells:raw.length
  if(lo!==0)width=1024
  for(let i=lo;i<hi;i++){
   const n=i-width,L=i===lo?0:raw[i-1]
   const ctx=n<lo?L:(L|(raw[n]<<3)|((raw[n-1]||0)<<6)|((raw[n+1]||0)<<9))
   const slot=state&16383,t=ctx*8
   let p=t
   if(cdf[p+3]<=slot)p+=4
   if(cdf[p+1]<=slot)p+=2
   if(cdf[p]<=slot)p++
   const lower=p===t?0:cdf[p-1],k=p-t
   state=(state>>>14)*(cdf[p]-lower)+(slot-lower)
   while(state<8388608){
    if(index>=data.length)throw Error('地图色块索引不完整')
    state=state*256+data[index++]
   }
   raw[i]=k;out[start+i]=symbols[k]
  }
  lo=hi
 }
 if(state!==8388608||index!==data.length)throw Error('地图栅格校验失败')
 return out
}
function heights(data,out){
 out.set(data.subarray(8,32))
 const v=new Int16Array(out.buffer,24),n=v.length
 for(let i=0;i<n;i++){
  const q=data[32+i]+256*data[32+i+n]
  const delta=(q>>>1)^-(q&1)
  v[i]=i>=561&&i%561!==0?delta+v[i-1]+v[i-561]-v[i-562]:delta
 }
 return out
}
function boxes(data,out){
 const v=new Uint16Array(out.buffer),n=out.length/12
 let x=0,z=0
 for(let i=0;i<n;i++){
  let offset=i+8
  const byte=()=>{const q=data[offset];offset+=n;return q}
  const dx=byte()+(byte()<<8)+(byte()<<16)
  const dz=byte()+(byte()<<8)+(byte()<<16)
  x+=(dx>>>1)^-(dx&1)
  z+=(dz>>>1)^-(dz&1)
  const j=i*6
  v[j]=x;v[j+1]=z
  v[j+2]=byte()+(byte()<<8)+((x>>>16)<<12)
  v[j+3]=byte()+(byte()<<8)+((z>>>16)<<12)
  v[j+4]=byte()+(byte()<<8)
  v[j+5]=byte()+(byte()<<8)+(byte()<<12)
 }
 return out
}
function outlines(data,out){
 const v=new DataView(out.buffer)
 out.set(data.subarray(8,24))
 const count=v.getUint32(4,true),parts=count+v.getUint32(8,true),points=v.getUint32(12,true),base=24+count*2+parts
 let i=16,part=0,pt=0
 for(let j=0;j<count;j++){
  const k=data[j+24+count]
  v.setUint16(i,data[j+24],true);out[i+2]=k
  i+=3
  for(let r=0;r<k;r++){
   const n=data[24+count*2+part++]
   out[i++]=n
   for(let q=0;q<n;q++){
    out[i]=data[base+pt];out[i+1]=data[base+points+pt]
    out[i+2]=data[base+points*2+pt];out[i+3]=data[base+points*3+pt]
    i+=4;pt++
   }
  }
 }
 if(i!==out.length||pt!==points||part!==parts)throw Error('建筑点数校验失败')
 return out
}
