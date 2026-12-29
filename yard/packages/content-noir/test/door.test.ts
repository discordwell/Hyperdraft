// Somebody at the office door with one thing to sell (fights.md 9; core run/door.ts): he waits for no answer, and what he sells
// is what his words say.

import { describe, expect, it } from "vitest";
import type { CallerGift, GameState } from "@yard/core";
import { SCHEMA, atDoor, contentHash, createLog, doorOpens, initialRun, leadId, legalActions, observe, seed } from "@yard/core";
import { LOCAL_12 } from "../src/favors.ts";
import { noir } from "../src/index.ts";
import { act } from "./callers-kit.ts";

const door = noir.content.door!;
const morning = (day: number, n: number, now?: GameState["run"]["door"], gold = 500): GameState => {
  const run = initialRun(noir, { seed: seed(n), difficulty: "regular", forced: {}, flags: [] } as never);
  Object.assign(run, { day, gold, leads: [{ lead: leadId("a1_the_ice_house"), lastDay: 6, soured: false }] }, now === undefined ? {} : { door: now });
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
};
const at = (id: string, gift: CallerGift, gold = 500): GameState => morning(5, 4, { act: 1, came: [id], now: { id, gift, price: 100 } }, gold);
const board = (s: GameState) => { const o = observe(noir, s).screen; if (o.view !== "board") throw new Error(o.view); return o; };
const buy = (s: GameState): GameState => act(s, board(s).door!.key!, noir);

describe("somebody at the office door", () => {
  // Regression (a first half hour, 2026-12-24): the photographer's second copy of a card wore the plus of an upgraded one.
  it("wears the sign of the work he sells, each work its own", () => {
    const signs = door.list.flatMap((p) => ("work" in p.sells ? [[p.sells.work, p.shows?.sign]] : []));
    expect(signs.length).toBeGreaterThan(2);
    expect(signs.filter(([work, sign]) => work !== sign)).toEqual([]);
  });

  it("comes on the mornings no caller does, nobody twice in an act, and never with nothing for you", () => {
    for (let n = 1; n <= 3; n++) {
      const came: string[] = [];
      let last: GameState["run"]["door"];
      for (let day = 2; day <= 11; day++) {
        const s = morning(day, n, last);
        doorOpens({ game: noir, state: s, log: createLog(false) } as never);
        last = s.run.door;
        const who = atDoor(noir, s.run)?.who.id;
        expect(who === undefined, `day ${day}`).toBe(noir.content.callers!.days.includes(day));
        if (who !== undefined) came.push(who);
      }
      expect(new Set(came).size).toBe(came.length);
    }
  });

  it("waits for no answer: the leads are there to follow, and without the gold he only shows what he has", () => {
    const s = at("night_man", { work: "upgrade" }, 60);
    expect([board(s).door!.key, legalActions(noir, s).some((l) => l.action.t === "follow"), legalActions(noir, s).some((l) => l.key.includes("door:"))]).toEqual([null, true, false]);
  });

  it("sells once, for the gold he named, on the day he came, and gives what his words say", () => {
    const was = morning(5, 4), deck = (s: GameState) => Object.values(s.run.deck);
    const health = buy(at("landlady", { maxHp: 10 }));
    expect([health.run.gold, health.run.maxHp, health.run.day, board(health).door]).toEqual([400, was.run.maxHp + 10, 5, undefined]);
    const kid = deck(buy(at("kid", door.list.find((d) => d.id === "kid")!.sells as CallerGift)));
    expect(kid.every((c) => (c.tier === 1) === (c.card === "jab" || c.card === "duck"))).toBe(true);
    expect(buy(at("telegram_boy", { waits: 1 })).run.leads.map((l) => l.lastDay)).toEqual([7]);
    expect(deck(buy(at("sid", { card: "haymaker" as never, up: true }))).filter((c) => c.card === "haymaker").map((c) => c.tier)).toEqual([1]);
    expect(observe(noir, buy(at("super", { work: "remove" }))).screen).toMatchObject({ view: "study", does: "remove" });
    expect(buy(at("local_12", { favors: [LOCAL_12] })).run.favors).toEqual([LOCAL_12]);
  });
});
