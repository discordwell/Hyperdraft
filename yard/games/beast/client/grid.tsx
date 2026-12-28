// The run on the Site's plan (LN21, LN22, LN23, B5.27; packet section 4): the run layer as `Views.layer` reads it, the
// act's map as the engine shows it (core run/map.ts `MapView`, the observation's `run.map`), with each stop's words in
// the game's own and what the route left behind marked on it; and the plan itself, the Site's own drawing of the floor
// off the guard post's wall: slate-blue print on pale paper, lying on its side on a desk as on a phone (2026-12-24, as
// asked; plan-lies.ts has where everything stands), a room of each stop with the guards' grease-pencil mark of its kind,
// ways tinted pale blue, the way taken in his chalk, the rooms open now under the lemon highlighter, the rooms he can no
// longer reach washed grey, his face pinned where he is, the course he plots in chalk dashes. No key stands beside it:
// each room says what its mark means where it is pointed at or held.
//
// The plan is drawn here and not by the shell's RunMap, which draws every part in the skin's shared tokens (ask
// T7-plan-inks); it keeps RunMap's page contract: each stop is `data-stop` with its kind in `data-stop-kind` and its
// kind's word in its label and tooltip, each path `data-path`, each mark `data-stop-mark`, so `screen.map-shows-ahead`
// reads it as it reads RunMap. The sheet's print (its numbers and letters) is a picture drawn in code, as the packet's
// plan is, so its lettering is the drawing's and not the page's words.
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
// sleeps, or Ruth reads him a page), said as such ahead. His block between fights is the bar's count of it (`CellsItem`),
// whose words list each cell and its days; after the run it stands on an index card (`BlockCard`; synthesis 5 and 12.3,
// LN171, LN181), each cell with its heads and its days as his chalk tally.
//
// On the three acts (the unit run, G2, 2026-12-17; story 6.1, 6.2): every content read goes through the game the run is
// on (acts.ts `gameAt`): Act 3's last stop is the front gate, drawn with the gate's mark and the page pinned beside it with a number where its name should be; and
// nothing on the plan says who waits there (2026-12-25, BRIEF 5.161: "no sign on the plan"). Every act
// pins its boss's page beside its last stop, its name and its drawing (the G2 fixer, 2026-12-17).

