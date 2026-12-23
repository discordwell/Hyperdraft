// A player that prices a card by playing its deck with it and without it. It never adds up a card's words.
//
// AT A CARD REWARD the deck is played as it would stand after each answer: with each card on offer, and passed with what a
// pass pays. A card is taken only where its deck beats the passed one twice, the second time on fresh rolls.
//
// IN A GAME WHOSE DECK IS CHOSEN FROM A COLLECTION (lineup.ts) a card comes in for another. The game puts one out by
// itself; the trials try the card in for that one, and in for the one they like least, and it is worth the better of the
// two. A card left at home fights as a pass does, so that is never better and is not played.
//   Two cards may work only together. Where no card on offer is plainly worth its place, each is tried again beside each
// card that is owned and at home.
//   Between fights the trials look at what each kind of card is worth, by the deck without it or with it (`Worths`), and
// the deck is made better by one swap at a time.
//   The best of many pairs or swaps is ahead by luck alone more often than not. So one of these has to be plainly ahead,
// and then win again on fresh rolls.
//
// It stands on contest.ts, which plays the trials, and on trial-draft.ts, whose numbers for a reward it keeps.
//
// A kit file (kit.ts).

import type { Action, ActionKey, ActNo, CardId, CardUid, Game, GameState, Observation, RunState } from "@yard/core";
import { createCard, step } from "@yard/core";
import type { Bot, BotOptions, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, mixString } from "../src/model.ts";
import { runChoice } from "../src/run-policy.ts";
import { trialSet } from "../src/trials.ts";
import type { Fought, Rival, Round, Terms } from "./contest.ts";
import { Contests, Worths, changeOf, dealtAs, downOf, kindOf, leader } from "./contest.ts";
import { atHome, movesHere, withHome } from "./lineup.ts";
import type { Foe, Tier, TrialDraftNumbers } from "./trial-draft.ts";
import { LOOK, TRIAL_DRAFT, actIsOver, foesAhead, withMore } from "./trial-draft.ts";

export type DeckTrialsNumbers = {
  /** The trials at a reward: pilot, rounds, foes and copies as trial-draft.ts has them. */
  readonly reward: TrialDraftNumbers;
  /** A deck that won is tried again on fresh rolls, for as many rounds as it had and this many at the least; 0 for no second look. */
  readonly again: number;
  /** What a pass pays is spread over this many fights; a coin is worth this part of a full health bar. */
  readonly pay: { readonly fights: number; readonly coin: number };
  /**
   * Between fights: how far cards lie apart in worth before any trial (a standard deviation), the kinds of card looked at
   * in one stop and the rounds of that; the most swaps at one stop, how many cards of each side are tried, and their
   * rounds; the foes; and the trials' share of the work of the run's own fights.
   */
  readonly swap: { readonly spread: number; readonly kinds: number; readonly look: number; readonly most: number; readonly tried: number; readonly least: number; readonly rounds: number; readonly weigh: Readonly<Record<Tier, number>>; readonly share: number };
  /**
   * Pairs with a card at home: the most tried at one reward (0 for none) and how many of them fight on after their first
   * round; the rounds of that, at the least and the most; how many standard errors behind a pair drops out. Two rounds
   * cannot settle it, so a question once asked is played to its end, whatever it costs, and the next one waits until all
   * of them together have had no more than `share` of the work of the run's own fights.
   */
  readonly pairs: { readonly most: number; readonly kept: number; readonly least: number; readonly rounds: number; readonly behind: number; readonly share: number };
};

export const DECK_TRIALS: DeckTrialsNumbers = {
  reward: TRIAL_DRAFT,
  again: 2,
  pay: { fights: 6, coin: 1 / 400 },
  swap: { spread: 0.06, kinds: 6, look: 4, most: 2, tried: 2, least: 4, rounds: 16, weigh: { normal: 0.5, elite: 1, boss: 2 }, share: 0.5 },
  pairs: { most: 24, kept: 3, least: 4, rounds: 24, behind: 0.5, share: 0.5 },
};

