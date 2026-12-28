// Every list of cards there is, open on a leaf: her deck, the piles of a fight, the cards to have one of made better or
// taken out. Each stands there as an entry with its picture and its words, copies as one with their number. Where there are
// more than the leaf has room for, it goes on by whole rows, and its foot says how many are to come; the wheel, a drag and
// the foot all move it. One pointed at stands large in its place beside them (place.tsx). Where something can be done to a
// card, a press holds it there, and the button under it, or a second press, does it. On a phone a press opens it.

import type { ComponentProps, PointerEvent, ReactNode, RefObject } from "react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Observation } from "../../../../packages/core/src/index.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../../packages/shell/src/page.ts";
import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { underRelics } from "../pack.tsx";
import { faceOf } from "../table.tsx";
import type { Owned } from "./deck.tsx";
import { ownOf, pilesOf } from "./deck.tsx";
import { EntryFace, INITIAL, LINE, Penwork, TITLE, costsAnew, nameOf } from "./entry.tsx";
import { usePace } from "./goes.tsx";
import type { Grows } from "./grown.ts";
import { asItIs } from "./grown.ts";
import { useGrows } from "./grows.ts";
import { MARGIN } from "./hers.tsx";
import { useHeld } from "./held.ts";
import { useTipOfCard } from "./meaning.tsx";
import type { Props } from "./page.tsx";
import { onPhone, pictureOf, roomOf, sized, unitOf } from "./page.tsx";
import type { Next } from "./place.tsx";
import { PLACE, Place } from "./place.tsx";

/** One of them: how it looks, and how many alike there are. */
export type One = { readonly uid: number; readonly face: CardFace; readonly n: number; /** Said of it in red. */ readonly note?: string | null; /** The card as it is, where the list has it as it would be. */ readonly now?: CardFace; /** Nothing can be done to it here. */ readonly stays?: boolean };
/** What can be done to one of them here. */
export type Deed = {
  /** The button that does it to this one; or, before one is held, that button without its power. */
  readonly ask: (uid: number | null) => ReactNode;
  /** The name of the control that holds one, and what it is called. */
  readonly control: (uid: number) => string;
  readonly label: (name: string) => string;
  readonly how: "mends" | "strikes";
  /** The one it has just been done to, while the page is held for it to be seen. */
  readonly done: number | null;
};
type Run = Observation["run"];
type Room = { readonly w: number; readonly h: number };
/** How they are laid, px: in how many columns how wide, what is between them, and how large the words, the names (in the size of the words) and the pictures are. `runs`: there is more of it than the leaf has room for. */
export type Laid = { readonly cols: number; readonly colW: number; readonly gap: number; readonly apart: number; readonly e: number; readonly title: number; readonly mini: number; readonly runs: boolean };

/** How wide a letter of the words is, and one of a name, in their own size; how high the line of a name is, and the space beside the words, in that of the words; and how many letters of a name the number of copies takes. */
const LETTER = 0.51, NAMED = 0.555, NAME = 1.75, MANY = 4.2;
export const BESIDE = 0.62;
/** How many letters of its words go on a line, under its picture and beside it; and how few beside it are still read well. */
const lineOf = ({ colW, e, mini }: Pick<Laid, "colW" | "e" | "mini">): { readonly wide: number; readonly round: number } => { const wide = (colW - (INITIAL + BESIDE) * e) / (LETTER * e); return { wide, round: wide - (mini + BESIDE * e) / (LETTER * e) }; };
const FEW = 12;
/** How many letters a new cost is told in (entry.tsx `Costs`). */
const COSTS = 9;
/** How high one stands, its words going round the picture and on under it. */
function highOf({ face, note }: One, laid: Pick<Laid, "colW" | "e" | "mini">): number {
  const { e, mini } = laid, { wide, round } = lineOf(laid), beside = Math.ceil((mini / 1.5 + 0.2 * e) / (LINE * e)), n = face.text.length + (costsAnew(face) ? COSTS : 0);
  const lines = (note == null ? 0 : 1) + (n <= beside * round ? Math.ceil(n / round) : beside + Math.ceil((n - beside * round) / wide));
  return Math.max(NAME * e + Math.max(lines * LINE * e, mini / 1.5 + 3), (INITIAL + 1.6) * e);
}
/** All of them on the leaf, as large as they go; or as small as is still well read, and what is too much runs on. Two columns have room for half of what larger words take, on a desk too. */
function layWhole(cards: readonly One[], room: Room, k: number, phone: boolean, foot: number, small: number, grows: Grows = asItIs): Laid {
  const gap = phone ? 20 : 48 * k, apart = phone ? 10 : 20 * k, [most, least] = (phone ? [18, small] : [28 * k, 23.5 * k]).map((px) => grows(px, true)) as [number, number];
  const long = Math.max(1, ...cards.map(({ face, n }) => nameOf(face).length + (n > 1 ? MANY : 0)));
  const at = (cols: number, e: number, mini: number, runs = false): Laid => { const colW = (room.w - (cols - 1) * gap) / cols; return { cols, colW, gap, apart, e, mini: mini * e, runs, title: Math.min(TITLE, (colW - (INITIAL + BESIDE) * e) / (long * NAMED * e)) }; };
  const high = (l: Laid): number => { let sum = -apart; for (let i = 0; i < cards.length; i += l.cols) sum += apart + Math.max(...cards.slice(i, i + l.cols).map((c) => highOf(c, l))); return sum; };
  const cols = 2, minis = phone ? [5.6, 4.6] : [8.6, 7, 5.6];
  for (let e = most; e >= least; e -= (most - least) / 8) for (const mini of minis) { const l = at(cols, e, mini); if (lineOf(l).round >= FEW && high(l) <= room.h + foot) return l; }
  return at(cols, least, minis.at(-1)!, true);
}

