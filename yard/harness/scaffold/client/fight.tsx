// The fight's table (packages/shell/src/game.ts `Views.fight`), drawn over the stage the shell draws from `stage`
// (views.tsx): the run bar, a plate under each figure with its statuses, each enemy's intent over its head, the hand
// along the bottom, the energy, the piles and END TURN. A card with no target is dragged onto the stage, or played by
// Enter once focused. A card with a target is dragged onto its target, or onto the stage when one target is all it can
// be for; or picked up by a press, however many targets stand, and then its target pressed (its plate or its figure);
// with one target Enter plays it at once. While such a card is held, by a drag or a press, every target it can be
// played on is ringed. Words at rest are few (the owner, BRIEF 5.4): numbers and glyphs, their words in tooltips. A
// game with dress (dress.tsx) stands the fight in its window, dresses the bar, says its line over the stage and draws
// END TURN beside its own drawing.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, PROGRESS_H, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Dress } from "./dress.tsx";
import type { Shape, Tried } from "./engine.tsx";
import type { Layout, Placed } from "./table.tsx";
import { BehindItem } from "./grid.tsx";
import type { HandCard } from "./table.tsx";
import { BAR_H, HERO, encounterOf, enemyId, enemyPlate, faceOf, heroPlate, layoutOf, presentedHand } from "./table.tsx";

type Props = ViewProps<Shape>;

const CARD = { w: 120, h: 170 } as const;

/** The plays of a card: its keys, each with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, target: l.action.target }] : []));
}

/** Whether a card's plays are each at a target: a press picks it up, and its target is pressed next. */
export const aims = (plays: readonly { readonly target: number | null }[]): boolean => plays.length > 0 && plays.every((x) => x.target !== null);

/**
 * A card with a target, when one target is all it can be for: its one play there, which Enter makes at once on the card
 * focused and a drop anywhere on the stage makes; null with several targets to pick from (Enter picks it up) or none.
 */
export function soleTargetPlay(plays: readonly { readonly key: ActionKey; readonly target: number | null }[]): ActionKey | null {
  return plays.length === 1 && plays[0]!.target !== null ? plays[0]!.key : null;
}

/**
 * The play a card dropped on `target` (a `data-drop`) takes: a card with no target wherever on the stage it is dropped,
 * a foe's place included; a card with one on the target it is dropped on, or anywhere on the stage when one target is
 * all it can be for. Null for a drop that plays nothing.
 *
 * Regression (2026-12-19, an owner's play of a game copied from this template: "I can't seem to play" a card with a
 * target): in a fight of one foe it took no press, rang no foe, and sprang back from a drop on the stage; only a drop
 * inside the foe's own box played it.
 */
export function playAt(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], target: string | null): ActionKey | null {
  if (target === null) return null;
  const on = plays.find((x) => (x.target === null ? true : enemyId(x.target) === target));
  if (on !== undefined) return on.key;
  return target === "stage" ? soleTargetPlay(plays) : null;
}

/** A target's plate while the card held can be played on it. */
export const AIMED_LOOK = { outline: "3px solid var(--focus)", outlineOffset: 2 } as const;

/** Where a card is dropped on a target, and where a press plays a card picked up on it: its figure down to its plate. */
const dropRectOf = (f: Placed): Rect => ({ x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y });

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.uid : null;
}

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): its cost, of the energy the page counts, on each of
 * its plays. The mark shows the engine's cost for the card as it stands; the generated sweep holds it to what a play
 * takes. None for a card with no play now, no cost, or a game with no energy pool.
 */
export function costSays(h: HandCard, plays: readonly { readonly key: ActionKey }[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (h.cost === null || plays.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: h.cost, on: plays.map((p) => p.key) };
}

/**
 * What a hand card says while the engine waits on a choice from the hand (a card to put on top, to exhaust): the card
 * picked leaves the hand, on the action that picks it, which the generated sweep holds to the step (ask
 * A1-says-unclaimed: a control whose action moves a card said nothing the page could be held to). None when it is no
 * answer to the choice.
 */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/** END TURN with nothing spent. */
export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")?.key ?? null;
}

