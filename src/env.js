import {machineMaterials} from './pearMachine.js'
import {pearMaterials} from './pears.js'
import {plazaMaterials} from './mallArt.js'
import {inMall} from './mallWalk.js'
import {towerLED,towerProgram,plazaSpill,cornerGlow} from './mallLamps.js'
import {departmentArt} from './departmentArt.js'
import {shopArt} from './storeArt.js'
import {inXY} from './xinyuSite.js'
import {inFoyer} from './pictureHouse.js'
import {stationCeramic} from './coach.js'
import {textileWindows} from './tradeWindows.js'
import {twigs,flurry,falling,canopyColour} from './seasons.js'
import {position,daylight} from './sun.js'
import {glazedTiles,beams} from './enamel.js'
import {blossomMaterials} from './spring.js'
import {ground,grainMaterial} from './fields.js'
import {streetCode,StreetLights} from './streetlights.js'
import {headlampCode,LampOcclusion} from './headlamp.js'
import {fleetMaterial} from './fleet.js'
import {inRetail} from './concourse.js'
import {retailMaterials} from './retailArt.js'
import {inGallery} from './gallery.js'
import {inRinkHall} from './ice.js'
import * as T from 'three'
import {Finish} from './finish.js'
import {ContactMap} from './occlusion.js'
import {ShopReflection} from './windowReflection.js'
import {PlanarReflection,reflectedSurface} from './optics.js'
import {PI,TAU,cos,sin,abs,floor,round,clamp,mix,max,min,ease,damp,random} from './math.js'
import {hotelSigns} from './boulevard.js'
import {commercialArt,weave} from './commerce.js'
import {tex,canvas,useCompactAtlases} from './mesh.js'
import {imageFor,raster} from './delivery.js'
import {oldMaterials} from './oldMaterials.js'
import {lettering} from './lettering.js'
import {yardMaterial} from './brickwork.js'
import {homeMaterial} from './residences.js'
import {facadeMap,roofMap,vegetation,signage,streetPlates,shadowTex,glowTex,muralMap} from './paint.js'

