// The Orders' ships in the fight: each a painting with a shape under it, on one canvas. The page says where each is, how large and how hurt; the light that
// moves over the plates, the dents, the struggle in her hands, the flash of a gun and the two halves it breaks into are made here.
import type { Spot } from "../client/fight/arms-types.ts";
import type { Hull, Hulls } from "../client/fight/hulls-types.ts";
import type { GL, Pic, Program } from "./gl.ts";
import { Pictures, Sheet, grid, pictures, program, sizeOf } from "./gl.ts";
import type { Kept } from "./ahead.ts";
import { NOISE } from "./light.ts";
import { pace } from "../ship/watch.ts";

const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const hashed = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822519); h = Math.imul(h ^ (h >>> 13), 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Its picture; a kind nobody has made one for is drawn as a picket. */
const pictureOf = (kind: string): string => [`foe/${kind}`, `gear/${kind}`].find((n) => pictures.includes(n)) ?? "foe/picket";
/** The long ship is too large to drift, and its windows are part of it. */
const FAST: ReadonlySet<string> = new Set(["everythingInItsPlace", "station"]);
/** The page draws the ship pointed at last; the long one stays behind its windows all the same. */
export const inOrder = (hulls: readonly Hull[]): readonly Hull[] => { const long = hulls.findIndex((h) => h.kind === "everythingInItsPlace" && !h.wreck); return long > 0 ? [hulls[long] as Hull, ...hulls.slice(0, long), ...hulls.slice(long + 1)] : hulls; };
/** Places on a picture, in shares of it. Where a ship's hawser is made fast; where it comes onto the winch, and where it leaves it for her. */
const TIE: Readonly<Record<string, readonly [number, number]>> = { properDistance: [0.13, 0.78] }, WINCH = { on: [0.42, 0.16], off: [0.498, 0.90] } as const;

/** The tear through it: the same for the same wreck wherever it is drawn. */
const TEAR = `
uniform vec4 tear;/* the way across it x, y, where, which half: 0 whole */
float torn(vec2 p){float a=dot(p,tear.xy)-tear.z,b=dot(p,vec2(-tear.y,tear.x));return a+.075*(abs(fract(b*4.7+tear.z*9.)*2.-1.)-.5)+.05*(grain(vec2(b*23.,tear.z*77.))-.5)+.018*(grain(p*61.)-.5);}
`;
const HULL_V = `${NOISE}
in vec2 at;uniform sampler2D relief;uniform vec2 field;uniform vec4 seat;/* middle x, y, half width, half height in pixels */uniform vec4 pose;/* roll, yaw, pitch, depth in pixels */uniform vec2 heart;
uniform vec4 palm[4];/* x, y from the middle in half sizes of it, how hard */uniform float hurt,seed,shake,now,fat;out vec2 uv,flat1;out vec3 dent;
void main(){vec2 q=at*2.-1.;q*=1.+fat;uv=vec2(q.x*.5+.5,.5-q.y*.5);vec2 px=seat.zw;float R=max(px.x,px.y);vec2 l=q*px;vec2 u=l/R;flat1=u;
 float z=textureLod(relief,uv,1.).b*pose.w;dent=vec3(0);
 for(int i=0;i<4;i++){vec2 d=u-palm[i].xy;float g=palm[i].z*exp(-dot(d,d)*9.);vec2 to=-palm[i].xy;l+=to*g*.16*R;z-=g*.18*R;dent.xy+=d*g*2.6;dent.z=max(dent.z,g);}
 for(int i=0;i<6;i++){float f=float(i),on=smoothstep(f/6.,(f+1.)/6.,hurt*1.02);if(on<=0.)continue;vec2 c=vec2(hash(vec2(f,seed*91.))-.5,hash(vec2(seed*37.,f+3.))-.5)*1.3*px/R;vec2 d=u-c;float g=on*exp(-dot(d,d)*26.);l-=c*g*.13*R;z-=g*.10*R;dent.xy+=d*g*4.2;dent.z=max(dent.z,g*.8);}
 l+=shake*R*.03*vec2(sin(now*90.+u.y*9.),cos(now*83.+u.x*7.));l-=heart*R;
 l+=z*vec2(pose.y,pose.z);l.x*=1.-pose.y*pose.y*.5;l.y*=1.-pose.z*pose.z*.5;float c=cos(pose.x),s=sin(pose.x);l=vec2(c*l.x-s*l.y,s*l.x+c*l.y);
 vec2 p=seat.xy+vec2(l.x,-l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const HULL_F = `${NOISE}${TEAR}
in vec2 uv,flat1;in vec3 dent;out vec4 o;uniform sampler2D skin,relief;uniform vec4 pose;uniform float hurt,seed,lit1,alpha,now,fat,hot,caught;uniform vec3 calmAt;/* the number: x, y, how wide */
uniform vec4 gun;/* x, y of the muzzle, how it glows before, how it flashes */
const vec3 COLD=vec3(.46,.62,.74);
void main(){vec2 in1=step(vec2(0),uv)*step(uv,vec2(1));float t=tear.w==0.?1.:torn(flat1)*tear.w;
 if(fat>0.){vec2 over=max(-uv,uv-1.);float s=textureLod(skin,clamp(uv,0.,1.),4.6).a*(1.-smoothstep(-.03,.05,max(over.x,over.y)));if(tear.w!=0.)s*=smoothstep(-.02,.14,t);s*=.42*alpha;o=vec4(vec3(.01,.02,.025)*s,s);return;}
 vec4 c=texture(skin,uv,-.6),r=texture(relief,uv);float a=c.a*in1.x*in1.y;if(tear.w!=0.)a*=smoothstep(-.004,.006,t);
 /* what blows took off its edge, in bites */
 float bite=fbm(uv*vec2(8.,8.)+seed*31.)+r.b*.55;float gone=smoothstep(.35,1.,hurt)*.44;a*=smoothstep(gone-.015,gone+.015,bite);if(a<.01)discard;
 vec2 e2=r.xy*2.-1.;vec3 n=normalize(vec3(e2,sqrt(max(.03,1.-dot(e2,e2)))));vec3 n0=n;
 float cr=dent.z;vec2 f=vec2(grain(flat1*19.+seed*7.),grain(flat1.yx*19.+seed*13.))-.5;vec2 crease=vec2(abs(fract(dot(flat1,vec2(7.3,3.1))+f.x)-.5),abs(fract(dot(flat1,vec2(-2.7,8.1))+f.y)-.5))-.25;
 n.xy+=dent.xy*1.5+crease*cr*2.2;n.xy+=vec2(pose.y,pose.z)*.9;float cs=cos(pose.x),sn=sin(pose.x);n.xy=vec2(cs*n.x-sn*n.y,sn*n.x+cs*n.y);n=normalize(n);
 /* a cold light that goes round slowly, and a second that sweeps over the plates now and then */
 float w=now*.31+seed*6.;vec3 K=normalize(vec3(-.45+.28*sin(w),.72,.52+.2*cos(w*.7)));vec3 h=normalize(K+vec3(0,0,1));
 float d0=.45+.55*max(dot(n0,normalize(vec3(-.42,.66,.62))),0.),d1=.40+.60*max(dot(n,K),0.);vec3 k=c.rgb*clamp(d1/d0,.35,2.)*1.12;
 float sw=fract(now*.085+seed)*3.2-1.6,band=exp(-pow((flat1.x*.86+flat1.y*.5-sw)*4.2,2.));
 vec3 e=k+COLD*(pow(max(dot(n,h),0.),60.)*.75+pow(max(dot(n,h),0.),12.)*.10)*(.45+dot(c.rgb,vec3(1.5)));
 e+=COLD*band*(.05+1.1*dot(c.rgb,vec3(.4))+.55*pow(max(dot(n,normalize(vec3(sw*-.4,.5,.75))),0.),24.));
 e+=vec3(.42,.66,.72)*pow(1.-clamp(n.z,0.,1.),2.6)*(.16+.4*smoothstep(-.4,.8,n.y));
 /* torn and beaten metal: dark, bright at the creases, hot for a while where it has just gone */
 e*=1.-cr*.42;e+=COLD*cr*smoothstep(.16,.25,max(crease.x,crease.y))*.10;
 float lip=smoothstep(gone+.09,gone+.012,bite)*step(.001,gone),rip=tear.w==0.?0.:exp(-max(t,0.)*34.);e=mix(e,e*.35,max(lip*.8,rip*.75));
 float cell=grain(flat1*46.+floor(now*7.)*.13);e+=vec3(1.7,.52,.16)*(rip*exp(-max(t,0.)*55.)*hot+lip*hot*.7)*(.55+.75*cell);
 e+=COLD*rip*smoothstep(.55,.8,grain(flat1*38.))*.12;
 vec2 g=flat1-gun.xy;float gd=dot(g,g);e+=vec3(1.,.42,.30)*gun.z*(exp(-gd*170.)*1.5+exp(-gd*22.)*.14);e+=vec3(1.,.86,.70)*gun.w*exp(-gd*5.)*(.25+2.6*c.rgb+.5*max(0.,dot(n.xy,normalize(gun.xy-flat1+1e-4))));
 /* the board's number stands here */
 float q=calmAt.z>0.?exp(-dot((flat1-calmAt.xy)*vec2(1.,1.5),(flat1-calmAt.xy)*vec2(1.,1.5))/(calmAt.z*calmAt.z)):0.;vec3 even=textureLod(skin,uv,4.5).rgb*.55+vec3(.006,.009,.012);e=mix(e,min(e,even*1.1),q*.82);
 e+=lit1*(c.rgb*.55+vec3(.45,.62,.70)*pow(1.-clamp(n.z,0.,1.),1.6)*.8);e=mix(e,e*vec3(1.05,.86,.84),caught*.35);
 e=clamp(e,0.,1.);e=mix(12.92*e,1.055*pow(max(e,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),e));a*=alpha;o=vec4(e*a,a);}`;
const FLASH_V = `in vec2 at;uniform vec2 field;uniform vec4 seat;/* x, y, half size, turn */out vec2 q;void main(){q=at*2.-1.;vec2 l=q*seat.z;float c=cos(seat.w),s=sin(seat.w);l=vec2(c*l.x-s*l.y,s*l.x+c*l.y);vec2 p=seat.xy+l;gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
/** The mouth of a gun: a short hard flame, then smoke that hangs. x runs the way it fires. */
const FLASH_F = `${NOISE}
in vec2 q;out vec4 o;uniform float age,seed,alpha;void main(){float n=fbm(q*vec2(3.,6.)+vec2(-age*5.,seed*40.));float fl=exp(-age*17.),x=q.x+.02;
 float cone=smoothstep(.0,.06,x)*smoothstep(.85*fl+.15,.0,x)*exp(-pow(q.y/(.05+.17*x),2.)*2.2)*(.6+.9*n);float star=exp(-dot(q,q)*70.)*1.6+exp(-abs(q.y)*70.)*exp(-abs(q.x)*7.)*.9+exp(-abs(q.x)*70.)*exp(-abs(q.y)*10.)*.6;
 vec3 hot=(vec3(1.,.93,.80)*star+mix(vec3(1.,.46,.16),vec3(1.,.90,.66),clamp(cone*1.2,0.,1.))*cone*1.7)*fl;
 vec2 s=q-vec2(.16+.34*sqrt(age),-.10*age);float r=.10+.42*sqrt(age),smoke=smoothstep(r,r*.2,length(s)+(n-.5)*.34)*exp(-age*2.6)*smoothstep(0.,.05,age)*.42;
 float a=clamp(max(max(hot.r,hot.g),hot.b),0.,1.)*.55;o=vec4(hot+vec3(.20,.23,.25)*smoke,max(a,smoke))*alpha*smoothstep(1.,.8,max(abs(q.x),abs(q.y)));}`;

/** A hawser of wire between two places, taut or slack, with a collar for every length that is still out. */
const ROPE_V = `in vec2 at;uniform vec2 field;uniform vec4 ends,how;/* half its width, how far it hangs, how it shudders, the time */out vec2 q;out vec2 way;
void main(){float t=at.x;vec2 d=ends.zw-ends.xy;float l=max(1.,length(d));vec2 g=d+vec2(0.,how.y*4.*(1.-2.*t));way=normalize(g);vec2 n=vec2(-way.y,way.x);
 vec2 p=ends.xy+d*t+vec2(0.,how.y*4.*t*(1.-t))+n*(how.z*sin(t*3.1416)*(sin(how.w*67.+t*5.)+.6*sin(how.w*41.-t*9.)));float v=(at.y*2.-1.)*1.9;p+=n*v*how.x;q=vec2(t*l,v);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const ROPE_F = `${NOISE}
in vec2 q;in vec2 way;out vec4 o;uniform vec4 ends,how;uniform vec2 left;/* lengths still out, and all there were: 0 none marked */uniform float alpha,seed;
void main(){float w=how.x,s=q.x/w,v=q.y,l=length(ends.zw-ends.xy),aa=1.2/w;
 float c=9.;for(int i=0;i<12;i++){float at=float(i)+.5-(left.y-left.x);if(float(i)>=left.y||at<0.)continue;c=min(c,abs(q.x-l*(1.-at/max(left.x,1.)))/w);}
 float collar=1.-smoothstep(1.05-aa,1.05,c),r=mix(1.,1.34,collar),e=abs(v)/r,ph=asin(clamp(v,-1.,1.));
 float f=fract(s*.40-ph*.62)-.5,strand=sqrt(max(0.,1.-4.*f*f));float body=1.-smoothstep(1.-aa-.10*(1.-collar)*(1.-strand),1.-.10*(1.-collar)*(1.-strand)+.001,e);
 vec3 n=vec3(0.,clamp(v/r,-1.,1.),0.);n.xy+=(1.-collar)*f*vec2(1.25,-1.05);n.x+=collar*clamp((q.x>0.?1.:1.)*(c-.75)*3.,0.,.9);n.z=sqrt(max(.05,1.-min(.95,dot(n.xy,n.xy))));
 vec2 a=vec2(way.x,-way.y),b=vec2(-way.y,-way.x);n=normalize(vec3(a*n.x+b*n.y,n.z));
 float g=grain(vec2(s*3.1+seed*7.,v*4.))*.6+grain(vec2(s*.31,v+seed))*.4;vec3 k=vec3(.20,.205,.21)*(.35+.65*strand)*(.55+.8*g);k=mix(k,mix(vec3(.60,.575,.53)*(.7+.4*g),vec3(.028,.030,.034),smoothstep(.62,.72,c)),collar);
 vec3 K=normalize(vec3(-.47,.70,.54)),h=normalize(K+vec3(0,0,1));vec3 x=k*(1.9*max(dot(n,K),0.)+.32+.25*n.y)+vec3(.80,.86,.92)*pow(max(dot(n,h),0.),26.)*.42*(.4+g)+vec3(.30,.42,.50)*pow(1.-n.z,2.)*.25;
 x=clamp(x,0.,1.);x=mix(12.92*x,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),x));float shade=.34*(1.-smoothstep(.9,1.85,abs(v)));o=vec4(x*body,body+(1.-body)*shade)*alpha;}`;

/** Lamplight that comes out of a window: laid over what is there as light, and hides nothing. */
const LAMP_F = `in vec2 q;out vec4 o;uniform float alpha,age;void main(){float d=dot(q,q);o=vec4(vec3(1.,.62,.26)*(exp(-d*7.)*.42+exp(-d*2.2)*.16)*smoothstep(1.,.75,sqrt(d))*(.93+.07*age)*alpha,0.);}`;

/** What is remembered of a ship between frames. */
type Memory = { gun: Spot; tie: Spot; ends: { on: Spot; off: Spot }; left: number; seen: number; hull: Hull; yaw: number; hot: number; hurt: number; kick: Spot; shot: { t: number; to: number; at: number } | null };
type Half = { readonly hull: Hull; readonly cut: string; readonly t: number; readonly side: 1 | -1 };
const tearOf = (cut: string): readonly [number, number, number] => { const a = (hashed(`${cut}a`) - 0.5) * 1.1, h = hashed(`${cut}w`); return [Math.cos(a), Math.sin(a), (h - 0.5) * 0.22]; };
/** How fast a ship drifts and rolls is its own. */
const drift = (seed: number, now: number, calm: boolean): { x: number; y: number; roll: number; yaw: number; pitch: number } => { const c = calm ? 0 : 1, s = seed * 40; return { x: 0.022 * Math.sin(now * 0.43 + s) * c, y: (0.030 * Math.sin(now * 0.61 + s * 2) + 0.012 * Math.sin(now * 1.07 + s)) * c, roll: 0.026 * Math.sin(now * 0.37 + s * 3) * c, yaw: (0.16 * Math.sin(now * 0.29 + s) + 0.05 * Math.sin(now * 0.71 + s * 2)) * c, pitch: 0.09 * Math.sin(now * 0.23 + s * 5) * c }; };

class Yard {
  private readonly gl: GL; private readonly pics: Pictures; private readonly hull: Program; private readonly flash: Program; private readonly wire: Program; private readonly lamp: Program; private readonly line; private readonly sheet; private readonly leaf;
  private readonly had = new Map<string, Memory>(); private halves: Half[] = []; private slack: { readonly hull: Hull; readonly from: Spot; readonly ends: Memory["ends"]; readonly t: number } | null = null; private readonly from = new Map<string, Memory>(); private now = 0; w = 1; h = 1;
  constructor(gl: GL) { this.gl = gl; this.leaf = grid(gl, 2, 2); this.sheet = grid(gl, 26, 26); this.pics = new Pictures(gl, this.leaf); this.hull = program(gl, HULL_V, HULL_F); this.flash = program(gl, FLASH_V, FLASH_F); this.wire = program(gl, ROPE_V, ROPE_F); this.lamp = program(gl, FLASH_V, LAMP_F); this.line = grid(gl, 40, 1); }
  async ready(kind: string): Promise<void> { await Promise.all([kind, ...(kind === "cable" ? ["hook"] : kind === "station" ? ["stationLit"] : [])].map((k) => this.pics.get(pictureOf(k)))); }
  there(kind: string): boolean { return this.pics.now(pictureOf(kind)) !== null; }
  forget(): void { this.had.clear(); this.from.clear(); this.halves = []; this.slack = null; this.pics.trim(24); }
  /** Something of its own still goes on: a flash, a half that drifts off, metal that cools. */
  busy(now: number): boolean { return this.halves.length > 0 || this.slack !== null || [...this.had.values()].some((m) => m.hot > 0.01 || Math.abs(m.left - (m.hull.rope?.left ?? m.left)) > 0.01 || (m.shot !== null && now - m.shot.at < 1.7)); }
  /** Where its gun was in the last frame, on the canvas; null for one that has not been drawn. */
  gun(id: string): Spot | null { return this.had.get(id)?.gun ?? null; }
  private memory(h: Hull): Memory { let m = this.had.get(h.id); if (m === undefined) { m = { gun: h.at, tie: h.at, ends: { on: h.at, off: h.at }, left: h.rope?.left ?? 0, seen: this.now, hull: h, yaw: 0, hot: 0, hurt: h.hurt, kick: { x: 0, y: 0 }, shot: null }; this.had.set(h.id, m); } return m; }
  fires(id: string, at: Spot): void { const m = this.had.get(id); if (m === undefined) return; const a = Math.atan2(at.y - m.hull.at.y, at.x - m.hull.at.x); m.shot = { t: this.now, to: a, at: this.now }; m.kick = { x: -Math.cos(a), y: -Math.sin(a) }; }
  breaks(id: string, wreck: string | null): void {
    const m = this.had.get(id); if (m === undefined) return; const cut = wreck ?? id; if (m.hull.rope !== undefined) this.slack = { hull: m.hull, from: this.tied(m.hull), ends: m.ends, t: this.now }; this.halves.push({ hull: m.hull, cut, t: this.now, side: -1 }); if (wreck === null) this.halves.push({ hull: m.hull, cut, t: this.now, side: 1 }); else this.from.set(wreck, m); this.had.delete(id);
  }
  frame(hulls: readonly Hull[], now: number, calm: boolean): void {
    const { gl } = this, dt = clamp(now - this.now, 0, 0.1); this.now = now;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    if (this.cold) this.warm();
    const live = this.halves.filter((x) => now - x.t < 2.6 && now >= x.t - 0.01); this.halves = live;
    for (const x of live) {
      // The half that is not kept: it turns over slowly, falls away behind, and is gone.
      const age = calm ? 1.2 : now - x.t, [cx, cy] = tearOf(x.cut), go = x.side * (0.10 + 0.62 * (1 - Math.exp(-age * 1.5))), r = x.hull.r;
      const half: Hull = { ...x.hull, wreck: false, hurt: Math.max(0.75, x.hull.hurt), hands: [], gripped: 0, aims: null, lit: 0, shake: 0, at: { x: x.hull.at.x + cx * go * r, y: x.hull.at.y - cy * go * r + age * age * r * 0.10 }, lean: x.hull.lean + x.side * (0.12 + 0.36 * age), r: r * (1 - 0.05 * age), alpha: x.hull.alpha * (1 - smooth(1.3, 2.5, now - x.t)), number: { x: -1e4, y: 0 } }; this.one(half, this.stance(half, now, calm, x.cut, x.side, null), now, calm, x.cut, x.side, Math.exp(-age * 1.1), null);
    }
    if (this.slack !== null) { const { hull: h, from, ends, t } = this.slack, age = calm ? 1 : (now - t) / 0.9; if (age >= 1) this.slack = null; else { this.rope(from, ends.on, h, 12 + h.r * 2.6 * age * age, 0, 0, h.alpha * (1 - smooth(0.4, 1, age)), now); this.rope(ends.off, h.rope!.to, h, h.r * 1.6 * age * age, 0, 0, h.alpha * (1 - smooth(0.4, 1, age)), now); } }
    const all = hulls.map((h) => { const m = this.memory(h); m.seen = now; if (h.hurt > m.hurt + 1e-3) m.hot = 1; m.hurt = h.hurt; m.hot *= Math.exp(-dt * 1.3); m.hull = h; if (h.rope !== undefined) m.left += (h.rope.left - m.left) * (calm ? 1 : 1 - Math.exp(-dt * 4)); return { h, m, stance: this.stance(h, now, calm, h.id, h.wreck ? 1 : 0, m) }; });
    // The hawsers lie under all of them: what they are made fast to covers their ends.
    for (const { h, m } of all) if (h.rope !== undefined && !h.wreck) {
      const { to } = h.rope, pull = calm || h.hands.length === 0 ? 0 : 0.035 * h.r; this.rope(this.tied(h), m.ends.on, h, h.r * (h.hands.length > 0 ? 0.04 : 0.16), pull, m.left, h.alpha, now);
      const dx = m.ends.off.x - to.x, dy = m.ends.off.y - to.y, l = Math.max(1, Math.hypot(dx, dy)), r = h.r * 0.30, at = (s: number): Spot => ({ x: to.x + (dx / l) * s * r, y: to.y + (dy / l) * s * r });
      this.rope(m.ends.off, at(2.2), h, h.r * 0.03, pull * 0.7, 0, h.alpha, now);
      const hook: Hull = { id: `${h.id} hook`, kind: "hook", wreck: false, at: at(1.0), r, lean: Math.atan2(dx, -dy), number: { x: -1e4, y: 0 }, hurt: 0, gripped: 0, hands: [], aims: null, shake: 0, lit: h.lit, alpha: h.alpha }; this.one(hook, this.stance(hook, now, true, h.id, 0, null), now, true, h.id, 0, 0, null);
    }
    for (const { h, m, stance } of all) {
      const born = h.wreck ? this.from.get(h.id) : undefined, age = born === undefined ? 9 : now - (this.half(h.id)?.t ?? now - 9); this.one(h, stance, now, calm, h.id, h.wreck ? 1 : 0, h.wreck ? Math.max(0.12, Math.exp(-age * 0.55)) : m.hot, m);
      // The same window with a lamp behind it, laid over the dark one.
      if ((h.glow ?? 0) > 0 && !h.wreck) { const lit = { ...h, alpha: h.alpha * (h.glow as number) }; this.one(lit, this.stance(lit, now, calm, h.id, 0, m, "gear/stationLit"), now, calm, h.id, 0, m.hot, m);
        const { gl, lamp: p } = this; gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("seat"), h.at.x, h.at.y, h.r * 2.5, 0); gl.uniform1f(p.at("alpha"), lit.alpha); gl.uniform1f(p.at("age"), calm ? 0 : Math.sin(now * 2.3)); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0); }
    }
    for (const [id, m] of this.had) if (now - m.seen > 3) { this.had.delete(id); this.from.delete(id); }
  }
  /** The flame of a gun, a hawser and a lamp are drawn once outside the picture as it opens: a graphics card makes a program ready when it is drawn for the first time, and the first shot of a fight was held up by it (2026-12-22). */
  private cold = true;
  private warm(): void {
    const { gl } = this, far = -1e4; this.cold = false;
    for (const p of [this.flash, this.lamp]) { gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("seat"), far, far, 1, 0); gl.uniform1f(p.at("alpha"), 0); gl.uniform1f(p.at("age"), 1); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0); }
    const p = this.wire; gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("ends"), far, far, far + 9, far); gl.uniform4f(p.at("how"), 1, 0, 0, 0); gl.uniform2f(p.at("left"), 0, 0); gl.uniform1f(p.at("alpha"), 0); gl.bindVertexArray(this.line.vao); gl.drawElements(gl.TRIANGLES, this.line.count, gl.UNSIGNED_INT, 0);
  }
  /** Where the other end of its hawser is made fast: to a ship, or off the picture. */
  private tied(h: Hull): Spot { return (h.rope?.from == null ? undefined : this.had.get(h.rope.from)?.tie) ?? { x: h.at.x - this.w * 0.6, y: h.at.y - h.r * 2 }; }
  private rope(a: Spot, b: Spot, h: Hull, hangs: number, shudder: number, left: number, alpha: number, now: number): void {
    const { gl, wire: p } = this; gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("ends"), a.x, a.y, b.x, b.y); gl.uniform4f(p.at("how"), h.r * 0.105, hangs, shudder, now); gl.uniform2f(p.at("left"), left, left > 0 ? h.rope?.of ?? 0 : 0); gl.uniform1f(p.at("alpha"), alpha); gl.uniform1f(p.at("seed"), hashed(h.id));
    gl.bindVertexArray(this.line.vao); gl.drawElements(gl.TRIANGLES, this.line.count, gl.UNSIGNED_INT, 0);
  }
  private half(cut: string): Half | undefined { return this.halves.find((x) => x.cut === cut); }
  /** How it lies on the canvas now; null while its picture has not come. */
  private stance(h: Hull, now: number, calm: boolean, cut: string, side: -1 | 0 | 1, m: Memory | null, name = pictureOf(h.kind)) {
    const pic = this.pics.now(name); if (pic === null || h.alpha < 0.004) return null;
    const seed = hashed(h.kind + (side === 0 ? h.id : cut)), d = drift(hashed(h.id), now, calm || FAST.has(h.kind)), big = Math.max(pic.w, pic.h), k = (h.r * 2.85) / big * (h.wreck ? Math.min(1.42, 0.86 / Math.max(pic.h / big, (0.62 * pic.w) / big)) : 1), hw = (pic.w * k) / 2, hh = (pic.h * k) / 2, R = Math.max(hw, hh), tear = tearOf(cut), still = calm ? 0 : 1;
    // Aiming, it turns its side to where it will fire; held, it strains against the hands, and once it is caught it lies over and only shivers.
    const aim = h.aims === null ? null : Math.atan2(h.aims.y - h.at.y, h.aims.x - h.at.x), strain = h.gripped * (1 - h.gripped * 0.7) * still, caught = smooth(0.85, 1, h.gripped);
    const to = aim === null ? 0 : Math.cos(aim) * 0.34; if (m !== null) m.yaw += (to - m.yaw) * (calm ? 1 : 0.06);
    const shot = m?.shot ?? null, age = shot === null ? 9 : now - shot.at, kick = Math.exp(-age * 7) * h.r * 0.16, list = FAST.has(h.kind) && !h.wreck ? 0 : caught * (hashed(`${h.id}l`) > 0.5 ? 1 : -1) * 0.26 + h.hurt * (seed - 0.5) * 0.24;
    const roll = -(h.lean + d.roll + list + strain * (0.07 * Math.sin(now * 7.3 + seed * 9) + 0.04 * Math.sin(now * 11.9)) + (h.wreck ? 0.35 * Math.sin(now * 0.21 + seed * 20) * still : 0)), yaw = d.yaw * (1 - caught * 0.6) + (m?.yaw ?? 0), pitch = d.pitch - caught * 0.12;
    const x = h.at.x + d.x * h.r * (1 - h.gripped) + (m?.kick.x ?? 0) * kick, y = h.at.y + d.y * h.r * (1 - h.gripped) + (m?.kick.y ?? 0) * kick, cr = Math.cos(-roll), sr = Math.sin(-roll);
    /** A place on the canvas as a place on it, in shares of its larger half. */
    const on = (p: Spot): readonly [number, number] => { const a = (p.x - x) / R, b = -(p.y - y) / R; return [cr * a - sr * b, sr * a + cr * b]; };
    // A wreck is one half: its own middle comes to the place it was given.
    const joined = h.wreck ? this.half(h.id) : undefined, whole = joined === undefined || calm ? 1 : smooth(0, 0.9, now - joined.t), heart: readonly [number, number] = h.wreck ? [tear[0] * 0.40 * whole * (hw / R), tear[1] * 0.40 * whole * (hh / R)] : [0, 0];
    const there = ([a, b]: readonly [number, number]): Spot => { const u = (a * 2 - 1) * hw, v = (1 - b * 2) * hh; return { x: x + cr * u + sr * v, y: y + sr * u - cr * v }; };
    const gun = sizeOf(name)?.gun as readonly [number, number] | undefined, muzzle = (a: number): Spot => (gun === undefined ? { x: x + Math.cos(a) * hw * 0.72, y: y + Math.sin(a) * hh * 0.72 } : there(gun));
    if (m !== null) { m.gun = muzzle(aim ?? Math.PI / 2); m.tie = there(TIE[h.kind] ?? [0.5, 0.5]); if (h.rope !== undefined) m.ends = { on: there(WINCH.on), off: there(WINCH.off) }; }
    return { pic, seed, hw, hh, R, tear, still, aim, caught, shot, age, roll, yaw, pitch, x, y, on, heart, muzzle };
  }
  private one(h: Hull, stance: ReturnType<Yard["stance"]>, now: number, calm: boolean, cut: string, side: -1 | 0 | 1, hot: number, m: Memory | null): void {
    if (stance === null) return; const { gl } = this, { pic, seed, hw, hh, R, tear, still, aim, caught, shot, age, roll, yaw, pitch, x, y, on, heart, muzzle } = stance;
    const to2 = shot !== null && age < 0.6 ? shot.to : aim ?? 0, mouth = aim === null && shot === null ? null : { ...muzzle(to2), a: to2 }, g = mouth === null ? [9, 9] as const : on(mouth), palms = new Float32Array(16);
    h.hands.slice(0, 4).forEach((p, i) => { const [a, b] = on(p), l = Math.max(1, Math.hypot(a, b)); palms.set([(a / l) * 0.85, (b / l) * 0.85, 0.35 * h.gripped + 0.65 * caught, 0], i * 4); });
    const p = this.hull, num = on(h.number), quiet = Math.abs(num[0]) > 3 ? 0 : (0.42 * Math.min(h.r, 130)) / R; gl.useProgram(p.it); gl.uniform2f(p.at("field"), this.w, this.h); gl.uniform4f(p.at("seat"), x, y, hw, hh); gl.uniform4f(p.at("pose"), roll, yaw, pitch, h.r * 0.30); gl.uniform2f(p.at("heart"), ...heart);
    gl.uniform4fv(p.at("palm[0]"), palms); gl.uniform1f(p.at("hurt"), h.wreck ? Math.max(0.72, h.hurt) : h.hurt); gl.uniform1f(p.at("seed"), seed); gl.uniform1f(p.at("shake"), h.shake * still); gl.uniform1f(p.at("now"), calm ? 3 : now); gl.uniform4f(p.at("tear"), tear[0], tear[1], tear[2], side);
    gl.uniform1f(p.at("lit1"), h.lit); gl.uniform1f(p.at("alpha"), h.alpha); gl.uniform1f(p.at("hot"), hot); gl.uniform1f(p.at("caught"), caught); gl.uniform3f(p.at("calmAt"), num[0], num[1], quiet);
    gl.uniform4f(p.at("gun"), g[0], g[1], h.aims === null || h.wreck ? 0 : 0.45 + 0.25 * Math.sin(now * 3.1 + seed * 9) * still, Math.exp(-age * 11));
    this.bind(p, "skin", 0, pic.skin); this.bind(p, "relief", 1, pic.relief); gl.bindVertexArray(this.sheet.vao);
    for (const fat of pace.grain ? [0.12, 0] : [0]) { gl.uniform1f(p.at("fat"), fat); gl.drawElements(gl.TRIANGLES, this.sheet.count, gl.UNSIGNED_INT, 0); }
    if (mouth !== null && shot !== null && age < 1.6) { const f = this.flash; gl.useProgram(f.it); gl.uniform2f(f.at("field"), this.w, this.h); gl.uniform4f(f.at("seat"), mouth.x, mouth.y, h.r * 1.15, mouth.a); gl.uniform1f(f.at("age"), Math.max(0, age)); gl.uniform1f(f.at("seed"), seed); gl.uniform1f(f.at("alpha"), h.alpha); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0); }
  }
  private bind(p: Program, name: string, unit: number, t: Pic["skin"]): void { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); }
}
const open = (canvas: HTMLCanvasElement, keep: boolean): GL => { const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: keep, powerPreference: "high-performance" }); if (gl === null) throw new Error("no WebGL 2 here"); return gl; };
const wipe = (gl: GL, canvas: HTMLCanvasElement): void => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); };

export const createHulls = (canvas: HTMLCanvasElement): Hulls & Kept => {
  const gl = open(canvas, false), yard = new Yard(gl), sheet = new Sheet(canvas);
  return {
    draw(hulls, now, calm) { if (!sheet.turn(hulls, yard.busy(now), calm)) return; wipe(gl, canvas); yard.frame(inOrder(hulls), now, calm); },
    fires(id, at) { yard.fires(id, at); },
    breaks(id, wreck) { yard.breaks(id, wreck); },
    gun(id) { return yard.gun(id); },
    there(kind) { return yard.there(kind); },
    size(w, h, dpr) { sheet.size(w, h, dpr); yard.w = sheet.w; yard.h = sheet.h; },
    async ready(kinds) { await Promise.all(kinds.map((k) => yard.ready(k))); },
    rest() { yard.forget(); sheet.rest(); },
    lost() { return gl.isContextLost(); },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
};

let studio: { readonly canvas: HTMLCanvasElement; readonly gl: GL; readonly yard: Yard } | null = null;
/** One of them alone, standing still, as a picture (a data URL): the same wreck for the same `id` as in the fight. For the wrecks page and wherever one is only shown. */
export async function hullPicture(what: { readonly kind: string; readonly id: string; readonly wreck?: boolean; readonly hurt?: number }, w: number, h: number): Promise<string> {
  if (studio === null) { const canvas = document.createElement("canvas"), gl = open(canvas, true); studio = { canvas, gl, yard: new Yard(gl) }; }
  const { canvas, gl, yard } = studio; await yard.ready(what.kind); canvas.width = w; canvas.height = h; yard.w = w; yard.h = h; wipe(gl, canvas);
  yard.frame([{ id: what.id, kind: what.kind, wreck: what.wreck ?? false, at: { x: w / 2, y: h / 2 }, r: Math.min(w, h) * (what.wreck ? 0.37 : 0.335), lean: 0, number: { x: -1e5, y: 0 }, hurt: what.hurt ?? 0, gripped: 0, hands: [], aims: null, shake: 0, lit: 0, alpha: 1 }], 3, true);
  return canvas.toDataURL("image/webp", 0.92);
}
