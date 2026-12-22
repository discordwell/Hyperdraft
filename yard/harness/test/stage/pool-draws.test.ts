// The pool holds a client that draws its members by hand (ask A3-pool-draws, 2026-12-18). The second game's pool added
// members its client drew one by one: 12 new client files and 18 changed, so its pages (page.every-card-renders,
// page.says-true) drew every new card. Its gameplay lane could not write the client, so its end was refused on
// path.outside alone, and the game's manifest was widened by hand. Now the pool holds the client's folder where the
// client is a module in the game's own folder (graph.ts `clientDraws`, guard.ts `heldClient`) beside any grant of the
// game's manifest. On a scratch repository with a bare remote.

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

const CARDS = (cards: readonly string[]) => `export type Card = ${cards.map((o) => JSON.stringify(o)).join(" | ")};\n`;
/** A client that draws each card by hand: a line of its own for each. */
const CLIENT = (drawn: readonly string[]) => `export const drawn = {\n${drawn.map((k) => `  ${k}: "<${k}>",`).join("\n")}\n};\n`;

/** The demo game on the trunk with a client at `client` (its folder from the repository root), and the manifest's own lanes. */
function withClient(client = "yard/games/demo/client", lanes?: Readonly<Record<string, readonly string[]>>): Scratch {
  const s = scratch();
  made.push(s);
  write(s.repo, "yard/games/demo/game.json", JSON.stringify({ id: "demo", client: `${client}/index.tsx`, ...(lanes ? { lanes } : {}) }));
  write(s.repo, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard"]));
  write(s.repo, `${client}/index.tsx`, CLIENT(["strike", "guard"]));
  git(s.repo, ["add", "-A"]);
  git(s.repo, ["commit", "-qm", "the demo game's client"]);
  git(s.repo, ["push", "-q", "origin", "main"]);
  return s;
}

const a = (s: Scratch, stage: string) => ({ repo: s.repo, game: s.game, stage });

function started(s: Scratch, stage: string): string {
  expect(startStage(a(s, stage)).ok).toBe(true);
  return s.lanes["gameplay"]!;
}

describe("the pool and a client that draws its members by hand", () => {
  it("is the pool alone: no stage the client follows, and no other stage", () => {
    expect(["T4", "A1", "A2", "A3", "A4", "A5", "G2", "F1"].map((id) => stageOf(id).clientDraws === true)).toEqual([false, false, false, true, false, false, false, false]);
    expect(stageOf("A3").clientFollows).toBeUndefined();
  });

  it("holds the client's folder, so a pool that draws the members it adds lands with them", async () => {
    const s = withClient();
    const lane = started(s, "A3");
    expect(stagePaths(a(s, "A3"))).toContain("yard/games/demo/client");
    // A new card, and the client's drawing of it, in one unit.
    write(lane, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/client/index.tsx", CLIENT(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/client/quake.tsx", "export const quake = 1;\n");
    expect(checkpoint({ ...a(s, "A3"), unit: "quake", paths: ["yard/games/demo/content", "yard/games/demo/client"] }).faults).toEqual([]);
    landed(await endStage({ ...a(s, "A3"), runs: null }));
    expect(git(s.repo, ["show", "main:yard/games/demo/client/quake.tsx"])).toBe("export const quake = 1;\n");
  });

  it("holds it beside the game's own grant of the client and a cue table, which keeps working", async () => {
    const s = withClient("yard/games/demo/client", { gameplay: ["yard/games/demo/game.json", "yard/games/demo/client/**", "yard/games/demo/audio/cues.ts"] });
    const lane = started(s, "A3");
    // Once, though both the harness and the manifest give it.
    expect(stagePaths(a(s, "A3")).filter((p) => p === "yard/games/demo/client")).toHaveLength(1);
    write(lane, "yard/games/demo/content/cards.ts", CARDS(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/client/index.tsx", CLIENT(["strike", "guard", "quake"]));
    write(lane, "yard/games/demo/audio/cues.ts", "export const cues = { quake: 'rumble' };\n");
    expect(checkpoint({ ...a(s, "A3"), unit: "quake", paths: ["yard/games/demo/content", "yard/games/demo/client", "yard/games/demo/audio/cues.ts"] }).faults).toEqual([]);
    landed(await endStage({ ...a(s, "A3"), runs: null }));
  });

  it("does not hold a client outside the game's folder, which no game's pool writes; a stage the client follows still does", () => {
    const s = withClient("yard/harness/scaffold/client");
    const lane = started(s, "A3");
    expect(stagePaths(a(s, "A3"))).not.toContain("yard/harness/scaffold/client");
    write(lane, "yard/harness/scaffold/client/index.tsx", CLIENT(["strike"]));
    expect(checkpoint({ ...a(s, "A3"), unit: "client", paths: ["yard/harness/scaffold/client"] }).faults.map((f) => f.code)).toContain("path.outside");
  });
});
