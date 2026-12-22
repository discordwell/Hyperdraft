// The Kennel Dog (mechanics/cage/foes/kennel_dog.ts): every loud card of his is louder while it is not shut in.

import { describe, expect, it } from "vitest";
import { legalActions, observe } from "../../../../packages/core/src/index.ts";
import { KIND_KEYS } from "../../mechanics/cage/cards.ts";
import { act, cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight, i: number): number => frightOf(f.s, thingAt(f.s, i, f.game), f.game);
const landed = (f: FoeFight): number => cageIn(f.s, f.game).sound?.landed ?? 0;
/** The Loud a card of the hand says it lands with, and the dogs' part of it; undefined where it says only what is printed. */
const says = (f: FoeFight, card: number): { readonly n: number; readonly louder?: number } | undefined => viewOf(f).now?.[String(f.hand[card])]?.find((a) => a.louder !== undefined);
const words = (f: FoeFight, card: number): string => {
  const { screen } = observe(f.game, f.s);
  return screen.view === "encounter" ? screen.hand.find((c) => c.uid === f.hand[card])!.text : "";
};

describe("the Kennel Dog", () => {
  it.each([[false, 1], [true, 2]] as const)("makes a loud card louder, 1 and 2 on Hard, and the card says so first (hard %s)", (hard, n) => {
    const f = foeFight(["kennel_dog", "security"], ["encore", "put_up_bars"], { hard });
    expect(says(f, 0)).toMatchObject({ n: 3 + n, louder: n });
    expect(words(f, 0)).toContain(`Loud 3 (${3 + n} now).`);
    const g = playIn(f, 0);
    expect([landed(g), fright(g, 0), fright(g, 1)]).toEqual([3 + n, 3 + n, 3 + n]);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "barks", on: { card: f.hand[0] }, n }]);
    expect(g.said).toEqual([`The barking makes Encore ${n} louder.`]);
    // A quiet card stays quiet.
    const quiet = playIn(f, 1);
    expect([says(f, 1), quiet.signs, fright(quiet, 1)]).toEqual([undefined, [], 0]);
  });

  it("each adds its own, in the open cage too: three make a Loud 1 card Loud 7 on Hard, said once", () => {
    const f = foeFight([{ key: "kennel_dog", in: true }, "kennel_dog", "kennel_dog", "security"], ["surprise"], { hard: true });
    expect(says(f, 0)).toMatchObject({ n: 7, louder: 6 });
    const g = playIn(f, 0, 3);
    expect([landed(g), g.signs]).toEqual([7, [{ foe: f.things[0], kind: "barks", on: { card: f.hand[0] }, n: 6 }]]);
  });

  it("one shut in barks no more, with the card that shut it in too", () => {
    const f = foeFight([{ key: "kennel_dog", in: true }, "kennel_dog", "security"], ["slam", "encore"], { hard: true, bars: 20 });
    expect([says(f, 0)?.n, says(f, 1)?.n]).toEqual([5, 7]);
    const g = playIn(f, 0);
    expect([cageIn(g.s, g.game).cells.length, landed(g), says(g, 1)?.n]).toEqual([1, 5, 5]);
  });

  it("a loud card something hushed stays hushed", () => {
    const f = playIn(foeFight(["kennel_dog", "security"], ["quiet_set", "encore"]), 0);
    expect(says(f, 1)).toBeUndefined();
    const g = playIn(f, 1);
    expect([landed(g), g.signs]).toEqual([0, []]);
  });

  it("comes before Louder!, which doubles it with the rest", () => {
    const f = foeFight(["kennel_dog", "security"], ["encore"], { hard: true, before: (_es, c) => void (c.louder = 1) });
    expect(says(f, 0)).toMatchObject({ n: 10, louder: 2 });
    const g = playIn(f, 0);
    expect([landed(g), g.signs[0]!.n]).toEqual([10, 2]);
  });

  it("what a Typewriter types is not raised again", () => {
    const turn = asShown(playIn(foeFight(["typewriter", "kennel_dog", "security"], ["encore"], { hard: true }), 0));
    expect(turn.signs).toEqual([expect.objectContaining({ kind: "types", n: 5 })]);
    expect(fright(turn.after, 2)).toBe(10);
  });

  it("the number on every card of the game is the one it lands with", () => {
    let loud = 0;
    for (const k of KIND_KEYS)
      for (const tier of [0, 1]) {
        const f = foeFight(["kennel_dog", "kennel_dog", "security"], [[k, tier], "encore", "duck"], { hard: true });
        const plays = legalActions(f.game, f.s).filter((l) => l.key.startsWith(`play:${f.hand[0]}`));
        if (plays.length === 0) continue;
        const { state } = act(f.s, plays[plays.length - 1]!.key, f.game);
        const after = read(state, f.game);
        // One that waits for a choice of his lands after it.
        if (after.enc.pending !== null) continue;
        const n = cageIn(state, f.game).sound?.landed;
        expect([k, tier, says(f, 0)?.n]).toEqual([k, tier, n]);
        if (n !== undefined) loud += 1;
      }
    expect(loud).toBeGreaterThan(60);
  });

  it("nerve 20, push 8, a nip of 5 on its first turn, then 5 twice and 11", () => {
    const f = foeFight(["kennel_dog"]);
    expect([lineOf(f, 0).nerve, lineOf(f, 0).push]).toEqual([20, 8]);
    const first = asShown(f), second = asShown(first.after);
    expect([first.lost, second.lost, asShown(second.after).lost]).toEqual([5, 10, 11]);
  });
});