/** What one question's trials came to, for a tool that wants to see it. */
export type DeckTried = {
  readonly about: "reward" | "pairs" | "look" | "swap" | "again";
  readonly act: ActNo;
  readonly decks: readonly { readonly name: string; readonly scores: readonly number[] }[];
  readonly foes: readonly string[];
  readonly fights: number;
  readonly work: number;
  readonly won: string;
};

type Take = Extract<Action, { t: "takeCard" }>;
/**
 * An answer to a reward: a card, or none (`take` null), in for those the trials like least or as the game puts it, and
 * with a card at home brought in beside it.
 */
type Answer = Rival & { readonly take: Take | null; readonly key: ActionKey; readonly forWorst: boolean; readonly beside: CardUid | null };

const after = (game: Game, state: GameState, action: Action): GameState => {
  const r = step(game, state, action, { events: false });
  if (!r.ok) throw new Error(`a trial's ${action.t} was refused`);
  return r.state;
};

/** Settings still to make, one a decision, by a run that owns just these cards. */
type Owed = { readonly keys: readonly ActionKey[]; readonly owns: string };
const NOTHING: Owed = { keys: [], owns: "" };

/** The cards the run owns, at home and in the deck. */
const owned = (run: RunState): string => Object.values(run.deck).map((c) => `${c.uid}${c.card}`).join();

type Asked = "reward" | "pairs" | "swap";
/** The work of the run's own fights and of each question's trials, in search steps. */
type Work = Readonly<Record<"fights" | Asked, number>>;
const NO_WORK: Work = { fights: 0, reward: 0, pairs: 0, swap: 0 };

const same = (a: ReadonlySet<CardUid>, b: ReadonlySet<CardUid>): boolean => a.size === b.size && [...a].every((c) => b.has(c));

/** So many standard errors behind is plainly behind. */
const PLAIN = 1.96;

/** The same deck with nothing fought. */
const afresh = <R extends Rival>(r: R): R => ({ ...r, scores: [] });

/** `make` asked once for each round. */
function onceARound(make: (r: Round) => GameState): (r: Round) => GameState {
  const made = new Map<number, GameState>();
  return (r) => {
    let s = made.get(r.k);
    if (s === undefined) made.set(r.k, (s = make(r)));
    return s;
  };
}

export class DeckTrialsBot implements Bot {
  readonly name: string;
  /** Called after each question's trials. */
  onTried: ((t: DeckTried) => void) | null = null;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly o: BotOptions;
  private readonly n: DeckTrialsNumbers;
  private readonly contests: Contests;
  private worths: Worths;
  private act: ActNo | null = null;
  /** The work of the run's own fights and of its trials, in search steps. */
  private work = NO_WORK;
  private fights = 0;
  private fighting = false;
  private owed: Owed = NOTHING;
  /** How many fights the run had fought as its deck was last looked at. */
  private lookedAt = -1;

  constructor(game: Game, inner: Bot, o: BotOptions, n: DeckTrialsNumbers = DECK_TRIALS) {
    this.game = game;
    this.inner = inner;
    this.o = o;
    this.n = n;
    this.name = `${inner.name}, deck by trials`;
    this.contests = new Contests(game, o, n.reward.pilot);
    this.worths = new Worths(n.swap.spread);
  }

  reset(): void {
    this.inner.reset();
    this.contests.reset();
    this.worths = new Worths(this.n.swap.spread);
    this.act = null;
    this.work = NO_WORK;
    this.fights = 0;
    this.fighting = false;
    this.owed = NOTHING;
    this.lookedAt = -1;
  }

