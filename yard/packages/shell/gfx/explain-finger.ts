// The explanation grammar's walks beyond the mouse's (the kit's GRAMMAR.md, "As built"; the mouse's are explain.ts):
// a finger's, in Chromium (a real touch) and in WebKit (its pointer events), by tap and hold as GRAMMAR's rules 1 to 5
// and 7 say them for a finger; the way from each word and thing to its wiki page and back to the same moment, by the
// mouse and by a finger; what a held card draws as its upgrades, for the pack to be held to it; and a plain click or tap
// on a card offered, which still picks. Each walk returns, a spot at a time, what it found, and leaves the page as it
// found it (nothing open), except `pickTry`, after which the caller loads the frame again. The harness's explanation
// pass (loops/explain-facts.ts) runs them on a game's frames:
//   screen.hover-tooltip-click-wiki             `fingerShowsAndCloses` (rule 1), `wikiAndBack`
//   screen.right-click-holds-the-explanation    `fingerShowsAndCloses` (rules 2 and 5)
//   screen.nested-explanations-click-to-wiki    `fingerNested` (rules 3 and 4)
//   screen.right-click-shows-upgrades           `fingerUpgrades` (rule 7), `upgradesDrawn`, `pickTry`

import type { Browser, Page } from "@playwright/test";
import { webkit } from "@playwright/test";
import type { ExplainFault, ExplainSpot, Kind, Point, Spot } from "./explain.ts";
import { ATTR } from "../src/page.ts";
import { GFX_ACTING, chain, emptyPoint, label, pointOf, spotKey, spotOf, spotsOf, wikiOpen } from "./explain.ts";
import type { Finger } from "./input/finger.ts";
import { finger } from "./input/finger.ts";
import type { FaceDrawn, MarksRead, Sentence, UpgradesDrawn } from "./marks.ts";
import { collectMarks } from "./marks.ts";

/** A fault with the code a check files it under, where the walk names one (the mouse's walks name none: the check files them by rule). */
export type WalkFault = ExplainFault & { readonly code?: string };

/** How the walk reaches a page: by the mouse, or by a finger (`by` names the browser the finger is made for). */
export type Hand = { readonly kind: "mouse" } | { readonly kind: "finger"; readonly browser: string };

/**
 * A spot a walk took and what it found; `inner`, the words inside its held explanation where it read them; `words`, the
 * sentences inside what it opened (its explanation at each level, its wiki page), for the keywords to be read in them.
 */
export type Took = { readonly spot: ExplainSpot; readonly faults: readonly WalkFault[]; readonly inner?: number; readonly upgrades?: UpgradesDrawn; readonly words?: readonly Sentence[] };

/** How long a finger holds what acts: past the shell's press (ui/Tip.tsx TIP_PRESS_MS, 400 ms), as the phone pass does. */
const HOLD_MS = 600;
/** After a tap or a click, how long the page is given to answer (the touch specs' wait). */
const AFTER_MS = 250;

/**
 * The sentences inside what is open over the page now (each explanation, the wiki), as marks.ts reads a page's; added to
 * `into`. Regression (harness-words, 2026-12-21): the words were read on the pages at rest alone, so a term drawn plain
 * inside every explanation, and marked everywhere at rest, passed.
 */
export async function openWords(page: Page, into: Sentence[] = []): Promise<Sentence[]> {
  const m = (await page.evaluate(collectMarks, "open")) as MarksRead;
  into.push(...m.sentences);
  return into;
}
/** The page as a walk holds it to itself: what the player sees (`here`), the run's revision, the kind of page and what is over it, and whether the app is drawn. */
export const placeOf = (page: Page) =>
  page.evaluate(() => {
    const y = (window as unknown as { __yard?: { here?(): string | null; revision?(): number } }).__yard;
    return {
      here: typeof y?.here === "function" ? y.here() : null,
      revision: typeof y?.revision === "function" ? y.revision() : null,
      kind: document.body.getAttribute("data-page-kind"),
      over: document.body.getAttribute("data-page-over"),
      app: document.querySelector("[data-region=app]") !== null,
    };
  });
