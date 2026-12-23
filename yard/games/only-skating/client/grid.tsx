// The run between fights, on the zine's double page (B5.27-run-page; packet-vigil.md section 7; LN20, LN22). The act's
// map as the engine shows it (`RunLayer.map` = the observation's `run.map`) is drawn as the page of the zine the run is
// travelled on, over the act's own painted place, dark (`ART.plate(act)`), the route left to
// right across the gutter, the boss big at the far edge. Her pen line, in her verdigris, is the way taken, dotted pencil
// the ways ahead, and a stop she left behind is scribbled out. Each fight is its party's face in an inked ring with the
// symbol of each kind of trick its spot helps on a tag at its rim, read from the pack's own spot data (LN616, LN617,
// LN638: one symbol a kind, the same as on a card and the bar); a hard fight is bigger and ringed twice with the part it
// pays drawn under it; a Stash, a Rest and a Shop each its own mark. Where she stands is her own drawing on the stop. The
// key runs along the bottom margin in plain words, the kinds of stop over the four kinds of trick, and no word crosses a
// stop, a road or the place's sky.
//
// The shell's `RunMap` draws a stop by its kind's glyph alone, every stop one size and every road ahead solid, so the
// page is drawn here with its contract (page.ts `ATTR.stop`, `.stopKind`, `.path`, `.stopMark`, `.markOf`, `.markN`,
// `.stopLifted`, `.pathShut`): every stop and road with its attributes, each stop's kind word and what it holds and
// pays in its tooltip, the stops open now the page's controls, any stop ahead pressed to mark it on the way she plans
// (BRIEF 5.27, "plot your way out"), so `screen.map-shows-ahead` and `screen.harder-way` read it as they read RunMap.

import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { useState, useSyncExternalStore } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { PLOT_LINE, keyKinds, mapLayout, stopLine, stopSays } from "../../../packages/shell/src/ui/RunMap.tsx";
import { TIP_SPARE, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { parties } from "../bible/story.ts";
import { UNDER_PAYS } from "../content/act1.ts";
import { game } from "../content/index.ts";
import { readsKinds, rowOf, spotSays } from "../mechanics/line/spots.ts";
import type { CaseLine, SpotPay } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { POCKET, SIGN_RED } from "./skin/palette.ts";
import { StopBarred } from "./barred.tsx";
import { mapSeen } from "./life.ts";
import { PageLife, ToAndFro } from "./living-page.tsx";
import type { Figure } from "./quits.tsx";
import { Standing, WantsOut, heldAt, quitterOf } from "./quits.tsx";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { GlyphName, Kind, Model, PartyId, Shape, SpotShape } from "./shape.tsx";
import { ART, FIG, KINDS, TERM, kindGlyph, pageObs, partyGlyph, partyOfMark, stopTerm } from "./shape.tsx";
import { KIND_FOR, useTermTip } from "./line.tsx";
import { Ride } from "./ride.tsx";
import { PayMark, payMark } from "./spot-board.tsx";
import { useSetsAhead } from "./sets-ahead.ts";

// ---- the run layer -------------------------------------------------------------------------------------------------------

/** A map's stops open now, each by the legal action that goes there. */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}

/** The way into the last act's one fight, where the board holds nothing else to walk to: the pump room's door, not a page of the map. */
export function lastDoor(m: Model): { readonly key: ActionKey; readonly name: string } | null {
  const act = pageObs(m)?.run.act ?? 0;
  const ways = Object.values(stopsOpen(m.legal));
  return ways.length === 1 && act === LAST_ACT ? { key: ways[0]!, name: bossName(act) ?? "" } : null;
}
const LAST_ACT = Math.max(...game.content.acts.map((a) => a.act));

/**
 * The run layer's state (game.ts `Views.layer`): the run is travelled on the act's map, so its places are the map's
 * stops: those she stood on, in the order of their rows, and those open now, each by the legal `travel` that goes there.
 * The map is the engine's, with what a route left behind said on its stops (behind.ts).
 */
export function layerOf(m: Model): RunLayer<string> {
  const o = pageObs(m);
  const map = o?.run.map;
  if (o === null || map === undefined) return { passed: [], open: [] };
  const passed = map.stops
    .filter((s) => s.been === "taken")
    .sort((a, b) => a.row - b.row)
    .map((s) => s.id);
  const open = Object.entries(stopsOpen(m.legal)).map(([stop, key]) => ({ key, place: stop }));
  return { passed, open, map: mapWithBehind(game, map, o) };
}

/** The glyph a kind of stop draws (packet 5): a fight, a hard fight, the marker X of a Stash, a Rest's sleeping bag, a Shop's rose wheel, the boss. */
export function mapGlyphs(g: Game = game): Readonly<Record<string, GlyphName>> {
  const kinds = g.content.map?.kinds ?? {};
  const of = Object.entries(kinds).map(([k, d]): readonly [string, GlyphName] => {
    const does = d.does;
    if (does.does === "fight") return [k, does.tier === "elite" ? "hard" : "fight"];
    if (does.does === "prize") return [k, "stash"];
    if (does.does === "fence") return [k, "shop"];
    if (does.does === "study") return [k, "upgrade"];
    return [k, "rest"];
  });
  return { ...Object.fromEntries(of), [LAST_STOP]: "boss", [UNKNOWN_STOP]: "unknown" };
}

/** The kinds of stop that are the harder fight (a fight of the elite tier). */
function hardKinds(g: Game = game): ReadonlySet<string> {
  return new Set(Object.entries(g.content.map?.kinds ?? {}).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === "elite" ? [k] : [])));
}

/** The glyphs of the marks a stop carries (page.ts `MapStopFacts.left`, `.waits`): what a stop walked past left, and where it waits. */
export const MARKS = { left: "flee", waits: "arrive" } as const satisfies Readonly<Record<string, GlyphName>>;

/** The count of what the route left behind (behind.ts), in the run bar, with what it means when pointed at. */
export function BehindItem(props: { readonly o: Observation | null }) {
  const n = behindCount(game, props.o);
  if (n === null) return null;
  const last = props.o?.run.map?.kinds[LAST_STOP] ?? "boss";
  return <BarItem glyph={MARKS.left} n={n} valueOf="left-behind" label={`Left behind ${n}`} tip={{ title: `${n} left behind`, line: `Walked past on the way. They wait at the ${last}.` }} />;
}

// ---- what a stop shows ---------------------------------------------------------------------------------------------------

/** A stop as the core's map holds it: the shell's facts, the marks of the case standing there, and what its side road holds (core `MapStopView`). */
export type Stop = MapStopFacts & { readonly marks?: readonly string[]; readonly detour?: true; readonly holds?: string };

/** A stop on the undercity's side road (core `MapStopView.detour`): it stands below the street. */
const isBelow = (s: MapStopFacts): boolean => (s as Stop).detour === true;
/** The hole in the street: the undercity's way in, Brother Many's stop. */
const isHole = (s: MapStopFacts | undefined): boolean => s !== undefined && (s.kind as string) === "door";

const SPOTS: readonly SpotShape[] = ["stairs", "rail", "ledges", "bowl", "ramp", "gap", "floor"];

/** The party and the spot's shape a fight's marks name ("The Levy", "Stairs"), each null where the stop shows none yet. */
export function marksOf(s: Stop): { readonly party: PartyId | null; readonly spot: SpotShape | null } {
  const spot = s.marks?.[1]?.toLowerCase();
  return { party: partyOfMark(s.marks?.[0]), spot: spot !== undefined && (SPOTS as readonly string[]).includes(spot) ? (spot as SpotShape) : null };
}

/**
 * A fight's spot from the pack's own data (its case's line, content/act1.ts `spotOf`): the case the stop names, by its
 * name; null for a stop that names no case yet (a follow-up dealt as it is entered, a stop that is no fight).
 */
export function spotLineOf(s: Pick<Stop, "name">, g: Game = game): CaseLine | null {
  const c = s.name === undefined ? undefined : Object.values(g.content.cases).find((x) => x.name === s.name);
  return ((c?.mech as Readonly<Record<string, unknown>> | undefined)?.[LINE] as CaseLine | undefined) ?? null;
}

/** What of her run a stop's spot is read with: its difficulty, whether anything of hers reads a spot's kinds, and the stops where the place's trick came off. */
export type Reads = { readonly hard: boolean; readonly kinds: boolean; readonly came?: readonly string[] };
export const readsOf = (run: Observation["run"], came: readonly string[] = []): Reads => ({ came, hard: run.difficulty === "hard", kinds: readsKinds(run.relics.map((r) => r.relic as string), run.deck.map((c) => c.card as string)) });
const NO_READS: Reads = { hard: false, kinds: false };

