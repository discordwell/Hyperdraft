// "First time a joke, second time a recording": Hamo Pask said "I'm shut Friday." at two stalls of one act, word for word
// (a stranger, 2026-12-23). Nobody she meets more than once says a thing twice in a run. Held over whole runs by the
// roads that go past the most events: every fight in them is won, to hear it all.

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { cameAt, eventAt } from "../mechanics/road.ts";
import { fumble } from "../players/blind.ts";

/** What is said aloud in a fight's log: the words in “ ”. */
function aloud(log: readonly LogEntry[]): string[] {
  return log.flatMap((x) => ("block" in x ? aloud(x.children) : "told" in x && typeof x.told === "string" ? [...x.told.matchAll(/“[^”]+”/g)].map((m) => m[0]) : []));
}

/** The stop to go to next, on the road with the most events. */
function onward(state: GameState): string {
  const stops = new Map(state.run.map!.stops.map((s) => [s.id as string, s]));
  const most = (id: string): number => { const s = stops.get(id)!; return (s.kind === "event" ? 1 : 0) + Math.max(0, ...s.to.map((t) => most(t))); };
  const ways = legalActions(game, state).filter((l) => l.action.t === "travel");
  return ways.reduce((a, b) => (most(b.key.slice(7)) > most(a.key.slice(7)) ? b : a)).key;
}

/** Everything said to her in one run, in order, with who or what says it. */
function said(n: number): { readonly heard: string[]; readonly won: boolean } {
  const heard: string[] = [];
  let state = newRun(game, { seed: seed(n), difficulty: "regular" }), was = "";
  const hear = (x: string | null | undefined): void => { if (x !== null && x !== undefined && x !== "") heard.push(x); };
  for (let k = 0; k < 6000 && state.screen.screen !== "over"; k++) {
    const { screen, run } = state, obs = observe(game, state);
    const at = `${run.act}/${run.map?.at ?? ""}/${screen.screen}`;
    let key: string;
    if (screen.screen === "encounter") {
      // She cannot lose, and a foe has one blow left in it.
      run.hp = run.maxHp;
      for (const e of screen.enc.enemies) Object.assign(e, { hp: Math.min(e.hp, 1), block: 0 });
      const blow = obs.legal.find(({ action: a }) => a.t === "play" && a.target !== null && game.content.cards[run.deck[a.card]!.card]?.type === "attack");
      key = blow?.key ?? fumble(game, state, obs, () => 0);
    } else {
      const way = obs.legal.some((l) => l.action.t === "travel");
      if (at !== was) for (const s of obs.run.map?.scenes ?? []) for (const p of s.panels) for (const l of p.lines) hear(l.says);
      const here = eventAt(game, state);
      if (here !== null) hear(here.says);
      key = way ? onward(state) : (here?.choices.find((c) => c.key !== null)?.key ?? (obs.legal.find((l) => l.action.t === "leaveFence") ?? obs.legal[0]!).key);
    }
    was = at;
    const went = step(game, state, legalAction(game, state, key as never)!.action);
    if (!went.ok) throw new Error(`${key}: ${went.rejected.reason}`);
    if (key.startsWith("mech:moult:event")) hear(cameAt(game, went.state)?.after);
    for (const x of aloud(went.events)) heard.push(x);
    state = went.state;
  }
  return { heard, won: state.screen.screen === "over" };
}

describe("what is said to her", () => {
  it.each([1, 4, 5])("is never said twice in a run, by the road with the most events, seed %i", (n) => {
    const { heard, won } = said(n);
    expect(won).toBe(true);
    // An event's words at each it comes to, and what is said in the pictures and the fights.
    expect(heard.length).toBeGreaterThan(10);
    expect(heard.filter((x, i) => heard.indexOf(x) !== i)).toEqual([]);
  }, 60_000);
});
