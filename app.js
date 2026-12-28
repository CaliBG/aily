const english = document.documentElement.lang === 'en'
const mediaVersion = english ? '?v=boarding36' : '?v=cabin16'
const filmVersion = english ? '?v=trip24' : '?v=cabin16'
const ui = (zh,en) => english ? en : zh
const q = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// Every download remains reachable when platform hints are absent or JavaScript is disabled.
const ua = navigator.userAgent
const os = navigator.userAgentData?.platform || navigator.platform || ''
const platform = /android|harmony/i.test(ua) ? 'android'
  : /iPhone|iPod|iPad/i.test(ua) || (/Mac/i.test(os) && navigator.maxTouchPoints > 1) ? 'ios'
  : /^Win/i.test(os) ? 'windows'
  : /^Mac/i.test(os) ? 'mac' : null
if (platform) {
  const entry = document.getElementById(platform)
  const primary = q('[data-primary]')
  entry.classList.add('current')
  if (platform === 'ios' || platform === 'android') {
    const other = document.getElementById(platform === 'ios' ? 'android' : 'ios')
    entry.parentNode.prepend(entry, other)
  }
  primary.setAttribute('href', '#' + platform)
  const product=entry.querySelector('h3').textContent
  primary.querySelector('span').textContent = ui('下载 '+product+' 版','Get for '+product)
  if (platform === 'mac') entry.parentNode.prepend(entry)
  if (platform === 'windows') q('.desktop-preview img').src = ui('assets/launch/windows-zh.webp','assets/launch/windows-en.webp') + mediaVersion
} else {
  const secondary=q('[data-secondary]')
  secondary.setAttribute('href','#features')
  secondary.querySelector('span').textContent=ui('了解功能','See features')
}
function revealCompatibility() {
  if (location.hash !== '#harmony') return
  q('#android details').open = true
  q('#harmony').scrollIntoView({block:'center'})
}
revealCompatibility()
window.addEventListener('hashchange', revealCompatibility)

const mast=q('.masthead'), menu=q('.menu'), links=[...document.querySelectorAll('#navigation a[href^="#"]')]
const phoneLayout=matchMedia('(max-width:820px)')
function toggleMenu(open) {
  mast.classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
  menu.setAttribute('aria-label',open?ui('关闭导航','Close menu'):ui('打开导航','Open menu'))
}
menu.onclick=event=>{
  const open=!mast.classList.contains('open')
  toggleMenu(open)
  if(open&&event.detail===0)links[0].focus()
}
mast.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false)})
document.addEventListener('click',e=>{if(!mast.contains(e.target))toggleMenu(false)})
document.addEventListener('focusin',e=>{if(!mast.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mast.classList.contains('open')){toggleMenu(false);menu.focus()}
})
phoneLayout.addEventListener('change',()=>toggleMenu(false))
const sections=links.map(a=>document.getElementById(a.hash.slice(1)))
let scrollFrame
function updateNavigation(){
  scrollFrame=0
  mast.classList.toggle('scrolled',scrollY>16)
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2
  const idx=bottom||q('#download').getBoundingClientRect().top<=innerHeight*.34?-1:sections.reduce((n,section,i)=>section.getBoundingClientRect().top<=innerHeight*.34?i:n,-1)
  links.forEach((a,i)=>{
    if(i===idx)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
function updateOnFrame(){if(!scrollFrame) scrollFrame=requestAnimationFrame(updateNavigation)}
addEventListener('scroll',updateOnFrame,{passive:true})
addEventListener('resize',updateOnFrame)
updateNavigation()

// Projected from the same curve as the glass. Keep all text and downloads usable during the drawing.
const sculpture=q('.sculpture'), object=q('.object'), crystal=q('.object img')
function draw(){
  if(reduced.matches||document.hidden)return
  object.classList.remove('drawing')
  void object.offsetWidth
  object.classList.add('drawing')
}
function configureMotion(){
  object.classList.remove('drawing')
  sculpture.disabled=reduced.matches
  if(reduced.matches)sculpture.removeAttribute('title')
  else sculpture.title=ui('重播标志动画','Replay logo animation')
}
configureMotion()
reduced.addEventListener('change',configureMotion)
sculpture.addEventListener('click',draw)
object.addEventListener('animationend',e=>{if(e.animationName==='form')object.classList.remove('drawing')})
if ('IntersectionObserver' in window) {
  const watchLogo = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && crystal.complete) {
      draw()
      watchLogo.disconnect()
    }
  }, {threshold:.38})
  watchLogo.observe(sculpture)
}
sculpture.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return
  const box=sculpture.getBoundingClientRect()
  object.style.setProperty('--dx',((e.clientX-box.left)/box.width-.5)*28+'px')
  object.style.setProperty('--dy',((e.clientY-box.top)/box.height-.5)*22+'px')
})
sculpture.addEventListener('pointerleave',()=>{object.style.removeProperty('--dx');object.style.removeProperty('--dy')})

