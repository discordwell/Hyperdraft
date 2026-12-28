// Starting a run (rules 98, 128, 130, 135, 150, 161). Unit: run layer (U5).

import type { CardId, CaseId, FlagId, RelicId, Seed } from "../ids.ts";
import type { CardDef, Difficulty } from "../content.ts";
import type { Game, Sim } from "../rules.ts";
import type { CardLifetime, Deal, ForcedRoll, GameState, RunState } from "../state.ts";
import { SCHEMA } from "../state.ts";
import type { RngKey } from "../rng-keys.ts";
import { rngKeys } from "../rng-keys.ts";
import { contentHash, rollBelow } from "../rng.ts";
import { cloneState } from "../engine/clone.ts";
import { cardDef, createCard } from "../engine/lookup.ts";
import { createLog } from "../engine/log.ts";
import type { EventBlock } from "../events.ts";
import { initRunMech, modulesOf } from "../mechanic.ts";
import { startDay } from "./days.ts";
import { dealBeside } from "./map.ts";
import { midway } from "../math.ts";
import type { MetCases } from "./deal.ts";
import { bossesShown, dealFor, metIn } from "./deal.ts";
import { cardsToCarve, drawStartRelics, foundTier, openDraft, openFirstChoice } from "./rewards.ts";
import { economyFaults } from "./economy.ts";
import type { DealBook } from "../deals.ts";
import { NO_DEALS, bookAfterRun, dealsOf } from "../deals.ts";
import { dealRule } from "../content.ts";
import type { TuningName } from "../tunings.ts";
import { runTuning, withNamedTuning } from "../tunings.ts";

/**
 * Rule 150: what the game keeps about a player between runs, as plain data
 * the client stores and passes to newRun. It chooses Act 1's cold-open
 * variant and never anything a seed deals.
 */
export type Profile = {
  /** Runs finished, won or lost. */
  readonly runsPlayed: number;
  /** Act 1's cold-open variants this player has started, the one started last at the end. */
  readonly coldOpensSeen: readonly CaseId[];
  /** What the player has done with the game's deals (deals.ts). Absent for one who has none to their name, and in a profile from before deals. */
  readonly deals?: DealBook;
  /** The run each case was last met in, by its number (deal.ts): what was met goes to the bottom of its pile. Absent before there was a deal. */
  readonly met?: MetCases;
  /** The fights the last run opened with, first to last (`OPENED` of them at most), a run given up included: the next one deals others (deal.ts `Deal.opened`). */
  readonly opened?: readonly CaseId[];
};

/** A player who has never played. */
export const NEW_PROFILE: Profile = { runsPlayed: 0, coldOpensSeen: [] };

/** How many of a run's first fights the next run does not deal in the same days. */
export const OPENED = 3;

/**
 * The profile once this run is over or left for another: what it opened with, the bosses its maps showed and what its event stops asked, met later
 * than everything before and earlier than the next run finished, so a run given up does not deal the same one again.
 */
export function withOpened<P extends Profile>(profile: P, state: GameState): P {
  const now = state.screen.screen === "encounter" ? state.screen.enc.caseId : state.run.lastEncounter?.case;
  const shown = [...bossesShown(state.run), ...(state.run.asked ?? [])];
  const at = midway(Math.max(profile.runsPlayed, ...Object.values(profile.met ?? {})), profile.runsPlayed + 1);
  return { ...profile, ...(shown.length === 0 ? {} : { met: { ...profile.met, ...Object.fromEntries(shown.map((c) => [c, at])) } }), opened: [...new Set([...state.run.closed, ...(now === undefined ? [] : [now])])].slice(0, OPENED) };
}

/** The profile once a run has started on this cold open, played to its end or not: it is the last of those seen. */
export function withOpenStarted<P extends Profile>(profile: P, open: CaseId): P {
  return profile.coldOpensSeen.at(-1) === open ? profile : { ...profile, coldOpensSeen: [...profile.coldOpensSeen.filter((c) => c !== open), open] };
}

/**
 * The profile once this run has ended (rule 150): one more run finished, its cold open seen, and the cases it met; for a
 * game with deals (`game` given), the player's book of them with this run in it.
 */
export function profileAfterRun(profile: Profile, state: GameState, game?: Game): Profile {
  const runsPlayed = profile.runsPlayed + 1;
  const next: Profile = { ...withOpened(withOpenStarted(profile, state.run.coldOpen), state), runsPlayed, met: { ...profile.met, ...Object.fromEntries(metIn(state).map((c) => [c, runsPlayed])) } };
  const deals = game === undefined ? [] : dealsOf(game);
  if (deals.length === 0) return next;
  const result = state.screen.screen === "over" ? state.screen.result : null;
  const hard = state.run.difficulty === "hard";
  const deal = deals.find((d) => d.tuning === state.run.tuning)?.id ?? null;
  const far = result === "lost" && hard && state.run.act >= (game?.tunings?.asks?.lostIn ?? Infinity);
  return { ...next, deals: bookAfterRun(deals, profile.deals ?? NO_DEALS, { deal, won: result === "won", hard, far }) };
}

