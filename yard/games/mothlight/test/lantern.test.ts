import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, mechOfferCards, relicPool, rewardCards } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { begin, enc, fight, flame, legal, page, play, quiet, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold"];
/** The Flame the next fight starts with: the lantern's. */
const lit = (won: GameState): boolean => flame(begin(structuredClone(won), "1_mast")) > 0;

// KEEP 13 (2026-12-25): the one rule of the game. The lantern once went out when Bleeding or a set blow won after a turn that ended on exactly 1.
it("a fight won on exactly 1 energy keeps the lantern lit, however it is won, and won on any other the light goes out", () => {
  const weak = (energy: number, bleeding = 0) => {
    const s = withEnergy(fight(["ripples", "firefly", "beam", ...FILL], { room: "1_shore", lit: 2, foes: [1] }), energy);
    enc(s).enemies[0]!.statuses.bleeding = bleeding;
    return s;
  };
  const wins: Record<string, (energy: number) => GameState> = {
    "by a free card": (energy) => play(weak(energy), "play:2:e1"),
    "by a card that costs 1": (energy) => play(weak(energy + 1), "play:3:e1"),
    "by Bleeding": (energy) => play(weak(energy, 5), "endTurn:"),
    "by a blow set before": (energy) => { const s = play(quiet(fight(["ripples", ...FILL, ...FILL], { room: "1_shore", lit: 2 })), "play:1"); enc(s).enemies[0]!.hp = 1; return play(withEnergy(s, energy), "endTurn:"); },
  };
  for (const [how, win] of Object.entries(wins)) for (const energy of [0, 1, 2, 3]) {
    const won = win(energy);
    expect(won.screen.screen, how).not.toBe("encounter");
    expect(lit(won), `${how}, on ${energy}`).toBe(energy === 1);
  }
});

// KEEP 16 (2026-12-24): "This leads to optimal play being unfun." Whoever can win does not stay for what the run keeps.
it("no card and no relic gives health, buttons, cards or relics to the run before the fight is won", () => {
  const kept = ({ run }: GameState) => ({ health: run.hp, most: run.maxHp, buttons: run.gold, relics: run.relics.length, cards: Object.values(run.deck).filter((c) => c.lifetime === "run").length });
  const better = (was: GameState, is: GameState) => { const a = kept(was), b = kept(is); return Object.keys(a).filter((k) => b[k as keyof typeof b] > a[k as keyof typeof a]); };
  const hurt = (s: GameState) => { s.run.hp -= 200; return s; };
  for (const { name, id } of Object.values(game.content.relics)) {
    let s = hurt(fight(["beam", "wake", "salt", "fold", "dust", "beam", "wake", "salt", "fold", "firefly"], { room: "1_steps", foes: [900], relics: [id.slice("moth_".length)], lit: 2 }));
    for (let turn = 0; turn < 3; turn++) for (const next of ["play:", "play:", "endTurn:"]) {
      const was = s, key = legal(s).find((k) => k.startsWith(next));
      if (key === undefined) continue;
      s = play(s, key);
      while (page(s).pending) s = play(s, legal(s)[0]!);
      expect(better(was, s), `${name}, turn ${turn + 1}`).toEqual([]);
    }
  }
  const base = withEnergy(hurt(fight(["fold", ...FILL, ...FILL], { room: "1_steps", foes: [900], lit: 2 })), 4);
  for (const { name, id } of Object.values(game.content.cards)) for (const tier of [0, 1]) {
    const was = cloneState(base);
    Object.assign(was.run.deck[1 as never]!, { card: id, tier });
    const key = legal(was).find((k) => `${k}:`.startsWith("play:1:"));
    if (key === undefined) continue;
    let s = play(was, key);
    while (page(s).pending) s = play(s, legal(s)[0]!);
    expect([...better(was, s), ...better(was, play(s, "endTurn:"))], name).toEqual([]);
  }
});

// KEEP 32 (2026-12-23): a run met 5 energy with 3 cards in hand, and was over in that first turn.
it("the dark takes no card from a hand that a relic has made short, and nothing from whoever holds the Dark Lantern", () => {
  const starts = (at: number, ...relics: string[]) => {
    const p = page(fight([...FILL, ...FILL, ...FILL, ...FILL], { room: "2_pier", lit: at, relics }));
    return { hand: p.hand.length, foesFlame: Math.max(...p.enemies.map((e) => e.statuses["grit"] ?? 0)) };
  };
  const dark = starts(0), bright = starts(1);
  expect(dark.hand).toBeLessThan(bright.hand);
  expect(dark.foesFlame).toBeGreaterThan(bright.foesFlame);
  for (const relics of [["clock"], ["candle"], ["clock", "candle"], ["clock", "owl"]]) expect(starts(0, ...relics).hand, relics.join(" and ")).toBeGreaterThanOrEqual(dark.hand);
  const holder = starts(0, "dark");
  expect(holder.hand).toBeGreaterThanOrEqual(bright.hand);
  expect(holder.foesFlame).toBe(bright.foesFlame);
});

// KEEP 41 (2026-12-24).
it("a Dark Lantern run is offered nothing that needs a light, and Act 1 no second half of a pair that breaks the game", () => {
  const all = rewardCards(game), offered = (act: 1 | 2, deck: string[], relics: string[] = []) => mechOfferCards(game, { ...fight([...deck, ...FILL], { relics }).run, act }, all).map((c) => c.name);
  for (const name of ["Leave a Light On", "Blow Out the Lamp", "Lightkeeper"]) expect([offered(1, []).includes(name), offered(1, [], ["dark"]).includes(name)], name).toEqual([true, false]);
  const relics = relicPool(game, fight(FILL, { relics: ["dark"] }).run, ["common", "uncommon", "rare", "boss"]).map((r) => game.content.relics[r]!);
  expect(relics.filter((r) => /your lantern/.test(r.says ?? "")).map((r) => r.name)).toEqual([]);
  for (const [held, other] of [["ashmoths", "Tinderbox"], ["ashmoths", "Daybreak"], ["ashmoths", "Flying Cinders"], ["tinder", "Ash Moths"]] as const) {
    expect([offered(1, []), offered(1, [held]), offered(2, [held])].map((names) => names.includes(other)), `${held} and ${other}`).toEqual([true, false, true]);
  }
});