export const WEATHER=['晴朗','多云','阵雨']
const SNOW=['晴朗','多云','飘雪']
export const PERIODS=['清晨','午后','黄昏','夜晚']
const skies=['afternoon','sunset','cloudy']
const imageNames=[...skies,'asphalt','meadow','concrete','satellite']
async function loadMaps(lite){
 const maps={}
 await Promise.all(imageNames.map(async name=>{
  const img=await imageFor(raster(name,name==='satellite'&&lite))
  const t=new T.Texture(img);t.needsUpdate=true;t.colorSpace=T.SRGBColorSpace
  if(name!=='satellite'){t.wrapS=T.RepeatWrapping;if(!skies.includes(name))t.wrapT=T.RepeatWrapping}
  t.anisotropy=name==='asphalt'?8:4
  maps[name]=t
 }))
 return maps
}
const common=`
varying vec3 xjWorld;
uniform float xjTime;
uniform float xjNight;
uniform float xjWet;
uniform float xjSpring;
uniform float xjAutumn;
uniform float xjWinter;
uniform float xjSnow;
uniform float xjLight;
uniform vec3 xjSun;
uniform vec4 xjCar;
uniform vec3 xjSky;
float xjHash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
`
const headlight='\n outgoingLight+=xjLamp(xjWorld,diffuseColor.rgb)+xjStreetLight(xjWorld,diffuseColor.rgb);\n'
// Fade a tree as a unit when the chase camera is caught in its branches.
// Mirrors and shadow maps continue to show the complete tree.
const crownVisibility=`
 xjTreeFade=1.;
 #ifdef USE_INSTANCING
  if(xjLens.w>0. && distance(cameraPosition,xjEye)<.17 && distance(base,cameraPosition)<45.){
   vec3 ray=xjLens.xyz-cameraPosition;
   vec2 rel=base.xz-cameraPosition.xz;
   float length2=dot(ray.xz,ray.xz);
   if(length2>.35){
    float t=clamp(dot(ray.xz,rel)/length2,0.,1.);
    float h=length(instanceMatrix[1].xyz);
    float y=(cameraPosition.y+t*ray.y-base.y)/max(1.,h);
    float reach=smoothstep(.127,.479,y)*(1.-smoothstep(.784,1.162,y));
    float r=.195+xjLens.w*(.31+.328*t)+h*(.018+.245*reach);
    float hit=length(rel-t*ray.xz);
    float inner=1.-smoothstep(.51*r,r,hit);
    float force=1.-smoothstep(.49,1.43,length(rel));
    float nearFocus=1.-smoothstep(.74,1.,t);
    float power=max(force,inner*nearFocus);
    xjTreeFade=1.-power*(1.-smoothstep(.99,1.18,y));
   }
  }
 #endif
`
const bark=`
 vec2 uv=xjWorld.xz*47.+sin(xjWorld.y*vec2(3.42,2.511))*.54;
 uv+=.447*vec2(sin(xjWorld.y*12.2),cos(xjWorld.y*18.31));
 vec2 st=floor(uv),blend=fract(uv);
 blend=blend*blend*(3.-2.*blend);
 float grain=mix(mix(xjHash(st),xjHash(st+vec2(1.,0.)),blend.x),
                 mix(xjHash(st+vec2(0.,1.)),xjHash(st+vec2(1.)),blend.x),blend.y);
 float pore=xjHash(floor(vec2(uv.x+uv.y,xjWorld.y*96.)));
 float moss=xjHash(floor(xjWorld.xz*9.+xjWorld.yy*3.));
 diffuseColor.rgb*=mix(.985,.663+.433*grain+.23*pore+.106*moss,1.-smoothstep(7.,21.,range));
`
function paint(mat,key,U,opts={}){
 mat.customProgramCacheKey=()=>key
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U)
  s.vertexShader=(opts.varying||'')+'varying vec3 xjWorld;uniform float xjTime;uniform float xjAutumn;uniform float xjWinter;uniform float xjSpring;\n'+s.vertexShader.replace('#include <project_vertex>',`
   ${opts.move||''}
   #ifdef USE_INSTANCING
    xjWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #else
    xjWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif
   #include <project_vertex>`)
  s.fragmentShader=common+(opts.head?headlampCode+streetCode:'')+(opts.varying||'')+(opts.defs||'')+'\n'+s.fragmentShader
  if(key==='grove'||key==='sakura'||key==='pearwood'){
   s.vertexShader='varying float xjTreeFade;uniform vec4 xjLens;uniform vec3 xjEye;\n'+s.vertexShader.replace('#include <project_vertex>',crownVisibility+'\n#include <project_vertex>')
   s.fragmentShader='varying float xjTreeFade;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
    if(xjTreeFade<.999 && xjTreeFade<=xjHash(floor(gl_FragCoord.xy)))discard;
    #include <alphatest_fragment>
   `)
  }
  if(opts.normal)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n'+opts.normal)
  if(opts.color)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',opts.color)
  if(opts.map)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',opts.map)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',(opts.light||'')+(opts.head?headlight:'')+'\n#include <opaque_fragment>')
 }
 return mat
}
export function buildMats(env,geo){
 const U=env.U,maps=env.maps,m={},vc={vertexColors:true,side:T.DoubleSide}
 const diffuse=(cfg={})=>new T.MeshLambertMaterial({...vc,...cfg})
 const basic=(cfg={})=>new T.MeshBasicMaterial({...vc,...cfg})
 const overlay=(mat,f=-1,order=1)=>{mat.polygonOffset=true;mat.polygonOffsetFactor=f;mat.polygonOffsetUnits=f;mat.userData.noCast=true;mat.userData.order=order;return mat}
 m.fleet=fleetMaterial(env)
 m.solid=paint(diffuse(),'streets',U,{head:true})
 m.fiber=paint(diffuse(),'tailor',U,{head:true,varying:'varying vec3 xjThread; varying float xjFinish;',move:'xjThread=position; xjFinish=max(0.,-uv.x);',light:`
   vec2 yarn=vec2(xjThread.x+xjThread.z*.43,xjThread.y-xjThread.z*.34);
   float lod=1.-smoothstep(.0011,.0036,max(fwidth(yarn.x),fwidth(yarn.y)));
   vec3 eye=normalize(vViewPosition);
   float fresnel=pow(1.-abs(dot(normal,eye)),3.);
   float shine=max(0.,dot(normal,normalize(eye+vec3(-.49,.83,.41))));
   float bright=1.-xjNight;
   vec3 pigment=diffuseColor.rgb;
   if(xjFinish<.5){
    float weave=sin(yarn.x*2270.)*sin(yarn.y*2160.)*.082+(xjHash(floor(yarn*473.))-.5)*.14;
    outgoingLight*=1.+weave*lod;
    outgoingLight+=pigment*((.135+.207*fresnel)*bright+.019);
    outgoingLight+=vec3(.48,.57,.66)*pow(shine,13.)*.022*bright;
   }else if(xjFinish<1.5){
    // Warm, soft fill under the peak of the cap. No fabric noise on skin.
    outgoingLight+=pigment*vec3(1.05,.86,.78)*(.155*bright+.026);
    outgoingLight+=vec3(1.,.78,.62)*(.006+.03*bright)*pow(shine,19.);
    outgoingLight+=vec3(.118,.043,.017)*bright*fresnel;
   }else if(xjFinish<2.5){
    float grain=xjHash(floor(yarn*675.+sin(yarn.yx*407.)))-.5;
    outgoingLight*=1.+grain*.224*lod;
    outgoingLight+=pigment*(.096*bright+.021);
    outgoingLight+=vec3(1.,.85,.62)*(.016+.076*bright)*(pow(shine,26.)+.68*fresnel);
   }else if(xjFinish<4.5){
    float spec=xjFinish<3.5?.69:.27;
    outgoingLight+=pigment*(.199+.167*fresnel);
    outgoingLight+=vec3(1.,.954,.89)*spec*(.099+.901*bright)*(pow(shine,74.)+.24*fresnel);
   }else if(xjFinish<5.5){
    float strand=xjHash(floor(yarn*vec2(1012.,69.)))-.5;
    outgoingLight*=1.+strand*lod*.176;
    outgoingLight+=vec3(.043,.038,.038)*(.18+.82*bright)*(.46*fresnel+pow(shine,13.));
   }else outgoingLight+=pigment*(.078*bright+.017);
  `})
 // Rest-space curls stay on the coat as the ears and legs swing. Fade
 // fine highlights before the hairs become smaller than a screen pixel.
 m.pelt=paint(diffuse(),'fur',U,{head:true,varying:'varying vec4 xjDog; varying float xjStrand;',move:'xjDog=vec4(position,-uv.x);xjStrand=uv.y;',light:`
   vec3 view=normalize(vViewPosition);
   float rim=pow(clamp(1.-abs(dot(normal,view)),0.,1.),2.7);
   float bright=1.-xjNight;
   if((xjDog.w>.5&&xjDog.w<1.5)||xjDog.w>3.5){
    vec3 f=xjDog.xyz*208.;
    float lod=1.-smoothstep(.46,2.33,length(fwidth(f)));
    vec3 waves=sin(f+1.16*cos(f.zxy*.68)+.65*sin(f.yzx*1.46));
    float curl=dot(waves.xyz,waves.yzx)*.36;
    vec2 line=vec2(f.x-.44*f.y+.65*f.z,f.y+.58*f.z)+waves.xz*.72;
    float lock=cos(3.91*line.x+1.9*sin(line.y*2.4)+curl);
    float fibre=xjHash(floor(line*vec2(4.7,2.7)))-.5;
    float variation=.345*curl+.126*lock+.347*fibre;
    if(xjDog.w>3.5){
     float along=xjDog.w-4.;
     float strand=xjStrand+.097*sin(7.1*along+xjStrand*3.54);
     float hairs=sin(strand*23.+sin(strand*35.)*.75);
     if(abs(strand)>.84-.056*hairs||along>.81+.144*hairs)discard;
     variation+=.24*hairs;
     outgoingLight=mix(outgoingLight,diffuseColor.rgb*(.122+.804*bright),.23);
    }
    outgoingLight*=1.+lod*variation;
    outgoingLight+=diffuseColor.rgb*((.091+(.295+.072*lod*fibre)*rim)*bright+.022);
   }else if(xjDog.w>2.5){
    vec2 st=vec2(xjDog.x+xjDog.z*.69,xjDog.y+xjDog.z*.33)*vec2(968.,1134.);
    float detail=1.-smoothstep(.88,4.,max(fwidth(st.x),fwidth(st.y)));
    float rib=cos(st.x+.73*sin(st.y)*sin(st.x*.5));
    float yarn=xjHash(floor(st*1.21))-.5;
    outgoingLight*=1.+(.118*rib+.18*yarn)*detail;
    outgoingLight+=diffuseColor.rgb*(.088*bright+.031+.147*rim);
   }else if(xjDog.w>1.5){
    vec3 ref=reflect(-view,normal);
    float glint=pow(max(0.,dot(ref,normalize(vec3(-.45,.63,.62)))),33.);
    outgoingLight+=vec3(.71,.81,.91)*(.063*glint+.024*rim+.009*max(0.,ref.y))*(.31+.69*bright);
   }
  `})
 m.hall=basic({toneMapped:false})
 m.exhibitWall=paint(diffuse(),'exhibit_wall',U,{
  light:`
   vec2 d=xjWorld.xz-vec2(5099.9,-1967.4);
   vec2 q=vec2(.99351*d.x-.11375*d.y,.11375*d.x+.99351*d.y);
   float ht=xjWorld.y-.38;
   float along=abs(q.x)>17.?q.y:q.x;
   float cones=pow(max(0.,cos(along*1.231)),2.)*exp(-.67*abs(ht-3.));
   float band=.455+.14*smoothstep(0.,2.5,ht)+.19*cones;
   float lattice=(.5+.5*cos(q.x*.75))*(.66+.34*cos(q.y*.75));
   if(ht<.34)band+=.24*lattice;
   outgoingLight=diffuseColor.rgb*band*vec3(1.24,1.09,.961);
  `
 })
 m.fabric=paint(diffuse(),'fabric',U,{light:`
  if(!gl_FrontFacing){
   float w=.5+.5*cos(xjWorld.z*1.446+.14*xjWorld.x);
   outgoingLight=mix(vec3(.38,.49,.63),vec3(.91,.95,1.),w*.37+.34*abs(normal.y));
  }else{
   float w=pow(.5+.5*cos(xjWorld.z*1.446+.14*xjWorld.x),23.);
   outgoingLight*=1.-.132*w;
   outgoingLight+=vec3(.066,.11,.16)*(.72+.6*xjNight);
  }`})
 m.ice=paint(basic(),'ice',U,{light:`
   vec2 st=xjWorld.xz-vec2(1920.,-391.);
   vec3 v=normalize(cameraPosition-xjWorld);
   float f=max(.0,1.-v.y);
   float streak=0.;
   for(int j=0;j<5;j++){
     float q=float(j);
     float u=length(st+29.*vec2(cos(9.*q),sin(23.*q)))*3.;
     streak+=smoothstep(.967,1.,sin(u*6.283))*.011;
   }
   vec2 lit=st+12.4*v.xz/max(.004,v.y);
   float lamps=exp(-.44*((abs(lit.x)-13.08)*(abs(lit.x)-13.08)))*(.66+.32*cos(lit.y*1.023));
   outgoingLight=diffuseColor.rgb*(.866+.024*sin(st.x*.74+st.y*.16)-streak)+.054*pow(f,3.)+vec3(.16,.22,.26)*lamps;
  `})
 m.ice.userData.noCast=true
 m.promenade=overlay(paint(diffuse({map:maps.concrete}),'boulevard',U,{
  head:true,
  map:`
   vec3 stone=texture2D(map,vMapUv).rgb;
   float grain=(dot(stone,vec3(.287,.604,.109))-.266)*.78;
   vec2 tile=vec2(xjWorld.x+.01213*xjWorld.z,xjWorld.z-.01213*xjWorld.x)*vec2(1.395,1.36);
   float edge=min(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5));
   float lines=(1.-smoothstep(.002,.013,edge))*(1.-smoothstep(12.,32.,length(xjWorld-cameraPosition)));
   diffuseColor.rgb*=vec3(.864+grain+(.058*xjHash(floor(tile+.5)))-.307*lines);
   diffuseColor.rgb*=mix(1.,.67,xjWet);`,
  light:`
   vec2 w=vec2(mod(xjWorld.x-1140.+3.56,7.12)-3.56,abs(xjWorld.z+1658.6-.01213*(xjWorld.x-1125.9))-10.438);
   outgoingLight+=diffuseColor.rgb*xjNight*exp(-dot(w,w)*.336)*vec3(.386,.227,.076);`
 }),-1,1)
 m.fruit=diffuse();m.fruit.userData.noCast=true
 m.detail=diffuse();m.detail.userData.noCast=true
 m.distant=diffuse();m.distant.userData.noCast=true
 m.solar=paint(diffuse(),'pv-glass',U,{light:`
   vec3 view=normalize(cameraPosition-xjWorld);
   float glint=pow(clamp(dot(view,normalize(vec3(.52,.577,.623))),0.,1.),19.);
   outgoingLight=diffuseColor.rgb*.546+outgoingLight*.267+vec3(.096,.116,.139)*glint*(1.-xjNight);
  `})
 m.metal=new T.MeshStandardMaterial({...vc,roughness:.32,metalness:.55,envMapIntensity:.67})
 m.gilt=paint(new T.MeshStandardMaterial({...vc,roughness:.244,metalness:.74,envMapIntensity:1.18}),'golden_deer',U,{
  light:`
   float lamp=dot(normalize(vec3(.17,-.71,.31)),normal);
   outgoingLight+=diffuseColor.rgb*xjNight*(.31+.37*max(lamp,0.)) * vec3(1.37,1.04,.77);`
 })
 m.sport=overlay(paint(diffuse({map:maps.concrete}),'court',U,{head:true,defs:reflectedSurface,map:`
   float d=length(cameraPosition-xjWorld);
   vec3 sampleFloor=texture2D(map,xjWorld.xz*.194).rgb;
   float grain=(xjHash(floor(xjWorld.xz*117.9))-.5)*.23*(1.-smoothstep(7.,23.,d));
   diffuseColor.rgb*=.925+grain+.39*dot(sampleFloor,vec3(.33));
 `,light:`
   vec2 b=abs(xjWorld.xz-vec2(1706.04,2497.78))-vec2(20.64,12.77);
   float wash=exp(-dot(b,b)*.0062);
   outgoingLight+=diffuseColor.rgb*xjNight*(.081+wash*.428);
   if(xjWet>.11){
    vec4 skyImage=reflectedAt(xjWorld,vec2(0.,.0011));
    outgoingLight=mix(outgoingLight*.78,skyImage.rgb*vec3(.73,.81,.87),skyImage.a*xjWet*.136);
   }
 `}),-.63,1)
 m.clearBoard=new T.MeshStandardMaterial({...vc,transparent:true,opacity:.316,depthWrite:false,roughness:.233,metalness:.54})
 m.clearBoard.userData.noCast=true
 m.chain=diffuse({map:tex(canvas(128,128,c=>{
  c.strokeStyle='#ffffff';c.lineWidth=1.13;c.beginPath()
  for(let i=0;i<=128;i+=8){c.moveTo(i,0);c.lineTo(i,128);c.moveTo(0,i);c.lineTo(128,i)}
  c.stroke()
 }),true),transparent:true,depthWrite:false,opacity:.891})
 m.chain.userData.noCast=true
 m.ceramic=diffuse({map:stationCeramic(false)})
 m.redPavers=diffuse({map:stationCeramic(true)})
 m.granite=paint(diffuse({map:maps.concrete}),'plinth',U,{
  map:`
   float grain=dot(texture2D(map,xjWorld.xz*.21+xjWorld.yy*.34).rgb,vec3(.29,.55,.16))-.285;
   diffuseColor.rgb*=1.06+.49*grain;`,
  light:`
   vec2 dx=xjWorld.xz-vec2(455.7,-5775.7);
   outgoingLight+=diffuseColor.rgb*vec3(1.18,.99,.72)*xjNight*(.053+.54*exp(-.61*dx.x*dx.x));`
 })
 m.glass=new T.MeshStandardMaterial({...vc,roughness:.17,metalness:.79,envMapIntensity:1.21})
 m.roof=paint(diffuse({map:roofMap()}),'townRoof',U,{color:`
  #include <color_fragment>
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.785,.89),xjSnow*.86);
 `})
 m.glaze=paint(diffuse({map:glazedTiles()}),'ceramic',U,{light:'outgoingLight+=diffuseColor.rgb*(.054+xjNight*.16);',head:true})
 m.beam=paint(diffuse({map:beams()}),'paintedBeam',U,{light:'outgoingLight+=diffuseColor.rgb*(.26+xjNight*.41);',head:true})
 m.siding=diffuse({map:maps.concrete})
 m.paving=overlay(paint(diffuse({map:maps.concrete}),'paving',U,{head:true,defs:reflectedSurface,color:`
  #include <color_fragment>
  if(xjSnow>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.69,.761),xjSnow*smoothstep(.11,.64,diffuseColor.g+.14));
 `,light:`
  vec2 p=xjWorld.xz;
  float groove=min(abs(fract(p.x*.89)-.5),abs(fract(p.y*1.35)-.5));
  float joint=(1.-smoothstep(.001,.017,groove))*(1.-smoothstep(15.,45.,length(cameraPosition-xjWorld)));
  outgoingLight*=1.-joint*.27;
  ${plazaSpill}
  if(xjWet>.12){
   float splat=xjHash(floor(xjWorld.xz*38.));
   vec4 skyImage=reflectedAt(xjWorld,vec2(0.,(splat-.5)*.036));
   float en=1.-max(0.,normalize(cameraPosition-xjWorld).y);
   outgoingLight=mix(outgoingLight*.74,skyImage.rgb*vec3(.73,.79,.83),skyImage.a*xjWet*pow(en,2.)*.54);
  }
  `}),-.013,0)
 m.gardenPath=overlay(paint(diffuse({map:maps.concrete}),'gardenPath',U,{head:true,map:`
   vec3 sand=texture2D(map,vMapUv).rgb;
   float fleck=xjHash(floor(xjWorld.xz*105.));
   float wear=xjHash(floor(xjWorld.xz*8.1));
   diffuseColor.rgb*=(.467+1.393*sand+.174*fleck+.041*wear)*(1.-xjWet*.39);
  `,color:`
   #include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.71,.81),xjSnow*.82);
  `}),-1,1)
 m.bolts=textileWindows(paint,U,diffuse)
 m.homes=homeMaterial(paint,diffuse,U)
 m.yards=yardMaterial(paint,diffuse,U)
 m.walls=paint(diffuse({map:facadeMap()}),'facades',U,{
  map:`
   float idx=floor(vMapUv.x/128.);
   vec2 coord=vec2(vMapUv.x-idx*128.,vMapUv.y);
   vec2 local=fract(coord)*.992+.004;
   vec2 tile=vec2(mod(idx,4.),3.-floor(idx/4.));
   vec4 wall=textureGrad(map,(tile+local)*.25,dFdx(coord)*.25,dFdy(coord)*.25);
   diffuseColor*=wall;`,
  light:`
   float windowGlass=smoothstep(.008,.062,wall.b-wall.r);
   vec3 ref=reflect(normalize(-vViewPosition),normal);
   vec3 refWorld=(vec4(ref,0.)*viewMatrix).xyz;
   float sky=smoothstep(-.3,.34,refWorld.y);
   outgoingLight+=windowGlass*sky*xjSky*(1.-xjNight)*.22;
   float room=xjHash(floor(coord*4.)+floor(vMapUv.x/128.)+floor(xjWorld.y*.008));
   float light=smoothstep(.62,.66,room);
   vec3 windowLamp=mix(vec3(1.,.61,.28),vec3(.85,.94,1.),step(.91,room));
   outgoingLight+=xjNight*windowGlass*light*windowLamp*(wall.b*3.2+.16);
   `,head:true})
 oldMaterials(m,paint,diffuse,U)
 const type=lettering()
 m.engraved=overlay(diffuse({map:type,alphaTest:.255}),-3,4)
 m.letter=paint(diffuse({map:type,alphaTest:.44}),'localType',U,{light:'outgoingLight+=diffuseColor.rgb*(.24+xjNight*1.94);',head:true})
 m.letterBack=diffuse({map:type,alphaTest:.44})
 m.letter.userData.noCast=m.letterBack.userData.noCast=true
 // Soft spill from narrow architectural lights. The beam width is in
 // world metres to keep a subpixel light legible behind the camera car.
 m.displayGlass=overlay(paint(basic({map:maps.concrete,depthWrite:false,transparent:true,blending:T.AdditiveBlending}),'windowDisplay',U,{map:' ',light:cornerGlow}),-1,3)
 m.mast=overlay(paint(basic({map:maps.concrete,depthWrite:false,transparent:true,blending:T.AdditiveBlending,side:T.FrontSide}),'towerRibs',U,{map:' ',defs:towerProgram,light:towerLED}),-1,4)
 m.halo=overlay(paint(basic({map:maps.concrete,depthWrite:false,transparent:true,blending:T.AdditiveBlending}),'facadeHalo',U,{map:`
   float u=abs(vMapUv.x-.5)*2.;
   float beam=exp(-6.*u*u)+.73*exp(-16.*u);
   diffuseColor.a*=xjNight*(beam*.69+.28*(1.-u));
  `}),-2,4)
 m.wash=overlay(paint(diffuse(),'wallWash',U,{light:'outgoingLight=vec3(1.)*diffuseColor.rgb*xjNight*1.21; diffuseColor.a*=xjNight*.78;'}),-2,3)
 m.wash.transparent=true;m.wash.depthWrite=false;m.wash.blending=T.AdditiveBlending;m.wash.userData.noCast=true
 m.hotelSigns=paint(diffuse({map:hotelSigns(),alphaTest:.344}),'hotelSigns',U,{light:'outgoingLight+=diffuseColor.rgb*(.29+xjNight*2.11);',head:true})
 m.hotelSigns.userData.noCast=true
 const artwork=commercialArt()
 m.weave=paint(diffuse({map:weave(),alphaTest:.423}),'atriumRibs',U,{light:`
   float fromRoof=smoothstep(7.,28.,xjWorld.y);
   float bay=pow(max(0.,cos((xjWorld.z+2126.)*.07020)),3.);
   float apron=.038+.256*bay+.126*fromRoof;
   outgoingLight+=xjNight*diffuseColor.rgb*mix(vec3(.54,.88,1.24),vec3(1.14,.88,.72),fromRoof)*apron;
  `,head:true})
 m.weave.userData.depthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.weave.map,alphaTest:.42,side:T.DoubleSide})
 m.xyPoster=paint(diffuse({map:departmentArt()}),'xyPoster',U,{light:'outgoingLight+=diffuseColor.rgb*(.156+xjNight*.612);',head:true})
 m.screenArt=paint(diffuse({map:shopArt()}),'beiguo',U,{light:'outgoingLight+=diffuseColor.rgb*(.524+xjNight*.476);',head:true})
 m.print=paint(diffuse({map:artwork,alphaTest:.335}),'localStorefront',U,{light:'outgoingLight+=diffuseColor.rgb*(.19+xjNight*1.21);',head:true})
 m.facadeAd=paint(diffuse({map:artwork,alphaTest:.32}),'plazaPanels',U,{light:`
   float lamp=smoothstep(.038,.728,xjNight);
   float bright=.21+lamp*2.08;
   outgoingLight+=bright*(diffuseColor.rgb+lamp*sqrt(diffuseColor.rgb)*.182);
  `,head:true})
 m.shopGlass=paint(diffuse({map:artwork,alphaTest:.335}),'glassDecal',U,{light:'outgoingLight+=diffuseColor.rgb*(.274+xjNight*1.28);',head:true})
 m.backletter=diffuse({map:artwork,alphaTest:.353})
 m.pane=paint(diffuse(),'rooms',U,{light:'outgoingLight+=vec3(1.,.68,.34)*diffuseColor.rgb*xjNight*1.58;'})
 m.street=paint(diffuse({map:streetPlates(geo)}),'street',U,{light:'outgoingLight+=diffuseColor.rgb*(.104+xjNight*.69);',head:true})
 m.sign=paint(diffuse({map:signage()}),'shops',U,{light:'outgoingLight+=diffuseColor.rgb*(.10+xjNight*1.27);',head:true})
 m.art=paint(diffuse({map:muralMap()}),'art',U,{light:'outgoingLight+=diffuseColor.rgb*(.23+xjNight*.65);'})
 m.road=overlay(paint(diffuse({map:maps.asphalt}),'asphalt',U,{head:true,defs:reflectedSurface,
  map:`
   vec2 p=xjWorld.xz;
   vec3 large=texture2D(map,p*.042).rgb,mid=texture2D(map,p*.192).rgb;
   vec3 small=texture2D(map,p*.91).rgb;
   float g=dot(large*.51+mid*.33+small*.16,vec3(.31,.58,.11));
   float fade=smoothstep(20.,125.,length(cameraPosition-xjWorld));
   diffuseColor.rgb*=mix(vec3(g*.9,g*.945,g*1.015),vec3(.147,.153,.161),fade*.28);
   diffuseColor.rgb*=1.-xjWet*.42;
   if(xjSnow>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.61,.68,.73),xjSnow*(.063+.21*smoothstep(.104,.249,large.g*.75+mid.g*.25)));`,
  light:`
   vec3 E=normalize(cameraPosition-xjWorld);
   vec3 R=reflect(-E,vec3(0.,1.,0.));
   float horizon=pow(1.-max(0.,E.y),6.);
   float spec=pow(max(0.,dot(R,xjSun)),23.);
   float wetSpot=smoothstep(.09,.234,large.g);
   outgoingLight+=(.025+xjWet*(.11+wetSpot*.18))*horizon*xjSky;
   outgoingLight+=vec3(1.,.8,.52)*spec*(.054+xjWet*.38)*(1.-xjNight);
   outgoingLight+=vec3(.019,.015,.011)*xjNight;
   if(xjWet>.12){
    vec2 disto=vec2(small.g-small.r,(small.g-.15)*.41+(mid.g-.16)*.28)*vec2(.088,.66);
    vec4 skyImage=reflectedAt(xjWorld,disto);
    float gg=pow(max(.0,1.-E.y),3.);
    vec3 lampGlint=xjLightField(xjWorld-E*(3.91+small.g*4.71));
    skyImage.rgb+=lampGlint*(.053+.231*wetSpot*pow(gg,2.));
    float pool=.21+smoothstep(.053,.181,mid.g*.2+large.g*.8)*.55;
    skyImage.rgb*=mix(vec3(.76,.85,.97),vec3(1.57,1.39,1.24),xjNight);
    outgoingLight=mix(outgoingLight*.72,skyImage.rgb,(.18+.82*gg)*pool*skyImage.a*xjWet);
   }
  `}),-1,1)
 m.path=overlay(diffuse({map:maps.concrete}),-1.5,2)
 m.paint=overlay(paint(diffuse(),'markings',U,{head:true,light:'outgoingLight+=diffuseColor.rgb*(.036+.11*xjNight);'}),-2.4,3)
 m.curb=overlay(paint(diffuse({map:maps.meadow}),'verge',U,{map:`
   float flecks=texture2D(map,xjWorld.xz*.28).g;
   diffuseColor.rgb*=clamp(.668+flecks*1.487,.7,1.42);
  `,color:`
   #include <color_fragment>
   if(vColor.g>vColor.b*1.46&&vColor.r<vColor.g*1.31){
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.21,.686,.48),xjWinter+.611*xjAutumn);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.695,.797)*(.777+flecks*.84),xjSnow*.957);
   }
  `}),-1.8,2)
 m.shadow=overlay(basic({map:shadowTex(),transparent:true,depthWrite:false,opacity:.74}),-2.9,4)
 m.pool=overlay(basic({map:m.shadow.map,transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending}),-3.3,5)
 m.on=basic({toneMapped:false})
 m.light=basic({toneMapped:false})
 m.glow=basic({map:glowTex(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.02,toneMapped:false})
 m.glow.userData.order=7
 m.markGlow=m.glow.clone();m.markGlow.opacity=.97
 const drop=tex(canvas(64,64,c=>{
  const f=c.createRadialGradient(28,22,3,32,32,30)
  f.addColorStop(0,'#f5ffff');f.addColorStop(.52,'#b4ebf6ee');f.addColorStop(.78,'#c8effac0');f.addColorStop(1,'#caebee00')
  c.fillStyle=f;c.fillRect(0,0,64,64)
 }))
 m.spray=new T.PointsMaterial({size:.135,sizeAttenuation:true,map:drop,color:0xe4faff,opacity:.74,transparent:true,depthWrite:false,toneMapped:false})
 m.mark=basic({transparent:true,opacity:.89,depthWrite:false,toneMapped:false})
 m.mark.userData.order=6
 const tree=vegetation()
 m.leaves=paint(diffuse({map:tree.leaf,alphaTest:.43}),'trees',U,{color:`
   #include <color_fragment>
   diffuseColor.rgb*=mix(vec3(1.),vec3(.74,.646,.742),xjAutumn*.74+xjWinter);
   if(xjSnow>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.674,.76),xjSnow*smoothstep(.184,.357,vColor.g)*.83);`,move:`
   transformed.x+=.085*sin(xjTime*1.52+position.x*.47+position.z*.29+position.y*.83);`,light:'outgoingLight+=diffuseColor.rgb*(.12-.075*xjNight);'})
 m.leaves.userData.depthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tree.leaf,alphaTest:.54,side:T.DoubleSide})
 const sway=`
  #ifdef USE_INSTANCING
   vec3 base=(modelMatrix*instanceMatrix[3]).xyz;
   float w=xjTime*1.73+base.x*.26+base.z*.19;
   float amount=smoothstep(.22,.97,position.y);
   transformed.x+=(.011*sin(w)+.005*sin(w*1.92+position.x*7.82))*amount;
   transformed.z+=.0042*sin(w*1.8+position.z*3.1)*amount;
  #endif
 `
 m.canopy=paint(diffuse({map:tree.leaf,alphaTest:.36}),'grove',U,{
  varying:'varying float xjTree;\n',
  move:sway+`
   xjTree=fract(sin(dot(base.xz,vec2(11.273,9.156)))*425.17);
  `,
  color:canopyColour,
  map:`
   bool timber=vMapUv.x<.002 && vMapUv.y<.002;
   vec4 swatch=texture2D(map,vMapUv);
   float range=length(cameraPosition-xjWorld);
   if(!timber){
    diffuseColor.rgb*=swatch.rgb*1.18;
    diffuseColor.a*=swatch.a+min(swatch.a*1.4,smoothstep(32.,181.,range)*.18);
   }else{
    ${bark}
   }`,
  normal:'if(!timber)normal*=faceDirection;',
  light:`
   if(!timber){
    float scatter=pow(max(0.,dot(normalize(xjWorld-cameraPosition),xjSun)),4.);
    outgoingLight+=diffuseColor.rgb*(.126+.56*scatter*vec3(1.32,1.,.53))*(1.-xjNight);
   }`})
 const shade=m.canopy.userData.depthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tree.leaf,alphaTest:.39,side:T.DoubleSide})
 shade.customProgramCacheKey=()=>'wind'
 shade.onBeforeCompile=s=>{
  s.uniforms.xjTime=U.xjTime
  s.vertexShader='uniform float xjTime;\n'+s.vertexShader.replace('#include <project_vertex>',sway+'\n#include <project_vertex>')
 }
 blossomMaterials(m,U,diffuse,paint,tree,sway,bark)
 m.fall=falling(U)
 let branches
 m.climate=season=>{
  if(season===3&&!branches)branches=twigs()
  U.xjAutumn.value=+(season===2);U.xjWinter.value=+(season===3)
  m.setSpring(season===1,season===3?branches:null)
  m.fall.visible=season===2
  m.petal.visible=season===1
  m.fruit.visible=season===0
  m.canopy.map=shade.map=season===3?branches:tree.leaf
 }
 m.crop=grainMaterial(diffuse,paint,U)
 m.grass=paint(diffuse({map:tree.blades,alphaTest:.48}),'fields',U,{color:`
   #include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.g*vec3(1.14,.674,.246),.59*xjAutumn+xjWinter);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.75,.78),xjSnow*.65);`,move:'transformed.x+=uv.y*.115*sin(xjTime*1.8+position.x+position.z*.8);',light:'outgoingLight+=diffuseColor.rgb*(.13-.08*xjNight);'})
 m.grass.userData.noCast=true
 m.ground=paint(diffuse({map:maps.satellite,vertexColors:false}),'terrain',U,ground(geo,U,maps))
 m.ground.userData.noCast=true
 m.park=overlay(paint(diffuse({map:maps.meadow}),'green',U,{color:`
   #include <color_fragment>
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.g*vec3(1.236,.81,.32),.52*xjAutumn+.91*xjWinter);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.82,.9)*(.91+.39*c),xjSnow*.84);`,map:'vec3 cover=texture2D(map,vMapUv).rgb; float c=dot(cover,vec3(.27,.62,.11)); diffuseColor.rgb*=mix(vec3(c),cover,.19)*vec3(1.76,1.21,1.13)+vec3(.083,.134,.055);',light:'outgoingLight+=vec3(.003,.007,.002);'}),0,0)
 m.water=overlay(paint(diffuse({map:maps.meadow}),'water',U,{defs:reflectedSurface,
  map:`
   vec2 p=xjWorld.xz;float t=xjTime;
   float wave=sin(dot(p,vec2(.41,3.32))+t*1.36+2.4*sin(p.x*.48+t*.3))*.42+sin(p.x*1.03-p.y*1.87+t*.56)*.25;
   vec2 ripple=texture2D(map,p*.062+vec2(t*.007,t*.012)).rg-.21;
   vec3 viewDir=normalize(cameraPosition-xjWorld);
   float shallow=step(.106,vColor.r-vColor.b);
   float agitation=1.-.46*shallow;
   vec3 up=normalize(vec3((wave*.053+ripple.x*.22)*agitation,1.,(wave*.113+ripple.y*.21)*agitation));
   vec3 reflected=reflect(-viewDir,up);
   float fres=pow(1.-max(0.,dot(viewDir,up)),3.);
   float spec=pow(max(0.,dot(reflected,xjSun)),130.);
   diffuseColor.rgb=mix(vec3(.025,.154,.156),vec3(.138,.141,.109),shallow)+.018*wave*agitation;`,
  light:`
   float atten=mix(.96,.135,smoothstep(4.,43.,cameraPosition.y-xjWorld.y));
   vec4 reflectedWater=reflectedAt(xjWorld,vec2(up.x,up.z)*vec2(.134,.42)*atten);
   vec3 surfaceImage=mix(xjSky*.92,reflectedWater.rgb,reflectedWater.a);
   outgoingLight=mix(outgoingLight,surfaceImage*vec3(.70,.87,.89),.265-shallow*.129+fres*.666);
   outgoingLight+=vec3(1.,.73,.38)*spec*3.8*(1.-xjNight);
   outgoingLight+=.029*vec3(.55,.69,.81)*max(0.,wave);`}),-1.4,1)
 retailMaterials(m,paint,diffuse,basic,U,maps)
 plazaMaterials(m,paint,diffuse,basic,U,maps)
 pearMaterials(m,paint,basic,diffuse,U)
 machineMaterials(m,basic)
 return m
}

