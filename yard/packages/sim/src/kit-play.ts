// The build's own players with the kit's habits and rules laid on top, and one whole run of one of them.
//
// A kit file (kit.ts): copied into the build it runs on, where `../src/` is the build's own sim and `@yard/core` its own
// engine. A name some build lacks is read off a whole module (`import * as`) and looked for before it is used.

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as core from "@yard/core";
import type { Difficulty, Game, GameState } from "@yard/core";
import type { Bot, BotOptions } from "../src/bots.ts";
import * as cli from "../src/cli.ts";
import * as harness from "../src/harness.ts";
import type { PublicModel } from "../src/model.ts";
import { mix, publicModel } from "../src/model.ts";
import { applyOverrides } from "../src/overrides.ts";
import { botOptions, makeBot } from "../src/task.ts";
import { ActsRecord } from "./acts.ts";
import { RunRecord } from "./kit-record.ts";
import type { KitRow } from "./kit-row.ts";
import type { FromAct, Turned } from "./from-act.ts";
import { OpensLikeAPerson, OpensWith } from "./opening.ts";
import type { AtFight } from "./given.ts";
import type { Position } from "./position.ts";
import { RoundTrip } from "./round-trip.ts";
import type { RouteNumbers } from "./route-price.ts";
import { signedFlags } from "./signed-table.ts";

/** The player asked for makes no sense to this build or this kit: its message is for the person who asked. */
export class NoSuchPlayer extends Error {}

/** What the command lays on a player, by its flag there: `--cards FILE`, `--habits NAME`, `--route NAME`, `--route-numbers FILE`, `--camp SHARE`, `--turned HOW`, `--draft HOW`, `--plans FILE`, `--opens THING`, `--overlooks N`, `--stay TURNS`, `--look all|hard`. */
export type Laid = { readonly cards?: string; readonly habits?: string; readonly route?: string; readonly routeNumbers?: string; readonly camp?: string; readonly turned?: string; readonly draft?: string; readonly plans?: string; readonly opens?: string; readonly overlooks?: string; readonly stay?: string; readonly look?: string };

/** The kit's own ways to draft, by the word after `--draft`: by trial fights (trial-draft.ts), with the deck chosen by them as well (deck-trials.ts), by what each answer is worth to the run, upgrades and shops too (weigh-draft.ts), by trial fights with the card to be made better chosen by how the deck reads (`raise`), and by plans found beforehand (plan-draft.ts). */
const BY_TRIALS: Readonly<Record<string, (game: Game, inner: Bot, o: BotOptions, laid: Laid) => Promise<Bot>>> = {
  trials: async (game, inner, o) => new (await import("./trial-draft.ts")).TrialDraftBot(game, inner, o),
  deck: async (game, inner, o) => new (await import("./deck-trials.ts")).DeckTrialsBot(game, inner, o),
  weigh: async (game, inner, o) => new (await import("./weigh-draft.ts")).WeighDraftBot(game, inner, o),
  plans: async (game, inner, o, laid) => {
    if (laid.plans === undefined) throw new NoSuchPlayer("--draft plans needs the file of the plans");
    const [{ PlanDraftBot }, { readPlans }] = [await import("./plan-draft.ts"), await import("./plans.ts")], { plans } = readPlans(readFileSync(laid.plans, "utf8"));
    return new PlanDraftBot(game, inner, plans, plans.some((p) => p.others === "trials") ? await BY_TRIALS["trials"]!(game, inner, o, laid) : inner);
  },
  raise: async (game, inner, o, laid) => { const { RAISE_BY_READING, WeighDraftBot } = await import("./weigh-draft.ts"); return new WeighDraftBot(game, await BY_TRIALS["trials"]!(game, inner, o, laid), o, RAISE_BY_READING); },
  genre: async (game, inner) => new (await import("./genre-draft.ts")).GenreDraft(game, inner),
};
const byTrials = (draft: string | undefined): draft is string => draft !== undefined && Object.hasOwn(BY_TRIALS, draft);

