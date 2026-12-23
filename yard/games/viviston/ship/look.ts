// How her surface takes the light: wet skin with light coming through where it is thin, bone, tendon, membrane, black metal with an oil sheen,
// and the painted steel of the crates. One set of lights for all, fixed to the eye, so that she is well lit from every side.
import * as THREE from 'three';

const COMMON = /* glsl */ `
precision highp float; precision highp sampler3D;
uniform float time, tone, spot; uniform vec3 keyDir, rimDir, eye, up;
uniform sampler2D shadowMap; uniform mat4 shadowMat; uniform float shadowOn, grain; uniform int reads;
#define C(r,g,b) pow(vec3(r,g,b), vec3(2.2))
float sat(float v){ return clamp(v,0.,1.); }
float shade(vec3 w, vec3 n){
  if (shadowOn < .5) return 1.;
  vec4 s = shadowMat*vec4(w + n*.05,1.); vec3 p = s.xyz/s.w*.5+.5;
  if (p.x<.0||p.x>1.||p.y<0.||p.y>1.) return 1.;
  float o=0., wide=.0032, a = 6.283*fract(52.9829*fract(dot(floor(gl_FragCoord.xy), vec2(.06711,.00584))));
  // the further off what throws the shadow, the softer its edge
  if (reads > 4) { float off = 0., m = 0.; for (int i=0;i<6;i++){ float r = sqrt((float(i)+.5)/6.)*.011, t = a*1.7 + float(i)*2.4, z = p.z-.002-texture(shadowMap, p.xy+vec2(cos(t),sin(t))*r).r; if (z > 0.) { off += z; m += 1.; } } if (m > 0.) wide = clamp(.0016 + off/m*.10, .0016, .011); }
  for (int i=0;i<16;i++){ if (i >= reads) break; float r = sqrt((float(i)+.5)/float(reads))*wide, t = a + float(i)*2.4; o += step(p.z-.0010-wide*.35, texture(shadowMap, p.xy+vec2(cos(t),sin(t))*r).r); }
  return o/float(reads);
}
// a dark room with four long tubes of light in it: one over her, one behind, one low before her, and a sea-green one under
vec3 room(vec3 r, float rough){
  vec3 side = normalize(cross(up, eye)), q = r - side*dot(r, side); float x = dot(r, side), w = .0035 + rough*rough*.55, l = length(q)+1e-4;
  // each lies along her: how far r is from its plane, softer the rougher; its ends, and the gap between its two tubes
  vec4 s = vec4(dot(q, up*.88+eye*.47), dot(q, up*.57-eye*.82), dot(q, up*.26+eye*.966), dot(q, -up*.62+eye*.78))/l;
  s = exp((s-1.)/w)*sqrt(.0035/w)*smoothstep(1.,.80-rough*.4,abs(x))*mix(1., smoothstep(.0,.035+rough*.25,abs(x-.12)), .8-min(.8,rough*1.6));
  vec3 base = mix(C(.10,.11,.15), C(.30,.36,.42), .5+.5*dot(r,up));
  return base*.55 + vec3(1.,.97,.92)*s.x*10. + vec3(.50,.80,1.)*s.y*9. + vec3(.86,.94,1.)*s.z*1.7 + vec3(.22,.62,.56)*s.w*2.8;
}
vec3 amb(vec3 n){ float h = .5+.5*dot(n,up); return mix(C(.25,.24,.34), C(.50,.57,.66), h)*.80 + C(.35,.55,.62)*.35*pow(sat(-dot(n,eye)*.5+.5),2.); }
float D(float nh, float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(3.1416*d*d); }
float G(float nl, float nv, float a){ float k=a*.5; return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); }
vec3 spec(vec3 n, vec3 v, vec3 l, float rough, vec3 f0){
  vec3 h = normalize(l+v); float nl=sat(dot(n,l)), nv=sat(dot(n,v))+1e-3, a=max(.0025,rough*rough);
  return (f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.))*D(sat(dot(n,h)),a)*G(nl,nv,a)*nl;
}
vec3 fres(vec3 f0, float nv, float rough){ return f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-sat(nv),5.); }
vec3 film(vec3 x){ x*=.92; vec3 y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(y,0.,1.), vec3(1./2.2)); }
const vec3 KEY = vec3(1.,.96,.91)*2.75; const vec3 RIM = vec3(.36,.82,.92)*4.6;
vec3 bend(vec3 n, vec3 w, vec2 dh){
  vec3 dx=dFdx(w), dy=dFdy(w), r1=cross(dy,n), r2=cross(n,dx); float det=dot(dx,r1);
  return normalize(abs(det)*n - sign(det)*(dh.x*r1+dh.y*r2));
}
`;

/** A wound is a slanting slit with pointed ends. Both the skin that parts and the hollow under it (hole, below) go by this one measure of it. */
const GASH = /* glsl */ `
uniform vec4 wounds[5]; uniform vec3 woundOut[5];
void slot4(int i, out vec3 X, out vec3 T, out vec3 A, out vec2 half2, out float slant){
  A = woundOut[i]; X = normalize(vec3(1.,0.,0.) - A*A.x); T = cross(A, X); float w = wounds[i].w;
  half2 = vec2(.035+.25*w, .13+.40*w); slant = float(i)==1. ? -.30 : float(i)==3. ? -.15 : float(i)==2. ? .55 : .38;
}
// 1 at the edge of it, 0 in the middle; big far away. The sides of her are alike, so one table serves both
float gash(vec3 p, int i, out vec3 away){
  vec4 w = wounds[i]; away = vec3(0.); if (w.w < .015) return 9.;
  float side = p.z < 0. ? -1. : 1.; p.z = abs(p.z);
  vec3 X,T,A; vec2 h; float sl; slot4(i,X,T,A,h,sl); vec3 d = p - w.xyz; away = A*vec3(1.,1.,side);
  float v = dot(d,T), u = dot(d,X) + v*sl; vec2 k = vec2(u,v)/h;
  return sqrt(k.x*k.x+.0025) + k.y*k.y + max(0., abs(dot(d,A)) - .42)*8.;
}
// how far the lips stand up round it
float lips(float k, float w){ return (smoothstep(.55,1.18,k)*smoothstep(2.7,1.25,k))*(.030+.10*w); }
`;

/** Her mouth: `jaw` its corner and how far it is open, in radians, `lips` the line her lips meet on, from the front of it back to that corner. */
const JAW = /* glsl */ `
uniform vec4 jaw; uniform vec2 lips8[8];
float lipAt(float x){ float t = clamp((lips8[0].x-x)/(lips8[0].x-lips8[7].x),0.,1.)*7.; int i = int(min(floor(t),6.)); return mix(lips8[i].y, lips8[i+1].y, t-float(i)); }
`;

