// The run layer on the slope's map (packages/shell/src/game.ts `Views.layer`; BRIEF 5.27, LN22): the act's map as the
// engine shows it (the observation's `run.map`, core run/map.ts `MapView`), the stops taken, and the stops open now,
// each by the legal action that goes there. The page draws it (map.tsx) under the shell's RunMap, so every stop ahead
// is drawn as what lives there with its kind's word and every path is drawn (`screen.map-shows-ahead`), and a harder fight says
// its pay in its tooltip before it is chosen (`screen.harder-way`). Pelagic travels on a map alone, so the template's
// dig grid and its lead board's view ahead are gone.

import type { MapView } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { HUNTER_SPECS } from "../content/foes.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { FIGHTS, LAST_ACT, STOP, hunterOf } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { UNKNOWNS } from "../wiki/unknowns.ts";
import { mapWithBehind } from "./behind.ts";
import type { GlyphName, Model, PgObs, Shape, Stop, StopKind } from "./shape.tsx";
import { STOP_KINDS, THING, pageObs } from "./shape.tsx";

const KINDS: ReadonlySet<string> = new Set(STOP_KINDS);
const isStopKind = (k: string): k is StopKind => KINDS.has(k);

/** A stop of the map as the run layer's place (`Shape.place`), or null for a kind the client does not know. */
export function stopOf(s: MapView["stops"][number]): Stop | null {
  return isStopKind(s.kind) ? { id: s.id, kind: s.kind, row: s.row, col: s.col } : null;
}

/** The map's stops open now, each by the legal action that goes there (the pack's `travel:<stop>`). */
export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "pack" && l.action.action.t === "travel" ? [[l.action.action.stop, l.key] as const] : [])));
}

/**
 * The run layer's state (game.ts `Views.layer`): the stops taken, in the order of their rows; the stops open now, each by
 * its legal action; and the act's map as the engine shows it, with what a route left behind said on its stops (behind.ts;
 * nothing while the content's map has no `passed`). Read on the run page and on a page with the map's drawer open.
 */
export function layerOf(m: Pick<Model, "obs" | "shown" | "legal">): RunLayer<Stop> {
  const o = pageObs(m);
  const map = o?.run.map;
  if (o === null || map === undefined) return { passed: [], open: [] };
  const open = stopsOpen(m.legal);
  const taken = map.stops.filter((s) => s.been === "taken").sort((a, b) => a.row - b.row);
  return {
    passed: taken.flatMap((s) => stopOf(s) ?? []),
    open: map.stops.flatMap((s) => {
      const key = open[s.id];
      const place = stopOf(s);
      return key === undefined || place === null ? [] : [{ key, place }];
    }),
    map: mapWithBehind(game, withUnknowns(withWhale(withCarmine(map, o.foot)), o.unknownsMet), o),
  };
}

/** Who waits at the last act's foot is known from the start, and only how he will fight is new: pointed at from the act's first step, he says it (the lead's brief, 2026-12-24). */
function withCarmine(map: MapView, foot: string): MapView {
  const hunt = FIGHTS.find((f) => f.key === foot);
  const spec = hunt?.act === LAST_ACT ? HUNTER_SPECS[hunt.key] : undefined;
  return spec?.own === undefined ? map : { ...map, stops: map.stops.map((s) => (s.kind === LAST_STOP ? { ...s, name: spec.name, says: spec.own!.says.replace(/\.$/, "") } : s)) };
}

/** Pointed at, the place by the whale says what its word in the key says, not "a keepsake" (the lead's brief, 2026-12-28: "Three things that fell out of the whale. Take one."). */
const withWhale = (map: MapView): MapView => ({ ...map, stops: map.stops.map((s) => (s.kind === STOP.whale ? { ...s, says: "" } : s)) });

/** An Unknown she has come to has its name from then on; one ahead is hidden. */
const withUnknowns = (map: MapView, met: PgObs["unknownsMet"]): MapView => ({
  ...map,
  stops: map.stops.map((s) => {
    const unknown = UNKNOWNS.find((u) => u.id === met[s.id]);
    return unknown === undefined ? s : { ...s, name: unknown.name };
  }),
});

/** The page in RULES of who she met at a stop, by the name it has on the map. */
function pageOf(kind: string, name: string, act: number): string | undefined {
  if (kind === STOP.unknown) return UNKNOWNS.filter((u) => u.name === name).map((u) => THING.rule(u.id))[0];
  return FIGHTS.filter((f) => f.act === act && f.tier !== "boss" && game.content.cases[fightId(f.key)]?.name === name).map((f) => THING.foe(idOf(hunterOf(f.key))))[0];
}

/** Who each stop with a name is, and the page that name leads to. The boss has none: he waits ahead, and his page waits till he is met. */
export const whoAt = (map: MapFacts, act: number): Readonly<Record<string, { readonly name: string; readonly page?: string }>> =>
  Object.fromEntries(map.stops.flatMap(({ id, kind, name }) => {
    if (name === undefined || (kind !== LAST_STOP && !isStopKind(kind))) return [];
    const page = pageOf(kind, name, act);
    return [[id, { name, ...(page === undefined ? {} : { page }) }]];
  }));

/** The mark each kind of stop draws (shape.tsx GLYPHS: `stop-<kind>`), one mark a kind wherever it shows (LN2088). */
export const stopGlyph = (kind: StopKind): GlyphName => `stop-${kind}`;

/** The marks of the map's kinds, by kind, for the shell's RunMap. */
export function mapGlyphs(): Readonly<Record<string, string>> {
  return Object.fromEntries(STOP_KINDS.map((k) => [k, stopGlyph(k)]));
}

/** The map's rows, the last fight's own among them: what its height is laid out by. */
export const mapRows = (map: MapFacts): number => Math.max(1, ...map.stops.map((s) => (s.row ?? 0) + 1));
