// The players with a person's habits: `--habits bold`, by which games are tuned, and `--habits full`, who stands beside
// the search in every table (src/habits.ts, src/first-meeting.ts).

import { describe, expect, it } from "vitest";
import type { CardId, EnemyDef, Game, GameState, HubOffer, Mechanic, RunState, Sim } from "@yard/core";
import { enemyDef, legalAction, newRun, observe, relicId, seed, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { HabitBot, crossingAt, publicModel } from "../src/index.ts";
import { eitherRest, gifted, onMap, pick, player, stubMap, withModule } from "./habits-cases.ts";

/** Plays whole runs, one a seed, and shows each decision to `at`. */
function play(game: Game, bot: Bot, seeds: number, at: (s: GameState, key: string) => void): void {
  for (let n = 1; n <= seeds; n++) {
    let s = newRun(game, { seed: seed(n), difficulty: "hard" });
    bot.reset();
    while (s.screen.screen !== "over") {
      const { key } = bot.decide(observe(game, s), publicModel(game, s));
      at(s, key);
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error(`refused ${key}`);
      s = r.state;
    }
  }
}

// 22 December 2026: bold is the player it is laid on but for three choices, or a table of the two says nothing of habits.
it("bold betters its cards, goes in where it is hard, takes a gift with a catch, and else plays as the player under it", () => {
  const at = { rest: [eitherRest, onMap(eitherRest, "rest", ["fight"], 0.4)], hard: [stubMap, onMap(stubMap, "fight", ["rest", "elite"], 0.4)], gift: [gifted, onMap(gifted, "fight", ["fight", "rest"], 0.4)] } as const;
  const chosen = (flags: string) => Object.values(at).map(([g, s]) => pick(g, s, flags));
  expect(chosen("--bot greedy --habits bold")).toEqual(["offDuty:study", "travel:2b", "mech:gift:purse"]);
  for (const [i, own] of chosen("--bot greedy").entries()) expect(own).not.toBe(chosen("--bot greedy --habits bold")[i]);
  const under = player(eitherRest, "--bot greedy");
  play(eitherRest, player(eitherRest, "--bot greedy --habits bold"), 2, (s, key) => {
    const obs = observe(eitherRest, s);
    if (crossingAt(eitherRest, obs) === null) expect(key).toBe(under.decide(obs, publicModel(eitherRest, s)).key);
  });
});

describe("the whole habits", () => {
  // 23 December 2026, Pelagic: its cards got other words and no other rules, and the twenty starts went another way.
  it("choose the same where a card or a trophy is told in other words", () => {
    const other = player(eitherRest, "--bot greedy --habits full");
    const again = <T extends { readonly text: string }>(things: readonly T[]): T[] => things.map((t) => ({ ...t, text: `In other words: ${t.text}` }));
    play(eitherRest, player(eitherRest, "--bot greedy --habits full"), 3, (s, key) => {
      if (s.screen.screen === "encounter") return;
      const obs = observe(eitherRest, s);
      expect(other.decide({ ...obs, run: { ...obs.run, deck: again(obs.run.deck), relics: again(obs.run.relics) } }, publicModel(eitherRest, s)).key).toBe(key);
    });
  });

  // 23 December 2026, Last Train's auctions: each "Sell" gave money and could be left, so card after card went as a gift.
  // 22 December 2026: a gift that stays on offer was taken again at every stop.
  it("take a gift once, and no trade for one", () => {
    const sale = withModule({ ...stubMap, content: { ...stubMap.content, relics: { cup: { id: relicId("cup"), name: "Cup", rarity: "common", passives: { triggers: [], statics: [] } } } } } as unknown as Game, {
      id: "sale",
      hub: {
        menu: (_g: Game, run: RunState): HubOffer[] => [
          ...Object.keys(run.deck).map((uid) => ({ payload: `card:${uid}`, name: `Sell card ${uid}`, price: "20 gold", gives: "20 gold" })),
          ...run.relics.map((id) => ({ payload: `relic:${id}`, name: `Sell ${id}`, price: "50 gold", gives: "50 gold" })),
          { payload: "purse", name: "A Purse", price: "all but 1 health", gives: "1000 gold" },
        ],
        apply: ({ state: { run } }: Sim, _s: unknown, payload: string) => {
          const [what, id] = payload.split(":");
          if (what === "card") delete run.deck[Number(id) as keyof typeof run.deck];
          if (what === "relic") run.relics = [];
          run.gold += what === "purse" ? 1000 : 20;
          return null;
        },
        leave: { worth: () => -1 },
      },
    } as unknown as Partial<Mechanic> & { readonly id: string });
    const onward: Bot = { name: "onward", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => l.action.t === "travel") ?? obs.legal[0]!).key, steps: 0, search: null }) };
    const at = onMap(sale, "fight", ["fight", "rest"], 1);
    const bot = new HabitBot(sale, onward, "full", { make: () => onward });
    const goes = (gold: number): string => {
      const s = { ...at, run: { ...at.run, gold, relics: [relicId("cup")] } };
      return bot.decide(observe(sale, s), publicModel(sale, s)).key;
    };
    expect([goes(0), goes(1000)]).toEqual(["mech:sale:purse", expect.stringMatching(/^travel:/)]);
  });

  /** Guards played in a run's first fight and after it, against foes whose hits go past Block by a rule in their data. */
  const guards = (module: string, says: "nothing" | "a trait" | "a mark"): readonly [boolean, number] => {
    const [id, dummy] = Object.entries(stubMap.content.enemies)[0]! as [string, EnemyDef];
    const swing = { ...dummy.pattern.actions[0], effect: [{ op: "attack" as const, amount: 9, times: 1, ...(says === "a mark" ? { flags: ["sly"] } : {}) }] };
    const foe = { ...dummy, pattern: { ...dummy.pattern, actions: [swing], then: { kind: "cycle", order: [swing.id] } }, mech: { [module]: says === "a mark" ? { own: { word: "sly" } } : { sly: true } }, ...(says === "a trait" ? { traits: [{ id: "sly", name: "Sly", says: "Its hits go past Block." }] } : {}) } as EnemyDef;
    const other: EnemyDef = { ...dummy, id: "scaffold_other" as EnemyDef["id"], mech: { [module]: {} } };
    const game = withModule({ ...stubMap, content: { ...stubMap.content, enemies: { [id]: foe, [other.id]: other } } } as Game, {
      id: module,
      hitWords: (_g, flag) => (flag === "sly" ? "Sly" : null),
      beforeBlock: (es, _s, hit) => {
        const from = hit.source.src === "enemy" ? es.enc.enemies.find((e) => hit.source.src === "enemy" && e.uid === hit.source.enemy) : undefined;
        return { pass: hit.amount, block: from === undefined || (!hit.flags.includes("sly") && (enemyDef(es.game.content, from.enemy).mech?.[module] as { sly?: true }).sly !== true) };
      },
    });
    const n = [0, 0];
    play(game, player(game, "--bot t2 --beam 2 --max-nodes 4 --habits full"), 2, (s, key) => {
      if (s.screen.screen !== "encounter" || !key.startsWith("play:")) return;
      if ((s.run.deck[Number(key.split(":")[1]) as never] as { card: CardId }).card.endsWith("guard")) n[s.run.closed.length === 0 ? 0 : 1]!++;
    });
    return [n[0]! > 0, n[1]!];
  };

  // The promise that a player goes by what the page shows, 23 December 2026: a rule the page does not say is met first.
  // 24 December 2026, Last Train: its badges said what a foe brings, and the player walked into it for a whole fight.
  // 23 December 2026, Pelagic: a rule that looked for its mark in a foe's moves, shown to the player without it, never ended.
  it("do not know a foe's rule the page does not tell till a fight with it is over, and know one it tells", () => {
    expect([guards("sea", "nothing"), guards("sea", "a trait"), guards("train", "nothing"), guards("sea", "a mark")]).toEqual([[true, 0], [false, 0], [false, 0], [false, 0]]);
  });

  // 22 December 2026: the game refused a card aimed at a foe no card can be aimed at, which the page does not say, and the
  // run stopped with an error.
  it("find a rule out from a play the game refuses, and play on", () => {
    const [id, dummy] = Object.entries(stubMap.content.enemies)[0]! as [string, EnemyDef];
    const shy: EnemyDef = { ...dummy, id: "scaffold_shy" as EnemyDef["id"], hp: 6, mech: { sea: { shy: true } } };
    const cases = Object.fromEntries(Object.entries(stubMap.content.cases).map(([k, c]) => [k, { ...c, enemies: [{ ...c.enemies[0]!, enemy: shy.id }, ...c.enemies] }]));
    const { mechanics } = stubMap.rules;
    const aimable: Mechanic["aimable"] = (es, _s, uid) => (enemyDef(es.game.content, es.enc.enemies.find((e) => e.uid === uid)!.enemy).mech?.["sea"] as { shy?: true } | undefined)?.shy !== true;
    const game = { ...stubMap, content: { ...stubMap.content, cases, enemies: { [id]: dummy, [shy.id]: shy } }, rules: { ...stubMap.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, aimable } } } } as Game;
    play(game, player(game, "--bot t2 --habits full"), 1, () => {});
  });
});