/** A glyph and its number; a number not known yet (null: the fight's first turn has not begun) is left blank, never 0. */
function Counter(props: { readonly glyph: string; readonly n: number | null; readonly of?: number; readonly onOpen?: () => void; readonly title: string; readonly line: string; readonly valueOf: string; readonly zone?: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={props.glyph} size={26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
      {props.of !== undefined && <span style={{ opacity: 0.6, marginLeft: -4 }}>/{props.of}</span>}
      {props.onOpen !== undefined && <button type="button" data-control={`open-${props.zone}`} aria-label={`Open the ${props.title.toLowerCase()}`} onClick={props.onOpen} style={{ position: "absolute", inset: 0, background: "transparent", border: "none", minHeight: 0, minWidth: 0, cursor: "pointer" }} />}
    </span>
  );
}

/**
 * The pending choice's prompt, drawn in the band above END TURN and never over the hand: what to pick and how many are
 * left. Its words are the prompt the screen checks read; DONE takes END TURN's place while the engine lets the player
 * stop.
 */
function ChoicePrompt(props: { readonly choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number } }) {
  const n = props.choice.remaining;
  const cards = n === 1 ? "a card" : `${n} cards`;
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", left: 0, right: 0, top: -64, textAlign: "center", fontSize: "var(--fs-xl)", pointerEvents: "none" }}>
      <span style={{ background: "var(--ink)", padding: "8px 20px", borderRadius: 8, border: "1px solid var(--focus)" }}>{props.choice.choice === "topdeck" ? `Put ${cards} on top of your draw pile` : `Exhaust ${cards}`}</span>
    </span>
  );
}

/** The Powers in play: each a small name that says what it does when pointed at. */
function Powers(props: { readonly cards: readonly { readonly uid: number; readonly name: string; readonly text: string }[]; readonly x: number; readonly y: number }) {
  return (
    <div data-region="powers" className="col" style={{ position: "absolute", left: props.x, top: props.y, gap: 6, zIndex: "var(--z-live)" }}>
      {props.cards.map((c) => <PowerTag key={c.uid} name={c.name} text={c.text} />)}
    </div>
  );
}
function PowerTag(props: { readonly name: string; readonly text: string }) {
  const tip = useTip({ title: props.name, line: props.text });
  return <span {...tip} className="display" style={{ display: "inline-flex", gap: 6, alignItems: "center", padding: "3px 10px", background: "var(--ink)", border: "1px solid var(--line)", borderRadius: 6 }}><Glyph name="act" size={16} />{props.name}</span>;
}

/** A foe where its figure stands: pointing at it says what its plate says. */
function FigureTip(props: { readonly name: string; readonly line: string; readonly rect: Rect }) {
  const tip = useTip({ title: props.name, line: props.line });
  return <span {...tip} aria-hidden="true" style={at(props.rect)} />;
}

/** What the end of the turn leaves you with, from the engine's own count of what is coming. */
function EndSays(props: { readonly hp: number; readonly takes: number }) {
  const left = Math.max(0, props.hp - props.takes);
  return (
    <span data-region="end-says" className="display" style={{ position: "absolute", right: 20, bottom: 98, fontSize: "var(--fs-lg)", ...(left === 0 ? { color: "var(--hot)" } : {}) }}>
      {props.takes === 0 ? "No damage" : left === 0 ? "You die" : <>Health {props.hp} &rarr; {left}</>}
    </span>
  );
}

/** What the held card would do to a foe: its health after, or that it falls. */
function PlaySays(props: { readonly hp: number; readonly after: number; readonly x: number; readonly y: number }) {
  return <span data-region="play-says" className="display" style={{ position: "absolute", left: props.x, top: props.y, transform: "translate(-50%, 0)", padding: "2px 10px", fontSize: "var(--fs-lg)", background: "var(--focus)", color: "var(--ink)", borderRadius: 6, zIndex: "var(--z-live)", whiteSpace: "nowrap" }}>{props.after <= 0 ? "Falls" : <>{props.hp} &rarr; {props.after}</>}</span>;
}

