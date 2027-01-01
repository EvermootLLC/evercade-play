import * as T from './Buzz Killem Arcade/vendor/three.module.min.js'
const canvas=document.querySelector('#machine')
const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.1,150)
const shell=new T.Group();scene.add(shell)
const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true})
const materials=new Map()
function mat(color){
 if(!materials.has(color))materials.set(color,new T.MeshToonMaterial({color}))
 return materials.get(color)
}
const dark=mat(0x211450),black=mat(0x090628),graphite=mat(0x443687),ivory=mat(0x8552f6),steel=mat(0xcbd0db,.27,.61),red=mat(0xd61206,.24,.13),amber=mat(0xffc535,.24),trim=mat(0x36f7ed,.34,.62)
function flat(color){
 if(!materials.has(-color))materials.set(-color,new T.MeshBasicMaterial({color}))
 return materials.get(-color)
}
const light=(x,y,z,color,power)=>{const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
light(-5,8,7,0xfff3df,1.65);light(6,1,3,0xc3d9ff,.76)
scene.add(new T.HemisphereLight(0xfffaff,0xb7b0ca,.64))
function add(parent,geo,m,x,y,z){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o
}
function panel(parent,w,h,r,x,y,z,m,b=.04,depth=.09){
 const s=new T.Shape(),a=w/2-b,d=h/2-b,k=Math.max(.001,r-b)
 s.moveTo(-a+k,-d);s.lineTo(a-k,-d);s.quadraticCurveTo(a,-d,a,-d+k);s.lineTo(a,d-k);s.quadraticCurveTo(a,d,a-k,d);s.lineTo(-a+k,d);s.quadraticCurveTo(-a,d,-a,d-k);s.lineTo(-a,-d+k);s.quadraticCurveTo(-a,-d,-a+k,-d)
 return add(parent,new T.ExtrudeGeometry(s,{depth,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:10}),m,x,y,z-depth-b)
}
function disc(parent,x,y,z,r,h,m){
 const o=add(parent,new T.CylinderGeometry(r,r,h,64),m,x,y,z);o.rotation.x=Math.PI/2;return o
}
function ring(parent,x,y,z,r,t,m){return add(parent,new T.TorusGeometry(r,t,12,64),m,x,y,z)}
function bolt(parent,x,y,z){
 disc(parent,x,y,z,.072,.016,dark);disc(parent,x,y,z+.012,.054,.018,trim)
 panel(parent,.075,.014,.006,x,y,z+.024,black,.002,.005).rotation.z=.74*x
}

// Closed, stepped inner wall of the cabinet. The loops run from the moulded
// outer face to the recessed screen. Each step has its own bevel and depth.
function surround(cy,profile){
 const corners=10,positions=[],colors=[],indices=[]
 let previous
 for(const [w,h,r,z,shade] of profile){
  const loop=[]
  for(let q=0;q<4;q++)for(let j=0;j<=corners;j++){
   const a=(q+j/corners)*Math.PI/2
   loop.push([(q===0||q===3?1:-1)*(w/2-r)+r*Math.cos(a),
    cy+(q<2?1:-1)*(h/2-r)+r*Math.sin(a),z])
  }
  if(previous){
   const color=new T.Color(shade)
   loop.forEach((p,i)=>{
    const next=(i+1)%loop.length,n=positions.length/3
    positions.push(...previous[i],...previous[next],...loop[next],...p)
    for(let k=0;k<4;k++)colors.push(color.r,color.g,color.b)
    indices.push(n,n+1,n+2,n,n+2,n+3)
   })
  }
  previous=loop
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 add(shell,g,bevel,0,0,0)
}
const bevel=new T.MeshLambertMaterial({vertexColors:true})
const crt=document.createElement('canvas')
const screenMap=new T.CanvasTexture(crt);screenMap.colorSpace=T.SRGBColorSpace
const glass=new T.MeshBasicMaterial({map:screenMap})
function backdrop(w,h){
 screenMap.dispose()
 const c=crt.getContext('2d')
 crt.width=Math.min(2048,Math.ceil(w*96));crt.height=Math.min(2048,Math.ceil(h*96))
 const W=crt.width,H=crt.height
 const g=c.createLinearGradient(0,0,0,H)
 for(const [p,col] of [[0,'#0d0d31'],[.35,'#24104e'],[.67,'#6a216e'],[.725,'#c24288'],[.73,'#341670'],[1,'#0b0c32']])g.addColorStop(p,col)
 c.fillStyle=g;c.fillRect(0,0,W,H)
 let seed=927
 const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
 for(let i=0;i<W*H/4900;i++){
  const x=~~(rnd()*W),y=~~(rnd()*H*.62),r=rnd()>.93?3:1
  c.fillStyle=r>1?'#a6faff':'#e4c6ff9c';c.fillRect(x-r,y,2*r,2);c.fillRect(x,y-r,2,2*r)
 }
 const floor=H*.73
 for(let layer=0;layer<2;layer++){
  for(let x=0;x<W;){
   const width=12+~~(rnd()*39),height=(.035+rnd()*.15)*(1.16-layer*.4)*H
   c.fillStyle=layer?'#15143f':'#462472';c.fillRect(x,floor-height,width,height+1)
   for(let y=floor-height+7;y<floor;y+=9)for(let k=x+5;k<x+width-4;k+=8)if(rnd()<.21){
    c.fillStyle=rnd()<.6?'#916af398':'#e48accac';c.fillRect(k,y,4,3)
   }
   x+=width+~~(rnd()*4)
  }
 }
 c.strokeStyle='#9160fe73';c.lineWidth=1.6;c.beginPath()
 for(let j=-30;j<=30;j++){c.moveTo(W/2+j*W/40,floor);c.lineTo(W/2+j*W/14,H)}
 for(let i=0;i<9;i++){const y=floor+(.27*H)*(i/9)**2;c.moveTo(0,y);c.lineTo(W,y)}
 c.stroke();c.fillStyle='#fe62d2';c.fillRect(0,floor,W,2)
 const shade=c.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.59)
 shade.addColorStop(0,'#090829ad');shade.addColorStop(.72,'#0d092c44');shade.addColorStop(1,'#04061caa')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
 for(let y=0;y<H;y+=4){c.fillStyle='#02001822';c.fillRect(0,y,W,1)}
 screenMap.needsUpdate=true
}
const deck=new T.Group(),padMount=new T.Group(),buttonMount=new T.Group(),speaker=new T.Group()
scene.add(deck);deck.add(padMount,buttonMount,speaker)
deck.rotation.x=-.88
for(let i=-5;i<=5;i++){
 const x=-.57+i*.174,h=1.15-.018*i*i
 panel(speaker,.112,h,.056,x,0,.073,trim,.012,.01)
 panel(speaker,.10,h,.05,x,.018,.085,black,.014,.01)
}
function shadow(parent,x,y,w,h){
 const s=document.createElement('canvas');s.width=s.height=128
 const ctx=s.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#000e');g.addColorStop(.6,'#0009');g.addColorStop(1,'#0000')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return add(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(s),transparent:true,depthWrite:false}),x,y,.069)
}
const pad=new T.Group();padMount.add(pad);pad.position.set(-3.4,-.11,.18)
shadow(padMount,-3.4,-.12,2.92,2.9)
disc(padMount,-3.4,-.11,.092,1.26,.04,black)
ring(padMount,-3.4,-.11,.112,1.24,.027,flat(0x7661cc))
const cross=new T.Shape()
const pts=[[-.35,1.07],[.35,1.07],[.35,.35],[1.07,.35],[1.07,-.35],[.35,-.35],[.35,-1.07],[-.35,-1.07],[-.35,-.35],[-1.07,-.35],[-1.07,.35],[-.35,.35]]
pts.forEach(([x,y],i)=>i?cross.lineTo(x,y):cross.moveTo(x,y));cross.closePath()
add(pad,new T.ExtrudeGeometry(cross,{depth:.15,bevelThickness:.055,bevelSize:.05,bevelSegments:1}),[mat(0xb1abff),dark],0,0,0)
disc(pad,0,0,.21,.22,.02,graphite)
const arrows=[]
for(const [dir,x,y] of [['Up',0,1],['Down',0,-1],['Left',-1,0],['Right',1,0]]){
 const icon=add(pad,new T.CircleGeometry(.205,3),flat(0x190f40),x*.78,y*.78,.218)
 icon.rotation.z=Math.atan2(y,x)
 const arrow={icon,x,y,end:0};arrows.push(arrow)
 const btn=document.querySelector('[data-pad=Arrow'+dir+']')
 const flash=()=>{arrow.end=performance.now()+145;paint();setTimeout(paint,155)}
 btn.addEventListener('padpress',flash)
 btn.addEventListener('pointerdown',flash)
}
const caps=[]
for(const [x,y,m,id,label] of [[1.8,-.16,amber,'prev','B'],[3.66,.16,red,'start','A']]){
 shadow(buttonMount,x+.07,y-.12,1.98,1.89)
 disc(buttonMount,x,y,.14,.805,.13,black)
 ring(buttonMount,x,y,.2,.694,.088,graphite);ring(buttonMount,x,y,.21,.779,.017,trim)
 const cap=new T.Group();buttonMount.add(cap);cap.position.set(x,y,.2)
 disc(cap,0,0,.074,.604,.23,m);ring(cap,0,0,.196,.516,.09,m)
 disc(cap,0,0,.263,.522,.047,flat(id==="start"?0xff3981:0xffce42))
 const stamp=document.createElement('canvas');stamp.width=stamp.height=256
 const ink=stamp.getContext('2d');ink.font='900 172px Arial';ink.fillStyle='#330300cc';ink.textAlign='center';ink.fillText(label,128,190)
 add(cap,new T.PlaneGeometry(.87,.87),new T.MeshBasicMaterial({map:new T.CanvasTexture(stamp),transparent:true}),0,0,.29)
 caps.push({cap,btn:document.getElementById(id),until:0})
}

const deckShell=new T.Group();deck.add(deckShell)
const header=document.querySelector('header'),rack=document.querySelector('section')
let W,H,D,U,screenW,screenH,cy
function layout(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 U=Math.min(w/11.5,h/11.2);W=w/U;H=h/U
 D=Math.max(23,W*1.08,H*1.15)
 camera.position.set(0,0,D);camera.aspect=w/h
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(H/(2*D)))
 camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(w,h,false)
 for(const group of [shell,deckShell]){
  group.traverse(o=>o.geometry?.dispose());group.clear()
 }
 const top=H/2,headH=Math.min(2.36,H*.146),deckH=Math.min(3.32,H*.205)
 const headerY=top-headH/2,deckBack=-top+deckH
 const rail=Math.min(W*.096,1.6),lip=.37
 screenW=W-rail*2;screenH=H-headH-deckH-lip*2;cy=(deckH-headH)/2
 header.style.height=headH*U+'px'
 // The deck's rear edge and the marquee register against the same
 // perspective plane as the glass, independent of the viewport ratio.
 const fit=z=>1-z/D
 const topZ=1.28
 panel(shell,W+3,H+3,.12,0,0,-1.35,mat(0x6634bf),.09,.5)
 surround(cy,[
  [W+2,screenH+2,.64,.99],
  [screenW+1.45,screenH+1.15,.58,.99,0x6934c8],
  [screenW+1.21,screenH+1.04,.54,1.04,0xb68dff],
  [screenW+1.05,screenH+.93,.51,1.04,0x8449ee],
  [screenW+.83,screenH+.74,.47,.91,0x402087],
  [screenW+.64,screenH+.64,.44,.91,0x5632a8],
  [screenW+.35,screenH+.36,.39,.45,0x291858],
  [screenW+.27,screenH+.27,.36,.44,0x08cbec],
  [screenW+.19,screenH+.19,.34,.38,0x152563],
  [screenW-.04,screenH-.04,.32,.01,0x110b30]
 ])
 backdrop(screenW,screenH)
 screenMap.repeat.set(1/screenW,1/screenH);screenMap.offset.set(.5,.5)
 panel(shell,screenW,screenH,.32,0,cy,0,glass,.012)
 Object.assign(rack.style,{inset:'auto',left:rail*U+'px',top:(headH+lip)*U+'px',width:screenW*U+'px',height:screenH*U+'px'})
 panel(shell,W+1,headH*fit(topZ)+.18,.16,0,headerY*fit(topZ)+.055,topZ,ivory,.095,.37)
 panel(shell,(W-.72)*fit(1.32),(headH-.28)*fit(1.32),.18,0,headerY*fit(1.32),1.32,flat(0xfb51ba),.033)
 panel(shell,(W-.85)*fit(1.36),(headH-.4)*fit(1.36),.15,0,headerY*fit(1.36),1.36,mat(0x180d45),.027)
 for(const sign of [-1,1]){
   for(const end of [-1,1])bolt(shell,sign*(W/2-.64)*fit(1.38),(headerY+end*(headH/2-.41))*fit(1.38),1.38)
 }
 const side=(W/2-.2)*fit(1.1)
 for(const sign of [-1,1]){
  panel(shell,.51,screenH+1.1,.16,side*sign,cy,1.1,ivory,.088,.18)
  panel(shell,.087,screenH-.38,.043,side*sign,cy,1.136,flat(0xff53bc),.018)
  for(const end of [-1,1])bolt(shell,sign*side,cy+end*(screenH/2+.01),1.12)
 }
 const size=(deckH-.16)*fit(.99)/(2.56*(Math.cos(.88)+(top-.16)*Math.sin(.88)/D))
 const zBack=.99,deckZ=zBack+Math.sin(.88)*1.28*size
 deck.position.set(0,deckBack*fit(zBack)-Math.cos(.88)*1.28*size,deckZ)
 const edge=W*fit(zBack)
 panel(deckShell,edge+1.8,2.65*size,.13,0,0,0,ivory,.09,.25)
 panel(deckShell,edge-.37,2.32*size,.2,0,0,.037,dark,.035)
 panel(deckShell,edge-.55,2.18*size,.18,0,0,.065,mat(0x392677),.028)
 const bottomZ=deckZ+1.35*size*Math.sin(.88)
 panel(shell,W+1,.74,.09,0,-top*fit(bottomZ-.23),bottomZ-.23,ivory,.07,.26)
 panel(shell,W+1,.06,.02,0,(-top+.1)*fit(bottomZ-.16),bottomZ-.16,flat(0x29e6ef),.012)
 const control=Math.min(size*.79,W/13.4)
 for(const g of [padMount,buttonMount,speaker])g.scale.setScalar(control)
 padMount.position.set(-edge*.268+control*3.4,-.028,.025)
 buttonMount.position.set(edge*.235-control*2.73,-.07,.025)
 speaker.position.set(.57*control,0,0)
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const bar=panel(deckShell,.093*size,1.54*size,.025,side*(edge*.422-j*.135*control),0,.079,flat([0x24edff,0xb477ff,0xff3a95][j]),.004,.006)
   bar.rotation.z=-side*.22
  }
  for(const y of [-.81,.81])bolt(deckShell,side*(edge*.477-.04),y*size,.082)
 }
 // Project the buttons from their actual meshes. The hit areas follow the
 // deck even when its angle to the camera changes on portrait screens.
 scene.updateMatrixWorld(true);camera.updateMatrixWorld()
 function position(btn,node,scale){
  const p=node.getWorldPosition(new T.Vector3()).project(camera)
  Object.assign(btn.style,{left:(p.x+1)*50+'%',top:(1-p.y)*50+'%',width:scale*U+'px',height:scale*U*.86+'px'})
 }
 for(const a of arrows)position(document.querySelector('[data-pad=Arrow'+(a.x?a.x>0?'Right':'Left':a.y>0?'Up':'Down')+']'),a.icon,.91*control)
 for(const key of caps)position(key.btn,key.cap,1.74*control)
 paint()
}
// Off-axis projection keeps the screen plane fixed as the housing shifts.
let raf=0,aimX=0,aimY=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
window.addEventListener('pointermove',e=>{
 if(reduced.matches||e.pointerType!=='mouse'||!document.querySelector('#session').hidden)return
 aimX=(e.clientX/innerWidth-.5)*1.42
 aimY=(.5-e.clientY/innerHeight)*.7
 paint()
})
document.addEventListener('pointerleave',()=>{aimX=aimY=0;paint()})
function draw(){
 raf=0
 const active=arrows.find(a=>a.end>performance.now())
 for(const a of arrows)a.icon.material.color.set(a===active?0xffffff:0x190f40)
 const rx=active?-.14*active.y:0,ry=active?.14*active.x:0
 const ease=(a,b)=>Math.abs(b-a)<.002?b:a+(b-a)*.46
 pad.rotation.x=ease(pad.rotation.x,rx);pad.rotation.y=ease(pad.rotation.y,ry)
 if(pad.rotation.x!==rx||pad.rotation.y!==ry)paint()
 for(const key of caps){
 const pressed=key.until>performance.now()||key.btn.matches(':active')
 const target=pressed?.055:.2;key.cap.position.z=ease(key.cap.position.z,target);if(key.cap.position.z!==target)paint()
 }
 camera.position.x=ease(camera.position.x,aimX)
 camera.position.y=ease(camera.position.y,aimY)
 const p=camera.projectionMatrix.elements
 p[8]=-camera.position.x*p[0]/D;p[9]=-camera.position.y*p[5]/D
 if(aimX!==camera.position.x||aimY!==camera.position.y)paint()
 renderer.render(scene,camera)
}
function paint(){if(!raf)raf=requestAnimationFrame(draw)}
for(const key of caps){
 key.btn.addEventListener('pointerdown',()=>{key.until=performance.now()+135;paint();setTimeout(paint,145)})
}
window.addEventListener('pointerup',paint)
window.addEventListener('pointercancel',paint)

new ResizeObserver(layout).observe(canvas)
layout()
