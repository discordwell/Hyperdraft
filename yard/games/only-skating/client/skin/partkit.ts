import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { finish, paint, rgb, soot, weather } from './materials.ts';
import { P } from './palette.ts';

export type At = readonly [number, number, number];

/**
 * A board part's picture: the thing itself, used and mended, in the paint of the stage's figures and props
 * (materials.ts `paint`): cold light on its front, the war's rose along its back edge, the smoke lit blue behind it as it
 * is behind her in a fight. It is drawn a hand's width across where a part is offered and the size of a fingernail in the
 * run bar, so each has an outline of its own and one colour of its own on it, and nothing small matters. What each is
 * made of is a row of partshots.ts.
 */
export type PartShot = {
  /** Where the lens stands: degrees round, degrees up; and the picture's tilt. */
  readonly from?: readonly [number, number];
  readonly lean?: number;
  /** How much of the round it fills. */
  readonly fill?: number;
  /** Seen straight from the front through a window so wide and so high about its middle, with nothing fitted: a length of something that goes on past both ends. */
  readonly frame?: readonly [number, number];
  /** The light that edges it from behind, where it is not the war's rose: a thing that stands by a lamp has the lamp's. */
  readonly edge?: At;
  readonly build: (k: Kit) => void;
};

export type Paint = number | T.Material;
type Look = { readonly at?: At; readonly turn?: At; readonly size?: number | At };
const deg = Math.PI/180;

/** The metals and paints a part is made of. */
export const C = {
  steel: 0xb9c7d6, dark: 0x3a4250, black: 0x16181f, brass: 0xf0b93a, gold: 0xffcf3d, wood: 0xd9a25f, ply: 0xf1d6a0, grip: 0x2b2e38,
  red: 0xe2392f, orange: 0xf57c1f, yellow: 0xffd23c, green: 0x3fae5a, mint: 0x8fe0b5, blue: 0x2f7fe0, sky: 0x86cdf5, violet: 0x8a4fe0, pink: 0xff6fa8,
  cream: 0xfff4dc, white: 0xffffff, stone: 0xb6b2a6, slate: 0x5b6679, mud: 0x7a5b3c, skin: 0xe6a585, cloth: 0x5a6fb0,
  /** Steel ground bright, and the edge it is ground to. */
  bright: 0xe3ecf5, honed: 0xf6fbff,
} as const;

/** The same colours as the war left them: what a part is painted with on the stage. Metals are the stage's own, which take its light. */
const WORN = new Map<number, number>([
  [C.steel, P.steel], [C.dark, P.iron], [C.black, P.deep], [C.brass, P.brass], [C.gold, P.brass], [C.wood, P.wood], [C.ply, P.maple], [C.grip, P.tyre],
  [C.red, 0xb03a2c], [C.orange, 0xc06a26], [C.yellow, 0xd0a638], [C.green, 0x4c7a4a], [C.mint, 0x86b096], [C.blue, 0x3a62a0], [C.sky, 0x6f9fbc], [C.violet, 0x7d55c4], [C.pink, 0xb95f80],
  [C.cream, P.wax], [C.white, P.alabaster], [C.stone, 0x8c8a86], [C.slate, P.slate], [C.mud, P.hide], [C.skin, P.skin], [C.cloth, P.blue], [C.bright, P.silver], [C.honed, P.edge],
]);
/** The stage's paint. What gives its own light is taken over in the stage's own numbers, which the film shows as they are. */
const worn = (c: Paint): T.Material => {
  if (typeof c === 'number') return paint(WORN.get(c) ?? c);
  if (c instanceof T.MeshBasicMaterial && c.map === null) { const m = c.clone(); m.color = rgb(c.color.getHex()); return m; }
  return c;
};

/** A paint that gives its own light. */
export const glow = (c: number): T.Material => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });

