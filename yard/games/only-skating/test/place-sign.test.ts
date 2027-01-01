// The sign of every place, a picture and a number, and what is said of it under the pointer. 5.129, the owner, 2026-12-23: a sign and a number,
// and the odd rule in one or two plain sentences; the wiki has the rest.

import { expect, it } from "vitest";
import type { CardUid, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER } from "../content/keys.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { spotKeys, spotSays } from "../mechanics/line/spots.ts";
import type { Kind } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { edit, endTurn, lineIn, plantHand, play, read } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const trickOf = (s: GameState) => viewOf(s).spot.trick!;
const says = (s: GameState): string => { const { n = "", bad = false } = trickOf(s)?.sign ?? {}; return `${n}${bad ? " in red" : ""}`; };
/** A Pressure Flip or whatever else is played, in the hand again. */
const held = (s: GameState, keys: readonly string[]): readonly [GameState, ...CardUid[]] => { const x = plantHand(game, s, keys); return [x, ...read(game, x).enc.piles.hand.map((h) => h.uid)]; };
const skipped = (s: GameState, uid: CardUid): string | undefined => viewOf(s).skipped[String(uid)];

it("every place is explained in two sentences at most", () => {
  for (const key of spotKeys())
    for (const difficulty of ["regular", "hard"] as const) {
      const { rule, sign } = trickOf(spotFight(key, { difficulty })), tag = sign.priced;
      for (const x of [rule, ...(tag === undefined ? [] : [`${tag.rule} ${tag.says}`])]) expect([x.split(/[.!?](?:\s|$)/).filter((y) => y !== "").length <= 2, x.length <= 160], `${key}: ${x}`).toEqual([true, true]);
    }
});

// Regression (2026-12-24, played by thumb): the Wrights' Shrine said 3/3 beside 25 coin for a line that began with a spin and ended with a hand
// trick, and the landing paid nothing.
it("a place's count is full where a landing then does what the place asks, and nowhere else", () => {
  // Lines of three by the first and the last of them, and longer ones of one kind and of all in turn, worth more each time or all the same.
  const lines: readonly (readonly (readonly [number, Kind])[])[] = [
    ...KINDS.flatMap((a) => KINDS.map((b) => [[4, a], [4, "flip"], [4, b]] as const)),
    ...[4, 5, 6, 7].flatMap((n) => [1, 4].flatMap((every) => [0, 3].map((up) => Array.from({ length: n }, (_, i) => [4 + up * i, KINDS[i % every]!] as const)))),
  ];
  const full = new Set<string>();
  for (const key of spotKeys()) {
    const fight = edit(game, unhurt(spotFight(key)), (es) => es.enc.enemies.forEach((e) => void (e.hp = 9000)));
    // Where the place does it by itself nothing is asked of her.
    if (!/^\d+\/\d+$/.test(says(fight)) || /by itself/.test(spotSays(key, true)!.rule)) continue;
    for (const tricks of lines) {
      const s = tricksFor(fight, tricks), count = /^(\d+)\/(\d+)$/.exec(trickOf(s).sign.n ?? "");
      if (count === null || trickOf(s).here === "place") continue;
      const es = read(game, s), l = lineIn(game, s), said = `${key}, ${tricks.map(([n, k]) => `${k} ${n}`).join(", ")}: ${says(s)}`;
      const does = es.enc.enemies.map((e) => landingOf(es, l, e.uid as number)).some((x) => x.trick !== undefined && x.trick.step !== true);
      if (count[1] === count[2]) full.add(key);
      // Until she lands at the Crater each ride up pays more, and the first pays already.
      if (count[1] === count[2] || key !== "a2-bowl") expect([does, says(s).includes("red") && does], said).toEqual([count[1] === count[2], false]);
    }
  }
  expect(full.size).toBeGreaterThan(4);
});

