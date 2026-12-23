// The fight on a phone held sideways, played by one thumb or two. A tap on a card lifts it: it is shown large over Pip,
// and everywhere it can go is ringed; a tap there plays it, a tap on the card again puts it back, and no tap on a card
// ever plays it (as on the desk: fight.tsx). A drag plays it too. A tap on anything else says all it stands for.

import type { PointerEvent } from "react";
import { useState, useSyncExternalStore } from "react";
import type { ActionKey, ViewProps } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import type { MothObs, Shape } from "../engine.tsx";
import type { Ending } from "../fight.tsx";
import { costSays, endTurnKey, endingOf } from "../fight.tsx";
import { WICK_TUNING, wickOf } from "../../mechanics/wick.ts";
import { Burnt } from "../burnt.tsx";
import { paceOf } from "../pace.ts";
import type { Afloat } from "../afloat.tsx";
import { Dish, EndBoard, NearWater, SINKS, WaterLine, sunkTo } from "../afloat.tsx";
import { Played, standsOf } from "../flight.tsx";
import { installHandCss } from "../skin/hand.ts";
import { Rises } from "../rises.tsx";
import { HandFull, LostCard, lostToDark, numbers, stakeOf, stakeTip } from "../lantern.tsx";
import type { Outcome } from "../outcome.tsx";
import { Loss, Mouths, outcomeOf, sameFor, wonBy } from "../outcome.tsx";
import { HERO, encounterOf, enemyId, enemyPlate, faceOf, foesOn, heroPlate, intentOf, marksOf, presentedHand, tellerOf } from "../table.tsx";
import { lockOn, lockedLine } from "../locks.tsx";
import type { HandCard, Placed } from "../table.tsx";
import { Column, PhonePlate, rowsOf, setRows } from "./figure.tsx";
import { HandCardButton } from "./hand.tsx";
import { HeldCard } from "./held.tsx";
import type { PhoneFight } from "./layout.ts";
import { phoneFight, tapOf } from "./layout.ts";
import { AIMED_LOOK, PlayHere, PlayRing, aims, draggedFromHand, playAt, playsOf, useOver } from "./plays.tsx";
import { Strip } from "./strip.tsx";
import { installPhoneCss, scaled } from "../skin/phone.ts";
import { listed } from "./words.tsx";
import { KeeperNames, isComing } from "../keeper.tsx";

installPhoneCss();
installHandCss();

type Encounter = NonNullable<ReturnType<typeof encounterOf>>;

/** A card for a foe let go over Pip goes back to the hand; one that needs none is played there as on the rest of the sea. */
const onPip = (plays: Parameters<typeof aims>[0], target: string | null): string | null => (target === HERO && !aims(plays) ? "stage" : target);

function Piles({ held, l }: { readonly held: NonNullable<ReturnType<typeof presentedHand>>; readonly l: PhoneFight }) {
  const tip = useTip(listed("Your piles", "", [
    { glyph: "draw", name: `Draw ${held.draw ?? 0}.`, line: held.top.length === 0 ? "Cards still to draw." : `Next, in this order: ${held.top.join(", ")}.` },
    { glyph: "discard", name: `Discard ${held.discard ?? 0}.`, line: "Shuffled back in when the draw pile runs out." },
    { glyph: "exhausted", name: `Burned ${held.exhausted ?? 0}.`, line: "Cards out of this fight." },
  ]));
  const pile = (glyph: "draw" | "discard" | "exhausted", n: number | null) => (
    <span data-zone={glyph}>
      <Glyph name={glyph} size={14} />
      <span data-value-of={glyph}>{n ?? ""}</span>
    </span>
  );
  return (
    <span {...tip} role="img" aria-label={`Draw pile ${held.draw ?? ""}, discard pile ${held.discard ?? ""}, exhausted ${held.exhausted ?? ""}`} className="ph-piles display" style={at(l.piles)}>
      {pile("draw", held.draw)}
      {pile("discard", held.discard)}
      {(held.exhausted ?? 0) > 0 && pile("exhausted", held.exhausted)}
    </span>
  );
}

