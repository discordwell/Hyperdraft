// Her body as a hand would draw it (an attempt, for the bench only: ?manner=pen|chalk|atlas|oil|gouged|line). Two passes. The first goes over her skin and puts
// down the marks: every stroke, dab and dot has its place in her own rest coordinates, so it cannot swim or crawl when she moves; only which marks are there
// follows the light. The second goes over the glass and draws the contour, from how deep things lie, with a weight that also lives on her skin.
import * as THREE from 'three';
import { COMMON, CRATE_V, GASH, VERT } from './look.ts';
import type { Shared } from './look.ts';
import { CUT_F, CUT_V, made } from './cuts.ts';
import type { Cut, Made } from './cuts.ts';

export const MANNERS = ['pen', 'chalk', 'atlas', 'oil', 'gouged', 'line'] as const;
export type Manner = (typeof MANNERS)[number];

/** What the marks have in common: a number out of a place, and strokes along one direction with ends of their own. */
const MARKS = /* glsl */ `
uniform int manner; uniform float drawing, alive, dots, per1; uniform sampler3D cloud;
#define PEN 0
#define CHALK 1
#define ATLAS 2
#define OIL 3
#define GOUGED 4
#define LINE 5
#define H(r,g,b) vec3(r,g,b)
const vec3 INKED = vec3(.141,.122,.114), THING = vec3(.957,.925,.855), PAGE = vec3(.886,.843,.741);   // the pen: the same for her, for ships, for people
float h1(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p = fract(p*.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
// soft noise that shows no grid, however near it is looked at
float soft(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x), f.y), mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x), f.y), f.z); }
float soft2(vec3 p){ return soft(p)*.65 + soft(p*2.13+7.7)*.35; }
// a mark keeps its place from one drawing to the next, and only leans a little: alive is how much
float lean(vec2 id){ return (h1(id + 17.*drawing) - .5)*alive; }
// strokes: t across them in lines (ft: how much of a line one dot of the picture is), s along them in units of hers; dark 0..1 is how much is asked for.
// Each begins and ends where it likes, swells in the middle, and is there or not as a whole. x: how hard the pen is pressed there 0..1, y: how far from its middle
vec2 stroke(float s, float t, float dark, float run, float seed){
  t += (soft(vec3(s*.9, t*.06, seed*3.7)) - .5)*1.3 + lean(vec2(seed, 3.))*.3;
  float i = floor(t), f = t - i, a = s/run + h1(vec2(i, seed))*7.31, n = floor(a), e = a - n, r = h1(vec2(i*1.7 + seed, n));
  float here = dark + (r - .5)*.40 + lean(vec2(i + n*31., seed))*.35, on = smoothstep(.0,.20, here)*step(.02, dark);
  float swell = smoothstep(0.,.18,e)*smoothstep(1.,.62,e), mid = .5 + (h1(vec2(i, seed+9.)) - .5)*.30 + lean(vec2(i, n + seed))*.25;
  return vec2(on*swell*(.45 + .65*clamp(here,0.,1.)), abs(f - mid));
}
float strokes(float s, float t, float ft, float dark, float run, float thick, float seed){ vec2 k = stroke(s,t,dark,run,seed); float w = k.x*thick*.5; return k.x <= .02 ? 0. : smoothstep(w + ft*.55, w - ft*.55, k.y)*min(1., w/(ft*.32)); }
// dots on a jittered grid, no larger than a pen makes them; dark 0..1
float stipple(vec2 p, float fp, float dark, float seed){
  vec2 c = floor(p); float o = 0.;
  for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec2 g = c + vec2(x,y); float r = h1(g + seed), w = dark*1.2 - r; if (w <= 0.) continue; vec2 at = g + .5 + (vec2(h1(g+seed+3.), h1(g+seed+7.)) - .5)*.8 + lean(g)*.4; float q = .15 + .17*min(1.,w*1.6); o = max(o, smoothstep(q + fp*.6, q - fp*.6, distance(p, at))); }
  return o;
}
// dabs: long cells, each of one tone. x: the dab's own number, y: how near its edge
vec2 dab(vec3 p, out vec3 at){
  vec3 c = floor(p); float a = 9., b = 9.; vec3 id = c;
  for (int z=-1;z<=1;z++) for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++){ vec3 g = c + vec3(x,y,z), j = vec3(h3(g), h3(g+11.3), h3(g+23.7)); float d = length(g + j - p); if (d < a) { b = a; a = d; id = g; at = g + j; } else if (d < b) b = d; }
  return vec2(h3(id + 5.1), b - a);
}
// chalk takes on the teeth of the paper first, and fills them when it is pressed
float chalk(float press, float tooth){ return press <= .01 ? 0. : .28*min(1.,press) + .72*smoothstep(-.20,.20, press - tooth); }
float teeth(vec3 p){ return .5 + (soft(p*1.15)*.45 + soft(p*.52+9.)*.33 + soft(p*.14+5.)*.22 - .5)*1.7; }
`;