const MOVE = /* glsl */ `
uniform sampler2D states; uniform float time, breathe; uniform vec4 blow; uniform float blowT, spot, beatT; uniform vec4 dents[3];
${GASH}
${JAW}
// one beat of her tail: she draws it back, strikes, and it swings out. The end of it comes after the root, and her head hardly knows (the same in now3, index.ts)
float swell(float t, float a, float b){ return t<=a || t>=b ? 0. : .5-.5*cos(6.2832*(t-a)/(b-a)); }
float stroke(float t){ return swell(t,.32,1.10) - .30*swell(t,0.,.55) - .26*swell(t,.86,1.75); }
float aft(float x){ return clamp((1.6-x)/6.6, 0., 1.1); }
vec3 beaten(vec3 p){ float k = aft(p.x), s = stroke(beatT-.24*k)*k*k; return vec3(p.x+.09*swell(beatT,.5,2.1), p.y+.62*stroke(beatT-.10-.24*k)*k*k, p.z+1.9*s); }
/** The light goes round with the bend. */
vec3 leant(vec3 p, vec3 n){ vec3 d = (beaten(p+vec3(.05,0.,0.))-beaten(p))/.05; return normalize(vec3(n.x-d.y*n.y-d.z*n.z, n.y, n.z)); }
// the whole of her: a slow bend that runs from bow to stern, and what a blow does to it
vec3 whole(vec3 p){
  if (beatT < 2.4) p = beaten(p);
  p.y += .055*sin(p.x*.34 - time*.55)*breathe; p.z += .04*sin(p.x*.27 - time*.42+1.)*breathe;
  float d = distance(p, blow.xyz), a = blow.w*exp(-blowT*3.2);
  p += normalize(p-blow.xyz+1e-3)*a*.16*sin(d*3.2-blowT*16.)*exp(-d*.55);
  p.x -= a*.12*sin(blowT*9.);
  // where a blow has pressed her back in, and the push that runs from there to both ends of her (struck.ts)
  float at = p.x; for (int i=0;i<3;i++) { float e = (at-dents[i].x-dents[i].w)*dents[i].z, f = (at-dents[i].x+dents[i].w)*dents[i].z; p.y -= .5*dents[i].y*(exp(-e*e)+exp(-f*f)); }
  return p;
}
`;

const VERT = /* glsl */ `
in vec4 mat; in vec4 bake; in vec4 anim; in vec3 q; in float made;
${MOVE}
out vec3 vPos, vW, vQ; centroid out vec3 vN; out vec4 vMat, vBake, vState; out float vAnimZ, vGone, vMine, vRaw;
void main(){
  vAnimZ = anim.z;
  vec3 p = position, n = normalize(normal);
  int part = int(anim.w*255.+.5); float own = anim.y, u = anim.x;
  vec4 st = texelFetch(states, ivec2(part,0), 0), root = texelFetch(states, ivec2(part,1), 0), push = texelFetch(states, ivec2(part,2), 0);
  float away0 = 0., raw = 0., open1 = .85;
  if (part > 0) {
    vec4 lid = texelFetch(states, ivec2(part,3), 0), age = texelFetch(states, ivec2(part,5), 0); vec3 d = p-root.xyz;
    if (made > .5 && age.z > .5) { // metal comes in out of the dark, turning, and seats
      float k = 1.-age.y, a = k*2.3; vec3 ax = normalize(cross(lid.xyz, vec3(.3,.2,1.)) + 1e-4), from = normalize(lid.xyz*.55 + vec3(.35,.75,.55*sign(lid.z+.01)));
      d *= smoothstep(0.,.14,age.y); d = d*cos(a) + cross(ax,d)*sin(a) + ax*dot(ax,d)*(1.-cos(a)); n = n*cos(a) + cross(ax,n)*sin(a) + ax*dot(ax,n)*(1.-cos(a)); p = root.xyz + d + from*k*(.4+.6*k)*6.;
    } else if (st.x < 1. || age.x < 2.2) {
      // what is not there yet lies flat on her, like a lid over the place it grows from: it starts as her old skin, swells out of it a little too far,
      // the near end first, and settles; till it has healed it is raw
      float far = clamp(length(d)/max(root.w,.1), 0., 1.), g = st.x;
      #ifdef SHEET
      g = clamp((g-.36)/.64, 0., 1.);
      #endif
      float u1 = clamp(g*1.7 - far*.7, 0., 1.), e = u1 >= 1. ? 1. : 1. - exp(-6.5*u1)*cos(8.*u1), o1 = age.x < 2.2 ? own : smoothstep(.5,.95,own), k = mix(1., e, o1); vec3 l = d - lid.xyz*dot(d,lid.xyz);   // what only folds away leaves the swelling it came out of
      p = mix(root.xyz + l/max(1., length(l)/lid.w) - lid.xyz*(age.x < 2.2 ? 0. : .45), p, k); if (age.x < 2.2) n = normalize(mix(lid.xyz, n, clamp(k,.03,1.))); away0 = own*(1.-smoothstep(.1,.6,e)); if (age.x >= 2.2) { away0 = smoothstep(.2,.5,own)*(1.-smoothstep(.1,.6,e)); open1 = .10; }   // folded away, it is a shut fold with no light in it
      raw = own*smoothstep(.04,.3,u1)*(1.-smoothstep(.95,2.05, age.x - far*.12));
    }
    p = mix(p, root.xyz, st.z*.22*own);
    vec4 tip = texelFetch(states, ivec2(part,4), 0);
    if (tip.w > 0.) { float f = smoothstep(.62,1.,u)*tip.w*own; vec3 c = tip.xyz + vec3(0.,-.10,0.); vec3 e = p - c; p = mix(p, c + e*vec3(.62,.40,.62) + vec3(0.,.05,0.)*f, f*.8); }   // the fingers close
    p += push.xyz*own*(tip.w > 0. ? pow(smoothstep(0.,.72,u),1.15) : mix(1., pow(u,1.3), push.w));
  }
  float metal0 = mat.w;
  #ifndef SHEET
  for (int i=0;i<5;i++){ vec3 away; float k = gash(position, i, away); p += away*lips(k, wounds[i].w)*(1.-metal0); }
  #endif
  float metal = mat.w, soft = (1.-metal)*(1.-mat.y*.9);
  // breath: a swell that runs along her; the free ends drift
  float b = sin(p.x*.62 + time*.95); b = b*.5+.5; b *= b;
  p += n*soft*breathe*(.022*b + .035*u*sin(time*1.1+p.x*2.)*step(.05,u)*mat.x);
  float f = u*u*breathe; vec3 ph = vec3(p.x*.9, p.x*.7+2., p.z*.9+4.);
  p += f*.20*vec3(sin(time*.62+ph.x), .8*sin(time*.81+ph.y), sin(time*.53+ph.z));
  #ifdef SHEET
  p += n*u*breathe*.16*sin(time*1.7 + p.x*3.1 + p.y*2.3);
  #endif
  // what lies under her lips goes down about the corner of her mouth
  if (jaw.z > 0.) { float a = -jaw.z*smoothstep(.05,-.05,position.y-lipAt(position.x))*smoothstep(jaw.x-1.6,jaw.x+.8,position.x), c = cos(a), s = sin(a); vec2 d = p.xy-jaw.xy; p.xy = jaw.xy + vec2(d.x*c-d.y*s, d.x*s+d.y*c); n.xy = vec2(n.x*c-n.y*s, n.x*s+n.y*c); }
  if (beatT < 2.4) n = leant(p, n);
  p = whole(p);
  vPos = position; vW = p; vN = n; vQ = q; vMat = mix(mat, vec4(.1,0.,0.,0.), away0); vBake = mix(bake, vec4(open1,.1,.5,0.), away0); vGone = away0; vRaw = raw; vMine = spot < .5 ? 1. : float(part) == spot ? own : 0.; vState = vec4(u, st.y, st.z, st.w)*vec4(1.,own,own,own);
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;

// One part by itself, for its card (`still`): all of it, and of her what lies within `alone.w` of it and no deeper than its foot.
const ALONE = /* glsl */ `uniform vec4 alone, aloneEnds; uniform vec3 aloneOut;
float kept(float rag){ if (alone.w <= 0.) return 1.; vec3 d = vPos - alone.xyz; float n = dot(d, aloneOut); float side = length(d-n*aloneOut)/alone.w, end = 1.-smoothstep(.90,1.04, distance(vPos, aloneEnds.xyz)/aloneEnds.w + rag*.6); if (aloneOut.y > .7 && d.y < -.31) return 0.; if (vMine > .12) return end*max(smoothstep(-.42,-.34, n)*(1.-smoothstep(.9,1.,side)), smoothstep(.1,.2,n)); return end* (1.-smoothstep(.80,1., side + rag))*smoothstep(-.06,.10,n); }`;
const FLESH = /* glsl */ `
${COMMON}
uniform sampler3D pores, cords, cloud; uniform mediump sampler2DArray painted;
in vec3 vPos, vW, vQ; centroid in vec3 vN; in vec4 vMat, vBake, vState; in float vAnimZ, vGone, vMine, vRaw; out vec4 outColor;
${ALONE}
${GASH}
vec2 dh;
float g(sampler3D t, vec3 c, float amp){ vec4 s=texture(t,c); vec3 e=(s.rgb*2.-1.)*8.*amp; dh += vec2(dot(e,dFdx(c)), dot(e,dFdy(c))); return s.a; }
// waves in a surface that fade before they are finer than the picture
float wave(float x, float amp){ float w = fwidth(x), k = amp/(1.+w*w*.6); float d = cos(x)*k; dh += vec2(dFdx(x),dFdy(x))*d; return .5+.5*sin(x)/(1.+w*w*.6); }
// what is not looked at stands back in the dark
vec4 last(vec3 col){ return vec4(film(alone.w > 0. ? col*1.2 : mix(vec3(dot(col,vec3(.3,.5,.2)))*C(.50,.62,.72)*.62, col*(spot > .5 ? 1.12 : 1.), smoothstep(.15,.7,vMine))), 1.); }