const skyVS=`
 varying vec3 dir;
 void main(){
 dir=position;
 vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_Position=clip.xyww;
 }`
const skyFS=`
 varying vec3 dir;
 uniform sampler2D blueSky;
 uniform sampler2D greySky;
 uniform sampler2D goldenSky;
 uniform vec3 xjSun;
 uniform vec3 xjSky;
 uniform float xjTime;
 uniform float xjNight;
 uniform float xjWet;
 uniform float xjCloud;
 uniform float xjGold;
 float star(vec2 xy){return fract(sin(dot(xy,vec2(143.917,32.153)))*43758.238);}
 void main(){
 vec3 d=normalize(dir);
 float lon=atan(d.z,d.x),sunlon=atan(xjSun.z,xjSun.x);
 float u=(lon-sunlon)*.15915494+.595+.00015*xjTime;
 float v=.51+asin(max(.0,d.y))*.31831;
 // At the west meridian atan jumps by 2π. Wrap only the longitude
 // derivatives to prevent a row of quads sampling the coarsest mip.
 vec2 uv=vec2(u,v),gx=dFdx(uv),gy=dFdy(uv);
 gx.x-=floor(gx.x+.5);gy.x-=floor(gy.x+.5);
 vec3 day=textureGrad(blueSky,uv,gx,gy).rgb;
 vec3 grey=textureGrad(greySky,uv+vec2(-.08,.008),gx,gy).rgb;
 vec3 dusk=textureGrad(goldenSky,uv,gx,gy).rgb;
 float horizon=exp(-max(0.,d.y)*5.2);
 vec3 tinted=mix(vec3(.069,.245,.56),vec3(.86,.758,.588),horizon);
 vec3 sky=mix(tinted,day*.83,.60);
 float glow=pow(max(0.,dot(d,xjSun)),6.);
 vec3 warm=mix(vec3(.125,.30,.53),vec3(.94,.51,.255),horizon);
 warm=mix(warm,dusk*vec3(1.21,.755,.53),.36+.16*glow);
 sky=mix(sky,warm,xjGold*.88);
 sky=mix(sky,grey*vec3(.68,.72,.8),xjCloud*.86);
 sky+=vec3(1.,.76,.46)*(glow*.24+pow(glow,25.)*1.6+smoothstep(.99965,.99993,dot(d,xjSun))*4.)*(1.-xjCloud);
 vec3 night=mix(vec3(.004,.012,.036),vec3(.084,.087,.119),horizon);
 vec2 p=vec2(lon,asin(d.y))*260.;float sv=star(floor(p));
 night+=smoothstep(.9977,1.,sv)*(1.-smoothstep(.0,.33,length(fract(p)-.5)))*.64*(1.-horizon)*(1.-xjCloud);
 float moon=max(0.,dot(d,normalize(vec3(.55,.42,-.27))));
 night+=vec3(.73,.82,1.)*(.3*pow(moon,118.)+smoothstep(.99936,.99949,moon)*1.2)*(1.-xjCloud*.78);
 sky=mix(sky,night,xjNight);
 sky=mix(xjSky,sky,smoothstep(.002,.128,d.y)+glow*.65*(1.-xjNight)*(1.-smoothstep(.002,.128,d.y))*smoothstep(-.012,.037,d.y));
 gl_FragColor=vec4(sky,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
export class Environment{
 static async init(canvasEl,geo,lite=false){
  const maps=await loadMaps(lite)
  return new Environment(canvasEl,maps,geo,lite)
 }
 constructor(canvasEl,maps,geo,lite=false){
  this.maps=maps;this.geo=geo;this.lite=lite
  useCompactAtlases(lite)
  this.renderer=new T.WebGLRenderer({canvas:canvasEl,antialias:!lite,alpha:false,powerPreference:lite?'default':'high-performance',preserveDrawingBuffer:false})
  const r=this.renderer
  r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  this.scene=new T.Scene()
  this.scene.fog=new T.FogExp2(0xa9c4d5,.0015)
  this.camera=new T.PerspectiveCamera(56,1,.19,5400)
  this.camera.rotation.order='YXZ'
  this.U={
   xjEvening:{value:0},xjLens:{value:new T.Vector4()},xjEye:{value:new T.Vector3()},xjTime:{value:0},xjSpring:{value:0},xjAutumn:{value:0},xjWinter:{value:0},xjSnow:{value:0},xjNight:{value:0},xjWet:{value:0},xjLight:{value:0},xjSun:{value:new T.Vector3()},xjCar:{value:new T.Vector4()},xjSky:{value:new T.Color()},xjCloud:{value:0},xjGold:{value:0},
   blueSky:{value:maps.afternoon},greySky:{value:maps.cloudy},goldenSky:{value:maps.sunset}
  }
  this.sky=new T.Mesh(new T.SphereGeometry(4000,40,22),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:this.U,vertexShader:skyVS,fragmentShader:skyFS}))
  this.sky.frustumCulled=false;this.sky.renderOrder=900
  this.scene.add(this.sky)
  const envMap=maps.afternoon.clone();envMap.mapping=T.EquirectangularReflectionMapping;envMap.needsUpdate=true
  this.scene.environment=envMap
  this.scene.environmentRotation.y=.2
  this.sun=new T.DirectionalLight(0xffe4bd,2.33)
  this.hemi=new T.HemisphereLight(0xd8eaff,0xd6b695,1.51)
  this.scene.add(this.hemi,this.sun,this.sun.target)
  this.sun.castShadow=true
  const s=this.sun.shadow;s.mapSize.set(2048,2048)
  s.bias=-.00015;s.normalBias=.056;s.radius=2
  Object.assign(s.camera,{left:-82,right:82,top:82,bottom:-82,near:7,far:420});s.camera.updateProjectionMatrix()
  this.headlamps=new LampOcclusion(this)
  this.reflections=new PlanarReflection(this,geo)
  this.contacts=new ContactMap(this.U)
  this.mats=buildMats(this,geo)
  this.windows=new ShopReflection(this)
  this.streetlights=new StreetLights(this)
  const count=3700,rr=random(2399),a=[]
  for(let j=0;j<count;j++){
   let x=rr()*54-27,z=rr()*54-27,y=rr()*20
   a.push(x,y,z,x+.065,y-.64-rr()*.5,z-.035)
  }
  const rainGeo=new T.BufferGeometry()
  rainGeo.setAttribute('position',new T.Float32BufferAttribute(a,3))
  this.rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc6dfee,transparent:true,opacity:.23,depthWrite:false}))
  this.rain.frustumCulled=false;this.snow=flurry(this.U);this.scene.add(this.rain,this.snow)
  this.quality='auto';this.res=1;this.time=0;this.hour=16.4;this.weather=0;this.season=0;this.spring=false;this.night=0;this.cloud=0
  this.sunDir=new T.Vector3()
  this.finish=new Finish(this)
  if(lite)this.setQuality('low')
  else this.resize()
 }
 resize(){
  const w=this.renderer.domElement.clientWidth||innerWidth,h=this.renderer.domElement.clientHeight||innerHeight
  this.camera.aspect=w/h;this.viewHeight=h;this.camera.updateProjectionMatrix()
  const q=this.quality,limit=this.lite?650000:q==='high'?3150000:q==='low'?940000:2020000
  const target=min(devicePixelRatio,this.lite?1.25:q==='high'?2:1.58,Math.sqrt(limit/(w*h)))*this.res
  this.renderer.setPixelRatio(max(.54,target));this.renderer.setSize(w,h,false)
 }
 setQuality(q){
  if(this.lite)q='low'
  if(q==='low')this.finish.trim()
  this.quality=q;this.res=1;const sm=this.sun.shadow,size=q==='high'?3072:q==='low'?1024:2048
  sm.mapSize.set(size,size)
  sm.map?.dispose();sm.map=null
  this.resize()
 }
 get skies(){return this.season===3?SNOW:WEATHER}
 sunlight(p=this.p){
  const ll=p?this.geo.toLonLat(p.x,p.z):[]
  return daylight(this.season,...ll)
 }
 setSeason(value){
  const n=Number(value)
  this.season=Number.isInteger(n)&&n>=0&&n<=3?n:0
  this.spring=this.season===1
  this.mats.climate(this.season)
  if(this.season!==3)this.U.xjSnow.value=0
  else this.U.xjWet.value=0
 }
 update(dt,p,camHeight=0){
  this.p=p
  const U=this.U,g=this.scene,cam=this.camera
  this.time+=dt;U.xjTime.value=this.time
  const [lon,lat]=this.geo.toLonLat(p.x,p.z)
  const s=position(U.xjSun.value,this.season,this.hour,lon,lat)
  const day=ease(-.137,.078,s),gold=1-ease(.024,.477,s)
  this.night=1-day;this.cloud=damp(this.cloud,this.weather===1?.72:this.weather===2?1:0,1.6,dt)
  const wet=U.xjWet.value=damp(U.xjWet.value,this.weather===2&&this.season!==3?1:0,1.4,dt)
  const snow=U.xjSnow.value=damp(U.xjSnow.value,this.season===3&&this.weather===2?1:0,1.03,dt)
  U.xjNight.value=this.night;U.xjCloud.value=this.cloud;U.xjGold.value=gold
  U.xjEvening.value=this.hour>12?ease(.016,.349,this.night)*(1-ease(21.8,22.3,this.hour)):0
  // The sky follows the true direction. Fade direct light at the
  // horizon and bound the shadow frustum before the sun goes below it.
  this.sunDir.copy(U.xjSun.value)
  if(s<.065){
   const a=1.382+this.hour*.072
   this.sunDir.y=.065
   this.sunDir.normalize().lerp(tmpMoon.set(.55*cos(a)+.31,.45,-.52).normalize(),1-ease(-.18,0,s)).normalize()
  }
  const daylight=ease(-.014,.156,s)*(1-this.cloud*.67)
  U.xjEye.value.copy(cam.position)
  if(this.chaseFocus)U.xjLens.value.copy(this.chaseFocus.value)
  else U.xjLens.value.w=0
  const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z
  const v=cam.getWorldDirection(new T.Vector3()),off=camHeight>65?0:28
  const foc=this.sun.target.position,survey=this.survey
  const air=camHeight>37,reach=air?min(420,camHeight*1.08):off
  const size=survey?.size||(air?min(590,max(128,Math.ceil(camHeight/44)*62)):82)
  this.contacts.move(this.geo,survey?.x??p.x,survey?.z??p.z)
  const ortho=this.sun.shadow.camera,arm=max(214,size*2.21)
  if(ortho.right!==size){
   Object.assign(ortho,{left:-size,right:size,top:size,bottom:-size,far:arm+size*2+161})
   ortho.updateProjectionMatrix()
   this.sun.shadow.normalBias=.056*max(1,size/127)
  }
  if(survey)foc.set(survey.x,survey.y,survey.z)
  else foc.set(round((cx+v.x*reach)*3)/3,round(air?this.geo.height(p.x,p.z):p.y||0),round((cz+v.z*reach)*3)/3)
  this.sun.position.copy(foc).addScaledVector(this.sunDir,arm)
  this.sun.color.set(0xfff4de).lerp(C.warm,gold*.92).lerp(C.moon,this.night)
  this.sun.intensity=(2.65-.34*gold)*daylight+.29*this.night
  this.sun.shadow.intensity=1-.38*this.cloud
  this.renderer.shadowMap.autoUpdate=true
  this.hemi.color.set(0xdcecff).lerp(C.blue,gold*.36).lerp(C.dark,this.night)
  this.hemi.groundColor.set(0xcab599).lerp(C.orange,gold*.41).lerp(C.black,this.night)
  this.hemi.intensity=mix(.77,1.76+this.cloud*.32,day)
  g.environmentIntensity=.68*day+.21
  const sky=U.xjSky.value
  sky.set(0xb5d0e3).lerp(C.horizon,gold*.67).lerp(C.overcast,this.cloud*.91).lerp(C.dusk,this.night)
  g.fog.color.copy(sky)
  g.fog.density=(.00136+this.cloud*.00041+wet*.00136+snow*.00218+this.night*.0004)/(1+camHeight*.0064)
  this.renderer.toneMappingExposure=1.07+this.night*.39+gold*.048
  this.sky.position.copy(cam.position)
  const m=this.mats
  m.light.color.setScalar(.77+this.night*1.67)
  m.pool.opacity=this.night*(this.quality==='low'||this.survey||camHeight>88?.123:.019)
  m.glow.opacity=.035+this.night*.96
  m.shadow.opacity=.65-this.night*.16
  this.headlamps.align(p,wet)
  const viewing=inMall(p)||inGallery(p)||inRetail(p)||inFoyer(p)||inXY(p)
  this.inHall=inRinkHall(p)||viewing
  if(this.inHall){
   this.sun.intensity=.19
   this.hemi.color.set(0xe2f1ff);this.hemi.groundColor.set(0xd8eaff)
   if(viewing){this.hemi.color.set(0xfff0dc);this.hemi.groundColor.set(0xffeddc)}
   this.hemi.intensity=inRetail(p)?2.126:inMall(p)?2.49:2.53
   this.renderer.toneMappingExposure=1.12
   m.shadow.opacity=.72;g.fog.density=.00009
  }
  this.snow.visible=!this.inHall&&snow>.08&&camHeight<146
  this.rain.visible=!this.inHall&&wet>.09
  if(this.rain.visible){
   this.rain.material.opacity=wet*(this.finish.enabled&&!this.finish.failed&&this.quality!=='low'?.131:.282)
   this.rain.position.set(cx,cy-6,cz)
   const pos=this.rain.geometry.attributes.position,a=pos.array
   for(let i=0;i<a.length;i+=6){
    const step=dt*21;a[i+1]-=step;a[i+4]-=step
    if(a[i+1]<0){a[i+1]+=20;a[i+4]+=20}
   }
   pos.needsUpdate=true
  }
 }
 draw(){
  const shadow=this.renderer.shadowMap,prev=shadow.autoUpdate
  const room=this.room
  this.enclosed=!!room?.enter(this)
  if(this.enclosed)shadow.autoUpdate=false
  try{
   this.streetlights.draw();this.headlamps.draw();this.paintPass?.()
   this.reflections.draw();this.monitor?.();this.windows.draw();this.finish.render()
  }finally{
   if(this.enclosed)room.leave()
   shadow.autoUpdate=prev
  }
 }
}
const tmpMoon=new T.Vector3()
const C={warm:new T.Color(0xffbf83),moon:new T.Color(0xabcafa),dark:new T.Color(0x819bc7),black:new T.Color(0x404258),blue:new T.Color(0xc7d8ff),orange:new T.Color(0xe5bc97),horizon:new T.Color(0xffd6ae),overcast:new T.Color(0x99aab8),dusk:new T.Color(0x394561)}
