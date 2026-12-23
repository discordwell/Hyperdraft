// The balance read after the owner plays (BRIEF 5.23, 5.24; row B5.23-balance-read): his recorded runs of a game the
// shell draws, each replayed through the game's own engine, read for the maintainer and for him in plain words and few
// numbers. A reading, never a gate. It says:
//
//   - how far each run got and where it ended;
//   - which cards and which choices between fights he took most, and which he never took though they were offered;
//   - which one line of play did most of his damage, and what share (5.24: "It just kind of happens. You just put it at
//     the end" was one card dealing most of it);
//   - how much of each fight's foes' moves were hidden when he ended his turn, and whether he lifted one (5.23: hiding
//     is worth its annoyance only if he has an answer and uses it);
//   - how his runs sit against the strongest test player's on the same starts, named in words, and how the other test
//     players did there (`playersOn`): each plays from each run's own start, taken from the record (its seed,
//     difficulty, variant and profile), so it meets the same draws;
//   - what in it departs from the targets (harness/targets.ts), each against its line, with what it rests on.
//
// It opens on a first screen of at most a dozen short lines (`balanceGlance`): how far, how far the strongest test
// player got from the same starts, what did the work and its share, what was never taken, what was hidden, where it
// departs from the targets. The rest (`balanceParts`) is behind it. A list cut short says what the cut left, a tie
// above all (`cut`, `cutWords`).
//
// A run whose build this tree cannot replay (its content or schema moved since, as it does between the stop he played
// and the next) is read on the build that wrote it: a scratch copy of its commit (run/on-build.ts `copyBuild`), whose own
// engine, pack, core and test players this reading drives, removed when the reading ends. A run no build can replay
// (its commit not in the repository, a build changed and not committed) is said so, with what its record says of
// itself: never a guess.
//
// Where the runs are: the play server's default folder (tools/play-server/serve.ts DEFAULT_LOGS), `playtests/runlogs`,
// and the folders `yard owner-runs` reads (`humanRunFolders`). A run in two folders counts once, as its longest record.
// `pnpm yard balance` prints it; the stop page draws it (stop/read.ts, page.ts "Your play").
//
// Damage is credited as the engine's log says it: a hit inside a card's play is that card's; a hit after a module's
// event about a card (its `about`, else the card its own words name: the second game's "Block 4: Pick fires") is that
// card's; a hit inside a relic's or a held card's trigger is that relic's or card's; a status's tick is the status's.

import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { CardUid, CaseTier, Game, GameState, LegalAction } from "../../packages/core/src/index.ts";
import type { Manifest } from "../../packages/core/src/manifest.ts";
import type { RunLog } from "../../packages/protocol/src/index.ts";
import type { ShellClient } from "../../packages/shell/node/load.ts";
import type { Bot } from "../../packages/sim/src/index.ts";
import { LIMITS, TARGETS } from "../targets.ts";

/** This tree's yard folder: a build of another commit is a scratch copy laid out the same. */
const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

export type Result = "won" | "lost" | "abandoned" | "unfinished";

/** One fight as a run met it. */
export type FightRead = {
  readonly name: string;
  readonly tier: CaseTier | null;
  readonly act: number;
  readonly result: "won" | "lost" | "left";
  readonly turns: number;
  readonly maxHp: number;
  readonly hpIn: number;
  readonly hpOut: number;
  /** Health the fight's first foe turn took; null when no foe turn came. */
  readonly firstFoeTurn: number | null;
  /** His turn ends in the fight, and those he made with a foe's move hidden. */
  readonly ends: number;
  readonly blind: number;
  /** Steps of his after which a foe's move hidden before it was shown, the foe still in the fight. */
  readonly lifted: number;
};

/** A card or relic as a run offered it (a reward, the shop) and took it. */
export type Offer = { readonly kind: "card" | "relic"; readonly name: string; readonly offered: number; readonly taken: number };

/** A choice between fights, in the game's words where it has some: offered at how many decisions, taken how often. */
export type Choice = { readonly what: string; readonly offered: number; readonly taken: number };

/** Where a run ended: its result, its act, the fight it ended in or last fought, and the fights it won. */
export type Reach = { readonly result: Result; readonly act: number; readonly fight: string | null; readonly won: number };

/** A test player's line from a run's own start, or why there is none. */
export type RefLine = { readonly reach: Reach } | { readonly why: string };

/**
 * A test player tried from his runs' starts: which (`id`, the same on every build), in words, its sim flags, and on the
 * starts it was tried on how many it played to an end, how many it won and how far it went in all (`depth` summed).
 */
export type PlayerRead = { readonly id: string; readonly name: string; readonly flags: string; readonly starts: number; readonly won: number; readonly depth: number };

export type RunRead = {
  readonly run: string;
  readonly file: string;
  readonly startedAt: string | null;
  readonly build: string | null;
  readonly difficulty: string;
  readonly variant: string | null;
  readonly seed: number;
  readonly reach: Reach;
  readonly fights: readonly FightRead[];
  readonly picks: readonly Offer[];
  readonly choices: readonly Choice[];
  /** Damage dealt to foes, by what dealt it, the most first. */
  readonly damage: readonly { readonly source: string; readonly amount: number }[];
  /**
   * The steps that lifted a hidden move: how many, how many of them felled a foe (the order of play), and each card in
   * play in the others, with how many of those it was in and how many of all his turn ends, so a card in every turn is
   * not taken for the answer.
   */
  readonly lifts: Lifts;
  /** The strongest test player's line from this run's start (`BalanceRead.reference` names it). */
  readonly reference: RefLine;
  /** Each test player's line from this run's start, in the order tried: all of them, or the strongest alone past the runs they were tried on. */
  readonly players: readonly { readonly player: string; readonly line: RefLine }[];
  /** The commit whose build it was read on, when not this tree's (its content had moved on). */
  readonly readOn: string | null;
};

export type Lifts = { readonly steps: number; readonly fell: number; readonly ends: number; readonly cards: readonly { readonly name: string; readonly lifts: number; readonly ends: number }[] };

/** A record this tree cannot replay: its file and build, why, and what the record says of itself. */
export type Refused = { readonly run: string; readonly file: string; readonly build: string | null; readonly reason: string; readonly says: string };

/**
 * A target his runs depart from: its id, in a sentence his reading, what it rests on and the target's line (`says`), and
 * the same in a short line for the read's first screen (`short`).
 */
export type Departure = { readonly target: string; readonly says: string; readonly short: string };

export type BalanceRead = {
  readonly game: string;
  readonly title: string;
  readonly runs: readonly RunRead[];
  readonly refused: readonly Refused[];
  /** Who the strongest test player is, in words ("the shipped expert"); null when none played. */
  readonly reference: string | null;
  /** Each test player tried, in the order a tie goes, with how it did on the starts of the runs every one played (`tried`). */
  readonly players: readonly PlayerRead[];
  /** The most recent runs every test player played from: all the runs read, or the newest `PLAYER_STARTS`. */
  readonly tried: number;
  /** Each test player a build names and could not make, with why. */
  readonly unmade: readonly string[];
  readonly departures: readonly Departure[];
  /** The folders read, as shown. */
  readonly folders: readonly string[];
};

// ---- reading one run ---------------------------------------------------------------------------------------------------

type Ev = { readonly e: string; readonly [k: string]: unknown };
type Entry = Ev | { readonly block: string; readonly label?: string; readonly children: readonly Entry[] };
const isBlock = (x: Entry): x is Extract<Entry, { readonly block: string }> => "children" in x;

const TIER_WORDS: Readonly<Record<CaseTier, string>> = { normal: "an ordinary fight", elite: "a harder fight", boss: "the act's last fight" };
const OFF_DUTY: Readonly<Record<string, string>> = { rest: "rest", study: "study", fence: "the shop" };

/** Escapes a name for a pattern. */
const re = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The card a module's words name: the longest card name standing as words in them, or null. */
function namedIn(words: string, names: readonly string[]): string | null {
  for (const n of names) if (new RegExp(`(^|[^A-Za-z])${re(n)}([^A-Za-z]|$)`).test(words)) return n;
  return null;
}

/** The core's readers a run is read with: this tree's, or those of the build that wrote the run. */
export type Core = Pick<typeof import("../../packages/core/src/index.ts"), "observe" | "legalActions" | "legalAction" | "step" | "gameForRun">;

