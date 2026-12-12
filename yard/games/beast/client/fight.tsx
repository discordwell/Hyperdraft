// The fight's page (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, 2026-12-11), drawn over the stage the
// shell draws from `stage` (table.tsx `sceneOf`): the run bar; each thing's plate as the pen shows it (its nerve as a bar
// that Fright fills in his chalk and runs past the end when it panics, its class mark with what it will push with, its
// statuses as chips under it, a tick when it runs in at the press); its intent over its head as a glyph and a number, or,
// held behind the door, the move it loses, its rattle and the open door drawn over it; each caged thing's cell days on its
// cage; the hero's plate and his dares; the hand along the bottom with each card's Loud number; the piles; and the pen's
// column by the play disc (pen.tsx). Synthesis 2.8 and the asks T3-pen-screen, T3-pen-cage and T3-pen-push say what
// is read at a glance; every sentence is behind a hover (L74), and no timer is drawn.
//
// A fight's turn is cards played one at a time (a card with one play is a button that plays it; an aimed card is picked
// up and then its thing's plate plays it, or it is dragged onto its thing), the door set on the pen's switch, and one
// press of the play disc. While a card is held, dragged or pointed at, each plate and the pen show what it would make
// their numbers (`PenTurn.previews`: M1, LN43, the push a thing will have is on the screen before the play that pushes
// it past its nerve).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, CardFace, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { BLOCK_TIP, Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BlockShield, StatusRow } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { game } from "../content/index.ts";
import type { Kind, KindKey } from "../mechanics/pen/cards.ts";
import { KINDS, PREFIX } from "../mechanics/pen/cards.ts";
import { behindCount, behindTip, moreAhead } from "./behind.ts";
import { STORY_URLS, look, warmPictures } from "./art.tsx";
import type { Dress, Said } from "./dress.tsx";
import { DISC, DRESS, MARK } from "./dress.tsx";
import { CHALK, Count, DANGER, DareNoWin, Dares, NamedUnder, DoorSwitch, DrawnBox, Ghost, HitsAfter, PenPlate, PlayDisc, discTitle, forecastLine, metSaid } from "./pen.tsx";
import type { BeastObs, DoorPlan, GlyphName, Keys, Model, PenShown, PenTurn, PlayPreview, Shape, ThingLine } from "./shape.tsx";
import { CONTROL, DROP, HERO, VALUE, ZONE, thingFigure } from "./shape.tsx";
import type { AtPress, HandCard, Layout, Placed, ThingShown } from "./table.tsx";
import { Loud } from "./skin.tsx";
import type { CardNumber } from "./table.tsx";
import { SLOT, atPress, betOf, cagedOf, cardNumbers, encounterOf, faceOf, loudBesideTitle, framedOf, heroPlate, layoutOfModel, pageObs, penOf, planNow, presentedHand, pressSays, revealed, sizeOf, spinesNamed, loudFace, stageDress, standing, thingShown } from "./table.tsx";

export { framedOf };

// The stage stands in the window this page stands in: the game's own dress (table.tsx `sceneOf`).
stageDress(DRESS);

type Props = ViewProps<Shape>;

const CARD = { w: 120, h: 170 } as const;

/** The plays of a card: its keys, each with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, target: l.action.target as number | null }] : []));
}

/** The press: the one end of the turn legal now, with the door in force (engine.tsx `legal`). */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn")?.key ?? null;
}

/** The play a card dropped on a figure (or on the stage) makes: a card with no target plays wherever it lands on the stage. */
export function dropKey(legal: readonly Legal<Shape>[], card: number, target: string | null): { readonly key: ActionKey } | { readonly why: string } | null {
  const plays = playsOf(legal, card);
  if (plays.length === 0 || target === null) return null;
  const free = plays.find((p) => p.target === null);
  if (free !== undefined) return { key: free.key };
  const aimed = plays.find((p) => p.target !== null && DROP.thing(p.target) === target);
  if (aimed !== undefined) return { key: aimed.key };
  return { why: "Drop it on a thing that's loose: one behind the door can't be picked." };
}

/**
 * What an aimed card held with no thing pointed at shows on a thing's plate: what it does to that thing whichever thing it
 * is aimed at, which is its play on another thing (its Loud), or, with no other thing to aim at, its play on this one.
 * Regression (the looker-screen, T7 r4, 2026-12-12): Surprise! held over empty floor drew →6 on all three plates, each
 * plate the play aimed at itself, and read as every thing going to 6.
 */
export function unpointed<P>(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], uid: number, previewOf: (k: ActionKey) => { readonly things: Readonly<Record<string, P>> } | null): P | null {
  const other = plays.find((p) => p.target !== null && p.target !== uid) ?? plays.find((p) => p.target === uid);
  return other === undefined ? null : (previewOf(other.key)?.things[String(uid)] ?? null);
}

/** The key whose preview a card held, dragged or pointed at shows: its one play, or its play on the thing it is over. */
export function previewKey(legal: readonly Legal<Shape>[], card: number | null, overThing: number | null): ActionKey | null {
  if (card === null) return null;
  const plays = playsOf(legal, card);
  if (plays.length === 1) return plays[0]!.key;
  if (overThing === null) return null;
  return plays.find((p) => p.target === overThing)?.key ?? null;
}

/**
 * The names the piles take under NAMES: a word each, so the name under a glyph is no wider than the piles' column and its
 * count stands beside it, clear of the hand. Regression (the looker-screen, T7 r3, 2026-12-12): with NAMES on, "CARDS
 * PLAYED THIS TURN" ran under the first hand card at 1024 and 1280, its count under the card.
 */
export const PILE_NAMES = { draw: "Draw", discard: "Discard", played: "Played" } as const satisfies Readonly<Record<"draw" | "discard" | "played", string>>;

/** A glyph and its number; a number not known yet (null: the fight's first turn has not begun) is left blank, never 0. */
function Pile(props: { readonly glyph: "draw" | "discard"; readonly n: number | null; readonly title: string; readonly line: string; readonly field: string; readonly zone: string; readonly control?: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", fontSize: "var(--fs-xl)" }}>
      {/* The name stands under the glyph and its count together, so it never pushes the count out of the piles' column.
          Regression (the looker-screen, T7 r7, 2026-12-12): at 1024 with NAMES on, "DISCARD" pushed the count right,
          under the ring of the hand's first card picked up. */}
      <NamedUnder glyph={props.glyph} name={PILE_NAMES[props.glyph]}>
        <span data-pile-count="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Glyph name={props.glyph} size={26} />
          {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.field}>{props.n}</span>}
        </span>
      </NamedUnder>
    </span>
  );
}

/**
 * The pending choice's prompt, drawn in the band above the pen's column and never over the hand: what to pick and how
 * many are left. DONE takes the play disc's place while the engine lets the player stop.
 */
function ChoicePrompt(props: { readonly choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number }; readonly spot: Rect }) {
  const what = props.choice.choice === "topdeck" ? "ON TOP" : "EXHAUST";
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ ...at(props.spot), display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--fs-lg)" }}>
      {what} <span data-value-of="choice-left">{props.choice.remaining}</span>
    </span>
  );
}

/**
 * Where a card played this turn goes (2.2: it stays out, face up, until the turn ends), with its count and its words
 * behind a hover. A count not known yet (the fight's first turn has not begun) is left blank.
 */
