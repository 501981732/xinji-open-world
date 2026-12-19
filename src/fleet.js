import * as T from 'three'
import {random,choice,PI,TAU,hypot,clamp,sin,cos,dist2,min,max,abs,mix,round,floor,sqrt} from './math.js'
import {Batch,col,tex,canvas,faceUV,tint,white} from './mesh.js'
import {label} from './paint.js'

// Lane traffic and parked vehicles share small instanced meshes. Dimensions in
// metres, viewed along -Z. All registration and fleet numbers are fictional.
const colours=[0xf0f0eb,0x303944,0xbac6ce,0x9eacb6,0x242e3a,0x922e26,0xf2f1ee,0x3e657b,0xf0ece4,0x49586b,0xf1f2ef,0xab9880,0xe0e1db,0x132839,0xebefed,0x485254,0x242633,0xcbccc7]
const black=0x131923,seal=0x15181d,tyre=0x17191d,chrome=0xc1cbd3,alloy=0xa9b5c1,screen=0x1d2f3f,half=PI/2
const PAINT=0,TRIM=1,GLASS=2,METAL=3,HEAD=4,TAIL=5,PLATE=6,LABEL=7,LEFT=8,RIGHT=9
export const civilianPaint=(kind,r)=>kind===1?0x177e7c:kind===2?choice([0xeae8dd,0xbbc0c5,0xd0d2cf,0xf3f3ed],r):kind===3?0x7dd452:choice(colours,r)
export const familyType=(r)=>{const q=r();return q<.29?5:q<.475?6:0}
const dims=[
// half width, length, tyre radius, front and rear axles, height
 [.91,2.288,.327,-1.367,1.371,1.496],
 [.896,2.249,.322,-1.352,1.348,1.513],
 [.987,2.55,.369,-1.539,1.598,2.32],
 [1.235,5.15,.471,-2.913,2.853,3.02],
 [.971,2.576,.383,-1.553,1.587,1.838],
 [.954,2.32,.367,-1.387,1.376,1.721],
 [.86,2.039,.311,-1.261,1.248,1.534],
 [1.244,5.15,.471,-2.913,2.853,3.33]
]
function livery(){
 const c=canvas(1024,1024,ctx=>{
  const design=(row,col,fill)=>{
   ctx.save();ctx.translate(col*512,row*128)
   ctx.fillStyle=fill;ctx.fillRect(0,0,512,128)
  }
  const nums=['J7C53','V8Q21','R8N17','D1T75','3Q50E','P1U06','D2963M','F26Q91','D8M205','D71U26','P89J1','D0J26']
  nums.forEach((s,i)=>{
   const ne=s.length===6
   design(floor(i/2),i%2,ne?'#a0e791':'#164296')
   if(ne){
    const g=ctx.createLinearGradient(0,0,0,128)
    g.addColorStop(0,'#efefd6');g.addColorStop(1,'#67d77e')
    ctx.fillStyle=g;ctx.fillRect(0,0,512,128)
   }
   const ink=ne?'#152027':'#f1f5fa'
   ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.strokeRect(6,6,500,116)
   label(ctx,'冀A·'+s,256,68,466,100,ink,700)
   for(let x of [90,422])for(let y of [9,120]){ctx.fillStyle='#adafb5';ctx.fillRect(x-4,y-4,8,8)}
   ctx.restore()
  })
  design(6,0,'#ecf8ff');label(ctx,'出租汽车',256,68,496,102,'#11625a',800,true);ctx.restore()
  design(6,1,'#192223');label(ctx,'辛 集 公 交',254,66,486,96,'#ff6d34',700)
  ctx.fillStyle='#1a161968';for(let x=0;x<512;x+=5)ctx.fillRect(x,0,1.56,128)
  for(let y=1;y<128;y+=5)ctx.fillRect(0,y,512,1.56)
  ctx.restore()
  design(7,0,'#116b6b');label(ctx,'同 城 配 送',256,58,446,86,'#f3f8fa',800)
  ctx.fillStyle='#ecbd67';ctx.fillRect(0,108,512,12);ctx.restore()
  design(7,1,'#85db59');label(ctx,'辛集公交',243,66,440,92,'#224835',700,true);ctx.restore()
 })
 return tex(c)
}
export function fleetMaterial(env){
 const mat=new T.MeshStandardMaterial({roughness:.6,metalness:.055,envMapIntensity:.89,vertexColors:true,side:T.DoubleSide,map:livery()})
 env.streetCube={value:null};env.streetShine={value:0}
 // The camera may be on the far side of a second carriageway when
 // framing an arrival. The passenger and first-person views stay opaque.
 env.chaseFocus={value:new T.Vector4(0,0,0,0)}
 mat.customProgramCacheKey=()=> 'civilians-6'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,env.U,{xjStreetCube:env.streetCube,xjStreetShine:env.streetShine,xjFocus:env.chaseFocus})
  s.vertexShader=`
   attribute vec3 xjPart;
   attribute vec4 xjDrive;
   attribute vec3 xjBox;
   uniform vec4 xjFocus;
   varying float xjObstruction;
   varying vec4 xjPanel;
   varying vec3 xjPosition;
   `+s.vertexShader
  s.vertexShader=s.vertexShader
   .replace('#include <color_vertex>',`
    #include <color_vertex>
    if(xjPart.x>.5)vColor.xyz=color.rgb;
    xjPanel=vec4(xjPart.x,xjDrive.yzw);
    if(abs(xjPart.x-6.)<.45){
     vMapUv+=vec2(mod(xjDrive.w,2.)*.5,-floor(xjDrive.w*.5)*.125);
    }`)
   .replace('#include <begin_vertex>',`
    #include <begin_vertex>
    if(xjPart.y>0.){
     float a=xjDrive.x;
     float c=cos(a),s=sin(a);
     transformed.yz=xjPart.yz+mat2(c,s,-s,c)*(position.yz-xjPart.yz);
    }
    mat4 pose=modelMatrix*instanceMatrix;
    xjPosition=(pose*vec4(transformed,1.)).xyz;
    // All fleet transforms are rigid. Measure the eye-to-body clearance
    // in each vehicle's own coordinate system, including parked vehicles.
    vec3 eye=(cameraPosition-pose[3].xyz)*mat3(pose);
    vec3 nearSide=max(abs(eye-vec3(0.,xjBox.y,0.))-xjBox,vec3(0.));
    xjObstruction=smoothstep(.28,1.27,length(nearSide));
    if(xjFocus.w>0.){
     vec3 ray=(xjFocus.xyz-cameraPosition)*mat3(pose);
     float travel=length(ray);
     if(travel>1.64 && travel<45. && length(eye)<travel+8.){
      // Intersect the chase boom with a softly expanded vehicle box.
      // Fade the complete instance, without cutting a hole in a passing
      // bus. Ignore the last metre to keep nearby road users visible.
      vec3 start=eye-vec3(0.,xjBox.y,0.);
      vec3 invRay=travel/(ray+mix(vec3(-.0001),vec3(.0001),step(vec3(0.),ray)));
      vec3 t=-start*invRay;
      vec3 ext=(xjBox+vec3(.48,.23,.49))*abs(invRay);
      vec3 a=t-ext, b=t+ext;
      float len=min(min(min(b.x,b.y),b.z),travel-1.)-max(max(max(a.x,a.y),a.z),.0);
      xjObstruction*=1.-.925*smoothstep(.0,.94,len);
     }
    }`)
  s.fragmentShader=`
   varying vec4 xjPanel;
   varying vec3 xjPosition;
   uniform samplerCube xjStreetCube;
   varying float xjObstruction;
   uniform float xjNight,xjTime,xjWet,xjLight,xjStreetShine;
   uniform vec4 xjCar;
   `+s.fragmentShader
  s.fragmentShader=s.fragmentShader
   .replace('#include <map_fragment>',`
    float opacityXJ=xjObstruction;
    if(opacityXJ<.999){
     float threshold=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     if(opacityXJ<=threshold)discard;
    }
    float kind=xjPanel.x;
    vec4 lettering=texture2D(map,vMapUv);
    if(kind>5.5&&kind<7.5)diffuseColor*=lettering;`)
   .replace('#include <roughnessmap_fragment>',`
    float roughnessFactor=kind<.5?.273:kind<1.5?.68:kind<2.5?.123:kind<3.5?.267:.48;`)
   .replace('#include <metalnessmap_fragment>',`
    float metalnessFactor=kind<.5?.27:kind<1.5?.046:kind<2.5?.17:kind<3.5?.68:.048;`)
   .replace('#include <opaque_fragment>',`
    float night=xjNight+.36*xjWet;
    float activeLamp=min(xjPanel.z,1.)*night;
    if(abs(kind-2.)<.42||kind<.5){
     vec3 Vx=normalize(vViewPosition);
     float edge=pow(1.-clamp(dot(Vx,normal),0.,1.),3.);
     vec3 ref=inverseTransformDirection(reflect(-Vx,normal),viewMatrix);
     float cutoff=smoothstep(-.14,.21,ref.y);
     vec3 town=textureCube(xjStreetCube,ref).rgb;
     float proximity=xjStreetShine*(1.-smoothstep(27.,72.,length(vViewPosition)));
     if(kind>1.5){
      outgoingLight=outgoingLight*.62+vec3(.021,.049,.076)*(edge+cutoff)*(1.-xjNight*.91);
      outgoingLight=mix(outgoingLight,outgoingLight*.48+town*vec3(.21,.28,.38)*(.72+edge),proximity);
     }else{
      outgoingLight=outgoingLight*(.92-edge*.15)+town*proximity*(.069+edge*.43);
     }
    }else if(abs(kind-4.)<.45)outgoingLight+=vec3(1.,.927,.761)*activeLamp*2.9;
    else if(abs(kind-5.)<.45)outgoingLight+=vec3(1.,.012,.003)*(.6*activeLamp+2.8*xjPanel.y);
    else if(kind>7.5){
     float signal=step(.0,sin(xjTime*8.65))*step(.5,xjPanel.z);
     float turn=step(1.22,xjPanel.z)*step(abs(xjPanel.z+6.-kind),.42);
     outgoingLight+=vec3(1.,.241,.004)*signal*turn*2.1;
    }else if(kind>5.5)outgoingLight+=diffuseColor.rgb*(.12+.7*activeLamp);
    vec2 ray=xjPosition.xz-xjCar.xy;
    float d=dot(ray,xjCar.zw),offset=abs(dot(ray,vec2(-xjCar.w,xjCar.z)));
    float beam=smoothstep(1.4,3.,d)*(1.-smoothstep(9.,38.,d))*(1.-smoothstep(.14,.71,offset/(1.6+d*.56)));
    outgoingLight+=vec3(1.,.97,.84)*xjLight*beam*(diffuseColor.rgb*1.5+vec3(.048));
    #include <opaque_fragment>`)
 }
 return mat
}
class Coachwork extends Batch{
 constructor(detail){
  super();this.parts=[];this.kind=TRIM;this.spinY=0;this.spinZ=0;this.hi=detail
 }
 part(kind){this.kind=kind;return this}
 vertex(p,n,c,u,v){super.vertex(p,n,c,u,v);this.parts.push(this.kind,this.spinY,this.spinZ)}
 // Shared vertices along a body panel, separate vertices at intentional creases.
 panel(rows,c=white){
  const i0=this.p.length/3,N=rows[0].length
  for(let i=0;i<rows.length;i++){
   for(let j=0;j<N;j++){
    const k=i0+i*N+j
    this.vertex(rows[i][j],[0,0,0],col(typeof c==='function'?c(i,j):c),0,0)
    if(i&&j)this.index.push(k-N-1,k-N,k,k-N-1,k,k-1)
   }
  }
 }
 finish(){
  const g=this.build()
  g.setAttribute('xjPart',new T.Float32BufferAttribute(this.parts,3))
  g.computeVertexNormals()
  return g
 }
}
const uv=i=>faceUV(i%2,floor(i/2),2,8,.002)
function registration(m,z,y,v=1,scale=1){
 const a=v<0?PI:0
 if(m.hi)m.part(TRIM).face(0,y-.091*scale,z,.496*scale,.181*scale,a,black)
 m.part(PLATE).face(0,y-.07*scale,z+.005*v,.448*scale,.14*scale,a,white,uv(0))
}
function wheels(m,kind){
 const [W,L,r,z0,z1]=dims[kind],bus=kind===3||kind===7
 for(const s of [-1,1])for(const z of [z0,z1]){
  const x=W-(bus?.043:.011),n=m.hi?24:10
  const center=x-(bus?.184:.118)
  const circle=(X,R,a)=>[s*X,r+R*cos(a),z+R*sin(a)]
  const hoop=(A,B,c)=>{
   const rows=[A,B].map(([X,R])=>Array.from({length:n+1},(_,j)=>circle(X,R,TAU*j/n)))
   m.panel(rows,c)
  }
  m.part(TRIM)
  const depth=bus?.327:.206
  m.tube(s*(x-depth),r,z,s*(x-.018),r,z,r,tyre,r,n,true)
  if(m.hi){
   hoop([x-.018,r],[x+.002,r*.945],0x22262c)
   hoop([x+.002,r*.945],[x+.008,r*.757],tyre)
   hoop([x+.008,r*.757],[x+.008,r*.729],0x26292e)
   hoop([x+.008,r*.729],[x+.006,r*.686],0x1c2025)
   m.part(METAL)
   hoop([x+.006,r*.686],[x+.006,r*.624],chrome)
   hoop([x+.006,r*.624],[x-.012,r*.590],0x65707c)
   m.tube(s*(x-.012),r,z,s*(x-.007),r,z,r*.505,0x53606a,r*.51,18,true)
   const count=bus?10:kind===5?6:kind===6?8:5
   m.spinY=r;m.spinZ=z
   for(let j=0;j<count;j++){
    const a=TAU*j/count
    m.quad(circle(x+.018,r*.115,a-.52),circle(x+.007,r*.645,a-.19),circle(x+.007,r*.645,a+.047),circle(x+.018,r*.193,a+.22),j%2?chrome:alloy)
    if(count<=6)m.quad(circle(x+.016,r*.26,a+.021),circle(x+.007,r*.642,a+.195),circle(x+.007,r*.642,a+.296),circle(x+.016,r*.195,a+.146),chrome)
   }
   m.spinY=m.spinZ=0
   m.tube(s*(x+.012),r,z,s*(x+.022),r,z,r*.174,alloy,r*.147,10,true)
   m.part(TRIM).tube(s*(x+.022),r,z,s*(x+.025),r,z,r*.076,0x373b41,r*.078,8,true)
  }else{
   m.part(METAL).tube(s*(x-.017),r,z,s*x,r,z,r*.66,alloy,r*.65,10,true)
  }
 }
}