#ifndef SHEET
// what is made and not grown, by its ink (tools.ts): 0 forged iron, 1 the Court's dark block, 2 a sleeve of ours, 3 the Court's pale plate, 4 bright steel,
// 5 a pale hollow spar, 6 a black vane, 7 glass with something green behind it, 8 brass
vec4 made0(vec3 N0, vec3 V, float big, float mid, float fine, float ao){
  int stuff = int(floor(vAnimZ*8.+.5)); float glow = vBake.w, curve = vBake.z*2.-1., rough, sheen = 0.; vec3 base, f0, ember = mix(vec3(1.,.36,.08), vec3(1.,.8,.6), .5*glow*glow); dh = vec2(0.);
  float sc = fine; if (grain > .5) { vec3 k = vPos*.55, an = abs(N0); vec4 p = texture(painted, vec3(an.z > an.y ? k.xy : k.xz, 4.)); sc = mix(fine, p.b, .6); }
  if (stuff == 2) { // faded orange webbing wound round and round, and grey where it is worn
    float w = wave(vQ.x*92.+atan(vQ.y,vQ.z), .0060), worn = smoothstep(.46,.66,mid*.6+fine*.4); base = mix(C(.72,.36,.17), C(.50,.44,.40), worn)*(.45+.65*w)*(.75+.5*fine); f0 = vec3(.03); rough = .85;
  } else if (stuff == 6) { // black, with nothing on it but its edge
    wave(vQ.y*40., .006); base = vec3(.006,.0065,.008); f0 = vec3(.015); rough = .60; sheen = .8; if (alone.w > 0.) { base = C(.17,.18,.205); sheen = 1.2; }
  } else if (stuff == 1) { // one piece, as it was cast: no seam, no wear
    base = C(.150,.165,.185)*(.92+.16*mid); f0 = vec3(.045); rough = .42; sheen = 1.1; if (alone.w > 0.) { base *= 2.3; sheen = 1.2; } ember = vec3(1.,.74,.33);
  } else if (stuff == 3) {
    base = C(.70,.69,.66)*(.93+.14*mid); f0 = vec3(.22); rough = .38; ember = vec3(1.,.74,.33);
  } else if (stuff == 5) { // light as a bird's bone, scraped along its length, a dull red worn into it here and there
    float l = wave(vQ.y*58.+vQ.z*31., .0025); base = mix(C(.80,.755,.655), C(.60,.545,.46), smoothstep(.45,.70,mid*.6+fine*.4))*(.88+.14*l); base = mix(base, C(.46,.15,.11), smoothstep(.60,.70,big*.55+mid*.45)*.8); f0 = vec3(.045); rough = .52;
  } else if (stuff == 7) {
    float in0 = pow(sat(dot(N0,V)),2.2), leaf = smoothstep(.38,.66,mid*.55+fine*.45); base = mix(C(.05,.09,.08), C(.17,.27,.13), in0*(.25+.75*leaf)); f0 = vec3(.09); rough = .10; ember = vec3(.13,.34,.09)*in0*(.12+1.1*leaf);
  } else {
    vec3 seams = abs(fract(vQ*vec3(3.1,2.6,2.6)+.5)-.5)/vec3(3.1,2.6,2.6); float seam = stuff != 8 ? 0. : smoothstep(.012,.004,seams.x); dh += vec2(dFdx(seam),dFdy(seam))*-.006;
    float worn = smoothstep(.34,.62,mid*.6+fine*.4);
    // scorched black, rust at the edge of the black, and grey where it has rubbed
    float burnt = smoothstep(.42,.58, big*.5+mid*.5); base = mix(C(.30,.285,.27), C(.115,.105,.10), burnt); base = mix(base, C(.36,.20,.12), smoothstep(.10,.0,abs(burnt-.45))*.55*smoothstep(.4,.6,fine)); base += C(.30,.29,.28)*smoothstep(.62,.75,sc)*.35; base *= 1.-.7*seam; f0 = vec3(.16,.155,.15); rough = .46+.35*(sc-.35)+.2*sat(1.-ao);
    if (stuff == 4) { base = mix(C(.62,.63,.64), C(.38,.38,.40), smoothstep(.55,.75,sc)); f0 = vec3(.62,.63,.64); rough = .20+.14*mid; }
    if (stuff == 8) { base = mix(C(.58,.44,.27), C(.28,.20,.13), worn); f0 = mix(vec3(.55,.40,.24), vec3(.20,.14,.09), worn); rough = .30+.30*worn; }
  }
  rough = clamp(rough,.10,.9); base *= mix(vec3(1.),vec3(.6,.5,.5),vState.z);
  vec3 N = bend(N0, vW, dh); float nv = sat(max(dot(N,V), .7*fwidth(dot(N0,V)))), kl = dot(N,keyDir), rl = dot(N,rimDir), sh = shade(vW,N0), lit = sat(kl)*sh, so = sat(ao*1.15), bright = stuff == 4 || stuff == 8 ? .60 : stuff == 0 ? 1.7 : stuff == 1 ? 1.25 : 1.; so *= so;
  vec3 col = base*bright*(KEY*lit*.355 + RIM*sat(rl)*.2*ao + amb(N)*ao*.85);
  col += (spec(N,V,keyDir,rough,f0)*KEY*sh + spec(N,V,rimDir,rough,f0)*RIM*so*.8)*.9 + room(reflect(-V,N),rough)*fres(f0,nv,rough)*so*.8;
  col += sheen*pow(1.-nv,3.)*vec3(.10,.115,.14)*(lit*1.6+.12)*ao;
  col += ember*glow*glow*1.6;
  // pointed at: more of the light that is on it, and an edge; never a paint over it
  col = col*(1.+1.3*vState.y) + vState.y*C(.84,.90,1.)*(.006+.30*pow(1.-nv,3.)) + vState.w*C(1.,.93,.84)*(.18+.7*pow(1.-nv,2.));
  return last(col);
}
#endif
${JAW}
void main(){
  vec3 N0 = normalize(vN), V = normalize(cameraPosition - vW);
  #ifdef SHEET
  if (dot(N0,V) < 0.) N0 = -N0;
  #endif
  float ao = vBake.x, thin = vBake.y, curve = vBake.z*2.-1., glow = vBake.w, dark = tone;
  float big = texture(cloud, vPos*.055).a, mid = texture(cloud, vPos*.21+.3).a, fine = texture(cloud, vPos*.9).a;
  // edges between one stuff and another are ragged, not a gradient
  float rag = (fine-.5)*.7 + (mid-.5)*.3;
  float whole = kept((fine-.5)*.16 + (mid-.5)*.22); if (whole < .46) discard;
  #ifndef SHEET
  if (vMat.w + rag*.34 > .5) { outColor = made0(N0, V, big, mid, fine, ao); return; }
  #endif
  float metal = smoothstep(.40,.56, vMat.w + rag*.34);
  float bone = smoothstep(.36,.64, vMat.y + rag*.45)*(1.-metal), wet = smoothstep(.25,.75, vMat.x + rag*.5)*(1.-metal), ten = smoothstep(.25,.75, vMat.z + rag*.3)*(1.-metal);
  float skin = max(0., 1.-metal-bone-wet-ten); float sum = metal+bone+wet+ten+skin; metal/=sum; bone/=sum; wet/=sum; ten/=sum; skin/=sum;
  dh = vec2(0.);
  float ink = smoothstep(.35,.65,vAnimZ);
  float po = g(pores, vPos*.62, .0022*skin + .012*wet);
  bool fineGrain = grain > .5;
  float po2 = fineGrain ? g(pores, vPos*2.3, .0020*skin + .0014*bone) : .45;
  float wr = g(cloud, vec3(vPos.x*1.35, vPos.yz*.14), .030*skin*(.35+.65*dark));       // wrinkles that go round her as the ribs do
  // the painted surface of whichever stuff there is most of, laid on from the side and from above; along her, or along the limb
  float paint = .5;
  if (fineGrain) {
    // the slopes are taken before one place or the other is chosen, or a line of dots runs where they meet
    vec3 px = dFdx(vPos), py = dFdy(vPos), qx = dFdx(vQ), qy = dFdy(vQ), c = vPos; float limb = smoothstep(.04,.06,vState.x);
    float l = 0., m = skin*smoothstep(.0,.5,abs(limb-.5)*2.), k = .45, amp = .0032 + .0023*dark;
    if (limb > .5) { c = c.yxz; px = px.yxz; py = py.yxz; }
    if (wet > m) { l = 1.; m = wet; k = .6; amp = .008*(1.-ink*.7); }
    if (metal > m) { l = 4.; m = metal; k = .55; amp = .0012; }
    if (bone > m) { l = 2.; m = bone; k = .8; amp = .005; } if (ten > m) { l = 3.; m = ten; k = .9; amp = .010; }
    if (l > 1.5 && l < 3.5) { c = vQ; px = qx; py = qy; }
    vec3 an = abs(N0); if (limb > .5 && l < 1.5) an = an.yxz;
    float side = smoothstep(.35,.65, an.z/(an.y+an.z+1e-3)); m = smoothstep(.35,.8,m)*(1.-smoothstep(.70,.95,an.x)*(l < 1.5 || l > 3.5 ? 1. : 0.)); c *= k; px *= k; py *= k;
    vec3 a = textureGrad(painted, vec3(c.xy,l), px.xy, py.xy).rgb, b = textureGrad(painted, vec3(c.xz,l), px.xz, py.xz).rgb;
    vec2 e1 = (a.rg*2.-1.)*128.*amp*m*side, e2 = (b.rg*2.-1.)*128.*amp*m*(1.-side);
    dh += vec2(dot(e1,px.xy)+dot(e2,px.xz), dot(e1,py.xy)+dot(e2,py.xz)); paint = mix(.5, mix(b.b,a.b,side), m);
  }
  float fi = g(cloud, vec3(vQ.x*.16, vQ.yz*1.5), .020*ten + .010*bone + .006*wet + .015*skin);             // cords along a limb
  float ve = g(cords, vPos*.17 + vec3(.1,.4,.2), .012*skin*sat(thin+.35) + .02*wet);
  float sc = mix(fine, paint, .6);
  vec3 seams = abs(fract(vQ*vec3(3.1,2.6,2.6)+.5)-.5)/vec3(3.1,2.6,2.6);
  float seam = 0.;
  { float s1 = smoothstep(.012,.004, seams.x); seam = s1*metal; dh += vec2(dFdx(s1),dFdy(s1))*-.006*metal; }
  dh *= 1.-smoothstep(0.,.3,vGone);
  vec3 N = bend(N0, vW, dh);

  // ---- what colour it is
  float back = smoothstep(-.35,1.25, vPos.y + (mid-.5)*1.6 + (big-.5)*1.4 + N0.y*.5);
  vec3 pale = mix(C(.80,.775,.71), C(.735,.665,.655), smoothstep(.42,.62,big));
  pale = mix(pale, C(.47,.455,.535), sat(back*.85 + smoothstep(.5,.7,mid)*.35));
  float fleck = smoothstep(.52,.74,mid*.55+fine*.45);
  pale = mix(pale, C(.80,.76,.74), fleck*.35*back);                                                        // old pale scars on a dark back, as whales have
  vec3 grim = mix(C(.36,.35,.39), C(.31,.24,.29), smoothstep(.40,.62,big));
  grim = mix(grim, C(.12,.145,.175), back*.88);
  grim = mix(grim, C(.60,.56,.58), fleck*.4);
  vec3 cSkin = mix(pale, grim, smoothstep(.05,.95,dark))*(.90+.18*po)*(.90+.16*po2)*(.86+.28*wr)*(.62+.76*fi);
  cSkin = mix(cSkin, mix(C(.42,.27,.33), C(.17,.10,.16), dark), pow(sat((1.-ao)*1.25),1.3)*.9);
  float vein = smoothstep(.25,.62,ve);
  cSkin = mix(cSkin, mix(C(.36,.46,.55), C(.48,.18,.30), smoothstep(.4,.6,mid)), vein*(.10+.45*thin));
  vec3 cWet = mix(C(.50,.20,.27), C(.27,.11,.19), smoothstep(.35,.65,mid)); cWet = mix(cWet, C(.10,.24,.27), smoothstep(.46,.70,big+.3*(1.-ao))*.8); cWet = mix(cWet, C(.72,.46,.48), vein*.35 + po*.15); cWet = mix(cWet, vec3(dot(cWet,vec3(.3,.5,.2))), .30*dark); cWet *= mix(1.,.50,dark);
  cWet = mix(cWet, C(.035,.035,.05), ink*(1.-smoothstep(.6,.9,glow)));
  cSkin = mix(cSkin, mix(C(.10,.17,.10), C(.25,.35,.18), smoothstep(.30,.75,fine*.5+mid*.5))*(.75+.4*fi), ink);               // moss
  vec3 cBone = mix(C(.89,.86,.78), C(.62,.54,.49), sat((1.-ao)*1.1+(.5-fi)*.9)); float gum = 1.-smoothstep(.55,.99,vMat.y); cBone = mix(cBone, mix(C(.60,.46,.44), C(.22,.14,.18), dark), gum*.85); cBone = mix(cBone, C(.60,.58,.56), dark*.5); cBone = mix(cBone, C(.33,.31,.32), dark*.6*smoothstep(.42,.6,mid)); cBone *= .82+.3*po2; cBone = mix(cBone, C(.93,.92,.88)*(.88+.14*mid)*mix(1.,.82,dark), ink);
  vec3 cTen = mix(C(.86,.78,.72), C(.66,.44,.44), smoothstep(.62,.36,fi)*.9); cTen = mix(cTen, C(.27,.235,.28), dark*.85); cTen = mix(cTen, C(.085,.075,.085)*(.7+.6*po2), ink);
  vec3 cMet = mix(C(.105,.11,.13), C(.27,.265,.28), sat(curve*1.6)*.8 + smoothstep(.62,.75,sc)*.35)*(1.-.7*seam);
  cMet = mix(cMet, C(.30,.17,.14), smoothstep(.58,.72,mid+.12*(1.-ao))*.25);
  float mirror = smoothstep(.22,.40,vAnimZ)*(1.-smoothstep(.62,.80,vAnimZ)), brass = smoothstep(.62,.80,vAnimZ);
  float worn = smoothstep(.34,.62,mid*.6+fine*.4);   // brass that has been at sea: bright only where it is rubbed
  cMet = mix(cMet, mix(C(.66,.68,.70), C(.40,.41,.44), smoothstep(.55,.75,sc)), mirror); cMet = mix(cMet, mix(mix(C(.62,.47,.27), C(.30,.21,.13), worn), C(.19,.30,.27), smoothstep(.50,.72,(1.-ao)+.4*(fine-.35))*.75), brass);
  vec3 base = cSkin*skin + cWet*wet + cBone*bone + cTen*ten + cMet*metal;
  base *= mix(vec3(1.), mix(vec3(.62,.50,.54), vec3(1.38,1.42,1.40), paint), .26+.16*dark+.45*ten+.3*bone+.2*metal);
  base *= mix(vec3(1.), vec3(.55,.40,.46), vState.z);                       // a wound greys and darkens
  float young = vRaw*(1.-metal)*sat(1.15-bone*.5+(fine-.5)*.8); base = mix(base, mix(mix(C(.80,.52,.50), C(.56,.24,.28), smoothstep(.38,.64,mid*.5+fine*.5)), C(.38,.12,.20), vein*.55)*(.62+.6*fi)*(.85+.3*po2), young*.8); wet = max(wet, young*.9); skin *= 1.-young*.7; thin = max(thin, young*.45);   // new flesh
  float gore = 0., rim = 0.;
  #ifndef SHEET
  for (int i=0;i<5;i++){
    vec3 away; float k = gash(vPos, i, away); if (k > 4.) continue;
    k += ((fine-.5)*.34+(mid-.5)*.22)*smoothstep(.3,.9,k); if (k < 1. && metal < .5) discard;
    float e = smoothstep(1.55,1.,k); vec2 dk = vec2(dFdx(k),dFdy(k)); vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy,N0), r2 = cross(N0,dx); float det = dot(dx,r1);
    vec3 gk = sign(det)*(dk.x*r1+dk.y*r2)/max(1e-7,abs(det)); N = normalize(N - normalize(gk+1e-5)*e*e*1.15*(1.-metal));   // the edge rolls in
    gore = max(gore, smoothstep(1.42,1.03,k)); rim = max(rim, smoothstep(2.5,1.1,k));
  }
  #endif
  gore *= 1.-metal; rim *= 1.-metal; ao = mix(ao, 1., gore*.6);
  base = mix(base, C(.68,.42,.47)*(.85+.3*fi), rim*.62); base = mix(base, mix(C(.56,.25,.30), C(.78,.56,.57), smoothstep(.45,.7,fine)), gore*.9); wet = max(wet, gore); skin *= 1.-gore;
  float flesh = 1.-metal, live = skin + wet + ten*.7 + bone*.15;

  // ---- how it shines
  float rough = skin*(.50 - .10*dark + .16*(po-.4)) + wet*.26 + bone*(.46+.2*(fi-.5)) + ten*.36 + metal*(.30+.35*(sc-.35)+.2*sat(1.-ao));
  rough = mix(rough, .10+.12*mid, mirror*metal); rough = mix(rough, .24+.30*worn, brass*metal);
  rough = clamp(rough, .08, .9);
  float gloss = (skin*(.80+.15*dark) + wet*1.25 + ten*.8 + bone*.25 + metal*.10)*(.45+.8*smoothstep(.36,.58,fine*.4+mid*.6)); if (vGone > .2 && vBake.x < .5) gloss = 0.;
  // at her outline the light changes within one dot: it is taken for the whole of the dot, or a row of white specks runs along every edge
  float rimmed = .7*fwidth(dot(N0,V)), nv = sat(max(dot(N,V), rimmed));
  vec3 oil = .5+.5*cos(6.283*(vec3(.02,.30,.56) + nv*.9 + big*1.6));
  vec3 f0 = mix(vec3(.035), mix(vec3(.27,.28,.31), oil*.34+.10, .22), metal); f0 = mix(f0, vec3(.80,.82,.84), mirror*metal); f0 = mix(f0, mix(vec3(.70,.52,.30), vec3(.24,.17,.11), worn*.85), brass*metal);

  float sh = shade(vW, N0), kl = dot(N,keyDir), rl = dot(N,rimDir);
  vec3 wrap = mix(vec3(.10), vec3(.34,.24,.22), live);
  // light goes some way under the skin before it comes out, red the furthest: so red knows least of the small folds
  float kl0 = dot(N0,keyDir); vec3 under = mix(vec3(kl), vec3(mix(kl,kl0,.80), mix(kl,kl0,.40), mix(kl,kl0,.18)), live);
  vec3 kd = clamp((under+wrap)/(1.+wrap),0.,1.); kd *= kd*.35+.65;
  vec3 shc = mix(vec3(sh), pow(vec3(sh), vec3(.72,.98,1.02)), live);
  vec3 aoc = pow(vec3(ao), mix(vec3(1.25), vec3(1.35,1.6,1.5), live));
  vec3 rd = clamp((vec3(rl)+wrap*.6)/(1.+wrap*.6),0.,1.);
  vec3 lit = KEY*kd*shc*mix(vec3(1.),aoc,.45)*.34*3.1416*.33 + RIM*rd*aoc*.22 + amb(N)*aoc*.95;
  vec3 col = base*lit*(1.-metal*.55);

  // light that comes through
  float t = thin*thin*live;
  vec3 through = mix(C(1.,.78,.70), C(.62,.46,.56), dark);
  float k1 = pow(sat(dot(V, -normalize(rimDir+N0*.35))), 2.5), k2 = pow(sat(dot(V,-normalize(keyDir+N0*.35))),2.);
  col += through*base*t*(RIM.b*.9*(k1+.18) + KEY*(k2*.8+.10*sh))*(.45+.55*ao)*.62;

  // highlights: the stuff's own, then the wet over it
  vec3 R = reflect(-V,N), Nw = normalize(mix(N,N0,.78)), Rw = reflect(-V,Nw);
  float so = sat(ao*1.15); so *= so;
  col += (spec(N,V,keyDir,rough,f0)*KEY*sh + spec(N,V,rimDir,rough,f0)*RIM*so) * .9;
  col += room(R,rough)*fres(f0,nv,rough)*so*mix(.75,.8,metal);
  float gr = .145;
  col += gloss*((spec(Nw,V,keyDir,gr,vec3(.04))*KEY*sh*.8 + spec(Nw,V,rimDir,gr,vec3(.04))*RIM*so*.7) + room(Rw,gr)*fres(vec3(.05),max(dot(Nw,V),rimmed),gr)*so*1.15);

  // ---- light of her own
  float run = pow(.5+.5*sin(vPos.x*.75 + time*1.15), 14.);
  vec3 ember = mix(C(.62,1.,.86), C(.70,.80,1.), smoothstep(.3,.7,big));
  ember = mix(ember, .5+.5*cos(6.283*(vec3(0.,.33,.67) + floor(vPos.x/.36)*.27)), ink);
  float gl = glow*(.75+.25*sin(time*1.3+vPos.x*4.)) ;
  col += mix(ember*ember, vec3(1.), .5*gl*gl)*ember*gl*gl*2.1*(.35+.65*pow(nv,1.4)) + ember*glow*.12;
  col += ember*run*(vein*.55+.05)*(.25+thin)*skin*.35;
  col += C(1.,.62,.62)*(rim*rim*.045+gore*.11)*(.8+.2*sin(time*2.4+vPos.x*3.));
  col += C(1.,.45,.42)*young*(.012+.12*pow(1.-nv,2.5));
  float li = vState.y; col += li*(C(.70,1.,.92)*(.10+.65*pow(1.-nv,2.2)) + base*.35);
  col += vState.w*C(1.,.97,.90)*(.35+.9*pow(1.-nv,2.));
  #ifdef SHEET
  // thin skin: branching veins, rose light near the root of it, sea-green and nearly clear at the edge
  float e1 = texture(cords, vPos*.20).a, e2 = texture(cords, vPos*.47+.3).a, vv = smoothstep(.16,.42,e1) + .55*smoothstep(.18,.5,e2);
  float edge = smoothstep(.25,1.,vQ.y), face = pow(1.-nv,2.);
  vec3 thinC = mix(mix(C(.78,.60,.60), C(.52,.60,.64), edge), mix(C(.32,.21,.29), C(.20,.35,.38), edge), dark);
  col = thinC*(amb(N)*.55 + KEY*(.10+.16*sat(abs(kl)))*mix(.5,1.,sh) + RIM*(.10+.30*sat(-rl)+.16*sat(rl))) + (spec(Nw,V,keyDir,.28,vec3(.04))*KEY*sh + spec(Nw,V,rimDir,.28,vec3(.04))*RIM)*.8 + room(Rw,.3)*fres(vec3(.04),max(dot(Nw,V),rimmed),.3)*.6;
  col += C(1.,.80,.72)*(1.-edge)*(1.-edge)*smoothstep(.35,.65,big*.5+mid*.5)*mix(.62,.26,dark);
  col = mix(col, col*.45 + mix(C(.55,.36,.40),C(.40,.20,.27),dark)*.10, sat(vv)*.75);
  float out0 = smoothstep(0.,1.,vBake.y); col = mix(vec3(dot(col,vec3(.3,.5,.2)))*C(.80,.42,.42), col, .35+.65*out0)*mix(.16,1.,out0);   // what hangs within her is dark and red
  col += ember*vState.y*.4 + vState.w*.5;
  float a = sat(mix(.72,.42,edge) + vv*.42 + face*.35 + (spec(Nw,V,rimDir,.3,vec3(.04))*RIM).g*.5) * smoothstep(.0,.30, vBake.x*1.2 - .5 + (fine-.5)*.25);
  outColor = vec4(film(col)*a, a);
  outColor.rgb *= alone.w > 0. ? 1. : mix(.45,1.,vMine); if (alone.w > 0.) outColor *= step(.5, vMine);
  #else
  // between her open lips it is dark, and warm far in
  if (jaw.z > 0.) { float d = abs(vPos.y-lipAt(vPos.x)), in1 = smoothstep(.085,.045,d)*smoothstep(jaw.x+.02,jaw.x+.4,vPos.x)*smoothstep(0.,.06,jaw.z); col = mix(col, C(.115,.030,.034)*(.35+.65*smoothstep(.05,.0,d)) + gloss*spec(Nw,V,rimDir,gr,vec3(.04))*RIM*.12, in1); }
  // with many pieces in her the hollows between them lie in the dark, so that each stands clear of the next
  col *= mix(1., mix(.16, 1., smoothstep(.30,.88,ao)), smoothstep(.05,.40,tone));
  outColor = last(col); if (whole < 1.) outColor = vec4(mix(vec3(.60,.19,.18), outColor.rgb, smoothstep(.5,.82,whole)), 1.)*smoothstep(.46,.54,whole);
  #endif
}`;

const CRATE_V = /* glsl */ `
in vec3 tint; in vec4 tag; in vec2 uv2; in float face; uniform vec4 hops; uniform float hopsAt;
${MOVE}
out vec3 vL, vW, vN, vT; out vec4 vTag; out vec2 vUv; flat out float vFace; out vec4 vState;
void main(){
  int part = int(tag.y+.5); vec4 st = texelFetch(states, ivec2(part,0), 0), root = texelFetch(states, ivec2(part,1), 0);
  vec4 w = instanceMatrix*vec4(position,1.); vec3 p = w.xyz;
  mat3 rolled = mat3(1.);
  if (part>0) {
    // a hand has it: it comes out of its rack a little, and rolls about its long axis
    vec4 push = texelFetch(states, ivec2(part,2), 0); float a = texelFetch(states, ivec2(part,5), 0).w;
    if (a != 0.) { vec3 u = normalize(instanceMatrix[0].xyz); float C1 = cos(a), S1 = sin(a), k = 1.-C1; rolled = mat3(C1+u.x*u.x*k, u.y*u.x*k+u.z*S1, u.z*u.x*k-u.y*S1, u.x*u.y*k-u.z*S1, C1+u.y*u.y*k, u.z*u.y*k+u.x*S1, u.x*u.z*k+u.y*S1, u.y*u.z*k-u.x*S1, C1+u.z*u.z*k); p = instanceMatrix[3].xyz + rolled*(p-instanceMatrix[3].xyz); }
    p = mix(root.xyz, p, st.x) + push.xyz;
  }
  // it comes after her when she is struck down from under it
  float off = min(2.999, abs(instanceMatrix[3].x-hopsAt)/3.); int one = int(off); p.y += mix(hops[one], hops[one+1], off-float(one));
  p = whole(p);
  vL = position; vW = p; vN = normalize(rolled*mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)))); vT = tint; vTag = tag; vUv = uv2; vFace = face; vState = part>0?st:vec4(0.);
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const CRATE_F = /* glsl */ `
${COMMON}
uniform sampler3D cloud, pores; uniform sampler2D letters;
in vec3 vL, vW, vN, vT; in vec4 vTag; in vec2 vUv; flat in float vFace; in vec4 vState; out vec4 outColor;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  if (vFace > .5) { float w = vL.x*11., f = fract(w), fw = fwidth(w), up2 = smoothstep(.25-fw,.25+fw,f)-smoothstep(.45-fw,.45+fw,f), dn = smoothstep(.75-fw,.75+fw,f)-smoothstep(.95-fw,.95+fw,f); vec3 T = normalize(dFdx(vW)*dFdy(vL.x)-dFdy(vW)*dFdx(vL.x)); T = normalize(cross(N, cross(T,N))); vec3 al = normalize(cross(N,T)); float k = (up2-dn)*.75/(1.+fw*3.); N = normalize(N + al*k*sign(dot(al, vec3(1.,0.,0.)))); }
  vec3 s = vL*vec3(1.85,.41,.4) + vTag.z*17.;
  float big = texture(cloud, s*.16).a, mid = texture(cloud, s*.7).a, fine = texture(cloud, s*2.6).a, run = texture(cloud, vec3(s.x*2.4, s.y*.12, s.z*2.4)).a;
  vec3 e = abs(vL); float edge = smoothstep(.93,1.,max(min(max(e.x*1.0,e.y),max(e.y,e.z)),min(e.x+.03,e.z)));
  vec3 paint = vT*(.95+.4*big);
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
  float sh = mix(.35,1.,shade(vW,N)), ao = .72+.28*smoothstep(-1.1,.6,vL.y);
  vec3 col = base*(KEY*sat(dot(N,keyDir))*sh*.355 + RIM*sat(dot(N,rimDir))*.2*ao + amb(N)*ao*.85);
  col += spec(N,V,keyDir,rough,vec3(.045))*KEY*sh + spec(N,V,rimDir,rough,vec3(.045))*RIM*.6 + room(reflect(-V,N),rough)*fres(vec3(.04),nv,rough)*ao*.9;
  col += vState.y*C(.70,1.,.92)*(.08+.5*pow(1.-nv,2.)); if (spot > .5 && abs(vTag.y-spot) > .5) col = vec3(dot(col,vec3(.3,.5,.2)))*C(.50,.62,.72)*.62;
  outColor = vec4(film(col),1.);
}`;

