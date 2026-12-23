// How she is painted: flat values that meet in a sure edge, a dark contour where one thing stands before another, a thin light line along every edge that is turned to the sun.
// First pass: what lies where, its colour laid in planes. Second pass, over the glass: the lines. Third: the clear films. No gloss anywhere.
import * as THREE from 'three';
import { KIND } from './pile.ts';

export const SUN = new THREE.Vector3(-0.52, 0.72, 0.46).normalize();
const NOISE = /* glsl */ `
float h3(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float soft(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x), f.y), mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x), f.y), f.z); }
float sat(float v){ return clamp(v,0.,1.); }`;
const VERT = /* glsl */ `
in vec4 what, own, more; uniform mat4 sunAt; uniform vec2 life; out vec3 vP, vN; out vec4 vOwn, vMore, vSun; flat out vec4 vWhat; out float vAo;
#ifdef SKINNED
in vec4 bones, holds; uniform mat4 joints[24];
#endif
void main(){ vec4 p = vec4(position,1.); vec3 n = normal;
  #ifdef SKINNED
  mat4 m = joints[int(bones.x)]*holds.x + joints[int(bones.y)]*holds.y + joints[int(bones.z)]*holds.z + joints[int(bones.w)]*holds.w; p = m*p; n = mat3(m)*n;
  #endif
  p = modelMatrix*p; p.yz *= 1. + life.y*exp(-p.x*p.x*.07); p.y += life.x*(p.x*p.x*.028 - .35); n.x -= life.x*p.x*.056*n.y; vMore = more; vP = p.xyz; vN = mat3(modelMatrix)*n; vWhat = what; vAo = what.z; vOwn = own; vSun = sunAt*vec4(p.xyz + normalize(vN)*.045, 1.); gl_Position = projectionMatrix*viewMatrix*p; }`;
