// The run on the Site's plan (LN21, LN22, LN23, B5.27; packet section 4): the run layer as `Views.layer` reads it, the
// act's map as the engine shows it (core run/map.ts `MapView`, the observation's `run.map`), with each stop's words in
// the game's own and what the route left behind marked on it; and the plan itself, the Site's own drawing of the floor
// off the guard post's wall, as the kept style draws it (art-runs/yard-beast/style/gloss/screens/4-the-run): slate-blue
// print on pale paper, rows 1 to 12 up the margin and columns A to G across the top, a room of each stop with the
// guards' grease-pencil mark of its kind, corridors tinted pale blue, the way taken in his chalk, the rooms open now under
// the lemon highlighter, the rooms he can no longer reach washed grey, his face pinned where he is, the course he plots
// in chalk dashes, and the key on an index card beside it.
//
// The plan is drawn here and not by the shell's RunMap, which draws every part in the skin's shared tokens (ask
// T7-plan-inks); it keeps RunMap's page contract: each stop is `data-stop` with its kind in `data-stop-kind` and its
// kind's word in its label and tooltip, each path `data-path`, each mark `data-stop-mark`, so `screen.map-shows-ahead`
// reads it as it reads RunMap. The sheet's print (its numbers, letters and title block) is a picture drawn in code, as
// the packet's plan is, so its lettering is the drawing's and not the page's words.
//
// 2026-12-10, beast LN22, the owner's golden rule: "you can see normal encounter, elite encounter, shop?, whatever your
// encounter types are. You can see that in advance and you can see the paths in advance so you can basically plot your
// way out through the act." Every stop ahead is drawn by the guards' grease-pencil mark of its kind (`mapGlyphs`), with
// its kind's word and what it holds and pays in its tooltip; only the Unknown room hides what it is, and its tooltip says
// what one may hold (T5 r4, first-timer M9: "all I entered were small fights").
// 2026-12-10, beast LN23, the owner: "This should look like an in-universe map of the SCP facility that you're plotting
// your course out on."
//
// On the cage (T7 round 10, the pages unit, 2026-12-15): ported from round 1 (beast-v0.5, d6710594b), which held no part
// of the pen. Two parts are new. The Rest room is one stop of one thing or another (LN125, core `StopDoes` either: he
// sleeps, or Ruth reads him a page), said as such ahead. His block between fights stands on an index card beside the
// plan (`BlockCard`; synthesis 5 and 12.3, LN171, LN181): each cell with its heads and its days as his chalk tally, the
// only place a day is drawn.
//
// On the three acts (the unit run, G2, 2026-12-17; story 6.1, 6.2): every content read goes through the game the run is
// on (acts.ts `gameAt`), so the sheet reads "SHEET n OF 3" and the act's place; Act 3's last stop is
// the front gate, drawn with the gate's mark and the page pinned beside it with a number where its name should be; and
// what waits at the gate stands there in a queue, one mark for each thing a hard room walked past let out. Every act
// pins its boss's page beside its last stop, its name and its drawing (the G2 fixer, 2026-12-17).

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import type { CaseDef, CaseId, EnemyDef, Game, LeadPay, Observation, StopKindDef } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, caseSlots, goldText, mulBps } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, RunLayer } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts, Point } from "../../../packages/shell/src/page.ts";
import { type Still, useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { art, look } from "./art.tsx";
import { WALK_PAST, behindCount, behindHisDoors, behindTip, lastCaseOf, leavingKinds, mapWithBehind, moreAhead, walksPast, walksPastLine } from "./behind.ts";
import { gameAt, studyCount } from "./acts.ts";
import type { BlockCell, GlyphName, Model, Place, Shape } from "./shape.tsx";
import { ART, VALUE } from "./shape.tsx";
import type { Lit } from "./lights-up.tsx";
import { LAMP, LAMPS_CSS, chalked, darkOver, lightIn } from "./lights-up.tsx";
import { Walked, useWalks, type Way } from "./plan-walk.tsx";
import { PALETTE, READ, useRead } from "./skin.tsx";
import { caseDataOf } from "../mechanics/cage/data.ts";
import { saysOf } from "../mechanics/cage/foes/index.ts";
import { isHardRoom, whoWaits } from "../mechanics/cage/hard-rooms.ts";
import { stills } from "./skin/site.tsx";
import { firstSentence } from "./plate-signs.ts";
import { useSaid } from "./phone/words.tsx";
import { foePage } from "./wiki.tsx";
import { Words } from "../../../packages/shell/src/ui/Words.tsx";

/** A stop of the run's plan with its pay as the core gives it (`LeadPay`: with the tier's range, where its gold is one). */
type PlanStop = Omit<MapStopFacts, "pays"> & { readonly pays?: LeadPay };
type Pays = LeadPay;

/** The glyphs of what a route left behind (packet section 4): his chalk arrow up the sheet, and the count where it waits. */
export const MARKS = { left: "left", waits: "waits" } as const satisfies Readonly<Record<"left" | "waits", GlyphName>>;

/** The guards' mark for a kind of stop, by what a stop of it does: a cross, a ringed cross, a question mark, a crate, bunks, Ruth's page, the hatch. */
function markOf(d: StopKindDef): GlyphName {
  switch (d.does.does) {
    case "fight":
      return d.hidden === true ? "unknown" : d.does.tier === "elite" ? "hard" : "fight";
    case "prize":
      return "stores";
    case "rest":
      return "rest";
    case "study":
      return "page";
    case "fence":
      return "shop";
    // No stop of the Beast's map is an event or a module's act (core `StopDoes` holds one since block world's benches,
    // 2026-12-19, the other since last-train's Pick-up): one would be drawn as a stop not yet known.
    case "event":
    case "mech":
      return "unknown";
    // A stop of one thing or another (LN125, core `StopDoes` either): drawn by the first thing it offers.
    case "either":
      return d.does.of[0] === "study" ? "page" : d.does.of[0] === "fence" ? "shop" : "rest";
  }
}

/**
 * The act whose last stop is the front gate, not a stair (story 6.1: "in Act 3 the front gate, and the page pinned there
 * has a number where its name should be"; 7.3, the boss row: *The Front Gate*).
 */
export const GATE_ACT = 3;

/**
 * Each kind of the plan drawn by its mark (packet section 4): the spine's rooms (the cold open, the middle room, the last
 * guard post) are fights, named on the plan; the stair is the boss, and in the gate's act (`act`) the front gate; a stop
 * hidden on purpose is the question mark.
 */
export function mapGlyphs(g: Game = game, act?: number): Readonly<Record<string, GlyphName>> {
  const kinds = g.content.map?.kinds ?? {};
  return { ...Object.fromEntries(Object.entries(kinds).map(([k, d]) => [k, markOf(d)] as const)), [LAST_STOP]: act === GATE_ACT ? "gate" : "boss", [UNKNOWN_STOP]: "unknown" };
}

/** A map's stops open now, each by the legal action that goes there. */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
/** A small number in words ("three"), as the plan says it; past ten, its digits. */
export const numberWord = (n: number): string => NUMBER_WORDS[n] ?? String(n);
const word = numberWord;
const list = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]!}`);

/**
 * What a stop pays, in the game's words: prize money, a trophy, a card (the core says "gold" and "a relic": asks
 * T4-money-words, T4-relic-words). Prize money a range rolls is said as the range, "5 to 7 prize money" (core
 * `goldText`; LN540): the fight draws its number as it closes. Regression (A5): the plan said the range's middle as if
 * it were the pay.
 */
function payWords(p: Pays | undefined): string[] {
  if (p === undefined) return [];
  return [...(p.relic ? ["a trophy"] : []), ...(p.card ? ["a card"] : []), ...(p.gold > 0 ? [`${goldText(p.goldRange ?? p.gold)} prize money`] : [])];
}

/**
 * What a won fight pays, said as over the cage's, which every fight's cells pay and no plan can put a number on. Regression
 * (a fresh player on Hard, 2026-12-22): the plan said 19 to 21 for a boss who paid 22, 5 to 7 for a Hard fight that paid
 * 16, and "a card" alone for a plain fight, whose cells pay too.
 */
const wonWords = (p: Pays | undefined): string => {
  if (p === undefined) return "";
  const own = list(payWords(p));
  return own === "" ? "what your cage pays" : `${own} on top of what your cage pays`;
};

/** How many things stand in a fight of a kind's rooms, those of `but` left out, fewest and most, by its cases' slots (a slot read only by a flag left out). */
function headsOf(g: Game, d: StopKindDef, but: readonly CaseId[] = []): { readonly least: number; readonly most: number } | null {
  if (d.does.does !== "fight" || d.does.cases === undefined) return null;
  const heads = d.does.cases.filter((id) => !but.includes(id)).flatMap((id) => {
    const c = g.content.cases[id];
    return c === undefined ? [] : [caseSlots(c).filter((s) => s.ifFlag === undefined).length];
  });
  return heads.length === 0 ? null : { least: Math.min(...heads), most: Math.max(...heads) };
}

/** What an Unknown room may hold, said before it is reached (M9): one hand for a prize, where the plan has such rooms, or a fight and how many things are in it; and when he finds out. */
export function unknownSays(g: Game = game): string {
  const hidden = Object.values(g.content.map?.kinds ?? {}).filter((d) => d.hidden === true);
  const oneHand = Object.values(g.content.map?.some ?? {}).flatMap((x) => x.rooms.flat());
  const sizes = hidden.flatMap((d) => {
    const h = headsOf(g, d, oneHand);
    return h === null ? [] : [h];
  });
  if (sizes.length === 0 || sizes.length < hidden.length) return "you find out what's in it when you get there";
  const least = Math.min(...sizes.map((s) => s.least));
  const most = Math.max(...sizes.map((s) => s.most));
  const many = least === most ? word(least) : `${word(least)} or ${word(most)}`;
  return `${oneHand.length === 0 ? "" : "one hand to win something with, or "}a fight with ${many} ${most === 1 ? "thing" : "things"} in it; you find out which when you get there`;
}

/**
 * What a stop ahead holds and pays, in the game's words, for its tooltip after its kind's word ("Hard fight: win a
 * trophy and a card on top of what your cage pays"). A stop taken or walked past says only its kind; its name,
 * where the map gives one, says the rest.
 */
export function stopSays(o: Observation, s: PlanStop, g: Game = gameAt(o)): string {
  if (s.been !== undefined) return "";
  if (s.kind === UNKNOWN_STOP) return unknownSays(g);
  if (s.kind === LAST_STOP) {
    const last = g.content.acts.every((a) => a.act <= o.run.act);
    return last ? "the last fight; win it and the run is won" : wonWords(s.pays) === "" ? "the last fight of the act" : `the last fight of the act; win ${wonWords(s.pays)}`;
  }
  const d = g.content.map?.kinds[s.kind];
  if (d === undefined) return "";
  switch (d.does.does) {
    case "fight": {
      const pay = wonWords(s.pays);
      return pay === "" ? "" : `win ${pay}`;
    }
    case "prize":
      return `${list(payWords(s.pays))}, with no fight`;
    case "rest":
    case "study":
    case "fence":
      return doesSays(o, d.does.does, g);
    case "either":
      return eitherSays(o, d.does.of, g);
    case "event":
      return d.does.says;
    case "mech":
      return "";
  }
}

/** What a Rest, Ruth's page or the Shop offers, in the game's words. */
function doesSays(o: Observation, does: "rest" | "study" | "fence", g: Game = game): string {
  const e = g.content.economy;
  if (does === "rest") return `sleep, and heal up to ${mulBps(o.run.maxHp, e.restHeal)}`;
  if (does === "study") return `make ${word(studyCount(o))} of your cards better`;
  return "buy a tray of two things, or pay to take a card out";
}

/**
 * What a stop of one thing or another offers (LN125: the Rest room, where he sleeps or Ruth reads him a page), each
 * thing in turn with "or" before the last: "sleep, and heal up to 21, or make one of your cards better".
 * Regression (the pages unit, T7 r10, 2026-12-15): round 1's sentence joined them with "and", then swapped the first
 * " and " for "or", which is the one inside "sleep, and heal" ("sleep, or heal up to 21 and make one of your cards
 * better"); its rooms had never been of either kind.
 */
export function eitherSays(o: Observation, of: readonly ("rest" | "study" | "fence")[], g: Game = gameAt(o)): string {
  const each = of.map((x) => doesSays(o, x, g));
  return each.length <= 1 ? (each[0] ?? "") : `${each.slice(0, -1).join(", ")}, or ${each[each.length - 1]!}`;
}

/**
 * The game each plan was read against (`planOf`), so the sheet a page draws from the plan (`SitePlan`) names the acts,
 * and pins the boss's page, from the same game as its stops (acts.ts `gameAt`), and the act's last fight as its run was
 * dealt it. A plan made otherwise reads the pack, and ends on its act's first boss.
 */
const PLAN_READ = new WeakMap<MapFacts, { readonly g: Game; readonly last: CaseDef | undefined }>();

/** The game a plan was read against: the one `planOf` read it with, else the pack. */
export const planGame = (map: MapFacts): Game => PLAN_READ.get(map)?.g ?? game;

/** The fight a plan of `act` ends on. */
export const planLast = (map: MapFacts, g: Game, act: number): CaseDef | undefined => PLAN_READ.get(map)?.last ?? lastCaseOf(g, { run: { act, flags: [] } });

/** The run's map as the plan draws it: every stop's words in the game's own, and what the route left behind marked (behind.ts). */
export function planOf(o: Observation, g: Game = gameAt(o)): MapFacts | null {
  const map = o.run.map;
  if (map === undefined) return null;
  const said: MapFacts = { ...map, stops: map.stops.map((s) => ({ ...s, says: stopSays(o, s, g) })) };
  const plan = mapWithBehind(g, said, o);
  PLAN_READ.set(plan, { g, last: lastCaseOf(g, o) });
  return plan;
}

/**
 * The run layer's state (game.ts `Views.layer`): the plan as the page shows it, the stops he has stood on (oldest first),
 * and the stops he may go to now, each with the legal action that takes it. Nothing is kept in the slice: the plan is
 * the observation's.
 */
export function layerOf(m: Model): RunLayer<Place> {
  const o = m.shown ?? m.obs;
  const map = o === null ? null : planOf(o);
  if (map === null) return { passed: [], open: [] };
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const open = Object.entries(stopsOpen(m.legal)).flatMap(([id, key]) => {
    const place = byId.get(id);
    return place === undefined ? [] : [{ key, place }];
  });
  const passed = map.stops.filter((s) => s.been === "taken").sort((a, b) => (a.row ?? 0) - (b.row ?? 0));
  return { passed, open, map };
}

/**
 * The run bar's count of the hard rooms he walked past (behind.ts), with what it means when pointed at; nothing until
 * there is one (packet section 2: "when a hard room is left behind, his chalk arrow and the count").
 */
export function BehindItem(props: { readonly o: Observation | null }) {
  const g = gameAt(props.o);
  const n = behindCount(g, props.o);
  if (n === null) return null;
  return <BarItem glyph={MARKS.left} n={n} valueOf={VALUE.left} label={`Hard rooms walked past: ${n}`} tip={behindTip(n, moreAhead(g, props.o), behindHisDoors(g, props.o))} />;
}

// ---- the plan of the floor --------------------------------------------------------------------------------------------

/**
 * The sheet's rows (the bible's 1 to 12, the stair at the top) and columns (A to G). The bible's row 0, his block's guard
 * post, holds no room of the plan, so the sheet gives its height to the rows that do (the first-timer, T7 r3: the
 * corridors need the room between rows).
 */
export const PLAN_ROWS = 12;
export const PLAN_COLS = 7;
/** The sheet's margins for its row numbers and column letters, in design px. */
const MARGIN = { left: 30, top: 24, right: 10, bottom: 10 } as const;
/** How wide the sheet stands against its height (the kept style's plan: about 550 by 680). */
const SHEET_ASPECT = 0.82;

/** A stop's room on the sheet, its corridor's door where a path leaves it, and its row and column centre. */
export type Room = { readonly id: string; readonly box: Rect; readonly cx: number; readonly cy: number; readonly wide: boolean };

/** The sheet in a box of `w` by `h`: the paper, the grid inside its margins, and each stop's room. */
export type Sheet = { readonly paper: Rect; readonly grid: Rect; readonly rowH: number; readonly colW: number; readonly rooms: ReadonlyMap<string, Room> };

/** A core row's place on the sheet, from its foot: the core's first row is the bible's row 1. */
const sheetRow = (row: number): number => row;

/** The columns a row's stops stand in, left to right, as the kept plan spreads them: two at C and E, three at B, D, F, four at A, C, E, G. */
function columnsOf(n: number): readonly number[] {
  if (n <= 1) return [3];
  if (n === 2) return [2, 4];
  if (n === 3) return [1, 3, 5];
  if (n === 4) return [0, 2, 4, 6];
  return Array.from({ length: n }, (_, i) => (i * (PLAN_COLS - 1)) / (n - 1));
}

/**
 * The sheet laid in `w` by `h`: the paper as tall as the box allows at its own shape, the grid inside the margins, and
 * a room for every stop at its row and column. A room the plan names (the middle room, the last guard post: content
 * `StopKindDef.named`) standing alone in its row is wide across the middle, as the kept plan prints them; the cold
 * open and the stair are rooms of their own at D.
 */
export function sheetOf(map: MapFacts, w: number, h: number, g: Game = game): Sheet {
  const pw = Math.min(w, Math.round(h * SHEET_ASPECT));
  const paper = { x: Math.round((w - pw) / 2), y: 0, w: pw, h };
  const grid = { x: paper.x + MARGIN.left, y: paper.y + MARGIN.top, w: pw - MARGIN.left - MARGIN.right, h: h - MARGIN.top - MARGIN.bottom };
  const rowH = grid.h / PLAN_ROWS;
  const colW = grid.w / PLAN_COLS;
  // A room is under half its row's height, so the corridors between two rows have room for a height each (corridorsOf).
  const rh = Math.max(18, Math.round(rowH * 0.42));
  // A room nearly its column's width: a row's rooms stand two columns apart, and its doors need the room (corridorsOf).
  const rw = Math.max(26, Math.round(colW * 0.94));
  const rooms = new Map<string, Room>();
  const rows = new Map<number, MapStopFacts[]>();
  for (const s of map.stops) rows.set(s.row ?? 0, [...(rows.get(s.row ?? 0) ?? []), s]);
  for (const [row, stops] of rows) {
    const cols = columnsOf(stops.length);
    const cy = grid.y + grid.h - (sheetRow(row) + 0.5) * rowH;
    [...stops].sort((a, b) => (a.col ?? 0) - (b.col ?? 0)).forEach((s, i) => {
      const wide = stops.length === 1 && g.content.map?.kinds[s.kind]?.named === true;
      const cx = grid.x + (cols[i]! + 0.5) * colW;
      const ww = wide ? Math.round(colW * 3.4) : rw;
      rooms.set(s.id, { id: s.id, box: { x: Math.round(cx - ww / 2), y: Math.round(cy - rh / 2), w: ww, h: rh }, cx, cy, wide });
    });
  }
  return { paper, grid, rowH, colW, rooms };
}

/** XML text, escaped. */
const xml = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * The title block in the sheet's corner, in the sheet's box: no taller than row 1's band, which holds the cold open alone
 * at D. Two rows high, it stood over row 2's corner room (the fixer, T7 r3, once row 0 was given to the rows).
 */
export function titleBlockOf(sheet: Sheet): Rect {
  const { grid: g, rowH, colW } = sheet;
  const w = Math.min(colW * 2.2, 170);
  const h = Math.min(rowH * 0.92, 70);
  return { x: g.x + g.w - w - 2, y: g.y + g.h - h - 2, w, h };
}

/**
 * The boss's page pinned beside the act's last stop (story 6.1, synthesis 489 and 503: "the boss's page pinned beside the
 * stair"; packet section 4: "its picture and its rule"): the stop's room on the sheet, the boss's name for its title (in
 * the gate's act the number where its name should be), and the art key of its drawing (SCP-3125's is the thumb's pale
 * smear the packet puts on its page). Regression (the G2 verifier, 2026-12-17): only Act 3 pinned a page; the stairs of
 * Acts 1 and 2 had none (run-1a, run-act2).
 */
export type BossPage = { readonly room: Room; readonly title: string | null; readonly figure: string | null; readonly still?: Still };

/**
 * The boss of an act's last fight, `kase` (`planLast`), as his page names him: the thing of it that comes by no flag (a
 * thing let out of a hard room comes by its flag) and is a boss, else the first such thing, by its fixed cast name or its
 * enemy's, and its figure's art key. Null where the act has no last fight.
 */
export function bossOf(g: Game, kase: CaseDef | undefined): { readonly name: string; readonly figure: string } | null {
  if (kase === undefined) return null;
  const slots = caseSlots(kase).filter((slot) => slot.ifFlag === undefined);
  const slot = slots.find((x) => g.content.enemies[x.enemy]?.role === "boss") ?? slots[0];
  if (slot === undefined) return null;
  return { name: slot.cast?.cast === "fixed" ? slot.cast.name : (g.content.enemies[slot.enemy]?.name ?? ""), figure: `enemy/${slot.enemy}` };
}

/** That boss's wiki page (`e:<id>`, wiki.tsx `foePage`), or null where the wiki holds none. */
export function bossThing(g: Game, kase: CaseDef | undefined): string | null {
  const figure = bossOf(g, kase)?.figure;
  return figure === undefined ? null : foePage(figure.replace(/^enemy\//, ""));
}

/**
 * The boss's page of an act that ends on `kase`, pinned beside `room`: its title and its drawing. A4 r3 (2026-12-21, LN696, LN697): the
 * gate's page named SCP-3125 by its number; the Doorman is Act 3's boss now, in the Porter's place, and SCP-3125 is
 * behind the door of its room after him, so the gate's page names him as every act's names its boss.
 */
export function bossPage(g: Game, kase: CaseDef | undefined, room: Room): BossPage {
  const boss = bossOf(g, kase);
  return { room, title: boss?.name ?? null, figure: boss?.figure ?? null };
}

/** The boss's page with the figure its fight draws on it, drawn again when its picture comes; null with no `room` to pin it by. */
export function useBossPage(g: Game, kase: CaseDef | undefined, room: Room | undefined): BossPage | null {
  const boss = bossOf(g, kase);
  const still = useStill(stills, boss === null ? null : look.figureArt(boss.figure.replace(/^enemy\//, "")));
  return room === undefined ? null : { ...bossPage(g, kase, room), still };
}

/**
 * What the boss's page letters its title at, in design px, where the sheet has the room beside the stair, the least it
 * comes down to where it has not, and the share of a letter's size its width takes.
 * Above the least text a page may show at the grid's smallest size (targets.ts `screen.text-floor`). Regression (G2 r1
 * p1, the looker-screen, 2026-12-17): at 6, "THE COUNTING MAN" stood about 5 px tall at 1024 and 1280 by 720.
 */
const PAGE_TITLE = { read: READ, least: 9, width: 0.62 } as const;

/** A page's title in lines of whole words: one, or two as even as its words let them be. */
export function titleLines(title: string): readonly string[] {
  const words = title.split(/\s+/).filter((w) => w !== "");
  if (words.length <= 1 || title.length <= 9) return [title];
  let best: readonly string[] = [title];
  for (let i = 1; i < words.length; i++) {
    const two = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (Math.max(...two.map((l) => l.length)) < Math.max(...best.map((l) => l.length))) best = two;
  }
  return best;
}

/**
 * The boss's page in the sheet's box: a page of the Site's file pinned to the sheet beside the last stop's room, on the
 * side away from what waits there (`RoomMark`, toward the sheet's middle), as tall as its title and its picture are, and
 * wide enough for its title's longest line. The last two rooms are alone in their rows, so it hangs down beside both: each
 * run's act ends on one of several bosses, and who it is is seen from the first map on (2026-12-24).
 */
export function bossPageOf(sheet: Sheet, page: Pick<BossPage, "room" | "title">): Rect {
  const { size, lines, longest } = pageTitleOf(sheet, page);
  const h = Math.round(Math.max(24, Math.min(sheet.rowH * 1.75, PAGE_TITLE_TOP + size * lines + 6 + Math.min(sheet.rowH, PAGE_PICTURE))));
  const w = Math.round(Math.min(page.room.box.x - BOSS_PAGE_GAP - sheet.grid.x - 2, Math.max(h * 1.15, longest * size * PAGE_TITLE.width + 8)));
  const x = Math.max(sheet.grid.x + 2, page.room.box.x - BOSS_PAGE_GAP - w);
  return { x, y: Math.round(Math.max(sheet.grid.y + 3, page.room.cy - h / 2)), w, h };
}

/** Its title's size, as large as it is read at where that stands between the sheet's frame and the stair; its lines, and the longest's letters. */
function pageTitleOf(sheet: Sheet, page: Pick<BossPage, "room" | "title">): { readonly size: number; readonly lines: number; readonly longest: number } {
  const said = titleLines(page.title ?? "");
  const longest = Math.max(1, ...said.map((l) => l.length));
  const room = page.room.box.x - BOSS_PAGE_GAP - sheet.grid.x - 2 - 8;
  return { size: Math.max(PAGE_TITLE.least, Math.min(PAGE_TITLE.read, Math.floor((room * 2) / (PAGE_TITLE.width * longest)) / 2)), lines: said.length, longest };
}

/** Over the title on the boss's page, its pin; and under it, how tall the picture is where the rows have room for it. */
const PAGE_TITLE_TOP = 8;
const PAGE_PICTURE = 64;

/** The room kept between the last stop's room and its page, in design px. */
const BOSS_PAGE_GAP = 10;

/**
 * The boss's page as the sheet draws it: paper a little askew under a drawing pin, the boss's name for a title, and its
 * picture under it: the 3D figure the player will meet (`still`), the stand-in drawn in code where the page draws no 3D;
 * a boss with no figure has typed lines. Regression (seen on the pages, 2026-12-22): O-5's page and the Grey Man's showed
 * a plain shape with two eyes, long after both were drawn as figures.
 */
function bossPageSvg(sheet: Sheet, page: BossPage, font: string): string {
  const r = bossPageOf(sheet, page);
  const x = r.x - sheet.paper.x;
  const y = r.y - sheet.paper.y;
  const said = titleLines(page.title ?? "").map((l) => xml(l.toUpperCase()));
  const { size } = pageTitleOf(sheet, page);
  const top = y + PAGE_TITLE_TOP;
  const title = said.map((l, i) => `<text x="${x + r.w / 2}" y="${top + size * (i + 1)}" text-anchor="middle" font-size="${size}" fill="${PALETTE.ink}" ${font}>${l}</text>`).join("");
  const under = said.length === 0 || said[0] === "" ? y + r.h * 0.4 : top + size * said.length + 3;
  const room = { w: r.w - 8, h: y + r.h - 3 - under };
  const still = page.still ?? "none";
  const drawing =
    page.figure === null || room.h < 8
      ? null
      : still === "waiting"
        ? ""
        : still === "none"
          ? art.standIn(page.figure)({ w: room.w, h: room.h }).replace(/^<svg /, `<svg x="${x + 4}" y="${under}" `)
          : `<image x="${x + 4}" y="${under}" width="${room.w}" height="${room.h}" href="${still.url}"/>`;
  const lines = [0.5, 0.62, 0.74, 0.86].map((k, i) => `<path d="M${x + r.w * 0.14} ${y + r.h * k}H${x + r.w * (i === 3 ? 0.6 : 0.86)}" stroke="${PALETTE.printLight}" stroke-width="1.4"/>`).join("");
  return `<g data-boss-page="" transform="rotate(-5 ${x + r.w / 2} ${y + r.h / 2})"><rect x="${x}" y="${y}" width="${r.w}" height="${r.h}" fill="${PALETTE.paper}" stroke="${PALETTE.steelDark}" stroke-width="1"/>${title}${drawing ?? lines}<circle cx="${x + r.w / 2}" cy="${y + 4}" r="3.5" fill="${PALETTE.tile}" stroke="${PALETTE.ink}" stroke-width="1.2"/></g>`;
}

/**
 * The sheet itself as a picture drawn in code (packet section 4): pale paper in a thin print frame held by four
 * drawing pins, row numbers 0 to 12 down the margin, columns A to G across the top, his block's guard post printed at
 * row 0, and the title block in the corner with the act's place and its sheet of the run's acts (`g`, the game the plan
 * was read against). The boss's page pinned beside the act's last stop (`page`). Its lettering is the drawing's,
 * as the kept plan's is.
 */
export function sheetSvg(sheet: Sheet, act: number, g: Game = game, page: BossPage | null = null): string {
  const { paper: p, grid: gr, rowH, colW } = sheet;
  const w = p.w;
  const h = p.h;
  const x0 = gr.x - p.x;
  const y0 = gr.y - p.y;
  const font = `font-family="Avenir Next, Avenir, Helvetica Neue, Arial, sans-serif" font-weight="600"`;
  const size = Math.max(9, Math.min(12, Math.round(rowH * 0.32)));
  const rows = Array.from({ length: PLAN_ROWS }, (_, b) => `<text x="${x0 - 8}" y="${y0 + gr.h - (b + 0.5) * rowH + size / 3}" text-anchor="end" font-size="${size}" fill="${PALETTE.print}" ${font}>${b + 1}</text>`).join("");
  const cols = Array.from({ length: PLAN_COLS }, (_, c) => `<text x="${x0 + (c + 0.5) * colW}" y="${y0 - 8}" text-anchor="middle" font-size="${size}" fill="${PALETTE.print}" ${font}>${"ABCDEFG"[c]}</text>`).join("");
  // The title block in the corner, its lettering as large as its width lets the place's name stand. Row 0 prints no room:
  // regression (the looker-screen, T7 r3, 2026-12-12), a printed "GUARD POST" box under row 1 read as a room with no way
  // to it, and as a second guard post beside the plan's own.
  const block = titleBlockOf(sheet);
  const tb = { w: block.w, h: block.h };
  const tbx = block.x - p.x;
  const tby = block.y - p.y;
  const pin = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="5" fill="${PALETTE.tile}" stroke="${PALETTE.ink}" stroke-width="1.5"/>`;
  const name = (g.content.acts.find((a) => a.act === act)?.name ?? "").toUpperCase();
  const place = xml(name);
  const big = Math.max(7, Math.min(size + 3, Math.floor((tb.w - 14) / (0.66 * name.length))));
  const small = Math.max(7, Math.min(size - 2, big - 2));
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`,
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" fill="${PALETTE.sheet}" stroke="${PALETTE.steelDark}" stroke-width="1"/>`,
    `<rect x="${x0 - 2}" y="${y0 - 2}" width="${gr.w + 4}" height="${gr.h + 4}" fill="none" stroke="${PALETTE.print}" stroke-width="1.5"/>`,
    rows,
    cols,
    `<rect x="${tbx}" y="${tby}" width="${tb.w}" height="${tb.h}" fill="${PALETTE.sheet}" stroke="${PALETTE.print}" stroke-width="1"/>`,
    `<text x="${tbx + 7}" y="${tby + tb.h * 0.38}" font-size="${big}" fill="${PALETTE.print}" ${font}>${place}</text>`,
    `<text x="${tbx + 7}" y="${tby + tb.h * 0.64}" font-size="${small}" fill="${PALETTE.print}" ${font}>PLAN</text>`,
    // A sheet for each act of the run (the looker-rules, T7 r3: "SHEET 1 OF 3" on a run of one act).
    `<text x="${tbx + 7}" y="${tby + tb.h * 0.88}" font-size="${small}" fill="${PALETTE.print}" ${font}>SHEET ${act} OF ${g.content.acts.length}</text>`,
    page === null ? "" : bossPageSvg(sheet, page, font),
    pin(9, 9),
    pin(w - 9, 9),
    pin(9, h - 9),
    pin(w - 9, h - 9),
    "</svg>",
  ].join("");
}

