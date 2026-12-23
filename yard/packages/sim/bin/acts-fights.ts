// The same fight with a thing and with a blank in its place (acts.ts), played on the build itself.
//
// It goes into the build with the census of pairs' own files and stands before them there: `layFights` lays this file under
// the name pairs-play.ts and that one as pairs-own.ts, so the census's worker plays these fights and its usual decks and
// boards are the same ones. Two things differ. The game holds one card more, the blank, which costs 1 and does nothing. And
// a fight says what the foes did and what was denied them, as a turn's row does (../src/acts.ts, laid beside it).

import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as core from "@yard/core";
import type { CardDef, CardId, Game, GameState, Sim } from "@yard/core";
import type { TurnRow } from "../src/acts.ts";
import { ActsRecord } from "../src/acts.ts";
import type { FightJob, Usual } from "./pairs-play.ts";
import * as own from "./pairs-play.ts";

export * from "./pairs-play.ts";

export const BLANK = "card:acts_blank";

/** The game with a card in it that costs 1 and does nothing. */
export function withBlank(game: Game): Game {
  const id = BLANK.slice(5) as CardId;
  const face = { cost: 1, keywords: [], effect: [] };
  const blank = { id, name: "Blank", rarity: "special", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face } as unknown as CardDef;
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [id]: blank } } };
}

/** What can be owned, with what a card costs and the way of playing its maker put it under. */
export type ActsThing = own.Thing & { readonly cost: number | null; readonly way: string };
export function thingsOf(game: Game, usual: readonly Usual[]): ActsThing[] {
  return own.thingsOf(game, usual).map((t) => {
    const def = t.kind === "card" ? (game.content.cards[t.key.slice(5) as CardId] as { readonly base?: { readonly cost?: number }; readonly archetype?: string } | undefined) : undefined;
    return { ...t, cost: def?.base?.cost ?? null, way: def?.archetype ?? "" };
  });
}

export const gameOf = async (pack: Parameters<typeof own.gameOf>[0]): Promise<Game> => withBlank(await own.gameOf(pack));

/** One fight, told as its turns come to. */
export type ActsFight = {
  /** "bad": this board cannot be fought outside a run; `why` says what the game said. */
  readonly end: "won" | "lost" | "going" | "bad";
  readonly why?: string;
  readonly turns: number;
  readonly acts: number;
  readonly foes: { readonly meant: number; readonly did: number };
  /** Health lost, of `maxHp`. */
  readonly lost: number;
  readonly maxHp: number;
  readonly seconds: number;
  /** With `watch`. */
  readonly rows?: readonly TurnRow[];
};

/** A fight cut off by acts, not turns. */
const MOST_ACTS = 2000;

export function playFight(game: Game, usual: readonly Usual[], job: FightJob, pair: readonly string[] = job.things): ActsFight {
  try {
    return fought(game, usual, job, pair);
  } catch (e) {
    return { end: "bad", why: e instanceof Error ? e.message : String(e), turns: 0, acts: 0, foes: { meant: 0, did: 0 }, lost: 0, maxHp: 1, seconds: 0 };
  }
}

function fought(game: Game, usual: readonly Usual[], job: FightJob, pair: readonly string[]): ActsFight {
  const from = process.cpuUsage();
  let { state } = own.begin(game, usual, job.board, job.things, pair);
  const record = new ActsRecord(game);
  record.stands(state);
  const player = new own.Player(game, job);
  const [hp0, maxHp] = [state.run.hp, state.run.maxHp];
  let n = 0;
  for (let i = 0; i < MOST_ACTS && state.screen.screen === "encounter" && state.screen.enc.turn <= job.board.turns; i++) {
    let action = player.act(state, n);
    let next = core.step(game, state, action, { events: false });
    if (!next.ok) {
      // An act found on a sample that the board as it is does not take: the turn's end instead.
      action = core.legalActions(game, state).findLast((l) => l.action.t === "endTurn")!.action;
      next = core.step(game, state, action, { events: false });
      if (!next.ok) throw new Error(`the game refused ${core.actionKey(action)}, which it had listed`);
    }
    record.step(state, null, action);
    n = action.t === "endTurn" ? 0 : n + 1;
    state = next.state;
  }
  const over = state.screen.screen !== "encounter";
  const won = over && state.run.lastEncounter?.result === "victory";
  const rows = record.finish().turns;
  const all = (f: (t: TurnRow) => number): number => rows.reduce((s, t) => s + f(t), 0);
  const spent = process.cpuUsage(from);
  return {
    end: won ? "won" : over ? "lost" : "going", turns: rows.length, acts: all((t) => t.done), foes: { meant: all((t) => t.foes.meant), did: all((t) => t.foes.did) },
    lost: hp0 - (won ? Math.min(hp0, record.health) : over ? 0 : state.run.hp), maxHp, seconds: Math.round((spent.user + spent.system) / 1e3) / 1000, ...(job.watch === true ? { rows } : {}),
  };
}

// ---- laying it in a build -------------------------------------------------------------------------------------------

/** What goes in, and under which name. */
const LAID = { "acts-fights.ts": "pairs-play.ts", "pairs-play.ts": "pairs-own.ts", "pairs-worker.ts": "pairs-worker.ts", "../src/acts.ts": "acts.ts", "../src/kit-record.ts": "kit-record.ts" } as const;

function files(dir: string): { readonly name: string; readonly text: string }[] {
  return Object.entries(LAID).map(([from, name]) => {
    const text = readFileSync(join(dir, from), "utf8");
    return { name, text: from === "acts-fights.ts" ? text.replaceAll('"./pairs-play.ts"', '"./pairs-own.ts"').replaceAll('"../src/acts.ts"', '"./acts.ts"') : text };
  });
}

/** Fights of two states of these files are not the same fights. */
export function fightsHash(dir: string = import.meta.dirname): string {
  const h = createHash("sha256");
  for (const f of files(dir)) h.update(`${f.name}\n${f.text}`);
  return h.digest("hex").slice(0, 8);
}

/** Copies them into the build whose yard folder is `yard`, once, and returns their folder there. Two commands may do it at once. */
export function layFights(yard: string, dir: string = import.meta.dirname): string {
  const at = join(yard, "packages/sim", `acts-${fightsHash(dir)}`);
  if (existsSync(at)) return at;
  const part = `${at}.${process.pid}-${randomBytes(3).toString("hex")}`;
  mkdirSync(part);
  for (const f of files(dir)) writeFileSync(join(part, f.name), f.text);
  try {
    renameSync(part, at);
  } catch (e) {
    rmSync(part, { recursive: true, force: true });
    if (!existsSync(at)) throw e;
  }
  return at;
}