/** Everything a run of the game is read with: its pack, the engine's core state and names, and the core's readers. */
export type Reader = {
  readonly game: Game;
  readonly inner: (s: unknown) => GameState;
  readonly name: (s: unknown, key: string) => string;
  readonly core: Core;
};

/**
 * A step's log walked for its damage by source, the cards played or fired in it, and its foe turns' loss to the hero.
 * `acted`: the step is a module's act in the player's turn (core mechanic.ts Acts). Exported for its test.
 */
export function walkStep(game: Game, before: GameState, log: readonly Entry[], names: readonly string[], onDamage: (source: string, n: number) => void, acted = false): { readonly sources: ReadonlySet<string>; readonly foeTurns: readonly number[]; readonly endsTurn: boolean; readonly endedOn: number | null; readonly fell: boolean } {
  const cards = game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>;
  const relics = game.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>;
  const cardName = (uid: unknown): string => cards[before.run.deck[uid as CardUid]?.card ?? ""]?.name ?? "a card";
  const sources = new Set<string>();
  const foeTurns: number[] = [];
  let endsTurn = false;
  let endedOn: number | null = null;
  let fell = false;
  // A module's event that names the cards behind what it lands by share (core MechAbout.shares; ask only-skating
  // T5-strength-credit): the damage after it in its step that no event names is theirs by share, until a card is played
  // or another event names a source, as the strength measure reads it (discover strength.ts creditNamedLoss).
  type Shares = readonly { readonly name: string; readonly share: number }[];
  const sharesOf = (about: unknown): Shares | null => {
    const list = (about as { readonly shares?: readonly { readonly card: number; readonly share: number }[] } | undefined)?.shares ?? [];
    const named = list.flatMap((x) => (typeof x?.card === "number" && x.share > 0 && before.run.deck[x.card as CardUid] !== undefined ? [{ name: cardName(x.card), share: x.share }] : []));
    return named.length === 0 ? null : named;
  };
  const walk = (entries: readonly Entry[], from: string, foeTurn: { n: number } | null, inherited: Shares | null = null): void => {
    let cur = from;
    let shares = inherited;
    for (const x of entries) {
      if (isBlock(x)) {
        let src = cur;
        if (x.block === "play") {
          shares = null;
          const moved = x.children.find((y) => !isBlock(y) && y.e === "cardMoved" && y["from"] === "hand" && y["to"] === "resolving") as Ev | undefined;
          if (moved !== undefined) src = cardName(moved["card"]);
          // A module's act in the turn plays no card: what it does is the act's, by its name, until an event names a card.
          else if (acted && x.label !== undefined) src = x.label;
          sources.add(src);
        }
        if (x.block === "endTurn") endsTurn = true;
        if (x.block === "enemyTurn") {
          const t = { n: 0 };
          walk(x.children, src, t, shares);
          foeTurns.push(t.n);
          continue;
        }
        walk(x.children, src, foeTurn, shares);
        continue;
      }
      if (x.e === "triggered") {
        const by = x["by"] as { readonly src: string; readonly relic?: string; readonly card?: number };
        cur = by.src === "relic" ? (relics[by.relic ?? ""]?.name ?? "a relic") : by.src === "habit" ? cardName(by.card) : "a foe's own act";
        shares = null;
      } else if (x.e === "mech") {
        const about = x["about"] as { readonly card?: number } | undefined;
        shares = sharesOf(about);
        for (const sh of shares ?? []) sources.add(sh.name);
        const named = about?.card !== undefined ? cardName(about.card) : typeof x["told"] === "string" ? namedIn(x["told"], names) : null;
        if (named !== null) {
          cur = named;
          sources.add(named);
        }
      } else if (x.e === "defeated") {
        fell = true;
      } else if (x.e === "encounterEnded") {
        endedOn = x["turn"] as number;
      } else if (x.e === "hp") {
        const unit = x["unit"] as { readonly unit: string };
        const delta = x["delta"] as number;
        // A loss whose event names its card or relic (core loseHp's `by`) is that one's, whatever came before it.
        const by = x["by"] as { readonly src: string; readonly card?: number; readonly relic?: string } | undefined;
        const named = by?.card !== undefined ? cardName(by.card) : by?.src === "relic" ? (relics[by.relic ?? ""]?.name ?? null) : null;
        if (unit.unit === "enemy" && delta < 0) {
          if (named === null && shares !== null && x["cause"] !== "bleeding") {
            const total = shares.reduce((a, sh) => a + sh.share, 0);
            for (const sh of shares) onDamage(sh.name, (-delta * sh.share) / total);
          } else onDamage(named ?? (x["cause"] === "bleeding" ? "Bleeding" : cur), -delta);
        }
        if (unit.unit === "player" && delta < 0 && foeTurn !== null) foeTurn.n += -delta;
      }
    }
  };
  walk(log, "something the log does not name", null);
  return { sources, foeTurns, endsTurn, endedOn, fell };
}

/** The cases a legal action follows or travels to, and its words as a choice between fights; null for one that is no choice. */
function choiceWords(game: Game, s: GameState, l: LegalAction, name: () => string): string | null {
  const a = l.action;
  const tier = (c: string | null | undefined): string | null => (c == null ? null : (TIER_WORDS[game.content.cases[c as keyof typeof game.content.cases]?.tier ?? "normal"] ?? null));
  switch (a.t) {
    case "follow": {
      const lead = game.content.leads[a.lead];
      if (lead === undefined) return "a lead";
      const t = lead.target;
      return tier(t.kind === "case" ? t.case : (t.routes[a.route ?? 0]?.case ?? null)) ?? "a lead";
    }
    case "travel": {
      const stop = s.run.map?.stops.find((x) => x.id === a.stop);
      const word = stop === undefined ? null : game.content.map?.kinds[stop.kind]?.word;
      return word ?? (stop?.case == null ? "a stop" : tier(stop.case));
    }
    case "offDuty":
      return OFF_DUTY[a.what] ?? a.what;
    case "skipCard":
      return "skip the card";
    case "upgrade":
      return "upgrade a card";
    case "removeCard":
      return "remove a card";
    case "mech": {
      // A module's act between fights, by the first word of its name in the game's words ("Forge Pick to bluesilver").
      const first = name().split(/[\s,]/)[0];
      return first === undefined || first === "" ? "the module's act" : first;
    }
    default:
      return null;
  }
}

