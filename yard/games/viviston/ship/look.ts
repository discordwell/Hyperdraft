// How her surface takes the light: wet skin with light coming through where it is thin, bone, tendon, membrane, black metal with an oil sheen,
// and the painted steel of the crates. One set of lights for all, fixed to the eye, so that she is well lit from every side.
import * as THREE from 'three';

const COMMON = /* glsl */ `
precision highp float; precision highp sampler3D;
uniform float time, tone, slot; uniform vec3 keyDir, rimDir, eye, up;
uniform sampler2D shadowMap; uniform mat4 shadowMat; uniform float shadowOn;
#define C(r,g,b) pow(vec3(r,g,b), vec3(2.2))
float sat(float v){ return clamp(v,0.,1.); }
float shade(vec3 w, vec3 n){
  if (shadowOn < .5) return 1.;
  vec4 s = shadowMat*vec4(w + n*.05,1.); vec3 p = s.xyz/s.w*.5+.5;
  if (p.x<.0||p.x>1.||p.y<0.||p.y>1.) return 1.;
  float o=0., a = 6.283*fract(52.9829*fract(dot(floor(gl_FragCoord.xy), vec2(.06711,.00584))));
  for (int i=0;i<10;i++){ float r = sqrt((float(i)+.5)/10.)*.0032, t = a + float(i)*2.4; o += step(p.z-.0016, texture(shadowMap, p.xy+vec2(cos(t),sin(t))*r).r); }
  return o*.1;
}
// a studio: a long soft strip overhead, a cold wall behind, a faint sea-green floor
vec3 room(vec3 r, float rough){
  float k = 1./(rough*rough*.9+.018);
  vec3 side = normalize(cross(up, eye));
  float x = dot(r, side);
  vec3 a1 = normalize(up*.86 + eye*.5), a2 = normalize(up*.15 - eye*.9), a3 = normalize(-up*.8 + eye*.45);
  float s1 = exp(-k*.55*pow(max(0.,1.-dot(normalize(r-side*x*.8), a1)),1.)*2.) * smoothstep(1.,.75,abs(x));
  float s2 = exp(-k*.30*(1.-dot(normalize(r-side*x*.7), a2)));
  float s3 = exp(-k*.16*(1.-dot(r, a3)));
  float n = 1./(1.+rough*2.2);
  vec3 base = mix(C(.10,.11,.15), C(.30,.36,.42), .5+.5*dot(r,up));
  return base*.55 + n*(vec3(1.,.97,.92)*s1*1.9 + vec3(.50,.78,1.)*s2*1.5 + vec3(.16,.42,.40)*s3*.5);
}
vec3 amb(vec3 n){ float h = .5+.5*dot(n,up); return mix(C(.30,.20,.30), C(.56,.62,.70), h)*.95 + C(.35,.55,.62)*.35*pow(sat(-dot(n,eye)*.5+.5),2.); }
float D(float nh, float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(3.1416*d*d); }
float G(float nl, float nv, float a){ float k=a*.5; return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); }
vec3 spec(vec3 n, vec3 v, vec3 l, float rough, vec3 f0){
  vec3 h = normalize(l+v); float nl=sat(dot(n,l)), nv=sat(dot(n,v))+1e-3, a=max(.0025,rough*rough);
  return (f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.))*D(sat(dot(n,h)),a)*G(nl,nv,a)*nl;
}
vec3 fres(vec3 f0, float nv, float rough){ return f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-sat(nv),5.); }
vec3 film(vec3 x){ x*=.92; vec3 y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(y,0.,1.), vec3(1./2.2)); }
const vec3 KEY = vec3(1.,.955,.89)*3.0; const vec3 RIM = vec3(.52,.80,1.)*3.1;
vec3 bend(vec3 n, vec3 w, vec2 dh){
  vec3 dx=dFdx(w), dy=dFdy(w), r1=cross(dy,n), r2=cross(n,dx); float det=dot(dx,r1);
  return normalize(abs(det)*n - sign(det)*(dh.x*r1+dh.y*r2));
}
`;

