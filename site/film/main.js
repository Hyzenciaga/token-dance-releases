import { createTransport } from './audio.js'
import { makeCover } from './stills.js'
import { createOcean } from './ocean.js'
import { createTouch } from './touch.js'

const films = [
  {id:'paper',title:'纸上风',english:'Paper Wind',duration:'0′27″',src:'paper',poster:'paper',plate:'breeze',color:'#f2ecdf',
    hint:['轻触，或向上托起纸鹤','Tap or lift the crane']},
  {id:'glass',title:'余像',english:'Afterimage',duration:'0′20.5″',pending:true,src:'glass',poster:'glass',plate:'sweep',color:'#0c0e11',
    hint:['轻触，或横向拨动光线','Tap or sweep the light across']},
  {id:'sea',title:'星星会游泳吗？',english:'Do Stars Swim?',duration:'0′36″',src:'tide',poster:'tide',color:'#07102b',
    hint:['轻触，或划过海面','Tap or skim the water']}
]
const playable=films.filter(film=>!film.pending)
const $=id=>document.getElementById(id)
const root=$('film'), surface=$('surface'), library=$('library')
const movie=$('movie'), sound=$('sound'), lang=$('language')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const upright=matchMedia('(max-aspect-ratio: 1/1)')
const cover=makeCover($('page'),still)
const touch=createTouch()
const score=new Audio()
score.preload='auto'
let current,mode='cover',en=new URLSearchParams(location.search).get('lang')==='en'
let resumeAfterMenu=false,timeout,noticeTimer,holdTimer,drag
let orientation='',firstError=false,lastPointerUp=-Infinity,swap=0
const ocean=createOcean($('tide'),$('poem'),still,()=>en?'en':'zh')
const transport=createTransport(movie,score,finish,problem,ready,waiting)
const text=(cn,eng)=>en?eng:cn
const name=film=>text(film.title,film.english)
const button=(id,caption)=>{
  $(id).setAttribute('aria-label',caption)
  $(id).title=caption
}
const part=(id,caption)=>{$(id).querySelector('span').textContent=caption}
function openFromURL() {
  const url=new URL(location.href)
  const requested=films.find(f=>f.id===(url.searchParams.get('film')||url.hash.slice(1)))
  if(!requested?.pending)return choose(requested||playable[0])
  // A shared link to an unfinished film opens the programme over the first screening.
  url.searchParams.delete('film')
  url.hash=''
  history.replaceState(null,'',url)
  choose(playable[0])
  menu()
}
const path=(which,ext)=>'assets/'+which+orientation+'.'+ext
const next=(inc=1)=>playable[(playable.indexOf(current)+inc+playable.length)%playable.length]
const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement

function labels() {
  surface.setAttribute('aria-label',text(
    {cover:'播放',playing:'暂停',paused:'继续播放',ended:'重播'}[mode]+current.title,
    {cover:'Play ',playing:'Pause ',paused:'Resume ',ended:'Replay '}[mode]+current.english))
  surface.setAttribute('aria-describedby',mode==='cover'?'hint':mode==='paused'?'holdHint':'signature')
  button('sound',transport.hasSound?text('静音','Mute'):text('打开声音','Sound on'))
  sound.setAttribute('aria-pressed',String(transport.hasSound))
  button('full',fullscreen()?text('退出全屏','Exit fullscreen'):text('全屏','Fullscreen'))
}
function language() {
  document.documentElement.lang=en?'en':'zh-CN'
  document.title=name(current)+' · Token Dance'
  lang.textContent=en?'中':'EN'
  lang.lang=en?'zh-CN':'en'
  button('language',text('English','中文'))
  button('home',text('回到片头','Return to opening'))
  button('close',text('关闭','Close'))
  $('top').querySelector('nav').setAttribute('aria-label',text('短片设置','Film options'))
  $('libraryTitle').textContent=text('短片集','Films')
  part('collection',$('libraryTitle').textContent)
  part('resume',text('继续','Resume'))
  $('holdHint').textContent=text('播放时按住画面可放慢','Hold while playing to slow time')
  part('again',text('重看','Replay'))
  part('next',text('下一部','Next film'))
  $('hint').textContent=current.id==='sea'&&transport.isVideo?text('轻触，开始放映','Tap to watch'):current.hint[Number(en)]
  $('signature').querySelector('.local').textContent=current.title
  $('signature').querySelector('i').textContent=current.english
  ocean.refresh()
  labels()
}

