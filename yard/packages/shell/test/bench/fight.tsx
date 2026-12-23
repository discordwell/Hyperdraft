// The bench's fight table: the stage above (the client template's scene), and in the band a bench of three slots, the
// hand, the piles, UNDO and FIRE. A card is dragged from the hand onto a slot (one of cost 2 takes two slots); a
// benched card pressed goes back to the hand; FIRE plays the bench left to right and ends the turn. No pool is drawn:
// the bench is the turn's limit. A choice the chassis waits on mid-fire (a card to exhaust) is answered from the hand,
// its prompt above DONE, which takes FIRE's place. Words at rest are few: numbers and glyphs, their words in tooltips.

import type { PointerEvent } from "react";
import { useState } from "react";
import type { ActionKey, Legal, ViewProps } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../../packages/shell/src/ui/plate/Plate.tsx";
import { BarItem, RunBar } from "../../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { handRow } from "../../../../packages/shell/src/ui/hand.ts";
import { END_COLUMN, HERO, encounterOf, enemyId, enemyPlate, faceOf, heroPlate, layoutOf } from "../../../../harness/scaffold/client/table.tsx";
import type { Bench, Model, Shape } from "./engine.tsx";
import { HeldThings } from "./held.tsx";
import { SLOTS, widthOf } from "./engine.tsx";

type Props = ViewProps<Shape>;

export const WELL = { w: 128, h: 178, gap: 10 } as const;
const HAND = { w: 104, h: 146 } as const;
const BENCH_X = 24;

/** A slot's box in the band; a wide card's spans its slots and the gap between. */
export const wellAt = (i: number, w = 1) => ({ x: BENCH_X + i * (WELL.w + WELL.gap), y: 18, w: w * WELL.w + (w - 1) * WELL.gap, h: WELL.h });

export const placeKey = (legal: readonly Legal<Shape>[], card: number, slot: number): ActionKey | null => legal.find((l) => l.action.t === "place" && l.action.card === card && l.action.slot === slot)?.key ?? null;
export const fireKey = (legal: readonly Legal<Shape>[]): ActionKey | null => legal.find((l) => l.action.t === "fire")?.key ?? null;

/** A glyph and its number; a number not known yet (the fight's first turn has not begun) is left blank, never 0. */
export function Counter(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly valueOf: string; readonly zone: string; readonly size?: { readonly glyph: number; readonly font: string; readonly least?: number } }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: props.size?.font ?? "var(--fs-xl)", ...(props.size?.least === undefined ? {} : { minHeight: props.size.least, minWidth: props.size.least, justifyContent: "center" }) }}>
      <Glyph name={props.glyph} size={props.size?.glyph ?? 26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
    </span>
  );
}

/** What both tables read off the model: the presented fight, the bench, the hand less the bench's, and each action. */
export function benchFight(m: Model, send: Props["send"]) {
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o?.inner ?? null);
  if (o === null || enc === null) return null;
  const v = m.view?.inner.encounter ?? null;
  const bench: Bench = m.view?.bench ?? o.bench;
  // Until the replay has folded the fight's start in, nothing of it is dealt (the template's fight.tsx).
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const hp = m.view?.inner.hp ?? o.inner.run.hp;
  const onBench = new Set(bench.filter((x): x is number => x !== null));
  // The presented hand: the cards the replay has folded into it, less the bench's, faced from the newest deck.
  const deck = new Map((m.obs?.inner.run.deck ?? o.inner.run.deck).map((c) => [c.uid as unknown as number, c]));
  const handUids = (v?.hand ?? []).map((h) => h.uid as unknown as number);
  const hand = handUids.flatMap((uid) => {
    const c = deck.get(uid);
    return onBench.has(uid) || c === undefined ? [] : [c];
  });
  // The piles before the fight's first turn has folded in are not dealt yet: blank, not 0.
  const dealt = v !== null && v.turn > 0;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>) =>
    startDrag({
      uid,
      from: "hand",
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, target) => {
        if (target === null || !target.startsWith("slot:")) return "none";
        const i = Number(target.slice(5));
        // A wide card dropped on the last slot stands in the two before it.
        const key = placeKey(m.legal, card, i) ?? placeKey(m.legal, card, i - 1);
        if (key === null) return "none";
        act(key);
        return "taken";
      },
    });
  // A choice the chassis waits on mid-fire: the hand's cards answer it, and DONE stops while the engine lets it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const chosen = (uid: number) => m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "chooseCard" && x.action.action.card === uid)?.key ?? null;
  const done = m.legal.find((x) => x.action.t === "inner" && x.action.action.t === "doneChoosing")?.key ?? null;
  const fire = fireKey(m.legal);
  const placeable = (uid: number) => m.legal.some((x) => x.action.t === "place" && x.action.card === uid);
  const lift = (i: number) => m.legal.find((x) => x.action.t === "lift" && x.action.slot === i)?.key ?? null;
  return { o, enc, v, bench, enemies, hp, deck, hand, dealt, drag, choice, chosen, done, fire, placeable, lift };
}

/** A fanned card's whole face over its spine while it is pointed at: this hand gives its cards to the bench's slots, which the shell's hand does not. */
function Peek(props: { readonly card: Parameters<typeof faceOf>[0]; readonly x: number; readonly y: number; readonly room: number }) {
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left: Math.max(0, Math.min(props.room - HAND.w, props.x)), top: props.y - 44, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceOf(props.card, -1)} w={HAND.w} h={HAND.h} zone="peek" kindWord={false} />
    </div>
  );
}

