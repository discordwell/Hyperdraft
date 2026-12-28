// A legal action made on a shell page by the game's own gesture for it (page.ts `ShellHooks.gesture`, the game's
// gesture table): a click on its control, a drag of a card onto its target, a key, or several of them in turn. Never by
// the hooks' `act`. The phone's run (input/phone-play.touch.spec.ts) and the whole-game test (loops/whole.ts)
// make every action this way.
// On a phone (input/phone-play.touch.spec.ts; the YARD kit, DESIGN 1.1) the same gestures are made by a finger alone
// (input/finger.ts): a click is a tap, a drag is a finger drawn from the card to its target, and a key cannot be made:
// a play whose only gesture is a key fails, as no phone player could make it.
// A click whose control stands behind others (page.ts `Gesture`'s `via`; the owner, LN539: a shop's removal "should
// only show your deck when you click and should allow you to back out") is made by pressing each of them in turn, from
// the one drawn now, then the control they bring (page.ts `clicksOf`); `backOut` holds the way back out of what each
// opens, and `pressAgain` a second press where each was pressed (page.ts `WAY_BACK` says what they are held to).

import type { Page } from "@playwright/test";
import type { StartId } from "../src/app/starts.ts";
import { START_CONTROL, SURE_MS } from "../src/app/starts.ts";
import type { Difficulty } from "../src/game.ts";
import type { Gesture, ShellHooks } from "../src/page.ts";
import { ATTR, WAY_BACK, clicksOf, firstControl, sel } from "../src/page.ts";
import type { ControlsRead, WaysBack } from "./controls.ts";
import { controlsRead, neitherDrawn, wayIn, wayWords } from "./controls.ts";
import type { Finger } from "./input/finger.ts";
import { ACT_MS, tap } from "./input/finger.ts";
import { holding } from "./holding.ts";

type Win = { __yard: ShellHooks };

/**
 * Waits for the page to be still: no replay, no inert moment, and no control still settling.
 * Regression (2026-12-22): a reward's card pressed as its page came up was a press the page lets go by
 * (`GameClient.settleMs`), and the page run called the game unplayable for it.
 */
export async function still(page: Page, timeout = 30_000): Promise<void> {
  await page.waitForFunction(() => ((y) => y.idle() && y.pressable?.() !== false)((window as unknown as Win).__yard), null, { timeout });
}

/** Waits until a press at `p` is not the second of two quick ones, made where the last took a step (page.ts `pressable`): a machine may be there at once. */
export async function free(page: Page, p: { readonly x: number; readonly y: number }): Promise<void> {
  await page.waitForFunction((p) => (window as unknown as Win).__yard?.pressable?.(p) !== false, { x: p.x, y: p.y }, { timeout: 3000 }).catch(() => undefined);
}

/** A control of the title the script draws, never of the one that stands before it (src/app/early.ts). */
const onTitle = (control: string): string => `[data-control="${control}"]:not([data-early] *)`;
/** The title's way to begin of this name (src/app/starts.ts), where it has one. */
export const wayTo = (id: StartId): string => onTitle(START_CONTROL[id]);
/** The first press on the way to a run: the title's own Regular, or NEW RUN on one that leads to a new-run page of the game's (game.ts `Views.newRun`). */
export const FIRST_PRESS = `${wayTo("regular")}, ${onTitle("new-run")}`;

/**
 * Begins a run from the title as its player does, whichever title it is: the difficulty's own button, pressed again where
 * it asks about a saved run, and the way on with no deal where some are laid out; or NEW RUN, the difficulty and START.
 * `press`: how a control is pressed, by its selector. `saw` hears of each page met. The page may be a player's, with no hooks.
 */
export async function begin(page: Page, { difficulty = "regular", press = (at) => page.locator(at).first().click(), saw = async () => undefined }: { readonly difficulty?: Difficulty; readonly press?: (at: string) => Promise<void>; readonly saw?: () => Promise<unknown> } = {}): Promise<void> {
  const [own, start] = [wayTo(difficulty), onTitle("start")];
  await page.locator(FIRST_PRESS).first().waitFor({ timeout: 40_000 });
  if ((await page.locator(own).count()) > 0) {
    await press(own);
    await page.waitForTimeout(SURE_MS + 100);
    if ((await page.locator(`${own}[data-asking]`).count()) > 0) await press(own);
  } else {
    await press(onTitle("new-run"));
    await page.locator(start).first().waitFor();
    await saw();
    await press(`[data-setting="difficulty-${difficulty}"]:not([data-early] *)`);
  }
  // One that has only just come up takes no press (`GameClient.settleMs`): it is pressed again.
  for (let i = 0; i < 15 && (await page.locator(start).count()) > 0; i++) {
    await page.waitForTimeout(500);
    if ((await page.locator(start).count()) > 0) await press(start).catch(() => undefined);
    await page.locator(start).first().waitFor({ state: "detached", timeout: 2000 }).catch(() => undefined);
  }
}

/**
 * A point of the first element `sel` names (or the `nth`, the last at -1) where the element itself is the one hit, its
 * middle first: a person presses a card of a fanned hand on the part the row leaves in sight (ui/hand.ts), never its
 * middle under the next card. Null when no point of it is in sight.
 *
 * Where that point lies on a marked word (ui/Words.tsx `.kw`) inside the element, or in the room a finger has round one
 * (ui/asked.ts), it is one beside the words: at another height of its middle, else anywhere. A finger's tap on such a word reads
 * it and presses nothing. With words all over it, the point stays.
 */
