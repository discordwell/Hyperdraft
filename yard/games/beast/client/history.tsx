// Past videos and the Site's book (the G2 architect, 2026-12-17; screens.json "Run history and compendium", changed:
// "Past runs are his past videos. Each replays as its three plans, with his chalk route and a mark on every door that
// run shut. The compendium is the Site's book: a page a thing, in the file's flat voice, for every kind this player has
// caged."; story 6.1, "The record": "At the end of a run the three plans are its history").
//
// What a device keeps (shape.tsx `History`) rides `Slice.device` (packages/shell/src/game.ts; ask delve G2-device-flags,
// answered): read into the local state as each run and the title begin, written as it changes in a run, never from a
// frame or a test's fixture. The plans of the acts a run has left ride its save (`Slice.kept`), since the observation
// holds only the act it is in. The cover opens both drawers (cover.tsx), drawn only where the device has something to
// show, so neither is a page with nothing on it.
//
// A past plan is a picture of the plan as he left it: it carries none of the page contract's stop or path attributes
// (`ATTR.stop`, `ATTR.path`), which `screen.map-shows-ahead` reads as the act's map ahead.
//
// The history unit (G2 r1, 2026-12-17):
// - A plan is kept lean: each room's id, kind, place, whether he went through it and its name, and what a hard room
//   walked past left; never what the run page says ahead of a room (its pay and its words), which is half a plan's size
//   and nothing a past plan draws. A device holds twelve videos of up to three plans each.
// - The book takes a kind as soon as a fight that shut it in closes, not at the run's end, so a run left for a new one
//   still fills it: every kind this player has caged.
// - Nothing here is undone: a step that ends an act or a run reveals (engine.tsx `undoable`), so no undo takes it back.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import type { ActionDef, AttackOp, CaseId, EnemyDef, Game, GameState, MechOp, Op } from "../../../packages/core/src/index.ts";
import { LAST_STOP, andList } from "../../../packages/core/src/index.ts";
import type { Committed, Deal, ViewProps } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { DealTag } from "../../../packages/shell/src/ui/Deals.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { struck } from "../../../packages/shell/src/ui/struck-out.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { wideDrawer } from "../../../packages/shell/src/ui/Drawer.tsx";
import type { ThingClass, ThingData } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import { enemyOpText } from "../mechanics/cage/words.ts";
import { look } from "./art.tsx";
import { behindTip, lastCaseOf } from "./behind.ts";
import { Count } from "./cage.tsx";
import { engine } from "./engine.tsx";
import { gameAt } from "./acts.ts";
import { Sticker } from "./deals.tsx";
import { BossSlip, ChalkWay, MARKS, Ways, mapGlyphs, paperOf, planLast, planOf } from "./grid.tsx";
import type { PlanGeometry } from "./plan-lies.ts";
import { corridorsOf, deskPlanGeometry, rowsOf, sheetOf } from "./plan-lies.ts";
import type { BeastObs, BeastState, BlockCell, GlyphName, History, KeptPlan, PastVideo, Shape } from "./shape.tsx";
import { ART, CLASS_GLYPH, CONTROL, VIDEOS_KEPT } from "./shape.tsx";
import { HOLDS, PALETTE } from "./skin.tsx";
import { pictureOr } from "./skin/outline.ts";
import { dressedAs } from "./skin/prisoners.ts";
import { stills } from "./skin/site.tsx";
import { useSaid } from "./phone/words.tsx";
import { PhoneCaught, PhonePastPlan } from "./phone/history.tsx";
import { PAST_PLAN_H, drawerBodyW, phonePlanGeometry } from "./phone/pages.tsx";
import { TAP } from "./phone/rect.tsx";

/** A device that has kept nothing yet. */
export const NO_HISTORY: History = { videos: [], book: [] };

/**
 * The seed a video keeps where the observation carries none: the run's seed is the state's (`run.seed`), and neither the
 * pack's observation nor the shell gives it to a view (ask G2-seed; this unit asks for `BeastObs.seed` in its report).
 * No seed is negative, so it is never read as one. The frames' history (`historyOf`) is made from states and keeps theirs.
 */
export const SEED_UNREAD = -1;

// ---- what a device keeps ---------------------------------------------------------------------------------------------

/** A room of a kept plan: what the past plan draws, and nothing the run page says ahead of it. */
function keptStop(s: MapStopFacts): MapStopFacts {
  return {
    id: s.id,
    kind: s.kind,
    ...(s.row === undefined ? {} : { row: s.row }),
    ...(s.col === undefined ? {} : { col: s.col }),
    ...(s.been === undefined ? {} : { been: s.been }),
    ...(s.name === undefined ? {} : { name: s.name }),
    ...(s.left === undefined ? {} : { left: { says: s.left.says } }),
  };
}

