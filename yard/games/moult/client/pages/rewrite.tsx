// A card made better as a scribe mends a page: her entry as it is, large, and under it as it would be; then a knife scrapes
// the old words off, a pen writes the new ones in their place, gold goes round the initial, and the entry is cut out and
// goes to the deck. The run has it already, and the replay holds the page for `UPGRADE_MS` (beats.tsx); a press ends that,
// and all of this with it.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { INK } from "../inks.ts";
import { EntryFace, INITIAL } from "./entry.tsx";
import { BAR, flies, lands, lift, usePace } from "./goes.tsx";
import { TAKES_MS, UPGRADES } from "./times.ts";
import { KNIFE, QUILL, tool } from "./tools.ts";
import type { Written } from "./written.ts";
import { highOf, sizes, titled } from "./written.ts";

/** A part of an entry, in shares of its width and height. */
type Part = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };
/** Where an entry has its initial, its name, and each line of its words. */
type Lines = { readonly initial: Part; readonly name: Part; readonly words: Part; readonly lines: readonly Part[] };

function writtenOn(entry: Element): Lines | null {
  const all = entry.getBoundingClientRect(), initial = entry.querySelector(".m-initial"), name = entry.querySelector(".m-entry-name"), text = entry.querySelector(".m-entry-says");
  if (initial === null || name === null || text === null) return null;
  const part = (r: DOMRect): Part => ({ x0: (r.left - all.left) / all.width, x1: (r.right - all.left) / all.width, y0: (r.top - all.top) / all.height, y1: (r.bottom - all.top) / all.height });
  const range = document.createRange();
  range.selectNodeContents(text);
  const lines: Part[] = [];
  for (const r of [...range.getClientRects()].filter((r) => r.width > 0).map(part).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)) {
    const on = lines.at(-1);
    if (on !== undefined && (r.y0 + r.y1) / 2 < on.y1) lines[lines.length - 1] = { x0: Math.min(on.x0, r.x0), x1: Math.max(on.x1, r.x1), y0: on.y0, y1: Math.max(on.y1, r.y1) };
    else lines.push(r);
  }
  range.selectNodeContents(name);
  const box = part(name.getBoundingClientRect()), says = part(text.getBoundingClientRect());
  return { initial: part(initial.getBoundingClientRect()), name: { ...box, x1: part(range.getBoundingClientRect()).x1 }, words: { ...says, x1: Math.max(...lines.map((l) => l.x1)), y1: lines.at(-1)?.y1 ?? says.y1 }, lines };
}

const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
/** The knife goes over a part once: from when to when, in shares of its time, and which way. */
type Stroke = Part & { readonly from: number; readonly to: number; readonly way: 1 | -1 };
/** Over the initial where another cost goes into it, the name, and the words in two goes; `edge` round them. */
const strokesOver = (was: Lines, is: Lines, cost: boolean, edge: number): readonly Stroke[] => {
  const y0 = was.words.y0, y1 = Math.max(was.words.y1, is.words.y1), mid = (y0 + y1) / 2, words = { x0: was.words.x0 - edge, x1: Math.max(was.words.x1, is.words.x1) + edge };
  return [
    { x0: cost ? was.initial.x0 : was.name.x0 - edge, x1: Math.max(was.name.x1, is.name.x1) + edge, y0: was.name.y0, y1: was.name.y1, from: 0, to: 0.3, way: 1 },
    { ...words, y0, y1: mid, from: 0.34, to: 0.62, way: -1 },
    { ...words, y0: mid, y1, from: 0.66, to: 1, way: 1 },
  ];
};
const share = (k: number, from: number, to: number): number => Math.min(1, Math.max(0, (k - from) / (to - from)));

