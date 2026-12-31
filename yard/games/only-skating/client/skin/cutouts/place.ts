import * as T from 'three';
import { painted } from '../painted.ts';
import { asked } from '../../spot-play.ts';

/**
 * A place that is a painting: a few panes one behind the other, each cut out of one picture, and nothing built. What is far
 * lies far, so it moves less as she rides, as the picture is drawn nearer, and as a blow shakes it. A pane is laid by where
 * a line of its picture is to be on the stage, in shares: at a wider stage it shows more of its sides, or is drawn larger.
 */
export type Layer = {
  readonly url: string; readonly wide: number; readonly high: number;
  /** How far off it is: 3.2 the ground everybody stands on, 0 behind them, less than that the distance. */
  readonly z: number;
  /** A point of the picture, in shares, and where on the stage that is. */
  readonly on: readonly [across: number, down: number]; readonly at: readonly [across: number, down: number];
  /** How wide the picture is on the stage, in heights of the stage; and how much of the stage's width there is something of it: a wider stage has its sides mirrored. */
  readonly size: number; readonly covers?: number;
  /** It is drawn larger on a wide stage, so that it is at least so much of its width: nothing of it is seen twice. */
  readonly fills?: number;
  /** Where in it something burns, in shares, and how large, in shares of its width: the light there is not still. */
  readonly fires?: readonly (readonly [x: number, y: number, r: number])[];
  /** Only what of it lies over this line is seen, or under it: a painting that is two panes. Points in shares, from left to right. */
  readonly under?: readonly (readonly [number, number])[];
  readonly tone?: readonly [number, number, number];
  readonly order?: number;
  /** What moves in the painting itself as the place's trick is done. */
  readonly stirs?: readonly Stir[];
};

/**
 * A part of a painting that moves where it is painted. `at` and `r`: its middle and how far it reaches to each side, in shares of
 * the picture (a round part, or with `box` a square one). `sways`: how far it swings, in radians, about the point it hangs from, dying
 * away; `turns`: how far it has turned when it is done. `light`: how light it is then, of what it was; `lit`: lamps have come on in it.
 */
export type Stir = {
  readonly move: string; readonly part?: readonly [from: number, to: number];
  readonly at: readonly [number, number]; readonly r: readonly [number, number]; readonly box?: true; readonly about?: readonly [number, number];
  readonly sways?: number; readonly turns?: number; readonly light?: number; readonly lit?: number;
};

const vertexShader = 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const MOST_FIRES = 6, MOST_STIRS = 6;
const fragmentShader = `
  uniform sampler2D map, edge; uniform float time, cut; uniform vec3 tone; uniform vec3 fires[${MOST_FIRES}]; uniform float ratio;
  varying vec2 st;
  float flick(float n){ return .5+.28*sin(time*11.+n*7.)+.16*sin(time*23.7+n*3.)+.12*sin(time*5.3+n*11.); }
  uniform float spread; uniform vec4 parts[${MOST_STIRS}], does[${MOST_STIRS}]; uniform vec2 sorts[${MOST_STIRS}];
  void main(){
    // A stage wider than the picture shows its sides once more, the other way round.
    vec2 at=vec2(1.-abs(1.-mod(.5+(st.x-.5)*spread,2.)),st.y), p=at; float glow=0.;
    for(int i=0;i<${MOST_FIRES};i++){
      vec3 f=fires[i]; if(f.z<=0.) continue;
      vec2 d=(vec2(at.x,1.-at.y)-f.xy)*vec2(1.,ratio)/f.z; float near=exp(-dot(d,d)*1.6), hot=near*smoothstep(1.2,.2,d.y+.2);
      // A flame's tongues waver, and what stands round it is now lighter and now darker.
      p.x+=hot*f.z*.10*sin(time*9.+st.y*160./(f.z*24.+1.)+float(i))*max(0.,-d.y+.4);
      glow+=exp(-dot(d,d)*.35)*(flick(float(i))-.5)*.34;
    }
    float light=1., warm=0.;
    for(int i=0;i<${MOST_STIRS};i++){
      vec4 c=parts[i]; if(c.z<=0.) continue;
      vec2 q=(vec2(at.x,1.-at.y)-c.xy)/c.zw; float far=mix(length(q),max(abs(q.x),abs(q.y)),sorts[i].x), on=1.-smoothstep(sorts[i].x>.5?.93:.86,1.,far);
      vec2 from=vec2(p.x,(1.-p.y))-does[i].xy; from.y*=ratio; float turn=does[i].z*on, s=sin(turn), k=cos(turn);
      from=vec2(k*from.x+s*from.y,-s*from.x+k*from.y); from.y/=ratio; from+=does[i].xy; p=vec2(from.x,1.-from.y);
      light*=mix(1.,does[i].w,on); warm+=sorts[i].y*on;
    }
    vec4 l=texture2D(map,vec2(clamp(p.x,.001,.999),p.y));
    l.rgb=mix(l.rgb*light,vec3(.98,.72,.36)*(.55+l.rgb),min(.85,warm));
    float a=l.a;
    if(cut>.5) a*=1.-smoothstep(-.006,.004,at.y-(1.-texture2D(edge,vec2(at.x,.5)).r));
    gl_FragColor=vec4(l.rgb*tone*(1.+glow),a);
  }`;

