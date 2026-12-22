// Playable first (brief 5.46, LN382; harness unit HZ): STATUS.md says in its first lines whether the game can be played
// now and how, whatever stage holds the run: the copy a stage's end last built, the trunk's client built by the play
// command, or the text game before the game has a client.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { copyRecordPath, playNowLine } from "../run/play-copy.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const NOW = "2026-12-14T14:00:00.000Z";
const root = testDir("yard-play-now-");
afterAll(() => rmSync(root, { recursive: true, force: true }));

const put = (file: string, text: string): void => {
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, text);
};

describe("the line STATUS.md opens with", () => {
  it("names the text game before the game has a client, the trunk's build once it has one, and the newest copy once a stage left one", () => {
    const repo = join(root, "repo");
    const dir = join(root, "runs", "demo");
    mkdirSync(dir, { recursive: true });
    put(join(repo, "yard", "games", "demo", "game.json"), JSON.stringify({ id: "demo", title: "Demo" }));
    expect(playNowLine(dir, repo, "demo", NOW)).toBe("Play now: the text game, `pnpm yard stage-play --game demo --text`; the screen comes with the slice (T7).");
    put(join(repo, "yard", "games", "demo", "game.json"), JSON.stringify({ id: "demo", title: "Demo", client: "yard/games/demo/client/index.tsx" }));
    expect(playNowLine(dir, repo, "demo", NOW)).toBe("Play now: `pnpm yard stage-play --game demo --build` builds the trunk's client as it stands; no stage has left a copy yet.");
    const copy = (stage: string, commit: string, built: string, stop: number) => ({ game: "demo", stop, stage, commit, lane: "graphics", built, folder: `play/demo/stop-${stop}`, bytes: 1, imports: [] });
    put(copyRecordPath(dir, 1), JSON.stringify(copy("T7", "a".repeat(40), "2026-12-14T10:00:00.000Z", 1)));
    expect(playNowLine(dir, repo, "demo", NOW)).toBe(`Play now: \`pnpm yard stage-play --game demo\` serves the copy T7's end built at ${"a".repeat(12)}, of 2026-12-14, 4 hours old; \`pnpm yard stage-play --game demo --build\` builds the trunk's client as it stands.`);
    put(copyRecordPath(dir, 1), JSON.stringify(copy("T5", "b".repeat(40), "2026-12-14T12:00:00.000Z", 1)));
    expect(playNowLine(dir, repo, "demo", NOW)).toContain(`the copy T5's end built at ${"b".repeat(12)}`);
  });
});
