// Where a coach's margin note stands (Margin.tsx): beside its thing, inside the window, over none of the screen's own
// words, faces and numbers. The tidy look (2026-12-06) found notes on the screen's things: at 1024 "The map is the way
// out." on the office's caption, at 1440 on the passage page's foot with its arrow under the page, "Each pin is a lead."
// on another pin's face, "Spend a card for its symbols instead." on the enemies' HP bars and half under the scry panel,
// "More are coming." on a speech line. A note always stood above its thing, or below it near the top.

/**
 * What a note never stands over: the screen's own words, faces and numbers. A note on the thing it teaches is weighed
 * by placeNote itself.
 */
export const KEEP_CLEAR = [
  '[data-region="run-bar"]:not(.his)',
  ".his > *",
  '[data-region="corner"]',
  '[data-region="caption"]',
  '[data-region="day-line"]',
  ".hot-label",
  "[data-padlock]",
  '[data-thing="calendar"]',
  "[data-pin]",
  "[data-pin-tag]",
  // The two faces over the day strip, each with its case's name (on a phone "Each pin is a lead." lay over the boss's).
  "[data-ahead]",
  // The map's signs and the district names it shows (the words build's look, 2026-12-09: the map's first note stood over
  // the pawnshop's sign and the office's boot).
  ".building .sign",
  '[data-district-name][data-shown="true"]',
  // The map's foot: the way back to the office, the days and the days off (the hosted phone build, 2026-12-20: on a
  // phone's small map the first note covered half of THE OFFICE).
  "button.back",
  '[data-region="day-strip"]',
  '[data-region="off-duty"]',
  "[data-band]",
  // The band's own tiles one by one: a note about one step skips the band that holds it, and so stood on the next steps
  // (the words build's screen look, 2026-12-09: "Fill the steps to close the case." across the boss's tiles 2 and 3,
  // "This one is optional." across the third).
  "[data-step-key]",
  ".enc-beat",
  // The slips that hang beside it: what the case pays, and the sign of its own rule.
  '[data-region="pays"]',
  '[data-region="rule-sign"]',
  ".enc-tab",
  '[data-region="rival"]',
  "[data-enemy-uid]",
  '[data-region="player-plate"]',
  "[data-line]",
  '[data-region="hand"]',
  '[data-region="end-turn"]',
  // The IN PLAY rail's Habits (the Her Mark 4c look, finding 7: at 1024 the Ball's first note, "Fill the steps to close
  // the case.", lay over the rail's second entry), and not the rail while it is empty. Regression (seen on a desk,
  // 2026-12-25): its bare edge under the file kept a first fight's first note from its step, and it lay on a man's shins.
  '[data-region="in-play"] > *',
].join(", ");

/**
 * What is drawn over the screen: a note waits while one stands over most of its thing, and never lies on one: a card the
 * player has raised, its controls and why it cannot be played among them (2026-12-22: on a phone "Fill the steps to close
 * the case." lay over a raised card's name and over the first line of why it could not be played).
 */
export const COVERS = [
  '[role="dialog"]',
  '[data-region="passage"]',
  '[data-region="inspect"]',
  "[data-explain][data-pinned]",
  '[data-region="choice-banner"]',
  '[data-region="raised-card"]',
  '.enc-hand-card[data-selected="true"]',
  "[data-card-controls] > *",
  "[data-cannot-play]",
].join(", ");

/**
 * What he reads before anything else: the case's own rule across the picture's foot, through its first turn (2026-12-23: a
 * Hunch's note lay across its middle), and on a phone his health, right under the case's first step (2026-12-24, on film:
 * the first note's line struck out its number), and the name of somebody he meets for the first time (seen at Royce's,
 * 2026-12-24: the note about the slots lay on Dot's). A note never lies on any of them.
 */
export const RULE = '.enc-says, [data-region="his-health"], [data-name-under]';

