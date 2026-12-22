// How she moves: a spine of joints that swims, breathes and is knocked about, and the same warp written twice, once for the picture (GLSL) and once
// for whoever asks where a place on her is now.

export const JOINTS = 20;
export const STATIONS = 24;
/** How far beyond her hull (in her lengths) one step of q reaches: fins, spines, membranes live there. */
export const FIN = 0.22;
export type V3 = readonly [number, number, number];
const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
export const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export type Stage = {
  readonly pic: string; readonly bow: number; readonly stern: number;
  readonly hull: readonly (readonly [number, number, number])[];
  readonly bays: { readonly x: readonly number[]; readonly w: number; readonly y: readonly number[]; readonly h: number };
  readonly ribs: readonly (readonly [number, number])[];
};
const FRAME = 2048, MIDDLE = 512;
/** A stage's outline at even steps from bow to stern: x, back, keel, in her lengths, y up. */
export function stations(stage: Stage): Float32Array {
  const out = new Float32Array(STATIONS * 3), H = stage.hull;
  for (let i = 0; i < STATIONS; i++) {
    const x = stage.bow + ((stage.stern - stage.bow) * i) / (STATIONS - 1);
    let k = 1;
    while (k < H.length - 1 && (H[k] as readonly number[])[0] as number > x) k++;
    const a = H[k - 1] as readonly [number, number, number], b = H[k] as readonly [number, number, number], t = smooth(0, 1, clamp((a[0] - x) / (a[0] - b[0])));
    out.set([(x - FRAME / 2) / FRAME, (MIDDLE - (a[1] + (b[1] - a[1]) * t)) / FRAME, (MIDDLE - (a[2] + (b[2] - a[2]) * t)) / FRAME], i * 3);
  }
  return out;
}
/** A point of a stage's picture as a place on her: s from bow to stern, q from keel (-1) to back (1) and beyond. */
export function placeIn(stage: Stage, x: number, y: number): readonly [number, number] {
  const s = (stage.bow - x) / (stage.bow - stage.stern), [, top, bottom] = outline(stations(stage), s), Y = (MIDDLE - y) / FRAME, m = (top + bottom) / 2, half = (top - bottom) / 2;
  return [s, Y > top ? 1 + (Y - top) / FIN : Y < bottom ? -1 - (bottom - Y) / FIN : (Y - m) / half];
}
export function outline(st: Float32Array, s: number): V3 {
  const f = s * (STATIONS - 1), i = Math.floor(clamp(f, 0, STATIONS - 1.001)), t = f - i, g = (k: number): number => (st[i * 3 + k] as number) * (1 - clamp(t)) + (st[i * 3 + 3 + k] as number) * clamp(t);
  const x = (st[i * 3] as number) * (1 - t) + (st[i * 3 + 3] as number) * t;
  return [x, g(1), g(2)];
}

