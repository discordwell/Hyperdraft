// The facts step's phone pass (the YARD kit, DESIGN 1.1; LN472: "I want to play them on my phone"). For a game the shell
// draws, after the desk pass (loops/facts.ts): the page is opened at the first size of the phone grid
// (harness/targets.ts PHONE_GRID) in a touch context, a phone's (a touch screen, a mobile viewport, a device pixel ratio
// of 3: `screen.phone-device`), and the form it draws there is read (`[data-region=app][data-form]`). A game drawn in
// the desk form alone is read no further: its index says `form: "desk"`, and the step's last line says so.
// A game drawn in the phone form is read:
//
// - every frame at every phone size: the frame facts (packages/shell/gfx/facts.ts, with no photograph) and the phone
//   read beside them (packages/shell/gfx/phone.ts `collectPhone`: what a finger can press and how large, what gives
//   words to a resting pointer alone, what is drawn past the box, the page's scroll and zoom), one file a page;
// - the anchors of words, by a finger alone (packages/shell/gfx/input/finger.ts: in Chromium a real touch): each kind of
//   anchor (`anchorKind`) on the first frame at rest that draws it, disabled controls among them, tapped where it only
//   opens words, held where it acts, the frame loaded fresh before each, and the words open after it read; past
//   MOST_TIPS tries the kinds left are named as untried;
// - the turn: the first frame at rest of each kind of page held upright (PHONE_TURNED) and turned back, the ask read
//   while upright and the page read after, with whether the app's element and the stage's canvas are the ones before;
// - seven planted faults on a frame of the game's own, each of which the read must show: a 40 px button, words shown on
//   hover alone, a row wider than the window, a row wider than a list laid out to scroll down, 9 px words and a 40 px
//   button below a list's fold, a row cut short by a panel that hides what spills, and a tree that remounts when the
//   phone turns.
//
// Cached as the desk pass is: a page by the frame's hash, the build and the phone walker (`PHONE_WALKER`: the phone
// walker, the frame facts' walker, this pass and the finger); the anchors and the turn of a frame by the same key.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { LIMITS, PHONE_GRID, PHONE_TURNED } from "../harness/targets.ts";
import type { launch } from "../packages/client/gfx/browser.ts";
import { FROZEN_PAGE } from "../packages/client/gfx/browser.ts";
import * as v2 from "../packages/shell/gfx/facts.ts";
import { finger, tap } from "../packages/shell/gfx/input/finger.ts";
import type { PhoneFile, PhoneIndex, PhoneRead, TipsRead, TipTry, TurnRead } from "../packages/shell/gfx/phone.ts";
import { PHONE_FACTS_VERSION, collectPhone } from "../packages/shell/gfx/phone.ts";
import { INTRO_TAG, MOMENT_TAG, NAMES_TAG, STAGING_TAG } from "../packages/shell/src/page.ts";
import type { PlantResult } from "./facts.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };
/** A frame to read and its hash (loops/facts.ts `frameHash`). */
export type PhoneJob = { readonly f: Frame; readonly hash: string };

const sha = (...parts: readonly (string | Buffer)[]) => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p).update("\0");
  return h.digest("hex");
};
const read = (path: string) => readFileSync(new URL(path, import.meta.url));

/** The phone grid, as sizes. */
export const PHONE: readonly Size[] = PHONE_GRID.map(([width, height]) => ({ width, height }));
export const sizeName = (s: Size): string => `${s.width}x${s.height}`;
export const PHONE_NAMES: readonly string[] = PHONE.map(sizeName);

/** What decides a phone page's read: the phone walker, the frame facts' walker, this pass and the finger. */
export const PHONE_WALKER = sha(String(PHONE_FACTS_VERSION), read("../packages/shell/gfx/phone.ts"), read("../packages/shell/gfx/facts.ts"), read("./phone-facts.ts"), read("../packages/shell/gfx/input/finger.ts")).slice(0, 12);

/** The touch context every phone page is read in: a phone's pixel ratio (harness/targets.ts `screen.phone-device`), touch, a mobile viewport. */
export const PHONE_DEVICE = { scale: (LIMITS["screen.phone-device"].value as readonly number[])[0]!, touch: true, mobile: true } as const;

