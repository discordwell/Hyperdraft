// The Shipwright: a hammerhead stood up on its tail in the harbour, a mallet in its fin and nails in its teeth. What you
// gain in Block it nails to its own front, a plank for every three, till it is boarded up like a hull; struck, they fly
// off it again. Down the slip, it launches itself.

import type { Build, Finish, Paint, Part } from "./kit.ts";
import { EYES, TAU, bronze, clamp, fade, gold, ink, ivory, max, mix, ramp, red, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, sign, PI } = Math;
/** Block to a plank. */
const EACH = 3;
/** Where each plank goes, in the order they go on: how far round it, how high, how long and broad, how askew, and how many lie under it. */
const PLANKS: readonly (readonly [round: number, high: number, long: number, broad: number, askew: number, over: number])[] = [
  [-0.05, -9, 60, 12, 0.09, 0], [0.05, 4, 56, 12, -0.12, 0], [-0.02, -22, 58, 12, -0.06, 0], [0, 17, 48, 11, 0.13, 0], [0.04, -35, 50, 11, 0.05, 0],
  [-0.1, -4, 72, 11, 0.44, 1], [0.12, -16, 74, 11, -0.36, 1], [-0.06, 11, 66, 11, -0.2, 1], [0.08, -29, 72, 11, 0.13, 1], [0, 25, 58, 10, 0.07, 1],
  [-0.42, -6, 60, 11, 1.36, 2], [0.5, -4, 62, 11, 1.74, 2], [-0.04, -19, 88, 11, -0.17, 2], [0.02, 5, 92, 11, 0.16, 3],
];
const wood = (dark: string, light: string) => fade([dark, 0.06, 0.6, 0.06], [light, 0.06, 0.5, 0.16], -6, 1);
/** New boards, and two off some old boat that still have her paint on. */
const WOODS = [wood("#8a5226", "#e8ac62"), wood("#6b3c1c", "#c9843f"), wood("#97632f", "#f4cd8c"), wood("#1c5a5c", "#5fb9ae"), wood("#7a4622", "#dc9850"), wood("#7e2c22", "#d2583f")] as const;

/** How stout it is at a height, from the foot of its trunk to its throat. */
const FOOT = -46, THROAT = 41;
const girth = (h: number): number => { const t = clamp((h - FOOT) / (THROAT - FOOT)); return 32 * sin(PI * (0.15 + 0.72 * t ** 0.72)) ** 0.9 - 2.4 * ramp(t, 0.5, 0.9); };

