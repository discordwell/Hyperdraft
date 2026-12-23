// The trader's stall (2026-12-22; BRIEF 5.103, own.md; content/index.ts `fence`): a card of Wren's pays for one on it of the
// same rarity, which comes in the metal of the card given; a card of the first pack pays for a common with gold on top.
// The core's rule is held in packages/core/test/run/fence-trade.test.ts. Here: the pack's numbers, the words the text game
// says it in, and the players that measure the game, who must trade (a player that never does would measure another game).

import { describe, expect, it } from "vitest";
import type { GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { economyFaults, newRun, observe, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import { loadTable, runChoice } from "../../../packages/sim/src/index.ts";
import { fileURLToPath } from "node:url";
import { game } from "../content/index.ts";
import { wikiData } from "../wiki/index.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";

const table = loadTable(fileURLToPath(new URL("../players/run-policy.json", import.meta.url)));
const ECO = game.content.economy;

/** Wren at a stall with the first pack and `more` of the forge's `tier`, its stock `shelf` where given. */
function stall(more: readonly KindKey[], o: { readonly gold: number; readonly tier?: number; readonly shelf?: readonly KindKey[]; readonly n?: number }): GameState {
  const s = structuredClone(newRun(game, { seed: seed(o.n ?? 1), difficulty: "hard", deck: [...STARTER, ...more].map((k) => ({ card: kindId(k), upgraded: false })) }));
  for (const c of Object.values(s.run.deck)) if (more.some((k) => kindId(k) === c.card)) (c as { tier: number }).tier = o.tier ?? c.tier;
  s.run.gold = o.gold;
  s.run.fenceVisits = 1;
  const stock = rollFenceStock(game, s.run);
  if (o.shelf !== undefined) stock.cards = o.shelf.map((k) => ({ offer: { card: kindId(k), tier: 1 }, price: 0, sold: false }));
  s.screen = { screen: "fence", stock } as GameState["screen"];
  return s;
}
const trades = (s: GameState): readonly LegalAction[] => observe(game, s).legal.filter((l) => l.action.t === "tradeCard");
const tierOf = (s: GameState, k: KindKey): number | undefined => Object.values(s.run.deck).find((c) => c.card === kindId(k))?.tier;

describe("the stall", () => {
  // 2026-12-23, as asked: nobody stands at it. The story's trader is a reason in the bible that nobody says.
  it("names nobody: not in the pack, not in the wiki's data, not in the text game", () => {
    const said: string[] = [];
    const seen = new Set<object>();
    const read = (x: unknown): void => {
      if (typeof x === "string") said.push(x);
      else if (typeof x === "object" && x !== null && !seen.has(x)) {
        seen.add(x);
        Object.values(x).forEach(read);
      }
    };
    read(game.content);
    read(wikiData);
    expect(said.length).toBeGreaterThan(1000);
    expect(said.filter((x) => /\bTansy\b/.test(x))).toEqual([]);
    const s = stall(["wedge"], { gold: 400, tier: 2 });
    const text = [renderObservation(observe(game, s)), ...actionNames(observe(game, s)).map((n) => n.name)].join("\n");
    expect(text.match(/.*\b(?:Tansy|[Ss]he|[Hh]ers?)\b.*/g)).toBeNull();
  });

  it("holds four cards to trade for and takes for a common, with a first card, what she takes to put that card out", () => {
    expect(economyFaults(game.content)).toEqual([]);
    expect(ECO.fence).toMatchObject({ cards: 4, relics: 3, halfPrice: 0, trade: { starter: ECO.removal.base } });
  });

  it("gives hers in the metal of the card given", () => {
    const s = stall(["wedge"], { gold: 0, tier: 3, shelf: ["hone", "temper"] });
    const one = trades(s).filter((l) => l.action.t === "tradeCard" && l.action.card === kindId("hone"));
    expect(one).toHaveLength(1);
    const r = step(game, s, one[0]!.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    expect([tierOf(r.state, "hone"), tierOf(r.state, "wedge"), r.state.run.gold]).toEqual([3, undefined, 0]);
  });
});

describe("the trade in the text game", () => {
  it("says the rule, what each of hers is for, and a trade that is typed as it reads", () => {
    const s = stall(["wedge"], { gold: 75, shelf: ["hone"] });
    const o = observe(game, s);
    const text = renderObservation(o);
    expect(text).toContain("Give a card of yours for one of the same rarity. A starting card and 75 gold pay for a common. What you get is as well made as the card you give.");
    expect(text).toMatch(/Hone[^\n]*for a card of yours/);
    const names = actionNames(o);
    const paid = names.find((n) => n.legal.action.t === "tradeCard" && /and 75 gold for/.test(n.name))!;
    expect(paid.name).toMatch(/^trade .+ and 75 gold for Hone$/);
    const free = names.find((n) => n.legal.action.t === "tradeCard" && /Wedge/.test(n.name))!;
    expect(free.name).not.toContain("gold");
    for (const n of [paid, free]) {
      const parsed = parseCommand(n.name, names, o, game);
      expect(parsed.ok && parsed.legal.key).toBe(n.legal.key);
    }
  });
});

describe("the players that measure the game", () => {
  const picks = (s: GameState): string => runChoice(game, observe(game, s), { weights: table.weights, rates: table.rates })[0]!.legal.key;

  it("give a weak common for a strong one, and never a strong one for a weak one", () => {
    const up = stall(["clear"], { gold: 0, shelf: ["shim"] });
    const down = stall(["shim"], { gold: 0, shelf: ["clear"] });
    const same = (a: KindKey, b: KindKey) => [a, b].map((k) => game.content.cards[kindId(k)]!.rarity);
    expect(new Set(same("clear", "shim")).size, "of one rarity").toBe(1);
    expect(picks(up)).toMatch(/^tradeCard:\d+:delve_shim$/);
    expect(picks(down)).toBe("leaveFence");
  });

  it("trade at most stalls a run comes to with a few cards of its own", () => {
    let traded = 0;
    for (let n = 1; n <= 20; n++) if (picks(stall(["clear", "foot", "dowsing"], { gold: 80, n })).startsWith("tradeCard:")) traded++;
    expect(traded).toBeGreaterThanOrEqual(10);
  });
});
