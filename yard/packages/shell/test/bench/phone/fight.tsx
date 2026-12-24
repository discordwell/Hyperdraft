// The bench's fight on the phone form (phone/table.ts): the same parts and actions as the desk's table (fight.tsx
// `benchFight`), laid out for a short landscape box. The piles and a mid-fire choice's prompt stand in the run bar;
// the band holds the wells, the hand and, in its right column, UNDO over FIRE. A card fanned to its spine is shown
// whole over the stage while it is pointed at or pressed.

import { useState } from "react";
import type { ViewProps } from "../../../src/game.ts";
import { ActionButton } from "../../../src/ui/Button.tsx";
import { Card } from "../../../src/ui/card/Card.tsx";
import { DragLayer } from "../../../src/ui/DragLayer.tsx";
import { handRow } from "../../../src/ui/hand.ts";
import { at } from "../../../src/ui/place.ts";
import { IntentRow } from "../../../src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../src/ui/plate/Plate.tsx";
import { BarItem, RunBar } from "../../../src/ui/RunBar.tsx";
import { UndoButton } from "../../../src/ui/UndoButton.tsx";
import { PHONE } from "../../../src/theme/css.ts";
import { HERO, enemyId, enemyPlate, faceOf, heroPlate } from "../../../../../harness/scaffold/client/table.tsx";
import type { Shape } from "../engine.tsx";
import { HeldThings } from "../held.tsx";
import { SLOTS, widthOf } from "../engine.tsx";
import { Counter, benchFight } from "../fight.tsx";
import { END_W, PLATE_U, phoneHand, phoneTable } from "./table.ts";

type Props = ViewProps<Shape>;

/** A card's whole face, as the desk's peek shows it (152x212), held inside the box's height. */
const PEEK = { w: 152, h: 212 } as const;
/** The piles in the run bar: a tap shows what each is, so each is a tap's size. */
const COUNTER = { glyph: 22, font: "var(--fs-lg)", least: PHONE.tap } as const;

