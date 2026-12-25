// Players with habits (2026-12-22): any player of the sim with the habits of a strong person laid on top, so a game can be
// tuned for a person who plays that way. A searching player weighs its rests, its forks and its gifts by its own table,
// and may heal at nearly every rest or go round every hard fight; and it knows every foe before it meets it.
//
// `--habits bold` does three things the other way:
//
//   rest  at a stop that offers a heal or better cards, it makes cards better
//   hard  with a hard fight and an easier way both open, it takes the hard fight
//   gift  it takes every gift with a catch: something good that costs health or leaves something that hurts
//
// `--habits full` is the whole person, for any game, on a map or on a board of leads:
//
//   rest  makes cards better at about 82 of 100 rests of a run, heals more often the more it is hurt, never at full health
//         (on a board, where the player under it takes a day off to rest or study: which of the two)
//   hard  takes the hard fight at 86 of 100 such forks, however hurt (on a board: a hard lead, on the last day it is open)
//   gift  takes every gift that may be left, and never hands one back. One it took in this act and is offered again is the
//         player's own choice: nobody presses the button beside every fight each time because it gives something. So is a
//         trade, an act that takes a card or a trophy the run holds: a card sold is no gift (Last Train's auctions)
//   pass  passes 15, 29 and 47 of 100 card rewards in acts 1, 2 and 3, and takes the card the player under it likes best
//         from the others
//   meet  does not know a foe's own rule in its first fight against it (first-meeting.ts)
//
// `--habits full-gift` is the whole person without one of these, or more ("full-pass-meets"): there the player under it
// does as it likes, so two rows of runs say what that habit costs. `--habits giftless` is the whole person but for one
// thing: it walks past every gift, so the two played over the same seeds say what the gifts are worth.
//
// `--habits newcomer` goes on somebody new (`--bot greedy --draft random`): it does not know a foe's own rule in its first
// fight against it, and it lays a source of mana whenever it can.
//
// But for that source the habits pick nothing themselves. At those decisions they take the other side out of the legal actions, and the
// player under them chooses among what is left by its own lights (which hard fight, which gift, which card), so they sit
// on any player the flags name, `--bot random`, `--route random` and the lookahead's module acts among them. That
// player's rollouts play on without the habits, so its every other decision is its own, state for state.
//
// WHICH OFFERS IT PASSES. The ones the player under it likes least, not any by chance. A roll passes the best card of a
// run as often as the worst, and a deck that skips half of act 3 at random is a worse deck than any person builds who
// skips half of it. So an offer is held against others the same fight could have paid (core rollCardOffer, on made-up
// rolls), the player under it says of each pair which it would take from, and the offer is passed when it stands in the
// act's lowest share. A player that likes all cards alike (a game whose cards its table cannot tell apart) passes by
// chance, at the same share.
//
// A ROLL is keyed by the screen it is made on (`placeAt`: where the run stands, what it holds and what it may do there)
// and the salt, so a run plays the same way twice, and another salt plays the seed another way. It is keyed by no word a
// screen says, so a start played on two builds goes the same way up to what the later one does differently: keyed by all of
// the screen, a card told in other words made it another run. Like every bot, it never sees the seed. `bold` rolls nothing.
//
// A kit file: it runs in builds from before it, on their own players.

import * as core from "@yard/core";
import type { Action, CardId, Game, HubView, LegalAction, Mechanic, Observation, RngKey } from "@yard/core";
import { cloneState, legalAction, observe, rollCardOffer } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, mixString, publicModel, unit } from "../src/model.ts";
import * as runPolicy from "../src/run-policy.ts";
import { Meetings } from "./first-meeting.ts";
import type { Habit, Habits, HabitsName } from "./habits-rule.ts";
import { habitsOf, isCareful, knows, passes, placeOf } from "./habits-rule.ts";
import { hardLeads } from "./kit-record.ts";

export type { Habit, HabitsName } from "./habits-rule.ts";
export { HABITS, isHabits } from "./habits-rule.ts";

/** The game's modules. The oldest builds do not list them, and none of theirs acts between fights (this is a kit file, kit.ts). */
const modulesOf = (game: Game): readonly Mechanic[] => (core as { readonly modulesOf?: typeof core.modulesOf }).modulesOf?.(game) ?? [];

/** The build's own `stopActs`. A build from before it has no act that stands in a rest's place, so there are none to find (this is a kit file, kit.ts). */
const stopActs = (obs: Observation): Observation["legal"] => (runPolicy as { readonly stopActs?: typeof runPolicy.stopActs }).stopActs?.(obs) ?? [];