/** The plan of the act `o` is in, as the run page draws it now (grid.tsx `layerOf`'s map), or null off the plan. */
export function keepPlan(o: BeastObs | null): KeptPlan | null {
  if (o === null) return null;
  const map = planOf(o, gameAt(o));
  if (map === null) return null;
  const last = lastCaseOf(gameAt(o), o)?.id;
  return { act: o.run.act, ...(last === undefined ? {} : { last }), map: { stops: map.stops.map(keptStop), paths: map.paths.map(([a, b]) => [a, b] as const), kinds: { ...map.kinds }, at: map.at } };
}

/** `plans` with `plan` in place of any kept for its act, Act 1 first. */
const withPlan = (plans: readonly KeptPlan[], plan: KeptPlan | null): readonly KeptPlan[] => (plan === null ? plans : [...plans.filter((p) => p.act !== plan.act), plan].sort((a, b) => a.act - b.act));

/**
 * This run's plans after a step: where the step left an act (its `before` in an earlier act than its `after`), the plan
 * of that act as `before` held it, in place of any kept before for that act. A step in one act keeps `plans` as they are.
 */
export function plansAfter(plans: readonly KeptPlan[], step: Pick<Committed<Shape>, "before" | "after">): readonly KeptPlan[] {
  if (step.after.run.act <= step.before.run.act) return plans;
  return withPlan(plans, keepPlan(step.before));
}

/** The kinds of thing a block holds, by content id, each once, in the order first shut in. */
function kindsIn(block: readonly BlockCell[]): readonly string[] {
  return [...new Set(block.flatMap((c) => c.kinds))];
}

/** The hard rooms walked past on these plans that left something behind (the bar's count, act by act). */
const leftOn = (plans: readonly KeptPlan[]): number => plans.reduce((n, p) => n + p.map.stops.filter((s) => s.been === "passed" && s.left !== undefined).length, 0);

/** The run's seed where an observation carries one (see `SEED_UNREAD`). */
function seedOf(o: BeastObs): number {
  const s = (o as BeastObs & { readonly seed?: unknown }).seed;
  return typeof s === "number" && Number.isInteger(s) && s >= 0 ? s : SEED_UNREAD;
}

/** A video's `deal`, where the run's tuning is one. */
const dealIn = (tuning: string | undefined): Pick<PastVideo, "deal"> => {
  const d = engine.deals?.list.find((x) => x.tuning === tuning);
  return d === undefined ? {} : { deal: d.id };
};
/** The deal a video was shot under, or null: with none, or under one the game no longer has. */
const dealOf = (v: PastVideo): Deal | null => engine.deals?.list.find((d) => d.id === v.deal) ?? null;

/** The run's video once `step` ends it (`step.ended`), numbered `n`, with the plans kept and the act it ended in; else null. */
export function videoOf(step: Pick<Committed<Shape>, "before" | "after" | "ended">, plans: readonly KeptPlan[], n: number): PastVideo | null {
  if (step.ended === null) return null;
  const all = withPlan(plans, keepPlan(step.after) ?? keepPlan(step.before));
  // The run's close has put the last fight's cells on the block; a step whose after holds none keeps what was before it.
  const block = step.after.block.length >= step.before.block.length ? step.after.block : step.before.block;
  return { n, seed: seedOf(step.after), difficulty: step.after.run.difficulty, result: step.ended, plans: all, caged: kindsIn(block), left: leftOn(all), ...dealIn(step.after.run.tuning?.name) };
}

/** The book with `kinds` added, each once, after what it holds. */
function bookWith(book: readonly string[], kinds: readonly string[]): readonly string[] {
  const added = kinds.filter((k, i) => !book.includes(k) && kinds.indexOf(k) === i);
  return added.length === 0 ? book : [...book, ...added];
}

/** The device's history after a step: with the run's video once it ends, at most `VIDEOS_KEPT`, and the kinds it shut in added to the book. */
export function historyAfter(history: History, step: Pick<Committed<Shape>, "before" | "after" | "ended">, plans: readonly KeptPlan[]): History {
  const video = videoOf(step, plans, (history.videos.at(-1)?.n ?? 0) + 1);
  const book = bookWith(history.book, video?.caged ?? kindsIn(step.after.block));
  if (video === null) return book === history.book ? history : { ...history, book };
  return { ...history, videos: [...history.videos, video].slice(-VIDEOS_KEPT), book };
}

/** The history with these scenes gone through (`History.scenes`). */
export function withScenes(history: History, ids: readonly string[]): History {
  const was = history.scenes ?? [];
  const scenes = bookWith(was, ids);
  return scenes === was ? history : { ...history, scenes };
}

/** What `Slice.device` writes: the history as stored. */
export function writeHistory(h: History): unknown {
  return h;
}

// ---- reading what was stored: every part checked, anything unreadable none ---------------------------------------------

type Raw = Readonly<Record<string, unknown>>;
const isObj = (x: unknown): x is Raw => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === "string";
const isNat = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const listOf = <T,>(x: unknown, read: (y: unknown) => T | null): T[] => (Array.isArray(x) ? x.flatMap((y) => { const r = read(y); return r === null ? [] : [r]; }) : []);

