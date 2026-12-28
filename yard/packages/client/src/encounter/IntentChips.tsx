// An enemy's intent as chips over its head (ui-v2 D1 to D5; audit 5.3 C1),
// in place of the speech bubble's sentence. The owner, 2026-12-04 (BRIEF
// 5.4): "Damage can be indicated by a symbol and then you can show if they're
// going to inflict a debuff", "a bullet symbol and then 2x10". Each chip is
// one part of the action in the order it runs: the weapon and the number that
// lands, "2×" small before it, the status it puts on you riding on it, the
// by-then mark when a status not yet shown changes the number, the door with
// faces for who comes in, dashed with 0 when the action would do nothing now
// (rule 155). Its words are a tooltip away (hover, long-press, focus), and the
// row's accessible name is the engine's own sentence. Once the screen is
// settled the chips are the plan's (plan.ts, core's endTurnPlan): with a spend
// staged, each move as it lands after the spend, and none for an enemy gone
// first or a case that closes first; while a replay runs, the intents it has
// presented. What stops a move stands at the end of its chips from the first
// moment it is shown (IntentView.stop): the slot a card goes in, or, for a move
// he makes only next turn, the same in grey, which takes the card now and stands filled then. A move on the case is shown a turn
// ahead, small and grey behind what he does now (`Ahead`). An enemy just in (rule 54) does nothing now, which is the pause,
// and his move for the turn after stands behind it as anybody's does, staged or not while he stands to make it. A row too
// wide for its stretch is drawn smaller, never over a face
// (layout/encounter.ts `chips`).

import type { Content, EnemyId, EnemyUid, IntentView, Statuses } from "@yard/core";
import type { HTMLAttributes, ReactNode } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import type { Rect } from "../shared/layout/screens.ts";
import { overlaps } from "../shared/layout/screens.ts";
import { EnemyFace } from "../shared/ui/Face.tsx";
import { StatusChip, Sym, SymChip } from "../shared/ui/Sym.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import { useTip } from "../shared/ui/Tip.tsx";
import { tapScale } from "../shared/ui/TapPad.tsx";
import { STATUS_SYMBOL } from "../shared/theme/symbols.ts";
import { along } from "./Along.tsx";
import type { Chip } from "./chips.ts";
import { HIDDEN_CHIP, countFirst, goesFirstChip, halfStops, intentChips, justInTip, nextTurnChips, passes, pinChip, waitsInLine } from "./chips.ts";
import type { Deed } from "./fx/fx.ts";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { stepsOf } from "./beats.ts";
import type { Aim } from "./targeting.ts";
import { raisedPlayOn } from "./targeting.ts";
import type { ScreenPlan } from "./plan.ts";
import type { ComingMove } from "./band.ts";
import { boardActor, firstOf, plannedIntent } from "./plan.ts";
import { patternTip } from "./Pattern.tsx";
import { AnswerSlot, BribeSlot, StopLater, Stopped, stoppedTip } from "./AnswerSlot.tsx";
import { SecondMove } from "./SecondMove.tsx";
import { answerFor, bribeFor, keepsHim } from "./answer.ts";
import { dragOf } from "./drag.ts";
import { AHEAD, payRect, THEN_W } from "./ways.ts";

/** The chips' gap in a row, at u = 1. */
const GAP = 6;
/** The smallest a row is drawn to fit its stretch: a move's number is 12 px high then on a phone. The first man's one line stops at `SPILLS`: past that it runs out over the clear stage before him. */
const MIN_FIT = 0.45;
export const SPILLS = 0.6;
/** What stays clear in a stretch beside a row of chips with a tail, at u = 1, so that it is not read as one with the next man's; where one line leaves less, they stand in two. */
const APART = 24;

/** A row as it is measured at its full size: what he does now, what follows it (the slot of what stops him, his other move, the turn after), how high it is in one line, and how high the two stand over one another. `loose`: nothing follows, and the tail is the last of what he does now. */
export type RowSize = { readonly own: number; readonly tail: number; readonly line: number; readonly high: number; readonly loose?: boolean };

