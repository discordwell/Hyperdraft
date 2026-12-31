// The Wood Chipper as the stage draws it (client/machine.ts says where, and how it is), painted: what the Levy tows from
// street to street for the boards it takes. Its lid is up while it waits, its front drops as a card it takes is held, it
// jumps as it chews, and it is shut and smokes for the rest of a fight. It is a machine and has no face.

import * as T from 'three';
import { machine, onStage } from '../../machine.ts';
import { fetchPainted } from '../painted.ts';
import { file } from './files.ts';
import { pane } from './pane.ts';
import { SHEETS } from './sheets.ts';

/** In front of the deck she rides (skin/spot.ts): nothing of the place stands before it. */
const Z = 3.5, BEFORE = 30;
/** Seconds from the card's first bite to the last chip, and how many bites it takes. */
const CHEW = .95, BITES = 4;
/** Where its neck ends, and the inside of its lid as it waits, from its foot, in its heights. */
const NECK = [-.45, .5] as const, LID = { x: .04, y: 1.085, wide: .4, high: .2, turn: .03 } as const;
/** What flies out: a board's wood, and the enamel of the four kinds of trick. */
const INKS = [0xc79a55, 0x8a6238, 0xe0567f, 0x3aa6a0, 0xe2b33c, 0xc79a55] as const;

/** The bits, all one draw: each goes its own way as `t` runs from the first bite to the last. */
function spray(t: T.IUniform<number>): T.Mesh {
  const N = 40, pos: number[] = [], own: number[] = [], ink: number[] = [], c = new T.Color(), r = (i: number, k: number): number => Math.abs(Math.sin(i*12.9898+k*78.233)*43758.5453)%1;
  for (let i = 0; i<N; i++) {
    const way = [-.3-r(i, 1)*.75, .06+r(i, 2)*.75, .35+r(i, 3)*.6, (r(i, 4)-.5)*34] as const, w = .012+r(i, 5)*.014, h = .006+r(i, 6)*.008; c.setHex(INKS[i%INKS.length]!).convertLinearToSRGB();
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { pos.push(a*w, b*h, i/N*.72); own.push(...way); ink.push(c.r, c.g, c.b); }
  }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('way', new T.Float32BufferAttribute(own, 4)); geo.setAttribute('ink', new T.Float32BufferAttribute(ink, 3));
  const m = new T.Mesh(geo, new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { t },
    vertexShader: `attribute vec4 way; attribute vec3 ink; uniform float t; varying vec3 dye; void main(){
      float s=(t-position.z)/way.z; float a=way.w*s; vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*vec2(1.,.35+.65*abs(cos(a*1.7)));
      vec3 at=vec3(${NECK[0]}+way.x*.5*s+p.x, max(.015,${NECK[1]}+way.y*.36*s-.78*s*s)+p.y, .02);
      dye=ink*(.5+.4*abs(cos(a))); gl_Position=(s<0.||s>1.3||t>=1.6) ? vec4(2.,2.,2.,1.) : projectionMatrix*modelViewMatrix*vec4(at,1.); }`,
    fragmentShader: 'varying vec3 dye; void main(){ gl_FragColor=vec4(dye,1.); }',
  }));
  m.frustumCulled = false;
  return m;
}

/** Its dark on the ground. */
function shade(): T.Mesh {
  const m = new T.Mesh(new T.PlaneGeometry(1.25, .16), new T.ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: 'varying vec2 st; void main(){ st=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 st; void main(){ float d=max(0.,1.-length(st)); gl_FragColor=vec4(.03,.027,.025,.8*smoothstep(0.,.6,d)); }',
  }));
  m.frustumCulled = false; m.position.set(-.02, .012, -.01);
  return m;
}

/** What somebody chalked on the inside of its lid, read while that is up. */
function feedMe(): T.Mesh | null {
  const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 160;
  const c = canvas.getContext('2d'); if (c === null) return null;
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '132px "League Gothic", "Arial Narrow", Impact, sans-serif'; c.fillStyle = '#d9d0b8'; c.fillText('FEED ME', 160, 84, 300);
  // Chalk on rust: it does not take everywhere.
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i<420; i++) { c.globalAlpha = .25+.6*((i*37)%10)/10; c.fillRect((i*73)%320, (i*131)%160, 1+(i%4), 1+(i%3)); }
  const m = new T.Mesh(new T.PlaneGeometry(LID.wide, LID.high), new T.MeshBasicMaterial({ map: new T.CanvasTexture(canvas), transparent: true, depthWrite: false, opacity: .9 }));
  m.frustumCulled = false; m.position.set(LID.x, LID.y, .01); m.rotation.z = LID.turn;
  return m;
}

function made() {
  const root = new T.Group(), works = new T.Group(), t = { value: 9 }, it = pane(file('chipper'), SHEETS.chipper), words = feedMe();
  root.add(shade(), works, spray(t)); works.add(it.mesh); if (words) works.add(words);
  // Before the deck's own edge, which is painted over everybody behind it.
  [root.children[0]!, it.mesh, words, root.children[2]!].forEach((o, i) => { if (o) o.renderOrder = BEFORE+i; });
  let chewed = machine.chews, at = Number.NEGATIVE_INFINITY;
  return { root, animate(time: number): void {
    const still = time === 0;
    if (machine.chews !== chewed) { chewed = machine.chews; at = chewed === null ? Number.NEGATIVE_INFINITY : time; }
    const s = still ? Number.POSITIVE_INFINITY : (time-at)/CHEW, eats = s < 1, wide = machine.open === 'wide';
    // Each bite is a jump of the whole of it; as it waits only its engine is felt, and the more with a card over it.
    const bite = eats ? Math.abs(Math.sin(s*Math.PI*BITES))*(1-s*.4) : 0, hum = still || eats || machine.fed ? 0 : Math.sin(time*38)*(machine.open === 'no' ? .0016 : .004);
    const pose = eats ? 'works' : machine.fed ? 'shut' : machine.open === 'no' ? 'waits' : 'open', big = !eats && wide ? 1.05 : 1;
    it.show(pose, { at: [0, bite*.03+Math.abs(hum)], turn: eats ? Math.sin(s*Math.PI*BITES*2)*.04 : hum*.4, wide: big+bite*.03, high: big-bite*.05 });
    it.uniforms.time.value = time;
    if (words) { words.visible = pose === 'waits'; words.position.y = LID.y+Math.abs(hum); }
    t.value = eats || s < 1.7 ? s : 9;
  } };
}

/** Stands it in a world while the page says it stands there, once its picture is here; until then the page has its own. */
export function withChipper<W extends { readonly root: T.Object3D; animate(time: number, ...says: never[]): void }>(world: W): W {
  let it: ReturnType<typeof made> | null = null, asked = false;
  return { ...world, animate(time: number, ...says: never[]): void {
    world.animate(time, ...says);
    const { stands } = machine;
    if (stands === null) { if (it) it.root.visible = false; onStage.set(false); return; }
    if (!asked) { asked = true; void fetchPainted(file('chipper')).then(() => { it = made(); world.root.add(it.root); }, () => undefined); }
    if (it === null) return;
    const far = 5-Z;
    it.root.visible = true; it.root.scale.setScalar(stands.high*far); it.root.position.set((stands.foot.x-.5)*stands.wide*far, (.5-stands.foot.y)*far, Z); it.animate(time); onStage.set(true);
  } };
}
