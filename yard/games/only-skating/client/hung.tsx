// What each piece of the Collector's collection (mechanics/line/spots-bosses.ts `a3-collection`) is worth, on the piece
// itself: a label with its kind and all it will cost her while it hangs, the same in red once it has come loose over
// her, and that its kind's points count double where it stands. And the stamp on a card that would bring one down.

import { useRef } from "react";
import { andList, capitalize } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { COLLECTION, DOWN, HAULS, LOOSE, PAST, PIECE, UP, bringsDown, doublesAll, falls, pieceHits, piecePast } from "../mechanics/line/spots-bosses.ts";
import type { Bar, Kind, SpotTrickView } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { PIECES, STANDS_TALL, TALL, WIDE, besideHim, overHer, overScale, pieceIs } from "./hung-at.ts";
import { BOSS_COMES } from "./beats.tsx";
import { Deed } from "./cost.tsx";
import type { Stamp } from "./line.tsx";
import type { FightLayout } from "./shape.tsx";
import { KIND_NAME } from "./line.tsx";
import { UNSURE, wouldCome } from "./num.tsx";
import { COSTS } from "./skin/palette.ts";
import { KIND_INK } from "./skin.tsx";
import { spotOfFight } from "./spots.ts";
import { asked } from "./spot-play.ts";
import type { Numbers } from "./would.ts";

const ID = "hung";
/** A label is off its piece while that moves (skin/cutouts/hung.ts, `HOLD.trick` ms), and on it again where it stops. */
const ARRIVES = "hung-arrives var(--way) linear calc(var(--way) * 4) backwards";
/** His name comes in over the pieces (boss-name.tsx), and what they hit for stands on them once it has gone. */
const NAMED = `hung-arrives var(--way) linear ${BOSS_COMES.there + BOSS_COMES.comes + BOSS_COMES.stands + BOSS_COMES.goes}ms backwards`;
/** What one more piece would add to his hit (`harder`), and what of her health it would take past her Block (`costs`), as the sign says it while one hangs: the row's own marks. */
const addsOf = (trick: Pick<SpotTrickView, "sign">, does: "harder" | "costs"): number => Number((trick.sign.marks.find((m) => m.does === does)?.n ?? "0").replace(/^\D/, ""));

/** Whether his collection hangs over this fight: its pieces are over her head and across the pool, where a place's own things are nowhere else, so what else stands there makes room (fight.tsx). */
export const hangsHere = (trick: Pick<SpotTrickView, "key"> | null): boolean => trick !== null && spotOfFight(trick.key) === ID;

/** How high a piece's label is, in px of the page as drawn and on a phone. */
const LABEL = { desk: 36, phone: 18 } as const;
/** Where the foot of a piece is that hangs over the pool, as shares of the stage. */
const footOf = (k: Kind, l: Pick<FightLayout, "stage" | "foes">): { readonly x: number; readonly y: number } => (({ hangs, size }) => ({ x: hangs.x, y: hangs.y + TALL * size }))(pieceIs(k, l.stage.w / l.stage.h, +besideHim(l)));
/** How far down a phone's page the pieces that hang reach with their labels, or 0 where none does: a line is said under them. */
export function hungFoot(trick: SpotTrickView, l: Pick<FightLayout, "stage" | "foes">): number {
  const { stage } = l, up = spotOfFight(trick.key) === ID ? KINDS.filter((_, i) => (trick.on[i] ?? UP) === UP) : [];
  return Math.max(0, ...up.map((k) => Math.round(stage.y + footOf(k, l).y * stage.h) + LABEL.phone));
}

/** How far across the page the pieces that hang over her reach with their labels, or 0 with none there. */
export const looseEnd = (trick: SpotTrickView | null, stage: Rect): number =>
  trick !== null && hangsHere(trick) && trick.on.includes(LOOSE) ? Math.round(stage.x + PIECES.flip.over * stage.w) + LABEL.phone * 2 : 0;

/** The stamp on a card whose symbols would bring pieces down: what they hit her for, as each has it written on it, and in its words how much of that is past her Block and what it buys. */
export function dropsStamp(trick: SpotTrickView | null, symbols: Readonly<Partial<Bar>>): Stamp | null {
  if (trick === null || spotOfFight(trick.key) !== ID) return null;
  const kinds = bringsDown(trick.on, symbols);
  if (kinds.length === 0) return null;
  const [n, past] = [kinds.length * addsOf(trick, "harder"), kinds.length * addsOf(trick, "costs")];
  return { glyph: "hit", says: `+${n + past}`, line: `It brings the ${andList(kinds.map((k) => PIECE[k]))} down on you ${falls(n + past, past, ...kinds)}` };
}

