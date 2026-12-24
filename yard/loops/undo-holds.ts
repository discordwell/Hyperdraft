// Whether a fight goes on after an act was taken back: page-run.ts asks it of every game, beside the run it plays. That run
// takes acts back too, but makes each again at once, and a page that waits for something to change is freed by that. HOLD
// FAST stood still in every build of a night after UNDO of a turn's first act, past 705 tests (2026-12-22).
//
// A fight whose turn can be ended is opened, the turn ended as a person ends it, an act made and taken back, and the turn
// must end the same way once more. Every way is asked by itself, each on a page of its own and all at once, since they do
// not all go through the board: HOLD FAST's button and the shell's E ended a turn whose board took no drag and no Space.
// So one way that ended the turn before and is dead after is a dead end for whoever plays by it, and is a finding.
// With motion on and at the ordinary pace: a board that need not play what happened never waits for it.

import { seenPoint, still } from "../packages/shell/gfx/drive.ts";
import type { ActionKey } from "../packages/shell/src/engine.ts";
import { MOTION_TAG } from "../packages/shell/src/page.ts";
import { coreIn } from "./heads.ts";
import { no3d } from "./no-3d.ts";
import type { E, Pick, S } from "./own-player.ts";
import { endOf, fightOf, legalOf } from "./own-player.ts";
import { openUp } from "./page-up.ts";
import { type Browser, type Page, type Win, pastPanels, revisionOf } from "./whole.ts";

/** A control by its name, in the page or, in a game with a page of its own (Ponderous), in that page's frame. */
export async function named(page: Page, control: "undo" | "end-turn"): Promise<ReturnType<Page["locator"]>> {
  const at = `[data-control="${control}"]:not([disabled]):visible`, own = page.frameLocator('iframe[data-region="play"]').locator(at);
  return (await own.count()) > 0 ? own : page.locator(at);
}
/** END TURN by the page's own control, beside the keys that may end one; and how often a way is tried, half a second apart. */
const CONTROL = "control";
const WAYS = [CONTROL, "Space", "e"];
const END_TRIES = 12;
/** The same for a page of a game's own, which the shell can't call still: a press while something plays there only ends that, and the eye's way into a fight takes up to 13 seconds with no graphics card (Ponderous, 2026-12-24). */
const OWN_TRIES = 36;
/** The most acts made in the look for one that can be taken back, and actions of a run in the look for its first ended turn. */
const ACTS = 12;
const FAR = 600;

type Holds = "holds" | "dead" | "no such way" | "nothing to take back" | "not reached";

/** The turn of the fight a state on core stands in, where nothing is asked before it goes on, or null. */
const turnOf = (e: E, s: S): number | null => {
  const at = coreIn(e, s)?.screen;
  return at?.screen === "encounter" && at.enc.pending === null ? at.enc.turn : null;
};
const fighting = (e: E, s: S): boolean => fightOf(s) !== null || turnOf(e, s) !== null;
/** Whether `key` ends the turn from `s` and the fight goes on. On core the turn's number says it: Delve's key for it is `work`. */
function turns(e: E, s: S, key: ActionKey): boolean {
  if (!fighting(e, s)) return false;
  const r = e.step(s, key);
  if (!r.ok || e.ended(r.log) !== null || !fighting(e, r.state)) return false;
  const was = turnOf(e, s);
  return was === null ? key === endOf(e, s) : turnOf(e, r.state)! > was;
}
/** The keys that end the turn from `s`: a game may have several, one by its button and others by a drag. */
const endsFrom = (e: E, s: S): readonly ActionKey[] => legalOf(e, s).filter((k) => turns(e, s, k));

/** The first state of this player's run from which it ends a turn and the fight goes on, by the rules alone. */
function firstTurned(e: E, pick: Pick, seed: number): S | null {
  let s: S = e.newRun({ seed, difficulty: "regular", variant: null }, e.profiles.fresh);
  for (let n = 0; n < FAR; ) {
    const keys = pick(s);
    if (keys.length === 0) return null;
    for (const key of keys) {
      if (turns(e, s, key) && endsFrom(e, s).length > 0) return s;
      const r = e.step(s, key);
      if (!r.ok || e.ended(r.log) !== null) return null;
      s = r.state;
      n++;
    }
  }
  return null;
}