const MOVE = /* glsl */ `
uniform sampler2D states; uniform float time, breathe; uniform vec4 blow; uniform float blowT;
// the whole of her: a slow bend that runs from bow to stern, and what a blow does to it
vec3 whole(vec3 p){
  p.y += .055*sin(p.x*.34 - time*.55)*breathe; p.z += .04*sin(p.x*.27 - time*.42+1.)*breathe;
  float d = distance(p, blow.xyz), a = blow.w*exp(-blowT*3.2);
  p += normalize(p-blow.xyz+1e-3)*a*.16*sin(d*3.2-blowT*16.)*exp(-d*.55);
  p.x -= a*.12*sin(blowT*9.);
  return p;
}
`;

const VERT = /* glsl */ `
in vec4 mat; in vec4 bake; in vec4 anim; in vec3 q;
${MOVE}
out vec3 vPos, vW, vN, vQ; out vec4 vMat, vBake, vState;
void main(){
  vec3 p = position, n = normalize(normal);
  int part = int(anim.w*255.+.5); float own = anim.y, u = anim.x;
  vec4 st = texelFetch(states, ivec2(part,0), 0), root = texelFetch(states, ivec2(part,1), 0), push = texelFetch(states, ivec2(part,2), 0);
  if (part > 0) {
    float g = st.x; g = 1. - (1.-g)*own;
    p = mix(root.xyz, p, g);
    p = mix(p, root.xyz, st.z*.22*own);
    p += push.xyz*own*mix(1., pow(u,1.3), push.w);
  }
  float metal = mat.w, soft = (1.-metal)*(1.-mat.y*.9);
  // breath: a swell that runs along her; the free ends drift
  float b = sin(p.x*.62 + time*.95); b = b*.5+.5; b *= b;
  p += n*soft*breathe*(.022*b + .035*u*sin(time*1.1+p.x*2.)*step(.05,u)*mat.x);
  float f = u*u*breathe; vec3 ph = vec3(p.x*.9, p.x*.7+2., p.z*.9+4.);
  p += f*.20*vec3(sin(time*.62+ph.x), .8*sin(time*.81+ph.y), sin(time*.53+ph.z));
  #ifdef SHEET
  p += n*u*breathe*.16*sin(time*1.7 + p.x*3.1 + p.y*2.3);
  #endif
  p = whole(p);
  vPos = position; vW = p; vN = n; vQ = q; vMat = mat; vBake = bake; vState = vec4(u, st.y, st.z, st.w)*vec4(1.,own,own,own);
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;

const FLESH = /* glsl */ `
${COMMON}
uniform sampler3D pores, cords, cloud; uniform mediump sampler2DArray painted;
in vec3 vPos, vW, vN, vQ; in vec4 vMat, vBake, vState; out vec4 outColor;
vec2 dh;
float g(sampler3D t, vec3 c, float amp){ vec4 s=texture(t,c); vec3 e=(s.rgb*2.-1.)*8.*amp; dh += vec2(dot(e,dFdx(c)), dot(e,dFdy(c))); return s.a; }
void main(){
  vec3 N0 = normalize(vN), V = normalize(cameraPosition - vW);
  #ifdef SHEET
  if (dot(N0,V) < 0.) N0 = -N0;
  #endif
  float ao = vBake.x, thin = vBake.y, curve = vBake.z*2.-1., glow = vBake.w, dark = tone;
  float big = texture(cloud, vPos*.055).a, mid = texture(cloud, vPos*.21+.3).a, fine = texture(cloud, vPos*.9).a;
  // edges between one stuff and another are ragged, not a gradient
  float rag = (fine-.5)*.7 + (mid-.5)*.3;
  float metal = smoothstep(.40,.56, vMat.w + rag*.34);
  float bone = smoothstep(.36,.64, vMat.y + rag*.45)*(1.-metal), wet = smoothstep(.25,.75, vMat.x + rag*.5)*(1.-metal), ten = smoothstep(.25,.75, vMat.z + rag*.3)*(1.-metal);
  float skin = max(0., 1.-metal-bone-wet-ten); float sum = metal+bone+wet+ten+skin; metal/=sum; bone/=sum; wet/=sum; ten/=sum; skin/=sum;
  dh = vec2(0.);
  float po = g(pores, vPos*.62, .010*skin + .016*wet);
  float po2 = g(pores, vPos*2.1, .0026*skin + .0014*bone);
  float wr = g(cloud, vec3(vPos.x*1.25, vPos.yz*.16), .034*skin*(.4+.6*sat(1.-thin)));       // wrinkles that go round her as the ribs do
  float fi = g(cloud, vec3(vQ.x*.16, vQ.yz*1.5), .020*ten + .010*bone + .006*wet);             // cords along a limb
  float ve = g(cords, vPos*.17 + vec3(.1,.4,.2), .012*skin*sat(thin+.35) + .02*wet);
  float sc = g(cloud, vec3(vQ.x*2.3, vQ.y*.35, vQ.z*2.1), .0035*metal);
  vec3 seams = abs(fract(vQ*vec3(3.1,2.6,2.6)+.5)-.5)/vec3(3.1,2.6,2.6);
  float seam = 0.;
  { float s1 = smoothstep(.012,.004, seams.x); seam = s1*metal; dh += vec2(dFdx(s1),dFdy(s1))*-.006*metal; }
  vec3 N = bend(N0, vW, dh);

  // ---- what colour it is
  float back = smoothstep(-.5,1.1, vPos.y + (mid-.5)*2.2 + N0.y*.55);
  vec3 pale = mix(C(.90,.82,.75), C(.87,.68,.66), smoothstep(.40,.62,big));
  pale = mix(pale, C(.60,.58,.67), back*.72);
  pale = mix(pale, C(.93,.88,.82), smoothstep(.56,.68,mid)*.35*(1.-back));
  vec3 grim = mix(C(.44,.39,.47), C(.40,.24,.31), smoothstep(.40,.62,big));
  grim = mix(grim, C(.20,.21,.27), back*.8);
  grim = mix(grim, C(.62,.55,.57), smoothstep(.55,.70,mid)*.45);
  vec3 cSkin = mix(pale, grim, dark*.86)*(.80+.35*po)*(.86+.22*po2);
  cSkin = mix(cSkin, C(.42,.13,.22), sat(1.-ao)*.62);
  float vein = smoothstep(.22,.62,ve);
  cSkin = mix(cSkin, mix(C(.30,.42,.50), C(.50,.13,.24), smoothstep(.4,.6,mid)), vein*(.16+.5*thin));
  vec3 cWet = mix(C(.52,.12,.20), C(.30,.09,.17), smoothstep(.35,.65,mid)); cWet = mix(cWet, C(.10,.25,.28), smoothstep(.5,.72,big+.25*(1.-ao))*.75); cWet = mix(cWet, C(.74,.36,.40), vein*.4 + po*.18);
  vec3 cBone = mix(C(.87,.81,.69), C(.62,.52,.42), sat((1.-ao)*1.1+(.5-fi)*.9)); cBone = mix(cBone, C(.36,.31,.31), dark*.35 + smoothstep(.2,.9,vState.x)*.15); cBone *= .82+.3*po2;
  vec3 cTen = mix(C(.86,.72,.67), C(.60,.27,.31), smoothstep(.62,.36,fi)*.9); cTen = mix(cTen, C(.40,.26,.31), dark*.55);
  vec3 cMet = mix(C(.13,.135,.16), C(.24,.235,.25), sat(curve*1.6)*.8 + smoothstep(.62,.75,sc)*.35)*(1.-.7*seam);
  cMet = mix(cMet, C(.30,.17,.14), smoothstep(.58,.72,mid+.12*(1.-ao))*.25);
  if (slot > .5) { // ordered textures, if they have come: one layer a stuff
    vec2 uv = vec2(vPos.x, abs(N0.y)>.7 ? vPos.z : vPos.y)*.35;
    cSkin *= texture(painted, vec3(uv,0.)).rgb*2.; cWet *= texture(painted, vec3(uv,1.)).rgb*2.; cBone *= texture(painted, vec3(uv,2.)).rgb*2.; cTen *= texture(painted, vec3(uv,3.)).rgb*2.; cMet *= texture(painted, vec3(uv,4.)).rgb*2.;
  }
  vec3 base = cSkin*skin + cWet*wet + cBone*bone + cTen*ten + cMet*metal;
  base *= mix(vec3(1.), vec3(.55,.40,.46), vState.z);                       // a wound greys and darkens
  float flesh = 1.-metal, live = skin + wet + ten*.7 + bone*.15;

  // ---- how it shines
  float rough = skin*(.50 - .10*dark + .16*(po-.4)) + wet*.26 + bone*(.46+.2*(fi-.5)) + ten*.36 + metal*(.30+.35*(sc-.35)+.2*sat(1.-ao));
  rough = clamp(rough, .12, .9);
  float gloss = (skin*(.34+.30*dark) + wet*1. + ten*.6 + bone*.22 + metal*.10)*(.35+.9*smoothstep(.34,.60,fine*.5+mid*.5));
  float nv = sat(dot(N,V));
  vec3 oil = .5+.5*cos(6.283*(vec3(.02,.36,.62) + nv*1.25 + mid*1.3));
  vec3 f0 = mix(vec3(.035), mix(vec3(.30,.31,.34), oil*.46+.10, .42), metal);

  float sh = shade(vW, N0), kl = dot(N,keyDir), rl = dot(N,rimDir);
  vec3 wrap = mix(vec3(.10), vec3(.52,.24,.20), live);
  vec3 kd = clamp((vec3(kl)+wrap)/(1.+wrap),0.,1.); kd *= kd*.35+.65;
  vec3 shc = mix(vec3(sh), pow(vec3(sh), vec3(.55,1.,1.05)), live);
  vec3 aoc = pow(vec3(ao), mix(vec3(1.25), vec3(.95,1.5,1.4), live));
  vec3 rd = clamp((vec3(rl)+wrap*.6)/(1.+wrap*.6),0.,1.);
  vec3 lit = KEY*kd*shc*mix(vec3(1.),aoc,.45)*.34*3.1416*.33 + RIM*rd*aoc*.22 + amb(N)*aoc*.95;
  vec3 col = base*lit*(1.-metal*.55);

  // light that comes through
  float t = thin*thin*live;
  vec3 through = mix(C(.98,.42,.36), C(.80,.34,.52), dark);
  float k1 = pow(sat(dot(V, -normalize(rimDir+N0*.35))), 2.5), k2 = pow(sat(dot(V,-normalize(keyDir+N0*.35))),2.);
  col += through*base*t*(RIM.b*.9*(k1+.18) + KEY*(k2*.8+.10*sh))*(.45+.55*ao)*.62;

  // highlights: the stuff's own, then the wet over it
  vec3 R = reflect(-V,N), Nw = normalize(mix(N,N0,.55)), Rw = reflect(-V,Nw);
  float so = sat(ao*1.15); so *= so;
  col += (spec(N,V,keyDir,rough,f0)*KEY*sh + spec(N,V,rimDir,rough,f0)*RIM*so) * .9;
  col += room(R,rough)*fres(f0,nv,rough)*so*mix(.75,1.15,metal);
  float gr = .17;
  col += gloss*((spec(Nw,V,keyDir,gr,vec3(.04))*KEY*sh*.8 + spec(Nw,V,rimDir,gr,vec3(.04))*RIM*so*.7) + room(Rw,gr)*fres(vec3(.035),dot(Nw,V),gr)*so*.95);

  // ---- light of her own
  float run = pow(.5+.5*sin(vPos.x*.75 + time*1.15), 14.);
  vec3 ember = mix(C(.62,1.,.86), C(.70,.80,1.), smoothstep(.3,.7,big));
  float gl = glow*(.75+.25*sin(time*1.3+vPos.x*4.)) ;
  col += ember*gl*gl*2.1*(.35+.65*pow(nv,1.4)) + ember*glow*.12;
  col += ember*run*(vein*.55+.05)*(.25+thin)*skin*.35;
  float li = vState.y; col += li*(C(.70,1.,.92)*(.10+.65*pow(1.-nv,2.2)) + base*.35);
  col += vState.w*C(1.,.97,.90)*(.35+.9*pow(1.-nv,2.));
  #ifdef SHEET
  float vv = smoothstep(.18,.55, texture(cords, vPos*.23).a);
  float a = mix(.60,.97, sat(vv*.8 + pow(1.-nv,2.)*.6)) * smoothstep(.0,.30, vBake.x*1.2 - .5 + (fine-.5)*.25);
  col = mix(col, col*C(.45,.12,.2)*1.2, vv*.55);
  outColor = vec4(film(col)*a, a);
  #else
  outColor = vec4(film(col), 1.);
  #endif
}`;

const CRATE_V = /* glsl */ `
in vec3 tint; in vec4 tag; in vec2 uv2; in float face;
${MOVE}
out vec3 vL, vW, vN, vT; out vec4 vTag; out vec2 vUv; flat out float vFace; out vec4 vState;
void main(){
  int part = int(tag.y+.5); vec4 st = texelFetch(states, ivec2(part,0), 0), root = texelFetch(states, ivec2(part,1), 0);
  vec4 w = instanceMatrix*vec4(position,1.); vec3 p = w.xyz;
  if (part>0) p = mix(root.xyz, p, st.x);
  p = whole(p);
  vL = position; vW = p; vN = normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))); vT = tint; vTag = tag; vUv = uv2; vFace = face; vState = part>0?st:vec4(0.);
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const CRATE_F = /* glsl */ `
${COMMON}
uniform sampler3D cloud, pores; uniform sampler2D letters;
in vec3 vL, vW, vN, vT; in vec4 vTag; in vec2 vUv; flat in float vFace; in vec4 vState; out vec4 outColor;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW), s = vL*vec3(1.85,.41,.4) + vTag.z*17.;
  float big = texture(cloud, s*.16).a, mid = texture(cloud, s*.7).a, fine = texture(cloud, s*2.6).a, run = texture(cloud, vec3(s.x*2.4, s.y*.12, s.z*2.4)).a;
  vec3 e = abs(vL); float edge = smoothstep(.93,1.,max(min(max(e.x*1.0,e.y),max(e.y,e.z)),min(e.x+.03,e.z)));
  vec3 paint = vT*(.80+.4*big);
  paint = mix(paint, vec3(dot(paint,vec3(.33)))*1.35+.02, .22+.25*mid);                                   // sun and years
  // letters on the long sides
  float ink = 0.;
  if (vFace > .5) { vec2 u = vUv; vec4 L = texture(letters, vec2(u.x, (floor(vTag.w*7.99)+u.y)/8.)); ink = L.a*(.55+.45*smoothstep(.36,.46,mid+.1)); paint = mix(paint, C(.90,.88,.82), ink*.82); }
  float chip = smoothstep(.60,.66, mid*.5+fine*.42+edge*.16), rust = smoothstep(.52,.70, run*.75+edge*.10+.16*smoothstep(.2,1.,vL.y));
  vec3 steel = mix(C(.36,.22,.17), C(.24,.17,.16), fine);
  vec3 base = mix(paint, steel, sat(chip*.9 + rust*.42));
  float grime = smoothstep(.2,1.,-vL.y)*.45 + smoothstep(.45,.75,big)*.35; base = mix(base, C(.20,.17,.19), grime*.6);
  // slime where she holds it
  float slime = smoothstep(.55,.62, big*.6+mid*.3+smoothstep(.3,1.1,-vL.y)*.18); base = mix(base, base*C(.80,.52,.58), slime*.8);
  base *= mix(1.,.62,tone);
  float rough = mix(mix(.42,.78,chip+rust*.4), .16, slime*.8), nv=sat(dot(N,V));
  float sh = shade(vW,N), ao = .62+.38*smoothstep(-1.1,.6,vL.y) ;
  vec3 col = base*(KEY*sat(dot(N,keyDir))*sh*.355 + RIM*sat(dot(N,rimDir))*.2*ao + amb(N)*ao*.85);
  col += spec(N,V,keyDir,rough,vec3(.045))*KEY*sh + spec(N,V,rimDir,rough,vec3(.045))*RIM*.6 + room(reflect(-V,N),rough)*fres(vec3(.04),nv,rough)*ao*.9;
  col += vState.y*C(.70,1.,.92)*(.08+.5*pow(1.-nv,2.));
  outColor = vec4(film(col),1.);
}`;

