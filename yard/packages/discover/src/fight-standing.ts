// Changed-only strength measures (harness unit HZ-b, LN378; standing.ts): a lab fight rests on the cards its deck holds
// and its case, so the pool keys each fight by them (Pool.fightContent) and a fix round's unchanged fights are read from
// the cache. A card's reading rests on its own cards, the starter's (every deck holds them) and every case it is read in.
// The result keeps these stamps, so the next making says which cards it made again and why.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import type { ContentParts, MakeMode, Making } from "./standing.ts";
import { makingLines } from "./standing.ts";
import type { Build, Fight } from "./types.ts";

/** What the strength measure's readings rest on, as a result keeps it. */
export type FightStamps = {
  readonly version: 1;
  readonly engine: string;
  /** The pilot and the measure's shape: read another way, every fight is another. */
  readonly how: string;
  /** The starter's cards, every card they name. */
  readonly starter: string;
  /** Each card read: its own definition and every card it names. */
  readonly cards: Readonly<Record<string, string>>;
  /** Each case a card is read in: its fight's own content. */
  readonly cases: Readonly<Record<string, string>>;
};

const h = (x: unknown): string => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);

/** The pool's key of a fight's own content: its deck's cards and its case (memoized by deck). */
export function fightKeyOf(parts: ContentParts): (build: Build, fight: Fight) => string {
  const decks = new Map<string, string>();
  return (build, fight) => {
    const ids = [...new Set(build.deck.map((s) => s[0] as string))].sort();
    const k = ids.join(",");
    let own = decks.get(k);
    if (own === undefined) decks.set(k, (own = parts.own(ids)));
    return `${own}|${parts.fight(fight.case)}`;
  };
}

export function fightStamps(parts: ContentParts, engine: string, how: unknown, starter: readonly string[], cards: readonly string[], cases: readonly string[]): FightStamps {
  return { version: 1, engine, how: h(how), starter: parts.own(starter), cards: Object.fromEntries(cards.map((c) => [c, parts.own([c])])), cases: Object.fromEntries(cases.map((c) => [c, parts.fight(c)])) };
}

/** A strength result as the next making reads it. */
export type FightWas = { readonly contentHash: string; readonly stamps?: FightStamps; readonly at?: string } | null;

/**
 * How a strength making came by each card's reading: made again (and why) or kept, its fights read from the cache.
 * A kept card whose fights the cache did not hold here was played again: then every card is said made, with why.
 */
export function fightMaking(tool: string, mode: MakeMode, was: FightWas, now: FightStamps, played: number, cached: number): Making {
  const cards = Object.keys(now.cards);
  let whyAll: string | null =
    was === null
      ? "no earlier result"
      : was.stamps === undefined
        ? "the earlier result names nothing its readings rest on (made before changed-only measures)"
        : was.stamps.engine !== now.engine
          ? `the engine changed (${was.stamps.engine} to ${now.engine})`
          : was.stamps.how !== now.how
            ? "the pilot or the measure's shape changed"
            : null;
  const made: { id: string; why: string }[] = [];
  const stood: { id: string; on: string; at: string; same: boolean }[] = [];
  if (whyAll === null) {
    const s = was!.stamps!;
    const cases = [...new Set([...Object.keys(s.cases), ...Object.keys(now.cases)])].filter((c) => s.cases[c] !== now.cases[c]).sort();
    for (const c of cards) {
      const why = s.cards[c] === undefined ? "new" : s.cards[c] !== now.cards[c] ? "its own cards changed" : s.starter !== now.starter ? "the starter changed, and every deck holds it" : cases.length > 0 ? `a fight it is read in changed (${cases.join(", ")})` : null;
      if (why === null) stood.push({ id: c, on: was!.contentHash, at: was!.at ?? "", same: true });
      else made.push({ id: c, why });
    }
    if (stood.length > 0 && cached === 0 && played > 0) whyAll = "the cache of its fights was not here, so every fight was played again";
  }
  if (whyAll !== null) {
    made.length = 0;
    stood.length = 0;
    for (const c of cards) made.push({ id: c, why: whyAll });
  }
  const m = { mode, whyAll, made, stood, sample: null, replay: null };
  return { version: 1, ...m, lines: [...makingLines(tool, "card", m), `${tool}: ${played} fights played, ${cached} read from the cache`] };
}

/** The result at `file` a strength making replaces, as `fightMaking` reads it: null when there is none, or another tool's or game's. */
export function fightWasOf(file: string, tool: string, game: string): FightWas {
  if (!existsSync(file)) return null;
  try {
    const r = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    if (r["tool"] !== tool || r["game"] !== game || typeof r["contentHash"] !== "string") return null;
    return { contentHash: r["contentHash"], ...(r["stamps"] === undefined ? {} : { stamps: r["stamps"] as FightStamps }), ...(typeof r["at"] === "string" ? { at: r["at"] } : {}) };
  } catch {
    return null;
  }
}