/** The kinds of trick a fight's spot helps (LN616): none at one with a trick of its own, or none at all, unless something of hers reads them. */
export function spotKindsOf(s: Pick<Stop, "name">, g: Game = game, reads: Reads = NO_READS): readonly Kind[] {
  const line = spotLineOf(s, g);
  return line === null || ((line.trick !== undefined || line.bare === true) && !reads.kinds) ? [] : line.kinds;
}

/** The key of a fight's own trick (mechanics/line/spots.ts), or null. */
export const trickOf = (s: Pick<Stop, "name">, g: Game = game): string | null => spotLineOf(s, g)?.trick ?? null;

/** Each kind of trick as the key says it, and in a sentence. */
const KIND_KEY: Readonly<Record<Kind, string>> = { spin: "Spin", grind: "Grind", flip: "Flip", hands: "Hands" };
const KIND_SAID: Readonly<Record<Kind, string>> = { spin: "spin", grind: "grind", flip: "flip", hands: "hand" };
/** What each kind of trick is for, in two or three words (LN604, LN607, LN609, LN610), for a stop's tooltip. */
const KIND_GIVES: Readonly<Record<Kind, string>> = { spin: "damage", grind: "Block", hands: "Grip", flip: "keeping the bar" };

/** A party's name as a mark says it, with a capital: "The Levy". */
const partyName = (p: PartyId): string => {
  const n = parties[p].name;
  return n.charAt(0).toUpperCase() + n.slice(1);
};

/** Where a party stands at a spot, as a person would say it: "on the stairs", "at a rail". */
const AT_SPOT: Readonly<Record<SpotShape, string>> = { stairs: "on the stairs", rail: "at a rail", ledges: "on the ledges", bowl: "in a bowl", ramp: "on a ramp", gap: "at a gap", floor: "on the floor" };

/**
 * What a stop says when pointed at: its kind and what it holds and pays ("Fight: 15 coin and a card"), then its name and
 * who waits there, where ("Boots on the Stair. The Levy, on the stairs.").
 */
export function stopWords(s: Stop, word: string, act: number | null = null, reads: Reads = NO_READS): { readonly title: string; readonly line: string } {
  const says = stopSays(s);
  const { party, spot } = marksOf(s);
  // Who a fight is against: its party by its marks, else the case's own name where the map gives it, and the boss by the
  // act's boss (T7 r6, first-timer 11: the boss's tip said its pay and not who, and a fight with no party named no one).
  const named = s.name ?? (s.kind === LAST_STOP && act !== null ? bossName(act) : null);
  const who = party !== null ? `${partyName(party)}${spot === null ? "" : `, ${AT_SPOT[spot]}`}.` : named !== null ? `${named}${spot === null ? "" : `, ${AT_SPOT[spot]}`}.` : null;
  // The spot's own trick, as its board will say it, and what it pays; at one with none, the kinds it helps.
  const key = trickOf(s);
  const trick = key === null ? null : spotSays(key, reads.hard);
  const kinds = trick === null ? spotKindsOf(s, game, reads) : [];
  const helps = trick !== null ? `${trick.says}${trick.pays === "" ? "" : ` It pays ${trick.pays}.`}` : kinds.length === 0 ? null : `The spot helps ${kinds.map((k) => KIND_SAID[k]).join(" and ")} tricks: ${kinds.map((k) => `${KIND_SAID[k]} for ${KIND_GIVES[k]}`).join(", ")}.`;
  const held = s.holds === undefined ? null : quitterOf(s.holds);
  const line = [stopLine(s), who ?? "", held === null ? "" : `${held.who} waits past him, and wants out: ${held.name}.`, helps ?? ""].filter((x) => x !== "").join(" ");
  return { title: says === "" ? word : `${word}: ${says}`, line };
}

/** The act's boss by the name of its fight (content `ActDef.boss`, its fallback: the case the map deals at its last stop). */
export function bossName(act: number, g: Game = game): string | null {
  const id = g.content.acts.find((a) => a.act === act)?.boss.fallback;
  return id === undefined ? null : ((g.content.cases as Readonly<Record<string, { readonly name: string } | undefined>>)[id as string]?.name ?? null);
}

/** Whoever the act's boss fight ends on, by their key: the last of its last room. */
export function bossFoe(act: number, g: Game = game): string | null {
  const id = g.content.acts.find((a) => a.act === act)?.boss.fallback;
  const fight = id === undefined ? undefined : g.content.cases[id];
  return (fight?.waves.at(-1)?.enemies ?? fight?.enemies)?.[0]?.enemy ?? null;
}

// ---- where the page puts each stop -----------------------------------------------------------------------------------------

/** How the act runs on the page: left to right across the double page, or down a drawer's column. */
export type Orient = "across" | "down";

export type ZineGeometry = {
  readonly orient: Orient;
  /** The plain stop's size; a hard fight's and the boss's are larger (`sizeOf`). */
  readonly stop: number;
  /** The key's strip along the bottom, and the sky's band along the top that no stop stands in. */
  readonly keyH: number;
  readonly skyH: number;
  /** The pocket under the street the undercity's stops stand in, its name along its foot; null on a page with no such road. */
  readonly below: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  /** The room in the pocket past Old No, for whoever waits there; null where nobody does, and down a drawer's column. */
  readonly past: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  at(id: string): { readonly x: number; readonly y: number };
  sizeOf(s: Pick<MapStopFacts, "kind">, open: boolean): number;
};

/** The key's strip across the page (two rows) and down a drawer's column (its rows wrapped). */
const KEY_ROWS_H = 56;
const KEY_COLUMN_H = 96;

/** A hard fight stands a fifth larger, its second ring inside it; the boss half again; a stop open now a little larger, as on RunMap. */
const HARD = 1.2;
const BOSS = 1.5;
const OPEN = 1.1;
/** The least room between two stops' rings, and the plain stop's sizes: largest, and least on the page and in the drawer. */
const GAP = 8;
/** How wide the room past Old No may be, in heights of the pocket. */
const PAST_WIDE = 3.9;
/** The line under the undercity's stops its name stands on; down a drawer it is under the mark that hangs from the last of them. */
const BELOW_NAME_H = 24;
const MOST = 64;
const LEAST: Readonly<Record<Orient, number>> = { across: 40, down: 32 };

/**
 * Where each stop stands in a box of `w` by `h` (design px, its centre), and how large: the act's rows along the long
 * side, the boss's row at the far end; each row's stops centred along the short side, the widest row filling it. The
 * plain stop is the largest at which every stop open now keeps `GAP` clear of its neighbours, in its row and in the next,
 * the sky's band and the key's strip clear. The undercity's stops stand in a pocket of their own along the page's
 * foot (its far side, down a drawer), under the street's. Pure.
 */
