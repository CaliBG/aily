// During a fresh deep link WebKit can resolve the fragment against the
// pre-layout track. Correct it once after its final size is known. Leave
// manual scrolling, reloads and back/forward history restoration alone.
function prepareNavigation(){
  const hash=location.hash
  const initial=['#desktop','#coding-demo','#features'].includes(hash)
    && performance.getEntriesByType('navigation')[0]?.type==='navigate'
  const intent=new AbortController()
  if(initial){
    for(const type of ['pointerdown','wheel','touchstart','keydown']){
      addEventListener(type,()=>intent.abort(),{passive:true,signal:intent.signal})
    }
  }
  addEventListener('pageshow',async event=>{
    if(initial)await document.fonts?.ready
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(initial&&!event.persisted&&!intent.signal.aborted&&hash===location.hash){
        document.querySelector(hash).scrollIntoView({block:'start',behavior:'instant'})
      }
      intent.abort()
      document.documentElement.classList.add('scroll-ready')
    }))
  },{once:true})
}
prepareNavigation()
const english = document.documentElement.lang === 'en'
const mediaVersion = '?v=flight19-r1'
const filmVersion = mediaVersion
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

  const icon = {mac:'apple',windows:'i-windows',ios:'apple',android:'i-android'}[platform]
  primary.querySelector('use').setAttribute('href','#'+icon)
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
  if(open&&event.detail===0) requestAnimationFrame(()=>{if(mast.classList.contains('open'))links[0].focus({preventScroll:true})})
}
mast.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false)})
document.addEventListener('click',e=>{if(!mast.contains(e.target))toggleMenu(false)})
document.addEventListener('focusin',e=>{if(!mast.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mast.classList.contains('open')){toggleMenu(false);menu.focus({preventScroll:true})}
})
phoneLayout.addEventListener('change',()=>toggleMenu(false))
const sections=links.map(a=>document.getElementById(a.hash.slice(1)))
const handset=q('.hero-object')
function updateHero(){
  if (reduced.matches) {handset.style.removeProperty('--lift');return}
  if (scrollY<innerHeight*1.45) handset.style.setProperty('--lift',Math.round(Math.min(scrollY,innerHeight)*.075)+'px')
}
let scrollFrame
function updateNavigation(){
  scrollFrame=0
  mast.classList.toggle('scrolled',scrollY>16)
  updateHero()
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2
  const idx=bottom?sections.length-1:sections.reduce((n,section,i)=>section.getBoundingClientRect().top<=innerHeight*.34?i:n,-1)
  links.forEach((a,i)=>{
    if(i===idx)a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
function updateOnFrame(){if(!scrollFrame) scrollFrame=requestAnimationFrame(updateNavigation)}
addEventListener('scroll',updateOnFrame,{passive:true})
addEventListener('resize',updateOnFrame)
updateNavigation()

// A single-colour signature, also fully readable without JS.
const markButton=q('.brand-motion'), signature=q('.signature')
function draw(){
  if(reduced.matches||document.hidden)return
  signature.classList.remove('drawing')
  void signature.offsetWidth
  signature.classList.add('drawing')
}
function configureMotion(){
  signature.classList.remove('drawing')
  markButton.disabled=reduced.matches
  if(reduced.matches)markButton.removeAttribute('title')
  else markButton.title=ui('重播标志动画','Replay logo animation')
}
configureMotion()
reduced.addEventListener('change',configureMotion)
markButton.addEventListener('click',draw)
signature.addEventListener('animationend',event=>{if(event.animationName==='sign')signature.classList.remove('drawing')})
if ('IntersectionObserver' in window) {
  const watchLogo = new IntersectionObserver(entries => {
    if (entries.at(-1).isIntersecting) {
      draw()
      watchLogo.disconnect()
    }
  }, {threshold:.38})
  watchLogo.observe(markButton)
}

// Keep the two feature previews in sync without linking the two devices.
const previews=english ? {
  context:['Choose a model in the current chat','Sample Nasdaq-100 conversation'],
  local:['Download or import a model','Model library, sizes and downloads'],
  cloud:['Choose an API or custom endpoint','Cloud provider, protocol, endpoint and model'],
  controls:['Temperature, context and sampling parameters','Local generation settings']
} : {
  context:['在当前对话中选择模型','纳斯达克 100 指数示例对话'],
  local:['本地模型的下载与导入','模型库、文件大小和下载入口'],
  cloud:['选择云端服务或自定义接口','云端服务、接口协议、地址和模型名称'],
  controls:['温度、上下文和采样参数','本地模型与生成参数']
}
const tools=[...document.querySelectorAll('.tools article')]
const showcase=q('.showcase')
function showFeature(name){
  const suffix=name+ui('-zh.webp','-en.webp')+mediaVersion
  const prefix=ui('Mac 界面，','Mac preview, ')
  const [mobile,mac]=previews[name]
  showcase.dataset.show=name
  showcase.closest(".phone-scene").dataset.current=name
  ;[[q('.small-device img'),'assets/launch/',mobile],[q('.imac-app'),'assets/studio/',prefix+mac]].forEach(([img,folder,alt])=>{
    img.alt=alt
    if(img.getAttribute('src')!==folder+suffix){
      img.src=folder+suffix
      if(img.classList.contains('imac-app'))return
      const expected=img.src
      img.decode().then(()=>{
        if(!reduced.matches&&img.src===expected)img.animate?.([{opacity:.42},{opacity:1}],{duration:345,easing:'ease-out'})
      }).catch(()=>{})
    }
  })
  for(const tool of tools){
    const active=tool.dataset.view===name, text=tool.querySelector('div')
    tool.querySelector('button').setAttribute('aria-expanded',String(active))
    text.hidden=!active
    text.classList.toggle('active-description',active)
  }

}
for(const item of tools){
  const control=item.querySelector('button')
  control.onclick=()=>{
    if(control.getAttribute('aria-expanded')==='true'){
      control.setAttribute('aria-expanded','false')
      item.querySelector('div').hidden=true
    }else showFeature(item.dataset.view)
  }
}
showFeature('context')

const pitch=q('.hero')
pitch.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType!=='mouse'||phoneLayout.matches)return
  const b=pitch.getBoundingClientRect()
  handset.style.setProperty('--px',((event.clientX/b.width-.5)*22).toFixed(1)+'px')
  handset.style.setProperty('--py',(((event.clientY-b.top)/b.height-.5)*16).toFixed(1)+'px')
})
function clearTilt(){
  handset.style.removeProperty('--px')
  handset.style.removeProperty('--py')
  updateHero()
}
pitch.addEventListener('pointerleave',clearTilt)
reduced.addEventListener('change',clearTilt)
if('IntersectionObserver' in window){
  const chapter=new IntersectionObserver(items=>{
    for(const item of items)if(item.isIntersecting){
      if(!reduced.matches)item.target.classList.add(item.target.matches('.answers')?'answer-in':'in-view')
      chapter.unobserve(item.target)
    }
  },{threshold:.28})
  document.querySelectorAll('h2.cursor,.answers').forEach(el=>chapter.observe(el))
}