/** The line a pane is cut along, as a strip of heights. */
function edgeOf(points: Layer['under']): T.DataTexture {
  const n = 512, d = new Float32Array(n*4);
  for (let i = 0; i < n; i++) {
    const u = (i+.5)/n, ps = points ?? [[0, 0], [1, 0]], k = Math.max(1, ps.findIndex(([x]) => x >= u)), [x0, y0] = ps[k-1]!, [x1, y1] = ps[k]!;
    d[i*4] = y0+(y1-y0)*Math.min(1, Math.max(0, (u-x0)/Math.max(1e-6, x1-x0)));
  }
  const t = new T.DataTexture(d, n, 1, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t;
}

export function paintedPlace(layers: readonly Layer[], more?: (root: T.Group) => { fit(wide: number): void; animate(time: number): void }) {
  const root = new T.Group(), time = { value: 0 };
  let wide = 0;
  const panes = layers.map((l, i) => {
    const fires = Array.from({ length: MOST_FIRES }, (_, n) => new T.Vector3(...(l.fires?.[n] ?? [0, 0, 0])));
    const parts = Array.from({ length: MOST_STIRS }, (_, n) => { const s = l.stirs?.[n]; return new T.Vector4(...(s === undefined ? [0, 0, 0, 0] as const : [...s.at, ...s.r] as const)); });
    const does = parts.map((_, n) => { const s = l.stirs?.[n]; return new T.Vector4(...(s?.about ?? s?.at ?? [0, 0]), 0, 1); }), sorts = parts.map((_, n) => new T.Vector2(l.stirs?.[n]?.box ? 1 : 0, 0));
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader, fragmentShader,
      uniforms: { map: painted(l.url), edge: { value: edgeOf(l.under) }, cut: { value: l.under ? 1 : 0 }, time, spread: { value: 1 }, tone: { value: new T.Vector3(...(l.tone ?? [1, 1, 1])) }, fires: { value: fires }, ratio: { value: l.high/l.wide }, parts: { value: parts }, does: { value: does }, sorts: { value: sorts } },
    }));
    m.frustumCulled = false; m.renderOrder = l.order ?? i; root.add(m);
    return { l, m, does, sorts };
  });
  const own = more?.(root) ?? null;
  const fit = (a: number): void => {
    for (const { l, m } of panes) {
      const size = Math.max(l.size, (l.fills ?? 0)*a), near = 5-l.z, w = size*near, h = w*l.high/l.wide, spread = Math.max(1, (l.covers ?? 0)*a/size);
      m.scale.set(w*spread, h, 1); m.material.uniforms['spread']!.value = spread;
      m.position.set((l.at[0]-.5)*a*near+(.5-l.on[0])*w, (.5-l.at[1])*near-(.5-l.on[1])*h, l.z);
    }
    own?.fit(a);
    root.updateMatrixWorld(true);
  };
  const look: T.Mesh['onBeforeRender'] = (_r, _s, camera) => {
    if (!(camera instanceof T.PerspectiveCamera) || camera.aspect === wide) return;
    wide = camera.aspect; fit(wide);
  };
  root.traverse((o) => { if (o instanceof T.Mesh) o.onBeforeRender = look; });
  fit(2.56); wide = 2.56;
  const began = new Map<string, { readonly of: object; readonly at: number }>();
  /** How far along something asked of the place is just now, 0 to 1 (../../spot-play.ts). */
  function done(name: string): number {
    const a = asked.get(name);
    if (a === undefined) return 0;
    if ('at' in a) return a.at;
    let b = began.get(name);
    if (b?.of !== a) began.set(name, b = { of: a, at: time.value-Math.max(0, a.since?.() ?? 0)/1000 });
    return a.from+(a.to-a.from)*(time.value === 0 ? 1 : Math.min(1, Math.max(0, (time.value-b.at)/a.seconds)));
  }
  function stirs(): void {
    for (const { l, does, sorts } of panes) l.stirs?.forEach((s, n) => {
      const [from, to] = s.part ?? [0, 1], t = Math.min(1, Math.max(0, (done(s.move)-from)/(to-from))), whole = t*t*(3-2*t);
      does[n]!.z = (s.sways === undefined || t <= 0 || t >= 1 ? 0 : s.sways*Math.sin(t*19)*(1-t)**1.4)+(s.turns ?? 0)*whole;
      does[n]!.w = 1+((s.light ?? 1)-1)*whole; sorts[n]!.y = (s.lit ?? 0)*Math.min(1, t*3);
    });
  }
  /** Where on the stage the trick has it done, as shares, or null where it names nobody. */
  const where = (name: string): readonly [number, number] | null => ((w) => (w === undefined ? null : [w.x, w.y] as const))(asked.get(name)?.where);
  return {
    root, done, where,
    animate(now: number): void { time.value = now; stirs(); own?.animate(now); },
  };
}

