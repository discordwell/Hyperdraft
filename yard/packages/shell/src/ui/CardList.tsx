// A list of cards as any game's page shows one (as asked for every game, 2026-12-23): each card stands with its words whole,
// equal ones once with their count, as large as the window lets it be and never smaller for how many there are; past its
// room the list scrolls and says so. Beside it, in a place that never moves, stands the one pointed at, large (`listLay`
// gives its size): the page draws it there, since what stands with it is the page's own.

import type { CSSProperties, KeyboardEvent as KeyPress, MouseEvent, ReactNode } from "react";
import { useContext, useEffect, useRef, useState } from "react";
import { StoreContext } from "../app/context.tsx";
import type { Size } from "../game.ts";
import { ATTR } from "../page.ts";
import { wiki } from "../wiki/store.ts";
import { ScrollMore } from "./ScrollMore.tsx";
import { rightClickPutsBack } from "./Tip.tsx";
import { swallowAgain } from "./click.ts";
import { ARROWS, placeThatWay } from "./hand/plays.ts";

/** A game's sizes for its lists, in design px. */
export type ListSizes = {
  /** How wide a card stands in the list: at the least its words still stand whole there at a size that is read. */
  readonly listed: { readonly least: number; readonly most: number };
  /** How wide the one pointed at stands beside it. */
  readonly large: { readonly least: number; readonly most: number };
  /** A card's height over its width. */
  readonly tall: number;
  /** Between two cards of a row, and over each row: what hangs over a card's top stands there. */
  readonly apart: { readonly x: number; readonly y: number };
  /** At the list's two sides and its foot, where more than a card's ring stands over its edge; `ENDS` where it is not given. */
  readonly ends?: number;
  /** Between two large cards, where the page shows two. */
  readonly between: number;
  /** Between the list and the large ones. */
  readonly aside: number;
};
/**
 * The shell's own sizes, for a list whose game gives none (CardsBeside.tsx, TakeOut.tsx). At the least of them three cards
 * stand to a row beside a pair in a window 1024 wide.
 */
export const LISTED = { listed: { least: 164, most: 208 }, large: { least: 196, most: 264 }, tall: 1.4, apart: { x: 12, y: 20 }, ends: 8, between: 28, aside: 24 } as const satisfies ListSizes;
/** The least the words of a listed card stand at, px of the page's design (as asked for every game, 2026-12-23: "words whole, 15 px or more"). */
export const LISTED_WORDS = 15;

export type ListLay = { readonly card: Size; readonly perRow: number; readonly large: Size; readonly side: number };

/** At the list's ends, for the ring of a card. */
const ENDS = 6;

/** How a list lies in `room`: how large its cards stand and how many to a row, and the large ones beside it (`beside`), in `side` px. */
export function listLay(room: Size, z: ListSizes, beside: 1 | 2): ListLay {
  const between = beside === 2 ? z.between : 0;
  const w = Math.max(z.large.least, Math.min(z.large.most, Math.floor((room.h - z.apart.y) / z.tall), Math.floor((room.w * 0.4 - between) / 2)));
  const side = beside * w + between, across = room.w - side - z.aside - 2 * (z.ends ?? ENDS) + z.apart.x;
  const perRow = Math.max(1, Math.floor(across / (z.listed.least + z.apart.x)));
  const listed = Math.min(z.listed.most, Math.floor(across / perRow) - z.apart.x);
  return { card: { w: listed, h: Math.round(listed * z.tall) }, perRow, large: { w, h: Math.round(w * z.tall) }, side };
}

/** How wide a card stands that takes `n` places of its row: those and the gaps between them, and the whole row at the most. */
export function spanned(lay: Pick<ListLay, "card" | "perRow">, z: Pick<ListSizes, "apart">, n = 1): number {
  const k = Math.max(1, Math.min(n, lay.perRow));
  return k * lay.card.w + (k - 1) * z.apart.x;
}

/** How many rows the cards stand in one after another, by the places each takes, `perRow` to a row. */
export function rowsOf(places: readonly number[], perRow: number): number {
  let rows = places.length === 0 ? 0 : 1, at = 0;
  for (const n of places) {
    const k = Math.min(n, perRow);
    if (at + k > perRow) (rows++, (at = 0));
    at += k;
  }
  return rows;
}

type Attrs = Readonly<Record<string, string>>;

