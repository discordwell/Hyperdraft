// The run page between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`; B5.27-run-page): the act's chart,
// the shell's `RunMap` drawn from the run's own map (core run/map.ts `MapView`; content/map.ts `CHART`), in the chart's
// ink on its paper (skin.tsx: chart-paper, chart-ink, soot, lamp, shut, devil, each with a shell token behind it).
//
// - Every stop of the act and every path between them, the whole act at once, so a route through it can be planned
//   (BRIEF 5.27, the owner's golden rule); the stops open now are the page's controls, one a legal `travel` each.
// - Each fight's trouble marks (core `CaseDef.marks`, carried on each stop's view before it is chosen; LN360) hung
//   under its stop by the trouble's sign, and said by the key over the map.
// - Under the map, what the stop stood on offers before the next row: Water's choice (a drink or the engine shed) and a
//   Berth's card, each its control; what the last step set or picked up, said in their place; and any other legal action as
//   a plain control. A stop that asks something of her has a page of its own in the chart's place (stop.tsx).
//
// The map is drawn across, as the line runs: the act's twelve rows from the left to the end of the line at the right.
// Drawn as a climb (A1 r1), rows of 44 px stops stood 60 px apart on a wide screen and over each other wherever a stop
// offered cards under the map. On a phone held sideways it is the same map, with what the stop offers in a column at its
// right (phone/chart.tsx `PhoneRunBody`).
//
// A1 r1 (2026-12-20): the run is travelled on the chart and the lead board is gone, so the board's sidings, stations
// and days ahead went with it. How the page looks is G2's; this draws the chart with the shell's parts and says true
// things.

import type { CSSProperties, ReactNode } from "react";
import type { CardFaceView, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, goldRange, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Legal, RunLayer, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { MapInks } from "../../../packages/shell/src/ui/RunMap.tsx";
import { RunMap } from "../../../packages/shell/src/ui/RunMap.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { MarkSaid, foePage } from "./wiki.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { BERTH } from "../content/keys.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import type { Trouble } from "../mechanics/types.ts";
import { riderPage } from "../wiki/pages.ts";
import type { Aboard, BerthAct, BerthSet, GlyphName, LtObs, Model, Shape } from "./shape.tsx";
import { CONTROL, FIG, VALUE, berthOfPayload, faceOf, keptDeck, pageObs } from "./shape.tsx";
import { FACE_LEAST, FACE_RATIO } from "./faces.ts";
import { SLOT } from "./layout.tsx";
import { BILL } from "./road.tsx";
import { Standing } from "./staged.tsx";
import { StopPage, stopOf } from "./stop.tsx";
import { stripFor } from "./strip.tsx";
import { PhoneRunBody } from "./phone/chart.tsx";
import { PhoneIntroRoom } from "./phone/intro.tsx";
import { TAP } from "./phone/rect.tsx";

type Props = ViewProps<Shape>;

// ---- the game's words ----------------------------------------------------------------------------------------------

/** A string of the bible's (bible/story.ts `strings`) by its path; a path it lacks fails as the client loads. */
export function bible(path: string): string {
  const s = (story.strings ?? []).find((x) => x.path === path);
  if (s === undefined) throw new Error(`client: the bible has no string ${path}`);
  return s.text;
}

const W = wordsOf(game);

/** The game's word for its relics: fittings. Its money is said plainly on a control (WORDS rule 9). */
const RELIC = W.relic ?? "relic";

/** The hero's name, the word the chart marks her stop with. */
export const HERO = W.hero ?? "Daisy";

function cap(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}

// ---- the chart's inks ----------------------------------------------------------------------------------------------

export const INK = "var(--game-chart-ink, var(--on-paper))";
export const PAPER = "var(--game-chart-paper, var(--paper))";
const SOOT = "var(--game-soot, var(--ink))";
export const LAMP = "var(--game-lamp, var(--focus))";
const SHUT = "var(--game-shut, var(--line))";
export const DEVIL = "var(--game-devil, var(--hot))";
/** The cab wall the chart is pinned on (the kept style's chart: iron plates, slate). */
export const CAB_WALL = "var(--game-cab-wall, var(--ground))";

/** The page's inset: the sheet's and the rows' under it. */
const PAD = 16;

/**
 * The map's parts in the chart's inks (RunMap `inks`): the way taken blacked with soot, the line ahead in ink, the ways
 * open now in the lamp's glow, the ways left behind washed out, a course plotted in the Devil's raspberry.
 */
export const CHART_INKS: MapInks = { taken: SOOT, ahead: INK, open: LAMP, shut: SHUT, course: DEVIL, stop: PAPER, here: LAMP };

// ---- the run layer -------------------------------------------------------------------------------------------------

/** The run's map as the presented page's observation holds it, or null off a run on a map. */
export const mapOf = (o: Observation | null | undefined): NonNullable<Observation["run"]["map"]> | null => o?.run.map ?? null;

/**
 * The run layer's state (game.ts `Views.layer`): the act's map as the engine shows it (core `MapView`, a superset of the
 * shell's `MapFacts`). A run on a map passes no places and opens none of its own: the map's stops and the page's
 * `travel` actions are the layer (`stopsOpen`). The map is the presented page's own, so it stays drawn while a step taken
 * on it plays.
 */
export function layerOf(m: Model): RunLayer<string> {
  const map = mapOf(pageObs(m)?.inner);
  return map === null ? { passed: [], open: [] } : { passed: [], open: [], map };
}

/** The map's stops open now, each by the legal action that goes there (a `travel`). */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [[l.action.action.stop as string, l.key] as const] : [])));
}

