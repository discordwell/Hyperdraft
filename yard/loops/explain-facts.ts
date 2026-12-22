// The facts step's explanation pass (the kit's GRAMMAR.md; LN473, LN496, LN528, LN536, LN537, LN617). For a game the
// shell draws, after the phone pass (loops/facts.ts), what its pages mark and what each mark does:
//
// - every frame at the desk's full size (1440 by 900): the marks read in the page (packages/shell/gfx/marks.ts
//   `collectMarks`): its words sentence by sentence with the runs a term's mark covers, the things that look like they
//   mean something and carry no mark, the symbols it draws with the anchor each stands in, the cards it shows to pick
//   from, and the spots a walk may take, each said in reach or not (`hid`, and what keeps it so); and every frame's
//   words again at each other size the run reads the desk at (the harness's SIZE_GRID, or the sizes it was given), and
//   for a game drawn in the phone form at each phone size on a touch screen (`words`, `wordSizes`);
// - the frames at rest (no moment, no staging, no Names), in order, those that show in reach a spot no frame before
//   showed (a word, a thing, a card offered, or an anchor of words with no mark, a `tip`): each walked three ways, by
//   the mouse on the desk (packages/shell/gfx/explain.ts: the hover, the right click's hold and the keys, going in, the
//   upgrades; explain-finger.ts: the way to the wiki and back, the upgrades drawn), and by a finger in Chromium and in
//   WebKit (explain-finger.ts: by tap and hold, going in, the upgrades, the way to the wiki), at the first phone size
//   for a game drawn in the phone form and else on a touch desk (1024 by 768); the words inside each explanation a walk
//   opens, at each level, and inside each wiki page it reaches, read as a page's are (marks.ts `collectMarks` "open");
// - planted faults on a frame of the game's own (PLANTS), each of which the pass must show.
//
// The sample (`SAMPLE`, said in the index as `rule`): each meaning once, a word by its term, a thing by its page, a
// card offered by its page (drawn upgraded, its own), an anchor of words with no mark by its words, on the first frame
// at rest that draws it in reach. The hover, the finger's tap or hold and the way to the wiki take every meaning, up to
// `EVERY.most` a way; the anchors with no mark, every one (a finger's tap where nothing is closing the first
// `TIPS.closes` a way); the right click's hold, going in and the upgrades take at most `SOME.each` meanings of each
// kind of thing (a word, a card, a trophy, a foe, a rule, a term drawn as a thing, a thing with no page, a card
// offered), up to `SOME.most` a way; the keys, the first frame of each kind of page.
// What the sample passes over is counted by kind in each way's `sampledOut`.
//
// Cached whole: one file by the build, the explanation walker (`EXPLAIN_WALKER`: this pass, the marks reader, the two
// walkers and the finger) and every frame's hash.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { launch } from "../packages/client/gfx/browser.ts";
import { FROZEN_PAGE } from "../packages/client/gfx/browser.ts";
import type { ExplainOpts, ExplainSpot, Kind, Spot } from "../packages/shell/gfx/explain.ts";
import { hoverShows, keysHold, nestedToWiki, rightClickHolds, rightClickShowsUpgrades, spotKey, spotsOf, wikiPages } from "../packages/shell/gfx/explain.ts";
import type { Hand, Took } from "../packages/shell/gfx/explain-finger.ts";
import { fingerNested, fingerShowsAndCloses, fingerUpgrades, heldUpgrades, innerWords, launchWebkit, openWords, pickTry, placeOf, sample, samePlace, shut, wikiAndBack } from "../packages/shell/gfx/explain-finger.ts";
import type { BehindTry, ExplainIndex, MarksFrame, MarksRead, PickTry, Sentence, SizeWords, Walk, WalkedSpot, Way, WayRead } from "../packages/shell/gfx/marks.ts";
import { MARKS_VERSION, collectMarks, symbolClashes } from "../packages/shell/gfx/marks.ts";
import { behindNow, seenPoint, still } from "../packages/shell/gfx/drive.ts";
import { finger as fingerOf } from "../packages/shell/gfx/input/finger.ts";
import { MOMENT_TAG, NAMES_TAG, STAGING_TAG, WAY_BACK, sel } from "../packages/shell/src/page.ts";
import type { PlantResult } from "./facts.ts";
import { PHONE, PHONE_DEVICE, loadPhoneFrame } from "./phone-facts.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type Size = { readonly width: number; readonly height: number };
type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };
/** A frame to read, its hash, and how the desk pass read it at 1440 by 900 (its kind of page, whether it is busy), where it did. */
export type ExplainJob = { readonly f: Frame; readonly hash: string };
export type DeskRead = { readonly kind: string | null; readonly busy: boolean; readonly over: string | null };

const sha = (...parts: readonly (string | Buffer)[]) => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p).update("\0");
  return h.digest("hex");
};
const read = (path: string) => readFileSync(new URL(path, import.meta.url));

/** Each page's title in the build's wiki file, by its id (none where it has no file). */
const wikiTitles = (page: Page): Promise<Record<string, string>> =>
  page.evaluate(async () => {
    try {
      const r = await fetch("wiki/ask.json");
      if (!r.ok) return {};
      const f = (await r.json()) as { pages?: { id: string; title?: string }[] };
      return Object.fromEntries((f.pages ?? []).map((p) => [p.id, p.title ?? ""]));
    } catch {
      return {};
    }
  });

/** What decides the explanation pass's read: this pass, the marks reader, the two walkers and the finger. */
export const EXPLAIN_WALKER = sha(String(MARKS_VERSION), read("./explain-facts.ts"), read("../packages/shell/gfx/marks.ts"), read("../packages/shell/gfx/explain.ts"), read("../packages/shell/gfx/explain-finger.ts"), read("../packages/shell/gfx/input/finger.ts")).slice(0, 12);

