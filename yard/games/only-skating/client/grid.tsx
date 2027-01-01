// The run between fights: the act's map, a sheet of paper on the wall (paper-map.tsx; the owner's sheet, 2026-12-24, section
// 11). As the engine shows it (`RunLayer.map` = the observation's `run.map`) it is laid out left to right, the boss at the far
// end. Every road is drawn in ink: the way taken in her verdigris, dashed the ways she can go now, dotted the ways ahead. On
// each stop stands a figure on a base, whoever waits there or what the place is (stop-figure.tsx), so the map has no key: a
// fight's biggest foe, a shape in ink where nobody can say yet who it is, Wheels, a Rest's drum, a Stash's coins, and Scuff where
// she is; one she has ridden is roped off after her (roped.tsx). The base's rim says the rest: bone where she can go now, verdigris where she is, red round a hard fight, which is
// bigger too. What a place helps and pays is said by the stop she points at, and what can't be reached yet lies quieter. No
// word crosses a stop, a road or the place's sky.
//
// The shell's `RunMap` draws a stop by its kind's glyph alone, every stop one size and every road ahead solid, so the
// page is drawn here with its contract (page.ts `ATTR.stop`, `.stopKind`, `.path`, `.stopMark`, `.markOf`, `.markN`,
// `.stopLifted`, `.pathShut`): every stop and road with its attributes, each stop's kind word and what it holds and
// pays in its tooltip, the stops open now the page's controls, any stop ahead pressed to mark it on the way she plans
// (BRIEF 5.27, "plot your way out"), so `screen.map-shows-ahead` and `screen.harder-way` read it as they read RunMap.

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode, RefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Game, Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP, capitalize, gameForRun } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, Rect, RunLayer } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { MapFacts, MapStopFacts } from "../../../packages/shell/src/page.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton, UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { waysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { PLOT_LINE, mapLayout, marking, stopLine, stopSays, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { reachedNow } from "../../../packages/shell/src/wiki/pages.ts";
import { pageOf } from "../../../packages/wiki/src/registry.ts";
import type { TipExtra } from "../../../packages/shell/src/ui/Tip.tsx";
import { TIP_SPARE, tips, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { shutsPlaces } from "../../../packages/shell/src/ui/click.ts";
import { designPoint, designRect } from "../../../packages/shell/src/ui/drag.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { UNDER_PAYS } from "../content/act1.ts";
import { game } from "../content/index.ts";
import type { LeftAt } from "../mechanics/line/spots.ts";
import { rowOf, spotSays, spotSign } from "../mechanics/line/spots.ts";
import type { StopReads } from "../mechanics/line/stops.ts";
import { bossSays, lastFight, leftOn as leftAtStop, placeDoes, stopReads, THEN_LAST, trickOf as trickAt, wayToLast, whoThere, withWay } from "../mechanics/line/stops.ts";
import type { ActMark, ActMarks, SpotPay } from "../mechanics/types.ts";
import { COSTS, MAP, POCKET } from "./skin/palette.ts";
import { StopBarred } from "./barred.tsx";
import { Or } from "./asks.tsx";
import { Deed, Plaster, Price, unit as unitStyle } from "./cost.tsx";
import { BASE, Base, PaperMap, Planned, WRITTEN, Worn, baseEnds, baseSize, handOf, sheetOf } from "./paper-map.tsx";
import { cutOut } from "./art.tsx";
import { HIS_SIZE, BesideBoss, GoesOut, HisRing, MarkOver, Thorns, useGoneOut } from "./his-stops.tsx";
import type { Stood, StoodAt } from "./daemons-seen.ts";
import { inTheDark } from "./daemons-seen.ts";
import { gateWords, himWords, markWords } from "./his-words.ts";
import { HER, StopFigure, bossFoe, caseAt, leadOf, nameOfFoe, standsAt } from "./stop-figure.tsx";
import { NoWayBack, ROPED, Sweeps, behindWords, sweptOf, wonWords } from "./roped.tsx";
import { WantsOut, heldAt, quitterOf } from "./quits.tsx";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { GlyphName, Model, Shape } from "./shape.tsx";
import { kindGlyph, pageObs } from "./shape.tsx";
import { cornerSizes, underCorner } from "./margins.ts";
import { Ride } from "./ride.tsx";
import { onlyLies, WENT_THERE } from "./pointed.ts";
import { payMark, thingGlyph } from "./place-marks.ts";
import { PayMark } from "./spot-board.tsx";
import { PlaceFace, signMeans } from "./spot-sign.tsx";
import { useSetsAhead } from "./sets-ahead.ts";
import { Wall } from "./wall.tsx";

// ---- the run layer -------------------------------------------------------------------------------------------------------

/** A map's stops open now, each by the legal action that goes there. */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}

/** The way into the last act's one fight, where the board holds nothing else to walk to: the pump room's door, not a page of the map. `who` waits there, by the name her fight shows, where the map says it. */
export function lastDoor(m: Model): { readonly key: ActionKey; readonly name: string; readonly who: string | null } | null {
  const act = pageObs(m)?.run.act ?? 0;
  const ways = Object.values(stopsOpen(m.legal));
  const last = pageObs(m)?.run.map?.stops.find((s) => s.kind === LAST_STOP), foe = last?.case === undefined ? null : bossFoe(String(last.case));
  return ways.length === 1 && act === LAST_ACT ? { key: ways[0]!, name: last?.name ?? "", who: foe === null ? null : nameOfFoe(foe) } : null;
}
const LAST_ACT = Math.max(...game.content.acts.map((a) => a.act));
/** The run's last fight, which has no map of its own: the road goes on to it from whoever ends the act before. */
const LAST = lastFight(game);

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

/** The glyph a kind of stop draws (packet 5): a fight, a hard fight, the marker X of a Stash, a Rest's drum with its fire, a Shop's rose wheel, the boss. */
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

/** The key of a fight's own trick (mechanics/line/spots.ts), or null. */
export const trickOf = (s: Pick<Stop, "name" | "case">, g: Game = game): string | null => trickAt(g, s);

/** What of her run a stop is read with (mechanics/line/stops.ts `StopReads`), by the rules of the board she is on, and the stops where the place's trick came off. */
export type Reads = StopReads & { readonly came?: readonly string[]; /** She is in no fight: the one where she stands is won. */ readonly over?: boolean };
export const readsOf = ({ run, marks, screen }: Pick<Observation, "run"> & { readonly marks?: ActMarks; readonly screen?: Observation["screen"] }, came: readonly string[] = []): Reads => ({ ...stopReads(gameForRun(game, run.tuning === null ? {} : { tuning: run.tuning.name }), run, run.relics.map((r) => r.relic), run.deck.map((c) => c.card), run.map, marks), came, over: screen !== undefined && screen.view !== "encounter" });
/** Nobody of any god's. */
const NOBODY: readonly Stood[] = [];
const NO_READS: Reads = { hard: false, kinds: false };

/** What earlier places of the act have left on a stop she has not come to. */
const leftOn = (s: Stop, reads: Reads): readonly LeftAt[] => (s.been === undefined && s.lifted === undefined ? leftAtStop(game, s, reads) : []);
/** What stands for each of them there: the picture of the place it is from, or of what it gives. */
const LEFT: Readonly<Record<ActMark, string>> = { home: "health", tip: "relic", licence: thingGlyph(rowOf("a2-seal")!.thing), unseen: thingGlyph(rowOf("a1-poster")!.thing) };

/** The most letters of what a stop holds that stand in its title, which is in capitals: a stash's three things are a sentence, and lead its words. */
const IN_TITLE = 40;

/** What a dark figure on the map says of itself. */
const UNMET = "You find out who it is when you get there.";

/**
 * What a stop says when pointed at: its kind and what it holds and pays ("Fight: 15 coin and a card"), then its name and
 * who waits there, where ("Boots on the Stair. The Levy's troopers, on the stairs."), once where the two are one ("Brother
 * Many, in a skate bowl."). The act's boss: his name, and what he does.
 */
export function stopWords(s: Stop, word: string, reads: Reads = NO_READS, his: readonly Stood[] = NOBODY): { readonly title: string; readonly line: string } {
  const key = trickOf(s), him = his.find((x) => x.is === "him"), mark = his.find((x) => x.is === "mark");
  // Whoever was to be there lies about on the ground: what one meets is he.
  if (him !== undefined) return himWords(him);
  const left = leftOn(s, reads);
  if (s.kind === LAST_STOP && s.name !== undefined && key !== null) return { title: withWay(s.name, s.case), line: [...bossSays(game, key, reads, { over: s.been !== undefined, left }), gateWords(his)].filter((x) => x !== "").join(" ") };
  const says = stopSays(s);
  // Who a fight is against, and the place's words: the spot's own trick (what it pays is on the sign under it, `stopSign`), or the kinds it helps.
  const { said: who, one } = whoThere(game, s, reads);
  const held = s.holds === undefined ? null : quitterOf(s.holds);
  const long = says.length > IN_TITLE;
  // A dark figure (stop-figure.tsx): a fight dealt only as she comes to it.
  const unmet = who === null && s.been === undefined && s.kind !== LAST_STOP && standsAt(s, mapGlyphs()[s.kind] ?? "")?.dark === true ? UNMET : "";
  const { name: _, been: __, ...marks } = s;
  const line = [long ? `${capitalize(says)}.` : "", stopLine(one ? marks : s), who ?? unmet, mark === undefined ? "" : markWords(mark.god), held === null ? "" : `${held.who} waits past him, and wants out: ${held.name}.`, ...placeDoes(game, s, reads), ...left.map((x) => x.says)].filter((x) => x !== "").join(" ");
  return { title: says === "" || long ? word : `${word}: ${says}`, line };
}

/** What a stop says on her map, and the page it leads to: who waits there (`stopWords`), and that it is over once it is behind her (roped.tsx `behindWords`). Where she stands it is the fight she is in, and once that is won, that it is, and what the ring under her is for. Regression (played by thumb, 2026-12-28): it went on telling of the fight just won, and nobody could say what the gold ring was. */
function useStopWords(s: Stop, word: string, reads: Reads, here: boolean, his: readonly Stood[] = NOBODY): { readonly title: string; readonly line: string; readonly page: string | null } {
  const page = usePageOf(s, word), did = reads.came?.includes(s.id) === true ? trickOf(s) : null, behind = s.been === undefined ? null : here ? (reads.over === true && caseAt(s) !== undefined ? wonWords(s, word, did) : null) : behindWords(s, word, did);
  return behind === null ? { ...stopWords(s, word, reads, his), page } : { ...behind, page: behind.page ?? page };
}

/** What a stop a tap has lifted is drawn larger by, the gap an explanation keeps on either side of it, and the least it is made wider for a sign's rows (`TipExtra`, at a sentence of `of`; a phone's is of `on` at most). */
const LIFTED = 1.14, WORDS = { gap: 8, least: 300, of: 14, on: 16 } as const;
/** The room for a stop's words beside it, on the side of the page that has more. */
export const besideStop = (x: number, size: number, w: number): number => Math.max(x, w - x) - (size * LIFTED) / 2 - 2 * WORDS.gap;
/**
 * How wide a stop's words stand for the rows of its sign: on a phone no wider than the room beside it (`beside`), and where that
 * is little, the slip's own width. Regression (Act 3 played by a finger at 844 by 390, 2026-12-24): too wide for either side
 * and too tall for over and under, they lay on the stop itself, and the second tap, which goes there, fell on them.
 */
