// A build is old once a file it is made of changed after it was made (2026-12-23: a player judged one four hours old).

import { mkdirSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { testDir } from "../packages/tmp/src/test.ts";
import { changedSince } from "./now-built.ts";

const MADE = 1_000_000;

it("a build is old after a module of it, or a picture of its game, changed, and not after a test or a page of notes did", () => {
  const top = testDir("yard-now-built-");
  const [dist, game] = [join(top, "shell/dist/kiln"), join(top, "games/kiln")];
  const put = (file: string, at: number, text = ""): string => (mkdirSync(dirname(file), { recursive: true }), writeFileSync(file, text), utimesSync(file, at, at), file);
  put(join(dist, "assets/index.js.map"), MADE, JSON.stringify({ sources: ["../../../../core/turn.ts", "../../../../games/kiln/client/index.tsx", "../../../../node_modules/react/index.js", "../../../../gone.ts"] }));
  put(join(dist, "index.html"), MADE);
  const [turn, client, picture] = ["core/turn.ts", "games/kiln/client/index.tsx", "games/kiln/art/pot.webp"].map((f) => put(join(top, f), MADE - 9));
  put(join(top, "node_modules/react/index.js"), MADE + 9);
  put(join(game, "client/test/pot.json"), MADE + 9);
  put(join(game, "own.md"), MADE + 9);
  put(join(game, "client/not-of-the-page.ts"), MADE + 9);
  expect(changedSince(dist, game)).toEqual([]);
  put(turn!, MADE + 1);
  put(picture!, MADE + 2);
  expect(changedSince(dist, game)).toEqual([picture, turn]);
  expect(changedSince(dist, game, (MADE + 5) * 1000)).toEqual([]);
  put(client!, MADE + 7);
  expect(changedSince(dist, game, (MADE + 5) * 1000)).toEqual([client]);
});