/** The marks of one manner, for whatever stuff: its three colours, how light it lies, and which way its strokes run. */
const INK = /* glsl */ `
struct Way { float s, t, fs, ft; vec3 p; float bend, crease, vein, wet; };   // along the stroke, across it (units of hers), how much of each one dot is, and the place itself
// stuff: 1 skin 2 flesh 3 bone 4 tendon 5 metal 6 sail 7 crate 8 the dark within
void stuffs(int k, vec3 tint, out vec3 hi, out vec3 own, out vec3 lo){
  if (k == 1) { hi = H(.925,.845,.745); own = H(.77,.62,.555); lo = H(.44,.345,.40); }
  else if (k == 2) { hi = H(.82,.49,.43); own = H(.64,.30,.29); lo = H(.35,.17,.225); }
  else if (k == 3) { hi = H(.95,.91,.81); own = H(.84,.765,.65); lo = H(.53,.47,.48); }
  else if (k == 4) { hi = H(.93,.875,.77); own = H(.80,.68,.58); lo = H(.46,.375,.41); }
  else if (k == 5) { hi = H(.80,.82,.78); own = H(.50,.55,.55); lo = H(.25,.28,.34); }
  else if (k == 6) { hi = H(.87,.585,.445); own = H(.735,.385,.30); lo = H(.46,.23,.25); }
  else if (k == 7) { own = mix(tint, vec3(dot(tint,vec3(.33))), .34); own = mix(own, H(.62,.55,.45), .20); hi = mix(own, H(.96,.91,.79), .40); lo = own*H(.50,.46,.58); }
  else if (k == 9) { hi = H(.80,.36,.31); own = H(.66,.20,.18); lo = H(.40,.10,.13); }
  else { hi = H(.38,.24,.26); own = H(.26,.17,.215); lo = H(.165,.12,.17); }
}
vec4 mark(int k, vec3 tint, float L, float ao, Way w){
  vec3 hi, own, lo, col; stuffs(k, tint, hi, own, lo); float F = dots, mid = soft2(w.p*1.7), heavy = .30 + .70*smoothstep(.75,.25,L);
  L += (mid-.5)*.12; float dark = 1. - L; vec2 fd = vec2(w.ft, w.fs)*F;
  if (manner == PEN) {
    // a fine pen on cream paper: one way of strokes round the form, a second across it in the shade, a third in the dark
    vec3 paper = mix(THING, own, k == 7 ? .50 : k == 9 ? .60 : k == 6 ? .14 : k == 2 ? .16 : 0.); float o = 0., f1 = .215;
    o = max(o, strokes(w.s, w.t*F*f1, fd.x*f1, smoothstep(.24,.72,dark)*1.05-.02, .80, .60, 1.));
    o = max(o, strokes(w.s*.84 + w.t*.54, (w.t*.84 - w.s*.54)*F*.206, (fd.x*.84+fd.y*.54)*.206, smoothstep(.52,.90,dark)*1.1-.04, .60, .54, 2.));
    o = max(o, strokes(w.s*.77 - w.t*.64, (w.t*.77 + w.s*.64)*F*.19, (fd.x*.77+fd.y*.64)*.19, smoothstep(.70,.96,dark)*1.2-.04, .45, .60, 3.));
    o = max(o, w.crease); if (k == 1) o = max(o, .9*stipple(w.p.xy*F*.13, fd.x*.13*.7, .10*smoothstep(.8,.45,L), 4.));   // here and there a dot, where the skin is only a little uneven
    if (k == 8) o = max(o, smoothstep(.42,.30, L + (soft(w.p*9.)-.5)*.3));
    col = mix(paper, INKED, o*.95);
  } else if (manner == CHALK) {
    // black, red and white on a toned paper: the paper is the middle tone and stays open
    vec3 paper = H(.690,.625,.535), red = H(.60,.265,.18), black = H(.165,.14,.145), white = H(.97,.945,.88); float r = k == 6 || k == 2 ? .30 : k == 5 ? -.3 : k == 7 ? -.16 : k == 3 ? -.12 : .02;
    float tooth = teeth(w.p*F);
    vec2 a = stroke(w.s, w.t*F*.125, smoothstep(.34,.80,dark + r)*1.05, 1.0, 1.), b = stroke(w.s*.9 + w.t*.44, (w.t*.9 - w.s*.44)*F*.135, smoothstep(.62,1.,dark)*1.15, .75, 2.), c = stroke(w.s*.95 - w.t*.31, (w.t*.95 + w.s*.31)*F*.095, smoothstep(.60,.93,L)*1.1, .8, 3.);
    float R = chalk(a.x*1.05*smoothstep(.62,.12,a.y) + smoothstep(.40,.95,dark + r)*.30, tooth), B = chalk(b.x*1.10*smoothstep(.60,.10,b.y) + smoothstep(.72,1.05,dark)*.36, tooth), W = chalk(c.x*1.15*smoothstep(.62,.10,c.y) + smoothstep(.80,1.,L)*.18, tooth);
    if (k == 8) B = max(B, chalk(.80, tooth)); B = max(B, chalk(w.crease*.95, tooth));
    col = paper*(.95 + .10*tooth); if (k == 7) col = mix(col, own, chalk(.62, tooth)*.75);
    col = mix(col, red, R*(k == 7 || k == 5 ? .20 : .84)); col = mix(col, white, W*(k == 6 ? .40 : k == 2 ? .30 : .90)); col = mix(col, black, B*.90);
  } else if (manner == ATLAS) {
    // a plate in a surgical atlas: drawn on the stone with a fine crayon, dots and fibres, and coloured afterwards by hand with flat thin washes
    col = mix(hi, own, k == 1 || k == 4 ? .34 : k == 3 ? .15 : .62); col = mix(col, H(.915,.89,.825), k == 1 || k == 4 ? .22 : .12); float pool = soft2(w.p*vec3(.8,1.2,1.2)+4.);
    if (k == 1 || k == 4) { col = mix(col, H(.80,.56,.50), .38*smoothstep(.47,.55,pool) + .16*smoothstep(.55,.565,pool)); col = mix(col, H(.36,.44,.52), w.wet*.75); col = mix(col, H(.64,.20,.18), w.vein*.85); }
    if (k == 7) col = mix(col, vec3(dot(col,vec3(.33)))*H(1.06,1.,.88), .30); col *= mix(vec3(1.), H(.80,.76,.80), smoothstep(.50,.74,dark)*.75);
    vec3 crayon = H(.255,.19,.20); float o = .80*smoothstep(-.22,.22, dark*1.02 - .10 - teeth(w.p*F*1.45))*smoothstep(.10,.40,dark);
    o = max(o, .85*stipple(w.p.xy*F*.40, fd.x*.40*.75, smoothstep(.30,.95,dark), 1.)); float fib = k == 2 || k == 4 || k == 6 ? 1. : .55; o = max(o, fib*strokes(w.t, w.s*F*.24, fd.y*.24, (k == 1 || k == 5 || k == 3 ? -.14 : .20) + dark*.62, .9, .40, 5.));
    o = max(o, w.crease); col = mix(col, crayon, o*(k == 8 ? .9 : .78));
  } else if (manner == OIL) {
    // broad opaque strokes, each of one tone, laid along the form; no line anywhere
    vec3 a1, a2; float n = lean(vec2(k,1.)); vec3 g = vec3(w.s*1.5, w.t*3.6, w.bend*1.6) + (soft(w.p*2.2)-.5)*vec3(.3,.9,.4); vec2 q = dab(g, a1), q2 = dab(g*1.9 + 13., a2); float bristle = soft(vec3(w.s*3., w.t*F*.38, .3))*.6 + soft(vec3(w.s*6., w.t*F*.8, 1.3))*.4 - .5;
    float over = step(.52, q2.x), r = mix(q.x, q2.x*1.9-.95, over*.6), v = L + (r-.5)*.17 + bristle*.16 + n*.05; vec3 deep = H(.19,.16,.185);
    // five mixed on the board before he began, no more
    vec3 m1 = mix(lo, own, .52), m2 = mix(own, hi, .55); float f1 = .012; col = mix(lo, m1, smoothstep(.27-f1,.27+f1,v)); col = mix(col, own, smoothstep(.42-f1,.42+f1,v)); col = mix(col, m2, smoothstep(.58-f1,.58+f1,v)); col = mix(col, hi, smoothstep(.78-f1,.78+f1,v)); col = mix(col, deep, smoothstep(.15+f1,.15-f1,v));
    if (k == 8) col = mix(deep, H(.31,.20,.225), smoothstep(.45-f1,.45+f1, v)); if (k == 7) col = mix(col, vec3(dot(col,vec3(.33)))*H(1.06,1.,.88), .30);
    float hue = h3(floor((over > .5 ? a2 : a1)*9.)); col = mix(col, H(.47,.50,.44), .10 + .16*hue*smoothstep(.8,.3,L)); col *= .955 + .09*hue; col *= 1. + bristle*.26;
  } else if (manner == GOUGED) {
    vec3 ink = H(.12,.145,.18), paper = H(.93,.885,.775), second = H(.76,.33,.235); if (k == 6 || k == 2) paper = second; if (k == 7) paper = mix(paper, own, .75);
    float d = smoothstep(.16,.90, dark), t = w.t*F*.150 + (soft(vec3(w.s*1.1, w.t*.9, .2))-.5)*1.5 + lean(vec2(floor(w.t*F*.15),1.))*.35, i = floor(t), tri = abs(t-i-.5)*2.; d += (h1(vec2(i, floor(w.s*1.4 + h1(vec2(i,2.))*5.)))-.5)*.18 + (soft(w.p*7.)-.5)*.20; float fw = fd.x*.150*1.3;
    float o = smoothstep(tri-fw, tri+fw, d*1.14-.07); if (d < .11) o = 0.; o = max(o, w.crease); if (k == 8) o = max(o, smoothstep(.40,.34, L + (tri-.5)*.25)); if (k == 1) o = max(o, stipple(vec2(w.t,w.s*.45)*F*.07, fd.x*.07, .16*smoothstep(.98,.6,L), 4.));
    col = mix(paper, ink, o);
  } else {
    float v = L + lean(vec2(2.))*.03, f1 = .006; col = mix(own, hi, .5); col = mix(col*H(.72,.68,.80), col, smoothstep(.40-f1,.40+f1,v)); if (k == 8) col = H(.24,.17,.22); col = mix(col, H(.15,.13,.17), w.crease);
  }
  return vec4(col, heavy);
}
`;