/** What a part is put together with, in units of about its own half width; y is up and z comes at you. */
export class Kit {
  readonly root: T.Object3D;
  constructor(root: T.Object3D = new T.Group()) { this.root = root; }
  put(geo: T.BufferGeometry, c: Paint, o: Look = {}): T.Mesh {
    const m = new T.Mesh(geo, worn(c)); this.place(m, o); this.root.add(m); return m;
  }
  private place(m: T.Object3D, o: Look): void {
    if (o.at) m.position.set(...(o.at as [number, number, number]));
    if (o.turn) m.rotation.set(o.turn[0]*deg, o.turn[1]*deg, o.turn[2]*deg);
    if (typeof o.size === 'number') m.scale.setScalar(o.size); else if (o.size) m.scale.set(...(o.size as [number, number, number]));
  }
  /** A place of its own to build at. */
  sub(o: Look = {}): Kit { const g = new T.Group(); this.place(g, o); this.root.add(g); return new Kit(g); }
  /** A block, its edges a little broken so that they take the light. */
  box(c: Paint, w: number, h: number, d: number, o: Look = {}): T.Mesh { return this.put(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d)*.12), c, o); }
  /** A round bar from a to b. */
  rod(c: Paint, a: At, b: At, r: number, r2 = r, sides = 28): T.Mesh {
    const p = new T.Vector3(...a), q = new T.Vector3(...b), m = this.put(new T.CylinderGeometry(r2, r, p.distanceTo(q), sides), c);
    m.position.copy(p).lerp(q, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.sub(p).normalize()); return m;
  }
  ball(c: Paint, r: number, o: Look = {}): T.Mesh { return this.put(new T.SphereGeometry(r, 32, 22), c, o); }
  ring(c: Paint, r: number, thick: number, o: Look = {}, arc = 360): T.Mesh { return this.put(new T.TorusGeometry(r, thick, 18, 56, arc*deg), c, o); }
  /** A line of wire through points. */
  wire(c: Paint, pts: readonly At[], r: number, closed = false): T.Mesh { return this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed, 'catmullrom', .5), pts.length*14, r, 12, closed), c); }
  /** A flat shape cut out of a sheet, with what is cut out of it. */
  cut(c: Paint, pts: readonly (readonly [number, number])[], thick: number, o: Look = {}, holes: readonly (readonly (readonly [number, number])[])[] = [], bevel = .02): T.Mesh {
    const line = (at: readonly (readonly [number, number])[]) => at.map(([x, y]) => new T.Vector2(x, y)), shape = new T.Shape(line(pts));
    for (const h of holes) shape.holes.push(new T.Path(line(h)));
    const geo = new T.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 });
    geo.translate(0, 0, -thick/2); return this.put(geo, c, o);
  }
  /** Words on a flat label. */
  words(text: string, ink: number, w: number, h: number, o: Look = {}, ground?: number): T.Mesh {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512*h/w);
    const g = cv.getContext('2d')!; if (ground !== undefined) { g.fillStyle = hex(ground); g.fillRect(0, 0, cv.width, cv.height); }
    g.fillStyle = hex(ink); g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = cv.height*.95; do { g.font = `900 ${size}px "Arial Black", Impact, "DejaVu Sans", sans-serif`; size *= .94; } while (g.measureText(text).width > cv.width*.92);
    g.fillText(text, cv.width/2, cv.height*.54);
    return this.put(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, side: T.DoubleSide }), o);
  }

  // ---- what many parts are made of ----------------------------------------------------------------------------------------
  /** A skateboard wheel lying on its axle, which points at you. */
  wheel(c: Paint, r = .5, o: Look = {}, core: Paint = C.steel): Kit {
    const k = this.sub(o), w = r*.92;
    k.put(new T.LatheGeometry([[0, -w/2], [r*.86, -w/2], [r, -w*.3], [r, w*.3], [r*.86, w/2], [0, w/2]].map(([x, y]) => new T.Vector2(x, y)), 48), c, { turn: [90, 0, 0] });
    k.rod(core, [0, 0, w*.4], [0, 0, w*.54], r*.46); k.rod(C.black, [0, 0, w*.5], [0, 0, w*.56], r*.2); return k;
  }
  /** A deck seen on its face, `long` by `wide`, nose and tail kicked up; its front is towards you. */
  deck(c: Paint, long = 2.6, wide = .74, o: Look = {}, back: Paint = C.ply, part: readonly [number, number] = [-1, 1]): Kit {
    const k = this.sub(o);
    const sheet = (thick: number, z: number, m: Paint, grow = 0) => {
      const n = 60, across = 14, pos: number[] = [], idx: number[] = [];
      for (const s of [1, -1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= across; j++) {
        const u = part[0]+(part[1]-part[0])*i/n, x = u*long/2, r = wide/2, end = Math.max(0, Math.abs(x)-(long/2-r)), half = Math.sqrt(Math.max(0, r*r-end*end))+grow;
        const y = (j/across*2-1)*half, kick = Math.max(0, Math.abs(u)-.62)/.38;
        pos.push(x, y, z+kick*kick*.34*long/2.6+s*thick/2+.05*(y/r)**2);
      }
      const row = across+1, side = (n+1)*row;
      for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) for (let j = 0; j < across; j++) { const a = s*side+i*row+j; idx.push(a, a+row, a+1, a+1, a+row, a+row+1); }
      for (let i = 0; i < n; i++) for (const j of [0, across]) { const a = i*row+j, b = side+a; idx.push(a, a+row, b, b, a+row, b+row); }
      for (const i of [0, n]) for (let j = 0; j < across; j++) { const a = i*row+j, b = side+a; idx.push(a, a+1, b, b, a+1, b+1); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); k.put(geo, m);
    };
    sheet(.09, -.05, back); sheet(.03, .02, c, -.012); return k;
  }
  /** A whole board from underneath, lying `long` along x: its paint, its two trucks and four wheels. */
  under(c: Paint, o: Look = {}, long = 3, wide = .92, wheels: Paint = C.cream, back: Paint = C.wood): Kit {
    const k = this.sub(o), far = long*.293, out = wide*.54, s = wide/.92; k.deck(c, long, wide, {}, back);
    for (const u of [-far, far]) {
      k.box(C.dark, .4*s, .46*s, .14, { at: [u, 0, .14] }); k.rod(C.steel, [u, -out-.12, .38], [u, out+.12, .38], .06*s); k.box(C.steel, .2*s, .5*s, .2, { at: [u, 0, .32] });
      for (const y of [-out, out]) { k.rod(wheels, [u, y-.13*s, .38], [u, y+.13*s, .38], .24*s); k.rod(C.dark, [u, y-.15*s, .38], [u, y+.15*s, .38], .09*s); }
    }
    return k;
  }
  /** A pair of trucks' axle with its hanger, wheels where asked, across the picture. */
  truck(c: Paint = C.steel, o: Look = {}, wheels: Paint | null = C.cream): Kit {
    const k = this.sub(o); k.box(c, .62, .12, .5, { at: [0, .42, 0] });
    k.cut(c, [[-.62, -.1], [-.5, .1], [-.16, .34], [.16, .34], [.5, .1], [.62, -.1]], .26); k.rod(C.steel, [-1.05, 0, 0], [1.05, 0, 0], .055);
    if (wheels !== null) for (const s of [-1, 1]) k.wheel(wheels, .34, { at: [s*.84, 0, 0], turn: [0, s*90, 0] });
    return k;
  }
  /** A coin, its face to you. */
  coin(r = .3, o: Look = {}): Kit { const k = this.sub(o); k.rod(C.gold, [0, 0, -.05], [0, 0, .05], r); k.ring(C.brass, r*.78, r*.07, { at: [0, 0, .05] }); return k; }
  /** A star's points, for what bursts. */
  star(c: Paint, r: number, n = 5, o: Look = {}, inner = .45): T.Mesh { return this.cut(c, Array.from({ length: n*2 }, (_, i) => { const a = (90+i*180/n)*deg, q = i%2 === 0 ? r : r*inner; return [Math.cos(a)*q, Math.sin(a)*q] as const; }), .1, o); }
}
const hex = (n: number): string => '#'+n.toString(16).padStart(6, '0');

