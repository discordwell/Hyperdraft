// The fight's page (packages/shell/src/game.ts `Views.fight`), over the water the game's own stage draws (board/stage.tsx):
// the run bar; the water's numbers and everything in it that can be taken hold of (board/water.tsx); the hand with its
// limit and its piles; the sources and the mana; UNDO, MATH and END TURN, and beside END TURN what this turn
// comes to when it wins or kills. Words at rest are few (BRIEF 5.4), their meaning in tooltips.
//
// A card is dropped on what it is for (play.ts): the water, a foe, one of hers, a source, a card of her hand or of the spent
// pile; or it is picked up by a press and that pressed, all it can go to lit while it is held (LN2061c). A fish is put where it is to act (the owner, 2026-12-21: "I
// place my guys in the box, and the defenders move to block them"), and stays there until it is moved. No control takes a
// right click or a hold (LN2064a: those show a card's upgrades, the shell's own).

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { deckSaid } from "../mechanics/fall/words.ts";
import type { ActionKey, Input, Legal, Point, Rect, Send, Views, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { SEAM, designPoint, designRect, drags, dropUnder, startDrag, targetsOnPage } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { isRefused, parseAct } from "../mechanics/how.ts";
import type { Ask } from "../mechanics/types.ts";
import { COLOUR_WORD, FALL } from "../mechanics/types.ts";
import { cup, endTurnShell } from "../skin/ui.ts";
import { PHONE_MATH, RunBar } from "./bar.tsx";
import type { Board } from "./board/board.ts";
import { actKey, riseKey } from "./board/act.ts";
import { boardOf, playingOf } from "./board/board.ts";
import { live, risesSaid } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { lifeBox, lifeLeft, measureOf } from "./board/measure.ts";
import { DOOM, LOSS, PLATE } from "./board/skin-paint.ts";
import { homes, kinSize, lowKin } from "./board/stand.ts";
import { Water, useHeld, useMath, useRiser } from "./board/water.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { faceInHand, faceOf, printedFaceOf } from "./cards.tsx";
import { packOf } from "./gestures.tsx";
import { KeptTricks } from "./kept.tsx";
import { armsOut, colourAt, dropOn, giveInk, keyOver, markedOf, namesOf, ridesOf, solePlay, taken, takes, waysOf } from "./play.ts";
import { Ink, inkPainter } from "./ink.tsx";
import { StoneToken, StonesChoice } from "./stones.tsx";
import { armSlot } from "./board/ink/painter.ts";
import { GANG_DRAWER } from "./gang.tsx";
import type { Clear } from "./spent.tsx";
import { SpentRow } from "./spent.tsx";
import { ahead, orderOf, putAt } from "./turn.tsx";
import { UndoControl } from "./undo.tsx";
import { Ways } from "./ways.tsx";
import type { Colour, FallView, FightLayout, GlyphName, HandHeld, Model, Msg, OrderChoice, PgFace, PgObs, Shape, TurnView } from "./shape.tsx";
import { CONTROL, DROP, FIG, KEY, THING, VALUE, ZONE, mechOf, pageObs } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { TERM, encounterOf, handRow, handViewOf, layoutFor, presentedHand, sizesOf, slotsOf, termShort } from "./table.tsx";

type Props = ViewProps<Shape>;

// ---- the plays of the hand ---------------------------------------------------------------------------------------------

/** Every legal play of a hand card that the engine lists now. */
export const playsOf = (legal: readonly Legal<Shape>[], uid: number): ActionKey[] => legal.flatMap((l) => { const a = packOf(l); return a?.t === "play" && (a.card as number) === uid ? [l.key] : []; });

/** What a press on a hand card does, a press and not a drag: it picks the card up, or puts it back when it is the card held (LN2061c, LN503). */
export const pressCard = (held: number | null, uid: number): Msg => (held === uid ? { t: "drop" } : { t: "hand", held: taken(uid) });

/** What a hand card's play does that the facts can be held to (page.ts `Says`): the card leaves the hand. */
export function playSays(uid: number, plays: readonly ActionKey[]): Says | null {
  return plays.length === 0 ? null : { what: "leaves", of: `card:${uid}`, n: null, on: plays };
}

/** A hand card picked in a choice from the hand leaves it, on the action that picks it. */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/** END TURN's key among the legal actions: the pack's end of the draft, or the door of the spend step. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => packOf(l)?.t === "endTurn" || l.key === KEY.spendOpen)?.key ?? null;
}

// ---- small parts ---------------------------------------------------------------------------------------------------------

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === ZONE.hand ? d.uid : null;
}

/** What a card is for, before anything else that lies under it: what it can name, and who can carry it. */
const meantBy = (view: HandView): readonly string[] => [...namesOf(view), ...ridesOf(view)];

/**
 * What a card let go at `p` would be let go on: a thing it can name before any other there (a fish may swim before the
 * foe it is for), then Maren, who takes it as ink, else what is on top. Null over the hand, where it goes back. Read off the page as it stands: what a
 * lifted card opens (the spent pile's row, its ways in) was not there as the drag began.
 */
function dropAt(p: Point, names: readonly string[]): string | null {
  const hand = designRect(document.querySelector(`[data-zone="${ZONE.hand}"]`));
  if (p.x >= hand.x && p.x <= hand.x + hand.w && p.y >= hand.y && p.y <= hand.y + hand.h) return null;
  const all = targetsOnPage();
  const under = (of: (name: string) => boolean): string | null => dropUnder(all.filter((x) => of(x.name)), p.x, p.y, SEAM);
  return under((x) => names.includes(x)) ?? under((x) => colourAt(x) !== undefined) ?? under(() => true);
}

/** The drop under the drag now, read once for each move of it: a page read again and again as it draws is slow. */
const carried = (() => {
  let at_: { readonly d: object; readonly names: string; readonly drop: string | null } | null = null;
  return (names: readonly string[]): string | null => {
    const d = drags.get();
    if (d === null || d.from !== ZONE.hand) return null;
    const of = names.join();
    if (at_ === null || at_.d !== d || at_.names !== of) at_ = { d, names: of, drop: dropAt(d, names) };
    return at_.drop;
  };
})();

/**
 * A mark and a number, its words in a tooltip; a number not known yet is left blank, never 0. `quiet`: a part of a
 * larger anchor of words (a phone's sources and mana, one anchor a finger can find), drawn with no tooltip of its own.
 * On a phone an anchor is never smaller than a tap (`PHONE.tap`, LN4011): its box grows round what it draws.
 */
function Count(props: { readonly glyph?: GlyphName; readonly n: number | null; readonly title: string; readonly line: string; readonly said?: string; readonly field?: string; readonly zone?: string; readonly thing?: string; readonly size: number; readonly quiet?: boolean; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  // Its page rides on its tooltip (LN2094); a quiet part of a larger anchor carries none, its anchor's is the one.
  const tip = useTip({ title: props.title, line: props.line }, props.thing === undefined ? {} : { page: props.thing });
  const phone = useForm() === "phone";
  const room: CSSProperties = phone && props.quiet !== true ? { minWidth: PHONE.tap, minHeight: PHONE.tap, justifyContent: "center", boxSizing: "border-box" } : {};
  return (
    <span {...(props.quiet === true ? {} : tip)} data-zone={props.zone} role="img" aria-label={props.said ?? (props.n === null ? props.title : `${props.title} ${props.n}`)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: props.size, lineHeight: 1, ...room, ...props.style }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={Math.round(props.size * 1.15)} />}
      {props.children}
      {props.n === null ? null : <span data-value-of={props.field}>{props.n}</span>}
    </span>
  );
}

/** Which pile a pile is: the cards still to draw, the cards played and spent, the cards laid on the floor (`out`). */
type PileKind = "unseen" | "spent" | "out";

/**
 * Each pile's own mark (LN617, LN2088, L74; the slice's fixer, 2026-12-20: the three drew one card back, told apart by
 * their tooltips alone): the unseen pile a stack of backs, the spent pile two faces thrown down askew, the cards out of
 * the fight a card struck through.
 */
export function PileMark(props: { readonly kind: PileKind; readonly size: number }) {
  const card = (x: number, y: number, turn: number, fill: string, stroke: string, dash?: string) => (
    <rect x={x} y={y} width={11} height={15} rx={2} transform={`rotate(${turn} ${x + 5.5} ${y + 7.5})`} style={{ fill, stroke, strokeWidth: 1.4, ...(dash === undefined ? {} : { strokeDasharray: dash }) }} />
  );
  return (
    <svg data-pile-mark={props.kind} aria-hidden="true" width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flex: "none", overflow: "visible" }}>
      {props.kind === "unseen" && (
        <>
          {card(8, 6, 0, "var(--chip-frame)", "var(--line)")}
          {card(5, 3, 0, "var(--chip)", "var(--line)")}
          <circle cx={10.5} cy={10.5} r={3} style={{ fill: "none", stroke: "var(--line)", strokeWidth: 1.2 }} />
        </>
      )}
      {props.kind === "spent" && (
        <>
          {card(4, 5, -16, "var(--paper)", "var(--line)")}
          {card(9, 4, 12, "var(--paper)", "var(--line)")}
        </>
      )}
      {props.kind === "out" && (
        <>
          {/* A card laid on the floor's line, never struck through: these cards stand in the fight. */}
          {card(6.5, 2, 0, "var(--paper)", "var(--line)")}
          <path d="M2 21 H22" style={{ stroke: "var(--hot)", strokeWidth: 2.4, strokeLinecap: "round" }} />
        </>
      )}
    </svg>
  );
}