const FLESH = /* glsl */ `
#define CREASE .20
${COMMON}
in vec3 vPos, vW, vQ; centroid in vec3 vN; in vec4 vMat, vBake, vState; in float vAnimZ, vGone, vMine, vRaw;
${GASH}
uniform sampler3D cords;
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1;
${MARKS}
${INK}
void main(){
  vec3 N0 = normalize(vN), V = normalize(cameraPosition - vW); if (dot(N0,V) < 0.) N0 = -N0;
  float ao = vBake.x, limb = smoothstep(.04,.08,vState.x), rag = (texture(cloud, vPos*.9).a-.5)*.7; int k = 1; Way w;
  // big forms first, as a hand sees them: her own body is a long barrel, and its small swellings only lean on that
  vec3 barrel = normalize(vec3(0., vPos.y - .1, vPos.z)); vec3 n = normalize(mix(N0, dot(barrel,N0) > 0. ? barrel : N0, .38*(1.-limb)));
  w.p = vPos; w.crease = 0.; w.vein = 0.; w.wet = vMat.x;
  #ifdef SHEET
  k = vQ.z > .01 ? 6 : 1; w.s = vQ.x*.9; w.t = vQ.y*vQ.z*1.15 - vQ.x*.35; w.fs = length(vec2(dFdx(w.s),dFdy(w.s))); w.ft = length(vec2(dFdx(w.t),dFdy(w.t))); w.bend = vQ.z; n = N0; ao = 1.;
  float L = .30 + .62*sat(abs(dot(N0,keyDir)))*mix(.45,1.,shade(vW,N0)) - .22*smoothstep(.35,.0,vQ.x);
  #else
  if (vMat.w + rag*.34 > .5) k = 5; else if (vMat.y + rag*.5 > .5) k = 3; else if (vMat.x + rag*.6 > .5) k = 2; else if (vMat.z + rag*.5 > .5) k = 4;
  if (ao < .16) k = 8;
  float cut = 9., rim = 0.; for (int i=0;i<5;i++) { vec3 away; cut = min(cut, gash(vPos, i, away)); } cut += (soft(vPos*9.)-.5)*.5;
  // round the form: planes laid slantwise through her, so that a line of them bends over whatever swells towards the eye
  vec4 A = vec4(vPos.x + .55*abs(vPos.z), vPos.y - .2*vPos.x, vPos.y + .55*vPos.z, vPos.x + .2*vPos.z), dA = sqrt(dFdx(A)*dFdx(A) + dFdy(A)*dFdy(A)); bool on = vState.x > .05;   // the slopes are taken before one way or the other is chosen
  w.t = on ? A.z : A.x; w.s = on ? A.w : A.y; w.ft = on ? dA.z : dA.x; w.fs = on ? dA.w : dA.y; w.bend = vPos.z;
  float turn = vBake.z*2.-1.; w.crease = smoothstep(CREASE, CREASE+.10, -turn + (soft(vPos*5.)-.5)*.22)*smoothstep(.1,.25,ao); vec2 ve = vec2(soft2(vPos*vec3(.55,1.05,1.05) + 2.), soft2(vPos*vec3(.62,1.2,1.2) + 9.)), dv = max(vec2(1e-4), fwidth(ve)), th = vec2(1.6,1.3)*mix(.5,1.4, soft(vPos*1.3)); ve = smoothstep(th + .7, th - .7, abs(ve-.5)/dv)*smoothstep(.40,.55, vec2(soft(vPos*.7+5.), soft(vPos*.7+17.))); w.vein = ve.x; w.wet = ve.y;   // vessels: thin, and they come and go
  float sh = shade(vW,N0), kl = dot(n,keyDir); float L = ao*(.20 + .16*sat(-dot(n,up)*.5+.5)) + .74*sat(kl*1.15+.06)*sh*mix(.55,1.,ao);
  // long muscles under her hide, one laid over the edge of the next: each has a line of its own, and its shade on the one below
  if (k == 1 && !on) { float m = soft(vec3(vPos.x*.19 + 5., vPos.y*2.3 + .22*vPos.x, vPos.z*1.9))*.86 + soft(vec3(vPos.x*.5, vPos.y*4.1, vPos.z*3.5)+3.)*.14, dm = max(1e-4, fwidth(m)), side = smoothstep(.2,.8,n.z*.5+.5);
    for (int i=0;i<2;i++) { float e = m - (i == 0 ? .42 : .60), here = smoothstep(.42,.58, soft(vPos*vec3(.9,1.4,1.4) + float(i)*7.)); w.crease = max(w.crease, smoothstep(1.7,.6, abs(e)/dm/per1)*here*.95); L -= .30*here*smoothstep(-.01,.012,e)*smoothstep(.10,.0,e); } }
  if (cut < 1.) { k = 9; L = cut < .62 ? .12 : .55; w.crease = smoothstep(.10,.03,abs(cut-.62)); } else if (cut < 1.55) { w.crease = max(w.crease, smoothstep(.16,.04,abs(cut-1.))); L -= .25*smoothstep(1.55,1.,cut); }
  #endif
  if (k == 6 && (manner == OIL || manner == ATLAS)) { float s = w.s; w.s = w.t; w.t = s; s = w.fs; w.fs = w.ft; w.ft = s; }
  L += (texture(cloud, vec3(vPos.x*1.35, vPos.yz*.14)).a-.5)*.16*(1.-limb);   // folds that go round her as the ribs do
  // where the form turns away at its edge a pen or a chalk lays short strokes, whatever the light
  if (manner != OIL && manner != LINE) L -= .34*pow(1.-sat(dot(N0,V)), 2.2)*(k == 6 ? 0. : 1.);
  L = sat(L + .25*vState.y);
  g1 = mark(k, vec3(0.), L, ao, w); vec3 vn = mat3(viewMatrix)*N0;
  g0 = vec4(-(viewMatrix*vec4(vW,1.)).z, float(k) + (vState.x > .05 ? 10. : 0.), vn.x/max(.12,abs(vn.z)), vn.y/max(.12,abs(vn.z)));
  // the weight of the line here: heavy where the form turns from the light, and never quite even
  float press = soft2(vPos*3.2 + drawing*.21*alive); g1.a = sat(g1.a*(.25 + 1.5*press));
}`;
const CRATE_F = /* glsl */ `
${COMMON}
uniform sampler2D letters;
in vec3 vL, vW, vN, vT; in vec4 vTag; in vec2 vUv; flat in float vFace; in vec4 vState;
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1;
${MARKS}
${INK}
void main(){
  vec3 N = normalize(vN); float fold = 0.; if (vFace > .5) { float f = fract(vL.x*6.5); fold = smoothstep(.5,.6,f)-smoothstep(.9,1.,f); }
  float sh = shade(vW,N), L = .24 + .66*sat(dot(N,keyDir)*1.2+.18)*sh + .10*smoothstep(-1.,1.,vL.y) - .22*fold; Way w; w.p = vW + vTag.z*3.; w.s = vL.y*.37; w.t = vL.x*.52 + vTag.z*3.; w.bend = vL.z; w.fs = length(vec2(dFdx(w.s),dFdy(w.s))); w.ft = length(vec2(dFdx(w.t),dFdy(w.t))); w.crease = 0.; w.vein = 0.; w.wet = 0.;
  float ink = vFace > .5 ? texture(letters, vec2(vUv.x, (floor(vTag.w*7.99)+vUv.y)/8.)).a : 0.; vec3 tint = pow(vT, vec3(1./2.2));
  g1 = mark(7, tint, sat(L), 1., w); if (manner != PEN && manner != GOUGED) g1.rgb = mix(g1.rgb, H(.93,.89,.80), ink*.75);
  g1.a = .35; vec3 vn = mat3(viewMatrix)*N; g0 = vec4(-(viewMatrix*vec4(vW,1.)).z, 7. + floor(vTag.z*97.)*.01 + (vFace > .5 ? .0 : .3), vn.xy/max(.12,abs(vn.z)));
}`;