/**
 * Each kind of stop drawn by a glyph of the game's, by what the chassis does there: a fight, a hard fight, Water (a
 * drink or the engine shed), the shop, a Wreck's fittings, a Pick-up's flatcar; the end of the line its own, and a stop
 * hidden on purpose the unknown's, before and after it is reached.
 */
export function mapGlyphs(): Readonly<Record<string, GlyphName>> {
  const kinds = game.content.map?.kinds ?? {};
  const of = Object.entries(kinds).map(([k, d]): readonly [string, GlyphName] => {
    const does = d.does;
    switch (does.does) {
      case "fight":
        return [k, does.tier === "elite" ? "elite" : "hit"];
      case "rest":
      case "either":
        return [k, "water"];
      case "study":
        return [k, "shed"];
      case "fence":
        return [k, "shop"];
      case "prize":
        return [k, "relic"];
      case "mech":
        return [k, "on"];
      case "event":
        return [k, k === "pickup" ? "flatcar" : k === "find" ? "relic" : "unknown"];
    }
  });
  return { ...Object.fromEntries(of), [LAST_STOP]: "last", [UNKNOWN_STOP]: "unknown" };
}

/**
 * What a fight pays, as its stop's tooltip says it: the money as the reward page says it was paid ("Paid 15"), then the
 * fitting and the card. Regression (T7 r1 p1, looker-screen 12, first-timer 6): the board's own words said "30 scrip, a
 * fitting and a card", where the bar and the reward say money.
 */