/** A decision a habit is about, with both its sides open: the bold acts and the careful ones. The screen's other acts are in neither. */
export type Crossing = { readonly habit: Habit; readonly bold: readonly LegalAction[]; readonly careful: readonly LegalAction[] };

/** The gifts a run took: each one's name, and the act it was last taken in. */
type Held = ReadonlyMap<string, number>;

const NONE: Held = new Map();

/** The decision a habit is about on this screen; null where there is none, or only one side of it is open. */
export function crossingAt(game: Game, obs: Observation, habits: HabitsName = "bold", held: Held = NONE): Crossing | null {
  const who = habitsOf(habits);
  const everywhere = who.everywhere === true;
  const onBoard = everywhere && obs.run.map === undefined;
  return (
    (who.gift === undefined ? null : ((everywhere ? anyGiftAt(game, obs, held) : null) ?? giftAt(game, obs, held))) ??
    (who.rest === undefined || onBoard ? null : restAt(obs)) ??
    (who.hard === undefined ? null : onBoard ? leadAt(game, obs) : forkAt(game, obs))
  );
}

const crossing = (habit: Habit, bold: readonly LegalAction[], careful: readonly LegalAction[]): Crossing | null => (bold.length > 0 && careful.length > 0 ? { habit, bold, careful } : null);

/** The legal actions `is` holds of, and the others. */
function split(legal: readonly LegalAction[], is: (l: LegalAction) => boolean): readonly [LegalAction[], LegalAction[]] {
  return [legal.filter(is), legal.filter((l) => !is(l))];
}

/** What the modules offer on this screen, in their own words. */
const hubOn = ({ screen }: Observation): readonly HubView[] => (screen.view === "board" || screen.view === "reward" ? (screen.hub ?? []) : []);

/** Whether a module's act between fights says it is a gift with a catch (core `HubActs.trap`). */
const isTrap = (game: Game, { action }: LegalAction): boolean => action.t === "mech" && modulesOf(game).find((m) => m.id === action.id)?.hub?.trap?.(game, action.payload) === true;

/**
 * A gift with a catch, and leaving it: a module's act between fights that says it is one and that the run has not taken
 * in this act, or a boss's relic where it may be left (the tier of relics that each come with a price of their own).
 */
function giftAt(game: Game, obs: Observation, held: Held): Crossing | null {
  const { screen, legal } = obs;
  if (screen.view === "encounter") return null;
  const taken = new Set(hubOn(obs).filter((h) => held.get(h.name) === obs.run.act).map((h) => h.key));
  // A module's act answers no choice: what else the screen offers is still there once the gift is taken.
  const act = crossing("gift", ...split(legal, (l) => isTrap(game, l) && !taken.has(l.key)));
  if (act !== null || screen.view !== "reward" || screen.choice.choice !== "bossRelic") return act;
  return crossing("gift", legal.filter((l) => l.action.t === "takeRelic"), legal.filter((l) => l.action.t === "leaveRelic"));
}

/** What a module offers between fights that the run may leave: the gifts, and the acts that hand one back. */
type Offered = { readonly gifts: readonly HubView[]; readonly backs: readonly HubView[] };

/**
 * What the modules offer that gives something and may be left, because its module says so (core `HubActs.leave`) or lists
 * a way out among its acts, one that gives nothing ("Walk on"). An act in a rest's place is one side of the rest: no such
 * offer, and no way out of one.
 */
function leavable(game: Game, obs: Observation): readonly HubView[] {
  const hub = hubOn(obs).filter((h) => h.instead !== true);
  const mayLeave = (by: string): boolean => hub.some((h) => h.by === by && h.gives === undefined) || modulesOf(game).find((m) => m.id === by)?.hub?.leave !== undefined;
  return hub.filter((h) => h.gives !== undefined && mayLeave(h.by));
}

/**
 * The offers that are trades: taking one costs a card or a trophy the run holds (a sale, a card burned or swapped). No
 * module marks them and their words differ, so each is taken on a sample to see.
 */
function tradesAt(obs: Observation, { game, sample }: PublicModel): ReadonlySet<LegalAction> {
  const offers = new Set(leavable(game, obs).map((h) => h.key));
  if (offers.size === 0) return new Set();
  const now = sample(0);
  const costsOne = ({ action }: LegalAction): boolean => {
    const then = core.step(game, now, action, { events: false });
    return then.ok && (Object.keys(now.run.deck).some((uid) => !(uid in then.state.run.deck)) || now.run.relics.some((id) => !then.state.run.relics.includes(id)));
  };
  return new Set(obs.legal.filter((l) => offers.has(l.key) && costsOne(l)));
}

