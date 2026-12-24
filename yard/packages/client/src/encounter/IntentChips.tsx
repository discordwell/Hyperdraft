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
// ahead, small and grey behind what he does now (`Ahead`). An enemy just in (rule 54) shows his move for the turn after,
// staged or not while he stands to make it, behind the just-in mark. A row too
// wide for its stretch is drawn smaller, never over a face
// (layout/encounter.ts `chips`).

import type { EnemyUid, IntentView, Statuses } from "@yard/core";
import type { HTMLAttributes, ReactNode } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { EnemyFace } from "../shared/ui/Face.tsx";
import { StatusChip, Sym, SymChip } from "../shared/ui/Sym.tsx";
import { useFontsIn } from "../shared/ui/fonts.ts";
import type { TipWords } from "../shared/ui/Tip.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { tapScale } from "../shared/ui/TapPad.tsx";
import { STATUS_SYMBOL } from "../shared/theme/symbols.ts";
import { along } from "./Along.tsx";
import type { Chip } from "./chips.ts";
import { HIDDEN_CHIP, JUST_IN_TIP, intentChips, nextTurnChips, passes } from "./chips.ts";
import type { Deed } from "./fx/fx.ts";
import { fxOf } from "./fx/fx.ts";
import type { EncounterModel } from "./model.ts";
import { stepsOf } from "./beats.ts";
import type { Aim } from "./targeting.ts";
import { raisedPlayOn } from "./targeting.ts";
import type { ScreenPlan } from "./plan.ts";
import type { ComingMove } from "./band.ts";
import { boardActor, plannedIntent } from "./plan.ts";
import { patternTip } from "./Pattern.tsx";
import { AnswerSlot, StopLater, Stopped, stoppedTip } from "./AnswerSlot.tsx";
import { SecondMove } from "./SecondMove.tsx";
import { answerFor } from "./answer.ts";
import { dragOf } from "./drag.ts";
import { AHEAD } from "./ways.ts";

/** The chips' gap in a row, and the smallest a row is drawn to fit its stretch, at u = 1. */
const GAP = 6;
const MIN_FIT = 0.6;
/** What stays clear in a stretch beside a row of chips with a tail, at u = 1, so that it is not read as one with the next man's; where one line leaves less, they stand in two. */
const APART = 24;

/**
 * How a row of chips goes into a stretch `w` wide: what he does now `own` wide, and what follows it (the slot of what
 * stops him, his other move, the turn after) `tail` wide. In one line where that leaves `apart` clear, else with the
 * tail in a line of its own over his chips, and only then smaller. `high`: how wide a second line may be, null for none. Regression (a reader, 2026-12-24): at Dutch
 * Albrecht's Funeral four men's rows ran into one another, 3x1 in letters 11 px high.
 */
export function rowFit(own: number, tail: number, gap: number, w: number, apart: number, high: number | null = w): { readonly lines: 1 | 2; readonly natural: number; readonly k: number } {
  const at = (natural: number) => Math.max(MIN_FIT, Math.min(1, w / Math.max(1, natural)));
  const one = tail > 0 ? own + gap + tail : own;
  const two = Math.max(own, tail);
  if (tail === 0 || one + apart <= w || high === null || (high < w && high / two < at(one))) return { lines: 1, natural: one, k: at(one) };
  return { lines: 2, natural: two, k: high < w ? Math.min(1, high / two) : at(two) };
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
  return { intent: plannedIntent(plan, actor), next: actor.next ?? null, statuses: actor.statuses ?? statuses, acts: !plan.staged || actor.acts, justIn: actor.justIn };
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

/** The arrow that says next turn: before the grey chips of what he does then, whether he acts now or sits this turn out. */
function Then(props: { readonly size: number }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", color: "var(--paper)", filter: "drop-shadow(0 0 2px var(--ink)) drop-shadow(0 0 1px var(--ink))" }}>
      <Sym name="chevron" size={props.size} />
    </span>
  );
}

