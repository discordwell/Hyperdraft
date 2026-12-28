// What the things' own rules do, drawn in the room where it happens (2026-12-22): over the figure, at the bars, along an
// aim. Each picture is read from the cage's own view and from the signs of the card held, played on a copy
// (turn.tsx `PlayPreview`), so what is drawn is what the fight does. What stands now is drawn whole; what the card held
// would make is drawn fainter, with his dashed chalk round it. The words stay in the hovers.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import type { CageView, DoorForecast } from "../mechanics/cage/words.ts";
import { TROPHIES } from "../content/relics.ts";
import { TIMES as TOO_MANY_TIMES } from "../mechanics/cage/foes/scp_079.ts";
import { TIMES as CAUGHT_TIMES } from "../mechanics/cage/foes/scp_106.ts";
import { dueTip, keptTip } from "../mechanics/cage/sign-tips.ts";
import { nameList, numberWord } from "../mechanics/cage/words.ts";
import { allOut, EVEN, EVEN_ALL_OUT, LOUDER, settingSays } from "../mechanics/cage/foes/scp_914.ts";
import { BarOff } from "./black-bar.tsx";
import { ZONE, dueOf, handUp, lostBy, spareTo, worksOf, thingFigure } from "./shape.tsx";
import type { Asked, Blow, CageThing, CageTold, CageTurn, FoeSign, MadeSign, PlayPreview, ThingAfter, Works, ByName } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";
import { rod } from "./skin/cage.ts";
import { FOE_LEAD } from "./skin/foe-acts.ts";
import { shotsOf } from "./skin/photo-files.ts";
import { SEAT_SHAPE } from "./seat.ts";
import { Sunk } from "./behind.tsx";
import { HeldSlip, filledBy } from "./slip.tsx";
import { tipOf } from "./who.ts";

/** A thing on the stage: its line's numbers, what the card held would make of it, its figure's box and the foot of its intent; `dial`, the setting a machine stands on, null with its move lost (`dialOf`). */
export type Signed = { readonly x: CageThing; readonly after: ThingAfter | null; readonly box: Rect; readonly head: { readonly x: number; readonly y: number }; readonly dial?: string | null | undefined; /** It stands in the cage by now, as the turn's end is told: what said that it would go in is done. */ readonly in?: boolean; /** It sits on the floor, and what goes by behind it is hidden (seat.ts). */ readonly seated?: true; /** Its move hits him as he ends the turn. */ readonly strikes?: boolean; /** Its kind flies in behind whoever runs in (`Foe.follows`), wherever nothing keeps it. */ readonly follows?: boolean };
export type SignsProps = {
  /** The fight, by its case. */
  readonly kase: string;
  readonly things: readonly Signed[];
  readonly cage: Rect;
  readonly stage: Rect;
  readonly preview: PlayPreview | null;
  /** Whoever steps back into the cage with the card held, each where it stands in its cell (`WhoGoes`). */
  readonly back?: readonly Rect[];
  /** What the card held does whichever thing it goes to (`sureOf`). */
  readonly sure: readonly FoeSign[];
  /** What it would do with each, over none of them yet (`fatesOf`); null over one, and with none picked up. */
  readonly fates: Fates | null;
  /** What the things' rules do as the turn ends (`CageTurn.signs`): with the card held played, whichever thing it goes to, or as the turn stands with none held. */
  readonly ends: readonly FoeSign[];
  /** The same as the turn stands, so that what only the card held would bring is drawn as that. */
  readonly endsNow: readonly FoeSign[];
  /** A card is in the air: what lies over a thing lets the pointer through to it. */
  readonly held?: boolean;
  /** The Site Security whose hand is on the cage's door, by uid (table.tsx `atTheDoor`). */
  readonly atDoor: number | null;
  /** What the door does as the turn stands (`CageView.door`). */
  readonly door: DoorForecast | null;
  /** The bars up and which of them count at the door (`CageView.counted`), the card held played or not; `then`: only the card held makes them so. */
  readonly bars: BarsThen;
  /** His figure's box, and his Block now and as the turn would end. */
  readonly him: Rect;
  readonly block: { readonly now: number; readonly end: number };
  /** The Fright a noise played back gives each thing as the turn ends (`CageTurn.typed`), the card held played or not. */
  readonly typed: Readonly<Record<string, number>>;
  /** What Baby Monitor gives each thing as the turn ends (`doorGivesNow`). */
  readonly doorGives: Readonly<Record<string, number>>;
  /** What Monster in the Vents gives each thing as the turn ends (`aloneNow`). */
  readonly alone: Readonly<Record<string, number>>;
  /** A card of his by uid, small, for the net that holds it; `w` wide with its picture, for a machine's booth; `out`: as it has come out of that. */
  readonly small: (card: number, booth?: { readonly w: number; readonly out?: true }) => Small | null;
  /** What came out of a machine as the turn ends (`CageTold.made`), and the discard pile it goes to; `still` with motion off. */
  readonly made?: CageTold["made"];
  /** What the step has told of the cage so far. */
  readonly told: CageTold | null;
  readonly pile: Rect;
  readonly still: boolean;
  /** Where his voice comes from, and the hand he plays a card with. */
  readonly mouth: Point;
  readonly hand: Point;
  /** The size it is drawn at: 1 on a desk. */
  readonly u?: number;
};
type Point = { readonly x: number; readonly y: number };
type Small = { readonly name: string; readonly drawn: ReactNode; readonly w: number; readonly h: number };

/** The signs every play of a card makes alike, so a card held over no thing yet shows them: his noise is as loud whoever it is aimed at. `of`: those of the play itself, or of the turn's end after it. */
export function sureOf(plays: readonly (PlayPreview | null)[], of: "does" | "signs" = "does"): readonly FoeSign[] {
  const [first, ...rest] = plays.map((p) => (p?.[of] ?? []).map((s) => JSON.stringify(s)));
  return (first ?? []).filter((s) => rest.every((r) => r.includes(s))).map((s) => JSON.parse(s) as FoeSign);
}

/** What the turn's end does with a card held: what every play of it makes alike, and what stands `now` as it stands, where one play of it would leave that (an SCP-1370 he has not aimed at yet still forgets what it has). */
export function endsHeld(plays: readonly (PlayPreview | null)[], now: readonly FoeSign[]): readonly FoeSign[] {
  if (plays.length === 0) return now;
  const sure = sureOf(plays, "signs");
  const same = (a: FoeSign, b: FoeSign): boolean => a.kind === b.kind && a.foe === b.foe;
  return [...sure, ...now.filter((s) => !sure.some((x) => same(x, s)) && plays.some((p) => p?.signs.some((x) => same(x, s)) === true))];
}

const INK = PALETTE.ink;
const place = (r: Rect, more: CSSProperties = {}): CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, ...more });

/** An arm up with its palm open, as wide as 40 of its 56 tall. */
function HandUp(props: { readonly w: number; readonly faint: boolean }) {
  const limbs = (
    <>
      <rect x="13" y="38" width="15" height="24" rx="4" />
      <rect x="8" y="22" width="25" height="22" rx="8" />
      <rect x="8.4" y="6" width="6.4" height="24" rx="3.2" transform="rotate(-9 11.6 28)" />
      <rect x="14.8" y="2.6" width="6.4" height="26" rx="3.2" transform="rotate(-2 18 28)" />
      <rect x="21.2" y="4" width="6.4" height="25" rx="3.2" transform="rotate(5 24.4 28)" />
      <rect x="26.6" y="9" width="6" height="21" rx="3" transform="rotate(13 29.6 28)" />
      <rect x="1.6" y="22" width="6.6" height="18" rx="3.3" transform="rotate(-38 6 38)" />
    </>
  );
  return (
    <svg width={props.w} height={props.w * 1.33} viewBox="-9 -1 48 64" style={{ display: "block", opacity: props.faint ? 0.72 : 1 }} aria-hidden="true">
      <g fill={INK} stroke={INK} strokeWidth="5" strokeLinejoin="round" strokeDasharray={props.faint ? "5 3" : undefined}>{limbs}</g>
      <g fill={PALETTE.lilac}>{limbs}</g>
    </svg>
  );
}

/** A sign with its words on its hover. */
export function Said(props: { readonly tip: TipWords; readonly at: Rect; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={place(props.at, { zIndex: "var(--z-live)", ...props.style })}>
      {props.children}
    </span>
  );
}

/** A paper tag over a thing. */
export function Tag(props: { readonly faint: boolean; readonly u: number; readonly children: ReactNode }) {
  const { u } = props;
  return <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: "0.25em", height: 30 * u, padding: `0 ${10 * u}px`, borderRadius: 4, background: "var(--chip)", color: "var(--on-chip)", border: props.faint ? `2px dashed ${PALETTE.pink}` : `2px solid ${INK}`, fontSize: 18 * u, lineHeight: 1, whiteSpace: "nowrap", transform: "rotate(-2deg)" }}>{props.children}</span>;
}

/** Where a paper tag stands over a thing: over its next move, or beside that where the thing is so tall that the tag would lie on the lines said over the stage. */
export function tagAt(t: Signed, stage: Rect, u: number): Rect {
  const over = { x: t.head.x - 74 * u, y: t.head.y - 78 * u, w: 148 * u, h: 34 * u };
  return over.y >= stage.y + 50 * u ? over : { ...over, x: Math.min(t.head.x + 34 * u, stage.x + stage.w - over.w - 4 * u), y: Math.max(stage.y, t.head.y - 32 * u) };
}

/** What a paper tag over a thing says of when it runs in. */
const DUE_WORDS = { tomorrow: "NEXT TURN", next: "NEXT CARD" } as const;

/** The point of a way that ends at `at`, going in the direction `a`. */
const pointAt = (at: Point, a: number, u: number): string => {
  const barb = (t: number): string => `${at.x - 24 * u * Math.cos(a + t)} ${at.y - 24 * u * Math.sin(a + t)}`;
  return `M${barb(0.55)}L${at.x} ${at.y}L${barb(-0.55)}`;
};

/**
 * The way they go who run in with the card held: his chalk from the furthest of them over all that stand between to the open cage, and each other's own way up to it. `over`: how high it has to go.
 * `swaps`: the one in the cage that gets out for it, so the way ends at it and points both ways (Switcheroo, as asked, 2026-12-24):
 * at its side, since its tag hangs over it. With nobody between the two (`over` is null) it goes from side to side.
 */
