// One process of a census of pairs, inside the build it is about (pairs-play.ts): it loads the game once, then plays the
// fights it is sent, a pair's together, until nobody is left to answer. Copied into the build beside pairs-play.ts.

import { setPriority } from "node:os";
import type { Game } from "@yard/core";
import type { CaseSeen, Fight, FightJob, Thing, Usual } from "./pairs-play.ts";

/** The fights of one pair (or of one thing, or of none). `pair`: what no usual run holds already as they begin. */
export type Unit = { readonly pair: readonly string[]; readonly jobs: readonly FightJob[] };

export type ToWorker =
  | { readonly t: "open"; readonly pack: { readonly module: string; readonly export: string }; readonly flags: readonly (readonly string[])[] }
  | { readonly t: "usual"; readonly id: number; readonly seed: number }
  | { readonly t: "things"; readonly id: number; readonly usual: readonly Usual[] }
  | { readonly t: "play"; readonly id: number; readonly units: readonly Unit[] };

export type FromWorker =
  | { readonly t: "ready"; readonly cases: readonly CaseSeen[] }
  | { readonly t: "cannot"; readonly why: string }
  | { readonly t: "usual"; readonly id: number; readonly runs: readonly Usual[] }
  | { readonly t: "things"; readonly id: number; readonly things: readonly Thing[] }
  | { readonly t: "played"; readonly id: number; readonly fights: readonly (readonly Fight[])[] }
  | { readonly t: "bad"; readonly id: number; readonly why: string };

/** The variable that says how far these fights give way to the machine's other work, as kit-worker.ts's. */
export const NICE = "YARD_KIT_NICE";
if (process.env[NICE] !== undefined) setPriority(Number(process.env[NICE]));

const say = (m: FromWorker): void => void process.send!(m);
const why = (e: unknown): string => (e instanceof Error ? `${e.message}\n${(e.stack ?? "").split("\n").filter((l) => l.startsWith("    at ")).slice(0, 4).join("\n")}` : String(e));

let game: Game | null = null;
/** Flags of the build's quick player, those it is wanted by first: a table the build refuses is passed over. */
let flags: readonly (readonly string[])[] = [];
let usual: readonly Usual[] = [];

async function answer(m: ToWorker): Promise<void> {
  const play = await import("./pairs-play.ts");
  switch (m.t) {
    case "open": {
      game = await play.gameOf(m.pack);
      // A check of the rules' own hygiene at every hook: a quarter of a fight's time, and the build's gates have made it. Older builds have no such switch.
      const core = (await import("@yard/core")) as { readonly compareRiskWrites?: (on: boolean) => void };
      core.compareRiskWrites?.(false);
      flags = m.flags;
      return say({ t: "ready", cases: play.casesOf(game) });
    }
    case "usual": {
      const { parseFlags } = await import("../src/cli.ts");
      const { makeBot } = await import("../src/task.ts");
      let refused: unknown;
      for (const f of flags) {
        try {
          const bot = makeBot(game!, parseFlags(f).spec);
          return say({ t: "usual", id: m.id, runs: play.usualRuns(game!, bot, m.seed) });
        } catch (e) {
          refused ??= e;
        }
      }
      throw refused;
    }
    case "things":
      usual = m.usual;
      return say({ t: "things", id: m.id, things: play.thingsOf(game!, usual) });
    case "play":
      return say({ t: "played", id: m.id, fights: m.units.map((u) => u.jobs.map((j) => play.playFight(game!, usual, j, u.pair))) });
  }
}

process.on("disconnect", () => process.exit(0));
process.on("message", (m: ToWorker) => {
  answer(m).catch((e: unknown) => say(m.t === "open" ? { t: "cannot", why: why(e) } : { t: "bad", id: m.id, why: why(e) }));
});
