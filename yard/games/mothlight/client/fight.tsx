// The fight's page. Its hand is the shell's (ui/hand/Hand.tsx: a press picks a card up and never spends it, LN4015); this
// page says which cards it holds and where each can go: the open sea, or a foe.

import type { ReactNode } from "react";
import type { EncounterView, Observation } from "../../../packages/core/src/index.ts";
import { cardLabel } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, ViewProps } from "../../../packages/shell/src/game.ts";
import type { Says } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { Hand } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import { useHandNow } from "../../../packages/shell/src/ui/hand/now.ts";
import type { HandCard, Way } from "../../../packages/shell/src/ui/hand/plays.ts";
import { TABLE } from "../../../packages/shell/src/ui/hand/plays.ts";
import { InPlay } from "../../../packages/shell/src/ui/InPlay.tsx";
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
import { SPENT, buttons } from "../content/economy.ts";
import type { WickView } from "../mechanics/wick.ts";
import { WICK_TUNING, wickOf } from "../mechanics/wick.ts";
import { Burnt } from "./burnt.tsx";
import { KeeperNames, isComing } from "./keeper.tsx";
import { HandFull, LanternItem, LanternStake, LostCard, lostToDark, numbers } from "./lantern.tsx";
import { Lock, lockOn } from "./locks.tsx";
import { paceOf } from "./pace.ts";
import { Played, standsOf } from "./flight.tsx";
import { Rises } from "./rises.tsx";
import { useLanded } from "./sums.ts";
import { whyNot } from "./wiki.tsx";
import type { After, Outcome } from "./outcome.tsx";
import { Loss, Mouths, afterAll, outcomeOf, sameFor, wonBy } from "./outcome.tsx";
import type { Afloat } from "./afloat.tsx";
import { Dish, EndBoard, NearWater, SINKS, WaterLine, sunkTo } from "./afloat.tsx";
import { installHandCss } from "./skin/hand.ts";
import { BAR_H, END_W, HERO, encounterOf, enemyId, enemyPlate, faceOf, foesOn, heroPlate, handSpots, intentOf, layoutOf, marksOf, presentedHand, tellerOf } from "./table.tsx";

installHandCss();

type Props = ViewProps<Shape>;

/** Every way a card of the hand can be played now: on the open sea, or at a foe. */
export const waysOf = (legal: readonly Legal<Shape>[], uid: number): readonly Way[] =>
  legal.flatMap((l) => (l.action.t === "play" && l.action.card === uid ? [{ key: l.key, at: l.action.target === null ? TABLE : enemyId(l.action.target) }] : []));

