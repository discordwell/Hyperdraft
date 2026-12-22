// Players with habits (2026-12-22): any player of the sim with the habits of a strong person laid on top, so a game can be
// tuned for a person who plays that way. The searching players rest when hurt, go round a hard fight, pass a gift with a
// catch, and know every foe before they meet it.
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
//   hard  takes the hard fight at 86 of 100 such forks, however hurt (on a board: a harder lead)
//   gift  takes every gift that may be left, each time, and never hands one back
//   pass  passes 15, 29 and 47 of 100 card rewards in acts 1, 2 and 3, and takes the card the player under it likes best
//         from the others
//   meet  does not know a foe's own rule in its first fight against it (first-meeting.ts)
//
// Two more are that person but for the gifts, so the three played over the same seeds say what the gifts are worth:
//
//   giftless  walks past every gift
//   chosen    takes the gifts the player under it would take, by that player's own weighing
//
// The habits pick nothing themselves. At those decisions they take the other side out of the legal actions, and the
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
// A ROLL is keyed by the run's first screen, the salt, the act, the day, the stop and the choices on offer, so a run plays
// the same way twice, and another salt plays the seed another way. Like every bot, it never sees the seed. `bold` rolls
// nothing.
//
// A kit file: it runs in builds from before it, on their own players.

import type { Action, CardId, Game, HubView, LegalAction, Observation, RngKey } from "@yard/core";
import { cloneState, legalAction, modulesOf, observe, rollCardOffer } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, mixString, publicModel, unit } from "../src/model.ts";
import { Meetings } from "./first-meeting.ts";
import * as runPolicy from "../src/run-policy.ts";

/** The build's own `stopActs`. A build from before it has no act that stands in a rest's place, so there are none to find (this is a kit file, kit.ts). */
const stopActs = (obs: Observation): Observation["legal"] => (runPolicy as { readonly stopActs?: typeof runPolicy.stopActs }).stopActs?.(obs) ?? [];

/** The decisions with two sides the habits are about. */
export type Habit = "rest" | "hard" | "gift";

/**
 * How often a habit does the careful thing instead (heals, goes round, leaves the gift): under a share of full health
 * always and over it never; or by steps, each a share of full health and the chance under it, the first that fits; or
 * the player under it decides (`own`).
 */
type Careful = "own" | number | readonly (readonly [under: number, chance: number])[];

type Preset = Readonly<Record<Habit, Careful>> & {
  /** Every gift that may be left is one, and a board of leads has its rests and hard fights too. Absent: the gifts a module names, on a map. */
  readonly everywhere?: true;
  /** The share of card rewards passed, by act; a later act's is the last. Absent: the player under it decides. */
  readonly pass?: readonly number[];
  /** A foe's own rule is not known in the first fight against it. */
  readonly meets?: true;
};

/** The whole person's habits. */
const FULL = {
  rest: [[0.25, 0.7], [0.5, 0.25], [0.95, 0.08]],
  hard: [[Infinity, 0.14]],
  gift: 0,
  everywhere: true,
  pass: [0.15, 0.29, 0.47],
  meets: true,
} as const satisfies Preset;

/** The players `--habits` names. */
export const HABITS = {
  bold: { rest: 0.2, hard: 0.25, gift: 0 },
  full: FULL,
  giftless: { ...FULL, gift: [[Infinity, 1]] },
  chosen: { ...FULL, gift: "own" },
} as const satisfies Record<string, Preset>;

export type HabitsName = keyof typeof HABITS;

export const isHabits = (s: string): s is HabitsName => Object.hasOwn(HABITS, s);

const presetOf = (habits: HabitsName): Preset => HABITS[habits];

/** A decision a habit is about, with both its sides open: the bold acts and the careful ones. The screen's other acts are in neither. */
export type Crossing = { readonly habit: Habit; readonly bold: readonly LegalAction[]; readonly careful: readonly LegalAction[] };

const NONE: ReadonlySet<string> = new Set();

