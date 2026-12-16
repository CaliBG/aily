const q = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const tabs = [...document.querySelectorAll('.tabs button')]
function select(id,focus=false) {
  for(const tab of tabs){
    const active = tab.getAttribute('aria-controls') === id
    tab.setAttribute('aria-selected',active)
    tab.tabIndex = active ? 0 : -1
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
    if (active && focus) tab.focus({preventScroll:true})
  }
}
tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>select(tab.getAttribute('aria-controls')))
  tab.addEventListener('keydown', e=>{
    const n = {ArrowLeft:(i+2)%3, ArrowRight:(i+1)%3, Home:0, End:2}[e.key]
    if(n!=null){e.preventDefault();select(tabs[n].getAttribute('aria-controls'),true)}
  })
})
const platform = /harmony|huawei|openharmony/i.test(navigator.userAgent) ? 'harmony' : /android/i.test(navigator.userAgent) ? 'android' : 'ios'
select(platform)
q('[data-select]').onclick=()=>select(platform==='harmony' ? 'harmony' : 'android')
document.querySelectorAll('.package').forEach(el=>{
  const r=window.ailyPackage
  if(!r || !/^[0-9a-f]{64}$/.test(r.sha256)) {el.textContent="安装包准备中";return}
  const a=document.createElement('a')
  a.className='cta main';a.href='downloads/'+r.file;a.download=r.file
  a.textContent='下载 APK · '+(r.size/1048576).toFixed(1)+' MB'
  const details=document.createElement('details')
  const summary=document.createElement('summary')
  summary.textContent='安装说明与 SHA-256 校验'
  const p=document.createElement('p')
  p.textContent='下载后在系统文件管理器中打开，按提示安装。打开 AILY，从侧边栏进入设置，填写内测码。'
  const code=document.createElement('code')
  code.textContent=r.sha256
  details.append(summary,p,code);el.append(a,details)
})
const movie=q('video'), button=q('#watch')
function setPlay(playing){
  q('#watch span').textContent=playing?'暂停播放':movie.ended?'重新播放':movie.currentTime?'继续播放':'播放对话'
  q('#watch i').classList.toggle('pause',playing)
}
movie.addEventListener('pause',()=>setPlay(false))
movie.addEventListener('ended',()=>setPlay(false))
movie.addEventListener('playing',()=>setPlay(true))
button.onclick=async()=>{
  if(movie.paused){
    try{
      if(movie.ended) movie.currentTime=0
      await movie.play()
      if(innerWidth<=740) movie.scrollIntoView({block:'center'})
    }catch{q('#note').innerHTML='<a href="assets/demo.mp4">打开 MP4 录屏</a>'}
  }else movie.pause()
}
if ('IntersectionObserver' in window){
  const view=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
    if(target===movie && !isIntersecting) movie.pause()
    else if(isIntersecting){target.classList.add('visible');view.unobserve(target)}
  }),{rootMargin:'0px 0px 5% 0px'})
  document.querySelectorAll('.in,video').forEach(el=>view.observe(el))
  document.documentElement.classList.add('js')
}
const paragraph=q('.explainer')
const original=paragraph.textContent
paragraph.setAttribute('aria-label',original)
paragraph.replaceChildren(...[...original].map(ch=>{
  const s=document.createElement('span');s.textContent=ch;s.setAttribute('aria-hidden','true');return s
}))
let pending=false
function redraw(){
  pending=false
  const y=paragraph.getBoundingClientRect().top
  const t=reduced.matches?1.1:(innerHeight*.91-y)/(innerHeight*.48)
  Array.from(paragraph.children).forEach((el,i)=>el.style.opacity=Math.min(1,Math.max(.43,.45+6*(t-i/original.length))))
}
function onScroll(){if(!pending){pending=true;requestAnimationFrame(redraw)}}
addEventListener('scroll',onScroll,{passive:true});redraw()
const hero=q('.hero'), phones=q('.phones')
hero.addEventListener('pointermove', e=>{
  if(reduced.matches||e.pointerType!=='mouse')return
  const box=hero.getBoundingClientRect()
  phones.style.transform='translate3d('+((e.clientX/box.width-.5)*28)+'px,'+(((e.clientY-box.top)/box.height-.5)*12)+'px,0)'
})
hero.addEventListener('pointerleave',()=>phones.style.transform='')
// The two traces share the same envelope. Each strand is interpolated
// across both curves so they read as a single woven voice waveform.
const canvas=q('#wave'),ctx=canvas.getContext('2d')
function paint(){
  const w=canvas.clientWidth, h=canvas.clientHeight
  if(!w||!h)return
  const scale=Math.min(2,devicePixelRatio)
  canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale)
  const gradient=ctx.createLinearGradient(0,0,w,0)
  for(const [p,c] of [[0,'#2467ff'],[.15,'#558eff'],[.38,'#4476ff'],[.58,'#5064ff'],[.8,'#7755fa'],[1,'#4470ff']])gradient.addColorStop(p,c)
  ctx.strokeStyle=gradient;ctx.globalCompositeOperation='lighter'
  for(let l=0;l<=68;l++){
    const s=l/68
    ctx.beginPath()
    for(let i=0;i<=340;i++){
      const x=i/340
      const y= .53 + Math.sin(x*10.6-.85)*.12 + Math.sin(x*15.9+.9+s*.9)*.055 +
      ((s-.5)*.49)*Math.sin(x*12.9+1.25) + .025*Math.sin(s*3.4+x*10)
      ctx.lineTo(x*w,y*h)
    }
    ctx.globalAlpha=.11+.37*Math.pow(Math.abs(2*s-1),6)
    ctx.lineWidth=.78;ctx.stroke()
  }
}
paint()
addEventListener('resize',()=>{paint();onScroll()})
reduced.addEventListener('change',redraw)
const demos=[...document.querySelectorAll('.demo-select button')]
demos.forEach((control,i)=>control.onclick=()=>{
  if(control.getAttribute('aria-pressed')==='true')return
  demos.forEach(b=>b.setAttribute('aria-pressed',String(control===b)))
  movie.pause()
  movie.parentNode.classList.toggle('droid',!!i)
  q('.demo h2').innerHTML=i?'模型在手机里，<br>答案在眼前。':'一句话，<br>写成一段海风。'
  q('.description').textContent=i?'用本地模型重新回答一个问题。生成速度、词元数量和内存占用，都在输入框上方。':'先写一句英文，再用它写一段中文散文。看文字如何逐渐浮现。'
  q('#note').textContent=i?'安卓模拟器录屏 · SmolVLM 256M 本地推理':'iOS 模拟器录屏 · 预设回复演示'
  movie.src=i?'assets/local.mp4':'assets/demo.mp4'
  movie.poster=i?'assets/local.png':'assets/reply.png'
  movie.setAttribute('aria-label',i?'安卓本地模型重新生成回复':'AILY 对话逐字渐显演示')
  movie.load();setPlay(false)
})
