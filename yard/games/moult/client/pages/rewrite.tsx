// A card made better as a scribe mends a page: the old card and what it becomes lie side by side; then a knife scrapes the
// old words off, a pen writes the new ones in their place, gold goes on the frame, and the card goes to the deck. The run
// has it already, and the replay holds the page for `UPGRADE_MS` (beats.tsx); a press ends that, and all of this with it.

import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { INK } from "../inks.ts";
import { Face, useLevel } from "./face.tsx";
import { BAR, flies, lands, lift, usePace } from "./goes.tsx";
import { TAKES_MS, UPGRADES } from "./times.ts";

/** A part of a card, in shares of its width and height. */
type Part = { readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number };
/** Where a card has its name, and each line of its words. */
type Written = { readonly name: Part; readonly words: Part; readonly lines: readonly Part[] };

function writtenOn(face: Element): Written | null {
  const all = face.getBoundingClientRect(), bar = face.querySelector(".card-bar"), name = face.querySelector("[data-card-name]"), picture = face.querySelector(".card-window"), text = face.querySelector(".card-text");
  if (bar === null || name === null || picture === null || text === null) return null;
  const part = (r: DOMRect): Part => ({ x0: (r.left - all.left) / all.width, x1: (r.right - all.left) / all.width, y0: (r.top - all.top) / all.height, y1: (r.bottom - all.top) / all.height });
  const range = document.createRange();
  range.selectNodeContents(text);
  const lines: Part[] = [];
  for (const r of [...range.getClientRects()].filter((r) => r.width > 0 && r.height < all.height * 0.2).map(part).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)) {
    const on = lines.at(-1);
    if (on !== undefined && (r.y0 + r.y1) / 2 < on.y1) lines[lines.length - 1] = { x0: Math.min(on.x0, r.x0), x1: Math.max(on.x1, r.x1), y0: on.y0, y1: Math.max(on.y1, r.y1) };
    else lines.push(r);
  }
  const head = part(bar.getBoundingClientRect()), under = part(picture.getBoundingClientRect());
  return { name: { ...part(name.getBoundingClientRect()), y0: head.y0, y1: Math.min(head.y1, under.y0) }, words: { x0: 0.03, x1: 0.97, y0: under.y1 + 0.008, y1: 0.985 }, lines };
}

const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
/** The knife goes over a part once: from when to when, in shares of its time, and which way. */
type Stroke = Part & { readonly from: number; readonly to: number; readonly way: 1 | -1 };
const strokesOver = (w: Written): readonly Stroke[] => {
  const mid = (w.words.y0 + w.words.y1) / 2;
  return [
    { x0: 0.03, x1: 0.97, y0: 0.012, y1: w.name.y1 + 0.004, from: 0, to: 0.3, way: 1 },
    { ...w.words, y1: mid, from: 0.34, to: 0.62, way: -1 },
    { ...w.words, y0: mid, from: 0.66, to: 1, way: 1 },
  ];
};
const share = (k: number, from: number, to: number): number => Math.min(1, Math.max(0, (k - from) / (to - from)));