/** Reads one replayed run: call `step` for each step in order, then `done`. */
export function runReader(r: Reader, start: GameState) {
  const game0 = r.game;
  const names = Object.values(game0.content.cards as Readonly<Record<string, { readonly name: string }>>).map((c) => c.name).sort((a, b) => b.length - a.length);
  const fights: FightRead[] = [];
  type Open = { name: string; tier: CaseTier | null; act: number; maxHp: number; hpIn: number; turns: number; first: number | null; ends: number; blind: number; lifted: number };
  let open = null as Open | null;
  const picks = new Map<string, { kind: "card" | "relic"; name: string; offered: number; taken: number }>();
  const choices = new Map<string, { offered: number; taken: number }>();
  const damage = new Map<string, number>();
  const lifts = { steps: 0, fell: 0, ends: 0 };
  const liftCards = new Map<string, { lifts: number; ends: number }>();
  let won = 0;
  let last: string | null = null;
  const caseOf = (s: GameState): string | null => (s.screen.screen === "encounter" ? s.screen.enc.caseId : null);
  const openFight = (s: GameState): void => {
    const c = caseOf(s)!;
    const def = s.screen.screen === "encounter" ? gameOf(s).content.cases[c as keyof Game["content"]["cases"]] : undefined;
    open = { name: def?.name ?? c, tier: def?.tier ?? null, act: s.run.act, maxHp: s.run.maxHp, hpIn: s.run.hp, turns: 0, first: null, ends: 0, blind: 0, lifted: 0 };
    last = open.name;
  };
  const gameOf = (s: GameState): Game => r.core.gameForRun(game0, s.run);
  if (caseOf(start) !== null) openFight(start);
  const hiddenOf = (game: Game, s: GameState): ReadonlyMap<number, boolean> => {
    const o = r.core.observe(game, s);
    if (o.screen.view !== "encounter") return new Map();
    return new Map(o.screen.enemies.filter((e) => e.intent !== null || e.intentHidden === true).map((e) => [e.uid as number, e.intentHidden === true]));
  };
  return {
    step(entry: { readonly key: string }, beforeOuter: unknown, afterOuter: unknown, log: readonly unknown[]): void {
      const before = r.inner(beforeOuter);
      const after = r.inner(afterOuter);
      const game = gameOf(before);
      if (before.screen.screen !== "encounter") {
        const legal = r.core.legalActions(game, before);
        const taken = legal.find((l) => l.key === entry.key);
        const seen = new Set<string>();
        for (const l of legal) {
          if (l.action.t === "takeCard" || l.action.t === "buyCard") {
            const { t, card } = l.action;
            const choice = before.screen.screen === "reward" ? before.screen.queue[0] : undefined;
            const partner = t === "takeCard" && choice?.choice === "card" ? choice.options.find((o) => o.card === card)?.partner : undefined;
            for (const id of partner === undefined ? [card] : [card, partner.card]) {
              const n = (game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>)[id]?.name ?? id;
              const p = picks.get(`card:${n}`) ?? { kind: "card" as const, name: n, offered: 0, taken: 0 };
              p.offered++;
              if (l === taken) p.taken++;
              picks.set(`card:${n}`, p);
            }
            continue;
          }
          // A trade is legal once for each card that pays: the card had for it is offered once a page.
          if (l.action.t === "tradeCard") {
            const id = l.action.card;
            if (seen.has(`trade:${id}`)) continue;
            seen.add(`trade:${id}`);
            const n = (game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>)[id]?.name ?? id;
            const p = picks.get(`card:${n}`) ?? { kind: "card" as const, name: n, offered: 0, taken: 0 };
            p.offered++;
            if (taken?.action.t === "tradeCard" && taken.action.card === id) p.taken++;
            picks.set(`card:${n}`, p);
            continue;
          }
          if (l.action.t === "takeRelic" || l.action.t === "buyRelic") {
            const n = (game.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>)[l.action.relic]?.name ?? l.action.relic;
            const p = picks.get(`relic:${n}`) ?? { kind: "relic" as const, name: n, offered: 0, taken: 0 };
            p.offered++;
            if (l === taken) p.taken++;
            picks.set(`relic:${n}`, p);
            continue;
          }
          const w = choiceWords(game, before, l, () => r.name(beforeOuter, l.key));
          if (w === null) continue;
          const c = choices.get(w) ?? { offered: 0, taken: 0 };
          if (!seen.has(w)) c.offered++;
          seen.add(w);
          if (l === taken) c.taken++;
          choices.set(w, c);
        }
      }
      const walked = walkStep(game, before, log as readonly Entry[], names, (source, n) => damage.set(source, (damage.get(source) ?? 0) + n), entry.key.startsWith("mech:"));
      const f = open;
      if (f !== null && caseOf(before) !== null) {
        if (walked.endsTurn) {
          const hidden = hiddenOf(game, before);
          f.ends++;
          lifts.ends++;
          for (const c of walked.sources) liftCards.set(c, { lifts: liftCards.get(c)?.lifts ?? 0, ends: (liftCards.get(c)?.ends ?? 0) + 1 });
          if ([...hidden.values()].some((h) => h)) f.blind++;
        }
        if (f.first === null && walked.foeTurns.length > 0) f.first = walked.foeTurns[0]!;
        if (walked.endedOn !== null) f.turns = walked.endedOn;
        if (caseOf(after) === caseOf(before)) {
          const was = hiddenOf(game, before);
          const now = hiddenOf(game, after);
          if ([...was].some(([uid, h]) => h && now.get(uid) === false)) {
            f.lifted++;
            lifts.steps++;
            if (walked.fell) lifts.fell++;
            else for (const c of walked.sources) liftCards.set(c, { lifts: (liftCards.get(c)?.lifts ?? 0) + 1, ends: liftCards.get(c)?.ends ?? 0 });
          }
        }
      }
      // A fight ends when its screen leaves it; another begins when a screen enters one.
      if (f !== null && caseOf(before) !== null && caseOf(after) !== caseOf(before)) {
        const lost = after.screen.screen === "over" && after.screen.result === "lost";
        fights.push({ name: f.name, tier: f.tier, act: f.act, result: lost ? "lost" : "won", turns: Math.max(1, f.turns || f.ends), maxHp: f.maxHp, hpIn: f.hpIn, hpOut: after.run.hp, firstFoeTurn: f.first, ends: f.ends, blind: f.blind, lifted: f.lifted });
        if (!lost) won++;
        open = null;
      }
      if (caseOf(after) !== null && caseOf(after) !== caseOf(before)) openFight(after);
    },
    done(final: unknown, result: Result): Omit<RunRead, "run" | "file" | "startedAt" | "build" | "difficulty" | "variant" | "seed" | "reference" | "players" | "readOn"> {
      const s = r.inner(final);
      const f = open;
      if (f !== null) fights.push({ name: f.name, tier: f.tier, act: f.act, result: "left", turns: Math.max(1, f.turns), maxHp: f.maxHp, hpIn: f.hpIn, hpOut: s.run.hp, firstFoeTurn: f.first, ends: f.ends, blind: f.blind, lifted: f.lifted });
      return {
        reach: { result, act: s.run.act, fight: last, won },
        fights,
        picks: [...picks.values()].sort((a, b) => b.taken - a.taken || b.offered - a.offered || a.name.localeCompare(b.name)),
        choices: [...choices].map(([what, c]) => ({ what, ...c })).sort((a, b) => b.taken - a.taken || b.offered - a.offered),
        damage: [...damage].map(([source, amount]) => ({ source, amount })).sort((a, b) => b.amount - a.amount),
        lifts: { ...lifts, cards: [...liftCards].filter(([, c]) => c.lifts > 0).map(([name, c]) => ({ name, ...c })).sort((a, b) => b.lifts - a.lifts) },
      };
    },
  };
}

// ---- the test players --------------------------------------------------------------------------------------------------
//
// 2026-12-21 (BRIEF 5.78, the owner, 2026-12-21: "oh we should be comparing vs. the strongest test players"): his runs
// are set beside the strongest test player the build has, chosen by play on his own starts, and the reading names it in
// words with how the others did there, so no number is read as another player's. Which player is strongest differs by
// game: from the 11 of his Pelagic starts its build replays, this reading's players won 8 (the shipped expert), 1 (the
// measuring player) and 1 (the search), where the reading had compared him with the search alone.

/** A test player as a build names it: which (`id`, the same on every build), in words, and its sim flags. */
export type PlayerSpec = { readonly id: string; readonly name: string; readonly flags: readonly string[] };

/** A test player a build makes. */
export type TestPlayer = PlayerSpec & { readonly make: (game: Game) => Bot; readonly publicModel: (game: Game, s: GameState) => unknown };

/** The most recent runs every test player plays from; past them the strongest plays alone (each player is a run's time again). */
export const PLAYER_STARTS = 30;

/**
 * The test players a build names, in the order a tie between them goes: the shipped expert (sim SKILLS.expert), the
 * measuring player (ladder `measuringRung`), and the ladder's reference rung, else its search, which the reading played
 * alone before 5.78. Never the rollouts rung: one run of it took 298 s on Pelagic, the expert about 30. One a build is
 * too old to name is left out; one that throws is left out with why (`lacks`).
 */
function playersOf(sim: Readonly<Record<string, unknown>>, ladder: Readonly<Record<string, unknown>>, m: Manifest): { readonly players: readonly PlayerSpec[]; readonly lacks: readonly string[] } {
  const players: PlayerSpec[] = [];
  const lacks: string[] = [];
  const add = (id: string, name: string, flags: () => readonly string[] | null): void => {
    try {
      const f = flags();
      if (f !== null) players.push({ id, name, flags: f });
    } catch (x) {
      lacks.push(`${name}: ${x instanceof Error ? x.message.split("\n")[0] : String(x)}`);
    }
  };
  const expert = (sim["SKILLS"] as { readonly expert?: { readonly flags: string } } | undefined)?.expert;
  add("expert", "the shipped expert", () => (expert === undefined ? null : expert.flags.trim().split(/\s+/)));
  const rungsOf = ladder["rungsOf"] as typeof import("../jobs/ladder.ts").rungsOf | undefined;
  const measuring = ladder["measuringRung"] as typeof import("../jobs/ladder.ts").measuringRung | undefined;
  add("measuring", "the measuring player", () => (measuring === undefined ? null : (measuring(m)?.flags ?? null)));
  const rungs = (() => {
    try {
      return rungsOf?.(m).rungs ?? [];
    } catch (x) {
      lacks.push(`the ladder's rungs: ${x instanceof Error ? x.message.split("\n")[0] : String(x)}`);
      return [];
    }
  })();
  const rung = rungs.find((x) => x.id === "reference") ?? rungs.find((x) => x.id === "search");
  if (rung !== undefined) add("rung", rung.id === "reference" ? "the search with this game's drafter" : "the search", () => rung.flags);
  return { players, lacks };
}