  get worked(): Work {
    return this.work;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const { screen } = obs;
    const own = this.inner.decide(obs, model);
    const fighting = screen.view === "encounter";
    if (fighting && !this.fighting) {
      this.fights++;
      this.worths.age(0.1);
    }
    if (obs.run.act !== this.act) this.worths.age(1);
    this.act = obs.run.act;
    this.fighting = fighting;
    if (fighting) {
      this.work = { ...this.work, fights: this.work.fights + own.steps + LOOK };
      return own;
    }
    const state = model.sample(0);
    if (screen.view === "board" && this.owed.keys.length === 0 && this.lookedAt !== this.fights) {
      this.lookedAt = this.fights;
      this.owed = { keys: this.better(state, mix(mixString("deck-trials/swap"), model.key)), owns: owned(state.run) };
    }
    // Whoever plays this player may have answered the reward otherwise. A setting the screen does not list is dropped, and all after it.
    const [next, ...rest] = this.owed.owns === owned(state.run) ? this.owed.keys : [];
    const listed = next !== undefined && "settings" in screen && screen.settings?.some((s) => s.key === next) === true;
    if (listed) {
      this.owed = { ...this.owed, keys: rest };
      return { key: next, steps: 0, search: null };
    }
    if (screen.view === "board") this.owed = NOTHING;
    if (screen.view !== "reward" || screen.choice.choice !== "card") return own;
    // Where the player's own choice is no card and no pass (a module's act on the same screen), it goes first.
    if (!own.key.startsWith("takeCard:") && own.key !== "skipCard") return own;
    const answer = this.choose(obs, state, mix(mixString("deck-trials"), model.key));
    if (answer === null) return own;
    this.owed = answer.owed;
    return { key: answer.key, steps: 0, search: null };
  }

  // -------------------------------------------------------------------------
  // A card reward