/** A chip of a move he is stopped from: its words are the filled slot's (AnswerSlot.tsx `Stopped`), not what it would have done (a player, 2026-12-24). */
const strike = (who: string, later: boolean) => (c: Chip): Chip => ({ ...c, family: "none", nothing: true, tip: stoppedTip(who, later) });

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
    <span data-ahead-of={uid ?? undefined} data-ahead={next.action} role="group" aria-label={`Next turn: ${next.text}`} style={{ display: "inline-flex", alignItems: "center", gap: 3 * u, marginLeft: 2 * u }}>
      <Then size={18 * u} />
      {!(uid === null && m.layout.phone === true) && nextTurnChips(intentChips(next, props.ctx)).map(struck ? strike(uid === null ? "" : m.enemyName(uid), true) : (c) => c).map((c, i) => (
        <IntentChip key={i} chip={c} u={u} act={m.act} reduced={props.reduced} later presses />
      ))}
      <Later m={m} uid={uid} move={next} u={u} reduced={props.reduced} />
    </span>
  );
}

export function IntentRow(props: { readonly m: EncounterModel; readonly aim: Aim; readonly uid: number; readonly slot: ChipSlot; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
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
  const stopped = (dragged?.zone === (justIn ? "ahead" : "answer") && dragged.target === uid) || (justIn && intent?.answered === true);
  const steps = stepsOf(m.enc.beats);
  const ctx = { actor: statuses, you: m.pv.statuses, meter: m.enc.meter, steps };
  // Each chip's tooltip shows the enemy's pattern under its words (Pattern.tsx; the owner's late notes, 2026-12-06,
  // item 10). Hidden intents (V34f) hide what it does now, not its pattern, which the wiki prints: no move is ringed.
  const pattern = store.currentSession()?.pattern({ of: "enemy", uid: uid as EnemyUid }) ?? null;
  const extra = patternTip(pattern, m.enc.intentsHidden ? null : (intent?.action ?? null), Math.min(1, m.layout.u) * 0.8, ctx);
  // One whose move only passes the time has none in the plan (core forecast.ts `shown`): the pause, but over nobody who has
  // no other move (a sleeper; a mannequin, whom his room walks), and over nobody whose move the page may not show. In a
  // replay a row with none is a deed done.
  const idles = props.plan !== null && intent === null && m.enc.enemies.find((x) => x.uid === uid)?.intentHidden !== true && pattern !== null && [...pattern.opener, ...pattern.then.moves].some((x) => x.parts.length > 0);
  const chips: readonly Chip[] = (m.enc.intentsHidden ? (acts ? [HIDDEN_CHIP] : []) : intent !== null ? intentChips(intent, ctx) : idles ? [passes(null)] : []).map(stopped ? strike(m.enemyName(uid), justIn) : (c) => c).map((c) => ({ ...c, tip: { ...c.tip, extra } }));
  const ahead = m.enc.intentsHidden || justIn ? null : next;
  if (chips.length === 0 && ahead === null) return null;
  const stops = !justIn && acts && answerFor(m, uid) !== null ? <AnswerSlot m={m} uid={uid} reduced={props.reduced} /> : justIn && intent?.stop !== undefined ? <Later m={m} uid={uid} move={intent} u={m.layout.u} reduced={props.reduced} /> : intent?.second !== undefined && acts ? <SecondMove m={m} uid={uid} second={intent.second} ctx={ctx} reduced={props.reduced} /> : null;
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
      stopped={stopped ? stoppedTip(who, justIn) : undefined}
      row={{
        "data-intent-of": uid,
        ...along(uid),
        "data-deed": deed ?? undefined,
        "data-nothing": intent?.nothing ?? undefined,
        "aria-label": said,
        // While aiming, or with a card raised, pressing a chip plays on its enemy; aiming, pointing at it moves the aim (SPEC §6.2); the plate is the
        // one button with the key. Otherwise a press opens its panel, as its plate's does.
        onPointerEnter: () => aimed && store.setAimAt(uid),
        onClick: () => (aimKey !== undefined ? store.press(aimKey) : store.inspect({ kind: "enemy", uid })),
      }}
      cursor={aimKey !== undefined ? "crosshair" : "pointer"}
      acts={aimKey !== undefined}
      tail={stops === null && ahead === null ? undefined : <>{stops}{ahead !== null && <Ahead m={m} uid={uid} next={ahead} ctx={ctx} reduced={props.reduced} />}</>}
      tailKey={`${stops === null ? "" : "slot"}${ahead === null ? "" : ahead.action}`}
    />
  );
}