/** A bot's spec as a key: two players whose flags make the same spec (in any order) are one player. */
const specKey = (spec: unknown): string => JSON.stringify(spec, (_, v: unknown) => (v !== null && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));

/** A test player's run from a core state to its end, on one build: where it ended. */
export function playerReach(core: Core, p: TestPlayer, game: Game, start: GameState, cap = 20_000): Reach {
  const { gameForRun, observe, legalAction, step } = core;
  const b = p.make(game);
  b.reset();
  let s = start;
  let won = 0;
  let last: string | null = s.screen.screen === "encounter" ? (game.content.cases[s.screen.enc.caseId]?.name ?? null) : null;
  for (let i = 0; i < cap && s.screen.screen !== "over"; i++) {
    const g = gameForRun(game, s.run);
    const d = b.decide(observe(g, s), p.publicModel(g, s) as never);
    const legal = legalAction(g, s, d.key);
    if (legal === null) throw new Error(`${p.name} chose ${d.key}, which is not legal`);
    const r = step(g, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`${p.name}'s ${d.key} was refused`);
    const was = s.screen.screen === "encounter" ? s.screen.enc.caseId : null;
    const now = r.state.screen.screen === "encounter" ? r.state.screen.enc.caseId : null;
    if (was !== null && now !== was && !(r.state.screen.screen === "over" && r.state.screen.result === "lost")) won++;
    if (now !== null && now !== was) last = game.content.cases[now]?.name ?? now;
    s = r.state;
  }
  const result: Result = s.screen.screen === "over" ? s.screen.result : "unfinished";
  return { result, act: s.run.act, fight: last, won };
}

// ---- the runs on disk --------------------------------------------------------------------------------------------------

/** Where a person's runs are: the play server's default folder, `playtests/runlogs`, and the folders `yard owner-runs` reads. */
export async function balanceFolders(yard: string): Promise<string[]> {
  const { humanRunFolders } = await import("../cmd/owner-runs.ts");
  const { DEFAULT_LOGS } = await import("../../tools/play-server/serve.ts");
  return [...new Set([...humanRunFolders(yard), join(yard, "playtests", "runlogs"), DEFAULT_LOGS])];
}

/** How far a reach got, to compare two: a won run first, then the act, then fights won. */
const depth = (r: Reach): number => (r.result === "won" ? 1e6 : r.act * 1000 + r.won);

export type BalanceOptions = {
  readonly manifest: Manifest;
  readonly folders: readonly string[];
  /** How a path is printed (relative, never an account's home). */
  readonly shown: (file: string) => string;
  /** Only runs started at or after this time (ISO); null: every run. */
  readonly since?: string | null;
  /** Play the test players from each run's start (default true). */
  readonly reference?: boolean;
  readonly commit?: string | null;
  /** Where a scratch copy of another build is made (default: the system's temp folder). */
  readonly scratch?: string;
  /** The test players tried, in the order a tie goes, in place of those each build names (`playersOf`); for a test, never the command's. */
  readonly players?: readonly { readonly name: string; readonly flags: readonly string[] }[];
  /** The most recent runs every test player plays from (default `PLAYER_STARTS`); for a test, never the command's. */
  readonly starts?: number;
};

/** What a run is read with: one build's engine, pack, core and the test players it makes (or why none), and those it could not. */
type Build = { readonly client: ShellClient; readonly game: Game; readonly core: Core; readonly players: readonly TestPlayer[] | { readonly why: string }; readonly lacks: readonly string[] };

/**
 * A build of the game, from a yard folder laid out as this one: this tree's, or a scratch copy of the commit that wrote
 * a run. Every part is that build's own module: its manifest reader, client loader, pack, core, sim and ladder. Its test
 * players are those it names (`playersOf`), or those given, each made by its own sim; two that make the same bot are one,
 * the first listed.
 */
async function buildAt(yard: string, m: Manifest | null, gameId: string, o: { readonly play: boolean; readonly players?: readonly PlayerSpec[] | undefined }): Promise<Build> {
  const from = <T>(rel: string): Promise<T> => import(pathToFileURL(join(yard, rel)).href) as Promise<T>;
  const mf = await from<typeof import("../../packages/core/node/manifest.ts")>("packages/core/node/manifest.ts");
  const man = m ?? mf.readManifest(gameId);
  const client = await (await from<typeof import("../../packages/shell/node/load.ts")>("packages/shell/node/load.ts")).loadShellClient(man);
  const game = ((await import(mf.packUrl(man))) as Readonly<Record<string, Game>>)[man.pack.export]!;
  const core = await from<Core>("packages/core/src/index.ts");
  if (!o.play) return { client, game, core, players: { why: "not played" }, lacks: [] };
  const none = (why: string): string => `its build makes no test player (${why})`;
  try {
    const sim = await from<typeof import("../../packages/sim/src/index.ts")>("packages/sim/src/index.ts");
    const { publicModel } = await from<typeof import("../../packages/sim/src/model.ts")>("packages/sim/src/model.ts");
    const named = o.players === undefined ? playersOf(sim, await from<Readonly<Record<string, unknown>>>("harness/jobs/ladder.ts"), man) : { players: o.players, lacks: [] };
    const lacks = [...named.lacks];
    const made: TestPlayer[] = [];
    const seen = new Set<string>();
    for (const p of named.players)
      try {
        const spec = sim.parseFlags(["--game", man.id, ...p.flags]).spec;
        const key = specKey(spec);
        if (seen.has(key)) continue;
        seen.add(key);
        made.push({ ...p, make: (g) => sim.makeBot(g, spec), publicModel: (g, s) => publicModel(g, s) });
      } catch (x) {
        lacks.push(`${p.name}: ${x instanceof Error ? x.message.split("\n")[0] : String(x)}`);
      }
    return { client, game, core, players: made.length > 0 ? made : { why: none(lacks.join("; ") || "it names none") }, lacks };
  } catch (x) {
    return { client, game, core, players: { why: none(x instanceof Error ? x.message.split("\n")[0]! : String(x)) }, lacks: [] };
  }
}

type Found = { readonly file: string; readonly log: RunLog };

/** A run replayed and read on a build, with its start, for the test players to play from. */
type Replayed = { readonly read: Omit<RunRead, "reference" | "players">; readonly build: Build; readonly start: GameState };

/** One run replayed and read on a build, or the refusal's words. */
async function replayOn(b: Build, f: Found, o: BalanceOptions, readOnCommit: string | null): Promise<Replayed | { readonly why: string }> {
  const { replayShellRun } = await import("../../packages/shell/node/replay.ts");
  const { refusalText } = await import("../../packages/protocol/src/index.ts");
  const e = b.client.engine;
  const inner = (s: unknown): GameState => (e.pack === undefined ? s : e.pack.state(s as never)) as GameState;
  const reader: Reader = { game: b.game, inner, name: (s, key) => e.name(e.observe(s as never), key as never), core: b.core };
  const h = f.log.header;
  const setup = h.setup as unknown as { readonly seed?: number; readonly difficulty?: string; readonly tuning?: string };
  let reading: ReturnType<typeof runReader> | null = null;
  const r = replayShellRun(b.client, f.log, o.commit ?? null, (st) => {
    reading ??= runReader(reader, inner(st.before));
    reading.step(st.entry, st.before, st.after, st.log as readonly unknown[]);
  });
  if (!r.ok) return { why: refusalText(r.refusal) };
  const read = ((reading as ReturnType<typeof runReader> | null) ?? runReader(reader, inner(r.run.start))).done(r.run.final, r.run.result);
  return { read: { run: h.runId, file: o.shown(f.file), startedAt: h.startedAt, build: h.build.commit, difficulty: String(setup.difficulty ?? "?"), variant: typeof setup.tuning === "string" ? setup.tuning : null, seed: Number(setup.seed ?? 0), ...read, readOn: readOnCommit }, build: b, start: inner(r.run.start) };
}

/**
 * The strongest of the test players tried: the one that won most of the starts, then went furthest on them in all
 * (`depth` summed), then the first listed (BRIEF 5.78); null when none played a start to its end.
 */
export function strongestOf(players: readonly PlayerRead[]): PlayerRead | null {
  let best: PlayerRead | null = null;
  for (const p of players) if (p.starts > 0 && (best === null || p.won > best.won || (p.won === best.won && p.depth > best.depth))) best = p;
  return best;
}

