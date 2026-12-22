// The fight's page. A card is played by a full drag, or picked up by a press and then put where it goes by a press there;
// a press on the card again puts it back, and no press on a card ever plays it (LN4015, the owner on this game,
// 2026-12-12: "sometimes I will click on a card and I don't actually want to play it"). A card with no target goes on the
// stage; a card with one on its target (its plate or its figure), or by a drag on the stage too when one target is all it
// can be for (LN503). While a card is held, by a drag or a press, everywhere it can go is ringed, and a picked one says
// so in a line. Enter plays a focused card that has one play.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EncounterView, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { InPlay } from "../../../packages/shell/src/ui/InPlay.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PlayHere, PlayRing, WhereItGoes } from "../../../packages/shell/src/ui/PlayHere.tsx";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BarItem, PROGRESS_H, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Dress } from "./dress.tsx";
import type { Shape } from "./engine.tsx";
import type { TurnEnd } from "./turn-end.ts";
import type { Layout } from "./table.tsx";
import { BehindItem } from "./grid.tsx";
import type { WickView } from "../mechanics/wick.ts";
import { WICK_TUNING, wickOf } from "../mechanics/wick.ts";
import { LanternItem, LanternStake, numbers } from "./lantern.tsx";
import { useWhyNot } from "./wiki.tsx";
import { Loss, outcomeOf, useOver } from "./outcome.tsx";
import type { HandCard } from "./table.tsx";
import { BAR_H, END_W, HERO, SLOT, encounterOf, enemyId, enemyPlate, faceOf, heroPlate, intentOf, layoutOf, marksOf, presentedHand } from "./table.tsx";

type Props = ViewProps<Shape>;

export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, target: l.action.target }] : []));
}

/** Whether a card's plays are each at a target. */
export const aims = (plays: readonly { readonly target: number | null }[]): boolean => plays.length > 0 && plays.every((x) => x.target !== null);

/** A card's one play, which Enter makes at once on the card focused; null with several targets to pick from (Enter picks it up) or none. */
export const solePlay = (plays: readonly { readonly key: ActionKey }[]): ActionKey | null => (plays.length === 1 ? plays[0]!.key : null);

/**
 * The play a card dropped on `target` (a `data-drop`) takes: a card with no target wherever on the stage it is dropped;
 * a card with one on the target it is dropped on, or anywhere on the stage when one target is all it can be for. Null
 * for a drop that plays nothing.
 */
export function playAt(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], target: string | null): ActionKey | null {
  if (target === null) return null;
  const on = plays.find((x) => (x.target === null ? true : enemyId(x.target) === target));
  if (on !== undefined) return on.key;
  return target === "stage" ? solePlay(plays) : null;
}

/** An enemy's plate while the card held can be played on it. */
export const AIMED_LOOK = { outline: "3px solid var(--focus)", outlineOffset: 2 } as const;

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
export function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === "hand" ? d.uid : null;
}

export function costSays(h: HandCard, plays: readonly { readonly key: ActionKey }[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (h.cost === null || plays.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: h.cost, on: plays.map((p) => p.key) };
}

export function endTurnKey(legal: readonly Legal<Shape>[]): ActionKey | null {
  return legal.find((l) => l.action.t === "endTurn" && l.action.payload === "")?.key ?? null;
}

function Counter(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly valueOf: string; readonly zone?: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "var(--fs-xl)" }}>
      <Glyph name={props.glyph} size={26} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
    </span>
  );
}

function Reminder(props: { readonly glyph: string; readonly title: string; readonly lines: readonly string[]; readonly valueOf: string }) {
  const line = props.lines.join(" · ");
  const tip = useTip({ title: props.title, line });
  if (props.lines.length === 0) return null;
  return (
    <span {...tip} role="img" aria-label={`${props.title}. ${line}`} className="display row" style={{ alignItems: "center", gap: 6, fontSize: "var(--fs-md)", color: "var(--line)" }}>
      <Glyph name={props.glyph} size={20} />
      <span data-value-of={props.valueOf} style={{ color: "var(--paper)" }}>{props.lines.length}</span>
      {props.title}
    </span>
  );
}

