// Lint 13: an upgrade does something. Every playable card's upgraded face
// must behave differently from its base in at least one state a real noir
// case reaches, played through the real `step`: a different set of legal
// actions, or a different state after playing it, spending it, or holding it
// through the end of the turn.
//
// The states: every case, with the starter deck drawn in two orders, at the
// start of turns 1 to 5 and again after that turn's plays, the deck playing
// its first legal play until none is left and then spending to its limit;
// and once more with the deck doing nothing at all, so a rival's meter
// climbs. Then the first state of each case as a Grit deck and a scry deck
// meet it: 4 Grit, the draw pile seen, 10 cards scried. The card under test is put in the hand with 3 energy, as a draw
// could have put it: on the right, Paired if it shares a symbol with the card
// to its left (rule 91). A Habit that does nothing by itself is told by what comes after it: put down in both forms, and
// the case gone on with in both alike for three turns.

import { describe, expect, it } from "vitest";
import type { Action, CardDef, CardId, GameState } from "@yard/core";
import { cardUid, legalActions, parseSpendPayload, spendAction, step } from "@yard/core";
import { edit, enc, gameWith, start, sym, noir } from "./verify/helpers.ts";

const SLOT = "upgrade_slot";
const game = gameWith({ cards: [sym(SLOT)] });
const UID = cardUid(1);
// A favor is a card nobody upgrades: it is thrown once, off the rack. A card of one form says so (core `oneForm`).
const playable = Object.values(noir.content.cards).filter((c): c is Exclude<CardDef, { type: "junk" }> => c.type !== "junk" && c.favor !== true && c.oneForm !== true);

const firstLegal = (s: GameState): Action => legalActions(game, s)[0]!.action;
const go = (s: GameState, a: Action): GameState | null => {
  const r = step(game, s, a);
  return r.ok ? r.state : null;
};
const inPlayerTurn = (s: GameState) => s.screen.screen === "encounter" && s.screen.enc.outcome === null && s.screen.enc.pending === null;

/** The state with the card's upgrade mark cleared, so only what the faces did tells them apart. */
const unmarked = (x: GameState | null): string =>
  x === null
    ? "rejected"
    : JSON.stringify(edit(x, (c) => {
        const card = c.run.deck[UID];
        if (card !== undefined) c.run.deck[UID] = { ...card, tier: 0 };
      }));

/** A look keeps all it turns up, so a card that reads the window has one to read; any other choice takes the first way. */
function answer(s: GameState): Action {
  const { choice } = enc(s).pending!;
  return choice.choice === "scryPlace" ? { t: "scryPlace", window: [...enc(s).piles.window, ...choice.revealed] } : firstLegal(s);
}

/** Answers any choice the same way for both faces; the state then, and after holding the rest of the turn. */
function settle(s: GameState | null): string {
  let x = s;
  for (let i = 0; i < 20 && x !== null && x.screen.screen === "encounter" && x.screen.enc.pending !== null; i++) x = go(x, answer(x));
  const now = unmarked(x);
  if (x !== null && inPlayerTurn(x)) x = go(x, spendAction([]));
  return `${now}\n${unmarked(x)}`;
}

/** States the starter deck reaches in every case, with uid 1 (a card with no symbol) never played or spent. */
function reachedStates(): GameState[] {
  const out: GameState[] = [];
  for (const c of Object.values(noir.content.cases)) {
    for (const [rotate, plays] of [[0, true], [1, true], [0, false]] as const) {
      const starter = noir.content.starterDeck as readonly string[];
      const deck = [SLOT, ...starter.slice(rotate), ...starter.slice(0, rotate)];
      let s: GameState | null = start(game, { case: c.id, deck });
      for (let turn = 1; turn <= 5 && s !== null && inPlayerTurn(s); turn++) {
        out.push(s);
        for (let i = 0; plays && i < 10 && s !== null && inPlayerTurn(s); i++) {
          const play = legalActions(game, s).find((l) => l.action.t === "play" && l.action.card !== UID);
          if (play === undefined) break;
          s = go(s, play.action);
          for (let j = 0; j < 20 && s !== null && s.screen.screen === "encounter" && s.screen.enc.pending !== null; j++) s = go(s, firstLegal(s));
        }
        if (s === null || !inPlayerTurn(s)) break;
        out.push(s);
        const sp = (a: Extract<Action, { t: "endTurn" }>) => parseSpendPayload(a.payload)!;
        const ends = legalActions(game, s).map((l) => l.action).filter((a): a is Extract<Action, { t: "endTurn" }> => a.t === "endTurn" && !sp(a).optionalFirst && !sp(a).spend.includes(UID));
        s = go(s, plays ? ends.reduce((best, a) => (sp(a).spend.length > sp(best).spend.length ? a : best)) : spendAction([]));
      }
    }
  }
  const opened = new Map(out.map((s) => [enc(s).caseId, s] as const));
  for (const s of opened.values())
    out.push(edit(s, (c) => {
      const { piles, player } = enc(c);
      player.statuses.grit = 4;
      piles.window.push(...piles.unseen.splice(0));
      enc(c).scried = 10;
    }));
  return out;
}

