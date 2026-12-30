// What a random encounter is made of, for all who write one: those of every city are in events.ts, those of one city in local.ts.

import type { Die, RunState, UseOf } from "../../../packages/run/src/index.ts";
import { pick } from "../../../packages/run/src/index.ts";
import { hisPeople, whoOf } from "../fight/joins.ts";
import { BUILDINGS, PEOPLE, readWho } from "../fight/people.ts";
import { cityOf } from "./cities.ts";
import type { Mine } from "./index.ts";
import type { VERBS } from "./words.ts";

export type Run = RunState<Mine>;
/** `lift`: somebody in an elevator; `ride`: a bus. */
export type Kind = "lift" | "ride";
/** Who and what is there, drawn as he comes in, so that a choice can name them. */
export type Drawn = {
  readonly who?: string; readonly other?: string; readonly mine?: string; readonly his?: string; readonly group?: string;
  /** A stop of the map it is about, and a number. */
  readonly stop?: string; readonly n?: number;
  /** A line he has crossed off. */
  readonly line?: { readonly uid: string; readonly id: string; readonly level: number };
  /** He has nearly all his patience: whoever would give him some has something else for him. */
  readonly full?: true;
};
export type Uses = readonly UseOf<typeof VERBS>[];
/** `then`: what comes of it, `lost`: what comes of a gamble that goes the other way, `alone`: what comes of somebody who has signed and was not taken along. `more`: it can be done again. `until`: as often as he likes until it comes true. `won`: that a gamble went well, over a page that asks him something before `then` is read. */
export type Option = { readonly id: string; readonly word: string; readonly price: Uses; readonly gain: Uses; readonly then: string; readonly lost?: string; readonly alone?: string; readonly more?: true; readonly until?: true; readonly won?: string };
export type Told = { readonly says: string; readonly options: readonly Option[]; /** What going on without any of them is called, and what he has then. */ readonly leave?: string; readonly leaves?: Uses };
export type Story = {
  readonly kind: Kind;
  readonly acts?: readonly number[];
  /** The one city it belongs to: there it comes before those of every city. */
  readonly city?: string;
  /** Whether it can come at all as things stand. */
  readonly when?: (s: Run) => boolean;
  /** How much likelier it comes than another one; and it comes before those not met in earlier runs too. */
  readonly often?: number;
  readonly draws?: (s: Run, d: Die) => Drawn;
  readonly tells: (at: Drawn & { readonly times: number }) => Told;
};

/** Under so much patience to get back a rest is no choice: "+1", five times in ten fights (two players by hand, 2026-12-29). */
export const NEARLY = 8;
export const lacks = (s: Pick<Run, "health" | "healthMax">): number => s.healthMax - s.health;

/** The cities whose buildings somebody is in; null: they are met in every one. */
const homes = (who: string): readonly string[] | null => ((of) => (of.length === 0 || of.some((b) => b.city === undefined) ? null : of.map((b) => b.city!)))(Object.values(BUILDINGS).filter((b) => [...b.who.flat(), b.top[0]].some((x) => readWho(x)[0] === who)));
/**
 * Whoever of a rung is not his yet and is met in the city he is in: whoever lives in one city is met nowhere else. With all of them on his list it is any of them once more: a run
 * with all five executives had ended in an error (30 December 2026).
 */
export const others = (s: Run, rung: string): readonly string[] => ((city) => ((all) => ((not) => (not.length > 0 ? not : all))(all.filter((id) => !hisPeople(s).includes(id))))(Object.keys(PEOPLE).filter((id) => PEOPLE[id]!.rung === rung && PEOPLE[id]!.week > 0 && homes(id)?.includes(city) !== false)))(cityOf(s.chart));
/** Somebody of this name, or whoever else of a rung there is while nobody has it. */
export const somebody = (s: Run, d: Die, name: string, rung = "white", but: readonly string[] = []): string => (PEOPLE[name] !== undefined && !hisPeople(s).includes(name) ? name : pick(d, others(s, rung).filter((id) => !but.includes(id))));
/** While this one is not his: a story is about them and nobody else. */
export const notHis = (who: string) => (s: Run): boolean => !hisPeople(s).includes(who);
/** His people who can still become better, by the number of their card. */
export const pupils = (s: Run): readonly string[] => [...new Set(s.deck.flatMap((c) => (c.level === 0 ? (whoOf(c.id) ?? []) : [])))];