/**
 * The test players on his runs, newest first: every player from the starts of the newest `starts` runs, the strongest
 * of them chosen there (`strongestOf`), and the strongest alone from the rest. Each run's line is its own build's
 * player's; a build that cannot make a player says so in its line.
 */
function playersOn(order: readonly Replayed[], builds: readonly Build[], starts: number): { readonly runs: readonly RunRead[]; readonly players: readonly PlayerRead[]; readonly strongest: PlayerRead | null; readonly tried: number } {
  // The players in the order a tie goes, as the builds name them, this tree's first.
  const list: PlayerSpec[] = [];
  for (const b of builds) if (!("why" in b.players)) for (const p of b.players) if (!list.some((x) => x.id === p.id)) list.push(p);
  const lineOn = (x: Replayed, p: PlayerSpec): RefLine => {
    if ("why" in x.build.players) return { why: x.build.players.why };
    const made = x.build.players.find((q) => q.id === p.id);
    if (made === undefined) return { why: `its build cannot make ${p.name}` };
    try {
      return { reach: playerReach(x.build.core, made, x.build.game, x.start) };
    } catch (e) {
      return { why: e instanceof Error ? e.message : String(e) };
    }
  };
  const tried = order.slice(0, starts);
  const lines = new Map<Replayed, Map<string, RefLine>>(order.map((x) => [x, new Map()]));
  for (const x of tried) for (const p of list) lines.get(x)!.set(p.id, lineOn(x, p));
  const players: PlayerRead[] = list.map((p) => {
    const reached = tried.flatMap((x) => {
      const l = lines.get(x)!.get(p.id)!;
      return "reach" in l ? [l.reach] : [];
    });
    return { id: p.id, name: p.name, flags: p.flags.join(" "), starts: reached.length, won: reached.filter((r) => r.result === "won").length, depth: reached.reduce((a, r) => a + depth(r), 0) };
  });
  const strongest = strongestOf(players);
  const best = strongest === null ? undefined : list.find((p) => p.id === strongest.id);
  if (best !== undefined) for (const x of order.slice(starts)) lines.get(x)!.set(best.id, lineOn(x, best));
  const runs = order.map((x): RunRead => {
    const own = lines.get(x)!;
    const shown = best ?? list[0];
    const reference: RefLine = (shown === undefined ? undefined : own.get(shown.id)) ?? { why: "why" in x.build.players ? x.build.players.why : "no test player played a start to its end" };
    return { ...x.read, reference, players: list.flatMap((p) => (own.has(p.id) ? [{ player: p.name, line: own.get(p.id)! }] : [])) };
  });
  return { runs, players, strongest, tried: tried.length };
}

/**
 * Every person's run of the game in the folders, read newest first: on this build, else on the build that wrote it;
 * null for a game the shell does not draw. The test players then play from the runs' starts (`playersOn`).
 */
export async function readBalance(o: BalanceOptions): Promise<BalanceRead | null> {
  const { clientOf } = await import("../../packages/core/node/manifest.ts");
  const m = o.manifest;
  if (clientOf(m)?.kind !== "shell") return null;
  const { splitRuns } = await import("../../packages/shell/node/runs.ts");
  const { isHuman } = await import("../../packages/sim/src/index.ts");
  const { commitOf, copyBuild } = await import("../run/on-build.ts");
  const { topOf } = await import("../run/lanes.ts");
  const dirs = o.folders.filter((d) => existsSync(d) && statSync(d).isDirectory());
  const logs = splitRuns(dirs, m.id).shell.filter((l) => isHuman(l.log) && (o.since == null || (l.log.header.startedAt ?? "") >= o.since));
  // A run in two folders counts once, as its longest record.
  const byId = new Map<string, Found>();
  for (const l of logs) {
    const had = byId.get(l.log.header.runId);
    if (had === undefined || had.log.actions.length < l.log.actions.length) byId.set(l.log.header.runId, l);
  }
  const found = [...byId.values()].sort((a, b) => (b.log.header.startedAt ?? "").localeCompare(a.log.header.startedAt ?? ""));
  const empty: BalanceRead = { game: m.id, title: m.title, runs: [], refused: [], reference: null, players: [], tried: 0, unmade: [], departures: [], folders: dirs.map(o.shown) };
  if (found.length === 0) return empty;
  const make = { play: o.reference !== false, players: o.players?.map((p) => ({ id: p.name, ...p })) };
  const here = await buildAt(YARD, m, m.id, make);
  const builds: Build[] = [here];
  const read = new Map<string, Replayed>();
  const refusedHere = new Map<string, string>();
  for (const f of found) {
    const r = await replayOn(here, f, o, null);
    if ("why" in r) refusedHere.set(f.log.header.runId, r.why);
    else read.set(r.read.run, r);
  }
  // A run this tree cannot replay is read on the build that wrote it, one scratch copy a commit, kept until the test
  // players have played from its runs' starts and removed then.
  const refused: Refused[] = [];
  const says = (log: RunLog): string => (log.footer === null ? `its record stops after ${log.actions.length} actions, with no end` : `its record says it was ${log.footer.summary.result} after ${log.actions.length} actions`);
  const byCommit = new Map<string, Found[]>();
  for (const f of found.filter((x) => refusedHere.has(x.log.header.runId))) {
    const c = commitOf(f.log.header.build.commit);
    if (c === null || c.dirty || c.commit === (commitOf(o.commit ?? null)?.commit ?? null)) {
      refused.push({ run: f.log.header.runId, file: o.shown(f.file), build: f.log.header.build.commit, reason: `${refusedHere.get(f.log.header.runId)!}${c?.dirty ? "; its build had changes never committed, so no copy of it can be made" : ""}`, says: says(f.log) });
      continue;
    }
    byCommit.set(c.commit, [...(byCommit.get(c.commit) ?? []), f]);
  }
  const live = join(m.root, "yard");
  const copies: { readonly remove: () => void }[] = [];
  try {
    for (const [commit, fs] of byCommit) {
      const copy = copyBuild({ repo: topOf(live), commit, yard: live, ...(o.scratch === undefined ? {} : { scratch: o.scratch }) });
      const refuse = (f: Found, why: string) => refused.push({ run: f.log.header.runId, file: o.shown(f.file), build: f.log.header.build.commit, reason: `${refusedHere.get(f.log.header.runId)!}; on its own build: ${why}`, says: says(f.log) });
      if ("why" in copy) {
        for (const f of fs) refuse(f, copy.why);
        continue;
      }
      copies.push(copy);
      try {
        const there = await buildAt(copy.yard, null, m.id, make);
        builds.push(there);
        for (const f of fs) {
          const r = await replayOn(there, f, o, commit);
          if ("why" in r) refuse(f, r.why);
          else read.set(r.read.run, r);
        }
      } catch (x) {
        for (const f of fs) refuse(f, `its build did not load (${x instanceof Error ? x.message.split("\n")[0] : String(x)})`);
      }
    }
    const order = found.flatMap((f) => read.get(f.log.header.runId) ?? []);
    const p = playersOn(order, builds, o.starts ?? PLAYER_STARTS);
    const reference = p.strongest?.name ?? null;
    return { ...empty, runs: p.runs, refused, reference, players: p.players, tried: p.tried, unmade: [...new Set(builds.flatMap((b) => b.lacks))], departures: departuresOf(p.runs, reference) };
  } finally {
    for (const c of copies) c.remove();
  }
}

// ---- the targets -------------------------------------------------------------------------------------------------------

const pct = (x: number): string => `${Math.round(100 * x)}%`;
const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s.length % 2 === 1 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};
const quantile = (xs: readonly number[], q: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? Number.NaN : s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};

/**
 * What in his runs departs from the targets it can be read against, each in a sentence that gives the line; `player`
 * names the strongest test player, whose lines the runs hold (BRIEF 5.78).
 */
