// A game's rules as data (DESIGN 6.4): `yard/games/<id>/bible/rules.json`, the source of the rules. For each rule a
// stable id, the sentence a player reads, its kind and its examples' ids; for each promise of the plan, in order, the
// rules that keep it and the examples that show it. A module's `rules` member (mechanic.ts `MechRule`) says the same
// sentences under the same ids, so the engine, the text game and the file cannot drift. Nothing in the harness reads
// the file yet: a game's own test reads it with `rulesFileFaults` (delve's test/rules.test.ts), and a later check can.
// `syncRules` writes the modules' and the plan's sentences back into the file, and `rulesJson` is the file as it is
// written; a game's `bible/sync-rules.ts` reads and writes the file over them (beast's A1, 2026-12-17: the second game
// that needs them).

import type { Game } from "../rules.ts";
import { modulesOf, rulesOf } from "../mechanic.ts";

/** What a rule's examples must show (DESIGN 6.4: "a behaviour rule with no passing example fails"). */
export type RuleKind =
  /** A behaviour: at least one example plays it. */
  | "behaviour"
  /** Its sentence names a number, an order, "always", "first" or a turn: an example plays that exact case. */
  | "exact"
  /** It stacks: one of its examples (`twice`) plays it twice, the second use beside what the first arranged (L26). */
  | "stacks"
  /** It reads a pile: one of its examples plays it once and another (`shuffle`) again across a shuffle. */
  | "pile";

export type RuleEntry = {
  /** Its stable id: a module's rule keeps the module's `MechRule.id` ("course.next"). */
  readonly id: string;
  /**
   * Whose rule it is: a module's id, whose `rules` member says `text` under `id`; or "content" for a rule the game's
   * content keeps through the chassis (its first choice, its kit), which no module states.
   */
  readonly by: string;
  /** The sentence a player reads (docs/yard/harness/WORDS.md). */
  readonly text: string;
  readonly kind: RuleKind;
  /** The ids of the examples that play it, at least one; each an example the game's pack exports. */
  readonly examples: readonly string[];
  /** A `stacks` rule's example that plays it twice: one of `examples`. */
  readonly twice?: string;
  /** A `pile` rule's example that plays it across a shuffle: one of `examples`. */
  readonly shuffle?: string;
  /**
   * Where this rule behaves otherwise at a zone's edge than a sibling that reads the same zone (an empty next block, a
   * full course, an empty draw pile): what differs and why. The sibling-edges measure (DESIGN 6.4) reads it.
   */
  readonly edge?: string;
};

export type PromiseEntry = {
  /** Its place in the plan's promises (`plan.ts` `promises`), from 1. */
  readonly n: number;
  /** The promise's sentence, as the plan says it. */
  readonly text: string;
  /** The rules that keep it, by id: each a rule of the file. Empty only for a promise a test shows (`test`). */
  readonly rules: readonly string[];
  /** The examples that show it, by id: each one of its rules' examples. Empty only for a promise a test shows (`test`). */
  readonly examples: readonly string[];
  /**
   * A promise no example form can show: a share of whole runs (delve's promise 34), or a part of the run that no core
   * example starts from (delve's promise 31, the run's own first choice on a map run). The test file and its title that
   * show it, "test/seeds.test.ts: promise 31: ..."; such a promise names no rule and no example.
   */
  readonly test?: string;
};

export type RulesFile = { readonly rules: readonly RuleEntry[]; readonly promises: readonly PromiseEntry[] };

const KINDS: readonly RuleKind[] = ["behaviour", "exact", "stacks", "pile"];
const RULE_FIELDS: ReadonlySet<string> = new Set(["id", "by", "text", "kind", "examples", "twice", "shuffle", "edge"]);
const PROMISE_FIELDS: ReadonlySet<string> = new Set(["n", "text", "rules", "examples", "test"]);

type Fields = { readonly [key: string]: unknown };
const isFields = (x: unknown): x is Fields => typeof x === "object" && x !== null && !Array.isArray(x);

/** Reads one entry's fields, each fault named by `where`. */
function reader(o: Fields, where: string, known: ReadonlySet<string>, faults: string[]) {
  for (const k of Object.keys(o)) if (!known.has(k)) faults.push(`${where} has a field "${k}" that no entry holds`);
  const text = (k: string, optional = false): string | undefined => {
    const v = o[k];
    if (v === undefined && optional) return undefined;
    if (typeof v === "string" && v !== "") return v;
    faults.push(`${where}'s ${k} is ${v === undefined ? "missing" : JSON.stringify(v)}, not a text`);
    return undefined;
  };
  const texts = (k: string): string[] => {
    const v = o[k];
    if (Array.isArray(v) && v.every((x) => typeof x === "string" && x !== "")) return v as string[];
    faults.push(`${where}'s ${k} is ${v === undefined ? "missing" : JSON.stringify(v)}, not a list of texts`);
    return [];
  };
  return { text, texts };
}