function readStop(x: unknown): MapStopFacts | null {
  if (!isObj(x) || !isStr(x["id"]) || !isStr(x["kind"])) return null;
  const { row, col, been, name, left } = x;
  if ((row !== undefined && !isNat(row)) || (col !== undefined && !isNat(col))) return null;
  if (been !== undefined && been !== "taken" && been !== "passed") return null;
  if ((name !== undefined && !isStr(name)) || (left !== undefined && !(isObj(left) && isStr(left["says"])))) return null;
  return keptStop(x as unknown as MapStopFacts);
}

function readMap(x: unknown): MapFacts | null {
  if (!isObj(x) || !Array.isArray(x["stops"]) || !Array.isArray(x["paths"]) || !isObj(x["kinds"])) return null;
  const stops = listOf(x["stops"], readStop);
  if (stops.length !== x["stops"].length || stops.length === 0) return null;
  const ids = new Set(stops.map((s) => s.id));
  const paths = listOf(x["paths"], (p) => (Array.isArray(p) && p.length === 2 && isStr(p[0]) && isStr(p[1]) && ids.has(p[0]) && ids.has(p[1]) ? ([p[0], p[1]] as const) : null));
  if (paths.length !== x["paths"].length) return null;
  const kinds = Object.fromEntries(Object.entries(x["kinds"]).filter((e): e is [string, string] => isStr(e[1])));
  const at = x["at"];
  if (at !== null && !(isStr(at) && ids.has(at))) return null;
  return { stops, paths, kinds, at };
}

/** A kept plan as a save or a device stored it, every part checked; null when any part is unreadable. */
export function readPlan(x: unknown): KeptPlan | null {
  if (!isObj(x) || !isNat(x["act"]) || x["act"] < 1) return null;
  const map = readMap(x["map"]);
  return map === null ? null : { act: x["act"], ...(isStr(x["last"]) ? { last: x["last"] } : {}), map };
}

/** The plans a save kept (`Slice.kept`): each readable plan, one an act, Act 1 first; none where they do not read as a list. */
export function readPlans(raw: unknown): readonly KeptPlan[] {
  return listOf(raw, readPlan).reduce<readonly KeptPlan[]>((ps, p) => withPlan(ps, p), []);
}

function readVideo(x: unknown): PastVideo | null {
  if (!isObj(x) || !isNat(x["n"]) || x["n"] < 1) return null;
  const { seed, difficulty, result, left } = x;
  if (typeof seed !== "number" || !Number.isInteger(seed) || seed < SEED_UNREAD) return null;
  if ((difficulty !== "regular" && difficulty !== "hard") || (result !== "won" && result !== "lost") || !isNat(left)) return null;
  if (!Array.isArray(x["plans"]) || !Array.isArray(x["caged"])) return null;
  const plans = readPlans(x["plans"]);
  if (plans.length !== x["plans"].length || !x["caged"].every(isStr)) return null;
  return { n: x["n"], seed, difficulty, result, plans, caged: [...new Set(x["caged"] as string[])], left, ...(isStr(x["deal"]) ? { deal: x["deal"] } : {}) };
}

/** What `Slice.device` reads: a stored history, every part checked; anything unreadable is `NO_HISTORY`. */
export function readHistory(raw: unknown): History {
  if (!isObj(raw)) return NO_HISTORY;
  const videos = listOf(raw["videos"], readVideo).slice(-VIDEOS_KEPT);
  const book = bookWith([], Array.isArray(raw["book"]) ? raw["book"].filter(isStr) : []);
  const scenes = bookWith([], Array.isArray(raw["scenes"]) ? raw["scenes"].filter(isStr) : []);
  return withScenes(videos.length === 0 && book.length === 0 ? NO_HISTORY : { videos, book }, scenes);
}

/** A finished run for the frames: its ended state, and the plans of the acts it left where the frames kept them. */
export type Finished = BeastState | { readonly state: BeastState; readonly plans: readonly KeptPlan[] };

/**
 * The history a device that played these finished runs would hold (each an ended state, oldest first), for the frames
 * (facts.tsx `frames.place`, Msg `history`): one video each, the book from what they shut in. An ended state holds the
 * plan of the act it ended in; the plans of the acts before it come with it where the frames kept them (`Finished`).
 * A state that has not ended is a frame's mistake, and throws.
 */
export function historyOf(ended: readonly Finished[]): History {
  return ended.reduce<History>((h, f, i) => {
    const state: GameState = "state" in f ? f.state : f;
    const plans = "state" in f ? f.plans : [];
    if (state.screen.screen !== "over") throw new Error(`historyOf: run ${i + 1} has not ended (it is on ${state.screen.screen})`);
    const o = { ...engine.observe(state), seed: state.run.seed as number } as BeastObs;
    return historyAfter(h, { before: o, after: o, ended: state.screen.result }, plans);
  }, NO_HISTORY);
}

// ---- the words ------------------------------------------------------------------------------------------------------------

