import * as T from 'three'
import {canvas,tex} from './mesh.js'
import {TAU,sin,cos,random,choice,floor} from './math.js'

// Eight sprays from the same species at different distances. Each flower
// is painted in perspective around a dark centre. The low-detail sprites
// carry whole branch systems, the near LOD uses multiple individual forks.
export function flowerAtlas(pear=false){
 const w=384,r=random(9503892)
 return tex(canvas(w*4,w*2,c=>{
  const palette=pear?['#fffcf7','#fffdf8','#f9f9f1','#fffffa','#f4f5ee','#f1f0de','#edf3e7']:['#f9e8df','#fff2ed','#f9e5df','#f7d6d5','#fcf0ee','#f5dce2','#ffede7','#f8dcdc']
  const stroke=(x,y,u,v,a,color)=>{
   c.lineWidth=a;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  for(let j=0;j<8;j++){
   c.save();c.translate((j%4)*w,floor(j/4)*w);c.beginPath();c.rect(6,6,w-12,w-12);c.clip()
   const near=j===0||j===1||j===3,flowers=[],branches=pear?near?9:26:near?15:29
   const bloom=(x,y,s)=>{
    const a=r()*TAU,compress=.54+r()*.56,hue=choice(palette,r)
    c.fillStyle=hue
    c.beginPath()
    for(let k=0;k<5;k++){
     const h=a+k*TAU/5,X=x+cos(h)*s*.486,Y=y+sin(h)*s*compress*.486
     c.moveTo(X,Y);c.ellipse(X,Y,s*.59,s*.398*compress,h,0,TAU)
    }
    c.fill()
    c.fillStyle=pear?r()>.5?'#a9b452':'#aaa446':r()>.5?'#c57874':'#c9945e'
    c.beginPath();c.arc(x,y,s*.211,0,TAU);c.fill()
    if(s>3.9){
     stroke(x,y,x+s*.37,y-s*.17,.83,'#f9c384')
     stroke(x,y,x-s*.146,y-s*.28,.7,'#ffc292')
     if(pear){
      c.fillStyle='#7b493b'
      for(let k=0;k<6;k++){
       const b=a+k*TAU/6
       c.beginPath();c.arc(x+.27*s*cos(b),y+.27*s*sin(b)*compress,.086*s,0,TAU);c.fill()
      }
     }
    }
   }
   for(let k=0;k<branches;k++){
    const h=k*2.3999632297+.32,radius=139*Math.sqrt((k+.5)/branches)
    const x=192+cos(h)*radius,y=181+sin(h)*radius
    const a=193+(x-187)*.33+(r()-.5)*22,b=324-(291-y)*.437
    const bark=r()<.5?'#6f5147':'#503d39'
    stroke(192,355,a,b,near?2.4:1.7,bark)
    stroke(a,b,x,y,near?1.5:1.2,bark)
    for(let i=0;i<6;i++){
     const rot=TAU*r(),u=x+cos(rot)*(11+r()*29),v=y+sin(rot)*(20+r()*21)
     stroke((x*2+a)/3,(y*2+b)/3,u,v,1.12,bark)
     const clusters=pear?near?6:9:near?9:13
     for(let j=0;j<clusters;j++){
      const a=r()*TAU,rad=Math.sqrt(r())*19
      flowers.push([u+cos(a)*rad,v+sin(a)*rad,(pear?near?5.74:2.6:near?3.7:2.1)*(r()+.76)])
     }
    }
   }
   for(const p of flowers)bloom(...p)
   c.restore()
  }
  // The lower left corner is reserved for solid trunk vertices.
  c.fillStyle='#fff';c.fillRect(0,2*w-5,5,5)
 }))
}
export function blossomMaterials(m,U,diffuse,paint,tree,sway,bark){
 const flowering=pear=>paint(diffuse({map:tree.leaf,alphaTest:.365}),pear?'pearwood':'sakura',U,{
  move:sway,
  map:`
   bool timber=vMapUv.x<.002&&vMapUv.y<.002;
   vec4 swatch=texture2D(map,vMapUv);
   float range=length(cameraPosition-xjWorld);
   if(!timber){
    diffuseColor.rgb*=swatch.rgb;
    diffuseColor.a*=swatch.a+min(swatch.a*1.3,smoothstep(30.,177.,range)*.17);
   }else{
    ${bark}
   }`,
  color:`
   if(!timber){
    float shade=clamp(vColor.g*3.74,.39,1.41);
    vec3 blossom=${pear?'vec3(1.064,1.043,.987)':'vec3(1.112,.952,.994)'}*shade;
    vec3 leaf=mix(vColor.rgb*1.21,blossom,xjSpring);
    leaf=mix(leaf,vec3(.592,.119,.034)*shade,xjAutumn);
    leaf=mix(leaf,vec3(.168,.119,.091)*shade,xjWinter);
    diffuseColor.rgb*=leaf;
   }else diffuseColor.rgb*=vColor.rgb;`,
  normal:'if(!timber)normal*=faceDirection;',
  light:`
   if(!timber){
    float backlit=pow(max(0.,dot(normalize(xjWorld-cameraPosition),xjSun)),3.);
    outgoingLight+=diffuseColor.rgb*(.162+.289*backlit)*(1.-xjNight);
   }`
 })
 m.sakura=flowering(false)
 const depth=m.canopy.userData.depthMaterial
 const z=m.sakura.userData.depthMaterial=depth.clone()
 z.onBeforeCompile=depth.onBeforeCompile;z.customProgramCacheKey=depth.customProgramCacheKey
 const leaf=tree.leaf
 let petals,pearPetals
 const apply=()=>{
  if(!m.pearwood)return
  if(U.xjSpring.value&&!pearPetals)pearPetals=flowerAtlas(true)
  m.pearwood.map=m.pearwood.userData.depthMaterial.map=U.xjSpring.value?pearPetals:m.sakura.map
 }
 m.orchardMaterial=()=>{
  if(!m.pearwood){
   m.pearwood=flowering(true)
   const d=m.pearwood.userData.depthMaterial=depth.clone()
   d.onBeforeCompile=depth.onBeforeCompile;d.customProgramCacheKey=depth.customProgramCacheKey
   apply()
  }
  return m.pearwood
 }
 m.setSpring=(value,winterTwigs)=>{
  if(value&&!petals)petals=flowerAtlas()
  m.sakura.map=z.map=value?petals:winterTwigs||leaf
  U.xjSpring.value=value?1:0
  apply()
 }
 m.petal=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:U,
  vertexShader:`
   uniform float xjTime;
   varying vec3 tint;
   void main(){
    float phase=uv.x;
    float t=xjTime*(.147+phase*.072)+phase*118.;
    float a=6.28318*fract(t);
    vec3 center=position;
    vec3 p=center;
    if(uv.y>.1){
     // A slow gust, a fluttering turn, then a brief rest on the pavement.
     float s=smoothstep(.0,.96,fract(t));
     p.x+=3.44*s+.234*sin(2.0*a+phase*62.)+.28*sin(phase*3.+xjTime*1.6);
     p.y+=max(.0,(1.-s)*4.26+.131*sin(3.0*a)*sin(a));
     p.z+=.22*sin(5.0*a+phase*31.)+sin(a+phase*13.)*.536;
    }
    float u=phase*44.+a*1.87;
    float roll=uv.y>.1?4.1*a+45.*phase:0.;
    vec2 curl=vec2(normal.x,normal.y*cos(roll));
    p.x+=cos(u)*curl.x-sin(u)*curl.y;
    p.z+=sin(u)*curl.x+cos(u)*curl.y;
    p.y+=normal.y*sin(roll);
    tint=(normal.z<.5?vec3(1.,.593+phase*.29,.701+phase*.237):vec3(1.,.97,.86+phase*.124))*(.74+.325*abs(cos(roll)));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   uniform float xjNight;uniform float xjSpring;
   varying vec3 tint;
   void main(){
    if(xjSpring<.5)discard;
    gl_FragColor=vec4(tint*(1.-xjNight*.78),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 m.petal.userData.noCast=true
}
export function scatter(k,x,y,z,r,moving,pear=false){
 const b=k.get('petal'),n=b.p.length/3
 const phase=r(),size=(moving?.022:.014)*(r()*.9+.814)
 for(const [a,u] of [[-.9,0],[.25,-.7],[1,.06],[.26,.68]]){
  b.vertex([x,y,z],[a*size,u*size,+pear],[1,1,1],phase,+moving)
 }
 b.index.push(n,n+1,n+2,n,n+2,n+3)
}