/**
 * How each pile says its count, as a person says it: "7 cards still to draw" (the cold read: "Still to draw 7" was said
 * by nobody). The cards laid this fight are said to be on the floor, where they stand: named "out of the fight", the
 * pile read as cards gone from it, and a Magic player read it as exile (the slice's p1 lookers, 2026-12-20; LN2003).
 */
const PILE_SAID: Record<PileKind, string> = { unseen: "still to draw", spent: "in the spent pile", out: "on the floor" };

/** A pile of cards, drawn as its own mark and its count; with `onOpen`, a press opens its cards (piles.tsx). */
function Pile(props: { readonly kind: PileKind; readonly zone: string; readonly n: number | null; readonly title: string; readonly line: string; readonly size: number; readonly thing?: string; readonly onOpen?: () => void }) {
  const { kind, n, size, onOpen } = props;
  const said = n === null ? props.title : `${n} ${n === 1 ? "card" : "cards"} ${PILE_SAID[kind]}`;
  const tip = useTip({ title: props.title, line: props.line }, props.thing === undefined ? {} : { page: props.thing });
  const phone = useForm() === "phone";
  const mark = <PileMark kind={kind} size={Math.round(size * 1.3)} />;
  if (onOpen === undefined) return <Count n={n} title={props.title} line={props.line} zone={props.zone} size={size} said={said} {...(props.thing === undefined ? {} : { thing: props.thing })}>{mark}</Count>;
  return (
    <button type="button" {...tip} onClick={onOpen} data-zone={props.zone} data-control={`pile-${kind}`} aria-label={said} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: size, lineHeight: 1, padding: 0, border: "none", background: "transparent", minWidth: phone ? PHONE.tap : 0, minHeight: phone ? PHONE.tap : 0, justifyContent: phone ? "center" : "flex-start" }}>
      {mark}
      {n !== null && <span>{n}</span>}
    </button>
  );
}

const CHIP: CSSProperties = { background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 8 };

// ---- the right column ------------------------------------------------------------------------------------------------------

const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

const word = (c: string): string => `${c[0]!.toUpperCase()}${c.slice(1)}`;

/** The mana's words: all she may spend now, and what each colour holds. */
export function manaLine(fall: Pick<FallView, "manaNow" | "mana">): string {
  const each = [...COLOURS.filter((c) => fall.mana[c] > 0).map((c) => `${fall.mana[c]} ${c}`), ...(fall.mana.any > 0 ? [`${fall.mana.any} of any colour`] : [])];
  // No "seam" (the module's word for a two-colour source, which no player is told; the first-timer's reading).
  return `${fall.manaNow} to spend now, from your sources; a source of two colours gives either.${each.length === 0 ? "" : ` In the pool: ${each.join(", ")}.`}`;
}

/** The skin's shell cup (skin/ui.ts `cup`), the mana's ground (L61). */
const CUP_SVG = cup();
/** END TURN's whorled shell roundel (skin/ui.ts `endTurnShell`, L61). */
const SHELL_SVG = endTurnShell();

/**
 * The mana as the packet draws it (L61; packet-lime-mat.md sections 3 and 5, the table's "Mana" row): lit beads in a
 * shell's cup, all she may spend now as the big number in it, each colour's bead under that with its count and a pearl for
 * mana of any colour with the amount beside it. With a play in the hand the number says what it leaves.
 */
function ManaCup(props: { readonly fall: FallView; readonly then: number | null; readonly w: number; readonly h: number; readonly quiet: boolean }) {
  const { fall } = props;
  const pool = COLOURS.filter((c) => fall.mana[c] > 0);
  const then = props.then === null || props.then === fall.manaNow ? null : props.then;
  // On a phone the two numbers of a held card stand past the cup's sides, as large as its text is anywhere.
  const big = Math.max(props.quiet && then !== null ? PHONE.text : 0, Math.round(Math.min(props.h * 0.36, 30) * (then === null ? 1 : 0.8)));
  const bead = Math.max(PHONE.text, Math.round(props.h * 0.2));
  return (
    <div data-region="mana" style={{ position: "relative", width: props.w, height: props.h, flex: "none" }}>
      <svg aria-hidden="true" viewBox="-76 -54 152 108" preserveAspectRatio="none" width={props.w} height={props.h} style={{ position: "absolute", inset: 0 }} dangerouslySetInnerHTML={{ __html: CUP_SVG }} />
      <span className="row" style={{ position: "absolute", left: "8%", right: "8%", top: "21%", justifyContent: "center", alignItems: "center", gap: 3, flexWrap: "nowrap", fontSize: big, lineHeight: 1, color: "var(--game-glow)" }}>
        <Count n={fall.manaNow} title="Mana" line={manaLine(fall)} field={VALUE.manaNow} thing={THING.term(TERM.mana)} size={big} quiet={props.quiet} style={{ minWidth: 0, minHeight: 0, ...(then === null ? {} : { color: "var(--paper)", fontSize: props.quiet ? big : Math.round(big * 0.8) }) }} />
        {then !== null && <span className="display" data-mana-then={then} style={{ whiteSpace: "nowrap" }}>→ {then}</span>}
      </span>
      {/* On a phone the cup is as small as its number: each colour stands beside it. */}
      <div className={props.quiet ? "col" : "row"} style={{ position: "absolute", ...(props.quiet ? { left: "100%", bottom: -3, gap: 0, lineHeight: 1 } : { left: "4%", right: "4%", top: "57%", gap: pool.length + (fall.mana.any > 0 ? 1 : 0) > 3 ? 3 : 6 }), justifyContent: "center", alignItems: "center", flexWrap: "nowrap" }}>
        {pool.map((c) => (
          <Count key={c} glyph={c} n={fall.mana[c]} title={word(c)} line={`${word(c)} mana in the pool.`} field={VALUE.mana(c)} thing={THING.term(c)} size={bead} quiet={props.quiet} style={{ color: "var(--paper)", minWidth: 0, minHeight: 0, flex: "none", gap: 2 }} />
        ))}
        {fall.mana.any > 0 && <Count glyph="generic" n={fall.mana.any} title="Any colour" line="Mana of any colour in the pool." size={bead} quiet={props.quiet} style={{ color: "var(--paper)", minWidth: 0, minHeight: 0, flex: "none", gap: 2 }} />}
      </div>
    </div>
  );
}

/**
 * The sources laid, each a round token of its colours (a rested one dim), over the mana's cup. On a phone the sources
 * and the mana are one anchor of words a finger finds (LN4011: each token and each count was under a tap), its line
 * saying each source and the pool; on a desk each part has its own.
 */
function Sources(props: { readonly fall: FallView; readonly rect: Rect; readonly size: number; /** Those the held card can name, and those it has. */ readonly lit: ReadonlySet<number>; readonly marked: ReadonlySet<number>; readonly over: string | null; readonly name: string; readonly onPick: ((uid: number) => void) | null; /** What is left to spend after the play she holds. */ readonly then: number | null; /** A source is held: it may be let go here too. */ readonly asks: boolean }) {
  const { fall } = props;
  const phone = useForm() === "phone";
  const stones = fall.stones.colours ?? [];
  const laid = fall.sources.length === 0 ? "No source laid." : `${fall.sources.length} ${fall.sources.length === 1 ? "source" : "sources"} laid: ${fall.sources.map((s) => `${s.colours.join(" or ")}${s.rested ? " (spent)" : ""}`).join(", ")}.`;
  const tip = useTip({ title: "Sources and mana", line: `${laid}${stones.length === 0 ? "" : ` ${stones.length === 1 ? "Stone" : "Stones"}: ${stones.map((c) => COLOUR_WORD[c]).join(", ")}.`} ${manaLine(fall)}` }, { page: THING.term(TERM.source) });
  const n = fall.sources.length + stones.length;
  const perRow = Math.max(1, Math.floor((props.rect.w + 3) / (props.size + 3)));
  // On a phone they stand in one row, one over another past what it holds, so none lies on the water over it.
  const rows = phone ? Math.min(1, n) : Math.ceil(n / perRow);
  const step = phone && n > 1 ? Math.min(3, (props.rect.w - n * props.size) / (n - 1)) : 3;
  const cupH = Math.max(phone ? 28 : 36, Math.min(Math.round(props.rect.w * 0.6), props.rect.h - rows * (props.size + 3) - 4));
  return (
    <div {...(phone ? tip : {})} data-zone={ZONE.sources} data-drop={DROP.pool} className="col" style={{ ...(props.asks ? { outline: "2px dashed var(--game-glow)", outlineOffset: 4, borderRadius: 14 } : {}), ...at(props.rect), gap: 4, justifyContent: "flex-end", alignItems: "center" }}>
      <div className="row" style={{ gap: phone ? 0 : 3, flexWrap: phone ? "nowrap" : "wrap", alignItems: "center", justifyContent: "center" }}>
        {fall.sources.map((s, i) => (
          <span key={s.card} style={{ display: "inline-flex", flex: "none", marginLeft: phone && i > 0 ? step : 0 }}>
            <SourceToken card={s.card} colours={s.colours} rested={s.rested} size={props.size} quiet={phone} ring={!props.lit.has(s.card) ? null : props.marked.has(s.card) || props.over === DROP.source(s.card) ? "marked" : "lit"} name={props.name} onPick={props.lit.has(s.card) && props.onPick !== null ? () => props.onPick!(s.card) : null} />
          </span>
        ))}
        {stones.map((c, i) => <span key={`stone-${i}`} style={{ display: "inline-flex", flex: "none", marginLeft: phone && fall.sources.length + i > 0 ? step : 0 }}><StoneToken colour={c} size={props.size} quiet={phone} /></span>)}
      </div>
      <ManaCup fall={fall} then={props.then} w={Math.min(props.rect.w, Math.round(cupH * (phone ? 1.4 : 1.75)))} h={cupH} quiet={phone} />
    </div>
  );
}

