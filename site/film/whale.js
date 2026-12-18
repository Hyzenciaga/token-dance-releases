// The same stars live on a wave front, the skin of a moving humpback, and the
// printed mark. Sampling everything once makes a backwards seek deterministic.
const TAU = 2*Math.PI
const {sin, cos, abs, sqrt, pow, min, max, hypot} = Math

// Station, dorsal height, ventral height, half breadth, in body lengths.
// The axis runs from the rostrum (+0) aft to the peduncle (+.94).
const stations = [
  [0,    .007,   .006, .001],
  [.006, .023,  -.018, .027],
  [.028, .033,  -.041, .048],
  [.084, .047,  -.069, .071],
  [.147, .061,  -.085, .086],
  [.202, .087,  -.097, .097],
  [.271, .103,  -.103, .104],
  [.362, .104,  -.099, .105],
  [.475, .095,  -.079, .088],
  [.568, .088,  -.060, .068],
  [.637, .083,  -.048, .053],
  [.735, .060,  -.033, .035],
  [.83,  .041,  -.024, .021],
  [.886, .03,   -.015, .016],
  [.931, .012,  -.007, .020],
  [.958, .003,  -.001, .002]
]

function section(x,ix) {
  let i = 0
  while (i<stations.length-2 && x>stations[i+1][0]) i++
  const p=stations[max(i-1,0)], a=stations[i], b=stations[i+1], n=stations[min(i+2,stations.length-1)]
  const t=(x-a[0])/(b[0]-a[0])
  const u=(b[ix]-p[ix])/(b[0]-p[0])*(b[0]-a[0])
  const v=(n[ix]-a[ix])/(n[0]-a[0])*(b[0]-a[0])
  return a[ix]+t*(u+t*(3*(b[ix]-a[ix])-2*u-v+t*(u+v+2*(a[ix]-b[ix]))))
}
function skin(x,a) {
  const top=section(x,1), low=section(x,2), breadth=section(x,3)
  const y=.5*(top+low+(top-low)*sin(a))
  const z=breadth*cos(a)
  const lip=.015-.06*x-.017*Math.sin(x*10.6)
  const lowerJaw = x<.24 && y<lip
  const throat = sin(a)<-.32 && x<.53
  const fold = throat ? Math.pow(.5+.5*cos(a*92+Math.sin(x*11)*.8),6) : 0
  const d = 1+.018*fold
  const line = x<.244 && abs(y-lip)<.003
  let light = .38+.28*(1-sin(a))
  if (throat) light=(.5+fold*1.6) * (1.12-.8*x)
  if (lowerJaw) light*=1.27
  if (line) light=.045
  const eye=hypot((x-.228)*.91,y+.023)
  if (eye<.011) light=eye<.0038?3.8:.015
  const slope = x<.03 ? -1.1+32*x : x<.23?-.28:x<.38?0:.238
  return [x,y*d,z*d,0,slope,sin(a),cos(a),light]
}
function pectoral(t,b,side) {
  // A scalloped leading edge, tapering towards the primary tip.
  const span=sin(t*Math.PI)
  const chord=(.041+.011*sin(9*t)-.019*t)*pow(span,.51)
  const fluting=pow(.5+.5*sin(t*61),2)*.004*(1-b)*(1-t*.8)
  const x=.315+.184*t-.041*span+b*chord-fluting
  const y=-.016-.211*t-.036*span-.013*b*span
  const z=side*(.083+.180*t+.075*span+.008*(1-b*b)*span)
  return [x,y,z,1,.17,.60,side*.76,abs(b)>.9?1.13:.55+.48*sin(25*t)**6]
}
function fluke(t,b,side) {
  const span=sin(Math.PI*t)
  const leading=.860+.16*pow(t,1.8)+.034*pow(1-t,7)
  const trailing=.96+.060*t*t-.021*pow(1-t,18)+.0016*sin(t*72)
  const x=leading+(trailing-leading)*b
  const z=.176*t*side
  const y=.044*pow(t,3)-.009*(b-.5)-.013*span+.006*sin(b*Math.PI)
  return [x,y,z,2,-.18,1,-.31*t*side,b<.05||b>.94?1.22:.64+.27*sin(t*32)**8]
}
function dorsal(t,b,side) {
  const x=.608+.089*t+.075*b*pow(1-t,1.42)
  const y=section(.608+.075*b,1)+.047*t
  return [x,y,side*.013*(1-t)*sin(b*Math.PI),3,-.14,.27,side,.95]
}

export function starVertices(mark,random,count) {
  const plate=document.createElement('canvas')
  plate.width=mark.width
  plate.height=mark.height
  const ctx=plate.getContext('2d')
  ctx.drawImage(mark,0,0)
  const pixels=ctx.getImageData(0,0,mark.width,mark.height).data
  const indices=[]
  for (let i=3;i<pixels.length;i+=4) if (pixels[i]>127) indices.push((i-3)/4)
  const data=new Float32Array(count*14)
  for (let i=0;i<count;i++) {
    let sample
    const r=random(), side=random()>.5?1:-1, u=random(), v=random()
    if (r<.70) sample=skin(.957*pow(u,1.32),v*TAU)
    else if (r<.82) sample=pectoral(u, v*2-1,side)
    else if (r<.955) sample=fluke(u,v,side)
    else if (r<.974) sample=dorsal(u,v,side)
    else {
      // Luminous tubercles along the jaw and the leading edge.
      const s=(Math.floor(u*15)+.5)/15
      sample=skin(.015+s*.2,(side===1?0:Math.PI)+side*(.46-.72*s))
      sample[7]=2.1
    }
    const j=indices[Math.floor(random()*indices.length)]
    const lx=((j%mark.width)+random()-mark.width/2)/mark.height
    const ly=(Math.floor(j/mark.width)+random())/mark.height-.5
    data.set([...sample,random(),random(),random(),random(),lx,ly],i*14)
  }
  return data
}
