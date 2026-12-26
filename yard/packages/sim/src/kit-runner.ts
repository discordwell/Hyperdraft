// Plays many runs of one player on one build, each worker a process of its own inside the build (kit-worker.ts). The
// workers take runs off one list, so a slow run keeps its own worker busy and nobody else. A run that fails, dies or
// never ends is reported with its reason, and the rest go on. A worker killed while it loads is started again.
//
// Each worker holds a slot of the machine's worker lock (packages/lock), as the sim's pool does: the runs share the
// machine with whatever else runs on it, and give way to it (nice).

import { type ChildProcess, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { getPriority } from "node:os";
import { join } from "node:path";
import type { Lease } from "../../lock/src/index.ts";
import { envKind, lease } from "../../lock/src/index.ts";
import { niceFor } from "../../lock/src/polite.ts";
import { atEnd } from "../../tmp/src/index.ts";
import type { Ask, Cut, Laid, PlayedRow, Start } from "./kit-play.ts";
import type { FromWorker, ToWorker } from "./kit-worker.ts";

/** This build cannot make this player at all: no run was played. */
export class CannotPlay extends Error {}

/** The workers kept ending as they loaded, killed or on a build that has played here: the machine's doing, not the build's. */
export class WorkersDied extends Error {}

/** Workers in a row that may be lost while they load, before the machine is given up on. */
const LOST_IN_A_ROW = 5;

/** The longest wait a timer can hold; it fires at once for a longer one. */
const LONGEST_MS = 2 ** 31 - 1;

/** A file's name for a player it is laid on: by what it holds. With other numbers in it, it is another player. */
const heldIn = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8);

/** What a player's name says of each thing laid on it. */
const NAMED: { readonly [K in keyof Laid]-?: (value: string) => string } = {
  cards: (file) => `--cards ${heldIn(file)}`,
  habits: (v) => `--habits ${v}`,
  route: (v) => `--route ${v}`,
  routeNumbers: (file) => `--route-numbers ${heldIn(file)}`,
  camp: (v) => `--camp ${v}`,
  turned: (v) => `--turned ${v}`,
  draft: (v) => `--draft ${v}`,
  plans: (file) => `--plans ${heldIn(file)}`,
  opens: (v) => `--opens ${v}`,
  overlooks: (v) => `--overlooks ${v}`,
  stay: (v) => `--stay ${v}`,
  look: (v) => `--look ${v}`,
};

/** The player as rows name it: as asked for, with what is laid on it. */
export function nameOf({ player, laid }: Pick<Ask, "player" | "laid">): string {
  const said = (Object.keys(NAMED) as (keyof Laid)[]).flatMap((k) => (laid[k] === undefined ? [] : [NAMED[k](laid[k])]));
  return [player, ...said].join(" ").replace(/\s+/g, " ").trim();
}

export type PlayAll = {
  /** The build's yard folder, and the kit's folder in it (kit.ts `layKit`; for the tree itself, this folder). */
  readonly yard: string;
  readonly kit: string;
  readonly ask: Ask;
  readonly starts: readonly Start[];
  readonly workers: number;
  /** A run still going after this long by the clock is given up. */
  readonly limitMs: number;
  /** After this long no run starts, and those under way are given up: they are neither rows nor bad. Absent: no such limit. */
  readonly forMs?: number;
  readonly cut?: Cut;
  /** One that throws ends the whole of it. */
  readonly onRow: (row: PlayedRow, start: Start) => void;
  readonly onBad: (start: Start, why: string) => void;
};

type Worker = { readonly child: ChildProcess; run: { readonly id: number; readonly timer: NodeJS.Timeout } | null; tail: string; ended: boolean };

/** kit-worker.ts `NICE`, not imported: that file is a process's own. */
const NICE = "YARD_KIT_NICE";

/** The time was up (`forMs`) with starts still to play: those whose runs were under way and given up. */
export type TimeUp = { readonly givenUp: readonly Start[] };

/**
 * Plays every start. Resolves with null once each has its row or its reason, or with TimeUp. Rejects with CannotPlay when
 * the build cannot make the player, and with WorkersDied when it can and its workers do not live to play.
 */
export async function playAll(o: PlayAll): Promise<TimeUp | null> {
  if (o.starts.length === 0) return null;
  const queue = o.starts.map((_, id) => id);
  const workers = new Set<Worker>();
  let over = false;
  let clock: NodeJS.Timeout | undefined;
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
    return await new Promise<TimeUp | null>((resolve, reject) => {
      let left = o.starts.length;
      /** Whether a worker has made the player, and the workers since the last that did which ended before they had. */
      let made = false;
      let lost = 0;
      if (o.forMs !== undefined) clock = setTimeout(() => resolve({ givenUp: [...workers].flatMap((w) => (w.run === null ? [] : [o.starts[w.run.id]!])) }), Math.min(Math.max(0, o.forMs), LONGEST_MS));
      const settle = (): void => {
        if (--left === 0) resolve(null);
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
        const timer = setTimeout(() => bad(w, `no end after ${Math.round(o.limitMs / 60_000)} minutes`), Math.min(o.limitMs, LONGEST_MS));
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
          if (m.t === "ready") {
            made = true;
            lost = 0;
          }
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
          if (!w.ended && w.run === null) {
            // It died as it loaded. That is the build's doing only where nothing killed it and no other has loaded here.
            const how = `(${signal ?? `code ${code}`})${w.tail === "" ? "" : `: ${w.tail.trim()}`}`;
            if (!made && signal === null) return reject(new CannotPlay(`its process ended before it could play ${how}`));
            if (++lost >= LOST_IN_A_ROW) return reject(new WorkersDied(`${lost} processes in a row ended before they could play ${how}`));
          }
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
    clearTimeout(clock);
    stopAll();
    (slots as Lease | null)?.release();
  }
}

const count = (ws: ReadonlySet<Worker>, is: (w: Worker) => boolean): number => [...ws].filter(is).length;
