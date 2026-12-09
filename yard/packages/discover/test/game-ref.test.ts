// `pnpm discover --game` takes a game's id as every other command does (the referee of the stage texts, ask 12: it took
// `<module>#<export>` alone, so a stage text had to spell a pack's module where every other line names the game).

import { describe, expect, it } from "vitest";
import { gameRefOf, loadGame } from "../src/index.ts";

describe("--game", () => {
  it("reads a game's id from its manifest, and keeps a module and its export as given", async () => {
    const ref = gameRefOf("probe");
    expect(ref.export).toBe("probe1");
    expect(ref.module).toMatch(/^file:\/\/.*\/yard\/packages\/content-probe\/src\/index\.ts$/);
    expect(Object.keys((await loadGame(ref)).content.cards).length).toBeGreaterThan(0);
    expect(gameRefOf("@yard/content-probe#probe1")).toEqual({ module: "@yard/content-probe", export: "probe1" });
    expect(() => gameRefOf("no-such-game")).toThrow(/no game 'no-such-game'/);
  });
});