export function departuresOf(runs: readonly RunRead[], player: string | null): Departure[] {
  const out: Departure[] = [];
  const t = TARGETS as unknown as Readonly<Record<string, { readonly line: string; readonly value: number | readonly [number, number] | null }>>;
  // A target's line in the owner's words: the ledger's mark for a number held in a row (†) is the workshop's.
  const lineOf = (target: string): string => t[target]!.line.replaceAll("†", "").trim();
  const add = (target: string, says: string, short: string, also = "") => out.push({ target, says: `${says}; the target: ${lineOf(target)}${also}.`, short: `${short} (target: ${lineOf(target)}${also}).` });
  const fights = runs.flatMap((r) => r.fights);
  const ordinary = fights.filter((f) => f.tier === "normal" && f.result !== "left");
  // The first foe turn: a fight is listed where a share of its opening hands lose a share of the hero's health to it.
  const health = LIMITS["fights.first-turn-health"].value;
  const hands = LIMITS["fights.first-turn-hands"].value;
  const met = fights.filter((f) => f.firstFoeTurn !== null);
  const byFight = new Map<string, { met: number; rough: number }>();
  for (const f of met) {
    const q = byFight.get(f.name) ?? { met: 0, rough: 0 };
    q.met++;
    if (f.firstFoeTurn! / f.maxHp > health) q.rough++;
    byFight.set(f.name, q);
  }
  const listed = [...byFight].filter(([, q]) => q.rough > 0 && q.rough / q.met >= hands).sort((a, b) => b[1].rough - a[1].rough || b[1].met - a[1].met);
  if (listed.length > 0) {
    const rough = [...byFight.values()].reduce((a, q) => a + q.rough, 0);
    const worst = cut(listed, 3, ([, q]) => `${q.rough} of ${q.met}`);
    const quarter = hands === 0.25 ? "a quarter" : pct(hands);
    out.push({
      target: "fights.first-turn-health",
      says: `The first foe turn took more than ${pct(health)} of your health in ${rough} of your ${met.length} fights, most at ${worst.shown.map(([name, q]) => `${name} (${q.rough} of ${q.met})`).join(", ")}${cutWords(worst, ([name]) => name, "fights")}; a fight should do that in fewer than ${quarter} of its starts.`,
      short: `${listed.length === 1 ? "One fight" : `${capital(count(listed.length))} fights`} took over ${pct(health)} of your health on the first foe turn in ${quarter} of ${listed.length === 1 ? "its" : "their"} starts or more (target: none).`,
    });
  }
  if (ordinary.length > 0) {
    const one = ordinary.filter((f) => f.result === "won" && f.turns <= 1).length;
    if ((100 * one) / ordinary.length > (t["pace.one-turn-closes"]!.value as number)) add("pace.one-turn-closes", `You closed ${one} of your ${ordinary.length} ordinary fights in one turn`, `${one} of ${ordinary.length} ordinary fights closed in one turn`);
    const [lo] = t["pace.median-turns"]!.value as readonly [number, number];
    for (const act of [...new Set(ordinary.map((f) => f.act))].sort()) {
      const here = ordinary.filter((f) => f.act === act);
      const m = median(here.map((f) => f.turns));
      if (m < (act === 1 ? lo : lo + 1) - 1) add("pace.median-turns", `Your ${here.length} ordinary fights in Act ${act} took ${m} turns at the median`, `Act ${act}'s ordinary fights took ${m} turns at the median`);
    }
    const cost = ordinary.map((f) => Math.max(0, f.hpIn - f.hpOut) / f.maxHp);
    const clean = cost.filter((c) => c === 0).length / cost.length;
    const [cLo, cHi] = t["fights.clean-share"]!.value as readonly [number, number];
    if (100 * clean < cLo || 100 * clean > cHi) add("fights.clean-share", `${pct(clean)} of your ${cost.length} ordinary fights cost no health`, `${pct(clean)} of your ordinary fights cost no health`);
    const p90 = quantile(cost, 0.9);
    if (100 * p90 < (t["fights.p90-cost"]!.value as number)) add("fights.p90-cost", `The dearest tenth of your ordinary fights cost ${pct(p90)} of your health or less`, `Your dearest ordinary fights cost ${pct(p90)} of your health or less`);
    const healthy = ordinary.filter((f) => f.hpIn / f.maxHp > 0.6);
    const died = healthy.filter((f) => f.result === "lost");
    if (died.length > 0 && (100 * died.length) / healthy.length > (t["fights.healthy-run-death"]!.value as number)) add("fights.healthy-run-death", `You lost ${died.map((f) => f.name).join(" and ")}, ${died.length === 1 ? "an ordinary fight" : "ordinary fights"} entered above 60% health: ${died.length} of ${healthy.length} such fights`, `You lost ${died.length} of ${healthy.length} ordinary fights entered above 60% health`);
  }
  const hard = runs.filter((r) => r.difficulty === "hard" && "reach" in r.reference);
  if (hard.length > 0) {
    const won = hard.filter((r) => "reach" in r.reference && r.reference.reach.result === "won").length;
    const few = hard.length < 10 ? `; ${count(hard.length)} ${hard.length === 1 ? "start is" : "starts are"} too few to be sure` : "";
    if ((100 * won) / hard.length < (t["hard.beatable"]!.value as number)) add("hard.beatable", `${capital(strongestWords(player))} won ${wonWords(won)} of the ${count(hard.length)} starts of your runs on Hard`, `${capital(player ?? "the strongest test player")} won ${wonWords(won)} of your ${count(hard.length)} starts on Hard`, few);
  }
  return out;
}

// ---- in words ----------------------------------------------------------------------------------------------------------

/**
 * The first `k` of a sorted list, and what the cut leaves: those beyond it that tie with the last shown on the figure
 * the line prints (`figure`), and how many more there are. A list cut inside a tie says so (the HP check: "Cards you took
 * most" named three cards taken in four of five runs and dropped a fourth taken as often).
 */
export function cut<T>(sorted: readonly T[], k: number, figure: (x: T) => string): { readonly shown: readonly T[]; readonly tied: readonly T[]; readonly more: number } {
  const shown = sorted.slice(0, k);
  const last = shown.at(-1);
  const beyond = sorted.slice(k);
  const tied = last === undefined ? [] : beyond.filter((x) => figure(x) === figure(last));
  return { shown, tied, more: beyond.length - tied.length };
}

/**
 * What a cut leaves, as the end of its line: ", and X as often", ", X as often, and 7 more fights"; with `counted` false,
 * the ones past the tie go unsaid (a list of the most, whose rest are fewer).
 */
export function cutWords<T>(c: { readonly tied: readonly T[]; readonly more: number }, name: (x: T) => string, things: string, counted = true): string {
  const parts = [
    ...(c.tied.length === 0 ? [] : [c.tied.length <= 2 ? `${c.tied.map(name).join(" and ")} as often` : `${count(c.tied.length)} more ${things} as often`]),
    ...(counted && c.more > 0 ? [`${count(c.more)} more ${things}`] : []),
  ];
  return parts.length === 0 ? "" : `, ${parts.length === 1 ? `and ${parts[0]}` : `${parts[0]}, and ${parts[1]}`}`;
}

const when = (iso: string | null): string => (iso === null ? "at a time not recorded" : `${iso.slice(0, 10)} ${iso.slice(11, 16)}`);
const NUMBER = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const count = (n: number): string => NUMBER[n] ?? String(n);
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
const wonWords = (n: number): string => (n === 0 ? "none" : count(n));

/** The strongest test player in words, named (BRIEF 5.78): "the strongest test player (the shipped expert)". */
const strongestWords = (name: string | null): string => `the strongest test player${name === null ? "" : ` (${name})`}`;

/**
 * How the other test players did on the starts every one played from, in a line: on every start ("On the same starts,
 * the measuring player won two; the search won one."), or on the newest of many, with the strongest's own count there.
 */
function othersLine(b: BalanceRead, ids: boolean): string | null {
  const best = b.players.find((p) => p.name === b.reference);
  const others = b.players.filter((p) => p !== best);
  if (best === undefined || others.length === 0) return null;
  const of = (p: PlayerRead): string => `${p.name} won ${wonWords(p.won)}${p.starts === best.starts ? "" : ` of the ${count(p.starts)} it played to an end`}`;
  const flags = ids ? ` (${others.map((p) => `${p.name}: ${p.flags}`).join("; ")})` : "";
  if (b.tried >= b.runs.length) return `On the same starts, ${others.map(of).join("; ")}.${flags}`;
  return `The other test players played only your ${b.tried === 1 ? "most recent start" : `${count(b.tried)} most recent starts`}: there ${[best, ...others].map(of).join("; ")}.${flags}`;
}

/** Where a run ended, in words. */
export function reachWords(r: Reach): string {
  const at = r.fight === null ? "" : ` at ${r.fight}`;
  switch (r.result) {
    case "won":
      return "won";
    case "lost":
      return `lost in Act ${r.act}${at}, after ${count(r.won)} fight${r.won === 1 ? "" : "s"} won`;
    default:
      return `stopped in Act ${r.act}${at}, after ${count(r.won)} fight${r.won === 1 ? "" : "s"} won`;
  }
}