export function zineGeometry(map: MapFacts, w: number, h: number, g: Game = game, keyApart = false): ZineGeometry {
  const orient: Orient = w >= h ? "across" : "down";
  const at = mapLayout(map, "down");
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row));
  const lower = map.stops.filter(isBelow);
  const count = (row: number): number => map.stops.filter((s) => !isBelow(s) && at.get(s.id)?.row === row).length;
  const widest = Math.max(1, ...[...at.values()].map((p) => count(p.row)));
  // The key: the kinds of stop over the four kinds of trick, two rows across the page and more down a drawer's column.
  const keyH = keyApart ? 0 : w >= 560 ? KEY_ROWS_H : KEY_COLUMN_H;
  // On a phone (the key apart) the stops take the sky's band too: the page is short, and every stop kept from the
  // box's foot is a stop in sight (T7 r6, looker-screen 1). The place is still drawn, dim, behind them.
  const skyH = orient === "across" && !keyApart ? Math.round((h - keyH) * SKY) + GAP : 0;
  const long = orient === "across" ? w : h - keyH;
  const whole = orient === "across" ? h - keyH - skyH : w;
  /** How much of the short side the undercity takes, at a plain stop's size. */
  const pocketOf = (s: number): number => (lower.length === 0 ? 0 : Math.round(s * HARD * OPEN + 2 * GAP + BELOW_NAME_H));
  const shortOf = (s: number): number => whole - pocketOf(s);
  // The worst neighbours, every stop open: the boss beside a plain stop along the act, two hard fights anywhere.
  const padLongOf = (s: number): number => (s * BOSS * OPEN) / 2 + GAP / 2;
  const padShortOf = (s: number): number => (s * HARD * OPEN) / 2 + GAP / 2;
  const fits = (s: number): boolean => {
    const along = (long - 2 * padLongOf(s)) / rows;
    const across = widest <= 1 ? Infinity : (shortOf(s) - 2 * padShortOf(s)) / (widest - 1);
    return along >= Math.max(((BOSS + 1) * OPEN * s) / 2, HARD * OPEN * s) + GAP && across >= HARD * OPEN * s + GAP;
  };
  let stop = MOST;
  while (stop > LEAST[orient] && !fits(stop)) stop--;
  const hard = hardKinds(g);
  const sizeOf = (s: Pick<MapStopFacts, "kind">, open: boolean): number => Math.round(stop * (s.kind === LAST_STOP ? BOSS : hard.has(s.kind) ? HARD : 1) * (open ? OPEN : 1));
  const padLong = padLongOf(stop);
  const padShort = padShortOf(stop);
  const short = shortOf(stop);
  const step = widest <= 1 ? 0 : (short - 2 * padShort) / (widest - 1);
  // Each stop's place in its row, from the left as the core counts it.
  const place = new Map<string, number>();
  for (let r = 0; r <= rows; r++)
    map.stops
      .filter((s) => !isBelow(s) && at.get(s.id)?.row === r)
      .sort((a, b) => (at.get(a.id)?.x ?? 0) - (at.get(b.id)?.x ?? 0))
      .forEach((s, i) => place.set(s.id, i));
  const alongOf = (y: number): number => padLong + y * (long - 2 * padLong);
  const low = new Set(lower.map((s) => s.id));
  const ends = lower.map((s) => alongOf(at.get(s.id)!.y));
  const half = (stop * HARD * OPEN) / 2 + 3 * GAP;
  const from = Math.min(...ends) - half;
  const last = Math.max(...ends) + half;
  const past = orient === "across" && heldAt(map) !== null ? Math.min(long - 2 * GAP - last, PAST_WIDE * pocketOf(stop)) : 0;
  const to = last + past;
  return {
    orient,
    stop,
    keyH,
    skyH,
    sizeOf,
    below: lower.length === 0 ? null : orient === "across" ? { x: from, y: skyH + short, w: to - from, h: pocketOf(stop) } : { x: short, y: from, w: pocketOf(stop), h: Math.min(long, to + BELOW_NAME_H) - from },
    past: past <= 0 ? null : { x: last - 2 * GAP, y: skyH + short + GAP, w: past, h: pocketOf(stop) - 2 * GAP },
    at: (id) => {
      const p = at.get(id) ?? { x: 0.5, y: 0.5, row: 0 };
      const along = alongOf(p.y);
      if (low.has(id)) {
        const deep = short + GAP + (stop * HARD * OPEN) / 2;
        return orient === "across" ? { x: along, y: skyH + deep } : { x: deep, y: along };
      }
      const across = short / 2 + ((place.get(id) ?? 0) - (count(p.row) - 1) / 2) * step;
      return orient === "across" ? { x: along, y: skyH + across } : { x: across, y: along };
    },
  };
}

// ---- the plotted course: the stops ahead she pressed, kept for the page's life, by the map it was plotted on --------------

const plotted = new Map<string, readonly string[]>();
const listeners = new Set<() => void>();
const NONE: readonly string[] = [];
const signature = (map: MapFacts): string => map.stops.map((s) => `${s.id}:${s.kind}`).join(" ");

function useCourse(map: MapFacts): readonly [readonly string[], (id: string) => void] {
  const key = signature(map);
  const course = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => plotted.get(key) ?? NONE,
    () => plotted.get(key) ?? NONE,
  );
  const toggle = (id: string) => {
    const now = plotted.get(key) ?? NONE;
    plotted.set(key, now.includes(id) ? now.filter((x) => x !== id) : [...now, id]);
    for (const fn of listeners) fn();
  };
  return [course, toggle];
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** The share of the page the place's sky takes along the top, over the stops. */
const SKY = 0.15;
/** How the dark lies over the map's place: thin over the sky's band, whole from the first stops down. */
const PAGE_VEIL = "linear-gradient(rgb(0 0 0 / .35), #000 26%)";

/**
 * The page's inks: the skin's tokens, the game's own where the look gives them (her pen is her verdigris, packet 7). A
 * stop is a slate disc with bone letters in a steel ring over the soot-dark page, and the key a dark band, as the look's
 * own run page draws them (client/skin/map.ts; packet sections 5 and 7: "never a bright sheet"). T7 r6 (looker-screen 5,
 * first-timer 5): the stops were cream discs over a cream key band, the brightest things on the page.
 */
const INK = { pen: "var(--game-hero, var(--game-verdigris, var(--hot)))", pencil: "var(--game-pencil, var(--line))", key: "var(--game-iron-edge, var(--line))", paper: "var(--game-slate, var(--ink))", onPaper: "var(--paper)", tag: "var(--ink)", page: "var(--game-night, var(--ink))" } as const;

export type ZineMapProps = {
  readonly map: MapFacts;
  /** The stops she may go to now, each by its legal action; empty, the page is looked at and nothing is taken. */
  readonly open: Readonly<Record<string, ActionKey>>;
  readonly w: number;
  readonly h: number;
  /** The act, for its place behind the page (`ART.plate(act)`). */
  readonly act: number;
  /** What of her run a stop's spot is read with (`readsOf`). */
  readonly reads?: Reads;
  readonly style?: CSSProperties;
  /**
   * The key drawn apart from the page (`MapKey`, a phone): the page then keeps no strip for it. On a phone the page is
   * larger than its box and scrolls both ways, and a key along its foot ran past the box's side and below the window
   * (T7 r5, the verifier's finding 1: "Hard fight" and "Shop" cut, the key's pictures past the window's bottom).
   */
  readonly keyApart?: boolean;
  /** The stop she is off to, while the step that takes her there is told (ways.ts `offTo`): she rides to it (ride.tsx). */
  readonly bound?: string | null;
};

