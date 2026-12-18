// Only deliberate drags make sound. Each object has three related acoustic attacks.
// A contact may decorate the cut, but it can never delay the first frame or score.
export function createTouch() {
  const AudioEngine=window.AudioContext||window.webkitAudioContext
  let context,buffer,bus,decoding,pressed=null,allowed=true
  const pack=AudioEngine&&fetch('assets/contact.mp3')
    .then(response=>response.ok?response.arrayBuffer():null)
    .catch(()=>null)
  function quiet() {
    pressed=null
    if(!bus)return
    const now=context.currentTime
    bus.gain.cancelScheduledValues(now)
    bus.gain.setTargetAtTime(0,now,.014)
    bus=null
  }
  function enable(value) {
    allowed=value
    if(!allowed)quiet()
  }
  function begin(id) {
    if(!allowed||!AudioEngine)return
    try {
      if(!context)context=new AudioEngine({latencyHint:'interactive'})
      if(context.state!=='running')context.resume().catch(()=>{})
      if(!decoding)decoding=pack.then(bytes=>bytes&&context.decodeAudioData(bytes))
        .then(decoded=>{buffer=decoded}).catch(()=>{})
      if(!bus) {
        bus=context.createGain()
        bus.connect(context.destination)
      }
      pressed={id,step:-1,stamp:-Infinity}
    } catch {pressed=null}
  }
  function move(distance,x,underScore) {
    if(!pressed||!buffer||!allowed||!bus||context.state!=='running')return
    const now=context.currentTime
    const {id,step,stamp}=pressed
    const index=distance<.042?-1:distance<.37?0:distance<.756?1:2
    if(index<0||step===index||Math.abs(index-step)<2&&now-stamp<.117||now-stamp<.082)return
    const sound=context.createBufferSource()
    sound.buffer=buffer
    const gain=context.createGain()
    gain.gain.value=(id==='glass'?.18:id==='paper'?.249:.191)*(underScore?.48:1)
    sound.connect(gain)
    if(context.createStereoPanner) {
      const position=context.createStereoPanner()
      position.pan.value=Math.min(.76,Math.max(-.76,(x-.5)*1.54))
      gain.connect(position).connect(bus)
    } else gain.connect(bus)
    const slot=({paper:0,glass:3,sea:6})[id]+index
    sound.start(now,slot,.953)
    pressed.step=index
    pressed.stamp=now
  }
  return {begin,move,quiet,enable,dispose:()=>context?.close().catch(()=>{})}
}