/** What the plays of this turn have left standing, beside what waits for the next. */
function waitsNow(w: WickView | null): string[] {
  if (w === null) return [];
  return [
    ...(w.twice > 0 ? [w.twice === 1 ? "Your next card happens twice" : `Your next ${w.twice} cards happen twice`] : []),
    ...(w.wave > 0 ? [`A foe takes ${w.wave === 1 ? "" : `${w.wave} times `}what your Block stops`] : []),
    ...(w.raft > 0 ? [w.raft === 1 ? "Your Block stays this turn" : `Your Block stays for ${w.raft} turns`] : []),
  ];
}

function Reminders({ enc }: { readonly enc: EncounterView }) {
  return (
    <div className="col" style={{ position: "absolute", right: 20, top: 18, gap: 7, alignItems: "flex-end" }}>
      <Reminder glyph="later" title="Now" valueOf="this-turn" lines={waitsNow(wickOf(enc))} />
      <Reminder glyph="later" title="Next turn" valueOf="next-turn" lines={enc.nextTurn.map(line => line.replace(/^Next turn: /, ""))} />
    </div>
  );
}

function ChoicePrompt(props: { readonly choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; readonly own?: { readonly ev: string } } }) {
  const top = props.choice.choice === "topdeck";
  return (
    <span role="status" data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", right: 20, bottom: 98, fontSize: "var(--fs-md)", color: "var(--focus)" }}>
      {top ? "Pick" : props.choice.own?.ev === "burnUpTo" ? "Burn up to" : "Burn"} <span data-value-of="choice-left">{props.choice.remaining}</span>{top && " to draw next"}
    </span>
  );
}

/** The health ending the turn now costs, on the button that ends it. */
export function costSaid(end: TurnEnd, hp: number, unknown: boolean): { readonly short: string; readonly line: string } {
  const lost = end.hits + end.bleeds + end.candle;
  const parts = [...(end.candle > 0 ? [`${end.candle} from Black Candle`] : []), ...(end.hits > 0 ? [`${end.hits} from attacks after Block`] : []), ...(end.bleeds > 0 ? [`${end.bleeds} from Bleeding`] : [])];
  const least = unknown ? "at least " : "";
  if (lost >= hp) return { short: "You will fall", line: `You lose ${least}${lost} health: ${parts.join(", ")}. You have ${hp}.` };
  return { short: lost === 0 ? (unknown ? "Attacks unknown" : "No damage") : `−${lost}${unknown ? " or more" : ""} health`, line: lost === 0 ? (unknown ? "Some attacks are unknown." : "No attack gets past your Block.") : `You lose ${least}${lost} health: ${parts.join(", ")}.` };
}

/** What ending the turn on this energy does with the wick, on the button (`short`) and in its words. */
export function wickSaid(rule: WickView | null, { energy, statuses }: Pick<EncounterView, "energy" | "statuses">): { readonly lit: boolean; readonly out: boolean; readonly short: string; readonly line: string } {
  const ones = rule?.ones ?? [1], flame = rule?.spark ?? WICK_TUNING.spark, lit = ones.includes(energy);
  if (lit) return { lit, out: false, short: `Wick lit • +${flame} Flame`, line: `The wick lights. Gain ${flame} Flame.` };
  if (rule?.everyWin === true && (rule.lit > 0 || (statuses["grit"] ?? 0) > 0)) return { lit, out: true, short: "Your light goes out", line: `Your lantern goes out, and all your Flame. End with exactly ${numbers(ones)} energy to keep them.` };
  return { lit, out: false, short: `${numbers(ones)} energy → +${flame} Flame`, line: `End with exactly ${numbers(ones)} energy for ${flame} Flame.` };
}

