// 2026-12-23, the coordinator: "each trophy is good by itself in most decks. What it does with one certain card or kind is on
// top of that." The deck he starts with stands for any deck here: it holds no card any trophy was made for.

import { describe, expect, it } from "vitest";
import { relicPool, relicText, newRun, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { PLAIN, TROPHIES, TROPHY_NUMBERS } from "../content/relics.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { TROPHY_KEYS } from "../mechanics/types.ts";
import { moves, played, roomsOf } from "./helpers/trophy-moves.ts";

const textOf = (k: TrophyKey): string => relicText({ game, combat: null }, game.content.relics[trophyId(k)]!);

describe("a trophy by itself", { timeout: 1_200_000 }, () => {
  const fights = roomsOf(1).map((room, i) => played(room, 1 + i));
  const share = (k: TrophyKey): number => fights.filter((f) => moves(k, f)).length / fights.length;

  it("does its plain use for the deck he starts with, in most fights of Act 1", () => {
    // A fight won unhurt, a calm, another thing loose beside the one aimed at and panic to spare come in fewer.
    const seldom: readonly TrophyKey[] = ["double", "echo_chamber", "night_light"];
    const idle = ([...Object.keys(PLAIN), "chalk"] as TrophyKey[]).map((k) => [k, share(k)] as const).filter(([k, x]) => x < (seldom.includes(k) ? 0.1 : 0.5));
    expect(idle).toEqual([]);
  });

  it("says every number of its plain use on its face", () => {
    for (const [k, u] of Object.entries(PLAIN) as [TrophyKey, Readonly<Record<string, unknown>>][]) {
      const numbers = Object.entries(u).flatMap(([what, n]) => (typeof n === "number" && !(what === "draw" && n === 1) && what !== "spook" ? [k === "bedtime" ? n + 1 : k === "seekers_lamp" && n === 1 ? TROPHY_NUMBERS.seekers_lamp.times : n] : []));
      for (const n of numbers) expect(textOf(k), k).toMatch(new RegExp(`\\b${n}\\b`));
    }
  });

  it("says it in twenty words, but for a boss's, which has a price to say, and Everything Must Go, which names three cards", () => {
    const long = TROPHY_KEYS.filter((k) => TROPHIES[k].rarity !== "boss" && k !== "must_go" && textOf(k).split(/\s+/).length > 20);
    expect(long.map(textOf)).toEqual([]);
  });

  it("is offered to any run, whatever it holds, from the act it comes in", () => {
    const { run } = newRun(game, { seed: seed(1), difficulty: "hard" });
    const at = (act: 1 | 2 | 3): ReadonlySet<string> => new Set((["common", "uncommon", "rare", "boss"] as const).flatMap((r) => relicPool(game, { ...run, act }, [r])));
    for (const act of [1, 2, 3] as const) expect(TROPHY_KEYS.filter((k) => !at(act).has(trophyId(k)) && (game.content.relics[trophyId(k)]!.acts ?? [act]).includes(act)), `Act ${act}`).toEqual([]);
  });

  // The coordinator, 2026-12-23: a pair that breaks the game stays as strong as it is, and "the two halves are met in different acts".
  it("is met in another act than the one it breaks the game with", () => {
    const pairs: readonly (readonly [TrophyKey, TrophyKey])[] = [
      ["gaffer", "must_go"],
      ["prize_wheel", "must_go"],
      ["gift_bag", "prize_wheel"],
      ["name_tags", "collector_shelf"],
      ["double", "teleprompter"],
      ["whistle", "popper"],
      ["padded", "popper"],
      ["bedtime", "blackout"],
    ];
    const first = (k: TrophyKey): number => Math.min(...(TROPHIES[k].acts ?? [1]));
    for (const [a, b] of pairs) expect(first(b), `${a}, then ${b}`).toBeGreaterThan(first(a));
  });
});
