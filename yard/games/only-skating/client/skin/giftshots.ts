import * as T from 'three';
import type { BLESSINGS_OF, Kind } from '../../mechanics/types.ts';
import { type At, C, Kit, glow, plastic } from './partkit.ts';

/**
 * The dark gods' gifts, one picture a blessing: the thing itself, lit, held out of the dark in long bone hands. It is
 * drawn a thumb's width across on a phone, so each is one plain thing that says what the blessing does, in its own
 * colour. A god's gifts share the light behind them.
 */
export type GiftShot = { readonly god: Kind; readonly from?: readonly [number, number]; readonly build: (k: Kit) => void };

const LIGHT: Readonly<Record<Kind, number>> = { spin: 0x8a4dff, grind: 0xe03a8c, flip: 0x3f6bff, hands: 0x19b7a0 };
const BONE = 0x8d8aa0, CLAW = 0xd9d4ea, BLOOD = 0xd0142c, VINE = 0x3f9a45;

const deg = Math.PI/180;
const shield: readonly (readonly [number, number])[] = [[0, 1.02], [.42, .84], [.84, .8], [.82, .1], [.6, -.46], [0, -.98], [-.6, -.46], [-.82, .1], [-.84, .8], [-.42, .84]];
const heart: readonly (readonly [number, number])[] = Array.from({ length: 48 }, (_, i) => { const t = i/48*Math.PI*2; return [.054*16*Math.sin(t)**3, .054*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))] as const; });
const drop: readonly (readonly [number, number])[] = Array.from({ length: 40 }, (_, i) => { const t = i/40*Math.PI*2; return [.72*Math.sin(t)*Math.sin(t/2)**1.6, .95*Math.cos(t)] as const; });
const bolt: readonly (readonly [number, number])[] = ([[.12, 1], [-.5, -.08], [-.06, -.08], [-.2, -1], [.5, .2], [.06, .2], [.4, 1]] as const).map(([x, y]) => [x*1.05, y*1.1] as const);

/** A playing card, its face to you. */
function card(k: Kit, c: number, x: number, y: number, turn: number, z: number): void {
  const at = k.sub({ at: [x, y, z], turn: [0, 0, turn] });
  at.box(C.cream, .92, 1.32, .05); at.box(c, .76, 1.14, .06, { at: [0, 0, .01] }); at.star(C.cream, .27, 4, { at: [0, 0, .04], size: [1, 1, .3] }, .36);
}
/** A leaf standing out of a stem. */
const leaf = (k: Kit, at: At, turn: number, size = 1): void => { k.cut(VINE, [[0, 0], [.16, .16], [.2, .4], [0, .66], [-.2, .4], [-.16, .16]], .05, { at, turn: [0, 0, turn], size }); };

