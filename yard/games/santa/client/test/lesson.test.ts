// The Tutorial teaches what is true: played as its lines say it comes to its end, and a wrong move is seen as one at once. Promise of the game's
// first day, 25 December 2026: cards, foes and houses change every hour, and each of them can break it with nothing to see on the title.

import { describe, expect, it } from "vitest";
import type { TutorialSeen } from "../../../../packages/shell/src/game.ts";
import type { Shape } from "../engine.tsx";
import { engine } from "../engine.tsx";
import { bakery, coached } from "../lesson.ts";

/** Goes from step to step as the shell does (packages/shell/src/wiki/Coached.tsx). */
function lesson() {
  let state = bakery(), obs = engine.observe(state), from = obs, last: TutorialSeen<Shape>["step"] = null, at = 0;
  const seen = (): TutorialSeen<Shape> => ({ model: { left: null } as never, obs, page: "fight", step: last, input: "mouse" });
  const step = () => coached.steps[at];
  const act = (key: string): void => {
    const r = engine.step(state, key as never);
    if (!r.ok) throw new Error(`${step()?.id}: ${key} cannot be done`);
    const before = obs;
    [state, obs] = [r.state, engine.observe(r.state)];
    last = { key: key as never, action: r.action, before, after: obs, shown: [], lines: [], ended: null };
    while (step()?.done(seen(), from) === true) [at, from] = [at + 1, obs];
  };
  const hand = () => (obs.screen.view === "encounter" ? obs.screen.hand : []);
  return {
    id: () => step()?.id ?? "end",
    says: () => step()!.says(seen()),
    missed: () => step()!.missed(seen(), from),
    keys: () => engine.legal(obs).map((l) => `${l.key}`),
    act,
    play: (card: string): void => act(`${engine.legal(obs).find((l) => l.action.t === "play" && l.action.card === hand().find((h) => h.card === card)?.uid)!.key}`),
    end: (): void => act(`${engine.legal(obs).find((l) => l.action.t === "endTurn")!.key}`),
    all: (): void => { for (const h of hand()) act(`${engine.legal(obs).find((l) => l.action.t === "play" && l.action.card === h.uid)!.key}`); },
  };
}
const OPEN = "mech:limit:open";
type L = ReturnType<typeof lesson>;
/** The right way, up to a step; `first`: what is played on the first turn. */
function upTo(id: string, first: readonly string[] = ["fix"]): L {
  const l = lesson();
  const ways: Readonly<Record<string, () => void>> = {
    turn: () => { for (const c of first) l.play(c); l.end(); },
    block: () => { for (let i = 0; i < 3; i++) l.play("check"); },
    clock: () => { l.end(); l.end(); },
    dry: () => { l.all(); l.act(OPEN); },
    win: () => { for (let i = 0; i < 3 && l.id() === "win"; i++) l.play("refactor"); },
    desk: () => { l.act(l.keys().find((k) => k.startsWith("skipCard"))!); l.act(l.keys().find((k) => k.endsWith("desk:leave"))!); },
  };
  while (l.id() !== id) { const was = l.id(); expect(l.missed(), was).toBe(false); ways[was]!(); if (l.id() === was) throw new Error(`${was} does not come to its end`); }
  return l;
}

describe("the Tutorial", () => {
  it.each([["little", ["fix"]], ["most of what one may", ["refactor", "fix", "fix"]], ["what does nothing", ["freeze"]]])("comes to its end for one who plays %s on the first turn", (_, first) => {
    expect(upTo("end", first).id()).toBe("end");
  });

  it.each<readonly [string, string, (l: L) => void]>([
    ["turn", "too few lights kept", (l) => { l.play("refactor"); l.play("freeze"); l.play("fix"); l.play("fix"); }],
    ["block", "the turn ended with the blow open", (l) => l.end()],
    ["block", "the lights spent on something else", (l) => { l.play("fix"); l.play("fix"); }],
    ["dry", "a present opened with lights still on", (l) => l.act(OPEN)],
    ["dry", "the turn ended with nothing opened", (l) => { l.all(); l.end(); }],
    ["desk", "gone on without leaving one", (l) => { l.act(l.keys().find((k) => k.startsWith("skipCard"))!); l.act(l.keys().find((k) => k.endsWith("desk:keep"))!); }],
  ])("sends back at the step %s: %s", (id, _, wrong) => {
    // With as few lights left as the step before lets one keep.
    const l = upTo(id, ["refactor", "freeze", "fix"]);
    wrong(l);
    expect(l.id()).toBe(id);
    expect(l.missed()).toBe(true);
  });
});
