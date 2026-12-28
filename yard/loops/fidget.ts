// A player who fidgets, for `node loops/whole.ts --from-act N --fidget [SEED]` (off unless named). The machine makes the
// moves of a run one after another. A person does other things between two of them: opens the map and shuts it, holds a sign,
// lifts a card and puts it back, takes a move back, loads the page again, turns the phone. The dead ends found by people
// were nearly all on pages somebody had come to by another way than straight on.
//
// Before about every third move one such thing is done, chosen by chance from what the page offers just then. After it the
// page has to stand as it stood: what the copy of the game says, every control where it was with nothing over it, and nothing
// left open; and the next move has to go. Chance is a fidget's own for each action of the run, by the seed and that action's
// number, so a fault comes again with `--fidget SEED --from-action N`, whatever was done before.
//
// Two are done to a move itself: `twice` presses its last button again at once, at the ordinary pace or at Instant, which
// must take one step and not two and touch nothing of what comes, and `hurried` makes it at the ordinary pace and presses the
// next move's button while it still plays.

import type { ShellHooks } from "../packages/shell/src/page.ts";
import { controlsRead } from "../packages/shell/gfx/controls.ts";
import type { By } from "../packages/shell/gfx/drive.ts";
import { seenPoint, still } from "../packages/shell/gfx/drive.ts";
import { cardsUp, nowhere, tap } from "../packages/shell/gfx/input/finger.ts";
import type { Page } from "./whole.ts";

type Win = { __yard: ShellHooks; __pressedAt?: Point & { readonly t: number }; /** The next press is the second of a double click. */ __again?: boolean; __gap?: number | null; /** The last presses it had, in words. */ __presses?: readonly string[] };
type Point = { readonly x: number; readonly y: number };

// ---------------------------------------------------------------------------
// Chance.

export type Chance = { next(): number; int(n: number): number; of<T>(xs: readonly T[]): T; is(p: number): boolean };

/** Chance that falls the same way for the same words (mulberry32 over their hash). */
export function chanceOf(...words: readonly (string | number)[]): Chance {
  let a = 2166136261;
  for (const c of words.join("|")) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  const next = (): number => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n: number): number => Math.floor(next() * n);
  return { next, int, of: (xs) => xs[int(xs.length)]!, is: (p) => next() < p };
}

// ---------------------------------------------------------------------------
// How a page stands: every control, card, stop, plate and number in sight, where it is and what it says.

export type Thing = { readonly id: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly says: string; readonly is: string };

/** Run in the page. Self-contained. */
function thingsRead(): Thing[] {
  const NAMES = ["data-region", "data-control", "data-action-key", "data-card-uid", "data-stop", "data-plate-of", "data-intent-of", "data-status-of", "data-value-of", "data-raises"];
  const nth = new Map<string, number>();
  return [...document.querySelectorAll<HTMLElement>(NAMES.map((n) => `[${n}]`).join(","))].flatMap((el) => {
    if (el.closest("[data-fx], [role=tooltip], [data-faces-ahead], [data-drag-ghost]") !== null) return [];
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return [];
    const name = NAMES.flatMap((n) => (el.hasAttribute(n) ? [`${n.slice(5)}=${el.getAttribute(n)}`] : [])).join(" ");
    const n = nth.get(name) ?? 0;
    nth.set(name, n + 1);
    const own = el.hasAttribute("data-region") ? "" : (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 90);
    const is = [el.matches(":disabled, [aria-disabled=true]") ? "disabled" : "", el.matches('[data-selected="true"], [aria-pressed="true"], [data-raises][data-raised]') ? "picked" : ""].filter((s) => s !== "").join(" ");
    return [{ id: n === 0 ? name : `${name} (${n + 1})`, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), says: own, is }];
  });
}

/** How far a thing may stand from where it stood, px: a line that breaks otherwise by a hair is no fault. */
const SLACK = 3;

/** One of the hand that lies somewhere else in it, among what `standsOtherwise` says: a hand closes up over the places of the cards that were played once the pointer has left it, or the page is laid out anew. */
const IN_HAND_MOVED = /^(control=(aim|hand-card)|card-uid=\d+|action-key=(play|chooseCard):\d+)( \(\d+\))? stands at/;

/** What stands otherwise than it did, in words, the plainest first: gone, come, moved, saying or being something else. */
function standsOtherwise(was: readonly Thing[], now: readonly Thing[], slack = SLACK): string[] {
  const at = new Map(now.map((t) => [t.id, t])), had = new Set(was.map((t) => t.id));
  const box = (t: Thing): string => `${t.x},${t.y} ${t.w}x${t.h}`;
  const moved = (a: Thing, b: Thing): boolean => [a.x - b.x, a.y - b.y, a.x + a.w - b.x - b.w, a.y + a.h - b.y - b.h].some((d) => Math.abs(d) > slack);
  return [
    ...was.flatMap((t) => (at.has(t.id) ? [] : [`${t.id} is gone`])),
    ...now.flatMap((t) => (had.has(t.id) ? [] : [`${t.id} has come (${box(t)}${t.says === "" ? "" : ` "${t.says.slice(0, 40)}"`})`])),
    ...was.flatMap((t) => {
      const n = at.get(t.id);
      if (n === undefined) return [];
      if (n.says !== t.says) return [`${t.id} says "${n.says.slice(0, 60)}" for "${t.says.slice(0, 60)}"`];
      if (n.is !== t.is) return [`${t.id} is ${n.is === "" ? "plain" : n.is} and was ${t.is === "" ? "plain" : t.is}`];
      return moved(t, n) ? [`${t.id} stands at ${box(n)} and stood at ${box(t)}`] : [];
    }),
  ];
}

/** What lies open over the page, and what is up on it. */
export type Open = { readonly over: string | null; readonly wiki: boolean; readonly way: boolean; readonly closer: boolean; /** What an offer is of that is chosen, not taken yet. */ readonly raised: string | null; readonly tip: boolean; readonly up: number; readonly held: boolean };