/** The desk's full size, where the marks are read and the mouse walks. */
export const DESK: Size = { width: 1440, height: 900 };
/** A touch desk, where a finger walks a game drawn in the desk form alone. */
export const TOUCH_DESK: Size = { width: 1024, height: 768 };

/** The walks that take every meaning (the hover, the finger's tap or hold, the way to the wiki): up to `most` a way. */
export const EVERY = { each: Number.POSITIVE_INFINITY, most: 60 } as const;
/** The walks that take a sample (the right click's hold, going in, the upgrades): `each` of a kind of thing, `most` a way. */
export const SOME = { each: 3, most: 30 } as const;
/** The cards offered whose upgrades are read: every one, up to `most` a way. */
export const PICKS = { each: 24, most: 24 } as const;
/**
 * The anchors of words with no mark, each shown by a hover and a tap: every one. A finger's tap where nothing is closes
 * the first `closes` of them a way (the rest close by Escape): the close is the shell's chain's, the same for each.
 * Regression (harness-words verify r2): at most 40 a way were walked, so on beast 132 of its 172 were never shown, and
 * a dead tooltip on any of them gave no fault.
 */
export const TIPS = { each: Number.POSITIVE_INFINITY, most: Number.POSITIVE_INFINITY, closes: 3 } as const;

export const SAMPLE_RULE = `each meaning once (a word by its term, a thing by its page, a card offered by its page and whether it is drawn upgraded, an anchor of words with no mark by its words), on the first frame at rest that draws it in reach; the hover, a finger's tap or hold and the way to the wiki on every meaning, up to ${EVERY.most} a way; the anchors with no mark by a hover and a finger's tap, every one, a finger's tap where nothing is closing the first ${TIPS.closes} a way; the words inside each explanation a walk opens and each wiki page it reaches; the right click's hold, going in, and a finger's going in on at most ${SOME.each} meanings of each kind of thing (a word, a card, a trophy, a foe, a rule, a term drawn as a thing, a thing with no page, a card offered), up to ${SOME.most} a way; the upgrades on every card offered, up to ${PICKS.most} a way; the keys on the first frame of each kind of page`;

/** Frames no walk takes: a layer held mid-play or a page drawn with Names on. The intro is walked (its words are the game's). */
const MID = (t: string): boolean => t === STAGING_TAG || t.startsWith(`${MOMENT_TAG}:`) || t.startsWith(`${NAMES_TAG}:`);

/** A page at `size` (a touch screen where `touch` says), the frozen page opened, ready. */
async function openAt(browser: Browser, url: string, query: string, size: Size, touch: { readonly scale: number; readonly mobile: boolean } | null): Promise<Page> {
  const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, ...(touch === null ? {} : { deviceScaleFactor: touch.scale, isMobile: touch.mobile, hasTouch: true }) });
  const page = await ctx.newPage();
  await page.goto(`${url}${FROZEN_PAGE}${query}`);
  await page.evaluate("window.__yard.ready()");
  return page;
}

const sizeName = (s: Size): string => `${s.width}x${s.height}`;

/**
 * The sizes a frame's words at rest are read at besides the desk's full size: each other desk size the run reads
 * (`desk`), and for a game drawn in the phone form each phone size, on a touch screen. Words alone, no walk: a surface
 * may mark a term at one size and draw it plain at another. Regression (harness-words verify r3, its plant K5): Draw
 * drawn plain at rest on a desk under 1300 px wide passed, the words read at 1440 by 900 and at the first phone size alone.
 */
export function wordSizes(desk: readonly Size[], form: "phone" | "desk"): { readonly size: Size; readonly form: "desk" | "phone" }[] {
  return [...desk.filter((s) => sizeName(s) !== sizeName(DESK)).map((size) => ({ size, form: "desk" as const })), ...(form === "phone" ? PHONE.map((size) => ({ size, form: "phone" as const })) : [])];
}
const errLine = (e: unknown): string => (e instanceof Error ? (e.message.split("\n")[0] ?? "") : String(e));

/**
 * The frames the ways walk: at rest, in order, each showing in reach a spot no frame before it showed (by the desk's
 * marks; one drawn out of reach, `hid`, claims no frame: no walk can take it there), and the first of each kind of page
 * that draws cards behind a control (`behind`: how many legal actions it draws behind one, a click's `via`), so each way
 * in is pressed and left once.
 */
export function walkFrames<J extends ExplainJob>(jobs: readonly J[], marks: (j: J) => MarksRead | null, desk: (j: J) => DeskRead | null, behind: (j: J) => number = () => 0): J[] {
  const seen = new Set<string>();
  const behindKinds = new Set<string>();
  const out: J[] = [];
  for (const j of jobs) {
    if (j.f.tags.some(MID)) continue;
    const d = desk(j);
    if (d !== null && d.busy) continue;
    const m = marks(j);
    if (m === null) continue;
    const fresh = m.spots.filter((s) => s.hid !== true && !seen.has(s.key));
    const kind = d?.kind ?? "";
    const way = behind(j) > 0 && !behindKinds.has(kind);
    if (fresh.length === 0 && !way) continue;
    for (const s of fresh) seen.add(s.key);
    if (behind(j) > 0) behindKinds.add(kind);
    out.push(j);
  }
  return out;
}

/** One way's walk state across the frames: each walk's spots seen, the sample's counts, and the records. */
class WayWalk {
  readonly spots: WalkedSpot[] = [];
  readonly picks: PickTry[] = [];
  readonly behind: BehindTry[] = [];
  readonly frames: string[] = [];
  readonly failed: string[] = [];
  readonly out: Record<string, number> = {};
  private readonly seen = new Map<Walk, Set<string>>();
  private readonly taken = new Map<Walk, Map<string, number>>();
  /** The sentences read inside what the walks opened, each once a way. */
  private readonly said = new Set<string>();
  readonly pickedKinds = new Set<string>();
  readonly keyKinds = new Set<string>();
  /** The anchors of words with no mark a finger has closed by a tap where nothing is. */
  tipCloses = 0;
  readonly way: Way;
  readonly size: Size;
  constructor(way: Way, size: Size) {
    this.way = way;
    this.size = size;
  }

