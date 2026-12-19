import {matchesSite} from './districts.js'
import {min,max,clamp} from './math.js'

// Read only a user-supplied decimal pair and a few camera parameters.
// No fetching, redirect resolution, image services or external API calls.
export function coordinateSearch(input,geo){
 let raw=input.trim().slice(0,8192)
 if(!raw)return null
 let lon,lat,view,source
 if(/^(?:https?:\/\/|earth\.google\.com\/|<https?:\/\/|\[.*?\]\(https?:\/\/)/i.test(raw)){
  const invalid={error:'请粘贴地址栏中带 @纬度,经度 的 Google Earth 长链接，或粘贴 WGS84 坐标。'}
  const address=raw.match(/\]\((https?:\/\/[^ \n]+)\)$/i)?.[1]||raw.replace(/^<|>$/g,'')
  try{
   const link=new URL(/^earth\./i.test(address)?'https://'+address:address)
   if(!['http:','https:'].includes(link.protocol)||link.username||link.password||link.port)return invalid
   const earth=link.hostname==='earth.google.com'&&link.pathname.startsWith('/web')
   if(!earth)return invalid
   const path=decodeURIComponent(link.pathname)
   const point=path.match(/\/@(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)(?=[,\/]|$)([^/]*)/)
   if(!point)return invalid
   lat=+point[1];lon=+point[2];source='Google Earth'
   const camera={}
   for(const p of point[3].split(',')){
    const param=p.match(/^(-?\d{1,9}(?:\.\d+)?)([adyht])$/)
    if(param)camera[param[2]]=+param[1]
   }
   view={elevation:camera.a!=null?clamp(camera.a,-100,1000):null,range:clamp(camera.d||606,93,1900),fov:clamp(camera.y||35,24,66),bearing:(camera.h||0)%360,tilt:clamp(camera.t||0,0,64)}
  }catch{return invalid}
 }else{
  const pair=raw.match(/^(\d{2,3}(?:\.\d+)?)\s*°?\s*[NE]?[,，\s]+(\d{2,3}(?:\.\d+)?)\s*°?\s*[NE]?$/i)
  if(!pair)return null
  lon=max(+pair[1],+pair[2]);lat=min(+pair[1],+pair[2])
 }
 const p=geo.fromLonLat(lon,lat)
 if(lon<114||lon>117||lat<37||lat>39||!geo.within(p.x,p.z))return {error:'这个坐标超出辛集的可探索范围。请核对经纬度和坐标系。'}
 const ref=lat.toFixed(6)+'° N　'+lon.toFixed(6)+'° E'
 const street=geo.nearest(p.x,p.z,284,s=>s.r.name&&s.r.grade>0)?.s.r.name
 const area=geo.districts?.find(d=>d.areas.some(a=>matchesSite(a,p.x,p.z)))
 const nearby=area?.mapLabel||area?.name||street||geo.locality(p).name
 const name=source?nearby+'附近':'坐标位置'
 return {...p,id:'ll',kind:6,name,subtitle:source?source+' · 视图中心':'WGS84',siteId:area?.id,viewpoint:view,
   note:ref+(source?'。俯瞰可按链接的中心和角度查看游戏场景。':'。快速抵达会停在附近道路上。')}
}

// Google Earth URL parameters describe the camera's target. Only a
// deliberate link click opens an external page. The renderer uses no
// Google map imagery, model geometry or service calls.
export function earthLookAt(lon,lat,elevation,range,fov,bearing,tilt){
 const b=((bearing%360)+360)%360
 return `https://earth.google.com/web/@${lat.toFixed(8)},${lon.toFixed(8)},${elevation.toFixed(3)}a,${range.toFixed(3)}d,${fov.toFixed(3)}y,${b.toFixed(3)}h,${tilt.toFixed(3)}t,0r?hl=zh-cn`
}