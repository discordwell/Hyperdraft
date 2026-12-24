// One act of a whole run, for `node loops/whole.ts --from-act N`: the run is played up to the act by the headless copy alone,
// with the whole run's own player and seed, and the page takes it up there by CONTINUE. What the page is given is the save
// the shell itself writes of such a run (session/session.ts, over a store in memory), so its title, its way back and its
// profile are those a player has who comes back to it.
//
// A run's keys are kept in a file, for the player's choices cost minutes and the rules' own steps seconds: a second play of
// the same act begins at once. They are taken by the rules again each time, and where the rules have changed since and
// refuse one, the player goes on from there.

import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ActionKey, Difficulty, Engine, GameShape, StateOf } from "../packages/shell/src/engine.ts";
import type { EnginePlayer } from "./player.ts";

/** `start`: a state it begins in, laid by hand, in place of a new run's (an ending no player of ours comes to by himself). */
export type Setup = { readonly seed: number; readonly difficulty: Difficulty; readonly start?: StateOf<GameShape> };

/** A run as far as it was played: its keys, and what the rules say of them. */
export type Walk = Setup & {
  readonly keys: readonly ActionKey[];
  /** How many keys were taken before each act began, by the act (1: none). */
  readonly acts: Readonly<Record<number, number>>;
  /** The last act it came to. */
  readonly act: number;
  readonly result: "won" | "lost" | null;
};

type Run = { state: StateOf<GameShape>; keys: ActionKey[]; acts: Record<number, number>; act: number; result: "won" | "lost" | null };

const startOf = (e: Engine<GameShape>, o: Setup): StateOf<GameShape> => o.start ?? e.newRun({ seed: o.seed, difficulty: o.difficulty, variant: null }, e.profiles.fresh);

const begun = (e: Engine<GameShape>, player: EnginePlayer<GameShape>, o: Setup): Run => {
  const state = startOf(e, o);
  const act = player.packState(state).run.act as number;
  return { state, keys: [], acts: { [act]: 0 }, act, result: null };
};

/** One key taken by the rules; false where they refuse it. */
function took(e: Engine<GameShape>, player: EnginePlayer<GameShape>, r: Run, key: ActionKey): boolean {
  const s = e.step(r.state, key);
  if (!s.ok) return false;
  r.state = s.state;
  r.keys.push(key);
  r.result = e.ended(s.log);
  const act = player.packState(r.state).run.act as number;
  if (act > r.act) r.acts[(r.act = act)] = r.keys.length;
  return true;
}

/** How often a run that is being played is told of, in keys: a machine with much to do makes few in minutes, and one cut off goes on from the last told. */
const FAR = 5;

/** Whether a run is through an act: in a later one, or won. */
export const through = (w: Pick<Walk, "act" | "result">, act: number): boolean => w.act > act || w.result === "won";

/**
 * The run of a seed, played by the player until it is through act `until` or over, or `cap` keys long; `had`: keys of it that
 * are known already. `prefer`: the beginnings of keys that are taken whenever they are offered, whatever the player would do.
 * `far` hears of the run as it goes, every so many keys.
 */
export function walk(e: Engine<GameShape>, player: EnginePlayer<GameShape>, o: Setup, until: number, more: { readonly had?: readonly ActionKey[]; readonly prefer?: readonly string[]; readonly cap?: number; readonly far?: (w: Walk) => void } = {}): Walk {
  const r = begun(e, player, o);
  for (const key of more.had ?? []) if (r.result !== null || !took(e, player, r, key)) break;
  const cap = more.cap ?? 3000;
  const now = (): Walk => ({ ...o, keys: [...r.keys], acts: { ...r.acts }, act: r.act, result: r.result });
  let told = r.keys.length;
  while (r.result === null && !through(r, until) && r.keys.length < cap) {
    const rather = more.prefer === undefined ? undefined : e.legal(e.observe(r.state)).find((l) => more.prefer!.some((p) => l.key.startsWith(p)))?.key;
    for (const key of rather === undefined ? player.next(r.state) : [rather]) {
      if (!took(e, player, r, key)) throw new Error(`the engine refused ${key} at action ${r.keys.length + 1}, which the player chose`);
      if (r.result !== null) break;
      // A key that is rather taken may be offered in the middle of a turn.
      if (more.prefer !== undefined && e.legal(e.observe(r.state)).some((l) => more.prefer!.some((p) => l.key.startsWith(p)))) break;
    }
    if (r.keys.length >= told + FAR) more.far?.(now()), (told = r.keys.length);
  }
  return now();
}

