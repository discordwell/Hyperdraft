// A position set up by hand (`--positions FILE`): a fight with this deck, this hand and these relics, to see whether a
// player finds what is there to be done. With a `line`, the same position is played a second time by that line, turn by
// turn, and by the player from where it ends: what the line is worth, beside what the player did of itself.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { CardId, CaseId, Game, GameState, Observation, RelicId } from "@yard/core";
import type { Bot, Decision } from "../src/bots.ts";
import { encounterState } from "../src/bot.ts";
import type { PublicModel } from "../src/model.ts";
import { buttonKey } from "./acts.ts";
import { cardNamed } from "./kit-record.ts";

export type Position = {
  readonly id: string;
  /** The fight's id, and the act of the run it is fought in (default 1). */
  readonly case: string;
  readonly act?: number;
  /** The day of the act: in a case that grows (core `CaseDef.grows`) whoever is there has more health the later it is. Absent, the first. */
  readonly day?: number;
  /** Cards by id, a "+" after one for each tier it is better, as a row of a run names them. */
  readonly deck: readonly string[];
  readonly relics?: readonly string[];
  /** The first hand, out of the deck; absent, it is dealt. */
  readonly hand?: readonly string[];
  readonly hp?: number;
  /** What a run's modules had gathered by then (`run.mech` of a saved state: a blessing taken, what a relic has eaten); absent, nothing. */
  readonly mech?: GameState["run"]["mech"];
  /** The foes' health, in their order; absent, their own. */
  readonly foes?: readonly number[];
  /** It is left after so many turns; absent, the fight is played out. */
  readonly turns?: number;
  /**
   * The line: for each turn what is done in order, cards by id and buttons as a row of `--acts` names them, a foe's place
   * after "@" where it is not the first that can be aimed at. Where a game lays its cards at the turn's end, "end " and
   * then its payload with each card's id in its number's place ("end wall@1,pick@2"). "..." leaves the rest of the turn to
   * the player.
   */
  readonly line?: readonly (readonly string[])[];
};

const plain = (c: string): string => c.replace(/\++$/, "");

type Setup = Omit<Parameters<typeof core.initialRun>[1], "seed" | "forced" | "gold"> & { readonly caseId: CaseId; readonly act: GameState["run"]["act"]; readonly day?: number };

/** The fight as the build's own `encounterState` begins it, in a run whose modules hold `mech`: they look at it as the fight starts. */
function withMech(game: Game, { caseId, act, day, ...setup }: Setup, mech: GameState["run"]["mech"], seed: number): GameState {
  const run = core.initialRun(game, { ...setup, seed: core.seed(seed), forced: {}, gold: 99 });
  run.act = act;
  if (day !== undefined) run.day = day;
  run.mech = { ...run.mech, ...structuredClone(mech) };
  const state: GameState = { schema: core.SCHEMA, contentHash: core.contentHash(game.content), run, screen: { screen: "board" } };
  core.startEncounter({ game, state, log: core.createLog(false) }, { caseId, soured: false, street: core.caseDef(game.content, caseId).street ? { act, day: day ?? 2 } : null });
  return state;
}