const openNow = async (page: Page): Promise<Open> => {
  const o = await page.evaluate(() => ({
    // Over a picture of the story the page goes on naming the picture.
    over: ((d) => (d === null ? document.body.getAttribute("data-page-over") : `drawer:${d.getAttribute("data-region")!.slice(7)}`))(document.querySelector('[data-region^="drawer-"]')),
    wiki: document.querySelector('[data-region="wiki"]') !== null,
    way: document.querySelector('[data-region="way-back"]') !== null,
    closer: document.querySelector('[data-region="closer"], [data-region="take-out-deck"]') !== null,
    // A number on a card that the fight has raised is said to be so too.
    raised: document.querySelector("[data-raises][data-raised]")?.getAttribute("data-raises") ?? null,
    tip: document.querySelector("[data-tip-open]") !== null,
    held: document.querySelector("[data-drag-ghost], [data-arrow]") !== null,
  }));
  return { ...o, up: (await cardsUp(page)).length };
};
const openWords = (o: Open): string => [o.over ?? "", o.wiki ? "the wiki" : "", o.way ? "the way back" : "", o.closer ? "a thing looked at closer" : "", o.raised !== null ? "a thing chosen" : "", o.up > 0 ? `${o.up} card up` : "", o.held ? "something held" : "", o.tip ? "an explanation" : ""].filter((s) => s !== "").join(" and ") || "nothing";

/** Legal actions whose first control is on the page, in sight, and lies wholly under something else: what covers it, by the action. */
export async function covered(page: Page): Promise<string[]> {
  const { controls } = await page.evaluate(controlsRead);
  const first = controls.flatMap((c) => {
    const at = c.on ? c.at : (c.via?.findLast((v) => v.drawn.length > 0)?.sel ?? null);
    return at === null ? [] : [{ key: c.key, at }];
  });
  return page.evaluate((all) => {
    const said: string[] = [];
    for (const { key, at } of all) {
      const els = [...document.querySelectorAll(at)].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 3 && r.height > 3 && r.left < innerWidth - 2 && r.right > 2 && r.top < innerHeight - 2 && r.bottom > 2 && el.closest("[inert]") === null;
      });
      if (els.length === 0) continue;
      let over: Element | null = null;
      const free = els.some((el) => {
        const r = el.getBoundingClientRect(), place = el.closest("[data-hand-card]");
        const [x0, x1, y0, y1] = [Math.max(r.left, 1), Math.min(r.right, innerWidth - 1), Math.max(r.top, 1), Math.min(r.bottom, innerHeight - 1)];
        // Scrolled out of its own list's sight: a finger brings it.
        for (let a = el.parentElement; a !== null; a = a.parentElement) {
          if (!/auto|scroll/.test(`${getComputedStyle(a).overflowY} ${getComputedStyle(a).overflowX}`)) continue;
          const b = a.getBoundingClientRect();
          if (y1 <= b.top + 2 || y0 >= b.bottom - 2 || x1 <= b.left + 2 || x0 >= b.right - 2) return true;
        }
        for (let i = 1; i < 10; i++)
          for (let j = 1; j < 10; j++) {
            const h = document.elementFromPoint(x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * j) / 10);
            if (h !== null && (h === el || el.contains(h) || (place !== null && h.closest("[data-hand-card]") === place))) return true;
            over ??= h;
          }
        return false;
      });
      if (free) continue;
      const o = over as Element | null, c = o?.closest("[data-control], [data-action-key], [data-region], [data-tip]") ?? o;
      said.push(`${key}: ${at} lies under ${c === null ? "nothing that can be named" : [...c.attributes].filter((a) => a.name.startsWith("data-")).slice(0, 3).map((a) => `${a.name}="${a.value.slice(0, 40)}"`).join(" ") || c.tagName.toLowerCase()}`);
    }
    return said;
  }, first);
}

// ---------------------------------------------------------------------------
// What the page offers, and the hands that do it.

type Seen = Point & { readonly name: string };

/** Every element `sel` names that a player can press now, at a point where it is the one hit. */
const seenAll = (page: Page, sel: string): Promise<Seen[]> =>
  page.evaluate((sel) => {
    const FS = [0.5, 0.35, 0.65, 0.2, 0.8];
    return [...document.querySelectorAll(sel)].flatMap((el) => {
      if (el.closest("[inert]") !== null) return [];
      const r = el.getBoundingClientRect();
      const [x0, x1, y0, y1] = [Math.max(r.left, 0), Math.min(r.right, innerWidth), Math.max(r.top, 0), Math.min(r.bottom, innerHeight)];
      if (x1 - x0 < 4 || y1 - y0 < 4) return [];
      for (const fy of FS)
        for (const fx of FS) {
          const [x, y] = [x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy], h = document.elementFromPoint(x, y);
          if (h === null || !(h === el || el.contains(h))) continue;
          const name = ["data-control", "data-action-key", "data-card-uid", "data-stop", "data-intent-of", "data-points", "data-tip", "data-wiki-link", "data-way"].flatMap((n) => (el.hasAttribute(n) ? [`${n.slice(5)}=${el.getAttribute(n)!.slice(0, 40)}`] : []))[0];
          return [{ x, y, name: name ?? ((el.textContent ?? "").trim().slice(0, 24) || el.tagName.toLowerCase()) }];
        }
      return [];
    });
  }, sel);

/** A game's session beside the page's, which takes and takes back what the page does (one-act.ts `sessionAfter`). */
export type Twin = { act(key: string): { readonly ok: boolean; readonly reason?: string }; undo(): boolean; redo(): unknown; undoDepth(): number; obs(): unknown; whole(): { readonly at: number } };

/** Where a fidget is made. */
export type Hands = {
  readonly page: Page;
  readonly by: By;
  readonly size: { readonly width: number; readonly height: number };
  readonly twin: Twin;
  /** Goes on with the saved run from the title the page stands on. */
  readonly goOn: () => Promise<void>;
};
type At = Hands & { readonly chance: Chance; /** What was done so far, in words. */ readonly did: string[]; /** Steps the run went back. */ gone: number; /** The page is another one than it was: how it stood is not asked. */ anew: boolean };

/** Something that was done did not do what it is there for: said in words, and a fault. */
export class Amiss extends Error {}