/** The setting a run was played on, as the title names it. */
const SETTING: Readonly<Record<PastVideo["difficulty"], string>> = { regular: "Regular", hard: "Hard" };
const ENDED: Readonly<Record<PastVideo["result"], string>> = { won: "Won", lost: "Lost" };

/** The tooltips of the drawers' controls (B5.4-tip-every-control). */
export const HISTORY_TIPS = {
  video: (v: PastVideo) => ({ title: `Video #${v.n}`, line: `${ENDED[v.result]} on ${SETTING[v.difficulty]}${dealOf(v) === null ? "" : ` with ${dealOf(v)!.name}`}. Click to see the plans he chalked.` }),
  list: { title: "All videos", line: "" },
  sheet: (act: number, place: string) => ({ title: `Act ${act}: ${place}`, line: `Show the plan he chalked in Act ${act}.` }),
} as const;

/** The place each act's plan is of (story 5.2), as the sheet's title block names it. */
const PLACES = ["The Deep Cells", "The Offices", "The Yard"] as const;
const placeOf = (act: number): string => PLACES[act - 1] ?? `Act ${act}`;

// ---- a past plan --------------------------------------------------------------------------------------------------------

/** The inks of a past plan: the run page's own (grid.tsx), by the packet's names. */
const INK = { print: PALETTE.print, corridor: PALETTE.printLight, shut: PALETTE.grey, chalk: PALETTE.chalk, sheet: PALETTE.sheet, pencil: PALETTE.grease, faded: PALETTE.steelDark } as const;

/** Whether he shut the room's door behind him: every room he went through, but the one a lost video ends in. */
export const doorShut = (s: MapStopFacts, plan: KeptPlan, result: PastVideo["result"], last: boolean): boolean => s.been === "taken" && !(result === "lost" && last && plan.map.at === s.id);

/** A room's tooltip on a past plan: its kind, and what became of it. */
export function pastRoomLine(s: MapStopFacts, shut: boolean, endedHere: boolean): string {
  const named = s.name === undefined ? "" : /[.!?]$/.test(s.name) ? s.name : `${s.name}.`;
  const what = endedHere ? "The video ends here." : shut ? "He went through." : s.been === "passed" ? "Walked past." : "Not reached.";
  const left = s.left === undefined ? "" : "What was in it got out.";
  return [named, what, left].filter((x) => x !== "").join(" ");
}

function PastRoom(props: { readonly stop: MapStopFacts; readonly word: string; readonly glyph: GlyphName; readonly box: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly unit: number; readonly shut: boolean; readonly endedHere: boolean; readonly whole: boolean }) {
  const s = props.stop;
  const b = props.box, u = props.unit;
  const tip = useTip({ title: props.word, line: pastRoomLine(s, props.shut, props.endedHere) });
  const taken = s.been === "taken";
  const mark = Math.max(14, Math.round(b.h * 0.38));
  const look: CSSProperties = { position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, display: "grid", placeItems: "center", boxSizing: "border-box", borderRadius: 2, background: taken ? INK.sheet : INK.shut, color: taken ? INK.pencil : INK.faded, border: `${Math.round(2 * u)}px solid ${taken ? INK.print : INK.faded}` };
  return (
    <>
      <div {...(props.whole ? {} : tip)} role="img" aria-label={props.word} data-past-room={s.id} style={look}>
        <Glyph name={props.glyph} size={Math.max(12, Math.round(Math.min(b.w, b.h) * 0.7))} title={props.word} />
      </div>
      {/* His chalk on the door: one tally on a room he went through and shut, as the run page marks it (grid.tsx). */}
      {props.shut && <span aria-hidden="true" data-past-door={s.id} style={{ position: "absolute", left: b.x + b.w - 9 * u, top: b.y + 2 * u, width: 3 * u, height: b.h - 4 * u, borderRadius: 2, background: INK.chalk, transform: "rotate(12deg)", pointerEvents: "none" }} />}
      {/* A hard room walked past: his chalk arrow on its corner, as the run page draws what it left (packet section 4; grid.tsx RoomMark). */}
      {s.left !== undefined && (
        <span aria-hidden="true" data-past-left={s.id} style={{ position: "absolute", left: b.x + b.w - mark * 0.6, top: b.y - mark * 0.4, display: "inline-flex", borderRadius: "50%", background: INK.sheet, boxShadow: `0 0 0 ${Math.round(u)}px ${INK.chalk}`, pointerEvents: "none" }}>
          <Glyph name={MARKS.left} size={mark} />
        </span>
      )}
    </>
  );
}

/**
 * One act's plan as he left it, lying as the run's page has it: the sheet, its corridors, his chalk down every corridor he walked, a
 * tally on every door he shut, and his arrow by each hard room he walked past. A picture: nothing on it is pressed, and
 * nothing carries the run page's stop or path attributes.
 */
