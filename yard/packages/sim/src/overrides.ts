// Content and tuning overrides for one task, so a fork (bible part 1 section
// 9) is tested by changing a number: `--tuning draw=6`, `--tuning
// hunch.threshold=3`, `--tuning floor=null`, or any content path such as
// `--content cards.jab.base.effect.0.amount=7`. The helpers live in core
// (variant.ts, BUILD.md V1), so every package that loads a game under a
// variant applies them the same way; the weight helpers below are the sim's.

import type { Overrides } from "@yard/core";
import { parseOverride, setPath } from "@yard/core";

export type { Override, Overrides } from "@yard/core";
export { NO_OVERRIDES, PROBE_TUNING, applyOverrides, describeOverrides, parseOverride, setPath } from "@yard/core";

/**
 * `--tuning` values as the sim commands read them (cli.ts parseFlags): a bare name picks a named tuning (core
 * tunings.ts; the last one given wins), `path=value` sets one of content.tuning's numbers.
 */
export function tuningFlags(values: readonly string[]): Pick<Overrides, "named" | "tuning"> {
  const named = values.filter((v) => !v.includes("=")).at(-1);
  return { ...(named === undefined ? {} : { named }), tuning: values.filter((v) => v.includes("=")).map(parseOverride) };
}

/** A copy of a weight table with dotted paths ("enemyStatus.grit") set to numbers. Fails on a path that does not exist. */
export function withNumbers<T>(base: T, numbers: Readonly<Record<string, number>> | undefined): T {
  if (numbers === undefined) return base;
  let out: unknown = base;
  for (const [path, value] of Object.entries(numbers)) {
    if (!Number.isFinite(value)) throw new Error(`weight ${path} needs a number, got ${value}`);
    out = setPath(out, path.split("."), value);
  }
  return out as T;
}

/** Parses `name=number` for a weight override. */
export function parseNumber(text: string): [string, number] {
  const o = parseOverride(text);
  if (typeof o.value !== "number") throw new Error(`weight override "${text}" is not name=number`);
  return [o.path.join("."), o.value];
}