const wait = (at: Pick<Hands, "page">, ms: number): Promise<void> => at.page.waitForTimeout(ms);
const press = (at: Hands, p: Point): Promise<void> => (at.by.kind === "touch" ? tap(at.by.finger, p) : at.page.mouse.click(p.x, p.y));
/** The pointer taken off whatever it is on. */
async function away(at: Hands): Promise<void> {
  if (at.by.kind !== "desk") return;
  // Moved even where it lay there already.
  await at.page.mouse.move(6, 6);
  await at.page.mouse.move(1, 1);
}
/** So are the keys: a card they are on stands up, with what playing it would do. */
async function letGo(at: Hands): Promise<void> {
  await at.page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await away(at);
}
const revision = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Win).__yard.revision());

/** Waits up to `ms` until `ok` holds. */
async function until(at: Pick<Hands, "page">, ok: () => Promise<boolean>, ms: number): Promise<boolean> {
  for (const end = performance.now() + ms; ; await wait(at, 60)) {
    if (await ok()) return true;
    if (performance.now() > end) return false;
  }
}

/** How long something is given to open or to shut, ms. */
const COMES = 4000;

/** The ways the top thing open can be shut now. */
async function waysOut(at: At, top: Open): Promise<{ readonly said: string; readonly go: () => Promise<void> }[]> {
  const { page } = at, desk = at.by.kind === "desk";
  const key = (k: string) => ({ said: k, go: () => page.keyboard.press(k) });
  const on = async (sel: string, said: string) => (await seenAll(page, sel)).slice(0, 1).map((p) => ({ said, go: () => press(at, p) }));
  if (top.wiki) return [...(desk ? [key("Escape")] : []), ...(await on("[data-wk-shut], [data-wiki-close]", "its close mark")), ...(await on("[data-wiki-ground], [data-wiki-scrim]", "a press beside it")), ...(await on('[data-region="corner"] [data-control="rules"][aria-expanded="true"]', "its own sign"))];
  if (top.way) return [...(desk ? [key("Escape")] : []), ...(await on("[data-way-beside]", "a press beside it"))];
  if (top.over?.startsWith("drawer:") === true) return [...(desk ? [key("Escape")] : []), ...(await on('[data-control="drawer-close"]', "its close mark")), ...(await on("[data-drawer-beside]", "a press beside it")), ...(await on('[data-region="corner"] [aria-expanded="true"]', "its own sign"))];
  return [];
}

/** Shuts what lies open now, a layer at a time, each in one of its ways, until no more is open than `was`. */
async function shut(at: At, was: Open): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const now = await openNow(at.page);
    if (now.wiki === was.wiki && now.way === was.way && now.over === was.over) return;
    const ways = await waysOut(at, now);
    if (ways.length === 0) throw new Amiss(`${openWords(now)} lies open and nothing on the page shuts it`);
    const way = at.chance.of(ways);
    at.did.push(`shut by ${way.said}`);
    // Pressed where the press that opened it was made, it would be that one's second.
    if (way.said === "its own sign") await wait(at, 500);
    await way.go();
    // A finger's first tap beside a held explanation puts away the explanation, wherever it lands.
    const changed = async (): Promise<boolean> => ((n) => n.wiki !== now.wiki || n.way !== now.way || n.over !== now.over || (at.by.kind === "touch" && now.tip && !n.tip))(await openNow(at.page));
    if (!(await until(at, changed, COMES))) throw new Amiss(`${way.said} did not shut ${openWords(now)}`);
    if (at.chance.is(0.5)) await wait(at, at.chance.int(300));
  }
  throw new Amiss(`eight things shut, and ${openWords(await openNow(at.page))} still lies open`);
}

/** A finger drawn, or the mouse with its button down, from `a` over `through` to `b`, and let go there. */
async function drag(at: Hands, a: Point, through: Point, b: Point): Promise<void> {
  const path = [through, b].flatMap((to, i) => ((from) => [1, 2, 3, 4, 5, 6].map((k) => ({ x: from.x + ((to.x - from.x) * k) / 6, y: from.y + ((to.y - from.y) * k) / 6 })))(i === 0 ? a : through));
  if (at.by.kind === "touch") {
    await at.by.finger.down(a);
    for (const p of path) await at.by.finger.move(p);
    await wait(at, 150);
    await at.by.finger.up();
  } else {
    await at.page.mouse.move(a.x, a.y);
    await at.page.mouse.down();
    for (const p of path) await at.page.mouse.move(p.x, p.y);
    await wait(at, 60);
    await at.page.mouse.up();
  }
}

/** A place that takes no press, pressed: what a person does to put something away. */
async function beside(at: At): Promise<boolean> {
  const free = await nowhere(at.page);
  if (free === null) return false;
  // An explanation takes the presses close about it, as its own.
  const inWords = await at.page.evaluate((p) => document.elementFromPoint(p.x, p.y)?.closest('[id^="yard-tip"]') != null, free);
  const p = inWords ? { x: at.size.width * 0.02, y: free.y } : free;
  at.did.push(`a press on nothing (${Math.round(p.x)},${Math.round(p.y)})`);
  await press(at, p);
  return true;
}

const HAND = '[data-card-zone="hand"][data-card-uid]';

type Fidget = {
  readonly id: string;
  readonly weight: number;
  /** Where it can be made; `panel`: under a picture of the story, or another panel that is pressed away. */
  readonly can: (o: Offers) => boolean;
  readonly go: (at: At, o: Offers) => Promise<void>;
};
type Offers = { readonly kind: string; readonly panel: boolean; readonly pending: boolean; readonly signs: readonly Seen[]; readonly piles: readonly Seen[]; readonly undo: Seen | null; readonly things: readonly Seen[]; readonly hand: readonly Seen[]; readonly line: Seen | null; readonly behind: readonly { readonly via: string; readonly key: string }[] };

