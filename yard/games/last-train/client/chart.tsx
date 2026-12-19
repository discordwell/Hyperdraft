// The run page between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`; B5.27-run-page): the Devil's
// chart of the act's line, pinned up in the cab (story 6.1; packet section 4, its direction as the T6 referee's finding
// 5 corrects it). Plum ink on bone paper, one station a day, the line climbing from the yards at the bottom right to the
// boss drawn whole at the top left, since the train heads left and the way out of Cow Hell is up.
//
// - The days passed: the way taken blacked with soot, each station with what was taken there (`Local.taken`).
// - Today: the engine on her station in a lamp's glow, and each way open today on its own siding out of the station and
//   back into the next, its sign a control with the way's key: a fight with its trouble mark and its pay, a hard fight
//   marked so with the fitting it pays drawn on it (B5.24-harder-shown), the water tower with its heal, the engine shed,
//   the shop, rolling on. A way shut today is washed out, a raspberry disc past its switch. A day with one way on is the
//   line running on, never drawn as a choice (LN379).
// - The days ahead: each day whose fight the rules fix by its sign and its name, the boss drawn whole at the top left
//   with its name (never the bare word, LN276), from the board's own view of the act ahead (core `AheadView`), which the
//   layer hands to `RunLayer.ahead` (`screen.map-shows-ahead`).
// - A Berth's card (the train's act between fights) is a row of the deck's cards under the chart, each the act's control.
//
// Words at rest are the ways' and the fixed days' names and the key's; every other word is a tooltip. Colours are the
// skin's tokens only (the art unit's skin.tsx: chart-paper, chart-ink, soot, lamp, shut, devil), each with a shell
// token behind it.

import type { CSSProperties, ReactNode } from "react";
import type { Action, Observation } from "../../../packages/core/src/index.ts";
import { wordsOf } from "../../../packages/core/src/index.ts";
import type { DesignBox, Legal, Point, Rect, RunLayer, Send, ViewProps } from "../../../packages/shell/src/game.ts";
import { saysAttrs } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Thing } from "../../../packages/shell/src/ui/Offer.tsx";
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { NARROW } from "../../../packages/shell/src/layout/screens.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { CaseData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { BerthSet, GlyphName, LtObs, Model, Shape, Stop, StopKind } from "./shape.tsx";
import { CONTROL, FIG, VALUE, berthOfPayload, faceOf, keptDeck, pageObs } from "./shape.tsx";
import { SLOT } from "./layout.tsx";
import { BERTHS } from "../content/keys.ts";
import { PHONE_CHART, PhoneKey, PhoneWays, phoneChartRight } from "./phone/chart.tsx";
import { BAR_H as PHONE_BAR_H } from "./phone/rect.tsx";

type Props = ViewProps<Shape>;
type Board = Extract<Observation["screen"], { readonly view: "board" }>;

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

/**
 * The chart's station names, the story's (docs/yard/last-train/story/synthesis.md section 9, "station names for the
 * chart's stops"), a day each where the story gives one; said in a station's tooltip.
 */
const STATIONS: Readonly<Record<number, readonly string[]>> = {
  1: ["Pen Ultimate", "Cud Junction", "Brand Crossing", "Lowing Bend", "Hornswoggle Siding", "Tally Point"],
  2: ["Whey Station", "Haystack Row", "Churn Yard", "Creamery Spur"],
  3: ["Graze Mesa", "Cowbell Gap", "Horn Rock", "Round-Up Ridge"],
};

const stationName = (act: number, day: number): string | null => STATIONS[act]?.[day - 1] ?? null;

/** The chart's key: each kind of stop by its sign, in the bible's words for the key (story 6.1), and the trouble marks. */
const KEY_WORDS: Readonly<Partial<Record<GlyphName, string>>> = {
  hit: bible("chart/key/fight"),
  elite: bible("chart/key/hard-fight"),
  water: bible("chart/key/water"),
  shop: bible("chart/key/shop"),
  shed: W.dayOffName.study,
  on: cap(W.passDay),
  ahead: bible("chart/mark/ahead"),
  alongside: bible("chart/mark/alongside"),
  aboard: bible("chart/mark/aboard"),
};

function cap(s: string): string {
  return s.length === 0 ? s : s[0]!.toUpperCase() + s.slice(1);
}

/** What each trouble mark says in its tooltip. */
const TROUBLE_LINE: Readonly<Record<Trouble, string>> = {
  ahead: "The trouble is on the line ahead of the engine.",
  alongside: "The trouble rides alongside the train.",
  aboard: "The trouble climbs aboard and goes for your cars.",
};

// ---- reading the pack ------------------------------------------------------------------------------------------------

type CaseLike = { readonly id: string; readonly name: string; readonly act: number; readonly tier: string; readonly mech?: Readonly<Record<string, unknown>>; readonly enemies: readonly { readonly enemy: string }[] };
const CASES = Object.values(game.content.cases) as unknown as readonly CaseLike[];

/** Where a fight's trouble comes from, by its case (the case's `mech.train.trouble`), or null. */
function troubleOfCase(c: CaseLike | undefined): Trouble | null {
  return (c?.mech?.[TRAIN] as CaseData | undefined)?.trouble ?? null;
}

/** The case a lead leads to. */
function caseOfLead(lead: string): CaseLike | undefined {
  const l = (game.content.leads as Readonly<Record<string, { readonly target: { readonly kind: string; readonly case?: string } } | undefined>>)[lead];
  const id = l?.target.kind === "case" ? l.target.case : undefined;
  return CASES.find((c) => c.id === id);
}

/** A case of the act by its name (a day ahead names its case or its lead's title, which is the case's name). */
const caseNamed = (act: number, name: string): CaseLike | undefined => CASES.find((c) => c.act === act && c.name === name);

/** The act's boss case: the one the board names, else the act's own. */
function bossCase(act: number, name: string | null): CaseLike | undefined {
  const def = game.content.acts[act - 1];
  return (name === null ? undefined : CASES.find((c) => c.act === act && c.tier === "boss" && c.name === name)) ?? CASES.find((c) => c.id === (def?.boss.fallback as string | undefined));
}

/** The act's cold open, the fight of its first day. */
const coldOpen = (act: number): CaseLike | undefined => CASES.find((c) => c.id === (game.content.acts[act - 1]?.coldOpens[0] as string | undefined));

// ---- the run layer ---------------------------------------------------------------------------------------------------

const GLYPH_OF: Readonly<Record<StopKind, GlyphName>> = {
  fight: "hit",
  hard: "elite",
  boss: "last",
  late: "hit",
  midpoint: "hit",
  water: "water",
  shed: "shed",
  shop: "shop",
  on: "on",
  berth: "berth",
  passed: "passed",
};

const stop = (s: Omit<Stop, "glyph">): Stop => ({ ...s, glyph: GLYPH_OF[s.kind] });

/**
 * What a fight pays, as its sign's tooltip says it: the money as the reward page says it was paid ("Paid 15"), then
 * the fitting and the card. Regression (T7 r1 p1, looker-screen 12, first-timer 6): the board's own words said "30 scrip,
 * a fitting and a card", where the bar and the reward say money, and nothing said what a fitting is.
 */
export function paysLine(pay: { readonly gold: number; readonly relic: boolean; readonly card: boolean } | undefined): string | null {
  if (pay === undefined) return null;
  const parts = [...(pay.gold > 0 ? [`${pay.gold}`] : []), ...(pay.relic ? [`a ${RELIC}`] : []), ...(pay.card ? ["a card"] : [])];
  if (parts.length === 0) return null;
  return `pays ${parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`}`;
}

/** What a fitting is, said where a fight or the shop first offers one. */
export const FITTING_LINE = `A ${RELIC} is a part for your train, kept all run.`;

/** A fight's stop: its name, its trouble mark and its pay, marked hard where it is the act's harder fight. */
function fightStop(act: number, day: number, name: string, hard: boolean, trouble: Trouble | null, pays: string | null): Stop {
  const mark = hard ? `, ${W.eliteLead}` : "";
  const where = trouble === null ? "" : ` ${cap(KEY_WORDS[trouble] ?? trouble)}.`;
  const fitting = pays !== null && pays.includes(`a ${RELIC}`) ? ` ${FITTING_LINE}` : "";
  return stop({ kind: hard ? "hard" : "fight", act, day, name, trouble, pays, tip: { title: `${name}${mark}${pays === null ? "" : `: ${pays}`}`, line: `${hard ? "A harder fight." : "A fight."}${where}${fitting}` } });
}

/**
 * A fight open today, how long it waits: by the day it must be fought, where the board's view of the act ahead fixes
 * one for it (a midpoint, Hard's first harder fight), else the last day its lead stays open. Regression (early slice,
 * verifier r4 finding 2): on day 3 of a Hard run the Brand Inspector's stop gave no last day, and day 4 went straight
 * into it after a water stop; only the day ahead's own station said so.
 */
function lastDayLine(board: { readonly ahead?: { readonly days: readonly { readonly day: number; readonly kind: string; readonly name: string }[] } } | null, names: readonly string[], lastDay: number | null): string {
  const by = board?.ahead?.days.find((d) => (d.kind === "midpoint" || d.kind === "harder") && names.includes(d.name));
  if (by !== undefined) return ` It must be fought by day ${by.day}.`;
  return lastDay === null ? "" : ` Open till day ${lastDay}.`;
}

/** A way open today (a legal action of the board), as a stop of the chart; null for an action that is no way on. */
export function wayOf(o: Observation, a: Action): Stop | null {
  const act = o.run.act;
  const day = o.run.day;
  const board = o.screen.view === "board" ? o.screen : null;
  switch (a.t) {
    case "follow": {
      const lead = board?.leads.find((l) => l.lead === a.lead);
      const c = caseOfLead(a.lead);
      const name = lead?.title ?? c?.name ?? "A fight";
      const s = fightStop(act, day, name, lead?.harder === true || c?.tier === "elite", troubleOfCase(c), lead === undefined ? null : paysLine(lead.pays[0]));
      return { ...s, tip: { ...s.tip, line: `${s.tip.line}${lastDayLine(board, [name, c?.name ?? name], lead?.lastDay ?? null)}` } };
    }
    case "offDuty": {
      const then = shutsTomorrow(day) ? ` ${SHUTS_TOMORROW}` : "";
      if (a.what === "rest") {
        const heal = board?.restHeals ?? 0;
        return stop({ kind: "water", act, day, name: W.dayOffName.rest, trouble: null, pays: null, tip: { title: `${W.dayOffName.rest}: heal ${heal}`, line: `Clinker swings the spout across, and Daisy gets a long drink.${then}` } });
      }
      if (a.what === "study") return stop({ kind: "shed", act, day, name: W.dayOffName.study, trouble: null, pays: null, tip: { title: W.dayOffName.study, line: `Work one card of your deck up a tier.${then}` } });
      return stop({ kind: "shop", act, day, name: W.dayOffName.fence, trouble: null, pays: null, tip: { title: W.dayOffName.fence, line: `The Cash Cow's handcar runs alongside: cards and ${RELIC}s to buy, and a card taken off your hands. ${FITTING_LINE}${then}` } });
    }
    case "walkBeat":
      return stop({ kind: "on", act, day, name: cap(W.passDay), trouble: null, pays: null, tip: { title: cap(W.passDay), line: "On to the next station." } });
    case "mech": {
      const hub = (board?.hub ?? []).find((h) => h.key === `mech:${a.id}:${a.payload}`);
      const name = hub?.name ?? "Berth";
      return stop({ kind: "berth", act, day, name, trouble: null, pays: null, tip: { title: name, line: "The card rides on that flatcar, coupled free from the first turn of every fight." } });
    }
    default:
      return null;
  }
}

