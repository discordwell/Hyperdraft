// What a story check is and what it returns. A check reads one story: a bible, or a reading of a built game. It
// returns what it found, or that the story does not carry what it reads.

import type { MethodDefault, Part, Story } from "./types.ts";

export type Finding = { readonly code: string; readonly path: string; readonly message: string };

export type Reading =
  | { readonly read: false; readonly why: string }
  | {
      readonly read: true;
      readonly examined: number;
      readonly found: readonly Finding[];
      readonly printed: readonly string[];
      /** Things a reader judges, listed beside the findings and never one of them (one label on two paintings). */
      readonly listed?: readonly string[];
    };

/**
 * One of the fifteen checks of DESIGN 6.2. `any-story`: a gate on every game (rules 1, 2, 9, 10's words and 12's
 * facts). `method`: a default of this story's method, which a bible takes or drops and whose check is advisory.
 */
export type StoryRule = {
  /** Registered as `story.<id>`. */
  readonly id: string;
  /** "1", "default 4": the number DESIGN 6.2 gives it. */
  readonly rule: string;
  readonly kind: "any-story" | "method";
  readonly method?: MethodDefault;
  readonly needs: readonly Part[];
  readonly what: string;
  read(story: Story): Reading;
};

/** The parts a check needs that a story does not carry, as a reading, or null when it carries them all. */
export function lacks(story: Story, needs: readonly Part[]): Reading | null {
  const missing = needs.filter((p) => !story.carries.has(p));
  return missing.length === 0 ? null : { read: false, why: `${story.game} carries no ${missing.join(", ")}` };
}

/** A method check on a story that dropped its default: read, nothing found, the reason printed. */
export function dropped(story: Story, d: MethodDefault): Reading | null {
  const t = story.method[d];
  return t.taken ? null : { read: true, examined: 0, found: [], printed: [`default ${d} is dropped in the bible: ${t.because}`] };
}

/** Runs a check's body once the story carries what it needs and, for a method check, takes its default. */
export function guarded(rule: Pick<StoryRule, "needs" | "method">, story: Story, body: () => Reading): Reading {
  return (rule.method === undefined ? null : dropped(story, rule.method)) ?? lacks(story, rule.needs) ?? body();
}

export const words = (text: string): number => text.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;

export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
