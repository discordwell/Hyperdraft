// The pool census judged and written out (src/pool-seen.ts): which groups a player can count on, beside the reference
// game's numbers and an even draw's.

import { POOL_REFERENCE } from "../../../harness/targets.ts";
import type { PoolSeenMeasured, Rarity, RelicKind, SeenReading, SeenSlot } from "./pool-seen.ts";
import { RARITIES, RELIC_KINDS } from "./pool-seen.ts";

/** A group a player can count on: a rarity of cards (never commons) or a kind of relics, and a named slot. */
export type CountedOn =
  | { readonly what: "group"; readonly kind: "card" | "relic"; readonly group: Rarity | RelicKind; readonly reading: SeenReading }
  | { readonly what: "slot"; readonly slot: SeenSlot };

/** The groups whose drawn chance is over the line, and the named slots shown in more runs than the line. */
export function countedOn(m: PoolSeenMeasured, line: number): CountedOn[] {
  const out: CountedOn[] = [];
  for (const r of RARITIES) if (r !== "common" && m.cards[r].pool > 0 && m.cards[r].chance > line) out.push({ what: "group", kind: "card", group: r, reading: m.cards[r] });
  for (const k of RELIC_KINDS) {
    const x = m.relics[k];
    if (x !== undefined && x.pool > 0 && x.chance > line) out.push({ what: "group", kind: "relic", group: k, reading: x });
  }
  for (const s of m.slots) if (s.runs > line) out.push({ what: "slot", slot: s });
  return out;
}

/** A group whose runs are shown the same ones again and again, and what an even draw from its pool would show. */
export type SameAgain = { readonly kind: "card" | "relic"; readonly group: Rarity | RelicKind; readonly reading: SeenReading; readonly even: number };

/**
 * The groups (every rarity of cards, every kind of relics) whose runs show far fewer different ones than an even draw
 * from the pool at the same offers: the played chance under `share` of the closed form (the HX check; LN332, "A run does
 * not show the player the same cards again and again"). An offer rule that picks a few each run and shows them again
 * and again keeps a given one's chance low, so the count-on line never sees it.
 */
export function sameAgain(m: PoolSeenMeasured, share: number): SameAgain[] {
  const out: SameAgain[] = [];
  const read = (kind: "card" | "relic", group: Rarity | RelicKind, x: SeenReading | undefined): void => {
    if (x === undefined || x.pool <= 1 || x.offers < 2 || x.chance >= share * x.closedByOffer) return;
    out.push({ kind, group, reading: x, even: x.pool * x.closedByOffer });
  };
  for (const r of RARITIES) read("card", r, m.cards[r]);
  for (const k of RELIC_KINDS) read("relic", k, m.relics[k]);
  return out;
}

const pc = (x: number): string => `${Math.round(100 * x)}%`;
const range = (x: readonly [number, number], f: (v: number) => string): string => (x[0] === x[1] ? f(x[0]) : `${f(x[0])} to ${f(x[1])}`);

/**
 * Why the measured chance and an even draw's differ by more than three points, from the readings themselves: a named
 * card the draw leans on, or offers that show several of one rarity at once.
 */
export function gapSaid(m: PoolSeenMeasured, kind: "card" | "relic", group: string, x: SeenReading): string | null {
  const gap = x.chance - x.closed;
  if (Math.abs(gap) <= 0.03) return null;
  // Each offer's ones are drawn different from each other: with that, an even draw meets the played chance.
  if (Math.abs(x.chance - x.closedByOffer) <= 0.03) return `${pc(Math.abs(gap))} ${gap > 0 ? "over" : "under"} the plain even draw, and within three points of one that draws each offer's ${kind}s different from each other (${pc(x.closedByOffer)}): a choice of a pool of ${x.pool} shows several of it at once`;
  const things = (kind === "card" ? m.perCard : m.perRelic).filter((t) => t.group === group).sort((a, b) => b.runs - a.runs);
  const top = things[0];
  const lean = top === undefined ? "" : `; most shown: ${top.name} in ${pc(top.runs)} of runs, least ${things.at(-1)!.name} in ${pc(things.at(-1)!.runs)}`;
  return `${pc(Math.abs(gap))} ${gap > 0 ? "over" : "under"} an even draw (${pc(x.closedByOffer)} drawing each offer's different): the draw is not even across the group (a slot that leads with named ones, or an offer that falls back to another rarity when its own runs short)${lean}`;
}

