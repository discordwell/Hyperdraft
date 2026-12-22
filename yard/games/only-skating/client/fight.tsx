// The fight's page (packages/shell/src/game.ts `Views.fight`; T7 r1, the fight unit, 2026-12-14), over the stage the
// shell draws from table.tsx `sceneOf`. The packet's section 4 and the mechanic page's sections 2 to 4:
//
// - the run bar (bar.tsx), Scuff's plate under her feet with her marks and the debts' crack, each foe's plate with its
//   statuses and what it holds of hers, its intent over its head as glyph and number, and its landing mark at its feet
//   (at the Last Park, Skate with her beside Velvet's while it is listed);
// - the line under her plate (line.tsx): the bar of four kinds, Grip and the counter; dragged onto a foe to land it, every
//   foe it can land on ringed while it is held (LN503);
// - the band: Energy as a skate wheel, the piles, the hand of taped cut-outs, UNDO and the kicktail sticker.
//
// A card is played by a full drag, or picked up by a press and then put where it goes by a press there; a press on the
// card again puts it back, and no press on a card ever plays it (LN4015, the owner, 2026-12-12: "I need to drag it fully
// to make it clear that I want to play"). A card with no target goes on the stage; a card with one on its foe (its plate
// or its figure), or by a drag on the stage too when one foe is all it can be for. While a card is held, by a drag or a
// press, everywhere it can go is ringed, and a picked one says so in a line. Words at rest are the cards'
// names, "Energy" and the sticker's two (L60, L108); every sentence is behind a hover (L74). Nothing of the fight is
// drawn before the presented view holds it, and a number not dealt yet is blank, never 0.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import type { ActionKey, Legal, Rect, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import type { Said as Line_ } from "../../../packages/shell/src/ui/Caption.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PlayHere, PlayRing, WhereItGoes } from "../../../packages/shell/src/ui/PlayHere.tsx";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { game } from "../content/index.ts";
import { OWNER_LINE } from "../mechanics/debt/observe.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import { RunBar } from "./bar.tsx";
import type { LineChip } from "./line.tsx";
import { LINE_UID, LandMark, Line, SkateMark, Sticker, bibleWord, landings, lineFace, offWords, skateEnd } from "./line.tsx";
import { godName } from "./offer.tsx";
import type { FightLayout, FightMech, Keys, Kind, LineView, Said, Shape, SkateObs } from "./shape.tsx";
import { DROP, VALUE, ZONE, mechOf, pageObs } from "./shape.tsx";
import type { HandCard } from "./table.tsx";
import { BAR_H, encounterOf, faceOf, foePlate, heroPlate, intentOf, laidFoes, layoutFor, placeOf, presentedHand, saidRect, slotsOf, standing } from "./table.tsx";

type Props = ViewProps<Shape>;

/**
 * A part drawn over the stage on its own layer from the first frame: the plates and the line changed what they are
 * composited with during a fight's first replay and kept it, so a replay's picture differed from the next by an edge
 * pixel of a health bar and of the line (stage-contract.spec.ts, "a replay draws the same twice"; T7 r1 fixer,
 * 2026-12-15).
 */
export const OWN_LAYER = { willChange: "transform" } as const;

/** A foe's plate while the card picked up can be played on it: ringed in her rose. */
export const AIMED_LOOK = { outline: "3px solid var(--hot)", outlineOffset: 2 } as const;

/** The stage while a card with no foe is held: ringed in the same rose. */
const STAGE_RING = { borderColor: "var(--hot)" } as const;

/** A card's size when its whole face is shown over a fanned row (the peek). */
const CARD = { w: 120, h: 170 } as const;

/** The plays of a card: its keys, each with its target (null: none). */
export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && (l.action.card as number) === uid ? [{ key: l.key, target: l.action.target === null ? null : (l.action.target as number) }] : []));
}

/** Whether a card's plays are each at a foe (Pressure Flip, Carve). */
export const aims = (plays: readonly { readonly target: number | null }[]): boolean => plays.length > 0 && plays.every((x) => x.target !== null);

