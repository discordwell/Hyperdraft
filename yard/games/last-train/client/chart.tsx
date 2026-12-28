// The run page between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`; B5.27-run-page): the act's chart
// (sheet/Sheet.tsx) drawn from the run's own map (core run/map.ts `MapView`; content/map.ts `CHART`), and what the page
// says and asks round it.
//
// - Every stop of the act and every path between them, the whole act at once, so a route through it can be planned
//   (BRIEF 5.27, the owner's golden rule); the stops open now are the page's controls, one a legal `travel` each.
// - Where a fight's foes stand (core `CaseDef.marks`, carried on each stop's view before it is chosen; LN360) is drawn by
//   the stop's own picture and said by its words.
// - What the stop stood on offers before the next row has a page of its own (a station: station.tsx; a stop
//   that asks something of her: stop.tsx, in the chart's place). What the last step healed, set or picked up stands on a
//   board beside her engine, and any other legal action as a plain control. A Berth's cards stand in a row under the chart.
//
// The line runs left, as the train does over the chart: the act's twelve rows from the right to the end of the line at the
// left. On a phone held sideways it is the same chart (phone/chart.tsx `PhoneRunBody`).

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import type { CardFaceView, CaseDef, CaseId, Difficulty, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, cardLabel, goldRange, wordsOf } from "../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Legal, Rect, RunLayer, Send, ViewProps, Size } from "../../../packages/shell/src/game.ts";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Corner } from "../../../packages/shell/src/ui/Corner.tsx";
import { useOpenedByPress } from "../../../packages/shell/src/ui/click.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import { UndoButton, undoStands } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { PLOT_LINE, stopSays } from "../../../packages/shell/src/ui/RunMap.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";
import { foePage, riderTip, standingPage } from "./wiki.tsx";
import { TrainSaid, withCount } from "./train-said.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import { RIDERS } from "../content/riders.ts";
import { BERTH, BERTH_CARRIAGES, fitting } from "../content/keys.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import type { TrainCount } from "../mechanics/train/carriages.ts";
import { fullWords } from "../mechanics/train/carriages.ts";
import { numberWord } from "../mechanics/train/say.ts";
import type { Trouble } from "../mechanics/types.ts";
import { BOSS_DOES, FOES_DO, TAKES, waysInWords } from "../mechanics/road/stop-words.ts";
import type { Aboard, BerthAct, BerthSet, GlyphName, LtObs, Model, Shape } from "./shape.tsx";
import { CONTROL, FIG, VALUE, berthOfPayload, faceOf, keptDeck, pageObs } from "./shape.tsx";
import { Purse, SPENT_LINE } from "./clopper.tsx";
import { FACE_LEAST, FACE_RATIO } from "./faces.ts";
import { healsAfterFight, healsBetweenActs } from "./hard.ts";
import { HAND_LAY, SLOT, UNDO } from "./layout.tsx";
import { BILL, trainNow } from "./road.tsx";
import { Standing, TrainAlone } from "./staged.tsx";
import { startPage } from "./start.tsx";
import type { Mark } from "./stop.tsx";
import { MarkSaid, StopPage, givenMarks } from "./stop.tsx";
import { toldExtra } from "./told.tsx";
import { stopOf } from "./stopnow.ts";
import { giftOver } from "./gift.tsx";
import type { BarNumbers } from "./going.ts";
import { kindOf, useGoings, useOpens, useShown } from "./going.ts";
import { closingOver, picturesOver } from "./pages.tsx";
import { pageLate } from "./arrive.ts";
import { useKeysGoOn } from "./keys.ts";
import { Sheet } from "./sheet/Sheet.tsx";
import type { SheetProps, StopSaid } from "./sheet/Sheet.tsx";
import { INK as INKS } from "./skin.tsx";
import { TrainPiece } from "./sheet/pictures.tsx";
import type { StopState } from "./sheet/layout.ts";
import { stripFor } from "./strip.tsx";
import type { TextPx } from "./text.ts";
import { PhoneOwes, PhoneRunBody } from "./phone/chart.tsx";
import { BAR_H as PHONE_BAR, TAP } from "./phone/rect.tsx";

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
export const LAMP = "var(--game-lamp, var(--focus))";
/** The cab wall the chart is pinned on (the kept style's chart: iron plates, slate). */
export const CAB_WALL = "var(--game-cab-wall, var(--ground))";

/** The page's inset: the sheet's and the rows' under it. */
const PAD = 16;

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
 * Each kind of stop drawn by a glyph of the game's, by what the chassis does there: a fight, a hard fight, a station (a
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
 * What a fight pays, as its stop's tooltip says it: the money as the reward page says it was paid ("Paid 3"), then the
 * fitting and the card. Regression (T7 r1 p1, looker-screen 12, first-timer 6): the board's own words said "30 scrip, a
 * fitting and a card", where the bar and the reward say money.
 */