/** The decision a habit is about on this screen; null where there is none, or only one side of it is open. `held`: the names of the gifts the run took. */
export function crossingAt(game: Game, obs: Observation, habits: HabitsName = "bold", held: ReadonlySet<string> = NONE): Crossing | null {
  const everywhere = presetOf(habits).everywhere === true;
  const onBoard = everywhere && obs.run.map === undefined;
  return (everywhere ? anyGiftAt(game, obs, held) : null) ?? giftAt(game, obs) ?? (onBoard ? null : restAt(obs)) ?? (onBoard ? leadAt(obs) : forkAt(game, obs));
}

const crossing = (habit: Habit, bold: readonly LegalAction[], careful: readonly LegalAction[]): Crossing | null => (bold.length > 0 && careful.length > 0 ? { habit, bold, careful } : null);

/** The legal actions `is` holds of, and the others. */
function split(legal: readonly LegalAction[], is: (l: LegalAction) => boolean): readonly [LegalAction[], LegalAction[]] {
  return [legal.filter(is), legal.filter((l) => !is(l))];
}

/**
 * A gift with a catch, and leaving it: a module's act between fights that says it is one (core `HubActs.trap`), or a
 * boss's relic where it may be left (the tier of relics that each come with a price of their own).
 */
function giftAt(game: Game, obs: Observation): Crossing | null {
  const { screen, legal } = obs;
  if (screen.view === "encounter") return null;
  // A module's act answers no choice: what else the screen offers is still there once the gift is taken.
  const act = crossing("gift", ...split(legal, ({ action }) => action.t === "mech" && modulesOf(game).find((m) => m.id === action.id)?.hub?.trap?.(game, action.payload) === true));
  if (act !== null || screen.view !== "reward" || screen.choice.choice !== "bossRelic") return act;
  return crossing("gift", legal.filter((l) => l.action.t === "takeRelic"), legal.filter((l) => l.action.t === "leaveRelic"));
}

/** What a module offers between fights that the run may leave: the gifts, and the acts that hand one back. */
type Offered = { readonly gifts: readonly HubView[]; readonly backs: readonly HubView[] };

/**
 * The gifts the screen shows, read off what it says of each act. A gift gives something and may be left, because its
 * module says so (core `HubActs.leave`) or lists a way out among its acts, one that gives nothing ("Walk on"). An act
 * that names a gift the run took (`held`, their names), and is not that gift offered again, hands it back.
 */
function offeredAt(game: Game, obs: Observation, held: ReadonlySet<string>): Offered {
  const { screen } = obs;
  const hub = screen.view === "board" || screen.view === "reward" ? (screen.hub ?? []) : [];
  const mayLeave = (by: string): boolean => hub.some((h) => h.by === by && h.gives === undefined) || modulesOf(game).find((m) => m.id === by)?.hub?.leave !== undefined;
  const offers = hub.filter((h) => h.gives !== undefined && mayLeave(h.by));
  const handsBack = (h: HubView): boolean => !held.has(h.name) && [...held].some((name) => ` ${h.name} `.includes(` ${name} `));
  return { gifts: offers.filter((h) => !handsBack(h)), backs: offers.filter(handsBack) };
}

function anyGiftAt(game: Game, obs: Observation, held: ReadonlySet<string>): Crossing | null {
  const gifts = new Set(offeredAt(game, obs, held).gifts.map((h) => h.key));
  return crossing("gift", ...split(obs.legal, (l) => gifts.has(l.key)));
}

const isOffDuty = (what: "rest" | "study") => ({ action }: LegalAction): boolean => action.t === "offDuty" && action.what === what;

/** A stop of the map that offers better cards or a heal, one or the other (core `StopDoes` either), by the chassis's Study while a card can still be made better, or by a module's acts there (`stopActs`). */
function restAt(obs: Observation): Crossing | null {
  return obs.run.map === undefined ? null : healOrStudy(obs);
}

