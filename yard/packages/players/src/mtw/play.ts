// What a call does: commands in order until something new is to be seen, and what a run comes to.

import { GAME, fightOf } from "./game.ts";
import type { Fight, Mtw, RunState } from "./game.ts";
import { fightTold } from "./happened.ts";
import { cardName } from "./names.ts";
import { UNDO, hashOf, stateOf, stepOn, undoOn } from "./store.ts";
import type { Line, Way } from "./store.ts";
import { offersOn, readOf, whyNot } from "./words.ts";

export type Played = {
  readonly lines: readonly Line[]; readonly way: Way;
  /** Why not all was done: a command that can't be, or something new to see. */
  readonly stop: { readonly refused: boolean; readonly command: string; readonly why: string } | null;
  readonly left: readonly string[];
};
/** What a page is: one that he is asked, or the place he is at. */
const pageIs = (s: RunState): string => (s.asks.length > 0 ? `ask ${s.asks.length} ${JSON.stringify(s.asks[0])}` : `${s.place.at} ${s.act} ${s.path.length}`);

export function play(g: Mtw, from: Way, commands: readonly string[], first: number): Played {
  const lines: Line[] = [];
  let way = from;
  for (let i = 0; i < commands.length; i++) {
    const command = commands[i]!, r = readOf(offersOn(g, way), command, i === 0), refuse = (why: string): Played => ({ lines, way, stop: { refused: true, command, why }, left: commands.slice(i + 1) });
    if (!r.ok) return refuse(whyNot(g, way, command, r.why));
    const { key, words, kind } = r.offer, log = (happened: readonly string[]): void => void lines.push({ line: first + lines.length, key, words, happened, after: hashOf(stateOf(way)) });
    if (key === UNDO) {
      const back = undoOn(g, way)!;
      way = back.way;
      log([`Taken back: ${back.named.words}`]);
      continue;
    }
    const next = stepOn(g, way, key, words);
    if ("why" in next) return refuse(next.why);
    way = next;
    const { shown, told, before, after, reveals } = way.steps.at(-1)!;
    log([...shown.flatMap((x) => fightTold(g, x)), ...told]);
    if (i + 1 >= commands.length) break;
    const why = g.content.game.rules.ended(after) !== null ? "the run is over" : pageIs(before) !== pageIs(after) && !(after.place.at === "chart" && after.asks.length === 0) ? "another page came" : kind === "end" || kind === "overtime" ? "the turn ended" : reveals ? "something new came up" : null;
    if (why !== null) return { lines, way, stop: { refused: false, command, why }, left: commands.slice(i + 1) };
  }
  return { lines, way, stop: null, left: [] };
}

/** One fight: his patience as it began and as each day after it did, the last number being what he had when it was over. */
export type Fought = { readonly act: number; readonly name: string; readonly kind: string; readonly boss: string; readonly patience: readonly number[]; readonly days: number; readonly hours: number; readonly result: "won" | "lost" | "in progress" };
export type Summary = {
  readonly game: string; readonly difficulty: string; readonly result: "won" | "lost" | "in progress"; readonly act: number; readonly patience: number; readonly most: number; readonly money: number;
  readonly way: readonly string[]; readonly fights: readonly Fought[]; readonly list: readonly string[]; readonly wears: readonly string[]; readonly lines: number; readonly rejected: number;
};
export function summarize(g: Mtw, way: Way, lines: number, rejected: number): Summary {
  const end = stateOf(way), fights: Fought[] = [], went: string[] = [], o = g.engine.observe(end);
  let patience: number[] = [];
  const fought = (s: RunState, f: Fight, result: Fought["result"]): void => {
    if (s.place.at === "fight") fights.push({ act: s.act, name: g.words.GROUP_NAMES[f.group] ?? f.group, kind: s.place.rank, boss: g.people.PEOPLE[g.people.readWho(g.rules.buildingOf(f).top[0])[0]]!.name, patience, days: f.day, hours: f.biggest ?? 0, result });
    patience = [];
  };
  const opens = fightOf(g, way.start);
  if (opens !== null) patience = [opens.patience];
  for (const { key, words, before, after, shown } of way.steps) {
    if (key.startsWith("go:")) went.push(words.replace(/^Go to /, ""));
    const is = fightOf(g, after);
    if (before.place.at !== "fight" && is !== null) patience = [is.patience];
    for (const { ev, fight } of shown) if (ev.some((e) => e.t === "morning") || fight.over !== null) patience.push(fight.patience);
    const last = shown.at(-1)?.fight;
    if (last !== undefined && last.over !== null) fought(before, last, last.over);
  }
  const now = fightOf(g, end);
  if (now !== null && now.over === null) fought(end, now, "in progress");
  return {
    game: GAME, difficulty: way.difficulty, result: g.content.game.rules.ended(end) ?? "in progress", act: end.act, patience: now?.patience ?? end.health, most: end.healthMax, money: Number(end.gold), way: went, fights,
    list: g.says.linesOf(o.deck, [], o.own.started).map((l) => `${cardName(g, l)}${l.n > 1 ? ` ×${l.n}` : ""}`), wears: end.artifacts.map((a) => g.words.words.name(a.id)), lines, rejected,
  };
}
