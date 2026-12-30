// The same effect rig is attached to Tamy in the stage and the tracked world.
function makeEffects(T,root){
 const {PI,sin,cos,min,max,pow}=Math,V=(...args)=>new T.Vector3(...args)
 const clamp=x=>min(1,max(0,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const group=p=>{const g=new T.Group();p.add(g);return g}
 const fx=group(root),localCam=V(),facing=new T.Quaternion(),target=new T.Quaternion()
 const medal=new Image();medal.src='assets/gold.png'
 const canvas=(n,paint)=>{
  const el=document.createElement('canvas');el.width=el.height=n
  const c=el.getContext('2d'),t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace
  c.scale(n/512,n/512);c.translate(256,256)
  function draw(){c.clearRect(-256,-256,512,512);c.save();paint(c);c.restore();t.needsUpdate=true}
  draw();medal.addEventListener('load',draw,{once:true});return t
 }
 const icon=(c,r)=>{if(medal.naturalWidth){c.save();c.shadowColor='#ffc141';c.shadowBlur=11;c.drawImage(medal,-r,-r,2*r,2*r);c.restore()}}
 const bubble=canvas(256,c=>{
  const g=c.createRadialGradient(-22,-25,2,0,0,225)
  ;[[0,'#66349955'],[.64,'#4125b347'],[.87,'#8beeff77'],[.96,'#d3f8ffbb'],[1,'#669cff33']].forEach(a=>g.addColorStop(...a))
  c.fillStyle=g;c.beginPath();c.arc(0,0,225,0,PI*2);c.fill()
  const edge=c.createLinearGradient(-200,-200,160,220)
  ;['#fff','#55ffff','#ff93e4','#fff597'].forEach((v,i)=>edge.addColorStop(i/3,v))
  c.lineWidth=9;c.strokeStyle=edge;c.stroke();icon(c,148)
  c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=18;c.beginPath();c.arc(0,0,190,3.65,4.22);c.stroke()
  c.lineWidth=9;c.beginPath();c.arc(0,0,194,.38,.98);c.stroke()
  c.fillStyle='white';c.beginPath();c.arc(90,-150,13,0,PI*2);c.fill()
 })
 const magic=canvas(512,c=>{
  c.lineJoin='round'
  for(let j=0;j<2;j++){
   c.beginPath();c.moveTo(0,-203);c.quadraticCurveTo(98,-154,172,-158)
   c.bezierCurveTo(182,33,163,133,0,216);c.bezierCurveTo(-163,133,-182,33,-172,-158)
   c.quadraticCurveTo(-98,-154,0,-203);c.closePath()
   if(j===0){const g=c.createLinearGradient(0,-190,0,190);g.addColorStop(0,'#24efff93');g.addColorStop(.34,'#351491eb');g.addColorStop(.76,'#3f14a4de');g.addColorStop(1,'#39f9ffad');c.fillStyle=g;c.fill()}
   c.shadowBlur=j?10:22;c.shadowColor=j?'#f4be5b':'#13faff';c.lineWidth=j?5:11;c.strokeStyle=j?'#fff2aa':'#83ffff';c.stroke();c.stroke();c.scale(.897,.897)
  }
  c.translate(0,-13);icon(c,144)
 })
 const twinkle=canvas(64,c=>{
  c.beginPath();for(let j=0;j<8;j++){const a=j*PI/4,r=j%2?51:240;c.lineTo(r*cos(a),r*sin(a))}c.fillStyle='#fff';c.fill()
 })
 const sprite=(p,map,col=0xffffff)=>{
  const o=new T.Sprite(new T.SpriteMaterial({map,color:col,transparent:true,depthWrite:false}))
  p.add(o);return o
 }
 // Make one jointed SuSu model, batching the small shapes into vertex-coloured meshes.
 const swatch=new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x363247,side:T.DoubleSide})
 function sculpt(p,sketch){
  const pos=[],colors=[],norm=[]
  function part(g,color,x,y,z,a=1,b=a,d=a,roll=0,pitch=0){
   g.scale(a,b,d);g.rotateX(pitch);g.rotateZ(roll);g.translate(x,y,z)
   let {position,normal}=g.attributes,idx=g.index?.array,co=new T.Color(color)
   for(let i=0;i<(idx?idx.length:position.count);i++){
    let k=idx?idx[i]:i
    pos.push(position.getX(k),position.getY(k),position.getZ(k))
    norm.push(normal.getX(k),normal.getY(k),normal.getZ(k));colors.push(co.r,co.g,co.b)
   }g.dispose()
  }
  function egg(color,...params){part(new T.SphereGeometry(1,14,10),color,...params)}
  sketch(egg,part)
  const g=new T.BufferGeometry()
  for(let [name,data] of [['position',pos],['color',colors],['normal',norm]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
  const o=new T.Mesh(g,swatch);p.add(o);return o
 }
 const skin=0xffb687,hair=0x26172a,berry=0xf62661,cream=0xffe18d,white=0xfff8ed
 const template=new T.Group()
 sculpt(template,(egg,part)=>{
  egg(berry,0,-.365,0,.318,.358,.23)
  egg(white,0,-.32,.217,.178,.162,.03);egg(0xf41a42,0,-.337,.245,.097,.108,.022)
  egg(0x52b531,0,-.239,.264,.083,.032,.022)
  egg(0x333278,0,-.615,0,.301,.159,.2)
  egg(hair,0,.4,-.063,.614,.567,.491);egg(skin,0,.316,0,.589,.524,.49)
  for(let i of [-1,1]){
   egg(skin,.58*i,.28,.013,.106,.137,.09)
   egg(0xff7d71,i*.362,.175,.384,.09,.042,.038)
   egg(white,.224*i,.294,.438,.116,.154,.048)
   egg(hair,.217*i,.298,.475,.077,.111,.03)
   egg(white,.217*i-.021,.337,.504,.025)
   egg(hair,.225*i,.505,.424,.091,.024,.02,i*-.24)
   egg(hair,i*.509,.554,.163,.078,.204,.122,i*.16)
   egg(cream,i*.13,1.016,0,.104,.085,.086)
   egg(berry,i*.176,-.803,-.188,.152,.132,.233,0,.48)
  }
  egg(0x762044,0,.102,.446,.124,.08,.024)
  egg(0xff757a,0,.072,.466,.077,.034,.013)
  egg(white,0,.146,.463,.101,.024,.014)
  egg(cream,0,.776,-.047,.659,.341,.529,-.12)
  egg(0xffc550,.061,.762,.272,.615,.075,.43,-.105)
  for(let j=0;j<6;j++){
   let x=(j-2.5)*.166;egg(hair,x,.696-.16*x*x,.346-.39*x*x,.12,.137,.102,.49)
  }
 })
 for(let i of [-1,1]){
  const arm=sculpt(template,(egg,part)=>{
   egg(berry,0,-.1,0,.136,.186,.139)
   egg(skin,0,-.322,.02,.093,.184,.1)
   egg(skin,0,-.487,.02,.139,.14,.143)
   egg(skin,i*.104,-.44,.091,.063,.077,.06)
  })
  arm.position.set(.252*i,-.264,0)
 }
 const fleet=[],pop=[],glints=[]
 let serial=0,began=-100,earned=-100
 function milk(t){
  let rider=fleet.find(r=>!r.g.visible)
  if(!rider&&fleet.length<12){
   const g=group(fx),boy=template.clone();g.add(boy)
   let tail=Array.from({length:5},(_,i)=>sprite(g,twinkle,[0xffeb74,0xffffff,0xff85bc][i%3]))
   fleet.push(rider={g,boy,tail})
  }
  if(!rider)rider=fleet.reduce((a,b)=>a.at<b.at?a:b)
  rider.g.visible=true;rider.at=t;rider.sign=serial%2?1:-1;rider.lane=(serial++%3)-1
 }
 const shield=sprite(fx,magic);shield.visible=false;shield.renderOrder=6;shield.material.depthTest=false
 for(let i=0;i<16;i++){let o=sprite(fx,bubble);o.visible=false;pop.push(o)}
 for(let i=0;i<14;i++){let o=sprite(fx,twinkle,i%2?0xffee6d:0x65fbff);o.visible=false;glints.push(o)}
 function update(t,eye){
  if(!eye)return
  root.updateWorldMatrix(true,false)
  root.worldToLocal(eye.getWorldPosition(localCam))
  root.getWorldQuaternion(facing).invert().multiply(eye.getWorldQuaternion(target))
  function follow(o,x,y,z=0){
   o.position.set(x,0,z).applyQuaternion(facing)
   o.position.y+=y
  }
  for(const {g,at,sign,lane,boy,tail} of fleet){
   const v=(t-at)/1.82
   if(v>=1||v<0){g.visible=false;continue}
   const zoom=ease((v-.29)/.69),side=sin(v*PI)*sign
   const x=side*(1.83+.21*lane)*(1-.86*zoom)+.36*lane*zoom
   const y=2.35+sin(v*PI)*1.95+.33*lane+1.46*zoom
   follow(g,x,y,-1.77+3.11*ease(v/.55))
   g.position.lerp(localCam,zoom*.76);g.quaternion.copy(facing)
   const size=(.42+1.24*zoom)*ease(v/.08)*(1-ease((v-.87)/.13))
   boy.scale.setScalar(size);boy.rotation.set(-.17+.22*sin(v*PI*2),-.56*side,-.37*sign*cos(v*PI))
   for(let i=0;i<2;i++){
    let arm=boy.children[i+1]
    arm.rotation.z=(i?1:-1)*(1.85+.43*sin(v*17+i))
    arm.rotation.x=-.38
   }
   tail.forEach((o,i)=>{let q=(i+1)*.14;o.position.set(sign*(zoom-.39)*q*1.4+sin(i+v*8)*.14,-q-.14,-.37-q*.32)
    o.scale.setScalar(size*.32*(1-q));o.material.rotation=v*6+i;o.material.opacity=.86*(1-zoom*.7)})
  }
  pop.forEach((o,i)=>{
   const v=(t-began-i*.095)/(2.04+.19*(i%4))
   o.visible=v>0&&v<1
   if(!o.visible)return
   const x=(i%2?1:-1)*(.46+1.14*ease(v*4)+.41*sin(i*7+v*5)+.44*v)
   follow(o,x,1.48+v*7.25,.82+.69*sin(i*1.5))
   o.scale.setScalar((.57+(i*11%7)*.094)*ease(v*6)*(1-ease((v-.9)*10)))
   o.material.opacity=.98*(1-ease((v-.76)/.24))
  })
  const a=(t-earned)/1.8
  shield.visible=a>=0&&a<1
  if(shield.visible){
   const exit=ease((a-.61)/.39),entrance=ease(a/.16)
   follow(shield,0,2.46+exit*3.9,1.36)
   shield.scale.setScalar(entrance*(2.84+.16*sin(14*a))*(1-.81*exit))
   shield.material.opacity=1-exit
  }
  glints.forEach((o,i)=>{
   o.visible=shield.visible
   if(!o.visible)return
   let angle=i*PI/7+a*1.83,r=.35+1.35*ease(a*3)+a*.55
   follow(o,r*cos(angle),2.61+r*sin(angle)+a*.42,1.52)
   o.scale.setScalar((.19+.14*sin(i+a*21))*sin(PI*a));o.material.rotation=angle
  })
 }
 function clear(){began=earned=-100;serial=0;for(let r of fleet){r.at=-100;r.g.visible=false}for(let o of [...pop,...glints,shield])o.visible=false}
 return {update,clear,milk,book:t=>{began=t},shield:t=>{earned=t}}
}