/** A player as it is asked for: "strongest", "expert", "habits", "genre", "blind" or flags of the build's sim, or a name and more flags after it. */
export type Ask = {
  readonly game: string;
  /** Where the build keeps the game's content: a module by its path from the repository's root, and its export. */
  readonly pack: { readonly module: string; readonly export: string };
  readonly player: string;
  readonly laid: Laid;
  /** Each row says what every turn had to do and what was done in it (acts.ts). It changes no choice. */
  readonly acts?: true;
};

/** Where a run starts: a seed, and with `log` the state a run log began in. */
export type Start = {
  readonly seed: number;
  readonly difficulty: string;
  readonly salt: number;
  readonly log?: { readonly id: string; readonly hash?: string; readonly profile?: unknown; readonly tuning?: string; readonly coldOpen?: string };
  /** The named tuning of the game the run is played under, where one was asked for; a log's own stands in the log. */
  readonly tuning?: string;
  /** In place of a run, a fight set up by hand (position.ts). */
  readonly position?: Position;
  /** A run gone through again: its actions by their keys, in the player's place. */
  readonly again?: readonly string[];
  /** With `again`: one fight of that run in place of the whole, played by the player (given.ts). */
  readonly at?: AtFight;
  /** In place of a run's beginning, the turn of an act it goes on from (from-act.ts). */
  readonly from?: FromAct;
  /** The run stops as a later act than this begins, and its row holds each act it turned. */
  readonly toAct?: number;
};

/** Cuts a run short: past `ms` it stops at the next action, for a trial of whether a build plays at all; after so many `fights` it stops as the last of them ends. */
export type Cut = { readonly ms?: number; readonly fights?: number };

export type Player = {
  /** The build's sim flags and what is laid on top, spelled out. */
  readonly plays: string;
  /** Plays one run. The same start gives the same row but for `seconds`. */
  play(start: Start, cut?: Cut): Promise<PlayedRow>;
};

/** A row without what only the runner knows. */
export type PlayedRow = Omit<KitRow, "v" | "game" | "commit" | "player" | "kit">;

type Lay = {
  readonly flag: keyof Laid;
  /** `inner` with `value` of the flag on top. `salt` is the sim's `--salt` for the run, `make` makes `inner` on another game; the rest of the flags are in `laid`, and `options` are the sim's own of the player asked for. */
  readonly on: (game: Game, inner: Bot, value: string, at: { readonly salt: number; readonly laid: Laid; readonly make: (game: Game) => Bot; readonly options: (game: Game) => BotOptions }) => Promise<Bot>;
  /** `value` as a row says it; absent, as it is. */
  readonly said?: (value: string) => string;
};

/**
 * WHAT THE KIT LAYS ON A PLAYER, innermost first. A new one is one entry here, and its file in kit.ts `KIT`. Each loads its
 * own file as it is asked for, so a build that cannot load one still plays the players that do not need it.
 */