function parseRule(x: unknown, i: number, faults: string[]): RuleEntry | null {
  if (!isFields(x)) {
    faults.push(`rules[${i}] is not an object`);
    return null;
  }
  const where = typeof x["id"] === "string" ? `rules[${i}] (${x["id"]})` : `rules[${i}]`;
  const before = faults.length;
  const r = reader(x, where, RULE_FIELDS, faults);
  const [id, by, text, kindText, examples] = [r.text("id"), r.text("by"), r.text("text"), r.text("kind"), r.texts("examples")];
  const [twice, shuffle, edge] = [r.text("twice", true), r.text("shuffle", true), r.text("edge", true)];
  const kind = KINDS.find((k) => k === kindText);
  if (kindText !== undefined && kind === undefined) faults.push(`${where}'s kind is "${kindText}", not ${KINDS.join(", ")}`);
  if (faults.length > before || id === undefined || by === undefined || text === undefined || kind === undefined) return null;
  return { id, by, text, kind, examples, ...(twice === undefined ? {} : { twice }), ...(shuffle === undefined ? {} : { shuffle }), ...(edge === undefined ? {} : { edge }) };
}

function parsePromise(x: unknown, i: number, faults: string[]): PromiseEntry | null {
  if (!isFields(x)) {
    faults.push(`promises[${i}] is not an object`);
    return null;
  }
  const where = `promises[${i}]`;
  const before = faults.length;
  const r = reader(x, where, PROMISE_FIELDS, faults);
  const n = x["n"];
  if (!Number.isSafeInteger(n) || (n as number) < 1) faults.push(`${where}'s n is ${n === undefined ? "missing" : JSON.stringify(n)}, not a whole number from 1`);
  const [text, rules, examples, test] = [r.text("text"), r.texts("rules"), r.texts("examples"), r.text("test", true)];
  if (faults.length > before || text === undefined) return null;
  return { n: n as number, text, rules, examples, ...(test === undefined ? {} : { test }) };
}

/** The file's JSON read into its type, or every way it is not one. */
export function parseRulesFile(json: unknown): RulesFile | { readonly faults: readonly string[] } {
  if (!isFields(json)) return { faults: ["the file is not a JSON object"] };
  const faults: string[] = [];
  for (const k of Object.keys(json)) if (k !== "rules" && k !== "promises") faults.push(`the file has a field "${k}" that a rules file does not hold`);
  const list = (k: "rules" | "promises"): readonly unknown[] => {
    const v = json[k];
    if (Array.isArray(v)) return v;
    faults.push(`the file's ${k} is ${v === undefined ? "missing" : "not a list"}`);
    return [];
  };
  const rules = list("rules").map((x, i) => parseRule(x, i, faults));
  const promises = list("promises").map((x, i) => parsePromise(x, i, faults));
  if (faults.length > 0) return { faults };
  return { rules: rules as RuleEntry[], promises: promises as PromiseEntry[] };
}

/** Each text listed more than once, with its count, in the order first seen. */
function repeated(texts: readonly string[]): [string, number][] {
  const count = new Map<string, number>();
  for (const t of texts) count.set(t, (count.get(t) ?? 0) + 1);
  return [...count].filter(([, n]) => n > 1);
}

/**
 * Every way the file disagrees with the game, each a sentence that names the rule, the promise or the example:
 * - a rule id repeated; a rule `by` a module whose `rules` lack its id, or say another sentence under it;
 * - a module rule (defining or risk) the file does not hold;
 * - a rule with no example; an example id no example of `examples` has; a `stacks` rule with no `twice`, a `pile` rule
 *   with no `shuffle`, either one not among its `examples`, or either one on a rule of another kind; an example id the
 *   pack exports twice;
 * - promises that are not the plan's (`promises`), one entry each, in order, with the plan's words;
 * - a promise with neither a rule and an example nor a test, a promise with both, a test whose title does not name the
 *   promise by its number, a rule id the file lacks, or an example that is not one of its rules' examples.
 * An empty list is a file that agrees. That the examples pass is the game's test's, which runs each.
 */
