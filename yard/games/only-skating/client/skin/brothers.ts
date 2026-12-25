import * as T from 'three';
import { DRAWN_SHARE } from '../shape.tsx';
import { asked } from '../spot-play.ts';
import { LOW, PAST, RISE, STEEP, eased, upOn } from '../plank.ts';
import { batches } from './batches.ts';
import { both, box, cord, egg, group, loft, mesh, rod, v, weather, type Pt } from './materials.ts';
import { bent, blend, mix, treads, type Move, type Steps } from './poses.ts';
import { P } from './palette.ts';

/**
 * The Two Brothers, whom she fights in Act 2 in their runs: two strongmen of one size, as broad as they are high, in the
 * striped suits of a turn nobody has booked since the war. Each stands on his own end of a plank (../plank.ts): on the
 * ground he stands square and looks at her with his fists down; up in the air he crouches with both arms out and keeps
 * his balance. The left one wears a bowler and red stripes, the right one is bald, bearded and in blue ones, so they
 * are told apart at any size and are still one pair. 100 units is a tall person's height; he faces the skater, to the left.
 */
const TALL = 134;
/** How long the parts of an arm and of a leg are. */
const ARM = 27, LEG = 22;
const DYE = { skin: 0x8c6a55, pale: 0xb9ab92, red: 0x6e2723, blue: 0x2a4562, belt: 0x33251c, boot: 0x2c241f, sole: 0x191512, felt: 0x1c1a1d, beard: 0x211815, tape: 0x9b8d77 } as const;

/** One way he stands: his hips, how far his back and then his chest are bent over them and turned, his head on them, where his fists are, the near one first, and his feet. */
type Stand = { readonly hips: Pt; readonly back: number; readonly chest: number; readonly turn: number; readonly head: number; readonly fists: readonly [Pt, Pt]; readonly feet: readonly [number, number] };
/** On the ground, and up in the air. */
const GROUND: Stand = { hips: [4, 47, 0], back: .1, chest: .1, turn: -.66, head: -.08, fists: [[-50, 37, 18], [30, 33, 26]], feet: [-20, 24] };
const AIR: Stand = { hips: [3, 38, 0], back: .22, chest: .12, turn: -.5, head: -.16, fists: [[-66, 86, 22], [62, 92, -4]], feet: [-27, 29] };
/** Drawn back for his blow with both fists over his head, and as it lands. */
const DRAWN: Stand = { hips: [10, 48, 0], back: -.12, chest: -.16, turn: -.4, head: .12, fists: [[-12, 140, 14], [18, 142, 2]], feet: [-20, 27] };
const LANDED: Stand = { hips: [-5, 40, 0], back: .5, chest: .4, turn: -.6, head: -.4, fists: [[-76, 44, 16], [-66, 46, 0]], feet: [-32, 24] };
/** Down: sat on the road with his legs out before him and his chin on his chest. */
const DOWN: Stand = { hips: [22, 17, 0], back: .02, chest: .26, turn: -.7, head: .5, fists: [[-4, 9, 40], [60, 9, 4]], feet: [-26, -8] };

const between = (a: Stand, b: Stand, t: number): Stand => ({
  hips: blend(a.hips, b.hips, t), back: mix(a.back, b.back, t), chest: mix(a.chest, b.chest, t), turn: mix(a.turn, b.turn, t), head: mix(a.head, b.head, t),
  fists: [blend(a.fists[0], b.fists[0], t), blend(a.fists[1], b.fists[1], t)], feet: [mix(a.feet[0], b.feet[0], t), mix(a.feet[1], b.feet[1], t)],
});

const up = new T.Vector3(0, 1, 0);
/** A part of a limb, made along +y, from one joint to the next. */
function lay(part: T.Group, from: Pt, to: Pt, long: number): void {
  const way = v(to).sub(v(from));
  part.position.set(...from);
  part.scale.y = way.length()/long;
  part.quaternion.setFromUnitVectors(up, way.normalize());
}
/** Where the joint between two parts of a limb is, `long` each, bent out to `out`. */
function bend(from: Pt, to: Pt, long: number, out: Pt): Pt {
  const way = v(to).sub(v(from)), d = way.length(), side = v(out);
  side.addScaledVector(way, -side.dot(way)/(d*d)).normalize();
  return v(from).addScaledVector(way, .5).addScaledVector(side, Math.sqrt(Math.max(0, long*long-d*d/4))).toArray();
}