/** How far over the card's edges the flakes of ink fly, in shares of its width. */
const ROUND = 0.3, FLAKES = 26, FALLS_MS = 380;
/** What the knife has done `ms` after it began: bare skin in ragged rows with the old ink still faint in it, and the flakes that came off. */
function scrape(c: CanvasRenderingContext2D, w: number, h: number, strokes: readonly Stroke[], ms: number): void {
  const k = ms / UPGRADES.scrape;
  c.clearRect(-ROUND * w, -ROUND * w, w * (1 + 2 * ROUND), h + 2 * ROUND * w);
  strokes.forEach((s, i) => {
    const gone = share(k, s.from, s.to), rows = Math.max(3, Math.round(((s.y1 - s.y0) * h) / (0.036 * w))), tall = ((s.y1 - s.y0) * h) / rows;
    if (gone === 0) return;
    for (let r = 0; r < rows; r++) {
      const seed = i * 31 + r, wide = (s.x1 - s.x0) * w, a = s.x0 * w + 0.03 * wide * hash(seed), b = s.x1 * w - 0.03 * wide * hash(seed + 7);
      const lead = Math.min(1, gone * (1.04 + 0.12 * hash(seed + 3))), y = s.y0 * h + r * tall, [x0, x1] = s.way > 0 ? [a, a + (b - a) * lead] : [b - (b - a) * lead, b];
      c.globalAlpha = 0.85 + 0.08 * hash(seed + 5);
      c.fillStyle = r % 3 === 1 ? "#f1e7cf" : "#efe3c9";
      c.beginPath();
      c.moveTo(x0, y + 0.3 * tall); c.lineTo(x0 + 0.012 * wide, y); c.lineTo(x1 - 0.008 * wide, y); c.lineTo(x1, y + 0.6 * tall); c.lineTo(x1 - 0.014 * wide, y + tall * 0.97); c.lineTo(x0 + 0.006 * wide, y + tall * 0.97);
      c.fill();
      c.globalAlpha = 0.2;
      c.fillStyle = INK.line;
      if (hash(seed + 9) > 0.45) c.fillRect(x0 + (x1 - x0) * 0.2 * hash(seed + 11), y + tall * 0.55, (x1 - x0) * (0.3 + 0.4 * hash(seed + 13)), Math.max(1, 0.004 * w));
    }
  });
  c.fillStyle = INK.iron;
  for (let i = 0; i < FLAKES; i++) {
    const s = strokes[i % strokes.length]!, at = hash(i + 41), born = (s.from + (s.to - s.from) * at) * UPGRADES.scrape, t = (ms - born) / FALLS_MS;
    if (t <= 0 || t >= 1) continue;
    const x = (s.way > 0 ? s.x0 + (s.x1 - s.x0) * at : s.x1 - (s.x1 - s.x0) * at) * w + s.way * 0.14 * w * t * (0.4 + hash(i + 3)), y = (s.y0 + (s.y1 - s.y0) * hash(i + 17)) * h + w * (0.62 * t * t - 0.16 * t * hash(i + 23)), long = w * (0.012 + 0.02 * hash(i + 29));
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
function writing(on: Written, w: number, h: number): { readonly clip: Keyframe[]; readonly pen: Keyframe[] } {
  const rows = [on.name, ...on.lines], lifts = 0.05, long = rows.map((r) => r.x1 - r.x0 + 0.12), all = long.reduce((n, l) => n + l, 0) / (1 - lifts * (rows.length - 1));
  const clip: Keyframe[] = [], pen: Keyframe[] = [];
  let t = 0;
  rows.forEach((r, i) => {
    const next = rows[i + 1], y0 = i === 0 ? 0 : i === 1 ? on.words.y0 : (rows[i - 1]!.y1 + r.y0) / 2, y1 = i === 0 ? r.y1 : next === undefined ? 1 : (r.y1 + next.y0) / 2, end = next === undefined ? 1 : t + long[i]! / all;
    // The initial before the name is painted before the pen sets out.
    clip.push({ offset: t, clipPath: upTo(r.x0 - 0.01, y0, y1) }, { offset: end, clipPath: upTo(next === undefined ? 1 : r.x1 + 0.02, y0, y1) });
    const line = r.y1 - 0.24 * (r.y1 - r.y0), bobs = Math.max(4, Math.round((r.x1 - r.x0) * 14));
    for (let b = 0; b <= bobs; b++) pen.push({ offset: t + (end - t) * (b / bobs), transform: `translate(${((r.x0 + (r.x1 - r.x0) * (b / bobs)) * w).toFixed(1)}px, ${(line * h - (b % 2) * 0.026 * w).toFixed(1)}px) rotate(${b % 2 === 0 ? 0 : -3}deg)` });
    if (next !== undefined) clip.push({ offset: end, clipPath: upTo(1, y0, y1) }, { offset: end + lifts, clipPath: upTo(1, y0, y1) });
    t = end + lifts;
  });
  return { clip, pen };
}

/** What she works with, drawn with its point at 0 0. */
const KNIFE = `<path d="M-4 0C-14 -30 -8 -66 22 -92L46 -72C40 -40 24 -12 -4 0Z" fill="#b9b7aa"/><path d="M-4 0C-14 -30 -8 -66 22 -92L28 -87C2 -62 -4 -30 -4 0Z" fill="#e9e3d0"/><path d="M18 -96L52 -68L62 -80L28 -108Z" fill="${INK.horn}"/><path d="M28 -108L62 -80L142 -178C150 -192 128 -212 114 -204Z" fill="#8a4a32"/><path d="M50 -104L122 -190" fill="none" stroke="${INK.horn}" stroke-width="3"/>`;
const QUILL = `<path d="M0 0L5 -17L13 -13Z" fill="${INK.iron}"/><path d="M5 -17C24 -58 52 -108 96 -168L102 -164C62 -104 36 -56 13 -13Z" fill="#d9c9a6"/><path d="M34 -66C26 -96 44 -142 78 -176C96 -194 122 -206 138 -206C138 -182 128 -152 106 -124C90 -104 68 -88 50 -82L56 -94L42 -76Z" fill="#f4ecd8"/><path d="M34 -66L42 -76L56 -94L50 -82C68 -88 90 -104 106 -124C128 -152 138 -182 138 -206C92 -156 60 -112 34 -66Z" fill="#dcc79b" stroke="none"/><path d="M34 -66C60 -112 92 -156 138 -206M52 -98L48 -118M66 -118L64 -142M82 -140L84 -164M58 -102L78 -102M74 -124L98 -122M90 -146L114 -146" fill="none" stroke-width="2"/>`;
const tool = (of: string, k: number): string => `<svg class="m-tool" viewBox="0 0 1 1" aria-hidden="true"><g transform="scale(${k})" stroke="${INK.iron}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${of}</g></svg>`;

const FADES = { duration: 130, easing: "ease-out", fill: "both" } as const;

/** `going`: she has pressed for it, and the page is held. `ask`: the button under them. */
export function Rewrite(props: { readonly old: CardFace; readonly next: CardFace; readonly scale: number; readonly laid: number; readonly going: boolean; readonly ask: ReactNode }) {
  const { old, next, scale, laid, going } = props;
  const all = useRef<HTMLDivElement>(null), pace = usePace();
  useLevel(all);
  useLayoutEffect(() => {
    const on = all.current, page = on?.closest<HTMLElement>(".m-page"), was = on?.querySelector<HTMLElement>(".m-was"), is = on?.querySelector(".m-is > .m-face"), deck = page?.querySelector(BAR.deck);
    if (!going || pace === 0 || on == null || page == null || was == null || is == null || deck == null) return;
    const old = writtenOn(was.firstElementChild!), anew = writtenOn(is);
    if (old === null || anew === null) return;
    const w = was.offsetWidth, h = was.offsetHeight, sharp = Math.min(2, devicePixelRatio), ran: Animation[] = [], made: Element[] = [];
    const run = (el: Element, frames: Keyframe[], ms: number, after = 0, more: KeyframeAnimationOptions = {}): Animation => {
      const a = el.animate(frames, { duration: ms * pace, delay: after * pace, fill: "both", ...more });
      ran.push(a);
      return a;
    };
    const put = <E extends Element>(el: E): E => { was.append(el); made.push(el); return el; };
    const putTool = (of: string): Element => { was.insertAdjacentHTML("beforeend", tool(of, w / 310)); made.push(was.lastElementChild!); return was.lastElementChild!; };

    for (const el of on.querySelectorAll(".m-is, .m-becomes, .m-ask")) ran.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { ...FADES, duration: FADES.duration * pace }));

    const canvas = put(document.createElement("canvas")), c = canvas.getContext("2d")!, strokes = strokesOver({ ...old, words: { ...old.words, y0: Math.min(old.words.y0, anew.words.y0) } });
    canvas.className = "m-bared";
    canvas.width = w * (1 + 2 * ROUND) * sharp;
    canvas.height = (h + 2 * ROUND * w) * sharp;
    canvas.style.cssText = `left:${-ROUND * w}px;top:${-ROUND * w}px;width:${w * (1 + 2 * ROUND)}px;height:${h + 2 * ROUND * w}px`;
    c.setTransform(sharp, 0, 0, sharp, ROUND * w * sharp, ROUND * w * sharp);
    const t0 = performance.now();
    let frame = requestAnimationFrame(function draws(t) {
      const ms = (t - t0) / pace;
      scrape(c, w, h, strokes, ms);
      if (ms < UPGRADES.scrape + FALLS_MS) frame = requestAnimationFrame(draws);
    });

    const written = put(document.createElement("span")), { clip, pen } = writing(anew, w, h);
    written.className = "m-anew";
    written.append(is.cloneNode(true));
    run(written, clip, UPGRADES.write, UPGRADES.scrape);

    const knife = putTool(KNIFE), quill = putTool(QUILL), wrote = UPGRADES.scrape + UPGRADES.write;
    run(knife, strokes.flatMap((s) => [s.from, s.to].map((offset, i) => ({ offset, transform: `translate(${(((s.way > 0) === (i === 0) ? s.x0 : s.x1) * w).toFixed(1)}px, ${(s.y1 * h - 0.01 * w).toFixed(1)}px) rotate(${s.way * 7}deg)` }))), UPGRADES.scrape);
    run(knife, [{ opacity: 1 }, { opacity: 0 }], 70, UPGRADES.scrape);
    run(quill, pen, UPGRADES.write, UPGRADES.scrape);
    run(quill, [{ opacity: 0 }, { opacity: 1 }], 40, UPGRADES.scrape);
    run(quill, [{ opacity: 1 }, { opacity: 0 }], 90, wrote, { fill: "forwards" });

    const gilt = document.createElement("i");
    gilt.className = "m-gilt";
    written.append(gilt);
    run(gilt, [{ clipPath: "polygon(0% 0%, 0% 0%, 0% 0%)" }, { clipPath: "polygon(0% 0%, 220% 0%, 0% 220%)" }], UPGRADES.gild, wrote);
    run(gilt, [{ backgroundPosition: "100% 0%" }, { backgroundPosition: "0% 0%" }], UPGRADES.gild + UPGRADES.stands, wrote);
    // The frame lies outside the card, which the writing is cut to.
    run(written, [{ clipPath: "none" }, { clipPath: "none" }], 1, wrote, { fill: "forwards" });

    const goes = setTimeout(() => {
      const { copy, by, small } = lift(page, written, deck);
      made.push(copy);
      was.style.visibility = written.style.visibility = "hidden";
      const flight = flies(copy, by, small, TAKES_MS.goes * pace);
      ran.push(flight);
      flight.onfinish = () => { copy.remove(); lands(deck, TAKES_MS.lands * pace); };
    }, (wrote + UPGRADES.gild + UPGRADES.stands) * pace);

    return () => {
      clearTimeout(goes);
      cancelAnimationFrame(frame);
      ran.forEach((a) => a.cancel());
      made.forEach((el) => el.remove());
      was.style.visibility = "";
    };
  }, [going]);
  return (
    <div ref={all} className="m-rewrite" data-going={going ? "" : undefined}>
      <div className="m-pair">
        <span className="m-was"><Face face={{ ...old, was: { text: next.text, cost: next.cost } }} scale={scale} zone="study" laid={laid} /></span>
        <svg className="m-becomes" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10H13V4.6L22 12L13 19.4V14H2Z" fill="currentColor" /></svg>
        <span className="m-is"><Face face={next} scale={scale} zone="study" laid={laid} /></span>
      </div>
      <div className="m-ask">{props.ask}</div>
    </div>
  );
}
