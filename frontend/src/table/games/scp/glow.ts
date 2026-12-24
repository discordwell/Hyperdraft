/**
 * The light. A path tracer wrote one grey picture for every lamp of the house (`scripts/scp-house`); here each lamp gets
 * its colour and strength, the doors that are shut are taken from the picture with shut doors, and the curtains hang in
 * front with whatever heat is behind them. Drawn only while something changes, and slowly for the water when nothing does.
 */
import { still as calm } from '../../kit/motion';
import type { Plan, Rect } from './plan';

export type Colour = [number, number, number];

export interface Baked {
  lamps: string[];
  colour: string;
  /** Which way every spot faces and how deep it lies, for a flame and for water. A corridor has neither. */
  shape?: string;
  max: number[];
  depth: number;
  tall: number[];
}

/** What a house has and a corridor has not. */
export interface Fittings {
  water: number;
  /** The crop of the plan the pictures with doors show, and the slab of every door. */
  crop: Rect;
  slots: Rect[];
  places: Rect[];
  /** Everything cut into the wall: a flame shines into these and not through the plaster. */
  holes: Rect[];
}

export interface Lit {
  lamps: Colour[];
  /** For each slot how far its door is the shut one, and how far the open one. */
  doors?: [number, number][];
  /** For each place: how much of it the curtain covers, the heat behind it, its folds' seed, the room's own light on it. */
  curtains?: [number, number, number, number][];
  /** Red that spills from a hot place onto the wall. */
  spill?: number[];
  /** Light carried in the hand, in units. */
  flame?: { x: number; y: number } | null;
  /** The strip lights, by their place in `lamps`: they start when the picture is first seen, and stutter when `shift` changes. */
  strips?: number[];
  shift?: string;
  /** Counts the draughts through the house: each time it grows, every curtain that hangs moves in one, one after the other. */
  draught?: number;
  /** All of it changes in one blow. */
  struck?: boolean;
}

const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';

const HEAD = `#version 300 es
precision highp float;out vec4 o;const float TAU=6.2832;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;

/** Three grey lamps, one above the other, become the three colours of one picture; every picture is kept as a square root. */
const PACK = `${HEAD}
uniform sampler2D S;uniform vec2 Z;uniform float N;
void main(){vec2 q=gl_FragCoord.xy/Z;
 vec3 v=N<1.5?texture(S,q).rgb:vec3(texture(S,vec2(q.x,q.y/3.)).r,texture(S,vec2(q.x,(q.y+1.)/3.)).r,texture(S,vec2(q.x,(q.y+2.)/3.)).r);
 o=vec4(pow(v,vec3(1.1)),1);}`;

/** The walls: all of them, or one doorway with its door. A processor without a graphics card runs both sides of every
 *  `if`, so whatever most of the picture does without is a program of its own. */
const walls = (lamps: number, f: Fittings | undefined, door: boolean, flame: boolean) => `${HEAD}
#define LAMPS ${lamps}
uniform sampler2D S0,S1,S2,A,G;uniform vec2 Z,PW,P0,SIZE;uniform vec3 V,C;uniform float TT,DM,t;uniform vec3 T[LAMPS];uniform float M[LAMPS];uniform vec3 F;
vec3 lit(vec2 q){vec3 v=texture(S0,q).rgb,l;v*=v;l=T[0]*M[0]*v.x+T[1]*M[1]*v.y+T[2]*M[2]*v.z;v=texture(S1,q).rgb;v*=v;l+=T[3]*M[3]*v.x+T[4]*M[4]*v.y+T[5]*M[5]*v.z;
 ${lamps > 6 ? 'v=texture(S2,q).rgb;v*=v;l+=T[6]*M[6]*v.x+T[7]*M[7]*v.y+T[8]*M[8]*v.z;' : ''}return l;}
