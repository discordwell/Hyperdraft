// How her surface takes the light: living skin, dry in the cold, with the sun coming through where it is thin; bone, tendon, membrane; what she took from
// others; and the painted steel of the crates. One small hard sun from the upper left and the planet below, fixed to the eye:
// the same on every page and in the fight.
import * as THREE from 'three';

export const COMMON = /* glsl */ `
precision highp float; precision highp sampler3D;
uniform float time, tone, spot, work; uniform vec3 sunDir, lowDir, eye, up;
uniform sampler2D shadowMap; uniform mat4 shadowMat; uniform float shadowOn, grain; uniform int reads;
#define C(r,g,b) pow(vec3(r,g,b), vec3(2.2))
float sat(float v){ return clamp(v,0.,1.); }
float shade(vec3 w, vec3 n){
  if (shadowOn < .5) return 1.;
  vec4 s = shadowMat*vec4(w + n*.05,1.); vec3 p = s.xyz/s.w*.5+.5;
  if (p.x<.0||p.x>1.||p.y<0.||p.y>1.) return 1.;
  float o=0., wide=.0012, a = 6.283*fract(52.9829*fract(dot(floor(gl_FragCoord.xy), vec2(.06711,.00584))));
  // a small sun: a hard edge near by, a little softer the further off what throws it
  if (reads > 4) { float off = 0., m = 0.; for (int i=0;i<4;i++){ float r = sqrt((float(i)+.5)/4.)*.005, t = a*1.7 + float(i)*2.4, z = p.z-.002-texture(shadowMap, p.xy+vec2(cos(t),sin(t))*r).r; if (z > 0.) { off += z; m += 1.; } } if (m > 0.) wide = clamp(.0007 + off/m*.028, .0007, .0036); }
  for (int i=0;i<16;i++){ if (i >= reads) break; float r = sqrt((float(i)+.5)/float(reads))*wide, t = a + float(i)*2.4; o += step(p.z-.0010-wide*.35, texture(shadowMap, p.xy+vec2(cos(t),sin(t))*r).r); }
  return o/float(reads);
}
// one look at the shadow: whether the sun is on the far side of something thin
float far1(vec3 w){ vec4 s = shadowMat*vec4(w,1.); vec3 p = s.xyz/s.w*.5+.5; return shadowOn < .5 || p.x<0.||p.x>1.||p.y<0.||p.y>1. ? 1. : step(p.z-.002, texture(shadowMap, p.xy).r); }
const vec3 SUN = vec3(1.,.965,.92)*3.5; const vec3 WORLD = vec3(.30,.39,.52);
// the planet below, broad and cold, and next to nothing from the stars
vec3 amb(vec3 n){ float a = sat(dot(n,lowDir)*.60+.40); return WORLD*.26*a*a + vec3(.011,.012,.015); }
// what a smooth thing sees: black, and the planet's side
vec3 sky(vec3 r, float rough){ float s = .08+rough*.55; return WORLD*.42*smoothstep(.60-s, .82+s, dot(r,lowDir)); }
// the thin line of light that even her black side has
vec3 brim(float nv, float lit){ float e = pow(1.-nv, 4.5); return vec3(.40,.52,.70)*e*mix(.30,.05,sat(lit)); }
float D(float nh, float a){ float a2=a*a, d=nh*nh*(a2-1.)+1.; return a2/(3.1416*d*d); }
float G(float nl, float nv, float a){ float k=a*.5; return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); }
vec3 spec(vec3 n, vec3 v, vec3 l, float rough, vec3 f0){
  vec3 h = normalize(l+v); float nl=sat(dot(n,l)), nv=sat(dot(n,v))+1e-3, a=max(.0025,rough*rough);
  return (f0+(1.-f0)*pow(1.-sat(dot(v,h)),5.))*D(sat(dot(n,h)),a)*G(nl,nv,a)*nl;
}
vec3 fres(vec3 f0, float nv, float rough){ return f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-sat(nv),5.); }
vec3 film(vec3 x){ x*=.92; vec3 y=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(y,0.,1.), vec3(1./2.2)); }
vec3 bend(vec3 n, vec3 w, vec2 dh){
  vec3 dx=dFdx(w), dy=dFdy(w), r1=cross(dy,n), r2=cross(n,dx); float det=dot(dx,r1);
  return normalize(abs(det)*n - sign(det)*(dh.x*r1+dh.y*r2));
}
`;

