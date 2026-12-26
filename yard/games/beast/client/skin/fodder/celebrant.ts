import * as THREE from 'three';
import { Forge, V, dice, step } from '../big/forge.ts';
import { drill, like, type Now } from '../drill.ts';
import { swell } from '../foe-pose.ts';
import type { Build, Piece } from '../kit.ts';
import { BONES, type Hold, type Pose, man, toward } from '../man.ts';
import { MADE, MOUTH, PAIL, TIP, celebrantShapes, drop, smooth } from './celebrant_shapes.ts';
import { Clock, Penned } from './nap.ts';
import { Robe, knot } from './robe.ts';

// The Celebrant (2026-12-26, after SCP-2317's page: https://scp-wiki.wikidot.com/scp-2317). He is calm and exact and a little
// absurd: he has been told what to do with the sprinkler and how often, and does it to whoever is before him. His bones are the
// trained man's (../man.ts) and so is his drill (../drill.ts); what is his own is here: the dip into the pail, the throw, how he
// minds the pail in a fight and his skirts in a fright.
const { sin, cos, min, max, abs, PI } = Math;

const TURN = .6;

// ---- how he stands -----------------------------------------------------------------------------------------------------

/** His hand on the staff, and the other on the bow of the pail. */
const STAFF: Hold = [0, 0, 0, 0, .5, .87, 1, 0, 0], BOW = [-.30, .25, .92, 0, -1, .2] as const;
/** As he was shaped: his arms out from him, so that each part has its own light. */
const SHAPED: Pose = {
  hips: [0, 52.6, 0], pelvis: [0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], feet: [[-5.6, 0, 0, 0, 0], [5.6, 0, 0, 0, 0]], tool: [-34, 12, 18, 0, 0, 0],
  hands: [[-32.4, -8.4, 3, -.6, -.79, .1, .79, -.6, 0], [32.4, -8.4, 3, .6, -.79, .1, -.79, -.6, 0]], free: [1, 1], elbows: [[-.3, -.2, -1], [.3, -.2, -1]], knees: [[-.1, 0, 1], [.1, 0, 1]],
};
const WAITS: Pose = {
  hips: [0, 52.4, 0], pelvis: [0, 0, 0], chest: [-.02, 0, 0], head: [.05, -.10, 0], feet: [[-5.4, 0, 0, -.24, 0], [5.6, -1.5, 0, .26, 0]], tool: [-14, 5, 13, .20, -.15, .26],
  hands: [[-14, 5, 13, 0, .3, .95, 1, 0, 0], [8, 2.5, 14, ...BOW]], free: [0, 1], elbows: [[-.8, -.5, -.5], [.9, -.45, -.4]], knees: [[-.1, 0, 1], [.1, 0, 1]],
};
/** The other of two: the sprinkler upright before his chest, the pail lower and out at his side. */
const OTHER: Pose = like(WAITS, { head: [.04, .06, .03], feet: [[-6, -1.5, 0, -.30, 0], [5.4, .5, 0, .16, 0]], tool: [-9.5, 7, 14.5, .10, .1, .06], hands: [WAITS.hands[0], [12.5, -1, 12, ...BOW]] });
/** The ball turned down over the pail, and in it. */
const OVER: Pose = like(WAITS, { chest: [.05, .05, 0], head: [.30, .14, .04], tool: [-10, 20, 15.8, .10, 0, -2.42], elbows: [[-1, .35, -.2], [.9, -.45, -.4]], hands: [WAITS.hands[0], [4.5, 1.5, 13.4, ...BOW]] });
const DIPS: Pose = like(OVER, { chest: [.08, .05, 0], tool: [-6, 9.2, 15.6, .06, 0, -2.52] });
/** Up behind his shoulder with it, all of him leaning away. */
const DRAWS: Pose = like(WAITS, {
  hips: [3.5, 51.4, -3], pelvis: [0, -.08, 0], chest: [-.13, -.10, -.12], head: [.06, -.14, .10], feet: [[-9, 7, 0, -.35, 0], [7.5, -6, 0, .30, 0]],
  tool: [-19, 30.5, -1, -.50, 0, .84], elbows: [[-1, -.15, .25], [.9, -.45, -.4]], hands: [WAITS.hands[0], [10, 1, 13, ...BOW]],
});
/** And out over him at the length of his arm, the pail swung back. */
const FLINGS: Pose = like(WAITS, {
  hips: [-7, 48.6, 7], pelvis: [.06, .16, .03], chest: [.24, .26, .13], head: [-.10, -.32, -.10], feet: [[-14, 15, 0, -.40, 0], [8, -10, 0, .30, .40]],
  tool: [-21, 13, 22, 1.42, -.38, .22], elbows: [[-.6, -.9, -.2], [1, -.2, -.6]], hands: [WAITS.hands[0], [15, -2, 5, .1, -.1, .98, 0, -1, -.1]],
});
/** The next one from the other side of him, so that no two in a row are alike. */
const CROSSES: Pose = like(FLINGS, { hips: [-6, 48.6, 7], pelvis: [.06, .05, .03], chest: [.22, -.02, .10], head: [-.10, -.16, -.08], tool: [-11, 17, 25, 1.30, .12, -.20] });
/** Both arms round the pail. */
const HUGS: Pose = like(WAITS, {
  hips: [5, 48.6, -8], pelvis: [.05, -.10, 0], chest: [.26, -.10, .08], head: [.30, .06, .12], feet: [[-6, 9, 0, -.2, 0], [9, -12, 0, .3, .2]],
  tool: [-7.5, 5.5, 18.5, -.02, .3, .62], elbows: [[-1, -.35, .1], [1, -.35, .1]], hands: [WAITS.hands[0], [6, -1.5, 18.5, -.85, .15, .4, -.2, .5, -.9]],
});
/** Pail and sprinkler in one hand before him, his skirts in the other. */
const FLEES: Pose = like(WAITS, { chest: [.06, 0, 0], head: [-.06, 0, 0], tool: [-11, 14, 17, .42, 0, .12], elbows: [[-1, -.35, -.3], [.9, .1, -.8]], hands: [WAITS.hands[0], [13, -6, 9.5, -.15, -.45, .88, -1, 0, 0]] });
/** The ball up over the bars. */
const LIFTS: Pose = like(WAITS, { chest: [-.05, .10, 0], head: [-.10, -.12, .05], feet: [[-4.6, 0, 0, -.20, 0], [4.8, 0, 0, .20, 0]], tool: [-15.5, 26, 12, .55, -.35, .30], elbows: [[-1, -.5, .1], [.9, -.45, -.4]] });
/** On his heels, as one sits who has to be up again in a moment. */
const SITS: Partial<Pose> = { hips: [0, 15, -8], feet: [[-6.5, -28.8, 5.7, 0, 2.7], [6.5, -28.8, 5.7, 0, 2.7]], knees: [[-.2, .4, 1], [.2, .4, 1]], tool: [-7.4, 6.5, 12.6, -.10, .1, .52], hands: [WAITS.hands[0], [7.2, 6, 12.6, -.55, .1, .7, -.8, .2, -.5]] };

