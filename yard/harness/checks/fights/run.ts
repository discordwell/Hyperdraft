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
// - **A plant** hands the check a changed game. The sim's workers load the game by its module, so the change goes to
//   them as content overrides: every table entry the plant changed, set whole.

import { existsSync } from "node:fs";
import type { CaseId, Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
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

/**
 * Every fight a person's recorded run met, as a board: the pack's state before the step that opened the fight, and the
 * pack's action that opens it from there (the case bench's form), or the cold open's seed. Runs whose build is not this
 * tree's are refused by the replay and named.
 */
export async function recordedBoards(game: Game, m: Manifest, root: string): Promise<{ readonly boards: CaseBoard[]; readonly said: string[] }> {
  const { clientOf } = await import("../../../packages/core/node/manifest.ts");
  if (clientOf(m)?.kind !== "shell") return { boards: [], said: [] };
  const { humanRunFolders, shown } = await import("../../cmd/owner-runs.ts");
  const { splitRuns } = await import("../../../packages/shell/node/runs.ts");
  const { loadShellClient } = await import("../../../packages/shell/node/load.ts");
  const { legalActions, step } = await import("../../../packages/core/src/index.ts");
  const folders = humanRunFolders(root).filter((f) => existsSync(f));
  const logs = splitRuns(folders, m.id).shell;
  if (logs.length === 0) return { boards: [], said: [] };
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
    let n = 0;
    for (const a of log.actions) {
      const r = e.step(state as never, a.key as never);
      if (!r.ok) {
        said.push(`${file}: stopped at action ${a.n} (${r.reason})`);
        break;
      }
      const before = inner(state);
      const after = inner(r.state);
      const c = caseOf(after);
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
    said.push(`${file}: ${n} fights`);
  }
  return { boards, said };
}

// ---- the measures -------------------------------------------------------------------------------------------------

export type Measures = {
  readonly strong: string;
  readonly careless: string;
  /** Boards from the strongest player's runs, and from people's runs. */
  readonly simBoards: number;
  readonly recordedBoards: number;
  /** Elite and boss fights played to their end, by each player. */
  readonly hard: { readonly strong: readonly AskFight[]; readonly careless: readonly AskFight[] };
  /** Every fight's first enemy turn, by the strongest player. */
  readonly first: readonly AskFight[];
  readonly probes: readonly AnswerProbe[];
  readonly said: readonly string[];
};

const made = new Map<string, Promise<Measures>>();

const num = (id: "fights.read-runs" | "fights.read-shuffles" | "fights.probe-shuffles"): number => LIMITS[id].value as number;

/** The measures of the fight checks for `game` (planted or not), made once a process. */
export function measuresOf(game: Game, ctx: Ctx): Promise<Measures> {
  const key = `${ctx.gameId}|${ctx.plant ?? ""}|${ctx.root}`;
  let m = made.get(key);
  if (m === undefined) made.set(key, (m = make(game, ctx)));
  return m;
}

async function make(game: Game, ctx: Ctx): Promise<Measures> {
  const s = await sim();
  const { readManifest } = await import("../../../packages/core/node/manifest.ts");
  const { loadGame } = await import("../../cmd/check.ts");
  const m = readManifest(ctx.gameId);
  const base = await loadGame(ctx.gameId);
  const overrides: Overrides = { tuning: [], content: overridesOf(base, game) };
  const ref = s.gameRefOf(m);
  const strong = await strongOf(m);
  const runs = num("fights.read-runs");
  const shuffles = num("fights.read-shuffles");
  const harvest = s.chunk(s.seedsOf("confirm", runs), 4).map((seeds) => ({ game: ref, spec: strong.spec, seeds, difficulty: "hard", overrides, tiers: ["normal", "elite", "boss"] }));
  const simBoards = (await jobs("caseHarvest", harvest, ctx.workers)).flatMap((r) => (r ?? []) as CaseBoard[]);
  // People's runs are of the game as it is: a plant's changed fights are read on the sim's boards alone.
  const rec = ctx.plant === null ? await recordedBoards(base, m, ctx.root) : { boards: [], said: [] };
  const boards = [...simBoards, ...rec.boards];
  const tier = (b: CaseBoard) => game.content.cases[b.caseId as CaseId]?.tier;
  const hardBoards = boards.filter((b) => tier(b) === "elite" || tier(b) === "boss");
  const play = async (p: Player, bs: readonly CaseBoard[], stopAfter?: number): Promise<AskFight[]> =>
    (await jobs("asks", s.chunk(bs, 6).map((b) => ({ game: ref, spec: p.spec, difficulty: "hard", overrides, boards: b, samples: shuffles, ...(stopAfter === undefined ? {} : { stopAfter }) })), ctx.workers)).flatMap((r) => (r ?? []) as AskFight[]);
  const hard = { strong: await play(strong, hardBoards), careless: await play(CARELESS, hardBoards) };
  const first = await play(strong, boards, 1);
  // The probe: one board a fight, and every card dealt in that fight's opening hands.
  const dealt = new Map<string, Map<string, Dealt>>();
  for (const f of first) {
    const d = dealt.get(f.case) ?? new Map<string, Dealt>();
    for (const c of f.hand) d.set(`${c.card}@${c.tier}`, c);
    dealt.set(f.case, d);
  }
  const probeFights = [...dealt].map(([c, d]) => ({ board: boards.find((b) => b.caseId === c)!, cards: [...d.values()] }));
  const probes = (await jobs("answers", s.chunk(probeFights, 2).map((fs) => ({ game: ref, spec: strong.spec, difficulty: "hard", overrides, fights: fs, samples: num("fights.probe-shuffles") })), ctx.workers)).flatMap((r) => (r ?? []) as AnswerProbe[]);
  return {
    strong: strong.name,
    careless: CARELESS.name,
    simBoards: simBoards.length,
    recordedBoards: rec.boards.length,
    hard,
    first,
    probes,
    said: [`${simBoards.length} boards from ${runs} runs of the ${strong.name} player on Hard (confirm seeds), ${rec.boards.length} from people's runs`, ...rec.said],
  };
}
