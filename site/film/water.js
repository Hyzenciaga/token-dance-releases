import { sky } from './sky.js'

export const water = sky + `
uniform sampler2D lightMap;
uniform float glow, rise, splash;
uniform vec4 drops[6];
uniform vec2 contact;

vec3 lightAt(vec2 p, float lod) {
  return textureLod(lightMap,vec2(p.x,1.-p.y),max(0.,lod)).rgb;
}

// A sum of travelling capillary waves. Sample the noise gradient at progressively
// shorter wavelengths, attenuating frequencies that no longer fit in a pixel.
vec2 swell(vec2 p, float t, float scale) {
  mat2 shift = mat2(.90,.436,-.436,.90);
  vec2 flow = vec2(.32,-.155);
  vec2 n = vec2(0.);
  float amp = .56;
  for (int i=0;i<6;i++) {
    vec2 q = p + flow*t;
    vec2 d = textureLod(noiseMap, q*(1./256.),0.).gb - .5;
    vec2 d2 = textureLod(noiseMap,(p-flow*t*.82)*(1./256.),0.).gb-.5;
    n += (d+d2)*amp;
    p = shift * (p*2.07 + d*.71);
    amp *= .735 * (1.-smoothstep(.75, 2.5, scale));
    scale *= 2.07;
    flow = shift * flow*1.34;
  }
  return n;
}

// Both surfaces disappear into the same moving bank of mist. In the distance
// suppress wave frequencies before reflection so the skyline cannot alias.
vec3 below(vec2 p, float y, vec3 air, float width) {
  float x = (p.x-.5)*aspect;
  float t = clock*.67+time*.16;
  float resolve = smoothstep(.003,width*2.11,y);
  float depth = 1./(.019+y);
  vec2 q = vec2(x*.748,-.612)*depth;
  vec2 n = swell(q*2.83,t*.49,depth*depth*1.64/resolution.y);
  n.x *= .68;
  float tide = .039*n.y + .012*n.x;
  float wave = n.y+.119*sin(q.x*1.32+t+q.y*3.5);
  float mirrorY = max(.0,y*(1.18+n.y*1.65)+tide*(resolve+.18));
  vec2 ref = vec2(.5+(x+n.x*(.022+.383*y))/aspect,horizon-mirrorY);
  vec3 image = atmosphere(ref,mix(3.42,1.07,resolve));
  float ray = (p.x-sunX())*aspect+.128*n.x;
  float path = gauss(ray/(.069+y*.754));
  float shine = smoothstep(.17,.659,wave)*resolve;
  vec3 water = mix(vec3(.013,.034,.081),vec3(.032,.089,.163),smoothstep(-.2,.41,n.y));
  water += image*mix(vec3(.68,.683,.704),vec3(.685,.752,.837),night)
    *(.93-.392*resolve+.176*n.y);
  vec3 gold = mix(vec3(1.,.545,.263),vec3(.237,.482,.879),night);
  water += gold*path*(.091+shine*.916)*resolve;
  water += vec3(1.,.81,.49)*(1.-night)*gauss(ray/(.027+.068*y))*exp(-y*24.)*resolve;
  water += vec3(.416,.617,.924)*smoothstep(.36,.75,wave)*resolve*(.16+.45*path);
  water += mix(vec3(1.,.903,.753),vec3(.459,.759,1.),night)*path*smoothstep(.413,.621,wave)*.633*resolve;
  if (glow>.5) {
    // Only the reflection is bent by wave normals. The whale itself is in front.
    vec3 gleam = lightAt(ref,2.07) + 1.2*lightAt(ref,4.37);
    water += (.168+.946*shine)*gleam*smoothstep(.0,width*1.3,y);
    vec3 spill=lightAt(vec2(ref.x,p.y-.067-.024*n.y),4.71);
    water+=spill*vec3(.54,.77,.94)*(.33+.69*shine)*exp(-y*6.);
  }
  vec2 ds = screen(p-contact)*vec2(1.,3.65);
  float radial = length(ds);
  float front = radial-max(0.,seconds-7.2)*.263;
  float ripple = .5+.5*cos(front*127.+n.x*3.3);
  water += vec3(.984,.643,.417)*splash*(gauss(front*8.7)*sq(ripple)+.41*gauss(radial*5.1));
  water *= mix(1.,.77,smoothstep(.084,.45,y));
  return mix(air,water,smoothstep(.0,1.71*width,y)*.78+.22*(1.-exp(-y*18.)));
}

vec3 terrain(vec2 p) {
  float x = (p.x-.5)*aspect;
  float gust = noise(vec2(x*3.4-.081*clock,10.+p.y*2.));
  float strand = noise(vec2(x*12.88+.137*clock,p.y*36.-.037*clock));
  float y = p.y-horizon+.0061*(gust-.5)+.0018*(strand-.5);
  float width = mix(.029,.049,night)*(.891+.268*gust);
  vec2 level = vec2(p.x,horizon-.006);
  vec3 air = atmosphere(level,4.7)*mix(vec3(.899,.93,.968),vec3(.882,.913,.952),night);
  air += mix(vec3(.052,.037,.032),vec3(.017,.028,.046),night)*(gust+.44*strand);
  vec3 world;
  if(y<0.) {
    world=atmosphere(p,gauss(y/(width*.63))*4.15);
    world=mix(air,world,smoothstep(.0,width*1.26,-y));
    world+=starfield(p);
  } else {
    world=below(p,y,air,width);
  }
  float mist=gauss(y/(width*.842))*(.47*gust+.312*strand);
  world+=mist*mix(vec3(.065,.051,.046),vec3(.023,.033,.046),night);
  vec2 sun=screen(p-vec2(sunX(),horizon-.008));
  float disc=1.-smoothstep(.0082,.0123,length(sun));
  float halation=gauss(length(sun*vec2(.74,1.17))/.032);
  world+=vec3(1.,.814,.539)*(disc*.74+halation*.35)*(1.-night);
  return world;
}

void main() {
  vec2 p = uv;
  vec3 throws = vec3(0.);
  for (int i=0; i<6; i++) {
    vec4 d = drops[i];
    float age = clock - d.z;
    if (age<0. || age>3.) continue;
    vec2 axis = vec2(1.,mix(1.,3.1,smoothstep(horizon-.1,horizon+.15,d.y)));
    vec2 v = screen(uv-d.xy)*axis;
    float rad = length(v);
    float front = rad - .224*age;
    float amp = gauss(front/(.026+.03*age))*exp(-age*1.35)*d.w;
    float ripple = amp*sin(front*157.);
    p += .027*v/(rad+.04)*ripple/vec2(aspect,1.)/axis;
    throws += vec3(.99,.78,.62) * (sq(ripple)*.65 + gauss(rad*24.)*exp(-age*3.2));
  }
  vec3 col=terrain(p);
  if(glow>.5) {
    float lod=log2(resolution.y/720.);
    vec3 core=lightAt(p,0.);
    vec3 haze=.48*lightAt(p,2.33+lod)+.52*lightAt(p,3.89+lod)+.61*lightAt(p,5.24+lod);
    // Ambient particles vanish into the bank. Near fins and flukes can cross it.
    float whale=smoothstep(21.1,24.4,seconds)*(1.-smoothstep(32.,34.8,seconds));
    float visibility=mix(1.-smoothstep(horizon-.054,horizon+.091,p.y),1.,whale);
    vec3 emission=visibility*(core+haze*vec3(.92,1.,1.096));
    col+=(1.-col)*(1.-exp(-emission*1.077));
  }
  if (rise>0.) {
    vec2 d = screen(p-contact);
    float sun = exp(-length(d)*10.) + .38*exp(-length(d*vec2(.3,7.))*14.);
    col += rise * vec3(1.,.68,.44) * sun;
  }
  col += throws;
  float edge = dot(uv-.5,uv-.5);
  col *= 1.015-.44*edge;
  float grain = hash(gl_FragCoord.xy + mod(floor(clock*17.),239.));
  col += (grain-.5)*.023;
  fragColor = vec4(col,1.);
}`