export function costSays(cost: number | null, ways: readonly { readonly key: ActionKey }[], enc: { readonly unused?: readonly string[] }): Says | null {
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
export function waitsNow(w: WickView | null): string[] {
  if (w === null) return [];
  return [
    ...(w.twice > 0 ? [w.twice === 1 ? "Your next card happens twice" : `Your next ${w.twice} cards happen twice`] : []),
    ...(w.third > 0 ? [`${w.third === 1 ? "The next card" : w.third === 2 ? "The second card from now" : "The third card from now"} happens twice`] : []),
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

function askOf(choice: { readonly choice: "topdeck" | "exhaustFromHand"; readonly remaining: number; readonly own?: { readonly ev: string } }): ReactNode {
  const top = choice.choice === "topdeck";
  return (
    <>
      {top ? "Pick" : choice.own?.ev === "burnUpTo" ? "Burn up to" : "Burn"} <span data-value-of="choice-left">{choice.remaining}</span>{top && " to draw next"}
    </>
  );
}

/** The health ending the turn now costs, on the button that ends it. */
export function costSaid(end: TurnEnd, hp: number, unknown: boolean): { readonly short: string; readonly line: string } {
  const lost = Math.max(0, end.lost);
  const parts = [...(end.hits > 0 ? [`${end.hits} from attacks after Block`] : []), ...(end.bleeds > 0 ? [`${end.bleeds} from Bleeding`] : [])];
  const least = unknown ? "at least " : "";
  if (end.falls) return { short: "You will fall", line: `You lose ${least}${lost} health: ${parts.join(", ")}. You have ${hp}.` };
  return { short: lost === 0 ? (unknown ? "Attacks unknown" : "No damage") : `−${lost}${unknown ? " or more" : ""} health`, line: lost === 0 ? (unknown ? "Some attacks are unknown." : "No attack gets past your Block.") : `You lose ${least}${lost} health: ${parts.join(", ")}.` };
}

/** What ending the turn on this energy does with the wick, on the button (`short`) and in its words. */
export function wickSaid(rule: WickView | null, { energy, statuses }: Pick<EncounterView, "energy" | "statuses">): { readonly lit: boolean; readonly out: boolean; readonly short: string; readonly line: string } {
  const ones = rule?.ones ?? [1], flame = rule?.spark ?? WICK_TUNING.spark, lit = ones.includes(energy);
  if (lit) return { lit, out: false, short: `Wick lit • +${flame} Flame`, line: `The wick lights. Gain ${flame} Flame.` };
  if (rule?.everyWin === true && (rule.lit > 0 || (statuses["grit"] ?? 0) > 0)) return { lit, out: true, short: "Your light goes out", line: `Your lantern goes out, and all your Flame. End with exactly ${numbers(ones)} energy to keep them.` };
  return { lit, out: false, short: `${numbers(ones)} energy → +${flame} Flame`, line: `End with exactly ${numbers(ones)} energy for ${flame} Flame.` };
}

const turnSaid = ({ enc, hp, turnEnd }: After) => ({
  cost: costSaid(turnEnd ?? { lost: enc.incoming.lost, falls: enc.incoming.lost >= hp, hits: enc.incoming.afterBlock, bleeds: 0 }, hp, enc.incoming.unknown.length > 0),
  wick: wickSaid(wickOf(enc), enc),
});

export type Ending = ReturnType<typeof turnSaid> & { /** The wick is seen to burn. */ readonly glows: boolean; /** They are the words of the cards held, `goes`, and not the turn's as it is. */ readonly would: boolean };
/**
 * What the button says of ending the turn: as the cards held would leave it, or as it is. A play let go of goes on being
 * said while it is seen to land: the button took its word back for half a second (filmed 2026-12-23).
 */
export function endingOf(m: Props["model"], enc: EncounterView, goes: readonly string[]): Ending {
  const o = m.shown ?? m.obs!, is = encounterOf(m.obs), here = { enc, hp: o.run.hp, turnEnd: o.turnEnd };
  const now = turnSaid(is === null || is.turn !== enc.turn || is.pending !== null ? here : { enc: is, hp: m.obs!.run.hp, turnEnd: m.obs!.turnEnd });
  const then = afterAll(m.obs, goes), said = then === null ? now : turnSaid(then);
  return { ...said, glows: then === null && turnSaid(here).wick.lit, would: said.cost.short !== now.cost.short || said.wick.short !== now.wick.short };
}

function EndTurn({ says: { cost, wick, glows, would }, action, dress }: { readonly says: Ending; readonly action: ActionKey | null; readonly dress: Dress | null }) {
  const tip = useTip({ title: "End turn", line: `${cost.line} ${wick.line}` });
  return (
    <ActionButton actionKey={action} moveOn="end-turn" control="end-turn" tip={tip} className="turn-ends" attrs={{ ...(glows && action !== null ? { "data-lit": "" } : {}), ...(would ? { "data-would": "" } : {}) }}>
      {dress?.endTurn ?? <EndBoard lit={wick.lit && action !== null} />}
      <b>End turn</b>
      <small data-region="turn-cost">{cost.short}</small>
      {dress?.endTurn === undefined && <small data-region="turn-wick" data-lit={wick.lit ? "" : undefined} data-out={wick.out ? "" : undefined}>{wick.short}</small>}
    </ActionButton>
  );
}

export function framedOf(dress: Dress | null, box: Props["box"], o: Parameters<Dress["bar"]>[0]): { readonly window: Layout["window"]; readonly bar: number } | null {
  if (dress === null) return null;
  return { window: dress.frame.window(box), bar: BAR_H + (dress.bar(o).progress === undefined ? 0 : PROGRESS_H) };
}

export function Held(props: { readonly o: Observation }) {
  const come = useLanded("relics", props.o.run.relics.length);
  if (props.o.run.relics.length === 0) return null;
  return (
    <span data-region="relics" className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
      {props.o.run.relics.map((r, i) => (
        <span key={r.relic} className="held-relic" data-comes={i < come ? undefined : ""}>
          <ThingHeld thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} />
        </span>
      ))}
    </span>
  );
}

export function Fight(props: Props & { readonly dress?: Dress | null }) {
  const { model: m, send, box } = props;
  const shown = useHandNow((n) => n?.uid ?? null) ?? m.aim;
  const dragged = useHandNow((n) => n?.by === "drag");
  const heldKey = useHandNow((n) => n?.key ?? null);
  const dress = props.dress ?? null;
  const o = m.shown ?? m.obs;
  const enc = encounterOf(o);
  if (o === null || enc === null) return null;
  const v = m.view?.encounter ?? null;
  const enemies = foesOn(m);
  const l = layoutOf(box, enemies, framedOf(dress, box, o));
  const caption = dress?.caption?.(m) ?? null;
  const placed = (id: string) => l.figures.find((f) => f.id === id)!;
  // What the card in hand would do: where it is held now; or, picked up or read, what it does with no foe to choose, and
  // to each foe it can be played at.
  const ways = shown === null || dragged ? [] : waysOf(m.legal, shown);
  const tried = outcomeOf(m.obs, heldKey ?? ways.find((w) => w.at === TABLE)?.key ?? null);
  const onFoe = (uid: number): Outcome | null => tried ?? outcomeOf(m.obs, shown === m.aim ? (ways.find((w) => w.at === enemyId(uid))?.key ?? null) : null);
  // The turn's end as it would leave it: said on the button that ends it, before the card is let go of.
  const goes = heldKey !== null ? [heldKey] : shown === m.aim || ways.some((w) => w.at === TABLE) ? ways.map((w) => w.key) : [];
  const yours = tried ?? sameFor(goes.map((key) => outcomeOf(m.obs, key)));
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
    const lock = lockOn(m, h.uid);
    return { uid: h.uid, face: faceOf(h), over: (seen: number) => lock === null ? null : <Lock on={lock} size={40} seen={seen} />, ways, says: costSays(h.cost, ways, enc), ...(rule === undefined ? {} : { rule }), ...(choice !== null ? { answer } : ways.length > 0 ? {} : h.waits && h.playable ? { waits: true } : { tip: whyNot(m, h, rule) }) };
  });
  const lost = cards.length > 0 && lostToDark(enc, wickOf(enc)), { spots, least } = handSpots(cards.length, cards.length + (lost ? 1 : 0), l.hand.w);
  const afloat = cards.map((c): Afloat => ({ uid: c.uid, lit: c.answer !== undefined ? c.answer !== null : c.ways.length > 0 || c.waits === true }));
  const stands = standsOf(held.hand, sunkTo(spots, afloat, SINKS.desk), l.hand);
  const energy = v === null || v.turn === 0 ? null : v.energy, wick = wickOf(enc), ending = endingOf(m, enc, goes), pace = paceOf(m);
  const read = choice === null ? held.hand.find((h) => h.uid === shown) : undefined;
  const asks = read?.cost ?? 0;
  const lamp = { x: hero.feet.x + hero.height * 0.42, y: hero.feet.y - hero.height * 0.36 };
  const places = enemies.map((e) => {
    const f = placed(enemyId(e.uid));
    return { name: enemyId(e.uid), says: e.name, rect: { x: f.plate.x, y: f.intent.y, w: f.plate.w, h: f.plate.y + f.plate.h - f.intent.y } };
  });
  return (
    <div data-region="fight" data-won={m.won ? "" : undefined} data-waits={m.waits ? "" : undefined} data-comes={m.comes?.hides ? "" : undefined} data-still={pace === 0 ? "" : undefined} data-asks={choice === null ? undefined : ""} style={{ position: "absolute", inset: 0 }}>
      <RunBar
        style={{ ...at(l.bar), background: "linear-gradient(to bottom, #040b1af2, #040b1acc)", borderColor: "#7fc4cc3d" }}
        middle={<span data-fight-name="">{enc.case.name}</span>}
        left={<BarItem glyph="gold" n={o.run.gold} valueOf="gold" label={buttons(o.run.gold)} tip={{ title: buttons(o.run.gold), line: SPENT }} />}
        right={
          <>
            <BarItem glyph="deck" n={o.owned.length} valueOf="deck" label={`Deck ${o.owned.length}`} control="deck" onClick={() => send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.owned.length} cards`, line: "Every card you own." }} />
            <LanternItem o={o} />
            <Held o={o} />
            <BehindItem o={o} />
            {o.run.map !== undefined && <BarItem glyph="map" valueOf={undefined} label="Map" control="map" onClick={() => send({ kind: "drawer", open: "map" })} tip={{ title: "The map", line: "Every stop of the act and the paths between them." }} />}
          </>
        }
        variant={o.run.tuning?.name ?? null}
      />
      {held.inPlay.length > 0 && <InPlay faces={held.inPlay} fired={m.fired} phone={false} zone="habits" style={{ position: "absolute", left: l.inPlay.x, top: l.inPlay.y, width: l.inPlay.w }} />}
      <Plate plate={heroPlate(o, enc, v, hp)} name="You" rect={hero.plate} />
      {yours !== null && <Loss at={hero} lost={yours.you === 0 ? null : yours.you} gets={yours.gets} />}
      {enemies.map((e) => {
        const f = placed(enemyId(e.uid));
        const plate = enemyPlate(e, v, enc.intentsHidden, marksOf(tellerOf(m, e.uid), e.uid));
        const would = onFoe(e.uid);
        const taken = would?.foes[e.uid];
        // Its move as the play would leave it, ringed like the card's targets where it is not the move it has now.
        const next = would?.next[e.uid];
        const then = next == null ? plate.intent : intentOf(next, enc.intentsHidden, plate.page);
        const turns = JSON.stringify(then) !== JSON.stringify(plate.intent);
        return (
          <div key={e.uid} data-foe="" data-coming={isComing(m, e.uid)}>
            <IntentRow figure={plate.figure} intent={then} u={1} style={{ position: "absolute", left: f.intent.x, top: f.intent.y, transform: "translate(-50%, -100%)", zIndex: "var(--z-live)", ...(turns ? { outline: "3px solid var(--focus)", outlineOffset: 2, borderRadius: 8 } : {}) }} />
            <Plate plate={plate} name={e.name} rect={f.plate} />
            {taken !== undefined && <Loss at={f} {...taken} />}
          </div>
        );
      })}
      <KeeperNames m={m} foes={enemies} plates={(id) => placed(id).plate} />
      <Mouths foes={enemies.map((e) => ({ id: enemyId(e.uid), at: placed(enemyId(e.uid)), marks: enemyPlate(e, v, enc.intentsHidden, marksOf(tellerOf(m, e.uid), e.uid)).statuses }))} />
      {caption !== null && <Captions lines={[caption]} style={{ position: "absolute", left: l.window.x + 16, width: l.window.w - 32, top: l.window.y + 12 }} />}
      {dress === null && <div aria-hidden="true" data-shade="" style={{ top: l.bandTop - 34 }} />}
      <NearWater cards={afloat} spots={spots} row={l.hand} top={l.bandTop - 40} line={l.line} lamp={lamp} page={box.size} reach={energy === null || wick === null ? null : { from: l.dish.x + l.dish.w / 2, to: l.window.x + l.window.w - END_W + 24, on: ending.glows && end !== null }} />
      <div
        data-region="band"
        style={
          dress === null
            ? { position: "absolute", left: 0, right: 0, top: l.bandTop, bottom: 0 }
            : { position: "absolute", left: l.window.x, width: l.window.w, top: l.bandTop, height: l.window.y + l.window.h - l.bandTop, background: "var(--ink)", borderTop: "var(--stroke-hair) solid var(--line)", borderBottomLeftRadius: dress.frame.radius, borderBottomRightRadius: dress.frame.radius }
        }
      >
        {enc.unused?.includes("energy") !== true && <Dish n={energy} at={{ ...l.dish, x: l.dish.x - (dress === null ? 0 : l.window.x), y: l.dish.y - l.bandTop }} last={energy !== null && wick?.ones.includes(energy) === true} asks={Math.min(asks, energy ?? 0)} short={asks > (energy ?? 0)} played={m.played} stands={stands} pace={pace} />}
        <div className="col" style={{ position: "absolute", left: 20, bottom: 14, gap: 9 }}>
          <Counter glyph="draw" n={held.draw} title="Draw pile" line={held.top.length === 0 ? "Cards still to draw." : `Draw next in this order — ${held.top.join(", ")}.`} valueOf="draw" zone="draw" />
          <Counter glyph="discard" n={held.discard} title="Discard pile" line="These cards can be drawn again after a shuffle." valueOf="discard" zone="discard" />
          <Counter glyph="exhausted" n={held.exhausted} title="Burned" line="Cards out of this fight." valueOf="exhausted" zone="exhausted" />
        </div>
        <Reminders enc={enc} />
        {/* Undo and the lantern stand over the button, inside its width, so a hand of ten cards never covers them. */}
        <div style={{ position: "absolute", right: 18, bottom: 16, width: END_W, display: "grid", justifyItems: "stretch", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 48 }}>
            <UndoButton />
            {choice === null && <LanternStake lantern={o.lantern} wick={wick} would={wonBy(enemies.map((e) => onFoe(e.uid)))} />}
          </div>
          {done !== null ? (
            <ActionButton actionKey={done} moveOn="done" control="done-choosing" className="turn-ends" style={{ padding: "0 0 12px" }}>
              <EndBoard lit={null} />
              <b>Done</b>
            </ActionButton>
          ) : choice !== null ? null : <EndTurn says={ending} action={end} dress={dress} />}
        </div>
      </div>
      {lost && <LostCard rect={{ ...spots.at(-1)!, x: l.hand.x + spots.at(-1)!.x, y: l.hand.y + spots.at(-1)!.y }} />}
      <Burnt uids={m.burnt} o={o} x={24} y={l.stage.y + l.stage.h - 6} />
      <Played played={m.played} stands={stands} lamp={lamp} pace={pace} />
      <HandFull hand={cards.length} x={l.hand.x - 92} y={l.dish.y - 14} />
      <Hand
        cards={cards}
        up={m.aim}
        onUp={(card) => send({ kind: "local", msg: card === null ? { t: "drop" } : { t: "aim", card } })}
        row={l.hand}
        spots={spots.slice(0, cards.length)}
        table={{ rect: l.ground, says: "the sea" }}
        ask={choice === null ? undefined : askOf(choice)}
        places={places}
        least={least}
        wordsFirst
        look={{ w: 240, h: 324 }}
        kindWord={(c) => c.face.kind === "power"}
      />
      <WaterLine cards={afloat} spots={spots} row={l.hand} line={l.line} read={shown} />
      <Rises played={m.played} replays={m.shown !== m.obs} stands={stands} pace={pace} />
    </div>
  );
}
