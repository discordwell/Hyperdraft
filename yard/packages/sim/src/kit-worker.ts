// One player's process on one build: `bin/play-build.ts` starts it inside the build, tells it who plays, and hands it
// one run after another. It answers each with a row or with why there is none, and ends when nobody is left to answer.
//
// A kit file (kit.ts).

import { setPriority } from "node:os";
import type { Ask, Cut, PlayedRow, Player, Start } from "./kit-play.ts";

export type ToWorker = { readonly t: "ask"; readonly ask: Ask } | { readonly t: "play"; readonly id: number; readonly start: Start; readonly cut?: Cut };

export type FromWorker =
  | { readonly t: "ready"; readonly plays: string }
  /** This build cannot make the player. */
  | { readonly t: "cannot"; readonly why: string }
  | { readonly t: "row"; readonly id: number; readonly row: PlayedRow }
  | { readonly t: "bad"; readonly id: number; readonly why: string };

/** The variable that says how far these runs give way to the machine's other work (0 to 19; absent: not at all). */
export const NICE = "YARD_KIT_NICE";
if (process.env[NICE] !== undefined) setPriority(Number(process.env[NICE]));

const say = (m: FromWorker): void => void process.send!(m);
const lines = (e: Error): string => (e.stack ?? "").split("\n").filter((l) => l.startsWith("    at ")).slice(0, 14).join("\n");
const why = (e: unknown): string => (e instanceof Error ? `${e.message}\n${lines(e)}`.trim() : String(e));

let player: Player | null = null;
process.on("disconnect", () => process.exit(0));
process.on("message", (m: ToWorker) => {
  void (async () => {
    if (m.t === "ask") {
      // Loaded here and not at the top, so a build whose own files do not load can say so.
      const play = await import("./kit-play.ts").catch((e: unknown) => say({ t: "cannot", why: why(e) }));
      if (play === undefined) return;
      try {
        player = await play.playerOf(m.ask);
        say({ t: "ready", plays: player.plays });
      } catch (e) {
        say({ t: "cannot", why: e instanceof play.NoSuchPlayer ? e.message : why(e) });
      }
      return;
    }
    try {
      say({ t: "row", id: m.id, row: await player!.play(m.start, m.cut) });
    } catch (e) {
      say({ t: "bad", id: m.id, why: why(e) });
    }
  })();
});