/** What winning now, or by the card held, would do to the lantern. Nothing for one that is never lit. */
function Stake({ o, enc, l, would }: { readonly o: MothObs; readonly enc: Encounter; readonly l: PhoneFight; readonly would: Outcome["won"] }) {
  const wick = wickOf(enc), stake = stakeOf(wick, would, o.lantern), tip = useTip(stakeTip(wick));
  if (stake === null) return null;
  const { kept, turns, lines } = stake;
  return (
    <span {...tip} data-region="lantern" data-lit={kept ? "" : undefined} className="ph-stake display" style={{ ...at(l.lantern), ...(turns ? { ...AIMED_LOOK, borderRadius: 8 } : {}) }}>
      {lines.map(({ says, glyph, now }, i) => (
        <span key={says} data-now={now ? "" : undefined}>
          {i === 0 && <Glyph name={kept ? "lantern" : "lantern-out"} size={16} />}
          {says}
          {glyph !== undefined && <Glyph name={glyph} size={12} />}
        </span>
      ))}
    </span>
  );
}

function EndTurn({ says: { cost, wick, glows, would }, enc, action, l }: { readonly says: Ending; readonly enc: Encounter; readonly action: ActionKey | null; readonly l: PhoneFight }) {
  const rule = wickOf(enc);
  const ones = rule?.ones ?? [1];
  const tip = useTip({ title: "End turn", line: `${cost.line} ${wick.line}` });
  return (
    <ActionButton actionKey={action} moveOn="end-turn" control="end-turn" tip={tip} className="ph-end" style={at(l.end)} attrs={{ ...(l.end.h < 56 ? { "data-tight": "" } : {}), ...(glows && action !== null ? { "data-lit": "" } : {}), ...(would ? { "data-would": "" } : {}) }}>
      <EndBoard lit={wick.lit && action !== null} />
      <b>End turn</b>
      <span data-region="turn-cost" data-falls={cost.short === "You will fall" ? "" : undefined}>{cost.short}</span>
      <small data-lit={wick.lit ? "" : undefined} data-out={wick.out ? "" : undefined}>{!wick.lit && !wick.out && ones.length > 1 ? <>{numbers(ones)} <Glyph name="energy" size={12} /> → +{rule!.spark} Flame</> : wick.short}</small>
    </ActionButton>
  );
}

/** A card asked for from the hand: the one lifted goes at a press here, never at the tap that lifts it. */
function Choosing(props: { readonly left: number; readonly top: boolean; readonly upTo: boolean; readonly choose: ActionKey | null; readonly done: ActionKey | null; readonly l: PhoneFight }) {
  const { l, top } = props;
  return (
    <>
      {props.done !== null && (
        <ActionButton actionKey={props.done} moveOn="done" control="done-choosing" className="ph-end" style={at({ ...l.lantern, x: l.lantern.x + 10, w: l.lantern.w - 10 })}>
          <b>Done</b>
        </ActionButton>
      )}
      {props.choose !== null ? (
        <ActionButton actionKey={props.choose} control="choose" className="ph-end ph-warm" style={at(l.end)} attrs={{ "data-at-once": "" }}>
          <b>{top ? "Draw it next" : "Burn it"}</b>
        </ActionButton>
      ) : (
        <span role="status" data-region="choice" data-words="prompt" className="ph-ask display" style={at(l.end)}>
          <span>{top ? "Pick" : props.upTo ? "Burn up to" : "Burn"} <span data-value-of="choice-left">{props.left}</span>{top && " to draw next"}</span>
        </span>
      )}
    </>
  );
}