export function paysLine(pay: { readonly gold: number; readonly relic: boolean; readonly card: boolean }, more: readonly string[] = [], gold: { readonly lo: number; readonly hi: number } | null = null): string | null {
  // A tier whose gold is drawn from a range says the range, never its middle alone (LN540; core `rewardText`).
  const money = gold !== null && gold.lo < gold.hi ? `${gold.lo} to ${gold.hi}` : `${pay.gold}`;
  const parts = [...(pay.gold > 0 ? [money] : []), ...(pay.relic ? [`a ${RELIC}`] : []), ...(pay.card ? ["a card"] : []), ...more];
  if (parts.length === 0) return null;
  return `pays ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`}`;
}

/** The gold a fight stop pays, as its tier's range (core `goldRange`): the boss's at the end of the line; null for a stop that is no fight. */
export function goldOfStop(kind: string): { readonly lo: number; readonly hi: number } | null {
  if (kind === LAST_STOP) return goldRange(game.content.economy, "boss");
  const does = game.content.map?.kinds[kind]?.does;
  return does?.does === "fight" ? goldRange(game.content.economy, does.tier) : null;
}

/** The game's word for its money (content words `money`), which the engine's sentences say and a control never does. */
const MONEY = new RegExp(`\\b${W.money ?? "gold"}\\b`, "g");

/**
 * What a stop hidden on purpose says before it is reached. Regression (2026-12-22, the wiki's check at a desk): its
 * tooltip said only that a press marks it, and no page explained it.
 */
export const UNKNOWN_SAYS = "you see what it is when you get there";

/**
 * The map as its stops' tooltips say it (RunMap `stopSays`): a fight's pay from its data (`paysLine`), and every other
 * stop's words with the money said plainly (T7 r1's cold read: a control says money, never the trade's word).
 */
export function chartWords(map: MapFacts, act: number | null = null): MapFacts {
  // The last stop says who waits there, under its kind, which the chart's key explains. Regression (a player's look,
  // 2026-12-21): it said "End of the line" alone on the Devil's own chart, even when pointed at.
  const boss = act === null ? undefined : bossName(act);
  return {
    ...map,
    stops: map.stops.map((s) => {
      const more = ((s as { readonly modules?: readonly { readonly words: string }[] }).modules ?? []).map((m) => m.words);
      const says = s.kind === UNKNOWN_STOP ? UNKNOWN_SAYS : s.pays === undefined ? (s.says ?? "").replace(MONEY, "money") : (paysLine(s.pays, more, goldOfStop(s.kind)) ?? "");
      return { ...s, says, ...(s.kind === LAST_STOP && boss !== undefined ? { name: boss } : {}) };
    }),
  };
}

/** Who waits at the end of an act's line, by the name of his fight ("The Devil Himself"). */
export function bossName(act: number): string | undefined {
  const a = game.content.acts.find((x) => x.act === act);
  return a === undefined ? undefined : game.content.cases[a.boss.fallback]?.name;
}

/** The trouble marks a stop can carry (content/fights.ts, a case's `marks`: story strings chart/mark/*), by trouble. */
const TROUBLES: readonly Trouble[] = ["ahead", "alongside", "aboard"];

/** The trouble a mark says, by the story's words for it; null for a mark of other words. */
export function troubleOfMark(mark: string): Trouble | null {
  return TROUBLES.find((t) => bible(`chart/mark/${t}`) === mark) ?? null;
}

/** The marks the map's stops ahead carry, each once, in the order the troubles are listed and then as met. */
export function marksAhead(map: MapFacts): readonly string[] {
  const all = new Set(map.stops.flatMap((s) => (s.been === undefined ? (((s as { readonly marks?: readonly string[] }).marks ?? [])) : [])));
  const known = TROUBLES.map((t) => bible(`chart/mark/${t}`)).filter((w) => all.has(w));
  return [...known, ...[...all].filter((w) => !known.includes(w))];
}

/** The marks of a stop (core `MapStopView.marks`). */
const marksOf = (s: MapFacts["stops"][number]): readonly string[] => (s as { readonly marks?: readonly string[] }).marks ?? [];

/** A mark drawn by its trouble's sign in the Devil's raspberry, as on his own chart; a mark of other words by its words. */
export function Mark(props: { readonly mark: string; readonly size: number }) {
  const t = troubleOfMark(props.mark);
  return (
    <span data-mark={props.mark} style={{ display: "inline-flex", alignItems: "center", color: DEVIL }}>
      {t === null ? <span style={{ fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>{props.mark}</span> : <Glyph name={t} size={props.size} title={props.mark} />}
    </span>
  );
}

/** The most room the last stop's figure and name take under it. */
const WAITING = { w: 96, h: 58 } as const;

/** Who waits at the end of the line, drawn and named under the act's last stop. */
function Waiting(props: { readonly act: number }) {
  const boss = game.content.acts.find((x) => x.act === props.act)?.boss.fallback;
  const foe = boss === undefined ? undefined : game.content.cases[boss]?.enemies[0]?.enemy;
  const name = bossName(props.act);
  // The map's marks take no pointer; this one says who he is, and has his page (none for a foe the wiki keeps to itself).
  const tip = useTip({ title: name ?? "", line: `The boss at the end of Act ${props.act}.` }, { focusable: false, page: foe === undefined ? null : foePage(foe as string) });
  return name === undefined || foe === undefined ? null : (
    <span {...tip} data-waiting={foe} style={{ pointerEvents: "auto", display: "flex", flexDirection: "column", alignItems: "center", width: WAITING.w, color: INK, transform: "translateX(-10px)" }}>
      <span style={{ width: WAITING.w, height: WAITING.h }}>
        <Art artKey={`char/${foe as string}/idle`} w={WAITING.w} h={WAITING.h} fit="contain" alt="" />
      </span>
      <span className="display" style={{ fontSize: 15, lineHeight: 1.1, textAlign: "center" }}>{name}</span>
    </span>
  );
}

/** Whether a stop is one of the road's that says its own name: an Unknown the run knows. */
const KNOWN = (s: MapFacts["stops"][number]): boolean => s.kind === "unknown" && s.been === undefined && s.name !== undefined;

/** Each stop's marks, as the map hangs them under it (RunMap `under`, by stop id); under the last, who waits there (`act`). */
export function underOf(map: MapFacts, act: number | null = null): Readonly<Record<string, ReactNode>> {
  return Object.fromEntries(
    map.stops.flatMap((s) => {
      if (s.kind === LAST_STOP && act !== null) return [[s.id, <Waiting key={s.id} act={act} />] as const];
      const marks = marksOf(s);
      // A stop hidden from the rest that this run knows (Ezra's) says what stands there; a phone's chart has no room for it, and says it held.
      if (act !== null && marks.length === 0 && KNOWN(s)) return [[s.id, <span key={s.id} className="display" data-known={s.id} style={{ fontSize: 12, lineHeight: 1.05, textAlign: "center", maxWidth: 92, padding: "0 3px", borderRadius: 6, background: PAPER, opacity: s.been === "passed" ? 0.45 : 1 }}>{s.name}</span>] as const];
      if (marks.length === 0) return [];
      return [
        [
          s.id,
          <span key={s.id} data-marks-of={s.id} style={{ display: "inline-flex", gap: 2, padding: "0 3px", borderRadius: 999, background: PAPER, opacity: s.been === "passed" ? 0.45 : 1 }}>
            {marks.map((m) => (
              <Mark key={m} mark={m} size={16} />
            ))}
          </span>,
        ] as const,
      ];
    }),
  );
}

// ---- the run bar -----------------------------------------------------------------------------------------------------

/** The run bar's height, in design px. */
export const BAR_H = 36;

/**
 * The run bar's layer: over the shell's flight layer, where the run's introduction and a page's panels stand, and under
 * its drawers and tooltips (theme/css.ts `layer`). With the scrip first at the bar's left, clear of a drawer that opens
 * from the right, the run's money stays on screen at every point of a run (LN294). Regressions (early slice, verifier r2
 * findings 1 and 6): the introduction covered the whole page, the bar and its scrip with it, after the run had started;
 * and the deck's and the settings' drawers covered the scrip at the bar's right on the chart.
 */
export const BAR_LAYER = "calc(var(--z-flight) + 1)";

/** A fitting's picture on the bar, as tall as the bar lets it stand (early slice, verifier r2: at 24 it read as a dot). */
export const FITTING = 30;

/**
 * The run bar on every page of a run between fights and at its end (LN294): the scrip (`valueOf "gold"`) first, Daisy's
 * health, the deck (which opens the drawer) and each fitting bolted on, its picture saying its name and what it does.
 */
export function TrainBar(props: { readonly model: Model; readonly send: Send<Shape> }) {
  const o = pageObs(props.model)?.inner;
  if (o === undefined) return null;
  const hp = props.model.view?.inner.hp ?? o.run.hp;
  const deck = keptDeck(o.run.deck).length;
  return (
    <>
      <PhoneIntroRoom />
      <RunBar
        style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H, zIndex: BAR_LAYER }}
        left={
          <>
            <BarItem glyph="gold" n={o.run.gold} valueOf={VALUE.gold} label={`Money ${o.run.gold}`} tip={{ title: `Money: ${o.run.gold}`, line: "The Devil's own paper money, spent at the shop." }} />
            <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(FIG.hero)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "Daisy's health. At 0 the run is over." }} />
          </>
        }
        right={
          <>
            <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck ${deck}`} control={CONTROL.deck} onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own. Each one can be played or laid on a carriage." }} />
            {o.run.relics.map((r) => (
              <ThingHeld key={r.relic} thing={heldOf(pageObs(props.model), r)} size={FITTING} />
            ))}
            {(pageObs(props.model)?.aboard ?? []).map((r) => (
              <RiderHeld key={r.key} rider={r} />
            ))}
          </>
        }
        variant={o.run.tuning?.name ?? null}
      />
    </>
  );
}