export function signWide(wide: number, beside: number | null): number | undefined {
  const most = beside === null ? wide : Math.floor((beside * WORDS.of) / WORDS.on);
  return most >= wide ? wide : most >= WORDS.least ? most : undefined;
}

/** The sign a stop's fight will have, as it opens, under its words: the same as in the fight, with what each picture on it means. `beside`: the room beside it on a phone's page, null on a desk's. */
export function stopSign(s: Stop, reads: Reads, beside: number | null): TipExtra | undefined {
  const key = trickOf(s), sign = key === null ? null : spotSign(key, reads.hard);
  if (key === null || sign === null) return undefined;
  const either = rowOf(key)!.either === true, means = signMeans(sign.figure, sign.pays, either), wide = means === undefined ? undefined : signWide(means.wide, beside);
  return {
    key: `${key}:${reads.hard}`,
    ...(wide === undefined ? {} : { wide }),
    node: (
      <span style={{ display: "block", marginTop: 4 }}>
        <PlaceFace thing={sign.thing} figure={sign.figure} pays={sign.pays} either={either} phone={beside !== null} />
        {means?.node}
      </span>
    ),
  };
}

// ---- where the page puts each stop -----------------------------------------------------------------------------------------

/** How the act runs on the page: left to right across the double page, or down a drawer's column. */
export type Orient = "across" | "down";

export type ZineGeometry = {
  readonly orient: Orient;
  /** The plain stop's size; a hard fight's and the boss's are larger (`sizeOf`). */
  readonly stop: number;
  /** The room round a stop's middle that is its own to press: half way to the next one, in its row and beside it. */
  readonly press: number;
  /** The most room whoever stands at a plain stop takes over its ring's foot, where no ring over it asks for some of that; one of a hard fight's, a fifth more. */
  readonly figure: { readonly tall: number; readonly broad: number };
  /** The sky's band along the top that no stop stands in. */
  readonly skyH: number;
  /** How low a base on the paper may end. */
  readonly floor: number;
  /** The pocket under the street the undercity's stops stand in, its name along its foot; null on a page with no such road. */
  readonly below: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  /** The room in the pocket past The Great No, for whoever waits there; null where nobody does, and down a drawer's column. */
  readonly past: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null;
  at(id: string): { readonly x: number; readonly y: number };
  sizeOf(s: Pick<MapStopFacts, "kind">, open: boolean): number;
};

/** A hard fight stands a fifth larger, its second ring inside it; the boss half again; a stop open now a little larger, as on RunMap. */
const HARD = 1.2;
const BOSS = 1.5;
const OPEN = 1.1;
/** The least room between two stops' rings, and the plain stop's sizes: largest, and least on the page and in the drawer. */
const GAP = 8;
/** How wide the room past The Great No may be, in heights of the pocket. */
const PAST_WIDE = 4.4;
/** The line under the undercity's stops its name stands on; down a drawer it is under the mark that hangs from the last of them. */
const BELOW_NAME_H = 24;
const MOST = { page: 80, phone: 64 } as const;
/** How large who stands at a stop is, in its ring's size, where the page leaves the room. */
const STANDS = { tall: 1.55, broad: 1.6 } as const;
const LEAST: Readonly<Record<Orient, number>> = { across: 40, down: 32 };
/**
 * A phone's page is short, and the act is on it whole where its stops can be `least` across: there the rings stand nearer
 * each other and one open now has no room more, for what is pressed is the room round a ring (`press`), not the ring.
 * Beside the gods' offer the act has six tenths of the page, and is whole there too.
 */
export const ON_PHONE = { least: 26, gap: 4, name: 20 } as const;

/**
 * Where each stop stands in a box of `w` by `h` (design px, its centre), and how large: the act's rows along the long
 * side, the boss's row at the far end; each row's stops centred along the short side, the widest row filling it. The
 * plain stop is the largest at which every stop open now keeps `GAP` clear of its neighbours, in its row and in the next,
 * the sky's band clear (`phone`: a phone's page is short, and its stops take that band too and stand nearer: ON_PHONE). The undercity's stops stand in a pocket of their own along the page's
 * foot (its far side, down a drawer), under the street's. Pure.
 */
export function zineGeometry(map: MapFacts, w: number, h: number, g: Game = game, phone = false): ZineGeometry {
  const orient: Orient = w >= h ? "across" : "down";
  const at = mapLayout(map, "down");
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row));
  const lower = map.stops.filter(isBelow);
  const count = (row: number): number => map.stops.filter((s) => !isBelow(s) && at.get(s.id)?.row === row).length;
  const widest = Math.max(1, ...[...at.values()].map((p) => count(p.row)));
  // On a phone every stop kept from the box's foot is a stop in sight (T7 r6, looker-screen 1): there the sky is what the
  // signs at the page's corner ask. The place is still drawn, dim, behind the stops.
  const skyH = orient !== "across" ? 0 : phone ? underCorner(w, true) : Math.round(h * SKY) + GAP;
  const long = orient === "across" ? w : h;
  const whole = orient === "across" ? h - skyH : w;
  /** How much of the short side the undercity takes, at a plain stop's size. */
  const gap = phone ? ON_PHONE.gap : GAP, opens = phone ? 1 : OPEN, names = phone ? ON_PHONE.name : BELOW_NAME_H;
  const pocketOf = (s: number): number => (lower.length === 0 ? 0 : Math.round(s * HARD * opens + 2 * gap + names));
  const shortOf = (s: number): number => whole - pocketOf(s);
  // The worst neighbours, every stop open: the boss beside a plain stop along the act, two hard fights anywhere.
  const padLongOf = (s: number): number => (s * BOSS * OPEN) / 2 + GAP / 2;
  const padShortOf = (s: number): number => (s * HARD * opens) / 2 + gap / 2;
  // Every base is whole on the paper, with some of it to be seen beside and under it, whichever way the act runs: past the
  // last stop, whose base is the widest, and beyond the last of a row, where the undercity is not.
  const hand = handOf(w, h, phone);
  const besideOf = (s: number, wide = 1): number => baseSize("her", s, wide).w / 2 + hand.side;
  /** What is kept before the act's first row and past its last. */
  const padsOf = (s: number): readonly [number, number] => (orient === "across" ? [besideOf(s), besideOf(s, BOSS_BASE)] : [padLongOf(s), Math.max(padLongOf(s), baseEnds(s * BOSS * OPEN, s, BOSS_IN_RINGS.foot, BOSS_BASE) + hand.foot)]);
  const nearOf = (s: number): number => (orient === "across" ? padShortOf(s) : Math.max(padShortOf(s), besideOf(s)));
  const farOf = (s: number): number => (lower.length > 0 ? padShortOf(s) : orient === "across" ? Math.max(padShortOf(s), baseEnds(s * HARD * opens, s) + hand.foot) : nearOf(s));
  const alongIn = (s: number): number => { const [before, after] = padsOf(s); return long - before - after; };
  const acrossIn = (s: number): number => shortOf(s) - nearOf(s) - farOf(s);
  const fits = (s: number): boolean => {
    const along = alongIn(s) / rows;
    const across = widest <= 1 ? Infinity : acrossIn(s) / (widest - 1);
    return along >= Math.max(((BOSS + 1) * OPEN * s) / 2, HARD * OPEN * s) + GAP && across >= HARD * opens * s + gap;
  };
  let stop: number = phone ? MOST.phone : MOST.page;
  while (stop > (phone ? ON_PHONE.least - 1 : LEAST[orient]) && !fits(stop)) stop--;
  const hard = hardKinds(g);
  const sizeOf = (s: Pick<MapStopFacts, "kind">, open: boolean): number => Math.round(stop * (s.kind === LAST_STOP ? BOSS : hard.has(s.kind) ? HARD : 1) * (open ? OPEN : 1));
  const [before] = padsOf(stop), along = alongIn(stop);
  const short = shortOf(stop);
  const step = widest <= 1 ? 0 : acrossIn(stop) / (widest - 1);
  /** From a plain stop to the next one beside it. */
  const beside = orient === "across" ? along / rows : step;
  // Each stop's place in its row, from the left as the core counts it.
  const place = new Map<string, number>();
  for (let r = 0; r <= rows; r++)
    map.stops
      .filter((s) => !isBelow(s) && at.get(s.id)?.row === r)
      .sort((a, b) => (at.get(a.id)?.x ?? 0) - (at.get(b.id)?.x ?? 0))
      .forEach((s, i) => place.set(s.id, i));
  const alongOf = (y: number): number => before + y * along;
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
    press: Math.floor(Math.min(beside, widest <= 1 ? Infinity : step)),
    figure: { tall: stop * STANDS.tall, broad: Math.min(stop * STANDS.broad, beside <= 0 ? Infinity : beside * 0.92) },
    skyH,
    floor: h - hand.foot,
    sizeOf,
    below: lower.length === 0 ? null : orient === "across" ? { x: from, y: skyH + short, w: to - from, h: pocketOf(stop) } : { x: short, y: from, w: pocketOf(stop), h: Math.min(long, to + BELOW_NAME_H) - from },
    past: past <= 0 ? null : { x: last - 2 * GAP, y: skyH + short + gap, w: past, h: pocketOf(stop) - 2 * gap },
    at: (id) => {
      const p = at.get(id) ?? { x: 0.5, y: 0.5, row: 0 };
      const far = alongOf(p.y);
      if (low.has(id)) {
        const deep = short + gap + (stop * HARD * opens) / 2;
        return orient === "across" ? { x: far, y: skyH + deep } : { x: deep, y: far };
      }
      const across = nearOf(stop) + acrossIn(stop) / 2 + ((place.get(id) ?? 0) - (count(p.row) - 1) / 2) * step;
      return orient === "across" ? { x: far, y: skyH + across } : { x: across, y: far };
    },
  };
}

// ---- the plotted course: the stops ahead she pressed, kept for the page's life, by the map it was plotted on --------------

const plotted = new Map<string, readonly string[]>();
const listeners = new Set<() => void>();
const NONE: readonly string[] = [];
const signature = (map: MapFacts): string => map.stops.map((s) => `${s.id}:${s.kind}`).join(" ");

