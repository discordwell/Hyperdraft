// The counts a card's lines read (rules 12, "one ledger that the queue fills"), found in the lines' own texts, so a card
// that comes to read a count is known to by its line alone. `countsRead` serves the number that stands on a card
// (observe.ts); `fallScales` is the module's `scales`, what a card grows with, for the harness.

import type { CardDef, EncSim, Game } from "../../../../packages/core/src/index.ts";
import { topTier } from "../../../../packages/core/src/index.ts";
import type { FallState, Follower } from "../types.ts";
import { cardOf, faceAt, idOf } from "./data.ts";
import { sourcesOf } from "./floor.ts";
import { fallTuning } from "./tuning.ts";

/** Whose count it is, where a count is a card's own: its uid, and the follower it stands as. */
export type CountOf = { readonly card: number | null; readonly follower: Follower | null };

/** A count by the name a line reads it by: what it counts, said after its number ("3 joined this turn"). */
export type Count = { readonly says: string; readonly read: (es: EncSim, s: FallState, of: CountOf) => number };

const turn = (k: keyof FallState["ledger"]["turn"], says: string): Count => ({ says, read: (_es, s) => s.ledger.turn[k] });
const fight = (k: keyof FallState["ledger"]["fight"], says: string): Count => ({ says, read: (_es, s) => s.ledger.fight[k] });

export const COUNTS: Readonly<Record<string, Count>> = {
  joined: turn("joined", "joined this turn"),
  sunk: turn("sunk", "of yours sank this turn"),
  sunkany: turn("sunkany", "sank this turn"),
  lifted: turn("lifted", "went back to your hand this turn"),
  tricks: turn("tricks", "tricks this turn"),
  cards: turn("cards", "cards played this turn"),
  drawn: turn("drawn", "cards drawn this turn"),
  laid: turn("laid", "sources laid this turn"),
  vented: turn("vented", "Vents this turn"),
  burned: turn("burned", "food burned this turn"),
  eaten: turn("eaten", "food eaten this turn"),
  dropcount: turn("dropcount", "times food dropped this turn"),
  mydropped: turn("mydropped", "food you dropped this turn"),
  struckcount: turn("struckcount", "strikes of yours this turn"),
  inkedturn: turn("inked", "inks this turn"),
  lastjoined: { says: "joined last turn", read: (_es, s) => s.ledger.last.joined },
  inks: fight("inks", "inks this fight"),
  inkcards: fight("inkcards", "cards inked this fight"),
  mysunk: fight("mysunk", "of yours sank this fight"),
  allsunk: fight("allsunk", "sank this fight"),
  timesjoined: { says: "times it has joined this fight", read: (_es, s, of) => (of.card === null ? 0 : (s.ledger.timesjoined[String(of.card)] ?? 0)) },
  stood: { says: "turns it has stood", read: (_es, _s, of) => of.follower?.stood ?? 0 },
  food: { says: "food in the fall", read: (_es, s) => s.fall },
  sources: { says: "sources", read: (_es, s) => sourcesOf(s) },
  heat: { says: "Heat sources", read: (_es, s) => sourcesOf(s, "heat") },
  yours: { says: "followers", read: (_es, s) => s.followers.length },
  room: { says: "places free", read: (es, s) => Math.max(0, fallTuning(es.game).floor - s.followers.length) },
  unspent: { says: "mana unspent", read: (_es, s) => s.mana.glow + s.mana.drift + s.mana.heat + s.mana.any },
  held: { says: "tricks in your arms", read: (_es, s) => s.kept.length },
};

/** A creature of one kind counted on the floor: `floor("bristlemouth")`. */
const KIND = /floor\("([^"]+)"\)/g;
const kindCount = (game: Game, key: string): Count => ({
  says: `${Object.values(game.content.cards).find((c) => c.id === idOf(key))?.name ?? key} on your floor`,
  read: (_es, s) => s.followers.reduce((n, f) => n + [f, ...f.guests].filter((x) => x.key === key).length, 0),
});

/** Where a line's `n` is a count of the ledger's: the event that carries it. */
const EVENT_COUNT: Readonly<Record<string, string>> = { "sinks yours": "mysunk", "joins other": "joined", "joins yours": "joined" };

/** A line's text cut in what it waits for ("joins other"), on what condition, and what it does. */
type LineParts = { readonly head: string; readonly cond: string; readonly does: string };
function partsOf(line: string): LineParts {
  // "keep: smoker=1" is thrown as the trick is played; "keep: joins yours: ..." listens from an arm.
  if (/^keep: \w+=/.test(line)) return { head: "cast", cond: "", does: line.slice("keep: ".length) };
  const text = line.replace(/^(?:keep:|spent|anywhere) /, "");
  const colon = text.indexOf(": ");
  const [, head = "", cond = ""] = /^(.*?)(?: if (.+?))?(?: once| oncefight| each)?$/.exec(text.slice(0, colon))!;
  return { head, cond, does: text.slice(colon + 2) };
}

/** The counts these words of a line read, by the names above, in the order they stand. */
function readIn(game: Game, head: string, words: string): Count[] {
  const out: Count[] = [...words.matchAll(KIND)].map((m) => kindCount(game, m[1]!));
  for (const [name] of words.replace(/"[^"]*"/g, "").matchAll(/[a-z_]+/g)) {
    const key = name === "n" ? EVENT_COUNT[head] : name;
    const count = key === undefined || !Object.hasOwn(COUNTS, key) ? undefined : COUNTS[key];
    if (count !== undefined && !out.includes(count)) out.push(count);
  }
  return out;
}

const once = (cs: readonly Count[]): Count[] => cs.filter((c, i) => cs.findIndex((x) => x.says === c.says) === i);

/** Every count these lines read, in a condition or an amount; `hears`: only the lines whose event this keeps, by its words ("joins", "joins other"). */
export function countsRead(game: Game, rule: readonly string[], hears: (when: string) => boolean = () => true): readonly Count[] {
  return once(rule.map(partsOf).filter((p) => hears(p.head)).flatMap((p) => readIn(game, p.head, `${p.does} ${p.cond}`)));
}

/** The module's `scales`: what each count that makes one of its numbers bigger is called, at any tier it has. */
export function fallScales(game: Game, card: CardDef): readonly string[] {
  const fc = cardOf(game, card.id);
  if (fc === null) return [];
  const out = new Set<string>();
  for (let tier = 0; tier <= topTier(game); tier++) {
    const face = faceAt(fc, tier);
    for (const p of face.rule.map(partsOf)) for (const c of readIn(game, p.head, p.does)) out.add(c.says);
    if (face.keywords.some((k) => k.kw === "shoal")) out.add("other followers that strike this turn");
    if (face.keywords.some((k) => k.kw === "gulp")) out.add("food eaten");
  }
  return [...out];
}