vec3 paint(vec2 q){vec3 v=texture(A,q).rgb;return v*v;}
${f ? `
#define PLACES ${f.places.length}
#define HOLES ${f.holes.length}
uniform vec2 TS,D;uniform vec4 CR,HO[HOLES],SR[PLACES];uniform float WY,SP[PLACES];uniform int HOT;
float inside(vec2 q,vec4 r,float s){vec2 a=smoothstep(r.xy-s,r.xy+s,q)*(1.-smoothstep(r.zw-s,r.zw+s,q));return a.x*a.y;}` : ''}
void main(){
 vec2 p=(vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)-V.xy)/V.z;          // in the units of the plan
 vec2 B=PW-P0-SIZE,lo=max(-p,0.),hi=max(p-SIZE,0.),e0=.6/SIZE*PW;  // past the plan its border goes on, to and fro
 vec2 m=clamp(clamp(p,vec2(0),SIZE)-(P0-abs(mod(lo,2.*P0)-P0))+(B-abs(mod(hi,2.*B)-B))+P0,e0,PW-e0);
 vec2 b=vec2(m.x/PW.x,m.y/(PW.y*TT));
 vec3 al=paint(b),s;
 ${f ? `
 vec3 ge=texture(G,b).rgb;float d=ge.b*DM;if(d<7.)d=0.;vec2 W=C.xy+(p-C.xy)*(C.z+d)/C.z;
 float wn=smoothstep(WY-7.,WY-1.,W.y)*smoothstep(4.,12.,d),wet=step(.02,wn);
 vec2 w=b+wet*(SIZE.x<900.?.3:1.)*vec2((sin(W.y*.9-d*.21+t*1.7)+.7*sin(d*.11+t*1.1+p.x*.015))*2.2/PW.x*.8,sin(d*.13+p.x*.03+t*1.4)*.8/(PW.y*TT));w=clamp(w,vec2(.001),vec2(.999,.999/TT));
 s=lit(w);
 ${door ? `vec2 k=vec2((p.x-CR.x)/PW.x,(PW.y+p.y-CR.y)/(PW.y*TT));
 s=mix(s,lit(k),D.x);al=mix(al,paint(k),D.x);ge=mix(ge,texture(G,k).rgb,D.x);k.y+=TS.x/TT;
 s=mix(s,lit(k),D.y);al=mix(al,paint(k),D.y);` : ''}
 d=ge.b*DM;if(d<7.)d=0.;s*=1.+1.1*wn;` : 's=lit(b);'}
 ${f && flame ? `
 float small=step(SIZE.x,900.);
 vec3 X=vec3(W,-d),L=vec3(F.xy,mix(64.,34.,small))-X;float r2=dot(L,L);vec2 xy=ge.rg*2.-1.;vec3 n=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));if(d<3.)n=normalize(mix(n,vec3(0,0,1),.85));
 float nl=max(dot(n,L)/sqrt(r2),0.),sh=1.;if(d>2.){vec2 q=X.xy+L.xy*(d/(d+64.));sh=0.;for(int i=0;i<HOLES;i++)sh=max(sh,inside(q,HO[i],1.5+d*.04));}
 float R=mix(150.,90.,small),fall=1./(1.+r2/(R*R)*1.6);fall*=fall;vec3 fc=vec3(1.,.7,.34)*F.z;
 s+=fc*sh*(nl*.92+.08)*fall*4.6;
 float w2=9.+d*.05,x=(p.x-F.x)+sin(d*.2+t*2.)*5.;s+=wet*fc*exp(-x*x/(w2*w2))*.55;
 s+=fc*exp(-length(p-F.xy)/(R*.35))*.10/max(al,vec3(.2));` : ''}
 vec3 c=al*s;
 ${f ? `for(int i=0;i<HOT;i++){vec4 r=SR[i];vec2 q=max(max(r.xy-p,p-r.zw),0.);c+=vec3(.34,.035,.075)*SP[i]*SP[i]*exp(-length(q)/(SIZE.x<900.?24.:70.)*1.25)*(.35+.65*al);}` : ''}
 vec2 e=clamp(m/PW,0.,1.)-.5;c*=1.-.42*dot(e,e)*1.4;
 c=c*(1.+c/9.)/(1.+c)*1.25;c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.42);
 c+=(hash(p+t)-.5)*.012;o=vec4(c,1);}`;

/** One curtain, laid over its cell. */
const CURTAIN = `${HEAD}
uniform vec2 Z,W;uniform vec3 V,F;uniform vec4 R,K;uniform float t;
vec3 ramp(float v){
 vec4 S[7]=vec4[7](vec4(0,13,4,8),vec4(.12,52,7,18),vec4(.3,128,13,36),vec4(.52,208,36,58),vec4(.74,247,104,100),vec4(.95,255,190,168),vec4(1.25,255,244,228));
 v=clamp(v,0.,1.249);vec3 c=S[0].yzw;for(int i=0;i<6;i++)if(v>=S[i].x)c=mix(S[i].yzw,S[i+1].yzw,(v-S[i].x)/(S[i+1].x-S[i].x));return c/255.;}
