import {icon,esc,btn,$} from './icons.js'
import {asDist,asTime,round,clamp,min,max} from './math.js'
import {RIDES,nextRide} from './rideStops.js'

const num=n=>String(n).padStart(2,'0')
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n)
const time=t=>asTime(t).slice(0,-2)
const brief=r=>r.wish==='时'?'准时送达':'平稳 87% 以上'
const road=r=>`<div class="fromTo"><b>${r.start.name}</b>${icon('chevronR')}<b>${r.end.name}</b></div>`
function tripMap(g,r){
 const geo=g.geo,line=geo.plan(r.start,r.end)
 const canvas=$('fareMap')
 if(!canvas||!line)return
 const width=canvas.clientWidth||530,height=canvas.clientHeight||166,dpi=min(devicePixelRatio||1,2)
 const c=canvas.getContext('2d')
 canvas.width=Math.round(width*dpi);canvas.height=Math.round(height*dpi)
 c.scale(dpi,dpi)
 const pts=line.pts,xs=pts.map(q=>q.x),zs=pts.map(q=>q.z)
 const x=(min(...xs)+max(...xs))*.5,z=(min(...zs)+max(...zs))*.5
 const k=min((width-54)/max(1,max(...xs)-min(...xs)),(height-37)/max(1,max(...zs)-min(...zs)),.672)
 const at=p=>[width/2+k*(p.x-x),height/2+k*(p.z-z)]
 c.fillStyle='#19383e';c.fillRect(0,0,width,height)
 const back=[new Path2D(),new Path2D(),new Path2D()]
 const radius=Math.hypot(width,height)*.5/k
 geo.streetGrid.query(x,z,radius,s=>{
  if(k<.028&&s.r.grade===0)return
  const path=back[clamp(s.r.grade-1,0,2)]
  path.moveTo(...at(s.a));path.lineTo(...at(s.b))
 })
 for(let i=0;i<back.length;i++){
  c.strokeStyle=['#26464c','#2f5258','#436167'][i]
  c.lineWidth=min(19,(i+1)*.747+5.5*k)
  c.stroke(back[i])
 }
 c.beginPath()
 for(const p of pts)c.lineTo(...at(p))
 c.strokeStyle='#1b201e';c.lineWidth=6;c.lineJoin='round';c.stroke()
 c.strokeStyle='#ffcb45';c.lineWidth=3.4;c.stroke()
 for(const j of [0,1]){
  const [X,Y]=at(j?r.end:r.start)
  c.beginPath();c.arc(X,Y,8.6,0,Math.PI*2);c.fillStyle=j?'#ffca48':'#8ceac6';c.fill()
  c.fillStyle='#1c2934';c.textAlign='center';c.textBaseline='middle';c.font='bold 11px system-ui'
  c.fillText(j?'终':'起',X,Y+.7)
 }
 c.fillStyle='#f7fcf1';c.textAlign='right';c.font='italic 800 18px system-ui'
 c.fillText(asDist(r.length),width-14,height-16)
 c.fillStyle='#c8d6d0';c.font='bold 11px system-ui';c.fillText('↑ 北',width-13,16)
}
function buttons(g,story,entry){
 if(g.active?.type==='ride')return btn('resume','继续接送','play','primary')+btn('quit','结束行程','close','secondary')
 if(g.active)return btn('resume','继续当前挑战','play','primary')+btn('quit','结束当前挑战','close','secondary')
 return btn('rideStart',entry?'再捎一程':'去接'+story.who,'car','primary',story.i)+btn('show','路书','tasks','secondary','tasks')
}
export function book(ui){
 const g=ui.game,profile=g.profile,notes=profile.rides,active=g.active?.type==='ride',complete=RIDES.filter(r=>notes[r.id]).length
 const story=(active&&g.active)||RIDES[ui.rideIndex]||nextRide(notes)
 const r=g.rides.route(story)
 if(!r){ui.toast('路线暂不可用');return}
 ui.rideIndex=r.i
 const previous=notes[r.id],touch=ui.touch
 const bar=$('rideList'),scroll=bar?.scrollTop||0,left=bar?.scrollLeft||0
 const items=RIDES.map(q=>{
  const old=notes[q.id],already=q.id===r.id
  return btn('rideChoose',`<span class="fareNo">${num(q.i+1)}</span><span><strong>${q.name}</strong><small>${q.anchors[0][1]}　›　${q.anchors[1][1]}</small></span>${old?'<em>'+old.stars+' ★</em>':icon('chevronR')}`,'','rideRow'+(already?' isOn':''),q.i,q.name)
 }).join('')
 const line=previous?`<div class="lastFare"><b>${stars(previous.stars)}</b> ${r.who} · 留言<br>${r.note}</div>`:`<div class="lastFare"><b>${r.who}</b>　“${r.hi}”</div>`
 $('menuContent').innerHTML=`<div class="fareBook">
  <aside><div class="sectionTitle"><h2>捎你一程</h2><span>留言　${complete} / ${RIDES.length}</span></div>
   <div id="rideList">${items}</div></aside>
  <section class="fareBody">
   <div class="badge">${icon('car')} S 960　/　${r.tag}　/　${num(r.i+1)}</div>
   <h1>${r.name}</h1>${road(r)}
   <canvas id="fareMap" aria-label="${esc(r.start.name+'到'+r.end.name)}"></canvas>
   ${line}
   <div class="fareRules"><b>${brief(r)}</b><span>无碰撞</span><span>预计 ${time(r.goal)}</span>${previous?'<span>最佳 '+previous.rating+' 分</span>':''}</div>
   <div class="actionRow">${buttons(g,r,previous)}${btn('rideAssist','辅助刹车 · '+(profile.rideBrake?'开':'关'),profile.rideBrake?'check':'','secondary')}</div>
   <p>${touch?'按住黄色踏板':'按住 W'}驶入黄色停车区。${profile.rideBrake?'辅助刹车会在靠站和遇车时减速，':'松开油门，'}${touch?'按手刹':'按空格'}停稳。${g.rides.unlocked?'晚到仍能收到留言。':'首次送达解锁四门轿车。'}</p>
   <small>人物和故事均为虚构，游戏停车点按周边道路设置。</small>
  </section>
 </div>`
 const list=$('rideList')
 list.scrollTop=scroll;list.scrollLeft=left
 const row=list.querySelector('.isOn'),b=list.getBoundingClientRect(),a=row.getBoundingClientRect()
 if(a.bottom>b.bottom||a.top<b.top)list.scrollTop+=a.top-b.top-b.height*.366
 if(a.right>b.right||a.left<b.left)list.scrollLeft+=a.left-b.left-b.width*.144
 tripMap(g,r)
}
export function letter(ui){
 const g=ui.game,r=g.rideResult
 $('menuContent').innerHTML=`<div class="fareReceipt">
  <div class="paper">
   <div class="stub"><b>归途　/　辛集</b><b>捎你一程　${num(r.i+1)}　·　${asDist(r.length)}</b></div>
   ${road(r)}
   <div class="ink">${r.note}</div>
   <div class="signature">—— ${r.who}</div>
   <div class="fareRecord"><span>${stars(r.stars)}</span><b>${r.rating} 分</b>${r.met?'心愿达成':r.best?'收到留言':'送达'}</div>
  </div>
  <div class="rideStats"><span>用时 <b>${time(r.elapsed)}</b></span><span>平稳 <b>${round(r.comfort)}%</b></span><span>急刹急转 <b>${r.hard}</b></span><span>碰撞 <b>${r.hits}</b></span></div>
  <p>${r.unlock?'已解锁 S 960 四门轿车，车库里可以换车。':r.met?'这次的心愿和留言已记在路书中。':'已收到留言。无碰撞并且'+brief(r)+'，还能达成乘客心愿。'}</p>
  <div class="actionRow">${btn('rideStart','下一程 · '+r.next.name,'car','primary',r.next.i)}${btn('show','看留言','tasks','secondary','rides')}${btn('resume','自由探索','route','secondary')}</div>
 </div>`
}
export function rideAction(ui,cmd,v){
 const g=ui.game,p=g.profile
 switch(cmd){
 case 'rideChoose':
  if(g.active?.type==='ride'){if(+v!==g.active.i)ui.toast('结束当前行程后可选择其他乘客');break}
  ui.rideIndex=+v
  if(g.page==='rides')book(ui)
  else g.open('rides')
  break
 case 'rideStart':if(!g.active)g.rides.start(RIDES[+v]);break
 case 'rideAssist':p.rideBrake=!p.rideBrake;book(ui);g.save();break
 case 'rideModel':
  if(g.restricted){ui.toast('结束当前行程后可以换车');break}
  if(+v&&!g.rides.unlocked){g.open('rides');break}
  p.sedan=!!+v;g.motion.car.useSaloon(p.sedan);g.save();g.dirty=true;ui.garage()
  break
 }
}
export function rideHUD(g,m){
 const q=$('words'),sign=$('kerb')
 document.body.classList.toggle('rideScene',g.rides.locked)
 document.body.classList.toggle('onRide',true)
 const pick=m.stage===0
 const eta=m.goal-m.elapsed
 const texts={jobLabel:(pick?'去接':'送达')+'　'+m.who,jobValue:pick?'靠边停车':round(m.comfort)+'%',jobInfo:pick?m.start.name:eta<0?'已晚到　继续送达':'平稳度　剩余 '+time(eta)}
 for(const [id,msg] of Object.entries(texts)){const el=$(id);if(el.textContent!==msg)el.textContent=msg}
 const talk=m.chatTime>0
 let line=''
 if(!g.rides.locked){
  const stop=g.ui.touch?'手刹':'空格'
  if(m.inBay)line=m.align?'按住'+stop+'停稳':'请顺着道路停车'
  else if(m.over&&m.direct<53)line='已驶过 · 缓缓倒回'
  else if(m.assist)line=m.brakeCause
  else if(m.direct<56)line=pick?(g.ui.touch?'按黄色踏板':'按 W')+'驶入黄框':'靠近黄框，按'+stop+'停车'
 }
 const words=talk?'「'+m.who+'」 '+m.remark:''
 if(q.textContent!==words)q.textContent=words
 if(sign.textContent!==line)sign.textContent=line
 q.hidden=!talk;sign.hidden=!line
}

