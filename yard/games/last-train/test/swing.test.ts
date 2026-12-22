// Swing Coupling (words.ts: "You may lay a card on a loaded carriage. The old card goes to your hand."), on the pack's
// own fights through core's step. Regression (a player's look, 2026-12-21): the old card came back as the turn ended,
// so it was discarded with the rest of the hand and never used.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { swingAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { fightStart, trainOf } from "../players/record.ts";

const start = (deck: readonly CardKey[], relics: readonly FittingKey[]): GameState =>
  fightStart(game, { caseId: fight("a2_gang"), deck: deck.map((k) => ({ card: card(k), tier: 0 })), relics: relics.map(fitting), hp: 80, maxHp: 80, flatcars: 4, seed: 3 });
const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null)!;
function act(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`${key} is refused`);
  return r.state;
}
const handOf = (s: GameState): number[] => encOf(s).piles.hand.map((h) => h.uid as number);
const kindOf = (s: GameState, uid: number): string => s.run.deck[uid as never]!["card"] as string;

describe("a card laid over a loaded carriage", () => {
  const deck: CardKey[] = ["headbutt", "headbutt", "headbutt", "brace", "brace", "rivet_gun"];
  /** The second turn, with the card laid first coupled on carriage 1. */
  const loaded = (relics: readonly FittingKey[] = ["swing_coupling"]): { readonly s: GameState; readonly old: number } => {
    const s = start(deck, relics);
    const old = handOf(s)[0]!;
    return { s: act(s, `endTurn:${old}@1`), old };
  };

  it("couples at once for its cost, and the old card is in the hand to play this turn", () => {
    const { s, old } = loaded();
    const next = handOf(s)[0]!;
    const energy = encOf(s).player.energy;
    const after = act(s, `mech:train:swing:${next}@1`);
    expect(trainOf(after)!.cars).toEqual({ "1": next });
    expect(handOf(after)).toContain(old);
    expect(handOf(after)).not.toContain(next);
    expect(encOf(after).player.energy).toBe(energy - 1);
    const play = legalActions(game, after).find((l) => l.action.t === "play" && (l.action.card as number) === old);
    expect(play, `${kindOf(after, old)} can be played`).toBeDefined();
  });

  it("activates as the turn ends, once, as any laid card does, and the turn ahead says so", () => {
    const { s } = loaded();
    const gun = handOf(s).find((u) => kindOf(s, u) === "rivet_gun") ?? handOf(s).find((u) => kindOf(s, u) === "headbutt")!;
    const after = act(s, `mech:train:swing:${gun}@1`);
    const a = turnAhead(game, after, "")!;
    // The gang's Drag holds it through the pass after.
    expect(a.cars.filter((w) => w.card === gun).map((w) => w.when)).toEqual(["laid"]);
    expect(swingAhead(game, s, `swing:${gun}@1`, "")).toEqual(a);
    const foe = encOf(after).enemies[0]!;
    const done = act(after, "endTurn:");
    expect(encOf(done).enemies[0]!.hp).toBe(a.foes[String(foe.uid)]!.n);
  });

  it("is refused without the fitting, over an empty carriage and past the energy left, and is listed for no search", () => {
    const bare = loaded([]);
    expect(legalAction(game, bare.s, `mech:train:swing:${handOf(bare.s)[0]!}@1`)).toBeNull();
    const { s } = loaded();
    expect(legalAction(game, s, `mech:train:swing:${handOf(s)[0]!}@2`)).toBeNull();
    let spent = s;
    for (let i = 0; i < 3; i++) spent = act(spent, `mech:train:swing:${handOf(spent)[0]!}@1`);
    expect(encOf(spent).player.energy).toBe(0);
    expect(legalAction(game, spent, `mech:train:swing:${handOf(spent)[0]!}@1`)).toBeNull();
    expect(legalActions(game, s).some((l) => l.action.t === "mech")).toBe(false);
  });
});
