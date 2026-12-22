import type { PointerEvent, ReactNode } from "react";
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { EncounterView, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { DragLayer } from "../../../packages/shell/src/ui/DragLayer.tsx";
import { designRect, startDrag } from "../../../packages/shell/src/ui/drag.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { IntentRow } from "../../../packages/shell/src/ui/plate/IntentChips.tsx";
import { Plate } from "../../../packages/shell/src/ui/plate/Plate.tsx";
import { BarItem, PROGRESS_H, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { Captions } from "../../../packages/shell/src/ui/Caption.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import type { TipProps } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import type { Dress } from "./dress.tsx";
import type { Shape } from "./engine.tsx";
import type { TurnEnd } from "./turn-end.ts";
import type { Layout } from "./table.tsx";
import { BehindItem } from "./grid.tsx";
import { LanternItem, LanternStake } from "./lantern.tsx";
import type { HandCard } from "./table.tsx";
import { BAR_H, END_W, HERO, SLOT, encounterOf, enemyId, enemyPlate, faceOf, habitLine, heroPlate, layoutOf, presentedHand } from "./table.tsx";

type Props = ViewProps<Shape>;

export function playsOf(legal: readonly Legal<Shape>[], uid: number): { readonly key: ActionKey; readonly target: number | null }[] {
  return legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, target: l.action.target }] : []));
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

function Reminder(props: { readonly glyph: string; readonly title: string; readonly lines: readonly string[]; readonly valueOf: string; readonly label?: string | undefined }) {
  const line = props.lines.join(" · ");
  const tip = useTip({ title: props.title, line });
  if (props.lines.length === 0) return null;
  return (
    <span {...tip} role="img" aria-label={`${props.title}. ${line}`} className="display row" style={{ alignItems: "center", gap: 6, fontSize: "var(--fs-md)", color: "var(--line)" }}>
      <Glyph name={props.glyph} size={20} />
      {props.label ?? <>
        <span data-value-of={props.valueOf} style={{ color: "var(--paper)" }}>{props.lines.length}</span>
        {props.title}
      </>}
    </span>
  );
}

function Reminders({ enc }: { readonly enc: EncounterView }) {
  const habit = enc.habits.length === 1 ? cardLabel(enc.habits[0]!) : "";
  return (
    <div className="col" style={{ position: "absolute", right: 20, top: 18, gap: 7, alignItems: "flex-end" }}>
      <Reminder glyph="habit" title="Habits" valueOf="habits" label={habit && habit.length <= 16 ? habit : undefined} lines={enc.habits.map(h => `${cardLabel(h)} — ${habitLine(h)}`)} />
      <Reminder glyph="later" title="Next turn" valueOf="next-turn" lines={enc.nextTurn.map(line => line.replace(/^Next turn: /, ""))} />
    </div>
  );
}

function ChoicePrompt(props: { readonly choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number } }) {
  const top = props.choice.choice === "topdeck";
  return (
    <span role="status" data-region="choice" data-words="prompt" className="display" style={{ position: "absolute", right: 20, bottom: 98, fontSize: "var(--fs-md)", color: "var(--focus)" }}>
      {top ? "Pick" : "Exhaust up to"} <span data-value-of="choice-left">{props.choice.remaining}</span>{top && " to draw next"}
    </span>
  );
}

/** The health ending the turn now costs, on the button that ends it. */
function costSaid(end: TurnEnd, hp: number, unknown: boolean): { readonly short: string; readonly line: string } {
  const lost = end.hits + end.bleeds;
  const parts = [...(end.hits > 0 ? [`${end.hits} from attacks after Block`] : []), ...(end.bleeds > 0 ? [`${end.bleeds} from Bleeding`] : [])];
  const least = unknown ? "at least " : "";
  if (lost >= hp) return { short: "You will fall", line: `You lose ${least}${lost} health: ${parts.join(", ")}. You have ${hp}.` };
  return { short: lost === 0 ? (unknown ? "Attacks unknown" : "No damage") : `−${lost}${unknown ? " or more" : ""} health`, line: lost === 0 ? (unknown ? "Some attacks are unknown." : "No attack gets past your Block.") : `You lose ${least}${lost} health: ${parts.join(", ")}.` };
}

function EndTurn({ o, enc, action, dress }: { readonly o: Shape["obs"]; readonly enc: EncounterView; readonly action: ActionKey | null; readonly dress: Dress | null }) {
  const cost = costSaid(o.turnEnd ?? { hits: enc.incoming.afterBlock, bleeds: 0 }, o.run.hp, enc.incoming.unknown.length > 0);
  const wick = enc.energy === 1;
  const tip = useTip({ title: "End turn", line: `${cost.line} ${wick ? "The wick lights. Gain 2 Flame." : "End with exactly 1 energy for 2 Flame."}` });
  return (
    <ActionButton actionKey={action} moveOn="end-turn" control="end-turn" tip={tip} style={{ minWidth: 140, minHeight: 64, fontSize: "var(--fs-xl)" }}>
      <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 2, lineHeight: 1.1 }}>
        {dress?.endTurn}
        <span>END TURN</span>
        <small data-region="turn-cost" style={{ fontSize: 17 }}>{cost.short}</small>
        {dress?.endTurn === undefined && <small style={{ fontSize: 15, color: wick ? "var(--focus)" : undefined }}>{wick ? "Wick lit • +2 Flame" : "1 energy → +2 Flame"}</small>}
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