export type Place = Awaited<ReturnType<typeof placeOf>>;
/** Whether the game is where it was: the same view, revision, page and layer. */
export const samePlace = (a: Place, b: Place): boolean => a.here === b.here && a.revision === b.revision && a.kind === b.kind && a.over === b.over;

/** Closes what is open (the wiki, the chain) by Escape, with no pointer: a finger's walk moves no mouse. */
export async function shut(page: Page): Promise<void> {
  for (let n = 0; n < 3 && ((await wikiOpen(page)) !== null || (await chain(page)).length > 0 || (await page.locator(`[${ATTR.raisedOf}]`).count()) > 0); n++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(80);
  }
}

/**
 * Where a finger taps where nothing is: a point with nothing that explains, acts or is an explanation within `margin` px
 * of it, each way. A finger is no point: Chromium moves a touch to what responds near it (its touch adjustment), so a
 * tap 5 px past a held explanation's edge landed in it and kept it open. Regression (harness-words, 2026-12-20):
 * bench-aim's reward, by a finger in Chromium at the touch desk, read as a tap outside that left the chain open.
 */
export async function clearPoint(page: Page, margin = 24, near: Point | null = null): Promise<Point | null> {
  return page.evaluate(
    ({ acting, m, near }) => {
      const busy = (x: number, y: number): boolean => {
        const el = document.elementFromPoint(x, y);
        return el === null || el.closest(`[data-tip], [data-card], [data-thing], [data-term], [data-explain], [data-region=wiki], [data-drop], ${acting}`) !== null;
      };
      // Every 8 px of the square `m` round it: no anchor of 8 px or more stands between the samples.
      const clear = (x: number, y: number): boolean => {
        for (let dx = -m; dx <= m; dx += 8) for (let dy = -m; dy <= m; dy += 8) if (busy(x + dx, y + dy)) return false;
        return true;
      };
      // The last clear place first, where it is clear still (a walk taps the same place outside spot after spot).
      if (near !== null && near.x >= m && near.y >= m && near.x <= innerWidth - m && near.y <= innerHeight - m && clear(near.x, near.y)) return near;
      const rows: number[] = [];
      for (let y = innerHeight * 0.3; y < innerHeight - m; y += 23) rows.push(y);
      for (let y = m; y < innerHeight * 0.3; y += 23) rows.push(y);
      for (const y of rows) for (let x = m; x < innerWidth - m; x += 29) if (clear(x, y)) return { x, y };
      return null;
    },
    { acting: GFX_ACTING, m: margin, near },
  );
}

/** The centre of the first element `sel` names, or null. */
const centreOf = (page: Page, sel: string): Promise<Point | null> =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    return r.width < 1 ? null : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, sel);

/**
 * `centreOf`, brought into the window first where its explanation scrolls, as a finger would bring it there: a held
 * explanation taller than a phone keeps its foot under the window's edge. Regression (harness-words verify r4): the walk
 * tapped the Wiki control where it stood, 391 to 598 px down a window of 390, and called 48 of delve's pages unreached.
 */
const reachIn = async (page: Page, sel: string): Promise<Point | null> => {
  const moved = await page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(s);
    if (el === null) return false;
    const r = el.getBoundingClientRect();
    if (r.top >= 0 && r.bottom <= innerHeight) return false;
    for (let at = el.parentElement; at !== null; at = at.parentElement) {
      if (!["auto", "scroll"].includes(getComputedStyle(at).overflowY) || at.scrollHeight <= at.clientHeight) continue;
      el.scrollIntoView({ block: "nearest" });
      return true;
    }
    return false;
  }, sel);
  if (moved) await page.waitForTimeout(80);
  return centreOf(page, sel);
};

/**
 * The spots of `kinds` in sight to take now: those `seen` has not had, at most `each` of a kind of thing (its page's
 * kind, `t:` `c:` `r:` `e:` `u:`, or none) counting the ones `taken` holds, at most `most` in all. What is past the sample
 * is counted in `out`, by kind.
 */