export const shipwright: Build = (kit) => {
  const { body, joint, three: THREE } = kit;
  kit.wide = 1.44;
  kit.tall = 1.1;
  kit.rest = { health: 1, next0: 1, block: 0 };
  const back: Finish = ["#17304e", 0.34, 0.3, 0.04], flank: Finish = ["#4d7fae", 0.3, 0.26, 0.08], pale: Finish = ["#d6dfd2", 0.05, 0.56, 0.12];
  const leather: Finish = ["#7a3a22", 0.16, 0.46, 0.07], beech: Finish = ["#e0b27a", 0.12, 0.38, 0.12];

  /** A board bent to a round of this radius, nailed at both ends; its face looks out along z. */
  const board = (part: Part, long: number, broad: number, round: number, paint: Paint, dark: Finish) => {
    const bent = (g: Parameters<Part["shape"]>[0], tone: Paint) => {
      const at = g.getAttribute("position"), out = g.getAttribute("normal");
      for (let i = 0; i < at.count; i++) {
        // Sawn by eye: neither end is square.
        const x = at.getX(i) + sign(at.getX(i)) * 0.13 * at.getY(i), a = x / round, r = round + at.getZ(i), [nx, nz] = [out.getX(i), out.getZ(i)];
        at.setXYZ(i, r * sin(a), at.getY(i), r * cos(a) - round);
        out.setXYZ(i, nx * cos(a) + nz * sin(a), out.getY(i), nz * cos(a) - nx * sin(a));
      }
      part.shape(g, tone);
    };
    bent(new THREE.BoxGeometry(long, broad, 3, 12, 1, 1), paint);
    // Its grain, and a nail at each corner.
    for (const [y, share] of [[broad * 0.17, 0.7], [-broad * 0.2, 0.5]] as const) bent(new THREE.BoxGeometry(long * share, 0.55, 0.5, 8, 1, 1).translate(long * 0.08 * sign(y), y, 1.5), dark);
    for (const s of sides) for (const y of [-0.24, 0.24]) {
      const a = (s * (long / 2 - 4.4)) / round;
      part.oval(silver, (round + 1.8) * sin(a), y * broad, (round + 1.8) * cos(a) - round, 1.5, 1.5, 1);
    }
  };
  /** A cooper's barrel of wood laid along x, hooped at both ends: a mallet's head. */
  const mallet = (part: Part, y: number, long: number, wide: number) => {
    const turned = (profile: readonly (readonly [number, number])[], paint: Paint) => part.shape(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 28).rotateZ(PI / 2).translate(0, y, 0), paint);
    const e = long / 2;
    turned([[0, -e], [wide * 0.86, -e], [wide * 0.96, -e * 0.8], [wide, 0], [wide * 0.96, e * 0.8], [wide * 0.86, e], [0, e]], fade(["#7a4a26", 0.12, 0.44, 0.06], beech, y - wide, y + wide * 0.4));
    for (const s of sides) turned([[wide * 0.95, s * e * 0.62 - 1.8], [wide * 1.09, s * e * 0.62 - 1.8], [wide * 1.09, s * e * 0.62 + 1.8], [wide * 0.95, s * e * 0.62 + 1.8]], gold);
  };

  // The trunk, pale in front as such fish are, and the tail it stands on, laid out along the water behind.
  body.skin(fade(flank, pale, 0, 1), 56, 26, (u, v) => { const a = u * TAU, h = mix(THROAT, FOOT, v), r = girth(h); return [r * sin(a), h, 0.92 * r * cos(a)]; }, true, (u, v) => 0.5 + 5 * (cos(u * TAU) - 0.52 - 0.05 * sin(v * 9)));
  const tail = joint(body, 12, -34, -9);
  tail.plume(fade(back, flank, -10, 9), 0.9, [-8, 0, 0, 16], [10, -2, -1, 13], [25, -3, -2, 8.6], [37, 3, -3, 5.8], [44, 12, -4, 4.6]);
  tail.plume(fade(flank, back, 6, 40), 0.3, [42, 8, -4, 5], [45, 23, -5, 7.6], [51, 38, -6, 5.2], [60, 52, -8, 0]);
  tail.plume(fade(back, flank, -8, 10), 0.3, [42, 10, -4, 5], [51, 8, -4, 6.2], [60, 2, -5, 3.8], [67, -5, -6, 0]);
  const fin = joint(body, 13, 6, -19);
  fin.plume(fade(flank, back, 0, 34), 0.24, [-4, -14, 0, 9], [7, 0, -1, 11], [19, 14, -3, 7], [31, 30, -6, 0]);
  // Gills, and a belt of tools under the belly.
  for (const s of sides) times(4, (i) => { const h = 27 - i * 1.6, a = s * (0.86 + i * 0.16), r = girth(h) + 0.2; body.plume(back, 0.5, [r * sin(a), h + 5, 0.92 * r * cos(a), 0.3], [(r + 0.6) * sin(a), h, 0.92 * (r + 0.6) * cos(a), 1], [r * sin(a), h - 6, 0.92 * r * cos(a), 0.3]); });
  const waist = -31, wr = girth(waist) + 1;
  body.vessel(leather, 0, 0, 0, [[wr - 1, waist - 3.6], [wr + 1, waist - 3.4], [wr + 1.8, waist + 3.4], [wr, waist + 3.6]], 44);
  body.block(gold, 0, waist, wr + 0.6, 11, 9.4, 2.6, 0.8); body.block(leather, 0, waist, wr + 1.7, 5.6, 4.4, 1.6, 0.4);
  // A chisel, and an awl with a round knob to push with.
  for (const [a, grip, turned] of [[0.6, beech, [[1.3, 0], [1.5, 1], [2.7, 4], [2.2, 7], [2.8, 11], [2, 13], [0, 13.4]]], [0.9, red, [[1.2, 0], [1.3, 3], [3.4, 5.4], [3.9, 8], [2.8, 10.6], [0, 11.6]]]] as const) {
    const [x, z] = [(wr + 2.8) * sin(a), (wr + 2.8) * cos(a)];
    body.block(leather, x, waist - 1.6, z, 6.4, 9, 5, 1); body.vessel(gold, x, waist + 2.6, z, [[1.9, 0], [2, 2.6], [0, 2.6]], 14); body.vessel(grip, x, waist + 5, z, turned, 16);
  }

  // The head: a hammer, hooped in brass at both ends as a mallet is, an eye before each hoop.
  const head = joint(body, -2, 36, 3), HALF = 39;
  const hammer = (s: number, a: number): readonly [number, number, number] => { const e = abs(s), close = e > 0.93 ? Math.sqrt(max(0, 1 - ((e - 0.93) / 0.07) ** 2)) * 0.24 + 0.76 : 1, y = (9.6 + 3.4 * e * e) * close, z = (15 - 2.4 * e) * close; return [HALF * s, 11 + 2.4 * e * e + y * cos(a), 1 + z * sin(a)]; };
  head.skin(fade(back, flank, 2, 24), 28, 40, (u, v) => hammer(1 - 2 * v, u * TAU), true);
  for (const s of sides) head.skin(back, 28, 2, (u, v) => { const [x, y, z] = hammer(s, -s * u * TAU); return [x, mix(y, 13.4, v), mix(z, 1, v)]; }, true);
  for (const s of sides) head.skin(gold, 28, 4, (u, v) => { const k = s * (0.8 + 0.11 * v), [x, y, z] = hammer(k, s * -u * TAU), out = 1.02 + 0.07 * sin(v * PI); return [x, 13 + (y - 13) * out, 1 + (z - 1) * out]; }, true);
  // Its throat and its grin, a row of teeth and the nails it keeps there.
  head.oval(fade(flank, pale, -4, 4, "z"), 0, 0, 2, 15.4, 12, 14.4);
  const jaw = joint(head, 0, -5, 6), lip = (a: number, out = 0): readonly [number, number, number] => [(14.6 + out) * sin(a), 0.6 + 5.2 * sin(a) ** 2, (11.4 + out) * cos(a)];
  jaw.oval(pale, 0, -4, 0.6, 14.4, 8, 11);
  jaw.oval(ink, 0, 1.6, 1.4, 14.4, 5.4, 10.6);
  for (const row of [1, -1]) times(9, (i) => { const a = (i - 4) * 0.29, [x, y, z] = lip(a, 0.6), [dx, , dz] = lip(a + (row > 0 ? 0 : 0.1)); (row > 0 ? head : jaw).plume(ivory, 0.5, [x, y + (row > 0 ? -2 : -4), z + (row > 0 ? 6 : 0), 2.1], [dx, y + (row > 0 ? -6.4 : 0.4), dz + (row > 0 ? 6 : 0), 0]); });
  const nails = joint(head, -8, -4.4, 15);
  times(4, (i) => { const a = -0.62 + i * 0.3, [x, y] = [-13 * cos(a), -3.4 + 13 * sin(a)]; nails.plume(silver, 1, [0, -0.6 + i * 0.4, 0, 0.3], [x * 0.5, y * 0.5, 3, 0.75], [x, y, 5, 0.8]); nails.oval(silver, x * 1.03, y * 1.03, 5.1, 1, 2.1, 2.1, a); });
  const eyes = kit.gaze(head, 12, 14, 22.5, 7.4, { lid: bronze, shut: ({ tell }) => 0.34 * tell("next2") });
  // A carpenter's pencil behind the hoop.
  const pencil = kit.reach(head, 25, 22, 2);
  pencil.plume(red, 1, [-1, -5, 0, 1.7], [4, 9, -1, 1.7]); pencil.plume(ivory, 1, [4, 9, -1, 1.7], [5.4, 13, -1.2, 0.5]); pencil.oval(ink, 5.6, 13.6, -1.2, 0.7); pencil.oval(gold, -1.2, -5.6, 0, 2, 1.6, 2);

  // The near fin has the mallet; the far one a plank, once it means to use it.
  const near = joint(body, -21, 14, 9), hand = joint(near, -25, -6, 9);
  near.plume(fade(flank, back, -26, 0, "x"), 0.5, [5, 2, -4, 9], [-8, -2, 3, 9.4], [-18, -6, 7, 7.4], [-27, -6, 9, 5.4], [-33, -1, 9, 0.6]);
  hand.plume(fade(["#5b341a", 0.14, 0.46, 0.05], beech, -14, 24), 1, [0, -15, 0, 2.4], [0, 4, 0, 1.9], [0, 27, 0, 2.3]);
  hand.oval(gold, 0, -16, 0, 2.8, 2, 2.8);
  mallet(hand, 32, 34, 10.4);
  hand.plume(flank, 0.7, [5, -4, 4, 2.6], [-1, -1, 4.6, 3], [-5, 1, 2, 1.6]);
  const far = joint(body, 21, 14, 7), spare = joint(far, 22, -14, 10);
  far.plume(fade(back, flank, 0, 26, "x"), 0.5, [-5, 2, -4, 9], [8, -3, 1, 9.4], [18, -12, 5, 7], [23, -20, 8, 4.4], [24, -27, 9, 0.4]);
  board(spare, 48, 11, 400, WOODS[2], WOODS[2].from);

  const planks = PLANKS.map(([round, high, long, broad, askew, over], i) => {
    const plank = joint(body, 0, 0, 0), lies = girth(high) + 2 + 3 * over, slope = Math.atan2(girth(high + 4) - girth(high - 4), 8);
    board(plank, long, broad, [30, 36, 46, 70][over]!, WOODS[i % 6]!, WOODS[i % 6]!.from);
    plank.rotation.order = "YXZ";
    return { plank, x: lies * sin(round), y: high, z: 0.92 * lies * cos(round), round, tilt: -slope * 0.8, askew };
  });

  kit.moves(({ time, wind, strike, hit, move, tell }) => {
    const has = tell("block"), fallen = tell("fallen"), slip = move === 2 ? strike : 0;
    planks.forEach(({ plank, x, y, z, round, tilt, askew }, i) => {
      const off = max(1 - clamp(has - EACH * i), ramp(fallen, 0.05 * (i % 5), 0.8)), way = i % 2 ? 1 : -1;
      plank.visible = off < 0.98;
      plank.position.set(x + (sin(round) * 20 + way * 14) * off, y + 12 * off - 30 * off * off, z + 30 * off);
      plank.rotation.set(tilt - 1.2 * off, round, askew + 2.4 * way * off);
      plank.scale.setScalar(plank.visible ? 1 - 0.5 * off * off : 0.001);
    });
    // It nails on whatever goes on, quick knocks one after another, and now and then gives what is there a slower one.
    const braced = tell("braced"), fuss = has < 1 || move >= 0 ? 0 : ramp(sin(time * 0.8), 0.55, 0.8), knock = max(braced, fuss) * (1 - clamp(hit * 2)), beat = knock * abs(sin(time * (braced > 0 ? 26 : 7)));
    const high = tell("next0") * (1 - knock), breath = sin(time * 1.5), swing = move === 0 || move === 1 ? strike : 0, back = move === 0 || move === 1 ? wind : 0;
    near.rotation.set(0, knock + 0.35 * swing + 0.5 * slip, 0.16 - 0.3 * high - 0.06 * breath + 0.62 * knock - 0.7 * back + 0.05 * swing + 0.4 * hit + 0.8 * fallen - 0.5 * slip);
    hand.rotation.set(0.5 * knock, 0, 0.62 - 0.1 * high + 0.05 * sin(time * 1.5 + 0.7) - knock * (0.55 + 0.95 * beat) - 0.1 * back + 1.05 * swing + 0.5 * hit + 0.6 * fallen + 0.4 * slip);
    // Tipped over, one eye is behind the other: they would burn the head out.
    kit.lamps[EYES]! *= 1 - 0.85 * slip;
    const plankUp = tell("next1") * (1 - (move === 1 ? strike : 0));
    far.rotation.set(0, -0.3 * plankUp - 0.2 * slip, 0.75 * plankUp + 0.05 * breath - 0.4 * hit - 0.6 * fallen + 0.5 * wind);
    spare.visible = plankUp > 0.02; spare.scale.setScalar(max(0.001, plankUp)); spare.rotation.set(0, -0.2, 1.25 - 0.5 * plankUp + 0.06 * breath);
    const spit = move === 3 ? strike : 0, full = tell("next3") + (move === 3 ? wind : 0);
    head.rotation.set(-0.1 * full + 0.3 * spit + 0.14 * hit + 0.1 * tell("next2"), 0.09 * sin(time * 0.7) * (1 - strike), 0.03 * breath - 0.12 * full + 0.24 * spit + 0.2 * swing - 0.16 * hit + 0.3 * fallen);
    head.position.set(-2 - 6 * spit, 36 + 0.8 * breath - 3 * hit - 5 * tell("next2") * (1 - slip) - 6 * fallen, 3 + 3 * spit);
    jaw.position.y = -4 - 2.6 * max(spit, slip, swing * 0.7) - 1.2 * hit;
    nails.scale.setScalar(max(0.001, (1 + 0.45 * full) * (1 - spit) * (1 - 0.6 * hit))); nails.rotation.z = 0.12 * sin(time * 2.2) + 0.2 * sin(time * 9) * full * 0.4;
    pencil.rotation.z = 0.05 * sin(time * 3) - 0.3 * strike; eyes.position.x = -1.2 * abs(sin(time * 0.6));
    tail.rotation.z = 0.1 * sin(time * 1.5) + 0.16 * wind - 0.2 * strike + 0.25 * hit; tail.rotation.y = 0.14 * sin(time * 1.1);
    fin.rotation.z = 0.05 * sin(time * 1.5 + 1) + 0.14 * hit;
  });
  // Turned first, then tipped: down the slip it goes on its planks, head first.
  body.rotation.order = "ZXY";
  kit.stance = ({ time, wind, strike, hit, move, tell }) => {
    const slip = move === 2 ? strike : 0, crouch = tell("next2") * (1 - slip), blow = move === 2 ? 0 : strike, fallen = tell("fallen"), roll = sin(time * 1.3);
    body.rotation.set(0.05 - 0.05 * wind, -0.33 + 0.035 * sin(time * 0.9) - 0.62 * slip - 0.12 * blow, 0.02 * roll * (1 + 1.6 * crouch) - 0.1 * wind - 0.09 * crouch + 0.2 * blow + 1.3 * slip - 0.14 * hit - 0.5 * fallen);
    body.position.set(4 * wind - 9 * blow - 12 * slip + 3 * hit, 0.9 * abs(sin(time * 1.5)) - 2 * crouch - 10 * slip, 0);
    body.scale.set(1 + 0.012 * roll + 0.03 * crouch, 1 - 0.012 * roll - 0.05 * crouch + 0.04 * wind * (1 - crouch), 1);
  };
};