/**
 * The most anchors of words a pass opens by a finger, over every page it tries: each kind of anchor once (about half a
 * second each). The kinds past it are named in the index (`TipsRead.untried`) and in the check's evidence.
 */
export const MOST_TIPS = 120;
/** How long the words may take to open after a finger lifts. */
const TIP_WAIT_MS = 1500;
/** How long a finger holds an anchor that acts: past the shell's press (ui/Tip.tsx TIP_PRESS_MS, 400 ms). */
const HOLD_MS = 600;

const LAYER = (t: string): boolean => t === INTRO_TAG || t === STAGING_TAG || t.startsWith(`${MOMENT_TAG}:`) || t.startsWith(`${NAMES_TAG}:`);
const DRAWER = (t: string): boolean => t.startsWith("drawer:");

export const phoneFileOf = (key: string, s: Size | string): string => `${key}@phone-${typeof s === "string" ? s : sizeName(s)}.json`;
export const phoneKey = (hash: string, build: string): string => sha(hash, build, PHONE_WALKER).slice(0, 16);

/** A page in the phone's context at `size`, the frozen page opened (FROZEN_PAGE) with `query` after it, ready. */
export async function openPhonePage(browser: Browser, url: string, query: string, size: Size): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: PHONE_DEVICE.scale, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${url}${FROZEN_PAGE}${query}`);
  await page.evaluate("window.__yard.ready()");
  return page;
}

/** Loads a frame at a size: size first, then the save, the place, and the page settled (loops/facts.ts `loadFrame`). */
export async function loadPhoneFrame(page: Page, f: Frame, size: Size): Promise<void> {
  const vp = page.viewportSize();
  if (vp?.width !== size.width || vp.height !== size.height) await page.setViewportSize(size);
  await page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(save), f.save as unknown);
  await page.evaluate((tags) => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(tags), f.tags);
  await page.evaluate("window.__yard.settled()");
}

const twoFrames = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/** The form the app is drawn in now. */
const formOf = (page: Page): Promise<string | null> => page.evaluate(() => document.querySelector("[data-region=app]")?.getAttribute("data-form") ?? null);

/** The page as the turn reads it: its kind, what is over it, the game's revision, the ask drawn. */
const placeOf = (page: Page) =>
  page.evaluate(() => {
    const y = (window as unknown as { __yard?: { revision?(): number } }).__yard;
    const ask = [...document.querySelectorAll("[data-ask]")].find((el) => (el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false && el.getBoundingClientRect().width > 0);
    return {
      kind: document.body.getAttribute("data-page-kind"),
      over: document.body.getAttribute("data-page-over"),
      revision: typeof y?.revision === "function" ? y.revision() : null,
      ask: ask?.getAttribute("data-ask") ?? null,
      words: (ask?.textContent ?? "").trim().replace(/\s+/g, " "),
      appInert: document.querySelector("[data-region=app]")?.closest("[inert]") !== null,
    };
  });

/**
 * One frame turned upright and back: the app's element and the stage's canvas marked, the window held upright at the
 * size's turn, read, turned back, read. `remount`, for the plant: the app's element is replaced as the window resizes.
 */
export async function turnFrame(page: Page, f: Frame, size: Size, remount = false): Promise<TurnRead> {
  await loadPhoneFrame(page, f, size);
  await page.evaluate((remount) => {
    const mark = (el: Element | null) => el !== null && Object.defineProperty(el, "__yardTurn", { value: true, configurable: true });
    mark(document.querySelector("[data-region=app]"));
    mark(document.querySelector("[data-region=app] canvas"));
    (window as unknown as { __yardTurnSeen: WeakSet<Element> }).__yardTurnSeen = new WeakSet(document.querySelectorAll("[data-region=app] *"));
    if (remount)
      addEventListener("resize", () => {
        const app = document.querySelector("[data-region=app]");
        app?.replaceWith(app.cloneNode(true));
      });
  }, remount);
  const before = await placeOf(page);
  const turned = PHONE_TURNED[PHONE_NAMES.indexOf(sizeName(size))] ?? [size.height, size.width];
  await page.setViewportSize({ width: turned[0], height: turned[1] });
  await twoFrames(page);
  const upright = await placeOf(page);
  await page.setViewportSize(size);
  await twoFrames(page);
  await page.evaluate("window.__yard.settled()");
  const back = await placeOf(page);
  const same = await page.evaluate(() => {
    const own = (el: Element | null) => el !== null && Object.prototype.hasOwnProperty.call(el, "__yardTurn");
    const canvas = document.querySelector("[data-region=app] canvas");
    const seen = (window as unknown as { __yardTurnSeen: WeakSet<Element> }).__yardTurnSeen;
    const now = [...document.querySelectorAll("[data-region=app] *")];
    return { app: own(document.querySelector("[data-region=app]")), stage: canvas === null ? null : own(canvas), kept: { of: now.length, kept: now.filter((e) => seen.has(e)).length } };
  });
  return {
    frame: f.id,
    kind: before.kind ?? "-",
    size: sizeName(size),
    upright: { ask: upright.ask, words: upright.words, shown: upright.ask !== null, appInert: upright.appInert },
    back: { sameApp: same.app, sameStage: same.stage, kept: same.kept, kind: back.kind, over: back.over, revision: back.revision, ask: back.ask },
    before: { kind: before.kind, over: before.over, revision: before.revision },
  };
}

/** The words open over the page now (`[data-tip-open]`), or null. */
const openWords = (page: Page): Promise<string | null> => page.evaluate(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? null);

/**
 * Where a finger presses the anchor of `tip` (acting or not) on the page now: the first such anchor out from under a
 * panel, brought into its scroller's view as a finger would scroll it, at the first point of it the page gives to it
 * (its middle first). Null where no point of any is its own.
 */
const anchorPoint = (page: Page, tip: string, acts: boolean) =>
  page.evaluate(
    ({ tip, acts }) => {
      const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";
      // As the phone walker reads it (gfx/phone.ts `actsOf`): a disabled control only explains.
      const disabled = (el: Element) => (el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true";
      const actsOf = (el: Element) => (el.getAttribute("data-tip-acts") ?? String(el.matches(ACTING) && !disabled(el))) === "true";
      for (const el of document.querySelectorAll("[data-tip]")) {
        if (el.getAttribute("data-tip") !== tip || actsOf(el) !== acts || el.closest("[inert], [aria-hidden=true]") !== null) continue;
        el.scrollIntoView({ block: "nearest", inline: "nearest" });
        const r = el.getBoundingClientRect();
        for (const fy of [0.5, 0.35, 0.65, 0.2, 0.8])
          for (const fx of [0.5, 0.35, 0.65, 0.2, 0.8, 0.1, 0.9]) {
            const x = r.left + r.width * fx;
            const y = r.top + r.height * fy;
            const h = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? document.elementFromPoint(x, y) : null;
            if (h !== null && (h === el || el.contains(h))) return { x, y };
          }
      }
      return null;
    },
    { tip, acts },
  );

/**
 * One anchor's kind: a control that acts by what it does (`action:buyCard`, `move-on:dig`), words by their title with
 * its numbers folded (`99 gold` and `114 gold` are one kind of anchor, drawn by one part). A disabled control only
 * explains (its reason), so it is words by its title.
 */
export const anchorKind = (p: { readonly id: string; readonly tip: string | null; readonly acts: boolean }): string =>
  p.acts ? `acts ${p.id.replace(/~\d+$/, "").replace(/^(action:[^:]+):.*$/, "$1")}` : `words ${(p.tip ?? "").replace(/\d+/g, "#")}`;

/**
 * The anchors of words of a read a finger tries: each whose kind `seen` has not had, disabled controls among them, the
 * first `room` of them; the kinds past `room` are untried. Every kind it names is added to `seen`.
 */
export function tipPlan<P extends Pick<PhoneRead["presses"][number], "id" | "tip" | "acts">>(presses: readonly P[], seen: Set<string>, room: number): { readonly tried: (P & { readonly tip: string })[]; readonly untried: string[] } {
  const tried: (P & { readonly tip: string })[] = [];
  const untried: string[] = [];
  for (const p of presses) {
    if (p.tip === null) continue;
    const kind = anchorKind(p);
    if (seen.has(kind)) continue;
    seen.add(kind);
    if (tried.length < room) tried.push(p as P & { readonly tip: string });
    else untried.push(kind);
  }
  return { tried, untried };
}

/**
 * A finger on each anchor of words a read lists whose kind `seen` has not had, disabled controls among them (their
 * reason is words a finger must reach: DESIGN 1.1, touch rule 4), the frame loaded fresh before each: an anchor that
 * only opens words is tapped, and the words open after it are read; one that acts is held past the shell's press
 * (TIP_PRESS_MS) and the words open while it is held are read, then it is lifted and the words open and whether the
 * page moved are read. Past `room` tries, the kinds left are returned untried.
 */
async function tipsOf(page: Page, browserName: string, f: Frame, size: Size, r: PhoneRead, seen: Set<string>, room: number): Promise<{ readonly tries: TipTry[]; readonly untried: string[] }> {
  const tries: TipTry[] = [];
  const { tried, untried } = tipPlan(r.presses, seen, room);
  for (const p of tried) {
    await loadPhoneFrame(page, f, size);
    // Words left open by the try before (a page keeps its open words across a load) are closed by a finger first: open,
    // they cover the page beside their anchor, and the next press closes them before it does anything else.
    for (let n = 0; n < 2 && (await openWords(page)) !== null; n++) {
      const close = await page.evaluate(() => {
        const b = document.querySelector("[data-tip-close]")?.getBoundingClientRect();
        return b === undefined ? null : { x: b.left + b.width / 2, y: b.top + b.height / 2 };
      });
      if (close === null) break;
      await tap(await finger(page, browserName), close);
      await twoFrames(page);
    }
    const at = await anchorPoint(page, p.tip, p.acts);
    if (at === null) {
      tries.push({ id: p.id, tip: p.tip, by: p.acts ? "hold" : "tap", opened: null, reached: false });
      continue;
    }
    const fing = await finger(page, browserName);
    if (!p.acts) {
      await tap(fing, at);
      const opened = await page
        .waitForFunction(() => document.querySelector("[data-tip-open]")?.getAttribute("data-tip-open") ?? false, undefined, { timeout: TIP_WAIT_MS })
        .then((h) => h.jsonValue() as Promise<string>)
        .catch(() => null);
      tries.push({ id: p.id, tip: p.tip, by: "tap", opened, reached: true });
      continue;
    }
    const before = await placeOf(page);
    await fing.down(at);
    await page.waitForTimeout(HOLD_MS);
    const opened = await openWords(page);
    await fing.up();
    await twoFrames(page);
    const lifted = await openWords(page);
    const after = await placeOf(page);
    const acted = after.revision !== before.revision || after.kind !== before.kind || after.over !== before.over;
    tries.push({ id: p.id, tip: p.tip, by: "hold", opened, reached: true, lifted, acted });
  }
  return { tries, untried };
}

/**
 * The frames whose anchors and turn are read: the first at rest of each kind of page (the turn), and every frame at rest
 * (the anchors: each kind of anchor on the first frame that draws it, so a fight's status chips, a choice's cards and a
 * drawer's controls are opened where they first stand).
 */
export function phonePicks(jobs: readonly PhoneJob[], at: (j: PhoneJob) => PhoneFile | null): { readonly kinds: PhoneJob[]; readonly rest: PhoneJob[] } {
  const kinds = new Map<string, PhoneJob>();
  const rest: PhoneJob[] = [];
  for (const j of jobs) {
    if (j.f.tags.some(LAYER)) continue;
    const r = at(j);
    if (r === null || r.page.busy) continue;
    rest.push(j);
    const kind = r.page.kind;
    if (j.f.tags.some(DRAWER) || kind === null || r.page.over !== null || kinds.has(kind)) continue;
    kinds.set(kind, j);
  }
  return { kinds: [...kinds.values()], rest };
}

export type PhonePass = {
  readonly index: PhoneIndex;
  readonly failed: readonly string[];
  readonly plants: readonly PlantResult[];
  readonly read: number;
  readonly cached: number;
  readonly ms: number;
  /** Where the time went: the pages read, the anchors, the turns, the plants. */
  readonly phases: Readonly<Record<string, number>>;
};

/**
 * The phone pass over a game's frames, on pages of `browser` (Chromium) at `url`. Writes each page's file into `dir`
 * and returns the index's phone section, what failed, and the plants.
 */
export async function phonePass(o: { readonly browser: Browser; readonly url: string; readonly query: string; readonly dir: string; readonly build: string; readonly jobs: readonly PhoneJob[]; readonly force: boolean; readonly workers: number; readonly plants: boolean; readonly game: string }): Promise<PhonePass> {
  const t0 = performance.now();
  const failed: string[] = [];
  const first = PHONE[0]!;
  const browserName = o.browser.browserType().name();
  const phases: Record<string, number> = {};
  let lapAt = t0;
  const lap = (name: string) => {
    const now = performance.now();
    phases[name] = Math.round(now - lapAt);
    lapAt = now;
  };
  const empty = (form: string | null): PhonePass => ({ index: { walker: PHONE_WALKER, form, device: PHONE_DEVICE, sizes: [], frames: [], tips: [], turns: [] }, failed, plants: [], read: 0, cached: 0, ms: Math.round(performance.now() - t0), phases });
  if (o.jobs.length === 0) return empty(null);

  // The form the page draws on a phone, on the first frame at the first phone size.
  const probe = await openPhonePage(o.browser, o.url, o.query, first);
  let form: string | null;
  try {
    await loadPhoneFrame(probe, o.jobs[0]!.f, first);
    form = await formOf(probe);
  } finally {
    await probe.context().close();
  }
  lap("form");
  if (form !== "phone") return empty(form);

  const jobs = o.jobs.map((j) => ({ ...j, key: phoneKey(j.hash, o.build) }));
  const file = (key: string, s: Size | string) => `${o.dir}${phoneFileOf(key, s)}`;
  const todo = jobs.filter((j) => o.force || PHONE.some((s) => !existsSync(file(j.key, s))));
  let read = 0;
  if (todo.length > 0) {
    const pages = await Promise.all(Array.from({ length: Math.min(o.workers, todo.length) }, () => openPhonePage(o.browser, o.url, o.query, first)));
    let next = 0;
    await Promise.all(
      pages.map(async (page) => {
        for (let i = next++; i < todo.length; i = next++) {
          const j = todo[i]!;
          for (const s of PHONE) {
            const out = file(j.key, s);
            if (!o.force && existsSync(out)) continue;
            try {
              await loadPhoneFrame(page, j.f, s);
              const facts = (await page.evaluate(v2.collectFacts, { png: null })) as v2.PageRead;
              const phone = (await page.evaluate(collectPhone)) as PhoneRead;
              const rec: PhoneFile = { ...facts, version: v2.FACTS_VERSION, frame: { id: j.f.id, tags: j.f.tags, hash: j.hash }, size: { w: s.width, h: s.height }, build: o.build, phone };
              writeFileSync(out, JSON.stringify(rec));
              read++;
            } catch (e) {
              failed.push(`${j.f.id} @phone ${sizeName(s)}: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
            }
          }
        }
      }),
    );
    await Promise.all(pages.map((p) => p.context().close()));
  }
  lap("pages");
  const at = (j: PhoneJob & { readonly key: string }): PhoneFile | null => (existsSync(file(j.key, first)) ? (JSON.parse(readFileSync(file(j.key, first), "utf8")) as PhoneFile) : null);
  const picks = phonePicks(jobs, (j) => at(j as PhoneJob & { readonly key: string }));
  const keyOf = (j: PhoneJob) => phoneKey(j.hash, o.build);

  // The anchors of words, by a finger alone: each kind of anchor once, on the first frame at rest that draws it.
  const tips: TipsRead[] = [];
  const seen = new Set<string>();
  const tipsPage = await openPhonePage(o.browser, o.url, o.query, first);
  const keep = (got: TipsRead) => (got.tries.length > 0 || got.untried.length > 0) && tips.push(got);
  try {
    for (const j of picks.rest) {
      const cache = `${o.dir}${keyOf(j)}@phone-tips.json`;
      const r = at({ ...j, key: keyOf(j) });
      if (r === null) continue;
      if (!o.force && existsSync(cache)) {
        const got = JSON.parse(readFileSync(cache, "utf8")) as TipsRead;
        for (const t of got.tries) seen.add(anchorKind({ id: t.id, tip: t.tip, acts: t.by === "hold" }));
        for (const k of got.untried) seen.add(k);
        keep(got);
        continue;
      }
      try {
        const { tries, untried } = await tipsOf(tipsPage, browserName, j.f, first, r.phone, seen, Math.max(0, MOST_TIPS - tips.reduce((n, t) => n + t.tries.length, 0)));
        const got: TipsRead = { frame: j.f.id, kind: r.page.kind ?? "-", size: sizeName(first), anchors: r.phone.presses.filter((p) => p.tip !== null).length, tries, untried };
        writeFileSync(cache, JSON.stringify(got));
        keep(got);
      } catch (e) {
        failed.push(`${j.f.id} @phone ${sizeName(first)} anchors: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
      }
    }
  } finally {
    await tipsPage.context().close();
  }

  lap("anchors");
  // The turn, on the first frame at rest of each kind of page, each on a page of its own.
  const turns: TurnRead[] = [];
  for (const j of picks.kinds) {
    const cache = `${o.dir}${keyOf(j)}@phone-turn.json`;
    if (!o.force && existsSync(cache)) {
      turns.push(JSON.parse(readFileSync(cache, "utf8")) as TurnRead);
      continue;
    }
    const page = await openPhonePage(o.browser, o.url, o.query, first);
    try {
      const t = await turnFrame(page, j.f, first);
      writeFileSync(cache, JSON.stringify(t));
      turns.push(t);
    } catch (e) {
      failed.push(`${j.f.id} @phone ${sizeName(first)} turn: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
    } finally {
      await page.context().close();
    }
  }

  lap("turns");
  const plants = o.plants && picks.kinds.length > 0 ? await phonePlants(o.browser, o.url, o.query, picks.kinds[0]!.f, o.game) : [];
  const index: PhoneIndex = {
    walker: PHONE_WALKER,
    form,
    device: PHONE_DEVICE,
    sizes: PHONE_NAMES,
    frames: jobs.map((j) => ({ id: j.f.id, tags: j.f.tags, hash: j.hash, files: Object.fromEntries(PHONE.filter((s) => existsSync(file(j.key, s))).map((s) => [sizeName(s), phoneFileOf(j.key, s)])) })),
    tips,
    turns,
  };
  lap("plants");
  return { index, failed, plants, read, cached: jobs.length - todo.length, ms: Math.round(performance.now() - t0), phases };
}

// ---------------------------------------------------------------------------
// The seven planted faults: each laid on a frame of the game's own at the first phone size, on a page of its own, and
// shown only when the phone read finds it.

/** A button 40 px square, under the floor of 44 (harness/targets.ts `screen.phone-press`). */
export const PLANT_SMALL = "a 40 px button";
/** Words shown by a `:hover` rule alone. */
export const PLANT_HOVER = "words shown on hover alone";
/** A row of words wider than the window. */
export const PLANT_ROW = "a row wider than the window";
/** A row of words wider than the list it stands in, a list laid out to scroll down (the verifier's P4b, 2026-12-19). */
export const PLANT_ROW_LIST = "a row wider than the list that scrolls it down";
/** Words at 9 px and a 40 px button below the fold of a list laid out to scroll down (the verifier's probe, round 2). */
export const PLANT_BELOW_FOLD = "small words and a 40 px button below a list's fold";
/** A row of words cut short sideways by a panel that hides what spills (the verifier's P4d, round 2). */
export const PLANT_ROW_PANEL = "a row cut short by a panel that hides what spills";
/** A tree that remounts as the window turns. */
export const PLANT_REMOUNT = "a tree that remounts when the phone turns";

async function phonePlants(browser: Browser, url: string, query: string, f: Frame, game: string): Promise<PlantResult[]> {
  const size = PHONE[0]!;
  const out: PlantResult[] = [];
  const on = async (plant: string, lay: (page: Page) => Promise<{ readonly shown: boolean; readonly saw: readonly string[] }>) => {
    const page = await openPhonePage(browser, url, query, size);
    try {
      out.push({ plant, frame: f.id, size: `phone ${sizeName(size)}`, ...(await lay(page)), mismatches: [], on: game });
    } catch (e) {
      out.push({ plant, frame: f.id, size: `phone ${sizeName(size)}`, shown: false, saw: [e instanceof Error ? e.message.split("\n")[0]! : String(e)], mismatches: [], on: game });
    } finally {
      await page.context().close();
    }
  };
  const phoneRead = async (page: Page): Promise<PhoneRead> => {
    await twoFrames(page);
    return (await page.evaluate(collectPhone)) as PhoneRead;
  };
  await on(PLANT_SMALL, async (page) => {
    await loadPhoneFrame(page, f, size);
    await page.evaluate(() => {
      const b = document.createElement("button");
      b.setAttribute("data-control", "planted-small");
      b.textContent = "Go";
      Object.assign(b.style, { position: "fixed", left: "120px", top: "120px", width: "40px", height: "40px", minWidth: "0", minHeight: "0", padding: "0", zIndex: "2147483647" });
      (document.querySelector("[data-region=app]") ?? document.body).appendChild(b);
    });
    const p = (await phoneRead(page)).presses.find((x) => x.id === "control:planted-small");
    return { shown: p?.hit !== null && p !== undefined && Math.min(p.hit!.w, p.hit!.h) < 44, saw: [p === undefined ? "no planted button among the presses" : `planted button press area ${p.hit === null ? "none" : `${p.hit.w}x${p.hit.h}`}`] };
  });
  await on(PLANT_HOVER, async (page) => {
    await loadPhoneFrame(page, f, size);
    await page.evaluate(() => {
      const s = document.createElement("style");
      s.textContent = ".planted-hover .planted-words { display: none } .planted-hover:hover .planted-words { display: block }";
      document.head.appendChild(s);
      const d = document.createElement("div");
      d.className = "planted-hover";
      d.innerHTML = '<span>Strike</span><span class="planted-words">Deal 6 damage.</span>';
      Object.assign(d.style, { position: "fixed", left: "120px", top: "60px" });
      (document.querySelector("[data-region=app]") ?? document.body).appendChild(d);
    });
    const r = await phoneRead(page);
    const rule = r.hoverRules.find((h) => h.selector.includes("planted-hover"));
    return { shown: rule !== undefined, saw: [rule === undefined ? `no planted rule among ${r.hoverRules.length} hover rules` : `${rule.selector} shows ${rule.shows.join(", ")}, hiding ${rule.hides}`] };
  });
  await on(PLANT_ROW, async (page) => {
    await loadPhoneFrame(page, f, size);
    await page.evaluate(() => {
      const d = document.createElement("div");
      d.textContent = "A row of words drawn wider than any phone held on its side, so the page scrolls sideways.";
      Object.assign(d.style, { width: `${innerWidth + 240}px`, whiteSpace: "nowrap", fontSize: "14px" });
      document.body.appendChild(d);
    });
    const r = await phoneRead(page);
    const past = r.outside.filter((x) => x.id.startsWith("words:A row of words"));
    return { shown: r.scroll.w > r.window.w || past.length > 0, saw: [`scroll ${r.scroll.w}x${r.scroll.h} in a window ${r.window.w}x${r.window.h}; ${past.length} planted runs past the box`] };
  });
  await on(PLANT_ROW_LIST, async (page) => {
    await loadPhoneFrame(page, f, size);
    await page.evaluate(() => {
      const list = document.createElement("div");
      list.setAttribute("data-region", "planted-list");
      Object.assign(list.style, { position: "fixed", left: "100px", top: "100px", width: "300px", height: "120px", overflowY: "auto", zIndex: "2147483647", background: "white" });
      list.innerHTML = '<div style="width:340px;display:flex;justify-content:space-between;white-space:nowrap;font-size:14px"><span>Row</span><span>A planted row\'s far end</span></div><div style="height:400px">A long list.</div>';
      (document.querySelector("[data-region=app]") ?? document.body).appendChild(list);
    });
    const r = await phoneRead(page);
    const cut = r.outside.filter((x) => x.id.startsWith("words:A planted row") && x.in === "region:planted-list");
    const box = r.boxes.filter((b) => b.id === "region:planted-list" && b.axis === "x");
    return { shown: cut.length > 0 && box.length > 0, saw: [`${cut.length} planted runs cut by the list (${cut.map((c) => `${c.past} px`).join(", ") || "none"}); the list ${box.length > 0 ? `scrolls sideways by ${box[0]!.by} px` : "does not read as scrolling sideways"}`] };
  });
  await on(PLANT_BELOW_FOLD, async (page) => {
    await loadPhoneFrame(page, f, size);
    await page.evaluate(() => {
      const list = document.createElement("div");
      list.setAttribute("data-region", "planted-fold");
      Object.assign(list.style, { position: "fixed", left: "100px", top: "60px", width: "300px", height: "120px", overflowY: "auto", zIndex: "2147483647", background: "white", display: "flex", flexDirection: "column", alignItems: "flex-start" });
      list.innerHTML = '<div style="flex-shrink:0;height:400px;font-size:14px">A long list.</div><span style="flex-shrink:0;font-size:9px">Planted small print</span><button data-control="planted-below" style="flex-shrink:0;width:40px;height:40px;min-width:0;min-height:0;padding:0">Go</button>';
      (document.querySelector("[data-region=app]") ?? document.body).appendChild(list);
    });
    const r = await phoneRead(page);
    const words = r.scrolledWords.filter((w) => w.text.startsWith("Planted small print") && w.in === "region:planted-fold");
    const p = r.presses.find((x) => x.id === "control:planted-below");
    const small = p !== undefined && p.scrolls && p.hit !== null && Math.min(p.hit.w, p.hit.h) < 44;
    return { shown: words.some((w) => w.font < 11) && small, saw: [`${words.length} planted runs scrolled to (${words.map((w) => `${w.font} px`).join(", ") || "none"}); the planted button ${p === undefined ? "not among the presses" : `${p.scrolls ? "scrolled to" : "not scrolled to"}, press area ${p.hit === null ? "none" : `${p.hit.w}x${p.hit.h}`}`}`] };
  });
  await on(PLANT_ROW_PANEL, async (page) => {
    await loadPhoneFrame(page, f, size);
    await page.evaluate(() => {
      const panel = document.createElement("div");
      panel.setAttribute("data-region", "planted-panel");
      Object.assign(panel.style, { position: "fixed", left: "100px", top: "100px", width: "300px", overflow: "hidden", zIndex: "2147483647", background: "white" });
      panel.innerHTML = '<div style="width:340px;display:flex;justify-content:space-between;white-space:nowrap;font-size:14px"><span>Row</span><span>A planted panel\'s far end</span></div>';
      (document.querySelector("[data-region=app]") ?? document.body).appendChild(panel);
    });
    const r = await phoneRead(page);
    const cut = r.outside.filter((x) => x.id.startsWith("words:A planted panel") && x.in === "region:planted-panel");
    return { shown: cut.length > 0, saw: [`${cut.length} planted runs cut by the panel (${cut.map((c) => `${c.past} px`).join(", ") || "none"})`] };
  });
  await on(PLANT_REMOUNT, async (page) => {
    const t = await turnFrame(page, f, size, true);
    return { shown: !t.back.sameApp, saw: [`turned back: same app element ${t.back.sameApp}, same stage ${t.back.sameStage}, upright ask ${t.upright.ask}`] };
  });
  return out;
}
