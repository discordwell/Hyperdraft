// MAKE THEM WORK! as a session plays it (bin/make-them-work-session.ts). The game stands on packages/run and lies beside it on its lead's branch, so it is loaded where it is needed. What is taken of it are its
// rules and the plain files its own pages take their words from (fight/board-says.ts, ends.ts, held.ts, seats.ts; client/says.ts, faces.ts): no sentence that a page says is written a second time here.

import type { Fight, Man, Side } from "../../../../games/make-them-work/fight/rules.ts";

type Engine = typeof import("../../../../games/make-them-work/client/engine.ts");
export const GAME = "make-them-work";
export type RunState = ReturnType<Engine["engine"]["newRun"]>;
export type Seen = ReturnType<Engine["engine"]["observe"]>;
export type Page = Seen["page"];
export type Does = Seen["legal"][number];
export type Difficulty = "regular" | "hard";
export type { Fight, Man, Side };
export type { Ev } from "../../../../games/make-them-work/fight/rules.ts";
export type { Shown } from "../../../../games/make-them-work/fight/door.ts";
export type { Ahead, Turn } from "../../../../games/make-them-work/fight/read.ts";
export type { Bit } from "../../../../games/make-them-work/fight/says.ts";
export type { Use } from "../../../run/src/index.ts";
export type AskPage = { readonly id: string; readonly kind: string; readonly title: string; readonly text: string; readonly asks?: readonly string[] };

const HOME = new URL(`../../../../games/${GAME}/`, import.meta.url);
const at = <T>(file: string): Promise<T> => import(new URL(file, HOME).href) as Promise<T>;

export async function openGame() {
  const [client, faces, says, content, cities, gear, words, who, rules, read, note, ends, held, seats, moving, people, joins, survey, noise, wiki, goes, jobs, act4b, fightSays, events, run] = await Promise.all([
    at<Engine>("client/engine.ts"), at<typeof import("../../../../games/make-them-work/client/faces.ts")>("client/faces.ts"), at<typeof import("../../../../games/make-them-work/client/says.ts")>("client/says.ts"),
    at<typeof import("../../../../games/make-them-work/content/index.ts")>("content/index.ts"), at<typeof import("../../../../games/make-them-work/content/cities.ts")>("content/cities.ts"), at<typeof import("../../../../games/make-them-work/content/gear.ts")>("content/gear.ts"),
    at<typeof import("../../../../games/make-them-work/content/words.ts")>("content/words.ts"), at<typeof import("../../../../games/make-them-work/content/who.ts")>("content/who.ts"), at<typeof import("../../../../games/make-them-work/fight/rules.ts")>("fight/rules.ts"),
    at<typeof import("../../../../games/make-them-work/fight/read.ts")>("fight/read.ts"), at<typeof import("../../../../games/make-them-work/fight/board-says.ts")>("fight/board-says.ts"), at<typeof import("../../../../games/make-them-work/fight/ends.ts")>("fight/ends.ts"),
    at<typeof import("../../../../games/make-them-work/fight/held.ts")>("fight/held.ts"), at<typeof import("../../../../games/make-them-work/fight/seats.ts")>("fight/seats.ts"), at<typeof import("../../../../games/make-them-work/fight/moving.ts")>("fight/moving.ts"),
    at<typeof import("../../../../games/make-them-work/fight/people.ts")>("fight/people.ts"), at<typeof import("../../../../games/make-them-work/fight/joins.ts")>("fight/joins.ts"), at<typeof import("../../../../games/make-them-work/fight/survey.ts")>("fight/survey.ts"),
    at<typeof import("../../../../games/make-them-work/fight/noise.ts")>("fight/noise.ts"), at<typeof import("../../../../games/make-them-work/wiki/pages.ts")>("wiki/pages.ts"), at<typeof import("../../../../games/make-them-work/content/goes.ts")>("content/goes.ts"), at<typeof import("../../../../games/make-them-work/fight/jobs.ts")>("fight/jobs.ts"), at<typeof import("../../../../games/make-them-work/fight/act4b.ts")>("fight/act4b.ts"), at<typeof import("../../../../games/make-them-work/fight/jobs.ts")>("fight/jobs.ts"), at<typeof import("../../../../games/make-them-work/fight/act4b.ts")>("fight/act4b.ts"), at<typeof import("../../../../games/make-them-work/fight/says.ts")>("fight/says.ts"), at<typeof import("../../../../games/make-them-work/content/events.ts")>("content/events.ts"), at<typeof import("../../../../games/make-them-work/fight/notes.ts")>("fight/notes.ts"), at<typeof import("../../../run/src/index.ts")>("../../packages/run/src/index.ts"),
  ]);
  return { ...client, faces, says, content, cities, gear, words, who, rules, read, note, ends, held, seats, moving, people, joins, survey, noise, ask: wiki.ask, goes, jobs, act4b, fightSays, events, jobs, act4b, undoSpan: run.undoSpan };
}
export type Mtw = Awaited<ReturnType<typeof openGame>>;

export const newRun = (g: Mtw, o: { readonly seed: number; readonly difficulty: Difficulty }): RunState => g.engine.newRun({ ...o, variant: null }, { runs: 0, met: [] });
/** The fight as the page has it, without the order of the pile; null on any other page. */
export const fightOf = (g: Mtw, s: RunState): Fight | null => (g.engine.present(s).moment?.fight as Fight | undefined) ?? null;
/** The page of a run by what it is: a place, or something he is asked. */
export const pageAt = (p: Page): string => ("ask" in p ? `ask:${p.ask}` : p.at);