/**
 * A piece of the ground, sharp and in front: a part of its picture. `of`: between which of its shares across it is mirrored
 * over and over, however far it is asked to go; a picture that is laid once has its own two edges.
 */
export function stone(url: string, order: number, of: readonly [from: number, to: number] = [0, 1]) {
  const u = { map: painted(url), across: { value: new T.Vector2(0, 1) }, down: { value: new T.Vector2(0, 1) }, of: { value: new T.Vector2(...of) }, block: { value: 0 } };
  const m = new T.Mesh(new T.PlaneGeometry(1, 1).translate(.5, -.5, 0), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u, vertexShader,
    fragmentShader: `uniform sampler2D map; uniform vec2 across, down, of; uniform float block; varying vec2 st;
      void main(){
        float w=of.y-of.x, x=of.x+w-abs(w-mod(mix(across.x,across.y,st.x)-of.x,2.*w));
        vec4 l=texture2D(map,vec2(clamp(x,.0008,.9992),1.-mix(down.x,down.y,1.-st.y)));
        // A block that is sawn out of the ground is darker towards its sides and at its foot.
        float side=min(st.x,1.-st.x); l.rgb*=mix(1.,mix(.42,1.,smoothstep(0.,.05,side))*mix(.6,1.,smoothstep(0.,.45,st.y)),block);
        gl_FragColor=l; }`,
  }));
  m.frustumCulled = false; m.renderOrder = order;
  return {
    m,
    /** Lays its upper left corner at a point of the stage, `wide` by `high` in heights of it, showing its picture from one share across to another, and from one share down. */
    lay(a: number, x: number, y: number, wide: number, high: number, from = 0, to = 1, top = 0, foot = 1): void {
      const near = 5-m.position.z;
      m.position.x = (x-.5*a)*near; m.position.y = (.5-y)*near; m.scale.set(wide*near, high*near, 1); u.across.value.set(from, to); u.down.value.set(top, foot);
    },
    /** It is a block of the ground that somebody stands on. */
    block(): void { u.block.value = 1; },
  };
}

/** One grain over everything there is, people and place alike, as a print has it, and its corners a little darker. It stands with what is before everybody (the stage's shots). */
export function grain(): T.Mesh {
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    // What lies under it is made lighter or darker by it, and no greyer.
    blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 st;
      float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      void main(){
        vec2 q=floor(gl_FragCoord.xy/1.5); float n=(hash(q)+hash(q+19.7)+hash(floor(gl_FragCoord.xy/3.)+7.3))/3.-.5;
        vec2 d=(st-.5)*vec2(1.,.8); float dusk=1.-.2*smoothstep(.2,.7,dot(d,d)*1.9);
        gl_FragColor=vec4(vec3(clamp(.5+n*.055,0.,1.)*dusk),1.);
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 900;
  return m;
}

/** Sand on its way down, grain by grain, as wide as it falls: a pane one by one, its head and its foot soft. */
export function grains(clock: T.IUniform<number>): T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time: clock }, vertexShader,
    fragmentShader: `uniform float time; varying vec2 st;
      float hash(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      float soft(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y); }
      void main(){
        // It leaves the lip as a tongue and has spread by the time it is down.
        float down=1.-st.y, half_=mix(.16,.42,sqrt(down)), x=(st.x-.5-.12*st.y*st.y)/half_, far=down*down*.9+down*1.1;
        float n=soft(vec2(st.x*46.,far*30.-time*24.))*.6+soft(vec2(st.x*90.+9.,far*64.-time*50.))*.4, thick=soft(vec2(st.x*9.+3.,far*3.4-time*3.1));
        float body=1.-smoothstep(.5,1.,abs(x)+.3*(soft(vec2(st.x*30.,far*8.-time*7.))-.5));
        float a=body*smoothstep(.1+.34*down,.62,n+.36*thick)*smoothstep(0.,.05,st.y)*smoothstep(1.,.97,st.y);
        vec3 c=mix(vec3(.45,.35,.22),vec3(.86,.73,.5),n)*mix(1.06,.7,smoothstep(-.4,1.,x));
        gl_FragColor=vec4(c,a*.92);
      }`,
  }));
  m.frustumCulled = false;
  return m;
}
