// The fight (packages/shell/src/game.ts `Views.fight`; the T7 fight unit, 2026-12-09), drawn over the stage the shell
// draws from `sceneOf` (table.tsx): the run bar; a plate under each figure with its Guard and statuses, and what the
// Work as laid would leave of it; each foe's intent over its head beside its marks on the course (front, lit or in the
// dark, a night thing, what it snaps back for); at the rim of the light, what the noise has told and what this row would
// wake; the course with Work at its far end (course.tsx); the hand under it between its piles, and UNDO.
//
// The turn (synthesis 2.2, 2.3): drag a hand card onto a block (or press it, then a block) to lay it; press a laid card
// to lift it back; press Work, or W, to fire the row. A block that refuses a card says why. No energy, no timer, no
// turn number: numbers and glyphs at rest, their sentences in tooltips (L74; LN34).

import type { PointerEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { ActionKey, FigureId, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { arrivedStyle, useArrived } from "../../../packages/shell/src/ui/presence.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { TopBar } from "./bar.tsx";
import { Chip, Course } from "./course.tsx";
import type { Keys, NoiseView, Outcome, Shape } from "./shape.tsx";
import { HERO, KEY, VALUE, ZONE, foeFigure, toldFigure } from "./shape.tsx";
import type { Faced, FightLayout, Mark } from "./table.tsx";
import { GUARD_ROOM, VILLAIN, courseOf, encounterOf, faceOf, foePlate, handSlots, heroPlate, layFor, laysAnywhere, layoutOfModel, marksOf, noiseOf, pageObs, rowShown, standing } from "./table.tsx";

type Props = ViewProps<Shape>;

/** Guard: a shield and its number at the plate's left, taken off a hit before health (the game's one word for it, LN32). */
function GuardShield(props: { readonly figure: FigureId; readonly n: number; readonly r: Rect; readonly hero: boolean }) {
  const arrived = useArrived(props.figure);
  const tip = useTip({ title: `Guard ${props.n}`, line: props.hero ? "Taken off a hit before your health. It goes at the start of your next turn." : "Taken off your hits before its health." });
  const s = 28;
  return (
    <span {...tip} role="img" aria-label={`Guard ${props.n}`} style={{ position: "absolute", left: props.r.x, top: props.r.y + 4, width: s, height: s * 1.07, display: "inline-grid", placeItems: "center", color: "var(--chip)", zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <svg width={s} height={s * 1.07} viewBox="0 0 24 26" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
        <path d="M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z" style={{ fill: "currentColor", stroke: "var(--chip-frame)", strokeWidth: 1.5 }} />
      </svg>
      <span className="display" data-value-of={valueField.block(props.figure)} style={{ position: "relative", fontSize: 19, lineHeight: 1, color: "var(--on-chip)", paddingBottom: 2 }}>
        {props.n}
      </span>
    </span>
  );
}

/** What the Work as laid would leave of a figure: its health, and its Guard when it has any. Drawn only when it changes. */
function AfterTag(props: { readonly figure: FigureId; readonly hp: number; readonly block: number; readonly r: Rect; readonly down: boolean }) {
  const arrived = useArrived(props.figure);
  const tip = useTip({ title: "After this Work", line: props.down ? "It falls." : `${props.hp} health${props.block > 0 ? ` and ${props.block} Guard` : ""} left, before the foes act.` });
  return (
    <span {...tip} role="img" aria-label={`After this Work: ${props.hp} health`} className="display" style={{ position: "absolute", left: props.r.x + props.r.w - 4, top: props.r.y + props.r.h - 4, transform: "translate(-100%, -100%)", display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 5px", fontSize: "var(--fs-md)", lineHeight: 1.1, background: "var(--chip)", color: "var(--on-chip)", border: "1.5px dashed var(--chip-frame)", borderRadius: 5, zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <span aria-hidden="true">→</span>
      <span data-value-of={VALUE.afterHp(props.figure)}>{props.hp}</span>
      {props.block > 0 && (
        <>
          <Glyph name="guard" size={14} />
          <span data-value-of={VALUE.afterBlock(props.figure)}>{props.block}</span>
        </>
      )}
    </span>
  );
}

/** A foe's head: its intent's chips (or the unread stamp) and, beside them, its marks on the course. */
function FoeHead(props: { readonly figure: FigureId; readonly intent: ReturnType<typeof foePlate>["intent"]; readonly marks: readonly Mark[]; readonly p: { readonly x: number; readonly y: number } }) {
  const arrived = useArrived(props.figure);
  return (
    <div style={{ position: "absolute", left: props.p.x, top: props.p.y, transform: "translate(-50%, -100%)", display: "flex", alignItems: "flex-end", gap: 6, zIndex: "var(--z-live)" }}>
      <IntentRow figure={props.figure} intent={props.intent} u={1} />
      <div className="row" data-marks-of={props.figure} style={{ gap: 3, alignItems: "flex-end", ...arrivedStyle(arrived) }}>
        {props.marks.map((k) => (
          <Chip key={k.glyph} glyph={k.glyph} n={k.n} tip={k.tip} u={0.75} />
        ))}
      </div>
    </div>
  );
}

/** "a Starving Wolf" or "an Eel". */
const an = (name: string): string => `${/^[aeiou]/i.test(name) ? "an" : "a"} ${name}`;

/** When a told arrival comes in, from the fewest and the most turns from now. */
function when(soonest: number, latest: number): string {
  if (latest <= 1) return "next turn";
  if (soonest <= 1) return latest === 2 ? "next turn or the turn after" : `within ${latest} turns`;
  return soonest === latest ? `in ${soonest} turns` : `in ${soonest} or ${latest} turns`;
}

/** An arrival told, over its figure waiting past the light: what it is and its health. It waits for its figure. */
function Told(props: { readonly k: number; readonly t: NoiseView["told"][number]; readonly p: { readonly x: number; readonly y: number } }) {
  const { k, t } = props;
  const arrived = useArrived(toldFigure(k));
  return (
    <div style={{ position: "absolute", left: props.p.x, top: props.p.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...arrivedStyle(arrived) }}>
      <Chip glyph="arrive" n={t.hp} field={valueField.hp(toldFigure(k))} tip={{ title: `${an(t.name)} is coming`, line: `It comes in ${when(t.soonest, t.latest)}, with ${t.hp} health${t.rise > 0 ? `, each hit ${t.rise} harder` : ""}.` }} u={0.8} />
    </div>
  );
}

/**
 * The rim of the light (2.10): over each arrival told, waiting past it, what it is and its health; at the rim's top, what
 * the noise of the row as laid would wake.
 */
function Rim(props: { readonly l: FightLayout; readonly noise: NoiseView | null; readonly after: Outcome | null }) {
  const { l, noise } = props;
  if (noise === null) return null;
  const wakes = props.after?.noise?.owed ?? null;
  return (
    <>
      {noise.told.map((t, k) => {
        const f = l.told[k];
        return f === undefined ? null : <Told key={`told-${k}`} k={k} t={t} p={f.intent} />;
      })}
      {wakes !== null && (
        <div data-region="rim" style={{ position: "absolute", left: l.rim.x + l.rim.w / 2, top: l.rim.y + 8, transform: "translateX(-50%)", zIndex: "var(--z-live)" }}>
          <Chip glyph="noise" lead={<Glyph name="arrive" size={16} />} n={wakes.hp} dashed tip={{ title: "This row wakes something", line: `Its noise wakes ${an(wakes.name)} (${wakes.hp} health) past the light. It comes in a turn or two.` }} u={0.85} />
        </div>
      )}
    </>
  );
}

/** A pile: its glyph and its number, blank (never 0) before the fight has dealt; its words a tooltip. */
function Pile(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly field?: string; readonly zone: string; readonly r: Rect }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ ...at(props.r), display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={props.glyph} size={26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.field}>{props.n}</span>}
    </span>
  );
}

/** A hand card: dragged onto a block to lay it, or pressed to pick it up for a block's press. Its sentence is its tooltip. */
function HandCard(props: { readonly faced: Faced; readonly r: Rect; readonly z: number; readonly aimed: boolean; readonly can: boolean; readonly onDown: ((e: PointerEvent<HTMLDivElement>) => void) | undefined; readonly onPick: () => void }) {
  const tip = useTip(props.faced.said, { focusable: false });
  return (
    <div {...tip} style={{ position: "absolute", left: props.r.x, top: props.r.y - (props.aimed ? 12 : 0), width: props.r.w, height: props.r.h, zIndex: props.z, transition: "top var(--t-fast)" }}>
      <Card face={props.faced.face} w={props.r.w} h={props.r.h} zone={ZONE.hand} kindWord={false} playable={props.can} selected={props.aimed} onPointerDown={props.onDown} onClick={props.onPick} />
    </div>
  );
}

/** The shown line under the course when a block refuses a card: the course's own words. */
type Refusal = { readonly why: string; readonly at: number; readonly n: number };

const REFUSAL_MS = 2600;
const REFUSAL_W = 300;

/** Where a refusal's words stand: over the forecast's row, centred on the block, kept inside the page. */
function refusalBox(l: FightLayout, block: number): { readonly left: number; readonly top: number; readonly width: number } {
  const mid = l.course.x + block * (l.course.block + l.course.gap) + l.course.block / 2;
  return { left: Math.max(16, Math.min(mid - REFUSAL_W / 2, l.size.w - 16 - REFUSAL_W)), top: l.course.y - 4, width: REFUSAL_W };
}

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  // The newest model, for a drop that lands after the model it began on.
  const latest = useRef(m);
  latest.current = m;
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  useEffect(() => {
    if (refusal === null) return;
    const t = setTimeout(() => setRefusal((r) => (r?.n === refusal.n ? null : r)), REFUSAL_MS);
    return () => clearTimeout(t);
  }, [refusal]);
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  const l = layoutOfModel(m, box);
  const bar = <TopBar model={m} send={send} rect={l.bar} />;
  const v = m.view?.inner.encounter ?? null;
  // Until the replay has folded the fight's start in, nothing of it is drawn: no foe, no card, no number.
  if (o === null || enc === null || v === null) return <div data-region="fight" style={{ position: "absolute", inset: 0 }}>{bar}</div>;
  const course = courseOf(o);
  const place = course?.place ?? "fell";
  const noise = noiseOf(o);
  const fired = m.view?.fired ?? 0;
  // The forecast: what the Work as laid would leave (the page's turn; a lay's replay keeps the page's until it settles).
  // Gone once a Work has begun to fire: the Work itself shows it then.
  const after = fired === 0 ? (o.turn?.after ?? null) : null;
  const turn = m.obs?.turn ?? null;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const say = (why: string, block: number) => setRefusal((r) => ({ why, at: block, n: (r?.n ?? 0) + 1 }));
  const foes = standing(m);
  const placed = (id: FigureId) => l.figures.find((f) => f.id === id)!;
  // Wren's numbers as the replay folds them.
  const hp = m.view?.inner.hp ?? o.inner.run.hp;
  const hero = placed(HERO);
  const shift = (r: Rect): Rect => ({ x: r.x + GUARD_ROOM, y: r.y, w: r.w - GUARD_ROOM, h: r.h });
  // The hand as the replay has folded it, less what lies on the course; each card faced from the newest deck.
  const row = rowShown(m);
  const onCourse = new Set([...row.laid, ...row.built].map((x) => x.uid));
  const deck = new Map((m.obs ?? o).inner.run.deck.map((c) => [c.uid as unknown as number, c]));
  for (const h of encounterOf(m.obs?.inner ?? null)?.hand ?? []) deck.set(h.uid as unknown as number, h);
  const widths = turn?.widths ?? o.turn?.widths ?? {};
  const hand = v.hand.flatMap((h) => {
    const uid = h.uid as unknown as number;
    const c = deck.get(uid);
    return onCourse.has(uid) || c === undefined ? [] : [{ uid, faced: faceOf(c, uid, o.inner, widths[uid]) }];
  });
  const slots = handSlots(l, hand.length);
  const dealt = v.turn > 0;
  const blocked = () => latest.current.shell.replayKind === "other";
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>) =>
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked,
      onDrop: (card, target) => {
        const t = latest.current.obs?.turn ?? null;
        if (t === null || target === null || !target.startsWith("block:")) return "none";
        const block = Number(target.slice("block:".length));
        const r = layFor(t, card, block);
        if (r !== null && "key" in r) {
          act(r.key);
          return "taken";
        }
        if (r !== null) say(r.why, block);
        return "none";
      },
    });
  const pick = (uid: number) => send({ kind: "local", msg: m.aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  // A chassis action the fight offers that is none of the course's (no delve card opens one): its button, so no legal
  // action is left without a control.
  const others = m.legal.filter((x) => x.action.t === "inner");
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      {bar}
      {/* Wren's plate, her Guard, and what the Work as laid would leave of her. */}
      <Plate plate={heroPlate(hp, o.inner.run.maxHp, v.statuses)} name="Wren" rect={shift(hero.plate)} />
      {v.block > 0 && <GuardShield figure={HERO} n={v.block} r={hero.plate} hero />}
      {after !== null && (after.hero.hp !== hp || after.hero.block !== v.block) && <AfterTag figure={HERO} hp={after.hero.hp} block={after.hero.block} r={shift(hero.plate)} down={after.hero.hp <= 0} />}
      {foes.map((e) => {
        const uid = e.uid as unknown as number;
        const fig = foeFigure(uid);
        const f = placed(fig);
        const now = v.enemies.find((x) => (x.uid as unknown as number) === uid) ?? null;
        const plate = foePlate(e, now, e.enemy === VILLAIN);
        const next = after?.foes.find((x) => x.uid === uid) ?? null;
        const guard = now?.block ?? e.block;
        return (
          <div key={uid}>
            <FoeHead figure={fig} intent={plate.intent} marks={marksOf(course?.foes.find((x) => x.uid === uid), place)} p={f.intent} />
            <Plate plate={plate} name={e.name} rect={shift(f.plate)} />
            {guard > 0 && <GuardShield figure={fig} n={guard} r={f.plate} hero={false} />}
            {next !== null && (next.hp !== plate.hp || next.block !== guard) && <AfterTag figure={fig} hp={next.hp} block={next.block} r={shift(f.plate)} down={next.down} />}
          </div>
        );
      })}
      <Rim l={l} noise={noise} after={after} />
      <Course m={m} l={l} act={act} say={say} />
      {refusal !== null && (
        <div role="status" data-refusal={refusal.at} style={{ position: "absolute", ...refusalBox(l, refusal.at), padding: "3px 10px", background: "var(--tip)", color: "var(--on-tip)", border: "var(--stroke-hair) solid var(--line)", borderRadius: 6, fontSize: "var(--fs-md)", textAlign: "center", zIndex: "var(--z-live)", pointerEvents: "none" }}>
          {refusal.why}
        </div>
      )}
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--game-band)", borderTop: "var(--stroke-hair) solid var(--line)" }} />
      <Pile glyph="draw" n={dealt ? v.unseen.length : null} title="Draw pile" line="Cards still to draw. When it runs out, the discard pile is shuffled in." field={VALUE.draw} zone={ZONE.draw} r={l.piles.draw} />
      <Pile glyph="discard" n={dealt ? v.discard.length : null} title="Discard pile" line="Cards laid and Worked, and the rest of the hand at the end of the turn." field={VALUE.discard} zone={ZONE.discard} r={l.piles.discard} />
      <Pile glyph="exhausted" n={dealt ? v.exhausted.length : null} title="Out of the fight" line="Cards that stand on the course, and cards used up, until the fight ends." zone={ZONE.exhausted} r={l.piles.exhausted} />
      <div data-zone={ZONE.hand} style={{ ...at(l.hand) }}>
        {hand.map((h, i) => (
          <HandCard key={h.uid} faced={h.faced} r={slots[i]!} z={i + 1} aimed={m.aim === h.uid} can={laysAnywhere(turn, h.uid)} onDown={turn !== null ? drag(h.uid) : undefined} onPick={() => turn !== null && pick(h.uid)} />
        ))}
      </div>
      <UndoButton style={{ ...at(l.undo) }} />
      {others.length > 0 && (
        <div className="row" style={{ position: "absolute", right: 16, top: l.bandTop - 56, gap: 8, zIndex: "var(--z-live)" }}>
          {others.map((x) => (
            <ActionButton key={x.key} actionKey={x.key}>
              {x.key.split(":")[0]!.toUpperCase()}
            </ActionButton>
          ))}
        </div>
      )}
      <DragLayer faceOf={(uid) => hand.find((h) => h.uid === uid)?.faced.face ?? null} />
    </div>
  );
}

/** W works the row as laid, while Work is legal (its tooltip names the key). */
export const fightKeys: Keys = (e, m, send) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.toLowerCase() !== "w") return false;
  if (!m.legal.some((x) => x.key === KEY.work)) return false;
  send({ kind: "act", key: KEY.work });
  return true;
};
