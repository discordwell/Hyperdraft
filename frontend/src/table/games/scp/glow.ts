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
  shape: string;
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
}

const VERTEX = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}';

const fragment = (lamps: number, f?: Fittings) => `#version 300 es
precision highp float;out vec4 o;
#define LAMPS ${lamps}
uniform sampler2D S0,S1,S2,A,G;uniform vec2 Z,PW,P0,SIZE;uniform vec3 V,C;uniform float TT,DM,t;uniform vec3 T[LAMPS];uniform float M[LAMPS];uniform vec3 F;
const float TAU=6.2832;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 three(sampler2D s,vec2 q){return pow(vec3(texture(s,vec2(q.x,q.y/3.)).r,texture(s,vec2(q.x,(q.y+1.)/3.)).r,texture(s,vec2(q.x,(q.y+2.)/3.)).r),vec3(2.2));}
vec3 lit(vec2 q){vec3 l=vec3(0),v=three(S0,q);
 l+=T[0]*M[0]*v.x+T[1]*M[1]*v.y+T[2]*M[2]*v.z;v=three(S1,q);l+=T[3]*M[3]*v.x+T[4]*M[4]*v.y+T[5]*M[5]*v.z;
 ${lamps > 6 ? 'v=three(S2,q);l+=T[6]*M[6]*v.x+T[7]*M[7]*v.y+T[8]*M[8]*v.z;' : ''}return l;}
${f ? `
#define SLOTS ${f.slots.length}
#define PLACES ${f.places.length}
#define HOLES ${f.holes.length}
uniform vec2 TS;uniform vec4 CR,SL[SLOTS],PL[PLACES],HO[HOLES],CU[PLACES];uniform vec2 DS[SLOTS];uniform float WY,SP[PLACES];
float inside(vec2 q,vec4 r,float s){vec2 a=smoothstep(r.xy-s,r.xy+s,q)*(1.-smoothstep(r.zw-s,r.zw+s,q));return a.x*a.y;}
vec3 ramp(float v){
 vec4 R[7]=vec4[7](vec4(0,13,4,8),vec4(.12,52,7,18),vec4(.3,128,13,36),vec4(.52,208,36,58),vec4(.74,247,104,100),vec4(.95,255,190,168),vec4(1.25,255,244,228));
 v=clamp(v,0.,1.249);vec3 c=R[0].yzw;for(int i=0;i<6;i++)if(v>=R[i].x)c=mix(R[i].yzw,R[i+1].yzw,(v-R[i].x)/(R[i+1].x-R[i].x));return c/255.;}
vec4 curtain(vec2 p,vec4 r,vec4 c,float warm){
 float w=(r.z-r.x)*c.x;if(c.x<.02||p.x<r.x||p.x>r.x+w||p.y<r.y||p.y>r.w)return vec4(0);
 float u=(p.x-r.x)/w,v=(p.y-r.y)/(r.w-r.y),s=c.z,sag=.3+.7*v,wide=(r.z-r.x)/(r.w-r.y);
 float folds=10.*min(1.6,wide*.9)*mix(.62,1.,c.x);
 float a=TAU*(folds*u+.24*sin(TAU*(u*1.3+s*.31))+.13*sin(TAU*(u*3.1+s*.7))*sag+.035*v*sin(TAU*(v*1.1+u*2.3+s))+.03*v*sin(t*.8+u*5.+s));
 float q=2.*a+1.1+.9*sin(v*2.+s),hh=cos(a)+.3*cos(q),dh=-sin(a)-.6*sin(q),len=sqrt(1.+2.4*dh*dh);
 float T1=exp(-.62*(len-1.))*(.8+.2*hh),weave=.965+.07*hash(floor(p*2.))+.02*sin(p.y*3.4);
 vec2 l=vec2(u-.5,v-.8);float E=1./(1.+4.6*l.x*l.x+2.1*l.y*l.y);E*=.42+.58*min(1.,v*1.7);
 vec2 st=vec2(u-(.5+.27*sin(t*.23+s*2.)),(v-(.72+.05*sin(t*.41+s)))*.62);E*=1.-.55*exp(-dot(st,st)*22.);
 float val=E*T1*weave*c.y,top=.45+.55*min(1.,v/.13);if(v>.955&&v<.967)val*=.55;if(v>.985)val=c.y*.9;
 float fr=(c.w+warm)*(.62-.38*dh)*(.55+.45*hh)*weave*top*(1.-.35*v);
 vec3 L=ramp(val*top)+vec3(.92,.2,.29)*fr;
 return vec4(L,smoothstep(0.,1.2,r.x+w-p.x)*smoothstep(0.,.8,p.y-r.y));}