/** The corner's signs that open something and don't have it open. UNDO and the speaker open nothing: the speaker is a switch (2026-12-27, a muted game was told as "a press on sound opened nothing"). */
const OPENS = '[data-region="corner"] [data-control]:not([data-control="undo"], [data-control="sound"]):not([aria-pressed="true"])';
const THINGS = "[data-tip], [data-points], [data-intent-of], [data-stop], [data-card-uid], [data-explain]";
async function offersOf(at: Hands): Promise<Offers> {
  const { page } = at;
  const all = (sel: string): Promise<Seen[]> => seenAll(page, sel);
  const now = await page.evaluate(() => ({ kind: document.body.getAttribute("data-page-kind") ?? "title", over: document.body.getAttribute("data-page-over"), pending: document.body.hasAttribute("data-pending") }));
  const { controls } = await page.evaluate(controlsRead);
  const behind = controls.flatMap((c) => (c.via === null || c.on || c.via[0]!.drawn.length === 0 || /card-zone/.test(c.via[0]!.sel) ? [] : [{ via: c.via[0]!.sel, key: c.key }]));
  return {
    kind: now.kind,
    panel: now.over !== null,
    pending: now.pending,
    signs: await all(OPENS),
    piles: await all('[data-control="draw-pile"], [data-control="discard-pile"]'),
    undo: (await all('[data-control="undo"]:not(:disabled)'))[0] ?? null,
    things: await all(THINGS),
    // One that can go nowhere does nothing else than explain itself: a click on it opens its page (docs/yard/shell/pointing.md, rule 6).
    hand: await all(`${HAND}:not([aria-disabled="true"] *)`),
    line: (await all('[data-control="line"]:not(:disabled)'))[0] ?? null,
    behind: behind.filter((b, i) => behind.findIndex((c) => c.via === b.via) === i),
  };
}

/** The key that opens what a sign or a pile opens. */
const KEY_OF: Readonly<Record<string, string>> = { deck: "d", map: "m", rules: "w", "draw-pile": "a", "discard-pile": "s" };

/** Opens what a sign or a pile opens, by a press or by its key, and sees that something came. */
async function open(at: At, on: Seen): Promise<boolean> {
  const was = await openNow(at.page);
  // A letter with the wiki open is typed into its search.
  const name = on.name.replace(/^control=/, ""), key = at.by.kind === "desk" && at.chance.is(0.4) && !was.wiki ? KEY_OF[name] : undefined;
  at.did.push(`${name} opened by ${key === undefined ? "a press" : `the key ${key}`}`);
  await (key === undefined ? press(at, on) : at.page.keyboard.press(key));
  const other = async (): Promise<boolean> => ((n) => n.wiki !== was.wiki || n.over !== was.over)(await openNow(at.page));
  if (!(await until(at, other, COMES))) throw new Amiss(`${key === undefined ? "a press on" : `the key ${key} for`} ${name} opened nothing`);
  await wait(at, at.chance.int(400));
  return true;
}

/** Something done inside what is open: a card pointed at, a page of the wiki gone to, a list drawn along. */
async function pokes(at: At): Promise<void> {
  const now = await openNow(at.page);
  if (now.wiki) {
    for (let i = at.chance.int(3); i >= 0; i--) {
      // Its frame may be on its way still.
      await until(at, async () => (await seenAll(at.page, '[data-region="wiki"] a, [data-region="wiki"] button')).length > 3, COMES);
      const links = (await seenAll(at.page, '[data-region="wiki"] a, [data-region="wiki"] button:not([data-wk-shut]):not([data-wiki-close])')).filter((l) => !/close/i.test(l.name));
      if (links.length === 0) return;
      const l = at.chance.of(links);
      at.did.push(`in the wiki "${l.name}"`);
      await press(at, l);
      await wait(at, 150 + at.chance.int(300));
      if (!(await openNow(at.page)).wiki) return;
    }
  } else if (now.over?.startsWith("drawer:") === true) {
    const cards = await seenAll(at.page, `[data-region^="drawer-"] :is(${THINGS})`);
    if (cards.length === 0) return;
    const c = at.chance.of(cards);
    at.did.push(`in it ${c.name} ${at.by.kind === "touch" ? "held" : "pointed at"}`);
    await points(at, c);
  }
}

/** A thing pointed at, or held by a finger, for a moment. */
async function points(at: At, p: Point): Promise<void> {
  if (at.by.kind === "desk") {
    await at.page.mouse.move(p.x, p.y, { steps: 4 });
    await wait(at, 150 + at.chance.int(600));
  } else {
    await at.by.finger.down(p);
    await wait(at, 600);
    await at.by.finger.up();
    await wait(at, 200);
  }
}