export function stateOf(game: Game, p: Position, seed: number, difficulty: "regular" | "hard"): GameState {
  const { cards, relics, cases } = game.content;
  const strange = [...p.deck.map(plain).filter((c) => !Object.hasOwn(cards, c)), ...(p.relics ?? []).filter((r) => !Object.hasOwn(relics, r)), ...(Object.hasOwn(cases, p.case) ? [] : [p.case])];
  if (strange.length > 0) throw new Error(`position ${p.id}: this build has no ${strange.join(", ")}`);
  const deck = p.deck.map((c) => cardNamed(game, c));
  const setup = { caseId: p.case as CaseId, difficulty, soured: false, deck, relics: (p.relics ?? []) as readonly RelicId[], flags: [], hp: p.hp ?? game.content.economy.maxHp, act: (p.act ?? 1) as GameState["run"]["act"], ...(p.day === undefined ? {} : { day: p.day }) };
  const state = p.mech === undefined ? encounterState(game, setup as unknown as Parameters<typeof encounterState>[1], seed) : withMech(game, setup, p.mech, seed);
  if (state.screen.screen !== "encounter") throw new Error(`position ${p.id}: the fight is over as it begins`);
  const { enc } = state.screen;
  if (p.hand !== undefined) {
    const all = [...enc.piles.hand.map((h) => h.uid), ...enc.piles.window, ...enc.piles.unseen];
    const hand = p.hand.map((c) => {
      const i = all.findIndex((uid) => state.run.deck[uid]?.card === plain(c));
      if (i < 0) throw new Error(`position ${p.id}: the hand's ${c} is not in the deck`);
      return all.splice(i, 1)[0]!;
    });
    const seen = enc.piles.window.length;
    enc.piles.hand = hand.map((uid) => ({ uid, paired: false }));
    enc.piles.window = all.slice(0, seen);
    enc.piles.unseen = all.slice(seen);
  }
  p.foes?.forEach((hp, i) => {
    const e = enc.enemies[i];
    if (e !== undefined) e.hp = hp;
  });
  return state;
}

/** `inner`, but the line first. A card of it that cannot be played is passed over. */
export class ByLine implements Bot {
  readonly name: string;
  private readonly inner: Bot;
  private readonly line: readonly (readonly string[])[];
  private at = { turn: 0, next: 0 };

  constructor(inner: Bot, line: readonly (readonly string[])[]) {
    this.inner = inner;
    this.line = line;
    this.name = `${inner.name}, by a line`;
  }

  reset(): void {
    this.inner.reset();
    this.at = { turn: 0, next: 0 };
  }

  sees(state: GameState): void {
    (this.inner as { sees?(s: GameState): void }).sees?.(state);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const { screen } = obs;
    if (screen.view !== "encounter") return this.inner.decide(obs, model);
    if (screen.turn !== this.at.turn) this.at = { turn: screen.turn, next: 0 };
    const acts = this.line[screen.turn - 1];
    // What a card of the line asks is the player's to answer.
    if (acts === undefined || !obs.legal.some((l) => l.action.t === "endTurn")) return this.inner.decide(obs, model);
    while (this.at.next < acts.length) {
      const said = acts[this.at.next++]!;
      if (said === "...") {
        this.at.next--;
        return this.inner.decide(obs, model);
      }
      if (said.startsWith("end ")) return { key: core.actionKey({ t: "endTurn", payload: laying(said.slice(4), screen.hand) }), steps: 0, search: null };
      const [what, foe] = said.split("@") as [string, string?];
      const ways = obs.legal.filter(({ action: a }) => (a.t === "play" ? screen.hand.some((c) => c.uid === a.card && c.card === plain(what)) : a.t === "mech" && buttonKey(a) === what));
      const aimed = foe === undefined ? ways[0] : ways.find(({ action: a }) => a.t === "play" && a.target === screen.enemies[Number(foe) - 1]?.uid);
      if (aimed !== undefined) return { key: aimed.key, steps: 0, search: null };
    }
    const end = obs.legal.find((l) => l.action.t === "endTurn")!;
    return { key: end.key, steps: 0, search: null };
  }
}

/** The payload with a card of the hand in place of each card's id, none twice. What the hand has not is left out. */
function laying(said: string, hand: readonly { readonly uid: number; readonly card: string }[]): string {
  const left = [...hand];
  return said.split(",").flatMap((part) => {
    const [, id, where] = /^\s*(\w+)(.*?)\s*$/.exec(part)!;
    const i = left.findIndex((c) => c.card === id);
    return i < 0 ? [] : [`${left.splice(i, 1)[0]!.uid}${where}`];
  }).join(",");
}

/** Each position as the player plays it, and by its line where it has one. */
export const asked = (ps: readonly Position[]): Position[] => ps.flatMap(({ line, ...p }) => [p, ...(line === undefined ? [] : [{ ...p, id: `${p.id} by the line`, line }])]);
