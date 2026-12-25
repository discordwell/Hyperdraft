// The two players the kit has for a table beside a change: the blind first run (src/blind.ts), and the player told what
// the cards are worth (src/known-cards.ts), on the made-up game of the map; each by itself, and as a command asks for it.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { EncSim, GameState, LegalAction } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { makeBot, parseFlags, publicModel, splitFlags } from "../src/index.ts";
import { BlindBot, fullest } from "../src/blind.ts";
import { HabitBot } from "../src/habits.ts";
import type { Laid, PlayedRow } from "../src/kit-play.ts";
import { playerOf } from "../src/kit-play.ts";
import { KnownCardsBot, readKnownCards } from "../src/known-cards.ts";
import { testDir } from "../../tmp/src/test.ts";
import { game } from "../../../games/stub-map/content/index.ts";

/** Plays a run to its end, and shows each state with the legal actions and the one taken. */
function played(n: number, bot: Bot, see: (s: GameState, legal: readonly LegalAction[], took: LegalAction) => void): GameState {
  let s = newRun(game, { seed: seed(n), difficulty: "hard" });
  bot.reset();
  while (s.screen.screen !== "over") {
    const obs = observe(game, s);
    const took = legalAction(game, s, bot.decide(obs, publicModel(game, s)).key)!;
    see(s, obs.legal, took);
    const r = step(game, s, took.action);
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return s;
}

describe("the blind player", () => {
  it("plays the leftmost card it can pay for at the first foe, ends the turn only when none is left, and answers all else with the first answer", () => {
    let plays = 0;
    let ends = 0;
    for (const n of [1, 2, 3])
      played(n, new BlindBot(game), (s, legal, { key, action }) => {
        if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) return expect(key).toBe(legal[0]!.key);
        const { piles, enemies } = s.screen.enc;
        const may = (uid: number) => legal.flatMap(({ action: a }) => (a.t === "play" && a.card === uid ? [a] : []));
        const leftmost = piles.hand.find((c) => may(c.uid).length > 0);
        if (leftmost === undefined) {
          expect(action.t).toBe("endTurn");
          ends++;
          return;
        }
        const targets = may(leftmost.uid).map((a) => a.target);
        const first = targets.includes(null) ? null : enemies.find((e) => targets.includes(e.uid))!.uid;
        expect(action).toEqual({ t: "play", card: leftmost.uid, target: first });
        plays++;
      });
    expect(Math.min(plays, ends)).toBeGreaterThan(20);
  });

  it("fills what the turn's end takes, a card at a time from the left, and takes the first end where none holds a card", () => {
    // A row of three places for a hand of a, b and c, and a swap that adds no card.
    const row = (p: string): string[] => p.split(",").filter((x) => x !== "");
    const grow = (_: EncSim, p: string): string[] => [row(p).reverse().join(), ...["a", "b", "c", "d"].filter((c) => !p.includes(c) && row(p).length < 3).map((c) => [...row(p), c].join())];
    const module = { cards: (p: string) => row(p) as never, search: { seeds: () => [], grow } };
    const none = null as unknown as EncSim;
    expect(fullest(module, none, ["", "b", "c"])).toBe("b,a,c");
    expect(fullest({ ...module, search: { seeds: () => [] } }, none, ["", "a", "a,b", "a,c"])).toBe("a,b");
    expect(fullest({ cards: () => [], search: { seeds: () => [] } }, none, ["press", "hold"])).toBe("press");
  });
});