export function PastPlan(props: { readonly plan: KeptPlan; readonly result: PastVideo["result"]; readonly last: boolean; readonly geometry: PlanGeometry; readonly game?: Game; /** One press reads all of it (a phone): nothing on it tells of itself. */ readonly whole?: boolean }) {
  const { map, act } = props.plan;
  const g = props.game ?? gameAt(null);
  const sheet = sheetOf(map, props.geometry), lines = corridorsOf(map, sheet);
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const walked = (a: string, b: string): boolean => byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken";
  const glyphs = mapGlyphs(g, act);
  return (
    <div data-past-plan={act} style={paperOf(sheet)}>
      <Ways past map={map} sheet={sheet} lines={lines} shut={(a, b) => !walked(a, b)}>
        {map.paths.map(([a, b]) => {
          const line = lines.get(`${a}>${b}`);
          return line === undefined || !walked(a, b) ? null : <g key={`${a}>${b}`} data-past-walked={`${a}>${b}`}><ChalkWay line={line} unit={sheet.unit} /></g>;
        })}
      </Ways>
      {map.stops.map((s) => {
        const room = sheet.rooms.get(s.id);
        if (room === undefined) return null;
        const shut = doorShut(s, props.plan, props.result, props.last);
        const endedHere = props.last && props.result === "lost" && map.at === s.id;
        return <PastRoom key={s.id} stop={s} word={map.kinds[s.kind] ?? s.kind} glyph={glyphs[s.kind] ?? "fight"} box={room.box} unit={sheet.unit} shut={shut} endedHere={endedHere} whole={props.whole === true} />;
      })}
      {/* The boss's page stays pinned over the last stop, as it hung on the wall. */}
      <BossSlip map={map} sheet={sheet} g={g} kase={g.content.cases[props.plan.last as CaseId] ?? planLast(map, g, act)} whole={props.whole === true} />
    </div>
  );
}

// ---- the drawers ----------------------------------------------------------------------------------------------------------

/** The Site's book's column, and a video's row in its list (the shell's Drawer, at most 384 wide with its padding), in design px. */
const COLUMN = 320;
/** What stands over and under an opened video's plan: the drawer's title, the video's own line, its acts, and what it caught. */
const VIDEO_HEAD = 260;

/** A plain control of the drawers, its tooltip anchored on it. */
function Press(props: { readonly words: { readonly title: string; readonly line: string }; readonly onClick: () => void; readonly control: string; readonly attrs?: Readonly<Record<string, string>>; readonly selected?: boolean; readonly label?: string; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const tip = useSaid(props.words);
  return (
    <UiButton onClick={props.onClick} control={props.control} tip={tip} attrs={props.attrs} selected={props.selected === true} {...(props.label === undefined ? {} : { label: props.label })} {...(props.style === undefined ? {} : { style: props.style })}>
      {props.children}
    </UiButton>
  );
}

/** What a video says of itself beside its number: read, so it has no frame. */
const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", height: 24, whiteSpace: "nowrap", fontSize: "var(--fs-sm)" };

/** A video's picture: the last of it, his cell with one mark on the wall on a win, his cell locked on a loss (screens.json "Death and victory"). */
const lastPicture = (v: PastVideo): string => (v.result === "won" ? ART.endCard : ART.lost);

/** One past video in the list: its last picture with its number, how it ended and its setting; a press opens it. */
function VideoRow(props: { readonly video: PastVideo; readonly at: number; readonly send: ViewProps<Shape>["send"] }) {
  const v = props.video;
  const deal = dealOf(v);
  const row: CSSProperties = { display: "flex", alignItems: "center", gap: 10, width: COLUMN, padding: 6, boxSizing: "border-box", textAlign: "left", ...HOLDS, minHeight: 0 };
  return (
    <Press words={HISTORY_TIPS.video(v)} control={CONTROL.video} attrs={{ "data-video": String(v.n) }} onClick={() => props.send({ kind: "local", msg: { t: "video", n: props.at } })} style={row}>
      <span aria-hidden="true" style={{ position: "relative", width: 72, height: 44, flex: "none", borderRadius: 4, overflow: "hidden", border: "var(--stroke-hair) solid var(--paper)" }}>
        <Art artKey={lastPicture(v)} w={72} h={44} fit="cover" />
      </span>
      <span className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1, flex: "none" }}>
        #{v.n}
      </span>
      <span style={CHIP}>{ENDED[v.result]}</span>
      <span style={CHIP}>{SETTING[v.difficulty]}</span>
      {deal !== null && <Sticker mark={{ deal, won: 0, tried: true, seen: true }} size={30} />}
    </Press>
  );
}