  seenOf(w: Walk): Set<string> {
    let s = this.seen.get(w);
    if (s === undefined) this.seen.set(w, (s = new Set()));
    return s;
  }

  /** The spots of `kinds` a walk takes on the page now, by its sample. */
  async take(page: Page, w: Walk, kinds: readonly Kind[], by: { readonly each: number; readonly most: number }): Promise<Spot[]> {
    let t = this.taken.get(w);
    if (t === undefined) this.taken.set(w, (t = new Map()));
    const out: Record<string, number> = {};
    const got = await sample(page, kinds, { seen: this.seenOf(w), taken: t, each: by.each, most: by.most, out });
    for (const [k, n] of Object.entries(out)) this.out[`${w} ${k}`] = (this.out[`${w} ${k}`] ?? 0) + n;
    return got;
  }

  /** The `seen` a walker of explain.ts is given so that it takes exactly `chosen`: every other spot in sight passed over. */
  async only(page: Page, w: Walk, kinds: readonly Kind[], chosen: readonly Spot[]): Promise<Set<string>> {
    const pass = new Set(this.seenOf(w));
    const keep = new Set(chosen.map((s) => spotKey(s)));
    for (const k of kinds) for (const s of await spotsOf(page, k, 200, pass)) if (!keep.has(spotKey(s))) pass.add(spotKey(s));
    return pass;
  }

  record(frame: string, w: Walk, t: Took): void {
    this.seenOf(w).add(spotKey(t.spot));
    const words = (t.words ?? []).filter((s) => {
      const k = `${s.within ?? ""}\u0000${s.explains ?? ""}\u0000${s.text}`;
      if (this.said.has(k)) return false;
      this.said.add(k);
      return true;
    });
    this.spots.push({ frame, walk: w, spot: t.spot, faults: t.faults, ...(t.inner === undefined ? {} : { inner: t.inner }), ...(t.upgrades === undefined ? {} : { upgrades: t.upgrades }), ...(words.length === 0 ? {} : { words }) });
  }

  read(blind: string | null): WayRead {
    return { way: this.way, size: sizeName(this.size), frames: this.frames, spots: this.spots, picks: this.picks, behind: this.behind, sampledOut: this.out, blind, failed: this.failed };
  }
}

/** A reader of the words inside what a walk of explain.ts opens (its `opened`), kept by spot until the walk tells it (`of`). */
function readOpen(page: Page): { readonly opened: (spot: ExplainSpot) => Promise<void>; readonly of: (spot: ExplainSpot) => readonly Sentence[] } {
  const got = new Map<string, Sentence[]>();
  return {
    opened: async (spot) => {
      const k = spotKey(spot);
      got.set(k, await openWords(page, got.get(k) ?? []));
    },
    of: (spot) => got.get(spotKey(spot)) ?? [],
  };
}

/** Loads a frame again where the game has moved since it was loaded (a walk that acted, which its faults say). */
async function again(page: Page, f: Frame, size: Size, at: Awaited<ReturnType<typeof placeOf>>): Promise<void> {
  await shut(page);
  if (!samePlace(at, await placeOf(page))) await loadPhoneFrame(page, f, size);
}

