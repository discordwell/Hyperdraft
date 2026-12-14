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
import { ThingHeld } from "../../../packages/shell/src/ui/Offer.tsx";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { BarItem, RunBar } from "../../../packages/shell/src/ui/RunBar.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { story } from "../bible/story.ts";
import { game } from "../content/index.ts";
import type { CaseData, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { GlyphName, Model, Shape, Stop, StopKind } from "./shape.tsx";
import { CONTROL, FIG, VALUE, faceOf, pageObs } from "./shape.tsx";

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

/** The game's words for its money and its relics: scrip and fittings. */
const MONEY = W.money ?? "gold";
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

/** A fight's stop: its name, its trouble mark and its pay, marked hard where it is the act's harder fight. */
function fightStop(act: number, day: number, name: string, hard: boolean, trouble: Trouble | null, pays: string | null): Stop {
  const mark = hard ? `, ${W.eliteLead}` : "";
  const where = trouble === null ? "" : ` ${cap(KEY_WORDS[trouble] ?? trouble)}.`;
  return stop({ kind: hard ? "hard" : "fight", act, day, name, trouble, pays, tip: { title: `${name}${mark}${pays === null ? "" : `: ${pays}`}`, line: `${hard ? "A harder fight." : "A fight."}${where}` } });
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
      return fightStop(act, day, name, lead?.harder === true || c?.tier === "elite", troubleOfCase(c), lead === undefined || lead.reward === "" ? null : lead.reward);
    }
    case "offDuty":
      if (a.what === "rest") {
        const heal = board?.restHeals ?? 0;
        return stop({ kind: "water", act, day, name: W.dayOffName.rest, trouble: null, pays: null, tip: { title: `${W.dayOffName.rest}: heal ${heal}`, line: "Clinker swings the spout across, and Daisy gets a long drink." } });
      }
      if (a.what === "study") return stop({ kind: "shed", act, day, name: W.dayOffName.study, trouble: null, pays: null, tip: { title: W.dayOffName.study, line: "Work one card of your deck up a tier." } });
      return stop({ kind: "shop", act, day, name: W.dayOffName.fence, trouble: null, pays: null, tip: { title: W.dayOffName.fence, line: "The Cash Cow's handcar runs alongside: cards, fittings, and a card taken off your hands." } });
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
  return (
    <RunBar
      style={{ position: "absolute", left: 0, top: 0, right: 0, height: BAR_H, zIndex: BAR_LAYER }}
      left={
        <>
          <BarItem glyph="gold" n={o.run.gold} valueOf={VALUE.gold} label={`${cap(MONEY)} ${o.run.gold}`} tip={{ title: `${o.run.gold} ${MONEY}`, line: "The Devil's own paper money, spent at the shop." }} />
          <BarItem glyph="health" n={`${hp}/${o.run.maxHp}`} valueOf={valueField.hp(FIG.hero)} label={`Health ${hp} of ${o.run.maxHp}`} tip={{ title: `Health ${hp} of ${o.run.maxHp}`, line: "Daisy's health. At 0 the run is over." }} />
        </>
      }
      right={
        <>
          <BarItem glyph="deck" n={o.run.deck.length} valueOf={VALUE.deck} label={`Deck ${o.run.deck.length}`} control={CONTROL.deck} onClick={() => props.send({ kind: "drawer", open: "deck" })} tip={{ title: `Your deck, ${o.run.deck.length} cards`, line: "Every card you own. Each one can be played or laid on a flatcar." }} />
          {o.run.relics.map((r) => (
            <ThingHeld key={r.relic} thing={{ picture: `relic/${r.relic}`, name: r.name, text: r.text }} size={FITTING} />
          ))}
        </>
      }
      variant={o.run.tuning?.name ?? null}
    />
  );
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
  readonly days: number;
  readonly today: number;
  /** Today's sidings, open ways then shut ones, in reading order. */
  readonly lanes: number;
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
const signBox = (at: Point, side: "right" | "left"): Rect => ({ x: side === "right" ? at.x - DISC / 2 : at.x - DISC / 2 - GAP - LABEL_W, y: at.y - DISC / 2, w: DISC + GAP + LABEL_W, h: DISC });

/**
 * The design boxes the shell draws a page in run from 1024 by 768 to 1440 by 900 (shell layout/screens.ts `NARROW`,
 * `WIDE`): its corners and middle. The sidings' spacing, shift and sides are chosen once over these, from the input alone,
 * so a sign moves only as far as the window does (screen.resize-sweep: chosen again at each size, a sign jumped 173 px
 * across its station between two frames of a drag, when a nearer size picked another shift or side).
 */
const BOXES: readonly { readonly w: number; readonly h: number }[] = [1024, 1128, 1232, 1280, 1336, 1440].flatMap((w) => [768, 834, 900].map((h) => ({ w, h })));
/** Room kept round each sign when the sidings are chosen, so a choice clear at every box of `BOXES` is clear between them. */
const SIGN_ROOM = 4;

/** The chart's line and fixed parts at one size: everything but today's sidings. */
type Frame = Omit<ChartPlan, "lanes"> & { readonly mid: Point; readonly fixed: readonly Rect[]; readonly inner: Rect };

function frameOf(size: { readonly w: number; readonly h: number }, input: ChartInput): Frame {
  const paper: Rect = { x: PAD, y: input.top + PAD / 2, w: size.w - 2 * PAD, h: size.h - input.top - input.bottom - PAD };
  const n = Math.max(2, input.days);
  const today = Math.max(1, Math.min(n, input.today));
  const stretch = Math.min(today, n - 1);
  const A: Point = { x: paper.x + 0.84 * paper.w, y: paper.y + 0.84 * paper.h };
  const B: Point = { x: paper.x + 0.32 * paper.w, y: paper.y + 0.24 * paper.h };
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
  const bossLabel: Rect = { x: boss.x, y: boss.y + boss.h + 4, w: boss.w, h: LABEL_H };
  const keyH = input.keyRows * KEY_ROW + 12;
  const key: Rect = { x: paper.x + 12, y: paper.y + paper.h - 12 - keyH, w: KEY_W, h: keyH };
  const title: Rect = { x: paper.x + paper.w - 12 - 220, y: paper.y + 12, w: 220, h: 64 };
  const labels = input.named.filter((d) => d > today && d < n).map((d) => {
    const s = stations[d - 1]!;
    return { day: d, box: { x: s.x - STATION / 2 - 8 - LABEL_W, y: s.y + 4, w: LABEL_W, h: LABEL_H } };
  });
  // The engine stands where she is: just behind today's station, lifted off the line to the side the sidings leave
  // free, so it covers no station and no mark.
  const engine = around(add(add(from, u, -(ENGINE.w / 2 + STATION / 2 + 6)), v, ENGINE.h / 2 + 14), ENGINE.w, ENGINE.h);

  // The key's words ("Hard fight" among them) stand clear of every sign's column by two signs' height, so no plain way
  // reads as marked hard by the words under it (screen.harder-way reads what a way's column draws).
  const keyZone: Rect = { x: key.x, y: key.y - 2 * DISC - 8, w: key.w, h: key.h + 2 * DISC + 8 };
  const fixed: Rect[] = [...stations.map((s) => around(s, STATION + 8, STATION + 8)), ...labels.map((l) => l.box), boss, bossLabel, keyZone, title, engine];
  const inner: Rect = { x: paper.x + 6, y: paper.y + 6, w: paper.w - 12, h: paper.h - 12 };
  return { paper, stations, labels, boss, bossLabel, key, engine, title, u, v, mid, fixed, inner };
}

/** Today's sidings at one size, by the choice made for every size: each lane's offset off the line and the side of its label. */
function lanesAt(f: Frame, offsets: readonly number[], sides: readonly ("right" | "left")[]): Lane[] {
  return offsets.map((offset, i) => {
    const at = add(f.mid, f.v, offset);
    const side = sides[i]!;
    return { at, side, box: signBox(at, side), offset };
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

type Sidings = { readonly offsets: readonly number[]; readonly sides: readonly ("right" | "left")[] };
const popcount = (m: number): number => (m === 0 ? 0 : (m & 1) + popcount(m >> 1));
const CHOSEN = new Map<string, Sidings>();

/**
 * Today's sidings for an input, chosen over every design box at once (`BOXES`): the widest spacing and the least shift
 * that keeps every sign clear at all of them, each label on the side its offset prefers unless that side leaves the
 * paper at some box and the other does not. Pure, and the same at every size of the window.
 */
function sidingsOf(input: ChartInput): Sidings {
  const memo = JSON.stringify(input);
  const had = CHOSEN.get(memo);
  if (had !== undefined) return had;
  const frames = BOXES.map((b) => frameOf(b, input));
  const k = input.lanes;
  const offsetsOf = (spacing: number, shift: number): number[] =>
    Array.from({ length: k }, (_, i) => (input.runOn ? -i * spacing : ((k - 1) / 2 - i) * spacing) + (input.runOn && i === 0 ? 0 : shift));
  // Each label on the side its offset prefers; then, where that is not clear everywhere, each lane's label turned in
  // turn, then every turn of them, until the sidings stand clear at every box.
  const preferred = (offsets: readonly number[]): ("right" | "left")[] => offsets.map((offset) => (offset >= 0 ? "right" : "left"));
  const turned = (sides: readonly ("right" | "left")[], mask: number): ("right" | "left")[] => sides.map((x, i) => ((mask >> i) & 1 ? (x === "right" ? "left" : "right") : x));
  const masks = Array.from({ length: 1 << k }, (_, m) => m).sort((a, b) => popcount(a) - popcount(b) || a - b);
  let best: { s: Sidings; cost: number; rank: number } | null = null;
  search: for (const spacing of [104, 92, 80, 70, 62, 56, 50, 116, 128]) {
    for (const step of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 10, -10, 12, -12, 14, -14, 16, -16]) {
      const offsets = offsetsOf(spacing, step * 10);
      for (const mask of masks) {
        const sides = turned(preferred(offsets), mask);
        const c = frames.reduce((sum, f) => sum + costAt(f, lanesAt(f, offsets, sides)), 0);
        const rank = Math.abs(step) / 2 + (104 - spacing) / 6 + popcount(mask);
        if (best === null || c < best.cost || (c === best.cost && rank < best.rank)) best = { s: { offsets, sides }, cost: c, rank };
        if (c === 0) break search;
      }
    }
  }
  const s = best?.s ?? { offsets: [], sides: [] };
  CHOSEN.set(memo, s);
  return s;
}

/**
 * Where everything on the chart stands, in design px of the page (pure: the same size and input give the same plan).
 * Today's stretch of line is three times as long as any other, so its sidings have room; each sign stands clear of
 * every station, label, the boss, the key and every other sign where the paper has room for it, at every design box.
 */
export function chartPlan(size: { readonly w: number; readonly h: number }, input: ChartInput): ChartPlan {
  const f = frameOf(size, input);
  const { offsets, sides } = sidingsOf(input);
  const { paper, stations, labels, boss, bossLabel, key, engine, title, u, v } = f;
  return { paper, stations, lanes: lanesAt(f, offsets, sides), labels, boss, bossLabel, key, engine, title, u, v };
}

// ---- the chart, drawn ------------------------------------------------------------------------------------------------

const INK = "var(--game-chart-ink, var(--on-paper))";
const PAPER = "var(--game-chart-paper, var(--paper))";
const SOOT = "var(--game-soot, var(--ink))";
const LAMP = "var(--game-lamp, var(--focus))";
const SHUT = "var(--game-shut, var(--line))";
const DEVIL = "var(--game-devil, var(--hot))";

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
function Station(props: { readonly at: Point; readonly day: number; readonly state: "passed" | "today" | "ahead"; readonly glyph: GlyphName | null; readonly tip: TipWords }) {
  const fill = props.state === "passed" ? SOOT : props.state === "today" ? LAMP : PAPER;
  const ink = props.state === "passed" ? PAPER : INK;
  return (
    <Marked tip={props.tip} label={props.tip.title} attrs={{ "data-station": String(props.day), "data-station-state": props.state }} style={{ ...at(around(props.at, STATION, STATION)), borderRadius: "50%", background: fill, color: ink, boxShadow: `0 0 0 3px ${INK}` }}>
      {props.glyph !== null && <Glyph name={props.glyph} size={20} />}
    </Marked>
  );
}

/** A trouble mark: where a fight's trouble comes from, by its sign. */
function TroubleMark(props: { readonly trouble: Trouble; readonly size?: number }) {
  const word = KEY_WORDS[props.trouble] ?? props.trouble;
  return <Glyph name={props.trouble} size={props.size ?? 18} title={word} />;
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
          <Glyph name="gold" size={16} title={cap(MONEY)} />
          <span>{pay.gold}</span>
        </>
      )}
    </span>
  );
}