const LAYS: readonly Lay[] = [
  {
    flag: "cards",
    said: (file) => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8),
    on: async (game, inner, file) => {
      const { KnownCardsBot, readKnownCards } = await import("./known-cards.ts");
      return new KnownCardsBot(inner, readKnownCards(file, game));
    },
  },
  {
    // The ways to draft that are the kit's: the others are flags of the build's own sim (`playerOf`).
    flag: "draft",
    on: (game, inner, how, { options, laid }) => BY_TRIALS[how]!(game, inner, options(game), laid),
  },
  {
    flag: "route",
    on: async (game, inner, name, { laid }) => {
      const { BoldRoad, boldOf } = await import("./road.ts");
      const bold = boldOf(name);
      if (bold !== null) {
        if (game.content.map === undefined) throw new NoSuchPlayer(`--route ${name} needs a game whose run is travelled on a map`);
        return new BoldRoad(game, inner, bold);
      }
      const { PricedRoute, ROUTES, isRoute } = await import("./route-price.ts");
      if (!isRoute(name)) throw new NoSuchPlayer(`--route takes bold, bold:ENTER,REST, ${Object.keys(ROUTES).join(", ")}, not ${name}`);
      return new PricedRoute(game, inner, await numbersOf(laid), name);
    },
  },
  {
    flag: "habits",
    on: async (game, inner, name, { salt, make }) => {
      const { HABITS, HabitBot, isHabits } = await import("./habits.ts");
      if (!isHabits(name)) throw new NoSuchPlayer(`--habits takes ${Object.keys(HABITS).join(", ")}, or one of them without a habit of its own (full-gift), not ${name}`);
      return new HabitBot(game, inner, name, { salt, make });
    },
  },
  {
    // Outermost: whatever a road or a habit would do at a camp, the rule does instead.
    flag: "camp",
    on: async (_game, inner, name) => {
      const { Camp, campOf } = await import("./camp.ts");
      const share = campOf(name);
      if (share === null) throw new NoSuchPlayer(`--camp takes a share of health from 0 to 1, not ${name}`);
      return new Camp(inner, share);
    },
  },
  {
    flag: "turned",
    on: turnedOf,
  },
  {
    // Over every way to choose: the first choice of the run is what is tried.
    flag: "opens",
    on: async (game, inner, thing) => {
      const { cards, relics } = game.content;
      if (!Object.hasOwn(cards, thing) && !Object.hasOwn(relics, thing)) throw new NoSuchPlayer(`--opens: this build has no card or relic named ${thing}. They are named like ${[cards, relics].flatMap((all) => Object.keys(all).slice(0, 3)).join(", ")}`);
      return new OpensWith(inner, thing);
    },
  },
  {
    // Over the player as it plays a run, so no trial fight of a draft is stayed in. Last, for the row reads what it did off it.
    flag: "stay",
    on: async (game, inner, turns) => {
      const { StayBot, turnsOf } = await import("./stay.ts");
      const most = turnsOf(turns);
      if (most === null) throw new NoSuchPlayer(`--stay takes the most turns to stay in a won fight, 1 to 50, not ${turns}`);
      return new StayBot(game, inner, most);
    },
  },
];

async function turnsIn(how: string): Promise<Exclude<ReturnType<typeof import("./turned.ts").turnsOf>, string>> {
  const turns = (await import("./turned.ts")).turnsOf(how);
  if (typeof turns === "string") throw new NoSuchPlayer(turns);
  return turns;
}
async function turnedOf(game: Game, inner: Bot, how: string): Promise<Bot> {
  const { Turned } = await import("./turned.ts");
  return new Turned(game, inner, await turnsIn(how));
}
async function closed(game: Game, how: string): Promise<Game> {
  const { closing } = await import("./turned.ts");
  return closing(game, await turnsIn(how));
}

/** For each run, what lays `--overlooks` on the players made for it: one draw a turn for all of them. */
async function overlookingOf(said: string): Promise<() => (game: Game, make: (game: Game) => Bot) => Bot> {
  const { Overlooked, Overlooks, overlooksOf } = await import("./overlooks.ts");
  const things = overlooksOf(said);
  if (things === null) throw new NoSuchPlayer(`--overlooks takes how many things a turn, a number above 0, not ${said}`);
  return () => {
    const overlooked = new Overlooked(things);
    return (game, make) => new Overlooks(game, make, overlooked);
  };
}

/** What lays `--look` on each player made for a run, under all else: it plays the turns of a fight on the game as that player knows it. */
async function lookingOf(id: string, { look, habits }: Laid): Promise<(game: Game, inner: Bot) => Bot> {
  const { Looks, ORDER_TOLD, isWhere } = await import("./looks.ts");
  if (look === undefined || !isWhere(look)) throw new NoSuchPlayer(`--look takes all or hard, not ${look}`);
  // What is laid on a player with habits tells it of a foe what the run has shown (first-meeting.ts), but for the order of its moves.
  if (habits !== undefined && !ORDER_TOLD.has(id)) throw new NoSuchPlayer(`--look on a player who finds the foes out needs a game whose page tells their moves in order: ${[...ORDER_TOLD].join(", ")}`);
  return (game, inner) => new Looks(game, id, inner, look);
}

async function numbersOf(laid: Laid): Promise<RouteNumbers> {
  if (laid.routeNumbers === undefined) throw new NoSuchPlayer("--route needs --route-numbers FILE (packages/sim/bin/route-numbers.ts writes it)");
  const { readRouteNumbers } = await import("./route-price.ts");
  return readRouteNumbers(readFileSync(laid.routeNumbers, "utf8"));
}