const DEPTH_F = /* glsl */ `precision highp float; out vec4 c; void main(){ c = vec4(1.); }`;

export type Shared = Record<string, THREE.IUniform>;
export type Looks = { flesh: THREE.ShaderMaterial; sheet: THREE.ShaderMaterial; crate: THREE.ShaderMaterial; fleshDepth: THREE.ShaderMaterial; crateDepth: THREE.ShaderMaterial };
export function looks(u: Shared): Looks {
  const m = (vertexShader: string, fragmentShader: string, more: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader, fragmentShader, ...more });
  return {
    flesh: m(VERT, FLESH), crate: m(CRATE_V, CRATE_F),
    sheet: m(VERT, FLESH, { defines: { SHEET: 1 }, side: THREE.DoubleSide, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
    fleshDepth: m(VERT, DEPTH_F, { side: THREE.DoubleSide }), crateDepth: m(CRATE_V, DEPTH_F, { side: THREE.DoubleSide }),
  };
}

/** The writing on the crates: eight lines of it, worn. */
export function letters(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const x = c.getContext('2d')!; x.clearRect(0, 0, 1024, 1024); x.fillStyle = '#fff'; x.textBaseline = 'middle';
  const words = ['VIVISTON', 'KESTREL', 'LOW TIDE', 'MERIDIAN', 'HOLM & DAUGHTERS', 'SALT ROAD', '', 'NINE LANTERNS'];
  words.forEach((w, i) => {
    const y = i * 128 + 64;
    x.font = '700 62px "Arial Narrow", Arial, sans-serif'; x.fillText(w, 60, y, 520);
    x.font = '600 30px "Courier New", monospace'; const n = String((i * 7919 + 40213) % 1000000).padStart(6, '0'); x.fillText(`VVS ${n} ${i}`, 700, y - 34); x.fillText('22G1', 700, y + 2);
    x.font = '500 17px Arial'; x.fillText('MAX GR 30 480 KG', 700, y + 30); x.fillText('TARE 2 230 KG', 700, y + 48);
  });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.flipY = false; t.premultiplyAlpha = false; return t;
}

/** A container, 2 by 2 by 2 before it is scaled: folded steel sides between posts and rails, doors at one end. */
export function crateShape(): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], face: number[] = [], idx: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], f = 0, uvs?: number[]) => {
    const u = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!], v = [d[0]! - a[0]!, d[1]! - a[1]!, d[2]! - a[2]!], n = [u[1]! * v[2]! - u[2]! * v[1]!, u[2]! * v[0]! - u[0]! * v[2]!, u[0]! * v[1]! - u[1]! * v[0]!];
    const i = pos.length / 3; pos.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) { nor.push(...n); face.push(f); } uv.push(...(uvs ?? [0, 0, 0, 0, 0, 0, 0, 0])); idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]); quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]); quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  };
  // folds along the sides and the roof
  const folds = 22, X0 = -0.965, X1 = 0.965, Y = 0.86, deep = 0.1, prof: [number, number][] = [];
  for (let i = 0; i < folds; i++) { const p = (X1 - X0) / folds, x = X0 + i * p; prof.push([x, 0], [x + p * 0.3, 0], [x + p * 0.5, 1], [x + p * 0.8, 1]); }
  prof.push([X1, 0]);
  for (let i = 0; i < prof.length - 1; i++) {
    const [a, d] = prof[i]!, [b, e] = prof[i + 1]!, za = 0.97 - deep * d, zb = 0.97 - deep * e, U = (v: number) => (v + 1) / 2;
    quad([a, -Y, za], [b, -Y, zb], [b, Y, zb], [a, Y, za], 1, [U(a), 1, U(b), 1, U(b), 0, U(a), 0]);
    quad([b, -Y, -zb], [a, -Y, -za], [a, Y, -za], [b, Y, -zb], 1, [1 - U(b), 1, 1 - U(a), 1, 1 - U(a), 0, 1 - U(b), 0]);
    quad([a, za, Y], [b, zb, Y], [b, zb, -Y], [a, za, -Y]);
  }
  box(-0.965, 0.965, -1, -0.9, -0.9, 0.9); box(-0.985, -0.965, -0.9, 0.9, -0.9, 0.9); box(0.965, 0.98, -0.9, 0.9, -0.9, 0.9);
  for (const y of [-1, 0.86]) for (const z of [-1, 0.86]) box(-1, 1, y, y + 0.14, z, z + 0.14);
  for (const x of [-1, 0.965]) for (const z of [-1, 0.86]) box(x, x + 0.035, -1, 1, z, z + 0.14);
  for (const x of [-1, 0.965]) for (const y of [-1, 0.86]) box(x, x + 0.035, y, y + 0.14, -1, 1);
  for (const x of [-1.012, 0.955]) for (const y of [-1.03, 0.8]) for (const z of [-1.03, 0.8]) box(x, x + 0.057, y, y + 0.23, z, z + 0.23);
  for (const z of [-0.55, -0.2, 0.2, 0.55]) box(-1.0, -0.985, -0.9, 0.9, z - 0.03, z + 0.03);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv2', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('face', new THREE.Float32BufferAttribute(face, 1)); g.setIndex(idx);
  return g;
}
export const PAINTS = ['#a8433c', '#3f6f8c', '#5d8a78', '#cfc6b0', '#c2a24a', '#7d8790', '#b06f7c', '#41597d', '#8fa9a4', '#d9d3c4', '#6f5a78'];
