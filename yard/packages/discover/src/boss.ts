// A boss threatens (ledger LN74; with B5.24-boss-acts). The owner, 2026-12-10: "If you're kicking the rule that he must
// act, it does not mean that he can't die first turn. It means that he has to do things to threaten you, the player."
// Over the strongest player's fights with each boss and elite (the boards its whole runs met them on, each played again
// on a few shuffles; the sim's fight-asks.ts books every foe turn), each foe turn is read for what it took or
// threatened:
//
// - a hit aimed at the player, whatever stopped it (Block the player laid, a wall that took it): the player answered a
//   threat, so the turn threatened;
// - health taken by anything else; a status or a card given; a card of the player's put out of play; someone brought
//   in; a change on the module's board; a foe's own strength raised (a status it put on itself or another foe: the
//   owner's "he increases the danger").
//
// A turn with none of these did nothing. A boss may take its first `setup` turns to set up; after them, the share of
// its turns that did nothing is its idle share. A boss felled on the player's first turn is not idle: it never had a
// turn. How often that happens is read by route (the scalers the deck held), and is welcome while it is rare.

import type { CardDef, CardId, CaseDef, CaseId, Difficulty, FlagId, Game, GameState, PartKind, PartView } from "@yard/core";
import { legalAction, newRun, observe, seed as toSeed, step } from "@yard/core";
import type { AskFight, Bot, BotSpec, CaseBoard, GameRef, Overrides } from "@yard/sim";
import { AskBook, applyOverrides, chunk, encounterState, makeBot, mix, publicModel, runJob, seedsOf } from "@yard/sim";
import { loadGame } from "./game.ts";
import { startOf } from "./harvest.ts";
import type { Pool } from "./pool.ts";
import { fightStart } from "./lab.ts";
import { scalersOf } from "./scalers.ts";

/**
 * What one foe turn took or threatened: each kind it did, none for a turn where nothing landed (a hit counts for what
 * passed standing defence: a wall laid turns before that took it whole asked nothing of the turn). And what stood
 * before it: whether any foe stood (above zero health) as the player's turn began, and whether a standing foe showed a
 * threatening move that the player stopped before any of it was thrown (made to hesitate). A turn no foe stood in
 * (every foe down or held by the player, waiting for the fight's rule to take it) is nobody's turn.
 */
export type BossTurn = { readonly turn: number; readonly did: readonly ("hit" | "health" | "status" | "card" | "lost" | "arrived" | "board" | "raised")[]; readonly standing?: boolean; readonly shown?: boolean };

/** A turn read as doing nothing: a foe stood, showed no move that threatens, and nothing landed. */
export const idleTurn = (t: BossTurn): boolean => t.standing !== false && t.shown !== true && t.did.length === 0;

export type BossFight = {
  /** Player turns the fight lasted. */
  readonly turns: number;
  readonly result: "won" | "lost" | "stopped";
  /** The deck's route: the scalers it held, by name, or "no scaler". */
  readonly route: string;
  readonly foe: readonly BossTurn[];
};

export type BossCase = {
  readonly case: string;
  readonly name: string;
  readonly tier: "elite" | "boss";
  readonly act: number;
  readonly fights: readonly BossFight[];
  /** Read in the lab, no run having reached it: the starter at ten times its health, so the boss's turns are seen. */
  readonly lab?: true;
};

/** Turns after the set-up a route needs before its own idle share can fail a boss. */
export const BOSS_ROUTE_TURNS = 20;

/** The starter's health in a lab fight with a boss no run reached: enough to see the boss's turns, not to beat it. */
export const BOSS_LAB_HEALTH = 10;

/**
 * The parts of a shown move that threaten the player (core parts.ts): a hit, a status (on the player, or one that
 * raises the danger on the foes), someone called or arriving, a card put in the player's piles, a module's move, a
 * change to the fight. Block, mending, fleeing and what helps the player do not.
 */
const THREATS: ReadonlySet<PartKind> = new Set<PartKind>(["hit", "status", "arrives", "call", "junk", "card", "drinks", "advance", "mech", "swap", "rewrite"]);

