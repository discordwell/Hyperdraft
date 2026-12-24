// What a played card does for the cards left in the hand: a light flies from it to each card it helps, and as the light
// comes in that card's number counts up and hops, or its cost down. A number that fell changes at once.
//
// The hand has the new faces as soon as the play is made. Here a number that rose goes on saying what it said until its
// light is there, written into the text the page drew, so no card is laid out anew while it counts.

import { useLayoutEffect, useRef } from "react";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import type { PlayedCard, Stand } from "./flight.tsx";
import { liesAt, useDrop } from "./flight.tsx";

/**
 * In ms at the plain speed: when the first light sets out, how long each is on its way, how far apart the first two set
 * out, how much of that is left to each next one, all of them within `spread`, and how long a number counts and hops.
 */
export const RISES = { leaves: 60, flies: 210, apart: 110, quickens: 0.8, spread: 300, counts: 260, hops: 340 } as const;
/** When the `i`th of `n` lights of a play sets out, in ms from the play: each sooner after the last. */
export const leavesAt = (i: number, n: number): number => {
  const upTo = (k: number): number => (RISES.apart * (1 - RISES.quickens ** k)) / (1 - RISES.quickens);
  return RISES.leaves + upTo(i) * Math.min(1, RISES.spread / Math.max(1, upTo(n - 1)));
};
/** And when it comes in. */
export const comesIn = (i: number, n: number): number => leavesAt(i, n) + RISES.flies;

type Hand = readonly { readonly uid: number; readonly cost: number | null; readonly text: string }[];
/** How many of the cards left in the hand a play helps: they cost less, or a number of their rule is higher. */
export function helpedIn(before: Hand, after: Hand): number {
  const left = new Map(after.map((c) => [c.uid, c]));
  return before.filter((was) => {
    const now = left.get(was.uid);
    return now !== undefined && ((was.cost !== null && now.cost !== null && now.cost < was.cost) || risesIn(was.text, now.text) !== null);
  }).length;
}

/** One number a text says otherwise than it did: where it stands in it, and what it was and is. */
export type Rise = { readonly at: number; readonly from: number; readonly to: number };

/** What a sum starts from stands in a card's words once something is added to it (mechanics/words.ts): "4 damage, 4 more for", then "8 damage: 4, 4 more for". */
const START = /: (\d+), (?=\d+ more)/;
/** The numbers of `now` that are better than in `was`, the words round them the same: higher in a rule, lower for a cost. Null: none, or other words. */
export function risesIn(before: string, now: string, cost = false): readonly Rise[] | null {
  const start = START.exec(now)?.[1], was = start === undefined || START.test(before) ? before : before.replace(/, (?=\d+ more)/, `: ${start}, `);
  if (before === now || was.replace(/\d+/g, "#") !== now.replace(/\d+/g, "#")) return null;
  const old = [...was.matchAll(/\d+/g)].map((m) => Number(m[0]));
  const up = [...now.matchAll(/\d+/g)].flatMap((m, i) => ((cost ? Number(m[0]) < old[i]! : Number(m[0]) > old[i]!) ? [{ at: i, from: old[i]!, to: Number(m[0]) }] : []));
  return up.length === 0 ? null : up;
}

/** `now` with its risen numbers `f` of the way from what they were, 0 to 1. */
export function countedTo(now: string, rises: readonly Rise[], f: number): string {
  let i = -1;
  return now.replace(/\d+/g, (n) => {
    i++;
    const r = rises.find((x) => x.at === i);
    return r === undefined ? n : String(Math.round(r.from + (r.to - r.from) * Math.min(1, Math.max(0, f))));
  });
}

type Waiting = { readonly card: Element; readonly text: Text; readonly says: string; readonly rises: readonly Rise[]; lands: number | null; hopped: boolean; /** The last light of its play comes to it. */ last?: boolean };

const CARDS = '[data-region="fight"] [data-card-zone="hand"][data-card-uid]';
/** What draws the words of a card of the hand: on a phone its numbers stand over the face, whose own words are not in sight. */
const drawnBy = (card: Element): Element => card.closest(".ph-slot")?.querySelector(".ph-rest") ?? card;
/** The texts of a card that are in sight, and whether each is its cost. */
function* textsOf(card: Element): Generator<readonly [Text, boolean]> {
  const walk = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) if (/\d/.test((n as Text).data)) yield [n as Text, n.parentElement?.closest(".card-cost, .ph-cost") != null];
}
/** Where the first risen number of a text is drawn, in the page's design px. */
function placeOf({ text, rises }: Waiting) {
  const m = [...text.data.matchAll(/\d+/g)][rises[0]!.at];
  if (m === undefined || !text.isConnected) return null;
  const range = document.createRange();
  range.setStart(text, m.index);
  range.setEnd(text, m.index + m[0].length);
  if (typeof range.getBoundingClientRect !== "function") return null;
  const r = range.getBoundingClientRect(), host = text.parentElement!, h = host.getBoundingClientRect(), d = designRect(host);
  if (r.width === 0 || h.width === 0) return null;
  const k = d.w / h.width;
  return { x: d.x + (r.left + r.width / 2 - h.left) * k, y: d.y + (r.top + r.height / 2 - h.top) * k, size: Number.parseFloat(getComputedStyle(host).fontSize) || 16 };
}

