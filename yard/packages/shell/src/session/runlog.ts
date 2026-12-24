// Recording what players do (the owner, 2026-12-06, BRIEF 5.13: "Are you tracking analytics for the game, tracking to
// see what players do? Because that would be good to do."). The session records the run (record.ts, which writes
// @yard/protocol's run log lines for any game); this box is the browser's side of it:
//   - a random anonymous player id, kept in the browser (never a name), one a game (`yard.<ns>.player`): no key a game
//     keeps is shared with another game on the site;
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
// Every key is the game's: `yard.<ns>.player`, `yard.<ns>.runs`, `yard.<ns>.run.<runId>`, `yard.<ns>.outbox`.

import type { Namespace } from "../game.ts";
import type { RecordChunk, RecordLine } from "./record.ts";
import { KEY, storageKey } from "../game.ts";
import type { KeyValueStore } from "./save.ts";

/**
 * Finished and abandoned runs kept in the browser, by count and by the characters their logs take; the oldest go
 * first. The browser gives a page about 5 MB, and the save (the run in play) must always fit beside them.
 */
export const HISTORY_RUNS = 30;
export const HISTORY_CHARS = 1_200_000;
/** Characters of chunks queued while the address does not answer; past it the oldest go (the history still holds their runs). */
export const OUTBOX_CHARS = 400_000;

/** One run of the history, as its header and footer tell it. */
export type HistoryRun = {
  readonly runId: string;
  readonly startedAt: string | null;
  readonly endedAt: string | null;
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
  readonly difficulty: string;
  readonly actions: number;
  /** Characters its log takes in the store. */
  readonly chars: number;
};

/** How chunks leave the page: a POST's HTTP status (0: no answer, offline), and a beacon for a page being hidden. */
export type Transport = {
  post(url: string, body: string): Promise<number>;
  beacon(url: string, body: string): boolean;
};

export type RunLogBoxInit = {
  readonly ns: Namespace;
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

/** Whether a line is a header that says the run could go back freely (@yard/protocol RunLogHeader.free), and the line without that. */
const marked = (l: RecordLine): boolean => l.t === "head" && l.free === true;
const unmarked = (l: RecordLine): RecordLine => {
  if (l.t !== "head") return l;
  const { free: _, ...head } = l;
  return head;
};
const sameChunk = (a: RecordChunk, b: RecordChunk) => a.runId === b.runId && a.chunk === b.chunk;

export class RunLogBox {
  /** The build's commit: the page names it once the file beside it answers (main.tsx), before any run starts. */
  commit: string | null;
  readonly now: () => number;
  private readonly storage: KeyValueStore | null;
  private readonly url: string | null;
  private readonly transport: Transport | null;
  private readonly randomId: () => string;
  private readonly keys: { readonly player: string; readonly runs: string; readonly run: string; readonly outbox: string };
  private on: boolean;
  /** The queue when the store is blocked. */
  private memory: RecordChunk[] = [];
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
    this.keys = { player: storageKey(init.ns, KEY.player), runs: storageKey(init.ns, KEY.runs), run: storageKey(init.ns, KEY.run), outbox: storageKey(init.ns, KEY.outbox) };
  }

  /**
   * Settings' RECORD RUNS. Off sends nothing and keeps what is queued (the session stops its run's record: Store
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

  /** The browser's anonymous player id for this game, made on first use (a recorded run's start). */
  playerId(): string {
    if (this.player !== null) return this.player;
    let id: string | null = null;
    try {
      id = this.storage?.getItem(this.keys.player) ?? null;
    } catch {
      id = null;
    }
    if (id === null) {
      id = `p-${this.randomId()}`;
      try {
        this.storage?.setItem(this.keys.player, id);
      } catch {
        // A blocked store: a new id each page.
      }
    }
    this.player = id;
    return id;
  }

  /** Whether this browser ever started a recorded run of this game: its player id is made then. */
  get started(): boolean {
    if (this.player !== null) return true;
    try {
      return this.storage?.getItem(this.keys.player) != null;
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
  keep(lines: readonly RecordLine[]): void {
    const head = lines[0];
    if (head?.t !== "head") return;
    const end = lines[lines.length - 1];
    const text = lines.map((l) => JSON.stringify(l)).join("\n") + "\n";
    const entry: HistoryRun = {
      runId: head.runId,
      startedAt: head.startedAt,
      endedAt: end?.t === "end" ? end.endedAt : null,
      result: end?.t === "end" ? end.summary.result : "unfinished",
      difficulty: head.setup.difficulty,
      actions: lines.filter((l) => l.t === "act").length,
      chars: text.length,
    };
    const runs = this.history().filter((r) => r.runId !== entry.runId);
    runs.push(entry);
    const total = (rs: readonly HistoryRun[]) => rs.reduce((a, r) => a + (r.chars ?? 0), 0);
    let cut = Math.max(0, runs.length - HISTORY_RUNS);
    while (cut < runs.length - 1 && total(runs.slice(cut)) > HISTORY_CHARS) cut++;
    for (const d of runs.splice(0, cut))
      try {
        this.storage?.removeItem(this.keys.run + d.runId);
      } catch {
        // Already gone.
      }
    writeJson(this.storage, this.keys.runs, runs);
    if (this.storage !== null)
      try {
        this.storage.setItem(this.keys.run + entry.runId, text);
      } catch {
        // The index names the run; its lines did not fit.
      }
  }

  /** The runs kept, oldest first. */
  history(): HistoryRun[] {
    const v = readJson<unknown>(this.storage, this.keys.runs, []);
    return Array.isArray(v) ? (v as HistoryRun[]) : [];
  }

  /** A kept run's log as JSONL, or null. */
  runText(runId: string): string | null {
    try {
      return this.storage?.getItem(this.keys.run + runId) ?? null;
    } catch {
      return null;
    }
  }

  // ---------------------------------------------------------------------------
  // The outbox

  /** What is queued, oldest first. */
  queued(): RecordChunk[] {
    if (this.storage === null) return [...this.memory];
    const v = readJson<unknown>(this.storage, this.keys.outbox, []);
    return Array.isArray(v) ? (v as RecordChunk[]) : [];
  }

  private writeQueue(q: readonly RecordChunk[]): void {
    const sizes = q.map((c) => JSON.stringify(c).length);
    let total = sizes.reduce((a, b) => a + b, 0);
    let from = 0;
    while (from < q.length - 1 && total > OUTBOX_CHARS) total -= sizes[from++]!;
    const kept = q.slice(from);
    if (this.storage === null) this.memory = kept;
    else writeJson(this.storage, this.keys.outbox, kept);
  }

  /** Whether this build sends anywhere at all, whatever the switch says. */
  get sends(): boolean {
    return this.url !== null;
  }

  /** Whether a session may take lines out of its record now: recording is on and this build sends somewhere. */
  get sending(): boolean {
    return this.on && this.url !== null;
  }

  /** Queues a chunk and starts sending; nothing when recording is off or this build sends nowhere (see `sending`). */
  send(chunk: RecordChunk): void {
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
    // The loop lets go of `flushing` in the same step it stops, so a chunk queued after that starts a new flush (found
    // fixing the ux look's defect 1: every chunk of a run switched on mid-run waited for a reload).
    const run = async (): Promise<void> => {
      try {
        for (;;) {
          const next = this.queued()[0];
          if (next === undefined) return;
          const put = (c: RecordChunk): Promise<number> => t.post(url, JSON.stringify(c)).catch(() => 0);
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
