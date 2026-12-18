// The share probe on a game whose cards are laid in the turn's end (ask delve A3-share-laid): the second game lays every
// card in its Work, so a probe that looked for each card's `play` found none, read every card "never playable on a probe"
// and every share 0. It now lays each card alone through the defining module's payload, and reads what the card does
// against the turn's end that lays nothing. Held on the X4 fixture, whose cairn stacks cards from the hand as the turn
// ends and takes the foes' hits before Block, with its height declared as a count: a stone that is not an attack raises
// it, and a strike neither raises nor reads it.

import { describe, expect, it } from "vitest";
import type { CountDef, Game } from "@yard/core";
import { makeBot, readShare, seedsOf } from "../src/index.ts";
import { cairn, fixture, stackOf } from "./contract/fixture.ts";

type Cairn = { height: number };

const HEIGHT: CountDef = {
  id: "height",
  name: "the cairn's height",
  on: "fight",
  read: (_es, s) => (s as unknown as Cairn).height,
  set: (_es, s, n) => void ((s as unknown as Cairn).height = n),
  says: "Each stone that is not an attack raises the cairn, and the cairn takes the foes' hits before Block.",
  claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "guards", when: "foes" }] },
  mechanic: "cairn",
};

/** The fixture with the cairn's height declared as a count of its core mechanic. */
const counted: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: { ...cairn, counts: [HEIGHT] } } } };

const read = () => readShare(counted, makeBot(counted, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, relicFights: 0 });
const kinds = (type: (t: string) => boolean): string[] =>
  Object.values(counted.content.cards)
    .filter((d) => d.type !== "junk" && type(d.type))
    .map((d) => d.id)
    .sort();

describe("the share probe on a game whose cards are laid in the turn's end", () => {
  it("lays every card, and finds the stones that raise the cairn", () => {
    const share = read();
    expect(share.probes).toBeGreaterThan(0);
    expect(share.unplayed).toEqual([]);
    const makes = Object.entries(share.cards)
      .filter(([, r]) => (r["cairn.height"] ?? []).includes("makes"))
      .map(([id]) => id)
      .sort();
    expect(makes).toEqual(kinds((t) => t !== "attack"));
  }, 120_000);

  // The cairn takes the foes' hits on every turn's end, whatever is laid: taken away, the hero is hit harder after a
  // strike as after a turn that lays nothing. That is the turn's, so a strike, which never reads the cairn, pays nothing.
  it("reads a laid card against the turn's end that lays nothing: a strike neither makes nor pays the cairn", () => {
    const share = read();
    for (const id of kinds((t) => t === "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).toEqual([]);
  }, 120_000);

  // A count the turn's end raises whatever is laid (as the second game's standing things dig and ring on every Work) is
  // the turn's: read against the turn that lays nothing, a strike laid on it does not make it.
  it("does not credit a laid card with what the turn's end raises on its own", () => {
    const turnEnd = cairn.hooks!.turnEnd!;
    const settling: Game = {
      ...counted,
      rules: {
        ...counted.rules,
        mechanics: {
          ...counted.rules.mechanics,
          defining: {
            ...cairn,
            counts: [HEIGHT],
            hooks: {
              ...cairn.hooks,
              turnEnd: (es, s, end) => {
                turnEnd(es, s, end);
                (s as unknown as Cairn).height += 1;
              },
            },
          },
        },
      },
    };
    const share = readShare(settling, makeBot(settling, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, relicFights: 0 });
    for (const id of kinds((t) => t === "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).not.toContain("makes");
    for (const id of kinds((t) => t !== "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).toContain("makes");
  }, 120_000);

  // The probe's card joins at the tier a card found in the run does (core foundTier, the starter's tier). It joined at
  // tier 0, which the second game's runs never hold (its starter is stone, tier 1), and a Pick a tier below the seam's
  // reach digs nothing: no Pick made the ore dug. Here a stone below the starter's tier is rubble the cairn does not work.
  it("probes a card at the tier a card found in the run joins at", () => {
    const turnEnd = cairn.hooks!.turnEnd!;
    const dressed: Game = {
      ...counted,
      content: { ...counted.content, tuning: { ...counted.content.tuning, starterTier: 1 } },
      rules: {
        ...counted.rules,
        mechanics: {
          ...counted.rules.mechanics,
          defining: {
            ...cairn,
            counts: [HEIGHT],
            hooks: {
              ...cairn.hooks,
              turnEnd: (es, s, end) => turnEnd(es, s, { ...end, payload: (stackOf(end.payload) ?? []).filter((u) => (es.run.deck[u]?.tier ?? 0) >= 1).join(",") }),
            },
          },
        },
      },
    };
    const share = readShare(dressed, makeBot(dressed, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, relicFights: 0 });
    for (const id of kinds((t) => t !== "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).toContain("makes");
  }, 120_000);
});