void main(){
 vec2 p=(vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)-V.xy)/V.z;float w=(R.z-R.x)*K.x,shade=1.-.5*smoothstep(26.,0.,p.x-(R.x+w));
 if(p.x>R.x+w){o=vec4(0,0,0,1.-shade);return;}
 float warm=F.z*.55*exp(-dot(p-F.xy,p-F.xy)/9000.),u=(p.x-R.x)/w,v=(p.y-R.y)/(R.w-R.y),s=K.z,sag=.3+.7*v,wide=(R.z-R.x)/(R.w-R.y);
 float folds=10.*min(1.6,wide*.9)*mix(.62,1.,K.x),blown=W.y*exp(-(u-W.x)*(u-W.x)*14.);   // a draught: the folds it reaches come forward and swing
 float a=TAU*(folds*u+.24*sin(TAU*(u*1.3+s*.31))+.13*sin(TAU*(u*3.1+s*.7))*sag+.035*v*sin(TAU*(v*1.1+u*2.3+s))+.03*v*sin(t*.8+u*5.+s)-.6*blown*(.15+.85*v));
 float q=2.*a+1.1+.9*sin(v*2.+s),hh=cos(a)+.3*cos(q),dh=-sin(a)-.6*sin(q),len=sqrt(1.+2.4*dh*dh);
 float T1=exp(-.62*(len-1.))*(.8+.2*hh),weave=.965+.07*hash(floor(p*2.))+.02*sin(p.y*3.4);
 vec2 l=vec2(u-.5,v-.8);float E=1./(1.+4.6*l.x*l.x+2.1*l.y*l.y);E*=.42+.58*min(1.,v*1.7);
 vec2 st=vec2(u-(.5+.27*sin(t*.23+s*2.)),(v-(.72+.05*sin(t*.41+s)))*.62);E*=1.-.55*exp(-dot(st,st)*22.);
 float val=E*T1*weave*K.y,top=.45+.55*min(1.,v/.13);if(v>.955&&v<.967)val*=.55;if(v>.985)val=K.y*.9;
 float fr=(K.w+warm)*(1.+blown)*(.62-.38*dh)*(.55+.45*hh)*weave*top*(1.-.35*v),k=smoothstep(0.,1.2,R.x+w-p.x)*smoothstep(0.,.8,p.y-R.y);
 o=vec4(min(ramp(val*top)+vec3(.92,.2,.29)*fr,1.)*k,1.-shade*(1.-k));}`;

const values = ({ lamps, doors = [], curtains = [], spill = [] }: Lit): number[] => [...lamps.flat(), ...doors.flat(), ...curtains.flat(), ...spill];
/** How long a draught takes through the house: past a curtain in a second and a half, and from one to the next. */
const DRAUGHT_MS = 2600;

const near = (a: number, b: number) => Math.abs(a - b) < 0.004;

/** A program, and where its values go. It is only handed over here: the graphics card makes it beside the page, and whoever asks anything of it waits. */
class Program {
  private at = new Map<string, WebGLUniformLocation | null>();
  private used = false;
  readonly own: WebGLProgram;

  constructor(readonly g: WebGL2RenderingContext, fragment: string) {
    const own = this.own = g.createProgram()!;
    for (const [kind, src] of [[g.VERTEX_SHADER, VERTEX], [g.FRAGMENT_SHADER, fragment]] as const) {
      const s = g.createShader(kind)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      g.attachShader(own, s);
    }
    g.bindAttribLocation(own, 0, 'a');
    g.linkProgram(own);
  }

  get made(): boolean {
    const asks = this.g.getExtension('KHR_parallel_shader_compile');
    return !asks || !!this.g.getProgramParameter(this.own, asks.COMPLETION_STATUS_KHR);
  }

  /** `first`: the values that stay as they are. */
  use(first?: (own: Program) => void): this {
    const { g, own, used } = this;
    if (!used && !g.getProgramParameter(own, g.LINK_STATUS) && !g.isContextLost()) throw new Error((g.getAttachedShaders(own) ?? []).map((s) => g.getShaderInfoLog(s)).join() || 'shader');
    g.useProgram(own);
    this.used = true;
    if (!used) first?.(this);
    return this;
  }

  u(name: string) {
    if (!this.at.has(name)) this.at.set(name, this.g.getUniformLocation(this.own, name));
    return this.at.get(name)!;
  }
}

/** The page gets its turn. */
const breath = (ms = 0) => new Promise<void>((go) => setTimeout(go, ms));

type Picture = HTMLImageElement | ImageBitmap;
/** Out of the file itself it is decoded beside the page. An `<img>` is decoded once more where it is handed over, and the page stands still for it. */
async function picture(src: string): Promise<Picture> {
  try {
    return await createImageBitmap(await (await fetch(src)).blob());
  } catch {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  }
}

export class Glow {
  private gl: WebGL2RenderingContext | null;
  private made = new Map<string, Program>();
  private now: number[] | null = null;
  private goal: number[] = [];
  private lit: Lit = { lamps: [] };
  private frame = 0;
  private last = 0;
  private tired = 0;
  private size: [number, number] = [1, 1];
  private view = { u: 1, x: 0, y: 0 };
  private gone = false;
  /** No graphics card: each change is drawn once, roughly at first and sharply when it has been quiet; nothing moves by itself. */
  private slow = false;
  private rest = 0;
  private on = true;
  private drawn = false;
  /** When the strip lights last started or stuttered, and how bright each was before its turn came. */
  private blinks = -1e9;
  private dark = 0;
  /** The flame's light: it flares when it is struck and dies down where it was. */
  private burns = 0;
  private flameAt = { x: 0, y: 0 };
  /** When the draught began, and how strong it is: it dies down at once when there is something else to look at. */
  private blows = -1e9;
  private wind = 0;
  ready = false;

  constructor(private canvas: HTMLCanvasElement, private baked: Baked, private plan: Plan, private fittings?: Fittings) {
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    const named = this.gl?.getExtension('WEBGL_debug_renderer_info');
    this.slow = !!named && /swiftshader|llvmpipe|software|basic render/i.test(String(this.gl!.getParameter(named.UNMASKED_RENDERER_WEBGL)));
    canvas.toggleAttribute('data-slow', this.slow);
  }

  async load(): Promise<void> {
    const { lamps, colour, shape } = this.baked, first = this.gl ? [this.program('pack'), this.program('walls'), ...(this.fittings ? [this.program('door'), this.program('cloth')] : [])] : [];
    const pictures = await Promise.all([...lamps, colour, ...(shape ? [shape] : [])].map(picture));
    if (this.gone) return;
    if (!this.gl) return this.plain(pictures[lamps.length]);
    await this.build(pictures);
    for (let n = 0; n < 100 && !this.gone && !first.every((p) => p.made); n++) await breath(10);
    if (this.gone) return;
    this.ready = true;
    this.wake();
    if (!this.fittings || this.slow) return;
    await breath(900);
    if (!this.gone) for (const lit of ['walls lit', 'door lit'] as const) this.program(lit); // the first match is not to wait for them
  }

  /** The first picture is asked for: it stands when it is drawn, which without a graphics card is up to half a second later (2026-12-24: the curtain opened on a blank table). */
  private async asked() {
    await breath(); // it is being asked for
    const g = this.gl!, done = this.gone ? null : g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
    g.flush();
    for (let n = 0; done && n < 200 && !this.gone && g.getSyncParameter(done, g.SYNC_STATUS) === g.UNSIGNALED; n++) await breath(16);
    if (!this.gone) this.seen();
  }

  /** The picture stands: the numbers come with it, and the page is turned to it. */
  private seen() {
    this.canvas.setAttribute('data-lit', '');
    this.canvas.removeAttribute('data-arriving');
  }

  /** Without a graphics card: the plaster by daylight. */
  private plain(colour: Picture) {
    const x = this.canvas.getContext('2d'), k = this.view, { size, bleed } = this.plan;
    if (!x) return;
    const w = size[0] + bleed[0] + bleed[2], h = size[1] + bleed[1] + bleed[3], tall = this.baked.tall.reduce((a, b) => a + b, 0), dpr = this.canvas.width / Math.max(1, this.canvas.clientWidth);
    x.drawImage(colour, 0, 0, colour.width, colour.height / tall, (k.x - bleed[0] * k.u) * dpr, (k.y - bleed[1] * k.u) * dpr, w * k.u * dpr, h * k.u * dpr);
    this.seen();
    this.ready = true;
  }

  /** One picture at a time: together they held the page for 120 to 200 ms, the corridor's when the first card was just being lifted. */
  private async build(pictures: Picture[]) {
    const g = this.gl!, n = this.baked.lamps.length;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const texture = () => {
      const own = g.createTexture()!;
      g.bindTexture(g.TEXTURE_2D, own);
      for (const [q, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, q, v);
      return own;
    };
    const pack = this.program('pack'), into = g.createFramebuffer(), kept: WebGLTexture[] = [];
    g.activeTexture(g.TEXTURE0);
    for (const [i, img] of pictures.entries()) {
      if (i) await breath();
      if (this.gone) return;
      const raw = texture();
      g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, g.UNSIGNED_BYTE, img);
      if (i > n) {
        kept.push(raw); // the shape is no colour
        continue;
      }
      const layers = i < n ? 3 : 1, w = img.width, h = Math.round(img.height / layers), own = texture();
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
      g.bindFramebuffer(g.FRAMEBUFFER, into);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, own, 0);
      g.bindTexture(g.TEXTURE_2D, raw);
      g.viewport(0, 0, w, h);
      pack.use();
      g.uniform2f(pack.u('Z'), w, h);
      g.uniform1f(pack.u('N'), layers);
      g.drawArrays(g.TRIANGLES, 0, 3);
      g.deleteTexture(raw);
      kept.push(own);
    }
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.deleteFramebuffer(into);
    for (const own of pictures) if ('close' in own) own.close();
    kept.forEach((own, i) => {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, own);
    });
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }

  private program(of: 'pack' | 'cloth' | 'walls' | 'door' | 'walls lit' | 'door lit'): Program {
    const had = this.made.get(of);
    if (had) return had;
    const p = new Program(this.gl!, of === 'pack' ? PACK : of === 'cloth' ? CURTAIN : walls(this.baked.max.length, this.fittings, of.startsWith('door'), of.endsWith('lit')));
    this.made.set(of, p);
    return p;
  }

  private walls(door: boolean, flame: boolean): Program {
    const { baked, plan, fittings: f, gl } = this, g = gl!, [l, t, r, b] = plan.bleed, n = baked.lamps.length;
    return this.program(`${door ? 'door' : 'walls'}${flame ? ' lit' : ''}` as const).use((p) => {
      for (let i = 0; i < n + 2; i++) g.uniform1i(p.u(i < n ? `S${i}` : i === n ? 'A' : 'G'), i);
      g.uniform2f(p.u('PW'), plan.size[0] + l + r, plan.size[1] + t + b);
      g.uniform2f(p.u('P0'), l, t);
      g.uniform2f(p.u('SIZE'), plan.size[0], plan.size[1]);
      g.uniform3fv(p.u('C'), plan.cam);
      g.uniform1f(p.u('TT'), baked.tall.reduce((x, y) => x + y, 0));
      g.uniform1f(p.u('DM'), baked.depth);
      g.uniform1fv(p.u('M'), baked.max);
      if (!f) return;
      g.uniform2f(p.u('TS'), baked.tall[1] ?? 0, baked.tall[2] ?? 0);
      g.uniform4fv(p.u('CR'), f.crop);
      g.uniform4fv(p.u('HO'), f.holes.flat());
      g.uniform1f(p.u('WY'), f.water);
    });
  }

  /** The board's size in pixels, and where the plan lies in it. */
  resize(w: number, h: number, view: { u: number; x: number; y: number }) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.view = view;
    this.size = [Math.round(w * dpr), Math.round(h * dpr)];
    this.sharp(1);
    this.wake();
  }

  /** A tired machine draws what moves at part of its sharpness, and what rests at all of it. */
  private sharp(k: number) {
    const width = Math.round(this.size[0] * k), height = Math.round(this.size[1] * k);
    if (this.canvas.width !== width || this.canvas.height !== height) Object.assign(this.canvas, { width, height });
  }

  set(lit: Lit) {
    const { flame, shift, draught } = this.lit ?? {};
    if (lit.flame && !this.slow) {
      if (!flame) this.burns = calm() ? 1 : 2.1; // it is struck
      this.flameAt = lit.flame;
    }
    if (shift !== undefined && lit.shift !== shift) this.stutter();
    if (lit.draught && lit.draught !== draught && !this.slow && this.tired < 1) {
      this.blows = performance.now();
      this.wake();
    }
    this.lit = this.slow ? { ...lit, flame: null } : lit; // a glow of the style sheet's stands for the flame
    const was = this.goal;
    this.goal = values(lit);
    if (!this.now || this.slow || !this.on || lit.struck || calm()) this.now = [...this.goal];
    if (this.lit.flame || flame || was.length !== this.goal.length || was.some((v, i) => v !== this.goal[i])) this.wake();
  }

  /** The strip lights go out for a blink and come back, as they do when somebody throws a switch elsewhere in the house. */
  private stutter() {
    if (!this.on || !this.drawn || this.slow || calm()) return;
    this.blinks = performance.now();
    this.dark = 1;
    this.wake();
  }

  /** How much light a strip gives now: all of it, unless it is starting or stuttering. */
  private strip(ms: number, i: number): number {
    const t = ms - this.blinks - i * 34;
    return t >= 470 ? 1 : t < 0 ? this.dark : t < 55 ? 0.3 : t < 120 ? 0.92 : t < 205 ? 0.42 : t < 250 ? 1.12 : t < 300 ? 0.8 : 1;
  }

  /** This place in another light, as a still picture on `into`, which covers the `part` of the board: a corridor that is left behind,
   *  or seen through a door, `far` times as large about the point `eye`. False while there is nothing to show. */
  copy(lit: Lit, into: HTMLCanvasElement, part: { x: number; y: number; w: number; h: number }, far = 1, eye = { x: 0, y: 0 }): boolean {
    const pen = this.gl && this.ready && !this.gone ? into.getContext('2d') : null;
    if (!pen) return false;
    const { lit: own, now, blinks, view } = this, k = this.canvas.width / Math.max(1, this.canvas.clientWidth);
    Object.assign(this, { lit, now: values(lit), blinks: -1e9, view: { u: view.u * far, x: eye.x + (view.x - eye.x) * far, y: eye.y + (view.y - eye.y) * far } });
    this.draw(performance.now());
    Object.assign(into, { width: Math.round(part.w * k), height: Math.round(part.h * k) });
    pen.drawImage(this.canvas, part.x * k, part.y * k, part.w * k, part.h * k, 0, 0, into.width, into.height);
    Object.assign(this, { lit: own, now, blinks, view });
    if (now) this.draw(performance.now()); // before anybody has seen it
    return true;
  }

  /** In this light from this picture on: it is another place, and nothing changes in it. */
  cut(lit: Lit) {
    this.lit = lit;
    this.goal = values(lit);
    this.now = [...this.goal];
    this.blinks = -1e9;
    if (this.gl && this.ready && !this.gone) this.draw(performance.now());
  }

  /** Whether anybody sees it. What nobody sees is drawn once, to be there, and then no more. */
  show(on: boolean) {
    this.on = on;
    if (on) this.wake();
  }

  private wake() {
    if (!this.ready || !this.gl || this.gone || (this.drawn && !this.on)) return;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.rest);
    if (this.slow) {
      this.frame = requestAnimationFrame(() => this.still(0.45));
      this.rest = window.setTimeout(() => this.still(1), 1300);
      return;
    }
    this.frame = requestAnimationFrame(this.tick);
  }

  private still(k: number) {
    if (this.gone || !this.now) return;
    this.sharp(k);
    this.draw(0);
  }

  private tick = (ms: number) => {
    if (this.gone || !this.now) return;
    if (!this.drawn && this.on && !calm()) this.blinks = ms; // the lights come on
    const { goal } = this, blinking = ms - this.blinks < 700, moving = !!this.lit.flame || this.burns > 0 || blinking || this.now.some((v, i) => v !== goal[i]);
    const again = this.on && (moving || (this.tired < 4 && !calm()));
    // Water and cloth move a little when nothing else does, unless this machine finds it hard.
    const blowing = !!this.lit.draught && ms - this.blows < DRAUGHT_MS;
    if (this.last && ms - this.last < (moving ? 0 : blowing || this.wind > 0 ? 30 : 60)) return void (this.frame = requestAnimationFrame(this.tick));
    const dt = this.last ? Math.min(200, ms - this.last) : 16, k = 1 - Math.exp(-dt / 110);
    this.now = this.now.map((v, i) => (near(v, goal[i]) ? goal[i] : v + (goal[i] - v) * k));
    const burn = this.lit.flame ? 1 : 0;
    this.burns = near(this.burns, burn) ? burn : this.burns + (burn - this.burns) * (1 - Math.exp(-dt / 75));
    this.wind = near(this.wind, blowing ? 1 : 0) ? (blowing ? 1 : 0) : this.wind + ((blowing ? 1 : 0) - this.wind) * k;
    this.tired = dt > 140 ? this.tired + 1 : Math.max(0, this.tired - 0.25);
    this.last = again ? ms : 0;
    this.sharp(moving && this.tired > 2 ? 0.4 : 1);
    this.draw(ms);
    if (again) this.frame = requestAnimationFrame(this.tick);
  };

  private draw(ms: number) {
    if (!this.drawn) void this.asked();
    this.drawn = true;
    const g = this.gl!, { lit, now, canvas, view, fittings: f } = this, dpr = canvas.width / Math.max(1, canvas.clientWidth), t = (ms / 1000) % 1000;
    const v: Colour = [view.x * dpr, view.y * dpr, view.u * dpr];
    let at = 0;
    const take = (n: number) => now!.slice(at, at += n);
    const lamps = take(lit.lamps.length * 3);
    lit.strips?.forEach((lamp, i) => {
      const k = this.strip(ms || performance.now(), i);
      for (let c = 0; c < 3; c++) lamps[lamp * 3 + c] *= k;
    });
    const doors = f ? take(f.slots.length * 2) : [], cloths = f ? take(f.places.length * 4) : [], spill = f ? take(f.places.length) : [];
    const flicker = 1 + 0.07 * Math.sin(t * 21) + 0.05 * Math.sin(t * 37 + 1), burns = this.slow ? 0 : this.burns, flame: Colour = burns > 0 ? [this.flameAt.x, this.flameAt.y, flicker * burns] : [0, 0, 0];
    const hot = spill.flatMap((n, i) => (n > 0.01 ? [i] : []));
    const common = (p: Program) => {
      g.uniform2f(p.u('Z'), canvas.width, canvas.height);
      g.uniform3fv(p.u('V'), v);
      g.uniform3fv(p.u('F'), flame);
      g.uniform1f(p.u('t'), t);
    };
    const wall = (door: boolean) => {
      const p = this.walls(door, burns > 0);
      common(p);
      g.uniform3fv(p.u('T'), lamps);
      if (!f) return p;
      g.uniform1i(p.u('HOT'), hot.length);
      if (hot.length) {
        g.uniform4fv(p.u('SR'), hot.flatMap((i) => f.places[i]));
        g.uniform1fv(p.u('SP'), hot.map((i) => spill[i]));
      }
      return p;
    };
    const only = ([x0, y0, x1, y1]: Rect) => {
      const l = Math.ceil(v[0] + x0 * v[2] - 0.5), r = Math.ceil(v[0] + x1 * v[2] - 0.5), top = Math.ceil(v[1] + y0 * v[2] - 0.5), foot = Math.ceil(v[1] + y1 * v[2] - 0.5);
      g.scissor(l, canvas.height - foot, Math.max(0, r - l), Math.max(0, foot - top));
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    g.viewport(0, 0, canvas.width, canvas.height);
    g.disable(g.SCISSOR_TEST);
    g.disable(g.BLEND);
    wall(false);
    g.drawArrays(g.TRIANGLES, 0, 3);
    if (!f) return;
    g.enable(g.SCISSOR_TEST);
    if (doors.some((n) => n > 0.01)) {
      const p = wall(true);
      f.slots.forEach((r, i) => {
        if (doors[2 * i] + doors[2 * i + 1] < 0.01) return;
        g.uniform2f(p.u('D'), doors[2 * i], doors[2 * i + 1]);
        only(r);
      });
    }
    g.enable(g.BLEND);
    const p = this.program('cloth').use();
    common(p);
    f.places.forEach((r, i) => {
      if (cloths[4 * i] < 0.02) return;
      g.uniform4fv(p.u('R'), r);
      g.uniform4fv(p.u('K'), cloths.slice(4 * i, 4 * i + 4));
      g.uniform2f(p.u('W'), -0.5 + (2 * (ms - this.blows - i * 220)) / 1500, this.wind);
      only(r);
    });
  }

  stop() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.rest);
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