// The plotted course: the rooms ahead the player pressed, kept for the page's life, by the plan it was plotted on (as
// the shell's RunMap keeps its own). The plan is its rooms and corridors, never their kinds: an Unknown dealt as he
// enters it, or a fight dealt, changes a room's kind and not the plan. Regression (the lookers, T7 r4, 2026-12-12): the
// course was kept by every room's kind as well, so it was lost whenever he entered an Unknown or won a fight.
const plotted = new Map<string, readonly string[]>();
const listeners = new Set<() => void>();
const NONE: readonly string[] = [];
export const planKey = (map: Pick<MapFacts, "stops" | "paths">): string => `${map.stops.map((s) => s.id).join(" ")}|${map.paths.map(([a, b]) => `${a}>${b}`).join(" ")}`;

/** The rooms reached from `from` by the paths, fewest rooms first: the way to each, `from` left out. */
function waysFrom(map: Pick<MapFacts, "paths">, from: string): Map<string, readonly string[]> {
  const out = new Map<string, readonly string[]>();
  const todo: (readonly [string, readonly string[]])[] = [[from, []]];
  while (todo.length > 0) {
    const [at, way] = todo.shift()!;
    for (const [a, b] of map.paths)
      if (a === at && !out.has(b)) {
        out.set(b, [...way, b]);
        todo.push([b, [...way, b]]);
      }
  }
  return out;
}

