// The loop finder (the maintainer's ruling of 2026-12-03 on loops). A thin
// deck whose free plays draw each other back can play forever, and with a
// count such as Combination's that is unbounded damage. Rule 160 caps a turn
// at 30 plays; this file lifts the cap and looks for turns that go past it.
//
// `longestTurn` plays a deck with a policy that plays whatever it can,
// cheapest first, and never spends. `findLoops` tries random thin decks and
// relics, and `minimize` shrinks each deck that loops to the smallest set of
// cards and relics that still does. `bin/loops.ts` prints what it finds.

import type { Action, CardId, CaseId, Game, GameState, LegalAction, RelicId } from "@yard/core";
import { cardId, createLog, encSim, faceOf, legalActions, payloadForecast, payloadsOf, step } from "@yard/core";
import type { EncounterSetup, Rand } from "./bot.ts";
import { encounterState, rand } from "./bot.ts";
import { listsMoves, nothingDone } from "./moves.ts";

export type DeckEntry = { readonly card: CardId; readonly upgraded: boolean };

/** Cards and relics: a deck to probe, or a loop found. */
export type LoopSet = { readonly cards: readonly DeckEntry[]; readonly relics: readonly RelicId[] };

/** Rule 160's limit: a turn above this many plays is a loop. */
export const LOOP_PLAYS = 30;

/** The game with rule 160 lifted, so a loop shows as a long turn. */
export function uncapped(game: Game): Game {
  const economy = game.content.economy;
  return { ...game, content: { ...game.content, economy: { ...economy, playsPerTurn: { ...economy.playsPerTurn, limit: Number.MAX_SAFE_INTEGER } } } };
}

/** Plays in the longest turn, and the energy after each play of it. */
export type TurnProbe = { readonly plays: number; readonly energy: readonly number[]; readonly seed: number };

export type ProbeOptions = {
  /** Seeds tried; the longest turn over all of them counts. */
  readonly tries: number;
  /** A turn stops here, so a loop ends the probe. */
  readonly stopAt: number;
  /** Turns played per try. */
  readonly turns: number;
  /** Cards the policy holds and never plays: the rest of the deck, which a thin deck keeps in hand. */
  readonly fillers: readonly DeckEntry[];
  readonly caseId: CaseId;
  readonly baseSeed: number;
};

/** The case with the most enemy HP on its board, so a probe lasts and targeted cards stay playable. */
export function probeCase(game: Game): CaseId {
  let best: { id: CaseId; hp: number } | null = null;
  for (const c of Object.values(game.content.cases)) {
    const hp = c.enemies.reduce((n, s) => n + (game.content.enemies[s.enemy]?.hp ?? 0), 0);
    if (best === null || hp > best.hp) best = { id: c.id, hp };
  }
  if (best === null) throw new Error("no case to probe on");
  return best.id;
}

/**
 * Starter cards that show every symbol between them, the fewest first: the
 * held hand a deck's loop sits beside (Lateral Thinking reads its symbols,
 * and pairs form against it).
 */
export function symbolFillers(game: Game): DeckEntry[] {
  const want = new Set<string>(["boot", "lens", "lips", "key", "book"]);
  const out: DeckEntry[] = [];
  const pool: { readonly id: CardId; readonly symbols: readonly string[] }[] = [];
  for (const id of new Set(game.content.starterDeck)) {
    const def = game.content.cards[id];
    if (def !== undefined && def.type !== "junk") pool.push({ id, symbols: def.symbols });
  }
  while (want.size > 0) {
    let pick: (typeof pool)[number] | null = null;
    let gain = 0;
    for (const c of pool) {
      const g = c.symbols.filter((s) => want.has(s)).length;
      if (g > gain) {
        pick = c;
        gain = g;
      }
    }
    if (pick === null) break;
    for (const s of pick.symbols) want.delete(s);
    out.push({ card: pick.id, upgraded: false });
  }
  return out;
}

export function probeDefaults(game: Game): ProbeOptions {
  return { tries: 6, stopAt: 60, turns: 3, fillers: [], caseId: probeCase(game), baseSeed: 1 };
}

/** Acts the loop-seeking policy does in one turn. */
const LOOP_ACTS = 40;