/** How far over the entry's edges the flakes of ink fly, in the measure of the hand that works on it. */
const ROUND = 0.3, FLAKES = 26, FALLS_MS = 380;
/** What the knife has done `ms` after it began, `by` the measure of the hand: bare skin in ragged rows with the old ink still faint in it, and the flakes that came off. */
function scrape(c: CanvasRenderingContext2D, w: number, h: number, by: number, strokes: readonly Stroke[], ms: number): void {
  const k = ms / UPGRADES.scrape;
  c.clearRect(-ROUND * by, -ROUND * by, w + 2 * ROUND * by, h + 2 * ROUND * by);
  strokes.forEach((s, i) => {
    const gone = share(k, s.from, s.to), rows = Math.max(3, Math.round(((s.y1 - s.y0) * h) / (0.036 * by))), tall = ((s.y1 - s.y0) * h) / rows;
    if (gone === 0) return;
    for (let r = 0; r < rows; r++) {
      const seed = i * 31 + r, wide = (s.x1 - s.x0) * w, a = s.x0 * w + 0.03 * wide * hash(seed), b = s.x1 * w - 0.03 * wide * hash(seed + 7);
      const lead = Math.min(1, gone * (1.04 + 0.12 * hash(seed + 3))), y = s.y0 * h + r * tall, [x0, x1] = s.way > 0 ? [a, a + (b - a) * lead] : [b - (b - a) * lead, b];
      c.globalAlpha = 0.9 + 0.06 * hash(seed + 5);
      c.fillStyle = r % 3 === 1 ? "#f1e7cf" : "#efe3c9";
      c.beginPath();
      c.moveTo(x0, y + 0.3 * tall); c.lineTo(x0 + 0.012 * wide, y); c.lineTo(x1 - 0.008 * wide, y); c.lineTo(x1, y + 0.6 * tall); c.lineTo(x1 - 0.014 * wide, y + tall * 0.97); c.lineTo(x0 + 0.006 * wide, y + tall * 0.97);
      c.fill();
      c.globalAlpha = 0.2;
      c.fillStyle = INK.line;
      if (hash(seed + 9) > 0.45) c.fillRect(x0 + (x1 - x0) * 0.2 * hash(seed + 11), y + tall * 0.55, (x1 - x0) * (0.3 + 0.4 * hash(seed + 13)), Math.max(1, 0.004 * by));
    }
  });
  c.fillStyle = INK.iron;
  for (let i = 0; i < FLAKES; i++) {
    const s = strokes[i % strokes.length]!, at = hash(i + 41), born = (s.from + (s.to - s.from) * at) * UPGRADES.scrape, t = (ms - born) / FALLS_MS;
    if (t <= 0 || t >= 1) continue;
    const x = (s.way > 0 ? s.x0 + (s.x1 - s.x0) * at : s.x1 - (s.x1 - s.x0) * at) * w + s.way * 0.14 * by * t * (0.4 + hash(i + 3)), y = (s.y0 + (s.y1 - s.y0) * hash(i + 17)) * h + by * (0.62 * t * t - 0.16 * t * hash(i + 23)), long = by * (0.012 + 0.02 * hash(i + 29));
    c.save();
    c.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3;
    c.translate(x, y);
    c.rotate(6 * hash(i + 31) + 5 * t);
    c.beginPath(); c.moveTo(-long, 0); c.quadraticCurveTo(0, -long * 0.9, long, 0); c.quadraticCurveTo(0, -long * 0.25, -long, 0); c.fill();
    c.restore();
  }
}

const pc = (n: number): string => `${(100 * n).toFixed(2)}%`;
/** The card written as far as `x` on the line between `y0` and `y1`, and all of what is over it. */
const upTo = (x: number, y0: number, y1: number): string => `polygon(0% 0%, 100% 0%, 100% ${pc(y0)}, ${pc(x)} ${pc(y0)}, ${pc(x)} ${pc(y1)}, 0% ${pc(y1)})`;

/** The new words line by line, and the pen at the end of what is written. */
function writing(on: Lines, w: number, h: number, by: number): { readonly clip: Keyframe[]; readonly pen: Keyframe[] } {
  const rows = [on.name, ...on.lines], lifts = 0.05, long = rows.map((r) => r.x1 - r.x0 + (0.12 * by) / w), all = long.reduce((n, l) => n + l, 0) / (1 - lifts * (rows.length - 1));
  const clip: Keyframe[] = [], pen: Keyframe[] = [];
  let t = 0;
  rows.forEach((r, i) => {
    const next = rows[i + 1], y0 = i === 0 ? 0 : i === 1 ? on.words.y0 : (rows[i - 1]!.y1 + r.y0) / 2, y1 = i === 0 ? r.y1 : next === undefined ? 1 : (r.y1 + next.y0) / 2, end = next === undefined ? 1 : t + long[i]! / all;
    // The initial before the name is painted before the pen sets out, and the miniature behind it is there already.
    clip.push({ offset: t, clipPath: upTo(r.x0 - 0.01, y0, y1) }, { offset: end, clipPath: upTo(next === undefined ? 1 : r.x1 + 0.02, y0, y1) });
    const line = r.y1 - 0.24 * (r.y1 - r.y0), bobs = Math.max(4, Math.round(((r.x1 - r.x0) * w * 14) / by));
    for (let b = 0; b <= bobs; b++) pen.push({ offset: t + (end - t) * (b / bobs), transform: `translate(${((r.x0 + (r.x1 - r.x0) * (b / bobs)) * w).toFixed(1)}px, ${(line * h - (b % 2) * 0.026 * by).toFixed(1)}px) rotate(${b % 2 === 0 ? 0 : -3}deg)` });
    if (next !== undefined) clip.push({ offset: end, clipPath: upTo(1, y0, y1) }, { offset: end + lifts, clipPath: upTo(1, y0, y1) });
    t = end + lifts;
  });
  return { clip, pen };
}

