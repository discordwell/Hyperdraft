// The door to a fight of the core's engine (src/doors/core.ts), gone through as a player that thinks does: a key at a time.
// What it promises is said where it is made (src/fight-door.ts; BRIEF 5.172, 2026-12-25).

import type { CaseId, Game, GameState, RelicDef } from "@yard/core";
import { cloneState, createLog, encSim, enemyDef, legalAction, moveFor, observe, seed, showsNext, step } from "@yard/core";
import { describe, expect, it } from "vitest";
import { encounterState } from "../src/bot.ts";
import { gameRefOf, manifestOf } from "../src/cli.ts";
import { GAMES, coreDoor, fightsOf } from "../src/doors/core.ts";
import type { FightDoor, Key } from "../src/fight-door.ts";
import { loadGame, makeBot } from "../src/task.ts";

type At = { readonly game: Game; readonly door: FightDoor<GameState> };
const gameOf = async (id: string): Promise<At> => {
  const game = await loadGame(gameRefOf(manifestOf(id)));
  return { game, door: coreDoor(game, id) };
};

const hides = (r: RelicDef): boolean => r.passives.statics.some((x) => x.mod === "hideIntents");
/** A fight on Hard with a deck of fourteen of the game's cards, health for a long one, and what hides the foes' moves in Harrow. */
function opened(game: Game, kase: string, from: number): GameState {
  const { act } = game.content.cases[kase as CaseId]!;
  const deck = Object.values(game.content.cards).filter((c) => c.type !== "junk").slice(from, from + 14).map((c) => ({ card: c.id, upgraded: false }));
  return encounterState(game, { caseId: kase as CaseId, act, difficulty: "hard", soured: false, deck, relics: Object.values(game.content.relics).filter(hides).map((r) => r.id), flags: [], hp: 40 * game.content.economy.maxHp }, from + 1);
}

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  return s.screen.enc;
};
const pageOf = (game: Game, s: GameState): string => JSON.stringify(observe(game, s));
/** What is chosen where anything will do: the same every time the test runs. */
const dice = (n: number) => (of: number): number => (n = (Math.imul(n, 1103515245) + 12345) >>> 0) % 65_521 % of;

/** Keys as they come, a turn's end now and then, until `stop`; null where the fight ends first. */
function until({ door }: At, s: GameState, stop: (s: GameState) => boolean, roll = dice(7)): GameState | null {
  for (let i = 0; i < 120 && door.over(s) === null; i++) {
    if (stop(s)) return s;
    s = door.play(s, anyKey(door, s, roll));
  }
  return null;
}

function anyKey(door: FightDoor<GameState>, s: GameState, roll: (of: number) => number): Key {
  const keys = door.legal(s), plays = keys.filter((k) => !door.ends(k));
  const key = plays.length > 0 && roll(4) > 0 ? plays[roll(plays.length)]! : keys[roll(keys.length)]!;
  const more = door.ends(key) ? (door.longer?.(s, key) ?? []) : [];
  return more.length > 0 && roll(2) > 0 ? more[roll(more.length)]! : key;
}

const hiding = (s: GameState, game: Game): number[] => {
  const { screen } = observe(game, s);
  return screen.view === "encounter" ? screen.enemies.filter((e) => e.intentHidden === true).map((e) => e.uid) : [];
};
const movesOf = (s: GameState): string[] => encOf(s).enemies.map((e) => `${e.uid} ${e.intent?.action}`);

/**
 * The same page over another truth: other luck, the pile in another order, and somebody who hides his move further on in his
 * order and made to do that move again; null where nobody can be.
 */
function twinOf(game: Game, s: GameState): GameState | null {
  const page = pageOf(game, s);
  for (const uid of hiding(s, game)) for (const further of [1, 2, 3]) {
    const twin = cloneState(s, game), { enemies, piles, turn } = encOf(twin), e = enemies.find((x) => x.uid === uid)!;
    twin.run = { ...twin.run, seed: seed(99) };
    piles.unseen.reverse();
    const es = encSim({ game, state: twin, log: createLog(false) });
    for (let i = 0; i < further; i++) e.intent!.action = moveFor(es, { actor: "enemy", uid: e.uid }, enemyDef(game.content, e.enemy).pattern, e.cursor, turn + i);
    showsNext(es, e.uid, [e.intent!.action], 1);
    if (movesOf(twin).join() !== movesOf(s).join() && pageOf(game, twin) === page) return twin;
  }
  return null;
}

const DEALS = Array.from({ length: 24 }, (_, n) => n);

