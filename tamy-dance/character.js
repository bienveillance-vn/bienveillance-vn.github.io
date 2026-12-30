// Tamy • All distances are in model space. +Y is up, +Z points towards the audience.
function makeTamy(T){
 const root=new T.Group(), rig=new T.Group(), hip=new T.Group(),head=new T.Group(),sprout=new T.Group()
 root.add(rig);rig.add(hip);hip.add(head);head.add(sprout)
 const PI=Math.PI,{cos,sin,abs,pow,max,min}=Math,vec=(...v)=>new T.Vector3(...v)
 const tex=name=>{let t=new T.TextureLoader().load('assets/'+name);t.colorSpace=T.SRGBColorSpace;return t}
 const medal=tex('gold.png'), seal=tex('dainam.png'), label=tex('susu.webp')
 function mat(color,o={}){return new T.MeshPhongMaterial({color,shininess:44,specular:0x484465,...o})}
 const basic=(o)=>new T.MeshBasicMaterial(o)
 const teal=mat(0x00b8c3),pink=mat(0xfe4794),green=mat(0x85d715),gold=mat(0xffc347),purple=mat(0x45328f),red=mat(0xab1025,{shininess:18,specular:0x27121b}),white=mat(0xfffaf7),dark=mat(0x191135)
 const sphere=new T.SphereGeometry(1,24,16)
 function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
 function ball(p,m,x,y,z,a,b=a,c=a){let o=mesh(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
 function ring(p,m,r,h,y){let o=mesh(p,new T.TorusGeometry(r,h,10,72),m,0,y,0);o.rotation.x=PI/2;return o}
 function badge(p,t,r,x,y,z){return mesh(p,new T.CircleGeometry(r,48),basic({map:t,transparent:true,depthWrite:false}),x,y,z)}
 function surface(p,m,fn,n=56,h=36){
  let g=new T.PlaneGeometry(1,1,n,h),a=g.attributes
  for(let i=0;i<a.position.count;i++){let u=a.uv.getX(i),v=a.uv.getY(i);a.position.setXYZ(i,...fn((u-.5)*PI*2,v))}
  g.computeVertexNormals();return mesh(p,g,m)
 }
 function canvasMap(n){let canvas=document.createElement('canvas');canvas.width=canvas.height=n;let c=canvas.getContext('2d'),t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return {c,t}}
 const face=canvasMap(1024),ink='#1b1034'
 function paint(blink,lit,pant,sip,wink){
  const c=face.c;c.setTransform(1,0,0,1,0,0);c.fillStyle='#00b8c3';c.fillRect(0,0,1024,1024)
  c.translate(512,560);c.scale(1,2.65)
  function oval(x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fillStyle=f;c.fill()}
  function grad(x,y,r,colors){let g=c.createRadialGradient(x,y,0,x,y,r);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
  c.beginPath();c.moveTo(0,-66);c.bezierCurveTo(71,-68,112,-113,180,-48);c.bezierCurveTo(258,44,219,139,0,155);c.bezierCurveTo(-219,139,-258,44,-180,-48);c.bezierCurveTo(-112,-113,-71,-68,0,-66)
  c.fillStyle=grad(-12,-21,202,['#ffe2c6','#ffbb97','#ff9779']);c.fill()
  for(let i of [-1,1]){
   c.save();c.scale(i,1);c.translate(78,8)
   oval(37,54,51,32,grad(37,54,46,['#ff7378ca','#f9747400']))
   c.lineCap='round';c.strokeStyle='#99471e';c.lineWidth=8;c.beginPath();c.moveTo(-22,-61);c.quadraticCurveTo(3,-78,34,-56);c.stroke()
   c.save();c.scale(1,1-blink*.97);if(blink<.92&&!(i<0&&wink)){
    oval(0,1,54,62,grad(-5,17,73,['#ffffff','#ffffff','#aa9db9']))
    oval(-3,0,46,55,grad(-5,15,57,lit?['#fffab6','#fc0','#ff9e19','#8f4d13']:['#56eaff','#0f90ff','#1f49aa','#100e40']))
    oval(-5,0,29,36,grad(-5,10,42,['#0b0e2c','#090820','#3c336b']))
    oval(-5-i*13,-19,11,12,'white');oval(-5+i*12,16,5,5,'white')
    if(lit){c.fillStyle='#fff36c';c.beginPath();for(let j=0;j<10;j++){let a=j*PI/5-PI/2,r=j%2?10:24;c.lineTo(r*cos(a)-3,r*sin(a))}c.fill()}
   }c.restore()
   let d=i<0&&wink?1:blink;c.lineWidth=9;c.strokeStyle=ink;c.beginPath();c.moveTo(-54,1);c.bezierCurveTo(-38,-81+55*d,37,-81+55*d,55,-5);c.stroke()
   for(let j=0;j<3;j++){let x=40+j*5,y=(-38+j*12)*(1-d)-8*d;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y+5,x+23,y-8);c.quadraticCurveTo(x+17,y+10,x+2,y+11);c.fillStyle=ink;c.fill()}
   c.restore()
  }
  if(pant||sip){oval(0,75,sip?11:18,sip?11:17,'#8d283b');oval(0,84,9,5,'#ff7180')}
  else{c.beginPath();c.moveTo(-41,55);c.quadraticCurveTo(0,70,41,55);c.bezierCurveTo(32,107,-32,107,-41,55);c.fillStyle='#882133';c.fill();c.save();c.clip();oval(0,96,24,12,'#ff5d76');oval(0,55,41,18,'#fff');c.restore()}
  face.t.needsUpdate=true
 }
 paint(0,false,false,false,false)
 const headMat=mat(0xffffff,{map:face.t,shininess:55,specular:0x18151a})
 surface(head,headMat,(a,v)=>{let y=2*v-1,r=Math.sqrt(max(0,1-y*y))*(1-.42*y-.095*Math.exp(-16*(y-.58)**2))
  return [sin(a)*r,1.08*y,.91*r*cos(a)]},86,50)
 sprout.position.y=.916
 surface(sprout,green,(a,v)=>{let r=.074+.225*(1-v)**3;return [r*sin(a),.595*v,r*cos(a)]},30,14)
 ball(sprout,green,0,.015,0,.29,.068,.29)
 for(let i of [-1,1])surface(sprout,green,(a,v)=>{let r=Math.sqrt(1-(v*2-1)**2);return [i*(v*.715-.045),.563+.144*sin(v*PI)+.055*v+i*.105*r*sin(a),r*.215*cos(a)]},28,28).material.side=T.DoubleSide
 const body=surface(hip,teal,(a,v)=>{let y=v*2-1,r=.667*Math.sqrt(1-y*y)*(1-.27*y);return [r*sin(a),.865*y,.88*r*cos(a)]})
 const neck=ball(hip,teal,0,.76,0,.228,.375,.23)
 const pin=new T.Group();hip.add(pin);pin.position.set(0,.138,.553);pin.rotation.x=-.24
 ball(pin,gold,0,0,0,.351,.351,.076);ball(pin,purple,0,0,.022,.332,.332,.08)
 let logo=canvasMap(256),c=logo.c;c.lineWidth=4;c.strokeStyle=c.fillStyle='#ffcd48';c.beginPath();c.arc(128,128,122,0,2*PI);c.stroke()
 c.beginPath();c.moveTo(200,181);c.lineTo(50,165);c.bezierCurveTo(28,121,65,67,144,72);c.quadraticCurveTo(78,114,200,181);c.fill()
 c.beginPath();for(let j=0;j<10;j++){let a=j*PI/5-PI/2,r=j%2?16:38;c.lineTo(183+r*cos(a),88+r*sin(a))}c.fill()
 badge(pin,logo.t,.323,0,0,.106)
 for(let i=0;i<3;i++)ball(pin,gold,.327*sin(2*i*PI/3),.327*cos(2*i*PI/3),.075,.038)
 const dress=new T.Group();hip.add(dress)
 // Continuous silk tunic, fitted shoulders, long straight front/back and narrow side slits.
 const silk=red.clone();silk.side=T.DoubleSide
 const collarMat=mat(0x951226,{specular:0x230e0f}),pants=mat(0x211832)
 const profile=[[-1.364,.669,.49],[-1.12,.659,.495],[-.68,.647,.505],[-.28,.64,.514],[.04,.622,.505],[.345,.605,.465],[.467,.556,.405],[.604,.397,.299],[.697,.225,.215]]
 function section(v){
  let y=-1.364+v*2.061,n=profile.findIndex(p=>p[0]>=y)
  if(n<0)n=profile.length-1
  let a=profile[max(0,n-1)],b=profile[n],u=(y-a[0])/(b[0]-a[0]||1)
  return [y,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
 }
 for(let i of [-1,1]){
  surface(dress,silk,(a,v)=>{
   const [y,w,d]=section(v),split=.23*max(0,.49-v),theta=a*.5*(1-split)
   const drape=.014*cos(7*theta+.42)*(1-v)
   return [i*sin(theta)*w,y+.025*cos(theta*2)*(1-v)**7,i*cos(theta)*(d+drape)]
  },42,43)
 }
 surface(dress,collarMat,(a,v)=>{let r=.255-.011*v;return [r*sin(a),.651+v*.18-.068*max(0,1-abs(a)*3),r*cos(a)]},40,6)
 function piping(fn,r,material){
  const curve=new T.CatmullRomCurve3(Array.from({length:16},(_,j)=>fn(j/15)))
  return mesh(dress,new T.TubeGeometry(curve,28,r,6),material)
 }
 piping(t=>vec(.235*sin((t-.5)*2.8),.752+.06*abs(2*t-1),.259*cos((t-.5)*2.8)),.009,gold)
 piping(t=>vec(0,.68-t*1.98,section(1-t*.97)[2]+.008),.009,collarMat)
 badge(dress,seal,.143,.219,.311,.469).rotation.y=.22
 const tassel=new T.Group();dress.add(tassel);tassel.position.set(.228,.182,.505)
 ball(tassel,gold,0,-.06,0,.012,.085,.012);ball(tassel,gold,0,-.129,.003,.032)
 mesh(tassel,new T.CylinderGeometry(.018,.047,.253,13),collarMat,0,-.281,.012)
 const trim=mat(0xc59243)
 for(let i of [-1,1])piping(t=>vec(.637*i*sin(t*1.51),-1.32+.018*cos(t*3),.505*cos(t*1.51)),.008,trim)
 const up=vec(0,1,0)
 function limb(r){return mesh(rig,new T.CylinderGeometry(.144,.136,1,18),teal)}
 function link(o,a,b,r,m){
  let d=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(r,d.length()+.018,r);o.quaternion.setFromUnitVectors(up,d.normalize());o.material=m
 }
 function joint(){return {a:limb(),b:limb(),j:ball(rig,teal,0,0,0,.143)}}
 function solve(chain,a,b,pole,r,m){
  link(chain.a,a,pole,r,m);link(chain.b,pole,b,r,m);chain.j.position.copy(pole);chain.j.scale.setScalar(.144*r);chain.j.material=m
 }
 const limbs=[-1,1].map(i=>{
  let hand=new T.Group(),shoe=new T.Group();rig.add(hand,shoe)
  ball(hand,pink,0,-.153,0,.2,.257,.18);ball(hand,pink,-i*.157,-.149,.058,.097,.138,.109)
  ball(hand,pink,0,.065,0,.235,.095,.235)
  ball(shoe,pink,0,.225,0,.232,.26,.234)
  ball(shoe,pink,0,.004,.133,.31,.226,.425);ball(shoe,pink,0,.427,0,.269,.11,.26)
  return {i,hand,shoe,leg:joint(),arm:joint()}
 })
 const carton=new T.Group();rig.add(carton)
 label.repeat.set(.844,.957);label.offset.set(.117,.031)
 mesh(carton,new T.BoxGeometry(.503,1.165,.399),[pink,pink,white,pink,basic({map:label}),pink])
 const straw=mesh(carton,new T.TubeGeometry(new T.CatmullRomCurve3([vec(0,.58,0),vec(0,.877,0),vec(0,.958,-.066),vec(0,1.03,-.361)]),24,.026,10),white)
 const pad=new T.Group();root.add(pad)
 function flat(r,c,y,alpha){let o=mesh(pad,new T.CircleGeometry(r,80),basic({color:c,transparent:true,opacity:alpha,depthWrite:false}),0,y,0);o.rotation.x=-PI/2;return o}
 flat(2.12,0x3326ac,.006,.46);flat(1.54,0x1fe2fc,.008,.21)
 let rim=ring(pad,basic({color:0x45ffff}),2.12,.038,.024)
 ring(pad,basic({color:0xf393ff}),1.863,.019,.023)
 let shadow=flat(1.14,0x270747,.04,.31);shadow.scale.y=.5
 const sparks=Array.from({length:9},(_,i)=>{let o=new T.Sprite(new T.SpriteMaterial({map:medal,transparent:true,depthWrite:false}));rig.add(o);return o})
 // Soap stays local to the gloves so it follows both the dance and the AR anchor.
 const soap=canvasMap(96),sc=soap.c
 const film=sc.createRadialGradient(48,48,4,48,48,44)
 film.addColorStop(0,'#8cffff55');film.addColorStop(.72,'#5acfef70');film.addColorStop(1,'#a2ffffec')
 sc.beginPath();sc.arc(48,48,43,0,PI*2);sc.fillStyle=film;sc.fill()
 sc.lineWidth=4;sc.strokeStyle='#efffff';sc.stroke()
 sc.beginPath();sc.arc(48,48,33,3.6,4.53);sc.lineWidth=8;sc.lineCap='round';sc.stroke()
 const lather=Array.from({length:12},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:soap.t,transparent:true,depthWrite:false}))
  o.visible=false;rig.add(o);return o
 })
 const smooth=(a,b,x)=>{let u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
 const blend=(a,b,w)=>a+(b-a)*w
 let lastFace='',phase=0,power=0,energyMix=0,rest=0,menu=1,coat=0,turn=1,wasIdle=true
 function update(t,dt,bpm,energy,drink,fly,outfit,hero,idle,bookBurst=false){
  // Keep a continuous beat clock. Smooth speed separately from the size of each gesture.
  const beat=bpm/60,decay=Math.exp(-dt*6.5)
  const speed=idle?.62:energy<=0?0:(.38+.62*smooth(22,38,energy))*(.48+.52*smooth(0,8,energy))
  if(wasIdle!==idle){phase=0;wasIdle=idle}
  const previous=power
  power=speed+(power-speed)*decay
  const before=phase
  phase+=beat*(speed*dt+(previous-speed)*(1-decay)/6.5)
  const q=phase%16,p=q*PI,k=sin(p),b=cos(p*2),breath=sin(t*4.5)
  const sip=smooth(0,.28,drink)*smooth(0,.28,1-drink),air=sin(PI*fly)**2
  menu=blend(idle?1:0,menu,decay)
  rest=blend(energy<=0&&!idle?1:0,rest,decay)
  coat=blend(outfit?1:0,coat,decay)
  energyMix=blend(idle?.18:smooth(48,96,energy),energyMix,decay)
  const puff=rest>.47&&sip<.1, strength=smooth(0,.83,power)
  const move=strength*(1-sip)*(1-.72*air)
  // Eight counts of stepping and washing, four kicks, then open arms and a full turn.
  const wash=smooth(2.9,4.05,q)*(1-smooth(7.15,8.2,q))*move
  const kick=smooth(7.6,8.9,q)*(1-smooth(11.25,12.5,q))
  const open=smooth(11.5,12.6,q)*(1-smooth(14.5,16,q))
  // Once started, complete a turn even if an item changes the pose mid-spin.
  if(before%16<12.15&&q>=12.15&&!idle&&energy>31&&air<.02&&sip<.02)turn=(q-12.15)/2.65
  else turn=min(1,turn+dt*beat/2.65)
  const twist=2*PI*smooth(0,1,turn)
  const sway=move*(1-.6*wash),spring=(1-b)*.5
  const hop=move*(.078*spring+.245*energyMix*spring*spring)*(1-.82*wash)
  const tilt=(.127-.057*coat)*sin(p-.18)*sway
  rig.position.set(.225*k*sway,air*1.32+hop,0)
  rig.rotation.y=(.30-.1*menu)*sin(p+.42)*sway+twist
  hip.position.set(0,2.485+breath*(.009+.041*rest)-.043*move*(1-spring),0)
  hip.rotation.z=-tilt;hip.rotation.x=rest*(.15+.037*breath)+wash*.046
  head.position.set(0,1.705+.033*cos(2*p-.45)*move,0)
  head.rotation.set(-.047+.26*rest+.04*breath*rest-.07*sip+.134*wash+.032*move*cos(2*p-.6),
    -.113*sin(p-.21)*move,-.073*cos(p-.3)*move)
  sprout.rotation.z=-.17*sin(p-.6)*move+.032*breath
  let d=t%3.24,blink=d<.16?Math.round(sin(PI*d/.16)*4)/4:0
  if(puff)blink=.53+.07*Math.round(2*breath)
  let key=[blink,air>.14,puff,sip>.64,hero&&d<.54].join()
  if(key!==lastFace){paint(blink,air>.14,puff,sip>.64,hero&&d<.54);lastFace=key}
  headMat.emissive.setHex(air>.14?0x513206:0)
  pin.visible=body.visible=neck.visible=!outfit;dress.visible=outfit;tassel.rotation.z=-.18*k*move;dress.rotation.z=tilt*.69
  carton.visible=sip>0;carton.position.set(0,1.87,1.15)
  if(sip){
   let lip=rig.worldToLocal(head.localToWorld(vec(0,-.513,.924)))
   carton.position.lerp(lip.add(vec(0,-1.024,.366)),sip);carton.scale.setScalar(smooth(0,.4,sip))
  }
  // Slide palms in opposition, roll them over each other, then shake out the hands.
  const rub=2*p,roll=smooth(4.92,6.65,q)*PI
  const cx=.216*sin(p-.32),cy=2.58+.105*sin(rub-.4),cz=1.13
  const soapAmount=smooth(.69,.995,wash)*(1-air)*(1-sip)
  lather.forEach((o,j)=>{
   o.visible=soapAmount>.005
   if(!o.visible)return
   const u=(phase*.91+j*.618)%1
   o.position.set(cx+(j%2?1:-1)*(.09+.51*u+.104*sin(j*7+rub)),cy-.16+u*.93,cz+.32+.07*cos(j))
   o.scale.setScalar((.12+.047*(j%4))*sin(PI*u)**.58*soapAmount)
   o.material.opacity=.94*soapAmount
  })
  for(let {i,hand,shoe,leg,arm} of limbs){
   const raise=smooth(0,1,-i*k)*move*(1-.52*wash)
   const foot=vec(i*(.49-.07*coat+(.173-.09*coat)*raise)-rig.position.x*(.95-.3*coat),
    .242+raise*(.312+.175*energyMix)+.15*air,raise*(.30+.44*kick)*(1-.57*coat))
   const hipPoint=vec(i*(.325-.07*coat),1.975,0),ankle=foot.clone().add(vec(0,.39,-.04*raise))
   const knee=hipPoint.clone().lerp(ankle,.48).add(vec(.087*(1-coat)*i,-.022,.041+(1-coat)*(.164+raise*.252)))
   solve(leg,hipPoint,ankle,knee,1.19,outfit?pants:teal)
   shoe.position.copy(foot);shoe.rotation.set(-(.24+.28*kick)*raise,i*.163,-.18*i*air)
   const shoulder=vec(i*(.391+.055*coat),2.9-i*tilt*.43,0)
   const wave=blend(blend(i*sin(p-.2),-i*cos(p-.24),kick),.32+.16*sin(2*p),open)
   const reach=vec(i*(.87+move*(.42+.22*b+.18*open)),2.058+move*(1.12+.97*wave),.16+move*(.36+.15*i*k))
   if(i>0)reach.lerp(vec(1.165+.157*sin(t*7),4.06+.124*cos(t*7),.308),menu)
   reach.lerp(vec(i*.777,1.98+.079*breath,.468),rest)
   // Offsets are at the wrists, with the mitt centers 0.153 units farther inward.
   reach.lerp(vec(cx+i*(.208+.116*sin(rub)),cy+i*(.187*cos(roll)+.013*cos(rub))-.018,
    cz+i*.182*sin(roll)),wash)
   reach.lerp(vec(i*1.55,3.396,.24),air).lerp(vec(i*.365,carton.position.y,1.213),sip)
   const elbow=shoulder.clone().lerp(reach,.47).add(vec(i*(.222+.213*sip+.362*wash),-.215-.092*wash,.056))
   solve(arm,shoulder,reach,elbow,outfit?1.25:1,outfit?red:teal)
   hand.position.copy(reach)
   const dir=reach.clone().sub(elbow).normalize().lerp(vec(-i,.108,.04),wash).normalize()
   hand.quaternion.setFromUnitVectors(vec(0,-1,0),dir)
  }
  sparks.forEach((o,i)=>{let v=fly*1.47-i*.058;o.visible=!bookBurst&&fly>0&&v>0&&v<1;if(!o.visible)return
   o.position.set((i%2?1:-1)*(1.47+.4*sin(v*PI+i*4)+v*.64),1.64+5.58*v,.84+.21*cos(i))
   o.scale.setScalar((.68+.16*sin(i*7))*sin(PI*v)**.47);o.material.opacity=min(1,(1-v)*4)})
  rim.scale.setScalar(1+move*.036*b);shadow.scale.setScalar(1-.27*air);shadow.scale.y*=.54
 }
 return {root,update}
}