/** From his seat to his shoulders he is one egg, in stripes round it. */
const EGG: readonly (readonly [y: number, across: number, deep: number, forward: number])[] = [[-15, 19, 17, 0], [-9, 28, 25, 1], [-1, 34.5, 31, 3], [8, 38, 35, 5], [17, 39, 36, 6], [26, 37.6, 34, 5], [35, 35, 30, 3], [44, 32.6, 26, 1], [51, 29, 21, 0], [57, 20, 15, 0], [60, 12, 11, 0]];
/** Where the back's bend and the chest's part. */
const WAIST = 17;
function torso(p: T.Group, stripe: number): T.Group {
  const chest = group(p, 0, WAIST, 0);
  for (let i = 1; i < EGG.length; i++) {
    const [a, b] = [EGG[i-1]!, EGG[i]!], on = b[0] > WAIST ? chest : p, down = on === chest ? WAIST : 0, half = (n: number) => (a[n]!+b[n]!)/2, mid = half(0);
    // The suit stops at his collar bones.
    const [one, two] = i >= EGG.length-2 ? [DYE.skin, DYE.skin] : [stripe, DYE.pale];
    loft(on, one, [[a[0]-down, a[1], a[2], 0, a[3]], [mid-down+.2, half(1)+.5, half(2)+.5, 0, half(3)]], .96, .006);
    loft(on, two, [[mid-down, half(1)+.5, half(2)+.5, 0, half(3)], [b[0]-down+.2, b[1], b[2], 0, b[3]]], .96, .006);
  }
  // His seat, round between his legs.
  egg(p, stripe, 0, -13, 1, 25, 12.5, 20);
  // Where he bends he is one belly, whichever way.
  egg(p, stripe, 0, WAIST-1, 5.4, 37.4, 11, 34.4); egg(chest, stripe, 0, 1, 5.4, 37.2, 13, 34.2);
  // Two straps of it over his shoulders, and a lifter's belt under all that.
  for (const s of both) cord(chest, stripe, [[s*15, 8, 34.6], [s*17, 18, 28], [s*18, 27, 21.4], [s*20, 35, 12], [s*21, 40, 0]], 3.4);
  loft(p, DYE.belt, [[-8, 32, 29, 0, 1], [-7, 34, 31, 0, 1], [3, 39.6, 36.4, 0, 3.4], [4, 38, 35, 0, 3.6]], .96, .008);
  for (const s of both) box(p, P.nickel, s*8, -2, 36.6, 9, 9, 3, 1.4);
  return chest;
}