/** A rider aboard, as the bars draw her: her whole figure, and her name and what she does for the train. On a phone she is a tap's size. */
export function RiderHeld(props: { readonly rider: Aboard }) {
  const { key, name, text } = props.rider;
  const phone = useForm() === "phone";
  const tip = useTip({ title: name, line: text }, { page: `u:${riderPage(key)}` });
  return (
    <span {...tip} role="img" aria-label={name} data-held={`rider/${key}`} style={{ display: "inline-flex", flex: "none", alignItems: "center", justifyContent: "center", width: phone ? TAP : FITTING + 8, height: phone ? TAP : FITTING, ...(phone ? { margin: "0 -4px" } : {}) }}>
      <Art artKey={`char/${key}/idle`} w={FITTING + 8} h={FITTING} fit="contain" alt="" />
    </span>
  );
}

/**
 * A fitting as the bars draw it: its picture, its name and what it does; the Berth with its card names the card it holds
 * ("First-Class Berth: Armour Plate"). Regression (early slice, verifier r3 finding 4): after a Berth's pick nothing on any
 * page said which card rode its flatcar.
 */
export function heldOf(o: Pick<LtObs, "berths" | "inner"> | null, r: { readonly relic: string; readonly name: string; readonly text: string }): Thing {
  const held = r.relic === BERTH ? o?.berths?.[0] : undefined;
  const card = held === undefined ? undefined : o?.inner.run.deck.find((c) => (c.uid as unknown as number) === held.card);
  return { picture: `relic/${r.relic}`, name: card === undefined ? r.name : `${r.name}: ${card.name}`, text: card === undefined ? r.text : `${card.name} rides on carriage ${held!.flatcar} in every fight. ${r.text}` };
}

// ---- what the stop stood on offers ---------------------------------------------------------------------------------

/** Water's choice (core `choosingAt`, the board's `offDuty` actions while it waits): each thing the stop offers. */
export type ChoiceItem = { readonly key: ActionKey; readonly what: "rest" | "study" | "fence" };

/** What the run page draws besides the map: each legal action once, by the part that draws it. */
export type RunParts = {
  readonly stops: Readonly<Record<string, ActionKey>>;
  readonly choice: readonly ChoiceItem[];
  readonly berth: readonly BerthItem[];
  /** Every other legal action (a forced act of the train's alone, say), each a plain control by the engine's name for it. */
  readonly plain: readonly ActionKey[];
};

/** The run page's parts read from the legal actions. */
export function runParts(m: Model): RunParts {
  const choice: ChoiceItem[] = [];
  const berth: BerthItem[] = [];
  const plain: ActionKey[] = [];
  for (const l of m.legal) {
    const a = l.action.t === "inner" ? l.action.action : null;
    if (a?.t === "travel") continue;
    if (a?.t === "offDuty") {
      choice.push({ key: l.key, what: a.what });
      continue;
    }
    if (a?.t === "mech") {
      const b = berthOfPayload(a.payload);
      if (b !== null) {
        berth.push({ key: l.key, ...b });
        continue;
      }
    }
    // Buck's cards are drawn as cards, over the page (gift.tsx).
    if (a?.t === "mech" && a.payload.startsWith(`${TRAIN_ACTS.buck}:`)) continue;
    plain.push(l.key);
  }
  return { stops: stopsOpen(m.legal), choice, berth, plain };
}

/** The chart's painted frame past its sheet (`ChartSheet`'s shadow), clear of the strip over it. */
const CHART_FRAME = 10;
/** The height of Water's choice under the map. */
const CHOICE_H = 96;
/** The height of a plain row: a note, or the plain controls. */
const NOTE_H = 56;

/** Water's choice: each thing the stop offers, its control, under the stop's own word. */
function ChoiceRow(props: { readonly o: Observation; readonly choice: readonly ChoiceItem[]; readonly style: CSSProperties }) {
  const heal = props.o.screen.view === "board" ? props.o.screen.restHeals : 0;
  const { word } = stopWords(props.o);
  return (
    <div data-region="stop-choice" className="col" style={{ alignItems: "center", gap: 6, ...props.style }}>
      {word !== "" && (
        <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
          <Words text={word} />
        </span>
      )}
      <div className="row" style={{ gap: 16, justifyContent: "center", flexWrap: "nowrap" }}>
        {props.choice.map((c) => (
          <ChoiceButton key={c.key} item={c} heal={heal} />
        ))}
      </div>
    </div>
  );
}

