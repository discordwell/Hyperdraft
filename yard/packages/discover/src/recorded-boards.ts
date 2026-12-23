// The boards people met: each fight of their recorded runs of a game the shell draws, replayed through the game's own
// engine. The fights the sim's players never reach are on them.

import { existsSync } from "node:fs";
import type { Game, GameState, LegalAction, LogEntry } from "../../core/src/index.ts";
import type { Manifest } from "../../core/node/manifest.ts";
import type { CaseBoard } from "../../sim/src/index.ts";

/** A person's own fight, as they played it, booked for the boss reading (boss.ts BossBook). */
export type PersonFight = import("./boss.ts").BoardRead;

/**
 * Every fight a person's recorded run met, as a board: the pack's state before the step that opened the fight, and the
 * pack's action that opens it from there (the case bench's form), or the cold open's seed. Runs whose build is not this
 * tree's are refused by the replay and named. With `people`, each fight is also booked as the person played it, turn
 * by turn, for the boss reading (`people` in the result): what each foe turn took from them, and what it would have
 * taken had they answered nothing on their turn before it.
 */
export async function recordedBoards(game: Game, m: Manifest, root: string, o: { readonly people?: boolean } = {}): Promise<{ readonly boards: CaseBoard[]; readonly said: string[]; readonly people: PersonFight[] }> {
  const { clientOf } = await import("../../core/node/manifest.ts");
  if (clientOf(m)?.kind !== "shell") return { boards: [], said: [], people: [] };
  const { humanRunFolders, shown } = await import("../../../harness/cmd/owner-runs.ts");
  const { splitRuns } = await import("../../shell/node/runs.ts");
  const { loadShellClient } = await import("../../shell/node/load.ts");
  const { legalActions, step } = await import("../../core/src/index.ts");
  const folders = humanRunFolders(root).filter((f) => existsSync(f));
  const logs = splitRuns(folders, m.id).shell;
  if (logs.length === 0) return { boards: [], said: [], people: [] };
  const { BossBook } = await import("./boss.ts");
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
