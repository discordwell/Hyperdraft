// The spot's own trick on the page (mechanics/line/spots.ts; docs/yard/only-skating/spots.md "On the page"): the board on
// two chains under the run bar that says it, with what it pays; the chalk on the thing it is done to, or the button that
// lands the line there; and what happens as it is done: the thing moves, the pay goes where it goes, the board is taken up.
// Nobody says a word of it.

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Point, Rect } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { payOf } from "../mechanics/line/spot-verbs.ts";
import { payWords, rowOf } from "../mechanics/line/spots.ts";
import type { SpotPay, SpotTrickView } from "../mechanics/types.ts";
import type { FoeTrait } from "../../../packages/core/src/index.ts";
import { KINDS } from "../mechanics/types.ts";
import { GOES_WITH_IT, HOLD } from "./beats.tsx";
import { BestLine, Claim, EdgeWord, LAND, LINE_LOOK, LandHarm, afterLine, claimsOf, nextWide, tookWords, written } from "./line.tsx";
import type { NextLine } from "./line.tsx";
import { Num, ON_PAPER, WORSE_INK, WOULD_GO, wayInk, wouldCome } from "./num.tsx";
import { figure, whole } from "./sum.tsx";
import type { End, FightLayout, GlyphName, Landed, LineTurn, LineView, Paid, PlacePaid, Share } from "./shape.tsx";
import { ART, CONTROL, DROP, FIG, VALUE } from "./shape.tsx";
import { drawn as setDrawn } from "./skin/sets.ts";
import { type Chalk, asked, chalk, play, run, strike } from "./spot-play.ts";
import { foesPart } from "./phone/table.ts";
import { signOf, spotOfFight } from "./spots.ts";
import { clamp01, useSince } from "./sum.tsx";
import type { EndNumbers, Numbers } from "./would.ts";

// ---- what it pays, as pictures -----------------------------------------------------------------------------------------------

/** A pay as its pictures and its number: on the board, on the map's stop, and as it goes where it goes. */
export function payMark(p: SpotPay): { readonly glyphs: readonly GlyphName[]; readonly n: string } {
  switch (p.pays) {
    case "coin":
      return { glyphs: ["gold"], n: `${p.n}` };
    case "card":
      return { glyphs: ["deck"], n: "+1" };
    case "rare":
      return { glyphs: ["deck", "prize"], n: "+1" };
    case "fixed":
      return { glyphs: ["deck", "upgrade"], n: "" };
    case "fix":
      return { glyphs: ["upgrade"], n: "" };
    case "throw":
      return { glyphs: ["discard"], n: "" };
    case "double":
      return { glyphs: ["deck"], n: "×2" };
    case "part":
      return { glyphs: ["relic"], n: "+1" };
    case "most":
      return { glyphs: ["health"], n: `+${p.n}` };
    case "tip":
      return { glyphs: ["elite"], n: "+1" };
    // As the line has a trick: its kind's sign, and the points.
    case "better":
      return { glyphs: [p.kind ?? "deck"], n: `+${p.n}` };
    case "here":
      return { glyphs: [], n: "" };
  }
}

/** Where a pay goes on the page: her purse, her deck, her parts, her health or the map. */
export function goesTo(p: SpotPay): string | null {
  const field = (v: string): string => `[data-value-of="${v}"]`;
  switch (p.pays) {
    case "coin":
      return field(VALUE.gold);
    case "most":
      return field(valueField.hp(FIG.hero));
    case "tip":
      return `[data-control="${CONTROL.map}"]`;
    case "here":
      return p.later === true ? `[data-control="${CONTROL.map}"]` : null;
    case "part":
      return `[data-region="parts"]`;
    default:
      return `[data-control="${CONTROL.deck}"]`;
  }
}

/** The stamp what a trick pays wears, wherever it is seen being paid. */
export const PAY_STAMP: CSSProperties = { padding: "3px 9px", borderRadius: 999, background: "var(--paper)", color: "var(--on-paper)", border: "2px solid var(--hot)", lineHeight: 1 };

/** One pay's mark, after the kind it is paid for where each kind has its own. `bare`: without the kind, on a stop of the map. */
export function PayMark(props: { readonly pay: SpotPay; readonly size: number; readonly bare?: boolean }) {
  const { glyphs, n } = payMark(props.pay);
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, whiteSpace: "nowrap" }}>
      {props.pay.for !== undefined && props.bare !== true && <Glyph name={props.pay.for} size={props.size} />}
      {glyphs.map((g) => (
        <Glyph key={g} name={g} size={props.size} />
      ))}
      {n}
    </span>
  );
}

/** Once the fight is over: what comes on a page of its own, or is in her purse and on her line already. */
const SEEN_ELSEWHERE: ReadonlySet<SpotPay["pays"]> = new Set<SpotPay["pays"]>(["coin", "better", "card", "rare", "fixed", "fix", "throw", "double"]);

/**
 * Who paid, on a page of the fight's pay: the place by its name, and what it paid for the trick, in the board's own words;
 * on the page that is there for one of them, that one alone. What she has now or has coming flies from here to where it
 * goes (takings.tsx).
 */
