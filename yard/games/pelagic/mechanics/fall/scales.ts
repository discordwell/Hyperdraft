// The counts a card's lines read (rules 12, "one ledger that the queue fills"), found in the lines' own texts, so a card
// that comes to read a count is known to by its line alone. `countsRead` serves the number that stands on a card
// (observe.ts); `fallScales` is the module's `scales`, what a card grows with, for the harness.

import type { CardDef, EncSim, Game } from "../../../../packages/core/src/index.ts";
import { topTier } from "../../../../packages/core/src/index.ts";
import type { Cause, FallState, Follower } from "../types.ts";
import { cardOf, faceAt, idOf } from "./data.ts";
import { Ctx } from "./lines.ts";
import { NAMES } from "./verbs/index.ts";

/** Whose count it is, where a count is a card's own: its uid, and the follower it stands as. */
export type CountOf = { readonly card: number | null; readonly follower: Follower | null };

/** A count: what it counts, said after its number ("3 joined this turn"), and the number now. */
export type Count = { readonly says: string; readonly read: (es: EncSim, s: FallState, of: CountOf) => number };

/** The names a line may read (verbs/index.ts) that count something, and what each counts. */
const SAYS: Readonly<Record<string, string>> = {
  joined: "joined this turn", sunk: "of yours sank this turn", sunkany: "sank this turn", lifted: "went back to your hand this turn", tricks: "tricks this turn", cards: "cards played this turn",
  drawn: "cards drawn this turn", laid: "sources laid this turn", vented: "Vents this turn", burned: "food burned this turn", eaten: "food eaten this turn", dropcount: "times food dropped this turn", fell: "food that fell this turn",
  mydropped: "food you dropped this turn", struckcount: "strikes of yours this turn", inkedturn: "inks this turn", lastjoined: "joined last turn", lastsunk: "sank last turn", inks: "inks this fight", inkcards: "cards inked this fight",
  mysunk: "of yours sank this fight", allsunk: "sank this fight", burnedfight: "food burned this fight", played: "times played this fight", stood: "turns it has stood", food: "food on the sand", sources: "sources", heat: "Heat sources",
  yours: "followers", room: "places free", unspent: "mana unspent",
};
const NOBODY: Cause = { by: "rule", key: "count" };
const named = (name: string, says: string): Count => ({
  says,
  read: (es, s, of) => {
    const c = new Ctx(es, s, NOBODY);
    c.me = of.follower ?? (of.card === null ? null : { uid: of.card });
    return Number(NAMES[name]!.get(c));
  },
});
export const COUNTS: Readonly<Record<string, Count>> = {
  ...Object.fromEntries(Object.entries(SAYS).map(([name, says]) => [name, named(name, says)])),
  // As the lines read these two they are never under 1; what stands is said.
  timesjoined: { says: "times it has joined this fight", read: (_es, s, of) => (of.card === null ? 0 : (s.ledger.timesjoined[String(of.card)] ?? 0)) },
  held: { says: "tricks in your arms", read: (_es, s) => s.kept.length },
};

/** A creature of one kind counted on the floor: `floor("bristlemouth")`. */
const KIND = /floor\("([^"]+)"\)/g;
const kindCount = (game: Game, key: string): Count => ({
  says: `${Object.values(game.content.cards).find((c) => c.id === idOf(key))?.name ?? key} on your floor`,
  read: (_es, s) => s.followers.reduce((n, f) => n + [f, ...f.guests].filter((x) => x.key === idOf(key)).length, 0),
});

/** Where a line's `n` is a count of the ledger's: the event that carries it. */
const EVENT_COUNT: Readonly<Record<string, string>> = { "sinks yours": "mysunk", "joins other": "joined", "joins yours": "joined" };

/** A line's text cut in what it waits for ("joins other"), on what condition, and what it does. */
type LineParts = { readonly head: string; readonly cond: string; readonly does: string };
function partsOf(line: string): LineParts {
  // "keep: smoker=burned" is thrown as the trick is played; "keep: joins yours: ..." listens from an arm.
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
  // The fall says its own number where it lies.
  return once(rule.map(partsOf).filter((p) => hears(p.head)).flatMap((p) => readIn(game, p.head, `${p.does} ${p.cond}`))).filter((c) => c !== COUNTS["food"]);
}

/** What a line grows with that no count holds: the power of the one it reads, how many she names for it, what its event brings. */
const BY_HAND: readonly (readonly [RegExp, string])[] = [
  [/\b(?:pw|th)\(/, "power of one creature"],
  [/\b(?:down|lift_many|upwell)\(/, "followers you name"],
  [/\b(?:eat|sink)sources\(/, "sources you name"],
  [/\blook\([^)]*grow=/, "followers it turns up"],
  [/\bguests\(/, "guests it carries"],
  [/^static keywords\b/, "keywords your other followers have"],
  [/\bgr\(|\ballgrown\b/, "what your followers have grown"],
  [/^static guard_(?:each|all)\b/, "other guards"],
  [/\bburnednow\b|^vents.*\bn\b/, "food burned at once"],
  [/^struck.*\b(?:n|took)\b/, "damage it takes"],
  [/^static (?:eat|grow)_each\b/, "food your followers eat"],
  // Read as a turn starts: until then the number is that of the turn before, which has been counted.
  [/\blastbled\b/, "health Maren lost last turn"],
  [/\bshut\(/, "places you close"],
  [/\blacks\b|\barm\(1\)/, "health Maren lacks"],
];

/** The module's `scales`: what each count that makes one of its numbers bigger is called, at any tier it has. */
export function fallScales(game: Game, card: CardDef): readonly string[] {
  const fc = cardOf(game, card.id);
  if (fc === null) return [];
  const out = new Set<string>();
  for (let tier = 0; tier <= topTier(game); tier++) {
    const face = faceAt(fc, tier);
    for (const p of face.rule.map(partsOf)) {
      for (const c of readIn(game, p.head, p.does)) out.add(c.says);
      for (const [found, says] of BY_HAND) if (found.test(`${p.head}: ${p.does}`)) out.add(says);
    }
    if (face.keywords.some((k) => k.kw === "shoal")) out.add("other followers that strike this turn");
    if (face.keywords.some((k) => k.kw === "gulp")) out.add("food eaten");
  }
  return [...out];
}
