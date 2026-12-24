import * as T from "three";

// Work in sRGB levels throughout. No second colour transform at the framebuffer.
const vertex = `
varying vec3 n;
varying vec2 st;
uniform float crop;
#ifdef JOINTS
  uniform mat4 joints[JOINTS];
  uniform mat3 directions[JOINTS];
  attribute vec4 paint;
  flat varying vec2 pigment;
#else
  uniform float line;
#endif
uniform vec2 viewport;
void main() {
  #ifdef JOINTS
    mat4 joint=joints[int(paint.x)];
    vec3 point=(joint*vec4(position,1.)).xyz;
    n=normalize(normalMatrix*directions[int(paint.x)]*normal);
    float line=paint.y;
    pigment=paint.zw;
  #else
    vec3 point=position;
    n=normalize(normalMatrix*normal);
  #endif

  st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
  #ifdef MOVING
  if(line>0.) gl_Position.z=.98;
  #endif
  if(line>0.) gl_Position.xy+=2.*line*n.xy/(length(n.xy)+.014)/vec2(viewport.x,crop);
}`;

const fragment = `
varying vec3 n;
varying vec2 st;
#ifdef JOINTS
  flat varying vec2 pigment;
  #define style pigment.x
  #define tone pigment.y
  const float line=0.;
#else
  uniform float line,tone,style;
#endif
uniform float fog,white,clock,flash,rim,dir,calm,mask,offset;
uniform vec2 viewport;
uniform vec3 mist;
uniform vec3 beacon;
float hash(vec2 v){ return fract(52.982*fract(dot(v,vec2(.06711,.005838)))); }
// The intervals halve in the shade. Fade the finer cuts before they crowd together.
float cut(float a,float weight,float gap){
  float d=max(.001,length(vec2(dFdx(a),dFdy(a))));
  return (1.-smoothstep(weight-.52,weight+.52,abs(fract(a+.5)-.5)/d))*
    (1.-smoothstep(.84,1.,d*gap));
}
void main(){
  if(mask>0.){gl_FragColor=vec4(1.);return;}
  vec3 ink=vec3(56.,53.,65.), paper=vec3(242.,239.,233.);
  vec3 lime=vec3(182.,240.,60.), hot=vec3(246.,255.,180.);
  if(line>0.){
    vec3 edge=white>.5?vec3(237.,233.,243.):ink;
    gl_FragColor=vec4(mix(edge,mist,fog)/255.,1.);return;
  }
  if(style==9.){
    gl_FragColor=vec4(mix(vec3(tone,tone-2.,tone+6.),mist,fog)/255.,1.);return;
  }
  vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
  float light=clamp(.39+.61*dot(N,vec3(-.38,.796,.47)),0.,1.);
  float facing=abs(N.z), shade=1.-light;
  vec2 uv=(gl_FragCoord.xy+vec2(0.,offset))/viewport;
  float q=calm*smoothstep(.085,.164,uv.y)*(1.-smoothstep(.64,.72,uv.y));
  float gr=hash(gl_FragCoord.xy);
  float lum=tone+(light-.55)*(141.-48.*q)-(24.-18.*q)*(1.-facing);
  float marks=0.;
  #if !defined(MOVING) || defined(SPOTTED)
  // Irregular chromatophores and spots run around the skin, never across the canvas.
  vec2 grid=st*vec2(26.,31.); grid+=.18*vec2(sin(grid.y*3.),cos(grid.x*3.));
  grid.x+=.5*mod(floor(grid.y),2.);
  float cell=hash(floor(grid));
  float r=length(fract(grid)-.5);
  float dotty=1.-smoothstep(.03,.14+.23*cell,r);
  if(style==1. || style==2.){
    lum+=dotty*(cell>.63?41.:-26.)*(1.-.84*q);
    float meander=sin(st.x*27.+2.6*sin(st.y*19.)+sin(st.y*41.));
    if(style==2.)lum-=smoothstep(.28,.65,meander)*(32.-21.*q);
    else lum-=smoothstep(.54,.71,meander)*(16.-10.*q);
  }
  if(style==3. || style==4.){
    float a=st.x*25.+sin(st.y*30.)*.75+st.y*6.;
    float s=sin(a), k=style==3.?1.:.55;
    lum+=(34.*smoothstep(.84,.92,s)+dotty*21.)*(1.-.69*q);
    float blink=.7+.3*sin(clock*5.+floor(st.x*5.)*2.);
    marks=max(step(1.-k*.29,cell)*dotty,step(.96,sin(a+.95))*step(.95-k*.4,cell));
    marks*=clamp(flash*blink,0.,1.);
  }
  #endif
  if(style==5.)lum+=(9.-8.*q)*sin(st.x*83.)*st.y;
  #if !defined(MOVING) || defined(SPOTTED)
  if(style==6.)lum+=30.*smoothstep(.62,.69,st.y)-10.*dotty;
  if(style==3.||style==4.)lum+=(28.-18.*q)*smoothstep(.85,1.,sin(clock*4.+st.x*28.+st.y*10.));
  #endif
  vec3 c=mix(ink,paper,clamp((lum-53.)/186.,0.,1.));
  // v goes around the cross section. A constant v traces an arm from
  // web to tip, a fish from tail to head, a latitude on a round mantle.
  // On fins and long squid mantles it is u that follows a rib or a ring.
  bool rings=style==3.||style==4.||style==5.||style==13.;
  float across=rings?st.x:st.y;
  float along=rings?st.y:st.x;
  float scale=viewport.x/1920.;
  float gap=mix(3.25,max(5.5,8.34*scale),q);
  // Subdivide the intervals by powers of two as more of the surface
  // turns into shade. Neighbouring pitches share every other stroke.
  float pitch=max(.00005,length(vec2(dFdx(across),dFdy(across))));
  float rate=clamp(1./(pitch*gap*(1.66-.72*shade)),2.,512.);
  float steps=uintBitsToFloat(floatBitsToUint(rate)&0x7f800000u);
  float a=steps*across;
  float width=mix(.49+.63*shade,(1.15+1.06*shade)*scale,q);
  float distance=abs(fract(a+.5)-.5)/(pitch*steps);
  float dark=1.-smoothstep(width-.54,width+.54,distance);
  float weight=smoothstep(.071,.249,shade)*(1.-smoothstep(.85,1.18,pitch*gap*steps));
  float lines=dark*weight;
  #ifndef MOVING
  // A second oblique cut survives only in the deepest recesses.
  float deep=smoothstep(.86,.98,shade);
  lines=max(lines,cut(44.*(along+.68*across),.7,gap)*deep);
  #endif
  c+=(white>.5?1.:-1.)*lines*mix(69.,15.,q);
  c=max(c+(5.-3.*q)*(gr-.5),ink);
  c=mix(ink,c,smoothstep(.0,.24-.21*q,facing));
  vec2 delta=beacon.xy-gl_FragCoord.xy-vec2(0.,offset);
  float spill=clamp(1.-length(delta)/max(1.,beacon.z),0.,1.);
  vec3 incident=normalize(mix(vec3(.83*dir,-.51,.20),normalize(vec3(delta,24.)),spill));
  float bounce=max(0.,dot(N,incident));
  float edge=(1.-facing)*sqrt(max(0.,1.-facing));
  float reflection=clamp(rim*(.08+.99*bounce)*(.084+2.8*edge+.19*spill*spill),0.,1.);
  // Reserve a strip of uncoloured wash between the two printing inks.
  #if !defined(MOVING) || defined(SPOTTED)
  if(style==3.||style==4.){
    float side=dot(N,vec3(dir*.83,-.51,.20));
    marks*=smoothstep(.42,.69,facing)*(1.-smoothstep(.13,.33,side));
    reflection*=smoothstep(.69,.86,side);
  }
  #endif
  if(style==12.) c+=vec3(7.,-3.,-1.);
  c=mix(c,mix(lime,hot,.19*edge),reflection*(1.-smoothstep(.0,.031,marks)));
  c=mix(c,vec3(179.,40.,51.)+vec3(18.,5.,3.)*flash,marks);
  if(style==7.) c=mix(mix(vec3(99.,194.,90.),lime,smoothstep(.0,.5,facing)),hot,smoothstep(.68,.98,facing));
  if(style==8.) c=vec3(35.,33.,43.)+facing*7.;

  if(style==10.) {
    float pulse=sin(clock*6.+st.x*3.);
    c=mix(vec3(179.,39.,51.)+vec3(18.,5.,3.)*flash,paper,smoothstep(.64,.92,pulse)*.52);
  }
  if(style==11.) c=vec3(65.,61.,73.)+light*19.;


  c=mix(c,mist,fog);
  if(style==14.) c=vec3(216.,49.,53.);
  if(style==15.) c=paper;
  if(style==16.) c=vec3(6.,5.,-13.)+vec3(min(235.,lum));
  gl_FragColor=vec4(clamp(c/255.,0.,1.),1.);
}`;

