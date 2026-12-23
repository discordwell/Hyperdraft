// The explanation grammar's walker (the kit's GRAMMAR.md, its seven rules; the shell's ui/Tip.tsx draws them): on the
// page as it stands, every word (`[data-term]`), every thing (`[data-thing]`) and every card offered or chosen
// (`[data-pick]`) in sight, each driven by the mouse (and the keys) as a player would, and what it did against the rule
// it must keep. Each walk returns its faults, none when the page keeps the rules, and leaves the page as it found it
// (nothing open, nothing acted on). The input specs (gfx/input/explain.spec.ts) call it on the kit's fixtures:
//   `hoverShows`               rules 1 and 6
//   `rightClickHolds`          rules 2 and 5 (`keysHold` for the keys)
//   `nestedToWiki`             rules 3 and 4
//   `rightClickShowsUpgrades`  rule 7

import type { Page } from "@playwright/test";
import { ATTR } from "../src/page.ts";

/** A rule a thing on the page broke: its number, the thing (`at`: its kind and name), and what happened. */
export type ExplainFault = { readonly rule: 1 | 2 | 3 | 4 | 5 | 6 | 7; readonly at: string; readonly what: string };

export type ExplainOpts = {
  /** The most of each kind walked (words, things, cards offered): the first in the page's order. Default 6. */
  readonly limit?: number;
  /**
   * Whether the game gives its cards' upgrades (game.ts `GameClient.upgradesOf`): a held card offered must show them, or
   * say it has none. False: it must show none (nothing false). Default true.
   */
  readonly upgrades?: boolean;
  /**
   * The spots walked before, by `spotKey`: each is passed over (it counts toward no `limit`), and each spot this walk
   * takes is added, so a pass over a game's many pages walks each meaning once. Absent: every spot in sight is walked, up to `limit`.
   */
  readonly seen?: Set<string>;
  /** Told of each spot the walk took, with the faults it found there (none where the spot kept the rules). */
  readonly walked?: (spot: ExplainSpot, faults: readonly ExplainFault[]) => void;
  /**
   * Called while a walk has a spot's explanation open (`hoverShows` once it shows, `nestedToWiki` at each level it holds
   * or opens), before it goes on: a reader of what is open (the harness reads the words inside it) looks then.
   */
  readonly opened?: (spot: ExplainSpot) => Promise<void>;
  /** The kinds `hoverShows` walks: words and things by default; `tip`, the anchors of words that carry no mark. */
  readonly kinds?: readonly Kind[];
};

/**
 * A spot a walk took: its kind, its name (its explanation's title, or its words), its page, whether a click on it does
 * nothing else, and for a card offered whether it is drawn upgraded. A `tip` is an anchor of words that carries no mark
 * (no data-term, data-thing or data-term-of on it, round it or in it), is no control and holds no card: it has no page.
 */
export type ExplainSpot = { readonly kind: Kind; readonly name: string; readonly page: string | null; readonly alone: boolean; readonly upgraded?: boolean };

/**
 * What one meaning is, across pages: a spot's kind and its page, or its name with its numbers folded where it has none
 * ("Health 30" and "Health 12" are one). A card offered drawn upgraded is its own: its explanation may say it has no
 * further upgrade. Regression (harness-words, 2026-12-21): the study's top-tier Strike+ and Guard+ were keyed as the
 * reward's Strike and Guard, so the mouse never held them for their upgrades.
 */
export const spotKey = (s: Pick<ExplainSpot, "kind" | "name" | "page" | "upgraded">): string => `${s.kind}:${s.page ?? s.name.replace(/\d+/g, "#")}${s.upgraded === true ? "+" : ""}`;

/** The key that holds the focused thing's explanation (ui/explain.ts `HOLD_KEY`, held equal to it by test/explain.test.ts). */
export const GFX_HOLD_KEY = "Shift+F10";

/** What a press acts in (ui/Tip.tsx `ACTING`, held equal to it by test/explain.test.ts). */
export const GFX_ACTING = "button, a[href], [data-control]:not([role=group]), [role=button], [data-action-key], input, select, textarea, summary";

/** How long the walk waits for a hover's explanation (ui/Tip.tsx `TIP_HOVER_MS`, 250) and a word's (ui/explain.ts `IN_HOVER_MS`, 180), with room. */
const HOVER_WAIT = 450;
/** Past the grace an explanation inside another stays while the pointer crosses (ui/explain.ts `IN_GRACE_MS`, 400). */
const PAST_GRACE = 700;
/**
 * How long an explanation a hover opened must stay, from when it showed, while the mouse rests on its anchor: the shell's
 * own grace (ui/explain.ts `IN_GRACE_MS`, 400), the least time the shell keeps an explanation after the pointer has
 * gone. One that closes sooner with the pointer still on it is gone before a player has read it. Regression
 * (harness-words verify r3, its plant H12): the hover waited for the explanation to show and looked no further, so a
 * tooltip that closed by itself 100 ms after it opened passed (the wait before e2fcae961, a whole 450 ms, had caught it).
 */