` : ''}
void main(){
 vec2 p=(vec2(gl_FragCoord.x,Z.y-gl_FragCoord.y)-V.xy)/V.z;          // in the units of the plan
 vec2 e0=.6/SIZE*PW,m=abs(mod(p+P0-PW,2.*PW)-PW);m=clamp(m,e0,PW-e0);  // past the picture's edge it is mirrored
 vec2 b=vec2(m.x/PW.x,m.y/(PW.y*TT));
 vec3 ge=texture(G,b).rgb,al=pow(texture(A,b).rgb,vec3(2.2)),s;
 ${f ? `
 float d=ge.b*DM;if(d<7.)d=0.;vec2 W=C.xy+(p-C.xy)*(C.z+d)/C.z;
 float wn=smoothstep(WY-7.,WY-1.,W.y)*smoothstep(4.,12.,d);bool wet=wn>.02;vec2 w=b;
 if(wet){w.x+=(sin(W.y*.9-d*.21+t*1.7)+.7*sin(d*.11+t*1.1+p.x*.015))*2.2/PW.x*.8;w.y+=sin(d*.13+p.x*.03+t*1.4)*.8/(PW.y*TT);w=clamp(w,vec2(.001),vec2(.999,.999/TT));}
 s=lit(w);
 if(p.x>CR.x&&p.x<CR.z&&p.y>CR.y&&p.y<CR.w)for(int i=0;i<SLOTS;i++){vec4 r=SL[i];if(DS[i].x+DS[i].y>.01&&p.x>r.x&&p.x<r.z&&p.y>r.y&&p.y<r.w){
  vec2 k=vec2((p.x-CR.x)/PW.x,(PW.y+p.y-CR.y)/(PW.y*TT));
  if(DS[i].x>.01){s=mix(s,lit(k),DS[i].x);al=mix(al,pow(texture(A,k).rgb,vec3(2.2)),DS[i].x);ge=mix(ge,texture(G,k).rgb,DS[i].x);}
  k.y+=TS.x/TT;
  if(DS[i].y>.01){s=mix(s,lit(k),DS[i].y);al=mix(al,pow(texture(A,k).rgb,vec3(2.2)),DS[i].y);}
 }}
 d=ge.b*DM;if(d<7.)d=0.;s*=1.+1.1*wn;` : 's=lit(b);'}
 float small=step(SIZE.x,900.);
 ${f ? `
 if(F.z>0.){vec3 X=vec3(W,-d),L=vec3(F.xy,mix(64.,34.,small))-X;float r2=dot(L,L);vec2 xy=ge.rg*2.-1.;vec3 n=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));if(d<3.)n=normalize(mix(n,vec3(0,0,1),.85));
  float nl=max(dot(n,L)/sqrt(r2),0.),sh=1.;if(d>2.){vec2 q=X.xy+L.xy*(d/(d+64.));sh=0.;for(int i=0;i<HOLES;i++)sh=max(sh,inside(q,HO[i],1.5+d*.04));}
  float R=mix(150.,90.,small),fall=1./(1.+r2/(R*R)*1.6);fall*=fall;vec3 fc=vec3(1.,.7,.34)*F.z;
  s+=fc*sh*(nl*.92+.08)*fall*4.6;
  if(wet){float w2=9.+d*.05,x=(p.x-F.x)+sin(d*.2+t*2.)*5.;s+=fc*exp(-x*x/(w2*w2))*.55;}
  s+=fc*exp(-length(p-F.xy)/(R*.35))*.10/max(al,vec3(.2));}` : ''}
 vec3 c=al*s;
 ${f ? `for(int i=0;i<PLACES;i++)if(SP[i]>.01){vec4 r=PL[i];vec2 q=max(max(r.xy-p,p-r.zw),0.);float k=length(q)/mix(70.,24.,small);c+=vec3(.34,.035,.075)*SP[i]*SP[i]*exp(-k*1.25)*(.35+.65*al);}` : ''}
 vec2 e=clamp(m/PW,0.,1.)-.5;c*=1.-.42*dot(e,e)*1.4;
 c=c*(1.+c/9.)/(1.+c)*1.25;c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.42);
 ${f ? `for(int i=0;i<PLACES;i++){vec4 k=curtain(p,PL[i],CU[i],F.z*.55*exp(-dot(p-F.xy,p-F.xy)/9000.));vec4 r=PL[i];
  if(CU[i].x>.02&&p.x>r.x&&p.x<r.z&&p.y>r.y&&p.y<r.w)c*=1.-.5*smoothstep(26.,0.,p.x-(r.x+(r.z-r.x)*CU[i].x));
  c=mix(c,k.rgb,k.a);}` : ''}
 c+=(hash(p+t)-.5)*.012;o=vec4(c,1);}`;