/**
 * The play a card dropped on `target` (a `data-drop`) takes: a card with no target wherever on the stage it is dropped,
 * a foe's place included; a card with one on the foe it is dropped on, or anywhere on the stage when one foe is all it
 * can be for. Null for a drop that plays nothing.
 *
 * The owner's play, 2026-12-19 ("I can't seem to play pressure flip!"): in a fight of one foe, Pressure Flip dragged up
 * onto the stage, as every card with no target is played, sprang back with no word of why.
 */
export function playAt(plays: readonly { readonly key: ActionKey; readonly target: number | null }[], target: string | null): ActionKey | null {
  if (target === null) return null;
  const on = plays.find((x) => (x.target === null ? true : DROP.foe(x.target) === target));
  if (on !== undefined) return on.key;
  return target === DROP.stage ? soleFoePlay(plays) : null;
}

/**
 * A card's one play, which Enter makes at once on the card focused; null with several foes to pick from (Enter picks it
 * up) or none. The keys played such a card at once before a press picked it up, and keep doing so (asked 2026-12-19).
 */
export const solePlay = (plays: readonly { readonly key: ActionKey }[]): ActionKey | null => (plays.length === 1 ? plays[0]!.key : null);

/** A card that takes a foe, when one foe is all it can be for: its one play there, which a drop anywhere on the stage makes; null otherwise. */
export function soleFoePlay(plays: readonly { readonly key: ActionKey; readonly target: number | null }[]): ActionKey | null {
  return plays.length === 1 && plays[0]!.target !== null ? plays[0]!.key : null;
}

/** Where a card or the line is dropped on a foe, and where a press plays a card picked up on it: its figure down to its plate. */
const foeDropRect = (f: FightLayout["foes"][number]): Rect => ({ x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y });

/** The hand card being dragged now, or null: read as its uid alone, so a move of the pointer draws nothing again. */
function draggedFromHand(): number | null {
  const d = drags.get();
  return d !== null && d.from === ZONE.hand ? d.uid : null;
}

/** Whether the line is being dragged now (LN503: every foe it can land on is ringed while it is). */
function draggingLine(): boolean {
  const d = drags.get();
  return d !== null && d.from === ZONE.line;
}

/**
 * What a hand card's cost mark says its play takes (page.ts `Says`): its cost, of the energy the page counts, on each of
 * its plays. None for a card with no play now or no cost.
 */
export function costSays(h: HandCard, plays: readonly { readonly key: ActionKey }[]): Says | null {
  if (h.cost === null || plays.length === 0) return null;
  return { what: "costs", of: VALUE.energy, n: h.cost, on: plays.map((p) => p.key) };
}

/** What a hand card says while the engine waits on a choice from the hand: the card picked leaves the hand. */
export function choiceSays(uid: number, chosen: ActionKey | null): Says | null {
  return chosen === null ? null : { what: "leaves", of: `card:${uid}`, n: null, on: [chosen] };
}

/** A pile's glyph and count; a count not known yet (the fight's first turn has not begun) is left blank, never 0. */
function Pile(props: { readonly glyph: string; readonly n: number | null; readonly title: string; readonly line: string; readonly valueOf: string; readonly zone: string }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-zone={props.zone} role="img" aria-label={props.n === null ? props.title : `${props.title} ${props.n}`} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: "var(--fs-lg)" }}>
      <Glyph name={props.glyph} size={22} />
      {props.n === null ? <span style={{ minWidth: "1.2em" }} /> : <span data-value-of={props.valueOf}>{props.n}</span>}
    </span>
  );
}

/** Energy as a skate wheel seen face-on (the packet's section 4): the count on its rose hub, the word under it. */
function Wheel(props: { readonly n: number | null }) {
  const tip = useTip({ title: "Energy", line: "Pays for the cards you play this turn." });
  return (
    <span {...tip} role="img" aria-label={props.n === null ? "Energy" : `Energy ${props.n}`} className="col" style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <span style={{ width: 62, height: 62, borderRadius: "50%", boxSizing: "border-box", border: "7px solid var(--paper)", outline: "var(--stroke-base) solid var(--line)", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--ink)" }}>
        <span className="display" style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--hot)", color: "var(--on-hot)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--fs-xl)", lineHeight: 1 }}>
          {props.n === null ? null : <span data-value-of={VALUE.energy}>{props.n}</span>}
        </span>
      </span>
      <span className="display" style={{ fontSize: "var(--fs-sm)" }}>
        Energy
      </span>
    </span>
  );
}

