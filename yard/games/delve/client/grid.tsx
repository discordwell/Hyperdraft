// The run layer between fights (packages/shell/src/game.ts `Views.run`, `Views.layer`): the act's map, drawn by the
// shell's `RunMap` from the run's own map (core run/map.ts `MapView`, content/map.ts). Each act is a layer dug down from
// the house: a row is a band of depth, a stop a cell beside the tunnels, and the boss waits at the bottom (LN46, the
// owner: "make it visually obvious, kind of, what you're doing"). Every stop's kind is shown ahead, with what it pays in
// its tooltip, so a route through the act can be planned (LN22, LN46, BRIEF 5.27); the stops open now are the page's
// controls, one a legal `travel`. The harder way is marked "Harder" with the keepsake it pays, and a plain fight
// with its ore, each hung under its stop (LN117, LN118; 2026-12-23).
//
// A1 r2 (2026-12-12, LN162): the run is travelled on the map and the lead board is gone, so the grid of leads dug a row
// a day went with it. How the page looks is G2's; this draws the map with the shell's parts, over the voxel run's
// section (`RUN_ART`), and says true things.
//
// G2 (the pages unit, 2026-12-12): the map is drawn downward from the house (`downward`), where Wren stands is her
// picture and no word, the shell's key stands on a ledge of the act's rock, and a page that is no map (the rest) draws
// the ways on from it as controls of their own (`WaysOn`).

import type { CSSProperties, ReactNode } from "react";
import { Fragment } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP, UNKNOWN_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer, Size } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { RunMap, StopHead, mapLayout, type StopWho } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { game } from "../content/index.ts";
import { PLACES, TIER_NAMES } from "../mechanics/types.ts";
import { look } from "./art.tsx";
import { metalInk } from "./bar.tsx";
import { RUN } from "./skin.tsx";
import type { AtBoss, AtNext, GlyphName, MapHeads, Model, Place, Shape } from "./shape.tsx";
import { RUN_ART } from "./shape.tsx";
import { FoeHead, WaitMark } from "./waits.tsx";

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
 * Each kind of stop drawn by a glyph of the game's, by what the chassis does there: a fight, a harder fight, a rest, an
 * event (A4 r3), the trader's gold; the act's boss its own.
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
    if (does.does === "fence") return [k, "gold"];
    return [k, "on"];
  });
  return { ...Object.fromEntries(of), [LAST_STOP]: "boss", [UNKNOWN_STOP]: "unread" };
}

/** The kinds of the map that are a harder fight (the elite's tier): their stops are marked "Harder" with the keepsake they pay. */
export const HARDER_KINDS: ReadonlySet<string> = new Set(Object.entries(game.content.map?.kinds ?? {}).flatMap(([k, d]) => (d.does.does === "fight" && d.does.tier === "elite" ? [k] : [])));

/** The word a harder way wears under its stop (packet section 8: "Harder", with what it pays beside it). */
export const HARDER = "Harder";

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

// ---- where the shell's map stands a stop ---------------------------------------------------------------------------

/** The height of the shell's key under the map (RunMap `keyHeight`): one line on a wide map, two on a narrow one. */
export const mapKeyHeight = (w: number): number => (w >= 640 ? 40 : 72);

/**
 * The act's map as `ActMap` hands it to the shell's `RunMap`: each stop's row counted from the act's last, so the first
 * row stands at the top under the house and the boss at the foot (G2, 2026-12-12; content/map.ts: "each act a layer of
 * six rows down from the house"). RunMap stands a map's first row at its foot and its last at its top, a climb
 * (`mapLayout`: y = 1 - row / rows), and on the section the act's map read as a climb up out of the ground to the boss
 * standing over the house. RunMap reads a stop's row for its layout alone; the map the run layer declares
 * (`layerOf`) keeps the engine's rows. Until RunMap lays a map out downward itself (ask G2-map-down).
 */
export function downward(map: MapFacts): MapFacts {
  const last = Math.max(0, ...map.stops.map((s) => s.row ?? 0));
  return { ...map, stops: map.stops.map((s) => (s.row === undefined ? s : { ...s, row: last - s.row })) };
}