export const STAY_MS = 400;

export type Kind = "word" | "thing" | "pick" | "tip";
export const SELECTOR: Readonly<Record<Kind, string>> = { word: "[data-term]", thing: "[data-thing]", pick: "[data-pick]", tip: "[data-tip]" };

/** The marks a `tip` carries none of, on it, round it or in it. */
const MARKS = "[data-term], [data-thing], [data-term-of]";

/** One spot to walk: the `i`th of its kind's selector, its name, its page, whether a click on it does anything else, and whether a card offered is drawn upgraded. */
export type Spot = { readonly kind: Kind; readonly i: number; readonly name: string; readonly page: string | null; readonly alone: boolean; readonly upgraded?: boolean };
/** A spot as a walk tells it. */
export const spotOf = (s: Spot): ExplainSpot => ({ kind: s.kind, name: s.name, page: s.page, alone: s.alone, ...(s.upgraded === true ? { upgraded: true } : {}) });
export type Point = { readonly x: number; readonly y: number };
type Win = { __yard?: { revision(): number; settled(): Promise<void> }; __lastMenu?: boolean | null };

/**
 * The spots of each kind in sight, under the pointer where they stand, outside any explanation and the wiki; those whose
 * key `seen` holds (`spotKey`) are passed over.
 */
export async function spotsOf(page: Page, kind: Kind, limit: number, seen?: ReadonlySet<string>): Promise<Spot[]> {
  return page.evaluate(
    ({ kind, sel, acting, marks, limit, seen }) => {
      const out: { kind: typeof kind; i: number; name: string; page: string | null; alone: boolean; upgraded?: boolean }[] = [];
      const all = [...document.querySelectorAll<HTMLElement>(sel)];
      const keys = new Set<string>(seen);
      for (let i = 0; i < all.length && out.length < limit; i++) {
        const el = all[i]!;
        if (el.closest("[data-explain], [data-region=wiki]") !== null) continue;
        // An anchor of words with no mark, no control and no card (marks.ts's census counts it as `explained`).
        if (kind === "tip" && (el.closest(marks) !== null || el.querySelector(marks) !== null || el.matches(acting) || el.closest(acting) !== null || el.closest("[data-card]") !== null || el.querySelector("[data-card]") !== null)) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        const under = document.elementFromPoint(x, y);
        // A card offered is under the pointer where any part of it is; a word or a thing only where it is the one there.
        if (under === null || (kind === "pick" ? under.closest("[data-card]") !== el.closest("[data-card]") : under.closest(sel) !== el)) continue;
        const term = el.getAttribute("data-term") ?? el.getAttribute("data-term-of");
        const page = kind === "tip" ? null : (el.getAttribute("data-thing") ?? (term === null ? null : `t:${term}`));
        // One that says it acts takes the click for itself, a control or not (ui/Tip.tsx `actsOf`): a foe the sight is on.
        const alone = kind !== "pick" && el.getAttribute("data-tip-acts") !== "true" && !el.matches(acting) && !el.matches("[data-card]") && el.parentElement?.closest(`[data-card], ${acting}`) == null;
        const name = el.getAttribute("data-tip") ?? el.getAttribute("data-card") ?? el.textContent?.trim().slice(0, 30) ?? "";
        const upgraded = kind === "pick" && el.getAttribute("data-upgraded") === "true";
        // As spotKey keys it (this runs in the page, which cannot call it).
        const key = `${kind}:${page ?? name.replace(/\d+/g, "#")}${upgraded ? "+" : ""}`;
        if (keys.has(key)) continue;
        keys.add(key);
        out.push({ kind, i, name, page, alone, ...(upgraded ? { upgraded } : {}) });
      }
      return out;
    },
    { kind, sel: SELECTOR[kind], acting: GFX_ACTING, marks: MARKS, limit, seen: [...(seen ?? [])] },
  );
}

/** Each spot of `spots` walked by `walk`, which pushes its faults onto `faults`; each is told to `opts.walked` and added to `opts.seen`. */
export async function eachSpot(spots: readonly Spot[], faults: ExplainFault[], opts: ExplainOpts, walk: (s: Spot) => Promise<void>): Promise<void> {
  for (const s of spots) {
    const from = faults.length;
    await walk(s);
    const spot = spotOf(s);
    opts.seen?.add(spotKey(spot));
    opts.walked?.(spot, faults.slice(from));
  }
}

/**
 * Where a spot stands now (it may have moved since it was found): its centre, or for a card the card's own place nearest
 * its window's centre: under it the card, and no word, glyph or chip in the card that explains itself (a press there is
 * that one's, the innermost anchor's: Tip.tsx `touchDown`), by `margin` each way, as Chromium moves a finger's touch to
 * what responds near it. Regression (harness-words, 2026-12-21): on bench-aim's shop at the touch desk the window's
 * centre of the cards to remove stood 8 px above the card's kind word in Chromium, which moved a finger's hold there and
 * 9 px off it into the word, so the hold held the kind's explanation, and the walk read a card whose hold is not its own.
 */
