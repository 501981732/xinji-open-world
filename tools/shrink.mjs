import {gunzipSync,gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {unpack} from '../src/unpack.js'

// Apply reversible filters to map bytes only when embedding the single
// file. Keep independent canonical inputs available under map/ for audits.
export function packLayer(name,original){
 const id=['','green.gz','cover.gz','dem.gz','gba.gz','shape.gz'].indexOf(name)
 if(id<1)return original
 const raw=gunzipSync(original),header=Buffer.alloc(8)
 header.write('XJM')
 header[3]=id;header.writeUInt32LE(raw.length,4)
 const body=id===1?grid(raw,32):id===2?grid(raw,20):id===3?heights(raw):id===4?boxes(raw):outlines(raw)
 const packed=gzipSync(Buffer.concat([header,body]),{level:9})
 const open=unpack(gunzipSync(packed))
 assert.equal(raw.compare(open),0,name+' byte-for-byte round trip')
 return packed.length<original.length?packed:original
}
function grid(raw,start){
 const codes=raw.subarray(start)
 const symbols=Buffer.from(start===32?[0,1,2,3,4,5,6,7]:[10,20,30,40,50,60,80,90])
 const table=new Uint8Array(256).fill(255)
 symbols.forEach((v,i)=>{table[v]=i})
 const a=new Uint8Array(codes.length)
 const model=new Uint16Array(a.length)
 const n=8*4096,f=new Uint32Array(n),cdf=new Uint16Array(n)
 const count=2241*3777
 assert.equal(a.length,count+(start===32?1024*1456:0))
 for(let lo=0;lo<a.length;){
  const width=lo?1024:2241,hi=lo?a.length:count
  for(let i=lo;i<hi;i++){
   const row=i-width,L=i===lo?0:a[i-1]
   const ctx=row<lo?L:(L|(a[row]<<3)|((a[row-1]||0)<<6)|((a[row+1]||0)<<9))
   const s=table[codes[i]]
   if(s===255)throw Error('map symbol outside palette')
   a[i]=s;model[i]=ctx*8+s
   f[model[i]]++
  }
  lo=hi
 }
 for(let i=0;i<n;i+=8){
  let total=0,peak=i,fill=0
  for(let k=i;k<i+8;k++){total+=f[k];if(f[k]>f[peak])peak=k}
  if(!total)continue
  for(let k=i;k<i+8;k++){
   if(f[k]===0)continue
   f[k]=Math.max(1,Math.round(f[k]*16384/total))
   fill+=f[k]
  }
  f[peak]+=16384-fill
  let sum=0
  for(let k=i;k<i+8;k++)cdf[k]=(sum+=f[k])
 }
 const bytes=Buffer.alloc(a.length+16)
 let state=8388608,p=bytes.length
 for(let i=a.length-1;i>=0;i--){
  const j=model[i],q=f[j]
  while(state>=q*131072){
   bytes[--p]=state&255;state>>>=8
  }
  state=Math.floor(state/q)*16384+state%q+cdf[j]-q
 }
 bytes.writeUInt32LE(state,p-4)
 return Buffer.concat([symbols,raw.subarray(0,start),Buffer.from(cdf.buffer),bytes.subarray(p-4)])
}
const zig=z=>(z<<1)^(z>>31)
function heights(raw){
 const v=new Int16Array(raw.buffer,raw.byteOffset+24,(raw.length-24)/2)
 const packed=Buffer.from(raw)
 for(let i=0;i<v.length;i++){
  const q=zig(i>=561&&i%561!==0?v[i]-v[i-1]-v[i-561]+v[i-562]:v[i])
  packed[24+i]=q;packed[24+i+v.length]=q>>8
 }
 return packed
}
function boxes(raw){
 const v=new Uint16Array(raw.buffer,raw.byteOffset,raw.length/2)
 const n=v.length/6,data=Buffer.alloc(n*15)
 let prevX=0,prevZ=0
 for(let i=0;i<n;i++){
  let offset=i
  const byte=q=>{data[offset]=q;offset+=n}
  const j=i*6,x=v[j]+((v[j+2]>>>12)<<16),z=v[j+1]+((v[j+3]>>>12)<<16)
  const dx=zig(x-prevX),dz=zig(z-prevZ)
  byte(dx);byte(dx>>8);byte(dx>>16)
  byte(dz);byte(dz>>8);byte(dz>>16)
  for(const p of [v[j+2]&4095,v[j+3]&4095,v[j+4],v[j+5]&4095]){
   byte(p);byte(p>>8)
  }
  byte(v[j+5]>>>12)
  prevX=x;prevZ=z
 }
 return data
}
function outlines(raw){
 const count=raw.readUInt32LE(4),parts=count+raw.readUInt32LE(8),points=raw.readUInt32LE(12)
 const base=16+count*2+parts,data=Buffer.alloc(base+4*points)
 raw.copy(data,0,0,16)
 let p=16,part=0,pt=0
 for(let i=0;i<count;i++){
  const gap=raw.readUInt16LE(p),n=raw[p+2];p+=3
  assert(gap<256)
  data[16+i]=gap
  data[16+i+count]=n
  for(let k=0;k<n;k++){
   const m=raw[p++]
   data[16+count*2+part++]=m
   for(let l=0;l<m;l++){
    for(let h=0;h<4;h++)data[base+points*h+pt]=raw[p++]
    pt++
   }
  }
 }
 return data
}
