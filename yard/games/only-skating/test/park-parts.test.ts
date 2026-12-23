// The last boss's parts (mechanics/line/park.ts "its parts", spots4.ts, content/park-level.ts): it stands up again each
// time a landing puts it down, out of reach until her next turn, keeps the cards of that landing for a turn and hits her
// with them and with her hand. Fought on the pack's game, by what the page reads and what the fight then does.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight, foe } from "../content/keys.ts";
import { PARK, PARK_LEVEL } from "../content/park.ts";
import type { Kind } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, read } from "./helpers/fight.ts";
import { tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const HARD = PARK_LEVEL.hard;
const DECK = Array.from({ length: 30 }, () => "ollie");
type Tricks = readonly (readonly [points: number, kind: Kind])[];
/** `n` tricks that put down whatever stands. */
const huge = (n: number): Tricks => Array.from({ length: n }, (_, i) => [99_999, (["spin", "grind", "hands", "flip"] as const)[i % 4]!]);

/** The Receiver just out of Velvet, alone, a turn after it came: her turn, nothing of hers held, health to spare. */
function out(opts: { readonly difficulty?: "regular" | "hard"; readonly deck?: readonly string[] } = {}): GameState {
  const s = edit(game, unhurt(fightOf(game, fight(PARK), opts.deck ?? DECK, { act: 4, difficulty: "hard", ...opts })), (es) => {
    es.enc.enemies.splice(1);
    es.enc.enemies[0]!.hp = 1;
  });
  return endTurn(game, lands(tricksFor(s, [[5, "flip"]])), "ride").state;
}
const boss = (s: GameState) => read(game, s).enc.enemies.find((e) => e.enemy === foe("receiver"));
const uid = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const lands = (s: GameState): GameState => endTurn(game, s, `land:${uid(s)}`).state;
const held = (s: GameState): number[] => lineIn(game, s).seized.map((x) => x.uid);
const landOf = (s: GameState) => viewOf(s).lands.find((l) => l.foe === uid(s));
const goes = (s: GameState): boolean => legalActions(game, s).some((l) => l.key === `endTurn:land:${uid(s)}`);

describe("the last boss's parts", () => {
  it("stands up again after each landing that puts it down, whatever it dealt, and falls with the last", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const { parts } = PARK_LEVEL[difficulty];
      let s = out({ difficulty });
      const met: number[] = [];
      while (s.screen.screen === "encounter" && met.length < 10) {
        met.push(boss(s)!.hp);
        s = lands(tricksFor(s, huge(4)));
      }
      expect(met, difficulty).toEqual([...parts]);
      expect([s.screen.screen, s.run.hp > 0], difficulty).toEqual(["over", true]);
    }
  });

  it("makes its move in the turn it was put down, and that much harder than the last one", () => {
    const s = out();
    const shown = (observe(game, s).screen as unknown as { enemies: { intent: { parts: { part: string; perHit: number; times: number }[] } }[] }).enemies[0]!.intent.parts.find((p) => p.part === "hit")!;
    const next = lands(tricksFor(s, huge(1)));
    expect(s.run.hp - next.run.hp).toBeGreaterThanOrEqual(shown.perHit * (shown.times ?? 1) + HARD.card);
  });

  it("is out of a landing's reach from the moment it stands up until her next turn", () => {
    const s = tricksFor(out(), huge(1));
    expect(goes(s)).toBe(true);
    const up = edit(game, s, (es) => void (lineIn(game, es.state).rising = true));
    expect(goes(up)).toBe(false);
    expect(viewOf(up).lands).toEqual([]);
    expect(goes(tricksFor(endTurn(game, up, "ride").state, huge(1)))).toBe(true);
  });

  it("has every card of the landing for her next turn and no longer, and nobody else's landing", () => {
    const s = out();
    expect(held(s)).toEqual([]);
    const lined = tricksFor(s, huge(5));
    const cards = lineIn(game, lined).cards.map((c) => c.uid);
    const next = lands(lined);
    expect(held(next).sort()).toEqual([...cards].sort());
    const gone = (s: GameState): boolean[] => cards.map((c) => read(game, s).enc.piles.exhausted.includes(c as never));
    expect(gone(next)).toEqual(cards.map(() => true));
    const after = endTurn(game, next, "ride").state;
    expect(held(after)).toEqual([]);
    expect(gone(after)).toEqual(cards.map(() => false));
    // A landing that leaves it standing gives it nothing.
    expect(held(lands(tricksFor(s, [[5, "flip"]])))).toEqual([]);
  });

  it("hits her for each card it keeps and each in her hand, through any Block, as the button said; a landing that leaves it standing costs nothing", () => {
    const s = edit(game, out(), (es) => {
      es.enc.player.block = 5000;
      es.enc.enemies[0]!.block = 0;
    });
    const holding = (x: GameState, n: number): GameState => edit(game, x, (es) => void (es.enc.piles.hand = es.enc.piles.hand.slice(0, n).map((h, i) => ({ ...h, uid: (20 + i) as typeof h.uid }))));
    for (const [n, held] of [[1, 0], [3, 0], [1, 4], [9, 2]] as const) {
      const lined = holding(tricksFor(s, huge(n)), held);
      const cost = landOf(lined)!;
      expect(JSON.stringify(cost), String(n)).toContain(`for ${(n + held) * HARD.card}.`);
      expect(s.run.hp - lands(lined).run.hp, `${n} landed, ${held} held`).toBe((n + held) * HARD.card);
    }
    const small = tricksFor(s, [[5, "flip"]]);
    expect(JSON.stringify(landOf(small))).not.toContain("hits you with");
    expect(lands(small).run.hp).toBe(s.run.hp);
  });

  it("costs nothing to end it: the landing that fells the last part wins at the health she has", () => {
    const s = edit(game, out(), (es) => {
      lineIn(game, es.state).downs = HARD.parts.length - 1;
      es.run.hp = 1;
    });
    const won = lands(tricksFor(s, huge(12)));
    expect([won.run.hp > 0, won.screen.screen === "encounter"]).toEqual([true, false]);
  });

  // Regression, 2026-12-23: a deck whose whole line stays after a landing put the last boss down again each turn without a card played.
  it("leaves her nothing standing of the line that put it down, so no turn is won without a card", () => {
    const s = out({ deck: ["broken_record", ...DECK] });
    const stood = lands(tricksFor(s, [[5, "flip"], [5, "spin"]]));
    expect(lineIn(game, stood).cards.length, "a line that leaves it on its feet stays as it does anywhere").toBeGreaterThan(0);
    expect(lineIn(game, lands(tricksFor(s, huge(4)))).cards).toEqual([]);
  });

  it("gives a deck of one card that card back for the turn after", () => {
    let s = out({ deck: ["ollie"] });
    s = lands(tricksFor(s, huge(1)));
    expect(read(game, s).enc.piles.hand).toEqual([]);
    s = endTurn(game, s, "ride").state;
    expect(read(game, s).enc.piles.hand).toHaveLength(1);
  });

  it("shows how often it stands up yet, and with what", () => {
    const s = out();
    const up = viewOf(s).management.getsUp;
    expect(up).toEqual([{ uid: uid(s), with: HARD.parts[1], times: HARD.parts.length - 1 }]);
    const last = edit(game, s, (es) => void (lineIn(game, es.state).downs = HARD.parts.length - 1));
    expect(viewOf(last).management.getsUp).toEqual([]);
  });
});