/** The parts of the read in plain words, each a heading and its lines: what the page and the command both print. */
export function balanceParts(b: BalanceRead, o: { readonly ids: boolean }): { readonly title: string; readonly lines: readonly string[] }[] {
  const parts: { title: string; lines: string[] }[] = [];
  const n = b.runs.length;
  if (n === 0 && b.refused.length === 0) return [{ title: "Your play", lines: [`No run of yours of ${b.title} is recorded yet. Once you play its build, your runs are read here.`] }];
  const id = (x: string): string => (o.ids ? ` (${x})` : "");
  parts.push({
    title: "How far each run got",
    lines: [
      ...b.runs.map((r, i) => `Run ${n - i}, ${when(r.startedAt)}, ${r.difficulty === "hard" ? "Hard" : "Regular"}: ${reachWords(r.reach)}.${id(r.readOn === null ? r.run : `${r.run}, read on its own build ${r.readOn}`)}`),
      ...b.refused.map((x) => `A run of an older build, which this build cannot replay, is not read: ${x.says}.${o.ids ? ` (${x.run}, build ${x.build ?? "unknown"}: ${x.reason})` : ""}`),
    ],
  });
  if (n === 0) return parts;
  const { most, never, chose, unchosen } = takenOf(b);
  const shownMost = cut(most, 3, ([, p]) => `${p.runs}`);
  const shownNever = cut(never, 4, ([, p]) => `${p.offered}`);
  const shownChose = cut(chose, 5, ([, c]) => `${c.taken} ${c.offered}`);
  parts.push({
    title: "What you took",
    lines: [
      most.length === 0 ? "You took no card." : `Cards you took most: ${shownMost.shown.map(([name, p]) => `${name} (in ${count(p.runs)} of ${count(n)} runs)`).join(", ")}${cutWords(shownMost, ([name]) => name, "cards", false)}.`,
      ...(never.length === 0 ? [] : [`Cards offered and never taken: ${shownNever.shown.map(([name, p]) => `${name} (offered ${times(p.offered)})`).join(", ")}${cutWords(shownNever, ([name]) => name, "cards")}.`]),
      ...(chose.length === 0 ? [] : [`Between fights you chose: ${shownChose.shown.map(([w, c]) => `${w} ${c.taken} of the ${c.offered} times it was offered`).join("; ")}${cutWords(shownChose, ([w]) => w, "choices", false)}.`]),
      ...(unchosen.length === 0 ? [] : [`Never chosen, though offered: ${unchosen.map(([w, c]) => `${w} (${times(c.offered)})`).join(", ")}.`]),
    ],
  });
  const work = workOf(b);
  if (work !== null)
    parts.push({
      title: "Where your damage came from",
      lines: [`${work.top} dealt ${pct(work.share)} of all your damage${work.peak === null ? "" : `, and ${pct(work.peak.share)} in run ${work.peak.run}`}.${work.next === null ? "" : ` The next was ${work.next.source}, ${pct(work.next.share)}.`}`],
    });
  const h = hiddenOf(b);
  if (h.ends > 0) {
    const darkest = cut(h.darkest, 3, ([, q]) => pct(q.blind / q.ends));
    const lifter = answerOf(b.runs);
    parts.push({
      title: "Moves hidden from you",
      lines: [
        h.blind === 0 ? "Every foe's move was shown each time you ended your turn." : `A foe's move was hidden when you ended ${pct(h.blind / h.ends)} of your turns (${h.blind} of ${h.ends}).${darkest.shown.length === 0 ? "" : ` Most in ${darkest.shown.map(([name, q]) => `${name} (${pct(q.blind / q.ends)})`).join(", ")}${cutWords(darkest, ([name]) => name, "fights", false)}.`}`,
        ...(h.blind === 0 ? [] : [h.lifted === 0 ? "You never brought a hidden move into view." : `A hidden move came into view ${times(h.lifted)}: ${h.fell === h.lifted ? (h.lifted === 1 ? "as a foe fell" : "each time as a foe fell") : `${h.fell} of them as a foe fell`}${lifter === null ? "" : `, and ${lifter.lifts} of the others while ${lifter.name} was in play (it was in play at ${pct(lifter.ends / lifter.of)} of all your turn ends)`}.`]),
      ],
    });
  }
  const refRuns = b.runs.filter((r) => "reach" in r.reference);
  if (refRuns.length > 0) {
    const further = refRuns.filter((r) => depth(r.reach) > depth((r.reference as { reach: Reach }).reach)).length;
    const same = refRuns.filter((r) => depth(r.reach) === depth((r.reference as { reach: Reach }).reach)).length;
    const refWon = refRuns.filter((r) => (r.reference as { reach: Reach }).reach.result === "won").length;
    const others = othersLine(b, o.ids);
    parts.push({
      title: "Against the strongest test player, on your own starts",
      lines: [
        `On the starts of your ${count(refRuns.length)} run${refRuns.length === 1 ? "" : "s"}, ${strongestWords(b.reference)} won ${wonWords(refWon)}; ${compared(further, same, refRuns.length - further - same)}.${id(b.players.find((p) => p.name === b.reference)?.flags ?? "")}`,
        ...(others === null ? [] : [others]),
        ...refRuns.map((r) => `Run ${n - b.runs.indexOf(r)}: you ${reachWords(r.reach)}; ${b.reference ?? "the test player"} ${reachWords((r.reference as { reach: Reach }).reach)}.`),
      ],
    });
  }
  parts.push({
    title: "Where it departs from the targets",
    lines: b.departures.length === 0 ? ["Nothing read here departs from a target."] : b.departures.map((d) => `${d.says}${id(d.target)}`),
  });
  return parts;
}

/** The cards he took most and never took, and the choices between fights he made and never made, each sorted. */
function takenOf(b: BalanceRead) {
  const picks = new Map<string, { offered: number; taken: number; runs: number }>();
  for (const r of b.runs)
    for (const p of r.picks.filter((x) => x.kind === "card")) {
      const q = picks.get(p.name) ?? { offered: 0, taken: 0, runs: 0 };
      q.offered += p.offered;
      q.taken += p.taken;
      if (p.taken > 0) q.runs++;
      picks.set(p.name, q);
    }
  const choices = new Map<string, { offered: number; taken: number }>();
  for (const r of b.runs)
    for (const c of r.choices) {
      const q = choices.get(c.what) ?? { offered: 0, taken: 0 };
      q.offered += c.offered;
      q.taken += c.taken;
      choices.set(c.what, q);
    }
  return {
    most: [...picks].filter(([, p]) => p.taken > 0).sort((a, x) => x[1].runs - a[1].runs || x[1].taken - a[1].taken || a[0].localeCompare(x[0])),
    never: [...picks].filter(([, p]) => p.taken === 0 && p.offered >= 2).sort((a, x) => x[1].offered - a[1].offered || a[0].localeCompare(x[0])),
    chose: [...choices].filter(([, c]) => c.taken > 0).sort((a, x) => x[1].taken - a[1].taken || x[1].offered - a[1].offered),
    unchosen: [...choices].filter(([, c]) => c.taken === 0 && c.offered > 0),
  };
}

/** The line of play that did most of his damage, its share, its run at its height, and the next; null with no damage. */
function workOf(b: BalanceRead): { readonly top: string; readonly share: number; readonly peak: { readonly run: number; readonly share: number } | null; readonly next: { readonly source: string; readonly share: number } | null } | null {
  const dmg = new Map<string, number>();
  for (const r of b.runs) for (const d of r.damage) dmg.set(d.source, (dmg.get(d.source) ?? 0) + d.amount);
  const total = [...dmg.values()].reduce((a, x) => a + x, 0);
  if (total === 0) return null;
  const [top, second] = [...dmg].sort((a, x) => x[1] - a[1]);
  const n = b.runs.length;
  const each = b.runs.filter((r) => r.damage.length > 0).map((r) => {
    const all = r.damage.reduce((a, d) => a + d.amount, 0);
    return { run: n - b.runs.indexOf(r), share: all === 0 ? 0 : (r.damage.find((d) => d.source === top![0])?.amount ?? 0) / all };
  });
  const peak = [...each].sort((a, x) => x.share - a.share)[0]!;
  return { top: top![0], share: top![1] / total, peak: n > 1 ? peak : null, next: second === undefined ? null : { source: second[0], share: second[1] / total } };
}

