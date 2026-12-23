// Her gang in two places at once, each of them whole and as itself (the owner's Mac, 2026-12-23: the deck's page was two dark
// boxes of small cards, by another hand than the den before it). At home they lie on stones under the den's lamp; those who
// go down hang in the water before its door (skin/stops, `rest-1-out`). Those of one kind keep together under one name. The
// one pointed at comes forward, and its card stands large between the two places, always in the same spot. What a press on
// one does is the page's that shows them: the deck's (going.tsx) moves it over, a hunt's piles (piles.tsx) do nothing.

import type { CSSProperties, FocusEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { DesignBox, Point, Rect } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { faceOf } from "./cards.tsx";
import { DECK_WORDS, inOrder } from "./deck.tsx";
import { DRAWINGS } from "./later.tsx";
import { useCardTip } from "./meant.ts";
import { Figure } from "./stays.tsx";
import { Face } from "./yard.tsx";

// ---- the kinds ------------------------------------------------------------------------------------------------------------

/** One kind of card in a place, and every one of it there. */
export type Kind = { readonly key: string; readonly cards: readonly CardView[] };
/** What one is called: with its + once it is practised, as its card has it. */
export const called = (c: CardView): string => (c.tier > 0 ? `${c.name}+` : c.name);
/** The kinds among `cards`, in the order her cards stand in everywhere. One that differs from its like (a shark grown for the run) is a kind of its own. */
export function kindsIn(cards: readonly CardView[]): readonly Kind[] {
  const kinds = new Map<string, CardView[]>();
  for (const c of [...cards].sort(inOrder)) {
    const key = JSON.stringify(faceOf(c, 0));
    kinds.get(key)?.push(c) ?? kinds.set(key, [c]);
  }
  return [...kinds].map(([key, all]) => ({ key, cards: all }));
}

// ---- where they lie -------------------------------------------------------------------------------------------------------

/** The den's picture (skin/stops/frame.ts `frame`), and in it: where the den's wall stands between the two places, its inner left side, the top of its door and its floor. */
const DEN = { w: 1960, h: 1000, wall: 1010, left: 92, top: 236, floor: 838 } as const;
const CARD_SHAPE = 152 / 212;
const LAY = {
  desk: { edge: 22, head: 128, card: { most: 400, least: 300 }, gap: 26, cell: { most: 186, least: 104 }, high: { most: 200, least: 112 }, name: 18, words: 56, figure: 100, foot: 150, aside: { w: 128, h: 112, figure: 74, end: 190 } },
  phone: { edge: 8, head: 60, card: { most: 0, least: 0 }, gap: 6, cell: { most: 112, least: 66 }, high: { most: 96, least: 62 }, name: 12, words: 27, figure: 50, foot: 44, aside: { w: 74, h: 46, figure: 29, end: 70 } },
} as const;

export type Cells = { readonly w: number; readonly h: number; readonly figure: number };
export type GatheredLay = {
  readonly phone: boolean;
  /** The two places, each with all of the page on its side of the wall, and the room in it for those who are there. */
  readonly left: Rect;
  readonly right: Rect;
  readonly rooms: { readonly left: Rect; readonly right: Rect };
  readonly cells: Cells;
  /** How large those are who are not counted, and how far from the page's right they end. */
  readonly aside: Cells & { readonly end: number };
  /** The large card between them; null on a phone, where a hold shows it. */
  readonly card: Rect | null;
};

/** The largest cells in which `n` kinds stand in a room `w` by `h`; the least where they do not, and the place slides. */
function cellsFor(n: number, w: number, h: number, l: (typeof LAY)["desk" | "phone"]): Cells {
  let best: Cells | null = null;
  for (let cols = 1; cols * l.cell.least <= w; cols++) {
    const cell = Math.min(l.cell.most, Math.floor(w / cols)), high = Math.min(l.high.most, Math.floor(h / Math.ceil(Math.max(1, n) / cols)));
    if (high < l.high.least) continue;
    const figure = Math.min(l.figure, high - l.words - 6, Math.round((cell - 10) / 1.5));
    if (best === null || figure > best.figure) best = { w: cell, h: high, figure };
  }
  return best ?? { w: l.cell.least, h: l.high.least, figure: l.high.least - l.words - 6 };
}

/** `left` and `right`: the most kinds that can be in each, so that nobody changes in size as one goes over. */
export function gatheredLay(box: DesignBox, left: number, right: number): GatheredLay {
  const phone = box.form === "phone";
  const l = LAY[phone ? "phone" : "desk"];
  const { w, h } = box.size;
  const k = Math.max(w / DEN.w, h / DEN.h);
  const [ox, oy] = [(w - DEN.w * k) / 2, (h - DEN.h * k) / 2];
  const wall = Math.round(ox + DEN.wall * k);
  const high = phone ? 0 : Math.round(Math.max(l.card.least, Math.min(l.card.most, h * 0.44)));
  const wide = Math.round(high * CARD_SHAPE);
  const card = phone ? null : { x: wall - Math.round(wide / 2), y: Math.round(h * 0.46 - high / 2), w: wide, h: high };
  const [ends, begins] = card === null ? [wall - 34, wall + l.gap] : [card.x - l.gap, card.x + card.w + l.gap];
  const x = Math.max(l.edge, Math.round(ox + DEN.left * k));
  const top = Math.max(l.head, Math.round(oy + DEN.top * k));
  const floor = Math.round(oy + DEN.floor * k) + l.words + 8;
  const rooms = { left: { x, y: top, w: ends - x, h: floor - top }, right: { x: begins, y: l.head, w: w - l.edge - begins, h: h - l.head - l.foot } };
  const [a, b] = [cellsFor(left, rooms.left.w, rooms.left.h, l), cellsFor(right, rooms.right.w, rooms.right.h, l)];
  const figure = Math.min(a.figure, b.figure);
  return { phone, left: { x: 0, y: 0, w: wall, h }, right: { x: wall, y: 0, w: w - wall, h }, rooms, card, aside: l.aside, cells: a.figure < b.figure ? a : b.figure < a.figure ? b : { w: Math.min(a.w, b.w), h: Math.min(a.h, b.h), figure } };
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** How long a pointer rests on one before its card comes, once one is up: the way from it to the card leads over others. */
const RESTS = 70;
/** ms at Normal, and how much of the way from its animal to its place the card comes. */
const COMES = 220;
const LEANS = 0.08;

const CSS = `
[data-region="drawer-gang"] { width: 100% !important; border: none !important; border-radius: 0; padding: 0 !important; overflow: hidden; }
[data-region="drawer-gang"] > .row { position: absolute; left: 0; right: 0; top: 0; z-index: 3; padding: 14px 18px; pointer-events: none; justify-content: flex-end !important; }
[data-region="drawer-gang"] > .row > * { pointer-events: auto; }
[data-region="drawer-gang"] > .row button { width: 46px; height: 46px; min-width: 0; min-height: 0; padding: 0; border-radius: 50%; border: 2px solid var(--line); display: grid; place-items: center; }
[data-region="drawer-gang"] h2 { position: absolute; left: var(--gathered-wall, 50%); transform: translateX(-50%); margin: 0; font-size: 30px; line-height: 40px; pointer-events: none; }
[data-region="drawer-gang"][data-sheet] > .row { padding: 6px 8px; }
[data-region="drawer-gang"][data-sheet] h2 { width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
[data-gathered] :is(h3, .gathered-name, .gathered-word), [data-region="drawer-gang"] h2 { font-family: var(--font-display); color: var(--paper); -webkit-text-stroke: 5px var(--ink); paint-order: stroke fill; }
[data-gathered] .gathered-name { -webkit-text-stroke-width: 4px; }
[data-gathered] h3 { margin: 0; display: flex; align-items: baseline; gap: .4em; white-space: nowrap; }
[data-gathered] h3 > [data-words] { align-self: center; pointer-events: auto; -webkit-text-stroke-width: 4px; }
[data-gathered] h3 b { font-size: 1.9em; line-height: 1; font-weight: inherit; font-variant-numeric: tabular-nums; display: inline-block; }
[data-gathered] [data-deck-card] { position: relative; flex: none; display: block; }
[data-gathered] [data-deck-card] > button { display: block; width: 100%; height: 100%; padding: 0; border: none; background: none; min-width: 0; min-height: 0; color: inherit; text-transform: none; outline: none; text-align: left; }
[data-gathered] [data-figure] { position: absolute; left: 0; pointer-events: none; }
[data-gathered] [data-lifts] { display: block; width: 100%; height: 100%; transition: transform 170ms cubic-bezier(.3,1.5,.5,1); }
[data-gathered] [data-up] [data-lifts] { transform: translateY(-5px) scale(1.12); }
[data-gathered] [data-moves] > button:active [data-lifts] { transform: scale(1.02); transition-duration: 60ms; }
[data-gathered] [data-up] .gathered-name { color: var(--game-lit); }
[data-gathered] [data-deck-card] > button:focus-visible [data-lifts] { transform: translateY(-5px) scale(1.12); filter: drop-shadow(0 0 2px var(--leaf, #d2f878)) drop-shadow(0 0 2px var(--leaf, #d2f878)); }
[data-gathered] [data-drop]::before { content: ""; position: absolute; inset: 0; opacity: 0; transition: opacity 160ms; pointer-events: none; background: radial-gradient(60% 56% at 50% 56%, color-mix(in srgb, var(--game-lit) 34%, transparent), transparent); }
[data-gathered] [data-drop][data-lit]::before { opacity: 1; }
[data-gathered="still"] * { transition: none !important; }
@keyframes gathered-hangs { from { transform: translate(-3px, 3px) rotate(-1.4deg); } to { transform: translate(4px, -4px) rotate(1.4deg); } }
@keyframes gathered-card { from { transform: translate(var(--dx), var(--dy)) scale(.88); } }
@keyframes gathered-count { from { transform: scale(1.5); color: var(--game-lit); } }
@keyframes gathered-word { from { opacity: 0; } }
[data-gathered="alive"] [data-swims] [data-hangs] { display: block; animation: gathered-hangs 2900ms var(--beat) ease-in-out infinite alternate; }
[data-gathered="alive"] [data-large] > [data-comes] { animation: gathered-card var(--ms) cubic-bezier(.2,.85,.3,1) backwards; }
[data-gathered="alive"] h3 b { animation: gathered-count calc(var(--ms) * 1.4) cubic-bezier(.3,1.4,.5,1); }
[data-gathered="alive"] .gathered-name { animation: gathered-word var(--ms) backwards; }
`;

const vars = (o: Readonly<Record<string, string>>): CSSProperties => o as CSSProperties;
const at = (r: Rect): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h });

