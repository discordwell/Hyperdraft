// The explanation grammar's walks beyond the mouse's (the kit's GRAMMAR.md, "As built"; the mouse's are explain.ts): the
// way from each word and thing to its wiki page and back to the same moment, by the mouse and by a finger, in Chromium
// (a real touch) and in WebKit (its pointer events); and what a held card draws as its upgrades, for the pack to be held
// to it. Each walk returns, a spot at a time, what it found, and leaves the page as it found it (nothing open).

import type { Browser, Page } from "@playwright/test";
import { webkit } from "@playwright/test";
import type { ExplainFault, ExplainSpot, Point, Spot } from "./explain.ts";
import { ATTR } from "../src/page.ts";
import { GFX_ACTING, chain, emptyPoint, label, pointOf, spotKey, spotOf, wikiOpen } from "./explain.ts";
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

async function press(page: Page, f: Finger, p: Point, how: "tap" | "hold"): Promise<void> {
  await f.down(p);
  if (how === "hold") await page.waitForTimeout(HOLD_MS);
  await f.up();
  await page.waitForTimeout(AFTER_MS);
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

/** WebKit, for a finger's walk in the second engine (the touch projects' other browser). */
export const launchWebkit = (): Promise<Browser> => webkit.launch();

export { spotKey };
