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

const MOVE = /* glsl */ `
uniform sampler2D states; uniform float time, breathe; uniform vec4 blow; uniform float blowT;
uniform vec4 wounds[5];
// a wound is a slanting slit: 1 deep in it, lip is round it, away is the way out of her there
float gash(vec3 p, out float lip, out vec3 away){
  float g=0.; lip=0.; away=vec3(0.);
  for(int i=0;i<5;i++){ vec4 w=wounds[i]; if(w.w<.01) continue;
    vec3 d=vec3(p.x-w.x, p.y-w.y, abs(p.z)-abs(w.z)); d.x += d.y*.45; float k=length(d*vec3(1./(.10+w.w*.20),1./(.26+w.w*.34),1.1)), s=min(1.,w.w*3.), a=smoothstep(1.15,.1,k)*s, b=smoothstep(2.3,1.2,k)*smoothstep(.5,1.2,k)*s;
    if (a+b>0.) away=normalize(vec3(0.,w.y*.35,w.z*sign(p.z)*sign(w.z))); g=max(g,a); lip=max(lip,b); }
  return g; }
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
out vec3 vPos, vW, vN, vQ; out vec4 vMat, vBake, vState; out float vAnimZ;
void main(){
  vAnimZ = anim.z;
  vec3 p = position, n = normalize(normal);
  int part = int(anim.w*255.+.5); float own = anim.y, u = anim.x;
  vec4 st = texelFetch(states, ivec2(part,0), 0), root = texelFetch(states, ivec2(part,1), 0), push = texelFetch(states, ivec2(part,2), 0);
  if (part > 0) {
    float near = smoothstep(.0,.32, distance(p, root.xyz)); p = mix(root.xyz, p, 1. - (1.-st.x)*own*near);
    p = mix(p, root.xyz, st.z*.22*own*near);
    p += push.xyz*own*mix(1., pow(u,1.3), push.w);
  }
  float metal0 = mat.w;
  #ifndef SHEET
  { float lip; vec3 away; float ga = gash(position, lip, away)*(1.-metal0); p += away*(lip*.07 - ga*.24); }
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
  p = whole(p);
  vPos = position; vW = p; vN = n; vQ = q; vMat = mat; vBake = bake; vState = vec4(u, st.y, st.z, st.w)*vec4(1.,own,own,own);
  gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
}`;

