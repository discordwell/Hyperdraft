// Passing a card pays a little health and a little money (content `Economy.passPays`; the owner, 2026-12-22, BRIEF 5.95:
// "take a card or you get some little bonus, maybe a little bit of health and some money"), and the page says before the
// press exactly what the press pays: the health she gains now, none when whole, and the money.

import { describe, expect, it } from "vitest";
import type { CardId, Game, GameEvent, GameState, LogEntry, PassPay, RelicId, RewardChoice } from "../../src/index.ts";
import { cloneState, contentHash, economyFaults, newRun, observe, seed, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const plain = noir as unknown as Game;
const paying = (passPays: PassPay): Game => ({ ...plain, content: { ...plain.content, economy: { ...plain.content.economy, passPays } } });
const game = paying({ health: 2, gold: 4 });

const card = (opening = false): RewardChoice => ({ choice: "card", options: (Object.keys(plain.content.cards).slice(0, 3) as CardId[]).map((c) => ({ card: c, tier: 0 })), ...(opening ? { opening: true as const } : {}) });

/** A run on a reward page with these choices open in turn, `short` under the most health she can have. */
function page(g: Game, short: number, queue: readonly RewardChoice[]): GameState {
  const s = cloneState(newRun(g, { seed: seed(2), difficulty: "regular" }));
  s.run.hp = s.run.maxHp - short;
  return { ...s, screen: { screen: "reward", queue: [...queue], later: [], followUps: [], bossClosed: false } };
}

/** What the page says a pass pays, or null where it says nothing of one. */
function said(g: Game, s: GameState): PassPay | null {
  const v = observe(g, s).screen;
  return v.view === "reward" && v.choice.choice === "card" ? (v.choice.pass ?? null) : null;
}

const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** What the log says a press paid, by the events a page draws for health and money. */
function pressed(g: Game, s: GameState, t: "skipCard" | "takeCard" = "skipCard"): { readonly state: GameState; readonly paid: PassPay; readonly told: readonly string[] } {
  const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
  const r = step(g, s, t === "skipCard" ? { t } : { t, card: (head as Extract<RewardChoice, { choice: "card" }>).options[0]!.card });
  if (!r.ok) throw new Error(`${t} was refused`);
  const events = flat(r.events);
  const sum = (of: (e: GameEvent) => number) => events.reduce((n, e) => n + of(e), 0);
  return {
    state: r.state,
    paid: { health: sum((e) => (e.e === "hp" && e.cause === "heal" && e.unit.unit === "player" ? e.delta : 0)), gold: sum((e) => (e.e === "gold" ? e.delta : 0)) },
    told: events.flatMap((e) => (e.e === "hp" || e.e === "gold" ? [e.e] : [])),
  };
}

describe("passing a card", () => {
  it.each([0, 1, 2, 30])("pays what the page says, %i under whole: never past the most health she can have", (short) => {
    const s = page(game, short, [card()]);
    const pay = { health: Math.min(short, 2), gold: 4 };
    expect(said(game, s)).toEqual(pay);
    const r = pressed(game, s);
    expect(r.paid).toEqual(pay);
    expect([r.state.run.hp, r.state.run.gold]).toEqual([s.run.hp + pay.health, s.run.gold + 4]);
    expect(r.told).toEqual(short === 0 ? ["gold"] : ["hp", "gold"]);
  });

  it("pays each choice on its own, the second by the health the first left", () => {
    const s = page(game, 3, [card(), card()]);
    const first = pressed(game, s);
    expect(first.paid).toEqual({ health: 2, gold: 4 });
    expect(said(game, first.state)).toEqual({ health: 1, gold: 4 });
    expect(pressed(game, first.state).paid).toEqual({ health: 1, gold: 4 });
  });

  it("is said to pay nothing where it pays none now: health alone, and she is whole", () => {
    const g = paying({ health: 2, gold: 0 });
    expect(said(g, page(g, 0, [card()]))).toBeNull();
    expect(pressed(g, page(g, 0, [card()])).told).toEqual([]);
    expect(said(g, page(g, 9, [card()]))).toEqual({ health: 2, gold: 0 });
  });

  it("pays nothing on the run's own first choice", () => {
    const s = page(game, 9, [card(true)]);
    expect(said(game, s)).toBeNull();
    expect(pressed(game, s).told).toEqual([]);
  });

  it("alone pays: a card taken and a relic left pay nothing", () => {
    expect(pressed(game, page(game, 9, [card()]), "takeCard").told).toEqual([]);
    const relics = Object.keys(plain.content.relics).slice(0, 2) as RelicId[];
    const left = step(game, page(game, 9, [{ choice: "prizeRelic", options: relics }]), { t: "leaveRelic" });
    expect(left.ok && flat(left.events).some((e) => e.e === "gold" || e.e === "hp")).toBe(false);
  });

  it("pays nothing, and the page says nothing of it, in a game that states no pay", () => {
    const s = page(plain, 9, [card()]);
    expect(observe(plain, s).screen).not.toHaveProperty("choice.pass");
    expect(pressed(plain, s).told).toEqual([]);
  });
});

describe("the numbers", () => {
  it("are whole and 0 or more, and change the content only of a game that states them", () => {
    expect(economyFaults(game.content)).toEqual([]);
    expect(economyFaults(paying({ health: 1.5, gold: -1 }).content)).toEqual(["economy.passPays.health is 1.5, not a whole number of 0 or more", "economy.passPays.gold is -1, not a whole number of 0 or more"]);
    expect(contentHash(game.content)).not.toBe(contentHash(plain.content));
  });
});