export function ChoiceButton(props: { readonly item: ChoiceItem; readonly heal: number; readonly style?: CSSProperties }) {
  const { key, what } = props.item;
  const name = W.dayOffName[what];
  const tip = useTip({ title: name, line: what === "rest" ? `Heal ${props.heal} health.` : `${cap(W.dayOffAction[what])}.` });
  const glyph: GlyphName = what === "rest" ? "water" : what === "study" ? "shed" : "shop";
  return (
    <ActionButton actionKey={key} tip={tip} moveOn={what} attrs={{ "data-choice": what }} style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 48, padding: "4px 16px", textTransform: "none", ...props.style }}>
      <Glyph name={glyph} size={28} />
      {what === "rest" ? (
        // What the drink does, said on its control: Daisy's health rises by the board's own heal (B5.29-page-says).
        <span className="display" {...saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: props.heal, on: [key] })}>
          {name} <Glyph name="health" size={20} style={{ verticalAlign: "-3px", margin: "0 1px 0 4px" }} />+<span data-value-of={VALUE.restHeal}>{props.heal}</span>
        </span>
      ) : (
        // Regression (a player's run, 2026-12-22): it said its name alone, and what it does was behind a hover.
        <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.1 }}>
          <span className="display">{name}</span>
          <span style={{ fontSize: 13 }}>{cap(W.dayOffAction[what])}</span>
        </span>
      )}
    </ActionButton>
  );
}

/** The other legal actions, each a plain control by the engine's own name for it. */
function PlainRow(props: { readonly keys: readonly ActionKey[]; readonly style: CSSProperties }) {
  const store = useStore();
  return (
    <div data-region="run-plain" className="row" style={{ gap: 12, justifyContent: "center", alignItems: "center", ...props.style }}>
      {props.keys.map((k) => (
        <ActionButton key={k} actionKey={k}>
          {store.nameOf(k)}
        </ActionButton>
      ))}
    </div>
  );
}

/** A Pick-up the last step made, said in its place under the map until the next step (shape.tsx `Local.picked`). */
export function pickedWords(flatcars: number): TipWords {
  return flatcars > 0 ? { title: `A carriage picked up: ${flatcars} now`, line: "Your train has one more place for a card." } : { title: "No room for a carriage", line: "Your train has all the carriages it can pull, so you got money instead." };
}

function PickedNote(props: { readonly flatcars: number; readonly style: CSSProperties }) {
  const w = pickedWords(props.flatcars);
  const tip = useTip(w);
  return (
    <div data-region="picked" style={{ display: "flex", justifyContent: "center", alignItems: "center", ...props.style }}>
      <span {...tip} role="img" aria-label={w.title} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: "var(--fs-lg)" }}>
        <Glyph name="flatcar" size={32} />
        <span>
          <Words text={w.title} />
        </span>
      </span>
    </div>
  );
}

// ---- a Berth's card ----------------------------------------------------------------------------------------------------

/** One of the Berth's offers: the action's key, and the card and flatcar it is for (shape.tsx `berthOfPayload`). */
export type BerthItem = { readonly key: string } & BerthAct;

/**
 * The face the deck's cards are drawn at in a row at the page's foot: the hand's, which holds every card's words with its
 * title whole (test/faces.test.tsx), or down to the least one where there are more of them (`deckRow`). Regression (early
 * slice, verifier r3, its blocker): drawn at 72 by 100, Armour Plate's name read "ARMC" and its words ran out of the card.
 */
export const BERTH_FACE = { w: SLOT.w, h: SLOT.h } as const;
const BERTH_GAP = 8;
/** The Berth's gap over its heading and under its cards. */
const BERTH_AROUND = 16;
/** The Berth's heading row: its fitting's picture and what it asks. */
const BERTH_HEAD = 40;
/** The line under a card that says which carriage it would ride. */
const BERTH_ON = 24;
/** A Berth's card set, said in the row's place: its height. */
export const BERTH_SET_H = BERTH_HEAD + 16;
/** Room beside rows that may scroll, for a scrollbar the browser draws beside its body. */
const SCROLLBAR = 14;
/** The fight's closing line's row under the reward's heading (pages.tsx `Haul`): a line of --fs-md and its gap. */
export const CLOSE_ROW = 32;
/**
 * The reward page's height besides its card: the heading, the fight's closing line and what the fight paid, SKIP, the
 * gaps and the padding. Regression (T7 r1 p1, the gate's screen.covered): with the closing line drawn and the room left
 * as before it, SKIP stood 8 px under the Berth's heading at 1024 by 768 and 1280 by 720.
 */
export const REWARD_AROUND = 210 + CLOSE_ROW;

export type DeckRow = { readonly face: { readonly w: number; readonly h: number }; readonly foot: number; readonly per: number; readonly scrolls: boolean; readonly h: number };

/**
 * `n` cards of the deck laid at the bottom of the page for a Berth (`foot`: a line under each): every one of them whole, side by side in one row while the page is
 * wide enough, else in two or more, at the hand's face or down to the least one, under the reward page's own cards. A
 * page too short for its rows scrolls them down. Regression (a player's look, 2026-12-21: "each card overlaps the next
 * and the last runs off the page"): one row held them all, each drawn over the one before.
 */
