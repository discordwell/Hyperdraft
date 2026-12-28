// THE DECK A RUN IS BECOMING. What an answer between two fights is worth shows in the fights still to come, and those are not
// fought with today's deck: by an act's end it has more cards, taken because they go with the others, and better ones. A
// card that makes others stronger, or that draws them, is worth what those are. So before a trial fight the deck is grown as
// the run would grow it, as fast as runs of this game do (pace.ts): by offers rolled as the game rolls them, of which somebody
// who knows such games takes what goes with this deck (genre.ts), the answer on trial in it; by the worst cards going; and by
// cards made better.
//
// It reads what a person can: the deck, the game's pool and its odds, the map. No roll of the run's own seed is read.
//
// A kit file (kit.ts).

import type { ActNo, CardInstance, CardOrigin, Game, GameState, RunState } from "@yard/core";
import * as core from "@yard/core";
import { createCard, rollCardOffer, seed } from "@yard/core";
import { mix, mixString, unit } from "../src/model.ts";
import type { Faces } from "./faces.ts";
import { Mind } from "./genre.ts";
import type { Pace } from "./pace.ts";

/** What a deck goes through before a fight still to come: the act of each part of the way, and what it brings there on the mean. */
export type Growth = readonly (Pace & { readonly act: ActNo })[];

const OFFER = mixString("becoming/offer"), RAISE = mixString("becoming/raise"), GONE = mixString("becoming/gone");
const AT = "sim/becoming";

/** The fights of the act the run stands in, by a way over its map taken at random, the last one too: all of them, and those still ahead. */
export function fightsOf(game: Game, run: RunState): { readonly act: number; readonly ahead: number } {
  const rules = game.content.map, map = run.map;
  if (rules === undefined) return { act: game.content.economy.daysPerAct, ahead: Math.max(0, game.content.economy.daysPerAct - run.day + 1) };
  // Before the first map is made: every second stop a fight.
  if (map === undefined) return { act: rules.rows / 2 + 1, ahead: rules.rows / 2 + 1 };
  const here = map.act === run.act ? (map.stops.find((s) => s.id === map.at)?.row ?? -1) : -1;
  // A kind the map hides is told by its odds alone, and those are nearly always a fight's.
  const fights = (kind: string): boolean => { const does = rules.kinds[kind]?.does; return does === undefined || does.does === "fight"; };
  const rows = new Map<number, { n: number; fights: number }>();
  for (const s of map.stops) {
    const r = rows.get(s.row) ?? { n: 0, fights: 0 };
    rows.set(s.row, { n: r.n + 1, fights: r.fights + (fights(s.kind) ? 1 : 0) });
  }
  let act = 0, ahead = 0;
  for (const [row, r] of rows) {
    act += r.fights / r.n;
    if (row > here) ahead += r.fights / r.n;
  }
  return { act, ahead };
}

/** What the run's deck goes through before a fight `part` of the way through the act `acts` after this one, 1 being its boss, at the game's `pace`. */
export function growthTo(game: Game, run: RunState, pace: readonly Pace[], acts: number, part: number): Growth {
  const { act, ahead } = fightsOf(game, run), left = Math.min(1, (acts === 0 ? Math.max(0, ahead - 1) * part : ahead) / Math.max(1, act));
  return Array.from({ length: acts + 1 }, (_, i) => {
    const its = pace[Math.min(run.act + i, pace.length) - 1]!, share = i === 0 ? left : i < acts ? 1 : part;
    return { act: (run.act + i) as ActNo, cards: its.cards * share, gone: its.gone * share, raises: its.raises * share };
  });
}

/**
 * `state` with its deck grown so far, on the rolls `key` names. Everything it draws lots for is named by the card's place (its
 * `origin`), and a card taken lies where any other taken at that offer would: so two answers that leave decks of one mind are
 * offered and take the same, the same cards are made better, and all of it is dealt alike.
 */
export function grown(game: Game, faces: Faces, state: GameState, growth: Growth, key: number): GameState {
  const run: RunState = structuredClone(state.run), mind = new Mind(faces.reading);
  const deck = () => Object.values(run.deck).filter((c) => c.lifetime === "run");
  /** A part of a card comes as often as not: by lot, so that the mean is right. */
  const whole = (n: number, lot: number): number => Math.floor(n + unit(mix(key, lot)));
  growth.forEach(({ act, cards }, i) => {
    for (let j = 0, n = whole(cards, mix(OFFER, i)); j < n; j++) {
      const at = `${AT}/${act}/${j}`, then = { ...run, act, seed: seed(mix(key, OFFER, i, j)) }, offer = rollCardOffer(game, then, at as Parameters<typeof rollCardOffer>[2], "normal"), had = deck().map((c) => faces.of(c));
      // Each common offered makes a rare likelier in the next offer, as in a run.
      run.rarePity = then.rarePity;
      mind.saw(offer.map((c) => faces.of(c)));
      mind.think(had);
      const [best] = offer.map((c) => ({ c, worth: mind.worth(faces.of(c), had) })).sort((a, b) => b.worth - a.worth);
      if (best === undefined) continue;
      const uid = createCard(run, best.c.card, best.c.tier, "run", AT as Parameters<typeof createCard>[4]);
      run.deck[uid] = { ...run.deck[uid]!, origin: at as CardOrigin };
    }
  });
  // Some cards no run can lose, and a module may count on them: the game says which may go.
  const { removable } = core as { readonly removable?: typeof core.removable };
  const sum = (of: (p: Pace) => number): number => growth.reduce((n, p) => n + of(p), 0);
  for (let i = 0, n = whole(sum((p) => p.gone), GONE); i < n; i++) {
    const may = new Set(removable?.(game, run).map((c) => c.uid)), worst = byWorth(faces, mind, deck()).filter(({ c }) => may.has(c.uid)).at(-1);
    if (worst !== undefined) delete run.deck[worst.c.uid];
  }
  // Each card waits for its next tier, the shorter the more it is worth to the deck; the first so many are the ones made better.
  const top = (core as { readonly topTier?: typeof core.topTier }).topTier?.(game) ?? 1;
  const waits = byWorth(faces, mind, deck()).filter(({ c }) => game.content.cards[c.card]!.type !== "junk").flatMap(({ c, worth }) => {
    const pull = Math.max(0.1, worth + 1) ** 2;
    let at = 0;
    return Array.from({ length: Math.max(0, top - c.tier) }, (_, n) => ({ uid: c.uid, at: (at -= Math.log(1 - unit(mix(key, RAISE, mixString(c.origin), n))) / pull) }));
  });
  for (const { uid } of waits.sort((a, b) => a.at - b.at).slice(0, whole(sum((p) => p.raises), RAISE))) run.deck[uid] = { ...run.deck[uid]!, tier: run.deck[uid]!.tier + 1 };
  return { ...state, run };
}

/** The cards of a deck by what each is worth to the rest of it, the best first. */
function byWorth(faces: Faces, mind: Mind, deck: readonly CardInstance[]): readonly { readonly c: CardInstance; readonly worth: number }[] {
  const faced = deck.map((c) => faces.of(c));
  mind.think(faced);
  return deck.map((c, i) => ({ c, worth: mind.worth(faced[i]!, faced.filter((_, j) => j !== i)) })).sort((a, b) => b.worth - a.worth);
}
