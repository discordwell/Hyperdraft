// The rail his hand hangs on and the pegs that hold it there, until the fight is over (hang.ts says how it hangs, and why).

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useSnap, useStore } from "../../../packages/shell/src/app/context.tsx";
import { useInputKind } from "../../../packages/shell/src/app/input.ts";
import type { Clock, Send } from "../../../packages/shell/src/game.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { TAKES_CLICKS } from "../../../packages/shell/src/ui/Tip.tsx";
import { run, useMoves } from "./door.tsx";
import { DESK, LETS_GO, SWING, onKnock, swingAt, tiltOf } from "./hang.ts";
import type { Shape } from "./shape.tsx";
import { FLOOR_AFTER } from "./skin/acts.ts";
import { PALETTE } from "./skin.tsx";

/** On what hangs at rest: a card pointed at or picked stands straight, in front, and does not swing. */
export const HANGS = "data-hangs";
/** On the one that stands on Mr. Deeds' tray at rest (deeds.tsx): it hangs on nothing. */
export const STANDS_ON = "data-stands-on-tray";

/** How rare a card is waits until it is pointed at: white tags beside grey ones were read as cards that can be played and cards that cannot (a first look, 2026-12-23). */
export const HUNG_CSS = `[${HANGS}] [data-rarity-mark], [${STANDS_ON}] [data-rarity-mark] { visibility: hidden; }`;

/** The lowest rail of his cage across the picture, `h` high about the band's edge. */
export function Rail(props: { readonly w: number; readonly h: number }) {
  const { w, h } = props;
  return (
    <span {...{ [ATTR.dress]: "item" }} data-rail="" aria-hidden="true" style={{ position: "absolute", left: 0, top: -h / 2, width: w, height: h, pointerEvents: "none", boxSizing: "border-box", borderTop: `2px solid ${PALETTE.ink}`, borderBottom: `2px solid ${PALETTE.ink}`, background: `linear-gradient(${PALETTE.paper}, ${PALETTE.steel} 30%, ${PALETTE.steelDark} 85%, ${PALETTE.concrete})` }}>
    </span>
  );
}

/**
 * The peg a snapshot hangs by, as on a line: over the rail and on the snapshot's edge, `bite` of it over the card. In his
 * pink where the card can be played, in bare steel where it cannot.
 */
export function Peg(props: { readonly plays: boolean; readonly w: number; readonly drop: number; readonly bite: number; readonly wide?: number }) {
  const h = props.drop + props.bite;
  const wide = props.wide ?? 15;
  return (
    <svg data-peg={props.plays ? "plays" : "waits"} aria-hidden="true" width={wide} height={h} viewBox={`0 0 ${wide} ${h}`} style={{ position: "absolute", left: props.w / 2 - wide / 2, top: -props.drop, pointerEvents: "none", overflow: "visible" }}>
      <rect x="1" y="1" width={wide - 2} height={h - 2} rx="3" style={{ fill: props.plays ? PALETTE.chalk : PALETTE.steelDark, stroke: PALETTE.ink }} strokeWidth="2" />
      <path d={`M${wide / 2} 3V${h - 3}`} style={{ stroke: PALETTE.ink }} strokeWidth="1.5" />
      <path d={`M1 ${h * 0.42}H${wide - 1}`} style={{ stroke: props.plays ? PALETTE.paper : PALETTE.steel }} strokeWidth="3" />
    </svg>
  );
}

/** A snapshot on its peg: white to its edge, small round corners, at its own small angle. No shadow: the darkest ink is lighter than the band, and glowed round it. */
export const hangs = (uid: number, w: number): CSSProperties => ({ ...SNAPSHOT, transform: `rotate(${tiltOf(uid, w).toFixed(2)}deg)` });
/** One that others lie over hangs straight, so that the same of each is in sight; it swings about the peg over that. */
export const liesUnder = (inSight: number): CSSProperties => ({ ...SNAPSHOT, transformOrigin: `${inSight / 2}px 0` });
/** The card that is up: in his hand with its peg, straight, whole and `by` as large, its top at `y`. */
export const heldUp = (by: number, y: number): CSSProperties => ({ ...SNAPSHOT, transformOrigin: "0 0", transform: `translateY(${y}px) scale(${by})` });
const SNAPSHOT = { "--radius-card": "4px", borderRadius: 4, transformOrigin: "50% 0" } as CSSProperties;