/** The state a run stands in after its first `n` keys. */
export function stateAfter(e: Engine<GameShape>, w: Walk, n: number): StateOf<GameShape> {
  let s = startOf(e, w);
  for (const key of w.keys.slice(0, n)) {
    const r = e.step(s, key);
    if (!r.ok) throw new Error(`the engine refused ${key}: ${r.reason}`);
    s = r.state;
  }
  return s;
}

/** The shell's own session of a run: it takes and takes back what the page's does, in Node. */
export type KeptSession = {
  save(): void;
  act(key: string): { readonly ok: boolean; readonly reason?: string };
  undo(): boolean;
  redo(): unknown;
  undoDepth(): number;
  obs(): unknown;
  whole(): { readonly at: number };
};

/** The shell's session of that run after its first `n` keys, and the save it wrote then. */
export async function sessionAfter(client: unknown, w: Walk, n: number): Promise<{ readonly session: KeptSession; readonly save: { readonly key: string; readonly slot: string } }> {
  // The shell's session and what words it writes into a save are typed against its pages, whose types this project has not.
  const load = async <T>(path: string): Promise<T> => (await import(join(import.meta.dirname, "../packages/shell/src", path))) as T;
  type SessionOf = { new (game: unknown, state: unknown, init: unknown): KeptSession; newRun(game: unknown, setup: unknown, init: unknown): KeptSession };
  type Of = (game: unknown, obs: unknown) => string | null;
  const [{ Session }, { memoryStore }, { standsAt }, { placeOf }] = await Promise.all([
    load<{ readonly Session: SessionOf }>("session/session.ts"),
    load<{ memoryStore(): { readonly data: Map<string, string> } }>("session/save.ts"),
    load<{ readonly standsAt: Of }>("app/stands.ts"),
    load<{ readonly placeOf: Of }>("session/stood.ts"),
  ]);
  const { engine } = client as { readonly engine: Engine<GameShape> };
  const store = memoryStore();
  const init = { mode: "run", store, profile: engine.profiles.fresh, at: (obs: unknown) => standsAt(client, obs), place: (obs: unknown) => placeOf(client, obs) };
  const s = w.start === undefined ? Session.newRun(client, { seed: w.seed, difficulty: w.difficulty, variant: null }, init) : new Session(client, w.start, { ...init, run: { difficulty: w.difficulty, fought: false } });
  if (w.start !== undefined) s.save();
  for (const key of w.keys.slice(0, n)) {
    const r = s.act(key);
    if (!r.ok) throw new Error(`the shell's session refused ${key}: ${r.reason}`);
  }
  const [slot, another] = [...store.data];
  if (slot === undefined || another !== undefined) throw new Error(`the shell's session wrote ${store.data.size} things, not one save`);
  return { session: s, save: { key: slot[0], slot: slot[1] } };
}

/** The save the shell writes of that run after its first `n` keys: its key in the browser's store, and what lies there. */
export const saveAfter = async (client: unknown, w: Walk, n: number): Promise<{ readonly key: string; readonly slot: string }> => (await sessionAfter(client, w, n)).save;

// ---------------------------------------------------------------------------
// Kept runs, under the game's cache (not in git): a file a run, its keys.

const fileOf = (dir: string, o: Setup, prefer: readonly string[]): string => join(dir, `${o.difficulty}-${o.seed}${prefer.length === 0 ? "" : `-${prefer.join("-").replace(/[^a-z0-9]+/gi, "_")}`}.json`);

/** `walk`, begun from what is kept of that run in `dir`, and kept there. */
export function keptWalk(dir: string, e: Engine<GameShape>, player: EnginePlayer<GameShape>, o: Setup, until: number, prefer: readonly string[] = []): Walk {
  const file = fileOf(dir, o, prefer);
  const had = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Walk).keys : [];
  mkdirSync(dir, { recursive: true });
  // As it goes, so that one cut off is gone on with.
  const keep = ({ start: _, ...w }: Walk): void => writeFileSync(file, `${JSON.stringify(w)}\n`);
  const w = walk(e, player, o, until, { had, ...(prefer.length === 0 ? {} : { prefer }), far: keep });
  if (w.keys.length !== had.length || w.keys.some((k, i) => k !== had[i])) keep(w);
  return w;
}

/** A file that takes a line at a time, each with the clock's time: a run that is cut still says how far it was. */
export function lineLog(file: string): (line: string) => void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, "");
  return (line) => appendFileSync(file, `${new Date().toISOString().slice(11, 19)} ${line}\n`);
}
