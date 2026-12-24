// The runs made for measuring (variants/cores.ts, variants/takes-nothing.ts), each walked through the engine: what a run is
// handed as an act opens, and that one which is given nothing ends with what it began with.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cardDef, cloneState, createLog, deckCards, encSim, legalAction, newRun, observe, seed, step, withNamedTuning } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CARD_KEYS, card, fitting } from "../content/keys.ts";
import type { TrainRun } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { CoreKey } from "../players/cores.ts";
import { CORES, CORE_KEYS } from "../players/cores.ts";

const train = (s: GameState): TrainRun => s.run.mech![TRAIN] as unknown as TrainRun;
const KEY_OF = new Map(CARD_KEYS.map((k) => [card(k), k]));

/** A run under a variant, played on until `until` or its end: every foe at 1 health, and of what a screen offers the first card, fitting or stop's choice taken, or (`takes` false) everything left. */
function walk(tuning: string, takes: boolean, until: (s: GameState) => boolean): GameState {
  const g = withNamedTuning(game, tuning);
  let s = newRun(game, { seed: seed(7), difficulty: "hard", tuning });
  for (let i = 0; i < 6000 && !until(s) && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "encounter") {
      s = cloneState(s);
      for (const e of encSim({ game: g, state: s, log: createLog(false) }).enc.enemies) e.hp = 1;
      s.run.hp = s.run.maxHp;
    }
    const { legal } = observe(g, s);
    const first = (is: RegExp): string | undefined => legal.find((l) => is.test(l.key))?.key;
    const key = s.screen.screen === "encounter"
      ? (first(/^play.*:e\d+$/) ?? first(/^endTurn/) ?? legal[0]!.key)
      : takes ? (first(/^(take|mech)/) ?? legal[0]!.key) : (first(/^(skip|leave|done|finish|continue|offDuty:rest)/) ?? first(/:(pass|on)$/) ?? legal.find((l) => l.action.t !== "mech")?.key ?? legal[0]!.key);
    const r = step(g, s, legalAction(g, s, key)!.action, { events: false });
    if (!r.ok) throw new Error(`${key}: ${r.rejected.reason}`);
    s = r.state;
  }
  return s;
}
/** The deck by name, "+" for an upgraded card, junk left out. */
const held = (s: GameState): string[] => deckCards(s.run).flatMap((c) => (cardDef(game.content, c.card).type === "junk" ? [] : [`${KEY_OF.get(c.card)!}${c.tier > 0 ? "+" : ""}`])).sort();

describe("a run handed a kind of deck", () => {
  it.each(CORE_KEYS)("%s: the deck, the fittings and the carriages as Act 2 opens, and six cards more for a starter as Act 3 does", (k: CoreKey) => {
    const core = CORES[k];
    const two = walk(`core-${k}`, false, (s) => s.run.act === 2);
    expect(held(two)).toEqual([...core.act2.deck].sort());
    expect(two.run.relics).toEqual(core.act2.fittings.map(fitting));
    expect(train(two).flatcars).toBe(core.act2.flatcars);
    const three = walk(`core-${k}`, false, (s) => s.run.act === 3);
    expect(held(three)).toEqual([...core.act3.deck].sort());
  });

  it("is the game's own run until Act 2 opens", () => {
    const late = (s: GameState): boolean => s.run.act === 1 && s.run.day >= 8;
    const [own, handed] = ["as-decided", "core-ash"].map((t) => walk(t, true, late).run);
    expect({ ...handed!, tuning: undefined }).toEqual({ ...own!, tuning: undefined });
  });
});

describe("a run that is given nothing", () => {
  it("ends with none but starters, no fitting and nobody's help, and more carriages than it left with", () => {
    const end = walk("takes-nothing", true, () => false);
    expect(end.run.act).toBe(3);
    // What the shop and the station do to a deck is the game's: one is taken out, one made better.
    expect(held(end).filter((k) => !/^(headbutt|brace)\+?$/.test(k))).toEqual([]);
    expect(end.run.relics).toEqual([]);
    expect(train(end).riders ?? []).toEqual([]);
    expect(train(end).flatcars).toBeGreaterThan(train(newRun(game, { seed: seed(7), difficulty: "hard" })).flatcars);
  });
});