export function deckRow(n: number, size: { readonly w: number; readonly h: number }, foot = 0): DeckRow {
  if (n === 0) return { face: BERTH_FACE, foot, per: 0, scrolls: false, h: 0 };
  const width = size.w - 2 * PAD - 2 * SCROLLBAR;
  const most = Math.max(1, Math.floor((width + BERTH_GAP) / (FACE_LEAST.w + BERTH_GAP)));
  const rows = Math.ceil(n / most);
  const per = Math.ceil(n / rows);
  const around = BERTH_HEAD + 6 + BERTH_AROUND;
  const room = Math.max(BERTH_FACE.h, size.h - BAR_H - REWARD_AROUND - SLOT.h - around);
  const byH = ((room - (rows - 1) * BERTH_GAP) / rows - foot) / FACE_RATIO;
  const w = Math.floor(Math.max(FACE_LEAST.w, Math.min(BERTH_FACE.w, (width - (per - 1) * BERTH_GAP) / per, byH)));
  const h = Math.round(w * FACE_RATIO);
  const all = rows * (h + foot) + (rows - 1) * BERTH_GAP;
  return { face: { w, h }, foot, per, scrolls: all > room, h: around + Math.min(all, room) };
}

/** The rows `deckRow` laid, as a grid. */
const rowsStyle = (lay: DeckRow): CSSProperties => ({ display: "grid", gridTemplateColumns: `repeat(${lay.per}, ${lay.face.w}px)`, gridAutoRows: lay.face.h + lay.foot, justifyContent: "center", alignSelf: "stretch", minHeight: 0, gap: BERTH_GAP, ...(lay.scrolls ? { overflowX: "hidden", overflowY: "auto" } : {}) });

/** The Berth's fitting as the run holds it: its name and its words. */
export function berthFitting(o: Observation): { readonly name: string; readonly text: string } {
  return o.run.relics.find((r) => r.relic === BERTH) ?? { name: cap(RELIC), text: "" };
}

/** The Berth's heading: its fitting's picture and what it asks, the fitting's words behind a hover. */
export function BerthHead(props: { readonly title: string; readonly line: string; readonly children: ReactNode; readonly style?: CSSProperties }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-region="berth-head" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, height: BERTH_HEAD, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", ...props.style }}>
      <span style={{ width: 36, height: 36, flex: "none", borderRadius: "50%", overflow: "hidden", border: "var(--stroke-hair) solid var(--line)" }}>
        <Art artKey={`relic/${BERTH}`} w={36} h={36} fit="cover" alt="" />
      </span>
      {props.children}
    </span>
  );
}

const cardAt = (o: Observation, uid: number | null): CardFaceView | undefined => o.run.deck.find((x) => (x.uid as unknown as number) === uid);

/** What the Berth asks now: a card, or the carriage of the one picked. */
export function berthAsks(berth: readonly BerthItem[], o: Observation): string {
  const on = berth.find((b) => b.flatcar !== null);
  return on === undefined ? "Pick a card to ride in every fight" : `Which carriage does ${cardAt(o, on.card)?.name ?? "it"} ride on?`;
}

/** The cards the Berth may take, or the one picked once for each carriage it may ride, each whole and the control that takes it. */
export function BerthCards(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly w: number; readonly h: number }) {
  return (
    <>
      {props.berth.map((b) => {
        const c = cardAt(props.o, b.card);
        if (c === undefined) return null;
        const tip = b.flatcar === null ? { title: `Pick ${c.name}`, line: "It starts every fight from now on coupled, free. Next you pick its carriage." } : { title: `Put ${c.name} on carriage ${b.flatcar}`, line: "It rides there in every fight from now on, coupled free from the first turn." };
        return (
          <BerthCard key={b.key} actionKey={b.key} tip={tip}>
            <Card face={faceOf(c)} w={props.w} h={props.h} zone="berth" kindWord={false} />
            {b.flatcar !== null && (
              <span className="display" style={{ display: "block", height: BERTH_ON, lineHeight: `${BERTH_ON}px`, fontSize: 14, textAlign: "center" }}>
                Carriage {b.flatcar}
              </span>
            )}
          </BerthCard>
        );
      })}
    </>
  );
}

/** Back to the Berth's cards, while the one picked waits for its carriage. */
export function BerthAnother(props: { readonly berth: readonly BerthItem[]; readonly style?: CSSProperties }) {
  const store = useStore();
  const key = props.berth.find((b) => b.card === null)?.key;
  return key === undefined ? null : (
    <ActionButton actionKey={key} {...(props.style === undefined ? {} : { style: props.style })}>
      {store.nameOf(key)}
    </ActionButton>
  );
}

/** The rows the Berth's cards take at the page's foot. */
export const berthLay = (berth: readonly BerthItem[], size: { readonly w: number; readonly h: number }): DeckRow =>
  deckRow(berth.filter((b) => b.card !== null).length, size, berth.some((b) => b.flatcar !== null) ? BERTH_ON : 0);

/**
 * The Berth's choice (the train's act between fights): its heading, the fitting's picture and what it asks, and each card of
 * the deck it can take, whole, the control that picks it; then that card once for each carriage. Drawn under the chart, or
 * under a reward, so every card offered is in reach at once. Regression (early slice, verifier r3 finding 4): a bed's
 * glyph and three small tiles said nothing of what the row was for.
 */
export function BerthRow(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly lay: DeckRow; readonly style?: CSSProperties }) {
  const { lay } = props;
  const fitting = berthFitting(props.o);
  return (
    <div data-region="berth" style={{ position: "absolute", left: PAD, right: PAD, bottom: 8, height: lay.h - 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, ...props.style }}>
      <div className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap", height: BERTH_HEAD }}>
        <BerthHead title={fitting.name} line={fitting.text}>
          <span>
            <Words text={berthAsks(props.berth, props.o)} />
          </span>
        </BerthHead>
        <BerthAnother berth={props.berth} />
      </div>
      <div data-zone="berth" style={rowsStyle(lay)}>
        <BerthCards berth={props.berth} o={props.o} w={lay.face.w} h={lay.face.h} />
      </div>
    </div>
  );
}