function paysLine(pay: { readonly gold: number; readonly relic: boolean; readonly card: boolean }, more: readonly string[] = [], gold: { readonly lo: number; readonly hi: number } | null = null): string | null {
  // A tier whose gold is drawn from a range says the range, never its middle alone (LN540; core `rewardText`).
  const money = gold !== null && gold.lo < gold.hi ? `${gold.lo} to ${gold.hi}` : `${pay.gold}`;
  const parts = [...(pay.gold > 0 ? [money] : []), ...(pay.relic ? [`a ${RELIC}`] : []), ...(pay.card ? ["a card"] : []), ...more];
  if (parts.length === 0) return null;
  return `pays ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`}`;
}

/** The gold a fight stop pays, as its tier's range (core `goldRange`): the boss's at the end of the line; null for a stop that is no fight. */
function goldOfStop(kind: string): { readonly lo: number; readonly hi: number } | null {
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
const UNKNOWN_SAYS = "you see what it is when you get there";

/**
 * The map as its stops' tooltips say it (RunMap `stopSays`): a fight's pay from its data (`paysLine`), and every other
 * stop's words with the money said plainly (T7 r1's cold read: a control says money, never the trade's word).
 */
function chartWords(map: MapFacts, act: number | null = null, bosses?: Bosses): MapFacts {
  // The last stop says who waits there, under its kind, which the chart's key explains. Regression (a player's look,
  // 2026-12-21): it said "End of the line" alone on the Devil's own chart, even when pointed at.
  const boss = act === null ? undefined : bossName(act, bosses);
  return {
    ...map,
    stops: map.stops.map((s) => {
      const more = ((s as { readonly modules?: readonly { readonly words: string }[] }).modules ?? []).map((m) => m.words);
      const says = s.kind === UNKNOWN_STOP ? UNKNOWN_SAYS : s.pays === undefined ? (s.says ?? "").replace(MONEY, "money") : (paysLine(s.pays, more, goldOfStop(s.kind)) ?? "");
      return { ...s, says, ...(s.kind === LAST_STOP && boss !== undefined ? { name: boss } : {}) };
    }),
  };
}

/** Who this run was dealt at the end of each act (`LtObs.bosses`); where nothing says, each act's own. */
export type Bosses = LtObs["bosses"];

/** The fight with whoever waits at the end of an act's line. */
export const bossFight = (act: number, bosses?: Bosses): CaseDef | undefined => game.content.cases[(bosses?.[act - 1] ?? game.content.acts.find((x) => x.act === act)?.boss.fallback) as CaseId];

/** Who waits at the end of an act's line, by the name of his fight ("The Devil Himself"). */
const bossName = (act: number, bosses?: Bosses): string | undefined => bossFight(act, bosses)?.name;

/** The trouble marks a stop can carry (content/fights.ts, a case's `marks`: story strings chart/mark/*), by trouble. */
const TROUBLES: readonly Trouble[] = ["ahead", "alongside", "aboard"];

/** The trouble a mark says, by the story's words for it; null for a mark of other words. */
export function troubleOfMark(mark: string): Trouble | null {
  return TROUBLES.find((t) => bible(`chart/mark/${t}`) === mark) ?? null;
}

/** The marks of a stop (core `MapStopView.marks`). */
const marksOf = (s: object): readonly string[] => (s as { readonly marks?: readonly string[] }).marks ?? [];

/** Where a fight's foes stand, by its marks (content/fights.ts): what its stop's picture shows; null for a stop with none. */
export const foesOf = (s: object): Trouble | null => marksOf(s).map(troubleOfMark).find((t) => t !== null) ?? null;

/** Who waits at the end of an act's line: his picture's key, his name and his page (null for a foe the wiki keeps to itself). */
export function waitingAt(act: number, bosses?: Bosses): { readonly foe: string; readonly art: string; readonly name: string; readonly page: string | null } {
  const boss = bossFight(act, bosses);
  const foe = String(boss?.enemies[0]?.enemy ?? "");
  return { foe, art: `char/${foe}/idle`, name: boss?.name ?? "", page: foePage(foe) };
}

/** Which of the open stops of one kind it is: a row's stops stand over each other. "" for the only one. */
function whichOf(map: MapFacts, id: string): string {
  const kind = map.stops.find((s) => s.id === id)!.kind;
  const same = map.stops.filter((s) => s.kind === kind && (map.next ?? []).includes(s.id)).sort((a, b) => (a.col ?? 0) - (b.col ?? 0));
  if (same.length < 2) return "";
  const i = same.findIndex((s) => s.id === id);
  return i === 0 ? ", the upper one" : i === same.length - 1 ? ", the lower one" : ", the middle one";
}

/** Who tells her what stands at the Unknown stops: the rider whose rule it is. */
const TELLS = Object.values(RIDERS).find((r) => r.rules.some((x) => x.do === "while" && x.what === "knowsUnknown"))?.name;

/** What the run knows of the stops ahead (shape.tsx `RoadObs.known`), her health, which a price there is said against, its setting, which says what she heals, and the row where whoever waits takes her back carriage while that is ahead (shape.tsx `RunTrain.takesAt`). */
export type Knows = { readonly known: NonNullable<LtObs["road"]>["known"]; readonly hp: number; readonly difficulty: Difficulty; readonly takesAt?: number | undefined };

/** How a stop stands on the way she plans: marked on it, how many of its stops going there would close, whether she has marked one before, and whether the chart is only looked at. */
export type Planned = Parameters<SheetProps["said"]>[2];

/**
 * What a stop of the chart says (`map` as `chartWords` has it): what is won there, where its foes stand and how it stands
 * for her now, in its tooltip and to a screen reader.
 */
export function stopSaid(map: MapFacts, act: number, id: string, state: StopState, plan: Planned, bosses?: Bosses, run?: Knows): StopSaid {
  const s = map.stops.find((x) => x.id === id)!;
  // What can be done at an Unknown she has been told of, while a way leads there.
  const there = KNOWN(s) && state !== "shut" ? run?.known?.[id] : undefined;
  const ways = there === undefined ? undefined : toldExtra(there, run!.hp);
  const last = s.kind === LAST_STOP;
  const boss = last ? waitingAt(act, bosses) : null;
  const word = boss !== null ? boss.name : (map.kinds[s.kind] ?? s.kind);
  const foes = marksOf(s);
  // What a fight pays stands beside its name; what any other stop is, in the line under it.
  const says = stopSays(s);
  // That a press marks a stop is said until she has marked one. Going to a stop off the way she plans says what is lost by
  // it. Regression (a player's look, 2026-12-23): she went to one, and the plan was gone without a word.
  const mark = plan.marked ? (plan.look === true ? PLOT_LINE.planned : PLOT_LINE.marked) : plan.taught || plan.look === true ? "" : PLOT_LINE.mark;
  const lost = plan.leaves === 0 ? "" : `Go here and you can't reach ${plan.leaves > 1 ? "every stop" : "the stop"} you marked.`;
  const now: Readonly<Record<StopState, string>> = { here: `${HERO} is here.`, taken: "Done.", open: lost === "" && plan.marked ? PLOT_LINE.planned : lost, ahead: mark, shut: "No way goes there now." };
  const sentence = (x: string): string => (x === "" || /[.!?\u201d"]$/.test(x) ? x : `${x}.`);
  const ahead = state === "open" || state === "ahead";
  const trouble = foesOf(s);
  const stand = trouble === null || !ahead ? foes : foes.map((x) => `${x}: ${FOES_DO[trouble]}`);
  const told = ahead && KNOWN(s) && TELLS !== undefined ? `${TELLS} knows what it is.` : "";
  const eco = game.content.economy;
  const heals = run === undefined || !ahead ? "" : boss !== null ? (act < game.content.acts.length ? `When this act ends, ${healsBetweenActs(eco, run.difficulty)}` : "") : trouble === null ? "" : healsAfterFight(eco, run.difficulty);
  const line = [boss !== null ? `The boss at the end of Act ${act}. ${run?.takesAt === undefined ? (BOSS_DOES[boss.foe] ?? "") : TAKES.on(run.takesAt + 1)}`.trim() : (s.name ?? ""), s.pays === undefined && there === undefined ? cap(says) : "", told, ...stand, heals, s.left?.says ?? "", s.waits?.says ?? "", state === "taken" || state === "shut" || s.pays?.relic !== true ? "" : FITTING_LINE, now[state]].map(sentence).filter((x) => x !== "").join(" ");
  const named = s.name === undefined || last ? word : `${word}, ${s.name}`;
  const where = foes.map((x) => `, ${x.toLowerCase()}`).join("");
  // To whoever cannot see it, the name says what is won there and what was left there too.
  const more = [s.pays !== undefined && (state === "open" || state === "ahead") ? says : "", s.left?.says ?? "", s.waits?.says ?? ""].filter((x) => x !== "").map((x) => `, ${x.replace(/[.]$/, "")}`).join("");
  const stop = `Stop ${(s.row ?? 0) + 1}: ${named}${where}${more}`;
  const label: Readonly<Record<StopState, string>> = {
    here: `${stop}, ${HERO} is here`,
    taken: `${stop}, done`,
    open: plan.look === true ? `${stop}, next` : `Go to ${last ? word : `the ${named}${whichOf(map, id)}`}${where}${more}${lost !== "" ? ", away from the way you plan" : plan.marked ? ", marked on the way you plan" : ""}`,
    ahead: `${stop}, ahead${plan.marked ? ", marked on the way you plan" : ""}`,
    shut: `${stop}, no way goes there now`,
  };
  return {
    tip: { title: s.pays === undefined || says === "" ? word : `${word}: ${says}`, line, extra: ways },
    label: label[state],
    ...(boss === null ? {} : { page: boss.page }),
    ...(there === undefined ? {} : { page: standingPage(there.key) }),
    // An Unknown she has been told of says what stands there while a way leads to it.
    ...(KNOWN(s) && state !== "shut"
      ? { named: { name: s.name!, tip: { title: s.name!, line: "", extra: ways }, label: `${s.name!}. ${there === undefined ? "" : waysInWords(there)}`.trim(), page: standingPage(there?.key) } }
      : {}),
  };
}

/** What stands one stop on from here, on each way there is, the upper first: its sign's kind and foes, and its name as the chart says it. */
export function oneOn(o: Observation, bosses?: Bosses): readonly { readonly id: string; readonly kind: string; readonly foes: Trouble | null; readonly name: string }[] {
  const map: MapFacts | null = mapOf(o);
  if (map === null || map.at === null) return [];
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const to = new Set(map.paths.filter(([a, b]) => a === map.at && !shut.has(`${a}>${b}`)).map(([, b]) => b));
  return map.stops
    .filter((s) => to.has(s.id) && s.been === undefined && s.lifted === undefined)
    .sort((a, b) => (a.col ?? 0) - (b.col ?? 0))
    .map((s) => ({ id: s.id, kind: s.kind, foes: foesOf(s), name: s.kind === LAST_STOP ? waitingAt(o.run.act, bosses).name : KNOWN(s) ? s.name! : (map.kinds[s.kind] ?? s.kind) }));
}

/** Whether a stop is one of the road's that says its own name: an Unknown the run knows. */
const KNOWN = (s: MapFacts["stops"][number]): boolean => s.kind === UNKNOWN_STOP && s.been === undefined && s.name !== undefined;

// ---- the run bar -----------------------------------------------------------------------------------------------------

/** The run bar's height, in design px. */
export const BAR_H = 36;

/**
 * The run bar's layer: over the shell's flight layer, where a page's panels stand, and under its drawers and tooltips
 * (theme/css.ts `layer`). With the scrip first at the bar's left, clear of a drawer that opens from the right, the run's
 * money stays on screen at every point of a run (LN294), from Buck's scene on: the opening before it is a story and has
 * the whole page (opening.tsx). Regression (early slice, verifier r2 finding 6): the deck's and the settings' drawers
 * covered the scrip at the bar's right on the chart.
 */
export const BAR_LAYER = "calc(var(--z-flight) + 1)";

/** A fitting's picture on the bar, as tall as the bar lets it stand (early slice, verifier r2: at 24 it read as a dot). */
export const FITTING = 30;

/** Whether the act's chart is the page itself now, so that its sign has nothing to call up. */
export const mapIsPage = (m: Model): boolean => kindOf(m) === "chart" && giftOver(m) === null;

/** What the deck's sign says, by how many cards the run keeps. */
const deckTip = (n: number): TipWords => ({ title: `Your deck, ${n} cards`, line: "Every card you own. Each can be played or coupled." });

/** The corner of every page of a run (packages/shell/src/ui/Corner.tsx): the deck, and the act's chart, which a start's one fight is not on (start.tsx). A start's own pages have no bar and none of it. */
export function RunCorner(props: Props) {
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined || startPage(m) !== null) return null;
  // Between fights the deck's count takes a card in as it lands there.
  return o.screen.view === "encounter" ? <Signs {...props} o={o} deck={barNumbers(m, o).deck} /> : <SignsCounted {...props} o={o} />;
}

