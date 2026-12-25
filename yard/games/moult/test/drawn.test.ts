// A blow drawn back stays drawn. A moult on the turn a foe winds up drew its lunge and put the blow off, so that a player
// on Hard broke the Stag in three turns and never saw it throw (2026-12-23). Every foe that winds up is met here, on the
// turn it does, by one who climbs out.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game as moult } from "../content/index.ts";
import { fight } from "../content/foes/kit.ts";
import { DRAWS, drawsBack } from "../mechanics/beasts.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
function act(game: typeof moult, state: GameState, t: "mech" | "endTurn") {
  const found = legalActions(game, state).find(({ action }) => action.t === t);
  if (found === undefined) throw new Error(`no ${t}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${t}`);
  return done;
}
const shown = (game: typeof moult, state: GameState) => {
  const o = observe(game, state);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  const { intent } = o.screen.enemies[0]!;
  return { move: intent!.action as string, next: intent!.parts.flatMap((p) => (p.part === "mech" && DRAWS.has(p.ev) ? [p.n] : [])), hits: intent!.parts.filter((p) => p.part === "hit").length };
};

/** All that the first foe's hits come to, as it shows them. */
const hitsShown = (game: typeof moult, state: GameState) => {
  const o = observe(game, state);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return { hits: o.screen.enemies[0]!.intent!.parts.reduce((n, p) => (p.part === "hit" ? n + p.hits * p.perHit : n), 0) };
};

/** Every foe that winds up, the move it does it in, and the blow that move is for. */
const DRAWERS = Object.values(moult.content.enemies).flatMap((def) => {
  const { actions, opener, then } = def.pattern, order = [...opener, ...(then.kind === "cycle" ? [...then.order, then.order[0]!] : [])];
  return order.slice(0, -1).flatMap((id, i) => (drawsBack(actions.find((a) => a.id === id)!) ? [{ act: def.acts[0]!, foe: def.id as string, winds: id as string, blow: order[i + 1]! as string }] : []));
});

describe("a blow drawn back stays drawn", () => {
  it("has the bosses, Loy and the rest", () => expect(DRAWERS.length).toBeGreaterThan(20));
  it.each(DRAWERS)("$foe: a moult as it $winds, and the $blow comes the turn after", ({ act: of, foe, winds, blow }) => {
    const alone = fight(of, `a${of}_alone`, "Alone", "normal", `${foe}@${winds}`);
    const game = { ...moult, content: { ...moult.content, cases: { ...moult.content.cases, [alone.id]: alone } } };
    let state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
    Object.assign(state.run, { act: of, hp: 900, maxHp: 900 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: alone.id, soured: false, street: null });
    enc(state).player.block = 12;
    expect(shown(game, state).move).toBe(winds);

    state = act(game, state, "mech").state;
    const now = shown(game, state);
    // The page shows both: what it does now, and what is still to come.
    expect(now.next).toHaveLength(1);
    state = act(game, state, "endTurn").state;
    enc(state).player.block = 30;
    expect(shown(game, state).move).toBe(blow);
    const { events } = act(game, state, "endTurn");
    expect(JSON.stringify(events)).toContain('"e":"hit","target":{"unit":"player"}');
  });

  // It was told by what stood on her that turn: "54 next turn" to one who was Cracked 2, and 36 landed, since Cracked had worn off by then.
  // The Stag's is not among them: its fall is as deep as the Shell she wears when it comes.
  it.each(DRAWERS.filter(({ foe }) => !foe.endsWith("stag")))("$foe: what it says in $winds is what $blow lands for", ({ act: of, foe, winds }) => {
    const alone = fight(of, `a${of}_alone`, "Alone", "normal", `${foe}@${winds}`);
    const game = { ...moult, content: { ...moult.content, cases: { ...moult.content.cases, [alone.id]: alone } } };
    let state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
    Object.assign(state.run, { act: of, hp: 900, maxHp: 900 });
    startEncounter({ game, state, log: createLog(false) }, { caseId: alone.id, soured: false, street: null });
    // The turn before the fight drags on, with her Cracked: both are other than they are now when the blow comes.
    Object.assign(enc(state), { turn: 5 });
    Object.assign(enc(state).player, { block: 25, statuses: { ...enc(state).player.statuses, exposed: 2 } });
    const said = shown(game, state).next;
    state = act(game, state, "endTurn").state;
    enc(state).player.block = 25;
    const { hits } = hitsShown(game, state);
    expect([hits]).toEqual(said);
  });
});