/**
 * The course after `id` is pressed: a walkable chain of rooms from where he stands (`at`; before the act's first room,
 * from any first room). A room on the course takes it and every room after it off. A room off it is reached from the
 * furthest room of the course it can be reached from, by the fewest rooms, so the dashes never jump a gap. A room no
 * room of the course reaches starts the course again from where he stands. Regression (the first-timer, T7 r4,
 * 2026-12-12): 3C, 4A and 5A were taken as a course with no corridor from 3C to 4A, and drawn with nothing between.
 */
export function plotCourse(map: Pick<MapFacts, "paths" | "at" | "stops">, course: readonly string[], id: string): readonly string[] {
  const i = course.indexOf(id);
  if (i >= 0) return course.slice(0, i);
  const starts = map.at === null ? map.stops.filter((s) => (s.row ?? 0) === Math.min(...map.stops.map((x) => x.row ?? 0))).map((s) => s.id) : [map.at];
  // A room in the row of one on the course, joined by corridors to the rooms before and after it there, takes that room's
  // place and keeps the course beyond it. Regression (the looker-screen, T7 r6, 2026-12-12): 9C plotted after 11B dropped
  // 10 and 11B, though 9C joins 10.
  const rowOf = (x: string): number | undefined => map.stops.find((s) => s.id === x)?.row;
  const joined = (a: string, b: string): boolean => map.paths.some(([x, y]) => x === a && y === b);
  const j = course.findIndex((x) => rowOf(x) !== undefined && rowOf(x) === rowOf(id));
  if (j >= 0) {
    const before = j === 0 ? (map.at === null ? starts.includes(id) : joined(map.at, id)) : joined(course[j - 1]!, id);
    const after = j === course.length - 1 || joined(id, course[j + 1]!);
    if (before && after) return [...course.slice(0, j), id, ...course.slice(j + 1)];
  }
  for (let k = course.length; k >= 0; k--) {
    const from = k === 0 ? null : course[k - 1]!;
    if (from === null) {
      if (map.at === null && starts.includes(id)) return [id];
      for (const st of starts) {
        const way = waysFrom(map, st).get(id);
        if (way !== undefined) return map.at === null ? [st, ...way] : way;
      }
      return course;
    }
    const way = waysFrom(map, from).get(id);
    if (way !== undefined) return [...course.slice(0, k), ...way];
  }
  return course;
}

/** The course as it stands now: the rooms still ahead of him on it, in order, while they still follow one another. */
export function courseNow(map: Pick<MapFacts, "paths" | "at">, course: readonly string[]): readonly string[] {
  const at = map.at;
  const ahead = at !== null && course.includes(at) ? course.slice(course.indexOf(at) + 1) : course;
  const out: string[] = [];
  let from = at;
  for (const id of ahead) {
    const follows = from === null ? out.length === 0 : map.paths.some(([a, b]) => a === from && b === id);
    if (!follows) break;
    out.push(id);
    from = id;
  }
  return out;
}

function useCourse(map: MapFacts): readonly [readonly string[], (id: string) => void] {
  const key = planKey(map);
  const kept = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => plotted.get(key) ?? NONE,
    () => plotted.get(key) ?? NONE,
  );
  const course = courseNow(map, kept);
  const toggle = (id: string) => {
    plotted.set(key, plotCourse(map, courseNow(map, plotted.get(key) ?? NONE), id));
    for (const fn of listeners) fn();
  };
  return [course, toggle];
}

/** The stops reached from where he stands along the paths: the ways open; every other stop not stood on is shut. */
export function reachOf(map: MapFacts): ReadonlySet<string> {
  if (map.at === null) return new Set(map.stops.map((s) => s.id));
  const out = new Set<string>();
  const todo = [map.at];
  while (todo.length > 0) {
    const from = todo.pop()!;
    for (const [a, b] of map.paths)
      if (a === from && !out.has(b)) {
        out.add(b);
        todo.push(b);
      }
  }
  return out;
}

/**
 * The corridors a room pointed at lights: every way to it from where he stands (from the act's first rooms before he has
 * gone into one), and each way on out of it. 2026-12-22: the first player "could not see which room leads where", and
 * asked that a room pointed at light its road.
 */
export function roadsOf(map: Pick<MapFacts, "stops" | "paths" | "at">, id: string): ReadonlySet<string> {
  const from = (start: readonly string[], step: (p: readonly [string, string]) => readonly [string, string]): ReadonlySet<string> => {
    const seen = new Set(start);
    const todo = [...start];
    while (todo.length > 0) {
      const x = todo.pop()!;
      for (const p of map.paths) {
        const [a, b] = step(p);
        if (a === x && !seen.has(b)) {
          seen.add(b);
          todo.push(b);
        }
      }
    }
    return seen;
  };
  const least = Math.min(...map.stops.map((s) => s.row ?? 0));
  const ahead = from(map.at === null ? map.stops.filter((s) => (s.row ?? 0) === least).map((s) => s.id) : [map.at], ([a, b]) => [a, b]);
  const under = from([id], ([a, b]) => [b, a]);
  return new Set(map.paths.filter(([a, b]) => a === id || (ahead.has(a) && under.has(a) && under.has(b))).map(([a, b]) => `${a}>${b}`));
}

/** How a room is drawn: open now, ahead, stood on, or shut (walked past, or out of reach). */
export type RoomState = "open" | "ahead" | "taken" | "shut";

export function roomState(s: MapStopFacts, open: ReadonlySet<string>, reach: ReadonlySet<string>): RoomState {
  if (open.has(s.id)) return "open";
  if (s.been === "taken") return "taken";
  if (s.been === "passed" || !reach.has(s.id)) return "shut";
  return "ahead";
}

/** The inks of the plan's parts, by the packet's names (no colour is named here: the skin's PALETTE holds them). */
const INK = {
  print: PALETTE.print,
  corridor: PALETTE.printLight,
  shut: PALETTE.grey,
  chalk: PALETTE.chalk,
  highlighter: PALETTE.lemon,
  sheet: PALETTE.sheet,
  pencil: PALETTE.grease,
  faded: PALETTE.steelDark,
} as const;

/** A corridor's line on the sheet: its corners in order, from the lower room's door to the upper room's. */
export type CorridorLine = readonly (readonly [number, number])[];

/**
 * Every corridor of the plan as the sheet draws it, by its path's key (`a>b`), as a floor plan's corridors run: up out of
 * a door of its own on the lower room's top edge, across at a height of its own in the gap between the two rows, and up
 * into a door of its own on the upper room's foot. The doors on each edge stand spread in the order of the rooms they go
 * to, so no two corridors leave or enter by one door; the runs across one gap that would overlap stand at different
 * heights, a corridor further along its way taking the higher, so two corridors meet only where one crosses the other
 * square, and never lie along each other. Regressions (the first-timer): T7 r2, every corridor between two rows ran
 * along one middle line; T7 r3, 2026-12-12, a corridor run straight from door to door lay within a few pixels of its
 * neighbours across a gap of 22 px, so C7's two corridors and E7's read as one band, and E7 seemed to reach E8 and C7's
 * rooms when it reaches G8 only.
 */