/** Seconds from one dip to the next, and what happens in them: over the pail, in, out again, and back when it has done dripping. */
const LAP = 8.2, DIP = { over: [.5, 1.15], down: [1.15, 1.5], up: [2.15, 2.55], back: [4.1, 4.8] } as const;

/**
 * Seconds from one sprinkle to the next as they land, at Normal: the page's own number (client/beats.tsx), said here a second time so
 * that his arm is out as each of them lands. Change the two together.
 */
const APART = .17;
/** How long before it lands the stage has the first of them set out (packages/shell/src/stage/weight.ts `ACT_LEAD`), in seconds. */
const SETS_OUT = .105;
/**
 * When each sprinkle lands. He throws from his place, and there the stage tells a blow by next to nothing: about a tenth as the first is on
 * its way, and .45 without a break from the moment the second lands till one more could have after the last (read off the page, 2026-12-26).
 * So the first is known by its setting out, the second by its landing, and the rest are counted from there for as long as he is held in it.
 */
class Sprinkles {
  /** How many have landed or are on their way, and seconds since the last of them landed, below 0 before it. */
  many = 0;
  since = 9;
  private apart = APART; private off = 9; private kept = false;
  at(blow: number, dt: number): void {
    this.since += dt;
    this.off = blow > .02 ? 0 : this.off + dt;
    if (blow > .02 && this.many === 0) { this.many = 1; this.since = -SETS_OUT; this.kept = false; this.apart = APART; }
    if (this.many === 0) return;
    if (blow > .4 && !this.kept) { this.kept = true; if (this.since > .06) { this.apart = max(.1, min(.34, this.since)); this.many++; this.since = 0; } }
    else if (blow > .4 && this.since >= this.apart) { this.since -= this.apart; this.many++; }
    if (this.off > .25) this.many = 0;
  }
  /** How far his arm is out, 1 as one lands; it is drawn halfway back for the next. */
  get out(): number {
    if (this.many === 0) return 0;
    const back = step(.055, .115, this.since), next = this.kept ? step(this.apart - .055, this.apart, this.since) : 0;
    return max(step(-.075, .005, this.since) * (1 - back), next);
  }
  /** How far he is in it at all. */
  get goes(): number { return this.many === 0 ? 0 : (this.many === 1 ? step(-SETS_OUT, -.05, this.since) : 1) * (1 - step(.30, .55, this.since)); }
}