function PlayedSpot(props: { readonly n: number | null }) {
  const tip = useTip({ title: "Cards played this turn", line: "A card you play stays out until the turn ends, then goes to the discard pile. No card is played twice in a turn." });
  return (
    <span {...tip} data-zone={ZONE.played} role="img" aria-label={props.n === null ? "Cards played this turn" : `Cards played this turn: ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", opacity: 0.85, fontSize: "var(--fs-lg)" }}>
      <NamedUnder glyph="played" name={PILE_NAMES.played}>
        <span data-pile-count="" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Glyph name="played" size={24} />
          {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={VALUE.played}>{props.n}</span>}
        </span>
      </NamedUnder>
    </span>
  );
}

/**
 * The turn the play disc speaks for: the one the page shows, so while a press plays out its tooltip still says that
 * turn's forecast; else the newest. Regression (the looker-screen, T7 r1 p1, 2026-12-11): it said the next turn's
 * forecast ("Then they hit you for 23") while the screen still played this turn's hits.
 */
export const discTurn = (m: Pick<Model, "obs" | "shown">): PenTurn | null => (m.shown as BeastObs | null)?.turn ?? (m.obs as BeastObs | null)?.turn ?? null;

/** What the play disc's tooltip says: what the press will do with the door in force, or that it ends the turn. */
export function pressLine(t: PenTurn | null, pen: PenShown | null, nameOf: (uid: number) => string, onBoard: ReadonlyMap<string, number> = new Map(), ahead = true, hp: number | null = null): string {
  const p = planNow(t);
  const pv = t?.pen ?? pen;
  // The Stunt Mat takes the first forfeit to land this fight: a dare lost now lands first when none is booked before it.
  const mat = t?.dare.mat === true && t.dare.due.length === 0;
  return p === null || pv === null ? "Ends your turn. Then the things move." : forecastLine(p, pv, nameOf, onBoard, mat, { matHeld: t?.dare.mat !== null && t?.dare.mat !== undefined, ahead }, t === null ? null : metSaid(t.dare.open, t.dare.pays, p), hp);
}

/**
 * The run bar's words, one saying for each count on every page. Regression (the lookers, T7 r2, 2026-12-11): the fight
 * said "Spent between fights." and "Every card you have." where the pages between said "Every door you shut pays it"
 * and "Every card you own.".
 */
export const PRIZE_LINE = "Every door you shut pays it, more the more it holds. Spend it at a shop.";
export const DECK_LINE = "Every card you own.";
export const MAP_LINE = "Every room on this floor, and the ways between them.";

/** The trophies the run holds, in the run bar: each a small picture that says its name and what it does when pointed at. */
export function Held(props: { readonly o: Observation }) {
  if (props.o.run.relics.length === 0) return null;
  return (
    <span data-region="relics" className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
      {props.o.run.relics.map((r) => (
        <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} />
      ))}
    </span>
  );
}

/** The hard rooms walked past (behind.ts): their count in the run bar, with what it means behind a hover. */
function LeftBehind(props: { readonly o: Observation }) {
  const n = behindCount(game, props.o);
  if (n === null) return null;
  return <BarItem glyph="left" n={n} valueOf={VALUE.left} label={`Hard rooms walked past: ${n}`} tip={behindTip(n, moreAhead(game, props.o))} />;
}

/** How far a fanned card's whole face is drawn above its spine, in design px, when it is shown (the peek). */
const PEEK_LIFT = 44;

/** A fanned card's whole face, drawn above its slot while it is pointed at, focused or picked. It takes no pointer. */
export function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number; readonly o: Observation | null }) {
  const left = Math.max(0, Math.min(props.room - CARD.w, props.slot.x));
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - PEEK_LIFT, width: CARD.w, height: CARD.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--shadow))" }}>
      <LoudOver face={faceOf(props.card, -1, props.o)} w={CARD.w} h={CARD.h}>
        <Card face={faceOf(props.card, -1, props.o)} w={CARD.w} h={CARD.h} zone="peek" playable={props.card.playable} kindWord={false} />
      </LoudOver>
    </div>
  );
}

// ---- a thing's parts ----------------------------------------------------------------------------------------------------------

/** A thing's push chip's name with NAMES on: what its number is, as the pen's own push chip is named. */
export const PUSH_NAME = "Push";

/** What a thing's class mark says behind its hover: how hard it is to hold, and what it would push with and why. */
export function classLine(x: ThingLine, louder = 0): string {
  // "In the pen it would push the bars with 6: its strain of 6. Held, it rattles 1 bar off" read cold as nobody's words
  // (the fixer, 2026-12-11): what it pushes with, and why when there is more to it than its kind.
  const where = x.inside ? "In the pen, it pushes on the bars with" : x.runs === null ? "Once it's in the pen, it will push on the bars with" : "It runs into the pen when you end the turn, and pushes on the bars with";
  // Indoor Voice's Fright as the turn ends lands before the run (press.ts): what it adds past the nerve is in the push.
  const voice = !x.inside && louder > 0 ? x.push - (x.strain + x.panic - x.took) : 0;
  const more = [...(x.panic > 0 ? [`${x.panic} more for being frightened past its nerve`] : []), ...(voice > 0 ? [`${voice} more from Indoor Voice as you end the turn`] : []), ...(x.took > 0 ? [`less the ${x.took} the pot paid it`] : [])];
  const why = more.length === 0 ? "" : ` That's ${x.strain} for its kind, ${more.join(", and ")}.`;
  // One word for one thing: Hold the Door's "nothing rattles", so a held thing rattles bars off. Regression (the
  // first-timer, T7 r7, 2026-12-12): the plates said "knocks 1 bar off" and the card "Nothing rattles this turn". The
  // class's word stays off: "Safe" read as harmless, and the game's own words keep the Site's trade words out (B5.22;
  // the cold read failed "Euclid" and "Keter" here by rule). The chip's glyph is the class.
  return `${where} ${x.push}.${why} While you hold the door, it rattles ${x.rattle} ${x.rattle === 1 ? "bar" : "bars"} off each turn.`;
}

/** What the tick on a thing says: how it comes into the pen at the press with the door in force, or that the door catches it. */
export function tickTip(a: NonNullable<AtPress>, x: ThingLine | null): { readonly glyph: GlyphName; readonly title: string; readonly line: string } {
  const push = x === null ? "" : `, and pushes on the bars with ${x.push}`;
  if (a === "caught") return { glyph: "cage", title: "Locked up when you end the turn", line: "The door shuts on it when you end the turn, and it's out of the fight for good." };
  if (a === "lured") return { glyph: "lured", title: "The pot brings it in", line: `The pot pays it ${x?.took ?? 0} to come into the pen when you end the turn${push}.` };
  return { glyph: "runs", title: "Runs into the pen when you end the turn", line: `It's frightened up to its nerve, so it runs into the pen when you end the turn${push}.` };
}


/**
 * A heal's note on its own chip of paper, so it reads over any picture behind it. Regression (the looker-screen, T7 r2,
 * 2026-12-11): the run page's "+13" stood white on the hall's cream ceiling at 1.15:1.
 */
export const RESTED_CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", flex: "none", padding: "2px 12px", borderRadius: "var(--radius)", background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke) solid var(--chip-frame)" };

/**
 * A Rest the step passed on its way to this page (slice.tsx `restOf`): what it healed. The run page draws its own; a
 * reward, Nan's hatch, or a fight the core went on to through a one-way Rest draws this. Regression (the looker-screen,
 * T7 r2, 2026-12-11): a Rest passed on the way into a fight healed 45 to 66 with no word on any page.
 */
export function RestedNote(props: { readonly heal: number | null; readonly style?: CSSProperties }) {
  const tip = useTip({ title: "You slept", line: `You passed a bunk room on the way and slept: +${props.heal ?? 0} health.` });
  if (props.heal === null) return null;
  return (
    <span {...tip} data-rested={String(props.heal)} role="img" aria-label={`Slept, and healed ${props.heal}`} className="display" style={{ ...RESTED_CHIP, gap: 8, fontSize: "var(--fs-lg)", ...props.style }}>
      <Glyph name="rest" size={26} />
      <span>+{props.heal}</span>
    </span>
  );
}

/**
 * The forfeits owed from the last fight that landed as this one began (the run's `owed`, kept until the fight closes),
 * on the fight's first turn, on a chip of paper by his plate: what each took, or that the Stunt Mat took the first.
 * Regression (the first-timer, T7 r3, 2026-12-12): a forfeit of 7 owed from a dare lost as a room cleared landed at the
 * next fight's first turn, 55 health became 48, and nothing on the screen said why.
 */
export function forfeitLanded(o: Pick<BeastObs, "owed"> & { readonly turn?: { readonly dare: { readonly mat: boolean | null } } | null }, turn: number): { readonly n: number; readonly line: string } | null {
  const owed = o.owed ?? [];
  if (turn !== 1 || owed.length === 0) return null;
  const matTook = o.turn?.dare.mat === false;
  const took = matTook ? owed.slice(1) : owed;
  const n = took.reduce((a, b) => a + b, 0);
  const what = owed.length === 1 ? "The forfeit of the dare you lost last fight" : "The forfeits of the dares you lost last fight";
  if (matTook) return { n, line: n === 0 ? `${what} landed as this fight began, and the Stunt Mat took it.` : `${what} landed as this fight began. The Stunt Mat took the first, and the rest cost ${n} health.` };
  return { n, line: `${what} landed as this fight began: ${n} health.` };
}

export function ForfeitNote(props: { readonly landed: { readonly n: number; readonly line: string } | null; readonly style?: CSSProperties }) {
  const tip = useTip({ title: "Forfeit paid", line: props.landed?.line ?? "" });
  if (props.landed === null) return null;
  return (
    <span {...tip} data-forfeit-landed={String(props.landed.n)} role="img" aria-label={props.landed.line} className="display" style={{ ...RESTED_CHIP, gap: 6, fontSize: "var(--fs-lg)", ...props.style }}>
      <Glyph name="forfeit" size={22} />
      {/* The Stunt Mat took it all: its trophy, never "−0" (the looker-screen, T7 r6, 2026-12-12). */}
      {props.landed.n === 0 ? <Glyph name="trophy" size={20} /> : <span>−{props.landed.n}</span>}
    </span>
  );
}

/**
 * A hand card narrower than a card's size (a hand of six or seven at 1024 by 768): its name across the whole top of the
 * face, its picture and glyph, and its Loud number in the room its rules leave (its rules are on the peek). Regression
 * (the three lookers, T7 r2, 2026-12-11): the Loud chip took 43 of the 98 px title bar, so "Surprise!" read "SURPRI /
 * SE!", "Hello, Everybody!" read "HELLO, EVERYB / ODY!" and "Room for One More" lost its last word.
 */
/**
 * Whether a narrow face's chips (its numbers, then its Loud chip) are drawn small to stand in one row: a row of them at
 * full size, as the display face draws its digits, is wider than the face. Regression (the looker-screen, T7 r7,
 * 2026-12-12): at 1024 Room for One More's bars, scare and Loud chips wrapped to a second row, up over its glyph's foot.
 */
export function narrowChipsSmall(numbers: readonly CardNumber[], loud: number | null, w: number): boolean {
  const digits = (n: number | null): number => (n === null ? 0 : String(n).length);
  const chips = numbers.map((x) => 28 + digits(x.n) * 10 + (x.scaled === true ? 9 : 0) + (x.per !== undefined ? 15 : 0));
  if (loud !== null) chips.push(loud <= 0 ? 26 : 30 + digits(loud) * 11);
  return chips.reduce((a, c) => a + c, 0) + NARROW_CHIP_GAP * Math.max(0, chips.length - 1) > w - 4;
}

/** The gap between a narrow face's chips. */
const NARROW_CHIP_GAP = 4;

export function NarrowCard(props: { readonly face: CardFace; readonly numbers: readonly CardNumber[]; readonly w: number; readonly h: number; readonly playable: boolean; readonly selected: boolean; readonly onPointerDown: ((e: PointerEvent<HTMLDivElement>) => void) | undefined }) {
  const f = loudFace(props.face);
  const flying = useFlyingCard(f.uid);
  const small = narrowChipsSmall(props.numbers, f.cost, props.w);
  return (
    <span data-narrow-card="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      <Card face={{ ...f, text: "", cost: null }} w={props.w} h={props.h} zone={ZONE.hand} playable={props.playable} kindWord={false} tips selected={props.selected} onPointerDown={props.onPointerDown} />
      {(f.cost !== null || props.numbers.length > 0) && (
        <span data-narrow-loud="" data-narrow-small={small ? "" : undefined} style={{ position: "absolute", left: 0, right: 0, bottom: Math.round(props.h * 0.1), display: "flex", justifyContent: "center", alignItems: "flex-start", gap: small ? 2 : NARROW_CHIP_GAP, flexWrap: "wrap", pointerEvents: "none", color: "var(--on-card)", ...chipWhileFlying(flying) }}>
          {/* What it does, as its rules print it (table.tsx `cardNumbers`): the first-timer, T7 r3. */}
          {props.numbers.map((x, i) => (
            // Named under the chip with NAMES on, as every count is (the looker-screen, T7 r5, 2026-12-12: the hand's chips
            // were not), in the card's ink and clear of the chip. Regression (the looker-screen, T7 r6, 2026-12-12): the
            // name stood inside the chip over its glyph, and the Loud chip's name was drawn in the page's light ink on the
            // card's paper, unseen.
            <NamedUnder key={i} glyph={x.glyph}>
              <span data-card-number={x.glyph} className="display" style={{ display: "inline-flex", alignItems: "center", gap: small ? 1 : 2, height: small ? 20 : 24, padding: small ? "0 4px 0 2px" : "0 5px 0 3px", borderRadius: 12, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke-hair) solid var(--chip-frame)", fontSize: small ? 14 : 17, lineHeight: 1 }}>
                <Glyph name={x.glyph} size={small ? 13 : 16} />
                {x.n}
                {x.scaled === true && <span aria-hidden="true">×</span>}
                {x.per !== undefined && <Glyph name={x.per} size={small ? 11 : 13} />}
              </span>
            </NamedUnder>
          ))}
          {f.cost !== null && (
            <span style={{ pointerEvents: "auto" }}>
              <NamedUnder glyph="loud">
                <Loud face={f} small={small} />
              </NamedUnder>
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/** A spine's room, as the shell's Card lays it (`Card.tsx`): its padding, and the Loud chip's and the glyph's size. */
const spineRoom = (w: number): { readonly pad: number; readonly disc: number } => (w < 136 ? { pad: 5, disc: 22 } : { pad: 7, disc: 26 });
/** The display face's widest capital, as a share of its size: what a word's letters are measured by before the page is. */
const CAP_W = 0.66;
/** The steps a spine's name is drawn at, largest first: none under the smallest text a screen holds (screen.text-size). */
const SPINE_NAME_PX = [12, 11, 10, 9] as const;

/**
 * The size a spine's name stands whole at across `room` and down `tall`, word by word, or null where no size holds its
 * longest word: the name is then left to the peek, never cut.
 */
export function spineName(title: string, room: number, tall: number): { readonly px: number; readonly lines: number } | null {
  const words = title.trim().split(/\s+/);
  for (const px of SPINE_NAME_PX) {
    const wide = (x: string) => x.length * CAP_W * px;
    if (words.some((x) => wide(x) > room)) continue;
    let lines = 1;
    let at = 0;
    for (const x of words) {
      const add = at === 0 ? wide(x) : wide(` ${x}`);
      if (at > 0 && at + add > room) {
        lines++;
        at = wide(x);
      } else at += add;
    }
    if (lines * px * 1.15 <= tall) return { px, lines };
  }
  return null;
}

/**
 * What a spine shows under its glyph, in what the fan leaves in sight: the card's numbers (table.tsx `cardNumbers`), so
 * two spines alike in glyph and Loud differ by what they do; and in a hand the fan names (table.tsx `spinesNamed`), its
 * name across the strip at a size whose every word stands whole. Regression (the lookers, T7 r6, 2026-12-12): at 1024 by
 * 768 a hand of seven cut "SURPRISE!" to "SURPRI" beside its Loud chip and "ROOM FOR ONE MORE" at its foot; and in a hand
 * of nine or ten, Put Up Bars and Mixed Company, Lean on It and Hold the Door each wore one spine, read only by hovering.
 */
export function SpineMarks(props: { readonly face: CardFace; readonly numbers: readonly CardNumber[]; readonly inSight: number; readonly w: number; readonly h: number; readonly named: boolean }) {
  const flying = useFlyingCard(props.face.uid);
  const { pad, disc } = spineRoom(props.w);
  const top = pad + 2 * disc + 16;
  const room = Math.max(0, Math.min(props.inSight, props.w) - 2 * pad);
  const chipRows = props.numbers.length === 0 ? 0 : Math.ceil(props.numbers.length / Math.max(1, Math.floor((room + 3) / 40)));
  const nameTall = props.h - top - pad - chipRows * 22 - 6;
  const name = props.named ? spineName(props.face.title, room, nameTall) : null;
  const ref = useRef<HTMLSpanElement>(null);
  // The page's own measure: a name its letters cut after all is left to the peek.
  const [cut, setCut] = useState<string | null>(null);
  const key = `${props.face.title}|${room}|${name?.px ?? 0}`;
  useLayoutEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const over = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    setCut(over ? key : null);
  }, [key]);
  if (room < 18 || (name === null && props.numbers.length === 0)) return null;
  return (
    <span aria-hidden="true" data-spine-marks="" style={{ position: "absolute", left: pad, top, width: room, color: "var(--on-card)", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, pointerEvents: "none", ...chipWhileFlying(flying) }}>
      {props.numbers.length > 0 && (
        <span style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
          {props.numbers.map((x, i) => (
            <span key={i} data-card-number={x.glyph} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 1, height: 19, padding: "0 4px 0 2px", borderRadius: 10, background: "var(--chip)", color: "var(--on-chip)", border: "var(--stroke-hair) solid var(--chip-frame)", fontSize: 14, lineHeight: 1 }}>
              <Glyph name={x.glyph} size={14} />
              {x.n}
              {x.scaled === true && <span>×</span>}
              {x.per !== undefined && <Glyph name={x.per} size={11} />}
            </span>
          ))}
        </span>
      )}
      {name !== null && (
        <span ref={ref} data-spine-name="" className="display" style={{ width: room, maxHeight: Math.ceil(name.lines * name.px * 1.15) + 2, overflow: "hidden", fontSize: name.px, lineHeight: 1.15, overflowWrap: "normal", wordBreak: "keep-all", ...(cut === key ? { visibility: "hidden" } : {}) }}>
          {props.face.title}
        </span>
      )}
    </span>
  );
}

/**
 * A hand card at a card's size whose title does not stand beside its Loud chip (table.tsx `loudBesideTitle`): its rules
 * kept, its Loud chip over the picture's top corner. Regression (the first-timer, T7 r3, 2026-12-12): "MEGAPH / ONE".
 */
/** Whether a card is in flight on the effects overlay (the shell hides the card in its place while its copy flies). */
function useFlyingCard(uid: number): boolean {
  const fx = useStore().fx;
  const flying = () => fx.flying(uid);
  return useSyncExternalStore(fx.subscribe, flying, flying);
}

/**
 * A Loud chip drawn beside its card hides with it while the card flies. Regression (the first-timer, T7 r4, 2026-12-12):
 * as the turn's cards went to the discard pile, their Loud chips hung in the empty hand band and read as cards to play.
 */
export const chipWhileFlying = (flying: boolean): CSSProperties => (flying ? { visibility: "hidden" } : {});

/**
 * Where a Loud chip off the title stands, as a share of the card's height: low in the picture, clear of a title of two
 * lines. Regression (the lookers, T7 r4, 2026-12-12): at a fifth of the height its tab stood over the foot of "HELLO, /
 * EVERYBODY!" and covered "Y!" (the title's two lines end near 0.22 of a 170 px card).
 */
export const LOUD_OFF_TOP = 0.44;

export function LoudOffCard(props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly playable: boolean; readonly selected: boolean; readonly spine: boolean | undefined; readonly onPointerDown: ((e: PointerEvent<HTMLDivElement>) => void) | undefined }) {
  const f = props.face;
  return (
    <LoudOver face={{ ...f, cost: null }} w={props.w} h={props.h}>
      <Card face={{ ...f, cost: null }} w={props.w} h={props.h} zone={ZONE.hand} playable={props.playable} kindWord={false} tips selected={props.selected} spine={props.spine} onPointerDown={props.onPointerDown} />
    </LoudOver>
  );
}

/**
 * A card (`children`, drawn from `face`) whose face carries no Loud chip beside its title, its title too long or its face
 * too narrow for one: its Loud chip over the picture's corner, low in it (`LOUD_OFF_TOP`), when it has a Loud number
 * (table.tsx `loudFace`). A face with its chip beside its title is drawn as it is.
 */
/** Where a Loud chip stands at the foot of a face whose rules are its hover's: its top, in the face's px. */
export const loudFoot = (h: number): number => h - LOUD_CHIP_H - 8;

export function LoudOver(props: { readonly face: CardFace; readonly w: number; readonly h: number; readonly under?: boolean; readonly children: ReactNode }) {
  const lf = loudFace(props.face);
  const flying = useFlyingCard(props.face.uid);
  const box = useRef<HTMLSpanElement | null>(null);
  // Where the face's picture window stands once drawn: the chip sits at its foot, and a face whose words took the whole
  // window (a long text on a narrow face) wears none, its Loud number in its words (the fixer, T7 r5, 2026-12-12: at 1024
  // by 768 the chip stood over I Bet I Can's rules on the Read page).
  const [at, setAt] = useState<number | null>(props.under === true ? loudFoot(props.h) : Math.round(props.h * LOUD_OFF_TOP));
  useLayoutEffect(() => {
    const el = box.current;
    const win = el?.querySelector<HTMLElement>(".card-window");
    if (el === null || el === undefined || win === null || win === undefined) return;
    // In design px: the page may stand scaled, so read both boxes and divide by the scale.
    const b = el.getBoundingClientRect();
    const r = win.getBoundingClientRect();
    const k = b.height > 0 ? b.height / props.h : 1;
    const hgt = r.height / k;
    // A face whose rules are its hover's (`under`: the deck in Nan's hatch, the deck drawer) has the room under its picture
    // empty: the chip stands there, clear of the glyph. Regression (the looker-rules, T7 r6, 2026-12-12): on the 84 px
    // faces of the hatch's deck row at 1024 by 768 the chip covered the right half of each glyph and ran past the picture.
    const foot = loudFoot(props.h);
    const next = props.under === true && foot >= Math.round((r.bottom - b.top) / k + 2) ? foot : hgt >= LOUD_CHIP_H + 4 ? Math.round((r.top - b.top) / k + hgt - LOUD_CHIP_H - 2) : null;
    setAt((was) => (was === next ? was : next));
  });
  if (props.face.cost !== null || lf.cost === null) return <>{props.children}</>;
  return (
    <span ref={box} data-loud-off="" style={{ position: "relative", display: "block", width: props.w, height: props.h }}>
      {props.children}
      {at !== null && (
        <span data-narrow-loud="" style={{ position: "absolute", ...(props.under === true ? { left: "50%", transform: "translateX(-50%)" } : { right: Math.min(6, Math.round(props.w * 0.05)) }), top: at, pointerEvents: "auto", color: "var(--on-card)", ...chipWhileFlying(flying) }}>
          <NamedUnder glyph="loud">
            <Loud face={lf} />
          </NamedUnder>
        </span>
      )}
    </span>
  );
}

/** The Loud chip's height (skin.tsx `Loud`). */
const LOUD_CHIP_H = 24;

/**
 * Why a hand card cannot be played now, in a player's words: a junk card never can; a card that is aimed has nothing loose
 * to aim at; else the core's own reason (core `cannotPlay`). Regression (the first-timer, T7 r2, 2026-12-11): with every
 * thing in the pen, Surprise! said Dead Air's "This card can't be played. It does nothing in your hand.", though it only
 * lacked a loose thing to frighten that turn.
 */
export function deadLine(h: Pick<HandCard, "type" | "why">): { readonly never: boolean; readonly line: string } {
  if (h.type === "junk") return { never: true, line: "This card can't be played. It does nothing in your hand." };
  const why = h.why ?? "";
  if (/target|aim/i.test(why)) return { never: false, line: "Nothing is loose to aim it at right now." };
  if (/played \d+ cards? this turn/.test(why)) return { never: false, line: "You can't play another card this turn." };
  return { never: false, line: "You can't play it right now." };
}

/**
 * How a hand card that cannot be played is faded: washed out and grey, and never see-through. Regression (the
 * first-timer, T7 r7, 2026-12-12): drawn at 0.55 opacity in a fanned hand, Dead Air let its neighbour's edge show through
 * its title, and read as two cards stuck together.
 */
export const DEAD_FADE = { filter: "grayscale(0.7) contrast(0.6) brightness(1.12)" } as const;

/** A hand card that cannot be played: faded, with why behind its hover. */
function DeadCard(props: { readonly name: string; readonly card: Pick<HandCard, "type" | "why">; readonly children: ReactNode }) {
  const dead = deadLine(props.card);
  const tip = useTip({ title: props.name, line: dead.line });
  return (
    <span {...tip} data-unplayable={dead.never ? "never" : "now"} style={{ display: "block", width: "100%", height: "100%", ...DEAD_FADE }}>
      {props.children}
    </span>
  );
}

/** The nerve bar (2.1): Fright fills it in his chalk and runs past its end by the panic; a preview is drawn dashed after it. */
function NerveBar(props: { readonly t: ThingShown; readonly ghost: number | null }) {
  const { fright, nerve, panic, figure } = props.t;
  const full = Math.max(1, nerve);
  const fill = Math.min(1, Math.max(0, fright) / full);
  const ghost = props.ghost === null ? null : Math.min(1, Math.max(0, props.ghost) / full);
  // The panic a play leaves (`after`): more is drawn as the longer run; less (Duck's calm, LN153) leaves the run dashed,
  // empty, so what the card takes off shows before it is played.
  const after = props.ghost === null ? panic : Math.max(0, props.ghost - nerve);
  const over = Math.max(panic, after);
  const calming = after < panic;
  const overW = over > 0 ? Math.round(10 + 18 * Math.min(1, over / (full / 2))) : 0;
  return (
    <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 2, minWidth: 40 }}>
      <span role="img" aria-label={`Fright ${fright} of nerve ${nerve}`} data-nerve-bar={figure} style={{ flex: 1, height: 12, border: "1.5px solid var(--plate-frame)", borderRadius: 3, background: "var(--hp-trough)", position: "relative", display: "block", overflow: "hidden" }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 * fill}%`, background: CHALK }} />
        {ghost !== null && ghost > fill && <span data-preview="" style={{ position: "absolute", left: `${100 * fill}%`, top: 0, bottom: 0, width: `${100 * (ghost - fill)}%`, border: `1.5px dashed ${CHALK}`, boxSizing: "border-box" }} />}
      </span>
      {overW > 0 && <span aria-hidden="true" data-panic-run={figure} {...(calming ? { "data-preview": "" } : {})} style={{ width: overW, height: 12, borderRadius: "0 6px 6px 0", background: calming ? "transparent" : `repeating-linear-gradient(135deg, ${CHALK} 0 4px, transparent 4px 7px)`, border: calming ? `1.5px dashed ${CHALK}` : undefined, boxSizing: "border-box", flex: "none" }} />}
    </span>
  );
}

/**
 * A thing's plate (2.8): Block, its Fright against its nerve and the bar; then its class mark with what it pushes with,
 * its statuses, a hider's chip and the press's tick. While a card aimed at it is held, the plate plays it (`actionKey`).
 */
/**
 * What a thing's plate says of its Fright: against its nerve, what is past it, and the Fright Indoor Voice lands on every
 * loose thing as the turn ends (`louder`, the pen's view), before the run. Regression (the looker-screen, T7 r3,
 * 2026-12-12): with Indoor Voice held, a moth at 7 of 8 wore the runs-in mark while its plate said "At 8 it runs into
 * the pen", and a thing past its nerve pushed 1 more than its tip added up to.
 */
export function frightLine(t: Pick<ThingShown, "fright" | "nerve" | "panic" | "stand">, louder: number, calmer: string | null, scare = 0): string {
  // A thing past its nerve names the answer the deck holds (LN153, T7 r4): Duck calms it back down to its nerve.
  // Regression (the owner, 2026-12-12): nothing on the screen offered a way to deal with a thing frightened too far. It
  // names Duck only while the deck holds a card that calms. Regression (the looker-rules, T7 r6, 2026-12-12): with Duck
  // taken out at Nan's hatch, every plate past its nerve still pointed to it.
  const answer = calmer === null ? "" : ` ${calmer} calms it back down to its nerve.`;
  // A held thing is in the pen already. Regression (the looker-rules, T7 r7, 2026-12-12): a moth held behind the door had
  // a plate that said "Fright 8 out of 8. At 8 it runs into the pen."
  const now = t.panic > 0 ? `Fright ${t.fright} out of ${t.nerve}: it's ${t.panic} past its nerve, and pushes that much harder in the pen.${answer}` : t.stand === "held" ? `Fright ${t.fright} out of ${t.nerve}. It's in the pen, behind the door.` : `Fright ${t.fright} out of ${t.nerve}. At ${t.nerve} it runs into the pen.`;
  if (t.stand !== "loose") return now;
  const then = t.fright + louder;
  const runs = t.fright < t.nerve && then >= t.nerve ? `, to ${then}, so it runs into the pen` : "";
  const voice = louder <= 0 ? "" : ` As you end the turn, Indoor Voice frightens it ${louder} more${runs}.`;
  // The pen's scare at the next turn, with the door held (`scare`): what takes a thing to its nerve a turn ahead.
  // Regression (the looker-screen and the first-timer, T7 r6, 2026-12-12): two moths at 7 of 8 read as safe, took the
  // scare, and ran in at the next press.
  const later = then + scare;
  const scared = scare <= 0 || then >= t.nerve ? "" : later >= t.nerve ? ` At your next turn, what's in the pen scares it ${scare} more, to ${later}, so it runs in when you end that turn.` : ` At your next turn, what's in the pen scares it ${scare} more.`;
  return `${now}${voice}${scared}`;
}

/**
 * What a thing's figure says on hover: where it stands, and what takes it into the pen. Regression (the looker-screen, T7
 * r7, 2026-12-12): a moth 4 past its nerve, running in at the press, said "Loose. Frighten it to its nerve and it runs
 * into the pen."
 */
export function figureLine(t: Pick<ThingShown, "stand" | "line">): string {
  if (t.stand === "held") return "Behind the door, held. Shut it to cage what's in there.";
  if (t.line === null) return "Loose.";
  if (t.line.runs !== null) return "Loose. It runs into the pen when you end the turn.";
  return "Loose. Frighten it to its nerve and it runs into the pen.";
}

/** The name of the deck's card that calms a thing past its nerve (Duck, LN153), or null when the deck holds none. */
export function calmerIn(deck: readonly { readonly card: string }[]): string | null {
  for (const c of deck) {
    const k = KINDS[c.card.slice(PREFIX.length) as KindKey] as Kind | undefined;
    if (k?.base.ops.some((op) => "pen" in op && op.pen === "calm") === true) return k.name;
  }
  return null;
}

export function ThingPlate(props: { readonly t: ThingShown; readonly rect: Rect; readonly actionKey: ActionKey | null; readonly preview: PlayPreview["things"][string] | null; readonly press: AtPress; readonly says: Says | null; readonly louder: number; readonly calmer: string | null; readonly scare: number; readonly onOver: (over: boolean) => void }) {
  const { t } = props;
  const x = t.line;
  const fig = t.figure;
  const arrived = useArrived(fig);
  const tip = useTip({ title: t.name, line: x === null ? "" : frightLine(t, props.louder, props.calmer, props.scare) }, { focusable: props.actionKey === null });
  const ghost = props.preview === null || props.preview.fright === t.fright ? null : props.preview.fright;
  const pushGhost = props.preview === null || x === null || props.preview.push === x.push ? null : props.preview.push;
  const tick = props.press !== null ? tickTip(props.press, x) : props.preview !== null && props.preview.runs !== null && x?.inside !== true ? tickTip(props.preview.runs === "prize" ? "lured" : "runs", x) : null;
  const body = (
    <span style={{ display: "flex", flexDirection: "column", gap: 5, width: "100%", textAlign: "left" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {t.block > 0 && <BlockShield figure={fig} n={t.block} u={1} tip={BLOCK_TIP(t.block)} />}
        {x !== null && !x.porter && (
          <span className="display" style={{ fontSize: 20, lineHeight: 1, whiteSpace: "nowrap", flex: "none", color: "var(--on-plate)", background: "var(--hp-back)", padding: "1px 4px", borderRadius: 4 }}>
            <span data-value-of={VALUE.fright(fig)}>{t.fright}</span>
            <span style={{ fontSize: 14 }}>
              /<span data-value-of={VALUE.nerve(fig)}>{t.nerve}</span>
            </span>
          </span>
        )}
        {x !== null && !x.porter && <NerveBar t={t} ghost={ghost} />}
        {/* While a card shows what it makes the Fright, its number stands in the past-nerve chip's place: the bar's run
            still shows what is past. Regression (the first-timer, T7 r5, 2026-12-12): at 1024 by 768 with three things,
            Duck's "→10" on a plate at 14/10 with its "+4" ran off the plate's edge and read "→1". */}
        {t.panic > 0 && ghost === null && (
          <span className="display" data-danger-chip="" style={{ ...DANGER, fontSize: 16, flex: "none" }}>
            +<span data-value-of={VALUE.panic(fig)}>{t.panic}</span>
          </span>
        )}
        {ghost !== null && <Ghost n={ghost} style={{ flex: "none", whiteSpace: "nowrap" }} />}
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 4, minHeight: 27 }}>
        {/* Named by what its number is, the push, with NAMES on: "Safe 6" under a moth that hits for 5 read as harmless (the first-timer, T7 r6, 2026-12-12). */}
        {x !== null && !x.porter && <Count glyph={x.cls} name={PUSH_NAME} n={x.push} field={VALUE.thingPush(fig)} ghost={pushGhost} tip={{ title: `Push: ${x.push}`, line: classLine(x, props.louder) }} />}
        <StatusRow figure={fig} statuses={t.statuses} u={0.85} />
        {x?.hidden === true && <Count glyph="hiding" n={null} tip={{ title: "Hiding", line: "What it will do shows once you aim a card at it." }} />}
        {tick !== null && (
          <span style={{ marginLeft: "auto" }} data-press-tick={tick.glyph} {...(props.press === null || props.says === null ? {} : saysAttrs(props.says))}>
            <Count glyph={tick.glyph} n={null} hot tip={{ title: tick.title, line: tick.line }} />
          </span>
        )}
      </span>
    </span>
  );
  return (
    <div
      {...(props.actionKey === null ? tip : {})}
      data-plate-of={fig}
      className="plate"
      role="group"
      aria-label={`${t.name}, Fright ${t.fright} out of ${t.nerve}`}
      // The plate's own hover is the tooltip's too when the tooltip is the plate's: a handler set here alone would stand in
      // place of the tooltip's, and its tooltip would never open on entering (the input loop's tip spec, 2026-12-11).
      onPointerEnter={(e) => {
        if (props.actionKey === null) tip.onPointerEnter(e);
        props.onOver(true);
      }}
      onPointerLeave={(e) => {
        if (props.actionKey === null) tip.onPointerLeave(e);
        props.onOver(false);
      }}
      style={{ ...at(props.rect, { height: undefined, minHeight: props.rect.h }), display: "flex", alignItems: "flex-start", padding: 3, zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}
    >
      {props.actionKey !== null ? (
        <ActionButton actionKey={props.actionKey} tip={tip} style={{ flex: 1, width: "100%", padding: 2, textTransform: "none", background: "var(--plate)", color: "var(--on-plate)", border: `var(--stroke) solid ${CHALK}`, minHeight: 0 }}>
          {body}
        </ActionButton>
      ) : (
        body
      )}
    </div>
  );
}

/**
 * A hover over a figure on the stage, naming it (the stage draws no words): its box, under its intent and its plate. It
 * takes no press and holds no control. Pointed at, it is the thing pointed at (`onOver`), as its plate is: a card held
 * shows what it would do aimed there. Regression (the looker-screen, T7 r3, 2026-12-12): with Surprise! held and the
 * pointer on a guard's figure, both guards' plates drew the "→6" each would have if aimed at, and the pen's forecast did
 * not move, since only the plate's hover said which thing was pointed at.
 */
export function FigureTip(props: { readonly f: Placed; readonly title: string; readonly line: string; readonly width?: number; readonly actionKey?: ActionKey | null; readonly onOver?: (over: boolean) => void }) {
  const arrived = useArrived(props.f.id);
  const words = useTip({ title: props.title, line: props.line }, { focusable: false });
  const over = props.onOver;
  const tip: typeof words =
    over === undefined
      ? words
      : {
          ...words,
          onPointerEnter: (e) => {
            words.onPointerEnter(e);
            over(true);
          },
          onPointerLeave: (e) => {
            words.onPointerLeave(e);
            over(false);
          },
        };
  const h = props.f.height;
  const w = props.width ?? Math.round(h * 0.6);
  const box = { position: "absolute", left: props.f.feet.x - w / 2, top: props.f.feet.y - h, width: w, height: h, ...arrivedStyle(arrived) } as const;
  // With a card picked up that can be aimed at it, the figure plays it, as its plate does: a player clicks the thing
  // (the first-timer, T7 r1 p1, 2026-12-11: a click on the moth showed its tooltip and played nothing).
  if (props.actionKey !== undefined && props.actionKey !== null)
    return (
      <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-figure-tip": props.f.id }} style={{ ...box, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none", zIndex: 2 }}>
        <span />
      </ActionButton>
    );
  return <div {...tip} data-figure-tip={props.f.id} aria-hidden="true" style={box} />;
}

/** The open pen's door drawn over a held thing (2.8: bars in front, the door ajar, his chalk tick), at its figure's box. */
function HeldDoor(props: { readonly f: Placed; readonly enemy: string }) {
  const arrived = useArrived(props.f.id);
  const h = props.f.height;
  const w = heldDoorWidth(h, props.enemy);
  return <DrawnBox svg={look.heldDoor({ w, h })} w={w} h={h} attrs={{ "data-held-door": props.f.id }} style={{ position: "absolute", left: props.f.feet.x - w / 2, top: props.f.feet.y - h, zIndex: 1, ...arrivedStyle(arrived) }} />;
}

/**
 * The held door's width over a thing `h` tall: as wide as the thing reaches, with a margin, as a shut cage's is.
 * Regression (the looker-screen, T7 r5, 2026-12-12): drawn at 0.72 of its height at every size, a held Rat Swarm's bars
 * stood over a third of the swarm, and a held moth's wings stood outside its bars.
 */
/**
 * How wide a thing's figure takes the pointer, a click and a card dropped on it: as wide as it reaches (table.tsx
 * `sizeOf`), never narrower than a standing figure. Regression (the first-timer, T7 r6, 2026-12-12): the Rat Swarm's heap
 * is drawn some 430 px wide at 1440 by 900 and took an aimed card on its middle 100 px alone; a click on the left-hand
 * rats did nothing.
 */
export const figureWidth = (h: number, enemy: string): number => Math.max(Math.round(h * 0.6), enemy === "" ? 0 : Math.round(2 * sizeOf(enemy).reach * h));

export const heldDoorWidth = (h: number, enemy: string): number => Math.round(h * overReach(enemy, 0.72));

/**
 * How wide a door or a cage over a thing stands, for each unit of its height: as wide as it reaches with a margin, at
 * least `least`. A painted figure's reach is its canvas's, which overstates its idle, so it stands at most 1.4; a drawn
 * one's is the drawing's own. Regression (the looker-screen, T7 r7, 2026-12-12): a held Rat Swarm's door, held to 1.4 of
 * its height, stood over half the swarm.
 */
export function overReach(enemy: string, least: number): number {
  const s = sizeOf(enemy);
  return s.drawn === true ? Math.max(least, 2 * s.reach + 0.1) : Math.min(1.4, Math.max(least, 2 * s.reach + 0.3));
}

/**
 * A shut cage over a caged thing whose caged pose is not painted (art.tsx `cage`), at its figure's box and as wide as the
 * figure reaches: a stand-in leans its idle for the caged pose, so without it the thing stood in the room like a fighter
 * (the lookers, T7 r1 p1, 2026-12-11: the Office Chair shut in).
 */
function CageOver(props: { readonly f: Placed; readonly enemy: string }) {
  // A margin round the figure on every side: a stand-in leans in its caged pose, and the office chair's back poked out of
  // the bars at the top right (the looker-screen, T7 r2, 2026-12-11).
  const h = Math.round(props.f.height * 1.1);
  const w = Math.round(props.f.height * overReach(props.enemy, 0.8));
  return <DrawnBox svg={look.cage({ w, h })} w={w} h={h} attrs={{ "data-cage-drawn": props.f.id }} style={{ position: "absolute", left: props.f.feet.x - w / 2, top: props.f.feet.y - h, zIndex: 1 }} />;
}

/**
 * The days on each caged thing's cell, by uid: the caged in the order caged, cut into cells by their head counts (the
 * pen's `cellsShut`, in the order shut). Synthesis 2.8 draws "one chalk mark, the cell's days, repeated on each cage of
 * the cell".
 */
export function cageDays(pen: Pick<PenShown, "cellsShut"> | null, caged: readonly { readonly uid: number }[]): ReadonlyMap<number, number> {
  const out = new Map<number, number>();
  let at = 0;
  for (const cell of pen?.cellsShut ?? []) {
    for (const c of caged.slice(at, at + cell.heads)) out.set(c.uid, cell.days);
    at += cell.heads;
  }
  return out;
}

// ---- the hand's places -----------------------------------------------------------------------------------------------------

/** Where each card of the hand stands this turn: its slot by uid, for the turn it was laid out in. */
export type Places = { readonly turn: string; readonly at: ReadonlyMap<number, number> };

/**
 * Each hand card's slot: the one it had earlier this turn, else the first slot no card holds; a new turn lays the hand
 * out afresh. A card played leaves its slot empty until the turn ends, so the card beside it does not slide under the
 * pointer. Regression (the looker-screen, T7 r1 p1, 2026-12-11): the hand closed up after a click play, Lean on It slid
 * from 674 to 544 px under the pointer, and a second click played a card the player had not aimed at.
 */
/** How many cards the turn's hand is being dealt to: the newest observation's hand, while it is on the turn shown; else 0. */
export function dealtTo(newest: Pick<Observation, "screen"> | null, turn: number): number {
  const e = encounterOf(newest as BeastObs | null);
  return e !== null && e.turn === turn ? e.hand.length : 0;
}

export function keepPlaces(prev: Places | null, turn: string, hand: readonly number[]): Places {
  const kept = prev !== null && prev.turn === turn ? prev.at : new Map<number, number>();
  const now = new Set(hand);
  const at = new Map<number, number>();
  // The cards still in hand keep their slots; a card played this turn keeps its slot empty (and takes it back on undo).
  for (const uid of hand) {
    const was = kept.get(uid);
    if (was !== undefined && ![...at.values()].includes(was)) at.set(uid, was);
  }
  for (const [uid, i] of kept) if (!now.has(uid) && ![...at.values()].includes(i)) at.set(uid, i);
  const taken = new Set(at.values());
  let next = 0;
  for (const uid of hand) {
    if (at.has(uid)) continue;
    while (taken.has(next)) next++;
    at.set(uid, next);
    taken.add(next);
  }
  return { turn, at };
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/**
 * Where the lines said over the stage stand. Across the window's top, in rows centred on it, where the rows (their width
 * and height estimated from their words: `captionRows`) stand clear of every standing thing's intent and of his head;
 * else at the window's top on his side, left of every standing thing's intent by `CAPTION_CLEAR`; else across the top.
 * Either way a caption's lines are balanced, so no word stands alone on a line. Regressions: (the gate, T7 r2,
 * 2026-12-11) a way in said whole in stacked captions, centred, covered the thousand eyes', the Counting Man's and the
 * Hall Monitor's intents at 1024 and 1280 wide; (the looker-screen, T7 r3, 2026-12-12) stacked on his side, three
 * captions covered his crown and his raised hand at 1024, and a wrap left "room" or "them." alone on a line.
 */
export function captionSpot(l: Pick<Layout, "window">, figures: readonly Pick<Placed, "id" | "intent" | "feet" | "height">[], said: readonly Said[] = []): CSSProperties {
  const left = l.window.x + 16;
  const top = l.window.y + 12;
  const things = figures.filter((f) => f.id !== HERO);
  // Clear of his channel's mark in the picture's top right corner (dress.tsx `ChannelMark`).
  const wide = l.window.w - 32 - MARK_ROOM;
  const rows = captionRows(said, wide);
  const clear = (box: Rect): boolean =>
    rows.every((w, i) => {
      const r = { x: left + (wide - w) / 2, y: top + i * (CAPTION_H + CAPTION_GAP), w, h: CAPTION_H };
      return r.x + r.w <= box.x || box.x + box.w <= r.x || r.y + r.h <= box.y || box.y + box.h <= r.y;
    });
  const keep = [...things.map((f) => ({ x: f.intent.x - INTENT_REACH, y: f.intent.y - INTENT_H, w: 2 * INTENT_REACH, h: INTENT_H })), ...figures.filter((f) => f.id === HERO).map(headOf)];
  if (said.length > 0 && keep.every(clear)) return { position: "absolute", left, width: wide, top, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-start", columnGap: CAPTION_GAP, textWrap: "balance" };
  const right = Math.min(l.window.x + l.window.w - 16 - MARK_ROOM, ...things.map((f) => f.intent.x - CAPTION_CLEAR));
  if (right - left >= CAPTION_LEAST) return { position: "absolute", left, width: right - left, top, alignItems: "flex-start", textWrap: "balance" };
  return { position: "absolute", left, width: wide, top, textWrap: "balance" };
}

/** The room the channel mark takes from the captions' right: the mark, its inset, and a gap. */
const MARK_ROOM = MARK.size + MARK.inset - 16 + 8;

/** How far left of a thing's intent the captions keep (its chips stand centred on it), and the least room on his side. */
export const CAPTION_CLEAR = 90;
const CAPTION_LEAST = 320;

/** A caption as drawn (the shell's `Captions`): its line at the large size, 1.3 lines high, 3 px above and below, rows 6 apart. */
const CAPTION_FS = 20;
export const CAPTION_H = Math.round(CAPTION_FS * 1.3) + 6;
export const CAPTION_GAP = 6;
/** A body face's widest mean advance, as a share of its size, and a speaker's capitals at the small size: a caption is never wider than this says. */
const ADVANCE = 0.52;
const SPEAKER = 0.66 * 14;
/** An intent's chips, as far as they reach each side of its centre and above its foot; his head, as a share of his height. */
const INTENT_REACH = 70;
const INTENT_H = 40;
const headOf = (f: Pick<Placed, "feet" | "height">): Rect => ({ x: f.feet.x - f.height * 0.32, y: f.feet.y - f.height, w: f.height * 0.64, h: f.height * 0.3 });

/** The width each row of captions takes across `w`, filled in order as the captions wrap: one row a line where it does not fit. */
export function captionRows(said: readonly Said[], w: number): readonly number[] {
  const rows: number[] = [];
  for (const c of said) {
    const cw = Math.min(w, Math.ceil(c.text.length * ADVANCE * CAPTION_FS + (c.by === null ? 0 : c.by.length * SPEAKER + 8) + 24));
    const last = rows.length - 1;
    if (last >= 0 && rows[last]! + CAPTION_GAP + cw <= w) rows[last] = rows[last]! + CAPTION_GAP + cw;
    else rows.push(cw);
  }
  return rows;
}

/** A refused drop's words, shown over the hand for a moment. */
type Refusal = { readonly why: string; readonly n: number };
const REFUSAL_MS = 2600;

/** The fight's page. No text on it is selected by a drag. */
const PAGE: CSSProperties = { position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" };

/**
 * The card pointed at, while it is still in the hand as drawn: a card that leaves the hand (played by a click, taken back
 * by undo while the pointer is elsewhere) fires no pointer-leave, so its pointing ends with it. Regression (the
 * looker-screen, T7 r2, 2026-12-11): a card's forecast ("→10" Block at his feet, "→4" in the pen) stayed on screen after
 * the card was gone, and came back with it when it was drawn again a turn later.
 */
export function livePeek(peek: number | null, hand: readonly { readonly uid: number }[]): number | null {
  return peek !== null && hand.some((h) => h.uid === peek) ? peek : null;
}

/**
 * Whether a hand card's place is still pointed at: the pointer is over it, or the keyboard's focus is in it. Checked as
 * the hand changes, since a card laid where the pointer was, or a button focused as the clicked one left, takes the
 * pointing with no pointer over it, and fires no leave when the pointer goes. Regression (the looker-screen, T7 r4,
 * 2026-12-12): the Surprise! that Read Me the Rules drew stood raised with both plates forecasting its play, with nothing
 * held and the pointer moved away three times.
 */
export function stillPointed(el: { matches(q: string): boolean; querySelector(q: string): unknown } | undefined): boolean {
  return el !== undefined && (el.matches(":hover") || el.querySelector(":focus-visible") !== null);
}

/**
 * Reads a pointed card again at each move of the pointer, once the browser has moved its hover (`later`): `clear` when it
 * is no longer pointed at. Returns the stop.
 */
export function watchPointed(win: Pick<EventTarget, "addEventListener" | "removeEventListener">, pointedNow: () => boolean, clear: () => void, later: (f: () => void) => () => void): () => void {
  let cancel = (): void => {};
  const read = (): void => {
    cancel();
    cancel = later(() => {
      if (!pointedNow()) clear();
    });
  };
  win.addEventListener("pointermove", read, { passive: true });
  return () => {
    win.removeEventListener("pointermove", read);
    cancel();
  };
}

/**
 * Whether a press that bursts the pen has let its things out on the page yet: while it plays (`replaying`), a thing that
 * was in the pen stands below the Fright it went in with, its calm folded. The pen's plate then reads the pen the press
 * leaves, and no door is drawn over what got out. Regression (the looker-screen, T7 r6, 2026-12-12): for about 2 s of a
 * burst the plates read 4 of 8 while the pen still read 17 and "→22", with the held door over the first moth and the
 * runs-in ticks on things that were out.
 */
export function burstLetOut(things: readonly Pick<ThingShown, "fright" | "line">[], plan: Pick<DoorPlan, "bursts"> | null, replaying: boolean): boolean {
  // A thing that runs in at this press and bursts it is let out too. Regression (the looker-screen, T7 r7, 2026-12-12):
  // in the Tenant, the moth ran in at 11 of 8 and burst the pen; its plate read 4 of 8 from 470 ms while the pen still
  // read "8 / →9" with the burst chip until about 2 s, since the moth had not been in the pen before the press.
  return replaying && plan?.bursts === true && things.some((t) => t.line !== null && (t.line.inside || (t.line.runs ?? null) !== null) && t.fright < t.line.fright);
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  // The story's painted pictures, decoded while the fight plays: an act's close stands whole at the last shut.
  useEffect(() => void warmPictures(STORY_URLS), []);
  const [pointed, setPeek] = useState<number | null>(null);
  const peek = livePeek(pointed, presentedHand(m)?.hand ?? []);
  useEffect(() => {
    if (pointed !== null && peek === null) setPeek(null);
  }, [pointed, peek]);
  const cardEls = useRef(new Map<number, HTMLElement>());
  const handSig = (presentedHand(m)?.hand ?? []).map((h) => h.uid).join(",");
  useLayoutEffect(() => {
    if (pointed !== null && !stillPointed(cardEls.current.get(pointed))) setPeek(null);
    // Read again as the hand changes, and below as the pointer moves.
  }, [handSig]);
  // While a card is pointed at, each move of the pointer reads it again once the browser has moved its hover: a card dealt
  // or drawn under a still pointer takes the pointing by an enter, and its leave may never come. Regression (the
  // looker-screen, T7 r5, 2026-12-12): Steel Bars, dealt where the plan's stop had been, stood raised with its forecast
  // after the pointer moved away twice.
  useEffect(() => {
    if (pointed === null || typeof window === "undefined") return;
    const nextFrame = (f: () => void) => {
      const id = requestAnimationFrame(f);
      return () => cancelAnimationFrame(id);
    };
    return watchPointed(window, () => stillPointed(cardEls.current.get(pointed)), () => setPeek((p) => (p === pointed ? null : p)), nextFrame);
  }, [pointed]);
  const [overThing, setOverThing] = useState<number | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const touched = useRef(false);
  const places = useRef<Places | null>(null);
  const latest = useRef(m);
  latest.current = m;
  const drag = useSyncExternalStore(drags.subscribe, drags.get, drags.get);
  useEffect(() => {
    if (refusal === null) return;
    const t = setTimeout(() => setRefusal((r) => (r?.n === refusal.n ? null : r)), REFUSAL_MS);
    return () => clearTimeout(t);
  }, [refusal]);
  const dress = props.dress ?? null;
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const l: Layout = layoutOfModel(m, box, framedOf(dress, box, o));
  const placed = (id: string): Placed | undefined => l.figures.find((f) => f.id === id);
  const pen = penOf(o);
  // The page draws the presented turn; the controls take the newest observation's keys.
  const shownTurn: PenTurn | null = o.turn ?? null;
  const nowTurn: PenTurn | null = m.obs?.turn ?? null;
  const plan: DoorPlan | null = planNow(shownTurn);
  const aim = m.aim;
  // What a card held, dragged or pointed at would make the numbers.
  const dragOver = drag === null ? null : drag.over !== null && drag.over.startsWith("e") ? Number(drag.over.slice(1)) : null;
  const pvKey = drag !== null ? previewKey(m.legal, drag.uid, dragOver) : previewKey(m.legal, aim ?? peek, aim !== null ? overThing : null);
  const preview: PlayPreview | null = pvKey === null ? null : (nowTurn?.previews[pvKey] ?? null);
  // A thing the press would catch wears the cage as its intent; with a card held, the press after that card. Regression
  // (the looker-rules, T7 r6, 2026-12-12): with Duck held, the moth its press would catch still showed its hit of 6.
  const caughtAt = preview?.caught ?? plan?.caught ?? [];
  const things = standing(m).map((e) => thingShown(e, pen, v, caughtAt.includes(e.uid as unknown as number)));
  // A burst's calm folded while its press plays: the pen and the doors are drawn as the press leaves them.
  const letOut = burstLetOut(things, plan, m.obs !== m.shown && m.shown !== null);
  const caged = cagedOf(m);
  const said = dress?.captions?.(m) ?? [];
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const press = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  const held = presentedHand(m)!;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const say = (why: string) => setRefusal((r) => ({ why, n: (r?.n ?? 0) + 1 }));
  // An aimed card held or pointed at with no thing chosen yet: each thing it can be aimed at shows what it would do there.
  const card = drag?.uid ?? aim ?? peek;
  const aimedAt = (uid: number): PlayPreview["things"][string] | null => {
    if (preview !== null) return preview.things[String(uid)] ?? null;
    return card === null ? null : unpointed(playsOf(m.legal, card), uid, (k) => nowTurn?.previews[k] ?? null);
  };
  const pick = (uid: number) => {
    const plays = playsOf(m.legal, uid);
    if (plays.length === 1) act(plays[0]!.key);
    else if (plays.length > 1) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  };
  const startCardDrag = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => latest.current.shell.replayKind === "other",
      onDrop: (card, target) => {
        const r = dropKey(latest.current.legal, card, target);
        if (r === null) return "none";
        if ("why" in r) {
          say(r.why);
          return "none";
        }
        act(r.key);
        return "taken";
      },
    });
  };
  const hero = placed(HERO)!;
  // The hand's places this turn (`keepPlaces`): a played card's slot stays empty, so nothing slides under the pointer.
  const turnKey = `${enc.case.id as string}:${v?.turn ?? 0}`;
  const kept = keepPlaces(places.current, turnKey, held.hand.map((x) => x.uid));
  places.current = kept;
  // The row is as long as the turn's hand was, so a card played at its end does not re-centre the rest; and while the
  // turn's hand is dealt, as long as the hand it is dealt to (the newest observation's, on the same turn), so the row is
  // laid once and nothing slides as each card lands. Regression (gfx:input tip-open at 1024 by 768, T7 r5, 2026-12-12):
  // the sixth card re-laid the row under a still pointer, Lean on It slid in where Surprise! had stood, and the first move
  // opened Surprise!'s tooltip over it.
  const slotCount = Math.max(held.hand.length, dealtTo(m.obs, v?.turn ?? enc.turn), ...[...kept.at.values()].map((i) => i + 1));
  const inSlot: (HandCard | undefined)[] = Array.from({ length: slotCount }, () => undefined);
  for (const h of held.hand) inSlot[kept.at.get(h.uid)!] = h;
  const slots = revealed(l.slots(slotCount), inSlot.map((x) => x !== undefined));
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : inSlot.findIndex((x) => x?.uid === peekUid);
  // A card drawn by its spine, or narrower than a card's size, shows its whole face above its slot while pointed at.
  const peeked = peekAt < 0 || (slots[peekAt]?.spine !== true && (slots[peekAt]?.w ?? SLOT.w) >= SLOT.w) ? null : { card: inSlot[peekAt]!, slot: slots[peekAt]! };
  // A choice from the hand the engine waits on (a card to put on top, to exhaust): the hand's cards answer it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const names = new Map<number, string>(enc.enemies.map((e) => [e.uid as unknown as number, e.name]));
  const nameOf = (uid: number) => names.get(uid) ?? "a thing";
  // How many loose or held things of each name stand in the room, so some of several alike are said as some of them.
  const onBoard = new Map<string, number>();
  for (const e of enc.enemies) onBoard.set(e.name, (onBoard.get(e.name) ?? 0) + 1);
  const cellDays = cageDays(pen, caged);
  const calmer = calmerIn(o.run.deck);
  const enemyOf = (uid: number): string => (enc.enemies.find((e) => (e.uid as unknown as number) === uid)?.enemy as string | undefined) ?? "";
  const band = { left: l.window.x, top: l.bandTop, width: l.window.w, height: l.window.y + l.window.h - l.bandTop };
  const ps = l.pen;
  return (
    <div data-region="fight" style={PAGE}>
      <RunBar
        style={{ ...at(l.bar) }}
        {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
        left={<BarItem glyph="prize" n={o.run.gold} valueOf={VALUE.prize} label={`Prize money ${o.run.gold}`} tip={{ title: `${o.run.gold} prize money`, line: PRIZE_LINE }} />}
        right={
          <>
            <BarItem glyph="deck" n={o.run.deck.length} valueOf={VALUE.deck} label={`Deck: ${o.run.deck.length} cards`} control={CONTROL.deck} onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: DECK_LINE }} />
            <Held o={o} />
            <LeftBehind o={o} />
            {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control={CONTROL.map} onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: MAP_LINE }} />}
          </>
        }
        variant={o.run.tuning?.name ?? null}
      />
      {/* The picture darkened toward its foot, as a player's is (LN26): dress, under every plate and intent. */}
      {dress?.foot !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x, top: l.stage.y + l.stage.h, width: l.stage.w, height: 0, pointerEvents: "none" }}>{dress.foot(l.stage.w)}</div>}
      {/* The stage takes a card with no target dropped on it. */}
      <div data-drop="stage" aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {/* His channel's mark in the picture's top corner, faint: the fight is his video (LN18, LN26). A picture, never a control. */}
      {dress?.mark !== undefined && <div aria-hidden="true" style={{ position: "absolute", left: l.stage.x + l.stage.w - MARK.size - MARK.inset, top: l.stage.y + MARK.inset, pointerEvents: "none" }}>{dress.mark(MARK.size)}</div>}
      {/* His camera set down on the floor, pointed at him: the fight is his video (LN18, LN26). A picture, never a control. */}
      {l.camera.w > 24 && <DrawnBox svg={look.camera({ w: l.camera.w, h: l.camera.h })} w={l.camera.w} h={l.camera.h} attrs={{ "data-camera": "" }} style={{ position: "absolute", left: l.camera.x, top: l.camera.y }} />}
      <FigureTip f={hero} title="The Beast" line="You. Get every one of them back in a cage." />
      {things.map((t) => {
        const f = placed(t.figure);
        return f === undefined ? null : <FigureTip key={`tip-${t.uid}`} f={f} width={figureWidth(f.height, enemyOf(t.uid))} actionKey={t.stand === "held" ? null : (aimKeys.find((k) => k.target === t.uid)?.key ?? null)} onOver={(on) => setOverThing((x) => (on ? t.uid : x === t.uid ? null : x))} title={t.name} line={figureLine(t)} />;
      })}
      {caged.map((c) => {
        const f = placed(thingFigure(c.uid));
        return f === undefined ? null : <FigureTip key={`tip-${c.uid}`} f={f} title={c.name} line="Caged. It's out of the fight for good." />;
      })}
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} />
      <RestedNote heal={m.rest?.heal ?? null} style={{ position: "absolute", left: hero.plate.x, top: hero.plate.y - 40, zIndex: "var(--z-live)" }} />
      <ForfeitNote landed={forfeitLanded(o as BeastObs, v?.turn ?? enc.turn)} style={{ position: "absolute", left: hero.plate.x + (m.rest === null ? 0 : 96), top: hero.plate.y - 40, zIndex: "var(--z-live)" }} />
      {preview !== null && preview.block !== (v?.block ?? enc.block) && (
        <span data-preview-of={HERO} style={{ position: "absolute", left: hero.plate.x + hero.plate.w - 70, top: hero.plate.y - 30, display: "inline-flex", alignItems: "center", gap: 3, zIndex: "var(--z-live)" }} className="display">
          <Glyph name="block" size={18} />
          <Ghost n={preview.block} />
        </span>
      )}
      {shownTurn !== null && <Dares dare={shownTurn.dare} spot={l.dares} left={enc.enemies.length} />}
      {things.map((t) => {
        const f = placed(t.figure);
        if (f === undefined) return null;
        const key = t.stand === "held" ? null : (aimKeys.find((k) => k.target === t.uid)?.key ?? null);
        const tp = aimedAt(t.uid);
        return (
          <div key={t.uid}>
            {t.stand === "loose" && <div data-drop={DROP.thing(t.uid)} aria-hidden="true" style={{ position: "absolute", left: f.plate.x, top: f.intent.y - 34, width: f.plate.w, height: f.plate.y + f.plate.h - (f.intent.y - 34), pointerEvents: "none" }} />}
            {/* The thing as drawn takes a card dropped on it too, however wide it reaches (the Rat Swarm's heap). */}
            {t.stand === "loose" && <div data-drop={DROP.thing(t.uid)} aria-hidden="true" style={{ position: "absolute", left: f.feet.x - figureWidth(f.height, enemyOf(t.uid)) / 2, top: f.feet.y - f.height, width: figureWidth(f.height, enemyOf(t.uid)), height: f.height, pointerEvents: "none" }} />}
            {t.stand === "held" && !letOut && <HeldDoor f={f} enemy={(enc.enemies.find((e) => (e.uid as unknown as number) === t.uid)?.enemy as string | undefined) ?? ""} />}
            <div style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", display: "flex", alignItems: "flex-end", gap: 6, zIndex: "var(--z-live)" }}>
              <IntentRow figure={t.figure} intent={t.intent} u={1} />
            </div>
            <ThingPlate t={t} rect={f.plate} actionKey={key} preview={tp} press={letOut ? null : atPress(plan, t.line, t.uid)} says={pressSays(plan, t.uid)} louder={pen?.louder ?? 0} calmer={calmer} scare={plan !== null && plan.door === "hold" && !plan.bursts && !plan.clears && !plan.runs.includes(t.uid) ? (pen?.scareNext ?? 0) : 0} onOver={(on) => setOverThing((x) => (on ? t.uid : x === t.uid ? null : x))} />
          </div>
        );
      })}
      {caged.map((c) => {
        const f = placed(thingFigure(c.uid));
        return f === undefined || look.cagePainted(look.figureArt(c.enemy)) ? null : <CageOver key={`cage-${c.uid}`} f={f} enemy={c.enemy} />;
      })}
      {caged.map((c) => {
        const f = placed(thingFigure(c.uid));
        const days = cellDays.get(c.uid);
        if (f === undefined || days === undefined) return null;
        return <DrawnBox key={c.uid} svg={look.tally(days)({ w: 44, h: 26 })} w={44} h={26} attrs={{ "data-cage-days": String(days), "data-cage-of": f.id }} style={{ position: "absolute", left: f.feet.x - 22, top: f.feet.y - Math.round(f.height * 0.42), zIndex: 1 }} />;
      })}
      {said.length > 0 && <Captions lines={said} style={captionSpot(l, [hero, ...things.flatMap((t) => { const f = placed(t.figure); return f === undefined ? [] : [f]; })], said)} />}
      {refusal !== null && (
        <span data-region="refusal" role="status" className="display" style={{ ...at(l.refusal), display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--fs-md)", zIndex: "var(--z-live)", pointerEvents: "none" }}>
          <span style={{ padding: "3px 12px", borderRadius: "var(--radius)", background: "var(--tip)", color: "var(--on-tip)" }}>{refusal.why}</span>
        </span>
      )}
      <div
        data-region="band"
        style={{ position: "absolute", ...band, background: "var(--ground)", borderTop: "var(--stroke-hair) solid var(--line)", ...(dress === null ? {} : { borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }) }}
      >
        {dress?.timeline !== undefined && pen !== null && dress.timeline(pen.caught / Math.max(1, pen.caught + enc.enemies.length), band.width, pen.things.filter((t) => t.inside).length / Math.max(1, pen.caught + enc.enemies.length), pen.caught + enc.enemies.length)}
        <div className="col" style={{ ...at(l.piles), gap: 10 }}>
          <Pile glyph="draw" n={held.draw} title="Draw pile" line="Cards still to draw. Each turn you draw half your deck." field={VALUE.draw} zone={ZONE.draw} />
          <Pile glyph="discard" n={held.discard} title="Discard pile" line="Cards from earlier turns. It is shuffled into a new draw pile when that runs out." field={VALUE.discard} zone={ZONE.discard} />
          {/* Where a card played this turn goes: it stays out, face up, until the turn ends (2.2). */}
          <PlayedSpot n={held.played} />
        </div>
        {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
        <div data-zone={ZONE.hand} style={{ position: "absolute", left: l.hand.x - l.window.x, top: l.hand.y - l.bandTop, width: l.hand.w, height: l.hand.h, isolation: "isolate" }}>
          {slots.map((r, i) => {
            const h = inSlot[i];
            const spot = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1 } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            // The table's slots keep their places whether or not a card is in them, and an empty one draws nothing: a dashed
            // well where a card was played read as a missing card (the verifier, 2026-12-11).
            if (h === undefined) return null;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            // A card narrower than a card's size (a hand of six or seven at 1024 by 768) shows its name, its Loud number
            // and its glyph, its rules on the peek: Last to Leave's rules did not stand in a 98 px face (screen.clipping,
            // the gate of T7 r1 p1), and L74 puts sentences behind a hover.
            const narrowCard = r.w < SLOT.w && !r.spine;
            const whole = faceOf(h, h.uid, o);
            const card = narrowCard ? (
              <NarrowCard face={whole} numbers={cardNumbers(o, h)} w={r.w} h={r.h} playable={choice === null ? h.playable : chosen !== null} selected={aim === h.uid} onPointerDown={plays.length > 0 ? startCardDrag(h.uid) : undefined} />
            ) : loudFace(whole).cost !== null && !r.spine && (whole.cost === null || !loudBesideTitle(whole.title, r.w)) ? (
              <LoudOffCard face={whole} w={r.w} h={r.h} playable={choice === null ? h.playable : chosen !== null} selected={aim === h.uid} spine={r.spine} onPointerDown={plays.length > 0 ? startCardDrag(h.uid) : undefined} />
            ) : (
              <Card face={whole} w={r.w} h={r.h} zone={ZONE.hand} playable={choice === null ? h.playable : chosen !== null} kindWord={false} tips selected={aim === h.uid} spine={r.spine} onPointerDown={plays.length > 0 ? startCardDrag(h.uid) : undefined} />
            );
            // A card that can never be played (Hard's junk) is drawn faded, and says so when pointed at (the lookers, T7 r1
            // p1, 2026-12-11: Dead Air looked playable, and a click did nothing and said nothing).
            const dead = choice === null && !h.playable && plays.length === 0;
            const bet = betOf(o, h);
            const noWin = bet !== null && bet > enc.enemies.length && !r.spine ? <DareNoWin bet={bet} left={enc.enemies.length} /> : null;
            const face = dead ? <DeadCard name={h.name} card={h}>{card}</DeadCard> : noWin === null ? card : (
              <span style={{ position: "relative", display: "block", width: "100%", height: "100%" }}>
                {card}
                {noWin}
              </span>
            );
            const fan = { "data-fan": "hand" };
            // A dead card is no control: a disabled button takes no hover in some browsers, and its words are its hover.
            const control = dead ? (
              <span data-fan="hand" style={{ position: "absolute", inset: 0 }}>
                {face}
              </span>
            ) : choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : plays.length === 1 ? (
                <ActionButton actionKey={plays[0]!.key} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : (
                <AimCard name={h.name} disabled={plays.length === 0} selected={aim === h.uid} onClick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimCard>
              );
            return (
              <div
                key={h.uid}
                ref={(el) => {
                  if (el !== null) cardEls.current.set(h.uid, el);
                  else cardEls.current.delete(h.uid);
                }}
                style={spot}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((p) => (p === h.uid ? null : p))}
                // The keyboard's focus points at a card; a focus the page moves as a clicked card leaves does not.
                onFocus={(e) => (e.target as Element).matches(":focus-visible") && setPeek(h.uid)}
                onBlur={() => setPeek((p) => (p === h.uid ? null : p))}
                onPointerDownCapture={(e) => (touched.current = e.pointerType === "touch")}
                onClickCapture={(e) => {
                  if (!r.spine || !touched.current || aim === h.uid || choice !== null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  send({ kind: "local", msg: { t: "aim", card: h.uid } });
                }}
              >
                {control}
                {r.spine && <SpineMarks face={whole} numbers={cardNumbers(o, h)} inSight={r.inSight} w={r.w} h={r.h} named={spinesNamed(held.hand.length)} />}
              </div>
            );
          })}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} o={o} />}
        </div>
        {pen !== null && <PenPlate pen={letOut ? (penOf(m.obs) ?? pen) : pen} plan={letOut ? planNow(nowTurn) : plan} preview={preview} spot={ps.plate} />}
        {choice !== null && <ChoicePrompt choice={choice} spot={ps.door} />}
        {choice === null && shownTurn !== null && <DoorSwitch turn={nowTurn ?? shownTurn} legal={m.legal} spot={ps.door} />}
        {done !== null ? (
          <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ ...at({ x: ps.disc.x, y: ps.disc.y + 20, w: ps.disc.w + 8, h: 64 }), fontSize: "var(--fs-xl)" }}>
            DONE
          </ActionButton>
        ) : (
          <PlayDisc pressKey={press} title={discTitle(discTurn(m))} line={pressLine(discTurn(m), pen, nameOf, onBoard, moreAhead(game, o), o.run.hp)} disc={ps.disc} label={ps.label} face={dress?.endTurn === undefined ? undefined : <span style={{ display: "inline-block", transform: `scale(${Math.min(ps.disc.w, ps.disc.h) / DISC})`, transformOrigin: "center", lineHeight: 0 }}>{dress.endTurn}</span>} />
        )}
        {plan !== null && choice === null && <HitsAfter plan={plan} spot={ps.hits} preview={preview} />}
        {/* The dress by the play disc, outside it (LN27; dress.tsx `byEndTurn`): while the disc ends the turn, never by DONE. */}
        {dress?.byEndTurn !== undefined && done === null && (
          <div data-region="by-end-turn" style={{ ...at(ps.beside), display: "flex", alignItems: "flex-end", justifyContent: "center", pointerEvents: "none" }}>
            {dress.byEndTurn}
          </div>
        )}
        <UndoButton style={{ ...at({ x: ps.undo.x + (ps.undo.w - 48) / 2, y: ps.undo.y, w: 48, h: 40 }), padding: 0, minHeight: 0 }} />
      </div>
      <DragLayer
        faceOf={(uid) => {
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : faceOf(h, h.uid, o);
        }}
      />
    </div>
  );
}

/**
 * A card aimed at one of several things: a click picks it and a click on a thing plays it there, or it is dragged onto
 * the thing; its tooltip says so. Regression (screen.tip-every-control, T7 r5, 2026-12-12; the first-timer: "hovering
 * Surprise! shows nothing at all"): it anchored no tooltip, the only hand card that did not.
 */
function AimCard(props: { readonly name: string; readonly disabled: boolean; readonly selected: boolean; readonly onClick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: `Play ${props.name}`, line: props.selected ? "Now click the thing to play it on." : "Drag it onto a thing, or click it and then the thing." });
  return (
    <UiButton control="aim" label={props.name} tip={tip} disabled={props.disabled} selected={props.selected} onClick={props.onClick} style={props.style} attrs={props.attrs}>
      {props.children}
    </UiButton>
  );
}

/**
 * E presses the play disc while the press is legal (its keycap shows in the disc's tooltip once a key has been used), and
 * never while the run's introduction stands over the fight.
 */
export const fightKeys: Keys = (e, m, send) => {
  if (m.shell.intro) return false;
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== "e") return false;
  const key = endTurnKey(m.legal);
  if (key === null) return false;
  send({ kind: "act", key });
  return true;
};