const row = (name: string, x: SeenReading, ref: { readonly pool: readonly [number, number]; readonly chance: readonly [number, number]; readonly chanceAct1?: readonly [number, number]; readonly repeats: readonly [number, number]; readonly alike?: readonly [number, number] }): string =>
  `| ${name} | ${x.pool} (${range(ref.pool, String)}) | ${x.offers} | ${x.distinct} | **${pc(x.chance)}** (${range(ref.chance, pc)}) | ${pc(x.closed)} | ${pc(x.chanceMin)} to ${pc(x.chanceMax)} | ${pc(x.chanceAct1)}${ref.chanceAct1 === undefined ? "" : ` (${range(ref.chanceAct1, pc)})`} | ${pc(x.repeats)} (${range(ref.repeats, pc)}) | ${pc(x.twice)} | ${pc(x.alike)}${ref.alike === undefined ? "" : ` (${range(ref.alike, pc)})`} | ${x.poolForLine ?? "-"} / ${x.poolForReference ?? "-"} |`;

export function renderPoolSeen(m: PoolSeenMeasured, line: number): string {
  const L: string[] = [];
  L.push(`# What a run shows of its pool: ${m.game}`, "");
  L.push(`${m.whole} whole runs of ${m.spent.runs} on ${m.difficulty} (${m.seeds.pool} seeds from ${m.seeds.from}) by ${m.players.map((p) => p.what).join(", ")}; carried at ${m.help.floor} of the top (${m.help.revivedPerRun} revives a run), fights closed at turn ${m.help.fightTurns} (${m.help.closedPerRun} a run). Ends: ${Object.entries(m.ends).map(([k, v]) => `${k} ${v}`).join(", ")}.`, "");
  L.push(`The reference game's number is in brackets: ${POOL_REFERENCE.source}. The line: a player cannot count on a given uncommon, rare or relic, shown in at most ${pc(line)} of runs (pool.count-on-line†); commons are read only.`, "");
  L.push("| Group | Pool | Offers a run | Different a run | Chance a given one is shown | Even draw | Least to most | By the end of Act 1 | Offers that repeat | Runs shown one twice | Two runs alike | Pool for the line / the reference |");
  L.push("|---|---|---|---|---|---|---|---|---|---|---|---|");
  for (const r of RARITIES) L.push(row(r, m.cards[r], POOL_REFERENCE.cards[r]));
  for (const k of RELIC_KINDS) {
    const x = m.relics[k];
    if (x !== undefined) L.push(row(`${k === "boss" ? "boss relic" : "relic"}`, x, POOL_REFERENCE.relics[k]));
  }
  L.push("");
  L.push("Offers a run by source:", "");
  for (const r of RARITIES) L.push(`- ${r}: ${Object.entries(m.cards[r].bySource).map(([s, v]) => `${s} ${v}`).join(", ") || "none"}`);
  for (const k of RELIC_KINDS) if (m.relics[k] !== undefined) L.push(`- ${k === "boss" ? "boss relics" : "relics"}: ${Object.entries(m.relics[k]!.bySource).map(([s, v]) => `${s} ${v}`).join(", ") || "none"}`);
  L.push("");
  const gaps = [...RARITIES.map((r) => ({ kind: "card" as const, g: r, x: m.cards[r] })), ...RELIC_KINDS.flatMap((k) => (m.relics[k] === undefined ? [] : [{ kind: "relic" as const, g: k, x: m.relics[k]! }]))]
    .map((v) => ({ ...v, said: gapSaid(m, v.kind, v.g, v.x) }))
    .filter((v) => v.said !== null);
  L.push(gaps.length === 0 ? "The played chance is within three points of an even draw's in every group." : `Where the played chance and an even draw's part: ${gaps.map((v) => `${v.g}: ${v.said}`).join("; ")}.`, "");
  L.push(m.slots.length === 0 ? "No named slot: every source draws from the pool." : `Named slots (the same stated list in every run), read apart: ${m.slots.map((s) => `${s.source} (${s.kind}s ${s.names.join(", ")}) in ${pc(s.runs)} of runs`).join("; ")}.`, "");
  const counted = countedOn(m, line);
  L.push(counted.length === 0 ? "A player can count on no group." : `A player can count on: ${counted.map((c) => (c.what === "group" ? `${c.kind === "card" ? `${c.group} cards` : c.group === "boss" ? "boss relics" : "relics"} (${pc(c.reading.chance)}; a pool of ${c.reading.poolForLine ?? "?"} at these offers would reach the line, against ${c.reading.pool})` : `the named slot ${c.slot.source} (${c.slot.names.join(", ")}, ${pc(c.slot.runs)} of runs)`)).join("; ")}.`, "");
  return `${L.join("\n")}\n`;
}