export async function seenPoint(page: Page, sel: string, nth = 0): Promise<{ readonly x: number; readonly y: number; readonly dx: number; readonly dy: number } | null> {
  return page.evaluate(([s, nth]) => {
    const all = document.querySelectorAll(s);
    const el = all[nth < 0 ? all.length + nth : nth] ?? null;
    if (el === null) return null;
    // A card of a hand answers at its place in the row, wherever its face has gone aside for a raised one (ui/hand/Hand.tsx).
    const place = el.closest("[data-hand-card]");
    const r = (place?.querySelector("button") ?? el).getBoundingClientRect();
    const mine = (x: number, y: number) => {
      const h = document.elementFromPoint(x, y);
      return h !== null && (el === h || el.contains(h) || (place !== null && h.closest("[data-hand-card]") === place));
    };
    // `x`, `y` in the window; `dx`, `dy` from the element's corner, as a locator's click takes a position.
    const own = el.getBoundingClientRect();
    const at = (x: number, y: number) => ({ x, y, dx: x - own.left, dy: y - own.top });
    const ys = [0.5, 0.35, 0.65, 0.2, 0.8].map((f) => r.top + r.height * f), middle = r.left + r.width / 2;
    const first = (ok: (x: number, y: number) => boolean) => {
      // Its middle at any height before its edge at one: beside its edge a browser gives a finger's tap to what lies next to it.
      for (const y of ys) if (ok(middle, y)) return at(middle, y);
      for (const y of ys) for (let x = r.left + 3; x < r.right - 2; x += 4) if (ok(x, y)) return at(x, y);
      return null;
    };
    const beside = (x: number, y: number) => {
      const word = mine(x, y) ? document.elementFromPoint(x, y)!.closest(".kw") : el;
      return word === null || (word !== el && !el.contains(word) && !(place?.contains(word) ?? false));
    };
    const rooms = [...(place ?? el).querySelectorAll(".kw")].flatMap((word) => [...word.getClientRects()]);
    const clear = (x: number, y: number) => beside(x, y) && rooms.every((r) => Math.abs(x - (r.left + r.right) / 2) > Math.max(40, r.width) / 2 || Math.abs(y - (r.top + r.bottom) / 2) > Math.max(40, r.height) / 2);
    const p = first(mine);
    if (p === null || clear(p.x, p.y)) return p;
    for (const ok of [clear, beside]) {
      const y = ys.find((y) => ok(middle, y)), found = y === undefined ? first(ok) : at(middle, y);
      if (found !== null) return found;
    }
    return p;
  }, [sel, nth] as const);
}

/** How long a list has to stand, once a thing of it was brought into sight: what it held back takes a press from the frame it is seen to move (ui/ScrollMore.tsx `moveWhole`). */
const STANDS_MS = 500;
/** The same point, waited for where the thing has only just come into sight. */
async function pointOn(page: Page, sel: string, nth: number): ReturnType<typeof seenPoint> {
  let p = await seenPoint(page, sel, nth);
  if (p === null) await until(page, async () => (p = await seenPoint(page, sel, nth)) !== null, STANDS_MS);
  return p;
}

/**
 * What makes the gestures: the mouse and the keyboard (the desk), or a finger and nothing else (a phone). `held`: whoever
 * plays holds the whole page to a copy of the game after every action (loops/whole.ts), so an action that a control on the
 * way to another takes late is found there, and none is waited for here: `LATE_MS` for each card lifted was most of a run's time.
 */
export type By = ({ readonly kind: "desk" } | { readonly kind: "touch"; readonly finger: Finger }) & { readonly held?: true };
export const DESK: By = { kind: "desk" };

/** How long a finger rests on a drop target before it lifts: long enough that the browser reads no fling. */
const REST_MS = 150;
/** The steps of a drag, and after how many of them what is dragged is in the air. */
const STEPS = 12, LIFTED = 3;

/**
 * A tap on the first element `sel` names (or the `nth`, the last at -1), where it is seen (`seenPoint`), brought into its scroller's view first as a
 * finger would scroll it. Throws when no point of it can be pressed.
 */
export async function tapOn(page: Page, finger: Finger, sel: string, nth = 0): Promise<void> {
  const el = nth < 0 ? page.locator(sel).nth(nth + (await page.locator(sel).count())) : page.locator(sel).nth(nth);
  if ((await page.locator(sel).count()) === 0) throw new Error(`nothing on the page is ${sel}`);
  await el.scrollIntoViewIfNeeded();
  const p = await pointOn(page, sel, nth);
  if (p === null) throw new Error(`${sel} is drawn where no point of it can be pressed`);
  await tap(finger, p);
}

/** A gesture made alone: a click, a drag or a key. */
type One = Exclude<Gesture, { readonly kind: "steps" }>;
/** The gestures a legal action is made by, in turn: several (`steps`: the shared look sorted, then DONE), or one. */
const partsOf = (g: Gesture): readonly One[] => (g.kind === "steps" ? g.steps.flatMap(partsOf) : [g]);
/** The gesture made first (page.ts `firstControl` reads the same): the one the frames pass and the proof hold to `via`'s rules. */
const firstOf = (g: Gesture | null): One | null => (g === null ? null : (partsOf(g)[0] ?? null));
/** A click's gesture. */
type Click = Extract<Gesture, { readonly kind: "click" }>;
/** A click's gesture reached through other controls: a `via` of one or more. */
type Through = Click & { readonly via: readonly string[] };
/** The controls a click is reached through, or null: none, or a `via` of none, which page.ts `firstControl` reads as none. */
const viaOf = (g: One): readonly string[] | null => (g.kind === "click" && g.via !== undefined && g.via.length > 0 ? g.via : null);

