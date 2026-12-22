import type { Observation } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { ActionKey, Legal, RunLayer } from "../../../packages/shell/src/game.ts";
import { BarItem } from "../../../packages/shell/src/ui/RunBar.tsx";
import { game } from "../content/index.ts";
import { behindCount, mapWithBehind } from "./behind.ts";
import type { Model, Shape } from "./engine.tsx";

export function BehindItem(props: { readonly o: Observation | null }) {
  const n = behindCount(game, props.o);
  if (n === null) return null;
  const last = props.o?.run.map?.kinds[LAST_STOP] ?? "last fight";
  return <BarItem glyph="left" n={n} valueOf="left-behind" label={`Left behind ${n}`} tip={{ title: `${n} left behind`, line: `Walked past on the way. They wait at the ${last}.` }} />;
}

/** The road, for the page's facts: the act's chart. */
export function layerOf(m: Model): RunLayer<null> {
  const o = m.shown ?? m.obs;
  const map = o?.run.map;
  return { passed: [], open: [], ...(map === undefined ? {} : { map: mapWithBehind(game, map, o ?? null) }) };
}

export function stopsOpen(legal: readonly Legal<Shape>[]): Readonly<Record<string, ActionKey>> {
  return Object.fromEntries(legal.flatMap((l) => (l.action.t === "travel" ? [[l.action.stop, l.key] as const] : [])));
}