const FIDGETS: readonly Fidget[] = [
  {
    id: "drawer",
    weight: 5,
    can: (o) => o.signs.length + o.piles.length > 0,
    go: async (at, o) => {
      const was = await openNow(at.page);
      const first = at.chance.of([...o.signs, ...o.piles]);
      if (!(await open(at, first))) return;
      if (at.chance.is(0.5)) await pokes(at);
      if (at.chance.is(0.4)) {
        const other = (await seenAll(at.page, `${OPENS}:not([aria-expanded="true"])`)).filter((s) => s.name !== first.name);
        if (other.length > 0) (await open(at, at.chance.of(other))) && at.chance.is(0.3) && (await pokes(at));
      }
      await shut(at, was);
    },
  },
  {
    id: "point",
    weight: 3,
    can: (o) => o.things.length > 0,
    go: async (at, o) => {
      for (let i = at.chance.int(3); i >= 0; i--) {
        const t = at.chance.of(o.things);
        at.did.push(`${t.name} ${at.by.kind === "touch" ? "held" : "pointed at"}`);
        await points(at, t);
        // Held by a right click, its words stay until something else is pressed.
        if (at.by.kind === "desk" && at.chance.is(0.25)) {
          at.did.push("held by a right click");
          await at.page.mouse.click(t.x, t.y, { button: "right" });
          await wait(at, 300);
          if (at.chance.is(0.5)) await at.page.keyboard.press("Escape");
          else await beside(at);
        }
      }
      await away(at);
      if (at.by.kind === "touch" && (await openNow(at.page)).tip) await beside(at);
    },
  },
  {
    id: "card",
    weight: 5,
    // A press on a card answers a question that is asked of the hand.
    can: (o) => o.kind === "fight" && !o.panel && !o.pending && o.hand.length > 0,
    go: async (at, o) => {
      const a = at.chance.of(o.hand), b = at.chance.of(o.hand), desk = at.by.kind === "desk";
      const middle = { x: a.x + 30 - at.chance.int(60), y: Math.max(40, a.y - at.size.height * 0.35) };
      const down = async (): Promise<void> => {
        const now = await cardsUp(at.page);
        if (now.length === 0) return;
        const p = await seenPoint(at.page, `${HAND}[data-card-uid="${now[0]}"]`);
        const how = desk && at.chance.is(0.5) ? "Escape" : p !== null && at.chance.is(0.6) ? "again" : "beside";
        at.did.push(how === "Escape" ? "Escape" : how === "again" ? `card ${now[0]} pressed again` : "");
        if (how === "Escape") await at.page.keyboard.press("Escape");
        else if (how === "again") await press(at, p!);
        // Beside is the open table, which plays a card that needs no foe: only the hand's own place, or Escape, puts one down.
        else if (desk) await at.page.keyboard.press("Escape");
        else if (p !== null) await press(at, p);
      };
      const how = at.chance.int(desk ? 5 : 4);
      if (how === 0 || how === 1) {
        at.did.push(`${a.name} pressed`);
        await press(at, a);
        await wait(at, 120 + at.chance.int(400));
        if (how === 1) {
          // Where it lies now: the hand closes up round one that is raised.
          const uid = /=(\d+)/.exec(b.name)?.[1];
          const p = await seenPoint(at.page, `${HAND}[data-card-uid="${uid}"]`);
          if (p !== null) at.did.push(`then ${b.name}`), await press(at, p);
          await wait(at, 120 + at.chance.int(400));
        }
        await down();
      } else if (how === 2) {
        at.did.push(`${a.name} lifted and put back`);
        await drag(at, a, middle, a);
      } else if (how === 3 && o.line !== null) {
        at.did.push("the line lifted and put back");
        await drag(at, o.line, { x: o.line.x + at.size.width * 0.12, y: Math.max(40, o.line.y - at.size.height * 0.2) }, o.line);
      } else if (how === 3) {
        at.did.push(`${a.name} lifted and put back slowly`);
        await drag(at, a, { x: a.x, y: Math.max(40, a.y - 60) }, a);
      } else {
        const n = 1 + at.chance.int(o.hand.length);
        at.did.push(`the key ${n}`);
        await at.page.keyboard.press(String(n));
        await wait(at, 100);
        if (at.chance.is(0.5)) at.did.push("the arrows"), await at.page.keyboard.press("ArrowRight"), await at.page.keyboard.press("ArrowLeft");
        await down();
      }
      await until(at, async () => (await cardsUp(at.page)).length === 0, 1200);
      if ((await cardsUp(at.page)).length > 0) await down();
      if (!(await until(at, async () => (await cardsUp(at.page)).length === 0, 1200))) throw new Amiss(`card ${(await cardsUp(at.page)).join(", ")} stays up`);
      await letGo(at);
    },
  },
  {
    id: "undo",
    weight: 5,
    can: (o) => o.undo !== null,
    go: async (at, o) => {
      const { page, twin } = at, desk = at.by.kind === "desk", offered = twin.undoDepth();
      if (offered === 0) throw new Amiss("UNDO is offered, and there is nothing to take back");
      const want = Math.min(offered, at.chance.of([1, 1, 2, 3, 6, 12]));
      const before = await revision(page), was = twin.whole().at;
      let done = 0;
      for (; done < want; done++) {
        const p = done === 0 ? o.undo : ((await seenAll(page, '[data-control="undo"]:not(:disabled)'))[0] ?? null);
        const key = desk && at.chance.is(0.4);
        if (p === null && !key) break;
        const r = await revision(page);
        await (key ? page.keyboard.press("z") : press(at, p!));
        if (!(await until(at, async () => (await revision(page)) !== r, COMES))) throw new Amiss(`UNDO's ${done + 1}. press (${key ? "the key z" : "its button"}) takes nothing back, and ${twin.undoDepth()} steps could be`);
        if (!twin.undo()) throw new Amiss(`UNDO took back a ${done + 1}. step, and the game had ${done}`);
        await still(page);
      }
      at.did.push(`UNDO ${done} of ${offered}`);
      if ((await revision(page)) !== before + done) throw new Amiss(`${done} presses of UNDO moved the run ${(await revision(page)) - before} times`);
      // Forward again by its keys, or the same moves are made once more.
      if (desk && at.chance.is(0.3)) {
        for (let i = 0; i < done; i++) {
          const r = await revision(page);
          await page.keyboard.press("Control+Shift+Z");
          if (!(await until(at, async () => (await revision(page)) !== r, COMES))) throw new Amiss(`the key forward again does nothing after ${done} UNDOs and ${i} forward`);
          twin.redo();
          await still(page);
        }
        at.did.push("and forward again");
      }
      at.gone = was - twin.whole().at;
      at.anew = at.gone !== 0;
      await away(at);
    },
  },
  {
    id: "way",
    weight: 1.5,
    can: (o) => o.undo !== null && !o.panel,
    go: async (at, o) => {
      const was = await openNow(at.page);
      if (at.by.kind === "touch") at.did.push("UNDO held"), await at.by.finger.down(o.undo!), await wait(at, 600), await at.by.finger.up();
      else at.did.push("UNDO right-clicked"), await at.page.mouse.click(o.undo!.x, o.undo!.y, { button: "right" });
      if (!(await until(at, async () => (await openNow(at.page)).way, COMES))) throw new Amiss("the way back did not open");
      if (at.by.kind === "desk")
        for (let i = at.chance.int(4); i > 0; i--) {
          const lines = await seenAll(at.page, "[data-way]");
          if (lines.length === 0) break;
          const l = at.chance.of(lines);
          at.did.push(`its line ${l.name} pointed at`);
          await at.page.mouse.move(l.x, l.y, { steps: 2 });
          await wait(at, 100 + at.chance.int(700));
        }
      await shut(at, was);
      await away(at);
    },
  },
  {
    id: "peek",
    weight: 3,
    can: (o) => !o.panel && o.behind.length > 0,
    go: async (at, o) => {
      const b = at.chance.of(o.behind), was = await openNow(at.page), desk = at.by.kind === "desk";
      const p = await seenPoint(at.page, b.via);
      if (p === null) return;
      at.did.push(`${b.via} pressed`);
      await press(at, p);
      const isOpen = async (): Promise<boolean> => ((n) => n.closer !== was.closer || n.raised !== was.raised)(await openNow(at.page));
      if (!(await until(at, isOpen, COMES))) throw new Amiss(`${b.via} was pressed and brought nothing`);
      await wait(at, at.chance.int(500));
      // From one offer to the next, where they stand beside one another.
      if (at.chance.is(0.4) && o.behind.length > 1) {
        const c = at.chance.of(o.behind), q = (await openNow(at.page)).raised !== null ? await seenPoint(at.page, c.via) : null;
        if (q !== null && c.via !== b.via) at.did.push(`then ${c.via}`), await press(at, q), await wait(at, 200);
      }
      // The map asked for with something up: it comes back to the same.
      if (at.chance.is(0.3)) {
        const signs = await seenAll(at.page, '[data-region="corner"] [data-control]:not([data-control="undo"]):not([aria-pressed="true"])');
        const mid = await openNow(at.page);
        if (signs.length > 0 && (await open(at, at.chance.of(signs)))) await shut(at, mid);
        if (!(await isOpen())) at.did.push("(it went down as that was shut)");
      }
      for (let i = 0; i < 3 && (await isOpen()); i++) {
        const back = (await seenAll(at.page, '[data-control="back"]'))[0], how = at.chance.int(3);
        if (desk && how === 0) at.did.push("Escape"), await at.page.keyboard.press("Escape");
        else if (back !== undefined && how === 1) at.did.push("BACK"), await press(at, back);
        else if (!(await beside(at))) {
          if (back !== undefined) await press(at, back);
          else if (desk) await at.page.keyboard.press("Escape");
        }
        await until(at, async () => !(await isOpen()), 1500);
      }
      if (await isOpen()) throw new Amiss(`${b.via} was pressed, and three tries did not put it down`);
      await away(at);
    },
  },
  {
    id: "reload",
    weight: 3,
    can: () => true,
    go: async (at, o) => {
      const menu = o.signs.find((s) => s.name === "control=settings");
      if (menu !== undefined && at.chance.is(0.4)) {
        await open(at, menu);
        const to = at.page.locator('[data-control="to-title"]').first();
        if ((await to.count()) === 0) throw new Amiss("the menu has no way to the title");
        await to.scrollIntoViewIfNeeded();
        const p = await seenPoint(at.page, '[data-control="to-title"]');
        if (p === null) throw new Amiss("the menu's way to the title cannot be pressed");
        at.did.push("to the title by the menu");
        await press(at, p);
        if (!(await until(at, async () => (await at.page.evaluate(() => document.body.getAttribute("data-page-kind") ?? "title")) === "title", COMES))) throw new Amiss("the menu's way to the title leads nowhere");
      } else {
        at.did.push("the page loaded again");
        await at.page.reload();
      }
      at.did.push("CONTINUE");
      await at.goOn();
      at.anew = o.panel;
    },
  },
  {
    id: "window",
    weight: 3,
    can: () => true,
    go: async (at) => {
      const { width: w, height: h } = at.size, phone = at.by.kind === "touch";
      const ways = phone ? [[h, w], [h, w], [w, h - 60], [740, 360]] : [[1024, 700], [800, 600], [615, 461], [1366, 768], [1728, 934], [2200, 1100], [480, 900]];
      for (let i = at.chance.int(3); i >= 0; i--) {
        const [x, y] = at.chance.of(ways) as [number, number];
        at.did.push(`the window ${x}x${y}`);
        await at.page.setViewportSize({ width: x, height: y });
        await wait(at, at.chance.of([0, 60, 400, 900]));
      }
      at.did.push("and as it was");
      await at.page.setViewportSize(at.size);
      await wait(at, 400);
    },
  },
  {
    id: "keys",
    weight: 1,
    can: () => true,
    go: async (at, o) => {
      if (at.by.kind === "touch") return void (o.panel || (await beside(at)));
      const n = 1 + at.chance.int(6);
      at.did.push(`Tab ${n} times`);
      for (let i = 0; i < n; i++) await at.page.keyboard.press("Tab");
      await wait(at, at.chance.int(400));
      if (o.panel) return;
      at.did.push("Escape");
      await at.page.keyboard.press("Escape");
      await letGo(at);
    },
  },
];

