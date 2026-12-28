// Her own entry in the book, which is the deck she has: under her picture on gold, a bar down the left and one small line
// for each card, on ruled skin that goes on bare under the last of them. A card that could be hers has its place opened
// there by a line, in lead; taken, the pen writes it.

import type { ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { faceOf } from "../table.tsx";
import type { Owned } from "./deck.tsx";
import { likeness, pilesOf } from "./deck.tsx";
import { Initial, Named, Penwork, nameOf } from "./entry.tsx";
import { usePace } from "./goes.tsx";
import { pictureOf } from "./page.tsx";
import { saidAt } from "./said.tsx";
import { WRITES } from "./times.ts";
import { QUILL, tool } from "./tools.ts";

/** How her lines are laid: how high one is and how large its letters are, px, how many there is room for under one another, and how many stand there, in how many columns how wide. Where there are more, the list is drawn on, a whole line at a time. */
export type Laid = { readonly pitch: number; readonly letters: number; readonly rows: number; readonly fill: number; readonly cols: number; readonly colW: number; readonly gap: number };
/** How wide the margin with her picture and her bar is, in the size they are drawn at. */
export const MARGIN = 100;
/** How long the list takes to where a place opens, and back. */
const GOES_MS = 150;
type Line = { readonly key: string; readonly face: CardFace; readonly n: number; /** Its place is opened for one she has not got; or one more is counted to those she has. */ readonly opens: "line" | "count" | null };

/** Her deck in lines, in the deck's own order, with a place for `could`. */
export function linesOf(deck: readonly Owned[], could: Owned | null): readonly Line[] {
  const has = new Set(deck.map(likeness)), it = could === null ? null : likeness(could);
  return pilesOf(could === null ? deck : [...deck, could]).map(({ card, n }) => {
    const key = likeness(card);
    return { key, face: faceOf(card), n, opens: key !== it ? null : has.has(key) ? "count" : "line" };
  });
}

/** `writes`: she has taken it, and the page is held for the pen. `onNear`: one of hers is pointed at. What is said of `could` lies here, at its line (`useSaidHere`), all the width there is, and so over none of the others offered. `narrow`, on a phone: a press on the list opens her deck, where every card is whole. `says`: that is being said. Its line then goes to the head of the list, and those after it make room. */
export function Hers(props: { readonly deck: readonly Owned[]; readonly could: Owned | null; readonly writes: boolean; readonly laid: Laid; readonly h: number; readonly k: number; readonly narrow: boolean; readonly says: boolean; readonly onNear: (face: CardFace) => void }): ReactNode {
  const pace = usePace(), store = useStore(), { deck, could, writes, narrow, laid: { pitch, rows, fill, cols, colW, gap }, h, k } = props;
  const lines = linesOf(deck, could), list = useRef<HTMLDivElement>(null), col = (i: number): number => Math.min(cols - 1, Math.floor(i / fill));
  const before = useRef<ReadonlyMap<string, number>>(new Map()), was = before.current;
  useEffect(() => { before.current = new Map(lines.map((l, i) => [l.key, col(i)])); });
  const open = lines.findIndex((l) => l.opens !== null), says = props.says && open >= 0, long = Math.ceil(lines.length - (cols - 1) * fill), cut = long > rows, tall = Math.max(rows, long, says ? open + rows : 0);
  // Where it lay before it had to go to a place that opened, and where it went. A place in sight from there needs it nowhere else.
  const lay = useRef<{ readonly from: number; readonly to: number } | null>(null);
  useLayoutEffect(() => {
    if (!cut && !narrow) return;
    const el = list.current!;
    const now = lay.current?.to ?? el.scrollTop, rests = lay.current?.from ?? now, y = open * pitch, out = open >= 0 && (y < rests || y + pitch > rests + el.clientHeight);
    const to = says ? Math.max(0, open - 1) * pitch : out ? Math.max(0, open - Math.floor(rows / 2)) * pitch : rests;
    lay.current = says || out ? { from: rests, to } : null;
    el.scrollTop = to;
    const by = el.scrollTop - now;
    if (pace === 0 || by === 0) return;
    const goes = el.firstElementChild!.animate([{ transform: `translateY(${by}px)` }, { transform: "none" }], { duration: GOES_MS * pace, easing: "cubic-bezier(.3, .1, .3, 1)" });
    return () => goes.cancel();
  }, [open, cut, says]);
  const wide = cols * colW + (cols - 1) * gap;
  // It went on under the edge of the page and looked as if it ended there (a player on a phone, 2026-12-27): its last row in sight says how many more there are.
  const [top, setTop] = useState(0), below = cut && open < 0 && top + rows < long ? lines.filter((_, i) => i - col(i) * fill >= top + rows - 1).length : 0;
  useSaidHere(list, open < 0 ? null : { x: -MARGIN * k, y: (el) => (narrow ? Math.min(open, 1) * pitch : (open - col(open) * fill) * pitch - el.scrollTop), w: wide + MARGIN * k, pitch, e: narrow ? 15 : Math.max(15, 20 * k) });
  useWrites(list, writes, k);
  const her = pictureOf("page/her");
  return (
    <section className="m-hers" data-region="hers" aria-label={`Your deck, ${deck.length} cards`} style={{ height: h, ["--pitch" as string]: `${pitch}px`, ["--letters" as string]: `${props.laid.letters}px` }}>
      <span className="m-hers-initial"><img src={her} alt="" draggable={false} /></span>
      <span className="m-hers-bar"><Penwork h={h - 84 * k} k={1.35 * k} colour={MANNER.book.initial.skill} /></span>
      <div ref={list} className="m-lines" data-cut={cut || narrow ? "" : undefined} data-says={says ? "" : undefined} onScroll={(e) => setTop(Math.round(e.currentTarget.scrollTop / pitch))} onClick={narrow ? () => store.openDrawer("deck") : undefined} style={{ width: wide, height: rows * pitch }}>
        <ul style={{ height: tall * pitch }}>
          {Array.from({ length: cols }, (_, c) => <li key={c} className="m-ruled" aria-hidden="true" style={{ left: c * (colW + gap), width: colW }} />)}
          {lines.map((l, i) => {
            const c = col(i);
            return <OneLine key={l.key} line={l} onNear={narrow ? null : () => props.onNear(l.face)} jumps={was.has(l.key) && was.get(l.key) !== c} writes={writes} k={k} laid={props.laid} style={{ width: colW, transform: `translate(${c * (colW + gap)}px, ${(i - c * fill) * pitch}px)` }} />;
          })}
        </ul>
      </div>
      {below > 0 && <span className="m-hers-more" style={{ width: wide - 2, top: (rows - 1) * pitch, height: pitch }}>{below} more</span>}
    </section>
  );
}

/** What is said of the open line lies at it on her list, as wide as `w`, in letters of `e` px. Read by offsets, for the leaf may be turning. */
function useSaidHere(list: RefObject<HTMLElement | null>, of: { readonly x: number; readonly y: (list: HTMLElement) => number; readonly w: number; readonly pitch: number; readonly e: number } | null): void {
  useLayoutEffect(() => {
    const app = list.current?.closest<HTMLElement>('[data-region="app"]');
    if (of === null || app == null) return;
    let x = of.x, y = of.y(list.current!);
    for (let el = list.current; el !== null && el !== app; el = el.offsetParent as HTMLElement | null) { x += el.offsetLeft; y += el.offsetTop; }
    saidAt(app, { x, y, w: of.w, h: of.pitch, e: of.e });
  });
}

/** What stands beside a name, in the line's height; and how wide the count of it is, in the size of the letters. */
const BESIDE = 1.26, MANY = 1.9;
/** How wide a name is, in the size of its letters. */
const widthOf = (name: string): number => [...name].reduce((n, c) => n + (/[MWmw]/.test(c) ? 0.9 : /[ iljtfrI'’.,]/.test(c) ? 0.35 : 0.58), 0);
/** How much smaller the letters of a name are that would go over its line. */
const smaller = (name: string, many: boolean, { colW, pitch, letters }: Laid): number => Math.min(1, (colW - BESIDE * pitch) / ((widthOf(name) + (many ? MANY : 0)) * letters));

/** One of her lines. What is only open is in lead, and has no paint on it yet; the ink over it is there once the pen writes. */
function OneLine(props: { readonly line: Line; /** It stands in another column than before: it does not fly there. */ readonly jumps: boolean; readonly writes: boolean; readonly k: number; readonly laid: Laid; readonly onNear: (() => void) | null; readonly style: React.CSSProperties }): ReactNode {
  const { line: { face, n, opens }, writes, k } = props;
  const small = smaller(nameOf(face), n > 1, props.laid), many = (x: number): ReactNode => x > 1 && <b>×{x}</b>;
  const own = (x: number, count: ReactNode = many(x)): ReactNode => <><Initial cost={face.cost} /><span style={{ fontSize: `${small}em` }}><Named face={face} /></span>{count}</>;
  return (
    <li onPointerEnter={props.onNear ?? undefined} className="m-line" data-kind={face.kind} data-opens={opens ?? undefined} data-jumps={props.jumps ? "" : undefined} data-writes={writes ? "" : undefined} style={props.style}>
      {opens === null ? own(n) : opens === "count" ? own(n, <b><s>{many(n - 1)}</s><em className="m-lead">×{n}</em><em className="m-ink">×{n}</em></b>) : <><span className="m-lead">{own(1)}</span><span className="m-ink">{own(1)}</span></>}
      {opens !== null && writes && <span className="m-pen" dangerouslySetInnerHTML={{ __html: tool(QUILL, 0.5 * k) }} />}
    </li>
  );
}

/** The pen writes what is open: the name from its first letter to its last, and then the colour runs into the initial. A press, and it stands there whole. */
function useWrites(list: React.RefObject<HTMLElement | null>, on: boolean, k: number): void {
  const pace = usePace();
  useLayoutEffect(() => {
    const li = list.current?.querySelector<HTMLElement>("[data-opens]"), pen = li?.querySelector<HTMLElement>(".m-pen"), ink = li?.querySelector<HTMLElement>(".m-ink");
    if (!on || pace === 0 || li == null || pen == null || ink == null) return;
    const count = li.dataset["opens"] === "count", words = count ? ink : ink.querySelector<HTMLElement>(":scope > span")!, paint = ink.querySelector<HTMLElement>(".m-initial");
    const scale = li.getBoundingClientRect().width / li.offsetWidth || 1, a = li.getBoundingClientRect(), b = words.getBoundingClientRect(), x0 = (b.left - a.left) / scale, wide = b.width / scale, line = li.offsetHeight * 0.72;
    const bobs = Math.max(4, Math.round(wide / (13 * k))), frames = Array.from({ length: bobs + 1 }, (_, i) => ({ transform: `translate(${x0 + (wide * i) / bobs}px, ${line - (i % 2) * 7 * k}px) rotate(${i % 2 === 0 ? 0 : -3}deg)` }));
    // What is in ink has no lead under it, which would make its letters bolder.
    const lead = li.querySelector<HTMLElement>(count ? "em.m-lead" : ".m-lead > span")!;
    const ran = [
      words.animate([{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% -4% -20% 0)" }], { duration: WRITES.pen * pace, fill: "both" }),
      lead.animate([{ clipPath: "inset(-20% -4% -20% 0)" }, { clipPath: "inset(-20% -4% -20% 104%)" }], { duration: WRITES.pen * pace, fill: "both" }),
      pen.animate(frames, { duration: WRITES.pen * pace, fill: "both" }),
      pen.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90 * pace, delay: WRITES.pen * pace, fill: "forwards" }),
      ...(paint === null ? [] : [paint.animate([{ clipPath: "circle(0% at 40% 60%)" }, { clipPath: "circle(100% at 40% 60%)" }], { duration: WRITES.paint * pace, delay: WRITES.pen * pace, fill: "both", easing: "ease-out" })]),
    ];
    const ends = (e: Event): void => { if ((e as KeyboardEvent).repeat !== true) ran.forEach((x) => x.finish()); };
    for (const by of ["pointerdown", "keydown"]) addEventListener(by, ends, true);
    return () => {
      for (const by of ["pointerdown", "keydown"]) removeEventListener(by, ends, true);
      ran.forEach((x) => x.cancel());
    };
  }, [on]);
}

/** What is drawn in lead before anybody has written it. */
const LEAD = "#75593d";
const { gold, fillet } = MANNER.book;
export const HERS_CSS = `
.m-hers { position: relative; flex: none; display: flex; --in: calc(84 * var(--h)); padding-left: calc(${MARGIN} * var(--h)); }
.m-hers-initial { position: absolute; left: 0; top: 0; box-sizing: border-box; width: var(--in); height: var(--in); overflow: hidden; background: url("${gold.url}") 0 0 / ${gold.px}px; border: 1.6px solid ${INK.iron}; box-shadow: inset 0 0 0 calc(3.4 * var(--h)) ${MANNER.book.initial.skill}, inset 0 0 0 calc(4.6 * var(--h)) ${fillet.lit}; }
.m-hers-initial img { position: absolute; left: -62%; top: 7%; width: 250%; max-width: none; }
.m-hers-initial::after { content: ""; position: absolute; inset: 0; box-shadow: inherit; }
.m-hers-bar { position: absolute; left: 0; top: var(--in); }
.m-lines { position: relative; flex: none; }
.m-lines[data-cut] { overflow: hidden auto; scrollbar-width: none; overscroll-behavior: contain; } .m-lines[data-cut] .m-line { scroll-snap-align: start; } .m-lines[data-cut]:not(:has([data-opens])) { scroll-snap-type: y mandatory; }
.m-lines ul { position: relative; list-style: none; margin: 0; padding: 0; }
.m-ruled { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(180deg, transparent 0 calc(var(--pitch) - 1px), ${INK.line}66 calc(var(--pitch) - 1px) var(--pitch)); border: solid ${INK.line}66; border-width: 0 1px; }
.m-line { position: absolute; left: 0; top: 0; box-sizing: border-box; height: var(--pitch); padding: 0 calc(.2 * var(--pitch)) 0 0; display: flex; align-items: center; font-family: var(--font-body); font-weight: 500; font-size: var(--letters); line-height: 1; white-space: nowrap; color: ${INK.iron}; transition: transform .13s ease-out; }
.m-line[data-jumps] { transition: none; animation: m-is-there .13s ease-out; }
.m-line .m-initial { flex: none; width: calc(.74 * var(--pitch)); height: calc(.74 * var(--pitch)); margin: 0 calc(.24 * var(--pitch)) 0 calc(.08 * var(--pitch)); }
.m-line b { margin-left: auto; font-family: var(--font-display); font-weight: 600; } .m-line s { text-decoration: none; }
.m-line[data-opens] { z-index: 1; } .m-lines[data-says] [data-opens] ~ .m-line { visibility: hidden; }
.m-lead, .m-ink { position: absolute; inset: 0; display: flex; align-items: center; }
.m-lead { color: ${LEAD}; } .m-lead .m-initial { background: none; color: inherit; box-shadow: inset 0 0 0 1.4px ${LEAD}; }
.m-line:not([data-writes]) .m-ink { visibility: hidden; }
.m-line b:has(> .m-ink) { position: relative; align-self: stretch; } .m-line b > .m-lead, .m-line b > .m-ink { left: auto; right: 0; font-style: normal; } .m-line b:has(> .m-ink) > s { visibility: hidden; }
.m-hers-more { position: absolute; right: 1px; box-sizing: border-box; display: flex; align-items: center; justify-content: flex-end; padding-right: calc(.2 * var(--pitch)); background: ${INK.chalk}; font-family: var(--font-body); font-size: var(--letters); color: ${INK.iron}; pointer-events: none; }
.m-pen { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 2; }
`;
