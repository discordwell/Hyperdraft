import * as T from 'three';
import { asked } from '../spot-play.ts';
import { upAt } from '../stands.ts';
import { batches } from './batches.ts';
import { both, box, egg, group, loft, plate, ring, rod, v, weather, type Pt } from './materials.ts';
import { blend, bent, mix, treads, type Move, type Steps } from './poses.ts';
import { P } from './palette.ts';

/**
 * The Prizefighter, whom she fights in Act 2 in his runs: a bare-knuckle pugilist of the old kind, half as high again as
 * anybody, in long tights and a belt with one round plate. Whole, he stands bent over with his taped fists hanging at his
 * knees. With every third of his health he stands up straighter and lifts them, and he hits another way: a jab, a hook,
 * then both fists at once. He is near black, and his fists and the belt's plate are the light things on him, so that is
 * what is read of him at any size. 100 units is a tall person's height; he faces the skater, to the left.
 */
const TALL = 138;
/** How long the parts of an arm and of a leg are. */
const ARM = 29, LEG = 31;
const DYE = { skin: 0x3b3235, tights: 0x1c1e24, sash: 0x4a2026, hair: 0x15130f, tape: P.vellum, worn: P.linen, plate: P.bone } as const;

/** One way he stands: his hips, how far his back and then his chest are bent over them and turned, his head on them, and where his fists are, the near one first. */
type Stand = { readonly hips: Pt; readonly back: number; readonly chest: number; readonly turn: number; readonly head: number; readonly fists: readonly [Pt, Pt]; readonly feet: readonly [number, number] };
/** At rest, by how many thirds of his health are gone. */
const STANDS: readonly [Stand, Stand, Stand] = [
  { hips: [14, 50, 0], back: .56, chest: .5, turn: -.62, head: -.72, fists: [[-42, 23, 16], [2, 21, 26]], feet: [-17, 24] },
  { hips: [10, 56, 0], back: .3, chest: .22, turn: -.7, head: -.34, fists: [[-44, 72, 20], [-14, 62, 32]], feet: [-22, 27] },
  { hips: [4, 61, 0], back: -.02, chest: -.05, turn: -.5, head: .03, fists: [[-53, 118, 16], [40, 122, 12]], feet: [-25, 28] },
];
/** Drawn back for his blow, and as it lands: a jab with the near fist, a hook with the far one, both down from over his head. */
const DRAWN: readonly [Stand, Stand, Stand] = [
  { hips: [20, 50, 0], back: .44, chest: .42, turn: -.3, head: -.6, fists: [[-8, 58, 20], [6, 34, 28]], feet: [-17, 26] },
  { hips: [16, 55, 0], back: .16, chest: .1, turn: -.1, head: -.2, fists: [[-34, 86, 22], [54, 78, -6]], feet: [-22, 30] },
  { hips: [10, 61, 0], back: -.16, chest: -.18, turn: -.42, head: .2, fists: [[-6, 148, 12], [16, 150, 4]], feet: [-25, 31] },
];
const LANDED: readonly [Stand, Stand, Stand] = [
  { hips: [0, 49, 0], back: .62, chest: .4, turn: -.95, head: -.8, fists: [[-88, 78, 14], [8, 44, 24]], feet: [-34, 28] },
  { hips: [0, 52, 0], back: .38, chest: .3, turn: -1.3, head: -.5, fists: [[-30, 60, 26], [-84, 84, 8]], feet: [-34, 26] },
  { hips: [-4, 52, 0], back: .6, chest: .5, turn: -.6, head: -.6, fists: [[-88, 56, 16], [-78, 60, 2]], feet: [-36, 24] },
];
/** Down: on his knees, with his head on the ground before him. */
const DOWN: Stand = { hips: [22, 27, 0], back: 1.02, chest: .5, turn: -.7, head: -.3, fists: [[-52, 9, 24], [-2, 9, 34]], feet: [34, 48] };

const between = (a: Stand, b: Stand, t: number): Stand => ({
  hips: blend(a.hips, b.hips, t), back: mix(a.back, b.back, t), chest: mix(a.chest, b.chest, t), turn: mix(a.turn, b.turn, t), head: mix(a.head, b.head, t),
  fists: [blend(a.fists[0], b.fists[0], t), blend(a.fists[1], b.fists[1], t)], feet: [mix(a.feet[0], b.feet[0], t), mix(a.feet[1], b.feet[1], t)],
});
/** The one of three at `s`, from 0 to 2. */
const of = (all: readonly [Stand, Stand, Stand], s: number): Stand => (s < 1 ? between(all[0], all[1], s) : between(all[1], all[2], s-1));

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

