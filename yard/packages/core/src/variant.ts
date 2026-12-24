// Variants (docs/yard/harness/DESIGN.md 5.6, BUILD.md V1): a variant is a file of overrides by content path in the
// game's `variants/` folder, read into the same structure as a named tuning (tunings.ts). The first game's named
// tunings are its variants: loose and extra loose (BRIEF 5.11). The engine, the sim, the text game and the browser load
// a game under one by name, and a run, a save and a run log name it.
//
// The override helpers a tool puts on top of a variant (`--tuning draw=6`, `--content cards.jab.base.effect.0.amount=7`)
// live here too, so every package that loads a game applies them the same way; `@yard/sim` re-exports them.

import type { Game } from "./rules.ts";
import type { NamedTuning, TuningName, TuningValue } from "./tunings.ts";
import { setContentPath, withNamedTuning } from "./tunings.ts";

// ---------------------------------------------------------------------------
// The variant file

/**
 * A variant as its file holds it: the one word the player sees (`title`), one sentence of what it is for, and the
 * content paths it sets. Its name is its file's (`variants/extra-loose.ts` is "extra-loose"); a file that states a
 * name too must state that one.
 */
export type VariantFile = {
  readonly name?: string;
  readonly title: string;
  readonly about: string;
  /** For measuring alone (`NamedTuning.measure`). */
  readonly measure?: true;
  readonly sets: Readonly<Record<string, TuningValue>>;
};

/** Lower-case words of letters and digits joined by single hyphens ("extra-loose"). */
export function isVariantName(name: string): boolean {
  return name.split("-").every((w) => w.length > 0 && [...w].every((c) => (c >= "a" && c <= "z") || (c >= "0" && c <= "9")));
}

export function isTuningValue(v: unknown): v is TuningValue {
  if (typeof v === "number") return Number.isFinite(v);
  if (typeof v === "string" || typeof v === "boolean") return true;
  return Array.isArray(v) && v.every((x) => (typeof x === "number" && Number.isFinite(x)) || typeof x === "string");
}

/** Why `data` is not a variant file named `name`, one line each; empty when it is one. */
export function variantFileFaults(name: string, data: unknown): string[] {
  const out: string[] = [];
  if (!isVariantName(name)) out.push(`the name "${name}" is not lower-case words joined by hyphens`);
  if (typeof data !== "object" || data === null || Array.isArray(data)) return [...out, "a variant file holds an object"];
  const d = data as Record<string, unknown>;
  if (typeof d["title"] !== "string" || d["title"].trim() === "") out.push("its title is missing");
  if (typeof d["about"] !== "string" || d["about"].trim() === "") out.push("its about sentence is missing");
  const sets = d["sets"];
  if (typeof sets !== "object" || sets === null || Array.isArray(sets)) out.push("its sets are not an object of path: value");
  else for (const [path, v] of Object.entries(sets)) if (!isTuningValue(v)) out.push(`${path}: ${JSON.stringify(v)} is not a number, a word, a yes-or-no or a list of numbers or words`);
  if (d["name"] !== undefined && d["name"] !== name) out.push(`it names itself ${JSON.stringify(d["name"])}, not its file's name "${name}"`);
  if (d["measure"] !== undefined && d["measure"] !== true) out.push(`its measure is ${JSON.stringify(d["measure"])}, and is true or left out`);
  for (const k of Object.keys(d)) if (!["name", "title", "about", "sets", "measure"].includes(k)) out.push(`it has a field "${k}" a variant file does not take`);
  return out;
}

/** A variant file read into a named tuning. Fails on any of variantFileFaults. */
export function readVariant(name: TuningName, data: unknown): NamedTuning {
  const faults = variantFileFaults(name, data);
  if (faults.length > 0) throw new Error(`variant ${name}: ${faults.join("; ")}`);
  const d = data as VariantFile;
  return { name, title: d.title, about: d.about, sets: d.sets, ...(d.measure === true ? { measure: true as const } : {}) };
}