/** Under this share of its size in one line, what he does now stands in two. Regression (seen on a phone, 2026-12-24): with six men at the Women at the Gate the gunman's 3x7 and his Grit stood side by side at half their size, over a place with room for two. */
const WRAPS = 0.75;

/**
 * How a row of chips goes into its stretch of the lane: in one line where that leaves `apart` clear, else the way it is
 * drawn largest: its tail in a line of its own over his chips, or all in one line, under whatever hangs over the stretch
 * (`lids`: the case's file, the buttons, what a phone says the case pays) or right of it, but no smaller than `spills`. `from`: where the stretch it was
 * given begins. It is no wider than that, so nobody's row lies on the next man's. Regressions (2026-12-24): at Dutch
 * Albrecht's Funeral four men's rows ran into one another, 3x1 in letters 11 px high; on a phone, with five men at Lindauer's,
 * the box that stops the Doorway lay under the next man's 17, and a finger there read his blow; at The Midnight Reading the
 * Lamplighter's stood half under the corner's buttons.
 */
export function rowFit(row: RowSize, gap: number, slot: { readonly x: number; readonly w: number; readonly foot: number }, apart: number, lids: readonly Rect[] = [], spills = 0): { readonly lines: 1 | 2; readonly natural: number; readonly k: number; readonly from: number } {
  const { own, tail } = row, end = slot.x + slot.w;
  const one = tail > 0 ? own + gap + tail : own;
  const over = lids.filter((r) => r.x < end && r.x + r.w > slot.x && r.y < slot.foot);
  const way = (lines: 1 | 2, from: number) => {
    const natural = Math.max(1, lines === 1 ? one : Math.max(own, tail));
    const lid = Math.max(-Infinity, ...over.filter((r) => r.x + r.w > from).map((r) => r.y + r.h));
    return { lines, natural, k: Math.max(lines === 1 && from === slot.x ? spills : 0, Math.min(1, (end - from) / natural, (slot.foot - lid) / (lines === 1 ? row.line : row.high))), from };
  };
  const froms = [slot.x, ...over.map((r) => r.x + r.w + gap).filter((x) => x < end)];
  const single = froms.map((x) => way(1, x)), double = tail === 0 ? [] : froms.map((x) => way(2, x));
  const best = (row.loose === true ? single.some((x) => x.k >= WRAPS) : one + apart <= slot.w && single[0]!.k === 1) ? single : [...double, ...single];
  const { k, ...how } = best.reduce((a, b) => (b.k > a.k + 1e-6 ? b : a));
  return { ...how, k: Math.max(MIN_FIT, k) };
}

/** A row where it stands: the stretch it was given, over the man or beside his head, its lines, its scale, its left edge in the stretch and its width as drawn. */
export type RowPlace = { readonly slot: ChipSlot; readonly lines: 1 | 2; readonly k: number; readonly left: number; readonly w: number };

/**
 * Where a row stands in its stretch: centred over `slot.over`, against the stretch's edge, or past it (`first`: the first
 * man's, too long even at its smallest, runs out over the clear stage before him, not under the next man's). A big head's
 * stands over the head, unless `lids` make it smaller there than it would be beside it, and nobody else's stretch
 * (`others`) lies there. Asked anew each time. Regression (seen on a phone, 2026-12-24): at Lindauer's the Doorway's stood
 * beside her head for the file's sake, at under half its size and on the next man's 26, with her own place free.
 */
function placeRow(row: RowSize, gap: number, slot: ChipSlot, apart: number, lids: readonly Rect[], first: boolean, others: readonly ChipSlot[]): RowPlace {
  const at = (s: ChipSlot, under: readonly Rect[]): RowPlace => {
    const { lines, natural, k, from } = rowFit(row, gap, s, apart, under, first ? SPILLS : 0);
    const w = natural * k;
    return { slot: s, lines, k, left: s.align === "end" || (w > s.w && first) ? s.w - w : s.align === "start" ? from - s.x : Math.max(from - s.x, Math.min(s.w - w, s.over - s.x - w / 2)), w };
  };
  const over = at(slot, lids);
  if (slot.beside === undefined || over.k >= at(slot, []).k) return over;
  const aside = at(slot.beside, lids);
  const free = aside.w <= slot.beside.w + 0.5 && !others.some((o) => o.x < aside.slot.x + aside.left + aside.w && aside.slot.x + aside.left < o.x + o.w);
  return free && aside.k > over.k ? aside : over;
}

