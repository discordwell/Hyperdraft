// The run layer between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`): the act's map, drawn by the
// shell's `RunMap` from the run's own map (core run/map.ts `MapView`, content/map.ts). Each act is a layer dug down from
// the house: a row is a band of depth, a stop a cell beside the tunnels, and the boss waits at the bottom (LN46, the
// owner: "make it visually obvious, kind of, what you're doing"). Every stop's kind is shown ahead, with what it pays in
// its tooltip, so a route through the act can be planned (LN22, LN46, BRIEF 5.27); the stops open now are the page's
// controls, one a legal `travel`. A harder fight, whose sign is its own, wears the keepsake it pays, and a plain fight
// its ore, each hung under its stop (LN117, LN118; 2026-12-23).
//
// A1 r2 (2026-12-12, LN162): the run is travelled on the map and the lead board is gone, so the grid of leads dug a row
// a day went with it. 2026-12-23 (the coordinator, after the last page: "the same hill, one page earlier"): the map is the
// act's own rock cut open (hillmap.tsx), and the shell's `RunMap` lays its signs over it. A page that is no map (the rest)
// draws the ways on from it as controls of their own (`WaysOn`).

import type { CSSProperties, ReactNode } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { MapDrawn, StopWho } from "../../../packages/shell/src/ui/RunMap.tsx";
import { RunMap, StopHead, stopLine, stopSays, useCourse, useStopPage } from "../../../packages/shell/src/ui/RunMap.tsx";
import { usePointedStop, waysBy } from "../../../packages/shell/src/ui/map-ways.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { stopPage } from "../../../packages/shell/src/wiki/pages.ts";
import { game } from "../content/index.ts";
import { PLACES, TIER_NAMES } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import type { AtBoss, AtNext, DelveObs, GlyphName, MapHeads, Model, Place, Shape, WalkEvent } from "./shape.tsx";
import { mapWho, whoSaid } from "./heads.tsx";
import type { Rock } from "./hillmap.tsx";
import { edgeOf } from "./answers.ts";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { frameCell, usePixels } from "./card.tsx";
import { FLAG_SAYS, HereSpot, HillFlags, HillWays, outOf, reachOf, roomStates, signLook, useHillCell } from "./hillmap.tsx";
import { WaitMark, WaitMarks } from "./waits.tsx";
import { Arrives, StandsIn } from "./walk.tsx";
import { enamel } from "./enamel.ts";

/** The act's place: the Long Meadow, the King's Stair, the King's Country (content/fights.ts `PLACE_NAMES`). */
export const placeOfAct = (act: number): Place => PLACES[Math.min(PLACES.length, Math.max(1, act)) - 1]!;

// ---- the run layer's state ---------------------------------------------------------------------------------------

/** The run's map as the presented page's observation holds it, or null off a run on a map. */
const mapOf = (o: Observation | null): NonNullable<Observation["run"]["map"]> | null => o?.run.map ?? null;

/**
 * The run layer's state (game.ts `Views.layer`): the act's map as the engine shows it (core `MapView`, a superset of the
 * shell's `MapFacts`). A run on a map passes no places and opens none of its own: the map's stops and the page's
 * `travel` actions are the layer (`stopsOpen`). The map is the presented page's own, so it stays drawn while a step
 * taken on it plays.
 */
export function layerOf(m: Model): RunLayer<string> {
  const map = mapOf((m.shown ?? m.obs)?.inner ?? null);
  return map === null ? { passed: [], open: [] } : { passed: [], open: [], map };
}

/** Whether there is a map to open over a page: over every page of a run, and not over the lesson's boards, which belong to none. */
export const mapStands = (o: DelveObs | null): boolean => o?.ahead !== undefined || mapOf(o?.inner ?? null) !== null;

/** The ways on from where she stands, by their stops: what is lit on the map where no way is taken from it (map-over.tsx). */
export function waysAhead(map: MapFacts): Readonly<Record<string, true>> {
  const from = (id: string): boolean => (map.at === null ? !map.paths.some(([, to]) => to === id) : map.paths.some(([a, to]) => a === map.at && to === id));
  return Object.fromEntries((map.next ?? map.stops.map((s) => s.id).filter(from)).map((id) => [id, true]));
}