/** The layout a page of the run stands in: its window and the dressed bar's height over it, or none. */
export function framedOf(dress: Dress | null, box: Props["box"], o: Parameters<Dress["bar"]>[0]): { readonly window: Layout["window"]; readonly bar: number } | null {
  if (dress === null) return null;
  return { window: dress.frame.window(box), bar: BAR_H + (dress.bar(o).progress === undefined ? 0 : PROGRESS_H) };
}

/** The relics the run holds, in the run bar: each a small picture that says its name and what it does when pointed at. */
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

/**
 * A card with a target, picked up by a press and then played on its target, with the tooltip that says so (ask
 * T7-tip-every-control: it was the one control of the hand with none). With one target to be for (`one`, its play
 * there), Enter plays it at once: its button takes the keys alone, and its slot in the hand takes a pointer's press.
 */
function AimButton(props: { readonly card: HandCard; readonly plays: number; readonly one: ActionKey | null; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const tip = useTip({ title: props.card.name, line: props.plays === 0 ? "It can't be played now." : props.aimed ? "Now pick its target, or press it again to put it back." : "Drag it onto its target, or pick it up and then pick its target." });
  if (props.one !== null)
    return (
      <ActionButton keyboardOnly actionKey={props.one} control="aim" tip={tip} style={props.style} attrs={props.aimed ? { ...props.attrs, "data-selected": "true" } : props.attrs}>
        {props.children}
      </ActionButton>
    );
  return (
    <UiButton control="aim" label={props.card.name} disabled={props.plays === 0} selected={props.aimed} onClick={props.onPick} style={props.style} attrs={props.attrs} tip={tip}>
      {props.children}
    </UiButton>
  );
}

/**
 * A picked-up card's play on a target by a press on the target's figure, its drop's whole box under its plate (the
 * plate, drawn over it, takes the same press). Out of the Tab order: the plate is the keys' stop.
 */
function AimAt(props: { readonly card: string; readonly target: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.target, line: `Press to play ${props.card} on ${props.target}.` });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>{null}</ActionButton>;
}

/** How far a fanned card's whole face is drawn above its spine, in design px, when it is shown (the peek). */
const PEEK_LIFT = 44;

/**
 * A fanned card's whole face, drawn above its slot over the row while it is pointed at, focused or picked: its name,
 * its picture and its text, which its spine leaves out. It takes no pointer, so the row under it is pressed as before.
 */
