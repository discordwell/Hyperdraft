// Her whole entry, open: every card she has, each as an entry with its picture and its words, copies as one with their
// number. The red tab opens it over any page, and the piles of a fight lie open the same way. Where there are more than
// the leaf has room for, it goes on by whole rows, and its foot says how many are to come. The wheel, a drag and the foot
// all move it.

import type { PointerEvent, ReactNode, RefObject } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { underRelics } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import type { Owned } from "./deck.tsx";
import { pilesOf } from "./deck.tsx";
import { EntryFace, INITIAL, LINE, Penwork, TITLE, nameOf } from "./entry.tsx";
import { usePace } from "./goes.tsx";
import { MARGIN } from "./hers.tsx";
import { useTipOn } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { onPhone, pictureOf, roomOf, sized, unitOf } from "./page.tsx";
import { Becomes, saidAt } from "./said.tsx";

/** One of them: how it looks, and how many alike there are. */
export type One = { readonly uid: number; readonly face: CardFace; readonly n: number; /** Said of it in red. */ readonly note?: string | null };
type Run = Observation["run"];
type Room = { readonly w: number; readonly h: number };
/** How they are laid, px: in how many columns how wide, what is between them, and how large the words, the names (in the size of the words) and the pictures are. `runs`: there is more of it than the leaf has room for. */
export type Laid = { readonly cols: number; readonly colW: number; readonly gap: number; readonly apart: number; readonly e: number; readonly title: number; readonly mini: number; readonly runs: boolean };

/** How wide a letter of the words is, and one of a name, in their own size; how high the line of a name is, and the space beside the words, in that of the words; and how many letters of a name the number of copies takes. */
const LETTER = 0.51, NAMED = 0.5, NAME = 1.75, MANY = 4.2;
export const BESIDE = 0.62;
/** How many letters of its words go on a line, under its picture and beside it; and how few beside it are still read well. */
const lineOf = ({ colW, e, mini }: Pick<Laid, "colW" | "e" | "mini">): { readonly wide: number; readonly round: number } => { const wide = (colW - (INITIAL + BESIDE) * e) / (LETTER * e); return { wide, round: wide - (mini + BESIDE * e) / (LETTER * e) }; };
const FEW = 12;
/** How high one stands, its words going round the picture and on under it. */
function highOf({ face, note }: One, laid: Pick<Laid, "colW" | "e" | "mini">): number {
  const { e, mini } = laid, { wide, round } = lineOf(laid), beside = Math.ceil((mini / 1.5 + 0.2 * e) / (LINE * e)), n = face.text.length;
  const lines = (note == null ? 0 : 1) + (n <= beside * round ? Math.ceil(n / round) : beside + Math.ceil((n - beside * round) / wide));
  return Math.max(NAME * e + Math.max(lines * LINE * e, mini / 1.5 + 3), (INITIAL + 1.6) * e);
}
/** All of them on the leaf, as large as they go; or as small as is still well read, and what is too much runs on. */
export function layWhole(cards: readonly One[], room: Room, k: number, phone: boolean, foot: number): Laid {
  const gap = phone ? 20 : 48 * k, apart = phone ? 10 : 20 * k, [most, least] = phone ? [18, 15.5] : [28 * k, 22 * k];
  const long = Math.max(1, ...cards.map(({ face, n }) => nameOf(face).length + (n > 1 ? MANY : 0)));
  const at = (cols: number, e: number, mini: number, runs = false): Laid => { const colW = (room.w - (cols - 1) * gap) / cols; return { cols, colW, gap, apart, e, mini: mini * e, runs, title: Math.min(TITLE, (colW - (INITIAL + BESIDE) * e) / (long * NAMED * e)) }; };
  const high = (l: Laid): number => { let sum = -apart; for (let i = 0; i < cards.length; i += l.cols) sum += apart + Math.max(...cards.slice(i, i + l.cols).map((c) => highOf(c, l))); return sum; };
  const cols = phone ? [2] : [2, 3], minis = phone ? [5.6, 4.6] : [8.6, 7, 5.6];
  for (let e = most; e >= least; e -= (most - least) / 8) for (const mini of minis) for (const c of cols) { const l = at(c, e, mini); if (lineOf(l).round >= FEW && high(l) <= room.h + foot) return l; }
  return at(cols.at(-1)!, least, minis.at(-1)!, true);
}

/** How high the foot is, under a list that runs on, px. */
const FOOT = 46;

