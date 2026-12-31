'use strict'
const $=id=>document.getElementById(id),show=(id,on)=>$(id).hidden=!on
const songs=$('songs'),music=new Audio(),T=THREE
TRACKS.forEach(({title},i)=>songs.add(new Option(title,i)))
songs.disabled=TRACKS.length===1
music.loop=true;music.volume=.75
function changeSong(){music.src=TRACKS[songs.selectedIndex].file}
songs.onchange=changeSong;changeSong()
const intro=new Audio('assets/intro.mp3')
intro.volume=.67;intro.loop=true
const state={mode:'home',muted:false,elapsed:0}
let scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.01,90),renderer,clock=0,last=0
function lights(scene){
 scene.add(new T.HemisphereLight(0xfffaff,0xebc6ff,1.65))
 for(let [x,y,z,c,v] of [[4,6,5,0xffe6ce,1.65],[-4,4,-4,0x94fbff,2.6],[-3,2,3,0xe3ecff,.87]]){
  let l=new T.DirectionalLight(c,v);l.position.set(x,y,z);scene.add(l)
 }
}
lights(scene)
try{
 renderer=new T.WebGLRenderer({canvas:$('stage'),alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
}catch(e){
 $('app').innerHTML='<article><h1>Cần bật WebGL</h1><p>Hãy dùng Chrome hoặc Safari có hỗ trợ đồ họa 3D rồi tải lại trang.</p></article>';throw e
}
const tamy=makeTamy(T),root=tamy.root
scene.add(root)
const effects=makeEffects(T,root)
let width,height,wide,stageTop=0,stageBottom=0
function resize(){
 width=$('app').clientWidth;height=$('app').clientHeight;wide=matchMedia('(orientation:landscape) and (max-height:510px)').matches
 camera.aspect=width/height;renderer.setSize(width,height,false)
 frameCamera(true)
}
function frameCamera(measure=false){
 const menu=state.mode==='home'||state.mode==='loading'
 if(measure){
  stageTop=(menu?$('slogan').offsetTop+$('slogan').offsetHeight:$('hud').offsetTop+43)+5
  stageBottom=(menu?$('start').offsetTop:$('tray').offsetTop)-12
 }
 let bottom=stageBottom,a=stageTop
 if(wide){bottom=height-18;a=menu?28:98}
 if(!menu&&state.flyUntil>state.elapsed)a+=Math.min(65,(bottom-a)*.2)*Math.sin(Math.PI*(state.flyUntil-state.elapsed)/3.1)**2
 const span=Math.min(width*(wide?.46:1)*1.42,Math.max(98,bottom-a))
 const depth=6.99*height/(span*2*Math.tan(16*Math.PI/180))
 camera.position.set(0,3.02+depth*.133,depth);camera.lookAt(0,3.02,0)
 camera.setViewOffset(width,height,wide?width*.25:0,height*.5-(bottom+a)/2,width,height)
}
window.addEventListener('resize',resize)
new ResizeObserver(resize).observe($('app'))
new ResizeObserver(()=>{if(!ar.active)frameCamera(true)}).observe($('tray'))
resize()
const ar=floorAR(T,root,lights,()=>{
 if(state.mode==='replace'){fold(true);state.mode='run';show('play',true);show('info',true);show('pauseBtn',true);show('resetPos',true);audioOn()}
 else startRound()
},msg=>{home();modal('Chưa mở được AR','<p>'+msg+'</p>','Chơi 3D',startRound,'Để sau',home)},canvas=>capture.draw(canvas,true))
let resumeMode='run'
const capture=createCapture({
 music,playing:()=>state.mode==='run',notify:msg=>notice(msg,3),
 hold:()=>{resumeMode=state.mode;state.mode='preview';silence()},
 release:()=>{
  if(state.mode!=='preview')return
  state.mode=resumeMode
  if(state.mode==='run'&&document.hidden)pause()
  else audioOn()
 }
})
let small=false
function fold(value){
 small=value
 $('tray').classList.toggle('mini',value)
 $('fold').setAttribute('aria-expanded',String(!value))
 $('fold').setAttribute('aria-label',value?'Mở rộng Đố vui':'Thu gọn Đố vui')
 if(!ar.active)frameCamera(true)
}
$('fold').onclick=()=>fold(!small)
function choiceOption(text,value){
 const option=document.createElement('option')
 option.textContent=text;option.value=String(value);return option
}
$('quick').onchange=()=>{
 const index=Number($('quick').value)
 if(index>=2&&index<=5)answer(index)
}
let soundRequest=0
function silence(){
 soundRequest++;intro.pause();music.pause()
}
function audioOn(){
 if(document.hidden||state.muted||!['run','home'].includes(state.mode))return
 const isIntro=state.mode==='home',track=isIntro?intro:music
 const request=++soundRequest
 ;(isIntro?music:intro).pause()
 track.play().then(()=>{
  if(request!==soundRequest)return
  show('listen',false);$('audio').querySelector('use').setAttribute('href','#volume')
 }).catch(()=>{
  if(request!==soundRequest)return
  $('audio').querySelector('use').setAttribute('href','#silent')
  if(isIntro)show('listen',true)
  else notice('Chạm loa để bật nhạc',2.5)
 })
}
$('audio').onclick=()=>{
 const track=state.mode==='home'?intro:music
 state.muted=!track.paused
 if(state.muted){silence();show('listen',false);$('audio').querySelector('use').setAttribute('href','#silent')}
 else audioOn()
}
$('listen').onclick=()=>{state.muted=false;audioOn()}
document.addEventListener('click',event=>{
 if(state.mode==='home'&&intro.paused&&!state.muted&&!event.target.closest('button')&&$('layer').hidden)audioOn()
})
audioOn()
function modal(title,content,yes,act,no,cancel){
 $('heading').textContent=title;$('copy').innerHTML=content;$('yes').textContent=yes;$('no').textContent=no||'Về màn hình chính'
 show('no',!!cancel);show('layer',true)
 $('yes').onclick=()=>{show('layer',false);act()}
 $('no').onclick=()=>{show('layer',false);cancel?.()}
 $('yes').focus({preventScroll:true})
}
function pause(info=false){
 if(['loading','replace','done','pause','preview'].includes(state.mode))return
 capture.interrupt()
 let before=state.mode;state.mode='pause';silence()
 let summary=info?'<p>Trả lời đúng <b>6 trong 8 câu</b> để đi từ Zero → Rookie → Star → Hero. Các mốc lần lượt là 0, 2, 4 và 6 giọt. Mỗi câu đúng thêm một giọt và gọi khiên Bienveillance. Hai giọt cuối là thưởng. Đọc câu hỏi trước, sau đó chọn một trong 4 đáp án.</p><p><b>SuSu</b> giúp Tamy nhảy khỏe. Bấm liên tục để gọi các bạn SuSu. Điểm sữa được cộng tối đa một lần mỗi 6 giây. Khi hết sức, Tamy đứng thở cho tới khi được uống sữa.</p><p><b>Sách Thái Y</b> và <b>áo dài Đại Nam Thái Y Viện</b> tăng trí tuệ, giúp mắt sáng và bay lên. Áo dài tự ẩn sau 12 giây. Mỗi 2 điểm trí tuệ thêm 1 giây trả lời, tối đa 3 giây.</p><p>Trong AR, quét mặt sàn rồi chạm vòng xanh để đặt Tamy. Dùng nút khung ngắm để đặt lại.</p><p>Chạm biểu tượng camera để chụp. Giữ để quay tối đa 30 giây, thả tay để dừng. Dùng mũi tên ở khung câu hỏi để thu gọn hoặc mở rộng mà vẫn giữ thời gian và đáp án.</p><small>8th Wall Engine by Niantic Spatial. Copyright © 2026 Niantic Spatial, Inc. All rights reserved. Xem giấy phép và điều khoản miễn trừ bảo hành. <a href="vendor/xr/LICENSE" target="_blank">Giấy phép</a> · <a href="README.md" target="_blank">Nguồn</a></small>':'<p style="text-align:center">Câu '+(state.index+1)+' / 8 · '+state.points+' điểm</p>'
 modal(info?'Cách chơi':'Nghỉ một nhịp',summary,before==='home'?'Đã hiểu':'Tiếp tục',()=>{state.mode=before;audioOn()},null,before==='run'?home:null)
}
$('info').onclick=()=>pause(true);$('pauseBtn').onclick=()=>pause()
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state.mode==='run')pause();silence()}else if(state.mode==='home')audioOn()})
window.addEventListener('pagehide',()=>{if(ar.active)home();silence()})
function home(){
 capture.reset()
 ar.stop();scene.add(root);root.position.set(0,0,0);root.rotation.y=0;root.scale.setScalar(1)
 state.mode='home';document.body.classList.remove('playing')
 silence();music.currentTime=0;effects.clear()
 for(let id of ['play','layer','league','pauseBtn','resetPos','setup','alert'])show(id,false)
 show('home',true);show('info',true);resize();audioOn()
}
$('arBtn').onclick=()=>{
 state.mode='loading';show('home',false);show('info',false)
 // Prime the selected track on the tap; wait until placement before starting the game.
 silence();music.load();ar.start()
}
$('back').onclick=home
$('resetPos').onclick=()=>{if(state.mode!=='run'||capture.busy)return
 state.mode='replace';show('info',false);silence();show('play',false);show('pauseBtn',false);show('resetPos',false);ar.reset()
}
$('demoBtn').onclick=()=>startRound()
function shuffled(arr){
 let a=[...arr];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a
}
function startRound(){
 capture.reset();fold(ar.active)
 effects.clear();silence()
 let hist=shuffled(QUIZ.filter(q=>q[0]==='Tân Mỹ')),fun=shuffled(QUIZ.filter(q=>q[0]!=='Tân Mỹ'))
 let deck=Array.from({length:8},(_,i)=>i%2===0?hist[(i/2)%hist.length]:fun[Math.floor(i/2)%fun.length])
 Object.assign(state,{mode:'run',elapsed:0,energy:82,iq:0,points:0,correct:0,streak:0,index:0,deck,drinkUntil:0,flyUntil:0,dressed:false,dressUntil:0,bookUntil:0,milkPointsAt:0,cd:{milk:0,book:0,dress:0},noticeUntil:0})
 document.body.classList.add('playing');show('home',false);show('play',true);show('league',true);show('resetPos',ar.active);show('pauseBtn',true);show('info',true)
 music.currentTime=0;audioOn();ask();hud();resize();notice('Chạm máy ảnh để chụp • Giữ để quay 30 giây',3.2)
}
function notice(msg,n=1.85){$('alert').textContent=msg;state.noticeUntil=state.elapsed+n;show('alert',true)}
// Restart a lift from the same height if two rewards arrive together.
function takeOff(){
 const left=Math.max(0,state.flyUntil-state.elapsed)
 state.flyUntil=state.elapsed+Math.max(left,3.1-left)
}
function feed(id){
 if(state.mode!=='run'||state.cd[id]>state.elapsed)return
 const t=state.elapsed
 state.cd[id]=t+({milk:0,book:10,dress:15})[id]
 if(id==='milk'){
  state.energy=100
  if(state.drinkUntil<=t)state.drinkUntil=t+1.38
  effects.milk(t)
  notice('SuSu  •  Năng lượng đầy!',1.15)
  if(t>=state.milkPointsAt){state.points+=25;state.milkPointsAt=t+6}
 }else{
  if(id==='dress'){state.dressed=true;state.dressUntil=t+12}
  else{effects.book(t);state.bookUntil=t+3.1}
  state.iq+=id==='book'?1:2;takeOff()
  notice(id==='book'?'Sách Thái Y  ✦  Trí tuệ +1':'Áo dài Đại Nam Thái Y Viện  ✦  Trí tuệ +2')
  state.points+=id==='book'?35:50
 }
 hud()
}
for(let id of ['milk','book','dress'])$(id).onclick=()=>feed(id)
function level(){return ['Zero','Zero','Rookie','Rookie','Star','Star','Hero'][Math.min(6,state.correct)]}
function hud(gain=false){
 const top=level()
 document.querySelectorAll('#ladder b').forEach((b,i)=>{
  b.className=b.textContent===top?'current':state.correct>=i*2?'past':''
 })
 const slots=$('stars')
 if(!slots.children.length)slots.innerHTML='<i></i>'.repeat(8)
 slots.setAttribute('aria-label',state.correct+' trên 8 giọt. Cấp '+top)
 Array.from(slots.children).forEach((o,i)=>{
  o.classList.toggle('yes',state.correct>i)
  if(gain&&i===state.correct-1)o.animate?.([{transform:'rotate(-45deg) scale(1)'},{transform:'rotate(-45deg) scale(2.2)'},{transform:'rotate(-45deg) scale(1)'}],{duration:540})
 })
 $('iq').textContent=state.iq;$('score').textContent=state.points
}
function ask(){
 let q=state.deck[state.index];state.phase='read';state.end=state.elapsed+2.15
 $('number').textContent='Câu '+(state.index+1)+' / 8';$('topic').textContent=q[0]
 $('quick').dataset.result='';$('quick').replaceChildren(choiceOption('Đang đọc câu hỏi…',''));$('quick').disabled=true
 $('question').textContent=q[1];$('choices').replaceChildren();show('explain',false)
 $('timer').textContent='Đọc đề';$('clock').style.transform='scaleX(1)';$('clock').style.background='#bf9fff'
}
function reveal(){
 let q=state.deck[state.index];state.phase='answer';state.limit=12+Math.min(3,Math.floor(state.iq/2));state.end=state.elapsed+state.limit
 const placeholder=choiceOption('Chọn đáp án…','');placeholder.disabled=true
 $('quick').replaceChildren(placeholder);$('quick').disabled=false
 shuffled([2,3,4,5]).forEach((a,i)=>{
  let btn=document.createElement('button'),tag=document.createElement('b');tag.textContent='ABCD'[i]
  btn.append(tag,document.createTextNode(q[a]));btn.className='answer';btn.dataset.key=a
  $('quick').append(choiceOption('ABCD'[i]+' · '+q[a],a))
  btn.onclick=()=>answer(a);$('choices').append(btn)
 })
}
function answer(a){
 if(state.phase!=='answer'||state.mode!=='run')return
 const good=a===2;state.phase='feedback'
 state.streak=good?state.streak+1:0
 let add=good?100+Math.ceil(state.end-state.elapsed)*4+10*(state.streak-1):0
 if(good){state.correct++;state.points+=add;hud(true);effects.shield(state.elapsed);if(state.correct===6){takeOff();notice('Hero!  ✦  Tamy cất cánh!',2.7)}}
 const opts=Array.from($('quick').children)
 const correct=opts.find(o=>+o.value===2)
 $('quick').disabled=true
 $('quick').replaceChildren(choiceOption((good?'✓ Đúng · ':'Đáp án · ')+correct.textContent,2))
 $('quick').dataset.result=good?'yes':'no'
 for(let btn of $('choices').children){btn.disabled=true;if(+btn.dataset.key===2)btn.classList.add('good');else if(+btn.dataset.key===a)btn.classList.add('bad')}
 $('timer').textContent=good?'+'+add:a?'Chưa đúng':'Hết giờ'
 $('explain').textContent=state.deck[state.index][6];show('explain',true)
 state.end=state.elapsed+3.05
}
function finish(){
 capture.interrupt()
 state.mode='done';music.pause()
 let best=state.points
 try{best=Math.max(best,+localStorage.getItem('tamy-v1')||0);localStorage.setItem('tamy-v1',best)}catch{}
 modal(level()==='Hero'?'★ Bạn là Hero!':level()+' • Hết lượt','<p style="text-align:center;font-size:21px"><b>'+state.points+' điểm</b> · Đúng '+state.correct+'/8</p><p style="text-align:center">Trí tuệ '+state.iq+' · Kỷ lục '+best+'</p><p style="text-align:center">'+(state.correct>=6?'Tamy đã chinh phục sân khấu Tân Mỹ!':'Cần đúng 6 câu để đạt Hero. Thử lại nhé!')+'</p>','Chơi lại',startRound,null,home)
}
function step(dt){
 let z=state;z.elapsed+=dt;z.energy=Math.max(0,z.energy-dt*4.55)
 if(z.dressed&&z.elapsed>=z.dressUntil)z.dressed=false
 let e=Math.ceil(z.energy)
 if($('pct').textContent!==e+'%'){
  $('pct').textContent=e+'%';$('fuel').style.width=e+'%';$('fuel').style.background=e<31?'#ff826b':''
 }
 $('milk').classList.toggle('need',e<31)
 for(let id of ['book','dress']){
  const button=$(id),cd=Math.ceil(z.cd[id]-z.elapsed),worn=id==='dress'&&z.dressed
  const label=(worn?Math.ceil(z.dressUntil-z.elapsed):cd)+'s'
  if(button.disabled!==(cd>0))button.disabled=cd>0
  if(cd>0&&button.dataset.cd!==label)button.dataset.cd=label
  if(id==='dress')button.classList.toggle('worn',worn)
 }
 if(z.elapsed>z.noticeUntil){show('alert',e<31);if(e<31)$('alert').textContent=e?'Chậm rồi! Cho Tamy uống SuSu':'Tamy mệt rồi! Chạm hộp SuSu'}
 let left=z.end-z.elapsed
 if(z.phase==='answer'){
  const remaining=Math.max(0,Math.ceil(left))+'s'
  if($('timer').textContent!==remaining)$('timer').textContent=remaining
  $('clock').style.transform='scaleX('+Math.max(0,left/z.limit)+')';$('clock').style.background=left<4?'#ff768d':'#52ffeb'
 }
 if(left<=0){
  if(z.phase==='read')reveal()
  else if(z.phase==='answer')answer(null)
  else if(z.index===7)finish()
  else {z.index++;ask()}
 }
}
function frame(ms){
 requestAnimationFrame(frame)
 let dt=last?Math.min(1,(ms-last)/1000):0;last=ms
 if(state.mode==='preview'||state.mode==='pause'||state.mode==='done'||state.mode==='replace'||state.mode==='loading')return
 let run=state.mode==='run'
 if(run)step(dt)
 clock+=dt
 const sip=run?Math.max(0,(state.drinkUntil-state.elapsed)/1.38):0,fly=run?Math.max(0,1-(state.flyUntil-state.elapsed)/3.1):0
 tamy.update(clock,Math.min(.18,dt),TRACKS[songs.selectedIndex].bpm,run?state.energy:80,sip,fly>=1?0:fly,run&&state.dressed,run&&state.correct>=6,!run,run&&state.bookUntil>state.elapsed)
 if(run)effects.update(state.elapsed,ar.active?ar.camera:camera)
 if(!ar.active){frameCamera();renderer.render(scene,camera);if(run)capture.draw($('stage'),false)}
}
requestAnimationFrame(frame)