/** Her spine: the swim is reckoned, the knocks are springs. dy, dz, tilt, yaw for each joint. */
export class Spine {
  readonly joints = new Float32Array(JOINTS * 4);
  private readonly y = new Float32Array(JOINTS); private readonly vy = new Float32Array(JOINTS);
  private readonly z = new Float32Array(JOINTS); private readonly vz = new Float32Array(JOINTS);
  private readonly pull = new Float32Array(JOINTS);
  breath = 0; heart = 0; squeeze = 0;
  /** A blow at s, `how` 0..1, pushing her down (1) or up (-1). */
  knock(s: number, how: number, way = -1): void {
    for (let i = 0; i < JOINTS; i++) { const d = i / (JOINTS - 1) - s, g = Math.exp((-d * d) / 0.02); this.vy[i] = (this.vy[i] as number) + way * how * 0.22 * (g - 0.25); this.vz[i] = (this.vz[i] as number) - how * 0.4 * g; }
    this.squeeze = Math.max(this.squeeze, how);
  }
  /** Something draws at her at s, upward, until it is let go: 0 lets go. */
  lean(s: number, how: number): void { for (let i = 0; i < JOINTS; i++) { const d = i / (JOINTS - 1) - s; this.pull[i] = how * 0.02 * Math.exp((-d * d) / 0.05); } }
  step(t: number, dt: number): void {
    for (let left = Math.min(dt, 0.1); left > 1e-5; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      for (let i = 0; i < JOINTS; i++) {
        const s = i / (JOINTS - 1), k = 46 - 30 * s, c = 5.2 - 2.4 * s;
        for (const [p, v, to] of [[this.y, this.vy, this.pull[i] as number], [this.z, this.vz, 0]] as const) {
          const here = p[i] as number, near = ((p[Math.max(0, i - 1)] as number) + (p[Math.min(JOINTS - 1, i + 1)] as number)) / 2;
          v[i] = (v[i] as number) + h * ((to - here) * k + (near - here) * 900 - (v[i] as number) * c);
        }
      }
      for (let i = 0; i < JOINTS; i++) { this.y[i] = (this.y[i] as number) + h * (this.vy[i] as number); this.z[i] = (this.z[i] as number) + h * (this.vz[i] as number); }
      this.squeeze *= Math.exp(-h * 3);
    }
    // Two swims that never fall in step, small at the bow and large at the tail, each part a little later than the one before it.
    const slow = 0.75 + 0.25 * Math.sin(t * 0.13), rise = 0.0035 * Math.sin(t * 0.41) + 0.002 * Math.sin(t * 0.27 + 1);
    const at = (s: number): readonly [number, number] => {
      const a = 0.0012 + 0.02 * s * s * s + 0.003 * s, b = 0.004 + 0.045 * s * s * s;
      return [rise + slow * (a * Math.sin(t * 0.95 - s * 4.2) + a * 0.35 * Math.sin(t * 1.63 - s * 6 + 2)), slow * (b * Math.sin(t * 0.62 - s * 3.4 + 0.8) + b * 0.3 * Math.sin(t * 1.21 - s * 5))];
    };
    const len = 1 / (JOINTS - 1);
    for (let i = 0; i < JOINTS; i++) {
      const s = i * len, [y, z] = at(s), Y = (k: number): number => at(k * len)[0] + (this.y[clamp(k, 0, JOINTS - 1)] as number), Z = (k: number): number => at(k * len)[1] + (this.z[clamp(k, 0, JOINTS - 1)] as number);
      this.joints[i * 4] = y + (this.y[i] as number);
      this.joints[i * 4 + 1] = z + (this.z[i] as number);
      // x runs against s, so a rise towards the stern tilts her the other way.
      this.joints[i * 4 + 2] = -(Y(i + 1) - Y(i - 1)) / (2 * len);
      this.joints[i * 4 + 3] = -(Z(i + 1) - Z(i - 1)) / (2 * len);
    }
    this.breath = t * 0.21; this.heart = t * 0.62;
  }
  joint(s: number): readonly [number, number, number, number] {
    const f = clamp(s) * (JOINTS - 1), i = Math.min(JOINTS - 2, Math.floor(f)), u = f - i, g = (k: number): number => (this.joints[i * 4 + k] as number) * (1 - u) + (this.joints[i * 4 + 4 + k] as number) * u;
    return [g(0), g(1), g(2), g(3)];
  }
}
/** The swell of the breath at s: it starts at the throat and runs aft. */
export const swell = (s: number, breath: number, squeeze: number): number => { const p = ((breath - s * 0.55) % 1 + 1) % 1; return 1 + (0.035 * Math.pow(Math.sin(Math.PI * p), 3) - 0.008) * smooth(-0.02, 0.16, s) * (1 - smooth(0.7, 0.95, s)) - 0.03 * squeeze; };
/** Where a point at rest is now; `mid` is the middle of her hull there. */
export function live(p: V3, s: number, mid: number, spine: Spine): V3 {
  const [dy, dz, tilt, yaw] = spine.joint(s), g = swell(s, spine.breath, spine.squeeze), r = (p[1] - mid) * g, z = p[2] * g;
  return [p[0] - Math.sin(tilt) * r + yaw * z, mid + Math.cos(tilt) * r + dy, z + dz];
}

export const WARP = `
#define JOINTS ${JOINTS}
#define STATIONS ${STATIONS}
#define FIN ${FIN.toFixed(3)}
uniform vec4 joint[JOINTS];uniform vec4 life;/* time, breath, heart, squeeze */
uniform vec3 stA[STATIONS];uniform vec3 stB[STATIONS];
uniform mat3 turn;uniform vec4 lens;/* scale x, scale y, x, y */
vec3 outlineA(float s){float f=s*float(STATIONS-1);int i=int(floor(clamp(f,0.,float(STATIONS)-1.001)));float t=f-float(i);vec3 a=stA[i],b=stA[i+1];return vec3(mix(a.x,b.x,t),mix(a.yz,b.yz,clamp(t,0.,1.)));}
vec3 outlineB(float s){float f=s*float(STATIONS-1);int i=int(floor(clamp(f,0.,float(STATIONS)-1.001)));float t=f-float(i);vec3 a=stB[i],b=stB[i+1];return vec3(mix(a.x,b.x,t),mix(a.yz,b.yz,clamp(t,0.,1.)));}
vec2 onHull(vec3 o,float q){float m=(o.y+o.z)*.5,h=(o.y-o.z)*.5;return vec2(o.x,q>1.?o.y+(q-1.)*FIN:q<-1.?o.z+(q+1.)*FIN:m+q*h);}
vec2 inPicture(vec2 p){return vec2(p.x+.5,.5-p.y*2.);}
float swell(float s){float p=fract(life.y-s*.55);return 1.+(.035*pow(sin(3.14159*p),3.)-.008)*smoothstep(-.02,.16,s)*(1.-smoothstep(.7,.95,s))-.03*life.w;}
vec3 live(vec3 p,float s,float mid,out vec2 bent){float f=clamp(s,0.,1.)*float(JOINTS-1);int i=int(min(floor(f),float(JOINTS-2)));vec4 j=mix(joint[i],joint[i+1],f-float(i));
 float g=swell(s),r=(p.y-mid)*g,z=p.z*g;bent=j.zw;return vec3(p.x-sin(j.z)*r+j.w*z,mid+cos(j.z)*r+j.x,z+j.y);}
vec4 seen(vec3 p){vec3 v=turn*p;float w=1.-v.z/2.6;return vec4(v.x*lens.x+lens.z*w,v.y*lens.y+lens.w*w,-v.z*.5,w);}
`;
