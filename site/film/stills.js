import { clamp, smooth } from './stage.js'

// Precomputed views of each articulated object, independently of the movie clock.
// An atlas makes dragging reversible without seeking on a network video.
export function makeCover(canvas, still) {
  const ctx=canvas.getContext('2d',{alpha:false})
  let plate,columns=4,position=0,target=0,id=0
  let last=0,lettingGo=false
  function draw(frame) {
    if(!plate?.complete||!plate.naturalWidth) return
    const w=canvas.width,h=canvas.height
    const at=clamp(frame)*23
    const lo=Math.floor(at)
    const show=i=>ctx.drawImage(plate,(i%columns)*w,Math.floor(i/columns)*h,w,h,0,0,w,h)
    ctx.globalAlpha=1
    show(lo)
    if(at>lo && lo<23) {
      ctx.globalAlpha=at-lo
      show(lo+1)
    }
    canvas.style.opacity=String(smooth(0,.105,frame))
  }
  function move(now) {
    const dt=Math.min(75,Math.max(1,now-last))
    last=now
    const speed=lettingGo?55:34
    position+=(target-position)*(1-Math.exp(-dt/speed))
    if(Math.abs(target-position)<.0012)position=target
    draw(position)
    id=position===target?0:requestAnimationFrame(move)
  }
  function aim(v,release=false) {
    target=clamp(v)
    lettingGo=release
    if(!id&&position!==target) {
      last=performance.now()-15
      id=requestAnimationFrame(move)
    }
  }
  async function load(which,tall) {
    stop()
    const stamp=new Image()
    plate=stamp
    stamp.src='assets/'+which+(tall?'-vertical':'')+'.jpg'
    try {await stamp.decode()} catch {if(plate===stamp)plate=null;return}
    if(plate!==stamp)return
    columns=tall?6:4
    canvas.width=stamp.naturalWidth/columns
    canvas.height=stamp.naturalHeight/(24/columns)
    draw(position)
  }
  function stop() {
    if(id)cancelAnimationFrame(id)
    id=0
    position=target=0
    canvas.style.opacity='0'
    plate=null
  }
  return {
    load,stop,
    pull:amount=>aim(amount),
    settle:()=>aim(0,true),
    hover:(x,y,isGlass)=>{
      if(still.matches||!plate?.complete)return
      const r=Math.hypot((x-.5)*1.37,(y-.47))
      const factor=isGlass?.074+.42*x:.16+.23*(.56-y)
      aim((1-smooth(.119,.39,r))*factor)
    }
  }
}