const DARKEST = 'vec3(.118,.063,.090)';
const PAINT = /* glsl */ `
precision highp float; precision highp sampler3D;
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1;
in vec3 vP, vN; in vec4 vOwn, vMore, vSun; flat in vec4 vWhat; in float vAo;
uniform sampler2D hide, whole, cards, seams; uniform float live; uniform vec3 sun, eye; uniform float middle; uniform highp sampler2DShadow shade; uniform sampler2D organs; uniform vec3 crates[6];
${NOISE}
#define H(r,g,b) vec3(r,g,b)
struct Mix { vec3 hi, a, b, c, d; };   // the narrow light, the three values of a plane, and the depth
Mix mixed(int k, float tone){
  if (k == ${KIND.skin}) return Mix(H(.965,.850,.785), H(.915,.758,.700), H(.840,.640,.585), H(.690,.450,.410), H(.330,.170,.200));
  if (k == ${KIND.muscle}) return Mix(H(.880,.560,.575), H(.785,.430,.460), H(.655,.300,.350), H(.470,.200,.262), H(.215,.088,.140));
  if (k == ${KIND.collar}) return Mix(H(.975,.880,.830), H(.920,.780,.715), H(.850,.680,.620), H(.690,.500,.480), H(.360,.200,.235));
  if (k == ${KIND.creep}) return Mix(H(.930,.740,.750), H(.835,.612,.643), H(.770,.510,.560), H(.610,.350,.410), H(.330,.150,.210));
  if (k == ${KIND.rack}) return Mix(H(.950,.880,.840), H(.880,.785,.735), H(.735,.610,.575), H(.520,.390,.390), H(.250,.150,.180));
  if (k == ${KIND.disc}) return Mix(H(.900,.820,.810), H(.796,.670,.660), H(.740,.600,.600), H(.560,.420,.440), H(.300,.180,.210));
  if (k == ${KIND.film}) return Mix(H(.930,.880,.940), H(.800,.710,.800), H(.690,.590,.690), H(.520,.410,.520), H(.260,.150,.230));
  if (k == ${KIND.heat}) return Mix(H(.700,.300,.285), H(.560,.215,.225), H(.470,.170,.190), H(.340,.120,.150), H(.200,.070,.100));
  if (k == ${KIND.blood}) return Mix(H(.830,.330,.330), H(.560,.090,.120), H(.470,.065,.100), H(.330,.040,.075), H(.180,.020,.050));
  if (k == ${KIND.pale}) return Mix(H(.930,.830,.800), H(.720,.580,.580), H(.600,.460,.475), H(.430,.320,.350), H(.220,.150,.180));
  return Mix(H(.960,.865,.805), H(.925,.800,.735), H(.835,.670,.610), H(.655,.480,.465), H(.330,.180,.215));
}
// which of the planes a light belongs to, as a number that jumps at each edge
float plane(float L, float e){ return smoothstep(-.62-e,-.62+e,L) + smoothstep(-.12-e,-.12+e,L) + smoothstep(.34-e,.34+e,L) + .6*smoothstep(.86-e,.86+e,L); }
vec3 laid(Mix m, float L, float e){ vec3 c = mix(m.d, m.c, smoothstep(-.62-e,-.62+e,L)); c = mix(c, m.b, smoothstep(-.12-e,-.12+e,L)); c = mix(c, m.a, smoothstep(.34-e,.34+e,L)); return mix(c, m.hi, smoothstep(.86-e,.86+e,L)*.75); }
// how far a cut-out has grown into her at this place: 1 is her own skin
float grown(){ return max(texture(seams, vOwn.xy).r*vMore.w, vOwn.z); }
float line(float d, float w){ float f = fwidth(d) + 1e-6; return smoothstep(w + f, w, abs(d)); }
void main(){
  int k = int(vWhat.x + .5); float tone = vWhat.y; vec3 N = normalize(vN), V = normalize(eye - vP); if (dot(N,V) < 0.) N = -N;
  vec3 s = vSun.xyz/vSun.w*.5+.5; float lit = 1.; if (s.x > 0. && s.x < 1. && s.y > 0. && s.y < 1.) { float a = 0.; for (int i=0;i<8;i++) { float t = 6.28318*float(i)/8.; a += texture(shade, vec3(s.xy + vec2(cos(t),sin(t))*(i%2 == 0 ? 1.6 : .8)/2048., s.z-.0010)); } lit = smoothstep(.25,.75,a/8.); }
  float d = dot(N,sun), L = d, brush = 0., fine = 0., rim = 1.; if (k < ${KIND.painted}) { brush = soft(vP*vec3(2.2,7.,7.)) - .5; fine = soft(vP*vec3(9.,34.,34.)) - .5; } L = min(L, mix(-.16 + .30*d, 1., lit)); L -= 1.15*pow(1.-sat(vAo), 1.4); vec3 col; Mix m = mixed(k, tone);
  float e = fwidth(L)*.9 + (k == ${KIND.skin} ? .085 : k == ${KIND.bone} || k == ${KIND.collar} ? .050 : .022);
  if (k == ${KIND.slate}) {   // a foreign machine: each plane one value of its own, a little lighter towards the sun's end of it
    float v = .33 + .66*d*mix(.35,1.,lit) + tone - .55*(1.-vAo) + .10*(smoothstep(.0,.9,vOwn.y/max(.01,vOwn.w)) - .5) + brush*.05; e = .03;
    col = mix(H(.105,.082,.110), H(.195,.155,.195), smoothstep(.0,.22,v)); col = mix(col, H(.300,.240,.290), smoothstep(.22,.48,v)); col = mix(col, H(.415,.340,.400), smoothstep(.48,.74,v)); col = mix(col, H(.560,.470,.525), smoothstep(.74,1.02,v)); col *= 1. + fine*.05;
  } else if (k == ${KIND.crate}) {
    int t = int(tone + .5); vec3 c = crates[t]; vec2 q = vOwn.xy, z = vOwn.zw; float v = d*mix(.4,1.,lit) - .8*(1.-vAo); vec3 lo = c*H(.52,.44,.50), up = mix(c, H(1.,.93,.80), .26);
    col = mix(lo, c, smoothstep(-.35,.30,v)); col = mix(col, up, smoothstep(.52,.70,v)); vec2 edge = min(q, z-q); float frame = min(edge.x, edge.y), w = .030, f = fwidth(q.x)+1e-5;
    if (abs(N.y) < .7) { float ribs = max(3., floor((z.x-2.*w)/.066)), u = (q.x - w)/(z.x-2.*w)*ribs, g = fract(u), fu = f*ribs/z.x, in1 = smoothstep(w, w+f, frame), show = smoothstep(.5,.2,fu);
      float groove = smoothstep(.50-fu,.50+fu,g)*smoothstep(1.,1.-2.*fu,g), edgeL = smoothstep(.16+fu,.16-fu,abs(g-.12)*2.), edgeD = smoothstep(.10+fu,.10-fu,abs(g-.54)); col = mix(col, mix(col, lo, .50), groove*in1*show); col = mix(col, up, edgeL*in1*show*.55); col = mix(col, lo*.75, edgeD*in1*show*.75);
      float fl = fwidth(frame); col = mix(col, lo*.8, smoothstep(fl*1.6,fl*.6,abs(frame-w))*.7); }
    col *= 1. + brush*.06 + fine*.03;
  } else if (k == ${KIND.sac}) {   // a clear sac: what is in it is painted first, then the film over it
    vec2 q = vOwn.xy; int t = int(vOwn.z + .5); vec4 in1 = texture(organs, vec2((q.x*.5+.5)*.98+.01, ((1.-(q.y*.5+.5))*.98 + .01 + float(t))/3.)); col = in1.rgb; float up = sat(N.y), nz = abs(dot(N,V)); vec3 film = H(.560,.480,.590);
    col = mix(col, film, .16 + .50*smoothstep(.62,.18,nz)); col = mix(col, H(.780,.720,.800), .42*smoothstep(.03,-.03, abs(dot(N, normalize(vec3(-.30,.80,.52)))-.90)-.045)*smoothstep(.95,.6,abs(q.x))); rim = 1.;
  } else if (k == ${KIND.tube}) {
    float u = vOwn.y, a = N.x; col = u < tone ? mix(H(.70,.36,.30), H(.86,.50,.42), smoothstep(.0,.05,-a+.1)) : mix(H(.300,.210,.290), H(.420,.330,.420), smoothstep(-.02,.02,-a-.1)); col = mix(col, H(.66,.58,.68), smoothstep(.72,.80,abs(a))*.85); col = mix(col, H(.90,.85,.92), smoothstep(.07,.04,abs(a+.42))*.75); if (abs(u-tone) < .012) col = H(.93,.68,.60);
  } else if (k == ${KIND.painted}) {   // the painter's own planes. Only where something of ours raises, sinks or shades her does a plane change, by as many steps as the light does
    col = texture(hide, vOwn.xy).rgb; float b = vMore.x, w = .05 + fwidth(L), step1 = (plane(L,w) - plane(b,w))*live; col *= pow(vec3(.85,.72,.75), vec3(max(0.,-step1))); col = mix(col, H(.965,.862,.805), .42*sat(step1));
    float hole = vMore.y, cutAt = vMore.z, f1 = fwidth(hole) + 1e-4, f2 = fwidth(cutAt) + 1e-4; col = mix(col, mix(H(.155,.075,.110), H(.275,.130,.175), smoothstep(-.1,.4,L)), smoothstep(f1,-f1,hole));
    vec3 raw = mix(H(.62,.24,.28), H(.80,.42,.43), smoothstep(.2,.24,L)); col = mix(col, raw, smoothstep(.055+f2,.055-f2, cutAt + .03*(soft(vP*9.)-.5))); col = mix(col, mix(H(.27,.03,.06), H(.47,.07,.10), smoothstep(.10,.14, soft(vP*vec3(9.,3.,5.)) - .3)), smoothstep(f2,-f2,cutAt));
  } else if (k == ${KIND.card}) {   // a painting cut out and set on. Where it grows out of her it takes the colour of the place it stands on, and its edge goes over in tongues of paint
    vec4 t = texture(cards, vOwn.xy); float seam = grown(), tongue = soft(vec3(vOwn.xy*mix(150.,70.,vOwn.w),3.))*.6 + soft(vec3(vOwn.xy*mix(400.,210.,vOwn.w),5.))*.4; if (t.a < mix(.5, .12 + .76*tongue, vOwn.w) || seam > .62 + .5*(tongue-.5) + .10*vOwn.w) discard; t.rgb /= t.a;
    col = t.rgb; float warm = smoothstep(.02,.10, t.r - t.b); vec3 there = vMore.rgb*mix(mix(.86,.98,vOwn.w),1.06, smoothstep(.45,.85, dot(t.rgb,vec3(.33)))); col = mix(col, there, smoothstep(.05,.55,seam)*.85*mix(.35,1.,warm)); N = vec3(0.,0.,1.); rim = 0.;
  } else if (k == ${KIND.fin}) { vec4 t = texture(whole, vOwn.xy); if (t.a < .5) discard; col = t.rgb/t.a; N = vec3(0.,0.,1.); rim = 0.;
  } else if (k == ${KIND.fire}) { col = mix(H(.40,.66,.90), H(.93,.98,1.), sat(tone)); rim = 0.;
  } else {
    if (k == ${KIND.muscle}) { L += tone*1.2; float a = vOwn.y*5. + .25*sin(vOwn.x*1.7+tone*40.); float th = line(fract(a)-.5, .02)*smoothstep(.25,.6,soft(vec3(vOwn.x*1.4,floor(a),tone*50.))); col = laid(m, L + brush*.18, e); col = mix(col, mix(m.c,col,.35), th*.55); }
    else if (k == ${KIND.film}) { col = laid(m, L*1.2 + .1, e); }
    else if (k == ${KIND.creep}) { float a = vOwn.y*9. + 2.4*(soft(vec3(vOwn.x*.9,vOwn.y*2.,3.))-.5)*2.; L += .34*sin(a*2.1) + .20*sin(a*4.7+vOwn.x*.6); col = laid(m, L*.8 + .05, e*1.5 + .02); }
    else { L += brush*.05 + fine*.04; col = laid(m, L, e); }
    if (k == ${KIND.heat}) { col *= .90 + .24*soft(vP*vec3(1.6,5.,3.)); float fin = abs(fract(vOwn.y/.062)-.5), ff = fwidth(vOwn.y)/.062; if (abs(N.z) > .6) { col = mix(col, m.c, smoothstep(.12+ff,.12,fin)*.8); col = mix(col, m.hi, smoothstep(.09+ff,.09,abs(fract(vOwn.y/.062)-.24))*.45); } }
    if (k == ${KIND.collar}) { float w = vOwn.x; Mix f = Mix(H(.86,.80,.86), H(.720,.640,.720), H(.600,.510,.600), H(.440,.350,.450), H(.280,.180,.250)); float ew = fwidth(w)+.004; col = mix(col, laid(f, L + .12*sin(vP.y*7.), e), smoothstep(ew,-ew,w)); col = mix(col, m.c, .55*line(w, .006)); }
    if (k == ${KIND.skin}) { float n = vOwn.x, ew = fwidth(n)+1e-5; vec3 nail = mix(H(.905,.690,.655), H(.965,.830,.790), smoothstep(.3,.5,L)); col = mix(col, nail, smoothstep(ew,-ew,n)); col = mix(col, m.c*.92, smoothstep(ew*2.2,ew*.7,abs(n))*.8); col = mix(col, mix(m.c,m.b,.35), smoothstep(1.,.0,vOwn.y/(fwidth(vOwn.y)*1.1+.0035))*vOwn.z*.8); }
  }
  if (k != ${KIND.fire} && k != ${KIND.painted} && k != ${KIND.card} && k != ${KIND.fin}) { float far = smoothstep(.35,-1.5,vP.z); col = mix(col, ${DARKEST}, far*(k == ${KIND.crate} || k == ${KIND.sac} ? .30 : .60)); rim *= 1.-far*.85; }
  // whose it is, times four, and a mark: 1 a cut-out, 2 a film, 3 grown into her skin (whole numbers: half a float holds them up to 2048)
  bool skin1 = k == ${KIND.fin} || k == ${KIND.card} && grown() > .10; g0 = vec4(-(viewMatrix*vec4(vP,1.)).z - middle, (skin1 ? 1. : vWhat.w)*4. + (skin1 ? 3. : k == ${KIND.card} ? 1. : k == ${KIND.film} ? 2. : 0.), (mat3(viewMatrix)*N).xy); g1 = vec4(col, rim*(k == ${KIND.fire} ? 0. : .25 + .75*step(.05,L)*lit));
}`;
const GLASS = /* glsl */ `
precision highp float; uniform sampler2D depths, paint; uniform vec2 size, sun2; uniform float dots, near1, plain; uniform vec3 star; in vec2 at; out vec4 outColor;
${NOISE}
float who(float y){ return floor(y*.25 + .01); }
float mark(float y){ return y - 4.*who(y); }
vec3 up3(vec2 n){ return vec3(n, sqrt(max(0.,1.-dot(n,n)))); }
void main(){
  vec2 px = dots/size; vec4 me = texture(depths,at), c = texture(paint,at); vec2 p = at*size/dots; vec3 col = c.rgb, night = mix(vec3(.052,.042,.058), vec3(.085,.052,.082), smoothstep(.0,1.,at.y*.35 + .5*soft(vec3(p*.0022,2.)))); bool gone = me.y < .5;
  if (gone && plain < .5) { outColor = vec4(0.); return; }   // nothing of her: the page behind shows
  if (gone && plain > .5 && plain < 2.5) { outColor = vec4(0.,1.,0.,1.); return; }
  if (plain > 1.5 && !gone) { outColor = vec4(c.rgb,1.); return; }
  if (gone) { col = night; if (star.z > 0.) { float r = length(p - star.xy)/star.z; col = mix(col, vec3(1.,.93,.80), smoothstep(1.02,.98,r)); if (r > 1.) col += vec3(.50,.30,.17)*exp(-(r-1.)*1.25)*.75; } }
  if (gone) { outColor = vec4(col*(.988 + .024*h3(vec3(floor(at*size/dots),1.))),1.); return; }
  float D = me.x, dark = 0., light = 0., press = .75 + .5*soft(vec3(p*.035,1.)); vec3 mine = up3(me.zw);
  for (int i=0;i<12;i++) { float t = 6.28318*float(i)/12.; vec2 o = vec2(cos(t),sin(t)); vec4 q = texture(depths, at + o*px*1.15*press), q2 = texture(depths, at + o*px*.8);
    bool there = q.y > .5; float gap = near1*(.6 + 3.*(1.-mine.z));
    if (there && q.x < D - gap && !(who(q.y) == who(me.y) && mark(q.y) > .5)) dark = max(dark, mark(q.y) > 2.5 || (mark(me.y) > 2.5 && who(q.y) < 1.5) ? 0. : mark(q.y) > 1.5 ? .30 : 1.);
    else if (there && !gone && who(q2.y) != who(me.y) && q2.y > .5) dark = max(dark, mark(q2.y) > 2.5 || mark(me.y) > 2.5 ? 0. : mark(q2.y) > 1.5 || mark(me.y) > 1.5 ? .15 : .62);
    if (!gone && (q2.y < .5 || q2.x > D + gap)) light = max(light, smoothstep(.05,.55,dot(o,sun2))*c.a);
    if (!gone && who(q2.y) == who(me.y) && mark(q2.y) < 2.5 && mark(me.y) < 2.5) { vec3 a = up3(q2.zw), b = up3(texture(depths, at - o*px*.8).zw); vec3 dn = a - b; float bend = length(dn); if (bend > .30 && who(texture(depths, at - o*px*.8).y) == who(me.y)) { float convex = dot(dn.xy,o); if (convex > .12) light = max(light, .80*c.a*smoothstep(-.10,.25,dot(normalize(a+b+1e-4).xy,sun2))); else if (convex < -.12) dark = max(dark,.55); } }
  }
  vec3 bright = mix(col, vec3(1.,.915,.850), gone ? 0. : .30 + .42*smoothstep(.75,.2,dot(col,vec3(.33)))); if (!gone) col = mix(col, bright, light*(1.-dark)*.85);
  col = mix(col, vec3(.085,.045,.068), dark*(gone ? 0. : .86));
  col *= .988 + .024*h3(vec3(floor(at*size/dots),1.)); outColor = vec4(col,1.);
}`;
const FILM = /* glsl */ `
precision highp float; in vec3 vP, vN; in vec4 vOwn, vSun; flat in vec4 vWhat; in float vAo; uniform vec3 eye, sun; uniform sampler2D depths; uniform vec2 size; uniform float middle; out vec4 outColor;
${NOISE}
void main(){ vec4 g = texture(depths, gl_FragCoord.xy/size); float z = -(viewMatrix*vec4(vP,1.)).z - middle; if (g.y > .5 && g.x < z) discard; vec3 N = normalize(vN), V = normalize(eye-vP); float nz = abs(dot(N,V)), r = smoothstep(.42,.10,nz), l = abs(dot(N,sun)), f = fwidth(nz);
  float band = smoothstep(.02,.0,abs(l-.80)-.05) + smoothstep(.02,.0,abs(l-.45)-.02); float a = .07 + .20*r + .13*band + .55*smoothstep(.10+f,.10,nz); outColor = vec4(mix(vec3(.60,.52,.64), vec3(.90,.85,.92), sat(band + r*.4)), a*sat(vWhat.z)); }`;