/** What stood as each player turn began: any foe above zero health, and whether one showed a move that threatens. */
function standingOf(game: Game, state: GameState): { readonly standing: boolean; readonly shown: boolean } {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") return { standing: false, shown: false };
  const up = (obs.screen as unknown as { readonly enemies: readonly { readonly hp: number; readonly intent: { readonly hesitate: boolean; readonly nothing: unknown; readonly parts: readonly PartView[] } | null }[] }).enemies.filter((e) => e.hp > 0);
  return { standing: up.length > 0, shown: up.some((e) => e.intent !== null && !e.intent.hesitate && e.intent.nothing === null && e.intent.parts.some((x) => THREATS.has(x.part))) };
}

/** Plays a fight from `state` to its end, booked turn by turn (sim fight-asks.ts AskBook) with what stood before each foe turn. */
function playRead(game: Game, state0: GameState, bot: Bot, book: AskBook, cap = 5_000): Map<number, { readonly standing: boolean; readonly shown: boolean }> {
  const before = new Map<number, { readonly standing: boolean; readonly shown: boolean }>();
  let state = state0;
  for (let i = 0; i < cap && state.screen.screen === "encounter" && state.screen.enc.turn <= 100; i++) {
    if (state.screen.enc.phase === "player" && !before.has(state.screen.enc.turn)) before.set(state.screen.enc.turn, standingOf(game, state));
    const legal = legalAction(game, state, bot.decide(observe(game, state), publicModel(game, state)).key);
    if (legal === null) break;
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) break;
    book.onStep(r.state, r.events);
    state = r.state;
  }
  book.finish(state);
  return before;
}

/** A booked fight read for the boss: what each foe turn did, beside what stood before it. */
const readOf = (f: AskFight, before: Map<number, { readonly standing: boolean; readonly shown: boolean }>, route: string): BossFight => ({ turns: f.turns, result: f.result, route, foe: f.foe.map((t) => didOf(t, before.get(t.turn))) });

/**
 * Plays a case `n` times from the starter in the lab, every foe turn booked, holding `flags` (a run's pieces, which
 * may stop a foe's moves: the second game's last boss did nothing to a run that held them).
 */
function labFights(game: Game, spec: BotSpec, difficulty: Difficulty, caseId: string, n: number, flags: readonly string[], route: string): BossFight[] {
  const start = startOf(game, difficulty);
  const bot = makeBot(game, spec);
  const out: BossFight[] = [];
  for (let k = 0; k < n; k++) {
    const base = fightStart(game, start.build, { case: caseId, difficulty, hp: start.hp * BOSS_LAB_HEALTH }, 7_000_000 + k);
    const state = flags.length === 0 ? base : encounterState(game, { caseId: caseId as CaseId, difficulty, soured: false, deck: start.build.deck.map(([card, upgraded]) => ({ card: card as CardId, upgraded })), relics: [], flags: flags as FlagId[], hp: start.hp * BOSS_LAB_HEALTH }, 7_000_000 + k);
    const book = new AskBook(game, { seed: 7_000_000 + k, day: 0, shuffle: k });
    book.openOn(state);
    bot.reset();
    const before = playRead(game, state, bot, book);
    for (const f of book.done) out.push(readOf(f, before, route));
  }
  return out;
}

/** One board's fight read for the boss reading, the deck it was met with kept for its route. */
export type BoardRead = { readonly case: string; readonly deck: readonly string[]; readonly fight: BossFight };

export type BossJob = { readonly game: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly boards: readonly CaseBoard[]; readonly samples: number };

/**
 * Each board played again `samples` times by the player, as the sim's fight asks play a board (the run's seed changed
 * before the follow, so every shuffle differs and nothing else), with what stood before each foe turn.
 */