export async function pointOf(page: Page, s: Spot, margin = 16): Promise<Point | null> {
  return page.evaluate(
    ({ sel, i, pick, margin }) => {
      const el = document.querySelectorAll<HTMLElement>(sel)[i];
      if (el === undefined || !el.isConnected) return null;
      const part = pick ? (el.querySelector<HTMLElement>(".card-window") ?? el) : el;
      const r = part.getBoundingClientRect();
      const centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      if (!pick) return centre;
      const face = el.matches("[data-card]") ? el : (el.querySelector("[data-card]") ?? el);
      const own = (x: number, y: number): boolean => {
        const at = document.elementFromPoint(x, y);
        if (at === null || !el.contains(at)) return false;
        const inner = at.closest("[data-tip], [data-term], [data-term-of], [data-keyword], [data-thing], [data-chip-glyph]");
        // An anchor round the face (the offer's, the face's own page) is the card's.
        return inner === null || inner.contains(face) || !el.contains(inner);
      };
      // Every 8 px of the square `margin` round it: no word or glyph of 8 px or more stands between the samples.
      const clear = (x: number, y: number): boolean => {
        for (let dx = -margin; dx <= margin; dx += 8) for (let dy = -margin; dy <= margin; dy += 8) if (!own(x + dx, y + dy)) return false;
        return true;
      };
      if (clear(centre.x, centre.y)) return centre;
      const c = el.getBoundingClientRect();
      const tries: { x: number; y: number }[] = [];
      for (let y = c.top + margin; y <= c.bottom - margin; y += 6) for (let x = c.left + margin; x <= c.right - margin; x += 6) tries.push({ x, y });
      tries.sort((a, b) => Math.hypot(a.x - centre.x, a.y - centre.y) - Math.hypot(b.x - centre.x, b.y - centre.y));
      return tries.find((p) => clear(p.x, p.y)) ?? centre;
    },
    { sel: SELECTOR[s.kind], i: s.i, pick: s.kind === "pick", margin },
  );
}

/** A word in a card's text where the pointer reaches it (the card offered `s`), or null where it says none. */
export async function wordPointOf(page: Page, s: Spot): Promise<Point | null> {
  return page.evaluate(
    ({ sel, i }) => {
      const el = document.querySelectorAll<HTMLElement>(sel)[i];
      if (el === undefined || !el.isConnected) return null;
      for (const w of el.querySelectorAll<HTMLElement>("[data-keyword], [data-term]")) {
        const r = w.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        if (r.width > 1 && document.elementFromPoint(x, y)?.closest("[data-keyword], [data-term]") === w) return { x, y };
      }
      return null;
    },
    { sel: SELECTOR[s.kind], i: s.i },
  );
}

/** A spot in sight where nothing is (no thing, word, card or control): where the walk rests the mouse and clicks outside. */
export async function emptyPoint(page: Page): Promise<Point | null> {
  return page.evaluate((acting) => {
    for (let y = innerHeight * 0.3; y < innerHeight * 0.9; y += 23)
      for (let x = innerWidth * 0.3; x < innerWidth * 0.95; x += 37) {
        const el = document.elementFromPoint(x, y);
        if (el !== null && el.closest(`[data-tip], [data-card], [data-thing], [data-term], [data-explain], [data-drop], ${acting}`) === null) return { x, y };
      }
    return null;
  }, GFX_ACTING);
}

export const revision = (page: Page): Promise<number | null> => page.evaluate(() => (window as unknown as Win).__yard?.revision() ?? null);

/** The explanations open, deepest last: their depth, title, whether held, box, and whether in sight (drawn, not hidden or faded out). */
export async function chain(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-explain]")].map((e) => {
      const r = e.getBoundingClientRect();
      const shown = e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false && r.width >= 2 && r.height >= 2;
      return { depth: Number(e.getAttribute("data-explain")), title: e.getAttribute("data-tip-open") ?? "", held: e.getAttribute("data-pinned") === "true", mark: e.querySelector("[data-held-mark]") !== null, edge: getComputedStyle(e).outlineStyle, page: e.getAttribute("data-explain-page"), shown, box: { x: r.left, y: r.top, w: r.width, h: r.height } };
    }),
  );
}

export const wikiOpen = (page: Page): Promise<string | null> =>
  page.evaluate(() => {
    const w = document.querySelector("[data-region=wiki]");
    return w === null ? null : (w.querySelector("[data-wiki-page]")?.getAttribute("data-wiki-page") ?? "");
  });