export function PlacePays(props: { readonly paid: PlacePaid; readonly large?: boolean; readonly phone?: boolean }) {
  const { paid } = props;
  const px = props.phone === true ? 16 : props.large === true ? 26 : 20;
  let part = 0;
  return (
    <span data-place-pays="" className="display" style={{ ...PAY_STAMP, display: "inline-flex", alignItems: "center", gap: props.phone === true ? 8 : 12, fontSize: px, whiteSpace: "nowrap", flexShrink: 0 }}>
      <span style={{ opacity: 0.7 }}>{paid.place}</span>
      {paid.pays.map((p, i) => {
        if (paid.here !== null && paid.here !== i) return null;
        const to = SEEN_ELSEWHERE.has(p.pays) ? null : goesTo(p);
        const id = p.pays === "part" ? paid.parts[part++] : undefined;
        const got = id === undefined ? undefined : game.content.relics[id as keyof typeof game.content.relics];
        const few = paid.here !== null || paid.pays.length <= WORDED;
        return (
          <span key={i} data-spot-pays={p.pays} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span {...(to === null ? {} : { "data-flies-to": to })} style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
              {got !== undefined ? <ThingHeld thing={{ picture: ART.part(id!), name: got.name, text: "" }} size={px + 8} /> : few ? payMark(p).glyphs.map((g) => <Glyph key={g} name={g} size={px} />) : <PayMark pay={p} size={px} />}
            </span>
            {few && <span>{got?.name ?? payOf(p).short ?? payOf(p).words}</span>}
          </span>
        );
      })}
    </span>
  );
}

// ---- the board ---------------------------------------------------------------------------------------------------------------

/** On a desk it hangs from the page's top, and the foes' intents begin at `foot`, under two lines of a sentence (`letter`: how wide one of its letters is, `sides`: what is round them), all but a knight's. `chips`: half a foe's intent of four signs and a gap (the Receiver's first lay under it, 2026-12-23); `edge`: as near the page's edge as it goes; `next`: the room who is next in has at its right; `least`: a width it is read in. */
const DESK = { from: 0.385, wide: 756, share: 0.44, letter: 9.7, sides: 34, beside: 580, text: 20, line: 24, foot: 110, chips: 112, edge: 16, next: 250, least: 400 } as const;
/** On a phone it hangs over Scuff, from the page's left up to the foes' part: they have the whole height of the stage. */
const TOUCH = { from: 8, text: 13, line: 14 } as const;
/** Under its left end, where a kind has its own pay. */
const TAB = { w: 93, text: 12 } as const;
const CHAIN = 9;
/** Up to so many pays stand in words beside the place's name; more of them stand as their marks, and the tip has the words. */
const WORDED = 2;
/** What a letter of those words is wide, and a mark before them with its gap. */
const PAYS = { letter: 7, mark: 22 } as const;

/**
 * Where the board hangs: over the middle of the stage, in the same place in every fight but those where one of them stands
 * so high that the move over his head would be behind it. There it hangs left of him, no wider than leaves room for what is
 * on it, or right of him where he stands near her (the last boss). On a page so narrow that the sentence (`says`) takes a
 * third line its foot is lower, and so more of them stand too high for it: at The Field Kitchen it lay over what the
 * Greedygut was about to do.
 */
export function boardAt(w: number, phone: boolean, foes: FightLayout["foes"] = [], says = "", next: NextLine | null = null): { readonly x: number; readonly w: number } {
  if (phone) return { x: TOUCH.from, w: foesPart(w).from - 2 * TOUCH.from };
  // It ends before who is next in, at the page's right: at 1024 wide that sign lay over the sentence's end.
  const most = Math.min(DESK.wide, Math.round(w * DESK.share)), at = { x: Math.min(Math.round(w * DESK.from), w - DESK.next - most), w: most };
  const third = Math.max(0, Math.ceil((says.length * DESK.letter) / (at.w - DESK.sides)) - 2);
  const high = foes.filter((f) => f.intent.y - (f.asks === true ? SIGNS.asks : 0) < DESK.foot + third * DESK.line).map((f) => f.intent.x);
  if (high.length === 0) return at;
  // Where who is next in stands left of one of them it ends before that too, all of them drawn while it keeps a width to be read in.
  const { end, room } = nextAt(w, foes, next), clear = Math.min(...high) - DESK.chips;
  const stops = next === null || end === w - DESK.edge ? [clear] : [next.nextThen.length, 0].map((k) => Math.min(clear, end - NEXT_GAP - Math.min(room, nextWide(next, k, false))));
  const stop = stops.find((x) => x - DESK.edge >= DESK.least) ?? stops.at(-1)!;
  const wide = Math.min(at.w, DESK.beside), left = stop - wide, right = Math.max(...high) + DESK.chips;
  if (left < DESK.edge && right + wide <= w - DESK.edge) return { x: right, w: wide };
  const x = Math.max(DESK.edge, Math.min(at.x, left));
  return { x, w: Math.min(wide, stop - x) };
}

/** How high a foe's signs stand over their foot, and what his debt asks over those; how far they reach to a side where they are four, and how far down who is next in reaches; in px. */
const SIGNS = { row: 27, asks: 24, half: 104, next: 53 } as const;
/**
 * Where who is next in stands along a desk's top: `end`, its right end, and what it may take from there. At the page's
 * right; left of a foe whose signs stand as high there (2026-12-23: it lay over a Bailiff's, and over what his debt asks).
 */