export async function bossJob(job: BossJob): Promise<BoardRead[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bot = makeBot(game, job.spec);
  const out: BoardRead[] = [];
  for (const b of job.boards)
    for (let k = 0; k < job.samples; k++) {
      bot.reset();
      const book = new AskBook(game, { seed: b.seed, day: b.day, shuffle: k });
      const s = toSeed(mix(b.seed, b.day, k + 1));
      let state: GameState;
      if (b.board === null || b.follow === null) {
        state = newRun(game, { seed: s, difficulty: job.difficulty, coldOpen: b.caseId as CaseId });
        book.openOn(state);
      } else {
        const r = step(game, { ...b.board, run: { ...b.board.run, seed: s } }, b.follow, { events: true });
        if (!r.ok) continue;
        book.onStep(r.state, r.events);
        state = r.state;
      }
      const deck = Object.values(state.run.deck).map((c) => c.card as string);
      const before = playRead(game, state, bot, book);
      const f = book.done.find((x) => x.case === b.caseId);
      if (f !== undefined) out.push({ case: b.caseId, deck, fight: readOf(f, before, "") });
    }
  return out;
}

export type BossMeasured = {
  readonly tool: "discover:boss";
  readonly game: string;
  readonly contentHash: string;
  readonly engineHash: string;
  readonly playerHash: string;
  readonly difficulty: string;
  readonly players: readonly { readonly name: string; readonly what: string }[];
  readonly seeds: { readonly pool: string; readonly from: number; readonly runs: number };
  readonly shuffles: number;
  readonly cases: readonly BossCase[];
  /** Elite and boss cases no run reached, the player's or a person's. */
  readonly unread: readonly { readonly name: string; readonly tier: "elite" | "boss" }[];
  readonly spent: { readonly fights: number; readonly threadHours: number };
};

/** A foe turn booked by the sim (fight-asks.ts FoeTurn), read for what it did. */
export function didOf(t: { readonly turn: number; readonly hit: number; readonly held: number; readonly hpLost: number; readonly statuses: number; readonly cards: number; readonly lost: number; readonly arrived: number; readonly moved: number; readonly raised?: number }, before?: { readonly standing: boolean; readonly shown: boolean }): BossTurn {
  const did: BossTurn["did"][number][] = [];
  // A hit standing defence took whole (a wall laid turns ago) asked nothing of this turn; what passed it, Block met.
  if (t.hit - t.held > 0) did.push("hit");
  if (t.hpLost > 0 && t.hit - t.held <= 0) did.push("health");
  if (t.statuses > 0) did.push("status");
  if (t.cards > 0) did.push("card");
  if (t.lost > 0) did.push("lost");
  if (t.arrived > 0) did.push("arrived");
  if (t.moved > 0) did.push("board");
  if ((t.raised ?? 0) > 0) did.push("raised");
  // A shown move counts as the threat only when nothing of it was thrown: the player stopped it before it landed.
  return { turn: t.turn, did, ...(before === undefined ? {} : { standing: before.standing, shown: before.shown && t.hit === 0 }) };
}

/**
 * Every boss and elite fight the player's whole runs met (confirm seeds) and people's recorded runs met, each board
 * played again `shuffles` times by the same player, booked turn by turn on the pool's threads; a case no run reached
 * is fought from the starter in the lab. `overrides` change the game the threads load (a plant's changes).
 */