function setMode(nextMode) {
  mode=nextMode
  root.dataset.mode=mode
  $('end').hidden=mode!=='ended'
  if(mode!=='playing')ready()
  if(current.id==='sea')ocean.modeChange(mode)
  labels()
}
function ready() {
  clearTimeout(noticeTimer)
  $('notice').textContent=''
}
function waiting() {
  ready()
  noticeTimer=setTimeout(()=>{
    if(mode==='playing')$('notice').textContent=text('影片加载中…','Loading film…')
  },750)
}
function fallback() {
  const video=transport.video(path(current.src,'mp4'),transport.time)
  $('hint').textContent=text('轻触，开始放映','Tap to watch')
  if(mode==='playing')transport.start()
  return video
}
function problem() {
  if(!current)return
  if(!transport.isVideo&&current.id==='sea'&&!firstError) {
    firstError=true
    ocean.useMovie()
    return
  }
  touch.quiet()
  transport.pause()
  root.classList.remove('switching')
  $('page').style.opacity='0'
  setMode('paused')
  $('notice').textContent=text('轻触重试','Tap to retry')
}
function focusSurface() {
  if(document.activeElement!==surface)surface.focus({preventScroll:true})
}
function choose(film,{push=false,auto=false}={}) {
  swap++
  root.classList.remove('switching')
  ready()
  stopGesture()
  clearTimeout(timeout)
  root.classList.remove('awake')
  cover.stop()
  touch.quiet()
  ocean.close()
  transport.remove()
  firstError=false
  orientation=upright.matches?'-vertical':''
  current=film
  root.dataset.film=film.id
  document.querySelector('meta[name=theme-color]').content=film.color
  document.querySelector('link[rel=icon]').href=film.id==='sea'?'assets/sea.svg':'assets/paper.svg'
  $('poster').src=path(film.poster,'jpg')
  if(push&&location.protocol!=='file:') {
    const url=new URL(location.href)
    url.hash=''
    url.searchParams.set('film',film.id)
    if(url.href!==location.href)history.pushState(null,'',url)
  }
  mode='cover'
  if(film.id==='sea') {
    const track=transport.audio('assets/tide.m4a')
    ocean.open(track,fallback)
  } else {
    transport.video(path(film.src,'mp4'))
    if(!auto)cover.load(film.plate,Boolean(orientation))
  }
  language()
  setMode('cover')
  if(auto)play()
}
function home() {
  if(root.classList.contains('switching'))return choose(current)
  if(transport.failed||orientation!==(upright.matches?'-vertical':''))return choose(current)
  stopGesture()
  touch.quiet()
  transport.rewind()
  setMode('cover')
  if(current.plate)cover.load(current.plate,Boolean(orientation))
}
function play() {
  const beginning=mode==='ended'||mode==='cover'
  if(orientation!==(upright.matches?'-vertical':''))reframe()
  if(transport.failed)return choose(current,{auto:true})
  cover.settle()
  setMode('playing')
  root.classList.remove('awake')
  focusSurface()
  waiting()
  transport.start(beginning)
}
function pause() {
  if(mode!=='playing')return
  stopGesture()
  touch.quiet()
  transport.pause()
  setMode('paused')
}
function toggle() {
  if(mode==='playing')pause()
  else play()
}
function finish() {
  if(mode!=='playing')return
  stopGesture()
  touch.quiet()
  setMode('ended')
}
function wake(delay=1800) {
  clearTimeout(timeout)
  root.classList.add('awake')
  timeout=setTimeout(()=>root.classList.remove('awake'),delay)
}
function menu() {
  resumeAfterMenu=mode==='playing'
  pause()
  cover.settle()
  const choices=films.map(film=>{
    const link=document.createElement('button')
    link.className='reel'
    link.innerHTML='<span class="print"><img alt="" draggable="false"></span><span class="caption"><b></b><i lang="en"></i><small></small></span>'
    const img=link.querySelector('img')
    const stacked=matchMedia('(max-aspect-ratio:1/1), (max-width:740px)').matches
    img.src='assets/'+film.src+(stacked?'':'-vertical')+'-print.jpg'
    link.querySelector('b').textContent=name(film)
    link.querySelector('i').textContent=film.english
    if(film.pending) {
      const status=text('制作中','In production')
      link.disabled=true
      link.querySelector('small').textContent=status
      link.setAttribute('aria-label',name(film)+' · '+status)
      return link
    }
    link.querySelector('small').textContent=film.duration
    link.setAttribute('aria-label',name(film))
    if(film===current)link.setAttribute('aria-current','true')
    link.onclick=()=>{
      resumeAfterMenu=false
      library.close()
      choose(film,{push:true})
      focusSurface()
    }
    return link
  })
  library.querySelector('.reels').replaceChildren(...choices)
  document.title=$('libraryTitle').textContent+' · Token Dance'
  library.showModal()
}
function toggleSound(){
  transport.mute(transport.hasSound)
  touch.enable(transport.hasSound)
  labels()
}
async function changeFull(){
  try {
    if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
    else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)
  } catch {
    $('full').hidden=true
  }
}