function torso(p: T.Group): T.Group {
  // The tights come up over his belly to the belt.
  loft(p, DYE.tights, [[-13, 15, 13], [-6, 21, 17], [2, 22, 18], [12, 22, 19], [20, 23, 19]], .92, .01);
  const belt = group(p, 0, 13, 0);
  loft(belt, DYE.sash, [[-6, 23, 19.6], [-5, 24, 20.6], [5, 24.4, 21], [6, 23.4, 20]], .92, .012);
  // A round plate as big as his face, and two small ones: what he has been given for never going down.
  const front = group(belt, 0, 0, 19.6);
  rod(front, P.brass, [0, 0, 0], [0, 0, 3.4], 11.4, 11.4, 22); rod(front, DYE.plate, [0, 0, 1], [0, 0, 4.6], 9.8, 9.4, 22);
  plate(front, P.tomb, [[-4.6, -1.8], [-4.6, 2.6], [-2.8, 4.2], [3.4, 4.2], [4.8, 2.2], [4.8, -1], [3, -4.4], [-3, -4.4]], 4.6, .5, .1);
  for (const s of both) { const small = group(belt, s*17.4, 0, 13.6); small.rotation.y = s*.86; rod(small, P.brass, [0, 0, 0], [0, 0, 3], 5.6, 5.6, 14); rod(small, DYE.plate, [0, 0, 1], [0, 0, 3.6], 4.4, 4.4, 14); }
  // The end of the sash hangs down his near hip.
  loft(belt, DYE.sash, [[-32, 5.4, 1.2, -2, 1], [-20, 4.6, 1.6], [-4, 3.4, 2]], .7, .06, 1.6, 12).position.set(-16, 0, 15);

  const chest = group(p, 0, 20, 0);
  loft(chest, DYE.skin, [[-4, 22, 18], [4, 27, 20, 0, 1], [13, 33, 22, 0, 1], [21, 36, 21, 0, 0], [28, 33, 18, 0, -2], [34, 22, 14, 0, -2], [39, 11, 10, 0, 1]], .88, .006);
  // Slabs, the hump of his back, and what his neck has come to.
  for (const s of both) { egg(chest, DYE.skin, s*14, 19, 15.6, 14.5, 10, 7, s*.12); egg(chest, DYE.skin, s*18, 33, -2, 15, 8, 12, -s*.42); egg(chest, DYE.skin, s*24, 10, -9, 13, 17, 13); }
  egg(chest, DYE.skin, 0, 27, -13, 26, 15, 13);
  for (const y of [1, 7]) for (const s of both) egg(chest, DYE.skin, s*7.4, y, 18.6, 7, 3.4, 4);
  return chest;
}

/** A small head on all that: cropped, flat in the nose, with ears like cauliflowers and a moustache waxed out past his cheeks. */
function face(h: T.Group): void {
  rod(h, DYE.skin, [0, -9, -3], [0, 3, 0], 11.4, 10);
  loft(h, DYE.skin, [[-4, 5, 5.6, 0, 3], [-2, 8, 8.4, 0, 2], [3, 9.3, 9.6, 0, 1], [9, 8.6, 9.6], [14, 7.6, 8.8, 0, -.6], [17.4, 3, 4, 0, -1]], .86);
  loft(h, DYE.hair, [[9.4, 8.9, 9.4, 0, -1.4], [14, 8.2, 9.1, 0, -1], [18, 5, 6, 0, -1], [18.8, 1, 1, 0, -1]], .9);
  box(h, DYE.skin, 0, 8.7, 8.6, 14, 3, 4, 1.2); egg(h, DYE.skin, -.9, 5.2, 11, 2.9, 2.4, 2.6);
  for (const s of both) {
    egg(h, DYE.skin, s*9.7, 6, -.4, 2.1, 3.8, 3);
    egg(h, DYE.tape, s*3.7, 6.5, 9.8, 1.35, .8, .8);
    // Each side of it goes out, down and up again to a point.
    const line: Pt[] = [[0, 2.6, 12], [s*3.6, 1.9, 12], [s*7.4, .5, 10.8], [s*11, 1.5, 9.2], [s*13.4, 4.6, 8.2]], thick = [1.7, 2.3, 1.9, 1.2, .4];
    for (let i = 1; i < line.length; i++) rod(h, DYE.hair, line[i-1]!, line[i]!, thick[i-1]!, thick[i]!, 8);
  }
}