/** What a row of chips carries besides its chips: its data attributes, accessible name and handlers. */
type RowProps = { readonly "aria-label": string; readonly [data: `data-${string}`]: string | number | undefined } & Pick<HTMLAttributes<HTMLDivElement>, "onPointerEnter" | "onClick">;

/** The case band's panel and its on-fill tabs, in page pixels: where a big head's chips may not stand over it. */
function bandRects(): DOMRect[] {
  if (typeof document === "undefined") return [];
  return [...document.querySelectorAll("[data-band], [data-band] .enc-tab")].map((e) => e.getBoundingClientRect());
}

/**
 * A row of chips standing on its slot's foot: at its natural width, centred over `slot.over` or against the slot's
 * edge, and drawn smaller (down to `MIN_FIT`) when its stretch is narrower, never taller. A big head's row stands over
 * the head, in the case band's strip, unless the band's panel or a tab is there; then beside the head (`slot.beside`).
 *
 * `justIn` (rule 54; BRIEF 5.8: those who come in "should not attack right away"): the row is the move of one who sits
 * the coming enemy turn out, so it leads with the just-in mark, each chip is drawn as the turn after's and says so,
 * and the heart tag leaves it out (core's plan). Regression (trunk check A, 2026-12-07, defect 1): his chips were drawn
 * as this turn's hit, unmarked, beside a tag that left them out.
 */
export function ChipRow(props: { readonly m: EncounterModel; readonly chips: readonly Chip[]; readonly slot: ChipSlot; readonly reduced: boolean; readonly row: RowProps; readonly cursor?: string | undefined; readonly justIn?: boolean | undefined; /** Said at the just-in mark in its own words' place, of one stopped before he acts. */ readonly stopped?: TipWords | undefined; readonly acts?: boolean | undefined; readonly tail?: ReactNode; /** What the tail is, so that the row is measured again when it changes. */ readonly tailKey?: string; /** Of somebody who is not here yet: under the case's file and the rule's slip, which are read first. */ readonly door?: boolean }) {
  const { m } = props;
  const justIn = props.justIn === true;
  const chips = justIn && props.stopped === undefined ? nextTurnChips(props.chips) : props.chips;
  const u = m.layout.u;
  const row = useRef<HTMLDivElement>(null);
  const over = `${props.slot.x},${props.slot.foot},${props.slot.w}`;
  const [aside, setAside] = useState<string | null>(null);
  const slot = aside === over && props.slot.beside !== undefined ? props.slot.beside : props.slot;
  // A face that loads after the row was measured (fonts.ts) measures it again: the row's width is its words'.
  const fonts = useFontsIn();
  const key = `${justIn ? "just-in|" : ""}${props.tail === undefined ? "" : `tail${props.tailKey ?? ""}|`}${chips.map((c) => `${c.sym}${c.times ?? ""}:${c.n ?? ""}:${c.riders.length}:${c.faces.length}`).join("|")}@${slot.x},${slot.w},${slot.foot},${u}|${fonts}`;
  const [fit, setFit] = useState<{ readonly key: string; readonly left: number; readonly k: number; readonly lines: 1 | 2 } | null>(null);
  const own = useRef<HTMLSpanElement>(null), behind = useRef<HTMLSpanElement>(null);
  // Where a second line would stand on the case's file, the row keeps right of it (`from`), or to one line where that
  // leaves it too little.
  const [low, setLow] = useState<{ readonly key: string; readonly from: number } | null>(null);
  useLayoutEffect(() => {
    const el = row.current;
    if (el === null) return;
    const mine = own.current?.offsetWidth ?? el.offsetWidth, tail = behind.current?.offsetWidth ?? 0;
    // A row at a door is placed by its one line's height (ways.ts).
    const past = low?.key === key ? low.from : null;
    const { lines, natural, k } = rowFit(mine, tail, GAP * u, slot.w, APART * u, props.door === true ? null : past === null ? slot.w : slot.x + slot.w - past);
    const w = natural * k;
    // The first man's row, too long even at its smallest, runs out over the clear stage before him, not under the next man's.
    const spills = w > slot.w && m.layout.chips[0]?.x === props.slot.x;
    const left = slot.align === "end" || spills || (lines === 2 && past !== null) ? slot.w - w : slot.align === "start" ? 0 : Math.max(0, Math.min(slot.w - w, slot.over - slot.x - w / 2));
    if (fit === null || fit.key !== key || fit.lines !== lines || Math.abs(fit.left - left) > 0.5 || Math.abs(fit.k - k) > 0.001) {
      setFit({ key, left, k, lines });
      return;
    }
    if (lines === 2 && past === null) {
      const r = el.getBoundingClientRect();
      const on = bandRects().filter((b) => r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom);
      if (on.length > 0) setLow({ key, from: Math.max(...on.map((b) => b.right)) + GAP * u });
    }
    // Placed over a big head: beside it instead when the band's panel or a tab stands there.
    if (props.slot.beside !== undefined && aside !== over) {
      const r = el.getBoundingClientRect();
      if (bandRects().some((b) => r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom)) setAside(over);
    }
  });
  const placed = fit !== null && fit.key === key;
  const presses = props.row.onClick !== undefined;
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
        ...(placed && fit.lines === 2 ? { flexDirection: "column-reverse", alignItems: slot.align === "end" ? "flex-end" : slot.align === "start" ? "flex-start" : "center" } : { alignItems: "flex-end" }),
        gap: GAP * u,
        transform: placed && fit.k < 1 ? `scale(${fit.k})` : undefined,
        ...(placed ? tapScale(fit.k) : {}),
        transformOrigin: placed && fit.k < 1 ? "0 100%" : "50% 100%",
        visibility: placed ? "visible" : "hidden",
        zIndex: props.door === true ? 1 : "var(--z-live)",
        cursor: props.cursor,
      }}
    >
      <span ref={own} style={{ display: "inline-flex", alignItems: "flex-end", gap: GAP * u }}>
        {justIn && <JustInMark u={u} tip={props.stopped ?? JUST_IN_TIP} reduced={props.reduced} presses={presses} />}
        {chips.map((c, i) => (
          <IntentChip key={i} chip={c} u={u} act={m.act} reduced={props.reduced} later={justIn} acts={props.acts} presses={presses} />
        ))}
      </span>
      {props.tail !== undefined && <span ref={behind} style={{ display: "inline-flex", alignItems: "flex-end", gap: GAP * u }}>{props.tail}</span>}
    </div>
  );
}

