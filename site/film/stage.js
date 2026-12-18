import { quad } from './sky.js'
import { water } from './water.js'
import { makeStars } from './stars.js'

export const clamp = x => Math.max(0, Math.min(1, x))
export const mix = (x, y, a) => x + (y - x) * a
export function smooth(a, b, t) {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

function load(src) {
  const image = new Image()
  image.src = src
  return image.decode().then(() => image)
}

function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// R holds a repeatable noise field, GB its two finite differences.
function waveField() {
  const data = new Uint8Array(256*256*4)
  const rnd = randomStream(1976)
  for (let i=0;i<data.length;i+=4) data[i] = 255*rnd()
  const at = (x,y) => data[4*((x&255) + (y&255)*256)]
  for (let y=0;y<256;y++) {
    for (let x=0;x<256;x++) {
      const i = 4*(x+256*y)
      data[i+1] = 127.5 + (at(x+1,y) - at(x-1,y))*.5
      data[i+2] = 127.5 + (at(x,y+1) - at(x,y-1))*.5
      data[i+3] = 255
    }
  }
  return data
}

// A small, shared uniform interface for the sky, point cloud and water passes.
function program(gl, vertex, fragment) {
  const handle = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER,fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader,src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader))
    }
    gl.attachShader(handle,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(handle)
  if (!gl.getProgramParameter(handle,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(handle))
  const setters = new Map([
    [gl.FLOAT,'uniform1f'], [gl.FLOAT_VEC2,'uniform2fv'], [gl.FLOAT_VEC3,'uniform3fv'],
    [gl.FLOAT_VEC4,'uniform4fv'], [gl.SAMPLER_2D,'uniform1i']
  ])
  const parameters = []
  for (let i=0;i<gl.getProgramParameter(handle,gl.ACTIVE_UNIFORMS);i++) {
    const {name, type} = gl.getActiveUniform(handle,i)
    parameters.push([name.replace('[0]',''), setters.get(type), gl.getUniformLocation(handle,name)])
  }
  const set = values => {
    gl.useProgram(handle)
    for (const [name,method,location] of parameters) gl[method](location,values[name])
  }
  set.dispose = () => gl.deleteProgram(handle)
  return set
}

// Dolly past the constellations more quickly than the surfacing whale.
// A continuous piecewise clock keeps gestures independent of the recorded score.
export const duration = 36

const timeline = [[0,3.22],[7.5,13],[16.25,23.5],[24.75,32],[30,38.6],[duration,47.4]]
export function oceanTime(t) {
  const ix = timeline.findIndex(([at],i) => i && at>=t)
  if (ix<1) return timeline.at(-1)[1]
  const [a,x] = timeline[ix-1], [b,y] = timeline[ix]
  return mix(x,y,clamp((t-a)/(b-a)))
}

function optics({seconds:time,clock,mouse,energy,still},aspect) {
  const t = oceanTime(time)
  const ending = smooth(35.4,42.8,t)
  const night = smooth(.46,5.54,time)*(1-smooth(28.6,33.4,time))
  const tall = aspect<.93
  const horizon = (tall?.63:.591) + .083*smooth(3.3,9.76,time)
    + .032*smooth(9,14,time) - .041*smooth(16,23.63,time)
    + .064*ending + .009*mouse[1]
  const pulse = still ? 0 : .11+.127*Math.cos(1.72*time+.14*Math.sin(time*.63))
  return {
    aspect, time, seconds:t, clock, mouse, night, horizon, ending, pulse, energy,
    contact:[.5,mix(horizon+.144,horizon,ending)],
    splash:smooth(7.15,7.38,t)*(1-smooth(8,10.8,t)),
    rise:smooth(36.5,38.8,t)*(1-smooth(40.2,43.2,t)),
  }
}

export async function createStage(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha:false, antialias:false, depth:false, stencil:false, premultipliedAlpha:false,
    powerPreference:'high-performance'
  })
  if (!gl) throw new Error('WebGL 2 unavailable')
  const waterPass = program(gl,quad,water)
  const [skyPhoto,mark] = await Promise.all([
    load('assets/blue-hour.webp'),load('../media/mark.png')
  ])

  function texture(slot,image) {
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0+slot)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    const repeat = image instanceof Uint8Array
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,image&&!repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    if (repeat) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,image)
    else if (image) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    return tex
  }

  const skyPlate = texture(0,skyPhoto)
  const field = texture(1,waveField())
  const stars = makeStars(gl,program,mark,randomStream(1218))
  const lightMap = texture(2)
  const lightBuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,lightBuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,lightMap,0)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  let aspect, resolution
  function resize(quality=1) {
    const {clientWidth:w,clientHeight:h} = canvas
    if (!w || !h) return
    const ratio = Math.min(devicePixelRatio,2,Math.sqrt(3600000/(w*h))) * quality
    aspect = w/h
    resolution = [Math.round(w*ratio),Math.round(h*ratio)]
    if (canvas.width!==resolution[0]) canvas.width = resolution[0]
    if (canvas.height!==resolution[1]) canvas.height = resolution[1]
    gl.activeTexture(gl.TEXTURE2)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,...resolution,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.viewport(0,0,...resolution)
  }
  resize()
  function paint(state) {
    const model = optics(state,aspect)
    const glow = model.seconds>12.62 && model.seconds<38.57
    const values = {
      ...model, resolution, plate:0, noiseMap:1, lightMap:2, glow:glow?1:0,
      drops:state.drops, caret:state.caret ?? Math.min(.201,aspect*.22)
    }
    if (glow) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,lightBuffer)
      gl.clear(gl.COLOR_BUFFER_BIT)
      stars(values)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    waterPass(values)
    gl.drawArrays(gl.TRIANGLES,0,3)
    if (model.seconds<=12) stars(values)
    if (state.energy>.025 && !state.still) stars(values,true)
  }
  function dispose() {
    stars.dispose()
    waterPass.dispose()
    gl.deleteFramebuffer(lightBuffer)
    for (const entry of [field,skyPlate,lightMap]) gl.deleteTexture(entry)
  }
  return {paint,resize,dispose}
}
