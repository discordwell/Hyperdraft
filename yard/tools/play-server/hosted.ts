// The hosted site's run log service (docs/yard/site/DESIGN.md 4): handler.ts's store, unchanged, behind the guards a
// public address needs. The site's server forwards `POST /roguelike/<id>/runlog` here (src/server/roguelike.py); the
// site's build bundles this file for the Node in its image (bundle.ts, scripts/roguelike/build-runlog.sh).
//
// What it keeps, under RUNLOG_DIR: runlogs/<runId>.jsonl, each run's lines exactly as sent, every file starting with
// the header that names its build; builds.jsonl, each build the site served (from the shelf's live.json, read again
// whenever a publish changed it: publishing a game restarts nothing); today.json,
// the day's totals (date, new runs, bytes). What it never keeps: an address, a user agent, a cookie, a name. A source
// (the rightmost X-Forwarded-For entry, the one the site's proxy adds) is held only as an HMAC under a random key that
// lives in memory and is replaced each UTC day, for the rate limits; no request is logged.
//
// Full, it refuses new runs and prunes nothing: pruning would delete runs nobody has fetched yet.
//
//   RUNLOG_DIR=/app/runs RUNLOG_PORT=8031 node server.mjs

import { createHmac, randomBytes } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";
import { createServer } from "node:http";
import { appendFile, mkdir, readFile, readdir, stat, statfs, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { RunLogAction, RunLogFooter, RunLogHeader, RunLogLine } from "../../packages/protocol/src/index.ts";
import { ID_PATTERN, RUNLOG_FORMAT, parseChunk } from "../../packages/protocol/src/index.ts";
import { MAX_BODY, isRunlogPath, makeRunlogStore, readBody } from "./handler.ts";

const MiB = 1 << 20;
const GiB = 1 << 30;

export type Limits = {
  /** One run's file, in bytes. */
  readonly maxRun: number;
  /** New runs a UTC day, from every source together. */
  readonly runsPerDay: number;
  /** Requests a minute from one source, and the burst it may spend at once. */
  readonly perMinute: number;
  readonly burst: number;
  /** New runs a UTC day from one source. */
  readonly sourceRunsPerDay: number;
  /** Every run's file together, in bytes: past it new runs are refused. */
  readonly maxBytes: number;
  /** Free space the volume keeps: below it every write is refused. */
  readonly freeFloor: number;
};

export const LIMITS: Limits = { maxRun: 2 * MiB, runsPerDay: 2000, perMinute: 30, burst: 60, sourceRunsPerDay: 50, maxBytes: 2 * GiB, freeFloor: 2 * GiB };

const ENV: Readonly<Record<keyof Limits, string>> = {
  maxRun: "RUNLOG_MAX_RUN",
  runsPerDay: "RUNLOG_RUNS_PER_DAY",
  perMinute: "RUNLOG_PER_MINUTE",
  burst: "RUNLOG_BURST",
  sourceRunsPerDay: "RUNLOG_SOURCE_RUNS",
  maxBytes: "RUNLOG_MAX_BYTES",
  freeFloor: "RUNLOG_FREE_FLOOR",
};

/** The limits with any the environment sets (whole numbers; anything else is an error at start). */
export function limitsFrom(env: NodeJS.ProcessEnv): Limits {
  const out: Record<string, number> = { ...LIMITS };
  for (const [k, name] of Object.entries(ENV)) {
    const v = env[name];
    if (v === undefined || v === "") continue;
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0) throw new Error(`${name} must be a whole number, not ${JSON.stringify(v)}`);
    out[k] = n;
  }
  return out as Limits;
}

/** A build the site serves, as the shelf's list names it. */
export type ServedBuild = { readonly id: string; readonly game?: string; readonly commit?: string; readonly date?: string; readonly contentHash?: string };

export type Deps = {
  readonly now: () => number;
  /** Free bytes on the volume holding `dir`. */
  readonly free: (dir: string) => Promise<number>;
  /** A fresh secret for the day's source hashes. */
  readonly secret: () => Buffer;
};