/** A small head sunk between his shoulders. */
function face(h: T.Group, bald: boolean): void {
  loft(h, DYE.skin, [[-7, 9, 9], [-3, 11.6, 11.4, 0, 1], [3, 11.2, 11, 0, 1], [9, 9.8, 10.4], [15, 8.4, 9.4, 0, -.4], [19, 4.4, 5.4, 0, -.8], [20.4, .8, .8, 0, -1]], .88);
  egg(h, DYE.skin, 0, 5, 11.8, 2.6, 2.4, 2.8); box(h, DYE.skin, 0, 9.2, 9.2, 14, 3, 4, 1.2, 0);
  for (const s of both) { egg(h, DYE.skin, s*10.6, 5, -.6, 2.1, 3.8, 3); egg(h, P.wax, s*3.9, 6.8, 10.6, 1.4, .85, .8); rod(h, DYE.beard, [s*1.6, 9.2, 11.6], [s*7, 10.2, 9.8], 1.1, .9, 6); }
  if (bald) {
    // A beard like a spade, down on his chest.
    loft(h, DYE.beard, [[-25, 3, 2.4, 0, 21], [-20, 9, 5, 0, 19], [-12, 13.4, 8.4, 0, 12.6], [-5, 14, 11, 0, 6.6], [0, 13, 11.6, 0, 3.4], [4.8, 11.6, 9, 0, .8]], .9, .03);
    for (const s of both) rod(h, DYE.beard, [0, 2.8, 14.6], [s*7.4, .2, 12], 2.3, 1.5, 7);
  } else {
    for (const s of both) egg(h, DYE.skin, s*7, -3.4, 5, 5.6, 5, 5.6); rod(h, DYE.beard, [-3.4, .4, 11.9], [3.4, .4, 11.9], .8, .8, 6);
    // A bowler a size too small.
    const hat = group(h, .6, 14, -.6); hat.rotation.set(-.06, 0, -.1);
    loft(hat, DYE.felt, [[-.4, 14.4, 15.4], [.5, 15.4, 16.4], [1.6, 14.4, 15.4], [1.7, 9.6, 10.6]], 1); loft(hat, DYE.felt, [[1, 9.6, 10.6], [8, 9.9, 10.7], [12, 8.4, 9.2], [14.6, 5, 5.6], [15.6, 1, 1]], 1); loft(hat, DYE.tape, [[1.6, 9.9, 10.9], [4.4, 10.1, 11]], 1);
  }
}

/** A hand like a shovel, closed. */
function fist(g: T.Group): void {
  box(g, DYE.skin, 0, 0, 0, 15, 15, 14, 4.6);
  for (let i = 0; i<4; i++) box(g, DYE.skin, -5.6, 5.4-i*3.6, 1, 7, 3.4, 12.6, 1.5);
  rod(g, DYE.skin, [4, 4, 7], [-4, .6, 8.6], 2.7, 2.3, 8);
}

