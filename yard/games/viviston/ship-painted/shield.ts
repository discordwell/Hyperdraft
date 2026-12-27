// The shield that every ship has, theirs and she: a skin of force held a little off the hull. What comes fast stops dead on it; what comes slowly goes through, and it closes round that like water round
// a pole. It is hardly seen until something touches it, and then only there. It is made from an outline and nothing else, so that any ship may have it. It shows what the rules do and changes none of
// them (WORLD.md, "Six facts"; asked for by the lead, 2026-12-22).
import type { Spot } from "../client/fight/arms-types.ts";
import type { GL, Grid, Program } from "./gl.ts";
import { grid, program } from "./gl.ts";
import { grit } from "./grit.ts";
import type { People } from "../client/peoples.ts";

/** Cells to a side, and how far it reaches, in shares of the larger half of what it is held round. */
const N = 112, SPAN = 1.4;
/** How far apart two ends of an outline may be to be held in one skin, and how far off the hull that is held. */
const JOINS = 0.36, OFF = 0.10;
/** How deep each place lies in a shield: 0 on it, less outside, row by row, y down. `unit`: what counts as one, in shares of the larger half: she is long and wants a finer skin than a ship. */
export type Field = { readonly deep: Float32Array; readonly unit: number; /** No part of it lies outside this: left, top, right, bottom, in shares of the larger half. */ readonly box: readonly [number, number, number, number]; toJSON(): string };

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
  let [a, b, c, e] = [N, N, 0, 0]; deep.forEach((x, i) => { if (x > -0.06) { const u = i % N, v = Math.floor(i / N); a = Math.min(a, u); b = Math.min(b, v); c = Math.max(c, u + 1); e = Math.max(e, v + 1); } }); const at = (n: number): number => (n / N) * 2 * SPAN - SPAN;
  return { deep, unit, box: [at(a), at(b), at(c), at(e)], toJSON: () => "field" };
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

export type Whose = People | "ours";
/** What goes through it slowly, or lies in it: a hand of hers, or something they fired. */
export type Touch = {
  /** The middle of the palm, or of the thing; the way it goes in (an angle, y down); half how wide it is, in pixels. */ readonly at: Spot; readonly way: number; readonly size: number; readonly hand: boolean;
  /** How far the shield has let it in: 0 it only gives way before it and lies close round it, 1 it has closed behind it. */ readonly in: number; /** How hard it holds there. */ readonly hard: number;
};
/** What struck it: something fast, that stops dead on it; something slow that is through, so that it closes there; or another shield that rubs along it. */
export type Blow = { readonly what: "stops" | "closes" | "rubs"; readonly at: Spot; /** Along the skin there, one long. */ readonly way: Spot; /** Seconds since; less than 0: it is on its way. */ readonly age: number; readonly hard: number; /** Whose shield rubs. */ readonly by: Whose };
/** One shield as it is drawn. Places are on the canvas. */
export type Shield = {
  readonly id: string; readonly whose: Whose; readonly field: Field; readonly at: Spot; /** Half of what it is held round, in pixels. */ readonly R: number; /** How it is turned, clockwise. */ readonly turn: number;
  readonly touches: readonly Touch[]; readonly blows: readonly Blow[];
  /** How far it is pressed onto the hull, 0 not at all to 1: a ship that is caught cannot hold it off any more. */ readonly pressed: number; /** It is being pressed now, 1 falling to 0. */ readonly pressing: number;
  /** Seconds since it went out, all of it at once; null: it stands. */ readonly out: number | null;
  readonly alpha: number; readonly seed: number;
};
type Seat = Pick<Shield, "field" | "at" | "R" | "turn">;
/** How deep in one a place of the canvas lies, in pixels; below 0 it is outside. */
export function deepIn(s: Seat & { readonly pressed?: number }, p: Spot): number { const c = Math.cos(s.turn), n = Math.sin(s.turn), x = (p.x - s.at.x) / s.R, y = (p.y - s.at.y) / s.R; return (deepAt(s.field, c * x + n * y, -n * x + c * y) - OFF * (s.pressed ?? 0)) * s.R * s.field.unit; }
/** How far a place of the canvas is from the hull it is held round, in pixels; below 0 it is on it. */
export function offHull(s: Seat, p: Spot): number {
  const c = Math.cos(s.turn), n = Math.sin(s.turn), x = p.x - s.at.x, y = p.y - s.at.y, /* the field ends there, and answers with its edge for all that is further out */ ends = SPAN * s.R;
  return Math.hypot(Math.max(0, Math.abs(c * x + n * y) - ends), Math.max(0, Math.abs(c * y - n * x) - ends)) + OFF * s.R * s.field.unit - deepIn({ ...s, pressed: 0 }, p);
}
/** Where something on its way from one place to another meets it, and which way the skin runs there; null: it goes past. */
export function meets(s: Seat, from: Spot, to: Spot): Pick<Blow, "at" | "way"> | null {
  const dx = to.x - from.x, dy = to.y - from.y, one = s.R * s.field.unit, at = (t: number): Spot => ({ x: from.x + dx * t, y: from.y + dy * t }); if (deepIn(s, from) >= 0) return null;
  let a = 0, b = 0; while (b < 1 && deepIn(s, at(b)) < 0) { a = b; b += 1 / 60; } if (b >= 1) return null;
  for (let i = 0; i < 6; i++) { const m = (a + b) / 2; if (deepIn(s, at(m)) < 0) a = m; else b = m; }
  const p = at(b), e = 0.06 * one, gx = deepIn(s, { x: p.x + e, y: p.y }) - deepIn(s, { x: p.x - e, y: p.y }), gy = deepIn(s, { x: p.x, y: p.y + e }) - deepIn(s, { x: p.x, y: p.y - e }), l = Math.hypot(gx, gy) || 1;
  return { at: p, way: { x: -gy / l, y: gx / l } };
}