const near = (a: number, b: number) => Math.abs(a - b) < 0.004;

export class Glow {
  private gl: WebGL2RenderingContext | null;
  private program: WebGLProgram | null = null;
  private at = new Map<string, WebGLUniformLocation | null>();
  private now: number[] | null = null;
  private goal: number[] = [];
  private lit: Lit = { lamps: [] };
  private frame = 0;
  private last = 0;
  private tired = 0;
  private size: [number, number] = [1, 1];
  private view = { u: 1, x: 0, y: 0 };
  private gone = false;
  ready = false;

  constructor(private canvas: HTMLCanvasElement, private baked: Baked, private plan: Plan, private fittings?: Fittings) {
    this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  }

  async load(): Promise<void> {
    const { lamps, colour, shape } = this.baked;
    const pictures = await Promise.all([...lamps, colour, shape].map(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return img;
    }));
    if (this.gone) return;
    if (!this.gl) return this.plain(pictures[lamps.length]);
    this.build(pictures);
    this.ready = true;
    this.wake();
  }

  /** Without a graphics card: the plaster by daylight. */
  private plain(colour: HTMLImageElement) {
    const x = this.canvas.getContext('2d'), k = this.view, { size, bleed } = this.plan;
    if (!x) return;
    const w = size[0] + bleed[0] + bleed[2], h = size[1] + bleed[1] + bleed[3], tall = this.baked.tall.reduce((a, b) => a + b, 0), dpr = this.canvas.width / Math.max(1, this.canvas.clientWidth);
    x.drawImage(colour, 0, 0, colour.width, colour.height / tall, (k.x - bleed[0] * k.u) * dpr, (k.y - bleed[1] * k.u) * dpr, w * k.u * dpr, h * k.u * dpr);
    this.ready = true;
  }

  private build(pictures: HTMLImageElement[]) {
    const g = this.gl!, { baked, plan, fittings: f } = this;
    const shader = (kind: number, src: string) => {
      const s = g.createShader(kind)!;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s) ?? 'shader');
      return s;
    };
    const p = this.program = g.createProgram()!;
    g.attachShader(p, shader(g.VERTEX_SHADER, VERTEX));
    g.attachShader(p, shader(g.FRAGMENT_SHADER, fragment(baked.max.length, f)));
    g.linkProgram(p);
    g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'a');
    g.enableVertexAttribArray(a);
    g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    const n = baked.lamps.length;
    pictures.forEach((img, i) => {
      g.activeTexture(g.TEXTURE0 + i);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      if (i < n) g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, img);
      else g.texImage2D(g.TEXTURE_2D, 0, g.RGB8, g.RGB, g.UNSIGNED_BYTE, img);
      for (const [q, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, q, v);
      g.uniform1i(this.u(i < n ? `S${i}` : i === n ? 'A' : 'G'), i);
    });
    const [l, t, r, b] = plan.bleed;
    g.uniform2f(this.u('PW'), plan.size[0] + l + r, plan.size[1] + t + b);
    g.uniform2f(this.u('P0'), l, t);
    g.uniform2f(this.u('SIZE'), plan.size[0], plan.size[1]);
    g.uniform3fv(this.u('C'), plan.cam);
    g.uniform1f(this.u('TT'), baked.tall.reduce((x, y) => x + y, 0));
    g.uniform1f(this.u('DM'), baked.depth);
    g.uniform1fv(this.u('M'), baked.max);
    if (!f) return;
    g.uniform2f(this.u('TS'), baked.tall[1] ?? 0, baked.tall[2] ?? 0);
    g.uniform4fv(this.u('CR'), f.crop);
    g.uniform4fv(this.u('SL'), f.slots.flat());
    g.uniform4fv(this.u('PL'), f.places.flat());
    g.uniform4fv(this.u('HO'), f.holes.flat());
    g.uniform1f(this.u('WY'), f.water);
  }

  private u(name: string) {
    if (!this.at.has(name)) this.at.set(name, this.gl!.getUniformLocation(this.program!, name));
    return this.at.get(name)!;
  }

  /** The board's size in pixels, and where the plan lies in it. */
  resize(w: number, h: number, view: { u: number; x: number; y: number }) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.view = view;
    this.size = [Math.round(w * dpr), Math.round(h * dpr)];
    this.sharp(1);
    this.wake();
  }

  /** A machine without a graphics card draws what moves at half its sharpness, and what rests at all of it. */
  private sharp(k: number) {
    const width = Math.round(this.size[0] * k), height = Math.round(this.size[1] * k);
    if (this.canvas.width !== width || this.canvas.height !== height) Object.assign(this.canvas, { width, height });
  }

  set(lit: Lit, at_once = false) {
    this.lit = lit;
    this.goal = [...lit.lamps.flat(), ...(lit.doors ?? []).flat(), ...(lit.curtains ?? []).flat(), ...(lit.spill ?? [])];
    if (!this.now || at_once || calm()) this.now = [...this.goal];
    this.wake();
  }

  private wake() {
    if (!this.ready || !this.gl || this.gone) return;
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (ms: number) => {
    if (this.gone || !this.now) return;
    const dt = this.last ? Math.min(200, ms - this.last) : 16;
    let moving = !!this.lit.flame;
    const k = 1 - Math.exp(-dt / 110);
    this.now = this.now.map((v, i) => {
      if (near(v, this.goal[i])) return this.goal[i];
      moving = true;
      return v + (this.goal[i] - v) * k;
    });
    // Water and cloth move a little when nothing else does, unless this machine finds it hard.
    if (moving || ms - this.last > 60 || !this.last) {
      this.tired = dt > 140 ? this.tired + 1 : Math.max(0, this.tired - 0.25);
      this.last = ms;
      this.sharp(moving && this.tired > 2 ? 0.4 : 1);
      this.draw(ms / 1000);
    }
    if (moving) this.frame = requestAnimationFrame(this.tick);
    else if (this.tired < 4 && !calm() && this.canvas.offsetParent !== null) this.frame = requestAnimationFrame(this.tick);
    else this.last = 0;
  };

  private draw(t: number) {
    const g = this.gl!, { lit, now, canvas, view } = this, dpr = canvas.width / Math.max(1, canvas.clientWidth);
    let at = 0;
    const take = (n: number) => now!.slice(at, at += n);
    g.viewport(0, 0, canvas.width, canvas.height);
    g.uniform2f(this.u('Z'), canvas.width, canvas.height);
    g.uniform3f(this.u('V'), view.x * dpr, view.y * dpr, view.u * dpr);
    g.uniform1f(this.u('t'), t % 1000);
    g.uniform3fv(this.u('T'), take(lit.lamps.length * 3));
    if (this.fittings) {
      g.uniform2fv(this.u('DS'), take(this.fittings.slots.length * 2));
      g.uniform4fv(this.u('CU'), take(this.fittings.places.length * 4));
      g.uniform1fv(this.u('SP'), take(this.fittings.places.length));
      const f = lit.flame, flicker = 1 + 0.07 * Math.sin(t * 21) + 0.05 * Math.sin(t * 37 + 1);
      g.uniform3f(this.u('F'), f?.x ?? 0, f?.y ?? 0, f ? flicker : 0);
    }
    g.drawArrays(g.TRIANGLES, 0, 3);
  }

  stop() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    this.gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