/** His turn ends, those with a foe's move hidden, the hidden moves that came into view, and the fights that hid most. */
function hiddenOf(b: BalanceRead) {
  const all = b.runs.flatMap((r) => r.fights);
  const byFight = new Map<string, { ends: number; blind: number }>();
  for (const f of all) {
    const q = byFight.get(f.name) ?? { ends: 0, blind: 0 };
    q.ends += f.ends;
    q.blind += f.blind;
    byFight.set(f.name, q);
  }
  return {
    ends: all.reduce((a, f) => a + f.ends, 0),
    blind: all.reduce((a, f) => a + f.blind, 0),
    lifted: all.reduce((a, f) => a + f.lifted, 0),
    fell: b.runs.reduce((a, r) => a + r.lifts.fell, 0),
    darkest: [...byFight].filter(([, q]) => q.ends >= 2 && q.blind / q.ends >= 0.5).sort((a, x) => x[1].blind / x[1].ends - a[1].blind / a[1].ends || x[1].ends - a[1].ends),
  };
}

/** The most lines the read's first screen holds: the owner reads by eye and wants few words (harness unit HR-C). */
export const GLANCE_LINES = 12;

/**
 * The read's first screen, at most `GLANCE_LINES` short lines: how far his runs got, how far the strongest test player
 * got from the same starts (named, and the others there), what did the work and its share, what he never took, what
 * was hidden from him, and where it departs from the targets. The rest (`balanceParts`) is
 * behind it: below it in the command, folded on the stop page. Before, the read opened on every part at once (606 words
 * on the second game, the HP check).
 */
export function balanceGlance(b: BalanceRead): readonly string[] {
  const n = b.runs.length;
  const older = b.refused.length === 0 ? "" : ` ${b.refused.length === 1 ? "One run" : `${capital(count(b.refused.length))} runs`} of an older build could not be read.`;
  if (n === 0) return [b.refused.length === 0 ? `No run of yours of ${b.title} is recorded yet.` : older.trim()];
  const out: string[] = [];
  const hard = b.runs.filter((r) => r.difficulty === "hard").length;
  const on = hard === n ? " on Hard" : hard === 0 ? " on Regular" : ` (${count(hard)} on Hard)`;
  if (n === 1) out.push(`One run${on}: ${reachWords(b.runs[0]!.reach)}.${older}`);
  else {
    const won = b.runs.filter((r) => r.reach.result === "won").length;
    const acts = (keep: (r: Result) => boolean) => b.runs.filter((r) => keep(r.reach.result)).map((r) => r.reach.act);
    const lost = acts((r) => r === "lost");
    const stopped = acts((r) => r !== "won" && r !== "lost");
    const inActs = (xs: readonly number[]) => (xs.length === 1 ? `in Act ${xs[0]}` : `in Acts ${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
    const parts = [`${count(won)} won`, ...(lost.length === 0 ? [] : [`${count(lost.length)} lost ${inActs(lost)}`]), ...(stopped.length === 0 ? [] : [`${count(stopped.length)} stopped ${inActs(stopped)}`])];
    out.push(`${capital(count(n))} runs${on}: ${parts.join(", ")}.${older}`);
  }
  // Beside how far he got, how far the strongest test player got from the same starts, named, and the others there.
  const best = b.players.find((p) => p.name === b.reference);
  if (best !== undefined) {
    const others = b.players.filter((p) => p !== best && p.starts > 0).map((p, i) => `${p.name} ${i === 0 ? "won " : ""}${wonWords(p.won)}`);
    const recent = b.tried < n ? " most recent" : "";
    const of = best.starts === 1 ? `${best.won === 1 ? "won" : "did not win"} your${recent} start` : `won ${wonWords(best.won)} of your ${count(best.starts)}${recent} starts`;
    out.push(`${capital(strongestWords(best.name))} ${of}${others.length === 0 ? "" : `; ${others.join(", ")}`}.`);
  }
  const work = workOf(b);
  if (work !== null) out.push(`${work.top} did ${pct(work.share)} of your damage${work.peak === null ? "" : ` (${pct(work.peak.share)} in run ${work.peak.run})`}${work.next === null ? "" : `; next, ${work.next.source} with ${pct(work.next.share)}`}.`);
  const { never, unchosen } = takenOf(b);
  if (never.length > 0) {
    const c = cut(never, 4, ([, p]) => `${p.offered}`);
    out.push(`Never taken: ${c.shown.map(([name, p], i) => `${name} (${i === 0 ? `offered ${times(p.offered)}` : p.offered})`).join(", ")}${cutWords(c, ([name]) => name, "cards")}.`);
  }
  if (unchosen.length > 0) out.push(`Never chosen between fights: ${unchosen.map(([w, c]) => `${w} (offered ${times(c.offered)})`).join(", ")}.`);
  const h = hiddenOf(b);
  if (h.ends > 0) out.push(h.blind === 0 ? "Every foe's move was shown when you ended your turn." : `A foe's move was hidden at ${pct(h.blind / h.ends)} of your turn ends; ${h.lifted === 0 ? "you never brought one into view" : `one came into view ${times(h.lifted)}, ${h.fell === h.lifted ? "each as a foe fell" : `${h.fell} of them as a foe fell`}`}.`);
  if (b.departures.length === 0) out.push("Nothing here departs from a target.");
  else {
    const room = GLANCE_LINES - out.length - 1;
    const shown = b.departures.length <= room ? b.departures : b.departures.slice(0, room - 1);
    out.push("Off the targets:", ...shown.map((d) => `  ${d.short}`));
    if (shown.length < b.departures.length) out.push(`  And ${count(b.departures.length - shown.length)} more, below.`);
  }
  return out;
}

const capital = (s: string): string => `${s[0]!.toUpperCase()}${s.slice(1)}`;

/**
 * The card most tied to lifting a hidden move where no foe fell: in at least half of two or more such steps, and in them
 * at least half again as often as in his turns at large; null when none is (a card in every turn is no answer).
 */
function answerOf(runs: readonly RunRead[]): { readonly name: string; readonly lifts: number; readonly ends: number; readonly of: number } | null {
  const steps = runs.reduce((a, r) => a + r.lifts.steps - r.lifts.fell, 0);
  const ends = runs.reduce((a, r) => a + r.lifts.ends, 0);
  if (steps < 2 || ends === 0) return null;
  const by = new Map<string, { lifts: number; ends: number }>();
  for (const r of runs) for (const c of r.lifts.cards) by.set(c.name, { lifts: (by.get(c.name)?.lifts ?? 0) + c.lifts, ends: (by.get(c.name)?.ends ?? 0) + c.ends });
  const tied = [...by].filter(([, c]) => 2 * c.lifts >= steps && c.lifts / steps >= 1.5 * (c.ends / ends)).sort((a, x) => x[1].lifts - a[1].lifts)[0];
  return tied === undefined ? null : { name: tied[0], lifts: tied[1].lifts, ends: tied[1].ends, of: ends };
}

/** How his runs went against the strongest test player's on the same starts, in words: only the parts that hold. */
function compared(further: number, same: number, less: number): string {
  const all = further + same + less;
  if (same === all) return all === 1 ? "you went as far as it" : "you went as far as it on every one";
  const parts = [further > 0 ? `further on ${count(further)}` : null, same > 0 ? `as far on ${count(same)}` : null, less > 0 ? `less far on ${count(less)}` : null].filter((x) => x !== null);
  return `you went ${parts.length === 1 ? parts[0]! : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)!}`}`;
}

/** The heading of what lies behind the first screen. */
export const THE_REST = "The rest, run by run";

/**
 * The read as the command prints it: the first screen, then the rest under a rule (each part under its heading), with
 * the maintainer's ids when asked.
 */
export function balanceText(b: BalanceRead, o: { readonly ids: boolean } = { ids: true }): string {
  const rest = b.runs.length === 0 && b.refused.length === 0 ? [] : balanceParts(b, o).map((p) => [`\n${p.title}`, ...p.lines.map((l) => `  ${l}`)].join("\n"));
  return [...balanceGlance(b), ...(rest.length === 0 ? [] : [`\n---- ${THE_REST} ----`, ...rest]), ...(o.ids ? [...(b.unmade.length === 0 ? [] : [`\nTest players a build names and could not make: ${b.unmade.join("; ")}.`]), `\nRead from: ${b.folders.join(", ") || "no folder on disk"}.`] : [])].join("\n");
}
