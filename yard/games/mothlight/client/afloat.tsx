// The hand on the water: the cards of a fight float in the light of Pip's lantern. What can be paid for rides high in it;
// what cannot has sunk into the dark, its cost and its name still over the water (skin/hand.ts has the look and the moves,
// skin/hand-art.ts the drawings). The energy burns in a dish beside them, a flame for each, and a card takes its flames.

import type { CSSProperties } from "react";
import { useInsertionEffect, useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { PlayedCard, Stand } from "./flight.tsx";
import { useDrop } from "./flight.tsx";
import { BOARD, DISH, boardUrl, dishUrl, flameUrl, lampUrl } from "./skin/hand-art.ts";

type Point = { readonly x: number; readonly y: number };
type Vars = CSSProperties & Readonly<Record<`--${string}`, string | number>>;

/** A card of the hand as the water has it. */
export type Afloat = { readonly uid: number; readonly lit: boolean };

/** How far a card that cannot be paid for has sunk, in the design's px. */
export const SINKS = { desk: 82, phone: 28 } as const;
/** How far a phone's cards stand in the water. */
export const WET = 10;
/** From one card's going to the next's. */
const APART = 60;

/** Where the cards stand once the dark ones have sunk: a play is sent from there. */
export const sunkTo = <S extends Rect>(spots: readonly S[], cards: readonly Afloat[], by: number): readonly S[] => spots.map((s, i) => (cards[i]?.lit === false ? { ...s, y: s.y + by } : s));

/**
 * When each card that turns goes, in ms: the light leaves the farthest from the lantern first, and comes back to the
 * nearest first.
 */
export function turns(was: ReadonlyMap<number, boolean>, cards: readonly Afloat[]): ReadonlyMap<number, number> {
  const go = (lit: boolean): number[] => cards.flatMap((c) => (c.lit === lit && was.get(c.uid) === !lit ? [c.uid] : []));
  return new Map([go(false).reverse(), go(true)].flatMap((uids) => uids.map((uid, i) => [uid, i * APART] as const)));
}

/** One stroke of light on the water: a lens as wide as `w`. */
const stroke = (x: number, y: number, w: number, h: number): string => `M${x - w / 2} ${y}Q${x} ${y - h} ${x + w / 2} ${y}Q${x} ${y + h} ${x - w / 2} ${y}Z`;
const wave = (n: number): number => Math.abs((Math.sin(n * 12.9898) * 43758.5453) % 1);

/** The lantern's light as the ripples break it, from under Pip out over the near water. */
function lampLight(lamp: Point, top: number, page: { readonly w: number; readonly h: number }, u: number): readonly { readonly d: string; readonly by: number }[] {
  const out: { d: string; by: number }[] = [], tall = page.h - top;
  for (let i = 0; i < 46; i++) {
    const near = (i + wave(i)) / 46, y = top + near * tall;
    const away = (wave(i + 71) ** 1.5) * (wave(i + 7) < 0.3 ? -260 * u : page.w * 0.56) * (0.35 + near * 0.8);
    const w = (46 + near * 130) * (0.55 + wave(i + 31)) * u;
    const by = Math.max(0, 1 - Math.abs(away) / (page.w * 0.55)) ** 1.4 * (0.28 + 0.36 * wave(i + 5));
    out.push({ d: stroke(lamp.x + away, y, w, (1.6 + near * 2.4) * u), by });
  }
  return out;
}

/**
 * The near water under the hand: the lantern's light on it, what each lit card throws there, and the streak from the last
 * flame to the wick it will light (`reach`). It also sets each card's turn to sink or rise, before the hand is painted.
 */
export function NearWater({ cards, spots, row, top, line, lamp, page, reach, u = 1 }: { readonly cards: readonly Afloat[]; readonly spots: readonly Rect[]; readonly row: Rect; readonly top: number; readonly line: number; readonly lamp: Point; readonly page: { readonly w: number; readonly h: number }; readonly reach: { readonly from: number; readonly to: number; readonly on: boolean } | null; readonly u?: number }) {
  const was = useRef<ReadonlyMap<number, boolean>>(new Map()), box = useRef<HTMLDivElement>(null);
  // Before any layout effect: the first of the page's that measures something would start all the cards at once.
  useInsertionEffect(() => {
    const late = turns(was.current, cards);
    was.current = new Map(cards.map((c) => [c.uid, c.lit]));
    if (late.size === 0) return;
    const els = [...(box.current?.parentElement?.querySelectorAll<HTMLElement>("[data-float]") ?? []), ...(box.current?.parentElement?.querySelectorAll<HTMLElement>("[data-hand-card]") ?? [])];
    const turned = els.filter((el) => late.has(Number(el.dataset["float"] ?? el.dataset["handCard"])));
    for (const el of turned) el.style.setProperty("--late", `${late.get(Number(el.dataset["float"] ?? el.dataset["handCard"]))}ms`);
    const done = (): void => turned.forEach((el) => el.style.removeProperty("--late"));
    const over = setTimeout(done, 260 + APART * late.size);
    return () => { clearTimeout(over); done(); };
  }, [cards.map((c) => `${c.uid}${c.lit}`).join()]);
  const lights = lampLight(lamp, top, page, u);
  return (
    <div ref={box} className="near-water" aria-hidden="true">
      <svg width={page.w} height={page.h - top} viewBox={`0 ${top} ${page.w} ${page.h - top}`} style={{ position: "absolute", left: 0, top }}>
        {lights.map(({ d, by }, i) => <path key={i} d={d} className="lamp-light" style={{ opacity: by }} />)}
      </svg>
      {reach !== null && (
        <svg className="wick-reach" data-on={reach.on ? "" : undefined} width={page.w} height={page.h - line} viewBox={`0 ${line} ${page.w} ${page.h - line}`} style={{ top: line }}>
          {Array.from({ length: 34 }, (_, i) => {
            const t = (i + wave(i + 90) * 0.9) / 34, low = wave(i + 40);
            return <path key={i} d={stroke(reach.from + (reach.to - reach.from) * t, line + (9 + low * 20) * u, (60 + wave(i + 12) * 120) * u, (3 + low * 2.4) * u)} opacity={0.5 + 0.45 * Math.abs(2 * t - 1) ** 1.5} />;
          })}
        </svg>
      )}
      {cards.map((c, i) => {
        const s = spots[i];
        if (s === undefined) return null;
        const far = Math.min(1, Math.abs(row.x + s.x + s.w / 2 - lamp.x) / (page.w * 0.72));
        return (
          <i key={c.uid} data-float={c.uid} data-dark={c.lit ? undefined : ""} className="card-light" style={{ left: 0, top: line, width: s.w, height: page.h - line, translate: `${row.x + s.x}px 0`, "--far": far } as Vars}>
            <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
              {[0, 1, 2, 3, 4].map((k) => <path key={k} d={stroke(50 + (wave(c.uid * 7 + k) - 0.5) * 16, 5 + k * 7.4, 104 - k * 9 - wave(c.uid + k * 3) * 26, 3 - k * 0.24)} opacity={1 - k * 0.17} />)}
            </svg>
          </i>
        );
      })}
    </div>
  );
}

/** The water in front of the cards: the line it stands to on each of them. `read`: the card that is up out of it. */
export function WaterLine({ cards, spots, row, line, read, u = 1 }: { readonly cards: readonly Afloat[]; readonly spots: readonly Rect[]; readonly row: Rect; readonly line: number; readonly read: number | null; readonly u?: number }) {
  return (
    <div className="water-line" aria-hidden="true">
      {cards.map((c, i) => {
        const s = spots[i];
        if (s === undefined) return null;
        return (
          <i key={c.uid} data-float={c.uid} data-dark={c.lit ? undefined : ""} data-off={read === c.uid ? "" : undefined} style={{ left: -8 * u, top: line - 7 * u, width: s.w + 16 * u, height: 14 * u, translate: `${row.x + s.x}px 0` }}>
            <svg width="100%" height="100%" viewBox="0 0 100 14" preserveAspectRatio="none">
              <path className="lip" d="M0 8C5 4 9 6 14 6.5C24 7.5 30 5 40 5.8C52 6.8 58 8 70 6.4C80 5 88 7.4 100 7L97 9.4C86 10.4 78 8 68 9.2C56 10.4 50 9 40 8.4C28 7.8 22 10.4 12 9.4C7 9 4 10 0 8Z" />
              <path className="lip-2" d="M8 12C22 10.6 34 12.8 48 12C62 11.2 76 13 92 11.6L88 13C74 14 60 12.6 48 13.4C34 14 20 12.4 8 12Z" />
            </svg>
          </i>
        );
      })}
    </div>
  );
}

/** Where each flame stands in the oil, off its middle, and how tall: as wicks stand that nobody set in a row. */
const SEATS: readonly (readonly (readonly [x: number, y: number, tall: number])[])[] = [
  [],
  [[0, 3, 1]],
  [[-19, 1, 0.94], [18, 5, 1]],
  [[-31, 1, 0.88], [1, 6, 1], [31, 0, 0.84]],
  [[-34, 2, 0.84], [12, -3, 0.76], [-10, 6, 0.96], [33, 3, 0.88]],
  [[-37, 1, 0.76], [-1, -4, 0.72], [-20, 6, 0.9], [18, 6, 0.94], [37, 0, 0.74]],
  [[-38, 1, 0.72], [-14, -4, 0.68], [13, -4, 0.7], [-25, 6, 0.86], [2, 7, 0.92], [29, 5, 0.84]],
  [[-39, 0, 0.68], [-16, -5, 0.64], [9, -5, 0.66], [38, -1, 0.68], [-27, 6, 0.8], [-3, 7, 0.88], [21, 6, 0.82]],
];
const TALL = 50;

type Spark = { readonly n: number; readonly i: number; readonly x: number; readonly y: number; readonly tall: number; readonly to: Point };

/**
 * The turn's energy: a flame for each, in a dish of oil, and its number on the dish. `last`: so many are left that the
 * turn's end lights the wick. `asks`: what the card pointed at would burn. `short`: it asks for more than there is.
 */
export function Dish(props: { readonly n: number | null; readonly at: Rect; readonly last: boolean; readonly asks: number; readonly short: boolean; readonly played: PlayedCard | null; readonly stands: ReadonlyMap<number, Stand>; readonly pace: number }) {
  const { n, at, last, asks, pace } = props, k = at.w / DISH.w, u = at.w / 122, number = Math.max(32, 54 * u);
  const seats = SEATS[Math.min(n ?? 0, SEATS.length - 1)]!;
  const had = useRef(n), stood = useRef(new Map<number, Rect>()), made = useRef(0), box = useRef<HTMLDivElement>(null);
  const [sparks, set] = useState<readonly Spark[]>([]);
  const dropped = useDrop(), tip = useTip({ title: "Energy", line: "Pays for the cards you play this turn." });
  const foot = { x: DISH.oil.x * k, y: at.h - (DISH.h - DISH.oil.y) * k };
  useLayoutEffect(() => {
    const spent = (had.current ?? 0) - (n ?? 0), card = props.played === null ? undefined : stood.current.get(props.played.uid);
    if (spent > 0 && n !== null && card !== undefined && pace > 0) {
      const drop = dropped(), o = designRect(box.current), to = drop ?? { x: card.x + card.w / 2, y: card.y + card.h * 0.4 };
      const from = SEATS[Math.min(had.current ?? 0, SEATS.length - 1)]!.slice(-spent);
      set((all) => [...all, ...from.map(([x, y, tall], i) => ({ n: ++made.current, i, x: foot.x + x * u, y: foot.y + y * u, tall: tall * TALL * u, to: { x: to.x - o.x, y: to.y - o.y } }))].slice(-12));
    }
    had.current = n;
    for (const [uid, s] of props.stands) stood.current.set(uid, s.at);
  });
  return (
    <div {...tip} ref={box} role="img" aria-label={`Energy ${n ?? ""}`} className="dish" data-lit={(n ?? 0) > 0 ? "" : undefined} data-last={last ? "" : undefined} data-short={props.short ? "" : undefined} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h }}>
      <i className="dish-glow" />
      {last && <i className="dish-halo" style={{ left: foot.x, top: foot.y - TALL * u * 0.7 }} />}
      <img className="dish-cold" src={dishUrl(false)} alt="" draggable={false} style={{ height: DISH.h * k }} />
      <img className="dish-warm" src={dishUrl(true)} alt="" draggable={false} style={{ height: DISH.h * k }} />
      {(n ?? 0) === 0 && n !== null && <svg className="dish-smoke" viewBox="0 0 20 60" style={{ left: foot.x - 10 * u, top: foot.y - 54 * u, width: 20 * u, height: 58 * u }}><path d="M10 60C2 48 16 40 9 28C4 18 13 12 9 2" /></svg>}
      {[...seats.entries()].sort(([, a], [, b]) => a[1] - b[1]).map(([i, [x, y, t]]) => {
        const size = TALL * u;
        return <span key={i} className="dish-flame" data-asked={i >= seats.length - asks ? "" : undefined} style={{ left: foot.x - size * 0.3, top: foot.y - size, width: size * 0.6, height: size, translate: `${x * u}px ${y * u}px`, "--tall": last && seats.length === 1 ? 1.22 : t, "--i": i, "--t": `${(1.7 + wave(i + 3) * 1.1).toFixed(2)}s` } as Vars}><img src={flameUrl(last)} alt="" draggable={false} /></span>;
      })}
      <span className="display" data-value-of="energy" style={{ top: at.h - (DISH.h - 120) * k - 0.58 * number, fontSize: number }}>{n ?? ""}</span>
      {sparks.map((s) => <Flying key={s.n} {...s} pace={pace} onOver={() => set((all) => all.filter((x) => x.n !== s.n))} />)}
    </div>
  );
}