describe("a deal", () => {
  // Core's own guess at what is hidden (publicSample) left a foe in the smoke or the dark where he truly stood. Found
  // 2026-12-25 in the door's own deal: a move he was made to do again showed through, and a move he opens on in some
  // fights (the Coat Rack's), or that his own rule makes of his order's (the Hall Miners before the King), never came.
  it.each([["last-train", "a3_drovers"], ["delve", "delve_a1_mid_bear"], ["delve", "delve_fight_1"], ["delve", "delve_fight_20"], ["beast", "beast_a2_quiet_room"], ["beast", "beast_crates"], ["four-dollars", "big_sals_back_office"]])("%s, %s: hangs on the page and its number alone, and whoever hides his move may make any that the page allows", async (id, kase) => {
    const at = await gameOf(id), { game, door } = at;
    // Which fourteen cards get there changes with the game's cards.
    let s: GameState | null = null;
    for (let from = 0; s === null && from < 12; from++) s = until(at, opened(game, kase, from), (x) => encOf(x).piles.unseen.length > 2 && twinOf(game, x) !== null);
    if (s === null) throw new Error(`${kase}: nobody hides his move there`);
    const twin = twinOf(game, s)!;
    const deals = DEALS.map((n) => door.might(s, n));
    expect(DEALS.map((n) => door.might(twin, n))).toEqual(deals);
    for (const d of deals) expect(pageOf(game, d)).toBe(pageOf(game, s));
    expect(door.quick!(twin, 1)).toEqual(door.quick!(s, 1));
    expect(door.turns!(twin, 1, 4)).toEqual(door.turns!(s, 1, 4));
    const dealt = new Set(deals.flatMap(movesOf));
    for (const move of [...movesOf(s), ...movesOf(twin)]) expect(dealt).toContain(move);
    expect(new Set(deals.map((d) => encOf(d).piles.unseen.join())).size).toBeGreaterThan(1);
  });

  // Found 2026-12-25: a fight that is done but for a last blow stays open for any one man's, and a deal said whose.
  it("Harrow's last blow: nobody is told who is about to strike", async () => {
    const { game, door } = await gameOf("four-dollars");
    // Two men who take turns to strike and to do something else; the place of each in his order, 0 for the blow.
    const at = (places: readonly number[], from: number): GameState => {
      const s = opened(game, "down_number_nine", from), { enemies, progress } = encOf(s);
      for (const step of progress.beats.flatMap((b) => b.steps)) step.filled = true;
      enemies.forEach((e, i) => {
        e.intent!.action = enemyDef(game.content, e.enemy).pattern.actions[places[i]!]!.id;
        e.cursor.taken = places[i]! + 1;
        e.justIn = false;
      });
      return s;
    };
    // A hand by which the page says that somebody is about to.
    const from = Array.from({ length: 200 }, (_, n) => n).find((n) => pageOf(game, at([0, 1], n)) !== pageOf(game, at([1, 1], n)))!;
    const one = at([0, 1], from), other = at([1, 0], from);
    expect(pageOf(game, other)).toBe(pageOf(game, one));
    expect(DEALS.map((n) => door.might(other, n))).toEqual(DEALS.map((n) => door.might(one, n)));
  });

  // Found 2026-12-25: who of the three has the money hangs on the seed, so a deal gave it to another after the page had said who.
  it("Harrow's bag man: whoever is known to have the money has it", async () => {
    const at = await gameOf("four-dollars"), { game, door } = at;
    const known = (x: GameState): boolean => pageOf(game, x).includes("has_the_money");
    const from = DEALS.map((n) => {
      const s = opened(game, "the_bag_man_act2", n);
      for (const e of encOf(s).enemies) e.hp = 1;
      return until(at, s, known);
    }).find((x) => x !== null)!;
    for (const n of DEALS) expect(pageOf(game, door.might(from, n))).toBe(pageOf(game, from));
  });
});

// Found 2026-12-25: a search plays thousands of lines from one position, by keys that the page takes too.
it.each(GAMES)("%s: a line of keys ends where the game's own steps end, and leaves every position as it was", async (id) => {
  const { game, door } = await gameOf(id);
  const cases = Object.values(game.content.cases), roll = dice(3);
  for (const act of [1, 2, 3]) {
    const its = cases.filter((c) => c.act === act);
    let through = opened(game, its[roll(its.length)]!.id, act), own = through;
    for (let i = 0; i < 40 && door.over(through) === null; i++) {
      const key = anyKey(door, through, roll), was = structuredClone(through);
      const r = step(game, own, legalAction(game, own, key)!.action);
      if (!r.ok) throw new Error(`${key} was refused`);
      own = r.state;
      door.might(through, i);
      door.alike(through);
      const next = door.play(through, key);
      expect(through).toEqual(was);
      expect(next).toEqual(own);
      through = next;
    }
  }
});

it("Santa Claude: whoever plays a fight on keeps the presents for later, and opens one where he would die without", async () => {
  const { game, door } = await gameOf("santa");
  const openedBy = (s: GameState): number => {
    let n = 0;
    for (let i = 1; i < 100 && door.over(s) === null; i++)
      for (const key of door.quick!(s, i)) {
        if (door.over(s) !== null) break;
        n += Number(door.saves!(s).includes(key));
        s = door.play(s, key);
      }
    return n;
  };
  const fights = [...fightsOf(game, makeBot(game, { bot: "greedy" }), 5)].map(({ s }) => s).filter((s) => door.saves!(s).length > 0);
  expect(fights.map(openedBy)).toEqual(fights.map(() => 0));
  expect(Math.max(...fights.map((s) => openedBy({ ...s, run: { ...s.run, hp: 9 } })))).toBeGreaterThan(0);
});