// The hollow of a wound: a dish of raw red under the parted skin. sites is how high the skin stands round each, so that the dish meets it.
const HOLE_V = /* glsl */ `
in vec3 dish; uniform sampler2D sites;
${MOVE}
out vec3 vW, vN, vD; out float vSize;
float high(int i, vec2 uv){ vec2 g = clamp((uv+.8)/1.6*16., 0., 15.99); ivec2 a = ivec2(g); vec2 f = g-vec2(a); int row = i*17; 
  #define S(I,J) texelFetch(sites, ivec2(a.x+I, row+a.y+J), 0).r
  return mix(mix(S(0,0),S(1,0),f.x), mix(S(0,1),S(1,1),f.x), f.y); }
float deepAt(float r, float w){ return (.04+.25*w)*pow(max(0.,1.-r*r),.62); }
vec3 onLip(float t, float r, int i, float side){
  vec3 X,T,A; vec2 h; float sl; slot4(i,X,T,A,h,sl); float w = wounds[i].w, c = cos(t), v = h.y*sqrt(r)*sin(t), u = h.x*r*c*abs(c) - v*sl;
  float deep = deepAt(r, w);
  vec3 p = wounds[i].xyz + X*u + T*v + A*(high(i + (side<0.?5:0), vec2(u,v)) + lips(max(r,1.), w)*.75 - .022 - deep);
  p.z *= side; return p;
}
void main(){
  int i = int(dish.z+.5); float side = 1.; if (i >= 5) { i -= 5; side = -1.; }
  if (wounds[i].w < .015) { gl_Position = vec4(2.,2.,2.,1.); return; }
  float t = dish.x, r = dish.y, e = .04; vec3 p = onLip(t,r,i,side), a = onLip(t+e,max(r,.05),i,side)-onLip(t-e,max(r,.05),i,side), b = onLip(t,r+e,i,side)-onLip(t,max(0.,r-e),i,side);
  vec3 A = woundOut[i]*vec3(1.,1.,side), n = normalize(cross(a,b)); if (dot(n,A) < 0.) n = -n; if (r < .05) n = A;
  p = whole(p); vW = p; vN = n; vD = vec3(t, r, float(i)); vSize = wounds[i].w; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
  // it is let into her where she may be thinner than it is deep, so it stands in the depth of the picture where the skin does
  vec4 s = projectionMatrix*viewMatrix*vec4(p + A*((r < 1. ? deepAt(r, vSize) : 0.) - .07),1.); gl_Position.z = s.z/s.w*gl_Position.w;
}`;
const HOLE_F = /* glsl */ `
${COMMON}
uniform sampler3D pores, cords, cloud; in vec3 vW, vN, vD; in float vSize; out vec4 outColor;
void main(){
  vec3 V = normalize(cameraPosition-vW), N0 = normalize(vN); float r = vD.y;
  vec2 dh = vec2(0.); vec3 c1 = vec3(cos(vD.x)*1.1, sin(vD.x)*1.1, r*.22 + vD.z), c2 = vW*.8; vec4 a = texture(cloud,c1), b = texture(pores,c2), v = texture(cords, vW*.35);
  { vec3 e = (a.rgb*2.-1.)*8.*.030; dh += vec2(dot(e,dFdx(c1)),dot(e,dFdy(c1))); e = (b.rgb*2.-1.)*8.*.012; dh += vec2(dot(e,dFdx(c2)),dot(e,dFdy(c2))); }
  vec3 N = bend(N0, vW, dh); float cut = r + (a.a-.5)*.35, deep = smoothstep(.95,.15,cut);
  vec3 base = mix(C(.56,.19,.24), C(.38,.06,.11), smoothstep(.35,.62,a.a)); base = mix(base, C(.80,.62,.65), smoothstep(.84,.97,cut)*.8);   // under the skin a pale band, then the red
  base = mix(base, C(.76,.46,.44), smoothstep(.60,.70,a.a)*.6*(1.-deep)); base = mix(base, C(.24,.02,.05), deep*deep*.92); base = mix(base, C(.20,.05,.16), smoothstep(.3,.55,v.a)*.5);
  float ao = mix(1.,.24,deep), nv = sat(dot(N,V)); 
  vec3 kd = clamp((vec3(dot(N,keyDir))+vec3(.5,.25,.2))/1.4,0.,1.);
  vec3 col = base*(KEY*kd*.36*ao + RIM*sat(dot(N,rimDir))*.12*ao + amb(N)*ao*.75);
  col += (spec(N,V,keyDir,.15,vec3(.045))*KEY*.9 + spec(N,V,rimDir,.15,vec3(.045))*RIM*.4)*mix(1.,.6,deep) + room(reflect(-V,N),.14)*fres(vec3(.045),nv,.14)*mix(1.,.55,deep);
  float beat = .72+.28*sin(time*2.4+vW.x*3.);
  col += C(1.,.25,.27)*pow(deep,3.)*beat*(.02+.08*vSize) + C(1.,.66,.68)*smoothstep(.7,1.,cut)*.05*beat;
  outColor = vec4(film(col),1.);
}`;
// What leaves it: drops that let go of the lower lip, hang, and drift away.
const DROP_V = /* glsl */ `
in vec4 drop; uniform sampler2D sites;
${MOVE}
out vec3 vN, vW; out float vR;
void main(){
  int i = int(drop.x+.5); float side = 1.; if (i >= 5) { i -= 5; side = -1.; } float w = wounds[i].w;
  float q = fract(drop.y + time*(.10+.07*drop.z)), s = (.020+.034*drop.w*drop.w)*(.45+w*.85)*smoothstep(0.,.10,q)*smoothstep(1.,.55,q);
  if (w < .04 || drop.w*.9 > w + .35) { gl_Position = vec4(2.,2.,2.,1.); return; }
  vec3 X,T,A; vec2 h; float sl; slot4(i,X,T,A,h,sl); vec3 down = normalize(vec3(0.,-1.,0.) - A*dot(A,vec3(0.,-1.,0.)));
  float v = (drop.z-.5)*h.y*.8, u = (fract(drop.z*7.31)-.5)*h.x*.9 - v*sl, go = q*q;
  vec3 c = wounds[i].xyz + X*(u - go*(.25+.5*drop.w)) + T*v + A*(.03 + .16*q + go*.42) + down*(q*.10 + go*(.55+.75*drop.z));
  vec3 n = normal; float pull = exp(-q*5.)*1.6; vec3 p = position; p += (A*.5+vec3(0.,-1.,0.))*dot(p, normalize(A*.5+vec3(0.,-1.,0.)))*pull;   // drawn out while it still holds on
  p = c + p*s; p.z *= side; n.z *= side; p = whole(p); vW = p; vN = n; vR = q; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const DROP_F = /* glsl */ `