/** The state with uid 1 as `card` at an upgrade level, in the hand, with 3 energy. */
function holding(s: GameState, card: CardId, upgraded: boolean): GameState {
  return edit(s, (c) => {
    c.run.deck[UID] = { ...c.run.deck[UID]!, card, tier: upgraded ? 1 : 0 };
    const p = enc(c).piles;
    for (const pile of [p.window, p.unseen, p.discard, p.exhausted, p.habits]) {
      const at = pile.indexOf(UID);
      if (at >= 0) pile.splice(at, 1);
    }
    if (!p.hand.some((h) => h.uid === UID)) {
      // Drawn to the right of the last card: rules 91 and 92.
      const left = p.hand[p.hand.length - 1];
      const symbolsOf = (id: CardId): readonly string[] => {
        const def = game.content.cards[id]!;
        return def.type === "junk" ? [] : def.symbols;
      };
      const mine = symbolsOf(card);
      const theirs = left === undefined ? [] : symbolsOf(c.run.deck[left.uid]!.card);
      const shares = mine.length > 0 && theirs.some((x) => x === "wild" || mine.includes("wild") || mine.includes(x));
      if (shares && left !== undefined) left.paired = true;
      p.hand.push({ uid: UID, paired: shares });
    }
    enc(c).player.energy = Math.max(enc(c).player.energy, 3);
  });
}

/** The first state where the faces differ, or null: legal actions, then playing, spending or holding the card. */
function difference(card: CardId, states: readonly GameState[]): string | null {
  for (const [i, s] of states.entries()) {
    const base = holding(s, card, false);
    const up = holding(s, card, true);
    const keys = (x: GameState) => legalActions(game, x).map((l) => l.key as string).sort().join("|");
    if (keys(base) !== keys(up)) return `state ${i}: legal actions`;
    const mine = legalActions(game, base).map((l) => l.action).filter((a) => (a.t === "play" && a.card === UID) || (a.t === "endTurn" && ((p) => !p.optionalFirst && (p.spend.length === 0 || (p.spend.length === 1 && p.spend[0] === UID)))(parseSpendPayload(a.payload)!)));
    for (const a of mine) if (settle(go(base, a)) !== settle(go(up, a))) return `state ${i}: ${a.t}`;
  }
  return null;
}

/** The next thing done with a Habit down: a man given a card, then a play, then the fullest spend. */
function next(s: GameState): Action {
  const all = legalActions(game, s).map((l) => l.action);
  const full = (a: Action): number => (a.t === "endTurn" ? parseSpendPayload(a.payload)!.spend.length : -1);
  return all.find((a) => a.t === "answer") ?? all.find((a) => a.t === "play") ?? all.reduce((best, a) => (full(a) > full(best) ? a : best));
}

/** Where a Habit's two forms part once it is down, or null: what he may do, or what comes of the same doing. */
function after(card: CardId, states: readonly GameState[]): string | null {
  for (const [i, s] of states.entries()) {
    const down = legalActions(game, holding(s, card, false)).find((l) => l.action.t === "play" && l.action.card === UID)?.action;
    if (down === undefined) continue;
    let [a, b] = [go(holding(s, card, false), down), go(holding(s, card, true), down)];
    const until = enc(s).turn + 3;
    for (let n = 0; n < 60; n++) {
      if (unmarked(a) !== unmarked(b)) return `state ${i}, ${n} on: what comes of it`;
      if (a === null || b === null || a.screen.screen !== "encounter" || a.screen.enc.outcome !== null || a.screen.enc.turn > until) break;
      const keys = (x: GameState) => legalActions(game, x).map((l) => l.key as string).sort().join("|");
      if (keys(a) !== keys(b)) return `state ${i}, ${n} on: legal actions`;
      const does = a.screen.enc.pending !== null ? answer(a) : next(a);
      [a, b] = [go(a, does), go(b, does)];
    }
  }
  return null;
}

describe("lint 13: every upgraded face behaves differently from its base in a state a real case reaches", () => {
  const states = reachedStates();

  it("the states cover every case, an optional step open, a rival and a window with cards in it", () => {
    expect(new Set(states.map((s) => enc(s).caseId)).size).toBe(Object.keys(noir.content.cases).length);
    expect(states.some((s) => enc(s).progress.optional?.filled === false)).toBe(true);
    expect(states.some((s) => enc(s).progress.meter !== null)).toBe(true);
    expect(states.some((s) => enc(s).piles.window.length > 0)).toBe(true);
  });

  it.each(playable.map((c) => [c.name, c.id, c.type] as const))("%s", (_name, id, type) => {
    const told = difference(id, states) ?? (type === "habit" ? after(id, states) : null);
    expect(told, "no reachable state tells the upgrade from the base").not.toBeNull();
  });
});