/** The kinds a video shut in, each its picture, its name in its tooltip; and the hard rooms it walked past. */
export function Caught(props: { readonly video: PastVideo; readonly g: Game }) {
  const v = props.video;
  return (
    <div className="row" data-past-caught={v.n} style={{ gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      {v.caged.flatMap((id) => {
        const e = enemyIn(props.g, id);
        return e === undefined ? [] : [<Thumb key={id} enemy={e} size={40} line="He shut it in on this video." />];
      })}
      {v.left > 0 && <Count glyph={MARKS.left} n={v.left} chip tip={behindTip(v.left, false)} />}
    </div>
  );
}

/**
 * A thing's picture: the 3D figure its fight draws (cinema/still.ts), its outline until that is here (skin/outline.ts).
 * Regression (seen on the pages, 2026-12-22): the Site's book showed a plain shape with two eyes for every thing but the
 * few with a painted picture.
 */
export function ThingPicture(props: { readonly enemy: string; readonly size: number; /** Which of several of its kind that look different (skin/prisoners.ts), from 0. */ readonly who?: number }) {
  const figure = look.figureArt(props.enemy);
  const still = useStill(stills, dressedAs(figure, props.who ?? 0));
  return <img alt="" draggable={false} {...(typeof still === "object" ? { "data-still": figure } : { "data-outline": figure })} src={pictureOr(still, figure)} style={{ width: props.size, height: props.size, flex: "none", display: "block", objectFit: "contain" }} />;
}

/** A thing's picture with its name in its tooltip. */
function Thumb(props: { readonly enemy: EnemyDef; readonly size: number; readonly line: string }) {
  const tip = useTip({ title: props.enemy.name, line: props.line });
  return (
    <span {...tip} role="img" aria-label={props.enemy.name} style={{ display: "inline-flex", borderRadius: 4, background: INK.sheet, border: `1.5px solid ${INK.print}` }}>
      <ThingPicture enemy={props.enemy.id} size={props.size} />
    </span>
  );
}

/** One past video opened: its number and how it ended, a sheet tab for each act's plan, the plan, and what it caught. */
function VideoPage(props: { readonly video: PastVideo; readonly box: ViewProps<Shape>["box"]; readonly send: ViewProps<Shape>["send"] }) {
  const v = props.video;
  const deal = dealOf(v);
  const [shown, show] = useState(0);
  const at = Math.min(shown, v.plans.length - 1);
  const plan = v.plans[at] ?? null;
  const g = bookGame();
  // On a phone the act tabs are a finger wide, and the plan and what it shut in are each one tap (phone/history.tsx).
  const phone = useForm() === "phone";
  const w = phone ? drawerBodyW(props.box.size) : wideDrawer(props.box.size).w;
  const rows = plan === null ? 0 : rowsOf(plan.map);
  const geometry = phone ? phonePlanGeometry(rows, { x: 0, y: 0, w, h: PAST_PLAN_H }) : deskPlanGeometry(rows, { w, h: props.box.size.h - VIDEO_HEAD }, { side: 4, top: 48 });
  const of = plan === null ? null : { plan, result: v.result, last: at === v.plans.length - 1, geometry, game: g };
  // A tab for each act's sheet, where the video reached more than one: a page of one plan offers no choice of it. On a
  // phone they stand at the end of the video's own line, and the plan has the height of theirs.
  const acts = v.plans.length > 1 && (
    <div className="row" style={{ gap: 6, alignItems: "center", flexWrap: "nowrap", ...(phone ? { marginLeft: "auto" } : {}) }}>
      {v.plans.map((p, i) => (
        <Press key={p.act} words={HISTORY_TIPS.sheet(p.act, placeOf(p.act))} control={`sheet-${p.act}`} selected={i === at} label={`Act ${p.act}`} onClick={() => show(i)} style={{ minWidth: phone ? TAP : 40 }}>
          {p.act}
        </Press>
      ))}
    </div>
  );
  return (
    <div className="col" data-past-video={v.n} style={{ gap: 10, marginTop: 8, width: w }}>
      <div className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap" }}>
        {/* Back to the list: an arrow, its words in its tooltip, so the header stands in the drawer's column on one line. */}
        <Press words={HISTORY_TIPS.list} control={CONTROL.video} attrs={{ "data-video": "list" }} label={HISTORY_TIPS.list.title} onClick={() => props.send({ kind: "local", msg: { t: "video", n: null } })} style={{ flex: "none", padding: "0 10px" }}>
          ‹
        </Press>
        <span className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1 }}>
          #{v.n}
        </span>
        <span style={CHIP}>{ENDED[v.result]}</span>
        <span style={CHIP}>{SETTING[v.difficulty]}</span>
        {deal !== null && <DealTag deal={deal} size={30} named={false} />}
        {phone && acts}
      </div>
      {!phone && acts}
      {of !== null && (
        <div style={{ position: "relative", height: geometry.paper.y + geometry.paper.h + 8, flex: "none" }}>
          {phone ? <PhonePastPlan {...of} title={HISTORY_TIPS.sheet(of.plan.act, placeOf(of.plan.act)).title} /> : <PastPlan {...of} />}
        </div>
      )}
      {phone ? <PhoneCaught video={v} g={g} /> : <Caught video={v} g={g} />}
    </div>
  );
}

