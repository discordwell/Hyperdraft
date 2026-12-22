// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the engine belies fails by the question's own words. As Last Train's
// (games/last-train/test/wiki-questions.test.ts), each proof plays the contrast too.

import { describe, expect, it } from "vitest";
import type { Check, DeckEntry, ExampleSetup, ExampleStep, Json, MechAction, MechCheck } from "../../../packages/core/src/index.ts";
import { runExample } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { CAGE } from "../mechanics/types.ts";
import { QUESTIONS } from "../wiki/questions.ts";

type Step = ExampleStep<MechCheck, MechAction>;
type Play = { readonly setup: ExampleSetup; readonly script: readonly Step[] };
/** `says` is the way the answer goes, held against its first word; `shows` says in a line what is played. */
type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly plays: readonly Play[] };

const card = (label: string, key: KindKey): DeckEntry => ({ label, card: kindId(key), upgraded: false });
/** A room of the pack on Regular, the deck drawn in its listed order, five a turn. */
const fight = (room: ExampleSetup["case"], enemies: Readonly<Record<string, number>>, deck: readonly DeckEntry[]): ExampleSetup => ({ case: room, difficulty: "regular", hp: 70, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label)], picks: [], enemies });
/** One Hall Moth: nerve 8, push 4. */
const TENANT = (deck: readonly DeckEntry[]): ExampleSetup => fight(pieceCaseId({ key: "tenant" }), { Moth: 1 }, deck);
const play = (c: string, target: string | null = null): Step => ({ act: { do: "play", card: c, target } });
const end = (payload: "press" | "hold" = "press"): Step => ({ act: { do: "endTurn", payload } });
const seen = (at: string, is: Json): MechCheck => ({ check: "observed", id: CAGE, at, is });
const events = (...are: string[]): MechCheck => ({ check: "events", id: CAGE, are });
/** The thing at a place in board order: its Fright, panic and push, and whether it is in the cage. */
const thing = (n: number, t: { readonly fright?: number; readonly panic?: number; readonly push?: number; readonly inCage?: boolean }): MechCheck[] => Object.entries(t).map(([k, v]) => seen(`things.${n}.${k}`, v as Json));
const now = (...checks: (Check | MechCheck)[]): Step => ({ expect: checks });

const HELLOS = [card("Hello1", "hello"), card("Hello2", "hello"), card("Bars1", "put_up_bars")];
const HELLO_AND_SURPRISE = [card("Surprise", "surprise"), card("Hello", "hello"), card("Bars1", "put_up_bars")];

