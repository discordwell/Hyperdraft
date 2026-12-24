// Recording what players do (the owner, 2026-12-06, BRIEF 5.13: "Are you tracking analytics for the game, tracking to
// see what players do? Because that would be good to do."). The session records the run with @yard/protocol's
// RunRecorder; this box is the browser's side of it:
//   - a random anonymous player id, kept in the browser (never a name);
//   - the history of finished and abandoned runs, each run's whole log under its own key (one save slot is overwritten
//     by the next run, so a finished run would otherwise be lost when a new one starts);
//   - the outbox: chunks of settled lines, queued in the browser and sent in order to the build's run log address
//     (`VITE_YARD_RUNLOG`, default `runlog` beside the page), each kept until the server answers, so a player who is
//     offline loses nothing and notices nothing; a hidden page beacons what is queued, and a resend changes nothing on
//     the server (it appends each line it does not hold);
//   - the switch: Settings' RECORD RUNS. Off, nothing of a run is recorded or sent: a run started while it is off is
//     never recorded, and switching it off mid-run ends that run's record where it stands (session.ts
//     `stopRecording`), so switching it on again records nothing of that run: the next run is recorded from its start.
//     A run is recorded whole from its start or not past the moment it was switched off, never with a hole. What was
//     queued before it was switched off (recorded while it was on) waits, and goes when it is on again.
//     (ux look, 2026-12-06, defect 1: off dropped the queue, so a run switched off and on reached the server without
//     its start. site check, 2026-12-08: off kept recording in the browser, and on again sent the part played off.)

import type { Game, GameState } from "@yard/core";
import { gameForRun } from "@yard/core";
import type { RecorderState, RunLogChunk, RunLogLine } from "@yard/protocol";
import { RunRecorder } from "@yard/protocol";
import type { KeyValueStore } from "./save.ts";
import { PLAYER_KEY } from "./keys.ts";
import { SAVE_KEY, STORAGE_PREFIX } from "./save.ts";

export { PLAYER_KEY };
export const HISTORY_KEY = `${STORAGE_PREFIX}runs`;
export const RUN_KEY = `${STORAGE_PREFIX}run.`;
export const OUTBOX_KEY = `${STORAGE_PREFIX}outbox`;

/**
 * Finished and abandoned runs kept in the browser, by count and by the characters their logs take; the oldest go
 * first. The browser gives a page about 5 MB, and the save (the run in play, its journal) must always fit beside them.
 */
export const HISTORY_RUNS = 30;
export const HISTORY_CHARS = 1_200_000;
/** Characters of chunks queued while the address does not answer; past it the oldest go (the history still holds their runs). */
export const OUTBOX_CHARS = 400_000;

/** One run of the history, as its footer tells it. */
export type HistoryRun = {
  readonly runId: string;
  readonly startedAt: string | null;
  readonly endedAt: string | null;
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
  readonly act: number;
  readonly day: number;
  readonly difficulty: string;
  readonly actions: number;
  /** Characters its log takes in the store. */
  readonly chars?: number;
};

/** How chunks leave the page: a POST's HTTP status (0: no answer, offline), and a beacon for a page being hidden. */
export type Transport = {
  post(url: string, body: string): Promise<number>;
  beacon(url: string, body: string): boolean;
};

export type RunLogBoxInit = {
  readonly storage: KeyValueStore | null;
  /** The address chunks go to, or null when this build sends nowhere. */
  readonly url: string | null;
  readonly transport: Transport | null;
  /** The build's git commit (vite.config.ts), or null. */
  readonly commit: string | null;
  readonly now: () => number;
  /** A random id of letters, digits and dashes. */
  readonly randomId: () => string;
  /** Settings' RECORD RUNS as the page loads. */
  readonly enabled: boolean;
};