function SignsCounted(props: Props & { readonly o: Observation }) {
  return <Signs {...props} deck={useShown(props.model, barNumbers(props.model, props.o)).deck} />;
}

function Signs(props: Props & { readonly o: Observation; readonly deck: number }) {
  const { model: m, o } = props;
  const here = mapIsPage(m);
  const line = here ? "This is it: the whole act, and where Daisy is." : m.shell.drawer === CONTROL.map ? "Press to put it away." : "The whole act over this page, and where Daisy is.";
  const phone = props.box.form === "phone";
  // Between fights UNDO stands beside the corner while something can go back, on every stop's page and on the chart after it,
  // and on Regular always; a fight has its own, by the lever. It is away while the deck or the map lies over the page.
  const back = o.screen.view !== "encounter" && undoStands(m) && m.shell.drawer === null;
  return (
    <span style={{ display: "flex", alignItems: "center", gap: phone ? 6 : 14 }}>
      {back && <UndoButton style={{ minWidth: phone ? TAP : UNDO.w, minHeight: phone ? TAP : 0, height: phone ? undefined : BAR_H - 2, padding: 0, border: "none", background: "transparent", boxShadow: "none", color: "var(--game-ink-bone)" }} />}
      <Corner
        h={phone ? PHONE_BAR : BAR_H}
        deck={{ n: props.deck, field: VALUE.deck, tip: deckTip(barNumbers(m, o).deck) }}
        map={mapOf(o) === null || pageObs(m)?.start !== undefined ? null : { here, tip: { title: "Map", line } }}
      />
    </span>
  );
}

/** How long a fitting's sign is lit as it answers something, ms: the page's own time, which nothing waits for. */
const LIT_MS = 900;
/** The light round a sign, once: it flares and dies down, and with the motion off it is there and then it is not. */
const LIGHTS = `
@keyframes lt-sign-lights { 0% { opacity: 0; scale: .8 } 12% { opacity: 1; scale: 1.16 } 45% { opacity: 1; scale: 1 } 100% { opacity: 0; scale: 1 } }
@keyframes lt-sign-lit { 0%, 99% { opacity: 1 } 100% { opacity: 0 } }
.lt-sign-lights { position: absolute; left: 50%; top: 50%; width: ${FITTING}px; height: ${FITTING}px; margin: ${-FITTING / 2}px; border-radius: 50%; opacity: 0; pointer-events: none; box-shadow: 0 0 0 3px ${INKS.white}, 0 0 14px 6px ${INKS.lemon}, inset 0 0 12px 3px ${INKS.lemon}; animation: lt-sign-lights ${LIT_MS}ms ease-out; }`;
export const SignLights = (props: { readonly of: string; readonly still: boolean; /** How large the sign is, where it is no fitting's. */ readonly size?: number }) => <span aria-hidden="true" data-sign-lights={props.of} className="lt-sign-lights" style={{ ...(props.still ? { animationName: "lt-sign-lit" } : {}), ...(props.size === undefined ? {} : { width: props.size, height: props.size, margin: -props.size / 2 }) }}><style>{LIGHTS}</style></span>;

/** Between two signs of the bar; and the least one is drawn at. */
const HELD_GAP = 4, FITTING_LEAST = 22;
/** The fittings the run holds, in the bar. Where they are too many for it their signs are smaller, and from the least size on they lie one over the next; every control beside them keeps its size. (A player by hand on a phone, 2026-12-28: eight whole ones lay one over the next.) */
export function FittingsHeld(props: { readonly things: readonly Parameters<typeof ThingHeld>[0]["thing"][]; /** Those that have answered something, by their pictures, each with what told it last: its sign lights at each. */ readonly lit?: Readonly<Record<string, string>>; /** With the motion off. */ readonly still?: boolean }) {
  const row = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(FITTING);
  const n = props.things.length;
  // Each has a place as wide as a whole sign while there is room, whatever its sign's size, so the measure does not move what it measures.
  useLayoutEffect(() => {
    const el = row.current;
    if (el === null) return;
    const fit = (): void => setSize(Math.max(FITTING_LEAST, Math.min(FITTING, Math.floor(el.clientWidth / n) - HELD_GAP / 2)));
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(el);
    return () => seen.disconnect();
  }, [n]);
  if (n === 0) return null;
  return (
    <span ref={row} data-region="relics" style={{ display: "flex", alignItems: "center", flex: `0 1 ${n * (FITTING + HELD_GAP)}px`, minWidth: 0 }}>
      {props.things.map((thing) => (
        <span key={thing.picture} style={{ position: "relative", display: "flex", justifyContent: "center", flex: "1 1 0", minWidth: 0 }}>
          <ThingHeld thing={thing} size={size} />
          {props.lit?.[thing.picture] !== undefined && <SignLights key={props.lit[thing.picture]} of={thing.picture} still={props.still === true} />}
        </span>
      ))}
    </span>
  );
}