/** The pass over the glass: the ground, and the contour. */
const GLASS = /* glsl */ `
precision highp float; precision highp sampler3D;
uniform sampler2D depths, marks; uniform vec2 size; uniform float unit, per; uniform vec3 world; in vec2 at; out vec4 outColor;
float sat(float v){ return clamp(v,0.,1.); }
${MARKS}
// what she is drawn on. p: a place on the page, in its own pixels
vec3 sheet(vec2 p, float f){
  float b = soft2(vec3(p*.006,.6)), fine = soft2(vec3(p*.5,.1));
  if (manner == PEN || manner == ATLAS) { // the lines of the sky go round the world that hangs in it, and leave the clouds open; the stars are dots of ink
    bool pen = manner == PEN; vec3 paper = pen ? PAGE : H(.915,.89,.825), ink = pen ? H(.228,.204,.192) : H(.27,.25,.27); vec3 c = paper*(.972 + .03*b + .025*fine); vec2 q = p - world.xy; float r = length(q), R = world.z, an = atan(-q.y,-q.x), o = 0., one = f;
    float cl = soft2(vec3(p*vec2(.0030,.0052),.2)), fall = smoothstep(.40,.72,cl);
    vec2 cell = floor(p/46.), at = (cell + .15 + .7*vec2(h1(cell+3.),h1(cell+8.)))*46.; float big = h1(cell+21.); vec2 dd = abs(p-at); float star = big > .62 ? smoothstep(1.+big*.9, .4+big*.9, length(dd)) : 0.; if (big > .965) star = max(star, smoothstep(.9,.3,min(dd.x,dd.y))*smoothstep(8.,2.,max(dd.x,dd.y)));
    // rings: two broad bands and what is between them, seen from a little above; before the world below, behind it above
    vec2 g = vec2(q.x*cos(.30) - q.y*sin(.30), q.x*sin(.30) + q.y*cos(.30)); float rr = length(vec2(g.x, g.y/.20))/R; bool front = g.y > 0.; float band = smoothstep(1.42,1.45,rr)*smoothstep(2.28,2.25,rr)*(1.-.9*smoothstep(1.86,1.88,rr)*smoothstep(1.97,1.95,rr)); bool inRing = band > .5 && (front || r > R);
    if (inRing) { float t = rr*R*.16, wide1 = .20 + .24*soft(vec3(rr*30.,1.,1.)) + .20*smoothstep(-.4,1.,-g.x/R)*step(r,R*1.05), fw = length(vec2(dFdx(t),dFdy(t))); o = smoothstep(wide1+fw*.6, wide1-fw*.6, abs(fract(t)-.5)*2.)*.62; star = 0.; if (!pen) c = mix(c, H(.74,.70,.62), .45); }
    else if (r < R) { vec3 n = vec3(q.x,-q.y,sqrt(max(0.,R*R-r*r)))/R; float l = sat(dot(n,normalize(vec3(-.62,.62,.42)))*1.1+.06), belt = soft2(vec3(n.y*5.+.6*soft(vec3(p*.01,2.)), n.x*.7, 1.)), d = 1.-l + (belt-.5)*.42; star = 0.; float la = asin(clamp(n.y*.955 - n.x*.296,-1.,1.))*R + 14.*n.z; if (!front && band > .1) d += .0;
      if (pen) { o = strokes(q.x/70., la*.17, one*.17*max(1.,.7/max(.25,n.z)), smoothstep(.20,.85,d)*1.05-.03, 1.9, .54, 11.); o = max(o, strokes((q.x+q.y)/99., (q.y-q.x)*.707*.18, one*.18, smoothstep(.62,1.05,d)-.05, .9, .5, 12.)); o *= .80; }
      else { c = mix(c, H(.60,.66,.64), .42 + .25*smoothstep(.44,.52,belt)); c *= mix(1.,.80,smoothstep(.35,.9,d)); o = .62*smoothstep(-.22,.22, d*.95 - .12 - teeth(vec3(p*1.35,2.)))*smoothstep(.15,.5,d); }
      float shadow = smoothstep(.045,.0,abs(rr-1.62)-.16)*step(0.,-g.y+R*.02); o = max(o, .0*shadow); }
    else { if (pen) o = strokes(an*r/70. + 9., r*.154 + 4.*soft(vec3(p*.006,3.)), one*.154, (1.-fall)*1.10-.42, 3.2, .26, 6.)*.62*smoothstep(R+4.,R+16.,r);
      else { float pool = soft2(vec3(p*vec2(.0026,.0042),5.)); c = mix(c, H(.70,.735,.72), .55*smoothstep(.47,.505,pool) + .22*smoothstep(.505,.475,pool)*smoothstep(.45,.475,pool)); c = mix(c, H(.60,.64,.64), .45*smoothstep(.60,.63,pool)); } }
    o = max(o, smoothstep(1.5,.5,abs(r-R))*(inRing ? 0. : .85)); float e1 = min(min(abs(rr-1.435),abs(rr-2.265)),min(abs(rr-1.87),abs(rr-1.96)))*R*mix(1.,.22,abs(g.y)/max(1.,length(vec2(g.x*.2,g.y)))); if (front || r > R) o = max(o, .7*smoothstep(1.1,.3,e1));
    return mix(c, ink, max(o, star*.9)); }
  if (manner == CHALK) { float tooth = teeth(vec3(p,1.)); vec3 c = H(.690,.625,.535)*(.95 + .10*tooth)*(.975+.05*b);
    vec2 k = stroke((p.x*.9 + p.y*.44)/78., (p.y*.9 - p.x*.44)*.085, smoothstep(.55,.80, soft2(vec3(p*.0032,7.)))*.8, 2.2, 8.); return mix(c, H(.97,.945,.88), .42*chalk(k.x*.62*smoothstep(.62,.1,k.y), tooth)); }
  if (manner == OIL) { vec3 i1, i2; float turn = .25 + .5*(soft2(vec3(p*.0016,5.))-.5); vec2 r = vec2(p.x*cos(turn) + p.y*sin(turn), p.y*cos(turn) - p.x*sin(turn)); vec2 q = dab(vec3(r.x*.013, r.y*.036, .5) + (soft(vec3(r*vec2(.012,.03),2.))-.5)*.8, i1), q2 = dab(vec3(r.x*.022, r.y*.06, 3.5), i2); float br = soft(vec3(r.x*.02, r.y*.42, .3))*.6 + soft(vec3(r.x*.05, r.y*.9, .7))*.4 - .5;
    float v = soft2(vec3(p.x*.0020, p.y*.0044, 2.))*.8 + p.y/934.*.22 + (q.x-.5)*.10 + (q2.x > .6 ? (q2.x-.8)*.25 : 0.) + br*.05; vec3 c = mix(H(.375,.415,.41), H(.62,.625,.555), smoothstep(.34,.76, floor(v*22.)/22.)); c = mix(c, H(.70,.60,.51), smoothstep(.62,.80,v)*.45); return c*(.975+.05*h3(floor(i1*9.)))*(1.+br*.18); }
  if (manner == GOUGED) { float cl = soft2(vec3(p.x*.0022, p.y*.007, .9)), d = smoothstep(.46,.72,cl), t = (p.y + 14.*soft(vec3(p*.004,4.)))*.13, i = floor(t), tri = abs(t-i-.5)*2., cut = d*.62 + (h1(vec2(i, floor(p.x*.006 + h1(vec2(i,3.))*5.)))-.5)*.3; return mix(H(.50,.605,.555), H(.80,.815,.70), d < .04 ? 0. : smoothstep(tri-f*.2, tri+f*.2, cut-.08))*(.985 + .03*fine); }
  return H(.84,.87,.80)*(.985 + .03*b);
}
void main(){
  vec4 me = texture(depths, at), m = texture(marks, at); vec2 px = 1./size, p = vec2(at.x,1.-at.y)*size/per; float D = me.x > 0. ? me.x : 999.;
  // the nearest place where something lies clearly before this: how far off, measured in how thick a line that place asks for
  float k = per, ink = 0., W = manner == PEN ? 2.0 : manner == CHALK ? 3.4 : manner == ATLAS ? 1.25 : manner == OIL ? 0. : manner == GOUGED ? 4.4 : 3.0, bite = soft2(vec3(p*(manner == GOUGED ? .16 : .05), .5 + drawing*3.1*alive));
  if (W > 0.) for (int r = 1; r <= 6; r++) { float R = float(r)/6.*W*1.5; for (int i = 0; i < 12; i++) {
    float t = 6.2832*(float(i) + .5*float(r&1))/12.; vec2 o = vec2(cos(t),sin(t))*R*k; vec4 q = texture(depths, at + o*px); if (q.x <= 0.) continue;
    float far = R*k*unit*min(7., length(me.zw))*1.6 + .07; bool before = q.x < D - (me.x > 0. ? far : 0.), crate = me.x > 0. && abs(q.y - me.y) > .005 && q.y >= 7. && q.y < 8.4 && me.y >= 7. && me.y < 8.4;
    if (!before && !crate) continue; float own = texture(marks, at + o*px).a; if (me.x <= 0. && q.y > 21. && q.y < 21.6) own = max(own, .35); float w = W*(before ? .25 + 1.2*own : .30); if (before && me.x <= 0.) w *= 1.2; w *= (.55 + .9*bite)*smoothstep(.0,.03, before ? own : 1.);
    ink = max(ink, smoothstep(w + .35, w - .35, R)*sat(w*1.4)); } }
  vec3 col = me.x > 0. ? m.rgb : sheet(p, 1./per);
  // the ground stands off from her a little, as one leaves it when one draws the thing first
  if (manner == PEN || manner == GOUGED || manner == ATLAS) if (me.x <= 0.) { float near = 0.; for (int i = 0; i < 12; i++) { float t = .5236*float(i); near = max(near, step(.001, texture(depths, at + vec2(cos(t),sin(t))*(manner == PEN ? 6. : manner == ATLAS ? 4. : 9.)*(.7+.6*bite)*k*px).x)); } col = mix(col, manner == PEN ? PAGE : manner == ATLAS ? H(.915,.89,.825) : H(.50,.605,.555), near); }
  if (manner == CHALK) { float tooth = teeth(vec3(p,1.)); ink = chalk(ink*.92, tooth); }
  vec3 line = manner == CHALK ? H(.165,.14,.145) : manner == ATLAS ? H(.30,.21,.20) : manner == GOUGED ? H(.12,.145,.18) : manner == LINE ? H(.15,.13,.17) : INKED;
  outColor = vec4(mix(col, line, ink*(manner == ATLAS ? .85 : .95)), 1.);
}`;