const soft = (t: number, [from, to]: readonly [number, number]): number => step(from, to, t);

// ---- the water he throws -----------------------------------------------------------------------------------------------------

const DROPS = 90, WAY = 8;
/** Drops in the room about him, each on its own way till it lands. */
class Drops {
  readonly mesh: THREE.InstancedMesh;
  private readonly all = new Float32Array(DROPS * WAY);
  private next = 0;
  private readonly m = new THREE.Matrix4(); private readonly q = new THREE.Quaternion(); private readonly way = V(); private readonly at = V(); private readonly size = V();
  constructor(material: THREE.Material) {
    this.mesh = new THREE.InstancedMesh(drop(), material, DROPS);
    this.mesh.frustumCulled = false;
    this.mesh.getVertexPosition = (_k, to) => to.set(0, 50, 0);
    this.none();
  }
  none(): void { this.all.fill(0); this.shows(); }
  /** From a place, so fast, so large, and for so many seconds; `far`: how far to the left it is stopped by whoever stands there. */
  goes(from: THREE.Vector3, vx: number, vy: number, vz: number, size: number, life: number, far = -999): void { this.all.set([from.x, from.y, from.z, vx, vy, vz, size, life], this.next * WAY); this.far[this.next] = far; this.next = (this.next + 1) % DROPS; }
  private readonly far = new Float32Array(DROPS);
  step(dt: number): void {
    const { all } = this;
    for (let k = 0, o = 0; k < DROPS; k++, o += WAY) {
      if (all[o + 7]! <= 0) continue;
      all[o + 7]! -= dt; all[o + 4]! -= 620 * dt;
      for (let c = 0; c < 3; c++) all[o + c]! += all[o + 3 + c]! * dt;
      if (all[o]! < this.far[k]!) { this.far[k] = -999; all[o + 3] = 60 + 110 * (k * .618 % 1); all[o + 4] = 190 * (k * .377 % 1) - 30; all[o + 5] = 90 * (k * .271 % 1); all[o + 6]! *= .72; all[o + 7] = .26; }
      if (all[o + 1]! < .8) all[o + 7] = 0;
    }
    this.shows();
  }
  private shows(): void {
    const { all, m, q, way, at, size } = this;
    for (let k = 0, o = 0; k < DROPS; k++, o += WAY) {
      const live = all[o + 7]! > 0, r = live ? all[o + 6]! * min(1, all[o + 7]! * 12) : 0;
      way.set(all[o + 3]!, all[o + 4]!, all[o + 5]!); const fast = way.length();
      if (fast > 0) q.setFromUnitVectors(X, way.divideScalar(fast)); else q.identity();
      m.compose(at.set(all[o]!, all[o + 1]!, all[o + 2]!), q, size.set(r * (1 + min(2.6, fast / 260)), r, r));
      this.mesh.setMatrixAt(k, m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
const X = V(1, 0, 0), Y = V(0, 1, 0);
/** How many drops go at once. */
const FAN = 20;
/** How far before him the Beast stands, in his own measure: he throws from his place in the row, near or far. Where there is no Beast, an arm's length or two. */
function toHim(body: THREE.Object3D): number {
  let room = body; while (room.parent !== null) room = room.parent;
  let him: THREE.Object3D | null = null; room.traverse(o => { if (him === null && (o.name === 'hero' || o.name.startsWith('hero/'))) him = o; });
  if (him === null) return 112;
  const { elements: b } = body.matrixWorld, { elements: a } = (him as THREE.Object3D).matrixWorld;
  return max(70, min(420, (b[12]! - a[12]!) / (Math.hypot(b[4]!, b[5]!, b[6]!) || 1) - 34));
}

// ---- him ---------------------------------------------------------------------------------------------------------------------

export const celebrant: Build = kit => {
  const { mood, body } = kit, who = kit.who % 2, him = man(kit, TURN), rest = who === 0 ? WAITS : OTHER;
  him.stand(SHAPED);
  const water_ = { value: new THREE.Vector2(0, 0) }, skin_ = { value: new THREE.Color(who === 0 ? 0xe6bb9c : 0x9c6a4a) };
  const it = new Forge(kit, 'the celebrant', TURN, { ...MADE, uniforms: { water_, skin_ } });
  const bones = new Map<Piece, THREE.Bone>(), hung = (): THREE.Bone => it.bone([0, 0, 0], him.stage as unknown as THREE.Bone);
  for (const p of [him.chest, him.head, him.tool, ...him.thighs, ...him.shins, ...him.feet, ...him.arms, ...him.fores, ...him.hands]) bones.set(p, it.bone([0, 0, 0], p as unknown as THREE.Bone));
  const robe = new Robe(hung, smooth), bells = [hung(), hung()], pail = hung(), slack = bells.map(() => ({ o: V(), was: V() }));
  /** Has the mouth of a sleeve hang from his wrist: the cloth of it rests on the arm, and the rest is under that. */
  const at = V(), way = V(), down = V(), one = V(1, 1, 1);
  const sleeve = (k: number, dt: number): void => {
    const fore = him.fores[k]!, { o } = slack[k]!;
    way.set(0, -1, 0).applyQuaternion(fore.quaternion);
    down.set(0, -1, 0).addScaledVector(way, way.y); down.multiplyScalar(5.2).addScaledVector(way, -3.4 * max(0, way.y));
    o.lerp(down, dt < 0 ? 0 : dt === 0 ? 1 : 1 - Math.exp(-dt * 13));
    bells[k]!.matrix.compose(at.copy(fore.position).addScaledVector(way, (MOUTH - BONES.arm) * fore.scale.y).add(o), fore.quaternion, one);
    bells[k]!.matrixWorldNeedsUpdate = true;
  };
  for (const b of bells) b.matrixAutoUpdate = false;
  sleeve(0, -1); sleeve(1, -1);
  pail.position.set(34, 72, 20);
  him.stage.updateMatrixWorld(true);
  if (it.first) celebrantShapes(it, { him, on: p => bones.get(p)!, robe, bells, pail });
  it.material.side = THREE.DoubleSide;
  it.finish(56, [[-18, 0, -14], [18, 106.6, 15]]);
  it.upright(kit);
  kit.face(him.head);
  kit.reaches(-72);

  const drops = new Drops(it.material), asShaped = new THREE.Matrix4().multiplyMatrices(him.pelvis.matrix, him.chest.matrix).invert(), chest = new THREE.Matrix4(), throws = dice(31 + who);
  body.add(drops.mesh);
  const clock = new Clock(), pen = new Penned(), sprinkles = new Sprinkles(), sway = new THREE.Quaternion(), plain = new THREE.Quaternion(), air = V(), toe = V(), ball = V(), hold = V(), hugs = V(), bob = V(), fell = V(), up = V(), right = V(), ahead = V(), basis = new THREE.Matrix4();
  let was = 0, dt = 0, t = 0, dips = 0, rests = 0, thrown = 0, caged = 0, sleeps = 0, idle = 0, drips = 0, slops = 0, sent = 0, thrown_ = 0, hung_ = false, lap = 0, away = 112;

  /** What he does of his own accord, over what his drill has him do. */
  const own = (p: Pose, { time, attack, hit, ready, down: penned, runs }: Now): Pose => {
    const now = clock.at(time); dt = max(0, min(.1, now - was)); was = now; t = time === 0 ? 0 : now + who * 4.3;
    sleeps = kit.stands('sleeps', time);
    caged = max(penned, pen.now(kit.stands('penned', time), mood.flees));
    const blow = max(0, attack) * (1 - min(1, 4 * max(0, -mood.flees)));
    if (time > 0) sprinkles.at(blow, dt); else sprinkles.many = 0;
    // One he brings to somebody is told whole.
    const brought = step(.5, .95, blow);
    thrown = time === 0 ? blow : max(sprinkles.goes, brought);
    const draws = max(ready, step(0, -.5, attack));
    idle = (1 - ready) * (1 - sleeps) * (1 - caged) * (1 - max(thrown, draws)) * (1 - runs) * (1 - kit.stands('shoves', time)) * (1 - min(1, hit * 2)) * (1 - min(1, abs(mood.goes) * 2)) * Number(time > 0);
    // Called away from the pail he first has the ball out of it, and then does what he is called to.
    rests = idle > .8 ? rests + dt : dips < .05 ? who * 4.3 + .1 : rests; lap = rests % LAP;
    dips = time === 0 ? 0 : dips + (Number(idle > .8) - dips) * (1 - Math.exp(-dt * 20));
    // Walking over for a blow his feet are the drill's.
    const walks = min(1, max(0, abs(mood.goes) - .3) / .9), over = (a: Pose, b: Pose, k: number): Pose => { const q = toward(a, b, k); return walks < .01 ? q : like(q, { hips: [q.hips[0], q.hips[1] + (a.hips[1] - q.hips[1]) * walks, q.hips[2]], feet: toward(q, a, walks).feet, knees: a.knees }); };
    const over_ = soft(lap, DIP.over) * (1 - soft(lap, DIP.back)) * dips;
    if (over_ > .001) {
      p = toward(p, OVER, over_);
      p = toward(p, DIPS, soft(lap, DIP.down) * (1 - soft(lap, DIP.up)) * dips);
      // Three small shakes over the pail, no more and no fewer.
      const shakes = swell(lap, 2.6, 3.0, 3.6) * sin((lap - 2.6) * 2 * PI * 3) * dips;
      if (abs(shakes) > .001) p = like(p, { tool: [p.tool[0], p.tool[1] + .9 * shakes, p.tool[2], p.tool[3], p.tool[4], p.tool[5] + .07 * shakes] });
    }
    if (caged > penned) p = toward(p, shakesOut(time), caged);
    p = over(p, DRAWS, draws * (1 - over_) ** 2);
    if (thrown < .001) return p;
    const flings = sprinkles.many % 2 === 0 ? CROSSES : FLINGS;
    return over(p, time === 0 ? FLINGS : toward(flings, DRAWS, (1 - max(brought, sprinkles.out)) * (sprinkles.many === 1 && sprinkles.since < 0 ? 1 : .62)), thrown);
  };
  /** Behind bars he goes on with it, and leaves nobody out. */
  const shakesOut = (time: number): Pose => {
    const lap = (time + who * 1.4) % 3.1, high = soft(lap, [.3, .75]) * (1 - soft(lap, [2.0, 2.5])), flicks = swell(lap, .75, 1.0, 2.0) * sin((lap - .75) * 2 * PI * 2.4), p = toward(like(rest, { feet: LIFTS.feet }), LIFTS, high);
    return like(p, { tool: [p.tool[0], p.tool[1], p.tool[2], p.tool[3] + .46 * flicks, p.tool[4], p.tool[5]] });
  };

  drill(kit, him, { easy: rest, ready: rest, blow: rest, hit: HUGS, runs: FLEES, caged: shakesOut, grips: [STAFF, null], before: 'braced', calm: .55, sleeps: SITS, own }, ({ time, hit, ready, runs }) => {
    const still = time === 0;
    // He leans by his own bones and not by the stage's (`upright`): only how he is turned is left of what it does.
    sway.copy(body.quaternion).multiply(him.stage.quaternion);
    him.stage.quaternion.copy(plain.setFromAxisAngle(Y, -body.rotation.y)).multiply(sway);
    drops.mesh.quaternion.copy(plain);
    sleeve(0, still ? 0 : dt); sleeve(1, still ? 0 : dt);

    // ---- the pail, on its bow from whatever hand has it
    const [hand, other] = [him.hands[1].position, him.hands[0].position], hug = min(1, hit * 1.7) * (1 - sleeps);
    hold.copy(hand).lerp(at.copy(other).add(way.set(0, -2.4, .6)), step(.05, .5, runs));
    chest.multiplyMatrices(him.pelvis.matrix, him.chest.matrix);
    if (still || !hung_) { fell.set(0, 0, 0); bob.copy(hold).y -= 11; hung_ = true; } else {
      // A weight on a string: it lags as he goes, and swings out.
      fell.y -= 900 * dt; fell.multiplyScalar(Math.exp(-dt * 4)); up.copy(bob); bob.addScaledVector(fell, dt).sub(hold).setLength(11); bob.y = min(bob.y, -6.5); bob.setLength(11).add(hold);
      if (dt > 0) fell.copy(bob).sub(up).divideScalar(dt).clampLength(0, 260);
    }
    up.copy(hold).sub(bob).normalize();
    if (hug > 0) { hugs.set(.6, 15, 14.6).applyMatrix4(chest); hold.lerp(hugs, hug); up.lerp(way.set(-.24 * sin(hit * 9), 1, .30).transformDirection(chest), hug).normalize(); }
    if (sleeps > 0) { hold.lerp(hugs.set(.5, 34, 5.6), sleeps); up.lerp(way.set(.04, 1, .05), sleeps).normalize(); }
    right.set(1, 0, 0).transformDirection(chest); right.y = 0; right.addScaledVector(up, -right.dot(up)).normalize(); ahead.crossVectors(right, up);
    pail.quaternion.setFromRotationMatrix(basis.makeBasis(right, up, ahead)); pail.position.copy(hold);

    // ---- his skirts, over his legs and in the wind he makes
    robe.clear();
    for (const k of [0, 1] as const) {
      const [thigh, shin, foot] = [him.thighs[k].position, him.shins[k].position, him.feet[k]];
      robe.lay(thigh, shin, 8.2, 7.4); robe.lay(shin, foot.position, 7.2, 6.4); robe.lay(foot.position, toe.set(0, -2.2, 8.5).applyQuaternion(foot.quaternion).add(foot.position), 4.6, 3.8);
    }
    robe.lay(at.copy(him.thighs[0].position).add(way.set(1.6, 2, 0)), down.copy(him.thighs[1].position).add(way.set(-1.6, 2, 0)), 9, 9);
    const held = step(.1, .7, runs) * .7;
    if (held > .01) for (const [i, x, y, z] of [[0, -3, -1.5, 1.5], [1, -.8, -.6, .6], [2, 1.2, -1.2, -1.6]] as const) robe.grips(knot(i, 3), hand.x + x, hand.y + y, hand.z + z, held);
    const goes = still ? 0 : 100 * mood.goes - 240 * mood.flees;
    air.set(-goes, 0, 0).applyQuaternion(plain.copy(sway).invert());
    robe.step(still ? 1 / 60 : dt, chest.multiply(asShaped), air, him.pelvis.rotation.y, sleeps > .5, still);

    // ---- the water
    water_.value.set(1, t % 600);
    if (still) { drops.none(); drips = slops = sent = 0; return; }
    // The ball, and then the pail, as they are in the room about him.
    ball.set(0, TIP, 0).applyQuaternion(him.tool.quaternion).add(him.tool.position).applyMatrix4(chest.multiplyMatrices(him.pelvis.matrix, him.chest.matrix)).applyQuaternion(sway);
    const wet = idle * step(2.2, 2.4, lap) * (1 - step(4.0, 4.6, lap)) + ready * (1 - thrown) * .7;
    drips -= dt * wet * 3.4;
    if (drips < 0 && wet > .1) { drips += .8 + .5 * throws(); drops.goes(at.copy(ball).add(way.set(0, -3, 0)), 0, -20, 0, .95, 1); }
    // As one lands the water leaves the ball, all of it his way: a fan of it, the first highest. The first goes a little before, as it has the way to go.
    if (sprinkles.many !== thrown_) { thrown_ = sprinkles.many; sent = 0; if (thrown_ === 1) away = toHim(body); }
    if (thrown_ > 0) for (const all = min(FAN, Math.ceil((sprinkles.since + (thrown_ === 1 ? .045 : .005)) / .035 * FAN)); sent < all; sent++) {
      const takes = (.075 + .05 * throws()) * (.5 + away / 220), high = 82 - 50 * (sent / FAN) + 20 * (throws() - .5), far = away - 16 * throws();
      drops.goes(at.copy(ball).add(way.set(6 * (throws() - .5), 6 * (throws() - .5), 3)), (-far - ball.x) / takes, (high - ball.y) / takes + 310 * takes, 60 * (throws() - .5), 1.0 + 1.1 * throws(), .5, -far);
    }
    if (caged > .5 && mood.flees === 0) { const u = (time + who * 1.4) % 3.1; if (u > .85 && u < 1.9 && sin((u - .75) * 2 * PI * 2.4) > .7 && drips < .5) { drips = .9; for (let k = 0; k < 3; k++) drops.goes(ball, -190 * (.4 + throws()), 70 * throws(), 60 * throws(), .8 + .4 * throws(), .8); } drips -= dt * 4 * Number(drips > .5); }
    if (hit > .6 && slops === 0) {
      slops = 1; at.set(0, PAIL.rim, 0).applyQuaternion(pail.quaternion).add(pail.position).applyQuaternion(sway);
      for (let k = 0; k < 13; k++) drops.goes(way.copy(at).add(down.set(8 * (throws() - .5), 1, 3)), 190 * (throws() - .42), 130 + 150 * throws(), 60 * throws(), .8 + .9 * throws(), 1.2);
    } else if (hit < .1) slops = 0;
    drops.step(dt);
  });
};
