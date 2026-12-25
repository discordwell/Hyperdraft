import * as THREE from 'three';
import { ARCH, HAND, type Fire457, fireNow, handBurns, holdsFire } from './fire-now.ts';
import { GONE, type Giant } from './scp_2317.ts';
import { FURNACE_COMES, FURNACE_OPENS, FURNACE_SHUTS } from '../unlocks.ts';
import { Bend } from './big/bend.ts';
import { Forge, V } from './big/forge.ts';
import { FIRE, type Heat, JOINTS, PLACE, Ribbon, SKIN, burning, flames, hand, ribbons, sheet, smokes } from './big/scp_457.ts';

// SCP-457 in the Doorman's furnace (2026-12-24, after the painter's pictures of him): how he stands there, takes what burns, leans
// out and strikes, and goes out. His shapes and the furnace's are big/scp_457.ts's. What he has burned is what he is made of: with
// nothing he is thin and dull, and with a fire in him he is broad and bright, and fills the arch. The page's card stands on the
// tips of his two fingers (../furnace.tsx), so those are in one place however big he is.
//
// He is drawn in the arch's own measure, across from its middle and up from its foot.

const { sin, cos, PI, min, max, hypot, exp } = Math;

const step = (from: number, to: number, x: number): number => { const k = min(1, max(0, (x - from) / (to - from))); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const tint = (hex: number): readonly [number, number, number] => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };

/** How big he is once he has burned anything at all. */
const FIRST = .42;
const sized = (fed: number): number => (fed <= 0 ? 0 : FIRST + (1 - FIRST) * min(1, fed));
/** What he is with nothing in him, with a first card, and with all the arch holds: how tall, how broad, and where he stands across it. */
const GROWS = [[.78, .82, -24], [.94, 1, -11], [1.10, 1.26, 3]] as const;
const grown = (big: number, k: 0 | 1 | 2): number => (big < FIRST ? mix(GROWS[0][k], GROWS[1][k], max(-.12, big / FIRST)) : mix(GROWS[1][k], GROWS[2][k], (big - FIRST) / (1 - FIRST)));

/** The tips of his fingers. */
const TIPS = [(HAND.x - .5) * ARCH.w, (1 - HAND.y) * ARCH.h, -20] as const;
/** How far he comes out of the arch to strike, how far he bends out of his hips, and how far his hand goes then. */
const COMES = 118, LEANS = .46, REACHES = 61;

/** His light on the floor before him, gone at its edge. */
function pool(): THREE.BufferGeometry {
  const g = new THREE.RingGeometry(0, 1, 48, 8), at = g.getAttribute('position'), [r, green, b] = tint(0xffb53a), colours: number[] = [];
  for (let i = 0; i < at.count; i++) { const k = max(0, 1 - hypot(at.getX(i), at.getY(i))) ** 1.4; colours.push(r * k, green * k, b * k); }
  return g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
}

/** When it comes up and its door swings open, how soon he goes out once it is over and when the door falls shut on him, how long he takes to swell, and his blow, in seconds. */
const inSeconds = (x: { readonly after: number; readonly ms: number }) => ({ after: x.after / 1000, takes: x.ms / 1000 }), RISES = inSeconds(FURNACE_COMES), OPENS = inSeconds(FURNACE_OPENS), SHUTS = inSeconds(FURNACE_SHUTS), GOES_OUT = FURNACE_SHUTS.out / 1000, SWELLS = .6, STRIKES = 1.0;

