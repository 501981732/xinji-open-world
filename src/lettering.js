import {PI,TAU,cos,sin,max,min} from './math.js'
import {tex,canvas,white,faceUV} from './mesh.js'
// Transparent, freestanding type. No commercial art or photographs are baked in.
const symbols=[
 ['辛集站','#bc2023'],['辛集南站','#a91b1c'],['进站口','#fffbde','Entrance'],['出站口','#fffede','Exit'],
 ['售票处','#fffde9','Tickets'],['候车厅','#ffffff','Waiting Hall'],['辛　集','#203e66','XINJI'],['辛 集 南','#203e66','XINJINAN'],
 ['河北辛集中学','#aa2e26'],['学不忘国','#b73227'],['河北一集市场','#bd2925'],['旭门','#f5d498'],
 ['霞门','#f5d498'],['和平公园','#9f4939'],['清河湾公园','#8e4838'],['赵望云艺术馆','#a24f37'],
 ['辛集滑冰馆','#ce2930'],['农民画美术馆','#872e2d'],['云水间','#e5c789'],['辛集客运站','#b52627'],
 ['辛集市人民政府','#f7c179'],['润泽湖公园','#a92c23'],['辛集中学','#a83629'],['辛中桥','#fef7dc'],
 ['澳森全民健身中心','#fff7e9'],['体育馆','#fcf2d3'],['锦绣湿地','#9f3024'],['浣溪园','#edca82'],
 ['校园警卫室','#f6de8a'],['皮都国际酒店','#f9ebc9'],['辛集国际皮革城','#ffe3a1'],['学不忘民','#b73227'],
 ['金鹿公园','#edc888'],['福源','#fae6b5'],['辛中公园','#963e2f'],['森林公园','#923520'],
 ['烈士纪念馆','#f0c064'],['革命烈士永垂不朽','#c49955'],['辛集滑冰馆','#ffffff'],['辛集滑冰馆','#f0ead6','XINJI SKATING RINK'],
 ['XINJI','#fcf6da','XINJI SKATING RINK'],['束鹿园','#8b3731'],['芳华公园','#943b22'],['辛集市烈士陵园','#d1b37a'],
 ['辛集市第一中学','#e5c479','NO. 1 MIDDLE SCHOOL OF XINJI'],['富文自公爱诚','#624e30'],['强明由正国信','#624e30'],['民和平法敬友','#624e30'],
 ['主谐等治业善','#624e30'],['校园警卫室','#fbf7ea'],
 ['孔雀城','#f8d69e'],['公园首府','#f2d194'],['翡翠园','#f7dcac'],['卓玺公馆','#efd39e'],
 ['归 途 · 辛 集','#f0d7ab','XINJI    /    PHOTO JOURNAL'],['家乡影像展　·　游戏创作','#f5e9d3'],
 ['辛中公园','#364632'],['教泽宏深','#328891'],['孔子','#513f2b'],['朱熹','#513f2b'],
 ['蔡元培','#513f2b'],['徐特立','#513f2b'],['刘泽如','#513f2b'],['赵望云','#513f2b'],
 ['公木','#513f2b'],['曹日昌','#513f2b'],['陈挹芬','#eed59a'],['辛中砖墙','#d8cba4'],
 ['清利寺','#ffdc76'],['大雄宝殿','#eabc66'],['观音阁','#efc56a'],['天王殿','#ffd475'],
 ['百合御景城','#f1dcaa'],['原辅材料市场','#f9de99'],['皮革面料','#fde8c6'],['五金拉链','#fdf8df'],
 ['毛皮批发','#fce4a1'],['服装辅料','#ffefdd'],['里衬布艺','#fff1ce'],['皮具配件','#fef7ea'],
 ['辛集市第一医院','#ffd270'],['辛集市第一医院','#c92727'],['P','#ffffff'],['门　诊','#ffffff'],
 ['住 院 部','#9c3832'],['出　口','#fff1cb'],['入　口','#fff1cb'],['停 车 场','#f2f5fe'],
 ['辛集镇第十二小学','#ffd893'],['裴辛庄新民居','#ecd28a'],
 ['都市118连锁酒店','#fff5e5'],['鸿运箱包厂','#fff6ea'],['鑫源箱包厂','#fff6ea'],['羊杂汤','#ffead6'],
 ['麻辣烫','#ffe9bf'],['石运集团','#224f7c'],['候车室','#ffffff'],['进站检票','#fff8e1'],
 ['售票窗口','#fff1c9'],['托 运','#fff9e6'],
 ['辛集站欢迎您','#cfe7f0'],['1','#f5f7ff'],['辛 集 站','#ffffff'],['出租车','#ffecbc'],
 ['清河湾','#e6c18b'],['清河湾C区','#e6c18b'],['清河湾D区','#f5d393'],['清河湾E区','#edc18d'],
 ['清河湾 北区','#fdedc3'],['清河湾 东区','#f1c990'],
 ['时代华府','#ffdd9a'],['时代华府·西美','#ebc89a'],['格林印象','#e9d2b8'],
 ['达沃斯小镇','#e7cfa5'],['鑫苑丽景','#f8db9b'],['尚璟公馆','#f7d186'],['天润家园','#f0d49d'],['九方文昌园','#efd49c'],['柳芳居','#efdda8'],['鑫瑞花园','#f5e1b2'],
 ['京州幸福城','#ac2425'],['澳森诚园','#ecd2a6'],['和谐家园','#e3bf7a'],['华宇帝景','#f9dcac'],['北国商城','#c32225'],['信誉楼商厦','#ffdc93'],['信誉楼百货辛集店','#ce9557'],
 ['百年梨园','#f7d891'],['苗家营村','#ffebcb'],['一路梨香','#fcf2da']
]
const cols=7,rows=Math.ceil(symbols.length/cols)
const vertical=j=>[8,37,38,45,46,47,48].includes(j)
const family='"PingFang SC","Microsoft YaHei",sans-serif'
export function lettering(){
 return tex(canvas(512*cols,176*rows,(c)=>{
  for(let j=0;j<symbols.length;j++){
   const [name,color,small]=symbols[j],w=512,h=176
   c.save();c.translate(j%cols*w,Math.floor(j/cols)*h);c.beginPath();c.rect(0,0,w,h);c.clip()
   c.textAlign='center';c.textBaseline='middle'
   let size=small?105:147
   const face=j===0||j===1||j>=44&&j<=48||j>=56&&j<90||j===125||j===126?'"STKaiti","Kaiti SC","KaiTi",'+family:j>=8&&j<=19?'"Songti SC","STSong","SimSun",'+family:family
   c.font='bold '+size+'px '+face;c.lineJoin='round'
   const count=Array.from(name).length
   if(vertical(j)){
    // Lay the long axis along the 512 px texture dimension.
    const step=(w-17)/count
    c.font='bold '+step+'px '+face;c.fillStyle=c.strokeStyle=color
    c.translate(0,h/2);c.rotate(-PI/2);c.scale(153/step,1);c.lineWidth=2.75
    for(let i=0;i<count;i++){
     const y=8+(i+.5)*step
     c.strokeText(name[i],0,y,step);c.fillText(name[i],0,y,step)
    }
    c.restore();continue
   }
   for(let i=0;i<count;i++){
    const x=w*.5+(i-(count-1)*.5)*(w-28)/count
    const y=small?64:89,maxw=(w-35)/count*.93
    c.lineWidth=3.1;c.strokeStyle=color;c.strokeText(name[i],x,y,maxw)
    c.fillStyle=color;c.fillText(name[i],x,y,maxw)
   }
   if(small){
    c.font='600 41px "Barlow",sans-serif'
    c.fillText(small,256,142,444)
   }
   c.restore()
  }
 }))
}
export function letters(p,id,x,y,z,w,h,a=0,depth=0,shade=white){
 const uv=faceUV(id%cols,Math.floor(id/cols),cols,rows,.0006)
 const stamp=(key,d,drop,c)=>{
  const batch=p.k.get(key),X=x+sin(a)*d,Y=y-drop,Z=z-cos(a)*d
  if(!vertical(id))return batch.face(X,Y,Z,w,h,a,c,uv)
  const l=w*.5*cos(a),r=w*.5*sin(a)
  batch.quad([X-l,Y+h,Z-r],[X-l,Y,Z-r],[X+l,Y,Z+r],[X+l,Y+h,Z+r],c,uv)
 }
 if(depth>0){
  for(let j=0;j<3;j++){
   const off=depth*(1-j/3)
   stamp('letterBack',off,.02,0x594d3a)
  }
 }
 stamp('letter',0,0,shade)
}

export function flatType(p,id,x,y,z,w,d,a=0){
 p.k.get('engraved').flat(x,y,z,w,d,a,white,faceUV(id%cols,Math.floor(id/cols),cols,rows,.0006))
}