/** `head`: what stands at the head of the leaf, its rubric first. `draw`: an entry as it stands in the list, where it is more than to be read. */
export function Whole<C extends One>(props: { readonly box: Props["box"]; readonly cards: readonly C[]; readonly zone: string; /** Her relics, which change what a card does. */ readonly relics: readonly string[]; readonly head: ReactNode; readonly draw?: (card: C, entry: ReactNode) => ReactNode }) {
  const { box, cards, zone } = props, phone = onPhone(box), u = unitOf(box), k = phone ? 0.46 : u, room = roomOf(box);
  const top = phone ? 4 : 44 * u, side = phone ? 12 : 30 * u, head = phone ? 44 : 84 * u, h = room.h - top - (phone ? 2 : 14 * u);
  const w = room.w - 2 * side - MARGIN * k - (phone ? 6 : 30 * u), tall = h - head - FOOT;
  // The letters are reckoned, not measured: where one more line comes of them than there is room for, all of it is laid a little closer.
  const n = cards.length, [fits, setFits] = useState({ n, by: 1 }), by = fits.n === n ? fits.by : 1;
  const laid = layWhole(cards, { w, h: tall * by }, u, phone, by < 1 ? 0 : FOOT - 8);
  const list = useRef<HTMLDivElement>(null), highs = useHighs(list, `${n} ${laid.e} ${laid.cols} ${laid.mini}`);
  useLayoutEffect(() => {
    const el = list.current;
    if (el !== null && !laid.runs && el.scrollHeight > el.clientHeight + 1 && by > 0.7) setFits({ n, by: by - 0.04 });
  });
  const { below, on, drags } = useRuns(list, laid.runs, highs);
  return (
    <section className="m-whole" data-form={box.form} style={{ ...sized(box), ["--h" as string]: `${k}px`, ["--e" as string]: `${laid.e}px`, ["--mini" as string]: `${laid.mini}px`, ["--apart" as string]: `${laid.apart}px`, ["--name" as string]: NAME, ["--title" as string]: laid.title }}>
      <div className="m-hers m-open" style={{ left: side, top, height: h }}>
        <span className="m-hers-initial"><img src={pictureOf("page/her")} alt="" draggable={false} /></span>
        <span className="m-hers-bar"><Penwork h={h - 84 * k} k={1.35 * k} colour={MANNER.book.initial.skill} /></span>
        <div className="m-all" style={{ width: w }}>
          <header style={{ height: head }}>{props.head}</header>
          <div
            ref={list} className="m-each" data-zone={zone} data-glide="" data-runs={laid.runs ? "" : undefined} data-more={below > 0 ? "" : undefined} {...drags} onPointerOver={says} onFocus={says}
            style={{ height: laid.runs ? tall : tall + FOOT, gridTemplateColumns: `repeat(${laid.cols}, ${laid.colW}px)`, columnGap: laid.gap, rowGap: laid.apart }}
          >
            {cards.map((c, i) => {
              const entry = <EntryFace face={c.face} n={c.n} note={c.note ?? null} h={highs[i] ?? highOf(c, laid)} e={laid.e} k={Math.max(0.5, laid.e / 30)} zone={zone} />;
              return <div key={c.uid} className="m-of">{props.draw === undefined ? <Read face={c.face} relics={props.relics}>{entry}</Read> : props.draw(c, entry)}</div>;
            })}
          </div>
          {laid.runs && <div data-scroll-more={zone} style={{ height: FOOT }}>{below > 0 && <button type="button" data-control="scroll-more" tabIndex={-1} aria-label={`${below} more below`} onClick={on}><b>{below} more</b></button>}</div>}
        </div>
      </div>
    </section>
  );
}

/** What is said of the one pointed at lies at it in its column, or in the next. */
function says(e: { readonly target: EventTarget; readonly currentTarget: HTMLElement }): void {
  const entry = (e.target as Element).closest(".m-of")?.querySelector<HTMLElement>(".m-entry"), slip = entry?.querySelector(".m-slip"), app = e.currentTarget.closest<HTMLElement>('[data-region="app"]');
  if (entry == null || slip == null || app === null) return;
  const a = app.getBoundingClientRect(), r = slip.getBoundingClientRect(), k = a.width / app.offsetWidth || 1, { fontSize } = getComputedStyle(entry), { columnGap } = getComputedStyle(e.currentTarget);
  const x = (r.left - a.left) / k, on = ((entry.offsetWidth + parseFloat(columnGap)) * r.height) / k / (slip.clientHeight || 1), last = e.currentTarget.getBoundingClientRect().right - r.right < r.width / 2;
  saidAt(app, { x, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k, e: Math.max(15, 0.92 * parseFloat(fontSize)), beside: last ? x - on : x + on });
}