/** He and his furnace, as `now` says he is there. */
export function makeFire(key: string, now: () => Fire457 | null = fireNow): Giant {
  const root = new THREE.Group(), all = new THREE.Group(), heat: Heat = { fire: { value: new THREE.Vector4(0, 0, 1, 0) }, clock_: { value: 0 } };
  root.name = key;
  root.add(all);
  const { it: body, bones: { house, door, wheel, stands, man } } = burning(all, heat), { hips, chest, neck, head, hair, lids, arms, legs, tails, tie } = man, J = JOINTS;
  all.scale.setScalar(1 / (ARCH.h * .92));
  all.position.y = -.53 / .92;
  // The hand the card stands on: the tips of its fingers at 0.
  const up = new THREE.Group(), raised = new Forge(up, 'scp_457 hand', 0, { ...FIRE, uniforms: heat });
  up.name = 'up';
  all.add(up);
  raised.stands();
  if (raised.first) { const parts = hand('holds'), top = Math.max(...parts.map(g => { g.computeBoundingBox(); return g.boundingBox!.max.y; })); for (const g of parts) raised.put(raised.root, SKIN, 0xffffff, g.translate(0, -top, 0)); }
  raised.ground = -1e9;
  raised.finish(30);

  // His light on the floor, the fire that goes up from him and from the coals, and what flies off it.
  const floor = new THREE.Mesh(pool(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  floor.scale.set(190, 20, 1);
  floor.position.set(0, 2, -86);
  house.add(floor);
  const blaze = flames(heat), burns = (on: THREE.Object3D, [wide, high, seed, white, quick, narrows]: readonly [number, number, number, number, number, number], x: number, y: number, z: number, lean = 0): THREE.Mesh => {
    const m = new THREE.Mesh(sheet(wide, high, seed, white, quick, narrows), blaze);
    m.position.set(x, y, z);
    m.rotation.z = lean;
    m.renderOrder = 2;
    on.add(m);
    return m;
  };
  const his = [
    burns(hair, [42, 60, 1, .40, 1.5, .5], 0, -9, -5), burns(hair, [30, 44, 2, .55, 1.9, .5], .5, -6, 4),
    burns(tails[0]![2]!, [44, 96, 3, -.02, 1.1, 1], -1, -22, -5, .06), burns(tails[2]![2]!, [46, 100, 4, -.02, 1.2, 1], 1, -22, -5, -.07),
    burns(chest, [66, 62, 7, -.18, 1.2, .3], 0, -6, -13),
  ];
  // The tails of his coat: from behind his shoulders up past his head, two broad ones and two within them.
  const threads = ribbons(heat), up_ = [[24, 1, 1.05, -1], [25, 2, 1.2, 1], [14, 3, 1.5, -1], [14, 4, 1.35, 1]].map(([wide, seed, quick, s]) => { const it = new Ribbon(threads, wide!, seed!, quick!); chest.add(it.mesh); return { it, s: s!, seed: seed! }; });
  // The fire the card in his hand has caught: it stands behind the page's card.
  const caught = [burns(all, [104, 132, 21, -.10, 1.1, .3], TIPS[0], TIPS[1] - 8, 42), burns(all, [50, 100, 22, .05, 1.5, .5], TIPS[0] + 16, TIPS[1] - 4, 43)];
  const coals = [-62, -34, -4, 27, 58].map((x, k) => burns(house, [46, 54 + 14 * sin(k * 2.3), 11 + k, .05, 1.1, .4], x, 14, -60 - 6 * (k % 2)));
  const sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshBasicMaterial({ color: 0xffb04a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 22), spot = new THREE.Matrix4();
  sparks.frustumCulled = false;
  all.add(sparks);
  // One thread of smoke, once he is out.
  const smoke = new THREE.Mesh(new THREE.PlaneGeometry(46, 130).translate(0, 65, 0), smokes(heat));
  smoke.renderOrder = 3;
  all.add(smoke);

  const bends = { arms: arms.map((bones, n) => new Bend(bones, { hip: J.shoulder[n]!, knee: J.elbow[n]!, ankle: J.wrist[n]! })), legs: legs.map((bones, n) => new Bend(bones, { hip: J.hip[n]!, knee: J.knee[n]!, ankle: J.ankle[n]! })) };
  const inHips = [...J.hip.map(v => v.clone().sub(J.hips))], onChest = J.shoulder.map(v => v.clone().sub(J.chest)), hip = V(), at = V(), to = V(), pole = V(), whole = new THREE.Matrix4(), back = new THREE.Matrix4(), turns = new THREE.Matrix4(), rested = new THREE.Matrix4().makeTranslation(-J.chest.x, -J.chest.y, -J.chest.z);
  const seen = motionOf();
  /** How far the fire about his card has come up, and when that was. */
  let lit = 0, was = 0;
  const animate = (time: number): void | readonly [number, number] => {
    const is = now();
    all.visible = is !== null;
    holdsFire(null);
    if (is === null) return GONE;
    const { big, out, winds, leans, comes, opens, glows } = seen(time, is), flies = 1 - out;
    all.visible = comes > 0;
    all.scale.y = all.scale.x * max(.01, comes);
    heat.fire.value.set(max(0, big), glows, flies, 0);
    heat.clock_.value = time % 600;
    floor.material.opacity = .8 * glows;
    floor.visible = glows > .01;
    door.rotation.y = opens * 1.83;
    wheel.rotation.z = -3.4 * step(.55, 1, 1 - opens);
    const there = opens > .02;
    stands.visible = up.visible = there;
    body.mesh!.visible = true;

    // Out of the arch and over to the left, over his feet; gone out he sits on its floor, larger, for he is what one looks at then.
    const tall = grown(big, 0) * (1 + .22 * out), broad = grown(big, 1) * (1 - .06 * out), x = mix(grown(big, 2), 2, out), breath = sin(time * 1.5) * flies;
    stands.position.set(x, PLACE[1], PLACE[2] + COMES * leans);
    stands.scale.setScalar(there ? tall : .001);
    // His trunk: straight, and as he is out bent down over his knees.
    const wide = 1 + (broad - 1) * .75;
    // He throws out of his shoulder: draws back over the right leg, and then all of him goes over the left one, which has stepped out to it.
    hips.position.set(7 * winds - 17 * leans, mix(J.hips.y, 15, out) - 1.5 * winds - 7 * leans, mix(0, -12, out));
    hips.rotation.set(-.16 * out + .05 * leans, -.05 - .22 * winds + .30 * leans, .10 * leans - .04 * winds);
    hips.scale.set(wide, 1, wide);
    chest.position.set(0, J.chest.y - J.hips.y, 0);
    chest.rotation.set(.62 * out + .006 * breath, -.10 * flies - .42 * winds + .52 * leans, .012 * sin(time * .7) * flies - .16 * winds + LEANS * leans);
    chest.scale.set(broad / wide * (1 + .008 * breath), 1, broad / wide * (1 + .012 * breath));
    neck.scale.set(1 / broad, 1, 1 / broad);
    neck.rotation.set(.26 * out, .30 * winds - .30 * leans, .10 * winds - .18 * leans);
    head.rotation.set(.34 * out + .02 * sin(time * .8) * flies, -.40 * flies + .10 * sin(time * .47) * flies - .12 * leans, .03 * sin(time * .9) * flies - .22 * leans);
    lids.rotation.x = -.62 + .75 * max(0, sin(time * .7 + 1)) ** 240 + .30 * out - .12 * leans;
    hair.scale.set(1 + .05 * sin(time * 9.1) * flies, (1 + .12 * sin(time * 7.3) + .10 * sin(time * 11.7)) * mix(1, .42, out) * (.85 + .3 * min(1, max(0, big))), 1);
    hair.rotation.set(-.5 * out, 0, (.08 * sin(time * 2.9) + .05 * sin(time * 5.3)) * flies - .3 * leans);
    // What falls upwards from him, and hangs again once he is out.
    tails.forEach((chain, n) => {
      const s = n < 2 ? -1 : 1;
      chain.forEach((bone, k) => {
        const lag = time * (3.1 + .4 * n) - k * .85 + n * 1.7;
        bone.rotation.set((k === 0 ? -1.75 * out : .04 * out) + .05 * k * sin(lag * .8) * flies, 0, (.045 + .035 * k) * sin(lag) * flies + (k === 0 ? s * (.10 * (broad - 1) - .5 * out) : 0) - .10 * leans);
      });
      chain[0]!.scale.set(broad, (.72 + .42 * min(1, max(0, big))) * (1 - .62 * out), 1);
    });
    tie.forEach((bone, k) => bone.rotation.set((k === 0 ? 2.5 * out : .05 * out) + .10 * leans + .04 * sin(time * 3.9 - k) * flies, 0, (.07 + .05 * k) * sin(time * 3.3 - k * .9) * flies));

    // His limbs, from where his trunk has their roots.
    hips.updateMatrix(); chest.updateMatrix(); stands.updateMatrix();
    whole.copy(hips.matrix).multiply(chest.matrix);
    turns.copy(whole).multiply(rested);
    back.copy(stands.matrix).invert();
    for (const [n, s] of ([-1, 1] as const).entries()) {
      hip.copy(inHips[n]!).applyMatrix4(hips.matrix);
      at.copy(J.ankle[n]!).lerp(to.set(s * 10.5, 8, 33), out); at.x += n === 0 ? -31 * leans : 3 * leans; at.y += n === 0 ? 5 * winds : 0;
      bends.legs[n]!.lay(hip, at, 0, pole.set(s * .18 * out - 1.1 * leans * Number(n === 0), .9 * out, 1.4 * out + .9 * leans));
    }
    // The hand with the card stays where the page has it; as he strikes it is stretched out to him.
    const size = 1.12 * tall, shoulder = (n: number) => hip.copy(onChest[n]!).applyMatrix4(whole), holds = up.visible && out < .5 && leans < .02 && winds < .02;
    up.position.set(TIPS[0], TIPS[1], TIPS[2] + COMES * leans);
    up.scale.setScalar(size);
    shoulder(0);
    at.set(TIPS[0], TIPS[1] - 17.5 * size, TIPS[2]).applyMatrix4(back);
    at.lerp(to.copy(hip).add(V(9, 17, -9)), winds);
    at.lerp(to.copy(hip).add(V(-REACHES * .96, REACHES * .10, 16)), leans);
    at.lerp(to.set(11, 39, 37), out);
    bends.arms[0]!.lay(hip, at, 1, pole.set(-.3 * flies - .6 * winds, -.9 + .7 * winds, .35 * out + .3 * winds));
    up.visible = holds;
    arms[0]![2].scale.setScalar(holds ? .001 : 1);
    // The other is in the small of his back, and stays there whatever he does.
    shoulder(1);
    at.copy(J.wrist[1]!).add(to.set(-11, 5, -4)).applyMatrix4(turns); at.lerp(to.set(-11, 36, 39), out);
    bends.arms[1]!.lay(hip, at, 1, pole.set(.9 * flies, -.3, -.5 * flies + .4 * out));

    // His fire.
    const fed = min(1, max(0, big));
his.forEach((m, k) => { m.visible = flies > .02 && there; m.scale.set((k < 2 ? 1 : mix(.55, 1.3, fed)) * (.8 + .3 * fed), k < 2 ? .62 + .55 * fed : mix(.30, 1.2, fed ** 1.3) * (k === 4 ? .8 : 1), 1); });
    for (const { it, s, seed } of up_) {
      it.mesh.visible = flies > .02 && there;
      if (!it.mesh.visible) continue;
      const wide = seed < 3, high = (wide ? 122 : 104) * (.72 + .34 * fed) * flies, off = wide ? 12 : 6;
      it.lay(v => { const wave = time * (2.3 + .3 * seed) - v * 5.2 + seed * 1.9; return [s * (off + (wide ? 15 : 10) * sin(min(1, v * 1.5) * PI * .5) + 3 * v) + v * (4.5 * sin(wave) + 2.2 * sin(wave * 1.9 + 1)) + 46 * leans * v * v - 14 * winds * v, -15 + high * v * (1 - .22 * leans * v), -15 - 2 * v + (wide ? 0 : 1)]; }, .82 + .35 * fed);
    }
    lit = time === 0 ? Number(handBurns()) : min(1, max(0, lit + (handBurns() && holds ? 5 : -9) * min(.05, max(0, time - was))));
    was = time;
    caught.forEach((m, k) => { m.visible = holds && flies > .5 && there && lit > .02; m.scale.set((1 + .04 * sin(time * 7 + k)) * (.6 + .4 * lit), (1 + .08 * sin(time * 9.3 + 2 * k)) * lit, 1); });
    // The fire of his blow stands in his hand till he throws it (fire-throw.ts).
    if (is.strikes !== null && time > 0) { all.updateWorldMatrix(true, true); const held = arms[0]![2].localToWorld(to.set(0, -12, 4)); holdsFire({ x: held.x, y: held.y, lit: max(.62 * winds, step(.05, .8, leans)), n: is.strikes, time }); }
    coals.forEach((m, k) => { m.visible = glows > .03; m.scale.set(1, .35 + 1.15 * glows * (.8 + .2 * sin(k * 3 + time * .7)), 1); });
    sparks.visible = there && flies > .1 && fed > 0;
    if (sparks.visible) for (let k = 0; k < sparks.count; k++) {
      const born = k * .6180339 % 1, t = (time * (.22 + .12 * (k * .37 % 1)) + born) % 1, side = k * .7548 % 1 - .5, high = 60 + 205 * t;
      spot.makeScale(1, 1.6, 1).scale(V().setScalar((1 - t) * (.5 + .7 * (k * .43 % 1)) * (k < 8 + 14 * fed ? 1 : 0))).setPosition(x + side * 96 * broad + 9 * sin(t * 9 + k), high, -24 + 30 * (k * .29 % 1));
      sparks.setMatrixAt(k, spot);
    }
    sparks.instanceMatrix.needsUpdate = true;
    smoke.visible = out > .6;
    if (smoke.visible) { head.updateWorldMatrix(true, false); at.setFromMatrixPosition(head.matrixWorld); all.worldToLocal(at); smoke.position.set(at.x + 2, at.y + 14, 6); smoke.scale.set(1, step(.6, 1, out), 1); }
  };
  animate(0);
  return { root, animate };
}

/** What he does from moment to moment, out of what the fight says of him. */
type Moves = { /** How big he is, 0 to 1 and a little over it as he swells. */ readonly big: number; /** How far he has gone out. */ readonly out: number; /** How far he draws back before it. */ readonly winds: number; readonly leans: number; /** How far the arch has come up. */ readonly comes: number; /** How far the door is open. */ readonly opens: number; /** How bright the furnace is behind him. */ readonly glows: number };
function motionOf(): (time: number, it: Fire457) => Moves {
  let last: number | null = null, from = 0, to = 0, since = -10, struck: number | null = null, shut: number | null = null, came: number | null = null;
  const shown = { big: 0 };
  return (time, it) => {
    const still = time === 0, first = last === null || still;
    if (first) {
      from = to = sized(it.fed);
      since = -10;
      came = still || !it.opens ? null : time;
      struck = it.strikes !== null ? (still ? -.4 * STRIKES : time) : null;
      shut = it.shut ? -10 : null;
    }
    last = still ? null : time;
    if (sized(it.fed) !== to) [from, to, since] = [shown.big, sized(it.fed), time];
    if (it.strikes !== null && struck === null) struck = time;
    if (it.strikes === null && struck !== null && time - struck > STRIKES) struck = null;
    if (it.shut && shut === null) shut = time;
    if (!it.shut) shut = null;
    // He takes it in, and it is more than he can hold for a moment.
    const k = min(1, (time - since) / SWELLS), u = k - 1, swells = 1 + 2.4 * u * u * u + 1.4 * u * u;
    const big = from + (to - from) * (k >= 1 ? 1 : swells);
    shown.big = big;
    const t = shut === null ? 0 : time - shut, h = struck === null ? 9 : time - struck, leans = h >= STRIKES ? 0 : step(.20, .35, h) * (1 - step(.66, STRIKES, h)), winds = step(0, .15, h) * (1 - step(.20, .32, h));
    const out = shut === null ? 0 : step(0, GOES_OUT, t), closes = shut === null ? 0 : step(SHUTS.after, SHUTS.after + SHUTS.takes, t) ** 1.6;
    const opens = came === null ? 1 : step(OPENS.after, OPENS.after + OPENS.takes, time - came);
    const comes = came === null ? 1 : step(RISES.after, RISES.after + RISES.takes, time - came);
    const fire = to <= 0 && from <= 0 ? .0 : .55 + .45 * min(1, max(0, big)), flare = .25 * exp(-max(0, time - since) * 5) * Number(since > -5);
    return { big, out, winds, leans, comes, opens: min(opens, 1 - closes), glows: min(1, max(.22, (fire + flare) * min(1, big / FIRST) * (1 + .03 * sin(time * 7) + .02 * sin(time * 11.3))) * (1 - out)) };
  };
}