/**
 * The past videos drawer (shape.tsx `DRAWER.videos`): each video as a thumbnail of its cell wall with its number, how
 * it ended and on which setting, newest first; a press opens it (Msg `video`) as its plans, Act 1 first, with his chalk
 * route and a mark on every door shut, and what it caught. Every control anchors a tooltip.
 */
export function Videos(props: ViewProps<Shape>) {
  const videos = (props.model.history ?? NO_HISTORY).videos;
  const open = props.model.video ?? null;
  const v = open === null ? undefined : videos[open];
  if (v !== undefined) return <VideoPage key={v.n} video={v} box={props.box} send={props.send} />;
  return (
    <div className="row" data-past-videos={videos.length} style={{ gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "flex-start" }}>
      {videos
        .map((x, i) => ({ x, i }))
        .reverse()
        .map(({ x, i }) => (
          <VideoRow key={x.n} video={x} at={i} send={props.send} />
        ))}
    </div>
  );
}

// ---- the Site's book --------------------------------------------------------------------------------------------------------

/**
 * The game the book reads its pages from, and a video's plans are drawn in: the pack, whose three acts name every sheet.
 * Regression (G2 r1 integrator, 2026-12-17): drawn on a game of one act, the three-act video's Act 1 sheet read "SHEET 1
 * OF 1", and its Act 3 sheet named no place and drew the stair where the front gate stands.
 */
const bookGame = (): Game => gameAt(null);