export const realDeps: Deps = {
  now: () => Date.now(),
  free: async (dir) => {
    const s = await statfs(dir);
    return s.bavail * s.bsize;
  },
  secret: () => randomBytes(32),
};

export type Answer = { readonly status: number; readonly body: { readonly ok: boolean; readonly appended?: number; readonly error?: string }; readonly retryAfter?: number };

/** What the service reads of one request: its method and path, its source as the proxy gave it, its body (null: over MAX_BODY). */
export type Request = { readonly method: string; readonly path: string; readonly forwardedFor: string | undefined; readonly body: string | null };

const no = (status: number, error: string, retryAfter?: number): Answer => ({ status, body: { ok: false, error }, ...(retryAfter === undefined ? {} : { retryAfter }) });

const dayOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
const toMidnight = (ms: number): number => Math.max(1, Math.ceil((Date.UTC(new Date(ms).getUTCFullYear(), new Date(ms).getUTCMonth(), new Date(ms).getUTCDate() + 1) - ms) / 1000));

/** The source a request came from: the rightmost X-Forwarded-For entry, which the site's proxy adds and a client cannot forge. */
export function sourceOf(forwardedFor: string | undefined): string {
  const parts = (forwardedFor ?? "").split(",").map((s) => s.trim()).filter((s) => s !== "");
  return parts[parts.length - 1] ?? "-";
}

/** The keys of a line as the protocol names them, each one: a key new to the protocol and missing here is a type error, since the service would refuse every run that holds it. */
const keysOf = <T>(all: Readonly<Record<keyof T, 1>>): readonly string[] => Object.keys(all);

/**
 * The keys a browser's header holds, by where they sit, and nothing else (the site check, 2026-12-08: a hand-made
 * header carrying `email`, `ip` and `userAgent` was stored as sent). Both clients' recorders write only these
 * (@yard/protocol RunRecorder, the shell's session/record.ts). Every other key holds a plain value (a string, a number,
 * true or false, null), never an object with keys of its own. `setup.profile` is the game's own: its keys are taken as
 * they come, its values only plain or lists of plain values.
 */
export const HEADER_KEYS: Readonly<Record<"head" | "build" | "setup" | "who" | "client", readonly string[]>> = {
  head: keysOf<Omit<RunLogHeader, "variant">>({ t: 1, format: 1, game: 1, build: 1, setup: 1, runId: 1, playerId: 1, startedAt: 1, who: 1, start: 1, source: 1, client: 1, free: 1 }),
  build: ["commit", "contentHash", "schema", "tuning"],
  setup: ["seed", "difficulty", "coldOpen", "tuning", "profile"],
  who: ["kind"],
  client: ["speed", "input", "width", "height", "dpr"],
};

/**
 * The keys a browser's action and footer lines hold (@yard/protocol RunLogAction, RunLogFooter), and nothing else (the
 * site2 check, 2026-12-08: an action or a footer carrying `email` was stored as sent). A footer's `summary` is the
 * game's own and is taken whole.
 */
export const LINE_KEYS: Readonly<Record<"act" | "end", readonly string[]>> = {
  act: keysOf<RunLogAction>({ t: 1, n: 1, key: 1, ms: 1, wait: 1, undo: 1, look: 1, hash: 1, back: 1 }),
  end: keysOf<RunLogFooter>({ t: 1, n: 1, hash: 1, endedAt: 1, summary: 1, undo: 1, look: 1, ms: 1, back: 1 }),
};

/** A value with no keys of its own: a string, a number, true or false, or null. */
const plain = (v: unknown): boolean => v === null || typeof v !== "object";

/** Where the header holds objects of its own; every other key holds a plain value. */
const NESTED: Readonly<Record<string, readonly string[]>> = { head: ["build", "setup", "who", "client"], setup: ["profile"] };

/** The first key of an object that its list does not name, or null. */
function unknownKey(v: unknown, keys: readonly string[]): string | null {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return null;
  return Object.keys(v).find((k) => !keys.includes(k)) ?? null;
}