/** Who is in one of the places, and what is said over them. */
export type Side = {
  readonly name: string;
  readonly zone: string;
  readonly kinds: readonly Kind[];
  readonly head: string;
  readonly count: number;
  /** Beside the count and under it, and what stands where nobody is. */
  readonly beside?: ReactNode;
  readonly under: ReactNode;
  readonly none: string | null;
  /** They hang in the water; else each kind lies on its stone. */
  readonly swims: boolean;
  readonly drop?: string;
  readonly lit?: boolean;
  /** Those who are there and are not counted: smaller, by themselves at the foot, in the room `lay.aside`. */
  readonly apart?: readonly Kind[];
};

type Page = {
  readonly box: DesignBox;
  readonly act: number;
  readonly lay: GatheredLay;
  /** By how much every time here is multiplied (pace.ts), 0 where nothing moves. */
  readonly pace: number;
  readonly art: string;
  /** How dark the place is made, for a picture that is no den. */
  readonly shade?: number;
  readonly left: Side;
  readonly right: Side;
  /** The button of one of hers, round its figure. */
  readonly press: (c: CardView, side: Side, figure: ReactNode) => ReactNode;
  /** What is said under the large card; `pointed`: she looks at it, and it is not only the first that is shown. */
  readonly under: (c: CardView, pointed: boolean) => ReactNode;
  readonly children?: ReactNode;
};

