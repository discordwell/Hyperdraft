// A card is made better: it comes up to be sewn, still as it was; a gold thread goes through what is new, a third of the
// way on each of the sound's three notes, and behind the needle the card is the new one. The thread is pulled tight, its
// ends fall, and the plus is struck into the name last. Then it flies to the deck (turning.ts). It was the new one before
// the needle had touched it (the marks, 2026-12-23); and it hung in the dark before Pip, who sews it, and was gone before
// one had seen it (a first run on film, 2026-12-24).

/** When each note of `card.better` sounds (audio/things.ts), and how long the needle takes over what is sewn on one, in ms at the plain speed. */
export const NOTES = [200, 400, 600] as const, PULL_MS = 140;
/** When the thread is pulled tight and the plus is struck, in the same ms: the sound has a note of its own for it. */
export const TIGHT = 830;
/** How long the card takes to come up to the needle, and to be small again as it goes, in the same ms; and how much of the window's height it comes up to, at most so many times its own. */
const UP_MS = 180, DOWN_MS = 260, HIGH = 0.5, MOST = 2.1, EDGE = 14;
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

type Up = { readonly goes: Animation; /** Where it stands meanwhile, on the window. */ readonly x: number; readonly y: number; readonly big: number };
/** The card comes up to the needle, whole in the window, gives a little at each pull and jumps at the last: `ends` is when it flies. `clear`: how far right it may stand, so that Pip is seen at the work; it stands by itself then, in the middle of the window's height. */
function comesUp(on: HTMLElement, pace: number, ends: number, clear: number | null): Up {
  const r = on.getBoundingClientRect(), p = on.parentElement!, k = p.offsetWidth === 0 ? 1 : p.getBoundingClientRect().width / p.offsetWidth, { innerWidth: wide, innerHeight: high } = window;
  const big = Math.max(1, Math.min(MOST, (HIGH * high) / r.height)), into = (at: number, long: number, all: number): number => Math.max(EDGE, Math.min(all - EDGE - long, at));
  const to = clear !== null ? { x: Math.max(EDGE, clear - big * r.width), y: into(0.46 * high - (big * r.height) / 2, big * r.height, high) } : big === 1 ? r : { x: into(r.x - ((big - 1) * r.width) / 2, big * r.width, wide), y: into(r.y - ((big - 1) * r.height) / 2, big * r.height, high) };
  const x = (to.x - r.x) / k, y = (to.y - r.y) / k;
  const all = ends + DOWN_MS, up = (at: number, down = 0, more = 1, turn = 0): Keyframe => ({ translate: `${x - ((more - 1) * big * on.offsetWidth) / 2}px ${y + down - ((more - 1) * big * on.offsetHeight) / 2}px`, scale: big * more, rotate: `${turn}deg`, offset: at / all }), rests = { translate: "0 0", scale: 1, rotate: "0deg" };
  on.style.transformOrigin = "0 0";
  const goes = on.animate([
    { ...rests, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" }, up(UP_MS),
    ...NOTES.flatMap((at, i) => [up(at), up(at + 45, 4 * big, 1, i % 2 === 0 ? 0.7 : -0.5), up(at + 120)]),
    up(TIGHT - 70), { ...up(TIGHT, 5 * big, 0.965), easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" }, up(TIGHT + 70, -5 * big, 1.045, -0.8), up(TIGHT + 170), up(ends), rests,
  ], { duration: all * pace });
  return { goes, x: to.x, y: to.y, big };
}

/** The plus of its new name, in its px, and where the name begins; null where it has none, or stands in no page. */
function plusOn(on: HTMLElement): { readonly x: number; readonly y: number; readonly h: number; readonly from: number } | null {
  const plus = on.querySelector("[data-plus]"), name = on.querySelector("[data-card-name]");
  if (plus === null || name === null) return null;
  const r = plus.getBoundingClientRect(), a = on.getBoundingClientRect(), k = on.offsetWidth === 0 ? 1 : a.width / on.offsetWidth;
  return r.width === 0 ? null : { x: (r.left + r.width / 2 - a.left) / k, y: (r.top + r.height * 0.56 - a.top) / k, h: r.height / k, from: (name.getBoundingClientRect().left - a.left) / k };
}

/** What the last pull lets fall: ends of thread and glints, off the seam and the plus, over the page. Each falls a way of its own. */
function falls(from: readonly { readonly x: number; readonly y: number }[], pace: number, large: number): readonly Animation[] {
  const air = document.createElement("div");
  air.setAttribute("aria-hidden", "true");
  air.className = "snips";
  document.body.append(air);
  const all = from.map(({ x, y }, i) => {
    const one = document.createElement("i"), r = (n: number): number => (((i + 1) * n) % 97) / 97, away = (r(37) - 0.5) * 230 * large, up = (50 + 120 * r(61)) * large, down = (150 + 170 * r(53)) * large, spin = (r(29) - 0.5) * 1100, ms = 520 + 330 * r(71);
    one.className = i % 3 === 0 ? "glint" : "snip";
    one.style.left = `${x}px`;
    one.style.top = `${y}px`;
    air.append(one);
    // Thrown up a little and down in a bow: a stone's way, in six steps.
    const at = (t: number): Keyframe => ({ translate: `${away * t}px ${-up * 4 * t * (1 - t) + down * t * t}px`, rotate: `${spin * t}deg`, scale: large * (1 - 0.35 * t), opacity: t > 0.7 ? (1 - t) / 0.3 : 1, offset: t });
    return one.animate([0, 0.15, 0.3, 0.45, 0.6, 0.8, 1].map(at), { duration: ms * pace, delay: TIGHT * pace });
  });
  void Promise.allSettled(all.map((x) => x.finished)).then(() => air.remove());
  return all;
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

/** How large a px of `on` is on the window as it lies in the list. */
const scaleOf = (on: HTMLElement): number => { const wide = on.offsetWidth; return wide === 0 ? 1 : (on.parentElement?.getBoundingClientRect().width ?? wide) / (on.parentElement?.offsetWidth || wide); };

/** Sews what is new on the card in `on`, a copy that is about to fly at `ends`: every move of it. `was`: a drawing of the card before, laid out as `on` is. `clear`: see `comesUp`. */
export function sew(on: HTMLElement, was: HTMLElement | null, pace: number, ends: number, clear: number | null = null): readonly Animation[] {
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
  const plus = plusOn(on), up = comesUp(on, pace, ends, clear), ms = (at: number, long: number, fill: FillMode = "both"): KeyframeAnimationOptions => ({ duration: long * pace, delay: at * pace, fill });
  all.push(up.goes);
  if (plus !== null) {
    // Its name is the old one till the plus is struck.
    if (was !== null) {
      const name = document.createElement("div"), { offsetWidth: w, offsetHeight: h } = on, top = plus.y - plus.h * 0.95, x = plus.from - 2;
      name.className = "sewn-was";
      name.append(was.cloneNode(true));
      name.style.clipPath = `inset(${top}px -4px ${h - top - plus.h * 1.7}px ${x}px)`;
      on.append(name);
      all.push(name.animate([{ opacity: 1 }, { opacity: 0 }], { ...ms(TIGHT - 10, 30), easing: "step-end" }));
    }
    const size = plus.h * 0.24, mark = draw("g", svg, { class: "seam-plus" }), hub = draw("g", mark, {});
    mark.style.transform = `translate(${plus.x}px, ${plus.y}px)`;
    for (const part of ["seam-under", "seam-thread", "seam-shine"]) draw("path", hub, { class: part, d: `M${-size} 0H${size}M0 ${-size}V${size}` });
    all.push(hub.animate([{ opacity: 0, scale: 7, rotate: "-50deg", easing: "cubic-bezier(0.6, 0, 0.9, 0.5)" }, { opacity: 1, scale: 1, rotate: "0deg", offset: 0.3 }, { opacity: 1, scale: 1.5, rotate: "0deg", offset: 0.45 }, { opacity: 1, scale: 1.1, rotate: "0deg", offset: 0.7 }, { opacity: 0, scale: 1, rotate: "0deg" }], ms(TIGHT - 130, 520)));
    all.push(draw("circle", svg, { class: "seam-ring", cx: plus.x, cy: plus.y, r: plus.h }).animate([{ opacity: 0, scale: 0.3 }, { opacity: 1, scale: 0.7, offset: 0.15 }, { opacity: 0, scale: 2.3 }], { ...ms(TIGHT, 380), easing: "ease-out" }));
  }
  // The second line of its frame, which only a card made better has, runs round it in thread as the plus lands.
  const line = on.querySelector<SVGPathElement>("[data-upgraded] > svg > path:nth-child(2)");
  if (line !== null) {
    line.setAttribute("pathLength", "1");
    line.style.strokeDasharray = "1";
    all.push(line.animate([{ strokeDashoffset: 1, stroke: "#f7bd3f", strokeWidth: 3 }, { strokeDashoffset: 0, stroke: "#f7bd3f", strokeWidth: 3, offset: 0.6 }, { strokeDashoffset: 0 }], { ...ms(TIGHT, 420), easing: "ease-out" }));
  }
  // The whole seam lights up as it is pulled tight, and a gleam goes over the card.
  for (const l of lines) all.push(draw("rect", svg, { class: "seam-light", x: l.x - 6, y: l.y - l.h, width: l.w + 12, height: l.h + 8, rx: 8 }).animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.2 }, { opacity: 0 }], ms(TIGHT, 420)));
  const gleam = document.createElement("div");
  gleam.className = "sewn-gleam";
  gleam.append(document.createElement("i"));
  on.append(gleam);
  all.push((gleam.firstChild as HTMLElement).animate([{ translate: "-130% 0" }, { translate: "130% 0" }], { ...ms(TIGHT + 10, 430), easing: "ease-in-out" }));
  const over_ = (x: number, y: number) => ({ x: up.x + x * up.big * scaleOf(on), y: up.y + y * up.big * scaleOf(on) }), step = Math.max(1, Math.floor(made.length / 9));
  all.push(...falls([...made.filter((_, i) => i % step === 0).slice(0, 11).map((m) => over_(m.x + STITCH / 2, m.y)), ...(plus === null ? [] : Array.from({ length: 6 }, () => over_(plus.x, plus.y)))], pace, Math.min(1.3, window.innerHeight / 934)));
  // What is sewn on lights up with each pull.
  for (const [i, at] of NOTES.entries())
    for (const s of made.filter((x) => x.note === i).slice(0, 1))
      all.push(draw("circle", svg, { class: "seam-light", cx: s.x + STITCH / 2, cy: s.y - 5, r: 19 }).animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 260 * pace, delay: at * pace, fill: "both" }));
  return all;
}