function Goes(props: { readonly from: readonly Rect[]; readonly over: number | null; readonly cage: Rect; readonly swaps: Rect | null; readonly stage: Rect; readonly u: number; readonly only?: WayPart }) {
  const { cage, stage, swaps, u } = props;
  const end = swaps === null ? { x: cage.x + cage.w * 0.82, y: cage.y + cage.h * 0.3 } : { x: swaps.x + swaps.w + 6 * u, y: swaps.y + swaps.h * 0.5 };
  if (props.over === null) {
    const from = props.from[0]!, to = { x: from.x - 6 * u, y: from.y + from.h * 0.5 };
    const bend = { x: (end.x + to.x) / 2, y: Math.min(end.y, to.y) - 0.3 * Math.abs(to.x - end.x) };
    const points = [end, to].map((p) => pointAt(p, Math.atan2(p.y - bend.y, p.x - bend.x), u)).join("");
    return <Way attrs={{ "data-goes": "1", "data-swaps": "" }} line={`M${to.x} ${to.y}Q${bend.x} ${bend.y} ${end.x} ${end.y}`} points={points} stage={stage} u={u} />;
  }
  const [far, ...rest] = props.from.map((b): Point => ({ x: b.x + b.w * 0.36, y: b.y + b.h * 0.14 })).sort((a, b) => b.x - a.x);
  if (far === undefined) return null;
  // Where both the curve's handles lie for its top to be there.
  const high = (Math.max(stage.y + 40 * u, props.over) - 0.125 * (far.y + end.y)) / 0.75, wide = far.x - end.x;
  const on = (t: number): Point => {
    const [a, b, c, d] = [(1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t ** 2 * (1 - t), t ** 3];
    return { x: a * far.x + b * (far.x - wide * 0.18) + c * (end.x + wide * 0.3) + d * end.x, y: a * far.y + (b + c) * high + d * end.y };
  };
  /** The point of it over `x`: it goes to the left all the way. */
  const over = (x: number): Point => {
    let [before, after] = [0, 1];
    for (let i = 0; i < 16; i++) {
      const mid = (before + after) / 2;
      if (on(mid).x > x) before = mid;
      else after = mid;
    }
    return on(after);
  };
  const joins = rest.map((h) => {
    const to = over(h.x - 34 * u);
    return `M${h.x} ${h.y}Q${h.x} ${to.y} ${to.x} ${to.y}`;
  });
  const d = `M${far.x} ${far.y}C${far.x - wide * 0.18} ${high} ${end.x + wide * 0.3} ${high} ${end.x} ${end.y}`;
  const points = [pointAt(end, Math.atan2(end.y - high, -wide * 0.3), u), ...(swaps === null ? [] : [pointAt(far, Math.atan2(far.y - high, wide * 0.18), u)])].join("");
  return <Way attrs={{ [props.only === "line" ? "data-goes-under" : "data-goes"]: String(props.from.length), ...(swaps === null ? {} : { "data-swaps": "" }) }} line={[d, ...joins].join("")} points={points} stage={stage} u={u} only={props.only} />;
}

/** The part of a way that is drawn, where the two lie in layers of their own. */
type WayPart = "line" | "points" | undefined;

/** A way over the room as it is drawn while a card is held: dashes, whole at its points. */
function Way(props: { readonly attrs: Readonly<Record<string, string>>; readonly line: string; readonly points: string; readonly stage: Rect; readonly u: number; readonly only?: WayPart }) {
  const { stage, u, only } = props;
  return (
    <svg {...props.attrs} data-preview="" aria-hidden="true" style={place(stage, { pointerEvents: "none", overflow: "visible", zIndex: only === "line" ? 1 : 2 })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {([[INK, 8], [PALETTE.pink, 5], [PALETTE.chalkLight, 1.4]] as const).map(([ink, w]) => (
          <g key={ink} stroke={ink} strokeWidth={w * u}>
            {only !== "points" && <path d={props.line} strokeDasharray={`${14 * u} ${11 * u}`} />}
            {only !== "line" && <path d={props.points} />}
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * The card held comes back to his hand if it is let go here: its way from the cage to its place, as a thing's way in is
 * drawn (Got Your Nose!; as asked, 2026-12-24).
 */
export function WayHome(props: { readonly cage: Rect; readonly card: Rect; readonly stage: Rect; readonly u: number }) {
  const { cage, card, stage, u } = props;
  const from = { x: cage.x + cage.w * 0.7, y: cage.y + cage.h }, to = { x: card.x + card.w * 0.3, y: card.y - 4 * u };
  const bend = { x: to.x, y: Math.min(from.y + 24 * u, to.y - 30 * u) };
  return <Way attrs={{ "data-way-home": "" }} line={`M${from.x} ${from.y}Q${bend.x} ${bend.y} ${to.x} ${to.y}`} points={pointAt(to, Math.atan2(to.y - bend.y, to.x - bend.x), u)} stage={stage} u={u} />;
}

/** How high a line over the room has to go to be clear of the heads, and of the next moves over them, of all that stand no further off than `x`. */
const overHeads = (things: readonly Signed[], x: number, u: number): number => Math.min(...things.filter((t) => t.box.x <= x).map((t) => Math.min(t.box.y, t.head.y - 40 * u)));

/**
 * The way back into the open cage of whoever steps back into it with the card held (`back`: each where it stands in its cell),
 * drawn under the cells, so that it goes behind what they pay and never over it (Group Photo, 2026-12-24); its point is over
 * the open cage like every other (`WhoGoes`).
 */
export function StepsBack(props: { readonly things: readonly Signed[]; readonly back: readonly Rect[]; readonly cage: Rect; readonly stage: Rect; readonly u: number; readonly only?: "points" }) {
  const { back, u } = props;
  if (back.length === 0) return null;
  const over = Math.min(overHeads(props.things.filter((t) => !t.x.inCage), Math.max(...back.map((b) => b.x)), u), ...back.map((b) => b.y - 40 * u));
  return <Goes from={back} over={over} cage={props.cage} swaps={null} stage={props.stage} u={u} only={props.only ?? "line"} />;
}

/**
 * Everyone who runs in with the card held, each with its own way there, so that a moth is seen to fly in behind the thing it is
 * aimed at before it is played (mechanics/cage/foes/moth.ts); and over one of its kind that stays, asleep or held back,
 * that it does. Only a play aimed for good says so, never the least of several, and never over one that moves out by it
 * (regression, seen on a still 2026-12-24: STAYS hung where the house goes).
 */
export function WhoGoes(props: { readonly things: readonly Signed[]; readonly preview: PlayPreview | null; /** Over no thing yet: those that stay wherever it goes (`fatesOf`). */ readonly stays: readonly number[]; /** Whoever steps back into the cage with it, each where it stands in its cell (`PlayPreview.returns`). */ readonly back?: readonly Rect[]; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { things, preview: pv, back = [], cage, stage, u } = props;
  const inside = pv === null ? new Set<number>() : goesIn(pv);
  const loose = things.filter((t) => !t.x.inCage), goes = loose.filter((t) => inside.has(t.x.uid));
  const stays = loose.filter((t) => (pv === null ? props.stays.includes(t.x.uid) : goes.length > 0 && t.follows === true && !inside.has(t.x.uid) && pv.moves?.uid !== t.x.uid));
  const swaps = things.find((t) => t.x.uid === pv?.swaps?.out)?.box ?? null, furthest = Math.max(...goes.map((t) => t.box.x));
  const between = goes.length > 1 || loose.some((t) => t.box.x < furthest);
  return (
    <>
      <StepsBack things={things} back={back} cage={cage} stage={stage} u={u} only="points" />
      {goes.length > 0 && <Goes from={goes.map((t) => t.box)} over={swaps === null || between ? overHeads(loose, furthest, u) : null} cage={cage} swaps={swaps} stage={stage} u={u} />}
      {stays.map((t) => (
        <Said key={t.x.uid} tip={{ title: "It stays out", line: t.x.plain === true ? `In this room ${t.x.name} follows nobody.` : `Something holds ${t.x.name} back.` }} attrs={{ "data-stays": String(t.x.uid), "data-preview": "" }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint u={u}>STAYS</Tag>
        </Said>
      ))}
    </>
  );
}

/**
 * What a thing asks for walking in, over its head, while a card that pays is held (I'll Pay You to Get In; as asked, 2026-12-24):
 * over the one the card lands on, and none over one that would stay out.
 */
export function Prices(props: { readonly things: readonly Signed[]; readonly asked: Readonly<Record<string, Asked>>; readonly stage: Rect; readonly u: number }) {
  const { stage, u } = props;
  const asks = new Map(Object.values(props.asked).flatMap((a) => (a.not === null ? [[a.of, a.price] as const] : [])));
  return props.things.flatMap((t) => {
    const price = asks.get(t.x.uid);
    return price === undefined ? [] : [
      <Said key={t.x.uid} tip={{ title: `Asks ${price} prize money`, line: "Pay it that, and it walks into your cage." }} attrs={{ "data-asks": String(price), "data-asks-of": String(t.x.uid), "data-preview": "" }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
        <Tag faint u={u}><Glyph name="prize" size={20 * u} />{price}</Tag>
      </Said>,
    ];
  });
}

/** What becomes of one that moves out (You Won a House!), for the hovers. */
export const movesSays = (m: NonNullable<PlayPreview["moves"]>): TipWords => ({ title: "It moves out", line: m.caged ? "It waits in the cage in your next fight." : "It waits for you in your next fight." });

/**
 * A small house over the head of whoever moves out with the card held, dashed as all that will be is, and over whoever has
 * moved into this fight, whole, from its first frame on (You Won a House!; as asked, 2026-12-24). What another card held
 * says over that head is drawn after it, in its place.
 */
export function Houses(props: { readonly things: readonly Signed[]; readonly preview: PlayPreview | null; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { cage, stage, u } = props, moves = props.preview?.moves;
  const row = Math.min(cage.y - 4 * u, ...props.things.filter((t) => t.x.inCage).map((t) => t.head.y));
  return props.things.flatMap((t) => {
    const goes = moves?.uid === t.x.uid ? moves : null, came = t.x.marks.find((m) => m.id === "moved");
    if (goes === null && came === undefined) return [];
    // In the cage the next moves stand in a row over the bars, so it hangs over that row: at the thing's head it lay on what the
    // door pays (regression, seen on a still 2026-12-24). Over the tag that says when one runs in, where it wears that.
    const over = tagAt(t, stage, u), at = t.x.inCage ? { x: t.box.x + t.box.w / 2 - 24 * u, y: row - 72 * u, w: 48 * u, h: 34 * u } : dueOf(t.x) === null ? over : { ...over, y: over.y - 36 * u };
    return [
      <Said key={t.x.uid} tip={goes === null ? tipOf(t.x.name, { title: came!.name, line: came!.tip }) : movesSays(goes)} attrs={goes === null ? { "data-moved-in": String(t.x.uid) } : { "data-moves-out": String(t.x.uid), "data-preview": "" }} at={at} style={{ display: "flex", justifyContent: "center" }}>
        <Tag faint={goes !== null} u={u}><Glyph name="house" size={22 * u} />{goes?.caged === true && <Glyph name="runs" size={18 * u} />}</Tag>
      </Said>,
    ];
  });
}

/** Why a thing would not walk in for what he has, in one line; null where it would, and for a card that pays nobody. */
export function staysOut(a: Asked | undefined, on: { readonly uid: number; readonly nameOf: (uid: number) => string; readonly gold: number }): string | null {
  if (a === undefined || a.not === null) return null;
  const its = a.of === on.uid;
  return a.not === "kept" ? `Something keeps ${its ? "it" : on.nameOf(a.of)} from walking in.` : `${its ? "It" : on.nameOf(a.of)} asks ${a.price} prize money, and you have ${on.gold}.`;
}

/**
 * ●●|●●●●●|●●|●'s hush: a struck speaker on the bars, on the side it stands. While a card with a noise is held, his
 * noise is drawn as it goes, and it stops at that side: at the cage's far bars where it eats what is loose, and round
 * the cage where it eats in there.
 */
function Hush(props: { readonly who: string; readonly inside: boolean; readonly eats: number | null; readonly cage: Rect; readonly stage: Rect; readonly mouth: Point; readonly u: number }) {
  const { cage, stage, mouth, inside, u } = props;
  const wall = cage.x + cage.w + 5 * u;
  const pad = 9 * u;
  // Under the lines said over the stage.
  const top = stage.y + 58 * u;
  const id = `hush-${inside ? "in" : "out"}`;
  // His noise reaches as far as the hush lets it: to the cage's far side, or over the cage to the loose ones.
  const far = inside ? cage.x + cage.w * 1.9 - mouth.x : wall - mouth.x + 24 * u;
  const step = 46 * u;
  const arcs = Array.from({ length: Math.max(0, Math.floor((far - 120 * u) / step)) }, (_, i) => 120 * u + (i + 1) * step);
  const arc = (r: number): string => {
    const [a, b] = [-0.34, 0.3];
    return `M${mouth.x + r * Math.cos(a)} ${mouth.y + r * Math.sin(a)}A${r} ${r} 0 0 1 ${mouth.x + r * Math.cos(b)} ${mouth.y + r * Math.sin(b)}`;
  };
  const open = inside
    ? `M${stage.x} ${top}h${stage.w}v${stage.h}h${-stage.w}ZM${cage.x - pad} ${cage.y - pad}v${cage.h + 2 * pad}h${cage.w + 2 * pad}v${-cage.h - 2 * pad}Z`
    : `M${stage.x} ${top}H${wall}V${stage.y + stage.h}H${stage.x}Z`;
  const edge = inside ? `M${cage.x - pad} ${cage.y + cage.h}V${cage.y - pad}H${cage.x + cage.w + pad}V${cage.y + cage.h}` : `M${wall} ${Math.max(top, mouth.y - far * 0.34)}V${cage.y + cage.h}`;
  const tip = {
    title: props.eats === null ? "Quiet in here" : `Eats ${props.eats} of noise`,
    line: inside ? `${props.who} eats every noise in the cage. Loose things still hear you.` : `${props.who} eats every noise out here. Things in the cage still hear you.`,
  };
  const h = 34 * u;
  return (
    <>
      {props.eats !== null && (
        <svg data-hush={inside ? "cage" : "loose"} data-preview="" aria-hidden="true" style={place(stage, { pointerEvents: "none", zIndex: 2 })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
          <clipPath id={id}><path d={open} clipRule="evenodd" /></clipPath>
          <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round">
            {([[INK, 8], [PALETTE.pink, 5], [PALETTE.chalkLight, 1.4]] as const).map(([ink, w]) => <path key={ink} d={arcs.map(arc).join("")} stroke={ink} strokeWidth={w * u} />)}
          </g>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={edge} stroke={INK} strokeWidth={9 * u} />
            <path d={edge} stroke={PALETTE.lilac} strokeWidth={5 * u} />
          </g>
        </svg>
      )}
      <Said tip={tip} attrs={{ "data-hushed": inside ? "cage" : "loose", ...(props.eats === null ? {} : { "data-eats": String(props.eats), "data-preview": "" }) }} at={{ x: (inside ? cage.x - pad : wall) - 34 * u, y: cage.y + cage.h * 0.42, w: 68 * u, h }} style={{ display: "flex", justifyContent: "center" }}>
        <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3, height: h, padding: `0 ${7 * u}px`, borderRadius: h / 2, background: PALETTE.lilac, color: INK, border: `2.5px solid ${INK}`, fontSize: 20 * u, lineHeight: 1 }}>
          <Glyph name="quiet" size={24 * u} />
          {props.eats !== null && <span>{props.eats}</span>}
        </span>
      </Said>
    </>
  );
}

/** Who a card aimed at a thing lands on instead, of the signs of its play: the one that steps in front (mechanics/cage/foes/runner.ts `stepsIn`). */
export const landsOn = (pv: PlayPreview | null): { readonly from: number; readonly to: number } | null => {
  const s = pv?.does.find((x) => x.kind === "stepsIn");
  return s === undefined || !("thing" in s.on) ? null : { from: s.on.thing, to: s.foe };
};

/** The aim that bends: his chalk from his hand to the thing he aims at, dashed, and from there to the one in the way, whole. */
function Bends(props: { readonly hand: Point; readonly aimed: Rect; readonly big: Rect; readonly stage: Rect; readonly u: number }) {
  const { hand, aimed, big, stage, u } = props;
  const mid = (r: Rect, k: number): Point => ({ x: r.x + r.w / 2, y: r.y + r.h * k });
  const from = mid(aimed, 0.16);
  const to = mid(big, 0.3);
  const over = Math.min(hand.y, from.y, big.y) - 70 * u;
  const aim = `M${hand.x} ${hand.y}Q${(hand.x + from.x) / 2} ${over} ${from.x} ${from.y}`;
  const turn = { x: from.x + (from.x > to.x ? 46 : -46) * u, y: Math.max(from.y, to.y) + 70 * u };
  const bend = `M${from.x} ${from.y}C${turn.x} ${from.y + 20 * u} ${turn.x} ${turn.y} ${to.x} ${to.y}`;
  const a = Math.atan2(to.y - turn.y, to.x - turn.x);
  const barb = (d: number): string => `${to.x - 26 * u * Math.cos(a + d)} ${to.y - 26 * u * Math.sin(a + d)}`;
  const head = `M${barb(0.5)}L${to.x} ${to.y}L${barb(-0.5)}`;
  return (
    <svg data-bends="" data-preview="" aria-hidden="true" style={place(stage, { pointerEvents: "none", zIndex: 2 })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {([[INK, 8], [PALETTE.pink, 5], [PALETTE.chalkLight, 1.4]] as const).map(([ink, w]) => (
          <g key={ink} stroke={ink} strokeWidth={w * u}>
            <path d={aim} strokeDasharray={`${14 * u} ${11 * u}`} />
            <path d={bend} />
            <path d={head} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/**
 * On the sign of whoever goes into the cage in the things' own turn (gorilla.ts, and one that another of them breaks, `RunsAfter`), when the door has been
 * judged, and in its note. Regression (a player, 2026-12-28): "WALKS IN 11" stood on the way to the open cage, and he counted on that turn's door for it.
 */
export const AFTER_DOOR = "IN AFTER THE DOOR";
export const tooLate = (push: number): string => `That is too late for this turn's door, so it pushes with ${push} at your next one.`;

/** A thing that walks in by itself as his turn ends (mechanics/cage/foes/tapper.ts), or once it has hurt him (gorilla.ts, whose note `late` is): its steps from where it stands to the open cage, and what it will push with. */
export function WalksIn(props: { readonly t: Signed; readonly faint: boolean; readonly late?: TipWords; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { t, faint, cage, stage, u } = props;
  const from = { x: t.box.x + t.box.w * 0.24, y: t.box.y + t.box.h - 16 * u };
  const to = { x: cage.x + cage.w + 34 * u, y: cage.y + cage.h - 14 * u };
  const n = Math.max(2, Math.round((from.x - to.x) / (44 * u)));
  const feet = Array.from({ length: n + 1 }, (_, i) => ({ x: from.x + ((to.x - from.x) * i) / n, y: from.y + ((to.y - from.y) * i) / n + (i % 2 === 0 ? -7 : 7) * u }));
  const tip = props.late ?? { title: "It walks in by itself", line: `Not one sound so far this turn, so as your turn ends it walks into the cage and pushes with ${t.x.push} at this turn's door. A Loud card stops it.` };
  const mid = (from.x + to.x) / 2;
  return (
    <>
      <svg data-steps="" {...(faint ? { "data-preview": "" } : {})} aria-hidden="true" style={place(stage, { pointerEvents: "none", zIndex: 2 })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
        <g fill={PALETTE.lemon} stroke={faint ? PALETTE.pink : INK} strokeWidth={2.5 * u} strokeDasharray={faint ? `${4 * u} ${3 * u}` : undefined}>
          {feet.map((f, i) => <ellipse key={i} cx={f.x} cy={f.y} rx={11 * u} ry={5.5 * u} />)}
        </g>
      </svg>
      <Said tip={tip} attrs={{ "data-walks-in": String(t.x.push), ...(faint ? { "data-preview": "" } : {}) }} at={{ x: mid - 80 * u, y: Math.min(from.y, to.y) - 58 * u, w: 160 * u, h: 34 * u }} style={{ display: "flex", justifyContent: "center" }}>
        <Tag faint={faint} u={u}>{props.late === undefined ? "WALKS IN" : AFTER_DOOR} <Glyph name="push" size={18 * u} />{t.x.push}</Tag>
      </Said>
    </>
  );
}

/** One in the cage that steps back out as the door shuts (mechanics/cage/foes/twin.ts): the other doorway, open at the cage's far side, and the way it goes. */
function StepsOut(props: { readonly who: string; readonly faint: boolean; readonly cage: Rect; readonly u: number }) {
  const { who, faint, cage, u } = props;
  const [w, h] = [118 * u, 128 * u];
  const at = { x: cage.x + cage.w - 6 * u, y: cage.y + cage.h - h, w, h };
  const ink = faint ? PALETTE.pink : INK;
  const tip = { title: "It steps back out", line: `The door shuts, and ${who} steps out of the other doorway. Shut somebody else in with it, or leave it for last, and it stays.` };
  return (
    <Said tip={tip} attrs={{ "data-steps-out": who, ...(faint ? { "data-preview": "" } : {}) }} at={at}>
      <svg width={w} height={h} viewBox="0 0 118 128" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", opacity: faint ? 0.85 : 1 }}>
        <path d="M6 126V8H62V126Z" fill={PALETTE.steel} stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeDasharray={faint ? "6 4" : undefined} />
        <path d="M15 126V17H53V126Z" fill={INK} />
        <path d="M24 62H76V46L112 72L76 98V82H24Z" fill={PALETTE.lemon} stroke={ink} strokeWidth="3.5" strokeLinejoin="round" strokeDasharray={faint ? "6 4" : undefined} />
      </svg>
    </Said>
  );
}

/**
 * The other doorway, for as long as SCP-303 is alone in the cage with others loose, or would be with the card held: where the
 * door would shut, the signs say who steps out of it, and with too few bars it stands there all the same (2026-12-23).
 */
export function OtherDoorway(props: { readonly things: readonly Signed[]; /** Who steps out as the turn ends, by uid, and whether only the card held makes it so. */ readonly out: { readonly foe: number; readonly faint: boolean } | null; /** The door at the turn's end, the card held played or not. */ readonly door: DoorForecast | null; readonly held: boolean; readonly cage: Rect; readonly u: number }) {
  const its = props.things.filter((t) => t.x.foe?.ask === "twin" && t.x.worn !== true);
  const alone = (then: boolean): Signed | null => {
    const inside = props.things.filter((t) => (then ? t.after?.inCage : undefined) ?? t.x.inCage);
    return inside.length === 1 && props.things.length > 1 ? (its.find((t) => t === inside[0]) ?? null) : null;
  };
  const one = props.out === null ? (props.door?.press === "burst" ? alone(props.held) : null) : (its.find((t) => t.x.uid === props.out!.foe) ?? null);
  return one === null ? null : <StepsOut who={one.x.name} faint={props.out?.faint ?? alone(false) === null} cage={props.cage} u={props.u} />;
}

/** The Field Medic's skin and its palm (skin/act3.ts `stormArmColor`). */
const DRAIN = { arm: "#4C3D6D", light: "#7C6AA3", palm: "#C7B9D2" } as const;

/**
 * Each loose Field Medic has hold of whoever it takes back out as the turn ends (mechanics/cage/foes/storm_arm.ts;
 * 2026-12-23): its arm over the room into the cage, and its hand on that one; at the gate, where that one only runs in
 * with the card held.
 */
export function Pulls(props: { readonly things: readonly Signed[]; readonly ends: readonly { readonly s: FoeSign; readonly faint: boolean }[]; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { things, cage, stage, u } = props;
  return props.ends.map(({ s, faint }) => {
    const [by, on] = [things.find((t) => t.x.uid === s.foe), things.find((t) => "thing" in s.on && t.x.uid === s.on.thing)];
    if (by === undefined || on === undefined) return null;
    // SCP-1568 takes that one with its own claw, as the turn ends (skin/scps/crab.ts): until then the way it will go is all there is to see. Regression (a
    // player by mouse, 2026-12-25): the Field Medic's violet arm and glove lay over the room for it, and hung in the air three seconds after END TURN.
    if (by.x.foe?.ask === "crab") {
      if (!on.x.inCage && !faint) return null;
      const from = on.x.inCage ? { x: on.box.x + on.box.w * 0.5, y: on.box.y + on.box.h * 0.2 } : { x: cage.x + cage.w * 0.6, y: cage.y + cage.h * 0.3 }, to = { x: by.box.x + by.box.w * 0.18, y: by.box.y + by.box.h * 0.42 };
      const bend = { x: (from.x + to.x) / 2, y: Math.max(stage.y + 46 * u, Math.min(from.y, to.y) - 0.34 * Math.abs(to.x - from.x)) };
      return (
        <span key={`pulls-${s.foe}`}>
          <Way attrs={{ "data-takes-out": "" }} line={`M${from.x} ${from.y}Q${bend.x} ${bend.y} ${to.x} ${to.y}`} points={pointAt(to, Math.atan2(to.y - bend.y, to.x - bend.x), u)} stage={stage} u={u} />
          <Said tip={{ title: `${by.x.name} takes it back out`, line: `As your turn ends it reaches in for ${on.x.name}: the last one in.` }} attrs={{ "data-pulls": String(on.x.uid), "data-pulls-by": String(by.x.uid), ...(faint ? { "data-preview": "" } : {}) }} at={{ x: from.x - 26 * u, y: from.y - 26 * u, w: 52 * u, h: 52 * u }}>
            {null}
          </Said>
        </span>
      );
    }
    // Out of its drain, beside its other arms.
    const from = { x: by.box.x + by.box.w * 0.42, y: by.box.y + by.box.h * 0.86 };
    const to = on.x.inCage ? { x: on.box.x + on.box.w * 0.62, y: on.box.y + on.box.h * 0.24 } : { x: cage.x + cage.w * 0.8, y: cage.y + cage.h * 0.34 };
    const top = Math.max(stage.y + 46 * u, overHeads(things.filter((t) => !t.x.inCage), by.box.x, u));
    const high = (top - 0.125 * (from.y + to.y)) / 0.75, over = to.x + (from.x - to.x) * 0.2;
    const arm = `M${from.x} ${from.y}C${from.x} ${high} ${over} ${high} ${to.x} ${to.y}`;
    const turn = (Math.atan2(to.y - high, to.x - over) * 180) / Math.PI;
    const fingers = "M2 -11Q18 -17 29 -9M4 -4Q22 -7 33 -1M4 4Q21 5 31 8M1 11Q14 15 24 16M-3 -12Q2 -24 12 -25";
    const tip = { title: `${by.x.name} has hold of it`, line: `As your turn ends it takes ${on.x.name} back out: the last one in.` };
    const edge = faint ? { stroke: PALETTE.pink, strokeDasharray: `${9 * u} ${6 * u}` } : { stroke: INK };
    return (
      <span key={`pulls-${s.foe}`}>
        <svg data-arm-over="" {...(faint ? { "data-preview": "" } : {})} aria-hidden="true" style={place(stage, { pointerEvents: "none", overflow: "visible", zIndex: 2, opacity: faint ? 0.72 : 1 })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={arm} {...edge} strokeWidth={27 * u} />
            <path d={arm} stroke={DRAIN.arm} strokeWidth={21 * u} />
            <path d={arm} stroke={DRAIN.light} strokeWidth={5 * u} transform={`translate(${-3 * u} ${-4 * u})`} />
            <g transform={`translate(${to.x} ${to.y}) rotate(${turn}) scale(${u})`}>
              <path d={fingers} stroke={INK} strokeWidth="11" />
              <ellipse rx="13" ry="15" fill={DRAIN.palm} stroke={INK} strokeWidth="3" />
              <path d={fingers} stroke={DRAIN.palm} strokeWidth="6.5" />
            </g>
          </g>
        </svg>
        <Said tip={tip} attrs={{ "data-pulls": String(on.x.uid), "data-pulls-by": String(by.x.uid), ...(faint ? { "data-preview": "" } : {}) }} at={{ x: to.x - 26 * u, y: to.y - 26 * u, w: 52 * u, h: 52 * u }}>
          {null}
        </Said>
      </span>
    );
  });
}

/** On a shut cell somebody opens with its next move (mechanics/cage/foes/snake.ts): the padlock it falls out of, hanging open at the foot of its bars. */
export function CellOpens(props: { readonly who: string; readonly cell: Rect; readonly faint: boolean }) {
  const { who, cell, faint } = props;
  const h = Math.max(30, cell.h * 0.34), w = h * 0.78;
  const tip = { title: "This cell opens", line: `It's the last cell you shut. With its next move ${who} lets out what is in it.` };
  const line = { stroke: faint ? PALETTE.pink : INK, strokeWidth: 3, strokeLinejoin: "round", strokeDasharray: faint ? "5 3" : undefined } as const;
  return (
    <Said tip={tip} attrs={{ "data-cell-burns": "", ...(faint ? { "data-preview": "" } : {}) }} at={{ x: cell.x + (cell.w - w) / 2, y: cell.y + cell.h - h + 4, w, h }}>
      <svg width={w} height={h} viewBox="0 0 46 59" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", opacity: faint ? 0.7 : 1 }}>
        <path d="M11 30V15A11.5 11.5 0 0 1 34 13" fill="none" stroke={faint ? PALETTE.pink : INK} strokeWidth={11} strokeLinecap="round" transform="rotate(-24 11 30)" />
        <path d="M11 30V15A11.5 11.5 0 0 1 34 13" fill="none" stroke={PALETTE.steel} strokeWidth={5.5} strokeLinecap="round" transform="rotate(-24 11 30)" />
        <rect x="4" y="27" width="38" height="30" rx="5" fill={PALETTE.lemon} {...line} />
        <path d="M23 37a4.2 4.2 0 0 1 2.4 7.6l1.6 6.4h-8l1.6-6.4A4.2 4.2 0 0 1 23 37Z" fill={INK} />
      </svg>
    </Said>
  );
}

/** The Fire Eater's flame: its blue, what is in it, and its heart (skin/act2.ts `burner`). */
const FLAME = ["#2276f5", "#72ece0", "#e6ffff"] as const;
const BURNS = "@keyframes beast-burns { from { transform: scale(1, .93) skewX(-2deg); } to { transform: scale(.95, 1.06) skewX(3deg); } }";

/** On a shut cell he burns open with his next move (mechanics/cage/foes/masked.ts; 2026-12-23): his flame, stood at the foot of its bars. */
export function CellFlame(props: { readonly cell: Rect; readonly faint: boolean; readonly still: boolean }) {
  const { cell, faint, still } = props;
  const h = cell.h * 0.52, w = h * 0.74;
  const tongue = "M22 62C7 62 1 51 5 38C8 28 15 25 14 9C23 16 26 24 26 32C29 28 30 23 29 17C40 27 45 41 40 52C37 59 30 62 22 62Z";
  const tip = { title: "He burns this one open", line: "It's the last cell you shut. With his next move the Fire Eater lets out what is in it." };
  return (
    <Said tip={tip} attrs={{ "data-cell-burns": "", ...(faint ? { "data-preview": "" } : {}) }} at={{ x: cell.x + (cell.w - w) / 2, y: cell.y + cell.h - h + 2, w, h }}>
      {!still && <style>{BURNS}</style>}
      <svg width={w} height={h} viewBox="0 0 46 63" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", opacity: faint ? 0.6 : 1 }}>
        {FLAME.map((ink, k) => (
          <g key={ink} transform={`translate(${22 * (1 - 0.68 ** k)} ${61 * (1 - 0.68 ** k)}) scale(${0.68 ** k})`}>
            <path d={tongue} fill={ink} {...(k === 0 ? { stroke: faint ? PALETTE.pink : INK, strokeWidth: 3, strokeDasharray: faint ? "5 3" : undefined } : {})} style={{ transformBox: "fill-box", transformOrigin: "50% 100%", ...(still ? {} : { animation: `beast-burns ${190 + 60 * k}ms ease-in-out infinite alternate` }) }} />
          </g>
        ))}
      </svg>
    </Said>
  );
}

/** What the Site Security does with the cage's door once the card held is done, of the signs of its play: shuts it, or shuts it so many bars short; null where he leaves it be. */
export const doorHeOf = (does: readonly FoeSign[]): { readonly short: number } | null => {
  const s = does.find((x) => x.kind === "shutsDoor" || x.kind === "walksOut");
  return s === undefined ? null : { short: s.kind === "walksOut" ? (s.n ?? 0) : 0 };
};

/**
 * The front Site Security's hold on the cage's door (mechanics/cage/foes/guard.ts; asked for 2026-12-23, "seen, not read"): a
 * hook sits on the gate's edge for as long as he is loose, on a line from the hook of the pole he holds (units1.ts).
 * With a card held that runs something in, the way he throws the gate to, and over it that it shuts, or how many bars short it is.
 */
function HisDoor(props: { readonly t: Signed; /** The fight, by its case. */ readonly kase: string; /** Who sits before the rope. */ readonly before: readonly Signed[]; /** The line says what it is under the pointer: on a desk, with no card held. */ readonly tips: boolean; readonly does: ReturnType<typeof doorHeOf>; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { t, does, cage, stage, u } = props;
  // The gate stands open in the last fifth of the cage's box (skin/cage.ts `openCage`).
  const gate = { x: cage.x + cage.w - 3 * u, y: cage.y + cage.h * 0.36 };
  const post = cage.x + cage.w * 0.79;
  // Where the hook is from his middle and over his feet, in his heights; with his pole up for a blow it is higher and nearer to him.
  // Photographed, he has it where that picture has his hook or his hand.
  const [out, up] = shotsOf(props.kase, "guard", 0)?.stands.holds ?? (t.strikes === true ? [0.3, 0.43] : [0.48, 0.335]), end = { x: t.box.x + t.box.w / 2 - out * t.box.h, y: t.box.y + (1 - up) * t.box.h };
  const eye = { x: gate.x + 13 * u, y: gate.y - 9 * u };
  // Slack in the middle, the longer the more: a line and no second pole.
  const line = `M${end.x} ${end.y}Q${(end.x + eye.x) / 2} ${(end.y + eye.y) / 2 + Math.min(34 * u, Math.abs(end.x - eye.x) * 0.12)} ${eye.x} ${eye.y}`;
  const hook = `M${eye.x} ${eye.y}C${gate.x + 4 * u} ${gate.y - 26 * u} ${gate.x - 17 * u} ${gate.y - 16 * u} ${gate.x - 13 * u} ${gate.y + 5 * u}`;
  const foot = cage.y + cage.h - 10 * u;
  const swing = `M${gate.x + 8 * u} ${foot}Q${(gate.x + post) / 2 + 10 * u} ${foot + 24 * u} ${post - 26 * u} ${foot + 6 * u}`;
  const swung = `M${post - 9 * u} ${foot - 9 * u}L${post - 28 * u} ${foot + 6 * u}L${post - 8 * u} ${foot + 17 * u}`;
  const tip = { title: "His hook is on the door", line: "He shuts it as soon as your card is done, if anything is in the cage. With too few bars up, it walks straight out." };
  const at = { x: Math.min(gate.x, end.x) - 20 * u, y: Math.min(gate.y, end.y) - 26 * u, w: Math.abs(end.x - gate.x) + 46 * u, h: Math.abs(end.y - gate.y) + 60 * u };
  const words = does === null ? null : does.short === 0
    ? { title: `${t.x.name} shuts the door`, line: "Everything in the cage is shut in as soon as this card is done. The cell takes all your bars." }
    : { title: `${does.short} ${does.short === 1 ? "bar" : "bars"} short`, line: `${t.x.name} shuts the door as soon as this card is done, and everything in the cage walks straight out.` };
  return (
    <>
      <Said tip={tip} attrs={{ "data-his-door": String(t.x.uid) }} at={at} style={{ zIndex: 2, pointerEvents: "none" }}>
        <svg width={at.w} height={at.h} viewBox={`${at.x} ${at.y} ${at.w} ${at.h}`} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {props.before.length > 0 && (
            <mask id="beast-rope-behind" maskUnits="userSpaceOnUse" x={at.x - 40 * u} y={at.y - 40 * u} width={at.w + 80 * u} height={at.h + 80 * u}>
              <rect x={at.x - 40 * u} y={at.y - 40 * u} width={at.w + 80 * u} height={at.h + 80 * u} fill="#fff" />
              {props.before.map((b) => <path key={b.x.uid} d={SEAT_SHAPE} fill="#000" transform={`translate(${b.box.x + b.box.w / 2} ${b.box.y + b.box.h}) scale(${b.box.h / 100})`} />)}
            </mask>
          )}
          <g fill="none" strokeLinecap="round" {...(props.before.length > 0 ? { mask: "url(#beast-rope-behind)" } : {})}>
            <path d={line} stroke={INK} strokeWidth={5 * u} />
            <path d={line} stroke={PALETTE.steel} strokeWidth={2.6 * u} />
          </g>
          <g dangerouslySetInnerHTML={{ __html: rod(hook, 7 * u) }} />
          {props.tips && <path d={line + hook} fill="none" stroke="transparent" strokeWidth={22 * u} style={{ pointerEvents: "stroke" }} />}
        </svg>
      </Said>
      {words !== null && does !== null && (
        <>
          <svg data-throws-to="" data-preview="" aria-hidden="true" style={place(stage, { pointerEvents: "none", zIndex: 2, overflow: "visible" })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {([[INK, 8], [PALETTE.pink, 5], [PALETTE.chalkLight, 1.4]] as const).map(([ink, w]) => (
                <g key={ink} stroke={ink} strokeWidth={w * u}><path d={swing} /><path d={swung} /></g>
              ))}
            </g>
          </svg>
          <Said tip={words} attrs={{ [does.short === 0 ? "data-shuts-now" : "data-shuts-short"]: String(does.short), "data-preview": "" }} at={shortAt(gate, cage, u)} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint u={u}><Glyph name={does.short === 0 ? "shut" : "short"} size={19 * u} />{does.short === 0 ? "SHUTS" : `${does.short} SHORT`}</Tag>
          </Said>
        </>
      )}
    </>
  );
}

/** The things that run in with the card held and walk straight out of the guard's door, of the signs of its play. */
const walkOutOf = (does: readonly FoeSign[]): readonly number[] => does.flatMap((s) => (s.kind === "walksOut" && "thing" in s.on ? [s.on.thing] : []));

/** Who goes into the cage with a play: by itself, behind another or shut in, and who walks straight out again. */
const goesIn = (pv: PlayPreview): ReadonlySet<number> => new Set([...pv.runsIn, ...pv.shutsIn, ...walkOutOf(pv.does)]);

/** What a card picked up would do with the things it can go to, by uid: those its play there gets into the cage, those it misses, those its aim goes over (mechanics/cage/foes/suit.ts), and the followers none of its plays takes along. */
export type Fates = { readonly runs: readonly number[]; readonly misses: readonly number[]; readonly over: readonly number[]; readonly stays: readonly number[] };
/** The same of its plays, before it is over a thing: each is told from the others at once (as asked, 2026-12-24). */
export function fatesOf(plays: readonly { readonly target: number | null; readonly pv: PlayPreview | null }[], followers: readonly number[]): Fates {
  const aimed = plays.flatMap(({ target, pv }) => (target === null || pv === null ? [] : [{ target, goes: goesIn(pv), out: walkOutOf(pv.does), missed: missedBy(pv.does) }]));
  const misses = aimed.filter((p) => p.missed.includes(p.target)).map((p) => p.target);
  const opens = aimed.filter((p) => p.goes.size > 0);
  return {
    runs: aimed.filter((p) => p.goes.has(p.target) && !p.out.includes(p.target)).map((p) => p.target),
    misses,
    over: plays.flatMap(({ target, pv }) => (target !== null && pv?.does.some((s) => s.kind === "overIt" && s.foe === target) === true ? [target] : [])),
    stays: opens.length === 0 ? [] : followers.filter((uid) => !misses.includes(uid) && !opens.some((p) => p.goes.has(uid))),
  };
}

/** Over the cage's gate, how many bars short it is with the card held played. */
const shortAt = (gate: Point, cage: Rect, u: number): Rect => ({ x: gate.x - 92 * u, y: cage.y - 40 * u, w: 148 * u, h: 34 * u });

/**
 * The door as a card held would leave it with SCP-4975 in the cage (mechanics/cage/foes/old_wing.ts): how
 * many bars short, of those that count, and over the Thing that it gets out. No bar that goes up after it mends that, so
 * it is said before the card is played.
 */
export function GetsOut(props: { readonly things: readonly Signed[]; readonly preview: PlayPreview | null; readonly cage: Rect; readonly stage: Rect; readonly u: number; /** Half the width of the card a phone holds over the thing it is aimed at: the tag stands beside it. */ readonly card?: number }) {
  const { preview: pv, cage, stage, u, card } = props;
  const it = props.things.find((t) => t.x.foe?.ask === "old_wing" && !t.x.inCage && t.after?.inCage === true);
  if (pv === null || it === undefined || pv.door.press !== "burst") return null;
  const { short, hold } = pv.door, count = pv.counted?.bars ?? pv.bars;
  const tip = { title: `${short} ${short === 1 ? "bar" : "bars"} short`, line: `${count === 0 ? "No bar" : `Only ${count} of your bars`} stood before this turn. ${it.x.name} gets out as your turn ends${hold === null ? "" : `, or you hold the door for ${hold} health`}.` };
  return (
    <>
      <Said tip={tip} attrs={{ "data-short-then": String(short), "data-preview": "" }} at={shortAt({ x: cage.x + cage.w - 3 * u, y: cage.y }, cage, u)} style={{ display: "flex", justifyContent: "center" }}>
        <Tag faint u={u}><Glyph name="short" size={19 * u} />{short} SHORT</Tag>
      </Said>
      <Said tip={tip} attrs={{ "data-gets-out": String(it.x.uid), "data-preview": "" }} at={card === undefined ? tagAt(it, stage, u) : { ...tagAt(it, stage, u), x: it.box.x + it.box.w / 2 + card }} style={{ display: "flex", justifyContent: card === undefined ? "center" : "flex-start" }}>
        <Tag faint u={u}>GETS OUT</Tag>
      </Said>
    </>
  );
}

/** Over those in the cage that a card held lets out of it, that they get out (Force It Shut, Not You); of two that change places the way between them says so. */
export function LetsOut(props: { readonly things: readonly Signed[]; readonly preview: PlayPreview | null; readonly stage: Rect; readonly u: number }) {
  const { things, preview: pv, stage, u } = props;
  const out = things.flatMap((t) => {
    const then = pv?.things[String(t.x.uid)];
    return !t.x.inCage || then === undefined || then.inCage || pv?.swaps?.out === t.x.uid ? [] : [{ t, at: tagAt(t, stage, u), said: `${t.x.name} gets out, ${Math.max(0, t.x.nerve - then.fright)} short of breaking.` }];
  });
  if (out.length === 0) return null;
  // One tag, in the middle over them all: they stand closer together than it is wide, and who stays has the ring.
  const at = { ...out[0]!.at, x: out.reduce((n, o) => n + o.at.x, 0) / out.length };
  return (
    <Said tip={{ title: out.length === 1 ? "It gets out" : `${out.length} get out`, line: out.map((o) => o.said).join(" ") }} attrs={{ "data-let-out": out.map((o) => o.t.x.uid).join(" "), "data-preview": "" }} at={at} style={{ display: "flex", justifyContent: "center" }}>
      <Tag faint u={u}>{out.length === 1 ? "GETS OUT" : `${out.length} GET OUT`}</Tag>
    </Said>
  );
}

/** The Site Security at the cage's door, and over each thing that walks straight out of it with the card held, that it does. */
export function AtTheDoor(props: { readonly things: readonly Signed[]; /** The fight, by its case. */ readonly kase: string; /** The front loose Site Security, by uid (table.tsx `atTheDoor`). */ readonly him: number | null; /** His pole says what it is (`HisDoor`). */ readonly tips?: boolean; readonly does: readonly FoeSign[]; readonly cage: Rect; readonly stage: Rect; readonly u: number }) {
  const { things, does, cage, stage, u } = props;
  const him = things.find((t) => t.x.uid === props.him);
  const out = walkOutOf(does);
  return (
    <>
      {him !== undefined && <HisDoor t={him} kase={props.kase} before={things.filter((t) => t.seated === true)} tips={props.tips === true} does={doorHeOf(does)} cage={cage} stage={stage} u={u} />}
      {/* Regression (a player by mouse, 2026-12-25): he took the hits of a turn sooner than run the guard in one bar short, for his words said the door would shut on him. */}
      {him !== undefined && him.after?.inCage === true && doorHeOf(does) === null && (
        <Said tip={{ title: "Nobody shuts the door", line: `${him.x.name} lets go of it as he runs in. It stays open until you end your turn.` }} attrs={{ "data-stays-open": String(him.x.uid), "data-preview": "" }} at={shortAt({ x: cage.x + cage.w - 3 * u, y: cage.y + cage.h * 0.36 }, cage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint u={u}>STAYS OPEN</Tag>
        </Said>
      )}
      {things.filter((t) => out.includes(t.x.uid)).map((t) => (
        <Said key={`walks-out-${t.x.uid}`} tip={{ title: "Walks straight out", line: `${t.x.name} runs in, and the door is short of bars, so it's loose again, halfway to breaking at most.` }} attrs={{ "data-walks-out": String(t.x.uid), "data-preview": "" }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint u={u}>WALKS OUT</Tag>
        </Said>
      ))}
    </>
  );
}

/** What stands at the gate on whoever gets out of the door as it shuts by a rule drawn there, by whose rule it is. */
const OUT_AT_THE_GATE: Readonly<Record<string, { readonly tag: string; readonly title: (who: string) => string; readonly line: string }>> = {
  moth: { tag: "SLIPS OUT", title: (who) => `${who} is in the gap`, line: "Hold the door and it slips out all the same. Put up the bars you're short and it's shut in." },
  scp_1048: { tag: "LET OUT", title: (who) => `A bear lets ${who} out`, line: "No door holds it while a Little Bear is loose. Shut the bears in first, or with it." },
};

/**
 * Who gets out of the door at the gate as it shuts, or as he holds it: the D-Class in its gap (mechanics/cage/foes/moth.ts;
 * asked for 2026-12-23), for as long as the bars are short, and SCP-1048 (scp_1048.ts), for as long as a bear of its is loose.
 */
export function OutAtTheGate(props: { readonly things: readonly Signed[]; readonly door: DoorForecast; /** The door with the card held played. */ readonly then: DoorForecast | null; readonly cage: Rect; readonly u: number }) {
  const { door, cage, u } = props;
  const who = (d: DoorForecast): Signed | undefined => props.things.find((t) => OUT_AT_THE_GATE[t.x.foe?.ask ?? ""] !== undefined && d.slips?.includes(t.x.uid) === true);
  const out = who(props.then ?? door);
  if (out === undefined) return null;
  const faint = out !== who(door);
  const { tag, title, line } = OUT_AT_THE_GATE[out.x.foe!.ask]!;
  return (
    <Said tip={{ title: title(out.x.name), line }} attrs={{ "data-out-at-gate": String(out.x.uid), ...(faint ? { "data-preview": "" } : {}) }} at={{ x: cage.x + cage.w - (faint ? 122 : 92) * u, y: cage.y + cage.h - 42 * u, w: 148 * u, h: 34 * u }} style={{ display: "flex", justifyContent: "center" }}>
      <Tag faint={faint} u={u}>{tag}</Tag>
    </Said>
  );
}

/** The thread on its needle (skin/big/scp_1048.ts). */
const THREAD = "#C92B33", TWIST = "#7E141C";

/** SCP-1048 is sewn to each of its loose bears (mechanics/cage/foes/scp_1048.ts), in the cage or out of it (2026-12-23): the thread each lets it out by. */
export function Threads(props: { readonly things: readonly Signed[]; readonly stage: Rect; readonly u: number }) {
  const { things, stage, u } = props;
  const it = things.find((t) => t.x.worn !== true && t.x.foe?.ask === "scp_1048");
  const bears = things.filter((t) => !t.x.inCage && t.x.foe?.ask === "bear");
  if (it === undefined || bears.length === 0) return null;
  // From the eye of its needle to the back of each of them, where theirs comes out.
  const from = { x: it.box.x + it.box.w / 2 - 0.2 * it.box.h, y: it.box.y + it.box.h * 0.77 };
  const runs = bears.map((t) => {
    const to = { x: t.box.x + t.box.w / 2 + 0.1 * t.box.h, y: t.box.y + t.box.h * 0.47 };
    return { uid: t.x.uid, to, d: `M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${Math.max(from.y, to.y) + 34 * u} ${to.x} ${to.y}` };
  });
  return (
    <svg data-threads={String(bears.length)} aria-hidden="true" style={place(stage, { pointerEvents: "none", zIndex: 2, overflow: "visible" })} viewBox={`${stage.x} ${stage.y} ${stage.w} ${stage.h}`}>
      <g fill="none" strokeLinecap="round">
        {runs.map((r) => (
          <g key={r.uid}>
            <path d={r.d} stroke={INK} strokeWidth={5 * u} />
            <path d={r.d} stroke={THREAD} strokeWidth={2.8 * u} />
            <path d={r.d} stroke={TWIST} strokeWidth={2.8 * u} strokeLinecap="butt" strokeDasharray={`${1.6 * u} ${4.4 * u}`} />
            <path d={`M${r.to.x - 8 * u} ${r.to.y - 8 * u}L${r.to.x + 8 * u} ${r.to.y + 8 * u}M${r.to.x + 8 * u} ${r.to.y - 8 * u}L${r.to.x - 8 * u} ${r.to.y + 8 * u}`} stroke={INK} strokeWidth={7 * u} />
            <path d={`M${r.to.x - 8 * u} ${r.to.y - 8 * u}L${r.to.x + 8 * u} ${r.to.y + 8 * u}M${r.to.x + 8 * u} ${r.to.y - 8 * u}L${r.to.x - 8 * u} ${r.to.y + 8 * u}`} stroke={THREAD} strokeWidth={3.4 * u} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** The bars up, and those that count at the door where not all do; `then` where the card held would make it so. */
export type BarsThen = Pick<CageView, "bars" | "counted"> & { readonly then: boolean };

/** Over the bars that went up too late to count at the door (mechanics/cage/foes/old_wing.ts), which stand pale in the cage (skin/cage.ts `rods`): how many, and that they count from his next turn on. */
export function NewBars(props: { readonly n: number; readonly old: number; readonly who: string; readonly faint: boolean; readonly cage: Rect; readonly u: number }) {
  const { n, old, who, faint, cage, u } = props;
  const tip = { title: `${n} ${n === 1 ? "counts" : "count"} next turn`, line: `${old === 0 ? "No bar" : `Only ${old}`} stood before this turn, and nothing newer holds ${who}.` };
  return (
    <Said tip={tip} attrs={{ "data-too-new": String(n), ...(faint ? { "data-preview": "" } : {}) }} at={{ x: cage.x + cage.w / 2 - 80 * u, y: cage.y + Math.min(cage.h * 0.6, cage.h - 44 * u), w: 160 * u, h: 34 * u }} style={{ display: "flex", justifyContent: "center" }}>
      <Tag faint={faint} u={u}><Glyph name="bars" size={18 * u} />{n} NEXT TURN</Tag>
    </Said>
  );
}

/** A blow that is not the turn's end's, at his side with what his Block leaves of it: what a door that shuts without the Fox Breacher costs him (mechanics/cage/foes/third_chair.ts), and SCP-1471's as the card held is its last step. */
function Lands(props: { readonly tip: TipWords; readonly attrs: Readonly<Record<string, string>>; readonly left: number; readonly faint: boolean; readonly him: Rect; readonly u: number }) {
  const { tip, attrs, left, faint, him, u } = props;
  const [w, h] = [96 * u, 54 * u];
  return (
    <Said tip={tip} attrs={{ ...attrs, ...(faint ? { "data-preview": "" } : {}) }} at={{ x: him.x + him.w * 0.62, y: him.y + him.h * 0.62, w, h }}>
      <svg width={w} height={h} viewBox="0 0 96 54" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M2 27L30 3V15H92V39H30V51Z" fill={PALETTE.lemon} stroke={faint ? PALETTE.pink : INK} strokeWidth={faint ? 3 : 3.5} strokeLinejoin="round" strokeDasharray={faint ? "6 4" : undefined} />
      </svg>
      <span className="display" style={{ position: "absolute", left: 24 * u, right: 5 * u, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 3 * u, color: INK, fontSize: 24 * u, lineHeight: 1 }}>
        <Glyph name={left === 0 ? "block" : "hit"} size={20 * u} />
        {left}
      </span>
    </Said>
  );
}
function Rams(props: { readonly n: number; readonly block: number; readonly who: string; readonly faint: boolean; readonly him: Rect; readonly u: number }) {
  const { n, block, who } = props;
  const left = Math.max(0, n - block);
  const tip = { title: `${who} rams you for ${n}`, line: block > 0 ? `A door shuts without it. Your Block takes ${Math.min(block, n)}, and ${left} reaches you.` : "A door shuts without it, so it hits you at once. Block stops it." };
  return <Lands tip={tip} attrs={{ "data-rams": String(n), "data-rams-left": String(left) }} left={left} faint={props.faint} him={props.him} u={props.u} />;
}
/** Why SCP-173 hits him for this card: said without a count, which is one more while he carries The Eye Pods. */
const NO_MORE = "It lets no more cards pass that aren't aimed at it.";
/** SCP-1471's blow, with the card held its last step (mechanics/cage/foes/scp_1471.ts), and SCP-173's, with it the third that isn't aimed at it (scp_173.ts). */
function Strikes(props: { readonly blow: Blow; readonly who: string; readonly him: Rect; readonly u: number }) {
  const { n, left } = props.blow;
  const tip = { title: `${props.who} hits you for ${n}`, line: `${props.blow.kind === "snaps" ? NO_MORE : "This card is its last step."}${left === n ? " Block stops it." : ` Your Block takes ${n - left}, and ${left} reaches you.`}` };
  return <Lands tip={tip} attrs={{ "data-strikes": String(n), "data-strikes-left": String(left) }} left={left} faint him={props.him} u={props.u} />;
}

/** Fright past an Researcher's nerve (mechanics/cage/foes/chair.ts), or that a card of his has to spare for its thing (`spare`): an arrow from it to the one it goes on to, over both their heads, with how much. */
function Rolls(props: { readonly n: number; readonly spare?: true; readonly from: Signed; readonly to: Signed; readonly faint: boolean; readonly stage: Rect; readonly u: number }) {
  const { n, from, to, faint, stage, u } = props;
  const [w, h] = [104 * u, 54 * u];
  const back = to.head.x < from.head.x;
  const at = { x: (from.head.x + to.head.x) / 2 - w / 2, y: Math.max(stage.y + 50 * u, Math.min(from.head.y, to.head.y) - 44 * u), w, h };
  return (
    <Said tip={props.spare === true ? { title: `${n} spare for ${to.x.name}`, line: `${from.x.name} breaks with less, and this card's spare Fright hits another loose thing.` } : { title: `${n} rolls on to ${to.x.name}`, line: `${from.x.name} has broken, and the next thing in the row gets the rest.` }} attrs={{ "data-rolls": String(n), "data-rolls-to": String(to.x.uid), ...(faint ? { "data-preview": "" } : {}) }} at={at}>
      <svg width={w} height={h} viewBox="0 0 104 54" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d="M102 27L74 3V15H4V39H74V51Z" transform={back ? "matrix(-1 0 0 1 104 0)" : undefined} fill={PALETTE.lemon} stroke={faint ? PALETTE.pink : INK} strokeWidth={faint ? 3 : 3.5} strokeLinejoin="round" strokeDasharray={faint ? "6 4" : undefined} />
      </svg>
      <span className="display" style={{ position: "absolute", left: (back ? 24 : 6) * u, right: (back ? 6 : 24) * u, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 3 * u, color: INK, fontSize: 24 * u, lineHeight: 1 }}>
        <Glyph name="scare" size={20 * u} />
        {n}
      </span>
    </Said>
  );
}

/**
 * What SCP-738 makes of a card of his (mechanics/cage/foes/gold.ts), by what each play of it does: every one of them has it come
 * back to him, or it is the card handed back, and it hits harder by `n` for it played again, by any play that does not drive it in (`but`: one does).
 * Regression (2026-12-27): with 3 of its nerve left a Surprise! aimed at it drives it in, so of two alike in his hand
 * neither had the mark, and which of them has the price was a guess.
 */
export function wishOf(plays: readonly (PlayPreview | null)[], card: number): { readonly back: true } | { readonly harder: number; readonly but: boolean } | null {
  const by = plays.map((p) => (p?.does ?? []).filter((s) => s.kind === "harder").reduce((n, s) => n + (s.n ?? 0), 0)), harder = Math.max(0, ...by);
  if (harder > 0) return { harder, but: by.includes(0) };
  return sureOf(plays).some((s) => s.kind === "handsBack" && "card" in s.on && s.on.card === card) ? { back: true } : null;
}

/** Where the slips on a card of the hand lie, over the middle of what is seen of it: at its top edge, side by side. */
export const slipsOnCard = (seen: number): CSSProperties => ({ position: "absolute", left: 0, top: -17, width: seen, height: 0, display: "flex", justifyContent: "center", gap: 3 });
/**
 * A card pointed at rises, and what lies on its top edge rises with it, from under a pointer that rests there: its reach goes down to where it lay.
 * `by` and `y`: how much larger the card stands and how far down it still stood; `off`: how far to the right of its place it lies now. Regression (a
 * player, 2026-12-28): with the pointer on the half shut eye only the card rose, and no word came.
 */
export const slipsReach = (by: number, y: number, off: number): CSSProperties => ({ "--slip-down": `${Math.max(0, (y + SLIP_FOOT) / by - SLIP_FOOT)}px`, "--slip-left": `${Math.max(0, off / by)}px` }) as CSSProperties;
export const SLIPS_CSS = `[data-slips-reach] > *::after { content: ""; position: absolute; top: 100%; left: calc(-1 * var(--slip-left)); right: 0; height: var(--slip-down); }`;
/** How far over its card's top edge one's foot stands. */
const SLIP_FOOT = 7;
/** One of them. */
const slipOnCard = (background: string): CSSProperties => ({ position: "relative", flex: "none", display: "inline-flex", alignItems: "center", gap: 3, height: 24, boxSizing: "border-box", borderRadius: 13, padding: "0 8px", border: `2px solid ${INK}`, background, color: INK, fontSize: 16, lineHeight: 1, whiteSpace: "nowrap" });

/** On a card of the hand, at its top edge: what SCP-738 makes of it. */
export function WishMark(props: { readonly wish: NonNullable<ReturnType<typeof wishOf>>; readonly name: string }) {
  const { wish, name } = props;
  const back = "back" in wish;
  const tip = useTip(back ? { title: "Comes back to your hand", line: `${name} does all it says, and SCP-738 hands it back: it's your first card this turn.` } : { title: `It hits ${wish.harder} harder`, line: `SCP-738 handed ${name} back. Play it again and each of its hits grows by ${wish.harder} for the fight${wish.but ? ", unless that drives it in" : ""}.` }, { focusable: false });
  return (
    <span {...tip} {...(back ? { "data-comes-back": "" } : { "data-harder": String(wish.harder) })} data-preview="" role="img" aria-label={`${tip === null ? "" : name}: ${back ? "comes back to your hand" : `SCP-738 hits ${wish.harder} harder`}`} className="display" style={slipOnCard(back ? PALETTE.cream : PALETTE.lemon)}>
      {back ? (
        <svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true">
          <path d="M8 1.5L2.5 6L8 10.5M3 6H12.5A4 4 0 0 1 12.5 14H7" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <>
          <Glyph name="hit" size={16} />+{wish.harder}
        </>
      )}
    </span>
  );
}

/**
 * What the only play there is of a card of his, or the one it is held over, has over for its thing (`ThingAfter.spare`); null for none.
 * Regression (2026-12-27): with nothing else loose a Surprise!+ aimed at a thing 6 short of its nerve said 7 and not 9, and nothing said what took the 2.
 */
export function spareOf(plays: readonly { readonly target: number | null; readonly does: PlayPreview | null }[]): NonNullable<ThingAfter["spare"]> | null {
  const [only] = plays;
  return plays.length !== 1 || only!.target === null ? null : (only!.does?.things[String(only!.target)]?.spare ?? null);
}

/** On a card of the hand, at its top edge: the Fright its thing has no need of. */
export function SpareMark(props: { readonly spare: NonNullable<ReturnType<typeof spareOf>>; readonly name: string }) {
  const { spare, name } = props;
  const tip = useTip({ title: `${spare.n} Fright to spare`, line: `It breaks with less than ${name} has, and spare Fright hits another loose thing. ${spare.to.length === 0 ? "Nothing else loose can take it, so it is lost." : `${spareTo(spare.to, spare.n, "it")}.`}` }, { focusable: false });
  return (
    <span {...tip} data-spare={spare.n} role="img" aria-label={`${name}: ${spare.n} Fright to spare`} className="display" style={slipOnCard(PALETTE.cream)}>
      <Glyph name="scare" size={16} />{spare.n} SPARE
    </span>
  );
}

/** How many cards Top Hat draws for a card of his, whatever it is played on, for it leaves his hand empty (2026-12-28); null where it draws none. */
export const hatOf = (plays: readonly (PlayPreview | null)[]): number | null => (plays.length > 0 && plays.every((p) => p?.hat !== undefined) ? plays[0]!.hat! : null);

/** On a card of the hand, at its top edge: that playing it draws. */
export function HatMark(props: { readonly n: number; readonly name: string }) {
  const { n, name } = props;
  const tip = useTip({ title: `Draw ${n} ${n === 1 ? "card" : "cards"}`, line: `${name} leaves your hand empty, so ${TROPHIES.top_hat.name} draws.` }, { focusable: false });
  return (
    <span {...tip} data-hat-draws={n} data-preview="" role="img" aria-label={`${name}: draw ${n}`} className="display" style={slipOnCard(PALETTE.cream)}>
      <Glyph name="draw" size={16} />+{n}
    </span>
  );
}

/** The signs by which a thing takes all the Fright of a card more than once: how many times over, and why (mechanics/cage/foes/scp_079.ts, scp_106.ts). */
const OVER_AGAIN = {
  overflows: { times: TOO_MANY_TIMES, title: `It frightens SCP-079 ${numberWord(TOO_MANY_TIMES)} times over`, on: "data-too-many", why: (card: string) => `Its memory is full, and ${card} is one card too many for it.`, whyOn: "Its memory is full, and this card is one too many for it." },
  caught: { times: CAUGHT_TIMES, title: `It frightens SCP-106 ${numberWord(CAUGHT_TIMES)} times over`, on: "data-caught", why: (card: string) => `He is behind ${card}, and it catches him there.`, whyOn: "He is behind this card, and it catches him there." },
} as const satisfies Partial<Record<FoeSign["kind"], unknown>>;
export type OverAgain = keyof typeof OVER_AGAIN;
const isOverAgain = (kind: FoeSign["kind"]): kind is OverAgain => Object.hasOwn(OVER_AGAIN, kind);

/** By which of those signs a card of his, played on something, frightens a thing more than once, of what each play of it does; null for none. */
export const overAgain = (plays: readonly (PlayPreview | null)[]): OverAgain | null => plays.flatMap((p) => p?.does ?? []).map((s) => s.kind).find(isOverAgain) ?? null;
/** What a phone's tab says and draws of it. */
export const overAgainTab = (kind: OverAgain) => ({ label: OVER_AGAIN[kind].title, times: OVER_AGAIN[kind].times, attrs: { [OVER_AGAIN[kind].on]: "" } });

/** On a card of the hand, at its top edge: how many times over it frightens a thing now. */
export function TimesOver(props: { readonly kind: OverAgain; readonly name: string }) {
  const { title, why, times, on } = OVER_AGAIN[props.kind];
  const tip = useTip({ title, line: why(props.name) });
  return (
    <span {...tip} {...{ [on]: "" }} data-preview="" role="img" aria-label={`${props.name}: ${title}`} className="display" style={slipOnCard(PALETTE.lemon)}>
      <Glyph name="scare" size={16} />×{times}
    </span>
  );
}

/** What a card says that SCP-2006 has seen before (mechanics/cage/foes/scp_2006.ts), as asked, word for word, 2026-12-24. */
export const SEEN_SAYS = "It has seen this card before: it scares it half as much.";
/** On a card of the hand, at its top edge: it has been seen, so its Fright, which it shows, is half. */
export function SeenMark() {
  const tip = useTip({ title: "SCP-2006", line: SEEN_SAYS }, { focusable: false });
  return (
    <span {...tip} data-seen="" role="img" aria-label={SEEN_SAYS} className="display" style={slipOnCard(PALETTE.cream)}>
      <Glyph name="seen" size={20} />
    </span>
  );
}
/** What picking a card uses up while Clear the Shelves waits for his pick, in words. */
export const allGoneTip = ({ cards, block }: ByName, name: string): { readonly title: string; readonly line: string } => ({
  title: `Uses up ${cards === 1 ? "1 card" : `${cards} cards`}: ${block} Block`,
  line: `Every ${name} in your hand, your draw pile and your discard pile, better ones too.`,
});
/** On a card of the hand, at its top edge, while Clear the Shelves waits for his pick: how many cards its name uses up, and the Block of them all. */
export function AllGone(props: { readonly all: ByName; readonly name: string }) {
  const { cards, block } = props.all;
  const { title, line } = allGoneTip(props.all, props.name);
  const tip = useTip({ title, line }, { focusable: false });
  return (
    <span {...tip} data-all-gone={cards} data-preview="" role="img" aria-label={`${props.name}: ${title}`} className="display" style={slipOnCard(PALETTE.cream)}>
      <Glyph name="exhausted" size={16} />
      {cards}
      <Glyph name="block" size={16} style={{ marginLeft: 4 }} />
      {block}
    </span>
  );
}
/** The same on a phone's tab, at its foot, and how wide it is there. */
export const SEEN_W = 22;
export const SeenTab = (props: { readonly right: number }) => (
  <span data-seen="" role="img" aria-label={SEEN_SAYS} style={{ position: "absolute", right: props.right, bottom: 1, width: SEEN_W, boxSizing: "border-box", display: "inline-flex", justifyContent: "center", borderRadius: 3, border: `1.5px solid ${INK}`, background: PALETTE.cream, color: INK }}>
    <Glyph name="seen" size={14} />
  </span>
);

/** Over a thing that is up out of the held card's reach (mechanics/cage/foes/shoes.ts, vents.ts). */
export function Misses(props: { readonly who: string; readonly uid: number; readonly at: Rect; readonly u: number }) {
  return (
    <Said tip={{ title: "This card misses it", line: `Nothing this card does reaches ${props.who}, up out of its way. The rest of the card still works.` }} attrs={{ "data-misses": String(props.uid), "data-preview": "" }} at={props.at} style={{ display: "flex", justifyContent: "center" }}>
      <Tag faint u={props.u}>MISSES</Tag>
    </Said>
  );
}

/** Over a thing that waits a day by its own rule (mechanics/cage/foes/tomorrow.ts): when it runs in, now or as the card held would leave it. Nothing over any other. */
export function Due(props: { readonly x: CageThing; readonly after: ThingAfter | null; readonly at: Rect; readonly u: number }) {
  const { x, after } = props;
  const now = dueOf(x);
  const due = now ?? after?.due ?? null;
  if (due === null) return null;
  return (
    <Said tip={dueTip(due, x.push)} attrs={{ "data-due": due, "data-due-of": String(x.uid), ...(now !== null ? {} : { "data-preview": "" }) }} at={props.at} style={{ display: "flex", justifyContent: "center" }}>
      <Tag faint={now === null} u={props.u}>{DUE_WORDS[due]}</Tag>
    </Said>
  );
}

/** What SCP-914 makes of the card in it, in as few words as its right booth holds, and in a sentence. */
const MADE: Readonly<Record<MadeSign | "copy", { readonly tag: string; readonly line: string }>> = {
  copy: { tag: "A WRONG COPY", line: "A Wrong Copy walks out as your turn ends. Your card stays as it is." },
  refines: { tag: "UPGRADED", line: "It comes out upgraded for this fight." },
  doubles: { tag: `TWO, LOUD +${LOUDER}`, line: `It comes out as two for this fight, each Loud ${LOUDER} more.` },
  wrecks: { tag: "GONE", line: "It is gone for this fight." },
  halves: { tag: "HALF", line: "It comes out with half its numbers for this fight." },
  leaves: { tag: "NO CHANGE", line: "It is upgraded already, so it comes out as it was." },
};
/** What a machine makes of the card in it, by what the turn's end does; null where it does nothing with it. */
export const makes = (works: Works, dial: string | null, lost: boolean, out = false): MadeSign | "copy" | null => works.kind ?? (dial === EVEN && !lost && !out ? "copy" : null);

/** Where the doors of its two booths are in its figure's box (skin/big/scp_914.ts), how wide a card in one is, and the foot of the box, where a tag hides neither door nor dial. */
const DOORS = { left: 0.142, right: 0.825, y: 0.7, w: 0.2, foot: 0.9 } as const;
const COMES_OUT_MS = 1250;
/** Its card made better has a black bar on, that goes as the card stands before the door: so long from its start (black-bar.tsx). */
const BAR_OFF_MS = 430;
/** It is on its way back from its hits as it works. */
const HOME_AGAIN_MS = 120;
/** A made card comes out of the door, stands before it to be read, and goes to the discard pile; one that is gone comes apart where it stands. */
const COMES_OUT = `@keyframes beast-comes-out { 0% { transform: scale(.55); opacity: 0; } 14% { transform: scale(.7); opacity: 1; } 32%, 66% { transform: translate(var(--out-x), var(--out-y)) scale(1.18); opacity: 1; } 96% { opacity: 1; } 100% { transform: translate(var(--to-x), var(--to-y)) scale(.6); opacity: 0; } }
@keyframes beast-comes-apart { 0% { transform: scale(.55); opacity: 0; } 14% { transform: scale(.7); opacity: 1; } 32%, 48% { transform: translate(var(--out-x), var(--out-y)) scale(1.18); opacity: 1; } 100% { transform: translate(calc(var(--out-x) + var(--to-x)), var(--to-y)) scale(1.1) rotate(var(--turn)); opacity: 0; } }
@keyframes beast-made-tag { 0%, 20% { opacity: 0; } 32%, 80% { opacity: 1; } 100% { opacity: 0; } }`;

/**
 * SCP-914 (mechanics/cage/foes/scp_914.ts; asked for 2026-12-22, "seen before it is read"): its setting over it, the last
 * card aimed at it in its left booth, and at its right one what it will make of that. The card held stands in the booth in
 * place of the one there, pale, with what would become of it. As the turn ends the card comes out on the right as what it
 * has become and goes to the discard pile.
 */
export function Machine(props: { readonly t: Signed; readonly dial: string | null; readonly ends: readonly FoeSign[]; readonly small: SignsProps["small"]; readonly made: CageTold["made"]; readonly pile: Rect; readonly still: boolean; readonly stage: Rect; readonly u: number }) {
  const { t, dial, made, stage, u } = props;
  const door = (k: number): Point => ({ x: t.box.x + t.box.w * k, y: t.box.y + t.box.h * DOORS.y });
  const [left, right] = [door(DOORS.left), door(DOORS.right)];
  const wide = Math.round(t.box.w * DOORS.w);
  const now = worksOf(t.x, props.ends);
  const held = t.after?.inCage === true ? null : (t.after?.works ?? null);
  const works = made !== undefined ? null : (held ?? now);
  const faint = works !== null && works.card !== now?.card;
  const card = works === null ? null : props.small(works.card, { w: wide });
  const lost = (t.after?.move === undefined ? lostBy(t.x) : t.after.move.lost) !== null;
  // The third time round no Wrong Copy walks out, whatever is in it (as asked, 2026-12-25).
  const none = dial === EVEN && allOut(t.x.foe ?? {});
  const what = works === null ? null : makes(works, dial, lost || none);
  const preview = faint ? { "data-preview": "" } : {};
  const outTag = (kind: MadeSign | "copy", pale: boolean) => <Tag faint={pale} u={u}>{MADE[kind].tag}</Tag>;
  return (
    <>
      {dial !== null && (
        <Said tip={{ title: `Its dial is on ${dial}`, line: none ? EVEN_ALL_OUT : `It works on the last card you aim at it this turn. ${settingSays(dial) ?? ""}` }} attrs={{ "data-dial": dial }} at={tagAt(t, stage, u)} style={{ display: "flex", justifyContent: "center" }}>
          <Tag faint={false} u={u}>{dial.toUpperCase()}</Tag>
        </Said>
      )}
      {works !== null && card !== null && (
        <Said tip={{ title: `${card.name} is in it`, line: "The last card aimed at it this turn. Aim another at it and that one takes its place." }} attrs={{ "data-booth": String(works.card), ...preview }} at={{ x: left.x - card.w / 2, y: left.y - card.h / 2, w: card.w, h: card.h }} style={faint ? { outline: `2px dashed ${PALETTE.pink}`, outlineOffset: 2, borderRadius: 4, opacity: 0.86 } : {}}>
          <span aria-hidden="true" style={{ pointerEvents: "none" }}>{card.drawn}</span>
        </Said>
      )}
      {works !== null && (
        <Said tip={what === null ? { title: "It does nothing with it", line: lost ? "It has lost its move, so this card stays as it is." : "Two Wrong Copies have come out in this fight, so this card stays as it is." } : { title: `${card?.name ?? "Your card"}: ${MADE[what].tag.toLowerCase()}`, line: MADE[what].line }} attrs={{ "data-makes": what ?? "nothing", ...preview }} at={{ x: Math.min(right.x - 80 * u, stage.x + stage.w - 164 * u), y: t.box.y + t.box.h * DOORS.foot - 17 * u, w: 160 * u, h: 34 * u }} style={{ display: "flex", justifyContent: "center" }}>
          {what === null ? <Tag faint={faint} u={u}>NOTHING</Tag> : outTag(what, faint)}
        </Said>
      )}
      {made !== undefined && <ComesOut made={made} from={right} wide={wide} pile={props.pile} small={props.small} still={props.still} stage={stage} u={u} />}
    </>
  );
}

/** The card a machine worked on, out of its right booth: twice where it is two now, and in two halves where it is gone. */
function ComesOut(props: { readonly made: NonNullable<CageTold["made"]>; readonly from: Point; readonly wide: number; readonly pile: Rect; readonly small: SignsProps["small"]; readonly still: boolean; readonly stage: Rect; readonly u: number }) {
  const { made, from, pile, still, stage, u } = props;
  const card = props.small(made.card, { w: props.wide, out: true });
  if (card === null) return null;
  const gone = made.kind === "wrecks";
  const n = made.kind === "doubles" || gone ? 2 : 1;
  const at = { x: from.x - card.w / 2, y: from.y - card.h / 2, w: card.w, h: card.h };
  const floor = Math.min(stage.y + stage.h - at.y - card.h, 90 * u);
  const one = (i: number): CSSProperties => {
    const side = n === 1 ? 0 : i === 0 ? -1 : 1;
    const out = { x: gone ? 0 : side * card.w * 0.62, y: 26 * u };
    const to = gone ? { x: side * 30 * u, y: floor } : { x: pile.x + pile.w / 2 - from.x, y: pile.y + pile.h / 2 - from.y };
    const half: CSSProperties = !gone ? {} : { clipPath: i === 0 ? "polygon(0 0, 58% 0, 42% 34%, 60% 62%, 44% 100%, 0 100%)" : "polygon(58% 0, 100% 0, 100% 100%, 44% 100%, 60% 62%, 42% 34%)" };
    const vars = { "--out-x": `${out.x}px`, "--out-y": `${out.y}px`, "--to-x": `${to.x}px`, "--to-y": `${to.y}px`, "--turn": `${side * 38}deg` } as CSSProperties;
    return { ...half, ...(still ? { transform: `translate(${out.x}px, ${out.y}px)` } : { ...vars, animation: `${gone ? "beast-comes-apart" : "beast-comes-out"} ${COMES_OUT_MS}ms ease-in-out ${HOME_AGAIN_MS + i * (gone ? 0 : 90)}ms both` }) };
  };
  return (
    <span data-came-out={String(made.card)} data-made-as={made.kind} role="img" aria-label={`${card.name}: ${MADE[made.kind].line}`}>
      {!still && <style>{COMES_OUT}</style>}
      {Array.from({ length: n }, (_, i) => (
        <span key={i} aria-hidden="true" style={place(at, { zIndex: "var(--z-live)", pointerEvents: "none", ...one(i) })}>
          {/* One it has made better has its black bar on as it comes out, and the bar comes off as it stands to be read. */}
          {made.kind === "refines" && !still ? <BarOff w={card.w} h={card.h} after={BAR_OFF_MS} rate={1}>{card.drawn}</BarOff> : card.drawn}
        </span>
      ))}
      <span aria-hidden="true" style={place({ x: Math.min(from.x - 80 * u, stage.x + stage.w - 164 * u), y: at.y - 24 * u, w: 160 * u, h: 34 * u }, { zIndex: "var(--z-live)", display: "flex", justifyContent: "center", pointerEvents: "none", ...(still ? {} : { animation: `beast-made-tag ${COMES_OUT_MS}ms linear ${HOME_AGAIN_MS}ms both` }) })}>
        <Tag faint={false} u={u}>{MADE[made.kind].tag}</Tag>
      </span>
    </span>
  );
}

/** From the slam, when the cards come out, how long each is on its way, and how much later than the one before, in ms at Normal. */
export const COMES_BACK = { at: 170, ms: 1050, next: 30 } as const;
const COMES_BACK_CSS = `@keyframes beast-comes-back { 0% { transform: scale(.2); opacity: 0; } 8% { opacity: 1; } 42%, 52% { transform: translate(var(--out-x), var(--out-y)) rotate(var(--turn)) scale(1.1); opacity: 1; } 94% { opacity: 1; } 100% { transform: translate(var(--to-x), var(--to-y)) scale(.34); opacity: 0; } }
@keyframes beast-pile-takes { 0% { transform: scale(1); opacity: 0; } 30% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1.3); opacity: 0; } }`;
/**
 * All that SCP-3125's field took from his hand comes back out of it at once as the door shuts on it (as asked, 2026-12-23):
 * thrown out in a ring round it, then home to the discard pile, where the cards lie, which is seen to take them. `rate`:
 * how much of its length each takes at the replay's speed. Nothing with motion off.
 */
export function ComesBack(props: { readonly cards: readonly number[]; readonly from: Point; readonly pile: Rect; readonly small: SignsProps["small"]; readonly stage: Rect; readonly rate: number; readonly u?: number }) {
  const { from, stage, rate, u = 1 } = props;
  const n = props.cards.length;
  // The pile is read where the page has drawn it: a phone's stands in its bar, of no place in the layout.
  const here = useRef<HTMLSpanElement>(null);
  const [pile, setPile] = useState(props.pile);
  useLayoutEffect(() => {
    const own = here.current?.getBoundingClientRect(), to = document.querySelector(`[data-zone="${ZONE.discard}"]`)?.getBoundingClientRect();
    if (own === undefined || to === undefined || own.width === 0) return;
    const k = 100 / own.width;
    setPile({ x: (to.x - own.x) * k, y: (to.y - own.y) * k, w: to.width * k, h: to.height * k });
  }, [n === 0]);
  if (n === 0 || rate === 0) return null;
  const drawn = props.cards.flatMap((uid) => { const card = props.small(uid); return card === null ? [] : [{ uid, card }]; });
  const time = (ms: number): string => `${Math.round(ms * rate)}ms`;
  return (
    <div data-comes-back={String(n)} aria-hidden="true">
      <style>{COMES_BACK_CSS}</style>
      <span ref={here} style={place({ x: 0, y: 0, w: 100, h: 1 }, { visibility: "hidden", pointerEvents: "none" })} />
      {drawn.map(({ uid, card }, i) => {
        // Over the floor and never off the stage: a wide half ring, the first of them on its left.
        const turn = n === 1 ? 0 : i / (n - 1) - 0.5, a = turn * Math.PI * 1.15;
        const x = Math.sin(a) * 250 * u, y = Math.max(stage.y + card.h / 2 + 8 - from.y, -Math.cos(a) * 170 * u);
        const vars = { "--out-x": `${x}px`, "--out-y": `${y}px`, "--turn": `${turn * 50}deg`, "--to-x": `${pile.x + pile.w / 2 - from.x}px`, "--to-y": `${pile.y + pile.h / 2 - from.y}px` } as CSSProperties;
        return (
          <span key={uid} style={place({ x: from.x - card.w / 2, y: from.y - card.h / 2, w: card.w, h: card.h }, { ...vars, zIndex: "var(--z-live)", pointerEvents: "none", animation: `beast-comes-back ${time(COMES_BACK.ms)} cubic-bezier(.3,.1,.3,1) ${time(COMES_BACK.at + i * COMES_BACK.next)} both` })}>{card.drawn}</span>
        );
      })}
      <span style={place(pile, { zIndex: "var(--z-live)", pointerEvents: "none", boxSizing: "border-box", border: "3px solid var(--on-plate)", borderRadius: 10, animation: `beast-pile-takes ${time(420)} ease-out ${time(COMES_BACK.at + COMES_BACK.ms - 60)} both` })} />
    </div>
  );
}

/** The things the card held misses whole, of the signs of its play. */
export const missedBy = (does: readonly FoeSign[]): readonly number[] => does.flatMap((s) => (s.kind === "misses" && "thing" in s.on ? [s.on.thing] : []));

/** The signs drawn in the room on a phone too, so that no thing's line says one of them again. */
export const IN_THE_ROOM: readonly FoeSign["kind"][] = ["pulled", "stepsOut", "sits", "strikes", "snaps", "sorry", "topples", "overIt", "pops"];
/** The signs said over a thing on a desk, so that its plate says none of them again. A phone's line has the rest alone. */
export const OVER_IT: readonly FoeSign["kind"][] = ["blanks", "forgets", "caps", "misses", "rolls", "harder", "overflows", "caught", ...IN_THE_ROOM];

/** The signs of a kind as the turn ends, `faint` where only the card held would bring them. */
export const endingOf = (kind: FoeSign["kind"], ends: readonly FoeSign[], now: readonly FoeSign[]): readonly { readonly s: FoeSign; readonly faint: boolean }[] => ends.filter((s) => s.kind === kind).map((s) => ({ s, faint: !now.some((x) => x.kind === kind && x.foe === s.foe && x.n === s.n && JSON.stringify(x.on) === JSON.stringify(s.on)) }));
/** Who steps out of the other doorway, for `OtherDoorway`, of the signs that say so. */
export const doorwayOf = (out: ReturnType<typeof endingOf>): { readonly foe: number; readonly faint: boolean } | null => (out[0] === undefined ? null : { foe: out[0].s.foe, faint: out[0].faint });

/** Every sign of the things' own rules that stands in the room. */
export function Signs(props: SignsProps) {
  const u = props.u ?? 1;
  const loose = props.things.filter((t) => !t.x.inCage);
  const w = 48 * u;
  const lands = landsOn(props.preview);
  const [aimed, big] = [loose.find((t) => t.x.uid === lands?.from), loose.find((t) => t.x.uid === lands?.to)];
  const bend = aimed === undefined || big === undefined ? null : ([aimed, big] as const);
  // What leans now, or with nothing leaning yet, what would once the card held has run something in.
  const leaning = loose.filter((t) => t.x.leans === true);
  const wouldLean = loose.filter((t) => props.preview !== null && t.after?.leans === true);
  const leanN = leaning.length > 0 ? leaning.reduce((n, t) => n + t.x.push, 0) : wouldLean.reduce((n, t) => n + (t.after?.push ?? 0), 0);
  // One hush a side, however many of them stand there.
  const quiet = props.things.map((t) => t.x).filter((x) => x.foe?.ask === "quiet");
  const hushes = [true, false].flatMap((inside) => quiet.filter((x) => x.inCage === inside).slice(0, 1));
  const does = props.preview?.does ?? props.sure;
  const ate = (uid: number): number | null => does.find((s) => s.foe === uid && (s.kind === "eatsInside" || s.kind === "eatsOutside"))?.n ?? null;
  const ending = (kind: FoeSign["kind"]) => endingOf(kind, props.ends, props.endsNow);
  // A ram of the card held itself, one that shuts a door in the middle of the turn, else the turn's end's.
  const midRams = does.filter((s) => s.kind === "rams").map((s) => ({ s, faint: true }));
  const rams = midRams.length > 0 ? midRams : ending("rams");
  const barks = does.find((s) => s.kind === "barks");
  // What rolls off a chair with the card held, or as the turn ends with what is typed.
  const rolls = [...does.filter((s) => s.kind === "rolls").map((s) => ({ s, faint: true })), ...ending("rolls")].flatMap(({ s, faint }) => {
    const [from, to] = [props.things.find((t) => t.x.uid === s.foe), props.things.find((t) => "thing" in s.on && t.x.uid === s.on.thing)];
    return from === undefined || to === undefined ? [] : [{ n: s.n ?? 0, from, to, faint }];
  });
  const goesOn = Object.entries(props.preview?.things ?? {}).flatMap(([uid, { spare }]) => {
    const from = props.things.find((t) => t.x.uid === Number(uid));
    return (spare?.to ?? []).flatMap(({ uid: on, n }) => {
      const to = props.things.find((t) => t.x.uid === on);
      return from === undefined || to === undefined ? [] : [{ n, from, to, faint: true, spare: true as const }];
    });
  });
  const { counted } = props.bars;
  const nameOf = (uid: number): string => props.things.find((t) => t.x.uid === uid)?.x.name ?? "It";
  // Whom the turn's end itself brings into the cage before its door is judged.
  const then = (props.preview?.door ?? props.door)?.then?.inside ?? [];
  const comesIn = (x: Pick<CageThing, "uid" | "inCage">): boolean => !x.inCage && then.includes(x.uid);
  return (
    <>
      {hushes.map((x) => <Hush key={String(x.inCage)} who={x.name} inside={x.inCage} eats={ate(x.uid)} cage={props.cage} stage={props.stage} mouth={props.mouth} u={u} />)}
      {bend !== null && <Bends hand={props.hand} aimed={bend[0].box} big={bend[1].box} stage={props.stage} u={u} />}
      {leanN > 0 && <Leans n={leanN} who={(leaning.length > 0 ? leaning : wouldLean).map((t) => t.x.name)} faint={leaning.length === 0} cage={props.cage} u={u} />}
      {props.things.map((t) => (t.x.foe?.ask === "scp_106" ? <Sunk key={`sunk-${t.x.uid}`} who={t.x.name} uid={t.x.uid} holds={t.x.foe.holds ?? []} told={props.told} small={props.small} of={thingFigure(t.x.uid)} figure={t.box} stage={props.stage} head={t.head} u={u} /> : null))}
      {loose.map((t) => {
        const cards = t.x.foe?.ask === "scp_106" ? [] : (t.x.foe?.holds ?? []).flatMap((c) => props.small(c) ?? []);
        // On his way in he has let go of them: his place on the page is in the cage by then, and no net hangs before that.
        return cards.length === 0 || t.box.x + t.box.w / 2 < props.cage.x + props.cage.w ? null : <Net key={`net-${t.x.uid}`} who={t.x.name} cards={cards} by={t.box} stage={props.stage} u={u} />;
      })}
      <Houses things={props.things} preview={props.preview} cage={props.cage} stage={props.stage} u={u} />
      {loose.map((t) => {
        const cap = does.find((s) => s.kind === "caps" && "thing" in s.on && s.on.thing === t.x.uid)?.n;
        return cap === undefined ? null : (
          <Said key={`cap-${t.x.uid}`} tip={{ title: `${cap} Fright at most`, line: "One card gives it that much and no more, its Loud too. The rest of this card's Fright on it is lost." }} attrs={{ "data-cap": String(cap), "data-preview": "" }} at={tagAt(t, props.stage, u)} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint u={u}>{cap} AT MOST</Tag>
          </Said>
        );
      })}
      {props.things.filter((t) => missedBy(does).includes(t.x.uid) || props.fates?.misses.includes(t.x.uid) === true).map((t) => <Misses key={`misses-${t.x.uid}`} who={t.x.name} uid={t.x.uid} at={tagAt(t, props.stage, u)} u={u} />)}
      {ending("walksIn").flatMap(({ s, faint }) => loose.filter((t) => t.x.uid === s.foe && t.in !== true).map((t) => <WalksIn key={`walks-${s.foe}`} t={t} faint={faint} cage={props.cage} stage={props.stage} u={u} />))}
      <OtherDoorway things={props.things} out={doorwayOf(ending("stepsOut"))} door={props.preview?.door ?? props.door} held={props.preview !== null} cage={props.cage} u={u} />
      <Pulls things={props.things} ends={ending("pulled")} cage={props.cage} stage={props.stage} u={u} />
      <AtTheDoor things={props.things} kase={props.kase} him={props.atDoor} tips={props.held !== true} does={does} cage={props.cage} stage={props.stage} u={u} />
      <Threads things={props.things} stage={props.stage} u={u} />
      {props.door !== null && <OutAtTheGate things={props.things} door={props.door} then={props.preview?.door ?? null} cage={props.cage} u={u} />}
      {counted !== undefined && <NewBars n={props.bars.bars - counted.bars} old={counted.bars} who={counted.by} faint={props.bars.then} cage={props.cage} u={u} />}
      {rams.length > 0 && <Rams n={rams.reduce((n, { s }) => n + (s.n ?? 0), 0)} block={midRams.length > 0 ? props.block.now : props.block.end} who={nameOf(rams[0]!.s.foe)} faint={rams.every((r) => r.faint)} him={props.him} u={u} />}
      {props.preview?.strikes !== undefined && <Strikes blow={props.preview.strikes} who={nameOf(props.preview.strikes.by)} him={props.him} u={u} />}
      {[...rolls, ...goesOn].map((r, i) => <Rolls key={`rolls-${r.from.x.uid}-${r.to.x.uid}-${i}`} {...r} stage={props.stage} u={u} />)}
      {loose.map((t) => {
        const n = does.filter((s) => s.kind === "harder" && "thing" in s.on && s.on.thing === t.x.uid).reduce((a, s) => a + (s.n ?? 0), 0);
        return n === 0 ? null : (
          <Said key={`harder-${t.x.uid}`} tip={{ title: `Hits ${n} harder`, line: `It handed you this card. Play it again and each of its hits grows by ${n}, for the fight.` }} attrs={{ "data-harder-on": String(t.x.uid), "data-harder-n": String(n), "data-preview": "" }} at={tagAt(t, props.stage, u)} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint u={u}>HITS <Glyph name="hit" size={17 * u} />+{n}</Tag>
          </Said>
        );
      })}
      {loose.map((t) => {
        const again = does.find((s) => isOverAgain(s.kind) && s.foe === t.x.uid);
        if (again === undefined) return null;
        const { on, times, whyOn } = OVER_AGAIN[again.kind as OverAgain];
        return (
          <Said key={`again-${t.x.uid}`} tip={{ title: `${again.n} Fright more`, line: whyOn }} attrs={{ [`${on}-on`]: String(t.x.uid), "data-preview": "" }} at={tagAt(t, props.stage, u)} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint u={u}><Glyph name="scare" size={18 * u} />×{times}</Tag>
          </Said>
        );
      })}
      <WhoGoes things={props.things} preview={props.preview} stays={props.fates?.stays ?? []} back={props.back ?? []} cage={props.cage} stage={props.stage} u={u} />
      <GetsOut things={props.things} preview={props.preview} cage={props.cage} stage={props.stage} u={u} />
      <LetsOut things={props.things} preview={props.preview} stage={props.stage} u={u} />
      {props.things.flatMap((t) => {
        const n = props.typed[String(t.x.uid)];
        if (n === undefined) return [];
        // Over what is loose, by its next move; on what is in the cage, where the moves stand in one row over the bars.
        const at = t.x.inCage ? { x: t.box.x + t.box.w / 2 - 32 * u, y: t.box.y + t.box.h * 0.3 } : { x: Math.max(props.stage.x + 4 * u, t.head.x - 112 * u), y: t.head.y - 32 * u };
        const by = props.ends.find((s) => s.kind === "types")?.foe;
        const tip = { title: `${n} more Fright as your turn ends`, line: `${by === undefined ? "It" : nameOf(by)} plays your loudest card back, and its noise lands on this one again.${comesIn(t.x) ? COMES_IN : ""}` };
        return [
          <Said key={`typed-${t.x.uid}`} tip={tip} attrs={{ "data-typed-on": String(t.x.uid), "data-typed-n": String(n), "data-preview": "" }} at={{ ...at, w: 66 * u, h: 32 * u }} style={{ display: "flex", justifyContent: "center" }}>
            <TypedSlip n={n} u={u} />
          </Said>,
        ];
      })}
      {loose.map((t) => {
        // By its next move, over what a Sound Man types on it where it has that too.
        const at = { x: Math.max(props.stage.x + 4 * u, t.head.x - 112 * u), y: t.head.y - (props.typed[String(t.x.uid)] === undefined ? 32 : 66) * u, w: 66 * u, h: 32 * u };
        return <Alone key={`alone-${t.x.uid}`} uid={t.x.uid} n={props.alone[String(t.x.uid)]} door={props.doorGives[String(t.x.uid)]} at={at} u={u} />;
      })}
      {props.things.flatMap((t) => {
        if (barks?.to?.includes(t.x.uid) !== true) return [];
        // On the other side of its next move from what is typed on it; over that move where a raised hand or the room's edge leaves no place beside it; and under the typed slip in the cage.
        const edge = props.stage.x + props.stage.w - 116 * u;
        const beside = !handUp(t.x) && t.head.x + 44 * u <= edge;
        // Over the tag that says when it runs in, where it wears one (2026-12-22: the last of three dogs hid it).
        const over = (dueOf(t.x) ?? t.after?.due) === undefined ? 72 : 112;
        const at = t.x.inCage ? { x: t.box.x + t.box.w / 2 - 56 * u, y: t.box.y + t.box.h * 0.3 + 36 * u } : beside ? { x: t.head.x + 44 * u, y: t.head.y - 32 * u } : { x: Math.min(t.head.x - 56 * u, edge), y: t.head.y - over * u };
        const tip = { title: `${barks.n ?? 0} more from the barking`, line: "The Foxhound barks along, so this card's noise lands that much harder on this one. The card is no louder for it." };
        return [
          <Said key={`barks-${t.x.uid}`} tip={tip} attrs={{ "data-barks-on": String(t.x.uid), "data-barks-n": String(barks.n ?? 0), "data-preview": "" }} at={{ ...at, w: 112 * u, h: 32 * u }} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint u={u}>WOOF +{barks.n ?? 0}</Tag>
          </Said>,
        ];
      })}
      {ending("blanks").flatMap(({ s, faint }) =>
        loose.filter((t) => t.x.uid === s.foe && "cards" in s.on).map((t) => {
          const cards = "cards" in s.on ? s.on.cards.length : 0, n = cards * (s.n ?? 0), goes = comesIn(t.x);
          return (
            <Said key={`blanks-${s.foe}`} tip={{ title: `${n} more Fright as your turn ends`, line: `${s.n ?? 0} for each of the ${cards === 1 ? "one card" : `${numberWord(cards)} cards`} left in your hand.${goes ? COMES_IN : ""}` }} attrs={{ "data-blanks": String(n), "data-blanks-of": String(s.foe), ...(goes ? { "data-comes-in": "" } : {}), ...(faint ? { "data-preview": "" } : {}) }} at={tagAt(t, props.stage, u)} style={{ display: "flex", justifyContent: "center" }}>
              <Tag faint={faint} u={u}><Glyph name="scare" size={17 * u} />+{n}{goes && <Glyph name="into" size={19 * u} />}</Tag>
            </Said>
          );
        }),
      )}
      {ending("forgets").flatMap(({ s, faint }) =>
        loose.filter((t) => t.x.uid === s.foe).map((t) => (
          <Said key={`forgets-${s.foe}`} tip={{ title: "It forgets as your turn ends", line: `All ${s.n ?? 0} Fright on it is gone next turn unless it runs in now.` }} attrs={{ "data-forgets": String(s.n ?? 0), "data-forgets-of": String(s.foe), ...(faint ? { "data-preview": "" } : {}) }} at={tagAt(t, props.stage, u)} style={{ display: "flex", justifyContent: "center" }}>
            <Tag faint={faint} u={u}>FORGETS <Glyph name="scare" size={17 * u} />{s.n ?? 0}</Tag>
          </Said>
        )),
      )}
      {loose.map((t) => {
        const now = handUp(t.x);
        const then = t.after !== null && t.after.waits === true && !now;
        if (!now && !then) return null;
        return (
          <Said key={t.x.uid} tip={tipOf(t.x.name, keptTip(t.x, now))} attrs={{ "data-hand-up": String(t.x.uid), ...(now ? {} : { "data-preview": "" }) }} at={{ x: Math.min(t.head.x + 50 * u, props.stage.x + props.stage.w - w - 4 * u), y: t.head.y - 36 * u, w, h: w * 1.33 }}>
            <HandUp w={w} faint={!now} />
          </Said>
        );
      })}
      {loose.map((t) => (t.dial === undefined ? null : <Machine key={`machine-${t.x.uid}`} t={t} dial={t.dial} ends={props.endsNow} small={props.small} made={props.made?.foe === t.x.uid ? props.made : undefined} pile={props.pile} still={props.still} stage={props.stage} u={u} />))}
      {loose.map((t) => (t.x.foe?.slip === undefined ? null : <HeldSlip key={`slip-${t.x.uid}`} who={t.x.name} uid={t.x.uid} slip={t.x.foe.slip} then={filledBy(t.x.foe.slip, does, t.x.uid)} figure={t.box} u={u} />))}
      {loose.map((t) => <Due key={t.x.uid} x={t.x} after={t.after} at={tagAt(t, props.stage, u)} u={u} />)}
    </>
  );
}

/** Said of one that the turn's end itself brings into the cage. */
const COMES_IN = " That breaks it, so it runs in, and your bars have to hold it at that door.";

/** What a card costs him if it is left in his hand, all together, of what the turn's end does; or, of the kind `blanks`, the Fright it then gives (mechanics/cage/foes/ink.ts). Null where it does nothing. */
export function cutOf(ends: readonly FoeSign[], card: number, kind: "cuts" | "blanks" = "cuts"): FoeSign | null {
  const cuts = ends.filter((s) => s.kind === kind && "cards" in s.on && s.on.cards.includes(card));
  return cuts[0] === undefined ? null : { ...cuts[0], on: { cards: [card] }, n: cuts.reduce((n, s) => n + (s.n ?? 0), 0) };
}

/** Who on the board minds a card he keeps, by the rules that do: a price for it (mechanics/cage/foes/grub.ts `priceOfKept`), or its blank side (ink.ts). */
const MINDS = { price: ["clerk", "grub"], blank: ["ink"] } as const;
const minding = (cage: CageTurn["cage"] | null, what: keyof typeof MINDS): readonly CageThing[] => cage?.things.filter((x) => (MINDS[what] as readonly string[]).includes(x.foe?.ask ?? "")) ?? [];
/** Their names, each kind once and without its number, for the hover of what hangs on the card. */
export const whoMinds = (cage: CageTurn["cage"] | null, what: keyof typeof MINDS): string => nameList([...new Set(minding(cage, what).map((x) => x.name.replace(/ \d$/, "")))]);

/**
 * Whether everyone on the board who takes a price for a card he keeps is in the cage as the door is judged, as the turn stands or
 * after each play of a card held: a card left in his hand then costs him nothing, and its slip goes pale (the coordinator, 2026-12-22).
 */
export function clerksIn(cage: CageTurn["cage"] | null, plays: readonly (PlayPreview | null)[] = []): boolean {
  const clerks = minding(cage, "price");
  const inside = (x: (typeof clerks)[number], p: PlayPreview | null): boolean => (p ?? cage)?.door.then?.inside.includes(x.uid) ?? p?.things[String(x.uid)]?.inCage ?? x.inCage;
  return clerks.length > 0 && (plays.length === 0 ? [null] : plays).every((p) => clerks.every((x) => inside(x, p)));
}
/** The red of a slip that costs him something, and of a pale one. */
export const slipRed = (n: number): string => (n > 0 ? PALETTE.greaseRed : `color-mix(in srgb, ${PALETTE.greaseRed} 38%, var(--chip))`);

/** The stamp of whoever takes the price comes down as it does (skin/foe-acts.ts `cuts`). */
const STAMPED = "@keyframes beast-stamped { from { transform: scale(2.4) rotate(9deg); } }";
const COMES_DOWN = { ms: 130, after: FOE_LEAD - 100 } as const;

/** What the slip under a card says when pointed at: what the card costs him if it is left in his hand, or, `brings`, as he plays it. */
function slipWords(n: number, who: string, brings: Blow["kind"] | undefined): TipWords {
  if (brings === "snaps") return { title: `SCP-173 hits you for ${n} as you play this`, line: `${NO_MORE}${n > 0 ? "" : " Your Block takes all of the hit."}` };
  if (brings !== undefined) return { title: `It hits you for ${n} as you play this`, line: n > 0 ? "This card brings it the last step, and then it is right behind you." : "This card brings it right behind you, and your Block takes all of the hit." };
  return n > 0 ? { title: `Left in your hand: ${n}`, line: `${who} hits you for ${n} if this card is still here as your turn ends.` } : { title: "Left in your hand: 0", line: `With ${who} in the cage, this card costs you nothing.` };
}

/** How far the slip of what a kept card costs and the sheet of what it gives stand aside for each other, where a card has both. */
const ASIDE = 41;
/**
 * The Fright a card gives SCP-2303 if it is left in his hand (mechanics/cage/foes/ink.ts): a blank sheet under the card's foot, where the
 * red slip hangs; `beside` that one, where the card has both.
 */
export function BlankSheet(props: { readonly n: number; readonly who: string; readonly w: number; readonly h: number; readonly spine: boolean; readonly beside: boolean }) {
  const { n, who } = props;
  const tip = useTip({ title: `Left in your hand: ${n} Fright`, line: `${who} takes ${n} Fright if this card is still here as your turn ends.` }, { focusable: false, acts: true });
  const small = props.spine || props.w < 110;
  const { w, h, px, top, left } = small
    ? { w: Math.min(44, props.w - 4), h: 28, px: 17, top: props.h * 0.3 + (props.beside ? 18 : -14), left: 2 }
    : { w: 72, h: 34, px: 22, top: props.h - 11, left: (props.w - 72) / 2 + (props.beside ? ASIDE : 0) };
  return (
    <span {...tip} data-blank={String(n)} data-preview="" aria-hidden="true" className="display" style={{ position: "absolute", left, top, width: w, height: h, transform: "rotate(2deg)", color: INK }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M2 2H${w - 11}L${w - 2} 11V${h - 2}H2Z`} fill={PALETTE.sheet} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <path d={`M${w - 11} 2V11H${w - 2}`} fill={PALETTE.cream} stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      </svg>
      <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: small ? 1 : 3, width: "100%", height: "100%", fontSize: px, lineHeight: 1 }}>
        <Glyph name="scare" size={px} />
        {n}
      </span>
    </span>
  );
}

/**
 * What a card costs him if it is left in his hand (SCP-7416): a red slip under the card's foot, clear of its words (on its picture, for what it `brings`), and
 * a card played takes its slip along; at 0 it is pale (`clerksIn`). `was`: it hits him for it now, and the stamp
 * `comes` down on the middle of the card, or `lies` there with motion off. `beside`: a blank sheet hangs there too (`BlankSheet`).
 */
export function CutStamp(props: { readonly n: number; readonly who?: string; readonly beside?: boolean; readonly w: number; readonly h: number; readonly spine: boolean; readonly was?: "comes" | "lies"; /** It is what the card itself brings down on him, and how (from-far.ts `blowOf`), and not what is cut for one left in his hand. */ readonly brings?: Blow["kind"] | undefined }) {
  const { was } = props;
  const tip = useTip(slipWords(props.n, props.who ?? "It", props.brings), { focusable: false, acts: true });
  const moves: CSSProperties = was === "comes" ? { animation: `beast-stamped ${COMES_DOWN.ms}ms ease-in ${COMES_DOWN.after}ms backwards` } : {};
  const slip = slipRed(props.n);
  const small = props.spine || props.w < 110;
  const { w, h, px, top, turn } = small
    ? { w: Math.min(44, props.w - 4), h: 28, px: 17, top: props.h * 0.3 - 14, turn: -11 }
    // What the card itself brings down stands on its picture, whole and clear of its words: under the foot the page's edge cut it (2026-12-25).
    : props.brings !== undefined
      ? { w: 84, h: 40, px: 27, top: props.h * 0.18, turn: -6 }
    : was === undefined
      ? { w: 72, h: 34, px: 22, top: props.h - 11, turn: -3 }
      : { w: 92, h: 50, px: 32, top: props.h * 0.39 - 25, turn: -11 };
  return (
    <span {...(was === undefined ? { ...tip, [props.brings !== undefined ? "data-brings" : "data-cut"]: String(props.n), "data-preview": "" } : { "data-was-cut": String(props.n) })} aria-hidden="true" className="display" style={{ position: "absolute", left: small ? 2 : props.brings !== undefined ? 10 : (props.w - w) / 2 - (props.beside === true && was === undefined ? ASIDE : 0), top, width: w, height: h, boxSizing: "border-box", padding: small || was !== undefined ? 3 : 2, borderRadius: 6, border: `3px solid ${slip}`, background: was === undefined ? "var(--chip)" : "color-mix(in srgb, var(--chip) 88%, transparent)", color: slip, transition: "color var(--t-fast), border-color var(--t-fast)", transform: `rotate(${turn}deg)`, ...(was === undefined ? {} : { pointerEvents: "none" }), ...moves }}>
      {was === "comes" && <style>{STAMPED}</style>}
      <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: small ? 1 : 4, width: "100%", height: "100%", boxSizing: "border-box", border: `1.5px solid ${slip}`, borderRadius: 3, fontSize: px, lineHeight: 1 }}>
        <Glyph name="hit" size={px} />
        {props.n}
      </span>
    </span>
  );
}

/** The push of what leans on the bars from outside (mechanics/cage/foes/big_moth.ts), at the foot of the cage's far bars: a wide arrow against them, with its number. */
function Leans(props: { readonly n: number; readonly who: readonly string[]; readonly faint: boolean; readonly cage: Rect; readonly u: number }) {
  const { n, faint, cage, u } = props;
  const [w, h] = [92 * u, 50 * u];
  const arrow = "M2 25L30 3V14H88V36H30V47Z";
  const one = props.who.length === 1;
  const tip = { title: `Pushes from outside: ${n}`, line: `${nameList(props.who)} ${one ? "pushes" : "push"} on the bars from out here while anything is in the cage. The door counts it.` };
  return (
    <Said tip={tip} attrs={{ "data-leans": String(n), ...(faint ? { "data-preview": "" } : {}) }} at={{ x: cage.x + cage.w - 8 * u, y: cage.y + cage.h * 0.66, w, h }}>
      <svg width={w} height={h} viewBox="0 0 92 50" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={arrow} fill={PALETTE.lemon} stroke={faint ? PALETTE.pink : INK} strokeWidth={faint ? 3 : 3.5} strokeLinejoin="round" strokeDasharray={faint ? "6 4" : undefined} />
      </svg>
      <span className="display" style={{ position: "absolute", left: 26 * u, right: 6 * u, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center", color: INK, fontSize: 24 * u, lineHeight: 1 }}>{n}</span>
    </Said>
  );
}

/** How far left of his middle the net under the Red Right Hand's gun hangs, and how high the hook it hangs on is over his feet, in his heights (skin/units2.ts). */
const HOOK = { left: 0.28, up: 0.64 } as const;
/** The Red Right Hand's net with his cards in it (mechanics/cage/foes/security.ts), where it hangs under his gun: over the one he holds. */
function Net(props: { readonly who: string; readonly cards: readonly Small[]; readonly by: Rect; readonly stage: Rect; readonly u: number }) {
  const { cards, by, stage, u } = props;
  const [cw, ch] = [Math.max(...cards.map((c) => c.w)), Math.max(...cards.map((c) => c.h))];
  const step = cw * 0.62;
  const [pad, top] = [12 * u, 30 * u];
  const w = cw + step * (cards.length - 1) + 2 * pad;
  const h = ch + top + pad;
  const x = Math.max(stage.x + 4 * u, by.x + by.w / 2 - HOOK.left * by.h - w / 2);
  const y = Math.min(stage.y + stage.h - h - 4 * u, by.y + by.h * (1 - HOOK.up));
  const bag = `M${w / 2 - 9} 14C${w * 0.2} 18 2 ${top} 3 ${top + ch * 0.5}C4 ${h - 6} ${w * 0.2} ${h - 2} ${w / 2} ${h - 2}S${w - 4} ${h - 6} ${w - 3} ${top + ch * 0.5}C${w - 2} ${top} ${w * 0.8} 18 ${w / 2 + 9} 14Z`;
  const id = `net-${Math.round(by.x)}`;
  const gap = 25 * u;
  const cords = Array.from({ length: Math.ceil((w + h) / gap) }, (_, i) => `M${i * gap - h} 0L${i * gap} ${h}M${i * gap} 0L${i * gap - h} ${h}`).join("");
  const names = nameList(cards.map((c) => c.name));
  const tip = { title: "In his net", line: `${props.who} has ${names}. ${cards.length === 1 ? "It comes" : "They come"} back to your hand as he runs into the cage.` };
  return (
    <Said tip={tip} attrs={{ "data-net": String(cards.length) }} at={{ x, y, w, h }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={bag} fill={INK} fillOpacity={0.42} />
      </svg>
      {cards.map((c, i) => (
        <span key={c.name + String(i)} aria-hidden="true" style={{ position: "absolute", left: pad + i * step, top, width: c.w, height: c.h, transform: `rotate(${(i - (cards.length - 1) / 2) * 7}deg)`, pointerEvents: "none" }}>
          {c.drawn}
        </span>
      ))}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <clipPath id={id}><path d={bag} /></clipPath>
        <g clipPath={`url(#${id})`} fill="none">
          <path d={cords} stroke={INK} strokeWidth={3 * u} strokeOpacity={0.6} />
          <path d={cords} stroke={PALETTE.steel} strokeWidth={1.6 * u} />
        </g>
        <path d={bag} fill="none" stroke={INK} strokeWidth={5 * u} strokeLinejoin="round" />
        <path d={bag} fill="none" stroke={PALETTE.steel} strokeWidth={2 * u} strokeLinejoin="round" />
        <path d={`M${w / 2 - 9} 14L${w / 2} 0L${w / 2 + 9} 14Z`} fill={PALETTE.steel} stroke={INK} strokeWidth={3 * u} strokeLinejoin="round" />
      </svg>
    </Said>
  );
}

/** What Monster in the Vents gives each thing as the turn ends: with the card held played where there is one way to play it, else as the turn stands. */
export const aloneNow = (held: readonly (PlayPreview | null)[], turn: CageTurn | null): Readonly<Record<string, number>> => (held.length === 1 ? held[0] : turn)?.alone ?? {};

/** The same of what Baby Monitor gives each as the door shuts (2026-12-28), until that is told. */
export const doorGivesNow = (held: readonly (PlayPreview | null)[], turn: CageTurn | null, told: CageTold | null | undefined): Readonly<Record<string, number>> => (told?.shut !== undefined ? null : held.length === 1 ? held[0] : turn)?.doorGives ?? {};

/** The Fright a thing gets as the turn ends, left alone (`n`) and from the door that shuts on others (`door`), or nothing where it gets none. */
export function Alone(props: { readonly uid: number; readonly n: number | undefined; readonly door: number | undefined; readonly at: Rect; readonly u: number }) {
  const { uid, n, door, u } = props;
  if (n === undefined && door === undefined) return null;
  const all = (n ?? 0) + (door ?? 0);
  const why = [...(n === undefined ? [] : ["Monster in the Vents scares whatever your cards have not frightened this turn."]), ...(door === undefined ? [] : [`${TROPHIES.baby_monitor.name} gives it ${door} as the door shuts. That never breaks it: it stops 1 short.`])];
  const tip = { title: `${all} Fright as your turn ends`, line: why.join(" ") };
  return (
    <Said tip={tip} attrs={{ ...(n === undefined ? {} : { "data-alone-on": String(uid), "data-alone-n": String(n) }), ...(door === undefined ? {} : { "data-at-door-on": String(uid), "data-at-door-n": String(door) }), "data-preview": "" }} at={props.at} style={{ display: "flex", justifyContent: "center" }}>
      <Tag faint u={u}><Glyph name="scare" size={18 * u} />{all}</Tag>
    </Said>
  );
}

/** What is played back, on a slip of a machine's paper with the holes down both sides: his noise, once more. */
function TypedSlip(props: { readonly n: number; readonly u: number }) {
  const { n, u } = props;
  const holes: CSSProperties = { width: 5 * u, alignSelf: "stretch", backgroundImage: `radial-gradient(circle at 50% 50%, ${PALETTE.steelDark} 0 ${1.6 * u}px, transparent ${1.9 * u}px)`, backgroundSize: `${5 * u}px ${8 * u}px` };
  return (
    <span className="display" style={{ display: "inline-flex", alignItems: "center", gap: 3 * u, height: 30 * u, boxSizing: "border-box", padding: `0 ${3 * u}px`, background: "var(--chip)", color: "var(--on-chip)", border: `2px solid ${INK}`, borderRadius: 3, fontSize: 18 * u, lineHeight: 1, whiteSpace: "nowrap" }}>
      <span style={holes} />
      <Glyph name="loud" size={17 * u} />+{n}
      <span style={holes} />
    </span>
  );
}

/** The card somebody would play back as the turn ends (mechanics/cage/foes/hawk.ts), by uid, with its noise, how many of them play it, and the first of them. */
export function typedCard(signs: readonly FoeSign[]): { readonly card: number; readonly n: number; readonly times: number; readonly foe: number } | null {
  const by = signs.filter((s) => s.kind === "types");
  const first = by[0];
  return first === undefined || !("card" in first.on) ? null : { card: first.on.card, n: first.n ?? 0, times: by.length, foe: first.foe };
}

/** On the card somebody would play back: a key, struck, with the card's noise on it. */
export function TypedKey(props: { readonly n: number; readonly times: number; readonly who: string; readonly size: number; readonly style?: CSSProperties }) {
  const { n, times, who, size } = props;
  const again = times > 1 ? ` ${numberWord(times)} times` : " again";
  const tip = useTip({ title: `Your loudest card: Loud ${n}`, line: `${who} plays it back as your turn ends, and its noise lands${again}.` }, { focusable: false });
  return (
    <span {...tip} data-typed={String(n)} data-preview="" role="img" aria-label={`${who} plays this card back: Loud ${n}${again}`} className="display" style={{ position: "absolute", width: size, height: size, boxSizing: "border-box", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 1, borderRadius: size / 2, background: PALETTE.ink, color: PALETTE.paper, border: `${Math.max(2, size * 0.08)}px solid ${PALETTE.steel}`, boxShadow: `0 0 0 2px ${PALETTE.ink}, 0 4px 0 2px ${PALETTE.steelDark}`, fontSize: size * 0.42, lineHeight: 1, ...props.style }}>
      <Glyph name="loud" size={size * 0.38} />
      {n}
      {times > 1 && <span style={{ fontSize: size * 0.26 }}>×{times}</span>}
    </span>
  );
}
