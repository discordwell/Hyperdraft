// What the wiki reads: the noir Game through content-noir's public index, and
// every executable example. Other authors add content while the wiki is built,
// so nothing here names a card, relic or enemy: tables are read whole, and
// examples are found among the index's exports by shape, so a new exported
// example (or an exported list of them) shows up without a wiki change.

import type { Game } from "@yard/core";
import { withNamedTuning } from "@yard/core";
import * as noirIndex from "@yard/content-noir";
import type { AnyExample } from "./examples.ts";
import { wikiExamples } from "./examples/index.ts";

/** An encounter example or a run example (`kind: "run"`), told apart later by `isRunExample`. */
function isExample(x: unknown): x is AnyExample {
  if (typeof x !== "object" || x === null) return false;
  const e = x as Partial<AnyExample>;
  return typeof e.id === "string" && Array.isArray(e.teaches) && typeof e.setup === "object" && Array.isArray(e.script);
}

/** Every example exported by content-noir's index, singly or in arrays, in export order, without repeats. */
export function contentExamples(index: Record<string, unknown>): AnyExample[] {
  const out: AnyExample[] = [];
  const seen = new Set<string>();
  const add = (e: AnyExample) => {
    if (seen.has(e.id)) return;
    seen.add(e.id);
    out.push(e);
  };
  for (const value of Object.values(index)) {
    if (isExample(value)) add(value);
    else if (Array.isArray(value)) for (const v of value) if (isExample(v)) add(v);
  }
  return out;
}

export type Source = {
  readonly game: Game;
  /** Content's examples first, then the wiki's own. Ids are unique. */
  readonly examples: readonly AnyExample[];
};

/** The game (under `tuning`, one of its named tunings, when given) and every example. */
export function loadSource(tuning?: string): Source {
  const fromContent = contentExamples(noirIndex as unknown as Record<string, unknown>);
  const ids = new Set(fromContent.map((e) => e.id));
  const examples = [...fromContent, ...wikiExamples.filter((e) => !ids.has(e.id))];
  return { game: tuning === undefined ? noirIndex.noir : withNamedTuning(noirIndex.noir, tuning), examples };
}