/** What hangs in `on` swings with the cage, a little and once; with reduced motion it hangs still. */
export function useSwings(on: RefObject<HTMLElement | null>): void {
  const store = useStore();
  const moves = useMoves();
  useEffect(() => {
    if (!moves) return;
    let stop = (): void => {};
    const off = onKnock((by) => {
      stop();
      const cards = [...(on.current?.querySelectorAll<HTMLElement>(`[${HANGS}]`) ?? [])];
      const turn = (ms: number): boolean => {
        // Each a little behind the one at its left, as the knock runs along the rail.
        cards.forEach((el, i) => (el.style.rotate = ms >= SWING.ms + 12 * i || !el.hasAttribute(HANGS) ? "" : `${swingAt(ms - 12 * i, by).toFixed(3)}deg`));
        return ms < SWING.ms + 12 * cards.length;
      };
      const halt = run(store.clock, turn);
      stop = () => {
        halt();
        turn(Infinity);
      };
    });
    return () => {
      off();
      stop();
    };
  }, [store, moves, on]);
}

/** One piece of the page on its way out of the picture: how far that is, from when, and how long it falls. */
type Drop = { readonly el: HTMLElement; readonly far: number; readonly from: number; readonly ms: number };

/** A piece's fall, added to where it is put by its own style and by the stage, which takes a plate along with its figure. */
const drops = ({ el, far, from, ms }: Drop): Animation =>
  el.animate([{ transform: "translateY(0)" }, { transform: `translateY(${far}px)` }], { delay: from, duration: ms, easing: "cubic-bezier(.33, 0, .67, .33)", fill: "forwards", composite: "add" });

/** Plays them by the page's clock, a ms at Normal in `pace`. Answers how to put everything back. */
function plays(moves: readonly Animation[], clock: Clock, pace: number): () => void {
  const over = Math.max(0, ...moves.map((m) => Number(m.effect?.getComputedTiming().endTime ?? 0)));
  for (const move of moves) move.pause();
  const stop = run(clock, (since) => {
    const ms = Math.min(over, since / pace);
    for (const move of moves) move.currentTime = ms;
    return ms < over;
  });
  return () => {
    stop();
    for (const move of moves) move.cancel();
  };
}

/** Where a piece's box begins, and where what it draws begins: what a cage pays stands over its plate, and the fan of cards over its number. */
const boxFrom = (el: Element): number => el.getBoundingClientRect().top;
const drawnFrom = (el: Element): number => Math.min(boxFrom(el), ...[...el.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().height > 0).map(boxFrom));

/** What `page` has of these pieces, from the left, none of them in another; each with how far it is from there out of the picture. */
function piecesOf(page: HTMLElement, pieces: string, from = boxFrom): readonly Pick<Drop, "el" | "far">[] {
  const app = page.closest<HTMLElement>('[data-region="app"]');
  if (app === null) return [];
  const foot = app.getBoundingClientRect(), scale = foot.width / app.offsetWidth;
  return [...page.querySelectorAll<HTMLElement>(pieces)]
    .filter((el) => el.parentElement?.closest(pieces) == null)
    .map((el) => ({ el, at: el.getBoundingClientRect() }))
    .sort((a, b) => a.at.left - b.at.left)
    .map(({ el }) => ({ el, far: (foot.bottom - from(el)) / scale + 10 }));
}

/** The rail and all that hangs on it or lies under it, and what stands on the picture for the fight alone: each thing's plate and sign, and his counts. */
const DESK_PIECES = `[data-region="band"], [data-rail], [${HANGS}], [data-next-card], [data-zone], [data-control="undo"], [data-region="ends"]`;
const PLATES = '.plate, [data-plate-of], [data-intent-of], [data-region="cage-counts"], [data-region="dares"], [data-step], [data-one-hand], [data-offer-fan]';
/** What the page a lost run comes to has too: his health. */
const STAYS = '[data-battery], [data-region="run-bar"]';

