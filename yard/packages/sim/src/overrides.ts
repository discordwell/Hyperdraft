// Content and tuning overrides for one task, so a fork (bible part 1 section
// 9) is tested by changing a number: `--tuning draw=6`, `--tuning
// hunch.threshold=3`, `--tuning floor=null`, or any content path such as
// `--content cards.jab.base.effect.0.amount=7`. Values parse as JSON, so a
// bare word is a string only if JSON cannot read it.

import type { Game } from "@yard/core";

export type Override = { readonly path: readonly string[]; readonly value: unknown };

export type Overrides = {
  /** Paths inside `content.tuning`. */
  readonly tuning: readonly Override[];
  /** Paths inside `content`. */
  readonly content: readonly Override[];
  /** Relics held from the run's start (newRun's setup), so a relic can be measured in an act that gives its relics at random. */
  readonly relics?: readonly string[];
  /** Cards added to the starting deck, after the starter cards, so a card is in every run's deck, not only where it is offered. */
  readonly cards?: readonly string[];
};

export const NO_OVERRIDES: Overrides = { tuning: [], content: [] };

/** Parses `a.b.c=value`. */
export function parseOverride(text: string): Override {
  const eq = text.indexOf("=");
  if (eq <= 0) throw new Error(`override "${text}" is not path=value`);
  const path = text.slice(0, eq).split(".");
  const raw = text.slice(eq + 1);
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    value = raw;
  }
  return { path, value };
}

/** A copy of `obj` with `path` set to `value`, copying only the objects along the path. Fails on a path that does not exist, so a typo cannot pass silently. */
export function setPath(obj: unknown, path: readonly string[], value: unknown, whole = path): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path as [string, ...string[]];
  if (obj === null || typeof obj !== "object" || !(head in (obj as object))) throw new Error(`override path ${whole.join(".")} does not exist (at "${head}")`);
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[Number(head)] = setPath(copy[Number(head)], rest, value, whole);
    return copy;
  }
  const record = obj as Record<string, unknown>;
  return { ...record, [head]: setPath(record[head], rest, value, whole) };
}

/**
 * Core's probe knobs (core content.ts Tuning, tune-damage-census 2026-12-06): optional tuning fields that play the rules
 * as written when absent, so noir states none of them; an override may set one though its path is not in the content.
 */
export const PROBE_TUNING: ReadonlySet<string> = new Set(["exposedBps", "shakenBps", "exposedExtra", "shakenExtra"]);

/** The game with the overrides applied. Content stays immutable: only the copied path changes. */
export function applyOverrides(game: Game, o: Overrides): Game {
  if (o.tuning.length === 0 && o.content.length === 0) return game;
  let content: unknown = game.content;
  for (const t of o.tuning) {
    const c = content as Game["content"];
    if (t.path.length === 1 && PROBE_TUNING.has(t.path[0]!) && !(t.path[0]! in c.tuning)) {
      if (typeof t.value !== "number" || !Number.isInteger(t.value) || t.value < 0) throw new Error(`tuning ${t.path[0]} needs a whole number of 0 or more, got ${JSON.stringify(t.value)}`);
      content = { ...c, tuning: { ...c.tuning, [t.path[0]!]: t.value } };
    } else content = setPath(content, ["tuning", ...t.path], t.value);
  }
  for (const c of o.content) content = setPath(content, c.path, c.value);
  return { ...game, content: content as Game["content"] };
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

export function describeOverrides(o: Overrides): string {
  const parts = [
    ...o.tuning.map((t) => `tuning.${t.path.join(".")}=${JSON.stringify(t.value)}`),
    ...o.content.map((c) => `${c.path.join(".")}=${JSON.stringify(c.value)}`),
    ...(o.relics ?? []).map((r) => `relic=${r}`),
    ...(o.cards ?? []).map((c) => `card=${c}`),
  ];
  return parts.length === 0 ? "defaults" : parts.join(" ");
}