export type RunSetup = {
  readonly seed: Seed;
  readonly difficulty: Difficulty;
  /**
   * The named tuning to play the run under (tunings.ts, BRIEF 5.11); absent: the game's own. newRun plays it and writes
   * it in the run's state; the caller plays later steps on gameForRun(game, state.run).
   */
  readonly tuning?: TuningName;
  /** Rule 150: a seeded replay names Act 1's cold-open variant, over any profile. */
  readonly coldOpen?: CaseId;
  /** Rule 150: the player's profile chooses the variant; without one, as in a simulation, a roll on the seed does (rule 161). */
  readonly profile?: Profile;
  /** A seeded replay names what its run was dealt (deal.ts), over any profile; without either, the seed alone deals. */
  readonly deal?: Deal;
  /** The run is played by hand: its modules ask what they choose for a search (mechanic.ts `byHand`). A log of the run says so, for a replay. */
  readonly byHand?: true;
  readonly forced?: Partial<Record<RngKey, ForcedRoll>>;
  // Overrides for examples and tests. Defaults: the content's starter deck (plus Hangover on Hard), max HP, start gold, nothing else.
  /** `tier` (X4b), where given, is the card's starting tier; with none, where a found card starts, a tier up if `upgraded`. */
  readonly deck?: readonly { readonly card: CardId; readonly upgraded: boolean; readonly tier?: number }[];
  readonly hp?: number;
  readonly gold?: number;
  readonly relics?: readonly RelicId[];
  readonly flags?: readonly FlagId[];
};

/** When a card leaves the deck on its own: Junk says so (rules 9, 145), every other card stays. */
function lifetimeOf(def: CardDef): CardLifetime {
  if (def.type !== "junk" || def.leaves === "never" || def.leaves === "shop") return "run";
  return def.leaves;
}

const foesIn = (game: Game, c: CaseId): readonly string[] => (game.content.cases[c]?.enemies ?? []).map((e) => e.enemy);

/**
 * Act 1's cold-open variant (rules 150, 161): the one a seeded replay names;
 * else, for a player who has started no run, the act's `firstRun` where it has one; else, with a profile, the first listed that the player has not seen, and
 * once all are seen, the one started longest ago, so none is played twice running, a run given up included; else a roll on the
 * seed, which a forced `index` can state. A single variant needs no roll.
 */
export function coldOpenFor(game: Game, setup: Pick<RunSetup, "seed" | "difficulty" | "coldOpen" | "profile" | "forced">): CaseId {
  const act = game.content.acts[0];
  // On Hard, only those the act says are a first fight there (content `coldOpensHard`).
  const opens = (setup.difficulty === "hard" ? act.coldOpensHard : undefined) ?? act.coldOpens;
  if (setup.coldOpen !== undefined) return setup.coldOpen;
  const profile = setup.profile;
  const first = game.content.acts[0].firstRun;
  if (first !== undefined && profile !== undefined && !startedBefore(profile)) return first;
  if (opens.length === 1) return opens[0];
  if (profile !== undefined) {
    // The run after the very first opens on other foes than it did: its opening is one of these made smaller.
    // Regression (2026-12-23, a stranger's first two runs): both opened with the same people in the same place.
    const last = profile.coldOpensSeen.at(-1), stood = last !== undefined && last === first ? new Set(foesIn(game, last)) : null;
    const unseen = opens.filter((c) => !profile.coldOpensSeen.includes(c));
    return unseen.find((c) => stood === null || !foesIn(game, c).some((f) => stood.has(f))) ?? unseen[0] ?? profile.coldOpensSeen.find((c) => opens.includes(c))!;
  }
  const forced = setup.forced?.[rngKeys.coldOpen()];
  if (forced !== undefined && forced.forced !== "index") throw new Error(`forced roll ${rngKeys.coldOpen()} is a ${forced.forced}, not an index`);
  const at = forced?.forced === "index" ? forced.index : rollBelow(setup.seed, rngKeys.coldOpen(), 0, opens.length);
  const open = opens[at];
  if (open === undefined) throw new Error(`forced index ${at} for ${rngKeys.coldOpen()} is outside [0, ${opens.length})`);
  return open;
}

/**
 * The run before day 1 starts: act 1, day 1, deck cards with uids 1..n in the
 * listed order. A `deck` override replaces the whole starting deck, Hangover
 * included.
 */