const PROOFS: Readonly<Record<string, Proof>> = {
  "break-exact": {
    says: "fact",
    shows: "Hello, Everybody! twice brings the Hall Moth to exactly its nerve: no panic, its own push. Surprise! and one Hello go 2 past it: 2 panic, 2 more push.",
    plays: [
      { setup: TENANT(HELLOS), script: [play("Hello1"), now(...thing(0, { fright: 4, inCage: false })), play("Hello2"), now(...thing(0, { fright: 8, panic: 0, push: 4, inCage: true }))] },
      { setup: TENANT(HELLO_AND_SURPRISE), script: [play("Surprise", "Moth"), play("Hello"), now(...thing(0, { fright: 10, panic: 2, push: 6, inCage: true }))] },
    ],
  },
  "break-many": {
    says: "fact",
    shows: "Three Hall Moths broken by the same card push 4 each on one cage, and one door shuts on the three.",
    plays: [
      {
        setup: fight(fightId("moths"), { Moth1: 1, Moth2: 2, Moth3: 3 }, [...HELLOS, card("Bars2", "put_up_bars"), card("Duck", "duck")]),
        script: [play("Hello1"), play("Hello2"), now(...[0, 1, 2].flatMap((n) => thing(n, { panic: 0, inCage: true })), seen("push", 12)), play("Bars1"), play("Bars2"), end(), now({ check: "ended", result: "victory" })],
      },
    ],
  },
  "past-nerve": {
    says: "no",
    shows: "4 Fright past the Hall Moth's nerve is 4 panic: it pushes 8, not its 4, and 6 bars that would have held it don't.",
    plays: [
      {
        setup: TENANT([card("Surprise1", "surprise"), card("Surprise2", "surprise"), card("Still", "hold_still"), card("Bars1", "put_up_bars")]),
        script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), now(...thing(0, { fright: 12, panic: 4, push: 8, inCage: true })), play("Still"), now(...thing(0, { panic: 0, push: 4, inCage: true }))],
      },
    ],
  },
  "loud-in-cage": {
    says: "yes",
    shows: "A Hello, Everybody! played after an exact break puts its Loud on the moth in the cage as panic. Put Up Bars, which is quiet, puts none.",
    plays: [
      {
        setup: TENANT([card("Hello1", "hello"), card("Hello2", "hello"), card("Bars1", "put_up_bars"), card("Hello3", "hello")]),
        script: [play("Hello1"), play("Hello2"), play("Bars1"), now(...thing(0, { panic: 0, push: 4, inCage: true })), play("Hello3"), now(events("panicked:2/Hello3"), ...thing(0, { panic: 2, push: 6, inCage: true }))],
      },
    ],
  },
  "hits-count": {
    says: "fact",
    shows: "Over Your Shoulder on a Jittery SCP-096 lands its Jittery twice and its Loud 1 once, and Got You Again counts the five aims before it. Under Megaphone on a filmed one, his Hype and On Camera's Hype land twice.",
    plays: [
      {
        setup: fight(pieceCaseId({ key: "room_096" }), { Y: 1, G: 2 }, [card("Peek", "peekaboo"), card("Shoulder", "over_shoulder"), card("Again", "got_you"), card("Duck", "duck"), card("Bars", "put_up_bars")]),
        script: [
          play("Peek", "Y"),
          now(...thing(0, { fright: 6 })),
          // Twice: its 3 Jittery and 4; then Loud 1, on it and on the guard.
          play("Shoulder", "Y"),
          now(...thing(0, { fright: 6 + 2 * (3 + 4) + 1 }), ...thing(1, { fright: 1 })),
          // Its 3 Jittery, 4, and 4 for each of the five times before it; then Loud 1.
          play("Again", "Y"),
          now(...thing(0, { fright: 21 + 3 + 4 + 4 * 5 + 1 })),
        ],
      },
      {
        setup: fight(pieceCaseId({ key: "room_096" }), { Y: 1, G: 2 }, [card("Thumb", "thumbnail"), card("Mega", "megaphone"), card("Shoulder", "over_shoulder"), card("Duck", "duck"), card("Bars", "put_up_bars")]),
        script: [
          play("Thumb", "Y"),
          play("Mega"),
          now(...thing(0, { fright: 7 }), seen("hype", 2)),
          // His 2 Hype and 4, which On Camera pays 1 for; then his 3 and 4, paid 1 again; then Loud 1.
          play("Shoulder", "Y"),
          now(...thing(0, { fright: 7 + (2 + 4) + (3 + 4) + 1 }), seen("hype", 4)),
        ],
      },
    ],
  },
  "calm-stays": {
    says: "no",
    shows: "Duck and then Hold Still on a moth 4 past its nerve: half its panic, then none, and it is in the cage all the while.",
    plays: [
      {
        setup: TENANT([card("Surprise1", "surprise"), card("Surprise2", "surprise"), card("Duck", "duck"), card("Still", "hold_still"), card("Bars1", "put_up_bars")]),
        script: [play("Surprise1", "Moth"), play("Surprise2", "Moth"), play("Duck"), now(...thing(0, { panic: 2, inCage: true })), play("Still"), now(...thing(0, { fright: 8, panic: 0, inCage: true }))],
      },
    ],
  },
};

const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id and one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    expect([...ids].sort()).toEqual(Object.keys(PROOFS).sort());
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      for (const p of proof.plays) expect(runExample(game, { id, title: q, teaches: [], ...p }).failures).toEqual([]);
    });
  }
});