function mirrors(m,s,X,y,z,large=false){
 const length=large?.19:.144,height=large?.168:.076
 const outside=X+length*.66,angle=-s*.37
 m.part(TRIM).tube(s*(X-.112),y-.082,z-.05,s*outside,y-.043,z+.01,.037,seal,.04,5)
 m.part(PAINT).ellipsoid(s*outside,y,z,length,height,.097,white,10,6,angle)
 m.part(GLASS).ellipsoid(s*(outside+.014),y-.003,z+.06,length*.903,height*.83,.043,screen,10,4,angle)
 m.part(METAL).box(s*(outside+length*.4),y-.009,z-.079,length*.94,.017,.022,chrome,angle)
}
function passengerCar(m,kind){
 const hi=m.hi,[W,L,r,z0,z1,H]=dims[kind]
 const suv=kind===5,taxi=kind===1,compact=kind===6,extended=kind===4
 const tall=suv||extended,boot=extended||suv||compact
 const cowl=extended?-1.072:suv?-1.197:compact?-1.272:-1.18
 const trunk=extended?.793:suv?2.118:compact?1.831:1.701
 const top0=extended?-.552:suv?-.523:compact?-.538:-.448
 const top1=extended?.672:suv?1.735:compact?1.391:.867
 const ledge=tall?.218:.15,arch=r+(tall?.073:.049)
 // All sections share a belt line and an inner sill, including the wheel wells.
 const taper=z=>1-.226*(1-sqrt(max(.0,1-clamp((abs(z)-(L-.51))/.51)**2)))
 const X=z=>W*taper(z)
 const Y=z=>(tall?1.025:.914)+(extended?.055:0)+.031*z-(z<-.93?.141*clamp((-z-.93)/(L-.93))**2:z>1.53?.059*clamp((z-1.53)/(L-1.53))**3:0)
 const xs=[-L,-L+.029,-L+.134,-L+.343,-L+.58,cowl,-.48,.0,.225,.623,1.036,trunk,L-.67,L-.429,L-.197,L-.068,L-.013,L]
 const base=z=>{
  const dz=min(abs(z-z0),abs(z-z1))
  return dz>arch+.00001?ledge:r+sqrt(max(0,arch*arch-dz*dz))
 }
 for(const pos of [z0,z1]){
  const N=hi?14:6
  for(let j=0;j<=N;j++)xs.push(pos+arch*cos(PI*j/N))
  for(let dir of [-1,1])xs.push(pos+dir*(arch+.005))
 }
 xs.sort((a,b)=>a-b)
 const zs=xs.filter((x,i)=>!i||x-xs[i-1]>.0003)
 for(const s of [-1,1]){
  const rim=z=>{
   let x=X(z),y=Y(z),a=base(z)
   const flare=clamp(1-min(abs(z-z0),abs(z-z1))/.67)*.015
   return [[s*(x-.072),a,z],[s*(x-.024),mix(a,y,.091),z],[s*(x+flare-.013),mix(a,y,.282),z],
    [s*(x+flare),mix(a,y,.748),z],[s*(x+.004),mix(a,y,.87),z],[s*(x-.012),mix(a,y,.927),z],[s*(x-.052),y,z]]
  }
  m.part(PAINT).panel(zs.map(rim),(i,j)=>tint(white,[.32,.55,.81,1,.92,1.13,1][j]))
  if(hi&&!extended){
   for(const z of [z0,z1]){
    const outline=b=>Array.from({length:17},(_,j)=>{
     const a=PI*j/16,Z=z+(arch+b)*cos(a)
     return [s*(X(Z)+b*.46-.015),r+(arch+b)*sin(a),Z]
    })
    const f=outline(.003),k=outline(suv?.056:.026),inner=f.map(([x,y,z])=>[x-s*.27,y,z])
    m.part(suv?TRIM:PAINT).panel([f,k],suv?0x2b3136:0xf7f7f7)
    m.part(TRIM).panel([inner,f],0x12161b)
    for(let v of [-1,1]){
     const Z=z+v*arch
     m.face(s*(X(Z)-.015),ledge-.007,Z,.058,r-ledge+.024,-s*half,suv?0x272b31:0x202124)
    }
   }
  }
  const left=z0+arch,right=z1-arch
  m.part(TRIM).box(s*(W-.058),ledge+.015,(left+right)*.5,.109,.087,right-left,0x181d22)
  if(hi){
   m.part(suv?METAL:PAINT).box(s*(W-.007),ledge+.081,(left+right)*.5,.03,.041,right-left,suv?alloy:white)
   const edge=(Z,y)=>[s*(X(Z)+.006),y,Z]
   for(let a of [cowl+.28,.171,extended?.71:compact?.952:1.13]){
    const rear=a>.84
    let line=[[a-.04,Y(a)-.025],[a,Y(a)-.096],[a+.018,Y(a)-.27],[rear?z1-arch-.035:a+.009,rear?r+.047:ledge+.105]]
    if(rear)line.splice(3,0,[a-.063,r+arch+.051])
    for(let i=1;i<line.length;i++){
     const [u,h]=line[i-1],[v,l]=line[i]
     m.part(TRIM).quad(edge(u-.005,h),edge(u+.005,h),edge(v+.005,l),edge(v-.005,l),0x2b3035)
    }
   }
   for(let a of [0,.873]){
    if(extended&&a>0)continue
    const z=a-.034,y=Y(z)-.124
    m.part(TRIM).face(s*(W+.007),y-.033,z,.194,.04,-s*half,black)
    m.part(METAL).ellipsoid(s*(W+.022),y,z,.026,.021,.09,chrome,8,4)
   }
   if(taxi){
    m.part(TRIM).face(s*(W+.012),.532,0,1.889,.092,-s*half,0xdbc17e)
    m.part(LABEL).face(s*(W+.017),.503,-.319,.75,.194,-s*half,white,uv(12))
   }
  }
 }
 // bonnet, boot and reflectors. Surface curvature breaks up sky highlights.
 const crown=(x,z)=>[x*(X(z)-.052),Y(z)+(.054+.022*clamp(-z*.5))*(1-x*x),z]
 const across=hi?[-1,-.942,-.78,-.48,0,.48,.78,.942,1]:[-1,-.79,0,.79,1]
 m.part(PAINT).panel(zs.map(z=>across.map(x=>crown(x,z))),(i,j)=>j===1||j===across.length-2?0xeaebec:white)
 m.part(TRIM).box(0,ledge+.13,0,W*1.535,.28,L*1.877,black)
 for(let s of [-1,1]){
  const back=s>0,z=L*s,x=X(z),y=Y(z),flank=back?-.036:.012,face=back?0:PI
  const edge=w=>[w*(x-.052),y+.07*(1-w*w),z]
  m.part(PAINT).panel([across.map(w=>[w*(x-.066),ledge,z-s*.039]),across.map(w=>[w*x,ledge+.127,z]),across.map(w=>[w*x,y-.1,z]),across.map(edge)])
  const yLamp=y-(back?.146:.126)
  m.part(TRIM).face(0,ledge-.02,z+s*.006,2*x-.062,.133,face,black)
  if(!back){
   m.part(TRIM).face(0,ledge+.097,z+s*.009,x*1.34,y-ledge-.179,face,seal)
   if(hi){
    for(let j=0;j<6;j++)m.part(METAL).face(0,ledge+.145+j*.046,z+s*.012,x*1.22,.009,face,0x666e70)
    m.part(METAL).face(0,y-.105,z+s*.014,x*1.46,.025,face,chrome)
   }
  }else if(hi){
   m.part(METAL).face(0,yLamp-.054,z+s*.018,x*1.62,.017,face,chrome)
   m.part(TRIM).face(0,ledge+.17,z+s*.008,.588,.199,face,0x25313a)
   for(let t of [-1,1])m.part(METAL).ellipsoid(.505*t,ledge+.012,z,.076,.033,.045,0x515458,8,4)
  }
  if(hi)m.part(METAL).ellipsoid(0,yLamp+.013,z+s*.017,.074,.035,.024,chrome,8,4)
  registration(m,z+s*.019,ledge+(back?.274:.193),s)
  for(const t of [-1,1]){
   const path=[[.349,0,0],[x-.027,.007,0],...[.009,.036,.089,.192,.319].map(v=>[X(L-v)+.01,v*.31+.016,v])]
   const beam=(dy,dh,outer)=>path.map(([u,h,v],i)=>[t*(u+outer*clamp(i/3)),yLamp+dy+h+dh*[.61,.933,1,.972,.847,.611,.112][i],z+s*(outer+.018-v)])
   m.part(TRIM).panel([beam(-.045,.0,.001),beam(-.045,.143,.001)],back?0x641819:0x202831)
   m.part(back?TAIL:HEAD).panel([beam(-.03,.0,.007),beam(-.03,.094,.007)],back?0xc41210:0xdde8ef)
   if(hi){
    m.part(back?TAIL:HEAD).panel([beam(-.027,.0,.012),beam(-.027,.021,.012)],back?0xff3021:white)
    m.part(t>0?RIGHT:LEFT).face(t*(x-.111),yLamp-.019,z+s*.042,.067,.042,face,0xf4a637)
    m.part(back?TAIL:TRIM).face(t*(x-.147),ledge+.123,z+s*.018,.213,.052,face,back?0x932421:0x1d2530)
    if(!back)m.part(HEAD).face(t*(x-.129),ledge+.139,z+s*.02,.107,.021,face,white)
   }
  }
 }
 const A=[W-.07,Y(cowl),cowl],B=[W-(tall?.158:.188),H-.081,top0],C=[W-(tall?.151:.188),H-.069,top1],D=[X(trunk)-.068,Y(trunk),trunk]
 const section=(p,x,bend,offset)=>[p[0]*x,p[1]+bend*(1-x*x),p[2]+offset*(1-x*x)]
 const canopy=[
  [A,.076,-.061],[[mix(A[0],B[0],.47),mix(A[1],B[1],.57),mix(cowl,top0,.47)],.087,-.105],
  [B,.064,-.059],[[B[0]-.015,B[1]+.056,B[2]+.128],.041,-.019],
  [[(B[0]+C[0])*.49,H-.014,(B[2]+C[2])/2],.033,.0],
  [[C[0]-.031,C[1]+.052,C[2]-.103],.039,.009],
  [C,.062,.045],[[mix(C[0],D[0],.55),mix(C[1],D[1],.515),mix(C[2],D[2],.59)],.077,.094],[D,.075,.078]
 ]
 for(let j=0;j<8;j+=2){
  const glass=!j||j===6
  m.part(glass?GLASS:taxi?TRIM:PAINT).panel(canopy.slice(j,j+3).map(([p,c,b])=>across.map(v=>section(p,v,c,b))),glass?screen:taxi?0xf2db9b:white)
 }
 // Individual side windows, A/B/C-posts, quarter light, gutter and seals.
 for(const s of [-1,1]){
  const pt=(i)=>{const [x,y,z]=canopy[i][0];return [s*x,y,z]}
  const cap=j=>[s*(W-.146),canopy[j][0][1]-.037,canopy[j][0][2]]
  const low=t=>{let z=mix(cowl,trunk,t);return [s*(X(z)-.051),Y(z)-.008,z]}
  const roof=t=>[s*mix(B[0],C[0],t),mix(B[1],C[1],t),mix(top0,top1,t)]
  const joint=(p,q,t)=>p.map((x,i)=>mix(x,q[i],t))
  const spoke=points=>{for(let j=1;j<points.length;j++)m.tube(...points[j-1],...points[j],.018,chrome,.018,5)}
  m.part(GLASS).panel([[pt(0),low(.12),low(.48),low(.843),pt(8)],[pt(1),joint(pt(1),pt(2),.39),joint(low(.48),roof(.46),.75),joint(pt(7),pt(6),.39),pt(7)],[pt(2),roof(.175),roof(.42),roof(.89),pt(6)]],screen)
  m.part(PAINT).panel([[pt(2),pt(3),pt(4),pt(5),pt(6)],[cap(2),cap(3),cap(4),cap(5),cap(6)]])
  for(let i of [0,1,2,3,4,5,6,7]){
   const rear=i>=6
   if(hi||rear||i<2){
    const rad=rear?(boot?.086:.091):i>=2?.041:.039
    m.part(PAINT).tube(...pt(i),...pt(i+1),rad,white,rad,hi?8:4)
   }
  }
  const pillar=(z,w,c=black,top=z+.018)=>{
   const b=(z-cowl)/(trunk-cowl),a=clamp((top-top0)/(top1-top0))
   const p=low(b),q=roof(a)
   p[0]+=s*.016;q[0]+=s*.017
   m.part(TRIM).tube(...p,...q,w,c,w,hi?6:4)
  }
  pillar(.179,.053)
  if(boot&&!extended)pillar(compact?.943:1.068,.058,black,compact?.901:1.041)
  if(hi){
   m.part(METAL);spoke([pt(0),low(.21),low(.76),pt(8)])
   if(tall&&!extended){
    for(let z of [-.27,1.41])m.part(TRIM).box(s*.622,H+.03,z,.092,.102,.167,black)
    m.part(METAL).tube(s*.622,H+.076,-.361,s*.622,H+.077,1.51,.032,0x909ca4,.032,7)
   }
   mirrors(m,s,W,Y(cowl)+.107,cowl+.274)
  }
 }
 if(extended){
  m.part(TRIM).box(0,1.145,1.638,1.82,.11,1.746,0x23272b)
  for(let s of [-1,1]){
   m.part(PAINT).box(s*.898,1.113,1.644,.132,.238,1.757,white)
   m.part(TRIM).box(s*.899,1.24,1.649,.137,.024,1.755,seal)
  }
 }else if(boot){
  m.part(PAINT).box(0,H-.027,top1+.047,1.48,.072,.257,white)
  m.part(TAIL).face(0,H-.065,top1+.178,.48,.029,0,0xb81610)
 }
 if(taxi){
  m.part(TRIM).box(0,H+.102,.014,.734,.169,.244,0xeaf0e8)
  for(let s of [-1,1])m.part(LABEL).face(0,H+.027,.014+s*.127,.704,.154,s>0?0:PI,white,uv(12))
 }
}