/** The gifts the screen shows. An act that names a gift the run took, and is not that gift offered again, hands it back. */
function offeredAt(game: Game, obs: Observation, held: Held): Offered {
  const offers = leavable(game, obs);
  const handsBack = (h: HubView): boolean => !held.has(h.name) && [...held.keys()].some((name) => ` ${h.name} `.includes(` ${name} `));
  return { gifts: offers.filter((h) => !handsBack(h)), backs: offers.filter(handsBack) };
}

function anyGiftAt(game: Game, obs: Observation, held: Held): Crossing | null {
  const gifts = new Set(offeredAt(game, obs, held).gifts.filter((h) => held.get(h.name) !== obs.run.act).map((h) => h.key));
  return crossing("gift", ...split(obs.legal, (l) => gifts.has(l.key)));
}

const isOffDuty = (what: "rest" | "study") => ({ action }: LegalAction): boolean => action.t === "offDuty" && action.what === what;

/** A stop of the map that offers better cards or a heal, one or the other (core `StopDoes` either). */
function restAt(obs: Observation): Crossing | null {
  return obs.run.map === undefined ? null : healOrImprove(obs);
}

/** A heal, a module's own among them (core `HubOffer.heals`), and what is there in its place: the chassis's Study, while a card can still be made better, or a module's acts (`stopActs`: a raise or a card burned). */
function healOrImprove(obs: Observation): Crossing | null {
  if (obs.screen.view !== "board") return null;
  const study = obs.run.deck.some((c) => c.type !== "junk" && !c.upgraded) ? obs.legal.filter(isOffDuty("study")) : [];
  const heals = new Set((obs.screen.hub ?? []).filter((h) => h.heals !== undefined).map((h) => h.key));
  const [beds, others] = split(stopActs(obs), (l) => heals.has(l.key));
  return crossing("rest", [...study, ...others], [...obs.legal.filter(isOffDuty("rest")), ...beds]);
}

/** The ways on from a stop of the map: its hard fights (an elite's tier), and its other stops. A stop hidden on purpose shows as no hard fight. */
function forkAt(game: Game, obs: Observation): Crossing | null {
  const kindOf = new Map((obs.run.map?.stops ?? []).map((s) => [s.id, s.kind]));
  const isHard = ({ action }: LegalAction): boolean => {
    const does = action.t === "travel" ? game.content.map?.kinds[kindOf.get(action.stop) ?? ""]?.does : undefined;
    return does?.does === "fight" && does.tier === "elite";
  };
  return crossing("hard", ...split(obs.legal.filter((l) => l.action.t === "travel"), isHard));
}

/**
 * A day on a board of leads on which a hard lead goes for good unless it is followed: its hard leads, and every other way
 * to spend the day. On a map a hard fight not taken is behind the player; a lead left alone is there again tomorrow, so on
 * the days before its last, when to go in is the player's own choice. A module's act ends no day and is in neither side.
 */
function leadAt(game: Game, obs: Observation): Crossing | null {
  if (obs.screen.view !== "board") return null;
  const harder = hardLeads(game, obs);
  const goes = obs.screen.leads.some((l) => harder.has(l.lead) && l.goesCold?.cold !== "never" && (l.lastDay <= obs.run.day || l.pushedOutNext));
  return goes ? crossing("hard", ...split(obs.legal.filter((l) => l.action.t !== "mech"), ({ action }) => action.t === "follow" && harder.has(action.lead))) : null;
}

/** A number in [0, 1) for a choice, always the same for the same choice. */
type Roll = (choice: string) => number;

const without = (obs: Observation, out: ReadonlySet<LegalAction>): Observation => (out.size === 0 ? obs : { ...obs, legal: obs.legal.filter((l) => !out.has(l)) });

/** A crossing with one side's acts taken out, by the habit's chance of the careful one at this health. */
function crossed(obs: Observation, at: Crossing, habits: HabitsName, roll: Roll): Observation {
  const { hp, maxHp } = obs.run;
  return without(obs, new Set(isCareful(habitsOf(habits), at.habit, { hp, maxHp, roll: roll(at.habit) }) ? at.bold : at.careful));
}

/** The screen a player with these habits chooses on: at a crossing, one side's acts are not among the legal ones; anywhere else, the screen itself. */
export function withHabits(game: Game, obs: Observation, habits: HabitsName, roll: Roll = () => 0, held: Held = NONE): Observation {
  const at = crossingAt(game, obs, habits, held);
  return at === null ? obs : crossed(obs, at, habits, roll);
}

/** How many other offers of the same fight a card reward is held against. */
const OTHER_OFFERS = 10;

