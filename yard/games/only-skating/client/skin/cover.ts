import * as T from 'three';
import { BACKS, paper, type Back } from './backs.ts';
import { bendLeg, reach } from './blocking.ts';
import type { Cast } from './cast.ts';
import { group, rgb, soot, type Pt } from './materials.ts';
import { cornerOf } from '../../../../packages/shell/src/cinema/figure/read.ts';
import { blend } from './poses.ts';
import { ink } from './things.ts';
import { trickFor } from './plays.ts';
import { cornersAt, sitter, type Sitter } from './sitter.ts';
import { inTheLight } from './studio-light.ts';
import { TALL, stanceOf, type Stance, type Trick } from './tricks.ts';

/**
 * A card's picture: Scuff doing that trick, shot as a skate magazine shoots its cover. She holds the card's own move
 * (`plays.ts`, what the stage plays when the card is played) at one instant, a wide lens stands close and low, and a
 * place stands behind her in one colour of light. The colour is the kind's, so a hand tells spins from grinds at a glance;
 * the place, the instant and the lens change from card to card (`covers.ts`).
 */
export type Cover = {
  /** What stands behind her (`backs.ts`), and where: moved right and up by so much, so many times its size, mirrored where that is under 0. */
  readonly back: Back;
  readonly look?: readonly [number, number, number];
  /** Where the lens stands about her: degrees round (0 sees her chest, 90 her board's nose), degrees up, and how far, in her heights: under 1 is a wide lens in her face. */
  readonly from: readonly [number, number, number];
  /** How much of the picture's height she takes, and where her middle is, from the picture's own middle (-1 to 1 each way). */
  readonly fill?: number;
  readonly put?: readonly [number, number];
  /** The picture's tilt, in degrees. */
  readonly lean?: number;
  /** The place behind keeps its feet on the ground however the picture is tilted. */
  readonly level?: true;
  /** The moment of the trick, 0 to 1 of the whole of it, and what the picture does otherwise than the card's own move. */
  readonly at?: number;
  readonly trick?: Partial<Trick>;
  readonly pose?: (s: Loose) => void;
  readonly light?: LightName;
  /** The sun or the flare behind it all: where, and how big, in the picture's half heights; of no size, it is only the brightest part of the sky. */
  readonly sun?: readonly [number, number, number];
  /** What else is in the picture. What it returns is framed with her. */
  readonly with?: (set: Scenery) => readonly T.Object3D[] | void;
  /** She is not in it (`gone`), or she is and the frame is on the things alone (`aside`). */
  readonly she?: 'gone' | 'aside';
};
type Loose = { -readonly [K in keyof Stance]: Stance[K] };

/** A light: what its shadows, its middle and its fire are, and the edge it cuts round her. */
type Light = { readonly dark: number; readonly mid: number; readonly hot: number; readonly rim: number };
export const LIGHTS = {
  // The war's rose, for a card of no kind.
  rose: { dark: 0x1d1230, mid: 0xb93a74, hot: 0xffdbe6, rim: 0xff3088 },
  // Spin: a low gold sun.
  gold: { dark: 0x34203a, mid: 0xd08a2e, hot: 0xfff0b8, rim: 0xffc247 },
  // Grind: a furnace night, lit by its own sparks.
  ember: { dark: 0x120d14, mid: 0x7e2513, hot: 0xffa55c, rim: 0xff6a24 },
  // Flip: cold noon.
  blue: { dark: 0x0d1c3c, mid: 0x3a83c9, hot: 0xe6f6ff, rim: 0x8fd4ff },
  // Hands: a sick green sky.
  green: { dark: 0x0d2620, mid: 0x6d9a45, hot: 0xf4f8c0, rim: 0xc9ff6a },
  // The gods'.
  violet: { dark: 0x0f0a1c, mid: 0x5a3396, hot: 0xe6ccff, rim: 0xb476ff },
} satisfies Record<string, Light>;
export type LightName = keyof typeof LIGHTS;