/**
 * What a hand goes to next, its own thing first: a note never lies on one, and its line runs through none but its own
 * (2026-12-24, a first player: a line ran through the symbols of the step beside the one it named, and a strip lay over a
 * pin). The case's other way, by the fists, is a tile of the same band and names no step (the same day, on film: on a phone
 * the first note covered it whole).
 */
export const PRESSES = "[data-pin], [data-pin-tag], [data-step-key], [data-fist], [data-fist-barred], [data-dayoff], .enc-hand-card";

/**
 * What he chooses from on a page between two cases, and who offers it: each card, relic, piece and answer whole, its picture
 * with its words, each button, what is said, and whoever says it; the case's receipt; the picture that fills the page of
 * somebody who calls or of what was found; and his own leaf, with his health and his money. A note never lies on any of
 * them. One about his own things, which hang on every page, waits for a page with room for it (2026-12-24, an act played:
 * the kit's first note lay for its six seconds on the words of a card in Study, on the shopkeeper, and on a morning's picture).
 */
export const OFFERED = [
  ".run-body button",
  ".run-body [data-words]",
  ".run-body .enc-card",
  ".run-body [data-relic-face]",
  ".run-body .ware",
  ".rosa-bust",
  ".reward-receipt > *",
  ".caller-room",
  ".caller-who",
  ".caller-way",
  "[data-close-picture]",
  '[data-region="close-card"]',
  '[data-region="close-slip"]',
  ".his-leaf",
  // Who owes him something, under his leaf (2026-12-27: in the office the note about the day off lay on the name).
  "[data-owes]",
  ".his-block",
].join(", ");

/**
 * What somebody is about to do, what the room is, and who comes in: every row of signs that is not the one a note is
 * about. Regression (2026-12-24, a first player on a phone): "Extra pay, if you fill it." lay on the bear's 14 while the
 * rule beside it spoke of his paw.
 */
export const SIGNS = "[data-intent-of], [data-arrival-of], [data-tell], [data-scene-chips]";

/**
 * His health and his energy, by which he plans the turn. Regression (a new player on a phone, 2026-12-28): in the first turn of
 * Visiting Hours "Extra pay, if you fill it." had no place clear of everything, and took the one over both. It waits a turn there.
 */
export const HIS = '[data-region="player-plate"], [data-energy]';

/** Who stands in the picture: a note never lies on a face (2026-12-22: the landlady's, in the last case's hall), nor on Augie's, whom only the stage draws (stage/reach.ts `face`). */
export const FACES = "[data-stander], [data-enemy-hit]";

export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Point = { readonly x: number; readonly y: number };

/** How far a note is turned, up to its right (style.ts .margin-note): a long one is as much taller than its line as this makes it. */
export const NOTE_TILT = 2;
export const tiltOf = (w: number): number => w * Math.tan((NOTE_TILT * Math.PI) / 180);

/** Room between a note and its thing for the arrow, and how much further each next ring of places stands. */
export const NOTE_GAP = 30;
const STEP = 40;
/** What an arrow drawn through a word or a number costs, as a strip this wide, and how near it passes one before it counts as drawn through it. */
const ARROW_W = 12;
const LINE_ROOM = 6;

function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** Whether one lies on the other at all. */
export const cross = (a: Box, b: Box): boolean => overlap(a, b) > 0;

/** How much of the way from `a` to `b` runs inside `k`. */
function within(a: Point, b: Point, k: Box): number {
  let t0 = 0;
  let t1 = 1;
  for (const [p, d, lo, hi] of [
    [a.x, b.x - a.x, k.x, k.x + k.w],
    [a.y, b.y - a.y, k.y, k.y + k.h],
  ] as const) {
    if (d === 0) {
      if (p <= lo || p >= hi) return 0;
      continue;
    }
    t0 = Math.max(t0, Math.min((lo - p) / d, (hi - p) / d));
    t1 = Math.min(t1, Math.max((lo - p) / d, (hi - p) / d));
  }
  return t1 <= t0 ? 0 : (t1 - t0) * Math.hypot(b.x - a.x, b.y - a.y);
}

