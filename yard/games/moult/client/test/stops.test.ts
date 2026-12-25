// The pages between the fights: the map, the shop, and what a fight or an oyster leaves her. All met by players, December 2026.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Size } from "./page.tsx";
import { boxAt, draw, encOf, fight, open, press } from "./page.tsx";

/** A run standing at the first stop of this kind, with this before her. */
function at(kind: string, screen: (run: GameState["run"]) => object, relics: readonly string[] = []): GameState {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", relics } as never), map = state.run.map!, stop = map.stops.find((s) => s.kind === kind)!.id;
  const run = { ...state.run, gold: 999, map: { ...map, at: stop, taken: [stop] } };
  return { ...state, run, screen: screen(run) } as GameState;
}
const reward = (choice: string, options: readonly unknown[]) => () => ({ screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false });

// All the stops of the next row were lit alike, and none said that the climb costs her health (23).
it("in Climbing Irons a stop that only a climb leads to says what that costs, and no other does", () => {
  for (let n = 1; n <= 3; n++) {
    const fresh = newRun(game, { seed: seed(n), difficulty: "hard" }), map = fresh.run.map!, from = map.stops.find((s) => s.row === 0 && s.kind === "fight")!;
    const dear = (relics: readonly string[]): readonly string[] => {
      const page = draw(open({ ...fresh, run: { ...fresh.run, relics, map: { ...map, at: from.id, taken: [from.id] } } } as unknown as GameState));
      return page.split('data-stop="').slice(1).flatMap((x) => (x.includes("m-climb") ? [x.slice(0, x.indexOf('"'))] : [])).sort();
    };
    expect([dear(["irons"]), dear([])], `seed ${n}`).toEqual([map.stops.filter((s) => s.row === 1 && !from.to.includes(s.id)).map((s) => s.id).sort(), []]);
  }
});

// A press bought a relic unread, twice; a hold on a jar said its price alone (23); the fifth card hung behind the tabs of the leaf (24).
it.each(["phone", "small", "desk"] as const)("in the shop every thing is on the leaf and says what it does, and no first press on a phone buys: %s", (size: Size) => {
  const store = open(at("shop", (run) => ({ screen: "fence", stock: rollFenceStock(game, run) }))), page = draw(store, size), can = store.getSnapshot().legal.filter((l) => /^buy|^mech:moult:jar/.test(l.key)).length;
  const wares = (page.match(/<button[^>]*class="m-(?:hangs|lies)[^>]*>/g) ?? []), says = size === "desk" ? /data-tip-line="[^"]{9,}"/ : /aria-description="[^"]{9,}"/, ends = [...page.matchAll(/class="m-(?:on-cord|lies)[^>]*?left:([\d.]+)px;width:([\d.]+)px/g)].map((m) => Number(m[1]) + Number(m[2]));
  expect([wares.length, wares.filter((x) => x.includes("data-action-key")).length]).toEqual([can, size === "desk" ? can : 0]);
  expect(wares.filter((x) => !says.test(x))).toEqual([]);
  expect(Math.max(...ends)).toBeLessThanOrEqual(boxAt(size).size.w);
});

// The oyster lay over the way on after a hard fight (23).
it.each(["desk", "phone"] as const)("the oyster is open on the page of an oyster and on no other: %s", (size) => {
  const page = (kind: string, choice: string, options: readonly string[]): boolean => draw(open(at(kind, reward(choice, options))), size).includes("chest-");
  expect([page("chest", "prizeRelic", ["sinkers", "steel", "aniseed"]), page("hard", "eliteRelic", ["sinkers"]), page("last", "bossRelic", ["sinkers", "steel", "aniseed"])]).toEqual([true, false, false]);
});

// With "Your cards cost nothing" beside it a card was offered at 2 (23).
it("with Everything Must Go a card costs nothing on every page she sees one", () => {
  const costs = (relics: readonly string[]) => {
    const { run, screen } = open(at("fight", reward("card", ["crusher", "brace", "bigger"].map((card) => ({ card, tier: 0 }))), relics)).getSnapshot().obs!;
    return new Set([...(screen.view === "reward" && screen.choice.choice === "card" ? screen.choice.options : []), ...run.deck].map((c) => c.cost));
  };
  expect(costs([]).size).toBeGreaterThan(1);
  expect(costs(["fare"])).toEqual(new Set([0]));
});

// The jar was hers before what she had was counted, and she found it in the bar (23).
it("the page after a fight names the jar that lay there", () => {
  const state = fight("a1_watchman", { cards: "cut cut cut cut cut", relics: ["creel"] });
  Object.assign(state.run, { favors: ["chalk"], hp: 40 });
  encOf(state).enemies[0]!.hp = 1;
  const store = open(state);
  press(store, "play");
  const jars = store.getSnapshot().obs!.run.favors!;
  expect(jars).toHaveLength(2);
  expect(draw(store)).toContain(`And a jar: ${jars[1]!.name}`);
});