// Native touch scrolling, with equivalent controls for mouse and keyboard.
const gallery=q('#story'),arrows=q('.arrows')
const [back,next]=arrows.querySelectorAll('button')
function measureStory(){
  const more=gallery.scrollWidth-gallery.clientWidth
  arrows.hidden=more<2
  gallery.tabIndex=more<2?-1:0
  back.disabled=gallery.scrollLeft<4
  next.disabled=gallery.scrollLeft>=more-4
}
function flipPage(dir){
  const step=gallery.children[1].offsetLeft-gallery.children[0].offsetLeft
  gallery.scrollTo({left:(Math.round(gallery.scrollLeft/step)+dir)*step,behavior:reduced.matches?'instant':'smooth'})
}
gallery.addEventListener('keydown',event=>{
  if(arrows.hidden||!['ArrowLeft','ArrowRight'].includes(event.key))return
  event.preventDefault()
  flipPage(event.key==='ArrowRight'?1:-1)
})
back.onclick=()=>flipPage(-1)
next.onclick=()=>flipPage(1)
gallery.addEventListener('scroll',measureStory,{passive:true})
addEventListener('resize',measureStory)
measureStory()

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
  new IntersectionObserver(entries=>{
    if(entries.at(-1).intersectionRatio<.08)movie.pause()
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
    updatePlayback()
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
    updatePlayback()
  })
  document.addEventListener('visibilitychange', () => { if (document.hidden) spot.pause() })
}
const languageLink = q('.lang')
const languagePage = languageLink.getAttribute('href')
const updateLanguageLink = () => { languageLink.href = languagePage + location.hash }
window.addEventListener('hashchange', updateLanguageLink)
updateLanguageLink()

