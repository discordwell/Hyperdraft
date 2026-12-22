// The new game's pack, proved before its run starts (DESIGN 2.2): it compiles, it plays in the text game to the end of a
// run, and the game can be played through. Each proof runs the real command from the yard folder.

import { spawn, spawnSync } from "node:child_process";
import { createInterface } from "node:readline";
import { gameFolder } from "./scaffold.ts";

export type Proof = { readonly what: string; readonly ok: boolean; readonly evidence: string };

const tail = (s: string, n = 4): string => s.trim().split("\n").slice(-n).join(" | ");

/** `tsc -p yard/games/<id>`: the pack and its test compile. */
export function proveCompiles(yard: string, id: string): Proof {
  const project = gameFolder(id).replace(/^yard\//, "");
  const r = spawnSync("node_modules/.bin/tsc", ["-p", project], { cwd: yard, encoding: "utf8", timeout: 5 * 60_000 });
  const ok = r.status === 0;
  return { what: "the pack compiles", ok, evidence: ok ? `tsc -p ${project}: no errors` : `tsc -p ${project}: ${tail(`${r.stdout}${r.stderr}`)}` };
}

/**
 * One run of the text game (`pnpm play --game <id> --json`), typed by a player who plays a card when one is listed and
 * otherwise takes the first action listed, until the run is over.
 */
export async function provePlays(yard: string, id: string, seed = 1, cap = 5000): Promise<Proof> {
  const child = spawn(process.execPath, ["packages/protocol/bin/play.ts", "--game", id, "--json", "--seed", String(seed)], { cwd: yard, stdio: ["pipe", "pipe", "pipe"] });
  let err = "";
  child.stderr.on("data", (d: Buffer) => void (err += d.toString()));
  const lines = createInterface({ input: child.stdout });
  let typed = 0;
  let over: string | null = null;
  let complaint: string | null = null;
  const timer = setTimeout(() => child.kill(), 120_000);
  try {
    for await (const line of lines) {
      const out = JSON.parse(line) as { error?: string; intro?: unknown; observation?: { screen?: { view?: string; result?: string } }; actions?: { n: number; key: string }[] };
      if (out.error !== undefined) {
        complaint = out.error;
        break;
      }
      // A new run's first line is the pack's introduction (2026-12-13), with no screen and nothing to choose: the run
      // starts on the line after it. Read as a screen with no action, it ended every new game's proof (2026-12-19).
      if (out.intro !== undefined && out.observation === undefined) continue;
      const screen = out.observation?.screen;
      if (screen?.view === "over") {
        over = screen.result ?? "over";
        break;
      }
      const actions = out.actions ?? [];
      const pick = actions.find((a) => !a.key.startsWith("endTurn")) ?? actions[0];
      if (pick === undefined || typed >= cap) break;
      child.stdin.write(`${pick.n}\n`);
      typed++;
    }
  } finally {
    clearTimeout(timer);
    child.stdin.end();
    lines.close();
    if (child.exitCode === null) child.kill();
  }
  const ok = over !== null;
  return {
    what: "the pack plays in the text game",
    ok,
    evidence: ok ? `pnpm play --game ${id} --seed ${seed}: the run ended ${over} after ${typed} commands` : `pnpm play --game ${id} --seed ${seed}: ${complaint ?? (typed >= cap ? `no end after ${cap} commands` : tail(err) || "it stopped before the run ended")}`,
  };
}

/** `pnpm yard playable --game <id>`: the new game can be played through as its stages' ends will ask it (run/playable.ts). A test of the harness's own that is red on the trunk stops no new game (BRIEF 5.89). */
export function provePlayable(yard: string, id: string, cmd: readonly string[] = [process.execPath, "harness/bin/yard.ts", "playable"]): Proof {
  const r = spawnSync(cmd[0]!, [...cmd.slice(1), "--game", id], { cwd: yard, encoding: "utf8", timeout: 2 * 3_600_000 });
  return { what: "the game can be played through", ok: r.status === 0, evidence: `pnpm yard playable --game ${id}: ${tail(`${r.stdout ?? ""}${r.stderr ?? ""}`, r.status === 0 ? 1 : 6)}` };
}