/** The intent an enemy shows now: the one the replay has presented, else the newest observation's. */
function shownIntent(m: EncounterModel, uid: number, presented: ReadonlyMap<string, IntentView | null>): IntentView | null {
  const key = `e${uid}`;
  if (presented.has(key)) return presented.get(key)!;
  return m.enc.enemies.find((x) => x.uid === uid)?.intent ?? null;
}

/**
 * What an enemy's row draws: the plan's move once settled, else the presented one; the statuses its arithmetic reads;
 * and whether he is just in (rule 54), so the move is the turn after's.
 */
function rowIntent(m: EncounterModel, uid: number, plan: ScreenPlan | null, presented: ReadonlyMap<string, IntentView | null>): { readonly intent: IntentView | null; readonly next: IntentView | null; readonly statuses: Statuses | null; readonly acts: boolean; readonly justIn: boolean } {
  const actor = plan === null ? null : boardActor(plan.plan, uid);
  const enemy = m.enc.enemies.find((x) => x.uid === uid);
  const statuses = m.pv.enemies.find((e) => e.uid === uid)?.statuses ?? enemy?.statuses ?? null;
  if (plan === null || actor === null) {
    const intent = shownIntent(m, uid, presented);
    // While a replay runs the move after the one it shows is known only where that is the newest observation's too.
    return { intent, next: intent !== null && intent.action === enemy?.intent?.action ? (enemy.next ?? null) : null, statuses, acts: true, justIn: enemy?.justIn ?? false };
  }
  const intent = plannedIntent(plan, actor);
  // Gone, or the case closed, before the turn after: he does nothing then either, and wears the pause without the mark.
  return { intent, next: actor.next ?? null, statuses: actor.statuses ?? statuses, acts: !plan.staged || actor.acts, justIn: actor.justIn && (intent?.nothing ?? null) === null };
}

/**
 * A move with what stops it this turn: what he takes now, though your pitch makes another move of his. Regression (played,
 * 2026-12-23): with the Other Mr. Sloane's signature filled, the tab at the drawer asked for a key and he took a book.
 */
function takenNow(move: IntentView, stop: IntentView["stop"]): IntentView {
  const { stop: _, ...rest } = move;
  return stop === undefined ? rest : { ...rest, stop };
}

/** What everybody in the room will do: as this turn ends, or (`later`) in the turn after, where he shows that already and is not stopped yet; nothing while intents are hidden. `held`: whose move, and which, a card in the air would stop. */
export const comingMoves = (m: EncounterModel, plan: ScreenPlan | null, presented: ReadonlyMap<string, IntentView | null>, held: { readonly uid: number; readonly later: boolean } | null = null): ComingMove[] =>
  m.enc.intentsHidden ? [] : m.enc.enemies.flatMap((e): ComingMove[] => {
    const r = rowIntent(m, e.uid, plan, presented);
    const by = m.enemyName(e.uid);
    const now = r.intent === null || r.justIn ? r.intent : takenNow(r.intent, e.intent?.stop);
    const goes = (move: IntentView | null, later: boolean): ComingMove[] => (move === null || move.answered === true || (held?.uid === e.uid && held.later === later) ? [] : [{ intent: move, by, later }]);
    return [...goes(now, r.justIn), ...goes(r.next, true)];
  }).concat((m.enc.scene.tell?.arrivals ?? []).flatMap((a) => (a.first === undefined ? [] : [{ intent: a.first, by: a.name, later: true }])));

/** What somebody does the turn after, behind what he does in this one: smaller, in grey, after the arrow that says next turn. */
function Next(props: { readonly u: number; readonly children: ReactNode }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 * props.u, marginLeft: 2 * props.u }}>
      <Then size={THEN_W * props.u} />
      {props.children}
    </span>
  );
}

/** The arrow that says what comes then: before the grey chips of a man's next turn, whether he acts now or sits this one out, and between a chip and what comes of it (`Chip.follows`). */
function Then(props: { readonly size: number }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", color: "var(--paper)", filter: "drop-shadow(0 0 2px var(--ink)) drop-shadow(0 0 1px var(--ink))" }}>
      <Sym name="chevron" size={props.size} />
    </span>
  );
}