const previews=english?{
  context:['Choosing a model in one iPhone conversation','Desktop and iPhone · Sample chat'],
  local:['Downloading or importing a model','iPhone · Local model library'],
  cloud:['Cloud provider menu with a custom compatible endpoint','iPhone · Cloud APIs'],
  controls:['Temperature, context and sampling parameters','iPhone · Local model settings']
}:{
  context:['在同一段对话里选择模型','桌面端与 iPhone · 示例对话'],
  local:['本地模型管理中的下载与导入选项','iPhone · 本地模型库'],
  cloud:['云端服务商菜单和自定义兼容接口选项','iPhone · 云端 API'],
  controls:['温度、上下文与采样参数','iPhone · 本地模型设置']
}
const tools=[...document.querySelectorAll('.tools article')]
const showcase=q('.showcase'), featureImage=q('.small-device img')
function showFeature(name,focusPreview=false){
  const [alt,label]=previews[name]
  const src='launch/'+name+ui('-zh.webp','-en.webp') + mediaVersion
  showcase.dataset.show=name
  featureImage.alt=alt
  if(featureImage.getAttribute('src')!=='assets/'+src)featureImage.src='assets/'+src
  q('.preview-label').textContent=label
  for(const tool of tools){
    const active=tool.dataset.view===name, text=tool.querySelector('div')
    tool.querySelector('button').setAttribute('aria-expanded',String(active))
    text.hidden=!active
    text.classList.toggle('active-description',active)
  }
  if(focusPreview&&phoneLayout.matches&&showcase.getBoundingClientRect().bottom<innerHeight*.23){
    showcase.scrollIntoView({block:'start'})
  }
}
tools.forEach(t=>{
  const button=t.querySelector('button')
  button.onclick=()=>{
    if(button.getAttribute('aria-expanded')==='true'){
      button.setAttribute('aria-expanded','false')
      t.querySelector('div').hidden=true
    }else showFeature(t.dataset.view,true)
  }
})
showFeature('context')

// Both clips are first-party recordings. Only play when the visitor asks.
const movie=q('#movie'), button=q('#watch'), note=q('#note')
const demos=[...document.querySelectorAll('.demo-select button')]
const clips=english?[
  {file:'demo.mp4',poster:'reply.png',title:'One line about<br>the sea.',
   description:'Start with a sentence in English. Ask AILY to turn it into a short passage in Chinese, in the same chat.',
   note:'iOS simulator · Scripted example in Chinese',label:'A writing example on iPhone'},
  {file:'local.mp4',poster:'local.png',title:'On your phone.<br>On its own.',
   description:'Ask the local model to try again. See the generation speed, token count and memory use above the input field.',
   note:'Android simulator · Local inference with SmolVLM 256M',label:'Regenerating an answer locally on Android'}
]:[
  {file:'demo.mp4',poster:'reply.png',title:'从一句英文，<br>写到一片海。',
   description:'让 AILY 先写一句关于海的英文，再沿用这句话，展开成一段中文散文。',
   note:'iOS 模拟器录屏 · 预设回复演示',label:'AILY 对话逐字渐显演示'},
  {file:'local.mp4',poster:'local.png',title:'让手机，<br>自己来回答。',
   description:'让本地模型重新回答同一个问题。输入框上方的统计面板，会显示生成速度、词元数量和内存占用。',
   note:'安卓模拟器录屏 · SmolVLM 256M 本地推理',label:'安卓本地模型重新生成回复'}
]
function setPlay(playing){
  q('#watch span').textContent=english?
    (playing?'Pause':movie.ended?'Replay':movie.currentTime?'Resume':'Play demo'):
    playing?'暂停播放':movie.ended?'重新播放':movie.currentTime?'继续播放':'播放对话'
  q('#watch i').classList.toggle('pause',playing)
}
function clock(seconds){return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')}
function updateTime(){
  q('.time').textContent=Number.isFinite(movie.duration)?clock(movie.currentTime)+' / '+clock(movie.duration):''
}
movie.addEventListener('loadedmetadata',updateTime)
movie.addEventListener('timeupdate',updateTime)
movie.addEventListener('pause',()=>setPlay(false))
movie.addEventListener('ended',()=>setPlay(false))
movie.addEventListener('playing',()=>setPlay(true))
button.onclick=async()=>{
  if(!movie.paused){movie.pause();return}
  try{
    if(movie.ended)movie.currentTime=0
    const started=movie.play()
    if(phoneLayout.matches)movie.scrollIntoView({block:'center'})
    await started
  }catch(error){
    if(error.name==='AbortError')return
    const fallback=document.createElement('a')
    fallback.href=movie.getAttribute('src')
    fallback.textContent=ui('打开 MP4 录屏','Open MP4 recording')
    note.replaceChildren(fallback)
  }
}
movie.onclick=()=>button.click()
demos.forEach((control,i)=>control.onclick=()=>{
  if(control.getAttribute('aria-pressed')==='true')return
  const clip=clips[i]
  demos.forEach(b=>b.setAttribute('aria-pressed',String(control===b)))
  movie.pause()
  movie.parentNode.classList.toggle('droid',!!i)
  q('#demo-title').innerHTML=clip.title
  q('.description').textContent=clip.description
  note.textContent=clip.note
  movie.poster='assets/'+clip.poster
  movie.src='assets/'+clip.file
  movie.setAttribute('aria-label',clip.label)
  movie.load()
  setPlay(false)
  updateTime()
})
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio<.08)movie.pause()
  },{rootMargin:'-64px 0px 0px',threshold:[0,.08]}).observe(movie)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)movie.pause()})