const flat = 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** The dark a thing is shown in: smoke lit from behind it, brightest where the thing stands before it, a second light low at the far side. */
const SMOKE = `
  varying vec2 p; uniform sampler2D front; uniform sampler2D grit; uniform vec3 haze; uniform vec3 far;
  void main(){
    vec2 q=p-vec2(.5,.53);
    vec3 g=texture2D(grit,p*vec2(.31,.43)).rgb-.5;
    // How much of the thing stands round this point: the smoke behind it glows along its outline, and the picture's corners stay dark.
    float round=0.; vec3 glow=vec3(0.); vec2 w=vec2(.61,.79);
    for(int i=0;i<48;i++){ float t=(float(i)+.5)/48.; w=mat2(-.737,-.676,.676,-.737)*w; vec4 f=texture2D(front,p+.15*sqrt(t)*w); round+=f.a*(1.-.6*t); glow+=max(texture2D(front,p+(.002+.05*t*t)*w).rgb-.66,0.)*(1.-.64*t); }
    round/=33.6;
    float smoke=1.-smoothstep(.02,.56,length(q*vec2(1.,1.08))+g.r*.16);
    vec3 c=mix(vec3(.05,.06,.088),haze,min(1.,smoke*.72+round*.62*(1.+g.g*.8)));
    float side=1.-smoothstep(.0,.52,length((p-vec2(.93,.2))*vec2(1.,1.35))+g.b*.14);
    c+=far*side*.62;
    float line=texture2D(front,p).a; for(int i=0;i<12;i++){ float t=float(i)*.5236; line=max(line,texture2D(front,p+vec2(cos(t),sin(t))*.0036).a); }
    c*=1.-.6*line;
    vec4 f=texture2D(front,p); vec3 thing=f.rgb/max(f.a,.001); thing=pow(max(thing,0.),vec3(.84))*1.12; c=c*(1.-f.a)+thing*f.a+glow*.023;
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    c=c*(1.-.5*dot(p-.5,p-.5))+.02*(noise-.5);
    gl_FragColor=vec4(c,1.);
  }`;