/** Why a run's header is not a person's run as a browser sends it, or null when it is. */
export function notAPerson(h: RunLogHeader): string | null {
  if (h.who.kind !== "human") return "only a person's run is taken here";
  if (h.variant !== undefined) return "a run with the sim's overrides is not taken here";
  const s = h.setup as Readonly<Record<string, unknown>>;
  for (const k of ["deck", "hp", "gold", "relics", "flags"]) if (s[k] !== undefined) return "a run with the sim's overrides is not taken here";
  if (!ID_PATTERN.test(h.playerId)) return "playerId must be 8 to 64 letters, digits or dashes";
  if (h.client !== undefined && (typeof h.client !== "object" || h.client === null || Array.isArray(h.client))) return "the header's client is not an object";
  const parts: readonly (readonly [keyof typeof HEADER_KEYS, unknown])[] = [["head", h], ["build", h.build], ["setup", h.setup], ["who", h.who], ["client", h.client]];
  for (const [where, v] of parts) {
    const k = unknownKey(v, HEADER_KEYS[where]);
    if (k !== null) return `the header holds a key no browser sends (${where === "head" ? k : `${where}.${k}`})`;
    if (typeof v !== "object" || v === null) continue;
    const deep = Object.entries(v).find(([key, x]) => !plain(x) && !(NESTED[where] ?? []).includes(key));
    if (deep !== undefined) return `the header holds an object no browser sends (${where === "head" ? deep[0] : `${where}.${deep[0]}`})`;
  }
  const profile = (h.setup as Readonly<Record<string, unknown>>)["profile"];
  if (profile !== undefined && (plain(profile) || Array.isArray(profile) || Object.values(profile as object).some((x) => !plain(x) && !(Array.isArray(x) && x.every(plain)))))
    return "the header holds an object no browser sends (setup.profile)";
  return null;
}

/** Why an action or a footer line holds a key no browser sends, or null. */
export function notABrowsersLine(l: RunLogLine): string | null {
  if (l.t === "head") return null;
  const k = unknownKey(l, LINE_KEYS[l.t]);
  return k === null ? null : `${l.t === "act" ? `action ${l.n}` : "the footer"} holds a key no browser sends (${k})`;
}

type Bucket = { tokens: number; at: number };

/** The day's totals as today.json holds them: no source in them. */
type Today = { date: string; newRuns: number; bytes: number };

const IDLE_MS = 10 * 60_000;

export class Hosted {
  private readonly runs: string;
  private readonly store: (body: string) => Promise<{ readonly status: number; readonly body: Answer["body"] }>;
  /** Each run's file size, by run id: a run here is not new. */
  private readonly sizes = new Map<string, number>();
  private total = 0;
  private today: Today;
  private secret: Buffer;
  private readonly buckets = new Map<string, Bucket>();
  private readonly sourceRuns = new Map<string, number>();
  private readonly dir: string;
  private readonly limits: Limits;
  private readonly deps: Deps;

  private constructor(dir: string, limits: Limits, deps: Deps) {
    this.dir = dir;
    this.limits = limits;
    this.deps = deps;
    this.runs = join(dir, "runlogs");
    this.store = makeRunlogStore(this.runs);
    this.today = { date: dayOf(deps.now()), newRuns: 0, bytes: 0 };
    this.secret = deps.secret();
  }

  /** Opens the service on `dir`: the runs on disk summed, the day's totals read back. */
  static async open(dir: string, limits: Limits = LIMITS, deps: Deps = realDeps): Promise<Hosted> {
    const h = new Hosted(dir, limits, deps);
    await mkdir(h.runs, { recursive: true });
    for (const f of await readdir(h.runs)) {
      if (!f.endsWith(".jsonl")) continue;
      const size = (await stat(join(h.runs, f))).size;
      h.sizes.set(f.slice(0, -".jsonl".length), size);
      h.total += size;
    }
    try {
      const t = JSON.parse(await readFile(join(dir, "today.json"), "utf8")) as Today;
      if (t.date === h.today.date && Number.isInteger(t.newRuns) && Number.isInteger(t.bytes)) h.today = t;
    } catch {
      // No totals yet, or a file cut short: the day starts at zero.
    }
    return h;
  }