/** One way of ending a turn, asked on `page` with the fight `at` open. */
async function asked(page: Page, e: E, at: S, way: string, waitMs: number): Promise<Holds> {
  /** Ends the turn as a person does: false when the run did not move. */
  const endBy = async (by: readonly ActionKey[]): Promise<boolean> => {
    const before = await revisionOf(page);
    if (way === CONTROL) {
      let p: Awaited<ReturnType<typeof seenPoint>> = null;
      for (const k of by) {
        const g = await page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), k);
        p ??= g?.kind === "click" ? await seenPoint(page, g.at) : null;
      }
      if (p !== null) await page.mouse.click(p.x, p.y);
      else {
        const button = await named(page, "end-turn");
        if ((await button.count()) === 0) return false;
        await button.first().click();
      }
    } else await page.keyboard.press(way);
    await still(page, waitMs);
    return (await revisionOf(page)) !== before;
  };
  /** The same, tried for some seconds: the page may still be drawing what came before. A key that UNDO's own button keeps for itself, pressed a moment ago, is no dead board. */
  const ends = async (by: readonly ActionKey[]): Promise<boolean> => {
    const tries = (await page.locator('iframe[data-region="play"]').count()) > 0 ? OWN_TRIES : way === CONTROL ? 2 : END_TRIES;
    for (let i = 0; i < tries; i++) {
      if (i === tries / 2) await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      if (await endBy(by)) return true;
      await page.waitForTimeout(500);
    }
    return false;
  };
  let undone = false;
  /** The turn of `at` has just ended: makes an act that can be taken back and presses UNDO. Answers the keys that end this turn. */
  const undoneAct = async (): Promise<readonly ActionKey[] | null> => {
    // Which of the ends the page took, where there are several, is seen by where it stands.
    const there = await page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation()));
    const after = endsFrom(e, at).flatMap((k) => ((r) => (r.ok ? [r.state] : []))(e.step(at, k)));
    let now: S | null = after.find((s) => JSON.stringify(e.observe(s)) === there) ?? after[0] ?? null;
    for (let i = 0; i < ACTS && now !== null && fighting(e, now); i++) {
      const by = endsFrom(e, now);
      const key = legalOf(e, now).find((k) => !by.includes(k));
      if (by.length === 0 || key === undefined) return null;
      const took = await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
      await still(page, waitMs);
      if (!took.ok) return null;
      const undo = await named(page, "undo");
      if ((await undo.count()) > 0) {
        await undo.first().click();
        undone = true;
        await still(page, waitMs);
        return by;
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
    // Whoever plays has pressed something there: the keys go to the game's own frame, where it has one.
    const own = page.locator('iframe[data-region="play"]');
    if ((await own.count()) > 0) await own.first().focus();
    if (!(await ends(endsFrom(e, at)))) return "no such way";
    await pastPanels(page);
    const by = await undoneAct();
    if (by === null) return "nothing to take back";
    return (await ends(by)) ? "holds" : "dead";
  };
  // A page that never comes to rest after UNDO stands still too.
  return ask().catch((x: unknown) => (undone ? "dead" : Promise.reject(x)));
}

/** `holds`: every way that ended a turn before ended one after UNDO. `not tried`: it could not be asked, and `said` is why. */
export type Undo = { readonly is: "holds" | "stuck" | "not tried"; readonly said: string };

/** `flat`: no 3D is drawn. `plant`: a script put in each page before its own. */
export async function undoHolds(browser: Browser, url: string, e: E, run: { readonly seed: number; readonly newPick: () => Pick }, o: { readonly flat: boolean; readonly size: { readonly width: number; readonly height: number }; readonly waitMs: number; readonly plant: (() => void) | null }): Promise<Undo> {
  const not = (why: string): Undo => ({ is: "not tried", said: `whether the fight goes on after UNDO was not tried: ${why}` });
  const at = firstTurned(e, run.newPick(), run.seed);
  if (at === null) return not(`the run of seed ${run.seed} ends no turn of a fight that goes on`);
  const by = async (way: string): Promise<Holds> => {
    const ctx = await browser.newContext({ viewport: o.size });
    ctx.setDefaultTimeout(o.waitMs);
    try {
      const page = await ctx.newPage();
      if (o.flat) await page.addInitScript(no3d);
      if (o.plant !== null) await page.addInitScript(o.plant);
      await openUp(page, `${url}index.html?hooks=1`);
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
  if (dead.length === 0) return { is: "holds", said: `after a turn ended, one act and UNDO, END TURN answers to ${live.join(" and ")}` };
  const rest = live.length > 0 ? `whoever plays by it stands still, and the board may take no press or drag either (the turn still ends by ${live.join(" and ")})` : why !== "" ? `no other way was tried: ${why}` : "the fight stands still";
  return { is: "stuck", said: `after a turn ended, one act and UNDO, END TURN no longer answers to ${dead.join(" or ")}, which ended the turn before: ${rest}` };
}
