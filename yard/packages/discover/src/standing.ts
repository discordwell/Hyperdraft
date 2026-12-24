// What a measure's reading rests on, and whether one made on earlier content still stands (harness unit HZ-b; brief
// 5.46, LN377 and LN378; the owner: "Can you measure the changed content only when you've done a fix round?").
//
// A reading is one arm of runs (a growth arm), one card's row (strength), one fight (the boss reading).
// It rests on:
// - **how** it was asked: the tool, the arm or row, its player, its seeds; asked another way it is another reading;
// - **own**: the definitions of the cards it adds or reads by name, and every card those name, read to the end;
// - **base**: what every run of the measure meets: the content but the reward pool's own cards, each of which counts
//   only by how an offer draws it (its id, kind, rarity and place). A pool card a run never takes is offered and left,
//   so its numbers decide nothing there;
// - **engine** and **players**: the rules' code and the players' code, as every result already stamps them.
//
// A reading whose stamp is the tree's is kept: the plays are deterministic, so it is the reading a play now makes, and
// a kept reading is played again on a few runs each time to prove it (`replay`). One whose own cards changed is made
// again. One whose own cards stand while `base` changed (a starter card, a foe, the economy) is decided by a small
// paired sample: a few of its fellows played again on their first seeds, each reading's shift against the measure's
// own noise; within it they stand, marked with the content they were read on, beyond it they are made again. Asked in
// full (a stage's first round, LN377), none stands on a changed base. The engine or the players changed: all are made
// again, and the result says why.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import type { CardDef, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { DiskCache } from "./cache.ts";

export const STANDING_VERSION = 1;

/** What a reading rests on (see the file's head). Each a short hash. */
export type RestsOn = { readonly how: string; readonly own: string; readonly base: string; readonly engine: string; readonly players: string };

/** The content a reading was played on (its hash) and when. */
export type ReadOn = { readonly on: string; readonly at: string };

/** A measure's way of making: in full, nothing stands on changed shared content; changed, a paired sample decides. */
export type MakeMode = "full" | "changed";

/** The paired sample a measure ran where shared content changed under readings whose own content stands. */
export type SampleRead = {
  /** The readings it compared, each its shift (new less old, on the same seeds) against the measure's own noise. */
  readonly readings: readonly { readonly id: string; readonly shift: number; readonly noise: number }[];
  /** Runs of each arm played again. */
  readonly runs: number;
  readonly moved: boolean;
  readonly verdict: string;
};

/** How a result's readings were come by in one making (what a gate is told back, harness-HZ-b.notes.md). */
export type Making = {
  readonly version: 1;
  readonly mode: MakeMode;
  /** Why every reading was made again, when it was. */
  readonly whyAll: string | null;
  readonly made: readonly { readonly id: string; readonly why: string }[];
  /**
   * Readings kept from the result this one replaced, each with the content it was read on. `same`: its stamp is the
   * tree's, so it is the reading a play now makes; otherwise it stands on changed shared content by the sample.
   */
  readonly stood: readonly { readonly id: string; readonly on: string; readonly at: string; readonly same: boolean }[];
  readonly sample: SampleRead | null;
  /** Kept readings played again on a few runs, and whether every one came out the same. */
  readonly replay: { readonly ids: readonly string[]; readonly runs: number; readonly same: boolean } | null;
  readonly lines: readonly string[];
};

const h = (x: unknown): string => createHash("sha256").update(JSON.stringify(x) ?? "null").digest("hex").slice(0, 16);

/** A reading's `how`, every path under yard/ written from yard/ (cache.ts portable), so two checkouts agree. */
export const howOf = (parts: unknown): string => DiskCache.key([STANDING_VERSION, parts]).slice(0, 16);

// ---- the content, split -----------------------------------------------------------------------------------------------

/** The content as readings rest on it: what every run meets, the pool's own cards, and a set of cards' own hash. */
export type ContentParts = {
  readonly hash: string;
  readonly base: string;
  /** The reward pool's cards that are not part of the base. */
  readonly pool: readonly string[];
  /** The cards `ids` name, read to the end, themselves included, in order. */
  closure(ids: readonly string[]): string[];
  /** The hash of those cards' definitions (a card the content lacks, such as the dead card of an arm of whole runs, as null). */
  own(ids: readonly string[]): string;
  /**
   * What one fight of a case rests on besides the cards its deck holds: the content but the other cases and the foes
   * they alone field, and the pool's own cards. A foe retuned changes the fights it stands in, and no other.
   */
  fight(caseId: string): string;
  /** Each card's, case's and foe's own hash, and the base: what the next making names as changed. */
  readonly print: ContentPrint;
};