  /** The runs held and the bytes they take. */
  get held(): { readonly runs: number; readonly bytes: number } {
    return { runs: this.sizes.size, bytes: this.total };
  }

  /** Adds each build the site serves to builds.jsonl, once: id, content name, commit, date and content hash. */
  async noteBuilds(games: readonly ServedBuild[]): Promise<void> {
    const file = join(this.dir, "builds.jsonl");
    let held = "";
    try {
      held = await readFile(file, "utf8");
    } catch {
      // The first start.
    }
    const have = new Set(held.split("\n").filter((l) => l !== "").map((l) => {
      try {
        const b = JSON.parse(l) as { id: string; commit: string; contentHash: string };
        return `${b.id} ${b.commit} ${b.contentHash}`;
      } catch {
        return "";
      }
    }));
    const fresh = games
      .map((g) => ({ id: g.id, game: g.game ?? null, commit: g.commit ?? null, date: g.date ?? null, contentHash: g.contentHash ?? null }))
      .filter((b) => !have.has(`${b.id} ${b.commit} ${b.contentHash}`));
    if (fresh.length > 0) await appendFile(file, fresh.map((b) => `${JSON.stringify({ at: new Date(this.deps.now()).toISOString(), ...b })}\n`).join(""));
  }

  /** A new UTC day: a new secret, so yesterday's hashes match nothing, and fresh totals. */
  private roll(now: number): void {
    const date = dayOf(now);
    if (date === this.today.date) return;
    this.today = { date, newRuns: 0, bytes: 0 };
    this.secret = this.deps.secret();
    this.buckets.clear();
    this.sourceRuns.clear();
  }

  private keyOf(source: string): string {
    return createHmac("sha256", this.secret).update(source).digest("hex").slice(0, 32);
  }

  /** Spends one request of the source's bucket: false when it is empty. Idle buckets go. */
  private spend(key: string, now: number): boolean {
    for (const [k, b] of this.buckets) if (now - b.at > IDLE_MS) this.buckets.delete(k);
    const b = this.buckets.get(key) ?? { tokens: this.limits.burst, at: now };
    b.tokens = Math.min(this.limits.burst, b.tokens + ((now - b.at) * this.limits.perMinute) / 60_000);
    b.at = now;
    this.buckets.set(key, b);
    if (b.tokens < 1) return false;
    b.tokens -= 1;
    return true;
  }

  /** Answers one request. */
  async take(req: Request): Promise<Answer> {
    if (!isRunlogPath(req.path)) return no(404, "not found");
    if (req.method !== "POST") return no(405, "POST only");
    const now = this.deps.now();
    this.roll(now);
    const key = this.keyOf(sourceOf(req.forwardedFor));
    if (!this.spend(key, now)) return no(429, "too many requests from one place; try again in a minute", 60);
    if (req.body === null) return no(413, `a chunk is at most ${MAX_BODY} bytes`);
    const chunk = parseChunk(req.body);
    if (typeof chunk === "string") return no(400, chunk);
    for (const l of chunk.lines) {
      const why = l.t === "head" ? notAPerson(l) : notABrowsersLine(l);
      if (why !== null) return no(400, why);
    }
    if ((await this.deps.free(this.dir)) < this.limits.freeFloor) return no(507, "the run store is full");
    const held = this.sizes.get(chunk.runId);
    const fresh = held === undefined;
    if (fresh) {
      if (!chunk.lines.some((l) => l.t === "head")) return no(409, "a new run's first chunk must hold its header");
      if (this.total >= this.limits.maxBytes) return no(507, "the run store is full");
      if (this.today.newRuns >= this.limits.runsPerDay) return no(429, "no more new runs today", toMidnight(now));
      if ((this.sourceRuns.get(key) ?? 0) >= this.limits.sourceRunsPerDay) return no(429, "no more new runs from one place today", toMidnight(now));
    }
    if ((held ?? 0) + Buffer.byteLength(req.body, "utf8") > this.limits.maxRun) return no(413, `a run is at most ${this.limits.maxRun} bytes`);
    // Held from here, so a chunk racing this one is not a second new run.
    if (fresh) this.sizes.set(chunk.runId, 0);
    const r = await this.store(req.body);
    const size = await stat(join(this.runs, `${chunk.runId}.jsonl`)).then((s) => s.size, () => null);
    if (size === null) {
      if (fresh) this.sizes.delete(chunk.runId);
      return r;
    }
    const grew = size - (held ?? 0);
    this.sizes.set(chunk.runId, size);
    this.total += grew;
    if (fresh) {
      this.today.newRuns++;
      this.sourceRuns.set(key, (this.sourceRuns.get(key) ?? 0) + 1);
    }
    this.today.bytes += grew;
    if (grew !== 0 || fresh) await writeFile(join(this.dir, "today.json"), `${JSON.stringify(this.today)}\n`).catch(() => undefined);
    return r;
  }
}

