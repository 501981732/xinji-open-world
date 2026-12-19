import * as T from 'three'
import {PI,TAU,sin,cos,mix,clamp} from './math.js'
import {Kit,arc,canvas,tex,white} from './mesh.js'
import {plazaTag} from './mallArt.js'
import {arcadePoint,mallLevel} from './mallWalk.js'
import {pearModel} from './pears.js'
import {CASE,clawCenter,loadPears,newCabinet} from './grabber.js'

const steel=0xd0d4d9,ink=0x28203a,gold=0xffca27,peach=0xff6683,lilac=0x5935bd,mint=0x5bffd4,ice=0xccfaff
const half=PI/2
function background(){
 return tex(canvas(768,640,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#341597');g.addColorStop(.676,'#7150dc');g.addColorStop(1,'#ffd6ee')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  const circle=(u,v,r,col)=>{c.beginPath();c.arc(u,v,r,0,TAU);c.fillStyle=col;c.fill()}
  for(let i=0;i<16;i++)for(let j=0;j<12;j++){
   const x=i*54+(j%2)*23,y=j*51
   if((i+j)%6)circle(x,y,2.6,'#b491fc70')
   else{
    c.fillStyle='#ffeba456';c.beginPath()
    for(let n=0;n<8;n++){
     const a=TAU*n/8,r=n%2?2.8:10.9
     c.lineTo(x+r*cos(a),y+r*1.14*sin(a))
    }
    c.fill()
   }
  }
  c.save();c.translate(374,174);c.rotate(-.075);c.textAlign='center';c.textBaseline='middle'
  c.lineJoin='round';c.lineWidth=13;c.strokeStyle='#9e85fe';c.font='italic 900 77px "Barlow Condensed", sans-serif'
  c.strokeText('PEAR CLUB',0,-30);c.fillStyle='#ffe573';c.fillText('PEAR CLUB',0,-30)
  c.font='700 21px "Barlow",sans-serif';c.fillStyle='#fff9e3';c.fillText('X  I  N  J  I      /      9  6  0',0,34)
  c.restore()
  for(let j=0;j<3;j++)for(let i=-1;i<13;i++){
   const x=i*72+44*cos(i+j)
   circle(x,534+37*j+48*cos(i*1.43+j*.8),84,['#b191fd','#f6cced','#fff3db'][j])
  }
 }))
}
export function machineMaterials(m,basic){
 m.pearScene=basic({map:background(),toneMapped:false})
}
function star(m,x,y,z,r,col){
 const pt=i=>[x+cos(i*PI/5+half)*r*(i%2?.462:1),y+sin(i*PI/5+half)*r*(i%2?.462:1),z]
 for(let i=0;i<10;i++)m.tri(pt(i),pt(i+1),[x,y,z+.014],col)
}
function body(mats,n){
 const k=new Kit(mats),b=k.get('plazaWall'),metal=k.get('metal'),light=k.get('hall')
 const cabinet=n===0?lilac:n<0?0x3966af:0xcd528b,outline=n===0?gold:n<0?0x63d8e6:0xffcd57
 b.box(0,.091,0,1.56,.18,1.123,ink)
 for(const [x,z,w,d] of [[0,-.234,1.68,.715],[.278,.357,1.124,.467],[-.819,.357,.042,.467]]){
  b.box(x,.444,z,w,.561,d,cabinet)
  b.box(x,.681,z,w+.009,.097,d+.012,outline)
 }
 light.box(0,.715,.596,1.681,.013,.027,0xffefe8)
 b.box(0,1.456,-.597,1.682,1.536,.079,ink)
 k.get('pearScene').face(0,.728,-.547,1.575,1.387,0)
 // A real opening in the left of the shelf. There is no reflective quad
 // across the front while the game is active, so the aim dot stays crisp.
 const bed=CASE.bed
 for(const [x,z,w,d] of [[0,-.22,1.622,.702],[.263,.367,1.096,.474]]){
  b.box(x,bed-.017,z,w,.033,d,0xffd6e7)
  light.flat(x,bed+.0005,z,w-.002,d-.002,0,0xe3c2ff)
 }
 b.box(CASE.dropX,.152,.361,.534,.061,.456,0x1e1234)
 b.box(CASE.dropX,.427,.583,.546,.512,.029,ink)
 for(const [x,z,w,d] of [[-.285,.354,.032,.487],[-.531,.13,.503,.032]]){
  b.box(x,bed+.045,z,w,.091,d,outline)
  light.box(x,bed+.093,z,w+.001,.007,d+.001,0xffffcd)
 }
 for(const side of [-1,1]){
  const x=side*.814
  for(const z of [-.553,.56]){
   b.box(x,1.434,z,.069,1.478,.086,cabinet)
   light.box(x,1.427,z+.047,.032,1.416,.019,ice)
   if(z<0)light.box(x-side*.037,1.43,z,.017,1.39,.047,0xffdd81)
  }
  k.get('railing').face(x,.746,0,1.131,1.382,side*half,0xb6e9fa)
  metal.box(x*.886,CASE.rail+.013,0,.053,.047,1.132,steel)
  metal.tube(x*.974,CASE.rail-.036,.5,x*.974,CASE.rail-.036,-.529,.011,steel,.011,8)
  light.box(x*.934,2.101,0,.019,.041,1.037,0xfffaf1)
 }
 b.box(0,2.302,0,1.716,.363,1.285,cabinet)
 b.box(0,2.284,.638,1.633,.322,.031,outline)
 b.box(0,2.283,.657,1.564,.268,.02,0x472795)
 for(const j of [-1,1]){
  light.box(0,2.28+j*.156,.652,1.626,.016,.031,0xffee99)
  star(light,j*.652,2.287,.678,.096,0xffd241)
  star(light,j*.535,2.341,.678,.039,0xffdcfa)
 }
 plazaTag(k,'prize',0,2.154,.679,1.014,.238)
 for(let j=-6;j<=6;j++)light.box(j*.121,2.482,.604,.073,.013,.023,0xffebcc)
 for(let j=0;j<3;j++)light.box(0,2.109,-.351+j*.377,1.39,.028,.033,0xfff8e7)
 const chute=CASE.dropX
 b.box(chute,.43,.604,.557,.356,.039,outline)
 b.box(chute,.42,.631,.48,.283,.032,ink)
 b.box(chute,.383,.651,.449,.206,.018,0x1e163b)
 b.box(chute,.271,.683,.508,.051,.109,outline)
 for(const sign of [-1,1]){
  for(let j=0;j<3;j++)light.tube(chute+sign*.052,.526-j*.034,.651,chute,.491-j*.034,.651,.008,0xffdf79)
 }
 b.box(.294,.614,.632,.94,.132,.197,outline)
 b.box(.294,.689,.667,.891,.039,.097,0x402b88)
 metal.pole(.153,.688,.663,.013,.114,steel)
 b.ellipsoid(.153,.801,.663,.052,.054,.052,peach,16,8)
 light.pole(.509,.686,.665,.063,.026,mint,.061,16)
 for(let i=0;i<4;i++)star(light,.069+i*.133,.382+.033*sin(i*2),.597,.042+i*.003,i%2?white:gold)
 return k.make(undefined,false,false)
}
function arm(mats){
 const rail=new Kit(mats),m=rail.get('metal'),b=rail.get('plazaWall'),li=rail.get('hall')
 m.box(0,0,0,1.542,.052,.079,0xc7c8cc)
 b.box(0,.006,0,1.439,.045,.082,0x383141)
 for(let j=-11;j<=11;j++)li.box(j*.0625,-.003,.042,.009,.024,.01,j%3?0xa664e8:0xffdb5d)
 const gantry=rail.make()
 const k=new Kit(mats)
 k.get('plazaWall').box(0,-.026,0,.17,.112,.158,lilac)
 k.get('metal').box(0,-.056,0,.159,.044,.17,steel)
 k.get('hall').box(0,-.016,0,.083,.019,.17,0xfff78d)
 const cart=k.make()
 gantry.add(cart)
 const line=new Kit(mats)
 line.get('plazaWall').pole(0,0,0,.004,1,ink,.004,6)
 const wire=line.make()
 const p=new Kit(mats),n=p.get('metal')
 n.pole(0,-.006,0,.064,.069,steel,.056,16)
 n.pole(0,.062,0,.035,.043,0x687280,.031,10)
 p.get('hall').pole(0,.018,0,.066,.02,0xffcf33,.065,16)
 const hook=p.make(),fingers=[]
 for(let j=0;j<3;j++){
  const mount=new T.Group(),a=new Kit(mats),metal=a.get('metal')
  const joint=(x,z,r,c)=>metal.ellipsoid(x,0,z,r,r,r,c,10,6)
  joint(0,0,.003,.0149,0x717583)
  metal.box(0,-.082,0,.023,.164,.018,steel)
  metal.box(0,-.092,.01,.007,.111,.003,0x685b47)
  metal.ellipsoid(0,-.164,0,.016,.016,.016,0x9c978c)
  const A=a.make(),e=new Kit(mats),em=e.get('metal')
  em.box(0,-.052,0,.018,.112,.018,steel)
  em.tube(0,-.101,0,-.014,-.132,0,.011,0x4a4242,.007,8,true)
  const E=e.make();E.position.y=-.164
  E.rotation.z=-1.303
  A.add(E);A.position.x=.054
  mount.rotation.y=TAU*j/3+.372;mount.add(A);hook.add(mount)
  fingers.push(A)
 }
 const marker=new Kit(mats)
 const light=marker.get('hall')
 light.ring(0,.007,0,.076,.01,0xffe47e,40)
 for(const s of [-1,1]){
  light.flat(.118*s,.007,0,.048,.008,0,0xffefb6)
  light.flat(0,.007,.118*s,.008,.048,0,0xffefb6)
 }
 const spot=marker.make()
 const group=new T.Group(),direction=new T.Vector3(),up=new T.Vector3(0,1,0)
 group.add(gantry,hook,wire,spot)
 return {group,update(q,live){
  const {x,z}=clawCenter(q)
  gantry.position.set(0,CASE.rail,q.z.pos);cart.position.x=q.x.pos
  hook.position.set(x,q.y,z);hook.rotation.y=.23+.061*cos(q.clock*2.5)
  for(const finger of fingers)finger.rotation.z=mix(1.088,.591,q.closed)
  wire.position.set(x,q.y+.088,z)
  direction.set(q.x.pos-x,CASE.rail-.061-q.y-.088,q.z.pos-z)
  wire.scale.y=direction.length();wire.quaternion.setFromUnitVectors(up,direction.normalize())
  spot.visible=live&&q.phase==='aim'&&!(x<-.287&&z>.119)
  spot.position.set(x,CASE.bed,z)
 }}
}


