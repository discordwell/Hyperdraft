// The Beast's acts (skin/acts.ts; BRIEF 5.99, 2026-12-22): each card's blow is seen, by a row of its own that no other
// card shares, and he plays it where the card acts: there by the blow's frame, home after it, and an act cut short by the
// next card goes on from where he stands. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/hero-acts.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { ACTS, CHASE, DOOR, actNamed, goesTo, keyOf } from "../skin/acts.ts";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { ROOM } from "../skin/hero.ts";
import { MOTIONS } from "../skin/motions.ts";
import { PROP_NAMES } from "../skin/props.ts";
import { inFight } from "../skin/theatre.tsx";
import { HERO } from "../shape.tsx";

const CARDS = Object.keys(game.content.cards);
const NAMES = [...CARDS, CHASE, DOOR];

/** A thing half his height, two and a half heights off. */
const THING = { across: 2.5, up: -0.25, tall: 0.5 };
const act = (name: string, at: number, began = 1): Act => {
  const row = actNamed(name);
  return { name, began, at, to: row !== null && goesTo(row) ? THING : null, blows: { landed: at >= 0.5 ? 1 : 0, of: 1, next: 0 } };
};

type Him = ReturnType<typeof inFight>;
/** Plays him through an act from `from` to `to`, a frame every 17 ms of 700, and says where the last one put him. */
function play(him: Him, name: string, from: number, to: number, began = 1): readonly [number, number] {
  let place: readonly [number, number] = [0, 0];
  for (let at = from; ; at = Math.min(to, at + 0.024)) {
    place = him.animate(began + at * 0.7, 0, 0, act(name, at, began)) ?? [0, 0];
    if (at >= to) return place;
  }
}

describe("the Beast's acts", () => {
  it("gives every card a row of its own, and no family's stand-in", () => {
    expect(CARDS.filter((id) => ACTS[keyOf(id)] === undefined)).toEqual([]);
  });

  it("has no two cards do the same: another motion, another thing in his hand, or another place", () => {
    const seen = new Map<string, string[]>();
    for (const id of CARDS) {
      const row = ACTS[keyOf(id)]!, says = JSON.stringify([row.motion, row.hand ?? "bare", row.hand === undefined ? row.stand ?? MOTIONS[row.motion].stand : ""]);
      seen.set(says, [...(seen.get(says) ?? []), id]);
    }
    expect([...seen.values()].filter((ids) => ids.length > 1)).toEqual([]);
  });

  it("names no card the pack does not have, and builds nothing no card holds", () => {
    const ids = new Set(Object.keys(game.content.cards).map(keyOf));
    expect(Object.keys(ACTS).filter((key) => !ids.has(key))).toEqual([]);
    const held = new Set(NAMES.map((name) => actNamed(name)?.hand));
    expect(PROP_NAMES.filter((name) => !held.has(name))).toEqual([]);
  });

  it("goes to the thing for every card that aims at one", () => {
    const aims = Object.values(game.content.cards).filter((card) => /"sel":"chosen"/.test(JSON.stringify(card)));
    expect(aims.length).toBeGreaterThan(20);
    expect(aims.map((card) => card.id).filter((id) => !goesTo(actNamed(id)!))).toEqual([]);
  });

  it("goes where the card acts, and is there on the blow's frame, and home after it", { timeout: 60_000 }, () => {
    const him = inFight(HERO);
    const wrong: string[] = [];
    NAMES.forEach((name, k) => {
      const row = actNamed(name)!, began = 10 * (k + 1);
      const [across, up] = play(him, name, 0, 0.5, began);
      const stand = row.stand ?? MOTIONS[row.motion].stand;
      const off = Math.abs(across - (goesTo(row) ? THING.across : stand === "door" ? ROOM.cage[1] : 0));
      if (off > 1) wrong.push(`${name} strikes from ${across.toFixed(2)}`);
      if (up > 0.5) wrong.push(`${name} is ${up.toFixed(2)} off the floor`);
      const home = play(him, name, 0.5, 1, began);
      if (Math.abs(home[0]) + Math.abs(home[1]) > 0.01) wrong.push(`${name} ends at ${home[0].toFixed(2)}, ${home[1].toFixed(2)}`);
    });
    expect(wrong).toEqual([]);
  });

  it("goes on from where he stands when the next card cuts an act short, and walks home when none does", () => {
    const him = inFight(HERO);
    const [there] = play(him, "beast_surprise", 0, 0.6, 1);
    expect(there).toBeGreaterThan(1.5);
    const [next] = him.animate(1.44, 0, 0, act("beast_put_up_bars", 0, 1.44)) ?? [0];
    expect(Math.abs(next - there)).toBeLessThan(0.05);
    const [cut] = play(him, "beast_put_up_bars", 0, 0.2, 1.44);
    const [first] = him.animate(1.6, 0, 0, null) ?? [0];
    expect(Math.abs(first - cut)).toBeLessThan(0.15);
    for (let t = 1.62; t < 2.1; t += 0.017) him.animate(t, 0, 0, null);
    expect(him.animate(2.1, 0, 0, null)).toEqual([0, 0]);
  });

  it("is asked for his cards alone: a pose that is no card's keeps the stage's own blow", () => {
    const { plays } = inFight(HERO) as { plays?: (name: string) => boolean | "goes" };
    expect(CARDS.map((id) => plays?.(id)).every((x) => x === "goes")).toBe(true);
    // Nor does a thing play one: its own acts are its rule's (foe-acts.ts).
    const { plays: thing } = inFight("enemy/beast_moth");
    expect([plays?.("attack"), plays?.("play"), ...["attack", "play", ...CARDS].map((x) => thing?.(x))].filter((x) => x !== false)).toEqual([]);
  });
});
