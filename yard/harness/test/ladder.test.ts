// The players a game is measured by (harness/jobs/ladder.ts).

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Manifest } from "../../packages/core/node/manifest.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { runTask } from "../../packages/sim/src/task.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { RUN_SEARCH, measuringRung, rungsOf } from "../jobs/ladder.ts";

const YARD = resolve(import.meta.dirname, "../..");
const tmp = testDir("yard-ladder-");
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

describe("the ladder", () => {
  const manifest = (root: string, id = "toy") => ({ id, root }) as unknown as Manifest;

  it("plays the reference's rungs on the game's fitted run policy, and refuses them by name when it has none", () => {
    const root = join(tmp, "ladder");
    const none = rungsOf(manifest(root));
    expect(none.rungs.map((r) => r.id)).toEqual(["random", "greedy", "search"]);
    expect(none.lacks[0]!.tool).toContain("yard/games/toy/players/run-policy.json");
    mkdirSync(join(root, "yard/games/toy/players"), { recursive: true });
    writeFileSync(join(root, "yard/games/toy/players/run-policy.json"), "{}");
    const fitted = rungsOf(manifest(root));
    expect(fitted.rungs.map((r) => r.id)).toEqual(["random", "greedy", "search", "reference", "rollouts"]);
    expect(fitted.rungs[3]!.flags).toEqual(["--bot", "t2", "--policy", "games/toy/players/run-policy.json"]);
    expect(fitted.lacks).toEqual([]);
    // The sim's own first game plays its default table.
    expect(rungsOf(manifest(join(tmp, "none"), "four-dollars")).rungs[3]!.flags).toEqual(["--bot", "t2"]);
  });

  // The HT check (2026-12-11): the measures read a game by the ladder's reference rung, which on the second game wins 18
  // of 200 bare Hard runs where the lane's own player wins 91, so every growth and boss number of that game was
  // held untrusted. HT-a's run search won 95; the measures now play by it.
  it("measures by the run search over a module's acts and the two probes, at the beam the game states", async () => {
    const root = join(tmp, "measure");
    mkdirSync(join(root, "yard/games/toy/players"), { recursive: true });
    writeFileSync(join(root, "yard/games/toy/players/run-policy.json"), "{}");
    const m = manifest(root);
    const r = measuringRung(m)!;
    expect(r.flags).toEqual(["--bot", "p4", "--policy", "games/toy/players/run-policy.json", ...RUN_SEARCH]);
    const spec = parseFlags([...r.flags]).spec;
    expect(spec.bot).toBe("p4");
    expect(spec.lookahead?.kinds).toEqual(["hub"]);
    expect(spec.t2?.probes).toBe(true);
    // One line of each outcome in the beam (ask beast T5-search-order): the measuring player is the switch's reader.
    expect(spec.t2?.distinct).toBe(true);
    // A game without a fitted run policy is measured on the search rung, played so.
    expect(measuringRung(manifest(join(tmp, "bare")))!.flags.slice(0, 4)).toEqual(["--bot", "p4", "--policy", "prior"]);
    // The beam is the game's own, found where `pnpm sim:cause` reads the player trusted.
    writeFileSync(join(root, "yard/games/toy/players/search.json"), JSON.stringify({ beam: 60 }));
    expect(parseFlags([...measuringRung(m)!.flags]).spec.t2?.beam).toBe(60);
    writeFileSync(join(root, "yard/games/toy/players/search.json"), JSON.stringify({ beam: "wide" }));
    expect(() => measuringRung(m)).toThrow(/yard\/games\/toy\/players\/search\.json must be \{ "beam": N \}/);
  });

  it("measures by the flags its strongest player was measured to win more by, and as before elsewhere", async () => {
    const root = join(tmp, "measured");
    const players = join(root, "yard/packages/sim/players");
    mkdirSync(players, { recursive: true });
    const flags = (id = "toy", measured = true) => measuringRung(manifest(root, id), undefined, measured)!.flags;
    const own = flags();
    const entry = { player: "strongest", build: "abc", wins: { won: 1, of: 2 } };
    const write = (toy: object) => writeFileSync(join(players, "strongest.json"), JSON.stringify({ games: { toy } }));
    write(entry);
    expect(flags()).toEqual(own);
    write({ ...entry, flags: "--bot t2 --boss-c3 4,6,4" });
    expect(flags()).toEqual([...own, "--bot", "t2", "--boss-c3", "4,6,4"]);
    expect(flags("toy", false)).toEqual(own);
    expect(flags("another")).not.toContain("--boss-c3");
  });

  it("plays a game whose modules list no act between fights and grow no row as its rung plays it", async () => {
    const game = { module: resolve(YARD, "harness/scaffold/content/index.ts"), export: "game" };
    const play = (flags: readonly string[]) => runTask({ game, spec: parseFlags([...flags]).spec, seeds: [1, 2, 3], difficulty: "hard", overrides: { tuning: [], content: [] } });
    const rung = await play(["--bot", "t2", "--policy", "prior", "--distinct", "1"]);
    const measuring = await play(["--bot", "p4", "--policy", "prior", ...RUN_SEARCH]);
    const played = (rows: readonly { readonly seconds: number; readonly botSeconds: number }[]) => rows.map(({ seconds: _s, botSeconds: _b, ...row }) => row);
    expect(played(measuring.rows)).toEqual(played(rung.rows));
  });
});
