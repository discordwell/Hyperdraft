// The run layer on the slope's map (packages/shell/src/game.ts `Views.layer`; BRIEF 5.27, LN22): the act's map as the
// engine shows it (the observation's `run.map`, core run/map.ts `MapView`), the stops taken, and the stops open now,
// each by the legal action that goes there. The page draws it with the shell's RunMap (views.tsx), so every stop ahead
// is drawn with its kind's mark and word and every path is drawn (`screen.map-shows-ahead`), and a harder fight says
// its pay in its tooltip before it is chosen (`screen.harder-way`). Pelagic travels on a map alone, so the template's
// dig grid and its lead board's view ahead are gone.

import type { MapView } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { keyKinds } from "../../../packages/shell/src/ui/RunMap.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { game } from "../content/index.ts";
import { mapWithBehind } from "./behind.ts";
import type { GlyphName, Model, Shape, Stop, StopKind } from "./shape.tsx";
import { STOP_KINDS, pageObs } from "./shape.tsx";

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
    map: mapWithBehind(game, map, o),
  };
}

/** The mark each kind of stop draws (shape.tsx GLYPHS: `stop-<kind>`), one mark a kind wherever it shows (LN2088). */
export const stopGlyph = (kind: StopKind): GlyphName => `stop-${kind}`;

/** The marks of the map's kinds, by kind, for the shell's RunMap. */
export function mapGlyphs(): Readonly<Record<string, string>> {
  return Object.fromEntries(STOP_KINDS.map((k) => [k, stopGlyph(k)]));
}

/** The map's rows, the last fight's own among them: what its height is laid out by. */
export const mapRows = (map: MapFacts): number => Math.max(1, ...map.stops.map((s) => (s.row ?? 0) + 1));

/**
 * The key to the map's marks: each kind of stop by its mark and the map's own word for it ("Hard fight", "Boss"), in the
 * content's order of its kinds (the shell's `keyKinds`), in a column beside the map. It names marks, not things: each
 * stop still says its kind in its label and tooltip.
 */
export function MapKey(props: { readonly map: MapFacts }) {
  return (
    <div data-region="map-key" className="col" style={{ gap: 10, alignItems: "flex-start", padding: "10px 12px", borderRadius: "var(--radius)", background: "color-mix(in srgb, var(--ink) 72%, transparent)", color: "var(--paper)" }}>
      {keyKinds(props.map).map((k) => (
        <span key={k} className="row" style={{ gap: 8, alignItems: "center", flexWrap: "nowrap", whiteSpace: "nowrap", fontSize: "var(--fs-md)" }}>
          <Glyph name={isStopKind(k) ? stopGlyph(k) : k} size={22} />
          <span>{props.map.kinds[k] ?? k}</span>
        </span>
      ))}
    </div>
  );
}
