// What the fight checks share (BRIEF 5.24; packages/sim/src/fight-asks.ts): who plays, the boards a run met each fight
// on, and the measures read on them, made once a process for a game and a plant.
//
// - **Who plays.** The game's strongest player is the ladder's reference rung (the search with the game's own leaf and
//   its fitted drafter) where the game has a fitted run policy, and the search on the prior run policy where it has
//   none (harness/jobs/ladder.ts `rungsOf`). The careless player is the ladder's lowest rung, random play: in a game
//   whose turn is one end payload every search player plays the same turn, so a fallible dial is no careless player
//   there.
// - **The boards.** Every fight a run of the strongest player met on Hard, on confirm seeds (`fights.read-runs`), and
//   every fight a person's recorded run met, for a game the shell draws: the only boards of a fight the sim's player
//   never reaches. Each board is played again on `fights.read-shuffles` shuffles.
// - **Each check pays for its part**: the boards once, the elite and boss fights for `fights.boss-acts`, the first turns
//   and the answer probe for `fights.first-turn`.
// - **A plant** hands the check a changed game. The sim's workers load the game by its module, so the change goes to
//   them as content overrides: every table entry the plant changed, set whole.

import { existsSync } from "node:fs";
import type { CaseId, Game, GameState, LegalAction, LogEntry } from "../../../packages/core/src/index.ts";
import type { AnswerProbe, AskFight, BotSpec, CaseBoard, Dealt, Override, Overrides } from "../../../packages/sim/src/index.ts";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { LIMITS } from "../../targets.ts";
import type { Ctx } from "../types.ts";

export type Player = { readonly name: string; readonly spec: BotSpec };

const sim = () => import("../../../packages/sim/src/index.ts");

/** The careless player: random play, the ladder's lowest rung. */
export const CARELESS: Player = { name: "random", spec: { bot: "random" } };

/** The game's strongest player that plays a whole run in minutes (see the header). */
export async function strongOf(m: Manifest): Promise<Player> {
  const { rungsOf } = await import("../../jobs/ladder.ts");
  const { parseFlags, splitFlags } = await sim();
  const rungs = rungsOf(m).rungs;
  const r = rungs.find((x) => x.id === "reference") ?? rungs.find((x) => x.id === "search")!;
  return { name: r.id, spec: parseFlags(["--game", m.id, ...r.flags]).spec };
}

/**
 * The content overrides that make `base` into `planted`: every table entry (a card, an enemy, a case, a lead) and every
 * top-level part (the economy, the starter deck) that differs, set whole. Empty for the game itself.
 */
export function overridesOf(base: Game, planted: Game): Override[] {
  if (base === planted || base.content === planted.content) return [];
  const out: Override[] = [];
  const b = base.content as unknown as Record<string, unknown>;
  const p = planted.content as unknown as Record<string, unknown>;
  for (const k of Object.keys(p)) {
    if (JSON.stringify(b[k]) === JSON.stringify(p[k])) continue;
    const bt = b[k];
    const pt = p[k];
    if (typeof pt === "object" && pt !== null && !Array.isArray(pt) && typeof bt === "object" && bt !== null && ["cards", "enemies", "cases", "leads", "relics", "flags"].includes(k)) {
      for (const id of Object.keys(pt)) if (JSON.stringify((bt as Record<string, unknown>)[id]) !== JSON.stringify((pt as Record<string, unknown>)[id])) out.push({ path: [k, id], value: (pt as Record<string, unknown>)[id] });
    } else out.push({ path: [k], value: pt });
  }
  return out;
}

/** Runs jobs on threads, or on this one with no workers (a test). */
async function jobs<K extends "caseHarvest" | "asks" | "answers">(kind: K, inputs: readonly unknown[], workers: number): Promise<unknown[]> {
  const s = await sim();
  if (workers <= 0) {
    const out: unknown[] = [];
    for (const input of inputs) out.push(await s.runJob({ kind, input } as never));
    return out;
  }
  return (await s.runJobs(kind, inputs as never, workers)) as unknown[];
}

// ---- people's recorded runs, for a game the shell draws -----------------------------------------------------------

/** A person's own fight, as they played it, booked for the boss reading (packages/discover/src/boss.ts BossBook). */
export type PersonFight = import("../../../packages/discover/src/boss.ts").BoardRead;

/**
 * Every fight a person's recorded run met, as a board: the pack's state before the step that opened the fight, and the
 * pack's action that opens it from there (the case bench's form), or the cold open's seed. Runs whose build is not this
 * tree's are refused by the replay and named. With `people`, each fight is also booked as the person played it, turn
 * by turn, for the boss reading (`people` in the result): what each foe turn took from them, and what it would have
 * taken had they answered nothing on their turn before it.
 */