/** Her marks, of which only those on stops she can still come to stand (`ahead`): one on a stop her way has left behind is off the page, and back on it with an Undo. Regression (played by somebody new, 2026-12-24): a mark stayed on a stop no road led to any more, with a way drawn to it. */
function useCourse(map: MapFacts, ahead: ReadonlySet<string>): readonly [readonly string[], (id: string) => void] {
  const key = signature(map);
  const all = useSyncExternalStore(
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
  const course = useMemo(() => all.filter((id) => ahead.has(id)), [all, ahead]);
  return [course, toggle];
}

// ---- a map laid out anew under the pointer ----------------------------------------------------------------------------------

/** So long after the act is laid out anew a press may still be one on the map as it stood, in ms: the way of a hand over the page. */
const AS_IT_STOOD = 900;
type At = { readonly x: number; readonly y: number };
type Laid = { readonly w: number; readonly h: number; readonly on: At; readonly geo: ZineGeometry; /** The page it lies on. */ readonly page: { readonly w: number; readonly h: number } | null };

/** The stop of `ids` whose room a point of the map lies in, as the act is `laid`. */
const stopAt = (laid: Pick<Laid, "on" | "geo">, ids: Iterable<string>, p: At): string | null =>
  [...ids].find((id) => ((q) => Math.hypot(p.x - laid.on.x - q.x, p.y - laid.on.y - q.y) <= laid.geo.press / 2)(laid.geo.at(id))) ?? null;

/**
 * Hears a press on the map before its stops do, and lets one go nowhere that was for a stop which has just gone from under it:
 * the gods' offer under the map goes, the map grows, and another stop stands there. The next press is as any.
 * Regression (a fight begun in haste, 2026-12-28): WALK ON, and a press where the shop had stood, was a fight with the
 * Privateers, and nothing takes back the way into a fight.
 *
 * Only where the page itself moved them: whoever makes the window another size looks where the stops are then. Regression (a run
 * played by program, 2026-12-28): just after that a press on a stop did nothing.
 *
 * `asked`: whether anybody presses a stop at once here, and the page says beforehand where such a press goes nowhere
 * (`shutsPlaces`). By a finger the first tap only lifts a stop. Regression (the same, 2026-12-28): the program pressed the next
 * stop right after the last of the gods' offer was taken, and took the run for stuck.
 */
function useAsItStood(now: Laid, map: MapFacts, next: ReadonlySet<string>, stopUnder: (e: { readonly target: EventTarget }) => string | null, asked: boolean): { readonly ref: RefObject<HTMLDivElement | null>; readonly onClickCapture: (e: MouseEvent) => void } {
  const act = signature(map), ref = useRef<HTMLDivElement>(null), laid = useRef({ now, act }), stood = useRef<{ readonly was: Laid; readonly until: number } | null>(null);
  useLayoutEffect(() => {
    const { now: was, act: then } = laid.current;
    if (was.w !== now.w || was.h !== now.h) stood.current = then === act && was.page?.w === now.page?.w && was.page?.h === now.page?.h ? { was, until: performance.now() + AS_IT_STOOD } : null;
    laid.current = { now, act };
  });
  /** Whether a press made there at `at`, on `target`, was for a stop that has gone from there. */
  const missed = (at: number, { x, y }: At, target: EventTarget | null): boolean => {
    const s = stood.current;
    if (s === null || at > s.until || target === null) return false;
    const is = stopUnder({ target }), p = designPoint(x, y), home = designRect(ref.current), meant = is === null ? null : stopAt(s.was, next, { x: p.x - home.x, y: p.y - home.y });
    return meant !== null && meant !== is;
  };
  const asks = useRef(missed);
  asks.current = missed;
  useEffect(() => {
    if (!asked) return;
    shutsPlaces((at, spot) => spot !== null && asks.current(at, spot, document.elementFromPoint(spot.x, spot.y)));
    return () => shutsPlaces(() => false);
  }, [asked]);
  return {
    ref,
    onClickCapture: (e) => {
      if (e.detail === 0 || !missed(e.timeStamp, { x: e.clientX, y: e.clientY }, e.target)) return;
      stood.current = null;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

// ---- the page --------------------------------------------------------------------------------------------------------------

/** The share of the page the place's sky takes along the top, over the stops. */
const SKY = 0.15;
/** The page's inks: what is written small on ink, and a stop taken off the page. */
const INK = { paper: "var(--game-slate, var(--ink))", onPaper: "var(--paper)", tag: "var(--ink)", key: "var(--game-iron-edge, var(--line))" } as const;

export type ZineMapProps = {
  readonly map: MapFacts;
  /** The stops she may go to now, each by its legal action; empty, the page is looked at and nothing is taken. */
  readonly open: Readonly<Record<string, ActionKey>>;
  readonly w: number;
  readonly h: number;
  /** The act, for its ground printed on the paper (paper-map.tsx). */
  readonly act: number;
  /** What of her run a stop's spot is read with (`readsOf`). */
  readonly reads?: Reads;
  readonly style?: CSSProperties;
  /** The stop she is off to, while the step that takes her there is told (ways.ts `offTo`): she rides to it (ride.tsx). */
  readonly bound?: string | null;
  /** Only looked at, over another page: the stops she may go to next are lit as ever, and no press goes to one. */
  readonly looked?: boolean;
  /** She fell where she stands: her base is red, as at the end of a lost run's whole road (road.tsx). */
  readonly fell?: boolean;
  /** How far down the wall it hangs on goes, where something stands under the map (the gods' offer); as far as the map with none. */
  readonly wall?: number;
  /** What the gods' daemons are on it, by stop (daemons-seen.ts). */
  readonly his?: StoodAt;
  /** And what a gift she points at would put there. */
  readonly would?: StoodAt;
};

/**
 * The act's map: every stop and road, the ways open now its controls. Each stop is who stands there or what it is, so the map
 * has no key; its words and what it pays are the stop's own, pointed at. The stops she may go to next stand on a base with a
 * rim of bone, and the ones past them lie quiet until one is pointed at.
 */
export function ZineMap(props: ZineMapProps) {
  const { map } = props;
  useSetsAhead(map.stops, props.open, props.act, props.his);
  const ahead = useMemo(() => waysOn(map), [map]);
  const [course, toggle] = useCourse(map, ahead.stops);
  // By a finger, which points at nothing before it presses: a tap on a stop lifts it, its words out, and the next one on it
  // is the press. A mouse's and the keyboard's first press is the press.
  const phone = useForm() === "phone", box = useDesignBox();
  // The act is laid out on the sheet; a phone's, which has no room to give, on all of the page.
  const sheet = sheetOf(props.w, props.h, phone), on = phone ? { x: 0, y: 0, w: props.w, h: props.h } : sheet, { w, h } = on, paper = w - handOf(w, h, phone).side;
  // Where the four signs of the page's corner stand on the map (corner.tsx): called up, it goes to the page's right edge whatever
  // lies left of it; as a page it may end before them, beside an offer.
  const wide = box?.size.w ?? props.w, signs = cornerSizes(wide, phone);
  const corner = props.looked === true || wide - props.w < 1 ? { x: signs.x - (wide - props.w), foot: signs.foot } : null;
  const geo = zineGeometry(map, w, h, game, phone), feet = geo.stop * BASE.feet;
  /** Where the roads meet at a stop: at the feet of whoever stands there. */
  const at = (id: string) => { const p = geo.at(id); return { x: p.x, y: p.y + feet }; };
  const [up, setUp] = useState<string | null>(null);
  const tapped = (e: PointerEvent): void => {
    if (e.pointerType !== "mouse") setUp((e.target as Element).closest(`[${ATTR.stop}]`)?.getAttribute(ATTR.stop) ?? null);
  };
  /** The stop pointed at, by the mouse or the keyboard; under a finger the one it has lifted. The ways there are dashed as those she can go now, the ways on from it are lit, and the rest of the map is pale meanwhile (BRIEF 5.178, the owner, 2026-12-25). */
  const [over, setOver] = useState<string | null>(null), from = phone ? up : over;
  const by = useMemo(() => (from === null ? null : waysBy(map, from)), [map, from]);
  // One she can't go to yet is down again as its words are shut. Regression (played by thumb, 2026-12-25): the stops she could go to stayed as pale as the rest.
  const looksAhead = up !== null && props.open[up] === undefined;
  useEffect(() => (looksAhead ? tips.subscribe(() => tips.get() === null && setUp(null)) : undefined), [looksAhead, up]);
  const stopUnder = (e: { readonly target: EventTarget }): string | null => { const it = (e.target as Element).closest?.(`[${ATTR.stop}], [${SIGN_OF}]`); return it?.getAttribute(ATTR.stop) ?? it?.getAttribute(SIGN_OF) ?? null; };
  const pointed = (e: PointerEvent): void => { if (!onlyLies(e)) setOver(stopUnder(e)); };
  const points = phone ? { onPointerUp: tapped } : { onPointerOver: pointed, onPointerMove: pointed, onPointerLeave: () => setOver(null), onFocus: (e: FocusEvent) => void ((e.target as Element).matches(":focus-visible") && setOver(stopUnder(e))), onBlur: () => setOver(null) };
  const shadeOf = (id: string): Shade => (by === null ? {} : by.on.has(id) || by.there.has(id) || id === from ? { "data-led": "" } : { "data-pale": "" });
  const held = heldAt(map);
  const glyphs = mapGlyphs();
  const hard = hardKinds();
  const reads = props.reads ?? NO_READS, his = props.his ?? {}, would = props.would ?? {};
  const byId = new Map(map.stops.map((s) => [s.id, s as Stop])), goneOut = useGoneOut(signature(map), his, props.looked === true);
  const taken = new Set(map.stops.filter((s) => s.been === "taken").map((s) => s.id));
  const shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  const next = new Set(map.next ?? Object.keys(props.open));
  const asItStood = useAsItStood({ w, h, on, geo, page: box?.size ?? null }, map, next, stopUnder, !phone && props.looked !== true);
  const bound = props.bound ?? null;
  // From no stop of this page she comes from where she stands as it opens, or in at its left edge.
  const start = map.at == null ? startOf([...next].map(geo.at), geo) : null;
  const way = bound === null ? null : { from: map.at == null ? (start === null ? { x: -geo.stop, y: at(bound).y } : { x: start.x, y: start.y + feet }) : at(map.at), to: at(bound) };
  /** Open now; while she is on her way what was open stays as it stood, and what is only looked at shows the same. */
  const isOpen = (id: string): boolean => props.open[id] !== undefined || ((way !== null || props.looked === true) && next.has(id));
  /** She stands at the way down or below: what the undercity's people say is said to her now. */
  const down = map.stops.some((x) => (isHole(x) && next.has(x.id)) || (x.id === map.at && (isHole(x) || isBelow(x))));
  /** A px of a page whose plain stop is 80. */
  const unit = geo.stop / 80;
  const rings = map.stops.map((s) => ({ ...geo.at(s.id), r: geo.sizeOf(s, isOpen(s.id)) / 2 }));
  /** The most room whoever stands at a stop takes. Brother Many has the pocket's and more: the way down is seen before the rest. */
  const roomFor = (s: MapStopFacts, size: number): ZineGeometry["figure"] => {
    const k = size / geo.stop, many = isHole(s) && geo.below !== null && geo.orient === "across" ? geo.below.h * MANY_IN_POCKET : null;
    const broad = many ?? geo.figure.broad * k, p = geo.at(s.id);
    // Nobody's head is under the four signs at the page's corner (corner.tsx): on a phone the last stops stand close below them.
    const under = corner === null || p.x + broad / 2 < corner.x - on.x ? Infinity : p.y + size * FEET - (corner.foot - on.y);
    return { tall: Math.min(many ?? geo.figure.tall * k, under, headroom({ ...p, r: size / 2 }, broad, rings)), broad };
  };
  const swept = byId.get(sweptOf(map, way !== null) ?? "");
  const ends = map.stops.find((s) => s.kind === LAST_STOP), beyond = beyondOf(map, geo, props.act, corner === null ? geo.stop * BEYOND.least : corner.foot - on.y, paper);
  // The trick whose small sign hangs at a stop: where hers came off, and at the places she chooses between.
  const tagOf = (s: MapStopFacts): string | null => {
    const came = reads.came?.includes(s.id) === true, key = trickOf(s as Stop);
    return s.lifted !== undefined || (s.kind === LAST_STOP && !came) || (!came && !(next.has(s.id) && s.been === undefined && key !== null && hasOwn(key, reads.hard))) ? null : key;
  };
  const onCourse = (a: string, b: string) => (course.includes(b) && (course.includes(a) || a === map.at || next.has(a))) || (course.includes(a) && course.includes(b));
  return (
    <div data-region="map" {...(way === null ? {} : { "data-riding": byId.get(bound ?? "")?.kind === LAST_STOP ? "gate" : "" })} {...points} {...asItStood} style={{ position: "relative", width: props.w, height: props.h, color: INK.onPaper, ...unitStyle(1), ...props.style }}>
      <style>{QUIET}</style>
      {props.looked !== true && <Wall w={props.w} h={props.wall ?? props.h} />}
      <PaperMap act={props.act} x={sheet.x} y={sheet.y} w={sheet.w} h={sheet.h} u={wide / 1728} signs={corner?.x ?? null} foot={corner?.foot ?? 0} phone={phone} />
      <div style={{ position: "absolute", left: on.x, top: on.y, width: w, height: h }}>
      {/* On the horizon, so the roads run before it. */}
      {geo.orient === "across" && <Dome map={map} geo={geo} act={props.act} w={w} />}
      {geo.below !== null && <Pocket box={geo.below} w={w} h={h} across={geo.orient === "across"} pays={down} />}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
        {beyond !== null && <line x1={at(ends!.id).x} y1={at(ends!.id).y} x2={beyond.x + beyond.w / 2} y2={beyond.y + beyond.h / 2} {...road("ahead", unit)} />}
        {start !== null && way === null && [...next].map((id) => <path key={`start>${id}`} data-start-road={id} d={startRoad({ x: start.x, y: start.y + feet }, at(id), [...next].map(at), geo.stop)} fill="none" {...road("open", unit)} />)}
        {map.paths.map(([a, b]) => {
          const p = at(a), q = at(b), line = { x1: p.x, y1: p.y, x2: q.x, y2: q.y };
          const closed = shut.has(`${a}>${b}`) || byId.get(a)?.lifted !== undefined || byId.get(b)?.lifted !== undefined;
          const walked = taken.has(a) && taken.has(b);
          const behind = closed || !(walked || ahead.roads.has(`${a}>${b}`)) || byId.get(a)?.been === "passed" || byId.get(b)?.been === "passed" || (byId.get(b)?.been === "taken" && !walked);
          // In ink: solid in her colour behind her, in dashes where she can go now, dotted ahead, faint where it is shut; the
          // ways down the hole red, so no stop's own ways are lost among them. What of a road runs in the pocket is as light as that is dark.
          const look: Road = walked ? "walked" : behind ? "behind" : isHole(byId.get(b)) ? "down" : a === map.at && next.has(b) ? "open" : "ahead";
          const goes = by?.road(a, b) ?? null, dashed = goes === "there" && look === "ahead" ? "open" : look;
          const under = geo.below === null || geo.orient !== "across" ? null : inPocket(p, q, geo.below.y);
          return (
            <g key={`${a}>${b}`} {...(by === null ? {} : goes !== null ? { "data-led": "" } : { "data-pale": "" })}>
              {onCourse(a, b) && !walked && !behind && <line data-course="" {...line} stroke={MAP.mark} strokeWidth={16 * unit} strokeLinecap="round" opacity={0.85} />}
              {walked && <line {...line} {...road("cased", unit)} />}
              {/* The last road crosses the dome, which is as dark as ink. */}
              {look === "open" && byId.get(b)?.kind === LAST_STOP && <line {...line} stroke={MAP.under} strokeWidth={10 * unit} opacity={0.6} />}
              <line data-path={`${a}>${b}`} data-road={look} {...(goes === null ? {} : { "data-lit": goes })} {...line} {...road(dashed, unit)} />
              {under !== null && !walked && <line x1={under.p.x} y1={under.p.y} x2={under.q.x} y2={under.q.y} {...road(dashed, unit)} stroke={look === "down" ? POCKET.down : MAP.under} />}
            </g>
          );
        })}
      </svg>
      {start !== null && way === null && <AtTheStart {...start} geo={geo} />}
      {beyond !== null && <Beyond at={beyond} boss={ends!.name ?? ""} kinds={map.kinds} shade={shadeOf(ends!.id)} />}
      {geo.orient === "across" && <AtTheDome map={map} geo={geo} act={props.act} hard={reads.hard} />}
      {geo.orient === "across" && down && <RoadSigns map={map} geo={geo} tagged={(s) => tagOf(s) !== null} />}
      {geo.past !== null && held !== null && held.stop.been !== "taken" && <WantsOut relic={held.relic} {...geo.past} faded={held.stop.been === "passed"} says={down} />}
      {map.stops.map((s) => {
        const stop = s as Stop;
        const p = geo.at(s.id);
        const open = props.open[s.id];
        const size = geo.sizeOf(s, isOpen(s.id));
        if (s.lifted !== undefined) return <LiftedStop key={s.id} stop={stop} word={map.kinds[s.kind] ?? s.kind} x={p.x} y={p.y} size={size} />;
        return <ZineStop key={s.id} his={his[s.id]?.[0] ?? null} all={his[s.id] ?? NOBODY} out={goneOut.find((x) => x.stop === s.id) ?? null} would={would[s.id]?.[0] ?? null} stop={stop} word={map.kinds[s.kind] ?? s.kind} glyph={glyphs[s.kind] ?? "unknown"} hard={hard.has(s.kind)} plain={geo.stop} x={p.x} y={p.y} size={size} actionKey={open} lit={isOpen(s.id)} bound={way !== null && s.id === bound} here={map.at === s.id && way === null} fell={props.fell === true} planned={course.includes(s.id)} leads={ahead.stops.has(s.id)} plot={toggle} near={next.has(s.id)} stands={roomFor(s, size)} shade={shadeOf(s.id)} reads={reads} beside={besideStop(p.x, size, w)} finger={!phone ? null : up === s.id ? "up" : "down"} press={geo.press} />;
      })}
      <AtTheEnd map={map} geo={geo} w={w} paper={paper} reads={reads} shade={shadeOf} his={(his[ends?.id ?? ""] ?? would[ends?.id ?? ""] ?? NOBODY).map((x) => ({ ...x, dark: inTheDark({ ...his, ...would }, x.debt) }))} phone={phone} />
      {swept !== undefined && <Sweeps act={props.act} x={geo.at(swept.id).x} foot={geo.at(swept.id).y + geo.sizeOf(swept, false) * FEET} most={roomFor(swept, geo.sizeOf(swept, false))} />}
      {/* The ring she struck stays lit on a place whose trick she has done, with what it paid; the places she chooses between show their thing and what it would pay. */}
      {map.stops.flatMap((s) => {
        const key = tagOf(s);
        if (key === null) return [];
        const came = reads.came?.includes(s.id) === true;
        const p = geo.at(s.id), size = geo.sizeOf(s, isOpen(s.id));
        return [<TrickTag key={`${s.id}:trick`} stop={s as Stop} word={map.kinds[s.kind] ?? s.kind} reads={reads} here={map.at === s.id && way === null} shade={shadeOf(s.id)} trick={key} came={came} x={p.x} y={p.y + size * TAG_IN} px={Math.max(came ? 12 : 14, Math.round(size * (came ? 0.22 : 0.26)))} />];
      })}
      {(map.shut ?? []).map((r) => {
        const p = geo.at(r.from);
        const q = geo.at(r.to);
        return <ShutMark key={`${r.from}>${r.to}`} from={r.from} to={r.to} mark={r.mark} says={r.says} x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 + feet} />;
      })}
      {map.stops.flatMap((s) => {
        const p = geo.at(s.id);
        const size = geo.sizeOf(s, false);
        return [
          ...(s.left === undefined ? [] : [<StopMark key={`${s.id}:left`} stop={s.id} mark="left" glyph={MARKS.left} n={null} says={s.left.says} x={p.x} y={p.y} size={size} />]),
          // On whom it touches, from the moment she has it; on the boss it is beside his own sign (`DoesTag`).
          ...(s.kind === LAST_STOP ? [] : [<LeftTag key={`${s.id}:on-him`} stop={s as Stop} word={map.kinds[s.kind] ?? s.kind} reads={reads} shade={shadeOf(s.id)} x={p.x + size * 0.3} y={p.y - size * 0.8} px={LEFT_PX(size)} />]),
          // What its tricks cost there, by kind, for as long as it is ahead of her: a road is chosen by it. Lower on a phone, where
          // it reaches whoever stands at the next stop and would lie on his face.
          ...(s.been !== undefined || s.kind === LAST_STOP ? [] : [<PricesTag key={`${s.id}:prices`} stop={s as Stop} word={map.kinds[s.kind] ?? s.kind} reads={reads} shade={shadeOf(s.id)} x={p.x + size * 0.24} y={p.y - size * (phone ? 0.52 : 0.86)} px={LEFT_PX(size)} />]),
          ...(s.waits === undefined ? [] : [<StopMark key={`${s.id}:waits`} stop={s.id} mark="waits" glyph={MARKS.waits} n={s.waits.n} says={s.waits.says} x={p.x} y={p.y} size={size} />]),
        ];
      })}
      {way !== null && <Ride key={bound} from={way.from} to={way.to} size={geo.stop} line={ROADS.walked.w * unit} ink={COSTS.hers} cased={{ line: ROADS.cased.w * unit, ink: MAP.road }} />}
      </div>
    </div>
  );
}

/** A stop pointed at: a finger that has gone up again points at nothing (pointed.ts). */
const UP = (how: string, where = ""): string => `${where}[data-region="map"] [data-far]${how} img { filter: none } ${where}[data-region="map"] :is(button, [data-stop-been="taken"])[data-stop]${how} { translate: 0 -6px }`;

/**
 * Whoever stands at a stop past the ones she may go to next, until it is pointed at or she plans by it: whole, with less of
 * his colour and his light, a little less so on a phone, where he is half as large. His base keeps all of its red. A stop pointed at is picked up off the paper. One she has
 * left behind is print: whoever stood there is on the paper and no longer on it. One she has marked has her marker round it
 * (`Planned`).
 */
const QUIET = `[data-region="map"] [data-far] img { filter: saturate(.5) brightness(.85) } [data-form="phone"] [data-region="map"] [data-far] img { filter: saturate(.7) brightness(.95) }
[data-region="map"] :is([data-stop], [data-trick-of], [data-region=at-the-end], g) { transition: opacity .15s ease-out, translate .12s ease-out }
[data-region="map"] [data-pale]:not([aria-current]) { opacity: .3 } [data-region="map"] [data-led][data-led] img { filter: none } [data-region="map"] g[data-led] line[data-road="ahead"] { stroke: ${MAP.open} }
${UP(":is(:active, :focus-visible)")} @media (hover: hover) { ${UP(":hover", `${WENT_THERE} `)} }
[data-region="map"] [data-off] { opacity: .45 } [data-region="map"] [data-stop-been="passed"] img { filter: grayscale(1) contrast(1.1) !important; opacity: .3 !important } [data-region="map"] [data-below][data-stop-been="passed"] img { opacity: .45 !important }`;

/** Whether a stop is on the ways that lead on from the one pointed at, or off them. */
type Shade = { readonly "data-led"?: ""; readonly "data-pale"?: "" };

/**
 * The stops and roads she can still come to from a stop, all the way on: where a road leaves her no choice for three stops,
 * that is seen before the first of them is gone to. Null for a stop behind her, and for the last, which nothing leads on
 * from. A stranger (2026-12-24) went to a shrine and met three stops with no choice between them, two of them hard fights.
 */
export function leadsOn(map: Pick<MapFacts, "stops" | "paths" | "at" | "shut">, from: string): { readonly stops: ReadonlySet<string>; readonly roads: ReadonlySet<string> } | null {
  const byId = new Map(map.stops.map((s) => [s.id, s])), shut = new Set((map.shut ?? []).map((r) => `${r.from}>${r.to}`));
  if (from !== map.at && byId.get(from)?.been !== undefined) return null;
  const stops = new Set<string>(), roads = new Set<string>(), todo = [from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop())
    for (const [a, b] of map.paths) {
      if (a !== id || shut.has(`${a}>${b}`) || byId.get(b)?.lifted !== undefined) continue;
      roads.add(`${a}>${b}`);
      if (!stops.has(b)) todo.push(b);
      stops.add(b);
    }
  return roads.size === 0 ? null : { stops, roads };
}

/** What of the map is still before her: from where she stands, or all of it while she stands nowhere on it yet. */
function waysOn(map: MapFacts): { readonly stops: ReadonlySet<string>; readonly roads: ReadonlySet<string> } {
  if (map.at == null) return { stops: new Set(map.stops.map((s) => s.id)), roads: new Set(map.paths.map(([a, b]) => `${a}>${b}`)) };
  return leadsOn(map, map.at) ?? { stops: new Set(), roads: new Set() };
}

type Road = "walked" | "cased" | "open" | "ahead" | "down" | "behind";
/** The roads in ink, in px where a plain stop is 80 (the owner's sheet, section 11): how wide, how dashed, how much of it. The way she has come is her colour in a line of ink. */
const ROADS: Readonly<Record<Road, { readonly w: number; readonly dash?: readonly [number, number]; readonly ink: string; readonly much: number; readonly butt?: true }>> = {
  cased: { w: 10, ink: MAP.road, much: 1 },
  walked: { w: 5, ink: COSTS.hers, much: 1 },
  open: { w: 6, dash: [15, 9], ink: MAP.open, much: 1, butt: true },
  ahead: { w: 5, dash: [0.14, 11.4], ink: MAP.road, much: 0.95 },
  down: { w: 5.5, dash: [0.14, 11.4], ink: MAP.down, much: 1 },
  behind: { w: 2.5, dash: [2, 9], ink: MAP.road, much: 0.35 },
};
function road(look: Road, unit: number) {
  const { w, dash, ink, much, butt } = ROADS[look], wide = Math.max(look === "behind" ? 1.2 : look === "cased" ? 4.6 : 2.4, w * unit), k = wide / w;
  return { stroke: ink, strokeWidth: wide, strokeDasharray: dash?.map((n) => (n * k).toFixed(2)).join(" "), strokeLinecap: butt === true ? ("butt" as const) : ("round" as const), opacity: much };
}

type Point = { readonly x: number; readonly y: number };
/** What of a road from `p` to `q` lies lower than `top`, the pocket's; null where none of it does. */
function inPocket(p: Point, q: Point, top: number): { readonly p: Point; readonly q: Point } | null {
  if (p.y <= top && q.y <= top) return null;
  const cut = (a: Point, b: Point): Point => (a.y >= top ? a : { x: a.x + ((b.x - a.x) * (top - a.y)) / (b.y - a.y), y: top });
  return { p: cut(p, q), q: cut(q, p) };
}
/** From where she waits to one of an act's first stops, round any that stands between: a straight one through it said that the far one lies past the near one. */
function startRoad(from: Point, to: Point, all: readonly Point[], stop: number): string {
  const between = all.some((o) => o.y > to.y && o.y < from.y && Math.abs(o.x - to.x) < stop / 2);
  return between ? `M${from.x} ${from.y}C${from.x - stop * 0.98} ${from.y - stop * 0.4} ${to.x - stop * 0.98} ${to.y + stop * 0.4} ${to.x} ${to.y}` : `M${from.x} ${from.y}L${to.x} ${to.y}`;
}

/**
 * The undercity on the page: a hole worn in the paper under the street, wet black, with a red lamp down it and something
 * long moving behind the stops. Its name, and what it pays once she may go there (`pays`), stand at its mouth, or run along its foot where there is no room
 * beside it. A picture, never a control.
 */
function Pocket(props: { readonly box: NonNullable<ZineGeometry["below"]>; readonly w: number; readonly h: number; readonly across: boolean; readonly pays: boolean }) {
  const { x, y, w, h } = props.box, phone = useForm() === "phone";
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
          <clipPath id="under-hole"><path d={d} /></clipPath>
        </defs>
        <path d={d} fill="url(#under-lamp)" stroke={POCKET.rim} strokeWidth={5} strokeLinejoin="round" />
        <g clipPath="url(#under-hole)">
          {[0, 1, 2].map((k) => (
            <path key={k} d={cord(k)} fill="none" stroke={k === 1 ? POCKET.cord : POCKET.cordFar} strokeWidth={9 - 2 * k} strokeLinecap="round" opacity={0.75} />
          ))}
        </g>
        <path d={d} fill="none" stroke={POCKET.lip} strokeWidth={1.2} strokeLinejoin="round" opacity={0.55} />
      </svg>
      {props.across ? (
        <div className="col" style={{ position: "absolute", right: props.w - x + 14, ...(phone ? { bottom: props.h - y - h + (props.pays ? 6 : 26) } : { top: y + h * 0.34 }), maxWidth: x - 20, gap: 2, alignItems: "flex-end", whiteSpace: "nowrap", ...WRITTEN }}>
          {/* In two lines where there is no room for one, the first over where the one would stand. */}
          <span className="display" style={{ display: "flex", alignItems: "flex-end", height: "1em", fontSize: phone ? "var(--fs-lg)" : asText(27), lineHeight: 1, whiteSpace: "normal", textAlign: "right" }}><span>The Undercity</span></span>
          {props.pays && (
            <span className="row" style={{ gap: 4, alignItems: "center", flexWrap: "nowrap" }}>
              {!phone && <Glyph name="gold" size={24} />}
              Fights pay {UNDER_PAYS === 2 ? "double" : `×${UNDER_PAYS}`}
            </span>
          )}
        </div>
      ) : (
        <div className="row" style={{ position: "absolute", left: x + 4, top: y + h - BELOW_NAME_H - 4, width: w - 8, height: BELOW_NAME_H, alignItems: "center", justifyContent: "center", flexWrap: "nowrap", whiteSpace: "nowrap", overflow: "hidden", textShadow: `0 1px 2px ${POCKET.shade}` }}>
          <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1 }}>Undercity</span>
        </div>
      )}
    </div>
  );
}

