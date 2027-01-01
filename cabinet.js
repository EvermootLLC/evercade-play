const games = [
  ['Buzz Killem','Buzz Killem Arcade'],
  ['Bill Killem','Bill Killem Arcade'],
  ['Spellsword','Spellsword'],
  ['1001 Attempts','1001 Attempts'],
  ['Left2Die: Revived','Left2Die']
]
const rack=document.querySelector('#rack'), panel=document.querySelector('#session')
// Each game has its own document. Keep press-and-hold on its play surface
// while leaving native editing available in any text fields.
function protectPlaySurface(doc){
  for(const event of ['selectstart','contextmenu','dragstart']){
    doc.addEventListener(event,e=>{
      if(!e.target.closest?.('input,textarea,[contenteditable=true]'))e.preventDefault()
    },true)
  }
}
protectPlaySurface(document)
let selected=0, frame
function select(i){
  selected=(i+games.length)%games.length
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===selected))
}
const buttons=games.map(([name])=>{
  const b=document.createElement('button')
  b.setAttribute('aria-label',name)

  b.onpointermove=e=>e.pointerType==="mouse"&&select(buttons.indexOf(b))
  b.onfocus=()=>select(buttons.indexOf(b))
  b.onclick=()=>{select(buttons.indexOf(b));launch()}
  rack.append(b)
  return b
})
select(0)
function step(dir){
  select(selected+dir)
  buttons[selected].focus({preventScroll:true})
}
function launch(){
  if(frame)return
  frame=document.createElement('iframe')
  frame.title=games[selected][0]
  const revived=games[selected][1].startsWith('Left2Die')
  const back=document.querySelector('#back')
  back.textContent='◀ EVERCADE'
  frame.allowFullscreen=true
  frame.onload=()=>{
    const doc=frame.contentDocument
    protectPlaySurface(doc)
    const guard=doc.createElement('style')
    guard.textContent='*:not(input,textarea,[contenteditable=true]){-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none;-webkit-tap-highlight-color:transparent}'
    doc.head.append(guard)
    const target=revived?doc.querySelector('main'):doc.body
    const updateLabel=()=>{
      const atTitle=canExit()&&!matchMedia('(pointer:coarse)').matches
      back.textContent=atTitle?'◀ EVERCADE   [ESC]':'◀ EVERCADE'
    }
    if(target)new MutationObserver(updateLabel).observe(target,{attributes:true,attributeFilter:['data-evercade-title','data-screen']})
    updateLabel()
    frame.contentWindow.addEventListener('keydown',keys,true)
    frame.focus()
  }
  frame.src='./'+games[selected][1]+'/index.html'+(revived?'':'?v=loop1')
  panel.hidden=false
  panel.append(frame)
}
function canExit(){
  const doc=frame?.contentDocument
  if(!doc||doc.querySelector('dialog[open]'))return false
  return games[selected][1].startsWith('Left2Die')
    ? doc.querySelector('main')?.dataset.screen==='home'
    : doc.body?.dataset.evercadeTitle==='true'
}
function leave(){
  if(!frame)return
  frame.remove()
  frame=null
  panel.hidden=true
  buttons[selected].focus()
}
function keys(e){
  if(!frame && e.target.closest?.('nav, footer') && (e.key==='Enter'||e.key===' '))return
  if(frame){
    // Active games own Escape for pause, settings and back navigation.
    if(e.key==='Escape'&&!e.repeat&&canExit()){
      e.preventDefault()
      e.stopImmediatePropagation()
      leave()
    }
    return
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const key=({w:'ArrowUp',a:'ArrowLeft',s:'ArrowDown',d:'ArrowRight'})[e.key.toLowerCase()]||e.key
  if(key.startsWith('Arrow')){
    document.querySelector('[data-pad="'+key+'"]')?.dispatchEvent(new Event('padpress'))
    e.preventDefault()
    if(key==='ArrowUp'||key==='ArrowDown'){
      const cols=buttons.filter(b=>b.offsetTop===buttons[0].offsetTop).length
      const rows=Math.ceil(games.length/cols)
      const row=(Math.floor(selected/cols)+(key==='ArrowUp'?-1:1)+rows)%rows
      const next=Math.min(row*cols+selected%cols,games.length-1)
      step(next-selected)
    }else step(key==='ArrowRight'?1:-1)
  }else if(e.key==='Enter'||e.key===' '){
    e.preventDefault()
    if(!e.repeat)launch()
  }
}
window.addEventListener('keydown',keys)
document.querySelector('#back').onclick=()=>{
  if(!frame)return
  if(canExit()||confirm('Return to Evercade? Your current run will end.'))leave()
  else frame.contentWindow.focus()
}

// Render the original game title art into each cartridge's display area.
const sources=['buzz-cover.png','bill-title.png','Spellsword/assets/ui/title.png','attempts-title.png','left-revised.png']
const art=await Promise.all(sources.map(async(src,i)=>{
  const img=new Image()
  img.src=src
  await img.decode()
  const surface=document.createElement('canvas')
  surface.width=442
  surface.height=500
  const c=surface.getContext('2d')
  c.imageSmoothingEnabled=false
  c.fillStyle='#080b21'
  c.fillRect(0,0,442,500)
  if(i===0){
    c.fillStyle='black'
    c.fillRect(0,0,442,500)
    // Frame the portrait and title separately to fit the taller cabinet.
    c.drawImage(img,54,445,735,741,0,222,276,278)
    c.save()
    c.globalCompositeOperation='lighten'
    c.drawImage(img,785,301,img.width-785,395,66,5,310,227)
    c.restore()
  }else if(i===1){
    const logo=new Image()
    logo.src='Bill Killem Arcade/assets/title.png'
    await logo.decode()
    c.drawImage(img,319,303,304,138,0,211,442,201)
    c.drawImage(img,319,440,304,1,0,412,442,88)
    const sky=c.createLinearGradient(0,212,0,247)
    sky.addColorStop(0,'#db965e')
    sky.addColorStop(1,'#db965e00')
    c.fillStyle=sky
    c.fillRect(0,0,442,247)
    c.drawImage(logo,8,36,426,160)
  }else if(i===2){
    c.drawImage(img,193,67,539,588,0,0,442,500)
  }else if(i===3){
    const game=new Image()
    game.src='attempts-game.png'
    await game.decode()
    c.drawImage(img,12,289,366,100,0,0,442,121)
    c.drawImage(img,82,389,220,78,0,121,442,157)
    c.drawImage(game,34,41,1068,536,0,278,442,222)
  }else{
    const mark=new Image()
    mark.src='Left2Die/title.jpg'
    await mark.decode()
    c.drawImage(mark,812,14,603,255,0,0,442,180)
    c.drawImage(img,0,0,1010,731,0,180,442,320)
  }
  buttons[i].append(surface)
  return surface
}))


const stick=document.querySelector('#stick')
document.querySelector('#prev').onclick=()=>step(-1)
document.querySelector('#start').onclick=launch
if(stick){
let drag
stick.onpointerdown=e=>{
 if(drag||e.button!==0)return
 stick.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId}
}
stick.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.hypot(dx,dy)
 const reach=stick.offsetWidth*.26,k=Math.min(1,reach/(d||1))
 stick.style.setProperty('--tilt',-dx*k/reach*24)
 stick.style.setProperty('--dy',dy*k+'px')
 if(d<reach*.32)drag.used=false
 if(!drag.used&&d>Math.max(6,reach*.55)){
   drag.used=true
   if(Math.abs(dx)>Math.abs(dy))step(Math.sign(dx))
   else if((dy>0)===(selected<3))step((selected<3?Math.min(3+selected,4):selected-3)-selected)
 }
}
stick.onlostpointercapture=()=>{drag=null;stick.removeAttribute('style')}
stick.onclick=e=>{if(!e.detail)step(1)}




}else{
 for(const btn of document.querySelectorAll('[data-pad]')){
  btn.onclick=()=>keys({key:btn.dataset.pad,target:document.body,preventDefault(){}})
 }
}
