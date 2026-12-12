// The run layer between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`): the act's map, drawn by the
// shell's `RunMap` from the run's own map (core run/map.ts `MapView`, content/map.ts). Each act is a layer dug down from
// the house: a row is a band of depth, a stop a cell beside the tunnels, and the boss waits at the bottom (LN46, the
// owner: "make it visually obvious, kind of, what you're doing"). Every stop's kind is shown ahead, with what it pays in
// its tooltip, so a route through the act can be planned (LN22, LN46, BRIEF 5.27); the stops open now are the page's
// controls, one a legal `travel`. The harder way is marked "Harder" with the ore it pays beyond a plain fight, hung
// under its stop (LN117, LN118).
//
// A1 r2 (2026-12-12, LN162): the run is travelled on the map and the lead board is gone, so the grid of leads dug a row
// a day went with it. How the page looks is G2's; this draws the map with the shell's parts, over the voxel run's
// section (`RUN_ART`), and says true things.

import type { CSSProperties, ReactNode } from "react";
import { Fragment } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer, Size } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RunMap, mapLayout } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { PLACES, TIER_NAMES } from "../mechanics/types.ts";
import { metalInk } from "./bar.tsx";
import { RUN } from "./skin.tsx";
import type { GlyphName, Model, Place, Shape } from "./shape.tsx";
import { RUN_ART } from "./shape.tsx";

/** The act's place: the Long Meadow, the King's Stair, the Old Country (content/fights.ts `PLACE_NAMES`). */
export const placeOfAct = (act: number): Place => PLACES[Math.min(PLACES.length, Math.max(1, act)) - 1]!;

// ---- the run layer's state ---------------------------------------------------------------------------------------

/** The run's map as the presented page's observation holds it, or null off a run on a map. */
export const mapOf = (o: Observation | null): NonNullable<Observation["run"]["map"]> | null => o?.run.map ?? null;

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

/** The map's stops open now, each by the legal action that goes there (a `travel`). */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [[l.action.action.stop, l.key] as const] : [])));
}

/**
 * Each kind of stop drawn by a glyph of the game's, by what the chassis does there: a fight, a harder fight, a rest, the
 * bench's card, the trader's gold; the act's boss its own.
 */
export function mapGlyphs(): Readonly<Record<string, GlyphName>> {
  const kinds = game.content.map?.kinds ?? {};
  const of = Object.entries(kinds).map(([k, d]): readonly [string, GlyphName] => {
    const does = d.does;
    if (does.does === "fight") return [k, does.tier === "elite" ? "elite" : "fight"];
    if (does.does === "rest") return [k, "health"];
    if (does.does === "prize") return [k, "card"];
    if (does.does === "fence") return [k, "gold"];
    return [k, "on"];
  });
  return { ...Object.fromEntries(of), [LAST_STOP]: "boss", [UNKNOWN_STOP]: "unread" };
}

/** The kinds of the map that are a harder fight (the elite's tier): their stops are marked "Harder" with their pay. */
const HARDER_KINDS: ReadonlySet<string> = new Set(Object.entries(game.content.map?.kinds ?? {}).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === "elite" ? [k] : [])));

/** The word a harder way wears under its stop (packet section 8: "Harder", with what it pays beside it). */
export const HARDER = "Harder";

/** What a harder stop pays beyond a plain fight, as it hangs under the stop: the ore's count, metal and words. */
export type StopPay = { readonly n: number; readonly metal: number | undefined; readonly says: string };

/**
 * The ore a harder stop pays, from the map's own words for it (core `MapStopView.modules`, the course's `Mechanic.pays`,
 * which its close pays: LN118), its metal read off those words ("3 bluesilver ore").
 */
export function stopPays(stop: MapFacts["stops"][number]): readonly StopPay[] {
  const modules = (stop as { readonly modules?: readonly { readonly what: string; readonly n: number; readonly words: string }[] }).modules ?? [];
  return modules.flatMap((p) => {
    if (p.what !== "ore") return [];
    const name = p.words.replace(/^\d+ /, "").replace(/ ore$/, "");
    const metal = (TIER_NAMES as readonly string[]).indexOf(name);
    return [{ n: p.n, metal: metal < 0 ? undefined : metal, says: p.words }];
  });
}

