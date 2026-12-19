import {Saloon} from './saloon.js'
import {VehicleProbe} from './optics.js'
import {Cabin} from './cabin.js'
import * as T from 'three'
import {PI,TAU,sin,abs,max,hypot} from './math.js'
import {Kit,tex,canvas} from './mesh.js'
import {label} from './paint.js'
import {Coupe} from './coupe.js'
import {wheelSet} from './wheel.js'
export const FINISHES=[
 ['丹霞橙',0xe94d06],['梨花白',0xfff6df],['湖水蓝',0x1584b4],['月光银',0xaab7c2],['石榴红',0xb81829],['松柏绿',0x087060],['鎏金黄',0xe4a52a],['曜石黑',0x191f2c],['冰川青',0x44c7cf]
]
function plateTexture(){
 return tex(canvas(512,150,c=>{
  c.fillStyle='#f4f4ec';c.fillRect(0,0,512,150);c.fillStyle='#11479e';c.fillRect(5,5,502,140)
  c.strokeStyle='#adc6e4';c.lineWidth=3;c.strokeRect(11,11,490,128)
  label(c,'冀A·XJ960',256,79,458,107,'#ffffff',700)
  for(let i of [85,427])for(let j of [10,140]){c.fillStyle='#aaa';c.beginPath();c.arc(i,j,4,0,TAU);c.fill()}
 }))
}
export function garageMats(env){
 const m=env.mats,vc={vertexColors:true,side:T.DoubleSide}
 const auto=(metalness,roughness,intensity=1)=>new T.MeshStandardMaterial({...vc,roughness,metalness,envMapIntensity:intensity})
 const body=new T.MeshPhysicalMaterial({...vc,roughness:.245,metalness:.52,clearcoat:.87,clearcoatRoughness:.135,envMapIntensity:.355})
 const basic=()=>new T.MeshBasicMaterial({...vc,toneMapped:false})
 return {...m,trim:auto(.11,.62,.3),alloy:auto(.71,.29,1.03),autoGlass:auto(.86,.123,.38),body,shell:body,plate:new T.MeshLambertMaterial({...vc,map:plateTexture()}),running:basic(),rear:basic(),brake:basic()}
}
// Keep the spring travel bounded at all four contact patches, including
// combined braking and full steering lock. Roll about the hubs.
export function loadTransfer(root,roll,pitch,touring=false){
 const arm=touring?1.46:1.49,stop=touring?.024:.026
 const f=stop/max(stop,abs(pitch)*arm+.992*abs(roll))
 root.rotation.set(pitch*f,0,roll*f,'XZY')
 root.position.set(0,-(touring?.331:.355),0).applyQuaternion(root.quaternion)
 root.position.y+=touring?.331:.355
}
export function wheelSteer(curve,s,track,length){
 return Math.atan2(curve*length,1-s*track*curve)
}
export class SportsCar{
 constructor(env){
  this.env=env;this.mats=garageMats(env)
  const root=this.root=env.playerCar=new T.Group()
  this.probe=new VehicleProbe(env,root,this.mats)
  this.coupe=new Coupe(this.mats,env)
  this.shell=this.coupe.root;root.add(this.shell)
  const wheel=wheelSet(this.mats),wheels=this.wheels=[]
  for(let s of [-1,1])for(let j of [-1,1]){
   const g=new T.Group(),rim=wheel.rim.clone(),fixed=wheel.caliper.clone()
   fixed.rotation.y=rim.rotation.y=s>0?0:PI;g.add(rim,fixed)
   g.position.set(s*(j<0?.836:.859),.355,j===-1?-1.488:1.436)
   wheels.push({s,j,g,rim,spin:0});root.add(g)
  }
  const under=new Kit(this.mats),shadow=under.get('shadow')
  shadow.flat(0,.055,0,3.28,6.39,0,0x140f10)
  shadow.flat(0,.036,0,2.65,5.66,0,0x080912)
  for(let s of [-1,1])for(let j of [-1.488,1.436])shadow.flat(s*.846,.039,j,.87,1.29,0,0x0a0805)
  root.add(under.make(null,false,false))
  this.lamps=new T.Group();root.add(this.lamps)
  this.rear=[];this.front=[];this.fire=[]
  for(let s of [-1,1]){
   const make=(x,y,z,size,color)=>{
    const obj=new T.Sprite(new T.SpriteMaterial({map:env.mats.glow.map,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
    obj.scale.setScalar(size);obj.position.set(x,y,z);this.lamps.add(obj);return obj
   }
   this.rear.push(make(s*.586,.791,2.414,1.15,0xff2514))
   this.front.push(make(s*.552,.561,-2.438,1.51,0xe0f5ff))
   this.fire.push(make(s*.566,.261,2.408,.8,0x51caff))
  }
  this.cockpit=new Cabin(env,this.mats)
  env.cabin=this.cockpit.g
  this.cockpit.g.visible=false;env.camera.add(this.cockpit.g);env.scene.add(env.camera)
  this.color(0)
  env.scene.add(root)
 }
 color(id){this.paint=id;this.mats.body.color.setHex(FINISHES[this.service?2:id][1])}
 useSaloon(touring,service=false){
  this.service=!!(touring&&service)
  if(touring&&!this.sedan){
   this.sedan=new Saloon(this.mats,this.env)
   this.root.add(this.sedan.root)
  }
  this.touring=!!touring
  this.shell.visible=!touring
  if(this.sedan){
   this.sedan.root.visible=!!touring;this.sedan.close()
   this.sedan.sign.visible=this.service
  }
  for(const {s,j,g} of this.wheels){
   g.position.set(...(touring?[s*.812,.331,j<0?-1.453:1.399]:[s*(j<0?.836:.859),.355,j<0?-1.488:1.436]))
   g.scale.setScalar(touring?.93:1)
  }
  for(let i=0;i<2;i++){
   const s=i===0?-1:1
   this.rear[i].position.set(...(touring?[s*.587,.892,2.472]:[s*.586,.791,2.414]))
   this.front[i].position.set(...(touring?[s*.563,.629,-2.496]:[s*.552,.561,-2.438]))
  }
  this.color(this.paint)
 }
 update(p,dt,inside=false){
  const parked=p.parked,brake=!!p.braking,night=this.env.night
  this.root.position.set(p.x,p.y+.028,p.z)
  this.root.rotation.set(p.pitch||0,-p.h,p.bank||0,'YXZ')
  this.root.visible=!inside
  this.cockpit.update(p,this.game,inside)
  loadTransfer(this.shell,p.roll||0,p.squat||0,this.touring)
  this.lamps.position.copy(this.shell.position)
  this.lamps.quaternion.copy(this.shell.quaternion)
  if(this.touring){
   this.sedan.root.position.copy(this.shell.position)
   this.sedan.root.rotation.copy(this.shell.rotation)
   this.sedan.update(p,dt,this.service)
  }else this.coupe.update(p,dt)
  const length=this.touring?2.852:2.924,curve=Math.tan(p.steer||0)/length
  const step=p.speed*dt/(this.touring?.331:.357)
  for(const wheel of this.wheels){
   const {s,j,g,rim}=wheel
   g.rotation.y=j===-1?-wheelSteer(curve,s,abs(g.position.x),length):0
   wheel.spin=(wheel.spin-step*hypot(1-curve*g.position.x,j===-1?curve*length:0))%TAU
   rim.rotation.x=wheel.spin
  }
  this.mats.brake.color.setScalar(brake?2.8:parked?.18:.58)
  this.mats.rear.color.setScalar(parked?.22:1.1+night*.64)
  this.mats.running.color.setScalar(parked?.21:p.beam?1.43:.39)
  for(const o of this.rear)o.material.opacity=parked?0:(brake?.91:.28)+night*.37
  for(const o of this.front)o.material.opacity=parked||!p.beam?0:night*.9+.068
  for(const o of this.fire){o.visible=!!p.boosting&&!this.touring;o.material.opacity=.88+sin(this.env.time*78)*.31}
 }
}
