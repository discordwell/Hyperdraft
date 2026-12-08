// What a page says that the DOM does not (packages/shell/src/game.ts `FactsTable`): the words at rest each kind of
// page may show (the fight's is the owner's, never the game's), every number the screen may show by the field its
// `data-value-of` names, the card zones a pending choice must leave uncovered, and the pending choice's name.
// And the scripted frames (`FrameSource`): states played from the pack by a fixed policy, which need no player.

import type { Action, GameState, Observation } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import type { FactsTable, FrameRecord, FrameSource } from "../../../packages/shell/src/game.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { game } from "../content/index.ts";
import type { Shape } from "./engine.tsx";
import { HERO, enemyId } from "./table.tsx";

export const facts: FactsTable<Shape> = {
  budgets: { title: 16, newRun: 16, run: 40, reward: 30, service: 40, rest: 20, ending: 12 },
  truth: (o) => {
    const t: Record<string, number> = { [valueField.hp(HERO)]: o.run.hp, [valueField.maxHp(HERO)]: o.run.maxHp, gold: o.run.gold, deck: o.run.deck.length };
    if (o.screen.view === "encounter") {
      const e = o.screen;
      Object.assign(t, { [valueField.block(HERO)]: e.block, energy: e.energy, draw: e.unseenCount, discard: e.discard.length });
      for (const x of e.enemies) Object.assign(t, { [valueField.hp(enemyId(x.uid))]: x.hp, [valueField.maxHp(enemyId(x.uid))]: x.maxHp, [valueField.block(enemyId(x.uid))]: x.block });
    }
    return t;
  },
  reach: ["hand"],
  pending: (o) => (o.screen.view === "encounter" ? (o.screen.pending?.choice ?? null) : null),
};

/** A fixed policy: the first card a play has, else the turn's end with nothing spent, else the first legal action. */
function next(o: Observation): Action | null {
  const legal = o.legal;
  const play = legal.find((l) => l.action.t === "play");
  const end = legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
  const take = legal.find((l) => l.action.t === "takeCard");
  return (play ?? end ?? take ?? legal[0])?.action ?? null;
}

/** The frames: the title, the new-run page, then the first state of each kind of page a seeded run meets, and the fight a card in. */
function scripted(): readonly FrameRecord[] {
  const out: FrameRecord[] = [
    { id: "title", tags: [], save: null },
    { id: "new-run", tags: ["page:newRun"], save: null },
  ];
  let s: GameState = newRun(game, { seed: seed(1), difficulty: "regular" });
  const seen = new Set<string>();
  for (let i = 0; i < 600 && s.screen.screen !== "over"; i++) {
    const o = observe(game, s);
    const v = o.screen.view;
    if (!seen.has(v)) {
      seen.add(v);
      out.push({ id: v === "encounter" ? "fight" : v, tags: [], save: s });
      if (v === "encounter") out.push({ id: "fight-deck", tags: ["drawer:deck"], save: s });
    } else if (v === "encounter" && !seen.has("fight-played") && o.screen.view === "encounter" && o.screen.hand.length < 5) {
      seen.add("fight-played");
      out.push({ id: "fight-played", tags: [], save: s });
    }
    const a = next(o);
    if (a === null) break;
    const r = step(game, s, a);
    if (!r.ok) break;
    s = r.state;
  }
  out.push({ id: "ending", tags: [], save: s });
  return out;
}

export const frames: FrameSource<Shape> = {
  scripted,
  vocabulary: [],
  // The shell opens a drawer (`drawer:<name>`) and the new-run page (`page:newRun`) itself; the template has no other place.
  place: () => {},
};