/** What a picture's own things are built with: all in the rig's units (she stands 94 high, her place the origin, x the way she rides). */
export type Scenery = {
  readonly all: T.Group;
  /** The same place, for what is printed in the light's two inks with the city: the ground, a wall. */
  readonly back: T.Group;
  readonly her: T.Group;
  /** A place that goes with a part of her: `board`, `crown`, `fist1` (the front hand), `fist-1`, `shoe1`, `shoe-1`. */
  readonly on: (part: string) => T.Group;
  /** Where a place on a part of her is; her front hand (1) or her back one (-1) put somewhere; a foot put somewhere, its knee bent that way. All as she stands, before she is turned or tipped. */
  readonly at: (part: string, on: Pt) => Pt;
  readonly hand: (side: 1 | -1, to: Pt, elbow?: Pt) => void;
  readonly foot: (side: 1 | -1, to: Pt, knee: Pt) => void;
  readonly stance: Stance;
  readonly trick: Trick;
  readonly light: Light;
  /** Takes the board from under her: the picture has it elsewhere. */
  readonly drop: () => void;
  /** Another figure of the cast, `tall` high, its feet at a place, turned so many degrees. */
  readonly cast: (key: string, x: number, y: number, z: number, tall: number, turn?: number, move?: Parameters<Cast['pose']>[0]) => T.Group;
  /** A second Scuff, as sharp as the first, in a stance of her own; her feet at a place. */
  readonly twin: (at: number, shift?: Pt, pose?: (s: Loose) => void) => T.Group;
  /** Scuff in one flat ink at another moment of the trick, so far from where she is: an echo. */
  readonly again: (at: number, ink: number, opacity: number, shift?: Pt, pose?: (s: Loose) => void) => T.Group;
};

let scuff: Sitter | null = null;
/** Her coat and her bag swing by the way she came: so much of the trick before the moment of the picture, s, in so many steps. */
const CAME = .3, STEPS = 12;
const deg = Math.PI/180;

/** Every so many vertices of a figure, where they stand; a joint of one whose body is seen in place of it has that body's there, and what the picture hung on it. */
function points(of: readonly T.Object3D[]): T.Vector3[] {
  const out: T.Vector3[] = [];
  for (const root of of) {
    root.updateWorldMatrix(true, true);
    out.push(...cornersAt(root) ?? []);
    root.traverseVisible(o => {
      if (!(o instanceof T.Mesh)) return;
      const at = (o.geometry as T.BufferGeometry).getAttribute('position'), step = Math.max(1, Math.floor(at.count/220));
      for (let i = 0; i < at.count; i += step) out.push(cornerOf(o, i, new T.Vector3()));
    });
  }
  return out;
}

/** Stands the lens and crops the film to what it is of; answers with the box of that, in the world. */
function aim(camera: T.PerspectiveCamera, seen: readonly T.Object3D[], c: Cover): T.Box3 {
  const all = points(seen), box = new T.Box3().setFromPoints(all), mid = box.getCenter(new T.Vector3());
  const [round, up, far] = c.from, a = round*deg, b = up*deg;
  camera.position.set(mid.x+far*Math.sin(a)*Math.cos(b), mid.y+far*Math.sin(b), mid.z+far*Math.cos(a)*Math.cos(b));
  camera.lookAt(mid); camera.rotateZ((c.lean ?? 0)*deg);
  camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const p of all) {
    p.project(camera);
    if (p.z > 1 || p.z < -1) continue;
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  const k = Math.min(2*(c.fill ?? .96)/(y1-y0), 2.1/(x1-x0)), [px, py] = c.put ?? [0, 0];
  camera.projectionMatrix.premultiply(new T.Matrix4().makeScale(k, k, 1));
  // The shift is of the finished picture, so it goes by each point's depth.
  const e = camera.projectionMatrix.elements;
  e[8] = e[8]!-(px-k*(x0+x1)/2); e[9] = e[9]!-(py-k*(y0+y1)/2);
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  return box;
}