/**
 * Notes the builds the shelf's list at `file` names, each time it changed since the last call. A game's earlier builds
 * (`was`) are the site's too: a page opened before a publish goes on, and its runs name the build it came from.
 */
export function buildsNoter(h: Hosted, file: string): () => Promise<void> {
  let seen = "";
  let told = "";
  return async () => {
    try {
      const s = await stat(file);
      const at = `${s.ino} ${s.mtimeMs} ${s.size}`;
      if (at === seen) return;
      seen = at;
      const { games } = JSON.parse(await readFile(file, "utf8")) as { games: readonly (ServedBuild & { readonly was?: readonly ServedBuild[] })[] };
      await h.noteBuilds(games.flatMap((g) => [g, ...(g.was ?? [])]));
    } catch (e) {
      const why = e instanceof Error ? e.message : String(e);
      if (why !== told) console.error(`runlog: could not read the games' list ${file}: ${why}`);
      told = why;
    }
  };
}

/** The node:http side: the body read up to MAX_BODY (the rest drained), the answer written. Nothing is logged. */
export function hostedHandler(h: Hosted, note: () => Promise<void> = async () => undefined): (req: IncomingMessage, res: ServerResponse) => void {
  return (req, res) => {
    void (async () => {
      const path = new URL(req.url ?? "/", "http://x").pathname;
      const body = req.method === "POST" && isRunlogPath(path) ? await readBody(req, MAX_BODY) : (req.resume(), "");
      await note();
      const xff = req.headers["x-forwarded-for"];
      const a = await h.take({ method: req.method ?? "GET", path, forwardedFor: Array.isArray(xff) ? xff.join(",") : xff, body });
      res.writeHead(a.status, { "content-type": "application/json", ...(a.status === 405 ? { allow: "POST" } : {}), ...(a.retryAfter === undefined ? {} : { "retry-after": String(a.retryAfter) }) });
      res.end(JSON.stringify(a.body));
    })().catch(() => {
      if (!res.headersSent) res.writeHead(500, { "content-type": "application/json" }).end('{"ok":false,"error":"the run store failed"}');
    });
  };
}

/** The service as the site's container runs it. */
export async function startHosted(env: NodeJS.ProcessEnv = process.env): Promise<{ readonly port: number; close(): Promise<void> }> {
  const dir = env["RUNLOG_DIR"] ?? "/app/runs";
  const h = await Hosted.open(dir, limitsFrom(env));
  const games = env["RUNLOG_GAMES"];
  const note = games === undefined || games === "" ? undefined : buildsNoter(h, games);
  await note?.();
  const server = createServer(hostedHandler(h, note));
  const port = Number(env["RUNLOG_PORT"] ?? 8031);
  await new Promise<void>((done) => server.listen(port, env["RUNLOG_HOST"] ?? "0.0.0.0", done));
  const a = server.address();
  const bound = typeof a === "object" && a !== null ? a.port : port;
  console.log(`runlog service: format ${RUNLOG_FORMAT}, ${h.held.runs} runs (${h.held.bytes} bytes) in ${dir}, port ${bound}`);
  return { port: bound, close: () => new Promise((d) => server.close(() => d())) };
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) await startHosted();
