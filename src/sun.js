// Seasonal settings keep the first two indices used by older saves.
// Representative non-leap days, not a live calendar or a weather feed.
export const SEASONS=[
 {iso:'2025-06-10',date:'6 月 10 日',name:'麦收'},
 {iso:'2026-03-28',date:'3 月 28 日',name:'花期'},
 {iso:'2026-11-12',date:'11 月 12 日',name:'金秋'},
 {iso:'2026-01-14',date:'1 月 14 日',name:'寒冬'}
]
const {sin,cos,acos,PI}=Math,rad=PI/180
// USNO's solar-coordinate approximation, evaluated for local civil time.
// For a world sized like Xinji, a single point per frame is sufficient.
for(const item of SEASONS)item.epoch=(Date.parse(item.iso+'T00:00:00+08:00')-Date.UTC(2000,0,1,12))/86400000
function solar(season,hour){
 const d=SEASONS[season].epoch+hour/24
 const g=(357.529+.98560028*d)*rad,q=(280.459+.98564736*d)*rad
 const l=q+(1.915*sin(g)+.02*sin(2*g))*rad,tilt=(23.439-.00000036*d)*rad
 const a=Math.atan2(cos(tilt)*sin(l),cos(l)),sd=sin(tilt)*sin(l)
 const eot=Math.atan2(sin(q-a),cos(q-a))/rad
 return {cd:Math.sqrt(1-sd*sd),sd,eot}
}
export function daylight(season,lon=115.21,lat=37.93){
 const noon=12-(solar(season,12).eot+lon-120)/15
 // NOAA GML's conventional sunrise at -0.833 degrees approximates
 // refraction and the solar radius above an unobstructed horizon.
 const event=dir=>{
  let time=noon
  for(let i=0;i<3;i++){
   const {sd,cd,eot}=solar(season,time)
   const half=acos((sin(-.833*rad)-sin(lat*rad)*sd)/(cos(lat*rad)*cd))/(15*rad)
   time=12-(eot+lon-120)/15+dir*half
  }
  return time
 }
 const rise=event(-1),set=event(1)
 return {date:SEASONS[season].date,rise,set,noon,presets:[rise+.63,noon+1.03,set-.53,21.07]}
}
export function timeSlot(hour,{rise,set}){
 return hour<rise-.35||hour>=set+.39?3:hour<10?0:hour<set-1.78?1:2
}
// Local game axes are east, up, south. Returns the geometric sine of
// elevation and writes the unit vector pointing from the site to the sun.
export function position(out,season,hour,lon=115.21,lat=37.93){
 const {cd,sd,eot}=solar(season,hour),p=lat*rad
 const h=((hour-12)*15+lon-120+eot)*rad,c=cd*cos(h)
 const y=sin(p)*sd+cos(p)*c
 out.x=-cd*sin(h);out.y=y;out.z=sin(p)*c-cos(p)*sd
 return y
}