/** A letter's breadth in a sign under the undercity's stops, in design px. */
const SIGN_LETTER = 8.4;
/** Who waits at a stop of the undercity, by the case it names: the foes there, the greatest alone where all of them are broader than `room`; or what the stop is. */
function whoWaits(s: Pick<MapStopFacts, "name">, word: string, up: boolean, room: number): string {
  const kase = caseAt(s);
  if (kase === undefined) return up ? `${word}, ladder up` : word;
  const name = (id: string): string => (game.content.enemies[id as keyof typeof game.content.enemies]?.name ?? "").replace(/^The /, "");
  const all = [...new Set(kase.enemies.map((e) => name(String(e.enemy))))].join(", ");
  return all.length * SIGN_LETTER <= room ? all : name(leadOf(kase.enemies)!);
}

/** From a stop's middle to where its name ends beside the small sign that hangs there on a phone. */
const TAG_BESIDE = 20;
/** How broad the last one's name is on a phone ("Great No"), and the gap before it, in px: where the stops stand near each other, the way out's name ends there. */
const LAST_NAME = 44, LAST_GAP = 4;

/** Along the undercity's foot, under each of its stops, who waits there or what it is, so the whole road is read from the hole. A picture: each stop's own tooltip says it too. */
function RoadSigns(props: { readonly map: MapFacts; readonly geo: ZineGeometry; /** The small sign of its trick stands at this stop. */ readonly tagged: (s: MapStopFacts) => boolean }) {
  const phone = useForm() === "phone", text = useTextFactor();
  const { map, geo } = props, box = geo.below, high = phone ? ON_PHONE.name : BELOW_NAME_H;
  if (box === null) return null;
  const under = new Set(map.stops.filter(isBelow).map((s) => s.id));
  const at = map.stops.filter(isBelow).map((s) => geo.at(s.id).x).sort((a, b) => a - b), apart = Math.min(...at.slice(1).map((x, i) => x - at[i]!));
  // How far before the last stop its name begins on a phone.
  const last = map.stops.find((s) => isBelow(s) && (s as Stop).pays?.relic === true), begins = (last !== undefined && props.tagged(last) ? TAG_BESIDE + LAST_NAME * text : (LAST_NAME * text) / 2) + LAST_GAP;
  return (
    <>
      {map.stops.filter(isBelow).map((s) => {
        const p = geo.at(s.id);
        const up = map.paths.some(([a, b]) => a === s.id && !under.has(b)) && map.paths.some(([a, b]) => a === s.id && under.has(b));
        // A phone's stops stand too near each other for every name: it says the way out and who is last.
        if (phone && !up && (s as Stop).pays?.relic !== true) return null;
        // There the way out's ends under its own ring, clear of the last one's name, which ends beside the sign of his trick where that hangs.
        const ends = !phone ? null : up ? p.x + Math.min(6, apart - begins) : props.tagged(s) ? p.x - TAG_BESIDE : null;
        return (
          <span key={s.id} aria-hidden="true" data-road-sign={s.id} style={{ position: "absolute", left: ends ?? p.x, top: box.y + box.h - high - 2, height: high, display: "flex", alignItems: "center", transform: `translateX(${ends === null ? "-50%" : "-100%"})`, whiteSpace: "nowrap", fontSize: "var(--fs-sm)", lineHeight: 1, pointerEvents: "none", textShadow: `0 1px 2px ${POCKET.shade}`, opacity: s.been === undefined ? 1 : 0.5 }}>
            {phone && up ? "Ladder up" : whoWaits(s as Stop, map.kinds[s.kind] ?? s.kind, up, apart / text)}
          </span>
        );
      })}
    </>
  );
}