// Regression (2026-12-25, somebody new to it): with a plain card alone in the line the Plaza's sign said the price of one trick, and the landing took six times that.
// (The Plaza has no price since 2027-01-01.)
it("a place's price is what the landing takes, whatever is on the line", () => {
  const price = (s: GameState): number => Number(trickOf(s).sign.marks.find((m) => m.does === "costs" || m.does === "hits")!.n!.replace("\u2212", ""));
  const takes = (s: GameState): number => 999 - endTurn(game, s, `land:${standing(s)[0]!.uid}`).state.run.hp;
  const quiet = edit(game, unhurt(spotFight("a3-blind")), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { justIn: true, hp: 9000 })));
  const [one, ollie] = held(quiet, ["ollie"]), plain = play(game, one, ollie!).state, tricks = tricksFor(quiet, KINDS.map((k) => [3, k]));
  expect([price(plain), price(tricks)]).toEqual([takes(plain), takes(tricks)]);
});

// Regression (played by hand, 2026-12-28): Cannonball cleared a room of Load-Bearing and LAND the next one in the same turn. The sign said 15 coin for
// each that fell, and the first room cost her nothing: whoever was to take it fell before anybody moved.
it("two rooms cleared in one turn cost her both, whoever has fallen by then", () => {
  const room = (s: GameState, kind: Kind, n: number): GameState => tricksFor(s, Array.from({ length: n }, () => [900, kind] as const));
  /** The first room by Cannonball, which has three hand tricks of its own, on a line of `n` of `kind`; the second by LAND, on spins, which cost health. */
  const cleared = (kind: Kind, n: number) => {
    const [s, cannonball] = held(unhurt(spotFight("a3-private", { gold: 200 }, [...STARTER, "cannonball"])), ["cannonball"]);
    const first = play(game, room(s, kind, n), cannonball!).state, second = room(edit(game, first, (es) => void es.enc.enemies.splice(1)), "spin", 3);
    return { first, next: endTurn(game, second, `land:${standing(second)[0]!.uid}`).state };
  };
  const hands = cleared("hands", 3), flips = cleared("flip", 4), spins = cleared("spin", 4), drawn = (s: GameState): number => read(game, s).enc.piles.hand.length;
  expect([hands.first.run.gold, hands.next.run.gold]).toEqual([150, 150]);
  expect(drawn(spins.next) - drawn(flips.next)).toBe(2);
});

// Regression (2026-12-24, somebody new to it): "While both stand, land four tricks, each worth more", and an Ollie laid among them was counted for
// one; the Holy Stair said =1 and the Bell Tower 3 whatever lay in the line.
it("where a place counts her tricks its number moves with each, and a plain card that would not count says so in the hand", () => {
  let counting = 0;
  for (const key of spotKeys()) {
    const [s, flip, ollie] = held(spotFight(key), ["ollie_flip", "ollie"]);
    if (skipped(s, ollie!) === undefined) continue;
    counting++;
    expect([skipped(s, flip!), says(play(game, s, ollie!).state)], key).toEqual([undefined, says(s)]);
    expect(says(play(game, s, flip!).state), key).not.toBe(says(s));
  }
  expect(counting).toBeGreaterThan(3);
});

it("a count of rising tricks starts again at one worth no more, which says so before it is laid", () => {
  const [up, flip] = held(tricksFor(spotFight("a2-air"), [[2, "flip"], [4, "flip"]]), ["ollie_flip"]), [low, same] = held(tricksFor(spotFight("a2-air"), [[2, "flip"], [30, "flip"]]), ["ollie_flip"]);
  expect([says(up), says(play(game, up, flip!).state), skipped(up, flip!)]).toEqual(["2/4", "3/4", undefined]);
  expect([says(low), says(play(game, low, same!).state), skipped(low, same!) !== undefined]).toEqual(["2/4", "1/4", true]);
});

// Regression (2026-12-25): a trick done a third and a fourth time, with no symbol left on it, was still two of the Plaza's six.
it("a card done so often that no symbol of it is left counts for nothing", () => {
  let s = spotFight("a3-ledges");
  const said = [1, 2, 3, 4].map(() => { const [x, flip] = held(s, ["ollie_flip"]); s = play(game, x, flip!).state; return says(s); });
  expect(said).toEqual(["1/6", "2/6", "2/6", "2/6"]);
});