/**
 * Where the shell's `RunMap` stands each stop of `map`, drawn downward (`downward`), in a box of `w` by `h`: its centre
 * and its size, the same sums as RunMap's own (its key's strip under the map, the stop's size by its rows and its widest
 * row, the padding round them). A mark of this game's hangs under a stop by it; test/run-page.test.tsx holds each to the
 * stop RunMap draws, so a change of the shell's sums fails there (ask A1-map-marks: the shell's map takes a game's marks
 * on a stop).
 */
export function stopCentres(map: MapFacts, w: number, h: number): { readonly size: number; readonly at: ReadonlyMap<string, { readonly x: number; readonly y: number }> } {
  const at = mapLayout(downward(map));
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row)) + 1;
  const widest = Math.max(1, ...[...at.values()].map((p) => [...at.values()].filter((q) => q.row === p.row).length));
  const mapH = h - mapKeyHeight(w);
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

/** The heads the shell's map draws in its stops, from who waits there. */
export const mapWho = (heads: MapHeads | undefined): Readonly<Record<string, StopWho>> => Object.fromEntries(Object.entries(heads ?? {}).map(([id, { foe, name }]) => [id, { name, head: (size) => <FoeHead foe={foe} h={size} /> }]));

/** A stop's tooltip: who waits there where the map shows him (`who`), its kind's word and what is there, and of a plain fight ahead the ore it pays beyond what is dug. */
export function wayWords(stop: MapFacts["stops"][number], word: string, who?: string): { readonly title: string; readonly line: string } {
  const title = stop.says === undefined || stop.says === "" ? word : `${word}: ${stop.says}`;
  if (who !== undefined) return { title: who, line: `${title}.` };
  if (!payMarked(stop)) return { title, line: stop.name ?? "" };
  return { title, line: `Win it for ${stopPays(stop).map((p) => p.says).join(" and ")} on top of what you dig.` };
}

/** The tag of a harder fight: the word the map marks its way with. */
export const HarderTag = () => (
  <Tag ring="var(--hot)" attrs={{ "data-harder": "" }}>
    {HARDER}
  </Tag>
);

/** The tag of the ore a plain fight pays: its glyph in its metal's ink and a number. */
export const OreTag = (props: { readonly pay: StopPay }) => (
  <Tag glyph="ore" ring="var(--hot)" metal={props.pay.metal} attrs={{ "data-pay": String(props.pay.n) }}>
    {`+${props.pay.n}`}
  </Tag>
);

/** What a stop ahead pays, each a tag: "Harder" and its keepsake, or a plain fight's ore. */
function PayTags(props: { readonly stop: MapFacts["stops"][number] }) {
  const { stop } = props;
  return (
    <>
      {HARDER_KINDS.has(stop.kind) && <HarderTag />}
      {/* A space before each, so the way's words read "Harder +1", never "Harder+1" (a reader of its text joins them). */}
      {HARDER_KINDS.has(stop.kind) && stop.pays?.relic === true && (
        <>
          {" "}
          <Tag glyph="relic" ring="var(--hot)" attrs={{ "data-pay-keepsake": "" }}>
            +1
          </Tag>
        </>
      )}
      {stopPays(stop).map((p) => (
        <Fragment key={p.says}>
          {" "}
          <OreTag pay={p} />
        </Fragment>
      ))}
    </>
  );
}

/**
 * The most a stop's mark stands in height: one line of tags (a Tag's small words or its 14 px glyph, its padding and
 * its ring). Regression (G2 r1 p1, looker-screen 1): "Harder" stood over its "+3" in a column, two lines, and at 1024 by
 * 768 and 1280 by 720 the "+3" ran 3.6 to 3.8 px into the stop of the row below, so on the run page the rest under a
 * harder fight read as the stop that paid the ore. Side by side, the mark is one line, which the gap between two rows
 * holds at every size of the grid (test/run-page.test.tsx).
 */
export const MARK_H = 22;

/** Where a mark's top stands under its stop's centre, for a stop drawn at `size`. */
export const markTop = (y: number, size: number): number => y + size * 0.56 - 2;

/** What a stop pays, side by side under it; its sentence a tooltip, as the stop's own says it. */
function PayMark(props: { readonly stop: MapFacts["stops"][number]; readonly word: string; readonly who: string | undefined; readonly x: number; readonly y: number; readonly size: number }) {
  const tip = useTip(wayWords(props.stop, props.word, props.who), { focusable: false });
  return (
    <span
      {...tip}
      data-pays-of={props.stop.id}
      style={{ position: "absolute", left: props.x, top: markTop(props.y, props.size), height: MARK_H, transform: "translateX(-50%)", display: "flex", flexDirection: "row", alignItems: "center", gap: 3, whiteSpace: "nowrap", zIndex: 1 }}
    >
      <PayTags stop={props.stop} />
    </span>
  );
}

