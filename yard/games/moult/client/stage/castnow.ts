// What the page is told by the stage while a step plays.
//
// `castNow`: what the cast before her has lost in the step that plays: the page's own number of it is the step's first until the step
// is over, and the plate under it counts down as each blow lands.

import { useEffect, useRef } from "react";
import { isFirst, signOfDeed } from "./deeds.ts";
import { STAND, type Meant } from "./meant.ts";

let lost = 0, place: "lies" | "stands" | "both" | null | undefined;
const heard = new Set<() => void>();

export const castNow = {
  get: (): number => lost,
  /** Which of the two are hers in the step that plays: the number of one that has left her is written nowhere. Undefined while none plays. */
  place: (): typeof place => place,
  subscribe: (f: () => void): (() => void) => {
    heard.add(f);
    return () => void heard.delete(f);
  },
  /** One blow's worth; null once the page says how it stands. */
  loses(n: number | null): void {
    const next = n === null ? 0 : lost + n;
    if (next === lost) return;
    lost = next;
    for (const f of heard) f();
  },
  is(now: typeof place): void {
    if (now === place) return;
    place = now;
    for (const f of heard) f();
  },
};

export type Speech = { readonly who: string; readonly words: string };
let speech: Speech | null = null, until = 0;
const hears = new Set<() => void>();
/** What somebody in the fight says aloud: up for three seconds, or until the next is said. */
export const spoken = {
  get: (): Speech | null => speech,
  subscribe: (f: () => void): (() => void) => {
    hears.add(f);
    return () => void hears.delete(f);
  },
  /** `clock`: the stage's own. */
  say(now: Speech | null, clock = 0): void {
    until = clock + 3000;
    if (now === speech) return;
    speech = now;
    for (const f of hears) f();
  },
  /** Once a frame. */
  heard(clock: number): void {
    if (speech !== null && clock > until) spoken.say(null);
  },
};

/** `words`: what it means, the first time it happens to this player. */
export type Deed = { readonly who: string; readonly sign: string; readonly n: number | null; readonly words: string | null; readonly until: number };
let deeds: readonly Deed[] = [], step = -1;
/** What has been told in the step that plays. */
const once = new Set<string>();
const sees = new Set<() => void>();
const DEED_MS = 1200, READ_MS = 2400;
/** What the beasts' rules have just done, each over its beast for a moment: the same thing once in a step, whoever does it, and one plate over each. */
export const did = {
  get: (): readonly Deed[] => deeds,
  subscribe: (f: () => void): (() => void) => {
    sees.add(f);
    return () => void sees.delete(f);
  },
  put(now: readonly Deed[]): void {
    if (now.length === deeds.length && now.every((d, i) => d === deeds[i])) return;
    deeds = now;
    for (const f of sees) f();
  },
  /** `replay`: the step that plays. `clock`: the stage's own. */
  tell(who: string, ev: string, n: number | undefined, words: string, replay: number, clock: number): void {
    if (replay !== step) once.clear();
    step = replay;
    if (once.has(ev)) return;
    once.add(ev);
    const first = isFirst(ev);
    did.put([...deeds.filter((d) => d.who !== who), { who, ...signOfDeed(ev, n), words: first ? words : null, until: clock + (first ? READ_MS : DEED_MS) }]);
  },
  /** Once a frame. */
  seen(clock: number): void {
    if (deeds.some((d) => clock > d.until)) did.put(deeds.filter((d) => clock <= d.until));
  },
};

/** One value for the page and the stage, told to whoever looks when it is another. */
function shared<T>(first: T): { readonly get: () => T; readonly subscribe: (f: () => void) => () => void; readonly set: (now: T) => void } {
  let is = first;
  const by = new Set<() => void>();
  return {
    get: () => is,
    subscribe: (f) => { by.add(f); return () => void by.delete(f); },
    set: (now) => { if (now !== is) { is = now; for (const f of by) f(); } },
  };
}
/** Her turn has begun in the step that plays, and what she put on is hard: what a moult pays is what it pays now. */
export const dry = shared(false);
/** The Shell the card pointed at would leave her in; null for none. */
export const would = shared<number | null>(null);
/** How much of her is painted as she wakes, while End turn is pointed at; null else. */
export const wakes = shared<number | null>(null);
/** How a great foe's name stands in the upper border: written, or going again. */
export const named = shared<"is" | "goes" | null>(null);
/** What of the Shell she climbs out of is still on her, in the moult that plays; null while none does. */
export const climbs = shared<number | null>(null);
/** What stands over each foe of what it means to do, in the step that plays. */
export const meant = shared<Meant>(STAND);

let gone = false;
const told = new Set<() => void>();
/** Whether every foe of the fight is down, as the stage shows it now. */
export const lying: { is: () => boolean } = { is: () => false };

/**
 * While the last of them falls and lies there, any press or key goes on at once. The shell passes a replay the player did
 * not start by any press, and one of his own by Space alone.
 */
export function usePasses(own: boolean, goes: () => void): void {
  const now = useRef(goes);
  now.current = goes;
  useEffect(() => {
    if (!own) return;
    const press = (): void => { if (lying.is()) now.current(); };
    const key = (e: KeyboardEvent): void => { if (!e.repeat && ![" ", "Shift", "Control", "Alt", "Meta"].includes(e.key)) press(); };
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", key, true);
    };
  }, [own]);
}

let beaten = false;
const minds = new Set<() => void>();
/** The last of them has begun to fall: what she has in her hand is of no more use. */
export const fell = {
  get: (): boolean => beaten,
  subscribe: (f: () => void): (() => void) => {
    minds.add(f);
    return () => void minds.delete(f);
  },
  set(now: boolean): void {
    if (now === beaten) return;
    beaten = now;
    for (const f of minds) f();
  },
};

/** The last blow of a boss has landed and he starts to fall: the page goes away, and she and he are alone on it. */
export const alone = {
  get: (): boolean => gone,
  subscribe: (f: () => void): (() => void) => {
    told.add(f);
    return () => void told.delete(f);
  },
  set(now: boolean): void {
    if (now === gone) return;
    gone = now;
    for (const f of told) f();
  },
};

export type Aims = { readonly at: readonly string[]; readonly over: string | null };
/** `over`, where the card needs no aim: whoever it is for has it if it is let go. */
export const ALL = "*";
const NOBODY: Aims = { at: [], over: null };
let aims = NOBODY;
const looks = new Set<() => void>();
/** Who the held card can go to, and which of them is pointed at: the stage draws a line round them. */
export const aimed = {
  get: (): Aims => aims,
  subscribe: (f: () => void): (() => void) => {
    looks.add(f);
    return () => void looks.delete(f);
  },
  set(now: Aims): void {
    if (now.over === aims.over && now.at.join() === aims.at.join()) return;
    aims = now;
    for (const f of looks) f();
  },
};

let there = false;
const waits = new Set<() => void>();
/** Whether the leaf is painted: until its ground and everybody on it are there, nothing of the table is shown on it. */
export const laid = {
  get: (): boolean => there,
  subscribe: (f: () => void): (() => void) => {
    waits.add(f);
    return () => void waits.delete(f);
  },
  set(now: boolean): void {
    if (now === there) return;
    there = now;
    for (const f of waits) f();
  },
};