/** A chip of a move he is stopped from: its words are the filled slot's (AnswerSlot.tsx `Stopped`), not what it would have done (a player, 2026-12-24). The pause of one who would have done nothing stands: struck, it said he would. */
const strike = (who: string, later: boolean) => (c: Chip): Chip => ({ ...c, ...(c.sym === "hesitate" ? {} : { family: "none" as const, nothing: true }), tip: stoppedTip(who, later) });

/** What stops the move he shows for the turn after: the slot it goes in now, the same filled once he has it, or for one who is not here yet, what it will be. */
function Later(props: { readonly m: EncounterModel; readonly uid: number | null; readonly move: IntentView; readonly u: number; readonly reduced: boolean }) {
  const { m, uid, move, u, reduced } = props;
  if (uid !== null && move.answered === true && move.stop !== undefined) return <Stopped stop={move.stop} who={m.enemyName(uid)} u={u} reduced={reduced} />;
  if (uid !== null && answerFor(m, uid, true) !== null) return <AnswerSlot m={m} uid={uid} later u={u} reduced={reduced} />;
  return move.stop === undefined ? null : <StopLater stop={move.stop} uid={uid} u={u} reduced={reduced} />;
}

/** The move a man on the case makes next turn, behind what he does now or behind the door he comes in by (`uid` null: he is not here yet): its chips in grey, and the slot of what stops him. On a phone whoever is at the door has only the last of these: his chips ran over the case's steps. */
export function Ahead(props: { readonly m: EncounterModel; readonly uid: number | null; readonly next: IntentView; readonly ctx: Parameters<typeof intentChips>[1]; readonly reduced: boolean }) {
  const { m, uid, next } = props;
  const u = m.layout.u * AHEAD;
  const store = useStore();
  const drag = dragOf(store);
  const dragged = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const struck = next.answered === true || (dragged?.zone === "ahead" && dragged.target === uid);
  return (
    <span data-ahead-of={uid ?? undefined} data-ahead={next.action} role="group" aria-label={`Next turn: ${countFirst(next.text)}`} style={{ display: "inline-flex" }}>
      <Next u={u}>
      {!(uid === null && m.layout.phone === true) && nextTurnChips(intentChips(next, props.ctx)).map(struck ? strike(uid === null ? "" : m.enemyName(uid), true) : (c) => c).map((c, i) => (
        <IntentChip key={i} chip={c} u={u} m={m} reduced={props.reduced} later presses />
      ))}
      <Later m={m} uid={uid} move={next} u={u} reduced={props.reduced} />
      </Next>
    </span>
  );
}

/** Whether his room says when his turn comes (core `PatternDef.ruled`), and he has a move for it: whoever stands in line on the stairs wears the pause, one of the five or a man who came along. */
function keptWaiting(content: Content, enemy: EnemyId): boolean {
  const pattern = content.enemies[enemy]?.pattern;
  return pattern?.ruled === true && pattern.actions.some((a) => a.effect.length > 0);
}