/** How far under an act's first stops she stands as its page opens, in stops. */
const BEFORE_FIRST = 2.2;

/** How far under a stop's middle its own sign ends, and the least she may stand there and still be known, in stops. */
const SIGN_ENDS = 0.82, LEAST_HER = 0.85;
/** She as she waits before an act's first stops: her place, and how tall she stands on it. */
export type Waiting = { readonly x: number; readonly y: number; readonly tall: number };

/**
 * Where she stands before an act's first stops: under the lowest of them, and on a short page as low as it goes, as tall as
 * the room under that stop's sign is. Null where that is too little to know her by.
 * Regression (played by thumb at 844 by 390, 2026-12-24): a phone's Act 2 opened with nobody on its map, so it did not say
 * where she was.
 */
export function startOf(first: readonly { readonly x: number; readonly y: number }[], geo: ZineGeometry): Waiting | null {
  if (geo.orient !== "across" || first.length === 0) return null;
  const low = first.reduce((a, b) => (b.y > a.y ? b : a));
  const y = Math.min(low.y + geo.stop * BEFORE_FIRST, geo.floor - baseEnds(geo.stop, geo.stop));
  const tall = Math.min(geo.figure.tall, y + geo.stop * FEET - (low.y + geo.stop * SIGN_ENDS));
  return tall < geo.stop * LEAST_HER ? null : { x: low.x, y, tall };
}

