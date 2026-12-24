import * as THREE from 'three';
import type { Build, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { block, hard, loft } from '../man.ts';
import { HOUSES, RUG, RUGGED, down as fluff } from './houses.ts';
import { Puppet } from './puppet.ts';
import { dice, feather, scaled } from './timber.ts';

// SCP-3168 (2026-12-24): a house that hatched from a hen's egg. Three of them are three buildings (houses.ts) on the same two
// living legs. It has no head, so what it feels is in its legs, its door, its shutters and its lamps: they clap the way a hen
// clucks, slam as it takes fright, and burn again once it is safe in a cage, where its carpet comes out of the front door
// for the next bar.
const { sin, cos, abs, max, min, sqrt, floor, PI } = Math;
const BACK = PI / 2;

/** How long its two bones are, and how high its ankle stands. */
const DRUM = 15.5, SHANK = 17.5, ANKLE = 2;
/** When in its round it clucks, in seconds, and how loud each is: buk, buk, buk, ba-GAWK. */
const CLUCKS = [[2.5, .5], [2.74, .45], [2.98, .55], [3.4, 1]] as const;
const ROUND = 5.6;
const BAR = hard(0xc9d6dd, .7, .12);
/** How many stretches of carpet come out of the door, and how long all of it is. */
const RUGS = 8, LONG = 40;

type Leg = { readonly side: number; readonly drum: THREE.Bone; readonly shank: THREE.Bone; readonly foot: THREE.Bone; readonly toes: readonly (readonly [THREE.Bone, THREE.Bone])[] };

export const hut: Build = kit => {
  kit.turn(.62);
  const who = kit.who % 3, p = new Puppet(kit), house = p.bone([0, 30, 0]); house.userData['house'] = true;
  const it = HOUSES[who]!(p, house);
  house.position.y = it.floor;
  const legs: Leg[] = sides.map(side => { const drum = p.bone(), shank = p.bone(), foot = p.bone(); return { side, drum, shank, foot, toes: [-.52, 0, .52, PI].map((yaw): readonly [THREE.Bone, THREE.Bone] => { const near = p.bone([0, 0, 0], foot, [0, yaw, 0]); near.rotation.order = 'YXZ'; return [near, p.bone([0, 0, yaw === PI ? 3.4 : 6], near)]; }) }; });
  const rug = Array.from({ length: RUGS + 1 }, (_, k) => p.bone([it.sill[0], it.sill[1], it.sill[2] + k * LONG / RUGS], house)), bar = p.bone([0, 0, 0], house);
  const [light, dark, skin, claw] = it.hen;

  p.skin(`hut ${who}`, put => {
    it.shape(put);
    fluff(put, house, it.under, light, dark);
    // As tall as the tallest of the three, so that each is its own size beside the others.
    put.rigid(p.root, dark, new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 100, 0, 0, 0, 0], 3)).setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)));
    const roll = dice(5 + who);
    for (const { drum, shank, foot, toes, side } of legs) {
      put.rigid(drum, dark, loft([[3, 4, 4.4], [0, 7, 7.4], [-5, 5.8, 6], [-10, 3.4, 3.6], [-14.4, 1.9, 2]], { round: 18, steps: 3 }));
      for (let row = 0; row < 8; row++) { const y = 1.5 - row * 1.95, r = 6.9 - row * .7, many = 11 - Math.floor(row / 2); for (let k = 0; k < many; k++) { const a = (k + (row % 2) / 2 + .25 * roll()) / many * 2 * PI; put.rigid(drum, (k * 3 + row) % 5 === 0 ? dark : light, feather(5.6 - row * .28 + roll(), 4 - row * .22, -.12, .5, .9, .62, 4).rotateX(PI - .3 - .14 * roll()).rotateY(BACK - a), [r * cos(a), y, r * sin(a)], () => .84 + .26 * roll()); } }
      put.rigid(shank, skin, scaled([[1.6, 1, 1.1], [0, 2.3, 2.6, -.1], [-2, 2, 2.2], [-8, 1.55, 1.75], [-15, 1.7, 1.9], [-SHANK, 2, 2.2]], 11, .13));
      put.rigid(shank, claw, loft([[0, .9, .9], [-1.6, .55, .55, -1.4], [-2.4, .1, .1, -3]], { round: 8, steps: 2 }), [-side * .8, -11, -1.4]);
      put.rigid(foot, skin, new THREE.SphereGeometry(2.3, 16, 10).scale(1.05, .82, 1.1), [0, 0, 0]);
      toes.forEach(([near, far], k) => {
        const short = k === 3, one = short ? 3.4 : 6, two = short ? 2.4 : 4.6;
        put.rigid(near, skin, scaled([[.8, 1.3, 1.3], [-one * .5, 1.3, 1.2], [-one, 1.45, 1.35]], short ? 3 : 5, .1).rotateX(-BACK));
        put.rigid(far, skin, scaled([[.5, 1.3, 1.25], [-two * .6, 1.1, 1], [-two, 1.15, 1.05], [-two - .7, .7, .7]], 4, .1).rotateX(-BACK));
        put.rigid(far, claw, loft([[0, .72, .72], [-1.8, .5, .52, -.25], [-3.8, .06, .06, -1.5]], { round: 8, steps: 3 }).rotateX(-BACK), [0, .1, two + .2]);
      });
    }
    // The carpet, one long runner with a border, that lies over its bones.
    const many = RUGS * 3, w = it.carpet / 2, at = (z: number): readonly (readonly [THREE.Bone, number])[] => { const u = min(RUGS, max(0, (z - it.sill[2]) / LONG * RUGS)), k = min(RUGS - 1, floor(u)); return [[rug[k]!, 1 - (u - k)], [rug[k + 1]!, u - k]]; };
    for (const [color, half, lift] of [[RUG, w, 0], [RUGGED, w * .78, .12], [RUG, w * .62, .2]] as const) for (const top of [1, -1]) { if (top < 0 && lift > 0) continue; const g = new THREE.PlaneGeometry(2 * half, LONG * (lift === 0 ? 1 : .97), 1, many).rotateX(-BACK * top).translate(it.sill[0], it.floor + it.sill[1] + top * (.3 + lift), it.sill[2] + LONG / 2); put.soft(color, g, (_x, _y, z) => at(z), () => (top > 0 ? 1 : .6)); }
    put.rigid(bar, BAR, new THREE.CylinderGeometry(1.2, 1.2, 26, 14).rotateX(BACK)); for (const z of [-13, 13]) put.rigid(bar, BAR, block(3.2, 3.2, 1, .3), [0, 0, z]);
  });

  const hip = new THREE.Vector3(), ankle = new THREE.Vector3(), way = new THREE.Vector3(), knee = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), m = new THREE.Matrix4();
  /** Lays a bone of a leg from one point toward another. */
  const lies = (bone: THREE.Bone, from: THREE.Vector3, to: THREE.Vector3): void => { y.copy(from).sub(to).normalize(); z.set(0, 0, 1).addScaledVector(y, -y.z).normalize(); x.crossVectors(y, z); bone.position.copy(from); bone.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z)); };
  const pace = [1, .87, 1.13][who]!, late = [0, 2.1, 3.9][who]!, strong = who % 2 ? 1 : 0;
  // What has come off its roof, and since when it is on its way down.
  let last = 0, was = 0, lost = 0, kicks = true, slams = true, since = -9, before = 0, pulls = false, whips = 0, swing = 0;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes } = kit.mood, still = time === 0, dt = max(0, min(.05, time - last)); last = time;
    const kick = kit.stands('braced', time), slam = kit.stands('braced_2', time), both = kit.stands('braced_3', time), ready = min(1, kick + slam + both), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, abs(flees)), fright = min(1, max(0, eyes - 1) * 2.4);
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), inside = max(down, penned) > .3, blow = inside ? 0 : max(0, attack), eats = inside ? max(0, attack) : 0;
    if (ready > .1) { kicks = kick + both >= slam; slams = slam + both >= kick; }
    const calm = (1 - ready) * (1 - blow) * (1 - sleeps) * (1 - fright) * (1 - runs) * (still ? 0 : 1), at = time * pace + late, u = at % ROUND, n = floor(at / ROUND);
    if (hit > .05 && was <= .05 && !still) { since = time; lost++; }
    was = hit;
    // It looks another way all at once, as a hen does, and once more a moment later.
    const looks = (k: number): number => .2 * sin(k * 2.4 + who), nods = (k: number): number => .06 * sin(k * 3.7 + who * 2);
    const yaw = calm * (looks(n - 1) + (looks(n) - looks(n - 1)) * ease(u, 1.9, 2.02) + .1 * trip(u, 4.1, 4.2, 5, 5.1)), nod = calm * (nods(n - 1) + (nods(n) - nods(n - 1)) * ease(u, 1.9, 2.02));
    const clap = (behind: number): number => (still ? 0 : (calm + .5 * down * (1 - eats)) * CLUCKS.reduce((s, [when, loud]) => s + loud * Math.exp(-(((u - behind - when) / .05) ** 2)), 0));
    const steps = calm + .7 * down * (1 - eats), foot = (n + who) % 2, lifts = steps * trip(u, .15, .5, 1.3, 1.55), quakes = fright * (1 - runs) * sin(time * 47) * .5, stride = time * 15 * pace, breath = still ? 0 : sin(time * 1.7 + late);

    // The house: down before a blow, back on one leg in it, off the floor as it is struck, quite level as it runs, and flat on the floor asleep.
    const low = 9.5 * ready + 4 * fright * (1 - runs) + 2.5 * down + 3 * runs, jump = 13 * hit, rakes = ready * (still ? 0 : 1) * (time * pace * 1.05 + late) % 1.9;
    house.position.set(4 * (foot ? -1 : 1) * lifts * .5 - 2.6 * ready * (strong ? 1 : -1) + quakes, (it.floor - low + jump + 2.2 * blow + .35 * breath * (1 - sleeps) - .8 * clap(0)) * (1 - sleeps) + sleeps * (10.4 + .25 * breath), 1 * lifts + (kicks ? -5 : 9) * blow + 2 * ready + 5 * shoves + 3 * eats);
    house.rotation.set((.13 + nod + .17 * ready + (kicks ? -.34 : .2) * blow + .1 * shoves + .05 * clap(.02)) * (1 - runs) * (1 - sleeps) + .02 * hit + .1 * eats, 0, (foot ? 1 : -1) * .05 * lifts + .03 * (strong ? 1 : -1) * ready + .1 * blow + .16 * hit * (strong ? 1 : -1) + .01 * quakes);
    p.root.rotation.y = (still ? 0 : .04 * sin(time * 1.7)) + yaw + .22 * down * sin(floor(at / 1.7) * 2.1) * (1 - eats) - (kicks ? .6 : .28) * blow - .74 * max(0, flees) + 1.9 * max(0, -flees);
    house.updateMatrix();

    // Door, shutters and lamps. With a bar in it the front door chews.
    const bite = eats <= .02 ? 0 : pulls ? .35 + .75 * abs(sin(eats * 9)) : 2 * ease(eats, .02, .3);
    const open = (1 - fright) * (1 - sleeps);
    for (const { bone, open: rest, way: hung } of it.doors) bone.rotation.y = hung * max(0, open * (1 - ready * (1 - slam)) * rest * (1 - min(1, 1.3 * clap(0))) * (1 - blow) * (1 - ease(eats, .02, .2)) + (slams ? 2.3 * trip(blow, .1, .6, 1, 2) : .3 * blow) + .9 * slam * (1 - blow) + 1.1 * hit + bite + .05 * fright * abs(sin(time * 31)) + .35 * shoves);
    it.flaps.forEach(({ bone, open: rest, way: hung }, k) => { bone.rotation.y = hung * max(0, min(3.05, open * (rest > 1 ? rest - 1.9 * clap(.03 + .025 * k) : rest + .7 * clap(.04 + .02 * k)) + (rest > 1 ? 0 : 1.2) * hit - (rest > 1 ? .9 : 0) * hit * abs(sin(time * 40 + k)) + .12 * fright * abs(sin(time * 29 + k)))); });
    for (const lid of it.lids) lid.rotation.x = -(.02 + .75 * clap(.05) + .9 * hit + .5 * blow + .06 * fright * abs(sin(time * 27)));
    it.lamps.forEach((lamp, k) => lamp.scale.setScalar(fright > .5 || (sleeps > .5 && k > 0) ? .0001 : 1));
    // What is thin and tall on its roof sways after the rest of it.
    if (it.whip !== null) { const pull = (yaw * 3 + hit * 2 - blow * 2 + runs * sin(stride * 2) * .6 + clap(0)) * .35; whips += (pull - swing) * 260 * dt - whips * 9 * dt; swing = still ? 0 : max(-.6, min(.6, swing + whips * dt)); it.whip.rotation.z = swing; it.whip.rotation.x = .5 * swing; }
    // A tile for each time it is struck, till there are none left to lose but the last.
    it.tiles.forEach((tile, k) => { const t = time - since, falls = k === min(lost, it.tiles.length) - 1 && t < 1.1; const [ox, oy, oz] = it.places[k]!; if (falls) { tile.position.set(ox + (k % 2 ? -26 : 30) * t, oy + 52 * t - 95 * t * t, oz + 20 * t); tile.rotation.set(7 * t, 5 * t, 9 * t * (k % 2 ? 1 : -1)); } else { tile.position.set(ox, oy, oz); tile.rotation.set(0, 0, 0); } tile.scale.setScalar(k < lost && !falls ? .0001 : 1); });

    // Its carpet comes out for the bar, and takes it in.
    if (eats > before + .001) pulls = false; else if (eats < before - .001) pulls = true; before = eats;
    const out = ease(eats, .15, 1), curls = 1 - out;
    rug.forEach((bone, k) => { const s = k / RUGS * out, up = 7 * sin(s * PI * .8) - 15 * s * s; bone.position.set(it.sill[0] + 5 * sin(s * 3) * sin(eats * 6), it.sill[1] + up, it.sill[2] - 3 + s * LONG); bone.rotation.set(max(-.9, min(.9, -(5 * cos(s * PI * .8) - 26 * s) / LONG)) - 1.4 * curls * (k / RUGS) ** 3, 0, 0); bone.scale.setScalar(eats > .03 ? 1 : .0001); });
    const tip = rug[RUGS]!.position; bar.position.set(tip.x, tip.y + 2.2, tip.z - 7); bar.rotation.x = .3 * (1 - eats); bar.scale.setScalar(pulls && eats > .12 ? 1 : .0001);

    // Its legs: each foot where it stands, scratches, kicks or runs, and the bones between it and the house.
    legs.forEach(({ side, drum, shank, foot: paw, toes }, k) => {
      const mine = foot === k ? lifts : 0, kicked = k === strong && kicks ? blow : 0, rake = k === strong ? ready : 0, v = rakes % .55, drags = rakes < 1.1 ? (v < .2 ? ease(v, 0, .2) : 1 - ease(v, .2, .5)) : 0, phase = stride + k * PI, runsAt = sin(phase), high = max(0, cos(phase));
      ankle.set(side * it.hips * (1 + .16 * down + .12 * ready - .3 * fright * (1 - runs) - .3 * runs), ANKLE + 11 * mine + (v < .2 ? 7 * sin(drags * PI) : 0) * rake + 25 * kicked + 14 * hit + (13 * high + 5 * max(0, -runsAt)) * runs, 4 + 4 * mine + rake * (13 * drags - 7) + 33 * kicked + 21 * runsAt * runs + 5 * hit * side);
      hip.set(side * it.hips * .88, -5, 1).applyMatrix4(house.matrix);
      way.copy(ankle).sub(hip); const far = way.length(), l = min(far, (DRUM + SHANK) * .996); way.divideScalar(far || 1); ankle.copy(hip).addScaledVector(way, l);
      const a = (DRUM * DRUM - SHANK * SHANK + l * l) / (2 * l), h = sqrt(max(0, DRUM * DRUM - a * a));
      knee.set(side * .12, 0, -1).addScaledVector(way, way.z - side * .12 * way.x).normalize().multiplyScalar(h).addScaledVector(way, a).add(hip);
      lies(drum, hip, knee); lies(shank, knee, ankle);
      const off = max(mine, hit, kicked * .4, runs * high, rake * (v < .2 ? sin(drags * PI) : 0)), tucked = sleeps > .55 ? .0001 : 1 - .4 * sleeps;
      paw.position.copy(ankle); paw.rotation.set(.7 * mine + .9 * hit - 1.25 * kicked + runs * (1.1 * max(0, -runsAt) - .4 * max(0, runsAt)), side * (.12 + .1 * down), 0);
      for (const [j, [near, end]] of toes.entries()) { near.rotation.x = j === 3 ? .1 - .5 * off : .06 + .75 * off * (1 - kicked) - .3 * kicked + .1 * rake * (v < .2 ? 0 : 1); end.rotation.x = .12 + 1.1 * off * (1 - kicked) + .25 * kicked + (still ? 0 : .06 * sin(time * 2.3 + j + k)); }
      for (const bone of [drum, shank, paw]) bone.scale.setScalar(tucked);
    });
  });
};
