// The fight on a phone held sideways, played by one thumb or two. A tap on a card lifts it: it is shown large over Pip,
// and everywhere it can go is ringed; a tap there plays it, a tap on the card again puts it back, and no tap on a card
// ever plays it (as on the desk: fight.tsx). A drag plays it too. A tap on anything else says all it stands for.

import type { CSSProperties, PointerEvent } from "react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { ActionKey, Point, ViewProps } from "../../../../packages/shell/src/game.ts";
import { ActionButton } from "../../../../packages/shell/src/ui/Button.tsx";
import { DragLayer } from "../../../../packages/shell/src/ui/DragLayer.tsx";
import { AimLayer } from "../../../../packages/shell/src/ui/AimLayer.tsx";
import { designRect, drags, startDrag } from "../../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { takeLayBack } from "../../../../packages/shell/src/ui/hand/now.ts";
import { at } from "../../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../../packages/shell/src/ui/UndoButton.tsx";
import { ARROW } from "../skin/aim.ts";
import type { MothObs, Shape } from "../engine.tsx";
import type { Ending } from "../fight.tsx";
import { Ends, endShows, costSays, endTurnKey, endingOf, energyAfter, nothingLeft, wickSaid } from "../fight.tsx";
import { WICK_TUNING, wickOf } from "../../mechanics/wick.ts";
import { Lights, SINKS, Swell } from "../afloat.tsx";
import { Lured, luredBy } from "../lured.tsx";
import { Burnt } from "../burnt.tsx";
import { paceOf } from "../pace.ts";
import { Played, clearOf, standsOf } from "../flight.tsx";
import { Rises } from "../rises.tsx";
import { HandFull, handFullAt, LostCard, OnOne, lostToDark } from "../lantern.tsx";
import type { Outcome } from "../outcome.tsx";
import { Loss, Mouths, afterAll, aloneOn, outcomeOf, sameFor, wonBy } from "../outcome.tsx";
import { HERO, encounterOf, enemyId, enemyPlate, faceOf, foesOn, heroPlate, intentOf, marksOf, presentedHand, tellerOf } from "../table.tsx";
import { lockOn, lockedLine } from "../locks.tsx";
import { takenBy } from "../marked.tsx";
import type { HandCard, Placed } from "../table.tsx";
import { Column, PhonePlate, rowsOf, setRows } from "./figure.tsx";
import { HandCardButton } from "./hand.tsx";
import { HeldCard } from "./held.tsx";
import type { PhoneFight } from "./layout.ts";
import { useCalm } from "./calm.ts";
import { LIFT, phoneFight } from "./layout.ts";
import { AIMED_LOOK, PlayHere, PlayRing, aims, draggedFromHand, playAt, playsOf, useOver } from "./plays.tsx";
import { Boat } from "../boat.tsx";
import { LightString } from "../string.tsx";
import { installPhoneCss, scaled } from "../skin/phone.ts";
import { Faint } from "../faint.tsx";
import { FoeNames, NAME_H, isComing } from "../keeper.tsx";
import { signAt, signOf } from "../sign.ts";
import { SpendLights, dimmed } from "../spend.tsx";
import { lineOf } from "../line.ts";

installPhoneCss();

type Encounter = NonNullable<ReturnType<typeof encounterOf>>;

