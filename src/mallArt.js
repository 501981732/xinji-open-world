import * as T from 'three'
import {canvas,tex,faceUV} from './mesh.js'
import {reflectedSurface} from './optics.js'
import {MALL} from './mallSite.js'
import {plaza} from './mallWalk.js'

// Wayfinding in the simulated concourse. These are generic categories, not
// claims that a particular business occupies a unit at this address.
const labels={
 up:['上行扶梯　↑','ESCALATOR   UP'],down:['下行扶梯　↓','ESCALATOR   DOWN'],
 east:['东门　↑　教育路','EAST EXIT    ·    JIAOYU ROAD'],south:['南门　↑　永安街','SOUTH EXIT    ·    YONG’AN STREET'],
 east1:['1F　中庭　↑','ATRIUM'],east2:['2F　玩具与礼品','GIFTS'],east3:['3F　餐饮与影城','DINING   &   CINEMA'],
 hall:['万 达 广 场','W A N D A    P L A Z A'],film:['万 达 影 城','W A N D A    C I N E M A'],tickets:['自助取票区','AUTO  TICKET  BOX'],
 snacks:['卖 品 部','CINEMA   SNACKS'],lounge:['休 息 区','LOUNGE'],theatre:['检 票 口　→','TICKET   CHECK'],
 entrance:['欢迎光临','WELCOME'],u2:['↖　玩具与礼品　2F','GIFTS'],u3:['↖　万达影城　3F','CINEMA'],
 s1:['饰 品','JEWELLERY'],s2:['夏 日 茶 饮','SUMMER   TEA'],s3:['生 活 好 物','LIFESTYLE'],s4:['光 阴 书 屋','BOOKS'],
 s5:['玩 具 乐 园','TOY   LAND'],s6:['香 氛','PERFUME'],s7:['手 作','HANDCRAFTS'],s8:['运 动','SPORT'],
 s9:['亲 子 时 光','KIDS'],s10:['礼 物 商 店','GIFTS'],s11:['甜 点','CAKES'],s12:['家 居','HOME'],
 s13:['面 馆','NOODLES'],s14:['小 食','STREET FOOD'],s15:['烘 焙','BAKERY'],s16:['炙 烤','GRILL'],
 s17:['咖 啡','COFFEE'],s18:['茶 舍','TEA HOUSE'],s19:['家 常 菜','LOCAL FOOD'],s20:['鲜 果 饮','JUICE'],
 west:['←　南门　永安街','SOUTH  EXIT'],back:['东门　教育路　→','EAST  EXIT'],watch:['正在上映　《归途》','NOW  SHOWING   ·   HOMEWARD'],
 prize:['梨 宝 夹 夹 乐','PEAR  CLUB'],return:['↓　下行扶梯　↗','DOWN   ESCALATOR'],
 step:['请 站 稳 扶 好','MIND  THE  STEP'],lift:['←　上行　　下行　→','ESCALATORS'],
}
const indices=Object.fromEntries(Object.keys(labels).map((k,i)=>[k,i]))
export function plazaTag(k,id,x,y,z,w,h,a=0,c=0xffffff){
 const i=indices[id]
 if(i==null)throw Error('Unknown plaque '+id)
 k.get('plazaText').face(x,y,z,w,h,a,c,faceUV(i%4,Math.floor(i/4),4,11,.0015))
}
const font='"PingFang SC","Microsoft YaHei",system-ui,sans-serif'
function lettering(){
 return tex(canvas(1536,1100,c=>{
  c.textAlign='center';c.textBaseline='middle'
  for(const [id,[cn,en]] of Object.entries(labels)){
   const i=indices[id],x=(i%4)*384+192,y=Math.floor(i/4)*100
   c.font='650 47px '+font;c.fillStyle='#fff'
   c.fillText(cn,x,y+36,357)
   c.font='600 15px Arial,sans-serif';c.fillStyle='#fffbf4'
   c.fillText(en,x,y+83,358)
  }
 }))
}
const world=`
 vec3 diff = xjWorld - vec3(${MALL.x},${(plaza.ground+plaza.base).toFixed(3)},${MALL.z});
 vec2 shop = vec2(dot(diff.xz,vec2(.011999712,-.999928)),dot(diff.xz,vec2(-.999928,-.011999712)));
 float heightOf = mod(diff.y+.002,6.18);
 vec2 atrium=vec2(shop.x,shop.y-51.);
`
export function plazaMaterials(m,paint,diffuse,basic,U,maps){
 m.plazaText=basic({alphaTest:.144,side:T.FrontSide,transparent:true,toneMapped:false,map:lettering()})
 m.plazaText.userData.noCast=true;m.plazaText.userData.order=4
 m.portal=diffuse({transparent:true,opacity:.331,depthWrite:false})
 m.portal.userData.order=3;m.portal.userData.noCast=true
 m.plazaWall=paint(diffuse(),'wanda-gallery',U,{light:world+`
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   float extent=shop.y<16.?5.3:shop.y<86.?19.65:7.22;
   float shine=1.-smoothstep(.23,.983,abs(n.y));
   float edge=smoothstep(extent-2.1,extent+.3,abs(shop.x));
   float strip=pow(max(.0,.5+.5*cos(shop.y*2.69+shop.x*.117)),3.);
   float wash=.179*strip*smoothstep(2.,4.83,heightOf)+.089*abs(n.x)+.055*n.y;
   float ceiling=max(0.,-n.y);
   float light=.46+wash+.088*edge+.046*cos(shop.x*2.)*cos(shop.y*2.2)-.087*ceiling;
   float care=.24*exp(-5.1*heightOf)+.19*exp(-3.1*(6.18-heightOf));
   light*=1.-care*shine;
   float glaze=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   vec3 ivory=vec3(1.087,1.028,.991);
   outgoingLight=diffuseColor.rgb*light*ivory+outgoingLight*.156+.037*glaze;
  `})
 m.plazaFloor=paint(diffuse({map:maps.concrete}),'wanda-floor',U,{
  defs:reflectedSurface,map:world+`
   vec2 c=shop/1.034,cell=fract(c);
   vec2 small=min(cell,1.-cell);
   float gap=min(small.x,small.y),fw=min(.047,fwidth(c.x)+fwidth(c.y));
   float seam=smoothstep(.0,.006+fw*.72,gap);
   float stone=texture2D(map,c*.046+vec2(xjHash(floor(c))*.052,.0)).r;
   float ring=length(atrium*vec2(1.,.751));
   float r=min(abs(ring-5.43),abs(ring-7.525));
   float trim=1.-smoothstep(.377,.417,r);
   if(diff.y>4.68)trim=1.-smoothstep(.125,.16,abs(length(atrium*vec2(1.,.6773))-13.002));
   float cine=smoothstep(73.4,73.57,shop.y)*step(11.,diff.y);
   float aisle=abs(shop.x);
   if(shop.y>84.8)aisle=shop.x< -7.1?abs(shop.y-148.):min(aisle,abs(shop.y-148.));
   float pin=1.-smoothstep(.066,.082,abs(aisle-(shop.y<16.||shop.y>84.8?3.43:17.118)));
   if(shop.y>137.&&shop.x>0.)pin=0.;
   float streak=pow(abs(sin(7.88*stone+.19*shop.x+.87*shop.y)),31.);
   vec3 chip=diffuseColor.rgb*(.696+.243*stone+.108*seam+.061*xjHash(floor(c))-.066*streak);
   chip*=mix(vec3(1.),vec3(.474,.484,.501),max(trim,pin));
   chip*=mix(vec3(1.),vec3(.191,.199,.236),cine*(.79+.21*step(.16,small.x)));
  `,
  light:`
   vec3 v=normalize(cameraPosition-xjWorld);
   float fresnel=pow(1.-clamp(v.y,0.,1.),3.);
   float center=1.-smoothstep(8.,18.,ring);
   float gleam=.031*cos(2.07*shop.x)*cos(1.896*shop.y);
   vec4 image=reflectedAt(xjWorld,vec2(.00029*(stone-.42)));
   float plane=image.a*(1.-smoothstep(.019,.22,abs(xjWorld.y-xjPlane.x)));
   float edge=shop.y<16.?5.43-abs(shop.x):shop.y<86.?19.85-abs(shop.x):7.28-aisle;
   float ao=(1.-.407*exp(-1.051*max(0.,edge)));
   if(cine>.3)ao*=1.-.63*exp(-2.8*length(max(abs(shop-vec2(0.,82.2))-vec2(1.72,1.59),vec2(.0))));
   if(diff.y<3.8)ao*=1.-.78*exp(-1.22*length(max(abs(atrium)-vec2(2.77,.86),vec2(0.))));
   ao*=1.-.53*exp(-1.41*length(max(abs(vec2(abs(shop.x)-14.78,shop.y-42.55))-vec2(1.,6.85),vec2(.0))));
   vec3 base=chip*(.412+.113*center+gleam)*vec3(1.091,1.038,.996);
   vec2 flash=(xjWorld.xz+v.xz*5.19/max(.01,v.y))*2.127;
   float spec=pow(max(.0,.5+.25*(cos(flash.x)+cos(flash.y))),89.);
   outgoingLight=(base+image.rgb*plane*(.165+.343*fresnel+trim*.043)+.063*spec)*ao;
  `})
 m.plazaFloor.userData.noCast=true
 m.skylight=paint(basic(),'wanda-truss',U,{light:world+`
   float edge=length(atrium*vec2(.098,.065));
   vec3 day=mix(vec3(.447,.918,1.71),vec3(1.17,1.54,1.86),smoothstep(.1,1.,edge));
   vec3 night=mix(vec3(.016,.036,.082),vec3(.199,.166,.118),edge);
   outgoingLight=mix(day,night,xjNight)*(.978+.054*cos(shop.y*3.131)*cos(shop.x*2.72));
  `})
 m.plazaScreen=paint(basic(),'wanda-led',U,{light:world+`
   vec2 panel=vec2(shop.x*.171+.5,diff.y*.0662);
   float t=xjTime*.263;
   vec2 point=panel*vec2(1.,2.71);
   float ribbon=(point.x-.448)*2.86+point.y-.54*sin(t+point.y*3.637)+.12*sin(9.*point.y+t);
   float glow=sin(t*1.22+point.y*.6);
   float stripe=exp(-2.7*pow(abs(ribbon-1.18),1.47));
   float fleck=xjHash(floor(panel*vec2(55.,142.)-vec2(0.,t)));
   vec2 cell=fract(panel*vec2(55.,142.)-vec2(0.,t))-.5;
   float speck=step(.912,fleck)*exp(-22.*dot(cell,cell));
   float hue=.5+.5*sin(point.y*1.75+t*.78);
   vec3 galaxy=mix(vec3(.113,.026,.259),vec3(.013,.177,.411),hue);
   galaxy+=vec3(.166,.512,1.051)*stripe*(.84+.072*sin(point.y*148.3+point.x*117.+2.*t));
   galaxy+=vec3(.093,.071,.26)*smoothstep(.06,.31,abs(sin(1.22*ribbon-t)));
   galaxy+=speck*vec3(1.749,1.83,2.1)*(.51+.49*sin(fleck*681.+t*2.));
   outgoingLight=galaxy*(.91+.21*glow);
  `})
}