/** A content's parts, each by its own hash, so a later making names what changed since (`printChanges`). */
export type ContentPrint = { readonly base: string; readonly cards: Readonly<Record<string, string>>; readonly cases: Readonly<Record<string, string>>; readonly foes: Readonly<Record<string, string>>; readonly rest?: Readonly<Record<string, string>> };

/** What changed between two prints, in words: the cards, cases and foes by id, and whether the base moved. */
export function printChanges(was: ContentPrint | undefined, now: ContentPrint): string {
  if (was === undefined) return "not named (the earlier result kept no print of its content)";
  const diff = (a: Readonly<Record<string, string>>, b: Readonly<Record<string, string>>): string[] => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).sort();
  const parts = [["cards", diff(was.cards, now.cards)], ["cases", diff(was.cases, now.cases)], ["foes", diff(was.foes, now.foes)], ["the content's", diff(was.rest ?? {}, now.rest ?? {})]] as const;
  const said = parts.filter(([, xs]) => xs.length > 0).map(([what, xs]) => `${what} ${xs.length > 8 ? `${xs.slice(0, 8).join(", ")} and ${xs.length - 8} more` : xs.join(", ")}`);
  if (was.base !== now.base && said.length === 0) said.push("what every run meets");
  return said.length === 0 ? "nothing" : said.join("; ");
}

const OFFERED = new Set(["common", "uncommon", "rare"]);

/** Every string in a value that is a card id, other than `self`. */
function namedIn(x: unknown, ids: ReadonlySet<string>, out: Set<string>, self?: string): Set<string> {
  if (typeof x === "string") {
    if (x !== self && ids.has(x)) out.add(x);
  } else if (Array.isArray(x)) for (const y of x) namedIn(y, ids, out, self);
  else if (typeof x === "object" && x !== null) for (const y of Object.values(x)) namedIn(y, ids, out, self);
  return out;
}

export function contentParts(game: Game): ContentParts {
  const content = game.content;
  const cards = content.cards as Readonly<Record<string, CardDef>>;
  const ids = new Set(Object.keys(cards));
  const sold = new Set(Object.keys(content.economy.cardPrice ?? {}));
  const offered = (d: CardDef): boolean => d.type !== "junk" && (OFFERED.has(d.rarity) || sold.has(d.rarity));
  const names = new Map<string, readonly string[]>();
  const named = (id: string): readonly string[] => {
    let n = names.get(id);
    if (n === undefined) names.set(id, (n = [...namedIn(cards[id], ids, new Set(), id)]));
    return n;
  };
  const closure = (start: Iterable<string>): string[] => {
    const seen = new Set<string>();
    const todo = [...start];
    while (todo.length > 0) {
      const c = todo.pop()!;
      if (seen.has(c)) continue;
      seen.add(c);
      if (ids.has(c)) todo.push(...named(c));
    }
    return [...seen];
  };
  // The base's cards: every card no offer draws, the starter's, Hard's junk, and every card the rest of the content
  // names (an event's gift, a relic's card, a foe's added card), each with every card it names.
  const { cards: _c, ...rest } = content;
  const inBase = new Set(closure([...Object.values(cards).filter((d) => !offered(d)).map((d) => d.id as string), ...content.starterDeck, content.hardJunk, ...namedIn(rest, ids, new Set())]));
  const base = h({ rest, cards: Object.values(cards).map((d) => (inBase.has(d.id) ? d : { id: d.id, type: d.type, rarity: d.rarity })) });
  const pool = Object.values(cards).filter((d) => offered(d) && !inBase.has(d.id)).map((d) => d.id as string);
  // A fight: the base without the cases and the foes, then its case and the foes it names, read to the end.
  const { cases, enemies, ...fixed } = rest;
  const foeIds = new Set(Object.keys(enemies));
  const foesOf = (start: Iterable<string>): string[] => {
    const seen = new Set<string>();
    const todo = [...start];
    while (todo.length > 0) {
      const f = todo.pop()!;
      if (seen.has(f)) continue;
      seen.add(f);
      todo.push(...namedIn((enemies as Record<string, unknown>)[f], foeIds, new Set(), f));
    }
    return [...seen].sort();
  };
  const baseCards = Object.values(cards).filter((d) => inBase.has(d.id));
  const fights = new Map<string, string>();
  const fight = (c: string): string => {
    let f = fights.get(c);
    if (f === undefined) {
      const def = (cases as Record<string, unknown>)[c] ?? null;
      fights.set(c, (f = h({ fixed, baseCards, case: def, foes: foesOf(namedIn(def, foeIds, new Set())).map((x) => [x, (enemies as Record<string, unknown>)[x]]) })));
    }
    return f;
  };
  const each = (xs: Readonly<Record<string, unknown>>): Record<string, string> => Object.fromEntries(Object.entries(xs).map(([k, v]) => [k, h(v)]));
  return {
    hash: contentHash(content),
    base,
    pool,
    closure: (xs) => closure(xs).sort(),
    own: (xs) => h(closure(xs).sort().map((c) => [c, cards[c] ?? null])),
    fight,
    print: { base, cards: each(cards), cases: each(cases as Readonly<Record<string, unknown>>), foes: each(enemies as Readonly<Record<string, unknown>>), rest: each(fixed as Readonly<Record<string, unknown>>) },
  };
}

