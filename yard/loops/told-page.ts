// What a page holds, for `told.ts`: every word and number drawn, and every explanation it has. What is drawn is read by
// the reader `yard look` has (touch-page.ts `said`). A thing that explains itself is opened by a right click where the
// pointer meets it, for a held box says the most, and one that takes no right click by resting the mouse on it; a word in
// a box is gone into. What opens a drawer or a part of the page is pressed, and a card is taken up and held over each
// foe, for what the page foretells. Nothing is acted on: a press that moved the game is undone by opening the state anew.
//
// The menu, the sound and the settings are the frame's and no part of the game: they are known by where they stand (the
// corner, the undo, the shell's own drawer), never by their words.

import type { Point, Said, Stands, TouchPage } from "../packages/shell/gfx/touch-page.ts";
import { landed, loadSave } from "./touch-state.ts";
import type { Page, Win } from "./whole.ts";

/** An explanation that was opened. `on`: the words of the thing it is of, as drawn; `how`: what opened it. */
export type Box = { readonly title: string; readonly text: string; readonly on: string; /** It is of a control of the page's own that opens a part of it: its name says no more than that. */ readonly opens: boolean; readonly stands: Stands; readonly how: "right click" | "mouse" | "in a box" | /** No note of its own opens: what the page draws anew while it is pointed at. */ "pointed at"; readonly thing: string | null; /** The rows of pictures and numbers in it, each as the page tells it to whoever cannot see them; `text` leaves them out. */ readonly drawn?: readonly string[]; /** The title of the box whose word it is. */ readonly inside?: string };
/** Something that explains itself and could not be opened. `line`: what it would have said, where the page has it on the thing. */
export type Shut = { readonly title: string; readonly line: string; readonly stands: Stands };
/** A part of the page behind a press: a drawer, or what a button of the game's lays out. */
export type Part = { /** What was pressed, its numbers left out. */ readonly id: string; readonly name: string; readonly said: readonly Said[]; readonly boxes: readonly Box[]; readonly shut: readonly Shut[] };
/** What the page said while a card was held over a place, that it did not say before. */
export type Foretold = { readonly key: string; readonly card: string; readonly foe: string | null; readonly said: readonly { readonly text: string; /** The figure it is drawn on, which need not be the one pointed at. */ readonly figure: string | null }[] };
export type PageRead = { readonly kind: string; readonly said: readonly Said[]; readonly boxes: readonly Box[]; readonly shut: readonly Shut[]; /** The words on what opens a part of the page. */ readonly openers: readonly string[]; readonly parts: readonly Part[]; readonly foretold: readonly Foretold[]; /** The acts by which its own controls end the turn, as it stands. */ readonly ends?: readonly string[]; readonly wiki: readonly { readonly id: string; readonly text: string }[] };

/** A thing that explains itself, found on the page: where the pointer meets it, or null where nothing of it is met. */
type Anchor = { readonly i: number; readonly title: string; readonly line: string; readonly on: string; readonly stands: Stands; readonly at: Point | null; readonly thing: string | null; readonly outer: boolean; readonly opens: boolean };
type Opened = { readonly i: number; readonly title: string; readonly text: string; readonly drawn?: readonly string[]; readonly words: readonly { readonly name: string; readonly n: number }[] };
type Opener = { readonly id: string; readonly name: string; readonly words: string; readonly at: Point };

type ToldPage = {
  anchors(): readonly Anchor[];
  /** Opens each of these by a right click, one after the other; those that did not open are left out. */
  hold(which: readonly number[]): Promise<readonly Opened[]>;
  /** The explanation open at this depth, its controls left out. */
  open(depth: number): Pick<Box, "title" | "text" | "drawn"> | null;
  word(n: number): Point | null;
  /** Where the pointer meets the i-th thing that explains itself now: a card in the hand rises under it. */
  meets(i: number): Point | null;
  openers(): readonly Opener[];
  /** Every control and card that has no explanation of its own. */
  plain(): readonly Opener[];
  wiki(): string | null;
};
export type T = Window & { __told: ToldPage; __touch: TouchPage };