  /** The answer and the settings that go with it; null where the trials have nothing to say. */
  private choose(obs: Observation, state: GameState, key: number): { readonly key: ActionKey; readonly owed: Owed } | null {
    const { game } = this;
    const { reward: n, again, pairs } = this.n;
    const takes = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [{ key: l.key, take: l.action }] : []));
    const skip = obs.legal.find((l) => l.action.t === "skipCard");
    if (skip === undefined || takes.length === 0) return null;
    const now = state.run.act;
    const foes = [...this.foesHere(state), ...foesAhead(game, state.run).filter((f) => f.act > now && f.act - now < n.more.length)].filter((f) => n.weigh[f.tier] > 0);
    const home = [...atHome(game, state.run)];
    const taken = after(game, state, takes[0]!.take);
    const free = [...new Set([...atHome(game, taken.run), ...this.mayGo(taken)])].filter((c) => state.run.deck[c] !== undefined && !home.includes(c));
    const known = free.some((c) => !this.worths.unknown(kindOf(state, c)));

    const found = onceARound((r) => withMore(game, state, r.more, mix(key, r.k)));
    const passed = onceARound((r) => after(game, found(r), skip.action));
    const pass: Rival = { name: skip.key, scores: [], pays: this.paid(state, after(game, state, skip.action)) * n.copies, stands: (r) => dealtAs(game, passed(r), passed(r)) };
    const none = { key: skip.key, take: null };
    const answer = (t: (typeof takes)[number] | typeof none, forWorst: boolean, beside: CardUid | null): Answer => {
      const at = onceARound((r) => {
        const from = t.take === null ? passed(r) : after(game, withCopies(found(r), t.take.card, n.copies - 1), t.take);
        return forWorst ? this.forWorst(from, atHome(game, passed(r).run), free, beside) : from;
      });
      return {
        ...t, forWorst, beside, scores: [], pays: t.take === null ? pass.pays : 0,
        name: `${t.key}${forWorst ? " for the worst" : ""}${beside === null ? "" : ` beside ${beside}`}`,
        stands: (r) => dealtAs(game, at(r), passed(r)),
        // Two cards that came in together say nothing of either.
        ...(beside === null || t.take === null ? { change: (r: Round) => changeOf(game, at(r), passed(r)) } : {}),
      };
    };

    let from = 0;
    /** The best of the passed deck and these, after so many rounds; null for the pass, or where no fight could be fought. */
    const best = (about: DeckTried["about"], on: Asked, of: readonly Answer[], rounds: Pick<Terms, "least" | "most" | "enough"> & { readonly behind?: number }, work: number): { readonly lead: Answer | null; readonly left: readonly Rival[]; readonly rounds: number } => {
      pass.scores.length = 0;
      const c = this.ask(about, [pass, ...of], { ...n, ...rounds, key, from, now, foes, work }, on);
      from += rounds.most;
      return { lead: c.rounds.length === 0 ? null : this.liked(c.left, pass, obs), left: c.left, rounds: c.rounds.length };
    };
    /** `won`, where it leads these again on fresh rolls. */
    const twice = (on: Asked, won: Answer, others: readonly Answer[], fought: number): Answer | null => {
      if (again === 0) return won;
      const a = afresh(won);
      const rounds = Math.max(again, fought);
      return best("again", on, [...others, a], { least: rounds, most: rounds }, 0).lead === a ? a : null;
    };

    const singly = takes.map((t) => answer(t, false, null));
    // Where the game itself sends home the one the trials like least, it is one deck and not two.
    const worst = !known ? [] : takes.filter((t) => {
      const real = after(game, state, t.take);
      return !same(atHome(game, real.run), atHome(game, this.forWorst(real, new Set(home), free, null).run));
    });
    const alone = best("reward", "reward", [...singly, ...worst.map((t) => answer(t, true, null))], n, this.may("reward", n.share));
    if (alone.rounds === 0) return null;
    let lead = alone.lead === null ? null : twice("reward", alone.lead, [], alone.rounds);

    if (home.length > 0 && free.length > 0 && !(lead !== null && this.plainly(lead, pass)) && this.may("pairs", pairs.share) > 0) {
      // Each card at home is tried in beside no new one as well: what that alone does is not the new card's.
      const beside = this.bestFirst(state, home).slice(0, Math.floor(pairs.most / (takes.length + 1)));
      const tried = beside.flatMap((h) => [none, ...takes].map((t) => answer(t, true, h)));
      best("pairs", "pairs", tried, { least: 1, most: 1 }, 0);
      const kept = tried
        .filter((a) => a.take !== null && a.scores.length > 0 && !this.plainly(pass, a))
        .sort((a, b) => b.scores[0]! - a.scores[0]!)
        .slice(0, pairs.kept)
        .map((a) => ({ ...afresh(a), behind: pairs.behind }));
      if (kept.length > 0) {
        const others = (hs: readonly (CardUid | null)[]): Answer[] => [...new Set(hs)].map((h) => answer(none, true, h)).concat(lead === null ? [] : [afresh(lead)]);
        const isPair = (r: Rival): boolean => kept.some((a) => a === r);
        // The best of so many is ahead by luck alone more often than not: all the others have to be plainly behind.
        const settled = (left: readonly Rival[]): boolean => left.every(isPair);
        const enough = (left: readonly Rival[]): boolean => settled(left) || !left.some(isPair);
        const pair = best("pairs", "pairs", [...others(kept.map((a) => a.beside)), ...kept], { least: pairs.least, most: pairs.rounds, behind: PLAIN, enough }, Infinity);
        if (pair.lead !== null && settled(pair.left)) lead = twice("pairs", pair.lead, others([pair.lead.beside]), pair.rounds) ?? lead;
      }
    }
    if (lead === null) return { key: skip.key, owed: NOTHING };
    // The same deck in the run itself, where there is one of the card and none that may still be found.
    const real = after(game, state, lead.take ?? skip.action);
    const keys = lead.forWorst ? withHome(game, real, atHome(game, this.forWorst(real, new Set(home), free, lead.beside).run))?.keys : [];
    return { key: lead.key, owed: { keys: keys ?? [], owns: owned(real.run) } };
  }

  /** Of the decks still in it the best, null for the pass; among cards too close to tell apart, the one the player itself likes best. */
  private liked(left: readonly Rival[], pass: Rival, obs: Observation): Answer | null {
    const lead = leader(left);
    if (lead === pass) return null;
    if ((lead as Answer).take === null) return lead as Answer;
    const near = left.filter((r): r is Answer => {
      if (r === pass || (r as Answer).take === null) return false;
      const d = this.contests.ahead(lead, r);
      return r === lead || d.mean < this.n.reward.alike * d.se;
    });
    const first = runChoice(this.game, obs, this.o.run, this.o.variant).find((s) => near.some((r) => r.key === s.legal.key))?.legal.key;
    return leader(near.filter((r) => first === undefined || r.key === first));
  }

  private plainly(a: Rival, b: Rival): boolean {
    const d = this.contests.ahead(a, b);
    return d.mean > PLAIN * d.se;
  }

  /** What a pass pays, as a card's worth in one fight. */
  private paid(before: GameState, passed: GameState): number {
    const { fights, coin } = this.n.pay;
    const healed = (passed.run.hp - before.run.hp) / before.run.maxHp;
    return Math.max(0, healed + (passed.run.gold - before.run.gold) * coin) / fights;
  }

  // -------------------------------------------------------------------------
  // The deck chosen from a collection

  /** The cards that may go home for another, where a card is at home in `state`; none where the deck is not chosen. */
  private mayGo(state: GameState): readonly CardUid[] {
    const come = movesHere(this.game, state).find((m) => m.to === "deck");
    return come === undefined ? [] : movesHere(this.game, come.after).flatMap((m) => (m.to === "home" && m.card !== come.card ? [m.card] : []));
  }

  /**
   * `from`, where the game has just put a card in for others of `free`, with those back in and as many of the cards the
   * trials like least out instead; `beside` in as well, for one more. As it is where the module does not allow it.
   * `was`: who stayed at home before.
   */
  private forWorst(from: GameState, was: ReadonlySet<CardUid>, free: readonly CardUid[], beside: CardUid | null): GameState {
    const home = atHome(this.game, from.run);
    const want = new Set([...home].filter((c) => c !== beside && (was.has(c) || !free.includes(c))));
    for (const c of [...this.bestFirst(from, free.filter((c) => !was.has(c)))].reverse()) if (want.size < home.size) want.add(c);
    return withHome(this.game, from, want)?.state ?? from;
  }

  /** The cards by what the trials say they are worth; of two alike the one their pilot plays more often, then the newer. */
  private bestFirst(state: GameState, cards: readonly CardUid[]): CardUid[] {
    const worth = (c: CardUid): number => this.worths.of(kindOf(state, c)).mean;
    const plays = (c: CardUid): number => this.contests.playsOf(state.run.deck[c]!.card);
    return [...cards].sort((a, b) => worth(b) - worth(a) || plays(b) - plays(a) || b - a);
  }

  /** The settings that make the deck better, by one swap at a time while a swap wins its trials twice. */
  private better(state: GameState, key: number): readonly ActionKey[] {
    const { game } = this;
    const { swap, reward, again } = this.n;
    const free = this.mayGo(state);
    if (free.length === 0 || this.may("swap", swap.share) <= 0) return [];
    const now = state.run.act;
    let from = 0;
    let deck = state;
    const keys: ActionKey[] = [];
    /** Whether the deck as it is or one of `others` does best over so many rounds; null for as it is. */
    const best = <R extends Rival>(about: DeckTried["about"], others: readonly R[], least: number, most: number): { readonly lead: R | null; readonly plain: boolean; readonly rounds: number } => {
      const as = deck;
      const stay: Rival = { name: "stay", pays: 0, scores: [], stands: () => dealtAs(game, as, as) };
      const foes = this.foesHere(deck).filter((f) => swap.weigh[f.tier] > 0);
      const c = this.ask(about, [stay, ...others], { key, from, now, foes, least, most, behind: about === "look" ? Infinity : PLAIN, weigh: swap.weigh, more: [0], work: this.may("swap", swap.share) }, "swap");
      from += most;
      const lead = c.rounds.length === 0 ? stay : leader(c.left);
      return { lead: others.find((r) => r === lead) ?? null, plain: !c.left.includes(stay), rounds: c.rounds.length };
    };
    const rival = (name: string, at: GameState): Rival => {
      const as = deck;
      return { name, pays: 0, scores: [], stands: () => dealtAs(game, at, as), change: () => changeOf(game, at, as) };
    };

    // What the kinds nothing is known of are worth: the deck without one that is in it, or with one that is at home.
    const home = [...atHome(game, state.run)];
    const kinds = new Map([...home, ...free].map((c) => [kindOf(state, c), c]));
    const looks = [...kinds].filter(([kind]) => this.worths.unknown(kind)).slice(0, swap.kinds).flatMap(([kind, c]) => {
      const { [c]: _gone, ...rest } = state.run.deck;
      const at = home.includes(c) ? movesHere(game, state, (x) => x === c)[0]?.after : { ...state, run: { ...state.run, deck: rest } };
      return at === undefined ? [] : [rival(`${home.includes(c) ? "with" : "without"} ${kind}`, at)];
    });
    if (looks.length > 0) best("look", looks, swap.look, swap.look);

    const one = (cards: readonly CardUid[]): CardUid[] => cards.filter((c, i) => cards.findIndex((x) => kindOf(deck, x) === kindOf(deck, c)) === i).slice(0, swap.tried);
    for (let i = 0; i < swap.most && this.may("swap", swap.share) > 0; i++) {
      const at = [...atHome(game, deck.run)];
      const worth = (c: CardUid): number => this.worths.of(kindOf(deck, c)).mean;
      const swaps = one(this.bestFirst(deck, at)).flatMap((a) =>
        one(this.bestFirst(deck, this.mayGo(deck)).reverse()).flatMap((b) => {
          const made = worth(a) > worth(b) ? withHome(game, deck, new Set(at.filter((c) => c !== a).concat(b))) : null;
          return made === null ? [] : [{ ...rival(`${kindOf(deck, a)} for ${kindOf(deck, b)}`, made.state), made }];
        }),
      );
      if (swaps.length === 0) break;
      const { lead, plain, rounds } = best("swap", swaps, swap.least, swap.rounds);
      // The game's own line-up is seldom bad: a swap has to be plainly ahead of it.
      if (lead === null || !plain || (again > 0 && best("again", [afresh(lead)], rounds, rounds).lead === null)) break;
      keys.push(...lead.made.keys);
      deck = lead.made.state;
    }
    return keys;
  }

  // -------------------------------------------------------------------------

  /** A contest, what it says of its cards kept, and its work put down to `on`. */
  private ask(about: DeckTried["about"], rivals: readonly Rival[], terms: Terms, on: Asked): Fought<Rival> {
    const c = this.contests.fight(rivals, terms);
    this.work = { ...this.work, [on]: this.work[on] + c.work };
    const [first, ...others] = rivals;
    const [round] = c.rounds;
    if (round !== undefined) {
      for (const r of others) {
        if (r.change === undefined) continue;
        const d = this.contests.ahead(r, first!);
        this.worths.learn(r.change(round), d.mean - r.pays + first!.pays, d.se);
      }
    }
    this.onTried?.({ about, act: terms.now, decks: rivals.map((r) => ({ name: r.name, scores: [...r.scores] })), foes: c.rounds.map((r) => r.foe.case), fights: c.fights, work: c.work, won: round === undefined ? "" : leader(c.left).name });
    return c;
  }

  /** The foes this act still holds for the run, by its map or its leads, its boss among them; none once that is beaten. */
  private foesHere(state: GameState): Foe[] {
    if (actIsOver(this.game, state.run)) return [];
    const tier = { plain: "normal", hard: "elite", boss: "boss" } as const;
    return trialSet(this.game, state).trials.flatMap((t) => (t.role === "ready" ? [] : [{ case: t.caseId, act: state.run.act, tier: tier[t.role] }]));
  }

  /** The work a question may take: its share of the run's own fights so far, and of a few still to come. */
  private may(of: Asked, share: number): number {
    return share * this.work.fights * (1 + this.n.reward.ahead / Math.max(1, this.fights)) - this.work[of];
  }
}

function withCopies(state: GameState, card: CardId, n: number): GameState {
  if (n <= 0) return state;
  const head = state.screen.screen === "reward" ? state.screen.queue[0] : undefined;
  const tier = head?.choice === "card" ? (head.options.find((o) => o.card === card)?.tier ?? 0) : 0;
  const run: RunState = structuredClone(state.run);
  for (let i = 0; i < n; i++) createCard(run, card, tier, "run", "sim/deck-trials/copy" as Parameters<typeof createCard>[4]);
  return { ...state, run };
}
