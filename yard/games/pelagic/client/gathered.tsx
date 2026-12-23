// Her gang in two places at once, each of them whole and as itself (the owner's Mac, 2026-12-23: the deck's page was two dark
// boxes of small cards, by another hand than the den before it). At home they lie on stones under the den's lamp; those who
// go down hang in the water before its door (skin/stops, `rest-1-out`).
//
// Each kind is there once, with its count, and its words stand beside it on her cards' paper, so the whole gang is read
// without pointing at anybody; where they are many a place scrolls, and nothing in it gets smaller. The one pointed at stands
// as a large card between the two places, always in the same spot and over nobody (the owner, 2026-12-23, of every list of
// cards). What a press on one does is the page's that shows them: the deck's (going.tsx) moves it over, a hunt's piles
// (piles.tsx) do nothing.

import type { CSSProperties, FocusEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CardView } from "../../../packages/core/src/index.ts";
import type { DesignBox, Point, Rect, SlotAt } from "../../../packages/shell/src/game.ts";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { RulesText } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { faceOf } from "./cards.tsx";
import { DECK_WORDS, inOrder } from "./deck.tsx";
import { Face } from "./large.tsx";
import { DRAWINGS } from "./later.tsx";
import { useCardTip } from "./meant.ts";
import { bodyTag, costMarks } from "./skin.tsx";
import { Figure } from "./stays.tsx";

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

/** The den's picture (skin/stops/frame.ts `frame`), and in it: where the den's wall stands between the two places, its inner left side and its floor. */
const DEN = { w: 1960, h: 1000, wall: 1010, left: 172, floor: 838 } as const;
const CARD_SHAPE = 152 / 212;
/**
 * `row`: how wide one with its words is; `figure`: how wide it is itself, half as wide again as high; `words`: their size and
 * lines, 16 px on a desk and 15 on a phone at the least (the owner, 2026-12-23); `apart`: how far under the others those lie
 * who are not counted.
 */
const LAY = {
  desk: { edge: 22, head: 122, gap: 24, row: { least: 256, most: 360 }, figure: { least: 80, most: 92 }, between: { x: 14, y: 10 }, name: 20, words: { size: 16, line: 19 }, apart: 34 },
  phone: { edge: 8, head: 58, gap: 4, row: { least: 256, most: 480 }, figure: { least: 76, most: 76 }, between: { x: 8, y: 7 }, name: 16, words: { size: 15, line: 18 }, apart: 22 },
} as const;

/** How large each is drawn: with its words, which the two places have a little more or less room for, and itself, alike in both. */
export type Cells = { readonly left: number; readonly right: number; readonly figure: { readonly w: number; readonly h: number } };
export type GatheredLay = {
  readonly phone: boolean;
  /** The two places, each with all of the page on its side of the wall, and the room in it for those who are there. */
  readonly left: Rect;
  readonly right: Rect;
  readonly rooms: { readonly left: Rect; readonly right: Rect };
  readonly cells: Cells;
  /** The large card between them; null on a phone, where a hold shows it. */
  readonly card: Rect | null;
};