/** Runs in the page before its own code: it stands alone and names nothing of this file. */
export function toldPage(): void {
  const FRAME = '[data-region="undo"], [data-region="drawer-settings"], [data-region="wiki"], [data-region="lesson"], [data-region="announce"]';
  const CORNER = '[data-region="corner"]';
  const trimmed = (s: string | null | undefined): string => (s ?? "").replace(/[ \t\u00a0]+/g, " ").replace(/ *\n+ */g, "\n").trim();
  /** What stands apart is a line for itself: "Soft" and "You have no Shell." are no sentence together. */
  const runs = (el: Element): string => (window as unknown as T).__touch.runs(el, true).join("\n");
  const shown = (el: Element): boolean => {
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const FIGURE = ["data-plate-of", "data-intent-of", "data-status-of", "data-numbers-of", "data-goes-with", "data-figure-of"];
  const standsIn = (el: Element): Stands => ({
    region: el.closest("[data-region]")?.getAttribute("data-region") ?? null,
    figure: FIGURE.map((a) => el.closest(`[${a}]`)?.getAttribute(a)).find((v) => v != null) ?? null,
    tip: el.closest("[data-tip]")?.getAttribute("data-tip") ?? null,
  });
  /** Every place of a thing where it is the innermost that explains itself: the middle first. */
  const met = (el: Element, inner = "[data-tip]"): Point | null => {
    const r = el.getBoundingClientRect();
    for (const fy of [0.5, 0.25, 0.75, 0.1, 0.9]) for (const fx of [0.5, 0.25, 0.75, 0.08, 0.92]) {
      const [x, y] = [r.left + r.width * fx, r.top + r.height * fy];
      const at = x < 0 || y < 0 || x >= innerWidth || y >= innerHeight ? null : document.elementFromPoint(x, y);
      if (at !== null && at.closest(inner) === el) return { x, y };
    }
    return null;
  };
  const OPENS = 'button, [role="button"], [role="tab"], summary, [data-control]:not([role="img"], [role="group"])';
  /** A control that carries no act of the game's: it opens a part of the page. */
  const opens = (el: Element): boolean => el.matches(OPENS) && el.closest(`[data-action-key], [data-explain], [data-hand-card], [data-card-uid], [inert], [aria-disabled="true"], :disabled, a[href], ${FRAME}`) === null && el.querySelector("[data-action-key], button") === null;
  const PLAIN = 'button, [role="button"], [role="radio"], [data-card-uid], [data-card]';
  let anchors: Element[] = [];
  let inWords: Element[] = [];
  const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  /**
   * The parts of a box that are pictures and numbers and have a sentence for whoever cannot see them, which says each number
   * and what it is of: "8 1 39 3" in a foe's box is "Next: Block 8, Strength 1. Then Hit 39, Strength 3." Read as numbers
   * alone, nobody was told of it (2026-12-26).
   */
  const spoken = (box: HTMLElement): readonly HTMLElement[] => {
    const numbers = (t: string): readonly string[] => t.match(/\d+/g) ?? [], letters = (t: string): number => (t.match(/\p{L}/gu) ?? []).length;
    const all = [...box.querySelectorAll<HTMLElement>("[aria-label]")].filter((e) => {
      const [name, drawn] = [e.getAttribute("aria-label")!, e.innerText];
      return /[.!?]$/.test(name) && numbers(drawn).length > 0 && numbers(drawn).every((n) => numbers(name).includes(n)) && letters(name) > letters(drawn);
    });
    return all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  };
  /** The words of a box without its own controls (its pin, its close, its way to the wiki) and the chips that only name words. */
  const wordsOf = (box: HTMLElement): Pick<Box, "text" | "drawn"> => {
    const rows = spoken(box);
    const out = [...rows, ...box.querySelectorAll<HTMLElement>("button, [data-tip-terms], [data-tip-hold-mouse], [data-tip-hold-key], [data-held-mark]")].map((e) => [e, e.style.display] as const);
    for (const [e] of out) e.style.display = "none";
    const text = runs(box);
    for (const [e, was] of out.reverse()) e.style.display = was;
    return { text, ...(rows.length === 0 ? {} : { drawn: rows.map((e) => e.getAttribute("aria-label")!) }) };
  };
  const boxAt = (depth: number): HTMLElement | null => document.querySelector<HTMLElement>(`[data-explain="${depth}"]`);

  const page: ToldPage = {
    anchors: () => {
      anchors = [...document.querySelectorAll("[data-tip]")].filter((el) => el.closest(`[data-explain], [data-drag-ghost], [data-drag-back], [data-faces-ahead], [inert], ${FRAME}, ${CORNER}`) === null && shown(el));
      return anchors.map((el, i) => {
        // One further down a list that scrolls is brought into it.
        const at = met(el) ?? (el.scrollIntoView({ block: "nearest", inline: "nearest" }), met(el));
        return { i, title: el.getAttribute("data-tip") ?? "", line: el.getAttribute("data-tip-line") ?? "", on: runs(el).slice(0, 200), stands: standsIn(el), at, thing: el.getAttribute("data-thing"), outer: el.getAttribute("data-right-click") === "outer", opens: opens(el) };
      });
    },
    hold: async (which) => {
      const out: Opened[] = [];
      inWords = [];
      for (const i of which) {
        const el = anchors[i];
        if (el === undefined || !el.isConnected) continue;
        const p = met(el) ?? (el.scrollIntoView({ block: "nearest", inline: "nearest" }), met(el));
        if (p === null) continue;
        const was = boxAt(1);
        const title = was?.getAttribute("data-tip-open") ?? null;
        document.elementFromPoint(p.x, p.y)!.dispatchEvent(new PointerEvent("contextmenu", { bubbles: true, cancelable: true, composed: true, clientX: p.x, clientY: p.y, button: 2, pointerType: "mouse", view: window }));
        await wait(0);
        const want = el.getAttribute("data-tip");
        for (let n = 0; n < 12 && (boxAt(1) === null || (boxAt(1)!.getAttribute("data-tip-open") !== want && boxAt(1)!.getAttribute("data-tip-open") === title)); n++) await wait(16);
        const raised = document.querySelector<HTMLElement>("[data-raised-of]");
        const box = boxAt(1) ?? raised;
        if (box === null) continue;
        const words = [...box.querySelectorAll("[data-in-word]")].map((w) => ({ name: w.getAttribute("data-term") ?? w.getAttribute("data-keyword") ?? "", n: inWords.push(w) - 1 }));
        out.push({ i, title: box.getAttribute("data-tip-open") ?? "", ...wordsOf(box), words });
        if (raised !== null) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      }
      return out;
    },
    open: (depth) => {
      const box = boxAt(depth);
      return box === null ? null : { title: box.getAttribute("data-tip-open") ?? "", ...wordsOf(box) };
    },
    word: (n) => {
      const el = inWords[n];
      return el === undefined || !el.isConnected ? null : met(el, "[data-in-word]");
    },
    meets: (i) => (anchors[i]?.isConnected === true ? met(anchors[i]) : null),
    openers: () => {
      const seen = new Set<string>();
      return [...document.querySelectorAll(OPENS)].flatMap((el): Opener[] => {
        if (!opens(el) || el.getAttribute("aria-pressed") === "true" || !shown(el)) return [];
        const name = el.getAttribute("data-control") ?? el.getAttribute("aria-label") ?? trimmed((el as HTMLElement).innerText);
        const at = met(el, 'button, [role="button"], [role="tab"], summary, [data-control]');
        const id = `${el.closest("[data-region]")?.getAttribute("data-region") ?? ""}/${name.replace(/\d+/g, "#")}`;
        return at === null || seen.has(id) ? [] : (seen.add(id), [{ id, name, words: runs(el), at }]);
      });
    },
    plain: () =>
      [...document.querySelectorAll(PLAIN)].flatMap((el): Opener[] => {
        if (el.closest(`[data-tip], [data-explain], [inert], ${FRAME}, ${CORNER}`) !== null || el.parentElement?.closest(PLAIN) != null || !shown(el)) return [];
        const at = met(el, PLAIN);
        const name = el.getAttribute("data-card") ?? el.querySelector("[data-card]")?.getAttribute("data-card") ?? el.getAttribute("aria-label") ?? trimmed((el as HTMLElement).innerText).split("\n")[0]!;
        return at === null ? [] : [{ id: name.replace(/\d+/g, "#"), name, words: runs(el), at }];
      }),
    wiki: () => {
      const w = document.querySelector<HTMLElement>("[data-region=wiki] [data-wiki-page]");
      return w === null ? null : runs(w);
    },
  };
  (window as unknown as T).__told = page;
}

/** Whether it is the frame's and no part of the game. */
const frame = (s: { readonly stands: Stands }): boolean => /^(?:corner|undo|drawer-settings|wiki|lesson|announce)$/.test(s.stands.region ?? "");
export const call = <R>(page: Page, f: (t: ToldPage) => R): Promise<Awaited<R>> => page.evaluate(`(${f.toString()})(window.__told)`) as Promise<Awaited<R>>;
const callWith = <R, A>(page: Page, f: (t: ToldPage, a: A) => R, a: A): Promise<Awaited<R>> => page.evaluate(`(${f.toString()})(window.__told, ${JSON.stringify(a)})`) as Promise<Awaited<R>>;
const touch = <R, A>(page: Page, f: (t: TouchPage, a: A) => R, a: A): Promise<Awaited<R>> => page.evaluate(`(${f.toString()})(window.__touch, ${JSON.stringify(a)})`) as Promise<Awaited<R>>;

/** What was opened once in a game and says the same wherever it stands: a word, a part of the page of one kind, a foe's page. */
export class Seen {
  readonly words = new Set<string>();
  readonly parts = new Map<string, number>();
  readonly wiki = new Set<string>();
  readonly cards = new Map<string, number>();
  /** What was pointed at, by the region it stands in and its name, with how often. */
  readonly pointed = new Map<string, number>();
  /** `before`: the states of the game that an earlier run has read. */
  constructor(before: readonly PageRead[] = []) {
    for (const r of before) {
      for (const p of r.parts) this.parts.set(`${r.kind}/${p.id}`, (this.parts.get(`${r.kind}/${p.id}`) ?? 0) + 1);
      for (const w of r.wiki) this.wiki.add(w.id);
      for (const c of new Set(r.foretold.map((f) => f.card))) this.cards.set(c, (this.cards.get(c) ?? 0) + 1);
      for (const b of [...r.boxes, ...r.parts.flatMap((p) => p.boxes)]) if (b.how === "in a box") this.words.add(b.on);
      for (const b of r.boxes) if (b.how === "pointed at") this.pointAt("", b.title);
      for (const p of r.parts) for (const b of p.boxes) if (b.how === "pointed at") this.pointAt(p.id, b.title);
    }
  }
  /** Whether it was pointed at often enough, counting this time: every card of a list raises a part of its own, with all the others beside it. */
  pointAt(part: string, name: string): boolean {
    const key = `${part.split("/")[0]}/${name.replace(/\d+/g, "#")}`, n = this.pointed.get(key) ?? 0;
    this.pointed.set(key, n + 1);
    return n >= POINT_TIMES;
  }
}

/** The most times a part of one name is opened in a game: its shape is one, what it holds comes from the state. */
const PART_TIMES = 5;
const CARD_TIMES = 2;
/** The most cards taken up in one state. */
const CARDS = 4;
/** How long a box is waited for, where the mouse rests (Tip.tsx: 250 ms, and 180 for a word in a box). */
const HOVER_MS = 600;

/** How long what a page takes away may still be seen going. */
const GONE_MS = 900;

/** Waits until nothing the page set off still plays, and its words stand. */
async function still(page: Page): Promise<void> {
  const until = (f: () => boolean, ms: number): Promise<void> => page.waitForFunction(f, null, { timeout: ms }).then(() => undefined, () => undefined);
  await until(() => (window as unknown as Win).__yard.idle(), 1_500);
  await until(() => (window as unknown as Win).__yard.stage()?.moving !== true && (window as unknown as Win).__yard.pressable?.() !== false, 3_000);
  await landed(page);
  const words = (): Promise<string> => touch(page, (t) => t.words(), null);
  for (let [i, was] = [0, await words()]; i < 8; i++) {
    await page.waitForTimeout(150);
    const is = await words();
    if (is === was) break;
    was = is;
  }
}

async function shut(page: Page): Promise<void> {
  for (let n = 0; n < 3 && (await call(page, (t) => t.open(1))) !== null; n++) await page.keyboard.press("Escape"), await page.waitForTimeout(40);
}

/** Every explanation on the page as it stands. */
async function boxesOn(page: Page, seen: Seen): Promise<{ readonly boxes: readonly Box[]; readonly shut: readonly Shut[] }> {
  const boxes: Box[] = [];
  const closed: Shut[] = [];
  const all = await call(page, (t) => t.anchors());
  // A word inside a card leaves its right click to the card: it is gone into in the card's own box, or pointed at.
  const own = all.filter((a) => a.at !== null && !a.outer);
  const opened = await callWith(page, (t, which: readonly number[]) => t.hold(which), own.map((a) => a.i));
  const got = new Set(opened.map((o) => o.i));
  const goIn: { readonly i: number; readonly name: string }[] = [];
  for (const o of opened) {
    const a = all[o.i]!;
    boxes.push({ title: o.title, text: o.text, ...(o.drawn === undefined ? {} : { drawn: o.drawn }), on: a.on, opens: a.opens, stands: a.stands, how: "right click", thing: a.thing });
    for (const w of o.words) if (!seen.words.has(w.name)) seen.words.add(w.name), goIn.push({ i: o.i, name: w.name });
  }
  await shut(page);
  for (const w of goIn) {
    // The box is held again and its word pointed at: the words of the last one opened are the ones that stand.
    const [again] = await callWith(page, (t, i: number) => t.hold([i]), w.i);
    const n = again?.words.find((x) => x.name === w.name)?.n;
    const at = n === undefined ? null : await callWith(page, (t, k: number) => t.word(k), n);
    let box: Pick<Box, "title" | "text" | "drawn"> | null = null;
    if (at !== null) {
      await page.mouse.move(at.x - 3, at.y);
      await page.mouse.move(at.x, at.y);
      await page.waitForSelector('[data-explain="2"]', { state: "attached", timeout: HOVER_MS }).catch(() => undefined);
      box = await call(page, (t) => t.open(2));
    }
    if (box !== null) boxes.push({ ...box, on: w.name, opens: false, stands: all[w.i]!.stands, how: "in a box", thing: null, inside: again!.title });
    else closed.push({ title: w.name, line: "", stands: all[w.i]!.stands });
    await shut(page);
  }
  const rested = all.filter((a) => a.at !== null && !got.has(a.i) && !(a.outer && seen.words.has(`${a.title}|${a.line}`)));
  for (const a of rested) {
    if (a.outer) {
      if (seen.words.has(`${a.title}|${a.line}`)) continue;
      seen.words.add(`${a.title}|${a.line}`);
    }
    await page.mouse.move(2, 400);
    await page.mouse.move(a.at!.x - 3, a.at!.y);
    await page.mouse.move(a.at!.x, a.at!.y);
    if (a.outer) {
      // Its card rises, and the word with it.
      await page.waitForTimeout(160);
      const now = await callWith(page, (t, i: number) => t.meets(i), a.i);
      if (now !== null) await page.mouse.move(now.x, now.y, { steps: 2 });
    }
    await page.waitForSelector('[data-explain="1"]', { state: "attached", timeout: HOVER_MS }).catch(() => undefined);
    const box = await call(page, (t) => t.open(1));
    if (box !== null) boxes.push({ ...box, on: a.on, opens: a.opens, stands: a.stands, how: "mouse", thing: a.thing });
    else closed.push({ title: a.title, line: a.line, stands: a.stands });
  }
  await page.mouse.move(2, 400);
  // What lies under another thing at every point of it is met by no pointer.
  for (const a of all) if (a.at === null) closed.push({ title: a.title, line: a.line, stands: a.stands });
  return { boxes, shut: closed };
}

export const said = async (page: Page): Promise<readonly Said[]> => (await touch(page, (t) => t.said(), null)).filter((s) => !frame(s));

/**
 * What comes up slowly is up: a page of the road fades in for seconds, or stands behind a plain sheet of colour till its
 * pictures are there. Last Train's stops were read without their answers for it (2026-12-25).
 */
async function up(page: Page): Promise<void> {
  const texts = async (): Promise<string> => (await said(page)).map((s) => s.text).join("\n");
  const comes = (): boolean => {
    if (document.getAnimations().some((a) => a.playState === "running" && Number.isFinite(Number(a.effect?.getComputedTiming().endTime ?? 0)))) return true;
    const sheet = document.elementsFromPoint(innerWidth / 2, innerHeight * 0.6).find((e) => e.childElementCount === 0 && (e.textContent ?? "") === "" && !/^(?:img|canvas|svg|video)$/i.test(e.tagName));
    if (sheet === undefined) return false;
    const [r, s] = [sheet.getBoundingClientRect(), getComputedStyle(sheet)];
    // Over something with words: a page's own ground lies under them.
    return r.width * r.height > innerWidth * innerHeight * 0.5 && s.backgroundImage === "none" && /^rgb\(/.test(s.backgroundColor) && [...document.querySelectorAll("button, h1, h2, p, span")].some((e) => {
      const b = e.getBoundingClientRect(), at = document.elementsFromPoint(b.left + b.width / 2, b.top + b.height / 2);
      return e.childElementCount === 0 && (e.textContent ?? "").trim() !== "" && at.includes(e) && at.indexOf(sheet) >= 0 && at.indexOf(sheet) < at.indexOf(e);
    });
  };
  for (let [i, was] = [0, ""]; i < 16; i++) {
    const is = await texts();
    if (is === was && !(await page.evaluate(comes))) return;
    was = is;
    await page.waitForTimeout(500);
  }
}

/** The pictures of a story that stand before the page are turned over, as a player does: what each says, till a press brings nothing new. */
async function pastPictures(page: Page): Promise<readonly Said[]> {
  const out: Said[] = [];
  const told = new Set<string>();
  // A press may do nothing at first: a picture that has only just come takes none, so that a double click passes none
  // unseen, and the next page waits for its own picture to load, some seconds at most.
  let idle = 0;
  for (let n = 0; n < 24 && idle < 4; n++) {
    const next = page.locator('[data-move-on="scene"]:not([disabled]):visible').last();
    if ((await next.count()) === 0) break;
    const has = await said(page);
    const news = has.filter((s) => s.what === "words" && !told.has(s.text));
    for (const s of news) told.add(s.text), out.push(s);
    const was = has.map((s) => s.text).join("\n");
    await next.click({ timeout: 2_000 }).catch(() => undefined);
    await still(page);
    await up(page);
    const same = (await said(page)).map((s) => s.text).join("\n") === was;
    idle = same ? idle + 1 : 0;
    if (same) await page.waitForTimeout(2_500);
  }
  return out;
}

/** The most controls pointed at on one page. */
const POINTED = 40;
/** How often one is pointed at in a region: an answer is another in each state, and why a card stays is not told by the first list it lies in. */
const POINT_TIMES = 3;

/** What a page draws anew while one of its controls or cards is pointed at that has no explanation of its own: why a card stays, what an answer costs. */
async function pointedAt(page: Page, seen: Seen, part: string): Promise<readonly Box[]> {
  const out: Box[] = [];
  await page.mouse.move(2, 400);
  await page.waitForTimeout(120);
  const texts = async (): Promise<readonly Said[]> => (await said(page)).filter((s) => s.what !== "place");
  const was = new Set((await texts()).flatMap((s) => [s.text, ...s.runs]));
  for (const p of (await call(page, (t) => t.plain())).filter((x) => !seen.pointAt(part, x.name)).slice(0, POINTED)) {
    await page.mouse.move(p.at.x - 3, p.at.y);
    await page.mouse.move(p.at.x, p.at.y);
    await page.waitForTimeout(260);
    const news = (await texts()).flatMap((s) => (was.has(s.text) ? [] : s.runs.filter((r) => !was.has(r)).map((r) => ({ r, stands: s.stands }))));
    if (news.length > 0) out.push({ title: p.name, text: [p.name, ...new Set(news.map((x) => x.r))].join("\n"), on: p.words, opens: false, stands: news[0]!.stands, how: "pointed at", thing: null });
  }
  await page.mouse.move(2, 400);
  return out;
}

/** Opens a state, and waits till all of it stands: a story's pictures are turned over, and what they say comes back. */
export async function openOn(page: Page, save: unknown): Promise<readonly Said[]> {
  await page.mouse.move(2, 400);
  await loadSave(page, save);
  // The title goes away meanwhile, and a sum counts up to what it is.
  await page.waitForTimeout(GONE_MS);
  await still(page);
  await up(page);
  return pastPictures(page);
}

/** Reads the page opened on `save`. */
export async function readPage(page: Page, save: unknown, seen: Seen): Promise<PageRead> {
  const pictures = await openOn(page, save);
  const now = await touch(page, (t) => t.now(), null);
  const drawn = await said(page);
  const was = await touch(page, (t) => t.words(), null);
  /** The page as it was: what was opened is shut by Escape, and where that does not do it the state is opened anew. */
  const open = async (): Promise<void> => {
    await page.mouse.move(2, 400);
    for (let n = 0; n < 2; n++) {
      await page.keyboard.press("Escape");
      await page.waitForTimeout(120);
      if ((await touch(page, (t) => t.now(), null)).revision === now.revision && (await touch(page, (t) => t.words(), null)) === was) return;
    }
    await loadSave(page, save);
    await still(page);
    await up(page);
    await pastPictures(page);
  };
  const ends = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-action-key^="endTurn"]')].map((el) => el.getAttribute("data-action-key")!))]);
  const opened = await boxesOn(page, seen);
  const first = { boxes: [...opened.boxes, ...(now.kind === "fight" ? [] : await pointedAt(page, seen, ""))], shut: opened.shut };

  const parts: Part[] = pictures.length === 0 ? [] : [{ id: "pictures", name: "pictures", said: pictures, boxes: [], shut: [] }];
  const texts = new Set(drawn.map((s) => s.text));
  const openers = await call(page, (t) => t.openers());
  for (const o of openers) {
    const id = `${now.kind}/${o.id}`;
    const times = seen.parts.get(id) ?? 0;
    const whole = [...seen.parts].filter(([k]) => k.endsWith(`/${o.id}`)).reduce((n, [, x]) => n + x, 0);
    if (times >= 2 || whole >= PART_TIMES) continue;
    seen.parts.set(id, times + 1);
    await page.mouse.click(o.at.x, o.at.y);
    await still(page);
    const then = await touch(page, (t) => t.now(), null);
    const lies = await page.evaluate(() => ["wiki", "drawer-settings"].some((r) => document.querySelector(`[data-region="${r}"]`) !== null));
    if (!lies && then.revision === now.revision) {
      const has = await said(page);
      const news = has.filter((s) => !texts.has(s.text));
      if (news.length > 0) {
        const more = await boxesOn(page, seen);
        parts.push({ id: o.id, name: then.over ?? o.name, said: news, boxes: [...more.boxes, ...(await pointedAt(page, seen, o.id))], shut: more.shut });
      }
    }
    await open();
  }

  const foretold: Foretold[] = [];
  if (now.kind === "fight" && now.pending === null) {
    const cards = await touch(page, () => [...document.querySelectorAll('[data-card-zone="hand"][data-card-uid], [data-zone="hand"] [data-card-uid]')].map((el) => ({ uid: Number(el.getAttribute("data-card-uid")), name: el.getAttribute("data-card") ?? el.querySelector("[data-card]")?.getAttribute("data-card") ?? "" })), null);
    const some = [...new Map(cards.map((c) => [c.name, c])).values()].filter((c) => (seen.cards.get(c.name) ?? 0) < CARD_TIMES).slice(0, CARDS);
    for (const c of some) {
      const ways = await touch(page, (t, uid: number) => t.ways(uid), c.uid);
      if (ways.length === 0) continue;
      seen.cards.set(c.name, (seen.cards.get(c.name) ?? 0) + 1);
      foretold.push(...(await heldOver(page, c, ways.slice(0, 5), texts)));
      await open();
    }
  }

  // A foe's own page, where a press on it opens one.
  const wiki: { id: string; text: string }[] = [];
  for (const b of first.boxes) {
    if (b.thing === null || !b.thing.startsWith("e:") || seen.wiki.has(b.thing)) continue;
    const at = (await call(page, (t) => t.anchors())).find((a) => a.thing === b.thing && a.at !== null)?.at;
    if (at == null) continue;
    seen.wiki.add(b.thing);
    await page.mouse.click(at.x, at.y);
    await page.waitForSelector("[data-region=wiki] [data-wiki-page]", { timeout: 2_000 }).catch(() => undefined);
    const text = await call(page, (t) => t.wiki());
    if (text !== null) wiki.push({ id: b.thing, text });
    await open();
  }
  return { kind: now.kind, said: drawn, boxes: first.boxes, shut: first.shut, openers: openers.map((o) => o.words), parts, foretold, ends, wiki };
}

/** A card taken up and held over the table, and then over each foe it can go to. */
async function heldOver(page: Page, card: { readonly uid: number; readonly name: string }, ways: ReturnType<TouchPage["ways"]>, before: ReadonlySet<string>): Promise<readonly Foretold[]> {
  const from = await touch(page, (t, uid: number) => t.point(`[data-card-uid="${uid}"]`), card.uid);
  if (from === null) return [];
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x, from.y * 0.75, { steps: 5 });
  const out: Foretold[] = [];
  for (const w of ways) {
    const to = w.to === "table" ? await touch(page, (t) => t.ground(), null) : w.drop === null ? null : await touch(page, (t, s: string) => t.drop(s), w.drop);
    if (to === null) continue;
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await page.waitForTimeout(160);
    const news = (await said(page)).filter((s) => s.what !== "card" && s.what !== "place" && !before.has(s.text)).flatMap((s) => (s.text.includes("→") ? [s.text] : s.runs).map((text) => ({ text, figure: s.stands.figure })));
    out.push({ key: w.key, card: card.name, foe: w.to === "foe" ? w.name : null, said: news });
  }
  await page.keyboard.press("Escape");
  await page.mouse.up();
  return out;
}