/**
 * Whether a stop taken today shuts tomorrow's (core days.ts `offDutyBar`, "yesterday": under the economy's
 * `offDutyWhen: "afterLead"` no two stops run on two days running), and tomorrow is a day the ways are chosen on.
 * Regression (T7 r2 looker-rules 5, first-timer 5): the chart said so only on the day after the stop, so a route that
 * took the shop on day 3 found day 4's stops shut with the boss on day 6.
 */
export function shutsTomorrow(day: number): boolean {
  return game.content.economy.offDutyWhen === "afterLead" && day + 1 < game.content.economy.daysPerAct;
}
export const SHUTS_TOMORROW = "A stop today shuts the stops tomorrow: no stopping two days running.";

/**
 * The words before a fixed day's fight that is also one of today's ways. Regression (T7 r2 looker-screen 9, first-timer
 * 12): the Rustlers were drawn as day 4's way and again by name on day 5, and the act read as two fights. "Last day:"
 * read cold as a day gone by (the T7 r2 cold read, 2 of 3 readers).
 */
export const LAST_DAY = "Last chance:";

/** Whether an action ends the day (a way on), as against an act between fights (a Berth's card). */
const endsDay = (a: Action): boolean => a.t === "follow" || a.t === "offDuty" || a.t === "walkBeat";

/** A day passed, as the chart draws it: what was taken there, else the act's cold open on day 1, else a passed day. */
function passedStop(m: Pick<Model, "taken">, act: number, day: number): Stop {
  const took = [...m.taken].reverse().find((t) => t.act === act && t.day === day && endsDay(t.action));
  const a = took?.action;
  if (a?.t === "follow") {
    const c = caseOfLead(a.lead);
    const name = c?.name ?? "A fight";
    return { ...fightStop(act, day, name, c?.tier === "elite", troubleOfCase(c), null), tip: { title: `Day ${day}: ${name}`, line: "Fought here." } };
  }
  if (a?.t === "offDuty") {
    const kind: StopKind = a.what === "rest" ? "water" : a.what === "study" ? "shed" : "shop";
    const name = W.dayOffName[a.what];
    return stop({ kind, act, day, name, trouble: null, pays: null, tip: { title: `Day ${day}: ${name}`, line: "Stopped here." } });
  }
  if (a?.t === "walkBeat") return stop({ kind: "on", act, day, name: cap(W.passDay), trouble: null, pays: null, tip: { title: `Day ${day}`, line: "Rolled on through." } });
  const open = day === 1 ? coldOpen(act) : undefined;
  if (open !== undefined) return { ...fightStop(act, day, open.name, false, troubleOfCase(open), null), tip: { title: `Day ${day}: ${open.name}`, line: "Fought here." } };
  return stop({ kind: "passed", act, day, name: "", trouble: null, pays: null, tip: { title: `Day ${day}`, line: "Passed." } });
}

/**
 * The run layer's state (game.ts `Views.layer`): a stop for each day of the act passed, each way open today by its
 * key, and the board's own view of the act ahead.
 */