// ---- a reading's fate -------------------------------------------------------------------------------------------------

export type Fate = { readonly kind: "same" } | { readonly kind: "shared" } | { readonly kind: "make"; readonly why: string };

/** What becomes of a kept reading `was` asked again with the stamp `now` (the engine and players are read first, `allWhy`). */
export function fateOf(now: RestsOn, was: RestsOn | undefined): Fate {
  if (was === undefined) return { kind: "make", why: "new" };
  if (was.own !== now.own) return { kind: "make", why: "its own cards changed" };
  if (was.how !== now.how) return { kind: "make", why: "asked another way" };
  if (was.base !== now.base) return { kind: "shared" };
  return { kind: "same" };
}

/** Why every reading is made again, or null: no earlier result, one that names nothing it rests on, the engine or players. */
export function allWhy(was: { readonly engineHash?: string; readonly playerHash?: string; readonly making?: unknown } | null, engine: string, players: string, stamped: boolean): string | null {
  if (was === null) return "no earlier result";
  if (!stamped) return "the earlier result names nothing its readings rest on (made before changed-only measures)";
  if (was.engineHash !== engine) return `the engine changed (${was.engineHash} to ${engine})`;
  if (was.playerHash !== players) return `the measuring players' code changed (${was.playerHash} to ${players})`;
  return null;
}

/** The making's lines in words, from its parts. */
export function makingLines(tool: string, unit: string, m: Omit<Making, "lines" | "version">): string[] {
  const L: string[] = [];
  const total = m.made.length + m.stood.length;
  if (m.whyAll !== null) {
    L.push(`${tool}: all ${total} ${unit}s made on this content: ${m.whyAll}`);
    return L;
  }
  const by = new Map<string, string[]>();
  for (const x of m.made) by.set(x.why, [...(by.get(x.why) ?? []), x.id]);
  const same = m.stood.filter((s) => s.same);
  const shared = m.stood.filter((s) => !s.same);
  L.push(`${tool}: ${m.made.length} of ${total} ${unit}s made on this content${m.made.length === 0 ? "" : ` (${[...by].map(([why, xs]) => `${why}: ${xs.length > 6 ? `${xs.slice(0, 6).join(", ")} and ${xs.length - 6} more` : xs.join(", ")}`).join("; ")})`}; ${m.stood.length} kept (${m.mode === "full" ? "asked in full" : "changed only"})`);
  const ons = (xs: typeof m.stood): string => [...new Set(xs.map((s) => `content ${s.on} of ${s.at.slice(0, 16).replace("T", " ")}`))].join(", ");
  if (same.length > 0) L.push(`${tool}: ${same.length} ${unit}s kept exactly: what they rest on is unchanged since they were read (on ${ons(same)})`);
  if (m.replay !== null) L.push(`${tool}: kept ${unit}s played again on ${m.replay.runs} runs each on this tree (${m.replay.ids.join(", ")}): ${m.replay.same ? "the same" : "not the same, so every reading was made again"}`);
  if (m.sample !== null) L.push(`${tool}: ${m.sample.verdict}`);
  if (shared.length > 0) L.push(`${tool}: ${shared.length} ${unit}s stand on the content they were read on (${ons(shared)}): what every run meets changed since, within the measure's own noise`);
  return L;
}

