import { globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { tmpTest } from "./packages/tmp/src/vitest.ts";

// The test tiers (loops-game, 2026-12-05; L1, 2026-12-07; loops/README.md):
//   fast  the gameplay packages' fast tests, each game's own (games/<id>/test, where `pnpm yard new` puts the scaffold
//         pack's) and the loops' own (loops/*.test.ts), which `pnpm game` runs after every change (`--project
//         'game*'`): `game`, whose files share a worker, and `game-isolated`, the files that mock a module, each in a
//         worker of its own. A test tagged `sweep` is skipped there.
//   slow  their slow tests (`*.soak.test.ts`: whole runs, thousands of encounters), which `pnpm game:soak` runs before a
//         step is called done: `soak` and `sweeps` (the tagged tests).
//   client the client's tests (`pnpm client:test`), the graphics side's: `client`, whose files share a worker as `game`'s do,
//         and `client-isolated`, the files that mock a module, load one afresh or set something before it is loaded.
// A test that plays runs carries its own timeout; the tiers' defaults are long so that a loaded machine slows a test
// and never fails it (a worker shared by a dozen builders takes six times as long as an idle one). Which file goes where is read from the files themselves, so a new file needs no line here.
const YARD = fileURLToPath(new URL(".", import.meta.url));
const SHELL = join(YARD, "packages/shell/node_modules");
const GAMEPLAY = ["core", "mechanics", "content-noir", "content-plant", "content-probe", "protocol", "sim", "discover", "players", "wiki", "lint", "lookback", "lock", "tmp", "run", "count"];
const FAST = [...GAMEPLAY.map((p) => `packages/${p}/test/**/*.test.ts`), "games/*/test/**/*.test.ts", "loops/*.test.ts"];
const read = (f: string): string => readFileSync(join(YARD, f), "utf8");

// Without isolation a worker evaluates the engine, the content and the sim once for all its files, where an isolated
// file evaluates them again. A file that mocks a module (vi.mock) cannot share them: the module it mocks is already
// loaded, and its mock would reach the files after it. So each of those runs isolated and every other fast file shares;
// `loops/shared-worker.ts` fails a shared file that leaves the process's environment changed.
const fastFiles = globSync(FAST, { cwd: YARD }).filter((f) => !f.endsWith(".soak.test.ts"));
const MOCKS = fastFiles.filter((f) => /\bvi\.(?:do)?[mM]ock\(/.test(read(f))).sort();

// A sweep is one test of a fast file that checks the whole content or many runs, where the file's other tests are its
// fast sample: lints.test.ts' fast fills over every case version, content.test.ts' lint 6 over the whole content's run
// model. A test can also run twice in its file, on the whole input as a sweep and on a small one as its sample (L2,
// 2026-12-08). It carries the `sweep` tag; `pnpm game` skips it
// (`--tags-filter '!sweep'`) and `pnpm game:soak` runs it (`sweeps`, with `--tags-filter sweep`). Its work must be
// inside the test: a tag cannot skip a describe body.
const SWEEPS = fastFiles.filter((f) => /tags: \[[^\]]*"sweep"/.test(read(f))).sort();

const SOAK = globSync([...GAMEPLAY.map((p) => `packages/${p}/test/**/*.soak.test.ts`), "games/*/test/**/*.soak.test.ts"], { cwd: YARD }).sort();

const PAGE = globSync("packages/client/test/**/*.test.ts", { cwd: YARD });
const ALONE = PAGE.filter((f) => /\bvi\.(?:(?:do)?[mM]ock|hoisted|resetModules)\(/.test(read(f))).sort();

export default defineConfig({
  test: {
    globalSetup: tmpTest.globalSetup,
    tags: [{ name: "sweep", description: "a check over the whole content or many runs, whose file holds its fast sample: pnpm game:soak runs it, pnpm game skips it" }],
    projects: [
      {
        // A game's proof may draw its page (games/beast/test/helpers/page.ts). React comes from the shell's package: pnpm hoists nothing to yard/node_modules.
        resolve: { alias: [{ find: /^three$/, replacement: `${SHELL}/three/build/three.module.js` }, { find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${SHELL}/$1$2` }] },
        test: {
          name: "game",
          include: FAST,
          exclude: ["**/*.soak.test.ts", "**/node_modules/**", ...MOCKS],
          isolate: false,
          setupFiles: ["loops/shared-worker.ts", ...tmpTest.setupFiles],
          testTimeout: 600_000,
        },
      },
      { test: { name: "game-isolated", setupFiles: tmpTest.setupFiles, include: MOCKS, testTimeout: 600_000 } },
      { test: { name: "soak", setupFiles: tmpTest.setupFiles, include: SOAK, testTimeout: 600_000 } },
      { test: { name: "sweeps", setupFiles: tmpTest.setupFiles, include: SWEEPS, testTimeout: 600_000 } },
      { test: { name: "client", isolate: false, setupFiles: ["loops/shared-worker.ts", "packages/client/test/settled.ts", ...tmpTest.setupFiles], include: ["packages/client/test/**/*.test.ts"], exclude: ["**/node_modules/**", ...ALONE], testTimeout: 600_000 } },
      { test: { name: "client-isolated", setupFiles: tmpTest.setupFiles, include: ALONE, testTimeout: 600_000 } },
    ],
  },
});