/** The habits "habits" plays with: the whole set, or the nearest this kit has. */
async function wholeHabits(): Promise<string> {
  const { HABITS } = await import("./habits.ts");
  return "full" in HABITS ? "full" : Object.keys(HABITS)[0]!;
}

/** The player who knows the genre and not the game (genre.ts), as flags of the sim: it thinks this turn through, plays the best few ways of it one turn on, no further, and knows no number counted in runs of the game. */
const GENRE = ["--bot", "t2", "--policy", "prior", "--ahead", "4,4,600", "--max-steps", "5000"];
/** And what is laid on it: which cards, by their words; the hard rooms while it is well, a rest when it is not; a foe's own rule unknown until it was met; and in one turn of five a thing overlooked. */
const genreOf = (game: Game): Laid => ({ draft: "genre", overlooks: "0.2", ...(game.content.map === undefined ? { habits: "genre" } : { route: "bold", habits: "genre-rest-hard" }) });

/** The habits a first run has between fights on this game: the whole set; before the kit has it, the nearest, which needs a map. */
async function firstHabits(game: Game): Promise<Laid> {
  const habits = await wholeHabits();
  return habits === "full" || game.content.map !== undefined ? { habits } : {};
}

const YARD = resolve(import.meta.dirname, "../../..");

/** Flags of the sim that say which runs to play and where they go: the command's to say, never the player's. */
const NOT_THE_PLAYERS = ["--game", "--runs", "--seeds", "--from", "--workers", "--task-size", "--out", "--runlog", "--tier0", "--hard", "--salt"];

/** The game under the tuning a run is played on, whoever plays it: the one asked for, or that of the log it starts from. */
function tunedFor(game: Game, start: Start): Game {
  const tuning = start.tuning ?? start.log?.tuning;
  return tuning === undefined ? game : core.withNamedTuning(game, tuning as Parameters<typeof core.withNamedTuning>[1]);
}