/** A source laid: a round token of its colours. `quiet`: a part of the phone's one anchor, no card a finger presses. */
function SourceToken(props: { readonly card: number; readonly colours: readonly Colour[]; readonly rested: boolean; readonly size: number; readonly quiet: boolean; /** The held card can name it, or has. */ readonly ring: "lit" | "marked" | null; readonly name: string; readonly onPick: (() => void) | null }) {
  // Named by its colour, as a player says it (the cold read read "Source drift"); it gives one mana of its colour a turn.
  const name = `${props.colours.map((c) => COLOUR_WORD[c]).join(" or ")} source`;
  const tip = useTip({ title: name, line: `It gives one ${props.colours.map((c) => COLOUR_WORD[c]).join(" or ")} mana a turn${props.rested ? "; spent this turn" : ""}.` }, { page: THING.term(TERM.source) });
  const card = props.quiet ? {} : { "data-card-uid": props.card, "data-card-zone": ZONE.sources };
  return (
    <span {...(props.quiet ? {} : tip)} {...card} data-drop={DROP.source(props.card)} data-aimed={props.ring === null ? undefined : ""} data-selected={props.ring === "marked" ? "true" : undefined} role={props.onPick === null ? "img" : "button"} aria-label={props.onPick === null ? name : `${props.name}: ${name}`} onClick={props.onPick ?? undefined} data-rested={props.rested ? "" : undefined} style={{ ...CHIP, width: props.size, height: props.size, borderRadius: props.size / 2, display: "inline-flex", alignItems: "center", justifyContent: "center", opacity: props.rested && props.ring === null ? 0.45 : 1, boxSizing: "border-box", ...(props.ring === null ? {} : { cursor: "pointer", outline: `3px solid ${props.ring === "marked" ? PLATE.marked : PLATE.open}`, outlineOffset: 2 }) }}>
      {props.colours.map((c) => (
        <Glyph key={c} name={c} size={Math.round(props.size * (props.colours.length > 1 ? 0.45 : 0.7))} />
      ))}
    </span>
  );
}

/** MATH: the working of every number, on the water, on or off (the owner, 2026-12-21: "if we have a detailed combat overlay, there should be a toggle for it"). */
function MathToggle(props: { /** Null: in a phone's bar, among its marks. */ readonly rect: Rect | null }) {
  const on = useMath();
  const tip = useTip({ title: "Math", line: "Shows the working on the water: what each strike lands and what it is made of, what each creature takes, and the order guards are met in." });
  const { rect } = props;
  return (
    <button type="button" {...tip} data-control={CONTROL.math} aria-pressed={on} className="display" onClick={() => live.setMath(!on)} style={{ ...(rect === null ? { width: PHONE_MATH, height: PHONE.tap, flex: "none" } : at(rect)), ...CHIP, minWidth: 0, minHeight: 0, padding: 0, borderRadius: 10, fontSize: rect === null ? 13 : 15, fontWeight: 750, letterSpacing: 0.4, zIndex: 13, cursor: "pointer", ...(on ? { background: "var(--paper)", color: "var(--on-paper)", border: "1.5px solid var(--ink)" } : { opacity: 0.86 }) }}>
      MATH
    </button>
  );
}

/** What this turn comes to, where it ends the fight: said large, before END TURN is pressed. */
const VERDICT = {
  dies: { words: "YOU DIE", line: "If you end the turn now, the hunt's strikes take the last of your health.", look: PLATE.dying },
  wins: { words: "YOU WIN", line: "If you end the turn now, you win the fight.", look: { background: "var(--game-glow)", color: "var(--ink)", borderColor: "var(--paper)" } },
} as const;