/** The sample's verdict, from each reading's shift against its noise. */
export function sampleRead(readings: SampleRead["readings"], runs: number, what: string): SampleRead {
  const worst = [...readings].sort((a, b) => Math.abs(b.shift) - Math.abs(a.shift) || 0)[0];
  const moved = readings.some((r) => Math.abs(r.shift) > r.noise);
  const f = (x: number): string => (Number.isFinite(x) ? x.toFixed(3) : "?");
  const over = readings.filter((r) => Math.abs(r.shift) > r.noise);
  const verdict =
    worst === undefined
      ? `no reading could be sampled, so every ${what} resting on what every run meets is made again`
      : moved
        ? `a paired sample of ${readings.length} readings on ${runs} runs moved ${over.map((r) => `${r.id} by ${f(r.shift)} (its noise ${f(r.noise)})`).join(", ")}: past the measure's own noise, so every ${what} resting on what every run meets is made again`
        : `a paired sample of ${readings.length} readings on ${runs} runs moved none past the measure's own noise (the most, ${worst.id}, by ${f(worst.shift)} against ${f(worst.noise)}): they stand`;
  return { readings, runs, moved: worst === undefined || moved, verdict };
}

/** The making a result carries, read at the boundary: null for a result made before changed-only measures. */
export function makingOf(result: unknown): Making | null {
  const m = (typeof result === "object" && result !== null ? (result as { readonly making?: unknown }).making : undefined) as Making | undefined;
  return m !== undefined && m !== null && m.version === 1 && Array.isArray(m.made) && Array.isArray(m.stood) ? m : null;
}

/** A result whose readings rest on the whole content, as the next making reads it: its stamps, its print and its time. */
export type WholeWas = { readonly contentHash: string; readonly engineHash: string; readonly playerHash: string; readonly print?: ContentPrint; readonly at?: string } | null;

/**
 * How a measure whose every reading rests on the whole content came by them (the boss reading and what a run shows of
 * its pool: whole runs that draft from every card, so one card changed changes every run). Kept whole while nothing it
 * rests on changed; else every reading made again, and the lines name what changed.
 */
export function wholeMaking(tool: string, unit: string, ids: readonly string[], mode: MakeMode, was: WholeWas, now: { readonly parts: ContentParts; readonly engine: string; readonly players: string }): Making {
  const why =
    was === null
      ? "no earlier result"
      : was.engineHash !== now.engine
        ? `the engine changed (${was.engineHash} to ${now.engine})`
        : was.playerHash !== now.players
          ? `the measuring players' code changed (${was.playerHash} to ${now.players})`
          : was.contentHash !== now.parts.hash
            ? `its runs draft from every card, so every reading rests on the whole content, and it changed (${printChanges(was.print, now.parts.print)})`
            : null;
  const m = {
    mode,
    whyAll: why,
    made: why === null ? [] : ids.map((id) => ({ id, why })),
    stood: why === null ? ids.map((id) => ({ id, on: was!.contentHash, at: was!.at ?? "", same: true })) : [],
    sample: null,
    replay: null,
  };
  return { version: 1, ...m, lines: makingLines(tool, unit, m) };
}

/** The whole-content stamps of the result at `file` (null when none, or another tool's or game's). */
export function wholeWasOf(file: string, tool: string, game: string): WholeWas {
  if (!existsSync(file)) return null;
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    if (r["tool"] !== tool || r["game"] !== game) return null;
    return { contentHash: String(r["contentHash"]), engineHash: String(r["engineHash"]), playerHash: String(r["playerHash"]), ...(r["print"] === undefined ? {} : { print: r["print"] as ContentPrint }), ...(typeof r["at"] === "string" ? { at: r["at"] } : {}) };
  } catch {
    return null;
  }
}