export function pearBooth(mats){
 const booth=new T.Group()
 booth.name='万达二楼 · 梨宝夹夹乐'
 booth.position.set(arcadePoint.u,mallLevel(1),-arcadePoint.d)
 booth.rotation.y=half
 const rigs=[]
 for(let i=-1;i<=1;i++){
  const cabinet=body(mats,i)
  cabinet.position.x=i*1.747
  const grabber=arm(mats)
  cabinDecor(cabinet,mats)
  cabinet.add(grabber.group)
  const figs=Array.from({length:6},(_,j)=>{
   const obj=pearModel(mats,j)
   const k=new Kit(mats)
   k.get('shadow').flat(0,.006,0,.497,.378,0,0x2b1621)
   const shadow=k.make(undefined,false,false)
   cabinet.add(obj,shadow)
   return {obj,shadow}
  })
  const q=newCabinet(loadPears({}))
  const apply=(state,play)=>{
   grabber.update(state,play)
   for(const pair of figs)pair.obj.visible=pair.shadow.visible=false
   for(const toy of state.toys){
    const {obj,shadow}=figs[toy.type],held=state.held===toy
    const y=held?(state.phase==='fall'?state.fall:state.y-CASE.low):toy.y||0
    const x=held?state.holdX:toy.x,z=held?state.holdZ:toy.z
    obj.visible=true;shadow.visible=y<.49&&y>=0
    shadow.scale.setScalar(1+clamp(y)*.476)
    shadow.position.set(x,CASE.bed,z)
    obj.position.set(x,y+CASE.bed,z)
    obj.rotation.set(held?-.071:0,.491*sin(toy.type*2.702+i*.87),held?-.072+.14*cos(state.clock*7.2):-x*.173,'XYZ')
   }
  }
  rigs.push({rig:cabinet,apply,reset(){apply(q,false)}})
  booth.add(cabinet)
  apply(q,false)
 }
 booth.userData.picker=rigs
 return booth
}
export function getMachine(game,x){
 const rigs=game.world.scenery.getObjectByName('万达二楼 · 梨宝夹夹乐')?.userData.picker
 return rigs?.[clamp(1+Math.round(x/1.747),0,2)]
}
function cabinDecor(cabinet,mats){
 const k=new Kit(mats),l=k.get('hall'),b=k.get('plazaWall')
 const w=CASE.w,d=CASE.d
 for(const sign of [-1,1]){
  for(let j=-11;j<=11;j++){
   if(sign===1&&j<=-5)continue
   l.flat(w*j/23,CASE.bed+.002,(d/2-.029)*sign,.024,.012,0,j%2?white:lilac)
  }
  for(let j=-8;j<=8;j++){
   if(j>1&&sign<0)continue
   l.flat(sign*(w/2-.008),CASE.bed+.002,d*j/17,.012,.026,0,j%2?white:lilac)
  }
 }
 // Tiny guide stars on the side strips stay clear of the playfield.
 for(let j=0;j<8;j++){
  b.tube(.74,.771+j*.173,-.53,.74,.801+j*.173,-.53,.012,ink)
  l.tube(-.742,.771+j*.173,-.53,-.742,.801+j*.173,-.53,.012,gold)
 }
 cabinet.add(k.make(undefined,false,false))
}