/**
 * Where a card reward stands among what the same fight could have paid (`placeOf`), by the cards `judge` takes. Each pair
 * is asked in both orders: a judge that takes the first card either way finds the two alike.
 */
function standing(model: PublicModel, judge: Bot, roll: Roll): number {
  const { game } = model;
  const state = model.sample(0);
  if (state.screen.screen !== "reward") return 0;
  const { screen, run } = state;
  const choice = screen.queue[0];
  if (choice?.choice !== "card" || choice.options.length === 0) return 0;
  const own = choice.options;
  const fought = run.lastEncounter === null ? undefined : game.content.cases[run.lastEncounter.case];
  const tier = choice.take === true ? "rare" : (fought?.tier ?? "normal");
  const taken = (options: typeof own): CardId => {
    const s = { ...state, screen: { ...screen, queue: [{ ...choice, options: [...options] }] } };
    const obs = observe(game, s);
    const { key } = judge.decide({ ...obs, legal: obs.legal.filter((l) => l.action.t === "takeCard") }, publicModel(game, s));
    return (obs.legal.find((l) => l.key === key)!.action as Extract<Action, { t: "takeCard" }>).card;
  };
  let worse = 0;
  let alike = 0;
  for (let i = 0; i < OTHER_OFFERS; i++) {
    const other = rollCardOffer(game, cloneState(state).run, `habits/a${run.act}/${i}` as RngKey, tier);
    if (other.length === 0) continue;
    // 1 for a card of this offer, -1 for one of the other, 0 for one that is in both.
    const from = (card: CardId): number => Number(own.some((c) => c.card === card)) - Number(other.some((c) => c.card === card));
    const likes = from(taken([...own, ...other])) + from(taken([...other, ...own]));
    if (likes > 0) worse++;
    else if (likes === 0) alike++;
  }
  return placeOf({ others: OTHER_OFFERS, worse, alike, roll: roll("alike") });
}

/** The first play listed that lays a source of mana: a card its own module keeps as `kind: "source"`. */
function sourceAt(game: Game, obs: Observation, model: PublicModel): LegalAction | undefined {
  const { deck } = model.sample(0).run;
  const isSource = (data: unknown): boolean => (data as { readonly kind?: unknown } | null)?.kind === "source";
  return obs.legal.find(({ action }) => {
    const held = action.t === "play" ? deck[action.card] : undefined;
    const def = held === undefined ? undefined : game.content.cards[held.card];
    return def !== undefined && "mech" in def && Object.values(def.mech ?? {}).some(isSource);
  });
}

/** What a player with rolls, first meetings or passes needs besides the player under it. */
export type HabitsMore = {
  /** The player under it, made on a game: one whose foes say less, for a first meeting. */
  readonly make?: (game: Game) => Bot;
  /** One seed plays another way with another salt. */
  readonly salt?: number;
};

const NOTHING: Offered = { gifts: [], backs: [] };

/** What a roll is keyed by: numbers and ids alone, none of the screen's words. */
const placeAt = ({ run, screen, legal }: Observation): number =>
  mixString(
    JSON.stringify([run.act, run.day, run.hp, run.maxHp, run.gold, run.deck.map((c) => [c.card, c.tier]), run.relics.map((r) => r.relic), run.map?.at ?? null, screen.view, legal.map((l) => l.key)]),
  );

/** Players made for what a run knew, kept while there are few: the first fights of every run start from the same nothing. */
const MOST_KEPT = 16;

/** `inner` with the habits on top. */
export class HabitBot implements Bot {
  readonly name: string;
  readonly inner: Bot;
  private readonly game: Game;
  private readonly habits: HabitsName;
  private readonly who: Habits;
  private readonly salt: number;
  private readonly make: (game: Game) => Bot;
  /** Says which of two offers it likes better, apart from `inner`, whose plans it must not touch. */
  private readonly judge: Bot;
  private readonly meetings: Meetings | null;
  /** The players made on what a run knew, by that knowledge. */
  private readonly told = new Map<string, { readonly game: Game; readonly bot: Bot }>();
  private readonly held = new Map<string, number>();

  constructor(game: Game, inner: Bot, habits: HabitsName, more: HabitsMore = {}) {
    const who = habitsOf(habits);
    // Two of the bold three are read off a map's stops: on a board of leads the result would name a player that did not play.
    if (who.everywhere !== true && game.content.map === undefined) throw new Error(`--habits ${habits} needs a game whose run is travelled on a map`);
    if ((who.meets === true || who.pass !== undefined) && more.make === undefined) throw new Error(`the ${habits} habits need the maker of the player under them (HabitsMore.make)`);
    this.game = game;
    this.inner = inner;
    this.habits = habits;
    this.who = who;
    this.salt = more.salt ?? 0;
    this.make = more.make ?? (() => inner);
    this.judge = who.pass === undefined ? inner : this.make(game);
    this.meetings = who.meets === true ? new Meetings(game) : null;
    this.name = `${inner.name}, ${habits}`;
  }