export function rulesFileFaults(file: RulesFile, game: Game, examples: readonly { readonly id: string }[], promises: readonly string[]): readonly string[] {
  const faults: string[] = [];
  const exported = new Set(examples.map((e) => e.id));
  for (const [id, n] of repeated(examples.map((e) => e.id))) faults.push(`the pack exports the example ${id} ${n} times`);

  // The rules.
  for (const [id, n] of repeated(file.rules.map((r) => r.id))) faults.push(`rule ${id} is listed ${n} times`);
  const modules = modulesOf(game);
  for (const r of file.rules) {
    if (r.by !== "content") {
      const m = modules.find((x) => x.id === r.by);
      const said = m === undefined ? undefined : rulesOf(game, m).find((x) => x.id === r.id);
      if (m === undefined) faults.push(`rule ${r.id} is by ${r.by}, which is neither a module of the game nor "content"`);
      else if (said === undefined) faults.push(`rule ${r.id} is by ${r.by}, whose rules have no ${r.id}`);
      else if (said.text !== r.text) faults.push(`rule ${r.id} says "${r.text}" where the module ${r.by} says "${said.text}"`);
    }
    if (r.examples.length === 0) faults.push(`rule ${r.id} names no example`);
    for (const ex of r.examples) if (!exported.has(ex)) faults.push(`rule ${r.id} names the example ${ex}, which the pack does not export`);
    for (const [field, kind, what] of [["twice", "stacks", "plays it twice"], ["shuffle", "pile", "plays it across a shuffle"]] as const) {
      const ex = r[field];
      if (ex === undefined) {
        if (r.kind === kind) faults.push(`rule ${r.id} is a ${kind} rule and names no example that ${what} (${field})`);
      } else if (r.kind !== kind) faults.push(`rule ${r.id} names a ${field} example, which only a ${kind} rule names`);
      else if (!r.examples.includes(ex)) faults.push(`rule ${r.id}'s ${field} example ${ex} is not one of its examples`);
    }
  }
  const held = new Set(file.rules.map((r) => r.id));
  for (const m of modules) for (const r of rulesOf(game, m)) if (!held.has(r.id)) faults.push(`the ${m.role} module ${m.id} states the rule ${r.id}, which the file lacks`);

  // The promises: the plan's, in order, each kept by rules and shown by their examples, or shown by a test.
  if (file.promises.length !== promises.length) faults.push(`the file lists ${file.promises.length} promises and the plan ${promises.length}`);
  const byId = new Map(file.rules.map((r) => [r.id, r] as const));
  file.promises.forEach((p, i) => {
    const n = i + 1;
    if (p.n !== n) faults.push(`the file's promise at place ${n} is numbered ${p.n}`);
    const plan = promises[i];
    if (plan !== undefined && p.text !== plan) faults.push(`promise ${n} says "${p.text}" where the plan says "${plan}"`);
    if (p.test !== undefined) {
      if (p.rules.length > 0 || p.examples.length > 0) faults.push(`promise ${n} names a test and also rules or examples: one or the other shows it`);
      if (!new RegExp(`\\bpromise ${n}\\b`).test(p.test)) faults.push(`promise ${n}'s test "${p.test}" does not name promise ${n} in its title`);
      return;
    }
    if (p.rules.length === 0) faults.push(`promise ${n} names no rule that keeps it, and no test`);
    if (p.examples.length === 0) faults.push(`promise ${n} names no example that shows it, and no test`);
    const played = new Set(p.rules.flatMap((id) => byId.get(id)?.examples ?? []));
    for (const id of p.rules) if (!byId.has(id)) faults.push(`promise ${n} names the rule ${id}, which the file lacks`);
    for (const ex of p.examples) if (!played.has(ex)) faults.push(`promise ${n} names the example ${ex}, which none of its rules plays`);
  });
  return faults;
}

/** A file brought back to the game's sentences: the file, what stops it being written, and what it changed. */
export type Synced = { readonly file: RulesFile; readonly faults: readonly string[]; readonly changed: readonly string[] };

/**
 * The file with each module rule's sentence the module's as the game's tuning plays it (`rulesOf`), and each promise's
 * the plan's, in order. Nothing else changes: a rule's kind, examples, `twice`, `shuffle` and `edge`, which rules and
 * examples keep a promise, and every rule `by` "content" are the file's own. Its faults stop the file being written: a
 * file rule its module no longer states, a module rule the file lacks (a new rule needs its kind and its examples,
 * which only a person can give), and a plan whose promises are not as many as the file's.
 */
export function syncRules(file: RulesFile, game: Game, promises: readonly string[]): Synced {
  const faults: string[] = [];
  const changed: string[] = [];
  const said = new Map(modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => [r.id, { by: m.id as string, text: r.text }] as const)));
  const held = new Set(file.rules.map((r) => r.id));
  const rules = file.rules.map((r) => {
    if (r.by === "content") return r;
    const s = said.get(r.id);
    if (s === undefined || s.by !== r.by) {
      faults.push(`rule ${r.id}: module ${r.by} states no rule of that id; remove it from the file or give it back to the module`);
      return r;
    }
    if (s.text === r.text) return r;
    changed.push(`rule ${r.id}`);
    return { ...r, text: s.text };
  });
  for (const [id, s] of said)
    if (!held.has(id)) faults.push(`rule ${id}: module ${s.by} states it and the file lacks it; add it with its kind and its examples`);
  if (promises.length !== file.promises.length)
    faults.push(`the plan makes ${promises.length} promises and the file holds ${file.promises.length}; add or remove each with its rules and examples`);
  const kept = file.promises.map((p, i) => {
    const text = promises[i];
    if (text === undefined || text === p.text) return p;
    changed.push(`promise ${p.n}`);
    return { ...p, text };
  });
  return { file: { rules, promises: kept }, faults, changed };
}

/** The file as it is written: two-space JSON and a last newline. */
export function rulesJson(file: RulesFile): string {
  return `${JSON.stringify(file, null, 2)}\n`;
}