export function PhoneFightPage(props: ViewProps<Shape>) {
  const { model: m, send, box } = props;
  // A card lifted to be read or chosen: one that cannot be played now is no card in the model's hand (`aim`).
  const [read, setRead] = useState<number | null>(null);
  const dragged = useSyncExternalStore(drags.subscribe, draggedFromHand, draggedFromHand);
  const over = useOver();
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = foesOn(m);
  const l = phoneFight(box, enemies.map((e) => e.uid));
  const hand = presentedHand(m)!;
  const inHand = (uid: number | null): HandCard | null => (uid === null ? null : (hand.hand.find((x) => x.uid === uid) ?? null));
  // A card gone from the hand is no longer held: drawn again, it would come up by itself.
  if (read !== null && inHand(read) === null) setRead(null);
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const chosen = (uid: number): ActionKey | null => (choice === null ? null : (m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === uid)?.key ?? null));
  const held = inHand(dragged ?? m.aim ?? read);
  const aimed = m.aim === null ? [] : playsOf(m.legal, m.aim);
  const goes = held === null ? [] : playsOf(m.legal, held.uid);
  const onSea = aimed.find((x) => x.target === null)?.key ?? null;
  const hp = m.view?.hp ?? o.run.hp;
  // What the card held would do, before it is let go of: where it is dragged now, or on everyone once lifted if it needs no foe.
  const keyNow = dragged !== null ? playAt(goes, onPip(goes, over)) : onSea, tried = outcomeOf(m.obs, keyNow);
  const would = keyNow !== null ? [keyNow] : dragged === null ? aimed.map((x) => x.key) : [], yours = tried ?? sameFor(would.map((key) => outcomeOf(m.obs, key)));
  const takesOf = (uid: number): ActionKey | null => aimed.find((x) => x.target === uid)?.key ?? null;

  const act = (key: ActionKey) => {
    setRead(null);
    send({ kind: "act", key });
  };
  const pick = (uid: number) => {
    const same = (m.aim ?? read) === uid;
    const plays = choice === null && playsOf(m.legal, uid).length > 0;
    if (plays) send({ kind: "local", msg: same ? { t: "drop" } : { t: "aim", card: uid } });
    else if (m.aim !== null) send({ kind: "local", msg: { t: "drop" } });
    setRead(same || plays ? null : uid);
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
        const key = playAt(plays, onPip(plays, target));
        if (key !== null) act(key);
        else if (target === "stage" && aims(plays)) send({ kind: "local", msg: { t: "aim", card } });
        else return "none";
        return "taken";
      },
    });
  };

  const lost = hand.hand.length > 0 && lostToDark(enc, wickOf(enc)), slots = l.slots(hand.hand.length + (lost ? 1 : 0));
  const afloat = hand.hand.map((h): Afloat => ({ uid: h.uid, lit: choice === null ? h.playable : chosen(h.uid) !== null }));
  const pace = paceOf(m), stands = standsOf(hand.hand, sunkTo(slots, afloat, SINKS.phone), l.hand);
  const energy = v === null || v.turn === 0 ? null : v.energy, wick = wickOf(enc), ending = endingOf(m, enc, would), asks = choice === null ? held?.cost ?? 0 : 0;
  const lamp = { x: l.figures[0]!.feet.x + l.figures[0]!.height * 0.42, y: l.figures[0]!.feet.y - l.figures[0]!.height * 0.36 };
  // With Names on an intent's names are a second line: it stands no higher, and lies a little over the foe's head.
  const intentsFrom = m.shell.settings.labels ? l.bar.h + 38 : 0;
  const hero = heroPlate(o, enc, v, hp);
  const set = setRows(enc);
  const sea = { ...l.stage, x: l.stage.x + 4, w: l.stage.w - 8 };
  const ask = held === null ? null : choice !== null ? null : goes.length === 0 ? lockedLine(lockOn(m, held.uid)) ?? "It can't be played now" : goes.some((x) => x.target === null) ? "Tap the sea to play it" : "Tap a foe";
  return (
    <div data-region="fight" data-won={m.won ? "" : undefined} data-waits={m.waits ? "" : undefined} data-comes={m.comes?.hides ? "" : undefined} className="ph" data-still={pace === 0 ? "" : undefined} data-dragging={dragged === null ? undefined : ""} style={{ position: "absolute", inset: 0, ...scaled(box) }}>
      <div aria-hidden="true" data-shade="" className="ph-shade" style={{ top: l.bandTop - 26 }} />
      <NearWater cards={afloat} spots={slots} row={l.hand} top={l.bandTop - 12} line={l.line} lamp={lamp} page={box.size} reach={energy === null || wick === null ? null : { from: l.energy.x + l.energy.w / 2, to: l.end.x + 16, on: ending.glows && endTurnKey(m.legal) !== null }} u={0.5} />
      <Strip o={o} send={send} middle={ask === null ? <span data-fight-name="">{enc.case.name}</span> : <span data-words="prompt" className="ph-says">{ask}</span>} />

      <div data-drop="stage" aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      <div data-drop={HERO} aria-hidden="true" style={{ ...at(l.columns[0]!.r), pointerEvents: "none" }} />
      <div data-at-once="" style={{ display: "contents" }}>
        {onSea !== null ? <PlayHere card={held?.name ?? "the card"} actionKey={onSea} rect={sea} /> : dragged !== null && goes.some((x) => x.target === null) && <PlayRing rect={sea} />}
      </div>
      {(m.aim !== null || read !== null) && onSea === null && <div className="ph-away" style={at(l.stage)} onClick={() => (m.aim !== null ? send({ kind: "local", msg: { t: "drop" } }) : setRead(null))} />}

      {l.columns.map(({ id, r }) => {
        const e = enemies.find((x) => enemyId(x.uid) === id);
        const plate = e === undefined ? hero : enemyPlate(e, v, enc.intentsHidden, marksOf(tellerOf(m, e.uid), e.uid));
        const f = l.figures.find((x) => x.id === id)!;
        const name = e?.name ?? "Pip";
        const takes = e === undefined ? null : takesOf(e.uid);
        const would = tried ?? (e === undefined ? null : outcomeOf(m.obs, takes));
        const taken = e === undefined ? null : would?.foes[e.uid];
        const next = e === undefined ? null : would?.next[e.uid];
        const then = next == null ? plate.intent : intentOf(next, enc.intentsHidden);
        const turns = JSON.stringify(then) !== JSON.stringify(plate.intent);
        return (
          <div key={id} data-at-once="" data-column="" data-coming={e === undefined ? undefined : isComing(m, e.uid)}>
            {e !== undefined && <div data-drop={id} aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />}
            {e !== undefined && <IntentRow figure={id} intent={then} u={0.86} joined={NO_PRESS} named style={{ ...(turns ? { ...AIMED_LOOK, borderRadius: 8 } : {}), position: "absolute", left: f.intent.x, top: Math.max(f.intent.y, intentsFrom), transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", pointerEvents: "none", minHeight: 0, margin: 0 }} />}
            <PhonePlate plate={plate} name={name} rect={f.plate} more={id !== HERO ? null : <SetChips habits={enc.habits.length} next={enc.nextTurn.length} />} />
            {id === HERO ? <Loss at={{ ...f, plate: { ...f.plate, x: f.plate.x + f.plate.w * 0.3, y: f.plate.y + 28 } }} lost={yours === null || yours.you === 0 ? null : yours.you} gets={yours?.gets ?? []} /> : taken != null && <Loss at={dragged === null ? f : { ...f, plate: { ...f.plate, y: f.intent.y + OVER_THUMB } }} {...taken} />}
            <Column figure={id} name={name} line={`Health ${plate.hp} of ${plate.maxHp}.`} rows={id === HERO ? [...rowsOf(plate), ...set] : rowsOf(plate)} rect={r} plays={takes ?? onSea} ringed={e !== undefined && goes.some((x) => x.target === e.uid)} over={id === HERO ? "foes" : enemies.length === 1 ? "pip and more" : "pip"} />
          </div>
        );
      })}

      <KeeperNames m={m} foes={enemies} plates={(id) => l.figures.find((x) => x.id === id)!.plate} />
      <Mouths foes={enemies.map((e) => ({ id: enemyId(e.uid), at: l.figures.find((x) => x.id === enemyId(e.uid))!, marks: enemyPlate(e, v, enc.intentsHidden, marksOf(tellerOf(m, e.uid), e.uid)).statuses }))} />
      <div data-region="band">
        {enc.unused?.includes("energy") !== true && <Dish n={energy} at={l.energy} last={energy !== null && wick?.ones.includes(energy) === true} asks={Math.min(asks, energy ?? 0)} short={asks > (energy ?? 0)} played={m.played} stands={stands} pace={pace} />}
        <Piles held={hand} l={l} />
        <div data-zone="hand" style={at(l.hand)}>
          {hand.hand.map((h, i) => {
            const plays = choice === null ? playsOf(m.legal, h.uid) : [];
            return (
              <HandCardButton
                key={h.uid}
                card={h}
                slot={slots[i]!}
                z={i + 1}
                lifted={held?.uid === h.uid}
                live={afloat[i]!.lit}
                says={costSays(h.cost, plays, enc)}
                lock={lockOn(m, h.uid)}
                onPick={() => pick(h.uid)}
                onDrag={plays.length > 0 ? drag(h.uid) : undefined}
              />
            );
          })}
          {lost && <LostCard rect={slots.at(-1)!} over={slots.length} small />}
        </div>
        <WaterLine cards={afloat} spots={slots} row={l.hand} line={l.line} read={null} u={0.5} />
        <Played played={m.played} small stands={stands} lamp={lamp} pace={pace} />
        <Rises played={m.played} replays={m.shown !== m.obs} stands={stands} pace={pace} />
        <Burnt uids={m.burnt} o={o} x={l.piles.x} y={l.bandTop - 46} small />
        <HandFull hand={hand.hand.length} x={l.energy.x + l.energy.w / 2} y={l.piles.y + 5} small />
        <UndoButton style={at(l.undo)} />
        {choice === null ? (
          <>
            <Stake o={o} enc={enc} l={l} would={wonBy(tried !== null ? [tried] : enemies.map((e) => outcomeOf(m.obs, takesOf(e.uid))))} />
            <EndTurn says={ending} enc={enc} action={endTurnKey(m.legal)} l={l} />
          </>
        ) : (
          <Choosing left={choice.remaining} top={choice.choice === "topdeck"} upTo={choice.own?.ev === "burnUpTo"} choose={held === null ? null : chosen(held.uid)} done={m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null} l={l} />
        )}
      </div>

      {held !== null && <HeldCard key={held.uid} card={held} rect={l.sheet} tap={tapOf(box)} />}
      <DragLayer
        faceOf={(uid) => {
          const h = inHand(uid);
          return h === null ? null : { ...faceOf(h), text: "" };
        }}
      />
    </div>
  );
}

const NO_PRESS = {};

/** How far under a foe's intent the number a dragged card would do stands: over its head, where no thumb coming from below covers it. */
const OVER_THUMB = 40;

function SetChips({ habits, next }: { readonly habits: number; readonly next: number }) {
  return (
    <>
      {habits > 0 && (
        <span role="img" aria-label={`Powers ${habits}`}>
          <Glyph name="habit" size={15} />
          <span data-value-of="habits">{habits}</span>
        </span>
      )}
      {next > 0 && (
        <span role="img" aria-label={`Next turn ${next}`}>
          <Glyph name="later" size={15} />
          <span data-value-of="next-turn">{next}</span>
        </span>
      )}
    </>
  );
}