export function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number }) {
  const left = Math.max(0, Math.min(props.room - CARD.w, props.slot.x));
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - PEEK_LIFT, width: CARD.w, height: CARD.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceOf(props.card, -1)} w={CARD.w} h={CARD.h} zone="peek" playable={props.card.playable} kindWord={false} />
    </div>
  );
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const [peek, setPeek] = useState<number | null>(null);
  const touched = useRef(false);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  // Until the replay has folded the fight's start in (a step that cuts to the fight through another cut: a day ends,
  // then its first fight), nothing of it is dealt: no enemy stands, the hand is empty and the numbers are blank.
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies.map((e) => e.uid), framedOf(dress, box, o));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  const aim = m.aim;
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const openKey = aimKeys.find((k) => k.target === null)?.key ?? null;
  const aimName = aim === null ? "" : (presentedHand(m)?.hand.find((x) => x.uid === aim)?.name ?? "the card");
  // The card held now, by a drag or picked up by a press: every target it can be played on is ringed while it is.
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  const end = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  // The hand and its piles as the replay folds them: the turn's discards leave and its draws come in on their cues.
  const held = presentedHand(m)!;
  const act = (key: ActionKey) => send({ kind: "act", key });
  // A card is played by a deliberate drop (on its target, or on the stage) or by Enter once focused, never by a press or
  // a touch alone (the shell's hand, gfx/input/hand.spec.ts): a press picks up a card with a target, one or more.
  const pick = (uid: number) => {
    if (playsOf(m.legal, uid).length > 0) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  };
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid,
      from: "hand",
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked: () => m.shell.replayKind === "other",
      onDrop: (card, target) => {
        const plays = playsOf(m.legal, card);
        const key = playAt(plays, target);
        if (key !== null) {
          act(key);
          return "taken";
        }
        // A card with several targets to be for, let go on the open stage: picked up, its targets ringed for a press.
        if (target === "stage" && aims(plays)) {
          send({ kind: "local", msg: { t: "aim", card } });
          return "taken";
        }
        return "none";
      },
    });
  };
  const hero = placed(HERO);
  // The row's slots, and the card shown whole above a fanned row: the one pointed at or focused, else the one picked.
  const slots = l.slots(held.hand.length);
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : held.hand.findIndex((x) => x.uid === peekUid);
  const peeked = peekAt < 0 || slots[peekAt]?.spine !== true ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  // A choice from the hand the engine waits on (a card to put on top, to exhaust): the hand's cards answer it.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar) }}
        {...(dress === null ? {} : { dress: dress.bar(o), middle: dress.middle?.(o) })}
        left={<BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`Gold ${o.run.gold}`} tip={{ title: `${o.run.gold} gold`, line: "Spent between fights." }} />}
        right={
          <>
            <BarItem glyph="deck" n={o.run.deck.length} valueOf="deck" label={`Deck ${o.run.deck.length}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: "Every card you own." }} />
            <Held o={o} />
            <BehindItem o={o} />
            {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "Every stop of the act and the paths between them." }} />}
          </>
        }
        variant={o.run.tuning?.name ?? null}
      />
      {/* The stage takes a card dropped on no one: a play with no target. */}
      <div data-drop="stage" aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {openKey !== null && <AimAt card={aimName} target="the open road" actionKey={openKey} rect={l.stage} />}
      <Powers cards={enc.habits.map((h) => ({ uid: h.uid as unknown as number, name: h.name, text: h.text }))} x={l.stage.x + 16} y={l.stage.y + 16} />
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} />
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const key = aimKeys.find((k) => k.target === e.uid)?.key ?? null;
        const ringed = heldFor.some((k) => k.target === e.uid);
        const plate = enemyPlate(e, v, enc.intentsHidden);
        const dropRect = dropRectOf(f);
        return (
          <div key={e.uid}>
            {/* Where a card is dropped on this enemy: its figure on the stage down to its plate. */}
            <div data-drop={enemyId(e.uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none" }} />
            <FigureTip name={e.name} line={plate.tip ?? ""} rect={dropRect} />
            {key !== null && <AimAt card={aimName} target={e.name} actionKey={key} rect={dropRect} />}
            <IntentRow figure={plate.figure} intent={plate.intent} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={f.plate} actionKey={key} style={ringed ? AIMED_LOOK : undefined} />
            {heldFor.map((k) => ((o as Tried).tries?.[k.key as string]?.[e.uid] === undefined || (k.target !== null && k.target !== e.uid) || (o as Tried).tries![k.key as string]![e.uid] === e.hp ? null : <PlaySays key={k.key as string} hp={plate.hp} after={(o as Tried).tries![k.key as string]![e.uid]!} x={f.feet.x} y={f.plate.y - 44} />))}
          </div>
        );
      })}
      {caption !== null && <Captions lines={[caption]} style={{ position: "absolute", left: l.window.x + 16, width: l.window.w - 32, top: l.window.y + 12 }} />}
      <div
        data-region="band"
        style={
          dress === null
            ? { position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)" }
            : { position: "absolute", left: l.window.x, width: l.window.w, top: l.bandTop, height: l.window.y + l.window.h - l.bandTop, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }
        }
      >
        <div className="col" style={{ position: "absolute", left: 20, top: 24, gap: 14 }}>
          {/* X4b: a game with no energy pool shows none (core chassis.ts unusedParts, the observation's `unused`). */}
          {enc.unused?.includes("energy") === true ? null : <Counter glyph="energy" n={v === null || v.turn === 0 ? null : v.energy} of={enc.energyPerTurn} title="Energy" line="Pays for the cards you play this turn." valueOf="energy" />}
          <Counter glyph="draw" n={held.draw} title="Draw pile" line="Cards still to draw." valueOf="draw" zone="draw" onOpen={() => send({ kind: "drawer", open: "draw" })} />
          <Counter glyph="discard" n={held.discard} title="Discard pile" line="Played and spent cards." valueOf="discard" zone="discard" onOpen={() => send({ kind: "drawer", open: "discard" })} />
        </div>
        {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
        <div data-zone="hand" style={{ position: "absolute", left: l.hand.x - (dress === null ? 0 : l.window.x), top: 18, width: l.hand.w, height: l.hand.h, isolation: "isolate" }}>
          {slots.map((r, i) => {
            const h = held.hand[i];
            const at = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1 } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            // An empty slot draws nothing, the cards keeping their places (ask T7-hand-wells: a dashed well the size of a
            // card read as a missing card).
            if (h === undefined) return null;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const face = <Card face={faceOf(h)} w={r.w} h={r.h} zone="hand" playable={choice === null ? h.playable : chosen !== null} kindWord={false} tips selected={aim === h.uid} spine={r.spine} inSight={r.inSight} says={choice === null ? costSays(h, plays, enc) : choiceSays(h.uid, chosen)} onPointerDown={plays.length > 0 ? drag(h.uid) : undefined} />;
            // Every card of the row is one of a fan of like controls (the covered check reads `data-fan`).
            const fan = { "data-fan": "hand" };
            const one = soleTargetPlay(plays);
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : plays.length === 1 && plays[0]!.target === null ? (
                <ActionButton keyboardOnly actionKey={plays[0]!.key} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : (
                <AimButton card={h} plays={plays.length} one={one} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimButton>
              );
            // A fanned card shows its whole face when pointed at or focused (the peek); a touch picks it first, so a
            // finger sees the card; no touch plays it (a drop does, or Enter once focused). A pointer's press on a card
            // with one target to be for picks it up here, its button taking the keys alone.
            return (
              <div
                key={h.uid}
                style={at}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(h.uid)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setPeek((p) => (p === h.uid ? null : p))}
                onFocus={() => setPeek(h.uid)}
                onBlur={() => setPeek((p) => (p === h.uid ? null : p))}
                onPointerDownCapture={(e) => (touched.current = e.pointerType === "touch")}
                onClickCapture={(e) => {
                  if (e.detail !== 0 && (one !== null || plays.some((x) => x.target === null))) {
                    e.preventDefault();
                    e.stopPropagation();
                    pick(h.uid);
                    return;
                  }
                  if (e.detail === 0 || !r.spine || !touched.current || aim === h.uid || choice !== null) return;
                  e.preventDefault();
                  e.stopPropagation();
                  send({ kind: "local", msg: { t: "aim", card: h.uid } });
                }}
              >
                {control}
              </div>
            );
          })}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} />}
        </div>
        {choice !== null && <ChoicePrompt choice={choice} />}
        {choice === null && end !== null && <EndSays hp={hp} takes={enc.incoming.afterBlock} />}
        <div className="row" style={{ position: "absolute", right: 20, bottom: 24, alignItems: "center", gap: 10 }}>
          <UndoButton />
          {done !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ minWidth: 140, minHeight: 64, fontSize: "var(--fs-xl)" }}>
              DONE
            </ActionButton>
          ) : (
            <ActionButton actionKey={end} moveOn="end-turn" control="end-turn" style={{ minWidth: 140, minHeight: 64, fontSize: "var(--fs-xl)" }}>
              {dress?.endTurn === undefined ? (
                "END TURN"
              ) : (
                // The drawing over the words, so the control keeps the column's width (table.tsx END_COLUMN).
                <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, lineHeight: 1.1 }}>
                  {dress.endTurn}
                  <span>END TURN</span>
                </span>
              )}
            </ActionButton>
          )}
        </div>
      </div>
      <DragLayer faceOf={(uid) => {
        const h = held.hand.find((x) => x.uid === uid);
        return h === undefined ? null : faceOf(h);
      }} />
    </div>
  );
}
