// What Lt. Strand reads back over a lost run: the first thing in it that was so and could have gone otherwise. A line
// about the last turn is said only once the engine has played that turn the other way and seen it: nothing is supposed.
// A play that turned up anything he could not have known (a card drawn, an answer rolled) is never held against him.

import type { Action, EncounterView, EventBlock, Game, GameEvent, GameState, LogEntry, Observation } from "@yard/core";
import { atDoor, cloneState, legalActions, observe, parseSpendPayload, spendAction, step } from "@yard/core";
import type { JournalEntry } from "../shared/session/journal.ts";
import { reveals } from "../shared/session/undo.ts";
import { runAccount } from "./account.ts";
import { said } from "./again.ts";
import { cardName } from "../shared/ui/card/words.ts";

/** The fight as the press that lost it found it, and that press. */
export type LastPress = { readonly state: GameState; readonly action: Action };

type Fate = "closed" | "stands" | "lost";

/** Where a step left him, or null where it was refused, or stopped at a question he would have had to answer. */
function after(game: Game, state: GameState, action: Action): { readonly state: GameState; readonly fate: Fate; readonly events: readonly EventBlock[] } | null {
  const r = step(game, state, action);
  if (!r.ok) return null;
  const s = r.state.screen;
  if (s.screen === "over") return { state: r.state, fate: s.result === "won" ? "closed" : "lost", events: r.events };
  if (s.screen !== "encounter") return { state: r.state, fate: "closed", events: r.events };
  return s.enc.pending !== null ? null : { state: r.state, fate: "stands", events: r.events };
}

const events = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? events(x.children) : [x]));
/** Whether a play told him anything before the case closed on it. */
const toldHim = (blocks: readonly EventBlock[]): boolean => {
  const all = events(blocks);
  const end = all.findIndex((e) => e.e === "encounterEnded" || e.e === "runEnded");
  return all.slice(0, end < 0 ? undefined : end).some(reveals);
};

/** One card in his hand that, played or spent before the turn ended as it did, closes the case or keeps him on his feet. */
export function wayOut(game: Game, last: LastPress): { readonly card: string; readonly closes: boolean } | null {
  const view = observe(game, last.state).screen;
  if (view.view !== "encounter" || last.action.t !== "endTurn") return null;
  // What nobody could read he is not blamed for.
  if (view.enemies.some((e) => e.intent === null)) return null;
  const ended = parseSpendPayload(last.action.payload);
  if (ended === null) return null;
  const { spend, optionalFirst, sent } = ended;
  const nameOf = (uid: number): string => view.hand.filter((c) => c.uid === uid).map(cardName)[0] ?? "";
  const plays = legalActions(game, last.state).map((l) => l.action).filter((a) => a.t === "play");
  let stands: string | null = null;
  const consider = (uid: number, fate: Fate | undefined): boolean => {
    if (fate === "stands") stands ??= nameOf(uid);
    return fate === "closed";
  };
  for (const c of view.hand) {
    const others = spend.filter((u) => u !== c.uid);
    if (others.length === spend.length && consider(c.uid, after(game, last.state, spendAction([...spend, c.uid], optionalFirst, sent))?.fate)) return { card: cardName(c), closes: true };
    for (const p of plays) {
      if (p.card !== c.uid) continue;
      const played = after(game, last.state, p);
      if (played === null || toldHim(played.events)) continue;
      const fate = played.fate === "stands" ? after(game, played.state, spendAction(others, optionalFirst, sent))?.fate : played.fate;
      if (consider(c.uid, fate)) return { card: cardName(c), closes: true };
    }
  }
  return stands === null ? null : { card: stands, closes: false };
}