export function brother(key: string, right = false) {
  const root = new T.Group(), base = group(root, 0, -.5, 0), stripe = right ? DYE.blue : DYE.red;
  root.name = key;
  base.scale.setScalar(1/TALL);
  const body = group(base), chest = torso(body, stripe), head = group(chest, 0, 46, 5);
  head.name = 'crown'; face(head, right);
  const arms = both.map(() => {
    const sleeve = group(base), fore = group(base), hand = group(base);
    egg(sleeve, DYE.skin, 0, 0, 0, 13, 12, 13);
    loft(sleeve, DYE.skin, [[-2, 9, 9], [6, 12.6, 12.4], [14, 12.4, 12], [21, 9.6, 9.6], [ARM, 8.6, 8.6]], .92);
    egg(fore, DYE.skin, 0, 0, 0, 9, 8.8, 9);
    loft(fore, DYE.skin, [[-1, 8.6, 8.6], [6, 11.6, 11], [13, 10.6, 10], [ARM, 7.2, 7.2]], .92);
    loft(fore, DYE.belt, [[17, 9.9, 9.5], [18, 10.4, 10], [25.6, 8.8, 8.7], [26.4, 8, 8]], .94);
    fist(hand);
    return { sleeve, fore, hand };
  });
  const legs = both.map(() => {
    const thigh = group(base), shin = group(base), shoe = group(base);
    loft(thigh, stripe, [[-4, 14, 14], [3, 16.4, 16], [7, 16.4, 16]], .94, .008); loft(thigh, DYE.pale, [[6.8, 16.4, 16], [13, 15.4, 15]], .94, .008); loft(thigh, stripe, [[12.8, 15.6, 15.2], [18, 14, 13.8], [18.4, 12, 12]], .94, .008);
    loft(thigh, DYE.skin, [[17, 12.4, 12.4], [LEG, 11, 11.4]], .92);
    egg(shin, DYE.skin, 0, 0, 1, 11, 9.6, 11);
    loft(shin, DYE.skin, [[0, 10.4, 10.6], [7, 12, 11.8], [15, 9.4, 9.4], [LEG-2, 7.4, 7.6]], .92);
    loft(shoe, DYE.boot, [[0, 8.6, 8.6], [8, 9, 9.2], [13, 10, 10], [14.6, 9.2, 9.4]], .88); box(shoe, DYE.boot, 0, -1, 6, 17, 8, 26, 3.6); box(shoe, DYE.sole, 0, -5, 6, 17.6, 2.6, 27, .9);
    for (let i = 0; i<3; i++) rod(shoe, DYE.tape, [-4, 3.4+i*3.2, 10.4-i*.3], [4, 4.2+i*3.2, 10.4-i*.3], .6, .6, 5);
    return { thigh, shin, shoe };
  });
  const joints = [body, chest, head, ...arms.flatMap((a) => [a.sleeve, a.fore, a.hand]), ...legs.flatMap((l) => [l.thigh, l.shin, l.shoe])];

  /** How far up on his end he is now: 0 on the ground. Off the plank, on his way to her or down for good, he is on the road itself. */
  const goes = eased(), steps_ = eased(12);
  /** `a`: into his blow, -1 drawn back for it to 1 as it lands; `h`: into being hit. */
  function pose(move: Move, t: number, a = +(move === 'attack'), h = +(move === 'hit'), _trick: unknown = null, steps: Steps | null = null): void {
    const down = move === 'defeat', lies = asked.get('plank'), off = down || steps !== null;
    const s = goes(off || lies === undefined || !('at' in lies) ? 0 : upOn(lies.at, right), t), on = steps_(+(!off && lies !== undefined), t);
    let one = down ? DOWN : between(GROUND, AIR, s);
    if (!down && a !== 0) one = between(one, a < 0 ? DRAWN : LANDED, move === 'recover' ? .3 : Math.min(1.1, Math.abs(a)));
    base.position.y = -.5+DRAWN_SHARE*(RISE*s+LOW*on);
    const breath = down ? 0 : Math.sin(t*1.7+(right ? 1.4 : 0)), k = bent(a), knocked = down ? 0 : h;
    // The higher he is the less he likes it.
    const sways = down || a !== 0 ? 0 : s*(Math.sin(t*2.6+(right ? 2 : 0))*.6+Math.sin(t*4.3)*.4);
    body.position.set(one.hips[0]+7*knocked+2*sways, one.hips[1]+.6*breath-2*knocked, one.hips[2]);
    body.rotation.set(.03, one.turn, one.back-.2*knocked+.07*sways, 'ZXY');
    chest.rotation.set(0, 0, one.chest-.2*knocked+.012*breath-.05*sways);
    chest.scale.set(1+.01*breath, 1, 1+.016*breath);
    head.rotation.set(.08, -.1, one.head-.3*knocked-.04*sways, 'ZXY');
    body.updateMatrix(); chest.updateMatrix();
    const at = (x: number, y: number, z: number): Pt => v([x, y, z]).applyMatrix4(chest.matrix).applyMatrix4(body.matrix).toArray();
    arms.forEach(({ sleeve, fore, hand }, i) => {
      const side = both[i]!, shoulder = at(side*33, 31, 0), [x, y, z] = one.fists[i]!, loose = down ? 0 : 1-Math.min(1, Math.abs(a));
      // They hang and swing a little; out for his balance, one goes down as the other goes up.
      const wrist: Pt = [x+1.4*Math.sin(t*1.2+i*2)*loose+15*knocked, y+(.5*breath+side*9*sways)*loose+8*knocked, z];
      // An arm goes no further than it is long.
      const far = v(wrist).sub(v(shoulder)), most = ARM*2-1; if (far.length() > most) v(shoulder).add(far.setLength(most)).toArray().forEach((n, j) => { wrist[j] = n; });
      const elbow = bend(shoulder, wrist, ARM, down ? [side*6, 6, 4] : [side*5, -4+6*s, side < 0 ? 5 : -5]);
      lay(sleeve, shoulder, elbow, ARM); lay(fore, elbow, wrist, ARM);
      const out = v(wrist).sub(v(elbow));
      hand.position.set(...v(wrist).addScaledVector(out.normalize(), 5).toArray());
      hand.rotation.set(0, -.3, Math.atan2(out.y, out.x)+Math.PI);
    });
    const kick = steps === null ? null : { ...steps }, slope = on*STEEP*(right ? 2*s-1 : 1-2*s);
    legs.forEach(({ thigh, shin, shoe }, i) => {
      const side = both[i]!, foot: Pt = [one.feet[i]!, 7+one.feet[i]!*slope, side < 0 ? 13 : -11], hip = v([side*14, -7, 0]).applyMatrix4(body.matrix).toArray();
      const step = kick === null ? [0, 0, 0] as Pt : treads(kick, side, foot);
      const knee = down ? [(hip[0]+foot[0])/2, 26, foot[2]] as Pt : bend(hip, [foot[0]+3, foot[1]+4, foot[2]], LEG, [-1, .1, side < 0 ? .5 : .1]);
      knee[0] += step[0]; knee[1] += step[1];
      lay(thigh, hip, knee, LEG); lay(shin, knee, [foot[0]+3, foot[1]+4, foot[2]], LEG);
      shoe.position.set(...foot); shoe.rotation.set(down ? -1.1 : 0, side < 0 ? -1.1 : -.6, Math.atan(slope), 'ZYX');
    });
    base.rotation.z = -.05*knocked; base.position.x = -.016*k;
  }
  const animate = (t: number, a: number, h: number): void => pose('idle', t, a, h);
  animate(0, 0, 0);
  weather(base, TALL, -30);
  batches(base, joints, true);
  // His place is the height he stands at on the ground, wherever his end of the plank is.
  const rest = new T.Box3(new T.Vector3(-.5, -.5, -.3), new T.Vector3(.5, .5, .3));
  return { root, animate, pose, rest };
}