function Verdict(props: { readonly verdict: Board["verdict"]; readonly doubt: boolean; readonly rect: Rect }) {
  const v = props.verdict === null ? null : VERDICT[props.verdict];
  const tip = useTip({ title: v?.words ?? "This turn", line: v?.line ?? "Nothing ends this turn." });
  if (v === null) return null;
  return (
    <div {...tip} data-region="verdict" data-verdict={props.verdict!} role="status" className="display" style={{ ...at(props.rect), ...v.look, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxSizing: "border-box", borderWidth: 2.5, borderStyle: "solid", borderColor: "currentcolor", borderRadius: 12, fontSize: props.doubt ? 21 : 26, fontWeight: 850, lineHeight: 1, letterSpacing: 0.6, whiteSpace: "nowrap" }}>
      <Glyph name={props.verdict === "dies" ? "dies" : "strike"} size={24} />
      {v.words}
      {props.doubt && <Glyph name="hidden" size={20} />}
    </div>
  );
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** How far a small card's whole face is drawn above it when it is pointed at (the peek), as a share of its height. */
const PEEK_LIFT = 0.26;

/**
 * A card's whole face while it is pointed at, focused or picked (the peek), over a card laid too small for its words. On a
 * phone it stands at the water's left, over Maren's side, clear of every foe a picked card goes to, large enough for its
 * rules at a phone's least size; and picked up there it is the card in the hand, so a tap on it puts it back. Regression
 * (Pelagic's screen, 2026-12-22): it stood over its slot, hid the squid behind it, and a tap on its picture struck that squid.
 */
function Peek(props: { readonly card: HandCard; readonly view: HandView | null; readonly at: Point; readonly size: { readonly w: number; readonly h: number }; readonly onPut?: (() => void) | undefined; readonly why?: string | undefined }) {
  return (
    <div data-peek="" aria-hidden="true" onClick={props.onPut} style={{ position: "absolute", left: props.at.x, top: props.at.y, width: props.size.w, height: props.size.h, zIndex: 100, pointerEvents: props.onPut === undefined ? "none" : "auto", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceInHand(props.card, -1, props.view)} w={props.size.w} h={props.size.h} zone="peek" playable={props.card.playable} kindWord={false} />
      {/* A desk's tooltip says it over the card; a phone's tap opens none. */}
      {props.why !== undefined && (
        <span data-words="why" className="display" style={{ position: "absolute", left: 6, right: 6, bottom: 34, padding: "5px 4px", borderRadius: 7, background: DOOM, color: "var(--paper)", border: `1.5px solid ${LOSS}`, fontSize: 13, fontWeight: 750, lineHeight: 1.1, textAlign: "center", textTransform: "none", letterSpacing: 0 }}>
          {props.why}
        </span>
      )}
    </div>
  );
}

/** The card under a finger that carries it: small, and above the finger, so what it is dropped on is seen. */
const LIFTED = { w: 80, h: 104, over: 22 } as const;

/** A held card over what it may name: small, and over the pointer, so that no number of its own lies on the numbers it would make (the player of 2026-12-22: "4/4" through "4/4"). */
const OVER_ONE = { desk: { w: 84, h: 112, above: 34 }, phone: { w: 60, h: 78, above: 34 } } as const;

/** The two bubbles a card may come in by: the card stands over the bubble's cost too. */
const DROP_WAYS: readonly string[] = [DROP.way("whole"), DROP.way("young")];

/** The water between Maren's life, with all it may say, the first of the kin and the food. */
function clearWater(stage: Rect, b: Board | null, u: Measure): Clear {
  const box = lifeBox(u, { moves: true, doubt: true, marks: 1 });
  const at = b === null ? null : homes(b, u);
  const first = Math.min(u.W, ...(b?.kin ?? []).map((x) => at!.get(x.uid)!.x - kinSize(x).w / 2));
  return { from: stage.x + lifeLeft(u, u.marenBar.x, box, true) + box.w + 24, to: stage.x + first * u.k - 18, foot: stage.y + (u.food.y - 30) * u.k };
}

/** A card that cannot be played now, under a shade: seen before it is tried. */
const SHADE: CSSProperties = { position: "absolute", inset: 0, zIndex: 2, borderRadius: 9, background: "var(--ink)", opacity: 0.42, pointerEvents: "none" };

/** One she can still ink with: a lighter shade than a card of no use now, and none on a Silt, which is there for that alone. */
const INK_SHADE = 0.2;

/** Why a card can't be played, as a sentence starts: the module's own words. */
const sentence = (why: string | null): string => (why === null || why === "" ? "It can't be played now" : `${why[0]!.toUpperCase()}${why.slice(1)}`);

/** Says no with the card itself: it shakes where it lies. */
const shake = (el: HTMLElement | null, still: boolean): void => {
  if (!still) el?.animate?.([0, -6, 6, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 280 });
};

/** The peek's size on a phone: a printed card's proportions, as tall as the water and the hand leave it. */
export function phonePeek(l: Pick<FightLayout, "stage" | "hand">): { readonly w: number; readonly h: number } {
  const h = Math.min(232, l.stage.h - 12);
  return { w: Math.round(h * 0.71), h };
}

/** Where the peek stands on a phone, by whom its card may go to: they wait for the next tap. Over her fish at the left; for a card that names one of hers, or rides one, over the hunt; for one that may do both, between the two. */
export function phonePeekX(l: Pick<FightLayout, "stage">, w: number, view: Pick<HandView, "aims" | "aboard" | "full"> | null): number {
  if (view === null || view.aims.followers.length + ridesOf(view).length === 0) return 4;
  return Math.round(l.stage.x + (l.stage.w - w) * (view.aims.foes.length > 0 ? 0.4 : 1)) - 4;
}

/** A hand card's words stand over its whole face where that is shown, never on it. */
const overPeek = (): HTMLElement | null => document.querySelector<HTMLElement>("[data-peek]");

/** What a card asks for, as its tip says where it is dropped. */
const ITS: Readonly<Record<Ask["of"], string>> = { foe: "its foe", kin: "its kin", mine: "one of your followers", any: "a creature", spent: "a card of your spent pile", hand: "cards of your hand", sources: "your sources" };

/** Where a card that a play takes goes, in words: what it is dropped on, or picked up and then pressed. `rides`: a guest, and one of hers can carry it. */
function goesTo(asks: Ask | null, aimed: boolean, rides: boolean): string {
  if (rides) return aimed ? "Now press the follower it rides on, or the water, or press it again to put it back." : "Drag it onto one of your followers to ride on it, or onto the water to swim by itself.";
  if (asks === null) return aimed ? "Now press the water, or press it again to put it back." : "Drag it onto the water, or pick it up and then press the water.";
  const of = ITS[asks.of];
  if (asks.most === 2) return aimed ? "Now press two of your followers, or press it again to put it back." : "Drag it onto one of your followers, then press the other.";
  if (asks.most !== 1) return aimed ? `Press ${of} to mark them, then the water, or press it again to put it back.` : `Drag it onto the water, mark ${of}, and press the water.`;
  return aimed ? `Now press ${of}, or press it again to put it back.` : `Drag it onto ${of}, or pick it up and then press ${of}.`;
}

/**
 * A card of the hand as a control. A press picks it up, or puts it back; `one`: the play it makes with nothing more to
 * say, which Enter makes at once. A card nothing takes is marked `aria-disabled`, never `disabled`: a disabled button takes
 * no tap, so a finger never saw its face, and the keys never reached it (the slice's integrator, 2026-12-20: the shell's
 * hand.spec touched Bosun and no peek opened).
 */
function CardButton(props: { readonly card: HandCard; readonly asks: Ask | null; /** A guest, and one of hers can carry it. */ readonly rides: boolean; readonly can: boolean; readonly lifts: boolean; readonly one: ActionKey | null; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const { card, can, lifts, one, aimed } = props;
  const why = sentence(card.why);
  const tip = useTip({ title: card.name, line: can ? goesTo(props.asks, aimed, props.rides) : `${why}${/[.!?]$/.test(why) ? "" : "."}${lifts ? " Maren can take it as ink." : ""}` }, { page: THING.card(card.card), anchor: overPeek, acts: true });
  // `aim`: a card that goes at a thing, picked up by a press and then that pressed (the shell's own gesture specs read it).
  const control = can && (props.asks !== null || props.rides) ? { control: "aim" } : {};
  if (one !== null)
    return (
      <ActionButton keyboardOnly actionKey={one} {...control} tip={tip} style={props.style} attrs={aimed ? { ...props.attrs, "data-selected": "true" } : props.attrs}>
        {props.children}
      </ActionButton>
    );
  return (
    <UiButton {...control} label={card.name} selected={aimed} onClick={props.onPick} style={lifts ? props.style : { ...props.style, cursor: "default" }} attrs={lifts ? props.attrs : { ...props.attrs, "aria-disabled": "true" }} tip={tip}>
      {props.children}
    </UiButton>
  );
}

/** With a card picked up, a press on the open water lets it go there. Out of the Tab order: the keys play a card from the hand. */
function WaterButton(props: { readonly name: string; readonly line: string; readonly rect: Rect; readonly onPress: () => void }) {
  const tip = useTip({ title: props.name, line: props.line });
  return <UiButton control="aim-stage" label={props.name} tip={tip} onClick={props.onPress} attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>{null}</UiButton>;
}

/**
 * END TURN as the packet draws it (L61; packet-lime-mat.md section 3 and the table's "End turn" row): the whorled shell
 * roundel, its two words on a band across its foot. On a turn that kills her it is the colour of dying; a phone, which has
 * no room beside it, says there what the turn comes to.
 */
function EndTurnFace(props: { readonly words: string; readonly phone: boolean; readonly verdict: Board["verdict"] }) {
  const { phone, verdict } = props;
  const v = verdict === null ? null : VERDICT[verdict];
  const doomed = verdict === "dies";
  return (
    <span style={{ position: "relative", display: "flex", width: "100%", height: "100%", alignItems: "flex-end", justifyContent: "center" }}>
      <svg aria-hidden="true" viewBox="-58 -58 116 116" style={{ position: "absolute", left: "50%", top: 0, height: phone ? "100%" : "92%", aspectRatio: "1", transform: "translateX(-50%)", ...(doomed ? { filter: "hue-rotate(228deg) saturate(1.1) brightness(.78)" } : {}) }} dangerouslySetInnerHTML={{ __html: SHELL_SVG }} />
      <span className="display" data-words="end-turn" style={{ position: "relative", width: "100%", padding: phone ? "3px 0" : "6px 0", borderRadius: phone && v !== null ? 10 : 999, background: doomed ? DOOM : "var(--ink)", color: "var(--paper)", fontSize: phone ? 14 : 20, lineHeight: 1.05, textAlign: "center", whiteSpace: "nowrap", border: `var(--stroke-hair) solid ${doomed ? LOSS : "var(--line)"}` }}>
        {phone && v !== null && (
          <span data-region="verdict" data-verdict={verdict!} style={{ display: "block", fontSize: 18, fontWeight: 850, color: doomed ? LOSS : "var(--game-glow)" }}>
            {v.words}
          </span>
        )}
        {props.words}
      </span>
    </span>
  );
}

/**
 * Where a prompt of the hand stands (the spend step's, a choice's): at the top of the water, clear of MATH's corner on a desk and of
 * the hand (L100).
 */
export function promptPlace(l: Pick<FightLayout, "stage">, phone: boolean): CSSProperties {
  if (phone) return { position: "absolute", left: l.stage.x + 74, top: l.stage.y + 6, whiteSpace: "nowrap", zIndex: 13 };
  return { position: "absolute", left: l.stage.x + l.stage.w / 2, top: l.stage.y + 8, transform: "translateX(-50%)", whiteSpace: "nowrap", zIndex: 13 };
}

/**
 * END TURN, with words of its own for its tooltip: what ending the turn does (the first-timer's reading: its tip named
 * itself, the shell's spoken name; the slice's p1 fixer, 2026-12-20), or, past the hand's limit, that the cards over it
 * are spent first.
 */
export const END_TURN_LINE = { end: "Your followers act on their orders, then the hunt takes its turn.", spend: "You will hold more cards than your hand's limit: pick the ones to spend first." } as const;

/**
 * END TURN with an ink half given: the cards come back to the hand and the water says what it still needed, so that the
 * next press ends the turn knowingly. True where it did. Regression (the player of 2026-12-22): two cards in her arms went
 * without a word.
 */
function inkWaits(m: Model, send: Send<Shape>): boolean {
  const { arms } = m.local;
  const takes = mechOf(m.obs)?.fall.ink.takes ?? 0;
  if (arms.length === 0) return false;
  const n = takes - arms.length;
  const maren = live.scene?.actor(FIG.hero);
  if (maren !== undefined) live.say(`This ink needs ${n} more card${n === 1 ? "" : "s"}`, "water", { x: maren.x, y: maren.y - 120 });
  send({ kind: "local", msg: { t: "arms", arms: [] } });
  return true;
}

function EndTurnButton(props: { readonly actionKey: ActionKey | null; readonly reason: string | undefined; readonly spend: boolean; readonly words: string; readonly phone: boolean; readonly verdict: Board["verdict"] }) {
  const tip = useTip({ title: "End turn", line: props.verdict !== null ? VERDICT[props.verdict].line : props.spend ? END_TURN_LINE.spend : END_TURN_LINE.end }, { page: THING.term(TERM.round) });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} reason={props.reason} moveOn="end-turn" control={CONTROL.endTurn} style={{ width: "100%", height: "100%", padding: 0, background: "transparent", border: "none", boxShadow: "none" }}>
      <EndTurnFace words={props.words} phone={props.phone} verdict={props.verdict} />
    </ActionButton>
  );
}

/**
 * Why a card or a fish was refused, at the place it was, for a moment (board/live.ts `say`). It says the rule in a few
 * words; the head-shake and the card's own shake say the no.
 */
function Said(props: { readonly l: FightLayout; readonly k: number; readonly phone: boolean; readonly width: number }) {
  const w = useSyncExternalStore(live.subscribe, live.said, live.said);
  if (w === null) return null;
  const { l } = props;
  const x = w.on === "water" ? l.stage.x + w.x * props.k : w.x;
  const y = Math.max(l.stage.y + 40, w.on === "water" ? l.stage.y + w.y * props.k : w.y);
  // Its middle over the place, and whole on the page: the half that would pass an edge leans in.
  const half = Math.min(props.width / 2 - 8, 6 + w.text.length * (props.phone ? 3.9 : 4.6));
  return (
    <div key={w.id} role="status" data-region="refused" style={{ position: "absolute", left: Math.max(half + 6, Math.min(props.width - half - 6, x)), top: y, transform: "translate(-50%, -100%)", zIndex: 95, pointerEvents: "none", whiteSpace: "nowrap", padding: props.phone ? "5px 10px" : "7px 13px", borderRadius: 10, background: "var(--paper)", color: "var(--on-paper)", border: "2px solid var(--ink)", boxShadow: "0 3px 0 var(--ink)", fontSize: props.phone ? 13 : 16, fontWeight: 700, lineHeight: 1.1 }}>
      {w.text}
    </div>
  );
}

/**
 * Cards still to come, face down, one over another at the hand's end. `room`: how wide they may lie; `going`: how many of
 * them, the newest, are marked to go as the turn ends.
 */
function Backs(props: { readonly n: number; readonly going?: number; readonly room?: number; readonly face: PgFace; readonly x: number; /** The hand's own width. */ readonly w: number; readonly foot: number; readonly card: { readonly w: number; readonly h: number } }) {
  const { card, going = 0 } = props;
  const shown = Math.min(props.n, 5);
  const step = Math.min(card.w * 0.34, props.room === undefined || shown < 2 ? Number.POSITIVE_INFINITY : (props.room - card.w) / (shown - 1));
  return (
    <div role="img" aria-label={`${props.n} ${props.n === 1 ? "card" : "cards"} to draw or look at${going === 0 ? "" : `, ${going} to spend`}`} data-draws={props.n} data-going={going} style={{ position: "absolute", left: Math.max(0, Math.min(props.x, props.w - card.w - (shown - 1) * step)), top: props.foot - card.h, zIndex: 40, pointerEvents: "none" }}>
      {Array.from({ length: shown }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: i * step, top: 0, transform: `rotate(${(i - (shown - 1) / 2) * 4}deg)`, transformOrigin: "50% 120%", borderRadius: 7, ...(i >= shown - going ? { outline: "4px solid var(--game-glow)", outlineOffset: 1 } : { outline: "2px solid var(--line)", outlineOffset: -1 }) }}>
          <Card face={props.face} w={card.w} h={card.h} faceDown tips={false} />
        </div>
      ))}
    </div>
  );
}