export function corridorsOf(map: MapFacts, sheet: Sheet): ReadonlyMap<string, CorridorLine> {
  const rooms = sheet.rooms;
  const outs = new Map<string, string[]>();
  const ins = new Map<string, string[]>();
  for (const [a, b] of map.paths) {
    if (!rooms.has(a) || !rooms.has(b)) continue;
    outs.set(a, [...(outs.get(a) ?? []), b]);
    ins.set(b, [...(ins.get(b) ?? []), a]);
  }
  const cx = (id: string): number => rooms.get(id)!.cx;
  // A door of its own for each corridor on an edge, in the order of the rooms they go to, along the whole edge: the doors
  // in on the even slots of its foot, the doors out on the odd slots of its top, so a room's door out never stands under
  // the door in of the room over it in its column (the two stubs would read as one corridor between them). A corridor that
  // is the one way out of a room and the one way into the room straight over it runs straight up the middle. Regression
  // (the first player, shot 0056, 2026-12-22): the doors kept to half an edge each, so four of them stood 8 px apart, and
  // the corridors into one room read as one band.
  const straight = (a: string, b: string): boolean => outs.get(a)!.length === 1 && ins.get(b)!.length === 1 && Math.abs(cx(a) - cx(b)) < 1;
  const door = (room: Room, ends: readonly string[], to: string, out: boolean): number => {
    const sorted = [...ends].sort((p, q) => cx(p) - cx(q) || (p < q ? -1 : 1));
    const inset = Math.min(DOOR_INSET, room.box.w / 8);
    const at = sorted.indexOf(to);
    const slot = DOORS[sorted.length]?.[at];
    const side = room.box.w - 2 * inset;
    return room.box.x + inset + (slot === undefined ? ((at + 0.5) * side) / sorted.length : ((slot + (out ? 1 : 0)) * side) / DOOR_SLOTS);
  };
  type Run = { readonly key: string; readonly x1: number; readonly x2: number; readonly low: number; readonly high: number };
  const gaps = new Map<string, Run[]>();
  for (const [a, b] of map.paths) {
    const ra = rooms.get(a);
    const rb = rooms.get(b);
    if (ra === undefined || rb === undefined) continue;
    const up = straight(a, b);
    const run = { key: `${a}>${b}`, x1: up ? ra.cx : door(ra, outs.get(a)!, b, true), x2: up ? rb.cx : door(rb, ins.get(b)!, a, false), low: ra.box.y, high: rb.box.y + rb.box.h };
    const g = `${run.low}:${run.high}`;
    gaps.set(g, [...(gaps.get(g) ?? []), run]);
  }
  const out = new Map<string, CorridorLine>();
  for (const runs of gaps.values()) {
    // Straight up where the two doors stand over each other; else a height of its own where its run would overlap.
    const across = runs.filter((r) => Math.abs(r.x1 - r.x2) >= 2);
    for (const r of runs.filter((x) => !across.includes(x))) out.set(r.key, [[r.x1, r.low], [r.x1, r.high]]);
    // Going right, the one leaving furthest left runs highest; going left, the one leaving furthest right: so two that go
    // one way cross as little as they can. One going each way runs higher where that crosses the other fewer times. Each
    // run takes the highest height free along its way that stands below every run placed before it that crosses it less
    // from above.
    const right = across.filter((r) => r.x2 > r.x1).sort((p, q) => p.x1 - q.x1 || p.x2 - q.x2);
    const left = across.filter((r) => r.x2 < r.x1).sort((p, q) => q.x1 - p.x1 || q.x2 - p.x2);
    const order: Run[] = [];
    while (right.length + left.length > 0) order.push(left.length === 0 || (right.length > 0 && crossings(right[0]!, left[0]!) <= crossings(left[0]!, right[0]!)) ? right.shift()! : left.shift()!);
    const span = (r: Run) => ({ lo: Math.min(r.x1, r.x2) - LANE_ROOM, hi: Math.max(r.x1, r.x2) + LANE_ROOM });
    const laneOf = new Map<Run, number>();
    for (const r of order) {
      const me = span(r);
      const placed = [...laneOf];
      const least = Math.max(-1, ...placed.filter(([q]) => crossings(q, r) < crossings(r, q)).map(([, k]) => k)) + 1;
      const free = (k: number) =>
        !placed.some(([q, at]) => {
          const o = span(q);
          return at === k && !(me.hi < o.lo || o.hi < me.lo);
        });
      // Within the gap's heights, the highest free one below those it must stand under; past them, the free one it crosses
      // the fewest times at (a square crossing reads as one; a run on top of another reads as a link): a dense fan stays
      // at most LANES deep, so its runs stand far enough apart to read as their own.
      const cost = (k: number) => placed.reduce((n, [q, at]) => n + (at < k ? crossings(q, r) : at > k ? crossings(r, q) : 0), 0);
      let k = least;
      while (k < LANES && !free(k)) k++;
      if (k >= LANES) {
        const fits = Array.from({ length: LANES }, (_, i) => i).filter(free);
        const best = fits.length === 0 ? null : fits.reduce((b, i) => (cost(i) < cost(b) ? i : b));
        // Deeper only where every height within the gap's would lay it on another's stub.
        k = best === null || cost(best) >= ON_TOP_COST ? Math.max(LANES, ...placed.map(([, at]) => at + 1)) : best;
      }
      laneOf.set(r, k);
    }
    const lanes = 1 + Math.max(-1, ...laneOf.values());
    for (const r of across) {
      const k = laneOf.get(r)!;
      // Lane 0 nearest the upper row.
      const y = r.high + ((k + 1) * (r.low - r.high)) / (lanes + 1);
      out.set(r.key, [[r.x1, r.low], [r.x1, y], [r.x2, y], [r.x2, r.high]]);
    }
  }
  return out;
}

/**
 * How many times two runs across one gap cross with `p` higher than `q`: `p`'s stub up out of its lower door crosses
 * `q`'s run where it stands over it, and `q`'s stub up into its upper door crosses `p`'s run where it stands over that.
 * Where `p` leaves its room right under the door `q` enters (two rooms of one column), `p` higher lays the two stubs on
 * each other, which reads as a link between rooms that have none: that counts as many crossings as a gap can hold.
 */
function crossings(p: { readonly x1: number; readonly x2: number }, q: { readonly x1: number; readonly x2: number }): number {
  const inside = (x: number, a: number, b: number) => x > Math.min(a, b) && x < Math.max(a, b);
  const onTop = Math.abs(p.x1 - q.x2) < ON_TOP ? ON_TOP_COST : 0;
  return Number(inside(p.x1, q.x1, q.x2)) + Number(inside(q.x2, p.x1, p.x2)) + onTop;
}

/** How close two stubs of one column stand before they read as one, and what laying them on each other costs. */
const ON_TOP = 4;
const ON_TOP_COST = 10;

/** The most heights the runs across one gap stand at before they cross rather than go deeper. */
const LANES = 4;

/** The slots along a room's edge, and which of them so many doors take (a door out, the slot after); more than four are spread evenly. */
const DOOR_SLOTS = 7;
const DOORS: Readonly<Record<number, readonly number[]>> = { 1: [2], 2: [2, 4], 3: [0, 2, 4], 4: [0, 2, 4, 6] };
/** How far a door stands in from its room's corners, and the room kept between two runs at one height, in design px. */
const DOOR_INSET = 6;
const LANE_ROOM = 6;

/**
 * A corridor's print, its pale tint inside it, and his chalk along it, in design px, at most: thin enough that two runs at
 * neighbouring heights read as two corridors. A plan whose runs stand closer draws them thinner (`corridorWidths`).
 */
const CORRIDOR_W = { print: 6, tint: 3, chalk: 2.5 } as const;

/**
 * The least distance between two of the plan's corridors running side by side: two runs at neighbouring heights across a
 * gap, or two doors on one room's edge. The corridors' print is thinner than it.
 */
export function laneSpacing(lines: ReadonlyMap<string, CorridorLine>): number {
  const byGap = new Map<string, number[]>();
  const doors = new Map<number, number[]>();
  for (const pts of lines.values()) {
    for (const [x, y] of [pts[0]!, pts.at(-1)!]) doors.set(y, [...(doors.get(y) ?? []), x]);
    if (pts.length !== 4) continue;
    const g = `${pts[0]![1]}:${pts[3]![1]}`;
    byGap.set(g, [...(byGap.get(g) ?? []), pts[1]![1]]);
  }
  let least = Infinity;
  const apart = (xs: readonly number[]) => {
    const all = [...new Set(xs)].sort((p, q) => p - q);
    for (let i = 1; i < all.length; i++) least = Math.min(least, all[i]! - all[i - 1]!);
  };
  for (const [g, ys] of byGap) apart([...g.split(":").map(Number), ...ys]);
  for (const xs of doors.values()) apart(xs);
  return least;
}

/** The corridors' widths for a plan: the most `CORRIDOR_W` gives, thinner where its runs stand close, so they never touch. */
export function corridorWidths(lines: ReadonlyMap<string, CorridorLine>): { readonly print: number; readonly tint: number; readonly chalk: number; readonly casing: number } {
  const spacing = laneSpacing(lines);
  const room = spacing - 2;
  const k = Math.max(0.4, Math.min(1, room / CORRIDOR_W.print));
  const print = CORRIDOR_W.print * k;
  // The paper's margin round a corridor where another crosses it: as wide as the print and a break either side, never so
  // wide it reaches a corridor running beside it.
  return { print, tint: CORRIDOR_W.tint * k, chalk: CORRIDOR_W.chalk * k, casing: Math.max(print, Math.min(print + 2 * CASING_BREAK, 2 * spacing - print - 1)) };
}

/** The break of paper either side of a corridor that passes over another, in design px. */
const CASING_BREAK = 1.6;

/** The order the corridors are drawn in: the shut ones first, so an open corridor passes over a shut one. */
export function corridorOrder<P extends readonly [string, string]>(paths: readonly P[], shut: (a: string, b: string) => boolean): readonly P[] {
  return [...paths.filter(([a, b]) => shut(a, b)), ...paths.filter(([a, b]) => !shut(a, b))];
}

const pointsOf = (pts: readonly (readonly [number, number])[]): string => pts.map(([x, y]) => `${x},${y}`).join(" ");

/**
 * The kinds the key names, once a word, in the plan's own order (content `MapRules.kinds`, the stair last): each kind
 * on this plan by its word, a stop hidden on purpose under the word of the kind it hides.
 */
export function keyKinds(map: MapFacts, g: Game = game): readonly { readonly kind: string; readonly word: string }[] {
  const order = [...Object.keys(g.content.map?.kinds ?? {}), UNKNOWN_STOP, LAST_STOP];
  // A kind stands where the first kind of its word does: a hidden stop (UNKNOWN_STOP) and a stood-on Unknown room share
  // a word, so the key's line for it keeps one place. Regression (the looker-screen, T7 r7, 2026-12-12): "Unknown" was
  // seventh on the first maps, under the hidden stop's place, and third once a stood-on room took the line.
  const glyphs = mapGlyphs(g);
  const wordOf = (k: string): string => map.kinds[k] ?? k;
  const rank = (k: string): number => {
    const at = order.findIndex((x) => x === k || wordOf(x) === wordOf(k) || (glyphs[x] !== undefined && glyphs[x] === glyphs[k]));
    return at < 0 ? order.length : at;
  };
  const here = [...new Set(map.stops.map((s) => s.kind))].sort((a, b) => rank(a) - rank(b));
  // One line a mark, by the first kind that draws it: the last guard post is drawn with the fight's cross, and a key that
  // gave the cross two names ("Fight", "Guard post") read as two kinds of room (the verifier, 2026-12-11).
  const worded = new Set<string>();
  const marked = new Set<string>();
  return here.flatMap((kind) => {
    const word = map.kinds[kind] ?? kind;
    const mark = glyphs[kind] ?? kind;
    if (worded.has(word) || marked.has(mark)) return [];
    worded.add(word);
    marked.add(mark);
    return [{ kind, word }];
  });
}

/**
 * The key's words for its marks, each short enough to stand on its row beside its mark in the key's width. Regression
 * (the looker-screen, T7 r4, 2026-12-12): "Got out, waits ahead" ran 13 px past its row at every size.
 */
export const KEY_WORDS = { taken: "Way taken", route: "Your route", cleared: "Cleared", passed: "Walked past", left: "Waits ahead", pays: "Pays a trophy", open: "Open now", shut: "Door shut" } as const;
/** The most characters a key row's words take beside its mark: the key's 196 px less its padding, the mark and the gap. */
export const KEY_ROW_CHARS = 16;

