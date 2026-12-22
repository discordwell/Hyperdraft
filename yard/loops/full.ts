// `pnpm full`: integration, neither loop (BRIEF 5.6, the owner: "We'll do the full integration test once at the very
// end"). The whole game in a real browser in step with a headless copy, once at a join (J1) and once at the integration
// (F6), never in a loop. Owned by the graphics side (README.md). What it runs is the game's client's:
//
// - The first game's own client (a client with its own build): the client's slow unit tests, then `pnpm client:e2e`
//   (build the client, then packages/client/e2e/): what needs a game played through the page, the specs the graphics
//   loop could not move onto frames (notes/loops-gfx.notes.md lists every test and where it went): the whole Act 1 runs
//   and every example clicked with the cue census (act1.spec), SPEC §15's acceptance list (acceptance.spec), sound
//   following a played run (audio.spec), and a lost run's account (run-screens, screens). Its arguments and environment
//   pass through (YARD_ART_OUT, YARD_E2E_PORT, a spec's name).
// - A game the shell draws: its build (packages/shell/bin/build.ts), then the whole-game test (loops/whole.ts): the
//   whole game from the title to an ending by the game's own gestures, the sim's expert choosing, in step with a
//   headless copy of its engine, on each difficulty at two window sizes, each run's record replayed to its final state,
//   and three planted faults caught. It writes loops/.cache/<id>/full/record.json, which `screen.recording-replays`
//   reads. Its arguments pass through (--stage ID, --seed N, --no-plants, --plants-only). `--stage` holds the runs to the
//   acts that stage holds built (harness/graph.ts `heldActs`: the join the first act, the integration every act); a run
//   may die in a later act, and the report says which acts it held and which it only played through. Then, for a client
//   drawn in the phone form, the phone run (loops/client.ts `phoneRun`): the game played by a finger alone at a phone's
//   size in Chromium and WebKit, and its frame record.
//
//   pnpm full [--game ID] [--stage ID] [--dry-run]     (default four-dollars; --dry-run prints what it would run)

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { withoutGame } from "../packages/core/node/manifest.ts";
import { graphicsOf, phoneOf, phoneRun } from "./client.ts";
import { loopGame, needClient } from "./steps.ts";
import { withBrowser } from "../packages/lock/src/index.ts";

const yard = fileURLToPath(new URL("..", import.meta.url));
const argv = process.argv.slice(2);
const game = loopGame(argv);
const rest = withoutGame(argv).filter((a) => a !== "--dry-run");

/** One command from yard/, its output shown. */
type Cmd = { readonly cmd: string; readonly args: readonly string[]; readonly env?: Readonly<Record<string, string>>; readonly gate?: boolean };

const client = needClient(game, "pnpm full");
const forms = client.kind === "shell" ? await phoneOf(game) : { phone: false, note: null };
const phone = forms.phone;
if (forms.note !== null) console.log(`pnpm full: ${forms.note}`);
const plan: readonly Cmd[] =
  client.kind === "shell"
    ? [
        { cmd: "node", args: ["packages/shell/bin/build.ts", "--game", game.id] },
        { cmd: "node", args: ["loops/whole.ts", "--game", game.id, ...rest] },
        ...(phone ? phoneRun(graphicsOf(game, client)) : []),
      ]
    : [
        // First the client's own slow tier (packages/client/test/**/*.soak.test.ts): its session over many played
        // actions with the sim's players (save and resume, undo, the replay of whole runs, the guided cellar left at
        // each action, the run's account, the cue table over four runs), which `pnpm gfx` leaves out because it never
        // plays. Both run, whatever the first one's result.
        { cmd: `${yard}node_modules/.bin/vitest`, args: ["run", "--project", "client", "soak.test"] },
        { cmd: "pnpm", args: ["client:e2e", ...rest] },
      ];

if (argv.includes("--dry-run")) {
  console.log(`pnpm full --game ${game.id}:`);
  for (const c of plan) console.log(`  ${Object.entries(c.env ?? {}).map(([k, v]) => `${k}=${v} `).join("")}${c.cmd.startsWith(yard) ? c.cmd.slice(yard.length) : c.cmd} ${c.args.join(" ")}`);
  process.exit(0);
}

// One browser job at a time on the machine (slots.browsers; ask delve T7-browser-slot): every step is covered by it.
const code = await withBrowser(`pnpm full --game ${game.id}`, (env) => {
  let c0 = 0;
  for (const [i, c] of plan.entries()) {
    const r = spawnSync(c.cmd, c.args, { cwd: yard, stdio: "inherit", env: { ...process.env, ...env, ...c.env } });
    c0 ||= r.status ?? 1;
    // A shell game's whole-game test and phone run play the build just made: a failed build stops them.
    if (c0 !== 0 && i === 0 && c.args[0] === "packages/shell/bin/build.ts") break;
    // The phone run's specs play the plan its step before them writes (loops/client.ts `withPlan`): a failed plan stops them.
    if (r.status !== 0 && c.gate === true) break;
  }
  return c0;
});
process.exit(code);