/** The zine's page of the act: every stop and road, the ways open now its controls, the key along the bottom. */
export function ZineMap(props: ZineMapProps) {
  const { map, w, h } = props;
  useSetsAhead(map.stops, props.open, props.act);
  const geo = zineGeometry(map, w, h, game, props.keyApart === true);
  const [course, toggle] = useCourse(map);
  // By a finger, which points at nothing before it presses: a tap on a stop lifts it, its words out, and the next one on it
  // is the press. A mouse's and the keyboard's first press is the press.
  const phone = useForm() === "phone";
  const [up, setUp] = useState<string | null>(null);
  const tapped = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") setUp((e.target as Element).closest(`[${ATTR.stop}]`)?.getAttribute(ATTR.stop) ?? null);
  };
  const held = heldAt(map);
  const glyphs = mapGlyphs();
  const hard = hardKinds();
  const reads = props.reads ?? NO_READS;
  const byId = new Map(map.stops.map((s) => [s.id, s as Stop]));
  const taken = new Set(map.stops.filter((s) => s.been === "taken").map((s) => s.id));
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const next = new Set(map.next ?? Object.keys(props.open));
  const bound = props.bound ?? null;
  // From no stop of this page she comes in at its left edge.
  const way = bound === null ? null : { from: map.at == null ? { x: -geo.stop, y: geo.at(bound).y } : geo.at(map.at), to: geo.at(bound) };
  /** Open now; and while she is on her way what was open stays as it stood. */
  const isOpen = (id: string): boolean => props.open[id] !== undefined || (way !== null && next.has(id));
  const mapH = h - geo.keyH;
  // The party faces the fights on this page wear, for the key's Fight beside its star: each of them where the key has a
  // row to itself, the first alone in a drawer's narrow key (T7 r2, looker-screen 10: the key showed one face, and the
  // act's map wore a bell, a skull mask and others it did not show).
  const facesOnMap = keyFaces(map, geo.orient === "across" ? KEY_FACES : 1);
  const unit = geo.stop / 56;
  const onCourse = (a: string, b: string) => (course.includes(b) && (course.includes(a) || a === map.at || next.has(a))) || (course.includes(a) && course.includes(b));
  return (
    <div data-region="map" {...(way === null ? {} : { "data-riding": byId.get(bound ?? "")?.kind === LAST_STOP ? "gate" : "" })} {...(phone ? { onPointerUp: tapped } : {})} style={{ position: "relative", width: w, height: h, color: INK.onPaper, ...props.style }}>
      {/* The act's painted place, clear along the top where no stop stands and dark under the stops. A picture, never a control. */}
      <div aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: mapH, overflow: "hidden", background: INK.page }}>
        <Art artKey={ART.plate(props.act)} w={w} h={mapH} fit="cover" />
        <PageLife on={mapSeen(props.act)} sky={props.act} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${INK.page}, ${INK.page})`, opacity: 0.7, maskImage: PAGE_VEIL }} />
      </div>
      {geo.below !== null && <Pocket box={geo.below} w={w} h={mapH} across={geo.orient === "across"} />}
      <svg width={w} height={mapH} viewBox={`0 0 ${w} ${mapH}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {map.paths.map(([a, b]) => {
          const p = geo.at(a);
          const q = geo.at(b);
          const closed = shut.has(`${a}>${b}`) || byId.get(a)?.lifted !== undefined || byId.get(b)?.lifted !== undefined;
          const walked = taken.has(a) && taken.has(b);
          const onNow = a === map.at && next.has(b);
          const behind = closed || byId.get(a)?.been === "passed" || byId.get(b)?.been === "passed" || (byId.get(b)?.been === "taken" && !walked);
          // Her rose pen solid behind her; dotted pencil ahead, darker on the ways open now; faint where it is shut. The
          // ways down the hole are its signs' red, so no stop's own ways are lost among them.
          const look = walked
            ? { stroke: INK.pen, width: 5, dash: undefined, opacity: 1 }
            : isHole(byId.get(b)) && !behind
              ? { stroke: SIGN_RED, width: onNow ? 5 : 3.5, dash: `${0.1 * unit} ${9 * unit}`, opacity: 1 }
            : onNow
              ? { stroke: INK.key, width: 4, dash: `${0.1 * unit} ${9 * unit}`, opacity: 1 }
              : behind
                ? { stroke: INK.pencil, width: 2, dash: `${2 * unit} ${8 * unit}`, opacity: 0.4 }
                : { stroke: INK.pencil, width: 3, dash: `${0.1 * unit} ${8 * unit}`, opacity: 0.9 };
          return (
            <g key={`${a}>${b}`}>
              <line data-path={`${a}>${b}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={look.stroke} strokeWidth={look.width * unit} strokeDasharray={look.dash} strokeLinecap="round" opacity={look.opacity} />
              {onCourse(a, b) && !walked && !closed && <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={INK.pen} strokeWidth={2.5 * unit} strokeDasharray={`${6 * unit} ${5 * unit}`} strokeLinecap="round" opacity={0.85} />}
            </g>
          );
        })}
      </svg>
      {geo.orient === "across" && <Keeper map={map} geo={geo} />}
      {geo.orient === "across" && <Dome map={map} geo={geo} act={props.act} w={w} />}
      {geo.orient === "across" && <RoadSigns map={map} geo={geo} />}
      {geo.past !== null && held !== null && held.stop.been !== "taken" && <WantsOut relic={held.relic} {...geo.past} faded={held.stop.been === "passed"} />}
      {map.stops.map((s) => {
        const stop = s as Stop;
        const p = geo.at(s.id);
        const open = props.open[s.id];
        const size = geo.sizeOf(s, isOpen(s.id));
        if (s.lifted !== undefined) return <LiftedStop key={s.id} stop={stop} word={map.kinds[s.kind] ?? s.kind} x={p.x} y={p.y} size={size} />;
        return <ZineStop key={s.id} stop={stop} word={map.kinds[s.kind] ?? s.kind} glyph={glyphs[s.kind] ?? "unknown"} hard={hard.has(s.kind)} x={p.x} y={p.y} size={size} actionKey={open} lit={isOpen(s.id)} bound={way !== null && s.id === bound} here={map.at === s.id && way === null} planned={course.includes(s.id)} plot={toggle} kinds={kindsAt(stop, map.at, hard, reads)} act={props.act} reads={reads} finger={!phone ? null : up === s.id ? "up" : "down"} />;
      })}
      <AtTheEnd map={map} geo={geo} act={props.act} w={w} />
      {/* A stop left behind is scribbled out, over its ring: a picture, never pressed. */}
      {map.stops.flatMap((s) => {
        if (s.been !== "passed") return [];
        const p = geo.at(s.id);
        return [<Scribble key={`${s.id}:x`} x={p.x} y={p.y} size={geo.sizeOf(s, false)} />];
      })}
      {/* The part a hard fight pays, a sticker on its rim before it is taken (B5.24-harder-shown; packet 5). */}
      {map.stops.flatMap((s) => {
        const stop = s as Stop;
        if (!hard.has(s.kind) || s.been !== undefined || stop.pays?.relic !== true) return [];
        const p = geo.at(s.id);
        // Under the ring, clear of it: a press on the ring is the stop's, a press on the tag its own words (desk). In the
        // lowest row it stands on the ring's foot, whole on the page.
        return [<PaysTag key={`${s.id}:pays`} stop={stop} x={p.x} y={Math.min(p.y + geo.sizeOf(s, isOpen(s.id)) / 2 + 12, mapH - 14)} />];
      })}
      {/* What a fight's own trick pays, or the kinds of trick its spot helps, a tag inside its ring (LN616, LN617): at its foot, or at its head where a
          hard fight's pay hangs under it. Inside the ring, so it stands on no road and no other stop. */}
      {map.stops.flatMap((s) => {
        const came = reads.came?.includes(s.id) === true && s.lifted === undefined;
        const at = came ? "foot" : kindsAt(s as Stop, map.at, hard, reads);
        if (at === null) return [];
        const p = geo.at(s.id);
        const size = geo.sizeOf(s, isOpen(s.id));
        const key = trickOf(s as Stop);
        if (key !== null) return [<TrickTag key={`${s.id}:trick`} stop={s.id} trick={key} x={p.x} y={p.y + (at === "foot" ? 1 : -1) * size * KINDS_IN} px={Math.max(12, Math.round(size * 0.22))} faded={s.been !== undefined} came={came} />];
        return [<KindsTag key={`${s.id}:kinds`} stop={s.id} kinds={spotKindsOf(s as Stop, game, reads)} x={p.x} y={p.y + (at === "foot" ? 1 : -1) * size * KINDS_IN} px={Math.max(10, Math.round(size * 0.22))} faded={s.been !== undefined} />];
      })}
      {(map.shut ?? []).map((r) => {
        const p = geo.at(r.from);
        const q = geo.at(r.to);
        return <ShutMark key={`${r.from}>${r.to}`} from={r.from} to={r.to} mark={r.mark} says={r.says} x={(p.x + q.x) / 2} y={(p.y + q.y) / 2} />;
      })}
      {map.stops.flatMap((s) => {
        const p = geo.at(s.id);
        const size = geo.sizeOf(s, false);
        return [
          ...(s.left === undefined ? [] : [<StopMark key={`${s.id}:left`} stop={s.id} mark="left" glyph={MARKS.left} n={null} says={s.left.says} x={p.x} y={p.y} size={size} />]),
          ...(s.waits === undefined ? [] : [<StopMark key={`${s.id}:waits`} stop={s.id} mark="waits" glyph={MARKS.waits} n={s.waits.n} says={s.waits.says} x={p.x} y={p.y} size={size} />]),
        ];
      })}
      {way !== null && <Ride key={bound} from={way.from} to={way.to} size={geo.stop} line={5 * unit} ink={INK.pen} />}
      {props.keyApart !== true && <MapKey map={map} faces={facesOnMap} pays={w >= 560} act={props.act} style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: geo.keyH }} />}
    </div>
  );
}

/**
 * The undercity on the page: a hole worn in the paper under the street, wet black, with a red lamp down it and something
 * long moving behind the stops. Its name and what it pays stand at its mouth, or run along its foot where there is no room
 * beside it. A picture, never a control.
 */
function Pocket(props: { readonly box: NonNullable<ZineGeometry["below"]>; readonly w: number; readonly h: number; readonly across: boolean }) {
  const { x, y, w, h } = props.box;
  // The same edge each time the page is drawn: it is worn into the paper.
  const worn = (i: number): number => ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 5 + Math.sin(i * 1.7) * 3;
  const edge: string[] = [];
  const steps = 26;
  for (let i = 0; i <= steps; i++) edge.push(`${(x + (w * i) / steps).toFixed(1)} ${(y + worn(i)).toFixed(1)}`);
  for (let i = 1; i <= 8; i++) edge.push(`${(x + w + worn(i + 40)).toFixed(1)} ${(y + (h * i) / 8).toFixed(1)}`);
  for (let i = steps; i >= 0; i--) edge.push(`${(x + (w * i) / steps).toFixed(1)} ${(y + h - 3 + worn(i + 80) * 0.5).toFixed(1)}`);
  for (let i = 7; i >= 1; i--) edge.push(`${(x + worn(i + 120)).toFixed(1)} ${(y + (h * i) / 8).toFixed(1)}`);
  const d = `M${edge.join("L")}Z`;
  const cord = (k: number): string => {
    const mid = y + h * (0.24 + 0.2 * k);
    let out = `M${x} ${mid}`;
    for (let i = 1; i <= 12; i++) out += `Q${(x + (w * (i - 0.5)) / 12).toFixed(1)} ${(mid + (i % 2 ? -1 : 1) * (7 + 3 * k) + worn(i + 9 * k)).toFixed(1)} ${(x + (w * i) / 12).toFixed(1)} ${(mid + worn(i + 5 * k)).toFixed(1)}`;
    return out;
  };
  return (
    <div data-region="undercity" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.w, height: props.h, pointerEvents: "none" }}>
      <svg width={props.w} height={props.h} viewBox={`0 0 ${props.w} ${props.h}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="under-lamp" cx=".84" cy=".4" r=".62">
            <stop offset="0" stopColor={POCKET.lamp} />
            <stop offset=".45" stopColor={POCKET.dim} />
            <stop offset="1" stopColor={POCKET.dark} />
          </radialGradient>
        </defs>
        <path d={d} fill="url(#under-lamp)" stroke={POCKET.rim} strokeWidth={5} strokeLinejoin="round" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={cord(k)} fill="none" stroke={k === 1 ? POCKET.cord : POCKET.cordFar} strokeWidth={9 - 2 * k} strokeLinecap="round" opacity={0.75} />
        ))}
        <path d={d} fill="none" stroke={POCKET.lip} strokeWidth={1.2} strokeLinejoin="round" opacity={0.55} />
      </svg>
      {props.across ? (
        <div className="col" style={{ position: "absolute", right: props.w - x + 14, top: y + h * 0.34, gap: 2, alignItems: "flex-end", whiteSpace: "nowrap", textShadow: `0 1px 2px ${POCKET.shade}` }}>
          <span className="display" style={{ fontSize: "var(--fs-lg)", lineHeight: 1 }}>The Undercity</span>
          <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", color: "var(--game-spin)" }}>
            <Glyph name="gold" size={18} />
            Fights pay {UNDER_PAYS === 2 ? "double" : `×${UNDER_PAYS}`}
          </span>
        </div>
      ) : (
        <div className="row" style={{ position: "absolute", left: x + 4, top: y + h - BELOW_NAME_H - 4, width: w - 8, height: BELOW_NAME_H, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", whiteSpace: "nowrap", overflow: "hidden", textShadow: `0 1px 2px ${POCKET.shade}` }}>
          <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1 }}>The Undercity</span>
        </div>
      )}
    </div>
  );
}