/** The labels, one to a piece. `then`: the place with the card looked at played; `paid`: what the place did last; `named`: his name stands over them now. */
export function Hung(props: { readonly trick: SpotTrickView; readonly then: Numbers["spot"] | undefined; readonly l: Pick<FightLayout, "stage" | "foes">; readonly paid: { readonly thing: string | null } | null; readonly named?: boolean; readonly hard: boolean; readonly phone?: boolean }) {
  const { trick, l } = props;
  if (spotOfFight(trick.key) !== ID) return null;
  // As the first comes down none of them hangs over her any more, and as he has those in the pool hauled up none stands where it was.
  const n = pieceHits(props.hard), then = props.then?.on, moves = props.paid?.thing ?? "", fall = moves.startsWith("fall-") || moves === PAST, went = asked.get(HAULS), hauled = moves === HAULS || (went !== undefined && "to" in went);
  return (
    // One box about them all: it goes out as the fight ends (last.tsx `GOING`), which a label that has come in by itself would not.
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <style>{"@keyframes hung-arrives { from { opacity: 0; } }"}</style>
      {KINDS.map((k, i) => {
        const now = trick.on[i] ?? UP;
        if ((now === LOOSE && fall) || (now === DOWN && hauled)) return null;
        return <Label key={`${k}${now}`} kind={k} n={n} past={piecePast(props.hard)} now={now} comes={now === UP && then !== undefined && then !== UNSURE && then[i] === LOOSE} l={l} named={props.named === true} phone={props.phone === true} />;
      })}
    </div>
  );
}

function Label(props: { readonly kind: Kind; readonly n: number; readonly past: number; readonly now: number; readonly comes: boolean; readonly l: Pick<FightLayout, "stage" | "foes">; readonly named: boolean; readonly phone: boolean }) {
  const { kind, n, now, comes, l, phone: p } = props, { stage } = l, is = pieceIs(kind, stage.w / stage.h, +besideHim(l));
  const to = now === UP ? footOf(kind, l) : now === DOWN ? { x: is.stands, y: is.floor - STANDS_TALL * is.stood } : { x: PIECES[kind].over, y: overHer(stage.w / stage.h) };
  const many = PIECE[kind].endsWith("s"), words = now === UP ? `Your first ${KIND_NAME[kind].one} brings ${many ? "them" : "it"} down on you ${falls(n, props.past, kind)}` : now === DOWN ? `${capitalize(doublesAll(kind))}.` : `${many ? "They come" : "It comes"} down on you ${falls(n, props.past, kind)}`;
  const label = useRef<HTMLSpanElement>(null), says = { title: `The ${PIECE[kind]}`, line: words };
  const tip = useTip(says, { focusable: false }), itself = useTip(says, { focusable: false, anchor: () => label.current });
  // Where the piece itself is drawn: over its label, or under it once it stands in the pool. It says what the label says.
  const size = now === UP ? is.size : now === DOWN ? is.stood : overScale(stage.w / stage.h), high = (now === DOWN ? STANDS_TALL : TALL) * size;
  // His splash has the piece's hit in it already (cost.tsx): red on the piece says that it is one of those it is made of.
  const red = (now !== UP && now !== DOWN) || comes, down = now === DOWN;
  return (
    <>
    <span {...itself} data-hung-piece={kind} style={at({ x: Math.round(stage.x + to.x * stage.w - (WIDE * size * stage.h) / 2), y: Math.round(stage.y + (now === DOWN ? to.y : to.y - high) * stage.h), w: Math.round(WIDE * size * stage.h), h: Math.round(high * stage.h) }, { pointerEvents: "auto" })} />
    <span ref={label} {...tip} data-hung={kind} data-hung-is={now === UP ? "up" : down ? "down" : "loose"} style={{ position: "absolute", left: Math.round(stage.x + to.x * stage.w), top: Math.round(stage.y + to.y * stage.h), transform: `translate(-50%, ${down ? "-100%" : "0"})`, display: "inline-flex", zIndex: "var(--z-live)", pointerEvents: "auto", animation: comes ? wouldCome().animation : now !== UP ? ARRIVES : props.named ? NAMED : undefined }}>
      <Deed h={p ? LABEL.phone : LABEL.desk} {...(red ? { on: COSTS.theirs } : down ? { rim: COSTS.times } : {})}>
        <Glyph name={kind} style={{ width: "1em", height: "1em", color: red ? undefined : KIND_INK[kind] }} />
        {down ? `×${COLLECTION.counts}` : n}
      </Deed>
    </span>
    </>
  );
}