/** Rule 54's mark at the head of a just-in row: the arrow of a move that is next turn's, with the words why on hover, focus and long-press. */
function JustInMark(props: { readonly u: number; readonly tip: TipWords; readonly reduced: boolean; readonly presses: boolean }) {
  const tip = useTip(props.tip, { reduced: props.reduced, holderClicks: props.presses });
  return (
    <span {...tip} data-just-in-mark="true" role="img" aria-label={`${props.tip.title}. ${props.tip.line}`} style={{ display: "inline-flex", alignSelf: "center" }}>
      <Then size={26 * props.u} />
    </span>
  );
}

/** One chip: its glyph, number, faces and riders, with its tooltip on hover, focus and long-press. `later`: the turn after's (rule 54); `presses`: its row opens a panel on a click. */
export function IntentChip(props: { readonly chip: Chip; readonly u: number; readonly act: number; readonly reduced: boolean; readonly later?: boolean; readonly acts?: boolean | undefined; readonly presses?: boolean }) {
  const { chip: c, u } = props;
  // While aiming, a finger's tap on a chip plays on its enemy, as its row's click does; its words open on a hold.
  const tip = useTip(c.tip, { reduced: props.reduced, holderClicks: props.presses === true, ...(props.acts === true ? { acts: true } : {}) });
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
              <EnemyFace key={f} enemy={f} act={props.act} size={30 * u} style={k > 0 ? { marginLeft: -8 * u } : {}} />
            ))}
          </span>
        )
      }
      attrs={{
        ...tip,
        "data-chip-sym": c.sym,
        "data-ticks": shows.changed === 0 ? undefined : shows.changed % 2 === 1 ? "odd" : "even",
        "data-chip-n": c.n ?? undefined,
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