export async function sample(page: Page, kinds: readonly Kind[], o: { readonly seen: ReadonlySet<string>; readonly taken: Map<string, number>; readonly each: number; readonly most: number; readonly out: Record<string, number> }): Promise<Spot[]> {
  const got: Spot[] = [];
  let all = [...o.taken.values()].reduce((a, b) => a + b, 0);
  for (const k of kinds)
    for (const s of await spotsOf(page, k, 200, o.seen)) {
      const group = groupOf(s);
      const n = o.taken.get(group) ?? 0;
      if (n >= o.each || all >= o.most) {
        o.out[group] = (o.out[group] ?? 0) + 1;
        continue;
      }
      o.taken.set(group, n + 1);
      all++;
      got.push(s);
    }
  return got;
}

/** A spot's kind of thing, as the sample counts it: its kind and its page's kind ("thing c:", "word", "pick"). */
export const groupOf = (s: Pick<ExplainSpot, "kind" | "page">): string => (s.kind === "thing" ? `thing ${s.page === null ? "with no page" : `${s.page.slice(0, s.page.indexOf(":") + 1)}`}` : s.kind);

async function press(page: Page, f: Finger, p: Point, how: "tap" | "hold"): Promise<void> {
  await f.down(p);
  if (how === "hold") await page.waitForTimeout(HOLD_MS);
  await f.up();
  await page.waitForTimeout(AFTER_MS);
}

/** How a finger shows a spot's explanation: a tap where it does nothing else, a hold where it acts (a word in a card or a control takes the card's or the control's). */
const fingerHow = (s: Pick<Spot, "alone" | "kind">): "tap" | "hold" => (s.alone && s.kind !== "pick" ? "tap" : "hold");

/**
 * Rules 1, 2, 5 and 6 by a finger, on each spot of `spots`: a tap on a word or thing that does nothing else, a hold on
 * one that acts (and on a card offered, and on a word in a card or a control), shows its explanation, held (a finger's
 * is always held), and plays nothing; a tap where nothing is then closes the whole chain and does nothing else, on each
 * spot `closeTap` takes (every one where none is given; the others are closed by Escape, and no hold is told of them
 * but a held one's fault).
 */
export async function fingerShowsAndCloses(page: Page, browser: string, spots: readonly Spot[], took: (t: Took, walk: "show" | "hold") => void, closeTap: (s: Spot) => boolean = () => true): Promise<void> {
  const f = await finger(page, browser);
  let last: Point | null = null;
  for (const s of spots) {
    const shows: WalkFault[] = [];
    const closes: WalkFault[] = [];
    const words: Sentence[] = [];
    await shut(page);
    const p = await pointOf(page, s);
    if (p === null) continue;
    const closing = closeTap(s);
    const how = fingerHow(s);
    const before = await placeOf(page);
    await press(page, f, p, how);
    const root = (await chain(page)).find((x) => x.depth === 1);
    if (root === undefined) shows.push({ rule: 1, at: label(s), what: `a ${how} showed no explanation`, code: how === "tap" ? "screen.tip-untapped" : "screen.tip-unheld" });
    else {
      await openWords(page, words);
      if (!root.held) closes.push({ rule: 2, at: label(s), what: `the explanation a ${how} showed is not held (a finger's always is)`, code: "screen.hold-finger-unheld" });
      if (!samePlace(before, await placeOf(page))) shows.push({ rule: 6, at: label(s), what: how === "tap" ? "a tap on a thing that does nothing else acted" : "a hold to read its explanation played it", code: "screen.tip-acted" });
      // Where nothing is with the explanation open (on a phone its sheet may cover the place found before it opened).
      const out: Point | null = closing ? await clearPoint(page, 24, last) : null;
      if (out !== null) {
        last = out;
        const at = await placeOf(page);
        await press(page, f, out, "tap");
        if ((await chain(page)).length > 0) closes.push({ rule: 5, at: label(s), what: "a tap where nothing is left the chain open", code: "screen.close-left-open" });
        if (!samePlace(at, await placeOf(page)) || (await wikiOpen(page)) !== null) closes.push({ rule: 5, at: label(s), what: "a tap where nothing is did more than close the chain", code: "screen.close-acted" });
      }
    }
    took({ spot: spotOf(s), faults: shows, words }, "show");
    if (closing || closes.length > 0) took({ spot: spotOf(s), faults: closes }, "hold");
  }
  await shut(page);
}