/** The stops of the map that are the harder way and still ahead (not taken or walked past). */
export const harderAhead = (map: MapFacts): MapFacts["stops"] => map.stops.filter((s) => HARDER_KINDS.has(s.kind) && s.been === undefined);

// ---- where the shell's map stands a stop ---------------------------------------------------------------------------

/**
 * Where the shell's `RunMap` stands each stop in a box of `w` by `h`: its centre and its size, the same sums as RunMap's
 * own (its key's strip under the map, the stop's size by its rows and its widest row, the padding round them). A mark of
 * this game's hangs under a stop by it; test/run-page.test.tsx holds each to the stop RunMap draws, so a change of the
 * shell's sums fails there (ask A1-map-marks: the shell's map takes a game's marks on a stop).
 */
export function stopCentres(map: MapFacts, w: number, h: number): { readonly size: number; readonly at: ReadonlyMap<string, { readonly x: number; readonly y: number }> } {
  const at = mapLayout(map);
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row)) + 1;
  const widest = Math.max(1, ...[...at.values()].map((p) => [...at.values()].filter((q) => q.row === p.row).length));
  const keyH = w >= 640 ? 40 : 72;
  const mapH = h - keyH;
  const size = Math.max(44, Math.min(60, (mapH / rows) * 0.62, (w / (widest + 1)) * 0.6));
  const pad = size * 0.75;
  const out = new Map<string, { x: number; y: number }>();
  for (const [id, p] of at) out.set(id, { x: pad + p.x * (w - 2 * pad), y: pad + p.y * (mapH - 2 * pad) });
  return { size, at: out };
}

/** A tag hung from a stop: a word, or a pay's glyph and its word. */
export function Tag(props: { readonly glyph?: GlyphName; readonly ring: string; readonly children: ReactNode; readonly attrs?: Readonly<Record<string, string>>; readonly metal?: number | undefined }) {
  // Ore's glyph takes its metal's ink, as the bar's does (T7 r11 fixer, 2026-12-11, looker-first-timer F4).
  const ink = props.metal === undefined ? undefined : metalInk(props.metal);
  const fill = ink === undefined ? {} : ({ "--ore-fill": ink, "--ore-vein": "var(--game-ink-paper)" } as CSSProperties);
  return (
    <span className="small" {...props.attrs} style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "1px 5px", background: "var(--paper)", color: "var(--on-paper)", border: `var(--stroke-hair) solid ${props.ring}`, borderRadius: 4, whiteSpace: "nowrap", lineHeight: 1.2, ...fill }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={14} />}
      {props.children}
    </span>
  );
}

/** "Harder" and what the harder way pays, hung under its stop; its sentence a tooltip, as the stop's own says it. */
function HarderMark(props: { readonly stop: MapFacts["stops"][number]; readonly word: string; readonly x: number; readonly y: number; readonly size: number }) {
  const pays = stopPays(props.stop);
  const tip = useTip({ title: `${props.word}: ${props.stop.says ?? ""}`, line: pays.length === 0 ? "A harder fight." : `A harder fight. Win it for ${pays.map((p) => p.says).join(" and ")} on top of what you dig.` }, { focusable: false });
  return (
    <span
      {...tip}
      data-harder-of={props.stop.id}
      style={{ position: "absolute", left: props.x, top: props.y + props.size * 0.56 - 2, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 2, zIndex: 1 }}
    >
      <Tag ring="var(--hot)" attrs={{ "data-harder": "" }}>
        {HARDER}
      </Tag>
      {/* A space before each, so the way's words read "Harder +3", never "Harder+3" (a reader of its text joins them). */}
      {pays.map((p) => (
        <Fragment key={p.says}>
          {" "}
          <Tag glyph="ore" ring="var(--hot)" metal={p.metal} attrs={{ "data-pay": String(p.n) }}>
            {`+${p.n}`}
          </Tag>
        </Fragment>
      ))}
    </span>
  );
}

