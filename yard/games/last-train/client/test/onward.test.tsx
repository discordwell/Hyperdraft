// From the last blow to the next fight, as a player meets it: what a fight paid is there to press from the fall that wins
// it, on the land it was fought on; no page keeps a press waiting for what still moves; and what the bar counts up to is
// what the engine holds (slice.tsx, going.ts, turn.tsx).

import { describe, expect, it } from "vitest";
import type { ActionKey, Committed, ShellState } from "../../../../packages/shell/src/game.ts";
import { makeBot, seedsOf } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { GOES, countAt, gaveBy } from "../going.ts";
import { route } from "../pages.tsx";
import type { Local, LtEvent, LtState, LtView, Model, Shape } from "../shape.tsx";
import { keptDeck, pageObs } from "../shape.tsx";
import { slice } from "../slice.tsx";
import { TURNS, turn } from "../turn.tsx";

/** The run played by the sim's player to the step that wins its first fight, and the state after it. */
function won(): { readonly step: Committed<Shape>; readonly state: LtState } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = engine.newRun({ seed: seedsOf("dev", 1)[0]!, difficulty: "regular", variant: null }, engine.profiles.fresh);
  for (let n = 0; n < 500; n++)
    for (const key of player.next(s)) {
      const c = take(s, key);
      s = c.state;
      if (c.step.before.inner.screen.view === "encounter" && c.step.after.inner.screen.view === "reward") return c;
    }
  throw new Error("no fight was won");
}

function take(s: LtState, key: ActionKey): { readonly step: Committed<Shape>; readonly state: LtState } {
  const before = engine.observe(s);
  const r = engine.step(s, key);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return { step: { key, action: r.action, before, after, shown: engine.shown(r.log, before, after), lines: engine.narrate(r.log, before, after), ended: engine.ended(r.log) }, state: r.state };
}

const events = (log: Committed<Shape>["shown"]): LtEvent[] => log.flatMap((e) => ("block" in e ? events(e.children) : [e as LtEvent]));
const WON = won();
const SHELL = { settings: {} } as ShellState;
/** The fight's view as far as the page's turn reads it: its rows, in what shape they are, and nobody else about. */
const VIEW = { inner: { hp: WON.step.before.inner.run.hp, encounter: null }, riding: { alight: {} } } as unknown as LtView;
/** The page while the winning step plays, once `played` of its events have. */
function pageAfter(played: number): Model {
  const { step } = WON;
  let local: Local = slice.onStep!(step, slice.init());
  for (const event of events(step.shown).slice(0, played)) local = slice.onCue!({ cue: { t: "event", event } } as Parameters<NonNullable<typeof slice.onCue>>[0], local, VIEW);
  return slice.model({ obs: step.after, shown: step.before, view: VIEW, legal: step.after.legal, local, profile: engine.profiles.fresh, shell: SHELL });
}

describe("the last blow", () => {
  const fall = events(WON.step.shown).findLastIndex((e) => e.e === "defeated");

  it("leaves the land it was struck on, with what the fight paid there to press as the foe falls", () => {
    expect(route(pageAfter(fall)).view).toBe("fight");
    const page = pageAfter(fall + 1);
    expect(route(page).view).toBe("reward");
    expect(page.legal.some((l) => (l.key as string).startsWith("takeCard:"))).toBe(true);
    // The train and the ground are the fight's own.
    expect(page.land?.obs).toBe(WON.step.before);
  });

  it("holds the page for nothing: no beat after the fall waits for him to be gone", () => {
    const at = { view: VIEW, obs: WON.step.after, before: WON.step.before };
    const after = events(WON.step.shown).slice(fall + 1).flatMap((event) => cues.beats({ t: "event", event } as Parameters<typeof cues.beats>[0], at));
    expect(after.filter((b) => b.beat === "cut" || b.beat === "hold")).toEqual([]);
  });

  it("has the whole offer standing within 500 ms, half of it at Fast", () => {
    expect(GOES.after + 2 * GOES.apart + GOES.rises).toBeLessThanOrEqual(500);
    expect(TURNS.won).toBeLessThanOrEqual(500);
  });
});

describe("what is taken", () => {
  const offered = WON.step.after.legal.find((l) => (l.key as string).startsWith("takeCard:"))!;
  const { step } = take(WON.state, offered.key as ActionKey);

  it("is counted by the bar once it is there, as the engine counts it, and not before", () => {
    const [was, now] = [keptDeck(step.before.inner.run.deck).length, keptDeck(step.after.inner.run.deck).length];
    expect(gaveBy(step.before.inner, step.after.inner).cards).toHaveLength(1);
    expect(now).toBe(was + 1);
    const count = { from: was, to: now, at: GOES.flies, ms: 0 };
    expect(countAt(count, 0)).toBe(was);
    expect(countAt(count, GOES.flies)).toBe(now);
    // Money runs up to what she has, and never past it.
    const paid = { from: 40, to: 63, at: 100, ms: 200 };
    expect([0, 100, 200, 300, 9000].map((t) => countAt(paid, t))).toEqual([40, 40, 52, 63, 63]);
  });

  it("is gone from the page with the press, whatever the step has still to play", () => {
    const local = slice.onStep!(step, slice.init());
    const page = slice.model({ obs: step.after, shown: step.before, view: null, legal: step.after.legal, local, profile: engine.profiles.fresh, shell: SHELL });
    expect(pageObs(page)).toBe(step.after);
  });
});

describe("a second press", () => {
  it("lands on the chart from its first frame: no page that gives way to it is kept over it", () => {
    for (const from of ["reward", "run:stop", "service:fence", "service:study", "rest"]) expect(turn(from, "run"), from).toBeNull();
  });
});