/** How high each of them came out, for its bar; nothing before it is there. */
function useHighs(list: RefObject<HTMLElement | null>, as: string): readonly number[] {
  const [highs, setHighs] = useState<readonly number[]>([]);
  useLayoutEffect(() => {
    const now = [...list.current!.querySelectorAll<HTMLElement>(".m-entry")].map((el) => el.offsetHeight);
    setHighs((was) => (now.every((h) => h > 0) && now.join() !== was.join() ? now : was));
  }, [as]);
  // The letters may come after the page.
  useEffect(() => {
    let on = true;
    void document.fonts?.ready.then(() => { if (on && list.current !== null) setHighs([...list.current.querySelectorAll<HTMLElement>(".m-entry")].map((el) => el.offsetHeight)); });
    return () => { on = false; };
  }, [as]);
  return highs;
}

/** A list that goes on by whole rows: how many are not yet to be seen whole, what brings the next of them up, and what draws it by hand. */
function useRuns(list: RefObject<HTMLDivElement | null>, runs: boolean, highs: readonly number[]) {
  const [below, setBelow] = useState(0), pace = usePace();
  const each = (): HTMLElement[] => [...list.current!.children] as HTMLElement[], foot = (el: HTMLElement): number => el.offsetTop + el.offsetHeight;
  const read = useCallback(() => {
    const el = list.current;
    if (el !== null) setBelow(runs ? each().filter((c) => foot(c) > el.scrollTop + el.clientHeight + 4).length : 0);
  }, [runs]);
  // At its end too a whole row stands at the head: so much is left bare under the last.
  useLayoutEffect(() => {
    const el = list.current!, all = each(), last = Math.max(0, ...all.map(foot)), from = all.find((c) => last - c.offsetTop <= el.clientHeight)?.offsetTop ?? 0;
    el.style.setProperty("--bare", runs ? `${Math.max(0, el.clientHeight - (last - from))}px` : "0px");
    read();
  }, [runs, highs, read]);
  const to = (top: number): void => list.current!.scrollTo({ top, behavior: pace === 0 ? "instant" : "smooth" });
  const on = (): void => { const el = list.current!; to(each().find((c) => foot(c) > el.scrollTop + el.clientHeight + 4)?.offsetTop ?? 0); };
  const drag = useRef<{ readonly y: number; readonly top: number; moved: boolean } | null>(null);
  const drags = {
    onScroll: read,
    onPointerDown: (e: PointerEvent<HTMLElement>): void => { drag.current = runs && e.pointerType === "mouse" && e.button === 0 ? { y: e.clientY, top: e.currentTarget.scrollTop, moved: false } : null; },
    onPointerMove: (e: PointerEvent<HTMLElement>): void => {
      const d = drag.current;
      if (d === null || (!d.moved && Math.abs(e.clientY - d.y) < 7)) return;
      if (!d.moved) { e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.dataset["drawn"] = ""; }
      d.moved = true;
      e.currentTarget.scrollTop = d.top + d.y - e.clientY;
    },
    onPointerUp: (): void => {
      const el = list.current!;
      // Let go, it comes to rest on a whole row.
      if (drag.current?.moved === true) { const tops = each().map((c) => c.offsetTop); to(tops.reduce((a, b) => (Math.abs(b - el.scrollTop) < Math.abs(a - el.scrollTop) ? b : a), 0)); setTimeout(() => { delete el.dataset["drawn"]; }, 450); }
      setTimeout(() => { drag.current = null; });
    },
    onClickCapture: (e: { preventDefault(): void; stopPropagation(): void }): void => { if (drag.current?.moved === true) { e.preventDefault(); e.stopPropagation(); } },
  };
  return { below, on, drags };
}

/** Pointed at, or held by a finger, one says what its words mean and what it becomes. */
export const useSays = (face: CardFace, relics: readonly string[]): ReturnType<typeof useTipOn> => useTipOn({ title: face.title, line: "", held: "", beside: { key: nameOf(face), node: <Becomes face={face} relics={relics} /> } }, face.text);
const Read = (props: { readonly face: CardFace; readonly relics: readonly string[]; readonly children: ReactNode }): ReactNode => <span {...useSays(props.face, props.relics)} className="m-read">{props.children}</span>;

const KINDS = [["attack", "attack", "attacks"], ["skill", "skill", "skills"], ["habit", "habit", "habits"], ["junk", "junk", "junk"]] as const;
/** What is written in it: how many of each kind, in the kind's colour. */
const Kinds = (props: { readonly cards: readonly Owned[] }): ReactNode => (
  <p className="m-kinds">{KINDS.map(([kind, one, more]) => { const n = props.cards.filter((c) => c.type === kind).length; return n > 0 && <span key={kind}><i style={{ background: MANNER.book.initial[kind] }} />{n} {n === 1 ? one : more}</span>; })}</p>
);