/** The control of a listed card, and what an arrow goes among: a button, or in a list that is only read the card itself, which the Tab key comes to. */
const LISTED_CONTROL = '[data-list-card] button, button[data-list-card], [data-list-card][tabindex="0"], [data-list-card] > [tabindex="0"]';
/** An arrow key on a card of a list goes to the nearest that way, one row or one place on, and stops at the list's ends up and down. */
export function listArrows(e: KeyPress<HTMLElement>): void {
  const way = ARROWS[e.key], from = (e.target as HTMLElement).closest<HTMLElement>(LISTED_CONTROL);
  if (way === undefined || from === null || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const all = [...e.currentTarget.querySelectorAll<HTMLElement>(LISTED_CONTROL)];
  const to = placeThatWay(all.map((el) => (({ x, y, width: w, height: h }) => ({ x, y, w, h }))(el.getBoundingClientRect())), all.indexOf(from), way);
  // The page's own arrows and the browser's scroll are not for a list the keys are in, at its end either.
  e.preventDefault();
  e.stopPropagation();
  if (to !== null) all[to]!.focus();
}

/** What a press takes up carries this, by its key; the one that is up, `TAKEN_UP`; and what stands beside the list and belongs to it, `WITH_TAKEN`, where a press puts nothing back. */
const TAKES_UP = "data-takes-up";
export const TAKEN_UP = "data-taken-up";
export const WITH_TAKEN = { "data-with-taken": "" } as const;

/** The thing of a page that is taken up, by its key, and what each one's place carries round its control. */
export type Taken = { readonly up: string | null; readonly on: (key: string) => { readonly [TAKES_UP]: string; readonly [TAKEN_UP]?: string; readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void } };

/**
 * Whether something the player only looks at lies over the page now: a drawer, or the wiki. What is taken up under it stays up.
 * Regression (asked for so, 2026-12-24): the map opened to choose by, and put away again, put the card back too.
 */
function useCovered(): () => boolean {
  const store = useContext(StoreContext);
  return () => wiki.isOpen() || (store !== null && store.getSnapshot().shell.drawer !== null);
}

/** While something is taken up (`up`), Escape and the other button put it back (`back`) and do nothing else: heard before the page's own keys. */
export function usePutBack(up: boolean, back: () => void): void {
  const put = useRef(back);
  put.current = back;
  const covered = useCovered();
  useEffect(() => {
    if (!up) return;
    const on = (e: Event) => {
      if (covered()) return;
      if (e.type === "keydown" && (e as KeyboardEvent).key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      put.current();
    };
    for (const what of ["keydown", "contextmenu"]) window.addEventListener(what, on, { capture: true });
    const over = rightClickPutsBack();
    return () => {
      over();
      ["keydown", "contextmenu"].forEach((what) => window.removeEventListener(what, on, { capture: true }));
    };
  }, [up]);
}

/**
 * For things whose press can't be taken back, an option a game switches on (2026-12-23; a player at a shop: "one press buys at once. I
 * thought I was only looking"): a press takes one up, and it stands as it does pointed at once the pointer has gone, what it
 * costs or does a button of its own (Button.tsx `pays`), and that one alone does it. As asked, 2026-12-24: "A press on the
 * goods never does, not the first, not the second: a second press on the same thing puts it back or does nothing": a second
 * one puts it back, and the second of two quick ones does nothing. A press on another takes that one
 * up; one anywhere else, Escape and the other button put it back, but for what only opens something to look at (RunBar.tsx
 * `OPENS_ONLY`) and what is pressed in that (`useCovered`). A step of the game (`now`, its newest observation) lets go of it.
 */
export function useTaken(now: unknown): Taken {
  const [took, setTook] = useState<{ readonly key: string; readonly on: unknown } | null>(null);
  const up = took !== null && took.on === now ? took.key : null;
  const covered = useCovered();
  usePutBack(up !== null, () => setTook(null));
  useEffect(() => {
    if (up === null) return;
    const off = (e: Event) => void ((e.target as Partial<Element> | null)?.closest?.(`[${TAKES_UP}], [data-with-taken], [data-opens-over]`) == null && !covered() && setTook(null));
    window.addEventListener("click", off, { capture: true });
    return () => window.removeEventListener("click", off, { capture: true });
  }, [up]);
  return {
    up,
    on: (key) => ({
      [TAKES_UP]: key,
      ...(up === key ? { [TAKEN_UP]: "" } : {}),
      onClickCapture: (e) => {
        // What a thing opened over the page is no press on the thing, and the button that pays may stand on it.
        if (!e.currentTarget.contains(e.target as Node) || (e.target as Element).closest(`[${ATTR.pays}]`) !== null) return;
        e.preventDefault();
        e.stopPropagation();
        // The button may come to stand under the pointer, and the second of two quick presses is none of it.
        if (up !== key && e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
        if (up !== key || !(e.detail > 1)) setTook(up === key ? null : { key, on: now });
      },
    }),
  };
}

/** The word over a part of a list, a line on either side of it, as wide as the list. */
export const PartHead = ({ says }: { readonly says: string }) => (
  <span data-list-part="" role="heading" aria-level={3} className="display" style={{ flex: "0 0 100%", gridColumn: "1 / -1", height: PART, display: "flex", alignItems: "center", gap: 12, fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}>
    <span aria-hidden="true" style={RULE} />
    {says}
    <span aria-hidden="true" style={RULE} />
  </span>
);
/** How high it stands. */
const PART = 28;
const RULE: CSSProperties = { flex: "1 1 0", borderTop: "2px solid currentColor", opacity: 0.35 };
/** Whether a card of this part is the first of it, after one of `before`. */
export const startsPart = (part: string | undefined, before: string | undefined): boolean => part !== undefined && part !== before;

/** The list itself, `tall` high at the most. `point` is told of the card the pointer or the keys come to, and of none (`rests`) as the pointer leaves the list. */
export function CardList<T>(props: {
  readonly items: readonly T[];
  readonly keyOf: (t: T) => string;
  readonly draw: (t: T) => ReactNode;
  readonly lay: ListLay;
  readonly sizes: ListSizes;
  /** How many places of its row a card takes, where one is wider than another (`spanned`); one where it is not given. */
  readonly spans?: (t: T) => number;
  readonly tall: number;
  /** The list's name, for its cue that more is below. */
  readonly name: string;
  readonly point: (t: T | null) => void;
  readonly rests?: boolean;
  /** A list that only shows: a click holds its card large, so that the pointer can cross others on its way there, until another is clicked or the pointer comes back from outside the list (as asked, 2026-12-23). */
  readonly holds?: boolean;
  /** A list whose press can't be taken back: a press takes a card up first (`useTaken`), by its `keyOf`, but one that can't be taken (`takes`). */
  readonly taken?: Taken;
  readonly takes?: (t: T) => boolean;
  /** Attributes of the part that scrolls, of the rows in it, and of a card's place. */
  readonly attrs?: Attrs;
  readonly rows?: Attrs;
  readonly place?: (t: T) => Attrs;
  /** The part a card stands in, by the word over it (`PartHead`), where the list has parts: each begins a row of its own. */
  readonly part?: (t: T) => string | undefined;
}) {
  const { items, lay, sizes: z } = props, { ends = ENDS } = z;
  const list = useRef<HTMLDivElement | null>(null), held = useRef(false), up = (props.taken?.up ?? null) !== null;
  const places = items.map((t) => props.spans?.(t) ?? 1), perRow = Math.max(1, Math.min(lay.perRow, places.reduce((a, n) => a + n, 0)));
  const partOf = (i: number) => (i < 0 ? undefined : props.part?.(items[i]!)), parts = items.flatMap((_, i) => (startsPart(partOf(i), partOf(i - 1)) ? [i] : []));
  const rows = [0, ...parts].reduce((sum, from, k, all) => sum + rowsOf(places.slice(from, all[k + 1]), perRow), 0);
  const scrolls = rows * (lay.card.h + z.apart.y) + parts.length * (PART + z.apart.y) + ends > props.tall;
  return (
    <div className="col" style={{ alignItems: "center", minHeight: 0, maxHeight: props.tall, flex: "none" }}>
      <div ref={list} onKeyDown={listArrows} {...props.attrs} {...(props.rests === true ? { onPointerLeave: () => props.point(null) } : {})} {...(props.holds === true ? { onPointerEnter: () => void (held.current = false) } : {})} style={{ padding: `0 ${ends}px ${ends}px`, boxSizing: "border-box", ...(scrolls ? { flex: "0 1 auto", minHeight: 0, overflowY: "auto" } : { flex: "none" }) }}>
        <div className="row" {...props.rows} style={{ justifyContent: "flex-start", flexWrap: "wrap", gap: `${z.apart.y}px ${z.apart.x}px`, width: spanned(lay, z, perRow), paddingTop: z.apart.y }}>
          {items.map((t, i) => [
            parts.includes(i) && <PartHead key={`part ${partOf(i)}`} says={partOf(i)!} />,
            <span key={props.keyOf(t)} data-list-card="" {...props.place?.(t)} onPointerEnter={() => held.current || up || props.point(t)} onFocus={() => up || props.point(t)} {...(props.taken !== undefined && props.takes?.(t) !== false ? props.taken.on(props.keyOf(t)) : {})} {...(props.holds === true ? { onClick: () => (held.current = true, props.point(t)) } : {})} style={PLACE}>
              {props.draw(t)}
            </span>,
          ])}
        </div>
      </div>
      <ScrollMore list={list} name={props.name} bare />
    </div>
  );
}
const PLACE: CSSProperties = { position: "relative", display: "flex", flex: "none" };
