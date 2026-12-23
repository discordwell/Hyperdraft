// A game's forks file (`games/<id>/bible/forks.json`): what the game's maker left open, each fork with the measure that
// settles it, and the command that plays its arms (`players/forks.ts`).

export type Fork = { readonly id: string; readonly measure: string; readonly direction: string };

const ID = /^[a-z0-9][a-z0-9-]*$/;
const CHUNK_ID = /^[A-Za-z0-9][A-Za-z0-9-]{0,63}$/;

/** The forks file read at the boundary: each fork named, with its measure and direction; and the job that measures them. */
export function forksJob(raw: unknown, shown: string): { readonly forks: readonly Fork[]; readonly job: Record<string, unknown> } {
  const bad = (why: string): never => {
    throw new Error(`${shown}: ${why}`);
  };
  const o = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : bad("is not an object");
  const list = Array.isArray(o["forks"]) && o["forks"].length > 0 ? (o["forks"] as unknown[]) : bad("'forks' lists the open forks, at least one");
  const forks = list.map((f, i): Fork => {
    const x = (typeof f === "object" && f !== null ? f : {}) as Record<string, unknown>;
    const id = typeof x["id"] === "string" && ID.test(x["id"]) ? x["id"] : bad(`fork ${i + 1}: 'id' is lower-case words and dashes`);
    const text = (k: string) => (typeof x[k] === "string" && (x[k] as string).trim() !== "" ? (x[k] as string) : bad(`fork ${id}: '${k}' is written before anything is measured`));
    return { id, measure: text("measure"), direction: text("direction") };
  });
  const job = typeof o["job"] === "object" && o["job"] !== null ? (o["job"] as Record<string, unknown>) : bad("'job' says how the forks are measured");
  return { forks, job };
}

/** One command of the job: an arm on a range of seeds. */
export type ForksChunk = { readonly id: string; readonly from?: number; readonly to?: number; readonly cmd?: readonly string[] };

export type ForksSpec = {
  readonly arms: number;
  readonly seeds: number;
  readonly chunks: readonly ForksChunk[];
  /** The command every chunk runs unless it names its own. */
  readonly cmd?: readonly string[];
  /** Thread-seconds a chunk costs, as estimated before any chunk ran. */
  readonly chunkThreadSeconds: number;
};

/** The job of a forks file, read at the boundary. */
export function parseSpec(raw: unknown, where: string): ForksSpec {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const fail = (why: string): never => {
    throw new Error(`${where}: ${why}`);
  };
  const num = (k: string, min: number): number => (typeof o[k] === "number" && (o[k] as number) >= min ? (o[k] as number) : fail(`'${k}' must be a number of at least ${min}`));
  const argv = (v: unknown, k: string): readonly string[] => (Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string") ? (v as string[]) : fail(`'${k}' must be a command: a list of strings`));
  if (!Array.isArray(o["chunks"]) || o["chunks"].length === 0) fail("'chunks' lists at least one chunk");
  const cmd = o["cmd"] === undefined ? undefined : argv(o["cmd"], "cmd");
  const seen = new Set<string>();
  const chunks = (o["chunks"] as unknown[]).map((c, i): ForksChunk => {
    const x = (typeof c === "object" && c !== null ? c : {}) as Record<string, unknown>;
    const id = typeof x["id"] === "string" && CHUNK_ID.test(x["id"]) ? x["id"] : fail(`chunk ${i + 1}: 'id' is letters, digits and dashes`);
    if (seen.has(id)) fail(`chunk '${id}' is listed twice`);
    seen.add(id);
    const own = x["cmd"] === undefined ? undefined : argv(x["cmd"], `chunk ${id}'s cmd`);
    if (own === undefined && cmd === undefined) fail(`chunk '${id}' has no command and the job names none`);
    return { id, ...(typeof x["from"] === "number" ? { from: x["from"] } : {}), ...(typeof x["to"] === "number" ? { to: x["to"] } : {}), ...(own ? { cmd: own } : {}) };
  });
  return { arms: num("arms", 1), seeds: num("seeds", 1), chunks, ...(cmd ? { cmd } : {}), chunkThreadSeconds: num("chunkThreadSeconds", 0) };
}
