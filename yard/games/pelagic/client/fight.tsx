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
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { deckSaid } from "../mechanics/fall/words.ts";
import type { ActionKey, Legal, Rect, Send, Views, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { HandCard as OneCard } from "../../../packages/shell/src/ui/hand/plays.ts";
import { cardPlace } from "../../../packages/shell/src/ui/hand/plays.ts";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTerms } from "../../../packages/shell/src/wiki/terms.ts";
import { game } from "../content/index.ts";
import type { HandView } from "../mechanics/fall/observe.ts";
import { endTurnShell } from "../skin/ui.ts";
import { RunBar } from "./bar.tsx";
import { actKey, riseKey } from "./board/act.ts";
import { armSlot } from "./board/ink/painter.ts";
import type { Board } from "./board/board.ts";
import { boardOf } from "./board/board.ts";
import { clearOf, over } from "./board/clear.ts";
import { live, risesSaid } from "./board/live.ts";
import type { Measure } from "./board/measure.ts";
import { lifeBox, lifeLeft, measureOf } from "./board/measure.ts";
import { unwritten } from "./board/onward.ts";
import { seenAt, tagOf } from "./board/pins.ts";
import { DIVED } from "./board/scene.ts";
import { turnCosts, winCosts, winSaid } from "./board/said.ts";
import { DOOM, LOSS, PLATE } from "./board/skin-paint.ts";
import { actOf } from "./board/shield.ts";
import { giveSeat, homes, kinSize, restOf, tallOf } from "./board/stand.ts";
import { Bait, Water, fallen, useHeld, useLooming, useMath, useRiser } from "./board/water.tsx";
import { faceInHand, faceOf } from "./cards.tsx";
import { CHIP, Count } from "./count.tsx";
import { Dealt } from "./dealt.tsx";
import { Done } from "./done.tsx";
import { GANG_DRAWER } from "./drawers.ts";
import { packOf } from "./gestures.tsx";
import { Ground, Sand, Stone, leanOf, riseOf, stands } from "./ground.tsx";
import { Backs, NARROW_PRICES, PHONE_GHOST, PhoneFaces, PhoneLook, WhileHeld, cardsOf, doneAt, heldOver, layerOf, meansBiggest, opensInk, placesOf, ringOf, showsDone, useCardHeld, useEnterFrom, wantsPlace, wayPlace } from "./hand.tsx";
import { orbRow } from "./board/ink/painter.ts";
import { Ink, InkBeads, inkPainter } from "./ink.tsx";
import { KeptTricks } from "./kept.tsx";
import { Loot, TakesIt, lootNow, thiefOf } from "./loot.tsx";
import { LessonLook, ShownLook } from "./lesson/look.tsx";
import { hadItsTurn } from "./lesson/waters.ts";
import { Inked } from "./inked.tsx";
import { Looking } from "./looking.tsx";
import { called } from "./meant.ts";
import { useMurmurs } from "./murmur.ts";
import { AskLook, Said as Told, saidTall, useAway } from "./offered.tsx";
import { paceOf } from "./pace.ts";
import { Asked, RingsCome, useWaiter, waits, withOffer, withWaiter } from "./naming.tsx";
import { Sources, sourceName, sourcesAt } from "./pool.tsx";
import { armsOut, colourAt, colourInk, eitherWay, giveInk, inkOf, placesAsked, seatAt, waysOf } from "./play.ts";
import type { Colour, FallView, FightLayout, GlyphName, InkCard, Model, OrderChoice, PgObs, Shape, TurnView } from "./shape.tsx";
import { CONTROL, DROP, FIG, KEY, SPARED, THING, VALUE, ZONE, mechOf, pageObs } from "./shape.tsx";
import type { Clear } from "./spent.tsx";
import { SpentRow, spentAt, spentRow } from "./spent.tsx";
import { AtHome } from "./athome.tsx";
import type { PileKind } from "./pile-mark.tsx";
import { PILES, PileMark } from "./pile-mark.tsx";
import { Stones } from "./stones.tsx";
import type { HandCard } from "./table.tsx";
import { TERM, backdropOf, encounterOf, handRow, handViewOf, layoutFor, presentedHand, raisedSize, sizesOf, slotsOf, wordsAt } from "./table.tsx";
import { diving } from "./turns.ts";
import { ROW_SHEET, raisedLook } from "./raised.tsx";
import { GuardGone, Whose } from "./whose.tsx";
import { purseOf } from "./told.ts";
import { ahead, orderOf, putAt } from "./turn.tsx";
import { UndoControl } from "./undo.tsx";
import { Pencil, endsByKey, isSure, unmadeOf, useEnds } from "./unmade.tsx";
import { Ways } from "./ways.tsx";
import { lesson } from "./ends.ts";

type Props = ViewProps<Shape>;

// ---- the keys of the turn -----------------------------------------------------------------------------------------------

/** END TURN's key among the legal actions: the pack's end of the draft, or the door of the spend step. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => packOf(l)?.t === "endTurn" || l.key === KEY.spendOpen)?.key ?? null;
}

// ---- small parts ---------------------------------------------------------------------------------------------------------

/**
 * How each pile says its count, as a person says it: "7 cards still to draw" (the cold read: "Still to draw 7" was said
 * by nobody). The cards laid this fight are said to be on the floor, where they stand: named "out of the fight", the
 * pile read as cards gone from it, and a Magic player read it as exile (the slice's p1 lookers, 2026-12-20; LN2003).
 */
const PILE_SAID: Record<PileKind, string> = { unseen: "still to draw", spent: "in the spent pile", out: "on the floor" };

const saidOf = (kind: PileKind, n: number): string => `${n} ${n === 1 ? "card" : "cards"} ${PILE_SAID[kind]}`;

/** Her deck as a look finds it empty (`data-finds-none`): it shakes, and a word stands beside it for a moment. */
const FINDS_NONE = `
[data-finds-none] { animation: yard-refused 130ms linear 3; }
[data-finds-none]::after { content: "empty"; position: absolute; left: calc(100% + 8px); top: 50%; translate: 0 -50%; padding: 3px 9px; border-radius: 9px; background: var(--ink); color: var(--paper); font-size: 16px; line-height: 20px; animation: pg-finds-none 1600ms both; }
@keyframes pg-finds-none { from, to { opacity: 0; } 8%, 80% { opacity: 1; } }
`;

/** A pile of cards, drawn as its own mark and its count; with `onOpen`, a press opens its cards (piles.tsx). */
function Pile(props: { readonly kind: PileKind; readonly zone: string; readonly n: number | null; readonly title: string; readonly line: string; readonly size: number; readonly thing?: string; readonly onOpen?: () => void }) {
  const { kind, n, size, onOpen } = props;
  const said = n === null ? props.title : saidOf(kind, n);
  const tip = useTip({ title: props.title, line: props.line }, props.thing === undefined ? {} : { page: props.thing });
  const mark = <PileMark kind={kind} size={Math.round(size * 1.3)} />;
  // Each is a stone in the ground.
  const stone = <Stone nth={PILES.indexOf(kind)} />;
  if (onOpen === undefined) return <Count n={n} title={props.title} line={props.line} zone={props.zone} size={size} said={said} style={{ position: "relative", isolation: "isolate" }} {...(props.thing === undefined ? {} : { thing: props.thing })}>{stone}{mark}</Count>;
  return (
    <button type="button" {...tip} onClick={onOpen} data-zone={props.zone} data-control={`pile-${kind}`} aria-label={said} className="display" style={{ position: "relative", isolation: "isolate", display: "inline-flex", alignItems: "center", gap: 4, fontSize: size, lineHeight: 1, padding: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, justifyContent: "flex-start" }}>
      {stone}
      {mark}
      {n !== null && <span>{n}</span>}
    </button>
  );
}