/** How many cards of a hand too long for its row lie out of sight, at the end they lie at. */
function MoreCards(props: { readonly side: "left" | "right"; readonly n: number; readonly rect: Rect }) {
  if (props.n === 0) return null;
  const right = props.side === "right";
  const w = 34;
  return (
    <div aria-hidden="true" data-more-cards={props.side} className="display" style={{ position: "absolute", left: right ? props.rect.x + props.rect.w - w : props.rect.x, top: props.rect.y, width: w, height: props.rect.h, zIndex: 20, pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: right ? "flex-end" : "flex-start", fontSize: 14, fontWeight: 800, color: "var(--game-glow)", background: `linear-gradient(to ${props.side}, transparent, var(--ink) 55%)` }}>
      {right ? `+${props.n} ›` : `‹ +${props.n}`}
    </div>
  );
}

/** The card in her hand now, dragged or picked up: what it has named so far, what it can name, what it is held over, and the play it would make there. */
type Aim = { readonly uid: number; readonly dragged: boolean; readonly was: HandHeld | null; readonly view: HandView | null; readonly names: readonly string[]; readonly over: string | null; readonly key: ActionKey | null };

/**
 * The card held, read again as the pointer comes to another thing: over what it is held says what it would do (the
 * contract's rule (f)), and the water is told it (board/live.ts `hold`), so every number there is that play's.
 */