/** Who waits at a stop of the undercity, by the case it names: the foes there, or what the stop is. */
function whoWaits(s: Stop, word: string, up: boolean): string {
  const kase = Object.values(game.content.cases).find((c) => c.name === s.name);
  const foes = kase === undefined ? [] : [...new Set(kase.enemies.map((e) => game.content.enemies[e.enemy]?.name ?? ""))].map((n) => n.replace(/^The /, ""));
  return foes.length > 0 ? foes.join(", ") : up ? `${word}, ladder up` : word;
}

/** Along the undercity's foot, under each of its stops, who waits there or what it is, so the whole road is read from the hole. A picture: each stop's own tooltip says it too. */
function RoadSigns(props: { readonly map: MapFacts; readonly geo: ZineGeometry }) {
  const phone = useForm() === "phone";
  const { map, geo } = props, box = geo.below;
  if (box === null) return null;
  const under = new Set(map.stops.filter(isBelow).map((s) => s.id));
  return (
    <>
      {map.stops.filter(isBelow).map((s) => {
        const p = geo.at(s.id);
        const up = map.paths.some(([a, b]) => a === s.id && !under.has(b)) && map.paths.some(([a, b]) => a === s.id && under.has(b));
        // The last one's part hangs under its ring: its name stands left of that.
        const last = (s as Stop).pays?.relic === true && s.been === undefined;
        // A phone's stops stand too near each other for every name: it says the way out and who is last.
        if (phone && !up && (s as Stop).pays?.relic !== true) return null;
        // There the way out's ends under its own ring, clear of the last one's name, which starts beside it.
        const ends = last ? p.x - 20 : phone ? p.x + 6 : null;
        return (
          <span key={s.id} aria-hidden="true" data-road-sign={s.id} style={{ position: "absolute", left: ends ?? p.x, top: box.y + box.h - BELOW_NAME_H - 2, height: BELOW_NAME_H, display: "flex", alignItems: "center", transform: `translateX(${ends === null ? "-50%" : "-100%"})`, whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1, pointerEvents: "none", textShadow: `0 1px 2px ${POCKET.shade}`, opacity: s.been === undefined ? 1 : 0.5 }}>
            {phone && up ? "Ladder up" : whoWaits(s as Stop, map.kinds[s.kind] ?? s.kind, up)}
          </span>
        );
      })}
    </>
  );
}

/** Brother Many's picture: his figure's share of its canvas, its foot's share off the bottom, and the canvas's shape. */
const MANY = { tall: 0.844, foot: 0.096, wide: 1264 / 1392 } as const;

/**
 * Brother Many standing in the hole in the street, beside the way down to him, for as long as he is there to
 * meet: the one stop on the page with somebody standing at it, so the way down is seen before any other. A picture,
 * never a control.
 */
function Keeper(props: { readonly map: MapFacts; readonly geo: ZineGeometry }) {
  const { map, geo } = props;
  const hole = map.stops.find(isHole), box = geo.below;
  const on = map.stops.find((s) => map.paths.some(([a, b]) => a === hole?.id && b === s.id));
  if (hole === undefined || on === undefined || box === null || hole.been === "taken") return null;
  const p = geo.at(hole.id), q = geo.at(on.id);
  const tall = (box.h * 1.3) / MANY.tall, wide = tall * MANY.wide, foot = p.y + geo.stop * 0.62;
  return (
    <div data-region="keeper" aria-hidden="true" style={{ position: "absolute", left: (p.x + q.x) / 2 - wide / 2, top: foot - tall * (1 - MANY.foot), width: wide, height: tall, pointerEvents: "none", opacity: hole.been === "passed" ? 0.3 : 1, filter: `drop-shadow(0 0 10px ${POCKET.shade})` }}>
      <Art artKey="char/many/idle" w={wide} h={tall} fit="contain" />
    </div>
  );
}

/** Where Lord Alabaster's dome stands on an act's page, in stops: how wide, and how far its foot is over the road's end. Inside it (Act 3) and past it, nowhere. */
const DOME: Readonly<Record<number, { readonly wide: number; readonly up: number }>> = { 1: { wide: 3.7, up: 1.15 }, 2: { wide: 6.6, up: 0.4 } };
/** The dome's picture: its shape, its foot's share off the bottom, and the share of its width the dome fills. */
const DOME_PICTURE = { wide: 1200 / 480, foot: 0.03, fills: 0.95 } as const;

/**
 * The dome over the Deep End, lit, on the horizon behind the last stop: far off in Act 1 and near in Act 2, so she rides
 * toward it all the way and nobody has to say where she is going. A picture, never a control.
 */
function Dome(props: { readonly map: MapFacts; readonly geo: ZineGeometry; readonly act: number; readonly w: number }) {
  const { map, geo } = props;
  const last = map.stops.find((s) => s.kind === LAST_STOP), size = DOME[props.act];
  if (last === undefined || size === undefined) return null;
  const p = geo.at(last.id);
  const wide = (geo.stop * size.wide) / DOME_PICTURE.fills, high = wide / DOME_PICTURE.wide;
  // As near the road's end as the page is wide enough for, a little of it past the edge where it is near.
  const left = Math.min(p.x - wide / 2, props.w - wide * 0.94);
  return (
    <div data-region="dome" aria-hidden="true" style={{ position: "absolute", left, top: p.y - geo.stop * size.up - high * (1 - DOME_PICTURE.foot), width: Math.min(wide, props.w - left), height: high, overflow: "hidden", pointerEvents: "none", maskImage: "linear-gradient(#000 84%, transparent)" }}>
      <Art artKey="thing/dome" w={wide} h={high} fit="contain" />
    </div>
  );
}

/** Each boss's picture, as `Standing` stands it. */
const BOSS_FIGURE: Readonly<Record<string, Figure>> = {
  pay_wagon: { art: "char/pay_wagon/idle", wide: 2528 / 2512, tall: 0.634, broad: 0.805, mid: 0.43, foot: 0.028 },
  cook: { art: "char/cook/idle", wide: 4000 / 2938, tall: 0.596, broad: 0.616, mid: 0.47, foot: 0.023 },
  lord: { art: "char/lord/idle", wide: 1616 / 1376, tall: 0.888, broad: 0.314, mid: 0.413, foot: 0.052 },
};
/** Whether the act's boss stands at the end of its road. */
const bossStands = (act: number): boolean => BOSS_FIGURE[bossFoe(act) ?? ""] !== undefined;
/** How large a boss may stand at the road's end, in the last stop's rings. */
const BOSS_IN_RINGS = { tall: 1.5, broad: 1.6 } as const;

