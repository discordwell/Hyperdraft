// The proofs of what a player types into the search that no answer had (2026-12-24: the search's own "nothing found" in a list of
// a player's questions), by a question's id (test/helpers/proof.ts says how one is written): the end of a run, his deck, his
// trophies, the + on a card, the order of his cards and how one is aimed. The words of a button are held where the button
// is drawn, client/test/wiki.test.tsx.

import { expect } from "vitest";
import type { Action, ExampleSetup, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../helpers/as-it-was.ts";
import { trophyId } from "../../content/keys.ts";
import { TROPHIES } from "../../content/relics.ts";
import type { TrophyKey } from "../../mechanics/types.ts";
import { face } from "../../wiki/pack.ts";
import type { Pressed } from "../helpers/page.ts";
import { pageOf } from "../helpers/page.ts";
import type { Proofs } from "../helpers/proof.ts";
import { HP, WON, atBoss, bars, canPlay, card, end, many, now, onto, play, seen, take, thing, won } from "../helpers/proof.ts";
import { allIn, on, room } from "./against.ts";

/** A room of the pack, its things labelled in the order they stand, the deck dealt in its listed order. */
const fight = (key: string, enemies: readonly string[], deck: ExampleSetup["deck"], act: 1 | 2 = 1): ExampleSetup => ({
  case: pieceCaseId({ key }), difficulty: "regular", hp: HP, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies: Object.fromEntries(enemies.map((e, i) => [e, i + 1])), act,
});
const HELLOS = many(2, "Hello", "hello"), BARS = many(2, "Bars", "put_up_bars"), DUCK = card("Duck", "duck");
const ends = (a: Action): boolean => a.t === "endTurn" && a.payload === "press";
/** Whether a run goes on past a state, or how it ended. */
const endOf = (s: GameState): string => (s.screen.screen === "over" ? s.screen.result : "goes on");

/** A fight on the page that the end of this turn loses: three moths loose at his last health. */
async function lost(difficulty: "regular" | "hard") {
  const s = on(room("moths", ["duck"], 1), difficulty), run = (await pageOf())(s) as Pressed & { readonly obs: () => { readonly screen: { readonly view: string; readonly result?: string } } }, before = JSON.stringify(run.obs());
  expect(run.act("endTurn:press").ok).toBe(true);
  expect(run.obs().screen).toMatchObject({ view: "over", result: "lost" });
  return { run, before };
}

export const PROOFS: Proofs = {
  "win-run": {
    says: "fact",
    shows: "The boss of each act won: the run goes on after the first two and is won with the third. Act 1's boss shut in is a fight won, and with it loose the fight goes on.",
    run: () => {
      expect(game.content.acts.map(({ act }) => endOf(won(atBoss(act, HP))))).toEqual(["goes on", "goes on", "won"]);
      expect(take(allIn(atBoss(1, HP)), ends).screen.screen).toBe("reward");
      expect(take(allIn(atBoss(1, HP), () => false), ends).screen.screen).toBe("encounter");
    },
  },
  "leave-a-fight": {
    says: "no",
    shows: "Turn after turn a fight offers his cards and the ends of the turn and nothing else. On the page, UNDO on Regular goes back to where the fight began, and not to the map before it.",
    run: async () => {
      let s = room("moths", ["duck"]);
      for (let i = 0; i < 3; i++, s = take(s, ends)) expect(legalActions(game, s).filter((l) => l.action.t !== "play" && l.action.t !== "endTurn")).toEqual([]);
      const after = take(won(onto("fight")), (a) => a.t === "takeCard");
      const run = (await pageOf())(after) as Pressed & { readonly obs: () => unknown }, into = (l: { readonly action: Action }): GameState => take(after, (a) => JSON.stringify(a) === JSON.stringify(l.action));
      const goes = legalActions(game, after).find((l) => l.action.t === "travel" && into(l).screen.screen === "encounter")!;
      expect(run.act(goes.key).ok).toBe(true);
      const began = JSON.stringify(run.obs());
      expect(run.act(legalActions(game, into(goes)).find((l) => ends(l.action))!.key).ok).toBe(true);
      expect([run.undo(), JSON.stringify(run.obs()) === began, run.undo()]).toEqual([true, true, false]);
    },
  },
  "why-lost": {
    says: "fact",
    shows: "A run lost on the page has a last fight the button can be asked about, on Regular and on Hard. That it names the turn and the better way is played in client/test/saves.test.tsx.",
    run: async () => {
      for (const difficulty of ["regular", "hard"] as const) await lost(difficulty);
    },
  },
  "try-again": {
    says: "yes",
    shows: "A run lost on the page goes back a step on Regular, and the fight stands as it did before the turn was ended. On Hard it goes back not at all. That UNDO goes on to where the fight began is undo-end-turn's.",
    run: async () => {
      const { run, before } = await lost("regular");
      expect(run.undo()).toBe(true);
      expect(JSON.stringify(run.obs())).toBe(before);
      const hard = await lost("hard");
      expect([hard.run.undoDepth(), hard.run.undo()]).toEqual([0, false]);
    },
  },
  "same-run": {
    says: "no",
    shows: "Twelve runs have twelve maps, and the fights on them and the cards one chooses from after the same fight are not all the same.",
    run: () => {
      const runs = Array.from({ length: 12 }, (_, i) => newRun(game, { seed: seed(i + 1), difficulty: "regular" }));
      expect(new Set(runs.map((s) => JSON.stringify(s.run.map!.stops))).size).toBe(runs.length);
      const met = (s: GameState): string => s.run.map!.stops.map((x) => x.case ?? "").join(), cards = (n: number): string => JSON.stringify(won(onto("fight", undefined, n)).screen);
      expect(new Set(runs.map(met)).size).toBeGreaterThan(6);
      expect(new Set(runs.map((_, i) => cards(i + 1))).size).toBeGreaterThan(6);
    },
  },
  "see-deck": {
    says: "fact",
    shows: "In a fight the page is given the hand, the discard pile card by card and how many are left to draw, which together are the deck, turn after turn. That the corner's sign and D open the deck is packages/shell/test/corner.test.tsx's.",
    run: () => {
      let s = room("moths", ["duck"]);
      const all = Object.keys(s.run.deck).length;
      for (let i = 0; i < 3; i++, s = take(s, ends)) {
        const { screen } = observe(game, s) as { readonly screen: { readonly hand: readonly unknown[]; readonly discard: readonly unknown[]; readonly unseenCount: number } };
        expect([i, screen.hand.length + screen.discard.length + screen.unseenCount]).toEqual([i, all]);
      }
    },
  },
  "card-order": {
    says: "yes",
    shows: "A moth 4 past what it breaks at: Duck leaves 2 extra push, and the Loud 2 of a Hello, Everybody! after it makes that 4. The other way round 6 are there, and Duck leaves 3.",
    plays: (() => {
      const setup = fight("tenant", ["Moth"], [...many(2, "Surprise", "surprise"), DUCK, HELLOS[0]!, BARS[0]!]), scared = [play("Surprise1", "Moth"), play("Surprise2", "Moth"), now(...thing(0, { panic: 4 }))];
      return [
        { setup, script: [...scared, play("Duck"), now(...thing(0, { panic: 2 })), play("Hello1"), now(...thing(0, { panic: 4 }))] },
        { setup, script: [...scared, play("Hello1"), now(...thing(0, { panic: 6 })), play("Duck"), now(...thing(0, { panic: 3 }))] },
      ];
    })(),
  },
  "aim-a-card": {
    says: "fact",
    shows: "Surprise! can be played on either of two moths and not without one, Hello, Everybody! on none and without one. That a drag and a press each do it, and that a card with no target goes anywhere in the room, is client/test/hand.test.tsx's.",
    plays: [{ setup: fight("moths", ["M1", "M2", "M3"], [card("Surprise", "surprise"), ...HELLOS, ...BARS]), script: [now(...["M1", "M2", "M3"].map((m) => canPlay("Surprise", m, true)), canPlay("Surprise", null, false), canPlay("Hello1", "M1", false), canPlay("Hello1", null, true))] }],
  },
  "cage-holds": {
    says: "fact",
    shows: "Three moths stand in one cage, 12 bars hold their push of 12, and one door shuts on the three: the fight is won. Of four Lab Specimens that break, two run in and two stay out.",
    plays: [
      { setup: fight("moths", ["M1", "M2", "M3"], [...HELLOS, ...BARS, DUCK]), script: [play("Hello1"), play("Hello2"), now(...[0, 1, 2].flatMap((n) => thing(n, { inCage: true })), seen("push", 12)), play("Bars1"), play("Bars2"), now(bars(12)), end(), now(WON)] },
      { setup: fight("a2_lab", ["S1", "S2", "S3", "S4"], many(5, "Hello", "hello"), 2), script: [play("Hello1"), play("Hello2"), play("Hello3"), now(...[true, true, false, false].flatMap((inCage, n) => thing(n, { inCage, fright: 12 })))] },
    ],
  },
  "plus-on-a-card": {
    says: "fact",
    shows: "Surprise! frightens the Thing in the Wall 6, and Surprise!+ 9.",
    plays: [false, true].map((better) => ({ setup: fight("padded", ["Wall"], [card("It", "surprise", better), ...many(4, "Duck", "duck")]), script: [play("It", "Wall"), now(...thing(0, { fright: better ? 9 : 6 }))] })),
    run: () => expect((["base", "upgraded"] as const).map((on) => face("surprise", "scare", on))).toEqual([6, 9]),
  },
  "trophies-kept": {
    says: "fact",
    shows: "With thirty trophies he takes one more from a Hard fight, and has thirty-one, the thirty among them.",
    run: () => {
      const thirty = (Object.keys(TROPHIES) as TrophyKey[]).slice(0, 30).map(trophyId);
      const s = won(onto("hard", (run) => void run.relics.splice(0, run.relics.length, ...thirty))), after = take(s, (a) => a.t === "takeRelic");
      expect(after.run.relics).toHaveLength(31);
      expect(after.run.relics.slice(0, 30)).toEqual(thirty);
    },
  },
};