/** A card in hand shows the number it makes now; its tooltip says the rule the number comes from, and how it is played. */
function Ruled(props: { readonly card: HandCard; readonly rule: string | undefined; readonly onFoe: boolean; readonly children: (tip: TipProps) => ReactNode }) {
  const { card, rule } = props;
  const how = !card.playable ? "" : props.onFoe ? " Drag it onto a foe." : " Drag it onto the sea.";
  return props.children(useTip({ title: cardLabel(card), line: `${rule ?? card.text}${how}` }));
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const [peek, setPeek] = useState<number | null>(null);
  const touched = useRef(false);
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies.map((e) => e.uid), framedOf(dress, box, o));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  const aim = m.aim;
  const aimKeys = aim === null ? [] : playsOf(m.legal, aim);
  const end = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  const held = presentedHand(m)!;
  const act = (key: ActionKey) => send({ kind: "act", key });
  const pick = (uid: number) => {
    const plays = playsOf(m.legal, uid);
    if (plays.length > 1) send({ kind: "local", msg: aim === uid ? { t: "drop" } : { t: "aim", card: uid } });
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
        const key = target === null ? null : (plays.find((play) => play.target === null || enemyId(play.target) === target)?.key ?? null);
        if (key === null) return "none";
        act(key);
        return "taken";
      },
    });
  };
  const hero = placed(HERO);
  const slots = l.slots(held.hand.length);
  const peekUid = peek ?? aim;
  const peekAt = peekUid === null ? -1 : held.hand.findIndex((x) => x.uid === peekUid);
  const peeked = peekAt < 0 || slots[peekAt]?.spine !== true ? null : { card: held.hand[peekAt]!, slot: slots[peekAt]! };
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const rules = new Map(o.run.deck.map((c) => [c.uid as unknown as number, c.text]));
  return (
    <div data-region="fight" style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar) }}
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
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} />
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const key = aimKeys.find((k) => k.target === e.uid)?.key ?? null;
        const plate = enemyPlate(e, v, enc.intentsHidden);
        return (
          <div key={e.uid}>
            <div data-drop={enemyId(e.uid)} aria-hidden="true" style={{ position: "absolute", left: f.plate.x, top: f.intent.y, width: f.plate.w, height: f.plate.y + f.plate.h - f.intent.y, pointerEvents: "none" }} />
            <IntentRow figure={plate.figure} intent={plate.intent} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={f.plate} actionKey={key} />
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
        <div className="col" style={{ position: "absolute", left: 20, top: 22, gap: 11 }}>
          {enc.unused?.includes("energy") === true ? null : <Counter glyph="energy" n={v === null || v.turn === 0 ? null : v.energy} title="Energy" line="Pays for the cards you play this turn." valueOf="energy" />}
          <Counter glyph="draw" n={held.draw} title="Draw pile" line={held.top.length === 0 ? "Cards still to draw." : `Draw next in this order — ${held.top.join(", ")}.`} valueOf="draw" zone="draw" />
          <Counter glyph="discard" n={held.discard} title="Discard pile" line="These cards can be drawn again after a shuffle." valueOf="discard" zone="discard" />
          <Counter glyph="exhausted" n={held.exhausted} title="Exhausted" line="Cards set aside until this fight ends." valueOf="exhausted" zone="exhausted" />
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
            const control =
              choice !== null ? (
                <ActionButton actionKey={chosen} style={style} attrs={fan}>
                  {face}
                </ActionButton>
              ) : plays.length === 1 ? (
                <Ruled card={h} rule={rules.get(h.uid)} onFoe={plays.some((x) => x.target !== null)}>
                  {(tip) => (
                    <ActionButton keyboardOnly actionKey={plays[0]!.key} tip={tip} style={style} attrs={fan}>
                      {face}
                    </ActionButton>
                  )}
                </Ruled>
              ) : (
                <Ruled card={h} rule={rules.get(h.uid)} onFoe={plays.some((x) => x.target !== null)}>
                  {(tip) => (
                    <UiButton control="aim" label={h.name} tip={tip} disabled={plays.length === 0} selected={aim === h.uid} onClick={() => pick(h.uid)} style={style} attrs={fan}>
                      {face}
                    </UiButton>
                  )}
                </Ruled>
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
                  if (e.detail === 0 || !r.spine || !touched.current || aim === h.uid) return;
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
        </div>
        <Reminders enc={enc} />
        {choice !== null && <ChoicePrompt choice={choice} />}
        {/* Undo and the lantern stand over the button, inside its width, so a hand of ten cards never covers them. */}
        <div style={{ position: "absolute", right: 20, bottom: 24, width: END_W, display: "grid", justifyItems: "stretch", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}>
            <UndoButton />
            {choice === null && <LanternStake lantern={o.lantern} energy={v?.energy ?? enc.energy} />}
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