  reset(): void {
    this.inner.reset();
    if (this.judge !== this.inner) this.judge.reset();
    for (const { bot } of this.told.values()) bot.reset();
    this.meetings?.reset();
    this.held.clear();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    this.meetings?.see(obs);
    if (obs.screen.view === "encounter") return this.fight(obs, model);
    let place: number | null = null;
    const roll: Roll = (choice) => unit(mix((place ??= placeAt(obs)), this.salt, mixString(choice)));
    const takes = this.who.everywhere === true && this.who.gift !== undefined;
    // A trade is made where the player under it would make one, of all it could do there; the habits have their say on the rest.
    const trades = takes ? tradesAt(obs, model) : new Set<LegalAction>();
    if (trades.size > 0) {
      const free = this.inner.decide(obs, model);
      if ([...trades].some((l) => l.key === free.key)) return free;
    }
    const { gifts, backs } = takes ? offeredAt(this.game, obs, this.held) : NOTHING;
    const kept = without(obs, new Set(obs.legal.filter((l) => trades.has(l) || backs.some((h) => h.key === l.key))));
    const seen = this.withPasses(withHabits(this.game, kept, this.habits, roll, this.held), model, roll);
    const own = this.inner.decide(seen, model);
    const act = takes ? hubOn(obs).find((h) => h.key === own.key) : undefined;
    if (act !== undefined && (gifts.includes(act) || obs.legal.some((l) => l.key === act.key && isTrap(this.game, l)))) this.held.set(act.name, obs.run.act);
    // On a board a day off is one way to spend the day among others: that is the player's choice, and what it does with it the habit's.
    const dayOff = this.who.everywhere === true && this.who.rest !== undefined && obs.run.map === undefined ? healOrImprove(seen) : null;
    if (dayOff === null || ![...dayOff.bold, ...dayOff.careful].some((l) => l.key === own.key)) return own;
    return this.inner.decide(crossed({ ...seen, legal: [...dayOff.bold, ...dayOff.careful] }, dayOff, this.habits, roll), model);
  }

  /** The player under it plays the fight; while a foe on the board has something to find out, as made on the game the run knows. */
  private fight(obs: Observation, model: PublicModel): Decision {
    const source = this.who.lays === true ? sourceAt(this.game, obs, model) : undefined;
    if (source !== undefined) return { key: source.key, steps: 0, search: null };
    const { meetings } = this;
    const foes = obs.screen.view === "encounter" ? obs.screen.enemies : [];
    if (meetings === null || foes.every(({ enemy }) => knows(this.who, { met: meetings.hasMet(enemy), hides: meetings.hides(enemy) }))) return this.inner.decide(obs, model);
    let told = this.told.get(meetings.key);
    if (told === undefined) {
      if (this.told.size >= MOST_KEPT) this.told.clear();
      const game = meetings.known();
      this.told.set(meetings.key, (told = { game, bot: this.make(game) }));
    }
    // It is shown what may be played by the rules as it knows them; a play the game then refuses tells it the rule.
    const legal = observe(told.game, model.sample(0)).legal;
    const own = told.bot.decide({ ...obs, legal }, { ...model, game: told.game });
    // A turn's end may be one the screen does not list (core `EndTurnPayloads.problem`), so a choice it lacks is put to the rules.
    if (obs.legal.some((l) => l.key === own.key) || legalAction(this.game, model.sample(0), own.key) !== null) return own;
    meetings.refused();
    return this.inner.decide(obs, model);
  }

  /** A card reward passed, or its skip taken away; the run's own first choice is no reward, and any other screen is itself. */
  private withPasses(obs: Observation, model: PublicModel, roll: Roll): Observation {
    const { screen, legal } = obs;
    if (this.who.pass === undefined || screen.view !== "reward" || screen.choice.choice !== "card" || screen.opening === true) return obs;
    const takes = legal.filter((l) => l.action.t === "takeCard");
    const skips = legal.filter((l) => l.action.t === "skipCard");
    if (takes.length === 0 || skips.length === 0) return obs;
    return without(obs, new Set(passes(this.who, { act: obs.run.act, place: standing(model, this.judge, roll) }) ? takes : skips));
  }
}