/** What a card says of how it is played, by whether it goes on the stage or on a foe, and once it is picked up. */
export const PLAY_LINES = {
  stage: { rest: "Drag it up onto the stage, or press it and then the stage.", picked: "Now press the stage, or press the card again to put it back." },
  foe: { rest: "Drag it onto the one it's for, or pick it up and then pick them.", picked: "Now pick who it's for, or press it again to put it back." },
} as const;

/**
 * A card of the hand, picked up by a press and then played where it goes, a foe's plate or figure or the stage, with the
 * tooltip that says so. With one play (`one`), Enter makes it at once, as the keys did before a press picked it up: its
 * button takes the keys alone, and its slot in the hand takes a pointer's press (`Fight`). Regression (LN4015,
 * 2026-12-22): a card with no foe took no press at all, so a click on an Ollie did nothing and it could only be dragged.
 */
function AimButton(props: { readonly card: HandCard; readonly plays: number; readonly one: ActionKey | null; readonly goes: keyof typeof PLAY_LINES; readonly aimed: boolean; readonly onPick: () => void; readonly style: CSSProperties; readonly attrs: Readonly<Record<string, string>>; readonly children: ReactNode }) {
  // A card nothing ever plays (Hard's Pebble) is not "can't be played now" (the first-timer's found 17).
  const never = props.card.type === "junk";
  const tip = useTip({ title: props.card.name, line: props.plays === 0 ? (never ? "Nothing plays it. It only takes a place in your hand." : "It can't be played now.") : PLAY_LINES[props.goes][props.aimed ? "picked" : "rest"] });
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
 * A picked-up card's play on a foe by a press on the foe's figure, its drop's whole box under its plate (the plate,
 * drawn over it, takes the same press). Out of the Tab order: the plate is the keys' stop. A press on the figure did
 * nothing; only the plate took the card (the owner's play, 2026-12-19).
 */
function AimAt(props: { readonly card: string; readonly foe: string; readonly actionKey: ActionKey; readonly rect: Rect }) {
  const tip = useTip({ title: props.foe, line: `Press to play ${props.card} on ${props.foe}.` });
  return <ActionButton actionKey={props.actionKey} tip={tip} control="aim-at" attrs={{ tabIndex: "-1" }} style={{ ...at(props.rect), padding: 0, minWidth: 0, minHeight: 0, background: "transparent", border: "none", cursor: "pointer" }}>{null}</ActionButton>;
}

/** How far a fanned card's whole face is drawn above its spine when it is shown (the peek). */
const PEEK_LIFT = 44;

/** A fanned card's whole face, drawn above its slot over the row while it is pointed at, focused or picked. It takes no pointer. */
function Peek(props: { readonly card: HandCard; readonly slot: { readonly x: number; readonly y: number }; readonly room: number }) {
  const left = Math.max(0, Math.min(props.room - CARD.w, props.slot.x));
  return (
    <div data-peek="" aria-hidden="true" style={{ position: "absolute", left, top: props.slot.y - PEEK_LIFT, width: CARD.w, height: CARD.h, zIndex: 100, pointerEvents: "none", filter: "drop-shadow(0 6px 10px var(--shadow))" }}>
      <Card face={faceOf(props.card, -1)} w={CARD.w} h={CARD.h} zone="peek" playable={props.card.playable} kindWord={false} />
    </div>
  );
}

/** The cards of the line as its chips draw them, each with the kind its card is filed under (line/data.ts `cardLineOf`). */
export function lineChips(v: LineView, o: SkateObs): LineChip[] {
  return v.cards.map((c) => {
    const card = o.run.deck.find((d) => (d.uid as number) === c.uid)?.card;
    const def = card === undefined ? undefined : game.content.cards[card as keyof typeof game.content.cards];
    let kind: Kind | null = null;
    try {
      kind = def === undefined ? null : (cardLineOf(game, def)?.kind ?? null);
    } catch {
      kind = null;
    }
    return { uid: c.uid, name: c.name, points: c.points, plain: c.plain, kind };
  });
}

/** Who says the gods' moments: the dark gods say their own lines; the rest is the telling's own. */
export const GODS = "The dark gods";

/** What the gods say when a feat they have seen lets nothing go (LN569; the bible's `gods/seen`). */
export const SEEN_LINE = bibleWord("gods/seen", "we've seen that.");

/**
 * A moment of the gods as a line said over the stage, in a person's words (T7 r1 p1 fixer, 2026-12-15; the lookers'
 * found 1, 2 and 7). A feat that lets a debt go is the owner's line to the letter (LN264, 2026-12-13: OWNER_LINE, the
 * bible's `gods/let-off`); a feat they have seen is their `gods/seen`; a Bailiff come in names his god, from the page's
 * own debts; most health cut says how much.
 */
export function saidLine(said: Said, mech: FightMech | null): Line_ {
  switch (said.ev) {
    case "letGo":
      return { by: GODS, text: OWNER_LINE };
    case "seen":
      return { by: GODS, text: SEEN_LINE };
    case "bailiff": {
      const god = mech?.debt.owed.find((d) => d.id === said.n)?.god ?? null;
      return { by: null, text: god === null ? "A Bailiff has come for what you owe." : `${godName(god).charAt(0).toUpperCase()}${godName(god).slice(1)}'s Bailiff has come for what you owe.` };
    }
    case "cut":
      return { by: null, text: `The gods take ${said.n} of your most health for what you left unpaid.` };
  }
}

/** The pending choice's prompt, in the band over the sticker's place, never over the hand. */
function ChoicePrompt(props: { readonly choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number } }) {
  return (
    <span data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", right: 20, bottom: 100, fontSize: "var(--fs-lg)" }}>
      {props.choice.choice === "topdeck" ? "On top" : "Exhaust"} <span data-value-of="choice-left">{props.choice.remaining}</span>
    </span>
  );
}

