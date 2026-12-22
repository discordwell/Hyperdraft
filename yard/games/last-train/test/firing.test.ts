// A car's hits are its card's (T5 r2). The train told a car's fire only after its acts (`fire`, with the damage it
// dealt), so a reader of the log credited the hits before it to no card, or to the car before it: the strength measure
// read 11% of the starter's damage as named by no card (`bold.strength-hidden`), and the screen could not tell a car's
// hits until its fire was told (ask T7-early-firing). A quiet `firing` now names the car before its acts, and says no
// line.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState, RngKey } from "../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, encounterKey, initialRun, legalAction, rngKeys, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { walkStep } from "../../../packages/discover/src/walk-step.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { trainTell } from "../mechanics/train/words.ts";

const DEV = seedsOf("dev", 1)[0]!;
const UNNAMED = "something the log does not name";

/** The Rail Gang's fight with this deck, the draw pile's first order stated (top first, by deck index from 0). */
function gang(deck: readonly CardKey[], order: readonly number[]): GameState {
  const at = fight("a2_gang");
  const shuffle: RngKey = rngKeys.shuffle(encounterKey(at, null), 1);
  const forced = { [shuffle]: { forced: "order" as const, uids: order.map((i) => (i + 1) as CardUid) } };
  const run = initialRun(game, { seed: seed(DEV), difficulty: "regular", deck: deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 })), hp: 80, forced });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: at, soured: false, street: null });
  return state;
}

/** The health a step took off foes, by the source the balance read credits it to (harness/stop/balance.ts `walkStep`). */
function credited(s: GameState, key: string): Record<string, number> {
  const legal = legalAction(game, s, key);
  if (legal === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, legal.action, { events: true });
  if (!r.ok) throw new Error(`${key} was rejected`);
  const names = Object.values(game.content.cards).map((c) => c.name).sort((a, b) => b.length - a.length);
  const out: Record<string, number> = {};
  walkStep(game, s, r.events as never, names, (src, n) => void (out[src] = (out[src] ?? 0) + n));
  return out;
}

describe("a carriage's hits are its card's", () => {
  it("two Headbutts laid at the whistle activate, and the log credits every point they take to Headbutt, none to no card", () => {
    // The hand: Headbutt (uid 1), Headbutt (2), Rivet Gun (11), Brace (6), Brace (7); Headbutt laid on flatcar 1, Rivet Gun on 2.
    const deck: readonly CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt", "brace", "brace", "brace", "brace", "brace", "rivet_gun"];
    const s = gang(deck, [0, 1, 10, 5, 6, 2, 3, 4, 7, 8, 9]);
    const by = credited(s, "endTurn:1@1,11@2");
    expect(by[UNNAMED] ?? 0).toBe(0);
    // Coupled, Headbutt hits for 2 and Rivet Gun for 3: each car's first fire is its own card's, not the car's before it.
    expect(by["Headbutt"]).toBeGreaterThanOrEqual(2);
    expect(by["Rivet Gun"]).toBeGreaterThanOrEqual(3);
  });

  it("the mark says no line", () => {
    expect(trainTell({ by: "train", ev: "firing", n: 0, about: { card: 1 as CardUid, block: 0 } }, game.words as never, "Headbutt")).toBe("");
  });
});