/** The first word inside the explanation at `depth`, where it stands. */
const wordIn = (page: Page, depth: number) =>
  page.evaluate((d) => {
    const w = document.querySelector<HTMLElement>(`[data-explain="${d}"] [data-in-word]`);
    if (w === null) return null;
    const r = w.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, page: w.getAttribute("data-in-page"), name: (w.textContent ?? "").trim(), n: document.querySelectorAll(`[data-explain="${d}"] [data-in-word]`).length };
  }, depth);

/** The deepest level open now, 0 for none. */
const deepest = async (page: Page): Promise<number> => (await chain(page)).reduce((m, c) => Math.max(m, c.depth), 0);

/**
 * Rules 3 and 4 by a finger, on each spot of `spots`: its explanation shown (`fingerHow`), a tap on a word inside goes one
 * level in, to three and never a fourth (a tap on the third level's word goes to its page, where the build holds one);
 * each level's Wiki control opens its page over the game and closes the chain; the page closed, the game is where it was.
 * `pages`: the pages the build's wiki file holds.
 */
export async function fingerNested(page: Page, browser: string, spots: readonly Spot[], pages: ReadonlySet<string>, took: (t: Took) => void): Promise<void> {
  const f = await finger(page, browser);
  for (const s of spots) {
    const faults: WalkFault[] = [];
    await shut(page);
    const p = await pointOf(page, s);
    if (p === null) continue;
    const before = await placeOf(page);
    await press(page, f, p, fingerHow(s));
    const words = (await chain(page)).length === 0 ? [] : await openWords(page);
    const first = await wordIn(page, 1);
    if ((await chain(page)).length === 0 || first === null) {
      took({ spot: spotOf(s), faults, inner: 0, words });
      continue;
    }
    let depth = 1;
    for (let d = 1; d <= 3; d++) {
      const w = await wordIn(page, d);
      if (w === null) break;
      await press(page, f, w, "tap");
      const now = await deepest(page);
      if (now > d) await openWords(page, words);
      if (d === 3) {
        if (now > 3) faults.push({ rule: 3, at: label(s), what: "a tap on a word on the third level opened a fourth", code: "screen.nested-fourth" });
        const wiki = await wikiOpen(page);
        if (w.page !== null && pages.has(w.page) && wiki === null) faults.push({ rule: 4, at: label(s), what: `a tap on "${w.name}" on the third level opened no page`, code: "screen.nested-no-wiki" });
        break;
      }
      if (now !== d + 1) {
        faults.push({ rule: 3, at: label(s), what: `a tap on "${w.name}" at level ${d} opened no level of its own`, code: "screen.nested-unopened" });
        break;
      }
      // On a desk's form the level before stays in sight beside it (on a phone's the new one takes its place). Regression
      // (harness-words verify r3, its plant N4): level 1 hidden as level 2 opened passed.
      if ((await page.evaluate(() => document.querySelector("[data-form]")?.getAttribute("data-form"))) !== "phone") {
        const prev = (await chain(page)).find((x) => x.depth === d);
        if (prev === undefined || !prev.shown) faults.push({ rule: 3, at: label(s), what: `level ${d} ${prev === undefined ? "closed" : "went out of sight"} as a tap opened level ${d + 1} beside it`, code: "screen.nested-hidden" });
      }
      depth = d + 1;
    }
    // The Wiki control of the deepest level reached short of three: its page, the chain closed, and back.
    if ((await wikiOpen(page)) === null && depth < 3) {
      const lvl = await page.evaluate((d) => {
        const e = document.querySelector(`[data-explain="${d}"]`);
        const w = e?.querySelector<HTMLElement>("[data-tip-wiki]");
        if (e === null || e === undefined) return null;
        const r = w?.getBoundingClientRect();
        return { page: e.getAttribute("data-explain-page"), wiki: w === null || w === undefined || r === undefined ? null : { x: r.left + r.width / 2, y: r.top + r.height / 2, page: w.getAttribute("data-tip-wiki") } };
      }, depth);
      if (lvl !== null && lvl.page !== null && pages.has(lvl.page)) {
        if (lvl.wiki === null) faults.push({ rule: 4, at: label(s), what: `level ${depth} (its page ${lvl.page} is in the wiki file) draws no Wiki control`, code: "screen.nested-no-wiki" });
        else {
          await press(page, f, lvl.wiki, "tap");
          const open = await wikiOpen(page);
          if (open === null) faults.push({ rule: 4, at: label(s), what: `the Wiki control of level ${depth} opened no page`, code: "screen.nested-no-wiki" });
          else if ((await chain(page)).length > 0) faults.push({ rule: 4, at: label(s), what: "the chain stayed open over the wiki", code: "screen.nested-over-wiki" });
        }
      }
    }
    if ((await wikiOpen(page)) !== null) {
      const close = await centreOf(page, "[data-region=wiki] [data-wiki-close]");
      if (close !== null) await press(page, f, close, "tap");
    }
    await shut(page);
    if (!samePlace(before, await placeOf(page))) faults.push({ rule: 4, at: label(s), what: "going in and to the wiki and back left the game elsewhere", code: "screen.nested-acted" });
    took({ spot: spotOf(s), faults, inner: first.n, words });
  }
  await shut(page);
}