export function layerOf(m: Model): RunLayer<Stop> {
  const lt = pageObs(m);
  const o = lt?.inner ?? null;
  if (o === null) return { passed: [], open: [] };
  const act = o.run.act;
  const passed = Array.from({ length: Math.max(0, o.run.day - 1) }, (_, i) => passedStop(m, act, i + 1));
  const open = m.legal.flatMap((l) => {
    if (l.action.t !== "inner") return [];
    const place = wayOf(o, l.action.action);
    return place === null ? [] : [{ key: l.key, place }];
  });
  const ahead = o.screen.view === "board" ? o.screen.ahead : undefined;
  return { passed, open, ...(ahead === undefined ? {} : { ahead }) };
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
          <BarItem glyph="deck" n={deck} valueOf={VALUE.deck} label={`Deck ${deck}`} control={CONTROL.deck} onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${deck} cards`, line: "Every card you own. Each one can be played or laid on a flatcar." }} />
          {o.run.relics.map((r) => (
            <ThingHeld key={r.relic} thing={heldOf(pageObs(props.model), r)} size={FITTING} />
          ))}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
}

/**
 * A fitting as the bars draw it: its picture, its name and what it does; a Berth with its card names the card it holds
 * ("Second Berth: Armour Plate"). Regression (early slice, verifier r3 finding 4): after a Berth's pick nothing on any
 * page said which card rode its flatcar.
 */
export function heldOf(o: Pick<LtObs, "berths" | "inner"> | null, r: { readonly relic: string; readonly name: string; readonly text: string }): Thing {
  const flatcar = BERTHS[r.relic as keyof typeof BERTHS];
  const uid = flatcar === undefined ? undefined : o?.berths?.find((b) => b.flatcar === flatcar)?.card;
  const card = uid === undefined ? undefined : o?.inner.run.deck.find((c) => (c.uid as unknown as number) === uid);
  return { picture: `relic/${r.relic}`, name: card === undefined ? r.name : `${r.name}: ${card.name}`, text: card === undefined ? r.text : `${card.name} rides on flatcar ${flatcar} in every fight. ${r.text}` };
}

// ---- the chart's plan --------------------------------------------------------------------------------------------------

/** The paper's inset from the page, a station's radius, a way's sign disc, the widest label and a label's height. */
const PAD = 16;
const STATION = 32;
const DISC = 46;
const LABEL_W = 176;
const LABEL_H = 22;
const GAP = 6;
const KEY_ROW = 24;
const KEY_W = 172;
const ENGINE = { w: 96, h: 40 } as const;

/** What the chart's plan is made from: the act's days, today, today's ways and the days ahead with a label. */
export type ChartInput = {
  /** Room kept at the paper's right on the page (a phone's column of today's ways); absent, none. */
  readonly right?: number;
  readonly days: number;
  readonly today: number;
  /** Today's sidings, open ways then shut ones, in reading order. */
  readonly lanes: number;
  /** How many of today's sidings, the last ones, are ways shut, each with the Devil's disc past its switch. */
  readonly shut: number;
  /** One way on today: drawn on the line itself, the shut ways on sidings below it (LN379). */
  readonly runOn: boolean;
  /** The days ahead drawn with a name beside their station (not the boss's, drawn by its picture). */
  readonly named: readonly number[];
  readonly keyRows: number;
  /** Room kept above and below the paper on the page (the bar, a rest's note, a Berth's row of cards). */
  readonly top: number;
  readonly bottom: number;
};

export type Lane = { readonly at: Point; readonly side: "right" | "left"; readonly box: Rect; readonly offset: number };

export type ChartPlan = {
  readonly paper: Rect;
  /** The Devil's disc on each way shut today, at its centre: on its siding just past the switch, clear of every sign. */
  readonly discs: readonly Point[];
  /** Each day's station, from day 1. */
  readonly stations: readonly Point[];
  readonly lanes: readonly Lane[];
  /** The fixed days' names beside their stations. */
  readonly labels: readonly { readonly day: number; readonly box: Rect }[];
  readonly boss: Rect;
  readonly bossLabel: Rect;
  readonly key: Rect;
  readonly engine: Rect;
  /** The act's name and the Devil's brand, in the top right corner. */
  readonly title: Rect;
  /** The way along today's stretch and across it (unit vectors). */
  readonly u: Point;
  readonly v: Point;
};

const add = (a: Point, b: Point, k = 1): Point => ({ x: a.x + b.x * k, y: a.y + b.y * k });
const around = (c: Point, w: number, h: number): Rect => ({ x: c.x - w / 2, y: c.y - h / 2, w, h });

/** The area two rects share. */
export function overlap(a: Rect, b: Rect): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The area of `a` outside `within`. */
const outside = (a: Rect, within: Rect): number => a.w * a.h - overlap(a, within);

/** A sign's box: its disc at `at`, its label beside it on `side`. */
const signBox = (at: Point, side: "right" | "left", M: ChartMeasures): Rect => ({ x: side === "right" ? at.x - M.disc / 2 : at.x - M.disc / 2 - M.gap - M.labelW, y: at.y - M.disc / 2, w: M.disc + M.gap + M.labelW, h: M.disc });

/**
 * The design boxes the shell draws a page in run from 1024 by 768 to 1440 by 900 (shell layout/screens.ts `NARROW`,
 * `WIDE`): its corners and middle. The sidings' spacing, shift and sides are chosen once over these, from the input alone,
 * so a sign moves only as far as the window does (screen.resize-sweep: chosen again at each size, a sign jumped 173 px
 * across its station between two frames of a drag, when a nearer size picked another shift or side).
 */
const BOXES: readonly { readonly w: number; readonly h: number }[] = [1024, 1128, 1232, 1280, 1336, 1440].flatMap((w) => [768, 834, 900].map((h) => ({ w, h })));
/** Room kept round each sign when the sidings are chosen, so a choice clear at every box of `BOXES` is clear between them. */
const SIGN_ROOM = 4;

/**
 * The chart's measures on a form (the YARD kit, last-train-phone, 2026-12-19): the desk's as they always were, and a
 * phone's (phone/chart.tsx `PHONE_CHART`), where a station, the engine and a day's name are each a tap's size, the key
 * folds into one chip, and the sidings are chosen over the phone's boxes.
 */
export type ChartMeasures = {
  readonly form: "desk" | "phone";
  readonly pad: number;
  /** A station's disc, and the square a press of it takes (a tap's size on a phone). */
  readonly station: number;
  readonly hit: number;
  /** A way's sign on its siding: its disc, and its words' width beside it (none on a phone: its words are in the column). */
  readonly disc: number;
  readonly labelW: number;
  /** A day ahead's name beside its station: its width and height. */
  readonly dayW: number;
  readonly labelH: number;
  /** A day's name's top below its station's middle, and the side of the station it stands on. */
  readonly labelDy: number;
  readonly dayAt: "left" | "right";
  readonly gap: number;
  readonly keyRow: number;
  readonly keyW: number;
  /** The key folded into one chip that opens it (a phone's), else drawn open (the desk's). */
  readonly keyChip: { readonly w: number; readonly h: number } | null;
  readonly engine: { readonly w: number; readonly h: number };
  /**
   * The act's name and the Devil's brand: their box, where in it the brand and the name stand, and where the box is on
   * the paper (the top right corner on a desk; on a phone beside the key at the bottom left, under the line's climb).
   */
  readonly title: { readonly w: number; readonly h: number; readonly brand: Point; readonly name: Point; readonly at: "top right" | "by the key" };
  readonly spacings: readonly number[];
  /** Where the line starts (day 1, bottom right) and climbs to (the last day, top left), as shares of the paper. */
  readonly a: Point;
  readonly b: Point;
  /**
   * Where today's ways are pressed: on their signs on the chart (the desk's), or in a column at the right of it, each
   * siding marked on the chart by its way's sign alone (a phone's: phone/chart.tsx `PhoneWays`).
   */
  readonly ways: "chart" | "column";
  /** The boxes the sidings are chosen over at once. */
  readonly boxes: readonly { readonly w: number; readonly h: number }[];
};

export const DESK_CHART: ChartMeasures = {
  form: "desk",
  pad: PAD,
  station: STATION,
  hit: STATION,
  disc: DISC,
  labelW: LABEL_W,
  dayW: LABEL_W,
  labelH: LABEL_H,
  labelDy: 4,
  dayAt: "left",
  gap: GAP,
  keyRow: KEY_ROW,
  keyW: KEY_W,
  keyChip: null,
  engine: ENGINE,
  title: { w: 220, h: 64, brand: { x: 34, y: 42 }, name: { x: 84, y: 22 }, at: "top right" },
  spacings: [104, 92, 80, 70, 62, 56, 50, 116, 128],
  a: { x: 0.84, y: 0.84 },
  b: { x: 0.32, y: 0.24 },
  ways: "chart",
  boxes: BOXES,
};

/** The chart's line and fixed parts at one size: everything but today's sidings. */
type Frame = Omit<ChartPlan, "lanes" | "discs"> & { readonly from: Point; readonly to: Point; readonly mid: Point; readonly fixed: readonly Rect[]; readonly inner: Rect };

function frameOf(size: { readonly w: number; readonly h: number }, input: ChartInput, M: ChartMeasures): Frame {
  const paper: Rect = { x: M.pad, y: input.top + M.pad / 2, w: size.w - 2 * M.pad - (input.right ?? 0), h: size.h - input.top - input.bottom - M.pad };
  const n = Math.max(2, input.days);
  const today = Math.max(1, Math.min(n, input.today));
  const stretch = Math.min(today, n - 1);
  const A: Point = { x: paper.x + M.a.x * paper.w, y: paper.y + M.a.y * paper.h };
  const B: Point = { x: paper.x + M.b.x * paper.w, y: paper.y + M.b.y * paper.h };
  const weights = Array.from({ length: n - 1 }, (_, i) => (i + 1 === stretch ? 3 : 1));
  const total = weights.reduce((s, x) => s + x, 0);
  const stations: Point[] = [];
  let run = 0;
  for (let d = 1; d <= n; d++) {
    stations.push(add(A, { x: B.x - A.x, y: B.y - A.y }, run / total));
    run += weights[d - 1] ?? 0;
  }
  const from = stations[stretch - 1]!;
  const to = stations[stretch]!;
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const u: Point = { x: (to.x - from.x) / len, y: (to.y - from.y) / len };
  const v: Point = { x: -u.y, y: u.x };
  const mid: Point = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };

  const boss: Rect = { x: paper.x + 12, y: paper.y + 12, w: Math.max(80, B.x - 40 - (paper.x + 12)), h: Math.max(80, B.y + 30 - (paper.y + 12)) };
  const bossLabel: Rect = { x: boss.x, y: boss.y + boss.h + 4, w: boss.w, h: M.labelH };
  const keyH = M.keyChip?.h ?? input.keyRows * M.keyRow + 12;
  const key: Rect = { x: paper.x + 12, y: paper.y + paper.h - 12 - keyH, w: M.keyChip?.w ?? M.keyW, h: keyH };
  const title: Rect = M.title.at === "top right" ? { x: paper.x + paper.w - 12 - M.title.w, y: paper.y + 12, w: M.title.w, h: M.title.h } : { x: key.x + key.w + 8, y: paper.y + paper.h - 12 - M.title.h, w: M.title.w, h: M.title.h };
  const labels =
    M.form === "desk"
      ? input.named.filter((d) => d > today && d < n).map((d) => {
          const s = stations[d - 1]!;
          return { day: d, box: { x: s.x - M.station / 2 - 8 - M.dayW, y: s.y + M.labelDy, w: M.dayW, h: M.labelH } };
        })
      : dayNamesOf(paper, stations, input.named.filter((d) => d > today && d < n), M, [boss, bossLabel, key, title]);
  // The engine stands where she is: just behind today's station, lifted off the line to the side the sidings leave
  // free, so it covers no station and no mark.
  const behind = around(add(add(from, u, -(M.engine.w / 2 + M.hit / 2 + 6)), v, M.engine.h / 2 + 14), M.engine.w, M.engine.h);
  // On a phone's narrow paper, where behind today's station leaves the paper (day 1), she stands on the other side of
  // the line, or under her station.
  const engine = M.form === "desk" ? behind : (engineOf(paper, from, u, v, M, [...stations.map((s) => around(s, M.hit + 4, M.hit + 4)), ...labels.map((l) => l.box)]) ?? behind);

  // The key's words ("Hard fight" among them) stand clear of every sign's column by two signs' height, so no plain way
  // reads as marked hard by the words under it (screen.harder-way reads what a way's column draws).
  // A phone's key is a chip with no words of the signs on it: it keeps only its own room.
  const keyZone: Rect = M.keyChip !== null ? key : { x: key.x, y: key.y - 2 * DISC - 8, w: key.w, h: key.h + 2 * DISC + 8 };
  const fixed: Rect[] = [...stations.map((s) => around(s, M.hit + 8, M.hit + 8)), ...labels.map((l) => l.box), boss, bossLabel, keyZone, title, engine];
  const inner: Rect = { x: paper.x + 6, y: paper.y + 6, w: paper.w - 12, h: paper.h - 12 };
  return { paper, stations, labels, boss, bossLabel, key, engine, title, u, v, from, to, mid, fixed, inner };
}

/**
 * Each day's name on a phone: up and to the right of its station (over the line, which climbs to the left), else under
 * and to its left, else over to its left or under to its right; the first inside the paper and clear of every station,
 * the names before it and `taken`.
 */
function dayNamesOf(paper: Rect, stations: readonly Point[], days: readonly number[], M: ChartMeasures, taken: readonly Rect[]): { readonly day: number; readonly box: Rect }[] {
  const hits = stations.map((s) => around(s, M.hit, M.hit));
  const out: { day: number; box: Rect }[] = [];
  const off = M.station / 2 + 8;
  for (const d of days) {
    const s = stations[d - 1]!;
    const right = s.x + off;
    const left = s.x - off - M.dayW;
    const above = s.y + M.labelDy;
    const below = s.y + 4;
    const places: Rect[] = [{ x: right, y: above, w: M.dayW, h: M.labelH }, { x: left, y: below, w: M.dayW, h: M.labelH }, { x: left, y: above, w: M.dayW, h: M.labelH }, { x: right, y: below, w: M.dayW, h: M.labelH }];
    const clear = (r: Rect): boolean => r.x >= paper.x + 4 && r.y >= paper.y + 4 && r.x + r.w <= paper.x + paper.w - 4 && r.y + r.h <= paper.y + paper.h - 4 && [...hits, ...out.map((o) => o.box), ...taken].every((t) => overlap(r, t) === 0);
    out.push({ day: d, box: places.find(clear) ?? places[0]! });
  }
  return out;
}

/** Where the engine stands on a phone: the first of its places by today's station inside the paper and clear of `taken`. */
function engineOf(paper: Rect, from: Point, u: Point, v: Point, M: ChartMeasures, taken: readonly Rect[]): Rect | null {
  const { w, h } = M.engine;
  const back = -(w / 2 + M.hit / 2 + 6);
  const places = [add(add(from, u, back), v, h / 2 + 14), add(add(from, u, back), v, -(h / 2 + 14)), add(from, { x: 0, y: 1 }, M.hit / 2 + 4 + h / 2), add(from, { x: 0, y: -1 }, M.hit / 2 + 4 + h / 2), add(from, { x: -1, y: 0 }, M.hit / 2 + 4 + w / 2)];
  for (const c of places) {
    const r = around(c, w, h);
    const inPaper = r.x >= paper.x && r.y >= paper.y && r.x + r.w <= paper.x + paper.w && r.y + r.h <= paper.y + paper.h;
    if (inPaper && taken.every((t) => overlap(r, t) === 0)) return r;
  }
  return null;
}

/** The Devil's disc's radius. */
const DISC_R = 7;
/** The key's line for the Devil's disc on a way shut. */
export const SHUT_KEY = "Shut today";

/**
 * Where along its siding's first stretch, from today's station to its switch, the Devil's disc may stand on a way shut:
 * just past the switch, nearer the station or further on where a sign's words would cover it there.
 */
const DISC_AT = [0.6, 0.45, 0.75, 0.32, 0.88] as const;

/** The Devil's disc on a way shut: `t` along its siding's first stretch (on the line itself for a siding with no offset). */
function discOf(f: Pick<Frame, "from" | "to" | "v">, offset: number, t: number): Point {
  const ps = sidingPoints(f.from, f.to, f.v, offset);
  return add(ps[0]!, { x: ps[1]!.x - ps[0]!.x, y: ps[1]!.y - ps[0]!.y }, t);
}

const discBox = (p: Point): Rect => around(p, 2 * DISC_R + 2 * SIGN_ROOM, 2 * DISC_R + 2 * SIGN_ROOM);

/** Today's sidings at one size, by the choice made for every size: each lane's offset off the line and the side of its label. */
function lanesAt(f: Frame, offsets: readonly number[], sides: readonly ("right" | "left")[], M: ChartMeasures): Lane[] {
  return offsets.map((offset, i) => {
    const at = add(f.mid, f.v, offset);
    const side = sides[i]!;
    return { at, side, box: signBox(at, side, M), offset };
  });
}

/** How far today's sidings at one size fall off the paper or over the chart's other parts and each other. */
function costAt(f: Frame, lanes: readonly Lane[]): number {
  const roomy = (r: Rect): Rect => ({ x: r.x - SIGN_ROOM, y: r.y - SIGN_ROOM, w: r.w + 2 * SIGN_ROOM, h: r.h + 2 * SIGN_ROOM });
  let c = 0;
  for (const [i, l] of lanes.entries()) {
    const box = roomy(l.box);
    c += outside(l.box, f.inner) * 4;
    for (const x of f.fixed) c += overlap(box, x);
    for (const o of lanes.slice(i + 1)) c += overlap(box, o.box) * 2;
  }
  return c;
}

/**
 * How far a way shut's disc at `t` falls under a sign, a day's name or the chart's other parts at one size (T6 referee
 * finding 6, a station's name over a shut way's disc; on the slice's own chart, a sign's words over one on days 4 and 5
 * with four or five ways, at every size).
 */
function discCost(f: Frame, lanes: readonly Lane[], offset: number, t: number): number {
  const d = discBox(discOf(f, offset, t));
  let c = 0;
  for (const l of lanes) c += overlap(d, l.box);
  for (const x of f.fixed) c += overlap(d, x);
  return c;
}

/** Today's sidings: each lane's offset and its label's side, and where on each way shut its disc stands (`DISC_AT`). */
type Sidings = { readonly offsets: readonly number[]; readonly sides: readonly ("right" | "left")[]; readonly discAt: readonly number[] };
const popcount = (m: number): number => (m === 0 ? 0 : (m & 1) + popcount(m >> 1));
const CHOSEN = new Map<string, Sidings>();

/**
 * Today's sidings for an input, chosen over every design box at once (`BOXES`): the widest spacing and the least shift
 * that keeps every sign clear at all of them, each label on the side its offset prefers unless that side leaves the
 * paper at some box and the other does not, and each way shut's disc where it stands clear at all of them. Pure, and
 * the same at every size of the window.
 */
function sidingsOf(input: ChartInput, M: ChartMeasures): Sidings {
  const memo = M.form === "desk" ? JSON.stringify(input) : `${M.form} ${JSON.stringify(input)}`;
  const had = CHOSEN.get(memo);
  if (had !== undefined) return had;
  const frames = M.boxes.map((b) => frameOf(b, input, M));
  const k = input.lanes;
  const shut = Math.max(0, Math.min(input.shut, k));
  const offsetsOf = (spacing: number, shift: number): number[] =>
    Array.from({ length: k }, (_, i) => (input.runOn ? -i * spacing : ((k - 1) / 2 - i) * spacing) + (input.runOn && i === 0 ? 0 : shift));
  // Each label on the side its offset prefers; then, where that is not clear everywhere, each lane's label turned in
  // turn, then every turn of them, until the sidings stand clear at every box.
  const preferred = (offsets: readonly number[]): ("right" | "left")[] => offsets.map((offset) => (offset >= 0 ? "right" : "left"));
  const turned = (sides: readonly ("right" | "left")[], mask: number): ("right" | "left")[] => sides.map((x, i) => ((mask >> i) & 1 ? (x === "right" ? "left" : "right") : x));
  const masks = Array.from({ length: 1 << k }, (_, m) => m).sort((a, b) => popcount(a) - popcount(b) || a - b);
  let best: { s: Sidings; cost: number; rank: number } | null = null;
  search: for (const spacing of M.spacings) {
    for (const step of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 10, -10, 12, -12, 14, -14, 16, -16]) {
      const offsets = offsetsOf(spacing, step * 10);
      for (const mask of masks) {
        const sides = turned(preferred(offsets), mask);
        const laid = frames.map((f) => lanesAt(f, offsets, sides, M));
        let c = frames.reduce((sum, f, j) => sum + costAt(f, laid[j]!), 0);
        const rank = Math.abs(step) / 2 + (104 - spacing) / 6 + popcount(mask);
        if (best !== null && (c > best.cost || (c === best.cost && rank >= best.rank))) continue;
        // Each way shut's disc where it is clearest over every box, nearest just past its switch.
        const discAt: number[] = [];
        for (let i = k - shut; i < k; i++) {
          const costs = DISC_AT.map((t) => frames.reduce((sum, f, j) => sum + discCost(f, laid[j]!, offsets[i]!, t), 0));
          const at = costs.indexOf(Math.min(...costs));
          discAt.push(DISC_AT[at]!);
          c += costs[at]!;
        }
        if (best === null || c < best.cost || (c === best.cost && rank < best.rank)) best = { s: { offsets, sides, discAt }, cost: c, rank };
        if (c === 0) break search;
      }
    }
  }
  const s = best?.s ?? { offsets: [], sides: [], discAt: [] };
  CHOSEN.set(memo, s);
  return s;
}

/**
 * Where everything on the chart stands, in design px of the page (pure: the same size and input give the same plan).
 * Today's stretch of line is three times as long as any other, so its sidings have room; each sign stands clear of
 * every station, label, the boss, the key and every other sign where the paper has room for it, at every design box.
 */
export function chartPlan(size: { readonly w: number; readonly h: number }, input: ChartInput, M: ChartMeasures = DESK_CHART): ChartPlan {
  const f = frameOf(size, input, M);
  const { offsets, sides, discAt } = sidingsOf(input, M);
  const { paper, stations, labels, boss, bossLabel, key, engine, title, u, v } = f;
  const lanes = lanesAt(f, offsets, sides, M);
  const discs = discAt.map((t, i) => discOf(f, lanes[lanes.length - discAt.length + i]!.offset, t));
  return { paper, discs, stations, lanes, labels, boss, bossLabel, key, engine, title, u, v };
}

// ---- the chart, drawn ------------------------------------------------------------------------------------------------

const INK = "var(--game-chart-ink, var(--on-paper))";
const PAPER = "var(--game-chart-paper, var(--paper))";
const SOOT = "var(--game-soot, var(--ink))";
const LAMP = "var(--game-lamp, var(--focus))";
const SHUT = "var(--game-shut, var(--line))";
const DEVIL = "var(--game-devil, var(--hot))";
/** The country under the line, by the act it charts (skin.tsx `chart-range-<act>`, `chart-ground-<act>`, `chart-creek`). */
const RANGE = (act: number): string => `var(--game-chart-range-${act}, var(--line))`;
const GROUND = (act: number): string => `var(--game-chart-ground-${act}, var(--line))`;
const CREEK = "var(--game-chart-creek, var(--line))";
/** The cab wall the chart is pinned on (the kept style's chart: iron plates, slate). */
const CAB_WALL = "var(--game-cab-wall, var(--ground))";

/** The key's look: the paper's own, ruled in ink, in the body's small words. */
const KEY_LOOK: CSSProperties = { display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, padding: "4px 10px", color: INK, background: PAPER, border: `1px solid ${INK}`, borderRadius: 4, fontFamily: "var(--font-body)", fontSize: "var(--fs-sm)" };

/** A printed slip under words the chart prints over its washes: the paper's own, so the ink reads on it. */
const SLIP: CSSProperties = { background: PAPER, borderRadius: 3, padding: "0 6px", boxShadow: `0 0 0 1px ${INK}` };

/** The creek's width. */
const CREEK_W = 20;

/** The fractions the country's skyline and its low ground rise and fall by: fixed, so the chart draws the same each time. */
const LAY_OF_LAND = [0.42, 0.9, 0.16, 0.63, 0.31, 0.78, 0.05, 0.57, 0.95, 0.24, 0.69, 0.12, 0.85, 0.38, 0.6, 0.2] as const;

/**
 * The act's country on the sheet, as the kept style's chart draws it (compose/chart.py; packet section 4): the range
 * along the top in washes of the act's night, the low ground along the foot, and a creek winding across it. Each the
 * points of a polygon, or of a line, on the paper.
 */
export function countryOf(paper: Rect): { readonly range: string; readonly ground: string; readonly creek: string } {
  const { x, y, w, h } = paper;
  const n = LAY_OF_LAND.length - 1;
  const range = [`${x},${y + h * 0.15}`, ...LAY_OF_LAND.slice(1, n).map((r, i) => `${x + (w * (i + 1)) / n},${y + h * (0.06 + 0.08 * r)}`), `${x + w},${y + h * 0.05}`, `${x + w},${y}`, `${x},${y}`];
  const ground = [`${x},${y + h * 0.78}`, ...LAY_OF_LAND.slice(1, n).map((r, i) => `${x + (w * (i + 1)) / n},${y + h * (0.8 + 0.08 * r)}`), `${x + w},${y + h * 0.83}`, `${x + w},${y + h}`, `${x},${y + h}`];
  // The creek runs from the sheet's left edge to its right, its banks inside the paper.
  const creek = Array.from({ length: 41 }, (_, i) => `${x + CREEK_W / 2 + ((w - CREEK_W) * i) / 40},${y + h * (0.91 + 0.035 * Math.sin((i / 40) * 9))}`);
  return { range: range.join(" "), ground: ground.join(" "), creek: creek.join(" ") };
}

/** Something drawn on the chart that says what it is when pointed at: a station, a mark, the boss. */
function Marked(props: { readonly tip: TipWords; readonly label: string; readonly style: CSSProperties; readonly children: ReactNode; readonly attrs?: Readonly<Record<string, string>> }) {
  const tip = useTip(props.tip);
  return (
    <span {...tip} {...props.attrs} role="img" aria-label={props.label} style={{ position: "absolute", display: "flex", alignItems: "center", justifyContent: "center", ...props.style }}>
      {props.children}
    </span>
  );
}

const at = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/** A day's sign as the key and the stations draw it. */
function glyphOfDay(kind: string): GlyphName {
  return kind === "boss" ? "last" : kind === "harder" ? "elite" : "hit";
}

/** A station: a disc in soot (passed), lit (today) or in ink (ahead), with the sign of what was or will be there. */
function Station(props: { readonly at: Point; readonly day: number; readonly state: "passed" | "today" | "ahead"; readonly glyph: GlyphName | null; readonly tip: TipWords; readonly hit?: number; readonly aside?: { readonly box: Rect; readonly node: ReactNode } | undefined }) {
  const fill = props.state === "passed" ? SOOT : props.state === "today" ? LAMP : PAPER;
  const ink = props.state === "passed" ? PAPER : INK;
  // On a phone the press is a tap's square round the disc (phone/chart.tsx `PHONE_CHART.hit`), and the day's name or
  // its signs beside it (`aside`) are the station's own: a tap on them reads the station, whose words say the same.
  if (props.hit !== undefined && props.hit !== STATION) {
    const r = around(props.at, props.hit, props.hit);
    return (
      <Marked tip={props.tip} label={props.tip.title} attrs={{ "data-station": String(props.day), "data-station-state": props.state }} style={at(r)}>
        <span style={{ width: STATION, height: STATION, flex: "none", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: fill, color: ink, boxShadow: `0 0 0 3px ${INK}` }}>{props.glyph !== null && <Glyph name={props.glyph} size={20} />}</span>
        {props.aside !== undefined && <span style={{ position: "absolute", ...at({ ...props.aside.box, x: props.aside.box.x - r.x, y: props.aside.box.y - r.y }), display: "flex", alignItems: "center", justifyContent: "flex-start" }}>{props.aside.node}</span>}
      </Marked>
    );
  }
  return (
    <Marked tip={props.tip} label={props.tip.title} attrs={{ "data-station": String(props.day), "data-station-state": props.state }} style={{ ...at(around(props.at, STATION, STATION)), borderRadius: "50%", background: fill, color: ink, boxShadow: `0 0 0 3px ${INK}` }}>
      {props.glyph !== null && <Glyph name={props.glyph} size={20} />}
    </Marked>
  );
}

/** A trouble mark: where a fight's trouble comes from, by its sign, printed in the Devil's raspberry as on his own chart. */
function TroubleMark(props: { readonly trouble: Trouble; readonly size?: number }) {
  const word = KEY_WORDS[props.trouble] ?? props.trouble;
  return (
    <span style={{ display: "inline-flex", color: DEVIL }}>
      <Glyph name={props.trouble} size={props.size ?? 18} title={word} />
    </span>
  );
}

/** What a fight pays, drawn on its sign: the scrip and, for a hard fight, the fitting. */
function PayMarks(props: { readonly o: Observation; readonly lead: string }) {
  const board = props.o.screen.view === "board" ? props.o.screen : null;
  const pay = board?.leads.find((l) => l.lead === props.lead)?.pays[0];
  if (pay === undefined) return null;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
      {pay.relic && <Glyph name="relic" size={18} title={cap(RELIC)} />}
      {pay.gold > 0 && (
        <>
          <Glyph name="gold" size={16} title="Money" />
          <span>{pay.gold}</span>
        </>
      )}
    </span>
  );
}

/** A way's words on its sign: the water tower's heal, or a fight's name over where its trouble comes from and what it pays. */
export function wayLabel(o: Observation, way: { readonly key: string; readonly place: Stop }, action: Action, right: boolean): ReactNode {
  const s = way.place;
  const props = { o, way, action };
  const heal = o.screen.view === "board" ? o.screen.restHeals : 0;
  return s.kind === "water" ? (
      // What the water does, said on its sign: Daisy's health rises by the board's own heal (B5.29-page-says).
      <span className="display" style={{ fontSize: "var(--fs-lg)" }} {...saysAttrs({ what: "gains", of: valueField.hp(FIG.hero), n: heal, on: [props.way.key] })}>
        +<span data-value-of={VALUE.restHeal}>{heal}</span>
      </span>
    ) : s.kind === "fight" || s.kind === "hard" ? (
      // Its name over its marks: where the trouble comes from, and what it pays.
      <span style={{ display: "flex", flexDirection: "column", alignItems: right ? "flex-start" : "flex-end", lineHeight: 1.2 }}>
        <span>{s.name}</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          {s.trouble !== null && <TroubleMark trouble={s.trouble} size={16} />}
          {props.action.t === "follow" && <PayMarks o={props.o} lead={props.action.lead} />}
        </span>
      </span>
    ) : null;
}

/** A way open today: its sign on its siding, the control that takes it. */
function WaySign(props: { readonly o: Observation; readonly way: { readonly key: string; readonly place: Stop }; readonly lane: Lane; readonly action: Action }) {
  const s = props.way.place;
  const tip = useTip(s.tip);
  const right = props.lane.side === "right";
  const label = wayLabel(props.o, props.way, props.action, right);
  return (
    <ActionButton
      actionKey={props.way.key}
      tip={tip}
      moveOn={s.kind === "fight" || s.kind === "hard" ? "fight" : s.kind}
      attrs={{ "data-way": s.kind }}
      style={{ position: "absolute", ...at(props.lane.box), display: "flex", flexDirection: right ? "row" : "row-reverse", alignItems: "center", gap: GAP, padding: 0, minHeight: 0, minWidth: 0, background: "transparent", border: "none", color: INK, textTransform: "none", letterSpacing: 0 }}
    >
      <span style={{ flex: "none", width: DISC, height: DISC, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: LAMP, color: INK, boxShadow: `0 0 0 3px ${INK}, 0 0 14px 4px ${LAMP}` }}>
        <Glyph name={s.glyph} size={28} />
      </span>
      {label !== null && (
        <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 4, background: PAPER, color: INK, fontFamily: "var(--font-body)", fontSize: "var(--fs-sm)", whiteSpace: "nowrap", boxShadow: `0 0 0 1px ${INK}` }}>{label}</span>
      )}
    </ActionButton>
  );
}

/** A way shut today, washed out, with what shut it when pointed at: no control. */
function ShutSign(props: { readonly lane: Lane; readonly glyphs: readonly GlyphName[]; readonly tip: TipWords; readonly name: string | null }) {
  const right = props.lane.side === "right";
  return (
    <Marked tip={props.tip} label={props.tip.title} attrs={{ "data-way": "shut" }} style={{ ...at(props.lane.box), flexDirection: right ? "row" : "row-reverse", justifyContent: "flex-start", gap: GAP, color: SHUT }}>
      <span style={{ flex: "none", width: props.glyphs.length > 1 ? props.glyphs.length * 22 + 14 : DISC, height: props.glyphs.length > 1 ? 34 : DISC, borderRadius: DISC / 2, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, background: PAPER, border: `2px dashed ${SHUT}` }}>
        {props.glyphs.map((g) => (
          <Glyph key={g} name={g} size={props.glyphs.length > 1 ? 18 : 24} />
        ))}
      </span>
      {props.name !== null && <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-sm)", whiteSpace: "nowrap", color: INK, opacity: 0.55 }}>{props.name}</span>}
    </Marked>
  );
}

/** The Devil's brand: a bar with a horn curving up at each end (packet section 6), stamped in raspberry. */
function Brand(props: { readonly x: number; readonly y: number }) {
  const { x, y } = props;
  return (
    <g transform={`translate(${x} ${y}) rotate(-8)`} fill="none" stroke={DEVIL} strokeWidth={6} strokeLinecap="round" opacity={0.85}>
      <path d="M -26 0 L 26 0" />
      <path d="M -26 0 C -38 -4 -40 -18 -32 -28" />
      <path d="M 26 0 C 38 -4 40 -18 32 -28" />
    </g>
  );
}

/** A siding's path: out of today's station, along its offset, and back into the next. */
/**
 * A siding's corners: out of today's station through its switch, along the line at its offset (its sign at the middle
 * of the run), and back into the next station. A siding on the line itself is the line.
 */
function sidingPoints(from: Point, to: Point, v: Point, offset: number): readonly Point[] {
  if (Math.abs(offset) < 1) return [from, to];
  const along = { x: to.x - from.x, y: to.y - from.y };
  return [from, add(add(from, along, 0.22), v, offset), add(add(from, along, 0.78), v, offset), to];
}

const pointsOf = (ps: readonly Point[]): string => ps.map((p) => `${p.x},${p.y}`).join(" ");

/** What the page shows of today's ways: each way open, each way shut, and whether the line simply runs on. */
type Today = {
  readonly open: readonly { readonly key: string; readonly place: Stop; readonly action: Action }[];
  readonly shut: readonly { readonly glyphs: readonly GlyphName[]; readonly tip: TipWords; readonly name: string | null }[];
  readonly berth: readonly BerthItem[];
};

/**
 * Why the stops are shut today, in the game's words: the board's reason (core observe.ts `offDutyNotText`) speaks of a
 * "day off", a "lead" and a "cold open", which no player of this game reads (ask T7-early-shut-words asks for the
 * reason as data or in the game's words). Until then each of its two sentences is said here as a player would say it.
 */
const SHUT_WHY: Readonly<Record<string, string>> = {
  "No day off until you have followed a lead after the cold open": "Take one more fight first; then the stops open.",
  "No day off two days running": "No stopping two days running.",
};

/** Today's ways from the layer and the board: what is open, what is shut and why, and a Berth's cards. */
function todayOf(o: Observation, layer: RunLayer<Stop>, legal: readonly Legal<Shape>[]): Today {
  const actionOf = (key: string): Action | null => {
    const l = legal.find((x) => x.key === key);
    return l?.action.t === "inner" ? l.action.action : null;
  };
  const open: Today["open"][number][] = [];
  const berth: Today["berth"][number][] = [];
  for (const w of layer.open) {
    const a = actionOf(w.key);
    if (a === null) continue;
    const b = a.t === "mech" ? berthOfPayload(a.payload) : null;
    if (b !== null) berth.push({ key: w.key, ...b });
    else if (a.t !== "mech") open.push({ key: w.key, place: w.place, action: a });
  }
  const shut: Today["shut"][number][] = [];
  const board = o.screen.view === "board" ? o.screen : null;
  if (board !== null) {
    const followed = new Set(open.flatMap((w) => (w.action.t === "follow" ? [w.action.lead as string] : [])));
    for (const l of board.leads)
      if (!followed.has(l.lead)) shut.push({ glyphs: [l.harder === true ? "elite" : "hit"], name: l.title, tip: { title: `${l.title}: not today`, line: board.mustFollow === null ? "This way is shut today." : "Another way must be taken today." } });
    const stopsOpen = open.some((w) => w.action.t === "offDuty");
    if (!stopsOpen && board.offDutyLeft > 0 && board.offDutyNot !== null) shut.push({ glyphs: ["water", "shed", "shop"], name: null, tip: { title: `${cap(W.daysOff)} shut today`, line: SHUT_WHY[board.offDutyNot] ?? "Shut today." } });
  }
  return { open, shut, berth };
}

/** What a day ahead can still hold, read off the board as it stands today: each open fight that is open till then, and the stops left. */
export type DayWays = { readonly day: number; readonly fights: readonly { readonly title: string; readonly harder: boolean; readonly lastDay: number }[]; readonly stops: number };

/**
 * Each day ahead whose fight the rules do not fix, with what it can still hold: every fight on the board today that
 * stays open till that day (its `lastDay`), and the stops the act has left to take (`offDutyUsable`). A fight that turns
 * up later is not known yet. The engine's own view of the days ahead fixes only some days (core `AheadView`; ask
 * T7-early-ahead-days asks it for each day); until it says more, the chart reads each day off the board's fights.
 * Regression (early slice, verifier r2 finding 2): after the first fight, days 3 to 5 were blank stations whose tooltip
 * said "The ways open here show when you reach it", so no route through the act could be planned (LN22).
 */
export function daysAhead(o: Observation): readonly DayWays[] {
  const b = o.screen.view === "board" ? o.screen : null;
  if (b === null) return [];
  const days = game.content.economy.daysPerAct;
  const fixed = new Set((b.ahead?.days ?? []).map((d) => d.day));
  const stops = b.noDaysOff === true ? 0 : b.offDutyUsable;
  const out: DayWays[] = [];
  for (let d = o.run.day + 1; d <= days; d++) {
    if (fixed.has(d)) continue;
    out.push({ day: d, fights: b.leads.filter((l) => l.lastDay >= d).map((l) => ({ title: l.title, harder: l.harder === true, lastDay: l.lastDay })), stops });
  }
  return out;
}

/** The signs of what a day ahead can hold: a fight, a hard fight, the stops. */
function waysGlyphs(w: DayWays): readonly GlyphName[] {
  return [...(w.fights.some((f) => !f.harder) ? (["hit"] as const) : []), ...(w.fights.some((f) => f.harder) ? (["elite"] as const) : []), ...(w.stops > 0 ? (["water", "shed", "shop"] as const) : [])];
}

/** A day ahead's tooltip line: what it can still hold, each fight with the last day it stays open. */
function waysLine(w: DayWays): string {
  const fights = w.fights.map((f) => `${f.title}${f.harder ? `, ${W.eliteLead}` : ""} (open till day ${f.lastDay})`);
  const names = [W.dayOffName.rest, W.dayOffName.study, W.dayOffName.fence].map((x) => x.toLowerCase());
  const two = game.content.economy.offDutyWhen === "afterLead" ? ", never two days running" : "";
  const stops = w.stops > 0 ? [`a ${W.dayOff ?? "stop"} at the ${names[0]}, the ${names[1]} or the ${names[2]} (${w.stops} left this act${two})`] : [];
  const can = [...fights, ...stops];
  return `${can.length === 0 ? "Nothing on the line yet reaches this day." : `It can still hold: ${can.join("; ")}.`} More fights may turn up by then.`;
}

/** The chart: the act's line, its stations, today's ways, the days ahead and the boss, the key. */
export function Chart(props: { readonly model: Model; readonly box: DesignBox; readonly top: number; readonly berthed?: BerthSet | undefined }) {
  const M = props.box.form === "phone" ? PHONE_CHART : DESK_CHART;
  const m = props.model;
  const o = pageObs(m)?.inner;
  if (o === undefined) return null;
  const layer = layerOf(m);
  const act = o.run.act;
  const days = game.content.economy.daysPerAct;
  const today = Math.min(o.run.day, days);
  const t = todayOf(o, layer, m.legal);
  const ahead = layer.ahead?.days ?? [];
  const bossDay = ahead.find((d) => d.kind === "boss");
  const boss = bossCase(act, bossDay?.name ?? null);
  const bossName = bossDay?.name ?? boss?.name ?? "";
  const fixed = ahead.filter((d) => d.kind !== "boss");
  const open = daysAhead(o);
  // A fixed day's fight that is also one of today's ways is drawn on its day as its last day, not as a second fight.
  const openToday = new Set(t.open.flatMap((w) => (w.action.t === "follow" ? [w.place.name] : [])));
  const runOn = t.open.length === 1;
  // The key says each sign on the chart now: the stops passed, today's and the fixed days', and the trouble marks.
  const signs = new Set<GlyphName>([...layer.passed.map((p) => p.glyph), ...t.open.map((w) => w.place.glyph), ...fixed.map((d) => glyphOfDay(d.kind)), ...open.flatMap(waysGlyphs)]);
  const marks = new Set<Trouble>([...layer.passed, ...t.open.map((w) => w.place)].flatMap((p) => (p.trouble === null ? [] : [p.trouble])));
  for (const c of [...fixed.map((d) => caseNamed(act, d.name)), boss]) {
    const tr = troubleOfCase(c);
    if (tr !== null) marks.add(tr);
  }
  const keyed = [...(["hit", "elite", "water", "shed", "shop", "on"] as const).filter((g) => signs.has(g)), ...(["ahead", "alongside", "aboard"] as const).filter((g) => marks.has(g))];
  // On a phone today's ways and a Berth's cards stand in a column at the right (phone/chart.tsx `PhoneWays`).
  const column = M.ways === "column";
  const plan = chartPlan(props.box.size, { ...(column ? { right: phoneChartRight() } : {}), days, today, lanes: t.open.length + t.shut.length, shut: t.shut.length, runOn, named: [...fixed.map((d) => d.day), ...open.filter((w) => waysGlyphs(w).length > 0).map((w) => w.day)].sort((a, b) => a - b), keyRows: keyed.length + (t.shut.length > 0 ? 1 : 0), top: props.top, bottom: column ? 0 : t.berth.length > 0 ? berthLayout(t.berth.length).h : props.berthed === undefined ? 0 : BERTH_SET_H }, M);
  const st = (d: number): Point => plan.stations[d - 1]!;
  const stretchTo = Math.min(today + 1, days);
  const soot = plan.stations.slice(0, today);
  const aheadLine = plan.stations.slice(stretchTo - 1);
  const passedOf = (d: number): Stop | undefined => layer.passed[d - 1];
  const smudges = [plan.key.x + plan.key.w + 40, plan.paper.x + plan.paper.w * 0.62];
  // A day ahead's name, or its signs, beside its station on a phone: drawn inside the station's press (`Station`).
  const phoneAside = (d: number): { readonly box: Rect; readonly node: ReactNode } | undefined => {
    const l = plan.labels.find((x) => x.day === d);
    if (l === undefined) return undefined;
    const fix = fixed.find((x) => x.day === d);
    const ways = open.find((w) => w.day === d);
    if (fix === undefined && ways === undefined) return undefined;
    const tr = fix === undefined ? null : troubleOfCase(caseNamed(act, fix.name));
    const node =
      fix === undefined ? (
        <span data-day-ways={String(d)} style={{ display: "inline-flex", alignItems: "center", gap: 4, color: INK, ...SLIP }}>
          {waysGlyphs(ways!).map((g) => (
            <Glyph key={g} name={g} size={18} />
          ))}
        </span>
      ) : (
        <span data-day-name={String(d)} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: INK, fontFamily: "var(--font-body)", fontSize: 13, whiteSpace: "nowrap" }}>
          {tr !== null && <TroubleMark trouble={tr} size={16} />}
          <span style={SLIP}>{openToday.has(fix.name) ? `${LAST_DAY} ${fix.name}` : fix.name}</span>
        </span>
      );
    return { box: l.box, node };
  };
  const land = countryOf(plan.paper);
  return (
    <div data-region="chart" style={{ position: "absolute", inset: 0 }}>
      <svg aria-hidden="true" width={props.box.size.w} height={props.box.size.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {/* The cab wall, the sheet pinned up on it edged in the Devil's raspberry, and the country he charts in washes. */}
        <rect x={0} y={BAR_H} width={props.box.size.w} height={Math.max(0, props.box.size.h - BAR_H)} fill={CAB_WALL} />
        <rect x={plan.paper.x - 6} y={plan.paper.y - 5} width={plan.paper.w + 12} height={plan.paper.h + 10} rx={8} fill="none" stroke={DEVIL} strokeWidth={2} />
        <rect x={plan.paper.x} y={plan.paper.y} width={plan.paper.w} height={plan.paper.h} rx={6} fill={PAPER} stroke={INK} strokeWidth={2} />
        <polygon points={land.range} fill={RANGE(act)} fillOpacity={0.42} />
        <polygon points={land.ground} fill={GROUND(act)} fillOpacity={0.9} />
        <polyline points={land.creek} fill="none" stroke={CREEK} strokeWidth={CREEK_W} strokeLinecap="round" strokeLinejoin="round" />
        {/* Clinker's soot smudges, where his thumb held the sheet. */}
        {smudges.map((x, i) => (
          <ellipse key={i} cx={x} cy={plan.paper.y + plan.paper.h * (i === 0 ? 0.93 : 0.08)} rx={22} ry={12} fill={SOOT} opacity={0.12} />
        ))}
        <Brand x={plan.title.x + M.title.brand.x} y={plan.title.y + M.title.brand.y} />
        {/* The line ahead, in ink, its ties drawn small. */}
        <polyline points={aheadLine.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={INK} strokeWidth={10} strokeDasharray="2 7" opacity={0.7} />
        <polyline points={aheadLine.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={INK} strokeWidth={3} />
        {/* The way taken, blacked with soot. */}
        {soot.length > 1 && <polyline points={soot.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke={SOOT} strokeWidth={9} strokeLinecap="round" />}
        {/* Today's ways: each open siding lit, each shut one washed out with the Devil's disc past its switch. */}
        {today < days &&
          plan.lanes.map((l, i) => {
            const shut = i >= t.open.length;
            const ps = sidingPoints(st(today), st(stretchTo), plan.v, l.offset);
            // The Devil's disc stands just past the switch of a way shut, on its first stretch (the plan's, kept clear).
            const disc = plan.discs[i - t.open.length];
            return shut ? (
              <g key={i}>
                <polyline points={pointsOf(ps)} fill="none" stroke={SHUT} strokeWidth={4} strokeDasharray="8 6" strokeLinejoin="round" />
                {disc !== undefined && <circle data-shut-disc="" cx={disc.x} cy={disc.y} r={DISC_R} fill={DEVIL} />}
              </g>
            ) : (
              <g key={i}>
                <polyline points={pointsOf(ps)} fill="none" stroke={LAMP} strokeWidth={12} opacity={0.75} strokeLinejoin="round" />
                <polyline points={pointsOf(ps)} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              </g>
            );
          })}
      </svg>

      {/* The act's name, printed under the Devil's brand. */}
      <span className="display" style={{ position: "absolute", left: plan.title.x + M.title.name.x, top: plan.title.y + M.title.name.y, color: INK, fontSize: "var(--fs-md)", whiteSpace: "nowrap", ...SLIP }}>
        {game.content.acts[act - 1]?.name ?? ""}
      </span>

      {/* The boss, drawn whole at the end of the line, by its name. */}
      {boss !== undefined && (
        <Marked tip={{ title: bossName, line: `Waits at the end of the line, on day ${days}.` }} label={bossName} attrs={{ "data-boss": boss.id }} style={{ ...at(plan.boss), alignItems: "flex-end" }}>
          <Art artKey={`char/${boss.enemies[0]?.enemy ?? "devil"}/idle`} w={Math.round(plan.boss.w)} h={Math.round(plan.boss.h)} fit="contain" alt={bossName} />
        </Marked>
      )}
      <span className="display" data-day-name={String(days)} style={{ position: "absolute", ...at(plan.bossLabel), display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6, color: INK, fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}>
        {boss !== undefined && troubleOfCase(boss) !== null && <TroubleMark trouble={troubleOfCase(boss)!} />}
        <span style={SLIP}>{bossName}</span>
      </span>

      {/* The stations: the days passed, today, the days ahead. */}
      {plan.stations.map((p, i) => {
        const d = i + 1;
        const name = stationName(act, d);
        const where = `Day ${d}${name === null ? "" : `, ${name}`}`;
        if (d < today) {
          const s = passedOf(d);
          return <Station key={d} at={p} day={d} hit={M.hit} state="passed" glyph={s?.glyph ?? "passed"} tip={{ title: where, line: s === undefined || s.name === "" ? "Passed." : `${s.name}. ${s.tip.line}` }} />;
        }
        if (d === today) return <Station key={d} at={p} day={d} hit={M.hit} state="today" glyph={null} tip={{ title: `${where}: you are here`, line: "Daisy is here. Pick a way on." }} />;
        const fix = ahead.find((x) => x.day === d);
        const glyph = fix === undefined ? null : glyphOfDay(fix.kind);
        const ways = open.find((w) => w.day === d);
        const already = fix !== undefined && openToday.has(fix.name) ? " It is one of today's ways: this is its last day." : "";
        const line = fix === undefined ? (ways === undefined ? "More fights may turn up by then." : waysLine(ways)) : fix.kind === "boss" ? `${fix.name} waits here.` : fix.kind === "midpoint" ? `${fix.name}: it must be fought by this day.${already}` : fix.kind === "harder" ? `${fix.name}, ${W.eliteLead}: it must be fought by this day.${already}` : `${fix.name} comes on this day.`;
        return <Station key={d} at={p} day={d} hit={M.hit} state="ahead" glyph={glyph} tip={{ title: where, line }} aside={column ? phoneAside(d) : undefined} />;
      })}

      {/* The fixed days ahead by name, each clear of its station (on a phone, drawn as its station's own, above). */}
      {!column && plan.labels.map((l) => {
        const fix = fixed.find((x) => x.day === l.day);
        const ways = open.find((w) => w.day === l.day);
        if (fix === undefined && ways !== undefined)
          return (
            <Marked key={l.day} tip={{ title: `Day ${l.day}`, line: waysLine(ways) }} label={`Day ${l.day}`} attrs={{ "data-day-ways": String(l.day) }} style={{ ...at(l.box), justifyContent: "flex-end", color: INK }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, ...SLIP }}>
                {waysGlyphs(ways).map((g) => (
                  <Glyph key={g} name={g} size={18} />
                ))}
              </span>
            </Marked>
          );
        if (fix === undefined) return null;
        const tr = troubleOfCase(caseNamed(act, fix.name));
        return (
          <span key={l.day} data-day-name={String(l.day)} style={{ position: "absolute", ...at(l.box), display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6, color: INK, fontFamily: "var(--font-body)", fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>
            {tr !== null && <TroubleMark trouble={tr} size={16} />}
            <span style={SLIP}>{openToday.has(fix.name) ? `${LAST_DAY} ${fix.name}` : fix.name}</span>
          </span>
        );
      })}

      {/* Where she is: the engine on her station, in a lamp's glow. */}
      <Marked tip={{ title: "Your engine", line: "Where you are on the line." }} label="Your engine" attrs={{ "data-here": String(today) }} style={{ ...at(plan.engine), filter: "drop-shadow(0 0 6px var(--game-lamp, var(--focus)))" }}>
        <Art artKey="char/engine/idle" w={M.engine.w} h={M.engine.h} fit="contain" alt="" />
      </Marked>

      {/* Today's ways: each open one a control, each shut one washed out (on a phone, in the column at the right). */}
      {column && (
        <PhoneWays
          size={props.box.size}
          top={props.top}
          open={t.open.map((w) => ({ key: w.key, tip: w.place.tip, glyph: w.place.glyph, kind: w.place.kind, label: wayLabel(o, w, w.action, true) }))}
          shut={t.shut}
          berth={t.berth}
          berthed={props.berthed}
          o={o}
        />
      )}
      {!column && t.open.map((w, i) => {
        const lane = plan.lanes[i];
        return lane === undefined ? null : <WaySign key={w.key} o={o} way={w} lane={lane} action={w.action} />;
      })}
      {!column && t.shut.map((s, i) => {
        const lane = plan.lanes[t.open.length + i];
        return lane === undefined ? null : <ShutSign key={i} lane={lane} glyphs={s.glyphs} tip={s.tip} name={s.name} />;
      })}

      {/* The key, in the story's words, for the signs on the chart now: drawn open on a desk, folded into a chip on a phone. */}
      {keyed.length + t.shut.length > 0 &&
        (M.keyChip === null ? (
        <div data-region="chart-key" style={{ position: "absolute", ...at(plan.key), ...KEY_LOOK }}>
          {keyed.map((g) => (
            <span key={g} style={{ display: "flex", alignItems: "center", gap: 8, height: KEY_ROW - 2 }}>
              <span style={{ display: "inline-flex", ...(g === "ahead" || g === "alongside" || g === "aboard" ? { color: DEVIL } : {}) }}>
                <Glyph name={g} size={18} />
              </span>
              <span>{KEY_WORDS[g]}</span>
            </span>
          ))}
          {/* The Devil's disc on a way shut (T7 r1 p1, first-timer 12: the dot had no line in the key). */}
          {t.shut.length > 0 && (
            <span data-key-shut="" style={{ display: "flex", alignItems: "center", gap: 8, height: KEY_ROW - 2 }}>
              <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true">
                <circle cx={9} cy={9} r={DISC_R} fill={DEVIL} />
              </svg>
              <span>{SHUT_KEY}</span>
            </span>
          )}
        </div>
        ) : (
          <PhoneKey r={plan.key} rows={keyed.length + (t.shut.length > 0 ? 1 : 0)} rowH={M.keyRow} style={KEY_LOOK}>
          {keyed.map((g) => (
            <span key={g} style={{ display: "flex", alignItems: "center", gap: 8, height: KEY_ROW - 2 }}>
              <span style={{ display: "inline-flex", ...(g === "ahead" || g === "alongside" || g === "aboard" ? { color: DEVIL } : {}) }}>
                <Glyph name={g} size={18} />
              </span>
              <span>{KEY_WORDS[g]}</span>
            </span>
          ))}
          {/* The Devil's disc on a way shut (T7 r1 p1, first-timer 12: the dot had no line in the key). */}
          {t.shut.length > 0 && (
            <span data-key-shut="" style={{ display: "flex", alignItems: "center", gap: 8, height: KEY_ROW - 2 }}>
              <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true">
                <circle cx={9} cy={9} r={DISC_R} fill={DEVIL} />
              </svg>
              <span>{SHUT_KEY}</span>
            </span>
          )}
          </PhoneKey>
        ))}

      {column ? null : t.berth.length > 0 ? <BerthRow berth={t.berth} o={o} /> : props.berthed !== undefined && <BerthDone set={props.berthed} o={o} />}
    </div>
  );
}

// ---- a Berth's card ----------------------------------------------------------------------------------------------------

/** A Berth's offer: the action's key, its fitting, the flatcar the fitting holds and the card of the deck it would take. */
export type BerthItem = { readonly key: string; readonly fitting: string; readonly flatcar: number; readonly card: number };

/**
 * The face a Berth's cards are drawn at: the hand's, which holds every card's words with its title whole
 * (test/faces.test.tsx; a smaller face cuts the picture to nothing or the words). The row is one row at that size,
 * which scrolls sideways where the page is too narrow for every card offered, so the face never changes with the
 * window. Regression (early slice, verifier r3, its blocker): drawn at 72 by 100, Armour Plate's name read "ARMC
 * PLATE" and its words stopped at "4 BLOCK for each car a".
 */
export const BERTH_FACE = { w: SLOT.w, h: SLOT.h } as const;
const BERTH_GAP = 8;
/** The Berth's heading row: its fitting's picture and what it asks. */
const BERTH_HEAD = 40;
/** A Berth's card set, said in the row's place: its height. */
export const BERTH_SET_H = BERTH_HEAD + 16;
/** The cards a row shows whole at the narrowest page, inside the paper's insets: past it the row scrolls. */
const BERTH_PER = Math.floor((NARROW.w - 2 * PAD + BERTH_GAP) / (BERTH_FACE.w + BERTH_GAP));
/** Room under a row that may scroll, for a scrollbar the browser draws beside its body. */
const SCROLLBAR = 14;

/** A Berth's row for `n` cards: whether it may scroll, and the height it takes off the bottom of the page. */
export function berthLayout(n: number): { readonly scrolls: boolean; readonly h: number } {
  const scrolls = n > BERTH_PER;
  return { scrolls, h: n === 0 ? 0 : BERTH_HEAD + 6 + BERTH_FACE.h + (scrolls ? SCROLLBAR : 0) + 16 };
}

/** The Berth's fitting as the run holds it: its name and its words (the fitting's own), else its key's. */
export function fittingOf(o: Observation, fitting: string): { readonly name: string; readonly text: string } {
  return o.run.relics.find((r) => r.relic === fitting) ?? { name: cap(RELIC), text: "" };
}

/** A Berth's heading: its fitting's picture and what it asks, the fitting's words behind a hover. */
export function BerthHead(props: { readonly fitting: string; readonly title: string; readonly line: string; readonly children: ReactNode }) {
  const tip = useTip({ title: props.title, line: props.line });
  return (
    <span {...tip} data-region="berth-head" className="display" style={{ display: "inline-flex", alignItems: "center", gap: 10, height: BERTH_HEAD, fontSize: "var(--fs-lg)", whiteSpace: "nowrap" }}>
      <span style={{ width: 36, height: 36, flex: "none", borderRadius: "50%", overflow: "hidden", border: "var(--stroke-hair) solid var(--line)" }}>
        <Art artKey={`relic/${props.fitting}`} w={36} h={36} fit="cover" alt="" />
      </span>
      {props.children}
    </span>
  );
}

/**
 * A Berth fitting's choice (the train's act between fights): its heading, the fitting's picture and the flatcar it
 * asks a card for, and each card of the deck it can take, whole, the control that berths it. Drawn under the chart, or
 * under a reward, so every card offered is in reach at once. Regression (early slice, verifier r3 finding 4): a bed's
 * glyph and three small tiles said nothing of what the row was for.
 */
export function BerthRow(props: { readonly berth: readonly BerthItem[]; readonly o: Observation; readonly style?: CSSProperties }) {
  const lay = berthLayout(props.berth.length);
  const first = props.berth[0]!;
  const fitting = fittingOf(props.o, first.fitting);
  return (
    <div data-region="berth" style={{ position: "absolute", left: PAD, right: PAD, bottom: 8, height: lay.h - 8, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, ...props.style }}>
      <BerthHead fitting={first.fitting} title={fitting.name} line={fitting.text}>
        <span>Pick a card for flatcar {first.flatcar}</span>
      </BerthHead>
      <div data-zone="berth" className="row" style={{ alignSelf: "stretch", gap: BERTH_GAP, flexWrap: "nowrap", justifyContent: lay.scrolls ? "flex-start" : "center", ...(lay.scrolls ? { overflowX: "auto", overflowY: "hidden", paddingBottom: SCROLLBAR } : {}) }}>
        {props.berth.map((b) => {
          const c = props.o.run.deck.find((x) => (x.uid as unknown as number) === b.card);
          const name = c?.name ?? "this card";
          return (
            <BerthCard key={b.key} actionKey={b.key} tip={{ title: `Put ${name} on flatcar ${b.flatcar}`, line: `It rides there in every fight from now on, coupled free from the first turn.` }}>
              {c !== undefined && <Card face={faceOf(c)} w={BERTH_FACE.w} h={BERTH_FACE.h} zone="berth" kindWord={false} />}
            </BerthCard>
          );
        })}
      </div>
    </div>
  );
}

export function BerthCard(props: { readonly actionKey: string; readonly tip: TipWords; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-way": "berth" }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
      {props.children}
    </ActionButton>
  );
}

/** A Berth's card just set, said in the row's place until the next step: the fitting's picture, the card and its flatcar. */
export function BerthDone(props: { readonly set: BerthSet; readonly o: Observation }) {
  const fitting = Object.entries(BERTHS).find(([, n]) => n === props.set.flatcar)?.[0] ?? "";
  const f = fittingOf(props.o, fitting);
  return (
    <div data-region="berth-set" style={{ position: "absolute", left: PAD, right: PAD, bottom: 8, height: BERTH_SET_H - 8, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <BerthHead fitting={fitting} title={`${f.name}: ${props.set.name}`} line={f.text}>
        <span>
          {props.set.name} rides on flatcar {props.set.flatcar}
        </span>
      </BerthHead>
    </div>
  );
}

// ---- the run page ----------------------------------------------------------------------------------------------------

/** The run page: the bar, and the Devil's chart of the act's line under it. */
export function RunPage(props: Props) {
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      <Chart model={props.model} box={props.box} top={props.box.form === "phone" ? PHONE_BAR_H : BAR_H} berthed={props.model.berthed} />
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}
