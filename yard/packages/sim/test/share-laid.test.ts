// The share probe on a game whose cards are laid in the turn's end (ask delve A3-share-laid): the second game lays every
// card in its Work, so a probe that looked for each card's `play` found none, read every card "never playable on a probe"
// and every share 0. It now lays each card alone through the defining module's payload, and reads what the card does
// against the turn's end that lays nothing. Held on the X4 fixture, whose cairn stacks cards from the hand as the turn
// ends and takes the foes' hits before Block, with its height declared as a count: a stone that is not an attack raises
// it, and a strike neither raises nor reads it. Beside it a face course, laid on blocks the way the second game lays its
// row: where a card goes is what it does there, and the module lists one row for two copies of a card.

import { describe, expect, it } from "vitest";
import type { CardUid, CountDef, EncSim, Game } from "@yard/core";
import { defOf } from "@yard/core";
import { makeBot, readShare, seedsOf } from "../src/index.ts";
import { WIDTH, cairn, fixture, stackOf } from "./contract/fixture.ts";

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

const readOf = (game: Game) => readShare(game, makeBot(game, { bot: "greedy" }), { seeds: seedsOf("dev", 2), difficulty: "hard", probes: 8, relicFights: 0 });
const read = () => readOf(counted);

/** The last of the face course's three blocks: only a stone laid there is worked, as the second game digs only at its seam's face. */
const FACE = 2;

/** The stones a face payload lays, `uid@block` joined by commas; "" lays nothing. Null when the text is not one. */
function laidOf(payload: string): { uid: CardUid; at: number }[] | null {
  if (payload === "") return [];
  const out: { uid: CardUid; at: number }[] = [];
  for (const part of payload.split(",")) {
    const m = /^([1-9][0-9]{0,8})@([0-9])$/.exec(part);
    if (m === null || Number(m[2]) > FACE) return null;
    out.push({ uid: Number(m[1]) as CardUid, at: Number(m[2]) });
  }
  return out;
}

/**
 * The cairn laid on a course of three blocks: each card in each place, a stone on a block other than the face falling
 * away unworked. With `oneForKind` the module lists one row for two copies of a card at one tier on one block, the
 * first in the hand laid (as the second game's `grown` does), so a probe's card, put in the hand last, has no row of
 * its own where the hand holds its like.
 */
function faced(oneForKind: boolean): Game {
  const stones = (es: EncSim): CardUid[] => es.enc.piles.hand.map((h) => h.uid).filter((u) => defOf(es.game, es.run, u).type !== "junk");
  const rows = (es: EncSim, skip: readonly CardUid[]): string[] => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const uid of stones(es)) {
      if (skip.includes(uid)) continue;
      const c = es.run.deck[uid]!;
      for (let at = 0; at <= FACE; at++) {
        const key = oneForKind ? `${c.card}:${c.tier}@${at}` : `${uid}@${at}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(`${uid}@${at}`);
      }
    }
    return out;
  };
  const turnEnd = cairn.hooks!.turnEnd!;
  return {
    ...counted,
    rules: {
      ...counted.rules,
      mechanics: {
        ...counted.rules.mechanics,
        defining: {
          ...cairn,
          counts: [HEIGHT],
          hooks: { ...cairn.hooks, turnEnd: (es, s, end) => turnEnd(es, s, { ...end, payload: (laidOf(end.payload) ?? []).filter((l) => l.at === FACE).map((l) => l.uid).join(",") }) },
          endTurn: {
            none: () => "",
            menu: (es) => ["", ...rows(es, [])],
            problem: (es, payload) => {
              const laid = laidOf(payload);
              if (laid === null) return `"${payload}" is not a row of stones`;
              if (laid.length > WIDTH) return `at most ${WIDTH} stones a turn`;
              if (new Set(laid.map((l) => l.uid)).size !== laid.length) return "a card is laid once";
              const can = new Set(stones(es));
              return laid.every((l) => can.has(l.uid)) ? null : "only cards in your hand that are not Junk are laid";
            },
            name: (payload, card) => (payload === "" ? "end turn" : `lay ${(laidOf(payload) ?? []).map((l) => `${card(l.uid)} on ${l.at}`).join(", ")}`),
            cards: (payload) => (laidOf(payload) ?? []).map((l) => l.uid),
            search: {
              seeds: (es) => ["", ...rows(es, [])],
              grow: (es, payload) => {
                const laid = laidOf(payload) ?? [];
                return laid.length === 0 || laid.length >= WIDTH ? [] : rows(es, laid.map((l) => l.uid)).map((r) => `${payload},${r}`);
              },
            },
          },
        },
      },
    },
  };
}
const kinds = (type: (t: string) => boolean): string[] =>
  Object.values(counted.content.cards)
    .filter((d) => d.type !== "junk" && type(d.type))
    .map((d) => d.id)
    .sort();

describe("the share probe on a game whose cards are laid in the turn's end", () => {
  // Stays: Delve!: every share was told as 0, 17 December 2026.
  it("lays every card, and finds the stones that raise the cairn", () => {
    const share = read();
    expect(share.probes).toBeGreaterThan(0);
    expect(share.unplayed).toEqual([]);
    const makes = Object.entries(share.cards)
      .filter(([, r]) => (r["cairn.height"] ?? []).includes("makes"))
      .map(([id]) => id)
      .sort();
    expect(makes).toEqual(kinds((t) => t !== "attack"));
  });

  // The cairn takes the foes' hits on every turn's end, whatever is laid: taken away, the hero is hit harder after a
  // strike as after a turn that lays nothing. That is the turn's, so a strike, which never reads the cairn, pays nothing.
  it("reads a laid card against the turn's end that lays nothing: a strike neither makes nor pays the cairn", () => {
    const share = read();
    for (const id of kinds((t) => t === "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).toEqual([]);
  });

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
  });

  // The probe's card joins at the tier a card found in the run does (core foundTier, the starter's tier). It joined at
  // tier 0, which the second game's runs never hold (its starter is stone, tier 1), and a Pick a tier below the seam's
  // reach digs nothing: no Pick made the ore dug. Here a stone below the starter's tier is rubble the cairn does not work.
  // Stays: Delve!: cards were tried a tier below the one they are found at, 17 December 2026.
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
  });

  // Where a laid card goes is what it does there: the second game digs only on its last block, the seam's face, and a
  // probe that laid each card in its first place only read lode and noise at about half (7 and 8 of 106 against 13 and
  // 14, the review of ask delve A3-share-laid). On the face course a stone off the face is not worked.
  it("lays a card in each place the module lists for it: only the face works a stone", () => {
    const share = readOf(faced(false));
    expect(share.unplayed).toEqual([]);
    for (const id of kinds((t) => t !== "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).toContain("makes");
  });

  // A module that lists one row for two copies of a card at one tier lists the first in the hand, never the probe's
  // card put in after it: a card of its kind and tier is laid for it, or a kind whose copy is always in hand (a starter's)
  // reads "never playable on a probe" (one of the second game's did). The starter here holds ten Guards, so every probe's
  // hand holds one at its tier (the scaffold's five left one hand of eight without).
  it("lays a copy from the hand where the module lists one row for the probe's card and its like", () => {
    const one = faced(true);
    const guards: Game = { ...one, content: { ...one.content, starterDeck: [...one.content.starterDeck, ...one.content.starterDeck.filter((c) => one.content.cards[c]?.type !== "attack")] } };
    const share = readOf(guards);
    expect(share.unplayed).toEqual([]);
    for (const id of kinds((t) => t !== "attack")) expect(share.cards[id]?.["cairn.height"] ?? [], id).toContain("makes");
  });
});