/** A wound is a slanting slit with pointed ends. Both the skin that parts and the hollow under it (hole, below) go by this one measure of it. */
export const GASH = /* glsl */ `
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

const MOVE = /* glsl */ `
uniform sampler2D states; uniform float time, breathe; uniform vec4 blow; uniform float blowT, spot;
${GASH}
// the whole of her: a slow bend that runs from bow to stern, and what a blow does to it
vec3 whole(vec3 p){
  p.y += .055*sin(p.x*.34 - time*.55)*breathe; p.z += .04*sin(p.x*.27 - time*.42+1.)*breathe;
  float d = distance(p, blow.xyz), a = blow.w*exp(-blowT*3.2);
  p += normalize(p-blow.xyz+1e-3)*a*.16*sin(d*3.2-blowT*16.)*exp(-d*.55);
  p.x -= a*.12*sin(blowT*9.);
  return p;
}
`;

export const VERT = /* glsl */ `
in vec4 mat; in vec4 bake; in vec4 anim; in vec3 q; in float made;
${MOVE}
out vec3 vPos, vW, vQ; centroid out vec3 vN; out vec4 vMat, vBake, vState; out float vAnimZ, vGone, vMine, vRaw;
void main(){
  vAnimZ = anim.z;
  vec3 p = position, n = normalize(normal);
  int part = int(anim.w*255.+.5); float own = anim.y, u = anim.x;
  vec4 st = texelFetch(states, ivec2(part,0), 0), root = texelFetch(states, ivec2(part,1), 0), push = texelFetch(states, ivec2(part,2), 0);
  float away0 = 0., raw = 0.;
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
      float u1 = clamp(g*1.7 - far*.7, 0., 1.), e = u1 >= 1. ? 1. : 1. - exp(-6.5*u1)*cos(8.*u1), k = mix(1., e, own); vec3 l = d - lid.xyz*dot(d,lid.xyz);
      p = mix(root.xyz + l/max(1., length(l)/lid.w), p, k); n = normalize(mix(lid.xyz, n, clamp(k,.03,1.))); away0 = own*(1.-smoothstep(.1,.6,e));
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
  p += f*.11*vec3(sin(time*.41+ph.x), .8*sin(time*.53+ph.y), sin(time*.37+ph.z));
  #ifdef SHEET
  p += n*u*breathe*.05*sin(time*.8 + p.x*1.1 + p.y*.9);
  #endif
  p = whole(p);
  vPos = position; vW = p; vN = n; vQ = q; vMat = mix(mat, vec4(.1,0.,0.,0.), away0); vBake = mix(bake, vec4(.85,.1,.5,0.), away0); vGone = away0; vRaw = raw; vMine = spot < .5 ? 1. : float(part) == spot ? own : 0.; vState = vec4(u, st.y, st.z, st.w)*vec4(1.,own,own,own);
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
vec4 last(vec3 col){ if (alone.w > 0.) col *= 1.5; return vec4(film(mix(vec3(dot(col,vec3(.3,.5,.2)))*vec3(.30,.34,.42), col, alone.w > 0. ? 1. : smoothstep(.15,.7,vMine))), 1.); }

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
    base = C(.150,.165,.185)*(.92+.16*mid); f0 = vec3(.045); rough = .50; sheen = .35; if (alone.w > 0.) { base *= 2.3; sheen = 1.2; } ember = vec3(1.,.74,.33);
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
  vec3 N = bend(N0, vW, dh); float nv = sat(max(dot(N,V), .7*fwidth(dot(N0,V)))), kl = dot(N,sunDir), sh = shade(vW,N0), lit = sat(kl)*sh, bright = stuff == 4 || stuff == 8 ? .35 : .75;
  vec3 col = base*bright*(SUN*lit*.355 + amb(N)*ao) + spec(N,V,sunDir,rough,f0)*SUN*sh + sky(reflect(-V,N),rough)*fres(f0,nv,rough)*ao*1.6;
  col += sheen*pow(1.-nv,3.)*vec3(.10,.115,.14)*(lit*1.6+.12)*ao;
  col += ember*glow*glow*1.6 + brim(nv,lit)*.7;
  // pointed at: more of the light that is on it, and an edge; never a paint over it
  col = col*(1.+1.3*vState.y) + vState.y*C(.84,.90,1.)*(.006+.30*pow(1.-nv,3.)) + vState.w*C(1.,.93,.84)*(.18+.7*pow(1.-nv,2.));
  return last(col);
}
#endif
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
  dh = vec2(0.);
  #ifndef SHEET
  if (vMat.w + rag*.34 > .5) { outColor = made0(N0, V, big, mid, fine, ao); return; }
  float bone = smoothstep(.36,.64, vMat.y + rag*.45), wet = smoothstep(.25,.75, vMat.x + rag*.5), ten = smoothstep(.25,.75, vMat.z + rag*.3);
  float skin = max(0., 1.-bone-wet-ten); float sum = bone+wet+ten+skin; bone/=sum; wet/=sum; ten/=sum; skin/=sum;
  float ink = smoothstep(.35,.65,vAnimZ);
  float po = g(pores, vPos*.62, .0030*skin + .012*wet);
  bool fineGrain = grain > .5;
  float po2 = fineGrain ? g(pores, vPos*2.3, .0030*skin + .0014*bone) : .45;
  float wr = g(cloud, vec3(vPos.x*1.35, vPos.yz*.14), .030*skin*(.45+.55*dark));       // wrinkles that go round her as the ribs do
  // the painted surface of whichever stuff there is most of, laid on from the side and from above; along her, or along the limb
  float paint = .5;
  if (fineGrain) {
    // the slopes are taken before one place or the other is chosen, or a line of dots runs where they meet
    vec3 px = dFdx(vPos), py = dFdy(vPos), qx = dFdx(vQ), qy = dFdy(vQ), c = vPos; float limb = smoothstep(.04,.06,vState.x);
    float l = 0., m = skin*smoothstep(.0,.5,abs(limb-.5)*2.), k = .45, amp = .0042 + .0023*dark;
    if (limb > .5) { c = c.yxz; px = px.yxz; py = py.yxz; }
    if (wet > m) { l = 1.; m = wet; k = .6; amp = .008*(1.-ink*.7); }
    if (bone > m) { l = 2.; m = bone; k = .8; amp = .005; } if (ten > m) { l = 3.; m = ten; k = .9; amp = .010; }
    if (l > 1.5) { c = vQ; px = qx; py = qy; }
    vec3 an = abs(N0); if (limb > .5 && l < 1.5) an = an.yxz;
    float side = smoothstep(.35,.65, an.z/(an.y+an.z+1e-3)); m = smoothstep(.35,.8,m)*(1.-smoothstep(.70,.95,an.x)*(l < 1.5 ? 1. : 0.)); c *= k; px *= k; py *= k;
    vec3 a = textureGrad(painted, vec3(c.xy,l), px.xy, py.xy).rgb, b = textureGrad(painted, vec3(c.xz,l), px.xz, py.xz).rgb;
    vec2 e1 = (a.rg*2.-1.)*128.*amp*m*side, e2 = (b.rg*2.-1.)*128.*amp*m*(1.-side);
    dh += vec2(dot(e1,px.xy)+dot(e2,px.xz), dot(e1,py.xy)+dot(e2,py.xz)); paint = mix(.5, mix(b.b,a.b,side), m);
  }
  float fi = g(cloud, vec3(vQ.x*.16, vQ.yz*1.5), .020*ten + .010*bone + .006*wet + .006*skin);             // cords along a limb
  float ve = g(cords, vPos*.17 + vec3(.1,.4,.2), .016*skin*sat(thin+.45) + .02*wet);
  // old scars, long and pale, here and there on her own hide
  float scar = skin*smoothstep(.60,.90, texture(cords, vPos*vec3(.043,.075,.075)+.37).a)*smoothstep(.44,.56,big)*(1.-smoothstep(.04,.06,vState.x));
  dh *= 1.-smoothstep(0.,.3,vGone);
  vec3 N = bend(N0, vW, dh);

  // ---- what colour it is
  float back = smoothstep(-.35,1.25, vPos.y + (mid-.5)*1.6 + (big-.5)*1.4 + N0.y*.5);
  vec3 pale = mix(C(.80,.755,.70), C(.735,.665,.64), smoothstep(.42,.62,big));
  pale = mix(pale, C(.545,.52,.55), sat(back*.80 + smoothstep(.5,.7,mid)*.35));
  float fleck = smoothstep(.52,.74,mid*.55+fine*.45);
  pale = mix(pale, C(.36,.30,.31), smoothstep(.60,.70,fine*.7+po*.3)*back*.55);                             // burnt darker where the sun has always been
  vec3 grim = mix(C(.52,.485,.475), C(.45,.36,.365), smoothstep(.40,.62,big));
  grim = mix(grim, C(.27,.265,.295), back*.80);
  grim = mix(grim, C(.62,.56,.55), fleck*.4);
  vec3 cSkin = mix(pale, grim, smoothstep(.05,.95,dark))*(.86+.24*po)*(.86+.24*po2)*(.84+.32*wr)*(.84+.32*fi);
  cSkin = mix(cSkin, mix(C(.44,.25,.26), C(.22,.12,.14), dark), pow(sat((1.-ao)*1.25),1.8)*.85);
  float vein = smoothstep(.25,.62,ve);
  cSkin = mix(cSkin, mix(C(.33,.36,.47), C(.45,.17,.25), smoothstep(.4,.6,mid)), vein*(.22+.45*thin));
  cSkin = mix(cSkin, mix(C(.90,.81,.76), C(.68,.56,.54), dark), scar*.75);
  vec3 cWet = mix(C(.52,.20,.235), C(.29,.105,.155), smoothstep(.35,.65,mid)); cWet = mix(cWet, C(.20,.13,.19), smoothstep(.46,.70,big+.3*(1.-ao))*.6); cWet = mix(cWet, C(.72,.46,.45), vein*.35 + po*.15); cWet = mix(cWet, vec3(dot(cWet,vec3(.3,.5,.2))), .30*dark); cWet *= mix(1.,.60,dark);
  cWet = mix(cWet, C(.035,.033,.04), ink*(1.-smoothstep(.6,.9,glow)));
  cSkin = mix(cSkin, mix(C(.13,.21,.07), C(.34,.44,.16), smoothstep(.30,.75,fine*.5+mid*.5))*(.75+.4*fi), ink);               // what is green on her
  vec3 cBone = mix(C(.88,.835,.73), C(.62,.52,.44), sat((1.-ao)*1.1+(.5-fi)*.9)); float gum = 1.-smoothstep(.55,.99,vMat.y); cBone = mix(cBone, mix(C(.62,.45,.42), C(.26,.155,.17), dark), gum*.85); cBone = mix(cBone, C(.60,.56,.51), dark*.5); cBone = mix(cBone, C(.36,.32,.31), dark*.5*smoothstep(.42,.6,mid)); cBone *= .82+.3*po2;
  // late, bare bone has gone the way of the rest of her: a third darker, dirty where it lies deep and worn pale where it stands out, and blood runs over it
  cBone = mix(cBone, C(.34,.27,.255), dark*sat(.30 + .75*smoothstep(.40,.64,big*.6+mid*.4) - .35*curve + .6*(1.-ao))*.62); cBone = mix(cBone, C(.40,.17,.19), dark*vein*.42); cBone *= 1.-.22*dark; cBone = mix(cBone, C(.93,.92,.88)*(.88+.14*mid)*mix(1.,.82,dark), ink);
  vec3 cTen = mix(C(.86,.79,.70), C(.68,.44,.42), smoothstep(.62,.36,fi)*.9); cTen = mix(cTen, C(.42,.345,.35), dark*.75); cTen = mix(cTen, C(.085,.075,.08)*(.7+.6*po2), ink);
  vec3 base = cSkin*skin + cWet*wet + cBone*bone + cTen*ten;
  base *= mix(vec3(1.), mix(vec3(.62,.50,.52), vec3(1.40,1.40,1.36), paint), .32+.16*dark+.45*ten+.3*bone);
  base *= mix(vec3(1.), vec3(.55,.40,.46), vState.z);                       // a wound greys and darkens
  float young = vRaw*sat(1.15-bone*.5+(fine-.5)*.8); base = mix(base, mix(mix(C(.80,.50,.46), C(.56,.22,.25), smoothstep(.38,.64,mid*.5+fine*.5)), C(.38,.11,.17), vein*.55)*(.62+.6*fi)*(.85+.3*po2), young*.8); wet = max(wet, young*.7); skin *= 1.-young*.7; thin = max(thin, young*.45);   // new flesh
  float gore = 0., rim = 0.;
  for (int i=0;i<5;i++){
    vec3 away; float k = gash(vPos, i, away); if (k > 4.) continue;
    k += ((fine-.5)*.34+(mid-.5)*.22)*smoothstep(.3,.9,k); if (k < 1.) discard;
    float e = smoothstep(1.55,1.,k); vec2 dk = vec2(dFdx(k),dFdy(k)); vec3 dx = dFdx(vW), dy = dFdy(vW), r1 = cross(dy,N0), r2 = cross(N0,dx); float det = dot(dx,r1);
    vec3 gk = sign(det)*(dk.x*r1+dk.y*r2)/max(1e-7,abs(det)); N = normalize(N - normalize(gk+1e-5)*e*e*1.15);   // the edge rolls in
    gore = max(gore, smoothstep(1.42,1.03,k)); rim = max(rim, smoothstep(2.5,1.1,k));
  }
  ao = mix(ao, 1., gore*.6);
  base = mix(base, C(.68,.40,.42)*(.85+.3*fi), rim*.62); base = mix(base, mix(C(.56,.22,.25), C(.78,.54,.52), smoothstep(.45,.7,fine)), gore*.9); wet = max(wet, gore); skin *= 1.-gore;

  // ---- the sun, the planet, and black between
  float sh = shade(vW, N0), kl = dot(N,sunDir), kl0 = dot(N0,sunDir);
  // light goes some way under the skin before it comes out, red the furthest: so red knows least of the small folds, and the edge of the dark is red
  float live = 1.-bone*.6; vec3 wrap = mix(vec3(.02), vec3(.13,.040,.022), live), under = mix(vec3(kl), vec3(mix(kl,kl0,.70), mix(kl,kl0,.30), mix(kl,kl0,.12)), live);
  vec3 kd = clamp((under+wrap)/(1.+wrap),0.,1.);
  vec3 shc = mix(vec3(sh), pow(vec3(sh), vec3(.70,1.,1.04)), live), aoc = pow(vec3(ao), vec3(1.25,1.5,1.45));
  float lit = sat(kl0)*sh;
  // frost where the sun does not come: it stands on her in grains, thickest on what sticks out
  float cold = smoothstep(.62,.80, fine*.45+mid*.35+po2*.18+.22*ao + .16*vState.x - .9*lit - .9*wet - glow)*(1.-young)*(1.-gore); base = mix(base, C(.70,.76,.84), cold*.55);
  vec3 col = base*(SUN*kd*shc*mix(vec3(1.),aoc,.75)*.355 + amb(N)*aoc);
  // the sun through what is thin
  float t = thin*thin*live*(1.-.5*bone); if (t > .02) col += mix(vec3(.95,.23,.13), vec3(.55,.14,.12), dark)*sqrt(base)*t*ao*SUN*.24*(sat(-kl0*.9+.10)*far1(vW+sunDir*.42) + .10*sh);

  // ---- how it shines: a soft sheen on dry skin; only what is open is wet
  float rough = skin*(.50 + .14*(po-.4) + .06*fine) + wet*.30 + bone*(.50+.2*(fi-.5)) + ten*.42; rough = clamp(rough, .12, .9);
  // at her outline the light changes within one dot: it is taken for the whole of the dot, or a row of white specks runs along every edge
  float rimmed = .7*fwidth(dot(N0,V)), nv = sat(max(dot(N,V), rimmed));
  float gleam = skin*.75 + wet*1.3 + ten*1.1 + bone*.7;
  vec3 Nw = normalize(mix(N,N0,.6));
  col += spec(N,V,sunDir,rough,vec3(.036))*SUN*sh*gleam + sky(reflect(-V,Nw),rough)*fres(vec3(.04),max(dot(Nw,V),rimmed),rough)*ao*.8;
  if (wet > .2) col += wet*spec(Nw,V,sunDir,.17,vec3(.04))*SUN*sh*.55;
  col += brim(nv, lit)*sat(ao*1.3);

  // ---- light of her own: heat
  vec3 ember = mix(vec3(1.,.30,.10), vec3(1.,.44,.24), smoothstep(.3,.7,big));
  ember = mix(ember, .5+.5*cos(6.283*(vec3(0.,.33,.67) + floor(vPos.x/.36)*.27)), ink*wet);
  float gl = glow*(.80+.20*sin(time*1.1+vPos.x*4.));
  col += mix(ember, vec3(1.,.80,.62), .45*gl*gl)*gl*gl*1.25*(.35+.65*pow(nv,1.4))*(1.+.5*work) + ember*glow*.05;
  col += ember*vein*(.004+.10*work)*(.25+thin)*skin;
  col += vec3(1.,.20,.12)*(rim*rim*.030+gore*.07)*(.8+.2*sin(time*2.4+vPos.x*3.));
  col += vec3(1.,.22,.15)*young*(.010+.08*pow(1.-nv,2.5));
  col = col*(1.+.30*vState.y) + vState.y*(C(1.,.80,.70)*.26*pow(1.-nv,3.) + base*.10);
  col += vState.w*C(1.,.93,.84)*(.25+.8*pow(1.-nv,2.));
  outColor = last(col); if (whole < 1.) outColor = vec4(mix(vec3(.60,.19,.18), outColor.rgb, smoothstep(.5,.82,whole)), 1.)*smoothstep(.46,.54,whole);
  #else
  float kl = dot(N0,sunDir), sh = shade(vW,N0), nv = sat(max(dot(N0,V), .7*fwidth(dot(N0,V))));
  // a radiator: skin so thin that the sun comes through it red; veins leave the spar and run slantwise to its edge
  float e1 = texture(cords, vPos*.20).a, e2 = texture(cords, vPos*.47+.3).a, vv = sat(smoothstep(.16,.42,e1) + .55*smoothstep(.18,.5,e2)), sail = step(.01,vQ.z);
  if (sail > .5) { float run = vQ.y*vQ.z*6.5 - vQ.x*1.5 + (mid-.5)*.9, w = fwidth(run), line = 1.-smoothstep(.05*(1.3-vQ.x), .11+w*.8, abs(fract(run)-.5)); vv = max(vv*.35, line*(1.-smoothstep(.35,.9,w))*(1.-.45*vQ.x)); }
  float edge = smoothstep(.10,1.,vQ.y), face = pow(1.-nv,2.);
  vec3 hide = mix(mix(C(.66,.47,.43), C(.52,.44,.45), edge), mix(C(.36,.25,.25), C(.30,.27,.30), edge), dark), rose = mix(mix(vec3(.80,.20,.115), vec3(.62,.24,.18), edge), vec3(.46,.115,.085), dark*.8);
  float front = sat(kl)*sh, behind = sat(-kl)*far1(vW+sunDir*.1);
  vec3 col = hide*(SUN*front*mix(.20,.09,sail) + amb(N0)*1.2) + rose*SUN*(behind*.46 + front*mix(.13,.34,sail) + .012)*(1.-.62*vv) + spec(N0,V,sunDir,.42,vec3(.04))*SUN*sh*.6;
  col = mix(col, col*.42 + C(.30,.10,.10)*.03, vv*.55);
  // her blood runs through it hot: dull, and brighter when she works
  col += mix(vec3(1.,.13,.04), vec3(1.,.32,.11), work)*vv*(1.-.6*edge)*sail*.62*work*(.85+.15*sin(time*1.3+vPos.x*2.));
  float ice = .55*smoothstep(.70,1.02, vQ.y + (mid-.5)*.18)*sail; col = mix(col, C(.74,.79,.86)*(SUN*(front*.24+behind*.10) + amb(N0)*1.6), ice*.7);
  col += brim(nv,front)*.8;
  float out0 = smoothstep(0.,1.,vBake.y); col = mix(vec3(dot(col,vec3(.3,.5,.2)))*C(.80,.40,.38), col, .35+.65*out0)*mix(.30,1.,out0);   // what hangs within her is dark and red
  col = col*(1.+.5*vState.y) + vState.w*.3;
  float a = sat(mix(.78,.42,edge)*mix(1.,.74,sail) + vv*.34 + face*.30 + ice*.2) * smoothstep(.0,.30, vBake.x*1.2 - .5 + (fine-.5)*.25);
  outColor = vec4(film(col)*a, a);
  outColor.rgb *= alone.w > 0. ? 1. : mix(.35,1.,vMine); if (alone.w > 0.) outColor *= step(.5, vMine);
  #endif
}`;

export const CRATE_V = /* glsl */ `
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
  vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
  if (vFace > .5) { float w = vL.x*11., f = fract(w), fw = fwidth(w), up2 = smoothstep(.25-fw,.25+fw,f)-smoothstep(.45-fw,.45+fw,f), dn = smoothstep(.75-fw,.75+fw,f)-smoothstep(.95-fw,.95+fw,f); vec3 T = normalize(dFdx(vW)*dFdy(vL.x)-dFdy(vW)*dFdx(vL.x)); T = normalize(cross(N, cross(T,N))); vec3 al = normalize(cross(N,T)); float k = (up2-dn)*.75/(1.+fw*3.); N = normalize(N + al*k*sign(dot(al, vec3(1.,0.,0.)))); }
  vec3 s = vL*vec3(1.85,.41,.4) + vTag.z*17.;
  float big = texture(cloud, s*.16).a, mid = texture(cloud, s*.7).a, fine = texture(cloud, s*2.6).a, run = texture(cloud, vec3(s.x*2.4, s.y*.12, s.z*2.4)).a;
  vec3 e = abs(vL); float edge = smoothstep(.93,1.,max(min(max(e.x*1.0,e.y),max(e.y,e.z)),min(e.x+.03,e.z)));
  vec3 paint = vT*(.95+.4*big);
  paint = mix(paint, vec3(dot(paint,vec3(.33)))*1.45+.03, .20+.26*mid+.16*smoothstep(-.4,1.,vL.y));        // sixty years of a sun with nothing before it
  // letters on the long sides
  float ink = 0.;
  if (vFace > .5) { vec2 u = vUv; vec4 L = texture(letters, vec2(u.x, (floor(vTag.w*7.99)+u.y)/8.)); ink = L.a*(.55+.45*smoothstep(.36,.46,mid+.1)); paint = mix(paint, C(.90,.88,.82), ink*.82); }
  float chip = smoothstep(.60,.66, mid*.5+fine*.42+edge*.16), rust = smoothstep(.52,.70, run*.75+edge*.10+.16*smoothstep(.2,1.,vL.y));
  vec3 steel = mix(C(.36,.22,.17), C(.24,.17,.16), fine);
  vec3 base = mix(paint, steel, sat(chip*.9 + rust*.42));
  float grime = smoothstep(.2,1.,-vL.y)*.45 + smoothstep(.45,.75,big)*.35; base = mix(base, C(.20,.17,.19), grime*.6);
  // frost on what lies in the shade
  float rough = mix(.50,.82,chip+rust*.4), nv=sat(dot(N,V)), sh = shade(vW,N), kl = sat(dot(N,sunDir)), ao = .62+.38*smoothstep(-1.1,.6,vL.y);
  float cold = smoothstep(.60,.76, fine*.5+mid*.35+.16-.8*kl*sh); base = mix(base, C(.72,.78,.86), cold*.35);
  base *= mix(1.,.80,tone);
  // she holds them in her, and light that has been on her comes to them: they are counted, so they are never quite black
  vec3 col = base*(SUN*kl*sh*.355 + amb(N)*ao + vec3(.110,.088,.082)*ao*(.5+.5*sat(dot(N,V))));
  col += spec(N,V,sunDir,rough,vec3(.04))*SUN*sh*.8 + brim(nv,kl*sh)*.4;
  col += vState.y*C(1.,.90,.78)*(.08+.5*pow(1.-nv,2.)); if (spot > .5) col = vec3(dot(col,vec3(.3,.5,.2)))*vec3(.30,.34,.42);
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
  vec3 kd = clamp((vec3(dot(N,sunDir))+vec3(.45,.18,.13))/1.35,0.,1.);
  vec3 col = base*(SUN*kd*.36*ao + amb(N)*ao + .02);
  col += spec(N,V,sunDir,.17,vec3(.045))*SUN*.75*mix(1.,.6,deep) + sky(reflect(-V,N),.14)*fres(vec3(.045),nv,.14);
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
  vec3 base = mix(C(.44,.05,.11), C(.24,.01,.05), nv*.7), col = base*(SUN*(sat(dot(N,sunDir))*.34+.08) + amb(N)) + C(1.,.38,.36)*pow(1.-nv,2.5)*.10;
  col += spec(N,V,sunDir,.12,vec3(.045))*SUN*.8 + sky(reflect(-V,N),.08)*fres(vec3(.045),nv,.08);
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