/** The map's stops open now, each by the legal action that goes there (a `travel`). */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [[l.action.action.stop, l.key] as const] : [])));
}

/**
 * Each kind of stop drawn by a glyph of the game's, by what the chassis does there: a fight, a harder fight, a rest, an
 * event (A4 r3), a stall; the act's boss its own.
 */
export function mapGlyphs(): Readonly<Record<string, GlyphName>> {
  const kinds = game.content.map?.kinds ?? {};
  const of = Object.entries(kinds).map(([k, d]): readonly [string, GlyphName] => {
    const does = d.does;
    if (does.does === "fight") return [k, does.tier === "elite" ? "elite" : "fight"];
    // A rest is the climb back up to the house's bunk (content/map.ts `bunk`; screens.json, Rest site: "Rest is the
    // house's bunk ... None is a place in the ground"), so the map draws it as the house. Regression (G2 r2, looker-rules
    // 6): it was a heart down in the rock, and nothing on the map said the rest is a climb back home.
    if (does.does === "rest" || does.does === "either") return [k, "house"];
    if (does.does === "prize") return [k, "card"];
    if (does.does === "event") return [k, "event"];
    if (does.does === "fence") return [k, "stall"];
    return [k, "on"];
  });
  return { ...Object.fromEntries(of), [LAST_STOP]: "boss", [UNKNOWN_STOP]: "unread" };
}

/** The kinds of the map that are a harder fight (the elite's tier): their stops wear the keepsake they pay. */
export const HARDER_KINDS: ReadonlySet<string> = new Set(Object.entries(game.content.map?.kinds ?? {}).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === "elite" ? [k] : [])));

/** What a plain fight's stop pays beyond what is dug there, as it hangs under the stop: the ore's count, metal and words. */
export type StopPay = { readonly n: number; readonly metal: number | undefined; readonly says: string };

/**
 * The ore a stop pays, from the map's own words for it (core `MapStopView.modules`, the course's `Mechanic.pays`, which
 * its close pays: LN118), its metal read off those words ("3 bluesilver ore").
 */
export function stopPays(stop: MapFacts["stops"][number]): readonly StopPay[] {
  return (stop.modules ?? []).flatMap((p) => {
    if (p.what !== "ore") return [];
    const name = p.words.replace(/^\d+ /, "").replace(/ ore$/, "");
    const metal = (TIER_NAMES as readonly string[]).indexOf(name);
    return [{ n: p.n, metal: metal < 0 ? undefined : metal, says: p.words }];
  });
}

/** Whether a stop is one of two ways that pay each its own thing: a harder fight's keepsake, or a plain fight's ore. */
const payMarked = (stop: MapFacts["stops"][number]): boolean => stop.been === undefined && (HARDER_KINDS.has(stop.kind) || stopPays(stop).length > 0);

/** The stops of the map that wear what they pay: every harder fight and every plain one still ahead (not taken or walked past). */
export const paysAhead = (map: MapFacts): MapFacts["stops"] => map.stops.filter(payMarked);

/** A tag hung from a stop: a word, or a pay's glyph and its word; `big` where the page has the room. */
export function Tag(props: { readonly big?: boolean; readonly glyph?: GlyphName; readonly ring: string; readonly children: ReactNode; readonly attrs?: Readonly<Record<string, string>>; readonly metal?: number | undefined }) {
  // Ore's glyph takes its metal's ink, as her belt's does (T7 r11 fixer, 2026-12-11, looker-first-timer F4).
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span className="small" {...props.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: props.big ? "2px 7px" : "1px 5px", ...(props.big ? { fontSize: 15.5 } : {}), ...enamel("iron"), whiteSpace: "nowrap", lineHeight: 1.2, ...fill }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={props.big ? 18 : 14} />}
      {props.children}
    </span>
  );
}