const FADES = { duration: 130, easing: "ease-out", fill: "both" } as const;

type Look = Written & { readonly apart: number };
/** The entry as large as both of it go in, one under the other, over the button. */
function lay(old: CardFace, next: CardFace, room: { readonly w: number; readonly h: number }, k: number, phone: boolean): Look {
  const apart = phone ? 14 : 44 * k, foot = phone ? 56 : 130 * k, most = phone ? 21 : 44 * k;
  const at = (e: number): Look => titled([old, next], { colW: room.w, e, mini: Math.min(7.6 * e, phone ? 150 : 330 * k), apart });
  let e = most;
  while (e > most / 2 && highOf(old, at(e)) + highOf(next, at(e)) + apart + foot > room.h) e -= most / 60;
  return at(e);
}

/** `going`: she has pressed for it, and the page is held. `ask`: the button under them. */
export function Rewrite(props: { readonly old: CardFace; readonly next: CardFace; readonly room: { readonly w: number; readonly h: number }; readonly k: number; readonly phone: boolean; readonly going: boolean; readonly ask: ReactNode }) {
  const { old, next, going, phone } = props, look = lay(old, next, props.room, props.k, phone), { e } = look, all = useRef<HTMLDivElement>(null), pace = usePace(), h = Math.max(highOf(old, look), highOf(next, look));
  useLayoutEffect(() => {
    const on = all.current, page = on?.closest<HTMLElement>(".m-page"), was = on?.querySelector<HTMLElement>(".m-was"), is = on?.querySelector(".m-is > .m-entry"), deck = page?.querySelector(BAR.deck);
    if (!going || pace === 0 || on == null || page == null || was == null || is == null || deck == null) return;
    const before = writtenOn(was.firstElementChild!), after = writtenOn(is);
    if (before === null || after === null) return;
    // The hand that works on it is as large as on a card with words of this size.
    const w = was.offsetWidth, h = was.offsetHeight, by = 13 * e, sharp = Math.min(2, devicePixelRatio), ran: Animation[] = [], made: Element[] = [];
    const run = (el: Element, frames: Keyframe[], ms: number, after = 0, more: KeyframeAnimationOptions = {}): Animation => {
      const a = el.animate(frames, { duration: ms * pace, delay: after * pace, fill: "both", ...more });
      ran.push(a);
      return a;
    };
    const put = <E extends Element>(el: E): E => { was.append(el); made.push(el); return el; };
    const putTool = (of: string): Element => { was.insertAdjacentHTML("beforeend", tool(of, by / 310)); made.push(was.lastElementChild!); return was.lastElementChild!; };

    for (const el of on.querySelectorAll(".m-is, .m-ask")) ran.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { ...FADES, duration: FADES.duration * pace }));

    const canvas = put(document.createElement("canvas")), c = canvas.getContext("2d")!, strokes = strokesOver(before, after, old.cost !== next.cost, (0.02 * by) / w);
    canvas.className = "m-bared";
    canvas.width = (w + 2 * ROUND * by) * sharp;
    canvas.height = (h + 2 * ROUND * by) * sharp;
    canvas.style.cssText = `left:${-ROUND * by}px;top:${-ROUND * by}px;width:${w + 2 * ROUND * by}px;height:${h + 2 * ROUND * by}px`;
    c.setTransform(sharp, 0, 0, sharp, ROUND * by * sharp, ROUND * by * sharp);
    const t0 = performance.now();
    let frame = requestAnimationFrame(function draws(t) {
      const ms = (t - t0) / pace;
      scrape(c, w, h, by, strokes, ms);
      if (ms < UPGRADES.scrape + FALLS_MS) frame = requestAnimationFrame(draws);
    });

    const written = put(document.createElement("span")), { clip, pen } = writing(after, w, h, by);
    written.className = "m-anew";
    written.append(is.cloneNode(true));
    run(written, clip, UPGRADES.write, UPGRADES.scrape);

    const knife = putTool(KNIFE), quill = putTool(QUILL), wrote = UPGRADES.scrape + UPGRADES.write;
    run(knife, strokes.flatMap((s) => [s.from, s.to].map((offset, i) => ({ offset, transform: `translate(${(((s.way > 0) === (i === 0) ? s.x0 : s.x1) * w).toFixed(1)}px, ${(s.y1 * h - 0.01 * by).toFixed(1)}px) rotate(${s.way * 7}deg)` }))), UPGRADES.scrape);
    run(knife, [{ opacity: 1 }, { opacity: 0 }], 70, UPGRADES.scrape);
    run(quill, pen, UPGRADES.write, UPGRADES.scrape);
    run(quill, [{ opacity: 0 }, { opacity: 1 }], 40, UPGRADES.scrape);
    run(quill, [{ opacity: 1 }, { opacity: 0 }], 90, wrote, { fill: "forwards" });

    const gilt = document.createElement("i");
    gilt.className = "m-gilt";
    written.querySelector(".m-initial")!.append(gilt);
    run(gilt, [{ clipPath: "polygon(0% 0%, 0% 0%, 0% 0%)" }, { clipPath: "polygon(0% 0%, 220% 0%, 0% 220%)" }], UPGRADES.gild, wrote);
    run(gilt, [{ backgroundPosition: "100% 0%" }, { backgroundPosition: "0% 0%" }], UPGRADES.gild + UPGRADES.stands, wrote);
    // The gold lies outside the entry, which the writing is cut to.
    run(written, [{ clipPath: "none" }, { clipPath: "none" }], 1, wrote, { fill: "forwards" });

    const goes = setTimeout(() => {
      const { copy, by, small } = lift(page, written, deck);
      for (const [name, value] of Object.entries(sizes(look))) copy.style.setProperty(name, value);
      made.push(copy);
      was.style.visibility = written.style.visibility = "hidden";
      const flight = flies(copy, by, small, TAKES_MS.goes * pace);
      ran.push(flight);
      flight.onfinish = () => { copy.remove(); lands(deck, TAKES_MS.lands * pace); };
    }, (wrote + UPGRADES.gild + UPGRADES.stands) * pace);

    // A press passes it, and the leaf that turns then has the entry whole on it.
    const ends = (e: Event): void => { if ((e as KeyboardEvent).repeat !== true) ran.forEach((x) => x.finish()); };
    for (const by of ["pointerdown", "keydown"]) addEventListener(by, ends, true);

    return () => {
      for (const by of ["pointerdown", "keydown"]) removeEventListener(by, ends, true);
      clearTimeout(goes);
      cancelAnimationFrame(frame);
      ran.forEach((a) => a.cancel());
      made.forEach((el) => el.remove());
      was.style.visibility = "";
    };
  }, [going]);
  const entry = (face: CardFace): ReactNode => <EntryFace face={face} h={h} e={e} k={Math.max(0.6, 1.3 * props.k)} zone="study" />;
  return (
    <div ref={all} className="m-rewrite" data-going={going ? "" : undefined} style={{ rowGap: look.apart, ...sizes(look) }}>
      <span className="m-was">{entry({ ...old, was: { text: next.text, cost: next.cost } })}</span>
      <span className="m-is">{entry(next)}</span>
      <div className="m-ask" style={{ marginLeft: (INITIAL + 0.62) * e }}>{props.ask}</div>
    </div>
  );
}