export async function recordedBoards(game: Game, m: Manifest, root: string, o: { readonly people?: boolean } = {}): Promise<{ readonly boards: CaseBoard[]; readonly said: string[]; readonly people: PersonFight[] }> {
  const { clientOf } = await import("../../../packages/core/node/manifest.ts");
  if (clientOf(m)?.kind !== "shell") return { boards: [], said: [], people: [] };
  const { humanRunFolders, shown } = await import("../../cmd/owner-runs.ts");
  const { splitRuns } = await import("../../../packages/shell/node/runs.ts");
  const { loadShellClient } = await import("../../../packages/shell/node/load.ts");
  const { legalActions, step } = await import("../../../packages/core/src/index.ts");
  const folders = humanRunFolders(root).filter((f) => existsSync(f));
  const logs = splitRuns(folders, m.id).shell;
  if (logs.length === 0) return { boards: [], said: [], people: [] };
  const { BossBook } = await import("../../../packages/discover/src/boss.ts");
  const people: PersonFight[] = [];
  const client = await loadShellClient(m);
  const e = client.engine;
  const inner = (s: unknown): GameState => (e.pack === undefined ? s : e.pack.state(s as never)) as GameState;
  const caseOf = (s: GameState): string | null => (s.screen.screen === "encounter" ? s.screen.enc.caseId : null);
  const boards: CaseBoard[] = [];
  const said: string[] = [];
  for (const { file: path, log } of logs) {
    const file = shown(root, path);
    const setup = log.header.setup as unknown as { seed: number; difficulty: "regular" | "hard"; tuning?: string; profile?: unknown };
    let state: unknown;
    try {
      state = e.newRun({ seed: setup.seed, difficulty: setup.difficulty, variant: typeof setup.tuning === "string" ? setup.tuning : null }, e.profiles.parse(setup.profile ?? null));
    } catch (x) {
      said.push(`${file}: not read (${x instanceof Error ? x.message : String(x)})`);
      continue;
    }
    const first = inner(state);
    if (log.header.build.contentHash !== e.contentHash(typeof setup.tuning === "string" ? setup.tuning : null)) {
      said.push(`${file}: a run of another build (content ${log.header.build.contentHash})`);
      continue;
    }
    const open = caseOf(first);
    if (open !== null) boards.push({ seed: first.run.seed as unknown as number, day: first.run.day, caseId: open, board: null, follow: null });
    // The person's own fights, booked as they played them, each with the deck it opened on.
    const book = o.people === true ? new BossBook(game, { seed: first.run.seed as unknown as number, day: 0, shuffle: 0 }) : null;
    const decks: string[][] = [];
    const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((x) => x.card as string);
    if (open !== null && book !== null) {
      book.openOn(first);
      decks.push(deckOf(first));
    }
    let n = 0;
    for (const a of log.actions) {
      const before = inner(state);
      book?.at(before);
      const r = e.step(state as never, a.key as never);
      if (!r.ok) {
        said.push(`${file}: stopped at action ${a.n} (${r.reason})`);
        break;
      }
      const after = inner(r.state);
      book?.onStep(before, after, r.log as unknown as readonly LogEntry[]);
      const c = caseOf(after);
      if (c !== null && caseOf(before) !== c) decks.push(deckOf(after));
      if (c !== null && caseOf(before) !== c) {
        // The pack's action that opens this fight from the board: the one whose step lands in it.
        const follow = legalActions(game, before).find((l: LegalAction) => {
          const t = step(game, before, l.action, { events: false });
          return t.ok && caseOf(t.state) === c;
        });
        if (follow !== undefined) {
          boards.push({ seed: before.run.seed as unknown as number, day: before.run.day, caseId: c, board: before, follow: follow.action });
          n++;
        }
      }
      state = r.state;
    }
    if (book !== null) {
      book.finish(inner(state));
      book.fights("person").forEach((f, i) => people.push({ case: f.case, deck: decks[i] ?? [], fight: f.fight }));
    }
    said.push(`${file}: ${n} fights`);
  }
  return { boards, said, people };
}

// ---- the measures -------------------------------------------------------------------------------------------------

/** The boards the fight checks play again, and who plays them, for one game (planted or not). */
export type Boards = {
  readonly strong: Player;
  readonly ref: import("../../../packages/sim/src/index.ts").GameRef;
  readonly overrides: Overrides;
  readonly boards: readonly CaseBoard[];
  readonly said: readonly string[];
};