/** The pages the build's wiki file holds (none where it has no file). */
export async function wikiPages(page: Page): Promise<ReadonlySet<string>> {
  const ids = await page.evaluate(async () => {
    try {
      const r = await fetch("wiki/ask.json");
      if (!r.ok) return [];
      const f = (await r.json()) as { pages?: { id: string }[] };
      return (f.pages ?? []).map((p) => p.id);
    } catch {
      return [];
    }
  });
  return new Set(ids);
}

/** Closes what the walk opened: the wiki and the chain, and rests the mouse where nothing is. */
export async function rest(page: Page, empty: Point | null): Promise<void> {
  for (let n = 0; n < 3 && ((await wikiOpen(page)) !== null || (await chain(page)).length > 0 || (await page.locator(`[${ATTR.raisedOf}]`).count()) > 0); n++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(80);
  }
  if (empty !== null) await page.mouse.move(empty.x, empty.y);
  await page.waitForTimeout(60);
}

export const label = (s: Spot): string => `${s.kind} "${s.name}"`;
export const meets = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }): boolean => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;

/**
 * The mouse brought to rest on `p`, and the explanation it should open given its time: until `shows` (a selector) is in the
 * page, at most `HOVER_WAIT`, or the whole wait where nothing should open. When it showed (the clock's ms), for `stays`.
 */
async function hover(page: Page, p: Point, shows: string | null): Promise<number> {
  await page.mouse.move(p.x - 3, p.y - 2);
  await page.mouse.move(p.x, p.y, { steps: 3 });
  if (shows === null) await page.waitForTimeout(HOVER_WAIT);
  else await page.waitForSelector(shows, { state: "attached", timeout: HOVER_WAIT }).catch(() => undefined);
  return performance.now();
}

/** Whether what `sel` names is still in the page `STAY_MS` after it showed (`since`), the mouse resting where it was. */
async function stays(page: Page, since: number, sel: string): Promise<boolean> {
  const left = since + STAY_MS - performance.now();
  if (left > 0) await page.waitForTimeout(left);
  return page.evaluate((s) => document.querySelector(s) !== null, sel);
}

/**
 * The page the explanation at `p` says it has, held by a right click: an anchor of words with no mark has one where its
 * title names a term whole ("Used up", "Loud 2"; ui/Tip.tsx `pageOfOpen`), and a click on it opens that. Regression
 * (harness-words verify r4): delve's Rise and beast's Used up opened their own pages, and were faulted for it.
 */
async function heldPage(page: Page, p: Point, empty: Point | null): Promise<string | null> {
  await rest(page, empty);
  await page.mouse.click(p.x, p.y, { button: "right" });
  await page.waitForTimeout(150);
  return (await chain(page)).find((x) => x.depth === 1)?.page ?? null;
}

/**
 * A card of the hand pointed at comes up large beside the others (`[data-raised]`, ui/hand/Hand.tsx), and that is what the
 * mouse on it shows, all its words whole. Where the spot is in such a card, now raised: `at`, the same word on the raised
 * card where the mouse can come to it without leaving the card's place in the row; null for the card itself, and for a word
 * that lies over a neighbour's place (there it is the neighbour that answers: that word is read in the card's held
 * explanation, or once the card is up).
 */
export async function onRaised(page: Page, s: Pick<Spot, "kind" | "i">): Promise<{ readonly at: Point | null } | null> {
  return page.evaluate(
    ({ sel, i, word }) => {
      const el = document.querySelectorAll<HTMLElement>(sel)[i];
      const card = el?.closest("[data-hand-card]") ?? null;
      const raised = card === null ? null : document.querySelector(`[data-raised="${card.getAttribute("data-hand-card")}"]`);
      if (el === undefined || card === null || raised === null) return null;
      if (!word) return { at: null };
      const like = `[data-term="${el.getAttribute("data-term")}"]`;
      const same = raised.querySelectorAll(like)[[...card.querySelectorAll(like)].indexOf(el)];
      if (same === undefined) return { at: null };
      const r = same.getBoundingClientRect();
      const at = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      return { at: same.contains(document.elementFromPoint(at.x, at.y)) ? at : null };
    },
    { sel: SELECTOR[s.kind], i: s.i, word: s.kind === "word" },
  );
}

/**
 * Rules 1 and 6: resting the mouse on each word and thing (`opts.kinds`) shows its explanation; a click on one that does
 * nothing else opens its page where the build holds one, and else does nothing at all.
 */