/** A thing of `g` by its content id, or undefined for an id it has none of (a kind kept by an older build). */
const enemyIn = (g: Game, id: string): EnemyDef | undefined => (g.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[id];

/** A move as the book draws it: its hit, and how many times it lands. */
export type BookMove = { readonly name: string; readonly hit: number; readonly times: number; readonly does?: readonly string[] };

/**
 * A thing's moves, in its pattern's order: each its hit (the base of a hit that grows) and its count of hits, a move
 * that hits nothing 0; and what else it does to the cage, in the cage's own words for an intent (words.ts
 * `enemyOpText`: "cuts 2 bars off the cage").
 */
export function movesOf(e: EnemyDef): readonly BookMove[] {
  // A wind-up hits nobody and says the move after it, which is in the list (2026-12-22); one beside which the Doorman throws a lock hits with that.
  const word = (op: Op, ...evs: readonly string[]): op is MechOp => op.op === "mech" && op.id === CAGE && evs.includes(op.ev);
  return e.pattern.actions.filter((a) => !a.effect.some((op) => word(op, "winds", "windsLong")) || a.effect.some((op) => word(op, "throws"))).map((a: ActionDef) => {
    const lock = a.effect.find((op): op is MechOp => word(op, "throws"));
    if (lock !== undefined) return { name: a.name, hit: typeof lock.n === "number" ? lock.n : 0, times: 1 };
    const does = a.effect.flatMap((op) => (op.op === "mech" && op.id === CAGE ? [enemyOpText(op.ev, typeof op.n === "number" ? op.n : 0)] : []));
    const more = does.length === 0 ? {} : { does };
    const hit = a.effect.find((op): op is AttackOp => op.op === "attack");
    if (hit === undefined) return { name: a.name, hit: 0, times: 0, ...more };
    const n = (x: number | { readonly base: number }) => (typeof x === "number" ? x : x.base);
    return { name: a.name, hit: n(hit.amount), times: n(hit.times), ...more };
  });
}

/** A thing's class (2.1: how hard it is to hold), from its cage data; null for a thing with none. */
const classOf = (e: EnemyDef): ThingClass | null => ((e.mech?.[CAGE] as ThingData | undefined)?.cls ?? null);

/** What each class means, in the Site's talk (VOICE.md: the class words are the Site's, never a control's). */
const CLASS_LINE: Readonly<Record<ThingClass, string>> = {
  safe: "The Site's easiest class to hold. It pushes on the bars least.",
  euclid: "The Site's middle class. It pushes on the bars harder.",
  keter: "The Site's hardest class to hold. It pushes on the bars most.",
};
const CLASS_WORD: Readonly<Record<ThingClass, string>> = { safe: "Safe", euclid: "Euclid", keter: "Keter" };

/** How a move's chip says it when pointed at. */
export function moveLine(m: BookMove): string {
  // Regression (G2 r2 p0, the looker-rules 2, 2026-12-17): a move that cuts the bars said "It hits for 9." and not the bars it
  // cuts off the cage, which the fight's own intent says.
  const does = m.does ?? [];
  const hits = m.times === 0 ? null : m.times === 1 ? `It hits for ${m.hit}` : `It hits for ${m.hit}, ${m.times === 2 ? "twice" : `${m.times} times`}`;
  if (hits === null) return does.length === 0 ? "It hits nothing." : `It ${andList([...does])}.`;
  return does.length === 0 ? `${hits}.` : `${hits}, and ${andList([...does])}.`;
}

/**
 * How the book's pages stand in the drawer, so every page is in sight at every size of the grid with no scroll.
 * Regression (G2 r1 integrator, 2026-12-17): nine pages at their full 79 px ran past the drawer's foot at 1024 by 768
 * and 1280 by 720, and screen.clipping read the last two pages' moves and class marks as cut by the drawer.
 */
export type BookFit = { readonly page: number; readonly gap: number; readonly pad: number; readonly picture: number; readonly compact: boolean };

/** What the drawer's title, its padding and the book's top margin take of the box's height, in design px. */
const BOOK_HEAD = 80;
/** A page at its full size: a 60 px picture inside 8 px of padding and its border; the gap between two pages. */
const BOOK_PAGE = 79;
const BOOK_GAP = 8;

/** The book's pages fitted to `h`, the box's height: at full size where they fit, else each page shorter, and closer. */
export function bookFit(n: number, h: number): BookFit {
  const room = h - BOOK_HEAD;
  if (n * BOOK_PAGE + Math.max(0, n - 1) * BOOK_GAP <= room) return { page: BOOK_PAGE, gap: BOOK_GAP, pad: 8, picture: 60, compact: false };
  const gap = 4;
  const page = Math.max(48, Math.floor((room - (n - 1) * gap) / n));
  return { page, gap, pad: 4, picture: page - 2 * 4 - 3, compact: true };
}

/** A page of the book's words on a phone, read by a tap on it: its class, then each move as its chip says it. */
export function bookPageWords(e: EnemyDef): { readonly title: string; readonly line: string } {
  const cls = classOf(e);
  const moves = movesOf(e).map((m) => `${m.name}: ${moveLine(m)}`);
  return { title: e.name, line: [cls === null ? null : `${CLASS_WORD[cls]}. ${CLASS_LINE[cls]}`, ...moves].filter((x) => x !== null).join(" ") };
}

/** One page of the book: a thing's picture, its name, its class mark, and its moves as hits. */
function BookPage(props: { readonly enemy: EnemyDef; readonly fit: BookFit }) {
  const e = props.enemy;
  const f = props.fit;
  const cls = classOf(e);
  const clsTip = useTip(cls === null ? { title: "No class", line: "" } : { title: CLASS_WORD[cls], line: CLASS_LINE[cls] });
  // On a phone the page is the one thing a finger reads: a tap opens its class and its moves together, as its marks are
  // too small to tap one by one (the YARD kit, beast stage 2).
  const phone = useForm() === "phone";
  const pageTip = useTip(bookPageWords(e), { focusable: phone });
  const page: CSSProperties = { position: "relative", display: "flex", gap: 10, alignItems: "center", width: COLUMN, height: f.page, padding: `${f.pad}px 10px`, boxSizing: "border-box", background: INK.sheet, color: INK.pencil, border: `1.5px solid ${INK.print}`, borderRadius: 3, flex: "none" };
  const marks: CSSProperties | undefined = phone ? { pointerEvents: "none" } : undefined;
  return (
    <div {...(phone ? pageTip : {})} data-book-page={e.id} style={page}>
      <span style={{ display: "inline-flex", flex: "none", background: PALETTE.steel, borderRadius: 2 }}>
        <ThingPicture enemy={e.id} size={f.picture} />
      </span>
      <div className="col" style={{ gap: f.compact ? 3 : 6, minWidth: 0, flex: 1, ...marks }}>
        <div className="row" style={{ gap: 6, alignItems: "flex-start", flexWrap: "nowrap", justifyContent: "space-between" }}>
          <span className="display" style={{ fontSize: f.compact ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1.1, color: INK.pencil }}>
            {struck(e.name)}
          </span>
          {cls !== null && (
            <span {...clsTip} role="img" aria-label={CLASS_WORD[cls]} data-book-class={cls} style={{ flex: "none", display: "inline-flex" }}>
              <Glyph name={CLASS_GLYPH[cls]} size={f.compact ? 18 : 22} title={CLASS_WORD[cls]} />
            </span>
          )}
        </div>
        <div className="row" style={{ gap: 4, flexWrap: "wrap" }}>
          {movesOf(e).map((m, i) => (
            <Count key={i} glyph="hit" n={m.times > 1 ? `${m.hit}×${m.times}` : m.hit} chip size={14} tip={{ title: m.name, line: moveLine(m) }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The Site's book drawer (shape.tsx `DRAWER.book`): a page for each kind of thing caged on this device, in the order
 * first caught: its picture, its name, its class mark and its moves, and the file's line where the pack gives one (ask
 * G2-book-lines).
 */
export function Book(props: ViewProps<Shape>) {
  const g = bookGame();
  const kinds = (props.model.history ?? NO_HISTORY).book.flatMap((id) => {
    const e = enemyIn(g, id);
    return e === undefined ? [] : [e];
  });
  const fit = bookFit(kinds.length, props.box.size.h);
  return (
    <div className="col" data-book={kinds.length} style={{ gap: fit.gap, marginTop: 8, width: COLUMN }}>
      {kinds.map((e) => (
        <BookPage key={e.id} enemy={e} fit={fit} />
      ))}
    </div>
  );
}