describe("the player who knows the cards", () => {
  const greedy = (): Bot => makeBot(game, parseFlags(splitFlags("--game stub-map --bot greedy")).spec);
  /** What a run took at each reward, of what it was offered. */
  const rewards = (bot: Bot): { offered: string[]; took: string | null }[] => {
    const out: { offered: string[]; took: string | null }[] = [];
    for (const n of [1, 2, 3, 4])
      played(n, bot, (s, legal, { action }) => {
        if (s.screen.screen !== "reward" || (action.t !== "takeCard" && action.t !== "skipCard")) return;
        out.push({ offered: legal.flatMap((l) => (l.action.t === "takeCard" ? [l.action.card] : [])), took: action.t === "takeCard" ? action.card : null });
      });
    return out;
  };

  it("takes the card worth the most of those offered, and none where none is worth as much as passing", () => {
    const cards = [...new Set(rewards(greedy()).flatMap((x) => x.offered))].sort();
    const worth = Object.fromEntries(cards.map((c, i) => [c, i]));
    const best = (offered: readonly string[]): string => offered.reduce((a, b) => (worth[b]! > worth[a]! ? b : a));
    for (const none of [-1, cards.length - 1.5, cards.length]) {
      const seen = rewards(new KnownCardsBot(greedy(), { v: 1, game: game.content.name, runs: 400, none, worth }));
      expect(seen.length).toBeGreaterThan(5);
      expect(seen.map((x) => x.took)).toEqual(seen.map(({ offered }) => (worth[best(offered)]! > none ? best(offered) : null)));
    }
  });

  // Stays: a table of one game is not read on another, 22 December 2026.
  it("reads its worths from a file, and refuses one found on another game", () => {
    const file = join(testDir("yard-known-"), "t.json");
    const table = { v: 1, game: game.content.name, runs: 400, none: 0, worth: {} };
    writeFileSync(file, JSON.stringify(table));
    expect(readKnownCards(file, game)).toEqual(table);
    writeFileSync(file, JSON.stringify({ ...table, game: "Another" }));
    expect(() => readKnownCards(file, game)).toThrow(/found on Another/);
  });
});

describe("asked for by name, as a command does", () => {
  const SEEDS = [1, 2, 3, 4, 5, 6];
  const rowsOf = async (player: string, laid: Laid = {}): Promise<PlayedRow[]> => {
    const p = await playerOf({ game: "stub-map", pack: { module: "yard/games/stub-map/content/index.ts", export: "game" }, player, laid });
    const rows: PlayedRow[] = [];
    for (const n of SEEDS) rows.push(await p.play({ seed: n, difficulty: "hard", salt: 0 }));
    return rows;
  };
  const fights = (rows: readonly PlayedRow[]) => rows.map((r) => r.fights.map((f) => [f.case, f.turns, f.hpOut]));

  // Stays: a player asked for by name is that one, 22 December 2026.
  it("blind is the blind player with the whole habits, and no player that searches", async () => {
    const by = (g: typeof game): Bot => new BlindBot(g);
    // The kit's salt 0 is the sim's own, 17: the habits roll the same in both.
    const own = SEEDS.map((n) => played(n, new HabitBot(game, by(game), "full", { salt: 17, make: by }), () => {}).run);
    const rows = await rowsOf("blind");
    expect(rows.map((r) => [r.act, r.day, r.deck.map((c) => c.replace("+", ""))])).toEqual(own.map((r) => [r.act, r.day, Object.values(r.deck).map((c) => c.card)]));
    expect(fights(rows)).not.toEqual(fights(await rowsOf("habits")));
  });

  it("told of one card far above the rest, a player takes it at every reward that offers it, and untold it does not", async () => {
    const offers = (rows: readonly PlayedRow[], id: string) => rows.flatMap((r) => r.cards.filter((c) => c.from === "reward" && c.offered.includes(id)));
    const untold = await rowsOf("--bot greedy");
    const passed = untold.flatMap((r) => r.cards.filter((c) => c.from === "reward")).flatMap((c) => c.offered.filter((id) => id !== c.took))[0]!;
    const cards = join(testDir("yard-told-"), "t.json");
    writeFileSync(cards, JSON.stringify({ v: 1, game: game.content.name, runs: 400, none: 0, worth: { [passed]: 1 } }));
    const told = offers(await rowsOf("--bot greedy", { cards }), passed);
    expect(told.length).toBeGreaterThan(0);
    expect(told.every((c) => c.took === passed)).toBe(true);
    expect(offers(untold, passed).every((c) => c.took === passed)).toBe(false);
  });
});