export const GIFT_SHOTS: Readonly<Record<(typeof BLESSINGS_OF.session)[number], GiftShot>> = {
  // Energy: a bolt.
  frenzy: { god: 'spin', from: [-18, 6], build(k) { k.cut(glow(0xffd92e), bolt, .3, {}, [], .05); k.cut(C.orange, bolt, .24, { at: [.05, -.04, -.1], size: 1.1 }); } },
  // Spins that never dull: a saw blade.
  edge: { god: 'spin', from: [22, 10], build(k) {
    const teeth = Array.from({ length: 28 }, (_, i) => { const a = (i*360/28)*deg, r = i%2 === 0 ? 1.04 : .8, b = a+(i%2 === 0 ? .16 : 0); return [Math.cos(b)*r, Math.sin(b)*r] as const; });
    k.cut(C.steel, teeth, .08); k.ring(C.dark, .58, .035, { at: [0, 0, .07] }); k.rod(C.red, [0, 0, -.1], [0, 0, .12], .34); k.rod(C.black, [0, 0, -.11], [0, 0, .14], .12);
  } },
  // Harder hits for her own blood: a drop and the knife that let it.
  bloodIn: { god: 'spin', build(k) {
    k.cut(BLOOD, drop, .5, { at: [-.24, -.02, 0], size: .98 }, [], .12); k.ball(glow(0xffb0b0), .1, { at: [-.48, -.36, .4], size: [.8, 1.5, .4] });
    const at = k.sub({ at: [.5, .12, .22], turn: [0, 0, -14] }); at.cut(C.steel, [[-.13, -.1], [.13, -.1], [.13, .7], [0, 1.02], [-.13, .7]], .07); at.box(C.gold, .56, .1, .2, { at: [0, -.16, 0] }); at.rod(C.mud, [0, -.2, 0], [0, -.74, 0], .085); at.ball(C.gold, .12, { at: [0, -.8, 0] });
  } },
  // Block every turn: a shield of stone.
  callus: { god: 'grind', from: [-20, 6], build(k) { k.cut(C.dark, shield, .2, { at: [0, 0, -.05], size: 1.06 }); k.cut(C.stone, shield, .3, { size: .9 }, [], .06); k.ball(C.slate, .3, { at: [0, .08, .16], size: [1, 1, .6] }); for (const [x, y] of [[-.5, .54], [.5, .54], [0, -.6]] as const) k.ball(C.dark, .08, { at: [x, y, .2] }); } },
  // Block that stays: the shield grown over.
  overgrowth: { god: 'grind', from: [16, 6], build(k) {
    k.cut(C.slate, shield, .26, { size: .92 }, [], .05);
    k.wire(VINE, [[-.95, -.75, .1], [-.5, -.45, .34], [.2, -.5, .34], [.62, -.1, .32], [.1, .1, .36], [-.56, .06, .34], [-.62, .5, .32], [0, .52, .36], [.6, .66, .3], [.9, 1, .1]], .085);
    for (const [x, y, t] of [[-.5, -.42, 30], [.3, -.42, -30], [.6, 0, -70], [-.2, .12, 20], [-.62, .4, 60], [.1, .56, 10], [.7, .76, -40]] as const) leaf(k, [x, y, .42], t, .62);
  } },
  // More most health, and healing: a heart with a shoot in it.
  regrowth: { god: 'grind', from: [-14, 6], build(k) { k.cut(C.red, heart, .34, { at: [0, -.2, 0], size: 1.02 }, [], .12); k.wire(VINE, [[0, .1, .2], [.02, .5, .1], [-.04, 1, 0]], .06); leaf(k, [-.02, .62, .06], 58, .95); leaf(k, [-.02, .8, .06], -52, 1.05); } },
  // More cards: a fan of them.
  more: { god: 'flip', build(k) { card(k, C.pink, -.62, -.04, 30, -.12); card(k, C.blue, -.22, .16, 10, -.04); card(k, C.orange, .22, .16, -10, .04); card(k, C.mint, .62, -.04, -30, .12); } },
  // A trick counted twice: a mark, and the same again.
  again: { god: 'flip', from: [-16, 8], build(k) { k.star(C.blue, 1, 5, { at: [.42, .36, -.3], size: [.86, .86, 1.4] }, .5); k.star(C.yellow, 1, 5, { at: [-.28, -.22, .2], size: [.96, .96, 1.4] }, .5); } },
  // What is left glowing: a lantern.
  afterglow: { god: 'flip', from: [-20, 8], build(k) {
    k.rod(C.dark, [0, -1, 0], [0, -.8, 0], .56, .5); k.rod(C.dark, [0, .5, 0], [0, .72, 0], .5, .2); k.ring(C.dark, .24, .05, { at: [0, .92, 0] });
    k.rod(glow(0xff9a2e), [0, -.78, 0], [0, .5, 0], .4); k.ball(glow(0xfff2a8), .24, { at: [0, -.2, .3], size: [.8, 1.5, .6] });
    for (let i = 0; i < 6; i++) { const a = i*60*deg; k.rod(C.dark, [Math.cos(a)*.47, -.8, Math.sin(a)*.47], [Math.cos(a)*.47, .52, Math.sin(a)*.47], .04); }
  } },
  // Grip kept for what is coming: an eye.
  foresight: { god: 'hands', from: [0, 0], build(k) { k.ball(C.white, .92); k.ball(0x19b7a0, .5, { at: [0, 0, .55], size: [1, 1, .78] }); k.ball(C.black, .27, { at: [0, 0, .8], size: [1, 1, .7] }); k.ball(glow(C.white), .1, { at: [-.17, .2, .98] }); for (const [a, l] of [[150, .5], [205, .44], [330, .5], [20, .4], [265, .4]] as const) k.wire(BLOOD, [[Math.cos(a*deg)*.9, Math.sin(a*deg)*.9, .2], [Math.cos((a+7)*deg)*.76, Math.sin((a+7)*deg)*.76, .52], [Math.cos(a*deg)*l*1.25, Math.sin(a*deg)*l*1.25, .72]], .022); } },
  // They close in late: an hourglass.
  loophole: { god: 'hands', from: [-16, 10], build(k) {
    for (const y of [-1, 1]) k.rod(C.brass, [0, y-.07, 0], [0, y+.07, 0], .66);
    const glass = new T.MeshPhongMaterial({ color: 0xbfe9ff, transparent: true, opacity: .32, shininess: 120, side: T.DoubleSide });
    k.put(new T.LatheGeometry([[.52, -.93], [.54, -.6], [.36, -.26], [.07, 0], [.36, .26], [.54, .6], [.52, .93]].map(([x, y]) => new T.Vector2(x, y)), 40), glass);
    k.put(new T.ConeGeometry(.46, .5, 32), glow(0xffc23c), { at: [0, -.68, 0] }); k.put(new T.ConeGeometry(.42, .5, 32), glow(0xffc23c), { at: [0, .36, 0], turn: [180, 0, 0] }); k.rod(glow(0xffc23c), [0, -.6, 0], [0, .1, 0], .03);
    for (const a of [40, 160, 280]) k.rod(C.brass, [Math.cos(a*deg)*.6, -1, Math.sin(a*deg)*.6], [Math.cos(a*deg)*.6, 1, Math.sin(a*deg)*.6], .05);
  } },
  // A first card for less: one out of a sleeve.
  upTheSleeve: { god: 'hands', from: [-12, 4], build(k) {
    const at = k.sub({ turn: [0, 0, -24] }); card(at, C.red, 0, .52, 0, 0);
    at.rod(C.black, [0, -1.15, 0], [0, .08, 0], .62, .56, 40); at.ring(C.white, .58, .07, { at: [0, .1, 0], turn: [90, 0, 0] }); for (const y of [-.2, -.46]) at.ball(C.gold, .08, { at: [.2, y, .56] });
  } },
};

