import * as T from 'three'
import {canvas,tex,faceUV} from './mesh.js'
import {reflectedSurface} from './optics.js'
import {badgeArt} from './craftArt.js'
import {LEVELS} from './concourse.js'
const textStyle='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const captions=[
 ['皮 艺 手 作','LEATHER STUDIO'],['箱 包','HANDBAGS'],['旅 行 箱','LUGGAGE'],['皮 都 文 创','HANDCRAFTS'],
 ['皮 衣','LEATHER'],['夹 克','JACKETS'],['时 装','ATELIER'],['羊 绒 · 大 衣','OUTERWEAR'],
 ['皮 草','FUR'],['冬 装','WINTER'],['裘 皮 服 饰','COLLECTION'],['皮 草 配 饰','ACCESSORIES'],
 ['茶 饮','TEA'],['风 味 小 吃','LOCAL FOOD'],['休 闲','LOUNGE'],['咖 啡','COFFEE'],
 ['辛集国际皮革城','XINJI  INTERNATIONAL  LEATHER  CITY'],
 ['西侧出口　↑','EXIT TO JIAOYU ROAD'],['欢迎来到中国皮都','WELCOME TO XINJI'],['皮 具 体 验','HANDMADE'],
 ['自动扶梯　↑','UP'],['自动扶梯　↓','DOWN'],['步行楼梯','STAIRS'],['小心台阶','MIND THE STEP'],
 ...LEVELS.map((s,i)=>[(i+1)+'F　'+s,['BAGS  &  CRAFT','CLOTHING','FUR  FASHION','LEISURE'][i]]),
 ['安全出口','EXIT'],['皮 都 印 记','STAMP'],['小心玻璃','GLASS'],['皮艺工坊','CRAFT STUDIO']
]
export function retailTag(k,i,x,y,z,w,h,a=0){
 k.get('shopName').face(x,y,z,w,h,a,0xffffff,faceUV(i%4,Math.floor(i/4),4,8,.0019))
}
function atlas(){
 return tex(canvas(1536,848,c=>{
  for(const [i,[zh,en]] of captions.entries()){
   const x=(i%4)*384+192,y=Math.floor(i/4)*106
   c.textAlign='center';c.textBaseline='middle'
   const ink=i===23||i===30?'#3d2517':'#fff4e2'
   c.fillStyle=ink;c.font='650 46px '+textStyle
   c.shadowColor='#e1b07545';c.shadowBlur=1
   c.fillText(zh,x,y+37,342)
   c.shadowBlur=0;c.font='650 14px system-ui'
   c.fillStyle=i===23||i===30?'#533023':'#fce0bd';c.fillText(en,x,y+82,348)
  }
 }))
}
export function retailMaterials(m,paint,diffuse,basic,U,maps){
 const samples=canvas(768,256,c=>[0,5,10].forEach((v,i)=>c.drawImage(badgeArt(v,256),256*i,0)))
 m.cutSamples=basic({map:tex(samples),alphaTest:.49,side:T.DoubleSide,toneMapped:false})
 m.cutSamples.userData.noCast=true
 m.shopName=basic({map:atlas(),alphaTest:.337,transparent:true,toneMapped:false,side:T.FrontSide})
 m.shopName.userData.noCast=true;m.shopName.userData.order=5
 m.counter=paint(diffuse(),'display-case',U,{light:`
   vec3 w=xjWorld-vec3(1591.,3.668,-2126.);
   float b=mod(w.y+.0002,4.59);
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   float ceiling=max(0.,-n.y);
   float fill=mix(.47,.91,smoothstep(.01,.72,b))*(1.-.34*ceiling);
   fill*=.932+.073*cos(w.x*1.56)*cos(w.y*2.31);
   float shelf=smoothstep(13.65,15.46,abs(w.z))*(1.-smoothstep(16.27,17.6,abs(w.z)));
   fill*=.832+.13*shelf;
   if(abs(w.z)>14.47)fill*=.94+.162*cos((w.x-6.35)*2.68);
   float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
   outgoingLight=outgoingLight*.215+diffuseColor.rgb*(.62+.094*n.y+.116*n.x)*vec3(1.14,1.046,.96)*fill;
   outgoingLight+=vec3(.067,.043,.021)*pow(grazing,3.);
  `})
 m.limestone=paint(diffuse(),'warm-limestone',U,{light:`
   vec3 w=xjWorld-vec3(1591.,3.668,-2126.);
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   vec2 c=vec2(abs(n.x)>.62?w.z:w.x,abs(n.y)>.68?w.z:w.y)/vec2(1.21,1.1475);
   vec2 repeatCell=fract(c);
   vec2 seam=min(repeatCell,1.-repeatCell);
   vec2 panel=abs(fract(c)-.5);
   float trim=smoothstep(.0,.008,min(seam.x,seam.y));
   float grain=xjHash(floor(c))*.048;
   float along=abs(w.z);
   float height=mod(w.y+.003,4.59);
   float dirt=1.-.51*exp(-3.1*height)-.184*exp(-1.7*(4.59-height));
   float downlight=smoothstep(2.2,4.2,height)*pow(.5+.5*cos(w.x*2.51),5.);
   float fall=1.-smoothstep(5.,20.,along);
   float amount=(.241+fall*.192+.181*downlight+.082*n.y+grain+.052*n.x)*(.693+.307*trim)*dirt;
   amount*=.953+.051*cos(w.x*1.49);
   float points=pow(.5+.5*cos(w.x*2.6),9.)*pow(.5+.5*cos(w.z*2.86),9.);
   amount+=.092*points*max(0.,-n.y);
   outgoingLight=diffuseColor.rgb*vec3(1.12,1.058,.973)*amount+.084*outgoingLight;
  `})
 m.terrazzo=paint(diffuse({map:maps.concrete}),'shopping-arcade',U,{
  defs:reflectedSurface,
  map:`
   vec2 c=(xjWorld.xz-vec2(1591.,-2126.))/.902;
   vec2 cell=fract(c);vec2 d=min(cell,1.-cell);
   float seam=smoothstep(.001,.013,min(d.x,d.y));
   float variation=xjHash(floor(c))*.046;
   float vein=texture2D(map,c*.038).r;
   vec2 bay=abs(xjWorld.xz-vec2(1591.,-2126.));
   float accent=1.-smoothstep(.13,.144,min(abs(bay.y-3.55),abs(bay.y-9.17)));
   accent=max(accent,step(.83,abs(cos(bay.x*.796)))*(1.-smoothstep(.19,.211,abs(bay.y-3.02))));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.36,.237,.17),accent)*(.67+.162*seam+variation+.19*vein);
   diffuseColor.rgb*=1.-.41*smoothstep(12.24,15.05,bay.y);`,
  light:`
   vec3 e=normalize(cameraPosition-xjWorld);
   float sky=1.-smoothstep(3.,11.3,bay.y);
   float fresnel=pow(1.-clamp(e.y,0.,1.),3.);
   vec4 reflected=reflectedAt(xjWorld,vec2(.00015*(vein-.5)));
   float planar=reflected.a*(1.-smoothstep(.03,.22,abs(xjWorld.y-xjPlane.x)));
   float col=min(min(abs(bay.x-13.56),abs(bay.x-27.53)),min(min(abs(bay.x-1.96),abs(bay.x-43.4)),abs(bay.x-56.82)));
   float column=length(max(vec2(col,abs(bay.y-8.585))-vec2(.372,.415),vec2(0.)));
   float seat=min(abs(bay.x-5.1),min(abs(bay.x-30.),abs(bay.x-51.4)));
   float bench=length(max(vec2(seat,abs(bay.y-6.867))-vec2(1.254,.31),vec2(0.)));
   float edge=min(59.13-bay.x,14.51-bay.y);
   float stepEdge=length(max(abs(bay-vec2(20.64,5.64))-vec2(5.23,.877),vec2(0.)));
   float ao=(1.-.66*exp(-2.29*column))*(1.-.489*exp(-1.73*max(.0,edge)));
   ao*=1.-.52*exp(-1.74*stepEdge);
   if(xjWorld.y<5.)ao*=1.-.71*exp(-2.84*bench);
   float spotlight=cos(bay.x*1.34)*cos(bay.y*1.27);
   vec3 base=outgoingLight*.089+diffuseColor.rgb*vec3(.421,.407,.381)*(.59+sky*.352+.043*spotlight);
   vec2 sp=bay+e.xz*4.57/max(e.y,.005);
   vec2 grid=cos(sp*vec2(2.51,1.629));
   float spec=pow(max(0.,.5+.25*(grid.x+grid.y)),54.);
   outgoingLight=(base+reflected.rgb*planar*(.163+.276*fresnel)+.009*sky+.067*spec)*ao;
  `
 })
 m.terrazzo.userData.noCast=true
 m.courtSky=paint(basic(),'roof-lights',U,{light:`
   float rear=.5+.5*cos(xjWorld.z*.62);
   outgoingLight=diffuseColor.rgb*mix(vec3(1.57,1.58,1.63),vec3(.044,.061,.106),xjNight)*(.963+.081*rear);
  `})
 m.railing=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.126,roughness:.149,metalness:.62,envMapIntensity:1.483,depthWrite:false})
 m.railing.userData.noCast=true
 m.railing.userData.order=6
}
