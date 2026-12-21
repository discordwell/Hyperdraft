// The run's money is on screen at every point of a run (LN294, BRIEF 5.40; the owner, playing the second game whole on
// 2026-12-13: "I can't see my money anywhere so I have no idea how much money I have at any point in time, given that
// money is fairly important."). His build was pinned before its bar drew the money, and no check read whether any page
// drew it. Read from the frame facts of every shell page (facts version 2), at every size:
//
// - **Drawn**: a page of a run under way (run, fight, reward, service, rest; never under the run's introduction) whose
//   state holds money (the game's `FactsTable.truth` gives `gold` above 0) draws a number marked as the money
//   (`data-value-of="gold"`, as the client template's run bar draws it), inside the window. Its value is held to the
//   engine's by the screen truth check; here, that it is there to read.
// - **Stated**: a game whose run holds money (its economy starts or pays any) states it in its facts on its pages; a
//   client that states none cannot be read, and fails.
//
// The first game's own client (facts version 1) draws its money in its own bar and states no truth here: not read.

import type { Economy, Game } from "../../../packages/core/src/index.ts";
import { goldBounds } from "../../../packages/core/src/index.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import type { Page } from "./facts.ts";
import { gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

const ROW = "LN294";
/** The truth field a client states the run's money by (the client template's `facts.tsx`, its run bar's `valueOf`). */
export const MONEY_FIELD = "gold";
/** The pages a run is under way on. */
const RUN_PAGES: ReadonlySet<string> = new Set(["run", "fight", "reward", "service", "rest"]);
const FIX = 'draw the run\'s money on every page of a run, marked data-value-of="gold" (the shell\'s BarItem with valueOf "gold", as the client template\'s run bar and fight bar do), inside the window';

/**
 * Whether a game's economy holds any money: a start, or a fight's pay, a range's by its most (core `goldBounds`; LN540).
 * A test's game may give only part of its economy.
 */
export function holdsMoney(game: Game | null): boolean {
  const e: Partial<Economy> | undefined = (game as { readonly content?: { readonly economy?: Partial<Economy> } } | null)?.content?.economy;
  return e !== undefined && ((e.startGold ?? 0) > 0 || Object.values(e.gold ?? {}).some((g) => goldBounds(g).max > 0));
}

/** What one page fails: money its state holds that it does not draw inside the window. Empty for a page it need not draw on. */
export function moneyFaults(page: Page): Fault[] {
  const f = page.facts;
  if (!isV2(f) || f.page.kind === null || !RUN_PAGES.has(f.page.kind) || f.page.over === "intro") return [];
  const held = f.game?.truth[MONEY_FIELD];
  if (held === undefined || held <= 0) return [];
  const { w, h } = f.page.window;
  const inside = (b: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => b.w > 0 && b.h > 0 && b.x >= -0.5 && b.y >= -0.5 && b.x + b.w <= w + 0.5 && b.y + b.h <= h + 0.5;
  const drawn = f.numbers.filter((n) => n.field === MONEY_FIELD);
  if (drawn.some((n) => inside(n.box))) return [];
  return [pageFault("screen.money-unshown", page, drawn.length === 0 ? `the run holds ${held} money and the ${f.page.kind} page draws no number marked as it` : `the run holds ${held} money and its number is drawn outside the window`, ROW, FIX)];
}

const check: Check = {
  id: "screen.money-always-shown",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "money not drawn; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.money-hidden"],
  needs: 'a client states the run\'s money in its facts (`FactsTable.truth` gives `gold`, the observation\'s `run.gold`, as the client template\'s `facts.tsx` does) and draws it on every page of a run with the shell\'s `BarItem` marked `valueOf="gold"`, as the template\'s run bar and fight bar do (`yard/harness/scaffold/client/views.tsx`, `fight.tsx`).',
  reads: ["facts"],
  async run(game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let holding = 0;
    let shell = 0;
    for (const page of got.set.pages()) {
      const f = page.facts;
      if (!isV2(f)) continue;
      shell++;
      if (f.page.kind !== null && RUN_PAGES.has(f.page.kind) && (f.game?.truth[MONEY_FIELD] ?? 0) > 0) holding++;
      faults.push(...moneyFaults(page));
    }
    if (shell > 0 && holding === 0 && holdsMoney(game))
      faults.push({ code: "screen.money-unstated", path: "frames", message: "the game's run holds money and no recorded page states it (FactsTable.truth gives no gold above 0): its money cannot be read on any page", row: ROW, fix: "state the run's money in the client's facts, truth.gold = the observation's run.gold, as the client template's facts.tsx does" });
    const said = [shell === 0 ? "no shell page: the first game's own client draws its money in its own bar" : `${holding} pages of a run hold money`];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: holding };
  },
};

export default check;
