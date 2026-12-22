// What the hand check's plants start from: a clean record of the hand pass (loops/hand-facts.ts), as it writes one for a
// game of one fight with two cards in the hand, a Strike that takes a foe and a Guard that takes none, walked by the
// mouse and by a finger. `screen.a-click-keeps-the-card` passes it as it is; a plant changes one thing.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { HandCard, HandFault, HandFile, HandIndex, HandWay, HandWayRead } from "../../../packages/shell/gfx/hand-walk.ts";
import { HAND_FILE } from "../../checks/screen/a-click-keeps-the-card.check.ts";
import { factsSubdir } from "../../checks/screen/facts.ts";
import type { Ctx } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { plantDir } from "./base.ts";

export const HAND_FIGHT = "plant/hand-fight";

const card = (uid: number, name: string): Mutable<HandCard> => ({ uid, name, plays: 1, reached: true, away: { x: 700, y: 500 }, drag: true, place: true, faults: [] });

/** One way's clean walk. */
export const cleanHand = (way: HandWay): Mutable<HandWayRead> => ({
  way,
  browser: way === "mouse" ? "chromium" : "webkit",
  size: way === "mouse" ? "1440x900" : "750x340",
  frames: [{ frame: HAND_FIGHT, cards: [card(1, "Strike"), card(2, "Guard")] }],
  passed: [],
  blind: null,
  failed: [],
});

export const cleanHands = (): Mutable<HandIndex> => ({ walker: "plant", form: "phone", ways: [cleanHand("mouse"), cleanHand("finger")], ms: 0 });

/** The card `name` of a way's walk given a fault. */
export function faultOn(x: Mutable<HandIndex>, way: HandWay, name: string, fault: HandFault): void {
  const c = x.ways.find((w) => w.way === way)!.frames[0]!.cards.find((k) => k.name === name)!;
  c.faults = [...c.faults, fault];
}

/** The clean record under a planted root, `change` made to it first. */
export function plantHandRoot(ctx: Ctx, plant: string, change: (x: Mutable<HandIndex>) => void = () => {}): Ctx {
  const root = plantDir(ctx, plant);
  const dir = join(root, factsSubdir(ctx.gameId));
  const index = cleanHands();
  change(index);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, HAND_FILE), `${JSON.stringify({ game: ctx.gameId, build: `plant:${plant}`, index: index as HandIndex } satisfies HandFile)}\n`);
  return { ...ctx, root, plant };
}
