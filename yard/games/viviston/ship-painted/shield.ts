// The shield that every ship has, theirs and she: a skin of force held a little off the hull. What comes fast it turns away, and lights up where it was struck; what comes slowly goes through, and it
// closes round that like water round a pole. It is made from an outline and nothing else, so that any ship may have it. It shows what the rules do and changes none of them (asked for by the lead, 2026-12-22).
import type { Spot } from "../client/fight/arms-types.ts";
import type { GL, Grid, Program } from "./gl.ts";
import { grid, program } from "./gl.ts";
import { grit } from "./grit.ts";

/** Cells to a side, and how far it reaches, in shares of the larger half of what it is held round. */
const N = 112, SPAN = 1.4;
/** How far apart two ends of an outline may be to be held in one skin, and how far off the hull that is held. */
const JOINS = 0.36, OFF = 0.12;
/** How deep each place lies in a shield: 0 on it, less outside, row by row, y down. `unit`: what counts as one, in shares of the larger half: she is long and wants a finer skin than a ship. */
export type Field = { readonly deep: Float32Array; readonly unit: number; toJSON(): string };

/** Of each cell the distance to the nearest that is `on`, in cells. */
function distances(on: (i: number) => boolean): Float32Array {
  const far = 1e6, d = new Float32Array(N * N), f = new Float32Array(N), v = new Int32Array(N), z = new Float32Array(N + 1);
  for (let i = 0; i < N * N; i++) d[i] = on(i) ? 0 : far;
  const line = (from: number, step: number): void => {
    for (let q = 0; q < N; q++) f[q] = d[from + q * step] as number;
    let k = 0; v[0] = 0; z[0] = -far; z[1] = far;
    for (let q = 1; q < N; q++) {
      const meets = (): number => { const p = v[k] as number; return ((f[q] as number) + q * q - ((f[p] as number) + p * p)) / (2 * q - 2 * p); };
      let s = meets(); while (s <= (z[k] as number)) { k--; s = meets(); }
      v[++k] = q; z[k] = s; z[k + 1] = far;
    }
    k = 0;
    for (let q = 0; q < N; q++) { while ((z[k + 1] as number) < q) k++; const p = v[k] as number; d[from + q * step] = (q - p) ** 2 + (f[p] as number); }
  };
  for (let x = 0; x < N; x++) line(x, N);
  for (let y = 0; y < N; y++) line(y * N, 1);
  return d.map(Math.sqrt);
}
/** The shield round whatever is there: `there` says how much of a cell is covered, 0 to 1. Its gaps are closed first, so that a web and its spars have one skin. */
function fieldOf(there: (i: number) => number, unit: number): Field {
  const cell = (2 * SPAN) / N / unit, near = distances((i) => there(i) > 0.1), inside = distances((i) => (near[i] as number) * cell >= JOINS);
  let deep = inside.map((x) => x * cell - (JOINS - OFF));
  // The steps of its cells would show in the light on it.
  for (let pass = 0; pass < 2; pass++) for (const step of [1, N]) deep = deep.map((x, i) => { const at = step === 1 ? i % N : Math.floor(i / N); return at < 2 || at > N - 3 ? x : (x * 6 + 4 * ((deep[i - step] as number) + (deep[i + step] as number)) + (deep[i - 2 * step] as number) + (deep[i + 2 * step] as number)) / 16; });
  return { deep, unit, toJSON: () => "field" };
}
/** Round a painting or a canvas: its own alpha is the outline. */
export function fieldOfPicture(im: ImageBitmap | HTMLCanvasElement, unit = 1): Field {
  const c = document.createElement("canvas"), k = N / (2 * SPAN) / (Math.max(im.width, im.height) / 2), w = im.width * k, h = im.height * k; c.width = c.height = N;
  const g = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D; g.imageSmoothingQuality = "high"; g.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
  const px = g.getImageData(0, 0, N, N).data; return fieldOf((i) => (px[i * 4 + 3] as number) / 255, unit);
}
/** How deep a place lies in it, the place in shares of the larger half, y down. */
function deepAt({ deep }: Field, x: number, y: number): number {
  const a = Math.min(N - 1.001, Math.max(0, ((x + SPAN) / (2 * SPAN)) * N - 0.5)), b = Math.min(N - 1.001, Math.max(0, ((y + SPAN) / (2 * SPAN)) * N - 0.5)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, at = (p: number, q: number): number => deep[Math.min(N - 1, q) * N + Math.min(N - 1, p)] as number;
  return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
}

/** What struck it: where, which way it slid off, how long ago in seconds (less than 0: it is on its way), how hard (0 to 1), and whether it came through. */
export type Blow = { readonly at: Spot; readonly way: Spot; readonly age: number; readonly hard: number; readonly through: boolean };
/** One shield as it is drawn. Places are on the canvas. */
export type Shield = {
  readonly field: Field; readonly at: Spot; /** Half of what it is held round, in pixels. */ readonly R: number; /** How it is turned, clockwise. */ readonly turn: number;
  /** Hers: her own arms leave through it. */ readonly hers: boolean;
  /** What is in it by its own slow way, and how hard each holds, 0 to 1. */ readonly palms: readonly (Spot & { readonly hard: number })[];
  /** How far it is pressed flat, 0 not at all to 1: it lies on the hull, and is dead. */ readonly pressed: number;
  readonly blows: readonly Blow[];
  /** Seconds since it went out, all of it at once; null: it stands. */ readonly out: number | null;
  readonly alpha: number; readonly seed: number;
};
type Seat = Pick<Shield, "field" | "at" | "R" | "turn">;
/** How deep in one a place of the canvas lies, in pixels; below 0 it is outside. */
export function deepIn(s: Seat & { readonly pressed?: number }, p: Spot): number { const c = Math.cos(s.turn), n = Math.sin(s.turn), x = (p.x - s.at.x) / s.R, y = (p.y - s.at.y) / s.R; return (deepAt(s.field, c * x + n * y, -n * x + c * y) - OFF * (s.pressed ?? 0)) * s.R * s.field.unit; }
/** Where something that flies from one place to another meets it, and the way it slides off there; null: it flies past. */
export function meets(s: Seat, from: Spot, to: Spot): Pick<Blow, "at" | "way"> | null {
  const dx = to.x - from.x, dy = to.y - from.y, one = s.R * s.field.unit;
  for (let i = 0; i <= 80; i++) {
    const at = { x: from.x + (dx * i) / 80, y: from.y + (dy * i) / 80 }; if (deepIn(s, at) < 0.09 * one) continue;
    const e = 0.06 * one, gx = deepIn(s, { x: at.x + e, y: at.y }) - deepIn(s, { x: at.x - e, y: at.y }), gy = deepIn(s, { x: at.x, y: at.y + e }) - deepIn(s, { x: at.x, y: at.y - e }), l = Math.hypot(gx, gy) || 1, side = -gy * dx + gx * dy < 0 ? -1 : 1;
    return { at, way: { x: (-gy / l) * side, y: (gx / l) * side } };
  }
  return null;
}

const SKIN_V = `in vec2 at;uniform vec2 field;uniform vec4 seat;/* x, y, half in pixels, turned */out vec2 q;
void main(){q=(at*2.-1.)*${SPAN.toFixed(1)};float c=cos(seat.w),s=sin(seat.w);vec2 l=q*seat.z,p=seat.xy+vec2(c*l.x-s*l.y,s*l.x+c*l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const SKIN_F = `in vec2 q;out vec4 o;uniform vec4 seat;uniform sampler2D deep,grit;uniform float now,seed,alpha,pressed,per,quiet,out1;/* seconds since it went out; less than 0: it stands */
uniform vec4 palm[6];/* x, y, how hard */uniform vec4 blow[4];/* x, y, seconds since, how hard: 0 none */uniform vec4 went[4];/* the way it went x, y; 1 it came through */
const vec3 TURNED=vec3(.42,.72,1.),THROUGH=vec3(1.,.20,.10),SUN=normalize(vec3(-.58,-.60,.55));
float at1(vec2 p){return texture(deep,p/${(2 * SPAN).toFixed(1)}+.5).r;}
void main(){float c=cos(seat.w),s=sin(seat.w);
 float d=at1(q);if(d<-.05)discard;vec2 e=vec2(.03,0.),g=vec2(at1(q+e)-at1(q-e),at1(q+e.yx)-at1(q-e.yx)),u=q*per;
 vec4 k=texture(grit,u*.23+vec2(now*.013,seed)),k2=texture(grit,u*.9+vec2(seed,-now*.05));
 float hold=0.,near=9.;for(int i=0;i<6;i++){vec2 p=u-palm[i].xy;float l=length(p);hold=max(hold,palm[i].z*exp(-l*l*7.));if(palm[i].z>0.)near=min(near,l);}
 d-=${OFF.toFixed(2)}*pressed;d+=.010*(k.z-.5)*(1.-pressed)-.05*hold;
 for(int i=0;i<4;i++){vec2 p=u-blow[i].xy;if(blow[i].z>=0.)d-=blow[i].w*(.03+.06*went[i].z)*exp(-dot(p,p)*22.)*exp(-blow[i].z*6.);}
 float edge=smoothstep(-.012,.004,d);if(edge<=0.)discard;
 /* it stands out from the hull like a drop: steep at its edge, flat over the middle */
 float w=clamp(d/mix(.42,.10,pressed),0.,1.);if(w>=1.&&quiet>.5&&hold<.01)discard;float z=sqrt(w*(2.-w));vec3 n=normalize(vec3(-normalize(g+1e-5)*(1.-w),z+.02));n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);
 float rim=pow(1.-z,3.),line=exp(-pow(d/.010,2.));
 /* at rest hardly seen: its edge, the sun on it, and a slow film running over it */
 float film=pow(.5+.5*sin(k.z*21.+k.w*9.+now*.5),6.);
 vec3 x=TURNED*(rim*.10+line*.10+rim*film*.16+(1.-rim)*film*.012);x+=vec3(1.,.98,.94)*(pow(max(dot(n,normalize(SUN+vec3(0,0,1))),0.),70.)*.16+max(dot(n.xy,SUN.xy),0.)*rim*.22);
 /* struck: a patch lights up, runs out from there in rings, and the light goes the way the thing went */
 float lace=1.-smoothstep(.0,.10,k2.x);
 for(int i=0;i<4;i++){float f=blow[i].w,t=blow[i].z;if(f<=0.||t<0.)continue;vec2 p=u-blow[i].xy,y=went[i].xy;float l=length(p),run=min(.75,t*3.2),along=dot(p,y),off=d-.055;/* it slides along the edge, whichever way that bends */
  float ring=pow(.5+.5*cos(l*64.-t*46.),4.)*exp(-l*(6.5-3.*f))*exp(-t*3.6)*smoothstep(t*2.6+.10,t*2.6-.02,l);
  float patch1=exp(-l*l*(34.-20.*f))*exp(-t*5.5),core=exp(-l*l*260.)*exp(-t*13.),drag=exp(-off*off*700.)*exp(-t*4.5)*smoothstep(-.02,.05,along)*smoothstep(run,run-.10,along)*(.15+along/max(run,.01))*(1.-went[i].z);
  vec3 h=mix(TURNED,THROUGH,went[i].z*smoothstep(.02,.12,t));x+=(h*(patch1*(.55+1.1*lace)+ring*.9+drag*1.1)+vec3(.85,.94,1.)*(core*1.6+patch1*patch1*.35))*(.45+.55*f)*(.4+.6*z);}
 /* held: it flickers round what is in it */
 if(near<9.){float beat=texture(grit,vec2(floor(now*17.)*.137+seed,.5)).y,fl=.35+.65*beat;float ring=pow(.5+.5*cos(near*58.-now*11.),5.);vec3 h=mix(TURNED,THROUGH,.30+.55*pressed);
  x+=h*hold*(ring*.42+lace*.30*fl+.10)*fl*(1.-.35*pressed);x+=TURNED*line*hold*1.2*fl;}
 /* pressed flat it lies on the hull, and it is at the grip that it dies */
 float lives=1.-smoothstep(.72,1.,pressed+.35*(k2.w-.5)*step(.5,pressed));x*=mix(lives,1.,.35*hold*step(.5,texture(grit,vec2(floor(now*11.)*.219+seed,q.x*.05+.3)).y));x+=mix(TURNED,THROUGH,.5)*line*.35*pressed*lives;
 if(out1>=0.){/* out: all of it lights once, and is not there */float t=out1;x=(TURNED*(.20+1.3*rim+.9*lace+line)+vec3(.5))*exp(-t*15.)*step(k2.y,1.4-t*4.)+TURNED*lace*step(k2.y,.5-t*1.4)*exp(-t*7.)*.7;}
 x*=edge*alpha;float most=max(x.r,max(x.g,x.b));if(most<.003)discard;x=x/(1.+.35*most);x=mix(12.92*x,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),x));o=vec4(x*.92,min(.55,most*.4)*alpha);}`;

/** Round a wrist: half of the ring lies behind the arm, half before it. */
const RING_V = `in vec2 at;uniform vec2 field;uniform vec4 seat;/* x, y, half the arm's width, which way it goes in */uniform float half1;/* 0 the far half, 1 the near one */out vec2 q;
void main(){vec2 u=vec2(at.x*2.-1.,at.y)*vec2(2.6,1.35);u.y*=half1*2.-1.;q=u;float c=cos(seat.w),s=sin(seat.w);vec2 l=vec2(u.y,u.x)*seat.z,p=seat.xy+vec2(c*l.x-s*l.y,s*l.x+c*l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const RING_F = `in vec2 q;out vec4 o;uniform sampler2D grit;uniform vec4 seat;uniform float now,seed,hard,alpha,half1;
void main(){/* the ring lies flat in the skin, seen from the side */float l=length(vec2(q.x,q.y*2.5)),a=atan(q.y*2.5,q.x);vec4 k=texture(grit,vec2(a*.16+seed,now*.11)),k2=texture(grit,vec2(floor(now*17.)*.137+seed,.5));
 float r=1.10+.10*(k.z-.5),lip=exp(-pow((l-r)/.075,2.)),out1=max(0.,l-r),climb=exp(-out1*2.6)*step(r-.02,l),ring=pow(.5+.5*cos(out1*15.-now*8.),4.)*climb,fl=.55+.45*k2.y;
 vec3 x=vec3(1.,.36,.20)*lip*.75*fl+vec3(.42,.72,1.)*(ring*.55*fl+climb*.16+lip*.55);x+=vec3(.9,.96,1.)*lip*lip*smoothstep(.3,-.9,q.x)*.35;x*=(.45+.55*hard)*smoothstep(2.6,1.7,l)*alpha*smoothstep(0.,.05,abs(q.y)+half1);
 float most=max(x.r,max(x.g,x.b));if(most<.004)discard;x=x/(1.+.35*most);x=mix(12.92*x,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),x));o=vec4(x,most*.45);}`;

/** Where an arm goes through one: the middle of its wrist there, half how wide it is, the way it goes in (an angle, y down), and how hard its hand holds. */
export type Ring = Spot & { readonly wide: number; readonly turn: number; readonly hard: number; readonly seed: number; readonly alpha: number };

/** Draws them, in the one context that draws her arms. */
export class Shields {
  private readonly gl: GL; private readonly skin: Program; private readonly round: Program; private readonly leaf: Grid; private readonly grit: WebGLTexture; private readonly deep = new Map<Field, WebGLTexture>();
  constructor(gl: GL) {
    this.gl = gl; this.skin = program(gl, SKIN_V, SKIN_F); this.round = program(gl, RING_V, RING_F); this.leaf = grid(gl, 1, 1); this.grit = grit(gl);
    // A graphics card makes a program ready when it is first drawn with: now, with nothing to be seen, and not in the middle of the first grip.
    for (const p of [this.skin, this.round]) { gl.useProgram(p.it); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0); }
  }
  /** The fields of those that are not there any more go. */
  forget(but: readonly Shield[]): void { for (const [f, t] of this.deep) if (!but.some((s) => s.field === f)) { this.gl.deleteTexture(t); this.deep.delete(f); } }
  private textured(f: Field): WebGLTexture {
    let t = this.deep.get(f); if (t !== undefined) return t; const { gl } = this; t = gl.createTexture(); this.deep.set(f, t); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, N, N, 0, gl.RED, gl.FLOAT, f.deep);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  private bind(p: Program, name: string, unit: number, t: WebGLTexture): void { const { gl } = this; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.at(name), unit); }
  draw(all: readonly Shield[], now: number, w: number, h: number): void {
    const { gl, skin: p } = this; if (this.deep.size > 24) this.forget(all); if (all.length === 0) return;
    for (const s of all) {
      if (s.alpha < 0.01 || (s.out !== null && s.out > 0.6)) continue; const field = this.textured(s.field), c = Math.cos(s.turn), n = Math.sin(s.turn);
      const on = (q: Spot): readonly [number, number] => { const one = s.R * s.field.unit, x = (q.x - s.at.x) / one, y = (q.y - s.at.y) / one; return [c * x + n * y, -n * x + c * y]; }, palms = new Float32Array(24), blows = new Float32Array(16), went = new Float32Array(16);
      s.palms.slice(0, 6).forEach((q, i) => palms.set([...on(q), q.hard, 0], i * 4)); s.blows.slice(-4).forEach((b, i) => { blows.set([...on(b.at), b.age, b.hard], i * 4); went.set([c * b.way.x + n * b.way.y, -n * b.way.x + c * b.way.y, Number(b.through), 0], i * 4); });
      gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4f(p.at("seat"), s.at.x, s.at.y, s.R, s.turn); for (const [name, v] of [["now", now], ["seed", s.seed], ["alpha", s.alpha], ["pressed", s.pressed], ["per", 1 / s.field.unit], ["quiet", Number(s.blows.length === 0 && s.out === null)], ["out1", s.out ?? -1]] as const) gl.uniform1f(p.at(name), v);
      gl.uniform4fv(p.at("palm[0]"), palms); gl.uniform4fv(p.at("blow[0]"), blows); gl.uniform4fv(p.at("went[0]"), went); this.bind(p, "deep", 0, field); this.bind(p, "grit", 1, this.grit);
      gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0);
    }
  }
  /** `near`: the half before the arm; the other is drawn before the arm is. */
  ring(r: Ring, near: boolean, now: number, w: number, h: number): void {
    const { gl, round: p } = this; gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4f(p.at("seat"), r.x, r.y, r.wide, r.turn); for (const [name, v] of [["now", now], ["seed", r.seed], ["hard", r.hard], ["alpha", r.alpha], ["half1", near ? 1 : 0]] as const) gl.uniform1f(p.at(name), v);
    this.bind(p, "grit", 1, this.grit); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0);
  }
}