export async function measureBoss(x: { readonly game: Game; readonly ref: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly runs: number; readonly shuffles: number; readonly pool: Pool; readonly recorded?: readonly CaseBoard[] }): Promise<{ readonly cases: BossCase[]; readonly unread: BossMeasured["unread"]; readonly fights: number }> {
  const hard = Object.values(x.game.content.cases as Readonly<Record<string, CaseDef>>).filter((c) => c.tier === "elite" || c.tier === "boss");
  const hardIds = new Set(hard.map((c) => c.id as string));
  const harvest: CaseBoard[] = [];
  for (const seeds of chunk(seedsOf("confirm", x.runs), 4)) harvest.push(...((await runJob({ kind: "caseHarvest", input: { game: x.ref, spec: x.spec, seeds, difficulty: x.difficulty, overrides: x.overrides, tiers: ["elite", "boss"] } } as never)) as CaseBoard[]));
  const boards = [...harvest, ...(x.recorded ?? [])].filter((b) => hardIds.has(b.caseId));
  const reads = (await x.pool.all("boss", chunk(boards, 6).map((bs): BossJob => ({ game: x.ref, spec: x.spec, difficulty: x.difficulty, overrides: x.overrides, boards: bs, samples: x.shuffles })))).flat();
  // A fight's route: the scalers its deck held, by name.
  const defs = x.game.content.cards as Readonly<Record<string, CardDef>>;
  const routeOf = (deck: readonly string[]): string => {
    const names = scalersOf(x.game, deck).scalers.filter((s) => s.kind === "card").map((s) => defs[s.id]?.name ?? s.id);
    return names.length === 0 ? "no scaler" : names.join(" + ");
  };
  const cases: BossCase[] = hard.flatMap((c) => {
    const fs = reads.filter((r) => r.case === c.id);
    if (fs.length > 0) return [{ case: c.id, name: c.name, tier: c.tier as "elite" | "boss", act: c.act, fights: fs.map((r) => ({ ...r.fight, route: routeOf(r.deck) })) }];
    // Read as dealt, and holding every flag the content keeps: a run that gathered the pieces that stop its moves.
    const n = Math.max(1, x.shuffles) * 4;
    const flags = Object.keys(x.game.content.flags);
    const lab = [...labFights(x.game, x.spec, x.difficulty, c.id, n, [], "the starter in the lab"), ...(flags.length === 0 ? [] : labFights(x.game, x.spec, x.difficulty, c.id, n, flags, "the starter in the lab, holding every flag a run keeps"))];
    return lab.length === 0 ? [] : [{ case: c.id, name: c.name, tier: c.tier as "elite" | "boss", act: c.act, fights: lab, lab: true as const }];
  });
  return { cases, unread: hard.filter((c) => !cases.some((y) => y.case === c.id)).map((c) => ({ name: c.name, tier: c.tier as "elite" | "boss" })), fights: reads.length };
}

export type BossLine = { readonly setup: number; readonly idle: number; readonly firstTurn: number };

export type BossRead = {
  readonly case: string;
  readonly name: string;
  readonly tier: "elite" | "boss";
  readonly act: number;
  readonly fights: number;
  /** Foe turns after the set-up, and those that did nothing. */
  readonly turns: number;
  readonly idle: number;
  readonly share: number | null;
  /** Of all its turns, what they did, by kind; and turns before the first that did anything, on average. */
  readonly kinds: Readonly<Record<string, number>>;
  readonly waits: number;
  /** By route: turns after the set-up and those that did nothing (a route of at least BOSS_ROUTE_TURNS is judged too). */
  readonly routes: readonly { readonly route: string; readonly turns: number; readonly idle: number; readonly share: number }[];
  /** Fights felled on the player's first turn, by route. */
  readonly firstTurn: readonly { readonly route: string; readonly fights: number; readonly felled: number; readonly share: number; readonly common: boolean }[];
  readonly fails: boolean;
  /** Read in the lab from the starter, no run having reached it. */
  readonly lab: boolean;
};