/** The mouse's walks on one frame, loaded. */
async function mouseFrame(page: Page, w: WayWalk, f: Frame, kind: string, pages: ReadonlySet<string>): Promise<void> {
  const size = w.size;
  const at = await placeOf(page);
  const run = async (walk: Walk, kinds: readonly Kind[], by: { readonly each: number; readonly most: number }, go: (o: ExplainOpts, chosen: readonly Spot[]) => Promise<unknown>) => {
    const chosen = await w.take(page, walk, kinds, by);
    if (chosen.length === 0) return;
    const seen = await w.only(page, walk, kinds, chosen);
    const read = readOpen(page);
    await go({ seen, limit: 200, opened: read.opened, walked: (spot, faults) => w.record(f.id, walk, { spot, faults, words: read.of(spot) }) }, chosen);
    await again(page, f, size, at);
  };
  await run("show", ["word", "thing"], EVERY, (o) => hoverShows(page, o));
  // The anchors of words with no mark: a hover still shows their words (LN496), and a click opens nothing and plays nothing.
  await run("tip", ["tip"], TIPS, (o) => hoverShows(page, { ...o, kinds: ["tip"] }));
  // The way to the wiki: its own spots, walked by explain-finger.ts.
  {
    const chosen = await w.take(page, "wiki", ["word", "thing"], EVERY);
    if (chosen.length > 0) await wikiAndBack(page, { kind: "mouse" }, chosen, pages, (t) => w.record(f.id, "wiki", t));
    await again(page, f, size, at);
  }
  await run("hold", ["word", "thing", "pick"], SOME, (o) => rightClickHolds(page, o));
  if (!w.keyKinds.has(kind)) {
    w.keyKinds.add(kind);
    const faults = await keysHold(page);
    w.spots.push({ frame: f.id, walk: "keys", spot: { kind: "thing", name: `the keys on the ${kind} page`, page: null, alone: false }, faults });
    await again(page, f, size, at);
  }
  // Going in: the words inside each held explanation counted first, so a game with none is said, not passed silently.
  {
    const chosen = await w.take(page, "nested", ["thing", "word", "pick"], SOME);
    if (chosen.length > 0) {
      const inner = new Map<string, number>();
      for (const s of chosen) inner.set(spotKey(s), await innerWords(page, s));
      const seen = await w.only(page, "nested", ["thing", "word", "pick"], chosen);
      const read = readOpen(page);
      await nestedToWiki(page, { seen, limit: 200, opened: read.opened, walked: (spot, faults) => w.record(f.id, "nested", { spot, faults, inner: inner.get(spotKey(spot)) ?? 0, words: read.of(spot) }) });
      await again(page, f, size, at);
    }
  }
  // The upgrades: the walker's rule 7, then what each held card draws, for the pack to be held to it.
  {
    const chosen = await w.take(page, "upgrades", ["pick"], PICKS);
    if (chosen.length > 0) {
      const drawn = new Map<string, Took["upgrades"]>();
      for (const s of chosen) {
        const got = await heldUpgrades(page, { kind: "mouse" }, s);
        if (got.drawn !== null) drawn.set(spotKey(s), got.drawn);
      }
      await again(page, f, size, at);
      const seen = await w.only(page, "upgrades", ["pick"], chosen);
      await rightClickShowsUpgrades(page, { seen, limit: 200, upgrades: true, walked: (spot, faults) => w.record(f.id, "upgrades", { spot, faults, ...(drawn.get(spotKey(spot)) === undefined ? {} : { upgrades: drawn.get(spotKey(spot))! }) }) });
      await again(page, f, size, at);
    }
  }
  await pickOnce(page, w, f, kind, { kind: "mouse" });
  await behindVia(page, w, f, { kind: "mouse" }, async (label) => {
    const chosen = await w.take(page, "upgrades", ["pick"], PICKS);
    if (chosen.length === 0) return;
    const drawn = new Map<string, Took["upgrades"]>();
    for (const s of chosen) {
      const got = await heldUpgrades(page, { kind: "mouse" }, s);
      if (got.drawn !== null) drawn.set(spotKey(s), got.drawn);
    }
    const seen = await w.only(page, "upgrades", ["pick"], chosen);
    await rightClickShowsUpgrades(page, { seen, limit: 200, upgrades: true, walked: (spot, faults) => w.record(label, "upgrades", { spot, faults, ...(drawn.get(spotKey(spot)) === undefined ? {} : { upgrades: drawn.get(spotKey(spot))! }) }) });
  });
}

/**
 * The cards offered behind a control (a click's `via`, page.ts; LN539: a removal's deck shows on a press of its offer):
 * for each way in the page draws now, its controls pressed in turn (a click, or a finger's tap), the cards it opens
 * walked for their upgrades (`walk`, told the frame's label, "<frame> behind <controls>"), and the way left by its way
 * back (`[data-control="back"]`), a press of each drawn, as a player backs out. Where the game is not where it was after
 * (a way back that acted, or none), the frame is loaded again: the way back is the behind proof's to hold
 * (gfx/drive.ts `backOut`).
 */
async function behindVia(page: Page, w: WayWalk, f: Frame, hand: Hand, walk: (label: string) => Promise<void>): Promise<void> {
  const ways = new Map<string, readonly string[]>();
  for (const b of await behindNow(page)) ways.set(b.via.join("\u0000"), b.via);
  const push = async (s: string): Promise<boolean> => {
    const p = await seenPoint(page, s);
    if (p === null) return false;
    if (hand.kind === "mouse") await page.mouse.click(p.x, p.y);
    else {
      const fg = await fingerOf(page, hand.browser);
      await fg.down(p);
      await fg.up();
    }
    await still(page).catch(() => undefined);
    await page.waitForTimeout(150);
    return true;
  };
  for (const via of ways.values()) {
    const before = await placeOf(page);
    let open = true;
    for (const s of via) if (open) open = await push(s);
    const opened = open ? (await spotsOf(page, "pick", 200)).length : 0;
    if (open) await walk(`${f.id} behind ${via.join(", then ")}`);
    await shut(page);
    for (let n = 0; n <= via.length && (await push(sel.control(WAY_BACK))); n++);
    const back = samePlace(before, await placeOf(page));
    w.behind.push({ frame: f.id, via, opened, back });
    if (!back) await loadPhoneFrame(page, f, w.size);
  }
}

/** A plain click or tap on a card offered, once a kind of page: it still picks. The frame is loaded again after. */
async function pickOnce(page: Page, w: WayWalk, f: Frame, kind: string, hand: Hand): Promise<void> {
  if (w.pickedKinds.has(kind) || (await spotsOf(page, "pick", 1)).length === 0) return;
  w.pickedKinds.add(kind);
  const got = await pickTry(page, hand);
  if (got !== null) w.picks.push({ frame: f.id, kind, card: got.card, picked: got.picked });
  await loadPhoneFrame(page, f, w.size);
}

/** A finger's walks on one frame, loaded. */
async function fingerFrame(page: Page, w: WayWalk, browser: string, f: Frame, kind: string, pages: ReadonlySet<string>): Promise<void> {
  const at = await placeOf(page);
  const shows = await w.take(page, "show", ["word", "thing", "pick"], EVERY);
  if (shows.length > 0) await fingerShowsAndCloses(page, browser, shows, (t, walk) => w.record(f.id, walk, t));
  await again(page, f, w.size, at);
  // The anchors of words with no mark: a tap shows their words, and a tap where nothing is closes them.
  const tips = await w.take(page, "tip", ["tip"], TIPS);
  if (tips.length > 0) await fingerShowsAndCloses(page, browser, tips, (t, walk) => w.record(f.id, walk === "show" ? "tip" : "hold", t), () => w.tipCloses++ < TIPS.closes);
  await again(page, f, w.size, at);
  const wiki = await w.take(page, "wiki", ["word", "thing"], EVERY);
  if (wiki.length > 0) await wikiAndBack(page, { kind: "finger", browser }, wiki, pages, (t) => w.record(f.id, "wiki", t));
  await again(page, f, w.size, at);
  const nested = await w.take(page, "nested", ["thing", "word", "pick"], SOME);
  if (nested.length > 0) await fingerNested(page, browser, nested, pages, (t) => w.record(f.id, "nested", t));
  await again(page, f, w.size, at);
  const ups = await w.take(page, "upgrades", ["pick"], PICKS);
  if (ups.length > 0) await fingerUpgrades(page, browser, ups, true, (t) => w.record(f.id, "upgrades", t));
  await again(page, f, w.size, at);
  await pickOnce(page, w, f, kind, { kind: "finger", browser });
  await behindVia(page, w, f, { kind: "finger", browser }, async (label) => {
    const chosen = await w.take(page, "upgrades", ["pick"], PICKS);
    if (chosen.length > 0) await fingerUpgrades(page, browser, chosen, true, (t) => w.record(label, "upgrades", t));
  });
}

