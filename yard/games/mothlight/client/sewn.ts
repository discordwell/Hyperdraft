// A card is made better: a gold thread goes through what is new on it, a third of the way on each of the sound's three
// notes, and the card as it was goes in under it. Then it flies to the deck (turning.ts).

/** When each note of `card.better` sounds (audio/things.ts), and how long the needle takes to its end, in ms at the plain speed. */
export const NOTES = [60, 160, 280] as const, PULL_MS = 90;
/** A stitch and what lies between two of them, in px of a card's face; the shortest seam has one stitch for each note. */
const STITCH = 7, GAP = 4, LEAST = 3 * STITCH + 2 * GAP;

export type Line = { readonly x: number; readonly y: number; readonly w: number };
export type Stitch = { readonly x: number; readonly y: number; /** Which of the three notes it is made on, and where among its stitches, 0 to 1. */ readonly note: number; readonly at: number };

/** The seam along the foot of each line of new words, in stitches as long as the words are, shared between three notes. */
export function stitches(lines: readonly Line[]): readonly Stitch[] {
  const all = lines.flatMap(({ x, y, w }) => {
    // One number is shorter than three stitches: they stand about its middle.
    const long = lines.length === 1 ? Math.max(LEAST, w) : Math.max(STITCH, w), n = Math.max(1, Math.round((long + GAP) / (STITCH + GAP))), from = x + w / 2 - (n * STITCH + (n - 1) * GAP) / 2;
    return Array.from({ length: n }, (_, i) => ({ x: from + i * (STITCH + GAP), y }));
  });
  const per = Math.max(1, Math.ceil(all.length / NOTES.length));
  return all.map((s, i) => ({ ...s, note: Math.min(NOTES.length - 1, Math.floor(i / per)), at: (i % per) / per }));
}

/** Where the new words of the card in `on` stand, a line each, in its px: every line of a mark, those side by side as one; the cost where that is what is new. */
function newOn(on: HTMLElement): readonly Line[] {
  const a = on.getBoundingClientRect(), k = on.offsetWidth === 0 ? 1 : a.width / on.offsetWidth, out: { x: number; y: number; w: number }[] = [];
  for (const mark of on.querySelectorAll(".card-new, .card-cost[data-new]"))
    for (const r of mark.getClientRects()) {
      if (r.width === 0) continue;
      const x = (r.left - a.left) / k, y = (r.bottom - a.top) / k, w = r.width / k, last = out.at(-1);
      if (last !== undefined && Math.abs(last.y - y) < 3 && x - last.x - last.w < 9 && x >= last.x) last.w = x + w - last.x;
      else out.push({ x, y, w });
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

/** Sews what is new on the card in `on`, a copy that is about to fly: every move of it. */
export function sew(on: HTMLElement, pace: number): readonly Animation[] {
  const made = stitches(newOn(on)), all: Animation[] = [];
  if (made.length === 0) return all;
  const svg = draw("svg", on, { class: "seam", width: on.offsetWidth, height: on.offsetHeight, "aria-hidden": "true" });
  const when = (s: Stitch): number => (NOTES[s.note]! + s.at * PULL_MS) * pace;
  for (const s of made) {
    const d = `M${s.x} ${s.y + 1.2}q${STITCH / 2} -3.4 ${STITCH} -1.6`;
    for (const part of ["seam-under", "seam-thread"]) all.push(draw("path", svg, { class: part, d, pathLength: 1 }).animate([{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 1, opacity: 1, offset: 0.01 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 70 * pace, delay: when(s), fill: "both" }));
  }
  // The needle goes before the thread, and is off with what is left of it.
  const needle = draw("g", svg, { class: "seam-needle" }), first = made[0]!, last = made.at(-1)!, ends = when(last) + 70 * pace, over = ends + 130 * pace;
  draw("path", needle, { class: "seam-under", d: "M-1 0L13 -5" });
  draw("path", needle, { class: "seam-steel", d: "M-1 0L13 -5" });
  const put = (x: number, y: number): string => `${x}px ${y}px`;
  all.push(needle.animate(
    [
      { translate: put(first.x - 16, first.y + 9), opacity: 0, offset: 0 },
      { translate: put(first.x, first.y), opacity: 1, offset: when(first) / over },
      ...made.map((s) => ({ translate: put(s.x + STITCH, s.y), opacity: 1, offset: (when(s) + 70 * pace) / over })),
      { translate: put(last.x + STITCH + 26, last.y - 24), opacity: 0, offset: 1 },
    ],
    { duration: over, fill: "both" },
  ));
  // Each pull is felt: what is sewn on lights up with it.
  for (const [i, at] of NOTES.entries())
    for (const s of made.filter((x) => x.note === i).slice(0, 1))
      all.push(draw("circle", svg, { class: "seam-light", cx: s.x + STITCH / 2, cy: s.y - 4, r: 13 }).animate([{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0 }], { duration: 240 * pace, delay: at * pace, fill: "both" }));
  return all;
}