type Point = { readonly x: number; readonly y: number };

const gestureOf = (page: Page, key: string): Promise<Gesture | null> => page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
const onPage = async (page: Page, s: string): Promise<boolean> => (await page.locator(s).count()) > 0;
const pageKind = (page: Page): Promise<string | null> => page.evaluate(() => document.body.getAttribute("data-page-kind"));
/** A legal action's control as the frames pass reads it (gfx/controls.ts): drawn or not, and for one behind a click, its openers drawn. */
const controlOf = async (page: Page, key: string): Promise<ControlsRead["controls"][number] | null> => (await page.evaluate(controlsRead)).controls.find((c) => c.key === key) ?? null;
const ordinal = (n: number): string => `${n + 1}${n === 0 ? "st" : n === 1 ? "nd" : n === 2 ? "rd" : "th"}`;

/** What a player sees of the game now: its revision (steps and undos), its legal actions, its fingerprint. */
type Now = { readonly revision: number; readonly legal: string; readonly here: string | null };
async function gameNow(page: Page): Promise<Now> {
  return page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    return { revision: y.revision(), legal: y.legal().map((l) => l.key).join(" "), here: y.here() };
  });
}

/**
 * How long the page is watched, once still, before the game is read: what a step before it set off lands first. The kit
 * verifier, round 1, 2026-12-20: a way back that closed its list and took an action a frame later passed, read the
 * moment the list had closed.
 */
const QUIET_MS = 300;

/**
 * How long, after an opener or a way back is pressed, the game is watched for an action the press takes late: one sent
 * once a list's opening or closing has played out, or by a plain timer, lands within it. The kit verifier, round 2,
 * 2026-12-20: a way back whose action landed 450, 700 or 1200 ms after its click, and an opener's 1200 ms after, passed,
 * read 300 ms after the page was still. Any wait has its window; this one outlasts a list's motion.
 */
const LATE_MS = 1500;

/** The game as it stands once the page is still, a few frames have been drawn and `quiet` ms have passed, and it is still again. */
async function calmNow(page: Page, quiet = QUIET_MS): Promise<Now> {
  await still(page);
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r())))));
  await page.waitForTimeout(quiet);
  await still(page);
  return gameNow(page);
}

/** Waits for `ok` to hold, read from Node every 50 ms; false when `ms` pass first. */
async function until(page: Page, ok: () => Promise<boolean>, ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  for (;;) {
    if (await ok()) return true;
    if (Date.now() >= end) return false;
    await page.waitForTimeout(50);
  }
}

/** Whether a tap acts on it, where it says so itself (ui/Tip.tsx). */
const ACTS = "data-tip-acts";
/** The press itself, in the words a first tap opened (ui/Tip.tsx `goes`): on a phone's map those may lie all over their stop, and a finger goes on there. */
const GOES = "[data-tip-goes]";

/** How long a card has lain where it is before a finger comes down on it, ms, and the longest that is waited for. */
const LAIN = { ms: 300, most: 3000 } as const;
/**
 * Waits until the card `s` names has lain still for as long as a thumb is on its way to it. A thumb sets out for what it
 * sees, so a hand whose cards have only just closed up may take the press for the card that lay there before (a machine's
 * finger, which is there at once, played that one, 2026-12-24). What is no card is not waited for.
 */
async function lain(page: Page, s: string, nth: number): Promise<void> {
  await page.evaluate(([s, nth, card, ms, most]) => {
    const all = document.querySelectorAll(s), el = all[nth < 0 ? all.length + nth : nth] ?? null;
    if (el === null || el.closest(card) === null) return;
    return new Promise<void>((done) => {
      const from = performance.now();
      let since = from, x = NaN, y = NaN;
      const look = (): void => {
        const now = performance.now(), r = el.getBoundingClientRect();
        if (!(Math.abs(r.x - x) < 0.5 && Math.abs(r.y - y) < 0.5)) [x, y, since] = [r.x, r.y, now];
        if (now - since >= ms || now - from >= most) done();
        else requestAnimationFrame(look);
      };
      look();
    });
  }, [s, nth, `[${ATTR.cardZone}="hand"]`, LAIN.ms, LAIN.most] as const);
}

/**
 * Presses the `nth` element `s` names where it is seen (`seenPoint`), brought into its scroller's view first, by the
 * mouse or by a finger; returns the point pressed, on the window. `what` names it in the error when no point of it can
 * be pressed. `before` runs with the point just before the press. What a finger's first tap only lifts and reads (`data-tip-acts`
 * is "false": a stop on a phone's map) is tapped again once it says that a tap acts.
 */