/** The key's index card: each kind on the plan by its mark and word, then how the plan draws the ways. */
function Key(props: { readonly map: MapFacts; readonly glyphs: Readonly<Record<string, GlyphName>>; readonly w: number; readonly game: Game }) {
  const kinds = keyKinds(props.map, props.game);
  const marks = keyMarks(props.map);
  const swatch = (style: CSSProperties) => <span aria-hidden="true" style={{ width: 26, height: 14, flex: "none", border: `1.5px solid ${INK.print}`, ...style }} />;
  const row: CSSProperties = { display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" };
  return (
    <div data-region="map-key" className="col" style={{ width: props.w, flex: "none", alignSelf: "flex-start", gap: 6, padding: "12px 14px", background: INK.sheet, color: INK.pencil, border: `1px solid ${INK.faded}`, boxShadow: `2px 3px 0 ${INK.faded}`, fontSize: "var(--fs-md)" }}>
      <span className="display" style={{ fontSize: "var(--fs-lg)" }}>
        Key
      </span>
      {/* A kind that is one of the game's rule words (Rest, Shop) is marked, as on the stops' own words. "Door shut" is
          a room's door on the plan, never the cage's, and stays plain. */}
      {kinds.map((k) => (
        <span key={k.kind} style={row}>
          <Glyph name={props.glyphs[k.kind] ?? k.kind} size={22} />
          <span>
            <Words text={k.word} />
          </span>
        </span>
      ))}
      <span aria-hidden="true" style={{ height: 1, background: INK.faded, margin: "4px 0" }} />
      <span style={row}>
        {swatch({ background: INK.highlighter })}
        <span>{KEY_WORDS.open}</span>
      </span>
      <span style={row}>
        {swatch({ background: INK.shut, borderColor: INK.faded })}
        <span>{KEY_WORDS.shut}</span>
      </span>
      {/* The way taken, as the plan draws it: his solid chalk down a corridor; the course he plots, in chalk dashes.
          Regression (T7 r10 p1, looker-screen 8, 2026-12-15): the way taken had no line in the key, and its solid chalk
          read as the key's "Walked past" bar. */}
      {marks.cleared && (
        <span style={row} data-key-mark="taken">
          <span aria-hidden="true" style={{ width: 26, height: 8, flex: "none", boxSizing: "border-box", borderRadius: 4, background: INK.corridor, border: `1.5px solid ${INK.print}`, display: "flex", alignItems: "center" }}>
            <span style={{ width: "100%", height: 3, background: INK.chalk }} />
          </span>
          <span>{KEY_WORDS.taken}</span>
        </span>
      )}
      <span style={row} data-key-mark="route">
        <span aria-hidden="true" style={{ width: 26, flex: "none", borderTop: `3px dashed ${INK.chalk}` }} />
        <span>{KEY_WORDS.route}</span>
      </span>
      {marks.cleared && (
        <span style={row} data-key-mark="cleared">
          <span aria-hidden="true" style={{ width: 26, flex: "none", display: "flex", justifyContent: "center" }}>
            <span style={{ width: 3, height: 14, borderRadius: 2, background: INK.chalk, transform: "rotate(12deg)" }} />
          </span>
          <span>{KEY_WORDS.cleared}</span>
        </span>
      )}
      {marks.passed && (
        <span style={row} data-key-mark="passed">
          {/* A room walked past: its grey door with his chalk bar under it, as the plan draws it. */}
          <span aria-hidden="true" style={{ width: 26, height: 16, flex: "none", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 2 }}>
            <span style={{ flex: 1, background: INK.shut, border: `1.5px solid ${INK.faded}` }} />
            <span style={{ height: 3, borderRadius: 2, background: INK.chalk }} />
          </span>
          <span>{KEY_WORDS.passed}</span>
        </span>
      )}
      {marks.left && (
        <span style={row} data-key-mark="left">
          <Glyph name={MARKS.left} size={22} />
          <span>{KEY_WORDS.left}</span>
        </span>
      )}
      {marks.pays && (
        <span style={row} data-key-mark="pays">
          <Glyph name="trophy" size={22} />
          <span>{KEY_WORDS.pays}</span>
        </span>
      )}
    </div>
  );
}

/**
 * The marks the key names on this plan, each only where the plan draws it: his tally on a room cleared, his bar under a
 * room walked past, his arrow where what was in it got out, a trophy on a room that pays one. Regression (the lookers,
 * T7 r2, 2026-12-11): the key named neither the pink underline, the pink arrow nor the pink tally.
 */
export function keyMarks(map: MapFacts): { readonly cleared: boolean; readonly passed: boolean; readonly left: boolean; readonly pays: boolean } {
  return {
    cleared: map.stops.some((s) => s.been === "taken" && s.id !== map.at),
    passed: map.stops.some((s) => s.been === "passed"),
    left: map.stops.some((s) => s.left !== undefined),
    pays: map.stops.some(paysTrophy),
  };
}

/** A harder fight ahead that pays a trophy beyond a plain fight's card (the Stores' trophy is its kind's own mark). */
export const paysTrophy = (s: MapStopFacts): boolean => s.been === undefined && s.pays?.relic === true && mapGlyphs()[s.kind] === "hard";

/** The room between a room and its mark, and between two marks of a queue, in design px. */
const MARK_GAP = 3;
const QUEUE_GAP = 2;

/**
 * The queue a last fight's waiting things stand in beside its room (story 6.2: "The yard's plan draws the queue at the
 * gate, one mark for each"): a mark each where `n` marks of `size` stand in `space`; else as many as stand with room for
 * the count of the rest (`more`), and at least one.
 */
export function queueOf(n: number, size: number, space: number): { readonly drawn: number; readonly more: number } {
  const fit = Math.max(1, Math.floor((space + QUEUE_GAP) / (size + QUEUE_GAP)));
  const drawn = n <= fit ? n : Math.max(1, fit - 1);
  return { drawn, more: n - drawn };
}

/**
 * A mark beside a room (page.ts `ATTR.stopMark`): his chalk arrow at a room walked past that left something; where they
 * wait, the queue of what waits there, a mark for each, with their count on the whole (`ATTR.markN`). `edge`: the
 * sheet's grid across, which the mark stays inside.
 */
function RoomMark(props: { readonly stop: string; readonly mark: "left" | "waits"; readonly n: number | null; readonly says: string; readonly room: Room; readonly middle: number; readonly edge: { readonly lo: number; readonly hi: number } }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  const size = Math.max(16, Math.round(props.room.box.h * 0.8));
  const b = props.room.box;
  // Beside the room on the side toward the sheet's middle, so a room at the sheet's edge keeps its mark on the sheet.
  const left = props.room.cx > props.middle;
  const space = left ? b.x - MARK_GAP - props.edge.lo : props.edge.hi - (b.x + b.w + MARK_GAP);
  const queue = props.mark === "waits" && props.n !== null ? queueOf(props.n, size, space) : null;
  return (
    <span
      {...tip}
      role="img"
      aria-label={props.says}
      data-stop-mark={props.mark}
      data-mark-of={props.stop}
      {...(props.n === null ? {} : { "data-mark-n": String(props.n) })}
      className="display"
      style={{ position: "absolute", ...(left ? { right: `calc(100% - ${b.x - MARK_GAP}px)` } : { left: b.x + b.w + MARK_GAP }), top: b.y + b.h / 2 - size / 2, display: "inline-flex", alignItems: "center", gap: QUEUE_GAP, height: size, color: INK.chalk, fontSize: "var(--fs-md)", whiteSpace: "nowrap" }}
    >
      {queue === null ? (
        <Glyph name={MARKS.left} size={size} />
      ) : (
        <>
          {Array.from({ length: queue.drawn }, (_, i) => (
            <span key={i} data-queued="" style={{ display: "inline-flex" }}>
              <Glyph name={MARKS.waits} size={size} />
            </span>
          ))}
          {queue.more > 0 && <span>+{queue.more}</span>}
        </>
      )}
    </span>
  );
}

/** The least a room's trophy mark is drawn: its cup's glyph then stands 16 px. */
export const PAY_MARK_LEAST = 19;

/** The trophy a room pays, on its top corner: a picture of the pay its tooltip says. */
function PayMark(props: { readonly size: number }) {
  return (
    <span aria-hidden="true" data-stop-pays="trophy" style={{ position: "absolute", right: -Math.round(props.size * 0.45), top: -Math.round(props.size * 0.45), width: props.size, height: props.size, borderRadius: "50%", background: INK.sheet, boxShadow: `0 0 0 1.5px ${INK.print}`, display: "grid", placeItems: "center", pointerEvents: "none" }}>
      <Glyph name="trophy" size={Math.round(props.size * 0.86)} />
    </span>
  );
}

/**
 * Who waits in a Hard room of the plan, by name: a room ahead is named so by the map (hard-rooms.ts `standsAt`); one behind
 * him has its case's title there, each act's under its own. Null at any other room.
 */
export function whoIn(s: MapStopFacts, g: Game, act: number): string | null {
  if (s.name === undefined || !isHardRoom(g, s.kind)) return null;
  if (s.been === undefined) return s.name;
  const kase = Object.values(g.content.cases).find((c) => c !== undefined && c.act === act && c.name === s.name);
  return kase === undefined ? null : whoWaits(g, kase.id);
}

/** What the plate on a cell's door says: an SCP's number, else the name of who is in it. */
export const plateSays = (who: string): string => /^SCP-(\d+)$/.exec(who)?.[1] ?? who;

/** The plate: its letters on a phone (a desk's are as large as is read), and in px its height over them, what a letter takes across, its two sides, and the gap to the room's own sign. */
const PLATE = { px: 12, over: 3, ch: 7 / 12, pad: 8, gap: 3 } as const;

/**
 * Where a Hard room's plate hangs, from the room's own corner: beside its sign, which moves `aside` to its left to make
 * the room, or across its foot where the room is too narrow for both (a phone's plan).
 */
export function plateAt(says: string, room: Pick<Rect, "w" | "h">, sign: number, px: number = PLATE.px): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly px: number; readonly aside: number } {
  const w = Math.round(says.length * PLATE.ch * px) + PLATE.pad;
  const h = Math.round(px + PLATE.over);
  const both = sign + PLATE.gap + w;
  if (both > room.w - 8) return { x: Math.round((room.w - w) / 2), y: room.h - 5, w, h, px, aside: 0 };
  // A little left of the middle: the room's trophy stands on its other corner.
  const left = Math.max(4, Math.round((room.w - both) / 2) - 3);
  return { x: left + sign + PLATE.gap, y: Math.round((room.h - h) / 2), w, h, px, aside: Math.round((room.w - sign) / 2) - left };
}

/**
 * The number on a Hard room's door, read without pointing at it (the coordinator, 2026-12-23: "each hard room on the map
 * carries its cell's plate with the number (173, 914), readable without a press"). `border`: the room's own line, which
 * its content is laid inside of.
 */
function CellPlate(props: { readonly says: string; readonly at: ReturnType<typeof plateAt>; readonly border: number; readonly shut: boolean }) {
  const { at } = props;
  return (
    <span aria-hidden="true" data-stop-plate={props.says} className="display" style={{ position: "absolute", left: at.x - props.border, top: at.y - props.border, width: at.w, height: at.h, boxSizing: "border-box", display: "grid", placeItems: "center", whiteSpace: "nowrap", fontSize: at.px, lineHeight: 1, letterSpacing: 0, borderRadius: 2, background: props.shut ? INK.shut : INK.print, color: props.shut ? INK.faded : INK.sheet, border: props.shut ? `1px solid ${INK.faded}` : undefined, pointerEvents: "none", zIndex: 1 }}>
      {props.says}
    </span>
  );
}

/**
 * Whether a room ahead has been named to him: a tip names a Fight that is dealt only as he enters it (steps.ts `tell`), so
 * one of those with a name before he has been there was told.
 */
export const toldRoom = (s: MapStopFacts, g: Game): boolean => s.name !== undefined && s.been === undefined && g.content.map?.kinds[s.kind]?.dealt === "entered";

/** A told name's line on its slip, and what a letter of it takes across, in px (display capitals at 11 px). */
const TOLD = { h: 18, ch: 6.8 } as const;

/**
 * Where a told name lies: at its room's foot, or across the room itself, or on its head, the first on the sheet that lies over
 * no other room (on a phone's plan the next column's rooms stand half a room lower). Level with the room's own side near
 * the sheet's edges, else about its middle, else whichever way is clear. The room it lies across is a Fight's, whose name says more than its sign does.
 */
export function toldAt(name: string, room: Room, rooms: readonly Room[], sheet: Rect): { readonly x: number; readonly y: number; readonly w: number } {
  const { box: b, cx, cy } = room;
  const w = Math.round(name.length * TOLD.ch) + 10;
  const third = (cx - sheet.x) / sheet.w;
  const [left, middle, right] = [b.x, cx - w / 2, b.x + b.w - w];
  const xs = third < 1 / 3 ? [left, middle, right] : third > 2 / 3 ? [right, middle, left] : [middle, left, right];
  const ys = [b.y + b.h - 2, cy - TOLD.h / 2, b.y + 2 - TOLD.h];
  const on = (x: number, y: number): boolean => x >= sheet.x && x + w <= sheet.x + sheet.w && y >= sheet.y && y + TOLD.h <= sheet.y + sheet.h;
  const over = (x: number, y: number): boolean => rooms.some((r) => r.id !== room.id && x < r.box.x + r.box.w - 2 && r.box.x + 2 < x + w && y < r.box.y + r.box.h - 2 && r.box.y + 2 < y + TOLD.h);
  const [x, y] = ys.flatMap((y) => xs.map((x) => [x, y] as const)).find(([x, y]) => on(x, y) && !over(x, y)) ?? [xs[0]!, ys[0]!];
  return { x, y, w };
}

/**
 * The name of a room a tip told him, on a slip of paper stuck to the room from then on. Paper and not the highlighter,
 * which the key says is a room open now. Regression (a first-time player, 2026-12-22): No Such Department's tip said "The
 * Meeting" in the log, nothing on the map said where that was, and he pointed at rooms one at a time until he found it.
 */
function ToldName(props: { readonly name: string; readonly room: Room; readonly rooms: readonly Room[]; readonly sheet: Rect; readonly shut: boolean }) {
  const at = toldAt(props.name, props.room, props.rooms, props.sheet);
  return (
    <span aria-hidden="true" data-stop-told={props.room.id} className="display" style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: TOLD.h, boxSizing: "border-box", display: "grid", placeItems: "center", transform: "rotate(-1.5deg)", whiteSpace: "nowrap", fontSize: 11, lineHeight: 1, letterSpacing: 0, background: props.shut ? INK.shut : INK.sheet, color: props.shut ? INK.faded : INK.pencil, border: `1px solid ${props.shut ? INK.faded : INK.print}`, boxShadow: props.shut ? undefined : `1px 2px 0 ${INK.faded}`, pointerEvents: "none", zIndex: 1 }}>
      {props.name}
    </span>
  );
}