function commercial(m,kind){
 const intercity=kind===7,bus=intercity||kind===3,hi=m.hi,[W,L,r,z0,z1,H]=dims[kind]
 const y0=bus?.218:.188,y1=intercity?1.386:bus?1.052:1.024,y2=bus?H-.221:H-.268
 const Z=bus?L-.219:L-.584,side=bus?W-.006:W-.043
 const path=[[-L+.051,W*.81,y0],[-L,W*.83,y0+.172],[-L,W*.841,y1-.121],[-L+.031,W*.827,y1],[-Z-.018,W*.84,y2],[-Z+.054,W*.818,H-.074],[-Z+.197,W*.765,H]]
 const cur=([z,w,y])=>{
  const x=y<=y1?W:side
  return [[-x,y,z+.184],[-x+.043,y,z+.064],[-w,y,z+.009],[0,y,z],[w,y,z+.009],[x-.043,y,z+.064],[x,y,z+.184]]
 }
 for(let k=0;k<path.length-1;k++){
  m.part(k===3?GLASS:PAINT).panel([cur(path[k]),cur(path[k+1])],k===3?0x294050:white)
 }
 const rear=bus?L-.103:L-.095
 const arch=r+.054
 for(const t of [-1,1]){
  const zs=[-L+.184,-L+.26,L-.118,rear+.01]
  for(let z of [z0,z1]){
   for(let j=0;j<=10;j++)zs.push(z+arch*cos(PI*j/10))
   zs.push(z-arch-.005,z+arch+.005)
  }
  const knots=zs.sort((a,b)=>a-b)
  const skirt=(z)=>{
   const d=min(abs(z-z0),abs(z-z1))
   const y=d<=arch+.00001?r+sqrt(max(0,arch*arch-d*d)):y0
   return [[t*(W-.037),y,z],[t*W,mix(y,y1,.23),z],[t*W,y1,z]]
  }
  m.part(PAINT).panel(knots.map(skirt),(i,j)=>j===0?0xaeb4b6:white)
  const front=[-L+.214,-Z+.166,-Z+.239,-Z+.364]
  const levels=[y1,y2,y2+.143,H]
  m.part(bus?TRIM:PAINT).panel(levels.map((y,i)=>[[t*[W,side,side-.046,side-.143][i],y,front[i]],[t*[W,side,side-.046,side-.143][i],y,rear]]),bus?0xe8eeeb:white)
  const sx=t*(W+.01),a=-half*t
  const onSide=(y,z,h,width,part,c,extra=.0,texture)=>{
   const xx=bus||y<y1?W+.008:W+.003
   m.part(part).face(t*(xx+extra),y,z,width,h,a,c,texture)
  }
  if(bus){
   const bottom=y1+.109,h=y2-y1-.141
   onSide(y1-.02,.0,y2-y1+.045,2*L-.41,TRIM,0x121b20)
   for(let j=0;j<9;j++){
    const z=-4.361+j*1.102,door=t>0&&(j===0||!intercity&&j===4)
    const y=door?.324:bottom
    onSide(y,z,h+bottom-y,1.043,GLASS,0x1c3243,.01)
    if(hi){
     onSide(y2-.376,z,.024,1.041,TRIM,black,.018)
     onSide(y,z,y2-y,.018,TRIM,black,.017)
     if(door){
      for(const v of [-1,1])onSide(y,z+.505*v,y2-y,.102,TRIM,black,.024)
      onSide(y,z,y2-y,.075,TRIM,black,.021)
      onSide(y,z,.092,1.066,TRIM,black,.026)
      onSide(.426,z,.032,.896,TRIM,0xe0ad48,.026)
     }
    }
   }
   onSide(y1+.025,0,.052,2*L-.417,TRIM,0x172123,.014)
   if(intercity){
    onSide(.931,.78,.17,8.08,TRIM,0x126087,.016)
    onSide(.824,.78,.058,8.08,TRIM,0xb68e43,.014)
    for(let j=-2;j<=2;j++)onSide(.47,j*.93,.782,.021,TRIM,0x647b7a,.016)
   }else onSide(.685,-1.552,.263,1.138,LABEL,white,.016,uv(15))
   onSide(y2+.052,0,.074,2*L-.626,PAINT,white,.014)
   onSide(y2-.074,0,.129,2*L-.491,TRIM,0x111817,.015)
   onSide(y2-.373,0,.041,2*L-.491,TRIM,0x142b2b,.02)
   for(let j=-3;j<4;j++)if(hi){
    onSide(.822,j+.19,.041,.106,METAL,alloy,.024)
    onSide(.832,j+.19,.012,.074,TRIM,black,.027)
    onSide(.539,j+.021,.028,.191,TRIM,0xf6d87e,.027)
   }
   if(hi){
    {
     for(let i=0;i<8;i++)onSide(.449+i*.051,4.321,.023,.996,TRIM,0x30484c,.009)
     for(let v of [-1,1])onSide(.405,v*1.414,.047,1.56,TRIM,0x365d4e,.009)
    }
    m.part(TRIM).tube(sx,2.641,-L+.083,t*(W+.327),2.61,-L-.289,.05,black,.041,6)
    m.box(t*(W+.326),2.436,-L-.297,.178,.367,.129,black)
    m.part(GLASS).face(t*(W+.326),2.292,-L-.223,.149,.29,0,screen)
   }
  }else{
   // Sliding panel van with a raked windshield, inset cab door and side livery.
   const x=t*(W+.008)
   m.part(GLASS).quad([x,y1,-L+.219],[x,y1,-.796],[x,y2-.044,-.796],[x,y2-.044,-Z+.215],screen)
   onSide(y1+.221,.948,.56,2.676,LABEL,white,.006,uv(14))
   onSide(.9,.91,.11,3.037,TRIM,0x16665a,.01)
   if(hi){
    for(let z of [-.705,-.483,2.306])onSide(.481,z,1.599,.014,TRIM,0x515559,.012)
    onSide(.803,-.891,.059,.163,TRIM,black,.021)
    onSide(.79,-.276,.067,.174,TRIM,black,.021)
    onSide(.349,.254,.087,1.745,TRIM,0x171e23,.011)
    mirrors(m,t,W,1.227,-1.76,true)
   }
  }
  for(let u of [-1,1]){
   if(bus&&u<0)continue
   const back=u>0,c=back?TAIL:HEAD
   const a=back?0:PI,zz=back?L+.017:-L-.015
   m.part(TRIM).face(t*.65*W,.431,zz,.469,.323,a,black)
   m.part(c).face(t*.65*W,.511,zz+u*.007,.423,.185,a,back?0xb32116:0xd9e3ee)
   if(hi){
    m.part(t<0?LEFT:RIGHT).face(t*.65*W,.465,zz+u*.013,.398,.032,a,0xf2ab41)
    if(!back){
     m.part(HEAD).face(t*.65*W,.628,zz+u*.014,.411,.039,a,0xe8f3ff)
     m.part(METAL).face(t*.65*W,.741,zz+u*.022,.418,.027,a,alloy)
    }
   }
  }
 }
 m.part(TRIM).box(0,.42,0,2*W-.49,.314,2*L-.363,0x171b1e)
 m.part(bus?TRIM:PAINT).box(0,H-.04,(L-Z+.145)*.5,side*2-.239,.089,L+Z-.197,bus?0xe4e6db:white)
 m.part(PAINT).box(0,(y0+H-.061)*.5,L-.087,2*side-.041,H-y0-.061,.174,white)
 m.part(TRIM).face(0,y0-.024,L+.008,1.778*W,.156,0,0x242e33)
 if(!bus){
  m.part(TRIM).face(0,y0+.011,-L-.008,1.62*W,.148,PI,0x181e21)
  m.part(TRIM).face(0,.391,-L-.019,.886,.427,PI,black)
  for(let j=0;j<4;j++)m.part(METAL).face(0,.659+j*.036,-L-.028,.816,.012,PI,alloy)
 }
 if(bus){
  const nose=(s,t,xtra=.0)=>[[0,.504+t,-L-.028-xtra],[s*.523,.514+t,-L-.027-xtra],[s*.767,.556+t,-L-.022-xtra],[s*.98,.679+t,-L-.01-xtra],[s*1.131,.822+t,-L+.014-xtra],[s*1.193,1.024+t,-L+.077-xtra]]
  for(const s of [-1,1]){
   const row=nose(s,0)
   m.part(TRIM).panel([row,row.map(([x,,z])=>[x,1.096,z+.023])],0x161e24)
   m.part(METAL).panel([nose(s,-.017,.009),nose(s,.016,.009)],chrome)
   const lamp=[[.584,.532,-.021],[.774,.598,-.021],[.942,.766,-.009],[1.04,.846,.008],[1.109,.92,.016]]
   const strip=(dy,sx=0,dz=.02)=>lamp.map(([x,y,z])=>[s*(x+sx),y+dy,-L+z-dz])
   m.part(HEAD).panel([strip(.012),strip(.036)],0xcce3ea)
   m.part(TRIM).ellipsoid(s*.923,.726,-L-.019,.195,.083,.055,0x111820,13,5)
   for(let i=0;i<2;i++)m.part(HEAD).ellipsoid(s*(.853+i*.149),.712+i*.042,-L-.062,.045,.037,.021,0xf0f2e5,8,4)
   m.part(TRIM).ellipsoid(s*1.003,.388,-L+.001,.082,.076,.033,0x2c3e40,9,5)
   m.part(HEAD).ellipsoid(s*1.004,.389,-L-.024,.049,.046,.021,0xd3dcdc,8,5)
   m.part(TRIM).face(s*.986,.99,-L-.018,.121,1.777,PI,0x19242b)
  }
  m.part(METAL).ellipsoid(0,.746,-L-.033,.107,.05,.016,chrome,10,5)
  m.part(TRIM).box(0,H+.141,.629,1.734,.307,4.42,0xd6dcd8)
  if(hi){
   for(let z of [-.82,.52,1.731]){
    m.part(TRIM).pole(0,H+.309,z,.548,.032,black,.547,22)
    m.part(METAL).pole(0,H+.343,z,.155,.022,alloy,.149,15)
    for(let i=0;i<13;i++)m.part(TRIM).box(0,H+.361,z+(i-6)*.078,.862,.027,.026,0x5b676a)
   }
   m.part(TRIM).face(0,2.319,-L+.007,1.976,.475,PI,0x11191e)
   for(const t of [-1,1])m.tube(t*.629,1.174,-L+.006,t*.189,1.493,-L+.038,.014,black,.019,5)
  }
  if(!intercity)m.part(LABEL).face(0,2.395,-L+.001,1.394,.301,PI,white,uv(13))
  m.part(GLASS).face(0,1.324,L+.005,2.19,1.48,0,screen)
  if(!intercity)m.part(LABEL).face(0,2.408,L+.017,1.679,.344,0,white,uv(13))
  if(hi)for(let j=0;j<8;j++)m.part(TRIM).face(0,.817+.049*j,L+.018,1.834,.026,0,0x4b6065)
 }else{
  for(let t of [-1,1])m.part(GLASS).face(t*.421,1.272,L+.013,.739,.741,0,0x1d3040)
  m.part(TRIM).face(0,.704,L+.013,.022,1.561,0,0x39464f)
  m.part(TRIM).face(.176,.994,L+.014,.179,.046,0,black)
 }
 registration(m,-L-.043,bus?.358:.536,-1,bus?1.092:1)
 registration(m,L+.022,.569,1,bus?1.092:1)
}


