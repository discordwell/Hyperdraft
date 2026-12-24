// Which scenes a run sees, and in what order (DESIGN 6.2 rules 1 and 2). The spine is seen on every run, one member of
// each group; the pool is dealt onto the free days of each act in an order the player chose. `sampleRuns` deals many
// runs from a seed so a check can say "no case is shown before what it names" over them.

import type { Line, Scene, Story } from "./types.ts";
import { isSpine } from "./types.ts";

/** Every line a scene can show: its way in, its lines, its way out, its optional step's words and what its choices are answered with. */
export const linesOf = (s: Scene): readonly Line[] => [...(s.opening ? [s.opening] : []), ...(s.lines ?? []), ...(s.close ? [s.close] : []), ...(s.optional?.lines ?? []), ...Object.values(s.answers ?? {}).flat()];

/** A scene's place in time across the run: act, then day. */
export const when = (s: Scene): number => s.act * 100 + s.day;

/** Scenes a run sees whatever the player does: spine scenes that are not Hard only. */
export const spineOf = (story: Story): readonly Scene[] => story.scenes.filter((s) => isSpine(s.slot) && s.hard !== true);

/** The bosses an act deals one of, by the scene of each one's fight. */
const dealtOf = (story: Story, act: number): readonly string[] => story.spine.bosses.filter((b) => b.act === act).map((b) => b.scene);
/** Whether a run dealt that boss plays a scene: one that goes with nobody does where none of its group goes with him. */
const plays = (s: Scene, boss: string | undefined, group: readonly Scene[]): boolean => (s.boss === undefined ? !group.some((x) => x.boss !== undefined && x.boss === boss) : s.boss === boss);

/**
 * Whether every run sees a scene that does `test`: an ungrouped spine scene does, or every member of one group does,
 * among the spine scenes `where` allows (all of them by default). One that goes with a boss is seen by the runs dealt him.
 */
export function everyRun(story: Story, test: (s: Scene) => boolean, where: (s: Scene) => boolean = () => true): boolean {
  const groups = new Map<string, Scene[]>();
  for (const s of spineOf(story).filter(where)) {
    if (s.boss !== undefined && dealtOf(story, s.act).some((b) => b !== s.boss && !story.scenes.some((x) => x.act === s.act && x.group !== undefined && x.group === s.group && (x.boss ?? b) === b))) continue;
    if (s.group === undefined) {
      if (test(s)) return true;
    } else groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
  }
  return [...groups.values()].some((members) => members.every(test));
}

/** The story as the runs dealt this boss see it: none of the others his act could have dealt, and no scene of theirs. What is told of one boss is owed to these runs alone. */
export function asDealt(story: Story, boss: Story["spine"]["bosses"][number]): Story {
  const others = story.spine.bosses.filter((b) => b.act === boss.act && b.scene !== boss.scene);
  const theirs = (s: Scene): boolean => s.act === boss.act && others.some((b) => s.key === b.scene || s.boss === b.scene);
  return others.length === 0 ? story : { ...story, scenes: story.scenes.filter((s) => !theirs(s)), spine: { ...story.spine, bosses: story.spine.bosses.filter((b) => !others.includes(b)) } };
}

/** A small seeded generator (mulberry32), so a sampled run is the same on every machine. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Run = { readonly seed: number; readonly hard: boolean; readonly scenes: readonly Scene[] };

/** The days of an act a case takes: a cold open, a midpoint, a late case and a boss each take theirs. */
const TAKES_A_DAY = new Set(["cold-open", "midpoint", "late", "boss"]);
/** An act's days, as the first game has them. A story with longer acts says so through its scenes' days. */
const LAST_DAY = 12;
/** The share of free days a player spends on a case, the rest on days off. */
const CASE_DAY = 0.8;

/**
 * One run: for each act, one member of each spine group, the rest of the spine, and pool scenes dealt onto the free
 * days, each no earlier than its day and after the scene it follows. A group member that follows a scene (a boss's form
 * that Sorkin's tickets lead to) is chosen only on a run that showed that scene first; one with no `follows` is always
 * open. Hard runs (half of them) may deal Hard-only scenes.
 */
export function dealRun(story: Story, seed: number): Run {
  const r = rng(seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]!;
  const hard = r() < 0.5;
  const out: { readonly s: Scene; readonly at: number }[] = [];
  const shownAt = new Map<string, number>();
  const show = (s: Scene, at: number) => void (out.push({ s, at }), shownAt.set(s.key, at));
  const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
  for (const act of acts) {
    const dealt = dealtOf(story, act);
    const boss = dealt.length > 1 ? pick(dealt) : dealt[0];
    const all = story.scenes.filter((s) => s.act === act && (hard || s.hard !== true));
    const here = all.filter((s) => (s.key === boss || !dealt.includes(s.key)) && ((s.boss === undefined && s.group === undefined) || (s.boss !== undefined && !dealt.includes(s.boss)) || plays(s, boss, s.group === undefined ? [] : all.filter((x) => x.group === s.group))));
    const groups = new Map<string, Scene[]>();
    for (const s of here.filter((x) => isSpine(x.slot))) {
      if (s.group === undefined) show(s, when(s));
      else groups.set(s.group, [...(groups.get(s.group) ?? []), s]);
    }
    const later: Scene[][] = [];
    for (const members of groups.values()) {
      if (members.some((m) => m.follows !== undefined)) later.push(members);
      else { const s = pick(members); show(s, when(s)); }
    }
    // A scene with no fight on its day (a row's scene, which plays before that row's stop) leaves the day's stop to deal
    // after it (ask last-train T2-away-span: Buck, lifted away in the row-10 scene, spoke in pieces dealt after it, and
    // no sampled run dealt one there).
    const taken = new Set(here.filter((s) => isSpine(s.slot) && TAKES_A_DAY.has(s.slot) && s.fight !== false).map((s) => Math.floor(s.day)));
    const pool = here.filter((s) => !isSpine(s.slot));
    for (let day = 2; day < LAST_DAY; day++) {
      if (taken.has(day) || r() >= CASE_DAY) continue;
      const at = act * 100 + day + 0.5;
      const open = pool.filter((s) => !shownAt.has(s.key) && s.day <= day && (s.follows === undefined || (shownAt.get(s.follows) ?? Infinity) < at));
      if (open.length > 0) show(pick(open), at);
    }
    for (const members of later) {
      const open = members.filter((m) => m.follows === undefined || (shownAt.get(m.follows) ?? Infinity) < when(m));
      const s = pick(open.length > 0 ? open : members);
      show(s, when(s));
    }
  }
  // A scene about a boss who stands in his act's scenes as one of a group plays where that one waits.
  const seen = out.filter(({ s }) => s.boss === undefined || shownAt.has(s.boss));
  return { seed, hard, scenes: seen.sort((a, b) => a.at - b.at).map((o) => o.s) };
}

export const sampleRuns = (story: Story, n: number, seed = 1): readonly Run[] => Array.from({ length: n }, (_, i) => dealRun(story, seed + i));