export async function hoverShows(page: Page, opts: ExplainOpts = {}): Promise<ExplainFault[]> {
  const faults: ExplainFault[] = [];
  const empty = await emptyPoint(page);
  const pages = await wikiPages(page);
  const limit = opts.limit ?? 6;
  const spots: Spot[] = [];
  for (const k of opts.kinds ?? (["word", "thing"] as const)) spots.push(...(await spotsOf(page, k, limit, opts.seen)));
  await eachSpot(spots, faults, opts, async (s) => {
    await rest(page, empty);
    const p = await pointOf(page, s);
    if (p === null) return;
    let shown = await hover(page, p, "[data-explain]");
    const raised = await onRaised(page, s);
    if (raised !== null && raised.at === null) return;
    if (raised?.at != null) shown = await hover(page, raised.at, "[data-explain]");
    if ((await chain(page)).length === 0) faults.push({ rule: 1, at: label(s), what: "resting the mouse on it showed no explanation" });
    else {
      await opts.opened?.(spotOf(s));
      if (!(await stays(page, shown, "[data-explain]"))) faults.push({ rule: 1, at: label(s), what: `its explanation showed and closed by itself within ${STAY_MS} ms, the mouse still resting on it` });
    }
    if (!s.alone) return;
    const before = await revision(page);
    await page.mouse.click(p.x, p.y);
    await page.waitForTimeout(250);
    const wiki = await wikiOpen(page);
    if ((await revision(page)) !== before) faults.push({ rule: 6, at: label(s), what: "a click on a thing that does nothing else acted" });
    if (s.page !== null && pages.has(s.page) && wiki === null) faults.push({ rule: 6, at: label(s), what: `a click opened no wiki page (its page ${s.page} is in the wiki file)` });
    if ((s.page === null || !pages.has(s.page)) && wiki !== null && (await heldPage(page, p, empty)) !== wiki) faults.push({ rule: 6, at: label(s), what: "a click on a thing with no page opened the wiki" });
  });
  await rest(page, empty);
  return faults;
}

/**
 * Rules 2 and 5: a right click on each word and thing holds its explanation, marked held (a pin, a firmer edge), and
 * keeps the browser's menu shut there; it stays as the mouse rests elsewhere and comes into it; a click outside closes
 * it and does nothing else. A right click where nothing is stays the browser's.
 */
export async function rightClickHolds(page: Page, opts: ExplainOpts = {}): Promise<ExplainFault[]> {
  const faults: ExplainFault[] = [];
  const empty = await emptyPoint(page);
  const limit = opts.limit ?? 6;
  await page.evaluate(() => {
    const w = window as unknown as Win;
    if (w.__lastMenu !== undefined) return;
    w.__lastMenu = null;
    // Read once the page is through with it, on its way in: a page may keep the menu shut and let the event go no further
    // (the Beast's card, whose right click stands the better one beside it).
    window.addEventListener("contextmenu", (e) => void setTimeout(() => (w.__lastMenu = e.defaultPrevented)), { capture: true });
  });
  const menuShut = () => page.evaluate(() => (window as unknown as Win).__lastMenu ?? null);
  await eachSpot([...(await spotsOf(page, "word", limit, opts.seen)), ...(await spotsOf(page, "thing", limit, opts.seen)), ...(await spotsOf(page, "pick", limit, opts.seen))], faults, opts, async (s) => {
    await rest(page, empty);
    const p = await pointOf(page, s);
    if (p === null) return;
    await page.evaluate(() => ((window as unknown as Win).__lastMenu = null));
    await page.mouse.click(p.x, p.y, { button: "right" });
    await page.waitForTimeout(150);
    const c = await chain(page);
    const root = c.find((x) => x.depth === 1);
    if (root === undefined || !root.held) {
      faults.push({ rule: 2, at: label(s), what: "a right click held no explanation" });
      return;
    }
    // A word in a card or a control takes no right click of its own: theirs holds, with the word in it to go in to (rule 6).
    if (s.kind === "word" && !s.alone && root.title === s.name) faults.push({ rule: 6, at: label(s), what: "a right click on it, in a card or a control, held its own explanation, not the card's or the control's" });
    if (!root.mark || root.edge === "none") faults.push({ rule: 2, at: label(s), what: "its held explanation is not marked held (a pin, a firmer edge)" });
    if ((await menuShut()) !== true) faults.push({ rule: 2, at: label(s), what: "the browser's menu was not kept shut on it" });
    // Where nothing is with the explanation open: the place found before it opened may be under it now, and a click there
    // is a click inside, which opens the wiki (rule 4). Regression (harness-words, 2026-12-20): on bench-wiki's intro and
    // reward the walk clicked inside the held explanation and called it a click outside that did more than close.
    const out = await emptyPoint(page);
    if (out !== null) {
      await page.mouse.move(out.x, out.y, { steps: 4 });
      await page.waitForTimeout(PAST_GRACE);
      if ((await chain(page)).find((x) => x.depth === 1)?.held !== true) faults.push({ rule: 2, at: label(s), what: "its held explanation closed as the mouse rested elsewhere" });
      await page.mouse.move(root.box.x + 6, root.box.y + 6, { steps: 4 });
      await page.waitForTimeout(150);
      if ((await chain(page)).find((x) => x.depth === 1)?.held !== true) faults.push({ rule: 2, at: label(s), what: "its held explanation closed as the mouse came into it" });
      const before = await revision(page);
      await page.mouse.click(out.x, out.y);
      await page.waitForTimeout(150);
      if ((await chain(page)).length > 0) faults.push({ rule: 5, at: label(s), what: "a click outside left the chain open" });
      if ((await revision(page)) !== before || (await wikiOpen(page)) !== null) faults.push({ rule: 5, at: label(s), what: "a click outside did more than close the chain" });
    }
  });
  if (empty !== null) {
    await rest(page, empty);
    await page.mouse.click(empty.x, empty.y, { button: "right" });
    await page.waitForTimeout(80);
    if ((await menuShut()) === true) faults.push({ rule: 2, at: "the page where nothing is", what: "a right click there did not open the browser's menu" });
    await page.keyboard.press("Escape");
  }
  await rest(page, empty);
  return faults;
}