export function IntentRow(props: { readonly m: EncounterModel; readonly aim: Aim; readonly uid: number; readonly slot: ChipSlot; readonly plan: ScreenPlan | null; /** What the card held out would have him worth to the case. */ readonly pin: number | undefined; readonly reduced: boolean }) {
  const snap = useSnap();
  const store = useStore();
  const { m, uid, slot } = props;
  const fx = fxOf(store);
  const became = (): Deed | null => fx.deed(uid);
  const deed = useSyncExternalStore(fx.subscribe, became, became);
  const { intent, next, statuses, acts, justIn } = rowIntent(m, uid, props.plan, snap.intents);
  const drag = dragOf(store);
  const dragged = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  // The card over him would stop him: his move is struck out while it hangs there.
  const stopped = (dragged?.zone === (justIn ? "ahead" : "answer") && dragged.target === uid && keepsHim(m, uid, justIn, dragged.uid)) || (justIn && intent?.answered === true);
  const steps = stepsOf(m.enc.beats);
  const ctx = { actor: statuses, you: m.pv.statuses, meter: m.enc.meter, steps, inLine: waitsInLine(m.enc, uid), half: halfStops(m.enc, uid) };
  // Each chip's tooltip shows the enemy's pattern under its words (Pattern.tsx; the owner's late notes, 2026-12-06,
  // item 10). Hidden intents (V34f) hide what it does now, not its pattern, which the wiki prints: no move is ringed.
  const pattern = store.currentSession()?.pattern({ of: "enemy", uid: uid as EnemyUid }) ?? null;
  const extra = patternTip(pattern, m.enc.intentsHidden ? null : (intent?.action ?? null), Math.min(1, m.layout.u) * 0.8, ctx);
  // One whose move only passes the time has none in the plan (core forecast.ts `shown`): the pause, but over nobody who has
  // no other move (a sleeper), and over nobody whose move the page may not show. In a replay a row with none is a deed done.
  const him = m.enc.enemies.find((x) => x.uid === uid);
  const idles = props.plan !== null && intent === null && him !== undefined && him.intentHidden !== true && pattern !== null && ([...pattern.opener, ...pattern.then.moves].some((x) => x.parts.length > 0) || keptWaiting(store.game.content, him.enemy));
  const pinned = props.pin ?? him?.pinned;
  const moves: readonly Chip[] = (m.enc.intentsHidden ? (acts ? [HIDDEN_CHIP] : []) : intent !== null ? intentChips(intent, ctx) : idles ? [passes(null, ctx.inLine)] : []).map(stopped ? strike(m.enemyName(uid), justIn) : (c) => c).map((c) => ({ ...c, tip: { ...c.tip, extra } }));
  const nth = props.plan === null ? 0 : firstOf(props.plan.plan).indexOf(uid) + 1;
  const chips = [...(nth === 0 ? [] : [goesFirstChip(nth)]), ...(pinned === undefined ? [] : [pinChip(pinned, props.pin !== undefined)]), ...moves];
  const ahead = m.enc.intentsHidden || justIn ? null : next;
  if (chips.length === 0 && ahead === null) return null;
  const stops = !justIn && acts && answerFor(m, uid) !== null ? <AnswerSlot m={m} uid={uid} reduced={props.reduced} /> : justIn && intent?.stop !== undefined ? <Later m={m} uid={uid} move={intent} u={m.layout.u * AHEAD} reduced={props.reduced} /> : intent?.second !== undefined && acts ? <SecondMove m={m} uid={uid} second={intent.second} ctx={ctx} reduced={props.reduced} /> : null;
  const bribe = !justIn && acts && bribeFor(m, uid) !== null ? <BribeSlot m={m} uid={uid} reduced={props.reduced} /> : null;
  const aimed = props.aim.keys.has(uid);
  const aimKey = props.aim.keys.get(uid) ?? raisedPlayOn(m, snap, uid) ?? undefined;
  const who = m.enemyName(uid);
  const said = m.enc.intentsHidden ? (justIn ? `${who} is just in and waits; intent hidden` : "Intent hidden") : justIn ? `${who} is just in and waits; next turn: ${intent?.text ?? "nothing"}` : `${who} intends: ${intent?.text ?? "nothing"}`;
  return (
    <ChipRow
      m={m}
      chips={chips}
      slot={slot}
      reduced={props.reduced}
      justIn={justIn}
      stopped={stopped}
      row={{
        "data-intent-of": uid,
        ...along(uid),
        "data-deed": deed ?? undefined,
        "data-nothing": intent?.nothing ?? undefined,
        "data-pinned": pinned,
        "aria-label": said,
        // While aiming, or with a card raised, pressing a chip plays on its enemy; aiming, pointing at it moves the aim (SPEC §6.2); the plate is the
        // one button with the key. Otherwise a press opens its panel, as its plate's does.
        onPointerEnter: () => aimed && store.setAimAt(uid),
        onClick: () => (aimKey !== undefined ? store.press(aimKey) : store.inspect({ kind: "enemy", uid })),
      }}
      cursor={aimKey !== undefined ? "crosshair" : "pointer"}
      acts={aimKey !== undefined}
      tail={stops === null && bribe === null && ahead === null ? undefined : <>{stops}{bribe}{ahead !== null && <Ahead m={m} uid={uid} next={ahead} ctx={ctx} reduced={props.reduced} />}</>}
      tailKey={`${stops === null ? "" : "slot"}${bribe === null ? "" : "bribe"}${ahead === null ? "" : ahead.action}`}
    />
  );
}