export function nextAt(w: number, foes: FightLayout["foes"], next: NextLine | null): { readonly end: number; readonly room: number } {
  let end = w - DESK.edge;
  if (next === null || next.next.length === 0) return { end, room: end };
  const least = nextWide(next, 0, false), high = foes.filter((f) => f.intent.y - SIGNS.row - (f.asks === true ? SIGNS.asks : 0) < SIGNS.next).map((f) => f.intent.x);
  for (const x of high.sort((a, b) => b - a)) {
    if (x + SIGNS.half + least <= end) return { end, room: end - x - SIGNS.half };
    end = x - SIGNS.half;
  }
  return { end, room: end - DESK.edge };
}

/** The least room in px that a line is said in left of the board. */
const SAID_LEAST = 320;
/** Where a line is said over the stage (`said`, table.tsx `saidRect`) beside the board: left of it, or under its foot where it hangs so far left that the line would be a column. */
export function besideWords(said: Rect, w: number, foes: FightLayout["foes"], trick: Pick<SpotTrickView, "says" | "here"> | null, next: NextLine | null = null): Rect {
  if (trick === null || trick.here === "foes") return said;
  const at = boardAt(w, false, foes, trick.says, next), left = at.x - 8 - said.x;
  if (left >= said.w) return said;
  if (left >= SAID_LEAST) return { ...said, w: left };
  const lines = Math.ceil((trick.says.length * DESK.letter) / (at.w - DESK.sides));
  return { ...said, y: Math.max(said.y, DESK.foot - 2 * DESK.line + lines * DESK.line) };
}

/** Where who is next in stands beside the board: how far off the page's right edge, and what it may take (fight.tsx). */
export function besideBoard(w: number, foes: FightLayout["foes"], trick: Pick<SpotTrickView, "state" | "says" | "here"> | null, next: NextLine | null): { readonly right: number; readonly room: number } {
  const at = trick === null || trick.here === "foes" || trick.state === "done" ? null : boardAt(w, false, foes, trick.says, next), { end, room } = nextAt(w, foes, next);
  return { right: w - end, room: Math.min(room, at === null || at.x > end ? w * (1 - DESK.from) : end - NEXT_GAP - at.x - at.w) };
}
const NEXT_GAP = 8;

/** Whether the line as it stands would do the trick, by one end of the turn or another, or has the place on its side already. */
export const wouldDo = (turn: LineTurn | null, trick: Pick<SpotTrickView, "good">): boolean => trick.good || turn?.ends.some((e) => e.trick !== undefined) === true;
/** Whether the thing's chalk is awake: the line would do the trick, or it would with the card looked at (`then`). */
export const wakes = (turn: LineTurn | null, trick: Pick<SpotTrickView, "good">, then: Numbers["spot"] | undefined): boolean => (then == null ? wouldDo(turn, trick) : then.does === true || then.state === "done");

/**
 * The board: the place's name with how far its thing is, the sentence and what it pays. Lit while the line would do it; dark once it can't be done
 * any more; taken up as it is done. `top`: what it hangs from. `then`: how it would stand with the card looked at: lit as
 * that card makes the line do it, a kind it asks for had, or crossed out where the card spoils it.
 */