// ---------------------------------------------------------------------------

/** What a fidget did, in words; `gone`: how many steps of the run it took back. `fault`: the page is not as it should be, and the run cannot go on on it; `looks`: it can, and something stands otherwise or lies under something. */
export type Told = { readonly id: string; readonly did: string; readonly gone: number; readonly fault: string | null; readonly looks: readonly string[]; readonly before: Buffer | null };

export type FidgetOpts = { readonly seed: number; /** One before about every `every`th move. */ readonly every: number; /** Only these, by name. */ readonly only: readonly string[] };
/** How a move is made: as ever, its last button pressed twice (at the ordinary pace, or at Instant), or the next one's pressed while it plays. */
export type Manner = "plain" | "twice" | "twice at Instant" | "hurried";

export const FIDGET_NAMES: readonly string[] = [...FIDGETS.map((f) => f.id), "twice", "hurried", "left"];
/** Of the moves before which nothing is done, one in so many is made in another manner. */
const MANNERS = 6;

export class Fidgets {
  /** Actions that had theirs: a run that comes to one again, after UNDO or a fault, goes on. */
  private readonly had = new Set<string>();
  readonly count: Record<string, number> = {};
  private readonly o: FidgetOpts;
  constructor(o: FidgetOpts) {
    this.o = o;
  }

  private takes(id: string): boolean {
    return this.o.only.length === 0 || this.o.only.includes(id);
  }

  /** Whether the mouse stays where it pressed, to see what the page it led to makes of it (`leftThere`): after every such press. */
  leaves(): boolean {
    if (!this.takes("left")) return false;
    this.count["left"] = (this.count["left"] ?? 0) + 1;
    return true;
  }

  /** Whether something is done now, before action `n` of the run; `where` tells two moments of one action apart (a page, the picture over it). */
  due(n: number, where: string): boolean {
    const name = `${n} ${where}`;
    if (this.had.has(name) || !chanceOf(this.o.seed, name, "due").is(1 / this.o.every)) return false;
    this.had.add(name);
    return FIDGETS.some((f) => this.takes(f.id));
  }

  manner(n: number): Manner {
    const name = `${n} manner`, chance = chanceOf(this.o.seed, name);
    if (this.had.has(name) || !chance.is(1 / MANNERS)) return "plain";
    this.had.add(name);
    const how = chance.is(0.5) ? "twice" : "hurried";
    if (!this.takes(how)) return "plain";
    this.count[how] = (this.count[how] ?? 0) + 1;
    return how === "twice" && chance.is(0.5) ? "twice at Instant" : how;
  }