/** What a row of chips carries besides its chips: its data attributes, accessible name and handlers. */
type RowProps = { readonly "aria-label": string; readonly [data: `data-${string}`]: string | number | undefined } & Pick<HTMLAttributes<HTMLDivElement>, "onPointerEnter" | "onClick">;

/** The case band's panel and its on-fill tabs, in the layout's pixels: where a big head's chips may not stand over it, nor a row's second line. */
function bandRects(el: HTMLElement, css = "[data-band], [data-band] .enc-tab"): Rect[] {
  const stage = el.offsetParent;
  if (!(stage instanceof HTMLElement) || stage.offsetWidth === 0) return [];
  const at = stage.getBoundingClientRect(), k = at.width / stage.offsetWidth;
  return [...document.querySelectorAll(css)].map((e) => e.getBoundingClientRect()).map((r) => ({ x: (r.left - at.left) / k, y: (r.top - at.top) / k, w: r.width / k, h: r.height / k }));
}

/**
 * A row of chips standing on its slot's foot: at its natural width, centred over `slot.over` or against the slot's
 * edge, and drawn smaller (down to `MIN_FIT`) when its stretch is narrower, never taller (`placeRow`).
 *
 * `justIn` (rule 54; BRIEF 5.8: those who come in "should not attack right away"): the row is the move of one who sits
 * the coming enemy turn out, so it leads with the pause, each chip stands behind it as the turn after's and says so,
 * and the heart tag leaves it out (core's plan). Regression (trunk check A, 2026-12-07, defect 1): his chips were drawn
 * as this turn's hit, unmarked, beside a tag that left them out.
 */
