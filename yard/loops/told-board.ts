// A fight that is drawn on canvases (HOLD FAST) has no element for a ship, a hand or a bay, and `told-page.ts` finds
// nothing there to point at. Here the pointer goes over the whole board in steps, and each box of words that comes up is
// an explanation; the numbers are caught as they are written onto the canvas.

import type { Said } from "../packages/shell/gfx/touch-page.ts";
import { type Box, openOn, type PageRead } from "./told-page.ts";
import type { Page } from "./whole.ts";

type Inked = { readonly text: string; readonly x: number; readonly y: number };
type Board = { halt(): Promise<void>; blind(): void; inked(): readonly Inked[]; sweep(y: number, width: number, step: number): Promise<readonly string[]> };
type W = Window & { __board: Board };

/** What a fight's board has beside the rest of its page. */
export type BoardRead = { readonly said: readonly Said[]; readonly boxes: readonly Box[] };

/** How far apart the pointer is set down: a container is as wide. */
const STEP = 40;
const STANDS = { region: "board", figure: null, tip: null } as const;

/** Runs in the page before anything of it does. */
export function boardPage(): void {
  /** When the picture being drawn is drawn, and the words written in the last one of each canvas: a board is drawn whole. */
  let at = 0;
  const last = new Map<HTMLCanvasElement, { at: number; words: Inked[] }>();
  const write = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (text, x, y, most) {
    const p = this.getTransform().transformPoint({ x, y }), had = last.get(this.canvas);
    if (had?.at === at) had.words.push({ text, x: p.x, y: p.y });
    else last.set(this.canvas, { at, words: [{ text, x: p.x, y: p.y }] });
    return most === undefined ? write.call(this, text, x, y) : write.call(this, text, x, y, most);
  };

  // The board answers the pointer with its next picture, and on a full machine one took a tenth of a second to come. From
  // `halt` on the pictures are asked for here and none is waited for, and what stands on the page is not painted: a board
  // took nine minutes with that and takes one without.
  const ask = window.requestAnimationFrame.bind(window), drop = window.cancelAnimationFrame.bind(window);
  const due = new Map<number, FrameRequestCallback>();
  let halted = false, n = 0;
  window.requestAnimationFrame = (f) => {
    if (!halted) return ask((t) => { at = t; f(t); });
    due.set(--n, f);
    return n;
  };
  window.cancelAnimationFrame = (id) => { if (!due.delete(id)) drop(id); };
  const rest = (ms = 0): Promise<void> => new Promise((r) => setTimeout(r, ms));
  const picture = async (): Promise<void> => {
    at += 200;
    const now = [...due.values()];
    due.clear();
    for (const f of now) f(at);
    await rest();
  };

  const drawn = (el: Element): boolean => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /** The blocks that words stand in, each whole: "Caught" in the middle of a sentence is a part of it. */
  const blocks = (): readonly HTMLElement[] => {
    const out = new Set<HTMLElement>(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walk.nextNode(); node !== null; node = walk.nextNode()) {
      let el = node.parentElement;
      if (node.textContent!.trim() === "" || el === null || /^(?:STYLE|SCRIPT)$/.test(el.tagName) || !drawn(el)) continue;
      while (el.parentElement !== null && getComputedStyle(el).display.startsWith("inline")) el = el.parentElement;
      out.add(el);
    }
    return [...out];
  };
  const wordsOf = (el: HTMLElement): string => el.innerText.replace(/[ \t\u00a0]+/g, " ").replace(/ *\n+ */g, "\n").trim();
  let known = new Set<string>(), over: Element | null = null;
  /** The mouse set down at a place, with all that a browser says of it. */
  const point = (x: number, y: number): void => {
    const el = document.elementFromPoint(x, y) ?? document.body;
    const say = (to: Element, what: string, other: Element | null, bubbles = true): void => {
      const says = { bubbles, cancelable: true, composed: true, clientX: x, clientY: y, relatedTarget: other };
      to.dispatchEvent(new PointerEvent(`pointer${what}`, { ...says, pointerId: 1, pointerType: "mouse", isPrimary: true }));
      to.dispatchEvent(new MouseEvent(`mouse${what}`, says));
    };
    const above = (of: Element, not: Element | null): readonly Element[] => {
      const all: Element[] = [];
      for (let q: Element | null = of; q !== null && (not === null || !q.contains(not)); q = q.parentElement) all.push(q);
      return all;
    };
    if (el !== over) {
      const from = over?.isConnected ? over : null;
      if (from !== null) {
        say(from, "out", el);
        for (const q of above(from, el)) say(q, "leave", el, false);
      }
      say(el, "over", from);
      for (const q of [...above(el, from)].reverse()) say(q, "enter", from, false);
      over = el;
    }
    say(el, "move", null);
  };
  (window as unknown as W).__board = {
    async halt() {
      halted = true;
      await new Promise((r) => ask(r));
      at = Math.max(at, performance.now());
      for (let i = 0; i < 12; i++) await picture();
      known = new Set(blocks().map(wordsOf));
    },
    blind() {
      const to = CanvasRenderingContext2D.prototype as unknown as Record<string, (this: CanvasRenderingContext2D, ...a: unknown[]) => unknown>;
      // A canvas that is not on the page is a picture in the making, and the board may read it back.
      for (const f of ["fill", "stroke", "fillRect", "strokeRect", "clearRect", "drawImage", "fillText", "strokeText"]) {
        const paint = to[f]!;
        to[f] = function (...a) { return this.canvas.isConnected ? undefined : paint.apply(this, a); };
      }
    },
    inked: () => [...last].filter(([canvas]) => canvas.isConnected && drawn(canvas)).flatMap(([, q]) => q.words),
    async sweep(y, width, step) {
      const met = new Set<string>();
      for (let x = step / 2; x < width; x += step) {
        const el = document.elementFromPoint(x, y), drawnOn = el instanceof HTMLCanvasElement || el?.className === "hff-touch";
        // An element says the same wherever the pointer is on it, and waits a little before it does.
        if (!drawnOn && el === over) continue;
        point(x, y);
        await rest(drawnOn ? 0 : 130);
        await picture();
        const news = (): readonly HTMLElement[] => blocks().filter((el) => !known.has(wordsOf(el)));
        if (news().length > 0) await picture();
        const fresh = news();
        const lines = new Set(fresh.filter((el) => !fresh.some((q) => q !== el && q.contains(el))).flatMap((el) => wordsOf(el).split("\n")));
        if (lines.size > 0) met.add([...lines].join("\n"));
      }
      return [...met];
    },
  };
}