/**
 * The act's map, the shell's `RunMap`, at `w` by `h`: every stop and path, the stops open now the page's controls, and
 * "Harder" with its ore under each harder stop still ahead. `open` empty: the map is looked at, nothing taken.
 */
export function ActMap(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly w: number; readonly h: number; readonly backdrop?: string; readonly style?: CSSProperties }) {
  const { map, w, h } = props;
  const centres = stopCentres(map, w, h);
  return (
    <div data-region="act-map" style={{ position: "relative", width: w, height: h, flex: "none", ...props.style }}>
      <RunMap map={map} open={props.open} w={w} h={h} glyphs={mapGlyphs()} here="Wren" {...(props.backdrop === undefined ? {} : { backdrop: props.backdrop })} />
      {harderAhead(map).map((s) => {
        const c = centres.at.get(s.id);
        if (c === undefined) return null;
        const size = props.open[s.id] === undefined ? centres.size : centres.size * 1.12;
        return <HarderMark key={s.id} stop={s} word={map.kinds[s.kind] ?? s.kind} x={c.x} y={c.y} size={size} />;
      })}
    </div>
  );
}

// ---- the section the map is drawn over -------------------------------------------------------------------------------

/**
 * The voxel run section's own layout, in its pixels (`bg.run.section`, 1672 by 941, built by the style stage's
 * compose/world.py; read off the final by the pages unit, 2026-12-11): the shaft's middle, under the hole in the turf by
 * the door; the cut face under the turf; the slab's foot under the shaft, over the pale sky it floats in; and the turf's
 * lowest row at the section's right (454 at x 1300 to 1360; 397 at its left), which a cover over the meadow reaches.
 */
export const SECTION = { plate: { w: 1672, h: 941 }, shaft: 845, face: { y: 410, h: 432 }, foot: 856, turfFoot: 456 } as const;

/** The section covering a room, as the stage covers a fight with its plate, its slab's foot on the room's foot. */
export type SectionFit = { readonly k: number; readonly plate: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } };

/** The section covering `room`, the shaft as near the middle of what `clear` leaves at the right (the forge's) as the cover allows. */
export function sectionFit(room: Size, clear = 0): SectionFit {
  const { plate, shaft, foot } = SECTION;
  const k = Math.max(room.w / plate.w, room.h / foot);
  const pw = Math.round(plate.w * k);
  const ph = Math.round(plate.h * k);
  const x = Math.round(Math.min(0, Math.max(room.w - pw, (room.w - clear) / 2 - shaft * k)));
  const y = Math.round(room.h - foot * k);
  return { k, plate: { x, y, w: pw, h: ph } };
}

/** How far down the cover over the meadow's section reaches: to the turf's foot (`SECTION.turfFoot`). */
export const coverHeight = (fit: SectionFit): number => Math.max(0, Math.ceil(fit.plate.y + SECTION.turfFoot * fit.k));

/** The rock over an act's layer below the meadow: the section's own band for that depth, shut (skin.tsx `RUN`). */
export const coverOf = (act: number): string => RUN.shut[Math.min(RUN.shut.length - 1, Math.max(0, act - 1))]!;

/**
 * The run page's place: the voxel run's section (`RUN_ART`) covering `room`; below the meadow its sky, turf and house
 * are covered by the act's own rock, a stand-in until the art run builds a section for each act (T7 r9 p1 fixer,
 * 2026-12-11, looker-screen 9). The section's picture is a backdrop, never a control.
 */
export function RunSection(props: { readonly act: number; readonly room: Size; readonly clear: number }) {
  const fit = sectionFit(props.room, props.clear);
  const p = fit.plate;
  return (
    <div data-region="section" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.room.w, height: props.room.h, overflow: "hidden" }}>
      <Art artKey={RUN_ART} w={p.w} h={p.h} fit="fill" style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h }} />
      {props.act > 1 && <div data-section-cover={props.act} style={{ position: "absolute", left: 0, right: 0, top: 0, height: coverHeight(fit), background: coverOf(props.act) }} />}
    </div>
  );
}