const patterns=new Map()
function prototypeOf(kind,detail){
 const key=kind+(detail?100:0)
 if(!patterns.has(key)){
  const m=new Coachwork(detail)
  if(kind===2||kind===3||kind===7)commercial(m,kind)
  else passengerCar(m,kind)
  wheels(m,kind)
  patterns.set(key,m.finish())
 }
 return patterns.get(key)
}
const transform=new T.Object3D(),color=new T.Color()
function batch(mat,kind,hi,count){
 const base=prototypeOf(kind,hi),g=new T.BufferGeometry()
 for(let key in base.attributes)g.setAttribute(key,base.attributes[key])
 g.setIndex(base.index);g.boundingSphere=base.boundingSphere
 const state=new T.InstancedBufferAttribute(new Float32Array(count*4),4)
 state.setUsage(T.DynamicDrawUsage)
 g.setAttribute('xjDrive',state)
 const [w,l,,,,h]=dims[kind]
 const box=new T.InstancedBufferAttribute(new Float32Array(3*count),3)
 for(let j=0;j<count;j++)box.setXYZ(j,w+.094,h*.5+.033,l+.1)
 g.setAttribute('xjBox',box)
 const mesh=new T.InstancedMesh(g,mat,count)
 mesh.name='fleet '+kind+(hi?' · near':' · far')
 mesh.matrixAutoUpdate=false
 mesh.castShadow=hi;mesh.receiveShadow=true
 mesh.userData.ownsInstanceGeometry=true
 return mesh
}
function add(mesh,n,x,y,z,a,paint,number,phase=0,stop=0,run=0,grade=0,roll=0){
 transform.position.set(x,y,z)
 transform.rotation.set(grade,-a,roll,'YXZ')
 transform.updateMatrix()
 mesh.setMatrixAt(n,transform.matrix)
 mesh.setColorAt(n,color.setHex(paint))
 mesh.geometry.attributes.xjDrive.setXYZW(n,phase,stop,run,number)
}
export function parkedLot(k,groups,seed,heightAt=null){
 if(!groups.length)return
 const r=random(seed),slots=new Map()
 for(let [x,z,a,kind] of groups){
  const id=floor((x+29)/68)*1024+floor((z+38)/74)
  if(!slots.has(id))slots.set(id,[])
  if(kind==null)kind=familyType(r)
  const paint=kind===7?choice([0xfffbef,0xdde6e5,0xf7fafb],r):civilianPaint(kind,r)
  const y=heightAt?heightAt(x,z):0
  slots.get(id).push({x,y,z,a,kind,number:kind===6?6+floor(r()*4):floor(r()*6),paint})
  const [W,L]=dims[kind]
  k.get('shadow').flat(x,y+.119,z,4.31*W,L*2.96,a,0x0a0e12)
  k.get('shadow').flat(x,y+.12,z,W*2.61,L*2.42,a,0x090a0c)
 }
 // Distant rows keep their silhouettes and lose detailed wheel hardware.
 ;(k.after??=[]).push(root=>{
  for(const spots of slots.values()){
   const lod=new T.LOD(),p=spots.reduce((p,v)=>[p[0]+v.x,p[1]+v.z],[0,0]).map(v=>v/spots.length)
   lod.position.set(p[0],.102,p[1]);lod.updateMatrix();lod.matrixAutoUpdate=false
   const varieties=new Set(spots.map(v=>v.kind))
   for(const hi of [true,false]){
    const row=new T.Group()
    for(const kind of varieties){
     const list=spots.filter(v=>v.kind===kind)
     const mesh=batch(k.mats.fleet,kind,hi,list.length)
     for(let i=0;i<list.length;i++){
      const v=list[i]
      add(mesh,i,v.x-p[0],v.y,v.z-p[1],v.a,v.paint,v.number)
     }
     row.add(mesh)
    }
    lod.addLevel(row,hi?0:74,.15)
   }
   lod.addLevel(new T.Group(),710,.1)
   root.add(lod)
  }
 })
}
export class TrafficFleet{
 constructor(env,parent,cars){
  this.cars=cars;this.env=env;this.parent=parent
  this.pool=new Map()
  const shadow=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-half),env.mats.shadow,cars.length)
  shadow.count=0;shadow.renderOrder=4;shadow.frustumCulled=false
  for(let j=0;j<cars.length;j++)shadow.setColorAt(j,color.setHex(0x120f0b))
  this.shadow=shadow;parent.add(shadow)
  const halo=new T.InstancedMesh(new T.PlaneGeometry(1.21,1.12),env.mats.glow,cars.length*4)
  halo.count=0;halo.renderOrder=7;halo.frustumCulled=false
  this.halo=halo;parent.add(halo)
 }
 draw(p){
  const {pool,cars,shadow,halo,env,parent}=this
  shadow.count=halo.count=0
  const threshold=env.quality==='low'?47:88
  for(const mesh of pool.values())mesh.count=0
  for(const c of cars){
   if(!c.live)continue
   const kind=c.kind,[W,L,r]=dims[kind],hi=dist2(p,c)<threshold**2
   const key=kind+(hi?100:0)
   let mesh=pool.get(key)
   if(!mesh){
    mesh=batch(env.mats.fleet,kind,hi,cars.filter(v=>v.kind===kind).length)
    mesh.count=0;mesh.frustumCulled=false;parent.add(mesh);pool.set(key,mesh)
   }
   add(mesh,mesh.count++,c.x,c.y,c.z,c.h,c.paint,c.plate,(c.path||0)/r,c.brake?1:0,c.indicator||1,c.tilt||0,c.roll||0)
   transform.position.y+=.034;transform.scale.set(W*3.98,1,L*2.78)
   transform.updateMatrix();shadow.setMatrixAt(shadow.count++,transform.matrix)
   transform.scale.set(1,1,1)
   if(env.night>.013||env.weather===2){
    const x=kind===3?.825:kind===2?.65:.595,co=cos(c.h),si=sin(c.h)
    for(const s of [-1,1])for(const u of [-1,1]){
     const Z=(L+.073)*u,X=s*x
     transform.position.set(c.x+X*co-Z*si,c.y+.682-Z*(c.tilt||0),c.z+Z*co+X*si)
     transform.rotation.set(0,-c.h+(u<0?PI:0),0)
     transform.updateMatrix()
     halo.setColorAt(halo.count,color.setHex(u<0?0xfff3c6:0xff2812))
     halo.setMatrixAt(halo.count++,transform.matrix)
    }
   }
  }
  for(const mesh of pool.values()){
   mesh.visible=mesh.count>0
   if(mesh.visible){
    mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
    mesh.geometry.attributes.xjDrive.needsUpdate=true
   }
  }
  shadow.instanceMatrix.needsUpdate=true
  if(halo.count)halo.instanceMatrix.needsUpdate=halo.instanceColor.needsUpdate=true
  halo.visible=halo.count>0;shadow.visible=shadow.count>0
 }
}