/**
 * Rules 1, 2, 3 and 5 by the keys: the hold key (Shift+F10) on a focused thing holds its explanation; the next Tab goes
 * into it, to its first word where it has words; Escape closes it and gives the focus back to the thing.
 */
export async function keysHold(page: Page): Promise<ExplainFault[]> {
  const faults: ExplainFault[] = [];
  const empty = await emptyPoint(page);
  await rest(page, empty);
  // A focusable thing with words: Tab until the focus stands on one (at most 40 presses).
  let name: string | null = null;
  for (let n = 0; n < 40 && name === null; n++) {
    await page.keyboard.press("Tab");
    name = await page.evaluate(() => {
      const a = document.activeElement;
      return a !== null && a.hasAttribute("data-tip") && a.closest("[data-explain], [data-region=wiki]") === null ? a.getAttribute("data-tip") : null;
    });
  }
  if (name === null) return faults;
  // The explanation the focus shows names the key that holds it, in its foot.
  const foot = await page.evaluate(() => {
    const shown = document.querySelector('[data-explain="1"]');
    return shown === null || shown.getAttribute("data-pinned") === "true" ? null : (shown.querySelector("[data-tip-hold-key]")?.textContent ?? "");
  });
  if (foot !== null && !foot.includes(GFX_HOLD_KEY)) faults.push({ rule: 1, at: `the focused "${name}"`, what: `its explanation's foot does not name the hold key, ${GFX_HOLD_KEY}` });
  await page.keyboard.press(GFX_HOLD_KEY);
  await page.waitForTimeout(120);
  const root = (await chain(page)).find((x) => x.depth === 1);
  if (root === undefined || !root.held) faults.push({ rule: 2, at: `the focused "${name}"`, what: "the hold key held no explanation" });
  else {
    // Going in by the keys (rule 3): the next Tab stands in the held explanation, on its first word where it has words.
    await page.keyboard.press("Tab");
    await page.waitForTimeout(120);
    const at = await page.evaluate(() => {
      const a = document.activeElement;
      const root = document.querySelector('[data-explain="1"]');
      return { inside: a !== null && root !== null && root.contains(a), onWord: a?.hasAttribute("data-in-word") === true, words: root !== null && [...root.querySelectorAll("[data-in-word]")].some((x) => x.getClientRects().length > 0) };
    });
    if (!at.inside) faults.push({ rule: 3, at: `the focused "${name}"`, what: "Tab after the hold key did not go into the held explanation" });
    else if (at.words && !at.onWord) faults.push({ rule: 3, at: `the focused "${name}"`, what: "Tab after the hold key went into the held explanation but not to its first word" });
    else if (at.onWord && !(await chain(page)).some((x) => x.depth === 2)) faults.push({ rule: 3, at: `the focused "${name}"`, what: "the word Tab went to opened no explanation of its own" });
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(80);
  if ((await chain(page)).length > 0) faults.push({ rule: 5, at: `the focused "${name}"`, what: "Escape left the chain open" });
  if ((await page.evaluate(() => document.activeElement?.getAttribute("data-tip") ?? null)) !== name) faults.push({ rule: 5, at: `the focused "${name}"`, what: "Escape did not give the focus back to the thing" });
  await rest(page, empty);
  return faults;
}

/**
 * Rules 3 and 4: in each held explanation with words, resting the mouse on a word opens its own beside it (covering
 * neither, inside the window), and so on to three and never a fourth; a click on a word opens its page (and the chain
 * closes) where the build holds one, and does nothing where it does not; a click elsewhere in a held explanation opens
 * the page of what it explains.
 */
export async function nestedToWiki(page: Page, opts: ExplainOpts = {}): Promise<ExplainFault[]> {
  const faults: ExplainFault[] = [];
  const empty = await emptyPoint(page);
  const pages = await wikiPages(page);
  const limit = opts.limit ?? 6;
  const view = page.viewportSize() ?? { width: 1e6, height: 1e6 };
  const wordIn = (depth: number) =>
    page.evaluate((d) => {
      // The first in sight: a game may leave the card's own sentence out beside its better face, the card itself saying it.
      const w = [...document.querySelectorAll<HTMLElement>(`[data-explain="${d}"] [data-in-word]`)].find((x) => x.getClientRects().length > 0);
      if (w === undefined) return null;
      const r = w.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, page: w.getAttribute("data-in-page"), name: w.textContent ?? "" };
    }, depth);
  await eachSpot([...(await spotsOf(page, "thing", limit, opts.seen)), ...(await spotsOf(page, "word", limit, opts.seen)), ...(await spotsOf(page, "pick", limit, opts.seen))], faults, opts, async (s) => {
    await rest(page, empty);
    const p = await pointOf(page, s);
    if (p === null) return;
    await page.mouse.click(p.x, p.y, { button: "right" });
    await page.waitForTimeout(150);
    if ((await chain(page)).length > 0) await opts.opened?.(spotOf(s));
    if ((await wordIn(1)) === null) return;
    // In, a level at a time, to the deepest.
    let deepest = 1;
    for (let d = 1; d <= 3; d++) {
      const w = await wordIn(d);
      if (w === null) break;
      const shown = await hover(page, w, d === 3 ? null : `[data-explain="${d + 1}"]`);
      const c = await chain(page);
      const next = c.find((x) => x.depth === d + 1);
      if (d === 3) {
        if (c.length > 3) faults.push({ rule: 3, at: label(s), what: "a word on the third level opened a fourth" });
        break;
      }
      if (next === undefined) {
        faults.push({ rule: 3, at: label(s), what: `resting on "${w.name}" at level ${d} opened no explanation beside it` });
        break;
      }
      deepest = d + 1;
      await opts.opened?.(spotOf(s));
      // Beside: on a phone's form the next takes the place of the one before (and has a way back), on a desk neither
      // covers the other, and the one before stays in sight. Regression (harness-words verify r3, its plant N4): level 1
      // hidden as level 2 opened passed, its box still in the page and met by none.
      const phone = await page.evaluate(() => document.querySelector("[data-form]")?.getAttribute("data-form") === "phone");
      const later = (await stays(page, shown, `[data-explain="${d + 1}"]`)) ? await chain(page) : null;
      if (later === null) faults.push({ rule: 3, at: label(s), what: `level ${d + 1} showed and closed by itself within ${STAY_MS} ms, the mouse still resting on "${w.name}"` });
      // Level d as level d+1 opened, and again once it has stood its while.
      const before = [c, later ?? c].map((k) => k.find((x) => x.depth === d));
      if (!phone && before.some((x) => x === undefined)) faults.push({ rule: 3, at: label(s), what: `level ${d} closed as level ${d + 1} opened beside it` });
      else if (!phone && before.some((x) => x?.shown === false)) faults.push({ rule: 3, at: label(s), what: `level ${d} went out of sight as level ${d + 1} opened beside it` });
      else if (!phone && meets(before[0]!.box, next.box)) faults.push({ rule: 3, at: label(s), what: `level ${d + 1} covers level ${d}` });
      if (next.box.x < 0 || next.box.y < 0 || next.box.x + next.box.w > view.width + 1 || next.box.y + next.box.h > view.height + 1) faults.push({ rule: 3, at: label(s), what: `level ${d + 1} stands past the window's edge` });
      await page.mouse.move(next.box.x + next.box.w / 2, next.box.y + 4, { steps: 4 });
      await page.waitForTimeout(100);
    }
    // A click on the deepest level's word: its page, or nothing.
    const w = await wordIn(deepest);
    if (w !== null) {
      const before = await revision(page);
      await page.mouse.click(w.x, w.y);
      await page.waitForTimeout(250);
      const wiki = await wikiOpen(page);
      if (w.page !== null && pages.has(w.page)) {
        if (wiki === null) faults.push({ rule: 4, at: label(s), what: `a click on "${w.name}" opened no wiki page` });
        else if ((await chain(page)).length > 0) faults.push({ rule: 4, at: label(s), what: "the chain stayed open over the wiki" });
      } else if (wiki !== null) faults.push({ rule: 4, at: label(s), what: `a click on "${w.name}", which has no page, opened the wiki` });
      if ((await revision(page)) !== before) faults.push({ rule: 4, at: label(s), what: "a click inside an explanation acted on the game" });
    }
    // A click elsewhere in a held explanation: the page of what it explains, where it has one.
    await rest(page, empty);
    const q = await pointOf(page, s);
    if (q === null) return;
    await page.mouse.click(q.x, q.y, { button: "right" });
    await page.waitForTimeout(150);
    const root = (await chain(page)).find((x) => x.depth === 1);
    const title = await page.evaluate(() => {
      const t = document.querySelector<HTMLElement>('[data-explain="1"] .display');
      if (t === null) return null;
      const r = t.getBoundingClientRect();
      return { x: r.left + Math.min(20, r.width / 2), y: r.top + r.height / 2 };
    });
    if (root === undefined || title === null) return;
    await page.mouse.click(title.x, title.y);
    await page.waitForTimeout(250);
    const wiki = await wikiOpen(page);
    if (root.page !== null && wiki === null) faults.push({ rule: 4, at: label(s), what: "a click inside its held explanation opened no page" });
    if (root.page === null && wiki !== null) faults.push({ rule: 4, at: label(s), what: "a click inside the held explanation of a thing with no page opened the wiki" });
  });
  await rest(page, empty);
  return faults;
}