// MacBook playback is local, silent and optional. The poster and script work without media.
const coding=q('#coding'),transport=q('.transport'),run=q('.run-code'),range=transport.querySelector('input')
const steps=[...document.querySelectorAll('button[data-seek]')],pointer=q('.pointer')
const stepNote=document.createElement('p')
stepNote.className='step-note'
steps.at(-1).after(stepNote)
const codeLength=11.6
let inSight=false, requested=false, stopped=false, frameID=0, currentStep=-1
let startAt=null
const clamp01=v=>Math.min(1,Math.max(0,v))
function ease(t){const x=clamp01(t);return x*x*(3-2*x)}
function drawTimeline(){
  frameID=0
  const time=startAt??coding.currentTime
  const index=steps.filter(b=>time>=Number(b.dataset.seek)).length-1
  if(currentStep!==index){
    currentStep=index
    stepNote.textContent=steps[index].querySelector('span').textContent
    steps.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
  }
  range.max=codeLength
  range.value=time
  range.style.setProperty('--played',clamp01(time/codeLength)*100+'%')
  transport.querySelector('span').textContent=clock(time)+' / '+clock(codeLength)
  if(!reduced.matches){
    const t=ease((time-1)/.95),v=ease((time-8.25)/1.36)
    pointer.style.left=(48+33.3*t-65.2*v)+'%'
    pointer.style.top=(86+7.9*t-14.75*v-5.25*Math.sin(v*Math.PI))+'%'
    pointer.style.opacity=String(ease((time-.8)/.35)*(1-ease((time-10.14)/.45)))
    const pulse=Math.max(0,1-Math.min(Math.abs(time-2.04),Math.abs(time-9.76))/.13)
    pointer.style.transform='scale('+(1-.27*pulse)+')'
  }else pointer.style.opacity=0
  if(!coding.paused&&!coding.ended) frameID=requestAnimationFrame(drawTimeline)
}
function renderTimeline(){
  if(frameID)cancelAnimationFrame(frameID)
  drawTimeline()
}
function playbackLabel(){
  const playing=!coding.paused
  run.querySelector('i').classList.toggle('pause',playing)
  run.setAttribute('aria-label',playing?ui('暂停演示','Pause demo'):coding.ended?ui('重播演示','Replay demo'):ui('播放演示','Play demo'))
  renderTimeline()
}
function ensureCode(){
  if(!coding.hasAttribute('src')){
    coding.muted=true
    coding.src=coding.dataset.src+mediaVersion
    coding.load()
  }
}
function seekCode(time){
  startAt=time
  ensureCode()
  if(coding.readyState>=1){
    coding.currentTime=time
    startAt=null
  }
  renderTimeline()
}
function playCode(){
  if(requested&&!q('.studio').hasAttribute('data-live')){
    const box=coding.getBoundingClientRect(),safe=mast.getBoundingClientRect().bottom+16
    if(box.top<safe||box.bottom>innerHeight-6){
      const top=window.scrollY+box.top-safe
      window.scrollTo({top,behavior:'instant'})
    }
  }
  ensureCode()
  if(coding.ended)seekCode(0)
  coding.play().catch(e=>{
    if(e.name!=='AbortError'){stopped=true;requested=false;playbackLabel()}
  })
}
function updatePlayback(){
  const possible=inSight&&!coding.closest("[inert]")&&!document.hidden&&!document.querySelector("dialog[open]")&&movie.paused
  if(possible&&!stopped&&!coding.ended&&(requested||(!reduced.matches&&!navigator.connection?.saveData))){
    if(coding.paused)playCode()
  }else if(!possible||stopped||reduced.matches&&!requested)coding.pause()
}
function toggleCode(){
  if(coding.paused){stopped=false;requested=true;playCode()}
  else{stopped=true;requested=false;coding.pause()}
}
run.addEventListener('click',toggleCode)
coding.addEventListener('click',toggleCode)
coding.addEventListener('loadedmetadata',()=>{
  if(startAt!==null){coding.currentTime=startAt;startAt=null}
  renderTimeline()
})
for(const event of ['playing','pause','seeked','ended'])coding.addEventListener(event,playbackLabel)
coding.addEventListener('error',()=>{
  if(!coding.src)return
  transport.hidden=true
  pointer.hidden=true
  q('.sequence').classList.add('unavailable')
  steps.forEach(el=>el.disabled=true)
})
transport.hidden=false
range.addEventListener('input',()=>{
  const position=Number(range.value)
  stopped=true;requested=false
  coding.pause()
  seekCode(position)
})
for (const step of steps)step.addEventListener('click',()=>{
  requested=true;stopped=false
  seekCode(Number(step.dataset.seek))
  playCode()

})
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
    // A deep link may batch the initial offscreen and the final visible state.
    inSight=entries.at(-1).intersectionRatio>=.32
    updatePlayback()
  },{threshold:[0,.32,.9]}).observe(coding)
}
document.addEventListener('visibilitychange',updatePlayback)
reduced.addEventListener('change',()=>{
  if(reduced.matches)requested=false
  updatePlayback()
  renderTimeline()
})
movie.addEventListener('play',updatePlayback)
movie.addEventListener('pause',updatePlayback)
renderTimeline()