/** A card as her relics have it, what they change on it marked. */
export function changed(face: CardFace, relics: readonly string[]): CardFace {
  const { by, printed } = underRelics(face, relics);
  return by.length === 0 ? face : { ...face, was: { text: printed, cost: face.cost } };
}
export function Cards(props: { readonly run: Run; readonly cards: readonly Owned[]; readonly box: Props["box"]; readonly zone: string; readonly title: string }) {
  const relics = props.run.relics.map((r) => r.relic);
  return <Whole box={props.box} relics={relics} cards={pilesOf(props.cards).map(({ card, n }) => ({ uid: card.uid, face: changed(faceOf(card), relics), n }))} zone={props.zone} head={<><h1 className="m-rubric">{props.title}</h1><Kinds cards={props.cards} /></>} />;
}
export const Deck = (props: Props): ReactNode => { const run = props.model.obs?.run; return run === undefined ? null : <Cards run={run} cards={run.deck as unknown as readonly Owned[]} box={props.box} zone="deck" title="Deck" />; };

const DRAWER = ':is([data-region="drawer-deck"], [data-region="drawer-draw"], [data-region="drawer-discard"])', P = '.m-whole[data-form="phone"]';
export const WHOLE_CSS = `
/* The leaf is its own page: of the shell's head only the way out is left on it. */
${DRAWER} > .row:first-child { position: absolute; z-index: 1; right: 10px; top: 2px; } ${DRAWER} > .row:first-child > h2 { display: none; } ${DRAWER}:not([data-sheet]) > .row:first-child { right: 22px; top: 16px; }
.m-whole { position: absolute; inset: 0; color: ${INK.iron}; }
.m-whole .m-all > header { align-items: center; justify-content: flex-start; gap: calc(40 * var(--u)); box-sizing: border-box; padding: 0 60px calc(12 * var(--u)) 0; }
.m-whole .m-rubric { font-size: calc(58 * var(--u)); line-height: 1; color: ${INK.hornDark}; white-space: nowrap; } .m-whole .m-rubric::first-letter { background: none; color: inherit; padding: 0; margin: 0; box-shadow: none; text-transform: none; }
.m-kinds { margin: 0; display: flex; gap: calc(26 * var(--u)); font-family: var(--font-body); font-weight: 500; font-size: calc(25 * var(--u)); line-height: 1; white-space: nowrap; } .m-kinds > span { display: flex; align-items: center; gap: .42em; } .m-kinds i { width: .82em; height: .82em; box-shadow: inset 0 0 0 1.3px ${INK.iron}; }
.m-each { --by: calc(.7 * var(--e)); position: relative; display: grid; grid-auto-rows: max-content; align-content: start; align-items: start; box-sizing: border-box; margin: calc(-.5 * var(--apart)) calc(-1 * var(--by)) 0; padding: calc(.5 * var(--apart)) var(--by) var(--bare, 0px); overflow: hidden; }
.m-each[data-runs] { overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain; scroll-padding-top: calc(.5 * var(--apart)); user-select: none; } .m-each[data-runs]:not([data-drawn]) { scroll-snap-type: y mandatory; } .m-each::-webkit-scrollbar { display: none; }
.m-each[data-more] { mask-image: linear-gradient(#000 calc(100% - 14px), transparent); }
.m-of { scroll-snap-align: start; } .m-of > * { display: block; width: 100%; }
/* What her relics have changed on a card is in red; which they are is said on pointing at it. */
.m-whole .card-new { background: none; box-shadow: none; color: ${INK.hornDark}; font-weight: 700; }
/* The words go round the picture and on under it. */
.m-whole .m-entry { display: flow-root; height: auto !important; min-height: calc(${INITIAL + 1.6} * var(--e)); box-sizing: border-box; padding-left: calc(${INITIAL + BESIDE} * var(--e)); } .m-whole .m-entry > .m-initial { position: absolute; left: 0; top: 0; }
.m-whole .m-entry-name { justify-content: space-between; white-space: nowrap; } .m-whole .m-entry-name > i { font-style: normal; font-weight: 600; } .m-whole .m-entry-name s { text-decoration: none; } .m-whole .m-entry-says > .m-not { display: block; font-size: var(--e); }
.m-whole .m-entry-mini { float: right; width: var(--mini); height: calc(var(--mini) / 1.5); margin: 2px 0 calc(.2 * var(--e)) calc(${BESIDE} * var(--e)); } .m-whole .m-entry-says { display: block; }
.m-of:hover .m-slip, .m-of > [aria-describedby] .m-slip { opacity: 1; }
${P} .m-all > header { gap: 18px; padding: 0 60px 6px 0; } ${P} .m-rubric { font-size: 24px; } ${P} .m-kinds { font-size: 15.5px; gap: 14px; }
`;