function EndTurn({ o, enc, action, dress }: { readonly o: Shape["obs"]; readonly enc: EncounterView; readonly action: ActionKey | null; readonly dress: Dress | null }) {
  const cost = costSaid(o.turnEnd ?? { hits: enc.incoming.afterBlock, bleeds: 0, candle: 0 }, o.run.hp, enc.incoming.unknown.length > 0);
  const wick = wickSaid(wickOf(enc), enc);
  const tip = useTip({ title: "End turn", line: `${cost.line} ${wick.line}` });
  return (
    <ActionButton actionKey={action} moveOn="end-turn" control="end-turn" tip={tip} style={{ minWidth: 140, minHeight: 64, fontSize: "var(--fs-xl)" }}>
      <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, lineHeight: 1.1 }}>
        {dress?.endTurn}
        <span>END TURN</span>
        <small data-region="turn-cost" style={{ fontSize: 17 }}>{cost.short}</small>
        {dress?.endTurn === undefined && <small data-region="turn-wick" style={{ fontSize: 15, color: wick.lit ? "var(--focus)" : wick.out ? "var(--danger)" : undefined }}>{wick.short}</small>}
      </span>
    </ActionButton>
  );
}

export function framedOf(dress: Dress | null, box: Props["box"], o: Parameters<Dress["bar"]>[0]): { readonly window: Layout["window"]; readonly bar: number } | null {
  if (dress === null) return null;
  return { window: dress.frame.window(box), bar: BAR_H + (dress.bar(o).progress === undefined ? 0 : PROGRESS_H) };
}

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
 * A card of the hand, picked up by a press and then played where it goes, with the tooltip that says so. With one play
 * (`one`), Enter makes it at once: its button takes the keys alone, and its slot in the hand takes a pointer's press.
 * Regression (LN4015, 2026-12-22): a card with one play, a card with no target or any card against one foe, took no press
 * at all, so it could only be dragged.
 */
function AimButton(props: { readonly card: HandCard; readonly rule: string | undefined; readonly plays: number; readonly one: ActionKey | null; readonly goes: "target" | "stage"; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  const place = props.goes === "stage" ? "the sea" : "a foe";
  const how = props.aimed ? `Now press ${place}, or press the card again to put it back.` : `Drag it onto ${place}, or press it and then ${place}.`;
  // The face shows the number the card makes now; the tooltip says the rule the number comes from.
  const tip = useTip({ title: cardLabel(props.card), ...useWhyNot(props.card, props.plays, props.rule ?? props.card.text, how) });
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

/** A picked-up card's play on a target by a press on its figure (its plate takes the same press, and is the keys' stop). */
function AimAt(props: { readonly card: string; readonly target: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.target, line: `Press to play ${props.card} on ${props.target}.` });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>{null}</ActionButton>;
}

const PEEK_LIFT = 44;

/** Identify each card even when the visible strip is narrower than its title bar. */
function Spine({ card, width }: { readonly card: HandCard; readonly width: number }) {
  const fx = useStore().fx;
  const flying = () => fx.flying(card.uid);
  const hidden = useSyncExternalStore(fx.subscribe, flying, flying);
  const title = cardLabel(card);
  const room = width - 10;
  const longest = Math.max(...title.split(/\s+/).map(word => word.length));
  const size = Math.max(11, Math.min(14, Math.floor(room / (longest * 0.65))));
  const name = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = name.current;
    if (el === null) return;
    // Keep a long single word such as Searchlight whole, even with ten cards.
    el.style.transform = el.scrollWidth > room ? `scaleX(${room / el.scrollWidth})` : "";
  }, [title, room]);
  return (
    <span aria-hidden="true" data-spine-marks="" style={{ position: "absolute", left: 5, top: 64, width: room, bottom: 7, display: "flex", flexDirection: "column", alignItems: "center", color: "var(--on-card)", pointerEvents: "none", visibility: hidden ? "hidden" : "visible" }}>
      <Art artKey={`card/${card.card}`} w={110} h={55} style={{ height: 49, borderRadius: 2 }} />
      {room >= 50 && <span ref={name} data-spine-name="" className="display" style={{ margin: "auto", maxWidth: "100%", fontSize: size, lineHeight: 1.15, textAlign: "center", textWrap: "balance", transformOrigin: "left" }}>{title}</span>}
    </span>
  );
}