/** The loop-seeking policy: answer choices so the held cards go first, play the cheapest playable card, else end the turn spending nothing. */
function loopPolicy(game: Game, state: GameState, legal: readonly LegalAction[], held: (uid: number) => boolean, r: Rand): LegalAction {
  if (state.screen.screen !== "encounter") throw new Error("not in an encounter");
  const enc = state.screen.enc;
  if (enc.pending !== null) {
    const pick = legal.filter((l) => l.action.t === "chooseCard" && held(l.action.card));
    if (pick.length > 0) return pick[r.below(pick.length)]!;
    // V13 lets the choice stop early: never Exhaust a card of the loop.
    const done = legal.find((l) => l.action.t === "doneChoosing");
    if (done !== undefined) return done;
    return legal[r.below(legal.length)]!;
  }
  const plays = legal.filter((l) => l.action.t === "play" && !held(l.action.card));
  if (plays.length > 0) {
    const cost = (l: LegalAction) => (l.action.t === "play" ? (faceOf(game, state.run, l.action.card)?.cost ?? 0) : 0);
    const cheapest = Math.min(...plays.map(cost));
    const pool = r.chance(0.8) ? plays.filter((l) => cost(l) === cheapest) : plays;
    return pool[r.below(pool.length)]!;
  }
  // Out of plays, a module's acts: one may bring a card back or pay for another. An act that changes nothing can be done
  // for ever and is no loop of cards, so a turn does only so many.
  const acts = (enc.turnState.acts ?? 0) < LOOP_ACTS && listsMoves(game) ? legal.filter((l) => l.action.t === "mech") : [];
  if (acts.length > 0) return acts[r.below(acts.length)]!;
  // A game whose turn is laid in its end (the defining module grows its payloads; ask delve A1-loops-blind: every card
  // of the second game is laid in its Work, so this policy laid nothing and read 0 loops by construction): the largest
  // payload the module grows, each card laid that can be. Read only where the turn began with nothing to play.
  const laid = nothingDone(enc) ? layAll(game, state) : null;
  if (laid !== null) return { key: "", action: laid } as LegalAction;
  // A game whose turn ends only on a payload of its own (the third game's cage: press, or hold the door; its A3 found the
  // probe threw here on every deck): the first end it lists, as a plain end of the turn.
  const end = legal.find((l) => l.action.t === "endTurn" && l.action.payload === "") ?? legal.find((l) => l.action.t === "endTurn");
  if (end === undefined) throw new Error("no way to end the turn");
  return end;
}

/** The end of the turn that lays the most cards, grown by the defining module from its seeds; null for a game that grows none. */
function layAll(game: Game, state: GameState): Action | null {
  const p = payloadsOf(game);
  if (p.search.grow === undefined) return null;
  const es = encSim({ game, state, log: createLog(false) });
  const size = (x: string) => p.cards(x).length;
  const first = p.search.seeds(es, false).filter((x) => p.problem(es, x) === null).sort((a, b) => size(b) - size(a))[0];
  if (first === undefined) return null;
  let best: string = first;
  for (let guard = 0; guard < 64; guard++) {
    const at = best;
    const more: string | undefined = p.search.grow(es, at).filter((x) => p.problem(es, x) === null && size(x) > size(at)).sort((a, b) => size(b) - size(a))[0];
    if (more === undefined) break;
    best = more;
  }
  return { t: "endTurn", payload: best };
}

/** What a laid turn fires: the module's forecast where it states one, else the cards laid. */
function firesOf(game: Game, state: GameState, payload: string): number {
  const es = encSim({ game, state, log: createLog(false) });
  return payloadForecast(es, payload)?.length ?? payloadsOf(game).cards(payload).length;
}

/** The longest turn this deck plays, rule 160 lifted, over `o.tries` seeds. */
export function longestTurn(game: Game, set: LoopSet, o: ProbeOptions): TurnProbe {
  const g = uncapped(game);
  let best: TurnProbe = { plays: 0, energy: [], seed: 0 };
  const loopCards = set.cards.length;
  const held = (uid: number) => uid > loopCards;
  for (let t = 0; t < o.tries; t++) {
    const seed = o.baseSeed * 1_000 + t;
    const r = rand(seed);
    const setup: EncounterSetup = {
      caseId: o.caseId, difficulty: "regular", soured: false,
      deck: [...set.cards, ...o.fillers], relics: [...set.relics], flags: [], hp: 70,
    };
    let state = encounterState(g, setup, seed);
    let turns = 0;
    let plays = 0;
    let energy: number[] = [];
    while (state.screen.screen === "encounter" && turns < o.turns) {
      const legal = legalActions(g, state);
      const chosen = loopPolicy(g, state, legal, held, r);
      // A laid turn's fires count as its plays (rule 160's count for a game whose cards are laid in the turn's end).
      if (chosen.action.t === "endTurn" && chosen.action.payload !== "") {
        plays += firesOf(g, state, chosen.action.payload);
        if (plays > best.plays) best = { plays, energy, seed };
        if (plays >= o.stopAt) return best;
      }
      const res = step(g, state, chosen.action, { events: false });
      if (!res.ok) throw new Error(`legal action ${chosen.key} was rejected`);
      state = res.state;
      if (chosen.action.t === "play") {
        plays++;
        if (state.screen.screen === "encounter") energy.push(state.screen.enc.player.energy);
        if (plays > best.plays) best = { plays, energy, seed };
        if (plays >= o.stopAt) return best;
      }
      if (chosen.action.t === "endTurn") {
        turns++;
        plays = 0;
        energy = [];
      }
    }
  }
  return best;
}