export const REWRITE_CSS = `
.m-rewrite { display: grid; justify-items: start; align-content: start; }
.m-was, .m-is { position: relative; display: block; width: 100%; }
.m-is > .m-entry > .m-entry-mini { visibility: hidden; } .m-anew > .m-entry > .m-entry-mini { visibility: hidden; }
/* What goes has the scribe's dots under it. */
.m-was > .m-entry:first-child .card-new { color: inherit; background: none; font-weight: inherit; text-decoration: underline dotted ${INK.hornDark} .13em; text-underline-offset: .16em; }
.m-rewrite[data-going] .m-ask { pointer-events: none; }
.m-bared { position: absolute; pointer-events: none; }
.m-anew { position: absolute; inset: 0; }
/* Cut out of the leaf to go to the deck. */
.m-lifted > .m-anew .m-slip { opacity: 1; } .m-lifted > .m-anew .m-entry-mini { visibility: visible; }
.m-tool { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; pointer-events: none; transform-origin: 0 0; }
.m-gilt { position: absolute; inset: calc(-.2 * var(--e)); padding: calc(.17 * var(--e)); border: 1.6px solid ${INK.iron}; background: linear-gradient(115deg, ${INK.horn} 42%, #fbeeb9 50%, ${INK.horn} 58%) 0 0 / 300% 100%; mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
`;