export async function playerOf(ask: Ask): Promise<Player> {
  const file = join(YARD, "..", ask.pack.module);
  if (!existsSync(file)) throw new NoSuchPlayer(`it has no ${ask.pack.module}`);
  const whole = ((await import(pathToFileURL(file).href)) as Record<string, unknown>)[ask.pack.export] as Game | undefined;
  if (whole === undefined) throw new NoSuchPlayer(`${ask.pack.module} has no export ${ask.pack.export}`);
  const base = ask.laid.turned === undefined ? whole : await closed(whole, ask.laid.turned);

  const [name = "", ...more] = cli.splitFlags(ask.player);
  if (name.startsWith("own:")) {
    const { OwnPilotBot, ownPilot } = await import("./own-pilot.ts");
    const pilot = await ownPilot(YARD, ask.game, name.slice(4));
    if (typeof pilot === "string") throw new NoSuchPlayer(pilot);
    const { turned, ...others } = ask.laid;
    if (more.length > 0 || Object.keys(others).length > 0) throw new NoSuchPlayer(`${name} is a player of the game's own: it takes no flags, and nothing but --turned is laid on it`);
    const plays = turned === undefined ? name : `${name} --turned ${turned}`;
    return {
      plays,
      play: async (start, cut) => {
        const game = tunedFor(base, start), its = new OwnPilotBot(game, name.slice(4), pilot);
        return playOne(ask.game, game, turned === undefined ? its : await turnedOf(game, its, turned), start, plays, parse(ask.game, []).overrides, ask.acts, cut);
      },
    };
  }
  const own = name === "genre" ? [...(await strongestFlags(ask.game)), ...GENRE] : name === "strongest" || name === "habits" ? await strongestFlags(ask.game) : name === "expert" ? ["--skill", "expert"] : name === "blind" ? [] : cli.splitFlags(ask.player);
  const { draft, ...others } = ask.laid;
  const flags = [...own, ...(own.length > 0 && name.startsWith("--") ? [] : more), ...(draft === undefined || byTrials(draft) ? [] : ["--draft", draft])];
  const barred = flags.find((f) => NOT_THE_PLAYERS.includes(f));
  if (barred !== undefined) throw new NoSuchPlayer(`${barred} says which runs to play, not who plays them: give it to the command itself`);
  // The blind player is the kit's own: no flag of the build's sim says anything about it.
  const Blind = name === "blind" ? (await import("./blind.ts")).BlindBot : null;
  if (Blind !== null && flags.length > 0) throw new NoSuchPlayer(`the blind player takes no ${flags[0]}`);
  if (Blind !== null && others.overlooks !== undefined) throw new NoSuchPlayer("the blind player thinks nothing through, so there is nothing for it to overlook");
  const its: Laid = name === "genre" ? genreOf(base) : name === "habits" ? { habits: await wholeHabits() } : Blind !== null ? await firstHabits(base) : {};
  const laid: Laid = { ...its, ...others, ...(byTrials(draft) ? { draft } : {}) };
  const known = new Set<string>([...LAYS.map((l) => l.flag), "routeNumbers", "plans", "overlooks", "look"]);
  for (const [k, v] of Object.entries(laid)) if (!known.has(k)) throw new NoSuchPlayer(`this kit has no --${k} ${v}`);

  let config = parse(ask.game, flags);
  const game = applyOverrides(base, config.overrides);
  for (const flag of ["prefer", "omit"] as const) forcesSomething(game, flag, config.spec[flag] ?? []);
  const overlooking = laid.overlooks === undefined ? null : await overlookingOf(laid.overlooks);
  const looking = laid.look === undefined ? null : await lookingOf(ask.game, laid);
  let signed: string[] | null = null;
  const make = async (game: Game, of: number): Promise<Bot> => {
    // A player that rolls (a random draft, a loose hand) rolls by its salt too. 17 is the sim's own.
    const salt = 17 + of;
    const { spec } = of === 0 ? config : parse(ask.game, [...(signed ?? flags), "--salt", String(salt)]);
    // Under all that is laid on: the players a habit makes for what it knows of the foes overlook the same things.
    const lay = overlooking?.();
    const under = (g: Game): Bot => lay?.(g, seesAll) ?? seesAll(g);
    const seesAll = (g: Game): Bot => {
      if (Blind !== null) return new Blind(g);
      const plain = makeBot(g, spec), held = looking?.(g, plain) ?? plain;
      const { draft: drawn, ...own } = spec;
      const passes = (spec.omit ?? []).length > 0 || (drawn?.kind === "random" && drawn.take > 0);
      return passes ? new OpensLikeAPerson(held, makeBot(g, { ...own, omit: [], prefer: [] })) : held;
    };
    let bot = under(game);
    for (const l of LAYS) if (laid[l.flag] !== undefined) bot = await l.on(game, bot, laid[l.flag]!, { salt, laid, make: under, options: (g) => botOptions(spec, g) });
    return bot;
  };
  // Made once now, so a player this build cannot make is refused before any run.
  try {
    await make(game, 0);
  } catch (e) {
    signed = e instanceof Error && e.message.includes("is not this game's") ? signedFlags(flags, YARD, join(YARD, "games", ask.game), { id: ask.game, name: base.content.name }) : null;
    if (signed === null) throw e;
    config = parse(ask.game, signed);
    await make(game, 0);
  }
  const plays = [...(Blind === null ? flags : [name]), ...(laid.overlooks === undefined ? [] : ["--overlooks", laid.overlooks]), ...(laid.look === undefined ? [] : ["--look", laid.look]), ...LAYS.flatMap((l) => (laid[l.flag] === undefined ? [] : [`--${l.flag}`, l.said?.(laid[l.flag]!) ?? laid[l.flag]!]))].join(" ");
  return {
    plays,
    play: async (start, cut) => {
      const its = tunedFor(game, start);
      return playOne(ask.game, its, await make(its, start.salt), start, plays, config.overrides, ask.acts, cut);
    },
  };
}

/**
 * A list of cards to take or to leave has at least one name this build knows. A name no card has is passed over without
 * a word, so a list of nothing but such names plays the player as it is and its rows read as the forced deck's
 * (2026-12-22: Delve!'s kinds without their `delve_`, four rows of one player). A list made for a newer build may still
 * name a few cards this one has not.
 */