const CUTS = /* glsl */ `
precision highp float; precision highp sampler3D;
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1;
float sat(float v){ return clamp(v,0.,1.); }
${MARKS}
${INK}
${CUT_F}`;

export type Drawn = { flesh: THREE.ShaderMaterial; sheet: THREE.ShaderMaterial; crate: THREE.ShaderMaterial; draw(r: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, dist: number): void; dispose(): void };
/** `at`: seconds into her breath; `drawing`: which drawing of the boil this is; `alive`: how far a mark may lean from one drawing to the next, 0..1. All three are read at each picture. */
export type ByHand = { how: Manner; at?: number; drawing?: number; alive?: number; /** dots of the canvas to one of the page */ per?: number; /** the world in the sky: where on the page, and how large */ world?: readonly [number, number, number]; /** Set by the pass itself: puts down what stands beside her in a fight. */ put?: (cuts: readonly Cut[]) => Promise<void> };
export function drawn(u: Shared, by: ByHand): Drawn {
  const own: Shared = { ...u, manner: { value: MANNERS.indexOf(by.how) }, drawing: { value: 0 }, alive: { value: 0 }, dots: { value: 78 }, per1: { value: 2 } };
  const m = (vertexShader: string, fragmentShader: string, more: Partial<THREE.ShaderMaterialParameters> = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: own, vertexShader, fragmentShader, ...more });
  const flesh = m(VERT, FLESH), sheet = m(VERT, FLESH, { defines: { SHEET: 1 }, side: THREE.DoubleSide }), crate = m(CRATE_V, CRATE_F);
  const rt = new THREE.WebGLRenderTarget(4, 4, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, type: THREE.HalfFloatType });
  rt.textures[1]!.type = THREE.UnsignedByteType; rt.textures[1]!.minFilter = rt.textures[1]!.magFilter = THREE.LinearFilter;
  const size = new THREE.Vector2(), glass = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, vertexShader: 'out vec2 at; void main(){ at = position.xy*.5+.5; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: GLASS,
    uniforms: { ...own, depths: { value: rt.textures[0] }, marks: { value: rt.textures[1] }, size: { value: size }, unit: { value: 1 }, per: { value: 2 }, world: { value: new THREE.Vector3(...(by.world ?? [1545, 330, 175])) } },
  });
  const page = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glass), flat = new THREE.OrthographicCamera(); quad.frustumCulled = false; page.add(quad);
  const back = new THREE.Scene(), front = new THREE.Scene(), pageSize = new THREE.Vector2(1, 1); let cuts: Made[] = [];
  by.put = async (list) => { const next = await Promise.all(list.map((c) => made(c, (more) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...own, ...more }, vertexShader: CUT_V, fragmentShader: CUTS, side: THREE.DoubleSide }), pageSize))); for (const c of cuts) c.dispose(); cuts = next; back.clear(); front.clear(); for (const c of cuts) (c.behind ? back : front).add(c.mesh); };
  return {
    flesh, sheet, crate,
    draw(r, scene, cam, dist) {
      own['drawing']!.value = by.drawing ?? 0; own['alive']!.value = by.alive ?? 0;
      r.getDrawingBufferSize(size); if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y);
      const tall = 2 * dist * Math.tan((cam.fov * Math.PI) / 360); // units of hers from the top of the picture to its foot, where she is
      const per = r.getPixelRatio(), dots = size.y / per / tall; glass.uniforms['unit']!.value = tall / size.y; glass.uniforms['per']!.value = own['per1']!.value = per;
      // near by or far off the marks are as large on the page: they are drawn anew at each doubling, and between two of those they go with her
      own['dots']!.value = 70 * 2 ** Math.round(Math.log2(dots / 70));
      const clear = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); const auto = r.autoClear; r.autoClear = false; pageSize.set(size.x / per, size.y / per); r.render(back, flat); r.render(scene, cam); r.render(front, flat); r.autoClear = auto; r.setRenderTarget(null); r.setClearColor(clear, a);
      r.render(page, flat);
    },
    dispose() { for (const k of [flesh, sheet, crate, glass]) k.dispose(); rt.dispose(); quad.geometry.dispose(); },
  };
}
