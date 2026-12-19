import {SPRAYS} from './fountains.js'
import {PI,TAU,min,max,abs,sin,cos,floor,clamp,mix,random,dist,rnd} from './math.js'
export const CHANNELS=['关闭电台','风过梨园','霓虹街区','慢车南下']
const hz=note=>440*Math.pow(2,(note-69)/12)
// The engine, street ambience and three radio scores are synthesized on the device.
export class Sound{
 constructor(game){this.game=game;this.pending=false;this.muted=false;this.volume=.58;this.radio=0}
 async unlock(){
  if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
  if(this.pending)return
  this.pending=true
  try{
   const ctx=this.ctx=new(window.AudioContext||window.webkitAudioContext)()
   const final=this.masterOut=ctx.createDynamicsCompressor()
   final.threshold.value=-16;final.knee.value=11;final.attack.value=.01;final.release.value=.32;final.ratio.value=3.8
   final.connect(ctx.destination)
   this.master=this.gain(0,final);this.bus=this.gain(0,this.master);this.music=this.gain(.5,this.bus)
   const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),ar=noise.getChannelData(0)
   let rand=random(8914)
   for(let i=0;i<ar.length;i++)ar[i]=rand()*2-1
   this.noise=noise
   const source=(freq,q,type='lowpass',spatial=false)=>{
    const n=ctx.createBufferSource();n.buffer=noise;n.loop=true
    const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q
    const pan=spatial&&ctx.createStereoPanner?ctx.createStereoPanner():null
    if(pan)pan.connect(this.bus)
    const g=this.gain(0,pan||this.bus)
    n.connect(f).connect(g);n.start(0,rand()*1.9)
    return {g,f,n,pan}
   }
   this.road=source(590,.56);this.breeze=source(239,.48);this.tire=source(1350,3,'bandpass');this.rain=source(1900,.48,'highpass')
   this.rev=source(212,1.6,'bandpass')
   this.jet=source(2860,.68,'bandpass',true)
   this.tracks=source(474,.62,'lowpass',true)
   this.flange=source(1804,2.8,'bandpass',true)
   this.nearCar=source(613,.62,'lowpass',true)
   this.soundAt=0;this.jointAt=0;this.lastBells=-59
   this.eng=this.gain(0,this.bus)
   const high=ctx.createBiquadFilter()
   high.frequency.value=1500;high.Q.value=.54;high.connect(this.eng)
   this.filter=high
   const partials=new Float32Array([0,1,.56,.19,.44,.24,.12,.27,.11,.075,.046,.039,.013,.05,.033,.035,.014])
   const wave=ctx.createPeriodicWave(new Float32Array(partials.length),partials)
   this.oscillators=[]
   for(const [factor,amp] of [[1,1],[.499,.49],[2.007,.36],[3.02,.12]]){
    const o=ctx.createOscillator()
    o.setPeriodicWave(wave);o.frequency.value=49*factor
    o.connect(this.gain(amp,high));o.start();this.oscillators.push([o,factor])
   }
   this.electric=this.gain(0,this.bus)
   this.motor=ctx.createOscillator();this.motor.connect(this.electric);this.motor.start()
   this.rhythm=0;this.next=0;this.bird=ctx.currentTime+3;this.step=0;this.lastHorn=0
   this.ready=true
   await ctx.resume()
  }catch(e){this.pending=false;this.ctx=null}
 }
 gain(gain,out){const g=this.ctx.createGain();g.gain.value=gain;g.connect(out);return g}
 value(param,v,spd=.054){param.setTargetAtTime(v,this.ctx.currentTime,spd)}
 quiet(b){
  if(!this.ready)return
  this.value(this.bus.gain,b?0:1,.035)
 }
 note(f,len,gain,w='sine',bend=f,offset=0,music=false){
  if(!this.ready||this.muted)return
  const ctx=this.ctx,o=ctx.createOscillator(),start=ctx.currentTime+offset
  const g=this.gain(0,music==='ambient'?this.bus:music?this.music:this.master)
  o.type=w;o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(max(10,bend),start+len)
  const attack=min(len*.2,.018)
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(gain,start+attack);g.gain.exponentialRampToValueAtTime(.00001,start+len)
  o.connect(g);o.start(start);o.stop(start+len+.02)
  o.onended=()=>{g.disconnect();o.disconnect()}
 }
 burst(freq,len,level,offset=0,music=false){
  if(!this.ready||this.muted)return
  const c=this.ctx,n=c.createBufferSource(),f=c.createBiquadFilter(),start=c.currentTime+offset
  n.buffer=this.noise;f.frequency.value=freq;f.type='bandpass';f.Q.value=.89
  const g=this.gain(0,music==='ambient'?this.bus:music?this.music:this.master)
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+.004);g.gain.exponentialRampToValueAtTime(.0001,start+len)
  n.connect(f).connect(g);n.start(start,Math.random());n.stop(start+len+.01)
  n.onended=()=>{g.disconnect();n.disconnect();f.disconnect()}
 }
 chime(name){
  const a={ok:[76,83],mark:[67,74,78],start:[68,73],win:[62,69,74,78,81,86],fail:[55,50],tick:[66],go:[78,90],select:[76],camera:[92,84]}[name]||[72]
  for(let i=0;i<a.length;i++)this.note(hz(a[i]),name==='tick'?.18:name==='select'?.057:.53,.1,'sine',hz(a[i]),i*.081)
  if(name==='camera'){this.burst(1900,.065,.38);this.burst(1700,.065,.28,.1)}
 }
 hit(v){
  const d=clamp(v/19,.27,1)
  this.burst(383,.36,d*.91);this.burst(2638,.24,d*.37)
  this.note(142,.32,.47*d,'triangle',29);this.note(287,.23,.121*d,'sawtooth',36,.063)
 }
 pup(mode){
  if(!this.ready||this.muted)return
  if(mode==='bell'){
   this.note(2350,.068,.006,'sine',2180,0,'ambient')
   this.note(3521,.089,.0037,'sine',3117,.024,'ambient')
   this.burst(729,.059,.018,0,'ambient')
   return
  }
  // Brief voiced yip. Moving formants and filtered breath share the
  // world bus, so pausing the game fades the sound with the scene.
  const c=this.ctx,t=c.currentTime,low=mode==='soft'
  const o=c.createOscillator(),m=c.createBiquadFilter(),v=c.createGain()
  const duration=low?.27:.174
  o.type='sawtooth'
  o.frequency.setValueAtTime(low?174:242,t)
  o.frequency.exponentialRampToValueAtTime(low?289:461,t+.049)
  o.frequency.exponentialRampToValueAtTime(low?232:149,t+duration)
  m.type='bandpass';m.Q.value=1.06
  m.frequency.setValueAtTime(low?583:963,t)
  m.frequency.linearRampToValueAtTime(low?729:1403,t+.046)
  m.frequency.exponentialRampToValueAtTime(low?523:444,t+duration)
  v.gain.setValueAtTime(.0001,t)
  v.gain.exponentialRampToValueAtTime(low?.031:.072,t+.012)
  v.gain.setValueAtTime(low?.023:.061,t+.077)
  v.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(m).connect(v).connect(this.bus);o.start(t);o.stop(t+duration+.01)
  o.onended=()=>{o.disconnect();m.disconnect();v.disconnect()}
  this.burst(low?675:1640,duration,low?.09:.146,.015,'ambient')
 }
 horn(){
  if(!this.ready||this.ctx.currentTime<this.lastHorn+.4)return
  this.lastHorn=this.ctx.currentTime
  for(let i=0;i<2;i++){
   this.note(391,.31,.075,'sawtooth',377,i*.18)
   this.note(492,.31,.056,'sawtooth',484,i*.18)
  }
 }
 channel(n){
  this.radio=n??(this.radio+1)%CHANNELS.length
  this.next=0;this.rhythm=0
  this.game.ui.toast((this.radio?'辛集电台  ·  ':'')+CHANNELS[this.radio])
 }
 radioStep(){
  if(!this.radio)return
  const t=this.ctx.currentTime
  if(this.next<t-.4)this.next=t
  const ch=this.radio,step=30/[1,87,128,74][ch]
  const notes=[[62,66,69,71,73,74,78,81,83],[57,60,62,64,67,69,72,74,76],[60,62,64,67,69,71,74,76,79]][ch-1]
  const roots=[[38,35,31,33,38,30,31,33],[33,29,36,31],[36,33,29,31,28,33,29,31]][ch-1]
  const lead=[[0,2,3,2,5,4,3,2,1,3,5,6,7,5,3,1],[0,3,4,3,0,3,4,3,1,4,5,7,5,4,3,4],[0,2,4,3,5,4,6,4,3,2,3,4,1,3,2,1]][ch-1]
  while(this.next<t+.127){
   const beat=this.rhythm++,at=max(0,this.next-t),n=beat%8,bar=floor(beat/8),root=roots[bar%roots.length],pitch=hz(notes[lead[beat%16]]+(bar%8===7?12:0))
   const play=(freq,l,g,shape='sine',bend=freq,offs=0)=>this.note(freq,l,g,shape,bend,at+offs,true)
   if(n===0||n===4||ch===2&&n%2===0){
    play(121,.24,.27,'sine',36)
    play(hz(root),step*2.46,.25,'triangle')
   }
   if(n===0){
    for(const n of [0,7,14,19])play(hz(root+12+n),step*8.8,.057,'sine')
   }
   if(n===2||n===6){this.burst(2300,.134,ch===2?.24:.112,at,true);play(202,.108,.073,'triangle',148)}
   if(n%2===1)this.burst(7650,.09,ch===2?.108:.065,at,true)
   if(ch===1?beat%4!==3:ch===3?beat%3===0:beat%2===1||n===0){
    const len=step*(ch===3?3.95:ch===2?1.7:2.7)
    play(pitch,len,ch===2?.102:.127,ch===3?'sine':'triangle')
    play(pitch*2,len*.47,.026)
    play(pitch,step*2,.037,'sine',pitch,step*1.5)
   }
   this.next+=step
  }
 }
 // Locations and sounds use the same world coordinates. Don't run an
 // oscillator per vehicle: a stereo pair follows the nearest moving source.
 surroundings(game,p,t){
  if(t<this.soundAt)return
  this.soundAt=t+.039
  const altitude=p.mode==='fly'?p.alt:0,indoor=p.mode==='car'&&game.motion.camera.mode===2?.53:1
  const h=game.motion.camera.yaw,u=cos(h),v=sin(h)
  const level=(obj,amp,at,falloff=3)=>{
   this.value(obj.g.gain,amp*indoor,.122)
   if(at&&obj.pan){
    const dx=at.x-p.x,dz=at.z-p.z
    this.value(obj.pan.pan,.91*(dx*u+dz*v)/Math.hypot(dx,dz,falloff,altitude),.074)
   }
  }
  const away=o=>Math.hypot(p.x-o.x,p.z-o.z,altitude)
  let closest,vol=0
  for(const car of game.traffic.cars){
   if(!car.live||car.speed<1.22)continue
   const d=away(car)
   if(d>65)continue
   const gain=clamp((65-d)/42)*clamp(car.speed/17)*14/(9+d)
   if(gain>vol){vol=gain;closest=car}
  }
  level(this.nearCar,vol*.238,closest)
  if(closest){
   const dx=p.x-closest.x,dz=p.z-closest.z
   const approach=clamp((dx*sin(closest.h)-dz*cos(closest.h))/max(2,dist(p,closest)),-1,1)
   this.value(this.nearCar.f.frequency,(460+27*closest.speed)*(1+approach*.18))
  }
  const fountains=Object.values(SPRAYS)
  let nearF,d=71
  for(const q of fountains){const a=away(q);if(a<d){nearF=q;d=a}}
  level(this.jet,(.163+.011*sin(t*1.7))*clamp((65-d)/45)*(15/(9+d)),nearF)
  const court=Math.hypot(p.x-3678.5,p.z+1098,altitude)
  if(court<39&&t-(this.lastChant??-76)>47&&p.mode==='walk'){
   const strength=clamp(1-court*.012)*indoor
   this.lastChant=t
   // Damped, slightly beating bronze partials, mixed with the ambient birds.
   for(const [f,len,gain] of [[84,7,.051],[111.7,9,.092],[112.32,8,.056],[169.8,5.3,.08],[244.1,6.4,.041],[276.4,4,.024],[387.7,3,.033],[513.4,1.52,.026],[744.9,.83,.011],[1004,.3,.014]]){
    this.note(f,len,gain*strength,'sine',f*.999,.18,'ambient')
   }
   this.burst(482,.37,.081*strength,.176,'ambient')
  }
  const clock=Math.hypot(p.x+310,p.z-1372,altitude),hour=floor(game.env.hour)
  if(clock<74&&(!this.clockHere||this.hour!==hour)&&t-this.lastBells>29){
   this.lastBells=t
   const gain=clamp(1-clock/135)*indoor
   for(const [pitch,at] of [[392,0],[293.67,.71]]){
    for(const [mult,amp,len] of [[.5,.034,3.1],[1,.089,4.9],[1.004,.054,3.75],[1.199,.037,2.85],[2.378,.029,1.66],[3.011,.021,1.15],[4.197,.014,.56]]){
     this.note(pitch*mult,len,gain*amp,'sine',pitch*mult*.998,at)
    }
   }
  }
  this.clockHere=clock<101;this.hour=hour
  let train,best=0
  for(const q of game.traffic.trains){
   if(!q.group.visible||q.gap>420)continue
   const scale=(.052+.948*clamp(q.speed/27))*clamp(1-Math.hypot(q.gap,altitude)/390)**2
   if(scale>best){best=scale;train=q}
  }
  const focus=train&&train.position(train.distance-3.5*train.spacing)
  level(this.tracks,.57*best,focus,27)
  level(this.flange,.065*best,focus,48)
  if(train){
   this.value(this.tracks.f.frequency,201+10.1*train.speed,.22)
   this.value(this.flange.f.frequency,920+22*train.speed+140*cos(t*2))
   if(best>.08&&train.speed>2.4&&t>=this.jointAt){
    const delay=clamp(9.7/train.speed,.178,1)
    this.jointAt=t+delay
    for(const offset of [0,delay*.26]){
     this.burst(385,.22,best*.56*indoor,offset)
     this.burst(2042,.09,best*.197*indoor,offset)
    }
   }
  }
 }
 update(game,input,dt){
  if(!this.ready)return
  const {env,motion}=game,p=motion.p,t=this.ctx.currentTime,speed=abs(p.speed),car=p.mode==='car'
  this.value(this.master.gain,this.muted?0:this.volume,.03)
  this.value(this.bus.gain,1,.057)
  const gait=motion.walker.gait
  const footfall=gait.strikes!==(this.heard??0)
  this.heard=gait.strikes
  if(this.muted)return
  const rpm=car?clamp(p.rpm):p.mode==='fly'?.32+speed*.003:0
  const throttle=game.navigation.auto?.42:input.gas>0?input.gas:0
  const f0=34+rpm*181+1.2*sin(t*3.49)
  const rate=clamp(speed/58)
  this.value(this.electric.gain,p.transit?.014+.027*clamp(speed/10):0)
  this.value(this.motor.frequency,226+speed*33.7,.126)
  this.value(this.eng.gain,p.transit?.004:car?.101+.092*throttle+.079*rate:p.mode==='fly'?.048:0)
  this.value(this.filter.frequency,p.transit?244:381+rpm*1227+throttle*699)
  for(const [o,f] of this.oscillators)this.value(o.frequency,f*f0,.037)
  this.value(this.rev.g.gain,p.transit?.015:car?.057+rpm*.18:0)
  this.value(this.rev.f.frequency,153+rpm*828,.028)
  this.value(this.tire.g.gain,car?.315*p.skid:0)
  this.value(this.tire.f.frequency,1255+speed*7+76*cos(t*38))
  const drive=car||p.mode==='bike'
  this.value(this.road.g.gain,drive?clamp(speed/28)*(.16+(p.offroad?.18:0)+.21*env.U.xjWet.value):0)
  this.value(this.road.f.frequency,p.offroad?244:660)
  this.value(this.breeze.g.gain,.044+rate*.29+(p.mode==='fly'?.137:0)+(p.boosting?.13:0))
  this.value(this.breeze.f.frequency,269+rate*321)
  this.value(this.rain.g.gain,env.inHall?0:env.U.xjWet.value*(car?.044:.083))
  this.surroundings(game,p,t)
  this.step-=dt
  if(p.skating&&speed>.83&&this.step<=0){
   this.step=.427-.0171*speed
   this.burst(2160+speed*84,.361,(.073+.018*speed)*(.48+p.skatePush*.46))
   if(input.stop)this.burst(3300,.29,.44)
  }
  if(!p.skating&&p.mode==='walk'&&footfall&&p.zJump===0){
   const weight=gait.impact,seed=gait.lastSide
   const ground=env.inHall?723:p.offroad?278:439
   this.burst(ground+seed*29,.107,.065+.147*weight)
   this.burst(p.offroad?1736:1124,.075,.019+.069*weight,.029)
   this.note(118+seed*6,.083,.027+.032*weight,'triangle',46)
  }
  if(!env.inHall&&t>=this.bird&&speed<11&&env.weather!==2){
   this.bird=t+3.5+9*Math.random()
   const f=env.night>.68?3520:1996+Math.random()*654
   for(let j=0;j<4;j++)this.note(f,.097,car?.007:.017,'sine',f*(env.night>.68?1.02:1.26+.14*sin(j)),j*.14)
  }
  this.value(this.music.gain,this.radio?.88:0)
  this.radioStep()
 }
}
