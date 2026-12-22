// An arm of hers: a painted arm laid on a ribbon along a curve, and a painted hand at its end that closes. Used over the fight.
import type { Reach } from "../client/fight/arms-types.ts";
import type { GL, Grid, Pic, Program } from "./gl.ts";
import { Pictures, grid, pictures, program, sizeOf } from "./gl.ts";
import { LIGHT, NOISE } from "./light.ts";
import { pace } from "../ship/watch.ts";

export const HANDS = ["plain", "claw", "clamp", "maw", "hook", "seam", "sling", "tongue", "coil", "net", "small", "fist", "eye", "gun", "shield", "bell", "jaw"] as const;
const NEAREST: Readonly<Record<string, (typeof HANDS)[number]>> = { arm: "plain", tendril: "coil", plate: "shield", spine: "claw", rib: "clamp", sail: "net", gland: "tongue", lung: "bell", nerve: "seam", battery: "gun", engine: "fist", mast: "hook", longarm: "coil", surgeonsarm: "seam", heart: "tongue", cable: "coil", lamp: "eye", fan: "net", horn: "claw", furnace: "bell", container: "fist" };
/** Parts with a hand of their own, whatever they look like in the ship. */
const OWN: Readonly<Record<string, (typeof HANDS)[number]>> = { seam: "seam", sling: "sling" };
const handOf = (looks: string): string => { const k = OWN[looks] ?? ((HANDS as readonly string[]).includes(looks) ? looks : NEAREST[looks] ?? "plain"); return pictures.includes(`hand/${k}-open`) ? k : "plain"; };
const POINTS = 28;
const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const hashed = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