function EndTurn({ says, says: { cost, wick }, action, ready, l }: { readonly says: Ending; readonly ready: boolean; readonly action: ActionKey | null; readonly l: PhoneFight }) {
  const tip = useTip({ title: "End turn", line: `${cost.line} ${wick.line}` });
  return (
    <ActionButton actionKey={action} moveOn="end-turn" control="end-turn" tip={tip} className="ph-end" style={at(l.end)} attrs={{ ...(l.end.h < 56 ? { "data-tight": "" } : {}), ...endShows(says, action, ready) }}>
      <b>End turn</b>
      <span data-region="turn-cost" data-falls={cost.short === "You will fall" ? "" : undefined}>{cost.short}</span>
      {wick.short !== "" && <small data-lit={wick.lit ? "" : undefined} data-out={wick.out ? "" : undefined}>{wick.short}</small>}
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
  useCalm(true);
  useEffect(() => takeLayBack(() => { setRead(null); send({ kind: "local", msg: { t: "drop" } }); }), [send]);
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
  /** It can be played, or chosen while a choice is made. */
  const live = (h: HandCard): boolean => (choice === null ? h.playable : chosen(h.uid) !== null);
  const one = (h: HandCard): boolean => h.cost !== null && (wickOf(enc)?.ones ?? [1]).includes(enc.energy - h.cost);
  const held = inHand(dragged ?? m.aim ?? read);
  const aimed = m.aim === null ? [] : playsOf(m.legal, m.aim);
  const goes = held === null ? [] : playsOf(m.legal, held.uid);
  const onSea = aimed.find((x) => x.target === null)?.key ?? null;
  const hp = m.view?.hp ?? o.run.hp;
  // What the card held would do, before it is let go of: where it is dragged now, or on everyone once lifted if it needs no foe.
  /** The card in hand is aimed at a foe with the arrow, and stays where it is. */
  const pointing = dragged !== null && aims(goes);
  const keyNow = dragged !== null ? playAt(goes, over) : onSea, tried = outcomeOf(m.obs, keyNow);
  const would = keyNow !== null ? [keyNow] : dragged === null ? aimed.map((x) => x.key) : [], yours = tried ?? sameFor(would.map((key) => outcomeOf(m.obs, key)));
  const then = would.length === 1 ? afterAll(m.obs, would) : null, lured = luredBy(enc, then);
  const ending = endingOf(m, enc, would);
  const will = dragged !== null || m.aim !== null ? energyAfter(m, held?.uid ?? null, goes.map((x) => x.key)) : null;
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
      aims: aims(playsOf(m.legal, uid)),
      onDrop: (card, target) => {
        const key = playAt(playsOf(m.legal, card), target);
        if (key !== null) act(key);
        // Let go of unspent it lies as before, though a finger had rested on it first and lifted it.
        else send({ kind: "local", msg: { t: "drop" } });
        return key === null ? "none" : "taken";
      },
    });
  };

  const lost = hand.hand.length > 0 && lostToDark(enc, wickOf(enc)), slots = l.slots(hand.hand.length + (lost ? 1 : 0));
  /** Where the arrow comes out of a card: the middle of what is in sight of its upper edge, lifted as it is. */
  const edgeOf = (i: number): Point => ({ x: l.hand.x + (slots[i]?.x ?? 0) + (slots[i]?.inSight ?? 0) / 2, y: l.hand.y + (slots[i]?.y ?? 0) - LIFT });
  const pip = l.figures[0]!, lamp = { x: pip.feet.x + pip.height * 0.42, y: pip.feet.y - pip.height * 0.36 }, clear = clearOf(pip, l.figures.slice(1)), stands = standsOf(hand.hand, slots, l.hand, one);
  // With Names on an intent's names are a second line: it stands no higher, and lies a little over the foe's head.
  const intentsFrom = m.shell.settings.labels ? l.stage.y + 38 : 0;
  const hero = heroPlate(o, enc, v, hp);
  const set = setRows(enc);
  const sea = { ...l.stage, x: l.boat.w + 2, w: l.stage.w - l.boat.w - 6 };
  const ask = held === null ? null : choice !== null ? null : goes.length === 0 ? lockedLine(lockOn(m, held.uid)) ?? "It can't be played now" : goes.some((x) => x.target === null) ? "Tap the sea to play it" : "Tap a foe";
  return (
    <div data-region="fight" data-won={m.won ? "" : undefined} data-waits={m.waits ? "" : undefined} data-comes={m.comes?.hides ? "" : undefined} className="ph" data-dragging={dragged === null ? undefined : ""} data-carries={dragged === null || pointing ? undefined : ""} data-still-water={paceOf(m) === 0 ? "" : undefined} style={{ position: "absolute", inset: 0, "--sinks": `${SINKS.phone}px`, ...scaled(box) } as CSSProperties}>
      <div aria-hidden="true" className="glade" style={{ top: lamp.y, "--lamp-x": `${lamp.x}px` } as CSSProperties} />
      <Faint hp={hp} most={o.run.maxHp} />
      <LightString box={box} o={dimmed(o, m.spends)} gust={m.gust} flares={m.flares} />
      <Boat box={box} send={send} gold={o.run.gold} piles={hand} top={l.boat.y} />
      <SpendLights small spends={m.spends} x={handFullAt(l)} wick={choice === null ? wickOf(enc) : null} legal={m.legal} line={lineOf(box)} to={{ x: l.energy.x + 32, y: l.energy.y + 30 }} pace={paceOf(m)} />
      {/* Under every number of the page. */}
      {pointing && <AimLayer uid={dragged} from={edgeOf(hand.hand.findIndex((h) => h.uid === dragged))} on={(at) => middleOf(goes.some((x) => x.target !== null && enemyId(x.target) === at) ? l.columns.find((c) => c.id === at) : undefined)} small inks={ARROW} />}

      <div data-drop="stage" aria-hidden="true" style={{ ...at(l.stage), pointerEvents: "none" }} />
      <div data-drop={HERO} aria-hidden="true" style={{ ...at(l.columns[0]!.r), pointerEvents: "none" }} />
      <div data-at-once="" style={{ display: "contents" }}>
        {onSea !== null ? <PlayHere card={held?.name ?? "the card"} actionKey={onSea} rect={sea} /> : dragged !== null && goes.some((x) => x.target === null) && <PlayRing rect={sea} lit={over !== null} />}
      </div>
      {(m.aim !== null || read !== null) && onSea === null && <div className="ph-away" style={at(l.stage)} onClick={() => (m.aim !== null ? send({ kind: "local", msg: { t: "drop" } }) : setRead(null))} />}

      {lured.map((x) => <Lured key={x.id} lured={x} at={l.figures.find((f) => f.id === x.id)} />)}
      {l.columns.map(({ id, r }) => {
        const e = enemies.find((x) => enemyId(x.uid) === id);
        const marks = e === undefined ? [] : marksOf(tellerOf(m, e.uid), e.uid), plate = e === undefined ? hero : enemyPlate(e, v, enc.intentsHidden, marks, wickOf(enc));
        const f = l.figures.find((x) => x.id === id)!;
        const name = e?.name ?? "Pip";
        const takes = e === undefined ? null : takesOf(e.uid);
        const alone = e === undefined ? null : outcomeOf(m.obs, goes.find((x) => x.target === e.uid)?.key ?? null), would = tried ?? alone;
        const taken = e === undefined ? null : tried === null ? aloneOn(alone, e.uid) : tried.foes[e.uid];
        const next = e === undefined ? null : would?.next[e.uid];
        const then = next == null ? plate.intent : intentOf(next, enc.intentsHidden, plate.page, would?.marks[e!.uid] ?? marks, would?.missing[e!.uid]);
        const turns = JSON.stringify(then) !== JSON.stringify(plate.intent), sign = signAt(f, plate, e?.enemy ?? "", l.stage.y + 27);
        return (
          <div key={id} data-at-once="" data-column="" data-coming={e === undefined ? undefined : isComing(m, e.uid)}>
            {e !== undefined && <div data-drop={id} aria-hidden="true" style={{ ...at(r), pointerEvents: "none" }} />}
            {e !== undefined && <IntentRow figure={id} intent={then} u={0.86} joined={NO_PRESS} named style={{ ...signOf(m.acted, id, plate.hp), ...(turns ? { ...AIMED_LOOK, borderRadius: 8 } : {}), position: "absolute", left: sign.x, top: Math.max(sign.y, intentsFrom), transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", pointerEvents: "none", minHeight: 0, margin: 0 }} />}
            <PhonePlate plate={plate} name={name} rect={f.plate} more={id !== HERO ? null : <SetChips habits={enc.habits.length} next={enc.nextTurn.length} />} />
            {id === HERO ? <Loss at={{ ...f, plate: { ...f.plate, x: f.plate.x + f.plate.w * 0.3, y: f.plate.y + 28 } }} lost={yours === null || yours.you === 0 ? null : yours.you} gets={yours?.gets ?? []} /> : taken != null && <Loss arrow={pointing && over === id ? box.size.w : null} over={dragged === null ? NAME_H.phone : 0} at={dragged === null ? f : { ...f, plate: { ...f.plate, y: f.intent.y + OVER_THUMB } }} {...taken} />}
            <Column figure={id} name={name} line={`Health ${plate.hp} of ${plate.maxHp}.`} rows={id === HERO ? [...rowsOf(plate), ...set] : rowsOf(plate)} rect={r} plays={takes ?? onSea} ringed={e !== undefined && goes.some((x) => x.target === e.uid)} falls={e !== undefined && alone?.foes[e.uid]?.falls === true} lit={dragged !== null && (over === id || (over !== null && wickOf(enc)?.beams.includes(dragged) === true))} over={id === HERO ? "foes" : enemies.length === 1 ? "pip and more" : "pip"} />
          </div>
        );
      })}

      <FoeNames m={m} foes={enemies} plates={(id) => l.figures.find((x) => x.id === id)!.plate} />
      <Mouths foes={enemies.map((e) => ({ id: enemyId(e.uid), at: l.figures.find((x) => x.id === enemyId(e.uid))!, marks: enemyPlate(e, v, enc.intentsHidden, marksOf(tellerOf(m, e.uid), e.uid)).statuses }))} />
      <div data-region="band">
        {enc.unused?.includes("energy") !== true && <Lights small n={v === null || v.turn === 0 ? null : v.energy} will={will} owed={then?.next ?? null} turn={v?.turn ?? 0} catches={!m.waits && wickSaid(wickOf(enc), { energy: v?.energy ?? enc.energy, statuses: enc.statuses }).lit} at={l.energy} played={m.played} stands={stands} pace={paceOf(m)} line="Pays for the cards you play this turn." />}
        <Swell pace={paceOf(m)} />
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
                live={live(h)}
                one={one(h)}
                low={choice === null && !h.playable}
                says={costSays(h.cost, plays, enc)}
                lock={lockOn(m, h.uid)}
                taken={takenBy(ending, h.uid)}
                onPick={() => pick(h.uid)}
                onDrag={plays.length > 0 ? drag(h.uid) : undefined}
              />
            );
          })}
          {lost && <LostCard rect={slots.at(-1)!} over={slots.length} small />}
        </div>
        <Played played={m.played} small stands={stands} lamp={lamp} clear={clear} pace={paceOf(m)} />
        <Rises played={m.played} replays={m.shown !== m.obs} stands={stands} clear={clear} pace={paceOf(m)} />
        <Burnt uids={m.burnt} o={o} x={l.boat.w + 4} y={l.bandTop - 46} small />
        <HandFull hand={hand.hand.length} due={wickOf(enc)?.due ?? 0} crowded={m.crowded} x={handFullAt(l)} y={l.hand.y - 3} pace={paceOf(m)} small />
        <UndoButton style={at(l.undo)} />
        {choice === null ? (
          <>
            <span className="ph-stake" style={at(l.lantern)}><OnOne small act={o.run.act} wick={wickOf(enc)} energy={v?.energy ?? enc.energy} would={wonBy(tried !== null ? [tried] : enemies.map((e) => outcomeOf(m.obs, takesOf(e.uid)))) ?? ending.wins?.lantern ?? null} /></span>
            <Ends m={m} enc={enc} goes={would}>{(says) => <EndTurn says={says} action={endTurnKey(m.legal)} ready={nothingLeft(m, enc)} l={l} />}</Ends>
          </>
        ) : (
          <Choosing left={choice.remaining} top={choice.choice === "topdeck"} upTo={choice.own?.ev === "burnUpTo"} choose={held === null ? null : chosen(held.uid)} done={m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null} l={l} />
        )}
      </div>

      {/* Its large picture is put away while it is aimed: the arrow would go behind it. */}
      {held !== null && !pointing && <HeldCard key={held.uid} card={held} live={live(held)} rect={l.sheet} turns={l.turns} book={l.book} />}
      {ask !== null && dragged === null && <span role="status" data-words="prompt" className="ph-says display" style={at(l.asks)}>{ask}</span>}
      <DragLayer
        faceOf={(uid) => {
          const h = inHand(uid);
          return h === null || pointing ? null : { ...faceOf(h), text: "" };
        }}
      />
    </div>
  );
}

const NO_PRESS = {};

const middleOf = (c: PhoneFight["columns"][number] | undefined): Point | null => (c === undefined ? null : { x: c.r.x + c.r.w / 2, y: c.r.y + c.r.h / 2 });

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