export function Gathered(props: Page) {
  const { box, act, lay, pace, left, right } = props;
  const all = [...right.kinds, ...left.kinds, ...(right.apart ?? [])];
  const [up, show] = useState<{ readonly uid: number; readonly from: Point | null } | null>(null);
  const kind = all.find((k) => k.cards.some((c) => c.uid === up?.uid)) ?? all[0];
  const large = kind?.cards.find((c) => c.uid === up?.uid) ?? kind?.cards.at(-1);
  const rests = useRef<{ readonly uid: number; readonly timer: ReturnType<typeof setTimeout> } | null>(null);
  const leaves = (): void => {
    clearTimeout(rests.current?.timer);
    rests.current = null;
  };
  useEffect(() => leaves, []);
  const points = (uid: number, of: Element, soon: boolean): void => {
    if (!soon && rests.current?.uid === uid) return;
    leaves();
    const go = (): void => {
      const r = designRect(of);
      show((was) => (was?.uid === uid ? was : { uid, from: { x: r.x + r.w / 2, y: r.y + r.h / 2 } }));
    };
    if (soon) go();
    else rests.current = { uid, timer: setTimeout(go, RESTS) };
  };
  const phone = lay.phone;
  const huddle = (s: Side, k: Kind, cells: Cells): ReactNode => <Huddle key={k.key} of={k} side={s} cells={cells} phone={phone} act={act} up={!phone && k === kind} press={props.press} points={points} leaves={leaves} />;
  const side = (s: Side, where: "left" | "right"): ReactNode => {
    const room = lay.rooms[where], place = lay[where];
    return (
      <section key={where} aria-label={s.head}>
        <div
          data-row={s.name}
          data-zone={s.zone}
          {...(s.drop === undefined ? {} : { "data-drop": s.drop })}
          {...(s.lit === true ? { "data-lit": "" } : {})}
          {...(s.swims ? { "data-swims": "" } : {})}
          style={{ ...at(place), boxSizing: "border-box", overflowX: "hidden", overflowY: "auto", scrollbarWidth: "none", paddingLeft: room.x - place.x, paddingRight: place.x + place.w - room.x - room.w, paddingTop: room.y, paddingBottom: place.h - room.y - room.h }}
        >
          <div style={{ minHeight: "100%", display: "flex", flexWrap: s.swims ? "wrap" : "wrap-reverse", justifyContent: "center", alignContent: s.swims ? "center" : "flex-start" }}>
            {s.kinds.map((k) => huddle(s, k, lay.cells))}
            {s.kinds.length === 0 && s.none !== null && <span className="gathered-word" style={{ alignSelf: "center", fontSize: phone ? 14 : 20 }}>{s.none}</span>}
          </div>
          {s.apart !== undefined && s.apart.length > 0 && <div style={{ position: "absolute", right: lay.aside.end, bottom: phone ? 2 : 14, display: "flex" }}>{s.apart.map((k) => huddle(s, k, lay.aside))}</div>}
        </div>
        <header style={{ position: "absolute", left: phone ? room.x + 4 : room.x, width: room.w, top: phone ? 8 : 18, pointerEvents: "none", fontSize: phone ? 15 : 27, display: "flex", flexDirection: "column", alignItems: phone ? "flex-start" : "center" }}>
          <h3>
            {s.head}
            <b key={s.count}>{s.count}</b>
            {s.beside}
          </h3>
          <span style={{ display: "flex", alignItems: "center", gap: phone ? 8 : 18, fontSize: phone ? 13 : 18, pointerEvents: "auto", whiteSpace: "nowrap" }}>{s.under}</span>
        </header>
      </section>
    );
  };
  return (
    <div data-region="gang-drawer" data-gathered={pace === 0 ? "still" : "alive"} style={{ position: "absolute", inset: 0, overflow: "hidden", ...vars({ "--ms": `${Math.round(COMES * pace)}ms` }) }}>
      <style>{CSS + `[data-region="drawer-gang"] { --gathered-wall: ${lay.left.w}px; }`}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
        <Art artKey={props.art} w={box.size.w} h={box.size.h} fit="cover" />
        {props.shade !== undefined && <div style={{ position: "absolute", inset: 0, background: "var(--ink)", opacity: props.shade }} />}
      </div>
      {side(left, "left")}
      {lay.card !== null && large !== undefined && <Large key={large.uid} card={large} lay={lay.card} from={up?.from ?? null}>{props.under(large, large.uid === up?.uid)}</Large>}
      {side(right, "right")}
      {props.children}
    </div>
  );
}