/** She stands before an act's first stops until she goes to one. A picture, never a control. */
function AtTheStart(props: Waiting & { readonly geo: ZineGeometry }) {
  const { x, y, tall, geo } = props;
  return (
    <>
    <span aria-hidden="true" style={{ position: "absolute", isolation: "isolate", left: x - geo.stop / 2, top: y - geo.stop / 2, width: geo.stop, height: geo.stop, pointerEvents: "none" }}>
      <Base rim="her" size={geo.stop} stop={geo.stop} />
    </span>
    <span data-region="at-the-start" aria-hidden="true" style={{ position: "absolute", left: x, top: y + geo.stop * FEET, width: 0, height: 0, pointerEvents: "none" }}>
      <StopFigure who={{ art: HER }} most={{ tall, broad: geo.figure.broad }} />
    </span>
    </>
  );
}

/** Where the Collector's dome stands on an act's page, in stops: how wide, and how far its foot is over the road's end. Inside it (Act 3) and past it, nowhere. */
const DOME: Readonly<Record<number, { readonly wide: number; readonly up: number; /** Its daylight held back, so that the stops and the white lord before it are seen first. */ readonly dim: string }>> = { 1: { wide: 3.7, up: 1.15, dim: "brightness(.6) saturate(.7)" }, 2: { wide: 6.6, up: 0.4, dim: "brightness(.66) saturate(.8)" } };
/** How large a boss may stand at the road's end, and how far below its middle his feet are, in the last stop's rings: under the sign of what he does who stands before the dome (`AT_THE_DOME`). */
const BOSS_IN_RINGS = { tall: 1.24, broad: 1.45, foot: 0.46 } as const, BOSS_BASE = 1.5;
/** What his base and a mark round it go by, that no other stop's do. */
const AT_END = { wide: BOSS_BASE, foot: BOSS_IN_RINGS.foot } as const;
/**
 * Where he whose dome it is stands before it: so many stops tall and broad, and off the last stop so many stops to the left
 * and rings up, between the roads' last column and the head of whoever waits there (`beforeHisDome`).
 */
const AT_THE_DOME = { tall: 1.15, broad: 1.43, left: 0.6, up: 0.95 } as const;
/**
 * The middle of him along the road: his place, or further on where whoever stands at a stop before the last would stand
 * over him. Regression (the lead, on a phone at 844 by 390, 2026-12-24): the roads' columns are nearer each other there,
 * and in Act 2 he stood behind the shop with nothing of him to be seen but his sign.
 */
function beforeHisDome(map: MapFacts, geo: ZineGeometry): number {
  const end = geo.at(map.stops.find((s) => s.kind === LAST_STOP)!.id).x;
  return Math.min(end, Math.max(end - geo.stop * AT_THE_DOME.left, takenTo(map, geo) + (geo.stop * AT_THE_DOME.broad) / 2));
}
/** How far along the road whoever stands before its last stop reaches. */
const takenTo = (map: MapFacts, geo: ZineGeometry): number => Math.max(0, ...map.stops.filter((s) => s.kind !== LAST_STOP && !isBelow(s)).map((s) => geo.at(s.id).x + (geo.figure.broad * geo.sizeOf(s, false)) / geo.stop / 2));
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
    <div data-region="dome" aria-hidden="true" style={{ position: "absolute", left, top: p.y - geo.stop * size.up - high * (1 - DOME_PICTURE.foot), width: Math.min(wide, props.w - left), height: high, overflow: "hidden", pointerEvents: "none", filter: size.dim, maskImage: "linear-gradient(#000 84%, transparent)" }}>
      <Art artKey="thing/dome" w={wide} h={high} fit="contain" />
    </div>
  );
}

/** Where the run's last fight lies on the map of the act before it: so many stops wide where the road leaves it the room, and how far over the head of whoever stands before it, less where the page is short. */
const BEYOND = { wide: 2.1, high: 9 / 16, over: 0.7, least: 0.06, name: 0.14 } as const;
/** The hole in the paper it is seen through, in hundredths of it. */
const TORN = "polygon(2% 9%, 13% 2%, 29% 6%, 47% 1%, 66% 5%, 84% 0%, 98% 7%, 96% 31%, 100% 55%, 97% 82%, 99% 95%, 81% 100%, 62% 96%, 41% 100%, 22% 95%, 3% 99%, 0% 74%, 4% 48%, 0% 27%)";
/** Its box, `top` the highest and `right` the furthest it may reach; null on a map with no such place. */
function beyondOf(map: MapFacts, geo: ZineGeometry, act: number, top: number, right: number): Rect | null {
  const last = map.stops.find((s) => s.kind === LAST_STOP);
  if (last === undefined || act !== LAST.from || geo.orient !== "across") return null;
  const p = geo.at(last.id), head = p.y - geo.sizeOf(last, false) * (BOSS_IN_RINGS.tall - BOSS_IN_RINGS.foot), w = Math.min(geo.stop * BEYOND.wide, right - takenTo(map, geo)), h = w * BEYOND.high;
  const foot = Math.min(head - geo.stop * BEYOND.least, Math.max(top + h, head - geo.stop * BEYOND.over));
  return { x: Math.min(p.x - w / 2, right - w), y: foot - h, w, h };
}
/** What the last fight lies under, as it is seen from anywhere in the dome (the bible's `a3-mid`). Velvet shows her the park itself (`a4-open`), and no page before that names it (test/last-park.test.tsx). */
export const SHEET = "The Dust Sheet";
/** That, past whoever ends the act before the last, from that act's first day. A picture, never a control. */
function Beyond(props: { readonly at: Rect; readonly boss: string; readonly kinds: MapFacts["kinds"]; readonly shade: Shade }) {
  const { x, y, w, h } = props.at;
  const tip = useTip({ title: SHEET, line: `The last fight is under it, after ${props.boss}. ${wayToLast(game, props.kinds)}` }, { focusable: false });
  return (
    <div {...tip} {...props.shade} role="img" aria-label={SHEET} data-region="beyond" style={{ position: "absolute", left: x, top: y, width: w, height: h, clipPath: TORN, background: MAP.edge }}>
      <Art artKey="thing/dust_sheet" w={w} h={h} />
      <span className="display" style={{ position: "absolute", left: 0, right: 0, bottom: h * 0.1, textAlign: "center", whiteSpace: "nowrap", fontSize: w * BEYOND.name, lineHeight: 1, color: COSTS.bone, textShadow: `0 0 4px ${MAP.edge}, 0 0 4px ${MAP.edge}` }}>{SHEET}</span>
    </div>
  );
}

/**
 * The page a stop leads to: a boss's own, which the map knows by his fight, and else what the wiki has for it (`useStopPage`).
 * Regression (2026-12-24, somebody new): the wiki's entries come behind the title, and until they were here every boss and the
 * sign under him led to the page of the word Boss.
 */
function usePageOf(s: Pick<Stop, "kind" | "name" | "case">, word: string): string | null {
  const page = useStopPage(s, word), boss = s.kind === LAST_STOP && s.case !== undefined ? bossFoe(s.case) : null;
  return boss === null ? page : pageOf({ kind: "foe", id: boss });
}

/** The Collector's page before his dome: the way he fights this time has one of its own, which the wiki holds back until his act was reached; till then the one that tells of all three. */
function useCollector(kase: string, name: string, act: number): string | null {
  const way = usePageOf({ kind: LAST_STOP, name, case: kase }, name);
  return reachedNow().act >= act ? way : "u:collector";
}

/** Why she is on her way to him at all, before how he fights: somebody new (2026-12-25) read only the rule of his act and could not say who he was. */
const WHY_HIM = "He takes the best places to skate and keeps them in his dome.";

/** Before his dome, from the run's first step: the Collector. The way he fights this time is said where he is pointed at, and is on his stop in his own act: a stranger (2026-12-24) could make nothing of a sign of it from the first day. */
function AtTheDome(props: { readonly map: MapFacts; readonly geo: ZineGeometry; readonly act: number; readonly hard: boolean }) {
  const { map, geo } = props, him = map.bosses?.[0], last = map.stops.find((s) => s.kind === LAST_STOP);
  if (last === undefined || him === undefined || DOME[props.act] === undefined) return null;
  return <BeforeIt kase={him.case} name={him.name} act={him.act} hard={props.hard} x={beforeHisDome(map, geo)} y={geo.at(last.id).y - geo.sizeOf(last, false) * AT_THE_DOME.up} tall={geo.stop * AT_THE_DOME.tall} />;
}
function BeforeIt(props: { readonly kase: string; readonly name: string; readonly act: number; readonly hard: boolean; readonly x: number; readonly y: number; readonly tall: number }) {
  const { kase, tall } = props, who = bossFoe(kase), key = trickOf({ case: kase });
  const tip = useTip({ title: withWay(`${props.name}, Act\u00a0${props.act}`, kase), line: `${WHY_HIM} ${key === null ? "" : (spotSays(key, props.hard)?.ahead ?? "")} ${THEN_LAST}` }, { focusable: false, page: useCollector(kase, props.name, props.act) });
  if (who === null) return null;
  const broad = (tall * AT_THE_DOME.broad) / AT_THE_DOME.tall;
  return (
    <div {...tip} role="img" aria-label={props.name} data-region="at-the-dome" data-case={kase} style={{ position: "absolute", left: props.x - broad / 2, top: props.y - tall, width: broad, height: tall }}>
      <span style={{ position: "absolute", left: "50%", top: "100%" }}>
        <StopFigure who={{ art: cutOut(who) }} most={{ tall, broad }} />
      </span>
    </div>
  );
}

/**
 * Whoever this run was dealt at the end of the act's road, standing at the last stop in the place of a sign, and on his foot
 * the sign of what he does. The ring under him is the stop. A picture, never a control.
 */
function AtTheEnd(props: { readonly map: MapFacts; readonly geo: ZineGeometry; readonly w: number; /** Where the paper his sign stands on ends. */ readonly paper: number; readonly reads: Reads; readonly shade: (stop: string) => Shade; /** Who stands beside him for what she owes, and whom a gift she points at would put there. */ readonly his: readonly (Stood & { readonly dark: boolean })[]; readonly phone: boolean }) {
  const { map, geo } = props;
  const last = map.stops.find((s) => s.kind === LAST_STOP), who = last?.case === undefined ? null : bossFoe(last.case);
  if (last === undefined || who === null || last.id === map.at || last.been !== undefined) return null;
  const p = geo.at(last.id), ring = geo.sizeOf(last, false), most = { tall: ring * BOSS_IN_RINGS.tall, broad: ring * BOSS_IN_RINGS.broad };
  const px = Math.max(16, Math.round(ring * 0.2));
  return (
    <div data-region="at-the-end" {...props.shade(last.id)} aria-hidden="true" style={{ position: "absolute", left: p.x, top: p.y + ring * BOSS_IN_RINGS.foot, pointerEvents: "none" }}>
      <BesideBoss all={props.his} most={most} phone={props.phone} />
      <StopFigure who={{ art: cutOut(who) }} most={most} edge={props.w - 2 - p.x} />
      <DoesTag stop={last as Stop} word={map.kinds[last.kind] ?? last.kind} reads={props.reads} left={leftOn(last as Stop, props.reads)} px={px} y={ring * 0.2} most={ring * 0.6} edge={props.paper - p.x} />
    </div>
  );
}