/**
 * A stop's tooltip. As asked (2026-12-23): "the title is the kind of stop, one line under it the pay." Who waits there, where
 * the map shows him (`who`), goes before what the room pays; a stop behind her says what it was. Regression (played by finger
 * on a phone, 2026-12-23): the kind and all it says were the title, nine lines of capitals over the stops beside it.
 * `fought`: its fight is not won, so it isn't "Done." (the coordinator, 2026-12-24); it says who is there, as a fight with a name does.
 */
export function wayWords(stop: MapFacts["stops"][number], word: string, who?: string, fought = false): { readonly title: string; readonly line: string } {
  if (stop.been !== undefined) return { title: word, line: stopLine(fought && who !== undefined ? { name: who, ...stop } : stop) };
  const says = stopSays(stop);
  return { title: word, line: [who, says === "" ? undefined : `${says[0]!.toUpperCase()}${says.slice(1)}`].flatMap((x) => (x === undefined ? [] : [`${x.replace(/\.$/, "")}.`])).join(" ") };
}

/** The page a stop leads to: his who waits there, else what the shell finds for the stop, by the name the map gives it or by its kind. */
export function useWayPage(stop: MapFacts["stops"][number], word: string, who: StopWho | undefined): string | null {
  const page = useStopPage(stop, word);
  return who?.page ?? page;
}

/** The act's map as the shell's `RunMap` is told it: each stop's one line (`wayWords`) in the place of its title's own words. */
const mapSaid = (map: MapFacts, heads: MapHeads | undefined): MapFacts => ({ ...map, stops: map.stops.map((s) => ({ ...s, says: "", name: wayWords(s, map.kinds[s.kind] ?? s.kind, whoSaid(heads?.[s.id])).line })) });

/** The tag of the ore a plain fight pays: its glyph in its metal's ink and a number. */
export const OreTag = (props: { readonly pay: StopPay; readonly big?: boolean }) => (
  <Tag big={props.big ?? false} glyph="ore" ring="var(--hot)" metal={props.pay.metal} attrs={{ "data-pay": String(props.pay.n) }}>
    {`+${props.pay.n}`}
  </Tag>
);

/**
 * What a stop ahead pays, each a tag: a harder fight's keepsake, or a plain fight's ore. As asked (2026-12-23), no word
 * "Harder" beside the keepsake: the sign and the foe in the room say it.
 */
function PayTags(props: { readonly stop: MapFacts["stops"][number]; readonly big?: boolean }) {
  const { stop, big = false } = props;
  return (
    <>
      {HARDER_KINDS.has(stop.kind) && stop.pays?.relic === true && (
        <Tag big={big} glyph="relic" ring="var(--hot)" attrs={{ "data-pay-keepsake": "" }}>
          +1
        </Tag>
      )}
      {stopPays(stop).map((p) => (
        <OreTag key={p.says} pay={p} big={big} />
      ))}
    </>
  );
}

/**
 * The most a stop's mark stands in height: one line of tags (a Tag's small words or its 14 px glyph, its padding and
 * its ring). Regression (G2 r1 p1, looker-screen 1): "Harder" stood over its "+3" in a column, two lines, and at 1024 by
 * 768 and 1280 by 720 the "+3" ran 3.6 to 3.8 px into the stop of the row below, so on the run page the rest under a
 * harder fight read as the stop that paid the ore. Side by side, the mark is one line, which the gap between two rows
 * holds at every size of the grid. On a map whose signs are large it is a step larger, to be read
 * at 1728 by 934 (2026-12-23, as asked).
 */
export const markH = (signs: number): number => (signs >= 56 ? 28 : 22);

/** Where a mark's top stands under its stop's centre, for a stop drawn at `size`. */
export const markTop = (y: number, size: number): number => y + size * 0.56 - 2;