/** He hits the floor, and the whole of his desk comes down with him. */
function comesDown(page: HTMLElement, clock: Clock, pace: number): () => void {
  const from = FLOOR_AFTER + DESK.after, desk = piecesOf(page, DESK_PIECES);
  // The rail falls with what hangs on it, so they go one way in one time.
  const far = Math.max(0, ...desk.map((d) => d.far));
  const plates = piecesOf(page, PLATES, drawnFrom).filter((d) => d.el.closest(`${DESK_PIECES}, ${STAYS}`) === null);
  return plays([...desk.map((d) => drops({ ...d, far, from, ms: DESK.falls })), ...plates.map((d, i) => drops({ ...d, from: from + DESK.each * i, ms: DESK.plates }))], clock, pace);
}

/** What goes with his hand: the piles, what was played, UNDO and the ends of the turn. What the run keeps, his money and his deck, stays where it is. */
const TABLE_PIECES = `[${HANGS}], [data-next-card], [data-zone="draw"], [data-zone="discard"], [data-zone="exhausted"], [data-zone="played"], [data-control="undo"], [data-region="ends"]`;

/** The pegs open, and what hung there falls out of the picture one after the other, and the rest of the table with it. */
function letsGo(page: HTMLElement, clock: Clock, pace: number): () => void {
  const pegs = [...page.querySelectorAll<SVGElement>('[data-zone="hand"] [data-peg]')];
  return plays([...pegs.map((peg) => peg.animate([{ scale: "1 1" }, { scale: "1.5 1" }, { scale: "1 1" }], { duration: LETS_GO.opens })), ...piecesOf(page, TABLE_PIECES).map((d, i) => drops({ ...d, from: LETS_GO.each * i, ms: LETS_GO.falls }))], clock, pace);
}

/** How a fight is over while its page still stands: he has `fell`, or the door that wins it has slammed. */
type Over = "fell" | "won";

/**
 * A fight's page. Under the blow that ends the run his desk comes down as he hits the floor, so that the picture stands
 * there bare when it stops (rewind.tsx). A press from that blow on ends the film: its tape does not run back. Regression
 * (filmed on a Mac, 2026-12-23): the hand and the desk were gone in one cut, under the sound of something falling with
 * nothing falling.
 *
 * From the blow that wins it the pegs let his hand go, the ends of the turn fall with it, and a press anywhere
 * off the bar hurries his win on (as asked, 2026-12-23). Regression (filmed, 2026-12-23): they hung there dead for the two
 * seconds of his win, and a second press on END TURN did nothing.
 */
export function FightPage(props: { readonly over: Over | null; readonly send: Send<Shape>; readonly children: ReactNode }) {
  const { over, send } = props;
  const store = useStore();
  const moves = useMoves(), { speed } = useSnap().shell.settings;
  const page = useRef<HTMLDivElement>(null);
  // A mouse's click on what only explains itself opens no page over a fight (as asked, 2026-12-24: one on a bear in the cage
  // did). Pointing explains it, a right click holds that open, and the wiki has its sign and its key. A finger's tap is how
  // it points, and opens no page.
  const clicks = useInputKind() === "touch" ? {} : { [TAKES_CLICKS]: "" };
  useLayoutEffect(() => {
    if (over !== "fell") return;
    const ends = (): void => void send({ kind: "local", msg: { t: "tape", at: "first" } });
    for (const e of ["pointerdown", "keydown"] as const) window.addEventListener(e, ends, true);
    return () => {
      for (const e of ["pointerdown", "keydown"] as const) window.removeEventListener(e, ends, true);
    };
  }, [over]);
  useLayoutEffect(() => {
    if (over === null || page.current === null) return;
    const dead = over === "won" ? [...page.current.querySelectorAll<HTMLElement>('[data-zone="hand"], [data-region="ends"]')] : [];
    for (const el of dead) el.inert = true;
    const back = moves ? (over === "won" ? letsGo : comesDown)(page.current, store.clock, speedFactor[speed]) : () => {};
    return () => {
      back();
      for (const el of dead) el.inert = false;
    };
  }, [over]);
  const hurries = (e: { readonly target: EventTarget }): void => {
    if ((e.target as Element).closest('[data-region="run-bar"]') === null) send({ kind: "skip" });
  };
  return (
    <div ref={page} {...clicks} {...(moves ? { "data-ends": "own" } : {})} style={{ display: "contents" }} onClick={over === "won" ? hurries : undefined}>
      {props.children}
    </div>
  );
}
