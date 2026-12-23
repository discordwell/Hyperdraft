// Brother Ebb and Brother Flow: two penguins of one choir in two dresses, who sing by turns across the nave. He whose turn
// it is throws back his hood and his head, his book open and his candle alight; the other stands bowed under his hood with
// both shut. Left alone, one has nobody to answer, and turns on you with his candle blazing.

import type { Build, Finish, P2, P3, Part } from "./kit.ts";
import { TAU, blink, clamp, fade, gold, ink, ivory, max, mix, sides, silver, times } from "./kit.ts";

const { sin, cos, abs, PI } = Math;
/** The lamps of the kit: his candle, the light off the page, his throat, and the note that goes up from him. */
const CANDLE = 2, PAGE = 3, THROAT = 4, NOTE = 5;

type Dress = { readonly cloth: Finish; readonly fold: Finish; readonly metal: Finish; readonly patch: Finish; readonly shine: string };

/** `way`: on which side of him the other stands. */
const brother = (way: 1 | -1, dress: Dress, crest: (part: Part, metal: Finish) => void): Build => (kit) => {
  const { body, joint, lamps, three } = kit;
  const { metal, patch } = dress;
  kit.wide = 0.8;
  kit.rest = { health: 1, next0: 1, calls: 1, company: 1 };
  kit.halos = 2;
  const cloth = fade(dress.fold, dress.cloth, 0, 1), coat: Finish = ["#1c2f68", 0.26, 0.36, 0.07], back: Finish = ["#3b5596", 0.26, 0.36, 0.1], down: Finish = ["#eef4fb", 0.05, 0.46, 0.15], feather = fade(coat, down, 0, 1);
  const bird = joint(body, 0, 0, 0);

  // ---- Him: a dark coat, a white front that is all belly, and two broad feet ----
  const torso = joint(bird, 0, -46, 0);
  const girth = (v: number) => mix(0.76, 1, clamp((v - 0.16) / 0.3)) * 20.4 * sin(PI * clamp(0.1 + 0.86 * v ** 0.86)) ** 0.62;
  torso.skin(feather, 56, 22, (u, v) => { const a = u * TAU, r = girth(v), front = max(0, cos(a)); return [r * sin(a), 66 * (1 - v), r * (0.86 * cos(a) + 0.16 * front * sin(PI * v))]; }, true, (u, v) => clamp((cos(u * TAU) - 0.42 + 0.3 * v) * 7));
  for (const side of sides) {
    const foot = joint(bird, side * 8.6, -47, 7);
    for (const k of [-1, 0, 1]) foot.plume(metal, 0.5, [0, 1.4, -4, 2.6], [k * 3.6, 0.6, 3, 2.4], [k * 6, -0.8, 9.4, 1.1]);
    foot.oval(metal, 0, 0, 2.4, 5.2, 1.5, 5.4);
    kit.moves(({ time, strike }) => { foot.rotation.x = -0.24 * max(0, sin(time * 2.2 + side)) ** 6 - 0.2 * strike * (side === way ? 1 : 0); });
  }
  const tail = joint(torso, 0, 5, -15);
  for (const k of [-1, 0, 1]) tail.plume(coat, 0.4, [k * 2, 2, 0, 3.4], [k * 4, -2, -7, 2.8], [k * 5.4, -5, -13, 0.4]);

  // ---- The dress: a short cape with a hood, and a stole down the white of him ----
  const cape = joint(bird, 0, 18, 0), folds = 11;
  cape.skin(cloth, 88, 8, (u, v) => { const a = u * TAU, r = mix(8, 23.6, v ** 0.72) * (1 + 0.055 * v * cos(a * folds)); return [r * sin(a), 3.4 - 21 * v - 2.6 * v * v * cos(a), r * 0.94 * cos(a)]; }, true, (u, v) => 0.62 + 0.42 * cos(u * TAU * folds) * v - 0.24 * v);
  cape.tube(metal, 88, 5, (t) => { const a = -t * TAU, r = 23.8 * (1 + 0.055 * cos(a * folds)); return [r * sin(a), -17.8 - 2.6 * cos(a), r * 0.94 * cos(a)]; }, () => 0.95);
  crest(cape, metal);
  const stole = joint(bird, 0, -2, 0);
  for (const side of sides) {
    const at = (v: number): P3 => { const y = -26 * v, r = girth(clamp((66 - (44 + y)) / 66)); return [side * (5.4 + 2 * v), y, r * 1.0 + 0.7 - 0.6 * v]; };
    stole.skin(cloth, 6, 10, (u, v) => { const [x, y, z] = at(v), w = (u * 2 - 1) * mix(2.8, 3.9, v); return [x + w, y, z - 0.05 * (x + w) ** 2 + 1.4]; }, false, (u, v) => 0.75 - 0.3 * abs(u * 2 - 1) - 0.2 * v);
    const [x, y, z] = at(1);
    stole.block(metal, x, y + 1, z - 1.1, 8, 1.3, 1.2, 0.3);
    times(4, (i) => stole.plume(metal, 1, [x - 3 + i * 2, y, z - 1.2, 0.5], [x - 3.1 + i * 2.1, y - 4, z - 1.6, 0.35]));
  }

  // ---- The head: brows like two old quills, and a long bill that opens ----
  const neck = joint(bird, 0, 19, 0), head = joint(neck, 0, 10, 1);
  neck.plume(fade(down, coat, 3, 6, "y"), 0.95, [0, -4, 0.6, 9.4], [0, 3, 0.6, 7.8], [0, 9, 1, 7.6]);
  head.scale.setScalar(1.24);
  head.oval(coat, 0, 1.6, -0.6, 9.6, 9.2, 9.8);
  head.oval(coat, 0, 0.6, 4.4, 7.2, 6.4, 6.6);
  // A patch of colour behind the eye that runs down to the breast, and the brow over it. Both lie flat under the hood.
  const dressing = sides.map((side) => {
    const cheek = joint(head, 0, 0, 0), brow = joint(head, side * 3, 7, 8);
    cheek.plume(patch, 0.42, [side * 7.6, 5.6, -2.6, 0.6], [side * 9.7, 1.2, -2, 3.5], [side * 8.7, -4.6, 0, 3], [side * 4.6, -10, 4.4, 0.8]);
    brow.plume(metal, 0.5, [side * -1, -1, 1.4, 0.5], [side * 2.6, 1, -0.8, 1.7], [side * 7.4, 2.2, -6.6, 1.4], [side * 11.6, 0.6 - 2.4 * way, -14.4, 0.2]);
    brow.plume(metal, 0.5, [side, -1, 0.4, 0.5], [side * 5.6, 0.2, -3.6, 1.2], [side * 10, -2 - 2.4 * way, -10.6, 0.2]);
    return { cheek, brow, side };
  });
  const eyes = joint(head, 0, 2.6, 7);
  for (const side of sides) {
    head.oval(ink, side * 5.5, 2.5, 6.2, 4.3, 3.7, 3.3, side * -0.1);
    eyes.oval(kit.light, side * 6.1, 0, 1.5, 3, 2.7, 1.9);
    eyes.oval(ink, side * 6, 0, 3.1, 0.95, 2, 0.6);
    eyes.oval(ivory, side * 5.2 - 0.3, 1.1, 3.5, 0.5);
  }
  // Dark over, and under it the colour of his patch, with the lining of the mouth between.
  const upper = joint(head, 0, 0, 9), lower = joint(head, 0, -1.8, 8.4), throat = joint(head, 0, -1.2, 9.4), flesh: Finish = ["#e0647c", 0.05, 0.42, 0.3];
  upper.plume(["#26315f", 0.3, 0.3, 0.06], 0.95, [0, 0.8, 0, 3.8], [0, 1.4, 8, 2.7], [0, 0.4, 16, 1.7], [0, -2.4, 23, 0.3]);
  upper.plume(flesh, 0.8, [0, -1, 2, 1.8], [0, -0.4, 9, 1.4], [0, -0.7, 16, 0.6]);
  lower.plume(patch, 0.8, [0, -0.6, 0, 3.4], [0, -0.7, 8, 2.4], [0, -0.7, 15, 1.4], [0, -1, 20, 0.3]);
  lower.plume(flesh, 0.7, [0, 1, 1, 1.9], [0, 0.9, 7, 1.5], [0, 0.4, 14, 0.4]);
  throat.oval([dress.shine, 0.05, 0.3, 1.3, THROAT], 0, 0, 0, 2.2, 1.8, 3.4);
  // The hood: a bag of cloth with its mouth to the front, that lies open on his back when it is down.
  const hood = joint(neck, 0, 1, -3), R = 14.6;
  const bag = (u: number, v: number): P3 => { const a = u * TAU, k = cos((v * PI) / 2) ** 0.62; return [R * k * sin(a), 10.4 + R * 1.1 * k * cos(a) + 5.4 * v * v, 13 - 31 * v]; };
  hood.skin(cloth, 40, 12, bag, true, (u, v) => 0.66 + 0.24 * cos(u * TAU * 5) * sin(v * PI) - 0.3 * v);
  hood.tube(metal, 48, 6, (t) => bag(-t, 0), () => 1.05);

  // ---- His flippers, laid from the shoulder to whatever each holds ----
  const flippers = sides.map((side) => {
    const part = joint(body, 0, 0, 0), across = (paint: Finish, wide: number, z: number, long = 1) => part.skin(paint, 8, 14, (u, v) => { const w = wide * sin(PI * clamp(0.16 + 0.78 * v ** 0.8)) ** 0.7 * (1 - 0.35 * v), a = u * TAU; return [v * long, w * cos(a), z + 1.3 * (1 - 0.7 * v) * sin(a)]; }, true);
    across(back, 6.6, 0);
    across(down, 4.9, 0.9, 0.94);
    return { part, side };
  });

  // ---- The book, two boards and the leaves between, and the tall candle on his other side ----
  const book = joint(body, 0, 0, 0), leaf: Finish = ["#fff6dc", 0.03, 0.5, 0.5, PAGE];
  const boards = sides.map((side) => {
    const board = joint(book, 0, 0, 0);
    board.block(dress.cloth, side * 6.6, 0, 0.9, 13, 18, 1.6, 0.5);
    board.block(metal, side * 6.6, 0, 1.6, 8.6, 13, 0.8, 0.25);
    board.block(dress.fold, side * 6.6, 0, 1.9, 7.4, 11.8, 0.8, 0.25);
    board.star(side * 6.6, 0, 2.6, 4, metal);
    for (const x of [1.6, 11.6]) for (const y of [-7.4, 7.4]) board.oval(metal, side * x, y, 1.8, 1.4, 1.4, 0.7);
    // The leaves, thicker at the back, their staves and their notes.
    board.block(leaf, side * 6, 0, -1.4, 11.4, 16, 3, 0.4);
    times(3, (i) => { board.block(["#3b3a5a", 0, 0.6, 0], side * 6, 4.8 - i * 4.8, -3, 8.6, 0.4, 0.2, 0.05); times(3, (k) => board.oval(["#3b3a5a", 0, 0.6, 0], side * (3 + k * 2.8), 5.4 - i * 4.8 - ((i + k * 2) % 3) * 0.8, -3.1, 0.8, 0.6, 0.3)); });
    return board;
  });
  book.plume(dress.fold, 0.7, [0, -9, 1.4, 1.5], [0, 0, 1.8, 1.6], [0, 9, 1.4, 1.5]);
  const candle = joint(body, -way * 25, -48, 6), top = 74;
  candle.vessel(metal, 0, 0, 0, [[0, 0], [6.6, 0], [7, 1.4], [3.4, 3.4], [1.5, 6], [1.2, 20], [2.4, 22], [1.2, 24], [1.1, 40], [2.6, 42.4], [1.1, 45], [1.1, 64], [2, 67], [5.8, 70.4], [6.2, 72], [0, 71.6]], 18);
  candle.vessel(ivory, 0, 71, 0, [[3, 0], [2.9, 11], [2.2, 13.4], [0, 12.6]], 14);
  for (const [a, long] of [[0.5, 6], [2.2, 4], [4.1, 7.4]] as const) candle.plume(ivory, 1, [2.8 * sin(a), 83, 2.8 * cos(a), 0.8], [3.1 * sin(a), 83 - long, 3.1 * cos(a), 0.9]);
  candle.plume(ink, 1, [0, 83, 0, 0.35], [0.4, 86, 0, 0.3]);
  const flame = joint(candle, 0, top + 11, 0), wisp = kit.reach(candle, 0, top + 12, 0);
  flame.plume(["#ffd07a", 0.03, 0.3, 2.3, CANDLE], 1, [0, 0, 0, 1], [0.2, 3.4, 0, 2.3], [-0.2, 8, 0, 1.1], [0, 12, 0, 0]);
  wisp.tube(["#8296c4", 0, 0.9, 0.16], 26, 5, (t) => [2.4 * sin(t * 9) * t, 17 * t, 1.6 * cos(t * 7) * t], (t) => 0.75 * sin(PI * clamp(0.08 + t * 0.92)) ** 0.6);

  // ---- Notes that go up from him as he sings ----
  const notes = [0, 1].map((i) => {
    const note = kit.reach(body, 0, 0, 0), light: Finish = [dress.shine, 0.05, 0.3, 1.5, NOTE];
    note.oval(light, 0, 0, 0, 2.7, 2, 1.4, 0.4);
    note.plume(light, 1, [2.2, 0.4, 0, 0.5], [2.4, 9, 0, 0.5]);
    if (i === 0) note.plume(light, 0.5, [2.4, 9, 0, 1], [5, 6.6, 0, 0.9], [5.4, 3.6, 0, 0.1]);
    else { note.oval(light, 7.4, 1.2, 0, 2.7, 2, 1.4, 0.4); note.plume(light, 1, [9.6, 1.6, 0, 0.5], [9.8, 10, 0, 0.5]); note.plume(light, 0.8, [2.2, 9, 0, 1], [10, 10, 0, 1]); }
    return note;
  });

  const from = new three.Vector3(), to = new three.Vector3(), along = new three.Vector3(), X = new three.Vector3(1, 0, 0);
  const lay = (part: Part) => { along.subVectors(to, from); const long = along.length(); part.position.copy(from); part.quaternion.setFromUnitVectors(X, along.divideScalar(long || 1)); part.scale.set(long, 1, 1); };
  kit.moves((now) => {
    const { time, wind, strike, hit, move, blow, tell } = now, gone = tell("fallen");
    // A fight taken up again after the other fell says nothing of the rule he has lost.
    const open = tell("calls") * clamp(tell("company")), shut = tell("hushed"), rage = clamp(1 - open - shut) * (1 - gone), acts = max(wind, strike), breath = move === 2 ? wind : 0;
    // The one goes down for his low note and the other up for his high one; a run is sung from foot to foot.
    const deep = move === 1 && way === 1 ? acts : 0, high = move === 1 && way === -1 ? acts : 0, sway = move === 0 && way === -1 ? strike * cos(blow * PI) : 0, puff = move === 2 ? strike : 0;
    // In the round he sings a phrase and leaves the next to the other; alone he does not stop.
    const phrase = 0.5 + 0.5 * sin(time * 1.15 + (way === 1 ? 0 : PI)), sings = max(open * mix(0.45, 1, phrase), rage * 0.8), blowing = strike * (move === 0 && way === -1 ? 0.75 + 0.25 * cos(blow * PI) : 1);
    const bowed = clamp(shut * (1 - max(wind, strike)) + 0.8 * gone), quiver = sin(time * 9) * sings;
    const yaw = mix(way * mix(0.5, 0.62, open), -0.62, clamp(max(wind, strike) + 0.86 * rage));
    bird.rotation.set(0.05 * bowed - 0.05 * wind + 0.1 * strike, yaw, 0.03 * sin(time * 1.15 + way) + 0.13 * sway);
    bird.position.set(-4 * sway, 0.7 * abs(sin(time * 1.15)) + 3 * high - 5 * deep, 0);
    bird.scale.set(1 + 0.05 * deep - 0.03 * high, 1 - 0.1 * deep + 0.05 * high, 1 + 0.05 * deep);
    const swell = 1 + 0.02 * sin(time * 2.2) + 0.2 * breath + 0.05 * wind - 0.04 * strike - 0.06 * puff + 0.06 * deep;
    torso.scale.set(swell, 1, swell);
    stole.scale.set(swell, 1, swell);
    cape.scale.set(1 + 0.04 * sings + 0.12 * strike + 0.12 * breath + 0.1 * puff, 1 - 0.05 * strike + 0.12 * puff, 1 + 0.04 * sings + 0.12 * strike + 0.1 * breath + 0.1 * puff);
    cape.rotation.y = 0.05 * sin(time * 1.15);
    // The bill to the roof as he sings; at you for a blow; on his breast as he waits.
    const up = Math.min(1.02, 0.86 * open * mix(0.72, 1, phrase) * (1 - strike) + 0.6 * wind) + 0.18 * rage * (1 - strike) + 0.62 * high * strike, low = 0.82 * bowed + 0.34 * deep * strike;
    neck.rotation.x = 0.16 * low - 0.18 * up + 0.12 * strike;
    head.rotation.set(low - up - 0.1 * strike - 0.3 * hit, 0.12 * way * sin(time * 0.7) * (1 - open) * (1 - strike), 0.02 * quiver);
    head.position.y = 10 - 2.4 * bowed + 1.6 * up + 2 * wind - 4 * deep;
    const gape = clamp(0.1 * open + sings * (0.5 + 0.12 * sin(time * 9)) * (1 - 0.7 * (open > 0.5 ? 1 - phrase : 0)) + blowing + 0.3 * hit) * (1 - bowed * 0.95);
    upper.rotation.x = -0.2 * gape;
    lower.rotation.x = 0.42 * gape;
    throat.visible = gape > 0.04;
    throat.scale.setScalar(0.3 + 0.9 * gape);
    lamps[THROAT] = 0.15 + gape * (0.6 + 0.5 * strike);
    // One eye stays on you from under the hood.
    const lids = (1 - 0.92 * blink(time + way, 3) * (1 - strike)) * (1 - 0.92 * clamp(hit * 1.4)) * mix(1, 0.42, clamp(open * phrase + 0.7 * bowed)) * (1 - 0.92 * gone) + 0.25 * max(strike, 0.6 * rage);
    eyes.scale.y = max(0.06, lids);
    eyes.position.x = -0.6 * bowed * way;
    for (const { cheek, brow, side } of dressing) {
      const cross = max(rage * 0.8, strike), flat = 1 - 0.3 * bowed;
      cheek.scale.set(flat, 1, flat);
      brow.scale.set(1 - 0.36 * bowed, 1, 1 - 0.3 * bowed);
      brow.position.y = 7 - 2 * cross + 1.4 * open * sings - 0.8 * bowed;
      brow.rotation.z = side * (0.42 * cross - 0.16 * open * phrase + 0.1 * bowed) - 0.03 * sin(time * 1.9 + side);
    }
    // Hood: up over him, or back on his shoulders.
    const covered = bowed * (1 - rage);
    hood.rotation.x = mix(-1.62 - 0.06 * sin(time * 1.15), 0.52, covered);
    hood.position.set(0, mix(-1, -1.6, covered), mix(-7.4, -3.4, covered));
    hood.scale.set(1, mix(0.86, 1, covered), mix(0.62, 1, covered));
    stole.rotation.x = 0.02 * sin(time * 1.6) - 0.06 * strike;
    tail.rotation.x = 0.2 * sin(time * 2.2) * sings - 0.3 * strike;

    // The book before him, open to his face or shut on his breast.
    const spread = clamp(open * (1 - strike) + 0.9 * (move === 0 ? 0 : wind) * (1 - rage)), turn = yaw, ahead = mix(20, 29, spread), aside = way * mix(3, 5, spread);
    book.position.set(aside * cos(turn) + ahead * sin(turn), mix(-13, -7, spread) + 1.2 * sin(time * 1.15) - 6 * gone, ahead * cos(turn) - aside * sin(turn));
    book.rotation.set(mix(0.05, 0.5, spread), turn + way * mix(-1.25, 0.12, spread), 0.1 * way * (1 - spread));
    boards.forEach((board, i) => (board.rotation.y = (i ? 1 : -1) * (mix(1.52, 0.34, spread) + 0.05 * sin(time * 1.6) * spread)));
    boards.forEach((board, i) => (board.position.x = (i ? 3 : -3) * (1 - spread)));
    lamps[PAGE] = 0.1 + 0.9 * spread;

    // The candle at his side: alight while it is his turn, and a thread of smoke when it is not.
    const alight = clamp(max(open, rage) + 0.9 * acts) * (1 - gone), waver = 1 + 0.09 * sin(time * 8.3 + way) + 0.06 * sin(time * 21);
    candle.position.set(-way * 25, -48 + 3 * wind + 9 * high * strike, 6 + 3 * strike);
    candle.rotation.set(0.05 * strike, 0, 0.02 * sin(time * 0.9) + 0.16 * strike * (1 - high) - 0.05 * hit + way * 0.3 * gone);
    flame.scale.set(0.05 + 0.95 * alight * (1 + 0.45 * rage), max(0.02, alight * waver * (1 + 0.75 * rage + 0.3 * strike)), 0.05 + 0.95 * alight);
    flame.rotation.z = 0.08 * sin(time * 3.7) + 0.34 * rage + 0.6 * strike;
    lamps[CANDLE] = alight * waver * (1 + 0.35 * rage);
    const smoke = shut * (1 - clamp(alight * 2)) * (1 - gone);
    wisp.scale.set(smoke, max(0.001, smoke * (0.92 + 0.08 * sin(time * 2))), smoke);
    wisp.visible = smoke > 0.01;
    flame.visible = alight > 0.01;
    wisp.rotation.y = time * 0.8;

    for (const { part, side } of flippers) {
      from.set(side * 15.4, 9, 2).applyAxisAngle(Y, yaw);
      if (side === -way) to.set(-way * 25, mix(-6, 4, acts), 6 + 3 * strike);
      else to.copy(book.position).add(HOLD.set(way * 5, -7, 1).applyAxisAngle(Y, yaw));
      lay(part);
    }
    // They drift across to the other, or at you.
    lamps[NOTE] = 1.1;
    notes.forEach((note, i) => {
      const t = (time * 0.42 + i * 0.5) % 1, k = sings * (1 - max(wind, strike)) * sin(PI * t) ** 0.7 * (1 - gone), heads = mix(way, -1, rage);
      note.position.set(heads * (13 + 15 * t) + 2 * sin(time * 2 + i * 2), 34 + 24 * t, 8);
      note.rotation.z = 0.24 * sin(time * 2.6 + i * 2);
      note.visible = k > 0.01;
      note.scale.setScalar(max(0.001, k * 0.9));
    });
  });
  const Y = new three.Vector3(0, 1, 0), HOLD = new three.Vector3();
  kit.stance = ({ time, wind, strike, hit, tell }) => {
    const gone = tell("fallen");
    body.rotation.set(0.06, 0, way * -0.03 * sin(time * 1.15) + 0.07 * strike - 0.07 * wind - 0.16 * hit - 0.25 * way * gone);
    body.position.set(-9 * strike + 4 * wind + 3 * hit, 0, 0);
  };
};