export function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number }) {
  const left = Math.max(0, Math.min(props.room - SLOT.w, props.slot.x));
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - PEEK_LIFT, width: SLOT.w, height: SLOT.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--ink))" }}>
      <Card face={faceOf(props.card, -1)} w={SLOT.w} h={SLOT.h} zone="peek" playable={props.card.playable} kindWord={props.card.type === "habit"} />
    </div>
  );
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const [peek, setPeek] = useState<number | null>(null);
  const touched = useRef(false);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const over = useOver();
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies, framedOf(dress, box, o));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  const aim = m.aim;
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const aimName = aim === null ? "" : (presentedHand(m)?.hand.find((x) => x.uid === aim)?.name ?? "the card");
  const aimStage = aimKeys.find((k) => k.target === null)?.key ?? null;
  // The card held now, by a drag or picked up by a press: everywhere it can be played is ringed while it is.
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  // What the play in hand would do: where the card is dragged now, on the stage it was picked up for, or under the pointer if it needs no foe.
  const tried = outcomeOf(m.obs, dragged !== null ? playAt(heldFor, over) : (aimStage ?? (peek === null ? null : (playsOf(m.legal, peek).find((k) => k.target === null)?.key ?? null))));
  const end = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  const held = presentedHand(m)!;
  const act = (key: ActionKey) => send({ kind: "act", key });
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
  const slots = l.slots(held.hand.length);
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : held.hand.findIndex((x) => x.uid === peekUid);
  const peeked = peekAt < 0 || slots[peekAt]?.spine !== true ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  // Where the picked card stands, for its line: lifted where its whole face is over a fanned row.
  const picked = aim === null ? undefined : slots[held.hand.findIndex((x) => x.uid === aim)];
  const aimSlot = picked === undefined ? null : { ...picked, y: picked.y - (peeked?.card.uid === aim ? PEEK_LIFT : 0) };
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const rules = new Map(o.run.deck.map((c) => [c.uid as unknown as number, c.text]));
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar), background: "linear-gradient(to bottom, #040b1af2, #040b1acc)", borderColor: "#7fc4cc3d" }}
        middle={<span>{enc.case.name}</span>}
        left={<BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={`Gold ${o.run.gold}`} tip={{ title: `${o.run.gold} gold`, line: "Spent between fights." }} />}
        right={
          <>
            <BarItem glyph="deck" n={o.run.deck.length} valueOf="deck" label={`Deck ${o.run.deck.length}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: "Every card you own." }} />
            <LanternItem lantern={o.lantern} />
            <Held o={o} />
            <BehindItem o={o} />
            {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "Every stop of the act and the paths between them." }} />}
          </>
        }
        variant={o.run.tuning?.name ?? null}
      />
      <div data-drop="stage" aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      <div data-at-once="" style={{ display: "contents" }}>
        {aimStage !== null ? <PlayHere card={aimName} actionKey={aimStage} rect={l.stage} /> : heldFor.some((k) => k.target === null) && <PlayRing rect={l.stage} />}
      </div>
      {held.inPlay.length > 0 && <InPlay faces={held.inPlay} fired={m.fired} phone={false} zone="habits" style={{ position: "absolute", left: l.inPlay.x, top: l.inPlay.y, width: l.inPlay.w }} />}
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} />
      {tried !== null && <Loss at={hero} n={tried.you} />}
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const key = aimKeys.find((k) => k.target === e.uid)?.key ?? null;
        const ringed = heldFor.some((k) => k.target === e.uid);
        const plate = enemyPlate(e, v, enc.intentsHidden, marksOf(o, e.uid));
        const would = tried ?? outcomeOf(m.obs, key);
        const taken = would?.foes[e.uid];
        // Its move as the play would leave it, ringed like the card's targets where it is not the move it has now.
        const next = would?.next[e.uid];
        const then = next == null ? plate.intent : intentOf(next, enc.intentsHidden, plate.page);
        const turns = JSON.stringify(then) !== JSON.stringify(plate.intent);
        const dropRect: Rect = { x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y };
        return (
          <div key={e.uid} data-at-once="">
            <div data-drop={enemyId(e.uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none" }} />
            {key !== null && <AimAt card={aimName} target={e.name} actionKey={key} rect={dropRect} />}
            <IntentRow figure={plate.figure} intent={then} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...(turns ? { ...AIMED_LOOK, borderRadius: 8 } : {}) }} />
            <Plate plate={plate} name={e.name} rect={f.plate} actionKey={key} style={ringed ? AIMED_LOOK : undefined} />
            {taken !== undefined && <Loss at={f} n={taken.lost} falls={taken.falls} />}
          </div>
        );
      })}
      {caption !== null && <Captions lines={[caption]} style={{ position: "absolute", left: l.window.x + 16, width: l.window.w - 32, top: l.window.y + 12 }} />}
      {/* The hand lies over the sea on a shade of its own, dark enough under every word that no light beneath reaches it. */}
      {dress === null && <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, top: l.bandTop - 34, bottom: 0, background: "linear-gradient(to bottom, #040b1a00, #040b1ab3 40px, #040b1ad9 74px, #040b1af5)", pointerEvents: "none" }} />}
      <div
        data-region="band"
        style={
          dress === null
            ? { position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0 }
            : { position: "absolute", left: l.window.x, width: l.window.w, top: l.bandTop, height: l.window.y + l.window.h - l.bandTop, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }
        }
      >
        <div className="col" style={{ position: "absolute", left: 20, top: 22, gap: 11 }}>
          {enc.unused?.includes("energy") === true ? null : <Counter glyph="energy" n={v === null || v.turn === 0 ? null : v.energy} title="Energy" line="Pays for the cards you play this turn." valueOf="energy" />}
          <Counter glyph="draw" n={held.draw} title="Draw pile" line={held.top.length === 0 ? "Cards still to draw." : `Draw next in this order — ${held.top.join(", ")}.`} valueOf="draw" zone="draw" />
          <Counter glyph="discard" n={held.discard} title="Discard pile" line="These cards can be drawn again after a shuffle." valueOf="discard" zone="discard" />
          <Counter glyph="exhausted" n={held.exhausted} title="Burned" line="Cards out of this fight." valueOf="exhausted" zone="exhausted" />
        </div>
        <div data-zone="hand" style={{ position: "absolute", left: l.hand.x - (dress === null ? 0 : l.window.x), top: 18, width: l.hand.w, height: l.hand.h }}>
          {slots.map((r, i) => {
            const h = held.hand[i];
            const at = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1 } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            if (h === undefined) return <div key={`slot-${i}`} aria-hidden="true" data-slot={i} style={{ ...at, border: "var(--stroke-hair) dashed var(--line)", borderRadius: 8, opacity: 0.5 }} />;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const face = <Card face={faceOf(h)} w={r.w} h={r.h} zone="hand" playable={choice === null ? h.playable : chosen !== null} kindWord={h.type === "habit"} tips selected={aim === h.uid} spine={r.spine} says={costSays(h, plays, enc)} onPointerDown={plays.length > 0 ? drag(h.uid) : undefined} />;
            const fan = { "data-fan": "hand" };
            const one = solePlay(plays);
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : (
                <AimButton card={h} rule={rules.get(h.uid)} plays={plays.length} one={one} goes={plays.some((x) => x.target === null) ? "stage" : "target"} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimButton>
              );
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
                  if (e.detail !== 0 && one !== null) {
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
                {r.spine && <Spine card={h} width={r.inSight} />}
              </div>
            );
          })}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} />}
          {aimSlot !== null && <WhereItGoes card={aimSlot} room={l.hand.w} />}
        </div>
        <Reminders enc={enc} />
        {choice !== null && <ChoicePrompt choice={choice} />}
        {/* Undo and the lantern stand over the button, inside its width, so a hand of ten cards never covers them. */}
        <div style={{ position: "absolute", right: 20, bottom: 24, width: END_W, display: "grid", justifyItems: "stretch", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}>
            <UndoButton />
            {choice === null && <LanternStake lantern={o.lantern} wick={wickOf(enc)} />}
          </div>
          {done !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ minHeight: 64, fontSize: "var(--fs-xl)" }}>
              DONE
            </ActionButton>
          ) : choice !== null ? null : <EndTurn o={o} enc={enc} action={end} dress={dress} />}
        </div>
      </div>
      <DragLayer faceOf={(uid) => {
        const h = held.hand.find((x) => x.uid === uid);
        return h === undefined ? null : faceOf(h);
      }} />
    </div>
  );
}