/** What a place has left on a fight ahead, on a sign rimmed as what a place has paid is. */
const LeftDeed = (props: { readonly left: LeftAt; readonly px: number }) => (
  <span data-left-here={props.left.mark} style={{ display: "inline-flex" }}>
    <Deed h={deedOf(props.px)} rim="var(--game-brass)">
      <Glyph name={LEFT[props.left.mark]} size={props.px} />
      {props.left.n}
    </Deed>
  </span>
);

/** The same at the shoulder of whoever stands at a stop, under one another. */
function LeftTag(props: SignOf & { readonly shade: Shade; readonly x: number; readonly y: number; readonly px: number }) {
  const left = leftOn(props.stop, props.reads), answers = useAsStop(props);
  if (left.length === 0) return null;
  return (
    <span aria-hidden="true" {...{ [TIP_SPARE]: "stops" }} {...answers.attrs} {...props.shade} style={{ position: "absolute", left: props.x, top: props.y, display: "inline-flex", flexDirection: "column", alignItems: "flex-start", pointerEvents: "none", ...answers.style }}>
      {left.map((x) => <LeftDeed key={x.mark} left={x} px={props.px} />)}
    </span>
  );
}

/** Whether a place's own sign has something to say at its stop: at Attendants on Hard the price tag is all there is. */
const hasOwn = (key: string, hard: boolean): boolean => ((sign) => sign === null || sign.figure.priced === undefined || sign.figure.n !== undefined || sign.figure.marks.length > 0 || sign.pays.length > 0)(spotSign(key, hard));

/** The price tag of a room of Act 3 (mechanics/line/priced.ts) at the shoulder of whoever stands there, as its fight's sign has it: the kind that costs nothing there, or so much health. */
function PricesTag(props: SignOf & { readonly shade: Shade; readonly x: number; readonly y: number; readonly px: number }) {
  const key = trickOf(props.stop), tag = key === null ? undefined : spotSign(key, props.reads.hard)?.figure.priced, answers = useAsStop(props);
  if (tag === undefined) return null;
  return (
    <span aria-hidden="true" data-price-tag={tag.own} {...{ [TIP_SPARE]: "stops" }} {...answers.attrs} {...props.shade} style={{ position: "absolute", left: props.x, top: props.y, display: "inline-flex", pointerEvents: "none", ...answers.style }}>
      <Deed h={deedOf(props.px)}>
        <Glyph name={kindGlyph(tag.own)} size={props.px} />
        <Or h={props.px} />
        <Price comes={{ n: tag.costs, fatal: false }} h={Math.round(props.px * 1.3)} star={3} />
      </Deed>
    </span>
  );
}

/** What a boss does, as his place's sign has it before anybody is in his fight: its thing and the number that counts; beside it what the act's places have done to him already (`left`), and under it the share of her lost health that beating him gives back (`Reads.back`). `most`: the most of it to the left of its middle, where a wide one would lie on what stands there; `edge`: the room to the right of it, which it never leaves. */
function DoesTag(props: SignOf & { readonly left: readonly LeftAt[]; readonly px: number; readonly y: number; readonly most: number; readonly edge: number }) {
  const key = trickOf(props.stop), sign = key === null ? null : spotSign(key, props.reads.hard), answers = useAsStop(props);
  if (key === null || sign === null) return null;
  return (
    <span {...answers.attrs} data-does={key} style={{ ...tagAt(0, props.y, props.px), flexDirection: "column", alignItems: "center", gap: 4, ...answers.style, transform: `translateX(min(max(-50%, ${-props.most}px), calc(${props.edge}px - 100%)))` }}>
      <span style={{ display: "flex", gap: 4 }}>
        <Deed h={deedOf(props.px)}>
          <Glyph name={thingGlyph(sign.thing)} size={props.px} />
          {sign.figure.n}
        </Deed>
        {props.left.map((x) => <LeftDeed key={x.mark} left={x} px={props.px} />)}
      </span>
      {/* Under his own and not beside it: a wide one of his would push it onto the stop before him. */}
      {(props.reads.back ?? 0) > 0 && <span data-gives-back="" style={{ display: "inline-flex" }}><Deed h={deedOf(props.px)} rim={COSTS.hers}><Plaster h={props.px} />+{Math.round(props.reads.back! * 100)}%</Deed></span>}
    </span>
  );
}

/**
 * One stop: whoever stands there or what it is (stop-figure.tsx) on its base (paper-map.tsx `Base`), Scuff on her own where
 * she is. Open now, it is the control that goes there; ahead, a press marks it on the way she plans;
 * behind her, it is only looked at.
 */
function ZineStop(props: {
  readonly stop: Stop;
  readonly word: string;
  readonly glyph: GlyphName;
  readonly hard: boolean;
  /** How large a plain stop is on this page. */
  readonly plain: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly actionKey: ActionKey | undefined;
  /** Drawn as a way open now, though it takes no press while she rides. */
  readonly lit: boolean;
  /** She is off to it. */
  readonly bound: boolean;
  readonly here: boolean;
  /** She fell where she is (`ZineMapProps.fell`). */
  readonly fell: boolean;
  readonly planned: boolean;
  readonly plot: (id: string) => void;
  /** The next place on her road, whether or not she may go there on this page. */
  readonly near: boolean;
  /** She can still come to it: only such a stop can be marked. */
  readonly leads: boolean;
  /** The most room its figure takes. */
  readonly stands: ZineGeometry["figure"];
  readonly shade: Shade;
  readonly reads: Reads;
  /** On a phone, whether a tap has lifted it: `down`, the next one lifts it and says its words, and `up`, it's the press. */
  readonly finger: "up" | "down" | null;
  /** The room round it that is its own to press (`ZineGeometry.press`). */
  readonly press: number;
  /** The room beside it for its words (`besideStop`). */
  readonly beside: number;
  /** What it is to a debt: his mark hangs there, or he stands there himself. */
  readonly his: Stood | null;
  /** All that it is to her debts: the act's boss may have two beside him. */
  readonly all: readonly Stood[];
  /** The mark that hung there is going out, ms from now. */
  readonly out: { readonly god: Stood["god"]; readonly at: number } | null;
  /** What it would be to one more. */
  readonly would: Stood | null;
}) {
  const s = props.stop, store = useStore(), his = props.his?.is === "gate" ? null : props.his;
  const open = props.actionKey !== undefined;
  const ahead = !open && !props.lit && s.been === undefined && !props.here && props.leads, off = s.been === undefined && !open && !props.lit && !props.here && !props.leads;
  // The page of whoever the map says stands there, else its kind's: a click on a stop behind her opens it, and a held
  // stop's explanation carries the way there (a stop open now or ahead takes its own click).
  const { page, ...words } = useStopWords(s, props.word, props.reads, props.here, props.all), end = s.kind === LAST_STOP;
  // One open now goes there on a press, so a right click marks it (the owner, 2026-12-25).
  const marks = marking(props.planned, open ? () => props.plot(s.id) : null);
  const line = [props.here ? "Scuff is here." : "", words.line, ahead && !end ? (props.planned ? PLOT_LINE.marked : PLOT_LINE.mark) : marks.line].filter((x) => x !== "").join(" ");
  const lifts = props.finger === "down" && (open || ahead);
  const sign = s.been === undefined && !end && his?.is !== "him" ? stopSign(s, props.reads, props.finger === null ? null : props.beside) : undefined;
  const tip = marks.on(useTip({ title: words.title, line, ...marks.words, ...(props.finger !== null && open ? { goes: { label: "Go there", go: () => store.send({ kind: "act", key: props.actionKey! }) } } : {}), ...(sign === undefined ? {} : { extra: sign }) }, { page, ...(lifts ? { acts: false } : {}) }));
  const size = props.size;
  const hole = isHole(s) && s.been === undefined;
  const far = ahead && !props.near && !props.planned && !hole;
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
    background: "none",
    color: INK.onPaper,
    border: "none",
    boxShadow: "none",
    overflow: "visible",
    isolation: "isolate",
    ...(props.finger === "up" && (open || ahead) ? { transform: `scale(${LIFTED})`, filter: `drop-shadow(0 6px 6px rgba(${MAP.shade}, .6))` } : {}),
  };
  const rim = props.here ? (props.fell ? "hard" : "her") : props.lit ? "open" : s.been === "taken" ? "been" : props.hard || end ? "hard" : "plain";
  // A stop's words stand on none of the stops she chooses between, and on as little of those ahead as they can; what is behind
  // her they may cover. Regression (played by thumb, 2026-12-25): the rope's own words kept off every faded stop round it,
  // and opened 300 px away, over the undercity.
  const attrs: Record<string, string> = { ...props.shade, ...(props.lit || props.here ? { "data-tip-clear": "" } : s.been === undefined ? { [TIP_SPARE]: "stops" } : {}), [ATTR.stop]: s.id, [ATTR.stopKind]: s.kind, "data-stop-been": s.been ?? (props.lit ? "next" : "ahead"), ...(isBelow(s) ? { "data-below": "" } : {}), ...(far ? { "data-far": "" } : {}), ...(off ? { "data-off": "" } : {}), ...(props.bound ? { "data-bound": "" } : {}), ...(props.here ? { "aria-current": "location" } : {}), ...(props.finger === null ? {} : { "data-tip-through": "" }) };
  // A finger needs more than a small ring: all the room up to the next stop is this one's.
  const more = props.finger === null ? 0 : Math.max(0, (Math.min(props.press, PHONE.tap) - size) / 2);
  const face = (
    <>
      {s.been === "passed" ? <Worn size={size} stop={props.plain} /> : <Base rim={rim} hard={props.hard || end} size={size} stop={props.plain} {...(end ? AT_END : {})} />}
      {props.planned && <Planned size={size} stop={props.plain} {...(end ? AT_END : {})} />}
      {/* Pressed and pointed at on whoever stands there too, and not only at his feet (2026-12-23, of Brother Many). */}
      {props.finger === null && !hole && s.been === undefined && <span data-body="" style={{ position: "absolute", left: `calc(50% - ${size * 0.5}px)`, top: `calc(50% + ${size * FEET - props.stands.tall}px)`, width: size, height: props.stands.tall, pointerEvents: "auto" }} />}
      {his !== null && s.been === undefined && <HisRing size={size} stop={props.plain} />}
      {props.out !== null && s.been === undefined && <GoesOut {...props.out} size={size} stop={props.plain} px={markPx(props.plain, props.finger !== null)} style={{ left: `calc(50% - ${size * 0.72}px)`, top: `calc(50% + ${size * FEET - props.stands.tall * 0.98}px)` }} />}
      {props.would !== null && <Thorns size={size} stop={props.plain} {...(end ? AT_END : {})} />}
      <StopFace stop={s} glyph={props.glyph} here={props.here} size={size} stands={props.stands} word={props.word} drawn={s.case !== undefined} act={props.reads.act} his={his} />
      {his?.is === "mark" && !props.here && s.been === undefined && <MarkOver god={his.god} px={markPx(props.plain, props.finger !== null)} disc={props.finger !== null} style={props.finger === null ? { left: `calc(50% - ${size * 0.72}px)`, top: `calc(50% + ${size * FEET - props.stands.tall * 0.98}px)` } : { left: `calc(50% - ${size * 0.5 + 12}px)`, top: `calc(50% + ${size * 0.02}px)` }} />}
    </>
  );
  if (open)
    return (
      <ActionButton actionKey={props.actionKey!} tip={tip} control={`stop-${s.id}`} attrs={attrs} style={look}>
        {more > 0 && <span data-press-room="" style={{ position: "absolute", inset: -more - 3, borderRadius: "50%" }} />}
        {face}
        {(props.glyph === "fight" || props.glyph === "hard" || props.glyph === "boss") && <StopBarred size={size} />}
      </ActionButton>
    );
  if (ahead)
    return (
      <UiButton onClick={() => props.plot(s.id)} selected={props.planned} label={props.word} control={`plot-${s.id}`} tip={tip} attrs={attrs} style={look}>
        {more > 0 && <span data-press-room="" style={{ position: "absolute", inset: -more - 3, borderRadius: "50%" }} />}
        {face}
      </UiButton>
    );
  return (
    <div {...attrs} {...tip} role="img" aria-label={s.been === undefined || props.here ? props.word : words.title} style={look}>
      {/* The posts of his rope stand past the ring, and one goes for them (by thumb, 2026-12-25): they answered nothing. */}
      {!props.here && (s.been === "taken" || more > 0) && <span data-press-room="" style={s.been === "taken" ? { position: "absolute", inset: -Math.max(more + 3, size * POSTS) } : { position: "absolute", inset: -more - 3, borderRadius: "50%" }} />}
      {face}
    </div>
  );
}