const far = (l: { readonly from: Point; readonly to: Point }) => Math.hypot(l.to.x - l.from.x, l.to.y - l.from.y);

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** The box around both. */
export function union(a: Box, b: Box): Box {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
}

/** The share of `thing` that `covers` stand over (overlaps between covers counted once per cover: a bound, not exact). */
export function coveredShare(thing: Box, covers: readonly Box[]): number {
  const area = thing.w * thing.h;
  return area <= 0 ? 0 : Math.min(1, covers.reduce((s, c) => s + overlap(thing, c), 0) / area);
}

/** The face at the top of a figure's box. */
export const faceOf = (figure: Box): Box => ({ x: figure.x + figure.w / 2 - 0.17 * figure.h, y: figure.y, w: 0.34 * figure.h, h: 0.24 * figure.h });

/** How far into its thing a note's line ends. */
export const LINE_IN = 4;
/** How far apart the places are that are tried once none near the thing is clear. */
const GRID = 24;

export type Place = { readonly note: Box; readonly from: Point; readonly to: Point };

/**
 * How large each note was as it was drawn, on a page as wide as this one; null before it has been. Each has its own.
 * Regression (2026-12-24, an act played by a finger): every note was taken to be as large as the one that stood there. A long one that
 * had no room gave way to a short one, whose size then gave it room again, and so on without end, until the page went blank for good.
 */
export class NoteSizes {
  private readonly known = new Map<string, { readonly w: number; readonly h: number }>();
  drawn(line: string, page: number, size: { readonly w: number; readonly h: number }): void {
    if (size.w > 0 && size.h > 0) this.known.set(`${page} ${line}`, size);
  }
  of(line: string, page: number): { readonly w: number; readonly h: number } | null {
    return this.known.get(`${page} ${line}`) ?? null;
  }
}

/**
 * The note's box and its line, from the note's edge nearest the thing to just inside the thing's own edge. The one rule
 * for every note: it never lies over what it names, nor on one of `never`, and its line ends on what it names. The places
 * tried, nearest first and then in order of preference: above the thing, below it, to its right, to its left, each
 * centred on it and then flush with either end, then below it on either side, every one held inside `bounds`. The first
 * that stands over nothing in `keep` wins, its line counted with it, and what it passes too near (`LINE_ROOM`). When none does, any place in the window: the one
 * over the least of `keep`, and of those the one with the shortest line. Null when there is none at all: the note waits.
 * `parts` are what the thing is made of, a pin and its tag: the line ends on the nearest of them, not in a corner of the
 * box around them, where there is nothing (2026-12-24, on film: the map's first note pointed at the roofs beside its pin).
 */
