// What the tests of a figure's own moves share (stage/acts.test.ts, cinema/mover.test.ts): three foes of three heights at
// three places, a hero with a move that goes there, and a play of its pose and its blows.

import type { FigureId, Log } from "../../src/game.ts";
import type { Act } from "../../src/stage/director.ts";
import type { Cast, FxEvent } from "./fixture.ts";
import type { Mounted } from "./stage-harness.ts";

export const FOES: readonly Cast[] = [
  { id: "e1", art: "blob", x: 860, height: 240 },
  { id: "e2", art: "blob", x: 1020, height: 340, y: 560 },
  { id: "e3", art: "blob", x: 1180, height: 120 },
];
export type Plays = (who: FigureId, name: string) => boolean | "goes";
export const goes: Plays = (who, name) => (who === "hero" && name === "hop" ? "goes" : false);

/** A play: the hero's pose, then its blows, one on each of `at` in turn. */
export const play = (at: readonly FigureId[], o: { readonly hold?: number; readonly ms?: number; readonly swing?: "blow" | "sweep"; readonly then?: readonly FxEvent[]; readonly between?: readonly FxEvent[] } = {}): Log<FxEvent> => [
  { e: "play", who: "hero", pose: "hop", ...(o.hold === undefined ? {} : { hold: o.hold }), ...(o.ms === undefined ? {} : { ms: o.ms }) },
  ...(at.length === 0 ? [] : [{ e: "strike", who: "hero", at: [...new Set(at)], hits: at.length, swing: o.swing ?? "blow" } as const]),
  ...at.flatMap((who, i): FxEvent[] => [{ e: "hurt", who, amount: 6 }, ...(i === 0 ? (o.between ?? []) : [])]),
  ...(o.then ?? []),
];

export const heroOf = (m: Mounted) => m.driver.director.rigs.get("hero")!;
export const actNow = (m: Mounted, t = m.now()): Act | null => m.driver.director.actAt(heroOf(m), t);
/** When each hit on a foe was delivered, on the stage's clock. */
export const landings = (m: Mounted) => m.cues.filter((c) => c.d.beats.some((b) => b.beat === "hit" && b.who !== "hero")).map((c) => c.t);