/** What a stop pays, side by side under its sign; its sentence a tooltip, as the stop's own says it. */
export function PayMark(props: { readonly stop: MapFacts["stops"][number]; readonly word: string; readonly who: string | undefined; readonly waits: StopWho | undefined; readonly x: number; readonly y: number; readonly size: number; readonly high: number; readonly faint: boolean }) {
  const tip = useTip(wayWords(props.stop, props.word, props.who), { focusable: false, page: useWayPage(props.stop, props.word, props.waits) });
  return (
    <span
      {...tip}
      data-pays-of={props.stop.id}
      style={{ position: "absolute", left: props.x, top: markTop(props.y, props.size), height: props.high, transform: "translateX(-50%)", display: "flex", flexDirection: "row", alignItems: "center", gap: 3, whiteSpace: "nowrap", zIndex: 1, ...(props.faint ? { opacity: 0.45 } : {}) }}
    >
      <PayTags stop={props.stop} big={props.high > 22} />
    </span>
  );
}

// ---- the ways on from a page that is no map ------------------------------------------------------------------------

/** The size of a way on drawn off the map (`WaysOn`): a stop's largest on RunMap, open. */
export const WAY = 60;

/** One way on: its stop's glyph in the open stop's doorway, its kind's word and what is there in its tooltip, and what it pays under it. */
function WayOn(props: { readonly stop: MapFacts["stops"][number]; readonly word: string; readonly k: ActionKey; readonly glyph: GlyphName; readonly who: StopWho | undefined }) {
  const s = props.stop;
  const marked = payMarked(s), cell = frameCell(usePixels(), useForm() === "phone");
  const tip = useTip(wayWords(s, props.word, props.who?.name), { page: useWayPage(s, props.word, props.who) });
  return (
    <span className="col" style={{ alignItems: "center", gap: 6, width: WAY + 40 }}>
      <ActionButton
        actionKey={props.k}
        tip={tip}
        control={`way-${s.id}`}
        attrs={{ "data-way": s.id, "data-way-kind": s.kind, ...(marked ? { "data-pays-of": s.id } : {}) }}
        style={{ width: WAY, height: WAY, minWidth: 0, minHeight: 0, padding: 0, display: "grid", placeItems: "center", color: "var(--paper)", ...signLook("next", WAY, cell) }}
      >
        {props.who === undefined ? <Glyph name={props.glyph} size={Math.round(WAY * 0.54)} title={props.word} /> : <StopHead who={props.who} glyph={props.glyph} label={`${props.who.name}, ${props.word}`} size={WAY - 4} />}
      </ActionButton>
      {marked && (
        <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <PayTags stop={s} />
        </span>
      )}
    </span>
  );
}

/**
 * The stops open now drawn off the map, each a way on (G2, 2026-12-12: the rest is drawn as the house's bunk, views.tsx
 * `Rest`): the shell declares the act's map on the run page alone (packages/shell/src/hooks/hooks.ts), so a page of
 * another kind that drew the map's stops drew a map its game declared on no page (screen.map-shows-ahead,
 * `screen.map-undeclared` on the rest at every size). Each is its legal `travel`, drawn as the map draws a stop open now;
 * the map itself is the run page's, one step on.
 */
export function WaysOn(props: { readonly map: MapFacts; readonly place: Place; readonly open: Readonly<Record<string, ActionKey>>; readonly heads: MapHeads | undefined }) {
  const glyphs = mapGlyphs();
  const who = mapWho(props.heads);
  const ways = props.map.stops.filter((s) => props.open[s.id] !== undefined).sort((a, b) => (a.col ?? 0) - (b.col ?? 0));
  return (
    <div data-region="ways-on" className="row" style={{ ...edgeOf(props.place), gap: 20, justifyContent: "center", alignItems: "flex-start", flexWrap: "nowrap" }}>
      {ways.map((s) => (
        <WayOn key={s.id} stop={s} word={props.map.kinds[s.kind] ?? s.kind} k={props.open[s.id]!} glyph={glyphs[s.kind] ?? "on"} who={who[s.id]} />
      ))}
    </div>
  );
}