const ask = <R>(page: Page, f: string): Promise<R> => page.evaluate(`window.__board.${f}`) as Promise<R>;

/** What is written on the board of the fight saved in `save`, and what comes up where one points. */
export async function readBoard(page: Page, save: unknown): Promise<BoardRead> {
  await openOn(page, save);
  await ask(page, "halt()");
  const written = new Map((await ask<readonly Inked[]>(page, "inked()")).map((q) => [q.text, q]));
  await ask(page, "blind()");
  const size = page.viewportSize()!, texts = new Set<string>();
  for (let y = STEP / 2; y < size.height; y += STEP) for (const text of await ask<readonly string[]>(page, `sweep(${y}, ${size.width}, ${STEP})`)) texts.add(text);
  return {
    said: [...written.values()].map(({ text, x, y }) => ({ what: "words", text, runs: [text], at: { x: Math.round(x), y: Math.round(y) }, grey: false, on: false, stands: STANDS, called: null })),
    boxes: [...texts].map((text) => {
      const title = text.split("\n")[0]!;
      return { title, text, on: "", opens: false, stands: { ...STANDS, tip: title }, how: "pointed at", thing: null };
    }),
  };
}

/** The page with its board. */
export const withBoard = (read: PageRead, board: BoardRead): PageRead =>
  ({ ...read, said: [...read.said, ...board.said], boxes: [...read.boxes, ...board.boxes.filter((b) => !read.boxes.some((x) => x.text === b.text))] });