async function press(page: Page, s: string, by: By, what: string, nth = 0, before?: (p: Point) => Promise<void>): Promise<Point> {
  const control = page.locator(s).nth(nth);
  await control.scrollIntoViewIfNeeded();
  if (by.kind === "touch") await lain(page, s, nth);
  // Its point is told from its corner, so it is measured at the size it is pressed at. Regression (2026-12-25): a chart that still
  // grew as its page came in was measured too large, and the press waited two minutes beside the stop it was meant for.
  else await control.elementHandle({ timeout: STANDS_MS }).then((el) => el?.waitForElementState("stable", { timeout: STANDS_MS })).catch(() => undefined);
  const p = await pointOn(page, s, nth);
  if (p === null) throw new Error(`${what} ${s} is drawn where no point of it can be pressed`);
  await free(page, p);
  await before?.({ x: p.x, y: p.y });
  const reads = by.kind === "touch" && (await control.getAttribute(ACTS)) === "false";
  if (by.kind === "touch") {
    await tap(by.finger, p);
    if (reads) {
      if (!(await until(page, async () => (await control.getAttribute(ACTS)) !== "false", ACT_MS))) throw new Error(`${what} ${s} was tapped and still says that a tap does nothing`);
      const again = (await seenPoint(page, s, nth)) ?? (await seenPoint(page, GOES));
      if (again === null) throw new Error(`${what} ${s} was tapped, and what that opened lies all over it: no second tap can come to it`);
      await tap(by.finger, again);
    }
  } else await control.click({ position: { x: p.dx, y: p.dy } });
  return { x: p.x, y: p.y };
}

/** A press at a point on the window, by the mouse or by a finger: what a second press of a double click meets. */
async function pressAt(page: Page, p: Point, by: By): Promise<void> {
  if (by.kind === "touch") await tap(by.finger, p);
  else await page.mouse.click(p.x, p.y);
}

/** What a press at a point of the window meets: the control there (its action key, its control name, its tag and words), or the element. */
const underAt = (page: Page, p: Point): Promise<string> =>
  page.evaluate(({ x, y }) => {
    const el = document.elementFromPoint(x, y);
    if (el === null) return "nothing";
    const c = el.closest("[data-action-key], [data-control], button, a[href], [role=button]");
    if (c === null) return `no control (a ${el.tagName.toLowerCase()})`;
    const name = c.getAttribute("data-action-key") ?? (c.getAttribute("data-control") === null ? null : `control ${c.getAttribute("data-control")}`);
    return `${name ?? c.tagName.toLowerCase()} "${(c.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 30)}"`;
  }, p);

/**
 * The way to a control behind a click from where the page stands: its gesture, where its way in is among its `via`
 * (gfx/controls.ts `wayIn`: the last of them drawn), the controls still to press from there (page.ts `clicksOf`, the
 * click's own after them), and which elements the way in names are drawn.
 */
type Way = { readonly g: Through; readonly from: number; readonly rest: readonly string[]; readonly openers: readonly number[] };

/** The way to `key`'s control now: its gesture reaches it through other controls, and its control waits behind them. Throws by name. */
async function wayOf(page: Page, key: string): Promise<Way> {
  const whole = await gestureOf(page, key);
  if (whole === null) throw new Error(`${key} has no gesture: it is not legal`);
  // Of several gestures in turn, the first made: the frames pass reads the same (gfx/controls.ts).
  const g = firstOf(whole);
  const via = g === null ? null : viaOf(g);
  if (g === null || g.kind !== "click" || via === null) throw new Error(`${key}: its gesture names no control that opens it (no \`via\`)`);
  const c = await controlOf(page, key);
  if (c?.on === true) throw new Error(`${key}: its control ${g.at} is on the page already: nothing stands behind ${wayWords(via)} now`);
  const from = c?.via === null || c?.via === undefined ? -1 : wayIn(c.via);
  if (c?.via === null || c?.via === undefined || from < 0) throw new Error(neitherDrawn(key, g.at, via, await pageKind(page)));
  const clicks = clicksOf({ ...g, via: via.slice(from) }, () => false);
  return { g: { ...g, via }, from, rest: clicks.slice(0, -1), openers: c.via[from]!.drawn };
}

/** What the `d`th press of a way brings: the next control of the way, or the click's own after the last. */
const nextOf = (way: Way, d: number): string => way.rest[d + 1] ?? way.g.at;
/** The `d`th control of a way as a press of it is named: by its `nth` element drawn, where it names more than one drawn (`of`). */
const pressedName = (way: Way, d: number, nth: number, of: number): string => (of > 1 ? `${way.rest[d]} (the ${ordinal(nth)} of ${of} drawn)` : way.rest[d]!);
/** The `d`th control of a way as what it opened is named: by its `nth` element, past the first. */
const openerName = (way: Way, d: number, nth: number): string => (nth > 0 ? `${way.rest[d]} (the ${ordinal(nth)} drawn)` : way.rest[d]!);
/** Is what the `d`th press of a way brings drawn now: the next control of the way, or the click's own. */
const brought = (way: Way, d: number, c: ControlsRead["controls"][number] | null): boolean => (d + 1 < way.rest.length ? (c?.via?.[way.from + d + 1]?.drawn.length ?? 0) > 0 : c?.on === true);
/** Is the `d`th control of a way drawn now. */
const drawnAt = (way: Way, d: number, c: ControlsRead["controls"][number] | null): boolean => (c?.via?.[way.from + d]?.drawn.length ?? 0) > 0;

/**
 * The `d`th press of the way to `key`'s control (`way.rest[d]`, its `nth` element drawn), once the page is calm, and
 * what it brings waited for: the next control of the way, or the click's own. Opening shows and takes no action: a
 * press that moves the game, even LATE_MS after, fails, named, as does one that never brings what comes next. `before`
 * runs with the point just before the press; returns the point pressed.
 */
