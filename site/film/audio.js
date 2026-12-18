// The score is the master clock. A hold changes picture and sound speed together.
export function createTransport(movie, liveScore, onEnd, onError, onReady, onWait) {
  let current=null,enabled=true,token=0,rateId=0,wanted=1
  function follow(t) {
    rateId=0
    if(!current||current.paused)return
    const delta=wanted-current.playbackRate
    current.playbackRate=Math.abs(delta)<.014?wanted:current.playbackRate+delta*.18
    if(current.playbackRate!==wanted)rateId=requestAnimationFrame(follow)
  }
  function slow(value) {
    wanted=value ? .46:1
    if(!rateId&&current&&!current.paused)rateId=requestAnimationFrame(follow)
  }
  function resetSpeed() {
    cancelAnimationFrame(rateId)
    rateId=0
    wanted=1
    if(current)current.playbackRate=1
  }
  for(const media of [liveScore,movie]) {
    media.preservesPitch=false
    media.addEventListener('ended',()=>{if(media===current&&media.ended)onEnd()})
    media.addEventListener('error',()=>{if(media===current&&media.error)onError()})
    media.addEventListener('playing',()=>{
      if(media!==current||media.paused)return
      movie.classList.toggle('show',current===movie)
      onReady()
    })
    media.addEventListener('waiting',()=>{if(media===current&&!media.paused)onWait()})
  }
  function pause() {
    token++
    resetSpeed()
    current?.pause()
  }
  function remove() {
    pause()
    const old=current
    current=null
    if(!old)return
    old.removeAttribute('src')
    old.load()
    movie.classList.remove('show')
  }
  function use(media,url,at=0) {
    remove()
    current=media
    current.muted=!enabled
    current.src=url
    current.load()
    if(at>0)current.currentTime=at
    return current
  }
  function start(fromStart=false) {
    if(!current)return
    const id=++token
    if(fromStart&&current.currentTime>0)current.currentTime=0
    current.muted=!enabled
    const result=current.play()
    if(result)result.catch(()=>{if(id===token)onError()})
  }
  function rewind() {
    pause()
    if(current&&current.readyState>0)current.currentTime=0
    movie.classList.remove('show')
  }
  function mute(quiet) {
    enabled=!quiet
    movie.muted=liveScore.muted=quiet
  }
  return {
    use,remove,mute,start,rewind,pause,slow,
    video:(url,t=0)=>use(movie,url,t), audio:url=>use(liveScore,url),
    get time(){return current?.currentTime||0},
    get hasSound(){return enabled},
    get failed(){return Boolean(current?.error)},
    get isVideo(){return current===movie}
  }
}
