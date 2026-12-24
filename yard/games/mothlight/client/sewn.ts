// A card is made better: it comes up to be sewn, still as it was; a gold thread goes through what is new, a third of the
// way on each of the sound's three notes, and behind the needle the card is the new one. Then it flies to the deck
// (turning.ts). It was the new one before the needle had touched it (the marks, 2026-12-23).

/** When each note of `card.better` sounds (audio/things.ts), and how long the needle takes over what is sewn on one, in ms at the plain speed. */
export const NOTES = [130, 270, 410] as const, PULL_MS = 110;
/** How long the card takes to come up to the needle, and to be small again as it goes, in the same ms; and how much of the window's height it comes up to, at most so many times its own. */
const UP_MS = 120, DOWN_MS = 260, HIGH = 0.44, MOST = 1.75, EDGE = 14;
/** A stitch and what lies between two of them, in px of a card's face; the shortest seam has one stitch for each note. */
const STITCH = 9, GAP = 4.5, LEAST = 3 * STITCH + 2 * GAP;

export type Line = { readonly x: number; readonly y: number; readonly w: number };
export type Stitch = { readonly x: number; readonly y: number; /** Which of the three notes it is made on, and where among its stitches, 0 to 1. */ readonly note: number; readonly at: number };

/** The seam along the foot of each line of new words, in stitches as long as the words are, shared between three notes. */
export function stitches(lines: readonly Line[]): readonly Stitch[] {
  const all = lines.flatMap(({ x, y, w }) => {
    // One number is shorter than three stitches: they stand about its middle, and on the card.
    const long = lines.length === 1 ? Math.max(LEAST, w) : Math.max(STITCH, w), n = Math.max(1, Math.round((long + GAP) / (STITCH + GAP))), from = Math.max(GAP, x + w / 2 - (n * STITCH + (n - 1) * GAP) / 2);
    return Array.from({ length: n }, (_, i) => ({ x: from + i * (STITCH + GAP), y }));
  });
  const per = Math.max(1, Math.ceil(all.length / NOTES.length));
  return all.map((s, i) => ({ ...s, note: Math.min(NOTES.length - 1, Math.floor(i / per)), at: (i % per) / per }));
}

/** Where the new words of the card in `on` stand, a line each, in its px: every line of a mark, those side by side as one; the cost where that is what is new. */
function newOn(on: HTMLElement): readonly (Line & { readonly h: number })[] {
  const a = on.getBoundingClientRect(), k = on.offsetWidth === 0 ? 1 : a.width / on.offsetWidth, out: { x: number; y: number; w: number; h: number }[] = [];
  for (const mark of on.querySelectorAll(".card-new, .card-cost[data-new]"))
    for (const r of mark.getClientRects()) {
      if (r.width === 0) continue;
      const x = (r.left - a.left) / k, y = (r.bottom - a.top) / k, w = r.width / k, last = out.at(-1);
      if (last !== undefined && Math.abs(last.y - y) < 3 && x - last.x - last.w < 9 && x >= last.x) last.w = x + w - last.x;
      else out.push({ x, y, w, h: r.height / k });
    }
  return out;
}

const SVG = "http://www.w3.org/2000/svg";
const draw = (tag: string, to: Element, attrs: Readonly<Record<string, string | number>>): SVGElement => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, `${v}`);
  to.append(el);
  return el;
};

