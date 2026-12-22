// The fight's page. Its hand is the shell's (ui/hand/Hand.tsx: a press picks a card up and never spends it, LN4015); this
// page says which cards it holds and where each can go: the open sea, or a foe.

import type { EncounterView, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { layHand } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { HandCard, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { at } from "../../../packages/shell/src/ui/place.ts";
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
import { LanternItem, LanternStake } from "./lantern.tsx";
import { BAR_H, END_W, HAND_LAY, HERO, encounterOf, enemyId, enemyPlate, faceOf, habitLine, heroPlate, layoutOf, presentedHand } from "./table.tsx";

type Props = ViewProps<Shape>;

/** Every way a card of the hand can be played now: on the open sea, or at a foe. */
export const waysOf = (legal: readonly Legal<Shape>[], uid: number): readonly Way[] =>
  legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, at: l.action.target === null ? TABLE : enemyId(l.action.target) }] : []));

function costSays(cost: number | null, ways: readonly Way[], enc: { readonly unused?: readonly string[] }): Says | null {
  if (cost === null || ways.length === 0 || enc.unused?.includes("energy") === true) return null;
  return { what: "costs", of: "energy", n: cost, on: ways.map((w) => w.key) };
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

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = enc.enemies.filter((e) => v !== null && v.enemies.some((x) => x.uid === e.uid));
  const l = layoutOf(box, enemies.map((e) => e.uid), framedOf(dress, box, o));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  const end = endTurnKey(m.legal);
  const hp = m.view?.hp ?? o.run.hp;
  const held = presentedHand(m)!;
  const hero = placed(HERO);
  const choice = enc.pending !== null && enc.pending.choice !== "scryPlace" ? enc.pending : null;
  const done = m.legal.find((x) => x.action.t === "doneChoosing")?.key ?? null;
  const rules = new Map(o.run.deck.map((c) => [c.uid as unknown as number, c.text]));
  const cards = held.hand.map((h): HandCard => {
    const ways = choice === null ? waysOf(m.legal, h.uid) : [];
    const answer = m.legal.find((x) => x.action.t === "chooseCard" && x.action.card === h.uid)?.key ?? null;
    const rule = rules.get(h.uid);
    return { uid: h.uid, face: faceOf(h), ways, says: costSays(h.cost, ways, enc), ...(rule === undefined ? {} : { rule }), ...(choice === null ? {} : { answer }) };
  });
  const places = enemies.map((e) => {
    const f = placed(enemyId(e.uid));
    return { name: enemyId(e.uid), says: e.name, rect: { x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y } };
  });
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
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} />
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const plate = enemyPlate(e, v, enc.intentsHidden);
        return (
          <div key={e.uid}>
            <IntentRow figure={plate.figure} intent={plate.intent} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)" }} />
            <Plate plate={plate} name={e.name} rect={f.plate} />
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
      <Hand
        cards={cards}
        up={m.aim}
        onUp={(card) => send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
        row={l.hand}
        spots={layHand(cards.length, l.hand.w, HAND_LAY)}
        table={{ rect: l.ground, says: "the sea" }}
        places={places}
        kindWord={(c) => c.face.kind === "habit"}
      />
    </div>
  );
}