const FLESH = /* glsl */ `
${COMMON}
uniform sampler3D pores, cords, cloud; uniform mediump sampler2DArray painted;
in vec3 vPos, vW, vN, vQ; in vec4 vMat, vBake, vState; in float vAnimZ; out vec4 outColor;
uniform vec4 wounds[5];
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
  float ink = smoothstep(.35,.65,vAnimZ);
  float po = g(pores, vPos*.62, .0022*skin + .012*wet);
  float po2 = g(pores, vPos*2.3, .0020*skin + .0014*bone);
  float wr = g(cloud, vec3(vPos.x*1.35, vPos.yz*.14), .030*skin*(.35+.65*dark));       // wrinkles that go round her as the ribs do
  float w2 = g(cloud, vec3(vPos.x*3.6, vPos.yz*.5), .0075*skin);
  float fi = g(cloud, vec3(vQ.x*.16, vQ.yz*1.5), .020*ten + .010*bone + .006*wet + .015*skin);             // cords along a limb
  float ve = g(cords, vPos*.17 + vec3(.1,.4,.2), .012*skin*sat(thin+.35) + .02*wet);
  float sc = g(cloud, vec3(vQ.x*2.3, vQ.y*.35, vQ.z*2.1), .0035*metal);
  vec3 seams = abs(fract(vQ*vec3(3.1,2.6,2.6)+.5)-.5)/vec3(3.1,2.6,2.6);
  float seam = 0.;
  { float s1 = smoothstep(.012,.004, seams.x); seam = s1*metal; dh += vec2(dFdx(s1),dFdy(s1))*-.006*metal; }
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
  cWet = mix(cWet, C(.035,.035,.05), ink);
  vec3 cBone = mix(C(.89,.86,.78), C(.62,.54,.49), sat((1.-ao)*1.1+(.5-fi)*.9)); float gum = 1.-smoothstep(.55,.99,vMat.y); cBone = mix(cBone, mix(C(.60,.46,.44), C(.22,.14,.18), dark), gum*.85); cBone = mix(cBone, C(.60,.58,.56), dark*.5); cBone = mix(cBone, C(.33,.31,.32), dark*.6*smoothstep(.42,.6,mid)); cBone *= .82+.3*po2;
  vec3 cTen = mix(C(.86,.78,.72), C(.66,.44,.44), smoothstep(.62,.36,fi)*.9); cTen = mix(cTen, C(.27,.235,.28), dark*.85);
  vec3 cMet = mix(C(.105,.11,.13), C(.27,.265,.28), sat(curve*1.6)*.8 + smoothstep(.62,.75,sc)*.35)*(1.-.7*seam);
  cMet = mix(cMet, C(.30,.17,.14), smoothstep(.58,.72,mid+.12*(1.-ao))*.25);
  if (slot > .5) { // ordered textures, if they have come: one layer a stuff
    vec2 uv = vec2(vPos.x, abs(N0.y)>.7 ? vPos.z : vPos.y)*.35;
    cSkin *= texture(painted, vec3(uv,0.)).rgb*2.; cWet *= texture(painted, vec3(uv,1.)).rgb*2.; cBone *= texture(painted, vec3(uv,2.)).rgb*2.; cTen *= texture(painted, vec3(uv,3.)).rgb*2.; cMet *= texture(painted, vec3(uv,4.)).rgb*2.;
  }
  vec3 base = cSkin*skin + cWet*wet + cBone*bone + cTen*ten + cMet*metal;
  base *= mix(vec3(1.), vec3(.55,.40,.46), vState.z);                       // a wound greys and darkens
  float gore = 0., rim = 0.;
  for (int i=0;i<5;i++){ vec4 w=wounds[i]; if (w.w<.01) continue; vec3 d=vec3(vPos.x-w.x, vPos.y-w.y, abs(vPos.z)-abs(w.z)); d.x += d.y*.45; float s=min(1.,w.w*3.), k=length(d*vec3(1./(.10+w.w*.20),1./(.26+w.w*.34),1.1)); k += ((fine-.5)*.55+(mid-.5)*.4)*smoothstep(.2,1.,k); gore=max(gore, smoothstep(1.02,.86,k)*s); rim=max(rim, smoothstep(2.1,1.,k)*s); }
  gore *= 1.-metal; ao *= 1.-.55*gore; base = mix(base, C(.60,.38,.43), rim*.65); base = mix(base, mix(C(.10,.03,.07), C(.36,.13,.20), smoothstep(.35,.75,fi+.25*(mid-.5))), gore); wet = max(wet, gore); skin *= 1.-gore;
  float flesh = 1.-metal, live = skin + wet + ten*.7 + bone*.15;

  // ---- how it shines
  float rough = skin*(.50 - .10*dark + .16*(po-.4)) + wet*.26 + bone*(.46+.2*(fi-.5)) + ten*.36 + metal*(.30+.35*(sc-.35)+.2*sat(1.-ao));
  rough = clamp(rough, .12, .9);
  float gloss = (skin*(.34+.30*dark) + wet*1. + ten*.6 + bone*.22 + metal*.10)*(.35+.9*smoothstep(.34,.60,fine*.5+mid*.5));
  float nv = sat(dot(N,V));
  vec3 oil = .5+.5*cos(6.283*(vec3(.02,.30,.56) + nv*.9 + big*1.6));
  vec3 f0 = mix(vec3(.035), mix(vec3(.27,.28,.31), oil*.34+.10, .22), metal);

  float sh = shade(vW, N0), kl = dot(N,keyDir), rl = dot(N,rimDir);
  vec3 wrap = mix(vec3(.10), vec3(.34,.24,.22), live);
  vec3 kd = clamp((vec3(kl)+wrap)/(1.+wrap),0.,1.); kd *= kd*.35+.65;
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
  vec3 R = reflect(-V,N), Nw = normalize(mix(N,N0,.55)), Rw = reflect(-V,Nw);
  float so = sat(ao*1.15); so *= so;
  col += (spec(N,V,keyDir,rough,f0)*KEY*sh + spec(N,V,rimDir,rough,f0)*RIM*so) * .9;
  col += room(R,rough)*fres(f0,nv,rough)*so*mix(.75,1.15,metal);
  float gr = .17;
  col += gloss*((spec(Nw,V,keyDir,gr,vec3(.04))*KEY*sh*.8 + spec(Nw,V,rimDir,gr,vec3(.04))*RIM*so*.7) + room(Rw,gr)*fres(vec3(.035),dot(Nw,V),gr)*so*.95);

  // ---- light of her own
  float run = pow(.5+.5*sin(vPos.x*.75 + time*1.15), 14.);
  vec3 ember = mix(C(.62,1.,.86), C(.70,.80,1.), smoothstep(.3,.7,big));
  float gl = glow*(1.-ink*.0)*(.75+.25*sin(time*1.3+vPos.x*4.)) ;
  col += ember*gl*gl*2.1*(.35+.65*pow(nv,1.4)) + ember*glow*.12;
  col += ember*run*(vein*.55+.05)*(.25+thin)*skin*.35;
  col += C(.95,.62,.62)*gore*gore*smoothstep(.5,.75,mid)*(.16+.07*sin(time*2.4+vPos.x*3.));
  float li = vState.y; col += li*(C(.70,1.,.92)*(.10+.65*pow(1.-nv,2.2)) + base*.35);
  col += vState.w*C(1.,.97,.90)*(.35+.9*pow(1.-nv,2.));
  #ifdef SHEET
  // thin skin: branching veins, rose light near the root of it, sea-green and nearly clear at the edge
  float e1 = texture(cords, vPos*.20).a, e2 = texture(cords, vPos*.47+.3).a, vv = smoothstep(.16,.42,e1) + .55*smoothstep(.18,.5,e2);
  float edge = smoothstep(.25,1.,vQ.y), face = pow(1.-nv,2.);
  vec3 thinC = mix(mix(C(.78,.60,.60), C(.52,.60,.64), edge), mix(C(.32,.21,.29), C(.20,.35,.38), edge), dark);
  col = thinC*(amb(N)*.55 + KEY*(.10+.16*sat(abs(kl)))*mix(.5,1.,sh) + RIM*(.10+.30*sat(-rl)+.16*sat(rl))) + (spec(Nw,V,keyDir,.28,vec3(.04))*KEY*sh + spec(Nw,V,rimDir,.28,vec3(.04))*RIM)*.8 + room(Rw,.3)*fres(vec3(.04),dot(Nw,V),.3)*.6;
  col += C(1.,.80,.72)*(1.-edge)*(1.-edge)*smoothstep(.35,.65,big*.5+mid*.5)*mix(.62,.26,dark);
  col = mix(col, col*.45 + mix(C(.55,.36,.40),C(.40,.20,.27),dark)*.10, sat(vv)*.75);
  col += ember*vState.y*.4 + vState.w*.5;
  float a = sat(mix(.72,.42,edge) + vv*.42 + face*.35 + (spec(Nw,V,rimDir,.3,vec3(.04))*RIM).g*.5) * smoothstep(.0,.30, vBake.x*1.2 - .5 + (fine-.5)*.25);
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
export const PAINTS = ['#4d7fae', '#5f8a4e', '#a8403a', '#d8d2c2', '#5b8fb8', '#c9a63c'];
