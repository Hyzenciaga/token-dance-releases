import {smooth} from './stage.js'

// The poem and the score are timed in seconds of the final cut.
const poem = [
  ['我想写一片海。','Let me write an ocean.',[.63,.862,1.126,1.29,1.62,1.876,2.06],2.90,.38],
  ['把星星也放进去。','And put the stars in it.',[5.218,5.466,5.71,5.92,6.35,6.57,6.78,7.02],8.43,.326],
  ['它们会游泳吗？','I wonder if they swim.',[12.475,12.724,12.969,13.25,13.491,13.772,14.13],15.54,.282],
  ['写着写着，天亮了。','I kept writing until dawn.',[29.811],32.77,.372]
]

export function drawPoem(ctx,t,logo,language='zh') {
  const w=ctx.canvas.width,h=ctx.canvas.height
  const english=language==='en'
  ctx.save()
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fffdf7'
  ctx.shadowBlur=16
  ctx.shadowColor='rgba(6,12,27,.44)'
  for (const [zh,en,steps,end,y] of poem) {
    if(t<steps[0]-.39||t>end) continue
    const text=english?en:zh
    const typing=steps.length>1
    const count=steps.filter(time=>time<=t).length
    const limit=english?Math.round(text.length*count/steps.length):count
    const phrase=typing?text.slice(0,limit):text
    const size=english?Math.min(w*.055,h*.052):Math.min(w*.069,h*.046)
    ctx.font=english?'400 '+size+'px "DM Sans",sans-serif':'350 '+size+'px "PingFang SC","Noto Sans SC",sans-serif'
    ctx.letterSpacing=(size*(english?-.026:.113))+'px'
    const width=ctx.measureText(phrase).width
    ctx.globalAlpha=smooth(steps[0]-.33,steps[0]+(typing?0:.91),t)*(1-smooth(end-.42,end,t))
    ctx.fillText(phrase,w*.5,y*h)
    if(typing&&(count<steps.length||t%1.03<.59)) {
      ctx.fillStyle='#ffc091'
      ctx.fillRect(w*.5+width*.5+size*.063,y*h-size*.548,size*.041,size*1.04)
    }
  }
  if(t>=32.89){
    ctx.globalAlpha=smooth(32.89,33.84,t)
    ctx.font='560 192px "DM Sans",sans-serif'
    ctx.letterSpacing='-12.75px'
    const width=ctx.measureText('Token Dance').width
    const total=width+205
    const cover=Math.min(.688*w,.656*h)
    const k=cover/total
    ctx.translate(w*.5,h*.43)
    ctx.scale(k,k)
    ctx.shadowColor='rgba(6,13,30,.31)'
    ctx.shadowBlur=27*k
    ctx.drawImage(logo,-total*.5,-91,159,182)
    ctx.textAlign='left'
    ctx.fillText('Token Dance',-total*.5+205,9)
  }
  ctx.restore()
}

export async function preparePoem() {
  const mark=new Image()
  mark.src='../media/mark.png'
  await Promise.all([mark.decode(),document.fonts.load('560 160px "DM Sans"')])
  return mark
}