/**
 * Rule 7: a right click on each card offered or chosen holds its explanation, one for the card, with its upgrades as
 * faces (rules text at the phone's 12 px floor at least), or "No further upgrade."; where the game gives none, nothing.
 * A game may stand the better card beside the one pressed instead, as a card of its own (`ATTR.raisedOf`).
 * The same where the right click lands on a word in the card's text (the owner, LN528: no part of an offered card takes
 * its right click for anything else).
 */
export async function rightClickShowsUpgrades(page: Page, opts: ExplainOpts = {}): Promise<ExplainFault[]> {
  const faults: ExplainFault[] = [];
  const empty = await emptyPoint(page);
  const view = page.viewportSize() ?? { width: 1e6, height: 1e6 };
  await eachSpot(await spotsOf(page, "pick", opts.limit ?? 6, opts.seen), faults, opts, async (s) => {
    for (const on of ["card", "word"] as const) {
      await rest(page, empty);
      const p = on === "card" ? await pointOf(page, s) : await wordPointOf(page, s);
      if (p === null) continue;
      const at = on === "card" ? label(s) : `a word in ${label(s)}`;
      faults.push(...(await upgradesShown(page, p, at, view, opts)));
    }
  });
  await rest(page, empty);
  return faults;
}

/** One right click at `p` on a card offered, and what its held explanation shows against rule 7. */
async function upgradesShown(page: Page, p: Point, at: string, view: { readonly width: number; readonly height: number }, opts: ExplainOpts): Promise<ExplainFault[]> {
  const faults: ExplainFault[] = [];
  await page.mouse.click(p.x, p.y, { button: "right" });
  await page.waitForTimeout(200);
  const got = await page.evaluate(({ beside, p }) => {
    // The game's own better card beside the one pressed, else the held explanation.
    const own = document.querySelector(`[${beside}="${document.elementFromPoint(p.x, p.y)?.closest("[data-card-uid]")?.getAttribute("data-card-uid") ?? ""}"]`);
    const all = document.querySelectorAll('[data-explain="1"]');
    const e = own ?? all[0];
    if (e === undefined) return null;
    const r = e.getBoundingClientRect();
    const faces = own === null ? [...e.querySelectorAll("[data-upgrade]")] : [own];
    const small = faces.flatMap((f) => [...f.querySelectorAll<HTMLElement>("[data-words=rules]")].map((t) => parseFloat(getComputedStyle(t).fontSize))).filter((px) => px < 12);
    const has = (s: string) => own !== null || e.querySelector(s) !== null;
    return { held: own !== null || e.getAttribute("data-pinned") === "true", card: has("[data-explain-card]"), ups: has("[data-upgrades]"), faces: faces.length, none: e.querySelector("[data-upgrades-none]") !== null, small: small.length, box: { x: r.left, y: r.top, w: r.width, h: r.height } };
  }, { beside: ATTR.raisedOf, p });
  if (got === null || !got.held) return [{ rule: 7, at, what: "a right click held no explanation" }];
  if (!got.card) faults.push({ rule: 7, at, what: "its held explanation is not the card's" });
  if (opts.upgrades === false) {
    if (got.ups) faults.push({ rule: 7, at, what: "it shows upgrades the game does not give" });
  } else if (!got.ups || (got.faces === 0 && !got.none)) faults.push({ rule: 7, at, what: "its held explanation shows no upgrade and does not say it has none" });
  if (got.small > 0) faults.push({ rule: 7, at, what: `${got.small} upgrade face(s) print rules text under 12 px` });
  if (got.box.x < -1 || got.box.y < -1 || got.box.x + got.box.w > view.width + 1 || got.box.y + got.box.h > view.height + 1) faults.push({ rule: 7, at, what: "its explanation stands past the window's edge" });
  return faults;
}

/** How many of each kind the walks find in sight on the page as it stands (up to `limit`): what a check says it walked. */
export async function explainSpots(page: Page, opts: ExplainOpts = {}): Promise<Readonly<Record<Kind, number>>> {
  const limit = opts.limit ?? 6;
  return { word: (await spotsOf(page, "word", limit)).length, thing: (await spotsOf(page, "thing", limit)).length, pick: (await spotsOf(page, "pick", limit)).length, tip: (await spotsOf(page, "tip", limit)).length };
}

/** Faults as lines a check prints. */
export const faultLines = (faults: readonly ExplainFault[]): string[] => faults.map((f) => `rule ${f.rule}: ${f.at}: ${f.what}`);