/**
 * The act's map over the rock its picture has cut open (hillmap.tsx): the shell's `RunMap` with the stops' signs where
 * `places` lays them, the stops open now its controls, and what each fight still ahead pays under its sign, a keepsake or a
 * plain fight's ore. Every sign says what it is when it is pointed at, so there is no key to the kinds, and the rock shows the
 * ways by it then (`HillWays`), as it does the way she plans.
 */
export function ActMap(props: { readonly rock: Rock<ActionKey>; readonly hero?: string; readonly atBoss?: AtBoss | undefined; readonly atNext?: AtNext | undefined; readonly walk?: WalkEvent | null }) {
  const { map, open, places, heads, act, room: { w, h } } = props.rock, { signs, rooms, size, beside } = places, cell = useHillCell(h, "desk");
  const [over, points] = usePointedStop(), by = over === null ? null : waysBy(map, over), [course] = useCourse(map);
  const goes = props.walk == null ? undefined : signs.get(props.walk.to);
  const here = map.at === null ? undefined : rooms.get(map.at), states = roomStates(map, open), who = mapWho(heads);
  const drawn: MapDrawn = {
    page: ({ id, kind }) => who[id]?.page ?? stopPage(map.stops.find((s) => s.id === id)!, map.kinds[kind] ?? kind),
    at: (id) => signs.get(id) ?? { x: 0, y: 0 },
    size,
    glyph: 0.68,
    reach: reachOf(map, open, heads, places),
    says: FLAG_SAYS,
    look: (s) => {
      const state = states.get(s.id)!, room = rooms.get(s.id)!;
      return { ...signLook(state, size, cell, outOf(map, by, s.id)), ...(state === "dug" ? { left: room.x, top: room.y, width: room.w, height: room.h } : {}) };
    },
  };
  return (
    <div data-region="act-map" {...points} style={{ ...edgeOf(placeOfAct(act)), position: "absolute", left: 0, top: 0, width: w, height: h, color: "var(--paper)" }}>
      <HillWays rock={props.rock} cell={cell} by={by} course={course} />
      <RunMap map={mapSaid(map, heads)} open={open} w={w} h={h} glyphs={mapGlyphs()} here="" legend={false} direction="down" drawn={drawn} inks={{ course: "transparent" }} />
      <HillFlags rock={props.rock} cell={cell} course={course} />
      {here !== undefined && <HereSpot hero={props.hero ?? "Wren"} room={here} />}
      {here !== undefined && <StandsIn at={here} />}
      {goes !== undefined && <Arrives at={goes} size={size * 1.12} />}
      {/* Who waits with the boss stands at his right hand, on the floor of his hall. */}
      {props.atBoss !== undefined && <WaitMark comes at={props.atBoss} h={Math.round(Math.min(beside.h, size * 1.2))} style={{ position: "absolute", left: beside.x, bottom: h - beside.y - beside.h, zIndex: 1 }} />}
      {/* Those who only stand with him if no fight lies between, behind the one who waits there. */}
      {props.atNext?.boss !== undefined && <WaitMarks comes who={props.atNext.boss} h={Math.round(Math.min(beside.h, size))} style={{ position: "absolute", left: beside.x + (props.atBoss === undefined ? 0 : size * 1.4), bottom: h - beside.y - beside.h, zIndex: 1 }} />}
      {props.atNext?.stops.map((id) => {
        const c = signs.get(id);
        return c === undefined ? null : <WaitMarks comes key={id} who={props.atNext!.who} h={Math.round(size * 0.8)} style={{ position: "absolute", left: c.x + size * 0.62 + 4, top: c.y - size * 0.42, zIndex: 1 }} />;
      })}
      {paysAhead(map).map((s) => {
        const c = signs.get(s.id);
        if (c === undefined) return null;
        return <PayMark key={s.id} stop={s} word={map.kinds[s.kind] ?? s.kind} who={whoSaid(heads?.[s.id])} waits={who[s.id]} x={c.x} y={c.y} size={open[s.id] === undefined ? size : size * 1.12} high={markH(size)} faint={states.get(s.id) === "passed" || outOf(map, by, s.id)} />;
      })}
    </div>
  );
}