function useAim(m: Model): Aim | null {
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const up = m.local.hand;
  const uid = dragged ?? up?.card ?? null;
  const was = up !== null && up.card === uid ? up : null;
  const t = playingOf(m) ? null : ((m.obs as PgObs | null)?.turn ?? null);
  const view = uid === null || t === null ? null : (mechOf(m.obs)?.fall.hand.find((x) => x.card === uid) ?? null);
  const names = view === null ? [] : meantBy(view);
  const dragOver = useSyncExternalStore(drags.subscribe, () => carried(names), () => null);
  const [hover, setHover] = useState<string | null>(null);
  const picked = dragged === null && uid !== null;
  useEffect(() => {
    if (!picked) return;
    const move = (e: globalThis.PointerEvent): void => {
      if (e.pointerType === "mouse") setHover(dropAt(designPoint(e.clientX, e.clientY), names));
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      setHover(null);
    };
  }, [picked, names.join()]);
  const over = dragged !== null ? dragOver : picked ? hover : null;
  const colour = colourAt(over);
  const given = view === null || colour === undefined ? null : giveInk(mechOf(m.obs)!.fall, view, m.local.arms, colour);
  const key = t === null || view === null ? null : given === null ? keyOver(t, view, was, over) : given.do === "act" ? given.key : null;
  useLayoutEffect(() => live.hold(key === null ? null : { t: "key", key }), [key]);
  return uid === null ? null : { uid, dragged: dragged !== null, was, view, names, over, key };
}

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  const [peek, setPeek] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(0);
  const touched = useRef(false);
  const aiming = useAim(m);
  const held = useHeld();
  const lastPoint = useRef<Point | null>(null);
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = layoutFor(m, box);
  const hands = presentedHand(m);
  const board = boardOf(m, held);
  const riser = useRiser(m, board);
  const handBox = useRef<HTMLDivElement>(null);
  // A hand too long for its room scrolls to its end while one that may rise is held, and once its card has come: there it lies.
  const rose = useRef<number | null>(null);
  const row = handRow(m);
  const newest = row.at(-1)?.uid ?? null;
  useLayoutEffect(() => {
    if (riser !== null) rose.current = riser.view.card;
    if ((riser !== null || (newest !== null && newest === rose.current)) && handBox.current !== null) handBox.current.scrollLeft = handBox.current.scrollWidth;
  }, [riser?.id, newest]);
  if (o === null || enc === null || l === null || hands === null || board === null) return null;
  const { fall } = mechOf(o)!;
  const z = sizesOf(box);
  const phone = box.form === "phone";
  const tap = phone ? PHONE.tap : 40;
  const v = m.view;
  const u = measureOf(l.stage, phone);
  // The turn the controls set: the newest observation's (the legal actions are its), drawn while it is her turn.
  const t = board.playing ? null : ((m.obs as PgObs | null)?.turn ?? null);
  const legalKeys = new Set(m.legal.map((x) => x.key as string));
  const legalKey = (k: ActionKey | null | undefined): ActionKey | null => (k !== null && k !== undefined && legalKeys.has(k) ? k : null);
  const spending = t?.spend?.open === true;
  /** The card picked up by a press, waiting for what it goes to. */
  const aim = m.local.hand?.card ?? null;
  const viewOf = (uid: number): HandView | null => handViewOf(m, uid);
  const cardOfHand = (uid: number): HandCard | null => hands.hand.find((x) => x.uid === uid) ?? null;
  const aimName = aim === null ? "" : (cardOfHand(aim)?.name ?? "the card");
  const lit = new Set(aiming?.names ?? []);
  const marked = new Set(aiming?.was == null ? [] : markedOf(aiming.was));
  /** What the held card would do let go on the open water: the water is lit where that is a play. */
  const goes = t !== null && aiming?.view != null && cardOfHand(aiming.uid)?.playable === true ? { t, view: aiming.view, was: aiming.was } : null;
  /** What the play she holds comes to at once. */
  const after = t === null || aiming?.key == null ? null : (ahead(t, { t: "key", key: aiming.key })?.now ?? null);
  /** The play she holds tells nothing, so it does nothing (test/ahead.test.ts holds the two to be one). */
  const idle = after !== null && after.told.length === 0 && after.unknown.draws === 0;
  /** The card picked up that no play takes now. */
  const dead = t !== null && goes === null && aim !== null && cardOfHand(aim)?.playable === false ? cardOfHand(aim) : null;
  const onWater = goes !== null && dropOn(goes.t, goes.view, goes.was, DROP.stage).do === "act";
  /** Whole or young: its two places, while it is up. */
  const ways = goes !== null && goes.view.young !== null ? waysOf(goes.t, goes.view) : [];
  /** The spent pile's cards that the held card can take. */
  const spentCards = goes === null ? [] : goes.view.aims.cards.filter((uid) => cardOfHand(uid) === null).flatMap((uid) => { const c = o.run.deck.find((x) => (x.uid as number) === uid); return c === undefined ? [] : [{ uid, face: c }]; });
  const inWater = goes !== null && goes.view.aims.foes.length + goes.view.aims.followers.length + ridesOf(goes.view).length > 0;

  // A card is played by a deliberate drop on what it is for, by a press on that once it is picked up, or by Enter once
  // focused, never by a press alone: a press picks a card up, and a second puts it back.
  const pick = (uid: number) => send({ kind: "local", msg: pressCard(aim, uid) });
  /** Lets a card go over a drop: its play, or it stays up for what it still has to name, or it goes back to the hand. */
  const letGo = (uid: number, drop: string | null, from: Point | null): "taken" | "none" => {
    const view = viewOf(uid);
    const was = m.local.hand?.card === uid ? m.local.hand : null;
    const colour = colourAt(drop);
    if (t !== null && view !== null && colour !== undefined) {
      const g = giveInk(fall, view, m.local.arms, colour);
      if (g.do === "arms") {
        send({ kind: "local", msg: { t: "arms", arms: g.arms } });
        return "taken";
      }
      if (g.do === "act" && takes(t, g.key)) {
        inkPainter.go();
        send({ kind: "act", key: g.key });
        return "taken";
      }
      // An ink that is no play of the newest state's was made already, while its step still plays here.
      const why = fall.ink.done || g.do === "act" ? "She has inked this turn" : colour === null && view.clouds.length === 0 && armsOut(fall, m.local.arms.length) > 0 ? "Give it to one of the three colours" : `This ink takes ${fall.ink.takes === 1 ? "1 card" : `${fall.ink.takes} cards`}`;
      if (from !== null) live.say(why, "page", { x: from.x, y: from.y - 40 });
    }
    const d = t === null || view === null || drop === null || colour !== undefined ? null : dropOn(t, view, was, drop);
    if (d?.do === "act") {
      enters(from);
      send({ kind: "act", key: d.key });
      return "taken";
    }
    if (d?.why !== undefined && from !== null) live.say(d.why, "page", { x: from.x, y: from.y - 40 });
    if (d?.do === "hold") {
      send({ kind: "local", msg: { t: "hand", held: d.held } });
      return "taken";
    }
    // Let go on the water it says why it is no play; over the hand it is only put back.
    const c = cardOfHand(uid);
    if (drop !== null && colour === undefined && c !== null && !c.playable && from !== null) live.say(sentence(c.why), "page", { x: from.x, y: from.y - 40 });
    if (was !== null) send({ kind: "local", msg: { t: "drop" } });
    return "none";
  };
  /** With a card picked up: a press on what it can name, or on the water. */
  const press = (drop: string): void => {
    if (aim !== null) letGo(aim, drop, lastPoint.current);
  };
  /** Where a card is let go over the water: the fish it brings swims from there. */
  const enters = (e: { readonly x: number; readonly y: number } | null): void => {
    if (live.scene !== null) live.scene.enterFrom = e === null || e.y < l.stage.y || e.y > l.stage.y + l.stage.h ? null : { x: (e.x - l.stage.x) / u.k, y: (e.y - l.stage.y) / u.k };
  };
  const dragCard = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    live.hush();
    const p = designPoint(e.clientX, e.clientY);
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: phone ? { x: p.x - LIFTED.w / 2, y: p.y - LIFTED.h - LIFTED.over, w: LIFTED.w, h: LIFTED.h } : designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, _target, drag) => letGo(card, dropAt(drag, viewOf(card) === null ? [] : meantBy(viewOf(card)!)), drag),
    });
  };
  /** A press on a card nothing plays now, or a pull at it: it shakes, and why is said over it. */
  const refuse = (h: HandCard) => (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !e.isPrimary || t === null) return;
    const slot = e.currentTarget.closest<HTMLElement>("[data-slot]");
    const from = { x: e.clientX, y: e.clientY };
    const stop = (): void => {
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", stop, true);
    };
    const no = (pulled: boolean): void => {
      stop();
      const r = designRect(slot);
      shake(slot, levelOf(m.shell.settings.motion) === "off");
      // Tapped on a phone, it is shown whole and says it on its face.
      if (pulled || !phone) live.say(sentence(h.why), "page", { x: r.x + r.w / 2, y: l.bandTop - (phone || slots[0]?.less !== true ? 8 : 34) });
    };
    const move = (ev: globalThis.PointerEvent): void => {
      if (ev.pointerId === e.pointerId && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) > 9) no(true);
    };
    const up = (ev: globalThis.PointerEvent): void => {
      if (ev.pointerId === e.pointerId) no(false);
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", stop, true);
  };
  const pending = enc.pending;
  // A look the engine waits on: the shell's shared panel shows its cards and takes her pick (packages/shell ui/Sort.tsx;
  // Pelagic's words for it are index.tsx `sort`). Nothing of it is drawn here: the page under it rests.
  const looking = pending !== null && pending.choice === "scryPlace";
  const choice = pending !== null && pending.choice !== "scryPlace" ? pending : null;

  // ---- the hand
  /** Whether Maren takes a card as ink now: then a card no play takes can be lifted too. */
  const inks = t !== null && armsOut(fall, m.local.arms.length) > 0;
  // The last place is empty while one that may rise is held: its card would lie there (water.tsx `RiseSlot`).
  /** The cards the turn itself will draw to a hand that must then give some up. */
  const comes = t?.spend?.open === true ? t.spend.comes.length : 0;
  const slots = slotsOf(box, l, row.length + (riser === null && comes === 0 ? 0 : 1));
  const comesAt = slots[row.length];
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : row.findIndex((x) => x.uid === peekUid);
  // A card laid too small for its words shows its whole face when it is pointed at or picked.
  const peeked = peekAt < 0 || slots[peekAt]?.less !== true ? null : { card: row[peekAt]!, slot: slots[peekAt]! };
  const peekSize = phone ? phonePeek(l) : z.card;
  const handEnd = slots.length === 0 ? 0 : slots[slots.length - 1]!.x + slots[slots.length - 1]!.w;
  const handScrolls = handEnd > l.hand.w + 1;
  const past = Math.min(scrolled, Math.max(0, handEnd - l.hand.w));
  const outside = { left: slots.filter((r) => handScrolls && r.x + r.w * 0.5 < past).length, right: slots.filter((r) => handScrolls && r.x + r.w * 0.5 > past + l.hand.w).length };
  const done = m.legal.find((x) => packOf(x)?.t === "doneChoosing")?.key ?? null;
  const end = board.playing ? null : (legalKey(t?.end.key) ?? endTurnKey(m.legal));
  const endName = (t?.end.name ?? "End turn").toUpperCase();
  /** A card over Maren is as big as the place she holds up for it. */
  const slot = armSlot(fall.ink.takes, u, 0);
  /** A guest over one of hers that can carry it: it is seen on its back already, so the card is out of its way. */
  const boards = aiming?.view?.aboard.some((id) => DROP.follower(id) === aiming.over) === true;
  const armSize = { w: slot.w * u.k, h: slot.h * u.k };
  /** The held card is over one thing it may go to: a creature, a way in, a source, a card. */
  const onOne = aiming !== null && aiming.over !== null && ([...aiming.names, ...DROP_WAYS, DROP.pool].includes(aiming.over));
  const handFace = (uid: number) => {
    const h = hands.hand.find((x) => x.uid === uid);
    if (h !== undefined) return faceInHand(h, h.uid, viewOf(h.uid));
    const f = fall.followers.find((x) => x.id === uid);
    return f === undefined ? null : printedFaceOf(f.kind, f.tier);
  };
  const exhausted = enc.exhausted.length;
  // The kit's pieces that wait for a place. Under MATH on a desk; in the run bar on a phone, where under MATH they lay on
  // the closed eye of the waiting place (Pelagic's screen, 2026-12-22).
  const cornerSize = phone ? 13 : 17;
  const corner: CSSProperties = { position: "absolute", left: l.math?.x, top: l.math === null ? undefined : l.math.y + l.math.h + 6, ...CHIP, padding: "3px 7px", zIndex: 4 };
  const floorMarks = (size: number, style: CSSProperties): ReactNode =>
    fall.kitWaiting.length > 0 && <Count n={fall.kitWaiting.length} thing={THING.term(TERM.kit)} title="Waiting for a place" line={`${fall.kitWaiting.join(", ")}: the floor is full, so ${fall.kitWaiting.length === 1 ? "it waits" : "they wait"} for a place.`} size={size} style={style}>+</Count>;
  // The piles and the hand's limit, each with its own mark: in the band's left column on a desk; in the run bar's middle
  // on a phone, each a tap's size (LN4011).
  const pileSize = phone ? 16 : 20;
  const openPiles = (): void => void send({ kind: "drawer", open: GANG_DRAWER });
  const piles = (
    <div data-region="piles" className={phone ? "row" : "col"} style={{ ...(l.piles === null ? {} : at(l.piles)), gap: phone ? 4 : 12, alignItems: phone ? "center" : "flex-start", flexWrap: "nowrap" }}>
      <Pile kind="unseen" zone={ZONE.draw} n={hands.draw} title="Still to draw" line={`The cards you have not drawn yet, face down. ${deckSaid(fallTuning(game))}`} size={pileSize} thing={THING.term(TERM.draw)} onOpen={openPiles} />
      <Pile kind="spent" zone={ZONE.discard} n={hands.discard} title="Spent pile" line="The cards you have played or spent this fight." size={pileSize} thing={THING.term(TERM.spent)} onOpen={openPiles} />
      {exhausted > 0 && <Pile kind="out" zone={ZONE.exhausted} n={exhausted} title="On the floor" line="The cards you have laid this fight: the followers standing and the sources." size={pileSize} thing={THING.term(TERM.floor)} />}
      <Count n={fall.handLimit} title="Hand limit" line={`You may end the turn holding ${fall.handLimit} cards; past that, you spend the rest.`} field={VALUE.handLimit} thing={THING.term(TERM.handLimit)} size={pileSize} style={{ ...CHIP, padding: "2px 6px" }}>
        <span aria-hidden="true">≤</span>
      </Count>
      {phone && floorMarks(pileSize, {})}
      {phone && <MathToggle rect={null} />}
    </div>
  );

  return (
    <div data-region="fight" onPointerDownCapture={(e) => (lastPoint.current = designPoint(e.clientX, e.clientY))} style={{ position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" }}>
      <RunBar m={m} box={box} send={send} {...(phone ? { middle: piles } : {})} />
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
      {/* The water takes a card dropped on no foe: a play with no target. */}
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {/* Where letting the held card go on the open water is a play, the water's edge is lit to say so. */}
      {onWater && colourAt(aiming?.over ?? null) === undefined && <div data-region="water-asks" aria-hidden="true" style={{ ...at(l.stage), zIndex: 1, pointerEvents: "none", boxShadow: "inset 0 0 0 4px var(--game-glow), inset 0 0 70px var(--game-lit)" }} />}
      {/* One no play takes now, picked up for its ink: a press on the water says why, and puts it back. */}
      {dead !== null && <WaterButton name={aimName} line={`${sentence(dead.why)}. Press the card again to put it back.`} rect={l.stage} onPress={() => press(DROP.stage)} />}
      {goes !== null && aim !== null && <WaterButton name={aimName} line={onWater ? `${idle ? "Nothing would change now. " : ""}Press the water to play ${aimName}, or press the card again to put it back.` : `Press what ${aimName} is for, or press the card again to put it back.`} rect={l.stage} onPress={() => press(DROP.stage)} />}
      {/* Over the open water's own button, and under whoever swims there. */}
      <Ink fall={fall} stage={l.stage} u={u} phone={phone} planning={t !== null && !looking} arms={m.local.arms} faceOf={handFace} held={t === null || spending || aiming?.view == null ? null : { view: aiming.view, over: aiming.over }} onPress={aiming?.dragged === true ? null : press} onBack={(uid) => send({ kind: "local", msg: { t: "arms", arms: m.local.arms.filter((x) => x.card !== uid) } })} />
      {/* While a look waits, its panel stands over the water: what lies under it takes no press (inert) until she picks. */}
      <div inert={looking || dead !== null || (goes !== null && aim !== null && !inWater)} style={{ display: "contents" }}>
        <Water
          m={m}
          send={send}
          board={board}
          stage={l.stage}
          measure={u}
          turn={t}
          over={aiming?.over ?? null}
          aimed={new Set(goes?.view.aims.foes ?? [])}
          aim={goes === null || aim === null ? null : { name: aimName, keys: new Map(goes.view.aims.foes.flatMap((uid) => { const d = dropOn(goes.t, goes.view, goes.was, DROP.foe(uid)); return d.do === "act" ? [[uid, d.key] as const] : []; })) }}
          names={goes === null || goes.view.aims.followers.length + ridesOf(goes.view).length === 0 ? null : { fish: new Set([...goes.view.aims.followers, ...goes.view.aboard]), full: ridesOf(goes.view).length > 0 ? new Set(goes.view.full) : null, marked: new Set((goes.was?.things ?? []).flatMap((x) => (x.t === "f" ? [x.id] : []))), name: aimName, press: aim === null ? null : (id) => press(DROP.follower(id)) }}
        />
        <KeptTricks kept={fall.kept} stage={l.stage} u={u} phone={phone} />
        {!phone && floorMarks(cornerSize, corner)}
      </div>
      {goes !== null && ways.length > 0 && <Ways ways={ways} card={cardOfHand(aiming!.uid)!.card} view={goes.view} stage={l.stage} phone={phone} over={aiming!.over} onPick={aiming!.dragged ? null : (w) => press(DROP.way(w))} />}
      {spentCards.length > 0 && <SpentRow cards={spentCards} hand={l.hand} clear={clearWater(l.stage, board, u)} card={phone ? { w: 78, h: 110 } : z.card} over={aiming!.over} onPick={aiming!.dragged ? null : (uid) => press(DROP.card(uid))} />}
      {l.math !== null && <MathToggle rect={l.math} />}
      {choice !== null && (
        <span data-region="choice" data-words="prompt" className="display" style={{ ...promptPlace(l, phone), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", padding: "6px 12px", fontSize: "var(--fs-lg)" }}>
          {choice.choice === "topdeck" ? "ON TOP" : "SET ASIDE"} <span data-value-of="choice-left">{choice.remaining}</span>
        </span>
      )}
      {fall.stones.wait && !board.playing && <StonesChoice n={fall.stones.n} rect={phone || (board.kin.length > 0 && lowKin(board)) ? { x: l.stage.x + l.stage.w * 0.61, y: l.bandTop, w: 0, h: 0 } : { ...l.sources, y: Math.min(l.sources.y, l.bandTop) }} phone={phone} onDone={(key) => send({ kind: "act", key })} />}
      {spending && t?.spend !== null && t?.spend !== undefined && (
        <div data-region="spend" className="row display" style={{ ...promptPlace(l, phone), ...CHIP, background: "var(--paper)", color: "var(--on-paper)", padding: "4px 6px 4px 12px", gap: 10, alignItems: "center", flexWrap: "nowrap" }}>
          <span data-words="prompt" style={{ fontSize: "var(--fs-lg)" }}>
            {/* The cards to spend, said as cards (the cold read read "SPEND" alone as a price). */}
            SPEND {t.spend.extra} {t.spend.extra === 1 ? "CARD" : "CARDS"}
          </span>
          <ActionButton actionKey={legalKey(KEY.spendBack)} control={CONTROL.spendBack} style={{ minHeight: tap, minWidth: tap }}>
            BACK
          </ActionButton>
        </div>
      )}

      {/* ---- the right column */}
      <Sources fall={fall} rect={l.sources} size={phone ? 16 : 28} lit={new Set(goes?.view.aims.sources ?? [])} marked={new Set((goes?.was?.things ?? []).flatMap((x) => (x.t === "s" ? [x.id] : [])))} over={aiming?.over ?? null} name={aimName} onPick={goes === null || aim === null ? null : (uid) => press(DROP.source(uid))} then={after?.fall.manaNow ?? null} asks={onWater && goes?.view.kind === "source"} />
      {l.verdict !== null && !board.playing && <Verdict verdict={board.verdict} doubt={board.doubt} rect={l.verdict} />}
      <UndoControl rect={l.undo} phone={phone} kept={m.local.kept ?? null} given={m.local.laid > 0 ? (hands.hand.find((x) => x.uid === m.local.arms.at(-1)?.card)?.name ?? null) : null} />
      <div
        className="row"
        onClickCapture={(e) => {
          if (end !== null && inkWaits(m, send)) e.stopPropagation();
        }}
        style={{ position: "absolute", left: l.endTurn.x, top: l.endTurn.y, width: l.endTurn.w, height: l.endTurn.h }}
      >
        {done !== null ? (
          <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ width: "100%", height: "100%", fontSize: phone ? 16 : "var(--fs-xl)" }}>
            DONE
          </ActionButton>
        ) : (
          <EndTurnButton actionKey={end} reason={end === null ? (looking ? "Take one of the cards first." : (t?.end.why ?? "Not now.")) : undefined} spend={end !== null && (end as string) === KEY.spendOpen} words={endName} phone={phone} verdict={board.playing ? null : board.verdict} />
        )}
      </div>

      {/* ---- the piles, the limit and the hand */}
      {!phone && piles}
      {/* Its own stacking context: the cards' order and the peek over them stay under the page's panels, drawers and tips. A
          phone's hand too long for a finger's step on each card scrolls along. */}
      <div ref={handBox} data-zone={ZONE.hand} onScroll={(e) => setScrolled(e.currentTarget.scrollLeft)} style={{ ...at(l.hand), isolation: "isolate", ...(handScrolls ? { overflowX: "auto", overflowY: "hidden" } : {}) }}>
        {slots.map((r, i) => {
          const h = row[i];
          // An empty slot draws nothing, the cards keeping their places.
          if (h === undefined) return null;
          const place = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1, transition: "left .16s ease-out" } as const;
          const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
          const fan = { "data-fan": ZONE.hand };
          const chosen = choice === null ? null : (m.legal.find((x) => { const a = packOf(x); return a?.t === "chooseCard" && (a.card as number) === h.uid; })?.key ?? null);
          const spendKey = spending ? legalKey(KEY.spend(h.uid)) : null;
          const spent = spending && t?.spend?.marked.includes(h.uid) === true;
          const free = choice === null && !spending;
          const view = viewOf(h.uid);
          const can = free && t !== null && view !== null && h.playable;
          /** A card of the hand that the one picked up can name: a press marks it, and again unmarks it. */
          const asked = goes !== null && aim !== null && goes.view.aims.cards.includes(h.uid);
          const markedNow = asked && marked.has(DROP.card(h.uid));
          const says = choice !== null ? choiceSays(h.uid, chosen) : free ? playSays(h.uid, playsOf(m.legal, h.uid)) : null;
          // What no play takes now is shaded, and says why when it is pressed or pulled at; while END TURN plays, that is
          // every card, and those she can play light up as her turn starts.
          const idle = free && !can;
          const lifts = can || (idle && inks && view !== null);
          const face = <Card face={faceInHand(h, h.uid, view)} w={r.w} h={r.h} zone={ZONE.hand} playable={choice !== null ? chosen !== null : spending ? spendKey !== null : h.playable} kindWord={false} tips={!r.brief} selected={aim === h.uid || spent || markedNow} brief={r.brief ? true : r.less ? "cut" : false} onPointerDown={asked ? undefined : lifts ? dragCard(h.uid) : idle ? refuse(h) : undefined} />;
          const one = can && !asked ? solePlay(t, view, true) : null;
          const control = spending ? (
            <ActionButton actionKey={spendKey} control={CONTROL.spend(h.uid)} style={style} attrs={spent ? { ...fan, "data-selected": "true" } : fan}>
              {face}
            </ActionButton>
          ) : choice !== null ? (
            <ActionButton actionKey={chosen} style={style} attrs={fan}>
              {face}
            </ActionButton>
          ) : asked ? (
            <UiButton control={`mark:${h.uid}`} label={h.name} selected={markedNow} onClick={() => press(DROP.card(h.uid))} style={style} attrs={{ ...fan, "aria-pressed": String(markedNow) }}>
              {face}
            </UiButton>
          ) : (
            <CardButton card={h} asks={view?.asks ?? null} rides={(view?.aboard.length ?? 0) > 0} can={can} lifts={lifts} one={one} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
              {face}
            </CardButton>
          );
          // A small card shows its whole face when pointed at or focused (the peek); a touch picks it first, so a finger
          // sees the card; no touch plays it. A press on a card picks it up here: its foe, or the stage, is pressed next.
          return (
            <div
              key={h.uid}
              data-slot={h.uid}
              {...(asked ? { "data-drop": DROP.card(h.uid) } : {})}
              style={place}
              {...(says === null ? {} : saysAttrs(says))}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((q) => (q === h.uid ? null : q))}
              // A finger's tap leaves the focus on a card it put back: only the keys' focus shows a face.
              onFocus={() => !touched.current && setPeek(h.uid)}
              onBlur={() => setPeek((q) => (q === h.uid ? null : q))}
              onPointerDownCapture={(e) => (touched.current = e.pointerType === "touch")}
              onClickCapture={(e) => {
                if (!free || asked) return;
                if (e.detail !== 0 && one !== null) {
                  e.preventDefault();
                  e.stopPropagation();
                  pick(h.uid);
                  return;
                }
                if (e.detail === 0 || !r.less || !touched.current || aim === h.uid) return;
                e.preventDefault();
                e.stopPropagation();
                send({ kind: "local", msg: pressCard(null, h.uid) });
              }}
            >
              {control}
              {idle && !asked && !(lifts && view?.kind === null) && <span aria-hidden="true" data-shade={lifts ? "ink" : ""} style={{ ...SHADE, opacity: lifts ? INK_SHADE : SHADE.opacity }} />}
              {asked && <span aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 2, borderRadius: 10, pointerEvents: "none", ...(markedNow ? PLATE.landing : PLATE.aimed) }} />}
            </div>
          );
        })}
        {/* The room of the card a held riser would be, which the row scrolls to. */}
        {riser !== null && <span aria-hidden="true" style={{ position: "absolute", left: handEnd - 1, top: 0, width: 1, height: 1 }} />}
        {/* What the play she holds would draw or look at: a back for each, for nobody knows them. */}
        {/* What the turn will draw past the hand's limit, those that go marked: the newest, but for what she picked. */}
        {comes > 0 && comesAt !== undefined && row[0] !== undefined && <Backs n={comes} going={t!.spend!.extra - t!.spend!.marked.filter((uid) => row.some((h) => h.uid === uid)).length} face={faceOf(row[0], row[0].uid)} x={comesAt.x} room={comesAt.w} w={handEnd} foot={comesAt.y + comesAt.h} card={{ w: comesAt.w * 0.62, h: comesAt.h * 0.62 }} />}
        {after !== null && after.unknown.draws > 0 && row[0] !== undefined && !handScrolls && <Backs n={after.unknown.draws} face={faceOf(row[0], row[0].uid)} x={handEnd + 8} w={l.hand.w} foot={slots[0]!.y + slots[0]!.h} card={{ w: slots[0]!.w * 0.62, h: slots[0]!.h * 0.62 }} />}
        {!phone && peeked !== null && <Peek card={peeked.card} view={viewOf(peeked.card.uid)} at={{ x: Math.max(0, Math.min(l.hand.w - z.card.w, peeked.slot.x)), y: peeked.slot.y - z.card.h * PEEK_LIFT }} size={z.card} />}
      </div>
      <MoreCards side="left" n={outside.left} rect={l.hand} />
      <MoreCards side="right" n={outside.right} rect={l.hand} />
      {phone && peeked !== null && aiming?.dragged !== true && <Peek card={peeked.card} view={viewOf(peeked.card.uid)} at={{ x: phonePeekX(l, peekSize.w, viewOf(peeked.card.uid)), y: l.bandTop - peekSize.h - 4 }} size={peekSize} why={t !== null && !spending && choice === null && !peeked.card.playable ? sentence(peeked.card.why) : undefined} onPut={aim === peeked.card.uid ? () => send({ kind: "local", msg: { t: "drop" } }) : undefined} />}
      <DragLayer faceOf={handFace} brief={phone || onOne} sizeAt={() => (inks && aiming !== null && colourAt(aiming.over) !== undefined ? armSize : onOne ? { ...OVER_ONE[phone ? "phone" : "desk"], ...(ways.length > 0 && DROP_WAYS.includes(aiming!.over!) ? { above: phone ? 46 : 84 } : {}) } : null)} clear={() => (boards ? 0 : false)} />
      <Said l={l} k={u.k} phone={phone} width={box.size.w} />
    </div>
  );
}

