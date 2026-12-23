// What is told as coming when she ends her turn is what comes. The King's Tongue said 42 while she stood there in armour on
// the turn nobody may, and 82 came, for the order was only broken by ending the turn (2026-12-23). Every fight is played here
// at random, and each turn's blows are held against what the page said a moment before.

import { expect, it } from "vitest";
import type { GameEvent, GameState, EventBlock } from "../../../packages/core/src/index.ts";
import { createLog, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

// A big claw may be empty, and nobody tells her which before it lands.
const FIGHTS = Object.values(game.content.cases).filter((c) => !JSON.stringify(c).includes("chucker_out")).map((c) => c.id as string);

const flat = (blocks: readonly EventBlock[]): GameEvent[] => blocks.flatMap((b) => b.children.flatMap((c) => ("children" in c ? flat([c]) : [c])));

it.each(FIGHTS)("%s: what is told comes", (id) => {
  let state: GameState = newRun(game, { seed: seed(1), difficulty: "hard", relics: [], deck: Array.from({ length: 12 }, (_, i) => ({ card: i % 3 === 0 ? "cut" : "plate", upgraded: false })) } as never);
  Object.assign(state.run, { act: Number(id.slice(1, 2)), hp: 900, maxHp: 900 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: id as never, soured: false, street: null });
  let roll = 7919;
  for (let i = 0; i < 48 && state.screen.screen === "encounter"; i++) {
    const o = observe(game, state), does = o.legal.filter(({ action }) => action.t !== "endTurn");
    roll = (roll * 48271) % 2147483647;
    const { action } = i % 4 === 3 || does.length === 0 ? o.legal.find((l) => l.action.t === "endTurn")! : does[roll % does.length]!;
    const went = step(game, state, action);
    if (!went.ok) throw new Error(`refused: ${JSON.stringify(action)}`);
    if (action.t === "endTurn" && went.state.screen.screen === "encounter" && o.screen.view === "encounter" && o.screen.incoming !== null) {
      const came = flat(went.events).reduce((sum, e) => (e.e === "hit" && e.target.unit === "player" && e.attack ? sum + e.amount : sum), 0);
      expect(came, o.screen.enemies.map((e) => e.intent?.text).join(" / ")).toBe(o.screen.incoming.total + (o.screen.incoming.early?.total ?? 0));
    }
    state = went.state;
  }
});

// Loy in the Victualler said "it eats you for 50" and took 63, and a Deer Ked that stayed on said 5 a turn and took 4 (2026-12-23):
// a sign that names a blow has its number written beside the move's own.
const NAMED: readonly (readonly [foe: string, rule: string, number: string, move: string])[] = [
  ["ked", "stays", "n", "drinks"], ["antlion", "pit", "bite", "jaws"], ["victualler", "cooks", "eats", "eats"], ["loy_victualler", "cooks", "eats", "eats"],
  ["master_gunner", "loads", "n", "fires"], ["master_gunner", "lit", "n", "fires"], ["headsman", "worst", "n", "sways"], ["petitioner", "begs", "n", "sucks"],
  ["sac", "roots", "n", "feeds"], ["kings_leg", "scratches", "n", "scratches"], ["kings_tongue", "orders", "guards", "swells_g"],
  ["lord_claw", "levers", "n", "pulls"], ["lord_legs", "levers", "n", "pulls"], ["lord_head", "levers", "n", "pulls"],
];
it.each(NAMED)("%s, %s: the %s it names is what its %s takes", (foe, is, number, move) => {
  const def = game.content.enemies[foe as never]!, rules = (def.mech!["moult" as never] as unknown as { readonly rules: readonly Readonly<Record<string, unknown>>[] }).rules;
  const blows = def.pattern.actions.find((m) => (m.id as string) === move)!.effect.flatMap((op) => (op.op === "attack" ? [op.amount] : []));
  expect(blows).toContain(rules.find((r) => r["is"] === is)![number]);
});
it("and no foe that cooks her is left out of these", () => {
  const cooks = Object.values(game.content.enemies).filter((e) => JSON.stringify(e.mech ?? {}).includes('"is":"cooks"')).map((e) => e.id as string);
  expect(NAMED.filter(([, is]) => is === "cooks").map(([foe]) => foe)).toEqual(cooks);
});