/** The fight on the desk form; the phone form's is phone/fight.tsx, on the same `benchFight`. */
export function Fight(props: Props) {
  const [peek, setPeek] = useState<number | null>(null);
  const { model: m, send, box } = props;
  const f = benchFight(m, send);
  if (f === null) return null;
  const { o, enc, v, bench, enemies, hp, deck, hand, dealt, drag, choice, chosen, done, fire } = f;
  const l = layoutOf(box, enemies.map((e) => e.uid));
  const placed = (id: string) => l.figures.find((x) => x.id === id)!;
  const handX = wellAt(SLOTS).x + 24;
  const handW = box.size.w - handX - END_COLUMN;
  // The hand in a row: whole while it fits, else fanned by spines (the shell's ui/hand.ts), its card shown whole when pointed at.
  const row = handRow(hand.length, handW, HAND, 8);
  const peekAt = peek === null ? -1 : hand.findIndex((c) => (c.uid as unknown as number) === peek);
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar style={{ ...at(l.bar) }} left={<><BarItem glyph="gold" n={o.inner.run.gold} valueOf="gold" label={`Gold ${o.inner.run.gold}`} tip={{ title: `${o.inner.run.gold} gold`, line: "Spent between fights." }} /><HeldThings /></>} right={<BarItem glyph="deck" n={o.inner.run.deck.length} valueOf="deck" label={`Deck ${o.inner.run.deck.length}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: "Your deck", line: "Every card you own." }} />} variant={null} />
      <Plate plate={heroPlate(o.inner, enc, v, hp)} name="You" rect={placed(HERO).plate} />
      {enemies.map((e) => {
        const spot = placed(enemyId(e.uid));
        const plate = enemyPlate(e, v, enc.intentsHidden);
        return (
          <div key={e.uid}>
            <IntentRow figure={plate.figure} intent={plate.intent} u={1} style={{ position: "absolute", left: spot.intent.x, top: spot.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={spot.plate} />
          </div>
        );
      })}
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }}>
        {/* The bench: three wells, each a drop target; a benched card is the button that takes it back. */}
        <div data-zone="bench" style={{ position: "absolute", left: 0, top: 0, width: handX, bottom: 0 }}>
          {bench.map((_, i) => (
            <div key={`well-${i}`} data-drop={`slot:${i}`} data-zone={`bench:${i}`} aria-hidden="true" style={{ position: "absolute", ...at(wellAt(i)), border: "var(--stroke-hair) dashed var(--line)", borderRadius: 8 }} />
          ))}
          {bench.map((uid, i) => {
            if (uid === null || bench[i - 1] === uid) return null;
            const c = deck.get(uid);
            if (c === undefined) return null;
            const r = wellAt(i, widthOf(c.cost));
            const lift = f.lift(i);
            return (
              <ActionButton key={`b-${uid}`} actionKey={lift} control={`lift-${i}`} style={{ position: "absolute", ...at(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
                <Card face={{ ...faceOf(c), id: c.card, cost: null }} w={r.w} h={r.h} zone={`bench:${i}`} kindWord={false} />
              </ActionButton>
            );
          })}
        </div>
        <div data-zone="hand" style={{ position: "absolute", left: handX, top: 30, width: handW, height: HAND.h, isolation: "isolate" }}>
          {hand.map((c, k) => {
            const uid = c.uid as unknown as number;
            const r = row[k]!;
            const placeable = f.placeable(uid);
            const face = <Card face={{ ...faceOf(c), id: c.card, cost: null }} w={r.w} h={r.h} zone="hand" kindWord={false} tips spine={r.spine} onPointerDown={placeable ? drag(uid) : undefined} playable={choice === null ? placeable : chosen(uid) !== null} />;
            const style = { position: "absolute", left: r.x, top: r.y, zIndex: k + 1, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            const hover = { onPointerEnter: () => setPeek(uid), onPointerLeave: () => setPeek((p) => (p === uid ? null : p)) };
            return choice === null ? (
              <div key={uid} style={style} {...hover}>
                {face}
              </div>
            ) : (
              <ActionButton key={uid} actionKey={chosen(uid)} style={style} attrs={{ "data-fan": "hand" }}>
                {face}
              </ActionButton>
            );
          })}
          {peekAt >= 0 && row[peekAt]?.spine === true && <Peek card={hand[peekAt]!} x={row[peekAt]!.x} y={row[peekAt]!.y} room={handW} />}
        </div>
        <div className="row" style={{ position: "absolute", right: 20, top: 18, gap: 18 }}>
          <Counter glyph="draw" n={dealt ? (v?.unseen.length ?? enc.unseenCount) : null} title="Draw pile" line="Cards still to draw." valueOf="draw" zone="draw" />
          <Counter glyph="discard" n={dealt ? (v?.discard.length ?? enc.discard.length) : null} title="Discard pile" line="Played and spent cards." valueOf="discard" zone="discard" />
        </div>
        {choice !== null && (
          <span data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", right: 20, bottom: 100, fontSize: "var(--fs-lg)" }}>
            {choice.choice === "topdeck" ? "ON TOP" : "EXHAUST"} <span data-value-of="choice-left">{choice.remaining}</span>
          </span>
        )}
        <div className="row" style={{ position: "absolute", right: 20, bottom: 24, alignItems: "center", gap: 10 }}>
          <UndoButton />
          {choice !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ minWidth: 120, minHeight: 64, fontSize: "var(--fs-xl)" }}>
              DONE
            </ActionButton>
          ) : (
            <ActionButton actionKey={fire} moveOn="end-turn" control="end-turn" style={{ minWidth: 120, minHeight: 64, fontSize: "var(--fs-xl)" }}>
              FIRE
            </ActionButton>
          )}
        </div>
      </div>
      <DragLayer
        faceOf={(uid) => {
          const c = deck.get(uid);
          return c === undefined ? null : { ...faceOf(c), id: c.card, cost: null };
        }}
      />
    </div>
  );
}