export function forcesSomething(game: Game, flag: "prefer" | "omit", names: readonly string[]): void {
  const { cards, relics } = game.content;
  if (names.length === 0 || names.some((n) => Object.hasOwn(cards, n) || Object.hasOwn(relics, n))) return;
  throw new NoSuchPlayer(`--${flag}: this build has no card or relic named ${names.slice(0, 3).join(", ")}${names.length > 3 ? ` or any of the ${names.length - 3} after it` : ""}. Its cards are named like ${Object.keys(cards).slice(0, 3).join(", ")}`);
}

/** Where the build reads its games' manifests; a build with one game alone has none, and its sim knows no `--game`. */
const MANIFESTS = join(YARD, "packages/core/node/manifest.ts");

function parse(game: string, flags: readonly string[]): ReturnType<typeof cli.parseFlags> {
  try {
    return cli.parseFlags([...(existsSync(MANIFESTS) ? ["--game", game] : []), ...flags]);
  } catch (e) {
    throw new NoSuchPlayer(`the build's sim does not take "${flags.join(" ")}": ${e instanceof Error ? e.message : String(e)}`);
  }
}

/**
 * The flags of the build's strongest player: the one it measures its own content by (harness/jobs/ladder.ts
 * `measuringRung`). A build from before it had one gets the same player as far as it knows the flags: the lookahead
 * player, on the game's own card table where it has one, else on the prior one. What a game was measured to be won more by
 * is the command's to lay (bin/play-build.ts): a build is asked for its player without it.
 */
async function strongestFlags(game: string): Promise<readonly string[]> {
  const ladder = join(YARD, "harness/jobs/ladder.ts");
  type Manifests = { readManifest(id: string): unknown; readonly DEFAULT_GAME?: string };
  const m = existsSync(MANIFESTS) ? ((await import(pathToFileURL(MANIFESTS).href)) as Manifests) : null;
  if (m !== null && existsSync(ladder)) {
    const { measuringRung } = (await import(pathToFileURL(ladder).href)) as { measuringRung?: (m: unknown, rungs: undefined, measured: false) => { readonly flags: readonly string[] } | null };
    const rung = measuringRung?.(m.readManifest(game), undefined, false) ?? null;
    if (rung !== null) return rung.flags;
  }
  const table = `games/${game}/players/run-policy.json`;
  const start = ["--bot", "p4", ...(existsSync(join(YARD, table)) ? ["--policy", table] : m === null || m.DEFAULT_GAME === game ? [] : ["--policy", "prior"])];
  const rest = [["--la-kinds", "hub"], ["--la-beam", "4"], ["--la-samples", "2"], ["--la-horizon", "0"], ["--probes", "1"], ["--distinct", "1"], ["--max-steps", "50000"]];
  return [...start, ...rest.filter((f) => knows(game, f)).flat()];
}

/** Whether the build's sim takes these flags of a player. */
export function knows(game: string, flags: readonly string[]): boolean {
  try {
    parse(game, flags);
    return true;
  } catch {
    return false;
  }
}

/** Actions and turns of one fight after which the sim's own whole runs are cut off (harness.ts); a build from before the second has none. */
const MOST_ACTIONS = 20_000;
const MOST_TURNS = (harness as { readonly STALL_TURNS?: number }).STALL_TURNS ?? Infinity;

/** What the genre's player has in mind (genre-draft.ts), under whatever is laid on it; null for any other player. */
function inMindOf(bot: Bot): NonNullable<PlayedRow["mind"]> | null {
  type Laid = { readonly inMind?: PlayedRow["mind"] | null; readonly inner?: Laid };
  for (let b: Laid | undefined = bot as Laid; b !== undefined; b = b.inner) if (b.inMind !== undefined) return b.inMind;
  return null;
}

/** The plans a player went for (plan-draft.ts), under whatever is laid on it; null for any other player. */
function wentOf(bot: Bot): NonNullable<PlayedRow["went"]> | null {
  type Laid = { readonly went?: PlayedRow["went"]; readonly inner?: Laid };
  for (let b: Laid | undefined = bot as Laid; b !== undefined; b = b.inner) if (b.went !== undefined) return b.went;
  return null;
}