export function SpotBoard(props: { readonly trick: SpotTrickView; readonly place: string; readonly lit: boolean; readonly then?: Numbers["spot"] | undefined; readonly paid: Paid | null; readonly wide: number; readonly top: number; readonly foes?: FightLayout["foes"]; /** Who is next in, where they stand beside it. */ readonly next?: NextLine | null; readonly phone?: boolean }) {
  const { trick, paid } = props;
  const p = props.phone === true;
  const look = p ? TOUCH : DESK;
  const row = rowOf(trick.key);
  const pays = trick.pays;
  const up = paid !== null && paid.to === null && row?.again !== true;
  const tip = useTip({ title: props.place, line: `${trick.rule}${trick.note === null ? "" : ` Now: ${trick.note}.`} ${pays.length === 0 ? "" : `It pays ${payWords(pays, row?.either)}.`}`.trim() });
  if (row === null || trick.here === "foes" || (trick.state === "done" && row.again !== true)) return null;
  const r = boardAt(props.wide, p, props.foes, trick.says, props.next);
  // So do two whose words would take a row of their own, over the signs of a tall man: at 1024 wide Two Bidders' sign touched the first one's.
  const across = (props.place.length + payWords(pays, row.either).length) * PAYS.letter + pays.reduce((n, x) => n + payMark(x).glyphs.length + 1, 0) * PAYS.mark;
  const worded = pays.length <= WORDED && (across <= r.w - DESK.sides || !(props.foes ?? []).some((f) => f.intent.y < DESK.foot + DESK.line));
  const then = props.then ?? null;
  const gone = trick.state === "gone";
  const spoilt = !gone && then?.state === "gone";
  // Where a price of the place outlives its trick, the sign says that alone and stays as bright. Regression (2026-12-23, a
  // fresh player at The Play, Again): it went dark as the first man fell, and each landing took her 6 health as before.
  const dim = (gone && !trick.still) || spoilt;
  const lit = then === null ? props.lit : then.does === true || then.state === "done";
  const note = then === null ? trick.note : then.note, noteBad = then === null ? trick.noteBad : then.noteBad === true;
  /** How far the thing is, for a trick that takes more than one: "two left"; in the colour of good news only where the line would do it, and of a loss where that is what it says. */
  const stands =
    note === null ? null : (
      <span key={note} data-words="line" data-spot-note={noteBad ? "bad" : lit ? "good" : ""} style={{ ...(noteBad ? { color: WORSE_INK } : lit ? { color: "var(--hot)" } : {}), whiteSpace: "nowrap", ...(note === trick.note ? {} : wouldCome()) }}>
        {note}
      </span>
    );
  /** The kinds of trick it asks for, in order, each lit once the line has it. */
  const asks =
    trick.asks.length === 0 ? null : (
      <span data-spot-asks="" style={{ display: "inline-flex", alignItems: "center", gap: p ? 2 : 5, verticalAlign: "middle" }}>
        {trick.asks.map((a, i) => (
          <span key={i} data-had={a.has} style={{ display: "inline-flex", color: a.has ? "var(--hot)" : undefined, opacity: a.has ? 1 : 0.6, ...(!a.has && then?.asks[i] === true ? { ...wouldCome(), opacity: 1, boxShadow: "0 2px 0 var(--hot)" } : a.has && then?.asks[i] === false ? { opacity: 0.35 } : {}) }}>
            <Glyph name={a.kind} size={p ? 14 : 18} />
          </span>
        ))}
      </span>
    );
  /** Whether a kind's own pay has been had in this fight. */
  const had = (x: SpotPay): boolean => x.for !== undefined && trick.on.includes(KINDS.indexOf(x.for));
  /** On a phone, what it pays, as marks: after the sentence, or where each kind has its own, on a tab of their own under it. */
  const under = p && pays.length > WORDED;
  const marks = pays.map((x, i) => (
    <span key={i} style={{ opacity: had(x) ? 0.3 : 1 }}>
      {row.either === true && i > 0 && "or "}
      <PayMark pay={x} size={under ? TAB.text : 13} />
    </span>
  ));
  const chain: CSSProperties = { position: "absolute", bottom: "100%", width: 0, height: CHAIN, borderLeft: "3px dotted var(--game-iron-edge)" };
  return (
    <div data-region="spot-board" data-spot-trick={trick.key} data-trick-state={trick.state} {...(props.lit && !gone ? { "data-lit": "true" } : {})} {...(then !== null && lit !== props.lit ? { "data-would-light": String(lit) } : {})} style={{ position: "absolute", left: r.x, top: props.top + (p ? 0 : CHAIN), width: r.w, display: "flex", justifyContent: p ? "flex-start" : "center", pointerEvents: "none", zIndex: "var(--z-live)", transition: "transform 420ms ease-in 260ms", transform: up ? "translateY(-190%)" : undefined }}>
      <div {...tip} role="note" aria-label={`${props.place}. ${trick.says}`} style={{ ...LINE_LOOK, position: "relative", boxSizing: "border-box", maxWidth: "100%", padding: p ? "2px 6px 3px" : "3px 14px 5px", borderRadius: p ? "0 0 6px 6px" : 6, borderColor: lit && !gone && !spoilt ? "var(--hot)" : "var(--game-iron-edge)", boxShadow: lit && !gone && !spoilt ? "0 0 14px var(--hot)" : undefined, opacity: dim ? 0.45 : 1, pointerEvents: "auto", transition: then === null ? "opacity 300ms, box-shadow 200ms" : "opacity var(--would-ms, 0ms), box-shadow var(--would-ms, 0ms)" }}>
        {!p && <span aria-hidden="true" style={{ ...chain, left: 26 }} />}
        {!p && <span aria-hidden="true" style={{ ...chain, right: 26 }} />}
        {under && (
          <span aria-hidden="true" data-spot-pays-tab="" className="display" style={{ ...LINE_LOOK, position: "absolute", left: -1, top: "100%", boxSizing: "border-box", width: TAB.w, display: "grid", gridTemplateColumns: "auto auto", justifyContent: "start", columnGap: 4, padding: "1px 4px 2px", borderTop: "none", borderRadius: "0 0 6px 6px", borderColor: "var(--game-iron-edge)", fontSize: TAB.text, lineHeight: "15px" }}>
            {marks}
          </span>
        )}
        {/* The rows are as high as the sentence's own: by the page's, two of them on a phone hung down over her head. */}
        <span style={{ display: "block", minWidth: 0, ...(p ? { lineHeight: `${look.line}px` } : {}) }}>
          {!p && (
            <span className="display" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", columnGap: 28, fontSize: "var(--fs-sm)", lineHeight: "18px" }}>
              <span style={{ display: "inline-flex", gap: 14 }}>
                <span data-words="line" style={{ opacity: 0.75 }}>
                  {props.place}
                </span>
                {asks}
                {stands}
              </span>
              <span style={{ display: "inline-flex", gap: 16 }}>
                {pays.map((x, i) => (
                  <span key={i} data-spot-pays={x.pays} style={{ display: "inline-flex", alignItems: "center", gap: 6, opacity: had(x) ? 0.3 : 1 }}>
                    {!worded ? (
                      <PayMark pay={x} size={16} />
                    ) : (
                      <>
                        {row.either === true && i > 0 && <span data-words="line">or</span>}
                        {payMark(x).glyphs.map((g) => (
                          <Glyph key={g} name={g} size={16} />
                        ))}
                        <span data-words="line">{payOf(x).short ?? payOf(x).words}</span>
                      </>
                    )}
                  </span>
                ))}
              </span>
            </span>
          )}
          <span data-words="line" style={{ fontSize: look.text, lineHeight: `${look.line}px`, textWrap: "balance", ...(spoilt ? WOULD_GO : {}) }}>
            {trick.says}
          </span>
          {p && (
            <span aria-hidden="true" className="display" style={{ display: "inline-flex", gap: 6, marginLeft: 6, fontSize: 13, verticalAlign: "bottom" }}>
              {asks}
              {stands}
              {!under && marks}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

// ---- the thing on the stage ----------------------------------------------------------------------------------------------------

/** Where the thing the trick is done to stands on the page: its set's own point, else the floor between her and them. */
export function thingAt(l: Pick<FightLayout, "stage" | "hero" | "foes">, key: string): { readonly at: Point; readonly own: boolean } {
  const id = spotOfFight(key);
  const s = id === null ? null : signOf(id, l.stage.w / l.stage.h);
  if (s !== null) {
    return { at: { x: Math.round(l.stage.x + s.x * l.stage.w), y: Math.round(l.stage.y + s.y * l.stage.h) }, own: true };
  }
  const first = l.foes.reduce((x, f) => Math.min(x, f.feet.x), l.stage.x + l.stage.w);
  return { at: { x: Math.round((l.hero.feet.x + first) / 2), y: Math.round(l.hero.feet.y) }, own: false };
}

/** The Block the boss of this place has as the page shows it, or null where the place has none (spots-bosses.ts `boss`). */
export function guardOf(key: string, foes: readonly { readonly uid: unknown; readonly enemy: unknown; readonly block: number }[], shown: readonly { readonly uid: unknown; readonly block: number }[] | undefined): number | null {
  const boss = rowOf(key)?.boss;
  const e = boss === undefined ? undefined : foes.find((x) => x.enemy === boss);
  return e === undefined ? null : (shown?.find((x) => x.uid === e.uid)?.block ?? e.block);
}

/** What of a trick says that it is done, or done once more. */
type Did = Pick<SpotTrickView, "state" | "on" | "things">;
/**
 * How the chalk stands on the page: a line that would have done the trick (`was`, as she clicked) keeps it awake until the
 * trick is struck, though that line is spent already. `next`: the trick as it is once all of this has been shown, null
 * where the fight is over by then.
 */
export function stands(at: { readonly trick: Did; readonly next: Did | null; readonly lit: boolean; readonly was: boolean; readonly struck: boolean }): Chalk {
  const { trick, next } = at;
  const comes = next === null || (next.state !== "gone" && (next.state !== trick.state || next.on.length > trick.on.length || Object.entries(next.things).some(([k, far]) => far > (trick.things[k] ?? 0))));
  return at.was && comes && !at.struck ? "lit" : trick.state !== "open" ? trick.state : at.lit ? "lit" : "plain";
}

/**
 * Keeps the things of the place where the fight has them, and plays one's move as it moves, at the feet of whoever it is
 * done to. What came down on somebody stays on him; what comes again (the tram, the pram) is back in its place as her next
 * turn begins (`turn`). The chalk on the thing is awake while the line would do the trick (`lit`), and struck as it is done.
 * `guard`: the Block a boss has as the page shows it now, whose plates go as it does.
 */
export function SpotMoves(props: { readonly trick: SpotTrickView; readonly turn: number; readonly lit: boolean; /** The trick as the step being shown leaves it: this one, where none is. */ readonly next: SpotTrickView | null; readonly paid: Paid | null; /** Her last landing: a thing left loose on the place goes at the first of the fight (`LOOSE`). */ readonly landed: Landed | null; readonly guard: number | null; readonly l: Pick<FightLayout, "stage" | "foes" | "hero"> }) {
  const { turn, paid, guard, next } = props;
  const now = props.trick.things;
  const trick = guard === null || props.trick.n === 0 || now["plates"] === undefined ? props.trick : { ...props.trick, things: { ...now, plates: Math.min(1, guard / props.trick.n) } };
  const { stage, foes } = props.l;
  const own = rowOf(trick.key)?.thing ?? null;
  /** Where each of them stands, as shares of the stage: who has left it is still found where he stood. */
  const stood = useRef(new Map<number, Share>());
  for (const f of foes) stood.current.set(f.uid, { x: (f.feet.x - stage.x) / stage.w, y: (f.feet.y - stage.y) / stage.h });
  const where = (uid: number | null): Share | undefined => (uid === null ? undefined : stood.current.get(uid));
  /** Whom the place's own thing is at, each with one of his own: the second one's is called as the first's, with a 2. */
  const at = trick.who.map(where), places = JSON.stringify(at);
  const things = JSON.stringify(trick.things);
  useEffect(() => {
    for (const [name, far] of Object.entries(trick.things)) {
      // The bag is on its way out in his hand: nothing puts it back on its plinth meanwhile.
      if (name === "bag" && paid !== null && paid.to === null && paid.thing === name) continue;
      const him = name === own ? at[0] : name === `${own}2` ? at[1] : undefined;
      if (far < 1 || him !== undefined || asked.get(name)?.where === undefined) play(name, far, him);
    }
    // The record is new with every step: its things are set when one of them is elsewhere, or a turn begins.
  }, [things, turn, places]);
  const was = useRef(false);
  if (next === props.trick) was.current = props.lit;
  // Only what can be done something to is ringed.
  const mark = trick.here !== "trick" ? "off" : stands({ trick: props.trick, next, lit: props.lit, was: was.current, struck: paid !== null && paid.to === null });
  useEffect(() => {
    chalk(mark);
    return () => chalk("off");
  }, [mark]);
  const when = paid === null ? null : `${paid.replay}:${paid.at}`;
  useEffect(() => {
    if (paid !== null && paid.to === null) strike();
    const name = paid?.thing ?? own;
    if (name === null || paid === null) return;
    if (paid.thing !== null || paid.to === null || (paid.to === 1 && (trick.things[name] ?? 0) < 1)) run(name, (name === "bag" ? GOES_WITH_IT : HOLD.trick) / 1000, where(paid.foe), paid.rests);
    else play(name, paid.to, where(paid.foe));
    // Once a trick, by its moment.
  }, [when]);
  const down = props.landed === null ? null : `${props.landed.replay}:${props.landed.at}`;
  useEffect(() => {
    if (down !== null && !asked.has(LOOSE)) run(LOOSE, 0.9);
  }, [down]);
  return paid !== null && paid.to === null && paid.thing === "wall" ? <NewNumber paid={paid} stage={stage} over={props.l.hero.plate.y} /> : null;
}

/** What stands loose on a stair and rolls to its foot as she first comes down there; where the pram is the trick's own thing, the trick has it. */
const LOOSE = "pram";

/** Where a new best is cut on the Stairs of Old: on the low wall, under her name as it goes up it (skin/spots/old-stairs.ts `hers`), clear of the ring, as shares of the stage. */
const BY_HER_NAME: Share = { x: 0.2235, y: 0.712 };

/** The number of a new best, cut into the stone beside her name as the chisel goes over it. */
function NewNumber(props: { readonly paid: Paid; readonly stage: Rect; /** The top of her plate, which reaches up to it on a low window. */ readonly over: number }) {
  const { paid, stage } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const ms = useSince(paid);
  const size = Math.round(stage.h * 0.045);
  const cut = still ? 1 : clamp01((ms ?? 0) / (HOLD.trick * 0.8));
  return (
    <span aria-hidden="true" data-new-best={paid.n} className="display" style={{ position: "absolute", left: stage.x + BY_HER_NAME.x * stage.w, top: Math.min(stage.y + BY_HER_NAME.y * stage.h, props.over - size * 0.6), transform: "translateY(-50%)", clipPath: `inset(-10% ${Math.round((1 - cut) * 100)}% -10% -5%)`, fontSize: size, lineHeight: 1, color: "var(--on-paper)", textShadow: "1px 2px 0 var(--paper)", pointerEvents: "none", zIndex: "var(--z-live)" }}>
      {figure(paid.n)}
    </span>
  );
}

/** Where a place has the rule's own numbers chalked on it, as shares of its stage, left to right: on the Bell Tower's three bells, at either lip of the Flyover's gap, over the eyes in the pit, on the palm of the stone hand, on the thing under the cloth and on the floor of the Deep End. */
const CHALKED: Readonly<Record<string, readonly (Share & { /** And on a phone. */ readonly near?: Share })[]>> = {
  "a1-bells": [
    { x: 0.56, y: 0.21 },
    { x: 0.724, y: 0.21 },
    { x: 0.922, y: 0.21 },
  ],
  "a2-boss": [{ x: 0.412, y: 0.572, near: { x: 0.386, y: 0.56 } }],
  "a2-gap": [
    { x: 0.272, y: 0.585 },
    { x: 0.447, y: 0.715 },
  ],
  "a2-road": [{ x: 0.398, y: 0.4 }],
  "a3-oath": [{ x: 0.424, y: 0.443 }],
  "a3-private": [{ x: 0.428, y: 0.331 }],
  "a3-boss": [{ x: 0.398, y: 0.72 }],
};

/** Places whose number is written on a thing that goes when the trick is done: it goes with it, and the next one's comes with that. */
const GOES_WITH_THE_THING: ReadonlySet<string> = new Set(["a2-boss"]);

/** The numbers as they stand while what the place did is played: `paid` is the last of it, or null with nothing playing. */
const chalkedNow = (trick: Pick<SpotTrickView, "key" | "chalked">, paid: Paid | null, since: number | null): SpotTrickView["chalked"] => (paid === null || !GOES_WITH_THE_THING.has(trick.key) ? trick.chalked : [paid.to === null || (since ?? BROUGHT_MS) < BROUGHT_MS ? null : paid.n]);
/** How long the next one is on its way to its place, ms at Normal (skin/spots/camp.ts `PUSHED`). */
const BROUGHT_MS = 500;

/** The rule's own numbers, in chalk on the place, once its set is drawn. */
function ChalkedNumbers(props: { readonly trick: SpotTrickView; readonly paid: Paid | null; readonly stage: Rect; readonly lit: boolean; readonly phone: boolean }) {
  const { stage } = props;
  const since = useSince(props.paid);
  return (
    <>
      {chalkedNow(props.trick, props.paid, since).map((n, i) => {
        const at = CHALKED[props.trick.key]?.[i], to = props.phone ? (at?.near ?? at) : at;
        return to === undefined || n === null ? null : (
          <span key={i} aria-hidden="true" data-chalked={n} className="display" style={{ position: "absolute", left: stage.x + to.x * stage.w, top: stage.y + to.y * stage.h, transform: "translate(-50%, -100%) rotate(-5deg)", fontSize: props.phone ? 17 : 40, lineHeight: 1, color: props.lit ? "var(--hot)" : "var(--paper)", opacity: props.lit ? 1 : 0.85, textShadow: "0 2px 6px var(--ink)", pointerEvents: "none", zIndex: "var(--z-live)" }}>
            {n}
          </span>
        );
      })}
    </>
  );
}

/** What of the trick stands on the page over the stage: the button on a thing she can land on, and the rule's numbers. The ring round the thing is the stage's own (skin/chalk.ts). */
export function SpotThing(props: { readonly line: LineView; readonly paid: Paid | null; readonly turn: LineTurn | null; readonly l: Pick<FightLayout, "stage" | "hero" | "foes" | "kerb">; readonly legal: ReadonlySet<string>; readonly name: (uid: number) => string; readonly hp: number | null; readonly ringed: boolean; readonly ready: boolean; readonly live: boolean; readonly phone?: boolean; /** With the card looked at: whether an end would do it, and what the landing on the thing comes to. */ readonly then?: { readonly spot: Numbers["spot"]; readonly end: EndNumbers | null | undefined } | undefined }) {
  const trick = props.line.spot.trick;
  if (trick === null) return null;
  const { at: to, own } = thingAt(props.l, trick.key);
  // The numbers stand on the thing, so they wait for the thing to be drawn.
  const id = spotOfFight(trick.key);
  const drawn = id !== null && setDrawn(id);
  const under = UNDER_THE_RULE + (props.line.next.length > 0 ? NEXT_IN : 0);
  const p = props.phone === true ? { x: to.x, y: Math.min(Math.max(to.y, under), props.l.kerb.y - OVER_KERB) } : to;
  const end = props.turn?.ends.find((e) => e.kind === "thing");
  if (end !== undefined && props.line.thing !== null && props.live && props.legal.has(end.key)) return <ThingMark end={end} name={props.line.thing.name} at={p} foeName={props.name} hp={props.hp} ringed={props.ringed} ready={props.ready} then={props.then?.end} {...(props.phone === true ? { phone: true } : {})} />;
  if (!drawn) return null;
  return (
    <>
      {own && props.phone !== true && <RingSays trick={trick} at={to} r={Math.round((props.l.stage.h * RING_R) / 1000)} />}
      <ChalkedNumbers trick={trick} paid={props.paid} stage={props.l.stage} lit={props.live && wakes(props.turn, trick, props.then?.spot)} phone={props.phone === true} />
    </>
  );
}

/** How far the chalked ring reaches from its middle, in thousandths of the stage's height (skin/chalk.ts `RADIUS`). */
const RING_R = 60;
/** What the ring on a thing of the place is for, on the ring itself: the board's own words. A card held over the stage goes to the stage. */
function RingSays(props: { readonly trick: SpotTrickView; readonly at: Point; readonly r: number }) {
  const { trick, at: to, r } = props;
  const tip = useTip({ title: rowOf(trick.key)?.name ?? "", line: trick.rule }, { focusable: false });
  return <span {...tip} aria-hidden="true" data-ring-says="" style={{ position: "absolute", left: to.x - r, top: to.y - r, width: r * 2, height: r * 2, borderRadius: "50%", zIndex: 0 }} />;
}

const THING = { w: 156, h: 76 } as const;
const THING_TOUCH = { w: 104, h: 44 } as const;
/** On a phone the place's rule hangs over the top of the stage: the button and the name of what it does stay under it. */
const UNDER_THE_RULE = 88;
/** And under who is next in, who stands there under the rule: that sign lay over LAND on the pots (2026-12-23). */
const NEXT_IN = 27;
/** And the button's middle stands this far over the kerb, which covers the foot of the stage. */
const OVER_KERB = 24;

/** The button that lands the line on the thing in the row that is no foe, and the place it is dropped on. */
function ThingMark(props: { readonly end: End; readonly name: string; readonly at: Point; readonly foeName: (uid: number) => string; readonly hp: number | null; readonly ringed: boolean; readonly ready: boolean; readonly phone?: boolean; readonly then?: EndNumbers | null | undefined }) {
  const e = props.end;
  const then = props.then == null ? undefined : written(props.then.deals ?? undefined);
  const p = props.phone === true;
  const size = p ? THING_TOUCH : THING;
  const rect: Rect = { x: Math.round(props.at.x - size.w / 2), y: Math.round(props.at.y - size.h / 2), w: size.w, h: size.h };
  const lit = props.ready || props.ringed;
  const took = tookWords(e.took, props.foeName);
  const tip = useTip({ title: `${LAND} on ${props.name}: ${whole(e.deals ?? 0)} on each of them`, line: `${e.words}${took === "" ? "" : ` ${took}.`}${e.goesOn === true ? "" : ` ${afterLine(e, props.hp)}`}` });
  return (
    <>
      <div data-drop={DROP.thing} aria-hidden="true" style={{ position: "absolute", left: rect.x - 24, top: rect.y - 70, width: rect.w + 48, height: rect.h + 94, pointerEvents: "none" }} />
      <ActionButton
        actionKey={e.key}
        tip={tip}
        attrs={{ "data-tip-clear": "", "data-land": "thing", ...(props.ringed ? { "data-ringed": "true" } : {}) }}
        style={{ ...at(rect), boxSizing: "border-box", minWidth: 0, minHeight: 0, padding: 0, borderRadius: 10, background: lit ? "var(--hot)" : "var(--paper)", color: lit ? "var(--on-hot)" : "var(--on-paper)", border: `${p ? "2px" : "var(--stroke-heavy)"} solid ${lit ? "var(--ink)" : "var(--hot)"}`, display: "flex", flexDirection: "column", gap: p ? 1 : 3, alignItems: "center", justifyContent: "center", whiteSpace: "nowrap", zIndex: "var(--z-live)", pointerEvents: "auto", ...(props.ringed ? { outline: "3px solid var(--hot)", outlineOffset: 4 } : {}) }}
      >
        <span className="display" style={{ display: "inline-flex", alignItems: "baseline", gap: p ? 4 : 7, fontSize: p ? 12 : "var(--fs-md)", lineHeight: 1 }}>
          {LAND}
          <Num now={figure(e.deals ?? 0)} would={then} by={{ to: "over", size: 0.6 }} ink={wayInk(e.deals ?? 0, props.then?.deals ?? undefined, "less", ON_PAPER)} attrs={{ "data-value-of": VALUE.landsThing }} style={{ fontSize: p ? 15 : 26, lineHeight: 1 }} />
          each
        </span>
        <span className="display" style={{ fontSize: p ? 11 : "var(--fs-sm)", lineHeight: 1 }}>
          on {props.name}
        </span>
        <LandHarm end={e} hp={props.hp} phone={p} wide={rect.w} then={props.then} />
        {e.trick !== undefined && <EdgeWord word={e.trick.name} trick phone={p} />}
        <BestLine end={e} then={props.then ?? null} over={e.trick === undefined ? 0 : 1} phone={p} />
        {claimsOf(e).map((s, i) => (
          <Claim key={i} says={s} />
        ))}
      </ActionButton>
    </>
  );
}

// ---- done ----------------------------------------------------------------------------------------------------------------------

/** How long each pay takes to where it goes, and how long after the one before it leaves. */
const FLIES_MS = 560;
const LEAVES_MS = 110;

/** Over a foe's intent, what an earlier place's trick pays here (the Pay Wagon's men gone home), as it is still to come. */
export function PaysHere(props: { readonly traits: readonly FoeTrait[] | undefined; readonly phone?: boolean }) {
  const pays = (props.traits ?? []).find((t) => t.id === "sent_home");
  const tip = useTip({ title: pays?.name ?? "", line: pays?.says ?? "" });
  if (pays === undefined) return null;
  return (
    <span {...tip} data-pays-here={pays.n} className="display" style={{ ...PAY_STAMP, position: "absolute", left: "50%", bottom: "calc(100% + 6px)", transform: "translateX(-50%)", whiteSpace: "nowrap", fontSize: props.phone === true ? 12 : 18 }}>
      {pays.name}
    </span>
  );
}

/** What the trick paid, on its way from the board to where it goes. */
export function PayFlight(props: { readonly paid: Paid | null; readonly wide: number; readonly top: number; readonly foes?: FightLayout["foes"]; /** Who is next in, where they stand beside it. */ readonly next?: NextLine | null; readonly phone?: boolean }) {
  const { paid } = props;
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const t = useSince(paid);
  const here = useRef<HTMLDivElement>(null);
  const [to, setTo] = useState<readonly (Point | null)[]>([]);
  const when = paid === null ? null : `${paid.replay}:${paid.at}`;
  useEffect(() => {
    if (paid === null) return;
    setTo(
      paid.pays.map((p) => {
        const by = goesTo(p);
        const el = by === null ? null : (here.current?.closest('[data-region="fight"]')?.querySelector(by) ?? null);
        const r = el === null ? null : designRect(el);
        return r === null ? null : { x: r.x + r.w / 2, y: r.y + r.h / 2 };
      }),
    );
    // Where things are is asked once a trick: the bar doesn't move under it.
  }, [when]);
  if (paid === null || t === null || t > HOLD.trick + 200) return null;
  const phone = props.phone === true;
  const r = boardAt(props.wide, phone, props.foes, "", props.next);
  const from: Point = { x: r.x + r.w * 0.75, y: props.top + (phone ? 40 : 62) };
  return (
    <div ref={here} aria-hidden="true" data-pay-flight="" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: "calc(var(--z-live) + 3)" }}>
      {paid.pays.map((p, i) => {
        const goal = to[i] ?? null;
        const far = still || goal === null ? 0 : clamp01((t - 160 - i * LEAVES_MS) / FLIES_MS);
        const eased = far * far * (3 - 2 * far);
        const x = goal === null ? from.x : from.x + (goal.x - from.x) * eased;
        const y = (goal === null ? from.y : from.y + (goal.y - from.y) * eased) + Math.sin(far * Math.PI) * (phone ? 24 : 60) + (still ? i * 30 : 0);
        if (payMark(p).glyphs.length === 0 || far >= 1 || (paid.over === true && p.pays !== "coin" && p.pays !== "better")) return null;
        return (
          <span key={i} className="display" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.35 * Math.sin(far * Math.PI)})`, ...PAY_STAMP, fontSize: phone ? 15 : 24 }}>
            <PayMark pay={p} size={phone ? 16 : 26} />
          </span>
        );
      })}
    </div>
  );
}
