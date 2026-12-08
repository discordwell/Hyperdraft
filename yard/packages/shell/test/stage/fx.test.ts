// The effects over the page, from beats on a real replayer: a card flies from where it is drawn to the zone it goes to,
// a blow's number pops from its victim's plate, a status's stamp lands on the plate; all of it on the replay's clock,
// so nothing is drawn at Instant, a skip to the end clears it, and nothing stays once the replay has ended.

import { describe, expect, it } from "vitest";
import type { Log, Rect } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import type { Locate } from "../../src/stage/fx/fx.ts";
import { Effects, poseAt } from "../../src/stage/fx/fx.ts";
import { popText } from "../../src/stage/fx/FxLayer.tsx";
import { createReplayer } from "../../src/stage/timeline.ts";
import type { FxEvent, FxShape } from "./fixture.ts";
import { act, fixtureCues, fixtureEngine, fold, view } from "./fixture.ts";

const V = view([{ id: "e1" }]);

/** The page as the overlay finds it: a card in the hand, the discard pile, and a plate under each figure. */
const PAGE: Readonly<Record<string, Rect>> = {
  '[data-card-uid="7"][data-card-zone="hand"]': { x: 400, y: 700, w: 120, h: 180 },
  '[data-zone="discard"]': { x: 1300, y: 780, w: 60, h: 90 },
  '[data-plate-of="hero"]': { x: 330, y: 610, w: 140, h: 24 },
  '[data-plate-of="e1"]': { x: 830, y: 610, w: 140, h: 24 },
};
const locate: Locate = (s) => PAGE[s] ?? null;

function make(speed: "normal" | "instant" = "normal") {
  const clock = new ManualClock();
  const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => "full", strict: true });
  r.reset(V);
  r.setSpeed(speed);
  const fx = new Effects(r, clock, locate);
  const play = (log: Log<FxEvent>) => {
    const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
    r.play({ shown: log, expected: flat(log).reduce(fold, r.view()), kind: "other", panels: [] });
  };
  return { clock, r, fx, play };
}

describe("the effects layer", () => {
  it("flies a card from where it is drawn to the zone it goes to, landing on the cue's end, scaled to fit", () => {
    const { clock, fx, play } = make();
    play([{ e: "move", uid: 7, from: "hand", to: "discard" }, { e: "hurt", who: "e1", amount: 1 }]);
    const card = fx.active().find((it) => it.kind === "card");
    if (card?.kind !== "card") throw new Error("no card in flight");
    expect(poseAt(card.keys, 0)).toEqual(PAGE['[data-card-uid="7"][data-card-zone="hand"]']);
    const end = poseAt(card.keys, card.until);
    expect(end.w).toBeLessThanOrEqual(60);
    expect(end.x + end.w / 2).toBeCloseTo(1330, 6);
    clock.advance(card.until + 1);
    expect(fx.active().some((it) => it.kind === "card")).toBe(false);
  });

  it("pops a blow's number from its victim's plate as it lands, and a status's stamp on the plate", () => {
    const { clock, fx, play } = make();
    play([...act("e1", "hero", { amount: 6 }), { e: "mark", who: "e1", glyph: "mark", n: 2 }, { e: "brace", who: "hero", n: 5 }]);
    clock.advance(100);
    const pop = fx.active().find((it) => it.kind === "pop");
    if (pop?.kind !== "pop") throw new Error("no pop");
    expect(popText(pop)).toBe("-6");
    expect(pop.at).toEqual({ x: 400, y: 610 });
    for (let i = 0; i < 60 && !fx.active().some((it) => it.kind === "stamp"); i++) clock.advance(16);
    expect(fx.active().find((it) => it.kind === "stamp")).toMatchObject({ glyph: "mark", at: PAGE['[data-plate-of="e1"]'] });
    for (let i = 0; i < 60 && !fx.active().some((it) => it.kind === "pop" && it.of === "guard"); i++) clock.advance(16);
    const guard = fx.active().find((it) => it.kind === "pop" && it.of === "guard");
    if (guard?.kind !== "pop") throw new Error("no guard pop");
    expect(popText(guard)).toBe("+5");
  });

  it("draws nothing at Instant, clears on a skip to the end, and keeps nothing once the replay has ended", () => {
    const instant = make("instant");
    instant.play(act("e1", "hero"));
    expect(instant.fx.active()).toEqual([]);
    const skipped = make();
    skipped.play([...act("e1", "hero", { hits: 3 }), { e: "move", uid: 7, from: "hand", to: "discard" }]);
    skipped.clock.advance(120);
    expect(skipped.fx.active().length).toBeGreaterThan(0);
    skipped.r.skip();
    skipped.r.skip();
    expect(skipped.fx.active()).toEqual([]);
    const ended = make();
    ended.play(act("e1", "hero"));
    for (let i = 0; i < 100 && ended.r.busy(); i++) ended.clock.advance(16);
    expect(ended.fx.active()).toEqual([]);
  });
});