function healOrStudy(obs: Observation): Crossing | null {
  if (obs.screen.view !== "board") return null;
  const study = obs.run.deck.some((c) => c.type !== "junk" && !c.upgraded) ? obs.legal.filter(isOffDuty("study")) : [];
  return crossing("rest", [...study, ...stopActs(obs)], obs.legal.filter(isOffDuty("rest")));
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

/** A day on a board of leads: its harder leads, and every other way to spend it. A module's act ends no day and is in neither. */
function leadAt(obs: Observation): Crossing | null {
  if (obs.screen.view !== "board") return null;
  const harder = new Set(obs.screen.leads.filter((l) => l.harder === true).map((l) => l.lead));
  return crossing("hard", ...split(obs.legal.filter((l) => l.action.t !== "mech"), ({ action }) => action.t === "follow" && harder.has(action.lead)));
}

/** A number in [0, 1) for a choice, always the same for the same choice. */
type Roll = (choice: string) => number;

const without = (obs: Observation, out: ReadonlySet<LegalAction>): Observation => (out.size === 0 ? obs : { ...obs, legal: obs.legal.filter((l) => !out.has(l)) });

/** A crossing with one side's acts taken out, by the habit's chance of the careful one at this health. */
function crossed(obs: Observation, at: Crossing, habits: HabitsName, roll: Roll): Observation {
  const { hp, maxHp } = obs.run;
  const careful: Careful = presetOf(habits)[at.habit];
  if (careful === "own") return obs;
  const chance = typeof careful === "number" ? (hp < careful * maxHp ? 1 : 0) : (careful.find(([under]) => hp < under * maxHp)?.[1] ?? 0);
  const isCareful = chance === 1 || (chance > 0 && roll(`${at.habit} ${[...at.bold, ...at.careful].map((l) => l.key).join()}`) < chance);
  return without(obs, new Set(isCareful ? at.bold : at.careful));
}

/** The screen a player with these habits chooses on: at a crossing, one side's acts are not among the legal ones; anywhere else, the screen itself. */
export function withHabits(game: Game, obs: Observation, habits: HabitsName, roll: Roll = () => 0, held: ReadonlySet<string> = NONE): Observation {
  const at = crossingAt(game, obs, habits, held);
  return at === null ? obs : crossed(obs, at, habits, roll);
}

/** How many other offers of the same fight a card reward is held against. */
const OTHER_OFFERS = 10;

/**
 * Where a card reward stands among what the same fight could have paid, by the cards `judge` takes: in [0, 1), 0 the
 * worst, every place as likely for an offer like any other. Each pair is asked in both orders: a judge that takes the
 * first card either way finds the two alike, and a roll places the offer among its likes.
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
  let under = 0;
  let alike = 0;
  for (let i = 0; i < OTHER_OFFERS; i++) {
    const other = rollCardOffer(game, cloneState(state).run, `habits/a${run.act}/${i}` as RngKey, tier);
    if (other.length === 0) continue;
    // 1 for a card of this offer, -1 for one of the other, 0 for one that is in both.
    const from = (card: CardId): number => Number(own.some((c) => c.card === card)) - Number(other.some((c) => c.card === card));
    const likes = from(taken([...own, ...other])) + from(taken([...other, ...own]));
    if (likes > 0) under++;
    else if (likes === 0) alike++;
  }
  return (under + roll("alike") * (alike + 1)) / (OTHER_OFFERS + 1);
}

/** What a player with rolls, first meetings or passes needs besides the player under it. */
export type HabitsMore = {
  /** The player under it, made on a game: one whose foes say less, for a first meeting. */
  readonly make?: (game: Game) => Bot;
  /** One seed plays another way with another salt. */
  readonly salt?: number;
};

const NOTHING: Offered = { gifts: [], backs: [] };

/** Players made for what a run knew, kept while there are few: the first fights of every run start from the same nothing. */
const MOST_KEPT = 16;

/** `inner` with the habits on top. */
export class HabitBot implements Bot {
  readonly name: string;
  readonly inner: Bot;
  private readonly game: Game;
  private readonly habits: HabitsName;
  private readonly preset: Preset;
  private readonly salt: number;
  private readonly make: (game: Game) => Bot;
  /** Says which of two offers it likes better, apart from `inner`, whose plans it must not touch. */
  private readonly judge: Bot;
  private readonly meetings: Meetings | null;
  /** The players made on what a run knew, by that knowledge. */
  private readonly told = new Map<string, { readonly game: Game; readonly bot: Bot }>();
  /** The names of the gifts this run took. */
  private readonly held = new Set<string>();
  private run: number | null = null;

  constructor(game: Game, inner: Bot, habits: HabitsName, more: HabitsMore = {}) {
    const preset = presetOf(habits);
    // Two of the bold three are read off a map's stops: on a board of leads the result would name a player that did not play.
    if (preset.everywhere !== true && game.content.map === undefined) throw new Error(`--habits ${habits} needs a game whose run is travelled on a map`);
    if ((preset.meets === true || preset.pass !== undefined) && more.make === undefined) throw new Error(`the ${habits} habits need the maker of the player under them (HabitsMore.make)`);
    this.game = game;
    this.inner = inner;
    this.habits = habits;
    this.preset = preset;
    this.salt = more.salt ?? 0;
    this.make = more.make ?? (() => inner);
    this.judge = preset.pass === undefined ? inner : this.make(game);
    this.meetings = preset.meets === true ? new Meetings(game) : null;
    this.name = `${inner.name}, ${habits}`;
  }

  reset(): void {
    this.inner.reset();
    if (this.judge !== this.inner) this.judge.reset();
    for (const { bot } of this.told.values()) bot.reset();
    this.meetings?.reset();
    this.held.clear();
    this.run = null;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    this.run ??= mixString(JSON.stringify(obs));
    this.meetings?.see(obs);
    if (obs.screen.view === "encounter") return this.fight(obs, model);
    const { act, day, map } = obs.run;
    const roll: Roll = (choice) => unit(mix(this.run!, this.salt, mixString(`${act} ${day} ${map?.at ?? ""} ${choice}`)));
    const { gifts, backs } = this.preset.everywhere === true ? offeredAt(this.game, obs, this.held) : NOTHING;
    const kept = without(obs, new Set(obs.legal.filter((l) => backs.some((h) => h.key === l.key))));
    const seen = this.withPasses(withHabits(this.game, kept, this.habits, roll, this.held), model, roll);
    const own = this.inner.decide(seen, model);
    const gift = gifts.find((h) => h.key === own.key);
    if (gift !== undefined) this.held.add(gift.name);
    // On a board a day off is one way to spend the day among others: that is the player's choice, and what it does with it the habit's.
    const dayOff = this.preset.everywhere === true && map === undefined ? healOrStudy(seen) : null;
    if (dayOff === null || ![...dayOff.bold, ...dayOff.careful].some((l) => l.key === own.key)) return own;
    return this.inner.decide(crossed({ ...seen, legal: [...dayOff.bold, ...dayOff.careful] }, dayOff, this.habits, roll), model);
  }

  /** The player under it plays the fight; while a foe on the board has something to find out, as made on the game the run knows. */
  private fight(obs: Observation, model: PublicModel): Decision {
    const { meetings } = this;
    if (meetings === null || !meetings.unsure(obs)) return this.inner.decide(obs, model);
    let told = this.told.get(meetings.key);
    if (told === undefined) {
      if (this.told.size >= MOST_KEPT) this.told.clear();
      const game = meetings.known();
      this.told.set(meetings.key, (told = { game, bot: this.make(game) }));
    }
    const own = told.bot.decide(obs, { ...model, game: told.game });
    // A turn's end may be one the screen does not list (core `EndTurnPayloads.problem`), so a choice it lacks is put to the rules.
    if (obs.legal.some((l) => l.key === own.key) || legalAction(this.game, model.sample(0), own.key) !== null) return own;
    meetings.refused();
    return this.inner.decide(obs, model);
  }

  /** A card reward passed, or its skip taken away; the run's own first choice is no reward, and any other screen is itself. */
  private withPasses(obs: Observation, model: PublicModel, roll: Roll): Observation {
    const { pass } = this.preset;
    const { screen, legal } = obs;
    if (pass === undefined || screen.view !== "reward" || screen.choice.choice !== "card" || screen.opening === true) return obs;
    const takes = legal.filter((l) => l.action.t === "takeCard");
    const skips = legal.filter((l) => l.action.t === "skipCard");
    if (takes.length === 0 || skips.length === 0) return obs;
    const share = pass[Math.min(obs.run.act, pass.length) - 1]!;
    const place = standing(model, this.judge, (what) => roll(`${what} ${screen.choice.options.map((c) => ("id" in c ? c.id : "")).join()}`));
    return without(obs, new Set(place < share ? takes : skips));
  }
}