const flat = 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** The print: the place in two inks and its sun, soft as a wide lens leaves it, and her in front of it, sharp, with the light round her. */
const PRINT = `
  varying vec2 p;
  uniform sampler2D back,front,grit;
  uniform vec2 res;
  uniform vec3 dark,mid,hot,sun;
  uniform float seed;
  vec3 inks(float l){ l=clamp(l,0.,1.); return l<.5?mix(dark,mid,l*2.):mix(mid,hot,l*2.-1.); }
  void main(){
    float wide=res.x/res.y;
    vec2 at=(p*2.-1.)*vec2(wide,1.), v=at-sun.xy;
    float d=length(v), turn=atan(v.y,v.x);
    // Smoke, drawn out sideways, and the shafts the light throws through it.
    float smoke=texture2D(grit,at*vec2(.05,.13)+seed,5.).r*.75+texture2D(grit,at*vec2(.13,.27)+seed*1.7,3.).g*.25-.5;
    float shaft=texture2D(grit,vec2(turn*.12+seed,.37)).b+texture2D(grit,vec2(turn*.31+seed,.61)).r-1.;
    float l=.36+.62*exp(-1.15*max(0.,d-sun.z))-.12*at.y+smoke*1.3+shaft*.34*smoothstep(sun.z*.8,sun.z+.5,d)*exp(-.5*d);
    vec3 c=inks(l);
    if(sun.z>0.) c=mix(c,mix(hot,vec3(1.),.5),1.-smoothstep(sun.z-.012,sun.z+.012,d));
    vec4 far=vec4(0.); vec3 lit=vec3(0.); float round=0.;
    vec2 q=vec2(.61,.79);
    for(int i=0;i<32;i++){
      float r=sqrt((float(i)+.5)/32.);
      q=mat2(-.737,-.676,.676,-.737)*q;
      vec2 to=normalize(q)*vec2(1./wide,1.)*r;
      far+=texture2D(back,p+to*.0045);
      vec4 f=texture2D(front,p+to*.045);
      round+=smoothstep(.5,1.,f.a)*(1.-r*.6);
      lit+=max(f.rgb-.66,0.)*(1.-r*.7);
    }
    far/=32.; round/=19.; lit/=19.;
    // Smoke gathers at the feet of everything far off.
    c=mix(c,inks(dot(far.rgb,vec3(.27,.6,.13))/max(.001,far.a)+.2*smoke+.16*exp(-1.2*d)+.1*smoothstep(.1,-1.,at.y)),far.a);
    c=mix(c,hot,.42*min(1.,round));
    c*=1.-.5*dot(p-.5,p-.5);
    vec4 f=texture2D(front,p);
    // Her, printed a stop up, so a dark coat still reads when the picture is a stamp.
    vec3 her=mix(f.rgb,1.-(1.-f.rgb)*(1.-f.rgb),.42);
    gl_FragColor=vec4(c*(1.-min(1.,f.a))+her+lit*.5,1.);
  }`;

