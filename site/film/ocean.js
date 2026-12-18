import { createStage, clamp, duration } from './stage.js'
import { drawPoem,preparePoem } from './words.js'

export function createOcean(canvas,words,still,language) {
  const ctx=words.getContext('2d')
  const state={
    seconds:0,clock:0,energy:0,mouse:[0,0],
    drops:new Float32Array(24).fill(-10),still:false
  }
  let engine=null,initializing=null,mark=null
  // A pre-rendered screening is also available on machines without GPU acceleration.
  let failed=new URLSearchParams(location.search).get('render')==='video'
  let active=false,live=false,media=null,mode='cover',fallback
  let raf=0,last=0,stamp=0,splash=0,lastWord='',lastSplash=0,quality=1,slow=0
  const target=[0,0]
  function stopFrame() {
    cancelAnimationFrame(raf)
    raf=0
  }
  function drawType(force=false) {
    if(!active||!mark)return
    const t=mode==='ended'?duration:state.seconds
    const ink=mode!=='cover'&&((t<3)||(t>4.7&&t<8.6)||(t>11.8&&t<15.66)||t>29.39)
    const key=ink?language()+Math.floor(t*32):'empty'
    if(!force&&key===lastWord)return
    lastWord=key
    words.classList.toggle('show',ink)
    if(!ink)return
    ctx.clearRect(0,0,words.width,words.height)
    drawPoem(ctx,t,mark,language())
  }
  function resize() {
    if(!active)return
    const w=words.clientWidth,h=words.clientHeight
    const dpi=Math.min(devicePixelRatio,2,Math.sqrt(3100000/(w*h)))
    words.width=Math.round(w*dpi)
    words.height=Math.round(h*dpi)
    state.caret=Math.min(.18, .274*w/h)
    if(live)engine?.resize(quality)
    render(performance.now(),true)
  }
  function render(now,force=false) {
    if(!active||document.hidden)return
    const elapsed=Math.max(0,now-last)
    const loop=mode==='playing'||(live&&mode==='cover'&&(!still.matches||state.energy>.025))
    if(!force&&loop&&elapsed<(mode==='cover'?29:14))return
    last=now
    state.seconds=mode==='ended'?duration:mode==='cover'?0:media?.currentTime||0
    if(live&&engine) {
      const dt=Math.min(.076,elapsed*.001)
      if(mode==='cover')stamp+=dt
      state.still=still.matches&&mode==='cover'
      state.clock=stamp+state.seconds
      state.energy*=Math.exp(-dt*3.3)
      const a=1-Math.exp(-dt*7.3)
      for(let k=0;k<2;k++)state.mouse[k]+=(target[k]-state.mouse[k])*a
      engine.paint(state)
      canvas.classList.add('show')
      if(mode==='playing'&&!force&&elapsed>54)slow++
      else slow=Math.max(0,slow-.24)
      if(slow>=13 && quality>.57){
        quality*=.803
        engine.resize(quality)
        slow=0
      }
    }
    drawType(force)
  }
  function tick(now) {
    raf=0
    render(now)
    if(!active||document.hidden)return
    if(mode==='playing'||(live&&mode==='cover'&&(!still.matches||state.energy>.025)))raf=requestAnimationFrame(tick)
  }
  function wake(){
    if(!raf&&active&&!document.hidden)raf=requestAnimationFrame(tick)
  }
  const useMovie=()=>{
    failed=true
    if(!active||!live)return
    canvas.classList.remove('show')
    live=false
    media=fallback()
    wake()
  }
  canvas.addEventListener('webglcontextlost',useMovie)
  function reset() {
    target.fill(0)
    stamp=state.clock=state.seconds=state.energy=splash=slow=0
    state.mouse.fill(0)
    state.drops.fill(-10)
    lastWord=''
    lastSplash=-Infinity
  }
  function open(audio,onFailure) {
    reset()
    mode='cover'
    active=true
    media=audio
    fallback=onFailure
    live=!failed
    if(!initializing&&!failed)initializing=createStage(canvas)
    if(live)initializing.then(stage=>{
      engine=stage
      if(active&&live){resize();wake()}
    }).catch(useMovie)
    else media=fallback()
    if(!mark)preparePoem().then(value=>{mark=value;if(active)drawType(true)}).catch(useMovie)
    resize()
    wake()
    return media
  }
  function drop(x,y,amount) {
    const now=performance.now()
    if(!active||!live||now-lastSplash<63)return
    lastSplash=now
    const offset=4*(splash++%6)
    state.energy=1
    state.drops.set([clamp(x),clamp(y),state.clock,clamp(amount)],offset)
    wake()
  }
  function modeChange(next) {
    if(!active)return
    mode=next
    if(next==='cover')reset()
    if(next!=='playing'&&next!=='cover')stopFrame()
    render(performance.now(),true)
    if(next==='cover'||next==='playing')wake()
  }
  function close() {
    active=live=false
    stopFrame()
    canvas.classList.remove('show')
    words.classList.remove('show')
    reset()
    media=null
  }
  function point(x,y) {
    target[0]=Math.max(-.5,Math.min(.5,x-.5))
    target[1]=Math.max(-.39,Math.min(.39,y-.5))
  }
  function dispose(){
    close()
    engine?.dispose()
    engine=initializing=null
  }
  return {open,close,useMovie,resize,drop,point,modeChange,dispose,wake,refresh:()=>drawType(true)}
}