export function PhoneFight(props: Props) {
  const [peek, setPeek] = useState<number | null>(null);
  const [first, setFirst] = useState(0);
  const { model: m, send, box } = props;
  const f = benchFight(m, send);
  if (f === null) return null;
  const { o, enc, v, bench, enemies, hp, deck, hand, dealt, drag, choice, chosen, done, fire } = f;
  const t = phoneTable(box, enemies.map((e) => e.uid), SLOTS);
  const placed = (id: string) => t.figures.find((x) => x.id === id)!;
  const part = phoneHand(hand.length, t.hand.w, t.card, first);
  const held = hand.slice(part.from, part.from + part.shown);
  const row = handRow(held.length, part.w, t.card, 6);
  const peekAt = peek === null ? -1 : held.findIndex((c) => (c.uid as unknown as number) === peek);
  const peekCard = peekAt >= 0 && row[peekAt]?.spine === true ? held[peekAt]! : null;
  const pageButton = (dir: -1 | 1) => (
    <button
      type="button"
      data-control={dir < 0 ? "hand-earlier" : "hand-later"}
      aria-label={dir < 0 ? "Earlier cards" : "Later cards"}
      disabled={dir < 0 ? part.from === 0 : part.from + part.shown >= hand.length}
      onClick={() => setFirst(part.from + dir * part.shown)}
      style={{ position: "absolute", top: t.hand.y, ...(dir < 0 ? { left: t.hand.x } : { left: t.hand.x + t.hand.w - PHONE.tap }), width: PHONE.tap, height: t.card.h, minWidth: 0, minHeight: 0, padding: 0, fontSize: "var(--fs-lg)" }}
    >
      {dir < 0 ? "‹" : "›"}
    </button>
  );
  const ph = Math.min(PEEK.h, box.size.h - t.bar.h - 2 * PHONE.gap);
  const pw = Math.round((ph * PEEK.w) / PEEK.h);
  const middle =
    choice !== null ? (
      <span data-region="choice" data-words="prompt" style={{ fontSize: "var(--fs-lg)" }}>
        {choice.choice === "topdeck" ? "ON TOP" : "EXHAUST"} <span data-value-of="choice-left">{choice.remaining}</span>
      </span>
    ) : (
      <span className="row" style={{ gap: 14, flexWrap: "nowrap" }}>
        <Counter glyph="draw" n={dealt ? (v?.unseen.length ?? enc.unseenCount) : null} title="Draw pile" line="Cards still to draw." valueOf="draw" zone="draw" size={COUNTER} />
        <Counter glyph="discard" n={dealt ? (v?.discard.length ?? enc.discard.length) : null} title="Discard pile" line="Played and spent cards." valueOf="discard" zone="discard" size={COUNTER} />
      </span>
    );
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(t.bar) }}
        left={<><BarItem glyph="gold" n={o.inner.run.gold} valueOf="gold" label={`Gold ${o.inner.run.gold}`} tip={{ title: `${o.inner.run.gold} gold`, line: "Spent between fights." }} /><HeldThings /></>}
        middle={middle}
        right={<BarItem glyph="deck" n={o.inner.run.deck.length} valueOf="deck" label={`Deck ${o.inner.run.deck.length}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: "Your deck", line: "Every card you own." }} />}
        variant={null}
      />
      <Plate plate={heroPlate(o.inner, enc, v, hp)} name="You" rect={placed(HERO).plate} u={PLATE_U} />
      {enemies.map((e) => {
        const spot = placed(enemyId(e.uid));
        const plate = enemyPlate(e, v, enc.intentsHidden);
        return (
          <div key={e.uid}>
            <IntentRow figure={plate.figure} intent={plate.intent} u={PLATE_U} style={{ position: "absolute", left: spot.intent.x, top: spot.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={spot.plate} u={PLATE_U} />
          </div>
        );
      })}
      <div data-region="band" style={{ position: "absolute", left: 0, right: 0, top: t.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }}>
        <div data-zone="bench" style={{ position: "absolute", left: 0, top: 0, width: t.hand.x, bottom: 0 }}>
          {bench.map((_, i) => (
            <div key={`well-${i}`} data-drop={`slot:${i}`} data-zone={`bench:${i}`} aria-hidden="true" style={{ position: "absolute", ...at(t.well(i)), border: "var(--stroke-hair) dashed var(--line)", borderRadius: 8 }} />
          ))}
          {bench.map((uid, i) => {
            if (uid === null || bench[i - 1] === uid) return null;
            const c = deck.get(uid);
            if (c === undefined) return null;
            const r = t.well(i, widthOf(c.cost));
            return (
              <ActionButton key={`b-${uid}`} actionKey={f.lift(i)} control={`lift-${i}`} style={{ position: "absolute", ...at(r), padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
                <Card face={{ ...faceOf(c), id: c.card, cost: null }} w={r.w} h={r.h} zone={`bench:${i}`} kindWord={false} />
              </ActionButton>
            );
          })}
        </div>
        {part.paged && pageButton(-1)}
        {part.paged && pageButton(1)}
        <div data-zone="hand" style={{ position: "absolute", ...at({ ...t.hand, x: t.hand.x + part.x, w: part.w }), isolation: "isolate" }}>
          {held.map((c, k) => {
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
        </div>
        <div className="col" style={{ position: "absolute", right: PHONE.edge, top: PHONE.gap, bottom: PHONE.gap, width: END_W, alignItems: "flex-end", justifyContent: "flex-end", gap: 6 }}>
          <UndoButton />
          {choice !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ minWidth: END_W, minHeight: 52, fontSize: "var(--fs-lg)" }}>
              DONE
            </ActionButton>
          ) : (
            <ActionButton actionKey={fire} moveOn="end-turn" control="end-turn" style={{ minWidth: END_W, minHeight: 52, fontSize: "var(--fs-lg)" }}>
              FIRE
            </ActionButton>
          )}
        </div>
      </div>
      {peekCard !== null && (
        <div data-peek="" aria-hidden="true" style={{ position: "absolute", left: Math.max(PHONE.edge, Math.min(box.size.w - pw - PHONE.edge, t.hand.x + part.x + row[peekAt]!.x)), top: box.size.h - PHONE.gap - ph, width: pw, height: ph, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
          <Card face={{ ...faceOf(peekCard), id: peekCard.card, cost: null }} w={pw} h={ph} zone="peek" kindWord={false} />
        </div>
      )}
      <DragLayer
        faceOf={(uid) => {
          const c = deck.get(uid);
          return c === undefined ? null : { ...faceOf(c), id: c.card, cost: null };
        }}
      />
    </div>
  );
}
