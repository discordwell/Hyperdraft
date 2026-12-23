// A card in play lights its plaque as it does something, the shop's removal says which card is the last attack, and a
// status that hurts every turn says what it still takes in all.

import { describe, expect, it } from "vitest";
import type { CardId, GameEvent } from "../../../../packages/core/src/index.ts";
import type { Delivered } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { slice } from "../slice.tsx";
import { statusChips } from "../table.tsx";
import { staysWhy } from "../views.tsx";

const triggered = (by: object): Delivered<GameEvent> => ({ cue: { t: "event", event: { e: "triggered", by, on: "turnEnd" } } }) as unknown as Delivered<GameEvent>;

describe("a card in play", () => {
  it("lights as it does something, again as it does it again, and not for a relic", () => {
    const once = slice.onCue!(triggered({ src: "habit", card: 7 }), slice.init());
    expect(once.fired).toEqual({ uid: 7, n: 1 });
    expect(slice.onCue!(triggered({ src: "habit", card: 7 }), once).fired).toEqual({ uid: 7, n: 2 });
    expect(slice.onCue!(triggered({ src: "relic", relic: "x" }), once).fired).toBe(once.fired);
  });
});

describe("the shop's removal", () => {
  it("says why the last attack stays, and gives no reason for one of two", () => {
    const of = (type: string) => ({ card: (Object.keys(game.content.cards) as CardId[]).find((id) => game.content.cards[id]!.type === type)! });
    const [attack, skill] = [of("attack"), of("skill")];
    expect(staysWhy(attack.card, [attack, skill])).toBe("It's your last attack.");
    expect(staysWhy(attack.card, [attack, skill, attack])).toBeNull();
    expect(staysWhy(skill.card, [attack, skill])).toBeNull();
  });
});

describe("a status that hurts every turn and goes down by 1", () => {
  const wound = (game.statuses ?? []).find((d) => d.behaviour === "overTime" && d.ticks === "afterHurt");
  it.skipIf(wound === undefined)("says what it still takes in all, where that is more than its number", () => {
    const tip = (n: number) => statusChips({ grit: 0, exposed: 0, shaken: 0, bleeding: 0, [wound!.id]: n })[0]!.tip;
    expect(tip(5)).toContain("15 health in all over 5 turns.");
    expect(tip(1)).not.toContain("in all");
  });
});