/** The card comes up to the needle, whole in the window, and gives a little at each pull: `ends` is when it flies. */
function comesUp(on: HTMLElement, pace: number, ends: number): Animation {
  const r = on.getBoundingClientRect(), p = on.parentElement!, k = p.offsetWidth === 0 ? 1 : p.getBoundingClientRect().width / p.offsetWidth, { innerWidth: wide, innerHeight: high } = window;
  const big = Math.max(1, Math.min(MOST, (HIGH * high) / r.height)), into = (at: number, long: number, all: number): number => Math.max(EDGE, Math.min(all - EDGE - long, at));
  const x = big === 1 ? 0 : (into(r.x - ((big - 1) * r.width) / 2, big * r.width, wide) - r.x) / k, y = big === 1 ? 0 : (into(r.y - ((big - 1) * r.height) / 2, big * r.height, high) - r.y) / k;
  const all = ends + DOWN_MS, up = (at: number, down = 0): Keyframe => ({ translate: `${x}px ${y + down}px`, scale: big, offset: at / all }), rests = { translate: "0 0", scale: 1 };
  on.style.transformOrigin = "0 0";
  return on.animate([{ ...rests, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" }, up(UP_MS), ...NOTES.flatMap((at) => [up(at), up(at + 40, 3 * big), up(at + 100)]), up(ends), rests], { duration: all * pace });
}

type Old = { readonly line: { readonly y: number; readonly h: number }; readonly x: number; readonly at: number };
/** The card as it was, over the new one, is left only where the needle has not been: right of it on its line, and under that. */
function wasOver(on: HTMLElement, was: HTMLElement, passed: readonly Old[], pace: number, ends: number): Animation {
  const old = document.createElement("div"), w = on.offsetWidth, h = on.offsetHeight, out = 30;
  old.className = "sewn-was";
  old.append(was);
  on.append(old);
  const left = (x: number, top: number, foot: number): string => `polygon(${x}px ${top}px, ${w + out}px ${top}px, ${w + out}px ${h + out}px, ${-out}px ${h + out}px, ${-out}px ${foot}px, ${x}px ${foot}px)`;
  const first = passed[0]!, last = passed.at(-1)!, frame = ({ line, x, at }: Old): Keyframe => ({ clipPath: left(x, line.y - line.h - 2, line.y + 5), offset: at / ends });
  return old.animate([{ clipPath: left(-out, -out, -out), offset: 0 }, { clipPath: left(-out, -out, -out), offset: (first.at - 60) / ends }, ...passed.map(frame), { clipPath: left(w + out, h + out, h + out), offset: Math.min(1, (last.at + 70) / ends) }, { clipPath: left(w + out, h + out, h + out), offset: 1 }], { duration: ends * pace, fill: "both" });
}

/** Sews what is new on the card in `on`, a copy that is about to fly at `ends`: every move of it. `was`: a drawing of the card before, laid out as `on` is. */
export function sew(on: HTMLElement, was: HTMLElement | null, pace: number, ends: number): readonly Animation[] {
  const lines = newOn(on), made = stitches(lines), all: Animation[] = [];
  if (made.length === 0) return all;
  const when = (s: Stitch): number => NOTES[s.note]! + s.at * PULL_MS, passes = 60;
  if (was !== null) all.push(wasOver(on, was, made.map((s) => ({ line: lines.find((l) => l.y === s.y)!, x: s.x + STITCH, at: when(s) + passes })), pace, ends));
  const svg = draw("svg", on, { class: "seam", width: on.offsetWidth, height: on.offsetHeight, "aria-hidden": "true" });
  for (const s of made) {
    // It lies a little across the line, between the two holes it goes through.
    const d = `M${s.x} ${s.y + 2.4}l${STITCH} -2`, delay = when(s) * pace;
    for (const x of [0, STITCH]) all.push(draw("circle", svg, { class: "seam-hole", cx: s.x + x, cy: s.y + 2.4 - (2 * x) / STITCH, r: 2.1 }).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 30 * pace, delay, fill: "both" }));
    for (const part of ["seam-under", "seam-thread", "seam-shine"]) all.push(draw("path", svg, { class: part, d, pathLength: 1 }).animate([{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 1, opacity: 1, offset: 0.01 }, { strokeDashoffset: 0, opacity: 1 }], { duration: passes * pace, delay, fill: "both" }));
  }
  // The needle goes before the thread, and is off with what is left of it.
  const needle = draw("g", svg, { class: "seam-needle" }), first = made[0]!, last = made.at(-1)!, over = when(last) + passes + 130;
  for (const part of ["seam-under", "seam-thread"]) draw("path", needle, { class: part, d: "M1 -1C-9 5 -16 1 -20 9S-33 12 -38 8" });
  for (const part of ["seam-under", "seam-steel"]) draw("path", needle, { class: part, d: "M0 0L25 -11" });
  const put = (x: number, y: number): string => `${x}px ${y}px`;
  all.push(needle.animate(
    [
      { translate: put(first.x - 60, first.y + 40), opacity: 0, offset: 0 },
      { translate: put(first.x, first.y), opacity: 1, offset: when(first) / over },
      ...made.map((s) => ({ translate: put(s.x + STITCH, s.y), opacity: 1, offset: (when(s) + passes) / over })),
      { translate: put(last.x + STITCH + 58, last.y - 46), opacity: 0, offset: 1 },
    ],
    { duration: over * pace, fill: "both" },
  ));
  all.push(comesUp(on, pace, ends));
  // What is sewn on lights up with each pull.
  for (const [i, at] of NOTES.entries())
    for (const s of made.filter((x) => x.note === i).slice(0, 1))
      all.push(draw("circle", svg, { class: "seam-light", cx: s.x + STITCH / 2, cy: s.y - 5, r: 19 }).animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 260 * pace, delay: at * pace, fill: "both" }));
  return all;
}
