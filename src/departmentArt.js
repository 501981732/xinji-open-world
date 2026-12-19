import {PI,cos,sin,random} from './math.js'
import {canvas,tex,faceUV} from './mesh.js'

// Local poster series, drawn here without using the shop's brand creatives.
export function departmentArt(){
 return tex(canvas(1024,1152,t=>{
  const r=random(94821)
  const names=['掌中光影','春 日','一诺千金','藏进时光','一叶轻舟','平 原','归来有礼','雪梨初熟','辛 集','家乡好物','春华秋实','常回家看看']
  const inks=['#27648e','#794867','#fff5dc','#fff3ce','#14334b','#442428','#f9df9d','#37512c','#faeed9','#fff2bb','#592520','#fae4a8']
  const backs=[['#fffdf2','#b0d7fa'],['#f1d3dc','#fffcf5'],['#a30810','#ef4727'],['#261a3e','#8b1625'],['#d5faff','#529ccf'],['#efeeed','#d5ae9b'],['#bb0927','#71121a'],['#e7f0d3','#edc477'],['#532a1b','#e4b06c'],['#8d120d','#dd202e'],['#ffecd2','#ffc15b'],['#92091b','#dc3d32']]
  const dot=(x,y,a,b,c,ang=0)=>{t.fillStyle=c;t.beginPath();t.ellipse(x,y,a,b,ang,0,2*PI);t.fill()}
  const label=(s,x,y,size,c,normal=false)=>{
   t.textBaseline='middle';t.textAlign='center';t.fillStyle=c
   t.font=(normal?'500 ':'800 ')+size+'px "Songti SC","STSong","SimSun",serif'
   t.fillText(s,x,y,223)
  }
  const stroke=(c,w)=>{t.strokeStyle=c;t.lineWidth=w;t.stroke()}
  const box=(x,y,w,h,c)=>{t.fillStyle=c;t.fillRect(x,y,w,h)}
  const gold=(x,y,size=.85)=>{
   t.save();t.translate(x,y);t.scale(size,size)
   for(let i=0;i<5;i++){
    const a=-PI*.5+i*2*PI/5,x=16*cos(a),y=16*sin(a)
    dot(x,y,21,12,'#fffbeb',a);dot(x*.9,y*.9,11,5,'#fad3bb',a)
   }
   for(let j=0;j<8;j++)dot(cos(j*.785)*9,sin(j*.785)*9,2.18,2.18,'#9d4723')
   dot(0,0,6,6,'#f3bf50');t.restore()
  }
  for(let j=0;j<12;j++){
   t.save();t.translate(j%4*256,Math.floor(j/4)*384);t.beginPath();t.rect(0,0,256,384);t.clip()
   const grd=t.createLinearGradient(0,0,145,377);grd.addColorStop(0,backs[j][0]);grd.addColorStop(1,backs[j][1]);box(0,0,256,384,grd)
   for(let n=0;n<60;n++)dot(256*r(),384*r(),r()*15,r()*14,'#ffffff0b')
   const ink=inks[j]
   label(names[j],128,51,32,ink)
   label(['随拍随记','梨花又开','金饰　·　匠心','手作皮具','见山　见水','城市轻装','一份心意','脆甜爽口','故乡印象','皮都巧手','四季皆景','一城灯火'][j],128,89,14,ink,true)
   if(j===0){
    for(const side of [1,0]){
     t.save();t.translate(84+side*76,220-side*23);t.rotate(side?.16:-.15)
     t.fillStyle=side?'#eba652':'#598bd2'
     t.beginPath();t.roundRect(-49,-84,98,178,12);t.fill();stroke('#fcf5ce',3)
     for(const y of [-58,-22,14]){dot(-27,y,14,14,'#fefaf0');dot(-27,y,12.8,12.8,'#121937');dot(-28,y-2,5.5,5.5,'#3d567b');dot(-32,y-6,1.9,1.9,'#eeeeef')}
     t.restore()
    }
   }else if(j===1||j===7){
    t.beginPath();t.moveTo(282,84);t.quadraticCurveTo(229,186,16,244);stroke('#57332d',6)
    for(let i=0;i<7;i++){
     const x=10+i*32,y=243-i*6-i*i*1.23
     dot(x+10,y-25,28,9,j===1?'#6f9781':'#678218',1.14)
     if(j===1||i%2)gold(x,y,.49+r()*.56)
    }
    if(j===7){
     for(let i=0;i<2;i++){
      const x=91+i*96,y=247-23*i
      t.beginPath();t.moveTo(x,y-35);t.lineTo(x+8,y-70);stroke('#4b331c',4)
      const g=t.createRadialGradient(x-17,y-13,4,x+3,y,57);g.addColorStop(0,'#fff9c1');g.addColorStop(1,'#d18b19')
      dot(x,y,49,49,g)
      for(let k=0;k<180;k++){const a=r()*PI*2,z=Math.sqrt(r())*48;dot(x+z*cos(a),y+z*sin(a),.79,.74,'#92591455')}
     }
    }else gold(146,238,1.54)
   }else if(j===2){
    t.save();t.translate(132,206);t.rotate(-.6)
    for(const x of [-19,14]){
     t.beginPath();t.ellipse(x,7,39,94,0,0,2*PI);stroke('#b95e0a',29);stroke('#eeaa27',23);stroke('#ffdd73',17);stroke('#fffadd',6)
     for(let i=0;i<18;i++)dot(x+38*cos(i*.347),7+93*sin(i*.347),4.1,4.1,'#ffffca')
    }
    t.restore()
   }else if(j===3||j===9){
    const g=t.createLinearGradient(30,160,190,295);g.addColorStop(0,'#ce7f49');g.addColorStop(1,'#552518')
    t.beginPath();t.ellipse(128,190,44,60,0,PI,2*PI);stroke('#f6c779',14);stroke('#6a2d1a',9)
    t.fillStyle=g;t.beginPath();t.moveTo(57,176);t.lineTo(205,176);t.lineTo(227,285);t.lineTo(34,285);t.closePath();t.fill();stroke('#efbb7e',2)
    box(54,185,147,53,'#8a3521');box(113,228,30,16,'#d9a15d');box(124,234,8,4,'#572d14')
   }else if(j===5){
    t.save();t.translate(128,173)
    for(const s of [-1,1]){
     t.save();t.scale(s,1)
     t.fillStyle=s<0?'#442621':'#693e2a'
     t.beginPath();t.moveTo(0,-38);t.lineTo(24,-44);t.lineTo(70,-24);t.lineTo(101,91);t.lineTo(77,96);t.lineTo(52,36);t.lineTo(56,128);t.lineTo(0,128);t.closePath();t.fill()
     t.fillStyle='#241713';t.beginPath();t.moveTo(0,36);t.lineTo(44,-17);t.lineTo(29,-37);t.lineTo(0,-45);t.fill()
     t.beginPath();t.moveTo(23,79);t.lineTo(42,63);stroke('#d8b695',3)
     t.restore()
    }
    box(-1,29,2,96,'#c8ac75');t.restore()
   }else if(j===4||j===8||j===11){
    dot(157,201,71,71,'#fff2c4')
    for(let n=0;n<3;n++){
     t.fillStyle=j===4?['#94c5cd','#4184a8','#104473'][n]:['#e59655','#913226','#381e2b'][n]
     for(let x=-3;x<261;x+=3){
      const y=206+46*n+(j===4?sin(x*.022+n*.6)*29+cos(x*.07)*7:(x%36<6?17:0)+Math.floor(Math.sin(Math.floor(x/18))*46))
      t.fillRect(x,y,3,352-y)
     }
    }
    if(j===4){t.fillStyle='#fffdf1';t.beginPath();t.moveTo(132,273);t.lineTo(136,226);t.lineTo(164,273);t.fill();box(125,275,45,5,'#713e2a')}
   }else{
    t.beginPath();t.ellipse(128,216,87,87,0,0,PI*2);stroke('#ffdd93',2);gold(128,216,1.98)
    for(let i=0;i<12;i++)gold(128+87*cos(i*.524),216+87*sin(i*.524),.27)
   }
   box(0,332,256,52,j%2?'#fff6e4':'#f8dec2')
   label('辛 集   ·   家 乡 好 物',128,359,15,'#723c31')
   t.restore()
  }
 }))
}
export function xyPoster(k,id,x,y,z,w,h,a=0){
 k.get('xyPoster').face(x,y,z,w,h,a,0xffffff,faceUV(id%4,Math.floor(id/4),4,3,.0025))
}