export type Painter = { material: THREE.ShaderMaterial; skinned: () => THREE.ShaderMaterial; film: THREE.ShaderMaterial; size(w: number, h: number, dots: number): void; draw(scene: THREE.Scene, films: THREE.Scene, cam: THREE.PerspectiveCamera, at: THREE.Vector3): void; star: THREE.Vector3; own: Record<string, THREE.IUniform>; glass: Record<string, THREE.IUniform>; shadowsStale: boolean; targets: THREE.WebGLRenderTarget };
export function painter(r: THREE.WebGLRenderer, organs: THREE.Texture, reach = 9): Painter {
  const u: Record<string, THREE.IUniform> = { sun: { value: SUN }, eye: { value: new THREE.Vector3() }, middle: { value: 0 }, shade: { value: null }, organs: { value: organs }, hide: { value: null }, whole: { value: null }, cards: { value: null }, seams: { value: null }, live: { value: 1 }, life: { value: new THREE.Vector2() }, crates: { value: Array.from({ length: 6 }, () => new THREE.Vector3(.5, .5, .5)) }, sunAt: { value: new THREE.Matrix4() } };
  const make = (more: Partial<THREE.ShaderMaterialParameters> = {}, own: Record<string, THREE.IUniform> = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, ...own }, vertexShader: VERT, fragmentShader: PAINT, side: THREE.DoubleSide, ...more });
  const rt = new THREE.WebGLRenderTarget(4, 4, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType }); rt.textures[1]!.type = THREE.UnsignedByteType;
  const sh = new THREE.WebGLRenderTarget(2048, 2048, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); sh.depthTexture = new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType); sh.depthTexture.compareFunction = THREE.LessEqualCompare; sh.depthTexture.minFilter = sh.depthTexture.magFilter = THREE.LinearFilter; u['shade']!.value = sh.depthTexture;
  const g: Record<string, THREE.IUniform> = { depths: { value: rt.textures[0] }, paint: { value: rt.textures[1] }, size: { value: new THREE.Vector2() }, dots: { value: 1 }, near1: { value: 0.03 }, plain: { value: 0 }, star: { value: new THREE.Vector3() }, sun2: { value: new THREE.Vector2(SUN.x, SUN.y).normalize() } };
  const glass = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: g, vertexShader: 'out vec2 at; void main(){ at = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: GLASS });
  const page = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glass), flat = new THREE.OrthographicCamera(); quad.frustumCulled = false; page.add(quad);
  const sunCam = new THREE.OrthographicCamera(-reach, reach, reach * 0.7, -reach * 0.7, 1, 60), blind = { fragmentShader: `precision highp float; in vec4 vOwn; flat in vec4 vWhat; uniform sampler2D cards, whole; out vec4 o; void main(){ if (int(vWhat.x+.5) == ${KIND.fin} && texture(whole,vOwn.xy).a < .5) discard; if (int(vWhat.x+.5) == ${KIND.card} && (texture(cards,vOwn.xy).a < .5 || vOwn.z > .5)) discard; o = vec4(1.); }` };
  const me: Painter = {
    material: make(), skinned: () => make({ defines: { SKINNED: 1 } }, { joints: { value: Array.from({ length: 24 }, () => new THREE.Matrix4()) } }), star: g['star']!.value as THREE.Vector3, own: u, glass: g, shadowsStale: true, targets: rt,
    film: new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...u, depths: g['depths']!, size: g['size']! }, vertexShader: VERT, fragmentShader: FILM, side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false }),
    size(w, h, dots) { r.setPixelRatio(1); r.setSize(w * dots, h * dots, false); rt.setSize(w * dots, h * dots); (g['size']!.value as THREE.Vector2).set(w * dots, h * dots); g['dots']!.value = dots; },
    draw(scene, films, cam, at) {
      cam.updateMatrixWorld(); u['eye']!.value.copy(cam.position); u['middle']!.value = cam.position.distanceTo(at); r.autoClear = false;
      if (me.shadowsStale) { sunCam.position.copy(at).addScaledVector(SUN, 30); sunCam.lookAt(at); sunCam.updateMatrixWorld(); sunCam.updateProjectionMatrix(); (u['sunAt']!.value as THREE.Matrix4).multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); u['shade']!.value = null; const kept: [THREE.Mesh, THREE.ShaderMaterial][] = []; scene.traverse((o) => { if (o instanceof THREE.Mesh) { const m = o.material as THREE.ShaderMaterial; m.userData['blind'] ??= new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: m.uniforms, defines: { ...m.defines }, vertexShader: VERT, side: THREE.DoubleSide, ...blind }); kept.push([o, m]); o.material = m.userData['blind'] as THREE.ShaderMaterial; } }); r.setRenderTarget(sh); r.clear(); r.render(scene, sunCam); for (const [o, m] of kept) o.material = m; u['shade']!.value = sh.depthTexture; me.shadowsStale = false; }
      r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(scene, cam); r.setRenderTarget(null); r.render(page, flat); if (films.children.length > 0) r.render(films, cam);
    },
  };
  return me;
}
/** What lies in the sacs, painted once on a small sheet: a branching vessel in its fluid, a clutch of round organs, a vessel in a full sac. */
export function organSheet(): THREE.CanvasTexture {
  const c = document.createElement('canvas'), W = (c.width = 768), H = 384; c.height = H * 3; const g = c.getContext('2d')!; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const fill = (y: number, level: number, top: string) => { g.fillStyle = top; g.fillRect(0, y, W, H); const L = y + H * level; for (const [k, col] of [[0, '#7c3a40'], [0.12, '#98484a'], [0.32, '#b85a50'], [0.55, '#cf6d58']] as const) { g.fillStyle = col; g.beginPath(); g.moveTo(0, y + H); g.lineTo(0, L + (H - H * level) * k); for (let x = 0; x <= W; x += 32) g.lineTo(x, L + (H - H * level) * k + (k ? 14 * Math.sin(x * 0.012 + k * 20) : 0)); g.lineTo(W, y + H); g.fill(); } g.strokeStyle = '#e59a86'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, L); g.lineTo(W, L); g.stroke(); };
  const tree = (x: number, y: number, a: number, l: number, w: number, n: number) => { if (n === 0) return; const bend = (r() - 0.5) * 0.5, x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; for (const [col, k] of [['#8d3f40', 1.7], ['#d9745f', 1], ['#f0a288', 0.35]] as const) { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = w * k; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + bend) * l * 0.5, y + Math.sin(a + bend) * l * 0.5, x2, y2); g.stroke(); } const m = n > 4 ? 3 : 2; for (let i = 0; i < m; i++) tree(x2, y2, a + (i - (m - 1) / 2) * (0.62 + r() * 0.35) + (r() - 0.5) * 0.3, l * (0.66 + r() * 0.2), w * 0.62, n - 1); };
  fill(0, 0.48, '#4a2f45'); tree(W * 0.40, H * 1.0, -1.35, 104, 19, 6); tree(W * 0.72, H * 1.0, -1.9, 70, 12, 5);
  g.fillStyle = '#5b3448'; g.fillRect(0, H, W, H); const eggs: [number, number, number][] = []; for (let i = 0; i < 900 && eggs.length < 34; i++) { const e: [number, number, number] = [W * (0.1 + 0.8 * r()), H * (1.12 + 0.76 * r()), 44 + 22 * r()]; if (eggs.every((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) > (q[2] + e[2]) * 0.74)) eggs.push(e); } eggs.sort((a, b) => a[1] - b[1]);
  for (const [x, y, q] of eggs) { for (const [col, k, dx, dy] of [['#5a2a36', 1.07, 0, 0], ['#b46a64', 1, 0, 0], ['#d59084', 0.84, -0.12, -0.13], ['#edb7a5', 0.5, -0.27, -0.3]] as const) { g.fillStyle = col; g.beginPath(); g.arc(x + dx * q, y + dy * q, q * k, 0, 7); g.fill(); } }
  fill(H * 2, 0.2, '#4a2f45'); tree(W * 0.5, H * 2.95, -Math.PI / 2, 84, 17, 6);
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