const sample=q('#sample'),copy=q('.copy-code'),scriptText=sample.querySelector('code')
// Open the original samples without moving past the rest of the device sequence.
const snippet=q('.snippet-dialog'),macDialog=q('.product-dialog')
const sampleLink=q('.view-source')
const displayPreview=macDialog.querySelector('img')
const displayTitle=q('#mac-display-title')
function showLayer(dialog){
  if(!dialog.open)dialog.showModal()
  dialog.querySelector('button.dismiss').focus({preventScroll:true})
  updatePlayback()
}
for(const dialog of [snippet,macDialog]){
  dialog.querySelector('button.dismiss').onclick=()=>dialog.close()
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()
  })
  dialog.addEventListener('close',()=>{
    if(dialog===snippet&&location.hash==='#sample'){
      history.replaceState(history.state,'','#coding-demo')
      updateLanguageLink()
    }
    updatePlayback()
  })
}
for(const item of tools){
  item.querySelector('.mac-preview').onclick=()=>{
    displayPreview.loading='eager'
    const name=item.dataset.view
    showFeature(name)
    displayTitle.textContent=ui('Mac 版 AILY · ','AILY for Mac · ')+item.querySelector('h3').textContent.trim()
    showLayer(macDialog)
  }
}
function openSample(){
  sample.open=true
  showLayer(snippet)
}
if(typeof snippet.showModal==='function'){
  snippet.append(sample)
  q('.sample-wrap').remove()
  sampleLink.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
    event.preventDefault()
    openSample()
  })
  const deepLink=()=>{
    if(location.hash==='#sample'&&!snippet.open){
      q('#coding-demo').scrollIntoView({behavior:'instant'})
      openSample()
    }
  }
  window.addEventListener('load',deepLink,{once:true})
  window.addEventListener('hashchange',deepLink)
}

if(navigator.clipboard?.writeText){
  copy.hidden=false
  const notice=sample.querySelector('[role=status]')
  let timeout
  copy.onclick=async()=>{
    clearTimeout(timeout)
    try{
      await navigator.clipboard.writeText(scriptText.textContent)
      notice.textContent=ui('已复制 Python 代码','Python code copied')
    }catch{
      const selected=document.createRange(),sel=getSelection()
      selected.selectNodeContents(scriptText)
      sel.removeAllRanges()
      sel.addRange(selected)
      notice.textContent=ui('已选中代码，请手动复制。','Code selected. Use Copy to save it.')
    }
    timeout=setTimeout(()=>notice.textContent='',3400)
  }
}
