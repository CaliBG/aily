(() => {
  const canvas = document.querySelector('.cover canvas')
  const ctx = canvas.getContext('2d')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false, frame, last = -100
  function paint(time) {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const scale = Math.min(2, devicePixelRatio)
    if (canvas.width !== Math.round(w*scale) || canvas.height !== Math.round(h*scale)) {
      canvas.width = Math.round(w*scale)
      canvas.height = Math.round(h*scale)
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,w,h)
    const size = Math.max(13, Math.min(25, w/80))
    ctx.font = '600 '+size*.86+'px monospace'
    const t = time/3100
    for(let x=4; x<w; x+=size) {
      const u = x/w
      const mid = .25+.14*Math.sin(u*10+t)+.08*Math.sin(u*15-t)
      for(let y=size; y<h; y+=size) {
        const v = y/h
        const d = Math.abs(mid-v+.065*Math.sin(21*u+v*7+t))
        const light = Math.max(0,1-d*2.55)*Math.min(1,v*6)
        if(light < .04) continue
        ctx.globalAlpha = light*(w<901?.52:.89)
        ctx.fillStyle = Math.sin(u*17+v*3-t)>.1 ? (u<.5?'#295bff':'#2ba9e4') : '#d7e3f6'
        ctx.fillText('  -=+xxX00S88#@'[Math.floor(light*14)],x,y)
      }
    }
  }
  function tick(t) {
    if (t-last>65) {paint(t);last=t}
    frame=requestAnimationFrame(tick)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    paint(still.matches?0:performance.now())
    if (!still.matches) frame=requestAnimationFrame(tick)
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(canvas)
  new ResizeObserver(refresh).observe(canvas)
  still.addEventListener('change',refresh)
  document.addEventListener('visibilitychange',refresh)
})()