/** On a phone: the room the bar's money, health and corner take with their gaps, and each fitting or rider; and the least width her train is drawn in. */
const BAR_ITEMS = { w: 471, held: TAP + 14 } as const;
/** The room the day takes there ("10/12"). */
const DAY_W = 78;
/** The days of an act: its last is the boss's. */
export const DAYS = game.content.economy.daysPerAct;
/** What a day of the act says, in the bar and in the map's margin. */
const dayTip = (day: number): TipWords => ({ title: `Day ${day} of ${DAYS}`, line: `One day a stop. The end of the line is day ${DAYS}.` });
const TRAIN_LEAST = 120;

/**
 * The run bar on every page of a run between fights and at its end (LN294): the scrip (`valueOf "gold"`) first, Daisy's
 * health and each fitting bolted on, its picture saying its name and what it does. The deck is in the shell's corner.
 */
export function TrainBar(props: { readonly model: Model; /** Her whole train in the bar's middle: a phone's chart, which has no strip of land over it. */ readonly train?: boolean; /** How far a fight's train goes up on the page of what it paid (land.tsx). */ readonly up?: number }) {
  const o = pageObs(props.model)?.inner;
  return o === undefined ? null : <BarOf {...props} o={o} />;
}

function BarOf(props: Parameters<typeof TrainBar>[0] & { readonly o: Observation }) {
  const box = useDesignBox();
  const bar = useRef<HTMLDivElement>(null);
  // What each number shows while what changed it is on its way; its words and its page have the true one.
  const shows = useGoings(props.model, box, bar, barNumbers(props.model, props.o), props.up ?? 0);
  return (
    <div ref={bar} style={{ display: "contents" }}>
      <BarItems {...props} shows={shows} under={giftOver(props.model) !== null || (box?.form === "phone" && closingOver(props.model))} />
    </div>
  );
}

// The run's last page has the health it ended with. Regression (a reader, 2026-12-27): the pictures of the end hold the last
// fight's replay, so the bar said 68 of 80 under all five of them and the page after them 71, with what the win had healed.
const barNumbers = (m: Model, o: Observation): BarNumbers => ({ gold: o.run.gold, hp: o.screen.view === "over" ? o.run.hp : (m.view?.inner.hp ?? o.run.hp), deck: keptDeck(o.run.deck).length });

/**
 * The same bar over a page that is a panel's (Buck's cab, gift.tsx), whose own stands under it and takes no press.
 * Regression (the look at the stops, 2026-12-23): in the cab DECK, RULES and SETTINGS were dim and none of them opened.
 */
export function BarOver(props: { readonly model: Model; readonly train?: boolean }) {
  const o = pageObs(props.model)?.inner;
  return o === undefined ? null : <BarItems {...props} o={o} shows={barNumbers(props.model, o)} over />;
}

