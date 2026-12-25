// Who speaks when more than one does at once: three who wake together, or a step's line and the line of the beat it
// opens. Each has the picture to himself for as long as his line takes to read, in the order they spoke, while play goes
// on under them; the last stays until your next action, as a line said alone does (rule 175). A line that has not had
// its turn yet is still said after that action. The log has them all.

import type { StageView } from "@yard/core";
import { SPEAKS_FROM } from "../assets/cast.ts";
import type { Snapshot } from "../shared/app/store.ts";
import { stageOf } from "../shared/app/stage.ts";

export type Said = NonNullable<StageView["line"]>;

/** The line in the picture, until when it is still being read, whether it shares the moment with others, who waits, and the lines last heard of. */
export type Talk = { readonly on: Said | null; readonly until: number; readonly shared: boolean; readonly waiting: readonly Said[]; readonly heard: readonly string[] };

export const SILENCE: Talk = { on: null, until: 0, shared: false, waiting: [], heard: [] };

/** How long a line takes to read, in ms. */
export const readingTime = (says: string): number => 1200 + 50 * says.length;

const keyOf = (l: Said): string => `${JSON.stringify(l.who)} ${l.says}`;

/** The talk at `now`, with `said` the lines since your last action, oldest first. The same object where nothing changes. */
export function talk(was: Talk, said: readonly Said[], now: number): Talk {
  const keys = said.map(keyOf);
  const more = was.heard.length <= keys.length && was.heard.every((k, i) => k === keys[i]);
  if (more && was.heard.length === keys.length && !turns(was, now)) return was;
  const waiting = [...was.waiting, ...(more ? said.slice(was.heard.length) : said)];
  const reading = now < was.until;
  // Whether you have acted since it was said: a line alone goes with that, one of several has its time first.
  const past = was.on !== null && !keys.includes(keyOf(was.on));
  if (was.on !== null && (waiting.length > 0 ? reading && (was.shared || !past) : !past || (was.shared && reading))) return { ...was, shared: was.shared || waiting.length > 0, waiting, heard: keys };
  const [on, ...rest] = waiting;
  return on === undefined ? { ...SILENCE, heard: keys } : { on, until: now + readingTime(on.says), shared: rest.length > 0 || was.waiting.length > 0, waiting: rest, heard: keys };
}

/** The talk while nobody may speak: who had not had his time yet has it afterwards, before those who have come since. */
export function hushed(was: Talk, said: readonly Said[], now: number): Talk {
  const keys = said.map(keyOf);
  const more = was.heard.length <= keys.length && was.heard.every((k, i) => k === keys[i]);
  const cut = was.on !== null && was.shared && now < was.until ? [was.on] : [];
  return { ...SILENCE, waiting: [...cut, ...was.waiting, ...(more ? said.slice(was.heard.length) : said)], heard: keys };
}

/** `said` while somebody else has the picture for as long as he likes: each comes once he is done. */
export const waits = (said: readonly Said[]): Talk => ({ ...SILENCE, waiting: said, heard: said.map(keyOf) });

/** Whether the line in the picture has had its time and another waits for it, or it has nothing left to wait for; or nobody has it, and somebody waits. */
const turns = (t: Talk, now: number): boolean => (t.on === null ? t.waiting.length > 0 : t.shared && now >= t.until && (t.waiting.length > 0 || !t.heard.includes(keyOf(t.on))));

/** How long until the picture is somebody else's, in ms, or null while nobody waits for it. */
export const turnsIn = (t: Talk, now: number): number | null => (t.on !== null && t.shared && (t.waiting.length > 0 || !t.heard.includes(keyOf(t.on))) ? Math.max(0, t.until - now) : null);

/**
 * The page with whoever has the picture for `line` in the place the room has for him (cast.ts `SPEAKS_FROM`), where he
 * stands nowhere in it himself: whoever is sworn is seen in the witness stand for as long as his oath is up.
 */
export function onTheStand(snap: Snapshot, line: Said | null): Snapshot {
  const stage = snap.stage ?? stageOf(snap.obs);
  const at = snap.obs?.screen.view === "encounter" ? SPEAKS_FROM[snap.obs.screen.case.id] : undefined;
  if (at === undefined || stage === null || line?.who.by !== "person") return snap;
  const who = line.who.person;
  return stage.people.some((p) => p.who === who) ? snap : { ...snap, stage: { ...stage, people: [...stage.people, { who, name: line.name, at }] } };
}
