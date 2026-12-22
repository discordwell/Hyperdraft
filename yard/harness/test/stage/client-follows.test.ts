// A stage whose work the game's client follows (ask A1-client-follows, 2026-12-12). The second game's rules stage made
// the run a map with an opening choice and failed its end on 115 client tests its gameplay lane could not write; the
// session placed a note that widened the lane by hand. Now the graph says which stages the client follows (T4, A1, A4):
// such a stage holds the client's folder beside its lane's paths, and its brief says so from its first round. Whether the
// client still plays is its end's to answer (playable.test.ts reads a client that lacks a line for a new rule).

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { stageOf } from "../../graph.ts";
import { checkpoint, endStage, stagePaths, startStage } from "../../run/stage.ts";
import { CONFIG_DIR, type Scratch, landed, run as git, scratch, write } from "./scratch.ts";

const made: Scratch[] = [];
afterAll(() => {
  made.forEach((s) => s.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

/** The demo game with a client of its own, on the trunk. */
function withClient(): Scratch {
  const s = scratch();
  made.push(s);
  write(s.repo, "yard/games/demo/game.json", JSON.stringify({ id: "demo", client: "yard/games/demo/client/index.tsx" }));
  write(s.repo, "yard/games/demo/client/index.tsx", "export const draws = ['hit'];\n");
  git(s.repo, ["add", "-A"]);
  git(s.repo, ["commit", "-qm", "the demo game's client"]);
  git(s.repo, ["push", "-q", "origin", "main"]);
  return s;
}
const a = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });

describe("a stage the client follows", () => {
  // T5 no longer: its probes tune the content the slice draws while the slice runs beside it, and a probe that changes
  // the core mechanic is a step back to T3, which sends the slice round (LN381, 2026-12-14).
  it("is A1, A4 and T4, and no screen stage, nor the probes, nor any other gameplay stage", () => {
    expect(["T4", "T5", "A1", "A4", "A2", "A3", "G2"].map((id) => stageOf(id).clientFollows === true)).toEqual([true, false, true, true, false, false, false]);
  });

  it("holds the client's folder, so it lands its rules and the client that draws them together", async () => {
    const s = withClient();
    expect(startStage(a(s, "A1")).ok).toBe(true);
    const lane = s.lanes["gameplay"]!;
    expect(stagePaths(a(s, "A1"))).toContain("yard/games/demo/client");
    write(lane, "yard/games/demo/content/rules.ts", "export const ops = ['hit', 'hitStanding'];\n");
    write(lane, "yard/games/demo/client/index.tsx", "export const draws = ['hit', 'hitStanding'];\n");
    expect(checkpoint({ ...a(s, "A1"), unit: "rules and client", paths: ["yard/games/demo/content", "yard/games/demo/client"] }).faults).toEqual([]);
    landed(await endStage({ ...a(s, "A1"), runs: null }));
    expect(git(s.repo, ["show", "main:yard/games/demo/client/index.tsx"])).toContain("hitStanding");
  });

  // The pilot, not the pool: the pool holds a client that draws its members by hand (pool-draws.test.ts).
  it("a stage the client does not follow still may not write it", () => {
    const s = withClient();
    expect(startStage(a(s, "A2")).ok).toBe(true);
    expect(stagePaths(a(s, "A2"))).not.toContain("yard/games/demo/client");
    write(s.lanes["gameplay"]!, "yard/games/demo/client/index.tsx", "export const draws = [];\n");
    expect(checkpoint({ ...a(s, "A2"), unit: "client", paths: ["yard/games/demo/client"] }).faults.map((f) => f.code)).toContain("path.outside");
  });
});