/** `over`: it stands over the page's own, which is the one read for what it shows. `under`: the page's own while that one stands, no higher than its page: a page has no layer of its own, so its bar covered the live one. */
function BarItems(props: { readonly model: Model; readonly train?: boolean; readonly o: Observation; readonly shows: BarNumbers; readonly over?: true; readonly under?: boolean }) {
  const { o, shows } = props;
  const box = useDesignBox();
  const { hp } = barNumbers(props.model, o);
  const of = (field: string): string | undefined => (props.over === true ? undefined : field);
  const phoneTrain = props.train === true && box?.form === "phone";
  const room = phoneTrain ? box.size.w - BAR_ITEMS.w - DAY_W - (o.run.relics.length + (pageObs(props.model)?.aboard ?? []).length) * BAR_ITEMS.held : 0;
  return (
    <RunBar
      {...(room >= TRAIN_LEAST ? { middle: <TrainAlone train={trainNow(pageObs(props.model))} o={pageObs(props.model)} w={Math.min(room, 460)} h={TAP} /> } : {})}
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H, ...(props.under === true ? {} : { zIndex: BAR_LAYER }) }}
      left={
        <>
          <Purse money={o.run.gold} shows={shows.gold} line={SPENT_LINE} over={props.over === true} />
          {/* How far along the act she is, as a fight's bar says it. Regressions: the fight said 4/12 and the chart said it nowhere
              but by the parts of its foot, which nobody read as days (a player's look, 2026-12-23); on a phone it went for her
              train's picture as the third fitting came aboard (a player's run, 2026-12-27). */}
          <BarItem glyph="on" n={`${o.run.day}/${DAYS}`} valueOf={undefined} label={`Day ${o.run.day} of ${DAYS}`} tip={dayTip(o.run.day)} />
          <BarItem glyph="health" n={`${shows.hp}/${o.run.maxHp}`} valueOf={of(valueField.hp(FIG.hero))} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "Daisy's health. At 0 the run is over." }} />
        </>
      }
      right={
        <>
          <FittingsHeld things={o.run.relics.map((r) => heldOf(pageObs(props.model), r))} />
          {(pageObs(props.model)?.aboard ?? []).map((r) => (
            <RiderHeld key={r.key} rider={r} />
          ))}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/** A rider aboard, as the bars draw her: her whole figure, and her name and what she does for the train. On a phone she is a tap's size. */
export function RiderHeld(props: { readonly rider: Aboard }) {
  const { key, name } = props.rider;
  const phone = useForm() === "phone";
  const tip = useTip(...riderTip(props.rider));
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
  return { picture: `relic/${r.relic}`, name: card === undefined ? r.name : `${r.name}: ${cardLabel(card)}`, text: card === undefined ? r.text : `${cardLabel(card)} rides on carriage ${held!.flatcar} in every fight. ${r.text}` };
}

// ---- what the stop stood on offers ---------------------------------------------------------------------------------

/** What the run page draws besides the map: each legal action once, by the part that draws it. */
export type RunParts = {
  readonly stops: Readonly<Record<string, ActionKey>>;
  readonly berth: readonly BerthItem[];
  /** Every other legal action (a forced act of the train's alone, say), each a plain control by the engine's name for it. */
  readonly plain: readonly ActionKey[];
};

/** The run page's parts read from the legal actions. */
export function runParts(m: Model): RunParts {
  const berth: BerthItem[] = [];
  const plain: ActionKey[] = [];
  for (const l of m.legal) {
    const a = l.action.t === "inner" ? l.action.action : null;
    // What a station gives is taken there (station.tsx).
    if (a?.t === "travel" || a?.t === "offDuty") continue;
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
  // The cards for the Berth stand as they do in her deck, as everywhere she picks one of them (bench.tsx `kindsOf`).
  const place = (b: BerthItem): number => (b.flatcar === null ? (pageObs(m)?.inner.run.deck.findIndex((c) => (c.uid as unknown as number) === b.card) ?? -1) : -1);
  return { stops: stopsOpen(m.legal), berth: berth.sort((a, b) => place(a) - place(b)), plain };
}

/** A control on the board beside her: lit as a stop she can go to is, the board wide. */
const BOARD_BUTTON: CSSProperties = { width: "100%", boxSizing: "border-box", minWidth: 0, minHeight: 50, padding: "4px 12px", justifyContent: "flex-start", textTransform: "none", fontSize: asText(18), background: INKS.lemon, color: INKS.plum, border: `2px solid ${INKS.plum}`, borderRadius: 7, lineHeight: 1.15 };
const BOARD_BUTTON_PHONE: CSSProperties = { ...BOARD_BUTTON, minHeight: TAP, padding: "2px 8px", fontSize: asText(15) };

/**
 * The board beside her on the chart: what a drink just taken healed (`drink`), or the way to a new act; what the
 * last step set, picked up or lost her; and every other legal action. Null where there is nothing to say. Its height is
 * reckoned from what is on it, and its width grows as its words do.
 */
export function boardOf(m: Model, o: Observation, parts: RunParts, phone: boolean, tx: TextPx, drink: number | null = null): SheetProps["board"] {
  const rows: { readonly h: number; readonly node: ReactNode }[] = [];
  const button = phone ? BOARD_BUTTON_PHONE : BOARD_BUTTON;
  /** A note: a finger's size on a phone, and two lines of its words on a desk. */
  const tall = phone ? TAP : Math.max(48, 2.4 * tx(16));
  const { healed = null, lost = false } = pageObs(m)?.road ?? {};
  const count = pageObs(m)?.count;
  if (drink !== null) rows.push({ h: tall, node: <HealedNote key="drink" healed={drink} glyph="water" page="t:water" line="Daisy's health, back from the water tower." phone={phone} /> });
  if (healed !== null) rows.push({ h: tall, node: <HealedNote key="healed" healed={healed} glyph="health" line={`Between two acts ${healsBetweenActs(game.content.economy, o.run.difficulty)}.`} phone={phone} /> });
  if (m.picked !== undefined && count !== undefined) rows.push({ h: tall, node: <CarriageNote key="picked" region="picked" says={pickedWords(m.picked, count)} {...(m.picked > 0 ? {} : { marks: givenMarks(fullWords(game, count, "you get")).marks })} phone={phone} /> });
  // After the Pick-up, as he took it: the last count is what she has. Regression (a stranger's look, 2026-12-24): the two said
  // "4 now" and then "5 now", and the train had 4.
  if (lost && count !== undefined) rows.push({ h: tall, node: <CarriageNote key="lost" region="lost" says={lostWords(count)} phone={phone} /> });
  if (m.berthed !== undefined && parts.berth.length === 0) rows.push({ h: tall, node: <BerthNote key="berth-set" set={m.berthed} o={o} phone={phone} /> });
  if (parts.plain.length > 0) rows.push({ h: parts.plain.length * (phone ? TAP + 6 : 58) - 6, node: <PlainActs key="plain" keys={parts.plain} style={button} /> });
  if (rows.length === 0) return null;
  const [around, gap] = phone ? [16, 6] : [26, 8];
  // A note alone takes less of a phone's chart than a choice does.
  const note = parts.plain.length === 0;
  const small = (drink !== null || healed !== null) && rows.length === 1;
  const [wide, px] = small ? (phone ? [104, 18] : [140, 26]) : phone ? (note ? [164, 13] : [200, 15]) : [284, 18];
  return { node: rows.map((r) => r.node), w: (wide * tx(px)) / px, h: around + rows.reduce((a, r) => a + r.h, 0) + (rows.length - 1) * gap };
}

/** What a drink healed, or the way to a new act. */
function HealedNote(props: { readonly healed: number; readonly glyph: GlyphName; readonly line: string; readonly page?: string; readonly phone: boolean }) {
  const { healed, phone } = props;
  const tip = useTip({ title: `Healed ${healed}`, line: props.line }, props.page === undefined ? undefined : { page: props.page });
  return (
    <span {...tip} data-region="rest-note" role="img" aria-label={`Healed ${healed}`} className="display" style={{ ...BOARD_NOTE, fontSize: asText(phone ? 18 : 26), color: INKS.plum }}>
      <Glyph name={props.glyph} size={phone ? 18 : 26} />
      <span>+{healed}</span>
    </span>
  );
}

/** The other legal actions, each a plain control by the engine's own name for it. */
function PlainActs(props: { readonly keys: readonly ActionKey[]; readonly style: CSSProperties }) {
  const store = useStore();
  return (
    <div data-region="run-plain" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {props.keys.map((k) => (
        <ActionButton key={k} actionKey={k} style={{ ...props.style, justifyContent: "center" }}>
          {store.nameOf(k)}
        </ActionButton>
      ))}
    </div>
  );
}

/** A Pick-up the last step made, said on the board beside her until the next step (shape.tsx `Local.picked`). */
function pickedWords(flatcars: number, count: TrainCount): TipWords {
  return flatcars > 0 ? withCount({ title: `A carriage picked up: ${flatcars} now`, line: "Your train has one more place for a card." }, count) : { title: "No room for a carriage", line: fullWords(game, count, "you got") };
}

/** The back carriage the last step lost her to the Hangman, said there too. */
export const lostWords = (count: TrainCount): TipWords => withCount({ title: `A carriage taken: ${count.has} now`, line: "" }, count);

/**
 * `marks`: the signs it is said in, as the rider's ticket had them. Regression (a player's look, 2026-12-24): after a Pick-up
 * with a full train it read "No room for a carriage" and nothing of the money she got for it.
 */
function CarriageNote(props: { readonly region: "picked" | "lost"; readonly says: TipWords; readonly marks?: readonly Mark[]; readonly phone: boolean }) {
  const w = props.says;
  const tip = useTip(w);
  return (
    <span {...tip} data-region={props.region} role="img" aria-label={w.title} style={props.marks === undefined ? BOARD_NOTE : { ...BOARD_NOTE, gap: 14, color: INKS.plum }}>
      {props.marks?.map((k) => <MarkSaid key={k.glyph} mark={k} px={props.phone ? 18 : 26} />) ?? (
        <>
          <Glyph name="flatcar" size={props.phone ? 26 : 34} />
          <span style={{ fontSize: asText(props.phone ? 13 : 16) }}>
            <Words text={w.title} />
          </span>
        </>
      )}
    </span>
  );
}
/** A line of the board beside her: a sign and its words. */
const BOARD_NOTE: CSSProperties = { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, lineHeight: 1.2, textWrap: "balance", minHeight: TAP };

/** The Berth's card just set, on the board beside her until the next step: the fitting's picture, the card and its carriage. */
function BerthNote(props: { readonly set: BerthSet; readonly o: Observation; readonly phone: boolean }) {
  const f = berthFitting(props.o);
  const tip = useTip({ title: `${f.name}: ${props.set.name}`, line: f.text });
  const d = props.phone ? 28 : 40;
  return (
    <span {...tip} data-region="berth-set" style={BOARD_NOTE}>
      <span style={{ width: d, height: d, flex: "none", borderRadius: "50%", overflow: "hidden", border: `2px solid ${INKS.plum}` }}>
        <Art artKey={`relic/${BERTH}`} w={d} h={d} fit="cover" alt="" />
      </span>
      <span style={{ fontSize: asText(props.phone ? 13 : 16) }}>
        <Words text={`${props.set.name} rides on carriage ${props.set.flatcar}`} />
      </span>
    </span>
  );
}

// ---- a Berth's card ----------------------------------------------------------------------------------------------------

/** One of the Berth's offers: the action's key, and the card and flatcar it is for (shape.tsx `berthOfPayload`). */
export type BerthItem = { readonly key: string } & BerthAct;

/**
 * The face the deck's cards are drawn at in a row at the page's foot: the hand's, which holds every card's words with its
 * title whole (test/hand.test.tsx), or down to the least one where there are more of them (`deckRow`), and as wide as the row lets them, up to the hand's, so that its words are read at their size. Regression (early
 * slice, verifier r3, its blocker): drawn at 72 by 100, Armour Plate's name read "ARMC" and its words ran out of the card.
 */
const BERTH_FACE = { w: SLOT.w, h: SLOT.h } as const;
const BERTH_GAP = 8;
/** The Berth's gap over its heading and under its cards. */
const BERTH_AROUND = 16;
/** The Berth's heading row: its fitting's picture and what it asks. */
const BERTH_HEAD = 40;
/** The cue under rows that scroll (the shell's `ScrollMore`), with the gap over it. */
const SCROLL_CUE = 44 + 6;
/** Room beside rows that may scroll, for a scrollbar the browser draws beside its body. */
const SCROLLBAR = 14;
/** What the rows of the Berth's cards leave the chart over them, besides a card's height. */
const CHART_LEAST = 242;

export type DeckRow = { readonly face: { readonly w: number; readonly h: number }; readonly per: number; readonly scrolls: boolean; readonly h: number };

/**
 * `n` cards of the deck laid at the bottom of the page for a Berth: every one of them whole, side by side in one row while the page is
 * wide enough, else in two or more, at the hand's face or down to the least one, under the chart. A
 * page too short for its rows scrolls them down. Regression (a player's look, 2026-12-21: "each card overlaps the next
 * and the last runs off the page"): one row held them all, each drawn over the one before.
 */
function deckRow(n: number, size: { readonly w: number; readonly h: number }): DeckRow {
  if (n === 0) return { face: BERTH_FACE, per: 0, scrolls: false, h: 0 };
  const width = size.w - 2 * PAD - 2 * SCROLLBAR;
  const most = Math.max(1, Math.floor((width + BERTH_GAP) / (FACE_LEAST.w + BERTH_GAP)));
  const rows = Math.ceil(n / most);
  const per = Math.ceil(n / rows);
  const around = BERTH_HEAD + 6 + BERTH_AROUND;
  const room = Math.max(BERTH_FACE.h, size.h - BAR_H - CHART_LEAST - SLOT.h - around);
  const byH = ((room - (rows - 1) * BERTH_GAP) / rows) / FACE_RATIO;
  const w = Math.floor(Math.max(FACE_LEAST.w, Math.min(BERTH_FACE.w, (width - (per - 1) * BERTH_GAP) / per, byH)));
  const h = Math.round(w * FACE_RATIO);
  const wide = (per: number): number => Math.max(w, Math.min(HAND_LAY.w, Math.floor((width - (per - 1) * BERTH_GAP) / per)));
  const tall = (n: number): number => n * h + (n - 1) * BERTH_GAP;
  if (tall(rows) <= room) return { face: { w: wide(per), h }, per, scrolls: false, h: around + tall(rows) };
  // As many rows as stand whole, each as full as the page is wide, and under them the way to the others. Regression (a player's look, 2026-12-23): the last
  // row in sight was cut at the window's foot, and nothing said that more were under it.
  return { face: { w: wide(most), h }, per: most, scrolls: true, h: around + tall(Math.max(1, Math.floor((room - SCROLL_CUE + BERTH_GAP) / (h + BERTH_GAP)))) + SCROLL_CUE };
}

/** The rows `deckRow` laid, as a grid; it scrolls from one whole row to another. */
const rowsStyle = (lay: DeckRow): CSSProperties => ({ display: "grid", gridTemplateColumns: `repeat(${lay.per}, ${lay.face.w}px)`, gridAutoRows: lay.face.h, justifyContent: "center", alignSelf: "stretch", minHeight: 0, gap: BERTH_GAP, ...(lay.scrolls ? { overflowX: "hidden", overflowY: "auto", scrollSnapType: "y mandatory" } : {}) });

/** The Berth's fitting as the run holds it: its name and its words. */
export function berthFitting(o: Observation): { readonly name: string; readonly text: string } {
  return o.run.relics.find((r) => r.relic === BERTH) ?? { name: cap(RELIC), text: "" };
}

/** The Berth's heading: its fitting's picture and what it asks, the fitting's words behind a hover, with what there is to know of the choice. `bare`: with no picture. */
export function BerthHead(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly children: ReactNode; readonly style?: CSSProperties; readonly bare?: boolean }) {
  const { name, text } = berthFitting(props.o);
  const on = props.berth.filter((b) => b.flatcar !== null).length;
  const tip = useTip({ title: name, line: [text, ...(on === 0 ? [BERTH_LATER] : on === BERTH_CARRIAGES.length ? [BERTH_FIRST] : [])].join("\n") });
  return (
    <span {...tip} data-region="berth-head" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, height: BERTH_HEAD, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", ...props.style }}>
      {props.bare !== true && (
        <span style={{ width: 36, height: 36, flex: "none", borderRadius: "50%", overflow: "hidden", border: "var(--stroke-hair) solid var(--line)" }}>
          <Art artKey={`relic/${BERTH}`} w={36} h={36} fit="cover" alt="" />
        </span>
      )}
      {props.children}
    </span>
  );
}

const cardAt = (o: Observation, uid: number | null): CardFaceView | undefined => o.run.deck.find((x) => (x.uid as unknown as number) === uid);
/** Its name with its "+", or "it" where there is none. */
const labelAt = (o: Observation, uid: number | null): string => {
  const c = cardAt(o, uid);
  return c === undefined ? "it" : cardLabel(c);
};

/** That nothing waits for it. Regression (a player's look, 2026-12-23): nothing said whether she could go on without a card in it. */
const BERTH_LATER = "You can do this later.";
/** Of the carriages the Berth offers, where the train has more: why these. Regression (a player's look, 2026-12-23): four carriages stood over the chart and three were offered, with no word why. */
const BERTH_FIRST = `It takes one of your first ${numberWord(BERTH_CARRIAGES.length)} carriages.`;

/** What the Berth asks now: a card, or the carriage of the one picked. */
export function berthAsks(berth: readonly BerthItem[], o: Observation): string {
  const on = berth.find((b) => b.flatcar !== null);
  return on === undefined ? "Pick a card to ride in every fight" : `Which carriage does ${labelAt(o, on.card)} ride on?`;
}

/** The same under the chart, where nothing else on the page names the Berth. */
export const berthTitle = (berth: readonly BerthItem[], o: Observation): string => (berth.some((b) => b.flatcar !== null) ? berthAsks(berth, o) : `${berthFitting(o).name}: ${berthAsks(berth, o).toLowerCase()}`);

/** The cards the Berth may take, each whole and the control that picks it. */
export function BerthCards(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly w: number; readonly h: number }) {
  return (
    <>
      {props.berth.map((b) => {
        const c = b.flatcar === null ? cardAt(props.o, b.card) : undefined;
        return c === undefined ? null : (
          <BerthCard key={b.key} actionKey={b.key} tip={{ title: `Pick ${cardLabel(c)}`, line: "It starts every fight from now on coupled, free. Next you pick its carriage." }}>
            <Card face={faceOf(c)} w={props.w} h={props.h} zone="berth" kindWord={false} />
          </BerthCard>
        );
      })}
    </>
  );
}