// ---- the ways on from a page that is no map ------------------------------------------------------------------------

/** The size of a way on drawn off the map (`WaysOn`): a stop's largest on RunMap, open. */
export const WAY = 60;

/** One way on: its stop's glyph in the open stop's hot ink, its kind's word and what is there in its tooltip, and what it pays under it. */
function WayOn(props: { readonly stop: MapFacts["stops"][number]; readonly word: string; readonly k: ActionKey; readonly glyph: GlyphName; readonly who: StopWho | undefined }) {
  const s = props.stop;
  const marked = payMarked(s);
  const tip = useTip(wayWords(s, props.word, props.who?.name));
  return (
    <span className="col" style={{ alignItems: "center", gap: 6, width: WAY + 40 }}>
      <ActionButton
        actionKey={props.k}
        tip={tip}
        control={`way-${s.id}`}
        attrs={{ "data-way": s.id, "data-way-kind": s.kind, ...(marked ? { "data-pays-of": s.id } : {}) }}
        style={{ width: WAY, height: WAY, minWidth: 0, minHeight: 0, padding: 0, borderRadius: "50%", display: "grid", placeItems: "center", background: "var(--hot)", color: "var(--on-hot)", border: "2px solid var(--line)" }}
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
export function WaysOn(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly heads: MapHeads | undefined }) {
  const glyphs = mapGlyphs();
  const who = mapWho(props.heads);
  const ways = props.map.stops.filter((s) => props.open[s.id] !== undefined).sort((a, b) => (a.col ?? 0) - (b.col ?? 0));
  return (
    <div data-region="ways-on" className="row" style={{ gap: 20, justifyContent: "center", alignItems: "flex-start", flexWrap: "nowrap" }}>
      {ways.map((s) => (
        <WayOn key={s.id} stop={s} word={props.map.kinds[s.kind] ?? s.kind} k={props.open[s.id]!} glyph={glyphs[s.kind] ?? "on"} who={who[s.id]} />
      ))}
    </div>
  );
}

/** The map marks Wren with the fight's own idle model. */
export const HERE_ART = "hero";

/**
 * Where Wren stands, drawn as her own figure beside the stop and never as a word (G2, 2026-12-12; L60: the screen shows
 * where she is, so her name there was a label of what it showed, and the shell drew it in the focus ink over the
 * section's sky, 1:1 against it at 1440 by 900, screen.text-contrast). Left of the stop where there is room, as RunMap
 * put her name; her name and what the mark means are its tooltip.
 */
function HereMark(props: { readonly hero: string; readonly x: number; readonly y: number; readonly size: number }) {
  const tip = useTip({ title: props.hero, line: `${props.hero} is here.` }, { focusable: false });
  const h = Math.round(props.size * 1.6);
  const w = Math.round(h * 0.6);
  const left = props.x - props.size / 2 - 6 - w >= 0 ? props.x - props.size / 2 - 6 - w : props.x + props.size / 2 + 6;
  return (
    <span {...tip} role="img" aria-label={`${props.hero} is here`} data-here-mark="" style={{ position: "absolute", left, top: props.y - h / 2, width: w, height: h, zIndex: 1 }}>
      <Art artKey={HERE_ART} w={w} h={h} fit="contain" />
    </span>
  );
}

/**
 * The act's map, the shell's `RunMap`, at `w` by `h`: every stop and path, the stops open now the page's controls, and
 * what each fight still ahead pays under its stop, a keepsake by "Harder" or a plain fight's ore. `open` empty: the map is looked at, nothing taken.
 *
 * G2 (2026-12-12): the shell's key of the kinds under the map stands on a ledge of the act's shut rock, so its words read
 * on any part of the section (screen.text-contrast: "Trader" at 2.07:1 and "Hard fight" at 2.26:1 on the section's sky
 * at 1024 by 768); where Wren stands is her picture (`HereMark`). The key itself is the shell's (ask G2-map-key).
 */
export function ActMap(props: { readonly map: MapFacts; readonly open: Readonly<Record<string, ActionKey>>; readonly w: number; readonly h: number; readonly hero?: string; readonly ledge?: string; readonly backdrop?: string; readonly atBoss?: AtBoss | undefined; readonly atNext?: AtNext | undefined; readonly heads?: MapHeads | undefined; readonly style?: CSSProperties }) {
  const { map, w, h } = props;
  const centres = stopCentres(map, w, h);
  const here = map.at === null ? undefined : centres.at.get(map.at);
  const keyH = mapKeyHeight(w);
  const last = map.stops.find((s) => s.kind === LAST_STOP);
  const foot = last === undefined ? undefined : centres.at.get(last.id);
  return (
    <div data-region="act-map" style={{ position: "relative", width: w, height: h, flex: "none", color: "var(--paper)", ...props.style }}>
      <div aria-hidden="true" data-map-ledge="" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: keyH, background: props.ledge ?? RUN.shut[1], border: "var(--stroke) solid var(--ink)", borderRadius: 8, boxSizing: "border-box" }} />
      <RunMap map={downward(map)} open={props.open} w={w} h={h} glyphs={mapGlyphs()} who={mapWho(props.heads)} here="" {...(props.backdrop === undefined ? {} : { backdrop: props.backdrop })} />
      {here !== undefined && <HereMark hero={props.hero ?? "Wren"} x={here.x} y={here.y} size={centres.size} />}
      {/* Who waits with the boss stands at his right hand, Wren's own mark at a stop's left. */}
      {props.atBoss !== undefined && foot !== undefined && <WaitMark comes at={props.atBoss} h={Math.round(centres.size * 0.95)} style={{ position: "absolute", left: foot.x + centres.size * 0.62 + 8, top: foot.y - centres.size * 0.5, zIndex: 1 }} />}
      {props.atNext?.stops.map((id) => {
        const c = centres.at.get(id);
        return c === undefined ? null : <WaitMark comes key={id} at={props.atNext!} h={Math.round(centres.size * 0.8)} style={{ position: "absolute", left: c.x + centres.size * 0.62 + 4, top: c.y - centres.size * 0.42, zIndex: 1 }} />;
      })}
      {paysAhead(map).map((s) => {
        const c = centres.at.get(s.id);
        if (c === undefined) return null;
        const size = props.open[s.id] === undefined ? centres.size : centres.size * 1.12;
        return <PayMark key={s.id} stop={s} word={map.kinds[s.kind] ?? s.kind} who={props.heads?.[s.id]?.name} x={c.x} y={c.y} size={size} />;
      })}
    </div>
  );
}