/** A fist as big as his head and half as big again, bound across the knuckles, with the end of the tape come loose. */
function fist(g: T.Group): void {
  box(g, DYE.tape, 0, 0, 0, 20, 21, 19, 5.6);
  for (let i = 0; i<4; i++) box(g, i%2 ? DYE.worn : DYE.tape, -7.6, 7.6-i*5.1, 1.6, 9.6, 4.9, 17.6, 1.9);
  rod(g, DYE.skin, [6, 6, 9], [-6.4, -1, 12.4], 3.6, 3.1, 8); egg(g, DYE.skin, -6.6, -1.2, 12.4, 3.3, 2.9, 2.9);
  for (const [a, b] of [[6, -.26], [-1, .1], [-7, -.14]] as const) { const turn = ring(g, DYE.worn, 2.6, a, 0, 10.2, .9, true); turn.scale.set(1, .95, 1); turn.rotation.y = b; }
  rod(g, DYE.tape, [8, -9, 4], [12, -20, 6], 1.7, 1.5, 5); rod(g, DYE.worn, [12, -20, 6], [9.4, -30, 7], 1.5, 1, 5);
}

export function prizefighter(key: string) {
  const root = new T.Group(), base = group(root, 0, -.5, 0);
  root.name = key;
  base.scale.setScalar(1/TALL);
  const body = group(base), chest = torso(body), head = group(chest, 0, 40, 5);
  head.name = 'crown'; face(head);
  const arms = both.map(() => {
    const sleeve = group(base), fore = group(base), hand = group(base);
    egg(sleeve, DYE.skin, 0, 1, 0, 14.4, 13, 14);
    loft(sleeve, DYE.skin, [[-2, 9, 9], [6, 13, 13], [14, 13.6, 13], [22, 10.4, 10.4], [ARM, 9, 9]], .92);
    egg(fore, DYE.skin, 0, 0, 0, 9.6, 9.4, 9.8);
    loft(fore, DYE.skin, [[-1, 9, 9], [6, 12.4, 11.6], [13, 11.6, 11], [ARM, 8, 8]], .92);
    // Bound from the middle of it down.
    loft(fore, DYE.tape, [[13.4, 11.2, 11], [15, 12, 11.8], [21, 10.6, 10.4], [ARM+1, 9.4, 9.2]], .94);
    for (const y of [16, 20.6, 25]) { const turn = ring(fore, DYE.worn, 0, y, 0, 11.7-(y-16)*.2, .8, true); turn.rotation.y = y%2 ? .14 : -.12; }
    fist(hand);
    return { sleeve, fore, hand };
  });
  const legs = both.map(() => {
    const thigh = group(base), shin = group(base), shoe = group(base);
    loft(thigh, DYE.tights, [[-3, 13, 13], [5, 15.4, 15], [15, 14, 13.6], [25, 11, 11.4], [LEG, 10, 10.6]], .9, .012);
    egg(shin, DYE.tights, 0, 0, 1, 10.4, 9.4, 10.6);
    loft(shin, DYE.tights, [[0, 9.6, 10], [8, 11.6, 11.4], [18, 9, 9], [LEG-3, 6.6, 6.8]], .9, .012);
    loft(shoe, P.shadow, [[0, 8, 8], [7, 8, 8.4], [14, 8.6, 8.8], [16, 8, 8.2]], .84); box(shoe, P.shadow, 0, -1, 5.6, 15, 8, 25, 3.4); box(shoe, P.tomb, 0, -5, 5.6, 15.6, 2.6, 26, .9);
    for (let i = 0; i<4; i++) rod(shoe, DYE.worn, [-3.8, 3.2+i*3.2, 9.4-i*.3], [3.8, 4+i*3.2, 9.4-i*.3], .6, .6, 5);
    return { thigh, shin, shoe };
  });
  const joints = [body, chest, head, ...arms.flatMap((a) => [a.sleeve, a.fore, a.hand]), ...legs.flatMap((l) => [l.thigh, l.shin, l.shoe])];

  /** How far up he stands now, and when that was. He gets up over a moment, and is there at once on a stage that stands still. */
  let stood = Number.NaN, at = 0;
  const stands = (t: number): number => {
    const f = asked.get('fists'), to = upAt(f !== undefined && 'at' in f ? f.at : 0), by = t-at;
    stood = Number.isNaN(stood) || t === 0 || by < 0 || by > 1 ? to : stood+(to-stood)*(1-Math.exp(-by*5));
    at = t;
    return stood;
  };
  /** `a`: into his blow, -1 drawn back for it to 1 as it lands; `h`: into being hit. */
  function pose(move: Move, t: number, a = +(move === 'attack'), h = +(move === 'hit'), _trick: unknown = null, steps: Steps | null = null): void {
    const s = stands(t), down = move === 'defeat';
    let one = down ? DOWN : of(STANDS, s);
    if (!down && a !== 0) one = between(one, of(a < 0 ? DRAWN : LANDED, s), move === 'recover' ? .3 : Math.min(1.1, Math.abs(a)));
    const breath = down ? 0 : Math.sin(t*1.9), k = bent(a), knocked = down ? 0 : h;
    // He takes a blow on his chest, and his heels stay where they are.
    body.position.set(one.hips[0]+7*knocked, one.hips[1]+.7*breath-2*knocked, one.hips[2]);
    body.rotation.set(.04, one.turn, one.back-.2*knocked, 'ZXY');
    chest.rotation.set(0, 0, one.chest-.22*knocked+.012*breath);
    chest.scale.set(1+.012*breath, 1, 1+.02*breath);
    head.rotation.set(.1, -.16, one.head-.32*knocked, 'ZXY');
    body.updateMatrix(); chest.updateMatrix();
    const on = (x: number, y: number, z: number): Pt => v([x, y, z]).applyMatrix4(chest.matrix).applyMatrix4(body.matrix).toArray();
    arms.forEach(({ sleeve, fore, hand }, i) => {
      const side = both[i]!, shoulder = on(side*32, 27, -1), [x, y, z] = one.fists[i]!;
      // His fists swing a little where they hang, and circle once they are up.
      const loose = down ? 0 : 1-Math.min(1, Math.abs(a)), wrist: Pt = [x+(1.6*Math.sin(t*1.3+i*2)+1.2*s*Math.cos(t*2.4+i*2.2))*loose+16*knocked, y+(.5*breath+1.4*s*Math.sin(t*2.4+i*2.2))*loose+9*knocked, z];
      // An arm goes no further than it is long.
      const far = v(wrist).sub(v(shoulder)), most = ARM*2-1; if (far.length() > most) v(shoulder).add(far.setLength(most)).toArray().forEach((n, j) => { wrist[j] = n; });
      const elbow = bend(shoulder, wrist, ARM, down ? [side*4, 10, 4] : [side < 0 ? 3 : 7, -9+5*(1-s/2), side < 0 ? 4 : -4]);
      lay(sleeve, shoulder, elbow, ARM); lay(fore, elbow, wrist, ARM);
      const out = v(wrist).sub(v(elbow));
      hand.position.set(...v(wrist).addScaledVector(out.normalize(), 7).toArray());
      hand.rotation.set(0, -.3, Math.atan2(out.y, out.x)+Math.PI);
    });
    const kick = steps === null ? null : { ...steps };
    legs.forEach(({ thigh, shin, shoe }, i) => {
      const side = both[i]!, foot: Pt = [one.feet[i]!, 9, side < 0 ? 12 : -10], hip = v([side*11, -4, 0]).applyMatrix4(body.matrix).toArray();
      const goes = kick === null ? [0, 0, 0] as Pt : treads(kick, side, foot);
      const knee = down ? [hip[0]-24, 10, hip[2]] as Pt : bend(hip, [foot[0]+3, foot[1]+4, foot[2]], LEG, [-1, .1, side < 0 ? .3 : .1]);
      knee[0] += goes[0]; knee[1] += goes[1];
      lay(thigh, hip, knee, LEG); lay(shin, knee, [foot[0]+3, foot[1]+4, foot[2]], LEG);
      shoe.position.set(...foot); if (down) shoe.position.y = 8;
      shoe.rotation.set(down ? 1.1 : 0, side < 0 ? -1.12 : -.62, 0, 'YXZ');
    });
    base.rotation.z = -.05*knocked; base.position.x = .016*k*-1;
  }
  const animate = (t: number, a: number, h: number): void => pose('idle', t, a, h);
  animate(0, 0, 0);
  weather(base, TALL, -30);
  batches(base, joints, true);
  // His place is the height he stands at once he is up, however he stands now.
  const rest = new T.Box3(new T.Vector3(-.5, -.5, -.3), new T.Vector3(.5, .5, .3));
  return { root, animate, pose, rest };
}