/** Each people's shield answers in its own colour (asked for by the lead, 2026-12-23): light, not sRGB. `rough`: broken by soot. `thin`: a line and never a glow. */
const LOOKS: Readonly<Record<Whose, { readonly tint: readonly [number, number, number]; readonly rough: number; readonly thin: number }>> = {
  melk: { tint: [0.694, 0.162, 0.023], rough: 1, thin: 0 }, bitaxi: { tint: [0.114, 0.521, 0.254], rough: 0, thin: 0 }, court: { tint: [0.687, 0.624, 0.361], rough: 0, thin: 1 }, ours: { tint: [0.823, 0.462, 0.305], rough: 0.2, thin: 0 },
};
const WHAT: Readonly<Record<Blow["what"], number>> = { stops: 0, closes: 1, rubs: 2 }, TOUCHES = 6, BLOWS = 8;
const SKIN_V = `in vec2 at;uniform vec2 field;uniform vec4 box;uniform vec4 seat;/* x, y, half in pixels, turned */out vec2 q;
void main(){q=mix(box.xy,box.zw,at);float c=cos(seat.w),s=sin(seat.w);vec2 l=q*seat.z,p=seat.xy+vec2(c*l.x-s*l.y,s*l.x+c*l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const SKIN_F = `in vec2 q;out vec4 o;uniform vec4 seat;uniform sampler2D deep,grit;uniform vec3 tint;uniform float now,seed,alpha,pressed,pressing,per,quiet,rough,thin,out1;/* seconds since it went out; less than 0: it stands */
uniform vec4 touch[${TOUCHES}];/* x, y, the way in x, y */uniform vec4 touched[${TOUCHES}];/* how wide: 0 none; 1 a hand; how far let in; how hard */
uniform vec4 blow[${BLOWS}];/* x, y, seconds since, how hard: 0 none */uniform vec4 went[${BLOWS}];/* along the skin x, y; what */uniform vec3 by[${BLOWS}];
float at1(vec2 p){return texture(deep,p/${(2 * SPAN).toFixed(1)}+.5).r;}
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a;return length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.,1.));}
float less(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
void main(){vec2 u=q*per;float d=at1(q);if(d<-.05)discard;if(quiet>.5&&d>.05)discard;
 vec4 k=texture(grit,u*.23+vec2(now*.013,seed)),k2=texture(grit,u*.9+vec2(seed,-now*.05));
 /* before a hand that comes slowly it gives way and lies close round every finger; then it lets it in */
 float held=0.,gives=0.;
 for(int i=0;i<${TOUCHES};i++){float z=touched[i].x;if(z<=0.)continue;vec2 w=u-touch[i].xy,y=touch[i].zw,h=vec2(dot(w,vec2(-y.y,y.x)),dot(w,y))/z;if(dot(h,h)>60.)continue;float f=9.;
  if(touched[i].y>.5){for(int j=0;j<4;j++){float a=float(j)*.56-.84;f=min(f,seg(h,vec2(a*1.1,.7),vec2(a*2.7,3.25-1.1*a*a))-.27);}f=min(f,seg(h,vec2(0.,-6.),vec2(0.,.3))-.80);}
  else{/* behind a thing it stands open, wider and wider to the outside */float b=clamp(-.4-h.y,0.,5.);f=length(vec2(h.x,h.y+.4+b))-.46-.34*b;}
  float in1=touched[i].z,g=exp(-max(f,0.)*max(f,0.)*1.6);d=less(d,(f-mix(.30,-.80,in1))*z,.035);gives=max(gives,g*smoothstep(.80,.25,in1));held=max(held,g*in1*touched[i].w);}
 for(int i=0;i<${BLOWS};i++){if(blow[i].w<=0.||blow[i].z<0.||went[i].z>1.5)continue;vec2 p=u-blow[i].xy;d-=blow[i].w*.035*exp(-dot(p,p)*60.)*exp(-blow[i].z*9.);}
 d-=${OFF.toFixed(2)}*pressed;float px=fwidth(d),wide=max(mix(.0075,.0035,thin),px*.8),edge=smoothstep(-wide*2.6,-wide*.6,d);if(edge<=0.)discard;
 float line=exp(-pow(d/wide,2.)),inner=(1.-thin)*exp(-max(d,0.)/.055)*step(0.,d),dirt=mix(1.,smoothstep(.22,.62,k2.w)*1.35,rough);
 /* at rest: where the sun stands on its edge, a hair of light */
 vec2 e=vec2(.03,0.),n=-normalize(vec2(at1(q+e)-at1(q-e),at1(q+e.yx)-at1(q-e.yx))+1e-5);float c=cos(seat.w),s=sin(seat.w);n=vec2(c*n.x-s*n.y,s*n.x+c*n.y);
 vec3 x=(vec3(1.,.97,.92)*pow(max(dot(n,vec2(-.70,-.71)),0.),9.)*.012*smoothstep(.42,.68,k.z)+tint*.0012)*line;
 float beat=texture(grit,vec2(floor(now*13.)*.137+seed,.5)).y;
 x+=tint*dirt*((line*.80+inner*.16)*gives*(.85+.25*beat)+(line*.32+inner*.035)*held*(.55+.45*beat));x+=vec3(1.,.95,.88)*line*gives*gives*.12;
 for(int i=0;i<${BLOWS};i++){float f=blow[i].w,t=blow[i].z;if(f<=0.||t<0.)continue;vec2 p=u-blow[i].xy;float l=length(p);if(l>2.)continue;float along=dot(p,went[i].xy),here=smoothstep(.42,.16,abs(dot(p,vec2(-went[i].y,went[i].x)))-.30*max(abs(along)-.4,0.));/* not on its other side */
  if(went[i].z<.5){/* it flashes, and what flew stands still on it, flat, and goes dark */
   float flat1=here*exp(-along*along*150.-pow(d+.012,2.)*1500.);x+=f*(vec3(1.,.93,.82)*(flat1*exp(-t*15.)*3.+exp(-l*l*90.)*exp(-t*22.)*.35)+vec3(1.,.30,.06)*flat1*exp(-t*3.2)*.9);
   x+=f*here*tint*(line*(exp(-pow((abs(along)-.06-t*1.7)/.08,2.))*exp(-t*6.)*1.1+exp(-along*along*16.)*exp(-t*6.))+inner*exp(-along*along*22.)*exp(-t*8.)*.45);}
  else if(went[i].z<1.5)x+=f*tint*(line*exp(-along*along*26.)*exp(-t*4.5)*1.1+inner*exp(-l*l*30.)*exp(-t*6.)*.4);
  else{/* two shields: it burns along the skin, and runs */
   float win=smoothstep(.62,.10,abs(along)),hot=smoothstep(0.,.09,t)*exp(-max(0.,t-.22)*4.2),run=t*1.5;vec4 r=texture(grit,vec2(along*.42-run*.42+seed,d*1.1+float(i)*.17)),r2=texture(grit,vec2(along*1.3-run*2.1,d*3.+seed));
   float band=exp(-pow((d-.008-.016*(r2.w-.5))/.012,2.)),teeth=smoothstep(.40,.78,r.w*.5+r2.z*.55);vec3 z=mix(by[i],tint,.22);
   x+=f*win*hot*here*(z*(band*(.16+2.3*teeth)+exp(-max(d,0.)/.05)*step(0.,d)*.10*(.4+r.z))+vec3(1.,.90,.74)*band*pow(teeth,3.)*.9);}}
 /* caught: it lights up once as it is pressed onto the hull */
 x+=tint*(line*.8+inner*.15)*pressing*.55*dirt;
 if(out1>=0.){/* the ship breaks: this goes first, all of it, from one side to the other in a tenth of a second */
  float a=seed*6.3,f=dot(u,vec2(cos(a),sin(a)))*.42+.5+(k.z-.5)*.5-out1/.13;x=(tint*line*.30*step(0.,f)+mix(tint,vec3(1.),.25)*(line*1.1+inner*.10)*exp(-f*f*60.))*dirt*exp(-out1*5.);}
 x*=edge*alpha;float most=max(x.r,max(x.g,x.b));if(most<.0015)discard;x=x/(1.+.30*most);x=mix(12.92*x,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),x));o=vec4(x,min(.6,most*.5)*alpha);}`;

/** Round a wrist: half of the ring lies behind the arm, half before it. */
const RING_V = `in vec2 at;uniform vec2 field;uniform vec4 seat;/* x, y, half the arm's width, which way it goes in */uniform float half1;/* 0 the far half, 1 the near one */out vec2 q;
void main(){vec2 u=vec2(at.x*2.-1.,at.y)*vec2(2.6,1.35);u.y*=half1*2.-1.;q=u;float c=cos(seat.w),s=sin(seat.w);vec2 l=vec2(u.y,u.x)*seat.z,p=seat.xy+vec2(c*l.x-s*l.y,s*l.x+c*l.y);gl_Position=vec4(p.x/field.x*2.-1.,1.-p.y/field.y*2.,0.,1.);}`;
const RING_F = `in vec2 q;out vec4 o;uniform sampler2D grit;uniform vec4 seat;uniform vec3 tint;uniform float now,seed,hard,alpha,half1;
void main(){/* the ring lies flat in the skin, seen from the side */float l=length(vec2(q.x,q.y*2.5)),a=atan(q.y*2.5,q.x);vec4 k=texture(grit,vec2(a*.16+seed,now*.07)),k2=texture(grit,vec2(floor(now*13.)*.137+seed,.5));
 float r=1.08+.08*(k.z-.5),lip=exp(-pow((l-r)/.055,2.)),off=max(0.,l-r),rise=exp(-off*3.4)*step(r-.02,l),ring=pow(.5+.5*cos(off*17.-now*3.),6.)*rise,fl=.7+.3*k2.y;
 vec3 x=tint*(lip*.62*fl+ring*.13*hard+rise*.035)+vec3(1.,.96,.9)*lip*lip*smoothstep(.2,-.95,q.x)*.10;x*=(.35+.65*hard)*smoothstep(2.6,1.7,l)*alpha*smoothstep(0.,.05,abs(q.y)+half1);
 float most=max(x.r,max(x.g,x.b));if(most<.002)discard;x=mix(12.92*x,1.055*pow(max(x,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),x));o=vec4(x,most*.4);}`;

/** Where an arm goes through one: the middle of its wrist there, half how wide it is, the way it goes in (an angle, y down), and how hard its hand holds. */
export type Ring = Spot & { readonly wide: number; readonly turn: number; readonly hard: number; readonly seed: number; readonly alpha: number; readonly whose: Whose };

/** Whether anything of it is to be seen. */
export const isSeen = (s: Shield): boolean => s.alpha >= 0.01 && (s.out === null || s.out <= 0.4);
/** What they are drawn with (`begin` in gl.ts). */
export const SHIELD_WORDS = [[SKIN_V, SKIN_F], [RING_V, RING_F]] as const;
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
    const { gl, skin: p } = this; if (this.deep.size > 24) this.forget(all);
    for (const s of all) {
      if (!isSeen(s)) continue; const field = this.textured(s.field), c = Math.cos(s.turn), n = Math.sin(s.turn), one = s.R * s.field.unit, look = LOOKS[s.whose];
      const along = (x: number, y: number): readonly [number, number] => [c * x + n * y, -n * x + c * y], on = (q: Spot): readonly [number, number] => along((q.x - s.at.x) / one, (q.y - s.at.y) / one);
      const touch = new Float32Array(TOUCHES * 4), touched = new Float32Array(TOUCHES * 4), blow = new Float32Array(BLOWS * 4), went = new Float32Array(BLOWS * 4), by = new Float32Array(BLOWS * 3);
      s.touches.slice(0, TOUCHES).forEach((q, i) => { touch.set([...on(q.at), ...along(Math.cos(q.way), Math.sin(q.way))], i * 4); touched.set([q.size / one, Number(q.hand), q.in, q.hard], i * 4); });
      s.blows.slice(-BLOWS).forEach((b, i) => { blow.set([...on(b.at), b.age, b.hard], i * 4); went.set([...along(b.way.x, b.way.y), WHAT[b.what], 0], i * 4); by.set(LOOKS[b.by].tint, i * 3); });
      gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4f(p.at("seat"), s.at.x, s.at.y, s.R, s.turn); gl.uniform3f(p.at("tint"), ...look.tint); gl.uniform4f(p.at("box"), ...s.field.box);
      for (const [name, v] of [["now", now], ["seed", s.seed], ["alpha", s.alpha], ["pressed", s.pressed], ["pressing", s.pressing], ["per", 1 / s.field.unit], ["rough", look.rough], ["thin", look.thin], ["quiet", Number(s.touches.length === 0 && s.blows.length === 0 && s.out === null && s.pressing < 0.02)], ["out1", s.out ?? -1]] as const) gl.uniform1f(p.at(name), v);
      gl.uniform4fv(p.at("touch[0]"), touch); gl.uniform4fv(p.at("touched[0]"), touched); gl.uniform4fv(p.at("blow[0]"), blow); gl.uniform4fv(p.at("went[0]"), went); gl.uniform3fv(p.at("by[0]"), by); this.bind(p, "deep", 0, field); this.bind(p, "grit", 1, this.grit);
      gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0);
    }
  }
  /** `near`: the half before the arm; the other is drawn before the arm is. */
  ring(r: Ring, near: boolean, now: number, w: number, h: number): void {
    const { gl, round: p } = this; gl.useProgram(p.it); gl.uniform2f(p.at("field"), w, h); gl.uniform4f(p.at("seat"), r.x, r.y, r.wide, r.turn); gl.uniform3f(p.at("tint"), ...LOOKS[r.whose].tint); for (const [name, v] of [["now", now], ["seed", r.seed], ["hard", r.hard], ["alpha", r.alpha], ["half1", near ? 1 : 0]] as const) gl.uniform1f(p.at(name), v);
    this.bind(p, "grit", 1, this.grit); gl.bindVertexArray(this.leaf.vao); gl.drawElements(gl.TRIANGLES, this.leaf.count, gl.UNSIGNED_INT, 0);
  }
}