async function step(page: Page, key: string, way: Way, d: number, by: By, nth = 0, before?: (p: Point) => Promise<void>): Promise<Point> {
  const drawn = (await controlOf(page, key))?.via?.[way.from + d]?.drawn ?? [];
  if (drawn.length === 0) throw new Error(d === 0 ? neitherDrawn(key, way.g.at, way.g.via, await pageKind(page)) : `${key}: ${way.rest[d]}, on the way to its control ${way.g.at}, is not drawn on the page`);
  const which = drawn[nth];
  if (which === undefined) throw new Error(`${key}: ${way.rest[d]} names ${drawn.length} control${drawn.length === 1 ? "" : "s"} drawn, and no ${ordinal(nth)}`);
  const opener = pressedName(way, d, nth, drawn.length);
  const calm = async (quiet?: number): Promise<Now> => (by.held === true ? (await still(page), gameNow(page)) : calmNow(page, quiet));
  const was = await calm();
  const at = await press(page, way.rest[d]!, by, d === 0 ? `${key}: the control that opens its control,` : `${key}: a control on the way to its control,`, which, before);
  const came = await until(page, async () => brought(way, d, await controlOf(page, key)) || (await gameNow(page)).revision !== was.revision, ACT_MS);
  const now = await calm(LATE_MS);
  if (now.revision !== was.revision) throw new Error(`${key}: pressing ${opener} took an action (the game moved from revision ${was.revision} to ${now.revision}): a control that opens a list shows it and takes nothing`);
  if (!came) throw new Error(`${key}: pressing ${opener} did not bring ${d + 1 < way.rest.length ? `${nextOf(way, d)}, the next on the way to its control ${way.g.at},` : `its control ${way.g.at}`} in ${ACT_MS / 1000} s`);
  return at;
}

/**
 * A click's control brought onto the page: where it is not drawn and its gesture names the controls that open the way
 * to it (`via`), each pressed in turn from the one drawn now (`step`), the way in by its `nth` element drawn. Returns
 * the point of the last press, or null where nothing was opened.
 */
async function bring(page: Page, key: string, g: Click, by: By, nth = 0): Promise<Point | null> {
  if (viaOf(g) === null) return null;
  const c = await controlOf(page, key);
  if (c === null || c.on) return null;
  const way = await wayOf(page, key);
  let at: Point | null = null;
  for (let d = 0; d < way.rest.length; d++) at = await step(page, key, way, d, by, d === 0 ? nth : 0);
  return at;
}

/**
 * Makes a legal action by its gesture, by the mouse and keyboard or (`by` touch) by a finger alone; returns the
 * gesture's kind. Several gestures in turn (`steps`: the shared look sorted, then DONE) are each made as they come, the
 * action by the last. A click behind a click opens first (`bring`). Throws when the page has no control to make it, and
 * by touch when its gesture is a key.
 */
export async function perform(page: Page, key: string, by: By = DESK): Promise<Gesture["kind"]> {
  const g = await gestureOf(page, key);
  if (g === null) throw new Error(`${key} has no gesture: it is not legal`);
  // A touch's click comes when the browser has read the gesture, after the finger lifts: the action is made when the
  // game's revision moves, and a touch that never moves it did not make the play.
  const was = by.kind === "touch" ? await page.evaluate(() => (window as unknown as Win).__yard.revision()) : 0;
  const parts = partsOf(g);
  for (const [i, part] of parts.entries()) await make(page, key, part, by, i === 0);
  const last = parts.at(-1);
  if (by.kind === "touch")
    await page.waitForFunction((r) => (window as unknown as Win).__yard.revision() !== r, was, { timeout: ACT_MS }).catch(() => {
      throw new Error(`${key}: a finger made its gesture (a ${last?.kind === "click" ? `tap on ${last.at}` : `drag from ${last?.kind === "drag" ? last.from : ""}`}) and the game did not move in ${ACT_MS / 1000} s`);
    });
  return g.kind;
}

/**
 * One gesture of a legal action made on the page: a click, a drag or a key. `first`: the first made, the one the frames
 * pass and the proof hold to `via`'s rules (`bring`); a later click of several is made as it comes (`later`).
 */
