// Original score for 归途. Two bars to a shot, 96 quarter notes per minute.
// Make the note list once so a cut, seek or offline bounce has the same time base.
const beat=60/96
const chords=[
 [38,45,50,54,57,62,64], [33,45,52,57,61,64,69], [35,42,47,50,54,59,62],
 [31,43,50,55,59,62,69], [40,47,52,55,59,64,66], [33,40,45,50,57,62,64],
 [33,45,52,57,61,64,69], [37,45,52,57,61,64,69], [30,42,49,54,57,61,66]
]
const harmony=[3,5,0,7,2,3,0,1,3,4,8,2,3,0,5,1,2,3,0,7,2,8,3,4,0,1,2,8,3,0,4,5,3,1,0,0]
const song=[
 [0,0,74,0,69,0,0,0], [62,0,66,69,0,0,64,0], [66,0,69,71,0,69,66,0],
 [62,0,0,0,0,64,66,0], [69,0,71,74,0,76,74,0], [73,0,71,0,69,0,0,0],
 [67,0,69,71,0,74,71,0], [69,0,0,0,0,0,76,73], [74,0,69,0,66,0,62,0],
 [64,0,66,69,0,0,0,0], [66,0,62,64,0,61,59,0], [62,0,0,0,0,0,0,0],
 [74,0,76,78,0,81,78,0], [76,0,74,0,71,0,69,0], [67,0,69,71,0,74,76,0],
 [74,0,0,0,0,0,76,73], [71,0,69,66,0,64,66,0], [62,0,0,0,0,0,0,0]
]
export function scoreEvents(){
 const list=[]
 function add(t,voice,n,d,g,p=0){
  const start=t*beat,life=Math.min(d*beat,89.97-start)
  if(n&&life>.047)list.push({start,voice,n,life,g,p})
 }
 for(const [bar,index] of harmony.entries()){
  const b=bar*4,c=chords[index],i=bar>>1,k=bar%2,energy=i<3?.61:i<7?.94:i<11?.73:i<15?1:i<17?.72:.44
  if(bar===35)break
  add(b,'bass',c[0],i===17?7.4:4.56,.103*energy)
  for(let j=2;j<=5;j++)add(b+.042*j,'bow',c[j],i===17?7.1:5.86,.046*energy,(j-3.5)*.403)
  if(i!==0&&i!==17){
   const pattern=bar%4<2?[1,3,5,4,2,3,6,4]:[1,3,4,5,2,6,4,3]
   for(const [z,j] of pattern.entries()){
    if((i<3||i===11||i===16)&&z%2)continue
    const a=b+z*.5+(z%2?.029:0)
    add(a,'pluck',c[j],2.385,(.064-.0055*z)*energy,.36)
    if(j>4)add(a+.77,'pluck',c[j],1.533,.014*energy,-.61)
   }
  }
  for(let r=0;r<4;r++){
   const n=song[i][k*4+r]
   if(!n)continue
   add(b+r,'key',n,4.62,i===0?.113:.157,-.16)
   add(b+r+.735,'key',n,3.33,.032,.6)
   if(i===4||i===12||i===15)add(b+r+.04,'bow',n-12,3.63,.056,.12)
  }
  if((i>=3&&i<=8||i>=12&&i<=15)&&!(i===15&&k)){
   for(let j of [0,2.5])add(b+j,'drum',40,1.16,.12*energy,.06)
   for(let j of [1,3])add(b+j,'tap',62,.47,.022*energy,-.26)
   for(let j=0;j<4;j++)add(b+j+.508,'tap',81,.309,.007*energy,j%2?.32:-.43)
  }
 }
 return list.sort((a,b)=>a.start-b.start)
}
const score=scoreEvents()
const frequencies=n=>440*2**((n-69)/12)
export function soundtrack(ctx,output){
 let noise,wave
 function note(ev,t){
  const {n,voice,life,g,p}=ev,hz=frequencies(n),vol=ctx.createGain(),param=vol.gain
  const pan=ctx.createStereoPanner?.()
  if(pan){pan.pan.value=p;pan.connect(output);vol.connect(pan)}else vol.connect(output)
  const osc=(f,k,type='sine')=>{
   const o=ctx.createOscillator(),a=ctx.createGain();a.gain.value=k
   if(type==='string')o.setPeriodicWave(wave)
   else o.type=type
   o.frequency.value=f;o.connect(a);a.connect(vol);o.start(t);o.stop(t+life+.02)
   return o
  }
  const bow=voice==='bow',bass=voice==='bass'
  if(bow||bass){
   if(!wave)wave=ctx.createPeriodicWave(new Float32Array(6),new Float32Array([0,1,.14,.053,.035,.017]))
   osc(hz*.9988,.55,'string');osc(hz*1.0012,.47,'string')
  }else if(voice==='key'||voice==='pluck'){
   const a=voice==='key'
   osc(hz,.816);osc(hz*2.003,a?.143:.318);osc(hz*3.013,a?.083:.139)
   if(a)osc(hz*1.0016,.29)
  }else if(voice==='drum'){
   const o=osc(101,.972)
   o.frequency.setValueAtTime(103,t);o.frequency.exponentialRampToValueAtTime(43,t+.163)
  }else{
   if(!noise){
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.47),ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0,s=918473;i<data.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;data[i]=s/2147483648-1}
   }
   const buf=ctx.createBufferSource(),filter=ctx.createBiquadFilter();buf.buffer=noise
   filter.type='highpass';filter.frequency.value=n>72?7203:2723;filter.Q.value=.394
   buf.connect(filter);filter.connect(vol);buf.start(t);buf.stop(t+life+.01)
  }
  const attack=Math.min(life*.38,bow?.816:bass?.18:voice==='key'?.011:.004)
  param.setValueAtTime(0,t);param.linearRampToValueAtTime(g,t+attack)
  if(bow||bass){
   param.linearRampToValueAtTime(.705*g,t+life*.646)
   param.linearRampToValueAtTime(0,t+life)
  }else{
   param.exponentialRampToValueAtTime(g*.35,t+.29*life)
   param.exponentialRampToValueAtTime(.00001,t+life)
  }
 }
 return (start,end,epoch=0)=>{for(const ev of score)if(ev.start>=start&&ev.start<end)note(ev,ev.start+epoch)}
}
export class FilmScore{
 constructor(audio){this.audio=audio;this.muted=audio.muted}
 stop(){
  const out=this.out
  if(!out)return
  const t=this.audio.ctx.currentTime
  out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(0,t,.042)
  setTimeout(()=>out.disconnect(),365)
  this.out=null
 }
 update(t){
  const a=this.audio,c=a.ctx
  if(this.muted||!a.ready||!c||!a.master||t>=89.97){this.stop();return}
  const now=c.currentTime
  // The frame clock can fall behind the audio clock during a slow world
  // rebuild. Drop obsolete future notes instead of playing a burst.
  if(!this.out||Math.abs(now-this.base-t)>.31){
   this.stop();this.out=a.gain(.91*a.volume,a.masterOut||a.master);this.play=soundtrack(c,this.out)
   this.next=Math.max(0,t-.07);this.base=now-this.next+.042
  }
  const end=now-this.base+.52
  if(end>this.next+.073){
   this.play(Math.max(this.next,now-this.base-.015),end,this.base);this.next=end
  }
 }
}