function readJson<T>(store: KeyValueStore | null, key: string, fallback: T): T {
  if (store === null) return fallback;
  try {
    const raw = store.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function writeJson(store: KeyValueStore | null, key: string, v: unknown): void {
  if (store === null) return;
  try {
    store.setItem(key, JSON.stringify(v));
  } catch {
    // A full or blocked store: the history or the queue is kept for this page only.
  }
}

/** Whether a line is a header that says the run could go back freely (format.ts RunLogHeader.free), and the line without that. */
const marked = (l: RunLogLine): boolean => l.t === "head" && l.free === true;
const unmarked = (l: RunLogLine): RunLogLine => {
  if (l.t !== "head") return l;
  const { free: _, ...head } = l;
  return head;
};
const sameChunk = (a: RunLogChunk, b: RunLogChunk) => a.runId === b.runId && a.chunk === b.chunk;

export class RunLogBox {
  readonly commit: string | null;
  readonly now: () => number;
  private readonly storage: KeyValueStore | null;
  private readonly url: string | null;
  private readonly transport: Transport | null;
  private readonly randomId: () => string;
  private on: boolean;
  /** The queue when the store is blocked. */
  private memory: RunLogChunk[] = [];
  private flushing: Promise<void> | null = null;
  private player: string | null = null;
  /** The address answered that it takes no run logs (404, 405, 501): nothing more is sent from this page; the queue waits. */
  private noEndpoint = false;

  constructor(init: RunLogBoxInit) {
    this.storage = init.storage;
    this.url = init.url;
    this.transport = init.transport;
    this.commit = init.commit;
    this.now = init.now;
    this.randomId = init.randomId;
    this.on = init.enabled;
  }

  /**
   * Settings' RECORD RUNS. Off sends nothing and keeps what is queued (the session stops its run's record: the store's
   * `setSettings`); on sends what is queued.
   */
  setEnabled(on: boolean): void {
    this.on = on;
    if (on) void this.flush();
  }

  /** Whether runs are recorded: a run is recorded only from a start made while this holds, and only while it holds. */
  get enabled(): boolean {
    return this.on;
  }

  /** The browser's anonymous player id, made on first use. */
  playerId(): string {
    if (this.player !== null) return this.player;
    let id: string | null = null;
    try {
      id = this.storage?.getItem(PLAYER_KEY) ?? null;
    } catch {
      id = null;
    }
    if (id === null) {
      id = `p-${this.randomId()}`;
      try {
        this.storage?.setItem(PLAYER_KEY, id);
      } catch {
        // A blocked store: a new id each page.
      }
    }
    this.player = id;
    return id;
  }

  /** Whether this browser ever started a run: its player id is made then (session.ts). */
  get started(): boolean {
    if (this.player !== null) return true;
    try {
      return this.storage?.getItem(PLAYER_KEY) != null;
    } catch {
      return false;
    }
  }

  newRunId(): string {
    return `r-${this.randomId()}`;
  }

  iso(): string {
    return new Date(this.now()).toISOString();
  }

  // ---------------------------------------------------------------------------
  // History

  /** Keeps a finished or abandoned run's whole log; the oldest runs go past HISTORY_RUNS or HISTORY_CHARS. */
  keep(lines: readonly RunLogLine[]): void {
    const head = lines[0];
    if (head?.t !== "head") return;
    const end = lines[lines.length - 1];
    const acts = lines.filter((l) => l.t === "act").length;
    const text = lines.map((l) => JSON.stringify(l)).join("\n") + "\n";
    const entry: HistoryRun = {
      runId: head.runId,
      startedAt: head.startedAt,
      endedAt: end?.t === "end" ? end.endedAt : null,
      result: end?.t === "end" ? end.summary.result : "unfinished",
      act: end?.t === "end" ? end.summary.act : 1,
      day: end?.t === "end" ? end.summary.day : 1,
      difficulty: head.setup.difficulty,
      actions: acts,
      chars: text.length,
    };
    const runs = this.history().filter((r) => r.runId !== entry.runId);
    runs.push(entry);
    let chars = runs.reduce((a, r) => a + (r.chars ?? 0), 0);
    let cut = Math.max(0, runs.length - HISTORY_RUNS);
    while (cut < runs.length - 1 && chars - runs.slice(0, cut).reduce((a, r) => a + (r.chars ?? 0), 0) > HISTORY_CHARS) cut++;
    const drop = runs.splice(0, cut);
    chars -= drop.reduce((a, r) => a + (r.chars ?? 0), 0);
    for (const d of drop)
      try {
        this.storage?.removeItem(RUN_KEY + d.runId);
      } catch {
        // Already gone.
      }
    writeJson(this.storage, HISTORY_KEY, runs);
    if (this.storage !== null)
      try {
        this.storage.setItem(RUN_KEY + entry.runId, text);
      } catch {
        // The index names the run; its lines did not fit.
      }
  }

  /** The runs kept, oldest first. */
  history(): HistoryRun[] {
    const v = readJson<unknown>(this.storage, HISTORY_KEY, []);
    return Array.isArray(v) ? (v as HistoryRun[]) : [];
  }

  /** A kept run's log as JSONL, or null. */
  runText(runId: string): string | null {
    try {
      return this.storage?.getItem(RUN_KEY + runId) ?? null;
    } catch {
      return null;
    }
  }

  // ---------------------------------------------------------------------------
  // The outbox

  /** What is queued, oldest first. */
  queued(): RunLogChunk[] {
    if (this.storage === null) return [...this.memory];
    const v = readJson<unknown>(this.storage, OUTBOX_KEY, []);
    return Array.isArray(v) ? (v as RunLogChunk[]) : [];
  }

  private writeQueue(q: readonly RunLogChunk[]): void {
    const sizes = q.map((c) => JSON.stringify(c).length);
    let total = sizes.reduce((a, b) => a + b, 0);
    let from = 0;
    while (from < q.length - 1 && total > OUTBOX_CHARS) total -= sizes[from++]!;
    const kept = q.slice(from);
    if (this.storage === null) this.memory = kept;
    else writeJson(this.storage, OUTBOX_KEY, kept);
  }

  /** Whether a session may take lines out of its record now: recording is on and this build sends somewhere. */
  get sending(): boolean {
    return this.on && this.url !== null;
  }

  /** Queues a chunk and starts sending; nothing when recording is off or this build sends nowhere (see `sending`). */
  send(chunk: RunLogChunk): void {
    if (!this.sending) return;
    const q = this.queued().filter((c) => !sameChunk(c, chunk));
    q.push(chunk);
    this.writeQueue(q);
    void this.flush();
  }

  /**
   * Sends the queue in order, each chunk dropped once answered; stops at the first that is not answered (offline, a
   * server error: it waits for the next flush). A chunk the server refuses as malformed (400, 413) is dropped, since
   * sending it again cannot help; an address that takes no run logs (404, 405, 501) stops sending for this page.
   */
  flush(): Promise<void> {
    if (this.flushing !== null) return this.flushing;
    const url = this.url;
    const t = this.transport;
    if (!this.on || url === null || t === null || this.noEndpoint || this.queued().length === 0) return Promise.resolve();
    // The loop lets go of `flushing` in the same step it stops, so a chunk queued after that starts a new flush. It
    // used to let go a microtask later: a chunk queued in between joined a flush already over and waited for the next
    // one (found fixing the ux look's defect 1: every chunk of a run switched on mid-run waited for a reload).
    const run = async (): Promise<void> => {
      try {
        for (;;) {
          const next = this.queued()[0];
          if (next === undefined) return;
          const put = (c: RunLogChunk): Promise<number> => t.post(url, JSON.stringify(c)).catch(() => 0);
          let status = await put(next);
          // A service older than the mark refuses the run for it, and is deployed with the site, not with the game: the run is kept without.
          if (status === 400 && next.lines.some(marked)) status = await put({ ...next, lines: next.lines.map(unmarked) });
          if (status === 404 || status === 405 || status === 501) {
            this.noEndpoint = true;
            return;
          }
          if (status === 0 || status >= 500 || status === 408 || status === 429) return;
          this.writeQueue(this.queued().filter((c) => !sameChunk(c, next)));
        }
      } finally {
        this.flushing = null;
      }
    };
    // The queue is not empty, so the loop awaits a POST before it can stop: `flushing` is set before it lets go.
    this.flushing = run();
    return this.flushing;
  }

  /** The page is being hidden: every queued chunk goes as a beacon, and stays queued until a POST is answered. */
  beacon(): void {
    const url = this.url;
    const t = this.transport;
    if (!this.on || url === null || t === null || this.noEndpoint) return;
    for (const c of this.queued()) t.beacon(url, JSON.stringify(c));
  }

  /**
   * A run in the save slot that a new run is about to overwrite: its recorder finishes it as abandoned, and it is kept
   * and sent. Nothing, while recording is off or for a run that is not recorded. A save from another build is read as plain JSON; when its state cannot be summed up, the run is kept as
   * it stands, unfinished.
   */
  abandonSaved(game: Game): void {
    if (!this.on) return;
    const env = readJson<{ readonly state?: GameState; readonly rec?: RecorderState | "off" } | null>(this.storage, SAVE_KEY, null);
    if (env?.rec === undefined || env.rec === "off" || env.state === undefined) return;
    // The saved run's own variant (BUILD.md V1): its summary is read on the game it played.
    let played: Game;
    try {
      played = gameForRun(game, env.state.run);
    } catch {
      played = game;
    }
    const rec = RunRecorder.resume(played, env.rec);
    if (rec.finished) return;
    try {
      rec.finish(env.state, this.iso());
    } catch {
      this.keep(rec.allLines());
      return;
    }
    this.keep(rec.allLines());
    if (this.sending) for (let chunk = rec.takeChunk(); chunk !== null; chunk = rec.takeChunk()) this.send(chunk);
  }
}

/** The browser's transport: a keepalive POST, and sendBeacon. */
export const browserTransport: Transport = {
  post: (url, body) =>
    fetch(url, { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: body.length < 60_000 })
      .then((r) => r.status)
      .catch(() => 0),
  beacon: (url, body) => {
    try {
      return typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function" && navigator.sendBeacon(url, body);
    } catch {
      return false;
    }
  },
};