async function make(page: Page, key: string, g: One, by: By, first: boolean): Promise<void> {
  if (g.kind === "click" && !first) return later(page, key, g, by);
  // Every legal action has its control on the page drawn now, or a control of the way to it drawn (`via`: `bring`
  // presses through it, and names one with none drawn).
  const control = g.kind === "click" ? g.at : g.kind === "drag" ? g.from : null;
  if (control !== null && viaOf(g) === null && !(await onPage(page, control))) throw new Error(`${key} is legal and its control ${control} is not on the ${await pageKind(page)} page`);
  if (g.kind === "click") {
    await bring(page, key, g, by);
    // Pressed where it is seen: its middle, or the part a fan leaves in sight.
    await press(page, g.at, by, `${key}: its control`);
  } else if (g.kind === "drag") {
    if (by.kind === "touch") await lain(page, g.from, 0);
    // By the mouse, a step at a time: a drop target may take no pointer events of its own (it is found by its box).
    const a = await seenPoint(page, g.from);
    // Asked before its box is: a box is waited for as long as the page's own limit, two minutes a drag in the page run.
    if (!(await onPage(page, g.to))) throw new Error(`${key}: its gesture drags to ${g.to}, and nothing on the ${await pageKind(page)} page is that`);
    const b = await page.locator(g.to).first().boundingBox();
    if (a === null || b === null) throw new Error(`${key}: the drag's card or target is not drawn`);
    // A drop target is found by its box: one a player cannot aim at takes no card.
    if (b.width < 8 || b.height < 8) throw new Error(`${key}: the drop target ${g.to} is ${Math.round(b.width)} by ${Math.round(b.height)} px: no one can drop a card on it`);
    const to = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    if (by.kind === "touch") {
      // A finger drawn from the card to the target's middle, a step at a time, as the mouse is, and rested there before
      // it lifts, as a hand placing a card does: a finger lifted while still moving is a fling to Chromium, and the
      // next tap only stops the fling and is never a click (END TURN tapped after three such drops did nothing).
      await by.finger.down(a);
      let end = to;
      for (let i = 1; i <= STEPS; i++) {
        if (i === LIFTED + 1) end = await holding(page, to);
        await by.finger.move({ x: a.x + ((end.x - a.x) * i) / STEPS, y: a.y + ((end.y - a.y) * i) / STEPS });
      }
      await page.waitForTimeout(REST_MS);
      await by.finger.move(await holding(page, to));
      await by.finger.up();
    } else {
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(a.x + ((to.x - a.x) * LIFTED) / STEPS, a.y + ((to.y - a.y) * LIFTED) / STEPS, { steps: LIFTED });
      const end = await holding(page, to);
      await page.mouse.move(end.x, end.y, { steps: STEPS - LIFTED });
      await page.mouse.up();
    }
  } else if (by.kind === "touch") throw new Error(`${key}: its only gesture is the key ${g.key}, and a phone has no keys: give it a control a finger presses (the game's gesture table)`);
  else await page.keyboard.press(g.key);
}

/**
 * A click made after another of several in turn (`steps`), as it comes: its own control on the page, or the first of
 * its `via` (page.ts `firstControl`), then each control of `clicksOf` waited for and pressed where it is seen.
 */
async function later(page: Page, key: string, g: Click, by: By): Promise<void> {
  const own = await onPage(page, g.at);
  const control = firstControl(g, () => own);
  if (control !== null && !(await onPage(page, control))) throw new Error(`${key} is legal and its control ${control} is not on the ${await pageKind(page)} page`);
  for (const at of clicksOf(g, () => own)) {
    await page.locator(at).first().waitFor({ state: "visible" });
    await press(page, at, by, `${key}: its control`);
  }
}

/**
 * The legal actions whose control stands behind a click now: not drawn until the controls of their gesture's `via` are
 * pressed. `via`: those still to press, from the last of them drawn (where the way starts now); `openers`: how many
 * elements the first of them names are drawn.
 */
export async function behindNow(page: Page): Promise<readonly { readonly key: string; readonly at: string; readonly via: readonly string[]; readonly openers: number }[]> {
  return (await page.evaluate(controlsRead)).controls.flatMap((c) => {
    const from = c.via === null || c.on ? -1 : wayIn(c.via);
    return c.via === null || from < 0 ? [] : [{ key: c.key, at: c.at, via: c.via.slice(from).map((v) => v.sel), openers: c.via[from]!.drawn.length }];
  });
}

/**
 * How many elements each control of the way to `key`'s control names drawn, from the way in drawn now: the way in as
 * the page is, each next once the one before it is pressed (its first element drawn). The page is left open. Where the
 * way is one control, nothing is pressed.
 */
export async function wayDrawn(page: Page, key: string, by: By = DESK): Promise<readonly number[]> {
  const way = await wayOf(page, key);
  const counts = [way.openers.length];
  for (let d = 0; d + 1 < way.rest.length; d++) {
    await step(page, key, way, d, by);
    counts.push((await controlOf(page, key))?.via?.[way.from + d + 1]?.drawn.length ?? 0);
  }
  return counts;
}

/**
 * The ways back drawn now, as gfx/controls.ts reads a control drawn and tells a way back's own (`WaysBack`): `at`, the
 * place of the one found among all it names (-1 for none); `stepBack`, it is the way back of the part under, kept.
 */
const waysBack = async (page: Page, ways: WaysBack): Promise<{ readonly at: number; readonly stepBack: boolean }> => {
  const r = await page.evaluate(controlsRead, ways);
  return { at: r.back, stepBack: r.stepBack };
};

/**
 * The way back out of what each control of a click's `via` opens (page.ts `WAY_BACK`; the owner, LN539: "should allow
 * you to back out"). For `key`, whose control stands behind a click now, from the way in drawn now: for each control of
 * the way from the `at`th (0, the way in), the way opened up to it (`step`), the way back found in what it opened and
 * pressed; then what is still open closed a layer at a time, each by its own way back (one may step back past more than
 * its own). The way opens by the first element drawn of each control, but the `at`th by its `nth` (the kit verifier of
 * harness-via, round 2, 2026-12-21: past the way in, only the first was backed out of, so a second CARDS whose column
 * had no BACK passed on a game whose frames start no way part-way).
 * What a press opened has its own way back: a control the press draws, shows or marks `data-control="back"`, told from
 * those drawn before it as an element and in its place, that a player can press (`WaysBack`); or, where a part of the
 * way is open under it and the press drew none, the way back of that part, kept, made anew in its place or moved, or
 * drawn over it, whose press then closes what the last press opened and no more (a drawer's one BACK, a step back at
 * each press: the kit verifier of harness-via, round 1, 2026-12-20). A control that its press leaves marked as picked
 * (`data-selected`: a card of an opened deck, the button that takes it beside it) opened no part of its own: the way
 * back of the part it stands in may shut that part whole (2026-12-22). Each way back closes what its press opened and
 * takes no action: once the page is still and LATE_MS has passed, the revision, the legal actions and what the player
 * sees are as they were, and a control of the `via` is drawn again (one the press drew may close past where the way
 * started; the way is then opened again to there). A press outside what opened may close it for a player too; the
 * harness holds a game to the marked control. Throws by name; returns what it saw, in words. The page is left as it was.
 */