function localPoint(e){
  const box=$('screen').getBoundingClientRect()
  return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height]
}
function stopGesture(){
  if(drag&&surface.hasPointerCapture(drag.id))surface.releasePointerCapture(drag.id)
  clearTimeout(holdTimer)
  root.classList.remove('gripped')
  drag=null
  transport.slow(false)
  cover.settle()
}
surface.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||drag)return
  surface.setPointerCapture(e.pointerId)
  const [x,y]=localPoint(e)
  drag={id:e.pointerId,x,y,moved:false,slow:false,mode}
  if(mode==='cover'||(current.id==='sea'&&mode==='playing'))touch.begin(current.id)
  if(current.id==='sea'&&(mode==='cover'||mode==='playing'))ocean.drop(x,y,.817)
  if(mode==='playing') {
    holdTimer=setTimeout(()=>{
      if(!drag||drag.moved||mode!=='playing')return
      drag.slow=true
      transport.slow(true)
    },305)
  }
})
surface.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return
  const [x,y]=localPoint(e)
  if(mode==='playing'&&!drag&&e.clientY<106)wake()
  if(current.id==='sea'&&mode!=='paused')ocean.point(x,y)
  if(!drag) {
    if(mode==='cover'&&e.pointerType==='mouse'&&current.plate)cover.hover(x,y,current.id==='glass')
    return
  }
  const dx=x-drag.x,dy=y-drag.y
  if(Math.hypot(dx*innerWidth,dy*innerHeight)<6&&!drag.moved)return
  drag.moved=true
  if(!drag.slow&&current.id==='sea') {
    clearTimeout(holdTimer)
    if(mode==='cover'||mode==='playing'){
      ocean.drop(x,y,.9)
      touch.move(Math.hypot(dx,dy)*2.68,x,mode==='playing')
    }
  }
  if(mode!=='cover')return
  root.classList.add('gripped')
  if(current.plate) {
    const amount=current.id==='paper'?Math.max(0,-dy)*3.86:Math.abs(dx)*2.91
    cover.pull(amount)
    touch.move(amount,x,false)
  }
})
surface.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const down=drag
  lastPointerUp=e.timeStamp
  stopGesture()
  if(mode!==down.mode)return
  if(mode==='cover')play()
  else if(!down.slow&&!down.moved)toggle()
})
surface.addEventListener('click',e=>{
  if(e.detail===0&&Math.abs(e.timeStamp-lastPointerUp)>80)toggle()
})
surface.addEventListener('pointerleave',()=>{
  if(drag)return
  ocean.point(.5,.5)
  cover.settle()
})
surface.addEventListener('pointercancel',stopGesture)
surface.addEventListener('lostpointercapture',()=>{if(drag)stopGesture()})
surface.addEventListener('contextmenu',e=>e.preventDefault())

$('home').onclick=home
$('again').onclick=play
$('next').onclick=()=>choose(next(),{push:true,auto:true})
$('collection').onclick=menu
$('close').onclick=()=>library.close()
library.addEventListener('close',()=>{
  if(!library.open)document.title=name(current)+' · Token Dance'
  if(resumeAfterMenu&&mode==='paused'&&!document.hidden)play()
  resumeAfterMenu=false
})
sound.onclick=toggleSound
lang.onclick=()=>{en=!en;language()}
$('full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
$('full').onclick=changeFull
document.addEventListener('fullscreenchange',labels)
document.addEventListener('webkitfullscreenchange',labels)
document.addEventListener('keydown',e=>{
  if(library.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  const key=e.key.toLowerCase()
  if(key==='tab')wake(3500)
  const active=document.activeElement
  if((e.code==='Space'||key==='enter')&&(active===surface||active===document.body)) {
    e.preventDefault()
    toggle()
  }
  if(key==='m')toggleSound()
  if(key==='f')changeFull()
  if(key==='escape'&&!fullscreen()) {
    if(mode==='playing')pause()
    else if(mode!=='cover')home()
  }
  if(key==='arrowright'||key==='arrowleft')choose(next(key==='arrowright'?1:-1),{push:true})
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){resumeAfterMenu=false;stopGesture();touch.quiet();pause()}
  else ocean.wake()
})
window.addEventListener('pagehide',e=>{pause();if(!e.persisted){ocean.dispose();touch.dispose()}})
window.addEventListener('popstate',()=>{
  resumeAfterMenu=false
  library.close()
  openFromURL()
})
// Keep the playhead on the matching frame across full screen changes, tablet split view and device rotation.
function reframe() {
  const suffix=upright.matches?'-vertical':''
  if(suffix===orientation){ocean.resize();return}
  if(mode==='cover'){choose(current);return}
  orientation=suffix
  $('poster').src=path(current.poster,'jpg')
  ocean.resize()
  if(!transport.isVideo)return
  stopGesture()
  cover.stop()
  const time=transport.time
  const wasPlaying=mode==='playing'
  const epoch=++swap
  const page=$('page')
  if(movie.readyState>=2) {
    page.width=movie.videoWidth
    page.height=movie.videoHeight
    page.getContext('2d').drawImage(movie,0,0)
    root.classList.add('switching')
    page.style.opacity='1'
  }
  const media=transport.video(path(current.src,'mp4'),time)
  const restore=()=>{
    if(epoch!==swap)return
    movie.classList.add('show')
    root.classList.remove('switching')
    page.style.opacity='0'
  }
  media.addEventListener(time>0?'seeked':'loadeddata',restore,{once:true})
  if(wasPlaying){
    media.addEventListener('playing',restore,{once:true})
    transport.start()
  }
}
window.addEventListener('resize',reframe)
upright.addEventListener('change',reframe)
openFromURL()