/** The light behind a thing, and the one low at the far side. */
export type Lights = { readonly haze: At; readonly far: At };
/** The war's: cold behind, its rose at the side. */
const WAR: Lights = { haze: [.27, .46, .70], far: [.42, .08, .27] };

/** Prints what the lens sees over the whole of the renderer's canvas, `size` across, on the smoke. */
export function print(renderer: T.WebGLRenderer, scene: T.Scene, lens: T.Camera, size: number, lights: Lights = WAR): void {
  renderer.setSize(size, size, false); renderer.setClearColor(0, 0);
  const front = new T.WebGLRenderTarget(size, size, { samples: 4 }); renderer.setRenderTarget(front); renderer.clear(); renderer.render(scene, lens);
  const film = new T.ShaderMaterial({ vertexShader: flat, fragmentShader: SMOKE, uniforms: { front: { value: front.texture }, grit: { value: soot() }, haze: { value: new T.Vector3(...lights.haze) }, far: { value: new T.Vector3(...lights.far) } } });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), film); renderer.setRenderTarget(null); renderer.clear(); renderer.render(plane, lens);
  for (const o of [plane.geometry, film, front]) o.dispose();
  scene.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); });
}
/** Lays the war's dirt on a thing as on a figure of the stage, a hundred high; its mud stops short of the foot. */
export function dirty(root: T.Object3D, edge?: At): void { weather(root, new T.Box3().setFromObject(root).getSize(new T.Vector3()).length()*.72, -84); finish(root, 0, 'asked', false, { light: 1.14, ...(edge === undefined ? {} : { rim: edge }) }); }