export async function backOut(page: Page, key: string, by: By = DESK, nth = 0, at = 0): Promise<string> {
  const way = await wayOf(page, key);
  if (at >= way.rest.length) throw new Error(`${key}: the way to its control has ${way.rest.length} control${way.rest.length === 1 ? "" : "s"} to press, and no ${ordinal(at)}`);
  const back = sel.control(WAY_BACK);
  const before = await calmNow(page);
  const said: string[] = [];
  /** Which element drawn of the `d`th control of the way is pressed. */
  const pick = (d: number): number => (d === at ? nth : 0);
  /** The ask for the way back of what the `d`th press opened: a part of the way is open under it past the first press, or where the way started part-way. */
  const ask = (d: number): WaysBack => ({ sel: back, mode: "new", layer: d, under: way.from + d > 0 });
  /** The `d`th control of the way as what it opened is named: by its element pressed, past the first. */
  const shutName = (d: number): string => openerName(way, d, pick(d));
  const noWayBack = (d: number, more = ""): string => `${key}: what pressing ${shutName(d)} opened has no way back: mark the control that closes it ${back} (the harness holds a game to that control; a press outside what opened is not enough${more})`;
  for (let depth = at; depth < way.rest.length; depth++) {
    // Opened up to `depth`, the ways back drawn before each press kept, layer by layer: the one a press draws or marks is
    // told apart from any already there (another page's BACK, a way back of a layer under it). A control the press
    // draws, shows or marks so (an opener that turns into BACK) counts. Each layer's own is found as it opens, so the
    // one above can be told to be its, kept.
    const picked: boolean[] = [];
    for (let d = 0; d <= depth; d++) {
      await waysBack(page, { sel: back, mode: "keep", layer: d, pressed: way.rest[d]! });
      await step(page, key, way, d, by, pick(d));
      picked.push((await page.locator(way.rest[d]!).and(page.locator('[data-selected="true"]')).count()) > 0);
      if (d < depth) await waysBack(page, ask(d));
    }
    if ((await waysBack(page, ask(depth))).at < 0) throw new Error(noWayBack(depth));
    // Closed from the last opened, each layer by its own way back, to where the way started.
    let after = before;
    for (let d = depth; d >= 0; ) {
      const shut = shutName(d);
      const { at: which, stepBack } = await waysBack(page, ask(d));
      if (which < 0) throw new Error(`${key}: once what ${shutName(d + 1)} opened was closed, what pressing ${shut} opened has no way back drawn: mark the control that closes it ${back}`);
      await press(page, back, by, `${key}: the way back,`, which);
      // Closed: what the press opened is gone, and a control of the `via` up to it is drawn again, even one before where
      // the way started: a way back the press drew may close more than its part, and one of the part under that does is
      // named for it below (the kit verifier of harness-via, round 2, 2026-12-21: from a frame with a part open, a
      // drawer's one BACK that shut it whole waited 20 s and was said not to bring the control back; round 3: so was a
      // dialog's own BACK that shut every dialog).
      const gone = (c: ControlsRead["controls"][number] | null) => c !== null && !brought(way, d, c) && (c.via ?? []).slice(0, way.from + d + 1).some((v) => v.drawn.length > 0);
      const closed = await until(page, async () => gone(await controlOf(page, key)) || (await gameNow(page)).revision !== before.revision, ACT_MS);
      after = await calmNow(page, LATE_MS);
      if (after.revision !== before.revision) throw new Error(`${key}: its way back ${back} took an action (the game moved from revision ${before.revision} to ${after.revision}): backing out changes nothing`);
      const c = await controlOf(page, key);
      if (!closed) {
        const left = brought(way, d, c) ? (d + 1 < way.rest.length ? `${nextOf(way, d)} is still on the page` : `its control ${way.g.at} is still on the page`) : d === 0 ? `${way.rest[0]} is not drawn on the page again` : `none of ${wayWords(way.rest.slice(0, d + 1))} is drawn on the page again`;
        throw new Error(`${key}: pressing its way back ${back} did not close what ${shut} opened: ${left} after ${ACT_MS / 1000} s`);
      }
      // The way back of the part under, kept: a step back, to the control whose press opened what it closed, or it is not this part's own.
      // A press that only picked its own control opened no part: the one it stands in shuts whole (a card of an opened deck).
      if (stepBack && !picked[d] && !drawnAt(way, d, c)) throw new Error(noWayBack(d, `; ${back}, the way back of what was open under it, closed more than that: ${way.rest[d]} is not drawn on the page again`));
      // Where the way back left the page: the last control of the way up to `d` drawn again; what is open under it is closed next.
      d = way.rest.slice(0, d + 1).findLastIndex((_, j) => drawnAt(way, j, c)) - 1;
    }
    if (after.legal !== before.legal || after.here !== before.here) throw new Error(`${key}: after its way back ${back} the game is not as it was (${after.legal !== before.legal ? `legal ${before.legal} became ${after.legal}` : "what the player sees changed"})`);
    // Closed past where the way started (a frame with a part open): opened again to there, each press held as on the way
    // in, so the next part, and what comes after, start where the page stood.
    if (way.from > 0 && !drawnAt(way, 0, await controlOf(page, key))) {
      const there = await wayOf(page, key);
      for (let j = 0; j < way.from - there.from; j++) await step(page, key, there, j, by);
    }
    said.push(`${shutName(depth)} opened ${nextOf(way, depth)}, and ${back} closed it with nothing changed`);
  }
  return `${key}: ${said.join("; ")}`;
}

