// The runs a player keeps in this browser (the owner, 2026-12-24: "we should store run histories locally but only on
// demand"). A run lies here because he pressed "Keep this run" on its ending (Keep.tsx), or because a build before that
// button put it here by itself; nothing else fills the shelf, and nothing but his own Delete takes a run off it. What lies
// here never leaves the browser but as the file he saves (file.ts).
//
// Under the game's own keys: `yard.<ns>.runs`, the index, oldest first; `yard.<ns>.run.<id>`, a run's log, its lines as
// JSONL (@yard/protocol `readRunLog`); `yard.<ns>.kept.<id>`, its story as it was told while it was played (tale.ts).
// Every game of the site shares one store of about 5 MB. Measured 2026-12-24: a run of 280 to 490 steps takes 14,000 to
// 24,000 characters and its story 42,000 to 55,000, its save up to 205,000. So a run is kept only while the save of the next one still fits beside it
// (`SAVE_ROOM`), and one that finds no room is not kept: no other run goes for it.

import type { RunLogLine } from "@yard/protocol";
import type { PastRun } from "../session/past.ts";
import type { RecordLine } from "../session/record.ts";
import type { KeyValueStore } from "../session/save.ts";
import type { Namespace } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { KeptStory } from "./story.ts";
import { storyOf } from "./story.ts";

/** Characters that stay free for the save of the run that is played next. */
export const SAVE_ROOM = 300_000;

/** Whether so much is free now, tried under the key `at`. */
export function roomFor(storage: KeyValueStore, at: string): boolean {
  try {
    storage.setItem(at, " ".repeat(SAVE_ROOM));
    return true;
  } catch {
    return false;
  } finally {
    try {
      storage.removeItem(at);
    } catch {
      // A store that is shut holds nothing.
    }
  }
}

/** The name of the drawer that is a kept run's page (app/App.tsx `DrawerLayer`), and the run a drawer's name says, or null. */
export const keptDrawer = (runId: string): `kept:${string}` => `kept:${runId}`;
export const keptIn = (drawer: string): string | null => (drawer.startsWith("kept:") ? drawer.slice("kept:".length) : null);

/** A kept run, as its header and footer tell it. */
export type KeptRun = {
  readonly runId: string;
  readonly startedAt: string | null;
  readonly endedAt: string | null;
  readonly result: "won" | "lost" | "abandoned" | "unfinished";
  readonly difficulty: string;
  readonly actions: number;
  /** The tuning it was played under, where it names one: how much harder than Hard it was (session/harder.ts). */
  readonly tuning?: string;
};

/** How far apart, in ms, the two clocks may stand that a run's mark and its log were dated by, of a run from before a mark named its run. */
const SAME_MS = 5000;
/** The run he kept that a mark of his last runs stands for, or null. */
export function keptOf(run: PastRun, kept: readonly KeptRun[]): KeptRun | null {
  const of = run.run === undefined ? kept.find((k) => run.at !== null && k.endedAt !== null && k.difficulty === run.difficulty && k.result === (run.won ? "won" : "lost") && Math.abs(Date.parse(k.endedAt) - Date.parse(run.at)) < SAME_MS) : kept.find((k) => k.runId === run.run);
  return of ?? null;
}

/** A line of a run to be kept: as the shell's own record writes it, or as @yard/protocol's recorder does for a client of a game's own. */
export type KeptLine = RecordLine | RunLogLine;

/** What became of a run to be kept: `full`, the store has no room for it; `shut`, this browser stores nothing for the page. */
export type Keeping = "kept" | "full" | "shut";

/** A run's lines as the text they are stored and saved as. */
export const textOfRun = (lines: readonly KeptLine[]): string => lines.map((l) => JSON.stringify(l)).join("\n") + "\n";

/** What the index says of a run by its lines; null for lines that begin with no header. */
export function keptRunOf(lines: readonly KeptLine[]): KeptRun | null {
  const head = lines[0], end = lines.at(-1);
  if (head?.t !== "head") return null;
  return {
    runId: head.runId,
    startedAt: head.startedAt,
    endedAt: end?.t === "end" ? end.endedAt : null,
    result: end?.t === "end" ? end.summary.result : "unfinished",
    difficulty: head.setup.difficulty,
    actions: lines.filter((l) => l.t === "act").length,
    ...(head.setup.tuning == null ? {} : { tuning: head.setup.tuning }),
  };
}

const RESULTS: readonly KeptRun["result"][] = ["won", "lost", "abandoned", "unfinished"];
const textIn = (x: unknown): string | null => (typeof x === "string" ? x : null);

