// The readings `content.counts-explained`, `content.count-twice` and `content.core-share` share (sim counts.ts and
// share.ts), made once a process for each game: the plain player's whole runs, each count taken away on
// every step it stands on, and the share probes. A count the plain runs met seldom, saw no card raise, or saw show too
// little is read again on runs whose starting deck holds the cards the probes found make or pay it, so a count is never
// failed for a card the plain player's draft never takes.
//
// The plain player is the greedy player (G1: one play at a time by the searching player's leaf, the expert's draft), at
// a cost a gate can bear (the measuring player's search costs minutes a run), with the play a person sees at once: a
// card that reads a count is played after the cards in hand that make it (sim makers-first.ts; ask beast
// T5-noise-order: G1 played Air Horn at a big noise of 0 in 66 of 67 plays, its maker in hand in 19). Beside it, the
// first-time player plays every card it can, as a person plays his first fights. The two are read on the same seeds and
// joined.

import type { CountsReading, CountSeen, ShareReading } from "../../../packages/sim/src/index.ts";
import type { Game } from "../types.ts";
import { LIMITS, TARGETS } from "../../targets.ts";

/** The plain player, in the words a verdict's stamp gives. */
export const PLAIN = "greedy (G1) with a count's makers before its readers, the expert's draft";

const memo = new WeakMap<Game, Promise<{ readonly counts: CountsReading; readonly share: ShareReading }>>();

/** The readings for `game`, made once a process for each game object (a plant makes a new one). */
export function readings(game: Game): Promise<{ readonly counts: CountsReading; readonly share: ShareReading }> {
  let got = memo.get(game);
  if (got === undefined) memo.set(game, (got = make(game)));
  return got;
}

async function make(game: Game): Promise<{ readonly counts: CountsReading; readonly share: ShareReading }> {
  const { MakersFirst, countRoles, makeBot, readCounts, readShare, seedsOf } = await import("../../../packages/sim/src/index.ts");
  const runs = LIMITS["counts.runs"].value;
  const seeds = seedsOf("dev", runs);
  const [probes, fights] = LIMITS["share.probes"].value;
  const share = readShare(game, makeBot(game, { bot: "greedy" }), { seeds: seeds.slice(0, 4), difficulty: "hard", probes: probes!, relicFights: fights! });
  const roles = countRoles(share);
  const player = () => new MakersFirst(game, makeBot(game, { bot: "greedy" }), roles);
  const plain = readCounts(game, player(), PLAIN, { seeds, difficulty: "hard", steps: LIMITS["counts.steps"].value });
  // A count a card makes or pays is met with that card only by a deck that takes it, as a person drafting its route
  // does: one the plain runs met in fewer fights than they number, or saw no card raise though its sentence says one
  // does, or saw show what it does in fewer fights than they number, is read again with the cards the probes found make
  // or pay it in the starting deck (three of each at most), whatever the turn did. The turn raising a count does not
  // put its cards in the plain player's deck (asks last-train T4-counts-reading, only-skating T4-counts-payers: a count
  // the turn raised was read on the plain runs alone, so "a card raises it" read as contradicted, and a count only a
  // card pays as showing nothing). A count every deck meets and shows fully is read on the plain runs.
  const showLine = TARGETS["counts.explained"].value;
  const again = new Map<string, CountSeen>();
  for (const c of plain.counts) {
    const noCard = c.claims.raisedBy.includes("card") && c.raised.card === 0;
    if (c.stood >= plain.runs && !noCard && c.moved >= plain.runs * showLine) continue;
    const of = (role: string) => Object.entries(share.cards).filter(([, r]) => (r[c.key] ?? []).includes(role as never)).map(([id]) => id).slice(0, 3);
    const deck = [...new Set([...of("makes"), ...of("pays")])];
    if (deck.length === 0) continue;
    const r = readCounts(game, player(), `${PLAIN}, with its cards in the deck`, { seeds, difficulty: "hard", steps: LIMITS["counts.steps"].value, cards: deck });
    const seen = r.counts.find((x) => x.key === c.key);
    if (seen !== undefined) again.set(c.key, { ...seen, with: deck });
  }
  // The first-time player's runs on the same seeds (sim first-timer.ts: every card it can play, as a person plays his
  // first fights), merged in: a count a careful player keeps where it does nothing (the first game's Drunk below the
  // free line) is met where a person meets it.
  const first = readCounts(game, makeBot(game, { bot: "first" }), FIRST, { seeds, difficulty: "hard", steps: LIMITS["counts.steps"].value });
  const byKey = new Map(first.counts.map((c) => [c.key, c]));
  const counts: CountsReading = {
    ...plain,
    arm: `${PLAIN}; ${FIRST}`,
    runs: plain.runs + first.runs,
    fights: plain.fights + first.fights,
    counts: plain.counts.map((c) => merged(again.get(c.key) ?? c, byKey.get(c.key))),
  };
  return { counts, share };
}

/** The first-time player, in a stamp's words. */
export const FIRST = "the first-time player (every card it can play)";

/** Two arms' readings of one count, as one: fights and steps summed, moves joined; stand-ins are the first arm's. */
export function merged(a: CountSeen, b: CountSeen | undefined): CountSeen {
  if (b === undefined) return a;
  const moves = new Map(a.moves.map((m) => [`${m.move} ${m.on} ${m.when}`, { ...m }]));
  for (const m of b.moves) {
    const k = `${m.move} ${m.on} ${m.when}`;
    const x = moves.get(k);
    moves.set(k, x === undefined ? { ...m } : { ...x, steps: x.steps + m.steps, fights: x.fights + m.fights });
  }
  const cards = { ...a.raised.cards };
  for (const [k, n] of Object.entries(b.raised.cards)) cards[k] = (cards[k] ?? 0) + n;
  return {
    ...a,
    stood: a.stood + b.stood,
    most: Math.max(a.most, b.most),
    raised: { card: a.raised.card + b.raised.card, turn: a.raised.turn + b.raised.turn, cards },
    lowered: { card: a.lowered.card + b.lowered.card, turn: a.lowered.turn + b.lowered.turn },
    moves: [...moves.values()].sort((x, y) => y.steps - x.steps),
    tried: a.tried + b.tried,
    moved: a.moved + b.moved,
  };
}

/** A count's name as a verdict says it: its screen word and its module. */
export const said = (c: Pick<CountSeen, "name" | "key">): string => `${c.name} (${c.key})`;
