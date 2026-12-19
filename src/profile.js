import {restoreWork} from './craftPatterns.js'
import {loadPears} from './grabber.js'
import {RIDES} from './rideStops.js'
import {TRIPS,POIS} from './places.js'

export const KEY='xj.return.v1'
export const fresh=()=>({slot:'',pears:{},journal:0,pup:false,pupSweater:true,fetches:0,artisan:{},rides:{},sedan:false,rideBrake:true,basket:0,visited:{},towns:{},scores:{},album:[],home:null,last:null,distance:0,top:0,drift:0,paint:0,volume:.51,mute:false,autoTime:true,season:0,spring:false,quality:'auto',tour:0,recents:[],favorites:[]})

export function sameSlot(profile,raw){
 if(!raw)return true
 try{return (JSON.parse(raw)?.slot||'')===(profile.slot||'')}
 catch{return true}
}
function valid(condition){
 if(!condition)throw new Error('存档中的旅程数据不完整，请重新导出。')
}
const inRange=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
const count=(v,max)=>Number.isSafeInteger(v)&&inRange(v,0,max)
const record=v=>v&&typeof v==='object'&&!Array.isArray(v)
const plain=(v,max=128)=>typeof v==='string'&&v.length<=max&&!/[<>\u0000-\u001f]/.test(v)
function coords(raw){
 valid(record(raw)&&inRange(raw.x,-12000,26000)&&inRange(raw.z,-26000,37000))
 return {x:raw.x,z:raw.z}
}
function pose(raw){
 const p=coords(raw)
 valid(Number.isFinite(raw.h))
 p.h=raw.h%(Math.PI*2)
 if(inRange(raw.surface,-100,300))p.surface=raw.surface
 return p
}
function photo(raw){
 const p=coords(raw)
 valid(Number.isSafeInteger(raw.id)&&plain(raw.name)&&plain(raw.time,18))
 valid(count(raw.w,16384)&&count(raw.h,16384)&&raw.w*raw.h>0)
 valid(typeof raw.thumb==='string'&&raw.thumb.length<524288&&/^data:image\/jpeg;base64,\/9j\/[0-9A-Za-z+/]+=*$/.test(raw.thumb))
 return {...p,id:raw.id,name:raw.name,time:raw.time,w:raw.w,h:raw.h,thumb:raw.thumb,
  vista:plain(raw.vista)?raw.vista:undefined,season:count(raw.season,3)?raw.season:0,weather:count(raw.weather,2)?raw.weather:0}
}

// Build a fresh save from the known fields. Do not merge foreign object keys,
// camera strings, filenames or arbitrary image URLs into game state.
export function readProfile(src){
 valid(record(src)&&record(src.visited)&&record(src.towns)&&record(src.scores)&&record(src.rides))
 valid(Array.isArray(src.album)&&src.album.length<=36)
 const p=fresh()
 for(const name of ['distance','top','drift','tour','season','paint','volume','basket','fetches','journal']){
  valid(inRange(src[name],0,1e13))
  p[name]=src[name]
 }
 valid(count(p.season,3)&&count(p.paint,TRIPS.length)&&p.volume<=1&&count(p.tour,5)&&count(p.journal,0xffff))
 for(const name of ['sedan','rideBrake','autoTime','mute','pup'])p[name]=src[name]===true
 p.pupSweater=src.pupSweater!==false
 p.quality=['auto','high','low'].includes(src.quality)?src.quality:'auto'
 p.spring=p.season===1
 p.pears=loadPears(src.pears)
 p.artisan=restoreWork(src.artisan)
 for(const {id} of POIS)if(count(src.visited[id],1e14))p.visited[id]=src.visited[id]
 for(const [id,t] of Object.entries(src.towns))if(/^[0-9]{1,12}$/.test(id)&&count(t,1e14))p.towns[id]=t
 for(const {id} of TRIPS)if(inRange(src.scores[id],.000001,1e14))p.scores[id]=src.scores[id]
 for(const {id} of RIDES){
  const m=src.rides[id]
  if(m==null)continue
  valid(record(m)&&count(m.stars,5)&&count(m.rating,100)&&inRange(m.time,0,1e10)&&count(m.runs,1e8))
  p.rides[id]={rating:m.rating,stars:m.stars,time:m.time,runs:m.runs,met:m.met===true}
 }
 for(const key of ['recents','favorites']){
  valid(Array.isArray(src[key])&&src[key].length<=4096)
  p[key]=[...new Set(src[key].filter(v=>plain(v,160)))]
 }
 if(src.last){
  const q=src.last,last=p.last=pose(q)
  valid(['car','walk','bike','fly'].includes(q.mode)&&inRange(q.hour,0,24)&&count(q.weather,2))
  Object.assign(last,{mode:q.mode,hour:q.hour,weather:q.weather,alt:inRange(q.alt,0,3800)?q.alt:133})
  if(q.mode==='walk'&&inRange(q.hall,-2,100))last.hall=q.hall
  if(q.parked&&q.mode!=='car')last.parked=pose(q.parked)
 }
 if(src.home)p.home={...pose(src.home),id:'mine',name:'我家',kind:6,area:plain(src.home.area)?src.home.area:''}
 p.album=src.album.map(photo)
 valid(new Set(p.album.map(t=>t.id)).size===p.album.length)
 return p
}