const FLIES_MS = 250;
/** A flame on its way to the card that burns it. */
function Flying({ i, x, y, tall, to, pace, onOver }: Spark & { readonly pace: number; readonly onOver: () => void }) {
  const el = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (el.current === null || typeof el.current.animate !== "function") return onOver();
    const dx = to.x - x, dy = to.y - y + tall / 2, up = Math.min(-26, dy * 0.4 - 34);
    const run = el.current.animate(
      [
        { translate: "0 0", scale: 1, rotate: "0deg", opacity: 1, easing: "cubic-bezier(0.4, 0, 0.7, 0.8)" },
        { translate: `${dx * 0.42}px ${up}px`, scale: 0.95, rotate: `${dx > 0 ? 38 : -38}deg`, opacity: 1, offset: 0.5, easing: "cubic-bezier(0.3, 0.4, 0.6, 1)" },
        { translate: `${dx}px ${dy}px`, scale: 0.6, rotate: `${dx > 0 ? 70 : -70}deg`, opacity: 0.6 },
      ],
      { duration: FLIES_MS * pace, delay: i * 45 * pace, fill: "both" },
    );
    let over = false;
    void run.finished.then(() => { if (!over) onOver(); }, () => {});
    return () => { over = true; };
  }, []);
  return <i ref={el} className="spent-flame" style={{ left: x - tall * 0.3, top: y - tall, width: tall * 0.6, height: tall }}><img src={flameUrl(false)} alt="" draggable={false} /></i>;
}

/** What the end of the turn stands on: a name board on its posts, and the lamp whose wick the last flame lights (null: no lamp). */
export function EndBoard({ lit }: { readonly lit: boolean | null }) {
  return (
    <span className="end-board" aria-hidden="true">
      <img className="board" src={boardUrl()} alt="" draggable={false} width={BOARD.w} height={BOARD.h} />
      {lit !== null && (
        <>
          <i className="lamp-glow" data-on={lit ? "" : undefined} />
          <img className="lamp" src={lampUrl(false)} alt="" draggable={false} />
          <img className="lamp" data-lamp-lit="" data-on={lit ? "" : undefined} src={lampUrl(true)} alt="" draggable={false} />
        </>
      )}
    </span>
  );
}
