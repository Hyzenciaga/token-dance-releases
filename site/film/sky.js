// All coordinates in the optical model are in units of the frame height, y down.
export const quad = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
  uv = vec2(p.x, 1. - p.y);
}`

export const common = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragColor;
uniform float aspect, horizon, seconds, clock, night, ending, time;
uniform vec2 mouse, resolution;
uniform sampler2D noiseMap;
const float TAU = 6.28318530718;
const float PI = 3.14159265359;

float sq(float x) { return x*x; }
float gauss(float x) { return exp(-x*x); }
float hash(vec2 p) {
  vec3 p3 = fract(p.xyx * vec3(.1031, .103, .0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) { return textureLod(noiseMap, p * (1./256.), 0.).r; }
mat2 rot(float a) { float c=cos(a), s=sin(a); return mat2(c,s,-s,c); }
vec2 screen(vec2 p) { return p * vec2(aspect, 1.); }
`

// The sun, plate, haze and reflections share the same lens and optical centre.
export const sky = common + `
uniform sampler2D plate;
float stars(vec2 p, float grid, float seed) {
  vec2 id = floor(p * grid);
  vec2 q = fract(p * grid) - .5;
  float x = hash(id + seed);
  if (x < .85) return 0.;
  vec2 c = vec2(hash(id - 57.1), hash(id + 97.2)) - .5;
  q = (q - c*.85) / grid;
  float s = (.3 + 1.4 * pow(x,48.)) / min(1230.,resolution.y);
  float sparkle = .76 + .24 * sin(clock * (.5 + 2. * x) + c.x * 80.);
  return gauss(length(q)/s)*sparkle*sq((x-.85)/.15) + .105*gauss(length(q)/(s*3.5));
}


float sunX() {
  float home = aspect<.93?.5:.588;
  return mix(home,.50,ending)+.0045*mouse.x;
}

vec3 atmosphere(vec2 p, float blur) {
  float h = clamp(p.y/horizon,0.,1.);
  float focus = sunX();
  float w = min(.709-.102*ending,aspect*.576);
  float u = .716+(p.x-focus)*w + (.009*sin(.18*clock)+mouse.x*.006)*(1.-h);
  vec2 tex = vec2(u,.878*h);
  vec3 photo = textureLod(plate,tex,blur).rgb;
  vec2 l = screen(p-vec2(focus,horizon));
  float low = exp(-length(l*vec2(.93,2.92))*4.);
  vec3 dusk = photo*vec3(.962,.943,1.02)+vec3(.023,.024,.026);
  dusk += vec3(.59,.335,.167)*low;
  dusk += vec3(.59,.42,.18)*gauss(l.y*62.)*gauss(l.x*6.2);
  vec3 deep = mix(vec3(.012,.021,.066),vec3(.044,.096,.173),pow(h,2.4));
  deep += vec3(.101,.175,.337)*exp(-length(l*vec2(.62,2.88))*3.71);
  deep += (photo-vec3(.065,.14,.21))*vec3(.05,.084,.165);
  return mix(dusk,deep,night);
}

vec3 starfield(vec2 p) {
  vec2 q=screen(p)+mouse*.006+vec2(.00053*clock,.002*cos(clock*.13));
  float layer=stars(q,33.,12.3)+.57*stars(q,64.,91.8);
  float dark=mix(.13,1.,night);
  return vec3(.93,.965,1.)*dark*layer*(1.-smoothstep(.31,.926,p.y/horizon));
}
`
