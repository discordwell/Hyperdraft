// "First time a joke, second time a recording": Hamo Pask said "I'm shut Friday." at two stalls of one act, word for word
// (a stranger, 2026-12-23). Nobody she meets more than once says a thing twice in a run. Held over whole runs by the
// roads that go past the most of his stalls, and past the most events: every fight in them is won, to hear it all.

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { stallSays } from "../content/story.ts";
import { cameAt, eventAt } from "../mechanics/road.ts";
import { fumble } from "../players/blind.ts";

/** What is said aloud in a fight's log: the words in “ ”. */
function aloud(log: readonly LogEntry[]): string[] {
  return log.flatMap((x) => ("block" in x ? aloud(x.children) : "told" in x && typeof x.told === "string" ? [...x.told.matchAll(/“[^”]+”/g)].map((m) => m[0]) : []));
}

/** The stop to go to next, on the road with the most stops of this kind. */
function onward(state: GameState, kind: string): string {
  const stops = new Map(state.run.map!.stops.map((s) => [s.id as string, s]));
  const most = (id: string): number => { const s = stops.get(id)!; return (s.kind === kind ? 1 : 0) + Math.max(0, ...s.to.map((t) => most(t))); };
  const ways = legalActions(game, state).filter((l) => l.action.t === "travel");
  return ways.reduce((a, b) => (most(b.key.slice(7)) > most(a.key.slice(7)) ? b : a)).key;
}

/** Everything said to her in one run, in order, with who or what says it. */
function said(n: number, kind: string): { readonly heard: string[]; readonly won: boolean; readonly stalls: number } {
  const heard: string[] = [];
  let state = newRun(game, { seed: seed(n), difficulty: "regular" }), was = "", stalls = 0;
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
      if (at !== was && obs.screen.view === "fence") { stalls++; hear(stallSays(obs.run)); }
      const here = eventAt(game, state);
      if (here !== null) hear(here.says);
      key = way ? onward(state, kind) : (here?.choices.find((c) => c.key !== null)?.key ?? (obs.legal.find((l) => l.action.t === "leaveFence") ?? obs.legal[0]!).key);
    }
    was = at;
    const went = step(game, state, legalAction(game, state, key as never)!.action);
    if (!went.ok) throw new Error(`${key}: ${went.rejected.reason}`);
    if (key.startsWith("mech:moult:event")) hear(cameAt(game, went.state)?.after);
    for (const x of aloud(went.events)) heard.push(x);
    state = went.state;
  }
  return { heard, won: state.screen.screen === "over", stalls };
}

describe("what is said to her", () => {
  it.each([["shop", 1], ["shop", 2], ["shop", 3], ["event", 4], ["event", 5]] as const)("is never said twice in a run, by the road with the most of %s, seed %i", (kind, n) => {
    const { heard, won, stalls } = said(n, kind);
    expect(won).toBe(true);
    expect(heard.length).toBeGreaterThan(20);
    if (kind === "shop") expect(stalls).toBeGreaterThan(5);
    expect(heard.filter((x, i) => heard.indexOf(x) !== i)).toEqual([]);
  }, 60_000);

  it("and Pask has words for more stalls than any road has", () => {
    const stall = (act: number, nth: number): string => stallSays({ act: act as never, map: { stops: Array.from({ length: nth }, () => ({ kind: "shop", been: "taken" })) } as never });
    const all = [1, 2, 3].flatMap((act) => [1, 2, 3, 4, 5].map((nth) => stall(act, nth)));
    expect(new Set(all).size).toBe(15);
    expect(all).not.toContain("");
  });
});
