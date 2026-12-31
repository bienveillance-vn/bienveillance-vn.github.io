// 8th Wall World Tracking. The root is anchored in world space, never parented to the camera.
function floorAR(T,root,lights,placed,failed,afterRender){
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
 // XR8 keeps a single world floor at Y=0 as it refines its camera pose.
 // A feature on a nearby object must never become Tamy's vertical origin.
 const floor=new T.Plane(new T.Vector3(0,1,0),0),ray=new T.Raycaster()
 const aim=new T.Vector2(),floorPos=new T.Vector3()
 let stableSince=null,lastEstimate=null,lastFrame=0
 function clearAim(){
  point=null;stableSince=null;lastEstimate=null
  $('target').classList.remove('ok');$('place').disabled=true
 }
 function locate(){
  if(!waiting||!rendererReady)return
  const now=performance.now()
  if(!tracking){
   clearAim();guide('Quét chậm mặt sàn đủ sáng, có nhiều chi tiết.');return
  }
  const target=$('target').getBoundingClientRect()
  const x=(target.x+target.width/2)/innerWidth,y=(target.y+target.height/2)/innerHeight
  camera.updateMatrixWorld()
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  ray.setFromCamera(aim.set(x*2-1,1-y*2),camera)
  if(camera.position.y<=.04||ray.ray.direction.y>-.18||!ray.ray.intersectPlane(floor,floorPos)||camera.position.distanceTo(floorPos)>12){
   clearAim();guide('Hướng vòng ngắm xuống khoảng sàn trống trước mặt.');return
  }
  const d=camera.position.distanceTo(floorPos)
  let hits=[]
  try{hits=XR8.XrController.hitTest(x,y,['DETECTED_SURFACE','ESTIMATED_SURFACE','FEATURE_POINT'])||[]}catch{}
  // Prefer a matching surface. XR8 builds that surface from tracking points;
  // when only sparse features are exposed use the tracked ground at the reticle.
  const surface=hits.find(h=>['DETECTED_SURFACE','ESTIMATED_SURFACE'].includes(h.type)&&
   h.position&&floorPos.distanceTo(h.position)<d*.035&&Math.abs(h.position.y)<d*.02)
  if(surface)floorPos.set(surface.position.x,0,surface.position.z)
  if(!lastEstimate||lastEstimate.distanceTo(floorPos)>d*.046||now-lastFrame>420){
   stableSince=now;lastEstimate=floorPos.clone()
  }
  lastFrame=now
  point=now-stableSince>=280?floorPos.clone():null
  $('target').classList.toggle('ok',!!point);$('place').disabled=!point
  guide(point?'Chạm vòng xanh để đặt Tamy trên sàn.':'Giữ máy ổn định một chút…')
 }
 function place(){
  if(!waiting||!tracking||!point||performance.now()-lastFrame>420)return
  waiting=false;root.position.copy(point)
  root.rotation.y=Math.atan2(camera.position.x-point.x,camera.position.z-point.z)
  // Size from the visible vertical span, leaving space for a full jump.
  const view=point.clone().applyMatrix4(camera.matrixWorldInverse)
  const depth=-view.z,fy=Math.max(.3,camera.projectionMatrix.elements[5])
  const topMargin=Math.min(.34,110/innerHeight)
  const foot=($('target').getBoundingClientRect().y+16)/innerHeight
  const available=Math.max(.12,foot-topMargin)
  const height=depth*2*available/fy
  root.scale.setScalar(Math.min(.5,height/(7.55+Math.abs(ray.ray.direction.y)*height*7.55/depth)))
  root.visible=true;$('setup').hidden=true;placed()
 }
 function reset(){
  waiting=true;root.visible=false;clearAim();$('setup').hidden=false
  guide('Hướng camera xuống sàn và di chuyển nhẹ sang hai bên.')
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
     onRender:()=>{if(current&&rendererReady&&!waiting)afterRender?.(canvas)},
     listeners:[{event:'reality.trackingstatus',process:e=>{tracking=e.detail.status==='NORMAL';if(!tracking&&waiting)clearAim()}}],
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