// ---------------------------------------------------------------------------
// Overrides a tool puts on top of a variant

export type Override = { readonly path: readonly string[]; readonly value: unknown };

export type Overrides = {
  /** The game's variant to play (`--variant extra-loose`, or `--tuning extra-loose`), applied before the paths below. */
  readonly named?: string;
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

/** Parses `a.b.c=value`. Values parse as JSON, so a bare word is a string only if JSON cannot read it. */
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
export const setPath: (obj: unknown, path: readonly string[], value: unknown) => unknown = setContentPath;

/**
 * Core's probe knobs (content.ts Tuning, tune-damage-census 2026-12-06): optional tuning fields that play the rules as
 * written when absent, so noir states none of them; an override may set one though its path is not in the content.
 */
export const PROBE_TUNING: ReadonlySet<string> = new Set(["exposedBps", "shakenBps", "exposedExtra", "shakenExtra", "runWorth"]);

/** Of the probe knobs, those that take any number of 0 or more (a share), not only a whole one: the players' run price. */
const SHARE_TUNING: ReadonlySet<string> = new Set(["runWorth"]);

/** The game with the overrides applied: its variant first, then the paths. Content stays immutable: only the copied path changes. */
export function applyOverrides(base: Game, o: Overrides): Game {
  const game = o.named === undefined ? base : withNamedTuning(base, o.named);
  if (o.tuning.length === 0 && o.content.length === 0) return game;
  let content: unknown = game.content;
  for (const t of o.tuning) {
    const c = content as Game["content"];
    if (t.path.length === 1 && PROBE_TUNING.has(t.path[0]!) && !(t.path[0]! in c.tuning)) {
      const share = SHARE_TUNING.has(t.path[0]!);
      if (typeof t.value !== "number" || !Number.isFinite(t.value) || (!share && !Number.isInteger(t.value)) || t.value < 0)
        throw new Error(`tuning ${t.path[0]} needs a ${share ? "number" : "whole number"} of 0 or more, got ${JSON.stringify(t.value)}`);
      content = { ...c, tuning: { ...c.tuning, [t.path[0]!]: t.value } };
    } else content = setPath(content, ["tuning", ...t.path], t.value);
  }
  for (const c of o.content) content = setPath(content, c.path, c.value);
  return { ...game, content: content as Game["content"] };
}

export function describeOverrides(o: Overrides): string {
  const parts = [
    ...(o.named === undefined ? [] : [`tuning=${o.named}`]),
    ...o.tuning.map((t) => `tuning.${t.path.join(".")}=${JSON.stringify(t.value)}`),
    ...o.content.map((c) => `${c.path.join(".")}=${JSON.stringify(c.value)}`),
    ...(o.relics ?? []).map((r) => `relic=${r}`),
    ...(o.cards ?? []).map((c) => `card=${c}`),
  ];
  return parts.length === 0 ? "defaults" : parts.join(" ");
}

// ---------------------------------------------------------------------------
// A variant by name, for a page, a command line or a save

/** The game's variants as a player chooses them: name, title, one sentence, the default first. Empty for a game with none; its deals are not among them (deals.ts `dealsOf`), nor those made for measuring. */
export function variantsOf(game: Game): readonly { readonly name: TuningName; readonly title: string; readonly about: string; readonly isDefault: boolean }[] {
  const list = (game.tunings?.list ?? []).filter((t) => t.deal === undefined && t.measure !== true);
  return list.map((t, i) => ({ name: t.name, title: t.title, about: t.about, isDefault: i === 0 }));
}

/** The variant named `name` if the game has it, else null: an address or a flag naming none of them is ignored by the caller, never thrown. */
export function knownVariant(game: Game, name: string | null | undefined): TuningName | null {
  if (name === null || name === undefined || name === "") return null;
  return game.tunings?.list.some((t) => t.name === name) === true ? name : null;
}