export type ExplainPass = {
  readonly index: ExplainIndex;
  readonly failed: readonly string[];
  readonly plants: readonly PlantResult[];
  /** The plants not laid for want of what they need on this game, each with why. */
  readonly notLaid: readonly string[];
  readonly ms: number;
  readonly phases: Readonly<Record<string, number>>;
  readonly cached: boolean;
};

/**
 * The explanation pass over a game's frames, on pages of `browser` (Chromium, with WebKit launched for its finger) at
 * `url`. `form`: the form the phone pass found on a phone. `desk` reads a frame's desk facts at 1440 by 900. `sizes`:
 * the desk sizes the run reads, its words read at each (`wordSizes`).
 */
export async function explainPass(o: { readonly browser: Browser; readonly url: string; readonly query: string; readonly dir: string; readonly build: string; readonly jobs: readonly ExplainJob[]; readonly force: boolean; readonly workers: number; readonly plants: boolean; readonly game: string; readonly form: "phone" | "desk"; readonly sizes: readonly Size[]; readonly desk: (j: ExplainJob) => DeskRead | null }): Promise<ExplainPass> {
  const t0 = performance.now();
  const phases: Record<string, number> = {};
  let lapAt = t0;
  const lap = (name: string) => {
    const now = performance.now();
    phases[name] = Math.round(now - lapAt);
    lapAt = now;
  };
  const atSizes = wordSizes(o.sizes, o.form);
  const cache = `${o.dir}explain-${sha(o.build, EXPLAIN_WALKER, String(o.plants), o.form, atSizes.map((a) => `${a.form} ${sizeName(a.size)}`).join(","), ...o.jobs.map((j) => j.hash)).slice(0, 16)}.json`;
  if (!o.force && existsSync(cache)) {
    const got = JSON.parse(readFileSync(cache, "utf8")) as { readonly index: ExplainIndex; readonly plants: readonly PlantResult[]; readonly notLaid: readonly string[]; readonly failed: readonly string[] };
    return { ...got, ms: Math.round(performance.now() - t0), phases, cached: true };
  }
  const failed: string[] = [];

  // The marks of every frame at the desk's full size, on `workers` pages.
  const marks = new Map<string, MarksRead>();
  const kinds = new Map<string, string | null>();
  const behind = new Map<string, number>();
  const pagesRead = await Promise.all(Array.from({ length: Math.max(1, Math.min(o.workers, o.jobs.length)) }, () => openAt(o.browser, o.url, o.query, DESK, null)));
  const pages = await wikiPages(pagesRead[0]!);
  const titles = await wikiTitles(pagesRead[0]!);
  let next = 0;
  await Promise.all(
    pagesRead.map(async (page) => {
      for (let i = next++; i < o.jobs.length; i = next++) {
        const j = o.jobs[i]!;
        try {
          await loadPhoneFrame(page, j.f, DESK);
          marks.set(j.f.id, (await page.evaluate(collectMarks)) as MarksRead);
          behind.set(j.f.id, (await behindNow(page)).length);
          kinds.set(j.f.id, await page.evaluate(() => document.body.getAttribute("data-page-kind")));
        } catch (e) {
          failed.push(`${j.f.id} @${sizeName(DESK)} marks: ${errLine(e)}`);
        }
      }
    }),
  );
  await Promise.all(pagesRead.map((p) => p.context().close()));
  lap("marks");

  // Every frame's words at rest again at each other size (`wordSizes`), on `workers` pages a size, each size its own phase.
  // Regressions (harness-words verify r2 and r3, their plants K3 and K5): a term marked at 1440 by 900 and drawn plain
  // in the phone form, or on a desk under 1300 px wide, passed.
  const words: SizeWords[] = [];
  for (const at of atSizes) {
    const said = new Map<string, readonly Sentence[]>();
    const touch = at.form === "phone" ? { scale: PHONE_DEVICE.scale, mobile: true } : null;
    const pagesAt = await Promise.all(Array.from({ length: Math.max(1, Math.min(o.workers, o.jobs.length)) }, () => openAt(o.browser, o.url, o.query, at.size, touch)));
    let k = 0;
    await Promise.all(
      pagesAt.map(async (page) => {
        for (let i = k++; i < o.jobs.length; i = k++) {
          const j = o.jobs[i]!;
          try {
            await loadPhoneFrame(page, j.f, at.size);
            said.set(j.f.id, ((await page.evaluate(collectMarks, "words")) as MarksRead).sentences);
          } catch (e) {
            failed.push(`${j.f.id} @${sizeName(at.size)} words: ${errLine(e)}`);
          }
        }
      }),
    );
    await Promise.all(pagesAt.map((p) => p.context().close()));
    words.push({ size: sizeName(at.size), form: at.form, frames: o.jobs.flatMap((j) => (said.has(j.f.id) ? [{ frame: j.f.id, sentences: said.get(j.f.id)! }] : [])) });
    lap(`words ${at.form} ${sizeName(at.size)}`);
  }
  const frames: MarksFrame[] = o.jobs.flatMap((j) => {
    const m = marks.get(j.f.id);
    return m === undefined ? [] : [{ frame: j.f.id, kind: o.desk(j)?.kind ?? kinds.get(j.f.id) ?? null, tags: j.f.tags, marks: m, behind: behind.get(j.f.id) ?? 0 }];
  });
  const walk = walkFrames(o.jobs, (j) => marks.get(j.f.id) ?? null, o.desk, (j) => behind.get(j.f.id) ?? 0);
  const kindOf = (j: ExplainJob) => o.desk(j)?.kind ?? kinds.get(j.f.id) ?? "-";

  // The mouse on the desk.
  const mouse = new WayWalk("mouse", DESK);
  {
    const page = await openAt(o.browser, o.url, o.query, DESK, null);
    try {
      for (const j of walk) {
        try {
          await loadPhoneFrame(page, j.f, DESK);
          mouse.frames.push(j.f.id);
          await mouseFrame(page, mouse, j.f, kindOf(j), pages);
        } catch (e) {
          mouse.failed.push(`${j.f.id} @${sizeName(DESK)} mouse: ${errLine(e)}`);
        }
      }
    } finally {
      await page.context().close();
    }
  }
  lap("mouse");

  // A finger, in Chromium and in WebKit.
  const fingerSize = o.form === "phone" ? PHONE[0]! : TOUCH_DESK;
  const touch = o.form === "phone" ? { scale: PHONE_DEVICE.scale, mobile: true } : { scale: 2, mobile: true };
  const fingerWay = async (way: Way, browser: Browser | null, why: string | null): Promise<WayRead> => {
    const w = new WayWalk(way, fingerSize);
    if (browser === null) return w.read(why ?? "no browser");
    const name = browser.browserType().name();
    const page = await openAt(browser, o.url, o.query, fingerSize, touch);
    try {
      for (const j of walk) {
        try {
          await loadPhoneFrame(page, j.f, fingerSize);
          w.frames.push(j.f.id);
          await fingerFrame(page, w, name, j.f, kindOf(j), pages);
        } catch (e) {
          w.failed.push(`${j.f.id} @${sizeName(fingerSize)} ${way}: ${errLine(e)}`);
        }
      }
    } finally {
      await page.context().close();
    }
    return w.read(null);
  };
  const chromium = await fingerWay("finger-chromium", o.browser, null);
  lap("finger-chromium");
  let wk: Browser | null = null;
  let wkWhy: string | null = null;
  try {
    wk = await launchWebkit();
  } catch (e) {
    wkWhy = `WebKit would not start: ${errLine(e)}`;
  }
  let webkitRead: WayRead;
  try {
    webkitRead = await fingerWay("finger-webkit", wk, wkWhy);
  } finally {
    await wk?.close();
  }
  lap("finger-webkit");

  const ways = [mouse.read(null), chromium, webkitRead];
  for (const w of ways) failed.push(...w.failed);
  const plantFrame = walk[0]?.f ?? null;
  const pickFrame = walk.find((j) => (marks.get(j.f.id)?.spots ?? []).some((s) => s.kind === "pick"))?.f ?? null;
  // Where an action moves the game: a fight (the intro's actions wait behind it, so a closing click that acts there moves nothing).
  const actFrame = walk.find((j) => (o.desk(j)?.kind ?? kinds.get(j.f.id)) === "fight" && !j.f.tags.some((t) => t.startsWith("intro") || t.startsWith("scene")))?.f ?? plantFrame;
  const laid = o.plants && plantFrame !== null ? await explainPlants(o.browser, o.url, o.query, plantFrame, pickFrame, actFrame ?? plantFrame, pages, o.game) : { plants: [], notLaid: o.plants ? ["every plant (no frame at rest to lay one on)"] : [] };
  const plants = laid.plants;
  const notLaid = laid.notLaid;
  lap("plants");
  const index: ExplainIndex = { walker: EXPLAIN_WALKER, form: o.form, desk: sizeName(DESK), rule: SAMPLE_RULE, frames, ways, pages: [...pages], titles, ...(words.length === 0 ? {} : { words }), ms: Math.round(performance.now() - t0) };
  writeFileSync(cache, JSON.stringify({ index, plants, notLaid, failed }));
  return { index, failed, plants, notLaid, ms: index.ms, phases, cached: false };
}

