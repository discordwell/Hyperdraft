// The pool holds a client that draws its members by hand (ask A3-pool-draws, 2026-12-18). The second game's pool added
// members its client drew one by one: 12 new client files and 18 changed, so its gate's pages (page.every-card-renders,
// page.says-true) drew every new card. Its gameplay lane could not write the client, so its end was refused on
// path.outside alone, and the game's manifest was widened by hand. Now the pool holds the client's folder where the
// client is a module in the game's own folder (graph.ts `clientDraws`, guard.ts `heldClient`), beside any grant of the
// game's manifest, and mends its own red there. On a scratch repository with a bare remote.

import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { stageOf } from "../../graph.ts";
import { readLateNotes } from "../../brief/late-notes.ts";
import { checkpoint, endStage, stagePaths, startStage } from "../../run/stage.ts";
import { CONFIG_DIR, type Scratch, run as git, scratch, write } from "./scratch.ts";

const YARD = join(import.meta.dirname, "../..", "..");
const made: Scratch[] = [];
afterAll(() => {
  made.forEach((s) => s.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const CARDS = (cards: readonly string[]) => `export type Card = ${cards.map((o) => JSON.stringify(o)).join(" | ")};\n`;
/** A client that draws each card by hand: a line of its own for each, which the typecheck holds to the pack's cards. */
const CLIENT = (drawn: readonly string[]) => `import type { Card } from "../content/cards.ts";
export function drawCard(card: Card): string {
  switch (card) {
${drawn.map((k) => `    case ${JSON.stringify(k)}:\n      return ${JSON.stringify(`<${k}>`)};`).join("\n")}
    default: {
      const none: never = card;
      return none;
    }
  }
}
`;
const TSCONFIG = JSON.stringify({ compilerOptions: { strict: true, noEmit: true, module: "esnext", moduleResolution: "bundler", allowImportingTsExtensions: true, jsx: "preserve", lib: ["es2023"], types: [] }, include: ["**/*.tsx"] });

/** The demo game on the trunk with a client at `client` (its folder from the repository root), and the manifest's own lanes. */
function withClient(client = "yard/games/demo/client", lanes?: Readonly<Record<string, readonly string[]>>): Scratch {
  const s = scratch();
  made.push(s);
  write(s.repo, ".gitignore", "yard/runs/\nyard/node_modules\nnode_modules/\n");
  write(s.repo, "yard/games/demo/game.json", JSON.stringify({ id: "demo", client: `${client}/index.tsx`, ...(lanes ? { lanes } : {}) }));
  write(s.repo, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard"]));
  write(s.repo, `${client}/tsconfig.json`, TSCONFIG);
  write(s.repo, `${client}/index.tsx`, CLIENT(["strike", "guard"]));
  git(s.repo, ["add", "-A"]);
  git(s.repo, ["commit", "-qm", "the demo game's client"]);
  git(s.repo, ["push", "-q", "origin", "main"]);
  return s;
}

const a = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });

/** The stage started, its lane able to run the client's typecheck (its packages, ignored as a lane's are). */
function started(s: Scratch, stage: string): string {
  expect(startStage(a(s, stage)).ok).toBe(true);
  const lane = s.lanes["gameplay"]!;
  symlinkSync(join(YARD, "node_modules"), join(lane, "yard", "node_modules"));
  return lane;
}

describe("the pool and a client that draws its members by hand", () => {
  it("is the pool alone: no stage the client follows, and no other stage", () => {
    expect(["T4", "A1", "A2", "A3", "A4", "A5", "G2", "F1"].map((id) => stageOf(id).clientDraws === true)).toEqual([false, false, false, true, false, false, false, false]);
    expect(stageOf("A3").clientFollows).toBeUndefined();
  });

  it("holds the client's folder, so a pool that draws the members it adds ends merged", async () => {
    const s = withClient();
    const lane = started(s, "A3");
    expect(stagePaths(a(s, "A3"))).toContain("yard/games/demo/client");
    // A new card, and the client's drawing of it, in one unit.
    write(lane, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/client/index.tsx", CLIENT(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/client/quake.tsx", "export const quake = 1;\n");
    expect(checkpoint({ ...a(s, "A3"), unit: "quake", paths: ["yard/games/demo/content", "yard/games/demo/client"] }).faults).toEqual([]);
    const e = await endStage({ ...a(s, "A3"), runs: null });
    expect([e.state, e.faults]).toEqual(["merged", []]);
    expect(git(s.repo, ["show", "main:yard/games/demo/client/quake.tsx"])).toBe("export const quake = 1;\n");
  }, 240_000);

  it("holds it beside the game's own grant of the client and a cue table, which keeps working", async () => {
    const s = withClient("yard/games/demo/client", { gameplay: ["yard/games/demo/game.json", "yard/games/demo/client/**", "yard/games/demo/audio/cues.ts"] });
    const lane = started(s, "A3");
    // Once, though both the harness and the manifest give it.
    expect(stagePaths(a(s, "A3")).filter((p) => p === "yard/games/demo/client")).toHaveLength(1);
    write(lane, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/client/index.tsx", CLIENT(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/audio/cues.ts", "export const cues = { quake: 'rumble' };\n");
    expect(checkpoint({ ...a(s, "A3"), unit: "quake", paths: ["yard/games/demo/content", "yard/games/demo/client", "yard/games/demo/audio/cues.ts"] }).faults).toEqual([]);
    expect((await endStage({ ...a(s, "A3"), runs: null })).state).toBe("merged");
  }, 240_000);

  it("does not hold a client outside the game's folder, which no game's pool writes; a stage the client follows still does", () => {
    const s = withClient("yard/harness/scaffold/client");
    const lane = started(s, "A3");
    expect(stagePaths(a(s, "A3"))).not.toContain("yard/harness/scaffold/client");
    write(lane, "yard/harness/scaffold/client/index.tsx", CLIENT(["strike"]));
    expect(checkpoint({ ...a(s, "A3"), unit: "client", paths: ["yard/harness/scaffold/client"] }).faults.map((f) => f.code)).toContain("path.outside");
  });

  it("refuses its own red in the client it holds, where a stage that cannot write the client carries it on", async () => {
    const s = withClient();
    const runs = mkdtempSync(join(tmpdir(), "yard-pool-draws-runs-"));
    mkdirSync(join(runs, "demo"));
    try {
      const lane = started(s, "A3");
      // A card the client does not draw: the client's typecheck is red with the pool's cards and green with the trunk's.
      write(lane, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard", "quake"]));
      expect(checkpoint({ ...a(s, "A3"), unit: "quake", paths: ["yard/games/demo/content"] }).faults).toEqual([]);
      const e = await endStage({ ...a(s, "A3"), runs });
      expect([e.state, e.faults.map((f) => f.code)]).toEqual(["failed", ["client.red"]]);
      expect(e.faults[0]!.message).toMatch(/"quake"/);
      expect(readLateNotes(join(runs, "demo"))).toEqual([]);
      // The pool draws it in the same lane, and ends merged.
      write(lane, "yard/games/demo/client/index.tsx", CLIENT(["strike", "guard", "quake"]));
      expect(checkpoint({ ...a(s, "A3"), unit: "quake drawn", paths: ["yard/games/demo/client"] }).faults).toEqual([]);
      expect((await endStage({ ...a(s, "A3"), runs })).state).toBe("merged");
    } finally {
      rmSync(runs, { recursive: true, force: true });
    }
  }, 240_000);
});
