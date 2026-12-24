// POST /runlog (BRIEF 5.13): the one handler the local play server, the client's dev server and a hosted site mount to
// take what the client's recorder sends. A body is one chunk of one run's log (@yard/protocol RunLogChunk); its lines
// are appended to `<dir>/<runId>.jsonl`, each line the file does not hold yet (by its identity: the header, action n,
// the footer), so the file stays append-only and a chunk sent twice (a retry, a beacon racing a POST) changes nothing.
// Appends to one run go one at a time. No personal data reaches it: the client sends gameplay and two random ids.
//
// A footer closes its run: nothing past it is taken (`pastTheEnd`). A chunk that would put an action numbered past the
// footer's count, or a footer that counts fewer actions than the run holds, is refused whole (409) and nothing of it is
// appended (the site check, 2026-12-08: lines after a footer were appended, and the reader then read the run as still
// in play). The run's own actions up to the footer's count may still arrive after it: beacons sent together can land
// out of order, and refusing them would cut a whole run at a hole. One thing opens a run again: its player went back into
// it (UNDO on the page of a lost run), and the action right after the footer's count says to where (RunLogAction.back).
// Its lines then follow like any others, a second footer too; the first stays in the file, and the reader takes the last.

import type { IncomingMessage, ServerResponse } from "node:http";
import { appendFile, mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { RunLogLine } from "../../packages/protocol/src/index.ts";
import { linesToAppend, parseChunk, parseLine } from "../../packages/protocol/src/index.ts";

/** A body over this is refused (413): a chunk is a case's actions, a few kilobytes. */
export const MAX_BODY = 1 << 20;

/** Whether a request is for the handler: a path ending in /runlog, under any subpath the site serves the game at. */
export function isRunlogPath(pathname: string): boolean {
  return pathname === "/runlog" || pathname.endsWith("/runlog");
}

/**
 * The body, or null past `max`. Past it the rest is read and thrown away, not cut off: a request destroyed mid-body
 * reached the client as a reset connection instead of the 413, which it read as offline and sent again for ever (ux
 * look, 2026-12-06, defect 9).
 */
export function readBody(req: IncomingMessage, max: number): Promise<string | null> {
  return new Promise((done, fail) => {
    const parts: Buffer[] = [];
    let size = 0;
    req.on("data", (b: Buffer) => {
      size += b.length;
      if (size <= max) parts.push(b);
      else parts.length = 0;
    });
    req.on("end", () => done(size > max ? null : Buffer.concat(parts).toString("utf8")));
    req.on("error", fail);
  });
}

/**
 * The lines a run's file holds, and whether it ends mid-line: a write cut short (a crash, a full disk) leaves a torn
 * line, which is skipped here and by the reader (protocol readRunLog).
 */
async function heldLines(file: string): Promise<{ readonly lines: RunLogLine[]; readonly torn: boolean }> {
  let text: string;
  try {
    text = await readFile(file, "utf8");
  } catch {
    return { lines: [], torn: false };
  }
  const out: RunLogLine[] = [];
  for (const raw of text.split("\n")) {
    if (raw.trim() === "") continue;
    try {
      const l = parseLine(JSON.parse(raw));
      if (typeof l !== "string") out.push(l);
    } catch {
      // Skipped: a torn line.
    }
  }
  return { lines: out, torn: text.length > 0 && !text.endsWith("\n") };
}

export type RunlogResult = { readonly status: number; readonly body: { readonly ok: boolean; readonly appended?: number; readonly error?: string } };

/**
 * Why the lines `fresh` cannot join a run that holds `held`, or null: an action is numbered past one of the run's ends, and
 * the action right after that end does not say the run was gone back into (RunLogAction.back).
 */
export function pastTheEnd(held: readonly RunLogLine[], fresh: readonly RunLogLine[]): string | null {
  const lines = [...held, ...fresh];
  const last = Math.max(0, ...lines.map((l) => (l.t === "act" ? l.n : 0)));
  const end = lines.find((e) => e.t === "end" && last > e.n && !lines.some((a) => a.t === "act" && a.n === e.n + 1 && a.back !== undefined));
  return end?.t === "end" ? `the run ended at action ${end.n}: nothing is taken past its footer (action ${last}) unless the run was gone back into` : null;
}

/** Takes one chunk's body for the folder `dir`: what to answer. Exported for a host that is not node:http. */
export function makeRunlogStore(dir: string): (body: string) => Promise<RunlogResult> {
  const queues = new Map<string, Promise<unknown>>();
  return async (body) => {
    const chunk = parseChunk(body);
    if (typeof chunk === "string") return { status: 400, body: { ok: false, error: chunk } };
    const file = join(dir, `${chunk.runId}.jsonl`);
    const prev = queues.get(chunk.runId) ?? Promise.resolve();
    const next = prev.then(async (): Promise<number | string> => {
      await mkdir(dir, { recursive: true });
      const held = await heldLines(file);
      const fresh = linesToAppend(held.lines, chunk.lines);
      const past = pastTheEnd(held.lines, fresh);
      if (past !== null) return past;
      // After a torn line the next line starts on a line of its own: appended straight on, it was glued to the
      // fragment and lost with it (ux look, 2026-12-06, defect 4). The torn line's own action, never answered, is sent
      // again by the client and appended whole, since the fragment does not count as held.
      if (fresh.length > 0) await appendFile(file, (held.torn ? "\n" : "") + fresh.map((l) => `${JSON.stringify(l)}\n`).join(""));
      return fresh.length;
    });
    queues.set(
      chunk.runId,
      next.catch(() => undefined),
    );
    try {
      const appended = await next;
      if (typeof appended === "string") return { status: 409, body: { ok: false, error: appended } };
      return { status: 200, body: { ok: true, appended } };
    } catch (e) {
      return { status: 500, body: { ok: false, error: e instanceof Error ? e.message : String(e) } };
    } finally {
      if (queues.get(chunk.runId) === next) queues.delete(chunk.runId);
    }
  };
}

/**
 * The node:http handler: answers a request for /runlog and returns true, or returns false and leaves the request to
 * the caller (a static server, vite's dev server). POST only; any content type (sendBeacon sends text/plain).
 */
export function runlogHandler(dir: string): (req: IncomingMessage, res: ServerResponse) => Promise<boolean> {
  const store = makeRunlogStore(dir);
  return async (req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    if (!isRunlogPath(url.pathname)) return false;
    if (req.method !== "POST") {
      res.writeHead(405, { allow: "POST" }).end();
      return true;
    }
    const body = await readBody(req, MAX_BODY);
    if (body === null) {
      res.writeHead(413, { "content-type": "application/json" }).end(JSON.stringify({ ok: false, error: `a chunk is at most ${MAX_BODY} bytes` }));
      return true;
    }
    const r = await store(body);
    res.writeHead(r.status, { "content-type": "application/json" }).end(JSON.stringify(r.body));
    return true;
  };
}