/** Her piles on a phone, at the foot of the line (phone-line.tsx): what is still to draw over what is spent, one thing to a finger, which opens both. */
function PhonePiles(props: { readonly draw: number | null; readonly spent: number | null; readonly laid: number; readonly onOpen: () => void }) {
  const counts = [["unseen", props.draw, ZONE.draw], ["spent", props.spent, ZONE.discard]] as const;
  const said = [...counts, ["out", props.laid === 0 ? null : props.laid, null] as const].flatMap(([kind, n]) => (n === null ? [] : [saidOf(kind, n)])).join(", ");
  const tip = useTip({ title: "Your piles", line: "The cards you have not drawn yet, face down, and under them those you have played or spent this fight." }, { page: THING.term(TERM.spent) });
  return (
    <button type="button" {...tip} onClick={props.onOpen} data-control="piles" data-zone={ZONE.exhausted} aria-label={said} className="display" style={{ position: "absolute", inset: 1, minWidth: 0, minHeight: 0, padding: 0, display: "grid", alignContent: "center", rowGap: 3, background: "var(--ink)", color: "var(--paper)", border: "2px solid var(--line)", borderRadius: 9, fontSize: 16, fontWeight: 800, lineHeight: 1 }}>
      {counts.map(([kind, n, zone]) => (
        <span key={kind} data-zone={zone} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, fontVariantNumeric: "tabular-nums" }}>
          <PileMark kind={kind} size={18} />
          <span>{n}</span>
        </span>
      ))}
    </button>
  );
}

// ---- the right column ------------------------------------------------------------------------------------------------------

/** END TURN's whorled shell roundel (skin/ui.ts `endTurnShell`, L61). */
const SHELL_SVG = endTurnShell();

/** A mark written on a phone's water with nothing under it. */
const OUTLINED: CSSProperties = { color: "var(--paper)", WebkitTextStroke: "4px var(--ink)", paintOrder: "stroke fill" };

/**
 * MATH: the working of every number, on the water, on or off (the owner, 2026-12-21: "if we have a detailed combat overlay, there should be a toggle for it").
 * Its face is a small worked strike and not its name, which "sounded like homework or a debug switch" (a stranger's play, 2026-12-23).
 */
function MathToggle(props: { readonly rect: Rect; /** On a phone what a finger finds is higher than what is drawn. */ readonly phone: boolean }) {
  const on = useMath();
  const tip = useTip({ title: "Math", line: "Shows the working: what each strike is made of, what of it lands, and what each creature takes.", key: "N" });
  const { rect, phone } = props;
  const chip: CSSProperties = { ...CHIP, borderRadius: 10, fontWeight: 750, letterSpacing: 0.4, ...(on ? { background: "var(--paper)", color: "var(--on-paper)", border: "1.5px solid var(--ink)" } : { opacity: 0.86 }) };
  const button: CSSProperties = { ...at(rect), minWidth: 0, minHeight: 0, padding: 0, zIndex: 13, cursor: "pointer" };
  const face = <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: phone ? 2 : 4 }}><Glyph name="strike" size={phone ? 14 : 17} />1+4</span>;
  return (
    <button type="button" {...tip} aria-label="Math" data-control={CONTROL.math} aria-pressed={on} className="display" onClick={() => live.setMath(!on)} style={phone ? { ...button, border: "none", background: "none", display: "flex", alignItems: "flex-start" } : { ...button, ...chip, fontSize: 16 }}>
      {phone ? <span style={{ ...chip, width: "100%", marginTop: 3, padding: "4px 0", textAlign: "center", fontSize: 13, lineHeight: 1.2 }}>{face}</span> : face}
    </button>
  );
}

/** What this turn comes to, where it ends the fight: said large, before END TURN is pressed. */
const VERDICT = {
  dies: { words: "YOU DIE", line: (): string => "If you end the turn now, the hunt's strikes take the last of your health.", look: PLATE.dying },
  wins: { words: "YOU WIN", line: winSaid, look: { background: "var(--game-glow)", color: "var(--ink)", borderColor: "var(--paper)" } },
} as const;

/**
 * What ending the turn costs: an arm of hers and the health that goes, so one sees where the press is made that the turn can
 * still be made better ("17 health lost by my own haste", a stranger, 2026-12-24). It hangs on END TURN, and on YOU WIN
 * where that stands beside it. Nothing where it is free.
 */