import type { CSSProperties, ReactNode } from "react";
import { useRef, useSyncExternalStore } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { CaseDef, CaseId, Game, LeadPay, Observation, StopKindDef } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, caseSlots, goldText, mulBps } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, RunLayer } from "../../../packages/shell/src/game.ts";
import type { MapFacts, MapStopFacts, Point } from "../../../packages/shell/src/page.ts";
import { type Still, useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { marking, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { type WaysBy, usePointedStop, waysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { struck } from "../../../packages/shell/src/ui/struck-out.tsx";
import type { TipWords } from "../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { figureReach, look } from "./art.tsx";
import { behindCount, behindHisDoors, behindTip, lastCaseOf, leavingOn, mapWithBehind, moreAhead, walksPast } from "./behind.ts";
import { gameAt, studyCount } from "./acts.ts";
import { bossOf, bossSays, wayIn, wayPastLine } from "../mechanics/cage/last-fight.ts";
import type { BlockCell, GlyphName, Model, Place, Shape } from "./shape.tsx";
import { ART, VALUE } from "./shape.tsx";
import type { Lit } from "./lights-up.tsx";
import { LAMP, LAMPS_CSS, chalked, darkOver, lightIn } from "./lights-up.tsx";
import { Walked, useWalks, type Way } from "./plan-walk.tsx";
import { TurnsOver, useTurnsOver } from "./turns-over.tsx";
import { LOUD_FS, SPARE, widthOf } from "./letters.ts";
import { HOLDS, PALETTE, useRead } from "./skin.tsx";
import { ASLEEP_SAYS, isAsleepRoom, isHardRoom, whoWaits } from "../mechanics/cage/hard-rooms.ts";
import { pictureOr } from "./skin/outline.ts";
import { stills } from "./skin/site.tsx";
import type { Listed } from "./phone/parts.tsx";
import { listedWords } from "./phone/parts.tsx";
import { useSaid } from "./phone/words.tsx";
import type { CorridorLine, PlanGeometry, Room, Sheet } from "./plan-lies.ts";
import { CORRIDOR, bossPageOf, corridorOrder, corridorsOf, sheetOf, titleLines } from "./plan-lies.ts";
import { foePage } from "./wiki.tsx";

/** A stop of the run's plan with its pay as the core gives it (`LeadPay`: with the tier's range, where its gold is one). */
type PlanStop = Omit<MapStopFacts, "pays"> & { readonly pays?: LeadPay };
type Pays = LeadPay;

/** The glyph of what a route left behind (packet section 4): his chalk arrow up the sheet. */
export const MARKS = { left: "left" } as const satisfies Readonly<Record<"left", GlyphName>>;

/** The guards' mark for a kind of stop, by what a stop of it does: a cross, a ringed cross, a question mark, lockers, bunks, Ruth's page, the hatch. */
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
 * What an Unknown is drawn as from the room before it on (content/map.ts `odd`; as asked, 2026-12-24): a room one hand
 * long wears a shut eye, since everything outside his cage sleeps in every one of them, and a fight the fight's cross.
 */
const OPENED = { asleep: "odd-asleep", fight: "odd-fight" } as const;
/** The word for a room that wears the shut eye. */
export const ASLEEP_WORD = "Asleep";

/** Whether a stop is an Unknown he has seen into, by the kind it is drawn as. */
const wasUnknown = (s: Pick<MapStopFacts, "kind">): boolean => s.kind === OPENED.asleep || s.kind === OPENED.fight;

/** The run's map with each Unknown he has seen into under the kind it is drawn as. */
export function opened<M extends { readonly stops: readonly { readonly kind: string; readonly case?: string }[]; readonly kinds: Readonly<Record<string, string>> }>(map: M, g: Game = game): M {
  const kinds = g.content.map?.kinds ?? {};
  const as = (s: M["stops"][number]): string => (s.case === undefined || kinds[s.kind]?.dealt !== "beside" ? s.kind : isAsleepRoom(g, s.case) ? OPENED.asleep : OPENED.fight);
  return { ...map, stops: map.stops.map((s) => ({ ...s, kind: as(s) })), kinds: { ...map.kinds, [OPENED.asleep]: ASLEEP_WORD, [OPENED.fight]: kinds["fight"]?.word ?? "Fight" } };
}

/**
 * Each kind of the plan drawn by its mark (packet section 4): the spine's rooms (the cold open, the middle room, the last
 * guard post) are fights, named on the plan; the stair is the boss, and in the gate's act (`act`) the front gate; a stop
 * hidden on purpose is the question mark.
 */
export function mapGlyphs(g: Game = game, act?: number): Readonly<Record<string, GlyphName>> {
  const kinds = g.content.map?.kinds ?? {};
  return { ...Object.fromEntries(Object.entries(kinds).map(([k, d]) => [k, markOf(d)] as const)), [OPENED.asleep]: "lids", [OPENED.fight]: "fight", [LAST_STOP]: act === GATE_ACT ? "gate" : "boss", [UNKNOWN_STOP]: "unknown" };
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

/** What an Unknown room may hold, said before it is reached (M9): one hand for a prize, where the plan has such rooms, or a fight and how many things are in it; and where he sees which. */
export function unknownSays(g: Game = game): string {
  const hidden = Object.values(g.content.map?.kinds ?? {}).filter((d) => d.hidden === true);
  const oneHand = Object.values(g.content.map?.some ?? {}).flatMap((x) => x.rooms.flat());
  const sizes = hidden.flatMap((d) => {
    const h = headsOf(g, d, oneHand);
    return h === null ? [] : [h];
  });
  if (sizes.length === 0 || sizes.length < hidden.length) return "from the room before it you see what it is";
  const least = Math.min(...sizes.map((s) => s.least));
  const most = Math.max(...sizes.map((s) => s.most));
  const many = least === most ? word(least) : `${word(least)} or ${word(most)}`;
  return `${oneHand.length === 0 ? "" : "one hand to win something with, or "}a fight with ${many} ${most === 1 ? "thing" : "things"} in it, and from the room before it you see which it is`;
}

/**
 * What a stop ahead holds and pays, in the game's words, for its tooltip after its kind's word ("Hard fight: win a
 * trophy and a card on top of what your cage pays"). A stop taken or walked past says only its kind; its name,
 * where the map gives one, says the rest.
 */
function stopSays(o: Observation, s: PlanStop, g: Game = gameAt(o)): string {
  if (s.been !== undefined) return "";
  if (s.kind === UNKNOWN_STOP) return unknownSays(g);
  if (s.kind === OPENED.asleep) return ASLEEP_SAYS;
  if (s.kind === OPENED.fight) return `win ${wonWords(s.pays)}`;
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
function eitherSays(o: Observation, of: readonly ("rest" | "study" | "fence")[], g: Game = gameAt(o)): string {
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
  if (o.run.map === undefined) return null;
  const map = opened(o.run.map, g);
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
 * The boss's page pinned over the act's last stop (story 6.1, synthesis 489 and 503: "the boss's page pinned beside the
 * stair"; packet section 4: "its picture and its rule"): the boss's name for its title and the art key of its drawing.
 * Regression (the G2 verifier, 2026-12-17): only Act 3 pinned a page; the stairs of Acts 1 and 2 had none (run-1a, run-act2).
 */
export type BossPage = { readonly title: string; readonly figure: string; readonly still: Still };

/** That boss's wiki page (`e:<id>`, wiki.tsx `foePage`), or null where the wiki holds none. */
export function bossThing(g: Game, kase: CaseDef | undefined): string | null {
  const figure = bossOf(g, kase)?.figure;
  return figure === undefined ? null : foePage(figure.replace(/^enemy\//, ""));
}

/** The page of the boss an act ends on (`kase`, `planLast`) with the figure its fight draws on it, drawn again when its picture comes; null in an act with no last fight. */
function useBossPage(g: Game, kase: CaseDef | undefined): BossPage | null {
  const boss = bossOf(g, kase);
  const still = useStill(stills, boss === null ? null : look.figureArt(boss.figure.replace(/^enemy\//, "")));
  return boss === null ? null : { title: boss.name, figure: boss.figure, still };
}

/**
 * Where its picture stands on its page: as tall as there is room for, or, for one much longer than it is tall, as wide as
 * the page with its feet where the others have theirs (2026-12-24: SCP-939 stood there a third as high as the rest). A
 * figure's picture is a square it fills the long way, its middle in the square's (cinema/still.ts).
 */
function onItsPage(figure: string, at: { readonly w: number; readonly picture: number }): CSSProperties {
  const w = at.w - 10, long = 2 * figureReach(figure);
  if (long < 1.5) return { left: 4, bottom: 4, width: w, height: at.picture };
  const side = Math.min(w, at.picture * long);
  return { left: 4 + (w - side) / 2, bottom: 4 - (side - side / long) / 2, width: side, height: side, pointerEvents: "none" };
}

/**
 * The boss's page as it hangs there: paper a little askew under a drawing pin, the boss's name for a title, and under it the
 * 3D figure the player will meet, its outline until that is drawn (skin/outline.ts). Pointed at, it says who it is and
 * how he plays (mechanics/cage/last-fight.ts); the rest is on his wiki page, a press away. Regression (seen on the pages, 2026-12-22):
 * O5's page and the Grey Man's showed a plain shape with two eyes, long after both were drawn as figures.
 */
export function BossSlip(props: { readonly map: MapFacts; readonly sheet: Sheet; readonly g: Game; /** The act's last fight. */ readonly kase: CaseDef | undefined; /** The plan is read whole by one press, and the page tells nothing of itself. */ readonly whole?: boolean }) {
  const { g, kase, sheet } = props;
  const phone = useForm() === "phone";
  const page = useBossPage(g, kase);
  const says = bossSays(g, kase) ?? { title: "", line: "" }, thing = bossThing(g, kase);
  const tip = useTip(says, { focusable: false });
  const last = sheet.rooms.get(props.map.stops.find((s) => s.kind === LAST_STOP)?.id ?? "");
  if (page === null || last === undefined) return null;
  const at = bossPageOf(sheet, last, page.title, phone);
  const { still, figure } = page;
  const drawn = look.figureArt(figure.replace(/^enemy\//, ""));
  return (
    <div {...(props.whole === true ? {} : { ...tip, ...(thing === null ? {} : { "data-thing": thing }) })} data-boss-page={page.title} role="img" aria-label={says.title} style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, boxSizing: "border-box", background: PALETTE.paper, color: PALETTE.ink, border: `1px solid ${PALETTE.steelDark}`, transform: "rotate(-4deg)", zIndex: 1 }}>
      <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: phone ? 1 : 2, width: phone ? 6 : 9, height: phone ? 6 : 9, marginLeft: phone ? -3 : -5, boxSizing: "border-box", borderRadius: "50%", background: PALETTE.tile, border: `1.5px solid ${PALETTE.ink}` }} />
      <span aria-hidden="true" className="display" style={{ position: "absolute", left: 0, right: 0, top: 9, textAlign: "center", fontSize: at.px, lineHeight: 1.05, letterSpacing: 0, whiteSpace: "nowrap" }}>
        {titleLines(page.title).map((l) => <span key={l} style={{ display: "block" }}>{struck(l)}</span>)}
      </span>
      {at.picture > 0 && <img alt="" aria-hidden="true" draggable={false} data-boss-picture={typeof still === "object" ? "figure" : "outline"} src={pictureOr(still, drawn)} style={{ position: "absolute", ...onItsPage(drawn, at), objectFit: "contain" }} />}
    </div>
  );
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

/** How a room is drawn: open now, ahead, stood on, or shut (walked past, or out of reach). */
export type RoomState = "open" | "ahead" | "taken" | "shut";

function roomState(s: MapStopFacts, open: ReadonlySet<string>, reach: ReadonlySet<string>): RoomState {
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

/** How faint what is out of the way of the room pointed at is. */
const DIM = 0.3;

const pointsOf = (pts: readonly (readonly [number, number])[]): string => pts.map(([x, y]) => `${x},${y}`).join(" ");

/** A harder fight ahead that pays a trophy beyond a plain fight's card (the Lockers' trophy is its kind's own mark). */
export const paysTrophy = (s: MapStopFacts): boolean => s.been === undefined && s.pays?.relic === true && mapGlyphs()[s.kind] === "hard";

/** The mark by a room walked past that left something (page.ts `ATTR.stopMark`): his chalk arrow on its corner. */
function LeftMark(props: { readonly stop: MapStopFacts; readonly room: Room }) {
  const { stop, room: { box: b } } = props;
  const says = stop.left?.says ?? "", tip = useTip({ title: says, line: "" }, { focusable: false });
  const size = Math.max(16, Math.round(b.h * 0.38));
  return (
    <span {...tip} role="img" aria-label={says} data-stop-mark="left" data-mark-of={stop.id} className="display" style={{ position: "absolute", left: b.x + b.w - size * 0.6, top: b.y - size * 0.4, width: size, height: size, borderRadius: "50%", background: INK.sheet, boxShadow: `0 0 0 2px ${INK.chalk}`, display: "inline-flex", alignItems: "center", justifyContent: "center", color: INK.chalk, fontSize: "var(--fs-lg)", whiteSpace: "nowrap", zIndex: 1 }}>
      <Glyph name={MARKS.left} size={Math.round(size * 0.8)} />
    </span>
  );
}

/** What the small question mark says of its room, and on a phone the room itself. */
export const WAS_UNKNOWN = { title: "This was Unknown", line: "From the room before it you see what an Unknown is." } as const;

/**
 * The guards' question mark on the corner of a room that was an Unknown (2026-12-27; turns-over.tsx says why), small, as his
 * arrow is on a room walked past. It lies in the room, so a press on it is one on the room, and comes as the room's sign turns
 * over (`far`). On a phone it has no words of its own: the room's say it.
 */
function WasUnknown(props: { readonly of: string; readonly room: Pick<Rect, "w" | "h">; readonly border: number; readonly shut: boolean; readonly far: number; readonly phone: boolean }) {
  const { room, border, phone } = props;
  const tip = useTip(WAS_UNKNOWN, { focusable: false });
  const size = Math.max(phone ? 13 : 16, Math.round(room.h * 0.38));
  return (
    <span {...(phone ? {} : tip)} aria-hidden="true" data-was-unknown={props.of} style={{ position: "absolute", left: room.w - border - size * 0.7, top: room.h - border - size * 0.7, width: size, height: size, borderRadius: "50%", background: props.shut ? INK.shut : INK.sheet, boxShadow: `0 0 0 ${phone ? 1 : 1.5}px ${props.shut ? INK.faded : INK.print}`, display: "inline-flex", alignItems: "center", justifyContent: "center", color: props.shut ? INK.faded : INK.pencil, opacity: Math.max(0, 2 * props.far - 1), zIndex: 1 }}>
      <Glyph name="unknown" size={Math.round(size * 0.86)} />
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

/** The plate: its letters on a phone (a desk's are as large as is read), and in px its height over them, its two sides, and the gap to the room's own sign. */
const PLATE = { px: 12, over: 3, pad: 8, gap: 3 } as const;

/**
 * Where a Hard room's plate hangs, from the room's own corner: beside its sign, which moves `aside` to its left to make
 * the room, or across its foot where the room is too narrow for both (a phone's plan), and across its head in the lowest
 * row, where the sheet ends `under` px below the room and would cut it.
 */
export function plateAt(says: string, room: Pick<Rect, "w" | "h">, sign: number, px: number = PLATE.px, under = Infinity): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly px: number; readonly aside: number } {
  const w = Math.round(widthOf(says, px, "loud", 0) * SPARE) + PLATE.pad;
  const h = Math.round(px + PLATE.over);
  const both = sign + PLATE.gap + w;
  if (both > room.w - 8) return { x: Math.round((room.w - w) / 2), y: h - 5 > under ? 5 - h : room.h - 5, w, h, px, aside: 0 };
  const left = Math.max(4, Math.round((room.w - both) / 2));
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
      {struck(props.says)}
    </span>
  );
}

/**
 * Whether a room ahead has been named to him: a tip names a Fight that is dealt only as he enters it (steps.ts `tell`), so
 * one of those with a name before he has been there was told.
 */
export const toldRoom = (s: MapStopFacts, g: Game): boolean => s.name !== undefined && s.been === undefined && g.content.map?.kinds[s.kind]?.dealt === "entered";

/** Why a room ahead bears a name. Regression (a player, 2026-12-28): one name had come up on the map, and nothing said that a tip had brought it. */
const TOLD_SAYS = "A tip gave you its name.";

/** A told name's letters on its slip, by form, and by them the slip's height. */
const TOLD = { px: { desk: LOUD_FS.sm, phone: 15 }, h: 1.24 } as const;

/**
 * Where a told name lies: at its room's foot, or across the room itself, or on its head, the first on the sheet that lies over
 * no other room (on a phone's plan the next column's rooms stand half a room lower). Level with the room's own side near
 * the sheet's edges, else about its middle, else whichever way is clear. The room it lies across is a Fight's, whose name says more than its sign does.
 */
function toldAt(name: string, room: Room, rooms: readonly Room[], sheet: Rect, px: number): Rect {
  const { box: b, cx, cy } = room;
  const w = Math.round(widthOf(name, px, "loud", 0) * SPARE) + 10, h = Math.round(px * TOLD.h);
  const third = (cx - sheet.x) / sheet.w;
  const [left, middle, right] = [b.x, cx - w / 2, b.x + b.w - w];
  const xs = third < 1 / 3 ? [left, middle, right] : third > 2 / 3 ? [right, middle, left] : [middle, left, right];
  const ys = [b.y + b.h - 2, Math.floor(cy - h / 2), b.y + 2 - h];
  const on = (x: number, y: number): boolean => x >= sheet.x && x + w <= sheet.x + sheet.w && y >= sheet.y && y + h <= sheet.y + sheet.h;
  const over = (x: number, y: number): boolean => rooms.some((r) => r.id !== room.id && x < r.box.x + r.box.w - 2 && r.box.x + 2 < x + w && y < r.box.y + r.box.h - 2 && r.box.y + 2 < y + h);
  const [x, y] = ys.flatMap((y) => xs.map((x) => [x, y] as const)).find(([x, y]) => on(x, y) && !over(x, y)) ?? [xs[0]!, ys[0]!];
  return { x, y, w, h };
}

/**
 * The name of a room a tip told him, on a slip of paper stuck to the room from then on. Paper and not the highlighter,
 * which a room open now has. Regression (a first-time player, 2026-12-22): No Such Department's tip said "The
 * Meeting" in the log, nothing on the map said where that was, and he pointed at rooms one at a time until he found it.
 */
function ToldName(props: { readonly name: string; readonly room: Room; readonly rooms: readonly Room[]; readonly sheet: Rect; readonly shut: boolean }) {
  const px = TOLD.px[useForm()], at = toldAt(props.name, props.room, props.rooms, props.sheet, px);
  return (
    <span aria-hidden="true" data-stop-told={props.room.id} className="display" style={{ position: "absolute", left: at.x, top: at.y, width: at.w, height: at.h, boxSizing: "border-box", display: "grid", placeItems: "center", transform: "rotate(-1.5deg)", whiteSpace: "nowrap", fontSize: px, lineHeight: 1, letterSpacing: 0, background: props.shut ? INK.shut : INK.sheet, color: props.shut ? INK.faded : INK.pencil, border: `1px solid ${props.shut ? INK.faded : INK.print}`, boxShadow: props.shut ? undefined : `1px 2px 0 ${INK.faded}`, pointerEvents: "none", zIndex: 1 }}>
      {struck(props.name)}
    </span>
  );
}

/**
 * A room's tooltip line: its name, as a sentence of its own, then what it holds and pays, what it left behind, and what a
 * click does to the course (`plot`). `titled`: its name is in the tip's title already. Regression (the lookers, T7 r5, 2026-12-12): "Win a card.
 * The Night Shift's Lockers Click to plot your course through it."
 */
function roomLine(s: MapStopFacts, plot: string, choosing = false, titled = false): string {
  const says = s.says === undefined || s.says === "" ? "" : `${s.says.charAt(0).toUpperCase()}${s.says.slice(1)}.`;
  const named = s.name === undefined || titled ? "" : /[.!?]$/.test(s.name) ? s.name : `${s.name}.`;
  // The room he stands in while its choice is open is not done: it waits on him. Regression (G2 r1 p1, the looker-rules,
  // 2026-12-17): the Rest room he stood in said "Done." while it still offered sleep or Ruth's page.
  const been = choosing ? CHOOSING_LINE : s.name !== undefined ? "" : s.been === "taken" ? "Done." : s.been === "passed" ? "Walked past." : "";
  return [named, says, been, s.left?.says ?? "", plot].filter((x) => x !== "").join(" ");
}

/** What a room says that no way ahead of him leads to: the plan washes it grey. */
export const OUT_OF_REACH = "You can't get there any more.";

/** What the room he stands in says while it waits on his choice. */
const CHOOSING_LINE = "You're here: pick what to do here first.";

/** The pin he sticks in a room on his course: a mark is a thing of the game's world and no box round the room (BRIEF 5.178, 2026-12-25). */
const CoursePin = (props: { readonly of: string; readonly box: Rect; readonly unit: number }) => (
  <svg data-planned={props.of} aria-hidden="true" width={20 * props.unit} height={24 * props.unit} viewBox="0 0 20 24" style={{ position: "absolute", left: props.box.x + props.box.w - 12 * props.unit, top: props.box.y - 14 * props.unit, pointerEvents: "none", zIndex: 1 }}>
    <path d="M9 13 4 22" stroke={INK.pencil} strokeWidth={2} strokeLinecap="round" />
    <circle cx={12} cy={8} r={7} fill={INK.chalk} stroke={INK.pencil} strokeWidth={1.5} />
    <circle cx={9.5} cy={5.5} r={2} fill={INK.sheet} />
  </svg>
);

/** One room: its kind's mark in the guards' pencil; a control where it is open now (taken by its action) or ahead (plotted). `dim`: it is out of the way of the room pointed at. */
function RoomOf(props: { readonly stop: MapStopFacts; readonly map: MapFacts; readonly room: Room; readonly state: RoomState; readonly here: boolean; readonly fighting: boolean; readonly choosing?: boolean; readonly boss?: string | null; /** What the run's last fight says of itself, title and all (last-fight.ts). */ readonly says?: TipWords | null; readonly who?: string | null; /** A tip named it to him. */ readonly told?: boolean; readonly page?: string | null; readonly past?: number; readonly pastWord?: string; readonly leaves?: boolean; readonly planned: boolean; readonly dim: boolean; readonly actionKey: ActionKey | undefined; readonly glyph: GlyphName; readonly plot: (id: string) => void; readonly unit: number; /** Where the sheet ends below. */ readonly foot: number; /** The plan it is on, by its rooms and ways (`planKey`). */ readonly on: string }) {
  const s = props.stop;
  const phone = useForm() === "phone", was = wasUnknown(s);
  const far = useTurnsOver(was && props.state === "open" ? `${s.id} ${props.on}` : null);
  const word = props.map.kinds[s.kind] ?? s.kind;
  // The tooltip says the kind and what it holds and pays, so a harder fight says its pay before it is chosen; a room
  // stood on or walked past says its name where the plan gives one, and what it left behind.
  // The kind is the title and what it holds the line: the shell sets a title in capitals, and a whole sentence there read
  // as four lines of shouting (the first-timer, T7 r4, 2026-12-12). A room ahead says what a click does to the course.
  // An open room said "Click to go there." until 2026-12-23: two sentences are what a sign's words may be, and those say what the room gives and what it costs.
  // An open Hard room says what walking past it does (last-fight.ts `WALK_PAST`), and an open room that walks past another
  // says so before it is taken (B5.24-harder-shown: what a way costs is drawn on the choice).
  const leaves = wayPastLine(props.past ?? 0, props.pastWord ?? "Hard fight", props.leaves === true);
  const plot = props.state === "ahead" ? (props.planned ? "It's on your course: click to take it off." : "Click to plot your course through it.") : props.state === "open" && props.actionKey !== undefined ? [leaves, props.planned ? "It's on your course." : ""].filter((x) => x !== "").join(" ") : props.state === "shut" && s.been === undefined ? OUT_OF_REACH : "";
  // Who waits in a Hard room, and nothing about how it is won (hard-rooms.ts).
  const who = props.who ?? null;
  // A fight with a name has it in the title. Regression (a player, 2026-12-28): "Held." at the head of the line read as a state the fight was in.
  const titled = who ?? props.boss ?? s.name ?? "";
  const line = (props.told === true ? `${TOLD_SAYS} ` : "") + roomLine(s, plot, props.choosing === true, titled === s.name) + (was && phone ? ` ${WAS_UNKNOWN.title}.` : "");
  // A harder room keeps its pay in its title, short, so it is said on the choice itself (B5.24-harder-shown; the gate's
  // screen.harder-way reads a way's own words and its tooltip's title).
  // The act's last stop names who waits there, as its page by the stair does (G2 r1 p1, the looker-screen: it said "Boss").
  // Its wiki page (`data-thing`, shell-things'): who the plan says waits there, else what such a room is (the shell's
  // `useStopPage`). An Unknown's is the page of all that can stand at one. The act's last stop: the page of who waits there
  // (`page`, its boss's), where the wiki holds one. A finger's hold on the stop opens its words, whose WIKI opens that page
  // (the stop's tap goes there; beast-wiki verify r2, 2026-12-20).
  const own = useStopPage(who === null ? s : { ...s, name: who }, word), thing = props.page ?? own;
  const about = [titled, paysTrophy(s) ? "pays a trophy" : ""].filter((x) => x !== "").join(", ");
  // An open room is gone into by a click, so a right click plots the course through it (the owner, 2026-12-25).
  const marks = marking(props.planned, props.actionKey === undefined ? null : () => props.plot(s.id), { mark: "Right-click to plot your course through it.", off: "Right-click to take it off your course.", marks: "Plot your course through it", takes: "Take it off your course" });
  const tip = marks.on(useSaid({ ...(props.says ?? { title: about === "" ? word : `${word}: ${about}`, line }), ...marks.words }));
  const read = useRead();
  const b = props.room.box, u = props.unit;
  const edge = Math.round((props.state === "open" ? 3 : 2) * u);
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
    ...HOLDS,
    background: props.state === "open" ? INK.highlighter : props.state === "shut" ? INK.shut : INK.sheet,
    color: props.state === "shut" ? INK.faded : INK.pencil,
    border: `${edge}px solid ${props.state === "shut" ? INK.faded : INK.print}`,
  };
  const attrs: Record<string, string> = { ...(thing === null ? {} : { "data-thing": thing }), "data-stop": s.id, "data-stop-kind": s.kind, "data-stop-been": s.been ?? (props.state === "open" ? "next" : props.state === "shut" ? "shut" : "ahead"), ...(props.here ? { "aria-current": "location" } : {}) };
  const size = Math.max(14, Math.round(Math.min(b.w, b.h) * 0.72));
  const plate = who === null ? null : plateAt(plateSays(who), b, size, read(PLATE.px), props.foot - b.y - b.h);
  const sign = <TurnsOver far={far} was={<Glyph name="unknown" size={size} />} is={<Glyph name={props.glyph} size={size} title={word} />} />;
  const glyph = (
    <>
      {plate === null || plate.aside === 0 ? sign : <span style={{ display: "inline-flex", transform: `translateX(${-plate.aside}px)` }}>{sign}</span>}
      {plate !== null && <CellPlate says={plateSays(who!)} at={plate} border={edge} shut={props.state === "shut"} />}
      {was && <WasUnknown of={s.id} room={b} border={edge} shut={props.state === "shut"} far={far} phone={phone} />}
    </>
  );
  // His chalk on the door: one tally on a room he cleared, a bar across the foot of one he walked past. The room he is
  // fighting in is not cleared yet. Regression (the looker-screen, T7 r3, 2026-12-12): opened in a fight, the map drawer
  // drew the room being fought with the cleared tally before the fight was won.
  const cleared = props.state === "taken" && !(props.here && props.fighting);
  const chalk = cleared || s.been === "passed" ? <span aria-hidden="true" data-chalk={cleared ? "cleared" : "passed"} data-chalk-of={s.id} style={{ position: "absolute", left: cleared ? b.x + b.w - 10 * u : b.x + 4, top: cleared ? b.y + 3 * u : b.y + b.h - 2 * u, width: cleared ? 3 * u : b.w - 8, height: cleared ? b.h - 6 * u : 3 * u, borderRadius: 2, background: INK.chalk, transform: cleared ? "rotate(12deg)" : undefined, pointerEvents: "none" }} /> : null;
  const label = `${props.here ? "You are here: " : ""}${word}${who === null ? "" : `: ${who}`}`;
  // On a phone what a finger takes is a finger's size, and the room is drawn inside it (plan-lies.ts `Room.hit`).
  const { hit: h } = props.room, whole = h.w === b.w && h.h === b.h, faint = props.dim ? { opacity: DIM } : {};
  const outer: CSSProperties = whole ? { ...look, ...faint } : { ...faint, position: "absolute", left: h.x, top: h.y, width: h.w, height: h.h, minWidth: 0, minHeight: 0, padding: 0, background: "transparent", border: "none", boxShadow: "none", outline: "none" };
  const drawn = whole ? glyph : <span aria-hidden="true" style={{ ...look, left: b.x - h.x, top: b.y - h.y }}>{glyph}</span>;
  const body =
    props.actionKey !== undefined ? (
      <ActionButton actionKey={props.actionKey} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={outer}>
        {drawn}
      </ActionButton>
    ) : props.state === "ahead" ? (
      <UiButton onClick={() => props.plot(s.id)} label={label} control={`plot-${s.id}`} tip={tip} attrs={{ ...attrs, "aria-pressed": String(props.planned) }} style={outer}>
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
      {props.planned && <CoursePin of={s.id} box={b} unit={u} />}
    </>
  );
}

/**
 * The ways of a plan on its sheet: each the print under its pale blue tint, one that is shut washed grey. While a room is
 * pointed at (`by`) those there lie under the highlighter, those on from it have a line of it down their middle, and the rest
 * are faint. Each is drawn whole in turn over a margin of the sheet's paper, the shut ones
 * first, so where two cross the later passes over the earlier with a break either side, and a crossing never reads as a
 * join. Regression (the first-timer, T7 r7, 2026-12-12): every print was drawn under every tint, so crossing corridors ran
 * together, and one fight read as leading to the Rest above it. Each begins with a knob at its room's side, over every way: where a steep one
 * passed close by, a room seemed to have no way on (a player, 2026-12-27). `children`: his chalk, over them all. `past`: a video's plan, whose ways lead nowhere now.
 */
export function Ways(props: { readonly map: Pick<MapFacts, "paths">; readonly sheet: Sheet; readonly lines: ReadonlyMap<string, CorridorLine>; readonly shut: (a: string, b: string) => boolean; readonly by?: WaysBy | null; readonly past?: boolean; readonly children?: ReactNode }) {
  const { sheet, lines, by = null } = props, { w, h } = sheet.paper, u = sheet.unit;
  const goes = ([a, b]: readonly [string, string]) => by?.road(a, b) ?? null, rank = (p: readonly [string, string]): number => [null, "on", "there"].indexOf(goes(p));
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
      {[...corridorOrder(props.map.paths, props.shut)].sort((p, q) => rank(p) - rank(q)).map(([a, b]) => {
        const pts = lines.get(`${a}>${b}`);
        if (pts === undefined) return null;
        const at = pointsOf(pts), shut = props.shut(a, b), way = goes([a, b]);
        return (
          <g key={`${a}>${b}`} data-corridor={`${a}>${b}`} {...(way === null ? {} : { "data-lit": way })} opacity={by !== null && way === null ? DIM : 1}>
            <polyline data-corridor-casing="" points={at} fill="none" stroke={INK.sheet} strokeWidth={CORRIDOR.casing * u} strokeLinecap="butt" />
            <polyline points={at} fill="none" stroke={shut ? INK.faded : INK.print} strokeWidth={CORRIDOR.print * u} strokeLinecap="round" opacity={shut ? 0.35 : 1} />
            <polyline {...(props.past === true ? {} : { "data-path": `${a}>${b}` })} points={at} fill="none" stroke={way === "there" ? INK.highlighter : shut ? INK.shut : INK.corridor} strokeWidth={CORRIDOR.tint * u} strokeLinecap="round" />
            {way === "on" && <polyline points={at} fill="none" stroke={INK.highlighter} strokeWidth={CORRIDOR.tint * u * 0.45} strokeLinecap="round" />}
          </g>
        );
      })}
      {props.map.paths.map(([a, b]) => {
        const from = lines.get(`${a}>${b}`)?.[0], shut = props.shut(a, b), out = CORRIDOR.knob * u;
        return from === undefined ? null : <circle key={`${a}>${b}`} data-way-begins={`${a}>${b}`} cx={from[0] + (sheet.stands ? 0 : out)} cy={from[1] - (sheet.stands ? out : 0)} r={out} fill={shut ? INK.faded : INK.print} stroke={INK.sheet} strokeWidth={u} opacity={by !== null && goes([a, b]) === null ? DIM : shut ? 0.35 : 1} />;
      })}
      {props.children}
    </svg>
  );
}

/** His chalk along a way: down one he walked, in dashes along one he plots. */
export const ChalkWay = (props: { readonly line: CorridorLine; readonly unit: number; readonly dashed?: boolean }) => <polyline points={pointsOf(props.line)} fill="none" stroke={INK.chalk} strokeWidth={CORRIDOR.chalk * props.unit} strokeDasharray={props.dashed === true ? `${7 * props.unit} ${5 * props.unit}` : undefined} strokeLinecap="round" />;

/** The sheet's paper, where a page lays the plan. */
export const paperOf = (sheet: Sheet): CSSProperties => ({ position: "absolute", left: sheet.paper.x, top: sheet.paper.y, width: sheet.paper.w, height: sheet.paper.h, background: INK.sheet, borderRadius: 4, boxShadow: `${2 * sheet.unit}px ${3 * sheet.unit}px 0 ${INK.faded}` });

/**
 * The plan of the floor (packet section 4), lying (2026-12-24, as asked: "on the desk too, as on a phone"): the act's first
 * row at the left and its last at the right, each row's rooms down its column, on the sheet's paper; the ways, his face
 * pinned where he is, his chalk down the way he took and in dashes along the one he plots, and the boss's page over the
 * act's last room. `open`: the rooms he may enter now, each by the legal action that takes it; empty, the plan is looked
 * at (the drawer) and nothing on it is taken. `game`: the game the plan's act is read from; absent, the one `planOf` read
 * the plan with. `over`: what the page says for a moment, in the sheet's empty corner under the act's first room, so no
 * room moves as it comes and goes. Regression (a fresh player, 2026-12-23): a Rest room's choice and then the +21 of his
 * sleep each took a row over the sheet, so the map went down and up again, and a click where a room had just been fell on nothing.
 */
export function SitePlan(props: { readonly over?: ReactNode; readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly geometry: PlanGeometry; readonly act: number; readonly fighting?: boolean; readonly choosing?: boolean; /** The room he is on his way to as the step to it is told (plan-walk.tsx). */ readonly walks?: string | null; readonly game?: Game }) {
  const { map } = props;
  const phone = useForm() === "phone";
  const g = props.game ?? planGame(map);
  const sheet = sheetOf(map, props.geometry), { rooms, unit: u, paper } = sheet;
  const glyphs = mapGlyphs(g, props.act), last = planLast(map, g, props.act);
  const [course, toggle] = useCourse(map), on = planKey(map);
  const [over, points] = usePointedStop(), by = over === null ? null : waysBy(map, over);
  // The room he is on his way to is lit until he is in it.
  const open = new Set([...Object.keys(props.open), ...(props.walks == null ? [] : [props.walks])]);
  const reach = reachOf(map);
  const byId = new Map(map.stops.map((s) => [s.id, s] as const));
  const state = (id: string): RoomState => roomState(byId.get(id)!, open, reach);
  // A way is dashed where the course walks it: from where he stands to its first room, then room to room.
  const legs = new Set([map.at, ...course].flatMap((a, i, xs) => (i + 1 < xs.length && a !== null ? [`${a}>${xs[i + 1]}`] : [])));
  const lines = corridorsOf(map, sheet);
  // The hover's words keep off the rooms next to the one pointed at, whose signs its lit ways lead to.
  const near = by === null ? [] : map.paths.filter(([a, b]) => (a === over || b === over) && by.road(a, b) !== null).flatMap((ends) => ends.flatMap((id) => rooms.get(id)?.box ?? []));
  const keep = near.length === 0 ? null : { x: Math.min(...near.map((r) => r.x)), y: Math.min(...near.map((r) => r.y)), r: Math.max(...near.map((r) => r.x + r.w)), b: Math.max(...near.map((r) => r.y + r.h)) };
  // His face, on the upper left corner of the room he stands in.
  const here = map.at === null ? null : (rooms.get(map.at) ?? null);
  const face = Math.round(24 * u);
  const pin = (r: Room): Point => ({ x: r.box.x + face / 6, y: r.box.y + face / 6 });
  const goes = props.walks == null ? undefined : rooms.get(props.walks), line = map.at === null || goes === undefined ? undefined : lines.get(`${map.at}>${goes.id}`);
  const way: Way | null = here === null || goes === undefined || line === undefined ? null : { to: goes.id, line, from: pin(here), pinned: pin(goes) };
  const plan = useRef<HTMLDivElement>(null);
  useWalks(plan, way);
  return (
    <div ref={plan} data-region="map" {...points} style={paperOf(sheet)}>
      <Ways map={map} sheet={sheet} lines={lines} shut={(a, b) => state(a) === "shut" || state(b) === "shut"} by={by}>
        {map.paths.map(([a, b]) => {
          const pts = lines.get(`${a}>${b}`), walked = byId.get(a)?.been === "taken" && byId.get(b)?.been === "taken";
          return pts === undefined || (!walked && !legs.has(`${a}>${b}`)) ? null : <ChalkWay key={`${a}>${b}`} line={pts} unit={u} dashed={!walked} />;
        })}
        <Walked way={way} ink={INK.chalk} wide={CORRIDOR.chalk * u} />
      </Ways>
      {map.stops.map((s) => {
        const room = rooms.get(s.id);
        if (room === undefined) return null;
        const past = props.open[s.id] === undefined ? 0 : walksPast(g, map, s.id).length;
        const boss = s.kind === LAST_STOP ? (bossOf(g, last)?.name ?? null) : null;
        return <RoomOf key={s.id} on={on} stop={s} map={map} room={room} unit={u} foot={paper.h} boss={boss} says={s.kind === LAST_STOP && wayIn(g, last) !== null ? bossSays(g, last) : null} who={whoIn(s, g, props.act)} told={toldRoom(s, g)} page={s.kind === LAST_STOP ? bossThing(g, last) : null} state={state(s.id)} here={map.at === s.id} fighting={props.fighting === true} choosing={props.choosing === true && map.at === s.id} past={past} pastWord={map.kinds[[...leavingOn(g, map)][0] ?? ""] ?? "Hard fight"} leaves={props.open[s.id] !== undefined && leavingOn(g, map).has(s.kind)} planned={course.includes(s.id)} dim={by !== null && s.id !== map.at && !by.there.has(s.id) && !by.on.has(s.id)} actionKey={props.open[s.id]} glyph={glyphs[s.kind] ?? "fight"} plot={toggle} />;
      })}
      {/* What the route left behind, by the rooms, never washed with a room walked past (BRIEF 5.27). On a phone it is in each room's words. */}
      {!phone && map.stops.flatMap((s) => {
        const room = rooms.get(s.id);
        return room === undefined || s.left === undefined ? [] : [<LeftMark key={`${s.id}:mark`} stop={s} room={room} />];
      })}
      {map.stops.map((s) => {
        const room = rooms.get(s.id);
        return room !== undefined && toldRoom(s, g) && <ToldName key={`${s.id}:told`} name={s.name!} room={room} rooms={[...rooms.values()]} sheet={{ x: 0, y: 0, w: paper.w, h: paper.h }} shut={state(s.id) === "shut"} />;
      })}
      {keep !== null && <div data-tip-clear="" aria-hidden="true" style={{ position: "absolute", left: keep.x, top: keep.y, width: keep.r - keep.x, height: keep.b - keep.y, pointerEvents: "none" }} />}
      <BossSlip map={map} sheet={sheet} g={g} kase={last} />
      {props.over != null && <div data-over-plan="" style={{ position: "absolute", left: 4 * u, bottom: 4 * u, zIndex: 2 }}>{props.over}</div>}
      {here !== null && (
        <span aria-hidden="true" data-here-face="" style={{ position: "absolute", left: here.box.x - face / 3, top: here.box.y - face / 3, width: face, height: face, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 ${2 * u}px ${INK.chalk}`, pointerEvents: "none", zIndex: 1 }}>
          <Art artKey={ART.face} w={face} h={face} fit="cover" />
        </span>
      )}
    </div>
  );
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
const TALLY_MOST = 10;

/** How many cells stand on the card in a row, and how many rows fit in `h`: the rest are counted on its last chip. */
export function blockFit(n: number, h: number): { readonly perRow: number; readonly shown: number } {
  const perRow = Math.max(1, Math.floor((BLOCK_W - 2 * CELL_PAD + CELL_GAP) / (CELL + CELL_GAP)));
  const rows = Math.max(1, Math.floor((h - BLOCK_HEAD - 2 * CELL_PAD + CELL_GAP) / (CELL + DAYS_H + CELL_GAP)));
  const room = perRow * rows;
  return { perRow, shown: n <= room ? n : room - 1 };
}

/** A thing's name by its content id ("D-Class"), as the game the run is on names it. */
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
 * His block after the run (synthesis 5 and 12.3; LN171, LN181), on an index card: each cell he has shut, its heads behind
 * its door and its days chalked under it. The only place a day is drawn: nothing on a fight's screen is called a day. Cells past what the card holds are counted on its last chip.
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

/** What the days on the doors are. */
const DAYS_SAID = "A door gets one day for each row of the plan you climb.";
/** The most cells the count's words list, each on a line. */
const CELLS_LISTED = 12;

/** Every cell by who is in it and the days on its door, as the count's words list them; past `CELLS_LISTED`, how many more. */
function cellRows(block: readonly BlockCell[], g: Game = game): readonly Listed[] {
  const shown = block.length <= CELLS_LISTED ? block.length : CELLS_LISTED - 1;
  const rows = block.slice(0, shown).map((c): Listed => ({ title: cellTip(c, g).title, line: `${c.days} ${c.days === 1 ? "day" : "days"}` }));
  return shown === block.length ? rows : [...rows, moreCells(block.length - shown)];
}

/**
 * The run bar's count of his cells between fights (synthesis 12.3: the run line's "cells 9"), with who is in each and the
 * days on its door under the pointer (LN171, LN181); nothing before the first door shuts.
 */
export function CellsItem(props: { readonly block: readonly BlockCell[]; /** Whose cells stand empty again (back_in.tsx `outAgain`). */ readonly out: readonly string[]; readonly valueOf: string | undefined }) {
  const n = props.block.length;
  if (n === 0) return null;
  const heads = props.block.reduce((a, c) => a + c.heads, 0), empty = props.out.length;
  const gone = empty === 0 ? "" : ` ${list(props.out)} got out again, so ${numberWord(empty)} of the cells ${empty === 1 ? "is" : "are"} empty.`;
  return <BarItem glyph="cell" n={n} valueOf={props.valueOf} label={`Cells: ${n}`} tip={listedWords({ title: `${n} ${n === 1 ? "cell" : "cells"}`, line: `${heads} locked up this run.${gone} ${DAYS_SAID}` }, cellRows(props.block), "cells")} />;
}