// ---- the section the map is drawn over -------------------------------------------------------------------------------

/** Keep the original cover coordinates. The 288 × 162 shaft projection
 * has the same centre line, surface and foot as the authored section. */
export const SECTION = { plate: { w: 1672, h: 941 }, shaft: 845, face: { y: 410, h: 432 }, foot: 856 } as const;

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

/** The art key of an act's own place, its fight's plate (art.tsx `PLATE`): the King's Stair's caves, the Old Country's hall. */
export const placeArt = (act: number): string => look.backdrop(placeOfAct(act));

/**
 * The run page's place: in Act 1 the voxel run's section (`RUN_ART`), the meadow dug down from the house, covering
 * `room`; below the meadow the act's own place, its plate (`placeArt`), until the art run builds a section for each act.
 * Regression (G2 r1 p1, looker-rules 4; B5.27-run-page): below the meadow the section's sky, turf and house were covered
 * by a flat band of the act's rock over Act 1's own stair, windows and blocks, so the King's Stair and the Old Country
 * read as Act 1 with the sky painted over. The picture is a backdrop, never a control.
 */
export function RunSection(props: { readonly act: number; readonly room: Size; readonly clear: number }) {
  const fit = sectionFit(props.room, props.clear);
  const p = fit.plate;
  return (
    <div data-region="section" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: props.room.w, height: props.room.h, overflow: "hidden" }}>
      {props.act > 1 ? (
        <Art artKey={placeArt(props.act)} w={props.room.w} h={props.room.h} fit="cover" style={{ position: "absolute", inset: 0 }} />
      ) : (
        <Art artKey={RUN_ART} w={p.w} h={p.h} fit="fill" style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h }} />
      )}
    </div>
  );
}
