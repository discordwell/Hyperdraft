// Numbers that count. Health, Block, money and energy stepped from what they were to what they are between two frames
// (filmed in every game, 2026-12-23). Here a whole number that a step of the game changes runs through what lies between.
//
// Nothing calls it and no page is written for it: a page marks its numbers already (`data-value-of`), and what it writes
// into one is counted to from what stood there, or, where the page turned, from what the page before said of the same
// field. The last thing drawn is what the page wrote, to the letter. A number inside a `data-value-waits` keeps saying
// what it said until that mark goes, and counts then: money that comes in coin by coin starts with the first coin.
//
// It is for what has happened. A number that says what a held card would do changes with the pointer and stands at once, and
// so does every number after an undo, with motion off, at Instant and on a page whose clock is held. One the page has said
// before it came true is no news: inside a `data-value-said` it stands at once too. A number the page counts itself is
// left to it. It gives time, never a look, and `GameClient.counts` turns it off.

import { ATTR } from "../page.ts";
import type { Counts, Whole } from "./count.ts";
import { countAt, wholeOf } from "./count.ts";

/** A number its page writes again this soon, in ms, is counted by the page. */
const OWN_MS = 80;

/** `t0`: when it set out (`performance.now()`), or null while its number waits. */
type Run = { readonly a: number; readonly b: number; readonly mark: string; readonly says: string; readonly t0: number | null; readonly ms: number };
const runs = new Map<Text, Run>();

/** Whether a number of the page is counting now, or waits to (hooks/hooks.ts `idle`). */
export const numbersMoving = (): boolean => runs.size > 0;

const VALUE = `[${ATTR.valueOf}]`;
const WAITS = `[${ATTR.valueWaits}]`;
const SAID = `[${ATTR.valueSaid}]`;

/** The marked numbers in what a page took out or put in, each with the text that says it. */
function valuesIn(nodes: Iterable<Node>): readonly { readonly field: string; readonly text: Text; readonly whole: Whole }[] {
  return [...nodes].flatMap((node) =>
    !(node instanceof Element)
      ? []
      : [...(node.matches(VALUE) ? [node] : []), ...node.querySelectorAll(VALUE)].flatMap((el) => {
          const text = [...el.childNodes].find((c): c is Text => c instanceof Text);
          const whole = text === undefined ? null : wholeOf(text.data);
          return whole === null ? [] : [{ field: el.getAttribute(ATTR.valueOf)!, text: text!, whole }];
        }),
  );
}

/** Counts the numbers of a page as they are drawn anew, and returns what stops it. */
export function watchNumbers(root: HTMLElement, world: { readonly counts: () => Counts | null }): () => void {
  /** When the page last wrote each number. */
  const written = new WeakMap<Text, number>();
  let looking = 0;

  const write = (text: Text, r: Run, f: number): void => {
    const says = f >= 1 ? r.says : `${r.mark}${countAt(r.a, r.b, f)}`;
    if (text.data !== says) text.data = says;
  };

  /** Sets a number that is written now counting from what was said before, where it can. */
  const count = (text: Text, was: Whole | null, counts: Counts | null, now: number): void => {
    const to = wholeOf(text.data);
    if (counts === null || was === null || to === null || was.mark !== to.mark || was.n === to.n || text.parentElement?.closest(SAID) != null) return;
    const n = Math.abs(was.n - to.n);
    const ms = Math.min(counts.most, counts.each * n);
    const waits = text.parentElement?.closest(WAITS) != null;
    if (!waits && (n < 2 || ms <= 0)) return;
    const run: Run = { a: was.n, b: to.n, mark: to.mark, says: text.data, t0: waits ? null : now, ms };
    runs.set(text, run);
    if (waits) text.data = `${was.mark}${was.n}`;
    else write(text, run, 0);
  };

  /** Takes what the page wrote, before it is painted. */
  const take = (records: readonly MutationRecord[]): void => {
    if (records.length === 0) return;
    const stood = new Map<Text, string>();
    const renamed = new Set<Node>();
    const [went, came]: [Set<Node>, Set<Node>] = [new Set(), new Set()];
    for (const r of records) {
      if (r.type === "attributes") {
        if (r.attributeName === ATTR.valueOf) renamed.add(r.target);
      } else if (r.type === "childList") {
        for (const n of r.removedNodes) went.add(n);
        for (const n of r.addedNodes) came.add(n);
      } else if (r.target instanceof Text && !stood.has(r.target)) stood.set(r.target, r.oldValue ?? "");
    }
    const now = performance.now();
    const counts = world.counts();
    for (const [text, was] of stood) {
      const el = text.parentElement?.closest(VALUE) ?? null;
      if (el === null) continue;
      const waits = runs.get(text)?.t0 === null;
      runs.delete(text);
      const last = written.get(text) ?? -Infinity;
      written.set(text, now);
      // An element that says another field now has another number, not a changed one.
      if (!renamed.has(el) && (waits || now - last >= OWN_MS)) count(text, wholeOf(was), counts, now);
    }
    // A page that turned took its numbers out and put the next page's in, with one drawing.
    const said = went.size === 0 || came.size === 0 || counts === null ? null : new Map(valuesIn(went).filter((v) => !v.text.isConnected).map((v) => [v.field, v.whole]));
    if (said !== null && said.size > 0) for (const v of valuesIn(came)) if (v.text.isConnected && !stood.has(v.text)) count(v.text, said.get(v.field) ?? null, counts, now);
    for (const [text, r] of runs) if (r.t0 === null && text.parentElement?.closest(WAITS) == null) runs.set(text, { ...r, t0: now });
    // What is written here is no word of the page's.
    seen.takeRecords();
    if (runs.size > 0) loop();
  };

  const loop = (): void => {
    if (looking !== 0) return;
    looking = requestAnimationFrame(() => {
      looking = 0;
      take(seen.takeRecords());
      // By the clock they set out by: a frame's own time falls behind it on a page that is slow to draw.
      const now = performance.now();
      for (const [text, r] of runs) {
        const f = r.t0 === null ? 0 : (now - r.t0) / r.ms;
        if (!text.isConnected || f >= 1) runs.delete(text);
        if (r.t0 !== null && text.isConnected) write(text, r, f);
      }
      seen.takeRecords();
      if (runs.size > 0) loop();
    });
  };

  const seen = new MutationObserver(take);
  seen.observe(root, { subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeFilter: [ATTR.valueOf, ATTR.valueWaits] });
  return () => {
    seen.disconnect();
    if (looking !== 0) cancelAnimationFrame(looking);
    for (const [text, r] of runs) write(text, r, 1);
    runs.clear();
  };
}