/** Those of one kind in a place, one behind the other, the kind's name under them. A press on the name is one on the foremost. */
function Huddle(props: { readonly of: Kind; readonly side: Side; readonly cells: Cells; readonly phone: boolean; readonly act: number; readonly up: boolean; readonly press: Page["press"]; readonly points: (uid: number, of: Element, soon: boolean) => void; readonly leaves: () => void }) {
  const { of, side, cells, phone, act, up } = props;
  const l = LAY[phone ? "phone" : "desk"];
  const { it } = useLater(DRAWINGS);
  const n = of.cards.length;
  // Two or more of a kind stand a little smaller, so that each is seen behind the next.
  const figure = n === 1 ? cells.figure : Math.round(cells.figure * 0.84);
  const w = Math.min(cells.w - 8, Math.round(figure * 1.5));
  const step = n === 1 ? 0 : Math.max(phone ? 9 : 14, Math.min(figure * 0.46, (cells.w - w) / (n - 1)));
  const rise = n === 1 ? 0 : Math.min(cells.figure - figure, (cells.figure - figure) / (n - 1) + 4);
  const seed = useMemo(() => [...of.cards[0]!.card].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7), [of]);
  const stone = useMemo(() => (it === null || side.swims ? null : it.stoneArt(act, cells.w, seed)), [it, act, cells.w, seed, side.swims]);
  const front = of.cards.at(-1)!;
  const cell = useRef<HTMLDivElement>(null);
  const figures = (): Element => cell.current!.querySelector("[data-huddle]")!;
  return (
    <div
      ref={cell}
      data-kind={`${side.name} ${of.key}`}
      {...(up ? { "data-up": "" } : {})}
      // A move and not a coming: as one goes over, the next one closes up under a mouse that rests.
      onPointerMove={(e: ReactPointerEvent) => e.pointerType !== "touch" && props.points(front.uid, figures(), false)}
      onPointerLeave={props.leaves}
      onFocus={(e: FocusEvent) => props.points(Number((e.target as Element).closest<HTMLElement>("[data-deck-card]")?.dataset["deckCard"] ?? front.uid), figures(), true)}
      style={{ position: "relative", width: cells.w, height: cells.h, flex: "none", display: "flex", flexDirection: "column", alignItems: "center", ...vars({ "--beat": `${-(seed * 37) % 2900}ms` }) }}
    >
      {stone !== null && <img aria-hidden="true" alt="" draggable={false} src={stone} style={{ position: "absolute", left: 0, top: cells.figure - (phone ? 27 : 22), width: cells.w, maxWidth: "none", pointerEvents: "none" }} />}
      <div data-huddle="" style={{ display: "flex", height: cells.figure, position: "relative" }}>
        {of.cards.map((c, i) => {
          const last = i === n - 1;
          return (
            <span key={c.uid} style={{ position: "relative", flex: "none", width: last ? w : step, height: cells.figure, zIndex: i }}>
              {props.press(
                c,
                side,
                <span data-lifts="">
                  <span data-hangs="" style={{ display: "block", width: "100%", height: "100%" }}>
                    <span data-figure="" data-card-uid={c.uid} data-card-zone={side.name} style={{ top: Math.round(cells.figure - figure - (n - 1 - i) * rise), width: w, height: figure }}>
                      <Figure card={c.card} w={w} h={figure} />
                    </span>
                  </span>
                </span>,
              )}
            </span>
          );
        })}
      </div>
      <span className="gathered-name" aria-hidden="true" onClick={() => cell.current?.querySelector<HTMLButtonElement>(`[data-deck-card="${front.uid}"] > button`)?.click()} style={{ position: "relative", cursor: "pointer", marginTop: phone ? 2 : side.swims ? 4 : 22, fontSize: l.name, lineHeight: 1.08, textAlign: "center", textWrap: "balance" }}>
        {DECK_WORDS.kind(called(front), n)}
      </span>
    </div>
  );
}

