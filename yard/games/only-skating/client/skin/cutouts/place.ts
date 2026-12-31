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
  /** How wide the picture is on the stage, in heights of the stage; or how much of the stage's width it has to cover at the least. */
  readonly size: number; readonly covers?: number;
  /** Where in it something burns, in shares, and how large, in shares of its width: the light there is not still. */
  readonly fires?: readonly (readonly [x: number, y: number, r: number])[];
  /** Only what of it lies over this line is seen, or under it: a painting that is two panes. Points in shares, from left to right. */
  readonly under?: readonly (readonly [number, number])[];
  readonly tone?: readonly [number, number, number];
  readonly order?: number;
};

const vertexShader = 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const MOST_FIRES = 6;
const fragmentShader = `
  uniform sampler2D map, edge; uniform float time, cut; uniform vec3 tone; uniform vec3 fires[${MOST_FIRES}]; uniform float ratio;
  varying vec2 st;
  float flick(float n){ return .5+.28*sin(time*11.+n*7.)+.16*sin(time*23.7+n*3.)+.12*sin(time*5.3+n*11.); }
  void main(){
    vec2 p=st; float glow=0.;
    for(int i=0;i<${MOST_FIRES};i++){
      vec3 f=fires[i]; if(f.z<=0.) continue;
      vec2 d=(vec2(st.x,1.-st.y)-f.xy)*vec2(1.,ratio)/f.z; float near=exp(-dot(d,d)*1.6), hot=near*smoothstep(1.2,.2,d.y+.2);
      // A flame's tongues waver, and what stands round it is now lighter and now darker.
      p.x+=hot*f.z*.10*sin(time*9.+st.y*160./(f.z*24.+1.)+float(i))*max(0.,-d.y+.4);
      glow+=exp(-dot(d,d)*.35)*(flick(float(i))-.5)*.34;
    }
    vec4 l=texture2D(map,p);
    float a=l.a;
    if(cut>.5) a*=smoothstep(-.0022,.0022,st.y-(1.-texture2D(edge,vec2(st.x,.5)).r)<0. ? .0022 : -.0022);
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
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader, fragmentShader,
      uniforms: { map: painted(l.url), edge: { value: edgeOf(l.under) }, cut: { value: l.under ? 1 : 0 }, time, tone: { value: new T.Vector3(...(l.tone ?? [1, 1, 1])) }, fires: { value: fires }, ratio: { value: l.high/l.wide } },
    }));
    m.frustumCulled = false; m.renderOrder = l.order ?? i; root.add(m);
    return { l, m };
  });
  const own = more?.(root) ?? null;
  const fit = (a: number): void => {
    for (const { l, m } of panes) {
      const near = 5-l.z, w = Math.max(l.size, (l.covers ?? 0)*a)*near, h = w*l.high/l.wide;
      m.scale.set(w, h, 1);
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
  return {
    root,
    /** How far along something asked of the place is just now, 0 to 1 (../../spot-play.ts). */
    done(name: string): number {
      const a = asked.get(name);
      if (a === undefined) return 0;
      if ('at' in a) return a.at;
      let b = began.get(name);
      if (b?.of !== a) began.set(name, b = { of: a, at: time.value-Math.max(0, a.since?.() ?? 0)/1000 });
      return a.from+(a.to-a.from)*(time.value === 0 ? 1 : Math.min(1, Math.max(0, (time.value-b.at)/a.seconds)));
    },
    animate(now: number): void { time.value = now; own?.animate(now); },
  };
}

/** A piece of the ground, sharp and in front: its picture once, or mirrored over and over as far as it is asked to go (`fit` in pictures' widths). `laid`: from which of its shares across it begins. */
export function stone(url: string, order: number) {
  const u = { map: painted(url), across: { value: new T.Vector2(0, 1) } };
  const m = new T.Mesh(new T.PlaneGeometry(1, 1).translate(.5, -.5, 0), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: u, vertexShader,
    fragmentShader: 'uniform sampler2D map; uniform vec2 across; varying vec2 st; void main(){ float x=mix(across.x,across.y,st.x); x=1.-abs(1.-mod(x,2.)); gl_FragColor=texture2D(map,vec2(clamp(x,.0008,.9992),st.y)); }',
  }));
  m.frustumCulled = false; m.renderOrder = order;
  return {
    m,
    /** Lays its upper left corner at a point of the stage, `wide` by `high` in heights of it, showing its picture from one share across to another. */
    lay(a: number, x: number, y: number, wide: number, high: number, from = 0, to = 1): void {
      const near = 5-m.position.z;
      m.position.x = (x-.5*a)*near; m.position.y = (.5-y)*near; m.scale.set(wide*near, high*near, 1); u.across.value.set(from, to);
    },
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
        vec2 d=(st-.5)*vec2(1.,.8); float dusk=1.-.34*smoothstep(.16,.62,dot(d,d)*1.9);
        gl_FragColor=vec4(vec3(clamp(.5+n*.075,0.,1.)*dusk),1.);
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 900;
  return m;
}