${COMMON}
in vec3 vN, vW; in float vR; out vec4 outColor;
void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition-vW); float nv = sat(dot(N,V));
  vec3 base = mix(C(.44,.05,.11), C(.24,.01,.05), nv*.7), col = base*(KEY*(sat(dot(N,keyDir))*.34+.10) + amb(N)*.6 + RIM*.05) + C(1.,.38,.42)*pow(1.-nv,2.5)*.16;
  col += spec(N,V,keyDir,.10,vec3(.045))*KEY + spec(N,V,rimDir,.12,vec3(.045))*RIM*.6 + room(reflect(-V,N),.08)*fres(vec3(.045),nv,.08);
  outColor = vec4(film(col),1.); }`;

const DEPTH_F = /* glsl */ `precision highp float; out vec4 c; void main(){ c = vec4(1.); }`;
const FLESH_DEPTH_F = /* glsl */ `precision highp float; in vec3 vPos; in float vMine; out vec4 c;
${ALONE}
void main(){ if (kept(0.) < .5) discard; c = vec4(1.); }`;

export type Shared = Record<string, THREE.IUniform>;
export type Looks = { flesh: THREE.ShaderMaterial; sheet: THREE.ShaderMaterial; crate: THREE.ShaderMaterial; fleshDepth: THREE.ShaderMaterial; crateDepth: THREE.ShaderMaterial; hole: THREE.ShaderMaterial; drop: THREE.ShaderMaterial };
export function looks(u: Shared): Looks {
  const m = (vertexShader: string, fragmentShader: string, more: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader, fragmentShader, ...more });
  return {
    flesh: m(VERT, FLESH), crate: m(CRATE_V, CRATE_F),
    sheet: m(VERT, FLESH, { defines: { SHEET: 1 }, side: THREE.DoubleSide, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
    hole: m(HOLE_V, HOLE_F, { side: THREE.DoubleSide }), drop: m(DROP_V, DROP_F),
    fleshDepth: m(VERT, FLESH_DEPTH_F, { side: THREE.DoubleSide }), crateDepth: m(CRATE_V, DEPTH_F, { side: THREE.DoubleSide }),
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
  // the sides and the roof lie a little in from the frame; their folds are drawn by the light (CRATE_F)
  const Q = 0.94, U = (v: number) => (v + 1) / 2, i0 = 0.965, y0 = 0.87;
  quad([-i0, -y0, Q], [i0, -y0, Q], [i0, y0, Q], [-i0, y0, Q], 1, [U(-i0), 1, U(i0), 1, U(i0), 0, U(-i0), 0]);
  quad([i0, -y0, -Q], [-i0, -y0, -Q], [-i0, y0, -Q], [i0, y0, -Q], 1, [0, 1, 1, 1, 1, 0, 0, 0]);
  quad([-i0, Q, y0], [i0, Q, y0], [i0, Q, -y0], [-i0, Q, -y0], 0.8); quad([-i0, -Q, -y0], [i0, -Q, -y0], [i0, -Q, y0], [-i0, -Q, y0]);
  quad([0.985, -y0, y0], [0.985, -y0, -y0], [0.985, y0, -y0], [0.985, y0, y0]); quad([-0.985, -y0, -y0], [-0.985, -y0, y0], [-0.985, y0, y0], [-0.985, y0, -y0]);
  // the frame: a rail along each edge, two faces outward and two in
  for (const s of [1, -1]) for (const t of [1, -1]) {
    const a = (x: number, y: number, z: number) => [x, y * s, z * t], f = (p: number[], q: number[], r: number[], w: number[]) => (s * t > 0 ? quad(p, q, r, w) : quad(q, p, w, r));
    f(a(-1, y0, 1), a(1, y0, 1), a(1, 1, 1), a(-1, 1, 1)); f(a(-1, 1, 1), a(1, 1, 1), a(1, 1, y0), a(-1, 1, y0)); f(a(-1, y0, Q), a(1, y0, Q), a(1, y0, 1), a(-1, y0, 1)); f(a(-1, 1, y0), a(1, 1, y0), a(1, Q, y0), a(-1, Q, y0));
    const c = (x: number, y: number, z: number) => [x * s, y, z * t], h = (p: number[], q: number[], r: number[], w: number[]) => (s * t > 0 ? quad(p, q, r, w) : quad(q, p, w, r));
    h(c(i0, -1, 1), c(1, -1, 1), c(1, 1, 1), c(i0, 1, 1)); h(c(1, -1, 1), c(1, -1, y0), c(1, 1, y0), c(1, 1, 1)); h(c(i0, -1, Q), c(i0, -1, 1), c(i0, 1, 1), c(i0, 1, Q));
    const e = (x: number, y: number, z: number) => [x * s, y * t, z], k = (p: number[], q: number[], r: number[], w: number[]) => (s * t > 0 ? quad(p, q, r, w) : quad(q, p, w, r));
    k(e(1, y0, 1), e(1, y0, -1), e(1, 1, -1), e(1, 1, 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv2', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('face', new THREE.Float32BufferAttribute(face, 1)); g.setIndex(idx);
  return g;
}

/** The dishes of ten wounds, five on each side, in one shape: the way round, how far out, which. */
export function dishes(): THREE.BufferGeometry {
  const N = 44, R = [0, 0.12, 0.28, 0.45, 0.6, 0.73, 0.84, 0.92, 0.98, 1.05, 1.2, 1.4], d: number[] = [], idx: number[] = [];
  for (let i = 0; i < 10; i++) { const b = d.length / 3; for (const r of R) for (let k = 0; k <= N; k++) d.push((k / N) * Math.PI * 2, r, i); for (let r = 0; r + 1 < R.length; r++) for (let k = 0; k < N; k++) { const a = b + r * (N + 1) + k; idx.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('dish', new THREE.Float32BufferAttribute(d, 3)); g.setAttribute('position', new THREE.Float32BufferAttribute(d, 3)); g.setIndex(idx); return g;
}
/** The drops of ten wounds. */
export function drops(roll: () => number): THREE.InstancedBufferGeometry {
  const s = new THREE.IcosahedronGeometry(1, 2), g = new THREE.InstancedBufferGeometry(), d: number[] = [];
  g.setAttribute('position', s.getAttribute('position')); g.setAttribute('normal', s.getAttribute('normal'));
  for (let i = 0; i < 10; i++) for (let k = 0; k < 9; k++) d.push(i, (k + roll() * 0.6) / 9, roll(), roll());
  g.setAttribute('drop', new THREE.InstancedBufferAttribute(new Float32Array(d), 4)); g.instanceCount = 90; return g;
}