/** Stands a card's picture up: who and what is in it, and the lens at them. `strike` takes it down. */
export function standCover(slug: string, c: Cover, L: Light, aspect: number) {
  const sky = new T.Scene(), actors = new T.Scene();

  const trick: Trick = { ...trickFor(slug), ...c.trick };
  const stanceAt = (at: number, pose = c.pose): Loose => { const s: Loose = structuredClone({ ...stanceOf(trick, at) }); pose?.(s); return s; };
  /** Has one of her come to a moment of the trick. */
  const comes = (who: Sitter, at: number, s: Loose, pose = c.pose) => {
    const back = CAME*1000/trick.ms;
    who.pose('roll', .4, 0, 0, s, { through: Array.from({ length: STEPS }, (_, i) => stanceAt(Math.max(0, at-back*(1-i/STEPS)), pose)), long: CAME });
  };
  const at = c.at ?? .4, stance = stanceAt(at);
  const seen: T.Object3D[] = [], dress = group(actors); dress.scale.setScalar(1/TALL); dress.position.y = -.5;
  const behind = group(sky); behind.scale.copy(dress.scale); behind.position.copy(dress.position);
  scuff ??= sitter('player', 0, 'asked', true);
  const she = scuff, sitters: Sitter[] = [she];
  she.root.traverse(o => { o.visible = true; }); comes(she, at, stance);
  if (c.she !== 'gone') actors.add(she.root);
  if (c.she === undefined) seen.push(she.root.getObjectByName('stance')!);
  const her = she.root, made: T.Object3D[] = [], worn: T.Object3D[] = [];
  const scenery: Scenery = {
    all: dress, back: behind, her, stance, trick, light: L,
    on(part) { const g = she.on(part); worn.push(g); return g; },
    at(part, on) { her.updateWorldMatrix(true, true); const g = she.on(part), v = g.localToWorld(new T.Vector3(...on)); worn.push(g); return her.getObjectByName('stance')!.worldToLocal(v).toArray(); },
    hand(side, to, elbow) {
      const s = her.getObjectByName('sleeve'+side)!.position.toArray() as Pt, m = blend(s, to, .52);
      reach(her, side, elbow ?? [m[0]+side*5, m[1]-5, m[2]+4], to);
    },
    drop() { her.getObjectByName('board')!.visible = false; },
    foot(side, to, knee) { bendLeg(her, side, knee, to); },
    cast(key, x, y, z, tall, turn = 0, move = 'idle') {
      const actor = sitter(key, made.length); actor.pose(move, .6); sitters.push(actor);
      actor.root.scale.setScalar(tall); actor.root.position.set(x, y+tall/2, z); actor.root.rotation.y = turn*deg;
      dress.add(actor.root); made.push(actor.root); return actor.root;
    },
    twin(at, shift = [0, 0, 0], pose = c.pose) {
      const actor = sitter('player', 0, 'asked', true); comes(actor, at, stanceAt(at, pose), pose); sitters.push(actor);
      actor.root.scale.setScalar(TALL); actor.root.position.set(shift[0], TALL/2+shift[1], shift[2]); dress.add(actor.root); return actor.root;
    },
    again(at, hex, opacity, shift = [0, 0, 0], pose = c.pose) {
      const actor = sitter('player'); comes(actor, at, stanceAt(at, pose), pose); sitters.push(actor);
      const flat = ink(hex, opacity);
      actor.root.traverse(o => { if (o instanceof T.Mesh) o.material = flat; });
      actor.root.scale.setScalar(TALL); actor.root.position.set(shift[0], TALL/2+shift[1], shift[2]);
      dress.add(actor.root); return actor.root;
    },
  };
  const framed = c.with?.(scenery);
  if (framed) seen.push(...framed);
  for (const who of sitters) who.settle();
  const rim = rgb(L.rim);
  actors.traverse(o => { if (o instanceof T.Mesh && o.material instanceof T.ShaderMaterial && o.material.uniforms['horizon']) o.material.uniforms['horizon'].value.set(rim.r, rim.g, rim.b); });
  const lens = new T.PerspectiveCamera(60, aspect, .02, 60);
  const framedOn = aim(lens, seen, c);
  // The paper stands square to the lens, its ground at the lens's own height.
  const [x, y, size] = c.look ?? [0, 0, 1], stand = group(sky, lens.position.x, lens.position.y, lens.position.z);
  stand.rotation.y = c.from[0]*deg; if (c.level) stand.rotateZ((c.lean ?? 0)*deg);
  behind.traverse(o => { o.renderOrder = 5000; });
  const sheet = (far: number, order: number) => { const g = group(stand, x*far/100, y*far/100, -far); g.scale.set(size*far/100, Math.abs(size)*far/100, 1); return paper(g, order); };
  return {
    sky, actors, lens, framedOn, sitters,
    paper: () => BACKS[c.back]({ far: sheet(9, 0), mid: sheet(6, 1), near: sheet(3.5, 2) }),
    strike() {
      she.root.removeFromParent(); for (const g of worn) g.removeFromParent();
      for (const root of [dress, sky, ...worn]) root.traverse(o => { if (o instanceof T.Mesh && !(o instanceof T.SkinnedMesh)) o.geometry.dispose(); });
    },
  };
}

/** Draws a card's cover over the whole of the renderer's canvas. */
export function drawCover(renderer: T.WebGLRenderer, slug: string, c: Cover, light: LightName, w: number, h: number): void {
  const L: Light = LIGHTS[c.light ?? light], { sky, actors, lens, paper, strike } = standCover(slug, c, L, w/h);
  paper();
  const lamps = inTheLight(renderer, actors, { rim: L.rim, turn: lens.quaternion });
  renderer.setSize(w, h, false); renderer.autoClear = false;
  const back = new T.WebGLRenderTarget(w, h, { samples: 4 }), front = new T.WebGLRenderTarget(w, h, { samples: 4 });
  renderer.setClearColor(0, 0);
  renderer.setRenderTarget(back); renderer.clear(); renderer.render(sky, lens);
  renderer.setRenderTarget(front); renderer.clear(); renderer.render(actors, lens);
  const print = new T.ShaderMaterial({ vertexShader: flat, fragmentShader: PRINT, uniforms: {
    back: { value: back.texture }, front: { value: front.texture }, grit: { value: soot() }, res: { value: new T.Vector2(w, h) }, sun: { value: new T.Vector3(...(c.sun ?? [0, -.3, 0])) },
    dark: { value: rgb(L.dark) }, mid: { value: rgb(L.mid) }, hot: { value: rgb(L.hot) }, seed: { value: [...slug].reduce((n, ch) => (n*31+ch.charCodeAt(0)) % 997, 7)/997 } } });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), print);
  renderer.setRenderTarget(null); renderer.clear(); renderer.render(plane, lens);
  for (const o of [plane.geometry, print, back, front]) o.dispose();
  lamps.destroy(); strike();
}