export function initialRun(game: Game, setup: RunSetup): RunState {
  const content = game.content;
  const eco = content.economy;
  const act1 = content.acts[0];
  const faults = economyFaults(content);
  if (faults.length > 0) throw new Error(`the content's economy cannot run: ${faults.join("; ")}`);
  const coldOpen = coldOpenFor(game, setup);
  if (!act1.coldOpens.includes(coldOpen) && coldOpen !== act1.firstRun) throw new Error(`${coldOpen} is not one of act ${act1.act}'s cold opens`);
  // A deal may start the run in a later act, with its own gold and the deck still to be drafted (content `DealRules` opens).
  const opens = dealRule(game, "opens");
  const deck = setup.deck ?? [
    ...(opens !== undefined ? [] : content.carves === undefined ? content.starterDeck : cardsToCarve(game, setup.seed)).map((card) => ({ card, upgraded: false, tier: content.tuning.starterTier ?? 0 })),
    // Rule 135.
    ...(setup.difficulty === "hard" ? [{ card: content.hardJunk, upgraded: false }] : []),
  ];
  const deal = setup.deal ?? dealFor(game, { seed: setup.seed, difficulty: setup.difficulty, ...(setup.profile === undefined ? {} : { runsPlayed: setup.profile.runsPlayed, ...(setup.profile.met === undefined ? {} : { met: setup.profile.met }), ...(setup.profile.opened === undefined ? {} : { opened: setup.profile.opened }) }) });
  const run: RunState = {
    seed: setup.seed,
    forced: { ...setup.forced },
    difficulty: setup.difficulty,
    ...runTuning(game),
    coldOpen,
    ...(deal === undefined ? {} : { deal }),
    act: opens?.act ?? act1.act,
    day: 1,
    hp: setup.hp ?? eco.maxHp,
    maxHp: eco.maxHp,
    gold: setup.gold ?? opens?.gold ?? eco.startGold,
    deck: {},
    nextCardUid: 1,
    relics: [...(setup.relics ?? [])],
    flags: [...(setup.flags ?? [])],
    leads: [],
    offered: [],
    closed: [],
    offDutyLeft: eco.offDutyPerAct,
    actLog: { followed: 0, lastOffDuty: 0 },
    removals: 0,
    rarePity: eco.rarePity.start,
    fenceVisits: 0,
    lastEncounter: null,
  };
  for (const c of deck) createCard(run, c.card, c.tier ?? untiered(game, c.card, c.upgraded), lifetimeOf(cardDef(content, c.card)), "start");
  // Each module's state in the run (core mechanic.ts, ask T3-contract 4), absent when no module keeps any.
  const mech = initRunMech(game, run);
  if (mech !== undefined) run.mech = mech;
  return run;
}

/**
 * The tier of a card a deck given whole names with no tier (the sim's --card arms, the lab's builds, a test's deck): where
 * a card found in the run starts (`foundTier`, the starter's tier), or a tier up from none where it is named upgraded,
 * never below the found tier. Junk is never found or raised: 0, or 1 named upgraded. Before this a card named with no
 * tier started at 0 whatever the game's starter tier, so the second game's stone starter played at wood in every --card
 * arm (yard/notes/delve-why/WHY.md ask 11).
 */
function untiered(game: Game, card: CardId, upgraded: boolean): number {
  const up = upgraded ? 1 : 0;
  return cardDef(game.content, card).type === "junk" ? up : Math.max(up, foundTier(game));
}

/** A new run on day 1, inside the cold open's encounter (rule 107), under the setup's tuning or else the game's. */
export function newRun(base: Game, setup: RunSetup): GameState {
  return begun(base, setup, createLog(false)).state;
}

/** How that run comes to where it begins: its state before day 1, and the log of all that then opens (its first fight, dealt). */
export function runBegins(base: Game, setup: RunSetup): { readonly before: GameState; readonly log: readonly EventBlock[] } {
  const log = createLog(true);
  const { before } = begun(base, setup, log);
  return { before: before!, log: log.take() };
}

/** Whether a player has started a run before, one given up included. */
const startedBefore = (profile: RunSetup["profile"]): boolean => profile !== undefined && (profile.runsPlayed > 0 || profile.coldOpensSeen.length > 0);

/** The run as whoever plays it by hand has it, where the setup says so. */
const handed = (game: Game, setup: RunSetup, run: RunState): RunState => (setup.byHand === true ? modulesOf(game).reduce((r, m) => m.byHand?.(r) ?? r, run) : run);

/** `before`: where the log is kept. */
function begun(base: Game, setup: RunSetup, log: Sim["log"]): { readonly state: GameState; readonly before: GameState | null } {
  const game = setup.tuning === undefined ? base : withNamedTuning(base, setup.tuning);
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run: handed(game, setup, initialRun(game, setup)), screen: { screen: "board" } };
  drawStartRelics({ game, state, log: createLog(false) });
  const before = log.enabled ? cloneState(state) : null;
  const sim: Sim = { game, state, log };
  // A game whose run opens on its own choice (content `FirstChoice` at "start") starts day 1 once it is made.
  if (dealRule(game, "opens") !== undefined) openDraft(sim);
  else if (game.content.firstChoice?.at === "start") openFirstChoice(sim);
  else startDay(sim, startedBefore(setup.profile));
  dealBeside(game, state.run);
  return { state, before };
}