/** The one looked at, its card as large as it is read, out of where it lies. */
function Large(props: { readonly card: CardView; readonly lay: Rect; readonly from: Point | null; readonly children: ReactNode }) {
  const { card, lay, from } = props;
  const tip = useCardTip(card, { focusable: false });
  // The last one's card is gone as this one's comes, so it is there at once and only leans in from the side its own lies on.
  const far = from === null ? { x: 0, y: 0 } : { x: (from.x - lay.x - lay.w / 2) * LEANS, y: (from.y - lay.y - lay.h / 2) * LEANS };
  return (
    <div data-large={card.uid} style={{ position: "absolute", left: lay.x, top: lay.y, width: lay.w, zIndex: 2 }}>
      <div data-comes="" style={vars({ "--dx": `${Math.round(far.x)}px`, "--dy": `${Math.round(far.y)}px`, ...(from === null ? { animation: "none" } : {}) })}>
        <span {...tip} style={{ display: "block" }}>
          <Face face={faceOf(card, card.uid)} high={lay.h} drawn={1.25} />
        </span>
      </div>
      <div className="col" style={{ position: "absolute", left: -60, right: -60, top: lay.h + 12, alignItems: "center", gap: 4, textAlign: "center", pointerEvents: "none" }}>{props.children}</div>
    </div>
  );
}
