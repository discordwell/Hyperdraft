// Somebody at the office door with one thing to sell (fights.md 9; core run/door.ts): who comes, that he waits for no
// answer and is gone the next day, and that each thing sold is what his words say.

import { describe, expect, it } from "vitest";
import type { CallerGift, GameState } from "@yard/core";
import { SCHEMA, atDoor, contentHash, createLog, doorOpens, initialRun, leadId, legalActions, observe, rollFenceStock, seed, step } from "@yard/core";
import { LOCAL_12 } from "../src/favors.ts";
import { noir } from "../src/index.ts";

const door = noir.content.door!;

function morning(day: number, more: { n?: number; gold?: number; door?: GameState["run"]["door"] } = {}): GameState {
  const run = initialRun(noir, { seed: seed(more.n ?? 4), difficulty: "regular", forced: {}, flags: [] } as never);
  run.day = day;
  run.gold = more.gold ?? 500;
  run.leads = [{ lead: leadId("a1_the_ice_house"), lastDay: 6, soured: false }];
  if (more.door !== undefined) run.door = more.door;
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}
const opened = (s: GameState): GameState => {
  const state = structuredClone(s);
  doorOpens({ game: noir, state, log: createLog(false) } as never);
  return state;
};
const at = (id: string, gift: CallerGift, price: number, gold = 500): GameState => morning(5, { gold, door: { act: 1, came: [id], now: { id, gift, price } } });
const board = (s: GameState) => {
  const o = observe(noir, s);
  if (o.screen.view !== "board") throw new Error(o.screen.view);
  return o.screen;
};
const buy = (s: GameState): GameState => {
  const r = step(noir, s, legalActions(noir, s).find((l) => l.key === board(s).door!.key)!.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};

describe("somebody at the office door", () => {
  // Regression (a first half hour, 2026-12-24): the photographer's second copy of a card wore the plus of an upgraded one.
  it("wears the sign of the work he sells, each work its own", () => {
    const signs = door.list.flatMap((p) => ("work" in p.sells ? [[p.sells.work, p.shows?.sign]] : []));
    expect(signs.length).toBeGreaterThan(2);
    for (const [work, sign] of signs) expect(sign).toBe(work);
  });

  it("comes on the mornings no caller does, never the same one twice in an act, and never with nothing for you", () => {
    for (let n = 1; n <= 12; n++) {
      const came: string[] = [];
      let last: GameState["run"]["door"];
      for (let day = 2; day <= 11; day++) {
        const s = opened(morning(day, { n, ...(last === undefined ? {} : { door: last }) }));
        last = s.run.door;
        const who = atDoor(noir, s.run);
        if (noir.content.callers!.days.includes(day)) expect(who, `day ${day}`).toBeNull();
        else came.push(who!.who.id);
      }
      expect(came).toHaveLength(8);
      expect(new Set(came).size).toBe(8);
    }
  });

  it("waits for no answer: the leads are there to follow, and without the gold he only shows what he has", () => {
    const s = at("night_man", { work: "upgrade" }, 90, 60);
    expect(board(s).door).toMatchObject({ price: 90, key: null });
    expect(legalActions(noir, s).some((l) => l.action.t === "follow")).toBe(true);
    expect(legalActions(noir, s).some((l) => l.key.includes("door:"))).toBe(false);
  });

  it("sells once, for the gold he named, on the day he came", () => {
    const s = buy(at("landlady", { maxHp: 10 }, 90));
    expect([s.run.gold, s.run.maxHp, s.run.day, board(s).door]).toEqual([410, morning(5).run.maxHp + 10, 5, undefined]);
  });

  it("gives what his words say", () => {
    const deck = (s: GameState) => Object.values(s.run.deck);
    const kid = buy(at("kid", door.list.find((d) => d.id === "kid")!.sells as CallerGift, 180));
    expect(deck(kid).filter((c) => c.card === "jab" || c.card === "duck").every((c) => c.tier === 1)).toBe(true);
    expect(deck(kid).filter((c) => c.card !== "jab" && c.card !== "duck").every((c) => c.tier === 0)).toBe(true);
    expect(buy(at("opal", { waits: 1 }, 60)).run.leads.map((l) => l.lastDay)).toEqual([7]);
    const sid = at("sid", { card: "haymaker" as never, up: true }, 112);
    expect(board(sid).door!.card).toMatchObject({ card: "haymaker", upgraded: true });
    expect(deck(buy(sid)).filter((c) => c.card === "haymaker").map((c) => c.tier)).toEqual([1]);
    const work = buy(at("super", { work: "remove" }, 112));
    expect(observe(noir, work).screen).toMatchObject({ view: "study", does: "remove" });
    const men = buy(at("local_12", { favors: [LOCAL_12] }, 100));
    expect(men.run.favors ?? (men.screen as { queue?: unknown }).queue).toBeTruthy();
  });

  it("the card he sells suits the deck: of the kind most of its own cards are, and none it holds", () => {
    const grifter = door.kinds.find((k) => k.includes("con_artist" as never))!;
    for (let n = 1; n <= 20; n++) {
      const s = morning(5, { n, door: { act: 1, came: door.list.filter((d) => d.id !== "sid").map((d) => d.id) } });
      for (const [i, card] of ["con_artist", "sweet_talk", "a_little_pressure"].entries()) s.run.deck[(900 + i) as never] = { uid: 900 + i, card, tier: 0, lifetime: "run", origin: `t${i}` } as never;
      const { gift, price } = atDoor(noir, opened(s).run)!;
      if (!("card" in gift)) throw new Error("Sid sells a card");
      expect(grifter).toContain(gift.card);
      expect(Object.values(s.run.deck).some((c) => c.card === gift.card)).toBe(false);
      expect([75, 112, 225]).toContain(price);
    }
  });

  it("a relic that fell off the boat is dearer at the shop", () => {
    for (let n = 1; n <= 20; n++) {
      const s = morning(5, { n, door: { act: 1, came: door.list.filter((d) => d.id !== "stevedore").map((d) => d.id) } });
      const { gift, price } = atDoor(noir, opened(s).run)!;
      if (!("relic" in gift)) throw new Error("the Stevedore sells a relic");
      const rarity = noir.content.relics[gift.relic]!.rarity as "common" | "uncommon" | "rare";
      expect(price).toBeLessThan(noir.content.economy.relicPrice[rarity]);
    }
  });

  it("the shop alone sells a boss relic, one a visit, for its own price", () => {
    for (let n = 1; n <= 12; n++) {
      const boss = rollFenceStock(noir, morning(5, { n }).run).relics.filter((r) => noir.content.relics[r.relic]!.rarity === "boss");
      expect(boss.map((r) => r.price)).toEqual([noir.content.economy.fence.counter]);
    }
  });
});