/**
 * Whoever waits at the end of the act's road, standing at the last stop in the place of a sign: the wagon in the gate, the
 * cook, the lord. The ring under him is the stop. A picture, never a control.
 */
function AtTheEnd(props: { readonly map: MapFacts; readonly geo: ZineGeometry; readonly act: number; readonly w: number }) {
  const { map, geo } = props;
  const last = map.stops.find((s) => s.kind === LAST_STOP), who = bossFoe(props.act), figure = who === null ? undefined : BOSS_FIGURE[who];
  if (last === undefined || figure === undefined || last.id === map.at || last.been !== undefined) return null;
  const p = geo.at(last.id), ring = geo.sizeOf(last, false);
  /** His breadth for his height. */
  const stout = (figure.wide * figure.broad) / figure.tall;
  const tall = Math.min(ring * BOSS_IN_RINGS.tall, (ring * BOSS_IN_RINGS.broad) / stout), broad = tall * stout;
  return (
    <div data-region="at-the-end" aria-hidden="true" style={{ position: "absolute", left: Math.min(p.x - broad / 2, props.w - broad - 2), top: p.y + ring * 0.46 - tall, pointerEvents: "none" }}>
      <Standing figure={figure} tall={tall} />
    </div>
  );
}

/** What a mark at a fight's foot pays, by its word in the key. */
const PAY_WORD: Readonly<Record<Exclude<SpotPay["pays"], "here">, string>> = { better: "Points on a trick", coin: "Coin", card: "Card", rare: "Rare card", fixed: "Fixed card", fix: "Fix", throw: "Throw", double: "Double", part: "Part", most: "Health", tip: "Part to pick" };

/** The pays the page's fights wear on their tags, one of each, for the key. */
export function paysOn(map: MapFacts, g: Game = game): readonly SpotPay[] {
  const rows = map.stops.flatMap((s) => rowOf(trickOf(s as Stop, g) ?? "")?.pays ?? []);
  const part: readonly SpotPay[] = map.stops.some((s) => (s as Stop).pays?.relic === true) ? [{ pays: "part" }] : [];
  const seen = new Map<string, SpotPay>();
  for (const p of [...rows, ...part]) if (p.pays !== "here" && !seen.has(p.pays)) seen.set(p.pays, p);
  return [...seen.values()];
}

/** The party faces a page's fights wear, for the key's Fight beside its star: `most` of them. */
export const keyFaces = (map: MapFacts, most: number): readonly string[] => [...new Set(map.stops.flatMap((x) => marksOf(x as Stop).party ?? []))].slice(0, most).map(partyGlyph);

/**
 * The map's key: the kinds of stop, then the four kinds of trick, each kind its term's anchor (LN496, LN606: hovering a
 * kind says in a line what it is for, and a click opens its page). Along the page's foot on a desk; apart, under the
 * page's box, on a phone, where every anchor of words is a tap's size (`screen.phone-press-size`).
 */