export const Skin = {
  plain: 0,
  marble: 1,
  spots: 2,
  madder: 3,
  fleck: 4,
  ray: 5,
  back: 6,
  glow: 7,
  pupil: 8,
  flat: 9,
  red: 10,
  shadow: 11,
  wine: 12,
  ring: 13,
  signal: 14,
  ivory: 15,
  sulphur: 16,
} as const;
export type Light = { target: T.Object3D; radius: number; power: number };
export type Optics = {
  w: number;
  h: number;
  offset?: number;
  crop?: number;
  white: boolean;
  calm: boolean;
  thickness: number;
  mask: boolean;
  outlineOnly?: boolean;
  fog: number;
  mist: number[];
  dir: number;
  rim: number;
  flash: number;
};

export function burin(o: Optics) {
  const clock = { value: 0 }, beacon = { value: new T.Vector3() };
  const cache = new Map<string, T.ShaderMaterial>();
  function material(tone: number, style: number, line = 0) {
    const key = [tone, style, line].join("/");
    const found = cache.get(key);
    if (found) return found;
    const m = new T.ShaderMaterial({
      vertexShader: vertex,
      defines: o.outlineOnly
        ? !line && ((style >= 1 && style <= 4) || style === 6) ? { MOVING: 1, SPOTTED: 1 } : { MOVING: 1 }
        : {},
      fragmentShader: line && o.outlineOnly
        ? `
        uniform float white,mask,fog;
        uniform vec3 mist;
        void main(){
          vec3 edge=white>.5?vec3(237.,233.,243.):vec3(56.,53.,65.);
          gl_FragColor=mask>.5?vec4(1.):vec4(mix(edge,mist,fog)/255.,1.);
        }`
        : fragment,
      side: line ? T.BackSide : T.FrontSide,
      depthWrite: !(line && o.outlineOnly),
      uniforms: {
        viewport: { value: new T.Vector2(o.w, o.h) },
        offset: { value: o.offset ?? 0 },
        clock,
        crop: { value: o.crop ?? o.h },
        tone: { value: tone },
        style: { value: style },
        fog: { value: o.fog },
        mist: { value: o.mist },
        beacon,
        white: { value: +o.white },
        line: { value: line * o.thickness },
        flash: { value: o.flash },
        rim: { value: o.rim },
        dir: { value: o.dir },
        calm: { value: +o.calm },
        mask: { value: +o.mask },
      },
    });
    cache.set(key, m);
    return m;
  }
  function fade(distance: number) {
    for (const shader of cache.values()) shader.uniforms["fog"]!.value = distance;
  }
  return { clock, material, fade, beacon: beacon.value };
}