  /** Does one of them, and looks at the page after it. */
  async one(hands: Hands, n: number, where: string): Promise<Told> {
    const { page } = hands, chance = chanceOf(this.o.seed, n, where);
    const o = await offersOf(hands), can = FIDGETS.filter((f) => this.takes(f.id) && f.can(o));
    if (can.length === 0) return { id: "none", did: "nothing to do here", gone: 0, fault: null, looks: [], before: null };
    let left = chance.next() * can.reduce((a, f) => a + f.weight, 0);
    const f = can.find((f) => (left -= f.weight) < 0) ?? can.at(-1)!;
    this.count[f.id] = (this.count[f.id] ?? 0) + 1;
    const at: At = { ...hands, chance, did: [], gone: 0, anew: false };
    const [things, open, under] = [await page.evaluate(thingsRead), await openNow(page), await covered(page)];
    const before = await page.screenshot({ type: "jpeg", quality: 60 }).catch(() => null);
    const rev = await revision(page);
    let fault: string | null = null, looks: string[] = [];
    try {
      await f.go(at, o);
      await away(at);
      await still(page);
      // A page loaded again counts from nothing; one taken back has moved, and the run is held to it.
      if (f.id !== "undo" && f.id !== "reload" && (await revision(page)) !== rev) fault = `the run moved ${(await revision(page)) - rev} steps, and no move was made`;
      let now = open;
      // Words that stood open go with the next press, whatever it is for.
      const same = (a: Open): boolean => (Object.keys(open) as (keyof Open)[]).every((k) => a[k] === open[k] || (k === "tip" && open.tip));
      if (fault === null && !at.anew && !(await until(at, async () => same((now = await openNow(page))), 2500))) fault = `${openWords(now)} lies open, where ${openWords(open)} did`;
      if (fault === null && !at.anew) {
        // What glides back into its place, or counts, has the time for it.
        await until(at, async () => (looks = standsOtherwise(things, await page.evaluate(thingsRead)).filter((l) => !IN_HAND_MOVED.test(l))).length === 0, 1800);
      }
      if (fault === null) looks.push(...(await covered(page)).filter((c) => !under.includes(c)).map((c) => `cannot be pressed: ${c}`));
    } catch (x) {
      fault = x instanceof Error ? x.message.split("\n")[0]! : String(x);
      if (!(x instanceof Amiss)) fault = `${at.did.at(-1) ?? f.id}: ${fault}`;
    }
    return { id: f.id, did: `${f.id}: ${at.did.join(", ")}`, gone: at.gone, fault, looks, before };
  }
}

// ---------------------------------------------------------------------------
// The two manners of a move.

/**
 * Put into the page before its scripts: where it was pressed last, and when. A second press meant as one of a double click
 * (`Win.__again`) that came later than a hand makes one is taken from the page whole: on a machine too slow to press twice
 * in time it would be a press of its own, and a step of its own.
 */
export function keepsPress(): void {
  const w = window as unknown as Win, QUICK = 400;
  let late = false;
  for (const type of ["pointerdown", "mousedown", "touchstart", "pointerup", "mouseup", "touchend", "click"])
    addEventListener(
      type,
      (e) => {
        if (type === "pointerdown") {
          const { clientX: x, clientY: y, timeStamp: t } = e as PointerEvent;
          late = w.__again === true && w.__pressedAt !== undefined && t - w.__pressedAt.t > QUICK;
          w.__gap = w.__pressedAt === undefined ? null : Math.round(t - w.__pressedAt.t);
          w.__again = false;
          if (!late) w.__pressedAt = { x, y, t };
        }
        if (type === "pointerdown" || type === "click") {
          const on = (e.target as Element).closest?.("[data-action-key], [data-card-uid], [data-control], [data-takes-clicks], [data-region]"), name = on?.getAttributeNames().find((a) => /^data-(action-key|card-uid|control|takes-clicks|region)$/.test(a));
          const { clientX: x, clientY: y } = e as MouseEvent;
          w.__presses = [...(w.__presses ?? []).slice(-11), `${type === "click" ? "click" : "press"} ${Math.round(e.timeStamp)} ms at ${Math.round(x)},${Math.round(y)}${name === undefined ? "" : ` on ${name.slice(5)}=${on!.getAttribute(name)}`}${late ? " (kept from it)" : ""}`];
        }
        if (late) e.stopImmediatePropagation(), e.preventDefault();
      },
      { capture: true, passive: false },
    );
}

/** The last presses a page had, and the last moves in the run it keeps, for whoever looks into why it stopped. */
export const lastOf = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const kept = Object.values(localStorage).flatMap((v): string[] => {
      try {
        return (JSON.parse(v) as { undo?: { keys?: string[] } }).undo?.keys?.slice(-4) ?? [];
      } catch {
        return [];
      }
    });
    return `its last presses: ${((window as unknown as Win).__presses ?? []).join(", ") || "none"}; the last moves of the run it keeps: ${kept.join(", ") || "none"}`;
  });

/** The place pressed last, pressed again at once, as the second half of a double click or of two quick taps; returns how long after the first the page had it, ms, and whether that was soon enough to be one. */
export async function pressAgain(at: Hands): Promise<{ readonly gap: number; readonly came: boolean }> {
  const p = await at.page.evaluate(() => (((window as unknown as Win).__again = true), (window as unknown as Win).__pressedAt ?? null));
  if (p === null) return { gap: 0, came: false };
  await press(at, p);
  return at.page.evaluate((t) => ({ gap: (window as unknown as Win).__gap ?? 0, came: (window as unknown as Win).__pressedAt?.t !== t }), p.t);
}

/**
 * The next move's button pressed while the last one still plays, as fast as a hand that knows the page goes to it, and
 * nothing waited for: it takes the step, or it only hurries what plays. A card of the hand is gone to once it has lain a
 * moment where it is.
 */