/** The card picked for the Berth while its carriage is asked for, whole; nothing before one is picked. */
export function BerthPicked(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly w: number; readonly h: number }) {
  const c = cardAt(props.o, props.berth.find((b) => b.flatcar !== null)?.card ?? null);
  return c === undefined ? null : (
    <span data-berth-card="" style={{ flex: "none" }}>
      <Card face={faceOf(c)} w={props.w} h={props.h} zone="berth" kindWord={false} />
    </span>
  );
}

/** A carriage of the Berth's train: its box in px, on a phone and on a desk. */
const CARRIAGE = { phone: { w: 50, h: 52 }, desk: { w: 124, h: 112 } } as const;

/**
 * Her train as the chart draws it, each carriage the picked card may ride lit and numbered from her engine back: the
 * controls that put it there. `wrap`: in a column too narrow for it, its carriages alone, as many a line as it holds.
 */
export function BerthTrain(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly wrap?: boolean }) {
  const phone = useForm() === "phone";
  const { w, h } = phone ? CARRIAGE.phone : CARRIAGE.desk;
  const on = props.berth.filter((b) => b.flatcar !== null);
  const name = labelAt(props.o, on[0]?.card ?? null);
  return on.length === 0 ? null : (
    <span data-region="berth-train" style={{ display: "flex", flexWrap: props.wrap === true ? "wrap" : "nowrap", alignItems: "flex-end", alignSelf: "center", justifyContent: "center", flex: "none", maxWidth: "100%" }}>
      {props.wrap !== true && <TrainPiece w={w * 1.2} h={h} carriage={null} />}
      {on.map((b) => (
        <CarriagePick key={b.key} actionKey={b.key} name={name} carriage={b.flatcar!} w={w} h={h} />
      ))}
    </span>
  );
}