/** A way open today: its sign on its siding, the control that takes it. */
function WaySign(props: { readonly o: Observation; readonly way: { readonly key: string; readonly place: Stop }; readonly lane: Lane; readonly action: Action }) {
  const s = props.way.place;
  const tip = useTip(s.tip);
  const right = props.lane.side === "right";
  const heal = props.o.screen.view === "board" ? props.o.screen.restHeals : 0;
  const label: ReactNode =
    s.kind === "water" ? (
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
  readonly berth: readonly { readonly key: string; readonly place: Stop; readonly card: number }[];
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
    if (a.t === "mech") berth.push({ key: w.key, place: w.place, card: Number(/:(\d+)$/.exec(a.payload)?.[1] ?? 0) });
    else open.push({ key: w.key, place: w.place, action: a });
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
  const stops = w.stops > 0 ? [`a ${W.dayOff ?? "stop"} at the ${names[0]}, the ${names[1]} or the ${names[2]} (${w.stops} left this act)`] : [];
  const can = [...fights, ...stops];
  return `${can.length === 0 ? "Nothing on the line yet reaches this day." : `It can still hold: ${can.join("; ")}.`} More fights may turn up by then.`;
}

/** The chart: the act's line, its stations, today's ways, the days ahead and the boss, the key. */
export function Chart(props: { readonly model: Model; readonly box: DesignBox; readonly top: number }) {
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
  const runOn = t.open.length === 1;
  // The key says each sign on the chart now: the stops passed, today's and the fixed days', and the trouble marks.
  const signs = new Set<GlyphName>([...layer.passed.map((p) => p.glyph), ...t.open.map((w) => w.place.glyph), ...fixed.map((d) => glyphOfDay(d.kind)), ...open.flatMap(waysGlyphs)]);
  const marks = new Set<Trouble>([...layer.passed, ...t.open.map((w) => w.place)].flatMap((p) => (p.trouble === null ? [] : [p.trouble])));
  for (const c of [...fixed.map((d) => caseNamed(act, d.name)), boss]) {
    const tr = troubleOfCase(c);
    if (tr !== null) marks.add(tr);
  }
  const keyed = [...(["hit", "elite", "water", "shed", "shop", "on"] as const).filter((g) => signs.has(g)), ...(["ahead", "alongside", "aboard"] as const).filter((g) => marks.has(g))];
  const berthRows = t.berth.length === 0 ? 0 : berthRowsOf(props.box.size.w, t.berth.length);
  const plan = chartPlan(props.box.size, { days, today, lanes: t.open.length + t.shut.length, runOn, named: [...fixed.map((d) => d.day), ...open.filter((w) => waysGlyphs(w).length > 0).map((w) => w.day)].sort((a, b) => a - b), keyRows: keyed.length, top: props.top, bottom: berthRows === 0 ? 0 : berthRows * (BERTH.h + 8) + 44 });
  const st = (d: number): Point => plan.stations[d - 1]!;
  const stretchTo = Math.min(today + 1, days);
  const soot = plan.stations.slice(0, today);
  const aheadLine = plan.stations.slice(stretchTo - 1);
  const passedOf = (d: number): Stop | undefined => layer.passed[d - 1];
  const smudges = [plan.key.x + plan.key.w + 40, plan.paper.x + plan.paper.w * 0.62];
  return (
    <div data-region="chart" style={{ position: "absolute", inset: 0 }}>
      <svg aria-hidden="true" width={props.box.size.w} height={props.box.size.h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        <rect x={plan.paper.x} y={plan.paper.y} width={plan.paper.w} height={plan.paper.h} rx={6} fill={PAPER} stroke={INK} strokeWidth={2} />
        {/* Clinker's soot smudges, where his thumb held the sheet. */}
        {smudges.map((x, i) => (
          <ellipse key={i} cx={x} cy={plan.paper.y + plan.paper.h * (i === 0 ? 0.93 : 0.08)} rx={22} ry={12} fill={SOOT} opacity={0.12} />
        ))}
        <Brand x={plan.title.x + 34} y={plan.title.y + 42} />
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
            // The Devil's disc stands just past the switch of a way shut, on its first stretch.
            const disc = add(ps[0]!, { x: ps[1]!.x - ps[0]!.x, y: ps[1]!.y - ps[0]!.y }, 0.6);
            return shut ? (
              <g key={i}>
                <polyline points={pointsOf(ps)} fill="none" stroke={SHUT} strokeWidth={4} strokeDasharray="8 6" strokeLinejoin="round" />
                <circle cx={disc.x} cy={disc.y} r={7} fill={DEVIL} />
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
      <span className="display" style={{ position: "absolute", left: plan.title.x + 84, top: plan.title.y + 22, color: INK, fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}>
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
        <span>{bossName}</span>
      </span>

      {/* The stations: the days passed, today, the days ahead. */}
      {plan.stations.map((p, i) => {
        const d = i + 1;
        const name = stationName(act, d);
        const where = `Day ${d}${name === null ? "" : `, ${name}`}`;
        if (d < today) {
          const s = passedOf(d);
          return <Station key={d} at={p} day={d} state="passed" glyph={s?.glyph ?? "passed"} tip={{ title: where, line: s === undefined || s.name === "" ? "Passed." : `${s.name}. ${s.tip.line}` }} />;
        }
        if (d === today) return <Station key={d} at={p} day={d} state="today" glyph={null} tip={{ title: `${where}: today`, line: "Daisy is here. Pick a way on." }} />;
        const fix = ahead.find((x) => x.day === d);
        const glyph = fix === undefined ? null : glyphOfDay(fix.kind);
        const ways = open.find((w) => w.day === d);
        const line = fix === undefined ? (ways === undefined ? "More fights may turn up by then." : waysLine(ways)) : fix.kind === "boss" ? `${fix.name} waits here.` : fix.kind === "midpoint" ? `${fix.name}: it must be fought by this day.` : fix.kind === "harder" ? `${fix.name}, ${W.eliteLead}: it must be fought by this day.` : `${fix.name} comes on this day.`;
        return <Station key={d} at={p} day={d} state="ahead" glyph={glyph} tip={{ title: where, line }} />;
      })}

      {/* The fixed days ahead by name, each clear of its station. */}
      {plan.labels.map((l) => {
        const fix = fixed.find((x) => x.day === l.day);
        const ways = open.find((w) => w.day === l.day);
        if (fix === undefined && ways !== undefined)
          return (
            <Marked key={l.day} tip={{ title: `Day ${l.day}`, line: waysLine(ways) }} label={`Day ${l.day}`} attrs={{ "data-day-ways": String(l.day) }} style={{ ...at(l.box), justifyContent: "flex-end", gap: 4, color: INK }}>
              {waysGlyphs(ways).map((g) => (
                <Glyph key={g} name={g} size={18} />
              ))}
            </Marked>
          );
        if (fix === undefined) return null;
        const tr = troubleOfCase(caseNamed(act, fix.name));
        return (
          <span key={l.day} data-day-name={String(l.day)} style={{ position: "absolute", ...at(l.box), display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6, color: INK, fontFamily: "var(--font-body)", fontSize: "var(--fs-sm)", whiteSpace: "nowrap" }}>
            {tr !== null && <TroubleMark trouble={tr} size={16} />}
            <span>{fix.name}</span>
          </span>
        );
      })}

      {/* Where she is: the engine on her station, in a lamp's glow. */}
      <Marked tip={{ title: "Daisy's engine", line: "Where you are on the line." }} label="Daisy's engine" attrs={{ "data-here": String(today) }} style={{ ...at(plan.engine), filter: "drop-shadow(0 0 6px var(--game-lamp, var(--focus)))" }}>
        <Art artKey="char/engine/idle" w={ENGINE.w} h={ENGINE.h} fit="contain" alt="" />
      </Marked>

      {/* Today's ways: each open one a control, each shut one washed out. */}
      {t.open.map((w, i) => {
        const lane = plan.lanes[i];
        return lane === undefined ? null : <WaySign key={w.key} o={o} way={w} lane={lane} action={w.action} />;
      })}
      {t.shut.map((s, i) => {
        const lane = plan.lanes[t.open.length + i];
        return lane === undefined ? null : <ShutSign key={i} lane={lane} glyphs={s.glyphs} tip={s.tip} name={s.name} />;
      })}

      {/* The key, in the story's words, for the signs on the chart now. */}
      {keyed.length > 0 && (
        <div data-region="chart-key" style={{ position: "absolute", ...at(plan.key), display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, padding: "4px 10px", color: INK, border: `1px solid ${INK}`, borderRadius: 4, fontFamily: "var(--font-body)", fontSize: "var(--fs-sm)" }}>
          {keyed.map((g) => (
            <span key={g} style={{ display: "flex", alignItems: "center", gap: 8, height: KEY_ROW - 2 }}>
              <Glyph name={g} size={18} />
              <span>{KEY_WORDS[g]}</span>
            </span>
          ))}
        </div>
      )}

      {t.berth.length > 0 && <BerthRow box={props.box} berth={t.berth} o={o} />}
    </div>
  );
}

// ---- a Berth's card ----------------------------------------------------------------------------------------------------

const BERTH = { w: 72, h: 100 } as const;

/** How many rows a Berth's cards take at a page's width. */
function berthRowsOf(w: number, n: number): number {
  const per = Math.max(1, Math.floor((w - 2 * PAD - 60) / (BERTH.w + 8)));
  return Math.ceil(n / per);
}

/**
 * A Berth fitting's choice (the train's act between fights): each card of the deck it can take, the control that
 * berths it. Drawn under the chart, or under a reward, so every card offered is in reach at once.
 */
export function BerthRow(props: { readonly box: DesignBox; readonly berth: readonly { readonly key: string; readonly place: Stop; readonly card: number }[]; readonly o: Observation; readonly style?: CSSProperties }) {
  const rows = berthRowsOf(props.box.size.w, props.berth.length);
  const h = rows * (BERTH.h + 8) + 36;
  const tip = useTip({ title: "Berth", line: "Pick the card that rides this flatcar: it couples on free at the start of every fight." });
  return (
    <div data-region="berth" style={{ position: "absolute", left: PAD, right: PAD, bottom: 8, height: h, display: "flex", flexDirection: "column", gap: 6, ...props.style }}>
      <span {...tip} role="img" aria-label="Berth" style={{ display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start" }}>
        <Glyph name="berth" size={24} />
      </span>
      <div className="row" data-zone="berth" style={{ gap: 8, justifyContent: "center" }}>
        {props.berth.map((b) => {
          const c = props.o.run.deck.find((x) => (x.uid as unknown as number) === b.card);
          return (
            <BerthCard key={b.key} actionKey={b.key} tip={b.place.tip}>
              {c !== undefined && <Card face={faceOf(c)} w={BERTH.w} h={BERTH.h} zone="berth" kindWord={false} />}
            </BerthCard>
          );
        })}
      </div>
    </div>
  );
}

function BerthCard(props: { readonly actionKey: string; readonly tip: TipWords; readonly children: ReactNode }) {
  const tip = useTip(props.tip);
  return (
    <ActionButton actionKey={props.actionKey} tip={tip} attrs={{ "data-way": "berth" }} style={{ padding: 0, border: "none", background: "transparent", minHeight: 0, minWidth: 0, textTransform: "none" }}>
      {props.children}
    </ActionButton>
  );
}

// ---- the run page ----------------------------------------------------------------------------------------------------

/** The run page: the bar, and the Devil's chart of the act's line under it. */
export function RunPage(props: Props) {
  return (
    <div data-region="run" style={{ position: "absolute", inset: 0 }}>
      <Chart model={props.model} box={props.box} top={BAR_H} />
      <TrainBar model={props.model} send={props.send} />
    </div>
  );
}