const outline = (n: number, at: (a: number) => P2): P2[] => Array.from({ length: n }, (_, i) => at((i / n) * TAU));

/** The going out: midnight and silver, a thin moon at his throat. */
export const ebb = brother(1, { cloth: ["#4f7fe0", 0.2, 0.36, 0.12], fold: ["#16255e", 0.18, 0.46, 0.04], metal: silver, patch: ["#d6ecff", 0.12, 0.3, 0.45], shine: "#bfe6ff" },
  (part, metal) => part.crescent(metal, 0, -8, 24.6, 5.4, 0.34, 2.5, 1.6));
/** The coming in: wine and gold, and at his throat a sun half out of the water. */
export const flow = brother(-1, { cloth: ["#c2415c", 0.2, 0.36, 0.12], fold: ["#4a1236", 0.18, 0.46, 0.04], metal: gold, patch: ["#ffd98a", 0.12, 0.3, 0.45], shine: "#ffe9b0" },
  (part, metal) => { part.slab(metal, outline(20, (a) => [4 * cos(a), -8 + max(0, 4 * sin(a))]), 25, 1.6, 0.4); times(5, (i) => { const a = PI * (0.1 + i * 0.2); part.plume(metal, 0.6, [5 * cos(a), -8 + 5 * sin(a), 24.4, 0.7], [7.6 * cos(a), -8 + 7.6 * sin(a), 24.2, 0.1]); }); part.plume(metal, 0.6, [-7, -9.6, 24, 0.3], [-3, -8.8, 24.8, 0.8], [0, -10, 24.8, 0.8], [3, -8.8, 24.8, 0.8], [7, -9.6, 24, 0.3]); });
