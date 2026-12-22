// Plays many runs of one player on one build, each worker a process of its own inside the build (kit-worker.ts). The
// workers take runs off one list, so a slow run keeps its own worker busy and nobody else. A run that fails, dies or
// never ends is reported with its reason, and the rest go on.
//
// Each worker holds a slot of the machine's worker lock (packages/lock), as the sim's pool does: the runs share the
// machine with whatever else runs on it, and give way to it (nice).

import { type ChildProcess, spawn } from "node:child_process";
import { getPriority } from "node:os";
import { join } from "node:path";
import type { Lease } from "../../lock/src/index.ts";
import { envKind, lease } from "../../lock/src/index.ts";
import { niceFor } from "../../lock/src/polite.ts";
import { atEnd } from "../../tmp/src/index.ts";
import type { Ask, Cut, PlayedRow, Start } from "./kit-play.ts";
import type { FromWorker, ToWorker } from "./kit-worker.ts";

/** This build cannot make this player at all: no run was played. */
export class CannotPlay extends Error {}

export type PlayAll = {
  /** The build's yard folder, and the kit's folder in it (kit.ts `layKit`; for the tree itself, this folder). */
  readonly yard: string;
  readonly kit: string;
  readonly ask: Ask;
  readonly starts: readonly Start[];
  readonly workers: number;
  /** A run still going after this long by the clock is given up. */
  readonly limitMs: number;
  readonly cut?: Cut;
  /** One that throws ends the whole of it. */
  readonly onRow: (row: PlayedRow, start: Start) => void;
  readonly onBad: (start: Start, why: string) => void;
};

type Worker = { readonly child: ChildProcess; run: { readonly id: number; readonly timer: NodeJS.Timeout } | null; tail: string; ended: boolean };

/** kit-worker.ts `NICE`, not imported: that file is a process's own. */
const NICE = "YARD_KIT_NICE";

/** Plays every start. Resolves once each has its row or its reason; rejects with CannotPlay when the build cannot make the player. */
export async function playAll(o: PlayAll): Promise<void> {
  if (o.starts.length === 0) return;
  const queue = o.starts.map((_, id) => id);
  const workers = new Set<Worker>();
  let over = false;
  const stopAll = (): void => {
    over = true;
    for (const w of workers) {
      w.ended = true;
      if (w.run !== null) clearTimeout(w.run.timer);
      w.child.kill("SIGKILL");
    }
  };
  atEnd(stopAll);
  let slots: Lease | null = null;
  try {
    await new Promise<void>((resolve, reject) => {
      let left = o.starts.length;
      const settle = (): void => {
        if (--left === 0) resolve();
      };
      const tell = (w: Worker, m: ToWorker): void => void w.child.send(m, () => {});
      const feed = (w: Worker): void => {
        // No run left, or another job on the machine waits for its share: this worker ends and its slot goes back.
        if (queue.length === 0 || slots!.excess > count(workers, (x) => x.ended)) {
          w.ended = true;
          w.child.disconnect();
          return;
        }
        const id = queue.shift()!;
        const timer = setTimeout(() => bad(w, `no end after ${Math.round(o.limitMs / 60_000)} minutes`), o.limitMs);
        w.run = { id, timer };
        tell(w, { t: "play", id, start: o.starts[id]!, ...(o.cut === undefined ? {} : { cut: o.cut }) });
      };
      /** The run `w` holds failed with its process: reported, and a new worker takes the slot. */
      const bad = (w: Worker, why: string): void => {
        if (w.ended) return;
        w.ended = true;
        w.child.kill("SIGKILL");
        if (w.run !== null) {
          clearTimeout(w.run.timer);
          o.onBad(o.starts[w.run.id]!, why);
          settle();
        }
      };
      const start = (): void => {
        const nice = niceFor(envKind(), process.env, getPriority());
        const child = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", join(o.kit, "kit-worker.ts")], {
          cwd: o.yard,
          env: { ...process.env, ...slots!.env, ...(nice === null ? {} : { [NICE]: String(nice) }) },
          stdio: ["ignore", "ignore", "pipe", "ipc"],
        });
        const w: Worker = { child, run: null, tail: "", ended: false };
        workers.add(w);
        child.stderr!.on("data", (b: Buffer) => void (w.tail = `${w.tail}${b.toString("utf8")}`.slice(-2000)));
        child.on("message", (m: FromWorker) => {
          if (w.ended) return;
          if (m.t === "cannot") return reject(new CannotPlay(m.why));
          if (m.t === "row" || m.t === "bad") {
            clearTimeout(w.run!.timer);
            w.run = null;
            try {
              if (m.t === "row") o.onRow(m.row, o.starts[m.id]!);
              else o.onBad(o.starts[m.id]!, m.why);
            } catch (e) {
              return reject(e);
            }
            settle();
          }
          feed(w);
        });
        child.on("error", reject);
        child.on("exit", (code, signal) => {
          workers.delete(w);
          if (!w.ended && w.run === null) return reject(new CannotPlay(`its process ended before it could play (${signal ?? `code ${code}`}): ${w.tail.trim()}`));
          bad(w, `its process ended (${signal ?? `code ${code}`})${w.tail === "" ? "" : `: ${w.tail.trim()}`}`);
          if (over || left === 0) return;
          if (queue.length === 0) slots!.setWant(workers.size);
          else if (slots!.excess > count(workers, (x) => x.ended)) slots!.give(1);
          else start();
        });
        tell(w, { t: "ask", ask: o.ask });
      };
      slots = lease(Math.min(o.workers, o.starts.length), {
        what: "play-build",
        onGrant: (added) => {
          // A worker that is still loading has its run waiting on the list.
          for (let i = 0; i < added && queue.length > count(workers, (x) => !x.ended && x.run === null); i++) start();
          if (workers.size < slots!.held) slots!.setWant(workers.size);
        },
      });
    });
  } finally {
    stopAll();
    (slots as Lease | null)?.release();
  }
}

const count = (ws: ReadonlySet<Worker>, is: (w: Worker) => boolean): number => [...ws].filter(is).length;