/** A long finger of bone: a rod a joint, a claw at its end. */
function finger(k: Kit, pts: readonly At[], r: number): void {
  for (let i = 0; i+1 < pts.length; i++) { const last = i+2 === pts.length, g = r*(1-.18*i); k.rod(last ? CLAW : BONE, pts[i]!, pts[i+1]!, g*.8, last ? .004 : g*.62, 12); k.ball(BONE, g*1.25, { at: pts[i]! }); }
}
/** The hands that hold it out: one from under it, its fingers over the thing's foot, and one reaching in at each side. */
function hands(k: Kit): void {
  for (const [x, lean, up] of [[-.52, -.12, -.5], [-.18, -.04, -.36], [.18, .05, -.38], [.52, .16, -.54]] as const) finger(k, [[x*.8+.1, -2.2, .2], [x+lean, -1.42, .75], [x+lean*1.4, -.98, .95], [x, up-.12, .86]], .115);
  for (const s of [-1, 1]) for (const [y, far] of [[.86, 1.06], [.42, .98], [0, 1.02]] as const) finger(k, [[s*2.3, y+.7*s*.3+.5, -.2], [s*1.72, y+.52, .3], [s*1.36, y+.24, .44], [s*far, y-.1, .42]], .1);
}

const flat = 'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}';
/** The dark they stand in, the god's light behind the thing. */
const DARK = 'varying vec2 p; uniform vec3 light; void main(){ float d=length(p-vec2(.5,.54)); vec3 c=mix(light*.78,vec3(.045,.03,.085),smoothstep(.06,.56,d)); float ray=.5+.5*sin(atan(p.y-.54,p.x-.5)*14.); c+=light*.13*ray*smoothstep(.55,.15,d); gl_FragColor=vec4(c,1.); }';

/** Draws a gift over the whole of the renderer's canvas, `size` across. */
export function drawGift(renderer: T.WebGLRenderer, shot: GiftShot, size: number): void {
  const scene = new T.Scene(), thing = new Kit(plastic), held = new Kit(plastic), light = new T.Color(LIGHT[shot.god]);
  shot.build(thing);
  // Turned to where it is seen from, and brought to one size: its farthest point stands a unit from its middle.
  const [round, up] = shot.from ?? [0, 0]; thing.root.rotation.set(up*deg, -round*deg, 0); thing.root.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(thing.root), mid = box.getCenter(new T.Vector3()), wide = box.getSize(new T.Vector3()), s = 2.16/Math.max(wide.x, wide.y);
  thing.root.scale.setScalar(s); thing.root.position.copy(mid).multiplyScalar(-s).add(new T.Vector3(0, .1, 0));
  hands(held); scene.add(thing.root, held.root);
  scene.add(new T.HemisphereLight(0xffffff, 0x4a3a78, 1.6));
  const key = new T.DirectionalLight(0xfff3dd, 2.2); key.position.set(-2, 3.2, 4.4);
  for (const x of [-3, 3]) { const rim = new T.DirectionalLight(light, 2.6); rim.position.set(x, 1, -2.4); scene.add(rim); }
  const lens = new T.PerspectiveCamera(24, 1, .1, 60); lens.position.set(0, 0, 7.6); scene.add(key);
  const back = new T.Scene(), ground = new T.ShaderMaterial({ vertexShader: flat, fragmentShader: DARK, uniforms: { light: { value: light.clone().convertLinearToSRGB() } }, depthWrite: false });
  back.add(new T.Mesh(new T.PlaneGeometry(2, 2), ground));
  renderer.setSize(size, size, false); renderer.setRenderTarget(null); renderer.autoClear = false; renderer.clear(); renderer.render(back, lens); renderer.clearDepth(); renderer.render(scene, lens);
  scene.traverse(o => { if (o instanceof T.Mesh) o.geometry.dispose(); });
}
