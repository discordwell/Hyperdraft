// The effects over the page on a real replayer and a clock moved by hand, for the tests of the numbers and the cards.

import type { Log, MotionLevel, Rect } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import type { EffectsOptions } from "../../src/stage/fx/fx.ts";
import { Effects, poseAt } from "../../src/stage/fx/fx.ts";
import { createReplayer } from "../../src/stage/timeline.ts";
import type { FxEvent, FxShape } from "./fixture.ts";
import { fixtureCues, fixtureEngine, fold, view } from "./fixture.ts";

const V = view([{ id: "e1" }]);

/** Where a card of the hand stands on the page. */
export const inHand = (uid: number): string => `[data-card-uid="${uid}"][data-card-zone="hand"]`;

/** A page with a card in the hand, two piles and a plate under each figure; `page` is what stands on it now. */
export function overPage(o: { readonly level?: MotionLevel } & Omit<EffectsOptions, "level"> = {}) {
  const { level = "light", ...given } = o, clock = new ManualClock();
  const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => (level === "off" ? "reduced" : "full"), strict: true });
  r.reset(V);
  const page = new Map<string, Rect>([
    [inHand(7), { x: 400, y: 700, w: 120, h: 180 }],
    ['[data-zone="discard"]', { x: 1300, y: 780, w: 60, h: 90 }],
    ['[data-zone="draw"]', { x: 20, y: 780, w: 60, h: 90 }],
    ['[data-plate-of="hero"]', { x: 330, y: 610, w: 140, h: 24 }],
    ['[data-plate-of="e1"]', { x: 830, y: 610, w: 140, h: 24 }],
  ]);
  const fx = new Effects(r, clock, { locate: (s) => page.get(s) ?? null, capture: (s) => (page.has(s) ? ({} as Element) : null), level: () => level, ...given });
  return {
    clock, r, fx, page,
    play(log: Log<FxEvent>): void {
      const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
      r.play({ shown: log, expected: flat(log).reduce(fold, r.view()), kind: "other", panels: [] });
    },
    /** The numbers that stand. */
    numbers: () => fx.active().flatMap((it) => (it.kind === "pop" ? [it] : [])),
    /** The middle of the card on its way (`uid`: of that one), across; null while none is seen. */
    card(uid?: number): number | null {
      const it = fx.active().find((x) => x.kind === "card" && (uid === undefined || x.uid === uid));
      if (it?.kind !== "card" || it.keys === null) return null;
      const at = poseAt(it.keys, fx.timeOf(it)!);
      return at.x + at.w / 2;
    },
  };
}