/** A thing built, lit and looked at, and every point of it as the lens sees it. */
function stand(shot: PartShot): { readonly scene: T.Scene; readonly lens: T.PerspectiveCamera; readonly pts: readonly T.Vector2[] } {
  const scene = new T.Scene(), k = new Kit(); scene.add(k.root);
  shot.build(k);
  dirty(k.root, shot.edge);
  const [round, up] = shot.from ?? [0, 0], a = round*deg, b = up*deg, lens = new T.PerspectiveCamera(24, 1, .1, 60);
  k.root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(k.root), mid = box.getCenter(new T.Vector3());
  lens.position.set(mid.x+9*Math.sin(a)*Math.cos(b), mid.y+9*Math.sin(b), mid.z+9*Math.cos(a)*Math.cos(b));
  lens.lookAt(mid); lens.rotateZ((shot.lean ?? 0)*deg); lens.updateMatrixWorld(true); lens.updateProjectionMatrix();
  const pts: T.Vector2[] = [];
  k.root.traverse(o => { if (o instanceof T.Mesh) { const at = o.geometry.getAttribute('position'), v = new T.Vector3(); for (let i = 0; i < at.count; i++) { v.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld).project(lens); pts.push(new T.Vector2(v.x, v.y)); } } });
  return { scene, lens, pts };
}
const drop = (scene: T.Scene): void => scene.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); });

/** Draws a part over the whole of the renderer's canvas, `size` across. */
export function drawPart(renderer: T.WebGLRenderer, shot: PartShot, size: number): void {
  const { scene, lens, pts } = stand(shot);
  // The smallest round that holds all of it, set in the middle of the picture: the run bar cuts it out as a round.
  const c = new T.Vector2(); let r = 0;
  for (let i = 0, step = .5; i < 400; i++, step *= .985) { let far = pts[0]!, d = -1; for (const p of pts) { const q = p.distanceTo(c); if (q > d) { d = q; far = p; } } r = d; c.lerp(far, step*.2); }
  const s = (shot.fill ?? .9)/r, e = lens.projectionMatrix;
  e.premultiply(new T.Matrix4().makeScale(s, s, 1)); e.elements[8] = e.elements[8]!+s*c.x; e.elements[9] = e.elements[9]!+s*c.y; lens.projectionMatrixInverse.copy(e).invert();

  print(renderer, scene, lens, size);
}

/**
 * Draws a thing cut out, to stand on the stage: over the whole of a clear canvas `wide` across and as high as it is, the
 * thing's own edges on the canvas's. What stands in more ways than one is framed by the first (`by`) each time, so that
 * its pictures lie over each other.
 */
export function drawCutout(renderer: T.WebGLRenderer, shot: PartShot, wide: number, by: PartShot = shot): void {
  if (shot.frame !== undefined) return drawLength(renderer, shot, shot.frame, wide);
  const frame = stand(by), box = new T.Box2().setFromPoints([...frame.pts]), size = box.getSize(new T.Vector2()), mid = box.getCenter(new T.Vector2());
  const { scene } = shot === by ? frame : stand(shot), { lens } = frame, e = lens.projectionMatrix;
  e.premultiply(new T.Matrix4().makeScale(1.96/size.x, 1.96/size.y, 1)); e.elements[8] = e.elements[8]!+1.96/size.x*mid.x; e.elements[9] = e.elements[9]!+1.96/size.y*mid.y; lens.projectionMatrixInverse.copy(e).invert();
  // What gives its own light is painted in the film's own numbers (`glow`), so nothing is to turn them over again on the way out.
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.setSize(wide, Math.round(wide*size.y/size.x), false); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, lens);
  drop(scene);
}
/** A length of something, its window's edges on the canvas's (`PartShot.frame`). */
function drawLength(renderer: T.WebGLRenderer, shot: PartShot, [w, h]: readonly [number, number], wide: number): void {
  const { scene } = stand(shot), lens = new T.OrthographicCamera(-w/2, w/2, h/2, -h/2, .1, 60); lens.position.set(0, 0, 9);
  renderer.outputColorSpace = T.LinearSRGBColorSpace;
  renderer.setSize(wide, Math.round(wide*h/w), false); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, lens);
  drop(scene);
}