const num = (id: "fights.read-runs" | "fights.read-shuffles" | "fights.probe-shuffles"): number => LIMITS[id].value as number;

/** Made once a process for a game, a plant and a root: each check pays only for the part it reads. */
const once = new Map<string, Promise<unknown>>();
function memo<T>(part: string, ctx: Ctx, make: () => Promise<T>): Promise<T> {
  const key = `${part}|${ctx.gameId}|${ctx.plant ?? ""}|${ctx.root}`;
  let m = once.get(key);
  if (m === undefined) once.set(key, (m = make()));
  return m as Promise<T>;
}

/** Every fight the strongest player's runs met on Hard, and every fight a person's recorded run met. */
export function boardsOf(game: Game, ctx: Ctx): Promise<Boards> {
  return memo("boards", ctx, async () => {
    const s = await sim();
    const { readManifest } = await import("../../../packages/core/node/manifest.ts");
    const { loadGame } = await import("../../cmd/check.ts");
    const m = readManifest(ctx.gameId);
    const base = await loadGame(ctx.gameId);
    const overrides: Overrides = { tuning: [], content: overridesOf(base, game) };
    const ref = s.gameRefOf(m);
    const strong = await strongOf(m);
    const runs = num("fights.read-runs");
    const harvest = s.chunk(s.seedsOf("confirm", runs), 4).map((seeds) => ({ game: ref, spec: strong.spec, seeds, difficulty: "hard", overrides, tiers: ["normal", "elite", "boss"] }));
    const simBoards = (await jobs("caseHarvest", harvest, ctx.workers)).flatMap((r) => (r ?? []) as CaseBoard[]);
    // People's runs are of the game as it is: a plant's changed fights are read on the sim's boards alone.
    const rec = ctx.plant === null ? await recordedBoards(base, m, ctx.root) : { boards: [], said: [] };
    return { strong, ref, overrides, boards: [...simBoards, ...rec.boards], said: [`${simBoards.length} boards from ${runs} runs of the ${strong.name} player on Hard (confirm seeds), ${rec.boards.length} from people's runs`, ...rec.said] };
  });
}

async function play(b: Boards, p: Player, boards: readonly CaseBoard[], workers: number, stopAfter?: number): Promise<AskFight[]> {
  const s = await sim();
  const inputs = s.chunk(boards, 6).map((bs) => ({ game: b.ref, spec: p.spec, difficulty: "hard", overrides: b.overrides, boards: bs, samples: num("fights.read-shuffles"), ...(stopAfter === undefined ? {} : { stopAfter }) }));
  return (await jobs("asks", inputs, workers)).flatMap((r) => (r ?? []) as AskFight[]);
}

/** The elite and boss fights played to their end, by the strongest player and the careless one. */
export function hardFightsOf(game: Game, ctx: Ctx): Promise<{ readonly b: Boards; readonly strong: readonly AskFight[]; readonly careless: readonly AskFight[] }> {
  return memo("hard", ctx, async () => {
    const b = await boardsOf(game, ctx);
    const tier = (x: CaseBoard) => game.content.cases[x.caseId as CaseId]?.tier;
    const hard = b.boards.filter((x) => tier(x) === "elite" || tier(x) === "boss");
    return { b, strong: await play(b, b.strong, hard, ctx.workers), careless: await play(b, CARELESS, hard, ctx.workers) };
  });
}

/** Every fight's first enemy turn by the strongest player, and the answer probe of every card dealt in its opening hands. */
export function firstTurnsOf(game: Game, ctx: Ctx): Promise<{ readonly b: Boards; readonly first: readonly AskFight[]; readonly probes: readonly AnswerProbe[] }> {
  return memo("first", ctx, async () => {
    const s = await sim();
    const b = await boardsOf(game, ctx);
    const first = await play(b, b.strong, b.boards, ctx.workers, 1);
    const dealt = new Map<string, Map<string, Dealt>>();
    for (const f of first) {
      const d = dealt.get(f.case) ?? new Map<string, Dealt>();
      for (const c of f.hand) d.set(`${c.card}@${c.tier}`, c);
      dealt.set(f.case, d);
    }
    const fights = [...dealt].map(([c, d]) => ({ board: b.boards.find((x) => x.caseId === c)!, cards: [...d.values()] }));
    const inputs = s.chunk(fights, 2).map((fs) => ({ game: b.ref, spec: b.strong.spec, difficulty: "hard", overrides: b.overrides, fights: fs, samples: num("fights.probe-shuffles") }));
    const probes = (await jobs("answers", inputs, ctx.workers)).flatMap((r) => (r ?? []) as AnswerProbe[]);
    return { b, first, probes };
  });
}
