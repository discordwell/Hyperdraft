// Whether a fight goes on after an act was taken back, on a page that draws its fight itself: page-run.ts asks it beside
// the run it plays, whose acts go in by the page's hook, and that hook works on a board that takes no press any more. HOLD
// FAST stood still in every build of a night after UNDO of a turn's first act, past 705 tests (2026-12-22).
//
// A fight whose turn can be ended is opened, the turn ended as a person ends it, an act made and taken back, and the turn
// must end the same way once more. Every way is asked by itself, each on a page of its own and all at once, since they do
// not all go through the board: HOLD FAST's button and the shell's E ended a turn whose board took no drag and no Space.
// With motion on and at the ordinary pace: a board that need not play what happened never waits for it.

import { seenPoint, still } from "../packages/shell/gfx/drive.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import { MOTION_TAG } from "../packages/shell/src/page.ts";
import { no3d } from "./no-3d.ts";
import type { E, Pick, S } from "./own-player.ts";
import { endOf, fightOf, legalOf } from "./own-player.ts";
import { type Browser, type Page, type Win, pastPanels, revisionOf } from "./whole.ts";

export const UNDO = '[data-control="undo"]:not([disabled]):visible';
/** END TURN by the page's own control, beside the keys that may end one; and how often a way is tried, half a second apart. */
const CONTROL = "control";
const WAYS = [CONTROL, "Space", "e"];
const END_TRIES = 12;
/** The most acts made in the look for one that can be taken back, and actions of a run in the look for its first ended turn. */
const ACTS = 12;
const FAR = 600;

type Holds = "holds" | "dead" | "no such way" | "nothing to take back" | "not reached";

/** The first state of this player's run from which it ends a turn and the fight goes on, by the rules alone. */
function firstTurned(e: E, pick: Pick, seed: number): S | null {
  let s: S = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
  for (let n = 0; n < FAR; ) {
    const keys = pick(s);
    if (keys.length === 0) return null;
    for (const key of keys) {
      const r = e.step(s, key);
      if (!r.ok || e.ended(r.log) !== null) return null;
      if (fightOf(s) !== null && fightOf(r.state) !== null && key === endOf(e, s)) return s;
      s = r.state;
      n++;
    }
  }
  return null;
}

/** One way of ending a turn, asked on `page` with the fight `at` open. */
async function asked(page: Page, e: E, at: S, way: string, waitMs: number): Promise<Holds> {
  /** Ends the turn as a person does: false when the run did not move. */
  const endBy = async (end: ActionKey): Promise<boolean> => {
    const before = await revisionOf(page);
    if (way === CONTROL) {
      const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), end);
      const p = g?.kind === "click" ? await seenPoint(page, g.at) : null;
      if (p === null) return false;
      await page.mouse.click(p.x, p.y);
    } else await page.keyboard.press(way);
    await still(page, waitMs);
    return (await revisionOf(page)) !== before;
  };
  /** The same, tried for some seconds: the page may still be drawing what came before. */
  const ends = async (end: ActionKey): Promise<boolean> => {
    for (let i = 0; i < (way === CONTROL ? 2 : END_TRIES); i++) {
      if (await endBy(end)) return true;
      await page.waitForTimeout(500);
    }
    return false;
  };
  let undone = false;
  /** The turn of `at` has just ended: makes an act that can be taken back and presses UNDO. Answers the key that ends this turn. */
  const undoneAct = async (): Promise<ActionKey | null> => {
    const ended = e.step(at, endOf(e, at)!);
    let now: S | null = ended.ok ? ended.state : null;
    for (let i = 0; i < ACTS && now !== null && fightOf(now) !== null; i++) {
      const end = endOf(e, now);
      const key = legalOf(e, now).find((k) => k !== end);
      if (end === undefined || key === undefined) return null;
      const took = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      await still(page, waitMs);
      if (!took.ok) return null;
      if ((await page.locator(UNDO).count()) > 0) {
        await page.locator(UNDO).first().click();
        undone = true;
        await still(page, waitMs);
        return end;
      }
      const r = e.step(now, key);
      now = r.ok ? r.state : null;
    }
    return null;
  };
  const ask = async (): Promise<Holds> => {
    await page.evaluate(async ([x, tag]) => {
      const y = (window as unknown as Win).__yard;
      await y.loadSave(x);
      await y.place([tag]);
      y.setSpeed("normal");
    }, [at, `${MOTION_TAG}:light`] as const);
    await still(page, waitMs);
    if (!(await ends(endOf(e, at)!))) return "no such way";
    await pastPanels(page);
    const end = await undoneAct();
    if (end === null) return "nothing to take back";
    return (await ends(end)) ? "holds" : "dead";
  };
  // A page that never comes to rest after UNDO stands still too.
  return ask().catch((x: unknown) => (undone ? "dead" : Promise.reject(x)));
}

/** What is wrong, or why it could not be asked, or null; `stuck` where no way was left. `flat`: no 3D is drawn. */
export async function undoHolds(browser: Browser, url: string, e: E, run: { readonly seed: number; readonly newPick: () => Pick }, o: { readonly flat: boolean; readonly size: { readonly width: number; readonly height: number }; readonly waitMs: number }): Promise<{ readonly said: string; readonly stuck: boolean } | null> {
  const at = firstTurned(e, run.newPick(), run.seed);
  if (at === null) return null;
  const not = (why: string) => ({ said: `whether the fight goes on after UNDO was not tried: ${why}`, stuck: false });
  const by = async (way: string): Promise<Holds> => {
    const ctx = await browser.newContext({ viewport: o.size });
    ctx.setDefaultTimeout(o.waitMs);
    try {
      const page = await ctx.newPage();
      if (o.flat) await page.addInitScript(no3d);
      await page.goto(`${url}index.html?hooks=1`);
      await page.waitForFunction(() => "__yard" in window);
      await page.evaluate(() => (window as unknown as Win).__yard.ready());
      return await asked(page, e, at, way, o.waitMs);
    } finally {
      await ctx.close();
    }
  };
  let why = "";
  const missed = (x: unknown): Holds => ((why = x instanceof Error ? x.message.split("\n")[0]! : String(x)), "not reached");
  const held = await Promise.all(WAYS.map(async (way) => [way === CONTROL ? "its button" : `the ${way} key`, await by(way).catch(missed)] as const));
  const of = (h: Holds): readonly string[] => held.filter(([, is]) => is === h).map(([way]) => way);
  const [live, dead] = [of("holds"), of("dead")];
  if (live.length + dead.length === 0) return not(why !== "" ? why : of("nothing to take back").length > 0 ? "no act after an ended turn could be taken back" : "neither a button of END TURN's nor Space or E ends a turn");
  if (dead.length === 0) return null;
  const all = live.length === 0 && of("not reached").length === 0;
  return { said: `after a turn ended, one act and UNDO, END TURN no longer answers to ${dead.join(" or ")}, which ended the turn before: ${all ? "the fight stands still" : `the board may take no press or drag either (${live.length > 0 ? `the turn still ends by ${live.join(" and ")}` : `no other way was tried: ${why}`})`}`, stuck: all };
}