/** How long after a press its second press may come in a double click, or a second quick tap: Windows' default double-click time. */
const DOUBLE_MS = 500;

/** What stood at the spot of a press, a frame at a time, while what it opened was coming: a legal action's control, its words, and how long after the press. */
type SpotSeen = { readonly key: string; readonly words: string; readonly ms: number };
type SpotWin = Win & { __yardSpot?: { readonly seen: SpotSeen[]; done: boolean } };

/**
 * In the page: from the next press on (its pointer going down, or its click), for `ms`, at each frame, the legal action
 * whose control stands at `p`, if any: what a second press there would take. Kept in the page as `__yardSpot`. Self-contained.
 */
function watchSpot([p, ms]: readonly [Point, number]): void {
  const w = window as unknown as SpotWin;
  const spot: { readonly seen: SpotSeen[]; done: boolean } = { seen: [], done: false };
  w.__yardSpot = spot;
  let from: number | null = null;
  const pressed = () => {
    from ??= performance.now();
  };
  addEventListener("pointerdown", pressed, { capture: true, once: true });
  addEventListener("click", pressed, { capture: true, once: true });
  const set = performance.now();
  const look = () => {
    // A press that never reaches the page is named by the drive; the watch ends.
    if (from === null && performance.now() - set > 60_000) return;
    if (from !== null) {
      const ms0 = performance.now() - from;
      if (ms0 > ms) {
        spot.done = true;
        return;
      }
      const c = document.elementFromPoint(p.x, p.y)?.closest("[data-action-key]") ?? null;
      const key = c?.getAttribute("data-action-key") ?? null;
      if (c !== null && key !== null && w.__yard.legal().some((l) => l.key === key)) spot.seen.push({ key, words: (c.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 30), ms: Math.round(ms0) });
    }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

/**
 * A second press where a control of a click's `via` was pressed takes nothing, at any moment of a double click's time:
 * a double click on it, or two quick taps, meets whatever opening put in its place (the kit verifier, round 1,
 * 2026-12-20: on the bench's shop, opening moved the deck under REMOVE A CARD, and a double click took out a card no one
 * chose; round 2: a deck that passed under the opener's place while it opened, and moved on, was taken by a real double
 * click and passed). For `key`, whose control stands behind a click now, from the way in drawn now: the way opened up
 * to its `depth`th control (0, the way in) by the first element of each control drawn, that control's `nth` element
 * drawn pressed (the kit verifier of harness-via, round 1, 2026-12-20: past the way in, only the first was, so a second
 * CARDS that opened nothing passed), its place watched a frame at a time for DOUBLE_MS from the press for a legal
 * action's control, and, once the page is still, pressed again. Throws by name; returns what the second press met, in
 * words. The page is left as the second press left it: open, or closed by a way back it met.
 */
export async function pressAgain(page: Page, key: string, by: By = DESK, nth = 0, depth = 0): Promise<string> {
  const way = await wayOf(page, key);
  if (depth >= way.rest.length) throw new Error(`${key}: the way to its control has ${way.rest.length} control${way.rest.length === 1 ? "" : "s"} to press, and no ${ordinal(depth)}`);
  const before = await calmNow(page);
  for (let d = 0; d < depth; d++) await step(page, key, way, d, by);
  const spot = await step(page, key, way, depth, by, nth, (p) => page.evaluate(watchSpot, [p, DOUBLE_MS] as const));
  const opener = openerName(way, depth, nth);
  const opened = nextOf(way, depth);
  const met = await underAt(page, spot);
  await pressAt(page, spot, by);
  const after = await calmNow(page, LATE_MS);
  if (after.revision !== before.revision)
    throw new Error(`${key}: a second press where ${opener} was pressed, once it had opened ${opened}, met ${met} and took an action (the game moved from revision ${before.revision} to ${after.revision}): a double click or two quick taps on it would, so leave the way back, or nothing that acts, where the opener was`);
  if (after.legal !== before.legal || after.here !== before.here) throw new Error(`${key}: a second press where ${opener} was pressed met ${met}, and the game is not as it was (${after.legal !== before.legal ? `legal ${before.legal} became ${after.legal}` : "what the player sees changed"})`);
  const watched = await page.evaluate(() => (window as unknown as SpotWin).__yardSpot ?? null);
  if (watched === null || !watched.done) throw new Error(`${key}: the place where ${opener} was pressed was not watched for ${DOUBLE_MS} ms from the press (no press reached the page)`);
  const first = watched.seen[0];
  if (first !== undefined)
    throw new Error(`${key}: a second press where ${opener} was pressed, ${first.ms} ms after it, would meet ${first.key} "${first.words}" while what it opened was coming, and take it: a double click or two quick taps on it would, so leave the way back, or nothing that acts, where the opener was from the moment it is pressed`);
  return `${key}: a second press where ${opener} was pressed met ${met} and took nothing`;
}
