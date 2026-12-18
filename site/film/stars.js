import { starVertices } from './whale.js'

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
layout(location=1) in vec4 surface;
layout(location=2) in vec4 seed;
layout(location=3) in vec2 logo;
uniform float seconds, clock, horizon, aspect, pulse, energy, sparks, caret;
uniform vec2 resolution, mouse;
uniform vec4 drops[6];
out vec3 tint;
out float weight;

const float PI = 3.14159265359;
const float TAU = 2.*PI;
float cue(float a,float b) { return smoothstep(a,b,seconds); }
float sq(float v){return v*v;}
float spike(float v){return exp(-v*v);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
const vec3 silver=vec3(.73,.88,1.);
const vec3 blue=vec3(.098,.435,1.);
const vec3 warm=vec3(1.,.55,.21);
const vec3 pearl=vec3(1.,.91,.70);

// The plane of light is made from several travelling wave trains, seen from
// just above the crests. Each point has its own depth and time of arrival.
vec2 waves(float t, float z, out float intensity) {
  // Quantised depths make the bright particles trace continuous silk threads.
  float strand = smoothstep(.11,.73,seed.z);
  z = mix(z, floor(48.*z+.5)/48.,strand);
  float depth=1.-z;
  float x=(seed.x-.5)*aspect*1.4;
  float drift=clock*.08;
  float phase=z*9.8+t*.92;
  float crest=sin(x*4.37+phase+drift)*.069;
  crest+=.048*sin(x*7.1-z*7.8+t*.54);
  crest+=.025*sin(12.5*x+1.4*phase);
  crest+=.013*sin(x*19.-z*23.+t*1.55);
  float wind=cue(13.6,16.3)*(1.-cue(18.6,21.));
  float push=cue(21.6,23.44)*(1.-cue(24.1,26.5));
  float strength=1.+wind*1.21+push*1.14+energy*.21;
  float level=horizon-.073-.11*depth;
  level+=strength*crest*(.33+.8*depth);
  level+=mix(.058,.0016,strand)*(seed.w-.5);
  level-=wind*.092+push*.134;
  level+=.11*cue(23.5,25.);
  level+=.28*mouse.y*spike((x-mouse.x*aspect)*3.);
  x+=.077*cos(z*6.+t*.55) + .12*mouse.x*(depth-.55);
  // A short dolly through the nearer ribbons between the two questions.
  float dolly=cue(15.6,17.6)*(1.-cue(17.85,19.62));
  float zoom=1.+dolly*sq(depth)*2.8;
  x*=zoom;
  level=.47+(level-.47)*zoom;
  float band=pow(abs(sin(z*43.+.6*sin(z*17.))),10.);
  intensity=(.35+band*1.15)*(.77+.45*z)*(.59+.41*sin(crest*22.+.8));
  return vec2(x,level);
}

vec2 swim(float t, out float light, out float depth) {
  // Bend the backbone first, then twist the flukes and rotate the whole body.
  float x=shape.x;
  vec3 p=shape.xyz, n=normalize(surface.xyz);
  float cycle=t*1.69-x*5.15;
  float paddle=sin(t*1.22);
  float aft=smoothstep(.48,1.0,x);
  p.y+=.010*sin(cycle)-aft*.069*sin(cycle);
  p.z+=.015*sin(t*1.1-4.1*x);
  p.z+=aft*.026*sin(cycle*.78);
  if (shape.w==1.) {
    float root=p.y+.016;
    p.y+=root*(.24*paddle);
    p.z*=1.-.17*paddle;
  }
  float twist=-.13+.40*sin(t*.606-.77)-aft*.75 + .19*mouse.y;
  p.yz=rot(twist)*p.yz;
  n.yz=rot(twist)*n.yz;
  p.x-=.461;
  float angle=-.327+.698*cue(25.,33.)+.065*sin(.8*t-.68);
  float yaw=.038-.391*sin(.60*t-.37)+mouse.x*.41;
  p.xz=rot(yaw)*p.xz;
  n.xz=rot(yaw)*n.xz;
  p.xy=rot(angle)*p.xy;
  n.xy=rot(angle)*n.xy;
  // The near side is picked out in cool light, the far edge in warm gold.
  float rim=pow(max(0.,1.-abs(n.z)),2.);
  float back=smoothstep(-.77,.074,n.z);
  float key=max(0.,dot(n,normalize(vec3(-.24,.72,.60))));
  float caustic=pow(.5+.5*sin(35.*x+7.*sin(17.*p.y+8.*p.z+t*.42)-t*1.29),4.);
  light=surface.w*(.23+.66*rim+.32*key+.48*caustic)*(.13+.87*back);
  if (shape.w==2.) light+=surface.w*.31;
  float color=smoothstep(-.06,.108,p.y+.045*p.x);
  tint=mix(mix(blue,silver,seed.z*.53),mix(warm,pearl,seed.w*.8),color);
  tint=mix(tint,pearl,rim*.27);
  depth=1./(1.-p.z*.94);
  float wide=smoothstep(.78,1.83,aspect);
  float scale=min(1.18,aspect*.709);
  scale*=.86+.165*cue(23.5,27.8)+.139*cue(29.5,33.2);
  light*=min(1.,.53*scale*scale);
  vec2 center=vec2((.053-.162*cue(23.7,33.5))*min(1.,aspect),horizon-.106);
  center.y-=(.192+.053*wide)*cue(22.99,26.7);
  center.y+=.136*cue(28.25,32.5);
  center+=vec2(mouse.x*.051*min(aspect,1.),mouse.y*.048);
  return center+vec2(p.x,-p.y)*scale*depth;
}

void main() {
  float t=seconds, u=seed.x, v=seed.y, w=seed.z, r=seed.w;
  float alpha=0., size=1.;
  float flicker=.77+.23*cos(clock*(1.+4.*r)+v*68.);
  tint=mix(blue,silver,w);
  if (w>.82) tint=mix(warm,pearl,r);
  vec2 p=vec2(0.);
  float bright=pow(r,12.);
  float gleam=pow(r,82.);
  float depth=1.;
  if (sparks>.5) {
    // The spray follows the finger, independent of the cut.
    vec4 note=drops[gl_VertexID%6];
    float age=clock-note.z;
    float theta=TAU*v;
    float radius=(.013+.21*u)*age*note.w;
    p=vec2((note.x-.5)*aspect,note.y);
    p+=vec2(cos(theta),sin(theta))*radius;
    p.y+=age*age*.083-.056*age;
    alpha=note.w*(.38+.74*w)*(1.-smoothstep(.06,1.26,age));
    tint=mix(warm,pearl,seed.z);
    size=1.+1.26*r;
  } else if (t<12.5) {
    // A single key falls away from the sentence and strikes the water.
    float h=smoothstep(6.46,7.19,t-r*.088);
    float radius=.0022+.0025*h;
    float angle=TAU*u;
    p=vec2(caret*(1.-h),mix(.38,horizon+.144,h*h)-.035*sin(PI*h));
    p+=vec2(cos(angle),sin(angle))*radius*v;
    float dt=max(0.,t-7.2);
    p.x+=cos(angle)*sqrt(v)*(.14+.07*w)*dt;
    p.y+=sin(angle)*v*.03*dt-(.16+.26*w)*dt+.46*dt*dt;
    alpha=cue(6.4,6.57)*(1.-cue(7.39,8.12))*.62;
    tint=mix(warm,pearl,r);
    size=.9+2.*r;
  } else {
    float brightness;
    vec2 swell=waves(t, v, brightness);
    float group=floor(u*370.)/370.;
    float offset=fract(sin(group*1234.)*1007.);
    float fall=clamp((t-12.72-2.58*offset)/1.98,0.,1.);
    float y=mix(-.32,.87,fall);
    float trail=pow(v,2.);
    vec2 rain=vec2((group-.5)*aspect*1.35+.32*(.70-y),y);
    rain+=vec2(.044,-.1375)*trail + vec2(w-.5,r-.5)*.006;
    float falling=smoothstep(.12,.54,fall);
    float spread=smoothstep(.60,.98,fall);
    p=mix(rain,swell,spread);
    float glint=.32+.48*bright+.73*gleam;
    float rainLight=(.041*sq(1.-trail)+.093*pow(w,22.))*(.55+pow(offset,3.));
    alpha=mix(rainLight,glint*brightness,spread)*falling*min(1.,aspect*.62);
    float push=cue(15.15,17.65)*(1.-cue(17.9,19.83));
    size=(1.23+1.23*bright+2.3*gleam)*(1.+push*pow(1.-v,5.)*2.);
    float body=cue(22.18+.40*u,24.48+.49*r)*(1.-cue(31.7+1.25*shape.x,34.5+.61*r));
    if (w<.9 && body>0.) {
      float illum;
      vec3 prev=tint;
      vec2 whale=swim(t-23.,illum,depth);
      float a=body;
      float curl=sin(a*PI);
      p=mix(p,whale,a);
      p+=curl*vec2(sin(TAU*v+t*.86),cos(TAU*v+t*.75))*(.029+.155*w);
      p+=(r>.97?.016:.0012)*vec2(cos(v*145.+clock*.75),sin(w*172.+clock*.89))*a*min(aspect,1.);
      alpha=mix(alpha,illum*(1.1+bright*1.35+gleam*.7),a);
      size=mix(size,(1.49+.78*bright+1.97*gleam)*depth,a);
      tint=mix(prev,tint,a);
    }
    float gather=cue(31.56+.89*v,35.42+.74*w);
    float release=cue(36.57,38.52);
    float dash=sin(PI*gather);
    float bearing=TAU*u+gather*3.75+t*.29;
    float span=min(.325,aspect*.45);
    vec2 dest=vec2(0.,mix(.41,horizon,smoothstep(0.,1.,release)))+logo*span*(1.-release);
    p=mix(p,dest,gather);
    float spiral=.16+.56*sq(sin(PI*u*4.))+.19*r*r;
    p+=dash*vec2(cos(bearing),sin(bearing))*spiral;
    float tail=1.-cue(37.33,38.55);
    alpha=mix(alpha, (.093+bright*.12+gleam*.23)*sq(span/.325),gather)*tail;
    tint=mix(tint,mix(warm,pearl,v),gather);
    size=mix(size,1.18+bright*.72+gleam*1.1,gather);
    alpha*=mix(1.,.52+bright,.73*cue(33.,35.4));
  }
  // Let the visitor push a wake through the stars while the film is running.
  for(int i=0;i<6;i++) {
    vec4 drop=drops[i];
    float age=clock-drop.z;
    if(sparks>.5||age<0.||age>2.9) continue;
    vec2 d=p-vec2((drop.x-.5)*aspect,drop.y);
    float dist=length(d);
    float power=spike((dist-age*.23)/.065)*exp(-age*1.55)*drop.w;
    p+=d/(dist+.018)*.093*power;
    tint+=vec3(.91,.45,.12)*power;
    size+=power*3.;
  }
  float scale=clamp(resolution.y/910.,.56,2.45);
  float radius=min(16.,(size+gleam*pulse)*scale);
  gl_Position=vec4(2.*p.x/aspect,1.-2.*p.y,0.,1.);
  gl_PointSize=max(2.,radius*2.42);
  weight=alpha*flicker*(1.+.24*pulse)*(t<12.?1.:1.86)*min(1.,sq(resolution.y/540.));
}`

const fragment = `#version 300 es
precision highp float;
in vec3 tint;
in float weight;
out vec4 fragColor;
void main() {
  vec2 q=gl_PointCoord*2.-1.;
  float d=dot(q,q);
  float l=exp(-12.*d)+.15*exp(-3.9*d);
  fragColor=vec4(tint*weight*l,1.);
}`

export function makeStars(gl,program,mark,rnd) {
  const total=156000
  const data=starVertices(mark,rnd,total)
  const run=program(gl,vertex,fragment)
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  for (const [slot,size,offset] of [[0,4,0],[1,4,4],[2,4,8],[3,2,12]]) {
    gl.enableVertexAttribArray(slot)
    gl.vertexAttribPointer(slot,size,gl.FLOAT,false,14*4,offset*4)
  }
  gl.bindVertexArray(null)
  const draw = (values,sparks=false)=>{
    const t=values.seconds
    if (!sparks && (t<6.47 || t>38.56 || (t>8.14 && t<12.62))) return
    run({...values,sparks:sparks?1:0})
    gl.bindVertexArray(vao)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    gl.drawArrays(gl.POINTS,0,sparks?6*130:t<12?1450:total)
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
  }
  draw.dispose=()=>{
    gl.deleteBuffer(buffer)
    gl.deleteVertexArray(vao)
    run.dispose()
  }
  return draw
}