function indexOf(raw: string | null): readonly KeptRun[] {
  if (raw === null) return [];
  let v: unknown;
  try {
    v = JSON.parse(raw);
  } catch {
    return [];
  }
  return !Array.isArray(v)
    ? []
    : v.flatMap((x: Readonly<Record<string, unknown>> | null) =>
        typeof x?.["runId"] !== "string"
          ? []
          : [{ runId: x["runId"], startedAt: textIn(x["startedAt"]), endedAt: textIn(x["endedAt"]), result: RESULTS.find((r) => r === x["result"]) ?? "unfinished", difficulty: textIn(x["difficulty"]) ?? "", actions: typeof x["actions"] === "number" ? x["actions"] : 0, ...(typeof x["tuning"] === "string" ? { tuning: x["tuning"] } : {}) }],
      );
}

export class Shelf {
  private readonly storage: KeyValueStore | null;
  private readonly keys: { readonly runs: string; readonly run: string; readonly story: string; readonly room: string };
  private read: { readonly raw: string | null; readonly runs: readonly KeptRun[] } = { raw: null, runs: [] };
  private readonly told = new Set<() => void>();

  constructor(ns: Namespace, storage: KeyValueStore | null) {
    this.storage = storage;
    this.keys = { runs: storageKey(ns, KEY.runs), run: storageKey(ns, KEY.run), story: storageKey(ns, KEY.kept), room: storageKey(ns, KEY.room) };
  }

  private get(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private drop(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      // A store that is shut holds nothing.
    }
  }

  /** The runs kept, oldest first: as they are stored now, another tab's among them, and the same array until they change. */
  readonly runs = (): readonly KeptRun[] => {
    const raw = this.get(this.keys.runs);
    if (raw !== this.read.raw) this.read = { raw, runs: indexOf(raw) };
    return this.read.runs;
  };

  readonly subscribe = (told: () => void): (() => void) => {
    this.told.add(told);
    return () => this.told.delete(told);
  };

  private changed(): void {
    for (const t of [...this.told]) t();
  }

  /** Keeps a run whole, its `story` with it, in place of the same run kept at an earlier end of it. No later build can tell it again, so where the story finds no room the run is not kept either. */
  keep(lines: readonly KeptLine[], story: KeptStory | null = null): Keeping {
    const { storage, keys } = this, run = keptRunOf(lines);
    if (storage === null || run === null) return "shut";
    const parts = [keys.run + run.runId, keys.story + run.runId] as const, was = parts.map((key) => this.get(key));
    const others = this.runs().filter((r) => r.runId !== run.runId), same = this.runs().some((r) => r.runId === run.runId && r.endedAt === run.endedAt);
    try {
      // The story told at an earlier end of it is not this one's.
      if (story !== null || !same) storage.removeItem(parts[1]);
      storage.setItem(parts[0], textOfRun(lines));
      if (story !== null) storage.setItem(parts[1], JSON.stringify(story));
      if (!roomFor(storage, keys.room)) throw new Error("no room for the next save");
      storage.setItem(keys.runs, JSON.stringify([...others, run]));
    } catch {
      for (const key of parts) this.drop(key);
      // What lay here before has its room.
      parts.forEach((key, i) => was[i] != null && storage.setItem(key, was[i]!));
      return this.shut() ? "shut" : "full";
    }
    this.changed();
    return "kept";
  }

  /** Whether the store takes nothing at all, as a private window's may. */
  private shut(): boolean {
    try {
      this.storage!.setItem(this.keys.room, " ");
      this.storage!.removeItem(this.keys.room);
      return false;
    } catch {
      return true;
    }
  }

  /** A kept run's lines as they are stored, or null where the store had no room for them (a build before Keep still named the run). */
  text(runId: string): string | null {
    return this.get(this.keys.run + runId);
  }

  story(runId: string): KeptStory | null {
    return storyOf(this.get(this.keys.story + runId));
  }

  /** Lays a run's story beside its log. */
  tell(runId: string, story: KeptStory): void {
    if (!this.runs().some((r) => r.runId === runId)) return;
    try {
      this.storage?.setItem(this.keys.story + runId, JSON.stringify(story));
    } catch {
      return;
    }
    this.changed();
  }

  /** Takes a run off the shelf, for good. */
  remove(runId: string): void {
    try {
      this.storage?.setItem(this.keys.runs, JSON.stringify(this.runs().filter((r) => r.runId !== runId)));
    } catch {
      // A shorter index is refused by a store that is shut alone.
    }
    this.drop(this.keys.run + runId);
    this.drop(this.keys.story + runId);
    this.changed();
  }
}
