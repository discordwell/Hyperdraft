// The fight's page (packages/shell/src/game.ts `Views.fight`), over the water the game's own stage draws (board/stage.tsx):
// the run bar; the water's numbers and everything in it that can be taken hold of (board/water.tsx); the hand with its
// limit and its piles; the sources and the mana; UNDO, MATH and END TURN, and beside END TURN what this turn
// comes to when it wins or kills. Words at rest are few (BRIEF 5.4), their meaning in tooltips.
//
// The hand is the yard's one hand; where each card may go is play.ts, and its places on this page hand.tsx. A fish is put
// where it is to act (the owner, 2026-12-21: "I place my guys in the box, and the defenders move to block them"), and
// stays there until it is moved. No control takes a right click or a hold (LN2064a: those show a card's upgrades, the
// shell's own).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { deckSaid } from "../mechanics/fall/words.ts";
import type { ActionKey, Legal, Rect, Send, Views, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { NarrowFace } from "../../../packages/shell/src/ui/hand/NarrowFace.tsx";
import { lifts } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { TAP_WHOLE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { COLOUR_WORD } from "../mechanics/types.ts";
import { cup, endTurnShell } from "../skin/ui.ts";
import { PHONE_MATH, RunBar } from "./bar.tsx";
import { actKey, riseKey } from "./board/act.ts";
import { armSlot } from "./board/ink/painter.ts";
import type { Board } from "./board/board.ts";
import { boardOf } from "./board/board.ts";
import { live, risesSaid } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { lifeBox, lifeLeft, measureOf } from "./board/measure.ts";
import { DOOM, LOSS, PLATE } from "./board/skin-paint.ts";
import { Water, useHeld, useMath, useRiser } from "./board/water.tsx";
import { faceInHand } from "./cards.tsx";
import { GANG_DRAWER } from "./gang.tsx";
import { packOf } from "./gestures.tsx";
import { Backs, HandLook, PhoneLook, RING, cardsOf, placesOf, sentence, shutBy, useCardHeld, useEnterFrom } from "./hand.tsx";
import { Ink, inkPainter } from "./ink.tsx";
import { KeptTricks } from "./kept.tsx";
import { colourAt, giveInk, inkKey, keyNow, waysOf } from "./play.ts";
import type { Colour, FallView, FightLayout, GlyphName, Model, OrderChoice, PgObs, Shape, TurnView } from "./shape.tsx";
import { CONTROL, FIG, KEY, THING, VALUE, ZONE, mechOf, pageObs } from "./shape.tsx";
import { SpentRow, spentAt, spentRow } from "./spent.tsx";
import { StoneToken, StonesChoice } from "./stones.tsx";
import type { HandCard } from "./table.tsx";
import { TERM, encounterOf, handRow, handViewOf, layoutFor, presentedHand, sizesOf, slotsOf } from "./table.tsx";
import { ahead, orderOf, putAt } from "./turn.tsx";
import { UndoControl } from "./undo.tsx";
import { Ways } from "./ways.tsx";

type Props = ViewProps<Shape>;

// ---- the keys of the turn -----------------------------------------------------------------------------------------------

/** END TURN's key among the legal actions: the pack's end of the draft, or the door of the spend step. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => packOf(l)?.t === "endTurn" || l.key === KEY.spendOpen)?.key ?? null;
}

// ---- small parts ---------------------------------------------------------------------------------------------------------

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

/** How the sources' tokens lie over the mana's cup: their places in `rect`, and the cup's height. */
function sourcesAt(rect: Rect, n: number, size: number, phone: boolean): { readonly tokens: readonly Rect[]; readonly cupH: number } {
  // On a phone they stand in one row, one over another past what it holds, so none lies on the water over it.
  const perRow = phone ? Math.max(1, n) : Math.max(1, Math.floor((rect.w + 3) / (size + 3)));
  const rows = Math.ceil(n / perRow);
  const step = size + (phone && n > 1 ? Math.min(3, (rect.w - n * size) / (n - 1)) : 3);
  const cupH = Math.max(phone ? 28 : 36, Math.min(Math.round(rect.w * 0.6), rect.h - rows * (size + 3) - 4));
  const top = rect.y + rect.h - cupH - 4 - rows * (size + 3) + 3;
  return { cupH, tokens: Array.from({ length: n }, (_, i): Rect => {
    const row = Math.floor(i / perRow);
    const wide = step * (Math.min(perRow, n - row * perRow) - 1) + size;
    return { x: rect.x + (rect.w - wide) / 2 + (i % perRow) * step, y: top + row * (size + 3), w: size, h: size };
  }) };
}

/** A source's name, as a player says it (the cold read read "Source drift"). */
const sourceName = (colours: readonly Colour[]): string => `${colours.map((c) => COLOUR_WORD[c]).join(" or ")} source`;

/**
 * The sources laid, each a round token of its colours (a rested one dim), over the mana's cup. On a phone the sources
 * and the mana are one anchor of words a finger finds (LN4011: each token and each count was under a tap), its line
 * saying each source and the pool; on a desk each part has its own.
 */
function Sources(props: { readonly fall: FallView; readonly rect: Rect; readonly size: number; readonly laid: ReturnType<typeof sourcesAt>; /** What is left to spend after the play she holds. */ readonly then: number | null }) {
  const { fall, rect, size } = props;
  const phone = useForm() === "phone";
  const stones = fall.stones.colours ?? [];
  const { tokens, cupH } = props.laid;
  const laid = fall.sources.length === 0 ? "No source laid." : `${fall.sources.length} ${fall.sources.length === 1 ? "source" : "sources"} laid: ${fall.sources.map((s) => `${s.colours.join(" or ")}${s.rested ? " (spent)" : ""}`).join(", ")}.`;
  const tip = useTip({ title: "Sources and mana", line: `${laid}${stones.length === 0 ? "" : ` ${stones.length === 1 ? "Stone" : "Stones"}: ${stones.map((c) => COLOUR_WORD[c]).join(", ")}.`} ${manaLine(fall)}` }, { page: THING.term(TERM.source) });
  const cupW = Math.min(rect.w, Math.round(cupH * (phone ? 1.4 : 1.75)));
  const inside = (r: Rect): Rect => ({ ...r, x: r.x - rect.x, y: r.y - rect.y });
  return (
    <div {...(phone ? tip : {})} data-zone={ZONE.sources} style={at(rect)}>
      {fall.sources.map((s, i) => <div key={s.card} style={at(inside(tokens[i]!))}><SourceToken card={s.card} colours={s.colours} rested={s.rested} size={size} quiet={phone} /></div>)}
      {stones.map((c, i) => <div key={`stone-${i}`} style={at(inside(tokens[fall.sources.length + i]!))}><StoneToken colour={c} size={size} quiet={phone} /></div>)}
      <div style={{ position: "absolute", left: (rect.w - cupW) / 2, bottom: 0 }}>
        <ManaCup fall={fall} then={props.then} w={cupW} h={cupH} quiet={phone} />
      </div>
    </div>
  );
}

/** A source laid: a round token of its colours. `quiet`: a part of the phone's one anchor, no card a finger presses. */
function SourceToken(props: { readonly card: number; readonly colours: readonly Colour[]; readonly rested: boolean; readonly size: number; readonly quiet: boolean }) {
  const name = sourceName(props.colours);
  const tip = useTip({ title: name, line: `It gives one ${props.colours.map((c) => COLOUR_WORD[c]).join(" or ")} mana a turn${props.rested ? "; spent this turn" : ""}.` }, { page: THING.term(TERM.source) });
  const card = props.quiet ? {} : { "data-card-uid": props.card, "data-card-zone": ZONE.sources };
  return (
    <span {...(props.quiet ? {} : tip)} {...card} role="img" aria-label={name} data-rested={props.rested ? "" : undefined} style={{ ...CHIP, width: props.size, height: props.size, borderRadius: props.size / 2, display: "flex", alignItems: "center", justifyContent: "center", opacity: props.rested ? 0.45 : 1, boxSizing: "border-box" }}>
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

/** Where Maren's life ends, with all it may say. */
function lifeEnds(stage: Rect, u: Measure): number {
  const box = lifeBox(u, { moves: true, doubt: true, marks: 1 });
  return stage.x + lifeLeft(u, u.marenBar.x, box, true) + box.w + 24;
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
 * END TURN, with words of its own for its tooltip: what ending the turn does (the first-timer's reading: its tip named
 * itself, the shell's spoken name; the slice's p1 fixer, 2026-12-20), or, past the hand's limit, that the cards over it
 * are spent first.
 */
export const END_TURN_LINE = { end: "Your followers act on their orders, then the hunt takes its turn.", spend: "You hold more cards than your hand's limit: pick the ones to spend first." } as const;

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

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  const card = useCardHeld(m);
  const held = useHeld();
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = layoutFor(m, box);
  useEnterFrom(l?.stage ?? null, box.form === "phone");
  const hands = presentedHand(m);
  const board = boardOf(m, held);
  const riser = useRiser(m, board);
  // A hand too long for its room scrolls to its end while one that may rise is held, and once its card has come: there it lies.
  const rose = useRef<number | null>(null);
  const row = handRow(m);
  const newest = row.at(-1)?.uid ?? null;
  useLayoutEffect(() => {
    if (riser !== null) rose.current = riser.view.card;
    if (riser !== null || (newest !== null && newest === rose.current)) document.querySelector(`[data-hand] [data-zone="${ZONE.hand}"]`)?.scrollTo({ left: 1e4, behavior: "instant" });
  }, [riser?.id, newest]);
  if (o === null || enc === null || l === null || hands === null || board === null) return null;
  const { fall } = mechOf(o)!;
  const z = sizesOf(box);
  const phone = box.form === "phone";
  const tap = phone ? PHONE.tap : 40;
  const u = measureOf(l.stage, phone);
  // The turn the controls set: the newest observation's (the legal actions are its), drawn while it is her turn.
  const t = board.playing ? null : ((m.obs as PgObs | null)?.turn ?? null);
  const listed: ReadonlySet<string> = new Set(m.legal.map((x) => x.key as string));
  const legalKey = (k: ActionKey | null | undefined): ActionKey | null => (k !== null && k !== undefined && listed.has(k) ? k : null);
  const spending = t?.spend?.open === true;
  const viewOf = (uid: number): HandView | null => handViewOf(m, uid);
  const cardOfHand = (uid: number): HandCard | null => hands.hand.find((x) => x.uid === uid) ?? null;
  /** What the play she holds comes to at once. */
  const after = t === null || card === null || card.key === null ? null : (ahead(t, { t: "key", key: card.key })?.now ?? null);
  /** The play she holds tells nothing, so it does nothing (test/ahead.test.ts holds the two to be one). */
  const idle = after !== null && after.told.length === 0 && after.unknown.draws === 0;
  const plays = card !== null && cardOfHand(card.now.uid)?.playable === true ? card : null;
  /** The card picked up that no play takes now. */
  const dead = t === null || m.local.hand === null || cardOfHand(m.local.hand)?.playable !== false ? null : cardOfHand(m.local.hand);
  /** The spent pile's cards that the held card can take. */
  const spentCards = plays === null ? [] : plays.view.aims.cards.filter((uid) => cardOfHand(uid) === null).flatMap((uid) => { const c = o.run.deck.find((x) => (x.uid as number) === uid); return c === undefined ? [] : [{ uid, face: c }]; });
  const spentIn = spentRow(l.hand, l.bandTop, phone ? { w: 78, h: 110 } : z.card, spentCards.length, lifeEnds(l.stage, u));
  const sources = sourcesAt(l.sources, fall.sources.length + (fall.stones.colours ?? []).length, phone ? 16 : 28, phone);
  /** What the hand leaves to the page (hand.tsx `cardsOf`): a card given to Maren, a play whose key the legal list leaves out, and a place that takes no card, where it stays up. */
  const give = (uid: number, drop: string): void => {
    const view = viewOf(uid);
    const colour = colourAt(drop);
    if (t === null || view === null) return;
    const why = shutBy(view, fall, m.local.arms.length, drop);
    if (why !== null) {
      const r = designRect(document.querySelector(`[data-drop="${drop}"]`));
      live.say(why, "page", { x: r.x + r.w / 2, y: r.y });
      return void send({ kind: "local", msg: { t: "hand", card: uid } });
    }
    if (colour === undefined) {
      const key = card === null ? null : keyNow(card.plays, { ...card.now, over: drop });
      return void (key !== null && send({ kind: "act", key }));
    }
    const arms = giveInk(view, m.local.arms, colour);
    if (arms.length < fall.ink.takes) return void send({ kind: "local", msg: { t: "arms", arms } });
    // An ink that is no play of the newest state's was made already, while its step still plays here.
    if (ahead(t, { t: "key", key: inkKey(arms) }) === null) return;
    inkPainter.go();
    send({ kind: "act", key: inkKey(arms) });
  };
  const pending = enc.pending;
  // A look the engine waits on: the shell's shared panel shows its cards and takes her pick (packages/shell ui/Sort.tsx;
  // Pelagic's words for it are index.tsx `sort`). Nothing of it is drawn here: the page under it rests.
  const looking = pending !== null && pending.choice === "scryPlace";
  const choice = pending !== null && pending.choice !== "scryPlace" ? pending : null;

  // ---- the hand
  // The last place is empty while one that may rise is held: its card would lie there (water.tsx `RiseSlot`).
  const slots = slotsOf(box, l, row.length + (riser === null ? 0 : 1));
  const chosen = (uid: number): ActionKey | null => m.legal.find((x) => { const a = packOf(x); return a?.t === "chooseCard" && (a.card as number) === uid; })?.key ?? null;
  const cards = cardsOf({ row, viewOf, fall, t, given: m.local.arms.length, held: card, legal: m.legal, answer: spending ? (uid) => legalKey(KEY.spend(uid)) : choice !== null ? chosen : null });
  const last = slots[row.length - 1];
  const roomEnd = (slots.at(-1)?.x ?? 0) + (slots.at(-1)?.w ?? 0);
  const done = m.legal.find((x) => packOf(x)?.t === "doneChoosing")?.key ?? null;
  const end = board.playing ? null : (legalKey(t?.end.key) ?? endTurnKey(m.legal));
  const endName = (t?.end.name ?? "End turn").toUpperCase();
  const handFace = (uid: number) => {
    const h = cardOfHand(uid);
    return h === null ? null : faceInHand(h, uid, viewOf(uid));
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
    <div data-region="fight" style={{ position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none" }}>
      <RunBar m={m} box={box} send={send} {...(phone ? { middle: piles } : {})} />
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
      {/* The hand takes no press on the water for a card no play takes: here it says why, and is put back. Regression (the
          player of 2026-12-22): a Nip she could not pay for, pressed on a foe, opened the foe's page of the rules. */}
      {dead !== null && (
        <div
          data-region="water-refuses"
          onClick={(e) => {
            const p = designPoint(e.clientX, e.clientY);
            live.say(sentence(dead.why), "page", { x: p.x, y: p.y - 40 });
            send({ kind: "local", msg: { t: "drop" } });
          }}
          style={at(l.stage)}
        />
      )}
      <Ink fall={fall} stage={l.stage} u={u} phone={phone} planning={t !== null && !looking} arms={m.local.arms} faceOf={handFace} held={spending || card === null ? null : { view: card.view, over: card.now.over }} onBack={(uid) => send({ kind: "local", msg: { t: "arms", arms: m.local.arms.filter((x) => x.card !== uid) } })} />
      {/* While a look waits, its panel stands over the water: what lies under it takes no press (inert) until she picks. */}
      <div inert={looking || dead !== null} style={{ display: "contents" }}>
        <Water m={m} send={send} board={board} stage={l.stage} measure={u} turn={t} />
        <KeptTricks kept={fall.kept} stage={l.stage} u={u} phone={phone} />
        {!phone && floorMarks(cornerSize, corner)}
      </div>
      {plays !== null && <Ways ways={waysOf(plays.plays, plays.view)} card={cardOfHand(plays.now.uid)!.card} view={plays.view} stage={l.stage} phone={phone} over={plays.now.over} />}
      {spentCards.length > 0 && <SpentRow cards={spentCards} row={spentIn} />}
      {l.math !== null && <MathToggle rect={l.math} />}
      {fall.stones.wait && !board.playing && <StonesChoice n={fall.stones.n} rect={phone ? { x: l.stage.x + l.stage.w * 0.61, y: l.bandTop, w: 0, h: 0 } : { ...l.sources, y: Math.min(l.sources.y, l.bandTop) }} phone={phone} onDone={(key) => send({ kind: "act", key })} />}
      {spending && (
        <ActionButton actionKey={legalKey(KEY.spendBack)} control={CONTROL.spendBack} style={{ position: "absolute", left: l.hand.x + l.hand.w / 2 + 120, top: l.hand.y - 26 - tap / 2, minHeight: tap, minWidth: tap }}>
          BACK
        </ActionButton>
      )}

      {/* ---- the right column */}
      <Sources fall={fall} rect={l.sources} size={phone ? 16 : 28} laid={sources} then={after?.fall.manaNow ?? null} />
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
      <HandLook card={card} phone={phone} arm={armSlot(fall.ink.takes, u, m.local.arms.length).h * u.k} room={riser !== null && roomEnd > l.hand.w + 1 ? roomEnd : null} />
      {/* A press or a pull on a card that can go nowhere says why, over it. Regression (Pelagic's screen, 2026-12-22): it refused
          in silence. On a phone its large face says it, and a tap opens no explanation over that. */}
      <div
        {...{ [TAP_WHOLE]: "" }}
        style={{ display: "contents" }}
        onPointerDown={(e) => {
          const at = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-hand-card]") : null;
          const why = cards.find((c) => c.uid === Number(at?.dataset["handCard"]) && c.answer === undefined && !lifts(c))?.why;
          if (phone || e.button !== 0 || at === null || why === undefined) return;
          const r = designRect(at);
          live.say(why, "page", { x: r.x + r.w / 2, y: r.y - 8 });
        }}
      >
      <Hand
        cards={cards}
        up={m.local.hand}
        onUp={(uid) => send({ kind: "local", msg: uid === null ? { t: "drop" } : { t: "hand", card: uid } })}
        onGive={give}
        row={l.hand}
        spots={slots}
        table={{ rect: l.stage, says: "the water", ...(idle ? { line: "Nothing would change now. Press the water to play it all the same." } : {}) }}
        places={placesOf({
          board, u, stage: l.stage, fall, held: card, given: m.local.arms.length, planning: t !== null && !looking, pool: l.sources,
          sources: fall.sources.map((s, i) => ({ uid: s.card, name: sourceName(s.colours), rect: sources.tokens[i]! })),
          spent: spentCards.map((c, i) => ({ uid: c.uid, name: c.face.name, rect: spentAt(spentIn, i) })),
        })}
        ring={RING}
        {...(choice !== null ? { ask: `${choice.choice === "topdeck" ? "ON TOP" : "SET ASIDE"} ${choice.remaining}` } : spending && t.spend !== null ? { ask: `SPEND ${t.spend.extra} ${t.spend.extra === 1 ? "CARD" : "CARDS"}` } : {})}
        draw={(c, s, on) => {
          const own = { face: c.face, w: s.w, h: s.h, zone: ZONE.hand, playable: on.playable, selected: on.up || t?.spend?.marked.includes(c.uid) === true, says: c.says };
          // The words shrink to leave room for its picture: at the shared hand's least of 14 px Beaked Whale has none, and in a
          // window 800 high half the cards have none.
          return s.narrow && !phone ? <NarrowFace {...own} inSight={s.inSight} /> : <Card {...own} kindWord={false} brief={phone} tips={!phone} />;
        }}
        {...(phone ? { ghost: { w: 80, h: 104 }, look: (c, on, close) => <PhoneLook card={c} view={viewOf(c.uid)} l={l} playable={on.playable} up={on.up} close={close} /> } : {})}
      />
      </div>
      {/* What the play she holds would draw or look at. */}
      {after !== null && after.unknown.draws > 0 && last !== undefined && last.x + last.w <= l.hand.w + 1 && <Backs n={after.unknown.draws} face={cards[0]!.face} x={last.x + last.w + 8} hand={l.hand} card={{ w: last.w * 0.62, h: last.h * 0.62 }} />}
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
    if (f !== undefined) send({ kind: "local", msg: { t: "pick", follower: m.local.pick === f.id ? null : f.id } });
    // The rest of them pick nothing: the hand's own number keys would pick a card up.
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