export function MapKey(props: { readonly map: MapFacts; readonly faces: readonly string[]; readonly style?: CSSProperties; readonly kinds?: boolean; readonly pays?: boolean; /** The act, whose boss stands on the page himself (`AtTheEnd`) and is no sign to name. */ readonly act: number }) {
  const glyphs = mapGlyphs();
  const map = props.map;
  const pays = props.pays === true ? paysOn(map) : [];
  return (
    <div className="col small" data-region="map-key" style={{ alignItems: "center", justifyContent: "center", gap: 2, background: INK.tag, color: INK.onPaper, borderTop: `var(--stroke-hair) solid ${INK.key}`, ...props.style }}>
      <div className="row" style={{ alignItems: "center", justifyContent: "center", columnGap: 18, rowGap: 2, flexWrap: "wrap" }}>
        {/* The undercity's kinds are named by its pocket. */}
        {keyKinds({ ...map, stops: map.stops.filter((s) => !isBelow(s) && !(s.kind === LAST_STOP && bossStands(props.act))) }).map((k) => (
          // Any kind the key words as a fight wears the party faces: the key names "Fight" once, by the kind of the first
          // such stop ahead, and when that was the act's first fight or a follow-up the faces went (T7 r5 p1, first-timer
          // 3: after a1-mid the key's Fight was the star alone while the map drew a bell, a dome, a helmet and a skull).
          <KeyItem key={k} kind={k} glyph={glyphs[k] ?? "unknown"} word={map.kinds[k] ?? k} {...(stopTerm(k) === TERM.stop.fight && props.faces.length > 0 ? { also: props.faces } : {})} />
        ))}
      </div>
      {props.kinds !== false && (
        <div data-region="map-key-kinds" className="row" style={{ alignItems: "center", justifyContent: "center", columnGap: 18, rowGap: 0, flexWrap: "wrap" }}>
          {KINDS.map((k) => (
            <KeyKind key={k} kind={k} />
          ))}
          {pays.length > 0 && (
            <span data-region="map-key-pays" className="row" style={{ columnGap: 14, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap", paddingLeft: 18, borderLeft: `var(--stroke-hair) solid ${INK.key}` }}>
              <span style={{ opacity: 0.75 }}>Pays</span>
              {pays.map((p) => (
                <span key={p.pays} data-key-pays={p.pays} className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
                  {payMark(p).glyphs.map((g) => (
                    <Glyph key={g} name={g} size={18} />
                  ))}
                  {/* What tells two pays of one symbol apart: another card and a card Doubled, a hard fight and more to pick at it. */}
                  {(p.pays === "card" || p.pays === "double" || p.pays === "tip") && <span>{payMark(p).n}</span>}
                  <span>{p.pays === "here" ? "" : PAY_WORD[p.pays]}</span>
                </span>
              ))}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * A kind of trick in the map's key: its symbol and word, its term's anchor (the line's `useTermTip`), its tooltip what it
 * is for (the line's `KIND_FOR`). On a phone its press area is a tap high. Regression (T7 r5, the verifier's finding 3:
 * the key's "Spin", "Grind", "Hands" and "Flip" had no popout at all, on the page a player reads the kinds).
 */
function KeyKind(props: { readonly kind: Kind }) {
  const k = props.kind;
  const { tip, attrs } = useTermTip(TERM.kind[k], (t) => ({ title: t?.name ?? KIND_KEY[k], line: KIND_FOR[k] }));
  const phone = useForm() === "phone";
  return (
    <span {...tip} {...attrs} data-key-kind={k} className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap, justifyContent: "center" } : {}) }}>
      <Glyph name={kindGlyph(k)} size={20} />
      <span>{KIND_KEY[k]}</span>
    </span>
  );
}

/** The most party faces the key's Fight shows beside its star, on a key with a row to itself. */
const KEY_FACES = 4;

/**
 * A kind of stop in the map's key: its glyph and word, and for a fight a party's face beside its star, since most fights
 * wear their party's face (the screen looker's found 4: the key named only the star). Its glyph and word anchor the
 * kind's term: what such a stop is, and its page on a click (LN496; T7 r5 p1, looker-rules 9: the key's six stops
 * explained nothing on any run page).
 */
function KeyItem(props: { readonly kind: string; readonly glyph: string; readonly word: string; readonly also?: readonly string[] }): ReactNode {
  const { tip, attrs } = useTermTip(stopTerm(props.kind), (t) => ({ title: t?.name ?? props.word, line: t?.short ?? props.word }));
  const phone = useForm() === "phone";
  // On a phone its glyph alone, a tap across, its word in its words: the key stays two rows under the page's box
  // (looker-screen 13: wrapped to three, it stood over the map's foot).
  return (
    <span className="row" data-key-stop={props.kind} style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap" }}>
      <span {...tip} {...attrs} role="img" aria-label={props.word} className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap", ...(phone ? { minHeight: PHONE.tap, minWidth: PHONE.tap, justifyContent: "center" } : {}) }}>
        <Glyph name={props.glyph} size={20} />
        {props.also === undefined && !phone && <span>{props.word}</span>}
      </span>
      {(props.also ?? []).map((g) => (
        <KeyFace key={g} glyph={g} />
      ))}
      {props.also !== undefined && !phone && <KeyWord kind={props.kind} word={props.word} />}
    </span>
  );
}

/** The word of a kind of stop drawn after its party faces (a fight's), anchoring the kind's term as its glyph does. */
function KeyWord(props: { readonly kind: string; readonly word: string }) {
  const { tip, attrs } = useTermTip(stopTerm(props.kind), (t) => ({ title: t?.name ?? props.word, line: t?.short ?? props.word }));
  return (
    <span {...tip} {...attrs}>
      {props.word}
    </span>
  );
}

/**
 * A party's face in the key, its party named when pointed at (packet 7: the key names each party face it draws). On a
 * phone it is the picture alone: four faces side by side leave no finger's press room each (the phone run read them at
 * 20 by 20 against the press floor; T7 r5 integrator), and each fight's stop names its party when held.
 */
function KeyFace(props: { readonly glyph: string }) {
  const party = (Object.keys(parties) as PartyId[]).find((p) => partyGlyph(p) === props.glyph) ?? null;
  // A click opens what a fight is (LN496; T7 r6, looker-rules 7: the face said "A fight against..." and a click opened nothing).
  const tip = useTip({ title: party === null ? props.glyph : partyName(party), line: party === null ? "" : `A fight against ${parties[party].name}.` }, { focusable: false, page: `t:${TERM.stop.fight}` });
  const phone = useForm() === "phone";
  return (
    <span {...(phone ? { "aria-hidden": true } : tip)} style={{ display: "inline-flex" }}>
      <Glyph name={props.glyph} size={20} />
    </span>
  );
}

/**
 * One stop: a fight its party's face in an inked ring over its spot's shape (the stop's kind glyph until the stop shows
 * its party), a hard fight ringed twice, the stop she stands on her own drawing in her rose ring. Open now, it is the
 * control that goes there; ahead, a press marks it on the way she plans; behind her, it is only looked at.
 */
function ZineStop(props: {
  readonly stop: Stop;
  readonly word: string;
  readonly glyph: GlyphName;
  readonly hard: boolean;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly actionKey: ActionKey | undefined;
  /** Drawn as a way open now, though it takes no press while she rides. */
  readonly lit: boolean;
  /** She is off to it. */
  readonly bound: boolean;
  readonly here: boolean;
  readonly planned: boolean;
  readonly plot: (id: string) => void;
  readonly kinds: "head" | "foot" | null;
  readonly act: number;
  readonly reads: Reads;
  /** On a phone, whether a tap has lifted it: `down`, the next one lifts it and says its words, and `up`, it's the press. */
  readonly finger: "up" | "down" | null;
}) {
  const s = props.stop;
  const open = props.actionKey !== undefined;
  const ahead = !open && !props.lit && s.been === undefined && !props.here;
  const words = stopWords(s, props.word, props.act, props.reads);
  const line = [props.here ? "Scuff is here." : "", words.line, ahead ? (props.planned ? PLOT_LINE.marked : PLOT_LINE.mark) : ""].filter((x) => x !== "").join(" ");
  // Its kind's page (LN496; looker-rules 1: the map's stops opened none): a click on a stop behind her opens it, and a
  // held stop's explanation carries the way there (a stop open now or ahead takes its own click).
  const term = stopTerm(s.kind);
  const lifts = props.finger === "down" && (open || ahead);
  const tip = useTip({ title: words.title, line }, { ...(term === null ? {} : { page: `t:${term}` }), ...(lifts ? { acts: false } : {}) });
  const size = props.size;
  const hole = isHole(s) && s.been === undefined;
  const ring = props.here || props.lit ? INK.pen : hole ? SIGN_RED : INK.key;
  const look: CSSProperties = {
    position: "absolute",
    left: props.x - size / 2,
    top: props.y - size / 2,
    width: size,
    height: size,
    minWidth: 0,
    minHeight: 0,
    padding: 0,
    borderRadius: "50%",
    display: "grid",
    placeItems: "center",
    textTransform: "none",
    background: INK.paper,
    color: INK.onPaper,
    border: `${props.here || props.lit ? 4 : 3}px solid ${ring}`,
    // A hard fight's second ring; a stop marked on the way she plans, her pen round it.
    boxShadow: [props.hard ? `inset 0 0 0 3px ${INK.paper}, inset 0 0 0 5px ${INK.key}` : "", props.planned ? `0 0 0 4px ${INK.pen}` : "", hole ? `0 0 ${Math.round(size * 0.5)}px ${Math.round(size * 0.12)}px ${SIGN_RED}` : ""].filter((x) => x !== "").join(", ") || undefined,
    overflow: "visible",
    ...(props.finger === "up" && (open || ahead) ? { transform: "scale(1.14)", filter: "drop-shadow(0 6px 8px rgba(0, 0, 0, .7))" } : {}),
  };
  // A stop's words stand on none of the stops she chooses between, and on as little of the rest as they can.
  const attrs: Record<string, string> = { ...(props.lit || props.here ? { "data-tip-clear": "" } : { [TIP_SPARE]: "stops" }), [ATTR.stop]: s.id, [ATTR.stopKind]: s.kind, "data-stop-been": s.been ?? (props.lit ? "next" : "ahead"), ...(props.bound ? { "data-bound": "" } : {}), ...(props.here ? { "aria-current": "location" } : {}), ...(props.finger === null ? {} : { "data-tip-through": "" }) };
  const face = props.here ? <HerOnTheStop size={size} /> : <StopFace stop={s} word={props.word} glyph={props.glyph} size={size} open={props.lit} kinds={props.kinds} drawn={bossStands(props.act)} />;
  if (open)
    return (
      <ActionButton actionKey={props.actionKey!} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={look}>
        {face}
        {(props.glyph === "fight" || props.glyph === "hard" || props.glyph === "boss") && <StopBarred size={size} />}
      </ActionButton>
    );
  if (ahead)
    return (
      <UiButton onClick={() => props.plot(s.id)} selected={props.planned} label={props.word} control={`plot-${s.id}`} tip={tip} attrs={attrs} style={look}>
        {face}
      </UiButton>
    );
  return (
    <div {...attrs} {...tip} role="img" aria-label={props.word} style={{ ...look, opacity: s.been === "passed" ? 0.55 : 1 }}>
      {face}
    </div>
  );
}

/**
 * What is drawn in a stop's ring: a fight's party face, else its kind's glyph; the kinds its spot helps are a tag on its
 * rim (`KindsTag`), so a spot's shape never stands for a kind (LN617, LN638: a ramp under spin's arrow confused the
 * two). A Shop's wheel is in her pen's ink only while it is open now: that is the ink of a way on, and a Shop not reached
 * yet drawn in it read as one (the T7 verifier's finding 12, 2026-12-15).
 */
export function StopFace(props: { readonly stop: Stop; readonly word: string; readonly glyph: GlyphName; readonly size: number; readonly open: boolean; readonly kinds?: "head" | "foot" | null; readonly drawn?: boolean }) {
  const { party } = marksOf(props.stop);
  const kinds = props.kinds ?? null;
  // Beside the kinds' tag the face stands a little smaller, moved off it.
  const g = Math.round(props.size * (kinds === null ? 0.6 : 0.5));
  // Whoever the act ends on stands here himself (`AtTheEnd`).
  if (props.stop.kind === LAST_STOP && props.drawn === true) return null;
  const off = kinds === null ? undefined : { transform: `translateY(${kinds === "foot" ? -12 : 12}%)` };
  const isFight = props.glyph === "fight" || props.glyph === "hard";
  if (!isFight || party === null) return <Glyph name={props.glyph} size={g} title={props.word} style={{ ...(props.glyph === "shop" && props.open ? { color: INK.pen } : {}), ...off }} />;
  return <Glyph name={partyGlyph(party)} size={g} title={`${props.word}: ${partyName(party)}`} {...(off === undefined ? {} : { style: off })} />;
}

/** How far from a stop's centre its kinds' tag stands, as a share of its size: inside the ring, clear of the face. */
const KINDS_IN = 0.3;

/** The ring that stands on a place's own thing, struck through as its trick is done (skin/chalk.ts), as the map keeps it. */
function Struck(props: { readonly px: number }) {
  return (
    <svg aria-hidden="true" width={props.px} height={props.px} viewBox="-12 -12 24 24" style={{ display: "block", flex: "none", overflow: "visible" }}>
      <path d="M 1 -8.6 C 7 -8 9 -3 8.4 1 C 7.6 6.5 3 9 -1.5 8.4 C -7 7.6 -9 3 -8.4 -1.6 C -7.8 -6 -4 -9 3 -8.4 M -11 -8.6 L 11.4 9 M -10 9.4 L 10.8 -9.8" fill="none" stroke="var(--game-brass)" strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  );
}

/** What a fight's own trick pays, each pay its picture and number, on the tag its kinds would wear; the stop's own tooltip says it in words. Where she has done it (`came`) the tag stays lit behind her, with the ring she struck. */
function TrickTag(props: { readonly stop: string; readonly trick: string; readonly x: number; readonly y: number; readonly px: number; readonly faded: boolean; readonly came: boolean }) {
  const { came } = props;
  const pays = (rowOf(props.trick)?.pays ?? []).filter((p) => payMark(p).glyphs.length > 0);
  if (pays.length === 0 && !came) return null;
  const h = props.px + 4;
  return (
    <span aria-hidden="true" {...{ [TIP_SPARE]: "stops" }} data-trick-of={props.stop} data-trick={props.trick} {...(came ? { "data-came": "" } : {})} className="display" style={{ position: "absolute", left: props.x, top: props.y - h / 2, transform: "translateX(-50%)", height: h, padding: "0 4px", display: "flex", alignItems: "center", gap: 4, background: INK.tag, border: `var(--stroke-hair) solid ${came ? "var(--game-brass)" : INK.pencil}`, ...(came ? { boxShadow: "0 0 10px var(--game-brass)" } : {}), borderRadius: h / 2, fontSize: props.px, lineHeight: 1, whiteSpace: "nowrap", pointerEvents: "none", opacity: props.faded && !came ? 0.55 : 1 }}>
      {came && <Struck px={props.px} />}
      {pays.map((p, i) => (
        <PayMark key={i} pay={p} size={props.px} bare />
      ))}
    </span>
  );
}

/** Where a stop's kinds' tag stands: at its foot, at its head where a hard fight's pay hangs under it, or none. */
function kindsAt(s: Stop, at: string | null, hard: ReadonlySet<string>, reads: Reads): "head" | "foot" | null {
  if (s.lifted !== undefined || s.id === at || (trickOf(s) === null && spotKindsOf(s, game, reads).length === 0)) return null;
  return hard.has(s.kind) && s.been === undefined && s.pays?.relic === true ? "head" : "foot";
}

/**
 * The kinds of trick a fight's spot helps, each its kind's symbol, on a tag centred on the stop's rim at (`x`, `y`). A
 * picture: the stop's own tooltip says them in words, and a press on the tag is a press on the stop.
 */
function KindsTag(props: { readonly stop: string; readonly kinds: readonly Kind[]; readonly x: number; readonly y: number; readonly px: number; readonly faded: boolean }) {
  const w = props.kinds.length * (props.px + 2) + 6;
  const h = props.px + 4;
  return (
    <span aria-hidden="true" {...{ [TIP_SPARE]: "stops" }} data-kinds-of={props.stop} data-kinds={props.kinds.join(" ")} style={{ position: "absolute", left: props.x - w / 2, top: props.y - h / 2, width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center", gap: 2, background: INK.tag, border: `var(--stroke-hair) solid ${INK.pencil}`, borderRadius: h / 2, pointerEvents: "none", opacity: props.faded ? 0.55 : 1 }}>
      {props.kinds.map((k) => (
        <Glyph key={k} name={kindGlyph(k)} size={props.px} />
      ))}
    </span>
  );
}

/** Where she stands: Scuff herself, small, on the stop's ring: her idle figure, or the look's drawing of her until one is painted. */
function HerOnTheStop(props: { readonly size: number }) {
  const s = Math.round(props.size * 0.86);
  const url = useStore().game.art.figure(FIG.hero, "idle");
  return (
    <span aria-hidden="true" style={{ width: s, height: s, borderRadius: "50%", overflow: "hidden", display: "block" }}>
      <ToAndFro>{url === null ? <Art artKey={ART.hero} w={s} h={s} fit="contain" /> : <img src={url} alt="" draggable={false} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "bottom" }} />}</ToAndFro>
    </span>
  );
}

/** A scribble across a stop left behind, in pencil. */
function Scribble(props: { readonly x: number; readonly y: number; readonly size: number }) {
  const r = props.size / 2;
  const d = `M ${-r} ${-r * 0.5} L ${r * 0.8} ${-r * 0.8} L ${-r * 0.9} ${0} L ${r} ${-r * 0.1} L ${-r * 0.8} ${r * 0.6} L ${r * 0.9} ${r * 0.5}`;
  return (
    <svg aria-hidden="true" width={props.size} height={props.size} viewBox={`${-r} ${-r} ${props.size} ${props.size}`} style={{ position: "absolute", left: props.x - r, top: props.y - r, pointerEvents: "none", overflow: "visible" }}>
      <path d={d} fill="none" stroke={INK.key} strokeWidth={Math.max(2, props.size / 22)} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />
    </svg>
  );
}

/**
 * On the rim of a hard fight ahead, a sticker of the board part it pays, so its pay is seen before it is chosen. A
 * picture: the stop's own tooltip says the pay in words, and a press on the sticker is a press on the stop.
 */
function PaysTag(props: { readonly stop: Stop; readonly x: number; readonly y: number }) {
  // On the desk it says what it is and opens the hard fight's page (T7 r6, first-timer 7: a mark under each hard fight
  // that nothing explained, and a click on it opened nothing). On a phone it stays a picture: a tag 26 px across is under
  // a finger's press floor, and the stop's own tap says the pay.
  const phone = useForm() === "phone";
  const tip = useTip({ title: "Pays a board part", line: "A hard fight pays a board part as well as coin and a card." }, { focusable: false, page: `t:${TERM.stop.hard}` });
  const look: CSSProperties = { position: "absolute", left: props.x - 13, top: props.y - 10, width: 26, height: 22, display: "grid", placeItems: "center", background: INK.paper, border: `var(--stroke-hair) solid ${INK.key}`, borderRadius: 4 };
  return phone ? (
    <span aria-hidden="true" data-pays-of={props.stop.id} style={{ ...look, pointerEvents: "none" }}>
      <Glyph name="relic" size={16} />
    </span>
  ) : (
    <span {...tip} role="img" aria-label="Pays a board part" data-pays-of={props.stop.id} style={look}>
      <Glyph name="relic" size={16} />
    </span>
  );
}

/** A mark on a stop (page.ts `ATTR.stopMark`): what a stop walked past left behind, or where it waits, with how many. */
function StopMark(props: { readonly stop: string; readonly mark: "left" | "waits"; readonly glyph: string; readonly n: number | null; readonly says: string; readonly x: number; readonly y: number; readonly size: number }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  return (
    <span
      {...tip}
      role="img"
      aria-label={props.says}
      {...{ [ATTR.stopMark]: props.mark, [ATTR.markOf]: props.stop }}
      {...(props.n === null ? {} : { [ATTR.markN]: String(props.n) })}
      className="display"
      style={{ position: "absolute", left: props.x + props.size * 0.3, top: props.y - props.size * 0.8, display: "inline-flex", alignItems: "center", gap: 2, padding: "1px 6px", borderRadius: 999, background: INK.paper, color: INK.onPaper, border: `var(--stroke-hair) solid ${INK.key}`, fontSize: "var(--fs-sm)", lineHeight: 1.2, whiteSpace: "nowrap" }}
    >
      <Glyph name={props.glyph} size={14} />
      {props.n !== null && <span>{props.n}</span>}
    </span>
  );
}

/** A road closed (page.ts `ATTR.pathShut`): its word across the road's middle, what it means when pointed at. */
function ShutMark(props: { readonly from: string; readonly to: string; readonly mark: string; readonly says: string; readonly x: number; readonly y: number }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={props.says} {...{ [ATTR.pathShut]: `${props.from}>${props.to}` }} className="display" style={{ position: "absolute", left: props.x, top: props.y, transform: "translate(-50%, -50%)", padding: "1px 8px", borderRadius: 4, background: INK.paper, color: INK.onPaper, border: `var(--stroke-hair) solid ${INK.key}`, fontSize: "var(--fs-sm)", lineHeight: 1.2, whiteSpace: "nowrap" }}>
      {props.mark}
    </span>
  );
}

/** A stop taken off the page (page.ts `ATTR.stopLifted`): a square hole where it stood, never pressed. */
function LiftedStop(props: { readonly stop: Stop; readonly word: string; readonly x: number; readonly y: number; readonly size: number }) {
  const says = props.stop.lifted!.says;
  const tip = useTip({ title: props.word, line: says }, { focusable: false });
  const size = props.size * 0.8;
  return <div {...tip} role="img" aria-label={`${props.word}: ${says}`} {...{ [ATTR.stop]: props.stop.id, [ATTR.stopKind]: props.stop.kind, [ATTR.stopLifted]: "" }} style={{ position: "absolute", left: props.x - size / 2, top: props.y - size / 2, width: size, height: size, borderRadius: 3, background: INK.tag, border: `var(--stroke-hair) dashed ${INK.onPaper}` }} />;
}