function BerthCard(props: { readonly actionKey: string; readonly tip: TipWords; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-way": "berth" }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, flex: "none", textTransform: "none" }}>
      {props.children}
    </ActionButton>
  );
}

/** The Berth's card just set, said in the row's place until the next step: the fitting's picture, the card and its flatcar. */
export function BerthDone(props: { readonly set: BerthSet; readonly o: Observation; readonly style?: CSSProperties }) {
  const f = berthFitting(props.o);
  return (
    <div data-region="berth-set" style={{ position: "absolute", left: PAD, right: PAD, bottom: 8, height: BERTH_SET_H - 8, display: "flex", justifyContent: "center", alignItems: "center", ...props.style }}>
      <BerthHead title={`${f.name}: ${props.set.name}`} line={f.text}>
        <span>
          <Words text={`${props.set.name} rides on carriage ${props.set.flatcar}`} />
        </span>
      </BerthHead>
    </div>
  );
}

// ---- the run page ----------------------------------------------------------------------------------------------------

/** The heading's height over the map: the act's name and the marks' key. */
const HEAD_H = 36;

/** Under the map, bottom up: each part the page draws there, with its height. */
function underMap(m: Model, o: Observation, parts: RunParts, size: DesignBox["size"]): { readonly h: number; readonly nodes: readonly ReactNode[] } {
  const rows: { readonly h: number; readonly node: (style: CSSProperties) => ReactNode }[] = [];
  const berth = berthLay(parts.berth, size);
  if (parts.berth.length > 0) rows.push({ h: berth.h, node: (style) => <BerthRow key="berth" berth={parts.berth} o={o} lay={berth} style={style} /> });
  else if (m.berthed !== undefined) rows.push({ h: BERTH_SET_H, node: (style) => <BerthDone key="berth-set" set={m.berthed!} o={o} style={style} /> });
  if (parts.choice.length > 0) rows.push({ h: CHOICE_H, node: (style) => <ChoiceRow key="choice" o={o} choice={parts.choice} style={{ position: "absolute", left: PAD, right: PAD, height: CHOICE_H - 8, ...style }} /> });
  if (m.picked !== undefined) rows.push({ h: NOTE_H, node: (style) => <PickedNote key="picked" flatcars={m.picked!} style={{ position: "absolute", left: PAD, right: PAD, height: NOTE_H - 8, ...style }} /> });
  const owes = owedLay(mapOf(o)?.owes ?? [], size.w);
  if (owes.said.length > 0) rows.push({ h: owes.h, node: (style) => <OwedRow key="owes" lay={owes} style={{ position: "absolute", left: PAD, right: PAD, height: owes.h - 8, ...style }} /> });
  if (parts.plain.length > 0) rows.push({ h: NOTE_H, node: (style) => <PlainRow key="plain" keys={parts.plain} style={{ position: "absolute", left: PAD, right: PAD, height: NOTE_H - 8, ...style }} /> });
  let at = 0;
  const nodes = rows.map((r) => {
    const node = r.node({ bottom: at + 8 });
    at += r.h;
    return node;
  });
  return { h: at, nodes };
}

/** A sentence of what the run owes: its size, its line's height, and the least width of a column of them. */
const OWED = { px: 14, line: 20, w: 560, em: 0.5 } as const;
type OwedLay = { readonly said: readonly string[]; readonly per: number; readonly h: number };
/** What the run owes or is owed, side by side under the chart, as many a row as each has the room to be read in. */
function owedLay(said: readonly string[], w: number): OwedLay {
  const per = Math.max(1, Math.min(said.length, Math.floor((w - 2 * PAD + GAP_OWED) / (OWED.w + GAP_OWED))));
  const col = (w - 2 * PAD - (per - 1) * GAP_OWED) / per;
  const lines = said.map((x) => Math.ceil((x.length * OWED.px * OWED.em + 12) / col));
  let h = 8;
  for (let i = 0; i < said.length; i += per) h += Math.max(...lines.slice(i, i + per)) * OWED.line + 4;
  return { said, per, h: said.length === 0 ? 0 : h };
}
const GAP_OWED = 28;

function OwedRow(props: { readonly lay: OwedLay; readonly style: CSSProperties }) {
  return (
    <div data-region="owes" style={{ display: "grid", gridTemplateColumns: props.lay.per === 1 ? "auto" : `repeat(${props.lay.per}, minmax(0, 1fr))`, justifyContent: "center", alignContent: "start", columnGap: GAP_OWED, rowGap: 4, ...props.style }}>
      {props.lay.said.map((x) => (
        <Owes key={x} said={x} />
      ))}
    </div>
  );
}

/** One thing the run owes or is owed, his bills under their own sign. */
export function Owes(props: { readonly said: string }) {
  const bill = props.said.includes("bill of sale");
  return (
    <span data-owes="" style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: OWED.px, lineHeight: `${OWED.line}px` }}>
      {bill && <Standing art={BILL} h={OWED.line} style={{ flex: "none" }} />}
      <span>
        <Words text={props.said} />
      </span>
    </span>
  );
}