async function playOne(id: string, game: Game, player: Bot, start: Start, plays: string, over: ReturnType<typeof cli.parseFlags>["overrides"], acts: true | undefined, cut?: Cut): Promise<PlayedRow> {
  const { log, position, at, toAct } = start;
  const difficulty = start.difficulty as Difficulty;
  const extra = over.cards ?? [];
  const by = position === undefined ? null : await import("./position.ts");
  const bot = position?.line === undefined ? player : new by!.ByLine(player, position.line);
  let state: GameState = position !== undefined ? by!.stateOf(game, position, start.seed, difficulty) : core.newRun(game, {
    seed: core.seed(start.seed),
    difficulty,
    ...(over.relics === undefined ? {} : { relics: over.relics as NonNullable<Parameters<typeof core.newRun>[1]["relics"]> }),
    ...(extra.length === 0 ? {} : { deck: [...game.content.starterDeck, ...(difficulty === "hard" ? [game.content.hardJunk] : []), ...extra].map((card) => ({ card: card as (typeof game.content.starterDeck)[number], upgraded: false })) }),
    ...(log?.profile === undefined || log.profile === null ? {} : { profile: log.profile as NonNullable<Parameters<typeof core.newRun>[1]["profile"]> }),
    ...(log?.coldOpen === undefined || log.coldOpen === "" ? {} : { coldOpen: log.coldOpen as NonNullable<Parameters<typeof core.newRun>[1]["coldOpen"]> }),
  });
  const began = at === undefined ? null : (await import("./given.ts")).fightOf(game, state, start.again ?? [], at);
  if (began !== null) state = began.state;
  const acting = start.from === undefined && toAct === undefined ? null : await import("./from-act.ts");
  if (start.from !== undefined) state = acting!.goOn(game, start.from, start.seed);
  const turned: Turned[] = [];
  const again = at === undefined ? start.again : undefined;
  const sameStart = log?.hash === undefined ? undefined : await beganThere(id, state, start, log.hash);
  const from = process.cpuUsage();
  const until = cut?.ms === undefined ? Infinity : performance.now() + cut.ms;
  let fightsLeft = cut?.fights ?? Infinity;
  bot.reset();
  const record = new RunRecord(game, state);
  const turns = acts === true ? new ActsRecord(game, state) : null;
  const round = new RoundTrip();
  for (let i = 0; i < MOST_ACTIONS && state.screen.screen !== "over" && fightsLeft > 0 && performance.now() < until && state.run.act <= (toAct ?? Infinity); i++) {
    if (state.screen.screen === "encounter" && state.screen.enc.turn > Math.min(MOST_TURNS, position?.turns ?? Infinity)) break;
    if ((position ?? at) !== undefined && state.screen.screen !== "encounter") break;
    const obs = core.observe(game, state);
    const before = again?.[i];
    if (before === undefined && again !== undefined) break;
    (bot as { sees?(s: GameState): void }).sees?.(state);
    const said = before ?? bot.decide(obs, saltedModel(publicModel(game, state), start.salt)).key;
    const key = before !== undefined || state.screen.screen === "encounter" ? said : round.way(state, said, () => core.legalActions(game, state).map((a) => a.key));
    const legal = core.legalAction(game, state, key);
    if (legal === null) throw new Error(`${bot.name} chose ${key}, which the game does not allow (act ${state.run.act}, day ${state.run.day}, action ${i + 1})`);
    const next = core.step(game, state, legal.action, { events: true });
    if (!next.ok) throw new Error(`the game refused ${key}, which it had listed (act ${state.run.act}, day ${state.run.day}, action ${i + 1})`);
    record.step(state, obs, legal.action, next.state, next.events);
    turns?.step(state, obs, legal.action);
    if (state.screen.screen === "encounter" && next.state.screen.screen !== "encounter") fightsLeft--;
    if (toAct !== undefined && next.state.run.act > state.run.act) turned.push(acting!.turnedBy(state, legal.key, next.state));
    state = next.state;
  }
  const spent = process.cpuUsage(from);
  const { result, act, day, ...rest } = record.finish(state);
  const told = turns?.finish();
  const { stays } = bot as { readonly stays?: PlayedRow["stays"] };
  const mind = inMindOf(bot), went = wentOf(bot);
  // The turn a position is left at has begun and is nobody's.
  const its = told === undefined || position?.turns === undefined ? told : { ...told, turns: told.turns.filter((t) => t.turn <= position.turns!) };
  return {
    seed: start.seed,
    difficulty: start.difficulty,
    salt: start.salt,
    ...(start.tuning === undefined ? {} : { tuning: start.tuning }),
    ...(log === undefined ? {} : { start: log.id }),
    ...(position === undefined ? {} : { start: position.id, mech: state.run.mech }),
    ...(start.from === undefined ? {} : { start: start.from.id }),
    ...(at === undefined ? {} : { start: at.id, ...(began?.had === undefined ? {} : { had: began.had }), ...(began?.gave === undefined ? {} : { gave: began.gave }) }),
    result,
    act,
    day,
    seconds: Math.round((spent.user + spent.system) / 1e4) / 100,
    ...rest,
    ...(its === undefined ? {} : { acts: its }),
    ...(toAct === undefined ? {} : { turned }),
    ...(stays === undefined ? {} : { stays }),
    ...(mind === null ? {} : { mind }),
    ...(went === null ? {} : { went }),
    plays,
    ...(sameStart === undefined ? {} : { sameStart }),
  };
}

