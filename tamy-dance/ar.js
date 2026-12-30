// 8th Wall World Tracking. The root is anchored in world space, never parented to the camera.
function floorAR(T,root,lights,placed,failed){
 const $=id=>document.getElementById(id),canvas=$('world')
 let session=0,waiting=false,rendererReady=false,point=null,camera,loaded,attached=false,timeout,tracking=false,current=false
 const guide=msg=>{if($('guide').textContent!==msg)$('guide').textContent=msg}
 function load(){
  if(!loaded)loaded=new Promise((ok,fail)=>{
    const js=document.createElement('script')
    js.src='vendor/xr/xr.js';js.async=true
    const ready=()=>ok(window.XR8)
    window.addEventListener('xrloaded',ready,{once:true})
    js.onload=()=>{if(window.XR8)ready()};js.onerror=()=>fail(Error('Không tải được 8th Wall. Hãy kiểm tra thư mục vendor/xr.'))
    document.head.append(js)
  }).then(async x=>{await x.loadChunk('slam');return x}).catch(e=>{loaded=null;throw e})
  return loaded
 }
 function resize(){if(!current)return;let d=Math.min(devicePixelRatio,2);canvas.width=Math.round(innerWidth*d);canvas.height=Math.round(innerHeight*d)}
 window.addEventListener('resize',resize)
 function locate(){
  if(!waiting||!rendererReady)return
  let target=$('target').getBoundingClientRect(),x=(target.x+target.width/2)/innerWidth,y=(target.y+target.height/2)/innerHeight
  let result
  if(tracking){
   const ray=new T.Raycaster()
   camera.updateMatrixWorld();camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),camera)
   let hits=[];try{hits=XR8.XrController.hitTest(x,y,['FEATURE_POINT'])||[]}catch{}
   let hit=hits.find(h=>h.position&&h.position.y<camera.position.y-.16&&h.distance<14)
   // A measured point near the ground takes priority over the initial horizontal plane.
   if(hit&&ray.ray.direction.y<-.1)result=new T.Vector3().copy(hit.position)
   else if(ray.ray.direction.y<-.18)result=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),new T.Vector3())
  }
  point=result||null
  $('target').classList.toggle('ok',!!point);$('place').disabled=!point
  guide(point?'Đưa vòng xanh tới chân tượng rồi nhấn Đặt Tamy.':'Hướng máy xuống nền có hoa văn. Di chuyển nhẹ sang hai bên.')
 }
 function place(){
  if(!point||!waiting)return
  waiting=false;root.position.copy(point)
  root.rotation.y=Math.atan2(camera.position.x-point.x,camera.position.z-point.z)
  const d=camera.position.distanceTo(point)
  root.scale.setScalar(Math.min(.5,d*.102/Math.max(1,camera.projectionMatrix.elements[5])))
  root.visible=true;$('setup').hidden=true;placed()
 }
 function reset(){
  waiting=true;root.visible=false;point=null;$('place').disabled=true;$('target').classList.remove('ok');$('setup').hidden=false
  guide('Đưa vòng tròn tới mặt đất cạnh chân tượng.')
 }
 function stop(){
  session++;current=rendererReady=waiting=tracking=false;clearTimeout(timeout)
  if(attached){try{XR8.stop()}catch{};attached=false}
  canvas.hidden=true;document.body.classList.remove('ar');$('setup').hidden=true;root.visible=true
 }
 function error(msg){if(!current)return;stop();failed(msg)}
 async function start(){
  const token=++session;current=true;reset();guide('Đang mở camera…');canvas.hidden=false;document.body.classList.add('ar');resize()
  timeout=setTimeout(()=>error('Chưa mở được camera. Kiểm tra quyền camera, cảm biến và kết nối rồi thử lại.'),35000)
  try{
   if(!isSecureContext||location.protocol==='file:')throw Error('AR cần trang HTTPS. Hãy mở đường dẫn GitHub Pages trên điện thoại.')
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Trình duyệt không có camera. Hãy mở trên điện thoại bằng Safari hoặc Chrome.')
   if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
    if(await DeviceMotionEvent.requestPermission()!=='granted')throw Error('AR cần quyền cảm biến chuyển động.')
   }
   const x=await load();if(session!==token)return
   if(!start.installed){
    x.addCameraPipelineModules([x.GlTextureRenderer.pipelineModule(),x.Threejs.pipelineModule(),x.XrController.pipelineModule(),{
     name:'tamy-ground',
     onStart:()=>{
      if(!current){x.stop();return}
      const xr=x.Threejs.xrScene();camera=xr.camera;camera.position.set(0,2,0)
      x.XrController.updateCameraProjectionMatrix({origin:camera.position,facing:camera.quaternion})
      xr.scene.add(root);if(!xr.scene.userData.lit){lights(xr.scene);xr.scene.userData.lit=true}rendererReady=true;clearTimeout(timeout)
     },
     onUpdate:({processCpuResult})=>{
      let st=processCpuResult?.reality?.trackingStatus
      if(st)tracking=(st.status||st)==='NORMAL'
      else if(processCpuResult?.reality?.position)tracking=true
      locate()
     },
     listeners:[{event:'reality.trackingstatus',process:e=>{tracking=e.detail.status==='NORMAL'}}],
     onCameraStatusChange:({status})=>{if(status==='failed')error('Camera chưa được cấp quyền hoặc đang bận.')},
     onException:err=>{console.warn('AR',err?.error?.message||err?.message||err);error('Thiết bị chưa chạy được AR. Hãy thử trên điện thoại có camera sau và cảm biến chuyển động.')}
    }]);start.installed=true
   }
   attached=true;await x.run({canvas,webgl2:true,cameraConfig:{direction:x.XrConfig.camera().BACK}})
  }catch(e){if(token===session)error(e.message?.includes('AR ')||e.message?.includes('camera')?e.message:'Không khởi động được AR. Hãy cấp quyền camera và chuyển động trên điện thoại.')}
 }
 $('place').onclick=place;$('target').onclick=place
 return {start,stop,reset,get active(){return current},get camera(){return camera}}
}