/** The letter each place in the water is named by for a fish taken by its number; `g` again is the next strike. */
const PLACE_KEYS: Readonly<Record<string, OrderChoice["kind"]>> = { a: "s", w: "w", e: "e", g: "g" };

/**
 * The fight's keys. A fish by its number (1 to 6, in the order they joined), then its place by a letter: A attacks, W
 * waits, E eats, G guards, once for each strike in turn (the owner, 2026-12-21: three ways to give an order, one result);
 * R has it rise, at once; T is its Act, at once or, where that names something, with what it may name lit. With none
 * taken: E ends the turn, M turns MATH.
 */
export const fightKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const key = e.key.toLowerCase();
  const t: TurnView | null = (m.obs as PgObs | null)?.turn ?? null;
  const fish = mechOf(m.obs)?.fall.followers ?? [];
  if (t !== null && /^[1-9]$/.test(key)) {
    const f = fish[Number(key) - 1];
    if (f === undefined) return false;
    send({ kind: "local", msg: { t: "pick", follower: m.local.pick === f.id ? null : f.id } });
    return true;
  }
  const kind = PLACE_KEYS[key];
  if (t !== null && m.local.pick !== null && kind !== undefined) {
    const next = orderByKey(t, m.local.pick, kind);
    if (next === null) return true;
    // Put down first, so an UNDO of the order finds an empty hand.
    send({ kind: "local", msg: { t: "pick", follower: null } });
    send({ kind: "act", key: next });
    return true;
  }
  if (t !== null && m.local.pick !== null && key === "r") {
    const up = riseKey(fish.find((x) => x.id === m.local.pick) ?? null);
    if (up === null) return true;
    risesSaid("done");
    send({ kind: "local", msg: { t: "pick", follower: null } });
    send({ kind: "act", key: up });
    return true;
  }
  if (t !== null && m.local.pick !== null && key === "t") {
    const f = fish.find((x) => x.id === m.local.pick);
    if (f?.act?.can !== true) return true;
    const act = actKey(f);
    send({ kind: "local", msg: act === null ? { t: "act", follower: f.id } : { t: "pick", follower: null } });
    if (act !== null) send({ kind: "act", key: act });
    return true;
  }
  if (key === "m") {
    live.setMath(!live.mathOn());
    return true;
  }
  if (key !== "e") return false;
  const end = endTurnKey(m.legal);
  if (end === null) return false;
  if (!inkWaits(m, send)) send({ kind: "act", key: end });
  return true;
};

/** The key that puts a fish in the place of `kind`: for a guard, the strike after the one it guards now, round and round. Null where it may not go there. */
export function orderByKey(t: TurnView, follower: number, kind: OrderChoice["kind"]): ActionKey | null {
  const ways = (t.choices[follower] ?? []).filter((c) => c.order.kind === kind && c.key !== null && (kind === "g" || c.order.guards === undefined));
  const now = orderOf(t.draft, follower).guards ?? null;
  const to = ways[kind === "g" ? (ways.findIndex((c) => c.order.guards === now) + 1) % Math.max(1, ways.length) : 0];
  // One that can strike or eat and still guard does both, put where it does the second.
  return to === undefined ? null : KEY.order(follower, putAt(t, follower, to.order));
}