export function placeNote(thing: Box, size: { readonly w: number; readonly h: number; /** How much of `h` its turn makes. */ readonly tilt?: number }, keep: readonly Box[], bounds: Box, never: readonly Box[] = [], parts: readonly Box[] = [thing]): Place | null {
  const { w, h, tilt = 0 } = size;
  const midX = thing.x + thing.w / 2;
  const midY = thing.y + thing.h / 2;
  const xs = [midX - w / 2, thing.x, thing.x + thing.w - w];
  const ys = [midY - h / 2, thing.y, thing.y + thing.h - h];
  let best: (Place & { readonly cost: number }) | null = null;
  // The cost of a place that is allowed at all, kept where it is the least so far; whether it lies on nothing.
  const clear = (p: Point): boolean => {
    const note = { x: clamp(p.x, bounds.x, bounds.x + bounds.w - w), y: clamp(p.y, bounds.y, bounds.y + bounds.h - h), w, h };
    if (overlap(note, thing) > 0) return false;
    const line = parts.map((p) => arrowBetween(note, p)).reduce((a, b) => (far(b) < far(a) ? b : a));
    const from = atPaper(line.from, note, tilt);
    const { to } = line;
    if (never.some((k) => overlap(note, k) + within(from, to, k) > 0)) return false;
    const near = (k: Box): Box => ({ x: k.x - LINE_ROOM, y: k.y - LINE_ROOM, w: k.w + 2 * LINE_ROOM, h: k.h + 2 * LINE_ROOM });
    const cost = [...keep, ...never].reduce((sum, k) => sum + overlap(note, k) + within(from, to, near(k)) * ARROW_W, 0);
    const len = far({ from, to }) / 1000;
    if (best === null || cost + len < best.cost) best = { note, from, to, cost: cost + len };
    return cost === 0;
  };
  // Nearest first: each ring of places a step further out than the last, the line longer.
  for (const k of [0, 1, 2, 3, 4]) {
    const gap = NOTE_GAP + k * STEP;
    const ring = [
      ...xs.map((x) => ({ x, y: thing.y - gap - h })),
      ...xs.map((x) => ({ x, y: thing.y + thing.h + gap })),
      ...ys.map((y) => ({ x: thing.x + thing.w + gap, y })),
      ...ys.map((y) => ({ x: thing.x - gap - w, y })),
      ...[0, 2, 4, 6].flatMap((n) => [thing.x + thing.w + NOTE_GAP + n * STEP, thing.x - NOTE_GAP - n * STEP - w].map((x) => ({ x, y: thing.y + thing.h + gap }))),
    ];
    for (const p of ring) {
      best = null;
      if (clear(p)) return best;
    }
  }
  best = null;
  for (let y = bounds.y; y <= bounds.y + bounds.h - h; y += GRID) for (let x = bounds.x; x <= bounds.x + bounds.w - w; x += GRID) clear({ x, y });
  return best;
}

/** Where a line that leaves by the note's top or foot meets the turned paper, whose edge lies higher at its right end and lower at its left. */
function atPaper(from: Point, note: Box, tilt: number): Point {
  const off = tilt / 2 - tiltOf(from.x - (note.x + note.w / 2));
  return from.y === note.y ? { ...from, y: from.y + off } : from.y === note.y + note.h ? { ...from, y: from.y - tilt + off } : from;
}

/** From the note's edge facing the thing to just inside the thing's facing edge, along whichever axis parts them. */
function arrowBetween(note: Box, thing: Box): { readonly from: Point; readonly to: Point } {
  // Overlapping spans: both ends at the middle of their overlap (inset from the note's corners).
  const span = (a0: number, a1: number, b0: number, b1: number) => (Math.max(a0, b0) + Math.min(a1, b1)) / 2;
  const inX = Math.min(8, thing.w / 2);
  const inY = Math.min(8, thing.h / 2);
  const deep = Math.min(LINE_IN, thing.w / 2, thing.h / 2);
  if (note.y + note.h <= thing.y || note.y >= thing.y + thing.h) {
    const above = note.y + note.h <= thing.y;
    const x = note.x + note.w - 16 <= thing.x + inX || note.x + 16 >= thing.x + thing.w - inX ? null : span(note.x + 16, note.x + note.w - 16, thing.x + inX, thing.x + thing.w - inX);
    const fx = x ?? clamp(thing.x + thing.w / 2, note.x + 16, note.x + note.w - 16);
    const tx = x ?? clamp(fx, thing.x + inX, thing.x + thing.w - inX);
    return { from: { x: fx, y: above ? note.y + note.h : note.y }, to: { x: tx, y: above ? thing.y + deep : thing.y + thing.h - deep } };
  }
  const left = note.x + note.w <= thing.x;
  const y = span(note.y + 4, note.y + note.h - 4, thing.y + inY, thing.y + thing.h - inY);
  return { from: { x: left ? note.x + note.w : note.x, y }, to: { x: left ? thing.x + deep : thing.x + thing.w - deep, y: clamp(y, thing.y + deep, thing.y + thing.h - deep) } };
}