export async function pressAhead(at: Hands, key: string, chance: Chance): Promise<string | null> {
  const g = await at.page.evaluate((k) => (window as unknown as Win).__yard.gesture(k), key);
  if (g === null || g.kind === "steps" || g.kind === "key") return null;
  await wait(at, chance.int(500));
  const go = async (sel: string): Promise<boolean> => {
    if (/card-zone/.test(sel)) await wait(at, 350);
    const p = await seenPoint(at.page, sel);
    if (p !== null) await press(at, p);
    return p !== null;
  };
  if (g.kind === "drag") {
    if (/card-zone/.test(g.from)) await wait(at, 350);
    const a = await seenPoint(at.page, g.from), b = await at.page.locator(g.to).first().boundingBox({ timeout: 300 }).catch(() => null);
    if (a !== null && b !== null) await drag(at, a, { x: (a.x + b.x + b.width / 2) / 2, y: (a.y + b.y + b.height / 2) / 2 }, { x: b.x + b.width / 2, y: b.y + b.height / 2 });
    return null;
  }
  const card = /^play:(\d+)/.exec(key)?.[1];
  for (const sel of [...(g.via ?? []), g.at]) {
    // The table plays whichever card is up. That is hers where her press was on it; where the hand had moved on before the press came, she sees another and leaves it.
    const up = await at.page.evaluate(([sel, key]) => ((k) => (k === null || k === key ? null : { plays: k, on: (window as unknown as Win).__presses?.findLast((x) => x.startsWith("press")) ?? "" }))(document.querySelector(sel!)?.getAttribute("data-action-key") ?? null), [sel, key]);
    if (up !== null) return card !== undefined && new RegExp(` on card-uid=${card}\\b`).test(up.on) ? `card ${card} was pressed, and another came up: ${up.plays}` : null;
    if (!(await go(sel))) return null;
  }
  return null;
}

/** What stands up or open on the page and was asked for by no press meant for it, in words; null where nothing does. */
export async function takenUp(at: Hands): Promise<string | null> {
  const o = await openNow(at.page);
  return o.closer || o.raised !== null || o.up > 0 || o.held || o.wiki || o.way || o.over?.startsWith("drawer:") === true ? openWords(o) : null;
}

/** Whatever a hurried press left up is put down again. */
export async function putDown(at: Hands): Promise<void> {
  for (let i = 0; i < 3; i++) {
    const up = await cardsUp(at.page);
    const o = await openNow(at.page);
    if (up.length === 0 && !o.closer && o.raised === null) return;
    if (at.by.kind === "desk") await at.page.keyboard.press("Escape");
    else if (up.length > 0) {
      const p = await seenPoint(at.page, `${HAND}[data-card-uid="${up[0]}"]`);
      if (p !== null) await press(at, p);
    } else {
      const p = (await seenAll(at.page, '[data-control="back"]'))[0] ?? (await nowhere(at.page));
      if (p !== null) await press(at, p);
    }
    await wait(at, 400);
  }
}

/** Every piece of writing in sight but what only passes (a caption, a number that flies). Self-contained: run in the page. */
function wordsRead(): string[] {
  return [...document.body.querySelectorAll<HTMLElement>("*")].flatMap((el) => {
    const own = [...el.childNodes].flatMap((k) => (k.nodeType === 3 ? [k.nodeValue ?? ""] : [])).join(" ").trim().replace(/\s+/g, " ");
    if (own === "" || el.closest('style, script, [data-fx], [data-region="captions"], [data-drag-ghost]') !== null) return [];
    const r = el.getBoundingClientRect();
    return r.width < 1 || r.height < 1 || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ? [] : [own];
  });
}

/** What stands in `a` more often than in `b`. */
function moreIn(a: readonly string[], b: readonly string[]): string[] {
  const left = new Map<string, number>();
  for (const x of b) left.set(x, (left.get(x) ?? 0) + 1);
  return a.filter((x) => {
    const n = left.get(x) ?? 0;
    left.set(x, n - 1);
    return n <= 0;
  });
}

/**
 * A press ended a turn or led to another page, and the mouse stays where it pressed: whatever has come to lie there now was
 * pointed at by nobody. The page as it stands, and as it stands once the mouse is off it: whatever is otherwise in the two
 * and comes of the mouse, in words. Leaves the mouse off everything.
 */
export async function leftThere(at: Hands): Promise<Pick<Told, "looks" | "before">> {
  type Read = { readonly things: Thing[]; readonly words: string[]; readonly open: Open };
  const read = async (): Promise<Read> => ({ things: await at.page.evaluate(thingsRead), words: await at.page.evaluate(wordsRead), open: await openNow(at.page) });
  const alike = (a: Read, b: Read): boolean => standsOtherwise(a.things, b.things).length === 0 && moreIn(a.words, b.words).length === 0 && moreIn(b.words, a.words).length === 0;
  const settled = async (): Promise<Read> => {
    // Longer than a thing pointed at takes to answer.
    await wait(at, 450);
    let last = await read();
    for (const end = performance.now() + 2500; performance.now() < end; ) {
      await wait(at, 150);
      const now = await read();
      if (alike(last, now)) return now;
      last = now;
    }
    return last;
  };
  const lies = await at.page.evaluate(() => (window as unknown as Win).__pressedAt ?? null);
  const rests = await settled(), before = await at.page.screenshot({ type: "jpeg", quality: 60 }).catch(() => null);
  await away(at);
  const off = await settled();
  if (alike(rests, off) && openWords(rests.open) === openWords(off.open)) return { looks: [], before };
  // What only passed meanwhile (a part's own sign as the fight begins) is not there again once the mouse is back.
  if (lies !== null) await at.page.mouse.move(lies.x, lies.y, { steps: 2 });
  const back = lies === null ? rests : await settled();
  await away(at);
  const said = (xs: readonly string[]): string => xs.slice(0, 5).map((x) => `"${x.slice(0, 40)}"`).join(", ");
  const both = (a: readonly string[], b: readonly string[]): string[] => a.filter((x) => b.includes(x));
  const only = both(moreIn(rests.words, off.words), moreIn(back.words, off.words)), gone = both(moreIn(off.words, rests.words), moreIn(off.words, back.words));
  const looks = [
    ...(openWords(rests.open) === openWords(off.open) ? [] : [`${openWords(rests.open)} lay open, and with the mouse off it ${openWords(off.open)}`]),
    ...(only.length + gone.length === 0 ? [] : [`the page said ${said(only) || "less"}, and with the mouse off it ${said(gone) || "no such thing"}`]),
    ...both(standsOtherwise(rests.things, off.things), standsOtherwise(back.things, off.things)).slice(0, 6),
  ];
  return { looks, before };
}