/** The same press by a man nothing can kill: what the case still asked once his last turn was in it. */
export function stillAsked(game: Game, last: LastPress): { readonly n: number; readonly of: string | null } | null {
  const safe = cloneState(last.state);
  safe.run.hp = safe.run.maxHp = 9999;
  const r = after(game, safe, last.action);
  if (r === null || r.fate !== "stands") return null;
  const beat = (observe(game, r.state).screen as EncounterView).beats.at(-1);
  if (beat === undefined || beat.state !== "open") return null;
  const open = beat.steps.filter((s) => !s.filled);
  const asks = open.map((s) => (s.size === null ? null : { n: s.size - s.placed, of: s.goals.flatMap((g) => (g.goal === "symbols" ? g.accepts : [])) }));
  if (asks.length === 0 || asks.some((a) => a === null)) return null;
  const all = asks as { n: number; of: readonly string[] }[];
  const wanted = beat.any === true ? [all.reduce((a, b) => (b.n < a.n ? b : a))] : all;
  const n = wanted.reduce((sum, a) => sum + a.n, 0);
  const kinds = new Set(wanted.flatMap((a) => a.of));
  return n > 0 ? { n, of: kinds.size === 1 ? [...kinds][0]! : null } : null;
}

/** The least Block, of ten or less, that would have had him walk out of his last turn alive. */
export function blockShort(game: Game, last: LastPress): number | null {
  for (let n = 1; n <= 10; n++) {
    const s = cloneState(last.state);
    if (s.screen.screen !== "encounter") return null;
    s.screen.enc.player.block += n;
    const r = after(game, s, last.action);
    if (r !== null && r.fate !== "lost") return n;
  }
  return null;
}

const Say = (n: number): string => said(n).charAt(0).toUpperCase() + said(n).slice(1);
/** One symbol more, by its name, where the name can be counted. */
const oneMore = (of: string | null): string => (of === null || of === "lips" ? "One more" : `One more ${of}`);

/** The line, or null when nothing in the run is proved. */
export function readBack(game: Game, last: LastPress | null, over: Observation, journal: readonly JournalEntry[]): string | null {
  const { run } = over;
  if (last !== null) {
    const way = wayOut(game, last);
    if (way !== null) return way.closes ? `You had ${way.card} in your hand. That closes it.` : `You had ${way.card} in your hand, Mr. Sloane.`;
    const asked = stillAsked(game, last);
    if (asked !== null && asked.n <= 3) return asked.n === 1 ? `${oneMore(asked.of)}. That's all it wanted.` : `${Say(asked.n)} more, Mr. Sloane. That's all it wanted.`;
    const short = blockShort(game, last);
    if (short !== null) return `${Say(short)} more Block and you walk out of there.`;
  }
  const account = runAccount(journal, { startHp: run.maxHp, lost: true });
  const off = account.filter((l) => l.kind !== "case" && l.act === run.act).at(-1);
  if (off !== undefined && off.kind !== "case" && off.kind !== "rest" && off.hpIn !== null && off.hpIn * 5 <= run.maxHp * 2) return `Day ${off.day}. ${Say(off.hpIn)} health and a day off, and you ${off.kind === "fence" ? "went shopping" : "sat at your desk"}.`;
  const broke = brokeHim(journal, run.maxHp);
  if (broke !== null) return `It was ${broke}. You never got up from that one.`;
  const door = last === null ? null : atDoor(game, last.state.run);
  if (door !== null && last !== null && last.state.run.gold >= door.price) return `${door.who.name} was at your door this morning. $${door.price}. You had $${last.state.run.gold}.`;
  return run.gold >= 300 ? `You died with $${run.gold} on you.` : null;
}

/** The earlier case that took two fifths of his health and after which he never stood above half of it. */
function brokeHim(journal: readonly JournalEntry[], maxHp: number): string | null {
  const cases = runAccount(journal, { startHp: maxHp, lost: true }).filter((l) => l.kind === "case");
  for (const l of cases.slice(0, -1)) {
    if (l.kind !== "case" || l.hpIn === null || l.hpClose === null || (l.hpIn - l.hpClose) * 5 < maxHp * 2) continue;
    const closed = journal.findLastIndex((e) => e.act === l.act && e.day === l.day && e.caseName === l.name);
    if (journal.slice(closed).every((e) => e.hp === undefined || e.hp * 2 <= maxHp)) return l.name;
  }
  return null;
}