/**
 * A room's tooltip line: its name, as a sentence of its own, then what it holds and pays, what it left behind and what
 * waits there, and what a click does to the course (`plot`). `titled`: its name is in the tip's title already. Regression (the lookers, T7 r5, 2026-12-12): "Win a card.
 * The Night Shift's Lockers Click to plot your course through it."
 */
export function roomLine(s: MapStopFacts, plot: string, choosing = false, titled = false): string {
  const says = s.says === undefined || s.says === "" ? "" : `${s.says.charAt(0).toUpperCase()}${s.says.slice(1)}.`;
  const named = s.name === undefined || titled ? "" : /[.!?]$/.test(s.name) ? s.name : `${s.name}.`;
  // The room he stands in while its choice is open is not done: it waits on him. Regression (G2 r1 p1, the looker-rules,
  // 2026-12-17): the Rest room he stood in said "Done." while it still offered sleep or Ruth's page.
  const been = choosing ? CHOOSING_LINE : s.name !== undefined ? "" : s.been === "taken" ? "Done." : s.been === "passed" ? "Walked past." : "";
  return [named, says, been, s.left?.says ?? "", s.waits?.says ?? "", plot].filter((x) => x !== "").join(" ");
}

/** What the room he stands in says while it waits on his choice. */
export const CHOOSING_LINE = "You're here: pick what to do here first.";