export function Fight(props: Props) {
  const { model: m, send, box } = props;
  const [peek, setPeek] = useState<number | null>(null);
  const touched = useRef(false);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const lineHeld = useSyncExternalStore(drags.subscribe, draggingLine, draggingLine);
  const o = pageObs(m);
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view;
  const presented = v?.encounter ?? null;
  const dealt = presented !== null && presented.turn > 0;
  // Every foe of the page, and each that has come in as the replay folded it (table.tsx `laidFoes`).
  const laid = laidFoes(m) ?? enc;
  const foes = standing(laid, v);
  const l = layoutFor(box, laid);
  const mech = mechOf(o);
  const name = (uid: number): string => laid.enemies.find((e) => (e.uid as number) === uid)?.name ?? "one of them";
  const act = (key: ActionKey) => send({ kind: "act", key });
  const blocked = () => m.shell.replayKind === "other";
  // The landing marks are the page's turn, drawn while their keys are legal now; the sticker is the newest turn's.
  const legal = new Set(m.legal.map((x) => x.key as string));
  const lands = landings(o.turn);
  const skate = skateEnd(o.turn);
  const aim = m.aim;
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const aimName = aim === null ? "" : (presentedHand(m)?.hand.find((x) => x.uid === aim)?.name ?? "the card");
  const aimStage = aimKeys.find((k) => k.target === null)?.key ?? null;
  // The card held now, by a drag or picked up by a press: everywhere it can be played is ringed while it is.
  const heldUid = dragged ?? aim;
  const heldFor = heldUid === null ? [] : playsOf(m.legal, heldUid);
  const held = presentedHand(m)!;
  // A choice from the hand the engine waits on: the hand's cards answer it, and DONE takes the sticker's place.
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  // A card is played by a deliberate drop, by a press where it goes once it is picked up, or by Enter once focused, never
  // by a press or a touch on the card (LN4015; the shell's hand, gfx/input/hand.spec.ts): a press picks it up or puts it back.
  const pick = (uid: number) => {
    if (playsOf(m.legal, uid).length > 0) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
  };
  const drag = (uid: number) => (e: PointerEvent<HTMLDivElement>) => {
    startDrag({
      uid,
      from: ZONE.hand,
      event: e.nativeEvent,
      card: designRect(e.currentTarget),
      blocked,
      onDrop: (card, target) => {
        const plays = playsOf(m.legal, card);
        const key = playAt(plays, target);
        if (key !== null) {
          act(key);
          return "taken";
        }
        // A card with several foes to be for, let go on the open stage: picked up, its foes ringed for a press.
        if (target === DROP.stage && aims(plays)) {
          send({ kind: "local", msg: { t: "aim", card } });
          return "taken";
        }
        return "none";
      },
    });
  };
  const slots = slotsOf(l, held.hand.length);
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : held.hand.findIndex((x) => x.uid === peekUid);
  const peeked = peekAt < 0 || slots[peekAt]?.spine !== true ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  // Where the picked card stands, for its line: lifted where its whole face is over a fanned row.
  const picked = aim === null ? undefined : slots[held.hand.findIndex((x) => x.uid === aim)];
  const aimSlot = picked === undefined ? null : { ...picked, y: picked.y - (peeked?.card.uid === aim ? PEEK_LIFT : 0) };
  const band = { top: l.bandTop, left: 0, right: 0, bottom: 0 } as const;
  return (
    // No text is selected by a drag that misses a card (T7 r2, first-timer 14: the numbers painted blue, and drags after it did not play).
    <div data-region="fight" style={{ position: "absolute", inset: 0, userSelect: "none" }}>
      <RunBar model={m} send={send} rect={{ x: 0, y: 0, w: box.size.w, h: BAR_H }} />
      {/* The stage takes a card dropped on no one: a play with no target. */}
      <div data-drop={DROP.stage} aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      {aimStage !== null ? <PlayHere card={aimName} actionKey={aimStage} rect={l.stage} style={STAGE_RING} /> : heldFor.some((x) => x.target === null) && <PlayRing rect={l.stage} style={STAGE_RING} />}
      <Plate plate={heroPlate(o, enc, v, mech, o.gods)} name={game.words?.hero ?? "You"} rect={l.hero.plate} style={OWN_LAYER} />
      {foes.map((e) => {
        const uid = e.uid as number;
        const f = placeOf(l, uid);
        const plate = foePlate(e, enc, v, mech, o.gods, o.seized);
        const end = lands.get(uid);
        const dropRect = foeDropRect(f);
        // A card picked up marks every foe it can be played on, and each one's tooltip says the press plays it there
        // (T7 r1 p1 fixer, 2026-12-15; the screen looker's found 2: the targets were drawn as at rest); a card dragged
        // marks them too, since nothing said where Pressure Flip could go while it was held (the owner's play, 2026-12-19).
        const k = aimKeys.find((x) => x.target === uid)?.key ?? null;
        const ringed = heldFor.some((x) => x.target === uid) || (lineHeld && end !== undefined);
        const aimed = k === null ? plate : { ...plate, tip: `Press to play ${aimName} on ${name(uid)}. ${plate.tip ?? ""}`.trim() };
        return (
          <div key={uid}>
            {/* Where a card or the line is dropped on this foe: its figure on the stage down to its plate. */}
            <div data-drop={DROP.foe(uid)} aria-hidden="true" style={{ ...at(dropRect), pointerEvents: "none" }} />
            {k !== null && <AimAt card={aimName} foe={name(uid)} actionKey={k} rect={dropRect} />}
            <IntentRow figure={plate.figure} intent={intentOf(e, enc)} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={aimed} name={name(uid)} rect={f.plate} actionKey={k} style={ringed ? { ...OWN_LAYER, ...AIMED_LOOK } : OWN_LAYER} />
            {/* Not while their turn replays: the next turn's marks stood at a foe's place as he lunged at her (T7 r2, looker-screen 7). */}
            {end !== undefined && legal.has(end.key) && m.shell.replayKind !== "other" && <LandMark end={end} at={f.land} name={name} hp={m.obs?.run.hp ?? null} ringed={lineHeld} />}
            {skate !== null && skate.foe === uid && legal.has(skate.key) && m.shell.replayKind !== "other" && <SkateMark end={skate} at={f.land} />}
          </div>
        );
      })}
      {mech !== null && <Line line={mech.line} cards={lineChips(mech.line, o)} turn={o.turn} rect={l.line} dealt={dealt} land={act} blocked={blocked} />}
      {m.said != null && (
        <div data-said={m.said.ev} style={{ ...at(saidRect(l, box)), display: "flex", justifyContent: "center", alignItems: "flex-start", pointerEvents: "none", zIndex: "var(--z-live)" }}>
          <Captions lines={[saidLine(m.said, mech)]} />
        </div>
      )}
      <div data-region="band" style={{ position: "absolute", ...band, background: "var(--ink)", color: "var(--paper)", borderTop: "var(--stroke-base) solid var(--line)" }}>
        <div style={{ position: "absolute", left: 0, top: 14, width: l.counters.w, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Wheel n={dealt ? (presented?.energy ?? null) : null} />
          <span style={{ display: "flex", gap: 14 }}>
            <Pile glyph="draw" n={held.draw} title="Draw pile" line="Cards still to draw." valueOf={VALUE.draw} zone={ZONE.draw} />
            <Pile glyph="discard" n={held.discard} title="Discard pile" line="Played and spent cards." valueOf={VALUE.discard} zone={ZONE.discard} />
          </span>
        </div>
        {/* Its own stacking context: the fan's order and the peek over it stay under the page's panels, drawers and tips. */}
        <div data-zone={ZONE.hand} style={{ position: "absolute", left: l.hand.x, top: l.hand.y - l.bandTop, width: l.hand.w, height: l.hand.h, isolation: "isolate" }}>
          {slots.map((r, i) => {
            const h = held.hand[i];
            // An empty slot draws nothing, the cards keeping their places.
            if (h === undefined) return null;
            const place = { position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, zIndex: i + 1 } as const;
            const style = { position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" } as const;
            const chosen = choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && (x.action.card as number) === h.uid)?.key ?? null);
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            const face = <Card face={faceOf(h)} w={r.w} h={r.h} zone={ZONE.hand} playable={choice === null ? h.playable : chosen !== null} kindWord={false} tips selected={aim === h.uid} spine={r.spine} inSight={r.inSight} says={choice === null ? costSays(h, plays) : choiceSays(h.uid, chosen)} onPointerDown={plays.length > 0 ? drag(h.uid) : undefined} />;
            // Every card of the row is one of a fan of like controls (the covered check reads `data-fan`).
            const fan = { "data-fan": "hand" };
            const one = solePlay(plays);
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : (
                <AimButton card={h} plays={plays.length} one={one} goes={plays.some((x) => x.target === null) ? "stage" : "foe"} aimed={aim === h.uid} onPick={() => pick(h.uid)} style={style} attrs={fan}>
                  {face}
                </AimButton>
              );
            // A fanned card shows its whole face when pointed at or focused (the peek); a touch picks it first, so a
            // finger sees the card; no touch on it plays it. A pointer's press on a card with one play picks it up here,
            // its button taking the keys alone.
            return (
              <div
                key={h.uid}
                style={place}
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
              </div>
            );
          })}
          {peeked !== null && <Peek card={peeked.card} slot={peeked.slot} room={l.hand.w} />}
          {aimSlot !== null && <WhereItGoes card={aimSlot} room={l.hand.w} />}
        </div>
        {choice !== null && <ChoicePrompt choice={choice} />}
        <div style={{ position: "absolute", right: 20, bottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
          <UndoButton />
          {done !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" style={{ minWidth: 150, minHeight: 64, fontSize: "var(--fs-xl)" }}>
              Done
            </ActionButton>
          ) : (
            // The newest turn's: the control is what is legal now. Drawn from the page's turn while a landing replays, it
            // stood disabled with no reason on the screen (screen.pending-choice, 110 faults; the fixer, 2026-12-15).
            <Sticker turn={m.obs?.turn ?? null} open={(mech?.line.cards.length ?? 0) > 0} lead={mech?.line.lead ?? null} offWords={offWords(mech?.line ?? null)} over={m.obs?.screen.view !== "encounter"} hp={m.obs?.run.hp ?? null} />
          )}
        </div>
      </div>
      <DragLayer
        faceOf={(uid) => {
          if (uid === LINE_UID) return mech === null ? null : lineFace(mech.line);
          const h = held.hand.find((x) => x.uid === uid);
          return h === undefined ? null : faceOf(h);
        }}
      />
    </div>
  );
}

/** E presses the sticker: the end of the turn the newest turn's sticker carries, while it is legal. */
export const fightKeys: Keys = (e, m, send) => {
  if (e.key.toLowerCase() !== "e" || pageObs(m)?.screen.view !== "encounter") return false;
  const key = m.obs?.turn?.sticker ?? null;
  if (key === null || !m.legal.some((x) => x.key === key)) return false;
  send({ kind: "act", key });
  return true;
};