/** The act's chart on its sheet, in `box`: the shell's map in the chart's inks, each stop's marks hung under it. */
export function ChartSheet(props: { readonly act: number; readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly x: number; readonly y: number; readonly w: number; readonly h: number }) {
  const inset = 8;
  return (
    <div data-region="chart" style={{ position: "absolute", left: props.x, top: props.y, width: props.w, height: props.h, borderRadius: 6, background: PAPER, color: INK, boxShadow: `0 0 0 2px ${INK}, 0 0 0 6px ${CAB_WALL}, 0 0 0 8px ${DEVIL}` }}>
      <RunMap map={chartWords(props.map, props.act)} open={props.open} w={Math.max(0, props.w - 2 * inset)} h={Math.max(0, props.h - 2 * inset)} glyphs={mapGlyphs()} inks={CHART_INKS} here={HERO} direction="across" under={underOf(props.map, props.act)} style={{ position: "absolute", left: inset, top: inset }} />
    </div>
  );
}

/** The word of the stop the run stands on and what it says of itself (its money said plainly), each "" off a stop. */
export function stopWords(o: Observation): { readonly word: string; readonly says: string } {
  const map = mapOf(o);
  const here = map?.stops.find((s) => s.id === map.at);
  return { word: here === undefined ? "" : (map?.kinds[here.kind] ?? ""), says: (here?.says ?? "").replace(MONEY, "money") };
}

/** What a fitting is, said in the key where a stop ahead pays one (T7 r1 p1, first-timer 6: nothing said what a fitting is). */
export const FITTING_LINE = `A ${RELIC} is a part for your train, kept all run.`;

/** The key's fitting: its sign and word, what it is behind a hover. */
function FittingKey() {
  const tip = useTip({ title: cap(RELIC), line: FITTING_LINE });
  return (
    <span {...tip} data-key-fitting="" role="img" aria-label={cap(RELIC)} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
      <Glyph name="relic" size={18} />
      <span>{cap(RELIC)}</span>
    </span>
  );
}

/** The heading's two ends over the moving land: each on a flat ground of its own, so its words stay still and plain. */
const HEAD_CHIP: CSSProperties = { background: CAB_WALL, borderRadius: 6, padding: "4px 10px" };

/** The heading over the map: the act's name, and the key to the trouble marks on the stops ahead and to a fitting. */
function ChartHead(props: { readonly o: Observation; readonly map: MapFacts | null; readonly top: number; readonly over?: boolean }) {
  const marks = props.map === null ? [] : marksAhead(props.map);
  const fitting = props.map !== null && props.map.stops.some((s) => s.been === undefined && s.pays?.relic === true);
  return (
    <div data-region="chart-head" className="row" style={{ position: "absolute", left: PAD, right: PAD, top: props.top, height: HEAD_H, alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "nowrap" }}>
      <span className="display" style={{ fontSize: "var(--fs-md)", whiteSpace: "nowrap", ...(props.over === true ? HEAD_CHIP : {}) }}>
        {game.content.acts[props.o.run.act - 1]?.name ?? ""}
      </span>
      {(marks.length > 0 || fitting) && (
        <span data-region="chart-key" className="row" style={{ gap: 14, alignItems: "center", flexWrap: "nowrap", fontSize: "var(--fs-sm)", ...(props.over === true ? HEAD_CHIP : {}) }}>
          {marks.map((w) => (
            <MarkSaid key={w} trouble={troubleOfMark(w)} style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
              <Mark mark={w} size={18} />
              {troubleOfMark(w) !== null && <span>{w}</span>}
            </MarkSaid>
          ))}
          {fitting && <FittingKey />}
        </span>
      )}
    </div>
  );
}

/** How tall the strip of land over the chart is on this page (strip.tsx), 0 for none: what the page and its stage both read. */
export function stripOf(m: Model, box: DesignBox): number {
  const o = pageObs(m)?.inner;
  return o === undefined || box.form === "phone" || stopOf(m) !== null ? 0 : stripFor(box.size.h, underMap(m, o, runParts(m), box.size).h);
}

/**
 * The run's body between fights: the heading, the act's chart and under it what the stop stood on offers, in the box
 * under the bar from `top` down (the water tower's page keeps its note over it).
 */
export function RunBody(props: { readonly model: Model; readonly box: DesignBox; readonly top: number; readonly strip?: number }) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined) return null;
  const map = mapOf(o);
  const parts = runParts(m);
  const under = underMap(m, o, parts, props.box.size);
  // The strip where the land goes by under the run's train (the stage's, scene.tsx `runScene`); the heading stands on it.
  const strip = props.strip ?? 0;
  const y = props.top + (strip === 0 ? HEAD_H : strip + CHART_FRAME);
  const { w, h } = props.box.size;
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  return (
    <>
      <div aria-hidden="true" style={{ position: "absolute", left: -left, right: -right, top: BAR_H + strip, bottom: 0, background: CAB_WALL }} />
      <ChartHead o={o} map={map} top={props.top + (strip === 0 ? 0 : 6)} over={strip > 0} />
      {map !== null && <ChartSheet act={o.run.act} map={map} open={parts.stops} x={PAD} y={y} w={w - 2 * PAD} h={Math.max(0, h - y - under.h - 8)} />}
      {under.nodes}
    </>
  );
}

/** The run page: the bar, and under it the stop the train stands at while it asks something (stop.tsx), else the act's chart. */
export function RunPage(props: Props) {
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      {stopOf(props.model) !== null ? <StopPage model={props.model} box={props.box} send={props.send} /> : props.box.form === "phone" ? <PhoneRunBody model={props.model} size={props.box.size} /> : <RunBody model={props.model} box={props.box} top={BAR_H} strip={stripOf(props.model, props.box)} />}
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}