export function gatheredLay(box: DesignBox): GatheredLay {
  const phone = box.form === "phone";
  const l = LAY[phone ? "phone" : "desk"];
  const { w, h } = box.size;
  const k = Math.max(w / DEN.w, h / DEN.h);
  const [ox, oy] = [(w - DEN.w * k) / 2, (h - DEN.h * k) / 2];
  const wall = Math.round(ox + DEN.wall * k);
  const wide = Math.round(Math.min(258, w * 0.15, h * 0.4 * CARD_SHAPE));
  const high = Math.round(wide / CARD_SHAPE);
  const card = phone ? null : { x: wall - Math.round(wide / 2), y: Math.round(h * 0.46 - high / 2), w: wide, h: high };
  const [ends, begins] = card === null ? [wall - 26, wall + l.gap] : [card.x - l.gap, card.x + card.w + l.gap];
  const x = Math.max(l.edge, Math.round(ox + DEN.left * k) - (phone ? 40 : 0));
  const floor = Math.min(h - l.edge, Math.round(oy + DEN.floor * k) + (phone ? 14 : 30));
  const rooms = { left: { x, y: l.head, w: ends - x, h: floor - l.head }, right: { x: begins, y: l.head, w: w - l.edge - begins, h: h - l.head - l.edge } };
  const across = (room: number): number => {
    const cols = Math.max(1, Math.floor((room + l.between.x) / (l.row.least + l.between.x)));
    return Math.min(l.row.most, Math.floor((room + l.between.x) / cols) - l.between.x);
  };
  const cells = { left: across(rooms.left.w), right: across(rooms.right.w) };
  const figure = Math.round(Math.max(l.figure.least, Math.min(l.figure.most, cells.right * 0.3)));
  return { phone, left: { x: 0, y: 0, w: wall, h }, right: { x: wall, y: 0, w: w - wall, h }, rooms, card, cells: { ...cells, figure: { w: figure, h: Math.round(figure / 1.5) } } };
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
[data-gathered] :is(h3, .gathered-word), [data-region="drawer-gang"] h2 { font-family: var(--font-display); color: var(--paper); -webkit-text-stroke: 5px var(--ink); paint-order: stroke fill; }
[data-gathered] h3 { margin: 0; display: flex; align-items: baseline; gap: .4em; white-space: nowrap; }
[data-gathered] h3 > [data-words] { align-self: center; pointer-events: auto; -webkit-text-stroke-width: 4px; }
[data-gathered] h3 b { font-size: 1.9em; line-height: 1; font-weight: inherit; font-variant-numeric: tabular-nums; display: inline-block; }
[data-gathered] [data-deck-card] { position: relative; display: block; width: 100%; }
[data-gathered] [data-deck-card] > button { display: block; width: 100%; height: 100%; padding: 0; border: none; background: none; min-width: 0; min-height: 0; color: inherit; text-transform: none; letter-spacing: normal; outline: none; text-align: left; box-shadow: none; }
[inert] [data-gathered] [data-deck-card] > button { opacity: 1; }
[data-gathered] [data-figure] { position: relative; display: block; pointer-events: none; }
[data-gathered] [data-lifts] { display: block; transition: transform 170ms cubic-bezier(.3,1.5,.5,1); }
[data-gathered] [data-up] [data-lifts] { transform: translateY(-3px) scale(1.12); }
[data-gathered] [data-paper] { display: block; box-sizing: border-box; background: var(--paper); color: var(--on-paper); border: 3px solid var(--ink); border-radius: 12px; font-family: var(--font-card); transition: box-shadow 120ms; }
[data-gathered] [data-up] [data-paper], [data-gathered] [data-deck-card] > button:focus-visible [data-paper] { box-shadow: 0 0 0 3px var(--game-lit); }
[data-gathered] [data-moves] > button:active [data-lifts] { transform: scale(1.02); transition-duration: 60ms; }
[data-gathered] [data-marks] { display: flex; align-items: center; justify-content: center; gap: 3px; }
[data-gathered] [data-marks] [data-cost] > span { flex-direction: row !important; }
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
[data-gathered="alive"] .gathered-word { animation: gathered-word var(--ms) backwards; }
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
  /** Those who are there and are not counted: after the others, under a line. */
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
  /** The button of one of hers, round what is seen of it. */
  readonly press: (c: CardView, side: Side, seen: ReactNode) => ReactNode;
  /** What stands in the place of its words for a moment: why it cannot be moved. */
  readonly instead?: (c: CardView) => string | null;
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
  const { phone, cells } = lay;
  const l = LAY[phone ? "phone" : "desk"];
  const one = (s: Side, k: Kind, w: number): ReactNode => <Those key={k.key} of={k} side={s} w={w} figure={cells.figure} phone={phone} act={act} up={!phone && k === kind} press={props.press} instead={props.instead} points={points} leaves={leaves} />;
  const side = (s: Side, where: "left" | "right"): ReactNode => {
    const room = lay.rooms[where], place = lay[where];
    const apart = s.apart ?? [];
    return (
      <section key={where} aria-label={s.head}>
        <div data-row={s.name} data-zone={s.zone} {...(s.drop === undefined ? {} : { "data-drop": s.drop })} {...(s.lit === true ? { "data-lit": "" } : {})} {...(s.swims ? { "data-swims": "" } : {})} style={at(place)}>
          <List room={{ ...room, x: room.x - place.x }} name={s.name} phone={phone}>
            <div style={{ minHeight: "100%", boxSizing: "border-box", display: "flex", flexWrap: "wrap", gap: `${l.between.y}px ${l.between.x}px`, justifyContent: s.kinds.length === 0 ? "center" : "flex-start", alignItems: s.swims ? "center" : "flex-end", alignContent: s.kinds.length === 0 ? "center" : s.swims ? "flex-start" : "flex-end" }}>
              {s.kinds.map((k) => one(s, k, cells[where]))}
              {s.kinds.length === 0 && s.none !== null && <span className="gathered-word" style={{ fontSize: phone ? 14 : 20 }}>{s.none}</span>}
              {apart.length > 0 && <hr style={{ flex: "0 0 100%", height: 0, margin: `${(l.apart - 2) / 2 - l.between.y}px 0`, border: "none", borderTop: "2px dashed color-mix(in srgb, var(--paper) 60%, transparent)" }} />}
              {apart.map((k) => one(s, k, cells[where]))}
            </div>
          </List>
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

/** The room of a place: it scrolls where they are many, and says so on a desk. Its edge leaves those in it room to lift. */
const EDGE = 8;
function List(props: { readonly room: Rect; readonly name: string; readonly phone: boolean; readonly children: ReactNode }) {
  const { room } = props;
  const list = useRef<HTMLDivElement>(null);
  return (
    <div style={{ ...at({ x: room.x - EDGE, y: room.y - EDGE, w: room.w + 2 * EDGE, h: room.h + 2 * EDGE }), display: "flex", flexDirection: "column" }}>
      <div ref={list} style={{ flex: "1 1 auto", minHeight: 0, boxSizing: "border-box", padding: EDGE, overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain", scrollbarWidth: "none" }}>{props.children}</div>
      {!props.phone && <ScrollMore list={list} name={props.name} bare />}
    </div>
  );
}

/** By how much each of a kind stands out behind the next, in px, and how much smaller two or more are. */
const BEHIND = { x: 12, y: 7, size: 0.86 } as const;

/** Those of one kind in a place, one behind the other, what they cost and are under them and their words beside them. A press on the words is one on the foremost. */
function Those(props: { readonly of: Kind; readonly side: Side; readonly w: number; readonly figure: Cells["figure"]; readonly phone: boolean; readonly act: number; readonly up: boolean; readonly press: Page["press"]; readonly instead: Page["instead"]; readonly points: (uid: number, of: Element, soon: boolean) => void; readonly leaves: () => void }) {
  const { of, side, w, figure: place, phone, act, up } = props;
  const l = LAY[phone ? "phone" : "desk"];
  const { it } = useLater(DRAWINGS);
  const n = of.cards.length;
  const front = of.cards.at(-1)!;
  const face = useMemo(() => faceOf(front, 0), [of]);
  const seed = useMemo(() => [...(front.card as string)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 997, 7), [of]);
  const stoneW = Math.round(place.w * 1.12);
  const stone = useMemo(() => (it === null || side.swims ? null : it.stoneArt(act, stoneW, seed)), [it, act, stoneW, seed, side.swims]);
  const [fw, fh] = n === 1 ? [place.w, place.h] : [Math.round(place.w * BEHIND.size), Math.round(place.h * BEHIND.size)];
  // The foremost stands furthest right and lowest; those behind it share what is left, however many they are.
  const from = (i: number): { readonly left: number; readonly top: number } => {
    const back = n - 1 - i;
    const [x, y] = [Math.min(BEHIND.x, (place.w - fw) / Math.max(1, n - 1) + 2), Math.min(BEHIND.y, (place.h - fh) / Math.max(1, n - 1) + 2)];
    return { left: Math.round(place.w - fw - back * x), top: Math.round(place.h - fh - back * y) };
  };
  const cell = useRef<HTMLDivElement>(null);
  const figure = (c: CardView): ReactNode => (
    <span data-lifts="">
      <span data-hangs="" style={{ display: "block" }}>
        <span data-figure="" data-card-uid={c.uid} data-card-zone={side.name} style={{ width: fw, height: fh }}>
          <Figure card={c.card} w={fw} h={fh} />
        </span>
      </span>
    </span>
  );
  const at: SlotAt = { form: "desk", w };
  const body = face.head?.body ?? null;
  const marks = (
    <span data-marks="" style={phone ? { flex: "none" } : { position: "relative", marginTop: 3, minHeight: 22 }}>
      {costMarks(face, at)}
      {body !== null && bodyTag(body, { borderRadius: 5, padding: "3px 5px", fontSize: 16 })}
    </span>
  );
  const instead = props.instead?.(front) ?? null;
  const name = DECK_WORDS.kind(called(front), n);
  return (
    <div
      ref={cell}
      data-kind={`${side.name} ${of.key}`}
      {...(up ? { "data-up": "" } : {})}
      // A move and not a coming: as one goes over, the next one closes up under a mouse that rests.
      onPointerMove={(e: ReactPointerEvent) => e.pointerType !== "touch" && props.points(front.uid, cell.current!, false)}
      onPointerLeave={props.leaves}
      onFocus={(e: FocusEvent) => props.points(Number((e.target as Element).closest<HTMLElement>("[data-deck-card]")?.dataset["deckCard"] ?? front.uid), cell.current!, true)}
      style={{ position: "relative", width: w, flex: "none", ...vars({ "--beat": `${-(seed * 37) % 2900}ms` }) }}
    >
      {of.cards.slice(0, -1).map((c, i) => (
        <span key={c.uid} style={{ position: "absolute", ...from(i), width: fw, height: fh, zIndex: 1 + i }}>{props.press(c, side, figure(c))}</span>
      ))}
      {props.press(
        front,
        side,
        <span style={{ display: "flex", alignItems: "center", gap: phone ? 4 : 6 }}>
          <span style={{ position: "relative", flex: "none", width: place.w }}>
            {stone !== null && <span aria-hidden="true" style={{ position: "absolute", left: (place.w - stoneW) / 2, top: place.h - 26, width: stoneW, height: 52, background: `url("${stone}") top / 100% auto no-repeat`, pointerEvents: "none" }} />}
            <span style={{ position: "relative", zIndex: n, display: "block", height: place.h }}>
              <span style={{ position: "absolute", ...from(n - 1) }}>{figure(front)}</span>
            </span>
            {!phone && marks}
          </span>
          <span data-paper="" style={{ flex: "1 1 0", minWidth: 0, padding: phone ? "3px 8px 5px" : "4px 10px 7px" }}>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontFamily: "var(--font-display)", fontSize: l.name, lineHeight: 1.2, fontWeight: 700 }}>
              <span data-name="">{name}</span>
              {phone && marks}
            </span>
            <span className="card-text" style={{ display: "block", position: "relative", fontSize: l.words.size, lineHeight: `${l.words.line}px` }}>
              <span style={{ display: "block", ...(instead === null ? {} : { visibility: "hidden" }) }}><RulesText text={face.text} size={l.words.size} tips={false} /></span>
              {instead !== null && <span role="status" style={{ position: "absolute", inset: 0, fontWeight: 700 }}>{instead}</span>}
            </span>
          </span>
        </span>,
      )}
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