/** What the held explanation open now draws as a card's upgrades, or the better card a game stands beside it (`ATTR.raisedOf`); null where neither is a card's. */
export const upgradesDrawn = (page: Page): Promise<UpgradesDrawn | null> =>
  page.evaluate((raisedOf) => {
    const e = document.querySelector('[data-explain="1"]');
    const part = e?.querySelector("[data-explain-card]");
    const beside = document.querySelector(`[${raisedOf}]`);
    const face = (c: Element | null) => ({
      title: c?.getAttribute("data-card") ?? "",
      cost: c?.querySelector(".card-cost")?.textContent?.trim() ?? null,
      text: (c?.querySelector("[data-words=rules]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
      page: c?.getAttribute("data-thing") ?? null,
    });
    if (beside !== null) return { card: { title: "", cost: null, text: "", page: null, upgraded: false }, faces: [face(beside.querySelector("[data-card]"))], none: false };
    if (e === null || part === null || part === undefined) return null;
    return {
      card: { title: part.getAttribute("data-explain-card") ?? "", cost: null, text: "", page: e.getAttribute("data-explain-page"), upgraded: false },
      faces: [...e.querySelectorAll("[data-upgrade]")].map((u) => face(u.querySelector("[data-card]"))),
      none: e.querySelector("[data-upgrades-none]") !== null,
    };
  }, ATTR.raisedOf);

/** A card offered as it stands on the page: its title, page, whether it is drawn upgraded, and its tier where its face says it. */
const pickFace = (page: Page, s: Spot): Promise<(FaceDrawn & { readonly upgraded: boolean; readonly tier?: number }) | null> =>
  page.evaluate((i) => {
    const el = document.querySelectorAll("[data-pick]")[i];
    if (el === undefined) return null;
    return {
      title: el.getAttribute("data-card") ?? "",
      cost: el.querySelector(".card-cost")?.textContent?.trim() ?? null,
      text: (el.querySelector("[data-words=rules]")?.textContent ?? "").replace(/\s+/g, " ").trim(),
      page: el.getAttribute("data-thing"),
      upgraded: el.getAttribute("data-upgraded") === "true",
      ...(el.hasAttribute("data-tier") ? { tier: Number(el.getAttribute("data-tier")) } : {}),
    };
  }, s.i);

/** A card offered held (a right click, or a finger's hold) and what its explanation draws as its upgrades. */
export async function heldUpgrades(page: Page, hand: Hand, s: Spot): Promise<{ readonly drawn: UpgradesDrawn | null; readonly held: boolean; readonly moved: boolean }> {
  await shut(page);
  const p = await pointOf(page, s);
  const card = await pickFace(page, s);
  if (p === null || card === null) return { drawn: null, held: false, moved: false };
  const before = await placeOf(page);
  if (hand.kind === "mouse") {
    await page.mouse.click(p.x, p.y, { button: "right" });
    await page.waitForTimeout(200);
  } else await press(page, await finger(page, hand.browser), p, "hold");
  const held = (await chain(page)).find((x) => x.depth === 1)?.held === true;
  const drawn = await upgradesDrawn(page);
  const moved = !samePlace(before, await placeOf(page));
  await shut(page);
  return { drawn: drawn === null ? null : { ...drawn, card }, held, moved };
}

/**
 * Rule 7 by a finger, on each card offered of `spots`: a hold holds its explanation, the card's, with its upgrades as
 * faces or "No further upgrade." (`upgrades` false: none at all), and picks nothing.
 */
export async function fingerUpgrades(page: Page, browser: string, spots: readonly Spot[], upgrades: boolean, took: (t: Took) => void): Promise<void> {
  for (const s of spots) {
    const faults: WalkFault[] = [];
    const got = await heldUpgrades(page, { kind: "finger", browser }, s);
    if (!got.held) faults.push({ rule: 7, at: label(s), what: "a hold held no explanation", code: "screen.upgrades-unheld" });
    else if (got.drawn === null) faults.push({ rule: 7, at: label(s), what: "its held explanation is not the card's", code: "screen.upgrades-unshown" });
    else if (upgrades && got.drawn.faces.length === 0 && !got.drawn.none) faults.push({ rule: 7, at: label(s), what: "its held explanation shows no upgrade and does not say it has none", code: "screen.upgrades-unshown" });
    if (got.moved) faults.push({ rule: 7, at: label(s), what: "a hold to read its upgrades picked the card", code: "screen.upgrades-hold-picks" });
    took({ spot: spotOf(s), faults, ...(got.drawn === null ? {} : { upgrades: got.drawn }) });
  }
  await shut(page);
}

/**
 * A plain click (the mouse) or tap (a finger) on the first card offered that a legal action takes (a click's gesture
 * names it: a ware the purse cannot pay is no pick): whether it picked, the game or the page moving. Null where no card
 * offered is a legal click. The caller loads the frame again after it.
 */
export async function pickTry(page: Page, hand: Hand): Promise<{ readonly card: string; readonly picked: boolean } | null> {
  await shut(page);
  const i = await page.evaluate(() => {
    type G = { readonly kind: string; readonly at?: string };
    const y = (window as unknown as { __yard?: { legal(): readonly { key: string }[]; gesture(k: string): G | null } }).__yard;
    if (y === undefined) return -1;
    const ats = y
      .legal()
      .map((l) => y.gesture(l.key))
      .flatMap((g) => (g !== null && g.kind === "click" && g.at !== undefined ? [g.at] : []));
    const picks = [...document.querySelectorAll("[data-pick]")];
    const takes = (el: Element, at: string) => {
      try {
        return el.matches(at) || el.closest(at) !== null || el.querySelector(at) !== null;
      } catch {
        return false;
      }
    };
    return picks.findIndex((el) => ats.some((at) => takes(el, at)));
  });
  const s = (await spotsOf(page, "pick", 200)).find((x) => x.i === i);
  if (s === undefined) return null;
  const p = await pointOf(page, s);
  if (p === null) return null;
  const before = await placeOf(page);
  if (hand.kind === "mouse") await page.mouse.click(p.x, p.y);
  else await press(page, await finger(page, hand.browser), p, "tap");
  await page.waitForTimeout(300);
  const after = await placeOf(page);
  return { card: s.name, picked: !samePlace(before, after) || after.kind !== before.kind };
}

/**
 * Each spot of `spots` reached on its wiki page and left again (GRAMMAR rules 4 and 6; LN496: "clicking should bring up
 * the wiki"): by the mouse, a click where the spot does nothing else, and where it acts the one stated step, its held
 * explanation's Wiki control (a right click, then the control), or, for a word in a card or a control, the word inside
 * that held explanation; by a finger, its explanation shown (a tap, or a hold where it acts) and its Wiki control tapped,
 * or the word inside tapped and that level's control. The page must open over the game (the game's page still drawn
 * under it) and close back to the same moment (what the player sees, the revision, the page and its layer). A spot whose
 * page the wiki file does not hold must open none.
 */
export async function wikiAndBack(page: Page, hand: Hand, spots: readonly Spot[], pages: ReadonlySet<string>, took: (t: Took) => void): Promise<void> {
  const f = hand.kind === "finger" ? await finger(page, hand.browser) : null;
  const go = async (p: Point, how: "click" | "right" | "hold") => {
    if (f === null) {
      await page.mouse.click(p.x, p.y, how === "right" ? { button: "right" } : {});
      await page.waitForTimeout(AFTER_MS);
    } else await press(page, f, p, how === "hold" ? "hold" : "tap");
  };
  const empty = f === null ? await emptyPoint(page) : null;
  for (const s of spots) {
    const faults: WalkFault[] = [];
    await shut(page);
    if (empty !== null) await page.mouse.move(empty.x, empty.y);
    const p = await pointOf(page, s);
    if (p === null) continue;
    const want = s.page !== null && pages.has(s.page) ? s.page : null;
    const before = await placeOf(page);
    let step = "";
    if (s.alone && s.kind !== "pick" && f === null) {
      step = "a click";
      await go(p, "click");
    } else {
      step = f === null ? "a right click" : s.alone ? "a tap" : "a hold";
      await go(p, f === null ? "right" : s.alone ? "click" : "hold");
      // A word in a card or a control: its explanation is the card's or the control's, with the word inside to take.
      const inside = s.kind === "word" && !s.alone;
      if (inside) {
        const w = await page.evaluate((page) => {
          const ws = [...document.querySelectorAll<HTMLElement>('[data-explain="1"] [data-in-word]')];
          const el = ws.find((x) => x.getAttribute("data-in-page") === page) ?? null;
          if (el === null) return null;
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }, s.page);
        if (w === null) {
          if (want !== null) faults.push({ rule: 6, at: label(s), what: `${step} held an explanation with no "${s.name}" inside to take to its page`, code: "screen.wiki-unreached" });
        } else {
          step += ", then the word inside";
          await go(w, "click");
        }
      }
      if ((await wikiOpen(page)) === null && (await chain(page)).length > 0) {
        const lvl = inside && f !== null ? 2 : 1;
        const ctl = await reachIn(page, `[data-explain="${lvl}"] [data-tip-wiki]`);
        if (ctl !== null && want !== null) {
          step += ", then its Wiki control";
          await go(ctl, "click");
        }
      }
    }
    const open = await wikiOpen(page);
    const words = open === null ? [] : await openWords(page);
    if (want !== null) {
      if (open === null) faults.push({ rule: 6, at: label(s), what: `${step} opened no wiki page (its page ${want} is in the wiki file)`, code: "screen.wiki-unreached" });
      else {
        if (open !== want) faults.push({ rule: 6, at: label(s), what: `${step} opened the page ${open || "(unnamed)"}, not its own ${want}`, code: "screen.wiki-other" });
        const under = await placeOf(page);
        if (!under.app || under.kind !== before.kind) faults.push({ rule: 6, at: label(s), what: "its page did not open over the game: the game's page went", code: "screen.wiki-not-over" });
        const close = await centreOf(page, "[data-region=wiki] [data-wiki-close]");
        if (close === null) faults.push({ rule: 6, at: label(s), what: "its page draws no way to close it", code: "screen.wiki-no-close" });
        else {
          await go(close, "click");
          await page.waitForTimeout(150);
          if ((await wikiOpen(page)) !== null) faults.push({ rule: 6, at: label(s), what: "the page's close did not close it", code: "screen.wiki-no-close" });
        }
      }
    } else if (open !== null) faults.push({ rule: 6, at: label(s), what: `${step} opened the wiki (${open || "a page"}) for a thing whose page the wiki file does not hold`, code: "screen.wiki-unasked" });
    await shut(page);
    if (!samePlace(before, await placeOf(page))) faults.push({ rule: 6, at: label(s), what: `to its page and back did not return to the same moment (${step})`, code: "screen.wiki-moment-lost" });
    took({ spot: spotOf(s), faults, words });
  }
  await shut(page);
}

/** How many words stand inside each spot's held explanation (a right click), for a walk that reads none. */
export async function innerWords(page: Page, s: Spot): Promise<number> {
  await shut(page);
  const p = await pointOf(page, s);
  if (p === null) return 0;
  await page.mouse.click(p.x, p.y, { button: "right" });
  await page.waitForTimeout(150);
  const n = await page.evaluate(() => document.querySelectorAll('[data-explain="1"] [data-in-word]').length);
  await shut(page);
  return n;
}

/** WebKit, for a finger's walk in the second engine (the touch projects' other browser). */
export const launchWebkit = (): Promise<Browser> => webkit.launch();

export { spotKey };