document.documentElement.classList.add('js')


// The clip is user-initiated. Its mp4 is never fetched on initial page load.
const reel = q('.trailer-dialog')
const teaser = q('.trailer')
const spot = reel.querySelector('video')
const alternative = reel.querySelector('.player-fallback')
if (typeof reel.showModal === 'function') {
  const showAlternative = () => { if (reel.open) alternative.hidden = false }
  teaser.addEventListener('click', event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return
    event.preventDefault()
    movie.pause()
    const cut = matchMedia('(max-aspect-ratio:4/5)').matches ? 'v' : 'h'
    const film = 'assets/launch/film-' + (english ? 'en' : 'zh') + cut
    reel.classList.toggle('portrait', cut === 'v')
    spot.poster = film + '.jpg' + filmVersion
    spot.src = film + '.mp4' + filmVersion
    alternative.href = spot.src
    alternative.hidden = true
    reel.showModal()
    spot.play().catch(error => { if (error.name !== 'AbortError') showAlternative() })
  })
  spot.addEventListener('error', showAlternative)
  reel.querySelector('button').onclick = () => reel.close()
  reel.addEventListener('click', e => {
    if (e.target !== reel) return
    const rect = reel.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) reel.close()
  })
  reel.addEventListener('close', () => {
    spot.pause()
    spot.removeAttribute('src')
    spot.load()
    teaser.focus({preventScroll: true})
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) spot.pause() })
}
const languageLink = q('.lang')
const languagePage = languageLink.getAttribute('href')
const updateLanguageLink = () => { languageLink.href = languagePage + location.hash }
window.addEventListener('hashchange', updateLanguageLink)
updateLanguageLink()

// A small pre-rendered glyph atlas keeps the wave inexpensive on mobile.
function signal(canvas) {
  const context = canvas.getContext('2d')
  const atlas = document.createElement('canvas')
  const brush = atlas.getContext('2d')
  if (!context || !brush) return
  const glyphs = ['·','+','=','x','0','1','8','S']
  const colors = ['#3654ff','#458bff','#cfebff','#538bff','#469ee6','#d4eaff']
  let w=0, h=0, step=0, cell=0, running=0, previous=0, time=0, visible=true
  function paint(){
    const band = Math.min(h*.251,148)
    context.clearRect(0,0,w,h)
    const columns = Math.ceil(w/step)
    for (let c=0; c<columns; c++) {
      const x = c / columns
      const wave = .35*Math.sin(x*8-time*.24) + .21*Math.sin(x*15+time*.21)
      const center = h*.465 + band*wave
      for(let r=Math.max(0,Math.floor((center-band)/step)); r<(center+band)/step; r++){
        const seed = Math.imul(c+1,73856093) ^ Math.imul(r+1,19349663)
        if ((seed >>> 0)%997 > 821) continue
        const y=(r*step-center)/band
        const intensity = Math.pow(Math.max(0,1-Math.abs(y)),1.27)
        const light = .5+.5*Math.sin(x*19+y*5-time*.68)
        const index = Math.round(intensity*(.58+.42*light)*(glyphs.length-1))
        const tint = Math.floor((x*.58+light*.42)*colors.length)
        context.globalAlpha = intensity * .77
        context.drawImage(atlas,index*cell,tint*cell,cell,cell,c*step,r*step,step,step)
      }
    }
    context.globalAlpha=1
  }
  function resize() {
    const ratio=Math.min(window.devicePixelRatio||1,2)
    w=canvas.clientWidth
    h=canvas.clientHeight
    step=w<820?16:18
    cell=Math.ceil(step*ratio)
    canvas.width=Math.round(w*ratio)
    canvas.height=Math.round(h*ratio)
    context.setTransform(ratio,0,0,ratio,0,0)
    atlas.width=glyphs.length*cell
    atlas.height=colors.length*cell
    brush.font='500 '+Math.round(cell*.78)+'px ui-monospace, monospace'
    brush.textAlign='center'
    brush.textBaseline='middle'
    colors.forEach((color,r)=>{
      brush.fillStyle=color
      glyphs.forEach((glyph,c)=>brush.fillText(glyph,(c+.5)*cell,(r+.54)*cell))
    })
    paint()
  }
  function tick(now) {
    if (!previous || now-previous>=1000/24) {
      time+=previous?Math.min(100,now-previous)/1000:0
      previous=now
      paint()
    }
    running=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(running)
    previous=0
    if (visible&&!document.hidden&&!reduced.matches&&!reel.open) running=requestAnimationFrame(tick)
  }
  resize()
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas)
  else window.addEventListener('resize',resize)
  if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  new MutationObserver(sync).observe(reel,{attributes:true,attributeFilter:['open']})
  sync()
}
signal(q('.signal'))