// ---------------------------------------------------------------------------
// The planted faults: each laid on a frame of the game's own at the desk's full size (the upgrades' on a frame that
// offers cards, by a finger in Chromium), on a page of its own, and shown only when the pass's own read finds it. A
// plant that needs what the game does not draw (a card offered, a page in the wiki file, a legal action) is not laid,
// and says so.

export const PLANT_PLAIN = "a sentence drawn plain";
export const PLANT_POPOUT_OFF = "a term with its popout off";
export const PLANT_DEAD_CLICK = "a thing whose click opens nothing";
export const PLANT_CHIP = "an unmarked chip";
export const PLANT_HOLD_LOST = "an explanation that closes when the pointer leaves its anchor";
export const PLANT_CLOSE_ACTS = "a closing click that plays a card";
export const PLANT_NO_UPGRADES = "an offer whose right click shows nothing";
export const PLANT_HOLD_PICKS = "a hold that picks the card";
export const PLANT_TWO_GLYPHS = "a term drawn with two glyphs on two pages";
export const PLANT_ONE_GLYPH = "one glyph on a card kind and on a foe's intent";

/** Laid in the app: a node it does not own, at the window's left, over the page. */
const LAY = `position:fixed;left:24px;z-index:2147483646;background:#fff;color:#000;font-size:16px;padding:6px`;