/** `clear`: where a card let go of over a foe lies as its lights leave it (flight.tsx). `replays`: a step is still being shown, so its lights are yet to come. `stands`, `pace`: as flight.tsx has them. */
export function Rises(props: { readonly played: PlayedCard | null; readonly replays: boolean; readonly stands: ReadonlyMap<number, Stand>; readonly clear: { readonly x: number; readonly y: number }; readonly pace: number }) {
  const { played, replays, pace } = props;
  const layer = useRef<HTMLDivElement>(null), dropped = useDrop(), kept = useRef<ReturnType<typeof keep> | null>(null);
  kept.current ??= keep();
  const k = kept.current;
  useLayoutEffect(() => k.drawn({ played, replays, pace, stands: props.stands, clear: props.clear, dropped, host: layer.current }));
  useLayoutEffect(() => k.starts(layer.current), []);
  return <div ref={layer} aria-hidden="true" data-region="rises" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "var(--z-flight)" }} />;
}

type Drawn = { readonly played: PlayedCard | null; readonly replays: boolean; readonly pace: number; readonly stands: ReadonlyMap<number, Stand>; readonly clear: { readonly x: number; readonly y: number }; readonly dropped: ReturnType<typeof useDrop>; readonly host: HTMLElement | null };

/** Keeps what every number of the hand says, by the page's own word, and lets those that rose say it as their light comes in. */
function keep() {
  /** What the page last wrote into each text, and which it wrote since this looked. */
  let truth = new Map<Text, string>();
  const wrote = new Set<Node>();
  const watch = typeof MutationObserver === "undefined" ? null : new MutationObserver((all) => note(all));
  const note = (all: readonly MutationRecord[]) => { for (const r of all) wrote.add(r.target); };
  let waiting: Waiting[] = [], last: PlayedCard | null = null, first = true, stood = new Map<number, Stand>(), tick = 0, pace = 1, host: HTMLElement | null = null;

  /** Writes into a text what is not the page's word. */
  const write = (w: Waiting, f: number) => {
    const says = f >= 1 ? w.says : countedTo(w.says, w.rises, f);
    if (w.text.data === says) return;
    note(watch?.takeRecords() ?? []);
    w.text.data = says;
    watch?.takeRecords();
  };
  const settle = () => { for (const w of waiting) write(w, 1); waiting = []; };

  function step() {
    const now = performance.now();
    waiting = waiting.filter((w) => {
      if (w.lands === null || now < w.lands) return true;
      if (!w.hopped) { w.hopped = true; hop(w); }
      const f = (now - w.lands) / (RISES.counts * pace);
      write(w, f);
      return f < 1;
    });
    tick = waiting.some((w) => w.lands !== null) ? requestAnimationFrame(step) : 0;
  }

  /** The number itself, larger than its card, for as long as it counts. */
  function hop(w: Waiting) {
    const at = placeOf(w);
    if (at === null || host === null) return;
    const el = document.createElement("b"), glow = document.createElement("i"), { fontFamily, fontWeight } = getComputedStyle(w.text.parentElement!);
    el.className = "rise-hop";
    glow.className = "rise-glow";
    for (const x of [glow, el]) Object.assign(x.style, { left: `${at.x}px`, top: `${at.y}px` });
    Object.assign(el.style, { fontSize: `${at.size}px`, fontFamily, fontWeight });
    host.append(glow, el);
    const r = w.rises[0]!, from = performance.now(), all = RISES.hops * pace;
    const count = () => {
      const says = String(Math.round(r.from + (r.to - r.from) * Math.min(1, (performance.now() - from) / (RISES.counts * pace))));
      if (el.textContent !== says) el.textContent = says;
      if (el.isConnected) requestAnimationFrame(count);
    };
    count();
    const wide = Math.min(1, w.card.getBoundingClientRect().width === 0 ? 1 : designRect(w.card).w / 124) * (w.last === true ? 1.35 : 1);
    glow.animate([{ opacity: 0, scale: 0.4 * wide }, { opacity: 1, scale: wide, offset: 0.2 }, { opacity: 0, scale: 1.5 * wide }], { duration: all * 1.4, easing: "ease-out", fill: "both" }).onfinish = () => glow.remove();
    el.animate([{ translate: "0 0", scale: 1 }, { translate: "0 -8px", scale: w.last === true ? 2.5 : 2, offset: 0.35, easing: "ease-in-out" }, { translate: "0 0", scale: 1.6, offset: 0.7 }, { translate: "0 0", scale: 1 }], { duration: all, fill: "both" }).onfinish = () => el.remove();
  }

  /** A light from where the card was let go of to the number, and its tail. */
  function light(w: Waiting, from: { readonly x: number; readonly y: number }, late: number, stand: Stand | undefined) {
    // A phone's cards are half as wide as the desk's, and the light with them.
    const at = placeOf(w), large = Math.min(1, (stand?.at.w ?? 124) / 124);
    if (at === null || host === null) return;
    // The hand is closing up over the gap: the light goes to where the card will stand.
    const now = designRect(w.card), x = at.x + (stand === undefined ? 0 : stand.at.x + stand.at.w / 2 - now.x - now.w / 2) - from.x, y = at.y - from.y, up = -Math.min(120, 40 + 0.25 * Math.abs(x));
    for (let i = 0; i < 8; i++) {
      const el = document.createElement("i");
      el.className = "rise-light";
      Object.assign(el.style, { left: `${from.x}px`, top: `${from.y}px`, opacity: "0" });
      host.append(el);
      const way = Array.from({ length: 9 }, (_, j): Keyframe => { const u = (j / 8) ** 1.35; return { translate: `${x * u}px ${y * u + up * 4 * u * (1 - u)}px`, scale: large * (1 - 0.1 * i) * (0.7 + 0.5 * u), opacity: (1 - 0.12 * i) * Math.min(1, j / 1.5) }; });
      el.animate(way, { duration: RISES.flies * pace, delay: late + i * 9 * pace }).onfinish = () => el.remove();
    }
  }

  return {
    starts(layer: HTMLElement | null) {
      const fight = layer?.closest('[data-region="fight"]');
      if (fight != null) watch?.observe(fight, { subtree: true, characterData: true });
      // Whoever takes hold of the hand reads it as it is.
      const down = (e: PointerEvent) => { if (e.target instanceof Element && e.target.closest('[data-zone="hand"]') !== null) settle(); };
      window.addEventListener("pointerdown", down, true);
      return () => { window.removeEventListener("pointerdown", down, true); watch?.disconnect(); cancelAnimationFrame(tick); tick = 0; settle(); truth = new Map(); };
    },
    /** The page was drawn anew. */
    drawn(now: Drawn) {
      ({ pace, host } = now);
      note(watch?.takeRecords() ?? []);
      const seen = new Map<Text, string>(), scene = now.pace > 0 ? [...document.querySelectorAll(CARDS)] : [];
      for (const card of scene) for (const [text, cost] of textsOf(drawnBy(card))) {
        const was = truth.get(text), says = was === undefined || wrote.has(text) ? text.data : was;
        seen.set(text, says);
        if (was === undefined || was === says) continue;
        waiting = waiting.filter((w) => w.text !== text);
        const rises = now.replays ? risesIn(was, says, cost) : null;
        if (rises !== null) waiting.push({ card, text, says, rises, lands: null, hopped: false });
      }
      truth = seen;
      wrote.clear();
      waiting = waiting.filter((w) => seen.has(w.text));
      const set = waiting.filter((w) => w.lands === null);
      if (now.played !== null && now.played !== last && !first && set.length > 0) {
        const at = stood.get(now.played.uid)?.at, from = at === undefined ? now.dropped() : liesAt(at, now.dropped(), now.clear), t = performance.now();
        const helped = [...new Set(set.map((w) => w.card))].map((card) => ({ card, x: card.getBoundingClientRect().left })).sort((a, b) => a.x - b.x);
        helped.forEach(({ card }, i) => {
          const lands = comesIn(i, helped.length) * pace;
          set.filter((w) => w.card === card).forEach((w, n) => {
            w.lands = t + lands;
            w.last = helped.length > 1 && i === helped.length - 1;
            if (n === 0 && from !== null) light(w, from, lands - RISES.flies * pace, now.stands.get(Number(card.getAttribute("data-card-uid"))));
          });
        });
      }
      [last, first] = [now.played, false];
      // Shown to its end with no card played in it: they are simply so.
      if (!now.replays) { for (const w of waiting) if (w.lands === null) write(w, 1); waiting = waiting.filter((w) => w.lands !== null); }
      for (const w of waiting) if (!w.hopped) write(w, 0);
      if (tick === 0 && waiting.some((w) => w.lands !== null)) step();
      stood = new Map([...stood, ...now.stands]);
    },
  };
}