export function ChipRow(props: { readonly m: EncounterModel; readonly chips: readonly Chip[]; readonly slot: ChipSlot; readonly reduced: boolean; readonly row: RowProps; readonly cursor?: string | undefined; readonly justIn?: boolean | undefined; /** Of one just in: his next move is stopped already, and its chips say by what. */ readonly stopped?: boolean; readonly acts?: boolean | undefined; readonly tail?: ReactNode; /** What the tail is, so that the row is measured again when it changes. */ readonly tailKey?: string; /** Of somebody who is not here yet: under the case's file and the rule's slip, which are read first. */ readonly door?: boolean }) {
  const { m } = props;
  const justIn = props.justIn === true;
  // What he does this turn and what he does the turn after: of one just in only what is nothing he does (`stays`) is this turn's.
  const chips = justIn ? props.chips.filter((c) => c.stays === true) : props.chips;
  const after = justIn ? props.chips.filter((c) => c.stays !== true) : [];
  const u = m.layout.u;
  const row = useRef<HTMLDivElement>(null);
  // A face that loads after the row was measured (fonts.ts) measures it again: the row's width is its words'.
  const fonts = useFontsIn();
  const key = `${justIn ? "just-in|" : ""}${props.tail === undefined ? "" : `tail${props.tailKey ?? ""}|`}${props.chips.map((c) => `${c.sym}${c.times ?? ""}:${c.n ?? ""}:${c.riders.length}:${c.faces.length}`).join("|")}@${props.slot.x},${props.slot.w},${props.slot.foot},${u}|${fonts}`;
  const [fit, setFit] = useState<(RowPlace & { readonly key: string }) | null>(null);
  const own = useRef<HTMLSpanElement>(null), behind = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = row.current;
    if (el === null) return;
    const mine = own.current, tail = behind.current;
    const gap = GAP * u, high = mine?.offsetHeight ?? 0, over = tail?.offsetHeight ?? 0;
    const size = { own: mine?.offsetWidth ?? el.offsetWidth, tail: tail?.offsetWidth ?? 0, line: Math.max(high, over), high: high + gap + over, loose: props.tail === undefined && after.length === 0 };
    // A row at a door is placed by its one line's height (ways.ts), whatever follows in it.
    const pays = payRect(m);
    // Nor does the second line of a row that has room in one lie on the rule's slip over it (Says.tsx, which keeps off the first).
    const says = bandRects(el, '[data-region="says"][data-out]').filter((r) => r.y + r.h <= props.slot.foot - size.line);
    const now = placeRow(props.door === true && size.tail > 0 ? { ...size, own: size.own + gap + size.tail, tail: 0 } : size, gap, props.slot, APART * u, [...bandRects(el), ...says, m.layout.runBar, ...(pays === null ? [] : [pays])], m.layout.chips[0]?.x === props.slot.x, m.layout.chips.filter((c) => c.over !== props.slot.over));
    if (fit === null || fit.key !== key || fit.lines !== now.lines || fit.slot.x !== now.slot.x || fit.slot.foot !== now.slot.foot || Math.abs(fit.left - now.left) > 0.5 || Math.abs(fit.k - now.k) > 0.001) setFit({ ...now, key });
  });
  const placed = fit !== null && fit.key === key;
  const slot = placed ? fit.slot : props.slot;
  const presses = props.row.onClick !== undefined;
  const drawn = (c: Chip, i: number) => {
    const chip = <IntentChip key={i} chip={c} u={u} m={m} reduced={props.reduced} acts={props.acts} presses={presses} />;
    return c.follows !== true ? chip : <Next key={i} u={u}>{chip}</Next>;
  };
  // The last of several is what goes over the others where they are too many for one line.
  const first = props.tail === undefined && !justIn && props.door !== true && chips.length > 1 ? chips.length - 1 : chips.length;
  const tail = after.length === 0 ? props.tail : (
    <Next u={u * AHEAD}>
      {(props.stopped !== true ? nextTurnChips(after) : after).map((c, i) => (
        <IntentChip key={i} chip={c} u={u * AHEAD} m={m} reduced={props.reduced} later acts={props.acts} presses={presses} />
      ))}
      {props.tail}
    </Next>
  );
  return (
    <div
      ref={row}
      role="group"
      {...props.row}
      data-just-in={justIn ? "true" : undefined}
      style={{
        position: "absolute",
        left: slot.x + (placed ? fit.left : 0),
        bottom: m.layout.backdrop.h - slot.foot,
        // Its natural width wherever it stands, so the fit measures the row and not the room left of the screen's edge.
        width: "max-content",
        display: "flex",
        // What he does now stands over what follows it. Regression (a newcomer on a phone, 2026-12-25): over a man who was Shaken the next
        // turn's blow stood first, and was read so.
        ...(placed && fit.lines === 2 ? { flexDirection: tail === undefined ? "column-reverse" : "column", alignItems: slot.align === "end" ? "flex-end" : slot.align === "start" ? "flex-start" : "center" } : { alignItems: "flex-end" }),
        gap: GAP * u,
        transform: placed && fit.k < 1 ? `scale(${fit.k})` : undefined,
        ...(placed ? tapScale(fit.k) : {}),
        transformOrigin: placed && fit.k < 1 ? "0 100%" : "50% 100%",
        // Unset once it is placed, and never "visible": that would show it in a layer that has left (styles.ts, `[data-ends]`).
        visibility: placed ? undefined : "hidden",
        // One with a box to press in it over the next man's, whose chips are pressed a little beside themselves too (TapPad.tsx).
        // Whom the card held out calls in lies over the men's signs, where there is no room beside them: it is what one weighs then. Regression
        // (a player by thumb, 2026-12-28): at Mayor Hale's the two gunmen's faces were under a man's +1, and he never knew who would come.
        zIndex: props.row["data-called"] !== undefined ? "calc(var(--z-live) + 2)" : props.door === true ? "var(--comes-z, 1)" : props.tail === undefined ? "var(--z-live)" : "calc(var(--z-live) + 1)",
        cursor: props.cursor,
      }}
    >
      <span ref={own} style={{ display: "inline-flex", alignItems: "flex-end", gap: GAP * u }}>
        {chips.slice(0, first).map(drawn)}
        {justIn && <JustInMark u={u} when={props.door === true ? "comes" : m.enc.turn <= 1 ? "first" : "in"} reduced={props.reduced} presses={presses} />}
      </span>
      {(tail !== undefined || first < chips.length) && <span ref={behind} style={{ display: "inline-flex", alignItems: "flex-end", gap: GAP * u }}>{tail ?? chips.slice(first).map((c, i) => drawn(c, first + i))}</span>}
    </div>
  );
}