/** One room: its kind's mark in the guards' pencil; a control where it is open now (taken by its action) or ahead (plotted). */
function RoomOf(props: { readonly stop: MapStopFacts; readonly map: MapFacts; readonly room: Room; readonly state: RoomState; readonly here: boolean; readonly fighting: boolean; readonly choosing?: boolean; readonly boss?: string | null; readonly who?: string | null; readonly page?: string | null; readonly past?: number; readonly pastWord?: string; readonly leaves?: boolean; readonly planned: boolean; readonly actionKey: ActionKey | undefined; readonly glyph: GlyphName; readonly plot: (id: string) => void; readonly hit?: Rect }) {
  const s = props.stop;
  const word = props.map.kinds[s.kind] ?? s.kind;
  // The tooltip says the kind and what it holds and pays, so a harder fight says its pay before it is chosen; a room
  // stood on or walked past says its name where the plan gives one, and what it left behind.
  // The kind is the title and what it holds the line: the shell sets a title in capitals, and a whole sentence there read
  // as four lines of shouting (the first-timer, T7 r4, 2026-12-12). A room ahead says what a click does to the course.
  // An open room said "Click to go there." until 2026-12-23: two sentences are what a sign's words may be, and those say what the room gives and what it costs.
  // An open Hard room says what walking past it does (behind.ts `WALK_PAST`), and an open room that walks past another
  // says so before it is taken (B5.24-harder-shown: what a way costs is drawn on the choice).
  const leaves = (props.past ?? 0) > 0 ? walksPastLine(props.past!, props.pastWord ?? "Hard fight", props.leaves === true) : props.leaves === true ? WALK_PAST : "";
  const plot = props.state === "ahead" ? (props.planned ? "It's on your course: click to take it off." : "Click to plot your course through it.") : props.state === "open" && props.actionKey !== undefined ? leaves : "";
  // Who waits in a Hard room, and nothing about how it is won (hard-rooms.ts).
  const who = props.who ?? null;
  const line = roomLine(s, plot, props.choosing === true, who !== null && who === s.name);
  // A harder room keeps its pay in its title, short, so it is said on the choice itself (B5.24-harder-shown; the gate's
  // screen.harder-way reads a way's own words and its tooltip's title).
  // The act's last stop names who waits there, as its page by the stair does (G2 r1 p1, the looker-screen: it said "Boss").
  // Its wiki page where its kind is one of the game's terms (LN496: a Rest room, the Shop); `data-thing`, shell-things'.
  // Any other room's is the map's, which says what each sign is and answers what the red ring means.
  // The act's last stop: the page of who waits there (`page`, its boss's), where the wiki holds one. A finger's hold on
  // the stop opens its words, whose WIKI opens that page (the stop's tap goes there; beast-wiki verify r2, 2026-12-20).
  const thing = s.kind === "rest" ? "t:rest" : s.kind === "shop" ? "t:shop" : (props.page ?? "t:map");
  const about = [who ?? props.boss ?? "", paysTrophy(s) ? "pays a trophy" : ""].filter((x) => x !== "").join(", ");
  const tip = useSaid({ title: about === "" ? word : `${word}: ${about}`, line });
  const read = useRead();
  const b = props.room.box;
  const look: CSSProperties = {
    position: "absolute",
    left: b.x,
    top: b.y,
    width: b.w,
    height: b.h,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: 2,
    textTransform: "none",
    background: props.state === "open" ? INK.highlighter : props.state === "shut" ? INK.shut : INK.sheet,
    color: props.state === "shut" ? INK.faded : INK.pencil,
    border: `${props.state === "open" ? 3 : 2}px solid ${props.state === "shut" ? INK.faded : INK.print}`,
    boxShadow: props.planned ? `0 0 0 3px ${INK.chalk}` : undefined,
  };
  const attrs: Record<string, string> = { "data-thing": thing, "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (props.state === "open" ? "next" : props.state === "shut" ? "shut" : "ahead"), ...(props.here ? { "aria-current": "location" } : {}) };
  // What a harder room pays beyond a plain one, drawn on it before it is chosen (B5.24-harder-shown): a trophy on its
  // corner. Regression (the looker-rules, T7 r2, 2026-12-11): a Hard room showed the guards' ringed cross and nothing
  // else; "win a trophy and a card" was in its tooltip alone.
  // Big enough that the cup reads as a cup. Regression (the looker-screen, T7 r5, 2026-12-12): at 1024 by 768 the 14 px
  // mark drew an 11 px glyph that read as an hourglass.
  const pays = paysTrophy(s) ? <PayMark size={Math.max(PAY_MARK_LEAST, Math.round(b.h * 0.62))} /> : null;
  const size = Math.max(14, Math.round((props.hit === undefined ? b.h : Math.min(b.w, b.h)) * 0.72));
  const plate = who === null ? null : plateAt(plateSays(who), b, size, read(PLATE.px));
  const sign = <Glyph name={props.glyph} size={size} title={word} />;
  const glyph = (
    <>
      {plate === null || plate.aside === 0 ? sign : <span style={{ display: "inline-flex", transform: `translateX(${-plate.aside}px)` }}>{sign}</span>}
      {pays}
      {plate !== null && <CellPlate says={plateSays(who!)} at={plate} border={props.state === "open" ? 3 : 2} shut={props.state === "shut"} />}
    </>
  );
  // His chalk on the door: one tally on a room he cleared, a bar across the foot of one he walked past. The room he is
  // fighting in is not cleared yet. Regression (the looker-screen, T7 r3, 2026-12-12): opened in a fight, the map drawer
  // drew the room being fought with the cleared tally before the fight was won.
  const cleared = props.state === "taken" && !(props.here && props.fighting);
  const chalk = cleared || s.been === "passed" ? <span aria-hidden="true" data-chalk={cleared ? "cleared" : "passed"} data-chalk-of={s.id} style={{ position: "absolute", left: cleared ? b.x + b.w - 10 : b.x + 4, top: cleared ? b.y + 3 : b.y + b.h - 2, width: cleared ? 3 : b.w - 8, height: cleared ? b.h - 6 : 3, borderRadius: 2, background: INK.chalk, transform: cleared ? "rotate(12deg)" : undefined, pointerEvents: "none" }} /> : null;
  const label = `${props.here ? "You are here: " : ""}${word}${who === null ? "" : `: ${who}`}`;
  // On a phone (`hit`) what a finger takes is a finger's size and the room is drawn inside it (PlanAcross).
  const h = props.hit;
  const outer: CSSProperties = h === undefined ? look : { position: "absolute", left: h.x, top: h.y, width: h.w, height: h.h, minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", boxShadow: "none", outline: "none" };
  const drawn = h === undefined ? glyph : <span aria-hidden="true" style={{ ...look, left: b.x - h.x, top: b.y - h.y }}>{glyph}</span>;
  const body =
    props.actionKey !== undefined ? (
      <ActionButton actionKey={props.actionKey} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={outer}>
        {drawn}
      </ActionButton>
    ) : props.state === "ahead" ? (
      <UiButton onClick={() => props.plot(s.id)} selected={props.planned} label={label} control={`plot-${s.id}`} tip={tip} attrs={attrs} style={outer}>
        {drawn}
      </UiButton>
    ) : (
      <div {...attrs} {...tip} role="img" aria-label={label} style={outer}>
        {drawn}
      </div>
    );
  return (
    <>
      {body}
      {chalk}
    </>
  );
}

/**
 * The plan of the floor (packet section 4), at `w` by `h`: the sheet, its corridors and rooms, his face pinned where he
 * is, what the route left behind, and the key beside it where there is room. `open`: the rooms he may enter now, each by
 * the legal action that takes it; empty, the plan is looked at (the drawer) and nothing on it is taken. `game`: the game
 * the plan's act is read from (its place, the run's acts, the boss's page); absent, the one `planOf` read the plan with.
 * `over`: what the page says or asks over the
 * plan for a moment (`OverPlan`). `legend` false: the key beside the sheet is not drawn, and its room stays its own, so
 * the sheet never moves as it comes.
 */
export function SitePlan(props: { readonly over?: ReactNode; readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly w: number; readonly h: number; readonly act: number; readonly legend?: boolean; readonly fighting?: boolean; readonly choosing?: boolean; /** The room he is on his way to as the step to it is told (plan-walk.tsx). */ readonly walks?: string | null; readonly block?: readonly BlockCell[]; readonly game?: Game }) {
  const { map } = props;
  const g = props.game ?? planGame(map);
  const keyW = 196;
  const cards = props.legend !== false;
  const gap = 18;
  const side = sidesOf(props.w, props.h, keyW, (props.block ?? []).length);
  const withKey = side.key;
  const sheetW = props.w - (side.key ? keyW + gap : 0) - (side.block ? BLOCK_W + gap : 0);
  const sheet = sheetOf(map, sheetW, props.h, g);
  const glyphs = mapGlyphs(g, props.act);
  const [course, toggle] = useCourse(map);
  const [over, setOver] = useState<string | null>(null);
  const lit = over === null ? null : roadsOf(map, over);
  const pointed = (e: { readonly target: EventTarget }) => setOver(e.target instanceof Element ? (e.target.closest("[data-stop]")?.getAttribute("data-stop") ?? null) : null);
  // The room he is on his way to is lit until he is in it.
  const open = new Set([...Object.keys(props.open), ...(props.walks == null ? [] : [props.walks])]);
  const reach = reachOf(map);
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const state = (id: string): RoomState => roomState(byId.get(id)!, open, reach);
  // A corridor is dashed where the course walks it: from where he stands to its first room, then room to room.
  const legs = new Set([map.at, ...course].flatMap((a, i, xs) => (i + 1 < xs.length && a !== null ? [`${a}>${xs[i + 1]}`] : [])));
  const onCourse = (a: string, b: string) => legs.has(`${a}>${b}`);
  const here = map.at === null ? null : (sheet.rooms.get(map.at) ?? null);
  const lines = corridorsOf(map, sheet);
  const cw = corridorWidths(lines);
  // The hover's words keep off the rooms next to the one pointed at, whose signs its lit corridors lead to.
  const near = over === null ? [] : map.paths.filter(([a, b]) => (a === over || b === over) && lit?.has(`${a}>${b}`) === true).flatMap((ends) => ends.flatMap((id) => sheet.rooms.get(id)?.box ?? []));
  const keep = near.length === 0 ? null : { x: Math.min(...near.map((r) => r.x)), y: Math.min(...near.map((r) => r.y)), r: Math.max(...near.map((r) => r.x + r.w)), b: Math.max(...near.map((r) => r.y + r.h)) };
  const face = 26;
  const pin = (r: Room): Point => ((at) => ({ x: at.x + face / 2, y: at.y + face / 2 }))(faceAt(r.box, sheet.grid, face));
  const goes = props.walks == null ? undefined : sheet.rooms.get(props.walks), line = map.at === null || goes === undefined ? undefined : lines.get(`${map.at}>${goes.id}`);
  const way: Way | null = here === null || goes === undefined || line === undefined ? null : { to: goes.id, line, from: pin(here), pinned: pin(goes), least: sheet.grid.x + face / 2 };
  const plan = useRef<HTMLDivElement>(null);
  useWalks(plan, way);
  const p = sheet.paper;
  // The boss's page, pinned beside the act's last stop: the stair, and in the gate's act the gate (story 6.1).
  const lastStop = map.stops.find((s) => s.kind === LAST_STOP);
  const lastRoom = lastStop === undefined ? undefined : sheet.rooms.get(lastStop.id);
  const last = planLast(map, g, props.act);
  const page = useBossPage(g, last, lastRoom);
  const middle = sheet.grid.x + sheet.grid.w / 2;
  const edge = { lo: sheet.grid.x, hi: sheet.grid.x + sheet.grid.w };
  return (
    <div className="row" style={{ width: props.w, height: props.h, gap, alignItems: "stretch", justifyContent: "center", flexWrap: "nowrap", flex: "none" }}>
      {withKey && (
        <div className="col" style={{ width: keyW, flex: "none", gap, alignItems: "stretch" }}>
          {cards && <Key map={map} glyphs={glyphs} w={keyW} game={g} />}
        </div>
      )}
      <div ref={plan} data-region="map" onPointerOver={pointed} onPointerLeave={() => setOver(null)} onFocus={pointed} onBlur={() => setOver(null)} style={{ position: "relative", width: sheetW, height: props.h, flex: "none" }}>
        {/* The act's sheet, by the art key of its plan (shape.tsx `ART.plan`), which the 3D redo may paint (LN193). */}
        <img alt="" aria-hidden="true" draggable={false} data-plan-sheet={ART.plan(props.act)} {...(page === null ? {} : { "data-boss-page": page.title ?? "" })} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sheetSvg(sheet, props.act, g, page))}`} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, display: "block" }} />
        <svg width={sheetW} height={props.h} viewBox={`0 0 ${sheetW} ${props.h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {/* The corridors: the plan's print under its pale blue tint; one out of reach washed grey. Each is drawn whole
              in turn over a margin of the sheet's paper, the shut ones first, so where two cross the later passes over the
              earlier with a break either side, and a crossing never reads as a join. Regression (the first-timer, T7 r7,
              2026-12-12): every print was drawn under every tint, so crossing corridors ran together, and the fight at 3D
              read as leading to the Rest above it. */}
          {[...corridorOrder(map.paths, (a, b) => state(a) === "shut" || state(b) === "shut")].sort(([a, b], [c, d]) => Number(lit?.has(`${a}>${b}`) ?? false) - Number(lit?.has(`${c}>${d}`) ?? false)).map(([a, b]) => {
            const pts = lines.get(`${a}>${b}`);
            if (pts === undefined) return null;
            const shut = state(a) === "shut" || state(b) === "shut";
            const at = pointsOf(pts);
            const bright = lit?.has(`${a}>${b}`) === true;
            return (
              <g key={`${a}>${b}`} data-corridor={`${a}>${b}`} {...(bright ? { "data-lit": "" } : {})} opacity={lit !== null && !bright ? 0.3 : 1}>
                <polyline data-corridor-casing="" points={at} fill="none" stroke={INK.sheet} strokeWidth={cw.casing} strokeLinejoin="round" strokeLinecap="butt" />
                <polyline points={at} fill="none" stroke={shut ? INK.faded : INK.print} strokeWidth={cw.print} strokeLinejoin="round" strokeLinecap="round" opacity={shut ? 0.35 : 1} />
                <polyline data-path={`${a}>${b}`} points={at} fill="none" stroke={bright ? INK.highlighter : shut ? INK.shut : INK.corridor} strokeWidth={cw.tint} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          })}
          {/* The way taken in his chalk, and the course he plots in chalk dashes. */}
          {map.paths.map(([a, b]) => {
            const pts = lines.get(`${a}>${b}`);
            if (pts === undefined) return null;
            const walked = byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken";
            const plotted = !walked && onCourse(a, b);
            if (!walked && !plotted) return null;
            return <polyline key={`chalk:${a}>${b}`} points={pointsOf(pts)} fill="none" stroke={INK.chalk} strokeWidth={Math.max(1.5, cw.chalk)} strokeDasharray={plotted ? "8 6" : undefined} strokeLinejoin="round" strokeLinecap="round" />;
          })}
          <Walked way={way} ink={INK.chalk} wide={Math.max(1.5, cw.chalk)} />
        </svg>
        {map.stops.map((s) => {
          const room = sheet.rooms.get(s.id);
          if (room === undefined) return null;
          const past = props.open[s.id] === undefined ? 0 : walksPast(g, map, s.id).length;
          const boss = s.kind === LAST_STOP ? (bossOf(g, last)?.name ?? null) : null;
          return <RoomOf key={s.id} stop={s} map={map} room={room} boss={boss} who={whoIn(s, g, props.act)} page={s.kind === LAST_STOP ? bossThing(g, last) : null} state={state(s.id)} here={map.at === s.id} fighting={props.fighting === true} choosing={props.choosing === true && map.at === s.id} past={past} pastWord={map.kinds[[...leavingKinds(g, map)][0] ?? ""] ?? "Hard fight"} leaves={props.open[s.id] !== undefined && leavingKinds(g, map).has(s.kind)} planned={course.includes(s.id)} actionKey={props.open[s.id]} glyph={glyphs[s.kind] ?? "fight"} plot={toggle} />;
        })}
        {/* What the route left behind, beside the rooms, never washed with a room walked past (BRIEF 5.27). */}
        {map.stops.flatMap((s) => {
          const room = sheet.rooms.get(s.id);
          if (room === undefined) return [];
          return [
            ...(s.left === undefined ? [] : [<RoomMark key={`${s.id}:left`} stop={s.id} mark="left" n={null} says={s.left.says} room={room} middle={middle} edge={edge} />]),
            ...(s.waits === undefined ? [] : [<RoomMark key={`${s.id}:waits`} stop={s.id} mark="waits" n={s.waits.n} says={s.waits.says} room={room} middle={middle} edge={edge} />]),
          ];
        })}
        {map.stops.map((s) => {
          const room = sheet.rooms.get(s.id);
          return room !== undefined && toldRoom(s, g) && <ToldName key={`${s.id}:told`} name={s.name!} room={room} rooms={[...sheet.rooms.values()]} sheet={sheet.grid} shut={state(s.id) === "shut"} />;
        })}
        {keep !== null && <div data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left: keep.x, top: keep.y, width: keep.r - keep.x, height: keep.b - keep.y, pointerEvents: "none" }} />}
        {page !== null && <BossSpot page={page} box={bossPageOf(sheet, page)} thing={bossThing(g, last)} g={g} />}
        {props.over != null && <OverPlan paper={p} low={map.at === null || (byId.get(map.at)?.row ?? 0) < 2}>{props.over}</OverPlan>}
        {/* His face, pinned on the room he stands in. */}
        {here !== null && (
          <span aria-hidden="true" data-here-face="" style={{ position: "absolute", left: faceAt(here.box, sheet.grid, face).x, top: faceAt(here.box, sheet.grid, face).y, width: face, height: face, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 2px ${INK.chalk}`, pointerEvents: "none" }}>
            <Art artKey={ART.face} w={face} h={face} fit="cover" />
          </span>
        )}
      </div>
      {side.block && (cards ? <BlockCard block={props.block ?? []} w={BLOCK_W} h={props.h} game={g} /> : <div style={{ width: BLOCK_W, flex: "none" }} />)}
    </div>
  );
}

/**
 * What the page says or asks for a moment, on the sheet itself, so that no room moves as it comes and goes: in the empty
 * corner of the sheet's foot, beside the act's first room, or, while he is `low` on the sheet himself, in the one beside
 * the boss's page. Regression (a fresh player, 2026-12-23): a Rest room's choice and then the +21 of his sleep each took a row
 * over the sheet, so the map went down and up again, and a click where a room had just been fell on nothing.
 */
function OverPlan(props: { readonly paper: Rect; readonly low: boolean; readonly children: ReactNode }) {
  const { paper: p } = props;
  const at: CSSProperties = props.low ? { left: p.x + MARGIN.left + 6, top: p.y + MARGIN.top + 6 } : { left: p.x + MARGIN.left + 6, bottom: MARGIN.bottom };
  return (
    <div data-over-plan="" style={{ position: "absolute", ...at, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "max-content", zIndex: 2 }}>
      {props.children}
    </div>
  );
}

/** The boss's page's own words: who it is, and how it fights in a sentence. The rest is on its wiki page, a press away. */
function BossSpot(props: { readonly page: BossPage; readonly box: Rect; readonly thing: string | null; readonly g: Game; readonly children?: ReactNode }) {
  const enemy = props.page.figure?.replace(/^enemy\//, "");
  const trait = enemy === undefined ? undefined : (props.g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[enemy]?.traits?.[0];
  const fights = trait === undefined ? enemy === undefined ? null : saysOf(enemy, false) : `${trait.name}: ${firstSentence(trait.says)}`;
  const tip = useTip({ title: `Boss: ${props.page.title ?? ""}`, line: `The act's last fight.${fights === null ? "" : ` ${fights}`}` }, { focusable: false });
  const b = props.box;
  return <div {...tip} {...(props.thing === null ? {} : { "data-thing": props.thing })} data-boss-spot="" role="img" aria-label={`Boss: ${props.page.title ?? ""}`} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h }}>{props.children}</div>;
}

/** Over an act's last two rooms, each alone in the middle of a phone's plan: where its boss stands, on the last of them (2026-12-24). */
export function overLastRooms(w: number, rooms: readonly Rect[]): Rect {
  const air = 4, x = Math.min(...rooms.map((r) => r.x)), foot = Math.min(...rooms.map((r) => r.y)) - air;
  const h = Math.min(foot - air, 96);
  return { x, y: foot - h, w: w - air - x, h };
}

/** Where a room of the plan across stands (phone/pages.tsx `PlanGeometry`): what a finger takes and the room drawn in it, by row and column. */
export type AcrossGeometry = { readonly pitch: { readonly x: number; readonly y: number }; at(row: number, col: number): Rect; drawnAt(row: number, col: number): Rect };

/** A named room alone in its row stands this many column pitches tall across (coordinator's choice a, the YARD kit's stage 2). */
export const WIDE_ACROSS = 3.4;

/**
 * The plan drawn across on a phone (the YARD kit, beast stage 2, 2026-12-19; phone/pages.tsx `phonePlanGeometry`): the
 * act's first row at the left and its last at the right, each row's rooms down its column, on the sheet's paper; each
 * room the desk's (its kind's mark, its state's ink, its words, a tap takes it or plots the course through it) inside a
 * finger's room; the corridors straight from a room's right side to the next row's left; the way taken in his chalk, the
 * course in chalk dashes, his face on the room he stands in. The key is a tap away (`PlanKey`); what the route left
 * behind is in each room's words.
 */
export function PlanAcross(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly box: Rect; readonly geometry: AcrossGeometry; readonly act: number; readonly fighting?: boolean; readonly choosing?: boolean; /** As the desk's (`SitePlan`). */ readonly walks?: string | null; readonly game?: Game }) {
  const { map, box, geometry: geo } = props;
  const g = props.game ?? planGame(map), last = planLast(map, g, props.act);
  const glyphs = mapGlyphs(g, props.act);
  const [course, toggle] = useCourse(map);
  // The room he is on his way to is lit until he is in it.
  const open = new Set([...Object.keys(props.open), ...(props.walks == null ? [] : [props.walks])]);
  const reach = reachOf(map);
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const state = (id: string): RoomState => roomState(byId.get(id)!, open, reach);
  const legs = new Set([map.at, ...course].flatMap((a, i, xs) => (i + 1 < xs.length && a !== null ? [`${a}>${xs[i + 1]}`] : [])));
  const rel = (r: Rect): Rect => ({ x: r.x - box.x, y: r.y - box.y, w: r.w, h: r.h });
  const rooms = new Map<string, { readonly room: Room; readonly hit: Rect }>();
  const rows = new Map<number, MapStopFacts[]>();
  for (const s of map.stops) rows.set(s.row ?? 0, [...(rows.get(s.row ?? 0) ?? []), s]);
  for (const [row, stops] of rows) {
    const cols = columnsOf(stops.length);
    [...stops].sort((a, b) => (a.col ?? 0) - (b.col ?? 0)).forEach((s, i) => {
      const wide = stops.length === 1 && g.content.map?.kinds[s.kind]?.named === true;
      let hit = rel(geo.at(row, cols[i]!));
      let drawn = rel(geo.drawnAt(row, cols[i]!));
      if (wide) {
        const h = Math.min(box.h, Math.round(WIDE_ACROSS * geo.pitch.y));
        const cy = drawn.y + drawn.h / 2;
        drawn = { ...drawn, y: Math.round(cy - h / 2), h };
        hit = { ...hit, y: drawn.y, h: Math.max(hit.h, h) };
      }
      rooms.set(s.id, { room: { id: s.id, box: drawn, cx: drawn.x + drawn.w / 2, cy: drawn.y + drawn.h / 2, wide }, hit });
    });
  }
  const ends = (a: string, b: string): CorridorLine | null => {
    const p = rooms.get(a)?.room;
    const q = rooms.get(b)?.room;
    if (p === undefined || q === undefined) return null;
    const [l, r] = p.box.x <= q.box.x ? [p, q] : [q, p];
    return [[l.box.x + l.box.w, l.cy], [r.box.x, r.cy]];
  };
  const line = (a: string, b: string): string | null => ends(a, b)?.map((c) => c.join(",")).join(" ") ?? null;
  const here = map.at === null ? null : (rooms.get(map.at)?.room ?? null);
  const face = 24;
  const pin = (r: Room): Point => ({ x: r.box.x + face / 6, y: r.box.y + face / 6 });
  const goes = props.walks == null ? undefined : rooms.get(props.walks)?.room, corridor = map.at === null || goes === undefined ? null : ends(map.at, goes.id);
  const way: Way | null = here === null || goes === undefined || corridor === null ? null : { to: goes.id, line: corridor, from: pin(here), pinned: pin(goes) };
  const plan = useRef<HTMLDivElement>(null);
  useWalks(plan, way);
  const past = (id: string): number => (props.open[id] === undefined ? 0 : walksPast(g, map, id).length);
  // A phone has no room for the boss's page of a desk's plan: he stands there himself. The Doorman does already, on every act's (how-he-comes.tsx).
  const lastRow = Math.max(...rows.keys()), lastRooms = [lastRow - 1, lastRow].flatMap((row) => (rows.get(row) ?? []).map((s) => rooms.get(s.id)!.room));
  const page = useBossPage(g, last, last === undefined || caseDataOf(g, last.id).gate !== undefined ? undefined : lastRooms.at(-1));
  return (
    <div ref={plan} data-region="map" data-plan-across="" style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, background: INK.sheet, borderRadius: 4, boxShadow: `2px 3px 0 ${INK.faded}` }}>
      <svg width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {corridorOrder(map.paths, (a, b) => state(a) === "shut" || state(b) === "shut").map(([a, b]) => {
          const at = line(a, b);
          if (at === null) return null;
          const shut = state(a) === "shut" || state(b) === "shut";
          return (
            <g key={`${a}>${b}`} data-corridor={`${a}>${b}`}>
              <polyline data-corridor-casing="" points={at} fill="none" stroke={INK.sheet} strokeWidth={7} strokeLinecap="butt" />
              <polyline points={at} fill="none" stroke={shut ? INK.faded : INK.print} strokeWidth={5} strokeLinecap="round" opacity={shut ? 0.35 : 1} />
              <polyline data-path={`${a}>${b}`} points={at} fill="none" stroke={shut ? INK.shut : INK.corridor} strokeWidth={3} strokeLinecap="round" />
            </g>
          );
        })}
        {map.paths.map(([a, b]) => {
          const at = line(a, b);
          if (at === null) return null;
          const walked = byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken";
          const plotted = !walked && legs.has(`${a}>${b}`);
          if (!walked && !plotted) return null;
          return <polyline key={`chalk:${a}>${b}`} points={at} fill="none" stroke={INK.chalk} strokeWidth={2.5} strokeDasharray={plotted ? "7 5" : undefined} strokeLinecap="round" />;
        })}
        <Walked way={way} ink={INK.chalk} wide={2.5} />
      </svg>
      {map.stops.map((s) => {
        const r = rooms.get(s.id);
        if (r === undefined) return null;
        const boss = s.kind === LAST_STOP ? (bossOf(g, last)?.name ?? null) : null;
        return <RoomOf key={s.id} stop={s} map={map} room={r.room} hit={r.hit} boss={boss} who={whoIn(s, g, props.act)} page={s.kind === LAST_STOP ? bossThing(g, last) : null} state={state(s.id)} here={map.at === s.id} fighting={props.fighting === true} choosing={props.choosing === true && map.at === s.id} past={past(s.id)} pastWord={map.kinds[[...leavingKinds(g, map)][0] ?? ""] ?? "Hard fight"} leaves={props.open[s.id] !== undefined && leavingKinds(g, map).has(s.kind)} planned={course.includes(s.id)} actionKey={props.open[s.id]} glyph={glyphs[s.kind] ?? "fight"} plot={toggle} />;
      })}
      {map.stops.map((s) => {
        const r = rooms.get(s.id);
        return r !== undefined && toldRoom(s, g) && <ToldName key={`${s.id}:told`} name={s.name!} room={r.room} rooms={[...rooms.values()].map((x) => x.room)} sheet={{ ...box, x: 0, y: 0 }} shut={state(s.id) === "shut"} />;
      })}
      {page !== null && (
        <BossSpot page={page} box={overLastRooms(box.w, lastRooms.map((r) => r.box))} thing={bossThing(g, last)} g={g}>
          {typeof page.still === "object" && <img alt="" draggable={false} src={page.still.url} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "100% 100%" }} />}
        </BossSpot>
      )}
      {here !== null && (
        <span aria-hidden="true" data-here-face="" style={{ position: "absolute", left: here.box.x - face / 3, top: here.box.y - face / 3, width: face, height: face, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 2px ${INK.chalk}`, pointerEvents: "none", zIndex: 1 }}>
          <Art artKey={ART.face} w={face} h={face} fit="cover" />
        </span>
      )}
    </div>
  );
}

/** The plan's key (the index card beside the desk's plan), for the phone's key popout. */
export function PlanKey(props: { readonly map: MapFacts; readonly act: number; readonly game?: Game }) {
  const g = props.game ?? planGame(props.map);
  return <Key map={props.map} glyphs={mapGlyphs(g, props.act)} w={196} game={g} />;
}

/**
 * Where his face is pinned on the room he stands in: on its top left corner, or on its top right where the left would
 * stand in the margin of row numbers. Regression (T7 r10 p1, looker-screen 8, 2026-12-15): in the map drawer at 1280 by
 * 720 his face on a room in column A covered the row number 3.
 */
export function faceAt(room: Rect, grid: Rect, face: number): { readonly x: number; readonly y: number } {
  const left = room.x - face / 2;
  return { x: left >= grid.x ? left : room.x + room.w - face / 2, y: room.y - face / 2 };
}

/**
 * Which cards stand beside the sheet in a box of `w` by `h`: the key at its left where the sheet keeps its height with it,
 * and his block at its right where it keeps it with both. The sheet keeps at least this share of its own width.
 */
export function sidesOf(w: number, h: number, keyW: number, cells: number): { readonly key: boolean; readonly block: boolean } {
  const least = h * SHEET_ASPECT * 0.85;
  const gap = 18;
  const key = keyW > 0 && w - keyW - gap >= least;
  return { key, block: key && cells > 0 && w - keyW - BLOCK_W - 2 * gap >= least };
}

// ---- his block ----------------------------------------------------------------------------------------------------------

/** The block's index card's width, a cell's chip, and the gaps between them, in design px. */
export const BLOCK_W = 156;
const CELL = 40;
const CELL_GAP = 6;
const CELL_PAD = 10;
/** A chip's days strip under its cell, and the card's heading. */
const DAYS_H = 16;
const BLOCK_HEAD = 34;
/** The most days drawn as his chalk tally: more stand as a number beside the days glyph (a hundred marks read as hatching). */
export const TALLY_MOST = 10;

/** How many cells stand on the card in a row, and how many rows fit in `h`: the rest are counted on its last chip. */
export function blockFit(n: number, h: number): { readonly perRow: number; readonly shown: number } {
  const perRow = Math.max(1, Math.floor((BLOCK_W - 2 * CELL_PAD + CELL_GAP) / (CELL + CELL_GAP)));
  const rows = Math.max(1, Math.floor((h - BLOCK_HEAD - 2 * CELL_PAD + CELL_GAP) / (CELL + DAYS_H + CELL_GAP)));
  const room = perRow * rows;
  return { perRow, shown: n <= room ? n : room - 1 };
}

/** A thing's name by its content id ("Hall Moth"), as the game the run is on names it. */
const thingName = (id: string, g: Game): string => (g.content.enemies as Readonly<Record<string, { readonly name: string } | undefined>>)[id]?.name ?? id;

/**
 * What the days on a door are for: his record, and nothing else reads them (mechanics/types.ts). Regression (a fresh
 * player on Hard, 2026-12-22, shot 0050): the tip said that days are chalked and how, and not what for.
 */
const DAYS_ARE = "they are your record of how long it has been in";

/**
 * What a cell of his block says when pointed at (synthesis 5; LN171, LN181): who is in it, how many days, and what puts
 * a day on its door. The owner could not say what the days on the pen's door did ("I still don't understand what the
 * tallies do."): a day is a record now, and said as one (`DAYS_ARE`). No word says it does nothing (LN207's rule for the
 * fallen, held for the days too: T7 r10 p1, 2026-12-15).
 */
export function cellTip(c: BlockCell, g: Game = game): { readonly title: string; readonly line: string } {
  const names = list(c.kinds.map((k) => thingName(k, g)));
  const days = `${c.days} ${c.days === 1 ? "day" : "days"}`;
  const how = c.hundred ? "A Hundred Days chalked a hundred on its door, and you chalk one more for each row of the plan you climb" : "You chalk one on its door for each row of the plan you climb";
  return { title: names === "" ? `${c.heads} locked up` : names, line: `Locked up ${days}. ${how}: ${DAYS_ARE}.` };
}

/** One cell of his block: its door with the heads behind it, and under it the days as his chalk tally. `lit`: after the run, whether its lamp is on yet, and how far the others' have come (lights-up.tsx). */
function CellChip(props: { readonly cell: BlockCell; readonly i: number; readonly game: Game; readonly lit?: Lit | undefined }) {
  const c = props.cell;
  const lit = props.lit === undefined || props.i < props.lit.n, moves = props.lit?.moves === true;
  const said = cellTip(c, props.game);
  const tip = useTip(said, { focusable: false });
  const drawn = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return (
    <span {...tip} role="img" aria-label={`${said.title}: ${c.days} days`} data-block-cell={props.i} className="col" style={{ width: CELL, alignItems: "center", gap: 0 }}>
      <span className="display" style={{ position: "relative", width: CELL, height: CELL, display: "grid", placeItems: "center", background: INK.sheet, border: `1.5px solid ${INK.print}`, boxSizing: "border-box", color: INK.chalk, fontSize: "var(--fs-lg)", lineHeight: 1 }}>
        <img alt="" aria-hidden="true" draggable={false} src={drawn(look.cell({ w: CELL, h: CELL }))} style={{ position: "absolute", inset: 0, width: CELL, height: CELL, opacity: 0.55 }} />
        <span data-value-of={VALUE.cellHeads(props.i)} style={{ position: "relative" }}>
          {c.heads}
        </span>
        {props.lit !== undefined && (
          <>
            <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: PALETTE.ink, ...darkOver(lit, moves) }} />
            <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: `linear-gradient(${LAMP.near}, ${LAMP.far})`, ...lightIn(lit, moves) }} />
          </>
        )}
      </span>
      <span className="row" style={{ ...(props.lit === undefined ? {} : chalked(lit, moves)), height: DAYS_H, gap: 2, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", color: INK.chalk, fontSize: "var(--fs-sm)" }}>
        {c.days >= 1 && c.days <= TALLY_MOST ? <img alt="" aria-hidden="true" draggable={false} src={drawn(look.tally(c.days)({ w: 20, h: DAYS_H - 4 }))} style={{ width: 20, height: DAYS_H - 4 }} /> : <Glyph name="days" size={DAYS_H - 2} />}
        <span data-value-of={VALUE.cellDays(props.i)}>{c.days}</span>
      </span>
    </span>
  );
}

/** The block card's heading's words, and its last chip's for the cells past what it holds. */
export const LOCKED_UP = { title: "Locked up", line: "Every door you've shut this run: how many are behind it, and the days they've been in. The days are your record, one for each row of the plan you climb." } as const;
export const moreCells = (more: number): { readonly title: string; readonly line: string } => ({ title: `${more} more cells`, line: "" });

/**
 * His block between fights (synthesis 5 and 12.3; LN171, LN181), on an index card beside the plan: each cell he has
 * shut, its heads behind its door and its days chalked under it. The only place a day is drawn: nothing on a fight's
 * screen is called a day. Cells past what the card holds are counted on its last chip.
 */
export function BlockCard(props: { readonly block: readonly BlockCell[]; readonly w: number; readonly h: number; readonly game?: Game; /** After the run: how far its lamps have come. */ readonly lit?: Lit | undefined }) {
  const fit = blockFit(props.block.length, props.h);
  const more = props.block.length - fit.shown;
  const head = useTip(LOCKED_UP, { focusable: false });
  const moreTip = useTip(moreCells(more), { focusable: false });
  return (
    <div data-region="block" className="col" style={{ width: props.w, flex: "none", alignSelf: "flex-start", gap: CELL_GAP, padding: CELL_PAD, boxSizing: "border-box", background: INK.sheet, color: INK.pencil, border: `1px solid ${INK.faded}`, boxShadow: `2px 3px 0 ${INK.faded}` }}>
      {props.lit !== undefined && <style>{LAMPS_CSS}</style>}
      {/* On one line, as the key's heading is. Regression (seen on the pages, 2026-12-22): a glyph beside it left the
          words 108 px, and "UP" stood on a second line over the first cell. */}
      <span {...head} className="display" style={{ display: "inline-flex", alignItems: "center", height: BLOCK_HEAD - CELL_GAP, fontSize: "var(--fs-lg)", whiteSpace: "nowrap" }}>
        Locked up
      </span>
      <div className="row" style={{ gap: CELL_GAP, flexWrap: "wrap", width: fit.perRow * (CELL + CELL_GAP) - CELL_GAP }}>
        {props.block.slice(0, fit.shown).map((c, i) => (
          <CellChip key={i} cell={c} i={i} game={props.game ?? game} lit={props.lit} />
        ))}
        {more > 0 && (
          <span {...moreTip} role="img" aria-label={`${more} more cells`} className="display" style={{ width: CELL, height: CELL, display: "grid", placeItems: "center", border: `1.5px dashed ${INK.print}`, boxSizing: "border-box", color: INK.chalk, fontSize: "var(--fs-md)" }}>
            +{more}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * The run bar's count of his cells between fights (synthesis 12.3: the run line's "cells 9"), with what it is behind its
 * hover; nothing before the first door shuts.
 */
export function CellsItem(props: { readonly block: readonly BlockCell[]; readonly valueOf: string | undefined }) {
  const n = props.block.length;
  if (n === 0) return null;
  const heads = props.block.reduce((a, c) => a + c.heads, 0);
  return <BarItem glyph="cell" n={n} valueOf={props.valueOf} label={`Cells: ${n}`} tip={{ title: `${n} ${n === 1 ? "cell" : "cells"} locked up`, line: `Every door you've shut this run: ${heads} locked up behind ${n === 1 ? "it" : "them"}.` }} />;
}