const SCREEN = `uniform vec2 field;vec4 onto(vec2 p){return vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const ARM_V = `${SCREEN}
#define N ${POINTS}
in vec2 at;uniform vec4 bone[N];/* x, y, half its width, how far along in widths */uniform float fat;out vec2 uv;out vec2 way;out float along;out float px;
vec4 knot(int i){return bone[clamp(i,0,N-1)];}
void main(){float f=at.x*float(N-1);int i=int(min(floor(f),float(N-2)));float t=f-float(i);vec4 a=knot(i-1),b=knot(i),c=knot(i+1),d=knot(i+2);
 vec4 p=.5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t),v=.5*((c-a)+2.*(2.*a-5.*b+4.*c-d)*t+3.*(3.*b-a-3.*c+d)*t*t);
 way=normalize(v.xy+vec2(1e-4,0));float w=p.z+fat;vec2 n=vec2(way.y,-way.x);uv=vec2(p.w,at.y*2.-1.);along=at.x;px=w;gl_Position=onto(p.xy+n*uv.y*w);}`;
const ARM_F = `${NOISE}${LIGHT}
in vec2 uv;in vec2 way;in float along;in float px;out vec4 o;uniform sampler2D skin,relief;uniform float fat,tired,lit1,seed,pull,now,root;uniform vec3 tint;
void main(){float v=uv.y,rim=1.-smoothstep(1.-2.2/max(px,2.),1.,abs(v));
 if(fat>0.){float s=1.-smoothstep(.45,1.,abs(v));float a=s*.62*smoothstep(root*.7,root*2.2,along);o=vec4(vec3(.004,.008,.012)*a,a);return;}
 float u=abs(mod(uv.x*.21+seed*3.,2.)-1.);vec2 q=vec2(u,.5-v*.485);vec4 c=texture(skin,q),r=texture(relief,q);if(mod(uv.x*.21+seed*3.,2.)<1.)r.x=1.-r.x;
 float g=clamp(v,-1.,1.);vec3 n0=normalize(unpack(r)*vec3(1.,.55,1.)+vec3(0,g*.75,0)),n=n0;
 float cord=sin(uv.x*1.7-now*2.2)*pull;n.x+=cord*.25;n=normalize(n);
 /* the picture lies along x; turned the way the arm goes, y up */
 vec2 d=vec2(way.x,-way.y);n=vec3(d.x*n.x-d.y*n.y,d.y*n.x+d.x*n.y,n.z);
 vec3 k=mix(c.rgb,vec3(.23,.16,.17),1.-smoothstep(.3,.8,c.a))*tint;float edge=sqrt(max(0.,1.-g*g));k*=.30+.70*edge;
 vec3 e=lit(k,normalize(vec3(n0.x,n0.y*.6,n0.z)),n,r.a*.35+.35*(1.-edge),1.05,1.);
 e+=COLD*pow(1.-edge,2.2)*(.10+.40*smoothstep(-.4,.8,n.y))*.75;
 float ld=pow(max(0.,sin(uv.x*.55-now*2.3+seed*6.)),10.);e+=c.rgb*vec3(1.,.5,.45)*ld*.35;
 float gr=dot(e,vec3(.3,.55,.15));e=mix(e,vec3(.62,.60,.585)*(.25+1.25*pow(clamp(gr,0.,1.),.55)),tired*.8);e+=lit1*(c.rgb*.5+COLD*(1.-edge)*.5);
 float base=1.-smoothstep(0.,root*1.6,along);e=mix(e,vec3(.32,.265,.30)*(.45+1.5*pow(max(gr,0.),.7)),base*.6*(1.-tired));float a=rim*smoothstep(.12,.95,along/root+(fbm(uv*vec2(1.3,2.6)+seed)-.5)*.9);o=vec4(show(e)*a,a);}`;
const HAND_V = `${SCREEN}
in vec2 at;uniform vec4 seat;/* the wrist x, y, pixels for one picture, turn */uniform vec4 wrists;/* open x, y, shut x, y */uniform float shut,flip,grow;uniform vec2 curl;uniform float palmY;out vec2 a,b;out float reach;out vec2 loc;
void main(){vec2 l=vec2(at.x*1.5-.75,at.y*1.25-.12);loc=l;float f=clamp((l.y-palmY)/(.95-palmY),0.,1.);reach=f;
 /* the two pictures are drawn towards each other: the open fingers come in as the shut ones go out */
 vec2 lo=l,ls=l;float s=shut,t=1.-shut;lo.y=l.y;lo.y=palmY*min(1.,l.y/palmY)+max(0.,l.y-palmY)*(1.+.28*s*f);lo.x=l.x*(1.+.40*s*f);ls.y=palmY*min(1.,l.y/palmY)+max(0.,l.y-palmY)*(1.-.22*t*f);ls.x=l.x*(1.-.28*t*f);
 a=vec2(wrists.x+lo.x*flip,wrists.y-lo.y);b=vec2(wrists.z+ls.x*flip,wrists.w-ls.y);
 vec2 p=l;p.x+=curl.x*f*f*.5+curl.y*sin(f*3.)*.12;p*=grow;float c=cos(seat.w),z=sin(seat.w);p=vec2(c*p.x-z*p.y,z*p.x+c*p.y);gl_Position=onto(seat.xy+vec2(p.x,-p.y)*seat.z);}`;
const HAND_F = `${NOISE}${LIGHT}
in vec2 a,b;in float reach;in vec2 loc;out vec4 o;uniform sampler2D skinA,reliefA,skinB,reliefB;uniform vec4 seat;uniform sampler2D armSkin;uniform vec4 wrists;uniform float metal,palmY;uniform float shut,flip,tired,lit1,shadow,seed,now;uniform vec3 tint;
vec4 of(sampler2D t,vec2 p){vec2 i=step(vec2(0),p)*step(p,vec2(1));return texture(t,p)*i.x*i.y;}
void main(){float m=smoothstep(.28,.62,shut+(reach-.5)*.22+(grain(loc*22.)-.5)*.10);m=shut<=.01?0.:shut>=.99?1.:m;
 if(shadow>0.){vec2 ea=min(a,1.-a),eb=min(b,1.-b);float s=mix(textureLod(skinA,a,4.).a*smoothstep(0.,.07,min(ea.x,a.y)),textureLod(skinB,b,4.).a*smoothstep(0.,.07,min(eb.x,b.y)),m);s=smoothstep(.02,.75,s)*.6*smoothstep(.0,.14,loc.y);o=vec4(vec3(.004,.008,.012)*s,s);return;}
 vec4 ca=of(skinA,a),cb=of(skinB,b),c=mix(ca,cb,m);c.rgb=mix(ca.rgb*ca.a,cb.rgb*cb.a,m)/max(.001,mix(ca.a,cb.a,m));vec4 r=mix(texture(reliefA,a),texture(reliefB,b),m*cb.a/max(.001,c.a));
 float al=c.a*smoothstep(.0,.13,loc.y+(grain(vec2(loc.x*60.,3.))-.5)*.05);if(al<.01)discard;vec3 n0=unpack(r),n=n0;n.x*=flip;float ct=cos(seat.w),st=sin(seat.w);n.xy=vec2(ct*n.x-st*n.y,st*n.x+ct*n.y);
 vec4 wa=textureLod(skinA,vec2(wrists.x,wrists.y-.06),4.5);vec3 like=clamp(textureLod(armSkin,vec2(.5),6.).rgb/max(vec3(.02),wa.rgb),.3,1.8);
 if(metal>0.){float s=smoothstep(.05,-.05,loc.y-palmY*.62+(fbm(loc*vec2(16.,12.)+seed*7.)-.5)*.16)*smoothstep(.150,.110,abs(loc.x));vec3 band=texture(armSkin,vec2(fract(seed*3.+loc.y*1.05),.5+clamp(loc.x/.115,-1.,1.)*.45)).rgb;c.rgb=mix(c.rgb,band,s);like=mix(like,vec3(1),s);}
 vec3 k=c.rgb*tint*mix(like,vec3(1),smoothstep(.02,.55,loc.y)*.75),e=lit(k,n0,n,r.a*.6,1.,1.);e+=COLD*pow(1.-clamp(n.z,0.,1.),2.)*smoothstep(-.4,.8,n.y)*.22;
 float gr=dot(e,vec3(.3,.55,.15));float skinny=smoothstep(.0,.03,gr)*smoothstep(-.06,.10,(c.r-c.b)/(dot(c.rgb,vec3(.33))+.01));e=mix(e,vec3(.62,.60,.585)*(.25+1.25*pow(clamp(gr,0.,1.),.55)),tired*.8*skinny);e+=lit1*(c.rgb*.5+COLD*.25*(1.-n.z));o=vec4(show(e)*al,al);}`;

/** What an arm remembers from one frame to the next, so that what follows the hand comes after it. */
type Memory = { c1x: number; c1y: number; c2x: number; c2y: number; v: Float32Array; turn: number; spin: number; last: number; shut: number; px: number; py: number; seen: number; go: number; wx: number; wy: number };

export class Limbs {
  private readonly arm: Program; private readonly hand: Program; private readonly ribbon: Grid; private readonly leaf: Grid;
  private readonly had = new Map<string, Memory>(); private readonly bone = new Float32Array(POINTS * 4);
  private readonly gl: GL; private readonly pics: Pictures;
  constructor(gl: GL, pics: Pictures) {
    this.gl = gl; this.pics = pics; this.arm = program(gl, ARM_V, ARM_F); this.hand = program(gl, HAND_V, HAND_F); this.ribbon = grid(gl, 96, 10); this.leaf = grid(gl, 22, 26);
  }
  /** Brings the pictures that will be wanted. */
  async ready(looks: readonly string[]): Promise<void> { await Promise.all([...new Set(looks.flatMap((l) => { const k = handOf(l); return [`hand/${k}-open`, `hand/${k}-shut`]; })), "hand/arm-pale", "hand/arm-metal"].filter((n) => pictures.includes(n)).map((n) => this.pics.get(n))); }
  forget(): void { this.had.clear(); this.pics.trim(24); }
  draw(arms: readonly Reach[], now: number, calm: boolean, w: number, h: number): void { for (const a of arms) this.one(a, now, calm, w, h); for (const [id, m] of this.had) if (now - m.seen > 4) this.had.delete(id); }

  private one(a: Reach, now: number, calm: boolean, w: number, h: number): void {
    const { gl, pics } = this, kind = handOf(a.looks), open = pics.now(`hand/${kind}-open`) ?? pics.now("hand/plain-open"), shutPic = pics.now(`hand/${kind}-shut`) ?? open, skin = pics.now(a.metal ? "hand/arm-metal" : "hand/arm-pale") ?? pics.now("hand/arm-pale");
    if (open === null || shutPic === null || skin === null) return;
    const shape = sizeOf(`hand/${kind}-open`)?.hand ?? [0.5, 1, 0.08, 0.5, 0.6, 0.13], other = sizeOf(`hand/${kind}-shut`)?.hand ?? shape, g = (i: number): number => shape[i] as number;
    const seed = hashed(a.id), side = hashed(`${a.id}s`) > 0.45 ? 1 : -1, still = calm ? 0 : 1, palmR = clamp(g(5), 0.11, 0.17), px = a.size / palmR, palmUp = clamp(g(1) - g(4), 0.16, 0.6), wristR = clamp(g(2), 0.05, 0.12) * px;
    // Close by, it comes from deeper in her: between its root and the wrist there is always some arm.
    const near = Math.hypot(a.palm.x - a.root.x, a.palm.y - a.root.y) || 1, deep = Math.max(0, palmUp * px + a.size * 2.4 - near), root = { x: a.root.x - ((a.palm.x - a.root.x) / near) * deep, y: a.root.y - ((a.palm.y - a.root.y) / near) * deep };
    const dx = a.palm.x - root.x, dy = a.palm.y - root.y, far = Math.hypot(dx, dy) || 1, ux = dx / far, uy = dy / far;
    // In use it leaves her outwards, bows to one side, and comes to the palm from a little below. With nothing to do it hangs under her, the hand open and down.
    // A hand that sets off turns to where it goes before it gets there.
    let m = this.had.get(a.id); if (m !== undefined && !calm && now > m.last) { const dt = Math.min(now - m.last, 0.05), wx = (a.palm.x - m.px) / dt / a.size, wy = (a.palm.y - m.py) / dt / a.size, l = Math.hypot(wx, wy), off = clamp((l - 4) / 8), k = 1 - Math.exp(-dt * (off > m.go ? 40 : 5)); m.go += (off - m.go) * k; if (off > 0) { m.wx = wx / l; m.wy = wy / l; } }
    const quick = m === undefined || calm ? 0 : m.go, toX = m === undefined ? 0 : m.wx * quick * far * 2, toY = m === undefined ? 0 : m.wy * quick * far * 2, rest = a.on === null && a.lit < 0.5 ? clamp((dy - far * 0.25) / (far * 0.45 + 1)) * (1 - quick) : 0;
    // Hanging, it comes out of her from a little higher up, so that its faded end lies on her and not in the water.
    const rootY = root.y - a.size * 1.9 * rest;
    const slack = Math.min(Math.max(0, a.size * 11 - far) * 0.6 + far * 0.30, Math.max(0, far - palmUp * px) * 0.8), bow = (uy > 0 ? -side : side) * slack * (0.75 + 0.25 * Math.sin(now * 0.5 + seed * 9) * still);
    const grow = (1 - 0.06 * a.tired) * (1 - 0.17 * rest), reach = palmUp * px * grow, mix = (u: number, v: number): number => u + (v - u) * rest, lean = clamp(dx / far, -0.6, 0.6) * 0.5 + (seed - 0.5) * 0.22 + 0.05 * Math.sin(now * 0.6 + seed * 8) * still;
    const t1x = mix(root.x + ux * far * 0.24 - uy * bow * 1.25, root.x + side * a.size * 0.45), t1y = mix(root.y + uy * far * 0.24 + ux * bow * 1.25 - a.size * 0.8, rootY + (a.palm.y - rootY) * 0.40);
    const hx = a.on === null ? a.palm.x : a.on.x, hy = a.on === null ? a.palm.y : a.on.y, offX = hx - a.palm.x, offY = hy - a.palm.y;
    const up = Math.atan2(-(uy * far * 0.9 - ux * bow * 0.8 + offY * 2 + toY + a.limp * far * 0.9), ux * far * 0.9 + uy * bow * 0.8 + offX * 2 + toX) - Math.PI / 2, down = Math.PI + lean, aim = up + Math.atan2(Math.sin(down - up), Math.cos(down - up)) * rest + a.limp * side * 0.35;
    const t2x = a.palm.x + Math.sin(aim) * (reach + far * 0.24), t2y = a.palm.y + Math.cos(aim) * (reach + far * 0.24) + a.limp * a.size * 2;
    if (m === undefined || calm) { m = { c1x: t1x, c1y: t1y, c2x: t2x, c2y: t2y, v: new Float32Array(4), turn: aim, spin: 0, last: now, shut: a.shut, px: a.palm.x, py: a.palm.y, seen: now, go: 0, wx: 0, wy: 0 }; this.had.set(a.id, m); }
    const dt = clamp(now - m.last, 0, 0.05); m.last = now; m.seen = now;
    for (let left = dt; left > 1e-5; left -= 1 / 240) {
      const s = Math.min(left, 1 / 240), v = m.v, pull = (i: number, at: number, to: number, k: number, c: number): number => { v[i] = (v[i] as number) + s * ((to - at) * k - (v[i] as number) * c); return at + s * (v[i] as number); };
      m.c1x = pull(0, m.c1x, t1x, 70, 8.5); m.c1y = pull(1, m.c1y, t1y, 70, 8.5); m.c2x = pull(2, m.c2x, t2x, 150, 15); m.c2y = pull(3, m.c2y, t2y, 150, 15);
      const d = Math.atan2(Math.sin(aim - m.turn), Math.cos(aim - m.turn)); m.spin += s * (d * (130 + 420 * m.go) - m.spin * (13 + 21 * m.go)); m.turn += s * m.spin; m.shut += (a.shut - m.shut) * (1 - Math.exp(-s * 16));
    }
    // While it is under way the arm is drawn out straight behind the hand: a slack one would roll up at its root.
    const c1x = m.c1x + (root.x + ux * far * 0.36 - m.c1x) * quick, c1y = m.c1y + (rootY + uy * far * 0.36 - m.c1y) * quick;
    const vx = dt > 0 ? (a.palm.x - m.px) / dt : 0, vy = dt > 0 ? (a.palm.y - m.py) / dt : 0; m.px = a.palm.x; m.py = a.palm.y;
    const shake = a.tremble * still * a.size, jx = shake * 0.055 * (Math.sin(now * 71 + seed * 40) + Math.sin(now * 53 + seed * 17)), jy = shake * 0.055 * (Math.sin(now * 64 + seed * 23) + Math.sin(now * 47)), turn = m.turn + 0.035 * Math.sin(now * 0.8 + seed * 7) * still + shake * 0.0012 * Math.sin(now * 58);
    const sx = a.palm.x + jx + Math.sin(turn) * reach, sy = a.palm.y + jy + Math.cos(turn) * reach, ex = sx - Math.sin(turn) * 0.13 * px, ey = sy - Math.cos(turn) * 0.13 * px, bone = this.bone, pull = clamp((a.on === null ? 0.15 : 0.7) * (1 - a.limp) + a.tremble * 0.3);
    const wide = wristR * (1 - 0.18 * a.tired - 0.2 * a.limp), thick = 2.1; const run0 = far * 1.15; let run = 0, lx = root.x, ly = rootY;
    // The last stretch lies along the hand, so that arm and wrist are one thing.
    const w2x = ex + Math.sin(turn) * far * 0.2, w2y = ey + Math.cos(turn) * far * 0.2, soft = 0.5 * (1 - quick), k2x = w2x + (m.c2x - w2x) * soft, k2y = w2y + (m.c2y - w2y) * soft;
    for (let i = 0; i < POINTS; i++) {
      const u = i / (POINTS - 1), q = 1 - u, b0 = q * q * q, b1 = 3 * q * q * u, b2 = 3 * q * u * u, b3 = u * u * u, mid = Math.sin(Math.PI * u) * u;
      const lag = mid * still * (a.size * 0.30 * Math.sin(now * 1.15 - u * 5 + seed * 20) + a.size * 0.14 * Math.sin(now * 2.05 - u * 9 + seed * 5)) + shake * 0.05 * Math.sin(now * 61 - u * 14) * mid;
      const x = b0 * root.x + b1 * c1x + b2 * k2x + b3 * ex - uy * lag, y = b0 * rootY + b1 * c1y + b2 * k2y + b3 * ey + ux * lag;
      run += Math.hypot(x - lx, y - ly); lx = x; ly = y;
      const flare = 1 + 0.55 * Math.exp((-u * run0) / (a.size * 0.9)), taper = thick + (1 - thick) * Math.pow(u, 0.6), muscle = 1 + pull * (0.17 * Math.exp(-(((u - 0.72) / 0.12) ** 2)) + 0.13 * Math.exp(-(((u - 0.36) / 0.14) ** 2)) + 0.05 * Math.sin(now * 3.1 - u * 13)) - 0.05 * Math.sin(u * 9 + seed * 6);
      const r = wide * taper * (1 + (flare - 1) * (1 - u)) * (u > 0.97 ? 1 : muscle); bone.set([x, y, r, run / (wide * thick * 0.8)], i * 4);
    }
    const warm = a.metal ? 0.3 : 1, tint = (p: Program): void => { gl.uniform3f(p.at("tint"), (1 + 0.34 * warm) * (1 - a.limp * 0.66), (1 + 0.08 * warm) * (1 - a.limp * 0.56), (1 - 0.04 * warm) * (1 - a.limp * 0.44)); };
    const p = this.arm; gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4fv(p.at("bone[0]"), bone); this.bind(p, "skin", 0, skin.skin); this.bind(p, "relief", 1, skin.relief);
    gl.uniform1f(p.at("tired"), a.tired); gl.uniform1f(p.at("lit1"), a.lit); gl.uniform1f(p.at("seed"), seed); gl.uniform1f(p.at("pull"), pull); gl.uniform1f(p.at("now"), calm ? 0 : now); gl.uniform1f(p.at("root"), clamp((a.size * 1.5) / Math.max(1, run), 0.04, 0.26)); tint(p);
    const q = this.hand; const seat = (): void => {
      gl.useProgram(q.it); gl.uniform2f(q.at("field"), w, h); gl.uniform4f(q.at("seat"), sx, sy, px, turn); gl.uniform4f(q.at("wrists"), g(0), g(1), other[0] as number, other[1] as number);
      this.bind(q, "skinA", 0, open.skin); this.bind(q, "reliefA", 1, open.relief); this.bind(q, "skinB", 2, shutPic.skin); this.bind(q, "reliefB", 3, shutPic.relief); this.bind(q, "armSkin", 4, skin.skin);
      gl.uniform1f(q.at("metal"), a.metal ? 1 : 0); gl.uniform1f(q.at("shut"), clamp(Math.max(m.shut, 0.22 * rest, 0.28 * a.limp) + 0.025 * Math.sin(now * 1.3 + seed * 8) * still * (1 - m.shut))); gl.uniform1f(q.at("flip"), side); gl.uniform1f(q.at("grow"), grow); gl.uniform1f(q.at("palmY"), palmUp); gl.uniform1f(q.at("tired"), a.tired); gl.uniform1f(q.at("lit1"), a.lit); gl.uniform1f(q.at("seed"), seed); gl.uniform1f(q.at("now"), now); tint(q);
      const cross = clamp((vx * Math.cos(turn) - vy * Math.sin(turn)) / 900, -0.5, 0.5); gl.uniform2f(q.at("curl"), -cross * still + a.limp * 0.35 * side, still * 0.5 * Math.sin(now * 0.9 + seed * 5) * (1 - a.shut));
    };
    if (pace.grain) { gl.uniform1f(p.at("fat"), a.size * 0.16 + 3); this.put(this.ribbon); seat(); gl.uniform1f(q.at("shadow"), 1); this.put(this.leaf); }
    gl.useProgram(p.it); this.bind(p, "skin", 0, skin.skin); this.bind(p, "relief", 1, skin.relief); gl.uniform1f(p.at("fat"), 0); this.put(this.ribbon); seat(); gl.uniform1f(q.at("shadow"), 0); this.put(this.leaf);
  }
  private bind(p: Program, name: string, unit: number, t: Pic["skin"]): void { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); }
  private put(g: Grid): void { const { gl } = this; gl.bindVertexArray(g.vao); gl.drawElements(gl.TRIANGLES, g.count, gl.UNSIGNED_INT, 0); }
}