function Price(props: { readonly n: number; readonly size: number; /** A dark strike may make it more. */ readonly doubt?: boolean; /** Where it hangs, on what has no room for it inside. */ readonly hangs?: CSSProperties }) {
  const { n, size, doubt, hangs } = props;
  if (n <= 0) return null;
  return (
    <span data-price={n} className="display" style={{ display: "inline-flex", alignItems: "center", gap: Math.round(size * 0.18), height: Math.round(size * 1.4), padding: `0 ${Math.round(size * 0.42)}px`, boxSizing: "border-box", borderRadius: size, border: "2px solid var(--ink)", background: LOSS, color: "var(--ink)", fontSize: size, fontWeight: 850, lineHeight: 1, letterSpacing: 0, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", ...(hangs === undefined ? {} : { position: "absolute", ...hangs }) }}>
      <Glyph name="health" size={Math.round(size * 0.86)} />−{n}
      {doubt && <Glyph name="hidden" size={Math.round(size * 0.86)} />}
    </span>
  );
}

const pressEnd = (): void => document.querySelector<HTMLElement>(`[data-control="${CONTROL.endTurn}"]`)?.click();
function Verdict(props: { readonly board: Board; readonly rect: Rect }) {
  const { verdict, doubt } = props.board;
  const v = verdict === null ? null : VERDICT[verdict];
  const tip = useTip({ title: v?.words ?? "This turn", line: v?.line(props.board) ?? "Nothing ends this turn." });
  if (v === null) return null;
  // YOU WIN looks like a key, lime like END TURN's shell under it, and people press it: it presses END TURN. YOU DIE is a sign alone.
  const press = verdict === "wins" ? pressEnd : undefined;
  return (
    <div {...tip} onClick={press} data-region="verdict" data-verdict={verdict!} role="status" className="display" style={{ ...at(props.rect), ...v.look, ...(press && { cursor: "pointer" }), display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxSizing: "border-box", borderWidth: 2.5, borderStyle: "solid", borderColor: "currentcolor", borderRadius: 12, fontSize: doubt ? 21 : 26, fontWeight: 850, lineHeight: 1, letterSpacing: 0.6, whiteSpace: "nowrap" }}>
      <Glyph name={verdict === "dies" ? "dies" : "strike"} size={24} />
      {v.words}
      {doubt && <Glyph name="hidden" size={20} />}
      <Price n={winCosts(props.board)} size={21} {...(props.rect.w >= 256 ? {} : { hangs: { right: -7, top: -17 } })} />
    </div>
  );
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** The water between Maren's life, with all it may say, the first of the kin and the food. */
function clearWater(stage: Rect, b: Board | null, u: Measure): Clear {
  const box = lifeBox(u, { moves: true, doubt: true, marks: 1 });
  const at = b === null ? null : homes(b, u);
  const first = Math.min(u.W, ...(b?.kin ?? []).map((x) => at!.get(x.uid)!.x - kinSize(x).w / 2));
  return { from: stage.x + lifeLeft(u, u.marenBar.x, box, true) + box.w + 24, to: stage.x + first * u.k - 18, foot: stage.y + (u.food.y - 30) * u.k };
}

/**
 * END TURN as the packet draws it (L61; packet-lime-mat.md section 3 and the table's "End turn" row): the whorled shell
 * roundel, its two words on a band across its foot. On a turn that kills her it is the colour of dying; a phone, which has
 * no room beside it, says there what the turn comes to.
 */
// The shell's page rings a control with a box. Regression (the judge's film, 2026-12-23): a thin square stood round the round
// shell under the pointer. It turns a little on itself there and gives as it is pressed; the keys' ring goes round it.
const END_TURN_CSS = `
[data-control="${CONTROL.endTurn}"]:hover:not(:disabled) { outline: none; }
[data-control="${CONTROL.endTurn}"] [data-shell] { transition: rotate 260ms cubic-bezier(.3,1.6,.5,1), scale 160ms cubic-bezier(.3,1.5,.5,1); }
@media (hover: hover) { [data-control="${CONTROL.endTurn}"]:hover:not(:disabled) [data-shell] { rotate: -16deg; scale: 1.045; } }
[data-control="${CONTROL.endTurn}"]:is(:active, [data-down]):not(:disabled) [data-shell] { rotate: 10deg; scale: .94; transition-duration: 60ms; }
:root[data-input="keys"] [data-control="${CONTROL.endTurn}"]:focus-visible { outline: none; }
:root[data-input="keys"] [data-control="${CONTROL.endTurn}"]:focus-visible [data-shell] { outline: 3px solid var(--focus); outline-offset: 3px; }
`;
function EndTurnFace(props: { readonly words: string; readonly phone: boolean; readonly verdict: Board["verdict"]; readonly costs: number; readonly doubt: boolean; /** The food that brings her next turn (Chum). */ readonly bait: number }) {
  const { phone, verdict } = props;
  const v = verdict === null ? null : VERDICT[verdict];
  const doomed = verdict === "dies";
  return (
    <span style={{ position: "relative", display: "flex", width: "100%", height: "100%", alignItems: "flex-end", justifyContent: "center" }}>
      <style>{END_TURN_CSS}</style>
      <svg aria-hidden="true" data-shell="" viewBox="-58 -58 116 116" style={{ position: "absolute", left: 0, right: 0, marginInline: "auto", top: 0, height: phone ? "100%" : "92%", aspectRatio: "1", borderRadius: "50%", ...(doomed ? { filter: "hue-rotate(228deg) saturate(1.1) brightness(.78)" } : {}) }} dangerouslySetInnerHTML={{ __html: SHELL_SVG }} />
      <span className="display" data-words="end-turn" style={{ position: "relative", width: "100%", padding: phone ? "3px 0" : "6px 0", borderRadius: phone && v !== null ? 10 : 999, background: doomed ? DOOM : "var(--ink)", color: "var(--paper)", fontSize: (phone ? 14 : 20) * Math.min(1, 8.6 / props.words.length), lineHeight: 1.05, textAlign: "center", whiteSpace: "nowrap", border: `var(--stroke-hair) solid ${doomed ? LOSS : "var(--line)"}` }}>
        {phone && v !== null && (
          <span data-region="verdict" data-verdict={verdict!} style={{ display: "block", fontSize: 18, fontWeight: 850, color: doomed ? LOSS : "var(--game-glow)" }}>
            {v.words}
          </span>
        )}
        {phone && <Price n={props.costs} doubt={props.doubt} size={16} hangs={{ right: -3, bottom: "calc(100% - 5px)" }} />}
        {phone && <span style={{ position: "absolute", left: -3, bottom: "calc(100% - 5px)" }}><Bait n={props.bait} size={14} of="end" /></span>}
        {props.words}
      </span>
      {!phone && v === null && <Price n={props.costs} doubt={props.doubt} size={20} hangs={{ left: -8, top: 0 }} />}
      {!phone && <span style={{ position: "absolute", left: -8, top: 32 }}><Bait n={props.bait} size={20} of="end" /></span>}
    </span>
  );
}

/**
 * END TURN, with words of its own for its tooltip: what ending the turn does (the first-timer's reading: its tip named
 * itself, the shell's spoken name; the slice's p1 fixer, 2026-12-20), or, past the hand's limit, that the cards over it
 * are spent first.
 */
export const END_TURN_LINE = { end: "Yours eat first, then strike. What is left of the hunt then eats and strikes.", spend: "You will hold more cards than your hand's limit: pick the ones to spend first.", costs: "Yours eat, then strike, before the hunt does." } as const;

function EndTurnButton(props: { readonly actionKey: ActionKey | null; /** What she has to do before it takes a press. */ readonly first: string | null; readonly spend: boolean; readonly words: string; readonly phone: boolean; /** The board, once nothing is told: what the turn comes to as END TURN ends it. */ readonly board: Board | null; /** What has not happened, once END TURN was pressed on it. */ readonly anyway: string | null }) {
  const verdict = props.board?.verdict ?? null;
  const costs = props.board === null ? 0 : turnCosts(props.board);
  const doubt = props.board?.doubt === true;
  const bait = props.board === null || props.board.playing || props.board.bait.each === 0 ? 0 : props.board.bait.comes;
  const tip = useTip({ title: props.words === "DONE" ? "Done" : "End turn", line: props.anyway !== null ? `${props.anyway} End the turn, and it goes back to your hand.` : props.first !== null ? props.first : props.board !== null && verdict !== null ? VERDICT[verdict].line(props.board) : props.spend ? END_TURN_LINE.spend : costs > 0 ? `${END_TURN_LINE.costs} This turn costs you ${costs} health${doubt ? " or more" : ""}.${bait > 0 ? ` For what it cost you, ${bait} food falls as your next turn starts.` : ""}` : END_TURN_LINE.end }, { page: THING.term(TERM.round) });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} reason={props.actionKey === null ? (props.first ?? "Not now.") : undefined} moveOn="end-turn" control={CONTROL.endTurn} style={{ width: "100%", height: "100%", padding: 0, background: "transparent", border: "none", boxShadow: "none" }}>
      <EndTurnFace words={props.anyway === null ? props.words : "END ANYWAY"} phone={props.phone} verdict={verdict} costs={costs} doubt={doubt} bait={bait} />
    </ActionButton>
  );
}

/** Everyone in the water with their numbers, and her life, in px of the page: what is said over the water keeps clear of them. */
function inWater(l: FightLayout, u: Measure, b: Board): readonly Rect[] {
  const life = lifeBox(u, { moves: true, doubt: false, marks: 0 });
  return [...seenAt(b, u, restOf(b, u, live.spots)), { x: lifeLeft(u, u.marenBar.x, life, true), y: u.marenBar.y * u.k - life.h / 2, w: life.w, h: life.h }].map((r) => ({ ...r, x: l.stage.x + r.x, y: l.stage.y + r.y }));
}

/** The letters of what is asked over the hand (packages/shell/src/ui/hand/Hand.tsx), across: one of them, and what stands round them. */
const ASKS = { letter: 11.2, round: 30, h: 28, gap: 8 } as const;

/**
 * Where what is asked of the hand stands, and BACK: low over the hand where there is room beside those that eat, else in the
 * open water. Regression (a player, 2026-12-28): "SPEND 6 CARDS" and BACK lay on the numbers of four that ate.
 * `first`: where it stands with nobody in the way; `words`: the longest it is while it is asked.
 */
function askedAt(l: FightLayout, u: Measure, b: Board, first: Pick<Rect, "x" | "y">, words: string, back: { readonly w: number; readonly h: number } | null): { readonly ask: Rect; readonly back: Rect | null } {
  const px = u.phone ? 13 : 20;
  const tags = [...restOf(b, u, live.spots).ways.values()].map((w) => tagOf(b, u, w)).map((p): Rect => ({ x: l.stage.x + p.x * u.k - px * 2, y: l.stage.y + p.y * u.k - px, w: px * 4, h: px * 2 }));
  const food: Rect = { x: l.stage.x + u.food.x * u.k - px * 3, y: l.stage.y + (u.food.y + 19) * u.k - px, w: px * 6, h: px * 2 };
  // The hunter's life with what is written under it.
  const his: Rect = { x: l.stage.x + u.hunterBar.x * u.k - 160 * u.k - px, y: l.stage.y, w: l.stage.w, h: (u.hunterBar.y + 130) * u.k };
  const taken = [...inWater(l, u, b), ...tags, food, his];
  const from = l.stage.x + (u.wait.x + u.wait.rx) * u.k;
  const water: Rect = { x: from, y: l.stage.y + 6, w: l.stage.x + l.stage.w - 6 - from, h: l.hand.y - 6 - l.stage.y };
  const put = (want: Rect, more: readonly Rect[]): Rect => {
    const all = [...taken, ...more];
    const lies = (p: Pick<Rect, "x" | "y">): boolean => all.some((t) => over({ ...want, ...p }, t) > 0);
    const low = clearOf(want, all, { ...water, y: want.y, h: want.h });
    return { ...want, ...(lies(low) ? clearOf(want, all, water) : low) };
  };
  const ask = put({ ...first, w: ASKS.round + words.length * ASKS.letter, h: ASKS.h }, []);
  return { ask, back: back === null ? null : put({ ...back, x: ask.x + ask.w + ASKS.gap, y: ask.y + (ask.h - back.h) / 2 }, [ask]) };
}

/** What the spend step asks, as she names the cards one by one. A stranger, 2026-12-28: "SPEND 6 CARDS" stood there whatever she had chosen. */
const spendAsks = ({ extra, marked, short }: NonNullable<TurnView["spend"]>): string => (marked.length === 0 && short > 0 ? `SPEND ${short} ${short === 1 ? "CARD" : "CARDS"}` : short > 0 ? `SPEND ${short} MORE` : extra === 1 ? "THIS ONE GOES" : `THESE ${extra} GO`);

/**
 * Why a card or a fish was refused, at the place it was, for a moment (board/live.ts `say`). It says the rule in a few
 * words; that the current carries it back says the no (carried.ts).
 */
function Said(props: { readonly l: FightLayout; readonly u: Measure; readonly b: Board; readonly phone: boolean; readonly width: number }) {
  const w = useSyncExternalStore(live.subscribe, live.said, live.said);
  const { l, u, b } = props;
  // It keeps the place it was first said at, whoever moves meanwhile.
  const place = useMemo(() => {
    if (w === null) return null;
    const [px, py] = w.on === "water" ? [l.stage.x + w.x * u.k, l.stage.y + w.y * u.k] : [w.x, w.y];
    const [wide, high] = [Math.min(props.width - 12, 12 + w.text.length * (props.phone ? 7.8 : 9.2)), props.phone ? 30 : 38];
    const held = live.scene?.hand ?? null;
    const body = held === null ? undefined : live.scene?.actor(FIG.follower(held.id));
    const taken = [...inWater(l, u, b), ...(held === null || body === undefined ? [] : [{ x: l.stage.x + (held.x - body.w / 2) * u.k, y: l.stage.y + (held.y - body.h / 2) * u.k, w: body.w * u.k, h: body.h * u.k }])];
    const p = clearOf({ x: px - wide / 2, y: py - high, w: wide, h: high }, taken, { x: 6, y: l.stage.y + 2, w: props.width - 12, h: l.stage.h - 4 });
    return { x: p.x + wide / 2, y: p.y + high };
  }, [w?.id]);
  if (w === null || place === null) return null;
  return (
    <div key={w.id} role="status" data-region="refused" style={{ position: "absolute", left: place.x, top: place.y, transform: "translate(-50%, -100%)", zIndex: 95, pointerEvents: "none", whiteSpace: "nowrap", padding: props.phone ? "5px 10px" : "7px 13px", borderRadius: 10, background: "var(--paper)", color: "var(--on-paper)", border: "2px solid var(--ink)", boxShadow: "0 3px 0 var(--ink)", fontSize: props.phone ? 13 : 16, fontWeight: 700, lineHeight: 1.1 }}>
      {w.text}
    </div>
  );
}

/** What goes out so is no longer there for the pointer, nor for the wiki opened over it, which lit the empty places (packages/shell/src/wiki/lit-read.ts); UNDO alone is pressed to the last. */
const gone = (...what: readonly string[]): string => `:is(${what.join(", ")}, ${what.map((x) => `${x} *`).join(", ")}):not([data-control="undo"], [data-control="undo"] *) { pointer-events: none !important; }`;

/** As Maren falls every number, mark and card goes out, and the ground they stand in goes into the dark of the water: what is left is those in it. */
const FALLS = [`[data-lost] > :not([data-region="band"], [data-region="run-bar"])`, `[data-lost] [data-region="water"]`];
const LOST = `[data-lost] [data-shore] { opacity: 0; transition: opacity .7s ease-in-out .2s; }
${FALLS.join(", ")} { opacity: 0 !important; transition: opacity .38s ease-in .3s; }
${gone(...FALLS)}`;

/**
 * As a hunt is won her hand goes down out of sight and every number and control goes out, while he falls: what stands then
 * is what stands on the page after it (reward.tsx), which follows with no picture of this one (turns.ts `cleared`). A phone's has her health in its bar.
 */
const WINS = [
  `[data-won] > :not([data-region="band"], [data-region="run-bar"], [data-in-water])`,
  `[data-won] > [data-in-water] > :not([data-region="water"])`,
  `[data-won] [data-region="water"] > :not([data-plate-of="${FIG.hero}"])`,
  `[data-won="phone"] [data-region="water"] > *`,
  `[data-won] [data-region="piles"]`,
];
const WON = `${WINS.join(", ")} { opacity: 0 !important; transition: opacity calc(.26s * var(--pace)) linear calc(.42s * var(--pace)) !important; }
[data-won] > [data-hand] { translate: 0 var(--sinks); transition: translate calc(.38s * var(--pace)) cubic-bezier(.5, 0, .9, .6) calc(.3s * var(--pace)), opacity calc(.12s * var(--pace)) linear calc(.56s * var(--pace)) !important; }
${gone(...WINS)}`;

/** While a boss is on its way in there is nothing to press yet, and none of it stands lit under the dark: it all comes up with him (board/water.tsx `LOOMS`). */
const ROUND = ':not([data-region="band"], [data-region="run-bar"])';
const LOOMS = `[data-region="fight"][data-looms="in"] > ${ROUND} { transition: opacity .35s ease-out; }
[data-region="fight"][data-looms="dark"] > ${ROUND} { opacity: 0 !important; }
[data-region="fight"][data-looms] > [data-region="band"] { background: rgb(10 34 42) !important; }`;

/** As a hunt begins nothing is written in its water till she is there: her life, the strikes and what an ink takes come up with her arm. */
const DIVES = `@keyframes pg-written { from { opacity: 0; } }
[data-dives] [data-region="water"] > *, [data-dives] [data-ink-count] { animation: pg-written .28s ease-out ${DIVED}s backwards; }`;
function useDives(still: boolean): boolean {
  const [on, set] = useState(() => !still && diving());
  useEffect(() => {
    if (!on) return;
    const then = setTimeout(() => set(false), DIVED * 1000 + 400);
    return () => clearTimeout(then);
  }, [on]);
  return on;
}

/** Everything that is written on the page and in its water, and all there is to press. */
const written = (on: string): string => [`${on} > :not([data-region="band"], [data-in-water])`, `${on} > [data-in-water] > :not([data-region="water"])`, `${on} [data-region="water"] > *`].join(", ");
/** While she swims on nothing is written, not her own life either: it is another's by the time she is there. Then it all comes up, and her hand with it. */
const SWIMS = `@keyframes pg-comes-up { from { opacity: 0; } }
@keyframes pg-hand-comes { from { translate: 0 var(--sinks); } }
${written('[data-swims="on"]')} { opacity: 0 !important; transition: none !important; }
${written('[data-swims="up"]')} { animation: pg-comes-up .3s ease-out backwards; }
[data-swims="up"] > [data-hand] { animation: pg-hand-comes .42s cubic-bezier(.2, .8, .3, 1) backwards; }`;

/** In the lesson, a water that has had its turn lies as that turn left it, until the next one is there. The same box tells of a turn shown again, which waits for nothing and judges nothing. */
export function Fight(props: Props) {
  const box = useStore().lesson(), shown = box !== null && box.waits === null && box.good === null;
  const said = shown ? null : box;
  useLayoutEffect(() => void (lesson.on = said !== null), [said]);
  // Each way of a turn shown again is a hunt of its own: she had died in the one before, and lay there white (2026-12-24).
  const page = <Hunt key={shown ? props.model.shell.session : 0} {...props} taught={said !== null} />;
  const kept = useRef(page);
  if (said === null || !hadItsTurn(props.model, said.at)) kept.current = page;
  return (
    <>
      {kept.current}
      {said !== null && <LessonLook m={props.model} box={props.box} said={said} />}
      {shown && <ShownLook phone={props.box.form === "phone"} />}
    </>
  );
}

function Hunt(props: Props & { /** In the tutorial, where each water shows only what it teaches: next turn's strikes stay out of it. */ readonly taught: boolean }) {
  const { model: m, send, box } = props;
  const store = useStore();
  const card = useCardHeld(m);
  const held = useHeld();
  const looming = useLooming();
  // Each thing she takes up or plays begins the wait anew: it is heard while she thinks.
  useMurmurs(m.shell.replayKind === null && looming === null && card === null ? "hunt" : null);
  const o = pageObs(m);
  const enc = encounterOf(o);
  const l = layoutFor(m, box);
  useEnterFrom(l?.stage ?? null, box.form === "phone", waits(card), card, paceOf(m.shell.settings) > 0);
  const hands = presentedHand(m);
  const quiet = useSyncExternalStore(live.subscribe, live.quiet, live.quiet);
  const swims = useSyncExternalStore(live.subscribe, live.swims, live.swims);
  const dives = useDives(levelOf(m.shell.settings.motion) === "off");
  const told = boardOf(m, held);
  const drawn = told !== null && props.taught ? { ...told, next: [] } : told;
  const seen = quiet && drawn !== null ? unwritten(drawn) : drawn;
  const waiter = useWaiter(card, card === null ? null : (hands?.hand.find((x) => x.uid === card.now.uid)?.card ?? null), l?.stage ?? null, l === null ? 1 : measureOf(l.stage, box.form === "phone").k, m.shell.settings);
  const board = seen === null ? null : withWaiter(withOffer(seen, card, (m.obs as PgObs | null)?.turn ?? null), waiter);
  const riser = useRiser(m, board);
  const away = useAway();
  const [inkSeen, setInkSeen] = useState(false);
  // A finger that looked at her ink looks away with its next press.
  useEffect(() => {
    if (!inkSeen) return;
    const off = (e: PointerEvent): void => void (e.pointerType !== "mouse" && setInkSeen(false));
    window.addEventListener("pointerdown", off, true);
    return () => window.removeEventListener("pointerdown", off, true);
  }, [inkSeen]);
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
  const purse = purseOf(m, fall);
  const z = sizesOf(box);
  const phone = box.form === "phone";
  const tap = phone ? PHONE.tap : 40;
  const u = measureOf(l.stage, phone, tallOf(board.hunter));
  const backdrop = backdropOf(o, enc.enemies);
  // The turn the controls set: the newest observation's (the legal actions are its), drawn while it is her turn.
  const t = board.playing ? null : ((m.obs as PgObs | null)?.turn ?? null);
  const listed: ReadonlySet<string> = new Set(m.legal.map((x) => x.key as string));
  const legalKey = (k: ActionKey | null | undefined): ActionKey | null => (k !== null && k !== undefined && listed.has(k) ? k : null);
  const spending = t?.spend?.open === true;
  // Where the three of a card of no colour stand: chosen before one is held or asked, so that they stay where they are while she picks.
  const asksColour = m.local.arms.some((c) => c.colour === undefined && fall.hand.find((h) => h.card === c.card)?.clouds.length === 0);
  if (inkPainter.row === null || (card === null && !asksColour)) inkPainter.row = orbRow(fall.ink.takes, u, inWater(l, u, board).map((r) => ({ x: (r.x - l.stage.x) / u.k, y: (r.y - l.stage.y) / u.k, w: r.w / u.k, h: r.h / u.k })));
  const viewOf = (uid: number): HandView | null => handViewOf(m, uid);
  const cardOfHand = (uid: number): HandCard | null => hands.hand.find((x) => x.uid === uid) ?? null;
  /** What the play she holds comes to at once. */
  const after = t === null || card === null || card.key === null ? null : (ahead(t, { t: "key", key: card.key, ...(card.soFar === true ? { soFar: true } : {}) })?.now ?? null);
  /** The play she holds tells nothing, so it does nothing (test/walk.test.ts holds the two to be one). */
  const idle = after !== null && after.told.length === 0 && after.unknown.draws === 0;
  const plays = card !== null && cardOfHand(card.now.uid)?.playable === true ? card : null;
  /** The spent pile's cards that the held card can take. */
  const spentCards = plays === null ? [] : plays.view.aims.cards.filter((uid) => cardOfHand(uid) === null).flatMap((uid) => { const c = o.run.deck.find((x) => (x.uid as number) === uid); return c === undefined ? [] : [{ uid, face: c }]; });
  const spentIn = spentRow(l.hand, clearWater(l.stage, board, u), phone ? { w: 78, h: 110 } : z.card, spentCards.length);
  const laysRoom = Math.max(purse.lays, fall.lays);
  const sources = sourcesAt(l.sources, purse.sources.length + laysRoom + purse.stones.n, phone ? 16 : 28, phone);
  /** The one of hers whose Act asks for a card at home. */
  const fetcher = t === null || board.acting === null ? undefined : board.fish.find((f) => f.id === board.acting && f.act?.asks?.of === "home");
  /** A ghost out of her ink finds no place free, and she is asked whose it takes. */
  const asksWhose = t !== null && !spending && card === null && placesAsked(fall, m.local.arms).more > 0;
  if (live.scene !== null) {
    live.scene.calls = asksWhose || (t !== null && wantsPlace(plays));
    const at = (drops: readonly string[] = []): readonly number[] => drops.flatMap((d) => (/^p\d$/.test(d) ? [Number(d[1]) - 1] : []));
    live.scene.offers = { of: at([...(plays?.plays.any?.of ?? []), ...(plays?.plays.at.keys() ?? []), ...(plays?.now.by === "drag" ? plays.waits : [])]), marked: plays !== null && eitherWay(plays.plays) ? [] : at(plays?.now.marked), food: plays?.view.takes ?? 0 };
  }
  /** A card given to Maren as ink. */
  const give = (uid: number, drop: string): void => {
    const view = viewOf(uid);
    // Let go on an empty place with more to be told: it waits there, and is up.
    const seat = seatAt(drop);
    if (seat !== null) {
      giveSeat(live.spots, { card: uid, place: seat });
      return void send({ kind: "local", msg: { t: "hand", card: uid } });
    }
    const colour = colourAt(drop);
    if (t === null || view === null || colour === undefined) return;
    inked(giveInk(fall, view, m.local.arms, colour));
  };
  /** What stands in her arms from now on; the ink itself, once that is all it needs. */
  /** A card in her arms goes back to the hand. */
  const armBack = (uid: number): void => send({ kind: "local", msg: { t: "arms", arms: m.local.arms.filter((x) => x.card !== uid) } });
  const inked = (arms: readonly InkCard[]): void => {
    const key = inkOf(fall, arms);
    if (key === null) return void send({ kind: "local", msg: { t: "arms", arms } });
    // An ink that is no play of the newest state's was made already, while its step still plays here.
    if (t === null || ahead(t, { t: "key", key }) === null) return;
    inkPainter.go();
    send({ kind: "act", key });
  };
  const pending = enc.pending;
  // A look the engine waits on stands in the water (looking.tsx): the page under it rests.
  const looking = pending !== null && pending.choice === "scryPlace";
  const choice = pending !== null && pending.choice !== "scryPlace" ? pending : null;

  // ---- the hand
  /** What the turn itself brings to a hand that must then give cards up: those she knows as cards to pick from, the rest face down. */
  const comes = t?.spend?.open === true ? t.spend.comes : [];
  const brought = comes.flatMap((uid) => o.run.deck.filter((x) => uid !== null && (x.uid as number) === uid));
  const unseen = comes.length - brought.length;
  // The last place is empty while one that may rise is held: its card would lie there (water.tsx `RiseSlot`).
  const laid = slotsOf(box, l, row.length + brought.length + (riser === null && unseen === 0 ? 0 : 1));
  const askew = stands(laid, l.hand);
  /** Where what is asked of the hand stands: over it, beside the food in the fall and not on it. */
  const askX = l.stage.x + u.food.x * u.k + 32;
  const askY = l.hand.y - 40 - (phone ? 0 : 30);
  const spends = spending && t.spend !== null ? t.spend : null;
  const asks = choice !== null ? `${choice.choice === "topdeck" ? "ON TOP" : "SET ASIDE"} ${choice.remaining}` : spends === null ? null : spendAsks(spends);
  const askOf = asks === null ? null : askedAt(l, u, board, { x: askX, y: askY }, spends === null ? asks : spendAsks({ ...spends, marked: [], short: spends.extra }), spends === null ? null : { w: 84, h: tap });
  const chosen = (uid: number): ActionKey | null => m.legal.find((x) => { const a = packOf(x); return a?.t === "chooseCard" && (a.card as number) === uid; })?.key ?? null;
  const terms = useTerms();
  const takes = board.playing ? null : (thiefOf(board)?.takes ?? null);
  const cards: readonly OneCard[] = [
    ...cardsOf({ terms, row, viewOf, fall, t, dawns: (m.view?.encounter?.turn ?? 0) >= (encounterOf(m.obs)?.turn ?? Infinity) ? (mechOf(m.obs)?.fall ?? null) : null, given: m.local.arms.length, held: card, after, legal: m.legal, answer: spending ? (uid) => legalKey(KEY.spend(uid)) : choice !== null ? chosen : null }).map((c): OneCard => (c.uid !== takes ? c : { ...c, over: (inSight) => <>{c.over?.(inSight)}<TakesIt /></> })),
    ...brought.map((c): OneCard => ({ uid: c.uid as number, face: faceOf(c, c.uid as number), ways: [], picked: t?.spend?.marked.includes(c.uid as number) === true, answer: legalKey(KEY.spend(c.uid as number)) })),
    // No card of words lies over a card of the hand where there is any other place for it.
  ].map((c) => ({ ...c, over: (inSight) => <>{c.over?.(inSight)}<span {...SPARED} style={{ position: "absolute", inset: 0 }} /></> }));
  // A card that will go stands out of the row, over it, in the spend step and for a trick that takes any number of them:
  // which go is seen at a glance, and a press puts one back.
  const outs = cards.map((c) => {
    // A held card's light lies over the water down to the hand: under that the marked ones keep.
    if (c.picked === true) return phone ? 12 : 34;
    return card?.now.marked.includes(cardPlace(c.uid)) === true ? (phone ? 2 : 14) : askew ? riseOf(c.uid, phone) : 0;
  });
  /** How large the card that is up is: under what is asked over the hand. */
  // One that has to be told whose place it takes is as high as the row: come up higher it stood over the two lowest places.
  const lifted = raisedSize(l.hand, wantsPlace(card) ? 0 : asks !== null ? l.hand.y - askY - 30 : undefined);
  const spots = laid.map((s, i): HandSpot => ({ ...s, ...(phone ? {} : { lifted }), ...(askew && cards[i] !== undefined && cards[i].picked !== true ? { lean: leanOf(cards[i].uid) } : {}) }));
  const [last, next] = [cards.length === 0 || row.length === 0 ? undefined : laid[row.length - 1], unseen > 0 ? laid[cards.length] : undefined];
  const done = m.legal.find((x) => packOf(x)?.t === "doneChoosing")?.key ?? null;
  const end = board.playing ? null : (legalKey(t?.end.key) ?? endTurnKey(m.legal));
  const endName = (t?.end.name ?? "End turn").toUpperCase();
  const unmade = unmadeOf(m, card), sure = isSure(m, unmade);
  const presses = useEnds(m, send, unmade, end !== null);
  /** What END TURN comes to now, without what has still to happen: the water shows that too. */
  const real = board.playing ? null : (unmade?.real ?? board);
  const wins = board.verdict === "wins" && (real?.verdict !== "wins" || unmade?.other === true);
  /** What it says of that: nothing the water beside it denies, until END TURN is pressed and it is told to go without. */
  const saying = unmade?.other === true && !sure ? null : real;
  const handFace = (uid: number) => {
    const h = cardOfHand(uid);
    return h === null ? null : faceInHand(h, uid, viewOf(uid));
  };
  const exhausted = enc.exhausted.length - fall.loot.length - fall.inked.length;
  // The kit's pieces that wait for a place: under MATH.
  const corner: CSSProperties = { position: "absolute", left: l.math.x, top: l.math.y + l.math.h + (phone ? -8 : 6), zIndex: 4, ...(phone ? OUTLINED : { ...CHIP, padding: "3px 7px" }) };
  const openPiles = (): void => void send({ kind: "drawer", open: GANG_DRAWER });
  const [draw, spent] = [hands.draw === null ? null : hands.draw - away.draw, hands.discard === null ? null : hands.discard - away.spent];
  const pileSize = 20;
  // A look that finds her deck empty is answered there: it gives to both sides, and says so.
  const foundNone = m.view?.foundNone ?? 0;
  const none = useRef(foundNone);
  useEffect(() => {
    const pile = foundNone > none.current ? document.querySelector(`[data-zone="${ZONE.draw}"]`) : null;
    none.current = foundNone;
    pile?.setAttribute("data-finds-none", "");
    const t = setTimeout(() => pile?.removeAttribute("data-finds-none"), 1600);
    return () => clearTimeout(t);
  }, [foundNone]);
  // Another limit than the hunts before had: it stands beside the old one for the turn it comes in, as every number that becomes another.
  const { limitWas } = fall;
  const limit = (style: CSSProperties): ReactNode => (
    <Count n={fall.handLimit} title="Hand limit" line={`You may end the turn holding ${fall.handLimit} cards${fall.handLimit < fallTuning(game).hand.limit ? `, not ${fallTuning(game).hand.limit} as before Act ${fallTuning(game).hand.lateAct}` : ""}; past that, you spend the rest.`} field={VALUE.handLimit} thing={THING.term(TERM.handLimit)} size={pileSize} style={{ ...style, whiteSpace: "nowrap", ...(limitWas === null ? {} : { color: LOSS }) }}>
      <span aria-hidden="true" style={{ color: "var(--paper)" }}>≤{limitWas !== null && <span data-limit-was={limitWas}> {limitWas} →</span>}</span>
    </Count>
  );
  // The piles and the hand's limit, each with its own mark, in the band's left column. On a phone the piles are on the line,
  // and the limit is said where it is near, over the hand's end.
  const piles = l.piles !== null && (
    <div data-region="piles" className="col" style={{ ...at(l.piles), gap: 10, alignItems: "flex-start", flexWrap: "nowrap" }}>
      <Pile kind="unseen" zone={ZONE.draw} n={draw} title="Still to draw" line={`Cards you have not drawn yet. ${deckSaid(fallTuning(game))}`} size={pileSize} thing={THING.term(TERM.draw)} onOpen={openPiles} />
      <Pile kind="spent" zone={ZONE.discard} n={spent} title="Spent pile" line="The cards you have played or spent this fight." size={pileSize} thing={THING.term(TERM.spent)} onOpen={openPiles} />
      {exhausted > 0 && <Pile kind="out" zone={ZONE.exhausted} n={exhausted} title="On the floor" line="The cards you have laid this fight: the followers standing and the sources." size={pileSize} thing={THING.term(TERM.floor)} />}
      {limit({ ...CHIP, padding: "2px 6px" })}
    </div>
  );

  return (
    <div data-region="fight" data-ends="own" data-looms={looming ?? undefined} data-swims={swims ?? undefined} data-dives={dives ? "" : undefined} {...(board.playing && board.maren.hp <= 0 ? { "data-lost": "" } : fallen(board) ? { "data-won": phone ? "phone" : "" } : {})} style={{ position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none", ...({ "--pace": paceOf(m.shell.settings) / (store.replayer.progress()?.rate ?? 1), "--sinks": `${box.size.h - l.hand.y}px` } as CSSProperties) }}>
      <style>{LOST + WON + FINDS_NONE}</style>
      {looming !== null && <style>{LOOMS}</style>}
      {swims !== null && <style>{SWIMS}</style>}
      {dives && <style>{DIVES}</style>}
      <RunBar m={m} box={box} send={send} foot={l.bandTop} then={board} {...(phone ? { piles: <PhonePiles draw={draw} spent={spent} laid={exhausted} onOpen={openPiles} /> } : {})} />
      <Ground backdrop={backdrop} top={l.bandTop} w={box.size.w} h={box.size.h - l.bandTop} phone={phone} />
      <Ink fall={fall} t={t} stage={l.stage} u={u} phone={phone} planning={t !== null && !looking} arms={m.local.arms} faceOf={handFace} held={spending || card === null ? null : { view: card.view, over: card.now.over, opens: opensInk(card, board, u, fall.ink.takes) }} pace={paceOf(m.shell.settings)} still={levelOf(m.shell.settings.motion) === "off"} onBack={armBack} onColour={(i, colour) => inked(colourInk(fall, m.local.arms, i, colour))} onLook={setInkSeen} />
      {/* While a look waits, what is in the water takes no press (inert) until she picks. */}
      <div data-in-water="" inert={looking} style={{ display: "contents" }}>
        <Water m={m} send={send} board={board} stage={l.stage} measure={u} turn={t} held={card?.view ?? null} biggest={meansBiggest(card)} seat={card?.seat ?? null} />
        <KeptTricks kept={fall.kept} stage={l.stage} u={u} phone={phone} />
        <Loot loot={lootNow(m)} board={board} u={u} stage={l.stage} />
        {fall.kitWaiting.length > 0 && <Count n={fall.kitWaiting.length} thing={THING.term(TERM.kit)} title="Waiting for a place" line={`${fall.kitWaiting.join(", ")}: the floor is full, so ${fall.kitWaiting.length === 1 ? "it waits" : "they wait"} for a place.`} size={17} style={corner}>+</Count>}
      </div>
      <Inked m={m} board={board} u={u} stage={l.stage} pace={paceOf(m.shell.settings)} />
      <Looking m={m} stage={l.stage} board={board} u={u} card={z.card} phone={phone} />
      {plays !== null && <Ways ways={waysOf(plays.plays, plays.view)} all={plays.plays.at.has(DROP.stage)} card={cardOfHand(plays.now.uid)!.card} view={plays.view} u={u} stage={l.stage} pays={board.food.pays.each > 0} at={wayPlace(plays, u, l.stage)} over={plays.now.over} marked={!wantsPlace(plays) ? null : plays.now.marked.includes(DROP.way("young")) ? "young" : "whole"} />}
      {showsDone(plays) && <Done card={cardOfHand(plays.now.uid)!.card} n={plays.now.marked.length} rect={doneAt(board, u, l.stage)} over={plays.now.over === DROP.done || plays.now.over === DROP.stage} />}
      {asksWhose && <Whose fall={fall} board={board} u={u} stage={l.stage} arms={m.local.arms} pace={paceOf(m.shell.settings)} onPick={inked} onBack={armBack} />}
      {t !== null && <GuardGone board={board} plan={t.outcome?.after.hp ?? null} u={u} stage={l.stage} still={levelOf(m.shell.settings.motion) === "off"} />}
      <SpentRow m={m} cards={spentCards} row={spentIn} />
      {fetcher !== undefined && <AtHome o={o} t={t!} fish={fetcher} stage={l.stage} card={phone ? { w: 78, h: 110 } : z.card} phone={phone} send={send} />}
      <MathToggle rect={l.math} phone={phone} />
      <Stones m={m} fall={fall} stage={l.stage} board={board} u={u} holes={sources.tokens.slice(purse.sources.length + laysRoom)} pool={l.sources} asked={pending !== null} onDone={(key) => send({ kind: "act", key })} />
      <AskLook settings={m.shell.settings} />
      <RingsCome settings={m.shell.settings} />
      <Asked card={card} board={board} stage={l.stage} u={u} phone={phone} settings={m.shell.settings} onBack={() => send({ kind: "local", msg: { t: "drop" } })} />
      {askOf !== null && askOf.back !== null && (
        <ActionButton actionKey={legalKey(KEY.spendBack)} control={CONTROL.spendBack} style={{ ...at(askOf.back), padding: 0, zIndex: "var(--z-live)" }}>
          BACK
        </ActionButton>
      )}

      {/* ---- the right column */}
      <Sources fall={purse} rect={l.sources} size={phone ? 16 : 28} laid={sources} room={laysRoom} then={after?.fall ?? null} next={board.playing ? 0 : board.mana.more} telling={m.shell.replayKind !== null} turn={enc.turn} pace={paceOf(m.shell.settings)} />
      <span onPointerDownCapture={presses.down} style={{ display: "contents" }}>{l.verdict !== null && (unmade !== null && (wins || sure) ? <Pencil rect={l.verdict} wins={wins} unmade={unmade} sure={sure} onClick={pressEnd} /> : saying !== null && <Verdict board={saying} rect={l.verdict} />)}</span>
      <UndoControl rect={l.undo} phone={phone} kept={m.local.kept ?? null} given={m.local.laid > 0 ? (hands.hand.filter((x) => x.uid === m.local.arms.at(-1)?.card).map(called)[0] ?? null) : null} />
      <div
        className="row"
        onPointerDownCapture={presses.down}
        onClickCapture={presses.click}
        style={{ position: "absolute", left: l.endTurn.x, top: l.endTurn.y, width: l.endTurn.w, height: l.endTurn.h }}
      >
        {done !== null ? (
          <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ width: "100%", height: "100%", fontSize: phone ? 16 : "var(--fs-xl)" }}>
            DONE
          </ActionButton>
        ) : (
          <EndTurnButton actionKey={end} first={end !== null || board.playing ? null : looking ? "Take one of the cards first." : (t?.end.why ?? null)} spend={end !== null && (end as string) === KEY.spendOpen} words={endName} phone={phone} board={saying} anyway={sure ? unmade!.line : null} />
        )}
      </div>
      {phone && sure && <Told x={l.endTurn.x} room={{ from: 0, end: l.endTurn.x + l.endTurn.w }} y={l.endTurn.y - saidTall(true) - 14} phone pace={paceOf(m.shell.settings)}>{unmade!.line}</Told>}

      {/* ---- the piles, the limit and the hand */}
      {piles}
      {phone && asks === null && (limitWas !== null || hands.hand.length >= fall.handLimit - 1) && limit({ position: "absolute", left: l.hand.x + l.hand.w - PHONE.tap, transform: `translateX(calc(${PHONE.tap}px - 100%))`, top: l.bandTop - PHONE.tap + 8, zIndex: 4, ...OUTLINED })}
      {card !== null && <WhileHeld card={card} />}
      <Sand backdrop={backdrop} phone={phone} stands={askew} cards={cards.map((c, i) => ({ uid: c.uid, out: outs[i]!, rest: askew ? riseOf(c.uid, phone) : 0 }))} />
      {!phone && <style>{ROW_SHEET}</style>}
      {phone ? <PhoneFaces w={laid[0]?.w ?? 0} /> : <style>{NARROW_PRICES}</style>}
      <Hand
        cards={cards}
        up={m.local.hand}
        onUp={(uid) => send({ kind: "local", msg: uid === null ? { t: "drop" } : { t: "hand", card: uid } })}
        onGive={give}
        row={l.hand}
        spots={spots}
        table={{ rect: l.stage, says: "the water", ...(idle ? { line: "Nothing would change now. Press the water to play it all the same." } : {}) }}
        places={placesOf({
          board, u, stage: l.stage, fall, held: card, given: m.local.arms.length, planning: t !== null && !looking, pool: l.sources,
          // Those whose tokens lie there now: while a play is told that takes one, the state it was made in still has it.
          sources: purse.sources.map((s, i) => ({ uid: s.card, name: sourceName(s.colours), rect: sources.tokens[i]! })),
          spent: spentCards.map((c, i) => ({ uid: c.uid, name: c.face.name, rect: spentAt(spentIn, i) })),
        })}
        ring={ringOf(card)}
        {...layerOf(card)}
        heldOver={heldOver(card, phone, armSlot(fall.ink.takes, u, 0).h * u.k)}
        // Her fish have the number keys.
        digits={false}
        {...(askOf === null || asks === null ? {} : { ask: asks, askAt: askOf.ask })}
        // 2026-12-23, from a film of a hand (232 of 335 faces stood at 11 px in a hand of seven): the picture gives its height
        // before the words go under 14, and all of it where they need it.
        least={wordsAt(laid[0])}
        wordsFirst
        {...(phone ? { ghost: PHONE_GHOST, draw: (c, s, on) => <Card face={c.face} w={s.w} h={s.h} zone={ZONE.hand} playable={on.playable} selected={on.up || on.picked} says={c.says} kindWord={false} brief tips={false} />, look: (c, on, close) => <PhoneLook card={c} view={viewOf(c.uid)} l={l} playable={on.playable} close={close} /> } : { look: raisedLook({ size: lifted, row: l.hand, stage: l.stage, backdrop, pace: paceOf(m.shell.settings) }) })}
      />
      <Dealt hand={l.hand} cards={cards.map((c) => c.uid)} card={{ w: laid[0]?.w ?? z.card.w, h: laid[0]?.h ?? z.card.h }} backdrop={backdrop} pace={paceOf(m.shell.settings)} />
      {t !== null && !looking && !spending && choice === null && card === null && row.length > 0 && armsOut(fall, m.local.arms.length) > 0 && (inkSeen || m.local.arms.length > 0) && <InkBeads phone={phone} hand={l.hand} cards={row.flatMap((h) => { const v = viewOf(h.uid); return v === null ? [] : [{ uid: h.uid, clouds: v.clouds }]; })} />}
      {/* What the play she holds would draw or look at. */}
      {after !== null && after.unknown.draws > 0 && last !== undefined && last.x + last.w <= l.hand.w + 1 && <Backs n={after.unknown.draws} face={cards[0]!.face} x={last.x + last.w + 8} hand={l.hand} card={{ w: last.w * BACK, h: last.h * BACK }} />}
      {/* What the turn will draw past the hand's limit, marked as many as go where she picks no more than she must. */}
      {next !== undefined && <Backs n={unseen} going={t!.spend!.extra - t!.spend!.marked.length - t!.spend!.short} face={faceOf(o.run.deck[0]!, -1)} x={next.x} room={next.w} hand={l.hand} card={{ w: next.w * BACK, h: next.h * BACK }} />}
      <Said l={l} u={u} b={board} phone={phone} width={box.size.w} />
    </div>
  );
}

/** A card still to come beside one of the hand. */
const BACK = 0.62;

/** The letter each place in the water is named by for a fish taken by its number; `g` again is the next strike. */
const PLACE_KEYS: Readonly<Record<string, OrderChoice["kind"]>> = { a: "s", w: "w", e: "e", g: "g" };

/**
 * The fight's keys. A fish by its number (1 to 6, in the order they joined), then its place by a letter: A attacks, W
 * waits, E eats, G guards, once for each strike in turn (the owner, 2026-12-21: three ways to give an order, one result);
 * R has it rise, at once; T is its Act, at once or, where that names something, with what it may name lit. With none
 * taken: E ends the turn, N turns MATH; M and D are the map's and her cards' on every page (corner.tsx).
 */
export const fightKeys: Views<Shape>["keys"] = (e, m, send) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  const key = e.key.toLowerCase();
  const t: TurnView | null = (m.obs as PgObs | null)?.turn ?? null;
  const fish = mechOf(m.obs)?.fall.followers ?? [];
  if (t !== null && /^[1-9]$/.test(key)) {
    const f = fish[Number(key) - 1];
    if (f !== undefined) send({ kind: "local", msg: { t: "pick", follower: m.local.pick === f.id ? null : f.id } });
    return true;
  }
  const kind = PLACE_KEYS[key];
  if (t !== null && m.local.pick !== null && kind !== undefined) {
    const next = orderByKey(t, m.local.pick, kind);
    if (next === null) return live.denies(m.local.pick, kind), true;
    // Put down first, so an UNDO of the order finds an empty hand.
    send({ kind: "local", msg: { t: "pick", follower: null } });
    // It is there already, as a guard is with one strike to guard: the engine takes no order twice.
    if (next !== KEY.order(m.local.pick, orderOf(t.draft, m.local.pick))) send({ kind: "act", key: next });
    return true;
  }
  if (t !== null && m.local.pick !== null && key === "r") {
    const up = riseKey(fish.find((x) => x.id === m.local.pick) ?? null);
    if (up === null) return live.denies(m.local.pick, "rise"), true;
    risesSaid("done");
    send({ kind: "local", msg: { t: "pick", follower: null } });
    send({ kind: "act", key: up });
    return true;
  }
  if (t !== null && m.local.pick !== null && key === "t") {
    const f = fish.find((x) => x.id === m.local.pick);
    // The water says why it cannot.
    if (f?.act?.can !== true) return live.act(m.local.pick), true;
    const act = actKey(f);
    send({ kind: "local", msg: act === null ? { t: "act", follower: f.id } : { t: "pick", follower: null } });
    if (act !== null) send({ kind: "act", key: act });
    return true;
  }
  if (key === "n") {
    live.setMath(!live.mathOn());
    return true;
  }
  if (key !== "e") return false;
  const end = endTurnKey(m.legal);
  if (end === null) return false;
  if (endsByKey(m, send)) send({ kind: "act", key: end });
  return true;
};

/**
 * The key that puts a fish in the place of `kind`: for a guard, the strike after the one it guards now, round and round.
 * One that does two things does the other alone once the letter of the one is pressed again, a guard's past the last
 * strike. Null where it may not go there.
 */
export function orderByKey(t: TurnView, follower: number, kind: OrderChoice["kind"]): ActionKey | null {
  const ways = (t.choices[follower] ?? []).filter((c) => c.order.kind === kind && c.key !== null && (kind === "g" || c.order.guards === undefined));
  const had = orderOf(t.draft, follower);
  const now = had.guards ?? null;
  const at = ways.findIndex((c) => c.order.guards === now);
  if (now !== null && had.kind !== "g") {
    if (kind === had.kind) return KEY.order(follower, { kind: "g", guards: now });
    if (kind === "g" && at === ways.length - 1) return KEY.order(follower, actOf(had));
  }
  const to = ways[kind === "g" ? (at + 1) % Math.max(1, ways.length) : 0];
  // One that can strike or eat and still guard does both, put where it does the second.
  return to === undefined ? null : KEY.order(follower, putAt(t, follower, to.order));
}