function CarriagePick(props: { readonly actionKey: string; readonly name: string; readonly carriage: number; readonly w: number; readonly h: number }) {
  const { carriage, w, h } = props;
  const tip = useTip({ title: `Put ${props.name} on carriage ${carriage}`, line: "It rides there in every fight from now on, coupled free from the first turn." });
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} label={`Put ${props.name} on carriage ${carriage}`} attrs={{ "data-way": "berth" }} style={{ padding: 0, border: "none", background: "none", minWidth: 0, minHeight: 0, flex: "none", width: w, height: h }}>
      <TrainPiece w={w} h={h} carriage={carriage} />
    </ActionButton>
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

/** The rows the Berth's cards take at the page's foot: the one picked, beside her train, takes one. */
export const berthLay = (berth: readonly BerthItem[], size: { readonly w: number; readonly h: number }): DeckRow => deckRow(berth.some((b) => b.flatcar !== null) ? 1 : berth.filter((b) => b.card !== null).length, size);

/**
 * The Berth's choice (the train's act between fights): its heading, the fitting's picture and what it asks, and each card of
 * the deck it can take, whole, the control that picks it; then that card beside her train, each carriage it may ride a control. Drawn under the chart. Regression (early slice, verifier r3 finding 4): a bed's
 * glyph and three small tiles said nothing of what the row was for.
 */
export function BerthRow(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly lay: DeckRow; readonly style?: CSSProperties }) {
  const { lay } = props;
  const riding = props.berth.some((b) => b.flatcar !== null);
  const list = useRef<HTMLDivElement>(null);
  return (
    <div data-region="berth" style={{ position: "absolute", left: PAD, right: PAD, bottom: 8, height: lay.h - 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, ...props.style }}>
      <div className="row" style={{ gap: 16, alignItems: "center", flexWrap: "nowrap", height: BERTH_HEAD }}>
        <BerthHead berth={props.berth} o={props.o}>
          <span>
            <Words text={berthTitle(props.berth, props.o)} />
          </span>
        </BerthHead>
        <BerthAnother berth={props.berth} />
      </div>
      <div ref={list} data-zone="berth" style={riding ? { display: "flex", justifyContent: "center", gap: 28, minHeight: 0 } : rowsStyle(lay)}>
        <BerthPicked berth={props.berth} o={props.o} w={lay.face.w} h={lay.face.h} />
        <BerthTrain berth={props.berth} o={props.o} />
        <BerthCards berth={props.berth} o={props.o} w={lay.face.w} h={lay.face.h} />
      </div>
      {!riding && lay.scrolls && <ScrollMore list={list} name="berth" bare />}
    </div>
  );
}

function BerthCard(props: { readonly actionKey: string; readonly tip: TipWords; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-way": "berth" }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, flex: "none", textTransform: "none", scrollSnapAlign: "start" }}>
      {props.children}
    </ActionButton>
  );
}

// ---- the run page ----------------------------------------------------------------------------------------------------

/** The sheet's painted frame past its edge, clear of the strip over it. */
const CHART_FRAME = 10;
/** That frame on a desk `w` px wide. */
function framed(w: number): CSSProperties {
  const k = Math.max(1, w / 1728);
  return { borderRadius: 10 * k, boxShadow: `0 0 0 ${3 * k}px ${INKS.plum}, 0 0 0 ${4.5 * k}px ${INKS.steel}` };
}

/** What the page keeps clear under the chart: the Berth's cards while it asks for one. */
const underMap = (parts: RunParts, size: DesignBox["size"]): number => (parts.berth.length > 0 ? berthLay(parts.berth, size).h : 0);

/** One thing the run owes or is owed, his bills under their own sign. */
export function Owes(props: { readonly said: string }) {
  const phone = useForm() === "phone";
  const bill = props.said.includes("bill of sale");
  return (
    <span data-owes="" style={{ display: "flex", alignItems: "flex-start", gap: 6, fontSize: asText(phone ? 14 : 15.5), lineHeight: asText(phone ? 18 : 19) }}>
      {bill && <Standing art={BILL} h={18} style={{ flex: "none" }} />}
      <span>
        <Words text={props.said} />
      </span>
    </span>
  );
}

/** A slip on what is owed: its words' size and line, the paper over and under them with its edges, at its two sides, and the gap to the next. */
const SLIP = { px: 15.5, line: 19, high: 12, wide: 22, gap: 5 } as const;
/**
 * How many slips stand whole in the sheet's foot; the rest are one more, which says them when pointed at. Regression (a player at
 * 1500 by 811, 2026-12-27): three stood whatever their words took, and lay over the name of whoever waits.
 */
export function slipsWhole(owes: readonly string[], room: Size, tx: TextPx): number {
  const px = tx(SLIP.px), line = tx(SLIP.line);
  const high = (said: string): number => Math.ceil((said.length * px * 0.42) / (room.w - SLIP.wide - (said.includes("bill of sale") ? 24 : 0))) * line + SLIP.high + SLIP.gap;
  const upTo = (n: number): number => owes.slice(0, n).reduce((sum, x) => sum + high(x), 0) + (n < owes.length ? line + SLIP.high : -SLIP.gap);
  let n = owes.length;
  while (n > 0 && upTo(n) > room.h) n--;
  return n;
}
/** What the run owes or is owed, each on a slip of its own under whoever waits at the end of the line. */
function OwedSlips(props: { readonly owes: readonly string[]; readonly room: Size }) {
  const { owes } = props;
  const whole = owes.slice(0, slipsWhole(owes, props.room, useTextPx()));
  const more = owes.slice(whole.length);
  const tip = useTip({ title: OWES_SAID.title, line: more.join(" ") });
  const slip: CSSProperties = { alignSelf: "flex-start", padding: "4px 9px", borderRadius: 5, background: INKS.bone, color: INKS.plum, border: `2px solid ${INKS.plum}` };
  return owes.length === 0 ? null : (
    <div data-region="owes" style={{ display: "flex", flexDirection: "column", gap: SLIP.gap }}>
      {whole.map((x) => (
        <div key={x} data-owed={x} style={slip}>
          <Owes said={x} />
        </div>
      ))}
      {more.length > 0 && (
        <span {...tip} data-owed={more.join("\n")} style={{ ...slip, fontSize: asText(SLIP.px), lineHeight: asText(SLIP.line) }}>
          {whole.length === 0 ? `${OWES_SAID.title}: ${more.length}` : `And ${more.length} more`}
        </span>
      )}
    </div>
  );
}
/** What the slips are called. */
export const OWES_SAID = { title: "What you owe", line: "What waits for you up the line." } as const;