/**
 * The model a player guesses with, its guesses drawn again by `salt`: what it cannot see (the order of the draw pile, a
 * hidden intent) is sampled from the same public facts, by other rolls. At 0 it is the sim's own model.
 */
function saltedModel(m: PublicModel, salt: number): PublicModel {
  return salt === 0 ? m : { ...m, key: mix(m.key, salt), sample: (k) => m.sample(mix(k, salt)) };
}

/** The part of a page's engine (packages/shell/src/engine.ts) that says how it begins a run. */
type PageEngine = {
  newRun(setup: { readonly seed: number; readonly difficulty: string; readonly variant: string | null }, profile: unknown): unknown;
  readonly profiles: { parse(raw: unknown): unknown };
  readonly pack?: { state(s: unknown): unknown };
};

/**
 * Whether `state` is where the log's run began, by the hash in the log. That hash is of the state the page held: the
 * run's own, or, for a game with an engine of its own for its page, that engine's, which has the run's inside. Undefined
 * where the build cannot say: it has no such hash, or its page does not load here.
 */
async function beganThere(id: string, state: GameState, start: Start, hash: string): Promise<boolean | undefined> {
  const file = join(YARD, "packages/protocol/src/index.ts");
  if (!existsSync(file)) return undefined;
  const { stateHash } = (await import(pathToFileURL(file).href)) as { stateHash?: (s: unknown) => string };
  if (stateHash === undefined) return undefined;
  if (stateHash(state) === hash) return true;
  const page = await (pages[id] ??= pageOf(id));
  if (typeof page === "string") return page === "none" ? false : undefined;
  const held = page.newRun({ seed: start.seed, difficulty: start.difficulty, variant: start.log?.tuning ?? null }, page.profiles.parse(start.log?.profile ?? null));
  return stateHash(held) === hash && stateHash(page.pack === undefined ? held : page.pack.state(held)) === stateHash(state);
}

/** Each game's page engine, loaded once a process: it takes seconds. */
const pages: Record<string, Promise<PageEngine | "none" | "does not load">> = {};

async function pageOf(id: string): Promise<PageEngine | "none" | "does not load"> {
  const file = join(YARD, "packages/shell/node/load.ts");
  if (!existsSync(file)) return "none";
  type Loader = { shellGameIds(): readonly string[]; loadShellClient(m: unknown): Promise<{ readonly engine: PageEngine }> };
  const load = (await import(pathToFileURL(file).href)) as Loader;
  if (!load.shellGameIds().includes(id)) return "none";
  const { readManifest } = (await import(pathToFileURL(MANIFESTS).href)) as { readManifest(id: string): unknown };
  return load.loadShellClient(readManifest(id)).then((c) => c.engine, () => "does not load");
}