/** Rule 54's mark in a just-in row: the pause of whoever does nothing this turn, as large as any blow of this turn, so the heart's number and the man's say one thing. */
function JustInMark(props: { readonly u: number; readonly when: Parameters<typeof justInTip>[0]; readonly reduced: boolean; readonly presses: boolean }) {
  const words = justInTip(props.when);
  const tip = useTip(words, { reduced: props.reduced, holderClicks: props.presses });
  return <SymChip family="none" sym="hesitate" label={`${words.title}. ${words.line}`} scale={props.u} attrs={{ ...tip, "data-just-in-mark": "true" }} />;
}

/** One chip: its glyph, number, faces and riders, with its tooltip on hover, focus and long-press. `later`: the turn after's (rule 54); `presses`: its row opens a panel on a click. */
export function IntentChip(props: { readonly chip: Chip; readonly u: number; readonly m: Pick<EncounterModel, "act" | "comesAs">; readonly reduced: boolean; readonly later?: boolean; readonly acts?: boolean | undefined; readonly presses?: boolean }) {
  const { chip: c, u } = props;
  // While aiming, a finger's tap on a chip plays on its enemy, as its row's click does; its words open on a hold.
  const tip = useTip(c.tip, { reduced: props.reduced, holderClicks: props.presses === true, ...(props.acts === true ? { acts: true } : {}) });
  // Who comes in is shown by the face he will come in with.
  const comes = c.sym === "arrive" || c.sym === "again" || c.sym === "rises";
  const said = `${c.sym} ${c.times ?? ""} ${c.n ?? ""}`;
  const [shows, setShows] = useState({ said, sym: c.sym, changed: 0 });
  if (shows.said !== said) setShows({ said, sym: c.sym, changed: shows.sym === c.sym ? shows.changed + 1 : 0 });
  const label = `${c.tip.title}. ${c.tip.line}${c.tip.math != null ? ` ${c.tip.math}` : ""}`;
  return (
    <SymChip
      family={c.family}
      sym={c.sym}
      n={c.n}
      times={c.times}
      label={label}
      scale={u}
      later={props.later === true}
      mark={c.byThen === null ? null : { sym: STATUS_SYMBOL[c.byThen.status], n: c.byThen.stacks }}
      struck={c.nothing}
      faces={
        c.faces.length === 0 ? undefined : (
          <span style={{ display: "inline-flex", marginRight: 2 * u }}>
            {c.faces.map((f, k) => (
              <EnemyFace key={f} enemy={comes ? props.m.comesAs(f) : f} act={props.m.act} size={30 * u} style={k > 0 ? { marginLeft: -8 * u } : {}} />
            ))}
          </span>
        )
      }
      attrs={{
        ...tip,
        "data-chip-sym": c.sym,
        "data-ticks": shows.changed === 0 ? undefined : shows.changed % 2 === 1 ? "odd" : "even",
        "data-chip-n": c.n ?? undefined,
        "data-chip-now": c.now === true ? "true" : undefined,
        "data-chip-hit": c.hit?.perHit,
        "data-chip-hits": c.hit?.hits,
        "data-chip-later": props.later === true ? "true" : undefined,
      }}
    >
      {c.takes?.map((s) => (
        <span key={s} data-takes={s} style={{ marginLeft: 3 * u, display: "inline-flex" }}>
          <Sym name={s} size={22 * u} />
        </span>
      ))}
      {c.riders.map((r) => (
        <span key={r.status} data-rider={r.status} style={{ marginLeft: 4 * u, display: "inline-flex" }}>
          <StatusChip sym={STATUS_SYMBOL[r.status]} n={r.stacks} kind="hurt" label={`${r.stacks} ${r.status} on you`} scale={u * 1.15} />
        </span>
      ))}
    </SymChip>
  );
}
