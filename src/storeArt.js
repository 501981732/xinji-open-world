import {PI,cos,sin,random} from './math.js'
import {canvas,tex,white} from './mesh.js'

// Painted details for the department store and its fictional cinema posters.
// These designs, screening times, tickets and advertising are local artwork.
const rects={
 silk:[0,0,1024,512], pear:[1024,0,512,768], rail:[1536,0,512,768],
 home:[0,512,1024,576],letter:[0,1088,512,768],bus:[512,1088,512,768],
 marquee:[1024,768,1024,200], office:[1024,968,1024,322],
 food:[1024,1290,1024,224],directory:[1024,1514,760,510],
 ticket:[0,1856,1024,176],exit:[1792,1514,256,112],lift:[1792,1626,256,398]
}
export function poster(k,id,u,y,v,w,h,a=0){
 const [x,b,d,H]=rects[id],m=2.6
 k.get('screenArt').face(u,y,v,w,h,a,white,[(x+m)/2048,1-(b+H-m)/2048,(x+d-m)/2048,1-(b+m)/2048])
}
export function shopArt(){
 const r=random(7795)
 return tex(canvas(2048,2048,c=>{
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const dot=(x,y,r,col)=>{
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  const mark=(s,x,y,b,col,w=970,style='sans',weight=700,align='center')=>{
   c.textAlign=align;c.textBaseline='middle'
   c.fillStyle=col
   const face=style==='song'?'"Songti SC","STSong","SimSun",serif':style==='en'?'Barlow,Arial,sans-serif':'"PingFang SC","Microsoft YaHei",sans-serif'
   c.font=weight+' '+b+'px '+face
   c.fillText(s,x,y,w)
  }
  const path=(pts,col,close=true,width=1)=>{
   c.beginPath()
   for(const [x,y] of pts)c.lineTo(x,y)
   if(close){c.closePath();c.fillStyle=col;c.fill()}
   else{c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  }
  const fade=(h,...colors)=>{
   const g=c.createLinearGradient(0,0,0,h)
   colors.forEach((q,i)=>g.addColorStop(i/(colors.length-1),q));return g
  }
  const skyline=(base,scale,tint)=>{
   for(let x=-6;x<1100;){
    const w=(8+r()*33)*scale,h=(17+r()**2*115)*scale
    rect(x,base-h,w,h+3,tint)
    if(h>70)rect(x+w*.27,base-h-7,w*.45,10,tint)
    for(let v=base-h+5;v<base-5;v+=8*scale)for(let u=x+4;u<x+w-4;u+=6*scale){
     if(r()>.761)rect(u,v,2*scale,3*scale,'#ffd69f99')
    }
    x+=w+scale*1.3
   }
  }
  const stars=(w,h,col)=>{
   for(let j=0;j<92;j++)dot(r()*w,r()*h,r()*1.3+.5,col)
  }
  const cream='#ffebbd',paper='#faefdc'
  for(const [id,[x,y,w,h]] of Object.entries(rects)){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   const line=(s,x,y,b,col,w=948)=>mark(s,x,y,b,col,w,'en',700)
   rect(0,0,w,h,'#202629')
   if(id==='silk'){
    rect(0,0,w,h,fade(h,'#792022','#c7362a','#f77937'))
    for(let i=0;i<35;i++){
     const a=[]
     for(let s=0;s<1055;s+=14)a.push([s,385+66*sin(i*.023+s*.008)+i*4.2])
     path(a,'#ffdf82aa',false,1.6)
    }
    for(let i=0;i<8;i++){
     c.save();c.translate(785,238);c.rotate(PI*i/4)
     c.fillStyle='#efac56';c.beginPath();c.ellipse(0,-88,34,84,0,0,PI*2);c.fill();c.restore()
    }
    dot(785,238,43,cream)
    line('X I N J I    /    2 0 2 6',289,103,36,cream)
    mark('家的好时光',316,218,96,paper,535,'song')
    mark('四 季 好 物　常 来 常 新',310,329,37,cream,524)
   }else if(id==='home'){
    rect(0,0,w,h,fade(h,'#151f41','#834769','#e99b6e','#19283b'))
    stars(w,192,'#fff6d995')
    dot(795,271,136,'#ffe4a0')
    skyline(399,.974,'#93556b');skyline(443,1.14,'#48374c')
    rect(0,442,w,h-442,'#202338')
    for(let j=0;j<130;j++){
     const X=r()*w,Y=r()*132+445
     rect(X,Y,4+r()*58,1+r()*2,X>682&&X<943?'#dca07975':'#98758a43')
    }
    const arch=[[0,428],[122,330],[324,304],[429,324],[642,408],[549,446],[450,424],[277,386],[174,398],[32,459]]
    path(arch,'#1b2031')
    mark('归 途',273,182,129,paper,512,'song',800)
    line('X I N J I    /    H O M E W A R D',276,282,23,cream)
    mark('辛集的一天',510,507,38,paper,734,'song')
   }else if(id==='pear'){
    rect(0,0,w,h,fade(h,'#103533','#3d674b','#abc48d'))
    dot(346,249,147,'#efca77')
    for(let i=0;i<10;i++){
     const x=307-233*r(),y=693-445*r()
     path([[0,730],[x,y],[x-54,y-100]],'#263d32',false,7+r()*9)
     for(let t=0;t<28;t++){
      const X=x+r()*157-63,Y=y+r()*104-72
      for(let s=0;s<5;s++)dot(X+6*cos(s*PI*.4),Y+6*sin(s*PI*.4),4+r()*5,'#f6e7d9')
      dot(X,Y,3,'#df9d23')
     }
    }
    mark('梨花又开',252,106,81,paper,411,'song')
    line('S P R I N G    I N    X I N J I',254,169,20,cream)
    mark('梨 园 里 的 第 一 束 光',258,695,30,'#173332',436)
   }else if(id==='rail'){
    rect(0,0,w,h,fade(h,'#252543','#b97464','#f8c36e'))
    dot(246,304,134,'#ffd384');skyline(413,1.06,'#543644')
    path([[0,419],[512,419],[512,768],[0,768]],'#392b38')
    for(const dx of [-1,1]){
     path([[256,415],[256+dx*192,769],[256+dx*217,769]],cream)
     for(let i=0;i<6;i++){
      const X=256+dx*(82+i*i*5.1),H=65+i*i*6
      rect(X,448-H,3,1.4*H,'#201e32');rect(X-20,460-H,42,4,'#201e32')
     }
    }
    for(let j=0;j<16;j++)rect(256-j*j*.795,433+j*j*1.34,j*j*1.59,2+j*.34,'#977466')
    mark('站台',256,135,115,cream,454,'song')
    line('T H E   P L A T F O R M',254,214,22,paper)
   }else if(id==='letter'){
    rect(0,0,w,h,'#e2b779')
    for(let i=0;i<15;i++)rect(0,248+22*i,520,1,'#83543e78')
    c.save();c.translate(252,419);c.rotate(-.2)
    rect(-187,-112,386,247,'#fdf0d0')
    path([[-182,-100],[0,16],[192,-100]],'#c3875a',false,6)
    dot(0,18,46,'#b03126');mark('辛',0,18,45,paper)
    c.restore()
    mark('皮都来信',256,128,92,'#8f3b2f',435,'song')
    line('A  L E T T E R    H O M E',254,683,23,'#64392f')
   }else if(id==='bus'){
    rect(0,0,w,h,fade(h,'#174563','#90c1c5','#dfac69'))
    dot(365,264,108,'#e8d18a');skyline(434,.75,'#28616d')
    rect(0,434,w,337,'#1e383e')
    for(let j=0;j<2;j++)rect(113+j*243,535,47,91,'#161f24')
    rect(88,272,342,313,'#8ab748');rect(99,283,320,181,'#183549')
    rect(145,283,229,35,'#152627');line('503    辛   集',256,300,24,cream)
    for(const i of [130,388])dot(i,524,23,paper)
    rect(216,544,84,25,'#d6b05e')
    mark('下一站',256,126,88,paper,451,'song');line('O N    T H E    R O A D',256,682,25,cream)
   }else if(id==='marquee'){
    rect(0,0,w,h,'#2c2727')
    for(const y of [21,h-21])for(let x=16;x<w;x+=31)dot(x,y,5.17,'#f8d487')
    mark('金棕榈国际影城',450,102,86,cream,741)
    line('5F',893,103,82,paper)
   }else if(id==='office'){
    rect(0,0,w,h,'#241d24')
    mark('正在放映',194,58,49,cream)
    line('N O W    S H O W I N G',803,56,31,cream)
    rect(50,104,924,2,'#d8ba80')
    mark('归途',156,199,72,'#fff7eb',349,'song')
    mark('辛集的一天',455,204,44,paper,450)
    mark('家庭场',833,200,39,'#f9ca75')
    for(let j=0;j<74;j++)dot(42+j*13,286,1.71,cream)
   }else if(id==='food'){
    rect(0,0,w,h,'#812e26')
    mark('爆米花　·　饮 品',512,111,98,cream)
    for(const y of [15,200])rect(20,y,984,4,cream)
   }else if(id==='directory'){
    rect(0,0,w,h,'#182730')
    for(const [j,n] of ['影院','运动','服饰','百货','超市'].entries()){
     const b=j*93+71
     line(5-j+'F',118,b,54,cream)
     mark(n,310,b,43,paper)
     line(['CINEMA','SPORTS','FASHION','DEPARTMENT','MARKET'][j],557,b,25,paper,244)
     rect(34,b+42,688,1.6,'#878276')
    }
   }else if(id==='ticket'){
    rect(0,0,w,h,'#a93123');mark('售   票   处',512,92,94,cream)
   }else if(id==='exit'){
    rect(0,0,w,h,'#0e775a');mark('出 口',128,57,59,paper)
   }else if(id==='lift'){
    mark('↑',128,79,83,cream);line('5F',128,191,88,cream)
    mark('影厅',128,313,47,paper)
   }
   c.restore()
  }
 }))
}
