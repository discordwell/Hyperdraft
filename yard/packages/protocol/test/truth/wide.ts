// Encounters as wide as the game is, for the hunt (hunt.ts): any case in its own act on any of its days, told by Augie or
// by any witness, Regular and Hard alike, reached by any kind of lead its case can come as, with a deck, relics, favors and
// kit of anything the content holds. Played badly half the time and tolerably the other half, so that fights go deep too.

import type { Action, CaseId, DealtJob, FavorId, FindDef, Game, GameState, LegalAction, RelicId } from "@yard/core";
import { SCHEMA, contentHash, createLog, dealRule, finishEndedEncounters, gameForRun, initialRun, legalActions, runTuning, seed, startEncounter } from "@yard/core";
import { stepped } from "./checks.ts";
import type { Rand } from "./helpers.ts";
import { noir, rand, randomAction } from "./helpers.ts";
import type { Instrumented } from "./instrument.ts";
import { instrument } from "./instrument.ts";

/** The game as Augie tells it and as each witness does, each made once. */
export const TELLERS: readonly Instrumented[] = (noir.tunings?.list ?? []).map((t) => instrument(gameForRun(noir, { tuning: t.name })));

const pick = <T>(r: Rand, xs: readonly T[]): T => xs[r.below(xs.length)]!;
const some = <T>(r: Rand, xs: readonly T[], n: number): T[] => {
  const left = [...xs];
  return Array.from({ length: Math.min(n, left.length) }, () => left.splice(r.below(left.length), 1)[0]!);
};

/** Every ritual piece a case gives. */
const finds = (game: Game): FindDef[] => Object.values(game.content.cases).flatMap((c) => (c.find === undefined ? [] : [c.find]));

/** A fight of the seed's, begun. `only`: a case to have it in. */
export function wideStart(game: Game, r: Rand, runSeed: number, only?: string): GameState {
  const { content } = game;
  // What a telling leaves out of its run is met in none of its fights (content `notOffered`).
  const out = new Set(content.notOffered ?? []);
  const cards = Object.values(content.cards).filter((c) => !out.has(c.id));
  const playable = cards.filter((c) => c.type !== "junk" && c.favor !== true);
  const junk = cards.filter((c) => c.type === "junk");
  const def = only === undefined ? pick(r, Object.values(content.cases)) : content.cases[only as CaseId]!;
  const deck = Array.from({ length: 6 + r.below(20) }, () => ({ card: pick(r, playable).id, upgraded: r.chance(0.35) }));
  for (let i = r.chance(0.4) ? 1 + r.below(3) : 0; i > 0; i--) deck.push({ card: pick(r, junk).id, upgraded: false });
  const owed = dealRule(game, "favorsForRelics") !== undefined;
  const relics: RelicId[] = owed ? [] : some(r, Object.values(content.relics).map((x) => x.id).filter((id) => !out.has(id)), r.below(7));
  const difficulty = r.chance(0.5) ? "hard" : "regular";
  const run = initialRun(game, { seed: seed(runSeed), difficulty, forced: {}, deck, gold: r.chance(0.2) ? 0 : r.below(400), relics, flags: Object.values(content.flags).filter(() => r.chance(0.25)).map((f) => f.id) });
  run.act = def.act;
  run.day = 1 + r.below(12);
  // Half the fights with health to see their end, half with what a run has, where a blow can be the last.
  if (r.chance(0.5)) run.maxHp = run.hp = 999;
  else run.hp = 1 + r.below(run.maxHp);
  if (owed || r.chance(0.35)) run.favors = some(r, Object.keys(content.favors ?? {}) as FavorId[], 1 + r.below(3));
  if (def.act === 3) run.kit = some(r, finds(game), r.below(5)).filter((f, i, all) => all.findIndex((g) => g.kind === f.kind) === i).map((f) => ({ ...f, from: "carried" as const, elite: false }));
  const kinds = content.jobs?.of[def.id] ?? [];
  const kind = kinds.length === 0 ? undefined : pick(r, kinds);
  const inKind = kind === undefined ? undefined : content.jobs!.kinds[kind]!.inKind;
  const job: DealtJob | undefined = kind === undefined ? undefined : { id: kind, since: Math.max(1, run.day - r.below(4)), ...(inKind === undefined ? {} : { inKind: r.below(inKind.length) }) };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(content), run: { ...run, ...runTuning(game) }, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: def.id, soured: r.chance(0.15), street: def.street ? { act: run.act, day: run.day } : null, job });
  finishEndedEncounters(sim);
  return state;
}

const spent = (a: Action): number => (a.t === "endTurn" ? a.payload.length : 0);

/** What to do next: anything; or, of a player who means it, a card while there is one, and the fullest of a few spends. */
export function wideAction(r: Rand, legal: readonly LegalAction[], means: boolean): LegalAction {
  if (!means || r.chance(0.15)) return randomAction(r, legal);
  const plays = legal.filter((l) => l.action.t !== "endTurn");
  if (plays.length > 0 && r.chance(0.8)) return pick(r, plays);
  const ends = legal.filter((l) => l.action.t === "endTurn");
  if (ends.length === 0) return pick(r, legal);
  const tried = Array.from({ length: 6 }, () => pick(r, ends));
  return tried.reduce((a, b) => (spent(b.action) > spent(a.action) ? b : a));
}

/** So many seeds from this one on. */
export const seedsFrom = (first: number, count: number): number[] => Array.from({ length: count }, (_, i) => first + i);

/** Every state of the seeds' fights with nothing left to choose (`waiting`: with something to choose), with whose telling it is, how it was reached, and dice of its own, so that what is asked of one changes none after it. */
export function* wideStates(seeds: readonly number[], only?: string, waiting = false): Generator<{ on: Instrumented; state: GameState; seed: number; r: Rand; before: { state: GameState; did: LegalAction } | null }> {
  for (const at of seeds) {
    const r = rand(at);
    const on = r.chance(0.35) ? TELLERS[0]! : pick(r, TELLERS);
    const { game } = on;
    let s = wideStart(game, r, at, only);
    const means = r.chance(0.5);
    let before: { state: GameState; did: LegalAction } | null = null;
    for (let n = 0; n < 200 && s.screen.screen === "encounter"; n++) {
      if (s.screen.enc.turn > 16) break;
      if ((s.screen.enc.pending !== null) === waiting) yield { on, state: s, seed: at, r: rand(at * 1000 + n), before };
      const did = wideAction(r, legalActions(game, s), means);
      const next = stepped(game, s, did);
      if (next === null) break;
      before = { state: s, did };
      s = next.state;
    }
  }
}
