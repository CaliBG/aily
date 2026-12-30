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
const mediaVersion = '?v=display-5'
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
const handset=q('.cover-devices')
function updateHero(){
  if (reduced.matches) {handset.style.removeProperty('--lift');return}
  if (scrollY<innerHeight*1.45) handset.style.setProperty('--lift',Math.round(Math.min(scrollY,innerHeight)*.026)+'px')
}
let scrollFrame
function updateNavigation(){
  scrollFrame=0
  mast.classList.toggle('scrolled',scrollY>16)
  updateHero()
  const bottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2
  const idx=bottom?sections.length-1:sections.reduce((n,section,i)=>section.getBoundingClientRect().top<=innerHeight*.34?i:n,-1)
  links.forEach((a,i)=>{
    if(i===idx){if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location')}
    else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current')
  })
}
function updateOnFrame(){if(!scrollFrame) scrollFrame=requestAnimationFrame(updateNavigation)}
addEventListener('scroll',updateOnFrame,{passive:true})
addEventListener('resize',updateOnFrame)
updateNavigation()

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
  ;[[q('.small-device img'),'assets/launch/',mobile],[q('.desktop-app'),'assets/studio/',prefix+mac]].forEach(([img,folder,alt])=>{
    img.alt=alt
    if(img.getAttribute('src')!==folder+suffix){
      img.src=folder+suffix
      if(img.classList.contains('desktop-app'))return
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

const pitch=q('.cover')
pitch.addEventListener('pointermove',event=>{
  if(reduced.matches||event.pointerType!=='mouse'||phoneLayout.matches)return
  const b=pitch.getBoundingClientRect()
  handset.style.setProperty('--px',((event.clientX/b.width-.5)*12).toFixed(1)+'px')
  handset.style.setProperty('--py',(((event.clientY-b.top)/b.height-.5)*9).toFixed(1)+'px')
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

document.documentElement.classList.add('js')
const languageLink = q('.lang')
const languagePage = languageLink.getAttribute('href')
const updateLanguageLink = () => { languageLink.href = languagePage + location.hash }
window.addEventListener('hashchange', updateLanguageLink)
updateLanguageLink()

const steps=[...document.querySelectorAll('button[data-seek]')]
const stepNote=document.createElement('p')
stepNote.className='step-note'
steps.at(-1).after(stepNote)
const clamp01=v=>Math.min(1,Math.max(0,v))
function ease(t){const x=clamp01(t);return x*x*(3-2*x)}

const coding=q('#coding')
const codeStage=coding.closest(".studio")
const stages=[1050,2440,3340,4240,4890]
let visibleStep=-1,shownState=-1
const states=Array.from({length:16},(_,i)=>'assets/stage/step-'+ui('zh','en')+i+'.webp')
function showCode(pos){
  const i=pos<stages[1]?0:pos<stages[2]?1:pos<stages[3]?2:3
  if(visibleStep!==i){
    steps.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
    stepNote.textContent=steps[i].querySelector('span').textContent
    visibleStep=i
  }
  const m=codeStage.hasAttribute('data-live')?15:i*4+Math.round(3*clamp01((pos-stages[i])/(stages[i+1]-stages[i])))
  if(m===shownState)return
  shownState=m
  coding.src=states[m]
  coding.alt=steps[i].textContent
}
steps.forEach((button,i)=>button.onclick=()=>{
  const area=q('.studio')
  const pos=stages[i+1]-40
  if(!area.hasAttribute('data-live'))return showCode(pos)
  area.dispatchEvent(new Event('studio-seek'))
  const top=scrollY+area.getBoundingClientRect().top-parseFloat(area.style.getPropertyValue('--head'))
  scrollTo({top:top+(pos+1880)*parseFloat(area.style.getPropertyValue('--travel'))/12340,behavior:'instant'})
})
showCode(2400)
const sample=q('#sample'),copy=q('.copy-code'),scriptText=sample.querySelector('code')
// Open the original samples without moving past the rest of the device sequence.
const snippet=q('.snippet-dialog'),macDialog=q('.product-dialog')
const sampleLink=q('.view-source')
const displayPreview=macDialog.querySelector('img')
const displayTitle=q('#mac-display-title')
function showLayer(dialog){
  if(!dialog.open)dialog.showModal()
  dialog.querySelector('button.dismiss').focus({preventScroll:true})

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