/** What the act's chart is drawn from, on a desk or a phone: the page's map in its words, her way on it, and the stop she runs to while the step that takes her there plays. */
export function sheetOf(m: Model, o: Observation, map: MapFacts, parts: RunParts, drink: number | null, phone: boolean, tx: TextPx): Omit<SheetProps, "w" | "h" | "foot"> {
  const { act } = o.run;
  const bosses = pageObs(m)?.bosses;
  const said = chartWords(map, act, bosses);
  const now = m.shown === null ? null : (m.obs?.inner ?? null);
  const to = now !== null && now.run.act === act ? (mapOf(now)?.at ?? null) : null;
  const road = pageObs(m)?.road;
  const takesAt = road?.train.takesAt;
  const waits = waitingAt(act, bosses);
  return {
    act,
    name: game.content.acts[act - 1]?.name ?? "",
    map: said,
    open: parts.stops,
    phone,
    boss: { ...waits, hauls: act === 1 && road?.train.hauled === true },
    omen: takesAt === undefined ? null : { row: takesAt, mark: { glyph: "flatcar", text: "−1" }, tip: { title: waits.name, line: TAKES.here }, page: "t:carriage-short" },
    foesOf: (id) => foesOf(map.stops.find((s) => s.id === id)!),
    day: dayTip(o.run.day),
    said: (id, state, plan) => stopSaid(said, act, id, state, plan, bosses, { known: road?.known, hp: o.run.hp, difficulty: o.run.difficulty, takesAt }),
    runTo: to !== map.at ? to : null,
    late: () => pageLate(m),
    board: to !== null && to !== map.at ? null : boardOf(m, o, parts, phone, tx, drink),
  };
}

/** The word of the stop the run stands on and what it says of itself (its money said plainly), each "" off a stop. */
export function stopWords(o: Observation): { readonly word: string; readonly says: string } {
  const map = mapOf(o);
  const here = map?.stops.find((s) => s.id === map.at);
  return { word: here === undefined ? "" : (map?.kinds[here.kind] ?? ""), says: (here?.says ?? "").replace(MONEY, "money") };
}

/** The name of the stop the run stands at: of what stands there, or who was fought there, else its kind's. */
export function nameOfStop(o: Observation): string {
  const map = mapOf(o);
  return map?.stops.find((s) => s.id === map.at)?.name ?? stopWords(o).word;
}

/** What a fitting is, said where a stop ahead pays one (T7 r1 p1, first-timer 6: nothing said what a fitting is). */
const FITTING_LINE = `A ${RELIC} is a part for your train, kept all run.`;

/** How tall the strip of land over the chart is on this page (strip.tsx), 0 for none: what the page and its stage both read. */
export function stripOf(m: Model, box: DesignBox): number {
  const o = pageObs(m)?.inner;
  return o === undefined || box.form === "phone" || stopOf(m) !== null ? 0 : stripFor(box.size.h, underMap(runParts(m), box.size));
}

/**
 * The run's body between fights in the box under the bar: the strip where the land goes by under the run's train (the
 * stage's, scene.tsx `runScene`), the act's chart, and under it a Berth's cards. `drink`: what one just taken healed (pages.tsx `Rest`).
 */
export function RunBody(props: { readonly model: Model; readonly box: DesignBox; readonly drink?: number }) {
  const m = props.model;
  const chart = useRef<HTMLDivElement>(null);
  // The second of two quick taps on what was taken before it marks no way on it. Regression (by finger, 2026-12-23).
  useOpenedByPress();
  useOpens(chart, m, "strip", picturesOver(m).length > 0);
  const tx = useTextPx();
  const o = pageObs(m)?.inner;
  if (o === undefined) return null;
  const map = mapOf(o);
  const parts = runParts(m);
  const strip = stripOf(m, props.box);
  const { w, h } = props.box.size;
  const y = BAR_H + strip + CHART_FRAME;
  const [sw, sh] = [w - 2 * PAD, Math.max(0, h - y - underMap(parts, props.box.size) - 8)];
  const { left, right } = props.box.bleed ?? { left: 0, right: 0 };
  return (
    <div ref={chart} data-part="chart" style={{ position: "absolute", inset: 0 }}>
      <TrainSaid o={pageObs(m)} />
      <div aria-hidden="true" style={{ position: "absolute", left: -left, right: -right, top: BAR_H + strip, bottom: 0, background: CAB_WALL }} />
      {map !== null && (
        <div data-region="chart" style={{ position: "absolute", left: PAD, top: y, width: sw, height: sh, ...framed(w) }}>
          <Sheet {...sheetOf(m, o, map, parts, props.drink ?? null, false, tx)} w={sw} h={sh} foot={(room) => <OwedSlips owes={map.owes ?? []} room={room} />} />
        </div>
      )}
      {parts.berth.length > 0 && <BerthRow berth={parts.berth} o={o} lay={berthLay(parts.berth, props.box.size)} />}
    </div>
  );
}

/** The run page: the bar, and under it the stop the train stands at while it asks something (stop.tsx), else the act's chart. */
export function RunPage(props: Props) {
  const page = useRef<HTMLDivElement>(null);
  useKeysGoOn(page);
  return (
    <div ref={page} data-region="run" style={{ position: "absolute", inset: 0 }}>
      {stopOf(props.model) !== null ? <StopPage model={props.model} box={props.box} send={props.send} /> : props.box.form === "phone" ? <PhoneRunBody model={props.model} size={props.box.size} /> : <RunBody model={props.model} box={props.box} />}
      <TrainBar model={props.model} train={stopOf(props.model) === null} />
    </div>
  );
}

// ---- the chart over a page -------------------------------------------------------------------------------------------

/** What a desk leaves of the page round the chart that lies over it, at 1728 px wide: at its sides, and over and under it. */
const ROUND = { side: 60, up: 26 } as const;

/** Where the chart stands over a page: on a desk with the page in sight round it, on a phone in all of it under the bar. */
export function mapPlace(box: DesignBox): Rect {
  const { w, h } = box.size;
  if (box.form === "phone") return { x: 0, y: PHONE_BAR, w, h: h - PHONE_BAR };
  const k = Math.min(1, w / 1728);
  const [side, up] = [Math.round(ROUND.side * k), Math.round(ROUND.up * k)];
  return { x: side, y: BAR_H + up, w: w - 2 * side, h: h - BAR_H - 2 * up };
}

/**
 * The act's map as it is called up over a page. While the stop she stands at asks something of her she can go nowhere yet,
 * and the run's own map names no stop as the next (core `mapView`); here those its ways lead to are the next ones all the
 * same, for they are what her choice is weighed against. Regression (a player's look, 2026-12-24): over a stop with a
 * choice, a wreck and a pick-up no way ahead was lit, and over a fight, a reward and the shop they were.
 */
const calledUp = (o: Observation, map: NonNullable<ReturnType<typeof mapOf>>): MapFacts => (map.next.length > 0 ? map : { ...map, next: oneOn(o).map((s) => s.id) });

/**
 * The act's chart over any page of a run, to be read and left: the sheet of the chart's own page, with where she is, the
 * ways that are open and whoever waits at the end, and the way she plans as she marked it there. Nothing on it is pressed.
 */
export function MapOver(props: Props) {
  const m = props.model;
  const tx = useTextPx();
  const o = pageObs(m)?.inner;
  const map = mapOf(o);
  if (o === undefined || map === null) return null;
  const { w, h } = mapPlace(props.box);
  const phone = props.box.form === "phone";
  const owes = map.owes ?? [];
  return (
    <div data-region="chart" style={{ position: "absolute", inset: 0, ...(phone ? {} : framed(props.box.size.w)) }}>
      <Sheet {...sheetOf(m, o, calledUp(o, map), NO_PARTS, null, phone, tx)} runTo={null} board={null} look w={w} h={h} foot={(room) => (phone ? <PhoneOwes owes={owes} /> : <OwedSlips owes={owes} room={room} />)} />
    </div>
  );
}

const NO_PARTS: RunParts = { stops: {}, berth: [], plain: [] };