/** How high the foot is, under a list that runs on, px. */
const FOOT = 46;

/** The card something was last done to: with that taken back the page opens on it again, not on its first. */
let lately: number | null = null;

/** `line`: what is said beside its title. `way`: the way out of it, where the page has one of its own. `next`: whether the place says what one is made better. */
export function Whole(props: { readonly box: Props["box"]; readonly cards: readonly One[]; readonly zone: string; /** Her relics, which change what a card does. */ readonly relics: readonly string[]; readonly title: string; readonly line?: ReactNode; readonly way?: ReactNode; readonly next: Next; readonly deed?: Deed }) {
  const { box, cards, zone, deed } = props, phone = onPhone(box), u = unitOf(box), k = phone ? 0.46 : u, room = roomOf(box);
  const top = phone ? 4 : 44 * u, side = phone ? 12 : 30 * u, head = phone ? 44 : 84 * u, h = room.h - top - (phone ? 2 : 14 * u);
  const leaf = room.w - 2 * side - MARGIN * k - (phone ? 6 : 30 * u), w = leaf - (phone ? 0 : (PLACE.w - PLACE.out + PLACE.from) * u), tall = h - head - FOOT;
  // A small phone's page is drawn smaller than it is laid out: no letter on it comes out under 15 px.
  const small = Math.max(15.5, 15.1 / box.scale);
  // The letters are reckoned, not measured: where one more line comes of them than there is room for, all of it is laid a little closer.
  const n = cards.length, [fits, setFits] = useState({ n, by: 1 }), by = fits.n === n ? fits.by : 1;
  const laid = layWhole(cards, { w, h: tall * by }, u, phone, by < 1 ? 0 : FOOT - 8, small, useGrows());
  const list = useRef<HTMLDivElement>(null), place = useRef<HTMLDivElement>(null), highs = useHighs(list, `${n} ${laid.e} ${laid.cols} ${laid.mini}`);
  useLayoutEffect(() => {
    const el = list.current;
    if (el !== null && !laid.runs && el.scrollHeight > el.clientHeight + 1 && by > 0.7) setFits({ n, by: by - 0.04 });
  });
  const { below, above, on, back, drags } = useRuns(list, laid.runs, highs);
  const [seen, see] = useState(lately), [holds, hold] = useState<number | null>(null), done = deed?.done ?? null;
  useEffect(() => { if (done !== null) lately = done; }, [done]);
  const at = (uid: number | null): One | undefined => cards.find((c) => c.uid === uid);
  // The one just made better is no longer in the list, and nothing is held then: Upgrade stood ready for the card the mouse had come over (a player, 2026-12-28).
  const held = at(holds)?.uid ?? null, one = at(done) ?? at(held) ?? (phone ? undefined : at(seen) ?? cards[0]), open = phone && one !== undefined;
  // Its edge is level with that of the first in the list.
  const lead = phone ? 0 : laid.apart / 2, free = held === null || done !== null;
  useEffect(() => {
    if (free) return;
    // Before the page's own way back: what is held is put back first.
    const lets = (e: KeyboardEvent): void => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      e.stopPropagation();
      hold(null);
    };
    addEventListener("keydown", lets, true);
    return () => removeEventListener("keydown", lets, true);
  }, [free]);
  const press = (c: One, alone: boolean): void => {
    see(c.uid);
    if (phone) return hold(c.uid);
    if (deed === undefined || c.stays === true) return hold(null);
    if (held !== c.uid) return hold(c.uid);
    // Twice in a moment is one press, and does nothing yet.
    if (alone) place.current?.querySelector<HTMLElement>("[data-action-key]")?.click();
  };
  const picked = (c: One): "all" | "one" | undefined => (deed?.how !== "strikes" || c.uid !== held || c.stays === true || done !== null ? undefined : c.n > 1 ? "one" : "all");
  /** The one that stands large is pressed as in the list: a stranger pressed it there first (2026-12-23). */
  const takes = !phone && deed !== undefined && free && done === null && one !== undefined && one.stays !== true;
  const left = (c: One): number => (deed?.how === "strikes" && c.uid === done ? c.n - 1 : c.n);
  return (
    <section
      className="m-whole" data-form={box.form} data-open={open ? "" : undefined} onClick={(e) => { if (!phone && (e.target as Element).closest("button, .m-place") === null) hold(null); }}
      style={{ ...sized(box), ["--h" as string]: `${k}px`, ["--small" as string]: `${small}px`, ["--e" as string]: `${laid.e}px`, ["--mini" as string]: `${laid.mini}px`, ["--apart" as string]: `${laid.apart}px`, ["--name" as string]: NAME, ["--title" as string]: laid.title }}
    >
      <div className="m-hers m-open" style={{ left: side, top, height: h }}>
        <span className="m-hers-initial"><img src={pictureOf("page/her")} alt="" draggable={false} /></span>
        <span className="m-hers-bar"><Penwork h={h - 84 * k} k={1.35 * k} colour={MANNER.book.initial.skill} /></span>
        <div className="m-all" style={{ width: leaf }}>
          <header style={{ height: head }}>
            <h1 className="m-rubric">{props.title}</h1>
            {!open && props.line}
            {done !== null ? null : open ? <button type="button" className="m-way" data-control={WAY_BACK} onClick={() => hold(null)}>Back</button> : props.way}
          </header>
          <div className="m-lies-open" inert={open || done !== null} style={{ width: w }}>
            <div
              ref={list} className="m-each" data-zone={zone} data-glide="" data-mends={deed?.how === "mends" ? "" : undefined} data-runs={laid.runs ? "" : undefined} data-more={below > 0 ? "" : undefined} {...drags}
              style={{ height: laid.runs ? tall : tall + FOOT, gridTemplateColumns: `repeat(${laid.cols}, ${laid.colW}px)`, columnGap: laid.gap, rowGap: laid.apart }}
            >
              {cards.map((c, i) => (
                <div key={c.uid} className="m-of" onPointerEnter={(e) => { if (e.pointerType === "mouse") see(c.uid); }}>
                  <Listed
                    phone={phone} face={c.face} className="m-card" data-control={deed === undefined ? undefined : deed.control(c.uid)} data-on={c === one ? "" : undefined} data-held={c.uid === held ? "" : undefined} data-picked={picked(c)} data-stays={c.stays === true ? "" : undefined}
                    aria-label={(deed === undefined || c.stays === true ? nameOf : (f: CardFace) => deed.label(f.title))(c.face)} aria-description={c.face.text} aria-pressed={deed === undefined ? undefined : c.uid === held}
                    onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) see(c.uid); }} onOpen={(alone) => press(c, alone)}
                  >
                    <EntryFace face={c.face} n={left(c)} note={c.note ?? null} h={highs[i] ?? highOf(c, laid)} e={laid.e} k={Math.max(0.5, laid.e / 30)} zone={zone} />
                  </Listed>
                </div>
              ))}
            </div>
            {laid.runs && <div data-scroll-more={zone} style={{ height: FOOT }}>{below > 0 && <button type="button" data-control="scroll-more" tabIndex={-1} aria-label={`${below} more below`} onClick={on}><b>{below} more</b></button>}{below === 0 && above > 0 && <button type="button" data-up="" data-control="scroll-back" tabIndex={-1} aria-label="Back to the first" onClick={back}><b>{above} above</b></button>}</div>}
          </div>
          {one !== undefined && (
            <div ref={place} className="m-place-at" data-takes={takes ? "" : undefined} inert={done !== null} style={{ top: head - lead }} onClick={(e) => { if (takes && (e.target as Element).closest(".m-ask") === null) hold(one.uid); }}>
              <Place
                face={one.now ?? one.face} n={left(one)} note={one.note ?? null} relics={props.relics} next={props.next} mends={deed?.how === "mends"} making={deed?.how === "mends" && one.uid === done} picked={picked(one)}
                size={phone ? { w: leaf, h: h - head } : { w: PLACE.w * u, h: h - head + lead }} form={phone ? "leaf" : "beside"} u={u} zone={zone} {...(deed === undefined ? {} : { ask: deed.ask(one.stays === true || held === null ? null : one.uid) })}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

type Press = Omit<ComponentProps<"button">, "onClick"> & { readonly face: CardFace; /** `alone`: not the second of two in a moment. */ readonly onOpen: (alone: boolean) => void };
/** One of the list. A press is the list's own; a right click on it says what it means and what it is made better, and a finger held on it is a press. */
const Listed = ({ phone, ...rest }: Press & { readonly phone: boolean }): ReactNode => phone ? <Held {...rest} /> : <Pointed {...rest} />;
function Pointed({ face, onOpen, ...own }: Press): ReactNode {
  return <button type="button" {...useTipOfCard(face)} {...own} onClick={(e) => onOpen(e.detail < 2)} />;
}
function Held({ face: _, onOpen, ...own }: Press): ReactNode {
  const opens = (): void => onOpen(false);
  return <button type="button" {...own} onClick={opens} {...useHeld(opens)} />;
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

/** A list that goes on by whole rows: how many are not yet to be seen whole and how many no longer, what brings the next of them up and the first back, and what draws it by hand. At its end nothing led back (a stranger left the page and came again, 2026-12-23). */
function useRuns(list: RefObject<HTMLDivElement | null>, runs: boolean, highs: readonly number[]) {
  const [below, setBelow] = useState(0), [above, setAbove] = useState(0), pace = usePace();
  const each = (): HTMLElement[] => [...list.current!.children] as HTMLElement[], foot = (el: HTMLElement): number => el.offsetTop + el.offsetHeight;
  const read = useCallback(() => {
    const el = list.current;
    if (el === null) return;
    const seen = el.scrollTop + el.clientHeight + 4, feet = each().map(foot);
    setBelow(runs ? feet.filter((y) => y > seen).length : 0);
    setAbove(runs ? each().filter((c) => c.offsetTop < el.scrollTop - 4).length : 0);
    // What goes out under the foot is the next row alone: the last whole one is read to its last word.
    el.style.setProperty("--whole", `${Math.min(el.clientHeight, Math.max(0, ...feet.filter((y) => y <= seen)) - el.scrollTop)}px`);
  }, [runs]);
  // At its end too a whole row stands at the head: so much is left bare under the last.
  useLayoutEffect(() => {
    const el = list.current!, all = each(), last = Math.max(0, ...all.map(foot)), from = all.find((c) => last - c.offsetTop <= el.clientHeight)?.offsetTop ?? 0;
    el.style.setProperty("--bare", runs ? `${Math.max(0, el.clientHeight - (last - from))}px` : "0px");
    read();
  }, [runs, highs, read]);
  const to = (top: number): void => list.current!.scrollTo({ top, behavior: pace === 0 ? "instant" : "smooth" });
  const on = (): void => { const el = list.current!; to(each().find((c) => foot(c) > el.scrollTop + el.clientHeight + 4)?.offsetTop ?? 0); };
  const back = (): void => to(0);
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
  return { below, above, on, back, drags };
}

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
  return <Whole box={props.box} relics={relics} cards={pilesOf(props.cards).map(({ card, n }) => ({ uid: card.uid, face: changed(faceOf(card), relics), n }))} zone={props.zone} title={props.title} line={<Kinds cards={props.cards} />} next="better" />;
}
export const Deck = (props: Props): ReactNode => { const run = props.model.obs?.run; return run === undefined ? null : <Cards run={run} cards={ownOf(run.deck) as unknown as readonly Owned[]} box={props.box} zone="deck" title="Deck" />; };

const DRAWER = ':is([data-region="drawer-deck"], [data-region="drawer-draw"], [data-region="drawer-discard"])', P = '.m-whole[data-form="phone"]';
export const WHOLE_CSS = `
/* The leaf is its own page: of the shell's head only the way out is left on it. */
${DRAWER} > .row:first-child { position: absolute; z-index: 1; right: 10px; top: 2px; } ${DRAWER} > .row:first-child > h2 { display: none; } ${DRAWER}:not([data-sheet]) > .row:first-child { right: 22px; top: 16px; }
.m-whole { position: absolute; inset: 0; color: ${INK.iron}; }
.m-all { position: relative; display: flex; flex-direction: column; } .m-hers.m-open { position: absolute; }
.m-place-at { position: absolute; right: calc(${-PLACE.out} * var(--u)); } ${P} .m-place-at { right: 0; } .m-whole[data-open] .m-lies-open { visibility: hidden; }
.m-whole .m-all > header { flex: none; display: flex; align-items: center; justify-content: flex-start; gap: calc(40 * var(--u)); box-sizing: border-box; padding: 0 0 calc(12 * var(--u)); } ${DRAWER} .m-all > header { padding-right: 60px; }
.m-whole .m-all > header > .m-way { flex: none; margin-left: auto; }
.m-whole .m-rubric { font-size: calc(58 * var(--u)); line-height: 1; color: ${INK.hornDark}; white-space: nowrap; } .m-whole .m-rubric::first-letter { background: none; color: inherit; padding: 0; margin: 0; box-shadow: none; text-transform: none; }
.m-kinds { margin: 0; display: flex; gap: calc(26 * var(--u)); font-family: var(--font-body); font-weight: 500; font-size: calc(25 * var(--u)); line-height: 1; white-space: nowrap; } .m-kinds > span { display: flex; align-items: center; gap: .42em; } .m-kinds i { width: .82em; height: .82em; box-shadow: inset 0 0 0 1.3px ${INK.iron}; }
.m-each { --by: calc(.7 * var(--e)); position: relative; display: grid; grid-auto-rows: max-content; align-content: start; align-items: start; box-sizing: border-box; margin: calc(-.5 * var(--apart)) calc(-1 * var(--by)) 0; padding: calc(.5 * var(--apart)) var(--by) var(--bare, 0px); overflow: hidden; }
.m-each[data-runs] { overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain; scroll-padding-top: calc(.5 * var(--apart)); user-select: none; } .m-each[data-runs]:not([data-drawn]) { scroll-snap-type: y mandatory; } .m-each::-webkit-scrollbar { display: none; }
.m-each[data-more] { mask-image: linear-gradient(#000 max(var(--whole, 0px), calc(100% - 30px)), transparent); }
.m-of { scroll-snap-align: start; } .m-of > .m-card.m-card, .m-of > .m-card.m-card:is(:hover, :active) { width: 100%; translate: none; } .m-of > .m-card:focus-visible { outline: none; }
/* What her relics have changed on a card is in red; which they are is said on pointing at it. */
.m-each .card-new { background: none; box-shadow: none; color: ${INK.hornDark}; font-weight: 700; } .m-each[data-mends] .card-new { color: ${INK.verdigris}; }
/* The words go round the picture and on under it. */
.m-each .m-entry { display: flow-root; height: auto !important; min-height: calc(${INITIAL + 1.6} * var(--e)); box-sizing: border-box; padding-left: calc(${INITIAL + BESIDE} * var(--e)); } .m-each .m-entry > .m-initial { position: absolute; left: 0; top: 0; }
.m-each .m-entry-name { justify-content: space-between; white-space: nowrap; } .m-each .m-entry-name > i { font-style: normal; font-weight: 600; } .m-each .m-entry-name s { text-decoration: none; } .m-each .m-entry-says > .m-not { display: block; font-size: var(--e); }
.m-each .m-entry-mini { float: right; width: var(--mini); height: calc(var(--mini) / 1.5); margin: 2px 0 calc(.2 * var(--e)) calc(${BESIDE} * var(--e)); } .m-each .m-entry-says { display: block; }
.m-place-at[data-takes] > .m-place > .m-place-all { cursor: pointer; }
/* The one that stands large is cut out of the list too; held there, by a heavier edge. */
.m-whole[data-form="desk"] .m-card[data-on] .m-slip, .m-whole[data-form="desk"] .m-of:hover .m-slip, .m-of > .m-card:is(:focus-visible, :active) .m-slip { opacity: 1; } .m-of > .m-card:is([data-held], :focus-visible, :active) .m-slip path { stroke-width: 3; }
${P} .m-all > header { gap: 18px; padding-bottom: 6px; } ${P} .m-rubric { font-size: 24px; } ${P} .m-kinds { font-size: var(--small); gap: 14px; } @media (max-width: 760px) { ${P} .m-all > header { gap: 10px; } ${P} .m-kinds { gap: 8px; } ${P} .m-kinds > span { gap: .28em; } }
`;