/** How large the thing of a mark is on the map, 34 px of a page 1280 wide on a desk and 16 on a phone. */
const markPx = (plain: number, phone: boolean): number => (phone ? 16 : Math.round(Math.max(24, plain * 0.56)));

/** How far the posts of his rope stand past the ring they are on, in its size. */
const POSTS = 0.35;

/** How far under a stop's middle the feet of whoever stands there are, and a place's tag, in its size. */
const FEET = BASE.feet, TAG_IN = 0.52;

/** How tall Brother Many stands in the hole in the street, for as long as he is there to meet, in heights of the pocket. */
const MANY_IN_POCKET = 1.3;
/** How broad his robe is, in his own heights. */
const MANY_BROAD = 0.42;

type Round = { readonly x: number; readonly y: number; readonly r: number };
/** How tall somebody `broad` wide at a stop may stand with every ring over them left whole: a ring is what is pressed. */
function headroom(at: Round, broad: number, rings: readonly Round[]): number {
  const foot = at.y + 2 * at.r * FEET;
  return Math.min(...rings.filter((o) => o.y + o.r < at.y).map((o) => {
    const off = Math.max(0, Math.abs(o.x - at.x) - broad / 2);
    return off >= o.r ? Infinity : foot - o.y - Math.sqrt(o.r ** 2 - off ** 2) - 2;
  }));
}

/** What stands in a stop's ring: her, where she is; whoever or whatever `standsAt` says; else its kind's sign. */
function StopFace(props: { readonly stop: Stop; readonly word: string; readonly glyph: GlyphName; readonly here: boolean; readonly size: number; readonly stands: ZineGeometry["figure"]; readonly drawn: boolean; readonly act: number | undefined; readonly his: Stood | null }) {
  const { stop, size } = props, him = props.his?.is === "him" ? props.his.comer : null;
  // Whoever the act ends on stands here himself (`AtTheEnd`).
  if (!props.here && stop.kind === LAST_STOP && props.drawn) return null;
  const behind = !props.here && stop.been === "taken";
  if (behind && isBelow(stop)) return <NoWayBack size={size} />;
  const who = props.here ? { art: HER } : behind ? { art: ROPED } : isHole(stop) ? { art: cutOut("many") } : him !== null ? { art: cutOut(him.key) } : standsAt(stop, props.glyph, props.act);
  if (who === null) return <Glyph name={props.glyph} size={Math.round(size * 0.6)} title={props.word} />;
  // He himself is found at once: a quarter larger than anybody else.
  const k = him !== null && !props.here && !behind ? HIS_SIZE : 1, most = { tall: props.stands.tall * k, broad: props.stands.broad * k }, { tall } = props.stands;
  return (
    <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: `${50 + FEET * 100}%`, width: 0, height: 0, pointerEvents: "none" }}>
      <StopFigure who={who} most={most} />
      {/* Brother Many stands twice as high over his ring as anybody else, and is pressed and pointed at on his body too: all of him looked it, and only the ring at his feet answered (2026-12-23). */}
      {!props.here && isHole(stop) && stop.been !== "taken" && <span data-body="" style={{ position: "absolute", left: -tall * MANY_BROAD / 2, top: -tall, width: tall * MANY_BROAD, height: tall, pointerEvents: "auto" }} />}
    </span>
  );
}

/** The ring that stands on a place's own thing, struck through as its trick is done (skin/chalk.ts), as the map keeps it. */
function Struck(props: { readonly px: number }) {
  return (
    <svg aria-hidden="true" width={props.px} height={props.px} viewBox="-12 -12 24 24" style={{ display: "block", flex: "none", overflow: "visible" }}>
      <path d="M 1 -8.6 C 7 -8 9 -3 8.4 1 C 7.6 6.5 3 9 -1.5 8.4 C -7 7.6 -9 3 -8.4 -1.6 C -7.8 -6 -4 -9 3 -8.4 M -11 -8.6 L 11.4 9 M -10 9.4 L 10.8 -9.8" fill="none" stroke="var(--game-brass)" strokeWidth={2.6} strokeLinecap="round" />
    </svg>
  );
}

/** How large the pictures of a mark on a stop are. */
const LEFT_PX = (size: number): number => Math.round(Math.max(14, Math.min(22, size * 0.3)));
/** How high a sign of ink is, its pictures `px` large. */
const deedOf = (px: number): number => Math.round(px * 1.42);
/** A sign on the page, its middle at a point, its pictures so large. */
const tagAt = (x: number, y: number, px: number): CSSProperties => ({ position: "absolute", left: x, top: y - deedOf(px) / 2, transform: "translateX(-50%)", display: "flex", pointerEvents: "none" });

/** Whose small sign it is, with what its words are read with. */
type SignOf = { readonly stop: Stop; readonly word: string; readonly reads: Reads; /** She stands there. */ readonly here?: boolean };
/** On a sign, the stop it stands at. */
const SIGN_OF = "data-sign-of";
/**
 * A small sign answers as the stop it stands at, and a press on it is one on that stop. On a phone it lets a finger through.
 * Regression (played by somebody new, 2026-12-24): the Sergeant's sign answered with the Stash under it, and the one on the
 * Pay Wagon with nothing.
 */
function useAsStop({ stop: s, word, reads, here }: SignOf): { readonly attrs: Readonly<Record<string, unknown>>; readonly style: CSSProperties } {
  const { page, ...words } = useStopWords(s, word, reads, here === true), sign = s.been === undefined && s.kind !== LAST_STOP ? stopSign(s, reads, null) : undefined, phone = useForm() === "phone";
  const tip = useTip({ title: words.title, line: words.line, ...(sign === undefined ? {} : { extra: sign }) }, { focusable: false, page });
  const press = (e: MouseEvent<HTMLElement>): void => e.currentTarget.closest('[data-region="map"]')?.querySelector<HTMLElement>(`[${ATTR.stop}="${s.id}"]`)?.click();
  return phone ? { attrs: { [SIGN_OF]: s.id }, style: {} } : { attrs: { ...tip, onClick: press, [SIGN_OF]: s.id }, style: { pointerEvents: "auto", cursor: "pointer" } };
}

/** At a stop's foot: on a place whose own trick she has done the ring she struck, on one she may go to next the place's own thing; and what it paid, or would. */
function TrickTag(props: SignOf & { readonly shade: Shade; readonly trick: string; readonly came: boolean; readonly x: number; readonly y: number; readonly px: number }) {
  const answers = useAsStop(props), row = rowOf(props.trick), all = (row?.pays ?? []).filter((p) => payMark(p).glyphs.length > 0);
  // Ahead of her it is a glance: the place's thing, and one pay or two. Four of them are in the stop's words.
  // What is paid for each of something she had is another sum each time, and nobody has kept it: the ring says it was done.
  const pays = props.came ? all.filter((p) => p.pays !== "coin" || p.each === undefined) : all.length <= 2 ? all : [];
  return (
    <span aria-hidden="true" {...{ [TIP_SPARE]: "stops" }} {...answers.attrs} {...props.shade} data-trick-of={props.stop.id} data-trick={props.trick} {...(props.came ? { "data-came": "" } : {})} style={{ ...tagAt(props.x, props.y, props.px), ...answers.style }}>
      <Deed h={deedOf(props.px)} {...(props.came ? { rim: "var(--game-brass)" } : {})}>
        {props.came ? <Struck px={props.px} /> : <Glyph name={thingGlyph(row?.thing ?? "")} size={props.px} />}
        {pays.map((p, i) => (
          <PayMark key={i} pay={p} size={props.px} />
        ))}
      </Deed>
    </span>
  );
}

/** A mark on a stop (page.ts `ATTR.stopMark`): what a stop walked past left behind, or where it waits, with how many. */
function StopMark(props: { readonly stop: string; readonly mark: "left" | "waits"; readonly glyph: string; readonly n: number | null; readonly says: string; readonly x: number; readonly y: number; readonly size: number }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  const px = Math.round(Math.max(18, Math.min(26, props.size * 0.42)));
  return (
    <span
      {...tip}
      role="img"
      aria-label={props.says}
      {...{ [ATTR.stopMark]: props.mark, [ATTR.markOf]: props.stop }}
      {...(props.n === null ? {} : { [ATTR.markN]: String(props.n) })}
      style={{ position: "absolute", left: props.x + props.size * 0.3, top: props.y - props.size * 0.8, display: "inline-flex" }}
    >
      <Deed h={deedOf(px)}>
        <Glyph name={props.glyph} size={px} />
        {props.n !== null && <span>{props.n}</span>}
      </Deed>
    </span>
  );
}

/** A road closed (page.ts `ATTR.pathShut`): its word across the road's middle, what it means when pointed at. */
function ShutMark(props: { readonly from: string; readonly to: string; readonly mark: string; readonly says: string; readonly x: number; readonly y: number }) {
  const tip = useTip({ title: props.says, line: "" }, { focusable: false });
  return (
    <span {...tip} role="img" aria-label={props.says} {...{ [ATTR.pathShut]: `${props.from}>${props.to}` }} className="display" style={{ position: "absolute", left: props.x, top: props.y, transform: "translate(-50%, -50%)", display: "inline-flex" }}>
      <Deed h={26}>{props.mark}</Deed>
    </span>
  );
}

/** A stop taken off the page (page.ts `ATTR.stopLifted`): a square hole where it stood, never pressed. */
function LiftedStop(props: { readonly stop: Stop; readonly word: string; readonly x: number; readonly y: number; readonly size: number }) {
  const says = props.stop.lifted!.says;
  const tip = useTip({ title: props.word, line: says }, { focusable: false, page: usePageOf(props.stop, props.word) });
  const size = props.size * 0.8;
  return <div {...tip} role="img" aria-label={`${props.word}: ${says}`} {...{ [ATTR.stop]: props.stop.id, [ATTR.stopKind]: props.stop.kind, [ATTR.stopLifted]: "" }} style={{ position: "absolute", left: props.x - size / 2, top: props.y - size / 2, width: size, height: size, borderRadius: 3, background: INK.tag, border: `var(--stroke-hair) dashed ${INK.onPaper}` }} />;
}
