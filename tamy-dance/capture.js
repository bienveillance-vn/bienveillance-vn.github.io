// Draw immediately after the renderer, before WebGL discards the frame.
// No video or image is uploaded. Never request a microphone stream.
function createCapture({playing,hold,release,notify,music}){
 const el=id=>document.getElementById(id)
 const button=el('snap'),timer=el('recordTime'),dialog=el('mediaView')
 const bg=new Image();bg.src='assets/stage.webp'
 const out=document.createElement('canvas'),ctx=out.getContext('2d',{alpha:false})
 let job=null,press=null,delay=null,url=null,token=0
 function cancelPress(){clearTimeout(delay);press=null;button.classList.remove('arming')}
 function clean(){
  if(!job)return
  clearTimeout(job.limit);clearTimeout(job.watchdog)
  for(const t of job.stream?.getTracks()||[])t.stop()
  job=null;timer.hidden=true;button.classList.remove('recording')
 }
 function closePreview(){
  if(!url)return
  const vid=el('clip');vid.pause();vid.removeAttribute('src');vid.load()
  el('still').removeAttribute('src');el('saveShot').removeAttribute('href')
  el('shareShot').onclick=null;URL.revokeObjectURL(url);url=null
  if(dialog.open)dialog.close()
  release()
 }
 el('closeShot').onclick=closePreview
 dialog.addEventListener('cancel',e=>{e.preventDefault();closePreview()})
 function present(blob,video){
  clean();cancelPress()
  if(!blob?.size){notify('Chưa lưu được. Hãy thử lại.');return}
  const ext=video?(blob.type.includes('mp4')?'mp4':'webm'):'jpg'
  const name='Tamy-Dance-'+Date.now()+'.'+ext
  url=URL.createObjectURL(blob)
  el('shotTitle').textContent=video?'Video của bạn':'Ảnh của bạn'
  el('still').hidden=video;el('clip').hidden=!video
  el(video?'clip':'still').src=url
  const save=el('saveShot'),share=el('shareShot')
  save.href=url;save.download=name;share.hidden=true
  try{
   const file=new File([blob],name,{type:blob.type.split(';')[0]})
   if(navigator.canShare?.({files:[file]})){
    share.hidden=false
    share.onclick=async()=>{
     try{await navigator.share({files:[file]})}
     catch(e){if(e.name!=='AbortError')el('shotTitle').textContent='Hãy dùng nút Tải xuống'}
    }
   }
  }catch{}
  hold()
  if(dialog.showModal)dialog.showModal()
  else dialog.setAttribute('open','')
 }
 function fail(msg){const old=job;token++;if(old?.rec?.state==='recording')try{old.rec.stop()}catch{}
  cancelPress();clean();notify(msg)}
 function finish(){
  cancelPress()
  if(!job||job.kind!=='recording')return
  clearTimeout(job.limit);job.kind='encoding';timer.textContent='…'
  try{job.rec.stop()}catch{fail('Không thể lưu video.');return}
  job.watchdog=setTimeout(()=>fail('Không thể hoàn tất video.'),8000)
 }
 function start(video){
  if(job||url||!playing())return
  if(video&&(!out.captureStream||!window.MediaRecorder)){cancelPress();notify('Máy này chỉ hỗ trợ chụp ảnh.');return}
  const mine=++token
  job={kind:video?'prepare':'photo',mine,prev:-Infinity}
  job.watchdog=setTimeout(()=>{if(job?.mine===mine)fail('Chưa nhận được hình ảnh. Hãy thử lại.')},3500)
 }
 function record(j){
  const stream=j.stream=out.captureStream(30)
  // Use only the game soundtrack, where the browser exposes it.
  try{
   if(!music.paused&&music.captureStream){
    const audio=music.captureStream().getAudioTracks()[0]
    if(audio)stream.addTrack(audio)
   }
  }catch{}
  const formats=['video/mp4','video/webm;codecs=vp8','video/webm','']
  for(const mimeType of formats){
   try{
    if(mimeType&&!MediaRecorder.isTypeSupported(mimeType))continue
    j.rec=new MediaRecorder(stream,mimeType?{mimeType,videoBitsPerSecond:4500000}:{})
    break
   }catch{}
  }
  if(!j.rec)throw Error('No encoder')
  const rec=j.rec,chunks=[]
  rec.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)}
  rec.onerror=()=>{if(j===job)fail('Máy không ghi được video. Hãy thử chụp ảnh.')}
  rec.onstop=()=>{
   if(j!==job||j.mine!==token)return
   const type=rec.mimeType||chunks[0]?.type||'video/webm'
   present(new Blob(chunks,{type}),true)
  }
  rec.start();j.kind='recording';j.begin=performance.now()
  clearTimeout(j.watchdog);j.limit=setTimeout(finish,30000)
  timer.hidden=false;timer.textContent='0:30';button.classList.add('recording')
 }
 function draw(canvas,ar){
  const j=job
  if(!j||j.kind==='encoding'||!canvas.width||!canvas.height)return
  const now=performance.now()
  if(j.kind==='recording'&&now-j.begin>=30000){finish();return}
  if(now-j.prev<31)return
  j.prev=now
  try{
   if(j.kind!=='recording'){
    const scale=Math.min(1,(j.kind==='photo'?2400:1440)/Math.max(canvas.width,canvas.height))
    out.width=Math.max(2,Math.round(canvas.width*scale/2)*2)
    out.height=Math.max(2,Math.round(canvas.height*scale/2)*2)
   }
   const w=out.width,h=out.height
   ctx.fillStyle='#271661';ctx.fillRect(0,0,w,h)
   if(!ar&&bg.naturalWidth)ctx.drawImage(bg,0,0,w,h)
   const f=Math.min(w/canvas.width,h/canvas.height),a=canvas.width*f,b=canvas.height*f
   ctx.drawImage(canvas,(w-a)/2,(h-b)/2,a,b)
   if(j.kind==='photo'){
    j.kind='encoding'
    out.toBlob(blob=>{if(j===job)present(blob,false)},'image/jpeg',.95)
   }else if(j.kind==='prepare')record(j)
   else{
    const left=Math.max(0,30-Math.floor((now-j.begin)/1000))
    timer.textContent='0:'+String(left).padStart(2,'0')
   }
  }catch{fail('Không ghi được hình. Hãy thử lại trên Chrome hoặc Safari.')}
 }
 function down(id){
  if(press!==null||job||url||!playing())return
  press=id;button.classList.add('arming')
  delay=setTimeout(()=>{if(press===id)start(true)},420)
 }
 function up(id,cancel=false){
  if(id!==press)return
  cancelPress()
  if(job?.kind==='prepare'){clean();return}
  if(job?.kind==='recording')finish()
  else if(!cancel&&!job)start(false)
 }
 button.addEventListener('contextmenu',e=>e.preventDefault())
 button.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  e.preventDefault();button.setPointerCapture(e.pointerId);down(e.pointerId)
 })
 button.addEventListener('pointerup',e=>up(e.pointerId))
 for(const type of ['pointercancel','lostpointercapture'])button.addEventListener(type,e=>up(e.pointerId,true))
 button.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)down('key')}})
 button.addEventListener('keyup',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();up('key')}})
 button.addEventListener('click',e=>{if(e.detail===0&&press===null&&!job)start(false)})
 function interrupt(){cancelPress();if(job?.kind==='prepare'||job?.kind==='photo')clean();else finish()}
 window.addEventListener('blur',interrupt)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
 function reset(){token++;interrupt();clean();closePreview()}
 return {draw,reset,interrupt,get busy(){return !!(job||url||press!==null)}}
}