export function loops(game: Game, set: LoopSet, o: ProbeOptions): boolean {
  return longestTurn(game, set, o).plays > LOOP_PLAYS;
}

/**
 * The smallest set that still loops: drops one card copy or relic at a time,
 * and turns upgraded cards back to their base face, while the set still
 * loops; repeats until nothing more can go.
 */
export function minimize(game: Game, set: LoopSet, o: ProbeOptions): LoopSet {
  let cur = set;
  for (let changed = true; changed; ) {
    changed = false;
    const tries: LoopSet[] = [
      ...cur.cards.map((_, i) => ({ cards: cur.cards.filter((__, j) => j !== i), relics: cur.relics })),
      ...cur.relics.map((_, i) => ({ cards: cur.cards, relics: cur.relics.filter((__, j) => j !== i) })),
      ...cur.cards.flatMap((c, i) => (c.upgraded ? [{ cards: cur.cards.map((d, j) => (j === i ? { ...d, upgraded: false } : d)), relics: cur.relics }] : [])),
    ];
    for (const t of tries) {
      if (loops(game, t, o)) {
        cur = t;
        changed = true;
        break;
      }
    }
  }
  return cur;
}

/** "night_owl + pick_the_lock+ x2 | hip_flask": card copies sorted, then relics. */
export function loopKey(set: LoopSet): string {
  const counts = new Map<string, number>();
  for (const c of set.cards) {
    const k = `${c.card}${c.upgraded ? "+" : ""}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const cards = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => (n > 1 ? `${k} x${n}` : k));
  const relics = [...set.relics].sort();
  return relics.length === 0 ? cards.join(" + ") : `${cards.join(" + ")} | ${relics.join(", ")}`;
}

/** Distinct cards (by id) and relics in a loop. */
export function loopSize(set: LoopSet): number {
  return new Set(set.cards.map((c) => c.card)).size + new Set(set.relics).size;
}

/** The energy a long turn gained over its last `window` plays. */
export function energyGained(p: TurnProbe, window = 20): number {
  const n = p.energy.length;
  return (p.energy[n - 1] ?? 0) - (p.energy[Math.max(0, n - 1 - window)] ?? 0);
}

export type SearchOptions = {
  readonly trials: number;
  readonly seed: number;
  /** Cards per random deck, at least and at most. */
  readonly minCards: number;
  readonly maxCards: number;
  /** Relics per random deck, at most. */
  readonly maxRelics: number;
  /** Chance each card is upgraded. */
  readonly upgraded: number;
};

export type FoundLoop = { readonly key: string; readonly set: LoopSet; readonly probe: TurnProbe; readonly seenFrom: number };

/** Random thin decks from every playable card and relic; each that loops is minimized, and loops are returned once each by key. */
export function findLoops(game: Game, s: SearchOptions, o: ProbeOptions): FoundLoop[] {
  const r = rand(s.seed);
  // A favor card lies apart from the deck and is gone once used (content.ts `favor`), so a deck that holds one is no deck of the game (Moult's jars, 2026-12-23).
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk" && c.favor !== true).map((c) => c.id);
  const relics = Object.values(game.content.relics).map((x) => x.id);
  const found = new Map<string, FoundLoop>();
  for (let i = 0; i < s.trials; i++) {
    const size = s.minCards + r.below(s.maxCards - s.minCards + 1);
    const deck: DeckEntry[] = Array.from({ length: size }, () => ({ card: cards[r.below(cards.length)]!, upgraded: r.chance(s.upgraded) }));
    const picked = new Set<RelicId>();
    // A game with no relics holds none (a pick from none was an undefined relic); the rolls are as before.
    for (let n = r.below(s.maxRelics + 1); n > 0 && relics.length > 0; n--) picked.add(relics[r.below(relics.length)]!);
    const set: LoopSet = { cards: deck, relics: [...picked] };
    if (!loops(game, set, o)) continue;
    const small = minimize(game, set, o);
    const key = loopKey(small);
    const hit = found.get(key);
    if (hit !== undefined) {
      found.set(key, { ...hit, seenFrom: hit.seenFrom + 1 });
      continue;
    }
    found.set(key, { key, set: small, probe: longestTurn(game, small, o), seenFrom: 1 });
  }
  return [...found.values()].sort((a, b) => b.seenFrom - a.seenFrom);
}

/** A deck entry from "pick_the_lock+" or "night_owl". */
export function parseEntry(text: string): DeckEntry {
  const upgraded = text.endsWith("+");
  return { card: cardId(upgraded ? text.slice(0, -1) : text), upgraded };
}