/**
 * What they stand on: a plank over an oil drum lying on its side. Answers what lays it, its middle's foot at nought: `at`,
 * how it lies (../plank.ts), `tall`, how high each of them is, and `half`, how far his feet are from its middle.
 */
export function plankOver(drum: T.Group, board: T.Group): (at: number, tall: number, half: number) => void {
  // 100 across, its lid to the front.
  const red = 0x6b2a24;
  const round = (dye: number, r: number, from: number, to: number): void => void mesh(drum, dye, new T.CylinderGeometry(r, r, to-from, 28).rotateX(Math.PI/2), 0, 50, (from+to)/2);
  round(red, 50, -60, 34); for (const z of [-22, 34]) round(0x8a3a2e, 52.5, z-5, z);
  round(P.shadow, 45, 34, 35); round(P.sulphur, 40, 35, 36.4); round(red, 30, 36, 37.4);
  rod(drum, P.nickel, [16, 66, 36], [16, 66, 41], 6.4, 6.4, 10); rod(drum, P.nickel, [-20, 38, 36], [-20, 38, 40], 3.6, 3.6, 8);
  for (const s of both) box(drum, P.bark, s*54, 9, 20, 30, 20, 40, 3, s*-.5);
  // Two scaffold boards side by side, 1000 long and 20 thick, bound with hoop iron, and worn pale where the two of them stand.
  for (const [z, dye] of [[-23, P.bark], [21, P.wood]] as const) box(board, dye, 0, -10, z, 1000, 20, 43, 2);
  for (const c of [-486, -250, 250, 486]) box(board, P.nickel, c, -10, 0, 16, 23, 90, 1);
  for (const s of both) { box(board, P.wax, s*404, .6, 21, 120, 1.6, 34); for (const c of [-300, -140, 120, 340]) egg(board, P.iron, c+s*7, -8, 43, 3.4, 3.4, 2); }
  return (at, tall, half) => {
    const rise = RISE*tall, thick = .03*tall, top = rise/2+LOW*tall;
    drum.scale.setScalar((top-thick)/100);
    board.position.y = top; board.rotation.z = Math.atan2(rise*(1-2*at), 2*half);
    board.scale.set((half+PAST*tall)/500, thick/20, rise/200);
  };
}