export function judgeBoss(m: BossMeasured, line: BossLine): readonly BossRead[] {
  return m.cases.map((c) => {
    const stood = (t: BossTurn): boolean => t.standing !== false;
    const after = c.fights.flatMap((f) => f.foe.filter((t) => t.turn > line.setup && stood(t)));
    const idle = after.filter(idleTurn).length;
    const kinds: Record<string, number> = {};
    for (const t of c.fights.flatMap((f) => f.foe)) for (const k of t.did) kinds[k] = (kinds[k] ?? 0) + 1;
    const waited = c.fights.map((f) => {
      const own = f.foe.filter(stood);
      const i = own.findIndex((t) => !idleTurn(t));
      return i < 0 ? own.length : i;
    });
    const routes = [...new Set(c.fights.map((f) => f.route))].sort();
    const firstTurn = routes.map((route) => {
      const fs = c.fights.filter((f) => f.route === route);
      const felled = fs.filter((f) => f.result === "won" && f.turns <= 1).length;
      const share = fs.length === 0 ? 0 : felled / fs.length;
      return { route, fights: fs.length, felled, share: Math.round(share * 1000) / 1000, common: share > line.firstTurn };
    });
    const share = after.length === 0 ? null : idle / after.length;
    const byRoute = routes.map((route) => {
      const ts = c.fights.filter((f) => f.route === route).flatMap((f) => f.foe.filter((t) => t.turn > line.setup && stood(t)));
      const n = ts.filter(idleTurn).length;
      return { route, turns: ts.length, idle: n, share: ts.length === 0 ? 0 : Math.round((1000 * n) / ts.length) / 1000 };
    });
    return {
      case: c.case,
      name: c.name,
      tier: c.tier,
      act: c.act,
      fights: c.fights.length,
      turns: after.length,
      idle,
      share: share === null ? null : Math.round(share * 1000) / 1000,
      kinds,
      waits: waited.length === 0 ? 0 : Math.round((waited.reduce((a, b) => a + b, 0) / waited.length) * 10) / 10,
      firstTurn,
      routes: byRoute,
      fails: (share !== null && share > line.idle) || byRoute.some((r) => r.turns >= BOSS_ROUTE_TURNS && r.share > line.idle),
      lab: c.lab === true,
    };
  });
}

const pct = (x: number | null): string => (x === null ? "not read" : `${Math.round(100 * x)}%`);

/** What a boss's turns did, in words: "hits 31, brings someone in 4". */
export function kindsSaid(kinds: Readonly<Record<string, number>>): string {
  const word: Record<string, string> = { hit: "a hit aimed at the player", health: "health taken", status: "a status given", card: "a card given", lost: "a card put out of play", arrived: "someone brought in", board: "a change on the board" };
  const out = Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${word[k] ?? k} ${n}`);
  return out.length === 0 ? "nothing" : out.join(", ");
}

export function renderBoss(m: BossMeasured, reads: readonly BossRead[], line: BossLine): string {
  const L: string[] = [`# What each boss does on its turns: ${m.game}`, ""];
  L.push(`${m.difficulty}, the boards ${m.seeds.runs} runs of ${m.players.map((p) => `${p.name} (${p.what})`).join(", ")} met each boss and elite on (${m.seeds.pool} seeds), each played ${m.shuffles} times; content ${m.contentHash}, engine ${m.engineHash}, players ${m.playerHash}. A turn threatened when a standing foe showed a move that threatens (a hit, a status, someone called, a card given, a module's move; not Block or mending) and the player stopped it before it was thrown, or when a hit passed standing defence (Block met it or it landed), took health, gave a status or a card, put a card out of play, brought someone in, or changed the board; a turn no foe stood in (every foe down or held by the player) is nobody's turn and not read. The first ${line.setup} turns are set-up (boss.setup); a boss fails when more than ${pct(line.idle)} of its turns after them do nothing (boss.idle-line).`, "");
  L.push("| Boss or elite | Act | Fights | Turns after set-up | Did nothing | Waits before its first threat | What its turns did | Felled on the first turn |", "|---|---|---|---|---|---|---|---|");
  for (const r of reads)
    L.push(`| ${r.name} (${r.tier})${r.lab ? ", read in the lab" : ""}${r.fails ? " **idles**" : ""} | ${r.act} | ${r.fights} | ${r.turns} | ${pct(r.share)} | ${r.waits} | ${kindsSaid(r.kinds)} | ${r.firstTurn.map((x) => `${x.route}: ${x.felled} of ${x.fights}${x.common ? " (common)" : ""}`).join("; ")} |`);
  if (reads.some((r) => r.lab)) L.push("", `Read in the lab: no run reached ${reads.filter((r) => r.lab).map((r) => r.name).join(", ")}, so each was fought from the starter at ${BOSS_LAB_HEALTH} times its health, to see what its turns do.`);
  if (m.unread.length > 0) L.push("", `Not reached by any run, the player's or a person's, nor read in the lab: ${m.unread.map((u) => `${u.name} (${u.tier})`).join(", ")}.`);
  return `${L.join("\n")}\n`;
}