async function explainPlants(browser: Browser, url: string, query: string, f: Frame, pickF: Frame | null, actF: Frame, pages: ReadonlySet<string>, game: string): Promise<{ readonly plants: PlantResult[]; readonly notLaid: string[] }> {
  const out: PlantResult[] = [];
  const notLaid: string[] = [];
  const on = async (plant: string, frame: Frame, lay: (page: Page) => Promise<{ readonly shown: boolean; readonly saw: readonly string[] } | null>, touch = false) => {
    const size = touch ? TOUCH_DESK : DESK;
    const page = await openAt(browser, url, query, size, touch ? { scale: 2, mobile: true } : null);
    try {
      await loadPhoneFrame(page, frame, size);
      const got = await lay(page);
      if (got !== null) out.push({ plant, frame: frame.id, size: `explain ${sizeName(size)}`, ...got, mismatches: [], on: game });
      else notLaid.push(`${plant} (what it needs is not on ${frame.id})`);
    } catch (e) {
      out.push({ plant, frame: frame.id, size: `explain ${sizeName(size)}`, shown: false, saw: [errLine(e)], mismatches: [], on: game });
    } finally {
      await page.context().close();
    }
  };
  const append = (page: Page, html: string, top: number) =>
    page.evaluate(
      ({ html, style }) => {
        const d = document.createElement("div");
        d.setAttribute("data-planted", "");
        d.setAttribute("style", style);
        d.innerHTML = html;
        (document.querySelector("[data-region=app]") ?? document.body).appendChild(d);
      },
      { html, style: `${LAY};top:${top}px` },
    );
  const only = async (page: Page, kind: Kind, match: (s: Spot) => boolean): Promise<Set<string>> => {
    const pass = new Set<string>();
    for (const s of await spotsOf(page, kind, 200)) if (!match(s)) pass.add(spotKey(s));
    for (const k of ["word", "thing", "pick"] as const) if (k !== kind) for (const s of await spotsOf(page, k, 200)) pass.add(spotKey(s));
    return pass;
  };

  await on(PLANT_PLAIN, f, async (page) => {
    await append(page, '<p>Planted words drawn plain.</p><p>Planted <span data-term="planted-mark">mark</span> words.</p>', 80);
    const m = (await page.evaluate(collectMarks)) as MarksRead;
    const plain = m.sentences.find((s) => s.text === "Planted words drawn plain.");
    const marked = m.sentences.find((s) => s.text === "Planted mark words.");
    const mark = marked?.marks.find((r) => r.term === "planted-mark");
    return { shown: plain !== undefined && plain.marks.length === 0 && mark !== undefined && marked!.text.slice(mark.from, mark.to) === "mark", saw: [`the plain sentence ${plain === undefined ? "not read" : `read with ${plain.marks.length} marks`}; the marked one ${mark === undefined ? "read with no mark" : `read with "${marked!.text.slice(mark.from, mark.to)}" marked`}`] };
  });
  await on(PLANT_POPOUT_OFF, f, async (page) => {
    // A term's mark with nothing behind it: no handler opens its popout.
    await append(page, '<span data-term="planted-term" data-tip="Planted term">Planted term</span>', 80);
    const faults = await hoverShows(page, { seen: await only(page, "word", (s) => s.page === "t:planted-term"), limit: 200 });
    const hit = faults.filter((x) => x.rule === 1 && x.at.includes("Planted term"));
    return { shown: hit.length > 0, saw: [hit.length > 0 ? hit[0]!.what : `the hover walk found ${faults.length} faults, none on the planted term`] };
  });
  const page0 = [...pages][0];
  if (page0 !== undefined)
    await on(PLANT_DEAD_CLICK, f, async (page) => {
      await append(page, `<span data-thing="${page0}" data-tip="Planted thing">Planted thing</span>`, 80);
      const faults = await hoverShows(page, { seen: await only(page, "thing", (s) => s.name === "Planted thing"), limit: 200 });
      const hit = faults.filter((x) => x.rule === 6 && x.at.includes("Planted thing"));
      return { shown: hit.length > 0, saw: [hit.length > 0 ? hit[0]!.what : `the hover walk found ${faults.length} faults, none a click on the planted thing`] };
    });
  else notLaid.push(`${PLANT_DEAD_CLICK} (the build's wiki file holds no page for it to name)`);
  await on(PLANT_CHIP, f, async (page) => {
    await append(page, '<span class="planted-chip"><svg data-glyph="planted-chip" viewBox="0 0 10 10" width="20" height="20"><circle cx="5" cy="5" r="4"/></svg>3</span>', 80);
    const m = (await page.evaluate(collectMarks)) as MarksRead;
    const hit = m.unmarked.find((u) => u.what === "glyph" && u.name === "planted-chip");
    return { shown: hit !== undefined, saw: [hit === undefined ? `the census counted ${m.unmarked.length} unmarked things, not the planted chip` : "the census counted the planted chip's glyph"] };
  });
  await on(PLANT_HOLD_LOST, f, async (page) => {
    const spot = (await spotsOf(page, "thing", 1))[0] ?? (await spotsOf(page, "word", 1))[0];
    if (spot === undefined) return null;
    // As the pointer leaves the explanation's anchor, the hold lets go.
    await page.evaluate(() =>
      document.addEventListener(
        "pointermove",
        (e) => {
          for (const x of document.querySelectorAll("[data-explain]")) if (!x.contains(e.target as Node)) x.setAttribute("data-pinned", "false");
        },
        true,
      ),
    );
    const faults = await rightClickHolds(page, { seen: await only(page, spot.kind, (s) => spotKey(s) === spotKey(spot)), limit: 200 });
    const hit = faults.filter((x) => x.rule === 2 && /closed as the mouse/.test(x.what));
    return { shown: hit.length > 0, saw: [hit.length > 0 ? `${hit[0]!.at}: ${hit[0]!.what}` : `the hold walk found ${faults.length} faults, none a hold let go`] };
  });
  await on(PLANT_CLOSE_ACTS, actF, async (page) => {
    const spot = (await spotsOf(page, "thing", 1))[0] ?? (await spotsOf(page, "word", 1))[0];
    const legal = await page.evaluate(() => (window as unknown as { __yard: { legal(): readonly { key: string }[] } }).__yard.legal().length);
    if (spot === undefined || legal === 0) return null;
    // A press outside an open chain plays the first legal action as well as closing it.
    await page.evaluate(() =>
      document.addEventListener(
        "pointerdown",
        (e) => {
          const y = (window as unknown as { __yard: { legal(): readonly { key: string }[]; act(k: string): Promise<unknown> } }).__yard;
          const open = document.querySelector("[data-explain]");
          if (open !== null && !open.contains(e.target as Node) && y.legal()[0] !== undefined) void y.act(y.legal()[0]!.key);
        },
        true,
      ),
    );
    const faults = await rightClickHolds(page, { seen: await only(page, spot.kind, (s) => spotKey(s) === spotKey(spot)), limit: 200 });
    const hit = faults.filter((x) => x.rule === 5 && /did more than close/.test(x.what));
    return { shown: hit.length > 0, saw: [hit.length > 0 ? `${hit[0]!.at}: ${hit[0]!.what}` : `the hold walk found ${faults.length} faults, none a closing click that acted`] };
  });
  if (pickF !== null) {
    await on(PLANT_NO_UPGRADES, pickF, async (page) => {
      // The card offered replaced by a copy with nothing behind it: its right click holds nothing.
      await page.evaluate(() => {
        const el = document.querySelector("[data-pick]");
        el?.replaceWith(el.cloneNode(true));
      });
      const faults = await rightClickShowsUpgrades(page, { limit: 1 });
      const hit = faults.filter((x) => x.rule === 7);
      return { shown: hit.length > 0, saw: [hit.length > 0 ? `${hit[0]!.at}: ${hit[0]!.what}` : "the upgrades walk found no fault on the copied card"] };
    });
    await on(
      PLANT_HOLD_PICKS,
      pickF,
      async (page) => {
        const legal = await page.evaluate(() => (window as unknown as { __yard: { legal(): readonly { key: string }[] } }).__yard.legal().length);
        if (legal === 0) return null;
        // A press held on a card offered plays the first legal action as it lifts.
        await page.evaluate(() => {
          let down = 0;
          document.addEventListener("pointerdown", () => void (down = performance.now()), true);
          document.addEventListener(
            "pointerup",
            (e) => {
              const y = (window as unknown as { __yard: { legal(): readonly { key: string }[]; act(k: string): Promise<unknown> } }).__yard;
              if (performance.now() - down > 400 && (e.target as Element).closest("[data-pick]") !== null && y.legal()[0] !== undefined) void y.act(y.legal()[0]!.key);
            },
            true,
          );
        });
        const spots = await spotsOf(page, "pick", 1);
        const faults: string[] = [];
        await fingerUpgrades(page, browser.browserType().name(), spots, true, (t) => faults.push(...t.faults.filter((x) => x.code === "screen.upgrades-hold-picks").map((x) => `${x.at}: ${x.what}`)));
        return { shown: faults.length > 0, saw: [faults[0] ?? "the finger's upgrades walk found no hold that picked"] };
      },
      true,
    );
  } else for (const plant of [PLANT_NO_UPGRADES, PLANT_HOLD_PICKS]) notLaid.push(`${plant} (no frame at rest offers a card)`);
  await on(PLANT_TWO_GLYPHS, f, async (page) => {
    await append(page, '<span data-term="planted-sym"><svg data-glyph="planted-a" viewBox="0 0 10 10" width="20" height="20"><circle cx="5" cy="5" r="4"/></svg>A</span>', 80);
    const one = (await page.evaluate(collectMarks)) as MarksRead;
    await page.evaluate(() => document.querySelector("[data-planted]")?.remove());
    await append(page, '<span data-term="planted-sym"><svg data-glyph="planted-b" viewBox="0 0 10 10" width="20" height="20"><rect x="1" y="1" width="8" height="8"/></svg>B</span>', 80);
    const two = (await page.evaluate(collectMarks)) as MarksRead;
    const c = symbolClashes([{ frame: "one", symbols: one.symbols }, { frame: "two", symbols: two.symbols }], () => null);
    const hit = c.meanings.find((m) => m.meaning === "t:planted-sym");
    return { shown: hit !== undefined && hit.drawn.length === 2, saw: [hit === undefined ? "the planted term read with one drawing" : `t:planted-sym drawn ${hit.drawn.length} ways: ${hit.drawn.map((d) => d.name).join(", ")}`] };
  });
  await on(PLANT_ONE_GLYPH, f, async (page) => {
    const hand = '<svg data-glyph="planted-hand" viewBox="0 0 10 10" width="20" height="20"><path d="M1 9 L5 1 L9 9 Z"/></svg>';
    await append(page, `<div data-card="Planted trick" data-card-kind="planted grab">${hand}</div><span data-chip-glyph="planted-hand" data-tip="Planted shove">${hand}</span>`, 80);
    const m = (await page.evaluate(collectMarks)) as MarksRead;
    const c = symbolClashes([{ frame: f.id, symbols: m.symbols }], () => null);
    const hit = c.drawings.find((d) => d.name === "planted-hand");
    return { shown: hit !== undefined && hit.meanings.length === 2, saw: [hit === undefined ? "the planted glyph read with one meaning" : `planted-hand stands for ${hit.meanings.map((x) => x.meaning).join(" and ")}`] };
  });
  return { plants: out, notLaid };
}
